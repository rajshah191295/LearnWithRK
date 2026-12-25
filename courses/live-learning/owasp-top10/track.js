/* OWASP Top 10 Hands-on track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The 2021 list in one line each',
      rows: [
        ['A01 Broken Access Control', 'Users reach data or actions outside their rights; check ownership on the server, deny by default'],
        ['A02 Cryptographic Failures', 'Weak or missing protection of data; HTTPS, salted slow password hashes, keys out of code'],
        ['A03 Injection', 'Input changes a command (SQL, shell, HTML); placeholders, escaping on output, allowlists'],
        ['A04 Insecure Design', 'Missing rules; threat model, misuse cases, server-side limits'],
        ['A05 Security Misconfiguration', 'Debug on, default passwords, public storage; hardened config in code, checked in CI'],
        ['A06 Vulnerable and Outdated Components', 'Known holes in libraries; SBOM, scanning, lockfiles, regular upgrades'],
        ['A07 Identification and Authentication Failures', 'Weak login and sessions; MFA, rate limits, breached-password checks, new session id'],
        ['A08 Software and Data Integrity Failures', 'Unverified data or code; signatures, HMAC, no pickle on user data'],
        ['A09 Security Logging and Monitoring Failures', 'Attacks unseen; log security events, alert, route to a person'],
        ['A10 Server-Side Request Forgery', 'Server fetches attacker URLs; allowlist hosts, block internal IPs, limit egress']
      ]
    },
    {
      h: 'Safe patterns in Python',
      rows: [
        ['SQL', 'db.execute("... WHERE name = ?", (name,))'],
        ['HTML output', 'html.escape(text), or a template engine with auto-escaping'],
        ['Shell', 'subprocess.run(["convert", path, out]), never shell=True with user input'],
        ['Passwords', 'hashlib.scrypt(pw, salt=os.urandom(16), n=2**14, r=8, p=1), or an Argon2id library'],
        ['Compare secrets', 'hmac.compare_digest(a, b)'],
        ['Sign data', 'hmac.new(KEY, body, hashlib.sha256).hexdigest()'],
        ['Random tokens', 'secrets.token_urlsafe(32), never random.random()'],
        ['Internal IP check', 'ipaddress.ip_address(ip).is_private / is_loopback / is_link_local']
      ]
    },
    {
      h: 'Security headers and cookies',
      rows: [
        ['Strict-Transport-Security', 'max-age=31536000; includeSubDomains: HTTPS only'],
        ['Content-Security-Policy', 'script-src \'self\'; frame-ancestors \'none\': limits scripts and framing'],
        ['X-Content-Type-Options', 'nosniff: no content-type guessing'],
        ['Set-Cookie flags', 'Secure; HttpOnly; SameSite=Lax (or Strict)'],
        ['Error pages', 'Generic message for users, details only in internal logs']
      ]
    },
    {
      h: 'Review questions for any feature',
      rows: [
        ['Who may do this?', 'Is the ownership or role checked on the server for every route?'],
        ['Where does input go?', 'Into SQL, HTML, a shell, a URL fetch, a file path? Use the safe API for each'],
        ['What if it is misused?', 'Negative numbers, repeats, parallel requests, skipped steps'],
        ['What is logged?', 'Security events with who, what, when, where; no secrets'],
        ['What do we depend on?', 'New libraries in the SBOM and the scan; versions pinned']
      ]
    },
    {
      h: 'Real-world process',
      rows: [
        ['Triage', 'Severity (impact × likelihood, CVSS as a scale), then context; agree go-live blockers'],
        ['Fix', 'The pattern, not just the instance; add a SAST rule so it cannot return'],
        ['Retest (再診断)', 'Assessor confirms fixes before sign-off'],
        ['Incident', 'Declare, contain, preserve logs, scope from evidence, fix, notify, blameless review'],
        ['Japan', 'Leaks caused by attacks: report to the PPC and tell affected people (check official guidance)'],
        ['Pipeline', 'Secrets scan, SAST, dependency scan, DAST; block critical and high only']
      ]
    }
  ],
  project: {
    title: 'Break and Fix a Tiny Shop',
    intro: 'You get a deliberately unsafe mini shop written in plain Python (sqlite3, no web framework). Attack it the way the lessons did, then fix each hole and prove the fix with a test. You finish with a short findings report, as an assessor would write.',
    steps: [
      '<b>Run the starter.</b> Read the four functions and the tests at the bottom. Each “attack” line shows what an attacker can do today.',
      '<b>Injection (A03).</b> Make search() use a placeholder. The attack search must return 0 rows; a normal search still works.',
      '<b>Access control (A01).</b> Make get_order(user, order_id) refuse orders that belong to someone else (raise PermissionError).',
      '<b>Passwords (A02).</b> Replace the MD5 hash in register() and login() with a salted scrypt hash and hmac.compare_digest.',
      '<b>Design (A04).</b> In checkout(), refuse quantities outside 1–10 and never return a total below 0.',
      '<b>Logging (A09).</b> Log every failed login as one JSON line with time, user and result, and never the password. Print an alert after 5 failures for one user.',
      '<b>Report.</b> Write a short table: finding, OWASP category, severity, fix, test that proves it.'
    ],
    starter: [
      'import sqlite3, hashlib, json, time',
      '# Tiny Shop · deliberately unsafe · people and data are fictional',
      'db = sqlite3.connect(":memory:")',
      'db.executescript("""',
      'CREATE TABLE users (name TEXT PRIMARY KEY, pw TEXT);',
      'CREATE TABLE products (sku TEXT, title TEXT, price INT);',
      'CREATE TABLE orders (id INT, owner TEXT, total INT);',
      'INSERT INTO products VALUES (\'T-100\', \'Concert ticket\', 3000), (\'T-200\', \'Parking pass\', 1500);',
      'INSERT INTO orders VALUES (1043, \'mika\', 3000), (1044, \'ren\', 4500);',
      '""")',
      'PRICES = {"T-100": 3000, "T-200": 1500}',
      '',
      'def register(name, pw):',
      '    db.execute("INSERT INTO users VALUES (?, ?)", (name, hashlib.md5(pw.encode()).hexdigest()))',
      '',
      'def login(name, pw):',
      '    row = db.execute("SELECT pw FROM users WHERE name = ?", (name,)).fetchone()',
      '    return bool(row) and row[0] == hashlib.md5(pw.encode()).hexdigest()',
      '',
      'def search(term):',
      '    return db.execute("SELECT title FROM products WHERE title LIKE \'%" + term + "%\'").fetchall()',
      '',
      'def get_order(user, order_id):',
      '    return db.execute("SELECT * FROM orders WHERE id = ?", (order_id,)).fetchone()',
      '',
      'def checkout(cart):',
      '    return sum(PRICES[sku] * qty for sku, qty in cart)',
      '',
      'register("mika", "sakura2024")',
      'print(login("mika", "sakura2024"))                       # True',
      'print(search("ticket"))                                  # 1 product',
      'print(search("x\' UNION SELECT name || pw FROM users --"))  # attack: leaks users',
      'print(get_order("mika", 1044))                           # attack: Ren\'s order',
      'print(checkout([("T-100", 1), ("T-200", -3)]))           # attack: -1500'
    ].join('\n'),
    done: [
      'The UNION attack on search() returns no user data, and search("ticket") still finds 1 product',
      'get_order("mika", 1044) raises PermissionError; get_order("mika", 1043) works',
      'The users table holds a salt and a slow hash, and two users with the same password get different values',
      'checkout() refuses −3 and returns 6000 for T-100 × 1 + T-200 × 2',
      'Failed logins are logged as JSON without the password, and the 5th failure prints an alert',
      'A findings table lists 5 findings with category, severity, fix and test'
    ],
    stretch: [
      'Add a one-time coupon with an atomic UPDATE … WHERE used = 0 and show that two redemptions give only one discount.',
      'Add a fetch_logo(url) feature and protect it against SSRF with an allowlist and the ipaddress checks.',
      'Sign a session cookie with HMAC and show that editing the role is detected.'
    ]
  }
};
