/* MongoDB track: Advanced lessons (level 'adv'): aggregation pipeline, transactions, schema design patterns,
 * replica sets & sharding. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (kit.paint shows exactly the listed items).
 * Every class and id starts with tmongodb- (shared pieces in core.css, level pieces in advanced.css).
 * Numbers on stage come from the fixed data in each lesson; a check throws if they drift.
 * People, companies, timings and figures are fictional examples (Kumo Books is an invented bookshop). */
(function () {
  'use strict';
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* kit: registers the stage items of one lesson, so paint() shows exactly the listed ones */
  var kit = function () {
    var items = [], wires = [];
    return {
      I: function (id, x, y, html, o) { items.push(id); return LL.item(id, x, y, html, o); },
      W: function (id, d, o) { wires.push(id); return LL.wire(id, d, o); },
      moral: function (id, text, y) { items.push(id); return LL.item(id, 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
      paint: function (a, shown) {
        var on = [].concat(shown || []).join(' ').split(/\s+/).filter(Boolean);
        var pick = function (list, inside) { return list.filter(function (id) { return (on.indexOf(id) >= 0) === inside; }); };
        if (pick(items, false).length) a.hide(pick(items, false));
        if (pick(items, true).length) a.show(pick(items, true));
        if (pick(wires, false).length) a.rm(pick(wires, false), 'drawn');
        if (pick(wires, true).length) a.add(pick(wires, true), 'drawn');
      }
    };
  };
  /* JSON-like line helpers for document cards */
  var K = function (s) { return '<i class="tmongodb-k">' + s + '</i>'; };
  var Q = function (s) { return '<b class="tmongodb-s">\'' + s + '\'</b>'; };
  var N = function (n) { return '<b class="tmongodb-n">' + n + '</b>'; };
  var L = function (html, ind, id) {
    return '<div class="tmongodb-l' + (ind ? ' tmongodb-i' + ind : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + html + '</div>';
  };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var i = 0; i < n; i++) r.push(i); return r; };
  var ids = function (p, n) { return range(n).map(function (i) { return p + i; }); };
  var tbl = function (head, rows, keyCol) {
    return '<table class="tmongodb-t"><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) {
        return '<tr>' + r.map(function (c, i) { return '<td' + (i === keyCol ? ' class="tmongodb-key"' : '') + '>' + c + '</td>'; }).join('') + '</tr>';
      }).join('') + '</table>';
  };

  var S = [];

  /* ======================= 1. Aggregation pipeline ======================= */
  (function () {
    /* status, items [genre, qty, price] */
    var O = [
      ['paid', [['manga', 2, 700], ['sf', 1, 2400]]],
      ['paid', [['essay', 1, 1200]]],
      ['cancelled', [['sf', 1, 1900]]],
      ['paid', [['manga', 3, 800], ['poetry', 1, 900]]],
      ['paid', [['sf', 1, 1900]]],
      ['pending', [['manga', 1, 700]]],
      ['paid', [['essay', 2, 1200], ['manga', 1, 800]]],
      ['paid', [['poetry', 2, 900]]]
    ];
    var PAID = O.filter(function (o) { return o[0] === 'paid'; });
    var ITEMS = [];
    PAID.forEach(function (o) { o[1].forEach(function (it) { ITEMS.push(it); }); });
    var GEN = [];
    ITEMS.forEach(function (it) { if (GEN.indexOf(it[0]) < 0) GEN.push(it[0]); });
    var REV = GEN.map(function (g) { return sum(ITEMS.filter(function (it) { return it[0] === g; }).map(function (it) { return it[1] * it[2]; })); });
    var UNITS = GEN.map(function (g) { return sum(ITEMS.filter(function (it) { return it[0] === g; }).map(function (it) { return it[1]; })); });
    var ORD = range(GEN.length).sort(function (i, j) { return REV[j] - REV[i]; });
    var LIMIT = 3;
    var COUNTS = [O.length, PAID.length, ITEMS.length, GEN.length, GEN.length, LIMIT];
    if (COUNTS.join() !== '8,6,9,4,4,3' || GEN.join() !== 'manga,sf,essay,poetry' || REV.join() !== '4600,4300,3600,2700' ||
      UNITS.join() !== '6,2,3,3' || ORD.join() !== '0,1,2,3') throw new Error('mongodb aggregation: data drifted');
    var k = kit(), P = 'tmongodb-ag-';
    var ST = ['$match', '$unwind', '$group', '$sort', '$limit'];
    var SX = function (i) { return 16 + i * 156; };
    var stTone = function (a, upto) {
      ST.forEach(function (s, i) {
        tone(a, P + 's' + i, i < upto ? 'green' : 'gray');
        a.text(P + 's' + i + 'n', i < upto ? '→ ' + COUNTS[i + 1] : '');
      });
    };
    var STC = { paid: 'green', cancelled: 'red', pending: 'amber' };
    var OC = ids(P + 'o', O.length), IC = ids(P + 'i', ITEMS.length), GC = ids(P + 'g', GEN.length);
    var orders = function (a, matched) {
      O.forEach(function (o, i) { a[matched && o[0] !== 'paid' ? 'add' : 'rm'](P + 'o' + i, 'tmongodb-miss'); });
    };
    var groups = function (a, sorted, lim) {
      GEN.forEach(function (g, i) {
        var slot = sorted ? ORD.indexOf(i) : i;
        a.move(P + 'g' + i, 16 + slot * 194, 120);
        a[lim && slot >= LIMIT ? 'add' : 'rm'](P + 'g' + i, 'tmongodb-miss');
      });
    };
    var pipeRow = ids(P + 's', ST.length).join(' ');
    S.push({
      level: 'adv', id: 'aggregation', title: '集計パイプライン', pillar: '分析', file: 'revenue.js', lang: 'javascript',
      tag: '<b>集計パイプライン</b>は、ドキュメントをステージに順に通します。絞り込み、配列の展開、グループ化、並べ替え、切り出し。各ステージの出力が次のステージの入力になります。',
      code: [
        '// Kumo Books · revenue by genre',
        'db.orders.aggregate([',
        '  { $match: { status: \'paid\' } },',
        '  { $unwind: \'$items\' },',
        '  { $group: {',
        '      _id: \'$items.genre\',',
        '      revenue: { $sum: { $multiply:',
        '        [\'$items.qty\', \'$items.price\'] } },',
        '      units: { $sum: \'$items.qty\' } } },',
        '  { $sort: { revenue: -1 } },',
        '  { $limit: 3 }',
        '])',
        '// → manga 4600 · sf 4300 · essay 3600',
        '// $match first: it can use an index',
        '// each stage: 100 MB RAM, then disk'
      ].join('\n'),
      html:
        ST.map(function (s, i) {
          return k.I(P + 's' + i, SX(i), 12, '<b>' + s + '</b><span id="' + P + 's' + i + 'n"></span>', { w: 144, h: 56, cls: 'tmongodb-ad-stage gray hidden' });
        }).join('') +
        O.map(function (o, i) {
          return k.I(P + 'o' + i, 16 + (i % 4) * 194, 96 + Math.floor(i / 4) * 92, '<div class="tmongodb-ad-st ' + STC[o[0]] + '">' + o[0] + '</div>' +
            o[1].map(function (it) { return '<div class="tmongodb-l">' + it[0] + ' · ' + it[1] + ' × ' + it[2] + '</div>'; }).join(''), { w: 182, h: 80, cls: 'tmongodb-doc ' + STC[o[0]] + ' hidden' });
        }).join('') +
        ITEMS.map(function (it, i) {
          return k.I(P + 'i' + i, 16 + (i % 3) * 258, 96 + Math.floor(i / 3) * 56, '<b>' + it[0] + '</b> · ' + it[1] + ' × ' + it[2] + ' = ' + N(comma(it[1] * it[2])), { w: 248, cls: 'tmongodb-cmd blue hidden' });
        }).join('') +
        GEN.map(function (g, i) {
          return k.I(P + 'g' + i, 16 + i * 194, 120, '<div class="tmongodb-tn">_id: \'' + g + '\'</div><div class="tmongodb-ad-rev">' + comma(REV[i]) + '</div>' +
            '<div class="tmongodb-m">売上 · ' + UNITS[i] + ' units</div>', { w: 182, cls: 'tmongodb-doc purple hidden' });
        }).join('') +
        k.I(P + 'nt', 16, 300, '–', { w: 768, cls: 'tmongodb-note lg blue hidden' }) +
        k.moral(P + 'moral', '早めに絞り込み、それから形を整える。各ステージが次へ渡す'),
      steps: [
        { line: [0, 1], say: '8件の注文がパイプラインに入ります。欲しいのは、支払い済みの注文だけで見た<b>ジャンル別の売上</b>の上位3件です。', run: function (a) {
          k.paint(a, pipeRow + ' ' + OC.join(' ')); stTone(a, 0); orders(a, false);
        }, wait: 3400 },
        { line: [2], say: '<b>$match</b> は find() と同じ働きです。キャンセルと保留の注文が外れ、<b>6</b>件のドキュメントが先へ進みます。', run: function (a) {
          k.paint(a, pipeRow + ' ' + OC.join(' ')); stTone(a, 1); orders(a, true);
        }, wait: 3400 },
        { line: [3], say: '<b>$unwind</b> は配列の要素ごとに1件のドキュメントを作ります。9品目を含む6件の注文が<b>9</b>件のドキュメントになります。', run: function (a) {
          k.paint(a, pipeRow + ' ' + IC.join(' ')); stTone(a, 2);
        }, wait: 3600 },
        { line: [4, 5, 6, 7, 8], say: '<b>$group</b> は _id(ジャンル)でドキュメントをまとめ、アキュムレータを実行します。qty × price の $sum が売上、qty の $sum が冊数です。', run: function (a) {
          k.paint(a, pipeRow + ' ' + GC.join(' ')); stTone(a, 3); groups(a, false, false);
        }, wait: 4000 },
        { line: [9], say: '<b>$sort</b> で4つのグループを売上の高い順に並べます。', run: function (a) {
          k.paint(a, pipeRow + ' ' + GC.join(' ')); stTone(a, 4); groups(a, true, false);
        }, wait: 3200 },
        { line: [10, 11, 12], say: '<b>$limit: 3</b> で上位3件を残します。manga 4,600、sf 4,300、essay 3,600 です。', run: function (a) {
          k.paint(a, pipeRow + ' ' + GC.join(' ')); stTone(a, 5); groups(a, true, true);
        }, wait: 3400 },
        { line: [13], say: '順番が大切です。先頭の <b>$match</b>(と $sort)は<b>インデックス</b>を使えますが、後ろに置くと前のステージが作ったものしか見られません。', run: function (a) {
          k.paint(a, pipeRow + ' ' + GC.join(' ') + ' ' + P + 'nt'); stTone(a, 5); groups(a, true, true);
          a.text(P + 'nt', '速い: <b>$match → $unwind → $group</b> · 遅い: <b>$unwind → $group → $match</b>(先にすべての注文を展開してしまう)');
        }, wait: 3800 },
        { line: [14], say: '各ステージが使える RAM は <b>100 MB</b> までです。大きな $group や $sort はディスクに書き出します(MongoDB 6.0 以降は既定で許可)。ほかに $project、$lookup、$facet、$merge などがあります。', run: function (a) {
          k.paint(a, pipeRow + ' ' + GC.join(' ') + ' ' + P + 'nt'); stTone(a, 5); groups(a, true, true);
          a.text(P + 'nt', '<b>$project</b> 形を変える · <b>$lookup</b> 結合 · <b>$facet</b> 複数の結果を一度に · <b>$merge</b> コレクションに保存');
        }, wait: 4000 },
        { line: [1, 2], say: 'まとめ: パイプラインはベルトコンベアです。<b>早めに絞り込み</b>、それから展開・集計・整形します。', run: function (a) {
          k.paint(a, pipeRow + ' ' + GC.join(' ') + ' ' + P + 'moral'); stTone(a, 5); groups(a, true, true);
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 2. Transactions ======================= */
  (function () {
    var STOCK0 = 3, Q1 = 2, Q2 = 2;
    var STOCK1 = STOCK0 - Q1;
    var OK2 = STOCK1 >= Q2;
    if (STOCK1 !== 1 || OK2) throw new Error('mongodb transactions: data drifted');
    var k = kit(), P = 'tmongodb-tx-';
    /* st: stock shown, orders committed, txn rows [[text, state]], txn label, txn tone */
    var paintTx = function (a, st) {
      a.text(P + 'stk', String(st.stock));
      a.text(P + 'ol', st.orders.length ? st.orders.map(function (o) { return L('{ ' + K('bookId') + ': ' + Q('b1') + ', ' + K('qty') + ': ' + N(o) + ' }'); }).join('') : '<span class="tmongodb-m">(空)</span>');
      a.text(P + 'tr', st.rows.map(function (r) { return '<div class="tmongodb-ad-op ' + r[1] + '">' + r[0] + '</div>'; }).join(''));
      a.text(P + 'tl', st.label);
      tone(a, P + 'tx', st.tone);
    };
    var base = P + 'bk ' + P + 'or';
    S.push({
      level: 'adv', id: 'transactions', title: '複数ドキュメントのトランザクション', pillar: '整合性', file: 'place_order.js', lang: 'javascript',
      tag: '<b>トランザクション</b>は、複数ドキュメントへの書き込みを<b>すべて成功かすべて取り消し</b>にします。1ドキュメントの更新はもともとアトミックなので、なるべく必要にならないようにモデルを作ります。',
      code: [
        '// Kumo Books · order + stock, all or nothing',
        'const session = client.startSession()',
        'await session.withTransaction(async () => {',
        '  await orders.insertOne(',
        '    { bookId: \'b1\', qty: 2 }, { session })',
        '  const r = await books.updateOne(',
        '    { _id: \'b1\', stock: { $gte: 2 } },',
        '    { $inc: { stock: -2 } }, { session })',
        '  if (r.modifiedCount === 0)',
        '    throw new Error(\'out of stock\')',
        '}, { writeConcern: { w: \'majority\' } })',
        'await session.endSession()',
        '// one document? already atomic:',
        '// updateOne needs no transaction',
        '// needs a replica set or sharded cluster'
      ].join('\n'),
      html: LL.svg(k.W(P + 'w1', 'M 330 104 L 300 104', {}) + k.W(P + 'w2', 'M 330 214 L 300 214', {})) +
        k.I(P + 'bk', 16, 40, '<div class="tmongodb-tn">books</div>' + L('{ ' + K('_id') + ': ' + Q('b1') + ', ' + K('title') + ': ' + Q('Kite Song') + ',') +
          L(K('stock') + ': <b class="tmongodb-n tmongodb-ad-num" id="' + P + 'stk">3</b> }', 1), { w: 284, cls: 'tmongodb-doc lg blue hidden' }) +
        k.I(P + 'or', 16, 168, '<div class="tmongodb-tn">orders</div><div id="' + P + 'ol"></div>', { w: 284, cls: 'tmongodb-doc lg blue hidden' }) +
        k.I(P + 'tx', 340, 40, '<div class="tmongodb-tn" id="' + P + 'tl">トランザクション</div><div id="' + P + 'tr"></div>', { w: 444, h: 200, cls: 'tmongodb-doc gray hidden' }) +
        k.I(P + 'crash', 340, 40, '<div class="tmongodb-tn">トランザクションなし · サーバー障害</div>' +
          '<div class="tmongodb-ad-op done">1 · 注文を挿入 { qty: 2 } ✓</div><div class="tmongodb-ad-op bad">⚡ 在庫更新の前に障害</div>' +
          '<div class="tmongodb-ad-op wait">2 · 在庫 3 → 1 は実行されない</div>', { w: 444, h: 200, cls: 'tmongodb-doc red hidden' }) +
        k.I(P + 'nt', 16, 300, '–', { w: 768, cls: 'tmongodb-note lg blue hidden' }) +
        k.moral(P + 'moral', '書き込みは1ドキュメントで済むように設計し、必要なときだけトランザクション'),
      steps: [
        { line: [0], say: '注文の確定は<b>2つのコレクション</b>に触れます。注文を挿入し、在庫から冊数を引きます。その間にサーバーが落ちると、データが食い違います。', run: function (a) {
          k.paint(a, base + ' ' + P + 'crash'); paintTx(a, { stock: STOCK0, orders: [Q1], rows: [], label: '', tone: 'gray' });
        }, wait: 3800 },
        { line: [1, 2], say: '<b>セッション</b>と <b>withTransaction()</b> で書き込みをまとめます。中では一貫した<b>スナップショット</b>が見え、外からはまだ誰にも見えません。', run: function (a) {
          k.paint(a, base + ' ' + P + 'tx'); paintTx(a, { stock: STOCK0, orders: [], rows: [], label: 'トランザクション · 実行中', tone: 'amber' });
        }, wait: 3600 },
        { line: [3, 4], say: '注文の挿入はトランザクションの<b>中</b>で書かれます。保留中で、ほかの読み手には見えません。', run: function (a) {
          k.paint(a, base + ' ' + P + 'tx ' + P + 'w2'); paintTx(a, { stock: STOCK0, orders: [], rows: [['注文を挿入 { qty: 2 } · 保留中', 'wait']], label: 'トランザクション · 実行中', tone: 'amber' });
        }, wait: 3400 },
        { line: [5, 6, 7], say: '在庫の更新には <b>stock ≥ 2</b> という条件を付けます。冊数が足りるときだけ一致し、3 → 1 になります。まだ保留中です。', run: function (a) {
          k.paint(a, base + ' ' + P + 'tx ' + P + 'w1 ' + P + 'w2'); paintTx(a, { stock: STOCK0, orders: [], rows: [['注文を挿入 { qty: 2 } · 保留中', 'wait'], ['在庫 3 → 1 · 保留中', 'wait']], label: 'トランザクション · 実行中', tone: 'amber' });
        }, wait: 3600 },
        { line: [10, 11], say: '<b>コミット</b>: 2つの書き込みが同時に見えるようになります。w: \'majority\' なら、レプリカセットの過半数に届いてから成功を返します。', run: function (a) {
          k.paint(a, base + ' ' + P + 'tx'); paintTx(a, { stock: STOCK1, orders: [Q1], rows: [['注文を挿入 { qty: 2 } ✓', 'done'], ['在庫 3 → 1 ✓', 'done']], label: 'トランザクション · コミット済み', tone: 'green' });
          a.flash(P + 'stk', 'changed');
        }, wait: 3600 },
        { line: [3, 4, 5, 6, 7, 8, 9], say: '2人目のお客様も2冊を注文します。注文の挿入は成功しますが、残りは1冊です。条件付きの更新は<b>0</b>件にしか一致せず、コードが例外を投げます。', run: function (a) {
          k.paint(a, base + ' ' + P + 'tx ' + P + 'w1 ' + P + 'w2'); paintTx(a, { stock: STOCK1, orders: [Q1], rows: [['注文を挿入 { qty: 2 } · 保留中', 'wait'], ['stock ≥ 2? いいえ · modifiedCount 0', 'bad']], label: 'トランザクション · 実行中', tone: 'amber' });
        }, wait: 4000 },
        { line: [9, 10], say: '<b>中止</b>: トランザクション内の書き込みはすべて取り消されます。孤立した注文は残らず、在庫は1のままです。', run: function (a) {
          k.paint(a, base + ' ' + P + 'tx'); paintTx(a, { stock: STOCK1, orders: [Q1], rows: [['注文を挿入 { qty: 2 } · 取り消し', 'bad'], ['stock unchanged', 'bad']], label: 'トランザクション · 中止', tone: 'red' });
        }, wait: 3600 },
        { line: [12, 13, 14], say: 'トランザクションはコストが高く、<b>レプリカセット</b>かシャードクラスターが必要です。データが<b>1つのドキュメント</b>にあれば、普通の updateOne でもアトミックです。トランザクションは短く保ちます(既定の上限は60秒)。', run: function (a) {
          k.paint(a, base + ' ' + P + 'tx ' + P + 'nt'); paintTx(a, { stock: STOCK1, orders: [Q1], rows: [['注文を挿入 { qty: 2 } · 取り消し', 'bad'], ['stock unchanged', 'bad']], label: 'トランザクション · 中止', tone: 'red' });
          a.text(P + 'nt', '1ドキュメントなら: <b>updateOne({ _id, stock: { $gte: 2 } }, { $inc: { stock: -2 }, $push: { holds: … } })</b> → アトミック、セッション不要');
        }, wait: 4200 },
        { line: [2], say: 'まとめ: ほとんどの書き込みが<b>1つのドキュメント</b>で済むように設計し、複数を一緒に変える必要があるときにトランザクションを使います。', run: function (a) {
          k.paint(a, base + ' ' + P + 'tx ' + P + 'nt ' + P + 'moral'); paintTx(a, { stock: STOCK1, orders: [Q1], rows: [['注文を挿入 { qty: 2 } · 取り消し', 'bad'], ['stock unchanged', 'bad']], label: 'トランザクション · 中止', tone: 'red' });
          a.text(P + 'nt', '1ドキュメントなら: <b>updateOne({ _id, stock: { $gte: 2 } }, { $inc: { stock: -2 }, $push: { holds: … } })</b> → アトミック、セッション不要');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. Schema design patterns ======================= */
  (function () {
    var PER_DAY = 24 * 60, PER_BUCKET = 60, BUCKETS = PER_DAY / PER_BUCKET;
    var BOOKS = 5000, OUTLIERS = 2, CAP = 50, TYPICAL = 20, BIG = 3000;
    var VIEWS = 8000, REVIEWS = 12000, NEW_REV = 300, RSUM = 52440;
    var READS = VIEWS * REVIEWS, AVG = (RSUM / REVIEWS).toFixed(2);
    if (BUCKETS !== 24 || READS !== 96000000 || AVG !== '4.37' || BIG <= CAP || TYPICAL > CAP) throw new Error('mongodb schema-patterns: data drifted');
    var k = kit(), P = 'tmongodb-sp-';
    var dots = range(96).map(function () { return '<i></i>'; }).join('');
    var bars = range(BUCKETS).map(function () { return '<i></i>'; }).join('');
    var PAT = [['bucket', '小さなドキュメントが大量 → 少数のバケットに', 'blue'], ['outlier', 'まれな巨大ケース → 別に保管', 'amber'], ['computed', '繰り返す計算 → 結果を保存', 'green']];
    var chips = function (a, on) { PAT.forEach(function (p, i) { a[i === on ? 'add' : 'rm'](P + 'p' + i, 'glow'); a[on >= 0 && i !== on ? 'add' : 'rm'](P + 'p' + i, 'dim'); }); };
    var pats = ids(P + 'p', 3).join(' ');
    S.push({
      level: 'adv', id: 'schema-patterns', title: 'スキーマ設計パターン', pillar: 'モデリング', file: 'patterns.js', lang: 'javascript',
      tag: 'よくある形を3つの名前付きパターンで解決します。小さなドキュメントを<b>バケット</b>にまとめ、まれな<b>外れ値</b>を別にし、値を毎回計算せず<b>計算済み</b>で保存します。',
      code: [
        '// 1) bucket: one doc per sensor-hour',
        'db.temps.updateOne(',
        '  { sensor: \'wh-1\', hour: h,',
        '    n: { $lt: 60 } },',
        '  { $push: { r: { m: 7, c: 18.5 } },',
        '    $inc: { n: 1 } },',
        '  { upsert: true })',
        '// 1,440 docs/day → 24',
        '// 2) outlier: cap the array, flag it',
        'const book = { _id: \'b1\',',
        '  alsoBought: [ /* first 50 ids */ ],',
        '  hasExtras: true }',
        'db.alsoBought.find({ bookId: \'b1\' })',
        '// 3) computed: keep the sums current',
        'db.books.updateOne({ _id: \'b1\' },',
        '  { $inc: { ratingSum: 5,',
        '            ratingCount: 1 } })',
        '// avg = ratingSum / ratingCount'
      ].join('\n'),
      html:
        PAT.map(function (p, i) {
          return k.I(P + 'p' + i, 16 + i * 260, 12, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 248, cls: 'tmongodb-stat ' + p[2] + ' hidden' });
        }).join('') +
        k.I(P + 'b1', 16, 96, '<div class="tmongodb-tn">前 · 1分ごとに1ドキュメント</div><div class="tmongodb-ad-dots">' + dots + '</div><div class="tmongodb-m">… センサー1台で1日1,440件</div>', { w: 372, cls: 'tmongodb-doc red hidden' }) +
        k.I(P + 'b2', 412, 96, '<div class="tmongodb-tn">後 · 1時間ごとに1バケット</div><div class="tmongodb-ad-bars">' + bars + '</div>' +
          L('{ ' + K('sensor') + ': ' + Q('wh-1') + ', ' + K('hour') + ': ' + N(7) + ', ' + K('n') + ': ' + N(60) + ',') + L(K('r') + ': [ { m: 0, c: 18.4 }, … 60 ] }', 1), { w: 372, cls: 'tmongodb-doc green hidden' }) +
        k.I(P + 'bs', 16, 262, '<b>1,440 → 24</b><small>センサー1台・1日あたりのドキュメントとインデックス項目</small>', { w: 768, cls: 'tmongodb-stat green hidden' }) +
        k.I(P + 'o1', 16, 96, '<div class="tmongodb-tn">alsoBought 配列の長さ</div>' +
          '<div class="tmongodb-ad-hrow"><span>ふつうの本</span><b class="tmongodb-ad-hbar" style="width:' + (TYPICAL / 10) + 'px"></b><em>20</em></div>' +
          '<div class="tmongodb-ad-hrow"><span>ベストセラー</span><b class="tmongodb-ad-hbar red" style="width:300px"></b><em>3,000</em></div>' +
          '<div class="tmongodb-m">5,000冊のうち2冊がこの状態</div>', { w: 372, cls: 'tmongodb-doc amber hidden' }) +
        k.I(P + 'o2', 412, 96, '<div class="tmongodb-tn">outlier pattern</div>' +
          L('{ ' + K('_id') + ': ' + Q('b1') + ',') + L(K('alsoBought') + ': [ <span class="tmongodb-m">最初の50件</span> ],', 1) + L(K('hasExtras') + ': ' + N('true') + ' }', 1) +
          L('<span class="tmongodb-m">残り → alsoBought コレクション</span>'), { w: 372, cls: 'tmongodb-doc green hidden' }) +
        k.I(P + 'os', 16, 262, '<b>4,998冊: 1回の読み取り · 2冊: 2回</b><small>よくあるケースはシンプルで速いまま</small>', { w: 768, cls: 'tmongodb-stat green hidden' }) +
        k.I(P + 'c1', 16, 96, '<div class="tmongodb-tn">ページを開くたびに計算</div>' +
          '<div class="tmongodb-ad-calc">8,000回の表示 × 12,000件のレビュー</div><div class="tmongodb-ad-calc red">= 1日96,000,000回の読み取り</div>', { w: 372, cls: 'tmongodb-doc red hidden' }) +
        k.I(P + 'c2', 412, 96, '<div class="tmongodb-tn">computed pattern</div>' +
          L('{ ' + K('_id') + ': ' + Q('b1') + ',') + L(K('ratingSum') + ': ' + N('52,440') + ',', 1) + L(K('ratingCount') + ': ' + N('12,000') + ' }', 1) +
          '<div class="tmongodb-ad-calc green">平均 = 4.37 · 1日300回の小さな書き込み</div>', { w: 372, cls: 'tmongodb-doc green hidden' }) +
        k.I(P + 'nt', 16, 330, '–', { w: 768, cls: 'tmongodb-note lg blue hidden' }) +
        k.moral(P + 'moral', '図のためではなく、負荷に合わせてドキュメントを形作る'),
      steps: [
        { line: [0], say: '<b>スキーマパターン</b>は、よくあるデータと負荷の形に対する、名前の付いた再利用できる答えです。よく出会う3つを見ていきます。', run: function (a) {
          k.paint(a, pats); chips(a, -1);
        }, wait: 3400 },
        { line: [0, 7], say: '倉庫のセンサーが<b>1分ごと</b>に値を送ります。1件ずつドキュメントにすると、1日に1,440件の小さなドキュメントとインデックス項目ができます。', run: function (a) {
          k.paint(a, pats + ' ' + P + 'b1'); chips(a, 0);
        }, wait: 3600 },
        { line: [1, 2, 3, 4, 5, 6], say: '<b>バケット</b>: センサー1台・1時間ごとに1ドキュメント。値は $push で追加し、n が60になると upsert が新しいバケットを作ります。', run: function (a) {
          k.paint(a, pats + ' ' + P + 'b1 ' + P + 'b2'); chips(a, 0);
        }, wait: 3800 },
        { line: [7], say: '1,440件のドキュメントが<b>24</b>件になり、インデックス項目は60分の1、1時間分のデータは1回で読めます(時系列コレクションはこれを自動で行います)。', run: function (a) {
          k.paint(a, pats + ' ' + P + 'b1 ' + P + 'b2 ' + P + 'bs'); chips(a, 0);
        }, wait: 3800 },
        { line: [8], say: 'ほとんどの本の「一緒に買われた」ID は20件ほどですが、ベストセラーは<b>3,000</b>件あります。すべての本を最悪のケースに合わせて設計するのは無駄です。', run: function (a) {
          k.paint(a, pats + ' ' + P + 'o1'); chips(a, 1);
        }, wait: 3600 },
        { line: [9, 10, 11, 12], say: '<b>外れ値</b>: 本には最初の50件だけを入れ、<b>hasExtras: true</b> を付けます。残りを取りに2回目のクエリが要るのは、外れ値の2冊だけです。', run: function (a) {
          k.paint(a, pats + ' ' + P + 'o1 ' + P + 'o2 ' + P + 'os'); chips(a, 1);
        }, wait: 3800 },
        { line: [13], say: '本のページには平均評価を出します。表示のたびに計算すると、12,000件のレビューを1日8,000回読むことになり、<b>9,600万回</b>の読み取りです。', run: function (a) {
          k.paint(a, pats + ' ' + P + 'c1'); chips(a, 2);
        }, wait: 3800 },
        { line: [14, 15, 16, 17], say: '<b>計算済み</b>: 本に ratingSum と ratingCount を持たせ、新しいレビューごとに $inc します。1日300回の小さな書き込みで済み、平均は割り算1回です。', run: function (a) {
          k.paint(a, pats + ' ' + P + 'c1 ' + P + 'c2'); chips(a, 2);
        }, wait: 4000 },
        { line: [0], say: 'まとめ: データが<b>どう書かれ、どう読まれるか</b>に合わせてモデルを作ります。多いものはバケットに、まれなものは分け、繰り返す計算は前もって。', run: function (a) {
          k.paint(a, pats + ' ' + P + 'c1 ' + P + 'c2 ' + P + 'moral'); chips(a, -1);
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 4. Replica sets & sharding ======================= */
  (function () {
    var NODES = 3, MAJ = Math.floor(NODES / 2) + 1, SHARDS = 3, DATA_GB = 300, LAG_MS = 120;
    if (MAJ !== 2 || DATA_GB / SHARDS !== 100) throw new Error('mongodb replication-sharding: data drifted');
    var k = kit(), P = 'tmongodb-rs-';
    var NX = [320, 90, 550], NY = [40, 196, 196];
    var node = function (a, i, role, tn) { a.text(P + 'n' + i + 'r', role); tone(a, P + 'n' + i, tn); };
    var roles = function (a, down) {
      if (!down) { node(a, 0, 'プライマリ', 'green'); node(a, 1, 'セカンダリ', 'blue'); node(a, 2, 'セカンダリ', 'blue'); return; }
      node(a, 0, '停止', 'red'); node(a, 1, 'プライマリ', 'green'); node(a, 2, 'セカンダリ', 'blue');
    };
    var CH = [['a', 'c'], ['b', 'e'], ['d', 'f']];
    var shard = function (a, hot) {
      range(SHARDS).forEach(function (i) {
        a.rm(P + 'h' + i, 'tmongodb-hit tmongodb-ad-hot');
        if (hot === 'all' || hot === i) a.add(P + 'h' + i, 'tmongodb-hit');
        if (hot === 'heat' && i === 2) a.add(P + 'h' + i, 'tmongodb-ad-hot');
      });
    };
    var REP = P + 'app ' + ids(P + 'n', 3).join(' ');
    var SHD = P + 'app2 ' + P + 'ms ' + P + 'cfg ' + ids(P + 'h', 3).join(' ');
    S.push({
      level: 'adv', id: 'replication-sharding', title: 'レプリカセットとシャーディング', pillar: 'スケール', file: 'cluster.js', lang: 'javascript',
      tag: '<b>レプリカセット</b>は複数のサーバーにデータのコピーを持ち、可用性を高めます。<b>シャーディング</b>は<b>シャードキー</b>でコレクションを複数のシャードに分け、1台を超えて大きくできます。',
      code: [
        '// replica set: 1 primary + 2 secondaries',
        'rs.status()        // who is PRIMARY?',
        'db.orders.insertOne(doc,',
        '  { writeConcern: { w: \'majority\' } })',
        '// primary down → election, new primary',
        '// drivers retry writes automatically',
        'db.orders.find().readPref(',
        '  \'secondaryPreferred\')  // may be stale',
        '',
        '// sharding: split one big collection',
        'sh.shardCollection(\'kumo.orders\',',
        '  { customerId: \'hashed\' })',
        'db.orders.find({ customerId: 42 })',
        '// → 1 shard (targeted)',
        'db.orders.find({ status: \'paid\' })',
        '// → all shards (scatter-gather)',
        '// bad key: { createdAt: 1 } → hot shard'
      ].join('\n'),
      html: LL.svg(
        k.W(P + 'wa', 'M 186 70 L 314 70', {}) +
        k.W(P + 'w1', 'M 360 108 L 220 190', {}) + k.W(P + 'w2', 'M 440 108 L 580 190', {}) +
        k.W(P + 'wn', 'M 280 230 L 544 230', {}) +
        k.W(P + 'ws0', 'M 400 92 L 140 196', {}) + k.W(P + 'ws1', 'M 400 92 L 400 196', {}) + k.W(P + 'ws2', 'M 400 92 L 660 196', {})) +
        k.I(P + 'app', 16, 44, '<b>app</b><small>driver</small>', { w: 170, cls: 'tmongodb-stat gray hidden' }) +
        range(NODES).map(function (i) {
          return k.I(P + 'n' + i, NX[i], NY[i], '<div class="tmongodb-ad-nd">node ' + (i + 1) + '</div><b id="' + P + 'n' + i + 'r">–</b><small>oplog · 全データのコピー</small>', { w: 180, cls: 'tmongodb-stat blue hidden' });
        }).join('') +
        k.I(P + 'ack', 560, 44, '<b>3台中2台</b><small>w: \'majority\' に必要な応答</small>', { w: 224, cls: 'tmongodb-stat green hidden' }) +
        k.I(P + 'app2', 16, 30, '<b>app</b><small>driver</small>', { w: 150, cls: 'tmongodb-stat gray hidden' }) +
        k.I(P + 'ms', 300, 30, '<b>mongos</b><small>router</small>', { w: 200, cls: 'tmongodb-stat purple hidden' }) +
        k.I(P + 'cfg', 600, 30, '<b>config servers</b><small>which chunk lives where</small>', { w: 184, cls: 'tmongodb-stat gray hidden' }) +
        range(SHARDS).map(function (i) {
          return k.I(P + 'h' + i, 40 + i * 260, 196, '<div class="tmongodb-tn">shard ' + (i + 1) + ' · レプリカセット</div><div class="tmongodb-ad-chunks">' +
            CH[i].map(function (c) { return '<span>chunk ' + c + '</span>'; }).join('') + '</div><div class="tmongodb-m">約100 GB</div>', { w: 200, cls: 'tmongodb-doc blue hidden' });
        }).join('') +
        k.I(P + 'nt', 16, 320, '–', { w: 768, cls: 'tmongodb-note lg blue hidden' }) +
        k.moral(P + 'moral', 'レプリカで止まらず、シャードで大きくなる'),
      steps: [
        { line: [0, 1], say: '<b>レプリカセット</b>はふつう同じデータを持つ3台のサーバーです。<b>プライマリ</b>1台がすべての書き込みを受け、<b>セカンダリ</b>2台がそれをコピーします。', run: function (a) {
          k.paint(a, REP + ' ' + P + 'wa'); roles(a, false);
        }, wait: 3600 },
        { line: [2, 3], say: '書き込みはプライマリの <b>oplog</b> に入り、セカンダリがそれを再生します。<b>w: \'majority\'</b> なら、3台中2台が書き込みを持った時点でアプリに "ok" が返ります。', run: function (a) {
          k.paint(a, REP + ' ' + P + 'wa ' + P + 'w1 ' + P + 'w2 ' + P + 'ack'); roles(a, false);
          a.send(P + 'n0', P + 'n1', 'oplog'); a.send(P + 'n0', P + 'n2', 'oplog');
        }, wait: 3800 },
        { line: [4, 5], say: 'プライマリが落ちました。残りのノードが数秒で<b>選挙</b>を行い、ノード2が新しいプライマリになります。ドライバーはそれを見つけて書き込みを<b>再試行</b>します。', run: function (a) {
          k.paint(a, REP + ' ' + P + 'wn'); roles(a, true); a.flash(P + 'n0', 'shake');
        }, wait: 3800 },
        { line: [6, 7], say: '読み取りは既定でプライマリに行きます。<b>secondaryPreferred</b> にすると読み取りを分散できますが、セカンダリは少し遅れていることがあります(例: 120 ms)。', run: function (a) {
          k.paint(a, REP + ' ' + P + 'wn ' + P + 'nt'); roles(a, true);
          a.text(P + 'nt', 'レプリケーションの目的は<b>可用性</b>と安全なコピーで、書き込み性能を増やすことではありません。すべてのノードがすべての書き込みを保存します。');
        }, wait: 3800 },
        { line: [9, 10, 11], say: '1台で足りなくなったら(ここでは注文300 GB)、<b>シャーディング</b>します。各シャードはそれぞれレプリカセットで、<b>mongos</b> ルーターがクエリを振り分け、コンフィグサーバーが配置図を持ちます。', run: function (a) {
          k.paint(a, SHD); shard(a, null);
        }, wait: 4000 },
        { line: [12, 13], say: '<b>シャードキー</b>がドキュメントの置き場所を決めます。キーを含むクエリ(customerId 42)は<b>1つのシャード</b>だけに届きます。これがターゲットクエリです。', run: function (a) {
          k.paint(a, SHD + ' ' + P + 'ws1'); shard(a, 1); a.send(P + 'ms', P + 'h1', 'customerId: 42');
        }, wait: 3800 },
        { line: [14, 15], say: 'キーを含まないクエリは<b>すべてのシャード</b>に問い合わせ、答えをまとめる必要があります(スキャッター・ギャザー)。時々なら問題ありませんが、主要なクエリだと高くつきます。', run: function (a) {
          k.paint(a, SHD + ' ' + P + 'ws0 ' + P + 'ws1 ' + P + 'ws2'); shard(a, 'all');
        }, wait: 3800 },
        { line: [16], say: '<b>createdAt</b> のように増え続けるキーだと、新しい挿入はすべて最後のチャンクに行きます。1つの<b>ホットシャード</b>だけが忙しく、ほかは暇です。ハッシュ化したキーなら分散します。', run: function (a) {
          k.paint(a, SHD + ' ' + P + 'ws2 ' + P + 'nt'); shard(a, 'heat');
          a.text(P + 'nt', 'よいシャードキー: <b>カーディナリティが高い</b>、<b>均等に分散する</b>、<b>よく使うクエリ</b>に含まれる。');
        }, wait: 4000 },
        { line: [0, 9], say: 'まとめ: レプリカセットで<b>止まらず</b>、シャーディングで<b>大きくなれます</b>。シャードキーはクエリのパターンから選びます。', run: function (a) {
          k.paint(a, SHD + ' ' + P + 'nt ' + P + 'moral'); shard(a, null);
          a.text(P + 'nt', 'よいシャードキー: <b>カーディナリティが高い</b>、<b>均等に分散する</b>、<b>よく使うクエリ</b>に含まれる。');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'aggregation': {
      facts: [['$match', 'ドキュメントを絞り込む。パイプラインの先頭ならインデックスを使える'], ['$unwind', '配列の要素ごとに1件の出力ドキュメント'], ['$group', '_id でまとめ、アキュムレータを計算する($sum、$avg、$max、$push)'],
        ['メモリ', 'ステージごとに100 MB。大きなステージはディスクに書き出す(allowDiskUse)'], ['$merge / $out', '結果をコレクションに書き込む']],
      pitfalls: ['$match の前に $unwind を置き、絞り込む前にすべての配列を展開してしまう。', '画面表示のたびに巨大なコレクション全体を $group する(事前集計を使うべき)。', '外部フィールドにインデックスがないと、多数のドキュメントに対する $lookup が遅くなることを忘れる。'],
      uses: ['売上ダッシュボードと月次レポート。', 'イベントデータを $merge で日次サマリーにする。', '$facet を使った検索ページ: 結果とフィルターごとの件数を一度に。'],
      interview: [{ q: 'なぜ $match はふつうパイプラインの先頭に置くべきなのですか?', a: '後ろのすべてのステージが処理するドキュメント数を減らせ、先頭でしかインデックスを使えないからです。オプティマイザーが一部のステージを動かしますが、自分でもよい順番で書くべきです。' }]
    },
    'transactions': {
      facts: [['1ドキュメントのアトミック性', '1つのドキュメントへの書き込みは、入れ子のフィールドを含めてすべて成功かすべて取り消し'], ['withTransaction', 'コールバックを実行してコミットし、一時的なエラーでは再試行する'],
        ['前提条件', 'レプリカセットかシャードクラスター(単体サーバーは不可)'], ['時間の上限', 'transactionLifetimeLimitSeconds、既定で60秒']],
      pitfalls: ['1ドキュメントの書き込みで済むように設計せず、何でもトランザクションで包む。', '長いトランザクションがロックとキャッシュを抱え込み、最後に中止される。', '操作の1つに { session } を渡し忘れ、それだけトランザクションの外で実行される。'],
      uses: ['2つの口座の間でお金を移す。', '注文・在庫・支払いの記録を必ず一致させる。', '複数のコレクションで使うキーを一度に変更する。'],
      interview: [{ q: '同じドキュメントの2つのフィールドを更新するのに、トランザクションは必要ですか?', a: 'いいえ。1つのドキュメントへの1回の更新は、複数の演算子や入れ子のフィールドを含めてアトミックです。トランザクションは複数のドキュメントやコレクションにまたがる変更のためのものです。' }]
    },
    'schema-patterns': {
      facts: [['バケット', '関連する多数の小さな項目を(時間や件数ごとに)1つのドキュメントにまとめる'], ['外れ値', 'よくあるケースに合わせて設計し、まれな巨大ケースには目印を付ける'],
        ['計算済み', '導出した値を保存し、書き込み時に更新する'], ['時系列コレクション', '測定値向けの組み込みバケット化(MongoDB 5.0+)']],
      pitfalls: ['上限のないバケットが、際限なく伸びる配列になる。', '計算済みの値を一部の処理でしか更新せず、ずれていく。', 'まれな外れ値を中心にスキーマ全体を作ってしまう。'],
      uses: ['IoT の測定値やメトリクス。', '一部のアカウントだけがフォロワー数百万人を持つソーシャル機能。', 'アクセスの多いページに出すカウンター、合計、平均。'],
      interview: [{ q: '計算済みパターンとは何で、どんなリスクがありますか?', a: '合計や件数などの結果を保存し、入力が変わるたびに更新することで、読み取りを安く保つ方法です。リスクはずれです。すべての書き込み経路で、できれば同じアトミックな更新の中で更新する必要があり、修復ジョブもあると安心です。' }]
    },
    'replication-sharding': {
      facts: [['レプリカセット', '同じデータを持つプライマリとセカンダリ。自動フェイルオーバー'], ['Oplog', 'セカンダリが再生する、書き込みの順序付きログ'], ['書き込み保証 majority', '投票メンバーの過半数が書き込みを持ってから応答する'],
        ['シャードキー', 'どのシャードがドキュメントを持つかを決めるフィールド'], ['mongos', '各クエリを正しいシャードに送るルーター']],
      pitfalls: ['セカンダリから読んで、自分の最新の書き込みが見えると思い込む。', '単調に増えるシャードキーで、1つのホットシャードができる。', 'インデックスや大きなサーバーで足りるのに、早すぎるシャーディングをする。'],
      uses: ['本番のすべてのデータベースに3ノードのレプリカセット。', '非常に大きい、または書き込みの多いコレクションのシャーディング。', 'ゾーンシャーディングで一部のデータを指定したリージョンに置く。'],
      interview: [{ q: 'よいシャードキーの条件は何ですか?', a: 'カーディナリティが高いこと、書き込みが均等に分散すること、よく使うクエリに含まれて1つのシャードに絞れることです。タイムスタンプのように増え続けるだけのキーは、ハッシュ化するか別のフィールドと組み合わせない限り避けます。' }]
    }
  });
})();
