import { useEffect, useMemo, useState } from 'react';

const README_URL =
  'https://raw.githubusercontent.com/AkshayAshokCode/System-Design-Interview-Questions-and-Answers/main/README.md';
const TOPIC_BASE =
  'https://raw.githubusercontent.com/AkshayAshokCode/System-Design-Interview-Questions-and-Answers/main/';
const REPO_URL =
  'https://github.com/AkshayAshokCode/System-Design-Interview-Questions-and-Answers';

function cleanText(value) {
  return value
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`>#]/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseTopics(markdown) {
  const topics = [];
  const pattern =
    /^\|\s*(\d{2})\s*\|\s*\[([^\]]+)\]\((topics\/[^)]+\.md)\)\s*\|\s*(\d+)\s*\|/gm;
  let match;

  while ((match = pattern.exec(markdown)) !== null) {
    topics.push({
      number: Number(match[1]),
      title: cleanText(match[2]),
      file: match[3],
      questionCount: Number(match[4]),
    });
  }

  return topics;
}

function renderInlineLinks(text, topicFile) {
  const parts = [];
  const linkPattern = /(\[([^\]]+)\]\(([^)]+)\))/g;
  let cursor = 0;
  let match;
  let key = 0;

  while ((match = linkPattern.exec(text)) !== null) {
    if (match.index > cursor) parts.push(text.slice(cursor, match.index));
    let href = match[3];

    if (href.startsWith('#')) {
      href = `${REPO_URL}/blob/main/${topicFile}${href}`;
    } else if (!/^https?:\/\//i.test(href)) {
      const topicFolder = topicFile.includes('/') ? topicFile.slice(0, topicFile.lastIndexOf('/') + 1) : '';
      href = href.replace(/^\.\//, '');
      href = href.startsWith('../')
        ? `${REPO_URL}/blob/main/README.md`
        : `${REPO_URL}/blob/main/${topicFolder}${href}`;
    }

    parts.push(
      <a key={key++} href={href} target="_blank" rel="noreferrer">
        {match[2]}
      </a>,
    );
    cursor = match.index + match[0].length;
  }

  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
}

function parseQuestions(markdown, topic) {
  const lines = markdown.split(/\r?\n/);
  const questions = [];
  let current = null;
  let insideDetails = false;
  let insideCode = false;
  let code = '';
  let blockType = 'paragraph';
  let paragraph = [];
  let list = [];
  let tableRows = [];

  const flush = () => {
    if (!current) return;
    if (paragraph.length) {
      current.blocks.push({ type: 'paragraph', text: paragraph.join(' ') });
      paragraph = [];
    }
    if (list.length) {
      current.blocks.push({ type: 'list', items: [...list] });
      list = [];
    }
    if (tableRows.length) {
      current.blocks.push({ type: 'table', rows: [...tableRows] });
      tableRows = [];
    }
  };

  lines.forEach((line) => {
    const heading = line.match(/^#{3,5}\s+(\d+)\.\s+(.+)$/);
    if (heading) {
      flush();
      current = {
        id: `${topic.number}-${heading[1]}`,
        number: `${topic.number}.${heading[1]}`,
        title: cleanText(heading[2]),
        blocks: [],
        topic: topic.title,
        topicFile: topic.file,
      };
      questions.push(current);
      insideDetails = false;
      return;
    }

    if (!current) return;
    const trimmed = line.trim();

    if (/^<details/i.test(trimmed)) {
      insideDetails = true;
      return;
    }
    if (/^<\/details/i.test(trimmed)) {
      insideDetails = false;
      flush();
      return;
    }
    if (/^<summary/i.test(trimmed) || /^<\/summary/i.test(trimmed) || !insideDetails) return;

    if (/^```/.test(trimmed)) {
      if (insideCode) {
        flush();
        current.blocks.push({ type: 'code', text: code.trim(), language: blockType });
        code = '';
      } else {
        blockType = trimmed.slice(3).trim() || 'text';
        flush();
      }
      insideCode = !insideCode;
      return;
    }
    if (insideCode) {
      code += `${line}\n`;
      return;
    }
    if (!trimmed) {
      flush();
      return;
    }
    if (/^#{3,6}\s/.test(trimmed)) {
      flush();
      current.blocks.push({
        type: 'subheading',
        text: cleanText(trimmed.replace(/^#{3,6}\s+/, '')),
      });
      return;
    }
    if (/^\|/.test(trimmed) && !/^[-:]+\s*\|/.test(trimmed)) {
      const cells = trimmed
        .split('|')
        .slice(1, -1)
        .map((cell) => cleanText(cell));
      if (cells.length) tableRows.push(cells);
      return;
    }
    if (/^[-*]\s+/.test(trimmed)) {
      if (paragraph.length) flush();
      list.push(cleanText(trimmed.replace(/^[-*]\s+/, '')));
      return;
    }
    if (/^>\s*/.test(trimmed)) {
      flush();
      current.blocks.push({
        type: 'quote',
        text: cleanText(trimmed.replace(/^>\s*/, '')),
      });
      return;
    }

    paragraph.push(line.replace(/^\s{2,}/, '').trim());
  });

  flush();
  return questions;
}

