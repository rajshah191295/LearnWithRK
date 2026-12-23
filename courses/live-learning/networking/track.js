/* Networking track — cheat sheet + mini project for all four levels
 * (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Layers & addressing',
      rows: [
        ['Encapsulation', 'Data → TCP/UDP segment → IP packet → Ethernet frame; each layer adds its own header on the way down and removes it on the way up'],
        ['OSI vs TCP/IP', 'OSI has 7 layers; TCP/IP groups them into 4: application, transport, internet, link'],
        ['Prefix /n', 'First n bits are the network; 2<sup>32−n</sup> − 2 usable hosts (a /26 has 62)'],
        ['Network / broadcast', 'IP AND mask = network address; all host bits set to 1 = broadcast'],
        ['Same network?', 'Mask the destination: same network → deliver directly, otherwise → default gateway'],
        ['Private ranges', '10.0.0.0/8 · 172.16.0.0/12 · 192.168.0.0/16, never routed on the internet'],
        ['ARP', '“Who has 192.168.1.20?” is broadcast; the owner replies with its MAC; the answer is cached'],
        ['Switch', 'Learns which port each source MAC is on; unknown or broadcast destinations are flooded']
      ]
    },
    {
      h: 'Transport',
      rows: [
        ['3-way handshake', 'SYN → SYN-ACK → ACK; each side picks an initial sequence number'],
        ['Reliability', 'Every byte is numbered; ACK = next byte expected; a lost segment is resent after a timeout or 3 duplicate ACKs'],
        ['Close', 'FIN / ACK in each direction; the side that closes first waits in TIME-WAIT'],
        ['TCP vs UDP', 'TCP: ordered, reliable, a loss stalls later bytes. UDP: no handshake, no resend, 8 B header; the app decides what matters'],
        ['Slow start', 'cwnd doubles every RTT while cwnd &lt; ssthresh'],
        ['AIMD', '+1 MSS per RTT; on loss ssthresh = cwnd / 2 (a timeout also resets cwnd to 1)']
      ]
    },
    {
      h: 'DNS & the web',
      rows: [
        ['Resolution', 'Browser → OS → recursive resolver → root → TLD → authoritative, then cached'],
        ['Records', 'A (IPv4) · AAAA (IPv6) · CNAME (alias) · MX (mail) · NS (name servers)'],
        ['TTL', 'How long any resolver may keep an answer; lower it at least one old TTL before a move'],
        ['HTTP message', 'Request line + headers + blank line (+ body) → status line + headers + body'],
        ['Status classes', '2xx success · 3xx redirect · 4xx client error · 5xx server error'],
        ['HTTP/2', 'Many streams multiplexed on one TCP connection; a lost packet still stalls them all'],
        ['HTTP/3', 'QUIC over UDP: per-stream ordering, 1-RTT setup (0-RTT on resume)'],
        ['WebSocket', 'HTTP <code>Upgrade: websocket</code> → 101 Switching Protocols → small frames both ways; ping/pong keeps it alive']
      ]
    },
    {
      h: 'Routing, NAT & security',
      rows: [
        ['Longest prefix match', 'Of all matching routes, the most specific wins: /32 &gt; /24 &gt; /16 &gt; /0'],
        ['TTL (IP)', 'Each router subtracts 1; at 0 the packet is dropped and ICMP “time exceeded” comes back (how traceroute works)'],
        ['SNAT', 'Private source → public IP and port; the router remembers each mapping'],
        ['DNAT / port forward', 'Public port → private host:port, so unsolicited inbound traffic can get in'],
        ['Firewall rules', 'Read top to bottom; first match wins; nothing matched → default policy'],
        ['Stateful firewall', 'Replies to connections you opened (ESTABLISHED, RELATED) are let back in'],
        ['VPN full vs split', 'Full: all traffic via the office. Split: only office prefixes (AllowedIPs) use the tunnel']
      ]
    },
    {
      h: 'Troubleshooting commands',
      rows: [
        ['ip addr', 'Your address and prefix on each interface'],
        ['ip route', 'Your routing table and default gateway'],
        ['ip route get', 'Which route and interface a packet to one address will really use'],
        ['dig', '<code>dig name</code> asks your resolver, <code>dig @server name</code> a chosen one; the number before IN is the TTL left'],
        ['ping', 'Is the host reachable, and what is the RTT?'],
        ['traceroute', 'The routers on the path, one hop at a time (<code>-n</code> skips name lookups)'],
        ['curl', '<code>-v</code> shows the HTTP exchange; <code>-w</code> times dns, connect, appconnect, starttransfer and total'],
        ['ss -ti', 'Open TCP sockets with cwnd, ssthresh and retransmits'],
        ['tcpdump', 'Capture and decode packets on an interface'],
        ['conntrack', 'The live NAT and firewall connection table']
      ]
    },
    {
      h: 'Real world',
      rows: [
        ['Measure first', 'Break a slow request into dns, tcp, tls, wait and download; fix the biggest bar first'],
        ['Round trips', 'New HTTPS call: TCP 1 + TLS 1.3 1 + request 1 RTT (TLS 1.2: one more)'],
        ['RTT from distance', '≈ 2 × km × 1.5 / 200 ms: fibre covers about 200 km per ms, and cables detour'],
        ['Cut latency', 'Fewer round trips (keep-alive, TLS 1.3, HTTP/3) or shorter ones (CDN or edge near users)'],
        ['Compression', 'gzip or Brotli shrinks text 3–5×; images are already compressed'],
        ['DNS move', 'Lower the TTL a day early, change the record, keep the old server until every copy can expire'],
        ['Address plan', 'Pick office and cloud ranges that homes rarely use, so VPN routes never overlap'],
        ['Latency budget', 'Split the target across network, server and calls in series; run extra calls in parallel']
      ]
    }
  ],
  project: {
    title: 'Build a network doctor for any website',
    intro: 'Put the whole track to work: write a small command-line tool that takes a URL, times every phase of one HTTPS request the way <code>curl -w</code> does (DNS, TCP connect, TLS, waiting for the first byte, download), draws a text waterfall, and tells you which phase to fix first. The starter uses only the Python standard library.',
    steps: [
      '<b>Parse the URL.</b> Use <code>urllib.parse.urlsplit</code> to get the host, port (443 by default) and path.',
      '<b>DNS.</b> Time <code>socket.getaddrinfo(host, port)</code> and keep the first IPv4 address. Print the address you will connect to.',
      '<b>TCP connect.</b> Time <code>socket.create_connection((ip, port))</code>. This takes about one RTT, so print it as your RTT estimate.',
      '<b>TLS.</b> Wrap the socket with <code>ssl.create_default_context().wrap_socket(sock, server_hostname=host)</code> and time the handshake. Print the TLS version with <code>tls.version()</code>.',
      '<b>Request and first byte.</b> Send a plain <code>GET</code> with <code>Host</code>, <code>Accept-Encoding: identity</code> and <code>Connection: close</code> headers. Time until the first byte arrives (TTFB), then read until the server closes and time the download.',
      '<b>Status and size.</b> Parse the status line and count the bytes received. Warn when a text response is larger than 500 KB without compression.',
      '<b>Waterfall.</b> Print one bar per phase, scaled so that the total fits in 60 characters, with the milliseconds next to each bar.',
      '<b>Diagnosis.</b> Name the biggest phase and give one suggestion for each case: slow DNS → resolver or TTL; long connect and TLS → distance, so use a CDN or edge; long wait → server work; long download → compression or a smaller page.',
      '<b>Compare.</b> Run it against three sites, or one site from two networks (home Wi-Fi and a phone hotspot). Write down which phase changes most and why.'
    ],
    starter: [
      'import socket, ssl, sys, time',
      'from urllib.parse import urlsplit',
      '',
      'def ms(t0):',
      '    return (time.perf_counter() - t0) * 1000',
      '',
      'def measure(url):',
      '    u = urlsplit(url)',
      '    host, port = u.hostname, u.port or 443',
      '    path = u.path or "/"',
      '    t = {}',
      '',
      '    t0 = time.perf_counter()',
      '    info = socket.getaddrinfo(host, port, socket.AF_INET)',
      '    ip = info[0][4][0]',
      '    t["dns"] = ms(t0)',
      '',
      '    # TODO: time socket.create_connection((ip, port)) -> t["tcp"]',
      '    # TODO: time the TLS handshake (wrap_socket)    -> t["tls"]',
      '    # TODO: send the GET request, time the first byte -> t["wait"]',
      '    # TODO: read until the server closes              -> t["download"]',
      '    return ip, t',
      '',
      'def waterfall(t, width=60):',
      '    total = sum(t.values())',
      '    for name, v in t.items():',
      '        bar = "#" * max(1, round(v / total * width))',
      '        print(f"{name:>9} {bar} {v:.0f} ms")',
      '    print(f"{\'total\':>9} {total:.0f} ms")',
      '',
      'def diagnose(t):',
      '    worst = max(t, key=t.get)',
      '    # TODO: one suggestion per phase (see step 8)',
      '    print("fix first:", worst)',
      '',
      'if __name__ == "__main__":',
      '    url = sys.argv[1] if len(sys.argv) > 1 else "https://example.com/"',
      '    ip, t = measure(url)',
      '    print("connected to", ip)',
      '    waterfall(t)',
      '    diagnose(t)'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Repeat and summarise:</b> run 10 measurements, and report the median and the slowest (a rough p90) for each phase. Notice how much DNS drops after the first run, thanks to caching.',
      '<b>Reuse the connection:</b> send a second request on the same TLS connection (<code>Connection: keep-alive</code>) and show which phases disappear.',
      '<b>Latency budget:</b> add a <code>--budget 1000</code> option. Print how many milliseconds are left, and turn the output red when the total goes over.',
      '<b>Compare with curl:</b> run <code>curl -o /dev/null -s -w</code> with the same five timers and check that your numbers are close. Explain any difference.'
    ]
  }
};
