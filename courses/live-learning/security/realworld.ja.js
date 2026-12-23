/* Cybersecurity track — real-world lessons (level 'pro'): an incident at a fictional company,
 * threat modelling, a secure code review and vulnerability triage. Defensive framing only.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`, looked up from the
 * code text (find) so they stay in range. Every value on stage is computed from the fixed data
 * below, with checks that throw if it drifts. Every step sets its own end state (a.later runs
 * at once while fast-forwarding), so deep links land on the same picture as playback.
 * Every id and class is prefixed dsc-p-. CSS lives in realworld.css. */
(function () {
  'use strict';
  var P = 'dsc-p-';
  var TONES = 'gray blue green red amber purple';
  var X = function (s) { return String(s).trim().split(/\s+/).map(function (t) { return P + t; }).join(' '); };
  var I = function (id, x, y, html, o) { return LL.item(P + id, x, y, html, o); };
  var svg = LL.svg;
  var wire = function (id, d, o) { return LL.wire(P + id, d, o); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var kv = function (id, k, v) { return '<div class="' + P + 'kv" id="' + P + id + '"><i>' + k + '</i><b id="' + P + id + 'v">' + v + '</b></div>'; };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b>' + title + '</b><small id="' + P + id + 's">' + sub + '</small>', { w: w, h: h, cls: P + 'box ' + (cls || 'gray') + ' hidden' });
  };
  /* wrap the player API so every id gets the prefix */
  var W = function (a) {
    var m = function (f) { return function (ids) { var r = [].slice.call(arguments); r[0] = X(ids); return a[f].apply(a, r); }; };
    var at = function (t) { return typeof t === 'string' ? X(t) : t; };
    return {
      show: m('show'), hide: m('hide'), add: m('add'), rm: m('rm'), css: m('css'), move: m('move'),
      text: m('text'), set: m('set'), draw: m('draw'), flash: m('flash'),
      later: function (ms, fn) { a.later(ms, fn); },
      send: function (f, t, label, cls) { a.send(at(f), at(t), label, cls); },
      tone: function (ids, t) { a.rm(X(ids), TONES); if (t) a.add(X(ids), t); }
    };
  };
  var step = function (line, say, fn, wait) { return { line: line, say: say, run: function (a) { fn(W(a)); }, wait: wait || 2800 }; };
  var finder = function (code) {
    var lines = code.split('\n');
    lines.forEach(function (l, k) { if (l.length > 44) throw new Error('security realworld: code line ' + k + ' too long'); });
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) { if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; } }
        if (hit < 0) throw new Error('security realworld: no code line has ' + arguments[k]);
        out.push(hit);
      }
      return out;
    };
  };
  var check = function (ok, what) { if (!ok) throw new Error('security realworld: ' + what); };
  var num = function (n) { return n.toLocaleString('en-US'); };

  var S = [];

  /* ======================= 1. Incident response: a leaked key ======================= */
  var hm = function (m) { return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  var BC_TRUSTED = ['10.0.4.7'];
  /* t = minutes after midnight; kind: api | push | alert | revoke */
  var BC = [
    { t: 90, kind: 'api', ip: '10.0.4.7', rows: 120, ev: '夜間売上レポート' },
    { t: 130, kind: 'push', ip: '', rows: 0, ev: 'config.yaml pushed to a public repo' },
    { t: 175, kind: 'api', ip: '203.0.113.50', rows: 2000, ev: 'GET /orders' },
    { t: 260, kind: 'api', ip: '203.0.113.50', rows: 3000, ev: 'GET /orders' },
    { t: 425, kind: 'api', ip: '203.0.113.50', rows: 3500, ev: 'GET /orders' },
    { t: 580, kind: 'alert', ip: '', rows: 0, ev: 'alert: orders read 5× faster than usual' },
    { t: 605, kind: 'revoke', ip: '', rows: 0, ev: '鍵 svc-reports を失効' },
    { t: 607, kind: 'api', ip: '203.0.113.50', rows: 0, ev: 'GET /orders', code: 401 }
  ];
  var bcFind = function (kind) { for (var k = 0; k < BC.length; k++) if (BC[k].kind === kind) return BC[k]; return null; };
  var bcBad = function (e) { return e.kind === 'api' && BC_TRUSTED.indexOf(e.ip) < 0; };
  var BC_HITS = BC.filter(bcBad);
  var BC_FIRST = Math.min.apply(null, BC_HITS.map(function (e) { return e.t; }));
  var BC_ALERT = bcFind('alert').t, BC_REVOKE = bcFind('revoke').t, BC_LEAK = bcFind('push').t;
  var BC_DWELL = BC_ALERT - BC_FIRST;
  var BC_ROWS = BC_HITS.reduce(function (s, e) { return s + e.rows; }, 0);
  var BC_CONTAIN = BC_REVOKE - BC_ALERT;
  var BC_ABUSE = BC_FIRST - BC_LEAK;
  /* display labels are whole strings, checked against the data */
  var BC_L = { first: '02:55', alert: '09:40', dwell: '6 時間 45 分', rows: '8,500', contain: '25 分', revoke: '10:05', leak: '02:10', abuse: '45 分' };
  check(hm(BC_FIRST) === BC_L.first && hm(BC_ALERT) === BC_L.alert && BC_DWELL === 6 * 60 + 45 && num(BC_ROWS) === BC_L.rows &&
    BC_CONTAIN === 25 && hm(BC_REVOKE) === BC_L.revoke && hm(BC_LEAK) === BC_L.leak && BC_ABUSE === 45 && BC_HITS.length === 4, 'breach data');
  var BC_TONE = BC.map(function (e) {
    if (e.code) return 'green';
    if (e.kind === 'api') return bcBad(e) ? 'red' : 'green';
    return e.kind === 'push' ? 'amber' : e.kind === 'alert' ? 'blue' : 'green';
  });
  var BC_PH = ['検知', '範囲', '封じ込め', '根絶 + 復旧', '教訓'];
  var bcRowY = function (k) { return 92 + k * 34; };
  var bcCode = [
    '# incident IR-31 · Kestrel Books',
    'LOG = load("orders_api.log")  # 8 lines',
    'TRUSTED = {"10.0.4.7"}  # report server',
    '',
    'def bad(e):',
    '    return (e.kind == "api"',
    '            and e.ip not in TRUSTED)',
    '',
    'alert = find(LOG, "alert").t   # 09:40',
    'hits = [e for e in LOG if bad(e)]',
    'first = min(e.t for e in hits) # 02:55',
    'dwell = alert - first          # 6h45m',
    'rows = sum(e.rows for e in hits) # 8500',
    '',
    '# contain, then find the cause',
    'revoke_key("svc-reports")      # 10:05',
    'leak = find(LOG, "push").t     # 02:10',
    '',
    'purge_from_history("config.yaml")',
    'rotate_key("svc-reports",',
    '           allow_ips=TRUSTED)',
    'postmortem(first, dwell, rows, leak)'
  ].join('\n');
  var bcL = finder(bcCode);
  var bcPhase = function (b, k) {
    range(BC_PH.length).forEach(function (j) { b.tone('bc-p' + j, j < k ? 'green' : j === k ? 'blue' : 'gray'); b.rm('bc-p' + j, 'glow'); });
    b.add('bc-p' + k, 'glow'); b.show(range(BC_PH.length).map(function (j) { return 'bc-p' + j; }).join(' '));
  };
  var bcRows = function (b, ks) { ks.forEach(function (k) { b.show('bc-r' + k); b.tone('bc-r' + k, BC_TONE[k]); }); };
  var bcField = function (b, k, v, t) { b.set('bc-f' + k + 'v', v); b.tone('bc-f' + k, t); };

  S.push({
    level: 'pro', id: 'sc-breach-case', title: 'インシデント対応：漏えいした鍵', pillar: 'インシデント対応', file: 'incident.py',
    tag: '架空の書店でアラートが鳴ります。対応の流れを追いましょう。ログから<b>影響範囲</b>を特定し、すばやく<b>封じ込め</b>、<b>根本原因</b>を見つけ、誰も責めずに教訓を得ます。',
    code: bcCode,
    html: svg() +
      BC_PH.map(function (p, k) { return I('bc-p' + k, 16 + k * 155, 28, p, { w: 146, cls: P + 'ph gray hidden' }); }).join('') +
      I('bc-hdr', 16, 70, '<span class="' + P + 't">時刻</span><span class="' + P + 'ip">送信元 IP</span><span class="' + P + 'ev">イベント</span><span class="' + P + 'n">行数</span>',
        { w: 476, h: 18, cls: P + 'row ' + P + 'head hidden' }) +
      BC.map(function (e, k) {
        return I('bc-r' + k, 16, bcRowY(k), '<span class="' + P + 't">' + hm(e.t) + '</span><span class="' + P + 'ip">' + (e.ip || '—') + '</span>' +
          '<span class="' + P + 'ev">' + e.ev + '</span><span class="' + P + 'n">' + (e.code ? e.code : e.kind === 'api' ? num(e.rows) : '') + '</span>',
          { w: 476, h: 30, cls: P + 'row gray hidden' });
      }).join('') +
      I('bc-rec', 508, 70, '<div class="hd">インシデント記録 · IR-31</div>' +
        kv('bc-f0', '検知', '–') + kv('bc-f1', '最初の不正な呼び出し', '–') + kv('bc-f2', '滞留時間', '–') +
        kv('bc-f3', '読まれた注文行', '–') + kv('bc-f4', '封じ込めまで', '–') + kv('bc-f5', '根本原因', '–'), { w: 276, cls: 'card blue hidden' }) +
      I('bc-pm', 508, 70, '<div class="hd">ポストモーテム · 非難なし</div>' +
        '<div class="' + P + 'pm red"><b>漏えい → 最初の悪用： ' + BC_L.abuse + '</b><span>鍵を含むプッシュをブロックする（シークレットスキャン）。</span></div>' +
        '<div class="' + P + 'pm amber"><b>滞留時間： ' + BC_L.dwell + '</b><span>量だけでなく、新しい IP からの呼び出しすべてでアラートを出す。</span></div>' +
        '<div class="' + P + 'pm green"><b>封じ込めまで ' + BC_L.contain + ' ✓</b><span>失効のランブックを維持し、年 2 回訓練する。</span></div>',
        { w: 276, cls: 'card purple hidden' }) +
      moral('bc-moral', 'すばやく封じ込め、証拠から範囲を特定し、原因を直し、誰も責めずに学ぶ'),
    steps: [
      step(bcL('# incident', 'alert = find'), '09:40、<b>Kestrel Books</b> で、注文 API がいつもの 5 倍の速さで読まれているというアラートが出ます。当番の Ana がインシデント IR-31 を起票し、タイムラインを作り始めます。', function (b) {
        bcPhase(b, 0); b.show('bc-hdr bc-rec');
        bcRows(b, [5]); b.add('bc-r5', 'glow');
        bcField(b, 0, BC_L.alert, 'blue');
      }, 3000),
      step(bcL('LOG = load', 'TRUSTED', 'def bad', 'return (e.kind', 'and e.ip', 'hits = '), 'Ana はその鍵で行われた呼び出しをすべて取り出します。夜間レポートは<b>信頼済み</b>のレポートサーバーから来ています。3 件の呼び出しは不明な IP から来ています。', function (b) {
        b.rm('bc-r5', 'glow'); bcPhase(b, 1);
        [0, 2, 3, 4].forEach(function (k, j) { b.later(j * 220, function () { bcRows(b, [k]); }); });
        b.later(900, function () { b.flash('bc-r2 bc-r3 bc-r4', 'shake'); });
      }, 3000),
      step(bcL('first = min', 'dwell = '), '不明な呼び出しの最初は <b>02:55</b> でした。誰かが気づくまで、攻撃者には <b>6 時間 45 分</b>ありました。これが<b>滞留時間（dwell time）</b>です。', function (b) {
        bcRows(b, [0, 2, 3, 4]); b.add('bc-r2', 'glow');
        bcField(b, 1, BC_L.first, 'red');
        b.later(500, function () { bcField(b, 2, BC_L.dwell, 'red'); });
      }, 3000),
      step(bcL('rows = sum'), '不明な呼び出しは合計で <b>8,500 行の注文データ</b>を読み取りました。氏名、住所、購入内容です。誰に通知すべきかは、この数で決まります。', function (b) {
        b.rm('bc-r2', 'glow'); b.add('bc-r2 bc-r3 bc-r4', 'glow');
        bcField(b, 3, BC_L.rows, 'red');
      }, 3000),
      step(bcL('# contain', 'revoke_key'), '<b>封じ込め</b>：アラートから <b>25 分</b>後の 10:05 に鍵を失効させます。2 分後に攻撃者が再び試みますが、<b>401</b> が返ります。', function (b) {
        b.rm('bc-r2 bc-r3 bc-r4', 'glow'); bcPhase(b, 2);
        bcRows(b, [6]);
        b.later(600, function () { bcRows(b, [7]); b.add('bc-r7', 'glow'); });
        bcField(b, 4, BC_L.contain, 'green');
      }, 3000),
      step(bcL('leak = find'), '攻撃者はどうやって鍵を手に入れたのでしょうか。ログによると、鍵は 02:10 に config.yaml の中に入ったまま<b>公開リポジトリ</b>へプッシュされていました。最初の不明な呼び出しのわずか <b>45 分</b>前です。', function (b) {
        b.rm('bc-r7', 'glow'); bcRows(b, [6, 7]);
        bcRows(b, [1]); b.add('bc-r1', 'glow');
        bcField(b, 5, '公開リポジトリに鍵', 'amber');
      }, 3000),
      step(bcL('purge_from_history', 'rotate_key', 'allow_ips'), '<b>根絶</b>：リポジトリとその履歴から鍵を削除します。<b>復旧</b>：レポートサーバーからしか使えない新しい鍵を発行します。', function (b) {
        b.rm('bc-r1', 'glow'); bcPhase(b, 3);
        bcRows(b, range(BC.length));
        b.tone('bc-rec', 'green');
      }, 3000),
      step(bcL('postmortem'), '<b>教訓</b>：ポストモーテムでは、責める人ではなく仕組みを見ます。それぞれの数字が、担当者付きのアクションになります。', function (b) {
        bcPhase(b, 4); bcRows(b, range(BC.length));
        b.hide('bc-rec'); b.show('bc-pm');
      }, 3400),
      step(bcL('postmortem'), 'すばやい封じ込めで被害は限られました。本当の対策は、より早い検知と、鍵をコードに入れないことです。', function (b) {
        b.rm('bc-p4', 'glow'); bcRows(b, range(BC.length)); b.hide('bc-rec'); b.show('bc-pm');
        b.show('bc-moral');
      }, 3600)
    ]
  });

  /* ======================= 2. Threat modelling with STRIDE ======================= */
  /* k = STRIDE letter, c = short name in code, l = likelihood 1-5, i = impact 1-5, d = days to fix */
  var TM = [
    { k: 'S', c: 'token guessed', l: 3, i: 5, d: 1, txt: 'リセットトークンを推測される', fix: '長いランダムなトークン、有効期限 15 分' },
    { k: 'T', c: 'link host forged', l: 2, i: 4, d: 1, txt: 'リンクが偽のホストを指す', fix: '固定のベース URL からリンクを作る' },
    { k: 'R', c: 'リセットの監査なし', l: 3, i: 2, d: 1, txt: '誰がリセットしたか記録がない', fix: 'すべてのリセットの監査ログ' },
    { k: 'I', c: 'account enum', l: 5, i: 2, d: 1, txt: '応答でメールの有無がわかる', fix: 'どのメールにも同じ応答' },
    { k: 'D', c: 'email flood', l: 4, i: 3, d: 3, txt: '利用者にリセットメールを大量送信', fix: 'アカウントと IP ごとのレート制限' },
    { k: 'E', c: 'token reuse', l: 1, i: 5, d: 2, txt: 'リセット後も古いトークンが有効', fix: '1 回限り、1 人のユーザーに紐づけ' }
  ];
  var TM_SPRINT = 5, TM_HIGH = 10, TM_MED = 6;
  var tmScore = function (t) { return t.l * t.i; };
  var tmBand = function (t) { var s = tmScore(t); return s >= TM_HIGH ? 'high' : s >= TM_MED ? 'medium' : 'low'; };
  var TM_BAND_TONE = { high: 'red', medium: 'amber', low: 'gray' };
  var TM_RANK = range(TM.length).sort(function (x, y) { return tmScore(TM[y]) - tmScore(TM[x]) || x - y; });
  var TM_MUST = TM_RANK.filter(function (k) { return tmBand(TM[k]) === 'high'; });
  var TM_DAYS = TM_MUST.reduce(function (s, k) { return s + TM[k].d; }, 0);
  check(TM.map(tmScore).join() === '15,8,6,10,12,5' && TM_RANK.join() === '0,4,3,1,2,5' && TM_MUST.join() === '0,4,3' &&
    TM_DAYS === 5 && TM_DAYS <= TM_SPRINT, 'threat data');
  var TM_GATE = '高リスク 3 件に 5 日必要。スプリントは 5 日';
  var tmCode = [
    '# feature: password reset by email',
    '# risk = likelihood x impact (1-5)'].concat(
    ['THREATS = [  # STRIDE, name, L, I, days'],
    TM.map(function (t) { return '  ("' + t.k + '", "' + t.c + '", ' + t.l + ', ' + t.i + ', ' + t.d + '),'; }),
    [']',
      'SPRINT_DAYS, HIGH = 5, 10',
      '',
      'def score(t):',
      '    return t[2] * t[3]',
      '',
      'ranked = sorted(THREATS, key=score,',
      '                reverse=True)',
      'must = [t for t in ranked',
      '        if score(t) >= HIGH]',
      'days = sum(t[4] for t in must)  # 5',
      'assert days <= SPRINT_DAYS, "slip"',
      'for t in must:',
      '    add_to_sprint(t)  # before launch',
      'backlog(ranked[len(must):])'
    ]).join('\n');
  var tmL = finder(tmCode);
  var tmY = function (r) { return 66 + r * 36; };
  /* data-flow diagram: elements and flows */
  var tmFlows = [
    ['tm-w0', 'M 150 100 L 210 100', 'tm-f0', 154, 76, '1 メール'],
    ['tm-w1', 'M 282 128 L 282 196', 'tm-f1', 288, 152, '2 トークン'],
    ['tm-w2', 'M 214 120 L 152 204', 'tm-f2', 150, 146, '3 リンク'],
    ['tm-w3', 'M 84 198 L 84 130', 'tm-f3', 20, 152, '4 受信箱']
  ];
  var TM_CROSS = [0, 2];
  var tmRow = function (t, k) {
    return I('tm-r' + k, 384, tmY(k), '<b class="' + P + 'stl">' + t.k + '</b><span class="' + P + 'ev">' + t.txt + '</span>' +
      '<span class="' + P + 'li">' + t.l + '</span><span class="' + P + 'li">' + t.i + '</span>' +
      '<span class="' + P + 'sc" id="' + P + 'tm-s' + k + '">–</span>', { w: 400, h: 30, cls: P + 'row gray hidden' });
  };
  var tmShowRows = function (b, ks) { ks.forEach(function (k) { b.show('tm-r' + k); }); };
  var tmScores = function (b) {
    TM.forEach(function (t, k) { b.set('tm-s' + k, String(tmScore(t))); b.tone('tm-r' + k, TM_BAND_TONE[tmBand(t)]); });
  };
  var tmSort = function (b) { TM_RANK.forEach(function (k, r) { b.move('tm-r' + k, 384, tmY(r)); }); };
  var tmBase = function (b) {
    b.show('tm-bnd tm-net tm-br tm-app tm-db tm-ml tm-hdr');
    b.draw(tmFlows.map(function (f) { return f[0]; }).join(' '));
    b.show(tmFlows.map(function (f) { return f[2]; }).join(' '));
  };

  S.push({
    level: 'pro', id: 'sc-threat-modeling', title: 'STRIDE による脅威モデリング', pillar: 'セキュアな設計', file: 'threats.py',
    tag: 'パスワードリセット機能を作る前に、データの流れを図にし、<b>STRIDE</b> で起こりうる問題を挙げ、各リスクを採点して、リリース前に直すべきものを決めます。',
    code: tmCode,
    html: svg(tmFlows.map(function (f) { return wire(f[0], f[1], { cls: P + 'flow' }); }).join('')) +
      I('tm-bnd', 196, 48, '<span class="region-l">Kestrel クラウド</span>', { w: 172, h: 224, cls: 'region ' + P + 'bnd hidden' }) +
      I('tm-net', 20, 50, 'インターネット', { w: 128, cls: 'label hidden' }) +
      box('tm-br', 20, 74, 128, 52, 'ブラウザ', 'ユーザー', 'blue') +
      box('tm-app', 214, 74, 136, 52, 'Web アプリ', 'POST /reset', 'purple') +
      box('tm-db', 214, 200, 136, 52, 'トークンストア', 'ハッシュ + 有効期限', 'gray') +
      box('tm-ml', 20, 200, 128, 52, 'メールサービス', '外部サービス', 'gray') +
      tmFlows.map(function (f) { return I(f[2], f[3], f[4], f[5], { w: 56, cls: P + 'lbl hidden' }); }).join('') +
      I('tm-hdr', 384, 44, '<b class="' + P + 'stl">·</b><span class="' + P + 'ev">脅威</span><span class="' + P + 'li">L</span><span class="' + P + 'li">I</span><span class="' + P + 'sc">L×I</span>',
        { w: 400, h: 18, cls: P + 'row ' + P + 'head hidden' }) +
      TM.map(tmRow).join('') +
      I('tm-gate', 384, 290, '<div class="hd">リリース判定 · スコア ≥ ' + TM_HIGH + ' は修正必須</div>' +
        kv('tm-g0', '高（今すぐ修正）', TM_MUST.length + ' · ' + TM_DAYS + ' 日') +
        kv('tm-g1', 'スプリント容量', TM_SPRINT + ' 日') +
        '<div class="' + P + 'verdict" id="' + P + 'tm-gv">' + TM_GATE + '</div>', { w: 400, cls: 'card red hidden' }) +
      I('tm-fix', 16, 284, '<div class="hd">リリース前の修正</div>' +
        TM_MUST.map(function (k) { return '<p class="' + P + 'line"><b>' + TM[k].k + '</b>' + TM[k].fix + '</p>'; }).join(''), { w: 352, cls: 'card green hidden' }) +
      moral('tm-moral', '脅威はホワイトボードの上でモデル化する。そこが最も安く直せる場所'),
    steps: [
      step(tmL('# feature'), 'Kestrel Books は<b>パスワードリセット</b>を計画しています。まずデータの流れを描きます。ブラウザ、Web アプリ、トークンストア、外部のメールサービスです。', function (b) {
        tmBase(b); b.hide('tm-hdr');
      }, 3000),
      step(tmL('# feature'), '破線の枠は<b>信頼境界（trust boundary）</b>です。脅威はデータが境界を越える場所に集まります。ここではフロー 1 と 3 です。', function (b) {
        tmBase(b); b.hide('tm-hdr'); b.add('tm-bnd', 'glow');
        TM_CROSS.forEach(function (k) { b.add(tmFlows[k][0], P + 'hot'); b.tone(tmFlows[k][2], 'red'); });
      }, 3000),
      step(tmL('THREATS', '("S"', '("T"'), '各フローに <b>STRIDE</b> を当てはめます。<b>S</b>poofing（なりすまし）：誰かがリセットトークンを推測する。<b>T</b>ampering（改ざん）：偽のホスト名からリンクが作られる。', function (b) {
        tmBase(b); b.rm('tm-bnd', 'glow'); tmShowRows(b, [0, 1]); b.add('tm-br', 'glow');
      }, 3200),
      step(tmL('("R"', '("I"'), '<b>R</b>epudiation（否認）：誰がアカウントをリセットしたか証明できない。<b>I</b>nformation disclosure（情報漏えい）：応答からメールアドレスが存在するかがわかる。', function (b) {
        tmBase(b); b.rm('tm-br', 'glow'); tmShowRows(b, [0, 1, 2, 3]); b.add('tm-app', 'glow');
      }, 3200),
      step(tmL('("D"', '("E"'), '<b>D</b>enial of service（サービス拒否）：1 人にリセットメールを大量に送りつける。<b>E</b>levation of privilege（権限昇格）：リセット後も古いトークンが使える。', function (b) {
        tmBase(b); b.rm('tm-app', 'glow'); tmShowRows(b, range(TM.length)); b.add('tm-ml tm-db', 'glow');
      }, 3200),
      step(tmL('# risk', 'def score', 'return t[2] * t[3]'), '各脅威を<b>発生可能性 × 影響度</b>（どちらも 1〜5）で採点します。トークンの推測は 3 × 5 = <b>15</b> です。', function (b) {
        tmBase(b); b.rm('tm-ml tm-db', 'glow'); tmShowRows(b, range(TM.length));
        tmScores(b); b.add('tm-r0', 'glow');
      }, 3200),
      step(tmL('ranked = sorted', 'reverse=True'), 'スコア順に並べます。メールの大量送信（12）とアカウントの確認（10）が、トークンの推測と並んで上位に来ます。', function (b) {
        tmBase(b); tmShowRows(b, range(TM.length)); tmScores(b); b.rm('tm-r0', 'glow');
        tmSort(b);
      }, 3200),
      step(tmL('SPRINT_DAYS', 'must = ', 'if score(t) >= HIGH', 'days = sum', 'assert days'), 'ルール：スコア ≥ 10 はリリース前に修正必須です。該当は 3 件で作業は <b>5 日</b>、スプリントも 5 日なので、リリース日は守れます。', function (b) {
        tmBase(b); tmShowRows(b, range(TM.length)); tmScores(b); tmSort(b);
        b.show('tm-gate'); b.tone('tm-gate', 'green'); b.tone('tm-gv', 'green');
        TM_MUST.forEach(function (k) { b.add('tm-r' + k, 'glow'); });
      }, 3400),
      step(tmL('add_to_sprint', 'backlog('), '3 件の修正はスプリントに入れます。低い 3 件のリスクは担当者付きでバックログへ送ります。忘れたのではなく、意図して受け入れたことになります。', function (b) {
        tmBase(b); tmShowRows(b, range(TM.length)); tmScores(b); tmSort(b);
        b.show('tm-gate'); b.tone('tm-gate', 'green'); b.tone('tm-gv', 'green');
        TM_MUST.forEach(function (k) { b.rm('tm-r' + k, 'glow'); });
        b.show('tm-fix');
      }, 3400),
      step(tmL('backlog('), '脅威モデルは短い会議と 1 枚の表で済み、リリース後に同じ欠陥を直すよりはるかに安上がりです。', function (b) {
        tmBase(b); tmShowRows(b, range(TM.length)); tmScores(b); tmSort(b);
        b.show('tm-gate tm-fix'); b.tone('tm-gate', 'green'); b.tone('tm-gv', 'green');
        b.hide('tm-fix'); b.show('tm-moral');
      }, 3600)
    ]
  });

  /* ======================= 3. Secure code review ======================= */
  var crCode = [
    '# PR #212: download an invoice as JSON',
    '@app.get("/invoices/<int:inv_id>")',
    '@login_required',
    'def get_invoice(inv_id):',
    '    inv = db.query(',
    '        "SELECT * FROM invoices"',
    '        " WHERE id = ?", (inv_id,))',
    '    tok = request.headers["Authorization"]',
    '    log.info("invoice %s for %s token=%s",',
    '             inv_id, user.id, tok)',
    '    if inv is None:',
    '        abort(404)',
    '    return jsonify(inv.__dict__)',
    '',
    '# --- after review: commit 2 ---',
    '    inv = db.query(',
    '        "SELECT id, total, items"',
    '        " FROM invoices"',
    '        " WHERE id = ? AND owner_id = ?",',
    '        (inv_id, user.id))',
    '    log.info("invoice %s for %s",',
    '             inv_id, user.id)',
    '    if inv is None:',
    '        abort(404)  # same as "not yours"',
    '    return jsonify(inv._asdict())'
  ].join('\n');
  var crL = finder(crCode);
  var crH = function (s) { return crL(s)[0] + 1; };   /* 1-based line number for people */
  /* sev: pass | high | medium */
  var CR = [
    { k: 'authn', name: '認証', sev: 'pass' },
    { k: 'inj', name: 'SQL インジェクション', sev: 'pass' },
    { k: 'authz', name: 'アクセス制御', sev: 'high' },
    { k: 'log', name: 'ログ内のシークレット', sev: 'high' },
    { k: 'expo', name: 'データ露出', sev: 'medium' },
    { k: 'err', name: 'エラー処理', sev: 'pass' }
  ];
  var CR_SEV = { pass: '✓ 合格', high: '✗ 高', medium: '✗ 中' };
  var CR_TONE = { pass: 'green', high: 'red', medium: 'amber' };
  var crCount = function (s) { return CR.filter(function (c) { return c.sev === s; }).length; };
  var CR_VERDICT_BAD = '変更を要求：高 2 件、中 1 件';
  var CR_VERDICT_OK = '承認：未解決の指摘 0 件';
  check(crCount('high') === 2 && crCount('medium') === 1 && crCount('pass') === 3, 'review data');
  var CR_CMT = [
    { at: 'L' + crH('inv = db.query') + '–' + crH('" WHERE id = ?"'), sev: 'high', h: 'アクセス制御',
      p: 'ログインしているユーザーなら誰でも、どの請求書でも読めます。クエリが所有者を確認していないからです。Bob は Alice の請求書 1043 を開けてしまいます。',
      fix: 'WHERE 句に AND owner_id = ? を追加する。' },
    { at: 'L' + crH('tok = request') + '–' + crH('inv_id, user.id, tok'), sev: 'high', h: 'ログ内のシークレット',
      p: 'Authorization ヘッダーは有効なトークンです。ログを読める人なら誰でも再利用できます。',
      fix: 'ログには ID だけを書き、認証情報は書かない。' },
    { at: 'L' + crH('"SELECT * FROM') + ', L' + crH('inv.__dict__'), sev: 'medium', h: 'データ露出',
      p: 'SELECT * と __dict__ は、社内メモや支払い参照番号を含むすべての列を送ってしまいます。',
      fix: 'クライアントに必要な列だけを指定する。' }
  ];
  check(CR_CMT[0].at === 'L5–7' && CR_CMT[1].at === 'L8–10' && CR_CMT[2].at === 'L6, L13', 'review line refs');
  var CR_TEST = [['bob → /invoices/1043', '404 ✓'], ['alice → /invoices/1043', '200 · 3 項目 ✓'], ['ログにトークンが含まれる？', 'なし ✓']];
  var crY = function (k) { return 36 + k * 118; };
  var crCheck = function (b, upto) {
    CR.forEach(function (c, k) {
      if (k > upto) { b.text('cr-c' + k + 'v', '○'); b.tone('cr-c' + k, null); return; }
      b.text('cr-c' + k + 'v', CR_SEV[c.sev]); b.tone('cr-c' + k, CR_TONE[c.sev]);
    });
  };
  var crCmts = function (b, n) { range(CR_CMT.length).forEach(function (k) { if (k < n) b.show('cr-m' + k); else b.hide('cr-m' + k); }); };
  var crOpen = function (b) { b.show('cr-pr cr-ck'); };

  S.push({
    level: 'pro', id: 'sc-secure-review', title: 'プルリクエストのセキュアコードレビュー', pillar: 'コードレビュー', file: 'invoices.py',
    tag: 'セキュリティチェックリストで小さなプルリクエストをレビューします。欠けている<b>所有者チェック</b>、<b>ログ内のトークン</b>、<b>多すぎるデータ</b>を見つけ、テストで修正を確認します。',
    code: crCode,
    html: svg() +
      I('cr-pr', 16, 36, '<div class="hd">PR #212 · invoices.py · +13 行</div>' +
        '<div class="' + P + 'sub">新しいエンドポイント：請求書のダウンロード</div>', { w: 360, cls: 'card blue hidden' }) +
      I('cr-ck', 16, 112, '<div class="hd">セキュリティチェックリスト</div>' +
        CR.map(function (c, k) { return kv('cr-c' + k, c.name, '○'); }).join(''), { w: 360, cls: 'card gray hidden' }) +
      I('cr-vd', 16, 336, '<span id="' + P + 'cr-vdt">' + CR_VERDICT_BAD + '</span>', { w: 360, cls: P + 'verdict red hidden' }) +
      CR_CMT.map(function (m, k) {
        return I('cr-m' + k, 396, crY(k), '<div class="hd">' + m.at + ' · ' + m.h + '<i class="' + P + 'sev ' + CR_TONE[m.sev] + '">' + m.sev + '</i></div>' +
          '<p class="' + P + 'para">' + m.p + '</p><p class="' + P + 'para ' + P + 'sug">' + m.fix + '</p>', { w: 388, cls: 'card ' + CR_TONE[m.sev] + ' hidden' });
      }).join('') +
      I('cr-fx', 396, 36, '<div class="hd">コミット 2 · 修正</div>' +
        '<p class="' + P + 'diff ' + P + 'add">+ WHERE id = ? AND owner_id = ?</p>' +
        '<p class="' + P + 'diff ' + P + 'add">+ SELECT id, total, items</p>' +
        '<p class="' + P + 'diff ' + P + 'del">− token=%s をログから削除</p>', { w: 388, cls: 'card green hidden' }) +
      I('cr-ts', 396, 196, '<div class="hd">PR に追加したテスト</div>' +
        CR_TEST.map(function (t, k) { return kv('cr-t' + k, t[0], '–'); }).join(''), { w: 388, cls: 'card green hidden' }) +
      moral('cr-moral', 'コードが動くかだけでなく、誰が何を見られるかをレビューする'),
    steps: [
      step(crL('# PR #212', '@app.get', 'def get_invoice'), 'Jonah が<b>PR #212</b> を出します。請求書を JSON で返す新しいエンドポイントです。Mia が短いセキュリティチェックリストでレビューします。', function (b) {
        crOpen(b); crCheck(b, -1); crCmts(b, 0);
      }, 3000),
      step(crL('@login_required'), '<b>認証</b>：<code>@login_required</code> により、サインイン済みのユーザーだけがハンドラーに到達します。合格です。', function (b) {
        crOpen(b); crCheck(b, 0); crCmts(b, 0); b.flash('cr-c0');
      }, 2600),
      step(crL('inv = db.query', '"SELECT * FROM', '" WHERE id = ?"'), '<b>SQL インジェクション</b>：id は <code>?</code> プレースホルダーを通して渡され、SQL に直接つなげられることはありません。合格です。', function (b) {
        crOpen(b); crCheck(b, 1); crCmts(b, 0); b.flash('cr-c1');
      }, 2600),
      step(crL('" WHERE id = ?"'), '<b>アクセス制御</b>：クエリは id だけで請求書を探しています。サインイン済みのユーザーなら誰でも、他人の請求書を読めます。<b>高。</b>', function (b) {
        crOpen(b); crCheck(b, 2); crCmts(b, 1);
        b.send('cr-c2', 'cr-m0', 'L5', 'bad'); b.flash('cr-m0', 'shake');
      }, 3200),
      step(crL('tok = request', 'log.info("invoice %s for %s token', 'inv_id, user.id, tok'), '<b>ログ</b>：ログ行が Authorization ヘッダー全体を書き出しています。ログは多くの人やツールに読まれます。<b>高。</b>', function (b) {
        crOpen(b); crCheck(b, 3); crCmts(b, 2);
        b.send('cr-c3', 'cr-m1', 'L8', 'bad');
      }, 3200),
      step(crL('"SELECT * FROM', 'inv.__dict__'), '<b>データ露出</b>：<code>SELECT *</code> と <code>__dict__</code> の組み合わせは、内部用の列も含めてすべての列を返します。<b>中。</b>', function (b) {
        crOpen(b); crCheck(b, 4); crCmts(b, 3);
        b.send('cr-c4', 'cr-m2', 'L13', '');
      }, 3200),
      step(crL('if inv is None', 'abort(404)'), '<b>エラー</b>：単純な 404 は何も漏らしません。合格です。集計：高 2 件、中 1 件なので、判定は<b>変更を要求</b>です。', function (b) {
        crOpen(b); crCheck(b, 5); crCmts(b, 3);
        b.show('cr-vd'); b.text('cr-vdt', CR_VERDICT_BAD); b.tone('cr-vd', 'red'); b.flash('cr-vd');
      }, 3200),
      step(crL('# --- after review', '"SELECT id, total', 'AND owner_id', '(inv_id, user.id))', 'log.info("invoice %s for %s",', 'abort(404)  # same', '_asdict'), 'コミット 2：所有者チェックが<b>クエリの中</b>に移り、返す列は 3 つだけになり、トークンはログから消えました。', function (b) {
        crOpen(b); crCmts(b, 0);
        CR.forEach(function (c, k) { b.text('cr-c' + k + 'v', c.sev === 'pass' ? CR_SEV.pass : '✓ 修正済み'); b.tone('cr-c' + k, 'green'); });
        b.show('cr-vd cr-fx'); b.text('cr-vdt', CR_VERDICT_BAD); b.tone('cr-vd', 'amber');
      }, 3400),
      step(crL('AND owner_id', 'abort(404)  # same'), 'テストで証明します。Bob が Alice の請求書を求めると、存在しない請求書と同じ <b>404</b> が返るので、それが存在するかどうかさえわかりません。', function (b) {
        crOpen(b); crCmts(b, 0); b.show('cr-fx cr-ts cr-vd');
        CR.forEach(function (c, k) { b.text('cr-c' + k + 'v', c.sev === 'pass' ? CR_SEV.pass : '✓ 修正済み'); b.tone('cr-c' + k, 'green'); });
        CR_TEST.forEach(function (t, k) { b.later(k * 300, function () { b.set('cr-t' + k + 'v', t[1]); b.tone('cr-t' + k, 'green'); }); });
        b.later(900, function () { b.set('cr-vdt', CR_VERDICT_OK); b.tone('cr-vd', 'green'); });
      }, 3400),
      step(crL('_asdict'), 'どのレビューでも 3 つの質問をしましょう。誰が呼び出せるのか、何を返すのか、何を記録するのか。', function (b) {
        crOpen(b); crCmts(b, 0); b.show('cr-fx cr-ts cr-vd');
        CR_TEST.forEach(function (t, k) { b.text('cr-t' + k + 'v', t[1]); b.tone('cr-t' + k, 'green'); });
        b.text('cr-vdt', CR_VERDICT_OK); b.tone('cr-vd', 'green');
        b.show('cr-moral');
      }, 3600)
    ]
  });

  /* ======================= 4. Vulnerability triage ======================= */
  /* fictional packages; kev = known to be exploited in the wild, exp = on an internet-facing service,
     reach = our code calls the vulnerable function */
  var VT = [
    { pkg: 'xmlparse 0.8', cvss: 9.8, kev: false, exp: false, reach: true },
    { pkg: 'loglet 4.1', cvss: 9.1, kev: true, exp: true, reach: false },
    { pkg: 'imgresize 2.3', cvss: 8.1, kev: true, exp: true, reach: true },
    { pkg: 'authkit 3.2', cvss: 7.5, kev: false, exp: true, reach: true },
    { pkg: 'pdfkit-lite 1.4', cvss: 6.1, kev: false, exp: true, reach: true },
    { pkg: 'yamlish 1.0', cvss: 5.3, kev: true, exp: true, reach: true }
  ];
  var VT_SLA = { P1: 2, P2: 14, P3: 30, P4: 90 };
  var VT_SLA_L = { P1: 'within 2 days', P2: 'within 14 days', P3: 'within 30 days', P4: 'within 90 days' };
  var VT_PTONE = { P1: 'red', P2: 'amber', P3: 'blue', P4: 'gray' };
  var vtPrio = function (f) {
    if (!f.reach) return 'P4';
    if (f.kev && f.exp) return 'P1';
    if (f.cvss >= 7 && f.exp) return 'P2';
    return 'P3';
  };
  var VT_P = VT.map(vtPrio);
  var VT_Q = range(VT.length).sort(function (x, y) { return VT_P[x] < VT_P[y] ? -1 : VT_P[x] > VT_P[y] ? 1 : VT[y].cvss - VT[x].cvss; });
  var vtCount = function (p) { return VT_P.filter(function (q) { return q === p; }).length; };
  check(VT.every(function (f, k) { return !k || VT[k - 1].cvss >= f.cvss; }) && VT_P.join() === 'P3,P4,P1,P2,P3,P1' &&
    VT_Q.join() === '2,5,3,0,4,1' && vtCount('P1') === 2 && vtCount('P2') === 1 && vtCount('P3') === 2 && vtCount('P4') === 1, 'triage data');
  Object.keys(VT_SLA).forEach(function (p) { check(VT_SLA_L[p].indexOf(String(VT_SLA[p]) + ' days') >= 0, 'SLA label ' + p); });
  var vtCode = [
    'FINDINGS = load("scan.json")  # 6',
    'SLA = {"P1": 2, "P2": 14,',
    '       "P3": 30, "P4": 90}     # days',
    '',
    'def priority(f):',
    '    if not f.reachable:',
    '        return "P4"  # never called',
    '    if f.exploited and f.exposed:',
    '        return "P1"  # attacked now',
    '    if f.cvss >= 7.0 and f.exposed:',
    '        return "P2"',
    '    return "P3"',
    '',
    'for f in FINDINGS:',
    '    f.prio = priority(f)',
    '    f.due = today + SLA[f.prio]',
    '',
    'queue = sorted(FINDINGS,',
    '    key=lambda f: (f.prio, -f.cvss))',
    'for f in queue:',
    '    print(f.prio, f.pkg, f.cvss, f.due)'
  ].join('\n');
  var vtL = finder(vtCode);
  var vtY = function (r) { return 64 + r * 40; };
  var flag = function (v) { return v ? '✓' : '—'; };
  var vtRow = function (f, k) {
    return I('vt-r' + k, 16, vtY(k), '<span class="' + P + 'pkg">' + f.pkg + '</span>' +
      '<span class="' + P + 'cv"><span class="' + P + 'bar"><i style="width:' + (f.cvss * 10) + '%"></i></span><b>' + f.cvss.toFixed(1) + '</b></span>' +
      '<span class="' + P + 'fl" id="' + P + 'vt-k' + k + '">' + flag(f.kev) + '</span>' +
      '<span class="' + P + 'fl" id="' + P + 'vt-e' + k + '">' + flag(f.exp) + '</span>' +
      '<span class="' + P + 'fl" id="' + P + 'vt-a' + k + '">' + flag(f.reach) + '</span>' +
      '<span class="' + P + 'pr" id="' + P + 'vt-p' + k + '">–</span>', { w: 568, h: 34, cls: P + 'row ' + P + 'vt gray hidden' });
  };
  var VT_RULES = ['到達不能 → P4', '悪用あり + 公開 → P1', 'CVSS ≥ 7 + 公開 → P2', 'それ以外 → P3'];
  var VT_RULE_P = ['P4', 'P1', 'P2', 'P3'];
  /* show priorities decided by rules 0..r */
  var vtDecide = function (b, r) {
    VT.forEach(function (f, k) {
      var p = VT_P[k], ri = VT_RULE_P.indexOf(p);
      if (ri <= r) { b.text('vt-p' + k, p); b.tone('vt-p' + k, VT_PTONE[p]); b.tone('vt-r' + k, VT_PTONE[p]); }
      else { b.text('vt-p' + k, '–'); b.tone('vt-p' + k, null); b.tone('vt-r' + k, 'gray'); }
    });
    VT_RULES.forEach(function (x, j) { b.tone('vt-u' + j, j <= r ? VT_PTONE[VT_RULE_P[j]] : null); b.rm('vt-u' + j, P + 'on'); });
    if (r >= 0) b.add('vt-u' + r, P + 'on');
  };
  var vtBase = function (b) { b.show('vt-hdr vt-rule'); b.show(range(VT.length).map(function (k) { return 'vt-r' + k; }).join(' ')); };
  var vtSort = function (b) { VT_Q.forEach(function (k, r) { b.move('vt-r' + k, 16, vtY(r)); }); };
  var VT_CMP = [
    'CVSS だけで見ると、xmlparse と loglet が先頭です。しかし一方は社内のバッチジョブでしか動かず、もう一方は一度も呼ばれません。',
    '状況で見ると、imgresize と yamlish が先頭です。どちらもインターネットに公開され、すでに攻撃されています。'
  ];
  check(VT[0].pkg.indexOf('xmlparse') === 0 && VT[1].pkg.indexOf('loglet') === 0 &&
    VT[VT_Q[0]].pkg.indexOf('imgresize') === 0 && VT[VT_Q[1]].pkg.indexOf('yamlish') === 0, 'triage compare');

  S.push({
    level: 'pro', id: 'sc-vuln-triage', title: '脆弱性トリアージ：スコアとリスク', pillar: '脆弱性管理', file: 'triage.py',
    tag: 'スキャナーが脆弱なパッケージを 6 つ見つけます。<b>CVSS スコア</b>だけでは順位を誤ります。<b>到達可能</b>、<b>公開</b>、<b>悪用</b>の情報を加えると、先にパッチを当てるべきものがわかります。',
    code: vtCode,
    html: svg() +
      I('vt-hdr', 16, 42, '<span class="' + P + 'pkg">パッケージ</span><span class="' + P + 'cv">CVSS</span><span class="' + P + 'fl">悪用</span>' +
        '<span class="' + P + 'fl">公開</span><span class="' + P + 'fl">到達</span><span class="' + P + 'pr">優先度</span>',
        { w: 568, h: 18, cls: P + 'row ' + P + 'vt ' + P + 'head hidden' }) +
      VT.map(vtRow).join('') +
      I('vt-rule', 598, 42, '<div class="hd">優先度ルール</div>' +
        VT_RULES.map(function (x, j) { return '<p class="' + P + 'rule" id="' + P + 'vt-u' + j + '">' + x + '</p>'; }).join(''), { w: 186, cls: 'card purple hidden' }) +
      I('vt-sla', 598, 214, '<div class="hd">期限</div>' +
        Object.keys(VT_SLA).map(function (p) {
          return '<div class="' + P + 'kv ' + VT_PTONE[p] + '"><i>' + p + ' ×' + vtCount(p) + '</i><b>' + VT_SLA_L[p] + '</b></div>';
        }).join(''), { w: 186, cls: 'card gray ' + P + 'slac hidden' }) +
      I('vt-cmp', 16, 312, VT_CMP.map(function (x, j) { return '<p class="' + P + 'para ' + (j ? P + 'good' : P + 'bad') + '">' + x + '</p>'; }).join(''),
        { w: 568, cls: 'card gray hidden' }) +
      moral('vt-moral', '到達可能で、公開され、攻撃されているものから直す。スコアは出発点にすぎない'),
    steps: [
      step(vtL('FINDINGS'), 'Kestrel Books の週次スキャンが<b>6 つのパッケージ</b>を検出します。CVSS スコア順に並べると、xmlparse（9.8）が先頭です。', function (b) {
        vtBase(b); vtDecide(b, -1); b.hide('vt-rule');
        range(VT.length).forEach(function (k) { b.move('vt-r' + k, 16, vtY(k)); });
      }, 3000),
      step(vtL('def priority', 'if not f.reachable', 'return "P4"'), 'ルール 1：脆弱な関数は、そもそも自分たちのコードから<b>到達可能</b>でしょうか。loglet の関数は一度も呼ばれないので、9.1 でも <b>P4</b> になります。', function (b) {
        vtBase(b); vtDecide(b, 0); b.flash('vt-a1', 'pulse');
      }, 3200),
      step(vtL('if f.exploited and f.exposed', 'return "P1"'), 'ルール 2：<b>実際に悪用されていて</b>、インターネットに公開されたサービス上にあれば <b>P1</b> です。yamlish のスコアは 5.3 にすぎませんが、攻撃者はすでに悪用しています。', function (b) {
        vtBase(b); vtDecide(b, 1); b.add('vt-r5', 'glow');
      }, 3200),
      step(vtL('if f.cvss >= 7.0', 'return "P2"'), 'ルール 3：深刻（CVSS ≥ 7）で公開されているが、既知の攻撃はまだない。authkit は <b>P2</b> です。', function (b) {
        b.rm('vt-r5', 'glow'); vtBase(b); vtDecide(b, 2);
      }, 3000),
      step(vtL('return "P3"'), 'それ以外はすべて <b>P3</b> です。xmlparse はスコアが最高ですが、社内のバッチジョブの中でしか動きません。', function (b) {
        b.rm('vt-r5', 'glow'); vtBase(b); vtDecide(b, 3); b.add('vt-r0', 'glow');
      }, 3000),
      step(vtL('queue = sorted', 'key=lambda'), '優先度順、次にスコア順で並べ直します。作業キューの先頭は <b>imgresize</b> と <b>yamlish</b> になりました。', function (b) {
        b.rm('vt-r0 vt-r5', 'glow'); vtBase(b); vtDecide(b, 3); vtSort(b);
      }, 3000),
      step(vtL('SLA = ', '"P3": 30', 'for f in FINDINGS', 'f.prio = ', 'f.due = '), '優先度ごとに<b>期限</b>があります。P1 の修正 2 件は 2 日以内、P2 の 1 件は 14 日以内、P3 の 2 件は 30 日以内、P4 の 1 件は 90 日以内です。', function (b) {
        vtBase(b); vtDecide(b, 3); vtSort(b); b.show('vt-sla');
        b.add('vt-r2 vt-r5', 'glow');
      }, 3200),
      step(vtL('for f in queue', 'print('), '2 つの順位を比べましょう。スコアでの上位 2 件とリスクでの上位 2 件には、<b>共通点がまったくありません</b>。', function (b) {
        b.rm('vt-r2 vt-r5', 'glow'); vtBase(b); vtDecide(b, 3); vtSort(b); b.show('vt-sla vt-cmp');
      }, 3400),
      step(vtL('print('), 'CVSS は、欠陥がどこにあってもどれだけ深刻になりうるかを測ります。トリアージは、それが今ここで<b>自分たち</b>に害を与える可能性がどれだけあるかを問います。', function (b) {
        vtBase(b); vtDecide(b, 3); vtSort(b); b.show('vt-sla'); b.hide('vt-cmp'); b.show('vt-moral');
      }, 3600)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sc-breach-case': {
      facts: [
        ['インシデント対応のフェーズ', '準備 → 検知と分析 → 封じ込め → 根絶 → 復旧 → インシデント後のレビュー（NIST SP 800-61）'],
        ['滞留時間', '最初の悪意ある行動から検知までの時間。滞留時間が短いほど被害は小さい'],
        ['MTTD / MTTR', '平均検知時間と平均対応（復旧）時間。インシデントごとに記録する'],
        ['非難しないポストモーテム', '仕組みがなぜミスを許したのかを問う。そのため人は問題を早く報告する']
      ],
      pitfalls: [
        '封じ込める前に何時間も調査すること。まず認証情報を失効させるかホストを隔離し、それから掘り下げます。',
        'ログやディスクイメージを保存する前にマシンを初期化してしまい、影響範囲を二度と証明できなくなること。',
        '漏えいした鍵をローテーションしても git 履歴に残したままにし、再び見つかってしまうこと。'
      ],
      uses: [
        '公開リポジトリや貼り付けサイトで見つかった、漏えいしたクラウドの鍵や API トークン。',
        'ランサムウェアやフィッシングへの対応。同じフェーズが当てはまります。',
        '侵害を規制当局に報告すべきか、どの顧客に通知すべきかの判断。'
      ],
      interview: [
        { q: 'API キーが 1 時間前に公開リポジトリへプッシュされていたことがわかりました。最初に何をしますか？', a: 'すぐに鍵を失効またはローテーションします。ボットは数分以内に公開リポジトリをスキャンするからです。その後、ログで鍵の使用を調べ、アクセスされた範囲を特定し、履歴から鍵を削除し、再発を防ぐためにシークレットスキャンを追加します。' },
        { q: '非難しないポストモーテムとは何で、なぜ行うのですか？', a: '個人を罰することなく、タイムライン、原因、対策を振り返るレビューです。人が実際に起きたことを話せるので、チームはスキャナーやアラートの不足といった仕組みの穴を見つけられます。' }
      ]
    },
    'sc-threat-modeling': {
      facts: [
        ['STRIDE', 'Spoofing（なりすまし）、Tampering（改ざん）、Repudiation（否認）、Information disclosure（情報漏えい）、Denial of service（サービス拒否）、Elevation of privilege（権限昇格）'],
        ['データフロー図', 'プロセス、データストア、外部エンティティ、フロー。信頼境界は破線で描く'],
        ['4 つの質問', '何を作っているのか？ 何がうまくいかない可能性があるか？ それにどう対処するか？ うまくできたか？'],
        ['リスクスコア', '小さな尺度での発生可能性 × 影響度。「リリース前に修正」のしきい値を決める']
      ],
      pitfalls: [
        '一度だけ実施してしまい込むこと。設計が変わったらモデルを更新します。',
        '担当者も決定もないまま脅威を並べるだけで、コードが何も変わらないこと。',
        '基本的な対策が手つかずのまま、起こりそうにない映画のような攻撃の話で会議を使い切ること。'
      ],
      uses: [
        'ログイン、決済、個人データに関わる新機能の設計レビュー。',
        '新しい外部サービス（メール、決済、AI）が何を見て何をできるかの確認。',
        'セキュリティテスト計画の作成。各対策がテストケースになります。'
      ],
      interview: [
        { q: 'パスワードリセット機能の脅威モデリングをどう行いますか？', a: 'データの流れ（ブラウザ、アプリ、トークンストア、メールサービス）と信頼境界を描き、STRIDE を当てはめます。推測や再利用ができるトークン、偽造されたリセットリンク、アカウントの列挙、メールの大量送信、監査ログの欠如です。それぞれを採点し、高いものはリリース前に直します。' },
        { q: '信頼境界とは何ですか？', a: '信頼レベルの異なる部分の間で、データや制御が受け渡される境界線です。たとえばインターネットとサーバー、アプリと外部サービスの間です。境界を越える入力は必ず検証しなければなりません。' }
      ]
    },
    'sc-secure-review': {
      facts: [
        ['IDOR', '安全でない直接オブジェクト参照（Insecure Direct Object Reference）。アプリが所有者を確認せずに id でオブジェクトを取得する（OWASP A01、アクセス制御の不備）'],
        ['クエリの中で修正', 'データベースのクエリで所有者を絞り込み、誤った id では単に何も返らないようにする'],
        ['404 と 403', '「自分のものではない」に 404 を返すと、オブジェクトが存在するかどうかを隠せる'],
        ['ログのルール', 'ID とイベントを記録し、パスワード、トークン、鍵、カード番号全体は決して記録しない']
      ],
      pitfalls: [
        'ユーザーがログインしているかだけを確認し、そのレコードを見てよいかを確認しないこと。',
        'データベースの行やオブジェクトを丸ごと返し、新しい列が自動的に漏れること。',
        '差分だけをレビューして、その周りのルート、ミドルウェア、シリアライザーを見落とすこと。'
      ],
      uses: [
        'エンドポイント、クエリ、ログ行を追加するすべてのプルリクエスト。',
        'チーム内のセキュリティチャンピオンが、短いチェックリストでリスクのある変更をレビューする場面。',
        'レビューの指摘をそれぞれ自動テストにし、再発しないようにすること。'
      ],
      interview: [
        { q: 'コードレビューでアクセス制御の不備をどう見つけますか？', a: 'id を受け取るすべてのハンドラーについて、誰がそのオブジェクトにアクセスしてよいかを考え、そのチェックを探します。最も安全なのは、所有者やテナントをクエリ自体に入れるパターンで、別のユーザーには 404 が返ることをテストで証明します。' },
        { q: 'Authorization ヘッダーをログに記録することが、なぜ深刻な指摘なのですか？', a: 'このヘッダーには有効な認証情報が入っています。ログは多くのシステムにコピーされ、多くの人に読まれるので、ログにアクセスできる人なら誰でもトークンを再利用できます。' }
      ]
    },
    'sc-vuln-triage': {
      facts: [
        ['CVSS', '共通脆弱性評価システム（Common Vulnerability Scoring System）、0〜10。自分のシステムではなく、一般的に欠陥がどれだけ深刻か'],
        ['既知の悪用', 'CISA KEV のようなリストや EPSS のようなスコアで、攻撃者が実際に使っている欠陥がわかる'],
        ['到達可能性', '自分のコードが脆弱な関数を呼び出すかどうか。スキャナーの検出の多くは到達不能'],
        ['SLA', '優先度ごとの期限。たとえば 2 / 14 / 30 / 90 日で、他の作業と同じように追跡する']
      ],
      pitfalls: [
        'CVSS の順に厳密にパッチを当て、実際に悪用されている中程度の欠陥を放置すること。',
        '証拠なしに検出を「到達不能」とし、その後二度と見直さないこと。',
        '担当者のいない未解決の検出が何百件もあり、チームがスキャナーを読まなくなること。'
      ],
      uses: [
        'CI での週次の依存関係スキャンとコンテナイメージのスキャン。',
        '大規模な公開アドバイザリの後、どのサーバーに先にパッチを当てるかの判断。',
        '管理者へのリスク報告を、生の件数ではなく「P1 が期限超過で未解決」の形で行うこと。'
      ],
      interview: [
        { q: '優先順位付けに CVSS だけでは不十分なのはなぜですか？', a: 'CVSS は欠陥を表すもので、あなたの状況は表しません。一度も呼ばないコードや公開されていないコードにある 9.8 は待てますが、インターネットに公開されたサービスで実際に悪用されている 5.3 は今すぐ直す必要があります。' },
        { q: '判断する前に、スキャナーのレポートに何を加えますか？', a: '脆弱なコードが到達可能か、サービスがインターネットに公開されているか、既知の悪用があるか、サービスがどんなデータを持つか、修正版があるかです。' }
      ]
    }
  });
})();
