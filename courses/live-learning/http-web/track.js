/* HTTP & Web Basics track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples; domains use the reserved .example name. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'URLs & DNS',
      rows: [
        ['URL parts', 'scheme://host:port/path?query#fragment; the fragment never reaches the server'],
        ['Default ports', 'https = 443, http = 80; write a port only when it differs'],
        ['Origin', 'scheme + host + port; the browser’s boundary for cookies, storage and CORS'],
        ['Percent-encoding', 'Non-ASCII and reserved characters travel as %XX UTF-8 bytes (& → %26, space → %20)'],
        ['DNS lookup', 'Caches → recursive resolver → root → TLD → authoritative server; answers cached for the TTL'],
        ['Records', 'A (IPv4), AAAA (IPv6), CNAME (alias), MX (mail), TXT (verification), NS (name servers)']
      ]
    },
    {
      h: 'Messages, methods & status',
      rows: [
        ['Message shape', 'Start line, headers (Name: value), empty line, optional body'],
        ['Key headers', 'Host, Accept, User-Agent → request; Content-Type, Content-Length → body; Cache-Control, Set-Cookie, Location → response'],
        ['Safe / idempotent', 'Safe: GET, HEAD, OPTIONS. Idempotent: safe + PUT, DELETE. POST and PATCH are neither'],
        ['2xx / 3xx', '200 OK, 201 Created, 204 No Content · 301/308 moved for good, 302/307 for now, 303 go GET, 304 not modified'],
        ['4xx', '400 bad input, 401 not logged in, 403 not allowed, 404 not found, 409 conflict, 429 slow down'],
        ['5xx', '500 bug, 502 bad upstream answer, 503 unavailable (Retry-After), 504 upstream timeout']
      ]
    },
    {
      h: 'State, caching & cross-origin',
      rows: [
        ['Session cookie', 'Set-Cookie: sid=…; HttpOnly; Secure; SameSite=Lax; the data stays on the server'],
        ['Cache-Control', 'max-age=N fresh for N s · no-cache = revalidate first · no-store = never keep · private / s-maxage for shared caches'],
        ['Revalidation', 'ETag + If-None-Match (or Last-Modified + If-Modified-Since) → 304 with no body'],
        ['Fingerprinted assets', 'app.3f2a91.css with max-age=31536000, immutable; HTML stays short-lived'],
        ['CORS', 'The server opts in with Access-Control-Allow-Origin; preflight OPTIONS for non-simple requests'],
        ['Credentials', 'With cookies, Allow-Origin must name the origin (not *) plus Allow-Credentials: true']
      ]
    },
    {
      h: 'Transport & delivery',
      rows: [
        ['TLS 1.3', 'One round trip: ClientHello (SNI, key share) → ServerHello, certificate, Finished; then encrypted HTTP'],
        ['Certificates', 'Chain from the site certificate to a trusted root; the name must match the host'],
        ['HSTS', 'Strict-Transport-Security tells browsers to use https only for this host'],
        ['HTTP/2', 'Many streams on one TCP connection, binary frames, compressed headers (HPACK)'],
        ['HTTP/3', 'HTTP over QUIC (UDP): a lost packet stalls only its own stream; faster setup'],
        ['CDN', 'Edge caches near users; hit = fast, miss = fetch from origin; purge to remove stale copies']
      ]
    },
    {
      h: 'Debugging & performance',
      rows: [
        ['curl -v / -I / -L', 'Show both messages / headers only / follow redirects'],
        ['curl -w timings', '%{time_namelookup} %{time_connect} %{time_appconnect} %{time_starttransfer} %{time_total}'],
        ['DevTools Network', 'Waterfall, status, size, timing per request; “Copy as cURL” to reproduce'],
        ['Critical path', 'HTML → DOM, CSS → CSSOM (render-blocking), sync scripts block parsing; use defer, preload'],
        ['Core Web Vitals', '“Good”: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 (at the 75th percentile)'],
        ['Budget', 'Limits per page (KB by type, request count, LCP); check them in CI and fail the build when over']
      ]
    }
  ],
  project: {
    title: 'A curl-based site inspector',
    intro: 'Write <code>inspect.sh</code>, a small shell script that takes a URL and prints a one-screen health report: DNS answer, redirect chain, final status, key headers, caching rules and timing. It is the first thing to run when someone says “the site is slow” or “the site is broken”.',
    steps: [
      '<b>Parse the URL.</b> Take the URL as <code>$1</code> and pull out the host with shell parameter expansion or <code>sed</code>; print scheme, host and path.',
      '<b>Look up DNS.</b> Print the A and AAAA records and their TTL with <code>dig +noall +answer</code>.',
      '<b>Follow redirects.</b> Use <code>curl -sIL</code> and print each status code and Location, so a chain like 301 → 302 → 200 is visible. Warn if there are more than 3 hops.',
      '<b>Show key headers.</b> From the final response, print Content-Type, Cache-Control, ETag, Age, Strict-Transport-Security and any Access-Control-Allow-Origin.',
      '<b>Judge caching.</b> Print a one-line verdict: HTML with a long public max-age is a warning; no-store on a static asset is a warning.',
      '<b>Time it.</b> Use <code>curl -w</code> to print DNS, connect, TLS, time to first byte and total in milliseconds, and the HTTP version used.',
      '<b>Exit code.</b> Exit 0 when the final status is 2xx and TTFB is under a limit you pass as <code>$2</code>; exit 1 otherwise, so the script can run in CI.'
    ],
    starter: [
      '#!/bin/sh',
      '# inspect.sh: quick HTTP health report',
      '# usage: sh inspect.sh https://books.sakura.example/ 800',
      'URL="$1"; LIMIT_MS="${2:-800}"',
      'HOST=$(echo "$URL" | sed -E \'s#^[a-z]+://([^/:]+).*#\\1#\')',
      'echo "== DNS for $HOST"',
      'dig +noall +answer "$HOST" A "$HOST" AAAA',
      'echo "== Redirect chain"',
      'curl -sIL "$URL" | grep -iE \'^(HTTP/|location:)\'',
      'echo "== Timing (s)"',
      'curl -s -o /dev/null -w \'dns %{time_namelookup} tls %{time_appconnect} ttfb %{time_starttransfer} total %{time_total} http %{http_version}\\n\' "$URL"',
      '# TODO: key headers, caching verdict, exit code'
    ].join('\n'),
    lang: 'shell',
    done: [
      'Running it on a URL that redirects prints every hop with its status code and Location.',
      'The report shows Content-Type, Cache-Control, ETag and Age of the final response (or “none”).',
      'Timings are printed in milliseconds and add up in order: DNS ≤ connect ≤ TLS ≤ TTFB ≤ total.',
      'A long-cached HTML page (e.g. public, max-age=86400) gets a caching warning.',
      'The exit code is 1 for a 4xx/5xx final status or a TTFB over the limit, and 0 otherwise.'
    ],
    stretch: [
      'Send a CORS preflight (OPTIONS with Origin and Access-Control-Request-Method) and report whether the origin you pass is allowed.',
      'Compare HTTP/1.1, HTTP/2 and HTTP/3 timings with <code>--http1.1</code>, <code>--http2</code> and <code>--http3</code> where your curl supports them.',
      'Print the certificate’s issuer and expiry date with <code>openssl s_client</code> and warn when it expires within 14 days.',
      'Run it on a list of URLs and write the results as a CSV for a weekly report.'
    ]
  }
};
