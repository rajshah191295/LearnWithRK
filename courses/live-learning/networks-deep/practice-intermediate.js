/* Computer Networks Deep Dive track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons in intermediate.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tls13-handshake': {
    quiz: [
      { q: 'RTT is 40 ms. How long after the first SYN can the browser send its first HTTP request byte with TLS 1.3 (no resumption)?', o: ['40 ms', '120 ms', '80 ms', '160 ms'], a: 2,
        why: 'One round trip for TCP and one for the TLS 1.3 handshake: 40 + 40 = 80 ms. TLS 1.2 needed two TLS round trips, so 120 ms.' },
      { q: 'In TLS 1.3, which handshake messages are sent in clear?', o: ['ClientHello and ServerHello', 'Only the certificate', 'Everything', 'Nothing, not even ClientHello'], a: 0,
        why: 'Keys are agreed from the key shares in ClientHello and ServerHello. Everything after ServerHello, including the certificate, is encrypted.' },
      { q: 'What does a browser check about the server certificate?', o: ['Only that it is not expired', 'That it chains to a trusted root, matches the hostname and is inside its validity dates', 'That the server IP is in the certificate', 'That it was issued this year'], a: 1,
        why: 'Chain, name (Subject Alternative Name) and dates are the core checks, plus revocation status where available.' },
      { q: 'Why is 0-RTT early data risky?', o: ['It uses weaker encryption', 'It skips the certificate check', 'It only works over UDP', 'An attacker can replay it, so it must only carry safe, repeatable requests'], a: 3,
        why: 'Early data is sent before the server can prove freshness, so it can be captured and replayed. Use it only for idempotent requests such as a GET.' }
    ],
    tryit: {
      task: '<b>Inspect a TLS endpoint.</b> For <code>shop.example.com</code>, show the negotiated TLS version and cipher, the certificate’s names and its expiry date.',
      hint: '<code>openssl s_client</code> does the handshake; pipe the certificate into <code>openssl x509</code> to read it.',
      solution: [
        'openssl s_client -connect shop.example.com:443 \\',
        '  -servername shop.example.com </dev/null 2>/dev/null \\',
        "  | grep -E 'Protocol|Cipher'",
        'openssl s_client -connect shop.example.com:443 \\',
        '  -servername shop.example.com </dev/null 2>/dev/null \\',
        '  | openssl x509 -noout -subject -enddate -ext subjectAltName'
      ].join('\n'),
      lang: 'shell'
    }
  },
  'http-versions': {
    quiz: [
      { q: 'On HTTP/2, one TCP packet is lost. What happens to the other streams on that connection?', o: ['Nothing, they are independent', 'They all wait until the lost data is resent, because TCP delivers bytes in order', 'They switch to HTTP/1.1', 'Only the stream with the lost packet is closed'], a: 1,
        why: 'HTTP/2 multiplexes streams over one TCP byte stream. TCP will not deliver later bytes before the missing ones, so every stream stalls: head-of-line blocking at the TCP layer.' },
      { q: 'What does HTTP/3 run on?', o: ['TCP port 443 with TLS 1.2', 'SCTP', 'QUIC over UDP, with TLS 1.3 built in', 'Raw IP'], a: 2,
        why: 'HTTP/3 maps HTTP onto QUIC, which runs over UDP and includes TLS 1.3 in its handshake.' },
      { q: 'How does a browser usually learn that a server supports HTTP/3?', o: ['An alt-svc response header or a DNS HTTPS record', 'It always tries HTTP/3 first', 'From the TLS certificate', 'From the server’s IP address'], a: 0,
        why: 'The server advertises h3 in alt-svc (or in an HTTPS DNS record). If UDP is blocked, the browser keeps using HTTP/2.' },
      { q: 'With RTT 50 ms, how long is connection setup for TCP + TLS 1.3 versus QUIC?', o: ['50 ms vs 50 ms', '150 ms vs 100 ms', '100 ms vs 0 ms', '100 ms vs 50 ms'], a: 3,
        why: 'TCP (1 RTT) + TLS 1.3 (1 RTT) = 100 ms; QUIC combines transport and TLS setup into 1 RTT = 50 ms.' }
    ],
    tryit: {
      task: '<b>Which versions does a site speak?</b> Check whether <code>shop.example.com</code> supports HTTP/2 and advertises HTTP/3.',
      hint: 'curl can force a version and print the one it used; the alt-svc header is the advertisement.',
      solution: [
        'curl -so /dev/null -w "%{http_version}\\n" --http2 https://shop.example.com/',
        '# 2  -> HTTP/2 negotiated (via ALPN in the TLS handshake)',
        'curl -sI https://shop.example.com/ | grep -i alt-svc',
        '# alt-svc: h3=":443"; ma=86400  -> HTTP/3 advertised',
        'curl -sI --http3 https://shop.example.com/   # needs a curl built with HTTP/3'
      ].join('\n'),
      lang: 'shell'
    }
  },
  'curl-timing': {
    quiz: [
      { q: 'time_connect = 0.052 and time_namelookup = 0.012. About how long is the round trip to the server?', o: ['52 ms', '12 ms', '40 ms', '64 ms'], a: 2,
        why: 'The TCP handshake is connect − namelookup = 40 ms, and it takes about one round trip.' },
      { q: 'time_appconnect = 0.094 and time_starttransfer = 0.310. What does the 216 ms between them mostly measure?', o: ['The DNS lookup', 'The time the server takes to answer (plus one round trip)', 'The TLS handshake', 'The download of the body'], a: 1,
        why: 'After TLS is done, the request goes out and the clock stops at the first response byte. That is server work plus one round trip.' },
      { q: 'Which phase would make you run mtr first?', o: ['A large TCP connect time or packet loss', 'A large server time', 'A large DNS time', 'A large download time on a small response'], a: 0,
        why: 'A slow connect points at the path (distance, loss, congestion); mtr shows delay and loss per hop.' },
      { q: 'Why run the curl timing several times?', o: ['curl caches the answer', 'The first run is always wrong', 'Each run uses a different protocol', 'Timings vary; you want the spread, not one lucky or unlucky sample'], a: 3,
        why: 'Network and server times jump around. Several runs show the typical value and the outliers.' }
    ],
    tryit: {
      task: '<b>Build a timing check.</b> Write a curl format that prints DNS, TCP, TLS, server and total time in milliseconds for <code>https://api.example.com/orders</code>, as phases (not cumulative).',
      hint: 'curl prints cumulative seconds; let awk subtract them and multiply by 1000.',
      solution: [
        'curl -so /dev/null https://api.example.com/orders -w \\',
        "'%{time_namelookup} %{time_connect} %{time_appconnect} %{time_starttransfer} %{time_total}\\n' \\",
        "| awk '{printf \"dns %.0f tcp %.0f tls %.0f server %.0f total %.0f ms\\n\",",
        "  $1*1000, ($2-$1)*1000, ($3-$2)*1000, ($4-$3)*1000, $5*1000}'"
      ].join('\n'),
      lang: 'shell'
    }
  },
  'nat-firewall': {
    quiz: [
      { q: 'Two private hosts both use source port 50001 to reach the same server. How does NAT keep them apart?', o: ['It cannot; one connection fails', 'It gives each a different public source port and remembers the mapping', 'It uses their MAC addresses', 'It sends them to different servers'], a: 1,
        why: 'Port address translation maps each private IP:port to the public IP and a unique port, and uses the table to send replies back.' },
      { q: 'A packet arrives from the internet for the router’s public IP, port 22, with no table entry. What happens by default?', o: ['It goes to the first private host', 'It is broadcast to all hosts', 'It is dropped', 'It goes to the router’s SSH server only if the port is open'], a: 2,
        why: 'With no mapping, NAT has nowhere to send it. (A router may run its own services, but plain NAT gives unsolicited traffic no path inside.)' },
      { q: 'A cloud security group allows inbound 443 only. Will replies to your server’s outbound API calls get back in?', o: ['Yes: security groups are stateful, replies are allowed automatically', 'No: you must open all high ports', 'Only for UDP', 'Only if the API uses port 443'], a: 0,
        why: 'Stateful firewalls track connections and allow return traffic. Stateless ACLs are different: there you must allow the return ports yourself.' },
      { q: 'A database connection through a NAT gateway dies after a quiet hour, with no error until the next query. Likely cause?', o: ['The database crashed', 'DNS changed', 'TLS expired', 'The NAT entry expired while idle; TCP keepalives would keep it alive'], a: 3,
        why: 'NAT and stateful devices forget idle connections. The next packet has no entry and is dropped or reset. Keepalives refresh the entry.' }
    ],
    tryit: {
      task: '<b>Write the rules.</b> A web server must accept HTTPS from anywhere and SSH only from the office range 192.0.2.0/24. Write AWS CLI commands for its security group <code>sg-0abc</code>.',
      hint: 'One ingress rule per port; return traffic needs no rule because security groups are stateful.',
      solution: [
        'aws ec2 authorize-security-group-ingress --group-id sg-0abc \\',
        '  --protocol tcp --port 443 --cidr 0.0.0.0/0',
        'aws ec2 authorize-security-group-ingress --group-id sg-0abc \\',
        '  --protocol tcp --port 22 --cidr 192.0.2.0/24',
        '# no rule for replies: the group is stateful'
      ].join('\n'),
      lang: 'shell'
    }
  }
});
