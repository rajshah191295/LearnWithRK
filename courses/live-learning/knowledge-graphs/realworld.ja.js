/* Graph ML & Knowledge Graphs track: Real-world lessons (level 'pro'); CSS: realworld.css + shared pieces in core.css.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (k.paint shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with tknowledgeg- (CSS: core.css).
 * All people, companies and figures are fictional examples; numbers are checked below and throw if they drift. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  /* kit(prefix): stage pieces that remember their ids, so paint(a, 'n0 e01 ...') can show exactly
     the listed items (and draw exactly the listed wires) and hide the rest. Names are short; ids = prefix + name. */
  function kit(p) {
    var items = [], wires = [], k = {};
    var full = function (s) { return String(s).split(/\s+/).filter(Boolean).map(function (n) { return p + n; }); };
    k.f = full;
    k.node = function (n, x, y, label, o) {
      o = o || {}; items.push(p + n);
      return I(p + n, x, y, '<div class="tknowledgeg-nb"><span id="' + p + n + 'l">' + label + '</span><small id="' + p + n + 's">' +
        (o.sub || '') + '</small><em id="' + p + n + 'v"></em></div>',
        { cls: 'tknowledgeg-n ' + (o.tone || 'gray') + (o.cls ? ' ' + o.cls : '') + ' hidden' });
    };
    /* straight edge; o.dir adds an arrow that stops at the node's edge (ellipse rx × ry around the end point) */
    k.edge = function (n, x1, y1, x2, y2, o) {
      o = o || {}; wires.push(p + n);
      var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L;
      var rx = o.rx || 44, ry = o.ry || 22, t = 1 / Math.sqrt((ux / rx) * (ux / rx) + (uy / ry) * (uy / ry));
      var s = o.dir ? t : 0, e = o.dir ? t + 3 : 0;
      return wire(p + n, 'M ' + r1(x1 + ux * s) + ' ' + r1(y1 + uy * s) + ' L ' + r1(x2 - ux * e) + ' ' + r1(y2 - uy * e),
        { cls: 'tknowledgeg-e ' + (o.tone || 'gray') + (o.cls ? ' ' + o.cls : ''), marker: o.dir ? 'm-arrow' : 'none' });
    };
    k.path = function (n, d, o) {
      o = o || {}; wires.push(p + n);
      return wire(p + n, d, { cls: 'tknowledgeg-e ' + (o.tone || 'gray') + (o.cls ? ' ' + o.cls : ''), marker: o.dir ? 'm-arrow' : 'none' });
    };
    k.lab = function (n, x, y, text, tone) {
      items.push(p + n);
      return I(p + n, x, y, '<span class="tknowledgeg-elb" id="' + p + n + 't">' + text + '</span>', { cls: 'tknowledgeg-el ' + (tone || '') + ' hidden' });
    };
    k.box = function (n, x, y, w, html, o) {
      o = o || {}; items.push(p + n);
      return I(p + n, x, y, html, { w: w, h: o.h, cls: 'tknowledgeg-box ' + (o.tone || 'gray') + (o.cls ? ' ' + o.cls : '') + ' hidden' });
    };
    k.item = function (n, x, y, html, o) {
      o = o || {}; items.push(p + n);
      return I(p + n, x, y, html, { w: o.w, h: o.h, cls: (o.cls || '') + ' hidden' });
    };
    k.moral = function (n, text, y) { items.push(p + n); return I(p + n, 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
    k.paint = function (a, shown) {
      var on = full(shown);
      var off = items.filter(function (id) { return on.indexOf(id) < 0; });
      var wOff = wires.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      if (wOff.length) a.rm(wOff, 'drawn');
      var iOn = on.filter(function (id) { return wires.indexOf(id) < 0; }), wOn = on.filter(function (id) { return wires.indexOf(id) >= 0; });
      if (iOn.length) a.show(iOn);
      if (wOn.length) a.draw(wOn);
    };
    k.tone = function (a, names, t) { var l = full(names); a.rm(l, TONES); if (t) a.add(l, t); };
    k.cls = function (a, names, c, on) { var l = full(names); if (on) a.add(l, c); else a.rm(l, c); };
    k.val = function (a, n, v) { a.text(p + n + 'v', v); };
    k.txt = function (a, n, v) { a.text(p + n, v); };
    return k;
  }
  var S = [];

  /* ======================= 10. GraphRAG ======================= */
  var GR_N = [['Kitaboshi Metals', 'Supplier', 80, 205], ['P-17', 'Part', 205, 135], ['P-22', 'Part', 205, 280], ['Drone X2', 'Product', 320, 135],
    ['Robot Arm R5', 'Product', 320, 280], ['Aozora Farms', 'Customer', 440, 95], ['Minato Survey', 'Customer', 440, 185], ['Kawa Motors', 'Customer', 440, 300]];
  var GR_E = [[0, 'SUPPLIES', 1], [0, 'SUPPLIES', 2], [1, 'USED_IN', 3], [2, 'USED_IN', 3], [2, 'USED_IN', 4], [3, 'ORDERED_BY', 5], [3, 'ORDERED_BY', 6], [4, 'ORDERED_BY', 7]];
  var GR_SHORT = ['Kitaboshi', 'P-17', 'P-22', 'Drone X2', 'Arm R5', 'Aozora', 'Minato', 'Kawa'];
  var GR_HOP = [0, -1, -1, -1, -1, -1, -1, -1];
  for (var gh = 0; gh < 3; gh++) GR_E.forEach(function (e) { if (GR_HOP[e[0]] === gh && GR_HOP[e[2]] < 0) GR_HOP[e[2]] = gh + 1; });
  var GR_CUST = GR_N.filter(function (n, i) { return n[1] === 'Customer' && GR_HOP[i] === 3; }).length;
  if (GR_HOP.join() !== '0,1,1,2,2,3,3,3' || GR_CUST !== 3 || GR_E.length !== 8) throw new Error('graph-rag: data');
  var G2 = kit('tknowledgeg-gr-');
  var grTone = function (n) { return { Supplier: 'purple', Part: 'blue', Product: 'green', Customer: 'amber' }[n[1]]; };
  var grNodes = function (h) { return GR_N.map(function (_, i) { return GR_HOP[i] <= h ? 'n' + i : ''; }).join(' '); };
  var grEdges = function (h) { return GR_E.map(function (e, k) { return GR_HOP[e[2]] <= h ? 'e' + k : ''; }).join(' '); };
  var grFacts = function () {
    return '<div class="hd">モデルに送る事実</div><div class="tknowledgeg-pre tknowledgeg-fx">' + GR_E.map(function (e, k) {
      return '<span id="tknowledgeg-gr-f' + k + '">[f' + (k + 1) + '] ' + GR_SHORT[e[0]] + ' ' + e[1] + ' ' + GR_SHORT[e[2]] + '</span>';
    }).join('') + '</div>';
  };
  var grReset = function (a) {
    GR_N.forEach(function (n, i) { G2.tone(a, 'n' + i, grTone(n)); });
    G2.cls(a, GR_N.map(function (_, i) { return 'n' + i; }).join(' '), 'hot', false);
    G2.tone(a, grEdges(3), 'gray');
  };
  var grNote = function (a, tone, html) { G2.tone(a, 'nt', tone); a.text('tknowledgeg-gr-ntt', html); };

  S.push({
    level: 'pro', id: 'graph-rag', title: 'GraphRAG: アシスタントの答えに根拠を与える', pillar: 'GraphRAG', file: 'graph_rag.py',
    tag: 'ベクトル検索は<b>似たテキスト</b>を、ナレッジグラフは<b>つながった事実</b>を見つけます。複数ホップの問いでは、グラフをたどり、引用できる番号付きの事実をモデルに渡します。',
    code: [
      '# Sakura Parts assistant · GraphRAG (graph-guided retrieval)',
      '# helpers vector_index, kg, llm and edges come from your own stack',
      'question = "If Kitaboshi Metals stops shipping, which customers are affected?"',
      '# 1) vector search alone: similar text, not connected facts',
      'chunks = vector_index.search(question, k=3)   # contract, invoice, news',
      '# 2) link the entity, then walk the graph',
      'start = kg.find(name="Kitaboshi Metals")      # (:Supplier)',
      'CYPHER = """',
      'MATCH (s:Supplier {id: $id})-[:SUPPLIES]->(p:Part)',
      '      -[:USED_IN]->(pr:Product)-[:ORDERED_BY]->(c:Customer)',
      'RETURN s, p, pr, c LIMIT 50"""',
      'rows = kg.run(CYPHER, id=start.id)',
      '# 3) turn edges into numbered facts for the prompt',
      'facts = [f"[f{i}] {a} {rel} {b}" for i, (a, rel, b) in enumerate(edges(rows), 1)]',
      'prompt = "Answer only from these facts and cite them.\\n" + "\\n".join(facts)',
      'answer = llm(prompt + "\\nQ: " + question)'
    ].join('\n'),
    html: svg(GR_E.map(function (e, k) { var A = GR_N[e[0]], B = GR_N[e[2]]; return G2.edge('e' + k, A[2], A[3], B[2], B[3], { tone: 'gray', dir: true, rx: 50, ry: 24 }); }).join('')) +
      G2.box('q', 20, 14, 470, '<b>Q:</b> Kitaboshi Metals が出荷を止めたら、影響を受ける顧客は?', { tone: 'blue' }) +
      GR_N.map(function (n, i) { return G2.node('n' + i, n[2], n[3], n[0], { sub: n[1], tone: grTone(n), cls: 'sq' }); }).join('') +
      G2.box('vc', 510, 14, 275, '<div class="hd">ベクトル検索: 上位3チャンク</div>' +
        '<div class="field"><i>Kitaboshi Metals との供給契約…</i></div><div class="field"><i>Kitaboshi Metals からの請求書…</i></div>' +
        '<div class="field"><i>ニュース: Kitaboshi Metals が工場を開設…</i></div>', { tone: 'gray' }) +
      G2.box('va', 510, 180, 275, '<b>回答:</b>「どの顧客が Kitaboshi Metals に依存しているかは、文書に書かれていません。」', { tone: 'red' }) +
      G2.box('fx', 510, 14, 275, grFacts(), { tone: 'purple' }) +
      G2.box('an', 510, 236, 275, '<b>回答:</b> Aozora Farms と Minato Survey（Drone X2）、Kawa Motors（Robot Arm R5） <span class="tknowledgeg-mono">[f1–f8]</span>', { tone: 'green' }) +
      G2.box('nt', 20, 336, 470, '<span id="tknowledgeg-gr-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      G2.moral('mo', 'つながった事実を取り出し、モデルに引用させる'),
    steps: [
      { line: [0, 1, 2], say: 'Sakura Parts は社内アシスタントを運用しています。購買担当者が尋ねます。「Kitaboshi Metals が出荷を止めたら、影響を受ける<b>顧客</b>は?」', run: function (a) {
        G2.paint(a, 'q'); grReset(a);
      }, wait: 3600 },
      { line: [3, 4], say: '単純な<b>ベクトル検索</b>は、質問に最も似た3つのチャンク（契約書、請求書、ニュース）を返します。どれも仕入先に触れていますが、顧客の名前はありません。', run: function (a) {
        G2.paint(a, 'q vc va'); grReset(a);
      }, wait: 4200 },
      { line: [5, 6], say: 'GraphRAG はまず、質問の中の名前をノードに<b>結び付けます</b>。社内のナレッジグラフにある Supplier、Kitaboshi Metals です。', run: function (a) {
        G2.paint(a, 'q ' + grNodes(0)); grReset(a); G2.cls(a, 'n0', 'hot', true);
      }, wait: 3600 },
      { line: [7, 8], say: 'ホップ1: <b>SUPPLIES</b> で2つの部品 P-17 と P-22 に着きます。', run: function (a) {
        G2.paint(a, 'q ' + grNodes(1) + ' ' + grEdges(1)); grReset(a); G2.tone(a, grEdges(1), 'amber');
      }, wait: 3200 },
      { line: [9], say: 'ホップ2: <b>USED_IN</b> で製品 Drone X2 と Robot Arm R5 に着きます。P-22 は両方に使われています。', run: function (a) {
        G2.paint(a, 'q ' + grNodes(2) + ' ' + grEdges(2)); grReset(a); G2.tone(a, 'e2 e3 e4', 'amber');
      }, wait: 3400 },
      { line: [9, 10, 11], say: 'ホップ3: <b>ORDERED_BY</b> で3社の顧客に届きます。答えは3ホップ先にあったので、似たテキストだけでは見つけられなかったのです。', run: function (a) {
        G2.paint(a, 'q ' + grNodes(3) + ' ' + grEdges(3)); grReset(a); G2.tone(a, 'e5 e6 e7', 'amber');
        G2.cls(a, 'n5 n6 n7', 'hot', true);
      }, wait: 3800 },
      { line: [12, 13, 14], say: 'サブグラフの各エッジが短い<b>番号付きの事実</b>になります。プロンプトでは、これらの事実だけから答え、引用するようモデルに指示します。', run: function (a) {
        G2.paint(a, 'q fx ' + grNodes(3) + ' ' + grEdges(3)); grReset(a); G2.tone(a, grEdges(3), 'purple');
      }, wait: 4000 },
      { line: [15], say: '回答は <b>Aozora Farms、Minato Survey、Kawa Motors</b> を挙げ、人がグラフと照合できる引用が付いています。', run: function (a) {
        G2.paint(a, 'q fx an ' + grNodes(3) + ' ' + grEdges(3)); grReset(a); G2.tone(a, grEdges(3), 'green');
      }, wait: 3800 },
      { line: [10], say: '本番ではガードレールを加えます。<b>ホップ数と行数に上限</b>を設け、利用者がすべてのノードを見てよいかを確認し、事実の鮮度を示します。', run: function (a) {
        G2.paint(a, 'q fx an nt mo ' + grNodes(3) + ' ' + grEdges(3)); grReset(a); G2.tone(a, grEdges(3), 'green');
        grNote(a, 'amber', 'ハブノードは3ホップのウォークを数百万行に膨らませることがあるので、<b>LIMIT</b> とホップの上限を使います。自由記述の問いにはベクトル検索を残し、両方を組み合わせます。');
      }, wait: 4400 }
    ]
  });

  /* ======================= 11. Fraud rings ======================= */
  var FR_A = [['a1', 50, 85], ['a2', 140, 85], ['a3', 230, 85], ['a4', 320, 85], ['a5', 410, 85], ['a6', 70, 330], ['a7', 180, 330], ['a8', 290, 330]];
  var FR_I = [['dv-7', '端末', 140, 195, 1], ['ph-3', '電話', 275, 195, 1], ['dv-9', '端末', 365, 195, 1], ['ip-1', '共有 IP', 180, 255, 0]];   /* last: 1 = strong link */
  var FR_L = [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [3, 2], [4, 2], [5, 3], [6, 3], [7, 3]];
  var FR_NEW = [1, 1, 1, 1, 1, 0, 0, 0], FR_CB = [1, 0, 1, 0, 1, 0, 0, 0];
  var frStrong = function (k) { return FR_I[k][4] === 1; };
  var FR_P = FR_A.map(function (_, i) { return i; });
  var frFind = function (x) { while (FR_P[x] !== x) x = FR_P[x]; return x; };
  var frIdOwner = {};
  FR_L.forEach(function (l) {
    if (!frStrong(l[1])) return;
    if (frIdOwner[l[1]] == null) frIdOwner[l[1]] = l[0]; else FR_P[frFind(l[0])] = frFind(frIdOwner[l[1]]);
  });
  var frComp = {};
  FR_A.forEach(function (_, i) { var r = frFind(i); (frComp[r] = frComp[r] || []).push(i); });
  var FR_RING = frComp[frFind(0)];
  var frScore = function (strong, ns, cs) { return 0.4 * strong + 0.3 * ns + 0.3 * cs; };
  var FR_SR = frScore(1, FR_RING.filter(function (i) { return FR_NEW[i]; }).length / FR_RING.length, FR_RING.filter(function (i) { return FR_CB[i]; }).length / FR_RING.length);
  var FR_SO = frScore(0, 0, 0);
  if (FR_RING.join() !== '0,1,2,3,4' || Object.keys(frComp).length !== 4 || FR_SR.toFixed(2) !== '0.88' || FR_SO !== 0) throw new Error('fraud-rings: data');
  var F = kit('tknowledgeg-fr-');
  var frAcc = FR_A.map(function (_, i) { return 'a' + i; }).join(' ');
  var frIds = FR_I.map(function (_, k) { return 'i' + k; }).join(' ');
  var frLinks = FR_L.map(function (l) { return 'l' + l[0] + l[1]; }).join(' ');
  var FR_BASE = 'cap ' + frAcc;
  var FR_ALL = FR_BASE + ' ' + frIds + ' ' + frLinks;
  var frReset = function (a) {
    F.tone(a, frAcc, 'blue'); F.cls(a, frAcc + ' ' + frIds, 'hot', false);
    FR_I.forEach(function (n, k) { F.tone(a, 'i' + k, frStrong(k) ? 'purple' : 'gray'); });
    FR_L.forEach(function (l) { F.tone(a, 'l' + l[0] + l[1], frStrong(l[1]) ? 'purple' : 'gray'); F.cls(a, 'l' + l[0] + l[1], 'dash', !frStrong(l[1])); });
    FR_A.forEach(function (_, i) { F.val(a, 'a' + i, ''); });
  };
  var frNote = function (a, tone, html) { F.tone(a, 'nt', tone); a.text('tknowledgeg-fr-ntt', html); };

  S.push({
    level: 'pro', id: 'fraud-rings', title: '不正リングを見つける', pillar: '不正検知', file: 'rings.py',
    tag: 'アカウントは1つずつ見ると普通です。<b>共有する端末や電話番号</b>でアカウントをつなぎ、連結したグループを見つけ、アカウントではなく<b>グループ</b>にスコアを付けます。',
    code: [
      '# PayNami · find rings of accounts that share identifiers',
      'links = [("a1", "dv-7"), ("a2", "dv-7"), ("a3", "dv-7"), ("a3", "ph-3"),',
      '         ("a4", "ph-3"), ("a4", "dv-9"), ("a5", "dv-9"),',
      '         ("a6", "ip-1"), ("a7", "ip-1"), ("a8", "ip-1")]',
      'STRONG = ("dv-", "ph-")          # device, phone; a shared IP is weak',
      'parent = {}',
      'def find(x):',
      '    parent.setdefault(x, x)',
      '    while parent[x] != x: x = parent[x]',
      '    return x',
      'for acct, ident in links:',
      '    if ident.startswith(STRONG):',
      '        parent[find(acct)] = find(ident)      # union',
      'groups = {}',
      'for acct in sorted({a for a, _ in links}):',
      '    groups.setdefault(find(acct), []).append(acct)',
      '# ring a1..a5: 5 accounts, all new, 3 with chargebacks',
      'def score(strong, new_share, cb_share):',
      '    return 0.4 * strong + 0.3 * new_share + 0.3 * cb_share',
      'print(score(1, 5 / 5, 3 / 5))     # 0.88 -> review queue (>= 0.6)',
      'print(score(0, 0 / 3, 0 / 3))     # 0.0  -> no action'
    ].join('\n'),
    html: svg(FR_L.map(function (l) { var A = FR_A[l[0]], B = FR_I[l[1]]; return F.edge('l' + l[0] + l[1], A[1], A[2], B[2], B[3], { tone: 'purple' }); }).join('')) +
      F.item('cap', 20, 14, 'PayNami · 今週の新規アカウント（架空）', { cls: 'label' }) +
      F.item('rg', 18, 50, '', { w: 430, h: 180, cls: 'tknowledgeg-zone red' }) +
      FR_A.map(function (n, i) { return F.node('a' + i, n[1], n[2], n[0], { tone: 'blue' }); }).join('') +
      FR_I.map(function (n, k) { return F.node('i' + k, n[2], n[3], n[0], { sub: n[1], tone: 'purple', cls: 'sq' }); }).join('') +
      F.box('rl', 490, 14, 295, '<div class="hd">アカウント単位のルール</div><div class="field"><i>金額が上限以下</i><b>8 / 8 合格</b></div>' +
        '<div class="field"><i>本人確認済み</i><b>8 / 8 合格</b></div><div class="field"><i>頻度のルール</i><b>8 / 8 合格</b></div>', { tone: 'green' }) +
      F.box('ft', 490, 14, 295, '<div class="hd">グループの特徴</div><table class="tknowledgeg-tb"><tr><th>グループ</th><th class="r">件数</th><th class="r">新規</th><th class="r">CB</th></tr>' +
        '<tr class="bad"><td>a1–a5</td><td class="r">5</td><td class="r">5 / 5</td><td class="r">3 / 5</td></tr>' +
        '<tr><td>a6–a8</td><td class="r">3</td><td class="r">0 / 3</td><td class="r">0 / 3</td></tr></table>', { tone: 'blue' }) +
      F.box('sc', 490, 140, 295, '<div class="hd">グループのスコア</div><div class="field"><i>a1–a5（端末 + 電話）</i><b>0.88 → レビュー</b></div>' +
        '<div class="field"><i>a6–a8（共有 IP）</i><b>0.00 → 対応なし</b></div><div class="field"><i>レビューする条件</i><b>≥ 0.6</b></div>', { tone: 'amber' }) +
      F.box('nt', 490, 268, 295, '<span id="tknowledgeg-fr-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      F.moral('mo', '不正はリンクに隠れる: グループにスコアを付け、リンクの種類を重み付けし、人を判断に残す'),
    steps: [
      { line: [0], say: '決済アプリの PayNami に、今週8件の新規アカウントができました。<b>1件ずつ</b>確認すると、どのアカウントもすべてのルールを通過します。', run: function (a) {
        F.paint(a, FR_BASE + ' rl'); frReset(a);
      }, wait: 3600 },
      { line: [1, 2, 3], say: '次に、各アカウントが使った<b>識別子</b>（電話番号、端末、IP アドレス）をノードとして加えます。識別子を共有するアカウント同士がつながります。', run: function (a) {
        F.paint(a, FR_ALL + ' rl'); frReset(a);
      }, wait: 3800 },
      { line: [4], say: 'リンクの意味はすべて同じではありません。<b>端末や電話番号</b>は強い証拠です。<b>共有 IP</b> は弱い証拠です。オフィス、寮、モバイル回線では、多くの正直な人が1つのアドレスの後ろにいます。', run: function (a) {
        F.paint(a, FR_ALL + ' nt'); frReset(a); F.tone(a, 'i3', 'gray'); F.cls(a, 'i0 i1 i2', 'hot', true);
        frNote(a, 'blue', '強いリンク（実線）: 端末 <b>dv-7、dv-9</b> と電話 <b>ph-3</b>。弱いリンク（破線）: オフィスのネットワーク <b>ip-1</b>。');
      }, wait: 4400 },
      { line: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], say: '<b>Union-find</b> が強いリンクに沿ってアカウントを連結したグループにまとめます。a1 から a5 は、共有する端末と電話番号の鎖で1つのグループになります。', run: function (a) {
        F.paint(a, FR_ALL + ' rg'); frReset(a); F.tone(a, 'a0 a1 a2 a3 a4', 'red'); F.tone(a, 'l00 l10 l20 l21 l31 l32 l42', 'red');
      }, wait: 4000 },
      { line: [16], say: '各<b>グループ</b>を記述します。a1–a5 は5件で全件が新規、うち3件にはすでにチャージバックがあります。a6–a8 はオフィスの IP だけでつながった古いアカウントです。', run: function (a) {
        F.paint(a, FR_ALL + ' rg ft'); frReset(a); F.tone(a, 'a0 a1 a2 a3 a4', 'red');
        FR_A.forEach(function (_, i) { F.val(a, 'a' + i, FR_CB[i] ? 'CB' : ''); });
      }, wait: 4000 },
      { line: [17, 18, 19, 20], say: 'グループにスコアを付けます: 0.4 × 強いリンク + 0.3 × 新規の割合 + 0.3 × チャージバックありの割合。a1–a5 は<b>0.88</b>でレビューへ、a6–a8 は<b>0.00</b>です。', run: function (a) {
        F.paint(a, FR_ALL + ' rg ft sc'); frReset(a); F.tone(a, 'a0 a1 a2 a3 a4', 'red'); F.tone(a, 'a5 a6 a7', 'green');
      }, wait: 4400 },
      { line: [19], say: 'アナリストは数字だけでなく、<b>サブグラフ</b>を証拠として見ます。最初の対応は、確認の間は出金を保留することで、アカウントを自動で閉鎖することではありません。', run: function (a) {
        F.paint(a, FR_ALL + ' rg sc nt'); frReset(a); F.tone(a, 'a0 a1 a2 a3 a4', 'red'); F.tone(a, 'a5 a6 a7', 'green');
        frNote(a, 'amber', 'すべてのフラグを、共有する端末と電話番号で説明します。誤ってフラグが立った人には、すぐに異議を申し立てられる手段が必要です。');
      }, wait: 4400 },
      { line: [19, 20], say: 'しきい値は<b>トレードオフ</b>です。下げればより多くのリングを捕まえますがレビューチームがあふれ、上げればリングがすり抜けます。アナリストの処理能力と見逃し1件のコストから決めます。', run: function (a) {
        F.paint(a, FR_ALL + ' rg sc nt'); frReset(a); F.tone(a, 'a0 a1 a2 a3 a4', 'red');
        frNote(a, 'purple', '<b>適合率</b>（アナリストが確認したフラグの割合）と、後から別の方法で見つかったリングの数を追跡します。確認済みの事例はモデルに戻します。');
      }, wait: 4600 },
      { line: [0], say: 'ルールはアカウントを、グラフは関係を確認します。不正リングは関係の中にいます。', run: function (a) {
        F.paint(a, FR_ALL + ' rg sc mo'); frReset(a); F.tone(a, 'a0 a1 a2 a3 a4', 'red'); F.tone(a, 'a5 a6 a7', 'green');
      }, wait: 3600 }
    ]
  });

  /* ======================= 12. Keeping a knowledge graph healthy ======================= */
  var KO_MED = 120, KO_BAD = 4800, KO_LIMIT = 3 * KO_MED;
  if (KO_BAD / KO_MED !== 40 || KO_LIMIT !== 360 || !(KO_BAD > KO_LIMIT)) throw new Error('kg-operations: data');
  var O = kit('tknowledgeg-ko-');
  var koStage = function (n, x, title, sub) { return O.box(n, x, 20, 170, '<div class="hd">' + title + '</div><span class="tknowledgeg-mono">' + sub + '</span>', { tone: 'blue' }); };
  var KO_PIPE = 'p0 p1 p2 p3 w0 w1 w2';
  var koMetrics = function (a, merges, tickets, ver, tn) {
    a.text('tknowledgeg-ko-mm', merges); a.text('tknowledgeg-ko-mt', tickets); a.text('tknowledgeg-ko-mv', ver);
    O.tone(a, 'mx', tn);
  };
  var koReset = function (a) {
    O.tone(a, 'p0 p1 p2 p3', 'blue'); O.tone(a, 'w0 w1 w2', 'gray'); O.cls(a, 'p0 p1 p2 p3', 'hl', false);
    O.tone(a, 'c0 c1', 'blue'); O.tone(a, 'c2', 'red');
  };
  var koNote = function (a, tone, html) { O.tone(a, 'nt', tone); a.text('tknowledgeg-ko-ntt', html); };

  S.push({
    level: 'pro', id: 'kg-operations', title: 'ナレッジグラフを健全に保つ', pillar: '運用', file: 'nightly_load.py',
    tag: '架空のショップでありがちなインシデント: 仕入先のフィードが項目名を1つ変え、一晩の誤った統合で推薦が壊れました。封じ込め、<b>来歴</b>で修復し、ガードレールを加えます。',
    code: [
      '# Komorebi Mart · nightly product-graph load with guard rails',
      'REQUIRED = {"corp_id", "name", "prefecture"}',
      'def check_feed(rows):',
      '    missing = REQUIRED - set(rows[0])',
      '    if missing: raise ValueError(f"feed schema changed: {missing}")',
      'def can_merge(a, b):',
      '    if a.get("corp_id") and a["corp_id"] == b.get("corp_id"):',
      '        return True',
      '    return False          # a name alone never merges: send to review',
      'MEDIAN_MERGES = 120      # last 30 nights',
      'def check_load(merges):',
      '    if merges > 3 * MEDIAN_MERGES:',
      '        raise RuntimeError(f"{merges} merges: hold the load")',
      'check_feed(feed)         # v2 feed renamed corp_id -> company_id: stop',
      'graph = resolve(feed)    # writes a merge log (provenance)',
      'check_load(graph.merges) # 4,800 > 360: stop, keep last version',
      'publish(graph)           # only after both checks pass'
    ].join('\n'),
    html: svg(O.edge('w0', 190, 46, 210, 46, { tone: 'gray', dir: true, rx: 1, ry: 1 }) + O.edge('w1', 380, 46, 400, 46, { tone: 'gray', dir: true, rx: 1, ry: 1 }) +
      O.edge('w2', 570, 46, 590, 46, { tone: 'gray', dir: true, rx: 1, ry: 1 }) +
      O.path('m0', 'M 470 175 L 565 245', { tone: 'red', dir: true }) + O.path('m1', 'M 690 175 L 605 245', { tone: 'red', dir: true })) +
      koStage('p0', 20, '仕入先フィード', '夜間の CSV') + koStage('p1', 210, 'エンティティ解決', '照合 + 統合') +
      koStage('p2', 400, '商品グラフ', 'バージョン管理') + koStage('p3', 590, 'アプリ', '検索 · 推薦') +
      O.box('mx', 20, 120, 360, '<div class="hd">夜間の健全性</div><div class="field"><i>一晩の統合数</i><b id="tknowledgeg-ko-mm">–</b></div>' +
        '<div class="field"><i>誤推薦の問い合わせ</i><b id="tknowledgeg-ko-mt">–</b></div><div class="field"><i>配信中のバージョン</i><b id="tknowledgeg-ko-mv">–</b></div>', { tone: 'green' }) +
      O.node('c0', 470, 160, 'Aoba Tea', { sub: '静岡 · お茶', tone: 'blue', cls: 'sq' }) +
      O.node('c1', 690, 160, 'Aoba Electronics', { sub: '大阪 · テレビ', tone: 'blue', cls: 'sq' }) +
      O.node('c2', 585, 265, 'aoba', { sub: '名前で統合', tone: 'red', cls: 'sq' }) +
      O.box('nt', 20, 296, 760, '<span id="tknowledgeg-ko-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      O.moral('mo', 'グラフをバージョン管理し、すべての統合を記録し、変化を警告する'),
    steps: [
      { line: [0], say: 'オンラインショップの Komorebi Mart は、毎晩商品グラフを作り直しています。仕入先フィード → <b>エンティティ解決</b> → バージョン管理されたグラフ → 検索と推薦。', run: function (a) {
        O.paint(a, KO_PIPE); koReset(a);
      }, wait: 3800 },
      { line: [9], say: '普段の夜: 統合は約<b>120件</b>、問い合わせはわずかで、アプリは最新のグラフバージョンを読んでいます。', run: function (a) {
        O.paint(a, KO_PIPE + ' mx'); koReset(a); koMetrics(a, '120', '3', '月', 'green');
      }, wait: 3400 },
      { line: [14], say: '火曜の夜、読み込みで<b>4,800件</b>の統合が起きました。普段の40倍です。朝には、テレビを買った顧客に茶器が表示され、問い合わせが急増します。', run: function (a) {
        O.paint(a, KO_PIPE + ' mx'); koReset(a); koMetrics(a, '4,800', '57', '火', 'red');
        O.tone(a, 'p1 p2 p3', 'red'); O.cls(a, 'p1', 'hl', true);
      }, wait: 4000 },
      { line: [1, 5, 6, 7, 8], say: '根本原因: 仕入先の v2 フィードが <b>corp_id</b> を company_id に改名しました。照合は ID を見つけられず名前に切り替え、「Aoba Tea」と「Aoba Electronics」が1つの会社になりました。', run: function (a) {
        O.paint(a, KO_PIPE + ' mx c0 c1 c2 m0 m1'); koReset(a); koMetrics(a, '4,800', '57', '火', 'red');
        O.tone(a, 'p0 p1', 'red');
      }, wait: 4600 },
      { line: [15], say: 'まず<b>封じ込め</b>ます。夜間の読み込みを止め、アプリの参照先を月曜のグラフバージョンに戻します。修復の前に、推薦は数分で回復します。', run: function (a) {
        O.paint(a, KO_PIPE + ' mx nt'); koReset(a); koMetrics(a, '4,800', '57', '月', 'amber');
        O.tone(a, 'p2 p3', 'green'); O.tone(a, 'p1', 'red');
        koNote(a, 'green', '読み込みのたびに<b>新しいバージョン</b>になるので、ロールバックは作り直しではなく参照先の切り替えです。');
      }, wait: 4200 },
      { line: [14], say: '来歴で<b>修復</b>します。統合ログには4,800件すべての統合とその元レコードがあるので、1件ずつ分け直し、正しい項目で再実行します。', run: function (a) {
        O.paint(a, KO_PIPE + ' mx c0 c1 nt'); koReset(a); koMetrics(a, '4,800', '57', '月', 'amber');
        O.tone(a, 'c0 c1', 'green');
        koNote(a, 'blue', '統合ログがなければ、すべての仕入先を一から読み込み直すことになり、それでもどの統合が誤りだったかは分かりません。');
      }, wait: 4400 },
      { line: [1, 2, 3, 4, 10, 11, 12, 13], say: '<b>予防</b>します。読み込み前にフィードのスキーマを確認し、名前だけでは決して統合せず、統合数が中央値の3倍を超える読み込みは止めます。', run: function (a) {
        O.paint(a, KO_PIPE + ' mx nt'); koReset(a); koMetrics(a, '118', '4', '水', 'green');
        O.cls(a, 'p0 p1 p2', 'hl', true);
        koNote(a, 'purple', '各チェックは<b>大きな音を立てて</b>失敗します。警告付きで止まった読み込みのほうが、黙って配信される壊れたグラフより良いのです。3 × 120 = 360件が停止ラインです。');
      }, wait: 4400 },
      { line: [16], say: '修正後: 水曜の夜の統合は118件。責めないふりかえりで、照合のテストに「同じ名前、別の会社」というテストケースを加えました。', run: function (a) {
        O.paint(a, KO_PIPE + ' mx nt'); koReset(a); koMetrics(a, '118', '4', '水', 'green');
        koNote(a, 'green', '各仕入先と<b>データ契約</b>も結びます。項目名、型、変更前の事前通知です。');
      }, wait: 4200 },
      { line: [0], say: '本番のグラフはデータプロダクトです。バージョンを管理し、すべての統合を記録し、変化を警告します。', run: function (a) {
        O.paint(a, KO_PIPE + ' mx mo'); koReset(a); koMetrics(a, '118', '4', '水', 'green');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'graph-rag': {
      facts: [
        ['RAG', '検索拡張生成: 関連する文脈を取り出し、それをもとにモデルに答えさせる'],
        ['GraphRAG', 'ナレッジグラフに導かれた検索: エンティティを結び付け、エッジをたどり、事実を渡す'],
        ['エンティティリンキング', '質問の中の名前を正しいノードに対応付けること'],
        ['サブグラフ', '結び付けたエンティティからホップ上限内で到達するノードとエッジ'],
        ['引用', '答えが指し示すべき番号付きの事実。人が確認できるようにする'],
        ['ハイブリッド検索', '自由記述にはベクトル検索、つながった事実にはグラフのたどり']
      ],
      pitfalls: [
        '質問を誤ったエンティティ（似た名前の2社）に結び付け、違う会社について自信満々に答えること。',
        'ホップ数や行数の上限なしにたどり、ハブノードがプロンプトをあふれさせること。',
        'アクセス権を無視すること。グラフには利用者が見てはいけない事実が含まれていることがあります。'
      ],
      uses: [
        '仕入先、部品、サービス、顧客にまたがる影響や依存の問い。',
        'コンプライアンスやサポートなど、出典付きで答えを説明する必要があるアシスタント。',
        '1つのエンティティについて組織が多くのシステムで知っていることの要約。'
      ],
      interview: [
        { q: 'GraphRAG が単純なベクトル RAG に勝るのはどんなときですか?', a: '答えが数ホップ先の関係に依存するとき、あるいは互いに触れていない文書に散らばった事実に依存するときです。ベクトル検索は似たテキストを見つけ、グラフはつながった事実を見つけて漏れなく列挙できます。' },
        { q: 'GraphRAG アシスタントのハルシネーションをどう抑えますか?', a: '範囲を限ったサブグラフを取り出し、番号付きの事実として渡し、それだけから答えて引用するようモデルに指示し、引用された ID が存在するかを確認し、サブグラフが空なら「グラフに見つかりません」と返します。' }
      ]
    },
    'fraud-rings': {
      facts: [
        ['識別子ノード', 'アカウント同士が共有しうる端末、電話番号、カード、住所、IP'],
        ['連結成分', 'どのノードからもエッジを通ってほかのすべてのノードに到達できるグループ'],
        ['Union-find', 'リンクが届くたびにグループを統合する高速なデータ構造'],
        ['リンクの強さ', '共有の端末は強い証拠、共有の IP や郵便番号は弱い証拠'],
        ['グループの特徴', '件数、新規アカウントの割合、チャージバック、グループ内のお金の流れ'],
        ['人によるレビュー', 'アナリストがフラグを確認し、その判断が学習用のラベルになる']
      ],
      pitfalls: [
        'すべての共有識別子を同等に扱い、オフィス、家族、寮にフラグを立てること。',
        'スコアだけで、説明も異議申し立ての手段もなくアカウントを自動で閉鎖すること。',
        '確認されたフラグだけでモデルを評価し、見逃したリングを確かめないこと。'
      ],
      uses: [
        '決済や EC アプリでのミュールのネットワークやキャンペーン悪用の検知。',
        '同じ人、修理工場、医師が何度も現れる保険金請求。',
        '既知の不正アカウントとのつながりを見る口座開設時のチェック。'
      ],
      interview: [
        { q: '不正リングがアカウント単位のルールをすり抜けるのはなぜですか?', a: '各アカウントはわざと小さく普通に保たれています。信号はアカウントが共有するもの（端末、電話番号、お金の流れ）にあり、グラフとしてつないで初めて見えます。' },
        { q: '無実のグループにフラグを立てないためにはどうしますか?', a: 'リンクの種類に重みを付け（共有 IP は弱い）、複数の種類の証拠を求め、アカウントの古さやチャージバックなどのグループの特徴を使い、サブグラフを証拠としてアナリストにフラグを送り、適合率を追跡します。' }
      ]
    },
    'kg-operations': {
      facts: [
        ['バージョン管理されたグラフ', '読み込みのたびに新しいバージョン。ロールバックはアプリが読むバージョンの切り替え'],
        ['統合ログ', 'すべての統合の来歴: どの元レコードを、どのルールで、いつ'],
        ['スキーマチェック', '必須の項目が欠けているか改名されたフィードを拒否する'],
        ['データ契約', 'データ提供元との、項目、型、変更の事前通知についての取り決め'],
        ['異常の警告', '一晩の統合数などの指標が通常の範囲を外れたら止める'],
        ['責めないふりかえり', '人ではなく仕組みを直すためのインシデントの記録']
      ],
      pitfalls: [
        '黙ったフォールバック: ID がないとき、止まらずに名前だけで照合すること。',
        'グラフをその場で上書きし、戻るべき直前の正常なバージョンがないこと。',
        '稼働時間だけを監視し、統合、重複、孤立ノードなどのデータの健全性を見ないこと。'
      ],
      uses: [
        '検索や推薦に使われる、商品、仕入先、顧客のグラフ。',
        '予告なく変わる複数の外部フィードから作るあらゆるナレッジグラフ。',
        '各事実と各統合の出どころを示す必要がある監査。'
      ],
      interview: [
        { q: '夜間のグラフ読み込みで、急に統合が40倍になりました。どうしますか?', a: 'まず封じ込めます。読み込みを止め、直前の正常なバージョンを配信します。次に原因（ここでは改名された項目）を突き止め、統合ログを使って誤った統合を分け、読み込みを再実行し、フィードのスキーマ検証、名前だけの統合の禁止、統合数の警告というチェックを加えます。' },
        { q: '本番のナレッジグラフでは、どんな健全性の指標を追跡しますか?', a: '読み込みごとの統合数と分割数、ラベル付きサンプルでの重複率、孤立ノードや宙に浮いたノード、制約違反、データ源ごとの鮮度、そして推薦への苦情などの下流の信号です。' }
      ]
    }
  });
})();
