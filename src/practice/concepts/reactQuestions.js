export const reactQuestions = [
  { id: 'what-is-react', name: 'What is React?', group: 'React Core', summary: 'Explain React as a UI library and the component mental model.', code: `function Welcome({ name }) {
  return <h1>Hello, {name}</h1>;
}

<Welcome name="Alex" />`, answer: 'React is a JavaScript library for building component-based user interfaces. Components receive props and state, and React synchronizes their output with the DOM through rendering and reconciliation.', followUps: ['How does React differ from a framework?', 'What is a component?', 'What problem does React solve?'] },
  { id: 'jsx', name: 'What is JSX?', group: 'React Core', summary: 'Explain JSX syntax and compilation.', code: `const element = <button type="button">Save</button>;

// Equivalent:
const element = React.createElement(
  "button",
  { type: "button" },
  "Save"
);`, answer: 'JSX is syntax sugar for describing React elements. It compiles to JavaScript function calls, supports expressions in braces, and is not HTML despite its familiar syntax.', followUps: ['Why does JSX use className?', 'How are expressions written in JSX?', 'Can JSX run in browsers directly?'] },
  { id: 'state', name: 'What is state in React?', group: 'React Core', summary: 'Describe state as component-owned render data.', code: `const [count, setCount] = useState(0);

<button onClick={() => setCount(value => value + 1)}>
  {count}
</button>`, answer: 'State is component data that React retains across renders and that can trigger rendering when updated. Prefer immutable updates and derive values instead of duplicating state.', followUps: ['Why should state be immutable?', 'How are state updates batched?', 'What is stale state?'] },
  { id: 'props', name: 'What are props?', group: 'React Core', summary: 'Explain read-only inputs passed down a component tree.', code: `function Profile({ name, role }) {
  return <article><h2>{name}</h2><p>{role}</p></article>;
}

<Profile name="Alex" role="Engineer" />`, answer: 'Props are the inputs a parent passes to a component. Components must treat props as read-only and communicate upward through callbacks.', followUps: ['Can a component modify props?', 'How do children props work?', 'When should you use context instead?'] },
  { id: 'state-vs-props', name: 'State vs props', group: 'React Core', summary: 'Compare component-owned state with externally supplied props.', code: `function Counter({ step = 1 }) {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(c => c + step)}>{count}</button>;
}`, answer: 'Props are passed to a component and controlled outside it. State is owned and updated inside the component. Both affect rendering, but they represent different ownership.', followUps: ['What should live in state?', 'Can props initialize state?', 'How do you lift state up?'] },
  { id: 'controlled', name: 'Controlled components', group: 'React Core', summary: 'Make React state the source of form value truth.', code: `const [name, setName] = useState("");

<input value={name} onChange={event => setName(event.target.value)} />`, answer: 'A controlled input has its value sourced from React state and updates through an event handler. This gives React predictable validation and reset behavior.', followUps: ['What is an uncontrolled component?', 'When should you use ref?', 'How do you clear a form?'] },
  { id: 'virtual-dom', name: 'What is the Virtual DOM?', group: 'React Internals', summary: "Explain React's JavaScript representation of UI.", code: `const before = { type: "p", children: "Hello" };
const after = { type: "p", children: "Hi" };

// React reconciles the changed child and updates the real DOM.`, answer: 'The Virtual DOM is an in-memory representation React uses to compare previous and next UI trees. It computes the necessary real-DOM updates before reconciliation applies them.', followUps: ['What is reconciliation?', 'Is the Virtual DOM always faster?', 'How does React know what changed?'] },
  { id: 'keys', name: 'Why do React keys matter?', group: 'React Internals', summary: 'Explain stable identity for list reconciliation.', code: `const rows = users.map(user =>
  <UserRow key={user.id} user={user} />
);`, answer: 'Keys let React identify an element across renders. Use stable unique IDs so React preserves the correct component state and avoids incorrect reuse.', followUps: ['Why are array indexes risky?', 'When can an index key be acceptable?', 'Do keys need to be globally unique?'] },
  { id: 'lifting-state', name: 'Lifting state up', group: 'React Patterns', summary: 'Move shared state to the nearest common parent.', code: `function Parent() {
  const [value, setValue] = useState("");
  return <><Input value={value} onChange={setValue} /><Preview value={value} /></>;
}`, answer: 'Lift state to the closest common ancestor when multiple components must read or update the same data. The parent owns state and passes values and callbacks downward.', followUps: ['What is prop drilling?', 'When should state move to context?', 'What is the nearest common ancestor?'] },
  { id: 'hoc', name: 'Higher-Order Components', group: 'React Patterns', summary: 'Describe a component wrapper that enhances another component.', code: `function withLoading(Component) {
  return function LoadingWrapper(props) {
    if (props.loading) return <p>Loading...</p>;
    return <Component {...props} />;
  };
}`, answer: 'A higher-order component is a function that takes a component and returns an enhanced component. Hooks, composition, and custom hooks now often offer clearer alternatives.', followUps: ['When should you prefer a hook?', 'What are HOC name and prop pitfalls?', 'Why can HOCs cause wrapper nesting?'] },
  { id: 'memo', name: 'React.memo', group: 'React Performance', summary: 'Memoize a function component by shallow prop comparison.', code: `const UserRow = memo(function UserRow({ user }) {
  return <li>{user.name}</li>;
});`, answer: 'React.memo skips re-rendering a component when its props are shallowly unchanged. It is useful after measuring a real performance cost; stable props and callbacks matter.', followUps: ['What comparison does memo use?', 'Does memo prevent all renders?', 'How should expensive calculations be handled?'] },
  { id: 'lazy', name: 'Code splitting with lazy', group: 'React Performance', summary: 'Load component code only when it is needed.', code: `const Settings = lazy(() => import("./Settings"));

<Suspense fallback={<p>Loading...</p>}>
  <Settings />
</Suspense>`, answer: 'React.lazy defers loading a module until it is rendered. It should be combined with Suspense and route or feature boundaries to reduce initial bundle cost.', followUps: ['What does Suspense provide here?', 'Where should route chunks be placed?', 'What are named export limitations?'] },
  { id: 'context', name: 'Context API', group: 'React Patterns', summary: 'Share cross-cutting state without prop drilling.', code: `const ThemeContext = createContext("light");

function App() {
  return <ThemeContext.Provider value="dark"><Toolbar /></ThemeContext.Provider>;
}`, answer: 'Context publishes a value to descendants and avoids passing it through every intermediate component. It is ideal for themes, locale, authentication, or configuration.', followUps: ['Why can Context cause re-renders?', 'Does Context replace state management?', 'How do you split frequently changing values?'] },
  { id: 'error-boundary', name: 'Error boundaries', group: 'React Internals', summary: 'Catch descendant render and lifecycle errors.', code: `class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <p>Something went wrong</p> : this.props.children;
  }
}`, answer: 'Error boundaries catch errors from descendant rendering and lifecycle logic. They do not catch event handlers, async errors, or errors in the boundary itself.', followUps: ['Can hooks create an error boundary?', 'What should be recovered?', 'Where should boundaries be placed?'] },
  { id: 'portal', name: 'Portals', group: 'React Internals', summary: 'Render a React subtree outside its DOM parent.', code: `createPortal(
  <div role="dialog">Modal</div>,
  document.body
);`, answer: 'A portal renders UI into a different DOM container while preserving React component ownership and event propagation.', followUps: ['How do portal events propagate?', 'Why use portals for modals?', 'Does a portal change the React tree?'] },
  { id: 'ssr', name: 'Server-side rendering', group: 'React Architecture', summary: 'Generate HTML on the server before hydration.', code: `const html = renderToString(<App />);

// Serve html, then hydrate:
hydrateRoot(document.getElementById("root"), <App />);`, answer: 'SSR renders components into HTML on the server, improving initial response and search rendering. Hydration attaches React behavior on the client.', followUps: ['What is hydration?', 'How do SSR and static generation differ?', 'Which APIs are unavailable during server render?'] },
  { id: 'reconciliation', name: 'Reconciliation', group: 'React Internals', summary: 'Explain how React matches old and new element trees.', code: `// Previous
<><p key="a">A</p><p key="b">B</p></>

// Next
<><p key="b">B</p><p key="a">A</p></>`, answer: 'Reconciliation compares previous and next render output and reuses DOM nodes or components when possible. Keys and element types help React identify moved or changed items.', followUps: ['How does element type affect reuse?', 'Why are keys important in reconciliation?', 'What is fiber?'] },
  { id: 'hydration', name: 'Hydration', group: 'React Architecture', summary: 'Attach React interactions to server-rendered markup.', code: `hydrateRoot(document.getElementById("root"), <App />);`, answer: 'Hydration starts React on existing server-rendered DOM rather than replacing it. Server and client markup must match enough to avoid mismatches.', followUps: ['What is a hydration mismatch?', 'How can useId help?', 'What is progressive hydration?'] },
  { id: 'pure-component', name: 'Pure components', group: 'React Performance', summary: 'Avoid rendering when inputs are shallowly unchanged.', code: `class User extends React.PureComponent {
  render() {
    return <p>{this.props.name}</p>;
  }
}`, answer: 'A pure component bails out when previous and next props/state are shallowly equal. For function components, React.memo provides a similar feature.', followUps: ['What does shallow comparison check?', 'Why should props be immutable?', 'Does pure rendering guarantee performance?'] },
  { id: 'fiber', name: 'What is React Fiber?', group: 'React Internals', summary: "Describe React's reconciler execution unit and scheduling model.", code: `// Conceptual fiber work:
// 1. Re-render affected unit
// 2. Check priority
// 3. Pause or continue
// 4. Commit the resulting DOM changes`, answer: 'Fiber is React’s internal reconciliation architecture. It represents units of work, enables prioritized and interruptible rendering, and separates work preparation from DOM commit.', followUps: ['What is an interruptible render?', 'What does commit phase mean?', 'Why did React need Fiber?'] },
];
