/* Networking track — quiz + Try-it for the Advanced lessons (nat, tcp-congestion, http2-http3).
 * Format: see player.js renderPractice. Every answer comes from what the lesson shows. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'nat': {
    quiz: [
      { q: 'Host A (192.168.1.10:51000) opens a connection to example.com. Which source address does the web server see?', o: ['192.168.1.10:51000', '203.0.113.5:40001', '192.168.1.1:51000', '198.51.100.7:443'], a: 1,
        why: 'On the way out, SNAT rewrites the private source to the router’s public IP and a public port, and records the mapping in the translation table.' },
      { q: 'Host B also uses source port 51000. How does the router keep A’s and B’s replies apart?', o: ['It drops B’s connection', 'It sends every reply to both hosts', 'It gives B a different public port (40002)', 'It asks the server to use another port'], a: 2,
        why: 'Each mapping is unique on the public side: A gets :40001 and B gets :40002, so a reply’s destination port tells the router which host it belongs to.' },
      { q: 'A packet arrives at 203.0.113.5:8080 from the internet and there is no mapping and no rule for it. What happens?', o: ['It is dropped', 'It goes to the first host on the LAN', 'It is broadcast to the whole LAN', 'The router answers it itself'], a: 0,
        why: 'NAT only knows where to send inbound packets that match an existing mapping. Unsolicited traffic needs a port-forward (DNAT) rule.' },
      { q: 'Two peers are both behind their own NAT, so neither accepts a first packet. What do P2P apps use?', o: ['A bigger MTU', 'A static route on both routers', 'Slow start', 'STUN to punch holes, or a TURN relay'], a: 3,
        why: 'STUN helps both sides open mappings toward each other; if that fails, both connect out to a TURN relay that forwards their traffic.' }
    ],
    tryit: {
      task: 'A Raspberry Pi at <code>192.168.1.30</code> runs SSH on port 22. Write the <code>iptables</code> rule that forwards public port <b>2222</b> on <code>eth0</code> to it, then the commands to test it from outside and to see the translation.',
      hint: 'Copy the lesson’s DNAT rule from the <code>PREROUTING</code> chain and change the ports. The FORWARD chain must also allow the traffic if its policy is DROP.',
      solution: [
        '# forward public :2222 -> 192.168.1.30:22',
        'iptables -t nat -A PREROUTING -i eth0 \\',
        '  -p tcp --dport 2222 \\',
        '  -j DNAT --to-destination 192.168.1.30:22',
        '# let it through if FORWARD drops by default',
        'iptables -A FORWARD -p tcp -d 192.168.1.30 \\',
        '  --dport 22 -j ACCEPT',
        '',
        '# from outside the LAN:',
        'ssh -p 2222 pi@203.0.113.5',
        '# on the router, see the live mapping:',
        'conntrack -L -p tcp --dport 2222'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'tcp-congestion': {
    quiz: [
      { q: 'In slow start, cwnd goes 1, 2, 4, 8 over the first four RTTs. Why does it double?', o: ['The receiver asks for more data', 'Each ACK adds one MSS, and a whole window of ACKs comes back each RTT', 'The sender adds 1 MSS per RTT', 'ssthresh doubles every RTT'], a: 1,
        why: 'Every acknowledged segment grows cwnd by one MSS. A full window of ACKs per round trip therefore doubles the window.' },
      { q: 'cwnd is 20 when three duplicate ACKs arrive. In the lesson’s Reno-style rule, what are the new ssthresh and cwnd?', o: ['ssthresh 10, cwnd 10', 'ssthresh 16, cwnd 1', 'ssthresh 20, cwnd 21', 'ssthresh 10, cwnd 1'], a: 0,
        why: 'On loss, ssthresh = cwnd // 2 = 10 and cwnd is set to ssthresh, so both become 10.' },
      { q: 'After that loss, why does cwnd grow 10, 11, 12, 13 instead of doubling again?', o: ['The link got slower', 'The receiver window is full', 'cwnd is not below ssthresh, so congestion avoidance adds +1 MSS per RTT', 'Slow start is only allowed once per connection'], a: 2,
        why: 'Doubling happens only while cwnd &lt; ssthresh. At cwnd = ssthresh = 10 the sender is in additive increase.' },
      { q: 'What does the AIMD “sawtooth” stand for?', o: ['Adaptive input, managed delay', 'Add a segment, multiply on ACK', 'Always increase, never decrease', 'Additive increase (+1 per RTT), multiplicative decrease (halve on loss)'], a: 3,
        why: 'Linear growth plus halving on each loss makes the window climb slowly and drop sharply, the sawtooth shape in the lesson.' }
    ],
    tryit: {
      task: 'A <b>timeout</b> (RTO) is worse than 3 duplicate ACKs: TCP sets <code>ssthresh = cwnd // 2</code> and drops <code>cwnd</code> back to <b>1</b>. Change the lesson’s simulation so RTT 9 is a timeout, and print the window sent in each of the 16 RTTs.',
      hint: 'Keep the same loop. In the loss branch, set <code>cwnd = 1</code> instead of <code>cwnd = ssthresh</code>. Slow start then runs again until cwnd reaches the new ssthresh.',
      solution: [
        'cwnd, ssthresh = 1, 16',
        'TIMEOUT = {9}',
        'sent = []',
        'for rtt in range(1, 17):',
        '    sent.append(cwnd)',
        '    if rtt in TIMEOUT:',
        '        ssthresh = cwnd // 2   # 20 // 2 = 10',
        '        cwnd = 1               # back to 1 MSS',
        '    elif cwnd < ssthresh:',
        '        cwnd *= 2              # slow start',
        '    else:',
        '        cwnd += 1              # avoidance',
        'print(sent)',
        '# [1, 2, 4, 8, 16, 17, 18, 19, 20,',
        '#  1, 2, 4, 8, 16, 17, 18]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'http2-http3': {
    quiz: [
      { q: 'With HTTP/1.1 on one connection, why does C (logo.png) wait behind A (style.css)?', o: ['C is a bigger file', 'A connection carries one response at a time, in order', 'The server is slow to find C', 'Images always load last'], a: 1,
        why: 'HTTP/1.1 has no multiplexing: on one connection C can only start after A is complete. Browsers open extra connections to work around it.' },
      { q: 'With HTTP/2, the packet carrying A2 is lost. Which streams stall until it is resent?', o: ['A, B and C: TCP delivers bytes strictly in order', 'Only A', 'Only B and C', 'None: HTTP/2 resends the frame itself'], a: 0,
        why: 'All streams share one TCP byte stream. A hole holds back every byte after it, whatever stream it belongs to: head-of-line blocking at the transport layer.' },
      { q: 'With HTTP/3 the same packet is lost. What waits?', o: ['Everything after the hole', 'Nothing, QUIC never loses packets', 'Only stream A; B and C are delivered at once', 'Only stream C'], a: 2,
        why: 'QUIC orders data per stream, so a loss in stream A blocks only A.' },
      { q: 'The RTT is 100 ms. TCP + TLS 1.3 needs 2 RTT before the first request; QUIC needs 1. How much sooner can HTTP/3 send its first request?', o: ['0 ms', '50 ms', '200 ms', '100 ms'], a: 3,
        why: 'One round trip is saved: 2 × 100 − 1 × 100 = 100 ms (and resumed QUIC connections can send data with 0-RTT).' }
    ],
    tryit: {
      task: 'Write <code>waiting(mux, lost, quic)</code>. <code>mux</code> is the send order of frames such as <code>"A1"</code> (stream letter + number). Return the frames after <code>lost</code> that must wait for it: all of them over TCP, but only the same stream’s frames over QUIC.',
      hint: 'Slice the list after <code>mux.index(lost)</code>. The stream of a frame is its first character, <code>f[0]</code>.',
      solution: [
        'MUX = ["A1", "B1", "C1", "A2", "B2",',
        '       "C2", "A3", "B3", "C3"]',
        '',
        'def waiting(mux, lost, quic):',
        '    after = mux[mux.index(lost) + 1:]',
        '    if not quic:',
        '        return after       # TCP: in-order bytes',
        '    return [f for f in after if f[0] == lost[0]]',
        '',
        'print(waiting(MUX, "A2", quic=False))',
        '# [\'B2\', \'C2\', \'A3\', \'B3\', \'C3\']',
        'print(waiting(MUX, "A2", quic=True))',
        '# [\'A3\']'
      ].join('\n'),
      lang: 'python'
    }
  }
});
