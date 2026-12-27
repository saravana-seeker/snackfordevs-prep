import {Flashcard} from './types';

export const JS_QUESTIONS: Flashcard[] = [
  {
    id: 'js-1',
    category: 'js',
    difficulty: 'SDE-2',
    topic: 'Event Loop',
    question:
      'In what order do synchronous code, microtasks, and macrotasks execute, and what logs here?',
    codeSnippet: `console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
console.log('4');`,
    quickPitch:
      'JavaScript runs all synchronous call-stack frames to completion first, then drains the entire microtask queue before picking the next single macrotask. That is why Promises always beat setTimeout(0), printing 1, 4, 3, 2.',
    keyPoints: [
      'Microtask queue (Promise.then, queueMicrotask, MutationObserver) drains completely after each task.',
      'Macrotask queue (setTimeout, setInterval, I/O) runs one task per event-loop turn, with rendering in between.',
      'Chained microtasks that keep scheduling microtasks can starve macrotasks and UI rendering.',
    ],
    followUpTrap:
      'What happens if a Promise .then() schedules another Promise .then() while a setTimeout(0) is waiting? The nested microtask still runs before setTimeout(0) because the microtask queue must empty completely.',
  },
  {
    id: 'js-2',
    category: 'js',
    difficulty: 'SDE-2',
    topic: 'Closures & Memory',
    question:
      'How do closures work under the hood, and how can they accidentally cause memory leaks?',
    codeSnippet: `function createHandler(bigBuffer) {
  const smallId = bigBuffer.id;
  return () => console.log(smallId);
}`,
    quickPitch:
      'A closure is a function bundled with a reference to its lexical environment, letting it access outer variables after the outer function returns. Memory leaks happen when long-lived closures (like event listeners or timers) retain references to large objects or DOM nodes that are never cleaned up.',
    keyPoints: [
      'V8 shares one Context object per outer scope among sibling inner closures.',
      'If any sibling closure retains a large variable, other closures in the same scope can keep it alive.',
      'Always remove event listeners, clear timers, and null out large references in cleanup paths.',
    ],
    followUpTrap:
      'In V8, if one inner function references bigData and a second returned inner function only references smallId, is bigData garbage collected? Not while the second function is alive, because they share the same lexical scope Context.',
  },
  {
    id: 'js-3',
    category: 'js',
    difficulty: 'Core',
    topic: 'this Binding',
    question:
      'How is `this` determined at runtime, and how do call, apply, bind, and arrow functions differ?',
    codeSnippet: `const obj = {
  x: 42,
  getX: () => this?.x,
};`,
    quickPitch:
      'For regular functions, `this` is determined dynamically by how the function is called—defaulting to undefined in strict mode, or the receiver object in method calls. Arrow functions have no `this` of their own and lexically capture `this` from their enclosing scope.',
    keyPoints: [
      'Precedence order: `new` binding > explicit (`call`/`apply`/`bind`) > implicit (`obj.fn()`) > default.',
      '`call` takes comma-separated args, `apply` takes an array, and `bind` returns a new permanently bound function.',
      'Arrow functions ignore `call`, `apply`, and `bind` for `this`—they always keep their lexical `this`.',
    ],
    followUpTrap:
      'If you call `fn.bind(a).bind(b)()`, what is `this` inside `fn`? It is `a`—a bound function cannot be rebound with a second `.bind()`, `.call()`, or `.apply()`.',
  },
  {
    id: 'js-4',
    category: 'js',
    difficulty: 'Core',
    topic: 'Prototypes',
    question:
      'How does JavaScript prototype inheritance work, and what does `class` actually compile to?',
    quickPitch:
      'Every JS object has an internal `[[Prototype]]` link pointing to another object or `null`, forming a lookup chain for property access. ES6 `class` is mostly syntactic sugar over constructor functions and `Object.create` prototype linking, plus `super` and non-enumerable methods.',
    keyPoints: [
      'Property reads walk up `[[Prototype]]`; property writes create an own property on the instance.',
      '`Object.create(proto)` creates an object with `proto` directly as its `[[Prototype]]`.',
      'Classes enforce `new` invocation, run in strict mode, and link static methods via the constructor prototype.',
    ],
    followUpTrap:
      'What is the difference between `obj.__proto__`, `Object.getPrototypeOf(obj)`, and `Fn.prototype`? `Fn.prototype` is the object assigned as `[[Prototype]]` to instances created with `new Fn()`, whereas `Object.getPrototypeOf(obj)` reads the actual `[[Prototype]]` of `obj`.',
  },
  {
    id: 'js-5',
    category: 'js',
    difficulty: 'SDE-2',
    topic: 'Promise Combinators',
    question:
      'Compare `Promise.all`, `Promise.allSettled`, `Promise.race`, and `Promise.any` with production use cases.',
    quickPitch:
      '`Promise.all` fails fast on the first rejection, making it ideal when all requests are required together. `Promise.allSettled` waits for every promise to finish and returns status objects, while `race` settles on the first settled promise and `any` resolves on the first fulfillment.',
    keyPoints: [
      '`Promise.all`: rejects immediately on first rejection; resolves with ordered array of values.',
      '`Promise.allSettled`: never rejects; great for batch analytics or partial dashboard loads.',
      '`Promise.race` is used for timeouts; `Promise.any` is used for redundant mirror/CDN requests (rejects with `AggregateError` if all fail).',
    ],
    followUpTrap:
      'If one promise in `Promise.all` rejects, do the other in-flight `fetch` calls automatically cancel? No—Promises have no built-in cancellation; you must pass an `AbortController` signal to abort pending work.',
  },
  {
    id: 'js-6',
    category: 'js',
    difficulty: 'Core',
    topic: 'Debounce vs Throttle',
    question:
      'When do you choose debounce over throttle, and how do you handle trailing/leading edge cases?',
    codeSnippet: `function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}`,
    quickPitch:
      'Debounce delays execution until a quiet period passes after the last event, which is ideal for search-as-you-type inputs. Throttle guarantees execution at most once per fixed interval, making it right for scroll handlers, resize events, or button spam protection.',
    keyPoints: [
      'Debounce resets its timer on every call; throttle runs on a steady cadence during continuous bursts.',
      'Leading-edge throttle fires immediately on the first click, then ignores calls for `interval` ms.',
      'Always preserve `this` and `args`, and expose a `.cancel()` method to prevent post-unmount calls.',
    ],
    followUpTrap:
      'If a user types continuously without pausing for 5 seconds, a pure trailing debounce never fires. How do you fix that? Use a `maxWait` option (effectively combining debounce with throttle).',
  },
  {
    id: 'js-7',
    category: 'js',
    difficulty: 'SDE-2',
    topic: 'Shallow vs Deep Copy',
    question:
      'What are the pitfalls of `Object.assign`, spread `{...obj}`, `JSON.parse(JSON.stringify)`, and `structuredClone`?',
    quickPitch:
      'Spread and `Object.assign` only copy top-level references, so nested objects are still shared and mutated in place. `JSON.parse(JSON.stringify)` breaks on `Date`, `Map`, `Set`, `undefined`, and circular references, whereas `structuredClone` handles those cleanly.',
    keyPoints: [
      'Shallow copy (`{...obj}`, `Array.prototype.slice`) shares nested object/array references.',
      '`JSON.stringify` drops `undefined`, functions, `Symbol`s, converts `Date` to ISO string, and throws on cycles.',
      '`structuredClone` handles circular refs, `Date`, `Map`, `Set`, `RegExp`, and `ArrayBuffer`, but still throws on functions and DOM nodes.',
    ],
    followUpTrap:
      'Does `structuredClone` preserve a class instance prototype or its methods? No—it clones own enumerable data properties into a plain object and throws `DataCloneError` if it encounters a function.',
  },
  {
    id: 'js-8',
    category: 'js',
    difficulty: 'SDE-2',
    topic: 'Garbage Collection',
    question:
      'How does V8 garbage collection work (Mark-and-Sweep, Generational), and what are common JS memory leak patterns?',
    quickPitch:
      'V8 uses a generational collector based on the weak generational hypothesis that most objects die young. New objects live in the Young Generation (Scavenger/minor GC), and survivors are promoted to the Old Generation collected by concurrent Mark-and-Sweep/Compact.',
    keyPoints: [
      'Reachability from GC roots (global object, active call stack, native handles) determines survival, not reference counting.',
      'Orinoco performs concurrent marking and sweeping off the main thread to minimize jank.',
      'Top leak sources: forgotten timers/listeners, detached DOM/native refs, unbounded in-memory caches, accidental globals.',
    ],
    followUpTrap:
      'Why does `WeakMap` prevent memory leaks for object metadata caches? Because `WeakMap` holds weak references to its keys—once no other strong reference to the key exists, GC can reclaim both key and value.',
  },
  {
    id: 'js-9',
    category: 'js',
    difficulty: 'Core',
    topic: 'Event Delegation',
    question:
      'How does event delegation work, and why is it preferred for large dynamic lists?',
    quickPitch:
      'Event delegation attaches a single listener to a parent container instead of individual child elements, relying on event bubbling. When a child is clicked, the handler inspects `event.target` (often via `.closest()`) to identify the item.',
    keyPoints: [
      'Cuts memory overhead from O(N) listeners down to O(1).',
      'Automatically works for dynamically added or removed child items without re-binding listeners.',
      '`event.target` is the deepest element clicked; `event.currentTarget` is the element holding the listener.',
    ],
    followUpTrap:
      'Which events do not bubble in the DOM, and how do you still delegate them? `focus` and `blur` do not bubble—use `focusin` and `focusout` (or capture phase `addEventListener(type, fn, true)`).',
  },
  {
    id: 'js-10',
    category: 'js',
    difficulty: 'Core',
    topic: 'Hoisting & TDZ',
    question:
      'Explain variable/function hoisting and the Temporal Dead Zone (TDZ) for `var`, `let`, `const`, and functions.',
    codeSnippet: `console.log(a); // undefined
console.log(b); // ReferenceError
var a = 1;
let b = 2;`,
    quickPitch:
      'During the creation phase of an execution context, declarations are registered in scope before code executes. `var` is initialized to `undefined` immediately, while `let` and `const` remain uninitialized in the Temporal Dead Zone until their declaration line runs.',
    keyPoints: [
      'Function declarations are hoisted with their full body; function expressions follow `var`/`let`/`const` rules.',
      'Accessing a `let` or `const` variable in its TDZ throws a `ReferenceError`.',
      'TDZ catches bugs where variables are read before initialization or shadow outer variables accidentally.',
    ],
    followUpTrap:
      'What does `typeof x` return if `let x = 10` is declared on the next line? Unlike an undeclared variable (which safely returns `"undefined"`), `typeof x` inside the TDZ throws a `ReferenceError`.',
  },
];
