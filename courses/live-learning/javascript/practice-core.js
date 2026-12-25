/* JavaScript track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (cart: Notebook 480 × 2, Pen 120 × 5, Lamp 3200 × 1, Tape 90 × 0 → 4760). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'values-types': {
    quiz: [
      { q: 'A form field gives qty = "5". What is qty + 1?', o: ['6', '"51"', 'NaN', 'A TypeError'], a: 1,
        why: 'With a string on one side, + joins text. Convert first: Number(qty) + 1 is 6.' },
      { q: 'What does typeof null return?', o: ['"null"', '"undefined"', '"object"', '"empty"'], a: 2,
        why: 'A bug from the first version of JavaScript that can no longer be fixed. Test for null with value === null.' },
      { q: 'Which value is truthy?', o: ['0', '""', 'NaN', '"0"'], a: 3,
        why: '"0" is a non-empty string, so it is truthy. 0, "", NaN, null, undefined, false, -0 and 0n are the falsy values.' },
      { q: 'Why is 0 == "" true but 0 === "" false?', o: ['== converts both sides before comparing; === compares type and value as they are', '=== is a newer, faster ==', '== compares references, === compares values', 'Both should be false; it is a browser bug'], a: 0,
        why: 'Loose equality converts "" to 0 first. Strict equality sees a number and a string and says false. Use === by default.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A checkout reads <code>price = "1200"</code> and <code>shipping = "500"</code> from inputs and shows <code>price + shipping</code>. Customers see 1200500. Fix it, and make it safe when a field is empty or not a number.',
      hint: 'Convert each value with Number(), then check Number.isNaN before you add.',
      solution: 'function toYen(text) {\n  const n = Number(text);\n  if (text.trim() === "" || Number.isNaN(n)) {\n    throw new Error("Not a number: " + text);\n  }\n  return n;\n}\n\nconst price = "1200", shipping = "500";\nconst total = toYen(price) + toYen(shipping);\nconsole.log(total);   // 1700',
      lang: 'javascript'
    }
  },
  'scope-closures': {
    quiz: [
      { q: 'const cart = []; cart.push("pen"); What happens?', o: ['TypeError: cart is constant', 'It works: const stops reassignment, not changes to the array', 'cart becomes a new array', 'SyntaxError'], a: 1,
        why: 'const locks the binding (the name), not the value. cart = [] would throw; changing the array is fine.' },
      { q: 'What does this print? for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));', o: ['0 1 2', '3 3 3', '2 2 2', 'undefined three times'], a: 1,
        why: 'var gives one i for the whole loop. When the timers run, the loop is done and i is 3. With let, each turn gets its own i: 0 1 2.' },
      { q: 'c1 = makeCounter(); c2 = makeCounter(); then c1(), c1(), c2(). What do the three calls return?', o: ['1, 2, 3', '1, 1, 1', '1, 2, 1', '0, 1, 0'], a: 2,
        why: 'Each makeCounter call creates a new scope with its own count. c1 counts 1, 2; c2 starts fresh at 1.' },
      { q: 'console.log(total); let total = 5; What happens?', o: ['ReferenceError: the name is in the temporal dead zone', 'It prints undefined', 'It prints 5', 'It prints null'], a: 0,
        why: 'let and const names exist from the start of the block but cannot be used before their line. var would print undefined.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>makeRateLimiter(max)</code> that returns a function. Each call returns true until it has been called <code>max</code> times, then false. Two limiters must not share their count.',
      hint: 'Keep a count with let inside makeRateLimiter, and return an arrow function that reads and updates it.',
      solution: 'function makeRateLimiter(max) {\n  let used = 0;               // private, kept by the closure\n  return () => {\n    if (used >= max) return false;\n    used += 1;\n    return true;\n  };\n}\n\nconst a = makeRateLimiter(2), b = makeRateLimiter(1);\nconsole.log(a(), a(), a());  // true true false\nconsole.log(b(), b());       // true false',
      lang: 'javascript'
    }
  },
  'array-methods': {
    quiz: [
      { q: 'With the lesson cart, what does cart.filter(i => i.qty > 0).length give?', o: ['4', '2', '1', '3'], a: 3,
        why: 'Only Tape has qty 0, so 3 of the 4 items are kept. filter returns a new array; cart still has 4.' },
      { q: 'What is [960, 600, 3200].reduce((sum, n) => sum + n, 0)?', o: ['4760', '3200', '[960, 1560, 4760]', '"9606003200"'], a: 0,
        why: 'reduce starts at 0 and adds each line: 960, 1560, 4760. It returns one value, not an array.' },
      { q: 'What does [3200, 480, 120].sort() return?', o: ['[120, 480, 3200]', '[3200, 480, 120]', '[120, 3200, 480]', '[480, 120, 3200]'], a: 2,
        why: 'With no compare function, sort compares items as strings: "120" < "3200" < "480". Use sort((a, b) => a - b).' },
      { q: 'You need the first item over ¥1000, or undefined if none. Which method fits?', o: ['filter', 'find', 'some', 'map'], a: 1,
        why: 'find returns the first matching item and stops. filter returns an array of all matches; some returns only true or false.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Using the lesson cart, return the names of the items that are in the cart (qty > 0), sorted by line total from highest to lowest. Do not change the original cart.',
      hint: 'filter, then map to { name, line }, then sort with a compare function on a copy, then map to names.',
      solution: 'const cart = [\n  { name: "Notebook", yen: 480, qty: 2 },\n  { name: "Pen", yen: 120, qty: 5 },\n  { name: "Lamp", yen: 3200, qty: 1 },\n  { name: "Tape", yen: 90, qty: 0 }\n];\n\nconst names = cart\n  .filter(i => i.qty > 0)\n  .map(i => ({ name: i.name, line: i.yen * i.qty }))\n  .sort((a, b) => b.line - a.line)   // new array, safe to sort\n  .map(i => i.name);\n\nconsole.log(names);   // ["Lamp", "Notebook", "Pen"]',
      lang: 'javascript'
    }
  }
});
