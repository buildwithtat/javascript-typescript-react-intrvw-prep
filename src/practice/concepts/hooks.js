export const hookLessons = [
  {
    id: 'use-reducer',
    name: 'useReducer',
    group: 'React Hooks',
    summary: 'Manages related state transitions through a reducer function.',
    code: `const [state, dispatch] = useReducer(reducer, { count: 0 });

dispatch({ type: "increment" });`,
    usage: 'Use when the next state depends on previous state or several state values are updated together.',
    questions: ['Why prefer useReducer over useState?', 'Where should state transitions live?', 'Can a reducer contain side effects?'],
  },
  {
    id: 'use-layout-effect',
    name: 'useLayoutEffect',
    group: 'React Hooks',
    summary: 'Runs synchronously after DOM mutations and before the browser paints.',
    code: `useLayoutEffect(() => {
  const height = elementRef.current?.offsetHeight;
  setLayoutHeight(height);
}, []);`,
    usage: 'Use for layout measurements or DOM updates that must prevent a visible paint flash.',
    questions: ['How does useLayoutEffect differ from useEffect?', 'Why can it hurt performance?', 'Can it run during server rendering?'],
  },
  {
    id: 'use-insertion-effect',
    name: 'useInsertionEffect',
    group: 'React Hooks',
    summary: 'Runs before layout effects and is intended for CSS-in-JS style injection.',
    code: `useInsertionEffect(() => {
  const style = document.createElement("style");
  style.textContent = styles;
  document.head.appendChild(style);
  return () => style.remove();
}, [styles]);`,
    usage: 'Reserved mainly for CSS-in-JS library authors; application components rarely need it.',
    questions: ['Why should normal components avoid this hook?', 'What can run inside it?', 'When is it executed?'],
  },
  {
    id: 'use-context',
    name: 'useContext',
    group: 'React Hooks',
    summary: 'Reads the nearest value supplied by a matching context provider.',
    code: `const ThemeContext = createContext("light");

function Button() {
  const theme = useContext(ThemeContext);
  return <button className={theme}>Save</button>;
}`,
    usage: 'Use for broadly shared dependencies such as theme, locale, authentication, or feature configuration.',
    questions: ['What problem does Context solve?', 'Why can Context create extra re-renders?', 'When should you avoid Context?'],
  },
  {
    id: 'use-ref',
    name: 'useRef',
    group: 'React Hooks',
    summary: 'Stores a mutable value that persists without triggering a render.',
    code: `const inputRef = useRef(null);

const focusInput = () => {
  inputRef.current?.focus();
};`,
    usage: 'Use for DOM elements and imperative instance-like values that do not need to drive rendering.',
    questions: ['How is useRef different from useState?', 'Does changing ref.current re-render?', 'Is ref.current safe to read during rendering?'],
  },
  {
    id: 'use-imperative-handle',
    name: 'useImperativeHandle',
    group: 'React Hooks',
    summary: 'Customizes the imperative handle exposed through a forwarded ref.',
    code: `useImperativeHandle(ref, () => ({
  focus() {
    inputRef.current?.focus();
  },
}), []);`,
    usage: 'Use sparingly to expose a small imperative API when a declarative prop cannot express the action.',
    questions: ['What problem does it solve?', 'Why is imperative access usually discouraged?', 'Does it replace normal props?'],
  },
  {
    id: 'use-memo',
    name: 'useMemo',
    group: 'React Hooks',
    summary: 'Caches the result of an expensive calculation between renders.',
    code: `const visibleItems = useMemo(
  () => items.filter(item => item.active),
  [items]
);`,
    usage: 'Use only for expensive calculations or to preserve referential equality required by other APIs.',
    questions: ['Does useMemo guarantee memoization?', 'What happens when dependencies change?', 'Why does useMemo not replace React.memo?'],
  },
  {
    id: 'use-callback',
    name: 'useCallback',
    group: 'React Hooks',
    summary: 'Caches a function identity between renders.',
    code: `const handleSave = useCallback(() => {
  saveItem(itemId);
}, [itemId]);`,
    usage: 'Useful when passing stable callbacks to memoized children or using callbacks in effect dependencies.',
    questions: ['What does useCallback cache?', 'When does its dependency array create a new function?', 'Does it prevent a component rendering?'],
  },
  {
    id: 'use-transition',
    name: 'useTransition',
    group: 'React Hooks',
    summary: 'Marks state updates as lower priority so urgent interactions stay responsive.',
    code: `const [isPending, startTransition] = useTransition();

startTransition(() => {
  setSearchResults(filterProducts(query));
});`,
    usage: 'Use for costly non-urgent updates triggered by fast user interactions.',
    questions: ['What is urgent versus transition work?', 'Why does it expose isPending?', 'How does it differ from debouncing?'],
  },
  {
    id: 'use-deferred-value',
    name: 'useDeferredValue',
    group: 'React Hooks',
    summary: 'Keeps a stale value briefly while React prepares an updated lower-priority value.',
    code: `const deferredQuery = useDeferredValue(query);

const results = useMemo(
  () => filterItems(deferredQuery),
  [deferredQuery]
);`,
    usage: 'Use when a child UI is expensive and you cannot control the state update that produced the new value.',
    questions: ['How does it differ from useTransition?', 'Does it debounce network requests?', 'Why might the UI display stale content?'],
  },
  {
    id: 'use-id',
    name: 'useId',
    group: 'React Hooks',
    summary: 'Creates stable unique identifiers for accessibility relationships.',
    code: `const id = useId();

<label htmlFor={id}>Name</label>
<input id={id} />`,
    usage: 'Use for label, description, and ARIA IDs, especially in server-rendered or nested applications.',
    questions: ['Why should useId not be used as a list key?', 'How does it help hydration?', 'Can generated IDs be predicted?'],
  },
  {
    id: 'use-debug-value',
    name: 'useDebugValue',
    group: 'React Hooks',
    summary: 'Displays a custom label for a custom hook in React development tools.',
    code: `function useOnlineStatus() {
  const isOnline = useSyncExternalStore(...);
  useDebugValue(isOnline ? "Online" : "Offline");
  return isOnline;
}`,
    usage: 'Add this inside custom hooks to make DevTools state easier to inspect.',
    questions: ['Does useDebugValue affect runtime behavior?', 'Who benefits from it?', 'Can it format values lazily?'],
  },
  {
    id: 'use-sync-external-store',
    name: 'useSyncExternalStore',
    group: 'React Hooks',
    summary: 'Subscribes to an external store while guaranteeing a consistent snapshot.',
    code: `const state = useSyncExternalStore(
  store.subscribe,
  store.getSnapshot,
  store.getServerSnapshot
);`,
    usage: 'Use for browser stores, event-based libraries, and stores shared outside React.',
    questions: ['What three functions does it receive?', 'Why must getSnapshot be cached?', 'How does it support hydration?'],
  },
  {
    id: 'use-action-state',
    name: 'useActionState',
    group: 'React 19 Hooks',
    summary: 'Connects the result of a form action to component state.',
    code: `const [state, formAction, isPending] =
  useActionState(saveUser, initialState);

<form action={formAction}>...</form>`,
    usage: 'Use for progressive form actions and server-or-client action response state.',
    questions: ['What arguments does useActionState receive?', 'What does isPending report?', 'How does it differ from local submit state?'],
  },
  {
    id: 'use-form-status',
    name: 'useFormStatus',
    group: 'React 19 Hooks',
    summary: 'Reads the submission status of the nearest parent form.',
    code: `function SubmitButton() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>Save</button>;
}`,
    usage: 'Use inside form controls to react to submission pending state.',
    questions: ['How is useFormStatus location-sensitive?', 'Where must the component be rendered?', 'What status fields does it expose?'],
  },
  {
    id: 'use-optimistic',
    name: 'useOptimistic',
    group: 'React 19 Hooks',
    summary: 'Displays an optimistic state while an async action finishes.',
    code: `const [optimisticName, setOptimisticName] =
  useOptimistic(name);

setOptimisticName(nextName);
await updateName(nextName);`,
    usage: 'Use when the interface should update immediately before an async server result arrives.',
    questions: ['What happens if the action fails?', 'Does the optimistic state persist?', 'Which React state does it wrap?'],
  },
  {
    id: 'use',
    name: 'use',
    group: 'React 19 Hooks',
    summary: 'Reads a promise or context value and can participate in Suspense.',
    code: `function Page({ userPromise }) {
  const user = use(userPromise);
  return <h1>{user.name}</h1>;
}`,
    usage: 'Use to read a resource or context, including inside loops and conditionals in supported rendering paths.',
    questions: ['How is use different from useContext?', 'What happens while a promise suspends?', 'Can use read data conditionally?'],
  },
  {
    id: 'use-effect-event',
    name: 'useEffectEvent',
    group: 'React 19.2 Hooks',
    summary: 'Defines an event-style function used by an Effect without making it a reactive dependency.',
    code: `const onVisit = useEffectEvent(url => {
  analytics.track(url, theme);
});

useEffect(() => {
  onVisit(roomUrl);
}, [roomUrl]);`,
    usage: 'Use to read latest non-reactive values inside an Effect without restarting that Effect.',
    questions: ['Why is useEffectEvent useful?', 'Where can an Effect Event be called?', 'Is it a replacement for all dependencies?'],
  },
  {
    id: 'custom-hooks',
    name: 'Custom Hooks',
    group: 'React Hooks',
    summary: 'Reuses stateful logic by extracting it into functions beginning with "use".',
    code: `function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(initialValue);
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}`,
    usage: 'Extract logic shared by components, including state, effects, refs, subscriptions, and context.',
    questions: ['What naming rule identifies a custom Hook?', 'Do custom Hooks share state?', 'Can a custom Hook call other Hooks?'],
  },
];
