/* Computer Networks Deep Dive track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons in advanced.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tcp-congestion': {
    quiz: [
      { q: 'cwnd is 10 segments of 1460 bytes and RTT is 100 ms. About what speed can the connection reach?', o: ['100 Mbit/s', '1.2 Mbit/s', '14.6 Mbit/s', '0.1 Mbit/s'], a: 1,
        why: '10 × 1460 bytes × 8 = 116,800 bits per 0.1 s ≈ 1.2 Mbit/s. Speed is window ÷ RTT, whatever the link speed.' },
      { q: 'In classic Reno, cwnd is 80 when a loss is detected by duplicate ACKs. What is the new cwnd?', o: ['10', '79', '1', '40'], a: 3,
        why: 'Reno halves the window (and sets ssthresh there), then grows it by about one segment per RTT. CUBIC cuts to 70% instead.' },
      { q: 'A 100 Mbit/s path has a 100 ms RTT. How much data must be in flight to fill it?', o: ['1.25 MB', '12.5 MB', '125 KB', '100 KB'], a: 0,
        why: 'Bandwidth-delay product = 100,000,000 bit/s × 0.1 s = 10,000,000 bits = 1.25 MB, about 857 segments of 1460 bytes.' },
      { q: 'Why do small downloads rarely reach full link speed?', o: ['Servers throttle them', 'They are compressed', 'They finish while the window is still growing in slow start', 'They use UDP'], a: 2,
        why: 'Slow start doubles the window each RTT from 10 segments, so a transfer of a few hundred KB is over before the window gets big.' }
    ],
    tryit: {
      task: '<b>Size the buffers.</b> A backup runs from Tokyo to a US region: 1 Gbit/s link, 150 ms RTT. What window (BDP) is needed, and how many 1460-byte segments is that?',
      hint: 'BDP = bandwidth × RTT, then divide bits by 8 for bytes.',
      solution: [
        'echo $(( 1000000000 * 150 / 1000 / 8 ))   # 18750000 bytes = 18.75 MB',
        'echo $(( 18750000 / 1460 + 1 ))            # 12843 segments',
        '# check the max buffers: net.ipv4.tcp_rmem / tcp_wmem',
        'sysctl net.ipv4.tcp_rmem net.ipv4.tcp_wmem'
      ].join('\n'),
      lang: 'shell'
    }
  },
  'pmtu-blackhole': {
    quiz: [
      { q: 'Which symptom points most strongly to a path MTU black hole?', o: ['DNS does not resolve', 'Connection refused on every port', 'High latency on every request', 'The connection opens and small requests work, but large responses hang'], a: 3,
        why: 'Handshakes and small requests fit in small packets. Only full-size packets are dropped, and the “too big” message never arrives.' },
      { q: '<code>ping -M do -s 1372</code> works and <code>-s 1373</code> gets no reply. What is the path MTU?', o: ['1372', '1400', '1500', '1373'], a: 1,
        why: '1372 bytes of data + 8 (ICMP header) + 20 (IP header) = 1400. One byte more no longer fits.' },
      { q: 'What does MSS clamping do?', o: ['Rewrites the MSS option in SYN packets so segments fit the smaller MTU', 'Fragments every packet', 'Turns off TCP checksums', 'Raises the MTU of the tunnel'], a: 0,
        why: 'The middlebox lowers the MSS that each side announces, so neither end sends a segment that is too big for the path.' },
      { q: 'Why is blocking ICMPv6 “Packet Too Big” especially harmful?', o: ['IPv6 has no MTU', 'IPv6 routers fragment silently instead', 'IPv6 routers never fragment, so this message is the only way a sender learns to send smaller packets', 'It disables DNS'], a: 2,
        why: 'In IPv6 only the sender may fragment, so it must hear Packet Too Big. Block it and large packets simply disappear.' }
    ],
    tryit: {
      task: '<b>Find the path MTU.</b> Write a shell loop that tries ping sizes from 1472 down in steps of 10 to host 10.8.0.5 and prints the first size that works, and the MTU it means.',
      hint: '<code>ping -M do -c 1 -W 1 -s N</code> returns success only if the packet arrived unfragmented.',
      solution: [
        'for s in $(seq 1472 -10 1200); do',
        '  if ping -M do -c 1 -W 1 -s "$s" 10.8.0.5 >/dev/null 2>&1; then',
        '    echo "works at $s -> MTU about $((s + 28))"; break',
        '  fi',
        'done',
        '# then narrow it down 1 byte at a time between the last fail and this size'
      ].join('\n'),
      lang: 'shell'
    }
  },
  'load-balancers': {
    quiz: [
      { q: 'You need to route /api/* and /img/* to different services. Which load balancer type?', o: ['L4 (TCP)', 'DNS round robin', 'L7 (HTTP)', 'Any, they are the same'], a: 2,
        why: 'Only an L7 load balancer reads the HTTP request, so only it can route by path, host or header.' },
      { q: 'Health checks run every 10 s and 3 failures mark a target unhealthy. How long can a dead backend keep getting traffic?', o: ['10 s', 'About 30 s', '3 s', 'Until someone restarts it'], a: 1,
        why: 'It takes 3 failed checks at 10-second intervals, about 30 s, before the load balancer stops sending it traffic. Tune interval and threshold for your needs.' },
      { q: 'Behind an L7 load balancer, why do all requests in the app logs come from 10.0.x.x?', o: ['The load balancer opens its own connections; the client IP is in X-Forwarded-For', 'NAT is broken', 'All users are on the same VPN', 'The logs are wrong'], a: 0,
        why: 'An L7 proxy terminates the client connection and opens a new one to the backend. It passes the original address in the X-Forwarded-For header.' },
      { q: 'What does connection draining (deregistration delay) give you during a deploy?', o: ['Faster health checks', 'Sticky sessions', 'More backends', 'In-flight requests finish before the old instance stops; it just gets no new ones'], a: 3,
        why: 'Draining stops new traffic to a target but lets open requests complete, so a deploy does not cut off users.' }
    ],
    tryit: {
      task: '<b>Write a useful health check.</b> Describe what a <code>/healthz</code> endpoint should check for an API that needs its database, and the curl command the load balancer effectively runs.',
      hint: 'Fast, cheap, and true to what users need. Think about what happens if the check itself is slow or too strict.',
      solution: [
        '# /healthz: return 200 only if the app can serve requests:',
        '#   - process up, config loaded',
        '#   - a quick DB ping (SELECT 1) with a short timeout (e.g. 500 ms)',
        '#   - no deep checks of other services (avoid cascading failures)',
        'curl -s -o /dev/null -w "%{http_code} %{time_total}\\n" \\',
        '  --max-time 2 http://10.0.2.13:8080/healthz',
        '# expect: 200 and well under the timeout'
      ].join('\n'),
      lang: 'shell'
    }
  },
  'packet-capture': {
    quiz: [
      { q: 'In a client-side capture, the SYN is at 0.000 and the SYN-ACK at 0.041. What is the RTT?', o: ['41 ms', '82 ms', '20 ms', '0.041 ms'], a: 0,
        why: 'The SYN goes out and the SYN-ACK comes back: one full round trip, 41 ms.' },
      { q: 'After seq 1:1449 the client receives seq 2897:4345. What does that tell you?', o: ['The server skipped bytes on purpose', 'Bytes 1449–2897 were lost or delayed on the way', 'The client closed the connection', 'The capture is corrupt'], a: 1,
        why: 'Sequence numbers count bytes. A jump means a segment is missing; Wireshark calls this “previous segment not captured”.' },
      { q: 'The client sends ack 1449 again with SACK 2897:4345. What is it saying?', o: ['Send everything again', 'Close the connection', 'I have bytes up to 1449 and also 2897–4345; send me the hole', 'Slow down to 1449 bytes per second'], a: 2,
        why: 'The repeated ack is a duplicate ACK; the SACK block lists data it already holds, so the sender resends only the missing part.' },
      { q: 'A retransmission arrives 210 ms after the gap on a 41 ms path. Why so long?', o: ['The server was busy', 'tcpdump adds delay', 'The client asked for a pause', 'It was resent after a retransmission timeout, which is at least 200 ms on Linux'], a: 3,
        why: 'With too few duplicate ACKs for fast retransmit, the sender waits for its retransmission timer. That is why one loss can cost several RTTs.' }
    ],
    tryit: {
      task: '<b>Capture safely.</b> Write a tcpdump command for a busy server that captures only traffic to and from 203.0.113.80 on port 443, stops after 10,000 packets, and writes a file for Wireshark.',
      hint: 'Use a capture filter, a packet count and <code>-w</code>. Add <code>-n</code> so tcpdump does not do DNS lookups.',
      solution: [
        'sudo tcpdump -ni eth0 -c 10000 -w cap.pcap \\',
        "  'host 203.0.113.80 and tcp port 443'",
        '# open cap.pcap in Wireshark; filter: tcp.analysis.retransmission'
      ].join('\n'),
      lang: 'shell'
    }
  }
});
