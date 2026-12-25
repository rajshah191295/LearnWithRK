/* MongoDB track: Intermediate lessons (level 'mid'): embed vs reference, indexes & explain(), Mongoose schemas.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (mongosh / Node.js).
 * Every step paints its full end state (kit.paint shows exactly the listed items).
 * Every class and id starts with tmongodb- (shared pieces in core.css, level pieces in intermediate.css).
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

  /* ======================= 1. Embed or reference ======================= */
  (function () {
    var ITEMS = [['Kite Song', 2, 900], ['Tea at Dawn', 1, 1200]];
    var TOTAL = sum(ITEMS.map(function (it) { return it[1] * it[2]; }));
    var REVIEWS = 12000, REV_BYTES = 400, LIMIT_MB = 16, AUTHOR_BOOKS = 40;
    var REV_MB = REVIEWS * REV_BYTES / 1e6;
    if (TOTAL !== 3000 || REV_MB !== 4.8 || ITEMS.length !== 2) throw new Error('mongodb embed-vs-reference: data drifted');
    var k = kit(), P = 'tmongodb-er-';
    var QN = ['一緒に読む?', '何件ある?', '共有? 所有?', '増え続ける?'];
    var order = L('{') + L(K('customer') + ': ' + Q('Aiko Mori') + ',', 1) + L(K('items') + ': [', 1) +
      ITEMS.map(function (it, i) {
        return L('{ ' + K('title') + ': ' + Q(it[0]) + ', ' + K('qty') + ': ' + N(it[1]) + ',', 2) +
          L(K('price') + ': ' + N(it[2]) + ' }' + (i < ITEMS.length - 1 ? ',' : ''), 3, P + 'p' + i);
      }).join('') + L(']', 1) + L('}');
    var VD = [['embed', 'order items', 'green'], ['reference', 'reviews', 'blue'], ['reference', 'author', 'blue']];
    var base = P + 'qs ' + P + 'ord';
    var verdict = function (n) { return ids(P + 'v', n).join(' '); };
    S.push({
      level: 'mid', id: 'embed-vs-reference', title: '埋め込むか、参照するか?', pillar: 'モデリング', file: 'model.js', lang: 'javascript',
      tag: '一緒に読まれて小さいままのデータは<b>埋め込み</b>、際限なく増えるデータや多くのドキュメントが共有するデータは<b>参照</b>にします。',
      code: [
        '// Kumo Books · embed or reference?',
        '// 1) order items: few, read together',
        'db.orders.insertOne({',
        '  customer: \'Aiko Mori\',',
        '  items: [',
        '    { title: \'Kite Song\', qty: 2,',
        '      price: 900 },     // price then',
        '    { title: \'Tea at Dawn\', qty: 1,',
        '      price: 1200 } ]',
        '})',
        '// 2) reviews: thousands, growing',
        'db.reviews.insertOne({ bookId: \'b1\',',
        '  stars: 5, text: \'Loved it\' })',
        'db.reviews.createIndex({ bookId: 1 })',
        'db.reviews.find({ bookId: \'b1\' })',
        '  .sort({ at: -1 }).limit(10)',
        '// 3) author: shared by 40 books',
        'db.books.aggregate([',
        '  { $match: { _id: \'b1\' } },',
        '  { $lookup: { from: \'authors\',',
        '      localField: \'authorId\',',
        '      foreignField: \'_id\',',
        '      as: \'author\' } }',
        '])',
        '// copy only what lists need:',
        '// { authorId: \'a7\', authorName: \'Mei Sato\' }'
      ].join('\n'),
      html: LL.svg(k.W(P + 'w', 'M 590 150 L 590 196', {})) +
        k.I(P + 'qs', 0, 10, '<div class="tmongodb-chips">' + QN.map(function (q, i) {
          return '<span class="tmongodb-chip big purple">' + (i + 1) + ' · ' + q + '</span>';
        }).join('') + '</div>', { w: 800, cls: 'hidden' }) +
        k.I(P + 'ord', 16, 60, '<div class="tmongodb-tn">orders · 1つのドキュメント</div>' + order, { w: 360, cls: 'tmongodb-doc lg green hidden' }) +
        k.I(P + 'r1', 400, 60, '<div class="tmongodb-tn">Rust &amp; Rain のレビュー</div>' +
          '<div class="tmongodb-mi-big" id="' + P + 'rc">3</div>' +
          '<div class="tmongodb-mi-bar"><i id="' + P + 'rb"></i></div>' +
          '<div class="tmongodb-mi-sub" id="' + P + 'rs">–</div>', { w: 384, cls: 'tmongodb-doc lg amber hidden' }) +
        k.I(P + 'bk', 400, 60, '<div class="tmongodb-tn">books</div>' + L('{ ' + K('_id') + ': ' + Q('b1') + ', ' + K('title') + ': ' + Q('Rust &amp; Rain') + ',') +
          L(K('authorId') + ': ' + Q('a7') + ' }', 1), { w: 384, cls: 'tmongodb-doc blue hidden' }) +
        k.I(P + 'rv', 400, 196, '<div class="tmongodb-tn">reviews · 12,000件の小さなドキュメント</div>' +
          L('{ ' + K('bookId') + ': ' + Q('b1') + ', ' + K('stars') + ': ' + N(5) + ', … }') +
          L('{ ' + K('bookId') + ': ' + Q('b1') + ', ' + K('stars') + ': ' + N(4) + ', … }') +
          L('<span class="tmongodb-m">インデックス { bookId: 1 } → 新しい10件を一度に</span>'), { w: 384, cls: 'tmongodb-doc amber hidden' }) +
        k.I(P + 'au', 400, 196, '<div class="tmongodb-tn">authors</div>' + L('{ ' + K('_id') + ': ' + Q('a7') + ', ' + K('name') + ': ' + Q('Mei Sato') + ',') +
          L(K('bio') + ': ' + Q('…') + ' }', 1) + L('<span class="tmongodb-m">40冊で共有: 紹介文の更新は1回</span>'), { w: 384, cls: 'tmongodb-doc purple hidden' }) +
        k.I(P + 'lk', 400, 196, '<div class="tmongodb-tn">$lookup result</div>' + L('{ ' + K('_id') + ': ' + Q('b1') + ', ' + K('title') + ': ' + Q('Rust &amp; Rain') + ',') +
          L(K('author') + ': [ { ' + K('name') + ': ' + Q('Mei Sato') + ', … } ] }', 1), { w: 384, cls: 'tmongodb-doc purple hidden' }) +
        k.I(P + 'xr', 400, 196, '<div class="tmongodb-tn">extended reference</div>' + L('{ ' + K('title') + ': ' + Q('Rust &amp; Rain') + ',') +
          L(K('authorId') + ': ' + Q('a7') + ',', 1) + L(K('authorName') + ': ' + Q('Mei Sato') + ' }', 1) +
          L('<span class="tmongodb-m">一覧ページは結合不要、紹介文は authors に</span>'), { w: 384, cls: 'tmongodb-doc purple hidden' }) +
        k.I(P + 'rd', 16, 290, '<b>1回の読み取り</b><small>注文と品目、結合なし</small>', { w: 360, cls: 'tmongodb-stat green hidden' }) +
        VD.map(function (v, i) {
          return k.I(P + 'v' + i, 16 + i * 260, 348, '<b>' + v[0] + '</b> <i>·</i> ' + v[1], { w: 248, cls: 'tmongodb-chip big ' + v[2] + ' hidden', style: 'justify-content:center' });
        }).join('') +
        k.moral(P + 'moral', '一緒に読むものは埋め込み、増えるものと共有するものは参照'),
      steps: [
        { line: [0], say: 'どの関係にも同じ問いを立てます。<b>一緒に読む</b>か、<b>何件</b>あるか、<b>共有</b>されるか、<b>増え続ける</b>か?', run: function (a) {
          k.paint(a, P + 'qs');
        }, wait: 3600 },
        { line: [1, 2, 3, 4, 5, 6, 7, 8, 9], say: '注文の品目は少なく、いつも注文と一緒に表示され、注文に属します。<b>埋め込み</b>にすれば、注文ページは<b>1回の読み取り</b>です。', run: function (a) {
          k.paint(a, base + ' ' + P + 'rd ' + verdict(1)); a.rm([P + 'p0', P + 'p1'], 'tmongodb-hl');
        }, wait: 3600 },
        { line: [5, 6], say: '埋め込みは<b>履歴</b>も残します。翌月に本が値上がりしても、注文にはその時に払った価格(900)が残ります。', run: function (a) {
          k.paint(a, base + ' ' + P + 'rd ' + verdict(1)); a.add([P + 'p0', P + 'p1'], 'tmongodb-hl');
        }, wait: 3600 },
        { line: [10], say: 'レビューは違います。ベストセラーには<b>12,000</b>件も集まります。埋め込むと1冊のドキュメントで4.8 MB になり、<b>16 MB</b> の上限に近づいていきます。', run: function (a) {
          k.paint(a, base + ' ' + P + 'rd ' + P + 'r1 ' + verdict(1)); a.rm([P + 'p0', P + 'p1'], 'tmongodb-hl');
          a.text(P + 'rc', comma(REVIEWS) + ' <small>reviews</small>');
          a.css(P + 'rb', 'width', (100 * REV_MB / LIMIT_MB).toFixed(0) + '%');
          a.text(P + 'rs', REV_MB + ' MB(ドキュメント上限 16 MB のうち)');
        }, wait: 3800 },
        { line: [11, 12, 13, 14, 15], say: 'そこで<b>参照</b>にします。レビューはそれぞれ <b>bookId</b> を持つ小さなドキュメントです。bookId のインデックスで新しい10件をすばやく取れます。', run: function (a) {
          k.paint(a, base + ' ' + P + 'rd ' + P + 'bk ' + P + 'rv ' + verdict(2)); a.rm([P + 'p0', P + 'p1'], 'tmongodb-hl');
        }, wait: 3800 },
        { line: [16], say: '著者は40冊に<b>共有</b>されます。紹介文を各冊にコピーすると、変更のたびに40回の更新です。だから <b>authorId</b> を保存し、著者は別に置きます。', run: function (a) {
          k.paint(a, base + ' ' + P + 'rd ' + P + 'bk ' + P + 'au ' + P + 'w ' + verdict(3)); a.rm([P + 'p0', P + 'p1'], 'tmongodb-hl');
        }, wait: 3800 },
        { line: [17, 18, 19, 20, 21, 22, 23], say: '画面に両方が必要なら、集計の中で <b>$lookup</b> が読み取り時に結合します。動きますが、1つのドキュメントを読むより高くつきます。', run: function (a) {
          k.paint(a, base + ' ' + P + 'rd ' + P + 'bk ' + P + 'lk ' + P + 'w ' + verdict(3)); a.rm([P + 'p0', P + 'p1'], 'tmongodb-hl');
        }, wait: 3800 },
        { line: [24, 25], say: '中間の方法が<b>拡張参照</b>です。一覧に必要な少しのフィールド(authorName)だけをコピーし、著者の詳細は ID の先に置きます。', run: function (a) {
          k.paint(a, base + ' ' + P + 'rd ' + P + 'bk ' + P + 'xr ' + P + 'w ' + verdict(3)); a.rm([P + 'p0', P + 'p1'], 'tmongodb-hl');
        }, wait: 3800 },
        { line: [0], say: 'まとめ: 一緒に読み、小さいままのものは<b>埋め込み</b>。際限なく増えるもの、共有されるものは<b>参照</b>。', run: function (a) {
          k.paint(a, base + ' ' + P + 'rd ' + P + 'bk ' + P + 'xr ' + P + 'w ' + verdict(3) + ' ' + P + 'moral'); a.rm([P + 'p0', P + 'p1'], 'tmongodb-hl');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 2. Indexes & explain() ======================= */
  (function () {
    var DOCS = 50000, BLOCK = 1000, BLOCKS = DOCS / BLOCK;
    var HITB = [3, 7, 12, 18, 22, 29, 35, 41, 47], HITN = [3, 2, 4, 3, 2, 3, 3, 2, 3];
    var RET = sum(HITN), MS_SCAN = 180, MS_IX = 2;        /* example timings */
    if (BLOCKS !== 50 || RET !== 25 || HITB.length !== HITN.length || DOCS / RET !== 2000) throw new Error('mongodb indexes-explain: data drifted');
    var k = kit(), P = 'tmongodb-ix-';
    var COLS = 10, BW = 40, BH = 30, GX = 336, GY = 40;
    var cells = range(BLOCKS).map(function (i) {
      return '<i id="' + P + 'c' + i + '" style="left:' + ((i % COLS) * (BW + 4)) + 'px;top:' + (Math.floor(i / COLS) * (BH + 4)) + 'px"></i>';
    }).join('');
    var CELLS = ids(P + 'c', BLOCKS);
    var HITC = HITB.map(function (b) { return P + 'c' + b; });
    var grid = function (a, mode) {                      /* mode: idle | scan | ix */
      a.rm(CELLS, 'tmongodb-mi-seen tmongodb-mi-hit');
      a.rm(P + 'grid', 'tmongodb-mi-scanning');
      if (mode === 'scan') { a.add(CELLS, 'tmongodb-mi-seen'); a.add(HITC, 'tmongodb-mi-hit'); if (!a.instant) a.add(P + 'grid', 'tmongodb-mi-scanning'); }
      if (mode === 'ix') a.add(HITC, 'tmongodb-mi-hit');
    };
    var KEYS = [[40, 4], [41, 1], [42, RET], [43, 6], [44, 2], [45, 3]];
    var EX = {
      scan: [['stage', 'COLLSCAN'], ['keysExamined', '0'], ['totalDocsExamined', comma(DOCS)], ['nReturned', String(RET)], ['time', '~' + MS_SCAN + ' ms']],
      ix: [['stage', 'IXSCAN → FETCH'], ['keysExamined', String(RET)], ['totalDocsExamined', String(RET)], ['nReturned', String(RET)], ['time', '~' + MS_IX + ' ms']],
      esr: [['stage', 'IXSCAN → FETCH'], ['index', 'customerId_1_createdAt_-1_total_1'], ['SORT ステージ', 'none'], ['nReturned', '9'], ['time', '~' + MS_IX + ' ms']]
    };
    var exRows = function (a, key, tn) {
      a.text(P + 'ext', EX[key].map(function (r) { return '<div class="field"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>'; }).join(''));
      tone(a, P + 'ex', tn);
    };
    S.push({
      level: 'mid', id: 'indexes-explain', title: 'インデックスと explain()', pillar: 'パフォーマンス', file: 'orders_index.js', lang: 'javascript',
      tag: 'インデックスがないと、MongoDB は<b>すべてのドキュメント</b>を読みます(COLLSCAN)。インデックスはキーを並べたリストで、一致する場所へすぐ飛べます(IXSCAN)。どちらが実行されたかは <b>explain()</b> でわかります。',
      code: [
        '// Kumo Books · 50,000 orders',
        'const q = { customerId: 42 }',
        'db.orders.find(q)            // 25 orders',
        'db.orders.find(q)',
        '  .explain(\'executionStats\')',
        '// COLLSCAN · examined 50,000 · ret 25',
        'db.orders.createIndex({ customerId: 1 })',
        'db.orders.find(q).explain(\'executionStats\')',
        '// IXSCAN · keys 25 · docs 25 · ret 25',
        '',
        '// Equality, Sort, Range → key order',
        'db.orders.createIndex({ customerId: 1,',
        '  createdAt: -1, total: 1 })',
        'db.orders.find({ customerId: 42,',
        '    total: { $gt: 5000 } })',
        '  .sort({ createdAt: -1 })',
        '// the compound index also serves',
        '// customerId alone (prefix): drop old',
        'db.orders.dropIndex({ customerId: 1 })'
      ].join('\n'),
      html:
        k.I(P + 'gl', GX, 12, 'orders · 1マス = 1,000ドキュメント', { cls: 'tmongodb-cap hidden' }) +
        k.I(P + 'grid', GX, GY, cells + '<b class="tmongodb-mi-scan"></b>', { w: COLS * (BW + 4), h: 5 * (BH + 4), cls: 'tmongodb-mi-grid hidden' }) +
        k.I(P + 'idx', 16, 12, '<div class="tmongodb-tn">インデックス { customerId: 1 } · 整列済み</div>' + KEYS.map(function (kk, i) {
          return '<div class="tmongodb-mi-key' + (kk[0] === 42 ? ' on' : '') + '" id="' + P + 'k' + i + '"><b>' + kk[0] + '</b><span>→ ' + kk[1] + ' docs</span></div>';
        }).join(''), { w: 300, cls: 'tmongodb-doc blue hidden' }) +
        k.I(P + 'esr', 16, 12, '<div class="tmongodb-tn">複合インデックス · ESR の順</div>' +
          '<div class="tmongodb-mi-esr"><b>E</b><span>customerId: 1</span><small>まず等価条件</small></div>' +
          '<div class="tmongodb-mi-esr"><b>S</b><span>createdAt: -1</span><small>次に並べ替え</small></div>' +
          '<div class="tmongodb-mi-esr"><b>R</b><span>total: 1</span><small>最後に範囲</small></div>', { w: 300, cls: 'tmongodb-doc purple hidden' }) +
        k.I(P + 'ex', 16, 214, '<div class="tmongodb-tn">explain(\'executionStats\')</div><div id="' + P + 'ext"></div>', { w: 300, cls: 'card gray hidden' }) +
        k.I(P + 'ratio', 336, 222, '<b id="' + P + 'rn">2,000 : 1</b><small>返した1件あたりに調べたドキュメント数</small>', { w: 440, cls: 'tmongodb-stat red hidden' }) +
        k.I(P + 'nt', 336, 300, '–', { w: 440, cls: 'tmongodb-note blue hidden' }) +
        k.moral(P + 'moral', '調べたドキュメント数は、返したドキュメント数に近いのがよい'),
      steps: [
        { line: [0, 1, 2], say: 'Kumo Books には<b>50,000件の注文</b>があります。アカウントページは顧客42の注文を求めます。たった25件です。', run: function (a) {
          k.paint(a, P + 'gl ' + P + 'grid'); grid(a, 'idle');
        }, wait: 3400 },
        { line: [3, 4, 5], say: 'explain() は事実を示します。<b>COLLSCAN</b> です。インデックスがないので、サーバーは25件を探すために50,000件すべてを読みます。', run: function (a) {
          k.paint(a, P + 'gl ' + P + 'grid ' + P + 'ex'); grid(a, 'scan'); exRows(a, 'scan', 'red');
        }, wait: 3800 },
        { line: [5], say: '危険信号は<b>比率</b>です。返した1件ごとに2,000件を調べています。コレクションが大きくなるほど増えるので、ページは毎月遅くなります。', run: function (a) {
          k.paint(a, P + 'gl ' + P + 'grid ' + P + 'ex ' + P + 'ratio'); grid(a, 'scan'); exRows(a, 'scan', 'red');
        }, wait: 3800 },
        { line: [6], say: '<b>createIndex({ customerId: 1 })</b> は customerId の値を並べたリストを作り、それぞれがドキュメントを指します(B ツリー)。', run: function (a) {
          k.paint(a, P + 'gl ' + P + 'grid ' + P + 'idx'); grid(a, 'idle');
        }, wait: 3600 },
        { line: [7, 8], say: '今度のプランは <b>IXSCAN → FETCH</b> です。キー42へ飛び、25個のポインターをたどり、25件を読みます。180 ms ではなく約2 ms です。', run: function (a) {
          k.paint(a, P + 'gl ' + P + 'grid ' + P + 'idx ' + P + 'ex'); grid(a, 'ix'); exRows(a, 'ix', 'green');
        }, wait: 3800 },
        { line: [10, 11, 12, 13, 14, 15], say: 'フィルターと並べ替えには、複合インデックスを <b>ESR</b> の順にします。<b>E</b>(等価)のフィールド、次に <b>S</b>(並べ替え)のフィールド、最後に <b>R</b>(範囲)のフィールドです。', run: function (a) {
          k.paint(a, P + 'gl ' + P + 'grid ' + P + 'esr ' + P + 'ex'); grid(a, 'ix'); exRows(a, 'esr', 'green');
        }, wait: 3800 },
        { line: [13, 14, 15], say: 'インデックスがすでに createdAt の順に行を持っているので、プランに<b>SORT ステージがありません</b>。結果が大きくてもメモリ上で並べ替えません。', run: function (a) {
          k.paint(a, P + 'gl ' + P + 'grid ' + P + 'esr ' + P + 'ex ' + P + 'nt'); grid(a, 'ix'); exRows(a, 'esr', 'green');
          a.text(P + 'nt', '間違った順 { customerId: 1, total: 1, createdAt: -1 } → 範囲条件が順序を崩し、<b>SORT</b> ステージが戻ってきます。');
        }, wait: 3800 },
        { line: [16, 17, 18], say: 'インデックスはただではありません。挿入や更新のたびに<b>すべてのインデックス</b>を変える必要があり、RAM も使います。複合インデックスは customerId 単独の検索にも使えるので、古いものは削除します。', run: function (a) {
          k.paint(a, P + 'gl ' + P + 'grid ' + P + 'esr ' + P + 'ex ' + P + 'nt'); grid(a, 'ix'); exRows(a, 'esr', 'green');
          a.text(P + 'nt', 'インデックスは現在 <b>_id</b> + <b>{ customerId, createdAt, total }</b>。使われていないものは <b>$indexStats</b> で探します。');
        }, wait: 4000 },
        { line: [3, 4], say: 'まとめ: 重要なクエリにはすべて <b>explain()</b> をかけ、調べたドキュメント数と返したドキュメント数を比べます。', run: function (a) {
          k.paint(a, P + 'gl ' + P + 'grid ' + P + 'idx ' + P + 'ex ' + P + 'moral'); grid(a, 'ix'); exRows(a, 'ix', 'green');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. Mongoose schemas & validation ======================= */
  (function () {
    /* field, rule shown on the schema card */
    var RULES = [['title', 'String · 必須 · trim'], ['price', 'Number · 最小 0'], ['genre', 'String · enum sf | manga | essay'], ['stock', 'Number · 既定値 0'], ['tags', '[String]']];
    var BAD = [['price', '-5', 'n'], ['genre', 'cookbook', 's']];
    var ERRS = [['title', 'Path `title` is required.'], ['price', 'Path `price` (-5) is less than minimum allowed value (0).'], ['genre', '`cookbook` is not a valid enum value for path `genre`.']];
    var SAVED = [['_id', 'ObjectId(\'66c0…9a\')', ''], ['title', 'Kite Song', 's'], ['price', '900', 'n'], ['stock', '0', 'n'], ['tags', '[]', ''], ['createdAt', 'ISODate(\'2026-06-01T09:00Z\')', ''], ['updatedAt', 'ISODate(\'2026-06-01T09:00Z\')', ''], ['__v', '0', 'n']];
    if (ERRS.length !== 3 || RULES.length !== 5 || SAVED.length !== 8) throw new Error('mongodb mongoose-schemas: data drifted');
    var k = kit(), P = 'tmongodb-mg-';
    var RL = ids(P + 'r', RULES.length);
    var val = function (v, t) { return t === 's' ? Q(v) : t === 'n' ? N(v) : v; };
    var rules = function (a, red, green) {
      a.rm(RL, 'tmongodb-mi-bad tmongodb-mi-ok');
      red.forEach(function (i) { a.add(P + 'r' + i, 'tmongodb-mi-bad'); });
      green.forEach(function (i) { a.add(P + 'r' + i, 'tmongodb-mi-ok'); });
    };
    var savedLines = function (a, n) { SAVED.forEach(function (s, i) { a[i < n ? 'rm' : 'add'](P + 's' + i, 'tmongodb-x'); }); };
    var SV = 5;                                           /* lines before timestamps */
    S.push({
      level: 'mid', id: 'mongoose-schemas', title: 'Mongoose のスキーマとバリデーション', pillar: 'Node.js', file: 'book.model.js', lang: 'javascript',
      tag: '<b>Mongoose のスキーマ</b>は各フィールドに型とルールを与えます。ドキュメントは MongoDB に届く前に、アプリの中で<b>キャスト</b>され<b>検証</b>されます。',
      code: [
        '// Kumo Books · Node.js + Mongoose 8',
        'const { Schema, model } =',
        '  require(\'mongoose\')',
        'const bookSchema = new Schema({',
        '  title: { type: String,',
        '    required: true, trim: true },',
        '  price: { type: Number, min: 0 },',
        '  genre: { type: String,',
        '    enum: [\'sf\', \'manga\', \'essay\'] },',
        '  stock: { type: Number, default: 0 },',
        '  tags: [String]',
        '}, { timestamps: true })',
        'const Book = model(\'Book\', bookSchema)',
        '// → collection \'books\'',
        'try {',
        '  await Book.create({ price: -5,',
        '    genre: \'cookbook\' })',
        '} catch (err) {',
        '  console.log(Object.keys(err.errors))',
        '  // [ \'title\', \'price\', \'genre\' ]',
        '}',
        'await Book.create({',
        '  title: \'  Kite Song \', price: \'900\' })',
        '// saved: trimmed, cast, default stock'
      ].join('\n'),
      html: LL.svg(k.W(P + 'w', 'M 584 72 L 584 104', {})) +
        k.I(P + 'sc', 16, 12, '<div class="tmongodb-tn">bookSchema</div>' + RULES.map(function (r, i) {
          return '<div class="tmongodb-mi-rule" id="' + P + 'r' + i + '"><b>' + r[0] + '</b><span>' + r[1] + '</span></div>';
        }).join('') + '<div class="tmongodb-mi-rule"><b>{ timestamps }</b><span>createdAt · updatedAt</span></div>', { w: 340, cls: 'tmongodb-doc lg blue hidden' }) +
        k.I(P + 'md', 16, 262, '<span class="tmongodb-m">model(</span>\'Book\'<span class="tmongodb-m">)</span> → コレクション <b>books</b>', { w: 340, cls: 'tmongodb-cmd purple hidden' }) +
        k.I(P + 'in1', 384, 12, '<div class="tmongodb-tn">Book.create(…)</div>' + L('{ ' + BAD.map(function (b) { return K(b[0]) + ': ' + val(b[1], b[2]); }).join(', ') + ' }'), { w: 400, cls: 'tmongodb-doc lg amber hidden' }) +
        k.I(P + 'in2', 384, 12, '<div class="tmongodb-tn">Book.create(…)</div>' + L('{ ' + K('title') + ': ' + Q('&nbsp;&nbsp;Kite Song&nbsp;') + ', ' + K('price') + ': ' + Q('900') + ' }'), { w: 400, cls: 'tmongodb-doc lg amber hidden' }) +
        k.I(P + 'err', 384, 110, '<div class="tmongodb-tn">ValidationError · MongoDB には何も送らない</div>' + ERRS.map(function (e) {
          return '<div class="tmongodb-mi-err"><b>' + e[0] + '</b><span>' + e[1] + '</span></div>';
        }).join(''), { w: 400, cls: 'tmongodb-doc red hidden' }) +
        k.I(P + 'ok', 384, 110, '<div class="tmongodb-tn">saved document</div>' + L('{') + SAVED.map(function (s, i) {
          return L(K(s[0]) + ': ' + val(s[1], s[2]) + (i < SAVED.length - 1 ? ',' : ''), 1, P + 's' + i);
        }).join('') + L('}'), { w: 400, cls: 'tmongodb-doc sm green hidden' }) +
        k.I(P + 'nt', 16, 332, '–', { w: 768, cls: 'tmongodb-note lg blue hidden' }) +
        k.moral(P + 'moral', 'アプリで検証し、データベースも守る'),
      steps: [
        { line: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], say: '<b>スキーマ</b>は各フィールドの<b>型</b>とルール(required、min、enum、default)を並べたものです。MongoDB 自体には不要ですが、アプリには必要です。', run: function (a) {
          k.paint(a, P + 'sc'); rules(a, [], []);
        }, wait: 3800 },
        { line: [12, 13], say: '<b>model(\'Book\')</b> はスキーマをクラスにします。コレクション名は小文字の複数形 <b>books</b> です。', run: function (a) {
          k.paint(a, P + 'sc ' + P + 'md'); rules(a, [], []);
        }, wait: 3400 },
        { line: [14, 15, 16], say: 'フォームから不正な本が送られてきます。書名がなく、価格がマイナスで、ジャンルがリストにありません。', run: function (a) {
          k.paint(a, P + 'sc ' + P + 'md ' + P + 'in1'); rules(a, [], []);
        }, wait: 3400 },
        { line: [17, 18, 19, 20], say: 'create() はまずバリデーターを実行し、フィールドごとに1つ、計<b>3</b>つのエラーを持つ <b>ValidationError</b> を投げます。データベースには何も届きません。', run: function (a) {
          k.paint(a, P + 'sc ' + P + 'md ' + P + 'in1 ' + P + 'err ' + P + 'w'); rules(a, [0, 1, 2], []);
        }, wait: 4000 },
        { line: [21, 22], say: '今度は雑だが直せる入力です。書名の前後に空白があり、価格が<b>文字列</b>の \'900\' です。', run: function (a) {
          k.paint(a, P + 'sc ' + P + 'md ' + P + 'in2'); rules(a, [], []);
        }, wait: 3400 },
        { line: [22, 23], say: 'Mongoose は \'900\' を数値の900に<b>キャスト</b>し、書名を<b>トリム</b>し、既定値から <b>stock: 0</b> を入れます。', run: function (a) {
          k.paint(a, P + 'sc ' + P + 'md ' + P + 'in2 ' + P + 'ok ' + P + 'w'); rules(a, [], [0, 1, 3]); savedLines(a, SV);
        }, wait: 3800 },
        { line: [11], say: '<b>timestamps: true</b> で createdAt と updatedAt が加わり、Mongoose はバージョンキー <b>__v</b> も持ちます。', run: function (a) {
          k.paint(a, P + 'sc ' + P + 'md ' + P + 'in2 ' + P + 'ok ' + P + 'w'); rules(a, [], [0, 1, 3]); savedLines(a, SAVED.length);
        }, wait: 3600 },
        { line: [14, 15, 16], say: '抜け穴が2つあります。更新は <b>runValidators: true</b> を渡さない限りバリデーターを通らず、ほかのクライアントは Mongoose を通りません。コレクションの <b>$jsonSchema</b> バリデーターがデータベース自体を守ります。', run: function (a) {
          k.paint(a, P + 'sc ' + P + 'md ' + P + 'in2 ' + P + 'ok ' + P + 'w ' + P + 'nt'); rules(a, [], [0, 1, 3]); savedLines(a, SAVED.length);
          a.text(P + 'nt', '<b>Book.updateOne(f, u, { runValidators: true })</b> · <b>db.createCollection(\'books\', { validator: { $jsonSchema: … } })</b>');
        }, wait: 4200 },
        { line: [3, 4, 5], say: 'まとめ: わかりやすいエラーのためにアプリで検証し、最後の守りとしてデータベースのバリデーターを置きます。', run: function (a) {
          k.paint(a, P + 'sc ' + P + 'md ' + P + 'in2 ' + P + 'ok ' + P + 'w ' + P + 'nt ' + P + 'moral'); rules(a, [], [0, 1, 3]); savedLines(a, SAVED.length);
          a.text(P + 'nt', '<b>Book.updateOne(f, u, { runValidators: true })</b> · <b>db.createCollection(\'books\', { validator: { $jsonSchema: … } })</b>');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'embed-vs-reference': {
      facts: [['埋め込み', '子のデータを親ドキュメントの中に置く。1回の読み取り、アトミックな更新'], ['参照', '相手のドキュメントの _id を保存し、別に読むか $lookup で読む'],
        ['16 MB', '1つの BSON ドキュメントの最大サイズ'], ['拡張参照', 'ID と、一覧に必要な少しのコピーしたフィールドを持つ']],
      pitfalls: ['際限なく増える配列(レビュー、ログ、フォロワー)を埋め込む。', 'SQL の正規形をそのまま写し、どの画面も $lookup を何段も必要とする。', '共有データをあちこちにコピーし、コピーの更新を忘れる。'],
      uses: ['明細行と配送先住所を持つ注文。', 'コメントを別コレクションにしたブログ記事。', '一覧用にブランド名と brandId を持つ商品。'],
      interview: [{ q: '埋め込みと参照はどう決めますか?', a: 'データがどう読まれ、どう増えるかを見ます。親と一緒に読まれ、親に属する1対少数のデータは埋め込みます。子の側が大きいか際限がない、多くの親に共有される、単独で読まれることが多い、のいずれかなら参照にします。' }]
    },
    'indexes-explain': {
      facts: [['COLLSCAN', 'コレクションのすべてのドキュメントを読む'], ['IXSCAN', 'インデックス(キーの B ツリー)の範囲をたどる'], ['executionStats', 'keysExamined, totalDocsExamined, nReturned, executionTimeMillis'],
        ['ESR ルール', '複合インデックスの順: 等価、次に並べ替え、最後に範囲'], ['プレフィックス', '(a, b, c) のインデックスは a や (a, b) のクエリにも使える']],
      pitfalls: ['フィールドごとにインデックスを足す。どれも書き込みを遅くし RAM を使う。', '範囲のフィールドを並べ替えのフィールドより前に置き、メモリ上の SORT ステージが戻る。', 'COLLSCAN でも速く見える小さな開発用データベースで試す。'],
      uses: ['顧客で絞り込み、日付で並べるアカウントページ。', 'メールアドレスや SKU の一意インデックス。', '一定時間後にセッションを消す TTL インデックス。'],
      interview: [{ q: 'MongoDB のクエリが遅い理由はどう調べますか?', a: 'explain("executionStats") で実行します。勝ったプラン(COLLSCAN か IXSCAN)、totalDocsExamined と nReturned の比率、SORT ステージの有無を確認します。そしてインデックスを追加するか順番を直し(ESR)、もう一度確認します。' }]
    },
    'mongoose-schemas': {
      facts: [['Schema', 'モデルのフィールドの型、バリデーター、既定値、オプション'], ['キャスト', 'Mongoose が値をスキーマの型に変換する。例: \'900\' → 900'],
        ['ValidationError', 'save/create が投げる。失敗したパスごとに err.errors に1項目'], ['runValidators', '更新クエリを検証するために必要なオプション'], ['$jsonSchema', 'MongoDB のサーバー側のコレクションバリデーター']],
      pitfalls: ['runValidators: true なしで updateOne にバリデーターが効くと思い込む。', 'スクリプトやほかのサービスが直接書き込むのに、Mongoose だけに頼る。', 'unique: true をバリデーターとして使う。一意インデックスを作るだけ。'],
      uses: ['MongoDB を読み書きする Express や Nest の REST API。', '監査用フィールドの既定値とタイムスタンプ。', 'API の応答で err.errors から返すわかりやすいフォームエラー。'],
      interview: [{ q: 'Mongoose スキーマの unique: true はバリデーターですか?', a: 'いいえ。Mongoose に一意インデックスを作らせるだけです。重複は MongoDB が重複キーエラー(コード 11000)で拒否するので、別に処理します。' }]
    }
  });
})();
