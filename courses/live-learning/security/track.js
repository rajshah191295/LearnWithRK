/* Cybersecurity track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations, Intermediate, Advanced and Real world. Defensive framing. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Cryptography',
      rows: [
        ['Symmetric', 'One shared key; fast. Use <b>AES-GCM</b> or ChaCha20-Poly1305 (encryption + integrity)'],
        ['Asymmetric', 'Public key encrypts or verifies, private key decrypts or signs; RSA ≥ 2048 or elliptic curves'],
        ['Hybrid', 'Asymmetric agrees on a fresh symmetric key, which then encrypts the data (TLS works this way)'],
        ['Hash', 'One-way, fixed-size fingerprint (SHA-256); one changed bit changes about half the output'],
        ['Password storage', 'Unique <b>salt</b> + slow hash: Argon2id, bcrypt (cost ≥ 10) or scrypt; never plain SHA-256'],
        ['Signature', 'Hash the message, sign with the private key; anyone verifies with the public key'],
        ['Certificate', 'Name + public key signed by a CA; trust follows leaf → intermediate → root in the trust store']
      ]
    },
    {
      h: 'Network & identity',
      rows: [
        ['TLS 1.3', 'One round trip: ECDHE key exchange (forward secrecy) + certificate proves the server'],
        ['Session cookie', 'Random id stored server-side; flags <code>HttpOnly</code>, <code>Secure</code>, <code>SameSite=Lax</code>'],
        ['JWT', '<code>header.payload.signature</code>; always verify the signature and pin the algorithm; keep it short-lived'],
        ['TOTP (MFA)', '<code>HMAC(key, time ÷ 30)</code> cut to 6 digits; allow ±1 step of drift, refuse reused codes, limit guesses'],
        ['OAuth 2.0', 'App gets a scoped access token, never the password; use Authorization Code + <b>PKCE</b>'],
        ['OpenID Connect', 'Adds an ID token saying who logged in; validate signature, issuer, audience and expiry'],
        ['Zero trust', 'No trusted network: check identity, MFA, device health and least privilege on every request']
      ]
    },
    {
      h: 'Application security',
      rows: [
        ['SQL injection', 'Never glue input into SQL; use <code>?</code> placeholders so input stays data'],
        ['XSS', 'Encode output for its context (HTML-escape by default); add a Content-Security-Policy'],
        ['CSRF', 'Cookies ride along on cross-site requests; require a secret per-session token and SameSite cookies'],
        ['Input validation', 'On the server, against an allow-list: type, range, fixed values or an exact pattern; reject early'],
        ['Secrets', 'Read keys from the environment or a secrets manager at run time; never in code, git or logs'],
        ['Access control', 'Check that <b>this user</b> may touch <b>this object</b>; put the owner in the query (stops IDOR)'],
        ['Defense in depth', 'Independent layers (WAF, MFA, authZ, encryption, logging) so one failure is not a breach']
      ]
    },
    {
      h: 'Secure design & review',
      rows: [
        ['Threat model', 'Draw the data flow and trust boundaries, then ask what can go wrong and what you will do about it'],
        ['STRIDE', 'Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege'],
        ['Risk score', 'Likelihood × impact (1–5 each); set a bar such as ≥ 10 = fix before launch'],
        ['Review checklist', 'Who may call it? What does it return? What does it log? Are inputs and queries safe?'],
        ['404 vs 403', 'Return 404 for “not yours” so attackers cannot tell which objects exist'],
        ['Least data', 'Return and log only the fields you need: name the columns, never <code>SELECT *</code> to the client']
      ]
    },
    {
      h: 'Operations',
      rows: [
        ['IR phases', 'Prepare → detect and analyse → contain → eradicate → recover → blameless postmortem'],
        ['Contain first', 'Revoke the key or isolate the host before the deep investigation; keep the logs'],
        ['Dwell time', 'First malicious action → detection; the main number to shrink'],
        ['Leaked key', 'Revoke now, check its use in the logs, purge it from git history, add secret scanning'],
        ['CVSS', '0–10 severity of a flaw in general; not your priority on its own'],
        ['Triage', 'Reachable? Exposed to the internet? Exploited in the wild (KEV / EPSS)? Then set a due date'],
        ['SLA example', 'P1 2 days · P2 14 days · P3 30 days · P4 90 days']
      ]
    }
  ],
  project: {
    title: 'Harden a tiny notes service and prove it',
    intro: 'Build a small, safe back end for a personal notes app with only the Python standard library: users, passwords, sessions and notes in SQLite. Then write the checks that prove each defence from the track works. Everything runs locally; no network is needed.',
    steps: [
      '<b>Store passwords safely.</b> Finish <code>hash_pw()</code> with <code>hashlib.scrypt</code> and a random 16-byte salt per user, and compare with <code>hmac.compare_digest</code>.',
      '<b>Use placeholders everywhere.</b> Every query must use <code>?</code>. Add a test that registers the user name <code>x\' OR \'1\'=\'1</code> and shows it is stored as plain text.',
      '<b>Sessions.</b> On login, create <code>secrets.token_urlsafe(32)</code>, store it with an expiry of 30 minutes, and reject expired or unknown ids.',
      '<b>Access control.</b> <code>get_note(session, note_id)</code> must filter by owner in the query and return <code>None</code> (shown as 404) for anyone else’s note. Test it with two users.',
      '<b>Encode output.</b> <code>render(note)</code> must HTML-escape the note text. Test a note containing <code>&lt;b&gt;</code> and check the tag is shown as text.',
      '<b>Validate input.</b> Titles: 1–80 printable characters; reject anything else before it reaches the database.',
      '<b>Rate-limit logins.</b> After 5 failed logins for one user in 15 minutes, refuse further tries until the window passes.',
      '<b>Audit log.</b> Write one line per login, failure and note access with time, user and note id. Add a test that no password or session id ever appears in it.',
      '<b>Threat-model it.</b> Draw the data flow, list one STRIDE threat per letter, score them, and link each high one to the test that covers it.'
    ],
    starter: [
      'import hashlib, hmac, html, secrets',
      'import sqlite3, time',
      '',
      'db = sqlite3.connect(":memory:")',
      'db.executescript("""',
      'CREATE TABLE users(name TEXT PRIMARY KEY,',
      '  salt BLOB, hash BLOB);',
      'CREATE TABLE sessions(sid TEXT PRIMARY KEY,',
      '  name TEXT, expires REAL);',
      'CREATE TABLE notes(id INTEGER PRIMARY KEY,',
      '  owner TEXT, title TEXT, body TEXT);',
      '""")',
      'AUDIT = []   # (time, event, user, detail)',
      '',
      'def hash_pw(pw, salt):',
      '    # TODO: hashlib.scrypt(pw.encode(),',
      '    #   salt=salt, n=2**14, r=8, p=1)',
      '    raise NotImplementedError',
      '',
      'def register(name, pw):',
      '    salt = secrets.token_bytes(16)',
      '    db.execute(',
      '        "INSERT INTO users VALUES (?,?,?)",',
      '        (name, salt, hash_pw(pw, salt)))',
      '',
      'def login(name, pw):',
      '    # TODO: check the hash with',
      '    # hmac.compare_digest, rate-limit,',
      '    # create a session, write AUDIT',
      '    return None',
      '',
      'def get_note(sid, note_id):',
      '    # TODO: look up the session, then',
      '    # WHERE id = ? AND owner = ?',
      '    return None',
      '',
      'def render(note):',
      '    # TODO: html.escape the title and body',
      '    return note',
      '',
      '# tests: each one proves a defence',
      'def test_other_user_gets_404():',
      '    register("alice", "correct horse")',
      '    register("bob", "battery staple")',
      '    # TODO: alice adds a note, bob asks',
      '    # for it, assert the result is None'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>CSRF:</b> add a per-session token to every state-changing call and reject requests without the matching token.',
      '<b>MFA:</b> add TOTP with <code>hmac</code> and <code>struct</code> (RFC 6238), allowing one 30-second step of clock drift and refusing a code that was already used.',
      '<b>Secrets:</b> read a server pepper from an environment variable at start-up, and fail loudly if it is missing.',
      '<b>Incident drill:</b> fill the audit log with a fake attack (many failed logins from one source, then a success) and write a function that finds the first bad event and the dwell time.'
    ]
  }
};
