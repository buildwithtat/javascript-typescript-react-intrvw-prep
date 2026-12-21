import { useEffect, useState } from 'react';

export default function UseEffectPractice() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return undefined;

    const timerId = window.setInterval(() => {
      setSeconds((value) => value + 1);
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [running]);

  return (
    <article className="concept-practice">
      <header className="concept-heading">
        <p className="eyebrow">REACT HOOKS</p>
        <h1>useEffect</h1>
        <p>Effects synchronize a component with external systems and should clean up subscriptions.</p>
      </header>

      <div className="concept-grid">
        <section className="code-panel">
          <div className="panel-title"><span>Practice code</span><strong>JSX</strong></div>
          <pre><code>{`useEffect(() => {
  if (!running) return;

  const timer = setInterval(() => {
    setSeconds(value => value + 1);
  }, 1000);

  return () => clearInterval(timer);
}, [running]);`}</code></pre>
        </section>

        <section className="preview-panel">
          <div className="panel-title"><span>Live preview</span><strong>Timer</strong></div>
          <div className="preview-output">
            <strong>{seconds}s</strong>
            <div className="preview-actions">
              <button type="button" onClick={() => setRunning((value) => !value)}>
                {running ? 'Pause' : 'Start'}
              </button>
              <button type="button" className="reset-button" onClick={() => {
                setRunning(false);
                setSeconds(0);
              }}>Reset</button>
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
