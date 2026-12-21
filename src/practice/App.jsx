import { useState } from 'react';
import UseStatePractice from './concepts/UseStatePractice.jsx';
import UseEffectPractice from './concepts/UseEffectPractice.jsx';
import HookLesson from './concepts/HookLesson.jsx';
import UseReducerPractice from './concepts/UseReducerPractice.jsx';
import { hookLessons } from './concepts/hooks.js';
import GitHubInterviewCatalog from './concepts/GitHubInterviewCatalog.jsx';

const concepts = [
  { id: 'use-state', label: 'useState', parent: 'React', group: 'Core Hooks', component: UseStatePractice },
  { id: 'use-effect', label: 'useEffect', parent: 'React', group: 'Core Hooks', component: UseEffectPractice },
  ...hookLessons.map((lesson) => ({
    id: lesson.id,
    label: lesson.name,
    parent: 'React',
    group: lesson.group.includes('React 19') ? 'React 19 Hooks' : 'Functional Hooks',
    component: lesson.id === 'use-reducer'
      ? UseReducerPractice
      : () => <HookLesson lesson={lesson} />,
  })),
  {
    id: 'typescript-100',
    label: '100 TypeScript Q&A',
    parent: 'TypeScript',
    group: 'TypeScript Interview Questions',
    component: () => <GitHubInterviewCatalog
      title="TypeScript Interview Questions"
      eyebrow="TypeScript Interview Questions"
      source="https://github.com/Devinterview-io/typescript-interview-questions"
      sourceRaw="https://raw.githubusercontent.com/Devinterview-io/typescript-interview-questions/main/README.md"
    />,
  },
  {
    id: 'react-500',
    label: '500 React Q&A',
    parent: 'React',
    group: 'React Interview Questions',
    component: () => <GitHubInterviewCatalog
      title="ReactJS Interview Questions"
      eyebrow="React Interview Questions"
      source="https://github.com/sudheerj/reactjs-interview-questions"
      sourceRaw="https://raw.githubusercontent.com/sudheerj/reactjs-interview-questions/master/README.md"
    />,
  },
  {
    id: 'javascript-1000',
    label: '1000 JavaScript Q&A',
    parent: 'JavaScript',
    group: 'JavaScript Interview Questions',
    component: () => <GitHubInterviewCatalog
      title="JavaScript Interview Questions"
      eyebrow="JavaScript Interview Questions"
      source="https://github.com/sudheerj/javascript-interview-questions"
      sourceRaw="https://raw.githubusercontent.com/sudheerj/javascript-interview-questions/master/README.md"
    />,
  },
];

export default function App() {
  const [activeId, setActiveId] = useState(concepts[0].id);
  const [activeParent, setActiveParent] = useState('React');
  const activeConcept = concepts.find((concept) => concept.id === activeId);
  const ActivePractice = activeConcept.component;
  const visibleConcepts = concepts.filter((concept) => concept.parent === activeParent);
  const groups = [...new Set(visibleConcepts.map((concept) => concept.group))];

  return (
    <main className="practice-page">
      <header className="practice-header">
        <a className="practice-back" href="/">← Dashboard</a>
        <span>Practice playground</span>
      </header>

      <section className="practice-layout">
        <aside className="concept-sidebar">
          <p className="eyebrow">INTERVIEW PREPARATION</p>
          <div className="parent-navigation" aria-label="Interview topics">
            {['React', 'TypeScript', 'JavaScript'].map((parent) => (
              <button
                key={parent}
                className={activeParent === parent ? 'parent-button active' : 'parent-button'}
                onClick={() => {
                  setActiveParent(parent);
                  const first = concepts.find((concept) => concept.parent === parent);
                  setActiveId(first.id);
                }}
              >
                {parent}
                <span>{concepts.filter((concept) => concept.parent === parent).length}</span>
              </button>
            ))}
          </div>
          {groups.map((group) => (
            <section className="concept-group" key={group}>
              <h2>{group}</h2>
              {visibleConcepts.filter((concept) => concept.group === group).map((concept) => (
                <button
                  key={concept.id}
                  className={concept.id === activeId ? 'concept-item active' : 'concept-item'}
                  onClick={() => setActiveId(concept.id)}
                >
                  <strong>{concept.label}</strong>
                  {concept.parent === 'TypeScript' && <span>Types and patterns</span>}
                </button>
              ))}
            </section>
          ))}
        </aside>

        <div className="practice-content">
          <ActivePractice />
        </div>
      </section>
    </main>
  );
}
