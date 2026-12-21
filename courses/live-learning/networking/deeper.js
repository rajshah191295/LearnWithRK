/* Networking track — "Go deeper" notes for every lesson (core + advanced). */
window.LL_DEEPER = {
  'osi-layers': {
    facts: [
      ['OSI (7)', 'Physical · Data link · Network · Transport · Session · Presentation · Application'],
      ['TCP/IP (4)', 'Link · Internet (IP) · Transport (TCP/UDP) · Application'],
      ['Data units', 'frame (L2) → packet (L3) → segment / datagram (L4)'],
      ['Header sizes', 'Ethernet 14 B (+4 B FCS) · IPv4 20–60 B · IPv6 40 B · TCP 20–60 B · UDP 8 B'],
      ['Typical MTU', '1500 B Ethernet payload → 1460 B TCP payload (MSS) over IPv4']
    ],
    pitfalls: [
      'Treating OSI as how real stacks are built — the Internet runs TCP/IP; OSI is a vocabulary for talking about layers.',
      'Forgetting header overhead: every layer adds bytes, so small payloads are mostly headers.',
      'Mixing up switches (L2, MAC addresses) and routers (L3, IP addresses).',
      'Assuming TLS sits neatly in one OSI layer — it lives between transport and application.'
    ],
    uses: [
      'Troubleshooting bottom-up: link light → IP/route → port reachable → application response.',
      'Reading packet captures in Wireshark, which decodes each layer’s header in turn.',
      'Naming load balancers and firewalls as “L4” (ports) or “L7” (HTTP paths, headers).'
    ],
    interview: [
      { q: 'What is encapsulation?', a: 'Each layer wraps the data from the layer above with its own header (and the link layer adds a trailer), e.g. HTTP data inside a TCP segment inside an IP packet inside an Ethernet frame. The receiver strips them in reverse order.' },
      { q: 'Which layer does a router work at, and a switch?', a: 'A router forwards by IP address at layer 3; a classic switch forwards frames by MAC address at layer 2.' },
      { q: 'How do OSI and TCP/IP map?', a: 'TCP/IP’s application layer covers OSI layers 5–7, transport = 4, internet = 3, and link covers layers 1–2.' }
    ]
  },

  'ip-subnetting': {
    facts: [
      ['/24', 'mask 255.255.255.0 · 256 addresses · <b>254</b> usable hosts'],
      ['Usable hosts', '2<sup>(32 − prefix)</sup> − 2 (network + broadcast reserved; /31 and /32 are special)'],
      ['Network / broadcast', 'host bits all 0 / all 1, e.g. 192.168.1.0 and 192.168.1.255 for 192.168.1.0/24'],
      ['Private ranges', '10.0.0.0/8 · 172.16.0.0/12 · 192.168.0.0/16 (RFC 1918)'],
      ['Same subnet?', '<code>(ip AND mask) == (dest AND mask)</code> → deliver directly, else send to the gateway']
    ],
    pitfalls: [
      'Assigning the network or broadcast address to a host.',
      'Overlapping subnets between VPCs or offices, which breaks routing once they are connected.',
      'Thinking 172.16.0.0/12 is only 172.16.x.x — it spans 172.16.0.0 to 172.31.255.255.',
      'Sizing subnets exactly: cloud providers reserve extra addresses (AWS reserves 5 per subnet).'
    ],
    uses: [
      'Carving a VPC (e.g. 10.0.0.0/16) into public and private /24 subnets.',
      'Firewall and security-group rules written as CIDR blocks.',
      'Route summarisation: advertising one /16 instead of 256 /24s.'
    ],
    interview: [
      { q: 'How many usable hosts are in a /26?', a: '2<sup>6</sup> = 64 addresses, minus network and broadcast = <b>62</b> usable hosts.' },
      { q: 'How does a host decide whether to use its default gateway?', a: 'It ANDs its own address and the destination with its subnet mask; if the network parts match the destination is local (ARP for it directly), otherwise the packet goes to the gateway.' },
      { q: 'What does CIDR notation /20 mean?', a: 'The first 20 bits are the network prefix (mask 255.255.240.0), leaving 12 host bits = 4096 addresses.' }
    ]
  },

  'dns': {
    facts: [
      ['Port', 'UDP 53 (TCP 53 for large responses and zone transfers); DoT 853, DoH 443'],
      ['Path', 'stub → recursive resolver → root → TLD (.com) → authoritative server'],
      ['Records', 'A (IPv4) · AAAA (IPv6) · CNAME (alias) · MX (mail) · NS · TXT · PTR (reverse)'],
      ['Caching', 'every answer carries a <b>TTL</b>; resolvers and OSes cache it until it expires'],
      ['Root servers', '13 named root server identities (a–m), served by many anycast instances']
    ],
    pitfalls: [
      'Changing a record without lowering the TTL first, then waiting hours for caches to expire.',
      'Putting a CNAME at the zone apex (example.com) — not allowed alongside other records; use ALIAS/ANAME or A records.',
      'Blaming “DNS propagation” when a negative answer (NXDOMAIN) is being cached.',
      'Forgetting that the browser, OS and resolver each keep their own cache.'
    ],
    uses: [
      'Service discovery and failover via short TTLs and health-checked records.',
      'Load balancing and geo-routing by answering with different IPs per client.',
      'Email delivery (MX) and domain verification / SPF / DKIM (TXT).'
    ],
    interview: [
      { q: 'Recursive vs iterative resolution?', a: 'The client asks a recursive resolver for the final answer; the resolver then queries root, TLD and authoritative servers iteratively, each giving a referral to the next, and caches what it learns.' },
      { q: 'What happens when a TTL expires?', a: 'The cached record is discarded, so the next lookup goes back up the chain (often only to the authoritative server, since NS records for the TLD are still cached).' }
    ]
  },

  'tcp-handshake': {
    facts: [
      ['Handshake', 'SYN (seq=x) → SYN-ACK (seq=y, ack=x+1) → ACK (ack=y+1): 1 RTT before data'],
      ['Header', '20 B minimum, up to 60 B with options; UDP header is 8 B'],
      ['Teardown', 'FIN → ACK each way (often 3 segments when combined); TIME_WAIT lasts 2 × MSL'],
      ['Reliability', 'sequence numbers count bytes; lost data is retransmitted after a timeout or 3 duplicate ACKs'],
      ['Ports', '16-bit: 0–65535; well-known below 1024 (e.g. 22 SSH, 443 HTTPS)']
    ],
    pitfalls: [
      'Thinking seq numbers count packets — they count <b>bytes</b>, and SYN and FIN each consume one.',
      'Ignoring the handshake RTT: many short connections to a far server are slow; reuse connections.',
      'Running out of ephemeral ports from huge numbers of sockets in TIME_WAIT.',
      'Using TCP where late data is useless (live voice/video) — UDP avoids retransmission delay.'
    ],
    uses: [
      'Every HTTP/1.1 and HTTP/2, SSH, database and SMTP connection.',
      'UDP instead for DNS, VoIP, games, streaming and QUIC (HTTP/3).',
      'SYN cookies to survive SYN-flood attacks without storing half-open state.'
    ],
    interview: [
      { q: 'Why three messages and not two?', a: 'Each side must pick an initial sequence number and have the other acknowledge it; the third ACK confirms the server’s number and protects against old duplicate SYNs opening a connection.' },
      { q: 'TCP vs UDP?', a: 'TCP is connection-oriented, reliable, ordered and congestion-controlled; UDP just sends independent datagrams with an 8-byte header — lower latency and no guarantees.' },
      { q: 'What is TIME_WAIT for?', a: 'The side that closes first waits 2 × MSL so late segments from the old connection die out and its final ACK can be resent if lost.' }
    ]
  },

  'http': {
    facts: [
      ['Ports', '80 (HTTP) · 443 (HTTPS)'],
      ['Request', 'method + path + version, headers (Host, Accept, Cookie…), blank line, optional body'],
      ['Status classes', '1xx info · 2xx success · 3xx redirect · 4xx client error · 5xx server error'],
      ['Keep-alive', 'HTTP/1.1 reuses the TCP connection by default (<code>Connection: close</code> to stop)'],
      ['Idempotent', 'GET, HEAD, PUT, DELETE (safe to retry); POST is not']
    ],
    pitfalls: [
      'Returning 200 with an error message in the body — clients and caches rely on the status code.',
      'Confusing 401 (not authenticated) with 403 (authenticated but not allowed).',
      'Using GET for actions that change data; crawlers and prefetchers will trigger them.',
      'Cookies without <code>Secure</code>, <code>HttpOnly</code> and <code>SameSite</code> on session tokens.'
    ],
    uses: [
      'REST and JSON APIs, browsers, webhooks.',
      'Caching via <code>Cache-Control</code>, <code>ETag</code> and 304 Not Modified.',
      'Sessions via cookies (<code>Set-Cookie</code> → <code>Cookie</code>) or bearer tokens.'
    ],
    interview: [
      { q: 'What happens when you type a URL and press enter?', a: 'DNS lookup, TCP handshake (plus TLS for HTTPS), the browser sends an HTTP request, the server replies with status, headers and body, and the browser parses it and fetches sub-resources, reusing connections where it can.' },
      { q: 'Why is HTTP called stateless, and how do sites keep you logged in?', a: 'Each request is independent; state is carried by the client in cookies or tokens that the server checks on every request.' },
      { q: 'PUT vs POST?', a: 'PUT replaces the resource at a known URL and is idempotent; POST asks the server to process data (often creating a new resource) and repeating it may create duplicates.' }
    ]
  },

  'routing': {
    facts: [
      ['Lookup', '<b>longest-prefix match</b>: the most specific matching route wins'],
      ['Default route', '0.0.0.0/0 matches everything and is used only when nothing else does'],
      ['TTL', 'IPv4 TTL / IPv6 hop limit drops by 1 per router; at 0 the packet is dropped (ICMP Time Exceeded)'],
      ['Protocols', 'interior: OSPF, IS-IS · between networks (ASes): BGP'],
      ['Per hop', 'routers rewrite the L2 frame each hop; source and destination IPs stay the same (without NAT)']
    ],
    pitfalls: [
      'Expecting the “shortest” route to win — prefix length decides first, metrics only among equal prefixes.',
      'Asymmetric routing: replies return by another path and stateful firewalls drop them.',
      'Routing loops when tables disagree; TTL is what stops packets circling forever.',
      'Forgetting a return route — the packet arrives but the reply has nowhere to go.'
    ],
    uses: [
      '<code>traceroute</code> exploits TTL expiry to reveal each hop.',
      'Cloud route tables sending 0.0.0.0/0 to an internet or NAT gateway.',
      'BGP rerouting around failed links across the internet.'
    ],
    interview: [
      { q: 'A packet to 10.1.2.3 matches 10.0.0.0/8 and 10.1.0.0/16. Which route is used?', a: 'The /16, because longest-prefix match prefers the more specific route.' },
      { q: 'How does traceroute work?', a: 'It sends probes with TTL 1, 2, 3 …; each router that decrements TTL to 0 returns ICMP Time Exceeded, revealing its address hop by hop.' }
    ]
  },

  'nat': {
    facts: [
      ['Translation', 'outbound: rewrite source IP:port; inbound replies: rewrite destination back via the table'],
      ['Ports per IP', '~64k usable source ports per public IP per protocol and destination'],
      ['Entry lifetime', 'TCP entries live for the connection; UDP entries expire after an idle timeout (often 30–180 s)'],
      ['Port forward', 'static DNAT rule: public IP:port → private IP:port'],
      ['P2P helpers', 'STUN (UDP/TCP 3478) discovers the public mapping; TURN relays when hole punching fails']
    ],
    pitfalls: [
      'Treating NAT as a firewall — it blocks unsolicited inbound only as a side effect; use real filtering rules.',
      'Long-idle UDP or TCP flows silently dropped when the mapping expires; send keepalives.',
      'Carrier-grade NAT (double NAT) breaking port forwarding and some games or VPNs.',
      'Protocols that embed IP addresses in the payload (FTP, SIP) need NAT helpers (ALGs).'
    ],
    uses: [
      'Home routers sharing one ISP address across every device.',
      'Cloud NAT gateways giving private subnets outbound-only internet access.',
      'Kubernetes and Docker port publishing (<code>-p 8080:80</code>) via DNAT rules.',
      'WebRTC calls using ICE with STUN and TURN to cross NATs.'
    ],
    interview: [
      { q: 'How does a NAT know which private host a reply belongs to?', a: 'It keeps a translation table keyed by the public port (plus remote address); an inbound packet’s destination port is looked up and rewritten to the stored private IP:port.' },
      { q: 'SNAT vs DNAT?', a: 'SNAT rewrites the source address (outbound sharing, masquerading); DNAT rewrites the destination (port forwarding, load balancing to a private server).' },
      { q: 'Why is peer-to-peer hard behind NAT?', a: 'Neither side has a mapping for the other’s first packet, so it is dropped. Hole punching has both sides send outbound first to create mappings; if the NAT type prevents it, traffic goes through a TURN relay.' }
    ]
  },

  'tcp-congestion': {
    facts: [
      ['Send limit', 'in flight ≤ min(cwnd, receiver window rwnd)'],
      ['Slow start', 'cwnd += 1 MSS per ACK → doubles each RTT until ssthresh'],
      ['AIMD', '+1 MSS per RTT; on 3 dup ACKs ssthresh = cwnd/2 (Reno fast recovery)'],
      ['Timeout', 'RTO → ssthresh = cwnd/2 and cwnd = 1 MSS (back to slow start)'],
      ['Modern defaults', 'initial cwnd 10 MSS (RFC 6928); Linux uses CUBIC; BBR models bandwidth and RTT instead of reacting to loss']
    ],
    pitfalls: [
      'Confusing flow control (rwnd, protects the receiver) with congestion control (cwnd, protects the network).',
      'Assuming more bandwidth always means faster: on high-RTT links throughput ≈ cwnd / RTT.',
      'Treating loss as always meaning congestion — on Wi-Fi or radio links it often doesn’t, which hurts loss-based algorithms.',
      'Opening many parallel connections to “beat” congestion control, which is unfair to other flows.'
    ],
    uses: [
      'Every TCP connection; tunable per socket on Linux (<code>TCP_CONGESTION</code>) and system-wide via <code>net.ipv4.tcp_congestion_control</code>.',
      'BBR on large content and video delivery networks to cut latency and queueing.',
      'QUIC implements its own congestion control (often CUBIC or BBR) in user space.'
    ],
    interview: [
      { q: 'Why is it called slow start if it grows exponentially?', a: 'Because it starts from a tiny window (1–10 MSS) instead of blasting the full receiver window; the doubling is how it quickly discovers capacity.' },
      { q: 'What does AIMD achieve?', a: 'Additive increase probes gently for spare bandwidth and multiplicative decrease backs off sharply on loss; together they make competing flows converge to a fair, stable share.' },
      { q: 'What changes on a timeout vs 3 duplicate ACKs?', a: 'Duplicate ACKs mean data is still flowing, so Reno halves cwnd and continues (fast recovery); a timeout suggests heavy congestion, so cwnd resets to 1 MSS and slow start begins again.' }
    ]
  },

  'http2-http3': {
    facts: [
      ['HTTP/1.1', 'text protocol; one outstanding response per connection; browsers open ~6 connections per host'],
      ['HTTP/2', 'binary frames, multiplexed streams over one TCP connection, HPACK header compression'],
      ['HTTP/3', 'HTTP over QUIC on UDP 443; per-stream ordering, QPACK headers, TLS 1.3 built in'],
      ['Setup', 'TCP + TLS 1.3 = 2 RTT · QUIC = 1 RTT · 0-RTT on resumption'],
      ['Migration', 'QUIC connection IDs let a connection survive a client IP change (Wi-Fi → mobile)']
    ],
    pitfalls: [
      'Expecting HTTP/2 to beat HTTP/1.1 on lossy links — one lost TCP segment stalls every stream.',
      'Keeping HTTP/1.1 hacks (domain sharding, sprite sheets) that hurt HTTP/2 connection reuse.',
      '0-RTT data can be replayed by an attacker; only allow it for idempotent requests.',
      'Networks that block or throttle UDP 443 — clients must fall back to HTTP/2 over TCP.'
    ],
    uses: [
      'Browsers negotiate HTTP/2 via TLS ALPN and discover HTTP/3 via the <code>Alt-Svc</code> header or DNS HTTPS records.',
      'gRPC runs on HTTP/2 streams.',
      'Large CDNs and mobile apps adopt HTTP/3 for lossy, high-latency mobile networks.'
    ],
    interview: [
      { q: 'What is head-of-line blocking, and which versions suffer it?', a: 'A stalled item holds up everything queued behind it. HTTP/1.1 has it at the HTTP level (one response at a time per connection); HTTP/2 removes that but still has it at the TCP level; HTTP/3 avoids both because QUIC orders data per stream.' },
      { q: 'Why is QUIC built on UDP rather than a new transport protocol?', a: 'Middleboxes and OS kernels only reliably pass TCP and UDP, so QUIC runs over UDP and implements reliability, congestion control and encryption in user space, where it can also evolve quickly.' }
    ]
  }
};
