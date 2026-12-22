import { useEffect, useMemo, useState } from 'react';

const sources = [
  {
    category: 'Java',
    title: 'Java interview questions',
    raw: 'https://raw.githubusercontent.com/Devinterview-io/java-interview-questions/main/README.md',
    source: 'https://github.com/Devinterview-io/java-interview-questions',
  },
  {
    category: 'React',
    title: 'React interview questions',
    raw: 'https://raw.githubusercontent.com/Devinterview-io/react-interview-questions/main/README.md',
    source: 'https://github.com/Devinterview-io/react-interview-questions',
  },
  {
    category: 'Spring Boot',
    title: 'Java, JEE, Spring and microservices',
    raw: 'https://raw.githubusercontent.com/yassine-mabrouk/-QuestionsInterview_Java_JEE_SpringBoot_Microservices/main/README.md',
    source: 'https://github.com/yassine-mabrouk/-QuestionsInterview_Java_JEE_SpringBoot_Microservices',
  },
  {
    category: 'AWS',
    title: 'AWS interview questions',
    raw: 'https://raw.githubusercontent.com/Devinterview-io/aws-interview-questions/main/README.md',
    source: 'https://github.com/Devinterview-io/aws-interview-questions',
  },
];

const scenarios = [
  {
    category: 'JPMC Round Scenario',
    title: 'Design a high-volume account transaction API',
    answer:
      'Clarify the account operation, consistency, idempotency, throughput, latency, audit, and regional requirements. Use a REST endpoint, JWT authentication, Spring Security, an idempotency key, a transactional service, database constraints, optimistic locking or a ledger, and an audit event. Publish account events to Kafka, add retries and DLQ handling, and expose metrics and correlation IDs. React should show loading, retryable failures, and account state without trusting client balances.',
  },
  {
    category: 'JPMC Round Scenario',
    title: 'Build a React page that safely displays financial data',
    answer:
      'Use TypeScript props, controlled inputs, accessible components, and a single data-loading state. Fetch with an AbortController, invalidate stale responses, handle 401/403/429/5xx, and never format currency or risk decisions only on the client. Render monetary values from server-authoritative minor units, use stable keys, memoize expensive derived values only after measurement, and prevent sensitive data from appearing in logs.',
  },
  {
    category: 'JPMC Round Scenario',
    title: 'Explain how you would migrate a monolith to microservices',
    answer:
      'Start with a business-capability and data-owner map. Extract one bounded context behind a strangler interface, maintain dual-write or an outbox only temporarily, and add observability before migration. Prefer domain events and an API contract. Expand with feature flags and rollback plans. Avoid distributed transactions when a saga or eventual-consistency workflow is more suitable.',
  },
  {
    category: 'JPMC Round Scenario',
    title: 'Design secure AWS deployment for a Spring Boot application',
    answer:
      'Deploy containers to ECS or EKS behind an Application Load Balancer. Place private subnets around services and databases, terminate TLS at the edge or load balancer, use IAM roles rather than access keys, store secrets in Secrets Manager, and rotate credentials. Use RDS Multi-AZ for relational data, CloudWatch for metrics and alarms, and least-privilege security groups. Deploy with immutable artifacts and a rolling or canary release.',
  },
];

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

