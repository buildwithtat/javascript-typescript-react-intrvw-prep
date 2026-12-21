export const javascriptQuestions = [
  { id: 'objects', name: 'Create objects in JavaScript', summary: 'Compare object literals, constructors, and Object.create.', code: `const literal = { name: "Alex" };
const created = Object.create(null);
const built = new Object({ name: "Alex" });`, answer: 'JavaScript objects can be created with literals, constructors, Object.create, classes, and factory functions. Object literals are usually simplest and safest.', followUps: ['Why prefer Object.create(null)?', 'What is the object prototype?', 'How do classes differ?'] },
  { id: 'prototype', name: 'Prototype chain', summary: 'Explain inherited property lookup through prototypes.', code: `const user = { name: "Alex" };
console.log(user.toString);
console.log(Object.getPrototypeOf(user));`, answer: 'Property lookup starts on the object, then follows its prototype chain until it reaches null or finds a matching property.', followUps: ['What is Object.prototype?', 'How does inheritance work?', 'What is hasOwnProperty?'] },
  { id: 'call-apply-bind', name: 'call, apply, and bind', summary: 'Control function this binding and argument delivery.', code: `function greet(greeting, punctuation) {
  return greeting + " " + this.name + punctuation;
}

greet.call({ name: "Alex" }, "Hi", "!");
greet.apply({ name: "Alex" }, ["Hi", "!"]);
const bound = greet.bind({ name: "Alex" }, "Hi");`, answer: 'call invokes immediately with arguments individually, apply invokes immediately with an argument array, and bind returns a new function with a bound this and optional partial arguments.', followUps: ['When does arrow function this differ?', 'What is partial application?', 'Can bind be chained?'] },
  { id: 'slice-splice', name: 'slice vs splice', summary: 'Compare non-mutating extraction and mutating modification.', code: `const values = [1, 2, 3, 4];
const copy = values.slice(1, 3);
const removed = values.splice(1, 2);`, answer: 'slice copies a range without changing the source array. splice removes or inserts elements and mutates the source array.', followUps: ['What does negative splice index mean?', 'How do you insert with splice?', 'How do you clone an array?'] },
  { id: 'equality', name: '== vs ===', summary: 'Compare coercive and strict equality.', code: `0 == false;  // true
0 === false; // false
"5" == 5;    // true
"5" === 5;   // false`, answer: '=== compares type and value without coercion. == allows type conversion and can produce surprising comparisons, so === is generally preferred.', followUps: ['What is strict equality?', 'What are edge cases for NaN?', 'Does Object.is differ from ===?'] },
  { id: 'closures', name: 'Closures', summary: 'Retain access to lexical variables after a function exits.', code: `function createCounter() {
  let count = 0;
  return () => ++count;
}

const counter = createCounter();
counter(); // 1
counter(); // 2`, answer: 'A closure is a function that remembers variables in its lexical environment even after the surrounding function returns.', followUps: ['What creates a closure?', 'How can closures cause memory retention?', 'What is a practical closure example?'] },
  { id: 'hoisting', name: 'Hoisting', summary: 'Understand declaration setup before execution.', code: `console.log(label); // undefined
var label = "Ready";

sayHi();
function sayHi() { console.log("Hi"); }`, answer: 'JavaScript creates declarations before execution. Function declarations are initialized, var is initialized to undefined, while let and const remain in the temporal dead zone.', followUps: ['Which declarations are hoisted?', 'What is the temporal dead zone?', 'Why prefer let and const?'] },
  { id: 'temporal-dead-zone', name: 'Temporal Dead Zone', summary: 'Explain access before let or const initialization.', code: `{
  // console.log(count); // ReferenceError
  let count = 1;
}`, answer: 'The TDZ is the block scope period where a lexical binding exists but cannot be accessed until initialization.', followUps: ['Does typeof access a TDZ binding?', 'How does var differ?', 'Is the TDZ runtime hoisting?'] },
  { id: 'iife', name: 'IIFE', summary: 'Invoke a function immediately to isolate scope.', code: `const result = (() => {
  const secret = 42;
  return secret;
})();`, answer: 'An IIFE is a function expression that invokes immediately. It can isolate variables, though modules and blocks usually replace this need.', followUps: ['Why did IIFEs exist?', 'How do they create scope?', 'Can arrows be IIFEs?'] },
  { id: 'memoization', name: 'Memoization', summary: 'Cache results for previously seen inputs.', code: `function memoize(fn) {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (!cache.has(key)) cache.set(key, fn(...args));
    return cache.get(key);
  };
}`, answer: 'Memoization caches function output for the same inputs. It helps expensive pure calls but can trade memory and needs correct cache keys.', followUps: ['Does memoization work for impure functions?', 'How does React use memoization?', 'What cache key issues exist?'] },
  { id: 'promise', name: 'Promises', summary: 'Represent a future fulfillment or rejection.', code: `fetch("/api/user")
  .then(response => response.json())
  .then(user => console.log(user))
  .catch(error => console.error(error));`, answer: 'A Promise represents pending, fulfilled, or rejected async work. It supports chaining, but async/await often makes sequential logic easier to read.', followUps: ['What are the three states?', 'How does Promise.all differ from Promise.race?', 'How does finally work?'] },
  { id: 'promise-all', name: 'Promise.all', summary: 'Wait for every promise or reject on the first rejection.', code: `const [user, posts] = await Promise.all([
  fetch("/api/user").then(r => r.json()),
  fetch("/api/posts").then(r => r.json())
]);`, answer: 'Promise.all resolves after every input fulfills and rejects as soon as any input rejects. It does not cancel other promises.', followUps: ['Does Promise.all preserve input order?', 'What does Promise.allSettled do?', 'Why can Promise.race be surprising?'] },
  { id: 'callback-hell', name: 'Callback hell', summary: 'Explain deeply nested async callbacks and alternatives.', code: `async function loadDashboard() {
  const user = await getUser();
  const posts = await getPosts(user.id);
  return { user, posts };
}`, answer: 'Callback hell is deeply nested callback code that is hard to read and maintain. Promises and async/await flatten async control flow and improve error handling.', followUps: ['What is promise chaining?', 'How should async errors be caught?', 'Can callbacks still be useful?'] },
  { id: 'event-bubble', name: 'Event bubbling', summary: 'Trace an event outward through ancestors.', code: `document.querySelector("#list").addEventListener("click", event => {
  const item = event.target.closest("[data-id]");
  if (item) console.log(item.dataset.id);
});`, answer: 'Event bubbling runs an event on the target and then each ancestor. stopPropagation stops further propagation, but does not prevent handlers on the same element.', followUps: ['What is event capturing?', 'What is event delegation?', 'How does stopImmediatePropagation differ?'] },
  { id: 'event-delegation', name: 'Event delegation', summary: 'Handle many child events from a stable ancestor.', code: `list.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (button) runAction(button.dataset.action);
});`, answer: 'Event delegation attaches one listener to an ancestor and uses event.target to identify descendant actions. It reduces listeners and supports dynamically added elements.', followUps: ['Why is closest useful?', 'What is a limitation of delegation?', 'How do you validate event.target?'] },
  { id: 'debounce', name: 'Debouncing', summary: 'Run a final action after activity pauses.', code: `function debounce(fn, delay) {
  let timerId;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delay);
  };
}`, answer: 'Debouncing postpones work until calls stop arriving for a delay. It is useful for search input, resize, and expensive validation.', followUps: ['How does throttling differ?', 'How should a debounce be canceled?', 'What useEffect cleanup issue occurs?'] },
  { id: 'throttle', name: 'Throttling', summary: 'Limit repeated work to at most once per interval.', code: `function throttle(fn, wait) {
  let lastRun = 0;
  return (...args) => {
    const now = Date.now();
    if (now - lastRun >= wait) {
      lastRun = now;
      fn(...args);
    }
  };
}`, answer: 'Throttling guarantees work executes at bounded intervals during frequent calls. It differs from debounce because intermediate calls may still execute.', followUps: ['What is leading and trailing behavior?', 'Where is throttle useful?', 'How can it drop user input?'] },
  { id: 'currying', name: 'Currying', summary: 'Transform a multi-argument function into nested calls.', code: `const multiply = a => b => a * b;
const double = multiply(2);
double(5); // 10`, answer: 'Currying converts a function accepting several arguments into a sequence of functions accepting one argument at a time. It enables reusable specialized functions.', followUps: ['How does partial application differ?', 'What is function composition?', 'Does currying improve performance?'] },
  { id: 'pure-functions', name: 'Pure functions', summary: 'Produce repeatable output without observable side effects.', code: `const add = (a, b) => a + b;

// Not pure:
const values = [];
const append = value => values.push(value);`, answer: 'A pure function has no external observable side effects and returns the same output for the same inputs. Pure functions are easier to test and reason about.', followUps: ['What is referential transparency?', 'Can a pure function return a new object?', 'Why do React updates prefer pure rendering?'] },
  { id: 'this', name: 'The this keyword', summary: 'Explain dynamic versus lexical binding.', code: `const person = {
  name: "Alex",
  greet() { return this.name; },
};

const arrow = () => console.log(this);`, answer: 'this depends on how a function is invoked for ordinary functions, while arrow functions capture the surrounding lexical this.', followUps: ['What does call do?', 'What is binding in a constructor?', 'Why can arrow methods be useful?'] },
  { id: 'map-filter', name: 'map vs filter', summary: 'Transform each item or select matching items.', code: `const doubled = [1, 2, 3].map(value => value * 2);
const evens = [1, 2, 3].filter(value => value % 2 === 0);`, answer: 'map creates one output for each input and is used to transform values. filter creates a subset based on a boolean predicate.', followUps: ['What does reduce provide?', 'Do these methods mutate the source?', 'How do they chain?'] },
  { id: 'reduce', name: 'Array reduce', summary: 'Build one accumulated result from array items.', code: `const total = [10, 20, 30].reduce(
  (sum, value) => sum + value,
  0
); // 60`, answer: 'reduce repeatedly combines an accumulator and current item into a final value. It can implement sums, grouping, flattening, and more.', followUps: ['Why provide an initial value?', 'How does reduce differ from map?', 'What errors can an empty reduce cause?'] },
  { id: 'spread-rest', name: 'Spread and rest', summary: 'Expand iterables or collect remaining arguments.', code: `const copy = [...items];
const { id, ...rest } = user;
const sum = (...values) => values.reduce((a, b) => a + b, 0);`, answer: 'Spread expands values in arrays or objects. Rest collects remaining parameters or properties. Both are syntax forms of the iterator or object operation.', followUps: ['How does object spread handle conflicts?', 'What is a rest parameter?', 'When is rest destructuring useful?'] },
  { id: 'event-loop', name: 'Event loop', summary: 'Explain JavaScript task and microtask execution.', code: `console.log("A");
Promise.resolve().then(() => console.log("B"));
setTimeout(() => console.log("C"), 0);
console.log("D");`, answer: 'JavaScript executes synchronous code, drains Promise microtasks, and then processes queued tasks such as timers. Microtasks generally run before the next task.', followUps: ['What is the call stack?', 'Which work uses microtasks?', 'Can async/await block the thread?'] },
  { id: 'local-storage', name: 'Web storage', summary: 'Persist key-value data with localStorage or sessionStorage.', code: `localStorage.setItem("theme", "dark");
const theme = localStorage.getItem("theme");
localStorage.removeItem("theme");`, answer: 'localStorage persists until removed or the browser profile is cleared. sessionStorage lasts for the page session. Both store strings and are origin-bound.', followUps: ['Is web storage secure for secrets?', 'What is the storage quota?', 'How do you listen to storage changes?'] },
  { id: 'local-vs-session', name: 'localStorage vs sessionStorage', summary: 'Compare persistence scopes.', code: `localStorage.setItem("preference", "save");
sessionStorage.setItem("tabState", "pending");`, answer: 'localStorage is shared across tabs for an origin and persists beyond page sessions. sessionStorage is isolated to a tab session and resets when that session ends.', followUps: ['Do both store JSON automatically?', 'What is origin?', 'Why should tokens not be stored here?'] },
  { id: 'same-origin', name: 'Same-origin policy', summary: 'Explain browser security boundaries based on origin.', code: `// https://example.com:443
// Origin = scheme + host + port
fetch("https://api.example.com/data");`, answer: 'The same-origin policy prevents scripts from reading resources across origins unless allowed through CORS or another browser-approved mechanism.', followUps: ['What is CORS?', 'What is an origin?', 'How do preflight requests work?'] },
  { id: 'prevent-default', name: 'preventDefault', summary: 'Stop a browser event default behavior.', code: `form.addEventListener("submit", event => {
  event.preventDefault();
  submitWithFetch(new FormData(event.currentTarget));
});`, answer: 'preventDefault cancels the browser default for an event, such as navigation or form submission, while allowing JavaScript to handle the action.', followUps: ['Does preventDefault stop propagation?', 'How do you disable an anchor?', 'Can passive listeners prevent default?'] },
  { id: 'service-worker', name: 'Service workers', summary: 'Run a network proxy in a separate browser worker.', code: `navigator.serviceWorker.register("/sw.js");`, answer: 'A service worker intercepts network operations for an origin and can provide caching and offline behavior. It runs outside the page lifecycle.', followUps: ['What lifecycle states exist?', 'How does cache-first work?', 'How are service workers updated?'] },
  { id: 'classes', name: 'ES6 classes', summary: 'Explain syntactic sugar over JavaScript prototypes.', code: `class Counter {
  constructor() { this.count = 0; }
  increment() { this.count++; }
}`, answer: 'ES6 classes provide constructor, method, inheritance, and super syntax over prototypes. They are not a separate runtime object system.', followUps: ['What is method this binding?', 'How does extends work?', 'Are private fields supported?'] },
];
