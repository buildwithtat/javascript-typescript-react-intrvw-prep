import { useEffect, useMemo, useState } from 'react';

const RAW_README =
  'https://raw.githubusercontent.com/sunilsoni/interviewnotes/main/README.md';
const RAW_BASE =
  'https://raw.githubusercontent.com/sunilsoni/interviewnotes/main/';
const REPO_URL =
  'https://github.com/sunilsoni/interviewnotes';

function cleanText(value) {
  return value
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`>#]/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function githubSlug(value) {
  return cleanText(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function parseIndex(markdown) {
  const entries = [];
  let category = 'General';
  let heading = '';

  markdown.split(/\r?\n/).forEach((line) => {
    const categoryMatch = line.match(/^#\s+(.+)$/);
    if (categoryMatch) {
      category = cleanText(categoryMatch[1]);
      return;
    }
    const sectionMatch = line.match(/^#\s+(.+)$/);
    if (sectionMatch) heading = cleanText(sectionMatch[1]);

    const listMatch = line.match(/^(\s*)[-*]\s+\[([^\]]+)\]\(([^)]+)\)/);
    if (!listMatch) return;

    const href = listMatch[3];
    const blobMatch = href.match(/github\.com\/[^/]+\/[^/]+\/blob\/[^/]+\/([^#]+)(?:#(.+))?$/);
    if (!blobMatch) return;

    entries.push({
      id: `${blobMatch[1]}#${blobMatch[2] || ''}`,
      label: cleanText(listMatch[2]),
      category,
      heading,
      path: blobMatch[1],
      anchor: blobMatch[2] || '',
      depth: Math.floor(listMatch[1].length / 2),
    });
  });

  const unique = new Map();
  entries.forEach((entry) => unique.set(entry.id, entry));
  return [...unique.values()];
}

