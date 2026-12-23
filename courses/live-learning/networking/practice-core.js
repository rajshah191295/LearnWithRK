/* Networking track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (scenes.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'osi-layers': {
    quiz: [
      { q: 'On the way <b>down</b> the sender’s stack, what does each layer do to the data from the layer above?', o: ['Removes the header of the layer above', 'Wraps it in its own header (and the link layer also adds a trailer)', 'Encrypts it', 'Splits it into bits straight away'], a: 1,
        why: 'This is encapsulation: HTTP data goes inside a TCP segment, inside an IP packet, inside an Ethernet frame with an FCS trailer.' },
      { q: 'Which header carries the <b>port numbers</b> 51514 → 80?', o: ['Ethernet', 'IP', 'TCP', 'HTTP'], a: 2,
        why: 'Ports belong to the transport layer. IP carries addresses, Ethernet carries MAC addresses.' },
      { q: 'What is the unit called at the <b>Internet</b> (IP) layer?', o: ['Frame', 'Segment', 'Packet', 'Bit'], a: 2,
        why: 'Transport → segment, Internet → packet, Link → frame, and the wire carries bits.' },
      { q: 'How do the 7 OSI layers map to TCP/IP’s 4?', o: ['OSI 5–7 → Application, 4 → Transport, 3 → Internet, 1–2 → Link', 'One to one, plus three spare layers', 'OSI 1–3 → Application, 4–7 → Link', 'OSI 7 → Application only; 1–6 → Link'], a: 0,
        why: 'Session, Presentation and Application collapse into TCP/IP’s Application layer; Data link and Physical become Link.' }
    ],
    tryit: {
      task: 'Write <code>wire_size(payload)</code> that returns the bytes on the wire for one TCP/IPv4 packet over Ethernet: Ethernet header 14 B, IPv4 20 B, TCP 20 B, FCS 4 B. Print the size and the share that is header for <code>len("GET / HTTP/1.1")</code> bytes and for 1,460 bytes.',
      hint: 'Overhead is 14 + 20 + 20 + 4 = 58 B. Share = overhead / total.',
      solution: [
        'HDR = {"eth": 14, "ip": 20, "tcp": 20, "fcs": 4}',
        '',
        'def wire_size(payload):',
        '    return payload + sum(HDR.values())',
        '',
        'for p in (len("GET / HTTP/1.1"), 1460):',
        '    total = wire_size(p)',
        '    share = (total - p) / total',
        '    print(p, total, f"{share:.0%} header")',
        '# 14 72 81% header',
        '# 1460 1518 4% header'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ip-subnetting': {
    quiz: [
      { q: 'What is the network address of <b>192.168.1.130/26</b>?', o: ['192.168.1.0', '192.168.1.128', '192.168.1.130', '192.168.1.192'], a: 1,
        why: '130 AND 192 = 128. The mask zeroes the 6 host bits, leaving 192.168.1.128.' },
      { q: 'How many usable hosts does a <b>/26</b> have?', o: ['64', '62', '26', '254'], a: 1,
        why: '32 − 26 = 6 host bits → 2⁶ = 64 addresses, minus the network and broadcast addresses = 62.' },
      { q: 'Host 192.168.1.130/26 sends to <b>192.168.1.200</b>. What happens?', o: ['It is delivered directly on the LAN', 'It is dropped as a private address', 'It is sent to the default gateway, because 200 AND 192 = 192 ≠ 128', 'It is sent to the broadcast address'], a: 2,
        why: 'The destination masks to 192.168.1.192, a different /26, so the host hands it to the gateway.' },
      { q: 'Which of these is <b>not</b> a private (RFC 1918) range?', o: ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', '203.0.113.0/24'], a: 3,
        why: '203.0.113.0/24 is a documentation range, not one of the three private blocks reused inside LANs.' }
    ],
    tryit: {
      task: 'Using Python’s <code>ipaddress</code> module, print the network, broadcast, first and last usable host and host count for <code>192.168.1.130/26</code>. Then write <code>same_net(a, b, prefix)</code> and check .150 (direct) and .200 (via gateway).',
      hint: '<code>ipaddress.ip_interface("192.168.1.130/26").network</code> gives the network; <code>list(net.hosts())</code> gives the usable hosts.',
      solution: [
        'import ipaddress as ipa',
        '',
        'net = ipa.ip_interface("192.168.1.130/26").network',
        'hosts = list(net.hosts())',
        'print(net, net.broadcast_address)  # .128/26 .191',
        'print(hosts[0], hosts[-1], len(hosts))  # .129 .190 62',
        '',
        'def same_net(a, b, prefix):',
        '    na = ipa.ip_network(f"{a}/{prefix}", strict=False)',
        '    return ipa.ip_address(b) in na',
        '',
        'print(same_net("192.168.1.130", "192.168.1.150", 26))  # True',
        'print(same_net("192.168.1.130", "192.168.1.200", 26))  # False'
      ].join('\n'),
      lang: 'python'
    }
  },

  'dns': {
    quiz: [
      { q: 'In what order does a recursive resolver with an empty cache ask servers?', o: ['Authoritative → TLD → root', 'Root → TLD (.com) → authoritative', 'TLD → root → authoritative', 'It asks all three at once'], a: 1,
        why: 'The root refers it to the .com servers, which refer it to example.com’s own name server, which holds the record.' },
      { q: 'The record has TTL 3600 and the same name is asked again 58 s later. What happens?', o: ['The whole walk repeats', 'The answer is refused until the TTL ends', 'The browser asks the root directly', 'The resolver answers from cache with TTL 3542'], a: 3,
        why: 'The cached record is still valid; its remaining TTL is 3600 − 58 = 3542 s and the query takes about 0 ms.' },
      { q: 'Which record type maps a name to an <b>IPv6</b> address?', o: ['AAAA', 'A', 'CNAME', 'MX'], a: 0,
        why: 'A is IPv4, AAAA is IPv6, CNAME is an alias, MX names the mail server.' },
      { q: 'What do the root and TLD servers send back to the resolver?', o: ['The final IP address', 'An error', 'A referral: the name servers to ask next', 'A copy of the whole zone'], a: 2,
        why: 'They do not know the answer; they delegate by pointing to the next level’s name servers (NS records).' }
    ],
    tryit: {
      task: 'Simulate a resolver cache. Write <code>lookup(name, now)</code> that returns <code>(ip, ttl_left, ms)</code>: on a miss it “walks” (48 ms) and caches the record with TTL 3600; on a hit it returns the remaining TTL and 0 ms. Check the lesson: lookup at t=0 and at t=58.',
      hint: 'Store <code>cache[name] = (ip, expires_at)</code>. A hit is when <code>now &lt; expires_at</code>; TTL left = <code>expires_at - now</code>.',
      solution: [
        'ZONE = {"example.com": ("203.0.113.10", 3600)}',
        'cache = {}',
        '',
        'def lookup(name, now):',
        '    if name in cache and now < cache[name][1]:',
        '        ip, exp = cache[name]',
        '        return ip, exp - now, 0          # hit',
        '    ip, ttl = ZONE[name]                 # root -> TLD -> auth',
        '    cache[name] = (ip, now + ttl)',
        '    return ip, ttl, 48',
        '',
        'print(lookup("example.com", 0))   # (..10, 3600, 48)',
        'print(lookup("example.com", 58))  # (..10, 3542, 0)',
        'print(lookup("example.com", 3600))  # expired: 48 ms'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tcp-handshake': {
    quiz: [
      { q: 'The client sends SYN seq=1000. What <b>ack</b> number does the SYN-ACK carry?', o: ['1000', '1001', '5000', '5001'], a: 1,
        why: 'The ACK number is the next byte expected. A SYN counts as one byte, so the server expects 1001.' },
      { q: 'Segment B (seq 1101) is lost and C (seq 1201) arrives. What does the server ACK?', o: ['ack=1301', 'ack=1201', 'ack=1101 again (a duplicate ACK)', 'Nothing until B arrives'], a: 2,
        why: 'TCP acknowledges the next in-order byte it is missing. C is buffered, but the ACK stays at 1101 until B fills the gap.' },
      { q: 'After B is re-sent, why is a single <b>ack=1301</b> enough?', o: ['ACKs are cumulative: 1301 confirms every byte before it, B and C', 'The server forgot C', 'Only the last segment needs an ACK', 'The client asked for it'], a: 0,
        why: 'A cumulative ACK says “I have everything up to 1300”, which covers both B and the buffered C.' },
      { q: 'What does UDP do when a datagram is lost?', o: ['Resends it after a timeout', 'Asks the sender with a NAK', 'Nothing — it is simply gone', 'Closes the connection'], a: 2,
        why: 'UDP has no handshake, no ACKs and no retransmission. Any recovery is up to the application.' }
    ],
    tryit: {
      task: 'Write <code>acks(segments, lost)</code> that simulates the receiver. <code>segments</code> is a list of <code>(seq, length)</code> sent in order; <code>lost</code> is a set of <b>positions</b> in that list that never arrive. Return the ACK number sent after each arriving segment (cumulative, buffering out-of-order data). Check the lesson: start 1001, three 100-byte segments, B lost.',
      hint: 'Keep <code>expected</code> and a buffer of out-of-order segments. When a segment fills the gap, advance <code>expected</code> through any buffered ones.',
      solution: [
        'def acks(segments, lost, expected=1001):',
        '    buf, out = {}, []',
        '    for i, (seq, n) in enumerate(segments):',
        '        if i in lost:',
        '            continue',
        '        buf[seq] = n',
        '        while expected in buf:',
        '            expected += buf.pop(expected)',
        '        out.append(expected)',
        '    return out',
        '',
        'segs = [(1001, 100), (1101, 100), (1201, 100)]',
        'print(acks(segs, {1}))       # [1101, 1101]',
        'resend = segs + [(1101, 100)]',
        'print(acks(resend, {1}))     # [1101, 1101, 1301]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'http': {
    quiz: [
      { q: 'What ends the headers of an HTTP/1.1 request?', o: ['A Content-Length header', 'An empty line', 'The closing of the TCP connection', 'A semicolon'], a: 1,
        why: 'Headers are lines of text; a blank line (CRLF CRLF) marks the end. A body, if any, follows.' },
      { q: 'How does the client know the body is 1256 bytes long?', o: ['The server closes the connection after it', 'From the status code', 'It guesses from the HTML', 'From the <code>Content-Length: 1256</code> header'], a: 3,
        why: 'Content-Length tells the reader exactly how many body bytes to read, which also lets the connection be reused.' },
      { q: 'Why does the second request send <code>Cookie: sid=a1b2</code>?', o: ['The server set it with <code>Set-Cookie</code> in the first response', 'curl invents it', 'It is part of every GET request', 'TLS adds it'], a: 0,
        why: 'The first response contained Set-Cookie; the client stores it and sends it back on later requests to that site.' },
      { q: 'A response is <b>503 Service Unavailable</b>. Whose problem is it?', o: ['The client’s: fix the request', 'Nobody’s: it is a redirect', 'The server’s side: 5xx means a server error', 'It means success with no body'], a: 2,
        why: '2xx success, 3xx redirect, 4xx client error, 5xx server error. A 503 usually means overloaded or down for maintenance.' }
    ],
    tryit: {
      task: 'Write <code>parse_response(raw)</code> that splits a raw HTTP/1.1 response into <code>(status_code, headers_dict, body)</code>, and <code>family(code)</code> that returns "success", "redirect", "client error" or "server error". Test with a small 200 and a 404 response.',
      hint: 'Split once on <code>"\\r\\n\\r\\n"</code> into head and body. The first head line is the status line: <code>"HTTP/1.1 200 OK"</code>.',
      solution: [
        'def parse_response(raw):',
        '    head, body = raw.split("\\r\\n\\r\\n", 1)',
        '    lines = head.split("\\r\\n")',
        '    code = int(lines[0].split()[1])',
        '    hdrs = dict(l.split(": ", 1) for l in lines[1:])',
        '    return code, hdrs, body',
        '',
        'def family(code):',
        '    return {2: "success", 3: "redirect",',
        '            4: "client error",',
        '            5: "server error"}[code // 100]',
        '',
        'raw = ("HTTP/1.1 404 Not Found\\r\\n"',
        '       "Content-Length: 18\\r\\n\\r\\n"',
        '       "<h1>Not Found</h1>")',
        'code, h, body = parse_response(raw)',
        'print(code, family(code), h["Content-Length"])',
        '# 404 client error 18'
      ].join('\n'),
      lang: 'python'
    }
  },

  'routing': {
    quiz: [
      { q: 'R1 has routes 0.0.0.0/0, 10.1.0.0/16 and 10.1.2.0/24. Which is used for <b>10.1.2.7</b>?', o: ['0.0.0.0/0, because it is first', '10.1.0.0/16, because it is in the middle', '10.1.2.0/24, the longest matching prefix', 'All three, round robin'], a: 2,
        why: 'All three match, and the router picks the most specific one: /24 beats /16 beats /0.' },
      { q: 'A packet leaves with TTL 64 and crosses 3 routers. What TTL does it arrive with?', o: ['64', '63', '61', '67'], a: 2,
        why: 'Each router subtracts 1: 64 − 3 = 61.' },
      { q: 'How does <code>traceroute</code> discover each hop?', o: ['It asks every router for its table', 'It sends probes with TTL 1, 2, 3… and each router that drops one replies with ICMP time exceeded', 'It reads the DNS records of each router', 'It pings the destination many times'], a: 1,
        why: 'A probe whose TTL reaches 0 is dropped, and that router reports back — revealing the path one hop at a time.' },
      { q: 'The R1–R2 link fails and the /24 route is withdrawn. Where does traffic for 10.1.2.7 go now?', o: ['Nowhere: it is dropped', 'Via R4, because /16 is now the longest match', 'Back to the laptop', 'To the ISP default route'], a: 1,
        why: 'With the /24 gone, the /16 via R4 is the most specific remaining route, so packets reroute through R4.' }
    ],
    tryit: {
      task: 'Write <code>next_hop(table, dst)</code> that does longest-prefix matching. <code>table</code> is a list of <code>(prefix, next_hop)</code>. Use R1’s table from the lesson, check 10.1.2.7 and 8.8.4.4, then delete the /24 route and check 10.1.2.7 again.',
      hint: 'With <code>ipaddress</code>, keep the routes where <code>ip_address(dst) in ip_network(prefix)</code> and pick the one with the largest <code>prefixlen</code>.',
      solution: [
        'import ipaddress as ipa',
        '',
        'def next_hop(table, dst):',
        '    d = ipa.ip_address(dst)',
        '    hits = [(ipa.ip_network(p), hop)',
        '            for p, hop in table',
        '            if d in ipa.ip_network(p)]',
        '    return max(hits, key=lambda h: h[0].prefixlen)[1]',
        '',
        'r1 = [("0.0.0.0/0", "ISP"),',
        '      ("10.1.0.0/16", "R4"),',
        '      ("10.1.2.0/24", "R2")]',
        'print(next_hop(r1, "10.1.2.7"))      # R2',
        'print(next_hop(r1, "8.8.4.4"))       # ISP',
        'print(next_hop(r1[:2], "10.1.2.7"))  # R4'
      ].join('\n'),
      lang: 'python'
    }
  }
});
