/* HTTP & Web Basics track: "Check yourself" quiz and "Try it" task for the Real world lessons (realworld.js).
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples; numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'debug-devtools-curl': {
    quiz: [
      { q: 'curl -w reports: name lookup 0.012, connect 0.038, TLS 0.095, first byte 2.310, total 2.350 s. Where is most of the time spent?', o: ['DNS lookup', 'The TLS handshake', 'Waiting for the server’s first byte', 'Downloading the body'], a: 2,
        why: 'The timers are counted from the start. The wait between TLS done (0.095 s) and first byte (2.310 s) is 2,215 ms, about 94% of the total: the server is slow, not the network.' },
      { q: 'What should you do before pasting a “Copy as cURL” command into a shared ticket?', o: ['Remove cookies and tokens from it', 'Add -v so others see more', 'Nothing: it is only a URL', 'Change GET to HEAD'], a: 0,
        why: 'The copied command contains every header the browser sent, including the session cookie. Anyone with it could act as that user until the session ends.' },
      { q: 'Two of five identical requests return 504 at exactly 3.00 s. What is the most likely cause?', o: ['The client’s DNS is broken', 'A proxy or load balancer timed out waiting for a slow backend', 'The request body is too large', 'The browser cache is stale'], a: 1,
        why: '504 Gateway Timeout comes from a proxy in the chain. Failing at the same round number (3.00 s) points to a timeout setting, triggered when the slow dependency is slower than usual.' },
      { q: 'What does the response header “server-timing: carrier;dur=2180” tell you?', o: ['The client waited 2,180 ms for DNS', 'The CDN cached the page for 2,180 s', 'The carrier API returned status 2180', 'The server spent 2,180 ms in a step it calls “carrier”'], a: 3,
        why: 'Server-Timing lets the server report named phases and their durations. DevTools shows them in the Timing tab, so you see inside the server without logging in to it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A user says the product page at <code>https://tsubame.example/p/77</code> is “sometimes slow”. Write the curl commands to (1) see only the status and headers, (2) print DNS, connect, TLS, first-byte and total times, and (3) run the timing ten times to spot the slow runs.',
      hint: 'Use -I for headers, -o /dev/null -s to hide the body, and -w with %{time_namelookup}, %{time_connect}, %{time_appconnect}, %{time_starttransfer} and %{time_total}. A for loop repeats it.',
      solution: [
        'U=https://tsubame.example/p/77',
        'curl -sI "$U"',
        'F=\'dns %{time_namelookup} conn %{time_connect}\'',
        'F="$F"\' tls %{time_appconnect}\'',
        'F="$F"\' ttfb %{time_starttransfer} total %{time_total}\\n\'',
        'curl -so /dev/null -w "$F" "$U"',
        'for i in $(seq 10); do',
        '  curl -so /dev/null -w \'%{http_code} %{time_total}\\n\' "$U"',
        'done'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'cors-incident': {
    quiz: [
      { q: 'The page moved from app.hoshi.example/api to api.hoshi.example. Why did CORS suddenly matter?', o: ['HTTPS was turned off', 'The API is now a different origin from the page', 'The API changed from POST to GET', 'Cookies are not allowed on subdomains'], a: 1,
        why: 'An origin is scheme + host + port. A different host makes every call from the page cross-origin, so the browser now asks the server for permission.' },
      { q: 'Why did the preflight get 401?', o: ['The browser sent a wrong password', 'The token had expired', 'Preflights never carry cookies, and auth ran before CORS', 'OPTIONS is not a valid HTTP method'], a: 2,
        why: 'The browser sends the OPTIONS preflight without credentials. If the auth layer runs first, it rejects it. Answer OPTIONS before auth; the real request still gets authenticated.' },
      { q: 'Why did “Access-Control-Allow-Origin: *” with Allow-Credentials: true not fix it?', o: ['With credentials, browsers require the exact origin, not *', 'The * must be in quotes', 'It needs a restart of the browser', 'The * only works for GET'], a: 0,
        why: 'For credentialed requests the browser rejects the wildcard. The server must echo the exact allowed origin and add Vary: Origin.' },
      { q: 'Health checks stayed green for the whole incident. Which alert would have caught it at 10:04 or earlier?', o: ['CPU above 80%', 'Disk space below 10%', 'API 5xx rate above 1%', 'Bookings per minute far below normal'], a: 3,
        why: 'The API never failed on its own; only browsers blocked the calls. A business metric such as bookings per minute shows the impact whatever the cause.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Before the next deploy, write a curl smoke test that sends the same preflight a browser would for a JSON POST from <code>https://app.hoshi.example</code> to <code>https://api.hoshi.example/bookings</code>, and fails unless the answer allows that exact origin with credentials.',
      hint: 'Use -X OPTIONS with the Origin, Access-Control-Request-Method and Access-Control-Request-Headers headers, print the response headers with -si, then grep for the exact allow-origin value and allow-credentials: true.',
      solution: [
        'O=https://app.hoshi.example',
        'R=$(curl -si -X OPTIONS https://api.hoshi.example/bookings \\',
        '  -H "origin: $O" \\',
        '  -H \'access-control-request-method: POST\' \\',
        '  -H \'access-control-request-headers: content-type\')',
        'echo "$R" | grep -qi "^access-control-allow-origin: $O" &&',
        'echo "$R" | grep -qi \'^access-control-allow-credentials: true\' &&',
        'echo "preflight ok" || { echo "preflight FAILED"; exit 1; }'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'stale-cache-incident': {
    quiz: [
      { q: 'A response has “cache-control: public, max-age=86400” and “age: 5400”. How much longer may a browser use this copy without asking?', o: ['86,400 s (24 h)', '81,000 s (22.5 h)', '5,400 s (1.5 h)', '0 s: it must revalidate now'], a: 1,
        why: 'The browser counts the copy’s age from when the CDN got it. Freshness left = max-age − Age = 86,400 − 5,400 = 81,000 s.' },
      { q: 'After the CDN purge at 19:10, why did some customers still see ¥980?', o: ['The purge failed', 'The origin still had the typo', 'DNS was cached', 'Their browsers had their own fresh copy, which a CDN purge cannot remove'], a: 3,
        why: 'A purge clears the edge only. Browser copies stay fresh until max-age minus Age runs out, which is why long max-age on HTML is risky.' },
      { q: 'Which rule fits the HTML of a page that may change at any time?', o: ['max-age=0, s-maxage=60 with an ETag', 'max-age=31536000, immutable', 'public, max-age=86400', 'no rule at all, so caches guess'], a: 0,
        why: 'Browsers revalidate every time (a cheap 304 when nothing changed) and the CDN keeps it for at most 60 s. Without any rule, caches may apply heuristic freshness.' },
      { q: 'Why is “max-age=31536000, immutable” safe for /assets/app.3f9c2b.js?', o: ['Because JavaScript never changes', 'Because CDNs ignore it for scripts', 'The hash in the name changes with the content, so a new build uses a new URL', 'Because browsers always revalidate scripts'], a: 2,
        why: 'A fingerprinted name is tied to the file’s content. Old URLs can stay cached forever; the new HTML simply points to new ones.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a small shell check for <code>https://midori.example/sale</code> that prints Cache-Control, Age and the CDN hit header, and warns if the HTML has an Age above 120 seconds.',
      hint: 'curl -sI prints only the headers. grep -i picks the lines you need; for the number, cut the value after the colon and strip the carriage return with tr -d.',
      solution: [
        'U=https://midori.example/sale',
        'H=$(curl -sI "$U")',
        'echo "$H" | grep -iE \'^(cache-control|age|x-cache):\'',
        'AGE=$(echo "$H" | grep -i \'^age:\' | cut -d\' \' -f2 | tr -d \'\\r\')',
        'if [ "${AGE:-0}" -gt 120 ]; then',
        '  echo "WARN: HTML is $AGE s old at the edge"',
        'fi'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'perf-budget': {
    quiz: [
      { q: 'Which are the Core Web Vitals “good” thresholds?', o: ['LCP ≤ 4 s, INP ≤ 500 ms, CLS ≤ 0.25', 'LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1', 'LCP ≤ 1 s, INP ≤ 100 ms, CLS = 0', 'LCP ≤ 2.5 s, INP ≤ 100 ms, CLS ≤ 0.5'], a: 1,
        why: 'Good is LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1, judged at the 75th percentile of real page loads. 4 s, 500 ms and 0.25 are the edges of “poor”.' },
      { q: 'Hanabi’s page weighed 2,102 KB against a 1,000 KB budget. Images were 1,240 KB. What should the team fix first?', o: ['The 72 KB of CSS', 'The fonts', 'The HTML', 'The images'], a: 3,
        why: 'Start with the biggest offender. Right-sized, modern-format images and lazy loading took 1,240 KB down to 420 KB, more than all other fixes together.' },
      { q: 'Images on the page have no width and height, and a banner loads late. Which metric suffers most?', o: ['CLS', 'INP', 'TTFB', 'DNS time'], a: 0,
        why: 'Content that appears without reserved space pushes the page down: that is layout shift. Width/height attributes or reserved space fix it.' },
      { q: 'Why add a budget check to CI?', o: ['To make builds faster', 'To replace field data', 'So a change that breaks a limit is stopped before release', 'Because browsers require it'], a: 2,
        why: 'Without a check, each small addition slips through and the page slowly grows. In the lesson the chat widget (JS 360 KB > 300 KB) was caught in the pull request.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a CI shell step that adds up the gzipped size of <code>dist/*.js.gz</code> and <code>dist/*.css.gz</code>, prints both in KB, and fails if JavaScript is over 300 KB or CSS is over 60 KB.',
      hint: 'cat the files into wc -c to get bytes, divide by 1024 with $(( )), and exit 1 when a test with -gt is true.',
      solution: [
        'js=$(( $(cat dist/*.js.gz | wc -c) / 1024 ))',
        'css=$(( $(cat dist/*.css.gz | wc -c) / 1024 ))',
        'echo "JS $js KB (budget 300) · CSS $css KB (budget 60)"',
        'fail=0',
        '[ "$js" -gt 300 ] && { echo "JS over budget"; fail=1; }',
        '[ "$css" -gt 60 ] && { echo "CSS over budget"; fail=1; }',
        'exit $fail'
      ].join('\n'),
      lang: 'shell'
    }
  }
});
