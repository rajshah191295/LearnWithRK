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
    level: 'mid', id: 'btree-split', title: '挿入とページ分割', pillar: 'インデックス', file: 'btree_split.py',
    tag: '<b>満杯</b>のリーフページにキーを入れるとき、ページは 2 つに<b>分割</b>され、区切りキーが上へ移ります。こうして B-tree は伸び、バランスを保ちます。',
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
      bs.I('dbi-bs-lbl', 20, 12, 'ここでは 1 リーフページに<b>キー 4 個</b> · 実際のページは数百個', { cls: 'dbi-lbl' }) +
      bs.I('dbi-bs-root', BS_RX, 80, '', { w: 112, cls: 'dbi-node gray' }) +
      bs.I('dbi-bs-k', 560, 76, '<span id="dbi-bs-kt"></span>', { cls: 'dbi-badge blue', style: 'font-size:14px;padding:7px 12px' }) +
      bsLeaves.map(function (id) { return bs.I(id, BS_X1[0], 196, '', { w: BS_W, cls: 'dbi-node gray' }); }).join('') +
      range(3).map(function (i) {
        return bs.I('dbi-bs-f' + i, BS_X3[i], 244, '<div class="dbi-bar green"><i id="dbi-bs-f' + i + 'b"></i></div><small class="dbi-lbl" id="dbi-bs-f' + i + 'v">0%</small>', { w: BS_W });
      }).join('') +
      bs.I('dbi-bs-seq', 20, 290, '<div class="hd">増え続けるキー</div><div>注文番号 1, 2, 3 … は常に<b>右端</b>のリーフに入る。熱いページは 1 つだけで、メモリに残る。</div>', { w: 370, cls: 'card green' }) +
      bs.I('dbi-bs-rnd', 410, 290, '<div class="hd">ランダムなキー（UUID v4）</div><div>挿入ごとに<b>ランダム</b>なリーフに入る。メモリに必要なページが増え、あちこちで分割が起きる。</div>', { w: 370, cls: 'card amber' }) +
      bs.note('dbi-bs-n', 20, 296, 760) +
      bs.moral('dbi-bs-moral', 400, 'B-tree は上に伸びる: 分割によってすべてのリーフが同じ深さに保たれる'),
    steps: [
      { line: [1, 2], say: 'このリーフページはキー 4 個で<b>満杯</b>です: 10, 20, 30, 40。木がページ 1 つだけの間は、そのページがルートでありリーフでもあります。', run: function (a) {
        bsPaint(a, { leaves: [BS_START], xs: BS_X1 });
        H.say(a, 'dbi-bs-n', 'blue', '実際のリーフページには数百のキーが入ります。4 個にしているのは図を小さくするためです。');
      }, wait: 3400 },
      { line: [3, 4, 5, 6], say: '25 を挿入します。20 と 30 の間に入るはずですが、ページには<b>空きがありません</b>。', run: function (a) {
        bsPaint(a, { leaves: [BS_SNAP[0].over], xs: BS_X1, red: 0, hit: [25], chip: '25 を挿入', chipTone: 'red' });
        H.say(a, 'dbi-bs-n', 'red', '4 個用のページに 5 個のキー: ページが<b>あふれ</b>ます。');
      }, wait: 3200 },
      { line: [7, 8, 9, 10, 11], say: 'ページが<b>分割</b>されます。新しいページを確保し、キーの上半分をそちらへ移します。左は 10, 20、右は 25, 30, 40 になります。', run: function (a) {
        bsPaint(a, { leaves: BS_SNAP[0].leaves, xs: BS_X2, newL: 1, hit: [25], chip: 'split', chipTone: 'purple' });
        H.say(a, 'dbi-bs-n', 'purple', 'どちらのページも約半分の埋まり具合になり、新しいキーの入る余地ができました。');
      }, wait: 3600 },
      { line: 12, say: '新しいページの先頭キー <b>25</b> が区切りとして上へコピーされます。親がなかったので<b>新しいルート</b>が作られ、木は 1 段高くなります。', run: function (a) {
        bsPaint(a, { leaves: BS_SNAP[0].leaves, xs: BS_X2, root: BS_SNAP[0].root, rootTone: 'green', wires: W2, rootHit: [25] });
        H.say(a, 'dbi-bs-n', 'green', 'ルートの意味: 25 未満のキーは左へ、25 以上は右へ。');
      }, wait: 3600 },
      { line: [13, 14], say: '50 を挿入します。ルートは右へ送ります（50 ≥ 25）。右のリーフには空きがあるので、50 はそのまま入ります。', run: function (a) {
        bsPaint(a, { leaves: BS_SNAP[1].leaves, xs: BS_X2, root: BS_SNAP[1].root, wires: W2, hot: 1, hit: [50], chip: '50 を挿入', chipTone: 'green' });
        H.say(a, 'dbi-bs-n', 'green', 'ほとんどの挿入はこれと同じです: リーフを見つけ、キーを入れて終わり。');
      }, wait: 3200 },
      { line: [7, 8, 9, 10, 11], say: '60 を挿入します。右のリーフがまた満杯です: 25, 30, 40, 50, 60 があふれ、25, 30 と 40, 50, 60 に分割されます。', run: function (a) {
        bsPaint(a, { leaves: BS_END.leaves, xs: BS_X3, root: BS_SNAP[1].root, wires: [W3[0]], newL: 2, red: 1, hit: [60], chip: '60 を挿入', chipTone: 'red' });
        H.say(a, 'dbi-bs-n', 'red', '分割はリーフの段で起きます。次に親が新しいページのことを知る必要があります。');
      }, wait: 3600 },
      { line: [12, 15, 16], say: '区切り <b>40</b> がルートに入り、ルートは 25 と 40 を持って 3 つのリーフを指します。すべてのリーフは今も<b>同じ深さ</b>です。', run: function (a) {
        bsPaint(a, { leaves: BS_END.leaves, xs: BS_X3, root: BS_END.root, rootTone: 'green', wires: W3, rootHit: [40] });
        H.say(a, 'dbi-bs-n', 'green', 'ルート自身があふれた場合はルートも分割され、その上に新しいルートができます。B-tree は<b>上へ</b>伸び、偏ることはありません。');
      }, wait: 3800 },
      { line: 16, say: '分割の後、ページは一部が空いています。ここではリーフの埋まり具合が 50%、50%、75% で、 ' + BS_AVG + '% が平均です。', run: function (a) {
        bsPaint(a, { leaves: BS_END.leaves, xs: BS_X3, root: BS_END.root, wires: W3 }, ['dbi-bs-f0', 'dbi-bs-f1', 'dbi-bs-f2']);
        bsFill(a);
        H.say(a, 'dbi-bs-n', 'amber', 'ランダムに挿入すると、B-tree のページは平均で約 <b>69%</b> 埋まった状態になります。空きがあれば分割は減りますが、読むページは増えます。');
      }, wait: 3800 },
      { line: [4, 13], say: '<b>キーの選び方</b>が重要です。増え続けるキーは常に右端のリーフに入ります。UUID v4 のようなランダムなキーはどのリーフにも入るので、インデックスのより多くをメモリに置く必要があります。', run: function (a) {
        bsPaint(a, { leaves: BS_END.leaves, xs: BS_X3, root: BS_END.root, wires: W3, hot: 2 }, ['dbi-bs-seq', 'dbi-bs-rnd']);
        a.hide('dbi-bs-n');
      }, wait: 4000 },
      { line: 15, say: '大きなテーブルでは、完全にランダムな ID より時刻順の ID（UUID v7 など）を選ぶチームが多いのはこのためです。', run: function (a) {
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
      '<div class="dbi-bar"><i id="' + id + 'b"></i></div><div class="dbi-kv"><i>コスト</i><b id="' + id + 'v">?</b></div>', { w: 360, cls: 'card gray' });
  };
  /* st: q ('a'|'b'), seq (bool), idx (rows or null), win ('seq'|'idx'|null) */
  var qpPaint = function (a, st, extra) {
    qp.paint(a, ['dbi-qp-q', 'dbi-qp-seq', 'dbi-qp-idx', 'dbi-qp-n'].concat(st.stats === false ? [] : ['dbi-qp-st'], extra || []));
    a.text('dbi-qp-qw', st.q === 'b' ? QP_QB : QP_QA);
    a.text('dbi-qp-seqf', st.seq ? '12,821 ページ × 1.0 + 1,000,000 行 × 0.01' : 'すべてのページを順に読む');
    a.text('dbi-qp-seqv', st.seq ? comma(qpSeq) : '?');
    a.css('dbi-qp-seqb', 'width', st.seq ? qpBar(qpSeq) : '0%');
    a.text('dbi-qp-idxf', st.idx ? '（3 段 + ' + comma(st.idx) + ' 行）× 4.0' : 'インデックスをたどり、各行を取りに行く');
    a.text('dbi-qp-idxv', st.idx ? comma(qpIdx(st.idx)) : '?');
    a.css('dbi-qp-idxb', 'width', st.idx ? qpBar(qpIdx(st.idx)) : '0%');
    tone(a, 'dbi-qp-seq dbi-qp-idx', 'gray'); a.rm('dbi-qp-seq dbi-qp-idx', 'glow');
    if (st.win === 'seq') { tone(a, 'dbi-qp-seq', 'green'); a.add('dbi-qp-seq', 'glow'); tone(a, 'dbi-qp-idx', 'red'); }
    if (st.win === 'idx') { tone(a, 'dbi-qp-idx', 'green'); a.add('dbi-qp-idx', 'glow'); tone(a, 'dbi-qp-seq', 'red'); }
    if (st.win === 'bad') { tone(a, 'dbi-qp-idx', 'red'); a.add('dbi-qp-idx', 'glow'); }
  };
  var QP_ZONE = ['dbi-qp-axis', 'dbi-qp-zi', 'dbi-qp-zs', 'dbi-qp-even', 'dbi-qp-ma', 'dbi-qp-mb'];

  S.push({
    level: 'mid', id: 'query-planner', title: 'プランナーはどうプランを選ぶか', pillar: 'クエリ', file: 'planner.py',
    tag: '同じ SQL でも、<b>フルスキャン</b>でも<b>インデックス</b>経由でも実行できます。プランナーは<b>統計情報</b>から行数を見積もり、各プランの値段を付けて、いちばん安いものを選びます。',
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
      qp.I('dbi-qp-st', 20, 86, '<div class="hd">orders の統計情報</div>' +
        '<div class="dbi-kv"><i>行数 · ページ数</i><b>1,000,000 · 12,821</b></div>' +
        '<div class="dbi-kv"><i>customer_id の異なり数</i><b>25,000</b></div>' +
        '<div class="dbi-kv"><i>status = \'shipped\'</i><b>全行の 60%</b></div>', { w: 380, cls: 'card purple' }) +
      qp.I('dbi-qp-ex', 20, 86, '<div class="hd">EXPLAIN ANALYZE</div>' +
        '<div class="dbi-kv"><i>Index Scan · 推定行数</i><b>40</b></div>' +
        '<div class="dbi-kv"><i>実際の行数</i><b>300,000</b></div>' +
        '<div class="dbi-kv"><i>対策</i><b>ANALYZE orders;</b></div>', { w: 380, cls: 'card red' }) +
      qpPlan('dbi-qp-seq', 12, 'Seq Scan') + qpPlan('dbi-qp-idx', 124, 'Index Scan') +
      qp.I('dbi-qp-axis', 40, 290, '', { w: 700, h: 2, style: 'background:var(--line-strong)' }) +
      qp.I('dbi-qp-zi', 40, 252, 'index wins', { w: qpX(QP_EVEN) - 40, h: 34, cls: 'dbi-cell green' }) +
      qp.I('dbi-qp-zs', qpX(QP_EVEN), 252, 'seq scan wins', { w: 740 - qpX(QP_EVEN), h: 34, cls: 'dbi-cell red' }) +
      qp.I('dbi-qp-even', qpX(QP_EVEN) - 60, 298, '<span class="dbi-badge amber">' + comma(QP_EVEN) + ' 行 ≈ 0.57%</span>', { w: 120, style: 'text-align:center' }) +
      qp.I('dbi-qp-ma', qpX(QP_A) - 30, 298, '<span class="dbi-badge blue">40 行</span>', { w: 60, style: 'text-align:center' }) +
      qp.I('dbi-qp-mb', qpX(QP_B) - 70, 298, '<span class="dbi-badge blue">600,000 行</span>', { w: 100, style: 'text-align:center' }) +
      qp.note('dbi-qp-n', 20, 334, 760) +
      qp.moral('dbi-qp-moral', 400, 'プランナーの良し悪しは行数の見積もり次第: 統計情報を新しく保つ'),
    steps: [
      { line: [7, 8, 9], say: '1 つのクエリに、いくつもの<b>プラン</b>があります。プランナーはそれらを試しません。それぞれの<b>コストを見積もり</b>、いちばん安いものを実行します。', run: function (a) {
        qpPaint(a, { q: 'a', stats: false });
        H.say(a, 'dbi-qp-n', 'blue', 'コストは抽象的な単位です。大事なのはどちらのプランが小さいかです。');
      }, wait: 3400 },
      { line: [0, 10], say: 'まず<b>行数の見積もり</b>が必要です。統計情報では顧客は 25,000 人なので、1 人あたり約 1,000,000 ÷ 25,000 = <b>40 行</b>です。', run: function (a) {
        qpPaint(a, { q: 'a' });
        H.say(a, 'dbi-qp-n', 'purple', '統計情報は ANALYZE（多くは自動実行）がテーブルのサンプルから集めます。');
      }, wait: 3600 },
      { line: [1, 3, 4], say: '<b>Seq Scan</b> は 12,821 ページすべてを順に読み（1 ページ 1.0）、1,000,000 行を調べます（1 行 0.01）: <b>22,821</b>。', run: function (a) {
        qpPaint(a, { q: 'a', seq: true });
        H.say(a, 'dbi-qp-n', 'blue', 'PostgreSQL の既定コスト: 順次ページ 1.0、ランダムページ 4.0、行のチェック 0.01。このモデルではこの 3 つだけを使います。');
      }, wait: 3600 },
      { line: [5, 6, 8, 9, 10], say: '<b>Index Scan</b> は 3 段をたどり、40 行それぞれをランダムなページから取得します（1 回 4.0）: <b>172</b>。インデックスの圧勝です。', run: function (a) {
        qpPaint(a, { q: 'a', seq: true, idx: QP_A, win: 'idx' });
        H.say(a, 'dbi-qp-n', 'green', '172 対 22,821: プランナーは <b>Index Scan</b> を選びます。（棒は対数目盛です。）');
      }, wait: 3600 },
      { line: 11, say: '次は <b>status = \'shipped\'</b> です。統計情報では最頻値として全行の <b>60%</b>、つまり 600,000 行と記録されています。', run: function (a) {
        qpPaint(a, { q: 'b', seq: true });
        H.say(a, 'dbi-qp-n', 'purple', '頻出する値について統計情報は正確な割合を持ち、それ以外はヒストグラムを使います。');
      }, wait: 3400 },
      { line: [9, 11], say: '600,000 行をランダムなページから 1 つずつ取ると <b>2,400,012</b> かかり、テーブル全体を読むよりずっと高くつきます。プランナーは <b>Seq Scan</b> を選びます。', run: function (a) {
        qpPaint(a, { q: 'b', seq: true, idx: QP_B, win: 'seq' });
        H.say(a, 'dbi-qp-n', 'red', 'つまり status のインデックスはこのクエリには役立ちません。選択性の低い条件はスキャンのほうが安いのです。');
      }, wait: 3800 },
      { line: [12, 13], say: '<b>損益分岐点</b>は約 <b>' + comma(QP_EVEN) + ' 行</b>で、テーブルの 0.57% です。それより少なければインデックス、多ければスキャンが勝ちます。', run: function (a) {
        qpPaint(a, { q: 'b', seq: true, idx: QP_B, win: 'seq' }, QP_ZONE);
        H.say(a, 'dbi-qp-n', 'amber', '実際のプランナーはキャッシュ、ヒープの並び順（相関）、ビットマップスキャンも考慮するので境界線は動きますが、形は同じです。');
      }, wait: 3800 },
      { line: [14, 15, 16], say: '問題発生: 一括インポートで顧客 4217 の行が <b>300,000</b> 行になったのに、統計情報はまだ 40 行のままです。プランナーはインデックスを選び、実際のコストは <b>' + comma(qpIdx(QP_REAL)) + '</b>: ' + QP_RATIO + '倍もスキャンより悪くなります。', run: function (a) {
        qpPaint(a, { q: 'a', seq: true, idx: QP_REAL, win: 'bad' }, QP_ZONE);
        H.say(a, 'dbi-qp-n', 'red', '先週は完璧だったプランが今はひどい。しかも誰も SQL を変えていません。');
      }, wait: 4200 },
      { line: 14, say: '<b>EXPLAIN ANALYZE</b> で分かります: 推定 40 行、実際 300,000 行。推定と実際の大きな差は<b>古い統計情報</b>のしるしです。ANALYZE を実行しましょう。', run: function (a) {
        qpPaint(a, { q: 'a', seq: true, idx: QP_REAL, win: 'bad', stats: false }, ['dbi-qp-ex'].concat(QP_ZONE));
        H.say(a, 'dbi-qp-n', 'green', 'ANALYZE の後は見積もりが正しくなり、プランナーは自分で Seq Scan に切り替えます。');
      }, wait: 4000 },
      { line: 16, say: 'クエリが遅いときは、まず<b>推定</b>行数と<b>実際</b>の行数を比べましょう。悪いプランの多くは悪い見積もりから始まります。', run: function (a) {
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
      a.text(id + 't', st.cover ? yen(CI_E[i][2]) : '→ 行');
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
    level: 'mid', id: 'composite-index', title: '複合インデックスとカバリングインデックス', pillar: 'インデックス', file: 'orders_index.sql', lang: 'sql',
    tag: '<b>(customer_id, created_at)</b> のインデックスは、1 列目で並び、次に 2 列目で並びます。<b>左</b>の列から始まる条件に効き、<b>カバリング</b>インデックスならテーブルをまったく読まずに済みます。',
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
      ci.I('dbi-ci-lbl', 20, 10, 'インデックス · <b>customer_id</b>、次に <b>created_at</b>', { cls: 'dbi-lbl' }) +
      CI_E.map(function (e, i) {
        return ci.I('dbi-ci-e' + i, 20, 32 + i * 36, '<b style="min-width:26px;text-align:right">' + e[0] + '</b><em>|</em><span>' + e[1] + '</span><em style="margin-left:auto" id="dbi-ci-e' + i + 't">→ 行</em>',
          { w: 330, h: 30, cls: 'dbi-row gray' });
      }).join('') +
      ci.I('dbi-ci-q', 380, 32, '<div class="hd">クエリ</div><div class="dbi-lbl" id="dbi-ci-qt" style="text-transform:none;font-size:12.5px;white-space:normal">–</div>', { w: 400, cls: 'card blue' }) +
      ci.I('dbi-ci-hb', 380, 128, '', { w: 400, h: 100, cls: 'dbi-reg' }) +
      ci.I('dbi-ci-hl', 394, 136, 'テーブルのページ（ヒープ）', { cls: 'dbi-lbl' }) +
      ciHeap.map(function (id, p) { return ci.I(id, 394 + p * 96, 162, '<b>page ' + p + '</b>', { w: 84, h: 52, cls: 'dbi-cell gray' }); }).join('') +
      ci.I('dbi-ci-rule', 380, 128, '<div class="hd">インデックスで探索できる？</div>' +
        '<div class="dbi-kv"><i>customer_id = ?</i><b>できる</b></div>' +
        '<div class="dbi-kv"><i>customer_id = ? AND created_at …</i><b>できる</b></div>' +
        '<div class="dbi-kv"><i>created_at … のみ</i><b>できない</b></div>', { w: 400, cls: 'card purple' }) +
      ci.note('dbi-ci-n', 380, 254, 400) +
      ci.moral('dbi-ci-moral', 400, '等価条件の列を先に、範囲の列を最後に、そしてクエリが返す列を含める'),
    steps: [
      { line: [1, 2], say: '<b>複合インデックス</b>は、まず customer_id で、各顧客の中では created_at でエントリを並べます。姓で並べ、次に名で並べた電話帳のようなものです。', run: function (a) {
        ciPaint(a, { q: '' });
        H.say(a, 'dbi-ci-n', 'blue', '各エントリはテーブル内の自分の行を指しています（“→ 行”）。');
      }, wait: 3600 },
      { line: [3, 4, 5, 6], say: 'クエリ 1 は 11 月 1 日以降の顧客 7 を求めます。インデックスは (7, 2026-11-01) 以上の最初のエントリへ直接<b>探索</b>できます。', run: function (a) {
        ciPaint(a, { q: CI_Q1T, hits: [CI_Q1[0]] });
        H.say(a, 'dbi-ci-n', 'green', '探索 = B-tree の検索。基礎レッスンと同じく、数ページの読み込みです。');
      }, wait: 3400 },
      { line: [5, 6], say: 'そこから顧客が 7 の間だけ前へ進みます: 連続する 3 エントリ。顧客 9 で終わります。一致するものは<b>隣り合って</b>います。', run: function (a) {
        ciPaint(a, { q: CI_Q1T, hits: CI_Q1, stop: 6, dimRest: true });
        H.say(a, 'dbi-ci-n', 'green', '1 列目の等価条件 + 2 列目の範囲条件 = インデックスの連続した 1 区間。');
      }, wait: 3600 },
      { line: 4, say: 'クエリは <b>total</b> も求めていますが、インデックスにはないので、一致ごとにテーブルを読みに行きます: 3 ページの追加読み込み。', run: function (a) {
        ciPaint(a, { q: CI_Q1T, hits: CI_Q1, dimRest: true, lit: CI_Q1.map(function (i) { return CI_HEAPOF[i]; }) });
        CI_Q1.forEach(function (i, k) { a.later(k * 250, function () { a.send('dbi-ci-e' + i, 'dbi-ci-h' + CI_HEAPOF[i], '→'); }); });
        H.say(a, 'dbi-ci-n', 'amber', '合計: ¥2,300 + ¥990 + ¥3,100 = <b>¥6,390</b>。ヒープから読みます。');
      }, wait: 3600 },
      { line: [7, 8, 9], say: 'クエリ 2 は created_at だけで絞り込みます。一致するエントリは顧客をまたいで<b>散らばって</b>いるので、探索できる 1 つの範囲がありません。', run: function (a) {
        ciPaint(a, { q: CI_Q2T, amber: CI_Q2 });
        H.say(a, 'dbi-ci-n', 'red', 'データベースはインデックス全体（またはテーブル全体）を読んで絞り込むしかありません: 8 エントリ中 6 件が一致し、ばらばらです。');
      }, wait: 3800 },
      { line: [7, 8, 9], say: 'これが<b>左端一致（leftmost prefix）</b>のルールです。customer_id、または customer_id と created_at では探索できますが、created_at だけではできません。', run: function (a) {
        ciPaint(a, { q: CI_Q2T, amber: CI_Q2, heap: false }, ['dbi-ci-rule']);
        H.say(a, 'dbi-ci-n', 'purple', '日付だけのクエリには、(created_at) のインデックスを別に追加します。');
      }, wait: 3800 },
      { line: [1, 2, 3], say: '列の順番のルール: <b>等価条件</b>の列を先に、<b>範囲</b>の列を最後に置きます。(created_at, customer_id) だと、クエリ 1 は 11 月 1 日以降の全エントリを読んで絞り込むことになります。', run: function (a) {
        ciPaint(a, { q: CI_Q1T, hits: CI_Q1, dimRest: true, heap: false }, ['dbi-ci-rule']);
        H.say(a, 'dbi-ci-n', 'blue', '1 列目に範囲条件があると、その後ろの列では探索できません。');
      }, wait: 4000 },
      { line: [10, 11, 12, 13], say: '<b>カバリングインデックス</b>は <b>total</b> もリーフに持ちます（INCLUDE）。値がキーのすぐ隣にあります。', run: function (a) {
        ciPaint(a, { q: '', cover: true });
        H.say(a, 'dbi-ci-n', 'blue', 'INCLUDE 列は格納されますが並べ替えには使われません。PostgreSQL（11 以降）と SQL Server に INCLUDE があります。MySQL では代わりにキーに列を加えます。');
      }, wait: 3800 },
      { line: [14, 15], say: 'クエリ 3 が必要なのは顧客 7 の created_at と total だけです。すべてインデックスにあるので<b>インデックスオンリースキャン</b>になり、テーブルには行きません。', run: function (a) {
        ciPaint(a, { q: CI_Q3T, hits: CI_Q3, cover: true, dimRest: true, heapDim: true });
        H.say(a, 'dbi-ci-n', 'green', '4 エントリ、ヒープは 0 ページ。（PostgreSQL は行が可視であることを確かめるため、可視性マップを確認することがあります。）');
      }, wait: 3800 },
      { line: 15, say: 'インデックスは<b>クエリ</b>から設計しましょう: 等価条件を先に、範囲を最後に、返す列は INCLUDE。そして、どのインデックスも書き込みのたびに余分な仕事になることを忘れずに。', run: function (a) {
        ciPaint(a, { q: CI_Q3T, hits: CI_Q3, cover: true, dimRest: true, heapDim: true }, ['dbi-ci-moral']);
        H.say(a, 'dbi-ci-n', 'amber', '良い複合インデックス 1 つで、単一列のインデックス 2〜3 個を置き換えられることがよくあります。');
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
    return mv.I(id, 20, y, '<div class="hd">' + title + '</div><div class="dbi-kv"><i>スナップショット</i><b id="' + id + 's">–</b></div><div class="dbi-kv"><i>A の読み取り</i><b id="' + id + 'r">–</b></div>', { w: 330, cls: 'card ' + tn });
  };
  var mvVer = function (id, y, v) {
    return mv.I(id, 420, y, '<div class="hd">行 A · バージョン <span id="' + id + 'n"></span></div>' +
      '<div class="dbi-kv"><i>balance</i><b>' + v.val + '</b></div>' +
      '<div class="dbi-kv"><i>xmin（作成者）</i><b>' + v.xmin + '</b></div>' +
      '<div class="dbi-kv"><i>xmax（終了者）</i><b id="' + id + 'x">–</b></div>', { w: 360, cls: 'card gray' });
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
    level: 'mid', id: 'mvcc', title: 'MVCC: 読み手は書き手を待たない', pillar: 'トランザクション', file: 'mvcc.py',
    tag: '<b>多版型同時実行制御</b>では、UPDATE は行の<b>新しいバージョン</b>を書きます。各トランザクションは自分の<b>スナップショット</b>から見えるバージョンを読むので、読み手と書き手は互いをブロックしません。',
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
      mv.I('dbi-mv-c', 20, 10, '<span class="dbi-lbl">コミット済みトランザクション</span> <b id="dbi-mv-ct" style="font:700 14px var(--mono)">{}</b>', {}) +
      mvTx('dbi-mv-t200', 40, 'T200 · 月次レポート', 'blue') +
      mvTx('dbi-mv-t201', 146, 'T201 · 振替（UPDATE）', 'amber') +
      mvTx('dbi-mv-t202', 252, 'T202 · 後から開始', 'purple') +
      mvVer('dbi-mv-v1', 40, MV_V1) + mvVer('dbi-mv-v2', 186, MV_V2) +
      mv.note('dbi-mv-n', 420, 334, 360) +
      mv.moral('dbi-mv-moral', 400, '書き手はバージョンを追加し、各読み手は自分のスナップショットが許すバージョンを見る'),
    steps: [
      { line: [0, 1], say: '口座 A の残高は 500 で、<b>バージョン 1</b> として保存されています。作ったのはトランザクション 100 で、コミット済みです: <b>xmin = 100</b>、xmax はまだありません。', run: function (a) {
        mvPaint(a, { committed: [100] });
        H.say(a, 'dbi-mv-n', 'blue', 'これが PostgreSQL の方式です。どの行バージョンも、それを作ったトランザクションと終わらせたトランザクションの ID を持っています。');
      }, wait: 3600 },
      { line: [2, 3, 11], say: 'T200 が長い月次レポートを始めます。<b>スナップショット</b>を取ります。その時点でコミット済みのトランザクションの一覧、{100} です。', run: function (a) {
        mvPaint(a, { committed: [100], t200: { s: '{100}' }, glow: ['dbi-mv-t200'] });
        H.say(a, 'dbi-mv-n', 'blue', 'REPEATABLE READ では、T200 は終わるまでこのスナップショットを使い続けます。');
      }, wait: 3400 },
      { line: [12, 13], say: 'T201 が A を 420 に更新します。バージョン 1 を<b>上書きはしません</b>。バージョン 1 の <b>xmax = 201</b> を設定し、xmin = 201 の<b>バージョン 2</b> を追加します。', run: function (a) {
        mvPaint(a, { committed: [100], v2: true, v1x: 201, t200: { s: '{100}' }, t201: { s: 'writes' }, v2t: 'amber', glow: ['dbi-mv-t201', 'dbi-mv-v2'] });
        H.say(a, 'dbi-mv-n', 'amber', '同じ行の 2 つのバージョンが並んで存在しています。');
      }, wait: 3800 },
      { line: 14, say: 'T201 が<b>コミット</b>します。201 がコミット済み一覧に加わります。待たされた読み手はおらず、T201 もレポートを待ちませんでした。', run: function (a) {
        mvPaint(a, { committed: [100, 201], v2: true, v1x: 201, t200: { s: '{100}' }, t201: { s: 'committed' }, v2t: 'green' });
        H.say(a, 'dbi-mv-n', 'green', 'ロック方式のエンジンなら、レポートと振替は互いの後ろに並んで待つことになります。');
      }, wait: 3400 },
      { line: [4, 5, 6, 7, 15], say: 'T200 が A を読みます。バージョン 1 は可視です: 作成は 100（スナップショット内）、終了は 201（スナップショットに<b>ない</b>）。バージョン 2 は不可視。T200 には <b>500</b> が見えます。', run: function (a) {
        mvPaint(a, { committed: [100, 201], v2: true, v1x: 201, t200: { s: '{100}', r: String(MV_R200[0]) }, t201: { s: 'committed' }, v1t: 'green', v2t: 'gray', glow: ['dbi-mv-t200', 'dbi-mv-v1'] });
        H.say(a, 'dbi-mv-n', 'green', 'データが変わっている最中でも、レポートは開始時点の一貫した姿を得られます。');
      }, wait: 4000 },
      { line: [16, 17], say: 'T202 はコミットの後に始まり、スナップショットは {100, 201} です。バージョン 1 は見える 201 が終わらせており、バージョン 2 が可視です。T202 には <b>420</b> が見えます。', run: function (a) {
        mvPaint(a, { committed: [100, 201], v2: true, v1x: 201, t200: { s: '{100}', r: '500' }, t201: { s: 'committed' }, t202: { s: '{100, 201}', r: String(MV_R202[0]) }, v1t: 'gray', v2t: 'green', glow: ['dbi-mv-t202', 'dbi-mv-v2'] });
        H.say(a, 'dbi-mv-n', 'purple', '2 つのトランザクション、同じ行、同じ瞬間なのに答えが違う。そしてどちらも自分のスナップショットにとっては正しいのです。');
      }, wait: 4000 },
      { line: [18, 19], say: 'T200 が終わると、バージョン 1 を見られるスナップショットはもうありません。<b>デッド</b>バージョンになり、ページの場所を取ったままです。', run: function (a) {
        mvPaint(a, { committed: [100, 201], v2: true, v1x: 201, t202: { s: '{100, 201}', r: '420' }, v1t: 'red', v2t: 'green', v1dim: true });
        H.say(a, 'dbi-mv-n', 'red', 'UPDATE のたびにデッドバージョンが 1 つ残ります。忙しいテーブルではたくさんできます。');
      }, wait: 3600 },
      { line: 19, say: '<b>VACUUM</b>（PostgreSQL）がデッドバージョンを取り除き、その場所を再利用できるようにします。MySQL InnoDB は古いバージョンを <b>UNDO ログ</b>に置き、代わりにパージします。', run: function (a) {
        mvPaint(a, { committed: [100, 201], v2: true, v1x: 201, t202: { s: '{100, 201}', r: '420' }, v1t: 'red', v2t: 'green', v1dim: true });
        H.say(a, 'dbi-mv-n', 'blue', 'autovacuum がこれをバックグラウンドで実行します。取り除けるのは、<b>開いているどのスナップショット</b>も必要としないバージョンだけです。');
      }, wait: 3800 },
      { line: 11, say: '落とし穴: 何時間も開いたままのトランザクションは古いスナップショットを持ち続けるので、<b>それより新しいデッドバージョンはどれも取り除けません</b>。テーブルが肥大化します。（実践レッスン参照。）', run: function (a) {
        mvPaint(a, { committed: [100, 201], v2: true, v1x: 201, t200: { s: '{100}', r: '500' }, t202: { s: '{100, 201}', r: '420' }, v1t: 'amber', v2t: 'green', glow: ['dbi-mv-t200'] });
        H.say(a, 'dbi-mv-n', 'amber', 'トランザクションは短く。特にレポートや管理用のセッションは。');
      }, wait: 3800 },
      { line: [15, 17], say: '書き手は読み手をブロックせず、読み手も書き手をブロックしません。ただし<b>同じ行</b>への 2 つの書き手は、今もお互いを待ちます。', run: function (a) {
        mvPaint(a, { committed: [100, 201], v2: true, v1x: 201, t200: { s: '{100}', r: '500' }, t202: { s: '{100, 201}', r: '420' }, v1t: 'green', v2t: 'green' }, ['dbi-mv-moral']);
        a.hide('dbi-mv-n');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'btree-split': {
      facts: [['ページ分割', '満杯のページを 2 つに分け、区切りキーを親に追加する。'],
        ['バランス', '木はルートでしか伸びないので、すべてのリーフが同じ深さに保たれる。'],
        ['フィルファクター', '後の挿入のための余地を残すよう、わざとページの埋まり具合を抑える割合（例: 90%）。'],
        ['UUID v7', 'タイムスタンプで始まる新しい UUID 形式。新しい ID がおおよそ順番に並ぶ。']],
      pitfalls: ['巨大なテーブルでのランダムな主キー: 挿入がインデックスのあちこちのページに触れ、キャッシュヒット率が下がる。',
        '削除でインデックスが自動的に縮むと思うこと: 空き領域は再利用されるが、再構築するまでインデックスは大きいままのことがある。',
        'どこでも低いフィルファクターを使うこと: 分割は減るが、スキャンのたびに読むページが増える。'],
      uses: ['挿入の多いテーブルの ID 型（bigint シーケンス、UUID v4、UUID v7）を選ぶとき。',
        '肥大化したインデックスをメンテナンス時間に再構築するとき（PostgreSQL の REINDEX、MySQL の OPTIMIZE TABLE）。'],
      interview: [{ q: 'B-tree はどうやって高くなりますか？', a: 'ルートが分割されたときだけ。その上に新しいルートが作られ、すべてのリーフが同時に 1 段深くなる。' },
        { q: 'ランダムな UUID の主キーが挿入性能を落とすことがあるのはなぜですか？', a: '挿入ごとにランダムなリーフに入るため、多くのインデックスページをメモリに置く必要があり、あちこちで分割が起きる。連番のキーなら挿入は右端のリーフに集まる。' }]
    },
    'query-planner': {
      facts: [['コストベースオプティマイザ', '候補のプランにコストモデルで値段を付け、見積もりが最も安いものを選ぶ。'],
        ['選択率', '条件で残る行の割合。行数の見積もりを決める。'],
        ['統計情報', '行数、異なり数、最頻値、ヒストグラム。ANALYZE で更新される。'],
        ['EXPLAIN ANALYZE', 'クエリを実行し、推定と実際の行数・時間付きでプランを表示する。']],
      pitfalls: ['悪いプランの原因である見積もりを直さず、ヒントでインデックスを強制すること。',
        '本番で DELETE や UPDATE に EXPLAIN ANALYZE をかけること: 文が本当に実行される（トランザクションで包んでロールバックする）。',
        '小さな開発用データベースでプランを試すこと: そこでは常にフルスキャンが最安になる。'],
      uses: ['データ投入やバージョンアップの後にクエリが遅くなった理由を探すとき。',
        '大きなテーブルに作る前に、新しいインデックスが使われるかどうかを判断するとき。'],
      interview: [{ q: 'インデックスがあるのにプランナーが使わないのはなぜですか？', a: '条件に当てはまる行が多すぎて、ランダムなページ取得の推定コストが 1 回の順次スキャンより高いから。あるいは統計情報が間違っているから。' },
        { q: 'EXPLAIN ANALYZE の出力で最初に比べるべきものは何ですか？', a: '各ノードの推定行数と実際の行数: 大きな差が、プランナーが誤った場所を示す。' }]
    },
    'composite-index': {
      facts: [['複合インデックス', '複数の列にまたがる 1 つのインデックス。1 列目で並び、次の列で並ぶ。'],
        ['左端一致（leftmost prefix）', 'インデックスは先頭から連続する列でしか探索できない。'],
        ['カバリングインデックス', 'クエリに必要な列をすべて持ち、インデックスオンリースキャンを可能にする。'],
        ['INCLUDE', 'リーフに追加の列を、並べ替えには使わずに格納する（PostgreSQL 11 以降、SQL Server）。']],
      pitfalls: ['範囲の列を先にすること: (created_at, customer_id) では、1 人の顧客の最近の注文を探索できない。',
        '(a)、(a, b)、(a, b, c) を別々に作ること: 最後の 1 つで前の 2 つも賄える。',
        '巨大な INCLUDE でなんでもカバーすること: インデックスがテーブルのほぼコピーになる。'],
      uses: ['ネットショップや銀行アプリの「ある顧客の最新の注文」画面。',
        '列の多いテーブルから数列だけ読むレポートの高速化。'],
      interview: [{ q: 'WHERE a = ? AND b > ? では、インデックスの先頭にどの列を置きますか？', a: '等価条件の列 a。次に b を置くと、一致するものが連続した 1 つの範囲になる。' },
        { q: 'インデックスオンリースキャンとは何ですか？', a: 'インデックスが必要な列をすべてカバーしているため、テーブルの行を読まずにインデックスだけで答えるプラン。' }]
    },
    'mvcc': {
      facts: [['MVCC', '行の複数のバージョンを保ち、読み手がロックなしで一貫したスナップショットを見られるようにする。'],
        ['xmin / xmax', 'PostgreSQL のフィールド: 行バージョンを作ったトランザクションと終わらせたトランザクション。'],
        ['スナップショット', '読み手にとって、どのトランザクションをコミット済みとみなすか。'],
        ['VACUUM / パージ', 'どのスナップショットからも見えなくなったバージョンのバックグラウンド掃除。']],
      pitfalls: ['トランザクションを開いたままにすること（idle in transaction）: デッドバージョンがたまり、テーブルが肥大化する。',
        'MVCC があらゆる異常を防ぐと思うこと: 2 つの書き手で、更新の消失やライトスキューは今も起こりうる（上級）。',
        '1 つの熱い行を激しく更新すると、多くのバージョンと大量の掃除作業が生まれる。'],
      uses: ['アプリが書き込みを続ける中で動く長いレポート。',
        '一貫性のあるバックアップ（pg_dump はダンプ全体で 1 つのスナップショットを使う）。'],
      interview: [{ q: '読み手は書き手をブロックせずに、どうやって古い値を見られるのですか？', a: '書き手は新しいバージョンを作る。読み手のスナップショットからは古いバージョンが見え続け、それはどのスナップショットにも不要になるまで残る。' },
        { q: '長時間のトランザクションがテーブルの肥大化を招くのはなぜですか？', a: 'その古いスナップショットが必要としうるバージョンは掃除で取り除けないので、デッドバージョンがたまっていく。' }]
    }
  });
})();
