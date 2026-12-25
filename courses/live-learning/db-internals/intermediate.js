/* Database Internals track: Intermediate lessons (level 'mid'): page splits, the query planner, composite and covering indexes, MVCC.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Uses the shared helpers window.DBI from core.js. Every class and id starts with dbi- (CSS: core.css, intermediate.css).
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var H = window.DBI, svg = LL.svg;
  var tone = H.tone, comma = H.comma, range = H.range;
  var keys = function (list, hit) { return list.map(function (k) { return '<i' + (hit && hit.indexOf(k) >= 0 ? ' class="dbi-hit"' : '') + '>' + k + '</i>'; }).join(''); };
  var S = [];

  /* ======================= 5. B-tree inserts and page splits ======================= */
  var BS_CAP = 4, BS_START = [10, 20, 30, 40], BS_INS = [25, 50, 60];
  /* replay the inserts and keep a snapshot after each one */
  var BS_SNAP = (function () {
    var leaves = [BS_START.slice()], root = [], out = [];
    BS_INS.forEach(function (k) {
      var i = 0; while (i < root.length && k >= root[i]) i++;
      var leaf = leaves[i]; leaf.push(k); leaf.sort(function (a, b) { return a - b; });
      var over = leaf.slice();
      if (leaf.length > BS_CAP) {
        var mid = Math.floor(leaf.length / 2), right = leaf.splice(mid);
        leaves.splice(i + 1, 0, right); root.push(right[0]); root.sort(function (a, b) { return a - b; });
      }
      out.push({ leaves: leaves.map(function (l) { return l.slice(); }), root: root.slice(), at: i, over: over });
    });
    return out;
  })();
  var BS_END = BS_SNAP[2];
  var BS_FILL = BS_END.leaves.map(function (l) { return l.length / BS_CAP; });
  var BS_AVG = Math.round(100 * BS_FILL.reduce(function (s, f) { return s + f; }, 0) / BS_FILL.length);
  if (BS_END.root.join() !== '25,40' || BS_END.leaves.map(function (l) { return l.join('-'); }).join() !== '10-20,25-30,40-50-60' ||
    BS_SNAP[0].root.join() !== '25' || BS_SNAP[1].leaves[1].join() !== '25,30,40,50' || BS_AVG !== 58) throw new Error('btree-split: data');
  var bs = H.reg();
  var BS_X1 = [312], BS_X2 = [160, 464], BS_X3 = [56, 312, 568], BS_W = 176, BS_RX = 344;
  var bsLeaves = ['dbi-bs-l0', 'dbi-bs-l1', 'dbi-bs-l2'];
  var bsWire = function (id, lx) { return bs.W(id, 'M ' + (BS_RX + 56) + ' 116 L ' + (lx + BS_W / 2) + ' 196', { marker: 'none' }); };
  /* st: leaves (arrays), xs, root (array or null), wires (ids), hot leaf index, red leaf index, chip text */
  var bsPaint = function (a, st, extra) {
    var on = ['dbi-bs-lbl', 'dbi-bs-n'];
    st.leaves.forEach(function (l, i) { on.push(bsLeaves[i]); a.text(bsLeaves[i], keys(l, st.hit)); a.move(bsLeaves[i], st.xs[i], 196); });
    if (st.root) { on.push('dbi-bs-root'); a.text('dbi-bs-root', keys(st.root, st.rootHit) + '<small class="dbi-lbl">&nbsp;root</small>'); }
    if (st.chip) { on.push('dbi-bs-k'); a.text('dbi-bs-kt', st.chip); }
    bs.paint(a, on.concat(st.wires || [], extra || []));
    tone(a, bsLeaves.concat('dbi-bs-root'), 'gray'); a.rm(bsLeaves.concat('dbi-bs-root'), 'glow');
    tone(a, 'dbi-bs-k', st.chipTone || 'blue');
    if (st.hot != null) { tone(a, bsLeaves[st.hot], 'green'); a.add(bsLeaves[st.hot], 'glow'); }
    if (st.red != null) { tone(a, bsLeaves[st.red], 'red'); a.add(bsLeaves[st.red], 'glow'); }
    if (st.newL != null) { tone(a, bsLeaves[st.newL], 'purple'); }
    if (st.rootTone) tone(a, 'dbi-bs-root', st.rootTone);
  };
  var W2 = ['dbi-bs-a0', 'dbi-bs-a1'], W3 = ['dbi-bs-b0', 'dbi-bs-b1', 'dbi-bs-b2'];
  var bsFill = function (a) {
    BS_FILL.forEach(function (f, i) { a.css('dbi-bs-f' + i + 'b', 'width', Math.round(100 * f) + '%'); a.text('dbi-bs-f' + i + 'v', Math.round(100 * f) + '%'); });
  };

  S.push({
    level: 'mid', id: 'btree-split', title: 'Inserts and Page Splits', pillar: 'Indexes', file: 'btree_split.py',
    tag: 'When a key must go into a <b>full</b> leaf page, the page <b>splits</b> in two and a separator key moves up. That is how a B-tree grows and stays balanced.',
    code: [
      'import bisect',
      'CAP = 4                   # keys per leaf',
      'leaves, root = [[10, 20, 30, 40]], []',
      'def insert(k):',
      '    i = bisect.bisect_right(root, k)',
      '    leaf = leaves[i]',
      '    bisect.insort(leaf, k)',
      '    if len(leaf) > CAP:       # overflow',
      '        mid = len(leaf) // 2',
      '        right = leaf[mid:]',
      '        del leaf[mid:]',
      '        leaves.insert(i + 1, right)',
      '        bisect.insort(root, right[0])',
      'for k in (25, 50, 60):',
      '    insert(k)',
      'print(root)    # [25, 40]',
      'print(leaves)  # [10,20] [25,30] [40,50,60]'
    ].join('\n'),
    html: svg(bsWire('dbi-bs-a0', BS_X2[0]) + bsWire('dbi-bs-a1', BS_X2[1]) + bsWire('dbi-bs-b0', BS_X3[0]) + bsWire('dbi-bs-b1', BS_X3[1]) + bsWire('dbi-bs-b2', BS_X3[2])) +
      bs.I('dbi-bs-lbl', 20, 12, 'one leaf page holds <b>4 keys</b> here · real pages hold hundreds', { cls: 'dbi-lbl' }) +
      bs.I('dbi-bs-root', BS_RX, 80, '', { w: 112, cls: 'dbi-node gray' }) +
      bs.I('dbi-bs-k', 560, 76, '<span id="dbi-bs-kt"></span>', { cls: 'dbi-badge blue', style: 'font-size:14px;padding:7px 12px' }) +
      bsLeaves.map(function (id) { return bs.I(id, BS_X1[0], 196, '', { w: BS_W, cls: 'dbi-node gray' }); }).join('') +
      range(3).map(function (i) {
        return bs.I('dbi-bs-f' + i, BS_X3[i], 244, '<div class="dbi-bar green"><i id="dbi-bs-f' + i + 'b"></i></div><small class="dbi-lbl" id="dbi-bs-f' + i + 'v">0%</small>', { w: BS_W });
      }).join('') +
      bs.I('dbi-bs-seq', 20, 290, '<div class="hd">ever-increasing keys</div><div>Order numbers 1, 2, 3 … always land in the <b>rightmost</b> leaf: one hot page, stays in memory.</div>', { w: 370, cls: 'card green' }) +
      bs.I('dbi-bs-rnd', 410, 290, '<div class="hd">random keys (UUID v4)</div><div>Each insert lands in a <b>random</b> leaf: more pages in memory, splits everywhere.</div>', { w: 370, cls: 'card amber' }) +
      bs.note('dbi-bs-n', 20, 296, 760) +
      bs.moral('dbi-bs-moral', 400, 'B-trees grow at the top: splits keep every leaf at the same depth'),
    steps: [
      { line: [1, 2], say: 'Our leaf page holds 4 keys, and it is <b>full</b>: 10, 20, 30, 40. While the tree has a single page, that page is both root and leaf.', run: function (a) {
        bsPaint(a, { leaves: [BS_START], xs: BS_X1 });
        H.say(a, 'dbi-bs-n', 'blue', 'Real leaf pages hold a few hundred keys; 4 keeps the picture small.');
      }, wait: 3400 },
      { line: [3, 4, 5, 6], say: 'Insert 25. It belongs between 20 and 30, but there is <b>no room</b> left in the page.', run: function (a) {
        bsPaint(a, { leaves: [BS_SNAP[0].over], xs: BS_X1, red: 0, hit: [25], chip: 'insert 25', chipTone: 'red' });
        H.say(a, 'dbi-bs-n', 'red', 'Five keys in a page made for four: the page <b>overflows</b>.');
      }, wait: 3200 },
      { line: [7, 8, 9, 10, 11], say: 'The page <b>splits</b>: a new page is allocated, and the upper half of the keys moves there. Left keeps 10, 20; right gets 25, 30, 40.', run: function (a) {
        bsPaint(a, { leaves: BS_SNAP[0].leaves, xs: BS_X2, newL: 1, hit: [25], chip: 'split', chipTone: 'purple' });
        H.say(a, 'dbi-bs-n', 'purple', 'Both pages are now about half full, with room for new keys.');
      }, wait: 3600 },
      { line: 12, say: 'The first key of the new page, <b>25</b>, is copied up as a separator. There was no parent, so a <b>new root</b> is created: the tree is one level taller.', run: function (a) {
        bsPaint(a, { leaves: BS_SNAP[0].leaves, xs: BS_X2, root: BS_SNAP[0].root, rootTone: 'green', wires: W2, rootHit: [25] });
        H.say(a, 'dbi-bs-n', 'green', 'Root says: keys below 25 go left, 25 and above go right.');
      }, wait: 3600 },
      { line: [13, 14], say: 'Insert 50. The root sends it right (50 ≥ 25). The right leaf has room, so 50 just slides in.', run: function (a) {
        bsPaint(a, { leaves: BS_SNAP[1].leaves, xs: BS_X2, root: BS_SNAP[1].root, wires: W2, hot: 1, hit: [50], chip: 'insert 50', chipTone: 'green' });
        H.say(a, 'dbi-bs-n', 'green', 'Most inserts are like this one: find the leaf, add the key, done.');
      }, wait: 3200 },
      { line: [7, 8, 9, 10, 11], say: 'Insert 60. The right leaf is full again: 25, 30, 40, 50, 60 overflows and splits into 25, 30 and 40, 50, 60.', run: function (a) {
        bsPaint(a, { leaves: BS_END.leaves, xs: BS_X3, root: BS_SNAP[1].root, wires: [W3[0]], newL: 2, red: 1, hit: [60], chip: 'insert 60', chipTone: 'red' });
        H.say(a, 'dbi-bs-n', 'red', 'The split happens at the leaf level. Now the parent must learn about the new page.');
      }, wait: 3600 },
      { line: [12, 15, 16], say: 'Separator <b>40</b> goes into the root, which now holds 25 and 40 and points to three leaves. All leaves are still at the <b>same depth</b>.', run: function (a) {
        bsPaint(a, { leaves: BS_END.leaves, xs: BS_X3, root: BS_END.root, rootTone: 'green', wires: W3, rootHit: [40] });
        H.say(a, 'dbi-bs-n', 'green', 'If the root itself overflows, it splits too and a new root appears above. B-trees grow <b>upward</b>, never lopsided.');
      }, wait: 3800 },
      { line: 16, say: 'After splits, pages are partly empty. Here the leaves are 50%, 50% and 75% full, ' + BS_AVG + '% on average.', run: function (a) {
        bsPaint(a, { leaves: BS_END.leaves, xs: BS_X3, root: BS_END.root, wires: W3 }, ['dbi-bs-f0', 'dbi-bs-f1', 'dbi-bs-f2']);
        bsFill(a);
        H.say(a, 'dbi-bs-n', 'amber', 'With random inserts, B-tree pages end up about <b>69%</b> full on average. Free room means fewer splits, but more pages to read.');
      }, wait: 3800 },
      { line: [4, 13], say: 'The <b>key choice</b> matters. Ever-increasing keys always hit the rightmost leaf. Random keys, like UUID v4, touch any leaf, so more of the index must stay in memory.', run: function (a) {
        bsPaint(a, { leaves: BS_END.leaves, xs: BS_X3, root: BS_END.root, wires: W3, hot: 2 }, ['dbi-bs-seq', 'dbi-bs-rnd']);
        a.hide('dbi-bs-n');
      }, wait: 4000 },
      { line: 15, say: 'This is why many teams prefer time-ordered ids (such as UUID v7) over fully random ones for big tables.', run: function (a) {
        bsPaint(a, { leaves: BS_END.leaves, xs: BS_X3, root: BS_END.root, wires: W3 }, ['dbi-bs-seq', 'dbi-bs-rnd', 'dbi-bs-moral']);
        a.hide('dbi-bs-n');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. The query planner ======================= */
  var QP_PAGES = 12821, QP_ROWS = 1000000, QP_SEQ = 1.0, QP_RND = 4.0, QP_CPU = 0.01, QP_LV = 3, QP_NDIST = 25000;
  var qpSeq = QP_PAGES * QP_SEQ + QP_ROWS * QP_CPU;
  var qpIdx = function (rows) { return (QP_LV + rows) * QP_RND; };
  var QP_A = QP_ROWS / QP_NDIST, QP_B = Math.round(QP_ROWS * 0.6), QP_REAL = 300000;
  var QP_EVEN = Math.floor(qpSeq / QP_RND - QP_LV);
  var QP_RATIO = Math.round(10 * qpIdx(QP_REAL) / qpSeq) / 10;
  if (qpSeq !== 22821 || QP_A !== 40 || qpIdx(QP_A) !== 172 || qpIdx(QP_B) !== 2400012 || QP_EVEN !== 5702 || qpIdx(QP_REAL) !== 1200012 || QP_RATIO !== 52.6) throw new Error('query-planner: data');
  var qpX = function (rows) { return Math.round(40 + Math.log(rows) / Math.LN10 / 6 * 700); };
  var qpBar = function (cost) { return Math.max(3, Math.round(100 * Math.log(cost) / Math.log(3000000))) + '%'; };
  var qp = H.reg();
  var QP_QA = 'WHERE customer_id = 4217', QP_QB = 'WHERE status = \'shipped\'';
  var qpPlan = function (id, y, title) {
    return qp.I(id, 420, y, '<div class="hd">' + title + '</div><div class="dbi-lbl dbi-nt" id="' + id + 'f">–</div>' +
      '<div class="dbi-bar"><i id="' + id + 'b"></i></div><div class="dbi-kv"><i>cost</i><b id="' + id + 'v">?</b></div>', { w: 360, cls: 'card gray' });
  };
  /* st: q ('a'|'b'), seq (bool), idx (rows or null), win ('seq'|'idx'|null) */
  var qpPaint = function (a, st, extra) {
    qp.paint(a, ['dbi-qp-q', 'dbi-qp-seq', 'dbi-qp-idx', 'dbi-qp-n'].concat(st.stats === false ? [] : ['dbi-qp-st'], extra || []));
    a.text('dbi-qp-qw', st.q === 'b' ? QP_QB : QP_QA);
    a.text('dbi-qp-seqf', st.seq ? '12,821 pages × 1.0 + 1,000,000 rows × 0.01' : 'read every page in order');
    a.text('dbi-qp-seqv', st.seq ? comma(qpSeq) : '?');
    a.css('dbi-qp-seqb', 'width', st.seq ? qpBar(qpSeq) : '0%');
    a.text('dbi-qp-idxf', st.idx ? '(3 levels + ' + comma(st.idx) + ' rows) × 4.0' : 'walk the index, then fetch each row');
    a.text('dbi-qp-idxv', st.idx ? comma(qpIdx(st.idx)) : '?');
    a.css('dbi-qp-idxb', 'width', st.idx ? qpBar(qpIdx(st.idx)) : '0%');
    tone(a, 'dbi-qp-seq dbi-qp-idx', 'gray'); a.rm('dbi-qp-seq dbi-qp-idx', 'glow');
    if (st.win === 'seq') { tone(a, 'dbi-qp-seq', 'green'); a.add('dbi-qp-seq', 'glow'); tone(a, 'dbi-qp-idx', 'red'); }
    if (st.win === 'idx') { tone(a, 'dbi-qp-idx', 'green'); a.add('dbi-qp-idx', 'glow'); tone(a, 'dbi-qp-seq', 'red'); }
    if (st.win === 'bad') { tone(a, 'dbi-qp-idx', 'red'); a.add('dbi-qp-idx', 'glow'); }
  };
  var QP_ZONE = ['dbi-qp-axis', 'dbi-qp-zi', 'dbi-qp-zs', 'dbi-qp-even', 'dbi-qp-ma', 'dbi-qp-mb'];

  S.push({
    level: 'mid', id: 'query-planner', title: 'How the Planner Picks a Plan', pillar: 'Queries', file: 'planner.py',
    tag: 'The same SQL can run as a <b>full scan</b> or through an <b>index</b>. The planner estimates rows from <b>statistics</b>, prices each plan, and picks the cheapest.',
    code: [
      'PAGES, ROWS = 12_821, 1_000_000',
      'SEQ, RANDOM, CPU = 1.0, 4.0, 0.01',
      'LEVELS = 3',
      'def seq_cost():',
      '    return PAGES * SEQ + ROWS * CPU',
      'def index_cost(rows):  # 1 heap page/row',
      '    return (LEVELS + rows) * RANDOM',
      'def plan(rows):',
      '    s, i = seq_cost(), index_cost(rows)',
      '    return "Index" if i < s else "Seq", s, i',
      'print(plan(ROWS // 25_000))  # Index, 172',
      'print(plan(600_000))         # Seq, 22821',
      'even = seq_cost() / RANDOM - LEVELS',
      'print(int(even))             # 5702 rows',
      'est, real = 40, 300_000      # stale stats',
      'ratio = index_cost(real) / seq_cost()',
      'print(round(ratio, 1))       # 52.6x slower'
    ].join('\n'),
    html: svg() +
      qp.I('dbi-qp-q', 20, 12, '<div class="hd">SELECT * FROM orders</div><div class="dbi-lbl" id="dbi-qp-qw" style="font-size:13px;text-transform:none">–</div>', { w: 380, cls: 'card blue' }) +
      qp.I('dbi-qp-st', 20, 86, '<div class="hd">statistics on orders</div>' +
        '<div class="dbi-kv"><i>rows · pages</i><b>1,000,000 · 12,821</b></div>' +
        '<div class="dbi-kv"><i>distinct customer_id</i><b>25,000</b></div>' +
        '<div class="dbi-kv"><i>status = \'shipped\'</i><b>60% of rows</b></div>', { w: 380, cls: 'card purple' }) +
      qp.I('dbi-qp-ex', 20, 86, '<div class="hd">EXPLAIN ANALYZE</div>' +
        '<div class="dbi-kv"><i>Index Scan · estimated rows</i><b>40</b></div>' +
        '<div class="dbi-kv"><i>actual rows</i><b>300,000</b></div>' +
        '<div class="dbi-kv"><i>fix</i><b>ANALYZE orders;</b></div>', { w: 380, cls: 'card red' }) +
      qpPlan('dbi-qp-seq', 12, 'Seq Scan') + qpPlan('dbi-qp-idx', 124, 'Index Scan') +
      qp.I('dbi-qp-axis', 40, 290, '', { w: 700, h: 2, style: 'background:var(--line-strong)' }) +
      qp.I('dbi-qp-zi', 40, 252, 'index wins', { w: qpX(QP_EVEN) - 40, h: 34, cls: 'dbi-cell green' }) +
      qp.I('dbi-qp-zs', qpX(QP_EVEN), 252, 'seq scan wins', { w: 740 - qpX(QP_EVEN), h: 34, cls: 'dbi-cell red' }) +
      qp.I('dbi-qp-even', qpX(QP_EVEN) - 60, 298, '<span class="dbi-badge amber">' + comma(QP_EVEN) + ' rows ≈ 0.57%</span>', { w: 120, style: 'text-align:center' }) +
      qp.I('dbi-qp-ma', qpX(QP_A) - 30, 298, '<span class="dbi-badge blue">40 rows</span>', { w: 60, style: 'text-align:center' }) +
      qp.I('dbi-qp-mb', qpX(QP_B) - 70, 298, '<span class="dbi-badge blue">600,000 rows</span>', { w: 100, style: 'text-align:center' }) +
      qp.note('dbi-qp-n', 20, 334, 760) +
      qp.moral('dbi-qp-moral', 400, 'The planner is only as good as its row estimates: keep statistics fresh'),
    steps: [
      { line: [7, 8, 9], say: 'One query, several possible <b>plans</b>. The planner does not try them; it <b>estimates the cost</b> of each and runs the cheapest.', run: function (a) {
        qpPaint(a, { q: 'a', stats: false });
        H.say(a, 'dbi-qp-n', 'blue', 'Costs are in abstract units. What matters is which plan is smaller.');
      }, wait: 3400 },
      { line: [0, 10], say: 'First it needs a <b>row estimate</b>. Statistics say 25,000 distinct customers, so one customer has about 1,000,000 ÷ 25,000 = <b>40 rows</b>.', run: function (a) {
        qpPaint(a, { q: 'a' });
        H.say(a, 'dbi-qp-n', 'purple', 'The statistics are collected by ANALYZE (often run automatically) from a sample of the table.');
      }, wait: 3600 },
      { line: [1, 3, 4], say: 'A <b>Seq Scan</b> reads all 12,821 pages in order (cost 1.0 each) and checks 1,000,000 rows (0.01 each): <b>22,821</b>.', run: function (a) {
        qpPaint(a, { q: 'a', seq: true });
        H.say(a, 'dbi-qp-n', 'blue', 'PostgreSQL’s default costs: sequential page 1.0, random page 4.0, row check 0.01. Our model keeps only these three.');
      }, wait: 3600 },
      { line: [5, 6, 8, 9, 10], say: 'An <b>Index Scan</b> walks 3 levels and then fetches each of the 40 rows from a random page (4.0 each): <b>172</b>. The index wins easily.', run: function (a) {
        qpPaint(a, { q: 'a', seq: true, idx: QP_A, win: 'idx' });
        H.say(a, 'dbi-qp-n', 'green', '172 against 22,821: the planner picks the <b>Index Scan</b>. (The bars use a log scale.)');
      }, wait: 3600 },
      { line: 11, say: 'Now <b>status = \'shipped\'</b>. The statistics list it as a most common value with <b>60%</b> of rows: 600,000 rows.', run: function (a) {
        qpPaint(a, { q: 'b', seq: true });
        H.say(a, 'dbi-qp-n', 'purple', 'For frequent values the statistics keep exact shares; for the rest they use a histogram.');
      }, wait: 3400 },
      { line: [9, 11], say: 'Fetching 600,000 rows one random page at a time costs <b>2,400,012</b>, far more than reading the whole table. The planner picks the <b>Seq Scan</b>.', run: function (a) {
        qpPaint(a, { q: 'b', seq: true, idx: QP_B, win: 'seq' });
        H.say(a, 'dbi-qp-n', 'red', 'So an index on status would not help this query. Low-selectivity filters are cheaper as a scan.');
      }, wait: 3800 },
      { line: [12, 13], say: 'The <b>break-even</b> point is about <b>' + comma(QP_EVEN) + ' rows</b>, 0.57% of the table. Below it the index wins; above it, the scan.', run: function (a) {
        qpPaint(a, { q: 'b', seq: true, idx: QP_B, win: 'seq' }, QP_ZONE);
        H.say(a, 'dbi-qp-n', 'amber', 'Real planners also count caching, sorted heap order (correlation) and bitmap scans, so the real line moves, but the shape is the same.');
      }, wait: 3800 },
      { line: [14, 15, 16], say: 'Trouble: a bulk import gave customer 4217 <b>300,000</b> rows, but the statistics still say 40. The planner picks the index, which really costs <b>' + comma(qpIdx(QP_REAL)) + '</b>: ' + QP_RATIO + '× worse than a scan.', run: function (a) {
        qpPaint(a, { q: 'a', seq: true, idx: QP_REAL, win: 'bad' }, QP_ZONE);
        H.say(a, 'dbi-qp-n', 'red', 'A plan that was perfect last week is now terrible, and nobody changed the SQL.');
      }, wait: 4200 },
      { line: 14, say: '<b>EXPLAIN ANALYZE</b> shows it: estimated 40 rows, actual 300,000. A big gap between estimate and actual points to <b>stale statistics</b>. Run ANALYZE.', run: function (a) {
        qpPaint(a, { q: 'a', seq: true, idx: QP_REAL, win: 'bad', stats: false }, ['dbi-qp-ex'].concat(QP_ZONE));
        H.say(a, 'dbi-qp-n', 'green', 'After ANALYZE the estimate is right, and the planner switches to the Seq Scan by itself.');
      }, wait: 4000 },
      { line: 16, say: 'When a query is slow, compare <b>estimated</b> and <b>actual</b> rows first. Most bad plans start with a bad estimate.', run: function (a) {
        qpPaint(a, { q: 'a', seq: true, idx: QP_A, win: 'idx' }, ['dbi-qp-moral']);
        a.hide('dbi-qp-n');
      }, wait: 3600 }
    ]
  });

  /* ======================= 7. Composite and covering indexes ======================= */
  /* index entries sorted by (customer_id, created_at); total in yen (fictional shop) */
  var CI_E = [[3, '2026-11-02', 1200], [3, '2026-12-05', 800], [7, '2026-10-20', 4500], [7, '2026-11-03', 2300],
    [7, '2026-11-18', 990], [7, '2026-12-01', 3100], [9, '2026-11-07', 640], [12, '2026-10-30', 1500]];
  var CI_FROM = '2026-11-01';
  var CI_Q1 = range(8).filter(function (i) { return CI_E[i][0] === 7 && CI_E[i][1] >= CI_FROM; });
  var CI_Q2 = range(8).filter(function (i) { return CI_E[i][1] >= CI_FROM; });
  var CI_Q3 = range(8).filter(function (i) { return CI_E[i][0] === 7; });
  var CI_SORTED = CI_E.every(function (e, i) { return !i || CI_E[i - 1][0] < e[0] || (CI_E[i - 1][0] === e[0] && CI_E[i - 1][1] < e[1]); });
  if (!CI_SORTED || CI_Q1.join() !== '3,4,5' || CI_Q2.join() !== '0,1,3,4,5,6' || CI_Q3.join() !== '2,3,4,5' ||
    CI_Q1.reduce(function (s, i) { return s + CI_E[i][2]; }, 0) !== 6390) throw new Error('composite-index: data');
  var yen = function (v) { return '¥' + comma(v); };
  var ci = H.reg();
  var ciRows = range(8).map(function (i) { return 'dbi-ci-e' + i; });
  var ciHeap = range(4).map(function (i) { return 'dbi-ci-h' + i; });
  var CI_HEAPOF = [1, 3, 0, 2, 3, 1, 0, 2];   /* heap page of each entry's row */
  /* st: query text, hits (green), scattered (amber), stop (gray glow), cover, heap pages lit */
  var ciPaint = function (a, st, extra) {
    var on = ['dbi-ci-lbl', 'dbi-ci-q', 'dbi-ci-n'].concat(ciRows);
    if (st.heap !== false) on = on.concat(['dbi-ci-hb', 'dbi-ci-hl'], ciHeap);
    ci.paint(a, on.concat(extra || []));
    a.text('dbi-ci-qt', st.q || '');
    ciRows.forEach(function (id, i) {
      a.rm(id, 'glow dim');
      tone(a, id, (st.hits || []).indexOf(i) >= 0 ? 'green' : (st.amber || []).indexOf(i) >= 0 ? 'amber' : 'gray');
      if ((st.hits || []).indexOf(i) >= 0 || (st.amber || []).indexOf(i) >= 0) a.add(id, 'glow');
      else if (st.dimRest) a.add(id, 'dim');
      a.text(id + 't', st.cover ? yen(CI_E[i][2]) : '→ row');
    });
    if (st.stop != null) { tone(a, ciRows[st.stop], 'red'); }
    tone(a, ciHeap, 'gray'); a.rm(ciHeap, 'glow dim');
    (st.lit || []).forEach(function (p) { tone(a, ciHeap[p], 'green'); a.add(ciHeap[p], 'glow'); });
    if (st.heapDim) a.add(ciHeap, 'dim');
  };
  var CI_Q1T = 'WHERE customer_id = 7 AND created_at >= \'2026-11-01\'';
  var CI_Q2T = 'WHERE created_at >= \'2026-11-01\'';
  var CI_Q3T = 'SELECT created_at, total WHERE customer_id = 7';

  S.push({
    level: 'mid', id: 'composite-index', title: 'Composite and Covering Indexes', pillar: 'Indexes', file: 'orders_index.sql', lang: 'sql',
    tag: 'An index on <b>(customer_id, created_at)</b> is sorted by the first column, then the second. It helps filters that start from the <b>left</b>, and a <b>covering</b> index can skip the table entirely.',
    code: [
      '-- Hoshi Shop orders (fictional data)',
      'CREATE INDEX orders_cust_date',
      '  ON orders (customer_id, created_at);',
      '-- 1) equality, then range: one seek',
      'SELECT id, total FROM orders',
      'WHERE customer_id = 7',
      '  AND created_at >= \'2026-11-01\';',
      '-- 2) skips the first column: no seek',
      'SELECT id FROM orders',
      'WHERE created_at >= \'2026-11-01\';',
      '-- 3) covering: the index has every column',
      'CREATE INDEX orders_cust_date_cov',
      '  ON orders (customer_id, created_at)',
      '  INCLUDE (total);',
      'SELECT created_at, total FROM orders',
      'WHERE customer_id = 7;  -- index-only scan'
    ].join('\n'),
    html: svg() +
      ci.I('dbi-ci-lbl', 20, 10, 'index · <b>customer_id</b>, then <b>created_at</b>', { cls: 'dbi-lbl' }) +
      CI_E.map(function (e, i) {
        return ci.I('dbi-ci-e' + i, 20, 32 + i * 36, '<b style="min-width:26px;text-align:right">' + e[0] + '</b><em>|</em><span>' + e[1] + '</span><em style="margin-left:auto" id="dbi-ci-e' + i + 't">→ row</em>',
          { w: 330, h: 30, cls: 'dbi-row gray' });
      }).join('') +
      ci.I('dbi-ci-q', 380, 32, '<div class="hd">query</div><div class="dbi-lbl" id="dbi-ci-qt" style="text-transform:none;font-size:12.5px;white-space:normal">–</div>', { w: 400, cls: 'card blue' }) +
      ci.I('dbi-ci-hb', 380, 128, '', { w: 400, h: 100, cls: 'dbi-reg' }) +
      ci.I('dbi-ci-hl', 394, 136, 'table pages (heap)', { cls: 'dbi-lbl' }) +
      ciHeap.map(function (id, p) { return ci.I(id, 394 + p * 96, 162, '<b>page ' + p + '</b>', { w: 84, h: 52, cls: 'dbi-cell gray' }); }).join('') +
      ci.I('dbi-ci-rule', 380, 128, '<div class="hd">can the index seek?</div>' +
        '<div class="dbi-kv"><i>customer_id = ?</i><b>yes</b></div>' +
        '<div class="dbi-kv"><i>customer_id = ? AND created_at …</i><b>yes</b></div>' +
        '<div class="dbi-kv"><i>created_at … only</i><b>no</b></div>', { w: 400, cls: 'card purple' }) +
      ci.note('dbi-ci-n', 380, 254, 400) +
      ci.moral('dbi-ci-moral', 400, 'Equality columns first, range last, and include what the query returns'),
    steps: [
      { line: [1, 2], say: 'A <b>composite index</b> sorts entries by customer_id first, and by created_at inside each customer, like a phone book sorted by family name, then given name.', run: function (a) {
        ciPaint(a, { q: '' });
        H.say(a, 'dbi-ci-n', 'blue', 'Each entry points to its row in the table (“→ row”).');
      }, wait: 3600 },
      { line: [3, 4, 5, 6], say: 'Query 1 asks for customer 7 from 1 November. The index can <b>seek</b> straight to the first entry ≥ (7, 2026-11-01).', run: function (a) {
        ciPaint(a, { q: CI_Q1T, hits: [CI_Q1[0]] });
        H.say(a, 'dbi-ci-n', 'green', 'Seek = a B-tree search, a few page reads, as in the Foundations lesson.');
      }, wait: 3400 },
      { line: [5, 6], say: 'Then it walks forward while the customer is still 7: three entries in a row. Customer 9 ends the walk. The matches are <b>next to each other</b>.', run: function (a) {
        ciPaint(a, { q: CI_Q1T, hits: CI_Q1, stop: 6, dimRest: true });
        H.say(a, 'dbi-ci-n', 'green', 'Equality on the first column + range on the second = one contiguous slice of the index.');
      }, wait: 3600 },
      { line: 4, say: 'The query also wants <b>total</b>, which is not in the index, so each match visits the table: 3 extra page reads.', run: function (a) {
        ciPaint(a, { q: CI_Q1T, hits: CI_Q1, dimRest: true, lit: CI_Q1.map(function (i) { return CI_HEAPOF[i]; }) });
        CI_Q1.forEach(function (i, k) { a.later(k * 250, function () { a.send('dbi-ci-e' + i, 'dbi-ci-h' + CI_HEAPOF[i], '→'); }); });
        H.say(a, 'dbi-ci-n', 'amber', 'Totals: ¥2,300 + ¥990 + ¥3,100 = <b>¥6,390</b>, read from the heap.');
      }, wait: 3600 },
      { line: [7, 8, 9], say: 'Query 2 filters only on created_at. Matching entries are <b>scattered</b> across customers, so there is no single range to seek to.', run: function (a) {
        ciPaint(a, { q: CI_Q2T, amber: CI_Q2 });
        H.say(a, 'dbi-ci-n', 'red', 'The database must read the whole index (or the whole table) and filter: 6 of 8 entries match, spread out.');
      }, wait: 3800 },
      { line: [7, 8, 9], say: 'This is the <b>leftmost prefix</b> rule: the index can seek on customer_id, or on customer_id plus created_at, but not on created_at alone.', run: function (a) {
        ciPaint(a, { q: CI_Q2T, amber: CI_Q2, heap: false }, ['dbi-ci-rule']);
        H.say(a, 'dbi-ci-n', 'purple', 'For date-only queries, add a separate index on (created_at).');
      }, wait: 3800 },
      { line: [1, 2, 3], say: 'Column order rule: put <b>equality</b> columns first and the <b>range</b> column last. With (created_at, customer_id), query 1 would read every entry from 1 November on and filter them.', run: function (a) {
        ciPaint(a, { q: CI_Q1T, hits: CI_Q1, dimRest: true, heap: false }, ['dbi-ci-rule']);
        H.say(a, 'dbi-ci-n', 'blue', 'A range on the first column breaks the seek for the columns after it.');
      }, wait: 4000 },
      { line: [10, 11, 12, 13], say: 'A <b>covering index</b> also stores <b>total</b> in its leaves (INCLUDE). The value now sits right next to the key.', run: function (a) {
        ciPaint(a, { q: '', cover: true });
        H.say(a, 'dbi-ci-n', 'blue', 'INCLUDE columns are stored but not sorted. PostgreSQL (11+) and SQL Server have INCLUDE; in MySQL, add the column to the key instead.');
      }, wait: 3800 },
      { line: [14, 15], say: 'Query 3 needs only created_at and total for customer 7. Everything is in the index: an <b>index-only scan</b>, with no visits to the table.', run: function (a) {
        ciPaint(a, { q: CI_Q3T, hits: CI_Q3, cover: true, dimRest: true, heapDim: true });
        H.say(a, 'dbi-ci-n', 'green', '4 entries, 0 heap pages. (PostgreSQL may still check the visibility map to be sure rows are visible.)');
      }, wait: 3800 },
      { line: 15, say: 'Design indexes from your <b>queries</b>: equality first, range last, INCLUDE what you return. And remember every index is extra work on each write.', run: function (a) {
        ciPaint(a, { q: CI_Q3T, hits: CI_Q3, cover: true, dimRest: true, heapDim: true }, ['dbi-ci-moral']);
        H.say(a, 'dbi-ci-n', 'amber', 'One good composite index often replaces two or three single-column ones.');
      }, wait: 3600 }
    ]
  });

  /* ======================= 8. MVCC ======================= */
  var MV_V1 = { val: 500, xmin: 100 }, MV_V2 = { val: 420, xmin: 201 };
  var mvVis = function (v, xmax, snap) { return snap.indexOf(v.xmin) >= 0 && !(xmax != null && snap.indexOf(xmax) >= 0); };
  var MV_S200 = [100], MV_S202 = [100, 201];
  var MV_R200 = [[MV_V1, 201], [MV_V2, null]].filter(function (p) { return mvVis(p[0], p[1], MV_S200); }).map(function (p) { return p[0].val; });
  var MV_R202 = [[MV_V1, 201], [MV_V2, null]].filter(function (p) { return mvVis(p[0], p[1], MV_S202); }).map(function (p) { return p[0].val; });
  if (MV_R200.join() !== '500' || MV_R202.join() !== '420') throw new Error('mvcc: data');
  var mv = H.reg();
  var mvTx = function (id, y, title, tn) {
    return mv.I(id, 20, y, '<div class="hd">' + title + '</div><div class="dbi-kv"><i>snapshot</i><b id="' + id + 's">–</b></div><div class="dbi-kv"><i>reads A</i><b id="' + id + 'r">–</b></div>', { w: 330, cls: 'card ' + tn });
  };
  var mvVer = function (id, y, v) {
    return mv.I(id, 420, y, '<div class="hd">row A · version <span id="' + id + 'n"></span></div>' +
      '<div class="dbi-kv"><i>balance</i><b>' + v.val + '</b></div>' +
      '<div class="dbi-kv"><i>xmin (made by)</i><b>' + v.xmin + '</b></div>' +
      '<div class="dbi-kv"><i>xmax (ended by)</i><b id="' + id + 'x">–</b></div>', { w: 360, cls: 'card gray' });
  };
  /* st: committed list, v1xmax, v2 shown, tx states {s, r} for t200/t201/t202, tones */
  var mvPaint = function (a, st, extra) {
    var on = ['dbi-mv-c', 'dbi-mv-v1', 'dbi-mv-n'];
    if (st.v2) on.push('dbi-mv-v2');
    ['t200', 't201', 't202'].forEach(function (t) { if (st[t]) on.push('dbi-mv-' + t); });
    mv.paint(a, on.concat(extra || []));
    a.text('dbi-mv-ct', '{' + st.committed.join(', ') + '}');
    a.text('dbi-mv-v1n', '1'); a.text('dbi-mv-v2n', '2');
    a.text('dbi-mv-v1x', st.v1x ? String(st.v1x) : '–');
    ['t200', 't201', 't202'].forEach(function (t) {
      var v = st[t]; if (!v) return;
      a.text('dbi-mv-' + t + 's', v.s || '–'); a.text('dbi-mv-' + t + 'r', v.r || '–');
    });
    tone(a, 'dbi-mv-v1', st.v1t || 'blue'); tone(a, 'dbi-mv-v2', st.v2t || 'blue');
    a.rm('dbi-mv-v1 dbi-mv-v2 dbi-mv-t200 dbi-mv-t201 dbi-mv-t202', 'glow dim');
    (st.glow || []).forEach(function (id) { a.add(id, 'glow'); });
    if (st.v1dim) a.add('dbi-mv-v1', 'dim');
  };

  S.push({
    level: 'mid', id: 'mvcc', title: 'MVCC: Readers Never Wait for Writers', pillar: 'Transactions', file: 'mvcc.py',
    tag: 'With <b>multi-version concurrency control</b>, an UPDATE writes a <b>new version</b> of the row. Each transaction reads the version its <b>snapshot</b> can see, so readers and writers do not block each other.',
    code: [
      'vs = [dict(val=500, xmin=100, xmax=None)]',
      'committed = {100}',
      'def snapshot():',
      '    return set(committed)   # committed so far',
      'def visible(v, snap):',
      '    born = v["xmin"] in snap',
      '    gone = v["xmax"] in snap',
      '    return born and not gone',
      'def read(snap):',
      '    return [v["val"] for v in vs',
      '            if visible(v, snap)]',
      's200 = snapshot()          # T200: report',
      'vs[0]["xmax"] = 201        # T201: UPDATE',
      'vs.append(dict(val=420, xmin=201, xmax=None))',
      'committed.add(201)         # T201 commits',
      'print(read(s200))          # [500]',
      's202 = snapshot()          # T202, later',
      'print(read(s202))          # [420]',
      'dead = [v for v in vs if v["xmax"]]  # ended',
      'print(len(dead))           # 1, for VACUUM'
    ].join('\n'),
    html: svg() +
      mv.I('dbi-mv-c', 20, 10, '<span class="dbi-lbl">committed transactions</span> <b id="dbi-mv-ct" style="font:700 14px var(--mono)">{}</b>', {}) +
      mvTx('dbi-mv-t200', 40, 'T200 · monthly report', 'blue') +
      mvTx('dbi-mv-t201', 146, 'T201 · transfer (UPDATE)', 'amber') +
      mvTx('dbi-mv-t202', 252, 'T202 · starts later', 'purple') +
      mvVer('dbi-mv-v1', 40, MV_V1) + mvVer('dbi-mv-v2', 186, MV_V2) +
      mv.note('dbi-mv-n', 420, 334, 360) +
      mv.moral('dbi-mv-moral', 400, 'Writers add versions; each reader sees the versions its snapshot allows'),
    steps: [
      { line: [0, 1], say: 'Account A has balance 500, stored as <b>version 1</b>. It was made by transaction 100, which committed: <b>xmin = 100</b>, no xmax yet.', run: function (a) {
        mvPaint(a, { committed: [100] });
        H.say(a, 'dbi-mv-n', 'blue', 'This is the PostgreSQL way: every row version carries the ids of the transactions that made and ended it.');
      }, wait: 3600 },
      { line: [2, 3, 11], say: 'T200 starts a long monthly report. It takes a <b>snapshot</b>: the list of transactions that had committed at that moment, {100}.', run: function (a) {
        mvPaint(a, { committed: [100], t200: { s: '{100}' }, glow: ['dbi-mv-t200'] });
        H.say(a, 'dbi-mv-n', 'blue', 'At REPEATABLE READ, T200 keeps this snapshot until it ends.');
      }, wait: 3400 },
      { line: [12, 13], say: 'T201 updates A to 420. It does <b>not overwrite</b> version 1: it sets version 1’s <b>xmax = 201</b> and adds <b>version 2</b> with xmin = 201.', run: function (a) {
        mvPaint(a, { committed: [100], v2: true, v1x: 201, t200: { s: '{100}' }, t201: { s: 'writes' }, v2t: 'amber', glow: ['dbi-mv-t201', 'dbi-mv-v2'] });
        H.say(a, 'dbi-mv-n', 'amber', 'Two versions of the same row now exist side by side.');
      }, wait: 3800 },
      { line: 14, say: 'T201 <b>commits</b>. 201 joins the committed list. No reader had to wait, and T201 did not wait for the report.', run: function (a) {
        mvPaint(a, { committed: [100, 201], v2: true, v1x: 201, t200: { s: '{100}' }, t201: { s: 'committed' }, v2t: 'green' });
        H.say(a, 'dbi-mv-n', 'green', 'A lock-based engine would make the report and the transfer queue up behind each other.');
      }, wait: 3400 },
      { line: [4, 5, 6, 7, 15], say: 'T200 reads A. Version 1 is visible: made by 100 (in its snapshot), ended by 201 (<b>not</b> in its snapshot). Version 2 is invisible. T200 sees <b>500</b>.', run: function (a) {
        mvPaint(a, { committed: [100, 201], v2: true, v1x: 201, t200: { s: '{100}', r: String(MV_R200[0]) }, t201: { s: 'committed' }, v1t: 'green', v2t: 'gray', glow: ['dbi-mv-t200', 'dbi-mv-v1'] });
        H.say(a, 'dbi-mv-n', 'green', 'The report gets a consistent picture of the moment it started, even while data changes.');
      }, wait: 4000 },
      { line: [16, 17], say: 'T202 starts after the commit, with snapshot {100, 201}. Version 1 is ended by 201, which it can see; version 2 is visible. T202 sees <b>420</b>.', run: function (a) {
        mvPaint(a, { committed: [100, 201], v2: true, v1x: 201, t200: { s: '{100}', r: '500' }, t201: { s: 'committed' }, t202: { s: '{100, 201}', r: String(MV_R202[0]) }, v1t: 'gray', v2t: 'green', glow: ['dbi-mv-t202', 'dbi-mv-v2'] });
        H.say(a, 'dbi-mv-n', 'purple', 'Two transactions, same row, same moment, different answers, and both are correct for their snapshot.');
      }, wait: 4000 },
      { line: [18, 19], say: 'When T200 ends, no snapshot can see version 1 any more. It is a <b>dead</b> version, still taking space in the page.', run: function (a) {
        mvPaint(a, { committed: [100, 201], v2: true, v1x: 201, t202: { s: '{100, 201}', r: '420' }, v1t: 'red', v2t: 'green', v1dim: true });
        H.say(a, 'dbi-mv-n', 'red', 'Every UPDATE leaves one dead version behind. Busy tables make many.');
      }, wait: 3600 },
      { line: 19, say: '<b>VACUUM</b> (in PostgreSQL) removes dead versions so the space can be reused. MySQL InnoDB keeps old versions in an <b>undo log</b> and purges them instead.', run: function (a) {
        mvPaint(a, { committed: [100, 201], v2: true, v1x: 201, t202: { s: '{100, 201}', r: '420' }, v1t: 'red', v2t: 'green', v1dim: true });
        H.say(a, 'dbi-mv-n', 'blue', 'Autovacuum runs this in the background. It can only remove versions that <b>no open snapshot</b> might still need.');
      }, wait: 3800 },
      { line: 11, say: 'The catch: one transaction left open for hours keeps its old snapshot, so <b>no dead version newer than it can be removed</b>. Tables bloat. (See the Real world lesson.)', run: function (a) {
        mvPaint(a, { committed: [100, 201], v2: true, v1x: 201, t200: { s: '{100}', r: '500' }, t202: { s: '{100, 201}', r: '420' }, v1t: 'amber', v2t: 'green', glow: ['dbi-mv-t200'] });
        H.say(a, 'dbi-mv-n', 'amber', 'Keep transactions short, especially reports and admin sessions.');
      }, wait: 3800 },
      { line: [15, 17], say: 'Writers never block readers, and readers never block writers. Two writers on the <b>same row</b> still wait for each other.', run: function (a) {
        mvPaint(a, { committed: [100, 201], v2: true, v1x: 201, t200: { s: '{100}', r: '500' }, t202: { s: '{100, 201}', r: '420' }, v1t: 'green', v2t: 'green' }, ['dbi-mv-moral']);
        a.hide('dbi-mv-n');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'btree-split': {
      facts: [['Page split', 'A full page is divided in two; a separator key is added to the parent.'],
        ['Balanced', 'All leaves stay at the same depth because the tree grows only at the root.'],
        ['Fill factor', 'How full pages are kept on purpose (for example 90%) to leave room for later inserts.'],
        ['UUID v7', 'A newer UUID format that starts with a timestamp, so new ids are roughly in order.']],
      pitfalls: ['Random primary keys on a huge table: inserts touch pages all over the index and cache hit ratio drops.',
        'Thinking deletes shrink the index automatically: empty space is reused, but the index may stay large until rebuilt.',
        'Using a low fill factor everywhere: fewer splits, but more pages to read for every scan.'],
      uses: ['Choosing id types (bigint sequence, UUID v4 or UUID v7) for high-insert tables.',
        'Rebuilding a bloated index during a maintenance window (REINDEX in PostgreSQL, OPTIMIZE TABLE in MySQL).'],
      interview: [{ q: 'How does a B-tree become taller?', a: 'Only when the root splits: a new root is created above it, so every leaf gets one level deeper at the same time.' },
        { q: 'Why can random UUID primary keys hurt insert performance?', a: 'Each insert lands in a random leaf, so many index pages must be in memory and pages split everywhere; sequential keys keep inserts on the rightmost leaf.' }]
    },
    'query-planner': {
      facts: [['Cost-based optimizer', 'Prices candidate plans with a cost model and picks the cheapest estimate.'],
        ['Selectivity', 'Share of rows a filter keeps; it drives the row estimate.'],
        ['Statistics', 'Row counts, distinct values, most common values and histograms, refreshed by ANALYZE.'],
        ['EXPLAIN ANALYZE', 'Runs the query and shows the plan with estimated and actual rows and times.']],
      pitfalls: ['Forcing an index with hints instead of fixing the estimate that caused the bad plan.',
        'Running EXPLAIN ANALYZE on a DELETE or UPDATE in production: it really runs the statement (wrap it in a transaction and roll back).',
        'Testing plans on a tiny development database, where a full scan is always cheapest.'],
      uses: ['Finding why a query got slow after a data load or a version upgrade.',
        'Deciding whether a new index will be used before creating it on a large table.'],
      interview: [{ q: 'Why might the planner ignore an index that exists?', a: 'The filter matches too many rows, so the estimated cost of random page fetches is higher than one sequential scan; or the statistics are wrong.' },
        { q: 'What is the first thing to compare in EXPLAIN ANALYZE output?', a: 'Estimated rows against actual rows at each node: a big gap shows where the planner was misled.' }]
    },
    'composite-index': {
      facts: [['Composite index', 'One index over several columns, sorted by the first, then the next.'],
        ['Leftmost prefix', 'The index can seek only on a leading run of its columns.'],
        ['Covering index', 'Holds every column a query needs, allowing an index-only scan.'],
        ['INCLUDE', 'Stores extra columns in the leaves without sorting by them (PostgreSQL 11+, SQL Server).']],
      pitfalls: ['Putting the range column first: (created_at, customer_id) cannot seek for one customer’s recent orders.',
        'Creating (a), (a, b) and (a, b, c) separately: the last one already serves the first two.',
        'Covering everything with huge INCLUDE lists: the index becomes almost a copy of the table.'],
      uses: ['“Latest orders of one customer” pages in shops and banking apps.',
        'Speeding up reports that read a few columns from a very wide table.'],
      interview: [{ q: 'For WHERE a = ? AND b > ?, which column goes first in the index?', a: 'a, the equality column; then b, so the matches form one contiguous range.' },
        { q: 'What is an index-only scan?', a: 'A plan that answers the query from the index alone, without reading table rows, because the index covers every needed column.' }]
    },
    'mvcc': {
      facts: [['MVCC', 'Keeps several versions of a row so readers can see a consistent snapshot without locks.'],
        ['xmin / xmax', 'PostgreSQL fields: the transaction that created and the one that ended a row version.'],
        ['Snapshot', 'Which transactions count as committed for a reader.'],
        ['VACUUM / purge', 'Background clean-up of versions no snapshot can see any more.']],
      pitfalls: ['Leaving transactions open (idle in transaction): dead versions pile up and tables bloat.',
        'Assuming MVCC prevents every anomaly: two writers can still produce lost updates or write skew (Advanced).',
        'Heavy updates of one hot row create many versions and much clean-up work.'],
      uses: ['Long reports running while the application keeps writing.',
        'Consistent backups (pg_dump uses one snapshot for the whole dump).'],
      interview: [{ q: 'How can a reader see an old value without blocking the writer?', a: 'The writer creates a new version; the reader’s snapshot still sees the older version, which stays until no snapshot needs it.' },
        { q: 'Why does a long-running transaction cause table bloat?', a: 'Clean-up cannot remove any version that its old snapshot might still need, so dead versions accumulate.' }]
    }
  });
})();
