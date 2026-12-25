import { useState } from 'react';
import GitHubInterviewCatalog from './concepts/GitHubInterviewCatalog.jsx';
import SystemDesignCatalog from './concepts/SystemDesignCatalog.jsx';
import JavaRoadmapCatalog from './concepts/JavaRoadmapCatalog.jsx';
import DsaCatalog from './concepts/DsaCatalog.jsx';
import InterviewNotesCatalog from './concepts/InterviewNotesCatalog.jsx';
import JpmcFullStackCatalog from './concepts/JpmcFullStackCatalog.jsx';
import JpmcCodingCatalog from './concepts/JpmcCodingCatalog.jsx';
import MasterInterviewCatalog from './concepts/MasterInterviewCatalog.jsx';

const concepts = [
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
  {
    id: 'system-design-400',
    label: '400 System Design Q&A',
    parent: 'System Design',
    group: 'System Design Interview',
    component: () => <SystemDesignCatalog />,
  },
  {
    id: 'system-design-top-16',
    label: 'Top 16 System Design',
    parent: 'System Design',
    group: 'Curated Interview Set',
    component: () => <MasterInterviewCatalog category="System Design" />,
  },
  {
    id: 'java-complete-roadmap',
    label: 'Java Complete Roadmap',
    parent: 'Java',
    group: 'Java Learning Roadmap',
    component: () => <JavaRoadmapCatalog />,
  },
  {
    id: 'dsa-java',
    label: 'Java DSA Solutions',
    parent: 'DSA',
    group: 'Data Structures and Algorithms',
    component: () => <DsaCatalog />,
  },
  {
    id: 'dsa-top-16',
    label: 'Top 16 DSA Topics',
    parent: 'DSA',
    group: 'Curated Interview Set',
    component: () => <MasterInterviewCatalog category="DSA" />,
  },
  {
    id: 'interview-notes',
    label: 'Realtime Interview Notes',
    parent: 'Interview Notes',
    group: 'Technology Notes',
    component: () => <InterviewNotesCatalog />,
  },
  {
    id: 'jpmc-fullstack',
    label: 'JPMC Full Stack Prep',
    parent: 'JPMC Full Stack',
    group: 'Company Interview Preparation',
    component: () => <JpmcFullStackCatalog />,
  },
  {
    id: 'jpmc-coding',
    label: 'JPMC Coding Round',
    parent: 'JPMC Coding Round',
    group: 'Coding and Problem Solving',
    component: () => <JpmcCodingCatalog />,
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
            {['React', 'TypeScript', 'JavaScript', 'System Design', 'Java', 'DSA', 'Interview Notes', 'JPMC Full Stack', 'JPMC Coding Round'].map((parent) => (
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
