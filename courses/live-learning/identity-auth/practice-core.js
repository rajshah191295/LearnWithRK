/* Identity & Auth track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'authn-vs-authz': {
    quiz: [
      { q: 'A request arrives with a token that matches no user. Which status fits best?', o: ['403 Forbidden', '404 Not Found', '401 Unauthorized', '200 OK with an empty list'], a: 2,
        why: '401 means the request is not authenticated: the server does not know who is calling. 403 is for a known user who is not allowed.' },
      { q: 'Ben is logged in as a viewer and tries DELETE /reports. What should happen?', o: ['403: authenticated, but the rule does not allow it', '401, so he logs in again', 'The delete runs, because he is logged in', 'The server hides the error and returns 200'], a: 0,
        why: 'Being logged in only answers “who”. The rule for DELETE lists admin only, so authorization fails with 403. Logging in again would not change that.' },
      { q: 'Where must the permission check live?', o: ['Only in the UI, by hiding buttons', 'Only at login time', 'In the user’s browser storage', 'On the server, on every request'], a: 3,
        why: 'Anyone can call the API directly, so the server must check each request. Hiding a button is only a convenience.' },
      { q: 'Aki’s role changes from admin to viewer at 14:00. Her session is still valid. What happens to her DELETE at 14:01?', o: ['It works until she logs out', '403, if authorization reads the current role', 'It fails with 401', 'It works until the next day'], a: 1,
        why: 'Authorization should read the current rules on every request. Her identity is unchanged (no 401), but her permission is gone (403).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Extend <code>handle()</code> so that a user may also <b>edit only their own reports</b>: <code>PUT /reports/&lt;id&gt;</code> is allowed for admins, or for the report’s owner. Return 401, 403 or 200.',
      hint: 'Authenticate first (token → user). Then, for PUT, allow if the role is admin <i>or</i> the report’s owner equals the user.',
      solution: [
        'USERS = {"tok-aki": "aki", "tok-ben": "ben"}',
        'ROLES = {"aki": "admin", "ben": "viewer"}',
        'OWNER = {"r1": "ben", "r2": "aki"}',
        '',
        'def handle(token, method, report):',
        '    user = USERS.get(token)',
        '    if user is None:',
        '        return 401',
        '    if method == "PUT":',
        '        ok = ROLES[user] == "admin" or OWNER[report] == user',
        '        return 200 if ok else 403',
        '    return 200',
        '',
        'print(handle("tok-ben", "PUT", "r1"))  # 200 own report',
        'print(handle("tok-ben", "PUT", "r2"))  # 403',
        'print(handle("tok-xxx", "PUT", "r1"))  # 401'
      ].join('\n'),
      lang: 'python'
    }
  },

  'password-storage': {
    quiz: [
      { q: 'Aki and Chie both use the password sakura2026. With plain SHA-256 and no salt, what does a leaked table reveal?', o: ['Nothing, hashes cannot be compared', 'That they share a password, because the hashes are identical', 'Only the first letter', 'Their user names only'], a: 1,
        why: 'A plain hash is deterministic, so equal passwords give equal hashes. A per-user salt makes them different.' },
      { q: 'What does a salt protect against?', o: ['Slow logins', 'Users forgetting passwords', 'Every possible guessing attack', 'Precomputed lookup tables and spotting shared passwords'], a: 3,
        why: 'A salt makes each hash unique, so precomputed tables miss. It does not make each guess slower; a slow KDF does that.' },
      { q: 'An example rig tries 10,000,000,000 fast hashes per second. With 600,000 PBKDF2 rounds per guess, about how many guesses per second remain?', o: ['About 16,667', 'About 600,000', 'About 10,000,000,000', 'About 6'], a: 0,
        why: '10,000,000,000 ÷ 600,000 ≈ 16,667. Each guess now costs 600,000 hash computations.' },
      { q: 'Why use <code>hmac.compare_digest</code> instead of <code>==</code> for hashes?', o: ['It is shorter to type', 'It hashes the password again', 'Its timing does not depend on where the values differ', 'It returns the password'], a: 2,
        why: 'A normal comparison can stop at the first different byte, and that timing difference can leak information. compare_digest takes the same time.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>store(pw)</code> and <code>check(pw, record)</code> using PBKDF2-SHA256 with a random 16-byte salt, and save the iteration count <b>inside the record</b> so you can raise it later.',
      hint: 'Return a tuple like (iterations, salt, hash). In check, read the iterations from the record, not from a constant.',
      solution: [
        'import hashlib, hmac, os',
        '',
        'def store(pw, iters=600_000):',
        '    salt = os.urandom(16)',
        '    h = hashlib.pbkdf2_hmac("sha256", pw.encode(), salt, iters)',
        '    return (iters, salt, h)',
        '',
        'def check(pw, record):',
        '    iters, salt, h = record',
        '    h2 = hashlib.pbkdf2_hmac("sha256", pw.encode(), salt, iters)',
        '    return hmac.compare_digest(h, h2)',
        '',
        'rec = store("sakura2026")',
        'print(check("sakura2026", rec), check("guess", rec))  # True False'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sessions-cookies': {
    quiz: [
      { q: 'What does a session cookie usually contain?', o: ['The user’s password', 'The full user profile in plain text', 'The server’s private key', 'A random session id that points to data on the server'], a: 3,
        why: 'The cookie carries only an unguessable id. The server keeps the session data and looks it up on each request.' },
      { q: 'Which cookie flag stops page JavaScript from reading the cookie?', o: ['Secure', 'SameSite=Lax', 'HttpOnly', 'Path=/'], a: 2,
        why: 'HttpOnly hides the cookie from document.cookie, so an injected script cannot read and send it away. Secure limits it to HTTPS; SameSite limits cross-site sending.' },
      { q: 'Aki was last active at 09:05 and returns at 09:50. The idle limit is 30 minutes. What happens?', o: ['Her session continues', 'The session has expired after 45 idle minutes, so she logs in again', 'The server extends it to 60 minutes', 'She gets 403'], a: 1,
        why: '09:50 − 09:05 = 45 minutes, more than the 30-minute idle limit. The store refuses the id and the request is unauthenticated.' },
      { q: 'What must logout do on the server?', o: ['Delete the server-side session so the id stops working', 'Nothing; deleting the cookie is enough', 'Change the user’s password', 'Increase the timeout'], a: 0,
        why: 'If only the browser cookie is removed, a copy of the id still works. Deleting the session on the server makes every copy worthless.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add <b>session regeneration</b>: write <code>login(old_sid, user)</code> that deletes any old session and returns a <b>new</b> id, so a planted id (session fixation) never becomes a logged-in session.',
      hint: 'Pop the old id from the store, then create a fresh id with secrets.token_urlsafe and store the user under it.',
      solution: [
        'import secrets',
        '',
        'SESSIONS = {}',
        '',
        'def login(old_sid, user):',
        '    SESSIONS.pop(old_sid, None)        # forget any planted id',
        '    sid = secrets.token_urlsafe(32)',
        '    SESSIONS[sid] = {"user": user}',
        '    return sid',
        '',
        'planted = "attacker-chosen-id"',
        'SESSIONS[planted] = {"user": None}',
        'new = login(planted, "aki")',
        'print(planted in SESSIONS, new != planted)   # False True'
      ].join('\n'),
      lang: 'python'
    }
  },

  'totp-mfa': {
    quiz: [
      { q: 'At t = 59 s with a 30-second step, what is the TOTP counter?', o: ['1', '0', '2', '59'], a: 0,
        why: 'counter = floor(59 / 30) = 1. Both the phone and the server compute the same counter from the clock.' },
      { q: 'Which pair are two <b>different</b> factor types?', o: ['Password and PIN', 'Password and an authenticator app on your phone', 'Fingerprint and face scan', 'Two different passwords'], a: 1,
        why: 'A password is something you know; the phone app is something you have. The other pairs are the same type twice.' },
      { q: 'Why can a server not hash the TOTP secret like a password?', o: ['Hashing is too slow', 'The secret is public', 'It must compute HMAC(secret, counter) itself, so it needs the secret', 'The phone stores the hash'], a: 2,
        why: 'To check a code the server recomputes it, which needs the real secret. Encrypt it at rest and limit who can read it.' },
      { q: 'What can TOTP <b>not</b> stop on its own?', o: ['A login with only a stolen password', 'A guess of the password', 'A replay after a week', 'A phishing site relaying the code within its short life'], a: 3,
        why: 'A fake site can ask for the current code and use it at once. Origin-bound methods such as passkeys resist that.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>verify(secret, code, now)</code> that accepts the code for the current 30-second step <b>or one step either side</b>, and refuses a code that was already used.',
      hint: 'Loop over counters c − 1, c, c + 1. Keep a set of used (counter) values and reject a counter already in it.',
      solution: [
        'import hmac, hashlib, struct',
        '',
        'def hotp(secret, counter):',
        '    mac = hmac.new(secret, struct.pack(">Q", counter), hashlib.sha1).digest()',
        '    off = mac[-1] & 0x0F',
        '    num = struct.unpack(">I", mac[off:off + 4])[0] & 0x7FFFFFFF',
        '    return str(num % 1_000_000).zfill(6)',
        '',
        'USED = set()',
        'def verify(secret, code, now):',
        '    c = int(now // 30)',
        '    for k in (c - 1, c, c + 1):',
        '        if k not in USED and hmac.compare_digest(hotp(secret, k), code):',
        '            USED.add(k)',
        '            return True',
        '    return False',
        '',
        'key = b"12345678901234567890"',
        'print(verify(key, "287082", 75))   # True  (step 2, code of step 1)',
        'print(verify(key, "287082", 75))   # False (already used)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
