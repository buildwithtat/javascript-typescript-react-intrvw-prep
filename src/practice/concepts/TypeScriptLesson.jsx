import { useState } from 'react';

export default function TypeScriptLesson({ lesson }) {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    await navigator.clipboard.writeText(lesson.code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <article className="concept-practice">
      <header className="concept-heading">
        <p className="eyebrow">{lesson.group.toUpperCase()}</p>
        <h1>{lesson.name}</h1>
        <p>{lesson.summary}</p>
      </header>

      <div className="concept-grid">
        <section className="code-panel">
          <div className="panel-title">
            <span>Practical example</span>
            <button type="button" className="copy-code-button" onClick={copyCode}>
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre><code>{lesson.code}</code></pre>
        </section>

        <section className="preview-panel">
          <div className="panel-title"><span>Practice task</span><strong>TypeScript</strong></div>
          <div className="preview-output hook-preview">
            <strong>{lesson.name}</strong>
            <div className="practice-exercise">
              <span>Try it</span>
              <p>Type this example, change it for a real application case, and ask: what should happen if the input is invalid or missing?</p>
            </div>
          </div>
        </section>
      </div>

      <section className="interview-questions">
        <div className="panel-title"><span>Interview questions and answers</span><strong>Practice</strong></div>
        <ol>
          {lesson.questions.map(([question, answer]) => (
            <li key={question}><strong>{question}</strong><p>{answer}</p></li>
          ))}
        </ol>
      </section>
    </article>
  );
}
