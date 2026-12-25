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
      if (k === 3) { L.send(a, 'r0', 'g1', 'tok-zzz', 'bad'); L.note(a, 'n', 'red', '<b>tok-zzz</b> に一致するユーザーはいないので、ゲート 1 で止まります。ゲート 2 は実行されません。'); }
      if (k === 4) { L.send(a, 'r1', 'g2', 'ben', 'bad'); L.note(a, 'n', 'amber', 'Ben は既知です（<b>認証は合格</b>）が、DELETE のルールは admin だけです（<b>認可は不合格</b>）。'); }
      if (k === 5) { L.send(a, 'r2', 'res', 'aki', 'ok'); L.note(a, 'n', 'green', 'Aki は両方のゲートを通ります。ここで初めてコードがデータに触れます。'); }
      if (k === 6) L.note(a, 'n', 'blue', 'ログインで身元を証明するのは<b>1 回</b>。権限の確認は<b>毎回</b>のリクエストで行います。');
      if (k === 7) { L.send(a, 'r2', 'g2', 'aki', 'bad'); L.note(a, 'n', 'amber', 'Aki のロールは viewer になりました。次の DELETE は、再ログインなしで <b>403</b> になります。'); }
    };

    S.push({
      level: 'core', id: 'authn-vs-authz', title: '認証と認可', pillar: '基本', file: 'gate.py',
      tag: 'リクエストは 2 つのゲートを通ります: <b>認証</b>（あなたは誰？）と<b>認可</b>（それをしてよい？）。失敗したときのコードも違います。',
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
        L.card('u', 20, 14, 250, 112, 'ユーザーとロール',
          kv('tok-aki', 'aki · ' + L.span('ra', 'admin', 'idau-st')) + kv('tok-ben', 'ben · viewer'), 'blue') +
        L.card('rl', 290, 14, 330, 112, 'ルール', kv(ACT[0], 'admin, viewer') + kv(ACT[1], 'admin'), 'purple') +
        L.I('res', 650, 150, '<div class="hd">データ</div><div class="idau-b">/reports<br><small>月次売上</small></div>', { w: 130, h: 180, cls: 'card green idau-gate' }) +
        REQ.map(function (r, i) {
          return L.I('r' + i, 20, 160 + i * 62, '<span>' + r[0] + '<br><small>' + ACT[r[1]] + '</small></span>' + L.span('r' + i + 's', '–', 'idau-st'), { w: 250, h: 52, cls: 'idau-row' });
        }).join('') +
        L.I('g1', 290, 150, '<div class="hd">ゲート 1</div><div class="idau-b"><b>認証</b><br>あなたは誰？</div>', { w: 150, h: 180, cls: 'card blue idau-gate' }) +
        L.I('g2', 470, 150, '<div class="hd">ゲート 2</div><div class="idau-b"><b>認可</b><br>それをしてよい？</div>', { w: 150, h: 180, cls: 'card purple idau-gate' }) +
        L.noteBox('n', 20, 346, 760, 44) +
        L.moral('m', '認証はあなたが誰かを証明し、認可はあなたに何ができるかを決める'),
      steps: L.steps(draw, [
        [[1, 2, 3, 4], 'API へのリクエストには<b>2 つの別々の問い</b>があります。PaperKite はトークン 2 つ、ロール 2 つ、小さなルール表を持っています。'],
        [[7], '<b>認証</b>（authn）は<b>あなたは誰？</b>と問います。パスワード、セッション、トークンといったクレデンシャルを、既知のユーザーに変えます。'],
        [[10], '<b>認可</b>（authz）は<b>それをしてよい？</b>と問います。認証のあとに実行され、操作をユーザーのロールと照らし合わせます。'],
        [[8, 9, 14], '不明なトークンは最初のゲートで失敗します: <b>401 Unauthorized</b>。名前とは違い、401 は「認証されていない」という意味です。'],
        [[10, 11, 15], 'Ben は既知ですが、viewer は削除できません: <b>403 Forbidden</b>。認証済みだが許可されていない、です。'],
        [[12, 16], 'Aki は admin なので、両方のゲートを通ってデータに届きます: <b>200 OK</b>。'],
        [[7, 10], 'コードでも 2 つを分けておきます。ログインは<b>1 回</b>、認可は<b>毎回</b>のリクエストで行います。'],
        [[2, 10, 11], 'Aki のロールを viewer に変えると、次の DELETE はすぐ <b>403</b> になります。認可は<b>現在の</b>ルールを読むからです。'],
        [[6], 'ゲート 2 つ、問い 2 つ、失敗コードも 2 種類。']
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
      L.text(a, 'ak', k === 4 ? '3decd4ab19dee100 → 表に<span class="idau-no">一致なし</span>' :
        '3decd4ab19dee100 → <span class="idau-no">sakura2026</span>');
      L.bar(a, 'b1', k >= 5 ? 1 : 0);
      L.bar(a, 'b2', k >= 6 ? 1 / 600 : 0);
      L.text(a, 't2', k >= 6 ? '≈ ' + T_SLOW_H.toFixed(1) + ' 時間（1 人あたり）' : '…');
      var notes = [
        ['red', '平文: 表を読んだ人（攻撃者、バックアップ、ログ）がすべてのパスワードを手に入れます。'],
        ['blue', 'ハッシュは<b>一方向</b>です。ログイン時は入力をハッシュ化し、2 つのハッシュを比べます。'],
        ['red', 'Aki と Chie は<b>同じ</b>ハッシュになるので、漏えいすると同じパスワードだと分かってしまいます。'],
        ['red', '事前計算した表を使えば、ソルトなしの高速ハッシュは 1 回の検索でパスワードに戻ります。'],
        ['green', 'ユーザーごとにランダムなソルトを使えば、同じパスワードでも<b>違う</b>ハッシュになり、古い表は当たりません。'],
        ['amber', '例の攻撃環境: 毎秒 ' + comma(FAST) + ' 回の高速ハッシュなら、10 億語のリストを試すのにかかる時間は <b>' + T_FAST + ' s</b>.'],
        ['green', comma(ITER) + ' 回の反復を推測ごとに行うと: 毎秒およそ ' + comma(Math.round(SLOW)) + ' 回の推測なので、ユーザー 1 人あたり <b>' + T_SLOW_H.toFixed(1) + ' 時間</b>。'],
        ['blue', '同じソルト、同じ反復回数なら同じ結果。<b>compare_digest</b> は最初と最後のどちらのバイトが違っても同じ時間で終わります。']
      ];
      if (k <= 7) L.note(a, 'n', notes[k][0], notes[k][1]);
      if (k === 3) L.flash(a, 'atk');
    };

    var head = '<span style="width:56px">ユーザー</span><span style="width:110px">パスワード</span><span style="width:52px">ソルト</span><span style="width:200px">保存したハッシュ</span>';
    S.push({
      level: 'core', id: 'password-storage', title: 'パスワードを安全に保存する', pillar: 'クレデンシャル', file: 'passwords.py',
      tag: 'パスワードは保存しません。<b>ソルト付きの、わざと遅いハッシュ</b>を保存すれば、盗まれた表を解くのは 1 人ずつの高くつく作業になります。',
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
        L.I('atk', 520, 14, '<div class="hd">攻撃者の検索表</div><div class="idau-b"><small>よくあるパスワードのハッシュ</small>' +
          kv('password1', '…') + kv('sakura2026', '3decd4ab…') + '<div style="margin-top:8px">' + L.span('ak', '') + '</div></div>', { w: 260, h: 172, cls: 'card red' }) +
        L.I('spd', 20, 196, '<div class="hd">10 億個のパスワードを推測</div>' +
          '<div class="idau-b">高速な SHA-256 · <b>' + T_FAST + ' s</b></div><div class="idau-bar red"><i id="idau-pw-b1"></i></div>' +
          '<div class="idau-b" style="margin-top:8px">PBKDF2, ' + comma(ITER) + ' 回の反復 · <b>' + L.span('t2', '…') + '</b></div><div class="idau-bar green"><i id="idau-pw-b2"></i></div>' +
          '<div class="idau-b"><small>遅い = 毎秒の推測が 600,000 分の 1</small></div>', { w: 480, h: 140, cls: 'card amber' }) +
        L.I('lg', 520, 196, '<div class="hd">ログイン時の確認</div><div class="idau-b">入力: sakura2026<br>pbkdf2(入力, salt 9f2c)<br>= f4413e2e94d17543…<br>compare_digest → <span class="idau-ok">一致</span></div>', { w: 260, h: 140, cls: 'card blue' }) +
        L.noteBox('n', 20, 346, 760, 44) +
        L.moral('m', '保存するのはソルト付きの遅いハッシュだけ。パスワードそのものは決して保存しない'),
      steps: L.steps(draw, [
        [[2, 3], '最悪の設計はパスワードを<b>平文</b>で保存することです。一度の漏えいで全員のパスワードがさらされ、しかも人は他のサイトでも使い回します。'],
        [[4, 5, 6], '<b>ハッシュ</b>は一方向の関数です。計算は簡単で、元に戻すのは事実上不可能です。代わりにハッシュを保存します。'],
        [[5, 6], 'でも単純なハッシュは<b>決定的</b>です。Aki と Chie は同じパスワードを選んだのでハッシュが一致し、漏えいでそれが分かります。'],
        [[5], 'さらに、攻撃者はよくあるパスワードのハッシュの<b>事前計算表</b>を持っています。1 回の検索でパスワードが戻ります。'],
        [[7, 8], '<b>ソルト</b>を加えます。各ハッシュの隣に保存するランダム値です。これで同じパスワードでもユーザーごとに違うハッシュになります。'],
        [[10, 11, 12, 13], 'ソルトが防ぐのは近道で、推測そのものではありません。SHA-256 は<b>高速</b>に作られていて、速さこそ攻撃者が望むものです。'],
        [[12, 13], 'だから<b>遅い鍵導出関数</b>を使います: Argon2id、scrypt、bcrypt、PBKDF2。600,000 回の反復なら、推測 1 回に 600,000 回分のハッシュがかかります。'],
        [[16, 17, 18, 19], 'ログイン時は保存したソルトで計算し直し、<b>一定時間</b>で比較します。応答時間から何も漏れません。'],
        [[10, 16], 'ソルト付きで遅い: 盗まれた表は、1 人ごとに長く高くつく作業になります。']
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
      L.text(a, 'jar', k >= 3 && k < 7 ? 'sid=' + SID : k === 7 ? '<s>sid=' + SID + '</s>' : '<small>（空）</small>');
      L.text(a, 'row', k >= 2 && k < 6 ? kv(SID, 'aki · 最終アクセス ' + (k >= 4 ? LAST : LOGIN)) :
        k === 6 ? kv(SID, '<span class="idau-no">期限切れ</span>') : k === 7 ? '<small>（セッションなし）</small>' : '<small>（セッションなし）</small>');
      L.text(a, 'clk', k === 6 ? '現在 ' + BACK + ' · アイドル ' + IDLE + ' 分' : k >= 4 ? '現在 ' + LAST : k >= 1 ? '現在 ' + LOGIN : '');
      L.text(a, 'who', k === 4 ? 'これは <b>aki</b> です' : k === 6 ? '<span class="idau-no">401: 再ログイン</span>' : k === 7 ? '<span class="idau-no">不明な sid → 401</span>' : k === 1 ? '新しい sid: ランダム 32 バイト' : '');
      L.tone(a, 'st', k === 6 || k === 7 ? 'red' : 'purple');
      if (k === 1) L.send(a, 'br', 'sv', 'POST /login', '');
      if (k === 3) L.send(a, 'sv', 'br', 'Set-Cookie', 'ok');
      if (k === 4) L.send(a, 'br', 'sv', 'Cookie: sid', '');
      if (k === 6 || k === 7) L.send(a, 'br', 'sv', 'Cookie: sid', 'bad');
      var notes = [
        ['gray', 'HTTP はステートレスです。同じタブからの 2 つのリクエストも、サーバーには無関係に見えます。'],
        ['blue', 'ID は安全な乱数源（<b>secrets</b>）から作ります。カウンターやユーザー名からは作りません。'],
        ['purple', 'ストアは ID → ユーザーを対応付けます。ID はただのポインターで、データは持ちません。'],
        ['green', 'これでブラウザが鍵を持ちました。このサイトには自動的に送り返します。'],
        ['green', 'どのリクエストにも Cookie が付き、サーバーは毎回ストアを確認します。'],
        null,
        ['red', '無操作が ' + IDLE + ' 分で、上限の ' + TTL_MIN + '分を超えました: セッションは消えています。'],
        ['red', 'サーバーがセッションを削除しました。コピーした Cookie はもう何も指していません。']
      ];
      if (notes[k]) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    S.push({
      level: 'core', id: 'sessions-cookies', title: 'セッションと Cookie', pillar: 'セッション', file: 'session.py',
      tag: 'ログイン後、サーバーは<b>セッション</b>を持ち、ブラウザにはランダムな ID だけを<b>Cookie</b>で渡します。安全さは Cookie のフラグで決まります。',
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
        L.I('br', 20, 40, '<div class="hd">ブラウザ</div><div class="idau-b">Aki のノート PC<div class="idau-lbl" style="margin-top:12px">Cookie 保管庫</div>' +
          '<div class="idau-tok" style="margin-top:4px">' + L.span('jar', '') + '</div></div>', { w: 230, h: 200, cls: 'card blue' }) +
        L.I('sv', 300, 40, '<div class="hd">サーバー</div><div class="idau-b">' + L.span('clk', '') + '<div style="margin-top:12px">' + L.span('who', '') + '</div></div>', { w: 200, h: 200, cls: 'card gray' }) +
        L.I('st', 550, 40, '<div class="hd">セッションストア</div><div class="idau-b">' + L.span('row', '') + '</div>', { w: 230, h: 200, cls: 'card purple' }) +
        L.I('fl', 20, 262, '<div class="hd">Cookie のフラグ</div><div class="idau-b">' +
          '<b>HttpOnly</b>: ページの JavaScript から読めないので、注入されたスクリプトに盗まれません。<br>' +
          '<b>Secure</b>: HTTPS でのみ送信。<b>SameSite=Lax</b>: ほとんどのクロスサイトのリクエストでは送られず、CSRF 対策になります。</div>', { w: 760, h: 120, cls: 'card amber' }) +
        L.noteBox('n', 20, 262, 760, 60) +
        L.moral('m', 'セッションとは Cookie に入ったランダムな鍵で、サーバーが管理する状態を指すもの'),
      steps: L.steps(draw, [
        [[0], 'HTTP は<b>ステートレス</b>で、リクエストは 1 つずつ届きます。ログイン後、次のリクエストもまだ Aki だと、サーバーはどうやって知るのでしょう？'],
        [[5, 6], 'ログイン時、サーバーは<b>セッション ID</b>を作ります。誰にも推測できない長いランダム値（ここではランダム 32 バイト）です。'],
        [[7, 8], 'セッションが<b>誰の</b>ものかは、サーバー側のストアに記録します。ID 自体には情報がありません。'],
        [[9, 10], 'サーバーは <b>Set-Cookie</b> ヘッダーで ID を返し、ブラウザはそれを Cookie 保管庫に入れます。'],
        [[12, 13, 16, 17], '以後のリクエストでは、ブラウザが自動で Cookie を送ります。サーバーが ID を調べると、Aki です。'],
        [[9, 10], 'Cookie の<b>フラグ</b>は ID と同じくらい大事です。HttpOnly、Secure、SameSite はそれぞれ別の攻撃を防ぎます。'],
        [[3, 14, 15], 'セッションには期限があります。Aki は 09:05 に離れて 09:50 に戻りました。無操作 45 分で上限の 30 分を超えたので、再ログインします。'],
        [[19, 20], 'ログアウトでは Cookie だけでなく<b>サーバー側のセッションを削除</b>します。そうすればコピーされた Cookie も役に立ちません。'],
        [[2, 6], 'ランダムな ID、安全なフラグ、サーバー側の状態、本当のログアウト。']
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
      L.text(a, 'sc', k >= 7 ? CODE.substr(0, 3) + ' ' + CODE.substr(3) + ' <span class="idau-ok">一致</span>' : '…');
      L.tone(a, 'sv', k >= 7 ? 'green' : 'gray');
      var notes = [null,
        ['blue', '両者は同じ秘密鍵を持っています。設定時に一度だけ QR コードで共有したものです。'],
        ['blue', 'カウンター = floor(' + NOW + ' / ' + STEP + ') = <b>' + COUNTER + '</b>。両者の時計が合っているので、同じカウンターを使います。'],
        ['purple', 'HMAC-SHA1 は 20 バイトを出します。鍵かカウンターが変われば、すべてのバイトが変わります。'],
        ['amber', '最後のバイトは <b>0x' + B[19] + '</b>。下位 4 ビットは ' + OFF + '。読むのはバイト ' + OFF + ' 〜 ' + (OFF + 3) + '.'],
        ['amber', '0x' + WORD + ' の最上位ビットを消すと <b>' + comma(NUM) + '</b>.'],
        ['green', comma(NUM) + ' mod 1,000,000 = <b>' + CODE + '</b>。30 秒ごとに新しいコードが出ます。'],
        ['green', 'サーバーも同じ数字になりました。多くのサーバーは時計のずれに備え、前後 1 ステップも受け付けます。'],
        ['red', '限界: 偽サイトがコードを聞き出し、30 秒以内に使うことはできます。パスキーがその穴をふさぎます。']
      ];
      if (notes[k]) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    var cells = B.map(function (b, i) { return L.span('c' + i, b, 'idau-cell'); }).join('');
    S.push({
      level: 'core', id: 'totp-mfa', title: '2 つ目の要素: TOTP コード', pillar: 'MFA', file: 'totp.py',
      tag: '認証アプリとサーバーは秘密を共有します。どちらも<b>秘密 + 時計</b>から同じ 6 桁を作るので、盗んだパスワードだけでは足りません。',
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
        L.I('f0', 20, 12, '<b>知っている</b>もの<br><small>パスワード、PIN</small>', { w: 240, h: 50, cls: 'idau-row idau-blk gray' }) +
        L.I('f1', 280, 12, '<b>持っている</b>もの<br><small>スマホ、セキュリティキー</small>', { w: 240, h: 50, cls: 'idau-row idau-blk gray' }) +
        L.I('f2', 540, 12, '<b>本人自身</b>の特徴<br><small>指紋、顔</small>', { w: 240, h: 50, cls: 'idau-row idau-blk gray' }) +
        L.I('ph', 20, 78, '<div class="hd">スマホのアプリ</div><div class="idau-b">秘密鍵 🔑<div class="idau-big" style="margin-top:14px">' + L.span('pc', '') + '</div></div>', { w: 170, h: 150, cls: 'card green' }) +
        L.I('sv', 610, 78, '<div class="hd">サーバー</div><div class="idau-b">同じ秘密鍵 🔑<div style="margin-top:14px">' + L.span('sc', '') + '</div></div>', { w: 170, h: 150, cls: 'card gray' }) +
        L.I('p1', 205, 78, '<span>時刻 ' + NOW + ' 秒 · ステップ ' + STEP + ' 秒</span><b>カウンター ' + COUNTER + '</b>', { w: 390, h: 32, cls: 'idau-row blue' }) +
        L.I('p2', 205, 116, '<div class="idau-lbl">HMAC-SHA1(秘密, カウンター): 20 バイト</div><div style="margin-top:4px">' + cells + '</div>', { w: 390, h: 50, cls: 'card purple' }) +
        L.I('p3', 205, 172, '<span>最後のバイト 0x' + B[19] + ' → オフセット</span><b>' + OFF + '</b>', { w: 390, h: 30, cls: 'idau-row amber' }) +
        L.I('p4', 205, 208, '<span>0x' + WORD + ' &amp; 0x7FFFFFFF</span><b>' + comma(NUM) + '</b>', { w: 390, h: 30, cls: 'idau-row amber' }) +
        L.I('p5', 205, 244, '<span>下 6 桁</span><b>' + CODE + '</b>', { w: 390, h: 30, cls: 'idau-row green' }) +
        L.noteBox('n', 20, 300, 760, 60) +
        L.moral('m', 'TOTP: 共有の秘密と時計の HMAC を 6 桁に切ったもの'),
      steps: L.steps(draw, [
        [[0], 'パスワードは<b>知っているもの</b>です。多要素認証（MFA）は別の種類を加えます: <b>持っているもの</b>か<b>本人自身の特徴</b>です。'],
        [[15], '設定時、サーバーと認証アプリは<b>秘密鍵</b>を共有します。たいてい QR コード経由で、その後は二度と送りません。'],
        [[11, 12], '両者は 1970 年からの <b>30 秒ステップ</b>を数えます。t = 59 秒ならカウンターは 59 // 30 = <b>1</b> です。'],
        [[3, 4, 5], '両者が <b>HMAC-SHA1(秘密, カウンター)</b> を計算します。秘密を持つ人だけが作れる 20 バイトです。'],
        [[6], '動的切り捨て: 最後のバイトの下位 4 ビットが<b>オフセット</b>（ここでは 11）になります。そこから 4 バイトを取ります。'],
        [[7, 8], 'その 4 バイトの最上位ビットを消すと、数値 <b>1,094,287,082</b> になります。'],
        [[9, 16], '下 6 桁を残します: <b>287082</b>。これがスマホに出るコードで、この鍵の標準テスト値です。'],
        [[13, 17], 'サーバーも同じコードを計算して比べます。サーバーからスマホへコードが送られることはありません。'],
        [[12], 'TOTP は盗まれたパスワードでのログインを防ぎますが、フィッシングページはコードをリアルタイムで中継できてしまいます。'],
        [[2, 11], '同じ秘密、同じ時計、同じ 6 桁。']
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'authn-vs-authz': {
      facts: [['認証（authn）', 'ユーザーやサービスが誰かを証明すること: パスワード、パスキー、トークン、証明書'],
        ['認可（authz）', 'その ID がこのリソースにこの操作をしてよいか判断すること'],
        ['401 Unauthorized', '有効なクレデンシャルがない: 「あなたが誰か分からない」（WWW-Authenticate ヘッダー付きで返す）'],
        ['403 Forbidden', '身元は分かっているが許可されていない。同じログインで再試行しても変わらない'],
        ['既定は拒否', '操作を許可するルールがなければ拒否する']],
      pitfalls: ['権限を UI でだけ確認し（ボタンを隠す）、サーバーで確認しない。',
        'URL の ID で認可し、そのレコードがユーザーのものか確認しない（IDOR バグ）。',
        '「X してよい」という答えを何時間もキャッシュし、ロールの変更が反映されない。'],
      uses: ['トークンを検証する API ゲートウェイと、その後ろで細かい権限を確認するサービス。',
        'サポート担当が顧客データを閲覧はできるが変更はできない管理画面。'],
      interview: [{ q: '401 と 403 の違いは何ですか？', a: '401 はリクエストが認証されていない（クレデンシャルがない、または無効）ことです。403 はユーザーは分かっているが、その操作は許可されていないことです。再ログインで直るのは 401 で、403 ではありません。' },
        { q: '認可の確認はどこに置くべきですか？', a: 'サーバー上、データの近くで、毎回のリクエストごとに。UI での確認は便利さのためだけです。' }]
    },
    'password-storage': {
      facts: [['ハッシュ', '一方向の関数。同じ入力 → 同じ出力'],
        ['ソルト', 'ユーザーごとのランダム値をハッシュと一緒に保存。事前計算表を無効にし、同じパスワードを見抜かせない'],
        ['KDF', '遅く、調整できるように作られた鍵導出関数: Argon2id、scrypt、bcrypt、PBKDF2'],
        ['ペッパー', 'DB の外（たとえば鍵保管庫）に置く追加の秘密で、すべてのハッシュに混ぜる'],
        ['一定時間の比較', 'hmac.compare_digest: どこで値が違うかによって時間が変わらない']],
      pitfalls: ['パスワードに高速ハッシュ（MD5、SHA-1、SHA-256）だけを使う。',
        '全ユーザー共通の 1 つのソルト: 同じパスワードはやはり同じハッシュになる。',
        'ハードウェアが速くなってもコストを上げない: 次にログインに成功したとき再ハッシュする。',
        '「30 日ごとに変更」のようなルールは弱いパターンを招く。代わりに新しいパスワードを既知の漏えいリストと照合する。'],
      uses: ['ログインの仕組みが、各ユーザーの次のサインイン時に古い SHA-1 ハッシュを Argon2id で再ハッシュする。',
        '新しいパスワードを受け付ける前に、漏えいしたパスワードのリストと照合する。'],
      interview: [{ q: 'ソルトだけでは足りないのはなぜですか？', a: 'ソルトは事前計算表を防ぎ、同じパスワードを隠しますが、高速ハッシュなら推測 1 回は安いままです。遅い KDF なら推測のたびに高くつきます。' },
        { q: '古いハッシュから Argon2id へどう移行しますか？', a: '各ハッシュにバージョンを保存します。次にログインに成功したら古い方式で検証し、Argon2id で再ハッシュして保存します。古いハッシュをすぐ新しい KDF で包む方法もあります。' }]
    },
    'sessions-cookies': {
      facts: [['セッション ID', 'サーバー側の状態を指す、推測できないランダムな鍵（たとえば CSPRNG からの 32 バイト）'],
        ['HttpOnly', 'Cookie は document.cookie から見えないので、注入されたスクリプトは読めない'],
        ['Secure', 'HTTPS でのみ送信'],
        ['SameSite', 'Lax（よくある既定値）または Strict: クロスサイトのリクエストで Cookie を送るのを制限する'],
        ['無操作タイムアウトと絶対タイムアウト', '無操作のあと（例: 30 分）と、最大期間のあと（例: 12 時間）にはどちらにせよ終了する']],
      pitfalls: ['ログイン後も同じセッション ID を使い続ける（セッション固定）: 権限が変わるときは必ず新しい ID を発行する。',
        'Cookie だけを消し、サーバーのセッションは有効なまま残すログアウト。',
        'URL に入れたセッション ID は、ログ、履歴、Referer ヘッダーから漏れる。'],
      uses: ['従来のサーバーレンダリング Web アプリや BFF（backend-for-frontend）構成。',
        '無操作タイムアウトが短く、支払いの前に再認証を求める銀行サイト。'],
      interview: [{ q: 'セッション固定とは何で、どう防ぎますか？', a: '攻撃者が既知のセッション ID を被害者のブラウザに仕込み、被害者がそれでログインするのを待つ攻撃です。ログイン時（と権限変更時）にセッション ID を作り直して防ぎます。' },
        { q: 'Web アプリにはセッションと JWT のどちらを使いますか？', a: 'サーバーセッションは失効が簡単でデータもサーバーに置けるので、多くの Web アプリに向いています。自己完結型トークンは多くのサービスをまたぐときに便利ですが、失効が難しくなります。ブラウザではセッション、サービス間ではトークンを使うチームも多いです。' }]
    },
    'totp-mfa': {
      facts: [['HOTP (RFC 4226)', '秘密とカウンターから作る HMAC ベースのワンタイムパスワード'],
        ['TOTP (RFC 6238)', 'カウンターを 1970 年からの時間ステップ（通常 30 秒）にした HOTP'],
        ['要素', '知っている（パスワード）、持っている（端末）、本人の特徴（生体）。MFA は 2 つの違う種類を使う'],
        ['ずれの許容幅', 'サーバーは ±1 ステップを受け付けることが多い。すでに受け付けたコードの再利用は拒否すべき'],
        ['リカバリーコード', '1 回限りの予備コード。パスワードと同じくハッシュ化して保存する']],
      pitfalls: ['2 つ目の要素が SMS コードだけ: SIM スワップや傍受に弱く、アプリやパスキーより弱い。',
        'コードの試行回数を制限しない: 6 桁は 1,000,000 通りしかない。',
        'TOTP の秘密を平文で保存する。サーバーが必要とするのでハッシュ化できず、暗号化する。'],
      uses: ['認証アプリを必須にする管理コンソール、VPN、開発者プラットフォーム。',
        '振込先口座の変更など、重要な操作の前の追加認証（ステップアップ）。'],
      interview: [{ q: 'TOTP の秘密をパスワードのようにハッシュ化できないのはなぜですか？', a: 'サーバーは HMAC(秘密, カウンター) を自分で計算するので、使える形の秘密が必要です。代わりに保存時に暗号化し、アクセスを限定します。' },
        { q: 'TOTP はフィッシングに強いですか？', a: 'いいえ。偽サイトはコードを聞き出し、短い有効期間のうちに使えます。パスキーやセキュリティキーはサイトのオリジンに結び付くので、フィッシングに強いです。' }]
    }
  });
})();
