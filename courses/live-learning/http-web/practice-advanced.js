/* HTTP & Web Basics track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons (advanced.js).
 * Numbers match the lesson data. People, companies, domains (*.example) and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tls-handshake': {
    quiz: [
      { q: 'The round-trip time is 40 ms. Ignoring server time, when does the first response arrive on a new HTTPS connection with TLS 1.3?', o: ['40 ms', '80 ms', '120 ms', '160 ms'], a: 2,
        why: 'TCP handshake (1 round trip) + TLS 1.3 handshake (1) + request and response (1) = 3 × 40 ms = 120 ms. TLS 1.2 needed one more round trip: 160 ms.' },
      { q: 'Which check is NOT part of validating the server certificate?', o: ['The name on the certificate matches the site', 'The certificate is within its validity dates', 'The chain ends at a root in the trust store', 'The certificate lists the IP address the browser connected to'], a: 3,
        why: 'Web certificates are bound to host names (in the Subject Alternative Name), not to the IP address of the connection. The other three checks always run.' },
      { q: 'Why should a server accept only safe requests such as GET as 0-RTT early data?', o: ['Early data is sent unencrypted', 'An attacker can replay early data', 'HTTP allows only GET in the first flight', 'Early data skips the certificate check'], a: 1,
        why: 'Early data is encrypted, but nothing in the handshake stops it from being sent again. Replaying a GET is harmless; replaying a payment POST is not.' },
      { q: 'shop.example sends <code>Strict-Transport-Security: max-age=31536000</code>. What changes?', o: ['For 365 days the browser uses only HTTPS for that host, even if a link says http://', 'The certificate becomes valid for one year', 'Pages are cached for a year', 'The session key is kept for a year'], a: 0,
        why: 'HSTS is a browser rule: for max-age seconds (31,536,000 s = 365 days) it rewrites http:// to https:// before sending, which stops SSL-stripping attacks.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Customers say <code>https://pay.kite.example</code> fails on some older phones but works on laptops. From the command line, find the TLS version, the certificate chain the server actually sends, and the certificate’s expiry date.',
      hint: '<code>openssl s_client</code> with <code>-servername</code> and <code>-showcerts</code> lists every certificate the server sends. Pipe the first one to <code>openssl x509 -noout -dates</code>. Count the certificates: is the intermediate there?',
      solution: [
        '# 1. protocol, cipher and the chain the server sends',
        'openssl s_client -connect pay.kite.example:443 \\',
        '  -servername pay.kite.example -showcerts </dev/null',
        '# 2. subject, issuer and dates of the server certificate',
        'openssl s_client -connect pay.kite.example:443 \\',
        '  -servername pay.kite.example </dev/null 2>/dev/null \\',
        '  | openssl x509 -noout -subject -issuer -dates',
        '# 3. what curl negotiates',
        'curl -sv -o /dev/null https://pay.kite.example 2>&1 \\',
        '  | grep -E "SSL connection|ALPN|expire"',
        '# Only one certificate in step 1? The intermediate is missing:',
        '# some clients fetch it themselves, many phones do not.',
        '# Fix: configure the server with the full chain file.'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'http2-http3': {
    quiz: [
      { q: 'A page loads 8 small files, the round trip is 50 ms and setup takes 2 round trips. How long does HTTP/1.1 on one connection take?', o: ['150 ms', '200 ms', '400 ms', '500 ms'], a: 3,
        why: '2 round trips of setup + 8 requests one after another = 10 round trips × 50 ms = 500 ms. With HTTP/2 all 8 go out at once: 3 round trips, 150 ms.' },
      { q: 'What does HTTP/2 still suffer from when a single packet is lost?', o: ['Each request needs a new connection', 'TCP head-of-line blocking: every stream waits for the resend', 'Headers are sent uncompressed', 'Only one request can be in flight'], a: 1,
        why: 'HTTP/2 multiplexes streams on one TCP connection, and TCP delivers bytes strictly in order. In the lesson one loss pushed all 8 files from 150 ms to 200 ms.' },
      { q: 'Why can HTTP/3 start sending requests sooner than HTTP/2 on a new connection?', o: ['It skips encryption', 'It uses bigger packets', 'QUIC does the transport and TLS 1.3 handshakes together in one round trip', 'It caches every response'], a: 2,
        why: 'TCP + TLS 1.3 cost 2 round trips before the first request; QUIC combines them into 1. HTTP/3 is always encrypted.' },
      { q: 'How does a browser learn that a site supports HTTP/3?', o: ['From an Alt-Svc header (or a DNS HTTPS record) on an earlier response', 'From the status code', 'From the Content-Type header', 'It always tries UDP first'], a: 0,
        why: 'The server advertises <code>alt-svc: h3=":443"</code>; the browser tries QUIC next time and falls back to TCP if UDP is blocked. ALPN only chooses between versions inside a TLS-over-TCP handshake.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team says <code>img.hanami.example</code> “supports HTTP/3”. Prove it from the command line: which versions does the server speak, does it advertise h3, and how long does each version take to the first byte?',
      hint: 'Use <code>--http1.1</code>, <code>--http2</code> and <code>--http3</code>, print <code>%{http_version}</code> and <code>%{time_starttransfer}</code> with <code>-w</code>, and look for the <code>alt-svc</code> header. Check <code>curl -V</code> lists HTTP3 first.',
      solution: [
        'curl -V | grep -o HTTP3          # does this curl speak h3?',
        'curl -sI https://img.hanami.example/ | grep -i alt-svc',
        'for v in --http1.1 --http2 --http3; do',
        '  curl -so /dev/null $v https://img.hanami.example/ \\',
        '    -w "$v -> HTTP/%{http_version} ttfb %{time_starttransfer}s\\n"',
        'done',
        '# expected: alt-svc: h3=":443"; ma=86400',
        '# and three lines with http_version 1.1, 2 and 3'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'cdn-edge': {
    quiz: [
      { q: 'An edge hit takes 26 ms and a miss 314 ms. With 950 hits and 50 misses out of 1,000 requests, what is the average?', o: ['26 ms', '40.4 ms', '170 ms', '314 ms'], a: 1,
        why: '(950 × 26 + 50 × 314) ÷ 1,000 = (24,700 + 15,700) ÷ 1,000 = 40.4 ms. The few misses still add more than a third of the average.' },
      { q: 'A response has <code>Cache-Control: max-age=60, s-maxage=600</code>. How long may the CDN serve it without asking the origin?', o: ['60 s', '600 s', '660 s', 'Not at all: s-maxage is for browsers'], a: 1,
        why: 's-maxage applies only to shared caches such as CDNs and overrides max-age there. Browsers (private caches) use max-age=60.' },
      { q: 'After a newsletter, the hit ratio of <code>/sale</code> drops sharply. Links look like <code>/sale?utm_source=mail&amp;utm_id=…</code>. What is the likely cause?', o: ['The origin is down', 'TLS certificates expired', 'Each tracking query string makes a new cache key, so most requests miss', 'The CDN ignores query strings'], a: 2,
        why: 'By default the query string is part of the cache key. Remove tracking parameters from the key (most CDNs can), so all variants share one cached copy.' },
      { q: 'What does an origin shield change?', o: ['It encrypts traffic between users and the edge', 'Misses from many PoPs go through one mid-tier cache, so the origin gets one request per object', 'It blocks bots', 'It makes every request a hit'], a: 1,
        why: 'Without a shield, a new object missed by 40 PoPs reaches the origin 40 times; with a shield, once. Hit ratio at the edge does not change.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hanami Games’ new home page feels slow in Osaka. Check from the command line whether <code>https://www.hanami.example/</code> is cached at the edge: request it twice and compare <code>age</code>, <code>x-cache</code> (vendor-specific), <code>cache-control</code> and the time to first byte.',
      hint: 'Use <code>curl -sI</code> to see headers and <code>curl -so /dev/null -w</code> with <code>%{time_starttransfer}</code> for timing. A second request that still shows <code>age: 0</code> and MISS means it is not being stored. Then read <code>cache-control</code> and any <code>set-cookie</code>.',
      solution: [
        'URL=https://www.hanami.example/',
        'for i in 1 2; do',
        '  curl -sI "$URL" | grep -iE "^(age|x-cache|cache-control|set-cookie|vary):"',
        '  curl -so /dev/null -w "ttfb %{time_starttransfer}s\\n" "$URL"',
        'done',
        '# MISS twice + "cache-control: private" or set-cookie',
        '#   -> the edge may not store it: fix the headers',
        '# HIT with a growing age -> cached; look elsewhere'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'critical-path': {
    quiz: [
      { q: 'Why does a plain <code>&lt;script src="app.js"&gt;</code> in the head delay the first paint?', o: ['Scripts are downloaded after images', 'The parser stops until the script has downloaded and run, so the body is not parsed', 'JavaScript files are always large', 'Browsers paint only after every script on the page has run'], a: 1,
        why: 'A classic script may change the document, so HTML parsing waits for it. In the lesson the parser was blocked from 140 to 560 ms and FCP was 620 ms.' },
      { q: 'What is the difference between <code>defer</code> and <code>async</code>?', o: ['defer runs after parsing, in order; async runs as soon as it downloads, in any order', 'async waits for images; defer does not', 'They are the same', 'defer downloads later than async'], a: 0,
        why: 'Both download in parallel without blocking the parser. Use defer for app code that needs the DOM or a fixed order; async for independent scripts such as analytics.' },
      { q: 'The hero image is inserted by JavaScript. Why does it start downloading so late?', o: ['Images always load last', 'CSS blocks images', 'The preload scanner cannot see an image that only JavaScript creates', 'HTTP/2 puts images at low priority'], a: 2,
        why: 'The preload scanner reads URLs in the HTML. An image created by script is unknown until the script runs (560 ms in the lesson). A preload link or a plain &lt;img&gt; in the HTML fixes that.' },
      { q: 'After the two fixes, FCP went 620 → 480 ms and LCP 1,110 → 680 ms. What gave the LCP gain?', o: ['defer alone', 'Inlining CSS', 'A smaller HTML file', 'Preloading the hero with high fetch priority'], a: 3,
        why: 'defer moved FCP to 480 ms but the hero still started at 560 ms (LCP 1,110 ms). Preloading started it at 130 ms, so it was ready when app.js inserted it: LCP 680 ms.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A product page has this head: <code>&lt;link rel="stylesheet" href="all.css"&gt;</code>, <code>&lt;script src="vendor.js"&gt;</code>, <code>&lt;script src="analytics.js"&gt;</code>, <code>&lt;script src="app.js"&gt;</code> (app.js needs vendor.js), and the main photo is a CSS background. Rewrite the head to shorten the critical path and get the LCP image started early.',
      hint: 'Which scripts depend on each other (defer keeps order), which is independent (async)? A CSS background image is found only after the CSS is parsed — move the image into the HTML or preload it with high priority.',
      solution: [
        '<head>',
        '  <link rel="preload" as="image" href="photo.jpg"',
        '        fetchpriority="high">',
        '  <link rel="stylesheet" href="all.css">',
        '  <script defer src="vendor.js"></script>',
        '  <script defer src="app.js"></script>',
        '  <script async src="analytics.js"></script>',
        '</head>',
        '<body>',
        '  <img src="photo.jpg" alt="Product photo"',
        '       width="800" height="600" fetchpriority="high">',
        '# defer keeps vendor.js before app.js; analytics is',
        '# independent, so async. The photo is now in the HTML.'
      ].join('\n'),
      lang: 'shell'
    }
  }
});
