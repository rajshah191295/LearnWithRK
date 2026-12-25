/* Database Internals track: Advanced lessons (level 'adv'): lost updates and write skew, locks and deadlocks, LSM trees, replication.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Uses the shared helpers window.DBI from core.js. Every class and id starts with dbi- (CSS: core.css, advanced.css).
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var H = window.DBI, svg = LL.svg;
  var tone = H.tone, range = H.range;
  var S = [];

  /* ======================= 9. Lost updates and write skew ======================= */
  var LU_QTY = 5, LU_SALES = 2, LU_RIGHT = LU_QTY - LU_SALES, LU_LOST = LU_QTY - 1;
  var LU_ONCALL = ['Aiko', 'Ben'], LU_MIN = 1;
  if (LU_RIGHT !== 3 || LU_LOST !== 4 || LU_ONCALL.length - 2 >= LU_MIN) throw new Error('lost-update: data');
  var LU_EX = [150, 275, 400, 525], LU_EY = [40, 120, 40, 120];
  var LU_TXT = {
    lost: ['5 を読む', '5 を読む', '4 を書く · コミット', '4 を書く · コミット'],
    fix1: ['qty − 1 → 4', 'ロック待ち', 'commit', 'qty − 1 → 3'],
    fix2: ['5 を読む FOR UPDATE', 'ロック待ち', '4 を書く · コミット', '4 を読む · 3 を書く'],
    skew: ['件数 = 2', '件数 = 2', 'Aiko 外れる · コミット', 'Ben 外れる · コミット'],
    ser: ['件数 = 2', '件数 = 2', 'Aiko 外れる · コミット', 'ERROR 40001']
  };
  var LU_TONE = {
    lost: ['blue', 'purple', 'blue', 'red'], fix1: ['blue', 'amber', 'green', 'green'], fix2: ['blue', 'amber', 'green', 'green'],
    skew: ['blue', 'purple', 'blue', 'red'], ser: ['blue', 'purple', 'green', 'red']
  };
  var lu = H.reg();
  var luEv = range(4).map(function (i) { return 'dbi-lu-e' + i; });
  /* st: mode, n events shown, card 'stock'|'oncall', value fields */
  var luPaint = function (a, st, extra) {
    var on = ['dbi-lu-t1', 'dbi-lu-t2', 'dbi-lu-l1', 'dbi-lu-l2', 'dbi-lu-time', 'dbi-lu-n'].concat(luEv.slice(0, st.n));
    on.push(st.card === 'oncall' ? 'dbi-lu-oc' : 'dbi-lu-st');
    lu.paint(a, on.concat(extra || []));
    luEv.forEach(function (id, i) { a.text(id, LU_TXT[st.mode][i]); tone(a, id, LU_TONE[st.mode][i]); a.rm(id, 'glow'); });
    if (st.n) a.add(luEv[st.n - 1], 'glow');
    if (st.card === 'oncall') {
      a.text('dbi-lu-oa', st.a ? '当番中' : 'off'); a.text('dbi-lu-ob', st.b ? '当番中' : 'off');
      a.text('dbi-lu-ov', String((st.a ? 1 : 0) + (st.b ? 1 : 0)));
      tone(a, 'dbi-lu-oc', st.bad ? 'red' : st.good ? 'green' : 'blue');
    } else {
      a.text('dbi-lu-sv', String(st.qty));
      tone(a, 'dbi-lu-st', st.bad ? 'red' : st.good ? 'green' : 'blue');
    }
  };

  S.push({
    level: 'adv', id: 'lost-update', title: '更新の消失とライトスキュー', pillar: 'トランザクション', file: 'anomalies.sql', lang: 'sql',
    tag: 'スナップショットで読み取りはブロックしなくなりますが、2 つの<b>書き込み</b>は互いを上書きすることがあります。代表的な 2 つのバグ、<b>更新の消失</b>と<b>ライトスキュー</b>、そしてその防ぎ方を学びます。',
    code: [
      '-- stock: item \'A\' has qty = 5',
      '-- LOST UPDATE: both read 5, both write 4',
      '-- T1: SELECT qty FROM stock WHERE item=\'A\';',
      '-- T2: SELECT qty FROM stock WHERE item=\'A\';',
      '-- T1: UPDATE stock SET qty = 4 ...; COMMIT;',
      '-- T2: UPDATE stock SET qty = 4 ...; COMMIT;',
      '-- Fix 1: let the database do the math',
      'UPDATE stock SET qty = qty - 1',
      'WHERE item = \'A\' AND qty > 0;',
      '-- Fix 2: lock the row you read',
      'BEGIN;',
      'SELECT qty FROM stock',
      'WHERE item = \'A\' FOR UPDATE;  -- T2 waits',
      'UPDATE stock SET qty = 4 WHERE item = \'A\';',
      'COMMIT;',
      '-- WRITE SKEW: rule "at least 1 on call"',
      'BEGIN ISOLATION LEVEL SERIALIZABLE;',
      'SELECT COUNT(*) FROM oncall',
      'WHERE on_duty;                -- 2',
      'UPDATE oncall SET on_duty = FALSE',
      'WHERE name = \'Aiko\';',
      'COMMIT;  -- one of the two fails: retry'
    ].join('\n'),
    html: svg() +
      lu.I('dbi-lu-t1', 20, 50, '<b>T1</b> · 店員 1', { cls: 'dbi-lbl', style: 'font-size:12px' }) +
      lu.I('dbi-lu-t2', 20, 130, '<b>T2</b> · 店員 2', { cls: 'dbi-lbl', style: 'font-size:12px' }) +
      lu.I('dbi-lu-l1', 140, 62, '', { w: 640, h: 2, style: 'background:var(--line-strong)' }) +
      lu.I('dbi-lu-l2', 140, 142, '', { w: 640, h: 2, style: 'background:var(--line-strong)' }) +
      lu.I('dbi-lu-time', 700, 12, '時間 →', { cls: 'dbi-lbl' }) +
      luEv.map(function (id, i) { return lu.I(id, LU_EX[i], LU_EY[i], '', { w: 120, h: 44, cls: 'dbi-cell gray' }); }).join('') +
      lu.I('dbi-lu-st', 20, 196, '<div class="hd">在庫 · 商品 A</div><div class="dbi-big" id="dbi-lu-sv">5</div><small class="dbi-lbl">2 件販売 → 正しくは ' + LU_RIGHT + '</small>', { w: 240, cls: 'card blue' }) +
      lu.I('dbi-lu-oc', 20, 196, '<div class="hd">今夜の当番</div>' +
        '<div class="dbi-kv"><i>' + LU_ONCALL[0] + '</i><b id="dbi-lu-oa">当番中</b></div>' +
        '<div class="dbi-kv"><i>' + LU_ONCALL[1] + '</i><b id="dbi-lu-ob">当番中</b></div>' +
        '<div class="dbi-kv"><i>当番の人数（1 以上必要）</i><b id="dbi-lu-ov">2</b></div>', { w: 240, cls: 'card blue' }) +
      lu.note('dbi-lu-n', 280, 196, 500) +
      lu.moral('dbi-lu-moral', 400, '読んでから書くなら、ロック・アトミックな更新・リトライ付き SERIALIZABLE のどれかが必要'),
    steps: [
      { line: [0, 1, 2, 3], say: '2 人の店員が商品 A の最後の在庫を同時に売ります。在庫は 5 です。両方のトランザクションが <b>5 を読みます</b>。', run: function (a) {
        luPaint(a, { mode: 'lost', n: 2, qty: 5 });
        H.say(a, 'dbi-lu-n', 'blue', 'それぞれのアプリが新しい在庫を自分で計算します: 5 − 1 = 4。');
      }, wait: 3400 },
      { line: 4, say: 'T1 が <b>4</b> を書き込み、コミットします。ここまでは問題ありません。', run: function (a) {
        luPaint(a, { mode: 'lost', n: 3, qty: 4 });
        H.say(a, 'dbi-lu-n', 'blue', '1 件の販売が記録されました。');
      }, wait: 2800 },
      { line: 5, say: 'T2 も古い読み取り結果をもとに <b>4</b> を書き込み、コミットします。2 個売れたのに在庫は 1 しか減っていません。これが<b>更新の消失</b>です。', run: function (a) {
        luPaint(a, { mode: 'lost', n: 4, qty: LU_LOST, bad: true });
        a.flash('dbi-lu-st', 'shake');
        H.say(a, 'dbi-lu-n', 'red', 'READ COMMITTED（PostgreSQL の既定）ではこれが起こります。何も落ちていませんが、数字が間違っています。');
      }, wait: 3800 },
      { line: [6, 7, 8], say: '対策 1: <b>qty = qty − 1</b> のように計算をデータベースに任せます。UPDATE は行をロックするので、T2 の UPDATE は待ってから新しい値をもとに処理します: <b>3</b>。', run: function (a) {
        luPaint(a, { mode: 'fix1', n: 4, qty: LU_RIGHT, good: true });
        H.say(a, 'dbi-lu-n', 'green', '<b>AND qty > 0</b> の条件で、在庫がマイナスになるのも防げます。');
      }, wait: 4000 },
      { line: [9, 10, 11, 12, 13, 14], say: '対策 2: アプリ側で計算が必要なら <b>SELECT … FOR UPDATE</b> で読みます。T2 は T1 がコミットするまで読み取りで待ち、その後 4 を読んで 3 を書きます。', run: function (a) {
        luPaint(a, { mode: 'fix2', n: 4, qty: LU_RIGHT, good: true });
        H.say(a, 'dbi-lu-n', 'green', '行ロックによって「読む・考える・書く」が、誰にも割り込まれない 1 つの手順になります。');
      }, wait: 4000 },
      { line: [15, 17, 18], say: 'ライトスキューはもっと気づきにくい問題です。ルール: 当番のエンジニアは最低 1 人。Aiko と Ben はどちらも当番中で、2 人とも抜けたいと申請します。各トランザクションが数えると <b>2</b> 人なので、抜けても安全に見えます。', run: function (a) {
        luPaint(a, { mode: 'skew', n: 2, card: 'oncall', a: true, b: true });
        H.say(a, 'dbi-lu-n', 'blue', 'どちらも同じ行を読み、<b>別々の</b>行を変更しようとしています。');
      }, wait: 4000 },
      { line: [19, 20], say: 'T1 は Aiko を、T2 は Ben を当番から外します。更新するのは<b>別々の行</b>なので、行ロックの競合はまったく起きません。', run: function (a) {
        luPaint(a, { mode: 'skew', n: 4, card: 'oncall', a: false, b: false, bad: true });
        H.say(a, 'dbi-lu-n', 'red', 'スナップショット分離（PostgreSQL の REPEATABLE READ）では両方ともコミットされます。これで当番は<b>誰もいません</b>。');
      }, wait: 3800 },
      { line: [16, 21], say: '<b>SERIALIZABLE</b> では、PostgreSQL が誰が何を読んだかを追跡します。2 つのトランザクションが互いに依存していることを検出し、片方を <b>SQLSTATE 40001</b> で失敗させます。', run: function (a) {
        luPaint(a, { mode: 'ser', n: 4, card: 'oncall', a: false, b: true, good: true });
        H.say(a, 'dbi-lu-n', 'green', 'アプリは T2 を<b>リトライ</b>します。今度は当番 1 人と数えるので、Ben は残る必要があります。ルールは守られます。');
      }, wait: 4000 },
      { line: 21, say: 'SERIALIZABLE が最も安全ですが、どのトランザクションも<b>リトライ</b>される前提で作る必要があります。エラー 40001 のリトライ処理をデータアクセス層に組み込みましょう。', run: function (a) {
        luPaint(a, { mode: 'ser', n: 4, card: 'oncall', a: false, b: true, good: true });
        H.say(a, 'dbi-lu-n', 'amber', 'ライトスキューの他の対策: 数えた行をロックする（FOR UPDATE）、またはルールを制約として定義する。');
      }, wait: 3800 },
      { line: [7, 12, 16], say: '値を読み、判断し、書き戻すコードを見たら、<b>その間に別のトランザクションが同じことをしたら？</b>と問いかけましょう。', run: function (a) {
        luPaint(a, { mode: 'fix1', n: 4, qty: LU_RIGHT, good: true }, ['dbi-lu-moral']);
        a.hide('dbi-lu-n');
      }, wait: 3600 }
    ]
  });

  /* ======================= 10. Locks and deadlocks ======================= */
  var DL_SIM = (function () {
    var locks = {}, waits = {}, out = [];
    var lock = function (tx, row) {
      var owner = locks[row];
      if (!owner || owner === tx) { locks[row] = tx; return 'granted'; }
      waits[tx] = owner;
      var t = tx, seen = {};
      while (waits[t]) { if (seen[t] || waits[t] === tx) return 'deadlock'; seen[t] = 1; t = waits[t]; }
      return 'wait';
    };
    [['T1', 'A'], ['T2', 'B'], ['T1', 'B'], ['T2', 'A']].forEach(function (r) { out.push(lock(r[0], r[1])); });
    return out;
  })();
  if (DL_SIM.join() !== 'granted,granted,wait,deadlock') throw new Error('deadlock: data');
  var dl = H.reg();
  var DL_W = ['dbi-dl-ha', 'dbi-dl-hb', 'dbi-dl-wb', 'dbi-dl-wa', 'dbi-dl-hb1'];
  var dlTx = function (id, x, name, job) {
    return dl.I(id, x, 112, '<div class="hd">' + name + '</div><small class="dbi-lbl">' + job + '</small><div class="dbi-kv"><b id="' + id + 's">–</b></div>', { w: 160, cls: 'card gray' });
  };
  /* st: wires on, t1/t2 status + tone, cycle (bool), extra */
  var dlPaint = function (a, st, extra) {
    var on = ['dbi-dl-leg', 'dbi-dl-ra', 'dbi-dl-rb', 'dbi-dl-t1', 'dbi-dl-t2', 'dbi-dl-n'].concat(st.w || []);
    if (st.cycle) on.push('dbi-dl-cy');
    dl.paint(a, on.concat(extra || []));
    a.text('dbi-dl-t1s', st.s1 || 'idle'); a.text('dbi-dl-t2s', st.s2 || 'idle');
    tone(a, 'dbi-dl-t1', st.c1 || 'blue'); tone(a, 'dbi-dl-t2', st.c2 || 'purple');
    a.rm(DL_W, 'dbi-wire-on dbi-wire-bad');
    a.add('dbi-dl-ha dbi-dl-hb dbi-dl-hb1', 'dbi-wire-on');
    if (st.cycle) a.add('dbi-dl-wa dbi-dl-wb', 'dbi-wire-bad');
    tone(a, 'dbi-dl-ra', st.ra || 'gray'); tone(a, 'dbi-dl-rb', st.rb || 'gray');
  };

  S.push({
    level: 'adv', id: 'deadlocks', title: 'ロックとデッドロック', pillar: '並行処理', file: 'deadlock.py',
    tag: '同じ行を<b>逆の順番</b>でロックする 2 つのトランザクションは、互いを永遠に待ち続けることがあります。データベースはこの<b>循環</b>を見つけ、片方を強制終了します。',
    code: [
      'locks, waits = {}, {}  # row->tx, tx->tx',
      'def lock(tx, row):',
      '    owner = locks.get(row)',
      '    if owner in (None, tx):',
      '        locks[row] = tx',
      '        return "granted"',
      '    waits[tx] = owner     # tx waits for owner',
      '    t, seen = tx, set()',
      '    while t in waits:     # follow the chain',
      '        if t in seen or waits[t] == tx:',
      '            return "DEADLOCK: abort " + tx',
      '        seen.add(t); t = waits[t]',
      '    return "waiting for " + owner',
      'print(lock("T1", "A"))   # granted',
      'print(lock("T2", "B"))   # granted',
      'print(lock("T1", "B"))   # waiting for T2',
      'print(lock("T2", "A"))   # DEADLOCK: abort T2',
      'def lock_order(src, dst):  # the fix',
      '    return sorted([src, dst])',
      'print(lock_order("B", "A"))  # [\'A\', \'B\']'
    ].join('\n'),
    html: svg(
      dl.W('dbi-dl-ha', 'M 330 88 L 202 140', { marker: 'none' }) +
      dl.W('dbi-dl-hb', 'M 470 228 L 598 160', { marker: 'none' }) +
      dl.W('dbi-dl-wb', 'M 202 166 L 326 222', { cls: 'dashed' }) +
      dl.W('dbi-dl-wa', 'M 598 136 L 474 92', { cls: 'dashed' }) +
      dl.W('dbi-dl-hb1', 'M 330 228 L 202 170', { marker: 'none' })) +
      dl.I('dbi-dl-leg', 20, 12, '緑の線 = ロックを保持 · 破線の矢印 = ロック待ち', { cls: 'dbi-lbl' }) +
      dl.I('dbi-dl-ra', 330, 60, '<b>行 A</b><small>口座 1001</small>', { w: 140, h: 56, cls: 'dbi-cell gray' }) +
      dl.I('dbi-dl-rb', 330, 200, '<b>行 B</b><small>口座 2002</small>', { w: 140, h: 56, cls: 'dbi-cell gray' }) +
      dlTx('dbi-dl-t1', 40, 'T1', '振替 A → B') + dlTx('dbi-dl-t2', 600, 'T2', '振替 B → A') +
      dl.I('dbi-dl-cy', 290, 140, '<span class="dbi-badge red">待ちの循環: T1 → T2 → T1</span>', { w: 220, style: 'text-align:center' }) +
      dl.I('dbi-dl-mx', 20, 286, '<div class="hd">lock modes</div>' +
        '<div class="dbi-kv"><i>共有 + 共有</i><b>両方許可</b></div>' +
        '<div class="dbi-kv"><i>共有 + 排他</i><b>待ち</b></div>' +
        '<div class="dbi-kv"><i>排他 + 排他</i><b>待ち</b></div>', { w: 300, cls: 'card purple' }) +
      dl.note('dbi-dl-n', 340, 290, 440) +
      dl.moral('dbi-dl-moral', 400, '行は決まった順番でロックし、トランザクションは短く、犠牲になったらリトライ'),
    steps: [
      { line: [0, 1], say: '行は変更する前にロックされます。<b>共有</b>ロックは他の読み取りを許し、<b>排他</b>ロック（書き込み用）は他のすべてのロックを待たせます。', run: function (a) {
        dlPaint(a, {}, ['dbi-dl-mx']);
        H.say(a, 'dbi-dl-n', 'blue', 'MVCC では、通常の読み取りは行ロックを取りません。書き込みと SELECT … FOR UPDATE はロックを取ります。');
      }, wait: 3800 },
      { line: [2, 3, 4, 5, 13], say: 'T1 は A から B へ送金します。まず<b>行 A</b> をロックします: 許可。', run: function (a) {
        dlPaint(a, { w: ['dbi-dl-ha'], s1: 'A を保持', ra: 'blue' });
        H.say(a, 'dbi-dl-n', 'blue', 'T1 はコミットかロールバックするまで、A の排他ロックを持ち続けます。');
      }, wait: 3200 },
      { line: 14, say: '同時に T2 が B から A へ送金します。まず<b>行 B</b> をロックします: 許可。', run: function (a) {
        dlPaint(a, { w: ['dbi-dl-ha', 'dbi-dl-hb'], s1: 'A を保持', s2: 'B を保持', ra: 'blue', rb: 'purple' });
        H.say(a, 'dbi-dl-n', 'blue', 'ここまでは問題ありません。それぞれが 1 行ずつ持っています。');
      }, wait: 3200 },
      { line: [6, 7, 8, 12, 15], say: 'T1 は次に<b>行 B</b> が必要ですが、T2 が持っています。T1 は T2 を<b>待ちます</b>。', run: function (a) {
        dlPaint(a, { w: ['dbi-dl-ha', 'dbi-dl-hb', 'dbi-dl-wb'], s1: 'T2 を待ち中', c1: 'amber', s2: 'B を保持', ra: 'blue', rb: 'purple' });
        H.say(a, 'dbi-dl-n', 'amber', '待つのは普通のことです。通常なら T2 がすぐ終わり、B を解放します。');
      }, wait: 3200 },
      { line: [8, 9, 10, 16], say: 'しかし T2 も T1 が持つ<b>行 A</b> が必要になります。T1 は T2 を、T2 は T1 を待つ: <b>デッドロック</b>です。どちらも二度と進めません。', run: function (a) {
        dlPaint(a, { w: ['dbi-dl-ha', 'dbi-dl-hb', 'dbi-dl-wb', 'dbi-dl-wa'], s1: 'T2 を待ち中', s2: 'T1 を待ち中', c1: 'red', c2: 'red', cycle: true, ra: 'blue', rb: 'purple' });
        H.say(a, 'dbi-dl-n', 'red', 'データベースは<b>待ちグラフ</b>を管理しています。待っている側から保持している側への矢印です。このグラフに循環があればデッドロックです。');
      }, wait: 4000 },
      { line: 10, say: '少し待った後（PostgreSQL の deadlock_timeout、既定 1 秒）、データベースはグラフを調べて循環を見つけ、<b>1 つのトランザクションを中止</b>します: T2。', run: function (a) {
        dlPaint(a, { w: ['dbi-dl-ha', 'dbi-dl-hb1'], s1: 'A と B を保持', c1: 'green', s2: 'ERROR 40P01', c2: 'red', ra: 'blue', rb: 'blue' });
        H.say(a, 'dbi-dl-n', 'green', 'T2 はロールバックされ、B のロックが解放されます。T1 は B を取得し、処理を終えてコミットします。');
      }, wait: 4000 },
      { line: 16, say: 'アプリは<b>デッドロックエラー</b>（PostgreSQL では SQLSTATE 40P01）を受け取り、T2 を単純に<b>リトライ</b>すればよいのです。今度は単独で動くので成功します。', run: function (a) {
        dlPaint(a, { w: [], s1: 'committed', c1: 'green', s2: 'リトライ · OK', c2: 'green' });
        H.say(a, 'dbi-dl-n', 'blue', 'MySQL InnoDB は既定でデッドロックを即座に検出し、同じく 1 つの犠牲をロールバックします。');
      }, wait: 3800 },
      { line: [17, 18, 19], say: '本当の対策: 行を<b>決まった順番</b>（例えば口座番号順）でロックすること。両方の送金がまず A をロックするので、T2 は何も持たないまま A で待ちます。', run: function (a) {
        dlPaint(a, { w: ['dbi-dl-ha', 'dbi-dl-wa'], s1: 'A を保持', s2: 'T1 を待ち中', c2: 'amber', ra: 'blue' });
        H.say(a, 'dbi-dl-n', 'green', '循環のない待ちは必ず終わります。T1 が終われば T2 が進みます。デッドロックは起こりえません。');
      }, wait: 4000 },
      { line: [17, 18], say: 'ほかの習慣: トランザクションは<b>短く</b>、ロックを持ったままユーザーを待たない、WHERE の列にインデックスを張って UPDATE が必要な行だけをロックするようにする。', run: function (a) {
        dlPaint(a, { w: ['dbi-dl-ha', 'dbi-dl-wa'], s1: 'A を保持', s2: 'T1 を待ち中', c2: 'amber', ra: 'blue' });
        H.say(a, 'dbi-dl-n', 'amber', 'lock_timeout を設定すると、どのロックでも待ち時間が長くなりすぎるのを防げます。');
      }, wait: 4000 },
      { line: 19, say: 'デッドロックはデータ破損ではありません。<b>記録し、数え、リトライする</b>普通のイベントであり、ロック順を見直すヒントです。', run: function (a) {
        dlPaint(a, { w: [], s1: 'committed', c1: 'green', s2: 'committed', c2: 'green' }, ['dbi-dl-moral']);
        a.hide('dbi-dl-n');
      }, wait: 3600 }
    ]
  });

  /* ======================= 11. LSM trees ======================= */
  var LS_W = [['k3', 'a'], ['k1', 'b'], ['k7', 'c'], ['k5', 'd'], ['k3', 'e'], ['k9', 'f'], ['k1', null], ['k4', 'g']];
  var lsSort = function (list) { return list.slice().sort(function (x, y) { return x[0] < y[0] ? -1 : 1; }); };
  var LS_M1 = lsSort(LS_W.slice(0, 4)), LS_M2 = lsSort(LS_W.slice(4, 8));
  var LS_GET = function (k) {
    var f = [LS_M2, LS_M1];
    for (var i = 0; i < f.length; i++) for (var j = 0; j < f[i].length; j++) if (f[i][j][0] === k) return f[i][j][1];
    return undefined;
  };
  var LS_MERGED = (function () {
    var m = {}; LS_M1.concat(LS_M2).forEach(function (e) { m[e[0]] = e[1]; });
    return Object.keys(m).sort().filter(function (k) { return m[k] !== null; }).map(function (k) { return [k, m[k]]; });
  })();
  if (LS_GET('k3') !== 'e' || LS_GET('k5') !== 'd' || LS_GET('k1') !== null ||
    LS_MERGED.map(function (e) { return e.join('='); }).join() !== 'k3=e,k4=g,k5=d,k7=c,k9=f') throw new Error('lsm: data');
  var ls = H.reg();
  var lsList = function (list, mark) {
    return list.map(function (e) {
      var cls = mark && mark[e[0]] ? ' ' + mark[e[0]] : '';
      return '<div class="dbi-kv' + cls + '"><i>' + e[0] + '</i><b>' + (e[1] === null ? '✝ 削除済み' : e[1]) + '</b></div>';
    }).join('');
  };
  /* st: mem list, s1/s2 shown, marks, read {k, res}, merged */
  var lsPaint = function (a, st, extra) {
    var on = ['dbi-ls-ml', 'dbi-ls-dl', 'dbi-ls-mem', 'dbi-ls-n'];
    if (st.s1) on.push('dbi-ls-s1'); if (st.s2) on.push('dbi-ls-s2');
    if (st.read) on.push('dbi-ls-rd'); if (st.merged) on.push('dbi-ls-mg');
    ls.paint(a, on.concat(extra || []));
    a.text('dbi-ls-memc', (st.mem || []).length ? lsList(st.mem) : '<small class="dbi-lbl">empty</small>');
    a.text('dbi-ls-s1c', lsList(LS_M1, st.m1)); a.text('dbi-ls-s2c', lsList(LS_M2, st.m2));
    if (st.read) { a.text('dbi-ls-rdk', 'GET ' + st.read[0]); a.text('dbi-ls-rdv', st.read[1]); }
    tone(a, 'dbi-ls-s1', st.t1 || 'purple'); tone(a, 'dbi-ls-s2', st.t2 || 'purple');
    tone(a, 'dbi-ls-mem', st.mt || 'blue');
    a.rm('dbi-ls-s1 dbi-ls-s2 dbi-ls-mem', 'glow dim');
    (st.glow || []).forEach(function (id) { a.add(id, 'glow'); });
    (st.dim || []).forEach(function (id) { a.add(id, 'dim'); });
    a.text('dbi-ls-b2', st.bloom2 || 'bloom filter');
  };
  var LS_HIT = 'dbi-ls-hit', LS_OLD = 'dbi-ls-old';

  S.push({
    level: 'adv', id: 'lsm-tree', title: 'LSM ツリー: 書き込みのための構造', pillar: 'ストレージエンジン', file: 'lsm.py',
    tag: 'B ツリーはページを<b>その場で</b>更新します。<b>LSM ツリー</b>（log-structured merge tree）は追記だけを行います。書き込みはメモリに集められ、ソート済みファイルとして書き出され、後で<b>マージ</b>されます。',
    code: [
      'CAP = 4',
      'memtable, ssts = {}, []   # newest SST first',
      'def put(k, v):            # (+ WAL append)',
      '    memtable[k] = v',
      '    if len(memtable) == CAP:     # full: flush',
      '        sst = dict(sorted(memtable.items()))',
      '        ssts.insert(0, sst)   # immutable',
      '        memtable.clear()',
      'def get(k):',
      '    if k in memtable:',
      '        return memtable[k]',
      '    for sst in ssts:          # newest first',
      '        if k in sst:          # (bloom filter)',
      '            return sst[k]',
      'W = "k3=a k1=b k7=c k5=d k3=e k9=f k1= k4=g"',
      'for kv in W.split():',
      '    k, v = kv.split("=")',
      '    put(k, v or None)     # None = tombstone',
      'print(get("k3"), get("k5"), get("k1"))',
      'merged = {}',
      'for sst in reversed(ssts):  # compaction',
      '    merged.update(sst)',
      'live = {k: v for k, v in merged.items() if v}',
      'print(sorted(live))  # k3 k4 k5 k7 k9'
    ].join('\n'),
    html: svg() +
      ls.I('dbi-ls-ml', 20, 10, 'memory', { cls: 'dbi-lbl' }) +
      ls.I('dbi-ls-dl', 300, 10, 'ディスク · 変更されないソート済みファイル（SSTable）', { cls: 'dbi-lbl' }) +
      ls.I('dbi-ls-mem', 20, 32, '<div class="hd">memtable · ソート済み</div><div id="dbi-ls-memc"></div>', { w: 250, cls: 'card blue' }) +
      ls.I('dbi-ls-s2', 300, 32, '<div class="hd">SSTable 2 · 新しい</div><span class="dbi-badge gray" id="dbi-ls-b2">ブルームフィルタ</span><div id="dbi-ls-s2c"></div>', { w: 228, cls: 'card purple' }) +
      ls.I('dbi-ls-s1', 548, 32, '<div class="hd">SSTable 1 · 古い</div><span class="dbi-badge gray">ブルームフィルタ</span><div id="dbi-ls-s1c"></div>', { w: 228, cls: 'card purple' }) +
      ls.I('dbi-ls-rd', 20, 238, '<div class="hd" id="dbi-ls-rdk">GET</div><div class="dbi-kv"><i>結果</i><b id="dbi-ls-rdv">–</b></div>', { w: 250, cls: 'card green' }) +
      ls.I('dbi-ls-mg', 300, 238, '<div class="hd">コンパクション後 · 1 ファイル、5 キー</div><div class="row">' +
        LS_MERGED.map(function (e) { return '<span class="chip green">' + e[0] + ' = ' + e[1] + '</span>'; }).join('') + '</div>', { w: 476, cls: 'card green' }) +
      ls.note('dbi-ls-n', 20, 332, 760) +
      ls.moral('dbi-ls-moral', 400, 'LSM ツリーは、読み取りの手間と裏でのマージと引き換えに、とても速い書き込みを得る'),
    steps: [
      { line: [0, 1], say: 'B ツリーはページをその場で書き換えるので<b>ランダム書き込み</b>になります。LSM ツリーは一度書いたファイルを決して変更せず、<b>追記</b>して後で<b>マージ</b>するだけです。', run: function (a) {
        lsPaint(a, { mem: [] });
        H.say(a, 'dbi-ls-n', 'blue', 'RocksDB、LevelDB、Cassandra、ScyllaDB は LSM ツリーの上に作られています。');
      }, wait: 3600 },
      { line: [2, 3, 14, 15, 16, 17], say: '書き込みはログ（クラッシュ対策）と <b>memtable</b>（メモリ上のソート済み構造）に入ります。4 件の書き込みが届きます: k3、k1、k7、k5。', run: function (a) {
        lsPaint(a, { mem: LS_M1, glow: ['dbi-ls-mem'] });
        H.say(a, 'dbi-ls-n', 'blue', '届いた順番に関係なく、memtable はキー順に並べて保持します。');
      }, wait: 3600 },
      { line: [4, 5, 6, 7], say: 'memtable がいっぱいになったので、<b>SSTable 1</b> としてまとめてディスクに書き出します。<b>二度と変更されない</b>ソート済みファイルです。memtable は空に戻ります。', run: function (a) {
        lsPaint(a, { mem: [], s1: true, glow: ['dbi-ls-s1'] });
        a.spawn('dbi-ls-s1', 'dbi-ls-mem');
        H.say(a, 'dbi-ls-n', 'purple', '小さなランダム書き込みをたくさんする代わりに、大きな順次書き込みを 1 回。これが LSM の書き込みが速い理由です。');
      }, wait: 3600 },
      { line: [15, 16, 17], say: 'さらに書き込み: k3 の新しい値、k9、k1 の<b>削除</b>、k4。削除も書き込みの 1 つで、<b>トゥームストーン</b>（削除マーカー）を書きます。', run: function (a) {
        lsPaint(a, { mem: LS_M2, s1: true, glow: ['dbi-ls-mem'] });
        H.say(a, 'dbi-ls-n', 'amber', '古い k3 = a と k1 = b は SSTable 1 に残ったままです。何も上書きされません。');
      }, wait: 3600 },
      { line: [4, 5, 6, 7], say: '再び書き出し: SSTable 1 より新しい <b>SSTable 2</b>。これで同じキーが複数のファイルに存在しえます。', run: function (a) {
        lsPaint(a, { mem: [], s1: true, s2: true, glow: ['dbi-ls-s2'] });
        a.spawn('dbi-ls-s2', 'dbi-ls-mem');
        H.say(a, 'dbi-ls-n', 'purple', '読み取りは新しいデータから順に見る必要があります。');
      }, wait: 3200 },
      { line: [8, 9, 10, 11, 13, 18], say: 'GET k3: memtable にはなく、SSTable 2 に <b>k3 = e</b> があります。新しいものが優先なので、SSTable 1 の古い「a」は無視されます。', run: function (a) {
        var m2 = {}; m2.k3 = LS_HIT; var m1 = {}; m1.k3 = LS_OLD;
        lsPaint(a, { mem: [], s1: true, s2: true, m1: m1, m2: m2, read: ['k3', 'e'], glow: ['dbi-ls-s2'] });
        H.say(a, 'dbi-ls-n', 'green', '検索順: memtable → 新しい SSTable → 古い SSTable。');
      }, wait: 3600 },
      { line: [11, 12, 13, 18], say: 'GET k5: SSTable 2 の<b>ブルームフィルタ</b>が「絶対にここにはない」と答えるので、そのファイルは読まずに飛ばします。SSTable 1 に <b>k5 = d</b> があります。', run: function (a) {
        var m1 = {}; m1.k5 = LS_HIT;
        lsPaint(a, { mem: [], s1: true, s2: true, m1: m1, read: ['k5', 'd'], glow: ['dbi-ls-s1'], dim: ['dbi-ls-s2'], bloom2: 'ブルーム: k5 なし', t2: 'gray' });
        H.say(a, 'dbi-ls-n', 'green', 'ブルームフィルタは小さなビット配列です。「あるかも」か「ない」を答え、間違った「ない」は決して返しません。無駄なファイル読み取りのほとんどを省けます。');
      }, wait: 4000 },
      { line: [12, 13, 18], say: 'GET k1: SSTable 2 に k1 の<b>トゥームストーン</b>があるので、SSTable 1 にまだ k1 = b があっても答えは「見つからない」です。', run: function (a) {
        var m2 = {}; m2.k1 = LS_HIT; var m1 = {}; m1.k1 = LS_OLD;
        lsPaint(a, { mem: [], s1: true, s2: true, m1: m1, m2: m2, read: ['k1', '見つからない'], glow: ['dbi-ls-s2'] });
        H.say(a, 'dbi-ls-n', 'red', 'トゥームストーンは、コンパクションが完全に消すまで古い値を隠します。');
      }, wait: 3800 },
      { line: [19, 20, 21, 22, 23], say: '<b>コンパクション</b>は裏でファイルをマージします。新しい値が優先され、上書きされた値とトゥームストーンは消えます。2 つのファイルが <b>5 キー</b>の 1 ファイルになります。', run: function (a) {
        lsPaint(a, { mem: [], s1: true, s2: true, merged: true, dim: ['dbi-ls-s1', 'dbi-ls-s2'] });
        H.say(a, 'dbi-ls-n', 'amber', 'データは一生のうちに何度も書き直されます: <b>書き込み増幅</b>。コンパクションはディスク帯域と CPU も使います。');
      }, wait: 4000 },
      { line: 18, say: 'トレードオフ: LSM ツリーは<b>書き込みが多い</b>負荷に強く圧縮も効きやすい一方、B ツリーは<b>読み取り</b>性能が予測しやすいです。両方を提供するシステムも多くあります。', run: function (a) {
        lsPaint(a, { mem: [], merged: true }, ['dbi-ls-moral']);
        H.say(a, 'dbi-ls-n', 'blue', '例: MyRocks は、書き込みの多いテーブル向けに MySQL の下で LSM エンジン（RocksDB）を使います。');
      }, wait: 3800 }
    ]
  });

  /* ======================= 12. Replication and failover ======================= */
  var RP_P = 1000, RP_R1 = 1000, RP_R2 = 960, RP_FSYNC = 2, RP_RTT = 1, RP_NEED = 990;
  var RP_LAG2 = RP_P - RP_R2;
  if (RP_LAG2 !== 40 || RP_FSYNC + RP_RTT !== 3 || RP_R2 >= RP_NEED || RP_P - RP_R1 !== 0) throw new Error('replication: data');
  var rp = H.reg();
  var rpCard = function (id, x, y, title, w) {
    return rp.I(id, x, y, '<div class="hd">' + title + '</div><div class="dbi-kv"><i>WAL 位置（LSN）</i><b id="' + id + 'l">–</b></div><div class="dbi-kv"><i id="' + id + 'k">遅延</i><b id="' + id + 'v">–</b></div>', { w: w, cls: 'card gray' });
  };
  /* st: lsns, lag texts, tones, primary down, client shown */
  var rpPaint = function (a, st, extra) {
    var on = ['dbi-rp-p', 'dbi-rp-r1', 'dbi-rp-r2', 'dbi-rp-n'].concat(st.down ? [] : ['dbi-rp-w1', 'dbi-rp-w2']);
    if (st.client) on.push('dbi-rp-app');
    if (st.down) on.push('dbi-rp-x');
    rp.paint(a, on.concat(extra || []));
    a.text('dbi-rp-pl', String(RP_P)); a.text('dbi-rp-pk', 'commit waits'); a.text('dbi-rp-pv', st.commit || '2 ms');
    a.text('dbi-rp-r1l', String(st.l1 || RP_R1)); a.text('dbi-rp-r1v', st.v1 || '0 レコード');
    a.text('dbi-rp-r2l', String(st.l2 || RP_R2)); a.text('dbi-rp-r2v', st.v2 || RP_LAG2 + ' records');
    tone(a, 'dbi-rp-p', st.pt || 'blue'); tone(a, 'dbi-rp-r1', st.t1 || 'green'); tone(a, 'dbi-rp-r2', st.t2 || 'amber');
    a.text('dbi-rp-r1h', st.h1 || 'レプリカ r1 · 同期'); a.text('dbi-rp-ph', st.ph || 'primary');
    a.rm('dbi-rp-p dbi-rp-r1 dbi-rp-r2', 'glow');
    (st.glow || []).forEach(function (id) { a.add(id, 'glow'); });
  };

  S.push({
    level: 'adv', id: 'replication', title: 'レプリケーションとフェイルオーバー', pillar: '可用性', file: 'replication.py',
    tag: 'プライマリは<b>先行書き込みログ</b>をレプリカへ送り続けます。<b>同期</b>レプリカはデータを失いませんがコミットが遅くなり、<b>非同期</b>レプリカは速い代わりに遅れることがあり、その遅れがフェイルオーバーで失うデータを決めます。',
    code: [
      'primary = 1000            # last LSN written',
      'R = {"r1": {"mode": "sync", "lsn": 1000},',
      '     "r2": {"mode": "async", "lsn": 960}}',
      'FSYNC, RTT = 2, 1         # ms, examples',
      'def commit_ms():',
      '    sync = any(r["mode"] == "sync"',
      '               for r in R.values())',
      '    return FSYNC + (RTT if sync else 0)',
      'print(commit_ms())               # 3',
      'def lag(name):',
      '    return primary - R[name]["lsn"]',
      'print(lag("r1"), lag("r2"))      # 0 40',
      'def can_read(name, need):  # read-your-writes',
      '    return R[name]["lsn"] >= need',
      'print(can_read("r2", 990))  # False: primary',
      'best = min(R, key=lag)    # failover target',
      'print(best, lag(best))    # r1 0: no loss'
    ].join('\n'),
    html: svg(rp.W('dbi-rp-w1', 'M 250 150 L 516 86') + rp.W('dbi-rp-w2', 'M 250 196 L 516 252')) +
      rp.I('dbi-rp-app', 30, 30, '<span class="dbi-badge blue">app servers</span>', {}) +
      rp.I('dbi-rp-p', 30, 120, '<div class="hd" id="dbi-rp-ph">プライマリ</div><div class="dbi-kv"><i>WAL 位置（LSN）</i><b id="dbi-rp-pl">–</b></div><div class="dbi-kv"><i id="dbi-rp-pk">コミットの待ち</i><b id="dbi-rp-pv">–</b></div>', { w: 220, cls: 'card blue' }) +
      rp.I('dbi-rp-x', 30, 120, 'プライマリ停止', { w: 220, h: 112, cls: 'dbi-crash' }) +
      rpCard('dbi-rp-r1', 520, 30, '<span id="dbi-rp-r1h">レプリカ r1 · 同期</span>', 260) +
      rpCard('dbi-rp-r2', 520, 196, 'レプリカ r2 · 非同期', 260) +
      rp.note('dbi-rp-n', 30, 300, 470) +
      rp.moral('dbi-rp-moral', 400, '損失ゼロなら同期、速さなら非同期。レプリケーション遅延がそのまま失いうるデータ'),
    steps: [
      { line: [0, 1, 2], say: '1 台の<b>プライマリ</b>がすべての書き込みを受け、2 台の<b>レプリカ</b>がコピーを持ちます。各サーバーの進み具合は、先行書き込みログ上の位置 <b>LSN</b> で表します。', run: function (a) {
        rpPaint(a, { l2: RP_P, v2: '0 レコード' });
        H.say(a, 'dbi-rp-n', 'blue', 'レプリカは読み取り専用のコピーです。フェイルオーバーと読み取り負荷の分散のためにあります。');
      }, wait: 3600 },
      { line: [0, 11], say: 'プライマリは <b>WAL レコードをストリーミング</b>し、レプリカはそれを再生します。終わりのないクラッシュリカバリのようなものです。', run: function (a) {
        rpPaint(a, { l2: RP_P, v2: '0 レコード' });
        a.send('dbi-rp-p', 'dbi-rp-r1', 'WAL'); a.later(250, function () { a.send('dbi-rp-p', 'dbi-rp-r2', 'WAL'); });
        H.say(a, 'dbi-rp-n', 'blue', 'これは物理（WAL）レプリケーションです。論理レプリケーションは代わりに行の変更を送り、特定のテーブルだけをコピーすることもできます。');
      }, wait: 3400 },
      { line: [2, 9, 10, 11], say: 'レプリカ r2 は<b>非同期</b>です。プライマリは r2 を待ちません。負荷が高いと遅れが出ます: LSN ' + RP_R2 + '、遅延は <b>' + RP_LAG2 + ' レコード</b>です。', run: function (a) {
        rpPaint(a, { glow: ['dbi-rp-r2'] });
        H.say(a, 'dbi-rp-n', 'amber', '遅延は秒数や WAL のバイト数で測ることが多いです。ダッシュボードで監視しましょう。');
      }, wait: 3600 },
      { line: [1, 3, 4, 5, 6, 7, 8], say: 'レプリカ r1 は<b>同期</b>です。r1 にもレコードが届いてから初めてコミットが確定します。コミットは <b>' + (RP_FSYNC + RP_RTT) + ' ms（通常は ' + RP_FSYNC + ' ms）</b>かかります（例の数値）が、r1 は決して遅れません。', run: function (a) {
        rpPaint(a, { commit: (RP_FSYNC + RP_RTT) + ' ms', glow: ['dbi-rp-r1'] });
        a.send('dbi-rp-r1', 'dbi-rp-p', 'ack');
        H.say(a, 'dbi-rp-n', 'green', '増える時間はネットワーク 1 往復分です。リージョンをまたぐと長くなるので、同期レプリカは通常近くに置きます。');
      }, wait: 4000 },
      { line: 12, say: 'レプリカは<b>読み取り</b>を受け持ち、プライマリの負荷を減らせます: レポート、検索ページ、ダッシュボード。', run: function (a) {
        rpPaint(a, { commit: '3 ms', client: true });
        a.send('dbi-rp-r1', 'dbi-rp-app', 'rows'); a.later(250, function () { a.send('dbi-rp-r2', 'dbi-rp-app', 'rows'); });
        H.say(a, 'dbi-rp-n', 'blue', '書き込みは引き続きプライマリだけに送ります。');
      }, wait: 3200 },
      { line: [12, 13, 14], say: 'ユーザーがプロフィールを保存し（LSN ' + RP_NEED + '）、ページを再読み込みします。読み取り先は r2 で、まだ ' + RP_R2 + 'の位置です。<b>古いデータ</b>が返ってきます: read-your-writes（自分の書き込みが読めない）問題です。', run: function (a) {
        rpPaint(a, { commit: '3 ms', client: true, t2: 'red', glow: ['dbi-rp-r2'] });
        H.say(a, 'dbi-rp-n', 'red', '対策: 自分が最近書いたデータはプライマリから読む、またはレプリカが自分の書いた LSN に追いつくまで待つ。');
      }, wait: 4000 },
      { line: 15, say: 'プライマリのサーバーが故障します。書き込みが止まります。誰か、または自動化ツールが新しいプライマリを選ばなければなりません。', run: function (a) {
        rpPaint(a, { commit: '3 ms', down: true });
        a.flash('dbi-rp-x', 'shake');
        H.say(a, 'dbi-rp-n', 'red', 'Patroni（PostgreSQL）のようなツールやクラウドのマネージドデータベースが、この判断を自動化します。');
      }, wait: 3400 },
      { line: [15, 16], say: '<b>フェイルオーバー</b>: 最も進んでいるレプリカ r1（LSN 1000）を昇格させます。すべてのコミットを持っているので<b>何も失われません</b>（RPO = 0）。r2 を昇格させると 40 レコードを失います。', run: function (a) {
        rpPaint(a, { commit: '3 ms', down: true, h1: 'r1 · 新プライマリ', l1: RP_R1, v1: 'takes writes', t1: 'green', glow: ['dbi-rp-r1'] });
        H.say(a, 'dbi-rp-n', 'green', 'RPO = 失ってもよいデータ量、RTO = 止まってもよい時間。非同期レプリカの RPO は遅延で決まります。');
      }, wait: 4200 },
      { line: 15, say: '危険: 古いプライマリが自分はまだプライマリだと思ったまま戻ってくると、2 台が書き込みを受け付けてしまいます: <b>スプリットブレイン</b>。先に<b>フェンシング</b>で切り離す必要があります。', run: function (a) {
        rpPaint(a, { commit: 'fenced', ph: 'old primary', pt: 'gray', h1: 'r1 · 新プライマリ', v1: 'takes writes', t1: 'green' });
        H.say(a, 'dbi-rp-n', 'amber', 'フェンシング = 古いプライマリを（電源・ネットワーク・ストレージで）切り離し、書き込みを受け付けられないようにすること。後でレプリカとして復帰させます。');
      }, wait: 4000 },
      { line: 16, say: 'システムごとに選びます: 損失ゼロには近くの同期レプリカ、災害対策と読み取りには遠くの非同期レプリカ。', run: function (a) {
        rpPaint(a, { commit: '3 ms' }, ['dbi-rp-moral']);
        a.hide('dbi-rp-n');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lost-update': {
      facts: [['更新の消失', '読んで変更して書く 2 つのトランザクションが互いを上書きし、片方の変更が消えること。'],
        ['ライトスキュー', '2 つのトランザクションが同じデータを読み、別々の行を更新して、合わせるとルールを破ってしまうこと。'],
        ['SELECT … FOR UPDATE', '行を読んでロックするので、他の書き込みは待たされる。'],
        ['SQLSTATE 40001', 'シリアライズ失敗: トランザクションをリトライする必要がある。']],
      pitfalls: ['通常の SELECT の結果からアプリ側で新しい値を計算する。',
        'リトライ処理を入れずに SERIALIZABLE を有効にする。',
        'REPEATABLE READ でライトスキューが防げると思い込む。スナップショット分離では防げない。'],
      uses: ['ショップやチケットシステムの在庫数・座席数。',
        '複数行にまたがるルール: 当番表、口座の上限、予約の重複。'],
      interview: [{ q: 'カウンターの更新の消失はどう防ぎますか？', a: 'アトミックな UPDATE（SET n = n − 1）を使う、SELECT … FOR UPDATE で行をロックする、またはリトライ付きの SERIALIZABLE を使う。' },
        { q: 'ライトスキューとは何ですか？', a: '2 つのトランザクションが共通の条件を読み、別々の行を更新すること。それぞれ単独なら正しいが、合わせるとルールを破る。' }]
    },
    'deadlocks': {
      facts: [['共有ロック / 排他ロック', '共有ロック同士は両立し、排他ロックは他のすべてと競合する。'],
        ['待ちグラフ', '待っているトランザクションから、必要なロックを持っているトランザクションへの矢印の集まり。'],
        ['deadlock_timeout', 'PostgreSQL はデッドロックを調べる前にこの時間だけ待つ（既定 1 秒）。'],
        ['SQLSTATE 40P01', 'デッドロックを検出したときの PostgreSQL のエラーコード。']],
      pitfalls: ['リクエストに並んでいる順番のまま行を更新する。',
        '別サービスの呼び出し中やユーザー待ちの間、トランザクションを開いたままにする。',
        'デッドロックエラーをリトライせず致命的エラーとして扱う。'],
      uses: ['2 つの口座間の送金。',
        'ユーザーが編集しているのと同じ行を、多数更新するバッチ処理。'],
      interview: [{ q: 'データベースはデッドロックをどう解消しますか？', a: '待ちグラフの循環を検出し、1 つのトランザクション（犠牲）をロールバックしてロックを解放する。' },
        { q: '送金のデッドロックはどう防ぎますか？', a: '常に全体で同じ順番（例えば口座番号の昇順）で行をロックする。' }]
    },
    'lsm-tree': {
      facts: [['Memtable', '最近の書き込みを保持するメモリ上のソート済みバッファ。ログで保護される。'],
        ['SSTable', 'Sorted String Table: ディスク上の変更されないソート済みファイル。'],
        ['トゥームストーン', 'コンパクションでキーが消えるまで削除を記録しておくマーカー。'],
        ['ブルームフィルタ', '小さな確率的データ構造: 「あるかもしれない」か「絶対にない」を答える。']],
      pitfalls: ['コンパクションを放置する: 追いつかなくなると読み取りが遅くなり、ディスク使用量が増える。',
        '削除の多い負荷ではトゥームストーンが大量に残り、範囲読み取りが遅くなる。',
        'コンパクションが始まる前に終わる短いベンチマークでエンジンを比較する。'],
      uses: ['書き込みの多いシステム: イベントログ、時系列データ、メッセージング、メトリクス。',
        '他のデータベースに組み込まれるキーバリューストア（RocksDB は広く組み込まれている）。'],
      interview: [{ q: 'LSM の書き込みはなぜ速いのですか？', a: '書き込みはメモリとログに入り、書き出しは大きな順次書き込みで、その場で更新されるものが何もないから。' },
        { q: 'LSM ツリーの主な読み取りコストは何ですか？', a: 'キーが複数のファイルにありうるので、memtable といくつもの SSTable を調べることがある。ブルームフィルタとコンパクションでこれを抑える。' }]
    },
    'replication': {
      facts: [['同期レプリカ', 'レプリカにレコードが届くまでコミットが待つ: 損失なし、コミットは遅くなる。'],
        ['非同期レプリカ', 'コミットは待たない: 速いが、フェイルオーバーで遅延分を失うことがある。'],
        ['RPO / RTO', '目標復旧時点（失ってもよいデータ）と目標復旧時間（止まってもよい時間）。'],
        ['フェンシング', 'フェイルオーバー後に古いプライマリが書き込みを受け付けられないようにすること。']],
      pitfalls: ['書き込み直後にレプリカから読み、ユーザーに古いデータを見せる。',
        '遠くのレプリカを同期にして、すべてのコミットを遅くする。',
        'フェンシングせずにフェイルオーバーし、プライマリが 2 台になる。'],
      uses: ['同期スタンバイによる 1 リージョン内の高可用性。',
        '非同期レプリカによる別リージョンでの災害対策。'],
      interview: [{ q: '非同期のフェイルオーバーで失われるデータは何で決まりますか？', a: 'プライマリが故障した瞬間のレプリカの遅延。まだ再生されていないものはすべて失われる。' },
        { q: 'レプリカを使いながら、ユーザーに自分の書き込みを読ませるにはどうしますか？', a: '書き込んだユーザーの読み取りをしばらくプライマリに送る、またはレプリカがその書き込みの LSN に追いつくまで待つ。' }]
    }
  });
})();
