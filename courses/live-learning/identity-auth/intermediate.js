/* Identity & Auth track: Intermediate (level 'mid'): JWT anatomy, OAuth 2.0 code flow, PKCE, OpenID Connect.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses the IDAU kit from core.js: one draw(a, k) per lesson paints the full end state of step k.
 * Token strings were computed with the Python shown on the code panel; checks throw if they drift.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.IDAU, kv = K.kv, chk = K.chk, comma = K.comma;
  var S = [];

  /* ======================= 5. Inside a JWT ======================= */
  (function () {
    var L = new K.L('idau-jw-');
    var HEAD = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9';
    var BODY = 'eyJpc3MiOiJodHRwczovL2lkLnBhcGVya2l0ZS5leGFtcGxlIiwic3ViIjoidS0xMDQyIiwiYXVkIjoib3JkZXJzLWFwaSIsImlhdCI6MTc2NzIyNTYwMCwiZXhwIjoxNzY3MjI2NTAwfQ';
    var TBODY = 'eyJpc3MiOiJodHRwczovL2lkLnBhcGVya2l0ZS5leGFtcGxlIiwic3ViIjoiYWRtaW4iLCJhdWQiOiJvcmRlcnMtYXBpIiwiaWF0IjoxNzY3MjI1NjAwLCJleHAiOjE3NjcyMjY1MDB9';
    var SIG = 'kHfAIsaIoODj4brrz2NojFhg1UrjpHERIs14UlAPwJQ', TSIG = 'dtmXEhm71adGyx0eB5zWN2w9LA7DXqKRA743kOe5gLs';
    var IAT = 1767225600, EXP = 1767226500, NOW_LATE = 1767226500;
    var dec = function (s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(atob(s)); };
    var C = dec(BODY), H = dec(HEAD), T = dec(TBODY);
    chk(H.alg === 'HS256' && C.sub === 'u-1042' && C.iat === IAT && C.exp === EXP && EXP - IAT === 900 &&
      T.sub === 'admin' && T.exp === EXP && SIG.length === 43 && TSIG !== SIG && NOW_LATE >= EXP, 'jwt');
    var short = function (s) { return s.substr(0, 8) + '…' + s.substr(-4); };

    var draw = function (a, k) {
      var on = ['tok'];
      if (k >= 1) on.push('hdr');
      if (k >= 2) on.push('pay');
      if (k >= 3) on.push('tm');
      if (k >= 5) on.push('sig');
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      L.text(a, 'bd', k === 6 ? TBODY : BODY);
      L.text(a, 'sub', k === 6 ? 'admin' : 'u-1042');
      L.tone(a, 'sub', k === 6 ? 'red' : '');
      L.tone(a, 'ex', k === 7 ? 'red' : k === 3 ? 'amber' : '');
      L.tone(a, 'ia', k === 3 ? 'amber' : '');
      L.text(a, 'tmt', k === 7 ? 'now ' + NOW_LATE + ' ≥ exp<br><span class="idau-no">expired</span>' :
        'exp − iat = ' + (EXP - IAT) + ' s<br>= ' + (EXP - IAT) / 60 + ' minutes');
      L.text(a, 'calc', k === 6 ? 'recomputed: ' + short(TSIG) : 'computed: ' + short(SIG));
      L.text(a, 'ss', k === 6 ? '<span class="idau-no">✗ mismatch: rejected</span>' : k === 7 ? '<span class="idau-ok">✓ signature</span>' :
        k >= 8 ? '<span class="idau-ok">✓ alg · sig · exp · iss · aud</span>' : '<span class="idau-ok">✓ matches</span>');
      L.tone(a, 'sig', k === 6 ? 'red' : 'blue');
      L.tone(a, 'tok', k === 6 ? 'red' : '');
      var notes = [
        ['gray', 'Three parts, two dots. Header and payload are JSON; the signature is raw bytes. All three are base64url.'],
        ['red', 'Header: <b>alg HS256</b>, typ JWT. The server must still decide for itself which algorithm it accepts.'],
        ['purple', 'Registered claims have short names: <b>iss</b> issuer, <b>sub</b> subject, <b>aud</b> audience, <b>iat</b> issued at, <b>exp</b> expiry.'],
        ['amber', 'iat ' + IAT + ' is 2026-01-01 00:00 UTC. Fifteen minutes later, at ' + EXP + ', the token expires.'],
        ['red', 'Paste the middle part into any base64 decoder and the claims appear. <b>Signed is not secret.</b>'],
        ['blue', 'The server recomputes the HMAC over “header.payload” and compares it with the third part.'],
        ['red', 'The attacker kept the old signature, but the payload bytes changed, so the recomputed HMAC differs.'],
        ['red', 'Signature fine, time not: at ' + NOW_LATE + ' the token is expired, so the API answers 401.'],
        ['green', 'Checklist: accept only the expected <b>alg</b>, then verify the signature, <b>exp</b>, <b>iss</b> and <b>aud</b>.']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    S.push({
      level: 'mid', id: 'jwt-anatomy', title: 'Inside a JWT', pillar: 'Tokens', file: 'jwt.py',
      tag: 'A JWT is <b>header.payload.signature</b>. Anyone can read it; only the key holder can sign it. Verify the signature <b>and</b> the claims.',
      code: [
        'import base64, hashlib, hmac, json',
        '',
        'def b64url(b):',
        '    s = base64.urlsafe_b64encode(b)',
        '    return s.rstrip(b"=").decode()',
        '',
        'def enc(obj):',
        '    j = json.dumps(obj, separators=(",", ":"))',
        '    return b64url(j.encode())',
        '',
        'def mac(key, msg):',
        '    d = hmac.new(key, msg.encode(), hashlib.sha256)',
        '    return b64url(d.digest())',
        '',
        'KEY = b"demo-key-change-me"  # demo only',
        'head = enc({"alg": "HS256", "typ": "JWT"})',
        'body = enc({"iss": "https://id.paperkite.example",',
        '            "sub": "u-1042", "aud": "orders-api",',
        '            "iat": 1767225600, "exp": 1767226500})',
        'sig = mac(KEY, head + "." + body)',
        'token = ".".join([head, body, sig])',
        '',
        'def verify(token, now):',
        '    h, b, s = token.split(".")',
        '    good = mac(KEY, h + "." + b)',
        '    if not hmac.compare_digest(good, s):',
        '        raise ValueError("bad signature")',
        '    raw = base64.urlsafe_b64decode(b + "==")',
        '    claims = json.loads(raw)',
        '    if now >= claims["exp"]:',
        '        raise ValueError("expired")',
        '    return claims'
      ].join('\n'),
      html:
        L.I('tok', 20, 10, '<span class="idau-s1">' + HEAD + '</span>.<span class="idau-s2" id="idau-jw-bd">' + BODY + '</span>.<span class="idau-s3">' + SIG + '</span>',
          { w: 760, h: 80, cls: 'idau-tok' }) +
        L.card('hdr', 20, 104, 220, 104, '<span class="idau-s1">Header</span>', kv('alg', 'HS256') + kv('typ', 'JWT'), 'red') +
        L.card('pay', 256, 104, 300, 196, '<span class="idau-s2">Payload (claims)</span>',
          kv('iss', 'id.paperkite.example') + kv('sub', L.span('sub', 'u-1042', 'idau-st')) + kv('aud', 'orders-api') +
          kv('iat', L.span('ia', String(IAT), 'idau-st')) + kv('exp', L.span('ex', String(EXP), 'idau-st')), 'purple') +
        L.I('tm', 20, 220, '<div class="idau-b">' + L.span('tmt', '') + '</div>', { w: 220, h: 80, cls: 'card amber' }) +
        L.card('sig', 572, 104, 208, 196, '<span class="idau-s3">Signature</span>',
          'HMAC-SHA256(key,<br>header + “.” + payload)<div class="idau-tok" style="margin-top:8px">' + L.span('calc', '') + '</div>' +
          '<div style="margin-top:8px">' + L.span('ss', '') + '</div>', 'blue') +
        L.noteBox('n', 20, 314, 760, 64) +
        L.moral('m', 'A JWT is signed, not secret: verify every claim before you trust it'),
      steps: L.steps(draw, [
        [[19, 20], 'A <b>JSON Web Token</b> (JWT) is three base64url parts joined by dots: <b>header</b>, <b>payload</b> and <b>signature</b>.'],
        [[15], 'The header says how it was signed: <b>HS256</b> means HMAC with SHA-256 and a shared secret key.'],
        [[16, 17, 18], 'The payload holds <b>claims</b>: who issued it, who it is about, who it is for, when it was issued and when it expires.'],
        [[18], 'Times are seconds since 1970 in UTC. exp − iat = <b>900 s</b>, so this token lives 15 minutes.'],
        [[2, 3, 4, 6, 7, 8], 'base64url is an <b>encoding</b>, not encryption. Anyone holding the token can read the payload, so never put secrets in it.'],
        [[10, 11, 12, 19], 'The signature is an HMAC over “header.payload” with the server’s key. Without the key, nobody can make a valid one.'],
        [[23, 24, 25, 26], 'An attacker edits the payload to sub = admin. The bytes changed, so the HMAC no longer matches: <b>rejected</b>.'],
        [[27, 28, 29, 30], 'A valid signature is not enough. At now = 1767226500 the token has reached exp, so it is <b>expired</b>.'],
        [[22], 'A safe verifier fixes the <b>expected algorithm</b> itself and checks signature, exp, iss and aud, never trusting the header blindly.'],
        [[31], 'Decode for reading, verify for trusting.']
      ])
    });
  })();

  /* ======================= 6. OAuth 2.0 authorization code flow ======================= */
  (function () {
    var L = new K.L('idau-oa-');
    var X = [100, 300, 500, 700];                          /* lifeline x: user, app, auth server, API */
    /* from, to, label (to === from: an action at that actor) */
    var MSG = [
      [0, 1, 'Connect my bank'],
      [1, 0, '302 → /authorize'],
      [0, 2, 'GET /authorize · scope · state'],
      [2, 2, 'log in + consent'],
      [2, 0, '302 → /callback?code=Sp1x'],
      [0, 1, 'code + state'],
      [1, 2, 'POST /token · code + secret'],
      [2, 1, 'access_token at-7Qx'],
      [1, 3, 'GET /transactions · Bearer'],
      [3, 1, 'transactions (read only)']
    ];
    var SHOWN = [0, 3, 4, 6, 6, 8, 8, 10, 10, 10];          /* messages visible at each step */
    var TTL = 900;
    chk(MSG.length === 10 && SHOWN.length === 10 && TTL / 60 === 15, 'oauth-code-flow');
    var Y = function (i) { return 106 + i * 27; };

    var draw = function (a, k) {
      var on = ['u', 'c', 'as', 'rs', 'l0', 'l1', 'l2', 'l3'];
      for (var i = 0; i < SHOWN[k]; i++) { on.push('t' + i); if (MSG[i][0] !== MSG[i][1]) on.push('w' + i); }
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      L.tone(a, 'c', k === 4 ? 'green' : 'blue');
      L.tone(a, 't5', k === 4 ? 'green' : '');
      L.tone(a, 't6 t7', k === 5 ? 'amber' : '');
      L.tone(a, 't4', k === 8 ? 'amber' : '');
      var notes = [
        ['gray', 'Four parties: the <b>user</b>, the <b>client</b> app, the <b>authorization server</b> and the <b>resource server</b> (the API).'],
        ['blue', 'The state value is random and remembered by KakeiBook. It ties the reply to this browser session.'],
        ['amber', 'The password is typed only at the bank. The consent screen lists the scope: read transactions, nothing more.'],
        ['purple', 'The code travels through the browser (the <b>front channel</b>). It is short-lived and works only once.'],
        ['green', 'state matches → continue. A mismatch would mean the reply was not started here: stop.'],
        ['amber', 'Back channel: a direct server-to-server HTTPS call. The client secret never touches the browser.'],
        ['blue', 'Token response: access_token at-7Qx · token_type Bearer · expires_in ' + TTL + ' · scope transactions:read.'],
        ['green', 'The API checks the token on every call and serves only what the scope allows. Writes would get 403.'],
        ['amber', 'URLs end up in history, logs and Referer headers. A code alone is useless without the private exchange.']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    var actors = [['u', 'User', 'Aki + browser', 'gray'], ['c', 'Client', 'KakeiBook app', 'blue'], ['as', 'Auth server', 'Hoshi Bank ID', 'purple'], ['rs', 'API', 'Hoshi Bank API', 'green']];
    var html = LL.svg(MSG.map(function (m, i) {
      if (m[0] === m[1]) return '';
      var y = Y(i) + 8, x1 = X[m[0]], x2 = X[m[1]], d = x2 > x1 ? 1 : -1;
      return L.W('w' + i, 'M ' + (x1 + 4 * d) + ' ' + y + ' L ' + (x2 - 6 * d) + ' ' + y, {});
    }).join('')) +
      actors.map(function (r, i) { return L.I(r[0], X[i] - 88, 10, '<div class="hd">' + r[1] + '</div><div class="idau-b">' + r[2] + '</div>', { w: 176, h: 64, cls: 'card ' + r[3] }); }).join('') +
      X.map(function (x, i) { return L.I('l' + i, x - 1, 76, '', { w: 2, h: 296, cls: 'idau-life' }); }).join('') +
      MSG.map(function (m, i) {
        if (m[0] === m[1]) return L.I('t' + i, X[m[0]] - 70, Y(i) - 2, m[2], { w: 140, cls: 'idau-chip amber', style: 'text-align:center' });
        var x1 = Math.min(X[m[0]], X[m[1]]), w = Math.abs(X[m[1]] - X[m[0]]);
        return L.I('t' + i, x1, Y(i) - 8, m[2], { w: w, cls: 'idau-msg' });
      }).join('') +
      L.noteBox('n', 20, 382, 760, 60) +
      L.moral('m', 'OAuth lets an app act for you with a scoped token, never your password', 392);

    S.push({
      level: 'mid', id: 'oauth-code-flow', title: 'OAuth 2.0: The Authorization Code Flow', pillar: 'OAuth', file: 'oauth_flow.py',
      tag: 'OAuth 2.0 lets an app call an API <b>on your behalf</b> with a limited, short-lived token, without ever seeing your password.',
      code: [
        'from urllib.parse import urlencode',
        'import secrets',
        '',
        'AUTH = "https://id.hoshibank.example"',
        'CLIENT_ID, SECRET = "kakeibook", "kept-on-server"',
        'REDIRECT = "https://kakeibook.example/callback"',
        '',
        'def post(url, form):     # stand-in for HTTPS POST',
        '    return {"access_token": "at-7Qx",',
        '            "token_type": "Bearer", "expires_in": 900}',
        '',
        '# 1. send the user to the bank\'s auth server',
        'state = secrets.token_urlsafe(16)',
        'url = AUTH + "/authorize?" + urlencode({',
        '    "response_type": "code", "client_id": CLIENT_ID,',
        '    "redirect_uri": REDIRECT,',
        '    "scope": "transactions:read", "state": state})',
        '',
        '# 2. user logs in AT THE BANK and approves',
        '# 3. bank redirects: /callback?code=Sp1x&state=...',
        'def callback(code, returned_state):',
        '    if returned_state != state:   # forged reply',
        '        raise ValueError("state mismatch")',
        '    # 4. back channel: swap the code for tokens',
        '    tokens = post(AUTH + "/token", {',
        '        "grant_type": "authorization_code",',
        '        "code": code, "redirect_uri": REDIRECT,',
        '        "client_id": CLIENT_ID, "client_secret": SECRET})',
        '    return tokens["access_token"]',
        '',
        '# 5. GET /transactions  Authorization: Bearer at-7Qx',
        'print(callback("Sp1x", state))   # at-7Qx'
      ].join('\n'),
      html: html,
      steps: L.steps(draw, [
        [[3, 4, 5], 'KakeiBook, a budgeting app, wants to read Aki’s bank transactions. Giving it her bank password would be a disaster. <b>OAuth 2.0</b> offers a limited key instead.'],
        [[11, 12, 13, 14, 15, 16], 'KakeiBook sends the browser to the bank’s <b>authorization server</b> with what it wants (the scope) and a random <b>state</b> value.'],
        [[18], 'Aki logs in <b>at the bank</b>, not in the app, and sees a consent screen: “KakeiBook wants to read your transactions”.'],
        [[19], 'The bank redirects back to the registered redirect URI with a short-lived, one-time <b>authorization code</b>.'],
        [[20, 21, 22], 'KakeiBook first checks that <b>state</b> matches what it sent. A mismatch means a forged reply (a CSRF attack): stop.'],
        [[23, 24, 25, 26, 27], 'Now the <b>back channel</b>: the app’s server swaps the code for tokens in a direct HTTPS call, proving itself with its client secret.'],
        [[7, 8, 9, 28], 'It receives an <b>access token</b>: short-lived (900 s here) and limited to the approved scope.'],
        [[30, 31], 'Each API call sends <b>Authorization: Bearer</b> with the token. The API checks it and returns only what the scope allows.'],
        [[19], 'Why the extra step? The browser leg is visible to many places. The code is worthless without the second, private exchange.'],
        [[0], 'Redirect, consent, code, back-channel swap, scoped token.']
      ])
    });
  })();

  /* ======================= 7. PKCE ======================= */
  (function () {
    var L = new K.L('idau-pk-');
    /* RFC 7636 appendix B example: verifier -> S256 challenge */
    var V = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk', C = 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM';
    chk(V.length === 43 && C.length === 43, 'pkce');
    var short = function (s) { return s.substr(0, 8) + '…' + s.substr(-2); };

    var draw = function (a, k) {
      var on = ['ph', 'app', 'as'];
      if (k >= 1) on.push('ev', 'code');
      if (k >= 2) on.push('v');
      if (k >= 3) on.push('c');
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      L.text(a, 'ak', k >= 2 ? '🔒 verifier kept in memory' : 'no secret possible');
      L.text(a, 'sc', k >= 4 ? 'stored challenge: ' + short(C) : 'stored challenge: —');
      L.text(a, 'res', k === 5 || k >= 7 ? '<span class="idau-ok">✓ SHA-256(verifier) = challenge → tokens</span>' :
        k === 6 ? '<span class="idau-no">✗ no verifier → invalid_grant</span>' : '');
      L.text(a, 'cd', k >= 4 ? 'code=Sp1x ↔ challenge' : 'code=Sp1x');
      L.tone(a, 'app', k === 5 ? 'green' : 'blue');
      L.tone(a, 'ev', k === 6 || k >= 7 ? 'red' : k === 1 ? 'red' : 'gray');
      L.tone(a, 'as', k === 5 ? 'green' : k === 6 ? 'red' : 'purple');
      L.cls(a, 'v c', 'glow', k === 7);
      if (k === 1) L.send(a, 'as', 'ev', 'code', 'bad');
      if (k === 3) L.send(a, 'app', 'as', 'challenge', '');
      if (k === 5) L.send(a, 'app', 'as', 'code + verifier', 'ok');
      if (k === 6) L.send(a, 'ev', 'as', 'code only', 'bad');
      var notes = [
        ['gray', 'A public client can be unpacked: any secret inside the app download is not a secret.'],
        ['red', 'On some phones, two apps can register the same redirect address. The wrong one may receive the code.'],
        ['blue', 'The verifier is 43–128 random characters, new for every login, and never leaves the app until /token.'],
        ['blue', 'challenge = BASE64URL(SHA-256(verifier)), sent with code_challenge_method=S256 on the /authorize request.'],
        ['purple', 'The server stores the challenge with the code. Whoever redeems the code must prove they know the verifier.'],
        ['green', 'Hash of the verifier = stored challenge. Only the app that started the login could know it.'],
        ['red', 'The thief has the code but not the verifier, so the server refuses with <b>invalid_grant</b>.'],
        ['green', 'Verifier ' + short(V) + ' → challenge ' + short(C) + ' (the example values in RFC 7636).'],
        ['amber', 'Use PKCE with <b>S256</b> for every client, public or confidential; the “plain” method offers no protection if the request leaks.']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    S.push({
      level: 'mid', id: 'pkce', title: 'PKCE: Locking the Code to the App', pillar: 'OAuth', file: 'pkce.py',
      tag: 'Mobile and browser apps cannot keep a client secret. <b>PKCE</b> makes a one-time secret per login, so a stolen code is useless.',
      code: [
        'import base64, hashlib, secrets',
        '',
        'def s256(text):',
        '    d = hashlib.sha256(text.encode()).digest()',
        '    return base64.urlsafe_b64encode(d) \\',
        '        .rstrip(b"=").decode()',
        '',
        '# app: a fresh secret for THIS login only',
        'verifier = secrets.token_urlsafe(32)  # 43 chars',
        'challenge = s256(verifier)',
        '# /authorize?...&code_challenge=<challenge>',
        '#            &code_challenge_method=S256',
        '',
        '# server, at /token',
        'def redeem(code_verifier, stored_challenge):',
        '    return s256(code_verifier) == stored_challenge',
        '',
        'v = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"',
        'c = s256(v)       # RFC 7636 example',
        'print(c)  # E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
        'print(redeem(v, c))        # True: the real app',
        'print(redeem("guess", c))  # False: code thief'
      ].join('\n'),
      html:
        L.I('ph', 20, 10, '<div class="hd">Aki’s phone</div>', { w: 250, h: 296, cls: 'card gray' }) +
        L.I('app', 34, 46, '<div class="hd">KakeiBook app</div><div class="idau-b">public client<br>' + L.span('ak', '') + '</div>', { w: 222, h: 110, cls: 'card blue' }) +
        L.I('ev', 34, 176, '<div class="hd">Fake look-alike app</div><div class="idau-b">registered the same redirect address</div>', { w: 222, h: 110, cls: 'card gray' }) +
        L.I('v', 290, 30, '<div class="idau-lbl">code_verifier</div><div class="idau-tok" style="margin-top:4px">' + V + '</div>', { w: 220, h: 86, cls: '' }) +
        L.I('c', 290, 130, '<div class="idau-lbl">code_challenge = S256</div><div class="idau-tok" style="margin-top:4px">' + C + '</div>', { w: 220, h: 86, cls: '' }) +
        L.I('code', 290, 240, L.span('cd', ''), { w: 220, cls: 'idau-chip amber', style: 'text-align:center' }) +
        L.I('as', 530, 10, '<div class="hd">Authorization server</div><div class="idau-b">' + L.span('sc', '') + '<div style="margin-top:12px">' + L.span('res', '') + '</div></div>', { w: 250, h: 296, cls: 'card purple' }) +
        L.noteBox('n', 20, 318, 760, 64) +
        L.moral('m', 'PKCE: only the app that started the login can finish it'),
      steps: L.steps(draw, [
        [[0], 'Mobile apps and single-page apps are <b>public clients</b>: anything shipped to a device can be extracted, so they cannot keep a client secret.'],
        [[0], 'Without a secret, a stolen authorization code is enough. A malicious app on the same phone could catch the redirect and redeem it.'],
        [[7, 8], '<b>PKCE</b> (Proof Key for Code Exchange) fixes this. Before each login the app creates a random <b>code verifier</b> and keeps it.'],
        [[2, 3, 4, 5, 9, 10, 11], 'It sends only the <b>code challenge</b>: the SHA-256 hash of the verifier. A hash cannot be turned back into the verifier.'],
        [[10, 11], 'The authorization server remembers the challenge together with the code it issues.'],
        [[13, 14, 15, 20], 'At /token the real app sends the code <b>and the verifier</b>. The server hashes it, gets the same challenge, and issues tokens.'],
        [[21], 'The thief has the code but not the verifier, so the hash does not match: <b>no tokens</b>.'],
        [[17, 18, 19], 'With the example verifier from the PKCE standard (RFC 7636), the challenge is exactly <b>E9Melhoa…-cM</b>. Run the code to check.'],
        [[11], 'Current best practice (RFC 9700) uses PKCE for <b>every</b> client, even server apps, and always the <b>S256</b> method.'],
        [[14, 15], 'A per-login secret, sent first as a hash and revealed only at the end.']
      ])
    });
  })();

  /* ======================= 8. OpenID Connect ======================= */
  (function () {
    var L = new K.L('idau-oi-');
    var ISS = 'https://id.paperkite.example', AUD = 'kakeibook';
    var TOKEN = { iss: ISS, sub: 'u-1042', aud: AUD, exp: 1767226500, iat: 1767226200, nonce: 'n-8Hq2', email: 'aki@example.com' };
    var check = function (c, nonce, now) {
      var p = [];
      if (c.iss !== ISS) p.push('iss');
      if (c.aud !== AUD) p.push('aud');
      if (now >= c.exp) p.push('exp');
      if (c.nonce !== nonce) p.push('nonce');
      return p;
    };
    var GOOD = check(TOKEN, 'n-8Hq2', 1767226300), BAD = check(TOKEN, 'n-OTHER', 1767226600);
    chk(GOOD.length === 0 && BAD.join() === 'exp,nonce' && TOKEN.exp - TOKEN.iat === 300, 'oidc');
    var ROWS = ['sig', 'iss', 'aud', 'exp', 'nonce'];
    var LBL = ['signature (JWKS key)', 'iss = expected issuer', 'aud = our client id', 'exp in the future', 'nonce = the one we sent'];

    var draw = function (a, k) {
      var on = ['rq'];
      if (k >= 1) on.push('it', 'at');
      if (k >= 2) on.push('cl');
      if (k >= 3) on.push('ck');
      if (k === 7) on.push('use');
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      var upto = k >= 5 ? 5 : k === 4 ? 3 : k === 3 ? 1 : 0;
      ROWS.forEach(function (r, i) {
        var bad = k === 6 && BAD.indexOf(r) >= 0;
        L.text(a, 'k' + i, i < upto ? (bad ? '<span class="idau-no">✗</span>' : '<span class="idau-ok">✓</span>') : '·');
      });
      L.text(a, 'now', k === 6 ? 'now 1767226600' : k >= 5 ? 'now 1767226300' : 'now —');
      L.text(a, 'res', k === 6 ? '<span class="idau-no">2 problems: expired, nonce</span>' : k >= 5 ? '<span class="idau-ok">ok: user u-1042</span>' : '');
      L.tone(a, 'ck', k === 6 ? 'red' : k >= 5 ? 'green' : 'gray');
      L.tone(a, 'sb', k === 8 ? 'amber' : '');
      var notes = [
        ['gray', 'OAuth gives KakeiBook a key to an API, but the key says nothing reliable about the person who approved it.'],
        ['purple', 'scope=openid turns an OAuth request into an OpenID Connect request. The token response now has an id_token.'],
        ['purple', 'The ID token is a JWT about the <b>login event</b>: who, by which issuer, for which app, when, plus the nonce.'],
        ['blue', 'Public keys live at the issuer’s JWKS URL, listed in its discovery document (/.well-known/openid-configuration).'],
        ['blue', 'A token minted for another app has a different aud. Accepting it would let that app log in as the user here.'],
        ['green', 'All five checks pass, so KakeiBook signs Aki in as <b>u-1042</b>.'],
        ['red', 'Replayed later from another session: expired, and the nonce belongs to a different login.'],
        ['blue', 'ID token → for the app to learn who logged in. Access token → for the API. Do not swap them.'],
        ['amber', 'Store users by <b>iss + sub</b>. An email address can change or, in some systems, be given to someone else later.']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    S.push({
      level: 'mid', id: 'oidc-id-token', title: 'OpenID Connect and the ID Token', pillar: 'OIDC', file: 'oidc.py',
      tag: 'OAuth 2.0 grants access; <b>OpenID Connect</b> adds login. The <b>ID token</b> tells the app who signed in, once its claims are checked.',
      code: [
        'EXPECTED = {"iss": "https://id.paperkite.example",',
        '            "aud": "kakeibook"}',
        '',
        'def check_id_token(claims, nonce_sent, now):',
        '    # signature already checked with the JWKS key',
        '    problems = []',
        '    if claims["iss"] != EXPECTED["iss"]:',
        '        problems.append("wrong issuer")',
        '    if claims["aud"] != EXPECTED["aud"]:',
        '        problems.append("not for this app")',
        '    if now >= claims["exp"]:',
        '        problems.append("expired")',
        '    if claims.get("nonce") != nonce_sent:',
        '        problems.append("replayed or injected")',
        '    return problems or ["ok: user " + claims["sub"]]',
        '',
        'tok = {"iss": "https://id.paperkite.example",',
        '       "sub": "u-1042", "aud": "kakeibook",',
        '       "exp": 1767226500, "iat": 1767226200,',
        '       "nonce": "n-8Hq2", "email": "aki@example.com"}',
        'print(check_id_token(tok, "n-8Hq2", 1767226300))',
        'print(check_id_token(tok, "n-OTHER", 1767226600))'
      ].join('\n'),
      html:
        L.I('rq', 20, 10, '<span>/authorize?scope=</span><b>openid profile email</b>', { w: 250, h: 40, cls: 'idau-row idau-blk gray' }) +
        L.I('it', 20, 62, '<div class="hd">id_token</div><div class="idau-b">a JWT for the <b>app</b>: who logged in</div>', { w: 250, h: 82, cls: 'card purple' }) +
        L.I('at', 20, 154, '<div class="hd">access_token</div><div class="idau-b">for the <b>API</b>: what the app may do</div>', { w: 250, h: 82, cls: 'card blue' }) +
        L.card('cl', 286, 10, 250, 240, 'ID token claims',
          kv('iss', 'id.paperkite.example') + kv('sub', L.span('sb', 'u-1042', 'idau-st')) + kv('aud', AUD) + kv('exp', String(TOKEN.exp)) +
          kv('iat', String(TOKEN.iat)) + kv('nonce', 'n-8Hq2') + kv('email', TOKEN.email), 'purple') +
        L.I('ck', 552, 10, '<div class="hd">App checks</div><div class="idau-b">' +
          ROWS.map(function (r, i) { return kv(LBL[i], L.span('k' + i, '·')); }).join('') +
          '<div style="margin-top:6px">' + L.span('now', '') + '<br>' + L.span('res', '') + '</div></div>', { w: 228, h: 240, cls: 'card gray' }) +
        L.I('use', 20, 260, '<span>id_token → <b>KakeiBook</b> (sign-in)</span><span>access_token → <b>API</b> (Bearer)</span>', { w: 760, h: 40, cls: 'idau-row blue' }) +
        L.noteBox('n', 20, 310, 760, 64) +
        L.moral('m', 'OIDC = OAuth 2.0 + a verified ID token that says who logged in'),
      steps: L.steps(draw, [
        [[0, 1], 'OAuth 2.0 answers “may this app call the API?”. It does not tell the app <b>who the user is</b>. OpenID Connect (OIDC) adds that layer.'],
        [[16], 'Ask for scope <b>openid</b> and the token response carries an extra token: the <b>ID token</b>, a signed JWT about the login.'],
        [[16, 17, 18, 19], 'Its claims describe the <b>authentication event</b>: who (sub), issued by whom (iss), for which app (aud), when, and a nonce.'],
        [[4], 'The app verifies the signature with the issuer’s <b>public keys</b>, published at its JWKS URL.'],
        [[6, 7, 8, 9], 'Then it checks that <b>iss</b> is the expected issuer and <b>aud</b> is its own client id. A token made for another app must be refused.'],
        [[10, 11, 12, 13, 14, 20], 'It checks <b>exp</b> and that the <b>nonce</b> equals the random value it sent at login. All pass: Aki is signed in.'],
        [[21], 'The same token replayed later fails twice: it has <b>expired</b>, and its nonce does not match this login.'],
        [[14], 'Keep the roles clear: the <b>ID token</b> tells the app who logged in; the <b>access token</b> is for calling APIs.'],
        [[17], 'Identify users by <b>iss + sub</b>, which never change for a user. Do not use the email as the key.'],
        [[3], 'Verify the ID token fully, then trust the sub.']
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jwt-anatomy': {
      facts: [['JWT (RFC 7519)', 'Compact claims format: base64url(header).base64url(payload).base64url(signature)'],
        ['JWS / JWE', 'JWS = signed (readable); JWE = encrypted. Most “JWTs” you meet are JWS'],
        ['HS256 vs RS256 / ES256', 'HS = one shared secret signs and verifies; RS/ES = private key signs, public key verifies'],
        ['kid', 'Header field naming which key signed, so verifiers can pick it from a key set during rotation'],
        ['Clock skew', 'Allow a small leeway (often under a minute) when checking exp and nbf']],
      pitfalls: ['Accepting alg “none” or letting the token pick the algorithm; pin the expected algorithm in the verifier.',
        'Putting personal or secret data in the payload, which anyone can decode.',
        'Using JWTs as long-lived sessions that cannot be revoked.',
        'Skipping aud checks, so a token for one API works on another.'],
      uses: ['Access tokens that APIs verify locally without calling the issuer.',
        'ID tokens in OpenID Connect; signed webhooks and service-to-service calls.'],
      interview: [{ q: 'Is a JWT encrypted?', a: 'Usually not. A signed JWT (JWS) is only base64url-encoded, so anyone can read it. The signature proves who made it and that it was not changed.' },
        { q: 'Why prefer RS256/ES256 across many services?', a: 'Only the issuer holds the private key; every service verifies with the public key, so a compromised API cannot mint tokens.' }]
    },
    'oauth-code-flow': {
      facts: [['Roles', 'Resource owner (user), client (app), authorization server, resource server (API)'],
        ['Scope', 'What the client asks for (e.g. transactions:read); the user can approve or refuse'],
        ['Authorization code', 'Short-lived, one-time value delivered through the browser redirect'],
        ['Back channel', 'Direct server-to-server call to /token; secrets and tokens stay off the URL'],
        ['Implicit flow', 'Old flow that returned tokens in the URL; current guidance says do not use it']],
      pitfalls: ['Treating OAuth 2.0 alone as login: an access token is not proof of who the user is (use OpenID Connect).',
        'Loose redirect URI matching (wildcards, prefixes) that lets an attacker receive codes.',
        'Missing or unchecked state, opening the door to login CSRF.',
        'Asking for broad scopes “just in case”; users and reviewers notice.'],
      uses: ['Budgeting apps reading bank data through bank APIs.',
        'A CI service acting on your code repositories; a calendar app reading your schedule.'],
      interview: [{ q: 'Why does the code flow return a code instead of the token directly?', a: 'The browser leg is exposed (history, logs, Referer). A code is short-lived, single-use and needs the client’s proof (secret or PKCE verifier) to redeem, so leaking it is far less harmful.' },
        { q: 'What does the state parameter protect against?', a: 'Cross-site request forgery on the callback: the client only accepts a reply that matches the random value it stored for this browser.' }]
    },
    'pkce': {
      facts: [['PKCE (RFC 7636)', 'Proof Key for Code Exchange: code_verifier, code_challenge, code_challenge_method'],
        ['Verifier', '43–128 characters from a high-entropy random source, new for every authorization request'],
        ['S256', 'challenge = BASE64URL(SHA-256(verifier)); the method to use'],
        ['RFC 9700', 'OAuth 2.0 Security Best Current Practice (2025): use PKCE, drop the implicit flow'],
        ['invalid_grant', 'Error the token endpoint returns when the verifier does not match']],
      pitfalls: ['Reusing one verifier for many logins.',
        'Using the “plain” method, which sends the verifier itself as the challenge.',
        'Thinking PKCE replaces client authentication for server apps; it complements it.'],
      uses: ['Every mobile app sign-in through the system browser.',
        'Single-page apps and command-line tools that open a browser to log in.'],
      interview: [{ q: 'What attack does PKCE stop?', a: 'Authorization code interception: someone who steals the code cannot redeem it without the verifier, which never left the legitimate app.' },
        { q: 'Should a server-side web app use PKCE too?', a: 'Yes. Current best practice recommends PKCE for all clients; it also defends against code injection attacks.' }]
    },
    'oidc-id-token': {
      facts: [['OpenID Connect', 'An identity layer on OAuth 2.0: adds scope openid, the ID token and the UserInfo endpoint'],
        ['ID token', 'Signed JWT with iss, sub, aud, exp, iat and often nonce, auth_time, amr'],
        ['Discovery', '/.well-known/openid-configuration lists endpoints and the JWKS URL'],
        ['nonce', 'Random value from the client, echoed in the ID token; stops replay and injection'],
        ['sub', 'Stable, issuer-scoped user id; pair it with iss as the account key']],
      pitfalls: ['Sending the ID token to APIs as an access token.',
        'Matching accounts by email from an issuer that does not verify emails.',
        'Not checking aud when one issuer serves many apps.'],
      uses: ['“Sign in with …” buttons on consumer sites.',
        'Company single sign-on for modern web and mobile apps.'],
      interview: [{ q: 'What is the difference between OAuth 2.0 and OpenID Connect?', a: 'OAuth 2.0 is about delegated access to APIs (access tokens). OIDC builds on it to authenticate the user, adding the ID token and standard claims.' },
        { q: 'Which claims must a client validate in an ID token?', a: 'Signature (with the issuer’s key and expected algorithm), iss, aud, exp, and nonce if one was sent; also iat and auth_time where policy needs them.' }]
    }
  });
})();
