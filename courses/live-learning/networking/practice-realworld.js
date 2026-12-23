/* Networking track — quiz + Try-it for the Real-world lessons (realworld.js).
 * Format: see player.js renderPractice. Numbers match the lessons' data. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'nw-slow-website': {
    quiz: [
      { q: '<code>curl -w</code> prints <code>time_connect 0.220</code> and <code>time_appconnect 0.580</code>. How long did the TLS handshake take?', o: ['580 ms', '220 ms', '360 ms', '800 ms'], a: 2,
        why: 'curl’s times are cumulative from the start. The TLS phase is the difference: 0.580 − 0.220 = 0.360 s.' },
      { q: 'The RTT is 180 ms. A new HTTPS request with TLS 1.2 needs TCP (1 RTT), TLS (2 RTT) and the request (1 RTT). How much time is pure distance?', o: ['720 ms', '180 ms', '360 ms', '540 ms'], a: 0,
        why: '4 round trips × 180 ms = 720 ms before any server work or download time.' },
      { q: 'The waterfall shows download 1600 ms, wait 420 ms (of which the server uses 240 ms) and TLS 360 ms. Which change saves the most?', o: ['A faster database', 'More web servers', 'A shorter domain name', 'Compressing the response'], a: 3,
        why: 'Fix the biggest bar first. gzip shrank 2.4 MB to 600 KB and saved 1200 ms; the server’s 240 ms could never save that much.' },
      { q: 'Why did the CDN edge in Tokyo help more than caching alone would suggest?', o: ['It made the page smaller', 'Every round trip got shorter: the RTT fell from 180 ms to 20 ms', 'It turned off TLS', 'It removed the DNS lookup'], a: 1,
        why: 'TCP, TLS and the request all happen with a nearby edge, so each of the four round trips costs 20 ms instead of 180 ms.' }
    ],
    tryit: {
      task: 'Write <code>phases(t)</code>. <code>t</code> holds the five cumulative <code>curl -w</code> times in seconds, in order. Return a dict with the length of each phase in ms (<code>dns</code>, <code>tcp</code>, <code>tls</code>, <code>wait</code>, <code>download</code>), then print the name of the biggest phase.',
      hint: 'Keep the previous time in a variable and subtract it from each new one. <code>max(d, key=d.get)</code> returns the key with the largest value.',
      solution: [
        'T = {"dns": 0.040, "connect": 0.220, "tls": 0.580,',
        '     "ttfb": 1.000, "total": 2.600}',
        'NAMES = ["dns", "tcp", "tls", "wait", "download"]',
        '',
        'def phases(t):',
        '    prev, out = 0.0, {}',
        '    for name, mark in zip(NAMES, t.values()):',
        '        out[name] = round((mark - prev) * 1000)',
        '        prev = mark',
        '    return out',
        '',
        'p = phases(T)',
        'print(p)',
        '# {\'dns\': 40, \'tcp\': 180, \'tls\': 360,',
        '#  \'wait\': 420, \'download\': 1600}',
        'print(max(p, key=p.get))   # download'
      ].join('\n'),
      lang: 'python'
    }
  },

  'nw-dns-outage': {
    quiz: [
      { q: 'A record has TTL 86400. A resolver fetched it at 05:00, and the record was changed at 10:00. Until when may that resolver still return the old IP?', o: ['10:00 the same day', '05:00 the next day', '10:00 the next day', 'Only until someone asks again'], a: 1,
        why: 'The copy may live for the full TTL from the moment it was fetched: 05:00 + 24 h = 05:00 the next day.' },
      { q: '<code>dig @ns1…</code> shows the new IP, yet 45% of users still reach the old server. Why?', o: ['The authoritative server is wrong', 'The users typed the IP by hand', 'Their resolvers still hold cached copies of the old answer', 'DNS changes need a reboot'], a: 2,
        why: 'Users ask their own resolver, not the authoritative server. Each resolver serves its cached copy until the TTL runs out.' },
      { q: 'A resolver answers <code>66600 IN A 203.0.113.20</code>. What is 66600?', o: ['Seconds left before this resolver’s copy expires', 'The record’s ID', 'The number of users', 'Milliseconds the query took'], a: 0,
        why: 'dig shows the remaining TTL of the copy you got. 66600 s is 18.5 hours.' },
      { q: 'Which plan moves a server with the least risk?', o: ['Change the record and switch the old server off at once', 'Raise the TTL to a week, then change the record', 'Change the record, then lower the TTL', 'Lower the TTL to 300 a day before, change the record, keep the old server for a while, then switch it off'], a: 3,
        why: 'The low TTL must be in place for at least one old TTL before the change, so every long-lived copy has gone. Keep the old server as a safety net.' }
    ],
    tryit: {
      task: 'Each resolver is <code>(name, share %, ago)</code>, where <code>ago</code> is how many minutes before the change it fetched the record. Write <code>stale(res, now, ttl)</code> that returns the resolvers still serving the old IP <code>now</code> minutes after the change, with the minute their copy expires. Print the share of users affected and when the last copy expires.',
      hint: 'A copy fetched at <code>-ago</code> expires at <code>-ago + ttl // 60</code>. It is stale if that is later than <code>now</code>.',
      solution: [
        'RES = [("ISP A", 35, 1430), ("ISP B", 25, 300),',
        '       ("mobile", 20, 60), ("office", 20, 1420)]',
        '',
        'def stale(res, now, ttl):',
        '    out = []',
        '    for name, share, ago in res:',
        '        expires = -ago + ttl // 60',
        '        if expires > now:',
        '            out.append((name, share, expires))',
        '    return out',
        '',
        's = stale(RES, 30, 86400)',
        'print(sum(x[1] for x in s), "% of users")   # 45',
        'print(max(x[2] for x in s), "min after")    # 1380',
        '# 1380 min after 10:00 = 09:00 next day',
        'print(stale(RES, 30, 300))   # [] with TTL 300'
      ].join('\n'),
      lang: 'python'
    }
  },

  'nw-office-vpn': {
    quiz: [
      { q: '40 people each use 4.0 Mbps through a <b>full tunnel</b>. The office uplink is 100 Mbps. How loaded is it?', o: ['40%', '100%', '160%', '16%'], a: 2,
        why: '40 × 4.0 = 160 Mbps, which is 160% of 100 Mbps: the link is overloaded and calls freeze.' },
      { q: 'What does <code>AllowedIPs = 10.0.0.0/16</code> do on the laptop?', o: ['Only traffic to 10.0.x.x goes through the tunnel', 'All traffic goes through the tunnel', 'It blocks 10.0.x.x addresses', 'It gives the laptop the address 10.0.0.0'], a: 0,
        why: 'On a WireGuard client, AllowedIPs becomes the routes into the tunnel. Only the office prefix uses wg0; the rest goes straight out.' },
      { q: 'The VPN routes 10.0.0.0/16 into wg0, and the home Wi-Fi is 10.0.5.0/24. Where does a packet to 10.0.5.20 go?', o: ['Into wg0, because the VPN was set up last', 'To wlan0, because /24 is the longer matching prefix', 'It is dropped as a conflict', 'Both interfaces at once'], a: 1,
        why: 'The most specific (longest) matching prefix always wins. Adding 10.0.5.20/32 to the tunnel beats the /24.' },
      { q: 'What is the main risk of a split tunnel, and a common way to reduce it?', o: ['Slower office apps; buy a bigger uplink', 'Shorter battery life; turn the VPN off', 'More DNS errors; use a hosts file', 'Internet traffic skips office security; keep DNS filtering in the tunnel and protect each laptop'], a: 3,
        why: 'With split tunnelling the office firewall no longer sees web traffic, so protection moves to DNS filtering and the device itself.' }
    ],
    tryit: {
      task: 'Write <code>lookup(dst, routes)</code> that does <b>longest-prefix match</b>: from <code>(cidr, device)</code> pairs, return the device of the most specific route containing <code>dst</code>. Show that 10.0.5.20 goes to wlan0, then add <code>10.0.5.20/32</code> via wg0 and show it moves.',
      hint: 'Use the <code>ipaddress</code> module: <code>ip_address(dst) in ip_network(cidr)</code>, and compare <code>.prefixlen</code>.',
      solution: [
        'import ipaddress as ip',
        'ROUTES = [("0.0.0.0/0", "wlan0"),',
        '          ("10.0.0.0/16", "wg0"),',
        '          ("10.0.5.0/24", "wlan0")]',
        '',
        'def lookup(dst, routes):',
        '    a = ip.ip_address(dst)',
        '    hits = [(ip.ip_network(n), dev)',
        '            for n, dev in routes',
        '            if a in ip.ip_network(n)]',
        '    return max(hits, key=lambda h: h[0].prefixlen)[1]',
        '',
        'print(lookup("10.0.5.20", ROUTES))  # wlan0',
        'print(lookup("10.0.9.9", ROUTES))   # wg0',
        'ROUTES.append(("10.0.5.20/32", "wg0"))',
        'print(lookup("10.0.5.20", ROUTES))  # wg0',
        'print(lookup("10.0.5.1", ROUTES))   # wlan0'
      ].join('\n'),
      lang: 'python'
    }
  },

  'nw-latency-budget': {
    quiz: [
      { q: 'Light in fibre covers about 200 km per ms and cables detour 1.5×. What is the RTT to a city 10,800 km away?', o: ['54 ms', '108 ms', '81 ms', '162 ms'], a: 3,
        why: 'RTT = 2 × 10,800 × 1.5 / 200 = 162 ms. The 2 is there and back.' },
      { q: 'With RTT 162 ms and 80 ms of server time, how long does a <b>cold</b> call take (TCP + TLS 1.3 + request)?', o: ['566 ms', '242 ms', '404 ms', '324 ms'], a: 0,
        why: 'Three round trips plus server time: 3 × 162 + 80 = 566 ms.' },
      { q: 'An edge proxy 10 ms from the user keeps a warm connection to the origin. Why does a cold call drop to 272 ms?', o: ['The edge makes the server faster', 'The edge skips TLS', 'TCP and TLS happen over the short 10 ms link; only one long round trip is left', 'The edge caches every API answer'], a: 2,
        why: '3 × 10 (to the edge) + 162 (edge to origin, warm) + 80 (server) = 272 ms.' },
      { q: 'Tokyo has 28 ms of budget left. A new feature needs one more call to us-east (RTT 162 ms) after the first one. What should you do?', o: ['Ship it: budgets are only targets', 'Run it in parallel or cache its result near the user', 'Add another call to check it', 'Raise the timeout'], a: 1,
        why: 'A call in series adds a full RTT (162 ms) and breaks the budget. Parallel calls, caching or moving that data closer keep it off the critical path.' }
    ],
    tryit: {
      task: 'Write <code>choose(options, budget)</code>. Each option has a <code>name</code>, its <code>worst</code> cold latency in ms and a monthly <code>cost</code>. Return the name of the cheapest option that meets the budget, or <code>None</code>. Try budgets of 300 ms and 200 ms.',
      hint: 'Filter with <code>o["worst"] &lt;= budget</code>, then use <code>min(..., key=lambda o: o["cost"])</code>.',
      solution: [
        'OPTIONS = [',
        '    {"name": "as is", "worst": 566, "cost": 0},',
        '    {"name": "edge proxy", "worst": 272, "cost": 400},',
        '    {"name": "3 regions", "worst": 110, "cost": 4500},',
        ']',
        '',
        'def choose(options, budget):',
        '    ok = [o for o in options if o["worst"] <= budget]',
        '    if not ok:',
        '        return None',
        '    return min(ok, key=lambda o: o["cost"])["name"]',
        '',
        'print(choose(OPTIONS, 300))   # edge proxy',
        'print(choose(OPTIONS, 200))   # 3 regions',
        'print(choose(OPTIONS, 100))   # None'
      ].join('\n'),
      lang: 'python'
    }
  }
});
