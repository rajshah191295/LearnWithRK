/* HTTP & Web Basics track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js).
 * Numbers match the lessons. People, companies and figures are fictional examples; domains use .example. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cookies-sessions': {
    quiz: [
      { q: 'After login the server sends <code>Set-Cookie: sid=a3f9c2</code>. What does the browser do on the next request to the same site?', o: ['Nothing, unless page code copies the cookie into a header', 'It adds <code>Cookie: sid=a3f9c2</code> automatically', 'It sends the user name and password again', 'It puts the id in the URL'], a: 1,
        why: 'The cookie jar sends matching cookies by itself on every request to that site. No page code is involved, which is also why HttpOnly cookies still work.' },
      { q: 'Where should Mika’s cart (2 books, ¥3,200) live in a session-based login?', o: ['In the cookie, as readable text', 'In localStorage', 'On the server, in the session store, found by the id', 'In the Referer header'], a: 2,
        why: 'The cookie carries only a random key. Data the server must trust (user, cart, role) stays on the server, where the user cannot edit it.' },
      { q: 'Which attribute stops a script injected by an XSS bug from reading the session cookie?', o: ['Secure', 'SameSite=Lax', 'Max-Age=3600', 'HttpOnly'], a: 3,
        why: 'HttpOnly hides the cookie from <code>document.cookie</code>. Secure only limits it to HTTPS; SameSite limits cross-site sending.' },
      { q: 'What is the right way to log a user out?', o: ['Delete the session on the server and expire the cookie with Max-Age=0', 'Only tell the browser to delete the cookie', 'Change the cookie value to "logged-out"', 'Wait for Max-Age to run out'], a: 0,
        why: 'If only the cookie goes, anyone holding a copy of the id can still use the live session. Ending it on the server makes the id worthless.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> With curl, log in to <code>https://shop.example/login</code> (form fields <code>user</code> and <code>pass</code>), keep the cookie in a file, and use it to fetch <code>/account</code>. Then print only the Set-Cookie header of the login response.',
      hint: '<code>-c file</code> saves cookies the server sets; <code>-b file</code> sends them. <code>-i</code> shows response headers, and grep can pick one header.',
      solution: [
        '$ curl -s -c jar.txt -d \'user=mika&pass=secret\' \\',
        '    https://shop.example/login -o /dev/null',
        '$ curl -b jar.txt https://shop.example/account',
        '# only the Set-Cookie header:',
        '$ curl -si -d \'user=mika&pass=secret\' \\',
        '    https://shop.example/login | grep -i \'^set-cookie\''
      ].join('\n'),
      lang: 'shell'
    }
  },

  'http-caching': {
    quiz: [
      { q: 'app.css came with <code>Cache-Control: max-age=600</code>. Two minutes later the page needs it again. What happens?', o: ['The browser downloads all 48 KB again', 'The browser uses its copy without any request', 'The browser sends If-None-Match and gets a 304', 'The server pushes the file again'], a: 1,
        why: 'The copy is 120 seconds old, under max-age 600, so it is fresh and is reused with no network at all.' },
      { q: 'At 11 minutes the copy is stale. The browser sends <code>If-None-Match: "v7"</code> and the file has not changed. What comes back?', o: ['200 OK with the full 48 KB', '404 Not Found', '304 Not Modified with no body', '301 to a new URL'], a: 2,
        why: 'A matching ETag means "you already have it": 304 has only headers, and the copy becomes fresh for another max-age.' },
      { q: 'Which header value means "you may store it, but check with the server before every use"?', o: ['no-cache', 'no-store', 'private', 'immutable'], a: 0,
        why: 'no-cache forces revalidation each time. no-store forbids storing; private forbids shared caches; immutable says never revalidate.' },
      { q: 'You deploy new CSS, but users keep seeing the old style for hours. What is the lasting fix?', o: ['Tell users to clear their cache', 'Set max-age=0 on everything', 'Put a content hash in the file name and cache it long; keep the HTML on no-cache', 'Use 302 redirects for CSS'], a: 2,
        why: 'A new file name is a new URL, so no cache can serve the old one. The HTML that names the file is revalidated, so it always points at the latest build.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Check whether <code>https://shop.example/logo.png</code> supports revalidation: read its Cache-Control and ETag, then send a conditional request with that ETag and confirm the status is 304.',
      hint: '<code>curl -sI</code> shows headers only. Copy the ETag value, quotes included, into an <code>If-None-Match</code> header. <code>-w \'%{http_code}\'</code> prints just the status.',
      solution: [
        '$ curl -sI https://shop.example/logo.png \\',
        '    | grep -iE \'^(cache-control|etag)\'',
        '# cache-control: max-age=600',
        '# etag: "lg-41"',
        '$ curl -s -o /dev/null -w \'%{http_code}\\n\' \\',
        '    -H \'If-None-Match: "lg-41"\' \\',
        '    https://shop.example/logo.png',
        '# 304'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'redirects-forms': {
    quiz: [
      { q: 'Which Content-Type does a plain HTML form (no file field) send by default?', o: ['application/json', 'multipart/form-data', 'text/plain', 'application/x-www-form-urlencoded'], a: 3,
        why: 'Forms send name=value pairs joined by &amp; as urlencoded. multipart is for forms with file uploads (enctype="multipart/form-data").' },
      { q: 'After saving order 1042 from a form POST, what should the server answer to avoid double orders on reload?', o: ['200 OK with the thank-you page', '303 See Other with Location: /orders/1042', '307 Temporary Redirect to /orders', '204 No Content'], a: 1,
        why: 'Post/Redirect/Get: 303 makes the browser GET the order page, so a reload repeats the GET, not the POST. 307 would repeat the POST.' },
      { q: 'An API endpoint moved for good, and clients POST JSON to it. Which status keeps the method and body?', o: ['301', '302', '303', '308'], a: 3,
        why: '308 is permanent and keeps POST as POST with its body. 301 and 302 may be turned into GET by clients; 303 always becomes GET.' },
      { q: 'A browser shows ERR_TOO_MANY_REDIRECTS. What is the most likely cause?', o: ['Two rules send the request back and forth in a loop', 'The server is down', 'The page is too large', 'A missing Content-Type'], a: 0,
        why: 'Browsers stop after 20 redirects. A common loop: the app redirects to https, but a proxy talks plain HTTP to it, so it keeps redirecting.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Send the order <code>title=Kanji Atlas, qty=2</code> to <code>https://shop.example/api/orders</code> as JSON, and check that <code>http://shop.example/</code> redirects to https. Show every hop of the redirect.',
      hint: '<code>--json</code> sets the body and both JSON headers. <code>-L</code> follows redirects and <code>-I</code> with it prints the headers of each hop.',
      solution: [
        '$ curl -i https://shop.example/api/orders \\',
        '    --json \'{"title":"Kanji Atlas","qty":2}\'',
        '# the same without --json:',
        '#   -H \'Content-Type: application/json\' \\',
        '#   -d \'{"title":"Kanji Atlas","qty":2}\'',
        '$ curl -sIL http://shop.example/ \\',
        '    | grep -iE \'^(HTTP|location)\'',
        '# HTTP/1.1 301 Moved Permanently',
        '# Location: https://shop.example/',
        '# HTTP/2 200'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'cors': {
    quiz: [
      { q: 'A page on <code>https://app.kumo.example</code> calls <code>https://app.kumo.example:8443/api</code>. Same origin?', o: ['Yes, the host is the same', 'Yes, both use https', 'No, the port differs', 'No, the path differs'], a: 2,
        why: 'Origin = scheme + host + port. A different port is a different origin; the path never counts.' },
      { q: 'The browser console shows a CORS error, but the server log shows the request with status 200. What happened?', o: ['The server crashed after logging', 'The server handled it, but the response lacked a matching Access-Control-Allow-Origin, so the browser hid it from the script', 'The request never left the browser', 'The firewall dropped the response'], a: 1,
        why: 'CORS is checked by the browser on the response. The request was sent and processed; only reading the answer was blocked.' },
      { q: 'Which call makes the browser send a preflight OPTIONS first?', o: ['A GET with no extra headers', 'A form POST with urlencoded body', 'A HEAD request', 'A PUT with Content-Type: application/json'], a: 3,
        why: 'PUT is not a simple method and JSON is not a simple content type. GET, HEAD and form-like POSTs with basic headers skip the preflight.' },
      { q: 'The page sends cookies with <code>credentials: "include"</code>. Which response lets it read the answer?', o: ['Access-Control-Allow-Origin: https://app.kumo.example plus Access-Control-Allow-Credentials: true', 'Access-Control-Allow-Origin: *', 'Access-Control-Allow-Origin: * plus Allow-Credentials: true', 'No header is needed for cookies'], a: 0,
        why: 'With credentials the wildcard is refused; the server must name the exact origin and add Allow-Credentials: true (and Vary: Origin if it echoes from a list).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A front end on <code>https://app.kumo.example</code> fails to PUT to <code>https://api.kumo.example/books/7</code>. Use curl to send the same preflight the browser sends and read which CORS headers come back.',
      hint: 'Send <code>-X OPTIONS</code> with an Origin header plus <code>Access-Control-Request-Method</code> and <code>Access-Control-Request-Headers</code>, then look for Access-Control-Allow-* in the response.',
      solution: [
        '$ curl -si -X OPTIONS \\',
        '    https://api.kumo.example/books/7 \\',
        '    -H \'Origin: https://app.kumo.example\' \\',
        '    -H \'Access-Control-Request-Method: PUT\' \\',
        '    -H \'Access-Control-Request-Headers: content-type\' \\',
        '    | grep -i \'^access-control\'',
        '# expect Allow-Origin with this origin,',
        '# Allow-Methods with PUT, Allow-Headers',
        '# with content-type; nothing = fix server'
      ].join('\n'),
      lang: 'shell'
    }
  }
});
