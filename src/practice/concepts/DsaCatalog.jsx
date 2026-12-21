import { useEffect, useMemo, useState } from 'react';

const TREE_URL =
  'https://api.github.com/repos/Vishal023/Data-Structure-and-Algorithms/git/trees/master?recursive=1';
const RAW_BASE =
  'https://raw.githubusercontent.com/Vishal023/Data-Structure-and-Algorithms/master/';
const REPO_URL =
  'https://github.com/Vishal023/Data-Structure-and-Algorithms';
const SITE_URL =
  'https://vishal023.github.io/Data-Structure-and-Algorithms/';

export default function DsaCatalog() {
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
              name: parts.at(-1).replace(/\.java$/i, '').replace(/([A-Z])/g, ' $1').trim(),
              group: parts[0],
            };
          })
          .sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name));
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

  const groups = [...new Set(filtered.map((file) => file.group))];

  return (
    <article className="concept-practice github-catalog">
      <header className="concept-heading">
        <p className="eyebrow">DATA STRUCTURES AND ALGORITHMS</p>
        <h1>Java DSA Solutions</h1>
        <p>
          {status === 'loading'
            ? 'Loading Java solutions...'
            : `${files.length} Java source files loaded from the DSA repository.`}
        </p>
      </header>

      {status === 'error' && (
        <div className="catalog-status">
          DSA solutions could not be loaded.
          {' '}
          <a href={REPO_URL} target="_blank" rel="noreferrer">Open source repository</a>
          {' '}or{' '}
          <a href={SITE_URL} target="_blank" rel="noreferrer">open the project site</a>.
        </div>
      )}

      {status === 'loaded' && (
        <div className="catalog-layout java-program-layout">
          <aside className="question-browser">
            <input
              className="question-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search DSA topics and Java solutions"
            />
            <div className="question-browser-list dsa-browser-list">
              {groups.map((group) => (
                <section className="dsa-group" key={group}>
                  <h2>{group}</h2>
                  {filtered.filter((file) => file.group === group).map((file) => (
                    <button
                      type="button"
                      key={file.path}
                      className={selected?.path === file.path ? 'question-browser-item active' : 'question-browser-item'}
                      onClick={() => setSelected(file)}
                    >
                      <span>Java</span>
                      <strong>{file.name}</strong>
                    </button>
                  ))}
                </section>
              ))}
            </div>
          </aside>

          {selected && (
            <section className="catalog-answer">
              <div className="panel-title">
                <span>{selected.group}</span>
                <strong>{selected.path.split('/').at(-1)}</strong>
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
                Open solution on GitHub →
              </a>
            </section>
          )}
        </div>
      )}
    </article>
  );
}
