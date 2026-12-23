/* Cybersecurity track — intermediate lessons: CSRF, secrets handling, MFA (how TOTP works), input validation.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (TOTP with a real HMAC-SHA1, entropy,
 * validators run on the sample inputs) and checked, so the pictures cannot drift from the code.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding).
 * Defensive framing: attacks are shown as concepts, each followed by the fix.
 * CSS: intermediate.css (every class and id prefixed dsc-m-); shared sc-* look from track.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* escape text for display (sample inputs never become live HTML) */
  var E = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  /* short ids → prefixed ids: P('cf')('a b') → 'dsc-m-cf-a dsc-m-cf-b' */
  var P = function (pre) {
    return function (s) { return s.split(' ').map(function (k) { return 'dsc-m-' + pre + '-' + k; }).join(' '); };
  };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var field = function (label, id, val) { return '<div class="field"><i>' + label + '</i><b id="' + id + '">' + val + '</b></div>'; };
  var commas = function (v) { return String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (v) { return (v < 0 ? '−' : '') + '¥' + commas(v); };

  var S = [];

  /* ======================= 1. CSRF ======================= */
  var C = P('cf');
  var CF_BAL = 120000, CF_AMT = 50000, CF_AFTER = CF_BAL - CF_AMT;
  if (CF_AFTER !== 70000) throw new Error('csrf: data');
  var cfSrv = function (a, t, s1, s2, s3, s4) {
    tone(a, C('sv'), t);
    a.text(C('s1'), s1); a.text(C('s2'), s2); a.text(C('s3'), s3); a.text(C('s4'), s4);
  };
  var cfBal = function (a, v, t, note) { a.text(C('bv'), yen(v)); a.text(C('bn'), note); tone(a, C('bal'), t); };
  var cfReq = function (a, ck, org, tok) { a.text(C('rc'), ck); a.text(C('ro'), org); a.text(C('rt'), tok); };
  S.push({
    level: 'mid', id: 'csrf', title: 'Cross-Site Request Forgery & CSRF Tokens', pillar: 'App security', file: 'transfer.py',
    tag: 'A browser adds your cookie to <b>every</b> request to a site, even one another page started. A secret <b>CSRF token</b> proves the request came from the real form.',
    code: [
      'import hmac, secrets',
      '',
      '# VULNERABLE: the cookie is the only check',
      'def transfer_bad(req, sess):',
      '    if "user" not in sess:',
      '        return 401',
      '    move(sess["user"], req.form["to"],',
      '         int(req.form["amount"]))',
      '',
      '# FIX 1: a secret token per session',
      'sess["csrf"] = secrets.token_urlsafe(32)',
      '# real form: <input type="hidden"',
      '#   name="csrf" value="{{ csrf }}">',
      'def transfer(req, sess):',
      '    sent = req.form.get("csrf", "")',
      '    if not hmac.compare_digest(',
      '            sent, sess["csrf"]):',
      '        return 403   # forged request',
      '    ...   # then the same checks + move',
      '',
      '# FIX 2: no cookie on cross-site POSTs',
      'resp.set_cookie("sid", sid, secure=True,',
      '    httponly=True, samesite="Lax")',
      '# FIX 3: Origin must be our own site',
      '#   if req.headers["Origin"] != ME: 403'
    ].join('\n'),
    html: svg() +
      I(C('br'), 20, 54, '<div class="hd">🌐 Alice’s browser</div>' + field('tab 1', C('t1'), '—') +
        field('tab 2', C('t2'), '—') + field('cookie', C('ck'), '—'), { w: 236, cls: 'card blue hidden' }) +
      I(C('ev'), 20, 206, '<div class="hd">evil.example · “You won!”</div>' +
        '<div class="sc-line sc-sub">hidden form, sends itself:</div>' +
        '<div class="sc-line">POST bank.example/transfer</div>' +
        '<div class="sc-line">to=mallory · amount=' + CF_AMT + '</div>' +
        '<div class="sc-line sc-sub">the browser adds the cookie</div>', { w: 236, cls: 'card red hidden' }) +
      I(C('rq'), 278, 54, '<div class="hd">request to bank.example</div>' + field('POST', C('rp'), '/transfer') +
        field('Cookie', C('rc'), '—') + field('Origin', C('ro'), '—') + field('csrf', C('rt'), '—'), { w: 246, cls: 'card amber hidden' }) +
      I(C('sv'), 546, 54, '<div class="hd">bank.example · server</div>' + field('session', C('s1'), '—') +
        field('csrf token', C('s2'), '—') + field('Origin', C('s3'), '—') + field('result', C('s4'), '—'), { w: 234, cls: 'card gray hidden' }) +
      I(C('why'), 278, 238, 'The cookie proves <b>who</b> is asking, not <b>which page</b> asked.', { w: 246, cls: 'dsc-m-note amber hidden' }) +
      I(C('bal'), 546, 238, '<span class="dsc-m-big" id="dsc-m-cf-bv">' + yen(CF_BAL) + '</span><small id="dsc-m-cf-bn">alice · balance</small>',
        { w: 234, cls: 'sc-res green hidden' }) +
      I(C('d1'), 20, 334, '<b>1 · CSRF token</b><span>secret only our form has</span>', { w: 246, cls: 'sc-def hidden' }) +
      I(C('d2'), 277, 334, '<b>2 · SameSite=Lax cookie</b><span>not sent on cross-site POSTs</span>', { w: 246, cls: 'sc-def hidden' }) +
      I(C('d3'), 534, 334, '<b>3 · Origin check</b><span>allow-list of our own sites</span>', { w: 246, cls: 'sc-def hidden' }) +
      moral(C('moral'), 398, 'A cookie says who you are; a CSRF token proves the request came from our page'),
    steps: [
      { line: [3, 4, 5], say: 'Alice signs in at <b>bank.example</b>. Her browser keeps the session cookie and the bank shows her balance.', run: function (a) {
        a.show(C('br sv bal'));
        a.text(C('t1'), 'bank.example ✓'); a.text(C('t2'), '—'); a.text(C('ck'), 'sid=7Qx… (bank)');
        cfSrv(a, 'gray', 'alice ✓', '—', '—', '—'); cfBal(a, CF_BAL, 'green', 'alice · balance');
      }, wait: 2600 },
      { line: 2, say: 'Still signed in, she opens <b>evil.example</b> in another tab. The page hides a form that targets the bank.', run: function (a) {
        a.show(C('ev')); a.text(C('t2'), 'evil.example ⚠'); a.flash(C('ev'));
      }, wait: 2800 },
      { line: 3, say: 'The form sends itself. The request goes to bank.example, so the browser <b>adds Alice’s cookie automatically</b>.', run: function (a) {
        a.show(C('rq')); cfReq(a, 'sid=7Qx… (auto)', 'evil.example', '— none');
        a.send(C('ev'), C('rq'), 'POST', 'bad');
        a.later(700, function () { a.add(C('rc'), 'dsc-m-hit'); });
      }, wait: 2900 },
      { line: [4, 5, 6, 7], say: 'The old handler only asks “is there a session?” Yes — so it moves ¥' + commas(CF_AMT) + ' to Mallory.', run: function (a) {
        a.rm(C('rc'), 'dsc-m-hit');
        a.send(C('rq'), C('sv'), 'sid ✓', '');
        a.later(700, function () {
          cfSrv(a, 'red', 'alice ✓', 'not checked', 'not checked', '200 · moved ⚠');
          cfBal(a, CF_AFTER, 'red', '−' + yen(CF_AMT) + ' to mallory');
          a.flash(C('bal'), 'shake');
        });
      }, wait: 3000 },
      { line: 2, say: 'The bug: the cookie proves <b>who</b> is asking, but not <b>which page</b> sent the request.', run: function (a) {
        a.show(C('why')); a.flash(C('why'));
      }, wait: 2800 },
      { line: [9, 10, 11, 12], say: 'Rewind and add Fix 1. At login the bank makes a <b>random token</b>, keeps it in the session and puts it in its own form.', run: function (a) {
        a.hide(C('why')); a.show(C('d1'));
        cfSrv(a, 'gray', 'alice ✓', 'expects Tk9…', '—', '—'); cfBal(a, CF_BAL, 'green', 'alice · balance');
        cfReq(a, '—', '—', '—');
      }, wait: 3000 },
      { line: [13, 14, 15, 16, 17], say: 'evil.example cannot read bank pages, so it cannot copy the token. The forged request has none → <b>403</b>.', run: function (a) {
        cfReq(a, 'sid=7Qx… (auto)', 'evil.example', '— none');
        a.send(C('ev'), C('rq'), 'POST', 'bad');
        a.later(700, function () {
          cfSrv(a, 'green', 'alice ✓', '✕ missing', '—', '403 · blocked ✓');
          a.flash(C('sv'));
        });
      }, wait: 3000 },
      { line: [20, 21, 22], say: 'Fix 2: with <code>SameSite=Lax</code> the browser <b>does not attach the cookie</b> to a POST started by another site.', run: function (a) {
        a.show(C('d2'));
        cfReq(a, '— not sent', 'evil.example', '— none');
        cfSrv(a, 'green', '✕ none', '—', '—', '401 · no session');
      }, wait: 3000 },
      { line: [23, 24], say: 'Fix 3: the browser sets the <b>Origin</b> header itself. The bank accepts only its own origin, so this request fails too.', run: function (a) {
        a.show(C('d3'));
        cfSrv(a, 'green', '—', '—', '✕ evil.example', '403 · wrong origin');
        cfBal(a, CF_BAL, 'green', 'alice · balance (safe)');
      }, wait: 3000 },
      { say: 'Use a token for every state-changing request, and keep SameSite and Origin checks as backup layers.', run: function (a) {
        a.show(C('moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Secrets handling ======================= */
  var K = P('sk');
  var SK_KEY = 'kp_live_9fQ2xLr7Vt3mZ8wB';       /* fictional "Kumo Pay" key */
  var entropy = function (s) {
    var f = {}, n = s.length, h = 0;
    for (var k = 0; k < n; k++) f[s[k]] = (f[s[k]] || 0) + 1;
    Object.keys(f).forEach(function (c) { var p = f[c] / n; h -= p * Math.log(p) / Math.LN2; });
    return h;
  };
  var SK_TH = 4.0, SK_MIN = 20, SK_MAXB = 5;
  var SK_S = [SK_KEY, 'password_reset_url', 'invoice_due_reminder'].map(function (s) {
    var h = entropy(s);
    return { s: s, h: h, flag: h >= SK_TH && s.length >= SK_MIN };
  });
  var SK_COPIES = ['laptop', 'CI runner', 'fork', 'backup'];
  if (SK_S[0].h.toFixed(2) !== '4.50' || !SK_S[0].flag || SK_S[1].flag || SK_S[2].flag || SK_KEY.length !== 24) throw new Error('secrets: data');
  var SK_BAD = 'API_KEY = "<span class="dsc-m-hl">' + SK_KEY + '</span>"';
  var SK_DEL = '<span class="dsc-m-dim"># API_KEY line deleted</span>';
  var SK_GOOD = 'API_KEY = os.environ["KUMO_API_KEY"]';
  var skRight = function (a, which) { a.hide(K('sc vt rot hook')); if (which) a.show(K(which)); };
  var commit = function (k, hash, msg, chip) {
    return '<div class="dsc-m-cm dsc-m-ghost" id="dsc-m-sk-c' + k + '"><code>' + hash + '</code><span>' + msg + '</span>' + chip + '</div>';
  };
  S.push({
    level: 'mid', id: 'secrets-handling', title: 'Secrets: Keep Keys Out of Code', pillar: 'Secrets', file: 'config.py',
    tag: 'A key in the source code is copied to every clone and stays in git history. Read secrets at <b>run time</b>, keep them out of logs, and <b>rotate</b> any key that leaked.',
    code: [
      '# BAD: key pasted into the source',
      'API_KEY = "' + SK_KEY + '"',
      '# commit + push -> every clone, fork and',
      '# backup keeps it, even after deletion',
      '',
      '# GOOD: read it at run time',
      'import os, logging',
      'API_KEY = os.environ["KUMO_API_KEY"]',
      '# injected by the vault or CI, never git',
      '# .gitignore:  .env   (local dev only)',
      '',
      '# never write the secret to logs',
      'log = logging.getLogger("pay")',
      'log.info("key ok, len=%d", len(API_KEY))',
      '',
      '# scanners flag long random strings',
      'from collections import Counter',
      'from math import log2',
      'def entropy(s):   # bits per character',
      '    n = len(s)',
      '    return -sum(k / n * log2(k / n)',
      '        for k in Counter(s).values())',
      '# entropy(old key) -> ' + SK_S[0].h.toFixed(2) + ': flagged',
      '# leaked? ROTATE: new key, revoke old'
    ].join('\n'),
    html: svg() +
      I(K('file'), 20, 54, '<div class="hd" id="dsc-m-sk-fh">config.py</div><div class="dsc-m-code" id="dsc-m-sk-fl">' + SK_BAD + '</div>',
        { w: 380, cls: 'card gray hidden' }) +
      I(K('git'), 20, 136, '<div class="hd">git history · every clone has all of it</div>' +
        commit(0, 'a1f3', 'add payment client', '<b class="dsc-m-tagk" id="dsc-m-sk-c0k">key ⚠</b>') +
        commit(1, 'b72c', 'remove key from config', '<b class="dsc-m-tagk dsc-m-tago">no key</b>') +
        commit(2, 'c09d', 'read key from env', '<b class="dsc-m-tagk dsc-m-tago">no key</b>'), { w: 380, cls: 'card purple hidden' }) +
      I(K('cp'), 20, 290, '<div class="dsc-m-chips">' + SK_COPIES.map(function (c, k) {
        return '<span class="chip red" id="dsc-m-sk-p' + k + '">' + c + '</span>';
      }).join('') + '</div><small id="dsc-m-sk-cpn">the key is now in ' + SK_COPIES.length + ' more places</small>', { w: 380, cls: 'sc-res red hidden' }) +
      I(K('log'), 20, 136, '<div class="hd">app log · copied to many tools</div><div class="dsc-m-logs"><div class="sc-con red" id="dsc-m-sk-l0">✕ key=' + SK_KEY + '</div>' +
        '<div class="sc-con green" id="dsc-m-sk-l1">✓ key ok, len=' + SK_KEY.length + '</div></div>', { w: 380, cls: 'card gray hidden' }) +
      I(K('sc'), 420, 54, '<div class="hd">secret scanner · entropy</div>' +
        SK_S.map(function (r, k) {
          return '<div class="dsc-m-er" id="dsc-m-sk-e' + k + '"><code>' + r.s + '</code><b>' + r.h.toFixed(2) + '</b></div>' +
            '<span class="dsc-m-trk"><i id="dsc-m-sk-b' + k + '"></i><em style="left:' + (100 * SK_TH / SK_MAXB) + '%"></em></span>';
        }).join('') +
        '<div class="sc-line sc-sub">flag: ≥ ' + SK_TH.toFixed(1) + ' bits/char and ≥ ' + SK_MIN + ' chars</div>', { w: 360, cls: 'card amber hidden' }) +
      I(K('rot'), 420, 236, '<div class="hd">response: rotate the key</div>' +
        field('old kp_live_9fQ…', 'dsc-m-sk-r0', 'revoked ✕') + field('new key', 'dsc-m-sk-r1', 'in the vault only') +
        field('old copies', 'dsc-m-sk-r2', 'now useless'), { w: 360, cls: 'card green hidden' }) +
      I(K('vt'), 420, 54, '<div class="hd">at run time</div><div class="sc-flow">' +
        '<div class="sc-step">🔐 vault / CI secret store</div>' +
        '<div class="sc-step">→ env var <b>KUMO_API_KEY</b></div>' +
        '<div class="sc-step">→ process memory only</div></div>' +
        '<div class="sc-line sc-sub">git, images and tickets never see it</div>', { w: 360, cls: 'card blue hidden' }) +
      I(K('hook'), 420, 236, '<div class="hd">pre-commit check · local</div>' +
        '<div class="sc-line">scan staged changes</div>' +
        '<div class="sc-line sc-bad">✕ high-entropy string → refused</div>' +
        '<div class="sc-line sc-good">✓ .env is in .gitignore</div>', { w: 360, cls: 'card purple hidden' }) +
      moral(K('moral'), 398, 'Secrets live in a vault, arrive at run time, never in git or logs; a leak means rotate'),
    steps: [
      { line: [0, 1], say: 'To get a demo working, a developer pastes the payment key straight into <code>config.py</code>.', run: function (a) {
        a.show(K('file')); tone(a, K('file'), 'red');
        a.text(K('fh'), 'config.py'); a.text(K('fl'), SK_BAD);
      }, wait: 2600 },
      { line: [2, 3], say: 'One commit and push later, the key is in the repository and in <b>every copy</b> of it.', run: function (a) {
        a.show(K('git cp')); a.rm(K('c0'), 'dsc-m-ghost'); a.add(K('c0'), 'dsc-m-bad');
        tone(a, K('cp'), 'red'); tone(a, K('p0 p1 p2 p3'), 'red');
        a.text(K('cpn'), 'the key is now in ' + SK_COPIES.length + ' more places');
      }, wait: 2800 },
      { line: [2, 3], say: 'Deleting the line adds a new commit, but the old one is still there. Anyone can read it with <code>git log -p</code>.', run: function (a) {
        a.text(K('fl'), SK_DEL); tone(a, K('file'), 'gray');
        a.rm(K('c1'), 'dsc-m-ghost'); a.flash(K('c0'));
      }, wait: 3000 },
      { line: [15, 16, 17, 18, 19, 20, 21, 22], say: 'Scanners look for long, random-looking strings. The key scores <b>' + SK_S[0].h.toFixed(2) + ' bits per character</b>; normal names score about ' + SK_S[1].h.toFixed(1) + '.', run: function (a) {
        skRight(a, 'sc');
        SK_S.forEach(function (r, k) {
          a.css(K('b' + k), 'width', (100 * Math.min(r.h, SK_MAXB) / SK_MAXB).toFixed(1) + '%');
          tone(a, K('e' + k + ' b' + k), r.flag ? 'red' : 'green');
        });
      }, wait: 3200 },
      { line: 23, say: 'So treat a leaked key as stolen: <b>rotate</b> it. Make a new key and revoke the old one; every copy becomes useless.', run: function (a) {
        a.show(K('rot'));
        tone(a, K('cp'), 'gray'); tone(a, K('p0 p1 p2 p3'), 'gray'); a.text(K('cpn'), 'copies hold a revoked key: harmless');
        a.text(K('c0k'), 'revoked');
      }, wait: 3000 },
      { line: [5, 6, 7, 8], say: 'The fix in code: read the key from the environment. A vault or the CI system <b>injects it at run time</b>.', run: function (a) {
        skRight(a, 'vt');
        a.text(K('fl'), SK_GOOD); tone(a, K('file'), 'green');
        a.rm(K('c2'), 'dsc-m-ghost');
      }, wait: 3000 },
      { line: 9, say: 'For local work, keep secrets in a <code>.env</code> file listed in <code>.gitignore</code>. A pre-commit scan stops accidents.', run: function (a) {
        skRight(a, 'vt hook');
      }, wait: 3000 },
      { line: [11, 12, 13], say: 'Logs are copied to many tools. Never print the secret; log only a fact about it, such as its length.', run: function (a) {
        skRight(a, 'vt hook');
        a.hide(K('cp git')); a.show(K('log'));
      }, wait: 3000 },
      { say: 'Keys live in one guarded place, arrive at run time and are rotated when they leak.', run: function (a) {
        a.show(K('moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. MFA: how TOTP codes work ======================= */
  var M = P('mf');
  /* SHA-1 and HMAC-SHA1 on byte arrays (RFC 3174 / RFC 2104), enough for RFC 6238 TOTP */
  var sha1 = function (bytes) {
    var m = bytes.slice(), bits = m.length * 8, h = [0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0], w = [], t, k;
    m.push(0x80);
    while (m.length % 64 !== 56) m.push(0);
    for (k = 7; k >= 0; k--) m.push(k > 3 ? 0 : (bits >>> (k * 8)) & 255);
    for (var o = 0; o < m.length; o += 64) {
      for (t = 0; t < 80; t++) {
        if (t < 16) w[t] = (m[o + 4 * t] << 24) | (m[o + 4 * t + 1] << 16) | (m[o + 4 * t + 2] << 8) | m[o + 4 * t + 3];
        else { var x = w[t - 3] ^ w[t - 8] ^ w[t - 14] ^ w[t - 16]; w[t] = (x << 1) | (x >>> 31); }
      }
      var A = h[0], B = h[1], Cc = h[2], D = h[3], Ee = h[4];
      for (t = 0; t < 80; t++) {
        var f = t < 20 ? (B & Cc) | (~B & D) : t < 40 ? B ^ Cc ^ D : t < 60 ? (B & Cc) | (B & D) | (Cc & D) : B ^ Cc ^ D;
        var kk = t < 20 ? 0x5A827999 : t < 40 ? 0x6ED9EBA1 : t < 60 ? 0x8F1BBCDC : 0xCA62C1D6;
        var tmp = (((A << 5) | (A >>> 27)) + f + Ee + kk + w[t]) | 0;
        Ee = D; D = Cc; Cc = (B << 30) | (B >>> 2); B = A; A = tmp;
      }
      h = [(h[0] + A) | 0, (h[1] + B) | 0, (h[2] + Cc) | 0, (h[3] + D) | 0, (h[4] + Ee) | 0];
    }
    var out = [];
    h.forEach(function (v) { out.push((v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255); });
    return out;
  };
  var hmac1 = function (key, msg) {
    var kb = key.length > 64 ? sha1(key) : key.slice();
    while (kb.length < 64) kb.push(0);
    var ip = kb.map(function (b) { return b ^ 0x36; }), op = kb.map(function (b) { return b ^ 0x5c; });
    return sha1(op.concat(sha1(ip.concat(msg))));
  };
  var b32 = function (s) {
    var al = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567', bits = '', out = [];
    for (var k = 0; k < s.length; k++) bits += ('00000' + al.indexOf(s[k]).toString(2)).slice(-5);
    for (k = 0; k + 8 <= bits.length; k += 8) out.push(parseInt(bits.slice(k, k + 8), 2));
    return out;
  };
  var hex2 = function (b) { return ('0' + b.toString(16)).slice(-2); };
  var MF_SECRET = 'JBSWY3DPEHPK3PXP', MF_KEY = b32(MF_SECRET), MF_T = 1767225600, MF_STEP = 30;
  var totp = function (n) {
    var msg = [0, 0, 0, 0, (n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
    var h = hmac1(MF_KEY, msg), o = h[19] & 15;
    var x = ((h[o] << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) & 0x7FFFFFFF;
    return { n: n, msg: msg, h: h, o: o, x: x, code: x % 1000000 };
  };
  var code6 = function (c) { var s = ('00000' + c).slice(-6); return s.slice(0, 3) + ' ' + s.slice(3); };
  var MF_N = Math.floor(MF_T / MF_STEP);
  var T0 = totp(MF_N), TM = totp(MF_N - 1), TP = totp(MF_N + 1);
  var MF_TRIES = 5, MF_SPACE = 1000000, MF_RATE = 1000, MF_WIN = 3;
  var MF_LUCKY = MF_TRIES * MF_WIN;                                        /* 15 in a million */
  var MF_FREE = MF_RATE * MF_WIN * MF_STEP;                                /* guesses in 90 s */
  var MF_PFREE = 1 - Math.pow(1 - MF_WIN / MF_SPACE, MF_FREE);
  if (T0.code !== 260025 || TP.code !== 307890 || T0.o !== 15 || T0.x !== 1127260025 || MF_N !== 58907520 ||
      MF_LUCKY !== 15 || Math.round(100 * MF_PFREE) !== 24) throw new Error('mfa: data');
  var utc = function (t) { return new Date(t * 1000).toISOString().slice(11, 19); };
  var mfPanel = function (a, which) { a.hide(M('pl drift replay rate phish')); if (which) a.show(M(which)); };
  var mfRows = function (a, n) { for (var k = 0; k < 5; k++) a[k < n ? 'rm' : 'add'](M('r' + k), 'dsc-m-ghost'); };
  var mfBytes = function (a, mode) {
    var all = [];
    for (var k = 0; k < 20; k++) all.push('by' + k);
    a.rm(M(all.join(' ')), 'dsc-m-lo dsc-m-hot');
    if (mode >= 1) a.add(M('by19'), 'dsc-m-lo');
    if (mode >= 2) a.add(M(['by' + T0.o, 'by' + (T0.o + 1), 'by' + (T0.o + 2), 'by' + (T0.o + 3)].join(' ')), 'dsc-m-hot');
  };
  var W3 = [TM, T0, TP];
  S.push({
    level: 'mid', id: 'mfa', title: 'MFA: How One-Time Codes Work', pillar: 'Identity', file: 'totp.py',
    tag: 'A 6-digit code is <b>HMAC(shared key, clock ÷ 30)</b>, cut down to 6 digits. The server allows a little clock drift, refuses reused codes and limits guesses.',
    code: [
      'import hmac, hashlib, struct',
      '',
      'def totp(key, t, step=30):',
      '    n = int(t // step)       # counter',
      '    msg = struct.pack(">Q", n)  # 8 bytes',
      '    h = hmac.new(key, msg,',
      '                 hashlib.sha1).digest()',
      '    o = h[19] & 0x0F         # offset',
      '    x = struct.unpack(">I",',
      '                      h[o:o + 4])[0]',
      '    x &= 0x7FFFFFFF          # 31 bits',
      '    return x % 10**6         # 6 digits',
      '',
      'def verify(key, code, now, last):',
      '    for d in (-1, 0, 1):     # clock drift',
      '        n = int(now // 30) + d',
      '        if n <= last:',
      '            continue         # replayed',
      '        if totp(key, n * 30) == code:',
      '            return n         # save as last',
      '    return None',
      '# + rate limit: ' + MF_TRIES + ' tries, then lock',
      '# phishing-proof: passkeys (WebAuthn)'
    ].join('\n'),
    html: svg() +
      I(M('ph'), 20, 54, '<b>📱 Alice’s phone</b><small id="dsc-m-mf-phs">authenticator app</small>', { w: 200, h: 52, cls: 'sc-box purple hidden' }) +
      I(M('key'), 240, 62, '🔑 shared key · ' + MF_SECRET, { w: 320, cls: 'sc-kc amber hidden' }) +
      I(M('sv'), 580, 54, '<b>🖥 Server</b><small id="dsc-m-mf-svs">same key, stored safely</small>', { w: 200, h: 52, cls: 'sc-box gray hidden' }) +
      I(M('pl'), 20, 124, '<div class="hd">both sides compute the same steps</div>' +
        '<div class="dsc-m-pl dsc-m-ghost" id="dsc-m-mf-r0">t = ' + MF_T + ' (' + utc(MF_T) + ' UTC) → n = t // 30 = <b>' + MF_N + '</b></div>' +
        '<div class="dsc-m-pl dsc-m-ghost" id="dsc-m-mf-r1">msg = ' + T0.msg.map(hex2).join(' ') + '  ·  HMAC-SHA1(key, msg) = 20 bytes:</div>' +
        '<div class="dsc-m-by" id="dsc-m-mf-by">' + T0.h.map(function (b, k) {
          return '<i id="dsc-m-mf-by' + k + '"><small>' + k + '</small>' + hex2(b) + '</i>';
        }).join('') + '</div>' +
        '<div class="dsc-m-pl dsc-m-ghost" id="dsc-m-mf-r2">last byte ' + hex2(T0.h[19]) + ' → low 4 bits = offset o = <b>' + T0.o + '</b></div>' +
        '<div class="dsc-m-pl dsc-m-ghost" id="dsc-m-mf-r3">bytes ' + T0.o + '–' + (T0.o + 3) + ' = 0x' +
          [0, 1, 2, 3].map(function (k) { return hex2(T0.h[T0.o + k]); }).join('') + ' → keep 31 bits = <b>' + T0.x + '</b></div>' +
        '<div class="dsc-m-pl dsc-m-ghost" id="dsc-m-mf-r4">' + T0.x + ' mod 1,000,000 = <b class="dsc-m-code6">' + code6(T0.code) + '</b></div>',
        { w: 760, cls: 'card blue hidden' }) +
      I(M('drift'), 20, 124, '<div class="hd">server accepts 3 windows: n − 1, n, n + 1</div><div class="dsc-m-ws">' +
        W3.map(function (r, k) {
          return '<div class="dsc-m-w" id="dsc-m-mf-w' + k + '"><small>n ' + ['− 1', '', '+ 1'][k] + ' · ' + utc(r.n * MF_STEP) + '–' + utc((r.n + 1) * MF_STEP) +
            '</small><b>' + code6(r.code) + '</b></div>';
        }).join('') + '</div>' +
        '<div class="sc-line sc-sub" id="dsc-m-mf-dn">phone clock 25 s slow → its code is from n − 1 → still accepted</div>', { w: 760, cls: 'card amber hidden' }) +
      I(M('replay'), 20, 262, '<div class="hd">replay check · last = ' + MF_N + '</div>' +
        field('1st use of ' + code6(T0.code), 'dsc-m-mf-u0', '✓ n = ' + MF_N) +
        field('same code again', 'dsc-m-mf-u1', '✕ n ≤ last') +
        field('stolen from a log', 'dsc-m-mf-u2', '✕ already used'), { w: 370, cls: 'card green hidden' }) +
      I(M('rate'), 410, 262, '<div class="hd">guessing a 6-digit code</div>' +
        field('no limit, ' + commas(MF_RATE) + '/s, 90 s', 'dsc-m-mf-g0', '≈ ' + Math.round(100 * MF_PFREE) + '% ⚠') +
        field(MF_TRIES + ' tries, then lock', 'dsc-m-mf-g1', MF_LUCKY + ' in ' + commas(MF_SPACE)) +
        field('valid codes at once', 'dsc-m-mf-g2', String(MF_WIN)), { w: 370, cls: 'card red hidden' }) +
      I(M('phish'), 20, 124, '<div class="hd">phishing: a look-alike site in the middle</div>' +
        '<div class="dsc-m-two"><div class="sc-res red"><b>TOTP code</b><small>the fake site asks for the code</small>' +
        '<small>and replays it within 30 s ⚠</small></div>' +
        '<div class="sc-res green"><b>passkey (WebAuthn)</b><small>the browser signs the real origin</small>' +
        '<small>a fake domain gets nothing useful ✓</small></div></div>', { w: 760, cls: 'card purple hidden' }) +
      moral(M('moral'), 398, 'TOTP = HMAC(key, time step): check drift, block reuse, limit guesses, prefer passkeys'),
    steps: [
      { line: [2, 3], say: 'At set-up the phone and the server get the <b>same secret key</b> (the QR code). Then both turn the clock into a counter: n = t ÷ 30.', run: function (a) {
        a.show(M('ph key sv')); mfPanel(a, 'pl'); mfRows(a, 1); mfBytes(a, 0);
        a.add(M('by'), 'dsc-m-ghost');
      }, wait: 3000 },
      { line: [4, 5, 6], say: 'The counter becomes 8 bytes, and <b>HMAC-SHA1</b> mixes it with the key into 20 bytes. Without the key nobody can compute them.', run: function (a) {
        mfPanel(a, 'pl'); mfRows(a, 2); a.rm(M('by'), 'dsc-m-ghost'); mfBytes(a, 0);
      }, wait: 3000 },
      { line: 7, say: '<b>Dynamic truncation</b>: the low 4 bits of the last byte pick an offset — here byte ' + T0.o + '.', run: function (a) {
        mfPanel(a, 'pl'); mfRows(a, 3); a.rm(M('by'), 'dsc-m-ghost'); mfBytes(a, 1);
      }, wait: 2900 },
      { line: [8, 9, 10], say: 'The 4 bytes from that offset form one number; dropping the top bit keeps it positive: <b>' + T0.x + '</b>.', run: function (a) {
        mfPanel(a, 'pl'); mfRows(a, 4); a.rm(M('by'), 'dsc-m-ghost'); mfBytes(a, 2);
      }, wait: 3000 },
      { line: 11, say: 'Keep the last 6 digits: <b>' + code6(T0.code) + '</b>. The phone shows it, and the server computes the same value to compare.', run: function (a) {
        mfPanel(a, 'pl'); mfRows(a, 5); a.rm(M('by'), 'dsc-m-ghost'); mfBytes(a, 2);
        a.text(M('phs'), 'shows ' + code6(T0.code)); a.text(M('svs'), 'expects ' + code6(T0.code));
        tone(a, M('sv'), 'green');
      }, wait: 3000 },
      { line: [13, 14, 15], say: 'Clocks drift, so the server also tries the windows <b>just before and after</b> — 90 seconds in total.', run: function (a) {
        mfPanel(a, 'drift'); tone(a, M('w0'), 'amber'); tone(a, M('w1'), 'green'); tone(a, M('w2'), 'gray');
        a.text(M('phs'), 'shows ' + code6(TM.code) + ' (slow)'); a.text(M('svs'), 'accepts 3 windows');
      }, wait: 3000 },
      { line: [16, 17, 18, 19], say: 'After a code works the server saves <b>last = n</b>. The same code cannot be used again, even within its window.', run: function (a) {
        mfPanel(a, 'drift replay'); tone(a, M('w0'), 'gray'); tone(a, M('w1'), 'green'); tone(a, M('w2'), 'gray');
        a.text(M('phs'), 'shows ' + code6(T0.code)); a.text(M('svs'), 'last = ' + MF_N);
        a.flash(M('replay'));
      }, wait: 3000 },
      { line: 21, say: 'Guessing: without a limit, ' + commas(MF_FREE) + ' guesses in 90 s win about ' + Math.round(100 * MF_PFREE) + '% of the time. With ' + MF_TRIES + ' tries it is ' + MF_LUCKY + ' in a million.', run: function (a) {
        mfPanel(a, 'drift replay rate');
      }, wait: 3200 },
      { line: 22, say: 'TOTP can still be <b>phished</b>: a fake site forwards the code at once. Passkeys sign the real site’s origin, so a fake site gets nothing useful.', run: function (a) {
        mfPanel(a, 'phish replay rate');
        a.text(M('svs'), 'checks the origin');
      }, wait: 3200 },
      { say: 'A second factor is only as strong as its checks: drift window, no reuse, a guess limit — and passkeys where you can.', run: function (a) {
        a.show(M('moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Input validation ======================= */
  var V = P('iv');
  var IV_PRICE = 1200, IV_SIZES = ['S', 'M', 'L'], IV_RE = /^[A-Z0-9]{6}$/;
  var ivQty = function (q) { return typeof q === 'number' && Number.isInteger(q) && q >= 1 && q <= 10; };
  var ivCanon = function (c) { return String(c).normalize('NFKC').trim().toUpperCase(); };
  /* returns error keys (indexes into IV_ERR) — never compares display text */
  var IV_ERR = ['qty: whole number 1-10', 'size: S, M or L', 'coupon: bad format'];
  var ivCheck = function (d) {
    var e = [], c = ivCanon(d.coupon || '');
    if (!ivQty(d.qty)) e.push(0);
    if (IV_SIZES.indexOf(d.size) < 0) e.push(1);
    if (c && !IV_RE.test(c)) e.push(2);
    return { err: e, coupon: c };
  };
  var IV_BAD = { qty: -3, size: 'XXL', coupon: 'SAVE-10', note: 'gift' };
  var IV_GOOD = { qty: 2, size: 'M', coupon: 'ｓａｖｅ１０ ', note: 'It\'s <b>great</b>' };
  var IV_QT = [-3, 2.5, '2', 11, 2];
  var IV_ST = ['M', 'XXL', '', 'M\';--'];
  var ivBlock = function (s) { return s.indexOf('\'') < 0 && s.indexOf(';') < 0; };   /* block-list: "no quote, no semicolon" */
  var ivAllow = function (s) { return IV_SIZES.indexOf(s) >= 0; };
  var IV_CT = ['SAVE10', 'SAVE-10', 'SAVE1'];
  var rb = ivCheck(IV_BAD), rg = ivCheck(IV_GOOD);
  var IV_QOK = IV_QT.filter(ivQty).length;
  var IV_BLOCK_BAD = IV_ST.filter(function (s) { return ivBlock(s) && !ivAllow(s); }).length;
  var IV_ALLOW_BAD = IV_ST.filter(function (s) { return ivAllow(s) && !ivAllow(s); }).length;
  var IV_NAIVE = IV_BAD.qty * IV_PRICE, IV_TOTAL = IV_GOOD.qty * IV_PRICE;
  if (rb.err.join() !== '0,1,2' || rg.err.length || rg.coupon !== 'SAVE10' || IV_QOK !== 1 || IV_BLOCK_BAD !== 2 ||
      IV_ALLOW_BAD !== 0 || IV_NAIVE !== -3600 || IV_TOTAL !== 2400 || IV_CT.filter(function (c) { return IV_RE.test(c); }).length !== 1) throw new Error('input-validation: data');
  var ok = function (b) { return '<b class="' + (b ? 'dsc-m-ok">✓' : 'dsc-m-no">✕') + '</b>'; };
  var showV = function (v) { return v === '' ? '<i>(empty)</i>' : E(typeof v === 'string' ? '"' + v + '"' : String(v)); };
  var ivRight = function (a, which) { a.hide(V('naive qt st cn ct cs note')); if (which) a.show(V(which)); };
  var ivReq = function (a, d) {
    a.text(V('q'), showV(d.qty)); a.text(V('s'), showV(d.size)); a.text(V('c'), showV(d.coupon)); a.text(V('n'), showV(d.note));
  };
  /* a visible space: a small dashed box */
  var vis = function (s) { return E(s).replace(/ /g, '<i class="dsc-m-sp"></i>'); };
  S.push({
    level: 'mid', id: 'input-validation', title: 'Input Validation: Allow-lists & Schemas', pillar: 'App security', file: 'orders.py',
    tag: 'Check every input on the <b>server</b> against what is allowed: type, range, a fixed list or an exact pattern. Normalise first, reject the whole request early.',
    code: [
      'import re, unicodedata as ud',
      'SIZES = {"S", "M", "L"}   # allow-list',
      'CODE = re.compile(r"[A-Z0-9]{6}")',
      'PRICE = ' + IV_PRICE + '               # yen per item',
      '',
      'def validate(d):          # server side!',
      '    err = []',
      '    q = d.get("qty")',
      '    if type(q) is not int or \\',
      '            not 1 <= q <= 10:',
      '        err.append("' + IV_ERR[0] + '")',
      '    if d.get("size") not in SIZES:',
      '        err.append("' + IV_ERR[1] + '")',
      '    c = ud.normalize("NFKC",',
      '            str(d.get("coupon", "")))',
      '    c = c.strip().upper()',
      '    if c and not CODE.fullmatch(c):',
      '        err.append("' + IV_ERR[2] + '")',
      '    if err:',
      '        raise BadRequest(err)  # 400',
      '    return Order(q, d["size"], c)',
      '',
      '# BAD: total = d["qty"] * PRICE',
      '# valid is not safe: still escape output'
    ].join('\n'),
    html: svg() +
      I(V('req'), 20, 54, '<div class="hd">POST /order · JSON body</div>' + field('qty', V('q'), '—') + field('size', V('s'), '—') +
        field('coupon', V('c'), '—') + field('note', V('n'), '—'), { w: 300, cls: 'card blue hidden' }) +
      I(V('res'), 20, 236, '<div class="hd" id="dsc-m-iv-rh">response</div><div id="dsc-m-iv-rb"></div>', { w: 300, cls: 'card gray hidden' }) +
      I(V('naive'), 340, 54, '<div class="hd">no validation</div>' +
        '<div class="sc-line">total = qty × ' + yen(IV_PRICE) + '</div>' +
        '<div class="sc-line">      = ' + IV_BAD.qty + ' × ' + commas(IV_PRICE) + ' = <b class="dsc-m-no">' + yen(IV_NAIVE) + '</b></div>' +
        '<div class="sc-line sc-bad">→ the shop pays the customer ⚠</div>', { w: 440, cls: 'card red hidden' }) +
      I(V('qt'), 340, 54, '<div class="hd">qty rule · int and 1 ≤ q ≤ 10</div>' +
        '<div class="dsc-m-tr dsc-m-th"><span>input</span><span>passes?</span></div>' +
        IV_QT.map(function (v) {
          return '<div class="dsc-m-tr"><code>' + showV(v) + '</code>' + ok(ivQty(v)) + '</div>';
        }).join('') + '<div class="sc-line sc-sub">' + IV_QOK + ' of ' + IV_QT.length + ' pass · "2" is text, not a number</div>', { w: 440, cls: 'card purple hidden' }) +
      I(V('st'), 340, 54, '<div class="hd">size · block-list vs allow-list</div>' +
        '<div class="dsc-m-tr dsc-m-tr3 dsc-m-th"><span>input</span><span>no \' or ;</span><span>in {S,M,L}</span></div>' +
        IV_ST.map(function (v) {
          return '<div class="dsc-m-tr dsc-m-tr3"><code>' + showV(v) + '</code>' + ok(ivBlock(v)) + ok(ivAllow(v)) + '</div>';
        }).join('') +
        '<div class="sc-line sc-sub">bad values let through: block-list ' + IV_BLOCK_BAD + ' · allow-list ' + IV_ALLOW_BAD + '</div>', { w: 440, cls: 'card amber hidden' }) +
      I(V('cn'), 340, 54, '<div class="hd">coupon · normalise first</div><div class="dsc-m-chain">' +
        '<code>' + vis(IV_GOOD.coupon) + '</code><span>NFKC →</span><code>' + vis(IV_GOOD.coupon.normalize('NFKC')) + '</code>' +
        '<span>strip · upper →</span><code class="dsc-m-okc">' + rg.coupon + '</code></div>' +
        '<div class="sc-line sc-sub">full-width letters from a Japanese keyboard become ASCII</div>', { w: 440, cls: 'card blue hidden' }) +
      I(V('ct'), 340, 196, '<div class="hd">then an exact pattern · fullmatch</div>' +
        IV_CT.map(function (c) { return '<div class="dsc-m-tr"><code>' + showV(c) + '</code>' + ok(IV_RE.test(c)) + '</div>'; }).join(''),
        { w: 440, cls: 'card purple hidden' }) +
      I(V('cs'), 340, 54, '<div class="hd">browser checks can be skipped</div>' +
        '<div class="sc-line">🌐 form with required + min=1  → helps users</div>' +
        '<div class="sc-line sc-bad">🛠 a script POSTs JSON directly → skips it</div>' +
        '<div class="sc-line sc-good">🖥 validate() on the server → always runs</div>', { w: 440, cls: 'card amber hidden' }) +
      I(V('note'), 340, 196, '<div class="hd">valid ≠ safe</div>' +
        '<div class="sc-line">note ' + showV(IV_GOOD.note) + ' is valid text</div>' +
        '<div class="sc-line sc-good">→ SQL: parameterized query</div>' +
        '<div class="sc-line sc-good">→ HTML: encode on output</div>', { w: 440, cls: 'card green hidden' }) +
      moral(V('moral'), 398, 'Validate on the server: normalise, allow only what is expected, reject early'),
    steps: [
      { line: 22, say: 'An order arrives with <b>qty = ' + IV_BAD.qty + '</b>. Code that trusts it computes a negative total: ' + yen(IV_NAIVE) + '.', run: function (a) {
        a.show(V('req')); ivReq(a, IV_BAD); a.hide(V('res'));
        ivRight(a, 'naive');
      }, wait: 2800 },
      { line: [7, 8, 9, 10], say: 'Rule 1: check the <b>type and range</b>. Only a whole number from 1 to 10 passes; text that looks like a number does not.', run: function (a) {
        ivRight(a, 'qt');
      }, wait: 3000 },
      { line: [1, 11, 12], say: 'Rule 2: an <b>allow-list</b>. A block-list of “bad characters” lets ' + IV_BLOCK_BAD + ' wrong sizes through; the list of good values lets none.', run: function (a) {
        ivRight(a, 'st');
      }, wait: 3200 },
      { line: [13, 14, 15], say: 'Normalise <b>before</b> checking: NFKC turns full-width <code>ｓａｖｅ１０</code> into ASCII, then trim and upper-case.', run: function (a) {
        ivRight(a, 'cn');
      }, wait: 3000 },
      { line: [2, 16, 17], say: 'Then match an <b>exact pattern</b> on the whole value: 6 capital letters or digits, nothing more.', run: function (a) {
        ivRight(a, 'cn ct');
      }, wait: 2900 },
      { line: [18, 19], say: 'Collect every problem and <b>reject the whole request</b> with 400 — before any price, stock or database code runs.', run: function (a) {
        ivRight(a, 'cn ct'); ivReq(a, IV_BAD);
        a.show(V('res')); tone(a, V('res'), 'red'); a.text(V('rh'), '400 Bad Request · ' + rb.err.length + ' errors');
        a.text(V('rb'), rb.err.map(function (k) { return '<div class="sc-line sc-bad">✕ ' + IV_ERR[k] + '</div>'; }).join(''));
      }, wait: 3000 },
      { line: 20, say: 'A clean request passes and becomes a <b>typed order</b>. Only now is the total computed: ' + yen(IV_TOTAL) + '.', run: function (a) {
        ivRight(a, 'cn ct'); ivReq(a, IV_GOOD);
        a.show(V('res')); tone(a, V('res'), 'green'); a.text(V('rh'), '201 Created');
        a.text(V('rb'), '<div class="sc-line">Order(' + IV_GOOD.qty + ', "' + IV_GOOD.size + '", "' + rg.coupon + '")</div>' +
          '<div class="sc-line sc-good">total = ' + yen(IV_TOTAL) + '</div>');
      }, wait: 3000 },
      { line: 5, say: 'Browser checks only help honest users. A script can send JSON straight to the API, so the <b>server</b> must validate.', run: function (a) {
        ivRight(a, 'cs');
      }, wait: 3000 },
      { line: 23, say: 'Valid does not mean safe. The note is allowed text, yet it still needs <b>parameterized SQL</b> and <b>output encoding</b>.', run: function (a) {
        ivRight(a, 'cs note');
      }, wait: 3000 },
      { say: 'Normalise, then allow only what you expect, on the server, and reject early.', run: function (a) {
        a.show(V('moral'));
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'csrf': {
      facts: [
        ['What it is', 'another site makes the victim’s browser send a state-changing request; the browser adds the cookie'],
        ['Synchronizer token', 'random per-session value in every form, compared with <code>hmac.compare_digest</code>'],
        ['SameSite', '<code>Lax</code> (default in modern browsers) drops cookies on cross-site POSTs; <code>Strict</code> also on links'],
        ['Origin / Sec-Fetch-Site', 'headers the browser sets itself; a page cannot forge them']
      ],
      pitfalls: [
        'Changing state with GET (<code>/delete?id=7</code>): links and images can trigger it, and SameSite=Lax still sends cookies on top-level GETs.',
        'Accepting a request when the token is missing, or using the same token for every user.',
        'Thinking CORS stops CSRF: CORS controls who can <b>read</b> a response, not whether a simple form POST is sent.',
        'Any XSS on your own site defeats CSRF tokens, because the script runs on your origin and can read them.'
      ],
      uses: [
        'Banking, settings, password and email changes — any form that changes something.',
        'Framework protection: Django, Rails, Laravel and Spring add tokens for you; keep it switched on.',
        'APIs with bearer tokens in a header are not exposed in the same way, because the browser does not add the header automatically.'
      ],
      interview: [
        { q: 'Why does a CSRF token work?', a: 'The attacker’s page can make the browser send a request, but the same-origin policy stops it from reading the bank’s pages, so it never learns the token. A request without the right token is rejected.' },
        { q: 'Is SameSite=Lax enough on its own?', a: 'It blocks most cross-site POSTs, but older browsers, GET requests that change state and same-site subdomains can still be a problem. Use it as a layer next to tokens or Origin checks.' }
      ]
    },

    'secrets-handling': {
      facts: [
        ['Secret', 'anything that grants access: API keys, DB passwords, signing keys, tokens'],
        ['Where they live', 'a secrets manager or vault (or the CI secret store), injected at run time'],
        ['History', 'git keeps every version; removing a line does not remove it from old commits or clones'],
        ['Rotation', 'issue a new secret, deploy it, revoke the old one; plan it before you need it']
      ],
      pitfalls: [
        'Committing a <code>.env</code> file, or baking secrets into a Docker image layer.',
        'Printing config or request headers in logs and error pages, which copies secrets into log tools.',
        'Rewriting git history and thinking the key is safe — clones and forks already have it. Rotate first.',
        'One shared all-powerful key: give each service its own key with the smallest scope.'
      ],
      uses: [
        'CI/CD pipelines reading deploy keys from the platform’s secret store.',
        'Short-lived credentials (cloud roles, OIDC) so there is no long-lived key to leak.',
        'Secret scanning on push and in pre-commit hooks.'
      ],
      interview: [
        { q: 'A key was pushed to a public repo. What do you do first?', a: 'Revoke or rotate the key immediately, then check its usage logs for abuse. Cleaning history is secondary, because copies may already exist.' },
        { q: 'Why are environment variables not perfect?', a: 'They can leak through crash dumps, debug pages or child processes. They are better than source code; a secrets manager with short-lived credentials and access logs is better still.' }
      ]
    },

    'mfa': {
      facts: [
        ['TOTP', 'RFC 6238: HOTP (RFC 4226) with counter n = ⌊time ÷ 30⌋'],
        ['Code', 'HMAC-SHA1(key, n) → dynamic truncation → 31-bit number → mod 10⁶'],
        ['Factors', 'something you know, have or are; two different kinds make MFA'],
        ['Passkeys', 'WebAuthn key pair per site; the signature covers the origin, so it is phishing-resistant']
      ],
      pitfalls: [
        'Allowing the same code twice in its window (no replay check).',
        'No rate limit: a 6-digit code falls to fast guessing.',
        'Storing TOTP secrets in plain text next to password hashes; encrypt them, they cannot be hashed because the server needs them.',
        'SMS codes are weak against SIM swapping; prefer an app, a security key or a passkey.'
      ],
      uses: [
        'Authenticator apps for staff and customer accounts.',
        'Step-up checks before risky actions such as payments or changing the email address.',
        'Passkeys or security keys for admins and anyone often targeted by phishing.'
      ],
      interview: [
        { q: 'Why does the server accept codes from neighbouring windows?', a: 'Phone and server clocks are never exactly equal, and the user needs time to type. Accepting n − 1 and n + 1 tolerates about 30 s of drift while keeping the guess space small.' },
        { q: 'Why are passkeys more resistant to phishing than TOTP?', a: 'A TOTP code is just a number the user can type into any site, so a fake site can relay it. A passkey signature is bound to the real origin by the browser, so it is useless on a look-alike domain.' }
      ]
    },

    'input-validation': {
      facts: [
        ['Where', 'at every trust boundary, on the server; client checks are only for usability'],
        ['Allow-list', 'define what is valid (type, range, set, pattern); reject everything else'],
        ['Normalise first', 'Unicode NFKC, trim, case — then validate the normalised value'],
        ['Schemas', 'JSON Schema, pydantic, marshmallow: declare the shape once, get typed objects']
      ],
      pitfalls: [
        'Block-lists of “bad” characters: attackers find another spelling.',
        'Validating, then using the original raw value instead of the normalised one.',
        'Thinking validation replaces parameterized queries or output encoding — it does not.',
        'Regex without anchors (<code>search</code> instead of <code>fullmatch</code>) accepts junk around a valid part.'
      ],
      uses: [
        'API request bodies, query strings, headers and file uploads.',
        'Business rules such as quantity limits, price ranges and allowed status changes.',
        'Data imported from files or partners, which is also untrusted input.'
      ],
      interview: [
        { q: 'Why prefer allow-lists over block-lists?', a: 'You can list what is valid exactly, but you can never list every bad input. New encodings and tricks slip past a block-list.' },
        { q: 'If input is validated, why still parameterize SQL?', a: 'Valid text (a name like O’Brien, a note with a quote) can still contain characters that matter to SQL or HTML. Validation checks meaning; encoding and parameters keep data from becoming code.' }
      ]
    }
  });
})();
