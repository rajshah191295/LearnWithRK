/* JavaScript track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (keys every 120 ms, 300 ms debounce → request at 780 ms; 9 visits; ¥1,980 + 10% tax). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'search-race': {
    quiz: [
      { q: 'Why did users typing "kyoto" see results for "kyo"?', o: ['The server searched the wrong word', 'The "kyo" request was slowest and its response arrived last, replacing the newer results', 'The debounce was too long', 'The browser cached the old page'], a: 1,
        why: 'Responses can arrive in any order. Rendering whatever arrives last lets a stale answer win.' },
      { q: 'Keys arrive at 0, 120, 240, 360 and 480 ms with a 300 ms debounce. When is the request sent?', o: ['At 0 ms', 'At 300 ms', 'At 480 ms', 'At 780 ms'], a: 3,
        why: 'Each key resets the timer. The last key is at 480 ms, so the timer finishes 300 ms later, at 780 ms.' },
      { q: 'Debounce is in place. Which situation can still show the wrong results?', o: ['The user pauses after "kyo", then finishes "kyoto", and the "kyo" request is slower', 'The user types very fast', 'The user types only one letter', 'The user pastes the whole word'], a: 0,
        why: 'A pause sends a request mid-word. If it is slow, it can still land after the final one. Abort it, or ignore stale responses.' },
      { q: 'A cancelled fetch rejects with an AbortError. What should the UI do with it?', o: ['Show an error toast', 'Retry the request', 'Ignore it: it was cancelled on purpose', 'Reload the page'], a: 2,
        why: 'AbortError is expected here. Catch it and do nothing; show errors only for real failures.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>makeSearch(render)</code> that returns a function <code>search(q)</code>. Each call must abort the previous request, ignore AbortError, and call <code>render(data)</code> only for the latest query.',
      hint: 'Keep the current AbortController in the closure. Abort the old one before you create a new one.',
      solution: 'function makeSearch(render) {\n  let ctrl = null;\n  return async function search(q) {\n    ctrl?.abort();\n    ctrl = new AbortController();\n    try {\n      const url = "/api/places?q=" + encodeURIComponent(q);\n      const res = await fetch(url, { signal: ctrl.signal });\n      if (!res.ok) throw new Error("HTTP " + res.status);\n      render(await res.json());\n    } catch (err) {\n      if (err.name !== "AbortError") console.error(err);\n    }\n  };\n}',
      lang: 'javascript'
    }
  },
  'leak-incident': {
    quiz: [
      { q: 'The map page was opened 9 times. How many resize listeners were left running before the fix?', o: ['1', '0', '8', '9'], a: 3,
        why: 'Each mount added one listener on window, and unmount never removed it: 9 listeners for 9 visits.' },
      { q: 'Why can the garbage collector not free the old map elements?', o: ['They are still reachable: window → listener → closure → el', 'The garbage collector only runs on reload', 'DOM nodes are never freed', 'setInterval locks memory'], a: 0,
        why: 'Memory is freed only when nothing reachable points at it. window lives as long as the tab, so the chain keeps el alive.' },
      { q: 'What does ctrl.abort() do when the listener was added with { signal: ctrl.signal }?', o: ['Cancels pending fetches only', 'Removes the listener', 'Clears every interval', 'Deletes the element'], a: 1,
        why: 'The signal option ties the listener to the controller; aborting removes it. Intervals still need clearInterval.' },
      { q: 'In a heap snapshot, which filter quickly shows DOM kept alive by mistake?', o: ['"Window"', '"Array"', '"Detached"', '"Promise"'], a: 2,
        why: 'Detached nodes are removed from the page but still referenced. The retainer path then shows who holds them.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> This widget leaks: <code>function mountClock(el) { document.addEventListener("visibilitychange", () => tick(el)); setInterval(() => tick(el), 1000); return () => el.remove(); }</code>. Rewrite it so the returned cleanup removes everything it added.',
      hint: 'Use an AbortController for the listener and keep the interval id.',
      solution: 'function mountClock(el) {\n  const ctrl = new AbortController();\n  document.addEventListener("visibilitychange", () => tick(el),\n    { signal: ctrl.signal });\n  const id = setInterval(() => tick(el), 1000);\n  return () => {\n    ctrl.abort();       // removes the listener\n    clearInterval(id);  // stops the timer\n    el.remove();\n  };\n}',
      lang: 'javascript'
    }
  },
  'japan-forms': {
    quiz: [
      { q: 'Why does /^\\d{3}-\\d{4}$/ reject "１２３－４５６７"?', o: ['The pattern needs the u flag', 'Full-width digits and the full-width dash are different characters from 0–9 and -', 'Postal codes need a 〒 sign', 'The string is too long'], a: 1,
        why: '\\d matches only ASCII 0–9. Normalize with NFKC first and the same pattern passes.' },
      { q: 'What does "ｶﾀｶﾅ".normalize("NFKC") return?', o: ['"ｶﾀｶﾅ"', '"katakana"', '"かたかな"', '"カタカナ"'], a: 3,
        why: 'NFKC folds half-width katakana into the normal (full-width) katakana, and full-width ASCII into plain ASCII.' },
      { q: 'What does new Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" }).format(1234567) give?', o: ['"￥1,234,567"', '"¥1,234,567.00"', '"1234567円"', '"JPY 1.234.567"'], a: 0,
        why: 'The yen has no minor unit, so there are no decimals. ja-JP uses commas and the full-width yen sign.' },
      { q: 'Why compute tax as Math.floor(price * 10 / 100) instead of price * 1.1?', o: ['It is faster', 'Math.floor is required by law', 'Integer math avoids float results (100 * 1.1 gives 110.00000000000001), and the rounding rule is explicit', 'price * 1.1 gives a string'], a: 2,
        why: 'Floats cannot hold most decimals exactly. Keep yen as integers and choose the rounding on purpose (check the official rules).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>cleanPhone(text)</code> for a Japanese form. It must accept full-width digits and dashes (for example "０９０－１２３４－５６７８"), return "090-1234-5678", and throw for anything else.',
      hint: 'normalize("NFKC") first, then test against a simple pattern for 3-4-4 digits.',
      solution: 'function cleanPhone(text) {\n  const s = text.normalize("NFKC").trim();\n  if (!/^0\\d{2}-\\d{4}-\\d{4}$/.test(s)) {\n    throw new Error("Invalid phone number: " + text);\n  }\n  return s;\n}\n\nconsole.log(cleanPhone("０９０－１２３４－５６７８"));  // "090-1234-5678"',
      lang: 'javascript'
    }
  }
});
