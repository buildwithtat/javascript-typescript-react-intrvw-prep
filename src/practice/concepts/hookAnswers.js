export const hookAnswers = {
  'use-layout-effect': [
    'useEffect runs after paint; useLayoutEffect runs after DOM mutations but before the browser paints.',
    'It blocks the browser from painting and can cause a blank or delayed UI when work is expensive.',
    'No. Server components do not run layout effects, so server rendering behavior and hydration need care.',
  ],
  'use-insertion-effect': [
    'Application components rarely need it because DOM refs and layout updates may not be ready.',
    'It is intended for CSS-in-JS style insertion and must not schedule state updates or read layout.',
    'Before layout effects, while React commits DOM mutations and before the browser paints.',
  ],
  'use-context': [
    'It avoids passing shared values through many intermediate components.',
    'Every component consuming the context re-renders when the provider value changes.',
    'Avoid it for frequently changing, highly localized state; use it for stable cross-cutting dependencies.',
  ],
  'use-ref': [
    'useState stores render-driven state. useRef stores mutable data and changing ref.current does not trigger a render.',
    'No; ref writes are not a state update and React should not be responsible for rendering them.',
    'It is generally unsafe to read or write ref.current during render because it is intended for imperative access after commit.',
  ],
  'use-imperative-handle': [
    'It exposes selected imperative methods to a parent while hiding the underlying DOM or component implementation.',
    'Declarative props and callbacks are easier to test and reason about; refs bypass normal React data flow.',
    'No. It is an additional escape hatch for cases where imperative control is genuinely required.',
  ],
  'use-memo': [
    'No. React may discard cached values to free memory, so useMemo is a performance optimization rather than a semantic guarantee.',
    'It recalculates when a dependency is referentially different.',
    'useMemo caches a calculation; React.memo prevents a child from rendering when its props are unchanged.',
  ],
  'use-callback': [
    'It caches a function reference for the duration of matching dependencies.',
    'It returns a new function when a dependency changes.',
    'No. useCallback can help child memoization, but it does not prevent the parent from rendering.',
  ],
  'use-transition': [
    'Urgent updates show immediate interaction feedback; transitions can process more expensive UI updates at lower priority.',
    'isPending tells the UI that a transition is waiting to complete.',
    'Debouncing delays work before it starts; transitions mark work as interruptible after it starts.',
  ],
  'use-deferred-value': [
    'useTransition wraps a state update; useDeferredValue delays a value passed to expensive descendants.',
    'No. It does not delay network work or cancel requests; debouncing or cancellation is separate.',
    'React preserves the current rendered value while preparing the update for a lower priority.',
  ],
  'use-id': [
    'React-generated IDs encode component hierarchy and are not valid for application list identity or stable list keys.',
    'It generates server-client consistent IDs, avoiding hydration mismatches for labels and ARIA relationships.',
    'No. The exact generated format is an implementation detail.',
  ],
  'use-debug-value': [
    'It has no visible user-interface or state-management behavior.',
    'It improves debugging for custom hooks in React development tools.',
    'Yes, useDebugValue accepts a formatting function in supported implementations to avoid formatting work unless DevTools opens.',
  ],
  'use-sync-external-store': [
    'A subscription function, a current snapshot function, and an optional server snapshot function.',
    'The snapshot must be referentially stable for unchanged state so React can detect changes correctly.',
    'The server snapshot lets server rendering produce a consistent initial value that can be hydrated.',
  ],
  'use-action-state': [
    'An action function and initial state.',
    'isPending indicates whether React is processing the associated action.',
    'useActionState updates from the action result, while submit state is usually only local UI state.',
  ],
  'use-form-status': [
    'It reads status from the nearest parent form context rather than receiving a prop.',
    'The component must be a descendant of the form; it should not be the form element itself.',
    'It exposes pending status and related form submission metadata, depending on the React version.',
  ],
  'use-optimistic': [
    'React rolls back the optimistic value to the confirmed state after the action or when the action fails.',
    'It lasts only for the pending optimistic render and should be updated against authoritative state.',
    'It wraps a value and returns a temporary optimistic presentation plus an update function.',
  ],
  'use': [
    'useContext reads context; use reads context or a promise and participates in Suspense.',
    'React suspends rendering and shows the nearest Suspense fallback until the promise resolves.',
    'In supported modern React renders, use can read conditionally, but promise identity and server behavior must be handled carefully.',
  ],
  'use-effect-event': [
    'It lets an Effect read latest values for events without adding those values to Effect dependencies.',
    'Only from inside Effects, and only on the effect cycle for which it was created.',
    'No. It still requires dependency arrays for values that should restart synchronization.',
  ],
  'custom-hooks': [
    'A function whose name starts with use and whose body may call React Hooks.',
    'No. Hook state belongs to each component instance that calls the custom Hook.',
    'Yes. Custom Hooks compose other Hooks and regular helper logic.',
  ],
};
