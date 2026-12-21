import { useState } from 'react';
import { hookAnswers } from './hookAnswers.js';

export default function HookLesson({ lesson }) {
  const [liveValue, setLiveValue] = useState(1);
  const [copied, setCopied] = useState(false);

  const copyExample = async () => {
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
            <button type="button" className="copy-code-button" onClick={copyExample}>
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre><code>{lesson.code}</code></pre>
        </section>

        <section className="preview-panel">
          <div className="panel-title"><span>Interview preview</span><strong>Concept</strong></div>
          <div className="preview-output hook-preview">
            <strong>{lesson.name}</strong>
            <p>{lesson.usage}</p>
            <div className="practice-exercise">
              <span>Try it</span>
              <p>Write the example as a standalone component. Add loading or reset behavior, then replace this counter with the hook’s real state.</p>
            </div>
            <div className="preview-actions">
              <button type="button" onClick={() => setLiveValue((value) => value - 1)}>−</button>
              <button type="button" onClick={() => setLiveValue((value) => value + 1)}>+</button>
              <button type="button" className="reset-button" onClick={() => setLiveValue(1)}>Reset</button>
            </div>
            <span className="practice-counter">Practice value: {liveValue}</span>
          </div>
        </section>
      </div>

      <section className="interview-questions">
        <div className="panel-title"><span>Interview questions</span><strong>Practice</strong></div>
        <ol>
          {lesson.questions.map((question, index) => (
            <li key={typeof question === 'string' ? question : question.question}>
              {typeof question === 'string' ? (
                <><strong>{question}</strong><p>{lesson.answers?.[index] || hookAnswers[lesson.id]?.[index] || 'Answer this concept from the explanation and example above.'}</p></>
              ) : (
                <><strong>{question.question}</strong><p>{question.answer}</p></>
              )}
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}
