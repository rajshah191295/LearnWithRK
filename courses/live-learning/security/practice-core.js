/* Cybersecurity track — quiz + Try-it for the Foundations lessons (scenes.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {

  'encryption': {
    quiz: [
      { q: 'Why can’t Alice simply send the symmetric key K to Bob over the network?', o: ['Eve can copy K on the way and then read every message', 'K is too large to send', 'An AES key works for one message only', 'Bob’s computer cannot store keys'], a: 0,
        why: 'Whoever holds K can decrypt. That is the key-sharing problem the animation shows when Eve copies K.' },
      { q: 'Alice locks K with Bob’s <b>public</b> key. Who can unlock it?', o: ['Anyone who has the public key', 'Only Bob, with his private key', 'Eve, by copying the 256 bytes', 'Alice and Bob, with the public key'], a: 1,
        why: 'The public key only locks. The matching private key never leaves Bob, so only he can unlock.' },
      { q: 'Why do real systems use RSA just to move the key and AES for the data?', o: ['RSA cannot encrypt text', 'AES is the asymmetric one', 'RSA is slow and can only encrypt small data (RSA-2048 with OAEP: up to 190 bytes)', 'AES needs no key'], a: 2,
        why: 'This is the <b>hybrid</b> recipe behind HTTPS: slow asymmetric crypto for one small key, fast symmetric crypto for everything else.' },
      { q: 'In the hybrid step, what does Eve see on the network?', o: ['“meet at 9” in clear text', 'Bob’s private key', 'The key K', 'Only the token <code>gAAAAA…</code>, which she cannot read'], a: 3,
        why: 'K crossed the network only inside RSA encryption, and the message only inside AES. Eve sees ciphertext and nothing else.' }
    ],
    tryit: {
      task: 'Build the hybrid scheme from the lesson: make a Fernet key, encrypt a message with it, wrap the key with Bob’s RSA public key (OAEP), then unwrap it with the private key and decrypt. Print the plaintext and the size of the wrapped key.',
      hint: 'Use <code>priv.public_key().encrypt(k, oaep)</code> and <code>priv.decrypt(wrapped, oaep)</code> with the same OAEP padding object.',
      solution: [
        'from cryptography.fernet import Fernet',
        'from cryptography.hazmat.primitives \\',
        '    import hashes',
        'from cryptography.hazmat.primitives \\',
        '    .asymmetric import rsa, padding',
        '',
        'priv = rsa.generate_private_key(',
        '    public_exponent=65537, key_size=2048)',
        'oaep = padding.OAEP(',
        '    mgf=padding.MGF1(hashes.SHA256()),',
        '    algorithm=hashes.SHA256(), label=None)',
        '',
        '# Alice',
        'k = Fernet.generate_key()',
        'token = Fernet(k).encrypt(b"meet at 9")',
        'pub = priv.public_key()',
        'wrapped = pub.encrypt(k, oaep)',
        '# Bob',
        'k2 = priv.decrypt(wrapped, oaep)',
        'print(Fernet(k2).decrypt(token))',
        'print(len(wrapped))     # 256 bytes'
      ].join('\n'),
      lang: 'python'
    }
  },

  'password-hashing': {
    quiz: [
      { q: 'Change one letter (<code>hello</code> → <code>Hello</code>). How much of the SHA-256 digest changes in the lesson?', o: ['1 hex digit', '61 of 64 hex digits', 'Exactly half', 'Nothing'], a: 1,
        why: 'The <b>avalanche effect</b>: a tiny change in the input changes the digest completely, so similar passwords give unrelated hashes.' },
      { q: 'Alice and Bob both use <code>password123</code>, stored with plain SHA-256 and no salt. What does a thief notice?', o: ['Nothing, the hashes look random', 'The hashes are encrypted', 'The two hashes are identical, and a precomputed table cracks both at once', 'The passwords are stored in clear'], a: 2,
        why: 'The same input always gives the same fast hash, so one lookup in a table of common passwords cracks every user who chose it.' },
      { q: 'What does bcrypt’s cost 12 mean?', o: ['The salt has 12 characters', 'The hash is 12 bytes long', 'The hash expires after 12 logins', '2¹² = 4,096 rounds, so every guess takes real time'], a: 3,
        why: 'A deliberately slow hash turns billions of guesses per second into thousands. Raise the cost as hardware gets faster.' },
      { q: 'How does <code>checkpw</code> check a login when the salt is not stored in its own column?', o: ['It reads the salt from the stored hash string, re-hashes the attempt and compares', 'It decrypts the stored hash', 'It asks the user for the salt', 'It compares plain-text passwords'], a: 0,
        why: 'The bcrypt string holds <code>$2b$12$</code> + 22-character salt + hash. Hashes cannot be decrypted; you hash the attempt and compare.' }
    ],
    tryit: {
      task: 'With only the standard library, write <code>hash_pw(pw)</code> (random 16-byte salt + PBKDF2-SHA256) and <code>check_pw(pw, salt, digest)</code>. Show that the same password stored twice gives different digests, and that a wrong password fails.',
      hint: '<code>hashlib.pbkdf2_hmac("sha256", pw.encode(), salt, rounds)</code>, <code>os.urandom(16)</code> for the salt and <code>hmac.compare_digest</code> to compare.',
      solution: [
        'import hashlib, hmac, os',
        '',
        'ROUNDS = 200_000   # slow on purpose',
        '',
        'def hash_pw(pw, salt=None):',
        '    salt = salt or os.urandom(16)',
        '    d = hashlib.pbkdf2_hmac(',
        '        "sha256", pw.encode(), salt, ROUNDS)',
        '    return salt, d',
        '',
        'def check_pw(pw, salt, d):',
        '    _, d2 = hash_pw(pw, salt)',
        '    return hmac.compare_digest(d, d2)',
        '',
        's1, d1 = hash_pw("password123")',
        's2, d2 = hash_pw("password123")',
        'print(d1 == d2)                    # False',
        'print(check_pw("password123", s1, d1))',
        'print(check_pw("password124", s1, d1))'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tls-handshake': {
    quiz: [
      { q: 'How do the browser and server agree on a secret that Eve, who sees every message, cannot compute?', o: ['The server sends the key inside ServerHello', 'The browser encrypts a key with the certificate', 'ECDHE: each side mixes its own secret with the other side’s key share', 'They reuse the key from the last visit'], a: 2,
        why: 'Only the shares A and B cross the network. Computing S needs a secret a or b, which never leaves its side.' },
      { q: 'What does the browser check when it walks the certificate chain?', o: ['Only the expiry date', 'That the server answers quickly', 'That the SNI name is encrypted', 'Each signature up to a Root CA it already trusts, plus the name and the dates'], a: 3,
        why: 'example.com is signed by the Intermediate CA, which is signed by a Root CA in the browser’s trust store. Name and validity dates must match too.' },
      { q: 'How many round trips does a full TLS 1.3 handshake need before the browser sends its request?', o: ['1', '2', '3', 'None, ever'], a: 0,
        why: 'ClientHello carries a key share straight away, so after one round trip the browser sends Finished together with <code>GET /</code>.' },
      { q: 'With HTTPS, what can Eve on the wire still see?', o: ['The password in the POST body', 'IP addresses, the SNI name, sizes and timing', 'The page content', 'The session keys'], a: 1,
        why: 'TLS hides the content but not the metadata. That is why the lesson ends with “still visible: IPs, SNI name, sizes and timing”.' }
    ],
    tryit: {
      task: 'Simulate the idea of the key exchange with toy Diffie-Hellman numbers: each side picks a secret, sends <code>g^secret mod p</code>, and computes the shared value from the other side’s share. Check that both sides get the same number.',
      hint: 'Python’s <code>pow(base, exp, mod)</code> does modular powers. Client: <code>pow(B, a, p)</code>; server: <code>pow(A, b, p)</code>.',
      solution: [
        'import secrets',
        '',
        '# toy numbers; real TLS 1.3 uses X25519',
        'p, g = 4294967291, 5   # 2**32 - 5, prime',
        'a = secrets.randbelow(p - 2) + 1  # client',
        'b = secrets.randbelow(p - 2) + 1  # server',
        '',
        'A = pow(g, a, p)   # in ClientHello',
        'B = pow(g, b, p)   # in ServerHello',
        '',
        's_client = pow(B, a, p)',
        's_server = pow(A, b, p)',
        'print(s_client == s_server)   # True',
        '# Eve knows p, g, A and B, but not a or b'
      ].join('\n'),
      lang: 'python'
    }
  },

  'authentication': {
    quiz: [
      { q: 'Why is the session cookie set with <code>HttpOnly</code>?', o: ['So it is sent over HTTPS only', 'So it expires after 15 minutes', 'So other sites can read it', 'So JavaScript, including an injected script, cannot read it'], a: 3,
        why: '<code>Secure</code> means HTTPS only and <code>SameSite</code> limits cross-site requests. <code>HttpOnly</code> hides the cookie from <code>document.cookie</code>.' },
      { q: 'Someone edits <code>"role": "user"</code> to <code>"admin"</code> in a JWT. What happens?', o: ['The HMAC no longer matches the signature, so the server rejects the token', 'The server grants admin rights', 'The token becomes encrypted', 'Nothing, the server ignores the payload'], a: 0,
        why: 'The signature covers header and payload. Without the server’s secret, nobody can make a matching signature for the changed payload.' },
      { q: 'Mallory knows Alice’s password but does not have her phone. Why does the login fail?', o: ['The password hash changed', 'The 6-digit code comes from a secret on Alice’s phone and the clock, which Mallory does not have', 'The cookie is HttpOnly', 'The JWT expired'], a: 1,
        why: 'MFA needs something you know <b>and</b> something you have. The password check passes, the code check fails → 401.' },
      { q: 'What is the main difference between a session id and a JWT?', o: ['JWTs are encrypted, session ids are not', 'Session ids are signed with HS256', 'A session id points to state stored on the server; a JWT carries signed claims and needs no lookup', 'There is no difference'], a: 2,
        why: 'Sessions are easy to revoke (delete the row). JWTs scale without a lookup but stay valid until <code>exp</code>. The JWT payload is only encoded, not encrypted.' }
    ],
    tryit: {
      task: 'With only the standard library, write <code>sign(claims)</code> and <code>verify(token)</code> for an HS256 JWT. Show that the real token verifies and that a token whose payload says <code>"role": "admin"</code> does not.',
      hint: 'base64url without <code>=</code> padding for each part; the signature is <code>HMAC-SHA256(secret, header + "." + payload)</code>. Compare with <code>hmac.compare_digest</code>.',
      solution: [
        'import base64, hashlib, hmac, json',
        '',
        'SECRET = b"example-secret"',
        '',
        'def b64(raw):',
        '    s = base64.urlsafe_b64encode(raw)',
        '    return s.rstrip(b"=").decode()',
        '',
        'def part(obj):',
        '    return b64(json.dumps(obj).encode())',
        '',
        'def mac(h, p):',
        '    m = f"{h}.{p}".encode()',
        '    return b64(hmac.new(SECRET, m,',
        '               hashlib.sha256).digest())',
        '',
        'def sign(claims):',
        '    h = part({"alg": "HS256", "typ": "JWT"})',
        '    p = part(claims)',
        '    return f"{h}.{p}.{mac(h, p)}"',
        '',
        'def verify(tok):',
        '    h, p, s = tok.split(".")',
        '    return hmac.compare_digest(mac(h, p), s)',
        '',
        't = sign({"sub": "alice", "role": "user"})',
        'h, p, s = t.split(".")',
        'evil = part({"sub": "alice",',
        '             "role": "admin"})',
        'print(verify(t))                  # True',
        'print(verify(f"{h}.{evil}.{s}"))  # False'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sql-injection': {
    quiz: [
      { q: 'Why does the input <code>\' OR \'1\'=\'1</code> log in as alice?', o: ['Its quote closes the password string early, and <code>OR \'1\'=\'1\'</code> makes the WHERE true for every row', 'The database ignores passwords', 'It is alice’s real password', 'The ORM turns it into admin access'], a: 0,
        why: 'Pasted into the SQL text, the input changes the query’s structure. AND binds first, then <code>FALSE OR TRUE</code> is true for every row.' },
      { q: 'What does a parameterized query change?', o: ['It encrypts the input', 'The SQL text is fixed first; the values travel separately as data', 'It deletes quotes from the input', 'It runs the query twice'], a: 1,
        why: 'The database parses <code>name = ? AND password = ?</code> before any input arrives, so the input can never become SQL code.' },
      { q: 'With placeholders, what is the password compared with?', o: ['Nothing, the check is skipped', 'The result of <code>1=1</code>', 'The literal 11-character text <code>\' OR \'1\'=\'1</code>, so 0 rows match', 'Every row in the table'], a: 2,
        why: 'As data, the input is just text. No user has that text as a password, so the login fails.' },
      { q: 'Why does the app use a read-only database account (<code>app_ro</code>)?', o: ['It makes queries faster', 'It replaces parameterized queries', 'It hides the table names', 'If a bug slips through, the account still cannot UPDATE or DROP tables'], a: 3,
        why: '<b>Least privilege</b> limits the damage of a mistake. It is a second layer, not a replacement for placeholders.' }
    ],
    tryit: {
      task: 'In an in-memory SQLite database with two users, run the login query twice with the textbook input: once built by string concatenation and once with <code>?</code> placeholders. Print how many rows each one returns.',
      hint: '<code>sqlite3.connect(":memory:")</code>; pass values as a tuple: <code>db.execute(q, (name, pw))</code>.',
      solution: [
        'import sqlite3',
        '',
        'db = sqlite3.connect(":memory:")',
        'db.execute("CREATE TABLE users"',
        '           "(name TEXT, password TEXT)")',
        'db.executemany(',
        '    "INSERT INTO users VALUES (?, ?)",',
        '    [("alice", "s3cret"), ("bob", "pw2")])',
        '',
        'name, pw = "alice", "\' OR \'1\'=\'1"',
        '',
        '# VULNERABLE: input pasted into the SQL',
        'bad = ("SELECT * FROM users WHERE name=\'"',
        '       + name + "\' AND password=\'"',
        '       + pw + "\'")',
        'print(len(db.execute(bad).fetchall()))  # 2',
        '',
        '# FIXED: placeholders',
        'good = ("SELECT * FROM users "',
        '        "WHERE name = ? AND password = ?")',
        'rows = db.execute(good, (name, pw))',
        'print(len(rows.fetchall()))             # 0'
      ].join('\n'),
      lang: 'python'
    }
  },

  'xss': {
    quiz: [
      { q: 'Why does the comment run as code in Bob’s browser?', o: ['Bob clicked on it', 'The server pasted the text into the page as raw HTML', 'The comment was encrypted', 'The CSP header allowed it'], a: 1,
        why: '<code>"&lt;p&gt;" + c.text + "&lt;/p&gt;"</code> sends the tag as markup. The browser cannot tell it apart from the site’s own code.' },
      { q: 'After output encoding, what does Bob’s browser show?', o: ['An alert box', 'An empty comment', 'The characters <code>&lt;script&gt;alert(1)&lt;/script&gt;</code> as plain text', 'A CSP error'], a: 2,
        why: '<code>&lt;</code> becomes <code>&amp;lt;</code>, so the browser draws a less-than sign instead of starting a tag.' },
      { q: 'What does the header <code>script-src \'self\'</code> do?', o: ['Encodes the page output', 'Hides cookies from scripts', 'Blocks every script, including the site’s own files', 'Makes the browser refuse inline scripts, while script files from the site itself still run'], a: 3,
        why: 'CSP is a safety net: even if an injected tag slips through, the browser refuses to run it.' },
      { q: 'Why add <code>HttpOnly</code> to the session cookie when output is already encoded?', o: ['If a script slips through anyway, <code>document.cookie</code> cannot read the session id', 'It blocks every kind of XSS', 'It escapes HTML', 'It sends the cookie over HTTPS only'], a: 0,
        why: 'Defense in depth: encoding is the fix; CSP and HttpOnly limit the damage if something is missed.' }
    ],
    tryit: {
      task: 'Write <code>show(text)</code> that returns a comment as safe HTML, and a <code>headers()</code> function that returns a CSP allowing only the site’s own scripts. Check that the textbook payload no longer contains a real <code>&lt;script</code> tag.',
      hint: 'Python’s standard library has <code>html.escape</code>; it also escapes quotes by default.',
      solution: [
        'from html import escape',
        '',
        'def show(text):',
        '    return f"<p>{escape(text)}</p>"',
        '',
        'def headers():',
        '    return {"Content-Security-Policy":',
        '            "script-src \'self\'"}',
        '',
        'out = show("<script>alert(1)</script>")',
        'assert "<script" not in out',
        'print(out)  # <p>&lt;script&gt;alert(1)...',
        'print(show(\'Tom & "Jerry"\'))',
        '# <p>Tom &amp; &quot;Jerry&quot;</p>'
      ].join('\n'),
      lang: 'python'
    }
  }
});
