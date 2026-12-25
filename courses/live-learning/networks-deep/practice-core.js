/* Computer Networks Deep Dive track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons in core.js. Addresses use private and documentation ranges. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'layers-encapsulation': {
    quiz: [
      { q: 'An app sends 120 bytes over TCP/IPv4 on Ethernet (no options). How many bytes go on the wire, counting the 14-byte header and 4-byte FCS?', o: ['140', '160', '178', '1500'], a: 2,
        why: '120 + 20 (TCP) + 20 (IP) + 14 + 4 (Ethernet) = 178. The MTU (1500) is a maximum, not a fixed size.' },
      { q: 'What does a router change when it forwards a packet to the next hop?', o: ['The TCP port numbers', 'The Ethernet frame (MAC addresses), and it lowers the IP TTL', 'The destination IP address', 'Nothing at all'], a: 1,
        why: 'The frame is rebuilt for every hop with new MAC addresses. The IP addresses stay the same end to end (unless NAT rewrites them).' },
      { q: 'Ethernet MTU is 1500. What is the usual TCP MSS over IPv4 without options?', o: ['1460', '1500', '1480', '1440'], a: 0,
        why: 'MSS = MTU − IP header (20) − TCP header (20) = 1460. With IPv6 (40-byte header) it is 1440.' },
      { q: 'Which layer puts port numbers on a message?', o: ['Link (Ethernet)', 'Network (IP)', 'Application (HTTP)', 'Transport (TCP or UDP)'], a: 3,
        why: 'Ports belong to the transport layer: they tell the receiving host which program the data is for. IP addresses only reach the host.' }
    ],
    tryit: {
      task: '<b>Count the segments.</b> A server sends a 10,000-byte reply over TCP on a path with MTU 1500 (IPv4, no options). How many full-size segments and how many bytes in the last one? Write it as a small shell calculation.',
      hint: 'First get the MSS: MTU minus the IP and TCP headers. Then use integer division and the remainder.',
      solution: [
        'MTU=1500',
        'MSS=$((MTU - 20 - 20))        # 1460',
        'echo "full: $((10000 / MSS))"  # 6',
        'echo "last: $((10000 % MSS))"  # 1240',
        '# 6 x 1460 + 1240 = 10000 -> 7 segments'
      ].join('\n'),
      lang: 'shell'
    }
  },
  'ip-subnets': {
    quiz: [
      { q: 'How many usable host addresses does a classic /26 subnet have?', o: ['64', '62', '30', '126'], a: 1,
        why: '6 host bits give 2^6 = 64 addresses, minus the network and broadcast addresses = 62. (AWS reserves 5 per subnet, leaving 59.)' },
      { q: 'A host is 10.20.1.37/24. Which address is in its own subnet?', o: ['10.20.2.37', '10.21.1.37', '10.20.1.200', '192.168.1.37'], a: 2,
        why: 'With /24 the first three numbers name the network: 10.20.1.x. Only 10.20.1.200 shares them.' },
      { q: 'A route table has 10.20.0.0/16 via router A and 10.20.1.0/24 via router B. Where does a packet to 10.20.1.9 go?', o: ['Router A, because it was added first', 'Router B, the longest (most specific) matching prefix', 'Both, alternating', 'The default route'], a: 1,
        why: 'Both prefixes match, and routing always picks the longest match. /24 is more specific than /16.' },
      { q: 'Which range is private (not routed on the public internet)?', o: ['172.16.0.0/12', '8.8.8.0/24', '100.0.0.0/8', '203.0.113.0/24'], a: 0,
        why: 'RFC 1918 private ranges are 10/8, 172.16/12 and 192.168/16. 203.0.113.0/24 is reserved for documentation, not for private networks.' }
    ],
    tryit: {
      task: '<b>Plan a VPC.</b> You get 10.30.0.0/16 for a new project and need 4 subnets (2 public, 2 private) with room for about 1,000 hosts each. Which prefix length, and which ranges?',
      hint: 'Find the smallest power of two above 1,000 + a few reserved addresses, then turn the host bits into a prefix.',
      solution: [
        '# 1,000 hosts -> 2^10 = 1,024 addresses -> /22',
        '# a /22 holds 1,024 - 5 (AWS) = 1,019 usable',
        '10.30.0.0/22    public-a',
        '10.30.4.0/22    public-c',
        '10.30.8.0/22    private-a',
        '10.30.12.0/22   private-c',
        '# 10.30.16.0 and up stays free for later'
      ].join('\n'),
      lang: 'shell'
    }
  },
  'dns-resolution': {
    quiz: [
      { q: 'Who walks the root → TLD → authoritative chain for your laptop?', o: ['Your laptop’s browser', 'The root servers', 'The recursive resolver', 'The authoritative server'], a: 2,
        why: 'The stub on your laptop asks one recursive resolver, which does the walk and caches the results.' },
      { q: 'An answer was cached with TTL 3600. Another user asks 1200 seconds later. What happens?', o: ['The resolver walks the tree again', 'Cache hit, served with TTL 2400', 'Cache hit, served with TTL 3600', 'The query fails until the TTL ends'], a: 1,
        why: 'The resolver serves the cached answer and counts the TTL down: 3600 − 1200 = 2400 seconds left.' },
      { q: 'What do the root servers answer for www.example.com?', o: ['The A record', 'NXDOMAIN', 'The mail server', 'A referral to the com. TLD servers'], a: 3,
        why: 'Root servers only know who runs each top-level domain, so they answer with a referral.' },
      { q: 'Which record type gives an IPv6 address?', o: ['AAAA', 'A', 'MX', 'CNAME'], a: 0,
        why: 'A is IPv4, AAAA is IPv6, MX names mail servers, CNAME makes one name an alias for another.' }
    ],
    tryit: {
      task: '<b>Find the broken step.</b> <code>shop.example.com</code> does not resolve for anyone. Which commands show where the walk fails, and what do you look for?',
      hint: 'Follow the referrals yourself, then ask the authoritative servers directly.',
      solution: [
        'dig +trace shop.example.com',
        '# root -> com. -> example.com. : which step has no answer?',
        'dig NS example.com +short          # who is authoritative',
        'dig @ns1.example.com shop.example.com',
        '# NXDOMAIN here -> the record is missing in the zone',
        '# timeout here  -> the name server is down or wrong'
      ].join('\n'),
      lang: 'shell'
    }
  },
  'tcp-handshake': {
    quiz: [
      { q: 'The client sends SYN with seq=1000. What ack number does the SYN-ACK carry?', o: ['1000', '1001', '0', 'The server’s own sequence number'], a: 1,
        why: 'ack is the next byte expected. A SYN counts as one byte, so the server acks 1001.' },
      { q: 'What uniquely identifies a TCP connection on a host?', o: ['The server port', 'The client IP address', 'The 4-tuple: source and destination IPs and ports', 'The sequence number'], a: 2,
        why: 'Many connections share the server port 443; only the full 4-tuple (plus the protocol) tells them apart.' },
      { q: 'The client sent bytes 1001 to 1517. Which ack confirms all of them?', o: ['ack=1518', 'ack=1517', 'ack=517', 'ack=1001'], a: 0,
        why: 'ack names the next byte expected: after 1517 comes 1518.' },
      { q: 'Why does a client keep sockets in TIME_WAIT after closing?', o: ['To keep the server busy', 'Because it forgot to close them', 'To reuse the TLS session', 'So delayed packets cannot be mistaken for a new connection on the same 4-tuple'], a: 3,
        why: 'TIME_WAIT reserves the tuple for a while (60 s on Linux) and lets the last ACK be resent if lost. Many TIME_WAIT sockets after closes are normal.' }
    ],
    tryit: {
      task: '<b>Who is connected?</b> On a Linux web server, list the established connections to port 443 and count how many come from each client IP.',
      hint: '<code>ss</code> can filter by state and port; with a state filter the peer address is the fourth column.',
      solution: [
        "ss -Htn state established '( sport = :443 )' \\",
        "  | awk '{print $4}' | cut -d: -f1 \\",
        '  | sort | uniq -c | sort -rn | head',
        '# (IPv4 peers; IPv6 addresses contain colons too)',
        '# top lines = busiest client IPs'
      ].join('\n'),
      lang: 'shell'
    }
  }
});
