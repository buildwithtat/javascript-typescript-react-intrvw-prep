import { useEffect, useMemo, useState } from 'react';

const topicDefinitions = [
  { title: 'React Interview', category: 'React', icon: 'R', tone: 'violet', sourceRaw: 'https://raw.githubusercontent.com/sudheerj/reactjs-interview-questions/master/README.md' },
  { title: 'JavaScript Interview', category: 'JavaScript', icon: 'JS', tone: 'yellow', sourceRaw: 'https://raw.githubusercontent.com/sudheerj/javascript-interview-questions/master/README.md' },
  { title: 'TypeScript Interview', category: 'TypeScript', icon: 'TS', tone: 'blue', sourceRaw: 'https://raw.githubusercontent.com/Devinterview-io/typescript-interview-questions/main/README.md' },
  { title: 'System Design Interview', category: 'System Design', icon: 'SD', tone: 'green', sourceRaw: 'https://raw.githubusercontent.com/AkshayAshokCode/System-Design-Interview-Questions-and-Answers/main/README.md' },
  { title: 'Java Interview', category: 'Java', icon: 'JV', tone: 'yellow', sourceRaw: 'https://raw.githubusercontent.com/sudheerj/java-interview-questions/master/README.md' },
  { title: 'DSA in Java', category: 'DSA', icon: 'DSA', tone: 'violet', sourceRaw: 'https://vishal023.github.io/Data-Structure-and-Algorithms/' },
  { title: 'Realtime Interview Notes', category: 'Interview Notes', icon: 'IN', tone: 'green', sourceRaw: 'https://raw.githubusercontent.com/sunilsoni/interviewnotes/main/README.md' },
  { title: 'JPMC Full Stack', category: 'JPMC Full Stack', icon: 'JPMC', tone: 'blue', sourceRaw: 'jpmc-fullstack' },
];

const questions = [
  { id: 1, title: 'Explain the difference between useEffect and useLayoutEffect', topic: 'React Hooks', difficulty: 'Medium', time: '8 min', done: true },
  { id: 2, title: 'Implement a custom debounce hook', topic: 'React Hooks', difficulty: 'Hard', time: '20 min', done: false },
  { id: 3, title: 'What is event delegation in JavaScript?', topic: 'JavaScript Core', difficulty: 'Easy', time: '5 min', done: false },
  { id: 4, title: 'Explain closures with a practical example', topic: 'JavaScript Core', difficulty: 'Medium', time: '10 min', done: false },
];

