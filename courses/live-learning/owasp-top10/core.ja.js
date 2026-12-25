/* OWASP Top 10 Hands-on track: Foundations lessons (level 'core') plus the helpers every level uses (window.OWT).
 * The Top 10 as a map · SQL injection · broken access control (IDOR) · cross-site scripting.
 * Stage is 800 x 450 px. Step `line` numbers are found by text in `code` with match() (code is never translated).
 * Every step paints its full end state: spec lists what is visible at step k and state() sets every value,
 * so jumping lands on the same picture as playback. Every class and id starts with owt- (CSS: core.css).
 * People, companies, domains and figures are fictional examples. Code is Python 3, standard library only. */
(function () {
  'use strict';
  var I = LL.item;
  var OWT = window.OWT = {};
  OWT.TONES = 'gray blue green red amber purple';
  OWT.tone = function (a, ids, t) { a.rm(ids, OWT.TONES); if (t) a.add(ids, t); };
  OWT.moral = function (id, text) { return I(id, 0, 400, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* a card with a small key line on top */
  OWT.box = function (id, x, y, w, key, body, tn, h) {
    return I(id, x, y, '<span class="owt-k">' + key + '</span>' + body, { w: w, h: h, cls: 'owt-box ' + (tn || 'gray') + ' hidden' });
  };
  OWT.note = function (id, x, y, w, html, tn) { return I(id, x, y, html, { w: w, cls: 'owt-note ' + (tn || 'gray') + ' hidden' }); };
  OWT.row = function (id, x, y, w, html, tn, h) { return I(id, x, y, html, { w: w, h: h || 30, cls: 'owt-row ' + (tn || 'gray') + ' hidden' }); };
  OWT.yen = function (n) { return '¥' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  OWT.comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* spec: [from, to, ids] with `to` exclusive. lines(match) returns the code lines of each step. */
  OWT.steps = function (sc, o) {
    var code = sc.code.split('\n');
    var match = function () {
      var out = [];
      for (var i = 0; i < arguments.length; i++) {
        var k = -1;
        for (var j = 0; j < code.length; j++) if (code[j].indexOf(arguments[i]) >= 0) { k = j; break; }
        if (k < 0) throw new Error('owt ' + sc.id + ': code line not found: ' + arguments[i]);
        out.push(k);
      }
      return out;
    };
    var lines = o.lines(match);
    if (lines.length !== o.says.length) throw new Error('owt ' + sc.id + ': lines/says mismatch');
    var list = function (s) { return Array.isArray(s[2]) ? s[2] : s[2].split(' '); };
    var all = [];
    o.spec.forEach(function (s) { list(s).forEach(function (id) { if (all.indexOf(id) < 0) all.push(id); }); });
    return o.says.map(function (say, k) {
      return {
        line: lines[k], say: say, wait: (o.waits && o.waits[k]) || 3800,
        run: function (a) {
          var on = [];
          o.spec.forEach(function (s) { if (k >= s[0] && k < s[1]) on = on.concat(list(s)); });
          var off = all.filter(function (id) { return on.indexOf(id) < 0; });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          if (o.state) o.state(a, k);
        }
      };
    });
  };
  var tone = OWT.tone, box = OWT.box, note = OWT.note, row = OWT.row, moral = OWT.moral;

  var S = [];

  /* ======================= 1. The Top 10 as a map ======================= */
  var TOP10 = [
    ['A01', 'アクセス制御の不備'], ['A02', '暗号化の失敗'], ['A03', 'インジェクション'],
    ['A04', '安全でない設計'], ['A05', 'セキュリティ設定のミス'], ['A06', '脆弱で古いコンポーネント'],
    ['A07', '識別と認証の失敗'], ['A08', 'ソフトウェアとデータの完全性の失敗'],
    ['A09', 'セキュリティログとモニタリングの失敗'], ['A10', 'サーバーサイドリクエストフォージェリ']
  ];
  /* feature, category index, step at which it is mapped */
  var MAP_F = [
    ['検索ボックスが SQL を組み立てる', 2, 2], ['注文ページ /orders/{id}', 0, 3], ['ログインフォーム、試行回数無制限', 6, 4],
    ['パスワードを高速ハッシュで保存', 1, 4], ['管理画面、初期パスワード', 4, 5], ['画像ライブラリ、3 年前の版', 5, 5],
    ['プラグイン自動更新、署名なし', 7, 6], ['誰も読まないログイン記録', 8, 6], ['1 人あたりの上限がないクーポン', 3, 7],
    ['任意の URL からアバター取得', 9, 7]
  ];
  var MAP_HIT = [];
  MAP_F.forEach(function (f) { if (MAP_HIT.indexOf(f[1]) < 0) MAP_HIT.push(f[1]); });
  if (TOP10.length !== 10 || MAP_F.length !== 10 || MAP_HIT.length !== 10) throw new Error('top10-map: data');
  var mapRows = MAP_F.map(function (f, i) { return 'owt-mp-f' + i; });
  var mapTiles = TOP10.map(function (t, i) { return 'owt-mp-t' + i; });
  var MAP_TN = ['red', 'purple', 'amber', 'blue', 'gray', 'blue', 'green', 'purple', 'amber', 'red'];

  var mp = {
    level: 'core', id: 'top10-map', title: '地図としての OWASP Top 10', pillar: '基礎', file: 'top10_map.py',
    tag: 'OWASP Top 10 は、個々のバグの一覧ではなく<b>リスクのカテゴリ</b>のランキングです。アプリの機能を当てはめると、どこから見るべきかが分かります。',
    code: [
      '# Sakura Ticket · map features to the OWASP Top 10 (2021)',
      'TOP10 = ["A01 Access Control", "A02 Crypto", "A03 Injection",',
      '         "A04 Insecure Design", "A05 Misconfig", "A06 Old Components",',
      '         "A07 Auth", "A08 Integrity", "A09 Logging", "A10 SSRF"]',
      'FEATURES = {',
      '    "search box -> SQL": "A03",',
      '    "/orders/{id}": "A01",',
      '    "login form": "A07",',
      '    "stored passwords": "A02",',
      '    "admin default password": "A05",',
      '    "image library (old)": "A06",',
      '    "plugin auto-update": "A08",',
      '    "login logs unread": "A09",',
      '    "coupon rules": "A04",',
      '    "avatar from URL": "A10",',
      '}',
      'hit = set(FEATURES.values())',
      'print(len(hit), "of", len(TOP10))   # 10 of 10'
    ].join('\n'),
    html:
      I('owt-mp-fl', 20, 2, '<b>Sakura Ticket</b> · 機能', { cls: 'label hidden' }) +
      MAP_F.map(function (f, i) {
        return row('owt-mp-f' + i, 20, 24 + i * 34, 400, '<span class="owt-l">' + f[0] + '</span><span class="owt-tag" id="owt-mp-f' + i + 'g">–</span>', 'gray', 28);
      }).join('') +
      TOP10.map(function (t, i) {
        return I('owt-mp-t' + i, 440 + (i % 2) * 175, 24 + Math.floor(i / 2) * 68, '<b>' + t[0] + '</b>' + t[1], { w: 165, h: 58, cls: 'owt-tile hidden' });
      }).join('') +
      I('owt-mp-tl', 440, 2, 'OWASP Top 10 · <b>2021</b>', { cls: 'label hidden' }) +
      I('owt-mp-n', 440, 366, '<span class="chip green">10 カテゴリすべてに該当</span>', { cls: 'hidden' }) +
      moral('owt-mp-moral', 'Top 10 はレビューとテストの地図として使う。チェックリストのすべてではない'),
    steps: []
  };
  mp.steps = OWT.steps(mp, {
    spec: [[0, 9, ['owt-mp-tl'].concat(mapTiles)], [1, 9, ['owt-mp-fl'].concat(mapRows)], [8, 9, 'owt-mp-n owt-mp-moral']],
    lines: function (match) {
      return [match('TOP10 = ['), match('FEATURES = {'), match('search box'), match('/orders/'), match('login form', 'stored passwords'),
        match('admin default', 'image library'), match('plugin auto', 'login logs'), match('coupon rules', 'avatar from'), match('hit =', 'print(len')];
    },
    says: [
      '<b>OWASP Top 10</b> は、オープンな非営利のセキュリティコミュニティ OWASP が公開しています。Web アプリで最も重大な 10 の<b>リスクカテゴリ</b>を順位付けしたものです。これは 2021 年版です。',
      '各カテゴリの範囲は広いです。架空の小さなチケット販売サイト <b>Sakura Ticket</b> の機能を 10 個挙げてみましょう。',
      '検索ボックスはユーザーの文字列を SQL に連結します。信頼できない入力がインタープリターに届くのは <b>A03 インジェクション</b>です。',
      '/orders/1043 を /orders/1044 に変えると他人の注文が見えます。これは 2021 年の 1 位、<b>A01 アクセス制御の不備</b>です。',
      'ログインの推測を無制限に許すのは <b>A07</b>。高速ハッシュで保存したパスワードは <b>A02 暗号化の失敗</b>です。',
      '管理画面の初期パスワードは <b>A05 設定ミス</b>。既知の穴があるライブラリは <b>A06 古いコンポーネント</b>です。',
      '署名を確認せずに入れる更新は <b>A08 完全性</b>。誰も見ないログは <b>A09 ログとモニタリング</b>です。',
      '上限のないクーポンは設計の穴で <b>A04 安全でない設計</b>。ユーザーが指定した URL を何でも取得するのは <b>A10 SSRF</b>です。',
      '小さなアプリ 1 つで <b>10 カテゴリすべて</b>に当てはまります。新しい版では順位が変わるので、最新版は owasp.org で確認しましょう。'
    ],
    state: function (a, k) {
      MAP_F.forEach(function (f, i) {
        var on = k >= f[2];
        tone(a, 'owt-mp-f' + i, on ? MAP_TN[f[1]] : 'gray');
        a.text('owt-mp-f' + i + 'g', on ? TOP10[f[1]][0] : '–');
        if (on && k === f[2]) a.flash('owt-mp-f' + i);
      });
      TOP10.forEach(function (t, i) {
        var f = MAP_F.filter(function (x) { return x[1] === i; })[0];
        var on = k >= f[2];
        tone(a, 'owt-mp-t' + i, on ? MAP_TN[i] : 'gray');
        if (on && k === f[2]) a.flash('owt-mp-t' + i);
      });
    }
  });
  S.push(mp);

  /* ======================= 2. SQL injection ======================= */
  var SQ_USERS = [['aiko', 'aiko@example.test'], ['ben', 'ben@example.test'], ['chen', 'chen@example.test']];
  var sqBad = function (name) {        /* what the concatenated query does: name = '<x>' OR '1'='1' */
    var attack = name.indexOf("' OR '1'='1") >= 0;
    return SQ_USERS.filter(function (u) { return attack || u[0] === name; }).length;
  };
  var sqGood = function (name) { return SQ_USERS.filter(function (u) { return u[0] === name; }).length; };
  var SQ_ATK = "x' OR '1'='1";
  if (sqBad('aiko') !== 1 || sqBad(SQ_ATK) !== 3 || sqGood(SQ_ATK) !== 0 || sqGood('aiko') !== 1) throw new Error('sql-injection: data');
  var sqRows = SQ_USERS.map(function (u, i) { return 'owt-sq-r' + i; });
  var SQ_NORMAL = "SELECT email FROM users WHERE name = '<span class=\"owt-in\">aiko</span>'";
  var SQ_EVIL = "SELECT email FROM users WHERE name = '<span class=\"owt-in red\">x' OR '1'='1</span>'";
  var SQ_PARAM = 'SELECT email FROM users WHERE name = <span class="owt-in green">?</span>';

  var sq = {
    level: 'core', id: 'sql-injection', title: 'SQL インジェクション', pillar: 'A03 インジェクション', file: 'search.py',
    tag: 'ユーザーの文字列をクエリに貼り付けると、ユーザーは<b>クエリを書き換え</b>られます。プレースホルダーは値を別に送るので、値は<b>データ</b>のままです。',
    code: [
      'import sqlite3',
      'db = sqlite3.connect(":memory:")',
      'db.execute("CREATE TABLE users (name TEXT, email TEXT)")',
      'db.executemany("INSERT INTO users VALUES (?, ?)", [',
      '    ("aiko", "aiko@example.test"), ("ben", "ben@example.test"),',
      '    ("chen", "chen@example.test")])',
      '',
      'def find_bad(name):           # BAD: string concatenation',
      '    sql = "SELECT email FROM users WHERE name = \'" + name + "\'"',
      '    return db.execute(sql).fetchall()',
      '',
      'print(len(find_bad("aiko")))           # 1',
      'print(len(find_bad("x\' OR \'1\'=\'1")))   # 3: every row leaks',
      '# UNION SELECT can read other tables the same way',
      '',
      'def find_good(name):          # GOOD: placeholder',
      '    sql = "SELECT email FROM users WHERE name = ?"',
      '    return db.execute(sql, (name,)).fetchall()',
      '',
      'print(len(find_good("x\' OR \'1\'=\'1")))  # 0: just an odd name'
    ].join('\n'),
    html:
      box('owt-sq-form', 20, 20, 230, '検索フォーム · 名前', '<span class="owt-q" id="owt-sq-inp">aiko</span>', 'blue') +
      box('owt-sq-srv', 270, 20, 270, 'サーバーが SQL を組み立てる', '<span class="owt-q" id="owt-sq-sql">–</span>', 'gray') +
      I('owt-sq-dbl', 560, 6, 'テーブル <b>users</b>', { cls: 'label hidden' }) +
      SQ_USERS.map(function (u, i) {
        return row('owt-sq-r' + i, 560, 28 + i * 36, 220, '<span class="owt-l owt-mono">' + u[0] + '</span><span class="owt-v">' + u[1] + '</span>', 'gray', 30);
      }).join('') +
      box('owt-sq-res', 560, 150, 220, '返された行数', '<span class="owt-big" id="owt-sq-n">–</span>', 'gray') +
      note('owt-sq-cat', 20, 190, 520, '入力は<b>引用符の間</b>に貼り付けられます：<span class="owt-mono">"… name = \'" + name + "\'"</span>。ユーザーが打ったものは何でも SQL の一部になります。', 'amber') +
      note('owt-sq-why', 20, 190, 520, '入力の最初の引用符が<b>文字列を閉じます</b>。すると <span class="owt-mono">name = \'x\'</span> は偽でも、<span class="owt-mono">OR \'1\'=\'1\'</span> は<b>すべての行</b>で真になります。', 'red') +
      note('owt-sq-union', 20, 268, 520, '同じ手口で <span class="owt-mono">UNION SELECT</span> を使えば、パスワードハッシュなど<b>別のテーブル</b>も読めますし、別の文でデータを変更することもできます。', 'red') +
      box('owt-sq-fix', 20, 190, 520, 'プレースホルダー：クエリと値は別々に届く',
        '<span class="owt-q">' + SQ_PARAM + '</span><span class="owt-q">value: <span class="owt-in" id="owt-sq-val">' + SQ_ATK + '</span></span>', 'green') +
      note('owt-sq-id', 20, 318, 520, 'プレースホルダーがバインドするのは<b>値</b>だけです。テーブル名や列名（例：並べ替えの列）には<b>許可リスト</b>が必要です。', 'blue') +
      moral('owt-sq-moral', 'SQL を文字列から組み立てない。値はプレースホルダーで渡す'),
    steps: []
  };
  sq.steps = OWT.steps(sq, {
    spec: [[0, 9, ['owt-sq-form', 'owt-sq-srv', 'owt-sq-dbl', 'owt-sq-res'].concat(sqRows)], [1, 2, 'owt-sq-cat'],
      [3, 4, 'owt-sq-why'], [4, 6, 'owt-sq-why'], [5, 6, 'owt-sq-union'], [6, 9, 'owt-sq-fix'], [8, 9, 'owt-sq-id owt-sq-moral']],
    lines: function (match) {
      return [match('def find_bad', 'print(len(find_bad("aiko"'), match('sql = "SELECT email FROM users WHERE name = \''), match('find_bad("x'),
        match('find_bad("x'), match('find_bad("x', 'return db.execute(sql).'), match('UNION'), match('def find_good', 'WHERE name = ?"', '(name,)'),
        match('find_good("x'), match('def find_good')];
    },
    says: [
      'Sakura Ticket には名前検索があります。アイコが <b>aiko</b> と入力すると、サーバーがクエリを組み立て、データベースは <b>1 行</b>を返します。',
      'クエリの作り方を見てください：入力は + で <b>SQL の文字列に連結</b>されています。データベースには、どこがユーザー由来か区別できません。',
      '攻撃者は名前の代わりに <b>x\' OR \'1\'=\'1</b> と入力します。同じコードでも、まったく違う SQL になります。',
      '入力の引用符が<b>文字列を閉じ</b>、残りは SQL になります：すべての行で真になる条件です。',
      'その結果、クエリは <b>3 行中 3 行</b>すべてを返します。検索ボックス 1 つで、users テーブル全体が漏れました。',
      '<b>UNION SELECT</b> を使えば、同じボックスから別のテーブルも引き出せます。インジェクションとは、攻撃者がクエリの意味を変えてしまうことです。',
      '対策は<b>プレースホルダー</b>（?）。クエリの文字列は固定され、値は別にデータベースへ送られます。',
      '今度は同じ入力も、ただの変わった名前です。その名前のユーザーはいないので、<b>0 行</b>が返ります。値が SQL になることは決してありません。',
      'プレースホルダーをどこでも使いましょう（ORM はこれを代わりにやってくれます）。テーブル名や列名は<b>許可リスト</b>と照合します。'
    ],
    state: function (a, k) {
      var evil = k >= 2 && k < 6;
      a.text('owt-sq-inp', evil || k >= 6 ? SQ_ATK : 'aiko');
      tone(a, 'owt-sq-form', evil ? 'red' : 'blue');
      a.text('owt-sq-sql', k >= 6 ? SQ_PARAM : k >= 2 ? SQ_EVIL : SQ_NORMAL);
      tone(a, 'owt-sq-srv', k >= 6 ? 'green' : k >= 2 ? 'red' : k === 1 ? 'amber' : 'gray');
      var n = k <= 1 ? 1 : k >= 4 && k < 6 ? 3 : k >= 7 ? 0 : null;
      a.text('owt-sq-n', n === null ? '?' : String(n));
      tone(a, 'owt-sq-res', n === 3 ? 'red' : n === 1 || n === 0 ? 'green' : 'gray');
      SQ_USERS.forEach(function (u, i) {
        tone(a, 'owt-sq-r' + i, k <= 1 && i === 0 ? 'green' : k >= 4 && k < 6 ? 'red' : 'gray');
      });
      tone(a, 'owt-sq-val', k >= 7 ? 'green' : 'amber');
      if (k === 0) { a.send('owt-sq-form', 'owt-sq-srv', 'aiko'); a.later(700, function () { a.send('owt-sq-srv', 'owt-sq-r0', 'SQL'); }); }
      if (k === 2) a.send('owt-sq-form', 'owt-sq-srv', 'x\' OR…', 'bad');
      if (k === 4) a.flash(sqRows, 'shake');
      if (k === 6) { a.send('owt-sq-srv', 'owt-sq-dbl', 'クエリ'); a.later(450, function () { a.send('owt-sq-fix', 'owt-sq-dbl', '値', 'ok'); }); }
    }
  });
  S.push(sq);

  /* ======================= 3. Broken access control (IDOR) ======================= */
  var AC_INV = [[1043, 'mika', 12800], [1044, 'ren', 56000]];
  var acGet = function (user, id, check) {
    var inv = AC_INV.filter(function (r) { return r[0] === id; })[0];
    if (check && inv[1] !== user) return 403;
    return inv;
  };
  if (acGet('mika', 1044, false)[2] !== 56000 || acGet('mika', 1044, true) !== 403 || acGet('mika', 1043, true)[2] !== 12800) throw new Error('broken-access: data');
  var AC_EP = ['GET /invoices/{id}', 'PUT /invoices/{id}', 'DELETE /invoices/{id}', 'GET /invoices/{id}.pdf'];

  var ac = {
    level: 'core', id: 'broken-access', title: 'アクセス制御の不備', pillar: 'A01 アクセス制御', file: 'invoices.py',
    tag: 'ログインで分かるのは<b>誰</b>かです。それでもすべてのリクエストで、<b>何に</b>触れてよいかをサーバー側で、既定は拒否として確認しなければなりません。',
    code: [
      'INVOICES = {1043: ("mika", 12800), 1044: ("ren", 56000)}',
      '',
      'def get_invoice_bad(user, inv_id):   # BAD: trusts the URL',
      '    return INVOICES[inv_id]',
      '',
      'get_invoice_bad("mika", 1043)   # her own: fine',
      'get_invoice_bad("mika", 1044)   # ren\'s invoice leaks',
      '',
      'def get_invoice(user, inv_id):       # GOOD: check the owner',
      '    owner, amount = INVOICES[inv_id]',
      '    if owner != user:',
      '        raise PermissionError("403")  # deny by default',
      '    return owner, amount',
      '',
      '# test: user A asks for user B\'s invoice -> 403'
    ].join('\n'),
    html:
      box('owt-ac-br', 20, 20, 310, 'ブラウザ · mika でログイン中',
        '<div class="owt-url" id="owt-ac-url">/invoices/1043</div><div class="owt-q" id="owt-ac-view">–</div>', 'blue') +
      box('owt-ac-srv', 350, 20, 200, 'サーバーの確認', '<span class="owt-q" id="owt-ac-chk">–</span>', 'gray') +
      I('owt-ac-dbl', 570, 6, '請求書', { cls: 'label hidden' }) +
      AC_INV.map(function (r, i) {
        return row('owt-ac-r' + i, 570, 28 + i * 36, 210, '<span class="owt-l owt-mono">' + r[0] + ' · ' + r[1] + '</span><span class="owt-v">' + OWT.yen(r[2]) + '</span>', 'gray', 30);
      }).join('') +
      box('owt-ac-two', 20, 200, 530, '2 つの別々の質問',
        '<span class="owt-line"><b>認証</b>：あなたは誰？ → mika、パスワード OK</span><span class="owt-line"><b>認可</b>：mika は請求書 1044 を見てよい？ → <b>一度も確認せず</b></span>', 'amber') +
      note('owt-ac-curl', 20, 300, 530, 'リンクを隠すのは対策ではありません。誰でもリクエストを直接送れます：<span class="owt-mono">curl -b "session=…" https://ticket.example/invoices/1044</span>', 'red') +
      I('owt-ac-eps', 20, 200, '<span class="owt-k">ID を受け取るルートすべてに同じ確認が必要</span><div class="owt-chips">' +
        AC_EP.map(function (e, i) { return '<span class="chip green" id="owt-ac-e' + i + '">' + e + '</span>'; }).join('') + '</div>', { w: 530, cls: 'owt-box green hidden' }) +
      note('owt-ac-rand', 20, 300, 530, 'ランダムな ID（例：UUID）は<b>推測しにくく</b>なりますが、対策ではありません。ID はリンク、ログ、メールから漏れます。確認は残しましょう。', 'blue') +
      note('owt-ac-test', 570, 200, 210, '<b>テスト</b>：ユーザー A でログインし、ユーザー B のデータを要求して <b>403</b> を期待する。', 'green') +
      moral('owt-ac-moral', '所有者の確認をサーバー側で、すべてのリクエストで、既定は拒否で'),
    steps: []
  };
  ac.steps = OWT.steps(ac, {
    spec: [[0, 9, 'owt-ac-br owt-ac-srv owt-ac-dbl owt-ac-r0 owt-ac-r1'], [3, 5, 'owt-ac-two'], [4, 5, 'owt-ac-curl'],
      [6, 9, 'owt-ac-eps'], [7, 9, 'owt-ac-rand'], [8, 9, 'owt-ac-test owt-ac-moral']],
    lines: function (match) {
      return [match('get_invoice_bad("mika", 1043)'), match('get_invoice_bad("mika", 1044)'), match('def get_invoice_bad', 'return INVOICES[inv_id]'),
        match('def get_invoice_bad'), match('get_invoice_bad("mika", 1044)'), match('def get_invoice(', 'if owner != user', 'raise Permission'),
        match('deny by default'), match('INVOICES = {'), match('# test:')];
    },
    says: [
      'ミカは Sakura Ticket にログインし、自分の請求書 <b>/invoices/1043</b>（¥12,800）を開きます。問題はなさそうです。',
      '請求書番号は URL にそのまま入っています。ミカは興味本位で <b>1044</b> に変えてみます。',
      'サーバーは ID で探して返すだけ：レンの請求書、<b>¥56,000</b>、名前付きです。これが <b>IDOR</b>（安全でない直接オブジェクト参照）です。',
      'バグの原因：サーバーは<b>認証</b>（誰か）は確認しましたが、<b>認可</b>（何にアクセスしてよいか）を確認していませんでした。',
      'ページのボタンを隠しても意味がありません。セッションがあれば誰でも、curl やスクリプトでリクエストを直接送れます。',
      '対策：サーバーが請求書を読み込み、<b>所有者</b>とログイン中のユーザーを比べます。所有者でなければ <b>403</b>。',
      'ID を受け取るルートにはすべてこの確認が必要です：参照、更新、削除、エクスポート。どのルートも忘れないよう<b>共通の 1 か所</b>にまとめます。',
      'ランダムな ID は推測を難しくしますが、リンクやログから漏れます。確認に<b>上乗せする</b>もので、代わりにはなりません。',
      'アクセス制御の不備は 2021 年の 1 位でした。テストは簡単です：ユーザー A がユーザー B のデータを求めたら、必ず <b>403</b> になること。'
    ],
    state: function (a, k) {
      a.text('owt-ac-url', k === 0 ? '/invoices/1043' : k === 7 ? '/invoices/7f3c9a2e-…' : '/invoices/1044');
      tone(a, 'owt-ac-url', k === 0 ? 'green' : k >= 5 ? 'green' : 'amber');
      var view = k === 0 ? '請求書 1043 · mika · ¥12,800' : k === 1 ? '…' : k < 5 ? '請求書 1044 · ren · ¥56,000' : '403 Forbidden';
      a.text('owt-ac-view', view);
      tone(a, 'owt-ac-br', k >= 2 && k < 5 ? 'red' : k >= 5 ? 'green' : 'blue');
      a.text('owt-ac-chk', k >= 5 ? 'owner == user?<br>mika ≠ ren → 403' : k >= 2 ? 'ID で探すだけ' : k === 0 ? 'ID で探すだけ' : '–');
      tone(a, 'owt-ac-srv', k >= 5 ? 'green' : k >= 2 ? 'red' : 'gray');
      tone(a, 'owt-ac-r0', k === 0 ? 'green' : 'gray');
      tone(a, 'owt-ac-r1', k >= 2 && k < 5 ? 'red' : 'gray');
      if (k === 1) a.flash('owt-ac-url', 'changed');
      if (k === 2) { a.send('owt-ac-br', 'owt-ac-srv', '1044'); a.later(600, function () { a.send('owt-ac-r1', 'owt-ac-br', '¥56,000', 'bad'); }); }
      if (k === 5) a.send('owt-ac-srv', 'owt-ac-br', '403', 'ok');
    }
  });
  S.push(ac);

  /* ======================= 4. Cross-site scripting ======================= */
  var XS_PAY = '&lt;script&gt;steal(document.cookie)&lt;/script&gt;';
  var XS_ESC = '&amp;lt;script&amp;gt;steal(document.cookie)&amp;lt;/script&amp;gt;';
  /* html.escape turns the 5 characters & < > " ' into entities; the payload holds 2 '<' and 2 '>' */
  var XS_RAW = '<script>steal(document.cookie)</script>';
  var XS_N = (XS_RAW.match(/[<>]/g) || []).length;
  if (XS_N !== 4) throw new Error('xss: data');

  var xs = {
    level: 'core', id: 'xss', title: 'クロスサイトスクリプティング（XSS）', pillar: 'A03 インジェクション', file: 'comments.py',
    tag: 'ユーザーの文字列が HTML としてページに入ると、ブラウザはそれをあなたのサイトの名のもとで<b>コード</b>として実行します。出力時にエスケープし、被害を抑える層を加えましょう。',
    code: [
      'import html',
      'comment = "<script>steal(document.cookie)</script>"',
      '',
      '# BAD: user text pasted into the page as HTML',
      'page_bad = "<p>" + comment + "</p>"',
      '',
      '# GOOD: escape on output, for the HTML-text context',
      'page_good = "<p>" + html.escape(comment) + "</p>"',
      'print(page_good)',
      '# <p>&lt;script&gt;steal(document.cookie)&lt;/script&gt;</p>',
      '',
      '# Layers that limit the damage:',
      '# Set-Cookie: session=...; HttpOnly; Secure; SameSite=Lax',
      '# Content-Security-Policy: script-src \'self\''
    ].join('\n'),
    html:
      box('owt-xs-atk', 20, 20, 230, '攻撃者がコメントを投稿', '<span class="owt-q" id="owt-xs-in">最高のイベント！</span>', 'blue') +
      box('owt-xs-srv', 280, 20, 240, 'サーバーがページを組み立てる', '<span class="owt-q" id="owt-xs-pg">–</span>', 'gray') +
      box('owt-xs-vic', 550, 20, 230, '訪問者のブラウザ', '<span class="owt-q" id="owt-xs-out">–</span>', 'gray') +
      box('owt-xs-evil', 550, 150, 230, 'attacker.example · ログ', '<span class="owt-mono">session=8f2c…</span>', 'red') +
      note('owt-xs-run', 20, 150, 500, 'ブラウザには、店のスクリプトと攻撃者のスクリプトの区別がつきません。スクリプトは<b>店として</b>実行され、ページを読み、ユーザーとして操作し、HttpOnly のない Cookie を読めます。', 'red') +
      I('owt-xs-ctx', 20, 150, '<span class="owt-k">文字列が入る場所に合わせてエスケープ</span><div class="owt-chips">' +
        '<span class="chip blue">HTML のテキスト</span><span class="chip blue">HTML の属性</span><span class="chip blue">JavaScript</span><span class="chip blue">URL</span></div>' +
        '<div class="owt-small" style="margin-top:6px"><b>自動エスケープ</b>付きのテンプレートエンジンは、これを標準で行います。ユーザーの文字列に「raw」や「safe」フィルターを使わないこと。</div>', { w: 500, cls: 'owt-box blue hidden' }) +
      I('owt-xs-lay', 20, 262, '<span class="owt-k">防御の層</span><div class="owt-chips"><span class="chip green">HttpOnly Cookie：スクリプトから読めない</span>' +
        '<span class="chip green">CSP：インラインスクリプトを止める</span></div>', { w: 500, cls: 'owt-box green hidden' }) +
      moral('owt-xs-moral', '出力時に文脈に合ったエスケープをし、HttpOnly と CSP を加える'),
    steps: []
  };
  xs.steps = OWT.steps(xs, {
    spec: [[0, 9, 'owt-xs-atk owt-xs-srv owt-xs-vic'], [3, 5, 'owt-xs-run'], [4, 5, 'owt-xs-evil'], [6, 9, 'owt-xs-ctx'], [7, 9, 'owt-xs-lay'], [8, 9, 'owt-xs-moral']],
    lines: function (match) {
      return [match('page_bad ='), match('comment = '), match('page_bad ='), match('page_bad ='), match('page_bad ='),
        match('page_good =', 'print(page_good)', '# <p>&lt;'), match('escape on output'), match('Set-Cookie', 'Content-Security'), match('page_good =')];
    },
    says: [
      'Sakura Ticket では、ファンがイベントにコメントできます。コメントは保存され、すべての訪問者に表示されます。普通のコメント <b>最高のイベント！</b> はテキストとして表示されます。',
      '攻撃者は、実は HTML であるコメントを投稿します：訪問者の Cookie を攻撃者に送る <b>&lt;script&gt;</b> タグです。',
      'サーバーはそれを保存し、ページの &lt;p&gt; タグの間に貼り付けます。ブラウザにとって、コメントはもう<b>ページのコードの一部</b>です。',
      'ページを開いた訪問者は全員、そのスクリプトを<b>店のサイトとして</b>実行します。これが<b>格納型 XSS</b>：1 件のコメントで多くの被害者が出ます。',
      'スクリプトはセッション Cookie を attacker.example に送ります。それを使えば、攻撃者は<b>訪問者として</b>ログインした状態になれます。',
      '対策は<b>出力時のエスケープ</b>です。html.escape は &lt; と &gt; を文字参照に変えるので、ブラウザは実行せずに文字として表示します。',
      '正しいエスケープは文字列が<b>どこに</b>入るかで変わります：HTML のテキスト、属性、JavaScript、URL。テンプレートエンジンは自動でエスケープします。ユーザーの文字列ではオフにしないこと。',
      '層を加えます：<b>HttpOnly</b> の Cookie はスクリプトから読めず、<b>Content-Security-Policy</b> はインラインスクリプトを止められます。',
      'SQL インジェクションがデータベースへの注入なら、XSS は<b>ブラウザ</b>への注入です。治し方は同じ：データはデータのままにすること。'
    ],
    state: function (a, k) {
      var atk = k >= 1;
      a.text('owt-xs-in', atk ? XS_PAY : '最高のイベント！');
      tone(a, 'owt-xs-atk', atk && k < 5 ? 'red' : 'blue');
      a.text('owt-xs-pg', k >= 5 ? '&lt;p&gt;' + XS_ESC + '&lt;/p&gt;' : k >= 2 ? '&lt;p&gt;<span class="owt-in red">' + XS_PAY + '</span>&lt;/p&gt;' : k === 0 ? '&lt;p&gt;最高のイベント！&lt;/p&gt;' : '–');
      tone(a, 'owt-xs-srv', k >= 5 ? 'green' : k >= 2 ? 'red' : 'gray');
      a.text('owt-xs-out', k >= 5 ? XS_PAY + '<br><small>文字として表示</small>' : k >= 3 ? '<b>スクリプトが実行</b><br>steal(document.cookie)' : k === 0 ? '最高のイベント！' : '–');
      tone(a, 'owt-xs-vic', k >= 5 ? 'green' : k >= 3 ? 'red' : k === 0 ? 'green' : 'gray');
      if (k === 1) a.send('owt-xs-atk', 'owt-xs-srv', '&lt;script&gt;', 'bad');
      if (k === 3) a.send('owt-xs-srv', 'owt-xs-vic', 'ページ');
      if (k === 4) a.send('owt-xs-vic', 'owt-xs-evil', 'Cookie', 'bad');
      if (k === 5) a.send('owt-xs-srv', 'owt-xs-vic', 'エスケープ済み', 'ok');
    }
  });
  S.push(xs);

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'top10-map': {
      facts: [['OWASP', 'Open Worldwide Application Security Project：無料のセキュリティガイドやツールを公開する非営利コミュニティ'],
        ['Top 10', '啓発のための文書：提供されたテストデータとコミュニティ調査から順位付けした 10 のリスクカテゴリ'],
        ['CWE', 'Common Weakness Enumeration：Top 10 の各カテゴリがまとめている、詳しい弱点の ID'],
        ['ASVS', 'OWASP Application Security Verification Standard：Top 10 より深く見たいときの、テスト可能な要件の詳しい一覧']],
      pitfalls: ['Top 10 を完全な基準として扱う。あくまで出発点です。全面的なレビューには ASVS や自社の要件を使いましょう。',
        '古い版を最新として引用する。リストは数年ごとに改訂されるので、owasp.org で確認しましょう。',
        '自分のアプリを世界全体の順位で並べる。最大のリスクは、自分の機能とデータで決まります。'],
      uses: ['ペネトレーションテストの報告書やセキュリティレビューでの共通語（「これは A01 の指摘です」）。',
        '開発者研修やコードレビューガイドのテーマ一覧。',
        'スキャナーの結果やバグバウンティの報告をカテゴリに分け、チームがどこでつまずきやすいかを見る。'],
      interview: [{ q: 'OWASP Top 10 とは何で、何ではないのですか？', a: 'データと調査から作った、Web アプリで最も重大なリスクカテゴリの啓発用ランキングです。完全なセキュリティ基準やテストのチェックリストではありません。それには ASVS やプロジェクトの要件を使います。' },
        { q: '2021 年に 1 位だったカテゴリはどれですか？', a: 'A01 アクセス制御の不備：ID を変えて他のユーザーのデータを読むなど、ユーザーが権限の外で操作できてしまうこと。' }]
    },
    'sql-injection': {
      facts: [['インジェクション', '信頼できない入力が、インタープリター（SQL、シェル、LDAP、テンプレート）に送る命令の意味を変えてしまう'],
        ['パラメーター化クエリ', 'クエリの文字列にはプレースホルダーがあり、値は別に送られ、SQL として解析されることはない'],
        ['UNION ベース', 'UNION SELECT を付け足し、同じ結果を通じて別のテーブルの列を読む'],
        ['ブラインドインジェクション', 'データは返らないが、真偽の答えや応答時間から攻撃者が推測する']],
      pitfalls: ['プレースホルダーを使わず、引用符を手作業でエスケープする。文字コードや例外的なケースで自作のエスケープは破られます。',
        '値にはプレースホルダーを使っても、ORDER BY やテーブル名をユーザー入力から組み立てる。識別子には許可リストを使いましょう。',
        'ORM を使えばどこでも安全だと思い込む。ORM の生 SQL 用の機能では、まだ文字列連結ができてしまいます。',
        'WAF だけに頼る。役には立ちますが、攻撃者は WAF が見逃すエンコードを見つけます。コードを直しましょう。'],
      uses: ['コードレビューのルール：+、f 文字列、format() で組み立てた SQL を探し、プレースホルダーに置き換える。',
        '最小権限のデータベースユーザーにして、注入されたクエリでもテーブルを削除したり全データを読んだりできないようにする。',
        'シェルコマンドにも同じ考え方を：シェル文字列ではなく引数のリスト（subprocess.run([...])）を渡す。'],
      interview: [{ q: 'パラメーター化クエリはなぜ SQL インジェクションを防げるのですか？', a: 'データベースはまずプレースホルダー付きのクエリ文字列を解析し、その後で値をバインドします。値が解析済みの構造を変えることはできないので、常にデータとして扱われます。' },
        { q: '並べ替えの列が URL から来ます。どう安全にしますか？', a: 'プレースホルダーは識別子をバインドできません。入力を既知の列名の許可リストに対応させ、それ以外は拒否します。' }]
    },
    'broken-access': {
      facts: [['認証', 'ユーザーが誰かを証明すること（パスワード、パスキー、MFA）'],
        ['認可', 'そのユーザーがこのリソースに何をしてよいかを決めること'],
        ['IDOR', 'Insecure Direct Object Reference：所有者の確認なしに ID でアクセスできること'],
        ['既定は拒否', 'ルールが明示的に許可しない限り、アクセスは拒否される']],
      pitfalls: ['権限の確認を画面上だけで行う。サーバーはすべてのリクエストを確認しなければなりません。',
        '参照では確認しても、更新、削除、エクスポートのルートで忘れる。',
        'クライアントから送られたロールやユーザー ID を信じる（隠しフィールド、Cookie の値、検証していない JWT のクレーム）。',
        '推測できない ID を唯一の防御にする。'],
      uses: ['すべてのルートが呼ぶ、共通の認可関数やミドルウェア。',
        '2 人のユーザーで互いのレコードにアクセスを試みる自動テスト。',
        'マルチテナントの SaaS：すべてのクエリをテナント ID で絞り込み、できれば 1 つのデータアクセス層で強制する。'],
      interview: [{ q: '認証と認可の違いは何ですか？', a: '認証はあなたが誰かを証明し、認可はあなたが何にアクセスしてよいかを決めます。IDOR は、アプリが前者だけ行い後者を飛ばしたときに起きます。' },
        { q: 'UUID は IDOR の対策になりますか？', a: 'いいえ。推測は難しくなりますが、ID は URL、ログ、共有リンクから漏れます。サーバーは毎回のリクエストで所有者を確認しなければなりません。' }]
    },
    'xss': {
      facts: [['格納型 XSS', 'ペイロードが保存され（コメント、プロフィール）、表示した訪問者全員の環境で実行される'],
        ['反射型 XSS', 'ペイロードがリクエスト（例：検索パラメーター）に含まれ、そのまま返される'],
        ['DOM ベースの XSS', 'フロントエンドのコードが、信頼できないデータを innerHTML などでページに書き込む'],
        ['CSP', 'Content-Security-Policy ヘッダー：どのスクリプトの読み込み元を実行してよいかをブラウザに伝える']],
      pitfalls: ['出力時ではなく入力時にエスケープする。正しいエスケープは、文字列を表示する場所で決まります。',
        'ユーザーの文字列に innerHTML やフレームワークの生 HTML 機能を使う。textContent やフレームワークの通常のバインディングを使いましょう。',
        'HttpOnly で XSS が直ると思い込む。Cookie は守れても、スクリプトはページ内でユーザーとして操作できます。',
        '実績のあるサニタイザーライブラリなしで、ユーザーの HTML を許可する。'],
      uses: ['自動エスケープが標準で有効なテンプレートエンジン（オフにしている箇所はすべてコードレビューする）。',
        '厳格な CSP を、まず報告のみのモードで導入し、その後で強制する。',
        '保存前と表示前に、許可リスト方式のサニタイザーを通すリッチテキストエディター。'],
      interview: [{ q: 'なぜ入力時ではなく出力時にエスケープするのですか？', a: '同じ文字列が HTML、属性、JavaScript、URL に表示されることがあり、それぞれ必要なエスケープが違います。出力する場所でエスケープすれば、その文脈に合ったルールを使えます。' },
        { q: 'すでにエスケープしているなら、Content-Security-Policy は何を加えますか？', a: '多層防御です。どこか 1 か所でエスケープを忘れても、厳格な CSP ならインラインや未知のスクリプトの実行を止められます。' }]
    }
  });
})();
