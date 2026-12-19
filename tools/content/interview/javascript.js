module.exports = {
  slug: "javascript",
  name: "JavaScript",
  title: "JavaScript Interview Questions for Freshers",
  description: "JavaScript interview questions for freshers with explanations, sample answers, code examples run in Node.js and related questions. Free, no sign-up.",
  intro: "JavaScript questions for freshers usually probe how the language behaves: scope, equality, closures, the this keyword and asynchronous code. The code examples below were run in Node.js to check the output shown.",
  questions: [
    {
      id: "var-let-const",
      q: "What is the difference between var, let and const?",
      level: "Easy",
      explanation: "A var variable is function-scoped and is hoisted to the top of its function with the value undefined, so it can be read before the line that declares it. let and const are block-scoped and cannot be used before their declaration. const must be given a value when declared and cannot be reassigned, but if it holds an object or array, the contents can still change. Modern code prefers const, with let when reassignment is needed.",
      answer: "var is function-scoped and hoisted, while let and const are block-scoped. const cannot be reassigned, although an object or array stored in it can still be modified. I use const by default, let when I need to reassign, and I avoid var.",
      example: "A var declared inside a block is visible outside it, a let is not, and pushing into a const array works.",
      code: {
        lang: "javascript",
        source: `console.log(typeof hoisted);
var hoisted = 1;

{
  let a = 1;
  var b = 2;
}
console.log(typeof a, b);

const list = [1];
list.push(2);
console.log(list);`,
        output: `undefined
undefined 2
[ 1, 2 ]`
      },
      related: ["equality-operators", "closures"]
    },
    {
      id: "equality-operators",
      q: "What is the difference between == and === in JavaScript?",
      level: "Medium",
      explanation: "The === operator, strict equality, compares value and type without conversion. The == operator, loose equality, converts the operands to a common type first, which gives surprising results such as 0 == false being true. Because of this, most style guides recommend ===. One accepted use of == is x == null, which is true for both null and undefined.",
      answer: "=== checks both value and type, while == converts types before comparing. That conversion causes odd results, so I use === by default. Also, NaN is not equal to anything, including itself, so I use Number.isNaN to test for it.",
      example: "The number 1 equals the string '1' loosely but not strictly. null equals undefined loosely but not strictly, and NaN never equals itself.",
      code: {
        lang: "javascript",
        source: `console.log(1 == "1", 1 === "1");
console.log(null == undefined, null === undefined);
console.log(0 == false, NaN === NaN);`,
        output: `true false
true false
true false`
      },
      related: ["var-let-const", "python/is-vs-equals"]
    },
    {
      id: "closures",
      q: "What is a closure in JavaScript?",
      level: "Medium",
      explanation: "A closure is a function that remembers the variables from the place where it was created, even after that outer function has finished. Each call to the outer function creates a new set of those variables. Closures are used to keep private state, to build function factories and in callbacks. A common interview example is a counter whose count cannot be changed from outside.",
      answer: "A closure is an inner function that keeps access to the variables of its outer function after the outer function has returned. I can use it to hide data, such as a counter that can only be changed through the returned function.",
      example: "The counter function returns an inner function that keeps its own n, so each call continues from the last value.",
      code: {
        lang: "javascript",
        source: `function counter() {
  let n = 0;
  return function () {
    n += 1;
    return n;
  };
}

const next = counter();
console.log(next(), next(), next());`,
        output: `1 2 3`
      },
      related: ["this-keyword", "var-let-const", "python/decorators"]
    },
    {
      id: "this-keyword",
      q: "How does the this keyword work in JavaScript?",
      level: "Hard",
      explanation: "In a regular function, this is decided by how the function is called, not where it is written. Called as obj.method(), this is obj. Called on its own, this is lost, and is undefined in strict mode or the global object otherwise. The methods call and apply set this explicitly, and bind returns a new function with this fixed. Arrow functions have no this of their own and use the this of the surrounding code.",
      answer: "For a normal function, this depends on the call: a method call uses the object before the dot, and a detached function loses it. I can set it explicitly with call, apply or bind. Arrow functions do not have their own this and take it from where they are defined.",
      example: "The same hello function gives different results for the original object, for call with another object, and for bind to the original.",
      code: {
        lang: "javascript",
        source: `const user = {
  name: "Asha",
  hello() {
    return "Hi " + this.name;
  },
};

console.log(user.hello());
const detached = user.hello;
console.log(detached.call({ name: "Ravi" }));
console.log(detached.bind(user)());`,
        output: `Hi Asha
Hi Ravi
Hi Asha`
      },
      related: ["closures", "event-loop"]
    },
    {
      id: "event-loop",
      q: "What is the event loop and in what order do synchronous code, promises and timers run?",
      level: "Hard",
      explanation: "JavaScript runs one piece of code at a time on a call stack. Asynchronous work, such as timers and network calls, is handled outside the stack, and its callbacks wait in queues. When the stack is empty, the event loop takes the next task. Promise callbacks go into the microtask queue, which is emptied after the current code finishes and before the next timer task. So the order is: current synchronous code, then promise callbacks, then timer callbacks.",
      answer: "JavaScript runs synchronous code first. When the stack is empty, it runs all queued promise callbacks (microtasks), and only then moves to the next timer or other task. So even a setTimeout with 0 milliseconds runs after a resolved promise's then callback.",
      example: "Start and end are logged first, then the promise callback, and the timeout last, even though its delay is zero.",
      code: {
        lang: "javascript",
        source: `console.log("start");
setTimeout(() => console.log("timeout"), 0);
Promise.resolve().then(() => console.log("promise"));
console.log("end");`,
        output: `start
end
promise
timeout`
      },
      related: ["async-await", "this-keyword"]
    },
    {
      id: "async-await",
      q: "What are async and await and how do they relate to promises?",
      level: "Medium",
      explanation: "A promise represents a value that will be available later. An async function always returns a promise, and inside it the await keyword pauses that function until a promise settles, then gives you its value, while the rest of the program keeps running. This makes asynchronous code read like normal top-to-bottom code. Errors are handled with try and catch around await.",
      answer: "async and await are a cleaner way to work with promises. An async function returns a promise, and await waits for a promise inside it without blocking the rest of the program. I wrap awaited calls in try and catch to handle errors.",
      example: "The function waits for the first value, then the second, then prints both in order.",
      code: {
        lang: "javascript",
        source: `const wait = (ms, value) =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

async function main() {
  const a = await wait(10, "first");
  const b = await wait(5, "second");
  console.log(a, b);
}

main();`,
        output: `first second`
      },
      related: ["event-loop", "closures"]
    },
    {
      id: "map-filter-reduce",
      q: "How do map, filter and reduce work on arrays?",
      level: "Easy",
      explanation: "All three take a function and return a result without changing the original array. map returns a new array with the function applied to each item. filter returns a new array containing only the items for which the function returns true. reduce combines all items into one value, using an accumulator that starts from the initial value you give. They make it easy to describe what you want instead of writing loops.",
      answer: "map transforms every item into a new array, filter keeps only the items that pass a test, and reduce folds the whole array into a single value such as a total. None of them changes the original array.",
      example: "From the numbers 1 to 5: filter keeps the even ones, map doubles each number, and reduce adds them up.",
      code: {
        lang: "javascript",
        source: `const nums = [1, 2, 3, 4, 5];
const evens = nums.filter((n) => n % 2 === 0);
const doubled = nums.map((n) => n * 2);
const total = nums.reduce((sum, n) => sum + n, 0);
console.log(evens, doubled, total);`,
        output: `[ 2, 4 ] [ 2, 4, 6, 8, 10 ] 15`
      },
      related: ["var-let-const", "python/list-comprehension-vs-generator"]
    }
  ]
};
