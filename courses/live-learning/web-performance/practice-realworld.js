/* Web Performance track: "Check yourself" quizzes and "Try it" tasks for the Real world (pro) lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rum-pipeline': {
    quiz: [
      { q: 'The lab shows LCP 1.4 s, but mobile field p75 is 3.4 s. What is the most likely reason?',
        o: ['The lab test is broken', 'Real users have slower phones and networks than the lab machine', 'Field data is always wrong', 'LCP is measured differently on Android'], a: 1,
        why: 'The lab runs on one fast device and network. Field data covers the real mix of devices, networks and content.' },
      { q: 'Why send metrics with <code>navigator.sendBeacon</code>?',
        o: ['It is faster than any other request', 'It encrypts the data', 'The browser still sends it while the page is being closed', 'It avoids CORS rules'], a: 2,
        why: 'INP and CLS are often final only when the user leaves. A beacon survives the page being hidden or closed.' },
      { q: 'Twelve mobile LCP values are sorted; the 9th is 3.4 s. Why is that the p75?',
        o: ['75% of 12 is 9, so the 9th value is the nearest-rank p75', 'It is the median', 'It is the average of all twelve', 'The 9th value is always the p75'], a: 0,
        why: 'Nearest rank: ceil(0.75 × 12) = 9. Nine of twelve visits were at or below 3.4 s.' },
      { q: 'You ship a fix today. When will public CrUX data fully reflect it?',
        o: ['Immediately', 'After one hour', 'Never; CrUX only covers desktop', 'Gradually over about four weeks, because it is a 28-day window'], a: 3,
        why: 'CrUX averages the last 28 days. Your own RUM can confirm the fix the next day.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have beacons <code>[{ name, value, device, page }]</code>. Write <code>p75By(beacons, metric, key)</code> that returns the nearest-rank p75 of one metric for each value of <code>key</code> (e.g. device or page).',
      hint: 'Group values into an object of arrays, then sort each array and take index <code>Math.ceil(0.75 * n) - 1</code>.',
      solution: [
        'function p75By(beacons, metric, key) {',
        '  const groups = {};',
        '  for (const b of beacons) {',
        '    if (b.name !== metric) continue;',
        '    (groups[b[key]] ||= []).push(b.value);',
        '  }',
        '  const out = {};',
        '  for (const [k, v] of Object.entries(groups)) {',
        '    v.sort((a, b) => a - b);',
        '    out[k] = v[Math.ceil(0.75 * v.length) - 1];',
        '  }',
        '  return out;',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'perf-budget-ci': {
    quiz: [
      { q: 'The script budget is 204800 bytes. How many KB is that?',
        o: ['204.8 KB', '200 KB', '2048 KB', '20 KB'], a: 1,
        why: '204800 ÷ 1024 = 200 KB.' },
      { q: 'Why does Lighthouse CI run each URL 3 times?',
        o: ['To test three browsers', 'To warm the CDN', 'Lab results vary between runs, so the median is more stable', 'Lighthouse needs three runs to compute LCP'], a: 2,
        why: 'CPU load, network and timing noise change results a little each run. A median of several runs reduces false failures.' },
      { q: 'Why does the CI check TBT instead of INP?',
        o: ['A scripted page load has no real user interactions, so INP cannot be measured there', 'INP is not a Core Web Vital', 'TBT and INP are the same metric', 'INP only works on desktop'], a: 0,
        why: 'TBT measures main-thread blocking during load in the lab. INP is watched in real-user data.' },
      { q: 'PR #412 brings the date picker (94 KB) into the initial bundle of 168 KB. What fixed it without removing the feature?',
        o: ['Raising the budget to 300 KB', 'Turning off the check for this PR', 'Minifying the HTML', 'Importing the picker when the date field first gets focus'], a: 3,
        why: 'The picker moved to a lazy chunk, so initial script is back to 168 KB and the feature still works.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>checkRun(results, budget)</code>. <code>results</code> is a list of runs like <code>{ lcp, tbt, cls, scriptKb }</code>. Take the median of each metric across runs, compare with <code>budget</code>, and return a list of failures such as <code>"tbt 310 > 200"</code>.',
      hint: 'Write a small <code>median(list)</code> first. Loop over the keys of <code>budget</code>.',
      solution: [
        'const median = (l) => { const s = [...l].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };',
        'function checkRun(results, budget) {',
        '  const fails = [];',
        '  for (const [key, limit] of Object.entries(budget)) {',
        '    const m = median(results.map((r) => r[key]));',
        '    if (m > limit) fails.push(`${key} ${m} > ${limit}`);',
        '  }',
        '  return fails;',
        '}',
        'console.log(checkRun([{ tbt: 290 }, { tbt: 310 }, { tbt: 340 }], { tbt: 200 }));  // ["tbt 310 > 200"]'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'sale-day-incident': {
    quiz: [
      { q: 'At the peak, 5000 requests per second arrive and the hit ratio is 38%. How many reach the origin?',
        o: ['1900 req/s', '5000 req/s', '3100 req/s', '380 req/s'], a: 2,
        why: '62% are misses: 5000 × 0.62 = 3100 requests per second go to the origin.' },
      { q: 'Why did the campaign email break caching?',
        o: ['Each link had a unique uid, and the cache key included the full query string', 'The email was too large', 'The CDN was switched off at midnight', 'The HTML had a content hash'], a: 0,
        why: 'Different query strings mean different cache keys, so almost every visitor was a miss.' },
      { q: 'What does <code>stale-while-revalidate=300</code> allow?',
        o: ['Caching for 300 days', 'Serving a stale copy for up to 300 s while a fresh one is fetched in the background', 'Blocking requests for 300 s', 'Retrying failed requests 300 times'], a: 1,
        why: 'Users get a fast response from the stale copy, and only one background request refreshes it.' },
      { q: 'Which postmortem action would have caught this problem before the sale?',
        o: ['Blaming the marketing team', 'Removing the CDN', 'Buying a bigger origin server only', 'Load-testing with the real campaign URLs, including their parameters'], a: 3,
        why: 'A test with one clean URL hits the cache every time. Real campaign links show the cache key problem.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>cacheKey(href)</code> that removes <code>utm_*</code> parameters and <code>uid</code> from a URL and sorts the remaining parameters, so equal pages share one key.',
      hint: 'Use <code>new URL(href)</code>, collect the keys to delete first, then sort <code>url.searchParams</code>.',
      solution: [
        'function cacheKey(href) {',
        '  const url = new URL(href);',
        "  const drop = [...url.searchParams.keys()].filter((k) => k.startsWith('utm_') || k === 'uid');",
        '  drop.forEach((k) => url.searchParams.delete(k));',
        '  url.searchParams.sort();',
        '  return url.pathname + url.search;',
        '}',
        "console.log(cacheKey('https://shop.example/sale?utm_campaign=hatsuuri&uid=8812&page=2'));  // /sale?page=2"
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
