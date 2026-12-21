import { useEffect, useState } from 'react';

function normalizeHeading(value) {
  return value
    .replace(/[#*_`:[\]()]/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function extractSection(markdown, title) {
  if (!markdown) return null;

  const lines = markdown.split(/\r?\n/);
  const target = normalizeHeading(title);
  let headingIndex = -1;
  let headingLevel = 2;

  lines.forEach((line, index) => {
    const match = line.match(/^#{2,4}\s+(.+)$/);
    if (match && normalizeHeading(match[1]).includes(target)) {
      headingIndex = index;
      headingLevel = match[1].length;
    }
  });

  if (headingIndex === -1) return null;

  const section = [];
  for (let index = headingIndex + 1; index < lines.length; index += 1) {
    const line = lines[index];
    const match = line.match(/^#{2,4}\s+/);
    if (match) break;
    if (!line.trim()) continue;
    if (/^<|^<br|^>/.test(line.trim())) continue;
    if (/^\|/.test(line.trim())) continue;
    section.push(line.replace(/<[^>]+>/g, '').replace(/[*_`]/g, '').trim());
  }

  const text = section.join(' ').replace(/\s{2,}/g, ' ').trim();
  return text.slice(0, 2200) || null;
}

export default function InterviewLesson({ lesson }) {
  const [revealed, setRevealed] = useState(false);
  const [sourceAnswer, setSourceAnswer] = useState('');
  const [sourceStatus, setSourceStatus] = useState('idle');

  useEffect(() => {
    let active = true;
    setRevealed(false);
    setSourceAnswer('');

    if (!lesson.sourceRaw) {
      setSourceStatus('unavailable');
      return () => {
        active = false;
      };
    }

    setSourceStatus('loading');
    fetch(lesson.sourceRaw)
      .then((response) => {
        if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
        return response.text();
      })
      .then((markdown) => {
        if (!active) return;
        const section = extractSection(markdown, lesson.name);
        setSourceAnswer(section || '');
        setSourceStatus(section ? 'loaded' : 'not-found');
      })
      .catch(() => {
        if (active) setSourceStatus('error');
      });

    return () => {
      active = false;
    };
  }, [lesson.name, lesson.sourceRaw]);

  const answer = sourceStatus === 'loaded'
    ? sourceAnswer
    : lesson.answer;

  return (
    <article className="concept-practice">
      <header className="concept-heading">
        <p className="eyebrow">{(lesson.group || 'Interview Question').toUpperCase()}</p>
        <h1>{lesson.name}</h1>
        <p>{lesson.summary}</p>
      </header>

      <div className="concept-grid">
        <section className="code-panel">
          <div className="panel-title"><span>Practical example</span><strong>JS</strong></div>
          <pre><code>{lesson.code}</code></pre>
        </section>

        <section className="preview-panel">
          <div className="panel-title"><span>Self-check</span><strong>Answer</strong></div>
          <div className="preview-output interview-answer">
            <strong>
              {sourceStatus === 'loading'
                ? 'Loading GitHub answer...'
                : revealed
                  ? 'Answer revealed'
                  : 'Try answering first'}
            </strong>
            {revealed && <p>{answer}</p>}
            <button type="button" onClick={() => setRevealed((value) => !value)}>
              {revealed ? 'Hide answer' : 'Reveal answer'}
            </button>
          </div>
        </section>
      </div>

      <section className="interview-questions">
        <div className="panel-title"><span>Follow-up questions</span><strong>Practice</strong></div>
        <ol>
          {lesson.followUps.map((question) => <li key={question}>{question}</li>)}
        </ol>
        <a className="source-link" href={lesson.source} target="_blank" rel="noreferrer">Open source interview repository →</a>
      </section>
    </article>
  );
}
