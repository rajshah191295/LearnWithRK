/* OWASP Top 10 Hands-on track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies, hosts and figures are fictional examples. Solutions are Python 3, standard library only. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ssrf': {
    quiz: [
      { q: 'Why is http://169.254.169.254/ a favourite SSRF target in the cloud?', o: ['It is the cloud metadata service, which can return temporary credentials', 'It is the default database port', 'It is the address of the load balancer', 'It always hosts the admin panel'], a: 0,
        why: 'The metadata service gives a server its settings and role credentials. Through SSRF, an attacker can read them and use the cloud account.' },
      { q: 'Which check is strongest for a “fetch image from URL” feature?', o: ['Block URLs that contain the word “localhost”', 'Allow only https to a fixed list of hosts, and refuse internal IPs after resolving', 'Allow any URL that ends in .png', 'Limit the URL length'], a: 1,
        why: 'Denylists and file extensions are easy to bypass. An allowlist plus an IP check after DNS resolution refuses everything you did not plan for.' },
      { q: 'The URL passes the check, but the server follows a redirect to 10.0.0.5. What went wrong?', o: ['Nothing, redirects are safe', 'The allowlist was too short', 'Redirects were followed without checking each new target', 'HTTPS was not used'], a: 2,
        why: 'Each redirect is a new request to a new host. Turn redirects off or run the same check on every hop.' },
      { q: 'Which network control limits SSRF even if the code check fails?', o: ['A bigger server', 'A longer session timeout', 'Disabling logs', 'An egress firewall that only allows known destinations'], a: 3,
        why: 'If the server can only reach the partner host, a forged request to internal or metadata addresses fails at the network layer.' }
    ],
    tryit: {
      task: '<b>Check the URLs.</b> Write is_internal(ip_text) with the ipaddress module, and run it on 169.254.169.254, 127.0.0.1, 10.0.0.5 and 93.184.216.34. Print which ones a fetcher must refuse.',
      hint: 'ipaddress.ip_address(text) has is_private, is_loopback and is_link_local.',
      solution: [
        'import ipaddress',
        '',
        'def is_internal(ip_text):',
        '    ip = ipaddress.ip_address(ip_text)',
        '    return ip.is_private or ip.is_loopback or ip.is_link_local',
        '',
        'for ip in ["169.254.169.254", "127.0.0.1", "10.0.0.5", "93.184.216.34"]:',
        '    print(ip, "refuse" if is_internal(ip) else "ok")',
        '# the first three: refuse; the last: ok'
      ].join('\n'),
      lang: 'python'
    }
  },
  'integrity-failures': {
    quiz: [
      { q: 'A cookie holds base64-encoded JSON with "role": "member". What stops a user changing it to "admin"?', o: ['Base64 encoding', 'Nothing, unless the server signs it (for example with an HMAC) and checks the tag', 'HTTPS', 'Making the cookie HttpOnly'], a: 1,
        why: 'Encoding is not protection: anyone can decode, edit and re-encode. Only a tag made with a server-side secret detects changes.' },
      { q: 'Why is pickle.loads on user data dangerous?', o: ['It is slow', 'It cannot read JSON', 'It loses the data types', 'Unpickling can call functions named in the data, so it can run code'], a: 3,
        why: 'A crafted pickle can make Python call os.system or similar while loading. Use a data-only format like JSON and validate it.' },
      { q: 'A plugin update’s SHA-256 does not match the published value. What should the installer do?', o: ['Refuse to install it', 'Install it and log a warning', 'Ask the user whether to continue', 'Retry until it matches, then install the last download'], a: 0,
        why: 'A mismatch means the file is not what the publisher released. Installing it could run an attacker’s code on every site.' },
      { q: 'Which practice protects the build pipeline itself?', o: ['Letting any developer edit CI files without review', 'Downloading tools with curl | sh', 'Reviewed merges, clean build runners and signed artifacts', 'Sharing one deploy password across teams'], a: 2,
        why: 'Attackers target pipelines because one change reaches every release. Reviews, isolation and signing keep the chain trustworthy.' }
    ],
    tryit: {
      task: '<b>Sign a cookie.</b> Write sign(data) and load(body, sig) with hmac and SHA-256, as in the lesson. Show that an edited body raises ValueError and the original loads.',
      hint: 'Serialize with json.dumps(..., sort_keys=True), compute hmac.new(KEY, body, hashlib.sha256).hexdigest(), compare with hmac.compare_digest.',
      solution: [
        'import hmac, hashlib, json',
        'KEY = b"from-the-secret-store"',
        '',
        'def sign(data):',
        '    body = json.dumps(data, sort_keys=True).encode()',
        '    return body, hmac.new(KEY, body, hashlib.sha256).hexdigest()',
        '',
        'def load(body, sig):',
        '    good = hmac.new(KEY, body, hashlib.sha256).hexdigest()',
        '    if not hmac.compare_digest(good, sig):',
        '        raise ValueError("tampered")',
        '    return json.loads(body)',
        '',
        'body, sig = sign({"user": "mika", "role": "member"})',
        'print(load(body, sig))',
        'try:',
        '    load(body.replace(b"member", b"admin"), sig)',
        'except ValueError as e:',
        '    print(e)   # tampered'
      ].join('\n'),
      lang: 'python'
    }
  },
  'logging-monitoring': {
    quiz: [
      { q: 'Which of these must never appear in a log line?', o: ['The user id', 'The client IP address', 'The event type', 'The password the user typed'], a: 3,
        why: 'Logs are read by many people and kept for a long time. Passwords, session tokens and card numbers do not belong in them.' },
      { q: 'With the lesson’s data and a threshold of 40 per 5 minutes, how many windows raise an alert?', o: ['4', '1', '6', '12'], a: 0,
        why: 'The windows at :30, :35, :40 and :45 had 48, 130, 142 and 96 failed logins, all at or above 40, for 416 in total.' },
      { q: 'An alert appears on a dashboard that nobody opens at night. What is missing?', o: ['A better chart', 'Routing to an on-call person with a runbook', 'A higher threshold', 'More log fields'], a: 1,
        why: 'Monitoring only works if a person acts. The alert needs an owner, a way to reach them and a first-steps runbook.' },
      { q: 'Why keep logs in a central, append-only store?', o: ['It is cheaper than local disks', 'It makes logs readable for customers', 'An intruder on one server cannot erase the evidence', 'It removes the need for alerts'], a: 2,
        why: 'Attackers try to cover their tracks. Logs shipped off the server, and protected from edits, keep the evidence for investigation.' }
    ],
    tryit: {
      task: '<b>Find the attack.</b> From the lesson’s FAILS_PER_5MIN list and a threshold of 40, print the time of each alert window (00:30 style) and the total failed logins in those windows.',
      hint: 'Window i starts at minute 5 × i. Use enumerate and an f-string with :02d.',
      solution: [
        'FAILS_PER_5MIN = [4, 6, 5, 3, 7, 5, 48, 130, 142, 96, 8, 5]',
        'THRESHOLD = 40',
        'hits = [(i, n) for i, n in enumerate(FAILS_PER_5MIN) if n >= THRESHOLD]',
        'for i, n in hits:',
        '    print(f"00:{5 * i:02d}  {n} failed logins")',
        'print("total", sum(n for _, n in hits))   # 416'
      ].join('\n'),
      lang: 'python'
    }
  },
  'insecure-design': {
    quiz: [
      { q: 'A cart with T-100 × 1 (¥3,000) and T-200 × −3 (¥1,500 each) gives what total in the unsafe checkout?', o: ['¥7,500', '¥3,000', '¥0', '−¥1,500'], a: 3,
        why: '3,000 × 1 + 1,500 × (−3) = −1,500. No rule said quantities must be positive, so the shop would owe money.' },
      { q: 'Why is the negative-quantity flaw called insecure design rather than a coding bug?', o: ['Because the rule “quantity 1–10” was never defined, so no code enforced it', 'Because it is in the database', 'Because it only affects mobile users', 'Because a scanner found it'], a: 0,
        why: 'The code did exactly what was designed. The missing business rule is the flaw, and it is fixed by changing the design.' },
      { q: 'Two requests redeem the same one-time coupon at the same moment. What fixes it?', o: ['A slower server', 'Checking “unused?” twice', 'One atomic update (UPDATE … WHERE used = 0) and applying the discount only if 1 row changed', 'Hiding the coupon field'], a: 2,
        why: 'A separate check and update leave a gap that parallel requests slip through. An atomic update lets exactly one request win.' },
      { q: 'What is a threat model, in one line?', o: ['A list of known attackers', 'Asking during design what can go wrong, how bad it is and what to do about it', 'A penetration test report', 'A diagram of the network only'], a: 1,
        why: 'Threat modelling happens before code. Its output, such as misuse cases, becomes rules and tests.' }
    ],
    tryit: {
      task: '<b>Enforce the rules.</b> Write checkout(cart) with PRICES = {"T-100": 3000, "T-200": 1500} that refuses quantities outside 1–10 and never returns a total below 0. Show the attack cart is refused and a normal cart works.',
      hint: 'Validate first, then sum. Prices must come from your own table, never from the request.',
      solution: [
        'PRICES = {"T-100": 3000, "T-200": 1500}',
        '',
        'def checkout(cart):',
        '    if any(sku not in PRICES or not 1 <= qty <= 10 for sku, qty in cart):',
        '        raise ValueError("bad cart")',
        '    return max(sum(PRICES[sku] * qty for sku, qty in cart), 0)',
        '',
        'print(checkout([("T-100", 1), ("T-200", 2)]))   # 6000',
        'try:',
        '    checkout([("T-100", 1), ("T-200", -3)])',
        'except ValueError as e:',
        '    print(e)                                    # bad cart'
      ].join('\n'),
      lang: 'python'
    }
  }
});
