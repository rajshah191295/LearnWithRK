/* System Design track — practice for the real-world cases (builder B): 4 quiz questions + 1 Try-it each. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sd-url-shortener': {
    quiz: [
      { q: '100 M new links a month. Roughly how many writes per second is that?', o: ['~4', '~39', '~390', '~3,900'], a: 1,
        why: '100,000,000 ÷ 2,592,000 s (30 days) ≈ 38.6 writes/s. Reads at 100 : 1 are ~3,858/s.' },
      { q: 'How many distinct codes do 6 base-62 characters give?', o: ['About 56.8 million', 'About 2.2 billion', 'About 56.8 billion', 'About 3.5 trillion'], a: 2,
        why: '62⁶ = 56,800,235,584 — enough for the 6 B links of 5 years. 62⁷ ≈ 3.5 trillion.' },
      { q: 'Why do API servers reserve <b>blocks</b> of IDs?', o: ['So codes look random', 'So each server can hand out unique IDs without asking a central counter every time', 'To make codes shorter', 'To avoid using a database'], a: 1,
        why: 'One trip to the counter buys, say, a million IDs; after that the server numbers links locally with no clashes.' },
      { q: 'Why might LinkLeaf answer with 302 instead of 301?', o: ['302 is faster to encode', '301 is not allowed for short links', 'A 302 is temporary, so browsers come back every time and each click can be counted', '302 uses less storage'], a: 2,
        why: 'A permanent 301 may be cached by the browser, so later clicks never reach LinkLeaf.' }
    ],
    tryit: {
      task: 'Write <code>encode(n)</code> and <code>decode(code)</code> for base 62 (alphabet 0–9, a–z, A–Z). Check that <code>encode(1_000_000) == "4c92"</code>, that <code>decode("4c92") == 1_000_000</code>, and that a round trip works for 1,000 random numbers.',
      hint: 'Decoding is the reverse: start at 0 and for each character do <code>n = n * 62 + ABC.index(ch)</code>.',
      solution: [
        'import random, string',
        'ABC = string.digits + string.ascii_letters',
        '',
        'def encode(n):',
        '    s = ""',
        '    while n:',
        '        n, r = divmod(n, 62)',
        '        s = ABC[r] + s',
        '    return s or "0"',
        '',
        'def decode(code):',
        '    n = 0',
        '    for ch in code:',
        '        n = n * 62 + ABC.index(ch)',
        '    return n',
        '',
        'assert encode(1_000_000) == "4c92"',
        'assert decode("4c92") == 1_000_000',
        'for _ in range(1000):',
        '    x = random.randrange(62 ** 7)',
        '    assert decode(encode(x)) == x',
        'print("ok")'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sd-chat': {
    quiz: [
      { q: 'Why does the chat service store a message <b>before</b> pushing it?', o: ['Storing is faster than pushing', 'So a crash or an offline recipient never loses it — the log is the source of truth', 'WebSockets require it', 'To compress the message'], a: 1,
        why: 'Pushes can fail or find nobody online. Once the message is in the durable log, any client can fetch it later.' },
      { q: 'What decides the order of messages in a chat?', o: ['Each sender’s phone clock', 'The order pushes arrive', 'A per-chat sequence number assigned by the server', 'Alphabetical order'], a: 2,
        why: 'Device clocks drift. A server-assigned sequence gives every member the same order.' },
      { q: 'cai was offline and last saw message #0. What does cai send on reconnect?', o: ['“send me everything after #0”', '“send me the newest message”', 'Nothing — pushes will repeat', 'Its phone’s clock time'], a: 0,
        why: 'Sync by sequence number: the log returns every message with a number greater than the last one seen.' },
      { q: '3 M open connections at peak, 50,000 per gateway. How many gateways?', o: ['6', '60', '600', '150'], a: 1,
        why: '3,000,000 ÷ 50,000 = 60. Add spare capacity (N+1 or more) for failures and deploys.' }
    ],
    tryit: {
      task: 'Phones retry when the network is flaky, so the same message can arrive twice. Give each message a client-made ID and change <code>send</code> so a repeat is stored only once and returns the <b>same</b> sequence number. Send “hi” twice with ID <code>"m1"</code>, then “yo” with <code>"m2"</code>: the log must hold 2 messages, numbered 1 and 2.',
      hint: 'Keep a dict <code>seen</code> from client ID to sequence number per chat; if the ID is already there, return the stored number without appending.',
      solution: [
        'from collections import defaultdict',
        '',
        'seq = defaultdict(int)',
        'log = defaultdict(list)',
        'seen = defaultdict(dict)  # chat -> id -> n',
        '',
        'def send(chat, cid, frm, text):',
        '    if cid in seen[chat]:      # retry',
        '        return seen[chat][cid]',
        '    seq[chat] += 1',
        '    n = seq[chat]',
        '    log[chat].append((n, frm, text))',
        '    seen[chat][cid] = n',
        '    return n',
        '',
        'print(send("team", "m1", "ana", "hi"))  # 1',
        'print(send("team", "m1", "ana", "hi"))  # 1',
        'print(send("team", "m2", "ben", "yo"))  # 2',
        'print(len(log["team"]))                 # 2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sd-news-feed': {
    quiz: [
      { q: 'ana has 3 followers. With fan-out on write, how many feed writes does one post cause?', o: ['0', '1', '3', 'One per user on the site'], a: 2,
        why: 'Push copies the post (its ID) into each follower’s feed: 3 writes.' },
      { q: 'Why not push posts from an account with 2 M followers?', o: ['Their posts are too big', 'Each post means 2 M writes — about 40 s of fan-out at 50k writes/s, delaying everyone', 'Followers cannot read pushed posts', 'It breaks the heap'], a: 1,
        why: 'Huge accounts make push cost explode, so the hybrid pulls their posts at read time instead.' },
      { q: 'cai’s own feed holds b1 (t7) and a1 (t5); kiko’s posts are k1 (t3) and k2 (t9). What are the newest 3?', o: ['k1, a1, b1', 'k2, b1, a1', 'b1, a1, k1', 'k2, k1, b1'], a: 1,
        why: 'Merge both lists and take the 3 largest times: 9, 7, 5 → k2, b1, a1.' },
      { q: 'Which statement about push vs pull is true?', o: ['Push makes reads slow', 'Pull makes writes expensive', 'Push moves work to write time; pull moves it to read time', 'They cost the same'], a: 2,
        why: 'That is the whole trade-off. Since feeds are read far more than written, most systems push for normal accounts.' }
    ],
    tryit: {
      task: 'Given follower counts, compare the feed writes per day for <b>push-to-all</b> and for a <b>hybrid</b> that skips accounts with more than 10,000 followers. Use the accounts and posts per day below. How many writes does the hybrid save?',
      hint: 'For each account, writes = followers × posts per day. The hybrid adds 0 for accounts above the threshold.',
      solution: [
        '# name: (followers, posts per day)',
        'ACC = {"ana": (300, 2),',
        '       "ben": (1_200, 1),',
        '       "kiko": (2_000_000, 3),',
        '       "lumo": (40_000, 1)}',
        'LIMIT = 10_000',
        '',
        'def writes(hybrid):',
        '    total = 0',
        '    for f, p in ACC.values():',
        '        if hybrid and f > LIMIT:',
        '            continue        # pulled',
        '        total += f * p',
        '    return total',
        '',
        'push, hyb = writes(False), writes(True)',
        'print(push, hyb, push - hyb)',
        '# 6041800 1800 6040000'
      ].join('\n'),
      lang: 'python'
    }
  }
});
