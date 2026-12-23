/* Cybersecurity track — quiz + Try-it for the intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {

  'csrf': {
    quiz: [
      { q: 'Why does the forged POST from evil.example carry Alice’s session cookie?', o: ['evil.example read the cookie with JavaScript', 'The browser adds cookies to every request to bank.example, whichever page started it', 'Alice typed the cookie into the form', 'The bank sent the cookie to evil.example'], a: 1,
        why: 'Cookies belong to the site they are sent <b>to</b>. That is why the cookie proves who is asking, but not which page asked.' },
      { q: 'Why can’t evil.example put the right CSRF token in its form?', o: ['The token is encrypted', 'Tokens only work on GET requests', 'The same-origin policy stops it from reading bank pages, so it never sees the token', 'It can, but the token expires too quickly'], a: 2,
        why: 'Another site can make the browser <b>send</b> a request, but it cannot <b>read</b> the bank’s responses. The token only appears in those responses.' },
      { q: 'What does <code>SameSite=Lax</code> change in the attack?', o: ['The cookie is encrypted', 'JavaScript can no longer read the cookie', 'The cookie is sent over HTTPS only', 'The browser does not attach the cookie to a POST started by another site'], a: 3,
        why: 'With no cookie the request has no session, so the bank answers 401. <code>HttpOnly</code> and <code>Secure</code> are the other two options.' },
      { q: 'Why compare the token with <code>hmac.compare_digest</code> instead of <code>==</code>?', o: ['It takes the same time however many characters match, so timing does not leak the token', 'It is faster than ==', 'It decrypts the token first', '== does not work on strings'], a: 0,
        why: 'A normal comparison can stop at the first wrong character. Measuring that time could reveal the token bit by bit; a constant-time compare does not.' }
    ],
    tryit: {
      task: 'Write <code>check(form, sess, origin)</code> that returns 401 without a session, 403 for a foreign Origin, 403 for a missing or wrong token, and 200 otherwise. Test it with the real form and two forged requests.',
      hint: 'Check in order: session, Origin against an allow-list, then <code>hmac.compare_digest(form.get("csrf", ""), sess["csrf"])</code>.',
      solution: [
        'import hmac, secrets',
        '',
        'ME = {"https://bank.example"}',
        'BANK, EVIL = ("https://bank.example",',
        '              "https://evil.example")',
        '',
        'def login(sess, user):',
        '    sess["user"] = user',
        '    sess["csrf"] = secrets.token_urlsafe(32)',
        '',
        'def check(form, sess, origin):',
        '    if "user" not in sess:',
        '        return 401',
        '    if origin not in ME:',
        '        return 403',
        '    sent = form.get("csrf", "")',
        '    if not hmac.compare_digest(',
        '            sent, sess["csrf"]):',
        '        return 403',
        '    return 200',
        '',
        's = {}',
        'login(s, "alice")',
        'real = {"csrf": s["csrf"], "amount": "10"}',
        'fake = {"amount": "50000"}',
        'print(check(real, s, BANK))   # 200',
        'print(check(fake, s, EVIL))   # 403',
        'print(check(fake, s, BANK))   # 403',
        'print(check(real, {}, BANK))  # 401'
      ].join('\n'),
      lang: 'python'
    }
  },

  'secrets-handling': {
    quiz: [
      { q: 'A key was committed, and the next commit deleted that line. Is the key safe now?', o: ['Yes, the latest code has no key', 'Yes, if the repository is private', 'No: old commits and every clone still contain it, so rotate the key', 'No, but rewriting git history fixes it completely'], a: 2,
        why: 'Git keeps every version, and clones, forks and backups already copied it. Only <b>rotating</b> (new key, old one revoked) makes those copies useless.' },
      { q: 'Why does the scanner flag <code>kp_live_9fQ2xLr7Vt3mZ8wB</code> but not <code>password_reset_url</code>?', o: ['It is longer than 10 characters', 'It contains underscores', 'It contains only digits', 'Its characters are random-looking: 4.50 bits per character, over the 4.0 threshold'], a: 3,
        why: 'Entropy measures how spread out the characters are. Normal words repeat letters and score about 3.3–3.4; random keys score higher.' },
      { q: 'Where should the production key come from?', o: ['Injected at run time from a vault or CI secret store, for example as an environment variable', 'A constant in <code>config.py</code>', 'A comment next to the code that uses it', 'The project README'], a: 0,
        why: 'Then the key is never in git, images or tickets, and it can be rotated without a code change.' },
      { q: 'Which log line is safe?', o: ['<code>key=kp_live_9fQ2xLr7Vt3mZ8wB</code>', '<code>key ok, len=24</code>', 'the first 20 characters of the key', 'the key encoded in base64'], a: 1,
        why: 'Logs are copied to many tools and people. Log a fact about the secret (it is set, its length), never the value or most of it. Base64 is not protection.' }
    ],
    tryit: {
      task: 'Write <code>find_secrets(text)</code> that returns every token of 20 or more characters with an entropy of at least 4.0 bits per character. Test it on a line with the fictional key and a line with a normal name.',
      hint: 'Split with <code>re.findall(r"[\\w\\-]+", text)</code>. Entropy is <code>-sum(p * log2(p))</code> over the character frequencies, using <code>Counter</code>.',
      solution: [
        'import re',
        'from collections import Counter',
        'from math import log2',
        '',
        'def entropy(s):',
        '    n = len(s)',
        '    return -sum(k / n * log2(k / n)',
        '        for k in Counter(s).values())',
        '',
        'def find_secrets(text, th=4.0, size=20):',
        '    hits = []',
        '    for t in re.findall(r"[\\w\\-]+", text):',
        '        if len(t) >= size and \\',
        '                entropy(t) >= th:',
        '            hits.append(t)',
        '    return hits',
        '',
        'src = (\'KEY = "kp_live_9fQ2xLr7Vt3mZ8wB"\\n\'',
        '       \'URL = "password_reset_url"\')',
        'print(find_secrets(src))',
        '# [\'kp_live_9fQ2xLr7Vt3mZ8wB\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'mfa': {
    quiz: [
      { q: 'What two inputs make a TOTP code?', o: ['The password and the user name', 'The phone number and the date', 'A random number sent by the server', 'A secret key shared at set-up and the current time step (time ÷ 30)'], a: 3,
        why: 'Code = HMAC-SHA1(key, ⌊t ÷ 30⌋), cut down to 6 digits. Both sides have the key and a clock, so both get the same code without talking.' },
      { q: 'The last HMAC byte is <code>ff</code>. Which bytes become the code?', o: ['Bytes 15–18, because the low 4 bits of ff are 15', 'Bytes 0–3', 'Bytes 16–19', 'The last 6 bytes'], a: 0,
        why: 'Dynamic truncation: offset = last byte &amp; 0x0F. 0xff &amp; 0x0f = 15, so bytes 15, 16, 17 and 18 are used.' },
      { q: 'Why does <code>verify()</code> keep <code>last</code>?', o: ['To count failed tries', 'So the same code cannot be used twice, even inside its window', 'To correct clock drift', 'To make HMAC faster'], a: 1,
        why: 'A code seen once (for example over someone’s shoulder or in a log) must not work again. Any n ≤ last is refused.' },
      { q: 'Why are passkeys stronger against phishing than TOTP codes?', o: ['They are longer numbers', 'They change every 10 seconds', 'The browser signs the real site’s origin, so a look-alike site gets nothing useful', 'They are sent by SMS'], a: 2,
        why: 'A TOTP code is just digits a person can type into any site, and a fake site can forward them within 30 s. A passkey signature only works for the origin it was made for.' }
    ],
    tryit: {
      task: 'Write <code>totp(key, t)</code> and <code>verify(key, code, now, last)</code> with only the standard library. Check that the secret <code>JBSWY3DPEHPK3PXP</code> gives <code>260025</code> at <code>t = 1767225600</code>, and that the same code is refused the second time.',
      hint: 'Use <code>struct.pack(">Q", n)</code> for the counter and <code>hmac.new(key, msg, hashlib.sha1)</code>. Offset = <code>h[19] &amp; 0x0F</code>. In <code>verify</code>, try n − 1, n and n + 1 and skip any n ≤ last.',
      solution: [
        'import base64, hashlib, hmac, struct',
        '',
        'def totp(key, t, step=30):',
        '    n = int(t // step)',
        '    h = hmac.new(key, struct.pack(">Q", n),',
        '                 hashlib.sha1).digest()',
        '    o = h[19] & 0x0F',
        '    x = struct.unpack(">I", h[o:o + 4])[0]',
        '    return (x & 0x7FFFFFFF) % 10**6',
        '',
        'def verify(key, code, now, last):',
        '    for d in (-1, 0, 1):',
        '        n = int(now // 30) + d',
        '        if n <= last:',
        '            continue',
        '        if totp(key, n * 30) == code:',
        '            return n',
        '    return None',
        '',
        'key = base64.b32decode("JBSWY3DPEHPK3PXP")',
        't = 1767225600',
        'print(totp(key, t))           # 260025',
        'n = verify(key, 260025, t + 20, -1)',
        'print(n)                      # 58907520',
        'print(verify(key, 260025, t, n))  # None'
      ].join('\n'),
      lang: 'python'
    }
  },

  'input-validation': {
    quiz: [
      { q: 'Why is <code>"2"</code> (text) rejected for <code>qty</code> although it looks like a number?', o: ['The rule asks for a whole number; text is a different type and may behave differently later', 'Strings are always attacks', 'JSON cannot hold strings', 'It is too short'], a: 0,
        why: 'Type checks keep surprises out: <code>"2" * 1200</code> in Python is a long string, not 2,400. Accept the type you need, or convert and check on purpose.' },
      { q: 'Block-list (“no <code>\'</code> or <code>;</code>”) versus allow-list (<code>{S, M, L}</code>) for size: what did the lesson show?', o: ['Both blocked every bad value', 'The block-list let XXL and an empty value through; the allow-list let none through', 'The allow-list let <code>M\';--</code> through', 'The block-list rejected <code>M</code>'], a: 1,
        why: 'A block-list only stops what you thought of. An allow-list names the good values, so everything else fails.' },
      { q: 'Why normalise the coupon with NFKC before matching the pattern?', o: ['To encrypt it', 'To make it shorter', 'So full-width <code>ｓａｖｅ１０</code> becomes ASCII <code>SAVE10</code> and the value you check is the value you use', 'To remove the digits'], a: 2,
        why: 'Different spellings of the same text must become one form first. Checking the raw value and then using a normalised one lets bad data slip between the two.' },
      { q: 'The note <code>It\'s &lt;b&gt;great&lt;/b&gt;</code> passes validation. What does it still need?', o: ['Nothing: valid means safe', 'A longer maximum length', 'A client-side check', 'Parameterized SQL when stored and output encoding when shown'], a: 3,
        why: 'Validation checks that data makes sense. It does not stop allowed characters such as quotes or &lt; from mattering to SQL or HTML.' }
    ],
    tryit: {
      task: 'Write <code>validate(d)</code> that returns a list of error keys for <code>qty</code> (int 1–10), <code>size</code> (S, M or L) and <code>coupon</code> (optional; NFKC, strip, upper, then exactly 6 of A–Z/0–9). Test the bad order from the lesson and the good one with a full-width coupon.',
      hint: 'Use <code>type(q) is int</code> (so <code>True</code> and <code>"2"</code> fail), <code>unicodedata.normalize("NFKC", s)</code> and <code>re.fullmatch</code>.',
      solution: [
        'import re, unicodedata as ud',
        'SIZES = {"S", "M", "L"}',
        'CODE = re.compile(r"[A-Z0-9]{6}")',
        '',
        'def validate(d):',
        '    err = []',
        '    q = d.get("qty")',
        '    if type(q) is not int or \\',
        '            not 1 <= q <= 10:',
        '        err.append("qty")',
        '    if d.get("size") not in SIZES:',
        '        err.append("size")',
        '    c = str(d.get("coupon", ""))',
        '    c = ud.normalize("NFKC", c)',
        '    c = c.strip().upper()',
        '    if c and not CODE.fullmatch(c):',
        '        err.append("coupon")',
        '    return err',
        '',
        'bad = {"qty": -3, "size": "XXL",',
        '       "coupon": "SAVE-10"}',
        'good = {"qty": 2, "size": "M",',
        '        "coupon": "ｓａｖｅ１０ "}',
        'print(validate(bad))   # 3 error keys',
        'print(validate(good))  # []'
      ].join('\n'),
      lang: 'python'
    }
  }
});