export default function SystemDesignCatalog() {
  const [topics, setTopics] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [activeTopic, setActiveTopic] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [query, setQuery] = useState('');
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

    fetch(README_URL)
      .then((response) => {
        if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
        return response.text();
      })
      .then(async (readme) => {
        const parsedTopics = parseTopics(readme);
        const loadedTopics = await Promise.all(
          parsedTopics.map(async (topic) => {
            try {
              const response = await fetch(`${TOPIC_BASE}${topic.file}`);
              if (!response.ok) return { ...topic, markdown: '' };
              return { ...topic, markdown: await response.text() };
            } catch {
              return { ...topic, markdown: '' };
            }
          }),
        );
        if (!active) return;

        const allQuestions = loadedTopics.flatMap((topic) =>
          parseQuestions(topic.markdown, topic),
        );
        setTopics(loadedTopics);
        setQuestions(allQuestions);
        setActiveTopic(loadedTopics[0]?.file || '');
        setSelectedId(allQuestions[0]?.id || '');
        setStatus(allQuestions.length ? 'loaded' : 'empty');
      })
      .catch(() => {
        if (active) setStatus('error');
      });

    return () => {
      active = false;
    };
  }, []);

  const visibleTopics = useMemo(
    () => topics.filter((topic) =>
      !query || `${topic.title} ${topic.keyAreas || ''}`.toLowerCase().includes(query.toLowerCase()),
    ),
    [topics, query],
  );

  const topicQuestions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return questions.filter((question) => {
      if (question.topicFile !== activeTopic) return false;
      return !normalized || `${question.title} ${question.topic}`.toLowerCase().includes(normalized);
    });
  }, [questions, activeTopic, query]);

  const selected =
    topicQuestions.find((question) => question.id === selectedId) || topicQuestions[0];
  const trackerKey = `${README_URL}:${selected?.number || ''}`;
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

  return (
    <article className="concept-practice github-catalog">
      <header className="concept-heading">
        <p className="eyebrow">SYSTEM DESIGN INTERVIEW</p>
        <h1>System Design Topics</h1>
        <p>
          {status === 'loading'
            ? 'Loading topic files and answers...'
            : `${questions.length} questions loaded across ${topics.length} topics.`}
        </p>
      </header>

      {status === 'error' && (
        <div className="catalog-status">
          The repository could not be loaded.
          {' '}
          <a href={REPO_URL} target="_blank" rel="noreferrer">Open source repository</a>.
        </div>
      )}

      {status === 'loaded' && (
        <div className="system-design-layout">
          <aside className="system-topic-browser">
            <input
              className="question-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search topics and questions"
            />
            <div className="system-topic-list">
              {visibleTopics.map((topic) => (
                <button
                  type="button"
                  key={topic.file}
                  className={topic.file === activeTopic ? 'system-topic active' : 'system-topic'}
                  onClick={() => {
                    setActiveTopic(topic.file);
                    const first = questions.find((question) => question.topicFile === topic.file);
                    setSelectedId(first?.id || '');
                  }}
                >
                  <span>{String(topic.number).padStart(2, '0')}</span>
                  <strong>{topic.title}</strong>
                  <em>{topic.questionCount}</em>
                </button>
              ))}
            </div>
          </aside>

          <aside className="question-browser system-question-browser">
            <div className="system-question-heading">Questions</div>
            <div className="question-browser-list">
              {topicQuestions.map((question) => (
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
          </aside>

          {selected && (
            <section className="catalog-answer">
              <div className="panel-title">
                <span>{selected.topic}</span>
                <strong>Question {selected.number}</strong>
              </div>
              <div className="catalog-answer-content system-answer">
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
                {selected.blocks.map((block, index) => {
                  if (block.type === 'paragraph') {
                    return (
                      <p key={index}>
                        {renderInlineLinks(block.text, selected.topicFile)}
                      </p>
                    );
                  }
                  if (block.type === 'subheading') {
                    return <h3 key={index}>{block.text}</h3>;
                  }
                  if (block.type === 'list') {
                    return (
                      <ul key={index}>
                        {block.items.map((item, itemIndex) => (
                          <li key={itemIndex}>{renderInlineLinks(item, selected.topicFile)}</li>
                        ))}
                      </ul>
                    );
                  }
                  if (block.type === 'table') {
                    return (
                      <div className="answer-table" key={index}>
                        <table>
                          <tbody>
                            {block.rows.map((row, rowIndex) => (
                              <tr key={rowIndex}>
                                {row.map((cell, cellIndex) => (
                                  rowIndex === 0
                                    ? <th key={cellIndex}>{renderInlineLinks(cell, selected.topicFile)}</th>
                                    : <td key={cellIndex}>{renderInlineLinks(cell, selected.topicFile)}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    );
                  }
                  if (block.type === 'quote') {
                    return <blockquote key={index}>{renderInlineLinks(block.text, selected.topicFile)}</blockquote>;
                  }
                  if (block.type === 'code') {
                    return (
                      <pre key={index}>
                        <code className={block.language ? `language-${block.language}` : ''}>{block.text}</code>
                      </pre>
                    );
                  }
                  return null;
                })}
              </div>
              <a className="source-link" href={`${REPO_URL}/blob/main/${selected.topicFile}`} target="_blank" rel="noreferrer">
                Open this topic on GitHub →
              </a>
            </section>
          )}
        </div>
      )}
    </article>
  );
}
