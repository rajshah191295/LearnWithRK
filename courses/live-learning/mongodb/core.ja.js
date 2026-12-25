/* MongoDB track: Foundations lessons (level 'core'): documents vs tables, CRUD, query operators, projection.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (mongosh JavaScript).
 * Every step paints its full end state (kit.paint shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with tmongodb- (CSS: core.css, shared pieces on top).
 * Numbers on stage come from the fixed data in each lesson; a check throws if they drift.
 * People, companies and figures are fictional examples (Kumo Books is an invented online bookshop). */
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

  /* ======================= 1. Documents & collections vs tables ======================= */
  (function () {
    var T = [
      ['customers', ['id', 'name', 'tier'], [['7', 'Aiko Mori', 'gold']], 0],
      ['addresses', ['customer_id', 'street', 'zip'], [['7', '1-2-3 Kumo-cho', '100-0001']], 0],
      ['phones', ['customer_id', 'kind', 'no'], [['7', 'mobile', '090-0000-1234'], ['7', 'work', '03-0000-5678']], 0]
    ];
    var ROWS = sum(T.map(function (t) { return t[2].length; }));
    var JOINS = T.length - 1;
    if (ROWS !== 4 || JOINS !== 2 || T.length !== 3) throw new Error('mongodb docs-vs-tables: data drifted');
    var k = kit(), P = 'tmongodb-dv-';
    var TY = [34, 110, 186];
    var lines = [
      L('{', 0),
      L(K('_id') + ': ObjectId(' + Q('65a1…c3') + '),', 1, P + 'lid'),
      L(K('name') + ': ' + Q('Aiko Mori') + ',', 1),
      L(K('tier') + ': ' + Q('gold') + ',', 1),
      L(K('address') + ': {', 1, P + 'la0'),
      L(K('street') + ': ' + Q('1-2-3 Kumo-cho') + ',', 2, P + 'la1'),
      L(K('zip') + ': ' + Q('100-0001'), 2, P + 'la2'),
      L('},', 1, P + 'la3'),
      L(K('phones') + ': [', 1, P + 'lp0'),
      L('{ ' + K('kind') + ': ' + Q('mobile') + ', ' + K('no') + ': ' + Q('090-0000-1234') + ' },', 2, P + 'lp1'),
      L('{ ' + K('kind') + ': ' + Q('work') + ', ' + K('no') + ': ' + Q('03-0000-5678') + ' }', 2, P + 'lp2'),
      L(']', 1, P + 'lp3'),
      L('}', 0)
    ].join('');
    var LID = [P + 'lid'], LA = ids(P + 'la', 4), LP = ids(P + 'lp', 4);
    var docLines = function (a, n) {               /* n: 0 base, 1 +address, 2 +phones, 3 +_id */
      a.add(LID.concat(LA, LP), 'tmongodb-x');
      if (n >= 1) a.rm(LA, 'tmongodb-x');
      if (n >= 2) a.rm(LP, 'tmongodb-x');
      if (n >= 3) a.rm(LID, 'tmongodb-x');
    };
    var TB = ids(P + 't', 3);
    var dimT = function (a, which) { a.rm(TB, 'tmongodb-miss'); if (which.length) a.add(which, 'tmongodb-miss'); };
    var base = 'tmongodb-dv-lab ' + TB.join(' ');
    S.push({
      level: 'core', id: 'docs-vs-tables', title: 'ドキュメントとコレクション', pillar: 'データモデル', file: 'customers.js', lang: 'javascript',
      tag: 'MongoDB はレコードを1つの<b>ドキュメント</b>(入れ子のフィールドや配列を含む)として<b>コレクション</b>に保存します。SQL では複数のテーブルの行に分かれます。',
      code: [
        '// Kumo Books · one customer, two ways',
        '// SQL: 3 tables, 4 rows, joined',
        '//   customers(id, name, tier)',
        '//   addresses(customer_id, street, zip)',
        '//   phones(customer_id, kind, no)',
        'use kumo',
        'db.customers.insertOne({',
        '  name: \'Aiko Mori\',',
        '  tier: \'gold\',',
        '  address: {',
        '    street: \'1-2-3 Kumo-cho\',',
        '    zip: \'100-0001\' },',
        '  phones: [',
        '    { kind: \'mobile\', no: \'090-0000-1234\' },',
        '    { kind: \'work\', no: \'03-0000-5678\' }',
        '  ]',
        '})',
        'db.customers.findOne({ name: \'Aiko Mori\' })',
        '// → whole customer in one read, plus _id',
        'db.customers.insertOne({',
        '  name: \'Ben Ito\', newsletter: true })',
        '// same collection, other fields: allowed'
      ].join('\n'),
      html: LL.svg(
        k.W(P + 'w1', 'M 22 158 C 4 158, 4 84, 22 84', {}) +
        k.W(P + 'w2', 'M 22 234 C -2 234, -2 84, 22 84', {})) +
        k.I(P + 'lab', 20, 10, '<b>SQL</b> · 3つのテーブル', { cls: 'tmongodb-cap hidden' }) +
        T.map(function (t, i) {
          return k.I(P + 't' + i, 20, TY[i], '<div class="tmongodb-tn">' + t[0] + '</div>' + tbl(t[1], t[2], t[3]), { w: 370, cls: 'tmongodb-tw gray hidden' });
        }).join('') +
        k.I(P + 'reg', 418, 8, '<span class="tmongodb-rl">コレクション · kumo.customers</span>', { w: 364, h: 330, cls: 'tmongodb-reg hidden' }) +
        k.I(P + 'doc', 430, 30, lines, { w: 340, cls: 'tmongodb-doc sm green hidden' }) +
        k.I(P + 'ben', 430, 272, L('{ ' + K('_id') + ': ObjectId(' + Q('65a1…d4') + '),') +
          L(K('name') + ': ' + Q('Ben Ito') + ', ' + K('newsletter') + ': ' + N('true') + ' }', 1), { w: 340, cls: 'tmongodb-doc sm blue hidden' }) +
        k.I(P + 's1', 20, 280, '<b>3 · 4 · 2</b><small>テーブル · 行 · JOIN</small>', { w: 180, cls: 'tmongodb-stat gray hidden' }) +
        k.I(P + 's2', 210, 280, '<b>1 · 1</b><small>ドキュメント · 読み取り</small>', { w: 180, cls: 'tmongodb-stat green hidden' }) +
        k.I(P + 'map', 0, 350, '<div class="tmongodb-chips">' +
          '<span class="tmongodb-chip blue">テーブル <i>→</i> コレクション</span>' +
          '<span class="tmongodb-chip blue">行 <i>→</i> ドキュメント</span>' +
          '<span class="tmongodb-chip blue">列 <i>→</i> フィールド</span>' +
          '<span class="tmongodb-chip purple">JOIN <i>→</i> 埋め込み か $lookup</span></div>', { w: 800, cls: 'hidden' }) +
        k.moral(P + 'moral', 'アプリの読み方に合わせてデータを保存する'),
      steps: [
        { line: [0, 1], say: 'SQL データベースでは、1人の顧客が <b>3つのテーブル</b>(customers、addresses、phones)に分かれることがよくあります。1人で4行です。', run: function (a) {
          k.paint(a, base); dimT(a, []);
        }, wait: 3400 },
        { line: [2, 3, 4], say: '子テーブルの行は <b>customer_id = 7</b> で親を指します。Aiko さんを読み出すには、クエリ時に3つのテーブルを<b>結合</b>します。', run: function (a) {
          k.paint(a, base + ' ' + P + 'w1 ' + P + 'w2'); dimT(a, []);
        }, wait: 3400 },
        { line: [5, 6, 7, 8], say: 'MongoDB では彼女を <b>1つのドキュメント</b>として <b>customers</b> コレクションに保存します。JSON オブジェクトのような、フィールドと値の組です。', run: function (a) {
          k.paint(a, base + ' ' + P + 'reg ' + P + 'doc'); dimT(a, []); docLines(a, 0); a.flash(P + 'doc');
        }, wait: 3400 },
        { line: [9, 10, 11], say: '住所の行は<b>埋め込みオブジェクト</b>になります。別のテーブルも、そろえておく外部キーも要りません。', run: function (a) {
          k.paint(a, base + ' ' + P + 'reg ' + P + 'doc'); dimT(a, [P + 't1']); docLines(a, 1);
        }, wait: 3400 },
        { line: [12, 13, 14, 15], say: '2行の電話番号は、同じドキュメントの中の2つの小さなオブジェクトの<b>配列</b>になります。', run: function (a) {
          k.paint(a, base + ' ' + P + 'reg ' + P + 'doc'); dimT(a, [P + 't1', P + 't2']); docLines(a, 2);
        }, wait: 3400 },
        { line: [17, 18], say: 'findOne() は JOIN なしで <b>1回の読み取り</b>ですべてを返します。_id を指定しなかったので、MongoDB が一意の ObjectId である <b>_id</b> を付けました。', run: function (a) {
          k.paint(a, base + ' ' + P + 'reg ' + P + 'doc ' + P + 's1 ' + P + 's2'); dimT(a, [P + 't1', P + 't2']); docLines(a, 3);
          a.flash(P + 's2');
        }, wait: 3600 },
        { line: [19, 20, 21], say: '同じコレクションのドキュメントが同じ形である必要はありません。Ben さんには <b>newsletter</b> フィールドがあり、住所はありません。スキーマは<b>柔軟</b>なだけで、ないわけではありません。設計は必要です。', run: function (a) {
          k.paint(a, base + ' ' + P + 'reg ' + P + 'doc ' + P + 'ben ' + P + 's1 ' + P + 's2'); dimT(a, [P + 't1', P + 't2']); docLines(a, 3);
        }, wait: 3600 },
        { line: [5, 6], say: '大まかな対応: <b>テーブル → コレクション</b>、<b>行 → ドキュメント</b>、<b>列 → フィールド</b>。JOIN はたいてい<b>埋め込み</b>になり、本当に必要なときは $lookup を使います。', run: function (a) {
          k.paint(a, base + ' ' + P + 'reg ' + P + 'doc ' + P + 'ben ' + P + 's1 ' + P + 's2 ' + P + 'map'); dimT(a, [P + 't1', P + 't2']); docLines(a, 3);
        }, wait: 3800 },
        { line: [17], say: 'まとめ: 正規形ではなく、<b>アプリが投げる問い</b>に合わせてドキュメントを設計します。', run: function (a) {
          k.paint(a, base + ' ' + P + 'reg ' + P + 'doc ' + P + 'ben ' + P + 's1 ' + P + 's2 ' + P + 'map ' + P + 'moral'); dimT(a, [P + 't1', P + 't2']); docLines(a, 3);
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 2. CRUD ======================= */
  (function () {
    /* title, price, stock */
    var B0 = [['Tea at Dawn', 1200, 5], ['Rust & Rain', 2400, 0], ['Paper Moons', 1800, 3]];
    var UPS = ['Kite Song', 900, 4];
    /* simulate every step; st[i] = { on: [visible book idx], price: [], stock: [], hit: [], gone: [] } */
    var books = B0.concat([UPS]);
    var price = books.map(function (b) { return b[1]; }), stock = books.map(function (b) { return b[2]; });
    var snap = function (on, hit, gone) { return { on: on.slice(), price: price.slice(), stock: stock.slice(), hit: hit || [], gone: gone || [] }; };
    var st = [];
    st.push(snap([0, 1, 2]));                                                     /* insertMany */
    var found = [0, 1, 2].filter(function (i) { return stock[i] > 0; });
    st.push(snap([0, 1, 2], found));                                              /* find */
    price[2] = 1600; st.push(snap([0, 1, 2], [2]));                                /* updateOne $set */
    [0, 1, 2].forEach(function (i) { stock[i] += 2; }); st.push(snap([0, 1, 2], [0, 1, 2])); /* updateMany $inc */
    st.push(snap([0, 1, 2, 3], [3]));                                             /* upsert */
    st.push(snap([0, 2, 3], [], [1]));                                            /* deleteOne */
    var left = st[5].on.length;
    if (found.length !== 2 || stock.slice(0, 3).join() !== '7,2,5' || left !== 3 || price[2] !== 1600) throw new Error('mongodb crud: data drifted');
    var k = kit(), P = 'tmongodb-cr-';
    var BK = ids(P + 'b', 4);
    var paintBooks = function (a, s) {
      a.add(BK, 'hidden'); a.rm(BK, 'tmongodb-hit tmongodb-miss tmongodb-gone');
      s.on.concat(s.gone).forEach(function (i) { a.rm(P + 'b' + i, 'hidden'); });
      BK.forEach(function (id, i) {
        a.text(id + 'p', String(s.price[i])); a.text(id + 's', String(s.stock[i]));
        if (s.hit.length && s.on.indexOf(i) >= 0) a.add(id, s.hit.indexOf(i) >= 0 ? 'tmongodb-hit' : 'tmongodb-miss');
      });
      s.gone.forEach(function (i) { a.add(P + 'b' + i, 'tmongodb-gone'); });
    };
    var CH = [['C', 'insert'], ['R', 'find'], ['U', 'update'], ['D', 'delete']];
    var chip = function (a, on) { CH.forEach(function (c, i) { tone(a, P + 'c' + i, i === on ? 'green' : 'gray'); }); };
    var RES = [
      '{ acknowledged: true, insertedIds: { \'0\': ObjectId(…), \'1\': …, \'2\': … } }',
      '[ { title: \'Tea at Dawn\', … }, { title: \'Paper Moons\', … } ]',
      '{ acknowledged: true, matchedCount: 1, modifiedCount: 1 }',
      '{ acknowledged: true, matchedCount: 3, modifiedCount: 3 }',
      '{ acknowledged: true, matchedCount: 0, upsertedId: ObjectId(…) }',
      '{ acknowledged: true, deletedCount: 1 }',
      '3'
    ];
    var fixed = P + 'reg ' + P + 'crud ' + P + 'res';
    var showStep = function (a, i, chipOn, extra) {
      k.paint(a, fixed + (extra ? ' ' + extra : ''));
      paintBooks(a, st[Math.min(i, st.length - 1)]);
      chip(a, chipOn);
      a.text(P + 'rest', RES[i]);
    };
    S.push({
      level: 'core', id: 'crud', title: 'シェルで CRUD', pillar: '基本', file: 'books.js', lang: 'javascript',
      tag: 'insertMany、find、updateOne/updateMany、deleteOne で<b>作成・読み取り・更新・削除</b>を行います。更新には $set や $inc などの<b>演算子</b>を使います。',
      code: [
        '// Kumo Books · the four basic operations',
        'db.books.insertMany([',
        '  { title: \'Tea at Dawn\',',
        '    price: 1200, stock: 5 },',
        '  { title: \'Rust & Rain\',',
        '    price: 2400, stock: 0 },',
        '  { title: \'Paper Moons\',',
        '    price: 1800, stock: 3 }',
        '])                         // 3 inserted',
        'db.books.find({ stock: { $gt: 0 } })  // 2',
        '',
        'db.books.updateOne(',
        '  { title: \'Paper Moons\' },',
        '  { $set: { price: 1600 } })',
        'db.books.updateMany({},',
        '  { $inc: { stock: 2 } })    // all 3',
        '',
        'db.books.updateOne(',
        '  { title: \'Kite Song\' },',
        '  { $set: { price: 900, stock: 4 } },',
        '  { upsert: true })          // inserted',
        'db.books.deleteOne({ title: \'Rust & Rain\' })',
        '',
        'db.books.countDocuments()      // 3'
      ].join('\n'),
      html:
        k.I(P + 'reg', 20, 8, '<span class="tmongodb-rl">コレクション · kumo.books</span>', { w: 760, h: 176, cls: 'tmongodb-reg hidden' }) +
        books.map(function (b, i) {
          return k.I(P + 'b' + i, 36 + i * 186, 40, '<div class="tmongodb-bt">' + b[0] + '</div>' +
            L(K('price') + ': <b class="tmongodb-n" id="' + P + 'b' + i + 'p">–</b>') +
            L(K('stock') + ': <b class="tmongodb-n" id="' + P + 'b' + i + 's">–</b>'), { w: 172, cls: 'tmongodb-doc lg green hidden' });
        }).join('') +
        k.I(P + 'crud', 20, 198, CH.map(function (c, i) {
          return '<span class="tmongodb-chip big gray" id="' + P + 'c' + i + '"><b>' + c[0] + '</b><i>' + c[1] + '</i></span>';
        }).join(''), { w: 760, cls: 'tmongodb-chips hidden' }) +
        k.I(P + 'res', 20, 250, '<span class="tmongodb-m">result ›</span> <span id="' + P + 'rest">–</span>', { w: 760, cls: 'tmongodb-cmd lg green hidden' }) +
        k.I(P + 'warn', 20, 304, '<b>updateOne(filter, { price: 1600 })</b> → エラー: 更新には $set などの演算子が必要です。<b>replaceOne()</b> はドキュメント全体を置き換えます。', { w: 760, cls: 'tmongodb-note lg red hidden' }) +
        k.moral(P + 'moral', 'まずフィルターで選び、演算子でフィールドを変える'),
      steps: [
        { line: [1, 2, 3, 4, 5, 6, 7, 8], say: '<b>作成</b>: insertMany() は1回の呼び出しで本のドキュメントを3件追加します。それぞれに _id が付き、応答に一覧が返ります。', run: function (a) {
          showStep(a, 0, 0); if (!a.instant) a.flash(BK.slice(0, 3));
        }, wait: 3400 },
        { line: [9], say: '<b>読み取り</b>: find() は<b>フィルター</b>ドキュメントを受け取ります。{ stock: { $gt: 0 } } は在庫のある2冊に一致し、カーソルを返します。', run: function (a) {
          showStep(a, 1, 1);
        }, wait: 3400 },
        { line: [11, 12, 13], say: '<b>更新</b>: updateOne() は最初に一致したものに<b>更新演算子</b>を適用します。$set は price だけを変え、ほかのフィールドはそのままです。', run: function (a) {
          showStep(a, 2, 2); a.flash(P + 'b2p', 'changed');
        }, wait: 3600 },
        { line: [14, 15], say: '空のフィルター {} を付けた updateMany() は<b>すべて</b>のドキュメントに作用します。$inc はサーバー側で在庫に2を足すので、2人の店員が互いに上書きすることはありません。', run: function (a) {
          showStep(a, 3, 2); a.flash([P + 'b0s', P + 'b1s', P + 'b2s'], 'changed');
        }, wait: 3800 },
        { line: [17, 18, 19, 20], say: '<b>upsert: true</b> を付けると、何にも一致しない更新は、フィルターと $set から作った新しいドキュメントを<b>挿入</b>します。', run: function (a) {
          showStep(a, 4, 2);
        }, wait: 3600 },
        { line: [21], say: '<b>削除</b>: deleteOne() は最初に一致したものを消します。deleteMany({}) ならすべて消えるので、フィルターは2回読み直しましょう。', run: function (a) {
          showStep(a, 5, 3); a.flash(P + 'b1', 'shake');
        }, wait: 3600 },
        { line: [23], say: '残りは3冊です。どの書き込みも小さな<b>結果オブジェクト</b>を返しました。実際に何が起きたかはそれを読んで確かめます。', run: function (a) {
          showStep(a, 6, 1);
        }, wait: 3400 },
        { line: [11, 12, 13], say: 'よくある失敗: 更新に普通のドキュメントを渡すこと。updateOne() は拒否します。<b>replaceOne()</b> ならドキュメント全体が置き換わり、ほかのフィールドが消えます。', run: function (a) {
          showStep(a, 6, 2, P + 'warn');
        }, wait: 4000 },
        { line: [13, 14], say: 'まとめ: <b>フィルター</b>でドキュメントを選び、<b>演算子</b>でフィールドを変えます。', run: function (a) {
          showStep(a, 6, -1, P + 'warn ' + P + 'moral');
        }, wait: 3200 }
      ]
    });
  })();

  /* ======================= 3. Query operators ======================= */
  (function () {
    /* title, genre, price, tags, rating (null = no rating field) */
    var B = [
      ['Tea at Dawn', 'essay', 1200, ['japan', 'food'], 4.2],
      ['Rust & Rain', 'sf', 2400, ['robots'], 4.7],
      ['Paper Moons', 'manga', 800, ['japan', 'teen'], 3.9],
      ['Kite Song', 'poetry', 900, [], null],
      ['Deep Harbor', 'sf', 1900, ['sea', 'robots'], 4.1],
      ['Night Market', 'manga', 700, ['food', 'japan'], 4.8]
    ];
    var QS = [
      { f: ['{ price: { $gt: 1500 } }'], m: function (b) { return b[2] > 1500; } },
      { f: ['{ genre: { $in:', '  [\'manga\', \'poetry\'] } }'], m: function (b) { return b[1] === 'manga' || b[1] === 'poetry'; } },
      { f: ['{ genre: \'sf\',', '  price: { $lt: 2000 } }'], m: function (b) { return b[1] === 'sf' && b[2] < 2000; } },
      { f: ['{ $or: [', '  { price: { $lt: 800 } },', '  { rating: { $gte: 4.7 } } ] }'], m: function (b) { return b[2] < 800 || (b[4] !== null && b[4] >= 4.7); } },
      { f: ['{ tags: \'japan\' }'], m: function (b) { return b[3].indexOf('japan') >= 0; } },
      { f: ['{ rating: { $exists: false } }'], m: function (b) { return b[4] === null; } }
    ];
    var HITS = QS.map(function (q) { return B.map(function (b, i) { return q.m(b) ? i : -1; }).filter(function (i) { return i >= 0; }); });
    if (HITS.map(function (h) { return h.length; }).join() !== '2,3,1,2,3,1' || HITS[3].join() !== '1,5') throw new Error('mongodb query-operators: data drifted');
    var k = kit(), P = 'tmongodb-qo-';
    var BK = ids(P + 'b', B.length);
    var card = function (b) {
      return '<div class="tmongodb-bt">' + b[0] + '</div>' +
        L(K('genre') + ': ' + Q(b[1])) + L(K('price') + ': ' + N(b[2])) +
        L(K('tags') + ': [' + b[3].map(function (t) { return Q(t); }).join(', ') + ']') +
        (b[4] === null ? L('<span class="tmongodb-m">(評価なし)</span>') : L(K('rating') + ': ' + N(b[4])));
    };
    var GR = [
      ['比較', '$eq $ne $gt $gte $lt $lte $in $nin', 'blue'],
      ['論理', '$and $or $not $nor', 'purple'],
      ['要素', '$exists $type', 'amber'],
      ['配列', '$all $elemMatch $size', 'green']
    ];
    var fixed = BK.join(' ') + ' ' + P + 'flt ' + P + 'cnt';
    var show = function (a, qi, extra) {
      k.paint(a, fixed + (extra ? ' ' + extra : ''));
      a.rm(BK, 'tmongodb-hit tmongodb-miss');
      if (qi < 0) {
        a.text(P + 'fltt', '{ }'); a.text(P + 'cntn', String(B.length));
      } else {
        BK.forEach(function (id, i) { a.add(id, HITS[qi].indexOf(i) >= 0 ? 'tmongodb-hit' : 'tmongodb-miss'); });
        a.text(P + 'fltt', QS[qi].f.map(function (s) { return L(s); }).join(''));
        a.text(P + 'cntn', String(HITS[qi].length));
      }
    };
    S.push({
      level: 'core', id: 'query-operators', title: 'クエリ演算子', pillar: 'クエリ', file: 'queries.js', lang: 'javascript',
      tag: 'クエリのフィルターはドキュメントです。$gt、$in、$or、$exists などの<b>演算子</b>が比べ方を表し、配列は<b>どれか1つの要素</b>が一致すれば一致します。',
      code: [
        '// Kumo Books · 6 books, 6 filters',
        'db.books.find({})               // all 6',
        'db.books.find({',
        '  price: { $gt: 1500 } })       // 2',
        'db.books.find({ genre:',
        '  { $in: [\'manga\', \'poetry\'] } })  // 3',
        '// two fields in one filter = AND',
        'db.books.find({ genre: \'sf\',',
        '  price: { $lt: 2000 } })       // 1',
        'db.books.find({ $or: [',
        '  { price: { $lt: 800 } },',
        '  { rating: { $gte: 4.7 } } ] })  // 2',
        '// arrays match if any element matches',
        'db.books.find({ tags: \'japan\' })  // 3',
        'db.books.find({',
        '  rating: { $exists: false } })  // 1',
        '',
        'db.books.countDocuments(',
        '  { price: { $gt: 1500 } })     // 2'
      ].join('\n'),
      html:
        B.map(function (b, i) {
          return k.I(P + 'b' + i, 16 + (i % 3) * 176, 12 + Math.floor(i / 3) * 124, card(b), { w: 170, cls: 'tmongodb-doc sm green hidden' });
        }).join('') +
        k.I(P + 'flt', 552, 12, '<div class="tmongodb-tn">filter</div><div id="' + P + 'fltt">{ }</div>', { w: 232, cls: 'tmongodb-doc sm purple hidden' }) +
        k.I(P + 'cnt', 552, 150, '<b id="' + P + 'cntn">6</b><small>件のドキュメントが一致</small>', { w: 232, cls: 'tmongodb-stat green hidden' }) +
        GR.map(function (g, i) {
          return k.I(P + 'g' + i, 16 + i * 192, 272, '<div class="hd">' + g[0] + '</div><div>' + g[1].split(' ').join(' · ') + '</div>',
            { w: 184, cls: 'tmongodb-doc sm ' + g[2] + ' hidden', style: 'white-space:normal' });
        }).join('') +
        k.moral(P + 'moral', 'フィルターはドキュメント: フィールド、演算子、値'),
      steps: [
        { line: [0, 1], say: '<b>フィルター</b>自体がドキュメントです。空のフィルター {} は6冊すべてに一致し、演算子ごとに絞り込まれます。', run: function (a) {
          show(a, -1);
        }, wait: 3200 },
        { line: [2, 3], say: '<b>$gt</b> は「より大きい」です。1500より高いのは Rust &amp; Rain(2400)と Deep Harbor(1900)だけです。', run: function (a) {
          show(a, 0);
        }, wait: 3400 },
        { line: [4, 5], say: '<b>$in</b> はリストのどれかの値に一致します。マンガ2冊と詩集1冊、合わせて3冊です。', run: function (a) {
          show(a, 1);
        }, wait: 3200 },
        { line: [6, 7, 8], say: '1つのフィルターに2つの条件を書くと、暗黙の <b>AND</b> になります。SF <b>かつ</b> 2000未満で残るのは Deep Harbor だけです。', run: function (a) {
          show(a, 2);
        }, wait: 3400 },
        { line: [9, 10, 11], say: '<b>$or</b> はフィルターのリストを受け取ります。800未満、<b>または</b>評価4.7以上。Paper Moons はちょうど800なので一致しません。', run: function (a) {
          show(a, 3);
        }, wait: 3800 },
        { line: [12, 13], say: '<b>配列</b>フィールドでは、{ tags: \'japan\' } は<b>どれか1つの要素</b>が \'japan\' なら一致します。特別な演算子は要りません。', run: function (a) {
          show(a, 4);
        }, wait: 3600 },
        { line: [14, 15], say: '<b>$exists: false</b> はそのフィールドがないドキュメントを探します。Kite Song にはまだ評価がありません。柔軟なスキーマではよくあることです。', run: function (a) {
          show(a, 5);
        }, wait: 3600 },
        { line: [17, 18], say: 'ほとんどのフィルターは4つの仲間でまかなえます。<b>比較</b>、<b>論理</b>、<b>要素</b>、<b>配列</b>の演算子です。countDocuments() も同じフィルターを受け取ります。', run: function (a) {
          show(a, 0, ids(P + 'g', 4).join(' '));
        }, wait: 3800 },
        { line: [2, 3], say: 'まとめ: どのフィルターも<b>フィールド、演算子、値</b>と読める、小さなドキュメントです。', run: function (a) {
          show(a, 0, ids(P + 'g', 4).join(' ') + ' ' + P + 'moral');
        }, wait: 3200 }
      ]
    });
  })();

  /* ======================= 4. Projection, sort, limit ======================= */
  (function () {
    /* title, price (same books as the query lesson) */
    var B = [['Tea at Dawn', 1200], ['Rust & Rain', 2400], ['Paper Moons', 800], ['Kite Song', 900], ['Deep Harbor', 1900], ['Night Market', 700]];
    var FULL = 1850, SLIM = 48;                         /* example average bytes per document */
    var ORDER = range(B.length).sort(function (i, j) { return B[j][1] - B[i][1]; });
    var PAGE = 3;
    var BYTES_ALL = B.length * FULL, BYTES_PROJ = B.length * SLIM, BYTES_P1 = PAGE * SLIM;
    if (ORDER.join() !== '1,4,0,3,2,5' || BYTES_ALL !== 11100 || BYTES_PROJ !== 288 || BYTES_P1 !== 144) throw new Error('mongodb projection: data drifted');
    var k = kit(), P = 'tmongodb-pj-';
    var FL = [
      [K('_id') + ': ObjectId(' + Q('65b2…01') + '),', 'id'],
      [K('title') + ': ' + Q('Rust &amp; Rain') + ',', 'keep'],
      [K('author') + ': ' + Q('Mei Sato') + ',', ''],
      [K('price') + ': ' + N(2400) + ',', 'keep'],
      [K('isbn') + ': ' + Q('978-0-00-000000-1') + ',', ''],
      [K('description') + ': ' + Q('長い紹介文… 1,600文字') + ',', 'big'],
      [K('reviews') + ': [ <span class="tmongodb-m">… 200件</span> ],', 'big'],
      [K('stock') + ': ' + N(2), '']
    ];
    var FLI = ids(P + 'f', FL.length);
    var fullDoc = L('{') + FL.map(function (f, i) { return L(f[0], 1, P + 'f' + i); }).join('') + L('}');
    var proj = function (a, mode) {                     /* mode: none | incl | excl */
      a.rm(FLI, 'tmongodb-off tmongodb-hl');
      if (mode === 'incl') FL.forEach(function (f, i) { a.add(P + 'f' + i, f[1] === 'keep' ? 'tmongodb-hl' : 'tmongodb-off'); });
      if (mode === 'excl') FL.forEach(function (f, i) { if (f[1] === 'big') a.add(P + 'f' + i, 'tmongodb-off'); });
    };
    var RY = function (slot) { return 46 + slot * 34; };
    var RW = ids(P + 'r', B.length);
    /* rows: sorted? which slots, which rows shown as "in page" */
    var rows = function (a, sorted, page) {
      B.forEach(function (b, i) {
        var slot = sorted ? ORDER.indexOf(i) : i;
        a.move(P + 'r' + i, 404, RY(slot));
        a.rm(P + 'r' + i, 'tmongodb-miss tmongodb-hit');
        if (page > 0) a.add(P + 'r' + i, Math.floor(slot / PAGE) + 1 === page ? 'tmongodb-hit' : 'tmongodb-miss');
      });
    };
    var stat = function (a, n, bytes) { a.text(P + 'sn', n + ' · ' + comma(bytes) + ' B'); };
    S.push({
      level: 'core', id: 'projection', title: '射影、並べ替え、件数制限', pillar: 'クエリ', file: 'book_list.js', lang: 'javascript',
      tag: '<b>射影</b>で返すフィールドを選び、<b>sort</b> で結果を並べ、<b>skip/limit</b> で1ページ分を切り出します。アプリは画面に出すものだけを受け取ります。',
      code: [
        '// Kumo Books · the "top titles" list',
        'db.books.find({})          // 6 full docs',
        'db.books.find({},',
        '  { title: 1, price: 1, _id: 0 })',
        'db.books.find({},',
        '  { description: 0, reviews: 0 })',
        '',
        'const slim = { title: 1, price: 1, _id: 0 }',
        'db.books.find({}, slim)',
        '  .sort({ price: -1 })     // high → low',
        '  .limit(3)                // page 1',
        'db.books.find({}, slim)',
        '  .sort({ price: -1 })',
        '  .skip(3).limit(3)        // page 2',
        '// the server runs sort → skip → limit'
      ].join('\n'),
      html:
        k.I(P + 'doc', 20, 12, '<div class="tmongodb-tn">one book document</div>' + fullDoc, { w: 360, cls: 'tmongodb-doc green hidden' }) +
        k.I(P + 'rl', 404, 14, 'results', { cls: 'tmongodb-cap hidden' }) +
        B.map(function (b, i) {
          return k.I(P + 'r' + i, 404, RY(i), '{ ' + K('title') + ': ' + Q(b[0]) + ', ' + K('price') + ': ' + N(b[1]) + ' }', { w: 376, cls: 'tmongodb-cmd blue hidden' });
        }).join('') +
        k.I(P + 'st', 20, 262, '<b id="' + P + 'sn">–</b><small>ドキュメント数 · 送信バイト数(サイズは例)</small>', { w: 360, cls: 'tmongodb-stat amber hidden' }) +
        k.I(P + 'nt', 20, 334, '–', { w: 760, cls: 'tmongodb-note blue hidden' }) +
        k.moral(P + 'moral', '画面に出すフィールドと行だけを求める'),
      steps: [
        { line: [0, 1], say: 'find() は<b>ドキュメント全体</b>を返します。書名と価格しか出さない一覧でも、長い説明と1冊あたり200件のレビューをダウンロードしてしまいます。', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'st'); proj(a, 'none'); stat(a, B.length, BYTES_ALL);
        }, wait: 3600 },
        { line: [2, 3], say: '2つ目の引数が<b>射影</b>です。1でフィールドを含めます。_id は <b>_id: 0</b> と書かない限り必ず返ります。', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'st'); proj(a, 'incl'); stat(a, B.length, BYTES_PROJ); a.flash(P + 'st');
        }, wait: 3600 },
        { line: [4, 5], say: '0で<b>除外</b>して、残りを返すこともできます。1と0を1つの射影に混ぜてはいけません。例外は _id だけです。', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'st ' + P + 'nt'); proj(a, 'excl'); stat(a, B.length, BYTES_PROJ);
          a.text(P + 'nt', '<b>{ title: 1, price: 1 }</b> includes · <b>{ description: 0, reviews: 0 }</b> excludes · <b>{ title: 1, stock: 0 }</b> → error');
        }, wait: 3800 },
        { line: [7, 8], say: '細い射影に戻ります。sort がないと、結果は<b>順序の保証なし</b>で返り、多くは保存順です。', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'st ' + P + 'rl ' + RW.join(' ')); proj(a, 'incl'); rows(a, false, 0); stat(a, B.length, BYTES_PROJ);
        }, wait: 3400 },
        { line: [9], say: '<b>sort({ price: -1 })</b> で高い順に並べます。1なら安い順です。', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'st ' + P + 'rl ' + RW.join(' ')); proj(a, 'incl'); rows(a, true, 0); stat(a, B.length, BYTES_PROJ);
        }, wait: 3200 },
        { line: [10], say: '<b>limit(3)</b> で最初のページを残します。3件のドキュメントで、11,100バイトではなく144バイトです。', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'st ' + P + 'rl ' + RW.join(' ')); proj(a, 'incl'); rows(a, true, 1); stat(a, PAGE, BYTES_P1); a.flash(P + 'st');
        }, wait: 3400 },
        { line: [11, 12, 13], say: '<b>skip(3).limit(3)</b> で2ページ目です。小さな skip なら問題ありませんが、深いページでは最後に見た価格や _id で絞り込みます。', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'st ' + P + 'rl ' + RW.join(' ')); proj(a, 'incl'); rows(a, true, 2); stat(a, PAGE, BYTES_P1);
        }, wait: 3800 },
        { line: [14], say: 'サーバーは常に <b>sort → skip → limit</b> の順に処理するので、.limit(3).sort(…) でも同じページになります。', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'st ' + P + 'rl ' + RW.join(' ') + ' ' + P + 'nt'); proj(a, 'incl'); rows(a, true, 1); stat(a, PAGE, BYTES_P1);
          a.text(P + 'nt', '<b>.limit(3).sort({ price: -1 })</b> = <b>.sort({ price: -1 }).limit(3)</b> → いちばん高い3冊');
        }, wait: 3600 },
        { line: [7, 8, 9, 10], say: 'まとめ: 画面に必要な<b>フィールド</b>と<b>行</b>だけを求めます。ネットワーク、メモリ、時間の節約になります。', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'st ' + P + 'rl ' + RW.join(' ') + ' ' + P + 'moral'); proj(a, 'incl'); rows(a, true, 1); stat(a, PAGE, BYTES_P1);
        }, wait: 3200 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'docs-vs-tables': {
      facts: [['ドキュメント', 'フィールドと値の組の記録。BSON(バイナリ JSON)で保存し、最大16 MB'], ['コレクション', 'ドキュメントの集まり。決まった列のないテーブルのようなもの'],
        ['_id', 'すべてのドキュメントに必須の一意キー。既定は ObjectId'], ['BSON の型', '日付、ObjectId、Decimal128、バイナリなどを普通の JSON に加えたもの']],
      pitfalls: ['SQL のスキーマをテーブルごとにコレクションへ写し、何でも $lookup で結合する。', '「スキーマレス」を設計不要と考える。形はコードとバリデーターの中にある。', '日付や金額を文字列で保存し、並べ替えや計算が壊れる。'],
      uses: ['商品ごとに属性が違う商品カタログ。', '入れ子の設定や端末一覧を持つユーザープロフィール。', 'アプリや API から JSON で届くコンテンツやイベント。'],
      interview: [{ q: 'リレーショナルではなくドキュメントデータベースを選ぶのはどんなときですか?', a: 'レコードをまとめて読み書きし、形が変わったり増えたりし、ほとんどのクエリが1つのエンティティで済むときです。エンティティをまたぐ重い結合や、複数テーブルにまたがる厳しい制約が多いなら、リレーショナルのほうが簡単なことがよくあります。' }]
    },
    'crud': {
      facts: [['insertOne / insertMany', 'ドキュメントを追加する。応答に新しい _id の一覧が返る'], ['find / findOne', 'フィルターで読む。find はカーソルを返す'],
        ['updateOne / updateMany', '演算子でフィールドを変える($set、$inc、$push、$unset)'], ['deleteOne / deleteMany', '一致したドキュメントを削除する'], ['upsert', '更新し、何も一致しなければ挿入する']],
      pitfalls: ['うっかり空のフィルターで deleteMany({}) や updateMany({}) を実行する。', '$inc を使わず、値を読んでアプリで変えて書き戻す。2人のユーザーが互いに上書きする。', 'matchedCount を見ない。0件に一致した更新はエラーにならない。'],
      uses: ['mongosh でデータを直す管理スクリプト。', '$inc による在庫数や閲覧数のカウンター。', 'upsert を使った、何度実行しても同じ結果になる「作成または更新」のインポート。'],
      interview: [{ q: '$set を使った updateOne と replaceOne の違いは何ですか?', a: '$set は指定したフィールドだけを変え、残りはそのままです。replaceOne はドキュメント全体(_id 以外)を置き換えるので、書かなかったフィールドは消えます。' }]
    },
    'query-operators': {
      facts: [['$eq $ne $gt $gte $lt $lte', '比較演算子'], ['$in / $nin', '値がリストに含まれる(含まれない)'], ['$and $or $nor $not', '条件を組み合わせる。2つのフィールドを持つ普通のフィルターはすでに AND'],
        ['$exists / $type', 'フィールドがある、または指定した BSON 型である'], ['$all $elemMatch $size', '配列演算子']],
      pitfalls: ['同じフィールドへの2つの条件を2つのキーで書くと、後のキーが黙って勝つ。1つのオブジェクトにまとめる: { price: { $gt: 500, $lt: 900 } }。', '$ne と $nin は、そのフィールドがないドキュメントにも一致する。', '大きなコレクションで $where や先頭固定のない正規表現を使い、全件を走査する。'],
      uses: ['ショップや管理画面の検索フィルター。', '移行の前に $exists: false で不完全なレコードを探す。', '配列フィールドを使ったタグやカテゴリーの閲覧。'],
      interview: [{ q: '配列フィールドへのフィルターはどう動きますか?', a: '普通の等価条件は、どれか1つの要素が値と等しければ一致します。同じ要素に複数の条件を求めるなら $elemMatch、列挙した値をすべて含むことを求めるなら $all を使います。' }]
    },
    'projection': {
      facts: [['射影', 'find の2つ目の引数。1で含め、0でフィールドを除外'], ['sort()', '1は昇順、-1は降順。インデックスを使える'], ['skip() / limit()', 'ページ分け。sort の後に適用'], ['カーソル', 'find は1つの大きな配列ではなく、順に取り出すバッチを返す']],
      pitfalls: ['1つの射影に1と0を混ぜる(含めるリストで除外できるのは _id だけ)。', '大きな skip を使う深いページ。サーバーは飛ばすドキュメントもすべてたどる。', 'sort なしでページ分けし、項目がページ間で動く。'],
      uses: ['1行に少しのフィールドを出す一覧画面や API。', '範囲ページングによる無限スクロール: 最後に見た価格より小さい price、同値の決着に _id。', '大きいフィールドや機密のフィールドを除いたエクスポート。'],
      interview: [{ q: 'skip を使うページングが深いページで遅いのはなぜで、どう直しますか?', a: 'skip(n) は n 件のドキュメントを走査します。範囲(キーセット)ページングは最後に見た並べ替えキーで絞り込みます。例えば price と _id のインデックスを使って { price: { $lt: last } } とすれば、各ページがインデックスの中から直接始まります。' }]
    }
  });
})();
