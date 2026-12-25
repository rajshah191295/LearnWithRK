/* Web Performance track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations, Intermediate, Advanced and Real world.
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Core Web Vitals (p75 of real visits)',
      rows: [
        ['LCP', 'Largest Contentful Paint: main content shown. Good ≤ 2.5 s, poor > 4 s'],
        ['INP', 'Interaction to Next Paint: reaction to taps, clicks and keys. Good ≤ 200 ms, poor > 500 ms (replaced FID in March 2024)'],
        ['CLS', 'Cumulative Layout Shift: unexpected movement, worst session window. Good ≤ 0.1, poor > 0.25'],
        ['p75', 'Sort the visits and take the value 75% are at or below; judge mobile and desktop separately'],
        ['Pass', 'A page passes only when all three are good at p75']
      ]
    },
    {
      h: 'Loading',
      rows: [
        ['TTFB', 'Navigation start until the first byte of HTML: DNS, connection, server work'],
        ['FCP', 'First Contentful Paint: the first text or image on screen'],
        ['LCP parts', 'TTFB + load delay + load time + render delay; fix the biggest part first'],
        ['fetchpriority="high"', 'Fetch the LCP image early; never put <code>loading="lazy"</code> on it'],
        ['preconnect / preload', '<code>preconnect</code> opens a connection early; <code>preload</code> fetches a file the browser would find late']
      ]
    },
    {
      h: 'Rendering and the main thread',
      rows: [
        ['Critical path', 'HTML → DOM, CSS → CSSOM → render tree → layout → paint → composite'],
        ['defer / async', '<code>defer</code>: parallel download, runs after parsing, in order. <code>async</code>: runs when it arrives, any order'],
        ['Long task', 'Any main-thread task over 50 ms; input waits while it runs'],
        ['INP parts', 'Input delay + processing time + presentation delay'],
        ['Yield', '<code>await scheduler.yield()</code> (Chromium) or a <code>setTimeout</code> fallback: paint first, finish later']
      ]
    },
    {
      h: 'Caching and delivery',
      rows: [
        ['Hashed files', '<code>Cache-Control: public, max-age=31536000, immutable</code>; a new build gives new URLs'],
        ['HTML', '<code>no-cache</code> + <code>ETag</code>: store, but revalidate; unchanged → <code>304 Not Modified</code>'],
        ['no-store', 'Never store: for private, personal responses'],
        ['CDN', 'Edge servers near users; watch the hit ratio and what goes into the cache key'],
        ['stale-while-revalidate', 'Serve the old copy while one request refreshes it in the background']
      ]
    },
    {
      h: 'Bytes: JavaScript, images and fonts',
      rows: [
        ['JS cost', 'Download plus parse, compile and run on the main thread'],
        ['Code splitting', '<code>import()</code> loads rarely used or below-the-fold code on demand'],
        ['Images', '<code>srcset</code> + <code>sizes</code> for the right width, AVIF or WebP, <code>width</code>/<code>height</code> to reserve space'],
        ['Lazy loading', '<code>loading="lazy"</code> for images below the first screen only'],
        ['Web fonts', '<code>unicode-range</code> slices for large Japanese fonts, <code>font-display: swap</code>, matched fallback metrics']
      ]
    },
    {
      h: 'Measuring',
      rows: [
        ['Lab vs field', 'Lab (Lighthouse) finds causes and is repeatable; field (RUM, CrUX) shows what users feel'],
        ['web-vitals', '<code>onLCP</code>, <code>onINP</code>, <code>onCLS</code> + <code>navigator.sendBeacon</code> to collect from real visits'],
        ['CrUX', 'Public Chrome field data, a rolling 28-day window'],
        ['TBT', 'Total Blocking Time: lab stand-in for INP; long-task time over 50 ms during load'],
        ['Budget', 'Agreed limits checked on every PR, e.g. with Lighthouse CI assertions']
      ]
    }
  ],
  project: {
    title: 'Build a tiny real-user monitoring kit',
    intro: 'Build a small RUM setup for one of your own pages: collect Core Web Vitals from real visits, store them, and report p75 per device and page with a pass or fail verdict. The starter is plain JavaScript; the server part runs on Node 18 or later with no packages.',
    steps: [
      '<b>Pick a page.</b> Use a page you own (or a local copy of one). Run Lighthouse once and write down LCP, TBT and CLS as your lab baseline.',
      '<b>Collect.</b> Add the starter <code>rum.js</code> to the page. It observes LCP, layout shifts and interactions with <code>PerformanceObserver</code> and sends one beacon when the page is hidden.',
      '<b>Store.</b> Run the starter server. It appends each beacon as one JSON line to <code>beacons.jsonl</code>.',
      '<b>Generate visits.</b> Open the page on a phone and a laptop, with and without network throttling in DevTools. Aim for at least 20 beacons.',
      '<b>Report.</b> Write <code>report.js</code> that reads the file and prints nearest-rank p75 of LCP, INP and CLS per device and per page, each rated good, needs improvement or poor.',
      '<b>Find the cause.</b> For the worst metric, use the DevTools Performance panel: LCP parts, long tasks or layout shift regions. Write down the cause in one sentence.',
      '<b>Fix and compare.</b> Apply one fix from the track (fetchpriority, defer, width/height, yield, caching). Collect new visits and compare p75 before and after.'
    ],
    starter: [
      '// rum.js · add to the page with <script src="/rum.js" defer></script>',
      'const data = { page: location.pathname, device: innerWidth <= 600 ? "mobile" : "desktop" };',
      'new PerformanceObserver((l) => { data.lcp = l.getEntries().at(-1).startTime; })',
      '  .observe({ type: "largest-contentful-paint", buffered: true });',
      'let win = 0, first = 0, last = 0; data.cls = 0;',
      'new PerformanceObserver((l) => {',
      '  for (const s of l.getEntries()) {',
      '    if (s.hadRecentInput) continue;',
      '    if (s.startTime - last > 1000 || s.startTime - first > 5000) { win = 0; first = s.startTime; }',
      '    win += s.value; last = s.startTime; data.cls = Math.max(data.cls, win);',
      '  }',
      '}).observe({ type: "layout-shift", buffered: true });',
      '// rough INP: the slowest interaction seen (the web-vitals library is more exact)',
      'data.inp = 0;',
      'new PerformanceObserver((l) => {',
      '  for (const e of l.getEntries()) if (e.interactionId) data.inp = Math.max(data.inp, e.duration);',
      '}).observe({ type: "event", durationThreshold: 16, buffered: true });',
      'addEventListener("visibilitychange", () => {',
      '  if (document.visibilityState === "hidden") navigator.sendBeacon("/rum", JSON.stringify(data));',
      '}, { once: true });',
      '',
      '// server.js · node server.js, then open http://localhost:8080/',
      '// const http = require("http"), fs = require("fs");',
      '// http.createServer((req, res) => {',
      '//   if (req.method === "POST" && req.url === "/rum") {',
      '//     let body = ""; req.on("data", (c) => (body += c));',
      '//     req.on("end", () => { fs.appendFileSync("beacons.jsonl", body + "\\n"); res.end(); });',
      '//   } else { /* serve your page and rum.js here */ res.end(); }',
      '// }).listen(8080);'
    ].join('\n'),
    done: [
      'At least 20 beacons from two device types are stored in beacons.jsonl',
      'report.js prints p75 LCP, INP and CLS per device and per page, with a rating for each',
      'The worst metric has a written cause based on a DevTools trace, not a guess',
      'One fix is applied and the before/after p75 numbers are compared',
      'The lab baseline and the field numbers are written side by side, with one sentence on why they differ'
    ],
    stretch: [
      'Replace the rough observers with the web-vitals library and its attribution build, and store the LCP element and the slowest interaction target.',
      'Add a Lighthouse CI config with budgets for LCP, TBT, CLS and script size, and run it on every commit.',
      'Draw a daily p75 trend chart from beacons.jsonl and mark the day of your fix.'
    ]
  }
};
