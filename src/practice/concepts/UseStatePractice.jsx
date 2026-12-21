import { useState } from 'react';

export default function UseStatePractice() {
  const [count, setCount] = useState(0);

  return (
    <article className="concept-practice">
      <header className="concept-heading">
        <p className="eyebrow">REACT HOOKS</p>
        <h1>useState</h1>
        <p>State lets a component remember values and re-render when those values change.</p>
      </header>

      <div className="concept-grid">
        <section className="code-panel">
          <div className="panel-title"><span>Practice code</span><strong>JSX</strong></div>
          <pre><code>{`const [count, setCount] = useState(0);

<button onClick={() => setCount(count + 1)}>
  Count: {count}
</button>`}</code></pre>
        </section>

        <section className="preview-panel">
          <div className="panel-title"><span>Live preview</span><strong>Output</strong></div>
          <div className="preview-output">
            <strong>{count}</strong>
            <div className="preview-actions">
              <button type="button" onClick={() => setCount((value) => value - 1)}>−</button>
              <button type="button" onClick={() => setCount((value) => value + 1)}>+</button>
              <button type="button" className="reset-button" onClick={() => setCount(0)}>Reset</button>
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