function Icon({ name, size = 20 }) {
  const paths = {
    grid: 'M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z',
    book: 'M5 4.5A2.5 2.5 0 0 1 7.5 2H20v15H7.5A2.5 2.5 0 0 0 5 19.5v-15ZM5 19.5A2.5 2.5 0 0 1 7.5 17H20v4H7.5A2.5 2.5 0 0 1 5 18.5',
    chart: 'M4 20V10m5 10V4m6 16v-7m5 7V7',
    bookmark: 'M6 3h12v18l-6-4-6 4V3Z',
    settings: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm8-3.5-2-1v-2l-2-1-1.5 1h-5L8 7.5l-2 1v2l-2 1 2 1v2l2 1 1.5-1h5l1.5 1 2-1v-2l2-1Z',
    search: 'm21 21-4.35-4.35M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
    clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-16v6l4 2',
    arrow: 'M5 12h14m-6-6 6 6-6 6',
    flame: 'M12 22c4 0 7-3 7-7 0-3-2-6-5-9 0 3-2 5-4 6-1-2-1-4 0-6-3 3-5 6-5 9 0 4 3 7 7 7Zm0-3c-2 0-3-1.5-3-3 0-1.5 1-3 3-5 0 2 2 3 2 5 0 1.5-1 3-2 3Z',
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export default function App() {
  const [activeNav, setActiveNav] = useState('Dashboard');
  const [query, setQuery] = useState('');
  const [completed, setCompleted] = useState(() => new Set(questions.filter((item) => item.done).map((item) => item.id)));
  const [started, setStarted] = useState(false);
  const [tracker, setTracker] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('interview-practice-tracker') || '{}');
    } catch {
      return {};
    }
  });
  const [topicTotals, setTopicTotals] = useState({});

  useEffect(() => {
    let active = true;
    Promise.all(topicDefinitions.map(async (topic) => {
      try {
        if (topic.category === 'JPMC Full Stack') {
          const sources = [
            'https://raw.githubusercontent.com/Devinterview-io/java-interview-questions/main/README.md',
            'https://raw.githubusercontent.com/Devinterview-io/react-interview-questions/main/README.md',
            'https://raw.githubusercontent.com/yassine-mabrouk/-QuestionsInterview_Java_JEE_SpringBoot_Microservices/main/README.md',
            'https://raw.githubusercontent.com/Devinterview-io/aws-interview-questions/main/README.md',
          ];
          const documents = await Promise.all(sources.map((url) => fetch(url).then((response) => response.ok ? response.text() : '')));
          const count = documents.reduce((sum, markdown, index) => {
            if (index === 2) return sum + (markdown.match(/^-\s*\d+\s*\./gm) || []).length;
            return sum + (markdown.match(/^##\s+\d+\.\s+/gm) || []).length;
          }, 4);
          return [topic.title, count];
        }
        const response = await fetch(topic.sourceRaw);
        if (!response.ok) return [topic.title, 0];
        const markdown = await response.text();
        let count = 0;
        if (topic.category === 'TypeScript') {
          count = (markdown.match(/^##\s+\d+\.\s+/gm) || []).length;
        } else if (topic.category === 'Interview Notes') {
          count = (markdown.match(/^\s*[-*]\s+\[[^\]]+\]\(/gm) || []).length;
        } else if (topic.category === 'Java') {
          count = (markdown.match(/^\|\s*\d+\s*\|\s*\[.+?\]\(#.+?\)\s*\|/gm) || []).length;
        } else if (topic.category === 'System Design') {
          const counts = [...markdown.matchAll(/^\|\s*(\d{2})\s*\|[^|]*\|[^|]*\|\s*(\d+)\s*\|/gm)]
            .map((match) => Number(match[2]));
          count = counts.reduce((sum, value) => sum + value, 0);
        } else {
          count = (markdown.match(/^\|\s*\d+\s*\|\s*\[.+?\]\(#.+?\)\s*\|/gm) || []).length;
        }
        return [topic.title, count];
      } catch {
        return [topic.title, 0];
      }
    })).then((entries) => {
      if (active) setTopicTotals(Object.fromEntries(entries));
    });
    const refreshTracker = () => {
      try {
        setTracker(JSON.parse(localStorage.getItem('interview-practice-tracker') || '{}'));
      } catch {
        setTracker({});
      }
    };
    window.addEventListener('storage', refreshTracker);
    window.addEventListener('focus', refreshTracker);
    return () => {
      active = false;
      window.removeEventListener('storage', refreshTracker);
      window.removeEventListener('focus', refreshTracker);
    };
  }, []);
  const now = new Date();
  const windowsUsername = __WINDOWS_USERNAME__;
  const displayName = windowsUsername
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local timezone';
  const dateLabel = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(now);

  const filteredTopics = useMemo(
    () => topicDefinitions
      .map((topic) => {
        const questions = topicTotals[topic.title] || 0;
        const confirmed = Object.keys(tracker).filter((key) => key.startsWith(`${topic.sourceRaw}:`)).length;
        const progress = questions ? Math.round((confirmed / questions) * 100) : 0;
        return { ...topic, questions, confirmed, progress };
      })
      .filter((topic) => `${topic.title} ${topic.category}`.toLowerCase().includes(query.toLowerCase())),
    [query, topicTotals, tracker],
  );

  const toggleQuestion = (id) => {
    setCompleted((current) => {
      const next = new Set(current);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const navItems = [
    ['Dashboard', 'grid'],
    ['Practice', 'book'],
    ['Progress', 'chart'],
    ['Saved', 'bookmark'],
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">IP</span><span>InterviewPrep</span></div>
        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map(([label, icon]) => (
            <button
              key={label}
              className={activeNav === label ? 'nav-item active' : 'nav-item'}
              onClick={() => {
                setActiveNav(label);
                if (label === 'Practice') window.location.href = '/practice.html';
              }}
            >
              <Icon name={icon} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-item"><Icon name="settings" /><span>Settings</span></button>
          <div className="profile">
            <div className="avatar">{initials}</div>
            <div><strong>{displayName}</strong><span>{timezone}</span></div>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="search"><Icon name="search" size={18} /><input aria-label="Search topics" placeholder="Search topics or questions..." value={query} onChange={(event) => setQuery(event.target.value)} /></div>
          <button className="streak" aria-label="Seven day streak"><Icon name="flame" size={18} /><strong>7</strong><span>day streak</span></button>
        </header>

        <div className="content">
          <section className="hero-row">
            <div>
              <p className="eyebrow">{dateLabel.toUpperCase()} · {timezone}</p>
              <h1>{greeting}, {displayName}</h1>
              <p className="subtitle">Ready to level up your interview skills?</p>
            </div>
            <button className={started ? 'start-button active' : 'start-button'} onClick={() => setStarted((value) => !value)}>
              {started ? 'Session active' : 'Start practice'} <Icon name="arrow" size={18} />
            </button>
          </section>

          {started && (
            <section className="session-banner">
              <div className="session-icon"><Icon name="clock" size={22} /></div>
              <div><strong>React interview session</strong><span>Mixed questions · 25 minutes</span></div>
              <button onClick={() => setStarted(false)}>End session</button>
            </section>
          )}

          <section>
            <div className="section-heading"><div><h2>Practice areas</h2><p>Build confidence one topic at a time</p></div><button className="text-button">View all <Icon name="arrow" size={16} /></button></div>
            <div className="topic-grid">
              {filteredTopics.map((topic) => (
                <article className="topic-card" key={topic.title}>
                  <div className={`topic-icon ${topic.tone}`}>{topic.icon}</div>
                  <div className="topic-main"><span className="topic-category">{topic.category}</span><h3>{topic.title}</h3><p>{topic.confirmed} of {topic.questions} confirmed</p></div>
                  <div className="progress-row"><div className="progress-track"><span style={{ width: `${topic.progress}%` }} /></div><strong>{topic.progress}%</strong></div>
                </article>
              ))}
            </div>
            {filteredTopics.length === 0 && <div className="empty-state">No topics match “{query}”.</div>}
          </section>

          <section className="recommended">
            <div className="section-heading"><div><h2>Recommended for you</h2><p>Questions picked based on your progress</p></div></div>
            <div className="question-list">
              {questions.map((question) => (
                <article className={completed.has(question.id) ? 'question-row completed' : 'question-row'} key={question.id}>
                  <button className="check" aria-label={`Mark ${question.title} complete`} onClick={() => toggleQuestion(question.id)}>
                    {completed.has(question.id) && '✓'}
                  </button>
                  <div className="question-copy"><h3>{question.title}</h3><p>{question.topic}</p></div>
                  <span className={`difficulty ${question.difficulty.toLowerCase()}`}>{question.difficulty}</span>
                  <span className="time"><Icon name="clock" size={15} />{question.time}</span>
                  <button className="open-question" aria-label={`Open ${question.title}`}><Icon name="arrow" size={18} /></button>
                </article>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
