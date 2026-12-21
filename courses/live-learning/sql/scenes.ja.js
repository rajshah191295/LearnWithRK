/* Databases & SQL track — every concept is a looping, code-synced live animation.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* A table drawn as a grid of cells (see track.css for the geometry).
   * cols: [[header, widthPx], ...]  rows: [[cell, ...], ...]
   * ids: <id>-h<j> header cells, <id>-r<k> rows, <id>-r<k>-c<j> cells.
   * o.head === false drops the header row; o.rc[k] adds classes to row k. */
  var tbl = function (id, x, y, name, cols, rows, o) {
    o = o || {};
    var w = 0;
    cols.forEach(function (c) { w += c[1]; });
    var h = '<div class="tn">' + name + '</div>';
    if (o.head !== false) {
      h += '<div class="tr th">' + cols.map(function (c, j) {
        return '<span class="td" id="' + id + '-h' + j + '" style="width:' + c[1] + 'px">' + c[0] + '</span>';
      }).join('') + '</div>';
    }
    rows.forEach(function (r, k) {
      var rid = id + '-r' + k;
      h += '<div class="tr ' + ((o.rc && o.rc[k]) || '') + '" id="' + rid + '">' + r.map(function (v, j) {
        return '<span class="td" id="' + rid + '-c' + j + '" style="width:' + cols[j][1] + 'px">' + v + '</span>';
      }).join('') + '</div>';
    });
    return I(id, x, y, h, { w: w, cls: 'dbt ' + (o.cls || '') });
  };
  /* vertical centre of data row k of a table placed at y (with header row) */
  var rowY = function (y, k) { return y + 69 + 30 * k; };
  var hid = function (n) { var r = []; for (var k = 0; k < n; k++) r.push('hidden'); return r; };

  var S = [];

  /* ======================= 1. SELECT & WHERE ======================= */
  var people = [['Ana', '34', 'Pune'], ['Ben', '22', 'Delhi'], ['Cai', '41', 'Goa'], ['Dev', '19', 'Pune'], ['Eva', '30', 'Delhi']];
  var UY = 90;
  var whereSay = [
    '1 行目：Ana は 34 歳 → <code>34 &gt;= 30</code> は真なので、行は<b>残ります</b>。',
    'Ben は 22 歳 → 偽。行は<b>除外</b>されます。',
    'Cai は 41 歳 → 真 → 残る。',
    'Dev は 19 歳 → 偽 → 除外。',
    'Eva はちょうど 30 歳 → <code>&gt;=</code> は 30 を含む → 残る。'
  ];
  var resSlot = 0, slotOf = people.map(function (p) { return +p[1] >= 30 ? resSlot++ : -1; });
  S.push({
    id: 'select-where', title: 'SELECT と WHERE', pillar: 'クエリ', file: 'query.sql',
    tag: '<b>WHERE</b> はどの行を残すかを決めます。<b>SELECT</b> はどの列を返すかを決めます。',
    code: [
      'SELECT name, city',
      'FROM users',
      'WHERE age >= 30;'
    ].join('\n'),
    html: svg() +
      tbl('u', 90, UY, 'users', [['name', 90], ['age', 60], ['city', 90]], people, { cls: 'blue hidden' }) +
      tbl('res', 540, UY, 'result', [['name', 90], ['city', 90]],
        people.filter(function (p) { return +p[1] >= 30; }).map(function (p) { return [p[0], p[2]]; }), { cls: 'green hidden', rc: hid(3) }) +
      I('cond', 330, 36, 'WHERE age &gt;= 30', { cls: 'chip big purple hidden' }) +
      I('scan', 64, rowY(UY, 0) - 11, '▶', { cls: 'scanner hidden' }) +
      I('verdict', 362, rowY(UY, 0) - 14, '', { cls: 'badge hidden' }) +
      moral(392, 'WHERE は行を絞り込み · SELECT は列を選ぶ'),
    steps: [
      { line: 1, say: '<code>FROM users</code>：クエリはテーブルのすべての行から始まります。', run: function (a) { a.show('u'); a.flash('u'); }, wait: 2000 },
      { line: 0, say: '<code>SELECT name, city</code>：結果にはこの 2 列だけが含まれます。', run: function (a) {
        a.show('res'); a.add('u-h0 u-h2 res-h0 res-h1', 'hl');
      }, wait: 2200 },
      { line: 2, say: '<code>WHERE</code> は各行に対して 1 行ずつ条件を評価します。', run: function (a) { a.show('cond'); a.flash('cond'); }, wait: 1700 }
    ].concat(people.map(function (p, k) {
      var pass = slotOf[k] >= 0;
      return {
        line: 2, say: whereSay[k],
        run: function (a) {
          if (k > 0) a.rm('u-r' + (k - 1), 'scan');
          a.show('scan verdict');
          a.move('scan', 64, rowY(UY, k) - 11);
          a.move('verdict', 362, rowY(UY, k) - 14);
          a.text('verdict', p[1] + (pass ? ' ≥ 30 ✓' : ' &lt; 30 ✕'));
          a.rm('verdict', 'green red'); a.add('verdict', pass ? 'green' : 'red');
          a.add('u-r' + k, pass ? 'hit' : 'miss');
          if (pass) {
            a.send('u-r' + k, 'res-r' + slotOf[k], p[0] + ' · ' + p[2], 'ok');
            a.later(750, function () { a.show('res-r' + slotOf[k]); });
          }
        },
        wait: pass ? 2100 : 1700
      };
    })).concat([
      { say: '5 行中 3 行が通過し、付いてきたのは <code>name</code> と <code>city</code> だけです。', run: function (a) {
        a.rm('u-r4', 'scan'); a.hide('scan verdict'); a.add('res', 'glow'); a.show('moral');
      }, wait: 3400 }
    ])
  });

  /* ======================= shared: users + orders ======================= */
  var JY = 90;
  var link = function (y1, y2) { return 'M 186 ' + y1 + ' C 243 ' + y1 + ', 243 ' + y2 + ', 297 ' + y2; };
  var joinTables = function () {
    return svg(
      wire('w0', link(rowY(JY, 0), rowY(JY, 0)), { cls: 'link' }) +
      wire('w1', link(rowY(JY, 0), rowY(JY, 1)), { cls: 'link' }) +
      wire('w2', link(rowY(JY, 2), rowY(JY, 2)), { cls: 'link' })) +
      tbl('u', 60, JY, 'users u', [['id', 44], ['name', 76]], [['1', 'Ana'], ['2', 'Ben'], ['3', 'Cai']], { cls: 'blue hidden' }) +
      tbl('o', 300, JY, 'orders o', [['user_id', 84], ['item', 76]], [['1', 'Book'], ['1', 'Lamp'], ['3', 'Pen'], ['4', 'Mug']], { cls: 'purple hidden' });
  };
  var keys = 'u-h0 u-r0-c0 u-r1-c0 u-r2-c0 o-h0 o-r0-c0 o-r1-c0 o-r2-c0 o-r3-c0';
  var matchAna = function (a) {
    a.add('u-r0 o-r0 o-r1', 'hit'); a.draw('w0 w1');
    a.later(500, function () { a.send('o-r0', 'res-r0', 'Ana · Book', 'ok'); a.send('o-r1', 'res-r1', 'Ana · Lamp', 'ok'); });
    a.later(1250, function () { a.show('res-r0 res-r1'); });
  };

  /* ======================= 2. INNER JOIN ======================= */
  S.push({
    id: 'inner-join', title: 'INNER JOIN', pillar: '結合（join）', file: 'join.sql',
    tag: '2 つのテーブルを結合し、<b>両側で一致する</b>行だけを残します。',
    code: [
      'SELECT u.name, o.item',
      'FROM users u',
      'INNER JOIN orders o',
      '  ON o.user_id = u.id;'
    ].join('\n'),
    html: joinTables() +
      tbl('res', 560, JY, 'result', [['name', 76], ['item', 76]], [['Ana', 'Book'], ['Ana', 'Lamp'], ['Cai', 'Pen']], { cls: 'green hidden', rc: hid(3) }) +
      I('b-ben', 40, 290, '✕ Ben には注文がない', { cls: 'badge red hidden' }) +
      I('b-mug', 300, 290, '✕ id 4 のユーザーは存在しない', { cls: 'badge red hidden' }) +
      moral(392, 'INNER JOIN は両側で一致する行だけを残す'),
    steps: [
      { line: [1, 2], say: '2 つのテーブル。各注文には、注文したユーザーの <code>user_id</code> が保存されています。', run: function (a) { a.show('u o'); }, wait: 2300 },
      { line: 3, say: '<code>ON o.user_id = u.id</code>：id が等しい行同士をペアにします。', run: function (a) { a.add(keys, 'hl'); a.show('res'); }, wait: 2200 },
      { line: 3, say: 'Ana（id 1）は <b>2 件</b>の注文と一致 → 結果は 2 行。', run: matchAna, wait: 2600 },
      { line: 3, say: 'Ben（id 2）には注文がない → ペアがないので、Ben は<b>除外</b>されます。', run: function (a) { a.add('u-r1', 'miss'); a.show('b-ben'); }, wait: 2100 },
      { line: 3, say: 'Cai（id 3）は Pen の注文と一致 → 1 行。', run: function (a) {
        a.add('u-r2 o-r2', 'hit'); a.draw('w2');
        a.later(500, function () { a.send('o-r2', 'res-r2', 'Cai · Pen', 'ok'); });
        a.later(1250, function () { a.show('res-r2'); });
      }, wait: 2400 },
      { line: 3, say: 'Mug の注文は存在しないユーザー 4 を指している → これも除外。', run: function (a) { a.add('o-r3', 'miss'); a.show('b-mug'); }, wait: 2200 },
      { line: 0, say: '<code>SELECT</code> は一致した各ペアから <code>name</code> と <code>item</code> を返します。', run: function (a) {
        a.add('res-h0 res-h1', 'hl'); a.add('res', 'glow');
      }, wait: 2200 },
      { say: '3 行：互いに相手が見つかったユーザーと注文だけ。', run: function (a) { a.rm('res', 'glow'); a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 3. LEFT JOIN ======================= */
  S.push({
    id: 'left-join', title: 'LEFT JOIN', pillar: '結合（join）', file: 'join.sql',
    tag: '左側のテーブルの行は<b>すべて</b>残し、一致しない箇所は <b>NULL</b> で埋めます。',
    code: [
      'SELECT u.name, o.item',
      'FROM users u',
      'LEFT JOIN orders o',
      '  ON o.user_id = u.id;'
    ].join('\n'),
    html: joinTables() +
      I('l-left', 60, 62, '<b>左</b>テーブル · 全行を残す', { cls: 'label hidden' }) +
      I('l-right', 300, 62, '<b>右</b>テーブル · 一致した行のみ', { cls: 'label hidden' }) +
      tbl('res', 560, JY, 'result', [['name', 76], ['item', 76]], [['Ana', 'Book'], ['Ana', 'Lamp'], ['Ben', 'NULL'], ['Cai', 'Pen']], { cls: 'green hidden', rc: hid(4) }) +
      I('b-ben', 40, 290, 'Ben：一致なし → NULL', { cls: 'badge amber hidden' }) +
      I('b-mug', 300, 290, '✕ id 4 のユーザーは存在しない', { cls: 'badge red hidden' }) +
      moral(392, 'LEFT JOIN は左側の行をすべて残し、一致しない部分は NULL になる'),
    steps: [
      { line: [1, 2], say: '<code>users</code> が<b>左</b>テーブルです。その行はすべて結果に現れます。', run: function (a) {
        a.show('u o l-left l-right'); a.add('u', 'glow');
      }, wait: 2500 },
      { line: 3, say: '内部結合と同じように、<code>o.user_id = u.id</code> で行をペアにします。', run: function (a) {
        a.rm('u', 'glow'); a.add(keys, 'hl'); a.show('res'); a.add('res-r2-c1', 'null');
      }, wait: 2100 },
      { line: 3, say: 'Ana（id 1）は 2 件の注文と一致 → 2 行。', run: matchAna, wait: 2600 },
      { line: [2, 3], say: 'Ben（id 2）には注文がありませんが、注文の列を <code>NULL</code> にして<b>残されます</b>。', run: function (a) {
        a.add('u-r1', 'hit'); a.show('b-ben');
        a.later(300, function () { a.send('u-r1', 'res-r2', 'Ben · NULL'); });
        a.later(1050, function () { a.show('res-r2'); a.flash('res-r2-c1', 'changed'); });
      }, wait: 2700 },
      { line: 3, say: 'Cai（id 3）は Pen の注文と一致 → 1 行。', run: function (a) {
        a.add('u-r2 o-r2', 'hit'); a.draw('w2');
        a.later(500, function () { a.send('o-r2', 'res-r3', 'Cai · Pen', 'ok'); });
        a.later(1250, function () { a.show('res-r3'); });
      }, wait: 2400 },
      { line: 3, say: 'Mug の注文（ユーザー 4）には対応するユーザーがいません。一致しない<b>右側</b>の行は捨てられます。', run: function (a) { a.add('o-r3', 'miss'); a.show('b-mug'); }, wait: 2300 },
      { line: 0, say: '4 行：すべてのユーザーが少なくとも 1 回現れます（INNER JOIN では Ben がいない 3 行でした）。', run: function (a) { a.add('res', 'glow'); }, wait: 2500 },
      { say: 'メインのテーブルの行を失ってはいけないときは LEFT JOIN を使う。', run: function (a) { a.rm('res', 'glow'); a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 4. GROUP BY ======================= */
  var sales = [['Pune', '40'], ['Goa', '25'], ['Pune', '10'], ['Delhi', '30'], ['Goa', '15']];
  var tone = { Pune: 'blue', Goa: 'green', Delhi: 'purple' };
  /* bucket b row k  <-  sales row src */
  var buckets = [
    { id: 'bp', city: 'Pune', y: 60, src: [0, 2], n: 2, sum: 50 },
    { id: 'bg', city: 'Goa', y: 170, src: [1, 4], n: 2, sum: 40 },
    { id: 'bd', city: 'Delhi', y: 280, src: [3], n: 1, sum: 30 }
  ];
  var GY = 80;
  S.push({
    id: 'group-by', title: 'GROUP BY', pillar: '集計', file: 'report.sql',
    tag: '列の値で行をバケットに振り分け、各バケットを<b>1 行の集計行</b>にまとめます。',
    code: [
      'SELECT city,',
      '       COUNT(*)    AS n,',
      '       SUM(amount) AS total',
      'FROM sales',
      'GROUP BY city;'
    ].join('\n'),
    html: svg() +
      tbl('s', 40, GY, 'sales', [['city', 80], ['amount', 80]], sales, { cls: 'hidden' }) +
      buckets.map(function (b) {
        var rows = b.src.map(function (k) { return sales[k]; }).concat([['n = ' + b.n, 'sum = ' + b.sum]]);
        var rc = b.src.map(function () { return 'hidden'; }).concat(['fold tint ' + tone[b.city]]);
        return tbl(b.id, 290, b.y, 'city = ' + b.city, [['', 90], ['', 90]], rows, { head: false, cls: tone[b.city] + ' hidden', rc: rc });
      }).join('') +
      tbl('res', 540, GY, 'result', [['city', 80], ['n', 48], ['total', 64]],
        buckets.map(function (b) { return [b.city, '' + b.n, '' + b.sum]; }),
        { cls: 'hidden', rc: buckets.map(function (b) { return 'hidden tint ' + tone[b.city]; }) }) +
      moral(392, 'GROUP BY：行 → バケット → それぞれ 1 行の集計行'),
    steps: [
      { line: 3, say: '<code>FROM sales</code>：5 件の売上。都市はばらばらに混ざっています。', run: function (a) { a.show('s'); }, wait: 2000 },
      { line: 4, say: '<code>GROUP BY city</code>：異なる都市ごとに 1 つのバケットができ、各行に色が付きます。', run: function (a) {
        a.show('bp bg bd');
        sales.forEach(function (r, k) { a.add('s-r' + k, 'tint ' + tone[r[0]]); });
      }, wait: 2400 },
      { line: 4, say: '各行は自分の都市のバケットに入ります。', run: function (a) {
        buckets.forEach(function (b) {
          b.src.forEach(function (src, k) { a.send('s-r' + src, b.id + '-r' + k, sales[src].join(' · ')); });
        });
        a.later(750, function () { a.show('bp-r0 bp-r1 bg-r0 bg-r1 bd-r0'); });
      }, wait: 2300 }
    ].concat(buckets.map(function (b, j) {
      var says = [
        'Pune は 1 行にまとめられます：<code>COUNT(*)</code> = 2 行、<code>SUM(amount)</code> = 40 + 10 = 50。',
        'Goa：2 行、25 + 15 = 40。',
        'Delhi は 1 行だけ：件数 1、合計 30。'
      ];
      return {
        line: j === 0 ? [0, 1, 2] : [1, 2], say: says[j],
        run: function (a) {
          if (j === 0) a.show('res');
          var last = b.src.length;
          a.add(b.src.map(function (_, k) { return b.id + '-r' + k; }).join(' '), 'fold');
          a.rm(b.id + '-r' + last, 'fold');
          a.later(650, function () { a.send(b.id + '-r' + last, 'res-r' + j, b.city + ' · ' + b.n + ' · ' + b.sum); });
          a.later(1400, function () { a.show('res-r' + j); a.add(b.id, 'dim'); });
        },
        wait: 2600
      };
    })).concat([
      { say: '5 行が入って 3 行が出る。都市ごとに 1 行。', run: function (a) { a.show('moral'); }, wait: 3400 }
    ])
  });

  /* ======================= 5. Index ======================= */
  var IY = 64, TX = 540;
  var urows = [['1', 'Dev'], ['2', 'Ana'], ['3', 'Eva'], ['4', 'Ben'], ['5', 'Cai']];
  /* leaf entries: [name, table row index] */
  var leaf1 = [['Ana', 1], ['Ben', 3], ['Cai', 4]], leaf2 = [['Dev', 0], ['Eva', 2]];
  var L1Y = 64, L2Y = 220;
  var leafY = function (ly, k) { return ly + 45 + 30 * k; };
  var ptr = function (id, y1, k) {
    var y2 = rowY(IY, k);
    return wire(id, 'M 392 ' + y1 + ' C 465 ' + y1 + ', 465 ' + y2 + ', 537 ' + y2, { cls: 'ptr' });
  };
  var leafRows = function (list) { return list.map(function (e) { return [e[0], '→ 行 ' + (e[1] + 1)]; }); };
  S.push({
    id: 'index', title: 'インデックス', pillar: 'パフォーマンス', file: 'index.sql',
    tag: 'インデックスがないと、データベースは<b>すべての</b>行を読みます。インデックスがあれば、目的の行へ直接<b>ジャンプ</b>します。',
    code: [
      '-- no index yet: full table scan',
      'SELECT * FROM users',
      "WHERE name = 'Eva';",
      '',
      'CREATE INDEX idx_name',
      '  ON users(name);',
      '-- the same query now uses the index'
    ].join('\n'),
    html: svg(
      wire('rw0', 'M 170 196 C 212 196, 212 125, 247 125') +
      wire('rw1', 'M 170 214 C 212 214, 212 266, 247 266') +
      leaf1.map(function (e, k) { return ptr('p1-' + k, leafY(L1Y, k), e[1]); }).join('') +
      leaf2.map(function (e, k) { return ptr('p2-' + k, leafY(L2Y, k), e[1]); }).join('')) +
      I('q', 40, 30, "WHERE name = 'Eva'", { cls: 'chip big purple hidden' }) +
      tbl('u', TX, IY, 'users', [['id', 44], ['name', 84]], urows, { cls: 'blue hidden' }) +
      I('scan', TX - 26, rowY(IY, 0) - 11, '▶', { cls: 'scanner hidden' }) +
      tbl('root', 40, 160, 'index root', [['', 62], ['', 62]], [['&lt; Dev', '≥ Dev']], { head: false, cls: 'amber hidden' }) +
      tbl('l1', 250, L1Y, 'leaf', [['', 56], ['', 80]], leafRows(leaf1), { head: false, cls: 'amber hidden' }) +
      tbl('l2', 250, L2Y, 'leaf', [['', 56], ['', 80]], leafRows(leaf2), { head: false, cls: 'amber hidden' }) +
      I('c-scan', 470, 292, 'フルスキャン · 読んだ行数：<b id="c-scan-n">0</b>', { cls: 'chip big amber hidden' }) +
      I('c-idx', 470, 338, 'インデックス · 読んだ行数：<b id="c-idx-n">0</b>', { cls: 'chip big green hidden' }) +
      moral(392, 'インデックスはソート済みの近道。スキャンせず、行へジャンプする'),
    steps: [
      { line: [1, 2], say: 'Eva を探します。行は名前に関して意味のある順序では保存されていません。', run: function (a) { a.show('q u'); }, wait: 2100 },
      { line: [1, 2], say: 'インデックスがない場合：<b>フルテーブルスキャン</b>。すべての行を読みます。Eva の後にも、別の Eva がいるかもしれないからです。', run: function (a) {
        a.show('scan c-scan');
        urows.forEach(function (r, k) {
          a.later(150 + k * 420, function () {
            if (k > 0) { a.rm('u-r' + (k - 1), 'scan'); if (k - 1 !== 2) a.add('u-r' + (k - 1), 'seen'); }
            a.move('scan', TX - 26, rowY(IY, k) - 11);
            a.add('u-r' + k, k === 2 ? 'hit' : 'scan');
            a.text('c-scan-n', '' + (k + 1));
          });
        });
        a.later(150 + 5 * 420, function () { a.rm('u-r4', 'scan'); a.add('u-r4', 'seen'); });
      }, wait: 3400 },
      { line: [4, 5], say: '<code>CREATE INDEX</code> で名前の<b>ソート済み</b>検索表を作ります。各エントリは対応する行を指します。', run: function (a) {
        a.hide('scan'); a.rm('u-r0 u-r1 u-r2 u-r3 u-r4', 'seen hit scan');
        a.show('root l1 l2'); a.draw('rw0 rw1');
        a.later(500, function () { a.draw('p1-0 p1-1 p1-2 p2-0 p2-1'); });
      }, wait: 2800 },
      { line: [1, 2, 6], say: '同じクエリです。ルートで比較：<code>Eva ≥ Dev</code> → 右へ。', run: function (a) {
        a.show('c-idx'); a.add('root-r0-c1', 'hl'); a.add('rw1', 'hot'); a.flash('root');
      }, wait: 2300 },
      { line: [1, 2, 6], say: 'リーフに Eva があり、そのポインタが行 3 へ直接つながります。読むのは<b>1</b> 行だけです。', run: function (a) {
        a.add('l2-r1', 'hit'); a.add('p2-1', 'hot');
        a.later(700, function () { a.add('u-r2', 'hit'); a.set('c-idx-n', '1'); });
      }, wait: 2600 },
      { line: [1, 2], say: '5 回の読み取り対 1 回。100 万行なら、100 万回の読み取り対数回のホップです。', run: function (a) { a.add('c-scan c-idx', 'glow'); }, wait: 2600 },
      { say: 'インデックスで検索が速くなる（代わりに追加の領域が必要で、書き込みは遅くなる）。', run: function (a) { a.rm('c-scan c-idx', 'glow'); a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 6. Transaction ======================= */
  var AX = 60, AY = 130;
  var txState = function (a, tn, label) {
    a.rm('tx', 'amber green red solid'); a.add('tx', tn + (tn === 'amber' ? '' : ' solid')); a.text('tx-l', label);
  };
  var total = function (a, v) {
    a.set('tot', '' + v); a.rm('tot-c', 'green red'); a.add('tot-c', v === 150 ? 'green' : 'red');
  };
  var takeAna = function (a) {
    a.show('s1');
    a.later(200, function () { a.send('s1', 'acc-r0-c1', '−30', 'bad'); });
    a.later(950, function () { a.set('acc-r0-c1', '70'); a.add('acc-r0-c1', 'pend'); a.show('s1-ok'); total(a, 120); });
  };
  S.push({
    id: 'transaction', title: 'トランザクション', pillar: '信頼性', file: 'transfer.sql',
    tag: '複数の変更をまとめ、<b>一緒に</b>成功させるか、一緒に取り消します。',
    code: [
      'BEGIN;',
      'UPDATE accounts',
      '  SET balance = balance - 30',
      "  WHERE name = 'Ana';",
      'UPDATE accounts',
      '  SET balance = balance + 30',
      "  WHERE name = 'Ben';",
      'COMMIT;',
      '-- if a statement fails instead:',
      'ROLLBACK;'
    ].join('\n'),
    html: svg() +
      I('run', 40, 40, '<span id="run-t">実行 A · すべて成功</span>', { cls: 'chip big blue hidden' }) +
      tbl('acc', AX, AY, 'accounts', [['name', 90], ['balance', 90]], [['Ana', '100'], ['Ben', '50']], { cls: 'blue hidden' }) +
      I('tot-c', AX, 266, 'お金の合計 = <b id="tot">150</b>', { cls: 'chip big green hidden' }) +
      I('tot-w', AX, 316, '30 が消えた！', { cls: 'badge red hidden' }) +
      I('tx', 320, 80, '<div class="hd" id="tx-l">トランザクション · 開始中</div>', { w: 410, h: 236, cls: 'txbox amber hidden' }) +
      I('s1', 345, 132, 'UPDATE Ana  −30', { cls: 'chip big hidden' }) +
      I('s1-ok', 590, 136, '✓ 完了', { cls: 'badge green hidden' }) +
      I('s2', 345, 192, 'UPDATE Ben  +30', { cls: 'chip big hidden' }) +
      I('s2-ok', 590, 196, '✓ 完了', { cls: 'badge green hidden' }) +
      I('s2-bad', 590, 196, '✕ 失敗', { cls: 'badge red hidden' }) +
      I('end-c', 345, 254, 'COMMIT · 永続的に保存', { cls: 'chip big green hidden' }) +
      I('end-r', 345, 254, 'ROLLBACK · すべて取り消し', { cls: 'chip big red hidden' }) +
      moral(392, '原子性：トランザクションはすべて実行されるか、まったく実行されないかのどちらか'),
    steps: [
      { line: 0, say: '<code>BEGIN</code> でトランザクションを開始します。その変更は終了するまで<b>仮の状態</b>のままです。', run: function (a) {
        a.show('run acc tot-c tx');
      }, wait: 2300 },
      { line: [1, 2, 3], say: 'Ana から 30 を引く：100 → 70（まだ保存されていない）。今のところ 30 は「移動中」です。', run: takeAna, wait: 2500 },
      { line: [4, 5, 6], say: 'Ben に 30 を渡す：50 → 80。合計は 150 に戻ります。', run: function (a) {
        a.show('s2');
        a.later(200, function () { a.send('s2', 'acc-r1-c1', '+30', 'ok'); });
        a.later(950, function () { a.set('acc-r1-c1', '80'); a.add('acc-r1-c1', 'pend'); a.show('s2-ok'); total(a, 150); });
      }, wait: 2500 },
      { line: 7, say: '<code>COMMIT</code>：両方の変更が<b>一緒に</b>、永続的に保存されます。', run: function (a) {
        a.rm('acc-r0-c1 acc-r1-c1', 'pend'); a.add('acc-r0-c1 acc-r1-c1', 'ok');
        txState(a, 'green', 'トランザクション · コミット済み'); a.show('end-c');
      }, wait: 2600 },
      { line: 0, say: '実行 B：同じ初期残高から、同じ送金を行います。', run: function (a) {
        a.set('run-t', '実行 B · 2 つ目の更新が失敗'); a.rm('run', 'blue'); a.add('run', 'amber');
        a.text('acc-r0-c1', '100'); a.text('acc-r1-c1', '50'); a.rm('acc-r0-c1 acc-r1-c1', 'ok');
        a.hide('s1 s1-ok s2 s2-ok end-c'); a.rm('s2', 'red'); txState(a, 'amber', 'トランザクション · 開始中');
      }, wait: 2300 },
      { line: [1, 2, 3], say: 'Ana：100 → 70、仮の状態。先ほどとまったく同じです。', run: takeAna, wait: 2400 },
      { line: [4, 5, 6], say: '2 つ目の <code>UPDATE</code> が<b>失敗</b>します（クラッシュ、制約違反など）。Ben は 30 を受け取れません。', run: function (a) {
        a.show('s2'); a.add('s2', 'red');
        a.later(300, function () { a.show('s2-bad tot-w'); a.flash('s2 acc-r1', 'shake'); a.add('acc-r1-c1', 'bad'); });
      }, wait: 2700 },
      { line: 9, say: '<code>ROLLBACK</code> はトランザクション内のすべての変更を取り消します。Ana は 100 に戻ります。', run: function (a) {
        a.show('end-r'); a.add('s1 s1-ok s2 s2-bad', 'dim'); txState(a, 'red', 'トランザクション · ロールバック済み');
        a.later(300, function () { a.send('end-r', 'acc-r0-c1', '+30', 'ok'); });
        a.later(1050, function () {
          a.set('acc-r0-c1', '100'); a.rm('acc-r0-c1', 'pend'); a.rm('acc-r1-c1', 'bad'); a.hide('tot-w'); total(a, 150);
        });
      }, wait: 2800 },
      { say: '送金が中途半端になることはない。両方の更新が反映されるか、データは何も変わっていないように見える。', run: function (a) { a.show('moral'); }, wait: 3400 }
    ]
  });

  window.SQL_SCENES = S;
})();
