/* JavaScript track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (user 300 ms, orders 500 ms, news 200 ms; retry waits 500 then 1000 ms). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'event-loop': {
    quiz: [
      { q: 'log("A"); setTimeout(() => log("B"), 0); Promise.resolve().then(() => log("C")); log("D"); What is printed?', o: ['A B C D', 'A D C B', 'A D B C', 'A C D B'], a: 1,
        why: 'Synchronous code first (A, D), then all microtasks (C), then one task (B).' },
      { q: 'Which callback goes to the microtask queue?', o: ['A setTimeout callback', 'A click handler', 'A promise .then callback', 'A setInterval callback'], a: 2,
        why: 'Promise callbacks and queueMicrotask are microtasks. Timers and user events are tasks.' },
      { q: 'A loop runs for 300 ms on the main thread. What happens to a click during that time?', o: ['It is handled at once, in parallel', 'It is lost', 'It cancels the loop', 'It waits in the task queue until the stack is empty'], a: 3,
        why: 'One thread, one stack. The click event waits, and the page cannot repaint, until the long task ends.' },
      { q: 'What is a good way to keep the page responsive during heavy number crunching?', o: ['Move the work to a Web Worker, or split it into small chunks', 'Wrap it in a promise', 'Use async function', 'Call it with setTimeout(fn, 0) once'], a: 0,
        why: 'Promises and async do not move work off the thread. A worker runs on another thread; chunking gives the loop a chance to run between pieces.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Predict the output, then explain it in one sentence per line: <code>console.log(1); setTimeout(() => console.log(2)); queueMicrotask(() => console.log(3)); Promise.resolve().then(() => console.log(4)); console.log(5);</code>',
      hint: 'Sort each line into: runs now, microtask, or task. Microtasks run in the order they were queued.',
      solution: '// Output: 1 5 3 4 2\n// 1 and 5: synchronous, they run immediately.\n// 3 then 4: microtasks, run in queue order once the stack is empty.\n// 2: a task (timer), runs after all microtasks.\nconsole.log(1);\nsetTimeout(() => console.log(2));\nqueueMicrotask(() => console.log(3));\nPromise.resolve().then(() => console.log(4));\nconsole.log(5);',
      lang: 'javascript'
    }
  },
  'async-await': {
    quiz: [
      { q: 'Three independent calls take 300, 500 and 200 ms. How long do three awaits in a row take?', o: ['500 ms', '1000 ms', '300 ms', '200 ms'], a: 1,
        why: 'Each await waits before the next call starts: 300 + 500 + 200 = 1000 ms.' },
      { q: 'And with await Promise.all([...]) on the same three calls?', o: ['500 ms', '1000 ms', '333 ms', '0 ms'], a: 0,
        why: 'All three start at once; Promise.all finishes when the slowest (500 ms) does.' },
      { q: 'The 200 ms call rejects. What does Promise.all do?', o: ['Waits 500 ms, then returns two values', 'Returns undefined for the failed call', 'Retries the failed call', 'Rejects at about 200 ms with that error'], a: 3,
        why: 'Promise.all rejects as soon as any promise rejects. Use allSettled if you want every result.' },
      { q: 'const u = getUser(); console.log(u.name); prints undefined. Why?', o: ['getUser is too slow', 'name is private', 'u is a Promise, because await is missing', 'console.log is asynchronous'], a: 2,
        why: 'Without await you hold the promise. A Promise object has no name property, so you get undefined.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>loadDashboard()</code> that starts getUser, getOrders and getNews together. If news fails, still return user and orders, with <code>news: null</code>. If user or orders fail, throw.',
      hint: 'Promise.allSettled gives a status for each. Check user and orders, and map a rejected news to null.',
      solution: 'async function loadDashboard() {\n  const [u, o, n] = await Promise.allSettled([\n    getUser(), getOrders(), getNews()\n  ]);\n  if (u.status === "rejected") throw u.reason;\n  if (o.status === "rejected") throw o.reason;\n  return {\n    user: u.value,\n    orders: o.value,\n    news: n.status === "fulfilled" ? n.value : null\n  };\n}',
      lang: 'javascript'
    }
  },
  'fetch-errors': {
    quiz: [
      { q: 'The server answers 404 Not Found. What does await fetch(url) do?', o: ['Rejects with a TypeError', 'Rejects with an HttpError', 'Resolves with a Response where res.ok is false', 'Returns null'], a: 2,
        why: 'Any HTTP response is a successful fetch. Check res.ok (200–299) and throw yourself.' },
      { q: 'When does fetch reject?', o: ['When there is no response at all: offline, DNS failure, CORS block, or an abort', 'On every status of 400 or more', 'Only on status 500', 'When the JSON is invalid'], a: 0,
        why: 'Rejection means the request never got a usable answer. Invalid JSON fails later, in res.json().' },
      { q: 'How do you stop waiting after 5 seconds?', o: ['fetch(url, { timeout: 5000 })', 'setTimeout(() => fetch(url), 5000)', 'Promise.race with a promise that never settles', 'fetch(url, { signal: AbortSignal.timeout(5000) })'], a: 3,
        why: 'fetch has no timeout option. AbortSignal.timeout aborts the request and the promise rejects with a TimeoutError.' },
      { q: 'With withRetry from the lesson, which error is thrown at once instead of retried?', o: ['A 503 response', 'A 404 response', 'A timeout', 'A network TypeError'], a: 1,
        why: 'The check e.status < 500 is true for a 404, so it throws. A 404 will not change on retry; 5xx and timeouts might.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>getJSON(url, ms)</code> that: times out after <code>ms</code>, throws an Error with a <code>status</code> property for non-2xx responses, and returns the parsed JSON otherwise.',
      hint: 'Pass signal: AbortSignal.timeout(ms) to fetch, check res.ok, and attach res.status to the error.',
      solution: 'async function getJSON(url, ms = 5000) {\n  const res = await fetch(url, { signal: AbortSignal.timeout(ms) });\n  if (!res.ok) {\n    const err = new Error(`HTTP ${res.status} for ${url}`);\n    err.status = res.status;\n    throw err;\n  }\n  return res.json();\n}\n\ntry {\n  const rooms = await getJSON("/api/rooms", 3000);\n  console.log(rooms.length);\n} catch (err) {\n  if (err.name === "TimeoutError") console.log("Too slow, try again");\n  else console.log(err.status ?? "network", err.message);\n}',
      lang: 'javascript'
    }
  }
});
