import {Flashcard} from './types';

export const REACT_QUESTIONS: Flashcard[] = [
  {
    id: 'react-1',
    category: 'react',
    difficulty: 'SDE-2',
    topic: 'Fiber & Reconciliation',
    question:
      'What is React Fiber, and how does the two-phase render and commit architecture work?',
    quickPitch:
      'Fiber is React’s internal reconciliation engine that represents each component as a linked-list node of work rather than a rigid recursive call stack. It splits updates into an interruptible Render phase (building the work-in-progress tree) and a synchronous Commit phase (applying mutations).',
    keyPoints: [
      'Render phase is pure and interruptible—React can pause, abort, or prioritize urgent updates.',
      'Commit phase is synchronous so the UI never shows a half-updated state.',
      'Diffing heuristics assume different element types produce different trees and use `key` to match list siblings.',
    ],
    followUpTrap:
      'If a component’s render function runs, does it mean the DOM or native views were updated? No—React can run the render phase and discard or defer the work without ever committing.',
  },
  {
    id: 'react-2',
    category: 'react',
    difficulty: 'SDE-2',
    topic: 'Effect Timing',
    question:
      'When should you use `useLayoutEffect` instead of `useEffect`, and what is the performance trade-off?',
    quickPitch:
      '`useEffect` runs asynchronously after the browser/native frame has been painted, so it does not block visual updates. `useLayoutEffect` runs synchronously after DOM/layout mutations but before paint, which prevents visual flicker when measuring layout or adjusting scroll/position.',
    keyPoints: [
      'Use `useEffect` by default for data fetching, subscriptions, logging, and analytics.',
      'Use `useLayoutEffect` only when reading layout measurements and synchronously applying a visual correction.',
      'Heavy work in `useLayoutEffect` directly delays frame paint and drops FPS.',
    ],
    followUpTrap:
      'In what order do cleanup functions run on re-render? React runs the previous render’s cleanup function before executing the new effect—never before the new render finishes.',
  },
  {
    id: 'react-3',
    category: 'react',
    difficulty: 'SDE-2',
    topic: 'Stale Closures',
    question:
      'Why do stale closures happen in React hooks, and what are the cleanest ways to fix them?',
    codeSnippet: `useEffect(() => {
  const id = setInterval(() => setCount(count + 1), 1000);
  return () => clearInterval(id);
}, []);`,
    quickPitch:
      'Each render creates its own snapshot of props and state, and callbacks/effects capture the values from the render in which they were created. When an effect has an empty dependency array `[]`, its callback keeps reading the initial `count` (`0`) forever.',
    keyPoints: [
      'Use functional state updates (`setCount(c => c + 1)`) when new state depends on previous state.',
      'Include all reactive values in the dependency array, or store mutable latest values in a `useRef`.',
      'React’s exhaustive-deps lint rule catches most stale closure bugs before runtime.',
    ],
    followUpTrap:
      'Why is `useRef` safe for reading the latest callback without re-subscribing an interval or WebSocket? Because the ref object identity stays constant across renders while `.current` can be updated.',
  },
  {
    id: 'react-4',
    category: 'react',
    difficulty: 'SDE-2',
    topic: 'Memoization Pitfalls',
    question:
      'When do `React.memo`, `useMemo`, and `useCallback` actually help, and when do they hurt?',
    quickPitch:
      '`React.memo` skips re-rendering a child when its props pass shallow equality, and `useMemo`/`useCallback` keep reference equality of values and functions across renders. They hurt when used everywhere blindly because memoization adds memory overhead and comparison cost while breaking easily if any prop is an inline object or `children`.',
    keyPoints: [
      'Passing an inline object `style={{margin: 8}}` or `() => {}` to a `React.memo` child defeats memoization.',
      'Passing JSX `children` creates a new React element object on every parent render, bypassing `React.memo`.',
      'Before memoizing, try moving state down or lifting content up as `children`—it is often zero-cost.',
    ],
    followUpTrap:
      'If a parent component passes `onPress={useCallback(..., [])}` to a child NOT wrapped in `React.memo`, does `useCallback` prevent the child from re-rendering? No—children always re-render when their parent renders unless wrapped in `React.memo`.',
  },
  {
    id: 'react-5',
    category: 'react',
    difficulty: 'Core',
    topic: 'List Keys',
    question:
      'Why is using the array `index` as a React `key` dangerous, and when is it actually acceptable?',
    quickPitch:
      'React uses `key` to match fiber nodes and preserve component state across renders. When items are inserted, deleted, or reordered, array indices shift—causing React to pair old component state (like text inputs or animations) with the wrong data item.',
    keyPoints: [
      'Always use a stable, unique ID from the data item (e.g., `item.id`), never `Math.random()`.',
      'Using `Math.random()` as a key forces unmount + remount on every render, destroying state and performance.',
      'Index keys are only safe when the list is static, never reordered/filtered, and items have no internal state.',
    ],
    followUpTrap:
      'Can changing a `key` prop on a single non-list component be useful? Yes—intentionally changing `key={userId}` is the cleanest way to reset all internal state of a form or card when switching entities.',
  },
  {
    id: 'react-6',
    category: 'react',
    difficulty: 'SDE-2',
    topic: 'Context Performance',
    question:
      'Why does React Context cause unnecessary re-renders, and how do you optimize it in production?',
    quickPitch:
      'Whenever a Context Provider’s `value` changes by `Object.is`, every consumer calling `useContext` for that context re-renders—even if it only uses one field of the value object. Fixing this means splitting contexts, memoizing the provider value, or using an external selector store.',
    keyPoints: [
      'Split fast-changing state (e.g., timer/scroll) from slow-changing state (e.g., user/theme) and dispatchers.',
      'Memoize the provider value object with `useMemo` so unrelated parent renders do not create a new reference.',
      'For high-frequency updates across many subscribers, use Zustand/Redux with granular selectors or `useSyncExternalStore`.',
    ],
    followUpTrap:
      'Does `React.memo` on a component stop it from re-rendering when a Context it consumes updates? No—`useContext` subscribes directly to the Provider and bypasses parent prop memoization.',
  },
  {
    id: 'react-7',
    category: 'react',
    difficulty: 'Core',
    topic: 'Controlled vs Uncontrolled',
    question:
      'Compare controlled and uncontrolled inputs in React, and how to handle large forms without lag.',
    quickPitch:
      'A controlled input has its value driven by React state via `value` and `onChange`, giving instant validation and conditional UI. An uncontrolled input lets the native/DOM element own its state via `defaultValue` and `ref`, avoiding a full React re-render on every keystroke.',
    keyPoints: [
      'Controlled inputs make formatting, masking, and cross-field validation straightforward.',
      'Uncontrolled inputs (used by libraries like React Hook Form) minimize re-renders on large forms.',
      'Never switch an input from `undefined` to a string `value` mid-lifecycle—React warns about controlled/uncontrolled switching.',
    ],
    followUpTrap:
      'In React Native `TextInput`, why can controlled `value={text}` sometimes cause cursor jumping or dropped characters on fast typing? Because asynchronous JS-to-native round-trips can lag behind native keyboard input; `defaultValue` or debounced sync avoids this.',
  },
  {
    id: 'react-8',
    category: 'react',
    difficulty: 'SDE-2',
    topic: 'Concurrent Rendering',
    question:
      'How do `useTransition` and `useDeferredValue` keep the UI responsive during heavy updates?',
    codeSnippet: `const [isPending, startTransition] = useTransition();
startTransition(() => setFilteredList(heavyFilter(query)));`,
    quickPitch:
      'Concurrent React lets you mark non-urgent state updates as transitions so urgent interactions like typing or tapping stay smooth. `useTransition` wraps a state setter, while `useDeferredValue` defers a derived value when you do not own the setter.',
    keyPoints: [
      'Urgent updates (typing in an input) interrupt in-progress transition renders immediately.',
      '`isPending` lets you show subtle inline loading feedback without hiding existing content.',
      'Transitions only help CPU-bound rendering work; they do not debounce network requests.',
    ],
    followUpTrap:
      'Can you wrap a controlled text input’s `onChange` state update in `startTransition`? No—input typing must be synchronous/urgent, or keystrokes will feel laggy or drop.',
  },
  {
    id: 'react-9',
    category: 'react',
    difficulty: 'Core',
    topic: 'Custom Hooks',
    question:
      'What are the design principles for writing clean, bug-free custom hooks?',
    quickPitch:
      'Custom hooks extract reusable stateful logic into functions prefixed with `use`, sharing logic without sharing state—each caller gets its own isolated hook state. Good custom hooks have a narrow responsibility, clean up side effects, and return stable references.',
    keyPoints: [
      'Always prefix with `use` so React’s Rules of Hooks linter enforces top-level, unconditional calls.',
      'Return tuples (`[value, setter]`) for 2-item APIs that callers may rename, or objects for 3+ items.',
      'Handle race conditions in async hooks using an `AbortController` or a `cancelled` boolean flag in cleanup.',
    ],
    followUpTrap:
      'If two components call the same custom hook `useFetch(url)`, do they share the cached state? No—custom hooks only share stateful logic; shared state requires Context or an external store.',
  },
  {
    id: 'react-10',
    category: 'react',
    difficulty: 'Core',
    topic: 'Error Boundaries',
    question:
      'What do React Error Boundaries catch, what do they miss, and why are they still class components?',
    quickPitch:
      'Error Boundaries are React components implementing `getDerivedStateFromError` and `componentDidCatch` to catch JavaScript errors anywhere in their child render tree and render a fallback UI. They are still class components because React has not shipped an official hook equivalent yet.',
    keyPoints: [
      'Catch errors during rendering, lifecycle methods, and constructors of child components.',
      'Do NOT catch errors in event handlers, `setTimeout`/Promises, SSR, or inside the Error Boundary itself.',
      'Use `try/catch` for event handlers and async code, or re-throw into state to trigger a boundary.',
    ],
    followUpTrap:
      'If a `fetch().catch(...)` fails inside `useEffect`, will an Error Boundary catch it? No—async errors happen outside React’s render phase unless you store the error in state and throw it during render.',
  },
];
