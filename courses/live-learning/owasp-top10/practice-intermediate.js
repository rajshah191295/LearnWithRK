/* OWASP Top 10 Hands-on track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies, packages and figures are fictional examples. Solutions are Python 3, standard library only. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'password-storage': {
    quiz: [
      { q: 'Two users have the same MD5 hash in a leaked table. What does that tell an attacker?', o: ['Nothing, hashes are random', 'They have the same password', 'They registered on the same day', 'The hash is broken and cannot be used'], a: 1,
        why: 'Without a salt, the same password always gives the same hash. Cracking one cracks both, and common passwords are found by lookup.' },
      { q: 'What does a per-user salt protect against?', o: ['Precomputed hash tables and spotting users who share a password', 'Slow login pages', 'Guessing one specific hash quickly', 'Phishing'], a: 0,
        why: 'A salt makes every hash unique, so precomputed tables are useless. It does not slow down guessing a single hash; the slow algorithm does that.' },
      { q: 'In the lesson’s example speeds, 1 billion guesses take 0.1 s with a fast hash. With the slow hash (10,000 per second) it takes about…', o: ['1 second', '10 minutes', '27.8 hours', '3 years'], a: 2,
        why: '1,000,000,000 ÷ 10,000 = 100,000 seconds, and 100,000 ÷ 3,600 ≈ 27.8 hours. Raising the cost setting multiplies the attacker’s work.' },
      { q: 'Which is the best choice for storing passwords today?', o: ['SHA-256 with no salt', 'AES encryption with a key in the config', 'Base64 encoding', 'Argon2id (or scrypt, bcrypt, PBKDF2) from a well-known library'], a: 3,
        why: 'Password-hashing algorithms are salted and deliberately slow. Encryption can be reversed by anyone with the key, and base64 is not protection at all.' }
    ],
    tryit: {
      task: '<b>Hash and verify.</b> Using hashlib.scrypt (n=2**14, r=8, p=1) and os.urandom(16) salts, write make(pw) that returns (salt, hash) and verify(pw, stored). Show that two users with the same password get different hashes.',
      hint: 'Generate a new salt inside make(). In verify(), recompute with the stored salt and use hmac.compare_digest.',
      solution: [
        'import hashlib, hmac, os',
        '',
        'def _h(pw, salt):',
        '    return hashlib.scrypt(pw.encode(), salt=salt, n=2**14, r=8, p=1)',
        '',
        'def make(pw):',
        '    salt = os.urandom(16)',
        '    return salt, _h(pw, salt)',
        '',
        'def verify(pw, stored):',
        '    salt, h = stored',
        '    return hmac.compare_digest(_h(pw, salt), h)',
        '',
        'mika, ren = make("sakura2024"), make("sakura2024")',
        'print(mika[1] != ren[1])               # True: different hashes',
        'print(verify("sakura2024", mika))      # True',
        'print(verify("sakura2025", mika))      # False'
      ].join('\n'),
      lang: 'python'
    }
  },
  'auth-failures': {
    quiz: [
      { q: 'An attacker tries 1,000 leaked e-mail and password pairs once each. Why does a 5-failure lockout not help?', o: ['Each account is tried only once, so none reaches 5 failures', 'Lockouts only work on mobile', 'The attacker uses HTTPS', 'Leaked passwords are always correct'], a: 0,
        why: 'Credential stuffing spreads tries across many accounts. In the lesson, 7 of 1,000 logged in and 0 were locked.' },
      { q: 'What stops the 7 correct leaked passwords from becoming 7 account takeovers?', o: ['Longer session timeouts', 'Multi-factor authentication', 'A stronger password policy for new users only', 'Hiding the login page'], a: 1,
        why: 'MFA asks for something the attacker does not have. A correct password alone is no longer enough.' },
      { q: 'Why should the login say “wrong ID or password” in both cases?', o: ['It is shorter', 'It is required by HTTP', 'Separate messages reveal which accounts exist (user enumeration)', 'It makes MFA unnecessary'], a: 2,
        why: 'If “no such user” and “wrong password” differ, attackers can build a list of valid accounts to target. The same applies to sign-up and reset pages.' },
      { q: 'What should happen to the session id after a successful login?', o: ['Keep it, so the user’s cart is not lost', 'Put it in the URL', 'Make it shorter', 'Issue a new one and discard the old one'], a: 3,
        why: 'A fresh id prevents session fixation, where an attacker plants a known id before login and uses it after. Cart data can be copied to the new session.' }
    ],
    tryit: {
      task: '<b>Count the lockouts.</b> Simulate the lesson’s rule (lock after 5 failures in 15 minutes). Attack A tries 1,000 different accounts once each; attack B tries 20 passwords on one account. Print how many lockouts each attack causes.',
      hint: 'Keep a dict of failure times per user and lock when there are 5 in the window. All tries fail except the ones you mark as correct.',
      solution: [
        'MAX_FAILS, WINDOW = 5, 15 * 60',
        'fails, locked = {}, set()',
        '',
        'def try_login(user, ok, now):',
        '    recent = [t for t in fails.get(user, []) if now - t < WINDOW]',
        '    if len(recent) >= MAX_FAILS:',
        '        locked.add(user); return "locked"',
        '    if ok: return "in"',
        '    fails[user] = recent + [now]; return "wrong"',
        '',
        'for i in range(1000):                 # attack A: stuffing',
        '    try_login(f"user{i}", ok=(i % 143 == 0 and i > 0), now=i)',
        'print("A locks:", len(locked))         # 0',
        'locked.clear()',
        'for i in range(20):                   # attack B: brute force',
        '    try_login("mika", ok=False, now=i)',
        'print("B locks:", len(locked))         # 1'
      ].join('\n'),
      lang: 'python'
    }
  },
  'misconfig': {
    quiz: [
      { q: 'Why is DEBUG = True dangerous in production?', o: ['It makes the site slower only', 'It disables HTTPS', 'Error pages can show stack traces, paths and settings, sometimes secrets', 'It turns off logging'], a: 2,
        why: 'Debug pages are built for developers and reveal internals. Attackers trigger errors on purpose to read them.' },
      { q: 'Which header tells browsers to use only HTTPS for a site?', o: ['Strict-Transport-Security', 'X-Content-Type-Options', 'Cache-Control', 'Content-Type'], a: 0,
        why: 'HSTS makes the browser refuse plain HTTP for the site for a set time, which blocks downgrade attacks.' },
      { q: 'A backup bucket was made public “for a quick test”. What is the best long-term fix?', o: ['Rename the bucket to something hard to guess', 'Delete old backups once a year', 'Ask developers to be careful', 'Make it private and check bucket settings automatically in CI'], a: 3,
        why: 'Hard-to-guess names leak. Settings drift unless they are defined in code and checked on every deploy.' },
      { q: 'In the lesson’s audit, how many of the 6 checks failed before hardening?', o: ['6', '5', '3', '1'], a: 1,
        why: 'Debug mode, default password, directory listing, public bucket and missing headers failed. Only the HTTPS redirect was already right.' }
    ],
    tryit: {
      task: '<b>Write an audit.</b> Given a CONFIG dict like the lesson’s, write audit(c) that returns a list of issues for debug mode, default admin passwords, public buckets and a missing Strict-Transport-Security header. Run it before and after hardening.',
      hint: 'One if per rule, each appending a short message. A hardened config should return an empty list.',
      solution: [
        'def audit(c):',
        '    issues = []',
        '    if c["DEBUG"]: issues.append("debug on")',
        '    if c["ADMIN_PASSWORD"] in {"admin", "password", ""}: issues.append("default password")',
        '    if c["BUCKET_ACL"] != "private": issues.append("public bucket")',
        '    if "Strict-Transport-Security" not in c["HEADERS"]: issues.append("no HSTS")',
        '    return issues',
        '',
        'before = {"DEBUG": True, "ADMIN_PASSWORD": "admin", "BUCKET_ACL": "public-read", "HEADERS": {}}',
        'after = {"DEBUG": False, "ADMIN_PASSWORD": "from-secret-store", "BUCKET_ACL": "private",',
        '         "HEADERS": {"Strict-Transport-Security": "max-age=31536000"}}',
        'print(audit(before))   # 4 issues',
        'print(audit(after))    # []'
      ].join('\n'),
      lang: 'python'
    }
  },
  'vulnerable-components': {
    quiz: [
      { q: 'What is a transitive dependency?', o: ['A package you installed by hand', 'A package that is no longer maintained', 'A package your dependencies pull in, which you ship without choosing it', 'A development-only tool'], a: 2,
        why: 'urlparse-lite came in through httpkit. Its vulnerabilities are yours, because its code runs in your app.' },
      { q: 'Why compare versions as numbers, not as text?', o: ['As text, "9.10.0" sorts before "9.9.0", which gives wrong answers', 'Text comparison is slower', 'Version numbers are secret', 'Advisories only use numbers'], a: 0,
        why: 'String comparison goes character by character, so 10 looks smaller than 9. Split on dots and compare integers (or use a version library).' },
      { q: 'What does a lockfile add?', o: ['It encrypts dependencies', 'It removes unused packages', 'It upgrades everything automatically', 'Exact versions (often with hashes), so the tested build is the deployed build'], a: 3,
        why: 'Without pinning, a new build can pull different versions than the ones you scanned and tested.' },
      { q: 'In the lesson, how many of the 6 components matched an advisory before the upgrade?', o: ['0', '2', '4', '6'], a: 1,
        why: 'imgtool 9.4.1 (fixed in 9.5.0, critical) and urlparse-lite 0.9.1 (fixed in 1.0.0, high). After the upgrades, 0 matched.' }
    ],
    tryit: {
      task: '<b>Match advisories.</b> Write vulnerable(installed, advisories) that returns the packages whose installed version is below the fixed version. Include a test where 9.10.0 must count as newer than 9.5.0.',
      hint: 'Turn "9.10.0" into the tuple (9, 10, 0); tuples compare element by element.',
      solution: [
        'def ver(v):',
        '    return tuple(int(x) for x in v.split("."))',
        '',
        'def vulnerable(installed, advisories):',
        '    return [(p, have, fixed) for p, fixed in advisories',
        '            if (have := installed.get(p)) and ver(have) < ver(fixed)]',
        '',
        'installed = {"imgtool": "9.10.0", "urlparse-lite": "0.9.1", "yamlish": "5.3.0"}',
        'advisories = [("imgtool", "9.5.0"), ("urlparse-lite", "1.0.0")]',
        'print(vulnerable(installed, advisories))',
        '# [(\'urlparse-lite\', \'0.9.1\', \'1.0.0\')]  9.10.0 is already fixed'
      ].join('\n'),
      lang: 'python'
    }
  }
});
