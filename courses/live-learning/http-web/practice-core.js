/* HTTP & Web Basics track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js).
 * Numbers match the lessons' data. People, companies and figures are fictional examples; domains use .example. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'url-anatomy': {
    quiz: [
      { q: 'In https://books.sakura.example:8443/search?q=kanji&page=2#reviews, which part does the server never receive?', o: ['The query ?q=kanji&page=2', 'The port :8443', 'The path /search', 'The fragment #reviews'], a: 3,
        why: 'The fragment is handled by the browser only (scroll to id="reviews"). The path and query go in the request line, and the host and port in the Host header.' },
      { q: 'A URL starts with https:// and has no port written. Which port does the browser connect to?', o: ['443', '80', '8080', '8443'], a: 0,
        why: 'Each scheme has a default port: 443 for https and 80 for http. You only write a port when it differs, like :8443.' },
      { q: 'Which pair of URLs has the same origin?', o: ['http://books.sakura.example and https://books.sakura.example', 'https://books.sakura.example/a and https://books.sakura.example/b?x=1', 'https://books.sakura.example and https://shop.sakura.example', 'https://books.sakura.example and https://books.sakura.example:8443'], a: 1,
        why: 'The origin is scheme + host + port. Path and query do not count, so /a and /b?x=1 share an origin. A different scheme, subdomain or port makes a different origin.' },
      { q: 'A search box sends the word 日本 in the query. What appears in the request?', o: ['q=日本 exactly as typed', 'q=%E6%97%A5%E6%9C%AC', 'q=nihon', 'Nothing: non-ASCII is not allowed'], a: 1,
        why: 'Characters outside the allowed ASCII set are sent as their UTF-8 bytes in %XX form. 日 and 本 are 3 bytes each, so 6 %XX groups.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A support ticket says a link “opens the wrong page”: <code>https://books.sakura.example/search?q=rock&roll&page=2</code>. Split it into its parts, explain what the server actually receives as the query, and write the corrected link.',
      hint: 'Count the key=value pairs the server sees after splitting on &. What does the & inside “rock&roll” do? Which character must be percent-encoded?',
      solution: [
        '# parts: https:// | books.sakura.example | /search',
        '#        | ?q=rock&roll&page=2',
        '# the server reads 3 pairs: q=rock, roll (no value), page=2',
        '# the & in "rock&roll" must be encoded as %26:',
        "$ curl -sG 'https://books.sakura.example/search' \\",
        "    --data-urlencode 'q=rock&roll' -d page=2 -v",
        '> GET /search?q=rock%26roll&page=2 HTTP/2'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'dns-lookup': {
    quiz: [
      { q: 'In the lesson, the resolver asked the root, then the .example TLD servers, then the authoritative server. What did the root server send back?', o: ['The IP address 203.0.113.42', 'A referral to the .example TLD servers', 'An error, because it did not know the name', 'The TTL only'], a: 1,
        why: 'Root servers do not hold the record. They answer with a referral: “ask the name servers for .example”. Each level points one step closer to the answer.' },
      { q: 'The first lookup took 83 ms. Why did a second user of the same resolver get the answer in 8 ms?', o: ['The authoritative server answered faster the second time', 'The browser preloaded it', 'The resolver had cached the answer for its TTL of 300 s, so it skipped root, TLD and authoritative servers', 'DNS uses a faster protocol the second time'], a: 2,
        why: 'Only the trip to the resolver (8 ms) is left when the resolver has a cached answer. The cache lasts as long as the record’s TTL.' },
      { q: 'You will move books.sakura.example to a new server next week. Its A record has a TTL of 86,400 s (1 day). What should you do first?', o: ['Nothing; DNS changes are instant', 'Delete the record, then add the new one', 'Change the record to a CNAME', 'Lower the TTL now (e.g. to 300 s), so caches expire quickly when you switch'], a: 3,
        why: 'Caches keep the old answer for up to the TTL. Lowering it at least one old-TTL before the move means the switch spreads in minutes, not a day.' },
      { q: 'Which record type tells the world where to deliver email for sakura.example?', o: ['MX', 'A', 'CNAME', 'TXT'], a: 0,
        why: 'MX records name the mail servers (with a priority). TXT is often used next to them for email rules such as SPF, but delivery comes from MX.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Users in one office say books.sakura.example “is down”, while it works from home. Write the commands you would run to tell a DNS problem from a server problem.',
      hint: 'Compare answers from different resolvers, check the TTL, and try reaching the server by IP while still sending the right name.',
      solution: [
        '# 1. what does the office resolver say?',
        '$ dig books.sakura.example',
        '# 2. ask a different resolver and the source',
        '$ dig @192.0.2.53 books.sakura.example',
        '$ dig @ns1.sakura.example books.sakura.example',
        '# 3. answers differ? an old cached record:',
        '#    note the TTL; it expires by itself',
        '# 4. same answer? test the server directly',
        '$ curl -sI --resolve \\',
        '    books.sakura.example:443:203.0.113.42 \\',
        '    https://books.sakura.example/'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'http-messages': {
    quiz: [
      { q: 'What marks the end of the headers in an HTTP/1.1 message?', o: ['A Content-Length header', 'An empty line', 'The word END', 'The closing brace of the JSON body'], a: 1,
        why: 'Headers end at the first empty line. Anything after it is the body, whose length comes from Content-Length (or chunked encoding).' },
      { q: 'One server at 203.0.113.42 hosts books.sakura.example and shop.sakura.example. How does it know which site a request is for?', o: ['From the IP address', 'From the User-Agent header', 'From the Host header', 'From the path'], a: 2,
        why: 'Both names point to the same IP, so the address cannot tell them apart. The Host header (and SNI during TLS) carries the name.' },
      { q: 'The body was {"id":42,"title":"Kanji Atlas","price":1800}. What does Content-Length: 44 count?', o: ['Characters in the title', 'Header lines', 'Milliseconds to send it', 'Bytes in the body'], a: 3,
        why: 'Content-Length is the body size in bytes. This JSON is ASCII, so 44 characters are 44 bytes; non-ASCII text such as 日本 uses 3 bytes per character in UTF-8.' },
      { q: 'A client sends Accept: application/json, but gets an HTML error page. Which response header confirms what it really got?', o: ['Content-Type', 'Accept', 'Host', 'Date'], a: 0,
        why: 'Accept is only the client’s wish. Content-Type says what the body actually is, so check it before parsing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An API call from a script fails with “unexpected token &lt;”. Use curl to see the full request and response for <code>https://books.sakura.example/api/books/42</code> and decide what went wrong.',
      hint: '“Unexpected token &lt;” usually means HTML arrived where JSON was expected. Look at the status line and Content-Type, not just the body.',
      solution: [
        '$ curl -sv --http1.1 \\',
        "    -H 'Accept: application/json' \\",
        '    https://books.sakura.example/api/books/42 \\',
        '    -o body.txt',
        '# read the < lines: e.g.',
        '< HTTP/1.1 302 Found',
        '< Location: /login',
        '< Content-Type: text/html',
        '# not JSON: a login redirect. Send the',
        '# auth header (or follow it with -L to see)'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'methods-status': {
    quiz: [
      { q: 'Today’s log had 10 requests: 4 in 2xx, 2 in 3xx, 3 in 4xx and 1 in 5xx. Which group points to a problem on the server side?', o: ['The 4xx group', 'The 3xx group', 'The 5xx group', 'None of them'], a: 2,
        why: '5xx codes mean the server (or a gateway) failed. 4xx means the request was wrong; 3xx are redirects, which are normal.' },
      { q: 'A POST /orders times out. Why is retrying it automatically risky?', o: ['POST is not idempotent: the first request may have worked, so a retry can create a second order', 'POST requests cannot be retried by HTTP', 'The server will answer 405', 'POST bodies are lost after a timeout'], a: 0,
        why: 'A timeout does not mean the server did nothing. Unlike PUT or DELETE, repeating a POST can repeat the effect, unless the API supports an idempotency key.' },
      { q: 'A user is logged in but opens /admin without the admin role. Which status fits best?', o: ['401 Unauthorized', '403 Forbidden', '404 Not Found', '500 Internal Server Error'], a: 1,
        why: '401 means “we do not know who you are”. Here the server knows the user, and the answer is no: 403. (Some sites answer 404 to hide that the page exists.)' },
      { q: 'Which methods are idempotent?', o: ['POST and PATCH', 'Only GET', 'GET, HEAD, PUT and DELETE', 'All methods'], a: 2,
        why: 'Safe methods (GET, HEAD, OPTIONS) are idempotent, and so are PUT and DELETE: repeating them leaves the same end state. POST and PATCH are not, in general.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You run a status check on four endpoints of <code>https://books.sakura.example/api</code>. Print only the method, path and status code for each, then say which ones need someone to act.',
      hint: '<code>curl -s -o /dev/null -w "%{http_code}"</code> prints just the code. 4xx usually means fix the client or the call; 5xx means look at the server.',
      solution: [
        'API=https://books.sakura.example/api',
        'for p in /books /books/99 /admin /orders; do',
        '  c=$(curl -s -o /dev/null -w "%{http_code}" "$API$p")',
        '  echo "GET $p $c"',
        'done',
        '# GET /books 200     fine',
        '# GET /books/99 404  wrong id: fix the link',
        '# GET /admin 401     needs a login token',
        '# GET /orders 503    server side: page on-call'
      ].join('\n'),
      lang: 'shell'
    }
  }
});
