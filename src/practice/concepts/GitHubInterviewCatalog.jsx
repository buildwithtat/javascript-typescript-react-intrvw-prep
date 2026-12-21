import { useEffect, useMemo, useState } from 'react';

const RAW_URL = 'https://raw.githubusercontent.com/sudheerj/javascript-interview-questions/master/README.md';
const PAGE_SIZE = 40;

function cleanText(value) {
  return value
    .replace(/<[^>]+>/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>#]/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function headingText(line) {
  const match = line.match(/^#{2,6}\s+(.+)$/);
  return match ? cleanText(match[1]) : '';
}

function normalizeTitle(value) {
  return cleanText(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function parseToc(markdown) {
  const rows = [];
  const pattern = /^\|\s*(\d+)\s*\|\s*\[([^\]]+)\]\((#[^)]+)\)\s*\|/gm;
  let match;
  while ((match = pattern.exec(markdown)) !== null) {
    rows.push({
      number: Number(match[1]),
      title: cleanText(match[2]),
      anchor: match[3].slice(1),
    });
  }
  return rows;
}

function parseHeadings(lines) {
  return lines
    .map((line, index) => {
      const h2NumberedMatch = line.match(/^#{2,6}\s+(\d+)\.\s+(.+)$/);
      if (h2NumberedMatch) {
        return {
          title: cleanText(h2NumberedMatch[2]),
          index,
          level: line.indexOf(' '),
          numbered: true,
          number: Number(h2NumberedMatch[1]),
        };
      }
      const numberedMatch = line.match(/^\d+\.\s+#{2,6}\s+(.+)$/);
      if (numberedMatch) {
        return {
          title: cleanText(numberedMatch[1]),
          index,
          level: 3,
          numbered: true,
        };
      }
      const match = line.match(/^#{2,6}\s+(.+)$/);
      return match ? {
        title: cleanText(match[1]),
        index,
        level: line.indexOf(' '),
        numbered: false,
      } : null;
    })
    .filter(Boolean);
}

function githubSlug(value) {
  return normalizeTitle(value).replace(/\s/g, '-');
}

function extractSection(lines, headings, tocItem, sourceBaseUrl) {
  const targetSlug = tocItem.anchor || '';
  const targetTitle = normalizeTitle(tocItem.title);
  let heading = headings.find((item) => githubSlug(item.title) === targetSlug);

  if (!heading) {
    heading = headings.find((item) => {
      const candidate = normalizeTitle(item.title);
      return candidate === targetTitle
        || candidate.includes(targetTitle)
        || targetTitle.includes(candidate);
    });
  }

  if (!heading) return { answer: '', code: '', blocks: [] };

  const nextHeading = headings.find(
    (item) => item.index > heading.index
      && item.numbered
      && item.level <= heading.level,
  ) || headings.find(
    (item) => item.index > heading.index
      && item.level <= heading.level
      && !item.title.toLowerCase().startsWith('table of contents'),
  );
  const endIndex = nextHeading?.index || lines.length;
  const bodyLines = lines.slice(heading.index + 1, endIndex);
  const blocks = [];
  let code = '';
  let paragraph = [];
  let list = [];
  const sourceBase = typeof sourceBaseUrl === 'string'
    ? sourceBaseUrl
    : 'https://raw.githubusercontent.com/sudheerj/javascript-interview-questions/master/';

  const resolveImageUrl = (url) => {
    if (/^https?:\/\//i.test(url)) return url;
    if (url.startsWith('//')) return `https:${url}`;
    return new URL(url.replace(/^\.\//, ''), sourceBase).href;
  };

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

  let insideCode = false;
  bodyLines.forEach((line) => {
    const trimmed = line.trim().replace(/&lt;/g, '<').replace(/&gt;/g, '>');
    const deindented = line.replace(/^\s{4,}/, '').trim();
    if (/^```/.test(trimmed)) {
      if (insideCode) {
        blocks.push({ type: 'code', text: code.trim() });
        code = '';
      }
      insideCode = !insideCode;
      flushParagraph();
      flushList();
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
    if (/^#{2,6}\s/.test(trimmed)
      || /^<br\s*\/?>/i.test(trimmed)
      || /^<div/i.test(trimmed)
      || /Back to Top/i.test(trimmed)
      || /^---+$/.test(trimmed)) return;
    if (/^\|/.test(trimmed) || /^[-:]+\s*\|/.test(trimmed)) return;
    if (/^[-*]\s+/.test(trimmed)) {
      flushParagraph();
      list.push(trimmed.replace(/^[-*]\s+/, ''));
      return;
    }
    const markdownImage = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)$/);
    if (markdownImage) {
      flushParagraph();
      flushList();
      blocks.push({
        type: 'image',
        alt: markdownImage[1] || 'Interview answer diagram',
        url: resolveImageUrl(markdownImage[2]),
      });
      return;
    }
    const htmlImage = trimmed.match(/<img[^>]+src=["']([^"']+)["'][^>]*alt=["']([^"']*)["']/i)
      || trimmed.match(/<img[^>]+alt=["']([^"']*)["'][^>]+src=["']([^"']+)["']/i);
    if (htmlImage) {
      const url = /^https?:\/\//i.test(htmlImage[1]) ? htmlImage[1] : htmlImage[2];
      const alt = htmlImage[1] && /^https?:\/\//i.test(htmlImage[1]) ? htmlImage[2] : htmlImage[1];
      flushParagraph();
      flushList();
      blocks.push({
        type: 'image',
        alt: alt || 'Interview answer diagram',
        url: resolveImageUrl(url),
      });
      return;
    }
    flushList();
    paragraph.push(deindented);
  });
  flushParagraph();
  flushList();

  return {
    answer: blocks
      .filter((block) => block.type !== 'code')
      .map((block) => block.type === 'list' ? block.items.join(' ') : block.text)
      .join('\n\n'),
    code: blocks.find((block) => block.type === 'code')?.text || '',
    blocks,
  };
}

function parseQuestions(markdown, sourceBaseUrl) {
  const lines = markdown.split(/\r?\n/);
  const headings = parseHeadings(lines);
  const toc = parseToc(markdown);
  const items = toc.length
    ? toc
    : headings
      .filter((heading) => heading.numbered)
      .map((heading) => ({
        number: heading.number,
        title: heading.title,
        anchor: '',
      }));

  return items.map((item) => {
    const section = extractSection(lines, headings, item, sourceBaseUrl);
    return {
      id: String(item.number),
      title: item.title,
      answer: section.answer,
      code: section.code,
      blocks: section.blocks,
      number: item.number,
    };
  });
}

export default function GitHubInterviewCatalog({ title, eyebrow, source, sourceRaw = RAW_URL }) {
  const [questions, setQuestions] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('loading');
  const [tracker, setTracker] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('interview-practice-tracker') || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    let active = true;
    setStatus('loading');

    fetch(sourceRaw)
      .then((response) => {
        if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
        return response.text();
      })
      .then((markdown) => {
        if (!active) return;
        const parsed = parseQuestions(markdown, sourceRaw.replace(/[^/]+$/, ''));
        setQuestions(parsed);
        setSelectedId(parsed[0]?.id || '');
        setStatus(parsed.length ? 'loaded' : 'empty');
      })
      .catch(() => {
        if (active) setStatus('error');
      });

    return () => {
      active = false;
    };
  }, [sourceRaw]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return normalized
      ? questions.filter((question) => question.title.toLowerCase().includes(normalized))
      : questions;
  }, [questions, query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const selected = questions.find((question) => question.id === selectedId) || filtered[0];
  const trackerKey = `${sourceRaw}:${selected?.number || ''}`;
  const isConfirmed = Boolean(tracker[trackerKey]);

  const toggleConfirmed = () => {
    setTracker((current) => {
      const next = { ...current };
      if (next[trackerKey]) delete next[trackerKey];
      else next[trackerKey] = new Date().toISOString();
      localStorage.setItem('interview-practice-tracker', JSON.stringify(next));
      return next;
    });
  };

  useEffect(() => {
    setPage(1);
  }, [query]);

  return (
    <article className="concept-practice github-catalog">
      <header className="concept-heading">
        <p className="eyebrow">{(eyebrow || title).toUpperCase()}</p>
        <h1>{title}</h1>
        <p>
          {status === 'loading'
            ? 'Loading questions and answers from GitHub...'
            : `${questions.length} questions loaded from the interview repository.`}
        </p>
      </header>

      {status === 'error' && (
        <div className="catalog-status">
          The GitHub README could not be loaded. Check your connection or open the
          <a href={source} target="_blank" rel="noreferrer"> source repository</a>.
        </div>
      )}

      {status === 'loaded' && (
        <div className="catalog-layout">
          <aside className="question-browser">
            <input
              className="question-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Search ${title}`}
              aria-label={`Search ${title}`}
            />
            <div className="question-browser-list">
              {visible.map((question) => (
                <button
                  type="button"
                  key={question.id}
                  className={selected?.id === question.id ? 'question-browser-item active' : 'question-browser-item'}
                  onClick={() => setSelectedId(question.id)}
                >
                  <span>{question.number}</span>
                  <strong>{question.title}</strong>
                </button>
              ))}
            </div>
            <div className="catalog-pagination">
              <button type="button" disabled={safePage === 1} onClick={() => setPage(safePage - 1)}>Previous</button>
              <span>{safePage} / {pageCount}</span>
              <button type="button" disabled={safePage === pageCount} onClick={() => setPage(safePage + 1)}>Next</button>
            </div>
          </aside>

          {selected && (
            <section className="catalog-answer">
              <div className="panel-title"><span>Question {selected.number}</span><strong>GitHub answer</strong></div>
              <div className="catalog-answer-content">
                <h2>{selected.title}</h2>
                <div className="practice-confirmation">
                  <button
                    type="button"
                    className={isConfirmed ? 'confirm-practice confirmed' : 'confirm-practice'}
                    onClick={toggleConfirmed}
                  >
                    {isConfirmed ? '✓ Practiced and confirmed' : '✓ I practiced this question'}
                  </button>
                  <span>{isConfirmed ? 'Saved to your tracker' : 'Confirm after answering it yourself'}</span>
                </div>
                {selected.blocks?.length
                  ? selected.blocks.map((block, index) => {
                      if (block.type === 'paragraph') return <p key={index}>{block.text}</p>;
                      if (block.type === 'list') return (
                        <ul key={index}>{block.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}</ul>
                      );
                      if (block.type === 'code') return (
                        <pre key={index}><code>{block.text}</code></pre>
                      );
                      if (block.type === 'image') return (
                        <figure className="answer-image" key={index}>
                          <img src={block.url} alt={block.alt} loading="lazy" />
                          {block.alt && <figcaption>{block.alt}</figcaption>}
                        </figure>
                      );
                      return null;
                    })
                  : <p>No answer summary was extracted for this heading. Open the source repository for the complete section.</p>}
                {selected.code && (
                  <>
                    <h3>Code example</h3>
                    <pre><code>{selected.code}</code></pre>
                  </>
                )}
              </div>
              <a className="source-link" href={source} target="_blank" rel="noreferrer">Open complete repository →</a>
            </section>
          )}
        </div>
      )}
    </article>
  );
}
