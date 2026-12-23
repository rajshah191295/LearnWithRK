/* Networking track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tcp-vs-udp': {
    quiz: [
      { q: 'Update #3 is lost. Over <b>TCP</b>, why do #4–#6 not reach the game straight away?', o: ['TCP drops them as duplicates', 'TCP hands bytes to the app in order, so they wait in the buffer until #3 is resent', 'The sender stops sending until #3 is ACKed', 'UDP traffic is using the bandwidth'], a: 1,
        why: 'This is head-of-line blocking: data that already arrived is held back behind the gap left by the lost segment.' },
      { q: 'In the lesson, what is the longest freeze the player sees over TCP, and over UDP?', o: ['250 ms and 100 ms', '200 ms and 50 ms', '340 ms and 290 ms', 'The same for both'], a: 0,
        why: 'TCP: #2 at 90 ms, then nothing until 340 ms (250 ms). UDP: #2 at 90 ms, then #4 at 190 ms (100 ms).' },
      { q: 'With 20 B of data over IPv4, how big is one UDP packet?', o: ['28 B', '40 B', '48 B', '60 B'], a: 2,
        why: '20 B data + 20 B IPv4 header + 8 B UDP header = 48 B. With TCP’s 20 B header it would be 60 B.' },
      { q: 'Why does the server code check <code>if n &lt;= last: continue</code>?', o: ['To ACK each packet', 'To slow the sender down', 'UDP can deliver old or duplicate datagrams, so stale updates must be ignored', 'To detect a closed connection'], a: 2,
        why: 'UDP gives no ordering. A sequence number lets the app keep only the newest position and drop anything older.' }
    ],
    tryit: {
      task: 'Write <code>deliver(n, every, delay, lost, rto)</code> that returns the time each update reaches the app over TCP and over UDP (use <code>None</code> for a lost UDP update). Then compute the longest gap for each. Check the lesson: 6 updates, every 50 ms, 40 ms delay, update index 2 lost, 200 ms timeout.',
      hint: 'Arrival = send time + delay (+ rto for the lost one on TCP). TCP delivery is the running maximum of arrivals, because nothing can overtake a missing update.',
      solution: [
        'def deliver(n, every, delay, lost, rto):',
        '    arr = [i * every + delay for i in range(n)]',
        '    arr[lost] += rto                 # TCP resend',
        '    tcp, top = [], 0',
        '    for t in arr:',
        '        top = max(top, t)',
        '        tcp.append(top)',
        '    udp = [None if i == lost else t',
        '           for i, t in enumerate(arr)]',
        '    return tcp, udp',
        '',
        'def gap(times):',
        '    got = [t for t in times if t is not None]',
        '    return max(b - a for a, b in zip(got, got[1:]))',
        '',
        'tcp, udp = deliver(6, 50, 40, 2, 200)',
        'print(tcp, gap(tcp))  # [40, 90, 340, ...] 250',
        'print(udp, gap(udp))  # [40, 90, None, ...] 100'
      ].join('\n'),
      lang: 'python'
    }
  },

  'switching-arp': {
    quiz: [
      { q: 'Host A knows B’s IP (same /24) but not its MAC. What does it send?', o: ['A DNS query', 'An ARP request to the broadcast MAC ff:ff:ff:ff:ff:ff', 'An ICMP ping to the gateway', 'A frame to B’s IP with an empty MAC'], a: 1,
        why: 'ARP asks everyone on the local network “who has 192.168.1.20?”; only the owner answers.' },
      { q: 'How does the switch fill its MAC table?', o: ['An admin types every entry', 'It asks the router', 'From ARP replies only', 'It reads the <b>source</b> MAC of each frame and notes the port it came in on'], a: 3,
        why: 'Switches learn passively from source addresses, so after A’s request it knows A is on port 1.' },
      { q: 'A frame arrives for a destination MAC the switch has never seen. What does it do?', o: ['Drops it', 'Sends it back to the sender', 'Floods it out every other port', 'Waits until the MAC is learned'], a: 2,
        why: 'Unknown unicast and broadcast frames are flooded. Once the destination replies, its port is learned and later frames go only there.' },
      { q: 'A pings 198.51.100.7, which is on another network. Whose MAC goes in the frame’s destination?', o: ['The gateway’s MAC', '198.51.100.7’s MAC', 'The broadcast MAC', 'A’s own MAC'], a: 0,
        why: 'Frames only travel inside the local network. A sends it to the gateway’s MAC; the IP header still names the far host.' }
    ],
    tryit: {
      task: 'Simulate a learning switch. Write <code>handle(table, in_port, src, dst, ports)</code> that learns <code>src → in_port</code> and returns the list of ports the frame goes out of. Replay the lesson: A’s ARP broadcast in on port 1, B’s reply in on port 3, then A’s ping to B.',
      hint: 'Learn first. If <code>dst</code> is known, send to that one port; otherwise (or for broadcast) flood to every port except <code>in_port</code>.',
      solution: [
        'BC = "ff:ff:ff:ff:ff:ff"',
        'A, B = "02:..:0a", "02:..:14"',
        '',
        'def handle(table, in_port, src, dst, ports):',
        '    table[src] = in_port               # learn',
        '    if dst != BC and dst in table:',
        '        return [table[dst]]',
        '    return [p for p in ports if p != in_port]',
        '',
        'mac, ports = {}, [1, 2, 3, 4]',
        'print(handle(mac, 1, A, BC, ports))  # [2, 3, 4]',
        'print(handle(mac, 3, B, A, ports))   # [1]',
        'print(handle(mac, 1, A, B, ports))   # [3]',
        'print(mac)  # {A: 1, B: 3}'
      ].join('\n'),
      lang: 'python'
    }
  },

  'firewalls': {
    quiz: [
      { q: 'An SSH packet from 192.0.2.50 matches none of the rules. What decides its fate?', o: ['The last rule in the list', 'It is always accepted', 'The first ACCEPT rule', 'The chain’s default policy (DROP here)'], a: 3,
        why: 'When nothing matches, the policy set with <code>iptables -P INPUT DROP</code> applies.' },
      { q: 'Why can the server’s own DNS query get its reply, even though no rule opens port 40123?', o: ['UDP is never filtered', 'Rule 1 accepts packets of connections conntrack already knows (ESTABLISHED)', 'Loopback traffic is allowed', 'DNS replies use port 443'], a: 1,
        why: 'A stateful firewall remembers the outgoing query, so the reply is recognised as part of an established flow.' },
      { q: 'Someone runs <code>iptables -I INPUT 1 -p tcp -j DROP</code>. What happens to HTTPS?', o: ['It is dropped, because the new rule is first and matches all TCP', 'Nothing: the :443 ACCEPT rule still wins', 'Only new connections are slower', 'The rule is ignored because it has no port'], a: 0,
        why: 'First match wins. A broad rule inserted at the top hides every more specific rule below it.' },
      { q: 'What does a client see when the server uses <b>REJECT --reject-with tcp-reset</b> instead of DROP?', o: ['A long timeout', 'A 403 page', 'An immediate “connection refused”', 'Nothing at all'], a: 2,
        why: 'REJECT answers with a TCP reset, so the client fails at once. DROP gives no answer and the client retries until it times out.' }
    ],
    tryit: {
      task: 'Write a tiny rule engine. <code>decide(rules, pkt, policy)</code> returns the action and the 1-based rule number of the first matching rule (or <code>"policy"</code>). Rules and packets are dicts; a rule key that is missing matches anything. Replay the lesson’s five packets.',
      hint: 'A rule matches when every key it has equals the packet’s value. For the source range, compare with <code>pkt["src"].startswith(rule["src"])</code>.',
      solution: [
        'RULES = [',
        '    {"state": "ESTABLISHED", "do": "ACCEPT"},',
        '    {"iface": "lo", "do": "ACCEPT"},',
        '    {"proto": "tcp", "dport": 443, "do": "ACCEPT"},',
        '    {"proto": "tcp", "dport": 22,',
        '     "src": "198.51.100.", "do": "ACCEPT"},',
        '    {"proto": "tcp", "dport": 5432, "do": "DROP"}]',
        '',
        'def matches(r, p):',
        '    for k, v in r.items():',
        '        if k == "do":',
        '            continue',
        '        if k == "src" and not p[k].startswith(v):',
        '            return False',
        '        if k != "src" and p.get(k) != v:',
        '            return False',
        '    return True',
        '',
        'def decide(rules, pkt, policy="DROP"):',
        '    for i, r in enumerate(rules, 1):',
        '        if matches(r, pkt):',
        '            return r["do"], i',
        '    return policy, "policy"',
        '',
        'web = {"src": "192.0.2.50", "proto": "tcp",',
        '       "dport": 443, "state": "NEW"}',
        'print(decide(RULES, web))   # (ACCEPT, 3)',
        'bad = [{"proto": "tcp", "do": "DROP"}] + RULES',
        'print(decide(bad, web))     # (DROP, 1)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'websockets': {
    quiz: [
      { q: 'How does a WebSocket connection begin?', o: ['With a special TCP flag', 'With a UDP datagram', 'With a DNS lookup of a ws record', 'With an HTTP GET carrying <code>Upgrade: websocket</code>, answered by <code>101 Switching Protocols</code>'], a: 3,
        why: 'It starts as ordinary HTTP so it passes through the same ports and proxies; the 101 response switches the connection to WebSocket frames.' },
      { q: 'Polling every 2 s, how long does a new message wait on average before the browser sees it?', o: ['0 s', '1 s', '2 s', '4 s'], a: 1,
        why: 'A message can appear at any moment between two polls, so on average it waits half the interval: 2 ÷ 2 = 1 s.' },
      { q: 'The browser sends the text “hi” in one frame. How many bytes is the frame?', o: ['2 B', '4 B', '8 B', '520 B'], a: 2,
        why: '2 B header + 4 B mask (every browser → server frame is masked) + 2 B payload = 8 B.' },
      { q: 'Why do WebSocket peers send ping / pong frames?', o: ['To keep idle connections from being closed by proxies and NAT, and to detect dead peers', 'To measure bandwidth', 'To encrypt the data', 'To ask for missing frames'], a: 0,
        why: 'Middle boxes drop connections that look idle. A regular ping keeps the path open and shows quickly when the other side is gone.' }
    ],
    tryit: {
      task: 'Compare the cost of one minute of chat. Write <code>polling(window, every, req)</code> and <code>websocket(req, msgs, frame)</code> that return total bytes, and <code>frame_len(payload, masked)</code> for a short text frame. Check the lesson: 60 s, 2 s polls of 520 B, 3 messages of “hello”.',
      hint: 'Polling sends <code>window / every</code> requests. A short frame is 2 header bytes, plus 4 mask bytes if masked, plus the payload.',
      solution: [
        'def polling(window, every, req):',
        '    return int(window / every) * req',
        '',
        'def frame_len(payload, masked):',
        '    return 2 + (4 if masked else 0) + len(payload)',
        '',
        'def websocket(req, msgs, frame):',
        '    return req + msgs * frame       # 1 handshake',
        '',
        'srv = frame_len(b"hello", masked=False)  # 7',
        'print(polling(60, 2, 520))        # 15600',
        'print(websocket(520, 3, srv))     # 541',
        'print(frame_len(b"hi", masked=True))  # 8'
      ].join('\n'),
      lang: 'python'
    }
  }
});
