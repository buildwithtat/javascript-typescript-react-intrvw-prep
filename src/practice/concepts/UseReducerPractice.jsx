import { useReducer, useState } from 'react';

const initialState = {
  todos: [
    { id: 1, text: 'Learn reducer state transitions', done: true },
    { id: 2, text: 'Practice dispatch actions', done: false },
  ],
  nextId: 3,
};

function todoReducer(state, action) {
  switch (action.type) {
    case 'add':
      return {
        todos: [...state.todos, { id: state.nextId, text: action.text, done: false }],
        nextId: state.nextId + 1,
      };
    case 'toggle':
      return {
        ...state,
        todos: state.todos.map((todo) =>
          todo.id === action.id ? { ...todo, done: !todo.done } : todo,
        ),
      };
    case 'remove':
      return {
        ...state,
        todos: state.todos.filter((todo) => todo.id !== action.id),
      };
    case 'reset':
      return initialState;
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

export default function UseReducerPractice() {
  const [state, dispatch] = useReducer(todoReducer, initialState);
  const [text, setText] = useState('');

  return (
    <article className="concept-practice">
      <header className="concept-heading">
        <p className="eyebrow">REACT HOOKS</p>
        <h1>useReducer</h1>
        <p>Centralize complex state transitions with a pure reducer and action objects.</p>
      </header>

      <div className="concept-grid">
        <section className="code-panel">
          <div className="panel-title"><span>Reducer and dispatch</span><strong>JSX</strong></div>
          <pre><code>{`const [state, dispatch] = useReducer(reducer, initialState);

dispatch({ type: "add", text: "Learn reducers" });

function reducer(state, action) {
  switch (action.type) {
    case "add":
      return {
        ...state,
        todos: [...state.todos, action.todo],
      };
    default:
      return state;
  }
}`}</code></pre>
        </section>

        <section className="preview-panel reducer-panel">
          <div className="panel-title"><span>Live todo reducer</span><strong>{state.todos.length} items</strong></div>
          <form
            className="reducer-form"
            onSubmit={(event) => {
              event.preventDefault();
              const trimmed = text.trim();
              if (trimmed) dispatch({ type: 'add', text: trimmed });
              setText('');
            }}
          >
            <input
              aria-label="Todo text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Add a todo"
            />
            <button type="submit">Add</button>
          </form>
          <div className="todo-list">
            {state.todos.map((todo) => (
              <div className={todo.done ? 'todo-item done' : 'todo-item'} key={todo.id}>
                <button
                  type="button"
                  className="todo-toggle"
                  aria-label={`Toggle ${todo.text}`}
                  onClick={() => dispatch({ type: 'toggle', id: todo.id })}
                >
                  {todo.done ? '✓' : ''}
                </button>
                <span>{todo.text}</span>
                <button
                  type="button"
                  className="todo-remove"
                  aria-label={`Remove ${todo.text}`}
                  onClick={() => dispatch({ type: 'remove', id: todo.id })}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <button type="button" className="reducer-reset" onClick={() => dispatch({ type: 'reset' })}>Reset</button>
        </section>
      </div>

      <section className="interview-questions">
        <div className="panel-title"><span>Interview answers</span><strong>Practice</strong></div>
        <ol>
          <li><strong>Why prefer useReducer over useState?</strong><p>It gives related transitions one predictable state machine. It is useful when the next state depends on previous state or multiple fields update together.</p></li>
          <li><strong>Where should state transitions live?</strong><p>The reducer should own transitions. Components should dispatch semantic actions, while side effects usually belong in event handlers or useEffect.</p></li>
          <li><strong>Can a reducer contain side effects?</strong><p>No. Reducers must be pure: given the same state and action, they must return the same result without mutation or side effects.</p></li>
          <li><strong>When is dispatch useful with stale state?</strong><p>Dispatch sends an action containing intent. The reducer receives the latest queued state, avoiding stale manual state calculations.</p></li>
        </ol>
      </section>
    </article>
  );
}
