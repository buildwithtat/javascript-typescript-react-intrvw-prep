import { useEffect, useMemo, useState } from 'react';
import mermaid from 'mermaid';

const REPO_URL = 'https://github.com/ajayduraisamy/java-complete-roadmap';
const README_URL =
  'https://raw.githubusercontent.com/ajayduraisamy/java-complete-roadmap/main/README.md';
const RAW_BASE =
  'https://raw.githubusercontent.com/ajayduraisamy/java-complete-roadmap/main/';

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

function parseModules(markdown) {
  const modules = [];
  const rowPattern =
    /^\|\s*\[(\d{2})\]\(([^)]+\/README\.md)\)\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|/gm;
  let match;

  while ((match = rowPattern.exec(markdown)) !== null) {
    modules.push({
      number: match[1],
      folder: match[2].replace(/\/README\.md$/, ''),
      title: cleanText(match[3]),
      level: cleanText(match[4]),
      summary: cleanText(match[5]),
    });
  }

  return modules.sort((a, b) => a.number.localeCompare(b.number));
}

function parseTopicLinks(markdown, moduleFolder) {
  const topics = [];
  const pattern = /\[([^\]]+)\]\(([^)]+\.md)\)/g;
  let match;

  while ((match = pattern.exec(markdown)) !== null) {
    if (match[2].startsWith('../') || /^https?:\/\//i.test(match[2])) continue;
    const fileName = match[2].replace(/^\.\//, '').split('#')[0];
    if (/^README\.md$/i.test(fileName)) continue;
    topics.push({
      title: cleanText(match[1]),
      file: `${moduleFolder}/${fileName}`,
    });
  }

  const unique = new Map();
  topics.forEach((topic) => unique.set(topic.file, topic));
  return [...unique.values()];
}

function parseMarkdown(markdown) {
  const lines = markdown.split(/\r?\n/);
  const blocks = [];
  let paragraph = [];
  let list = [];
  let code = '';
  let insideCode = false;
  let codeLanguage = '';

  const flushParagraph = () => {
    if (!paragraph.length) return;
    blocks.push({ type: 'paragraph', text: paragraph.join(' ') });
    paragraph = [];
  };

  const flushList = () => {
    if (!list.length) return;
    blocks.push({ type: 'list', items: [...list] });
    list = [];
  };

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (/^```/.test(trimmed)) {
      if (insideCode) {
        flushParagraph();
        flushList();
        const diagramText = code.trim();
        blocks.push({
          type: codeLanguage === 'mermaid'
            || /^(flowchart|graph|sequenceDiagram|classDiagram|stateDiagram(?:-v2)?|erDiagram|gantt|journey|pie|mindmap|timeline)\b/i.test(diagramText)
            ? 'mermaid'
            : 'code',
          text: diagramText,
        });
        code = '';
        codeLanguage = '';
      } else {
        codeLanguage = trimmed.slice(3).trim().toLowerCase();
      }
      insideCode = !insideCode;
      return;
    }
    if (insideCode) {
      code += `${line}\n`;
      return;
    }
    if (!trimmed || /^---+$/.test(trimmed)) {
      flushParagraph();
      flushList();
      return;
    }
    if (/^#{1,6}\s/.test(trimmed)) {
      flushParagraph();
      flushList();
      blocks.push({
        type: 'heading',
        level: trimmed.match(/^#+/)?.[0].length || 2,
        text: cleanText(trimmed.replace(/^#{1,6}\s+/, '')),
      });
      return;
    }
    if (/^\|/.test(trimmed) || /^[-:]+\s*\|/.test(trimmed)) return;
    if (/^[-*]\s+/.test(trimmed)) {
      flushParagraph();
      list.push(cleanText(trimmed.replace(/^[-*]\s+/, '')));
      return;
    }
    if (/^\d+\.\s+/.test(trimmed)) {
      flushParagraph();
      list.push(cleanText(trimmed.replace(/^\d+\.\s+/, '')));
      return;
    }
    paragraph.push(cleanText(line));
  });

  flushParagraph();
  flushList();
  return blocks;
}

function MermaidDiagram({ chart, index }) {
  const [svg, setSvg] = useState('');
  const [error, setError] = useState('');
  const [renderKey] = useState(
    `java-roadmap-mermaid-${index}-${Math.random().toString(36).slice(2)}`,
  );

  useEffect(() => {
    let active = true;
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'default',
    });

    mermaid.render(renderKey, chart)
      .then((result) => {
        if (active) setSvg(result.svg);
      })
      .catch((renderError) => {
        if (active) setError(renderError?.message || 'Diagram could not be rendered.');
      });

    return () => {
      active = false;
    };
  }, [chart, renderKey]);

  if (error) {
    return (
      <pre className="mermaid-diagram-error">
        <code>{chart}</code>
      </pre>
    );
  }

  return (
    <div
      className="mermaid-diagram"
      aria-label="Flowchart diagram"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

export default function JavaRoadmapCatalog() {
  const [modules, setModules] = useState([]);
  const [activeModule, setActiveModule] = useState('');
  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState('');
  const [content, setContent] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let active = true;
    fetch(README_URL)
      .then((response) => {
        if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
        return response.text();
      })
      .then((markdown) => {
        if (!active) return;
        const parsed = parseModules(markdown);
        setModules(parsed);
        setActiveModule(parsed[0]?.folder || '');
        setStatus(parsed.length ? 'loaded' : 'empty');
      })
      .catch(() => {
        if (active) setStatus('error');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const module = modules.find((item) => item.folder === activeModule);
    if (!module) return undefined;
    let active = true;
    setTopics([]);
    setSelectedTopic('');
    setContent('');

    fetch(`${RAW_BASE}${module.folder}/README.md`)
      .then((response) => {
        if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
        return response.text();
      })
      .then((markdown) => {
        if (!active) return;
        const parsedTopics = parseTopicLinks(markdown, module.folder);
        setTopics(parsedTopics);
        setSelectedTopic(parsedTopics[0]?.file || `${module.folder}/README.md`);
        setContent(markdown);
      })
      .catch(() => {
        if (active) setContent('# Topic unavailable\n\nThe source README could not be loaded.');
      });

    return () => {
      active = false;
    };
  }, [activeModule, modules]);

  useEffect(() => {
    if (!selectedTopic) return undefined;
    let active = true;
    setContent('');

    fetch(`${RAW_BASE}${selectedTopic}`)
      .then((response) => {
        if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
        return response.text();
      })
      .then((markdown) => {
        if (active) setContent(markdown);
      })
      .catch(() => {
        if (active) setContent('# Topic unavailable\n\nThe source file could not be loaded.');
      });

    return () => {
      active = false;
    };
  }, [selectedTopic]);

  const visibleModules = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return modules;
    return modules.filter((module) =>
      `${module.number} ${module.title} ${module.summary}`.toLowerCase().includes(normalized),
    );
  }, [modules, query]);

  const active = modules.find((module) => module.folder === activeModule);
  const blocks = parseMarkdown(content);

  return (
    <article className="concept-practice github-catalog">
      <header className="concept-heading">
        <p className="eyebrow">JAVA COMPLETE ROADMAP</p>
        <h1>Java Learning Roadmap</h1>
        <p>
          {status === 'loading'
            ? 'Loading the 38-module roadmap...'
            : `${modules.length} modules from beginner to advanced Java development.`}
        </p>
      </header>

      {status === 'error' && (
        <div className="catalog-status">
          The roadmap could not be loaded.{' '}
          <a href={REPO_URL} target="_blank" rel="noreferrer">Open the source repository</a>.
        </div>
      )}

      {status === 'loaded' && (
        <div className="java-roadmap-layout">
          <aside className="java-roadmap-modules">
            <input
              className="question-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search Java modules"
            />
            <div className="java-roadmap-module-list">
              {visibleModules.map((module) => (
                <button
                  type="button"
                  key={module.folder}
                  className={module.folder === activeModule ? 'java-roadmap-module active' : 'java-roadmap-module'}
                  onClick={() => setActiveModule(module.folder)}
                >
                  <span>{module.number}</span>
                  <strong>{module.title}</strong>
                  <em>{module.level}</em>
                </button>
              ))}
            </div>
          </aside>

          <aside className="java-roadmap-topics">
            <div className="java-roadmap-topic-heading">
              <strong>{active?.title || 'Module topics'}</strong>
              <span>{topics.length} topics</span>
            </div>
            <div className="java-roadmap-topic-list">
              <button
                type="button"
                className={selectedTopic.endsWith('/README.md') ? 'java-roadmap-topic active' : 'java-roadmap-topic'}
                onClick={() => setSelectedTopic(`${activeModule}/README.md`)}
              >
                <span>Overview</span>
                <strong>{active?.title || 'Module overview'}</strong>
              </button>
              {topics.map((topic) => (
                <button
                  type="button"
                  key={topic.file}
                  className={selectedTopic === topic.file ? 'java-roadmap-topic active' : 'java-roadmap-topic'}
                  onClick={() => setSelectedTopic(topic.file)}
                >
                  <span>Topic</span>
                  <strong>{topic.title}</strong>
                </button>
              ))}
            </div>
          </aside>

          {active && (
            <section className="catalog-answer">
              <div className="panel-title">
                <span>Module {active.number}</span>
                <strong>{active.title}</strong>
              </div>
              <div className="catalog-answer-content java-roadmap-answer">
                {blocks.map((block, index) => {
                  if (block.type === 'heading') {
                    const Heading = block.level <= 2 ? 'h2' : 'h3';
                    return <Heading key={index}>{block.text}</Heading>;
                  }
                  if (block.type === 'list') {
                    return (
                      <ul key={index}>
                        {block.items.map((item, itemIndex) => (
                          <li key={itemIndex}>{item}</li>
                        ))}
                      </ul>
                    );
                  }
                  if (block.type === 'code') {
                    return (
                      <pre key={index}>
                        <code>{block.text}</code>
                      </pre>
                    );
                  }
                  if (block.type === 'mermaid') {
                    return <MermaidDiagram key={index} chart={block.text} index={index} />;
                  }
                  return <p key={index}>{block.text}</p>;
                })}
              </div>
              <a
                className="source-link"
                href={`${REPO_URL}/blob/main/${selectedTopic}`}
                target="_blank"
                rel="noreferrer"
              >
                Open this lesson on GitHub →
              </a>
            </section>
          )}
        </div>
      )}
    </article>
  );
}
