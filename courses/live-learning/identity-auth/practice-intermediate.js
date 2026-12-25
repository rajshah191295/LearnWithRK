/* Identity & Auth track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'jwt-anatomy': {
    quiz: [
      { q: 'Who can read the payload of a signed JWT (HS256)?', o: ['Only the server with the key', 'Only the user’s browser', 'Anyone who has the token, because it is only base64url-encoded', 'Nobody; it is encrypted'], a: 2,
        why: 'A signed JWT is encoded, not encrypted. The signature protects integrity, not secrecy, so never put secrets in the payload.' },
      { q: 'The payload says iat = 1767225600 and exp = 1767226500. How long does the token live?', o: ['15 minutes', '90 seconds', '1 hour', '9 hours'], a: 0,
        why: 'exp − iat = 900 seconds = 15 minutes.' },
      { q: 'An attacker changes sub from u-1042 to admin and keeps the old signature. What does a correct verifier do?', o: ['Accepts it, because the signature is present', 'Accepts it if exp is in the future', 'Asks the user to confirm', 'Rejects it: the HMAC over the new header.payload does not match'], a: 3,
        why: 'The signature covers the exact bytes of header and payload. Any change gives a different HMAC, so the comparison fails.' },
      { q: 'Which verifier behaviour is <b>unsafe</b>?', o: ['Rejecting tokens whose aud is another API', 'Using whatever algorithm the token header names, including “none”', 'Checking exp with a small clock leeway', 'Comparing signatures in constant time'], a: 1,
        why: 'The verifier must pin the expected algorithm. Letting the token choose enables “alg: none” and key-confusion attacks.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Extend <code>verify()</code> so it also rejects a token whose <code>aud</code> is not <code>orders-api</code> and whose <code>iss</code> is not <code>https://id.paperkite.example</code>. Test it with a token made for <code>billing-api</code>.',
      hint: 'After the signature and exp checks, compare claims["aud"] and claims["iss"] with the expected values and raise ValueError on a mismatch.',
      solution: [
        'import base64, hashlib, hmac, json',
        '',
        'def b64url(b): return base64.urlsafe_b64encode(b).rstrip(b"=").decode()',
        'def enc(o): return b64url(json.dumps(o, separators=(",", ":")).encode())',
        'def mac(k, m): return b64url(hmac.new(k, m.encode(), hashlib.sha256).digest())',
        'KEY = b"demo-key-change-me"',
        '',
        'def make(claims):',
        '    h, b = enc({"alg": "HS256", "typ": "JWT"}), enc(claims)',
        '    return ".".join([h, b, mac(KEY, h + "." + b)])',
        '',
        'def verify(token, now):',
        '    h, b, s = token.split(".")',
        '    if not hmac.compare_digest(mac(KEY, h + "." + b), s):',
        '        raise ValueError("bad signature")',
        '    c = json.loads(base64.urlsafe_b64decode(b + "=="))',
        '    if now >= c["exp"]: raise ValueError("expired")',
        '    if c["iss"] != "https://id.paperkite.example": raise ValueError("issuer")',
        '    if c["aud"] != "orders-api": raise ValueError("audience")',
        '    return c',
        '',
        't = make({"iss": "https://id.paperkite.example", "sub": "u-1042",',
        '          "aud": "billing-api", "exp": 1767226500})',
        'try:',
        '    verify(t, 1767226000)',
        'except ValueError as e:',
        '    print("rejected:", e)     # rejected: audience'
      ].join('\n'),
      lang: 'python'
    }
  },

  'oauth-code-flow': {
    quiz: [
      { q: 'In the KakeiBook example, where does Aki type her bank password?', o: ['Into the KakeiBook app', 'At the bank’s authorization server', 'Into an email to KakeiBook', 'Nowhere; OAuth uses no passwords at all'], a: 1,
        why: 'The user authenticates at the authorization server. The client app never sees the password; it only receives a scoped token.' },
      { q: 'What is the <code>state</code> parameter for?', o: ['It stores the access token', 'It sets the token lifetime', 'It lists the scopes', 'It ties the callback to the request this browser started, stopping CSRF'], a: 3,
        why: 'The client creates a random state, remembers it, and checks it on the callback. A mismatch means someone else started that reply.' },
      { q: 'Why does the redirect carry a code rather than the access token itself?', o: ['The browser leg can leak; the code is one-time and needs a private exchange to redeem', 'Codes are shorter', 'Tokens cannot be put in URLs', 'It saves a network call'], a: 0,
        why: 'URLs end up in history and logs. A short-lived code is useless without the client’s proof at the back-channel token endpoint.' },
      { q: 'The access token was issued with scope transactions:read. KakeiBook tries to start a payment. What should the API do?', o: ['Allow it, the token is valid', 'Ask for the user’s password', 'Refuse it with 403 (insufficient scope)', 'Issue a new token automatically'], a: 2,
        why: 'A valid token is not a blank cheque. The API checks the scope for each operation and refuses actions outside it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Build the authorization URL for KakeiBook asking only for <code>transactions:read</code>, with a fresh random <code>state</code>, and write the callback check that refuses a mismatched state.',
      hint: 'Use urllib.parse.urlencode for the query and secrets.token_urlsafe for state. Compare the returned state with the stored one before doing anything else.',
      solution: [
        'from urllib.parse import urlencode, urlparse, parse_qs',
        'import secrets',
        '',
        'state = secrets.token_urlsafe(16)',
        'url = "https://id.hoshibank.example/authorize?" + urlencode({',
        '    "response_type": "code", "client_id": "kakeibook",',
        '    "redirect_uri": "https://kakeibook.example/callback",',
        '    "scope": "transactions:read", "state": state})',
        'print(parse_qs(urlparse(url).query)["scope"])   # [\'transactions:read\']',
        '',
        'def callback(code, returned_state):',
        '    if not secrets.compare_digest(returned_state, state):',
        '        return "refused: state mismatch"',
        '    return "exchange " + code + " at /token"',
        '',
        'print(callback("Sp1x", "forged"))   # refused: state mismatch',
        'print(callback("Sp1x", state))      # exchange Sp1x at /token'
      ].join('\n'),
      lang: 'python'
    }
  },

  'pkce': {
    quiz: [
      { q: 'Why can a mobile app not rely on a client secret?', o: ['Secrets are too long', 'Phones cannot do HTTPS', 'The standard forbids secrets', 'Anything shipped inside an app can be extracted, so it is not secret'], a: 3,
        why: 'Apps on users’ devices are public clients. PKCE gives them a per-login secret instead of a fixed one.' },
      { q: 'What does the app send on the /authorize request?', o: ['The code verifier', 'The access token', 'The code challenge: BASE64URL(SHA-256(verifier))', 'The user’s password'], a: 2,
        why: 'Only the hash goes out first. The verifier itself is revealed only at /token, directly to the server.' },
      { q: 'A thief intercepts the authorization code but not the verifier. What happens at /token?', o: ['Tokens are issued to the thief', 'The server refuses: the verifier is missing or does not hash to the stored challenge', 'The user is asked to approve again', 'The code is extended'], a: 1,
        why: 'The server hashes the presented verifier and compares it with the stored challenge. Without the verifier, it returns invalid_grant.' },
      { q: 'Which statement matches current guidance (RFC 9700)?', o: ['PKCE for all clients, using S256', 'PKCE only for mobile apps', 'PKCE with the plain method is best', 'PKCE replaces HTTPS'], a: 0,
        why: 'Use PKCE for every client type, and use S256, which never sends the verifier until the token request.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>new_pkce()</code> that returns a (verifier, challenge) pair, and check that your function gives <code>E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM</code> for the RFC 7636 example verifier.',
      hint: 'challenge = base64url(sha256(verifier)) without padding. Split the hashing into its own function so you can test it with a fixed input.',
      solution: [
        'import base64, hashlib, secrets',
        '',
        'def s256(v):',
        '    d = hashlib.sha256(v.encode()).digest()',
        '    return base64.urlsafe_b64encode(d).rstrip(b"=").decode()',
        '',
        'def new_pkce():',
        '    v = secrets.token_urlsafe(32)',
        '    return v, s256(v)',
        '',
        'v, c = new_pkce()',
        'print(len(v), s256(v) == c)          # 43 True',
        'print(s256("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"))',
        '# E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM'
      ].join('\n'),
      lang: 'python'
    }
  },

  'oidc-id-token': {
    quiz: [
      { q: 'What does adding the scope <code>openid</code> change?', o: ['The response also contains an ID token about the login', 'Nothing', 'The access token becomes encrypted', 'The user skips consent'], a: 0,
        why: 'scope=openid makes it an OpenID Connect request, and the token response includes a signed ID token.' },
      { q: 'An ID token has aud = budget-app, but your client id is kakeibook. What do you do?', o: ['Accept it if the signature is valid', 'Reject it: it was issued for another app', 'Accept it if the email matches', 'Use it as an access token instead'], a: 1,
        why: 'aud must contain your client id. A token for another app must not log anyone into yours.' },
      { q: 'Which value is the right long-term key for a user account?', o: ['email', 'name', 'iss + sub', 'nonce'], a: 2,
        why: 'sub is stable and unique within an issuer. Emails and names can change; nonce is per login.' },
      { q: 'The same ID token is replayed later in a different session at now = 1767226600 (exp 1767226500). Which checks fail?', o: ['Only the signature', 'iss and aud', 'None', 'exp and nonce'], a: 3,
        why: 'It is past exp, and its nonce belongs to another login. The signature, issuer and audience are still fine.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>account_key(claims)</code> that returns the key you would store users under, and a check that refuses an ID token when <code>aud</code> is a list that does not include <code>kakeibook</code>.',
      hint: 'aud can be a string or a list. Normalise it to a list first. The account key combines iss and sub.',
      solution: [
        'def aud_ok(claims, client_id="kakeibook"):',
        '    aud = claims["aud"]',
        '    return client_id in (aud if isinstance(aud, list) else [aud])',
        '',
        'def account_key(claims):',
        '    return claims["iss"] + "|" + claims["sub"]',
        '',
        'c = {"iss": "https://id.paperkite.example", "sub": "u-1042",',
        '     "aud": ["budget-app", "reports"]}',
        'print(aud_ok(c))           # False: refuse',
        'c["aud"] = ["kakeibook"]',
        'print(aud_ok(c), account_key(c))'
      ].join('\n'),
      lang: 'python'
    }
  }
});
