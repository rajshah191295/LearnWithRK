/* Web Performance track: "Check yourself" quizzes and "Try it" tasks for the Foundations (core) lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'click-to-pixels': {
    quiz: [
      { q: 'In the lesson, <code>requestStart</code> is 182 ms and <code>responseStart</code> is 480 ms. What is the TTFB?',
        o: ['298 ms', '480 ms', '620 ms', '182 ms'], a: 1,
        why: 'TTFB is measured from the start of navigation (0) to <code>responseStart</code>: 480 ms. The 298 ms is only the server wait part of it.' },
      { q: 'Which phases must finish before any pixel of the page can appear?',
        o: ['Only the load event', 'Only image downloads', 'DNS, connection, server wait and at least the start of the HTML', 'Nothing; the browser paints a cached copy first'], a: 2,
        why: 'The browser cannot paint content it has not received. Network and server phases come first, so they set the earliest possible paint.' },
      { q: 'Why is the <code>load</code> event a poor measure of what users feel?',
        o: ['It waits for every image and can fire long after the main content is visible', 'It fires before the HTML arrives', 'It only works in Chrome', 'It measures server time only'], a: 0,
        why: 'In the lesson, LCP was 1900 ms but load was 2400 ms. Users judge by when content paints, not when the last image finishes.' },
      { q: 'A page loads fonts from a new third-party origin. What extra cost does that add before the font can download?',
        o: ['None; fonts are always cached', 'Only a bigger HTML file', 'A second TTFB for the HTML', 'Its own DNS lookup, TCP connection and TLS handshake'], a: 3,
        why: 'Each new origin needs its own connection set-up. <code>preconnect</code> or self-hosting can remove or hide that cost.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a snippet you can paste in the console that prints DNS, connect (TCP + TLS), TTFB and the HTML download time of the current page, rounded to whole ms.',
      hint: 'Get the navigation entry with <code>performance.getEntriesByType(\'navigation\')[0]</code> and subtract pairs of timestamps.',
      solution: [
        "const [n] = performance.getEntriesByType('navigation');",
        'const r = Math.round;',
        'console.table({',
        '  dns: r(n.domainLookupEnd - n.domainLookupStart),',
        '  connect: r(n.connectEnd - n.connectStart),',
        '  ttfb: r(n.responseStart),',
        '  download: r(n.responseEnd - n.responseStart),',
        '});'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'core-web-vitals': {
    quiz: [
      { q: 'Komorebi Travel has LCP 3.1 s, INP 160 ms and CLS 0.31 at p75. Does the page pass Core Web Vitals?',
        o: ['Yes, because INP is good', 'No, because LCP needs improvement and CLS is poor', 'Yes, two of three is enough', 'No, only because INP is too slow'], a: 1,
        why: 'A page passes only when all three are good at p75. LCP (3.1 s) is between 2.5 and 4 s, and CLS (0.31) is over 0.25.' },
      { q: 'Eight visits have LCP 1.3, 1.7, 2.0, 2.4, 2.8, 3.1, 3.6 and 5.2 s. What is the p75 (nearest rank)?',
        o: ['2.8 s', '2.6 s', '3.1 s', '3.6 s'], a: 2,
        why: '75% of 8 is 6, so take the 6th value in sorted order: 3.1 s. Six of the eight visits are at or below it.' },
      { q: 'Which metric replaced First Input Delay (FID) as a Core Web Vital in March 2024?',
        o: ['Interaction to Next Paint (INP)', 'Total Blocking Time (TBT)', 'Time to First Byte (TTFB)', 'First Contentful Paint (FCP)'], a: 0,
        why: 'INP covers the full delay to the next paint for interactions across the visit, not just the input delay of the first one.' },
      { q: 'Why are Core Web Vitals judged at the 75th percentile and not the average?',
        o: ['Averages are harder to compute', 'p75 is always lower, so pages pass more easily', 'Browsers only report p75', 'An average can hide a large group of slow visits; p75 covers most users'], a: 3,
        why: 'p75 means 3 in 4 visits had that experience or better, which includes many slower devices, without being driven by rare extremes.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>rate(metric, value)</code> that returns <code>"good"</code>, <code>"needs-improvement"</code> or <code>"poor"</code> for LCP (ms), INP (ms) and CLS, and a <code>passes(p75)</code> that is true only when all three are good.',
      hint: 'Store the good and poor limits per metric in one object. "Good" is ≤ the first limit, "poor" is above the second.',
      solution: [
        'const LIMITS = { LCP: [2500, 4000], INP: [200, 500], CLS: [0.1, 0.25] };',
        'function rate(m, v) {',
        '  const [good, poor] = LIMITS[m];',
        "  return v <= good ? 'good' : v <= poor ? 'needs-improvement' : 'poor';",
        '}',
        'function passes(p75) {',
        "  return ['LCP', 'INP', 'CLS'].every((m) => rate(m, p75[m]) === 'good');",
        '}',
        'console.log(passes({ LCP: 3100, INP: 160, CLS: 0.31 }));  // false'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'rendering-path': {
    quiz: [
      { q: 'Why does a stylesheet in the <code>&lt;head&gt;</code> delay the first paint?',
        o: ['CSS is downloaded after images', 'The browser will not paint without the CSSOM, so CSS is render-blocking', 'CSS stops the HTML parser like a script', 'Stylesheets are always loaded last'], a: 1,
        why: 'Painting without styles would show unstyled content and then jump. The browser waits for the CSSOM before the first paint.' },
      { q: 'In the lesson, the blocking <code>analytics.js</code> moved DOM ready from 280 ms to 500 ms. What does <code>defer</code> change?',
        o: ['The script is never run', 'The script runs before the HTML is parsed', 'The script downloads in parallel and runs after parsing, in order', 'The script runs as soon as it arrives, in any order'], a: 2,
        why: 'defer keeps the parser running and runs scripts in document order once parsing is done. "As soon as it arrives, in any order" describes async.' },
      { q: 'Which order is right?',
        o: ['DOM + CSSOM → render tree → layout → paint → composite', 'Layout → DOM → paint → CSSOM', 'Paint → layout → render tree', 'CSSOM → paint → DOM → layout'], a: 0,
        why: 'The browser combines DOM and CSSOM into the render tree, computes geometry (layout), fills pixels (paint), then composites layers.' },
      { q: 'Two scripts must run in order: <code>lib.js</code>, then <code>app.js</code> that uses it. Neither must block parsing. What do you use?',
        o: ['async on both', 'No attribute on either', 'async on lib.js, defer on app.js', 'defer on both'], a: 3,
        why: 'defer keeps document order. async scripts can run in any order, so app.js might run before lib.js.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A page head has <code>&lt;script src="/vendor.js"&gt;</code>, <code>&lt;script src="/app.js"&gt;</code> (needs vendor.js) and <code>&lt;script src="/chat-widget.js"&gt;</code> (independent). Rewrite the three tags so none blocks the parser and the order that matters is kept.',
      hint: 'Use one attribute for the pair that depends on each other and another for the independent widget.',
      solution: [
        '<script src="/vendor.js" defer></script>',
        '<script src="/app.js" defer></script>       <!-- runs after vendor.js -->',
        '<script src="/chat-widget.js" async></script> <!-- order does not matter -->'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
