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
      level: 'core', id: 'docs-vs-tables', title: 'Documents & Collections', pillar: 'Data model', file: 'customers.js', lang: 'javascript',
      tag: 'MongoDB stores a record as one <b>document</b> (nested fields and arrays) in a <b>collection</b>, where SQL spreads it over rows in several tables.',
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
        k.I(P + 'lab', 20, 10, '<b>SQL</b> · 3 tables', { cls: 'tmongodb-cap hidden' }) +
        T.map(function (t, i) {
          return k.I(P + 't' + i, 20, TY[i], '<div class="tmongodb-tn">' + t[0] + '</div>' + tbl(t[1], t[2], t[3]), { w: 370, cls: 'tmongodb-tw gray hidden' });
        }).join('') +
        k.I(P + 'reg', 418, 8, '<span class="tmongodb-rl">collection · kumo.customers</span>', { w: 364, h: 330, cls: 'tmongodb-reg hidden' }) +
        k.I(P + 'doc', 430, 30, lines, { w: 340, cls: 'tmongodb-doc sm green hidden' }) +
        k.I(P + 'ben', 430, 272, L('{ ' + K('_id') + ': ObjectId(' + Q('65a1…d4') + '),') +
          L(K('name') + ': ' + Q('Ben Ito') + ', ' + K('newsletter') + ': ' + N('true') + ' }', 1), { w: 340, cls: 'tmongodb-doc sm blue hidden' }) +
        k.I(P + 's1', 20, 280, '<b>3 · 4 · 2</b><small>tables · rows · JOINs</small>', { w: 180, cls: 'tmongodb-stat gray hidden' }) +
        k.I(P + 's2', 210, 280, '<b>1 · 1</b><small>document · read</small>', { w: 180, cls: 'tmongodb-stat green hidden' }) +
        k.I(P + 'map', 0, 350, '<div class="tmongodb-chips">' +
          '<span class="tmongodb-chip blue">table <i>→</i> collection</span>' +
          '<span class="tmongodb-chip blue">row <i>→</i> document</span>' +
          '<span class="tmongodb-chip blue">column <i>→</i> field</span>' +
          '<span class="tmongodb-chip purple">JOIN <i>→</i> embed or $lookup</span></div>', { w: 800, cls: 'hidden' }) +
        k.moral(P + 'moral', 'Store data the way your app reads it'),
      steps: [
        { line: [0, 1], say: 'In a SQL database, one customer is often split over <b>three tables</b>: customers, addresses and phones. That is 4 rows for one person.', run: function (a) {
          k.paint(a, base); dimT(a, []);
        }, wait: 3400 },
        { line: [2, 3, 4], say: 'Each child row points back with <b>customer_id = 7</b>. To read Aiko back, the database <b>joins</b> the three tables at query time.', run: function (a) {
          k.paint(a, base + ' ' + P + 'w1 ' + P + 'w2'); dimT(a, []);
        }, wait: 3400 },
        { line: [5, 6, 7, 8], say: 'MongoDB stores her as <b>one document</b>: field–value pairs, like a JSON object, inside the <b>customers</b> collection.', run: function (a) {
          k.paint(a, base + ' ' + P + 'reg ' + P + 'doc'); dimT(a, []); docLines(a, 0); a.flash(P + 'doc');
        }, wait: 3400 },
        { line: [9, 10, 11], say: 'The address row becomes an <b>embedded object</b>. No separate table and no foreign key to keep in step.', run: function (a) {
          k.paint(a, base + ' ' + P + 'reg ' + P + 'doc'); dimT(a, [P + 't1']); docLines(a, 1);
        }, wait: 3400 },
        { line: [12, 13, 14, 15], say: 'The two phone rows become an <b>array</b> of two small objects in the same document.', run: function (a) {
          k.paint(a, base + ' ' + P + 'reg ' + P + 'doc'); dimT(a, [P + 't1', P + 't2']); docLines(a, 2);
        }, wait: 3400 },
        { line: [17, 18], say: 'findOne() returns everything in <b>one read</b>, with no join. MongoDB also added <b>_id</b>, a unique ObjectId, because we did not give one.', run: function (a) {
          k.paint(a, base + ' ' + P + 'reg ' + P + 'doc ' + P + 's1 ' + P + 's2'); dimT(a, [P + 't1', P + 't2']); docLines(a, 3);
          a.flash(P + 's2');
        }, wait: 3600 },
        { line: [19, 20, 21], say: 'Documents in one collection need not match: Ben has a <b>newsletter</b> field and no address. The schema is <b>flexible</b>, not absent: you still design it.', run: function (a) {
          k.paint(a, base + ' ' + P + 'reg ' + P + 'doc ' + P + 'ben ' + P + 's1 ' + P + 's2'); dimT(a, [P + 't1', P + 't2']); docLines(a, 3);
        }, wait: 3600 },
        { line: [5, 6], say: 'A rough map: <b>table → collection</b>, <b>row → document</b>, <b>column → field</b>. A join usually becomes <b>embedding</b>, or $lookup when you really need it.', run: function (a) {
          k.paint(a, base + ' ' + P + 'reg ' + P + 'doc ' + P + 'ben ' + P + 's1 ' + P + 's2 ' + P + 'map'); dimT(a, [P + 't1', P + 't2']); docLines(a, 3);
        }, wait: 3800 },
        { line: [17], say: 'The takeaway: design documents around the <b>questions your app asks</b>, not around a normal form.', run: function (a) {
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
      level: 'core', id: 'crud', title: 'CRUD in the Shell', pillar: 'Basics', file: 'books.js', lang: 'javascript',
      tag: '<b>Create, read, update, delete</b> with insertMany, find, updateOne/updateMany and deleteOne. Updates use <b>operators</b> like $set and $inc.',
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
        k.I(P + 'reg', 20, 8, '<span class="tmongodb-rl">collection · kumo.books</span>', { w: 760, h: 176, cls: 'tmongodb-reg hidden' }) +
        books.map(function (b, i) {
          return k.I(P + 'b' + i, 36 + i * 186, 40, '<div class="tmongodb-bt">' + b[0] + '</div>' +
            L(K('price') + ': <b class="tmongodb-n" id="' + P + 'b' + i + 'p">–</b>') +
            L(K('stock') + ': <b class="tmongodb-n" id="' + P + 'b' + i + 's">–</b>'), { w: 172, cls: 'tmongodb-doc lg green hidden' });
        }).join('') +
        k.I(P + 'crud', 20, 198, CH.map(function (c, i) {
          return '<span class="tmongodb-chip big gray" id="' + P + 'c' + i + '"><b>' + c[0] + '</b><i>' + c[1] + '</i></span>';
        }).join(''), { w: 760, cls: 'tmongodb-chips hidden' }) +
        k.I(P + 'res', 20, 250, '<span class="tmongodb-m">result ›</span> <span id="' + P + 'rest">–</span>', { w: 760, cls: 'tmongodb-cmd lg green hidden' }) +
        k.I(P + 'warn', 20, 304, '<b>updateOne(filter, { price: 1600 })</b> → error: an update needs operators like $set. <b>replaceOne()</b> swaps the whole document.', { w: 760, cls: 'tmongodb-note lg red hidden' }) +
        k.moral(P + 'moral', 'Filter first, then change fields with operators'),
      steps: [
        { line: [1, 2, 3, 4, 5, 6, 7, 8], say: '<b>Create</b>: insertMany() adds three book documents in one call. Each gets its own _id, and the reply lists them.', run: function (a) {
          showStep(a, 0, 0); if (!a.instant) a.flash(BK.slice(0, 3));
        }, wait: 3400 },
        { line: [9], say: '<b>Read</b>: find() takes a <b>filter</b> document. { stock: { $gt: 0 } } matches the 2 books in stock and returns a cursor.', run: function (a) {
          showStep(a, 1, 1);
        }, wait: 3400 },
        { line: [11, 12, 13], say: '<b>Update</b>: updateOne() finds the first match and applies an <b>update operator</b>. $set changes only the price; other fields stay.', run: function (a) {
          showStep(a, 2, 2); a.flash(P + 'b2p', 'changed');
        }, wait: 3600 },
        { line: [14, 15], say: 'updateMany() with the empty filter {} touches <b>every</b> document. $inc adds 2 to each stock on the server, so two clerks never overwrite each other.', run: function (a) {
          showStep(a, 3, 2); a.flash([P + 'b0s', P + 'b1s', P + 'b2s'], 'changed');
        }, wait: 3800 },
        { line: [17, 18, 19, 20], say: 'With <b>upsert: true</b>, an update that matches nothing <b>inserts</b> a new document, built from the filter and the $set.', run: function (a) {
          showStep(a, 4, 2);
        }, wait: 3600 },
        { line: [21], say: '<b>Delete</b>: deleteOne() removes the first match. deleteMany({}) would remove them all, so read your filter twice.', run: function (a) {
          showStep(a, 5, 3); a.flash(P + 'b1', 'shake');
        }, wait: 3600 },
        { line: [23], say: 'Three books are left. Every write returned a small <b>result object</b>: read it to know what really happened.', run: function (a) {
          showStep(a, 6, 1);
        }, wait: 3400 },
        { line: [11, 12, 13], say: 'A common slip: passing a plain document as the update. updateOne() refuses it; <b>replaceOne()</b> would replace the whole document and drop the other fields.', run: function (a) {
          showStep(a, 6, 2, P + 'warn');
        }, wait: 4000 },
        { line: [13, 14], say: 'The takeaway: <b>filter</b> to choose documents, then <b>operators</b> to change fields.', run: function (a) {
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
        (b[4] === null ? L('<span class="tmongodb-m">(no rating)</span>') : L(K('rating') + ': ' + N(b[4])));
    };
    var GR = [
      ['Comparison', '$eq $ne $gt $gte $lt $lte $in $nin', 'blue'],
      ['Logical', '$and $or $not $nor', 'purple'],
      ['Element', '$exists $type', 'amber'],
      ['Array', '$all $elemMatch $size', 'green']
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
      level: 'core', id: 'query-operators', title: 'Query Operators', pillar: 'Queries', file: 'queries.js', lang: 'javascript',
      tag: 'A query filter is a document. <b>Operators</b> such as $gt, $in, $or and $exists say how to compare, and arrays match if <b>any element</b> matches.',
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
        k.I(P + 'cnt', 552, 150, '<b id="' + P + 'cntn">6</b><small>documents match</small>', { w: 232, cls: 'tmongodb-stat green hidden' }) +
        GR.map(function (g, i) {
          return k.I(P + 'g' + i, 16 + i * 192, 272, '<div class="hd">' + g[0] + '</div><div>' + g[1].split(' ').join(' · ') + '</div>',
            { w: 184, cls: 'tmongodb-doc sm ' + g[2] + ' hidden', style: 'white-space:normal' });
        }).join('') +
        k.moral(P + 'moral', 'A filter is a document: field, operator, value'),
      steps: [
        { line: [0, 1], say: 'A <b>filter</b> is itself a document. The empty filter {} matches all 6 books; each operator narrows the set.', run: function (a) {
          show(a, -1);
        }, wait: 3200 },
        { line: [2, 3], say: '<b>$gt</b> means "greater than". Only Rust &amp; Rain (2400) and Deep Harbor (1900) cost more than 1500.', run: function (a) {
          show(a, 0);
        }, wait: 3400 },
        { line: [4, 5], say: '<b>$in</b> matches any value in a list: the two manga and the poetry book, 3 in all.', run: function (a) {
          show(a, 1);
        }, wait: 3200 },
        { line: [6, 7, 8], say: 'Two conditions in one filter are an implicit <b>AND</b>: science fiction <b>and</b> under 2000 leaves only Deep Harbor.', run: function (a) {
          show(a, 2);
        }, wait: 3400 },
        { line: [9, 10, 11], say: '<b>$or</b> takes a list of filters: cheaper than 800, <b>or</b> rated 4.7 and up. Paper Moons costs exactly 800, so it does not match.', run: function (a) {
          show(a, 3);
        }, wait: 3800 },
        { line: [12, 13], say: 'On an <b>array</b> field, { tags: \'japan\' } matches when <b>any element</b> equals \'japan\'. No special operator needed.', run: function (a) {
          show(a, 4);
        }, wait: 3600 },
        { line: [14, 15], say: '<b>$exists: false</b> finds documents that lack the field. Kite Song has no rating yet, a normal thing in a flexible schema.', run: function (a) {
          show(a, 5);
        }, wait: 3600 },
        { line: [17, 18], say: 'Four families cover most filters: <b>comparison</b>, <b>logical</b>, <b>element</b> and <b>array</b> operators. countDocuments() takes the same filter.', run: function (a) {
          show(a, 0, ids(P + 'g', 4).join(' '));
        }, wait: 3800 },
        { line: [2, 3], say: 'The takeaway: every filter reads as <b>field, operator, value</b>, written as a small document.', run: function (a) {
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
      [K('description') + ': ' + Q('A long blurb… 1,600 chars') + ',', 'big'],
      [K('reviews') + ': [ <span class="tmongodb-m">… 200 items</span> ],', 'big'],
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
      level: 'core', id: 'projection', title: 'Projection, Sort & Limit', pillar: 'Queries', file: 'book_list.js', lang: 'javascript',
      tag: 'A <b>projection</b> picks the fields to return, <b>sort</b> orders the results and <b>skip/limit</b> cut a page, so the app gets only what the screen shows.',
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
        k.I(P + 'st', 20, 262, '<b id="' + P + 'sn">–</b><small>documents · bytes sent (example sizes)</small>', { w: 360, cls: 'tmongodb-stat amber hidden' }) +
        k.I(P + 'nt', 20, 334, '–', { w: 760, cls: 'tmongodb-note blue hidden' }) +
        k.moral(P + 'moral', 'Ask only for the fields and rows the screen shows'),
      steps: [
        { line: [0, 1], say: 'find() returns <b>whole documents</b>. A list that shows only title and price still downloads the long description and 200 reviews per book.', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'st'); proj(a, 'none'); stat(a, B.length, BYTES_ALL);
        }, wait: 3600 },
        { line: [2, 3], say: 'The second argument is a <b>projection</b>: 1 includes a field. _id always comes back unless you write <b>_id: 0</b>.', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'st'); proj(a, 'incl'); stat(a, B.length, BYTES_PROJ); a.flash(P + 'st');
        }, wait: 3600 },
        { line: [4, 5], say: 'Or <b>exclude</b> with 0 and keep the rest. Do not mix 1 and 0 in one projection; only _id may break that rule.', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'st ' + P + 'nt'); proj(a, 'excl'); stat(a, B.length, BYTES_PROJ);
          a.text(P + 'nt', '<b>{ title: 1, price: 1 }</b> includes · <b>{ description: 0, reviews: 0 }</b> excludes · <b>{ title: 1, stock: 0 }</b> → error');
        }, wait: 3800 },
        { line: [7, 8], say: 'Back to the slim projection. Without a sort, results come in <b>no promised order</b>, often the order of storage.', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'st ' + P + 'rl ' + RW.join(' ')); proj(a, 'incl'); rows(a, false, 0); stat(a, B.length, BYTES_PROJ);
        }, wait: 3400 },
        { line: [9], say: '<b>sort({ price: -1 })</b> orders from high to low; 1 would be low to high.', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'st ' + P + 'rl ' + RW.join(' ')); proj(a, 'incl'); rows(a, true, 0); stat(a, B.length, BYTES_PROJ);
        }, wait: 3200 },
        { line: [10], say: '<b>limit(3)</b> keeps the first page: three documents, 144 bytes instead of 11,100.', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'st ' + P + 'rl ' + RW.join(' ')); proj(a, 'incl'); rows(a, true, 1); stat(a, PAGE, BYTES_P1); a.flash(P + 'st');
        }, wait: 3400 },
        { line: [11, 12, 13], say: '<b>skip(3).limit(3)</b> gives page 2. Fine for small skips; for deep pages, filter on the last price or _id seen instead.', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'st ' + P + 'rl ' + RW.join(' ')); proj(a, 'incl'); rows(a, true, 2); stat(a, PAGE, BYTES_P1);
        }, wait: 3800 },
        { line: [14], say: 'The server always works in the order <b>sort → skip → limit</b>, so .limit(3).sort(…) gives the same page.', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'st ' + P + 'rl ' + RW.join(' ') + ' ' + P + 'nt'); proj(a, 'incl'); rows(a, true, 1); stat(a, PAGE, BYTES_P1);
          a.text(P + 'nt', '<b>.limit(3).sort({ price: -1 })</b> = <b>.sort({ price: -1 }).limit(3)</b> → the 3 most expensive books');
        }, wait: 3600 },
        { line: [7, 8, 9, 10], say: 'The takeaway: ask only for the <b>fields</b> and <b>rows</b> the screen needs; it saves network, memory and time.', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'st ' + P + 'rl ' + RW.join(' ') + ' ' + P + 'moral'); proj(a, 'incl'); rows(a, true, 1); stat(a, PAGE, BYTES_P1);
        }, wait: 3200 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'docs-vs-tables': {
      facts: [['Document', 'A record of field–value pairs, stored as BSON (binary JSON), up to 16 MB'], ['Collection', 'A group of documents, like a table without a fixed column list'],
        ['_id', 'Required unique key of every document; an ObjectId by default'], ['BSON types', 'Adds dates, ObjectId, Decimal128, binary and more to plain JSON']],
      pitfalls: ['Copying a SQL schema table by table into collections, then joining everything with $lookup.', 'Thinking "schemaless" means no design: the shape lives in your code and your validators instead.', 'Storing dates or money as strings, which breaks sorting and maths.'],
      uses: ['Product catalogues where each item has different attributes.', 'User profiles with nested settings and lists of devices.', 'Content and events that arrive as JSON from apps and APIs.'],
      interview: [{ q: 'When would you pick a document database over a relational one?', a: 'When records are read and written as a whole, their shape varies or grows, and most queries hit one entity. For heavy cross-entity joins and strict multi-table constraints, a relational database is often simpler.' }]
    },
    'crud': {
      facts: [['insertOne / insertMany', 'Add documents; the reply lists the new _id values'], ['find / findOne', 'Read with a filter; find returns a cursor'],
        ['updateOne / updateMany', 'Change fields with operators ($set, $inc, $push, $unset)'], ['deleteOne / deleteMany', 'Remove matching documents'], ['upsert', 'Update, or insert when nothing matches']],
      pitfalls: ['Running deleteMany({}) or updateMany({}) with an empty filter by accident.', 'Reading a value, changing it in the app and writing it back, instead of using $inc: two users overwrite each other.', 'Ignoring matchedCount: an update that matched 0 documents is not an error.'],
      uses: ['Admin scripts that fix data in mongosh.', 'Stock counters and view counts with $inc.', 'Idempotent "create or update" imports with upsert.'],
      interview: [{ q: 'What is the difference between updateOne with $set and replaceOne?', a: '$set changes only the named fields and keeps the rest. replaceOne swaps the whole document (except _id), so any field you leave out is gone.' }]
    },
    'query-operators': {
      facts: [['$eq $ne $gt $gte $lt $lte', 'Comparison operators'], ['$in / $nin', 'Value is (not) in a list'], ['$and $or $nor $not', 'Combine conditions; a plain filter with two fields is already AND'],
        ['$exists / $type', 'Field present, or of a BSON type'], ['$all $elemMatch $size', 'Array operators']],
      pitfalls: ['Writing two conditions on the same field as two keys: the second key silently wins. Put both in one object: { price: { $gt: 500, $lt: 900 } }.', '$ne and $nin also match documents that do not have the field.', 'Using $where or regex without an anchor on big collections: it scans everything.'],
      uses: ['Search filters in shop and admin screens.', 'Finding incomplete records with $exists: false before a migration.', 'Tag and category browsing on array fields.'],
      interview: [{ q: 'How does a filter on an array field behave?', a: 'A plain equality matches if any element equals the value. To require several conditions on the same element, use $elemMatch; to require all listed values, use $all.' }]
    },
    'projection': {
      facts: [['Projection', 'Second argument of find: 1 to include, 0 to exclude fields'], ['sort()', '1 ascending, -1 descending; can use an index'], ['skip() / limit()', 'Paging; applied after sort'], ['Cursor', 'find returns batches you iterate, not one big array']],
      pitfalls: ['Mixing 1 and 0 in one projection (only _id may be excluded in an include list).', 'Deep pages with a large skip: the server still walks past every skipped document.', 'Paging without a sort, so items move between pages.'],
      uses: ['List screens and APIs that show a few fields per row.', 'Infinite scroll with range pagination: price < last price seen, plus _id as a tie-breaker.', 'Exports that leave out large or sensitive fields.'],
      interview: [{ q: 'Why is skip-based pagination slow on deep pages, and what is the fix?', a: 'skip(n) still scans n documents. Range (keyset) pagination filters on the last sort key seen, for example { price: { $lt: last } } with an index on price and _id, so each page starts directly in the index.' }]
    }
  });
})();
