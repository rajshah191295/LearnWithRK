/* Web Performance track: "Check yourself" quizzes and "Try it" tasks for the Intermediate (mid) lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lcp-breakdown': {
    quiz: [
      { q: 'The LCP parts are TTFB 600, load delay 1400, load time 900 and render delay 300 ms. Which part should you work on first?',
        o: ['TTFB', 'Load time', 'Load delay', 'Render delay'], a: 2,
        why: 'Load delay is 1400 of 3200 ms, the biggest part. Compressing the file (load time) would help less than starting the request earlier.' },
      { q: 'What made the load delay so large in the lesson?',
        o: ['The hero image had loading="lazy", so it was requested only after layout', 'The server was slow', 'The image was too large', 'The CSS file was missing'], a: 0,
        why: 'Lazy images wait until layout shows they are near the viewport. The LCP image should be eager and easy to discover.' },
      { q: 'After all three fixes, the parts are 600 + 100 + 450 + 150 ms. What is the new LCP and its rating?',
        o: ['1600 ms, good', '1300 ms, needs improvement', '1450 ms, good', '1300 ms, good'], a: 3,
        why: '600 + 100 + 450 + 150 = 1300 ms, which is under the 2500 ms limit for good.' },
      { q: 'The hero is set as a CSS <code>background-image</code>, so the browser finds it late. Which fix targets that directly?',
        o: ['Add loading="lazy"', 'Add <code>&lt;link rel="preload" as="image"&gt;</code> for it, or use an <code>&lt;img&gt;</code> in the HTML', 'Make the CSS file bigger', 'Move the image to a different domain'], a: 1,
        why: 'The preload scanner only sees resources in the HTML. A preload hint or a real img tag lets the request start early.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Given LCP parts as an object, write <code>biggestPart(parts)</code> that returns the name of the largest part and its share of LCP in percent. Test it with the lesson\'s "before" numbers.',
      hint: 'Sum the values for the total, then find the entry with the largest value using <code>Object.entries</code>.',
      solution: [
        'function biggestPart(parts) {',
        '  const total = Object.values(parts).reduce((s, v) => s + v, 0);',
        '  const [name, ms] = Object.entries(parts).sort((a, b) => b[1] - a[1])[0];',
        '  return { name, share: Math.round((ms / total) * 100) };',
        '}',
        'console.log(biggestPart({ ttfb: 600, loadDelay: 1400, loadTime: 900, renderDelay: 300 }));',
        "// { name: 'loadDelay', share: 44 }"
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'http-caching': {
    quiz: [
      { q: 'What does <code>Cache-Control: no-cache</code> mean?',
        o: ['Never store the response', 'Store it, but check with the server before each use', 'Store it for one year', 'Only the CDN may store it'], a: 1,
        why: 'no-cache allows storing but requires revalidation. "Never store" is <code>no-store</code>.' },
      { q: 'Why is it safe to give <code>app.3f9a1c.js</code> a max-age of one year?',
        o: ['Browsers ignore max-age for JavaScript', 'The CDN refreshes it every hour anyway', 'Its name has a content hash, so a new version gets a new URL', 'JavaScript files never change'], a: 2,
        why: 'Changing the content changes the hash and the URL. Old copies stay in caches but are simply never requested again.' },
      { q: 'The browser sends <code>If-None-Match: "v42"</code> and the page has not changed. What comes back?',
        o: ['304 Not Modified with no body', '200 OK with the full page', '404 Not Found', '500 Internal Server Error'], a: 0,
        why: 'A matching ETag means the cached copy is still current, so the server only sends headers.' },
      { q: 'Out of 100 requests, the edge answered 92. How many reached the origin?',
        o: ['92', '0', '100', '8'], a: 3,
        why: 'The hit ratio is 92%, so 100 − 92 = 8 requests were misses that went to the origin.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>cacheHeader(path)</code> for a Node server: hashed files like <code>/assets/app.3f9a1c.js</code> get a one-year immutable cache, HTML pages get <code>no-cache</code>, and <code>/account</code> pages get <code>no-store</code>.',
      hint: 'Check the private path first, then use a regular expression for a hash of hex characters before the extension.',
      solution: [
        'function cacheHeader(path) {',
        "  if (path.startsWith('/account')) return 'no-store';",
        '  if (/\\.[0-9a-f]{6,}\\.(js|css|woff2|avif)$/.test(path)) {',
        "    return 'public, max-age=31536000, immutable';",
        '  }',
        "  return 'no-cache';",
        '}',
        "console.log(cacheHeader('/assets/app.3f9a1c.js'));  // public, max-age=31536000, immutable"
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'inp-long-tasks': {
    quiz: [
      { q: 'The user taps at 100 ms while a task runs from 0 to 280 ms. What is the input delay?',
        o: ['100 ms', '180 ms', '280 ms', '50 ms'], a: 1,
        why: 'The tap must wait until the running task ends: 280 − 100 = 180 ms.' },
      { q: 'Which three parts add up to an interaction\'s latency in INP?',
        o: ['DNS, TCP and TLS', 'TTFB, FCP and LCP', 'Input delay, processing time and presentation delay', 'Download, parse and execute'], a: 2,
        why: 'INP measures from the input until the next frame is painted: waiting, running handlers, then style, layout and paint.' },
      { q: 'What does <code>await scheduler.yield()</code> do in a click handler?',
        o: ['It gives the browser a chance to paint and handle input, then continues the task', 'It cancels the rest of the handler', 'It moves the code to a Web Worker', 'It waits exactly one second'], a: 0,
        why: 'Yielding splits the work. The spinner paints right away and the rest continues in a new task soon after.' },
      { q: 'A task runs for 120 ms. How much of it counts as "blocking time" in TBT?',
        o: ['120 ms', '50 ms', '0 ms', '70 ms'], a: 3,
        why: 'Only the part over 50 ms counts: 120 − 50 = 70 ms.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> <code>processAll(items, work)</code> runs <code>work(item)</code> on 5,000 items in one long task. Rewrite it so it yields to the browser about every 40 ms, using <code>scheduler.yield()</code> where it exists and a <code>setTimeout</code> fallback elsewhere.',
      hint: 'Keep a deadline with <code>performance.now()</code>. When you pass it, await a yield and set a new deadline.',
      solution: [
        'const yieldNow = () => (globalThis.scheduler?.yield ? scheduler.yield()',
        '  : new Promise((r) => setTimeout(r, 0)));',
        'async function processAll(items, work) {',
        '  let deadline = performance.now() + 40;',
        '  for (const item of items) {',
        '    work(item);',
        '    if (performance.now() > deadline) {',
        '      await yieldNow();',
        '      deadline = performance.now() + 40;',
        '    }',
        '  }',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
