/* Computer Networks Deep Dive track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Companies and figures are fictional; numbers match realworld.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dns-cutover': {
    quiz: [
      { q: 'A record has TTL 86400. When should you lower it before a move?', o: ['At the moment of the move', 'At least 24 hours before, so cached copies expire', '5 minutes before', 'After the move'], a: 1,
        why: 'Caches keep the old answer for up to one old TTL. Lower it at least that long before, or the lower TTL has no effect when you switch.' },
      { q: 'An hour after the switch, 2% of requests still reach the old server. What do you do?', o: ['Keep it running and synced, and watch its log until it goes quiet', 'Shut it down: DNS has changed', 'Raise the TTL', 'Switch DNS back'], a: 0,
        why: 'Some resolvers and apps keep answers longer than the TTL. The old server must keep working until its traffic really stops.' },
      { q: 'How do you see what the authoritative server says, skipping all caches?', o: ['Reload the browser', 'dig with no options', 'Ask the authoritative name server directly: dig @ns1.zone name', 'Flush your laptop’s DNS cache'], a: 2,
        why: 'Pointing dig at the authoritative server shows the source of truth; public resolvers may still show a cached answer.' },
      { q: 'Why raise the TTL again after the move is stable?', o: ['Low TTLs are not allowed', 'To make the next move faster', 'To hide the new IP', 'Fewer DNS queries and better resilience if DNS has an outage'], a: 3,
        why: 'Longer TTLs mean fewer lookups and caches that can answer through a short DNS provider problem.' }
    ],
    tryit: {
      task: '<b>Write the runbook.</b> Sakura Mart moves <code>shop.sakura-mart.example</code> from 192.0.2.10 to 203.0.113.50 on Saturday at 02:00 JST. The TTL is 86400. Write the timeline with checks and rollback.',
      hint: 'Four phases: before, switch, watch, after. Each needs a check you can run.',
      solution: [
        '# Thu 02:00 JST (T-48h): TTL 86400 -> 300',
        'dig +noall +answer shop.sakura-mart.example     # TTL <= 300 everywhere by Fri 02:00',
        '# Sat 02:00 JST (T-0): A -> 203.0.113.50; old server stays up, data synced',
        'dig +short shop.sakura-mart.example @ns1.sakura-mart.example',
        '# T+5m / T+1h: watch both access logs, error rate, orders per minute',
        '# rollback: A back to 192.0.2.10 (takes effect within ~300 s)',
        '# T+7d: old log quiet -> retire old server, TTL back to 3600'
      ].join('\n'),
      lang: 'shell'
    }
  },
  'tokyo-latency': {
    quiz: [
      { q: 'RTT is 150 ms. A page makes 8 sequential calls, each on a new HTTPS connection (3 round trips) with 50 ms server time. About how long?', o: ['400 ms', '1200 ms', '4000 ms', '1900 ms'], a: 2,
        why: 'Each call costs 3 × 150 + 50 = 500 ms; 8 in a row = 4000 ms.' },
      { q: 'Same page with one reused connection (handshake once, 2 RTT), then 1 round trip per call. About how long?', o: ['1900 ms', '4000 ms', '800 ms', '570 ms'], a: 0,
        why: '2 × 150 + 8 × (150 + 50) = 300 + 1600 = 1900 ms.' },
      { q: 'Which fix is usually cheapest to ship first?', o: ['A new region in Tokyo', 'A bigger network link', 'A faster database', 'Connection reuse (keep-alive / HTTP/2) in the client'], a: 3,
        why: 'It is often a configuration change, and it removes two round trips per call. Bandwidth is not the bottleneck here.' },
      { q: 'A Japanese customer asks where their data is stored. What is the right way to answer?', o: ['Quote the latency numbers', 'As a contract and legal question, checked against official sources and your actual setup', 'Say “in the cloud”', 'Move everything to Tokyo first'], a: 1,
        why: 'Data location is about contracts, law and your real architecture, not performance. Check the official sources and answer precisely.' }
    ],
    tryit: {
      task: '<b>Count round trips.</b> Write a script that measures connect, TLS and first-byte time from your location to an API ten times and prints the median of each, so you can compare two regions.',
      hint: 'Collect curl -w output in a loop, then sort each column and pick the middle value.',
      solution: [
        'URL=https://api.hoshi.example/v1/kpi',
        'for i in $(seq 10); do',
        '  curl -so /dev/null -w "%{time_connect} %{time_appconnect} %{time_starttransfer}\\n" "$URL"',
        'done > t.txt',
        'for c in 1 2 3; do',
        '  sort -n -k$c t.txt | awk -v c=$c \'NR==5{printf "col%d median %.0f ms\\n", c, $c*1000}\'',
        'done'
      ].join('\n'),
      lang: 'shell'
    }
  },
  'cert-chain': {
    quiz: [
      { q: 'A site works in Chrome, but curl fails with “unable to get local issuer certificate”. Most likely cause?', o: ['The certificate expired', 'The server does not send the intermediate certificate', 'curl does not support TLS 1.3', 'DNS points to the wrong server'], a: 1,
        why: 'Browsers can fetch or have cached the missing intermediate; curl and most libraries need the server to send the full chain.' },
      { q: 'Which file should an nginx server point ssl_certificate at?', o: ['The root CA certificate', 'Only the leaf certificate', 'The full chain: leaf + intermediate(s)', 'The private key'], a: 2,
        why: 'Send the leaf and the intermediates. The root is already in the client’s trust store and is not needed.' },
      { q: 'How do you see exactly which certificates a server sends?', o: ['openssl s_client -showcerts -connect host:443', 'Open the site in a browser', 'ping host', 'dig host'], a: 0,
        why: 's_client prints each certificate in the chain with its depth, plus the verify result.' },
      { q: 'Why is renewal automation now essential?', o: ['Manual renewal is forbidden', 'Certificates are free only with automation', 'Browsers block manual certificates', 'Maximum certificate lifetimes are shrinking (200 days now, 47 days by 2029)'], a: 3,
        why: 'Shorter lifetimes mean more renewals; doing them by hand will eventually fail. Automate and monitor.' }
    ],
    tryit: {
      task: '<b>Write the monitor.</b> A script that, for <code>api.kumo-pay.example</code>, fails if the chain does not verify and warns if the certificate expires within 30 days.',
      hint: 'Check the s_client verify result, then use <code>openssl x509 -checkend</code> with seconds.',
      solution: [
        'H=api.kumo-pay.example',
        'OUT=$(openssl s_client -connect $H:443 -servername $H </dev/null 2>/dev/null)',
        'echo "$OUT" | grep -q "Verify return code: 0" || { echo "CHAIN BROKEN"; exit 2; }',
        'echo "$OUT" | openssl x509 -noout -checkend $((30*24*3600)) \\',
        '  || { echo "EXPIRES WITHIN 30 DAYS"; exit 1; }',
        'echo ok'
      ].join('\n'),
      lang: 'shell'
    }
  },
  'idle-timeout-502': {
    quiz: [
      { q: 'Why do these 502s leave nothing in the application logs?', o: ['The logs are sampled', 'The app crashed', 'The request was sent on a connection the backend had already closed, so it never reached the app', 'DNS failed'], a: 2,
        why: 'The backend’s TCP stack answered with a reset; the application never received the request.' },
      { q: 'The load balancer idle timeout is 60 s. What should the backend keep-alive timeout be?', o: ['Longer than 60 s, for example 65 s', '5 s', 'Exactly 60 s', '0, turn keep-alive off'], a: 0,
        why: 'If the backend waits longer, the load balancer always closes idle connections first and never reuses a closed one.' },
      { q: 'Why are the errors more common at night?', o: ['Backups run at night', 'There are more users', 'Certificates rotate at night', 'With little traffic, connections sit idle long enough to hit the short backend timeout'], a: 3,
        why: 'At peak, connections are reused within seconds; at quiet times many reach the 5-second limit.' },
      { q: 'Why not just retry every 502 automatically at the load balancer?', o: ['Retries are slow', 'A request that changes data (like a payment) could run twice', 'Load balancers cannot retry', 'It hides DNS problems'], a: 1,
        why: 'Retries are safe only for idempotent requests. Fix the timeout race instead of hiding it.' }
    ],
    tryit: {
      task: '<b>Fix the server.</b> Show how to set the timeouts on a Node.js HTTP server so it never closes idle keep-alive connections before an ALB with a 60-second idle timeout.',
      hint: 'Node has <code>keepAliveTimeout</code>; set <code>headersTimeout</code> a little higher too.',
      solution: [
        "const http = require('http');",
        'const server = http.createServer(app);',
        'server.keepAliveTimeout = 65000;   // > ALB idle timeout (60 s)',
        'server.headersTimeout = 66000;     // a bit above keepAliveTimeout',
        'server.listen(8080);'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
