/* JavaScript track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (Aoi in Osaka → Kobe; cart total 1000 + 980 with 10% tax → ¥2,178). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'objects-references': {
    quiz: [
      { q: 'const b = a; b.plan = "pro"; What is a.plan now?', o: ['"free", because b is a copy', '"pro", because a and b point to the same object', 'undefined', 'A TypeError, because a is const'], a: 1,
        why: 'Assigning an object copies the reference. Both names point to one object, so the change shows through a too.' },
      { q: 'c = { ...a }; c.address.city = "Kobe"; What is a.address.city?', o: ['"Osaka"', 'undefined', '"Kobe"', 'It throws'], a: 2,
        why: 'Spread is a shallow copy: c.address is the same nested object as a.address. Use structuredClone(a) for a deep copy.' },
      { q: 'const qty = 0; What do qty || 10 and qty ?? 10 give?', o: ['10 and 0', '0 and 10', '10 and 10', '0 and 0'], a: 0,
        why: '|| falls back on any falsy value, so 0 becomes 10. ?? falls back only on null or undefined, so 0 is kept.' },
      { q: 'What does user.address?.zip give when user.address is undefined?', o: ['A TypeError', 'null', '""', 'undefined'], a: 3,
        why: 'Optional chaining stops at null or undefined and returns undefined instead of throwing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>withPlan(user, plan)</code> that returns a new user with the new plan and its own copy of <code>address</code>, so that changing the result never changes the original.',
      hint: 'Spread the top level, and spread the nested address too (or use structuredClone).',
      solution: 'function withPlan(user, plan) {\n  return { ...user, plan, address: { ...user.address } };\n}\n\nconst a = { name: "Aoi", plan: "free", address: { city: "Osaka" } };\nconst b = withPlan(a, "pro");\nb.address.city = "Kobe";\nconsole.log(a.plan, a.address.city);  // free Osaka\nconsole.log(b.plan, b.address.city);  // pro Kobe',
      lang: 'javascript'
    }
  },
  'modules': {
    quiz: [
      { q: 'cart.js has "export default function total". How can main.js import it?', o: ['Only as import { total } from "./cart.js"', 'import total from "./cart.js", or with any other name', 'require("./cart.js").default only', 'It cannot; default exports are private'], a: 1,
        why: 'A default export is imported without braces, and the importer chooses the name.' },
      { q: 'main.js imports cart.js, which imports money.js. In which order do they run?', o: ['main, cart, money', 'All at the same time', 'money, cart, main', 'In the order of the script tags'], a: 2,
        why: 'Dependencies run first. Each module runs once, and the importing module runs after everything it imports.' },
      { q: 'main.js does import { TAX } from "./money.js" and then TAX = 0.08. What happens?', o: ['A TypeError: imports are read-only', 'TAX changes only in main.js', 'TAX changes in every module', 'Nothing; the line is ignored'], a: 0,
        why: 'An import is a live, read-only view of the exported binding. Only money.js itself can change it.' },
      { q: 'What does import("./chart.js") return?', o: ['The module object, at once', 'Nothing; it only preloads', 'A string with the file content', 'A promise of the module'], a: 3,
        why: 'Dynamic import loads the module at run time and returns a promise, so you await it (or use .then).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Split this into two modules: <code>format.js</code> exporting <code>yen(n)</code> (with en-US commas) and <code>main.js</code> that imports it and logs the total of <code>[1000, 980]</code> plus 10% tax.',
      hint: 'Use a named export in format.js and a named import with braces in main.js. Round the taxed total.',
      solution: '// format.js\nexport function yen(n) {\n  return "¥" + n.toLocaleString("en-US");\n}\n\n// main.js\nimport { yen } from "./format.js";\nconst sum = [1000, 980].reduce((s, n) => s + n, 0);\nconsole.log(yen(Math.round(sum * 1.1)));   // "¥2,178"\n\n// index.html: <script type="module" src="main.js"></script>',
      lang: 'javascript'
    }
  },
  'dom-events': {
    quiz: [
      { q: 'A listener sits on the ul, and the user clicks a button inside an li. What is e.currentTarget?', o: ['The button', 'The li', 'The ul', 'document'], a: 2,
        why: 'currentTarget is the element whose listener is running (the ul). e.target is the element clicked (the button).' },
      { q: 'Why use one listener on the list instead of one per button?', o: ['It is the only way that works in modern browsers', 'Fewer listeners, and buttons added later work without extra code', 'It stops the event from bubbling', 'It makes clicks faster to arrive'], a: 1,
        why: 'Event delegation: the click bubbles up to the list, where one handler checks e.target. New items need nothing new.' },
      { q: 'A user types &lt;img src=x onerror=alert(1)&gt; as a to-do. Which line is safe?', o: ['li.innerHTML = text', 'li.outerHTML = text', 'document.write(text)', 'li.textContent = text'], a: 3,
        why: 'textContent always treats the value as text. The HTML-parsing options would run the injected handler (XSS).' },
      { q: 'What does e.preventDefault() do in a submit handler?', o: ['Stops the browser\'s default action: sending the form and reloading the page', 'Stops the event from bubbling', 'Removes the listener', 'Clears the form fields'], a: 0,
        why: 'preventDefault cancels the default action. stopPropagation is the one that stops bubbling.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A <code>&lt;ul id="todos"&gt;</code> gets new <code>li</code> items all the time, each with a <code>button.done</code>. Clicking it should toggle the class <code>done</code> on its li. Use one listener.',
      hint: 'Listen on the ul, find the button with e.target.closest, then toggle the class on btn.closest("li").',
      solution: 'const list = document.querySelector("#todos");\n\nlist.addEventListener("click", (e) => {\n  const btn = e.target.closest("button.done");\n  if (!btn || !list.contains(btn)) return;\n  btn.closest("li").classList.toggle("done");\n});\n\nfunction addTodo(text) {\n  const li = document.createElement("li");\n  li.textContent = text;            // safe text\n  const btn = document.createElement("button");\n  btn.className = "done";\n  btn.textContent = "✓";\n  li.append(" ", btn);\n  list.append(li);\n}',
      lang: 'javascript'
    }
  }
});
