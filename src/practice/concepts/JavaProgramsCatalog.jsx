import { useEffect, useMemo, useState } from 'react';

const TREE_URL =
  'https://api.github.com/repos/sathishmepco/Java-Interview-Programs/git/trees/master?recursive=1';
const RAW_BASE =
  'https://raw.githubusercontent.com/sathishmepco/Java-Interview-Programs/master/';
const REPO_URL =
  'https://github.com/sathishmepco/Java-Interview-Programs';

export default function JavaProgramsCatalog() {
  const [files, setFiles] = useState([]);
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState('');
  const [code, setCode] = useState('');
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let active = true;
    fetch(TREE_URL)
      .then((response) => {
        if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
        return response.json();
      })
      .then((tree) => {
        if (!active) return;
        const javaFiles = (tree.tree || [])
          .filter((item) => item.type === 'blob' && /\.java$/i.test(item.path))
          .map((item) => {
            const parts = item.path.split('/');
            return {
              path: item.path,
              name: parts.at(-1).replace(/\.java$/i, ''),
              group: parts.length > 1 ? parts[0].replace(/([A-Z])/g, ' $1').trim() : 'General',
            };
          });
        setFiles(javaFiles);
        setSelected(javaFiles[0] || null);
        setStatus(javaFiles.length ? 'loaded' : 'empty');
      })
      .catch(() => {
        if (active) setStatus('error');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selected) return undefined;
    let active = true;
    setCode('');
    fetch(`${RAW_BASE}${selected.path}`)
      .then((response) => {
        if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
        return response.text();
      })
      .then((text) => {
        if (active) setCode(text);
      })
      .catch(() => {
        if (active) setCode('// Source file could not be loaded.');
      });
    return () => {
      active = false;
    };
  }, [selected]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return normalized
      ? files.filter((file) => `${file.name} ${file.group} ${file.path}`.toLowerCase().includes(normalized))
      : files;
  }, [files, query]);

  return (
    <article className="concept-practice github-catalog">
      <header className="concept-heading">
        <p className="eyebrow">JAVA CODING PRACTICE</p>
        <h1>Java Interview Programs</h1>
        <p>
          {status === 'loading'
            ? 'Loading source programs...'
            : `${files.length} Java programs loaded from the interview repository.`}
        </p>
      </header>

      {status === 'error' && (
        <div className="catalog-status">
          Programs could not be loaded. <a href={REPO_URL} target="_blank" rel="noreferrer">Open source repository</a>.
        </div>
      )}

      {status === 'loaded' && (
        <div className="catalog-layout java-program-layout">
          <aside className="question-browser">
            <input
              className="question-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search Java programs"
            />
            <div className="question-browser-list">
              {filtered.map((file) => (
                <button
                  type="button"
                  key={file.path}
                  className={selected?.path === file.path ? 'question-browser-item active' : 'question-browser-item'}
                  onClick={() => setSelected(file)}
                >
                  <span>{file.group}</span>
                  <strong>{file.name}</strong>
                </button>
              ))}
            </div>
          </aside>

          {selected && (
            <section className="catalog-answer">
              <div className="panel-title">
                <span>{selected.group}</span>
                <strong>{selected.name}.java</strong>
              </div>
              <div className="catalog-answer-content">
                <pre><code>{code || 'Loading source...'}</code></pre>
              </div>
              <a
                className="source-link"
                href={`${REPO_URL}/blob/master/${selected.path}`}
                target="_blank"
                rel="noreferrer"
              >
                Open source on GitHub →
              </a>
            </section>
          )}
        </div>
      )}
    </article>
  );
}
