/* Cloud Security on AWS track: Foundations lessons (level 'core').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every lesson draws its whole picture from one render(a, step) function, so a jump or deep link lands
 * on exactly the same picture as playback. Every class and id starts with asec- (CSS: core.css).
 * window.ASEC holds small helpers shared by the four level files (this file loads first).
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';

  var ASEC = window.ASEC = {
    TONES: TONES,
    /* a lesson kit: items made with it() start hidden; paint(a, list) shows exactly that list */
    kit: function () {
      var all = [];
      var k = {
        it: function (id, x, y, html, o) {
          var p = {}; o = o || {};
          for (var key in o) p[key] = o[key];
          p.cls = (p.cls || '') + ' hidden';
          all.push(id);
          return I(id, x, y, html, p);
        },
        wire: function (id, d, cls, marker) {
          all.push(id);
          return LL.wire(id, d, { cls: (cls || '') + ' drawn hidden', marker: marker });
        },
        moral: function (id, text) { return k.it(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); },
        paint: function (a, on) {
          var off = all.filter(function (id) { return on.indexOf(id) < 0; });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
        }
      };
      return k;
    },
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    comma: function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); },
    range: function (n) { var r = []; for (var i = 0; i < n; i++) r.push(i); return r; },
    /* glob like IAM / fnmatch: * matches anything */
    glob: function (pat, s) {
      return new RegExp('^' + pat.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$').test(s);
    }
  };
  var tone = ASEC.tone, range = ASEC.range, comma = ASEC.comma;
  var S = [];

  /* ======================= 1. Shared responsibility ======================= */
  (function () {
    var K = ASEC.kit();
    var LAYERS = ['顧客データ', 'IAM のユーザー・ロール・ポリシー', '自分のコードや DB の設定', 'ゲスト OS のパッチ',
      'ランタイム／エンジンの更新', 'ホストとハイパーバイザー', 'データセンターとハードウェア'];
    var SVC = ['EC2', 'RDS', 'Lambda'];
    var OWN = ['YYYYYAA', 'YYYASAA', 'YYYASAA'];   /* Y = you, A = AWS, S = shared; same order as LAYERS */
    var load = OWN.map(function (o) { return o.split('Y').length - 1 + 0.5 * (o.split('S').length - 1); });
    if (load.join() !== '5,3.5,3.5' || OWN.some(function (o) { return o.slice(0, 2) !== 'YY' || o.slice(5) !== 'AA' || o.length !== LAYERS.length; }))
      throw new Error('shared-resp: data');
    var WHO = { Y: ['あなた', 'amber'], A: ['AWS', 'blue'], S: ['共有', 'purple'] };
    var CX = [236, 336, 436], RY = function (i) { return 44 + i * 40; };
    var cellId = function (c, r) { return 'asec-sr-c' + c + '-' + r; };
    var html = '';
    html += K.it('asec-sr-hl', 16, 14, 'レイヤー · <b>誰が守る？</b>', { cls: 'asec-lbl' });
    SVC.forEach(function (s, c) { html += K.it('asec-sr-h' + c, CX[c], 14, '<b>' + s + '</b>', { w: 90, cls: 'asec-lbl asec-center' }); });
    LAYERS.forEach(function (l, r) {
      html += K.it('asec-sr-l' + r, 16, RY(r), l, { w: 206, h: 32, cls: 'asec-row' });
      SVC.forEach(function (s, c) {
        var w = WHO[OWN[c][r]];
        html += K.it(cellId(c, r), CX[c], RY(r), w[0], { w: 90, h: 32, cls: 'asec-cell ' + w[1] });
      });
    });
    SVC.forEach(function (s, c) {
      html += K.it('asec-sr-n' + c, CX[c], 330, '<b>' + load[c] + '</b> / 7', { w: 90, h: 30, cls: 'asec-box asec-center amber' });
    });
    html += K.it('asec-sr-nl', 16, 336, 'あなたの担当分 →', { w: 206, cls: 'asec-lbl' });
    html += K.it('asec-sr-n', 548, 44, '<span id="asec-sr-nt"></span>', { w: 236, cls: 'asec-note' });
    html += K.it('asec-sr-key', 548, 290, '<span class="asec-tag amber">あなた</span> <span class="asec-tag blue">AWS</span> <span class="asec-tag purple">共有</span>', { w: 236, cls: 'asec-lbl' });
    html += K.moral('asec-sr-moral', 'AWS はクラウドを守り、あなたはそこに置くものと、誰が触れるかを守る');

    var col = function (c) { return range(LAYERS.length).map(function (r) { return cellId(c, r); }); };
    var NOTES = [
      ['gray', 'AWS のどのサービスも、セキュリティの仕事を <b>AWS</b> と <b>あなた</b> で分けます。その分担はサービスによって変わります。'],
      ['blue', '下のレイヤーは常に <b>AWS</b> の担当です。建物、ハードウェア、ホスト、ハイパーバイザー。これがクラウド <b>の</b> セキュリティです。'],
      ['amber', '<b>EC2</b> では仮想マシンを借りるので、OS とその上に入れたものすべてにパッチを当てるのはあなたです。'],
      ['purple', '<b>RDS</b> では OS のパッチは AWS が当てます。エンジンの更新は <b>共有</b> で、AWS が適用し、あなたが時間帯とメジャーバージョンを選びます。'],
      ['purple', '<b>Lambda</b> で持ち込むのはコードだけです。ランタイムの運用とパッチは AWS ですが、ランタイムが廃止されたら移行するのはあなたです。'],
      ['amber', 'マネージドなサービスほど、パッチの手間は減ります。EC2 は <b>5</b> レイヤー、RDS と Lambda は <b>3.5</b>。'],
      ['red', 'それでも 2 行は決して動きません。<b>データ</b> と <b>誰がアクセスできるか</b> です。これはクラウド <b>の中</b> のセキュリティで、常にあなたの担当です。'],
      ['red', '公開されたままのバケット、GitHub に上げたキー、全員に管理者ロール。どれも <b>あなた</b> が管理する設定なので、あなたの仕事です。'],
      ['green', 'サービスを使う前に、ここで自分の行はどれかを考え、まずそこを確認します。']
    ];
    var render = function (a, s) {
      var on = ['asec-sr-hl', 'asec-sr-n', 'asec-sr-key'];
      LAYERS.forEach(function (l, r) { on.push('asec-sr-l' + r); });
      if (s >= 1) SVC.forEach(function (x, c) { on.push('asec-sr-h' + c); });
      if (s >= 1) SVC.forEach(function (x, c) { on.push(cellId(c, 5), cellId(c, 6)); });
      SVC.forEach(function (x, c) { if (s >= 2 + c) on = on.concat(col(c)); });
      if (s >= 5) { on.push('asec-sr-nl'); SVC.forEach(function (x, c) { on.push('asec-sr-n' + c); }); }
      if (s >= 8) on.push('asec-sr-moral');
      K.paint(a, on);
      var top = [];
      SVC.forEach(function (x, c) { top.push(cellId(c, 0), cellId(c, 1)); });
      if (s >= 6 && s <= 7) { a.add(top, 'glow'); a.add(['asec-sr-l0', 'asec-sr-l1'], 'glow'); }
      else { a.rm(top, 'glow'); a.rm(['asec-sr-l0', 'asec-sr-l1'], 'glow'); }
      tone(a, ['asec-sr-l0', 'asec-sr-l1'], s >= 6 ? 'red' : '');
      tone(a, 'asec-sr-n', NOTES[s][0]);
      a.text('asec-sr-nt', NOTES[s][1]);
    };
    S.push({
      level: 'core', id: 'shared-resp', title: '責任共有モデル', pillar: '基本', file: 'shared_responsibility.py',
      tag: 'AWS はクラウドそのものを守り、<b>あなた</b> はデータ、アクセス設定、動かすものすべてを守ります。分担はサービスによって変わります。',
      code: [
        '# Who secures what? (simplified shared responsibility)',
        'LAYERS = ["Customer data", "IAM users, roles, policies",',
        '          "Your code or DB setup", "Guest OS patching",',
        '          "Runtime / engine updates", "Hosts and hypervisor",',
        '          "Data centres and hardware"]',
        'OWNER = {            # Y = you, A = AWS, S = shared',
        '    "EC2":    "YYYYYAA",',
        '    "RDS":    "YYYASAA",',
        '    "Lambda": "YYYASAA",',
        '}',
        'def your_load(service):',
        '    o = OWNER[service]',
        '    return o.count("Y") + 0.5 * o.count("S")',
        'for s in OWNER:',
        '    print(s, your_load(s))   # EC2 5.0, RDS 3.5, Lambda 3.5',
        '# Always yours: data and access (rows 0 and 1)',
        'assert all(OWNER[s][:2] == "YY" for s in OWNER)'
      ].join('\n'),
      html: html,
      steps: [
        { line: [1, 2, 3, 4], say: 'クラウドのワークロードのレイヤーを思い浮かべます。上は <b>データ</b>、下は <b>データセンター</b> です。', run: function (a) { render(a, 0); }, wait: 3200 },
        { line: [3, 4], say: '下の部分は常に AWS の担当です。建物、ハードウェア、ハイパーバイザー。これが <b>クラウドのセキュリティ</b> です。', run: function (a) { render(a, 1); }, wait: 3200 },
        { line: [6], say: '<b>EC2</b> では仮想サーバーを使います。OS、ランタイム、コードのパッチはあなた。7 レイヤーのうち 5 つがあなたの担当です。', run: function (a) { render(a, 2); a.flash(col(0)); }, wait: 3400 },
        { line: [7], say: '<b>RDS</b> では OS のパッチは AWS。エンジンの更新は <b>共有</b> で、AWS が適用し、時期はあなたが決めます。', run: function (a) { render(a, 3); a.flash(col(1)); }, wait: 3400 },
        { line: [8], say: '<b>Lambda</b> で持ち込むのはコードだけ。サーバーの運用とマネージドランタイムのパッチは AWS です。', run: function (a) { render(a, 4); a.flash(col(2)); }, wait: 3200 },
        { line: [10, 11, 12, 13, 14], say: '自分の行を数えると、EC2 は <b>5</b>、RDS と Lambda は <b>3.5</b>。マネージドサービスは仕事を肩代わりします。', run: function (a) { render(a, 5); }, wait: 3200 },
        { line: [15, 16], say: '2 行は決して動きません。<b>データ</b> と <b>誰がアクセスできるか</b>。これが <b>クラウドの中のセキュリティ</b> で、常にあなたの担当です。', run: function (a) { render(a, 6); }, wait: 3600 },
        { line: [15, 16], say: '公開バケットや漏れたアクセスキーは <b>あなた</b> の行の設定なので、AWS が代わりに直すことはできません。', run: function (a) { render(a, 7); }, wait: 3400 },
        { line: [0], say: 'サービスごとに自分の行を確かめ、まずそこを守ります。', run: function (a) { render(a, 8); }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. How IAM decides ======================= */
  (function () {
    var K = ASEC.kit();
    var POL = [['Allow', 's3:GetObject', 'arn:aws:s3:::kite-reports/*'],
      ['Allow', 's3:*', 'arn:aws:s3:::kite-reports/*'],
      ['Deny', 's3:DeleteObject', '*']];
    var REQ = [['s3:GetObject', 'arn:aws:s3:::kite-reports/q3.csv'],
      ['s3:DeleteObject', 'arn:aws:s3:::kite-reports/q3.csv'],
      ['s3:GetObject', 'arn:aws:s3:::kite-payroll/jan.csv']];
    var hits = function (q) { return range(POL.length).filter(function (i) { return ASEC.glob(POL[i][1], q[0]) && ASEC.glob(POL[i][2], q[1]); }); };
    var decide = function (q) {
      var h = hits(q).map(function (i) { return POL[i][0]; });
      return h.indexOf('Deny') >= 0 ? 'xd' : h.indexOf('Allow') >= 0 ? 'ok' : 'id';
    };
    var RES = REQ.map(decide);
    if (RES.join() !== 'ok,xd,id' || hits(REQ[0]).join() !== '0,1' || hits(REQ[1]).join() !== '1,2' || hits(REQ[2]).length)
      throw new Error('iam-eval: data');
    var LBL = { ok: 'ALLOW', xd: 'DENY（明示的）', id: 'DENY (implicit)' };
    var TN = { ok: 'green', xd: 'red', id: 'gray' };
    var html = '';
    html += K.it('asec-ie-pl', 16, 40, 'Mika のポリシー · ロール <b>analyst</b>', { cls: 'asec-lbl' });
    POL.forEach(function (p, i) {
      html += K.it('asec-ie-p' + i, 16, 66 + i * 50, '<span class="asec-tag ' + (p[0] === 'Deny' ? 'red' : 'green') + '">' + p[0] + '</span> <code>' + p[1] + '</code><br><code>' + p[2] + '</code>',
        { w: 360, h: 44, cls: 'asec-box' });
    });
    html += K.it('asec-ie-q', 16, 236, '<span class="asec-h">リクエスト</span><code id="asec-ie-qa"></code><br><code id="asec-ie-qr"></code>', { w: 360, cls: 'asec-box blue' });
    var GATES = ['1 · 明示的な <b>Deny</b> が一致？', '2 · <b>Allow</b> が一致？', '3 · 一致なし: <b>暗黙的な拒否</b>'];
    GATES.forEach(function (g, i) {
      html += K.it('asec-ie-g' + i, 420, 40 + i * 70, g + ' <b id="asec-ie-g' + i + 'v"></b>', { w: 364, h: 52, cls: 'asec-gate' });
    });
    html += K.it('asec-ie-r', 420, 252, '<span id="asec-ie-rt"></span>', { w: 364, cls: 'asec-res' });
    REQ.forEach(function (q, i) {
      html += K.it('asec-ie-s' + i, 16, 316 + i * 26, '<span class="asec-c m" style="width:190px">' + q[0] + ' · ' + q[1].split(':::')[1].split('/')[0] + '</span>' +
        '<span class="asec-tag ' + TN[RES[i]] + '">' + LBL[RES[i]] + '</span>', { w: 380, h: 22, cls: 'asec-row' });
    });
    html += K.it('asec-ie-n', 420, 316, '<span id="asec-ie-nt"></span>', { w: 364, cls: 'asec-note' });
    html += K.moral('asec-ie-moral', '既定は拒否 · 明示的な Deny は必ず勝つ · Allow は隙間を埋めるだけ');

    var pid = range(POL.length).map(function (i) { return 'asec-ie-p' + i; });
    var gid = ['asec-ie-g0', 'asec-ie-g1', 'asec-ie-g2'];
    /* which request is on stage per step, and which gate answers */
    var QS = [0, -1, 0, 1, 2, -1, -1, 1, -1];
    var NOTE = {
      0: ['amber', 'ポリシーが <b>1 つもない</b> と、単純な読み取りさえ拒否されます。ポリシーが許可するまで、何も許されません。'],
      6: ['blue', '実際の AWS にはほかのポリシーもあります。<b>SCP</b>、<b>リソースポリシー</b>、<b>アクセス許可の境界</b>、<b>セッションポリシー</b>。そのどれか <b>1 つ</b> でも明示的な Deny があれば、それが勝ちます。'],
      7: ['purple', '順番は関係ありません。IAM はまず一致するステートメントを <b>すべて</b> 集め、それからルールを当てはめます。']
    };
    var render = function (a, s) {
      var on = ['asec-ie-g0', 'asec-ie-g1', 'asec-ie-g2'];
      if (s >= 1) on = on.concat(pid, ['asec-ie-pl']);
      var qi = QS[s];
      if (qi >= 0) on.push('asec-ie-q', 'asec-ie-r');
      if (s >= 5 && s !== 7) on.push('asec-ie-s0', 'asec-ie-s1', 'asec-ie-s2');
      var nn = NOTE[s];
      if (nn) on.push('asec-ie-n');
      if (s >= 8) on.push('asec-ie-moral');
      K.paint(a, on);
      a.rm(pid, 'glow dim'); tone(a, pid, '');
      tone(a, gid, ''); a.rm(gid, 'glow dim');
      gid.forEach(function (g) { a.text(g + 'v', ''); });
      /* policy order: step 7 moves the Deny to the top */
      var order = s === 7 ? [1, 2, 0] : [0, 1, 2];
      POL.forEach(function (p, i) { a.move('asec-ie-p' + i, 16, 66 + order[i] * 50); });
      if (nn) { tone(a, 'asec-ie-n', nn[0]); a.text('asec-ie-nt', nn[1]); }
      if (qi < 0) return;
      var q = REQ[qi], r = s === 0 ? 'id' : RES[qi], h = s === 0 ? [] : hits(q);
      a.text('asec-ie-qa', q[0]); a.text('asec-ie-qr', q[1]);
      if (s >= 1) pid.forEach(function (id, i) {
        if (h.indexOf(i) >= 0) { a.add(id, 'glow'); tone(a, id, POL[i][0] === 'Deny' ? 'red' : 'green'); } else a.add(id, 'dim');
      });
      var gate = r === 'xd' ? 0 : r === 'ok' ? 1 : 2;
      gid.forEach(function (g, i) {
        if (i < gate) { a.text(g + 'v', '✗'); a.add(g, 'dim'); }
        else if (i === gate) { a.text(g + 'v', i < 2 ? '✓' : ''); a.add(g, 'glow'); tone(a, g, TN[r]); }
        else a.add(g, 'dim');
      });
      a.text('asec-ie-rt', LBL[r]);
      tone(a, 'asec-ie-r', TN[r]);
    };
    S.push({
      level: 'core', id: 'iam-eval', title: 'IAM はどう判断するか', pillar: 'ID 管理', file: 'iam_eval.py',
      tag: 'AWS へのリクエストは <b>既定で拒否</b> されます。<b>Allow</b> が開け、どこかに <b>明示的な Deny</b> があれば、ほかに何があっても閉じます。',
      code: [
        '# How IAM decides (simplified: one account, identity policies)',
        'from fnmatch import fnmatchcase',
        'POLICIES = [  # effect, action, resource',
        '    ("Allow", "s3:GetObject", "arn:aws:s3:::kite-reports/*"),',
        '    ("Allow", "s3:*",         "arn:aws:s3:::kite-reports/*"),',
        '    ("Deny",  "s3:DeleteObject", "*"),',
        ']',
        'def decide(action, resource):',
        '    hits = [e for e, a, r in POLICIES',
        '            if fnmatchcase(action, a) and fnmatchcase(resource, r)]',
        '    if "Deny" in hits:',
        '        return "DENY (explicit)"',
        '    if "Allow" in hits:',
        '        return "ALLOW"',
        '    return "DENY (implicit)"',
        'print(decide("s3:GetObject", "arn:aws:s3:::kite-reports/q3.csv"))',
        'print(decide("s3:DeleteObject", "arn:aws:s3:::kite-reports/q3.csv"))',
        'print(decide("s3:GetObject", "arn:aws:s3:::kite-payroll/jan.csv"))'
      ].join('\n'),
      html: html,
      steps: [
        { line: [14], say: 'ゼロから始めます。ポリシーがなければ、IAM はすべてのリクエストに <b>拒否</b> と答えます。これを <b>暗黙的な拒否</b> と呼びます。', run: function (a) { render(a, 0); }, wait: 3200 },
        { line: [2, 3, 4, 5, 6], say: 'Mika のロールには 3 つのステートメントがあります。レポート用バケットへの <b>Allow</b> が 2 つ、すべての削除への <b>Deny</b> が 1 つです。', run: function (a) { render(a, 1); }, wait: 3400 },
        { line: [7, 8, 9, 12, 13, 15], say: '彼女は <code>q3.csv</code> を読みます。Allow が 2 つ一致し、Deny は一致しないので、答えは <b>ALLOW</b> です。', run: function (a) { render(a, 2); }, wait: 3400 },
        { line: [10, 11, 16], say: '彼女は削除を試みます。<code>s3:*</code> は許可しますが、<b>明示的な Deny</b> も一致し、Deny は必ず勝ちます。', run: function (a) { render(a, 3); }, wait: 3600 },
        { line: [14, 17], say: '彼女は給与のバケットを読みます。一致するステートメントが 1 つもないので、既定が適用されます。<b>暗黙的な拒否</b> です。', run: function (a) { render(a, 4); }, wait: 3400 },
        { line: [15, 16, 17], say: '3 つのリクエストに 3 つの答え。Allow は既定の拒否の <b>隙間を埋める</b> だけで、Deny に勝つことはありません。', run: function (a) { render(a, 5); }, wait: 3200 },
        { line: [0], say: '実際の AWS では複数のポリシーがまとめて確認され、<b>どれか 1 つの Deny</b> でリクエストは終わります。', run: function (a) { render(a, 6); }, wait: 3600 },
        { line: [8, 9], say: 'Deny を先頭に移しても何も変わりません。IAM は判断の前に、一致するステートメントを <b>すべて</b> 集めます。', run: function (a) { render(a, 7); }, wait: 3400 },
        { line: [10, 12, 14], say: '覚えるルールは 3 つ、この順番で: 明示的な Deny、次に Allow、最後に既定の拒否。', run: function (a) { render(a, 8); }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Roles and temporary credentials ======================= */
  (function () {
    var K = ASEC.kit();
    var DAYS = 90, LEAK = 30, FOUND = 75, SESSION_S = 3600;
    var KEY_H = (FOUND - LEAK) * 24, ROLE_H = SESSION_S / 3600;
    var ZOOM_H = 6, ZLEAK = 2.4;                       /* zoom window of 6 hours; leak 2.4 h in */
    var Z_LEFT = Math.ceil(ZLEAK) - ZLEAK;            /* time left in that session */
    if (KEY_H !== 1080 || ROLE_H !== 1 || KEY_H / ROLE_H !== 1080 || Math.abs(Z_LEFT - 0.6) > 1e-9) throw new Error('temp-creds: data');
    var X0 = 120, X1 = 770, dx = function (d) { return X0 + (X1 - X0) * d / DAYS; }, zx = function (h) { return X0 + (X1 - X0) * h / ZOOM_H; };
    var html = '';
    html += K.it('asec-tc-l0', 16, 62, '<b>IAM ユーザー</b><br>アクセスキー', { w: 96, cls: 'asec-lbl' });
    html += K.it('asec-tc-l1', 16, 162, '<b>IAM ロール</b><br>STS セッション', { w: 96, cls: 'asec-lbl' });
    html += K.it('asec-tc-k', X0, 70, '', { w: X1 - X0, h: 22, cls: 'asec-seg blue' });
    html += K.it('asec-tc-kt', X0, 40, '<code>AKIA…</code> 長期キー: 誰かがローテーションするまで有効', { cls: 'asec-lbl' });
    html += K.it('asec-tc-r', X0, 170, '', { w: X1 - X0, h: 22, cls: 'asec-seg green', style: 'background:repeating-linear-gradient(90deg,var(--green) 0 9px,transparent 9px 12px)' });
    html += K.it('asec-tc-rt', X0, 140, '<code>ASIA…</code> + セッショントークン: 1 時間ごとに失効し、自動で更新', { cls: 'asec-lbl' });
    html += K.it('asec-tc-ax', X0, 214, '', { w: X1 - X0, h: 2, cls: 'asec-seg gray' });
    [[0, '0 日目'], [30, '30 日目'], [60, '60 日目'], [90, '90 日目']].forEach(function (d, i) { html += K.it('asec-tc-t' + i, dx(d[0]) - 30, 222, d[1], { w: 60, cls: 'asec-lbl asec-center' }); });
    html += K.it('asec-tc-m0', dx(LEAK), 56, '<b>漏えい</b>', { h: 150, cls: 'asec-mark red' });
    html += K.it('asec-tc-m1', dx(FOUND), 56, '<b>発見</b>', { h: 150, cls: 'asec-mark amber' });
    html += K.it('asec-tc-kx', dx(LEAK), 70, '', { w: dx(FOUND) - dx(LEAK), h: 22, cls: 'asec-seg red' });
    html += K.it('asec-tc-kxt', dx(LEAK) + 6, 96, '攻撃者が <b>45 日 = 1,080 時間</b> 使える', { cls: 'asec-lbl' });
    html += K.it('asec-tc-rx', dx(LEAK), 166, '', { w: 4, h: 30, cls: 'asec-seg red' });
    html += K.it('asec-tc-rxt', dx(LEAK) + 8, 196, '<b>≤ 1 h</b>', { cls: 'asec-lbl' });
    /* zoom: six one-hour sessions */
    html += K.it('asec-tc-zl', 16, 282, '<b>拡大</b><br>6 時間', { w: 96, cls: 'asec-lbl' });
    var SESS = ['セッション 1', 'セッション 2', 'セッション 3', 'セッション 4', 'セッション 5', 'セッション 6'];
    range(ZOOM_H).forEach(function (h) {
      html += K.it('asec-tc-z' + h, zx(h) + 2, 286, SESS[h], { w: zx(1) - zx(0) - 4, h: 30, cls: 'asec-box green asec-center' });
    });
    html += K.it('asec-tc-zx', zx(ZLEAK), 322, '', { w: zx(Math.ceil(ZLEAK)) - zx(ZLEAK), h: 10, cls: 'asec-seg red' });
    html += K.it('asec-tc-zxt', zx(ZLEAK), 338, '2.4 時間目に盗まれ → 3.0 時間目に失効（<b>36 分</b>）', { cls: 'asec-lbl' });
    html += K.it('asec-tc-c0', 120, 282, '<span class="asec-h">長期キー</span><span class="asec-big">1,080 時間</span>', { w: 200, cls: 'asec-box red asec-center' });
    html += K.it('asec-tc-c1', 340, 282, '<span class="asec-h">ロールのセッション</span><span class="asec-big">≤ 1 時間</span>', { w: 200, cls: 'asec-box green asec-center' });
    html += K.it('asec-tc-c2', 560, 282, '<span class="asec-h">差</span><span class="asec-big">1,080 分の 1</span>', { w: 210, cls: 'asec-box purple asec-center' });
    var CH = [['EC2', 'IMDSv2 経由のインスタンスプロファイル'], ['Lambda', '実行ロール'], ['ECS', 'タスクロール'], ['人', 'IAM Identity Center + MFA']];
    CH.forEach(function (c, i) {
      html += K.it('asec-tc-h' + i, 16 + i * 194, 282, '<span class="asec-h">' + c[0] + '</span>' + c[1], { w: 184, h: 58, cls: 'asec-box blue' });
    });
    html += K.moral('asec-tc-moral', 'コードと人にはキーではなくロールを。失効する認証情報が被害を小さくする');
    var zid = range(ZOOM_H).map(function (h) { return 'asec-tc-z' + h; });
    var render = function (a, s) {
      var on = ['asec-tc-l0', 'asec-tc-l1', 'asec-tc-ax', 'asec-tc-t0', 'asec-tc-t1', 'asec-tc-t2', 'asec-tc-t3'];
      if (s >= 1) on.push('asec-tc-k', 'asec-tc-kt');
      if (s >= 2) on.push('asec-tc-r', 'asec-tc-rt');
      if (s >= 3) on.push('asec-tc-m0');
      if (s >= 4) on.push('asec-tc-m1', 'asec-tc-kx', 'asec-tc-kxt');
      if (s >= 5) on.push('asec-tc-rx', 'asec-tc-rxt');
      if (s === 5) on = on.concat(zid, ['asec-tc-zl', 'asec-tc-zx', 'asec-tc-zxt']);
      if (s === 6) on.push('asec-tc-c0', 'asec-tc-c1', 'asec-tc-c2');
      if (s >= 7) on.push('asec-tc-h0', 'asec-tc-h1', 'asec-tc-h2', 'asec-tc-h3');
      if (s >= 8) on.push('asec-tc-moral');
      K.paint(a, on);
      zid.forEach(function (id, h) { tone(a, id, h === Math.floor(ZLEAK) ? 'red' : 'green'); });
    };
    S.push({
      level: 'core', id: 'temp-creds', title: 'ロールと一時的な認証情報', pillar: 'ID 管理', file: 'credentials.py',
      tag: '長期のアクセスキーは、誰かがローテーションするまで使えます。<b>ロール</b> は自動で失効する <b>一時的な認証情報</b> を発行するので、漏れても被害はずっと小さくなります。',
      code: [
        '# How long is a stolen credential useful? (fictional incident)',
        'LEAK_DAY, FOUND_DAY = 30, 75',
        '',
        '# IAM user access key (AKIA...): valid until someone rotates it',
        'key_window_h = (FOUND_DAY - LEAK_DAY) * 24',
        '',
        '# Role session from STS AssumeRole (ASIA...): expires by itself',
        'SESSION_S = 3600            # default 1 hour (15 min to 12 h)',
        'role_window_h = SESSION_S / 3600',
        '',
        'print(key_window_h)                  # 1080',
        'print(role_window_h)                 # 1.0',
        'print(key_window_h / role_window_h)  # 1080.0',
        '',
        '# Workloads: EC2 instance profile, Lambda execution role',
        '# People: IAM Identity Center + MFA, no long-lived keys'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0], say: 'プログラムに AWS へのアクセスを与える 2 つの方法を、同じ 90 日のタイムラインで比べます。<b>IAM ユーザーのキー</b> と <b>IAM ロール</b> です。', run: function (a) { render(a, 0); }, wait: 3000 },
        { line: [3], say: 'IAM ユーザーの <b>アクセスキー</b>（<code>AKIA</code> で始まる）は失効しません。人がローテーションするか削除するまで使えます。', run: function (a) { render(a, 1); }, wait: 3400 },
        { line: [6, 7], say: '<b>ロール</b> は STS を通じて引き受けます。キー（<code>ASIA…</code>）、シークレット、<b>セッショントークン</b> が返り、既定では 1 時間で失効します。', run: function (a) { render(a, 2); }, wait: 3600 },
        { line: [1], say: '30 日目、開発者が認証情報入りの設定ファイルを公開リポジトリに push します。ボットは数分でこれを見つけます。', run: function (a) { render(a, 3); a.flash('asec-tc-m0'); }, wait: 3400 },
        { line: [1, 4, 10], say: '長期キーは、75 日目に漏えいが見つかるまで使え続けます。<b>45 日、1,080 時間</b> のアクセスです。', run: function (a) { render(a, 4); }, wait: 3600 },
        { line: [7, 8, 11], say: '盗まれたセッショントークンは、そのセッションが終わると使えなくなります。2.4 時間目に盗まれても、36 分後には無力です。', run: function (a) { render(a, 5); }, wait: 3600 },
        { line: [10, 11, 12], say: '同じ漏えいでも被害はまったく違います。ロールなら露出の時間は <b>1,080 分の 1</b> です。', run: function (a) { render(a, 6); }, wait: 3400 },
        { line: [14, 15], say: 'ワークロードにはロールが組み込まれています。<b>インスタンスプロファイル</b>、<b>実行ロール</b>、<b>タスクロール</b>。人は <b>IAM Identity Center</b> と MFA でサインインします。', run: function (a) { render(a, 7); }, wait: 3800 },
        { line: [14, 15], say: '目安: アクセスキーを作ろうとしたら、まず代わりにどのロールで済むかを考えます。', run: function (a) { render(a, 8); }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'shared-resp': {
      facts: [['クラウドのセキュリティ', 'AWS: 施設、ハードウェア、ホスト、ハイパーバイザー、マネージドサービス自体'],
        ['クラウドの中のセキュリティ', 'あなた: データ、IAM、ネットワーク設定、暗号化の選択、自分のコード、（EC2 なら）OS'],
        ['マネージドサービス', 'AWS がより多くのレイヤーを運用する（RDS、Lambda、S3）。パッチは減るが、データとアクセスはあなたの担当のまま'],
        ['AWS Artifact', 'AWS が自社側の証拠として監査レポート（SOC、ISO）を公開している場所']],
      pitfalls: ['「AWS にあるから安全」と思い込むこと。バケットを公開してしまうのを AWS は止められません。',
        'EC2 のゲスト OS のパッチは、自社のデータセンターのサーバーと同じく自分の担当だと忘れること。',
        'AWS の監査レポートを自社のコントロールの証拠として使うこと。カバーしているのは AWS 側だけです。'],
      uses: ['EC2、コンテナ、サーバーレスから選ぶときに、誰が何にパッチを当てるかを決める。',
        '顧客のセキュリティ質問票に答える: どのコントロールが AWS から来て、どれが自社チームのものか。'],
      interview: [{ q: '責任共有モデルを 1 分で説明してください。', a: 'AWS はサービスを動かすインフラを守り、顧客はその上に作るもの・保存するものを守ります。データ、ID、設定、そして自分でサーバーを動かすなら OS です。サービスがマネージドになるほど AWS の担当は増えますが、データとアクセスは常に顧客の担当です。' },
        { q: 'RDS データベースの OS にパッチを当てるのは誰ですか？', a: 'AWS です。それでも顧客は、メンテナンスの時間帯を選び、エンジンのメジャーバージョンを上げ、ユーザー、ネットワークアクセス、暗号化を管理します。' }]
    },
    'iam-eval': {
      facts: [['暗黙的な拒否', 'リクエストを許可するステートメントがないときの既定の答え'],
        ['明示的な拒否', '一致した Deny ステートメント。すべての Allow より優先される'],
        ['ステートメント', 'Effect + Action + Resource（+ 任意の Condition）'],
        ['ポリシーの種類', 'ID、リソース、SCP、アクセス許可の境界、セッションポリシー、ACL']],
      pitfalls: ['<code>s3:*</code> のような広い Allow が Deny に勝てると思うこと。決して勝てません。',
        'ステートメントの順番が効くと思うこと。IAM はまず一致をすべて集めます。',
        'アカウントをまたぐ場合は両側の許可が必要だと忘れること。呼び出し元の ID ポリシーとリソースポリシーの両方です。'],
      uses: ['どのチームのポリシーでも取り消せないガードの Deny（たとえばバックアップの削除）を加える。',
        'AccessDenied のエラーを読む: 明示的な Deny だったのか、何も許可していなかったのか。'],
      interview: [{ q: 'AdministratorAccess を持つユーザーがバケットを削除できません。なぜですか？', a: 'どこかのポリシーに一致する明示的な Deny があります。たとえば SCP、アクセス許可の境界、バケットポリシーです。明示的な Deny はどの Allow にも勝ちます。' },
        { q: '暗黙的な拒否と明示的な拒否の違いは？', a: '暗黙的な拒否は、何もリクエストを許可していないという意味で、Allow を加えれば直ります。明示的な拒否は Deny ステートメントが一致したという意味で、どの Allow でも直らず、Deny を変える必要があります。' }]
    },
    'temp-creds': {
      facts: [['AKIA…', '長期アクセスキー ID の接頭辞（IAM ユーザーまたはルート）'],
        ['ASIA…', 'STS が発行する一時的なアクセスキー ID の接頭辞'],
        ['AssumeRole', '一時的な認証情報を返す STS の呼び出し。15 分からロールの上限（最大 12 時間）まで'],
        ['インスタンスプロファイル', 'EC2 インスタンスにロールを与える。SDK がインスタンスメタデータサービスから認証情報を取得・更新する'],
        ['IMDSv2', 'セッション方式のメタデータサービス。SSRF による認証情報の窃取をずっと難しくする']],
      pitfalls: ['ロールを付ける代わりに、アクセスキーを EC2 インスタンスやコンテナにコピーすること。',
        'ルートユーザーのアクセスキーを作ること。ルートには MFA を付け、アクセスキーは一切持たせません。',
        '漏れたキーを、何をしたか確かめる前に削除すること。まず無効化し、それから調査します。'],
      uses: ['キーをシークレットとして保存する代わりに、OIDC でデプロイ用ロールを引き受ける CI パイプライン。',
        '開発者が IAM Identity Center でサインインし、アカウントごとに短いセッションを得る。'],
      interview: [{ q: 'なぜロールはアクセスキーより安全なのですか？', a: 'ロールの認証情報は一時的で自動的に更新されるので、盗まれた写しはすぐに失効します。長期キーは誰かがローテーションするまで有効で、数週間から数か月さらされることがよくあります。' },
        { q: '設定にキーを書かずに、EC2 上のコードはどうやって認証情報を得るのですか？', a: 'ロール付きのインスタンスプロファイルをアタッチします。SDK がインスタンスメタデータサービス（IMDSv2 を使う）から一時的な認証情報を読み、失効前に更新します。' }]
    }
  });
})();
