/* History of Computing & AI track: Intermediate lessons (level 'mid'):
 * logic in switches (relay → tube → transistor → chip), the stored program and its cycle, Moore's law.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by fixed keys (notes() below).
 * Every step paints its full end state, so a jump or deep link lands on the same picture as playback.
 * Every number on stage is computed from the fixed data at the top of each lesson and checked (throws on drift).
 * Every class and id starts with hcx (shared CSS in core.css, extras in intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hcx-moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var words = function (s) { return s.split(/\s+/).filter(Boolean); };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, shown) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (shown.trim()) a.show(words(shown));
  };
  var wires = function (a, all, shown) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, shown, c) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var plain = { marker: 'none' };

  var S = [];

  /* ======================= 4. Logic in Switches: Relays to Transistors ======================= */
  var sN = notes('switches-logic', [
    ['t', '# 1937年: クロード・シャノンのひらめき'],
    ['s1', '- 真/偽の論理は オン/オフ のスイッチで作れる'],
    ['s2', '- スイッチ2つを直列 = AND、並列 = OR'],
    ['b0', ''],
    ['h1', '# スイッチは速く小さくなった'],
    ['e1', '- リレー: 磁石が金属の接点を動かす (ハーバード Mark I、1944年)'],
    ['e2', '- 真空管: 動く部品はないが、熱く壊れやすい (ENIAC、1945年)'],
    ['e3', '- トランジスタ: ベル研究所、1947年、固体で小さい'],
    ['e4', '- 集積回路: 多くのトランジスタを1つのチップに (1958〜59年)'],
    ['b1', ''],
    ['h2', '# ゲートで算数を作る'],
    ['g1', '- XOR が和の桁、AND が繰り上がり: 半加算器'],
    ['g2', '- 2進数で 1 + 1 = 10。加算器をつなげば大きな数も'],
    ['b2', ''],
    ['h3', '# まとめ'],
    ['k1', '- 論理は同じ、スイッチが良くなる: そのたびに速く、安く、小さく']
  ]);
  var AND = function (x, y) { return x & y; }, OR = function (x, y) { return x | y; }, XOR = function (x, y) { return x ^ y; };
  var G_IN = [[0, 0], [0, 1], [1, 0], [1, 1]];
  var G_AND = G_IN.map(function (p) { return AND(p[0], p[1]); }), G_OR = G_IN.map(function (p) { return OR(p[0], p[1]); });
  var G_HA = G_IN.map(function (p) { return [AND(p[0], p[1]), XOR(p[0], p[1])]; });   /* [carry, sum] */
  G_IN.forEach(function (p, k) { if (G_HA[k][0] * 2 + G_HA[k][1] !== p[0] + p[1]) throw new Error('switches-logic: half adder wrong'); });
  if (G_AND.join('') !== '0001' || G_OR.join('') !== '0111') throw new Error('switches-logic: data drifted');
  var G_ERA = [['リレー', '1930s–40s', '磁石が金属接点を引く', 'gray'], ['真空管', '1940s–50s', 'ENIAC: 約18,000本の真空管', 'amber'],
    ['トランジスタ', '1947', '固体、小型、発熱が少ない', 'blue'], ['チップ (IC)', '1958–59', '多くのトランジスタを一度に', 'green']];
  var G_LOG = [Math.log(18000) / Math.LN10, 10];          /* ENIAC tubes vs a chip with billions (~10^10) of transistors */
  if (G_LOG[0] < 4.2 || G_LOG[0] > 4.3) throw new Error('switches-logic: scale drifted');
  /* a knife switch: two contacts and a lever (open = lifted) */
  var sw = function (id, x, y, name) {
    return I(id, x, y, '<i class="hcx-ct hcx-ct0"></i><i class="hcx-ct hcx-ct1"></i><i class="hcx-lever"></i><b>' + name + '</b>', { w: 60, h: 44, cls: 'hcx-sw hidden' });
  };
  var lamp = function (id, x, y) { return I(id, x, y, '', { w: 44, h: 44, cls: 'hcx-lamp hidden' }); };
  var bat = function (id, x, y) { return I(id, x, y, '<b>+ −</b><small>電池</small>', { w: 70, h: 50, cls: 'hcx-box amber hcx-c hidden' }); };
  var G_SW = ['M 100 81 L 146 81', 'M 194 81 L 236 81', 'M 284 81 L 320 81', 'M 342 103 L 342 150 L 65 150 L 65 106'];
  var G_PW = ['M 490 81 L 520 81 L 520 50 L 556 50', 'M 520 81 L 520 116 L 556 116', 'M 604 50 L 640 50 L 640 81 L 680 81', 'M 604 116 L 640 116 L 640 81',
    'M 702 103 L 702 166 L 455 166 L 455 106'];
  var G_HW = ['M 110 85 L 180 85 L 180 75 L 290 75', 'M 180 85 L 180 185 L 290 185', 'M 110 195 L 220 195 L 220 95 L 290 95', 'M 220 195 L 220 205 L 290 205',
    'M 400 85 L 530 85', 'M 400 195 L 530 195'];
  var GSW = ids('hcx-d-sw', G_SW.length), GPW = ids('hcx-d-pw', G_PW.length), GHW = ids('hcx-d-hw', G_HW.length);
  var G_SER = 'hcx-d-st0 hcx-d-b0 hcx-d-sa hcx-d-sb hcx-d-l0';
  var G_PAR = 'hcx-d-st1 hcx-d-b1 hcx-d-pa hcx-d-pb hcx-d-l1';
  var G_HAD = 'hcx-d-ha hcx-d-hb hcx-d-xor hcx-d-and hcx-d-sum hcx-d-car';
  var G_ALL = words(G_SER + ' ' + G_PAR + ' ' + G_HAD).concat(['hcx-d-tt', 'hcx-d-sh', 'hcx-d-sc0', 'hcx-d-sc1', 'hcx-d-sct', 'hcx-d-htt', 'hcx-d-one',
    'hcx-d-chain', 'hcx-d-moral'], ids('hcx-d-era', 4));
  var G_WIRES = GSW.concat(GPW, GHW);
  /* switch states: [A, B] for series and parallel; rows filled in the truth table */
  var gState = function (a, ser, par, andN, orN) {
    [['hcx-d-sa', ser[0]], ['hcx-d-sb', ser[1]], ['hcx-d-pa', par[0]], ['hcx-d-pb', par[1]]].forEach(function (p) {
      if (p[1]) a.add(p[0], 'hcx-closed'); else a.rm(p[0], 'hcx-closed');
    });
    var litS = AND(ser[0], ser[1]), litP = OR(par[0], par[1]);
    if (litS) a.add('hcx-d-l0', 'hcx-lit'); else a.rm('hcx-d-l0', 'hcx-lit');
    if (litP) a.add('hcx-d-l1', 'hcx-lit'); else a.rm('hcx-d-l1', 'hcx-lit');
    mark(a, GSW, litS ? GSW.join(' ') : '', 'hcx-amber');
    /* parallel: the live branch(es) and the shared wires glow */
    var pOn = [];
    if (litP) pOn.push('hcx-d-pw4');
    if (par[0]) pOn.push('hcx-d-pw0', 'hcx-d-pw2');
    if (par[1]) pOn.push('hcx-d-pw1', 'hcx-d-pw3');
    mark(a, GPW, pOn.join(' '), 'hcx-amber');
    G_IN.forEach(function (p, k) {
      a.text('hcx-d-and' + k, k < andN ? String(G_AND[k]) : '?');
      a.text('hcx-d-or' + k, k < orN ? String(G_OR[k]) : '?');
    });
  };
  var gRows = function (andN) { return G_IN.map(function (p, k) { return 'hcx-d-r' + k; }).slice(0, andN).join(' '); };
  var gPaint = function (a, shown, w, ser, par, andN, orN, hot) {
    paint(a, G_ALL, shown);
    wires(a, G_WIRES, w);
    gState(a, ser, par, andN, orN);
    mark(a, ids('hcx-d-r', 4), hot || '', 'hcx-on');
  };
  var G_SERW = GSW.join(' '), G_PARW = GPW.join(' '), G_HAW = GHW.join(' ');
  S.push({
    level: 'mid', id: 'switches-logic', title: 'スイッチの論理: リレーからトランジスタへ', pillar: 'ハードウェア', file: 'switches.md',
    tag: 'コンピュータはすべて、論理の形に配線した<b>スイッチ</b>でできています。歴史は、より良いスイッチの物語です。',
    code: sN.code,
    html:
      svg(G_SW.map(function (d, k) { return wire('hcx-d-sw' + k, d, plain); }).join('') +
        G_PW.map(function (d, k) { return wire('hcx-d-pw' + k, d, plain); }).join('') +
        G_HW.map(function (d, k) { return wire('hcx-d-hw' + k, d, k >= 4 ? {} : plain); }).join('')) +
      I('hcx-d-st0', 20, 8, '直列: A AND B のときだけ点灯', { w: 360, cls: 'hcx-cap hcx-c hidden' }) +
      I('hcx-d-st1', 410, 8, '並列: A OR B で点灯', { w: 370, cls: 'hcx-cap hcx-c hidden' }) +
      bat('hcx-d-b0', 30, 56) + sw('hcx-d-sa', 140, 65, 'A') + sw('hcx-d-sb', 230, 65, 'B') + lamp('hcx-d-l0', 320, 59) +
      bat('hcx-d-b1', 420, 56) + sw('hcx-d-pa', 550, 34, 'A') + sw('hcx-d-pb', 550, 100, 'B') + lamp('hcx-d-l1', 680, 59) +
      I('hcx-d-tt', 20, 190, '<div class="hd">真理値表</div><div class="hcx-row"><span>A · B</span><b>AND · OR</b></div>' + G_IN.map(function (p, k) {
        return '<div class="hcx-row" id="hcx-d-r' + k + '"><span>' + p[0] + ' · ' + p[1] + '</span><b><i id="hcx-d-and' + k + '">?</i> · <i id="hcx-d-or' + k + '">?</i></b></div>';
      }).join(''), { w: 360, cls: 'hcx-box blue hidden' }) +
      I('hcx-d-sh', 410, 190, '<div class="hd">クロード・シャノン、1937年</div><small>修士論文で、リレー回路がブール代数を実行できることを示した。回路を試行錯誤ではなく数学で設計できるようになった</small>', { w: 370, cls: 'hcx-box purple hidden' }) +
      G_ERA.map(function (e, k) {
        return I('hcx-d-era' + k, 20 + k * 192, 30, '<div class="hd">' + e[0] + '</div><b>' + e[1] + '</b><small>' + e[2] + '</small>', { w: 176, cls: 'hcx-box ' + e[3] + ' hidden' });
      }).join('') +
      I('hcx-d-sct', 20, 196, 'スイッチはいくつ? (棒の長さ = 桁数)', { w: 760, cls: 'hcx-cap hidden' }) +
      I('hcx-d-sc0', 20, 226, '<i class="hcx-hbar amber" style="width:' + Math.round(G_LOG[0] / 10 * 560) + 'px"></i><span class="hcx-lbl">ENIAC (1945年): 約18,000本の真空管、部屋いっぱい</span>', { w: 760, cls: 'hcx-bars hidden' }) +
      I('hcx-d-sc1', 20, 290, '<i class="hcx-hbar green" style="width:560px"></i><span class="hcx-lbl">今のスマホのチップ1つ: 数十億個のトランジスタ</span>', { w: 760, cls: 'hcx-bars hidden' }) +
      I('hcx-d-ha', 40, 60, '<b>A = 1</b>', { w: 70, h: 50, cls: 'hcx-box blue hcx-c hidden' }) +
      I('hcx-d-hb', 40, 170, '<b>B = 1</b>', { w: 70, h: 50, cls: 'hcx-box blue hcx-c hidden' }) +
      I('hcx-d-xor', 290, 60, '<b>XOR</b><small>どちらか一方</small>', { w: 110, h: 50, cls: 'hcx-box purple hcx-c hidden' }) +
      I('hcx-d-and', 290, 170, '<b>AND</b><small>両方</small>', { w: 110, h: 50, cls: 'hcx-box purple hcx-c hidden' }) +
      I('hcx-d-sum', 530, 60, f('<b>和 = {0}</b>', G_HA[3][1]), { w: 110, h: 50, cls: 'hcx-box green hcx-c hidden' }) +
      I('hcx-d-car', 530, 170, f('<b>繰り上がり = {0}</b>', G_HA[3][0]), { w: 110, h: 50, cls: 'hcx-box red hcx-c hidden' }) +
      I('hcx-d-one', 290, 250, f('2進数で 1 + 1 = <b>{0}{1}</b>', G_HA[3][0], G_HA[3][1]), { w: 350, cls: 'hcx-tag green hidden' }) +
      I('hcx-d-htt', 660, 40, '<div class="hd">半加算器</div><div class="hcx-row"><span>A B</span><b>C S</b></div>' + G_IN.map(function (p, k) {
        return '<div class="hcx-row"><span>' + p[0] + ' ' + p[1] + '</span><b>' + G_HA[k][0] + ' ' + G_HA[k][1] + '</b></div>';
      }).join(''), { w: 126, cls: 'hcx-box green hidden' }) +
      I('hcx-d-chain', 290, 300, '加算器をつなぎ、繰り上がりを次々に渡す。こうしてチップは64ビットの数を足す', { w: 490, cls: 'hcx-tag amber hidden' }) +
      moral('hcx-d-moral', '論理は同じ、スイッチが良くなる: そのたびに速く、安く、小さく'),
    steps: [
      { line: sN.at('t', 's1', 's2'), say: '<b>1937年</b>、クロード・シャノンは真/偽の論理を オン/オフ のスイッチで作れることを示しました。スイッチ2つを一列につなぎ、両方開いていると電流は流れず、ランプは消えたままです。', run: function (a) {
        gPaint(a, G_SER + ' hcx-d-tt hcx-d-sh', G_SERW, [0, 0], [0, 0], 1, 0, 'hcx-d-r0');
      }, wait: 4200 },
      { line: sN.at('s2'), say: 'A だけ、または B だけ閉じても、道はまだ切れているのでランプは消えたまま。AND は 0 です。', run: function (a) {
        gPaint(a, G_SER + ' hcx-d-tt hcx-d-sh', G_SERW, [1, 0], [0, 0], 3, 0, 'hcx-d-r2');
      }, wait: 3600 },
      { line: sN.at('s2'), say: '両方閉じると電流が流れ、ランプがつきます。<b>直列</b>のスイッチは AND を計算します。両方の入力が 1 のときだけ 1 です。', run: function (a) {
        gPaint(a, G_SER + ' hcx-d-tt hcx-d-sh', G_SERW, [1, 1], [0, 0], 4, 0, 'hcx-d-r3');
        a.flash('hcx-d-l0');
      }, wait: 3800 },
      { line: sN.at('s2'), say: '横に並べた<b>並列</b>なら、どちらか1つで足ります。それが OR です。AND、OR、NOT があれば、どんな論理でも作れます。', run: function (a) {
        gPaint(a, G_SER + ' ' + G_PAR + ' hcx-d-tt', G_SERW + ' ' + G_PARW, [1, 1], [1, 0], 4, 4, 'hcx-d-r2');
        a.flash('hcx-d-l1');
      }, wait: 4200 },
      { line: sN.at('h1', 'e1', 'e2'), say: '論理は変わらず、変わったのはスイッチです。<b>リレー</b>は金属が動いてカチッと鳴ります。<b>真空管</b>は何千倍も速く切り替わりますが、熱を持ち、切れてしまいます。', run: function (a) {
        gPaint(a, 'hcx-d-era0 hcx-d-era1', '', [0, 0], [0, 0], 0, 0);
      }, wait: 4000 },
      { line: sN.at('e3', 'e4'), say: '<b>1947年</b>、ベル研究所がトランジスタを作りました。ガラスも予熱もいらない固体のスイッチです。1958〜59年にはキルビーとノイスが多くのトランジスタを1つの<b>チップ</b>に載せました。', run: function (a) {
        gPaint(a, 'hcx-d-era0 hcx-d-era1 hcx-d-era2 hcx-d-era3', '', [0, 0], [0, 0], 0, 0);
        a.flash('hcx-d-era2 hcx-d-era3');
      }, wait: 4000 },
      { line: sN.at('e2', 'e4'), say: '規模は想像しにくいので、桁数で比べます。ENIAC は約18,000本の真空管で部屋を埋めました。今のスマホのチップ1つには<b>数十億個</b>のトランジスタがあります。', run: function (a) {
        gPaint(a, 'hcx-d-era0 hcx-d-era1 hcx-d-era2 hcx-d-era3 hcx-d-sct hcx-d-sc0 hcx-d-sc1', '', [0, 0], [0, 0], 0, 0);
      }, wait: 4200 },
      { line: sN.at('h2', 'g1'), say: 'ゲートは計算をします。A = 1 と B = 1 を <b>XOR</b> ゲートと <b>AND</b> ゲートに入れると、XOR は和の桁 0、AND は繰り上がり 1 を出します。', run: function (a) {
        gPaint(a, G_HAD + ' hcx-d-one', G_HAW, [0, 0], [0, 0], 0, 0);
        mark(a, GHW, G_HAW, 'hcx-amber');
      }, wait: 4200 },
      { line: sN.at('g1', 'g2'), say: 'この2つの組が<b>半加算器</b>です。加算器をつなぎ、パスカルの歯車と同じ繰り上がりを次々に渡せば、チップは64ビットの数を足せます。', run: function (a) {
        gPaint(a, G_HAD + ' hcx-d-one hcx-d-htt hcx-d-chain', G_HAW, [0, 0], [0, 0], 0, 0);
        mark(a, GHW, G_HAW, 'hcx-amber');
      }, wait: 4200 },
      { line: sN.at('h3', 'k1'), say: 'シャノンの論理はリレーでも真空管でもトランジスタでも同じです。新しいスイッチが出るたびに、コンピュータは<b>速く、安く、小さく</b>なりました。', run: function (a) {
        gPaint(a, G_HAD + ' hcx-d-one hcx-d-htt hcx-d-chain hcx-d-moral', G_HAW, [0, 0], [0, 0], 0, 0);
        mark(a, GHW, G_HAW, 'hcx-amber');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Stored Programs and the Fetch–Execute Cycle ======================= */
  var pN = notes('stored-program', [
    ['t', '# ENIAC (1945年): 速いが、準備は手作業'],
    ['a1', '- 新しい問題には、何日もかけてケーブルとスイッチを動かした'],
    ['b0', ''],
    ['h1', '# プログラム内蔵方式'],
    ['s1', '- プログラムをデータの隣、メモリに置く'],
    ['s2', '- 1945年の EDVAC 報告書 (フォン・ノイマンの草稿) で示された'],
    ['s3', '- 最初の実行: マンチェスター・ベイビー、1948年6月'],
    ['b1', ''],
    ['h2', '# サイクルをくり返す'],
    ['c1', '- フェッチ: プログラムカウンタが指す命令を読む'],
    ['c2', '- デコード: その意味を解読する'],
    ['c3', '- 実行: それを行い、カウンタを進める'],
    ['b2', ''],
    ['h3', '# プログラムはデータ'],
    ['d1', '- 配線ではなくメモリを書き換えてプログラムを変える'],
    ['d2', '- プログラムがプログラムを作る: コンパイラ、OS'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['k1', '- ソフトウェアは配線するものから、読み込むものになった']
  ]);
  var P_MEM = ['LOAD 7', 'ADD 8', 'STORE 9', 'HALT', 0, 0, 0, 20, 22, 0];
  var pRun = function (mem0) {
    var mem = mem0.slice(), pc = 0, acc = 0, out = [{ pc: 0, ir: '—', acc: 0, mem: mem.slice(), at: -1 }];
    for (var g = 0; g < 20; g++) {
      var ir = mem[pc], op = String(ir).split(' ')[0], arg = +String(ir).split(' ')[1];
      if (op === 'HALT') { out.push({ pc: pc, ir: ir, acc: acc, mem: mem.slice(), at: pc, halt: true }); break; }
      if (op === 'LOAD') acc = mem[arg];
      else if (op === 'ADD') acc += mem[arg];
      else if (op === 'SUB') acc -= mem[arg];
      else if (op === 'STORE') mem[arg] = acc;
      else throw new Error('stored-program: bad op ' + op);
      pc += 1;
      out.push({ pc: pc, ir: ir, acc: acc, mem: mem.slice(), at: arg });
    }
    return out;
  };
  var P_RUN = pRun(P_MEM);
  var P_MEM2 = P_MEM.slice(); P_MEM2[1] = 'SUB 8';
  var P_RUN2 = pRun(P_MEM2);
  var P_END = P_RUN[P_RUN.length - 1], P_END2 = P_RUN2[P_RUN2.length - 1];
  if (P_RUN.length !== 5 || P_END.mem[9] !== 42 || P_END2.mem[9] !== -2 || !P_END.halt) throw new Error('stored-program: data drifted');
  var P_ROW = ids('hcx-e-m', 10);
  var P_ALL = ['hcx-e-plug', 'hcx-e-pc', 'hcx-e-mem', 'hcx-e-cpu', 'hcx-e-cy0', 'hcx-e-cy1', 'hcx-e-cy2', 'hcx-e-res', 'hcx-e-load', 'hcx-e-res2',
    'hcx-e-made', 'hcx-e-hist', 'hcx-e-moral'];
  var P_PLUG = ['M 25 15 C 60 90 120 20 175 81', 'M 75 48 C 120 140 250 40 275 114', 'M 125 114 C 200 20 300 140 375 15', 'M 225 15 C 260 80 330 90 375 81'];
  var pMem = function (a, snap, edited) {
    snap.mem.forEach(function (v, k) { a.text('hcx-e-v' + k, String(v)); });
    mark(a, P_ROW, edited ? 'hcx-e-m1' : '', 'hcx-new');
  };
  var pPaint = function (a, shown, snap, phase, hot) {
    paint(a, P_ALL, shown);
    pMem(a, snap, shown.indexOf('hcx-e-load') >= 0);
    a.text('hcx-e-rpc', String(snap.pc)); a.text('hcx-e-rir', String(snap.ir)); a.text('hcx-e-racc', String(snap.acc));
    mark(a, ['hcx-e-cy0', 'hcx-e-cy1', 'hcx-e-cy2'], phase >= 0 ? 'hcx-e-cy' + phase : '', 'hcx-on');
    mark(a, P_ROW, hot || '', 'hcx-on');
  };
  var P_MEMS = 'hcx-e-mem hcx-e-cpu hcx-e-cy0 hcx-e-cy1 hcx-e-cy2';
  S.push({
    level: 'mid', id: 'stored-program', title: 'プログラム内蔵方式とフェッチ・実行サイクル', pillar: 'アーキテクチャ', file: 'stored-program.md',
    tag: '<b>プログラムをメモリに</b>データと並べて置いたことで、計算機は汎用のコンピュータになりました。',
    code: pN.code,
    html:
      I('hcx-e-plug', 300, 30, '<div class="hd">プラグボード</div><svg class="hcx-plugsvg" viewBox="0 0 400 130" aria-hidden="true">' +
        range(32).map(function (k) { return '<circle cx="' + (25 + (k % 8) * 50) + '" cy="' + (15 + Math.floor(k / 8) * 33) + '" r="6"/>'; }).join('') +
        P_PLUG.map(function (d, k) { return '<path class="hcx-cable hcx-cb' + k + '" d="' + d + '"/>'; }).join('') + '</svg>', { w: 420, cls: 'hcx-box gray hidden' }) +
      I('hcx-e-pc', 300, 220, '<div class="hd">ENIAC、1945年</div><small>当時としてはとても速いが、新しい問題のたびにケーブルの配線とスイッチを手で変える必要があり、何日もかかることもあった</small>', { w: 420, cls: 'hcx-box amber hidden' }) +
      I('hcx-e-mem', 20, 14, '<div class="hd">メモリ</div>' + P_MEM.map(function (v, k) {
        return '<div class="hcx-row ' + (k < 4 ? 'purple' : 'blue') + '" id="hcx-e-m' + k + '"><span>' + k + '</span><b id="hcx-e-v' + k + '">' + v + '</b></div>';
      }).join('') + '<small>紫 = プログラム · 青 = データ</small>', { w: 220, cls: 'hcx-box gray hidden' }) +
      I('hcx-e-cpu', 300, 14, '<div class="hd">プロセッサ</div>' +
        '<div class="hcx-row"><span>プログラムカウンタ</span><b id="hcx-e-rpc">0</b></div>' +
        '<div class="hcx-row"><span>命令</span><b id="hcx-e-rir">—</b></div>' +
        '<div class="hcx-row"><span>アキュムレータ</span><b id="hcx-e-racc">0</b></div>', { w: 260, cls: 'hcx-box red hidden' }) +
      I('hcx-e-cy0', 300, 160, 'フェッチ', { w: 80, cls: 'hcx-tag blue hidden' }) +
      I('hcx-e-cy1', 390, 160, 'デコード', { w: 80, cls: 'hcx-tag purple hidden' }) +
      I('hcx-e-cy2', 480, 160, '実行', { w: 80, cls: 'hcx-tag green hidden' }) +
      I('hcx-e-hist', 580, 14, '<div class="hd">その始まり</div><small>1945年: EDVAC 報告書<br>1948年: マンチェスター・ベイビーが最初の内蔵プログラムを実行<br>1949年: ケンブリッジの EDSAC が日常業務を開始</small>', { w: 200, cls: 'hcx-box purple hidden' }) +
      I('hcx-e-res', 300, 210, f('20 + 22 = <b>{0}</b>、9番地に保存', P_END.mem[9]), { w: 260, cls: 'hcx-tag green hidden' }) +
      I('hcx-e-load', 300, 260, 'ローダーが1番地に <b>SUB 8</b> を書く', { w: 260, cls: 'hcx-tag amber hidden' }) +
      I('hcx-e-res2', 300, 306, f('もう一度実行: 20 − 22 = <b>{0}</b>。ケーブルは1本も動かない', P_END2.mem[9]), { w: 260, cls: 'hcx-tag blue hidden' }) +
      I('hcx-e-made', 580, 210, '<div class="hd">プログラムを扱うプログラム</div><small>ローダー · アセンブラ · コンパイラ (1950年代) · OS · アプリストアと更新</small>', { w: 200, cls: 'hcx-box green hidden' }) +
      moral('hcx-e-moral', 'ソフトウェアは配線するものから、読み込むものになった'),
    steps: [
      { line: pN.at('t', 'a1'), say: '<b>ENIAC</b> (1945年) は電子式で速いのですが、プログラムはケーブルとスイッチで組みました。新しい問題には何日もの配線替えが必要になることもありました。', run: function (a) {
        pPaint(a, 'hcx-e-plug hcx-e-pc', P_RUN[0], -1);
      }, wait: 4000 },
      { line: pN.at('h1', 's1', 's2', 's3'), say: '解決策: <b>プログラムを数としてメモリに</b>、データのすぐ隣に置くことです。1945年の EDVAC 報告書が示し、1948年6月にマンチェスター・ベイビーが初めて実行しました。', run: function (a) {
        pPaint(a, P_MEMS + ' hcx-e-hist', P_RUN[0], -1);
      }, wait: 4400 },
      { line: pN.at('h2', 'c1', 'c2'), say: 'プロセッサは1つのサイクルをくり返します。<b>フェッチ</b>: プログラムカウンタが指す番地 (0) を読む。<b>デコード</b>:「LOAD 7」は7番地をアキュムレータにコピーするという意味です。', run: function (a) {
        pPaint(a, P_MEMS + ' hcx-e-hist', { pc: 0, ir: P_MEM[0], acc: 0, mem: P_MEM }, 1, 'hcx-e-m0');
        a.send('hcx-e-m0', 'hcx-e-cpu', 'LOAD 7');
      }, wait: 4200 },
      { line: pN.at('c3'), say: f('<b>実行</b>: アキュムレータは {0} になり、カウンタは 1 に進みます。', P_RUN[1].acc), run: function (a) {
        pPaint(a, P_MEMS + ' hcx-e-hist', P_RUN[1], 2, 'hcx-e-m7');
      }, wait: 3600 },
      { line: pN.at('c1', 'c2', 'c3'), say: f('次のサイクル:「ADD 8」をフェッチし、8番地を足します。アキュムレータは <b>{0}</b> です。', P_RUN[2].acc), run: function (a) {
        pPaint(a, P_MEMS + ' hcx-e-hist', P_RUN[2], 2, 'hcx-e-m1 hcx-e-m8');
      }, wait: 3600 },
      { line: pN.at('c3'), say: f('「STORE 9」はアキュムレータをメモリに書き戻します。9番地は {0} になりました。', P_RUN[3].mem[9]), run: function (a) {
        pPaint(a, P_MEMS + ' hcx-e-hist', P_RUN[3], 2, 'hcx-e-m2 hcx-e-m9');
      }, wait: 3600 },
      { line: pN.at('c1'), say: '「HALT」: サイクルが止まります。4つの命令は、どれも数と同じメモリから読み出されました。', run: function (a) {
        pPaint(a, P_MEMS + ' hcx-e-hist hcx-e-res', P_END, 0, 'hcx-e-m3');
      }, wait: 3600 },
      { line: pN.at('h3', 'd1'), say: 'プログラムはただのデータなので、別のプログラムが<b>書き換え</b>られます。1番地に SUB 8 を入れて再実行すると、答えが変わります。誰もケーブルに触れていません。', run: function (a) {
        pPaint(a, P_MEMS + ' hcx-e-res hcx-e-load hcx-e-res2', P_END2, 0, 'hcx-e-m9');
      }, wait: 4400 },
      { line: pN.at('d2'), say: '次に、プログラムを読み書きするプログラムが生まれました。ローダー、アセンブラ、1950年代の<b>コンパイラ</b>、のちに OS やアプリの更新です。', run: function (a) {
        pPaint(a, P_MEMS + ' hcx-e-res hcx-e-load hcx-e-res2 hcx-e-made', P_END2, -1, '');
      }, wait: 4200 },
      { line: pN.at('h4', 'k1'), say: 'だから1台のスマホがカメラにも地図にも銀行にもなれます。ハードウェアはそのままで、<b>ソフトウェアを読み込む</b>のです。', run: function (a) {
        pPaint(a, P_MEMS + ' hcx-e-res hcx-e-load hcx-e-res2 hcx-e-made hcx-e-moral', P_END2, -1, '');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Chips, Moore's Law and a Japanese Calculator ======================= */
  var mN = notes('moores-law', [
    ['t', '# 1971年: Intel 4004'],
    ['a1', '- 最初期のマイクロプロセッサの1つ: CPU 全体を1チップに'],
    ['a2', '- 日本の電卓メーカー、ビジコンの注文から生まれた'],
    ['a3', '- ビジコンの嶋正利が設計に加わった'],
    ['a4', '- トランジスタは約2,300個'],
    ['b0', ''],
    ['h1', '# ムーアの法則'],
    ['m1', '- 1965年: ゴードン・ムーアはチップの部品数が毎年倍になると気づいた'],
    ['m2', '- 1975年: 約2年ごとに修正した'],
    ['m3', '- 自然法則ではなく、産業についての観察'],
    ['b1', ''],
    ['h2', '# 倍々は積み重なる'],
    ['d1', '- 2,300 を25回倍にすると ≈ 770億 (50年)'],
    ['d2', '- 2020年代の実際のチップ: 数百億'],
    ['b2', ''],
    ['h3', '# 熱の壁'],
    ['w1', '- 2000年代半ば: クロック周波数が伸びなくなった (約3〜4 GHz)'],
    ['w2', '- 代わりにチップはコアを増やした'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['k1', '- 着実な倍増が、昨日の不可能を安くした']
  ]);
  var M_T0 = 2300, M_Y0 = 1971, M_YEARS = [1971, 1981, 1991, 2001, 2011, 2021];
  var M_V = M_YEARS.map(function (y) { return M_T0 * Math.pow(2, (y - M_Y0) / 2); });
  if (M_V[5] !== 77175193600 || M_V[1] !== 73600 || M_V[2] !== 2355200) throw new Error('moores-law: data drifted');
  /* log chart: x 1971..2021 -> 104..509 ; y log10 3..11 -> 370..170 */
  var mx = function (y) { return 104 + (y - 1971) * 8.1; };
  var my = function (v) { return 370 - (Math.log(v) / Math.LN10 - 3) * 25; };
  var M_LBL = ['約2,300', '73,600', '240万', '7,500万', '24億', '770億'];
  var M_LV = [2300, 73600, 2.4e6, 75e6, 2.4e9, 77e9];      /* the values the labels show */
  M_V.forEach(function (v, k) { if (Math.abs(M_LV[k] - v) / v > 0.05) throw new Error('moores-law: label ' + k + ' drifted'); });
  var M_DOUBLE = [1, 2, 4, 8, 16, 32];
  var M_PT = ids('hcx-f-p', 6), M_PL = ids('hcx-f-q', 6), M_DB = ids('hcx-f-d', 6);
  var M_GRID = [3, 5, 7, 9, 11], M_GL = ['1千', '10万', '1千万', '10億', '1千億'];
  var M_CHART = ['hcx-f-frame', 'hcx-f-ct'].concat(ids('hcx-f-g', 5), ids('hcx-f-x', 6));
  var M_ALL = ['hcx-f-bus', 'hcx-f-4004', 'hcx-f-shima', 'hcx-f-band', 'hcx-f-clk', 'hcx-f-cf', 'hcx-f-cores', 'hcx-f-dt', 'hcx-f-moral'].concat(M_CHART, M_PT, M_PL, M_DB);
  var M_CLK = 'M 594 378 L 660 336 L 716 284 L 778 284';
  var mPaint = function (a, shown, nPts, w) {
    var s = shown;
    if (nPts > 0) s += ' ' + M_CHART.join(' ') + ' ' + M_PT.slice(0, nPts).join(' ') + ' ' + M_PL.slice(0, nPts).join(' ');
    paint(a, M_ALL, s);
    wires(a, ['hcx-f-line', 'hcx-f-cw'], w || '');
  };
  S.push({
    level: 'mid', id: 'moores-law', title: 'チップ、ムーアの法則、日本の電卓', pillar: '規模', file: 'moore.md',
    tag: '<b>日本の電卓</b>のために注文されたチップが、50年にわたる倍増の始まりでした。',
    code: mN.code,
    html:
      svg(wire('hcx-f-line', 'M ' + mx(1971) + ' ' + my(M_V[0]).toFixed(1) + ' L ' + mx(2021) + ' ' + my(M_V[5]).toFixed(1), { cls: 'dashed hcx-blue', marker: 'none' }) +
        wire('hcx-f-cw', M_CLK, { cls: 'hcx-thick hcx-red', marker: 'none' })) +
      I('hcx-f-bus', 20, 14, '<div class="hd">ビジコン、日本 (1969年)</div><small>新しい印字式電卓のために専用チップ一式を求めた</small>', { w: 240, cls: 'hcx-box amber hidden' }) +
      I('hcx-f-4004', 280, 14, '<div class="hd">Intel 4004 (1971年)</div><small>多数のチップの代わりに1チップの4ビット CPU: プログラムで役割を決める汎用部品</small>', { w: 240, cls: 'hcx-box blue hidden' }) +
      I('hcx-f-shima', 20, 110, '設計: フェデリコ・ファジン、嶋正利、テッド・ホフ、スタン・メイザー', { w: 500, cls: 'hcx-tag gray hidden' }) +
      I('hcx-f-frame', 104, 170, '', { w: 410, h: 200, cls: 'hcx-frame hidden' }) +
      I('hcx-f-ct', 104, 150, 'チップあたりのトランジスタ数 (対数目盛: 1目盛ごとに ×100)', { w: 440, cls: 'hcx-cap hidden' }) +
      M_GRID.map(function (g, k) {
        return I('hcx-f-g' + k, 104, Math.round(370 - (g - 3) * 25), '<span class="hcx-gl">' + M_GL[k] + '</span>', { w: 410, cls: 'hcx-grid hidden' });
      }).join('') +
      M_YEARS.map(function (y, k) { return I('hcx-f-x' + k, mx(y) - 20, 374, String(y), { w: 40, cls: 'hcx-lab hidden' }); }).join('') +
      M_V.map(function (v, k) {
        return I('hcx-f-p' + k, Math.round(mx(M_YEARS[k]) - 7), Math.round(my(v) - 7), '', { cls: 'hcx-dot ' + (k === 0 ? 'amber' : 'blue') + ' hidden' }) +
          (k === 0 ? I('hcx-f-q' + k, Math.round(mx(M_YEARS[k]) + 12), Math.round(my(v) - 22), M_LBL[k], { w: 100, cls: 'hcx-num hidden' }) :
            I('hcx-f-q' + k, Math.round(mx(M_YEARS[k]) - 104), Math.round(my(v) - 28), M_LBL[k], { w: 100, cls: 'hcx-num hcx-r hidden' }));
      }).join('') +
      I('hcx-f-band', mx(2016), my(1e11), '<span>実際のチップ</span>', { w: 70, h: Math.round(my(1e10) - my(1e11)), cls: 'hcx-band hidden' }) +
      I('hcx-f-dt', 570, 150, '2年ごとに倍', { w: 210, cls: 'hcx-cap hcx-c hidden' }) +
      M_DOUBLE.map(function (d, k) {
        return I('hcx-f-d' + k, 576 + k * 34, 370 - d * 6, '<span>×' + d + '</span>', { w: 26, h: d * 6, cls: 'hcx-vbar blue hcx-db hidden' });
      }).join('') +
      I('hcx-f-cf', 590, 260, '<span class="hcx-cl0">1971</span><span class="hcx-cl1">2005</span><span class="hcx-cl2">現在</span>', { w: 190, h: 124, cls: 'hcx-frame hcx-cfr hidden' }) +
      I('hcx-f-clk', 570, 150, '<div class="hd">クロック周波数</div><small>4004: 740 kHz → 2000年代半ば: 約3〜4 GHz、その後は横ばい (熱)</small>', { w: 210, cls: 'hcx-box red hidden' }) +
      I('hcx-f-cores', 20, 14, '<div class="hd">だから: 速いコアではなく、多くのコア</div><div class="hcx-cores">' + [1, 2, 4, 8].map(function (n) {
        return '<span class="hcx-chip">' + range(n).map(function () { return '<i></i>'; }).join('') + '<b>' + n + '</b></span>';
      }).join('') + '</div>', { w: 500, cls: 'hcx-box green hidden' }) +
      moral('hcx-f-moral', '着実な倍増が、昨日の不可能を安くした'),
    steps: [
      { line: mN.at('t', 'a1', 'a2'), say: '1969年、日本の電卓メーカー<b>ビジコン</b>が Intel に専用チップを頼みました。Intel は代わりに、プログラムで動く汎用チップを1つ提案しました。1971年に発売された <b>4004</b> です。', run: function (a) {
        mPaint(a, 'hcx-f-bus hcx-f-4004', 0);
      }, wait: 4400 },
      { line: mN.at('a3', 'a4'), say: 'ビジコンの技術者<b>嶋正利</b>が Intel のチームと設計に取り組みました。チップのトランジスタは約 <b>2,300</b> 個でした。', run: function (a) {
        mPaint(a, 'hcx-f-bus hcx-f-4004 hcx-f-shima', 1);
      }, wait: 3800 },
      { line: mN.at('h1', 'm1', 'm2'), say: 'ゴードン・ムーアは、チップの部品数が<b>倍々</b>に増えていることに気づき、1975年に約2年ごとと定めました。6回倍にするだけで ×32 です。', run: function (a) {
        mPaint(a, 'hcx-f-bus hcx-f-4004 hcx-f-shima hcx-f-dt ' + M_DB.join(' '), 1);
      }, wait: 4200 },
      { line: mN.at('d1'), say: f('対数目盛では、着実な倍増は直線になります。1981年: {0}。1991年: {1}。', M_LBL[1], M_LBL[2]), run: function (a) {
        mPaint(a, 'hcx-f-bus hcx-f-4004 hcx-f-shima hcx-f-dt ' + M_DB.join(' '), 3, 'hcx-f-line');
      }, wait: 4000 },
      { line: mN.at('d1'), say: f('2021年まで続けると、25回の倍増で 2,300 が約 <b>{0}</b> になります。', M_LBL[5]), run: function (a) {
        mPaint(a, 'hcx-f-bus hcx-f-4004 hcx-f-shima hcx-f-dt ' + M_DB.join(' '), 6, 'hcx-f-line');
        a.flash('hcx-f-p5');
      }, wait: 4000 },
      { line: mN.at('d2', 'm3'), say: '2020年代の実際のチップは<b>数百億</b>個で、線の近くにあります。ムーアの法則は自然法則ではなく、大変な努力で守られてきた産業の目標でした。', run: function (a) {
        mPaint(a, 'hcx-f-bus hcx-f-4004 hcx-f-shima hcx-f-band hcx-f-dt ' + M_DB.join(' '), 6, 'hcx-f-line');
      }, wait: 4400 },
      { line: mN.at('h3', 'w1'), say: '止まったものが1つあります。<b>クロック周波数</b>です。2000年代半ば、クロックを上げるとチップが熱くなりすぎ、約3〜4 GHz で横ばいになりました。', run: function (a) {
        mPaint(a, 'hcx-f-bus hcx-f-4004 hcx-f-shima hcx-f-band hcx-f-clk hcx-f-cf', 6, 'hcx-f-line hcx-f-cw');
      }, wait: 4200 },
      { line: mN.at('w2'), say: 'チップメーカーは増えたトランジスタを<b>コアの追加</b>に使いました。速くするには、ソフトウェアが仕事を並列に分ける必要が出てきました。', run: function (a) {
        mPaint(a, 'hcx-f-cores hcx-f-band hcx-f-clk hcx-f-cf', 6, 'hcx-f-line hcx-f-cw');
      }, wait: 4000 },
      { line: mN.at('h4', 'k1'), say: '50年の倍増は、電卓のチップをスマホ、クラウドのサーバー、AI を学習させる GPU へと変えました。', run: function (a) {
        mPaint(a, 'hcx-f-cores hcx-f-band hcx-f-clk hcx-f-cf hcx-f-moral', 6, 'hcx-f-line hcx-f-cw');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'switches-logic': {
      facts: [['ブール代数', '真/偽の値と AND、OR、NOT の論理。ジョージ・ブール、1854年'],
        ['シャノン (1937年)', 'スイッチ回路とブール代数を結びつけた修士論文'],
        ['トランジスタ (1947年)', 'ベル研究所のバーディーン、ブラッテン、ショックレー。1956年ノーベル物理学賞'],
        ['集積回路', 'ジャック・キルビー (テキサス・インスツルメンツ、1958年) とロバート・ノイス (フェアチャイルド、1959年)'],
        ['半加算器', '和のビットに XOR、繰り上がりのビットに AND']],
      pitfalls: ['コンピュータには10進のハードウェアが必要だと考えること: スイッチには確実な状態が2つあるので2進が勝った。',
        'NOT を忘れること: AND と OR だけではすべての関数を作れない。NAND だけなら作れる。'],
      uses: ['CPU の命令はすべてこうしたゲートでできています。チップ設計者は Verilog などの言語でそれを書きます。',
        'リレーとスイッチの論理は今も工場の制御を動かしています (PLC のラダー図)。'],
      interview: [{ q: 'NAND ゲートが万能と呼ばれるのはなぜですか?', a: 'どんなブール関数も NAND ゲートだけで作れるからです。NOT は2つの入力をつないだ NAND で、AND と OR はそこから作れます。' }]
    },
    'stored-program': {
      facts: [['プログラム内蔵式コンピュータ', '命令とデータが同じメモリを共有する'],
        ['フォン・ノイマン型アーキテクチャ', 'プロセッサ + メモリ + 入出力。プロセッサとメモリの間の経路は1本'],
        ['マンチェスター・ベイビー', '1948年6月21日に最初の内蔵プログラムを実行した'],
        ['フェッチ・デコード・実行', 'すべてのプロセッサがくり返す基本のサイクル']],
      pitfalls: ['考えを1人の手柄にすること: エッカート、モークリー、チューリングなども取り組んだ。EDVAC の草稿にフォン・ノイマンの名前が載った。',
        'ENIAC が最初からプログラム内蔵式だったと考えること: 配線で設定していた (のちに改造された)。'],
      uses: ['「フォン・ノイマン・ボトルネック」(メモリがプロセッサより遅い) は、キャッシュがある理由や、AI チップがメモリを演算の近くに置く理由を説明します。',
        'コードはデータ: コンパイラ、JIT エンジン、マルウェアはどれもこの仕組みで動きます。'],
      interview: [{ q: 'プログラムカウンタは何をしますか?', a: '次の命令の番地を持っています。フェッチはその番地を読み、ふつうは1つ進みます。ジャンプはそれを変えて分岐やループを作ります。' }]
    },
    'moores-law': {
      facts: [['ムーアの法則', 'チップあたりのトランジスタ数は約2年で倍になる (ムーア、1965年。1975年に修正)'],
        ['Intel 4004 (1971年)', '最初期の1チップ CPU。トランジスタ約2,300個。ビジコンの電卓のために作られた'],
        ['デナード・スケーリング', 'トランジスタが小さくなるほど1個あたりの電力が減るという関係。2000年代半ばに崩れた'],
        ['マルチコア', '1つのチップに複数のプロセッサコア。熱の壁への答え']],
      pitfalls: ['ムーアの法則を速度の倍増と読むこと: トランジスタの数の話で、クロック周波数はずっと前に伸びが止まった。',
        '永遠に続くと思うこと: ペースは落ち、トランジスタ1個あたりのコストも以前ほど下がらない。'],
      uses: ['計画: 今は高い計算力も数年で安くなることが多く、製品のロードマップを左右します。',
        '今の日本の半導体への取り組み (たとえば新しい先端工場) は、この競争での立場を取り戻すことをめざしています。'],
      interview: [{ q: 'トランジスタ数は増え続けたのに、クロック周波数が伸びなくなったのはなぜですか?', a: '電力と熱です。トランジスタが小さくなっても効率が上がらなくなると、クロックを上げたチップは冷やしきれないほど熱くなります。そこで増えたトランジスタはコアとキャッシュに回されました。' }]
    }
  });
})();
