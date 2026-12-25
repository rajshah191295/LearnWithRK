/* Web Performance track: "Check yourself" quizzes and "Try it" tasks for the Advanced (adv) lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cls-shifts': {
    quiz: [
      { q: 'A shift has impact fraction 0.7 and distance fraction 0.2. What is its layout shift score?',
        o: ['0.9', '0.5', '0.14', '0.35'], a: 2,
        why: 'The score is impact × distance: 0.7 × 0.2 = 0.14.' },
      { q: 'Shifts of 0.14 (at 1.2 s) and 0.05 (at 2.0 s) form one window, and 0.03 (at 4.6 s) forms another. What is CLS?',
        o: ['0.19', '0.22', '0.14', '0.03'], a: 0,
        why: 'CLS is the largest session window, not the sum of all shifts: 0.14 + 0.05 = 0.19 beats 0.03.' },
      { q: 'Why did the shift at 4.6 s start a new session window?',
        o: ['Windows always end at 4 s', 'It was more than 1 s after the previous shift', 'It was caused by a font', 'It was smaller than 0.05'], a: 1,
        why: 'A window ends when there is a gap of more than 1 s, or when it reaches 5 s. 4.6 − 2.0 = 2.6 s.' },
      { q: 'A menu opens and pushes content down right after the user taps a button. Does it count toward CLS?',
        o: ['Yes, every shift counts', 'Only on mobile', 'Only if it is larger than 0.1', 'No, shifts within 500 ms of user input are excluded'], a: 3,
        why: 'Those shifts have <code>hadRecentInput</code> set; the user expected the change.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>cls(shifts)</code> that takes <code>[{ t, value }]</code> (time in ms) and returns CLS using session windows: a new window starts after a gap over 1000 ms or when the window would pass 5000 ms. Test with the lesson\'s three shifts.',
      hint: 'Track the window start, the last shift time and the running sum. Keep the maximum sum seen.',
      solution: [
        'function cls(shifts) {',
        '  let sum = 0, worst = 0, first = -Infinity, last = -Infinity;',
        '  for (const s of shifts) {',
        '    if (s.t - last > 1000 || s.t - first > 5000) { sum = 0; first = s.t; }',
        '    sum += s.value; last = s.t;',
        '    worst = Math.max(worst, sum);',
        '  }',
        '  return Math.round(worst * 100) / 100;',
        '}',
        'console.log(cls([{ t: 1200, value: 0.14 }, { t: 2000, value: 0.05 }, { t: 4600, value: 0.03 }]));  // 0.19'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'js-budget': {
    quiz: [
      { q: 'The bundle is 440 KB and the budget is 200 KB. Which change in the lesson removed code completely instead of moving it?',
        o: ['Moving the admin panel to import()', 'Replacing date-lib with Intl.DateTimeFormat', 'Loading the chart when visible', 'Prefetching lazy chunks'], a: 1,
        why: 'Intl is built into the browser, so the 70 KB library is gone. The admin panel and chart still exist, just in lazy chunks.' },
      { q: 'Why does JavaScript cost more than its download size suggests?',
        o: ['It is never compressed', 'It must be downloaded twice', 'It must be parsed, compiled and run on the main thread', 'Browsers cache it for only one minute'], a: 2,
        why: 'Running JavaScript keeps the main thread busy, which delays rendering and input. On slower phones this cost grows a lot.' },
      { q: 'What does a dynamic <code>import(\'./admin.js\')</code> do?',
        o: ['Loads admin.js as a separate chunk only when that line runs', 'Inlines admin.js into the main bundle', 'Deletes unused code from admin.js', 'Runs admin.js in a Web Worker'], a: 0,
        why: 'Bundlers turn dynamic imports into separate chunks that load on demand, which shrinks the initial bundle.' },
      { q: 'What is the main downside of moving a feature into a lazy chunk?',
        o: ['It always makes the page larger', 'It breaks tree shaking', 'It disables caching for that chunk', 'The first use of that feature waits for a download'], a: 3,
        why: 'The cost moves to the moment of use. Prefetching in idle time or on hover hides most of it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>checkBudget(modules, budgetKb)</code>. Each module is <code>{ name, kb, lazy }</code>. Return the initial size (non-lazy modules only), whether it is within budget, and the largest initial module to look at next.',
      hint: 'Filter out lazy modules, sum the rest, and sort them by size.',
      solution: [
        'function checkBudget(modules, budgetKb) {',
        '  const initial = modules.filter((m) => !m.lazy);',
        '  const kb = initial.reduce((s, m) => s + m.kb, 0);',
        '  const biggest = [...initial].sort((a, b) => b.kb - a.kb)[0]?.name;',
        '  return { kb, ok: kb <= budgetKb, biggest };',
        '}',
        'console.log(checkBudget([',
        "  { name: 'framework', kb: 45 }, { name: 'app core', kb: 60 },",
        "  { name: 'chart-lib', kb: 140, lazy: true }, { name: 'polyfills', kb: 5 },",
        '], 200));  // { kb: 110, ok: true, biggest: "app core" }'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'images-fonts': {
    quiz: [
      { q: 'An image is shown 400 CSS px wide on a phone with device pixel ratio 2. srcset offers 480w, 800w, 1200w and 1600w. Which file does the browser need?',
        o: ['480w', '1200w', '1600w', '800w'], a: 3,
        why: '400 × 2 = 800 device pixels, so the 800w file is the smallest one that stays sharp.' },
      { q: 'Which image should NOT get <code>loading="lazy"</code>?',
        o: ['The hero image that is likely the LCP element', 'Product photos far down the page', 'Images in a footer', 'Thumbnails in a closed tab panel'], a: 0,
        why: 'Lazy loading delays the request until layout. For the LCP image that adds load delay.' },
      { q: 'What does <code>unicode-range</code> on an @font-face do?',
        o: ['Converts the font to WOFF2', 'Makes the font load before the HTML', 'The file is downloaded only if the page uses characters in that range', 'Limits the font to Latin text'], a: 2,
        why: 'A large Japanese font can be split into many slices; each page downloads only the slices it needs.' },
      { q: 'Why give images <code>width</code> and <code>height</code> attributes?',
        o: ['They make files smaller', 'The browser can reserve the right space before the image loads, so nothing shifts', 'They are needed for AVIF', 'They turn on lazy loading'], a: 1,
        why: 'With an aspect ratio known up front, layout does not change when the image arrives, which protects CLS.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>pickWidth(cssWidth, dpr, widths)</code> that returns the smallest width in <code>widths</code> that is at least <code>cssWidth × dpr</code>, or the largest one if none is big enough. Try 400 px at DPR 2 and 3.',
      hint: 'Sort the widths, then use <code>find</code>; fall back to the last element.',
      solution: [
        'function pickWidth(cssWidth, dpr, widths) {',
        '  const need = cssWidth * dpr;',
        '  const sorted = [...widths].sort((a, b) => a - b);',
        '  return sorted.find((w) => w >= need) ?? sorted[sorted.length - 1];',
        '}',
        'console.log(pickWidth(400, 2, [480, 800, 1200, 1600]));  // 800',
        'console.log(pickWidth(400, 3, [480, 800, 1200, 1600]));  // 1200'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
