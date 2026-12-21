/* Databases & SQL track — advanced lessons (appended after the core scenes).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Tables reuse the .dbt grid from track.css; lesson-only styles live in advanced.css (xs-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* table grid, same geometry as sql/scenes.js: title 28px, header 24px, rows 30px.
   * ids: <id>-h<j>, <id>-r<k>, <id>-r<k>-c<j>.  o.hc[j] / o.rc[k] add classes to header cell j / row k. */
  var tbl = function (id, x, y, name, cols, rows, o) {
    o = o || {};
    var w = 0;
    cols.forEach(function (c) { w += c[1]; });
    var h = '<div class="tn">' + name + '</div>';
    if (o.head !== false) {
      h += '<div class="tr th">' + cols.map(function (c, j) {
        return '<span class="td ' + ((o.hc && o.hc[j]) || '') + '" id="' + id + '-h' + j + '" style="width:' + c[1] + 'px">' + c[0] + '</span>';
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
  var rowY = function (y, k) { return y + 69 + 30 * k; };
  var ids = function (pre, list) { return list.map(function (k) { return pre + k; }).join(' '); };

  var S = [];

  /* ======================= 1. Window Functions ======================= */
  /* region, day, amt  ->  rn, rnk, running  (ORDER BY region, day) */
  var WD = [
    ['East', '1', '30', '1', '2', '30'],
    ['East', '2', '50', '2', '1', '80'],
    ['East', '3', '30', '3', '2', '110'],
    ['East', '4', '10', '4', '4', '120'],
    ['West', '1', '40', '1', '1', '40'],
    ['West', '2', '20', '2', '2', '60']
  ];
  var WY = 70, WX = 30;
  var wfFill = function (a, col, rows, step, extra) {
    rows.forEach(function (k, n) {
      a.later(150 + n * step, function () {
        a.set('wf-r' + k + '-c' + col, WD[k][col]);
        if (extra) extra(k);
      });
    });
  };
  S.push({
    id: 'window-functions', title: 'ウィンドウ関数', pillar: '分析', file: 'window.sql',
    tag: '関連する行をまたいで順位や累計を計算します。GROUP BY のように行を<b>まとめずに</b>済みます。',
    code: [
      'SELECT region, day, amt,',
      '  ROW_NUMBER() OVER (',
      '    PARTITION BY region ORDER BY day',
      '  ) AS rn,',
      '  RANK() OVER (',
      '    PARTITION BY region ORDER BY amt DESC',
      '  ) AS rnk,',
      '  SUM(amt) OVER (',
      '    PARTITION BY region ORDER BY day',
      '  ) AS running',
      'FROM sales',
      'ORDER BY region, day;'
    ].join('\n'),
    html: svg() +
      tbl('wf', WX, WY, 'sales → 結果', [['region', 76], ['day', 50], ['amt', 56], ['rn', 46], ['rnk', 52], ['running', 80]],
        WD.map(function (r) { return [r[0], r[1], r[2], '', '', '']; }), { cls: 'blue hidden', hc: ['', '', '', 'hidden', 'hidden', 'hidden'] }) +
      I('wf-be', 394, rowY(WY, 0) - 13, '', { w: 14, h: 116, cls: 'xs-brace blue hidden' }) +
      I('wf-bw', 394, rowY(WY, 4) - 13, '', { w: 14, h: 56, cls: 'xs-brace green hidden' }) +
      I('wf-le', 414, rowY(WY, 1) + 4, 'East', { cls: 'xs-plabel blue hidden' }) +
      I('wf-lw', 414, rowY(WY, 4) + 4, 'West', { cls: 'xs-plabel green hidden' }) +
      tbl('wf-gb', 490, WY, 'GROUP BY region', [['region', 80], ['SUM', 70]], [['East', '120'], ['West', '60']], { cls: 'gray hidden' }) +
      I('wf-gbn', 490, 190, '6 行 → 2 行', { cls: 'label hidden' }) +
      I('wf-acc', 490, 222, '累計 · <b id="wf-acc-n">0</b>', { cls: 'chip big amber hidden' }) +
      I('wf-tie', 490, 276, '2 位で同順位 → 次の順位は 4', { cls: 'chip purple hidden' }) +
      moral('moral', 392, 'ウィンドウ関数は行をまたいで計算し、しかもすべての行を残す'),
    steps: [
      { line: 10, say: '<code>FROM sales</code>：2 つの地域にまたがる 6 行の売上データ。', run: function (a) { a.show('wf'); }, wait: 2000 },
      { line: 0, say: '<code>GROUP BY region</code> なら 2 行にまとめられてしまいます。ウィンドウ関数は <b>6 行すべて</b>を残します。', run: function (a) {
        a.show('wf-gb wf-gbn'); a.flash('wf-gb');
      }, wait: 2600 },
      { line: [2, 5, 8], say: '<code>PARTITION BY region</code> は行をウィンドウに分割し、各関数はウィンドウごとにやり直します。', run: function (a) {
        a.add(ids('wf-r', [0, 1, 2, 3]), 'tint'); a.add(ids('wf-r', [4, 5]), 'xs-tw');
        a.show('wf-be wf-bw wf-le wf-lw');
      }, wait: 2500 },
      { line: [1, 2, 3], say: '<code>ROW_NUMBER()</code> は日付順に 1、2、3、4 と番号を振り、West では 1 からやり直します。', run: function (a) {
        a.show('wf-h3'); a.add('wf-h3', 'hl');
        wfFill(a, 3, [0, 1, 2, 3, 4, 5], 260);
      }, wait: 2700 },
      { line: [4, 5, 6], say: '<code>RANK()</code> を金額の大きい順に付けると、30 の 2 行が 2 位で同順位になり、次の順位は <b>4</b> です。', run: function (a) {
        a.rm('wf-h3', 'hl'); a.show('wf-h4'); a.add('wf-h4', 'hl');
        wfFill(a, 4, [0, 1, 2, 3, 4, 5], 260);
        a.later(1000, function () { a.show('wf-tie'); a.add('wf-r0-c4 wf-r2-c4', 'pend'); });
      }, wait: 3000 },
      { line: [7, 8, 9], say: '<code>SUM(amt) OVER (… ORDER BY day)</code> は累計です：30 → 80 → 110 → 120。', run: function (a) {
        a.rm('wf-h4', 'hl'); a.rm('wf-r0-c4 wf-r2-c4', 'pend'); a.add('wf-tie', 'dim');
        a.show('wf-h5 wf-acc'); a.add('wf-h5', 'hl');
        wfFill(a, 5, [0, 1, 2, 3], 480, function (k) { a.set('wf-acc-n', WD[k][5]); a.add('wf-r' + k + '-c5', 'hl'); });
      }, wait: 3200 },
      { line: [7, 8, 9], say: '新しいパーティションでは新しい合計：West は最初から 40 → 60。', run: function (a) {
        a.text('wf-acc-n', '0');
        wfFill(a, 5, [4, 5], 520, function (k) { a.set('wf-acc-n', WD[k][5]); a.add('wf-r' + k + '-c5', 'hl'); });
      }, wait: 2600 },
      { line: 11, say: '各パーティションの最後の累計は GROUP BY の合計と一致します。それでいて、失われた行は 1 つもありません。', run: function (a) {
        a.hide('wf-acc'); a.rm('wf-h5', 'hl');
        a.add('wf-r3-c5 wf-r5-c5 wf-gb-r0-c1 wf-gb-r1-c1', 'ok'); a.add('wf-gb', 'glow');
      }, wait: 2800 },
      { say: 'グループごとに順位付け、番号付け、累計を行いながら、明細行はすべて見えたままにする。', run: function (a) {
        a.rm('wf-gb', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Isolation Levels ======================= */
  var SX = [100, 204, 308, 412];
  var ev = function (id, lane, k) { return I(id, SX[k], lane === 1 ? 95 : 245, '', { w: 96, cls: 'xs-ev hidden' }); };
  var evSet = function (a, id, tone, top, bottom) {
    a.text(id, '<b>' + top + '</b><small>' + bottom + '</small>');
    a.rm(id, 'blue purple green red amber gray dim'); a.add(id, tone); a.show(id);
  };
  var bal = function (a, v, state) {
    a.set('iso-bal', v);
    a.rm('iso-row', 'amber green'); a.add('iso-row', state === 'uncommitted' ? 'amber' : 'green');
    a.text('iso-st', state);
  };
  var isoReset = function (a, run, level, row) {
    a.set('iso-lvl', '実行 ' + run + ' · ' + level);
    a.hide('iso-e1-0 iso-e1-1 iso-e1-2 iso-e1-3 iso-e2-0 iso-e2-1 iso-e2-2 iso-e2-3 iso-bad iso-good');
    a.text('iso-bal', '100'); a.rm('iso-row', 'amber'); a.add('iso-row', 'green'); a.text('iso-st', 'committed');
    a.rm('iso-m-r0 iso-m-r1 iso-m-r2 iso-m-r3', 'xs-on');
    a.add('iso-m-r' + row, 'xs-on');
  };
  var matrix = [['RU', 'yes', 'yes', 'yes'], ['RC', 'no', 'yes', 'yes'], ['RR', 'no', 'no', 'yes'], ['SER', 'no', 'no', 'no']];
  S.push({
    id: 'isolation-levels', title: '分離レベル', pillar: '並行性', file: 'isolation.sql',
    tag: 'あるトランザクションが、別のトランザクションの未完了の作業や新たにコミットされた作業を<b>どこまで見てよいか</b>。',
    code: [
      '-- T1: writer',
      'BEGIN;',
      'UPDATE accounts SET balance = 50',
      '  WHERE id = 1;',
      'ROLLBACK;  -- run A',
      'COMMIT;    -- runs B and C',
      '',
      '-- T2: reader',
      'SET TRANSACTION ISOLATION LEVEL',
      '  READ UNCOMMITTED;  -- run A',
      '-- run B: ... READ COMMITTED;',
      '-- run C: ... REPEATABLE READ;',
      'BEGIN;',
      'SELECT balance FROM accounts',
      '  WHERE id = 1;  -- read #1',
      'SELECT balance FROM accounts',
      '  WHERE id = 1;  -- read #2',
      'COMMIT;'
    ].join('\n'),
    html: svg(
      wire('iso-l1', 'M 80 117 L 516 117', { marker: 'none', cls: 'xs-lane' }) +
      wire('iso-l2', 'M 80 267 L 516 267', { marker: 'none', cls: 'xs-lane' })) +
      I('iso-lvl', 30, 22, '実行 A · READ UNCOMMITTED', { cls: 'chip big blue hidden' }) +
      I('iso-t1', 30, 104, 'T1', { cls: 'chip blue hidden' }) +
      I('iso-t2', 30, 254, 'T2', { cls: 'chip purple hidden' }) +
      I('iso-time', 420, 66, '時間 →', { cls: 'label hidden' }) +
      I('iso-row', 180, 160, '<div class="hd">accounts · id 1</div><div class="xs-val">残高 <b id="iso-bal">100</b> <small id="iso-st">コミット済み</small></div>',
        { w: 240, cls: 'card green hidden' }) +
      [0, 1, 2, 3].map(function (k) { return ev('iso-e1-' + k, 1, k) + ev('iso-e2-' + k, 2, k); }).join('') +
      I('iso-bad', 100, 318, '', { cls: 'badge red hidden' }) +
      I('iso-good', 100, 318, '', { cls: 'badge green hidden' }) +
      tbl('iso-m', 532, 70, '異常は起こりうるか？（SQL 標準）', [['level', 52], ['dirty', 54], ['non-rep', 70], ['phantom', 72]], matrix, { cls: 'gray hidden' }) +
      I('iso-ser', 532, 256, 'SERIALIZABLE：1 つずつ順に実行したのと同じ', { w: 248, cls: 'label xs-wrap hidden' }) +
      moral('moral', 392, '分離を強くすると、異常は減るが、待ちや再試行が増える'),
    steps: [
      { line: [1, 2, 3, 9], say: '実行 A · <b>READ UNCOMMITTED</b>：T1 は残高を 50 にしましたが、まだ<b>コミットしていません</b>。', run: function (a) {
        a.show('iso-lvl iso-t1 iso-t2 iso-time iso-row iso-m'); a.draw('iso-l1 iso-l2');
        a.add('iso-m-r0', 'xs-on');
        matrix.forEach(function (r, k) { [1, 2, 3].forEach(function (j) { a.add('iso-m-r' + k + '-c' + j, r[j] === 'yes' ? 'xs-yes' : 'xs-no'); }); });
        evSet(a, 'iso-e1-0', 'amber', 'UPDATE → 50', 'uncommitted');
        a.later(300, function () { a.send('iso-e1-0', 'iso-row', '50'); });
        a.later(1000, function () { bal(a, '50', 'uncommitted'); });
      }, wait: 2700 },
      { line: [13, 14], say: 'T2 は <b>50</b> を読みます。T1 がコミットしていないデータの<b>ダーティリード</b>です。', run: function (a) {
        a.send('iso-row', 'iso-e2-1', '50', 'bad');
        a.later(750, function () { evSet(a, 'iso-e2-1', 'red', '読み取り #1', '= 50 ✕'); });
      }, wait: 2400 },
      { line: 4, say: 'T1 がロールバックします。50 は正式には存在しなかったのに、T2 はすでにそれを使っています。', run: function (a) {
        evSet(a, 'iso-e1-2', 'red', 'ROLLBACK', '100 に戻る');
        a.later(400, function () { bal(a, '100', 'committed'); });
        a.later(700, function () { a.text('iso-bad', '✕ ダーティリード'); a.show('iso-bad'); a.flash('iso-e2-1', 'shake'); });
      }, wait: 2700 },
      { line: [10, 13, 14], say: '実行 B · <b>READ COMMITTED</b>：T2 はコミット済みのデータしか見ません。読み取り #1 = 100。', run: function (a) {
        isoReset(a, 'B', 'READ COMMITTED', 1);
        a.later(300, function () { a.send('iso-row', 'iso-e2-0', '100', 'ok'); });
        a.later(1000, function () { evSet(a, 'iso-e2-0', 'green', '読み取り #1', '= 100'); });
      }, wait: 2600 },
      { line: [2, 3, 5], say: 'T1 が残高を 50 に更新し、<b>コミット</b>します。', run: function (a) {
        evSet(a, 'iso-e1-1', 'amber', 'UPDATE → 50', 'uncommitted');
        a.later(250, function () { bal(a, '50', 'uncommitted'); });
        a.later(900, function () { evSet(a, 'iso-e1-2', 'green', 'COMMIT', '50 を保存'); bal(a, '50', 'committed'); });
      }, wait: 2500 },
      { line: [15, 16], say: '同じクエリ、同じトランザクションなのに答えが違う：<b>ノンリピータブルリード</b>です。', run: function (a) {
        a.send('iso-row', 'iso-e2-3', '50', 'bad');
        a.later(750, function () {
          evSet(a, 'iso-e2-3', 'red', '読み取り #2', '= 50 ✕');
          a.text('iso-bad', '✕ ノンリピータブルリード：100、次に 50'); a.show('iso-bad');
        });
      }, wait: 2700 },
      { line: [11, 13, 14, 2, 5], say: '実行 C · <b>REPEATABLE READ</b>：読み取り #1 = 100。その後 T1 が 50 に更新してコミットします。', run: function (a) {
        isoReset(a, 'C', 'REPEATABLE READ', 2);
        evSet(a, 'iso-e2-0', 'green', '読み取り #1', '= 100');
        a.later(500, function () { evSet(a, 'iso-e1-1', 'amber', 'UPDATE → 50', 'uncommitted'); bal(a, '50', 'uncommitted'); });
        a.later(1100, function () { evSet(a, 'iso-e1-2', 'green', 'COMMIT', '50 を保存'); bal(a, '50', 'committed'); });
      }, wait: 2900 },
      { line: [15, 16], say: '読み取り #2 は今も <b>100</b> を返します。T2 は安定したスナップショットを保持します（ロック方式のエンジンでは代わりに T1 を待たせます）。', run: function (a) {
        a.send('iso-e2-0', 'iso-e2-3', '100', 'ok');
        a.later(750, function () {
          evSet(a, 'iso-e2-3', 'green', '読み取り #2', '= 100 ✓');
          a.text('iso-good', '✓ 再現可能：100、次も 100'); a.show('iso-good');
        });
      }, wait: 3000 },
      { say: '<b>SERIALIZABLE</b> はファントムも防ぎます。結果は、何らかの 1 つずつ順に実行した場合と一致します。', run: function (a) {
        a.rm('iso-m-r2', 'xs-on'); a.add('iso-m-r3', 'xs-on'); a.show('iso-ser'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Normalization ======================= */
  var NX = 30, NY = 70;
  var flat = [['1', 'Pen×2, Ink×1', 'Ana', 'Pune'], ['2', 'Pen×5', 'Ben', 'Goa'], ['3', 'Ink×3', 'Ana', 'Pune']];
  var nf1 = [['1', 'Pen', '2', 'Ana', 'Pune'], ['1', 'Ink', '1', 'Ana', 'Pune'], ['2', 'Pen', '5', 'Ben', 'Goa'], ['3', 'Ink', '3', 'Ana', 'Pune']];
  var OX = 262, CX = 470;
  var oiOrder = [0, 0, 1, 2]; /* order_items row k -> orders row */
  var custRow = [0, 1, 0];    /* orders row -> customers row */
  var link = function (id, x1, y1, x2, y2) {
    var m = (x1 + x2) / 2;
    return wire(id, 'M ' + x1 + ' ' + y1 + ' C ' + m + ' ' + y1 + ', ' + m + ' ' + y2 + ', ' + x2 + ' ' + y2, { marker: 'none', cls: 'link' });
  };
  S.push({
    id: 'normalization', title: '正規化', pillar: 'スキーマ設計', file: 'schema.sql',
    tag: '横に広く重複の多いテーブルを分割し、<b>すべての事実を 1 回だけ保存</b>して、キーで結び付けます。',
    code: [
      '-- before: one wide table',
      '-- orders_wide(order_id,item,qty,cust,city)',
      "UPDATE orders_wide SET city = 'Goa'",
      '  WHERE order_id = 3;  -- rows 1-2 missed',
      '',
      '-- after (3NF): each fact stored once',
      'CREATE TABLE customers (',
      '  cust TEXT PRIMARY KEY,',
      '  city TEXT',
      ');',
      'CREATE TABLE orders (',
      '  order_id INT PRIMARY KEY,',
      '  cust TEXT REFERENCES customers(cust)',
      ');',
      'CREATE TABLE order_items (',
      '  order_id INT REFERENCES orders(order_id),',
      '  item TEXT,',
      '  qty  INT,',
      '  PRIMARY KEY (order_id, item)',
      ');',
      "UPDATE customers SET city = 'Goa'",
      "  WHERE cust = 'Ana';  -- one row"
    ].join('\n'),
    html: svg(
      [0, 1, 2, 3].map(function (k) { return link('nf-w' + k, NX + 180, rowY(NY, k), OX - 2, rowY(NY, oiOrder[k])); }).join('') +
      [0, 1, 2].map(function (k) { return link('nf-v' + k, OX + 132, rowY(NY, k), CX - 2, rowY(NY, custRow[k])); }).join('')) +
      I('nf-stage', 30, 22, 'unnormalized', { cls: 'chip big gray hidden' }) +
      tbl('nf0', NX, NY, 'orders_wide', [['order_id', 76], ['items', 124], ['cust', 56], ['city', 60]], flat, { cls: 'gray hidden' }) +
      tbl('nf1', NX, NY, 'orders_wide', [['order_id', 76], ['item', 56], ['qty', 48], ['cust', 56], ['city', 60]], nf1, { cls: 'gray hidden' }) +
      tbl('oi', NX, NY, 'order_items', [['order_id', 76], ['item', 56], ['qty', 48]], nf1.map(function (r) { return r.slice(0, 3); }), { cls: 'blue hidden' }) +
      tbl('o2', OX, NY, 'orders', [['order_id', 76], ['cust', 56], ['city', 60]], [['1', 'Ana', 'Pune'], ['2', 'Ben', 'Goa'], ['3', 'Ana', 'Pune']], { cls: 'purple hidden' }) +
      tbl('o3', OX, NY, 'orders', [['order_id', 76], ['cust', 56]], [['1', 'Ana'], ['2', 'Ben'], ['3', 'Ana']], { cls: 'purple hidden' }) +
      tbl('cu', CX, NY, 'customers', [['cust', 56], ['city', 60]], [['Ana', 'Pune'], ['Ben', 'Goa']], { cls: 'green hidden' }) +
      I('nf-anom', 350, 150, '✕ Ana は Pune <i>と</i> Goa の両方に住んでいる？', { cls: 'badge red hidden' }) +
      I('nf-key', 30, 290, 'キー：(order_id, item)', { cls: 'chip amber hidden' }) +
      I('nf-dep', 30, 326, '', { cls: 'chip purple hidden' }) +
      moral('moral', 392, '正規化：各事実を 1 回だけ保存し、テーブルをキーで結び付ける'),
    steps: [
      { line: [0, 1], say: '1 つの横に広いテーブル。<code>items</code> セルには<b>リスト</b>、つまり繰り返しグループが入っています。', run: function (a) {
        a.show('nf-stage nf0'); a.add('nf0-r0-c1', 'pend');
      }, wait: 2400 },
      { line: [1, 18], say: '<b>1NF</b>：1 セルに 1 つの値。注文の品目ごとに 1 行です。キーは <code>(order_id, item)</code> です。', run: function (a) {
        a.set('nf-stage', '1NF'); a.rm('nf-stage', 'gray'); a.add('nf-stage', 'amber');
        a.hide('nf0'); a.show('nf1 nf-key'); a.add('nf1-h0 nf1-h1', 'hl');
      }, wait: 2600 },
      { line: [2, 3], say: 'Ana の都市が 3 回保存されています。1 つだけ更新するとデータが<b>矛盾</b>します：更新時異常です。', run: function (a) {
        a.add('nf1-r0-c4 nf1-r1-c4 nf1-r3-c4', 'pend');
        a.later(700, function () { a.set('nf1-r3-c4', 'Goa'); a.rm('nf1-r3-c4', 'pend'); a.add('nf1-r3-c4', 'bad'); a.show('nf-anom'); });
      }, wait: 3000 },
      { line: [10, 11, 14, 15, 16, 17, 18], say: '<b>2NF</b>：cust と city はキーの一部である <code>order_id</code> だけに依存するので、<code>orders</code> に移します。', run: function (a) {
        a.hide('nf-anom'); a.text('nf1-r3-c4', 'Pune'); a.rm('nf1-r0-c4 nf1-r1-c4 nf1-r3-c4', 'pend bad');
        a.set('nf-stage', '2NF'); a.rm('nf-stage', 'amber'); a.add('nf-stage', 'blue');
        a.text('nf-dep', 'order_id → cust, city'); a.show('nf-dep');
        a.add('nf1-h3 nf1-h4', 'hl');
        a.later(300, function () { a.send('nf1-r0-c3', 'o2-r0', 'Ana · Pune'); a.send('nf1-r2-c3', 'o2-r1', 'Ben · Goa'); });
        a.later(1050, function () { a.hide('nf1'); a.show('oi o2'); a.draw('nf-w0 nf-w1 nf-w2 nf-w3'); });
      }, wait: 3000 },
      { line: [6, 7, 8, 12], say: '<b>3NF</b>：city は注文ではなく cust に依存する（order → cust → city）ので、<code>customers</code> に移します。', run: function (a) {
        a.set('nf-stage', '3NF'); a.rm('nf-stage', 'blue'); a.add('nf-stage', 'green');
        a.text('nf-dep', 'cust → city  （推移的）'); a.add('o2-h2 o2-r0-c2 o2-r2-c2', 'hl');
        a.later(400, function () { a.send('o2-r0-c2', 'cu-r0', 'Ana · Pune'); a.send('o2-r1-c2', 'cu-r1', 'Ben · Goa'); });
        a.later(1150, function () { a.hide('o2'); a.show('o3 cu'); });
      }, wait: 3000 },
      { line: [12, 15], say: 'テーブルはキーでつながります：<code>order_items → orders → customers</code>。JOIN で横に広いビューを再構築できます。', run: function (a) {
        a.draw('nf-v0 nf-v1 nf-v2'); a.add('oi-h0 o3-h0 o3-h1 cu-h0', 'hl');
      }, wait: 2600 },
      { line: [20, 21], say: 'Ana が引っ越すと、変わるのは <b>1</b> 行だけで、彼女のすべての注文がキー経由で Goa を参照します。', run: function (a) {
        a.add('cu-r0', 'hit');
        a.later(400, function () { a.set('cu-r0-c1', 'Goa'); a.add('cu-r0-c1', 'ok'); a.add('o3-r0 o3-r2', 'hit'); a.add('nf-v0 nf-v2', 'hot'); });
      }, wait: 2800 },
      { say: '事実が重複していなければ、更新・挿入・削除時の異常は起きない。', run: function (a) {
        a.hide('nf-key nf-dep'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.LL_ADVANCED = S;
})();
