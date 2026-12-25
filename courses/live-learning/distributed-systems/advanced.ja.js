/* Distributed Systems track: Advanced lessons (level 'adv'): quorums, partitions and CAP with eventual
 * consistency, consensus with Raft.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with at()).
 * Every step calls D(a, k), which paints the full end state of step k, so jumping lands on the same picture
 * as playback. Every class and id starts with tdistribute- (CSS: core.css shared + advanced.css).
 * People, companies and figures are fictional examples. Numbers on stage come from the fixed data below;
 * a check throws if they drift. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tdistribute-';
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: P + 'note gray hidden' }); };
  var note = function (a, id, t, html) { a.show(id); tone(a, id, t); a.text(id + 't', html); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var painter = function (all) {
    return function (a, shown) {
      var on = shown.filter(Boolean);
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
  };
  var finder = function (code) {
    return function () {
      var out = [];
      [].slice.call(arguments).forEach(function (t) {
        var i = code.findIndex(function (l) { return l.indexOf(t) >= 0; });
        if (i < 0) throw new Error('distributed-systems: no code line ' + t);
        out.push(i);
      });
      return out;
    };
  };
  var S = [];

  /* ======================= 7. Quorums: N, W and R ======================= */
  var QN = 3, QW = 2, QR = 2;
  var Q5 = [[3, 3], [5, 1], [1, 5], [2, 2]].map(function (o) { return { w: o[0], r: o[1], ok: o[0] + o[1] > 5, wd: 5 - o[0], rd: 5 - o[1] }; });
  if (!(QW + QR > QN) || Q5.map(function (o) { return [o.ok ? 1 : 0, o.wd, o.rd].join(''); }).join() !== '122,104,140,033') throw new Error('ds-quorums: data');
  var qrCode = [
    '# Tsuki KV · N copies, W to write, R to read',
    'N, W, R = 3, 2, 2',
    'replicas = [{"v": 1}, {"v": 1}, {"v": 1}]',
    '',
    'def write(version, alive):',
    '    acks = 0',
    '    for r in alive:                  # send to all, count replies',
    '        r["v"] = version; acks += 1',
    '        if acks >= W: return "OK"    # the rest catch up later',
    '    return "FAIL"',
    '',
    'def read(chosen):',
    '    seen = [r["v"] for r in chosen[:R]]',
    '    newest = max(seen)               # highest version wins',
    '    for r in chosen[:R]:',
    '        r["v"] = newest              # read repair',
    '    return newest',
    '',
    'print(W + R > N)   # True: every read set meets every write set',
    'for w, r in [(3, 3), (5, 1), (1, 5), (2, 2)]:    # N = 5',
    '    print(w, r, w + r > 5, "write survives", 5 - w, "down")'
  ];
  var qrAt = finder(qrCode);
  var qrRep = range(3).map(function (i) { return P + 'k-r' + i; });
  var qrWire = range(3).map(function (i) { return P + 'k-l' + i; });
  var qrAll = [P + 'k-co', P + 'k-n', P + 'k-ov', P + 'k-tb', P + 'k-moral'].concat(qrRep, qrWire);
  var qrPaint = painter(qrAll);
  var qrD = function (a, k) {
    var shown = [P + 'k-co'].concat(qrRep, qrWire);
    /* per replica: version, tone, extra label, down */
    var v = [1, 1, 1], t = ['gray', 'gray', 'gray'], ex = ['', '', ''], dn = [false, false, false], co = 'N = 3 · W = 2 · R = 2', cot = 'blue';
    var wt = ['', '', ''];
    if (k >= 1) { v = [2, 2, 1]; }
    if (k === 1) { t = ['green', 'green', 'amber']; ex = ['ack', 'ack', '遅い']; co = 'v2 を書き込み: ack 2 ≥ W → <b>OK</b>'; }
    if (k === 2) { t = ['gray', 'blue', 'blue']; ex = ['', '読み取り', '読み取り']; co = '読み取り: v2 と v1 → <b>v2</b> を返す'; }
    if (k === 3) { t = ['purple', 'green', 'blue']; ex = ['書き込み先', '書き込み + 読み取り', '読み取り先']; co = 'W + R = 4 > N = 3'; }
    if (k === 4) { v = [2, 2, 2]; t = ['gray', 'gray', 'green']; ex = ['', '', '修復済み']; co = 'リードリペア: r3 ← v2'; cot = 'green'; }
    if (k === 5) { v = [3, 2, 2]; t = ['green', 'gray', 'red']; ex = ['v3 を書き込み', '', '読み取り: v2（古い）']; co = 'W = 1 · R = 1 → 1 + 1 ≤ 3'; cot = 'red'; }
    if (k === 6) { v = [2, 2, 2]; t = ['green', 'green', 'red']; ex = ['', '', '停止']; dn[2] = true; co = '3 台中 2 台が稼働 → 読み書き OK'; cot = 'green'; }
    if (k >= 7) { v = [2, 2, 2]; }
    qrRep.forEach(function (id, i) {
      a.text(id + 'v', 'x = v' + v[i] + (ex[i] ? ' · ' + ex[i] : ''));
      tone(a, id, t[i]);
      if (dn[i]) a.add(id, P + 'down'); else a.rm(id, P + 'down');
      a.rm(qrWire[i], P + 'red ' + P + 'green ' + P + 'blue');
      var wc = k === 1 && i < 2 ? 'green' : (k === 2 && i > 0) ? 'blue' : k === 5 && i === 0 ? 'green' : k === 5 && i === 2 ? 'red' : wt[i];
      if (wc) a.add(qrWire[i], P + wc);
    });
    a.text(P + 'k-cov', co); tone(a, P + 'k-co', cot);
    if (k === 3) shown.push(P + 'k-ov');
    if (k === 7 || k === 8) shown.push(P + 'k-tb');
    var nt = [
      ['blue', 'Tsuki KV はキーごとに <b>N = 3</b> 個のコピーを持ちます。書き込みは <b>W</b> 個のコピーに届く必要があり、読み取りは <b>R</b> 個のコピーに問い合わせます。'],
      ['green', 'v2 の書き込みは 3 台すべてに送られます。2 台がすぐ応答して W = 2 を満たすので、クライアントは OK を受け取ります。r3 は遅く、まだ v1 のままです。'],
      ['blue', '読み取りは R = 2 個のコピーに聞きます。r2 は v2、r3 は v1 と答えます。値はすべて<b>バージョン</b>を持つので、最新のものが勝ちます。'],
      null,
      ['green', '読み手は r3 が遅れていることに気づき、v2 を書き戻しました。これが<b>リードリペア</b>です。コピーは読まれるたびに修復されます。'],
      ['red', 'W = 1、R = 1 では 1 + 1 は 3 を超えません。読み取りが r3 だけに当たると新しい値を見逃します。速いけれど<b>古い</b>値です。'],
      ['green', 'W = R = 2 に戻します。コピーが 1 つ落ちても読み書きは動きます。2 つ落ちると、どちらも止まります。'],
      ['purple', 'N = 5 ならバランスを調整できます。W + R &gt; 5 なら読み取りは新鮮で、残りの数が何台まで落ちてよいかを表します。'],
      ['amber', 'クォーラムがすべてではありません。同時の 2 つの書き込みや、代理ノードを使う「スロッピー」クォーラムでは、まだ意外な結果が起こります。厳密な順序が必要ならコンセンサスを使います（次のレッスン）。']
    ];
    if (k <= 8 && nt[k]) { shown.push(P + 'k-n'); note(a, P + 'k-n', nt[k][0], nt[k][1]); }
    if (k >= 8) shown.push(P + 'k-moral');
    qrPaint(a, shown);
  };
  S.push({
    level: 'adv', id: 'ds-quorums', title: 'クォーラム: N、W、R', pillar: '一貫性', file: 'quorum.py',
    tag: 'N 個のコピーに対し、<b>W</b> 個に書き、<b>R</b> 個から読みます。<b>W + R &gt; N</b> なら、どの読み取りも最新の書き込みを持つコピーに少なくとも 1 つ出会います。',
    code: qrCode.join('\n'),
    html: svg(qrRep.map(function (id, i) { return wire(qrWire[i], 'M 192 196 L 326 ' + (68 + i * 120), { cls: 'drawn hidden' }); }).join('')) +
      I(P + 'k-co', 20, 150, '<div class="hd">コーディネーター</div><div class="' + P + 'val" id="' + P + 'k-cov">–</div>', { w: 172, cls: 'card blue ' + P + 'node hidden' }) +
      qrRep.map(function (id, i) {
        return I(id, 330, 30 + i * 120, '<div class="hd">レプリカ r' + (i + 1) + '</div><div class="' + P + 'val" id="' + id + 'v">–</div>', { w: 210, cls: 'card gray ' + P + 'node hidden' });
      }).join('') +
      noteBox(P + 'k-n', 566, 36, 216) +
      I(P + 'k-ov', 566, 36, '<div class="hd">なぜ成り立つか</div><div class="' + P + 'sub">書き込み先 {r1, r2} · 読み取り先 {r2, r3}</div><div class="' + P + 'val">r2 が共通</div>' +
        '<div class="' + P + 'sub">W + R &gt; N なら、3 個のうち任意の 2 個と別の任意の 2 個は必ず重なります</div>', { w: 216, cls: 'card purple ' + P + 'node hidden' }) +
      I(P + 'k-tb', 566, 170, '<table><thead><tr><th>W, R</th><th>新鮮</th><th class="r">W 可</th><th class="r">R 可</th></tr></thead><tbody>' +
        Q5.map(function (o) { return '<tr class="' + (o.ok ? '' : P + 'bad') + '"><td>' + o.w + ', ' + o.r + '</td><td class="r">' + (o.ok ? 'はい' : 'いいえ') + '</td><td class="r">' + o.wd + '</td><td class="r">' + o.rd + '</td></tr>'; }).join('') +
        '</tbody></table><div class="' + P + 'sub" style="margin-top:6px">N = 5 · 「W 可」= この台数が落ちても書き込みが動く</div>', { w: 216, cls: P + 'tbl hidden' }) +
      moral(P + 'k-moral', 'W + R > N で新鮮な読み取り、N の残りで耐障害性'),
    steps: [
      { line: qrAt('N, W, R =', 'replicas ='), say: 'Tsuki KV のようなリーダーレスのストアは、複数のコピーに同時に書き込みます。3 つのレプリカはすべてキー x のバージョン 1 を持っています。', run: function (a) { qrD(a, 0); }, wait: 3200 },
      { line: qrAt('def write', 'if acks >= W'), say: 'v2 の書き込みはすべてのレプリカに送られ、<b>W = 2</b> 個の ack が届いた時点でクライアントに OK が返ります。遅いレプリカは後で追いつきます。', run: function (a) { qrD(a, 1); qrRep.slice(0, 2).forEach(function (r) { a.send(P + 'k-co', r, 'v2', 'ok'); }); }, wait: 3400 },
      { line: qrAt('def read', 'seen =', 'newest = max'), say: '読み取りは <b>R = 2</b> 個のレプリカに問い合わせます。v2 と v1 を受け取り、<b>最も新しいバージョン</b>を返します。', run: function (a) { qrD(a, 2); }, wait: 3400 },
      { line: qrAt('print(W + R > N)'), say: 'これが常に成り立つのは <b>W + R &gt; N</b> だからです。2 + 2 &gt; 3 なので、読むコピーと書いたコピーは少なくとも 1 つ共通します。', run: function (a) { qrD(a, 3); a.flash(qrRep[1]); }, wait: 3800 },
      { line: qrAt('for r in chosen', 'read repair'), say: '古い v1 を見た読み手は、v2 を r3 に書き戻します。<b>リードリペア</b>が遅れたコピーを途中で直していきます。', run: function (a) { qrD(a, 4); }, wait: 3400 },
      { line: qrAt('N, W, R ='), say: 'W = 1、R = 1 に下げると重なりがなくなります。速くなりますが、読み取りが<b>古い値</b>を返すことがあります。', run: function (a) { qrD(a, 5); a.flash(qrRep[2], 'shake'); }, wait: 3600 },
      { line: qrAt('def write', 'return "FAIL"'), say: 'クォーラムは<b>耐障害性</b>も生みます。N = 3、W = 2、R = 2 なら、レプリカが 1 つ落ちてもシステムは動き続けます。', run: function (a) { qrD(a, 6); }, wait: 3400 },
      { line: qrAt('for w, r in', 'print(w, r, w + r > 5'), say: 'コピーが 5 つなら選べます。W = 3、R = 3 は読み書きとも 2 台の故障に耐えます。W = 5、R = 1 は読み取りが速い一方、1 台でも落ちると書き込みが止まります。', run: function (a) { qrD(a, 7); }, wait: 4000 },
      { line: qrAt('print(W + R > N)'), say: 'クォーラムは 2 つの数字で、新鮮さ・速さ・耐障害性をトレードします。コピーを重ねはしますが、同時の書き込みに順序はつけません。', run: function (a) { qrD(a, 8); }, wait: 4000 }
    ]
  });

  /* ======================= 8. Partitions, CAP and eventual consistency ======================= */
  var CP_STOCK = 10, CP_SL = 3, CP_SR = 2, CP_N = 5;
  var CP_MAJ = Math.floor(CP_N / 2) + 1;
  var CP_LWW = Math.max(CP_STOCK - CP_SL, CP_STOCK - CP_SR), CP_MERGE = CP_STOCK - CP_SL - CP_SR, CP_OVER = 4 - 3 - 3;
  if (CP_MAJ !== 3 || CP_LWW !== 8 || CP_MERGE !== 5 || CP_OVER !== -2) throw new Error('ds-cap: data');
  var cpCode = [
    '# Kirin Store · a limited item, five nodes',
    'STOCK = 10',
    'left, right = ["n1", "n2", "n3"], ["n4", "n5"]   # network partition',
    '',
    'def can_write(side, n=5):',
    '    return len(side) > n // 2        # a majority: 3 of 5',
    'print(can_write(left), can_write(right))   # True False  (CP)',
    '',
    '# AP: both sides keep selling, then merge',
    'sold = {"left": 3, "right": 2}       # each side counts its own sales',
    'lww = max(STOCK - 3, STOCK - 2)      # last write wins → 8 (wrong)',
    'merged = STOCK - sum(sold.values())  # merge the operations → 5',
    'print(lww, merged)',
    '',
    'stock, sold = 4, {"left": 3, "right": 3}',
    'print(stock - sum(sold.values()))    # -2: oversold, needs a business fix'
  ];
  var cpAt = finder(cpCode);
  var cpN = range(5).map(function (i) { return P + 'p5-n' + i; });
  var CP_XY = [[30, 24], [30, 132], [30, 240], [330, 70], [330, 200]];
  var cpAll = [P + 'p5-cut', P + 'p5-n', P + 'p5-cl', P + 'p5-moral', P + 'p5-gl', P + 'p5-gr'].concat(cpN);
  var cpPaint = painter(cpAll);
  var cpD = function (a, k) {
    var shown = cpN.slice();
    var s = [10, 10, 10, 10, 10], t = ['blue', 'blue', 'blue', 'blue', 'blue'], ex = ['', '', '', '', ''];
    if (k >= 1 && k <= 4) shown.push(P + 'p5-cut', P + 'p5-gl', P + 'p5-gr');
    if (k === 2) { t = ['blue', 'blue', 'blue', 'red', 'red']; ex[3] = '書き込み拒否'; ex[4] = '書き込み拒否'; }
    if (k === 3) { s = [7, 7, 7, 10, 10]; t = ['green', 'green', 'green', 'red', 'red']; ex[0] = '3 個販売'; ex[3] = 'read-only'; ex[4] = 'read-only'; }
    if (k === 4) { s = [7, 7, 7, 8, 8]; t = ['amber', 'amber', 'amber', 'amber', 'amber']; ex[0] = '3 個販売'; ex[3] = '2 個販売'; }
    if (k === 5) { s = [8, 8, 8, 8, 8]; t = ['red', 'red', 'red', 'red', 'red']; ex[0] = '最後の書き込みが勝った'; }
    if (k === 6 || k >= 8) { s = [5, 5, 5, 5, 5]; t = ['green', 'green', 'green', 'green', 'green']; ex[0] = '10 − 3 − 2'; }
    if (k === 7) { s = [-2, -2, -2, -2, -2]; t = ['red', 'red', 'red', 'red', 'red']; ex[0] = '4 − 3 − 3'; }
    cpN.forEach(function (id, i) {
      a.text(id + 'v', '在庫 ' + (s[i] < 0 ? '−' + Math.abs(s[i]) : s[i]) + (ex[i] ? ' · ' + ex[i] : ''));
      tone(a, id, t[i]);
    });
    var cl = { 2: 'n4 で購入 → <b>エラー</b>: 過半数なし', 3: 'n1 で購入 → OK（5 台中 3 台）', 4: '両側とも OK と返す' };
    if (cl[k]) { shown.push(P + 'p5-cl'); a.text(P + 'p5-clv', cl[k]); tone(a, P + 'p5-cl', k === 2 ? 'red' : k === 3 ? 'green' : 'amber'); }
    var nt = [
      ['blue', 'Kirin Store は限定商品の在庫数を<b>5 つのノード</b>に持っています。全コピーが一致: 残り 10 個。'],
      ['red', 'スイッチが故障: <b>ネットワーク分断</b>です。両グループとも動いていますが、互いに通信できません。システムは選択を迫られます。'],
      ['red', '<b>一貫性を選ぶ（CP）:</b> 小さい側（5 台中 2 台）は過半数がないので書き込みを拒否します。そちらの顧客にはエラーが表示されます。'],
      ['green', '大きい側（5 台中 3 台）は過半数があるので販売を続けます: 在庫 7。答えはすべて正しいものの、システムの一部は<b>使えません</b>。'],
      ['amber', '<b>可用性を選ぶ（AP）:</b> 両側が注文を受け付けます。左で 3 個、右で 2 個売れました。コピーは<b>食い違い</b>ます: 7 と 8。'],
      ['red', 'ネットワークが復旧します。<b>最後の書き込みが勝つ</b>方式でマージすると、結果は 7 か 8。どちらも誤りで、実際には 5 個売れています。'],
      ['green', '合計ではなく<b>操作</b>をマージします。各側は自分の販売数を記録していました: 10 − 3 − 2 = 5。全コピーが<b>収束</b>します。これが結果整合性です（CRDT のカウンターがまさにこれを行います）。'],
      ['red', 'AP にはビジネス上のコストがあります。残り 4 個のとき両側で 3 個ずつ売ると在庫 −2。誰かが謝罪・取り寄せ・返金をしなければなりません。そのルールは<b>ビジネス側と一緒に</b>決めます。'],
      ['purple', 'CAP が当てはまるのは分断の<b>最中</b>だけです。それ以外のときは、遅延と一貫性のトレードオフです（PACELC）。他のコピーを待つほど遅くなります。']
    ];
    if (k <= 8) { shown.push(P + 'p5-n'); note(a, P + 'p5-n', nt[k][0], nt[k][1]); }
    if (k >= 9) shown.push(P + 'p5-moral');
    cpPaint(a, shown);
  };
  S.push({
    level: 'adv', id: 'ds-cap', title: '分断、CAP、結果整合性', pillar: '一貫性', file: 'cap.py',
    tag: 'ネットワークが分かれると、システムは一部のリクエストを<b>拒否</b>する（一貫性）か、<b>受け付けて</b>後でマージする（可用性・結果整合性）かのどちらかです。',
    code: cpCode.join('\n'),
    html: cpN.map(function (id, i) {
      return I(id, CP_XY[i][0], CP_XY[i][1], '<div class="hd">ノード n' + (i + 1) + '</div><div class="' + P + 'val" id="' + id + 'v">–</div>', { w: 190, cls: 'card blue ' + P + 'node hidden' });
    }).join('') +
      I(P + 'p5-cut', 268, 14, '', { w: 4, h: 310, cls: P + 'cut hidden' }) +
      I(P + 'p5-gl', 30, 330, '多数派の側 · 5 台中 3 台', { cls: 'label hidden' }) +
      I(P + 'p5-gr', 330, 330, '少数派の側 · 5 台中 2 台', { cls: 'label hidden' }) +
      I(P + 'p5-cl', 330, 14, '<div class="' + P + 'val" id="' + P + 'p5-clv">–</div>', { w: 190, cls: 'card gray ' + P + 'node hidden', style: 'padding:6px 10px' }) +
      noteBox(P + 'p5-n', 546, 36, 236) +
      moral(P + 'p5-moral', '分断時は、拒否して正しさを守るか、受け付けて後でマージするか'),
    steps: [
      { line: cpAt('STOCK = 10'), say: '5 つのノードが限定商品の在庫数を共有しています。ネットワークが正常な間は、どのコピーも 10 です。', run: function (a) { cpD(a, 0); }, wait: 3000 },
      { line: cpAt('left, right ='), say: '<b>ネットワーク分断</b>がクラスタを 3 ノードと 2 ノードに分けます。誰もクラッシュしていません。ただメッセージが届かなくなっただけです。', run: function (a) { cpD(a, 1); a.flash(P + 'p5-cut'); }, wait: 3400 },
      { line: cpAt('def can_write', 'return len(side) > n // 2'), say: '<b>CP</b> システムは過半数がある側でのみ書き込みを受け付けます。2 ノード側は拒否します。正しいものの、そちらの顧客には使えません。', run: function (a) { cpD(a, 2); a.flash([cpN[3], cpN[4]], 'shake'); }, wait: 3800 },
      { line: cpAt('print(can_write'), say: '3 ノード側は過半数があり、販売を続けます。分断が直ると、少数派は多数派をそのままコピーします。', run: function (a) { cpD(a, 3); }, wait: 3400 },
      { line: cpAt('# AP:', 'sold = {"left": 3'), say: '<b>AP</b> システムは両側を開けたままにします。左で 3 個、右で 2 個売れ、コピーはずれていきます。', run: function (a) { cpD(a, 4); }, wait: 3400 },
      { line: cpAt('lww ='), say: '復旧後、コピーは<b>マージ</b>しなければなりません。最後の書き込みが勝つ方式は一方の合計を残し、もう一方の販売を捨ててしまいます。', run: function (a) { cpD(a, 5); a.flash(cpN, 'shake'); }, wait: 3600 },
      { line: cpAt('merged =', 'print(lww, merged)'), say: '<b>操作</b>をマージすれば、どのノードでも正しい答え 5 になります。しばらく食い違っても最後に収束するコピーは<b>結果整合性</b>を持つといいます。', run: function (a) { cpD(a, 6); }, wait: 4000 },
      { line: cpAt('stock, sold = 4', 'print(stock - sum'), say: 'ただし可用性を選ぶと、存在しない物まで売れてしまいます。残り 4 個で両側が 3 個ずつ売ると −2。これはコードだけでなく<b>ビジネスルール</b>が必要です。', run: function (a) { cpD(a, 7); }, wait: 4000 },
      { line: cpAt('# Kirin Store'), say: 'CAP は分断の瞬間の話です。普段のトレードオフは速さで、待つコピーが 1 つ増えるごとに<b>遅延</b>が増えます。', run: function (a) { cpD(a, 8); }, wait: 3600 },
      { line: cpAt('def can_write', 'merged ='), say: '機能ごとに選びます。在庫や決済は CP が多く、カート・いいね・カウンターは良いマージ方法を持つ AP が多いです。', run: function (a) { cpD(a, 9); }, wait: 3600 }
    ]
  });

  /* ======================= 9. Consensus with Raft ======================= */
  var RF_N = 5, RF_MAJ = Math.floor(RF_N / 2) + 1;
  var RF_TO = [0, 210, 260, 168, 285];                  /* example election timeouts in ms (s1 is the leader) */
  var RF_FIRST = RF_TO.slice(1).indexOf(Math.min.apply(null, RF_TO.slice(1))) + 1;
  var RF_TOL = [3, 4, 5, 7].map(function (n) { return n - (Math.floor(n / 2) + 1); });
  if (RF_MAJ !== 3 || RF_FIRST !== 3 || RF_TOL.join() !== '1,1,2,3' ||
    RF_TO.slice(1).some(function (v) { return v < 150 || v > 300; })) throw new Error('ds-raft: data');
  var rfCode = [
    '# Raft in brief · 5 servers',
    'import random',
    'N = 5',
    'MAJORITY = N // 2 + 1                       # 3',
    '',
    'def election_timeout():',
    '    return random.uniform(0.150, 0.300)     # seconds, differs per server',
    '',
    'def on_timeout(me):',
    '    me.term += 1; me.role = "candidate"',
    '    votes = 1                                # it votes for itself',
    '    for peer in me.peers:',
    '        if peer.request_vote(me.term, me.last_log): votes += 1',
    '    if votes >= MAJORITY:',
    '        me.role = "leader"                   # starts heartbeats',
    '',
    'def replicate(leader, entry):',
    '    leader.log.append(entry)                 # not committed yet',
    '    acks = 1 + sum(p.append(entry) for p in leader.peers)',
    '    if acks >= MAJORITY:',
    '        leader.commit_index = len(leader.log)   # safe: apply and reply',
    '',
    'for n in (3, 4, 5, 7):',
    '    print(n, "tolerates", n - (n // 2 + 1), "failures")   # 1 1 2 3'
  ];
  var rfAt = finder(rfCode);
  var rfS = range(5).map(function (i) { return P + 'rf-s' + i; });
  var RF_XY = [[215, 14], [400, 110], [340, 258], [90, 258], [30, 110]];
  var rfAll = [P + 'rf-n', P + 'rf-cl', P + 'rf-tb', P + 'rf-moral'].concat(rfS);
  var rfPaint = painter(rfAll);
  var rfD = function (a, k) {
    var shown = rfS.slice();
    /* role, term, log text, tone, down, timer % */
    var st = rfS.map(function (id, i) { return { role: i === 0 ? 'リーダー' : 'フォロワー', term: 1, log: '1–5', t: i === 0 ? 'purple' : 'blue', dn: false, tm: '' }; });
    if (k === 1) rfS.forEach(function (id, i) { if (i) st[i].tm = 'タイマー ' + RF_TO[i] + ' ms'; });
    if (k >= 2) { st[0].dn = true; st[0].t = 'red'; st[0].role = '停止'; }
    if (k === 2) rfS.forEach(function (id, i) { if (i) { st[i].tm = i === RF_FIRST ? 'タイマー 0 ms: 発火！' : 'タイマー ' + (RF_TO[i] - RF_TO[RF_FIRST]) + ' ms 残り'; } });
    if (k === 2) st[RF_FIRST].t = 'amber';
    if (k === 3) { st[RF_FIRST].role = '候補者'; st[RF_FIRST].term = 2; st[RF_FIRST].t = 'amber'; st[RF_FIRST].tm = '得票 1（自分）'; }
    if (k >= 4) {
      st[RF_FIRST].role = 'リーダー'; st[RF_FIRST].t = 'purple';
      rfS.forEach(function (id, i) { if (i) st[i].term = 2; });
    }
    if (k === 4) { st[RF_FIRST].tm = '得票 4 ≥ 3'; [1, 2, 4].forEach(function (i) { st[i].tm = 's4 に投票'; st[i].t = 'green'; }); }
    if (k === 5) st[RF_FIRST].log = '1–5, <b>6?</b>';
    if (k === 6) { st[RF_FIRST].log = '1–6 ✓'; [1, 2].forEach(function (i) { st[i].log = '1–6'; st[i].t = 'green'; }); st[4].log = '1–5（遅い）'; }
    if (k >= 7) [1, 2, 3, 4].forEach(function (i) { st[i].log = '1–6'; });
    if (k >= 7) st[RF_FIRST].log = '1–6 ✓';
    if (k >= 8) { st[0] = { role: 'フォロワー', term: 2, log: '1–6', t: 'blue', dn: false, tm: k === 8 ? 'term 2 を確認: 退く' : '' }; }
    rfS.forEach(function (id, i) {
      var x = st[i];
      a.text(id + 'h', 's' + (i + 1) + ' · ' + x.role);
      a.text(id + 'v', 'term ' + x.term + ' · ログ ' + x.log + (x.tm ? '<br>' + x.tm : ''));
      tone(a, id, x.t);
      if (x.dn) a.add(id, P + 'down'); else a.rm(id, P + 'down');
    });
    if (k >= 5 && k <= 7) {
      shown.push(P + 'rf-cl');
      a.text(P + 'rf-clv', k === 5 ? 'SET x = 7 → 待機中' : 'SET x = 7 → <b>OK</b>（コミット済み）');
      tone(a, P + 'rf-cl', k === 5 ? 'amber' : 'green');
    }
    var nt = [
      ['blue', '5 台のサーバーは、一部が故障しても、コマンドの<b>1 本のログ</b>に同じ順序で合意する必要があります。s1 は<b>term 1</b> のリーダーです。'],
      ['blue', 'リーダーは<b>ハートビート</b>を送ります。各フォロワーは<b>ランダム</b>な長さ（ここでは 150–300 ms）の選挙タイマーを持ち、ハートビートのたびにリセットします。'],
      ['red', 's1 がクラッシュし、ハートビートが止まります。タイマーが減っていき、最も短い s4 が最初に発火します。'],
      ['amber', 's4 は<b>候補者</b>になります。term 2 を始め、自分に投票し、他のサーバーに票を求めます。'],
      ['green', '各サーバーは<b>1 つの term に 1 票</b>だけ投じ、しかも自分以上に完全なログを持つ候補者にしか投票しません。s4 は過半数の 4 票を得て、term 2 のリーダーになります。'],
      ['amber', 'クライアントが SET x = 7 を送ります。リーダーはエントリー 6 として追加しますが、まだ<b>返事をしません</b>。コピー 1 つでは安全ではないからです。'],
      ['green', 's2 と s3 がエントリー 6 を保存します。リーダーを含めて 5 台中 3 台、<b>過半数</b>です。エントリーはコミットされて適用され、クライアントに OK が返ります。'],
      ['blue', 's5 も少し後に追いつきます。コミット済みのエントリーは失われません。次のリーダーには過半数の票が必要で、その過半数にはエントリー 6 を持つサーバーが必ず含まれるからです。'],
      ['purple', 's1 が term 1 のまま再起動し、term 2 を知って<b>フォロワーに退きます</b>。大きい term が常に勝つので、2 人のリーダーが両方コミットすることはありません。']
    ];
    if (k <= 8) { shown.push(P + 'rf-n'); note(a, P + 'rf-n', nt[k][0], nt[k][1]); }
    if (k >= 9) shown.push(P + 'rf-tb', P + 'rf-moral');
    rfPaint(a, shown);
  };
  S.push({
    level: 'adv', id: 'ds-raft', title: 'Raft によるコンセンサス', pillar: 'コンセンサス', file: 'raft.py',
    tag: 'Raft は term ごとに 1 人の<b>リーダー</b>を選び、<b>過半数</b>が保存した時点でログのエントリーをコミットします。そのため、サーバーが故障してもクラスタは合意できます。',
    code: rfCode.join('\n'),
    html: rfS.map(function (id, i) {
      return I(id, RF_XY[i][0], RF_XY[i][1], '<div class="hd" id="' + id + 'h">s' + (i + 1) + '</div><div class="' + P + 'val" id="' + id + 'v">–</div>', { w: 176, cls: 'card blue ' + P + 'node hidden' });
    }).join('') +
      noteBox(P + 'rf-n', 596, 36, 188) +
      I(P + 'rf-cl', 596, 300, '<div class="hd">クライアント</div><div class="' + P + 'val" id="' + P + 'rf-clv">–</div>', { w: 188, cls: 'card gray ' + P + 'node hidden' }) +
      I(P + 'rf-tb', 596, 36, '<table><thead><tr><th>台数</th><th class="r">過半数</th><th class="r">故障可</th></tr></thead><tbody>' +
        [3, 4, 5, 7].map(function (n, i) { return '<tr' + (n === 4 ? ' class="' + P + 'bad"' : '') + '><td>' + n + '</td><td class="r">' + (Math.floor(n / 2) + 1) + '</td><td class="r">' + RF_TOL[i] + '</td></tr>'; }).join('') +
        '</tbody></table><div class="' + P + 'sub" style="margin-top:6px">4 台でも耐えられる故障は 3 台と同じ: 奇数台にする</div>', { w: 188, cls: P + 'tbl hidden' }) +
      moral(P + 'rf-moral', 'term ごとに 1 人のリーダー、過半数でコミット: 故障に耐える合意'),
    steps: [
      { line: rfAt('N = 5', 'MAJORITY ='), say: 'Raft は 5 台のサーバーに<b>複製されたログ</b>を持ちます。どのサーバーも同じコマンドを同じ順序で適用するので、全コピーが一致します。', run: function (a) { rfD(a, 0); }, wait: 3400 },
      { line: rfAt('def election_timeout', 'random.uniform'), say: 'リーダーはハートビートを送ります。フォロワーは<b>ランダム</b>なタイムアウトを待ちます。長さがばらばらなので、2 台が同時に選挙を始めることはまれです。', run: function (a) { rfD(a, 1); rfS.slice(1).forEach(function (s) { a.send(rfS[0], s, '♥', ''); }); }, wait: 3800 },
      { line: rfAt('def election_timeout'), say: 'リーダーが<b>クラッシュ</b>します。ハートビートが届かなくなり、タイマーが最も短い（168 ms）s4 が最初に時間切れになります。', run: function (a) { rfD(a, 2); a.flash(rfS[0], 'shake'); }, wait: 3400 },
      { line: rfAt('def on_timeout', 'me.term += 1', 'votes = 1'), say: 's4 は候補者として<b>term 2</b> を始め、自分に投票し、全員に投票依頼を送ります。', run: function (a) { rfD(a, 3); }, wait: 3400 },
      { line: rfAt('peer.request_vote', 'if votes >= MAJORITY', 'me.role = "leader"'), say: '3 台が賛成票を投じます。5 台の過半数を超える 4 票で、s4 は<b>term 2 のリーダー</b>になります。', run: function (a) { rfD(a, 4); [1, 2, 4].forEach(function (i) { a.send(rfS[i], rfS[RF_FIRST], '票', 'ok'); }); }, wait: 3600 },
      { line: rfAt('def replicate', 'leader.log.append'), say: 'クライアントが SET x = 7 を依頼します。リーダーはエントリー 6 として追加しますが、まだ<b>未コミット</b>です。', run: function (a) { rfD(a, 5); }, wait: 3200 },
      { line: rfAt('acks = 1 + sum', 'if acks >= MAJORITY:', 'leader.commit_index'), say: '<b>過半数</b>（s4、s2、s3）がエントリー 6 を持った時点で<b>コミット</b>されます。リーダーはそれを適用し、クライアントに返事をします。', run: function (a) { rfD(a, 6); a.send(rfS[RF_FIRST], rfS[1], '6', ''); a.send(rfS[RF_FIRST], rfS[2], '6', ''); }, wait: 3800 },
      { line: rfAt('leader.commit_index'), say: '遅いサーバーは後で追いつきます。投票者は自分よりログが古い候補者を拒否するので、コミット済みのエントリーはその後のどの選挙でも生き残ります。', run: function (a) { rfD(a, 7); }, wait: 3800 },
      { line: rfAt('me.term += 1'), say: '古いリーダーが、まだ term 1 を率いているつもりで戻ってきます。term 2 を見て<b>退きます</b>。term はリーダーシップの論理時計として働きます。', run: function (a) { rfD(a, 8); }, wait: 3800 },
      { line: rfAt('for n in', 'print(n, "tolerates"'), say: '5 台のクラスタは 2 台、3 台のクラスタは 1 台の故障に耐えます。Raft は etcd、Consul、多くのデータベースの内部で動いています。', run: function (a) { rfD(a, 9); }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ds-quorums': {
      facts: [['N', '各キーのコピー数'], ['W', '書き込みを確認する必要があるコピー数'], ['R', '読み取りで問い合わせるコピー数'],
        ['W + R > N', '読み取り先と書き込み先が重なるので、読み取りは最新の確定済み書き込みを見る'], ['リードリペア', '読み取り中に見つかった古いコピーを直すこと']],
      pitfalls: ['W + R > N で完全な線形化可能性が得られると信じること。同時書き込みやスロッピークォーラムでそれは崩れます。', '安全のために W = N にして、1 台落ちただけで全書き込みが止まること。', 'バージョンではなく壁時計の時刻で値を比べること。'],
      uses: ['リーダーレスのキーバリューストアやワイドカラムストアでは、リクエストごとに一貫性レベルを指定できます。', '商品ページでは、速くて少し古い読み取りのために R = 1 を選ぶ。', 'アカウント設定ではクォーラムの読み書きを選ぶ。'],
      interview: [{ q: 'N = 3。どの W と R なら新鮮な読み取りになりますか？', a: 'W + R > 3 となる組み合わせ、たとえば W = 2、R = 2 です。そうすれば、どの読み取り先もどの書き込み先と少なくとも 1 ノード共通します。' },
        { q: 'W = 2、R = 2 で 3 台中 2 台が落ちたらどうなりますか？', a: '読み書きとも失敗します。どちらも 2 台に届かないからです。1 台なら問題ありません。' }]
    },
    'ds-cap': {
      facts: [['分断（パーティション）', 'ノードは動いているが互いに通信できない状態'], ['CP', '分断中、一貫性を保つために一部のリクエストを拒否する'],
        ['AP', '分断中、どこでも応答し、後で調整する'], ['結果整合性', '書き込みが止まれば、全コピーが同じ値に収束する'],
        ['CRDT', 'コピー同士を必ず衝突なしにマージできるデータ型（カウンター、集合）'], ['PACELC', '分断時（P）: A か C。それ以外（E）: 遅延（L）か一貫性（C）']],
      pitfalls: ['システムを「CA」と呼ぶこと。分断は起こるので、本当の選択は分断中にどうするかです。', '最後の書き込みが勝つ方式でマージして、更新を黙って失うこと。', '売り越し時のビジネスルールなしに、在庫やお金に AP を選ぶこと。'],
      uses: ['ネットワーク障害中も使えるショッピングカートやいいねカウンター。', '間違えるより拒否を選ぶ銀行残高や座席予約。', 'オフラインで行った変更をマージする共同編集ツール。'],
      interview: [{ q: 'CAP を一文で説明してください。', a: 'ネットワーク分断が起きたとき、システムはすべてのリクエストに答えること（可用性）と、すべての答えが最新であること（一貫性）のどちらかを選ばなければなりません。' },
        { q: 'AP システムはカウンターをどうすれば正しくマージできますか？', a: 'あるノードの合計で他を上書きするのではなく、ノードごとの増加数と減少数を記録して（PN カウンター CRDT）合算します。' }]
    },
    'ds-raft': {
      facts: [['term（任期）', 'リーダーが最大 1 人いる、番号付きの期間'], ['選挙タイムアウト', 'フォロワーが選挙を始めるまでのランダムな待ち時間'],
        ['過半数（クォーラム）', 'floor(N / 2) + 1 台のサーバー'], ['コミット済み', '過半数に保存済み。適用して応答してよい'], ['ログの一致', 'フォロワーはリーダーと同じエントリーを同じ順序で持つ']],
      pitfalls: ['2 台や 4 台で動かすこと。偶数台はコストが増えるだけで、耐障害性は増えません。', '3 ノードのクラスタを遠くに散らしすぎて、毎回のコミットが遅い回線を待つこと。', '小さく重要なメタデータ向けのコンセンサスストアに、大量の大きなデータを入れること。'],
      uses: ['etcd（Kubernetes の裏にあるストア）や Consul は Raft を使っています。', '分散 SQL データベースはデータ範囲ごとに Raft を使います。', '他のシステムのためのリーダー選出や設定管理。'],
      interview: [{ q: '選挙タイムアウトはなぜランダムなのですか？', a: 'フォロワーが同時にタイムアウトして票が割れることを減らすためです。たいてい 1 台がすぐに勝ちます。' },
        { q: 'Raft でエントリーがコミットされるのはいつですか？', a: 'リーダーが現在の term で、そのエントリーを過半数のサーバーに保存したときです。その後に適用され、クライアントに返事が届きます。' }]
    }
  });
})();
