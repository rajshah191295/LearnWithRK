/* JavaScript track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
var TJS_STARTER = { code: [
  '// app.js · Kumo Books (fictional) · load with <script type="module">',
  '// books.json: [{ "id": 1, "title": "Kumo no Hon", "yen": 1980, "tags": ["essay"] }, …]',
  'const list = document.querySelector("#books");',
  'const search = document.querySelector("#search");',
  'const total = document.querySelector("#total");',
  '',
  'async function loadBooks() {',
  '  const res = await fetch("./books.json");   // TODO: timeout + res.ok check',
  '  return res.json();',
  '}',
  '',
  'function render(books) {',
  '  list.innerHTML = "";                       // TODO: build li with textContent',
  '  for (const b of books) {',
  '    list.innerHTML += `<li>${b.title} ${b.yen}</li>`;   // unsafe and slow',
  '  }',
  '  // TODO: total in yen with Intl.NumberFormat("ja-JP", …)',
  '}',
  '',
  'search.addEventListener("input", async () => {',
  '  const books = await loadBooks();            // TODO: load once, debounce, filter',
  '  render(books.filter(b => b.title.includes(search.value)));',
  '});',
  '',
  '// TODO: one click listener on #books that toggles a "read" class (delegation)'
].join('\n') };
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Values and types',
      rows: [
        ['string · number · boolean · null · undefined · bigint · symbol', 'The 7 primitive types; everything else is an object'],
        ['typeof x', 'Type name as a string; typeof null is "object" (old bug)'],
        ['=== and !==', 'Compare without conversion; use instead of == and !='],
        ['Number(s) · String(n)', 'Convert on purpose; check Number.isNaN(n)'],
        ['falsy', 'false, 0, -0, 0n, "", null, undefined, NaN; everything else is truthy'],
        ['a ?? b', 'b only if a is null or undefined (keeps 0 and "")']
      ]
    },
    {
      h: 'Functions and scope',
      rows: [
        ['const · let', 'Block scoped; const cannot be reassigned. Avoid var'],
        ['(a, b) => a + b', 'Arrow function; no own this'],
        ['function f(x = 1, ...rest)', 'Default and rest parameters'],
        ['Closure', 'A function remembers the variables where it was created'],
        ['TDZ', 'Using a let/const name before its line throws a ReferenceError']
      ]
    },
    {
      h: 'Arrays and objects',
      rows: [
        ['filter · map · reduce', 'Keep some · transform each · fold into one value'],
        ['find · some · every', 'First match · any match? · all match?'],
        ['sort((a, b) => a - b)', 'Numeric sort; plain sort() compares as text and sorts in place'],
        ['{ ...obj } · [...arr]', 'Shallow copy; nested objects are still shared'],
        ['structuredClone(obj)', 'Deep copy'],
        ['const { a, b = 1 } = obj', 'Destructuring with a default'],
        ['obj?.a?.b', 'Optional chaining: undefined instead of a TypeError']
      ]
    },
    {
      h: 'Async',
      rows: [
        ['async / await', 'await pauses the async function until the promise settles'],
        ['Promise.all([...])', 'Run together; rejects on the first failure'],
        ['Promise.allSettled([...])', 'Run together; a status for each, never rejects'],
        ['Order of work', 'Synchronous code → all microtasks (promises) → one task (timer, click)'],
        ['fetch(url)', 'Rejects only on network failure or abort; check res.ok for HTTP errors'],
        ['AbortSignal.timeout(ms)', 'Give up after ms (TimeoutError); AbortController to cancel']
      ]
    },
    {
      h: 'Modules and the DOM',
      rows: [
        ['export · import { x } from "./m.js"', 'Named export and import'],
        ['export default · import x from', 'One default per module; any import name'],
        ['await import("./m.js")', 'Load a module on demand'],
        ['querySelector · append · remove', 'Find, add and remove nodes'],
        ['textContent', 'Safe text; never put user input in innerHTML'],
        ['addEventListener(type, fn, { signal })', 'Listen; abort the signal to remove it'],
        ['e.target.closest(sel)', 'Event delegation: one listener on the parent']
      ]
    },
    {
      h: 'Japan and production habits',
      rows: [
        ['s.normalize("NFKC")', 'Full-width digits and letters → ASCII; half-width katakana → katakana'],
        ['Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" })', '"￥1,234,567": yen has no decimals'],
        ['Intl.DateTimeFormat("ja-JP-u-ca-japanese", { era: "long", … })', 'Japanese era dates such as 令和8年'],
        ['Integer yen', 'Keep money as whole numbers; choose the rounding rule on purpose'],
        ['Debounce + abort', 'For search as you type: fewer requests, no stale results'],
        ['Every add needs a remove', 'Listeners, intervals and subscriptions need a cleanup']
      ]
    }
  ],
  project: {
    title: 'Kumo Books: a reading list in plain JavaScript',
    intro: 'Build a small reading-list page for a fictional bookshop with no framework: load books from a JSON file, search them as you type, mark books as read and show the total price in yen. It uses every level of the track: arrays, modules, the DOM, async, and the Japan helpers.',
    steps: [
      '<b>Set up modules.</b> Create index.html with an input #search, a list #books and a #total line. Load app.js with type="module", and put formatting helpers in format.js. Serve the folder over http (modules do not load from file://).',
      '<b>Load safely.</b> Write getJSON(url, ms) with AbortSignal.timeout and a res.ok check. Load books.json once at start, and show a friendly message if it fails.',
      '<b>Render safely.</b> Build each li with createElement and textContent (no innerHTML with data). Show the price with Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" }).',
      '<b>Search as you type.</b> Normalize both the query and the titles with normalize("NFKC") and toLowerCase(), filter in memory, and debounce the input by 300 ms.',
      '<b>Mark as read.</b> Add one click listener on #books (delegation) that toggles a "read" class on the li and stores the read ids in localStorage.',
      '<b>Total.</b> Compute the total of the visible, unread books with filter and reduce, in whole yen, and show it in #total.'
    ],
    starter: TJS_STARTER.code,
    lang: 'javascript',
    done: [
      'The page loads with type="module", and there are no errors in the console.',
      'books.json is fetched once; a 404 or a timeout shows a message instead of a blank list.',
      'Searching "ｶﾞｲﾄﾞ" or "ＪＳ" finds the same books as "ガイド" or "js".',
      'Typing a 10-letter word quickly filters only once, after a 300 ms pause.',
      'Clicking any book, including ones shown after a search, toggles its read state, which survives a reload.',
      'The total shows "￥" with commas and no decimals, and matches a manual sum.'
    ],
    stretch: [
      'Load a "details" module with import() only when a book is opened.',
      'Add a sort menu (title, price) using sort with a compare function on a copy of the array.',
      'Show the date each book was added in Japanese era format with Intl.DateTimeFormat.',
      'Write a test that renders and clears the list 100 times and checks that the listener count stays at 1.'
    ]
  }
};