function extractSection(markdown, anchor, label) {
  if (!markdown) return [];
  const lines = markdown.split(/\r?\n/);
  const target = githubSlug(anchor);
  let start = -1;
  let headingLevel = 2;

  lines.forEach((line, index) => {
    const match = line.match(/^#{1,6}\s+(.+)$/);
    if (!match) return;
    if (
      (target && githubSlug(match[1]) === target)
      || (label && githubSlug(match[1]) === githubSlug(label))
    ) {
      start = index;
      headingLevel = line.indexOf(' ');
    }
  });

  if (start === -1) {
    start = 0;
  }

  let end = lines.length;
  for (let index = start + 1; index < lines.length; index += 1) {
    const match = lines[index].match(/^#{1,6}\s+/);
    if (match && lines[index].indexOf(' ') <= headingLevel) {
      end = index;
      break;
    }
  }

  const body = lines.slice(start + (target ? 1 : 0), end);
  const blocks = [];
  let paragraph = [];
  let list = [];
  let code = '';
  let insideCode = false;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    blocks.push({ type: 'paragraph', text: cleanText(paragraph.join(' ')) });
    paragraph = [];
  };
  const flushList = () => {
    if (!list.length) return;
    blocks.push({ type: 'list', items: list.map(cleanText) });
    list = [];
  };

  body.forEach((line) => {
    const trimmed = line.trim();
    if (/^```/.test(trimmed)) {
      if (insideCode) {
        flushParagraph();
        flushList();
        blocks.push({ type: 'code', text: code.trim() });
        code = '';
      }
      insideCode = !insideCode;
      return;
    }
    if (insideCode) {
      code += `${line}\n`;
      return;
    }
    if (!trimmed) {
      flushParagraph();
      flushList();
      return;
    }
    if (/^#{1,6}\s/.test(trimmed)) {
      flushParagraph();
      flushList();
      blocks.push({
        type: 'subheading',
        text: cleanText(trimmed.replace(/^#{1,6}\s+/, '')),
      });
      return;
    }
    if (/^[-*]\s+/.test(trimmed)) {
      flushParagraph();
      list.push(trimmed.replace(/^[-*]\s+/, '').replace(/\[[^\]]+\]\([^)]+\)/g, cleanText));
      return;
    }
    flushList();
    paragraph.push(trimmed);
  });
  flushParagraph();
  flushList();

  if (!blocks.length) {
    blocks.push({
      type: 'paragraph',
      text: 'This note does not contain a readable answer section in the matching heading. Open the source note for the complete content.',
    });
  }

  return blocks;
}

export default function InterviewNotesCatalog() {
  const [entries, setEntries] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [selectedBlocks, setSelectedBlocks] = useState([]);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('loading');
  const [contentStatus, setContentStatus] = useState('idle');

  useEffect(() => {
    let active = true;
    fetch(RAW_README)
      .then((response) => {
        if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
        return response.text();
      })
      .then((markdown) => {
        if (!active) return;
        const parsed = parseIndex(markdown);
        setEntries(parsed);
        setSelectedId(parsed[0]?.id || '');
        setStatus(parsed.length ? 'loaded' : 'empty');
      })
      .catch(() => {
        if (active) setStatus('error');
      });
    return () => {
      active = false;
    };
  }, []);

  const selected =
    entries.find((entry) => entry.id === selectedId) || entries[0];

  useEffect(() => {
    if (!selected) return undefined;
    let active = true;
    setContentStatus('loading');
    setSelectedBlocks([]);

    fetch(`${RAW_BASE}${selected.path}`)
      .then((response) => {
        if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
        return response.text();
      })
      .then((markdown) => {
        if (!active) return;
        setSelectedBlocks(extractSection(markdown, selected.anchor, selected.label));
        setContentStatus('loaded');
      })
      .catch(() => {
        if (active) setContentStatus('error');
      });

    return () => {
      active = false;
    };
  }, [selected]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return entries;
    return entries.filter((entry) =>
      `${entry.label} ${entry.category} ${entry.path}`.toLowerCase().includes(normalized),
    );
  }, [entries, query]);

  const categories = [...new Set(filtered.map((entry) => entry.category))];

  return (
    <article className="concept-practice github-catalog">
      <header className="concept-heading">
        <p className="eyebrow">REALTIME INTERVIEW NOTES</p>
        <h1>Interview Notes</h1>
        <p>
          {status === 'loading'
            ? 'Loading interview note topics...'
            : `${entries.length} indexed notes loaded from the repository.`}
        </p>
      </header>

      {status === 'error' && (
        <div className="catalog-status">
          The interview notes could not be loaded.
          {' '}
          <a href={REPO_URL} target="_blank" rel="noreferrer">Open source repository</a>.
        </div>
      )}

      {status === 'loaded' && (
        <div className="system-design-layout interview-notes-layout">
          <aside className="system-topic-browser interview-category-browser">
            <input
              className="question-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search interview notes"
            />
            <div className="system-topic-list">
              {categories.map((category) => (
                <section className="interview-category" key={category}>
                  <h2>{category}</h2>
                  {filtered.filter((entry) => entry.category === category).slice(0, 500).map((entry) => (
                    <button
                      type="button"
                      key={entry.id}
                      className={selected?.id === entry.id ? 'system-topic active' : 'system-topic'}
                      onClick={() => setSelectedId(entry.id)}
                    >
                      <span>•</span>
                      <strong>{entry.label}</strong>
                      <em></em>
                    </button>
                  ))}
                </section>
              ))}
            </div>
          </aside>

          {selected && (
            <section className="catalog-answer interview-note-answer">
              <div className="panel-title">
                <span>{selected.category}</span>
                <strong>{selected.path}</strong>
              </div>
              <div className="catalog-answer-content system-answer">
                <h2>{selected.label}</h2>
                {contentStatus === 'loading' && <p>Loading note content...</p>}
                {contentStatus === 'error' && <p>This note could not be loaded.</p>}
                {selectedBlocks.map((block, index) => {
                  if (block.type === 'paragraph') return <p key={index}>{block.text}</p>;
                  if (block.type === 'subheading') return <h3 key={index}>{block.text}</h3>;
                  if (block.type === 'list') {
                    return (
                      <ul key={index}>
                        {block.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}
                      </ul>
                    );
                  }
                  if (block.type === 'code') {
                    return <pre key={index}><code>{block.text}</code></pre>;
                  }
                  return null;
                })}
              </div>
              <a
                className="source-link"
                href={`${REPO_URL}/blob/main/${selected.path}${selected.anchor ? `#${selected.anchor}` : ''}`}
                target="_blank"
                rel="noreferrer"
              >
                Open note on GitHub →
              </a>
            </section>
          )}
        </div>
      )}
    </article>
  );
}
