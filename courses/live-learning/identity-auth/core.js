/* Identity & Auth track: Foundations (level 'core'): authn vs authz, password storage, sessions, TOTP.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one draw(a, k) function that paints the full end state of step k (IDAU.L.paint hides
 * everything not listed), so jumping lands on the same picture as playback. Every class and id starts with idau-.
 * Numbers on stage come from the fixed data in each lesson; a check throws if they drift.
 * People, companies and figures are fictional examples. */

/* Shared kit for all four level files (core.js loads first). */
window.IDAU = (function () {
  'use strict';
  var TONES = 'gray blue green red amber purple';
  function L(prefix) { this.p = prefix; this.items = []; this.wires = []; }
  L.prototype.id = function (n) {
    var p = this.p;
    return (Array.isArray(n) ? n : String(n).split(/\s+/)).filter(Boolean).map(function (x) { return p + x; });
  };
  L.prototype.I = function (n, x, y, html, o) {
    o = o || {};
    this.items.push(this.p + n);
    return LL.item(this.p + n, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
  };
  L.prototype.W = function (n, d, o) {
    o = o || {};
    this.wires.push(this.p + n);
    return LL.wire(this.p + n, d, { marker: o.marker, cls: (o.cls || '') + ' hidden' });
  };
  L.prototype.paint = function (a, names) {
    var on = this.id(names), self = this;
    var offI = this.items.filter(function (x) { return on.indexOf(x) < 0; });
    var offW = this.wires.filter(function (x) { return on.indexOf(x) < 0; });
    var onI = on.filter(function (x) { return self.items.indexOf(x) >= 0; });
    var onW = on.filter(function (x) { return self.wires.indexOf(x) >= 0; });
    if (onI.length + onW.length !== on.length) throw new Error(this.p + ' paint');
    if (offI.length) a.hide(offI);
    if (offW.length) { a.hide(offW); a.rm(offW, 'drawn'); }
    if (onI.length) a.show(onI);
    if (onW.length) { a.show(onW); a.add(onW, 'drawn'); }
  };
  L.prototype.text = function (a, n, html) { a.text(this.id(n), html); };
  L.prototype.tone = function (a, n, t) { var x = this.id(n); a.rm(x, TONES); if (t) a.add(x, t); };
  L.prototype.cls = function (a, n, c, on) { var x = this.id(n); if (on) a.add(x, c); else a.rm(x, c); };
  L.prototype.flash = function (a, n) { a.flash(this.id(n)); };
  L.prototype.send = function (a, from, to, label, cls) { if (!a.instant) a.send(this.p + from, this.p + to, label, cls); };
  L.prototype.note = function (a, n, t, html) { this.tone(a, n, t); a.text(this.p + n + 't', html); };
  L.prototype.bar = function (a, n, frac) { a.css(this.p + n, 'width', (100 * Math.max(0, Math.min(1, frac))).toFixed(1) + '%'); };
  L.prototype.steps = function (draw, list) {
    return list.map(function (s, k) { return { line: s[0], say: s[1], wait: s[2] || 3600, run: function (a) { draw(a, k); } }; });
  };
  L.prototype.card = function (n, x, y, w, h, title, body, tn) {
    return this.I(n, x, y, '<div class="hd">' + title + '</div><div class="idau-b">' + body + '</div>', { w: w, h: h, cls: 'card ' + (tn || 'gray') });
  };
  L.prototype.noteBox = function (n, x, y, w, h) {
    return this.I(n, x, y, '<span id="' + this.p + n + 't"></span>', { w: w, h: h, cls: 'idau-note gray' });
  };
  L.prototype.moral = function (n, text, y) { return this.I(n, 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); };
  L.prototype.span = function (n, html, c) {
    return '<span id="' + this.p + n + '"' + (c ? ' class="' + c + '"' : '') + '>' + (html === undefined ? '' : html) + '</span>';
  };
  var kv = function (k, v) { return '<div class="idau-kv"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var chk = function (ok, name) { if (!ok) throw new Error('identity-auth ' + name); };
  var range = function (n) { var r = []; for (var i = 0; i < n; i++) r.push(i); return r; };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  return { L: L, TONES: TONES, kv: kv, chk: chk, range: range, comma: comma };
})();

(function () {
  'use strict';
  var K = window.IDAU, kv = K.kv, chk = K.chk, range = K.range, comma = K.comma;
  var S = [];

  /* ======================= 1. Authentication vs authorization ======================= */
  (function () {
    var L = new K.L('idau-aa-');
    var USERS = { 'tok-aki': 0, 'tok-ben': 1 };          /* token -> user index */
    var NAMES = ['aki', 'ben'];
    var RULES = [[0, 1], [0]];                             /* action index -> allowed role indexes (0 admin, 1 viewer) */
    var REQ = [['tok-zzz', 0], ['tok-ben', 1], ['tok-aki', 1]];   /* token, action (0 GET, 1 DELETE) */
    var handle = function (tok, act, roles) {
      var u = USERS[tok];
      if (u === undefined) return 401;
      return RULES[act].indexOf(roles[u]) < 0 ? 403 : 200;
    };
    var RES = REQ.map(function (r) { return handle(r[0], r[1], [0, 1]); });
    var AFTER = handle('tok-aki', 1, [1, 1]);
    chk(RES.join() === '401,403,200' && AFTER === 403 && NAMES.length === 2, 'authn-authz');
    var ACT = ['GET /reports', 'DELETE /reports'];
    var STONE = { 401: 'red', 403: 'amber', 200: 'green' };

    var draw = function (a, k) {
      var on = ['u', 'rl', 'res', 'r0', 'r1', 'r2'];
      if (k >= 1) on.push('g1');
      if (k >= 2) on.push('g2');
      if (k >= 3 && k <= 7) on.push('n');
      if (k === 8) on.push('m');
      L.paint(a, on);
      L.text(a, 'ra', k >= 7 ? 'viewer' : 'admin');
      L.tone(a, 'ra', k === 7 ? 'amber' : '');
      var st = [k >= 3 ? RES[0] : 0, k >= 4 ? RES[1] : 0, k >= 7 ? AFTER : k >= 5 ? RES[2] : 0];
      st.forEach(function (s, i) { L.text(a, 'r' + i + 's', s ? String(s) : '–'); L.tone(a, 'r' + i + 's r' + i, s ? STONE[s] : ''); });
      var cur = { 3: 'r0', 4: 'r1', 5: 'r2', 7: 'r2' }[k];
      L.cls(a, 'r0 r1 r2', 'glow', false);
      if (cur) L.cls(a, cur, 'glow', true);
      L.tone(a, 'g1', k === 3 ? 'red' : (k === 4 || k === 5 || k === 7) ? 'green' : 'blue');
      L.tone(a, 'g2', (k === 4 || k === 7) ? 'red' : k === 5 ? 'green' : 'purple');
      if (k === 3) { L.send(a, 'r0', 'g1', 'tok-zzz', 'bad'); L.note(a, 'n', 'red', 'No user matches <b>tok-zzz</b>, so gate 1 stops it. Gate 2 never runs.'); }
      if (k === 4) { L.send(a, 'r1', 'g2', 'ben', 'bad'); L.note(a, 'n', 'amber', 'Ben is known (<b>authn passes</b>), but the DELETE rule lists only admin (<b>authz fails</b>).'); }
      if (k === 5) { L.send(a, 'r2', 'res', 'aki', 'ok'); L.note(a, 'n', 'green', 'Aki passes both gates. Only now does the code touch the data.'); }
      if (k === 6) L.note(a, 'n', 'blue', 'Login proves identity <b>once</b>. Permission checks run on <b>every</b> request.');
      if (k === 7) { L.send(a, 'r2', 'g2', 'aki', 'bad'); L.note(a, 'n', 'amber', 'Aki’s role is now viewer. Her next DELETE gets <b>403</b> with no new login.'); }
    };

    S.push({
      level: 'core', id: 'authn-vs-authz', title: 'Authentication vs Authorization', pillar: 'Basics', file: 'gate.py',
      tag: 'Every request faces two gates: <b>authentication</b> (who are you?) and <b>authorization</b> (may you do this?). They fail with different codes.',
      code: [
        '# PaperKite API: two questions per request',
        'USERS = {"tok-aki": "aki", "tok-ben": "ben"}',
        'ROLES = {"aki": "admin", "ben": "viewer"}',
        'RULES = {"GET /reports": {"admin", "viewer"},',
        '         "DELETE /reports": {"admin"}}',
        '',
        'def handle(token, action):',
        '    user = USERS.get(token)    # 1. who are you?',
        '    if user is None:',
        '        return 401             # not authenticated',
        '    if ROLES[user] not in RULES[action]:  # 2.',
        '        return 403             # known, not allowed',
        '    return 200',
        '',
        'print(handle("tok-zzz", "GET /reports"))    # 401',
        'print(handle("tok-ben", "DELETE /reports")) # 403',
        'print(handle("tok-aki", "DELETE /reports")) # 200'
      ].join('\n'),
      html:
        L.card('u', 20, 14, 250, 112, 'Users &amp; roles',
          kv('tok-aki', 'aki · ' + L.span('ra', 'admin', 'idau-st')) + kv('tok-ben', 'ben · viewer'), 'blue') +
        L.card('rl', 290, 14, 330, 112, 'Rules', kv(ACT[0], 'admin, viewer') + kv(ACT[1], 'admin'), 'purple') +
        L.I('res', 650, 150, '<div class="hd">Data</div><div class="idau-b">/reports<br><small>monthly sales</small></div>', { w: 130, h: 180, cls: 'card green idau-gate' }) +
        REQ.map(function (r, i) {
          return L.I('r' + i, 20, 160 + i * 62, '<span>' + r[0] + '<br><small>' + ACT[r[1]] + '</small></span>' + L.span('r' + i + 's', '–', 'idau-st'), { w: 250, h: 52, cls: 'idau-row' });
        }).join('') +
        L.I('g1', 290, 150, '<div class="hd">Gate 1</div><div class="idau-b"><b>Authentication</b><br>Who are you?</div>', { w: 150, h: 180, cls: 'card blue idau-gate' }) +
        L.I('g2', 470, 150, '<div class="hd">Gate 2</div><div class="idau-b"><b>Authorization</b><br>May you do this?</div>', { w: 150, h: 180, cls: 'card purple idau-gate' }) +
        L.noteBox('n', 20, 346, 760, 44) +
        L.moral('m', 'Authentication proves who you are; authorization decides what you may do'),
      steps: L.steps(draw, [
        [[1, 2, 3, 4], 'Every API request raises <b>two separate questions</b>. PaperKite knows two tokens, two roles and a small table of rules.'],
        [[7], '<b>Authentication</b> (authn) asks <b>who are you?</b> It turns a credential — a password, a session or a token — into a known user.'],
        [[10], '<b>Authorization</b> (authz) asks <b>may you do this?</b> It runs after authentication and compares the action with the user’s role.'],
        [[8, 9, 14], 'An unknown token fails at the first gate: <b>401 Unauthorized</b>. Despite its name, 401 means “not authenticated”.'],
        [[10, 11, 15], 'Ben is known, but a viewer may not delete: <b>403 Forbidden</b>. Authenticated, yet not allowed.'],
        [[12, 16], 'Aki is an admin, so both gates pass and the request reaches the data: <b>200 OK</b>.'],
        [[7, 10], 'Keep the two apart in your code. Logging in happens <b>once</b>; authorization runs on <b>every</b> request.'],
        [[2, 10, 11], 'Change Aki’s role to viewer and her next DELETE gets <b>403</b> at once, because authorization reads the <b>current</b> rules.'],
        [[6], 'Two gates, two questions, two different failure codes.']
      ])
    });
  })();

  /* ======================= 2. Storing passwords ======================= */
  (function () {
    var L = new K.L('idau-pw-');
    /* user, password, salt (hex), sha256(pw)[:16], sha256(salt+pw)[:16], pbkdf2-sha256(pw, salt, 600000)[:8 bytes] */
    var ROWS = [
      ['aki', 'sakura2026', '9f2c', '3decd4ab19dee100', '3fe5107c0b5e0262', 'f4413e2e94d17543'],
      ['ben', 'kumo!Blue7', '4ab1', 'cec1c3bb0c3ff21a', '39a61d42b165895b', 'e93b8f030b55f1b2'],
      ['chie', 'sakura2026', 'e07d', '3decd4ab19dee100', '5beed20353bbc5bf', 'e8e5f319b531266e']
    ];
    var ITER = 600000, FAST = 10000000000, WORDS = 1000000000;   /* example attacker rig and word list */
    var SLOW = FAST / ITER;
    var T_FAST = WORDS / FAST, T_SLOW_H = WORDS / SLOW / 3600;
    chk(ROWS[0][3] === ROWS[2][3] && ROWS[0][4] !== ROWS[2][4] && T_FAST === 0.1 && Math.round(SLOW) === 16667 &&
      T_SLOW_H.toFixed(1) === '16.7', 'password-storage');

    var draw = function (a, k) {
      var on = ['hd', 'r0', 'r1', 'r2'];
      if (k >= 3 && k <= 4) on.push('atk');
      if (k >= 5 && k <= 6) on.push('spd');
      if (k === 7) on.push('lg');
      if (k <= 7) on.push('n');
      if (k === 8) on.push('m');
      L.paint(a, on);
      ROWS.forEach(function (r, i) {
        L.text(a, 'p' + i, k === 0 ? r[1] : '—');
        L.tone(a, 'p' + i, k === 0 ? 'red' : '');
        L.text(a, 's' + i, k >= 4 ? r[2] : '—');
        L.text(a, 'h' + i, k === 0 ? '—' : k <= 3 ? r[3] : k <= 5 ? r[4] : 'pbkdf2:' + r[5] + '…');
        L.tone(a, 'h' + i, (k === 2 || k === 3) && i !== 1 ? 'red' : k >= 4 ? 'green' : '');
      });
      L.tone(a, 'r0 r1 r2', k === 0 ? 'red' : '');
      L.text(a, 'ak', k === 4 ? '3decd4ab19dee100 → <span class="idau-no">no match</span> in the table' :
        '3decd4ab19dee100 → <span class="idau-no">sakura2026</span>');
      L.bar(a, 'b1', k >= 5 ? 1 : 0);
      L.bar(a, 'b2', k >= 6 ? 1 / 600 : 0);
      L.text(a, 't2', k >= 6 ? '≈ ' + T_SLOW_H.toFixed(1) + ' h per user' : '…');
      var notes = [
        ['red', 'Plain text: anyone who reads the table — an attacker, a backup, a log — has every password.'],
        ['blue', 'A hash is <b>one-way</b>. At login, hash what the user typed and compare the two hashes.'],
        ['red', 'Aki and Chie get the <b>same</b> hash, so a leak reveals that they share a password.'],
        ['red', 'Precomputed tables turn a fast, unsalted hash back into the password in one lookup.'],
        ['green', 'With a random salt per user, equal passwords give <b>different</b> hashes, and old tables miss.'],
        ['amber', 'Example rig: ' + comma(FAST) + ' fast hashes per second tries a 1-billion-word list in <b>' + T_FAST + ' s</b>.'],
        ['green', comma(ITER) + ' rounds per guess: about ' + comma(Math.round(SLOW)) + ' guesses per second, so <b>' + T_SLOW_H.toFixed(1) + ' hours</b> per user.'],
        ['blue', 'Same salt, same rounds, same result. <b>compare_digest</b> takes the same time whether the first or last byte differs.']
      ];
      if (k <= 7) L.note(a, 'n', notes[k][0], notes[k][1]);
      if (k === 3) L.flash(a, 'atk');
    };

    var head = '<span style="width:56px">user</span><span style="width:110px">password</span><span style="width:52px">salt</span><span style="width:200px">stored hash</span>';
    S.push({
      level: 'core', id: 'password-storage', title: 'Storing Passwords Safely', pillar: 'Credentials', file: 'passwords.py',
      tag: 'Never store a password. Store a <b>salted, deliberately slow hash</b>, so a stolen table is expensive to crack, one user at a time.',
      code: [
        'import hashlib, hmac, os',
        '',
        '# 1. never: plain text',
        'db = {"aki": "sakura2026"}',
        '# 2. a fast hash: same password -> same hash',
        'hashlib.sha256(b"sakura2026").hexdigest()[:16]',
        '# -> 3decd4ab19dee100',
        '# 3. a salt: a random value per user',
        'salt = os.urandom(16)',
        '# 4. slow on purpose: a key-derivation function',
        'def store(pw):',
        '    salt = os.urandom(16)',
        '    h = hashlib.pbkdf2_hmac("sha256", pw.encode(),',
        '                            salt, 600_000)',
        '    return salt, h',
        '',
        'def check(pw, salt, h):',
        '    h2 = hashlib.pbkdf2_hmac("sha256", pw.encode(),',
        '                             salt, 600_000)',
        '    return hmac.compare_digest(h, h2)  # constant time'
      ].join('\n'),
      html:
        L.I('hd', 20, 14, head, { w: 480, h: 26, cls: 'idau-row idau-lbl' }) +
        ROWS.map(function (r, i) {
          return L.I('r' + i, 20, 46 + i * 46, '<span style="width:56px">' + r[0] + '</span>' + L.span('p' + i, '—', 'idau-st') +
            '<span style="width:52px">' + L.span('s' + i, '—') + '</span>' + L.span('h' + i, '—', 'idau-st'), { w: 480, h: 40, cls: 'idau-row' });
        }).join('') +
        L.I('atk', 520, 14, '<div class="hd">Attacker’s lookup table</div><div class="idau-b"><small>hash of common passwords</small>' +
          kv('password1', '…') + kv('sakura2026', '3decd4ab…') + '<div style="margin-top:8px">' + L.span('ak', '') + '</div></div>', { w: 260, h: 172, cls: 'card red' }) +
        L.I('spd', 20, 196, '<div class="hd">Guessing 1 billion passwords</div>' +
          '<div class="idau-b">Fast SHA-256 · <b>' + T_FAST + ' s</b></div><div class="idau-bar red"><i id="idau-pw-b1"></i></div>' +
          '<div class="idau-b" style="margin-top:8px">PBKDF2, ' + comma(ITER) + ' rounds · <b>' + L.span('t2', '…') + '</b></div><div class="idau-bar green"><i id="idau-pw-b2"></i></div>' +
          '<div class="idau-b"><small>slow = a bar 600,000× shorter per second</small></div>', { w: 480, h: 140, cls: 'card amber' }) +
        L.I('lg', 520, 196, '<div class="hd">Login check</div><div class="idau-b">typed: sakura2026<br>pbkdf2(typed, salt 9f2c)<br>= f4413e2e94d17543…<br>compare_digest → <span class="idau-ok">match</span></div>', { w: 260, h: 140, cls: 'card blue' }) +
        L.noteBox('n', 20, 346, 760, 44) +
        L.moral('m', 'Store only salted, slow hashes — never the password itself'),
      steps: L.steps(draw, [
        [[2, 3], 'The worst design stores passwords as <b>plain text</b>. One leak exposes every password — and people reuse them on other sites.'],
        [[4, 5, 6], 'A <b>hash</b> is a one-way function: easy to compute, practically impossible to reverse. Store the hash instead.'],
        [[5, 6], 'But a plain hash is <b>deterministic</b>. Aki and Chie chose the same password, so their hashes match, and the leak shows it.'],
        [[5], 'Worse, attackers keep <b>precomputed tables</b> of hashes for common passwords. One lookup and the password is back.'],
        [[7, 8], 'Add a <b>salt</b>: a random value stored next to each hash. The same password now gives a different hash for each user.'],
        [[10, 11, 12, 13], 'A salt stops shortcuts, not guessing. SHA-256 is built to be <b>fast</b>, and fast is exactly what an attacker wants.'],
        [[12, 13], 'So use a <b>slow key-derivation function</b>: Argon2id, scrypt, bcrypt or PBKDF2. With 600,000 rounds, each guess costs 600,000 hashes.'],
        [[16, 17, 18, 19], 'At login, recompute with the stored salt and compare in <b>constant time</b>, so response timing leaks nothing.'],
        [[10, 16], 'Salted and slow: a stolen table becomes a long, expensive job per user.']
      ])
    });
  })();

  /* ======================= 3. Sessions and cookies ======================= */
  (function () {
    var L = new K.L('idau-se-');
    var TTL_MIN = 30, LOGIN = '09:00', LAST = '09:05', BACK = '09:50';
    var mins = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
    var IDLE = mins(BACK) - mins(LAST);
    var SID = 'Jx3q9…Lw';                                  /* shortened 43-character id */
    chk(IDLE === 45 && IDLE > TTL_MIN && String(TTL_MIN * 60) === '1800', 'sessions');

    var draw = function (a, k) {
      var on = ['br', 'sv'];
      if (k >= 2 && k !== 7) on.push('st');
      if (k === 7) on.push('st');
      if (k === 5) on.push('fl');
      else if (k <= 7) on.push('n');
      if (k === 8) on.push('m');
      L.paint(a, on);
      L.text(a, 'jar', k >= 3 && k < 7 ? 'sid=' + SID : k === 7 ? '<s>sid=' + SID + '</s>' : '<small>(empty)</small>');
      L.text(a, 'row', k >= 2 && k < 6 ? kv(SID, 'aki · seen ' + (k >= 4 ? LAST : LOGIN)) :
        k === 6 ? kv(SID, '<span class="idau-no">expired</span>') : k === 7 ? '<small>(no sessions)</small>' : '<small>(no sessions)</small>');
      L.text(a, 'clk', k === 6 ? 'now ' + BACK + ' · idle ' + IDLE + ' min' : k >= 4 ? 'now ' + LAST : k >= 1 ? 'now ' + LOGIN : '');
      L.text(a, 'who', k === 4 ? 'This is <b>aki</b>' : k === 6 ? '<span class="idau-no">401: log in again</span>' : k === 7 ? '<span class="idau-no">unknown sid → 401</span>' : k === 1 ? 'new sid: 32 random bytes' : '');
      L.tone(a, 'st', k === 6 || k === 7 ? 'red' : 'purple');
      if (k === 1) L.send(a, 'br', 'sv', 'POST /login', '');
      if (k === 3) L.send(a, 'sv', 'br', 'Set-Cookie', 'ok');
      if (k === 4) L.send(a, 'br', 'sv', 'Cookie: sid', '');
      if (k === 6 || k === 7) L.send(a, 'br', 'sv', 'Cookie: sid', 'bad');
      var notes = [
        ['gray', 'HTTP is stateless: two requests from the same tab look unrelated to the server.'],
        ['blue', 'The id comes from a secure random source (<b>secrets</b>), never from a counter or the user name.'],
        ['purple', 'The store maps id → user. The id is only a pointer: it holds no data.'],
        ['green', 'The browser now holds the key. It sends it back to this site automatically.'],
        ['green', 'Every request carries the cookie, and the server checks the store each time.'],
        null,
        ['red', 'Idle for ' + IDLE + ' minutes, more than the ' + TTL_MIN + '-minute limit: the session is gone.'],
        ['red', 'The server deleted the session. A copied cookie now points at nothing.']
      ];
      if (notes[k]) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    S.push({
      level: 'core', id: 'sessions-cookies', title: 'Sessions and Cookies', pillar: 'Sessions', file: 'session.py',
      tag: 'After login the server keeps a <b>session</b> and gives the browser only a random id in a <b>cookie</b>. The cookie flags decide how safe it is.',
      code: [
        'import secrets, time',
        '',
        'SESSIONS = {}    # server-side store',
        'TTL = 30 * 60    # 30 minutes idle',
        '',
        'def login(user):',
        '    sid = secrets.token_urlsafe(32)  # unguessable',
        '    SESSIONS[sid] = {"user": user,',
        '                     "seen": time.time()}',
        '    return ("Set-Cookie: sid=" + sid +',
        '            "; HttpOnly; Secure; SameSite=Lax")',
        '',
        'def who(sid):',
        '    s = SESSIONS.get(sid)',
        '    if not s or time.time() - s["seen"] > TTL:',
        '        return None        # expired or unknown',
        '    s["seen"] = time.time()',
        '    return s["user"]',
        '',
        'def logout(sid):',
        '    SESSIONS.pop(sid, None)  # server forgets it'
      ].join('\n'),
      html:
        L.I('br', 20, 40, '<div class="hd">Browser</div><div class="idau-b">Aki’s laptop<div class="idau-lbl" style="margin-top:12px">cookie jar</div>' +
          '<div class="idau-tok" style="margin-top:4px">' + L.span('jar', '') + '</div></div>', { w: 230, h: 200, cls: 'card blue' }) +
        L.I('sv', 300, 40, '<div class="hd">Server</div><div class="idau-b">' + L.span('clk', '') + '<div style="margin-top:12px">' + L.span('who', '') + '</div></div>', { w: 200, h: 200, cls: 'card gray' }) +
        L.I('st', 550, 40, '<div class="hd">Session store</div><div class="idau-b">' + L.span('row', '') + '</div>', { w: 230, h: 200, cls: 'card purple' }) +
        L.I('fl', 20, 262, '<div class="hd">Cookie flags</div><div class="idau-b">' +
          '<b>HttpOnly</b>: page JavaScript cannot read it, so an injected script cannot steal it.<br>' +
          '<b>Secure</b>: sent over HTTPS only. <b>SameSite=Lax</b>: not sent on most cross-site requests, a CSRF defence.</div>', { w: 760, h: 120, cls: 'card amber' }) +
        L.noteBox('n', 20, 262, 760, 60) +
        L.moral('m', 'A session is a random key in a cookie, pointing at state the server controls'),
      steps: L.steps(draw, [
        [[0], 'HTTP is <b>stateless</b>: each request arrives on its own. After a login, how does the server know the next request is still Aki?'],
        [[5, 6], 'At login the server creates a <b>session id</b>: a long random value (here 32 random bytes) that nobody can guess.'],
        [[7, 8], 'It stores <b>who</b> the session belongs to in a server-side store. The id itself carries no information.'],
        [[9, 10], 'The server sends the id back in a <b>Set-Cookie</b> header, and the browser keeps it in its cookie jar.'],
        [[12, 13, 16, 17], 'On every later request the browser sends the cookie automatically. The server looks the id up: this is Aki.'],
        [[9, 10], 'The cookie <b>flags</b> matter as much as the id: HttpOnly, Secure and SameSite each close a different attack.'],
        [[3, 14, 15], 'Sessions expire. Aki left at 09:05 and came back at 09:50: 45 idle minutes, over the 30-minute limit, so she logs in again.'],
        [[19, 20], 'Logout must <b>delete the server-side session</b>, not just the cookie. Then even a copied cookie is worthless.'],
        [[2, 6], 'Random id, safe flags, server-side state, real logout.']
      ])
    });
  })();

  /* ======================= 4. TOTP second factor ======================= */
  (function () {
    var L = new K.L('idau-tp-');
    /* RFC 4226 test key "12345678901234567890", counter 1: HMAC-SHA1 bytes below, code 287082 */
    var MAC = '75a48a19d4cbe100644e8ac1397eea747a2d33ab';
    var B = range(20).map(function (i) { return MAC.substr(i * 2, 2); });
    var NOW = 59, STEP = 30, COUNTER = Math.floor(NOW / STEP);
    var OFF = parseInt(B[19], 16) & 15;
    var WORD = B.slice(OFF, OFF + 4).join('');
    var NUM = parseInt(WORD, 16) & 0x7fffffff;
    var CODE = String(NUM % 1000000);
    while (CODE.length < 6) CODE = '0' + CODE;
    chk(COUNTER === 1 && OFF === 11 && WORD === 'c1397eea' && NUM === 1094287082 && CODE === '287082', 'totp');

    var draw = function (a, k) {
      var on = ['f0', 'f1', 'f2'];
      if (k >= 1) on.push('ph', 'sv');
      if (k >= 2) on.push('p1');
      if (k >= 3) on.push('p2');
      if (k >= 4) on.push('p3');
      if (k >= 5) on.push('p4');
      if (k >= 6) on.push('p5');
      if (k >= 1 && k <= 8) on.push('n');
      if (k === 9) on.push('m');
      L.paint(a, on);
      L.tone(a, 'f0', k === 0 ? 'blue' : 'gray');
      L.tone(a, 'f1', k >= 0 ? 'green' : 'gray');
      L.tone(a, 'f2', k === 0 ? 'purple' : 'gray');
      B.forEach(function (b, i) {
        L.cls(a, 'c' + i, 'idau-hot', k >= 4 && i >= OFF && i < OFF + 4);
        L.cls(a, 'c' + i, 'idau-last', k >= 4 && i === 19);
      });
      L.text(a, 'pc', k >= 6 ? CODE.substr(0, 3) + ' ' + CODE.substr(3) : '––– –––');
      L.text(a, 'sc', k >= 7 ? CODE.substr(0, 3) + ' ' + CODE.substr(3) + ' <span class="idau-ok">match</span>' : '…');
      L.tone(a, 'sv', k >= 7 ? 'green' : 'gray');
      var notes = [null,
        ['blue', 'Both sides hold the same secret key. It was shared once, at setup, through a QR code.'],
        ['blue', 'Counter = floor(' + NOW + ' / ' + STEP + ') = <b>' + COUNTER + '</b>. Both clocks agree, so both sides use the same counter.'],
        ['purple', 'HMAC-SHA1 gives 20 bytes. Change the key or the counter and every byte changes.'],
        ['amber', 'The last byte is <b>0x' + B[19] + '</b>; its low 4 bits are ' + OFF + '. So read bytes ' + OFF + ' to ' + (OFF + 3) + '.'],
        ['amber', '0x' + WORD + ' with the top bit cleared = <b>' + comma(NUM) + '</b>.'],
        ['green', comma(NUM) + ' mod 1,000,000 = <b>' + CODE + '</b>. A new code appears every 30 seconds.'],
        ['green', 'The server got the same digits. Most servers also accept one step either side, for clock drift.'],
        ['red', 'Limit: a fake site can ask for the code and use it within 30 seconds. Passkeys close that gap.']
      ];
      if (notes[k]) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    var cells = B.map(function (b, i) { return L.span('c' + i, b, 'idau-cell'); }).join('');
    S.push({
      level: 'core', id: 'totp-mfa', title: 'A Second Factor: TOTP Codes', pillar: 'MFA', file: 'totp.py',
      tag: 'An authenticator app and the server share a secret. Each turns <b>secret + clock</b> into the same six digits, so a stolen password alone is not enough.',
      code: [
        'import hmac, hashlib, struct, time',
        '',
        'def hotp(secret, counter, digits=6):',
        '    msg = struct.pack(">Q", counter)   # 8 bytes',
        '    mac = hmac.new(secret, msg,',
        '                   hashlib.sha1).digest()',
        '    off = mac[-1] & 0x0F    # dynamic truncation',
        '    num = struct.unpack(">I", mac[off:off+4])[0]',
        '    num &= 0x7FFFFFFF',
        '    return str(num % 10**digits).zfill(digits)',
        '',
        'def totp(secret, now=None, step=30):',
        '    counter = int((now or time.time()) // step)',
        '    return hotp(secret, counter)',
        '',
        'key = b"12345678901234567890"  # RFC 4226 test key',
        'print(hotp(key, 1))             # 287082',
        'print(totp(key, now=59))        # counter 1: 287082'
      ].join('\n'),
      html:
        L.I('f0', 20, 12, 'Something you <b>know</b><br><small>password, PIN</small>', { w: 240, h: 50, cls: 'idau-row idau-blk gray' }) +
        L.I('f1', 280, 12, 'Something you <b>have</b><br><small>phone, security key</small>', { w: 240, h: 50, cls: 'idau-row idau-blk gray' }) +
        L.I('f2', 540, 12, 'Something you <b>are</b><br><small>fingerprint, face</small>', { w: 240, h: 50, cls: 'idau-row idau-blk gray' }) +
        L.I('ph', 20, 78, '<div class="hd">Phone app</div><div class="idau-b">secret key 🔑<div class="idau-big" style="margin-top:14px">' + L.span('pc', '') + '</div></div>', { w: 170, h: 150, cls: 'card green' }) +
        L.I('sv', 610, 78, '<div class="hd">Server</div><div class="idau-b">same secret key 🔑<div style="margin-top:14px">' + L.span('sc', '') + '</div></div>', { w: 170, h: 150, cls: 'card gray' }) +
        L.I('p1', 205, 78, '<span>clock ' + NOW + ' s · step ' + STEP + ' s</span><b>counter ' + COUNTER + '</b>', { w: 390, h: 32, cls: 'idau-row blue' }) +
        L.I('p2', 205, 116, '<div class="idau-lbl">HMAC-SHA1(secret, counter): 20 bytes</div><div style="margin-top:4px">' + cells + '</div>', { w: 390, h: 50, cls: 'card purple' }) +
        L.I('p3', 205, 172, '<span>last byte 0x' + B[19] + ' → offset</span><b>' + OFF + '</b>', { w: 390, h: 30, cls: 'idau-row amber' }) +
        L.I('p4', 205, 208, '<span>0x' + WORD + ' &amp; 0x7FFFFFFF</span><b>' + comma(NUM) + '</b>', { w: 390, h: 30, cls: 'idau-row amber' }) +
        L.I('p5', 205, 244, '<span>last 6 digits</span><b>' + CODE + '</b>', { w: 390, h: 30, cls: 'idau-row green' }) +
        L.noteBox('n', 20, 300, 760, 60) +
        L.moral('m', 'TOTP: an HMAC of a shared secret and the clock, cut to six digits'),
      steps: L.steps(draw, [
        [[0], 'A password is <b>something you know</b>. Multi-factor authentication (MFA) adds another kind: <b>something you have</b> or <b>something you are</b>.'],
        [[15], 'At setup, the server and the authenticator app share a <b>secret key</b>, usually through a QR code. It never travels again.'],
        [[11, 12], 'Both sides count <b>30-second steps</b> since 1970. At t = 59 s the counter is 59 // 30 = <b>1</b>.'],
        [[3, 4, 5], 'Each side computes <b>HMAC-SHA1(secret, counter)</b>: 20 bytes that only a holder of the secret can produce.'],
        [[6], 'Dynamic truncation: the last byte’s low 4 bits give an <b>offset</b>, here 11. Take the 4 bytes starting there.'],
        [[7, 8], 'Those 4 bytes, with the top bit cleared, form the number <b>1,094,287,082</b>.'],
        [[9, 16], 'Keep the last six digits: <b>287082</b>. That is the code on the phone, and the standard test value for this key.'],
        [[13, 17], 'The server computes the same code and compares. No code ever travels from the server to the phone.'],
        [[12], 'TOTP stops logins with a stolen password, but a phishing page can still relay a code in real time.'],
        [[2, 11], 'Same secret, same clock, same six digits.']
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'authn-vs-authz': {
      facts: [['Authentication (authn)', 'Proving who a user or service is: password, passkey, token, certificate'],
        ['Authorization (authz)', 'Deciding whether that identity may perform this action on this resource'],
        ['401 Unauthorized', 'No valid credentials: “we do not know who you are” (sent with a WWW-Authenticate header)'],
        ['403 Forbidden', 'Known identity, but not allowed. Retrying with the same login will not help'],
        ['Deny by default', 'If no rule allows an action, refuse it']],
      pitfalls: ['Checking permissions only in the UI (hiding a button) and not on the server.',
        'Authorizing by an id in the URL without checking the record belongs to the user (an IDOR bug).',
        'Caching a “may do X” answer for hours, so role changes do not take effect.'],
      uses: ['API gateways that verify the token, then services that check fine-grained permissions.',
        'Admin screens where support staff can read but not change customer data.'],
      interview: [{ q: 'What is the difference between 401 and 403?', a: '401 means the request is not authenticated (missing or invalid credentials). 403 means the user is known but not allowed to do this. Logging in again fixes a 401, not a 403.' },
        { q: 'Where should authorization checks live?', a: 'On the server, close to the data, on every request. UI checks are only for convenience.' }]
    },
    'password-storage': {
      facts: [['Hash', 'One-way function; same input → same output'],
        ['Salt', 'Random per-user value stored with the hash; defeats precomputed tables and reveals no shared passwords'],
        ['KDF', 'Key-derivation function built to be slow and tunable: Argon2id, scrypt, bcrypt, PBKDF2'],
        ['Pepper', 'An extra secret kept outside the database (for example in a key vault), mixed into every hash'],
        ['Constant-time compare', 'hmac.compare_digest: timing does not depend on where the values differ']],
      pitfalls: ['Using a fast hash (MD5, SHA-1, SHA-256) alone for passwords.',
        'One global salt for every user: equal passwords still collide.',
        'Never raising the cost factor as hardware gets faster: re-hash on the next successful login.',
        'Rules like “change every 30 days” that push users to weak patterns; check new passwords against known-breached lists instead.'],
      uses: ['Login systems re-hash old SHA-1 hashes into Argon2id when each user next signs in.',
        'Breach checks that compare a new password against lists of leaked passwords before accepting it.'],
      interview: [{ q: 'Why is a salt not enough on its own?', a: 'A salt stops precomputed tables and hides shared passwords, but each guess is still cheap with a fast hash. A slow KDF makes every guess expensive.' },
        { q: 'How do you migrate from an old hash to Argon2id?', a: 'Store a version with each hash. On the next successful login, verify with the old method, then re-hash with Argon2id and save it. Optionally wrap old hashes inside the new KDF straight away.' }]
    },
    'sessions-cookies': {
      facts: [['Session id', 'Random, unguessable key (for example 32 bytes from a CSPRNG) that points to server-side state'],
        ['HttpOnly', 'The cookie is not visible to document.cookie, so injected scripts cannot read it'],
        ['Secure', 'Sent only over HTTPS'],
        ['SameSite', 'Lax (common default) or Strict: limits sending the cookie on cross-site requests'],
        ['Idle vs absolute timeout', 'End after inactivity (e.g. 30 min) and after a maximum age (e.g. 12 h) regardless']],
      pitfalls: ['Keeping the same session id after login (session fixation): always issue a new id when privilege changes.',
        'Logout that only deletes the cookie while the server session stays valid.',
        'Session ids in URLs, where they leak through logs, history and the Referer header.'],
      uses: ['Classic server-rendered web apps and backend-for-frontend (BFF) setups.',
        'Banking sites with short idle timeouts and re-authentication before payments.'],
      interview: [{ q: 'What is session fixation and how do you stop it?', a: 'An attacker plants a known session id in the victim’s browser, then waits for the victim to log in with it. Regenerate the session id at login (and on privilege changes).' },
        { q: 'Sessions or JWTs for a web app?', a: 'Server sessions are simple to revoke and keep data server-side; they suit most web apps. Self-contained tokens help across many services but are harder to revoke. Many teams use sessions in the browser and tokens between services.' }]
    },
    'totp-mfa': {
      facts: [['HOTP (RFC 4226)', 'HMAC-based one-time password from a secret and a counter'],
        ['TOTP (RFC 6238)', 'HOTP where the counter is time steps (usually 30 s) since 1970'],
        ['Factors', 'Know (password), have (device), are (biometric); MFA uses two different kinds'],
        ['Drift window', 'Servers often accept ±1 step; they should also refuse reusing a code that was already accepted'],
        ['Recovery codes', 'One-time backup codes, stored hashed like passwords']],
      pitfalls: ['SMS codes as the only second factor: open to SIM swap and interception, so weaker than an app or a passkey.',
        'Not rate-limiting code attempts: six digits are only 1,000,000 options.',
        'Storing TOTP secrets in plain text; encrypt them, because they cannot be hashed (the server needs them).'],
      uses: ['Admin consoles, VPNs and developer platforms that require an authenticator app.',
        'Step-up checks before sensitive actions such as changing a payout account.'],
      interview: [{ q: 'Why can TOTP secrets not be hashed like passwords?', a: 'The server must compute HMAC(secret, counter) itself, so it needs the secret in usable form. Encrypt it at rest instead and limit access.' },
        { q: 'Is TOTP phishing-resistant?', a: 'No. A fake site can ask for the code and replay it within its short life. Passkeys and security keys are phishing-resistant because they bind to the site’s origin.' }]
    }
  });
})();