function parseDevinterview(markdown, category) {
  const lines = markdown.split(/\r?\n/);
  const questions = [];
  let current = null;
  let code = '';
  let insideCode = false;

  lines.forEach((line) => {
    const heading = line.match(/^##\s+\d+\.\s+(.+)$/);
    if (heading) {
      if (current) questions.push(current);
      current = {
        id: `${category}-${questions.length + 1}`,
        category,
        number: `${category}-${questions.length + 1}`,
        title: cleanText(heading[1]),
        blocks: [],
      };
      code = '';
      return;
    }
    if (!current) return;
    const trimmed = line.trim();
    if (/^```/.test(trimmed)) {
      if (insideCode) {
        current.blocks.push({ type: 'code', text: code.trim() });
        code = '';
      }
      insideCode = !insideCode;
      return;
    }
    if (insideCode) {
      code += `${line}\n`;
      return;
    }
    if (!trimmed || /^<br/i.test(trimmed) || /^#{2,6}\s/.test(trimmed)) return;
    if (/^[-*]\s+/.test(trimmed)) {
      current.blocks.push({ type: 'list', items: [cleanText(trimmed.replace(/^[-*]\s+/, ''))] });
      return;
    }
    current.blocks.push({ type: 'paragraph', text: cleanText(trimmed) });
  });
  if (current) questions.push(current);
  return questions;
}

function parseSpringQuestions(markdown) {
  const questions = [];
  let category = 'Spring Boot';

  markdown.split(/\r?\n/).forEach((line) => {
    const section = line.match(/^##\s+(.+)$/);
    if (section) {
      const title = cleanText(section[1]);
      if (/spring|microservice|jee/i.test(title)) category = 'Spring Boot';
      return;
    }
    const match = line.match(/^-\s*(\d+)\s*\.\s*(.+)$/);
    if (!match) return;

    const rest = match[2];
    const split = rest.match(/^([^:？?]+(?::|？|\?)?)\s*(.*)$/);
    const title = cleanText(split?.[1] || rest);
    const answer = cleanText(split?.[2] || rest);
    questions.push({
      id: `Spring Boot-${match[1]}`,
      category,
      number: `SB-${match[1]}`,
      title,
      blocks: [
        { type: 'paragraph', text: answer && answer !== title ? answer : 'Review this concept and explain its purpose, lifecycle, trade-offs, and a practical example.' },
      ],
    });
  });
  return questions;
}

export default function JpmcFullStackCatalog() {
  const [questions, setQuestions] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedId, setSelectedId] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let active = true;
    Promise.all(sources.map(async (source) => {
      try {
        const response = await fetch(source.raw);
        if (!response.ok) return [];
        const markdown = await response.text();
        return source.category === 'Spring Boot'
          ? parseSpringQuestions(markdown)
          : parseDevinterview(markdown, source.category);
      } catch {
        return [];
      }
    })).then((groups) => {
      if (!active) return;
      const loaded = groups.flat();
      const withScenarios = [
        ...loaded,
        ...scenarios.map((scenario, index) => ({
          id: `JPMC-Scenario-${index + 1}`,
          category: scenario.category,
          number: `JPMC-${index + 1}`,
          title: scenario.title,
          blocks: [{ type: 'paragraph', text: scenario.answer }],
        })),
      ];
      setQuestions(withScenarios);
      setSelectedId(withScenarios[0]?.id || '');
      setStatus(withScenarios.length ? 'loaded' : 'empty');
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return questions.filter((question) => {
      const categoryMatches = activeCategory === 'All' || question.category === activeCategory;
      const textMatches =
        !normalized
        || `${question.title} ${question.category} ${question.blocks.map((block) => block.text || '').join(' ')}`
          .toLowerCase()
          .includes(normalized);
      return categoryMatches && textMatches;
    });
  }, [questions, activeCategory, query]);

  const selected =
    filtered.find((question) => question.id === selectedId) || filtered[0];
  const categories = ['All', ...new Set(questions.map((question) => question.category))];

  return (
    <article className="concept-practice github-catalog">
      <header className="concept-heading">
        <p className="eyebrow">JPMC FULL STACK DEVELOPER INTERVIEW</p>
        <h1>Java, React, Spring Boot and AWS</h1>
        <p>
          {status === 'loading'
            ? 'Loading full-stack interview sources...'
            : `${questions.length} questions and scenarios loaded.`}
        </p>
      </header>

      <div className="jpmc-category-bar" aria-label="Technology categories">
        {categories.map((category) => (
          <button
            type="button"
            key={category}
            className={activeCategory === category ? 'active' : ''}
            onClick={() => {
              setActiveCategory(category);
              setSelectedId('');
            }}
          >
            {category}
          </button>
        ))}
      </div>

      {status === 'loaded' && (
        <div className="system-design-layout jpmc-layout">
          <aside className="system-topic-browser">
            <input
              className="question-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search Java, React, Spring or AWS"
            />
            <div className="system-topic-list">
              {filtered.map((question) => (
                <button
                  type="button"
                  key={question.id}
                  className={selected?.id === question.id ? 'system-topic active' : 'system-topic'}
                  onClick={() => setSelectedId(question.id)}
                >
                  <span>{question.number}</span>
                  <strong>{question.title}</strong>
                  <em>{question.category}</em>
                </button>
              ))}
            </div>
          </aside>

          {selected && (
            <section className="catalog-answer jpmc-answer">
              <div className="panel-title">
                <span>{selected.category}</span>
                <strong>{selected.number}</strong>
              </div>
              <div className="catalog-answer-content system-answer">
                <h2>{selected.title}</h2>
                {selected.blocks.map((block, index) => {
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
                  return <p key={index}>{block.text}</p>;
                })}
              </div>
              <div className="jpmc-source-links">
                {sources.map((source) => (
                  <a key={source.category} href={source.source} target="_blank" rel="noreferrer">
                    {source.category} source →
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </article>
  );
}
