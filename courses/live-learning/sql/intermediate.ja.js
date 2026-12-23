/* Databases & SQL track — intermediate lessons (level 'mid'): subqueries & CTEs, NULL handling,
 * views, CASE & UNION. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Tables reuse the .dbt grid from track.css (title 28px, header 24px, rows 30px).
 * Every element id and lesson-only class is prefixed dsq-m- (styles in intermediate.css).
 * Numbers on stage are computed from the fixed data below, with checks that throw if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var PX = 'dsq-m-';
  var TONES = 'gray blue green red amber purple';

  /* pre('a-')('o s') -> 'dsq-m-a-o dsq-m-a-s' */
  var pre = function (p) {
    return function (s) {
      return (Array.isArray(s) ? s : String(s).split(' ')).map(function (x) { return PX + p + x; }).join(' ');
    };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };

  /* table grid, same geometry as sql/scenes.js. ids: <id>-h<j>, <id>-r<k>, <id>-r<k>-c<j>.
   * o.rc[k] adds classes to row k; o.cc[k][j] adds classes to cell (k, j). */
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
        var cc = (o.cc && o.cc[k] && o.cc[k][j]) || '';
        return '<span class="td ' + cc + '" id="' + rid + '-c' + j + '" style="width:' + cols[j][1] + 'px">' + v + '</span>';
      }).join('') + '</div>';
    });
    return I(id, x, y, h, { w: w, cls: 'dbt ' + (o.cls || '') });
  };
  var rowY = function (y, k) { return y + 69 + 30 * k; };
  var hid = function (n) { return range(n).map(function () { return 'hidden'; }); };

  var S = [];

  /* ======================= 1. Subqueries & CTEs ======================= */
  var A = pre('a-');
  var SQ = [['1', 'Ana', 40], ['2', 'Ben', 90], ['3', 'Ana', 70], ['4', 'Cai', 20], ['5', 'Ben', 30]];
  var SQ_SUM = SQ.reduce(function (s, r) { return s + r[2]; }, 0);
  var SQ_AVG = SQ_SUM / SQ.length;
  var SQ_HIT = SQ.map(function (r) { return r[2] > SQ_AVG; });
  var SQ_RES = SQ.filter(function (r, k) { return SQ_HIT[k]; });
  var SQ_CUST = [], SQ_TOT = {};
  SQ.forEach(function (r) { if (!(r[1] in SQ_TOT)) { SQ_CUST.push(r[1]); SQ_TOT[r[1]] = 0; } SQ_TOT[r[1]] += r[2]; });
  var SQ_MIN = 100;
  var SQ_BIG = SQ_CUST.filter(function (c) { return SQ_TOT[c] >= SQ_MIN; });
  var SQ_TONE = ['blue', 'green', 'purple'];
  if (SQ_SUM !== 250 || SQ_AVG !== 50 || SQ_RES.length !== 2 || SQ_TOT.Ana !== 110 || SQ_TOT.Ben !== 120 ||
      SQ_TOT.Cai !== 20 || SQ_BIG.join() !== 'Ana,Ben') throw new Error('subqueries-ctes: data');
  var SQ_Y = 70;

  S.push({
    level: 'mid', id: 'subqueries-ctes', title: 'サブクエリと CTE', pillar: 'クエリ', file: 'nested.sql',
    tag: 'あるクエリの答えを別のクエリの中で使います。括弧で入れ子にするか、<code>WITH</code> で<b>名前付きステップ</b>にします。',
    code: [
      '-- 1. subquery: the inner query runs first',
      'SELECT id, cust, amount',
      'FROM orders',
      'WHERE amount > (',
      '  SELECT AVG(amount) FROM orders',
      ');                 -- inner value: 50',
      '',
      '-- 2. CTE: name a step, then use it',
      '',
      'WITH totals AS (',
      '  SELECT cust, SUM(amount) AS total',
      '  FROM orders',
      '  GROUP BY cust',
      ')',
      'SELECT cust, total',
      'FROM totals',
      'WHERE total >= 100;'
    ].join('\n'),
    html: svg() +
      I(A('w'), 30, 18, 'WHERE amount &gt; ( … )', { cls: 'chip big purple hidden' }) +
      I(A('w2'), 30, 18, 'WHERE total &gt;= ' + SQ_MIN, { cls: 'chip big purple hidden' }) +
      tbl(A('o'), 30, SQ_Y, 'orders', [['id', 40], ['cust', 70], ['amount', 80]],
        SQ.map(function (r) { return [r[0], r[1], '' + r[2]]; }), { cls: 'blue hidden' }) +
      SQ.map(function (r, k) {
        return I(A('v' + k), 228, rowY(SQ_Y, k) - 13, SQ_HIT[k] ? r[2] + ' &gt; ' + SQ_AVG + ' ✓' : '✕',
          { cls: 'badge ' + (SQ_HIT[k] ? 'green' : 'red') + ' hidden' });
      }).join('') +
      I(A('sub'), 318, 96, '<div class="hd">内側のクエリ · 先に実行</div>' +
        '<div class="dsq-m-eq">SELECT AVG(amount)</div>' +
        '<div class="dsq-m-eq dsq-m-ans hidden" id="' + A('sub-v') + '">= ' + SQ_SUM + ' / ' + SQ.length + ' = <b>' + SQ_AVG + '</b></div>',
        { w: 222, cls: 'card amber hidden' }) +
      tbl(A('r'), 572, SQ_Y, 'result', [['id', 40], ['cust', 70], ['amount', 80]],
        SQ_RES.map(function (r) { return [r[0], r[1], '' + r[2]]; }), { cls: 'green hidden', rc: hid(SQ_RES.length) }) +
      tbl(A('t'), 330, SQ_Y + 20, 'totals', [['cust', 70], ['total', 80]],
        SQ_CUST.map(function (c) { return [c, '' + SQ_TOT[c]]; }),
        { cls: 'purple dsq-m-cte hidden', rc: SQ_CUST.map(function (c, k) { return 'hidden tint ' + SQ_TONE[k]; }) }) +
      I(A('tl'), 330, SQ_Y - 6, '<b>WITH totals</b> · 名前付きステップ', { cls: 'label hidden' }) +
      tbl(A('r2'), 590, SQ_Y + 20, 'result', [['cust', 70], ['total', 80]],
        SQ_BIG.map(function (c) { return [c, '' + SQ_TOT[c]]; }), { cls: 'green hidden', rc: hid(SQ_BIG.length) }) +
      I(A('note'), 30, 300, 'CTE は入れ子のクエリを、上から順に読める<b>名前付きステップ</b>に変えます。 ' +
        'このクエリ 1 つが実行されている間だけ存在します。', { w: 740, cls: 'dsq-m-note purple hidden' }) +
      moral(A('moral'), 392, 'サブクエリ = クエリの中のクエリ · CTE = 名前付きステップ'),
    steps: [
      { line: [1, 2], say: '問 1：<b>平均</b>より大きい注文はどれでしょう？ 平均はどこにも保存されていません。', run: function (a) {
        a.show(A('o'));
      }, wait: 2300 },
      { line: [3, 4], say: '括弧内のクエリが<b>先に</b>実行されます：<code>AVG(amount)</code> = ' + SQ_SUM + ' / ' + SQ.length + ' = <b>' + SQ_AVG + '</b>。', run: function (a) {
        a.show(A('sub w')); a.add(A('o-h2'), 'hl');
        range(SQ.length).forEach(function (k) { a.send(A('o-r' + k + '-c2'), A('sub'), '' + SQ[k][2]); });
        a.later(900, function () { a.show(A('sub-v')); a.flash(A('sub-v')); });
      }, wait: 2800 },
      { line: [3, 5], say: 'その 1 つの値が外側の <code>WHERE</code> に入り、条件は <code>amount &gt; ' + SQ_AVG + '</code> になります。', run: function (a) {
        a.send(A('sub'), A('w'), '' + SQ_AVG, 'ok');
        a.later(750, function () { a.set(A('w'), 'WHERE amount &gt; ' + SQ_AVG); });
      }, wait: 2400 },
      { line: [1, 2, 3], say: '' + SQ_RES.map(function (r) { return r[2]; }).join(' と ') + ' が ' + SQ_AVG +
        ' を上回るので、' + SQ_RES.length + ' 行が返ります。このように使うサブクエリは<b>値を 1 つ</b>だけ返す必要があります。', run: function (a) {
        a.show(A('r'));
        SQ.forEach(function (r, k) { a.add(A('o-r' + k), SQ_HIT[k] ? 'hit' : 'miss'); a.show(A('v' + k)); });
        SQ_RES.forEach(function (r, j) {
          a.send(A('o-r' + SQ.indexOf(r)), A('r-r' + j), r[1] + ' · ' + r[2], 'ok');
        });
        a.later(750, function () { a.show(A(range(SQ_RES.length).map(function (j) { return 'r-r' + j; }))); });
      }, wait: 2800 },
      { line: 9, say: '問 2：合計で ' + SQ_MIN + ' 以上使った顧客は誰でしょう？ <code>WITH</code> は補助クエリに名前を付けます：<code>totals</code>。', run: function (a) {
        a.hide(A('sub r w ' + range(SQ.length).map(function (k) { return 'v' + k; }).join(' ')));
        a.rm(A('o-h2'), 'hl');
        SQ.forEach(function (r, k) {
          a.rm(A('o-r' + k), 'hit miss');
          a.add(A('o-r' + k), 'tint ' + SQ_TONE[SQ_CUST.indexOf(r[1])]);
        });
        a.show(A('t tl'));
      }, wait: 2600 },
      { line: [10, 11, 12], say: 'CTE が注文を顧客ごとにまとめると ' + SQ_CUST.map(function (c) { return c + ' ' + SQ_TOT[c]; }).join(', ') + '.', run: function (a) {
        SQ.forEach(function (r, k) { a.send(A('o-r' + k), A('t-r' + SQ_CUST.indexOf(r[1])), '' + r[2]); });
        a.later(800, function () { a.show(A(range(SQ_CUST.length).map(function (k) { return 't-r' + k; }))); });
      }, wait: 2600 },
      { line: [14, 15, 16], say: 'メインクエリは <code>totals</code> をテーブルのように読み、残すのは ' + SQ_BIG.join(' と ') + '.', run: function (a) {
        a.show(A('w2 r2'));
        SQ_CUST.forEach(function (c, k) {
          var big = SQ_TOT[c] >= SQ_MIN;
          a.add(A('t-r' + k), big ? 'hit' : 'miss');
          if (big) a.send(A('t-r' + k), A('r2-r' + SQ_BIG.indexOf(c)), c + ' · ' + SQ_TOT[c], 'ok');
        });
        a.later(750, function () { a.show(A(range(SQ_BIG.length).map(function (j) { return 'r2-r' + j; }))); });
      }, wait: 2600 },
      { line: [9, 15], say: '入れ子のサブクエリと同じことができますが、ずっと読みやすくなります。各ステップに名前があり、後のステップから（2 回でも）使えます。', run: function (a) {
        a.show(A('note'));
      }, wait: 2800 },
      { say: '値が 1 つ必要なときはクエリを入れ子に、ロジックが大きくなったらステップに名前を付けましょう。', run: function (a) {
        a.show(A('moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. NULL handling ======================= */
  var B = pre('b-');
  var NB = [['Ana', 100], ['Ben', null], ['Cai', 50], ['Dev', null]];
  var NB_KNOWN = NB.filter(function (r) { return r[1] !== null; });
  var NB_SUM = NB_KNOWN.reduce(function (s, r) { return s + r[1]; }, 0);
  var NB_AVG = NB_SUM / NB_KNOWN.length;
  var NB_AVG0 = NB_SUM / NB.length;
  var NB_NULLS = NB.filter(function (r) { return r[1] === null; }).map(function (r) { return r[0]; });
  var NB_ADD = 10;
  var NB_RAW = NB.map(function (r) { return r[1] === null ? null : r[1] + NB_ADD; });
  var NB_SAFE = NB.map(function (r) { return (r[1] === null ? 0 : r[1]) + NB_ADD; });
  if (NB_KNOWN.length !== 2 || NB_SUM !== 150 || NB_AVG !== 75 || NB_AVG0 !== 37.5 || NB_NULLS.join() !== 'Ben,Dev' ||
      NB_SAFE.join() !== '110,10,60,10') throw new Error('null-handling: data');
  var nv = function (v) { return v === null ? 'NULL' : '' + v; };
  var NB_Y = 80;
  var nbCells = function (j) { return range(NB.length).map(function (k) { return B('t-r' + k + '-c' + j); }).join(' '); };
  var CELL = 'dsq-m-unk dsq-m-true dsq-m-false null ok';

  S.push({
    level: 'mid', id: 'null-handling', title: 'NULL の扱い', pillar: 'データ品質', file: 'nulls.sql',
    tag: '<b>NULL</b> は「不明」を意味します。<code>=</code> を壊し、計算に伝わり、集計関数では無視されます。',
    code: [
      '-- staff: 4 rows, 2 bonuses unknown',
      'SELECT name FROM staff',
      'WHERE bonus = NULL;   -- 0 rows!',
      '',
      'SELECT name FROM staff',
      'WHERE bonus IS NULL;  -- Ben, Dev',
      '',
      'SELECT COUNT(*)     AS all_rows, -- 4',
      '       COUNT(bonus) AS known,    -- 2',
      '       AVG(bonus)   AS avg_known -- 75',
      'FROM staff;',
      '',
      'SELECT name, bonus + 10 AS raw,',
      '  COALESCE(bonus, 0) + 10 AS safe',
      'FROM staff;',
      '',
      '-- AVG(COALESCE(bonus, 0)) -> 37.5'
    ].join('\n'),
    html: svg() +
      tbl(B('t'), 30, NB_Y, 'staff', [['name', 64], ['bonus', 72], ['', 120], ['', 90]],
        NB.map(function (r) { return [r[0], nv(r[1]), '', '']; }),
        { cls: 'blue hidden', cc: NB.map(function (r) { return r[1] === null ? ['', 'null'] : []; }) }) +
      I(B('warn'), 30, 272, '0 行：<b>NULL = NULL</b> は TRUE ではない', { cls: 'chip big red hidden' }) +
      I(B('res'), 420, NB_Y, '<span id="' + B('res-t') + '"></span>', { cls: 'chip big green hidden' }) +
      I(B('st'), 420, NB_Y + 66, '<div class="hd">staff の集計</div>' +
        '<div class="field hidden" id="' + B('f0') + '"><i>COUNT(*)</i><b>' + NB.length + '</b></div>' +
        '<div class="field hidden" id="' + B('f1') + '"><i>COUNT(bonus)</i><b>' + NB_KNOWN.length + '</b></div>' +
        '<div class="field hidden" id="' + B('f2') + '"><i>AVG(bonus)</i><b>' + NB_SUM + ' / ' + NB_KNOWN.length + ' = ' + NB_AVG + '</b></div>' +
        '<div class="field hidden" id="' + B('f3') + '"><i>AVG(COALESCE(bonus, 0))</i><b>' + NB_SUM + ' / ' + NB.length + ' = ' + NB_AVG0 + '</b></div>',
        { w: 356, cls: 'card purple dsq-m-st hidden' }) +
      moral(B('moral'), 392, 'NULL は不明という意味：IS NULL で判定し、COALESCE で置き換える'),
    steps: [
      { line: 0, say: '2 人のボーナスが <b>NULL</b>、つまり不明です。ゼロでも空文字列でもありません。', run: function (a) {
        a.show(B('t'));
      }, wait: 2300 },
      { line: [1, 2], say: 'NULL との比較はすべて <b>UNKNOWN</b> になります。ボーナスが NULL の Ben でさえそうです。<code>WHERE</code> は TRUE の行だけを残すので 0 行です。', run: function (a) {
        a.text(B('t-h2'), '= NULL');
        NB.forEach(function (r, k) { a.text(B('t-r' + k + '-c2'), 'UNKNOWN'); });
        tone(a, B('res'), 'red'); a.text(B('res-t'), '0 行');
        a.rm(nbCells(2), CELL); a.add(nbCells(2), 'dsq-m-unk');
        a.show(B('res warn')); a.flash(B('warn'), 'shake');
      }, wait: 3000 },
      { line: [4, 5], say: '正しい判定は <code>IS NULL</code> です。結果は常に TRUE か FALSE で、UNKNOWN にはなりません。該当するのは ' + NB_NULLS.join(' と ') + '.', run: function (a) {
        a.hide(B('warn'));
        a.text(B('t-h2'), 'IS NULL');
        a.rm(nbCells(2), CELL);
        NB.forEach(function (r, k) {
          var isN = r[1] === null;
          a.text(B('t-r' + k + '-c2'), isN ? 'TRUE' : 'FALSE');
          a.add(B('t-r' + k + '-c2'), isN ? 'dsq-m-true' : 'dsq-m-false');
          if (isN) a.add(B('t-r' + k), 'hit');
        });
        tone(a, B('res'), 'green'); a.text(B('res-t'), NB_NULLS.join(', ') + ' · ' + NB_NULLS.length + ' 行');
        a.show(B('res'));
      }, wait: 2800 },
      { line: [7, 8], say: '<code>COUNT(*)</code> は行を数えるので ' + NB.length + '。値が分かっているものだけを数える <code>COUNT(bonus)</code> は ' + NB_KNOWN.length + '.', run: function (a) {
        a.hide(B('res'));
        a.rm(B(range(NB.length).map(function (k) { return 't-r' + k; })), 'hit');
        a.text(B('t-h2'), ''); a.rm(nbCells(2), CELL);
        NB.forEach(function (r, k) { a.text(B('t-r' + k + '-c2'), ''); });
        a.show(B('st f0 f1'));
      }, wait: 2700 },
      { line: 9, say: '集計関数は NULL を<b>スキップ</b>します。<code>AVG(bonus)</code> = ' + NB_SUM + ' / ' + NB_KNOWN.length + ' = <b>' + NB_AVG + '</b>：値が分かっているボーナスの平均です。', run: function (a) {
        a.show(B('f2')); a.flash(B('f2'));
      }, wait: 2700 },
      { line: 12, say: 'NULL を含む計算は NULL になります：「不明 + ' + NB_ADD + '」も不明のままです。', run: function (a) {
        a.text(B('t-h2'), 'raw'); a.rm(nbCells(2), CELL);
        NB_RAW.forEach(function (v, k) {
          a.set(B('t-r' + k + '-c2'), nv(v));
          if (v === null) a.add(B('t-r' + k + '-c2'), 'null');
        });
      }, wait: 2600 },
      { line: 13, say: '<code>COALESCE(bonus, 0)</code> は NULL でない最初の値を返すので、欠けているボーナスは 0 として数えます：0 + ' + NB_ADD + ' = ' + NB_ADD + '.', run: function (a) {
        a.text(B('t-h3'), 'safe'); a.rm(nbCells(3), CELL);
        NB_SAFE.forEach(function (v, k) {
          a.set(B('t-r' + k + '-c3'), '' + v);
          if (NB[k][1] === null) a.add(B('t-r' + k + '-c3'), 'ok');
        });
      }, wait: 2800 },
      { line: 16, say: 'NULL を 0 として扱うと、平均は <b>' + NB_AVG0 + '</b> に下がります。「不明」は本当にゼロなのか、意図して決めましょう。', run: function (a) {
        a.show(B('f3')); a.flash(B('f3'));
      }, wait: 2900 },
      { say: 'NULL のバグの多くは <code>=</code>、計算、平均から生まれます。これで 3 つともわかりました。', run: function (a) {
        a.show(B('moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Views ======================= */
  var C = pre('c-');
  var EMP = [['Ana', 'Eng', 90], ['Ben', 'Ops', 60], ['Cai', 'Eng', 80], ['Dev', 'Eng', 70]];
  var EMP_NEW = 3;   /* Dev is inserted later */
  var isEng = function (r) { return r[1] === 'Eng'; };
  var ENG0 = EMP.slice(0, EMP_NEW).filter(isEng), ENG1 = EMP.filter(isEng);
  if (ENG0.length !== 2 || ENG1.length !== 3 || ENG1[2][0] !== 'Dev') throw new Error('views: data');
  /* materialized view state: whole display strings, picked by index */
  var MVS = ['2 行 · 最新', '2 行 · 古い', '3 行 · 最新'];
  var CY = 70;
  var empRows = function (n) { return range(n).map(function (k) { return 'e-r' + k; }); };
  var salCells = C(['e-h2'].concat(range(EMP.length).map(function (k) { return 'e-r' + k + '-c2'; })));

  S.push({
    level: 'mid', id: 'views', title: 'ビュー', pillar: 'スキーマ設計', file: 'views.sql',
    tag: '<b>ビュー</b>はクエリに名前を付けて保存します。<b>マテリアライズドビュー</b>は結果を保存します。速いものの、古くなることがあります。',
    code: [
      'CREATE VIEW eng_staff AS',
      'SELECT name, dept',
      'FROM employees',
      "WHERE dept = 'Eng';",
      '',
      'SELECT * FROM eng_staff;  -- Ana, Cai',
      '',
      'CREATE MATERIALIZED VIEW eng_mv AS',
      'SELECT name, dept FROM employees',
      "WHERE dept = 'Eng';       -- copies 2",
      '',
      'INSERT INTO employees',
      "VALUES ('Dev', 'Eng', 70);",
      '',
      'SELECT * FROM eng_staff;  -- 3 rows',
      'SELECT * FROM eng_mv;     -- still 2',
      '',
      'REFRESH MATERIALIZED VIEW eng_mv;'
    ].join('\n'),
    html: svg() +
      tbl(C('e'), 30, CY, 'employees', [['name', 64], ['dept', 60], ['salary', 76]],
        EMP.map(function (r) { return [r[0], r[1], '' + r[2]]; }), { cls: 'blue hidden', rc: ['', '', '', 'hidden'] }) +
      I(C('hide'), 30, 268, 'salary はビューに含まれない', { cls: 'badge green hidden' }) +
      I(C('vw'), 268, CY, '<div class="hd">VIEW eng_staff</div>' +
        '<div class="dsq-m-q">SELECT name, dept<br>FROM employees<br>WHERE dept = \'Eng\'</div>' +
        '<div class="field"><i>保存するもの</i><b>クエリだけ</b></div>', { w: 262, cls: 'card purple hidden' }) +
      I(C('mvs'), 268, 248, '<div class="hd">MATERIALIZED eng_mv</div>' +
        '<div class="field"><i>保存するもの</i><b id="' + C('mvst') + '">' + MVS[0] + '</b></div>', { w: 262, cls: 'card amber hidden' }) +
      tbl(C('r'), 574, CY, 'eng_staff', [['name', 76], ['dept', 70]],
        ENG1.map(function (r) { return [r[0], r[1]]; }), { cls: 'purple hidden', rc: hid(3) }) +
      tbl(C('m'), 574, 238, 'eng_mv', [['name', 76], ['dept', 70]],
        ENG1.map(function (r) { return [r[0], r[1]]; }), { cls: 'amber hidden', rc: hid(3) }) +
      moral(C('moral'), 398, 'ビュー = 保存したクエリ、常に最新 · マテリアライズドビュー = 保存した結果'),
    steps: [
      { line: [0, 1, 2, 3], say: '<b>ビュー</b>は名前を付けて保存したクエリです。作成しても<b>データはコピーされません</b>。', run: function (a) {
        a.show(C('e vw'));
      }, wait: 2400 },
      { line: 5, say: 'ビューを読むと、その時点の <code>employees</code> に対してクエリが実行されます。結果は ' + ENG0.map(function (r) { return r[0]; }).join(' と ') + '.', run: function (a) {
        a.show(C('r')); a.add(C('vw'), 'glow');
        EMP.slice(0, EMP_NEW).forEach(function (r, k) { a.add(C('e-r' + k), isEng(r) ? 'hit' : 'miss'); });
        ENG0.forEach(function (r, j) { a.send(C('e-r' + EMP.indexOf(r)), C('r-r' + j), r[0] + ' · ' + r[1], 'ok'); });
        a.later(750, function () { a.show(C('r-r0 r-r1')); a.rm(C('vw'), 'glow'); });
      }, wait: 2700 },
      { line: [1, 5], say: 'ビューにあるのは <code>name</code> と <code>dept</code> だけです。テーブルではなくビューを渡せば、給与は非公開のままです。', run: function (a) {
        a.add(salCells, 'dsq-m-off'); a.add(C('e-h0 e-h1'), 'hl'); a.show(C('hide'));
      }, wait: 2700 },
      { line: [7, 8, 9], say: '<b>マテリアライズドビュー</b>はクエリを 1 回実行して<b>結果を保存</b>します。コピーされるのは ' + ENG0.length + ' 行です。', run: function (a) {
        a.hide(C('hide')); a.rm(salCells, 'dsq-m-off'); a.rm(C('e-h0 e-h1'), 'hl');
        a.rm(C(empRows(EMP_NEW)), 'hit miss');
        a.show(C('mvs m')); a.text(C('mvst'), MVS[0]); tone(a, C('mvs m'), 'amber');
        ENG0.forEach(function (r, j) { a.send(C('e-r' + EMP.indexOf(r)), C('m-r' + j), r[0]); });
        a.later(750, function () { a.show(C('m-r0 m-r1')); });
      }, wait: 2700 },
      { line: [11, 12], say: 'Dev が Eng に加わります。変わるのは元のテーブルだけで、ほかには何も触れません。', run: function (a) {
        a.show(C('e-r3')); a.add(C('e-r3'), 'hit'); a.flash(C('e-r3'));
      }, wait: 2300 },
      { line: 14, say: 'ビューはクエリを<b>もう一度</b>実行するので、Dev がすぐに現れます。結果は ' + ENG1.length + ' 行です。', run: function (a) {
        a.rm(C('e-r3'), 'hit');
        a.send(C('e-r3'), C('r-r2'), 'Dev · Eng', 'ok'); a.add(C('r'), 'glow');
        a.later(750, function () { a.show(C('r-r2')); a.rm(C('r'), 'glow'); });
      }, wait: 2500 },
      { line: 15, say: '保存されたコピーはまだ 2 行です。読むのは速いものの、誰かがリフレッシュするまで<b>古い</b>ままです。', run: function (a) {
        a.set(C('mvst'), MVS[1]); tone(a, C('mvs m'), 'red'); a.flash(C('m'), 'shake');
      }, wait: 2600 },
      { line: 17, say: '<code>REFRESH</code> はクエリを再実行してコピーを置き換えます。これでどちらも ' + ENG1.length + ' 行です。', run: function (a) {
        a.send(C('e-r3'), C('m-r2'), 'Dev');
        a.later(750, function () { a.show(C('m-r2')); a.set(C('mvst'), MVS[2]); tone(a, C('mvs m'), 'green'); });
      }, wait: 2600 },
      { say: 'きれいで安全な名前を付けたいならビューを、クエリが遅くて少し古いデータでも構わないならマテリアライズドビューを使いましょう。', run: function (a) {
        a.show(C('moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. CASE & UNION ======================= */
  var D = pre('d-');
  var SC = [['Ana', 92], ['Ben', 67], ['Cai', 78]];
  var RULES = [[90, 'A'], [75, 'B']], ELSE_G = 'C';
  var gradeOf = function (s) { for (var i = 0; i < RULES.length; i++) if (s >= RULES[i][0]) return i; return RULES.length; };
  var SC_RUNG = SC.map(function (r) { return gradeOf(r[1]); });
  var SC_G = SC_RUNG.map(function (i) { return i < RULES.length ? RULES[i][1] : ELSE_G; });
  var SHOP_A = ['Ana', 'Ben'], SHOP_B = ['Ben', 'Cai'];
  var UALL = SHOP_A.concat(SHOP_B);
  var UNI = UALL.filter(function (n, i) { return UALL.indexOf(n) === i; });
  var DUP = UALL.map(function (n, i) { return UALL.indexOf(n) !== i; });
  if (SC_G.join('') !== 'ACB' || SC_RUNG.join() !== '0,2,1' || UALL.length !== 4 || UNI.length !== 3 || DUP.indexOf(true) !== 2) throw new Error('case-union: data');
  var DY = 90, RX = 420, RY = function (i) { return 70 + i * 66; };
  var rungTxt = function (i) {
    return i < RULES.length ? '<b>WHEN</b> score &gt;= ' + RULES[i][0] + ' <b>THEN</b> \'' + RULES[i][1] + '\'' : '<b>ELSE</b> \'' + ELSE_G + '\'';
  };
  var rungs = range(RULES.length + 1).map(function (i) { return 'rg' + i; });
  /* one CASE row step: mark failed rungs, the winning rung and the grade cell */
  var caseRow = function (a, k) {
    SC.forEach(function (r, j) { a.rm(D('s-r' + j), 'scan'); });
    a.rm(D(rungs), 'dsq-m-no dsq-m-win');
    a.add(D('s-r' + k), 'scan');
    var f = SC_RUNG[k];
    range(f).forEach(function (i) { a.add(D('rg' + i), 'dsq-m-no'); });
    a.add(D('rg' + f), 'dsq-m-win');
    a.show(D('ptr tv'));
    a.move(D('ptr'), RX - 26, RY(f) + 14);
    a.move(D('tv'), RX + 262, RY(f) + 13);
    a.text(D('tv'), f < RULES.length ? SC[k][1] + ' &gt;= ' + RULES[f][0] + ' ✓' : 'ELSE ✓');
    a.later(400, function () { a.set(D('s-r' + k + '-c2'), SC_G[k]); a.add(D('s-r' + k + '-c2'), 'ok'); });
  };

  S.push({
    level: 'mid', id: 'case-union', title: 'CASE と UNION', pillar: 'クエリ', file: 'shape.sql',
    tag: '<b>CASE</b> は行ごとに値を選び、最初に一致したものが勝ちます。<b>UNION</b> は 2 つの結果を 1 つに積み重ねます。',
    code: [
      'SELECT name, score,',
      '  CASE',
      "    WHEN score >= 90 THEN 'A'",
      "    WHEN score >= 75 THEN 'B'",
      "    ELSE 'C'",
      '  END AS grade',
      'FROM scores;',
      '',
      '-- stack results with matching columns',
      'SELECT name FROM shop_a',
      'UNION ALL',
      'SELECT name FROM shop_b;  -- 4 rows',
      '',
      'SELECT name FROM shop_a',
      'UNION',
      'SELECT name FROM shop_b;  -- 3 rows'
    ].join('\n'),
    html: svg() +
      tbl(D('s'), 40, DY, 'scores', [['name', 70], ['score', 70], ['grade', 70]],
        SC.map(function (r) { return [r[0], '' + r[1], '']; }), { cls: 'blue hidden' }) +
      range(RULES.length + 1).map(function (i) {
        return I(D('rg' + i), RX, RY(i), rungTxt(i), { w: 250, h: 50, cls: 'dsq-m-rung purple hidden' });
      }).join('') +
      I(D('ptr'), RX - 26, RY(0) + 14, '▶', { cls: 'scanner hidden' }) +
      I(D('tv'), RX + 262, RY(0) + 13, '', { cls: 'badge green hidden' }) +
      I(D('ord'), 40, 300, '順序が大事です。75 の条件が先にあると、Ana の 92 は B になってしまいます。', { w: 720, cls: 'dsq-m-note amber hidden' }) +
      tbl(D('a'), 40, 80, 'shop_a', [['name', 100]], SHOP_A.map(function (n) { return [n]; }), { cls: 'blue hidden' }) +
      tbl(D('b'), 40, 236, 'shop_b', [['name', 100]], SHOP_B.map(function (n) { return [n]; }), { cls: 'purple hidden' }) +
      tbl(D('ua'), 300, 80, 'UNION ALL', [['name', 120]], UALL.map(function (n) { return [n]; }),
        { cls: 'amber hidden', rc: UALL.map(function (n, i) { return 'hidden tint ' + (i < SHOP_A.length ? 'blue' : 'purple'); }) }) +
      tbl(D('u'), 560, 80, 'UNION', [['name', 120]], UNI.map(function (n) { return [n]; }), { cls: 'green hidden', rc: hid(UNI.length) }) +
      I(D('rule'), 300, 276, 'どちらのクエリも、同じ数の列を、同じ順序で、互換性のある型で返す必要があります。 ' +
        '列名は最初のクエリから取られます。', { w: 460, cls: 'dsq-m-note purple hidden' }) +
      moral(D('moral'), 392, 'CASE：最初に真になった分岐が勝つ · UNION ALL は積み重ねる · UNION は重複も取り除く'),
    steps: [
      { line: [0, 6], say: '各点数に評価の文字が必要です。<code>CASE</code> はすべての行に計算列を追加します。', run: function (a) {
        a.show(D('s')); a.add(D('s-h2'), 'hl');
      }, wait: 2200 },
      { line: [1, 2, 3, 4, 5], say: '<code>CASE</code> は <code>WHEN</code> の分岐を<b>上から順に</b>調べます。最初に TRUE になったものが勝ち、残りは <code>ELSE</code> が受け止めます。', run: function (a) {
        a.show(D(rungs));
      }, wait: 2700 },
      { line: 2, say: SC[0][0] + ', ' + SC[0][1] + '：最初の条件が TRUE なので、評価は <b>' + SC_G[0] + '</b> です。ほかの分岐はスキップされます。', run: function (a) {
        caseRow(a, 0);
      }, wait: 2600 },
      { line: [2, 3, 4], say: SC[1][0] + ', ' + SC[1][1] + '：どちらの条件も FALSE なので、評価は <code>ELSE</code> の <b>' + SC_G[1] + '</b>。', run: function (a) {
        caseRow(a, 1);
      }, wait: 2600 },
      { line: [2, 3], say: SC[2][0] + ', ' + SC[2][1] + '：最初の条件は FALSE、2 番目が TRUE → <b>' + SC_G[2] + '</b> です。判定はそこで止まります。', run: function (a) {
        caseRow(a, 2); a.show(D('ord'));
      }, wait: 2900 },
      { line: [9, 10, 11], say: '<code>UNION ALL</code> で両方のクエリの行を積み重ねると ' + SHOP_A.length + ' + ' + SHOP_B.length + ' = ' + UALL.length + ' 行。重複もすべて含みます。', run: function (a) {
        a.hide(D(['s', 'ptr', 'tv', 'ord'].concat(rungs))); a.rm(D(rungs), 'dsq-m-no dsq-m-win');
        a.show(D('a b ua'));
        UALL.forEach(function (n, i) {
          var src = i < SHOP_A.length ? 'a-r' + i : 'b-r' + (i - SHOP_A.length);
          a.send(D(src), D('ua-r' + i), n);
        });
        a.later(750, function () { a.show(D(range(UALL.length).map(function (i) { return 'ua-r' + i; }))); });
      }, wait: 2800 },
      { line: [13, 14, 15], say: '<code>UNION</code> は重複行も取り除きます。Ben は 1 回だけになるので ' + UNI.length + ' 行です。重複の除去にはソートかハッシュのコストがかかります。', run: function (a) {
        a.show(D('u'));
        UALL.forEach(function (n, i) {
          if (DUP[i]) a.add(D('ua-r' + i), 'miss');
          else a.send(D('ua-r' + i), D('u-r' + UNI.indexOf(n)), n, 'ok');
        });
        a.later(750, function () { a.show(D(range(UNI.length).map(function (i) { return 'u-r' + i; }))); });
      }, wait: 2900 },
      { line: [8, 9, 11], say: '列はそろっている必要があります。重複があり得ない、または重複が欲しいときは <code>UNION ALL</code> を使いましょう。余計な処理を省けます。', run: function (a) {
        a.show(D('rule'));
      }, wait: 2900 },
      { say: 'CASE は行の中の値を形作り、UNION は行の集合を形作ります。', run: function (a) {
        a.show(D('moral'));
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'subqueries-ctes': {
      facts: [
        ['スカラーサブクエリ', '1 行 1 列を返すので、単一の値を置ける場所ならどこでも使える'],
        ['IN / EXISTS', '<code>WHERE id IN (SELECT …)</code> は含まれるかを判定し、<code>EXISTS</code> は最初に一致した時点で止まる'],
        ['相関サブクエリ', '外側の行を参照する（<code>WHERE o.cust = c.cust</code>）ため、原理的には外側の行ごとに 1 回実行される'],
        ['CTE のスコープ', '<code>WITH</code> の名前は、それを定義した 1 つの文の中でだけ存在する']
      ],
      pitfalls: [
        '2 行を返すスカラーサブクエリは、書いたときではなく実行時にエラーになります。',
        '<code>NOT IN (subquery)</code> は、サブクエリが NULL を返すと 1 行も返しません。<code>NOT EXISTS</code> を使いましょう。',
        'CTE を 1 回実行して保存するデータベースもあれば、インライン展開するものもあります。どちらかを前提にする前に実行計画を確認しましょう。',
        '深く入れ子になったサブクエリはレビューしにくいものです。各階層を名前付きの CTE にしましょう。'
      ],
      uses: [
        '各行を合計や平均と比べる（「平均を超える注文」）。',
        '長いレポート用クエリを、読みやすい名前付きステップに分ける。',
        '組織図やフォルダーパスのような木構造に <code>WITH RECURSIVE</code> を使う。'
      ],
      interview: [
        { q: 'サブクエリと CTE、速いのはどちら？', a: 'たいていはどちらも同じです。多くのプランナーは両者を同じように扱います。読みやすい方を選び、頻繁に実行されるクエリは実行計画を確認しましょう。' },
        { q: '相関サブクエリとは何ですか？', a: '外側のクエリの列を使うサブクエリで、その値は現在の外側の行によって変わります。多くの場合 JOIN やウィンドウ関数に書き換えられます。' },
        { q: 'サブクエリではなく CTE を使わなければならないのはどんなときですか？', a: '再帰（<code>WITH RECURSIVE</code>）のときと、同じ派生結果を 1 つの文の中で 2 回以上参照するときです。' }
      ]
    },
    'null-handling': {
      facts: [
        ['3 値論理', '条件は TRUE、FALSE、UNKNOWN のいずれかで、<code>WHERE</code> と <code>ON</code> は TRUE だけを残す'],
        ['集計関数', '<code>COUNT(col)</code>、<code>SUM</code>、<code>AVG</code>、<code>MIN</code>、<code>MAX</code> は NULL を無視し、<code>COUNT(*)</code> は行を数える'],
        ['COALESCE', 'NULL でない最初の引数を返す。<code>NULLIF(a, b)</code> はその逆で、a = b のとき NULL を返す'],
        ['NULL 安全な等価比較', '<code>IS NOT DISTINCT FROM</code> は 2 つの NULL を等しいとみなす']
      ],
      pitfalls: [
        '<code>WHERE x &lt;&gt; 5</code> は x が NULL の行も落とします。',
        'NULL だけに対する <code>SUM</code> は 0 ではなく NULL を返します。<code>COALESCE(SUM(x), 0)</code> で囲みましょう。',
        '<code>LEFT JOIN</code> の後に <code>WHERE right.col = …</code> を続けると NULL の行が消え、内部結合になってしまいます。',
        '「不明」を 0 や空文字列で表すと、欠けている値と実際の値の違いが見えなくなります。'
      ],
      uses: [
        'ミドルネーム、終了日、割引のような任意項目。',
        '「未入力」をゼロとは別に集計する。',
        '<code>COALESCE</code> による出力のデフォルト値。'
      ],
      interview: [
        { q: '<code>NULL = NULL</code> が TRUE を返さないのはなぜですか？', a: '不明な 2 つの値は等しいかもしれないし、等しくないかもしれないので、結果は UNKNOWN になります。NULL かどうかは <code>IS NULL</code> で判定します。' },
        { q: '<code>COUNT(*)</code> と <code>COUNT(col)</code> の違いは？', a: '<code>COUNT(*)</code> はすべての行を数え、<code>COUNT(col)</code> は col が NULL でない行を数えます。' },
        { q: 'NULL を最後に並べるには？', a: '多くのデータベースは <code>ORDER BY col NULLS LAST</code> をサポートしています。そうでなければ、まず <code>col IS NULL</code> で並べ替えます。' }
      ]
    },
    'views': {
      facts: [
        ['ビュー', '保存されたクエリ。行は持たず、毎回元のテーブルに対して実行される'],
        ['マテリアライズドビュー', '保存された結果。読むのは速く、必要に応じて、または定期的にリフレッシュされる'],
        ['アクセス制御', 'ビューにだけ権限を与え、ユーザーには選んだ列と行だけを見せる'],
        ['更新可能なビュー', '単純な単一テーブルのビューは INSERT/UPDATE を受け付けることが多いが、結合や集計を含むものはたいてい受け付けない']
      ],
      pitfalls: [
        'ビューの上のビューの上のビューは遅いクエリを隠します。最終的な実行計画を読みましょう。',
        'ビューの中の <code>SELECT *</code> は、ビュー作成時の列リストに固定されることがあります。',
        'マテリアライズドビューは古いデータを返すことがあります。最後にリフレッシュした時刻をユーザーに示しましょう。',
        '大きなマテリアライズドビューのリフレッシュは、データベースが同時リフレッシュに対応していない限り、ビューをロックすることがあります。'
      ],
      uses: [
        '多くのレポートが使う複雑な結合に、安定した名前を付ける。',
        '給与や個人情報の列をアナリストから隠す。',
        'ダッシュボードの裏側にある、マテリアライズした日次サマリー。'
      ],
      interview: [
        { q: 'ビューとテーブルの違いは？', a: 'テーブルは行を保存します。ビューはクエリを保存し、読むたびにその下にあるテーブルに対してそのクエリを実行します。' },
        { q: 'マテリアライズドビューはどんなときに使いますか？', a: 'クエリが重く、頻繁に読まれ、多少古くても許容できるときです。たとえば夜間の売上サマリーです。' },
        { q: 'ビューを使うとクエリは速くなりますか？', a: '普通のビューでは速くなりません。ビューは外側のクエリに展開されるだけです。処理を減らせるのはマテリアライズドビュー（または元のテーブルのインデックス）だけです。' }
      ]
    },
    'case-union': {
      facts: [
        ['検索 CASE 式', '<code>CASE WHEN cond THEN … END</code>。分岐は順番に評価される'],
        ['一致なし', '<code>ELSE</code> がないと、どれにも一致しない行は NULL になる'],
        ['UNION ALL', '結果を連結する。すべての行を残す'],
        ['UNION', '連結してから重複行を取り除く（<code>DISTINCT</code> と同様）']
      ],
      pitfalls: [
        '重なり合う <code>WHEN</code> 条件の順序を誤ると、エラーなしで間違ったラベルが付きます。',
        '<code>ELSE</code> を忘れると NULL が残り、後で合計や結合を壊します。',
        '習慣で <code>UNION</code> を使うと、大きなデータでソートやハッシュの処理が増えます。',
        '<code>ORDER BY</code> は UNION 全体に適用されるので、最後に 1 回だけ書きます。'
      ],
      uses: [
        '値を区分に分ける：成績、価格帯、年齢層。',
        '条件付きカウント：<code>SUM(CASE WHEN status = \'late\' THEN 1 ELSE 0 END)</code>。',
        '今年のテーブルと昨年のアーカイブのような、似たテーブルを組み合わせる。'
      ],
      interview: [
        { q: 'UNION と UNION ALL の違いは？', a: 'UNION は重複を取り除くので余分な処理が発生します。UNION ALL はすべての行を残すので軽く済みます。' },
        { q: 'UNION と JOIN の違いは？', a: 'UNION は行を追加し（結果を縦に積み重ねる）、JOIN は列を追加します（行を横に並べて対応させる）。' },
        { q: 'CASE は ORDER BY や GROUP BY の中で使えますか？', a: 'はい。CASE は式なので、値を置ける場所ならどこにでも書けます。たとえば「緊急」の行を先頭に並べるのに使えます。' }
      ]
    }
  });
})();
