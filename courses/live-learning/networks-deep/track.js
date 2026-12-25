/* Computer Networks Deep Dive track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Hosts use .example names and documentation address ranges; all figures are examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Layers and addressing',
      rows: [
        ['Encapsulation', 'HTTP inside TCP inside IP inside an Ethernet frame; each layer adds a header'],
        ['Header sizes', 'TCP 20 B, IPv4 20 B (IPv6 40 B), Ethernet 14 B + 4 B FCS'],
        ['MTU / MSS', 'MTU 1500 on Ethernet; MSS = MTU − 40 = 1460 for IPv4'],
        ['CIDR', '/n = first n bits are the network; usable hosts = 2^(32 − n) − 2 (AWS: − 5)'],
        ['Private ranges', '10.0.0.0/8 · 172.16.0.0/12 · 192.168.0.0/16'],
        ['Routing', 'Longest prefix match wins; 0.0.0.0/0 is the default route']
      ]
    },
    {
      h: 'DNS',
      rows: [
        ['Resolution', 'Stub → recursive resolver → root → TLD → authoritative; answers cached for the TTL'],
        ['Records', 'A (IPv4) · AAAA (IPv6) · CNAME (alias) · MX (mail) · TXT · NS · HTTPS'],
        ['<code>dig +trace name</code>', 'Walk the delegation yourself and see which step fails'],
        ['<code>dig @ns1.zone name</code>', 'Ask the authoritative server directly, skipping caches'],
        ['Cutover', 'Lower the TTL one old TTL ahead, switch, keep the old server, raise the TTL later']
      ]
    },
    {
      h: 'TCP, TLS and HTTP',
      rows: [
        ['Handshake', 'SYN, SYN-ACK, ACK = 1 RTT; ack = next byte expected'],
        ['Socket', '4-tuple: src IP, src port, dst IP, dst port'],
        ['TLS 1.3', '1 RTT: key shares in the Hellos, then everything encrypted; serve the full chain'],
        ['HTTP/2', 'Many streams on one TCP connection; a lost packet stalls all streams'],
        ['HTTP/3', 'QUIC over UDP 443, TLS built in, 1 RTT setup, loss stalls one stream only'],
        ['Speed', 'Throughput ≤ cwnd ÷ RTT; BDP = bandwidth × RTT']
      ]
    },
    {
      h: 'Debugging commands',
      rows: [
        ['<code>curl -w</code>', 'time_namelookup, _connect, _appconnect, _starttransfer, _total (cumulative)'],
        ['<code>ss -tin</code>', 'Sockets with state, rtt, cwnd and retransmissions'],
        ['<code>mtr -rwc 20 host</code>', 'Delay and loss per hop'],
        ['<code>ping -M do -s N</code>', 'Path MTU test: N + 28 bytes must fit'],
        ['<code>openssl s_client -showcerts</code>', 'TLS version, cipher and the chain the server really sends'],
        ['<code>tcpdump -ni eth0 -w f.pcap</code>', 'Capture with a filter; read gaps, dup ACKs, retransmissions, resets']
      ]
    },
    {
      h: 'Production rules of thumb',
      rows: [
        ['Count round trips', 'Far-away users: reuse connections and batch calls before moving regions'],
        ['Never block all ICMP', 'PMTUD needs “fragmentation needed” / Packet Too Big'],
        ['Timeout chain', 'Each hop keeps idle connections longer than the hop in front (backend 65 s > ALB 60 s)'],
        ['Keepalives', 'Long idle connections through NAT or firewalls need TCP keepalives'],
        ['Health checks', 'Interval × threshold = detection time; drain before stopping'],
        ['Certificates', 'Automate renewal, monitor chain and days left, test with a strict client']
      ]
    }
  ],
  project: {
    title: 'Build a Network Check Script',
    intro: 'Write <code>netcheck.sh</code>, one command that tells you <b>which layer</b> is slow or broken for a URL: DNS, TCP, TLS, server or download. You will use it in every incident from now on.',
    steps: [
      '<b>DNS.</b> Resolve the host with <code>dig +short</code>; print the addresses and fail clearly if there are none.',
      '<b>Phases.</b> Run curl with a <code>-w</code> format and turn the cumulative timers into DNS, TCP, TLS, server and download milliseconds.',
      '<b>Repeat.</b> Run it 5 times and print the median of each phase, so one slow sample does not fool you.',
      '<b>TLS.</b> With <code>openssl s_client</code>, print the TLS version, whether the chain verifies, and the days until the certificate expires.',
      '<b>HTTP version.</b> Print the HTTP version curl negotiated and whether the site advertises HTTP/3 in alt-svc.',
      '<b>Verdict.</b> Name the biggest phase and suggest the next tool: mtr for TCP, dig +trace for DNS, app logs for server time.'
    ],
    starter: [
      '#!/bin/sh',
      '# netcheck.sh: which layer is slow? usage: sh netcheck.sh https://shop.example.com/',
      'URL=${1:?usage: netcheck.sh URL}',
      'HOST=$(echo "$URL" | sed -E "s#https?://([^/:]+).*#\\1#")',
      '',
      'echo "== DNS"',
      'dig +short "$HOST" || exit 1',
      '',
      'echo "== Phases (ms)"',
      'curl -so /dev/null "$URL" -w "%{time_namelookup} %{time_connect} %{time_appconnect} %{time_starttransfer} %{time_total}\\n" \\',
      "  | awk '{printf \"dns %.0f tcp %.0f tls %.0f server %.0f total %.0f\\n\", $1*1000, ($2-$1)*1000, ($3-$2)*1000, ($4-$3)*1000, $5*1000}'",
      '',
      '# TODO: repeat 5 times and print medians',
      '# TODO: TLS version, chain verify, days left',
      '# TODO: HTTP version and alt-svc',
      '# TODO: verdict: biggest phase + next tool'
    ].join('\n'),
    lang: 'shell',
    done: [
      'Running it against a working HTTPS site prints all five phases in milliseconds',
      'A host that does not resolve gives a clear DNS error and a non-zero exit code',
      'The TLS section shows the version, “chain ok” or “chain broken”, and days until expiry',
      'The verdict names the largest phase and a matching next tool',
      'Medians come from at least 5 runs'
    ],
    stretch: [
      'Add <code>--json</code> output so a cron job can send results to a dashboard',
      'Run the script from two regions and print the difference per phase',
      'Add a path MTU probe with <code>ping -M do</code> for hosts that answer ping',
      'Warn when the server phase is more than 3 times the TCP phase'
    ]
  }
};
