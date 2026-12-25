/* Strategy & Business Models track: Advanced lessons (level 'adv'):
 * lasting advantage (VRIO and moats), platforms and network effects, LTV, CAC and payback.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of the notes in `code`.
 * Steps build on each other; a jump replays every earlier step with transitions off.
 * Every number on stage comes from the data at the top of each lesson and is checked (throws on drift).
 * People, companies and figures are fictional examples. Every class and id starts with stm3- (CSS: advanced.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var S = [];

  /* ======================= 8. Lasting Advantage: VRIO ======================= */
  /* [resource, passes [valuable, rare, hard to copy, organised]] */
  var VR = [
    ['紙のファイル管理', [0, 0, 0, 0]],
    ['フォークリフトと棚', [1, 0, 0, 0]],
    ['北海道の冷蔵倉庫', [1, 1, 0, 0]],
    ['長年の顧客注文データ', [1, 1, 1, 0]],
    ['自社開発の配送ルート計画ソフト', [1, 1, 1, 1]]
  ];
  var RESULT = [['劣位', 'red'], ['同等', 'gray'], ['一時的な優位', 'amber'], ['活かされていない優位', 'purple'], ['持続的な優位', 'green']];
  var FAIL = VR.map(function (v) { var f = v[1].indexOf(0); return f < 0 ? 4 : f; });
  if (FAIL.join() !== '0,1,2,3,4') throw new Error('vrio: data drifted');
  var GATES = ['価値がある？', '希少？', '模倣が難しい？', '組織で活用？'];
  var GX = function (g) { return 226 + g * 100; };
  var RY = function (r) { return 62 + r * 56; };
  var vrHtml =
    GATES.map(function (g, k) { return I('stm3-vr-g' + k, GX(k), 18, '<b>' + 'VRIO'.charAt(k) + '</b>' + g, { w: 92, cls: 'stm3-gate hidden' }); }).join('') +
    GATES.map(function (g, k) { return I('stm3-vr-gl' + k, GX(k) + 45, 50, '', { w: 2, h: 290, cls: 'stm3-gline hidden' }); }).join('') +
    VR.map(function (v, r) {
      return I('stm3-vr-r' + r, 20, RY(r), v[0], { w: 190, h: 44, cls: 'card gray stm3-res hidden' }) +
        range(4).map(function (g) {
          return I('stm3-vr-x' + r + g, GX(g) + 31, RY(r) + 10, g < FAIL[r] ? '✓' : '✗', { w: 28, h: 26, cls: 'stm3-mark ' + (g < FAIL[r] ? 'green' : 'red') + ' hidden' });
        }).join('') +
        I('stm3-vr-k' + r, 202, RY(r) + 16, '', { w: 14, h: 14, cls: 'stm3-tok hidden' }) +
        I('stm3-vr-o' + r, 632, RY(r) + 9, RESULT[FAIL[r]][0], { w: 148, cls: 'stm3-res-tag ' + RESULT[FAIL[r]][1] + ' hidden' });
    }).join('');
  /* evaluate gate g for every row still alive */
  var gate = function (a, g) {
    a.show('stm3-vr-g' + g + ' stm3-vr-gl' + g); a.add('stm3-vr-g' + g, 'stm3-on');
    VR.forEach(function (v, r) {
      if (FAIL[r] < g) return;
      a.move('stm3-vr-k' + r, GX(g) + 38, RY(r) + 16); a.show('stm3-vr-x' + r + g);
      if (FAIL[r] === g) {
        a.add('stm3-vr-k' + r, 'stm3-stop'); a.show('stm3-vr-o' + r); tone(a, 'stm3-vr-r' + r, RESULT[g][1]);
      }
    });
  };
  S.push({
    level: 'adv', id: 'vrio', title: '持続的な優位：VRIO', pillar: '競争優位', file: 'vrio.md',
    tag: '価値があり、希少で、<b>模倣が難しく</b>、<b>実際に活用されている</b>資源だけが、持続的な優位を生みます。',
    code: [
      '# VRIO',
      'どの資源が持続的な優位を生むか？',
      '倉庫会社 Kaze Fulfilment が 5 つの資源を確認する',
      '',
      '# 4 つの問いを順番に',
      '- V：価値があるか？ コストを下げるか、価値を足すか',
      '- R：希少か？ 持っている競合は少ないか',
      '- I：模倣が難しいか？ まねるのに費用や時間がかかるか',
      '- O：組織で活用できているか？ 実際に使っているか',
      '',
      '# 結果',
      '- V で不合格：劣位',
      '- R で不合格：同等（どこも持っている）',
      '- I で不合格：一時的な優位',
      '- O で不合格：活かされていない優位',
      '- 4 つすべて合格：持続的な優位',
      '',
      '# 模倣が難しい理由',
      '- 長い年月をかけて築いた；多くの部分がつながっている；',
      '  ノウハウが人とデータに宿っている',
      '',
      '# モート（堀）',
      '- ネットワーク効果、スイッチングコスト、規模、',
      '  ブランド、特許や許認可',
      '',
      '# 出典',
      '- Jay Barney、資源ベース理論（1991）'
    ].join('\n'),
    html:
      I('stm3-vr-hd', 20, 22, 'Kaze Fulfilment', { w: 190, cls: 'stm3-cap hidden' }) +
      vrHtml +
      I('stm3-vr-why', 20, 352, '<span class="stm3-lbl">模倣が難しい理由：</span> <span class="chip">8 年かけて構築</span> <span class="chip">多くの部分が連動</span> <span class="chip">人に宿るノウハウ</span>',
        { w: 760, cls: 'stm3-chips hidden' }) +
      I('stm3-vr-moat', 20, 352, '<span class="stm3-lbl">モート：</span> <span class="chip blue">ネットワーク効果</span> <span class="chip blue">スイッチングコスト</span> <span class="chip blue">規模</span> <span class="chip blue">ブランド</span> <span class="chip blue">特許</span>',
        { w: 760, cls: 'stm3-chips hidden' }) +
      moral('stm3-vr-moral', '持続的な優位とは、価値があり、希少で、模倣が難しく、活用されているもの'),
    steps: [
      { line: [0, 1, 2], say: '<b>Kaze Fulfilment</b> は倉庫を運営しています。5 つの資源のうち、<b>持続的な優位</b>を生むのはどれでしょうか？', run: function (a) {
        a.show('stm3-vr-hd'); VR.forEach(function (v, r) { a.show('stm3-vr-r' + r + ' stm3-vr-k' + r); });
      }, wait: 3400 },
      { line: [4, 5, 11], say: '関門 1：<b>価値がある</b>か？ 紙のファイル管理は全員の仕事を遅くします。すぐに不合格で、<b>劣位</b>です。', run: function (a) {
        gate(a, 0);
      }, wait: 4000 },
      { line: [6, 12], say: '関門 2：<b>希少</b>か？ フォークリフトと棚はどの倉庫にもあります。役に立ちますが、<b>同等</b>にすぎません。', run: function (a) {
        gate(a, 1);
      }, wait: 3800 },
      { line: [7, 13], say: '関門 3：<b>模倣が難しい</b>か？ 競合は約 2 年で冷蔵倉庫を建てられます。その優位は<b>一時的</b>です。', run: function (a) {
        gate(a, 2);
      }, wait: 4000 },
      { line: [8, 14], say: '関門 4：会社はそれを<b>活用する体制</b>があるか？ 長年の注文データは誰も分析しないまま眠っています。<b>活かされていない優位</b>です。', run: function (a) {
        gate(a, 3);
      }, wait: 4000 },
      { line: [15], say: '配送ルート計画ソフトは 4 つの関門すべてに合格します。これが唯一の<b>持続的な優位</b>なので、守り、投資します。', run: function (a) {
        a.show('stm3-vr-o4'); tone(a, 'stm3-vr-r4', 'green'); a.add('stm3-vr-r4', 'glow'); a.move('stm3-vr-k4', 600, RY(4) + 16); a.add('stm3-vr-k4', 'stm3-win');
      }, wait: 3800 },
      { line: [17, 18, 19], say: 'なぜ競合はまねできないのでしょうか？ <b>8 年かけて築かれ</b>、多くの部分がつながり、ノウハウが人とデータに宿っているからです。', run: function (a) {
        a.show('stm3-vr-why');
      }, wait: 4000 },
      { line: [21, 22, 23], say: '持続的な優位はよく<b>モート（堀）</b>と呼ばれます。ネットワーク効果、スイッチングコスト、規模、ブランド、特許や許認可です。', run: function (a) {
        a.hide('stm3-vr-why'); a.show('stm3-vr-moat');
      }, wait: 3800 },
      { line: [25, 26], say: '持続的な優位とは、価値があり、希少で、<b>模倣が難しく</b>、実際に<b>活用されている</b>ものです。', run: function (a) {
        a.show('stm3-vr-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 9. Platforms and Network Effects ======================= */
  var HX = 96, CXP = 444, NY = function (k) { return 58 + k * 50; };
  var BOOKING = 4000, TAKE = 0.15, BOOKINGS = 5000;
  var FEE = BOOKING * TAKE, MONTHLY = FEE * BOOKINGS;
  var matches = function (h, c) { return h * c; };
  if (FEE !== 600 || MONTHLY !== 3000000 || matches(3, 3) !== 9 || matches(6, 6) !== 36 || matches(6, 6) / matches(3, 3) !== 4) throw new Error('platforms: data drifted');
  var pfLines = '', pfNodes = '';
  range(6).forEach(function (i) {
    range(6).forEach(function (j) {
      pfLines += wire('stm3-pf-l' + i + j, 'M ' + (HX + 14) + ' ' + (NY(i) + 14) + ' L ' + (CXP + 14) + ' ' + (NY(j) + 14), { cls: 'stm3-match', marker: 'none' });
    });
    pfNodes += I('stm3-pf-h' + i, HX, NY(i), '⌂', { w: 28, h: 28, cls: 'stm3-node blue hidden' }) +
      I('stm3-pf-c' + i, CXP, NY(i), '✦', { w: 28, h: 28, cls: 'stm3-node green hidden' });
  });
  var lineIds = function (n) { var o = []; range(n).forEach(function (i) { range(n).forEach(function (j) { o.push('stm3-pf-l' + i + j); }); }); return o.join(' '); };
  var nodeIds = function (n, side) { return range(n).map(function (k) { return 'stm3-pf-' + side + k; }).join(' '); };
  var grow = function (a, n) {
    a.show(nodeIds(n, 'h') + ' ' + nodeIds(n, 'c')); a.draw(lineIds(n));
    a.text('stm3-pf-nh', String(n)); a.text('stm3-pf-nc', String(n)); a.set('stm3-pf-nm', String(matches(n, n)));
  };
  S.push({
    level: 'adv', id: 'platforms', title: 'プラットフォームとネットワーク効果', pillar: 'ビジネスモデル', file: 'platforms.md',
    tag: 'プラットフォームは<b>2 つのグループをつなぎます</b>。片方が増えるほど、もう片方にとっての価値が高まります。',
    code: [
      '# プラットフォーム',
      'パイプライン：製品を作って売る',
      'プラットフォーム：2 つのグループをつなぎ、手数料を取る',
      '',
      '# ネットワーク効果',
      '- 3 世帯 × 3 人の清掃員 = 9 通りのマッチング',
      '- 6 × 6 = 36：利用者が 2 倍でマッチングは 4 倍',
      '- サイド間効果：清掃員が増える → 待ち時間が短くなる',
      '  → 世帯が増える → 仕事が増える → 清掃員が増える',
      '',
      '# コールドスタート',
      '- 空っぽの市場には誰も参加しない',
      '- まず片側に補助を出す（稼働時間を保証）',
      '- 小さく始める：まず 1 つの区から広げる',
      '',
      '# お金',
      '- 手数料率：¥4,000 の予約の 15% = ¥600',
      '- 月 5,000 件の予約 = ¥3M',
      '',
      '# リスク',
      '- 最初のマッチング後にプラットフォームを通さなくなる',
      '- マルチホーミング：競合 2 社のアプリを併用する'
    ].join('\n'),
    html:
      I('stm3-pf-lh', HX - 40, 20, '世帯', { w: 110, cls: 'stm3-side blue hidden' }) +
      I('stm3-pf-lc', CXP - 40, 20, '清掃員', { w: 110, cls: 'stm3-side green hidden' }) +
      svg(pfLines +
        wire('stm3-pf-loop1', 'M 150 34 C 210 0, 330 0, 390 34', { cls: 'stm3-loop' }) +
        wire('stm3-pf-loop2', 'M 390 360 C 330 392, 210 392, 150 360', { cls: 'stm3-loop' }) +
        wire('stm3-pf-by', 'M ' + (HX + 28) + ' ' + (NY(5) + 26) + ' C 220 372, 340 372, ' + CXP + ' ' + (NY(5) + 26), { cls: 'stm3-bypass dashed' })) +
      pfNodes +
      I('stm3-pf-hub', 190, 170, '<b>Tasuki</b><small>清掃アプリ · 名古屋</small>', { w: 160, cls: 'card purple stm3-hub hidden' }) +
      I('stm3-pf-empty', 170, 236, '空っぽの市場には誰も来ない', { w: 200, cls: 'stm3-warn hidden' }) +
      I('stm3-pf-sub', CXP - 66, 340, '1 か月目は稼働時間を保証', { w: 160, cls: 'stm3-badge green hidden' }) +
      I('stm3-pf-ward', 150, 132, 'まず 1 つの区から', { w: 240, cls: 'stm3-badge2 hidden' }) +
      I('stm3-pf-stats', 540, 20, '<div class="hd">マッチングの数</div>' +
        '<div class="field"><i>世帯</i><b id="stm3-pf-nh">0</b></div><div class="field"><i>清掃員</i><b id="stm3-pf-nc">0</b></div>' +
        '<div class="field stm3-tot"><i>マッチング</i><b id="stm3-pf-nm">0</b></div>', { w: 240, cls: 'card blue hidden' }) +
      I('stm3-pf-money', 540, 176, '<div class="hd">手数料率</div><div class="stm3-eq">¥4,000 の予約 × 15% = <b>¥600</b></div>' +
        '<div class="stm3-eq">月 5,000 件の予約 = <b>¥3M</b></div>', { w: 240, cls: 'card green hidden' }) +
      I('stm3-pf-risk', 540, 268, '<div class="hd">リスク</div><div class="stm3-eq">✗ アプリを通さない取引</div><div class="stm3-eq">✗ 競合アプリとの併用</div>',
        { w: 240, cls: 'card red hidden' }) +
      moral('stm3-pf-moral', 'コールドスタートを乗り越え、両側が互いを育てる仕組みを作る'),
    steps: [
      { line: [0, 1, 2], say: 'パイプラインは製品を作って売ります。Tasuki のような<b>プラットフォーム</b>は、世帯と家事清掃員をつなぎ、手数料を受け取ります。', run: function (a) {
        a.show('stm3-pf-hub stm3-pf-lh stm3-pf-lc stm3-pf-stats');
      }, wait: 3800 },
      { line: [4, 5], say: '世帯が 3、清掃員が 3 なら、<b>9 通りのマッチング</b>があります。', run: function (a) {
        grow(a, 3);
      }, wait: 3200 },
      { line: [6], say: '両側を 6 に倍増すると <b>36</b> 通りです。利用者は 2 倍、マッチングは 4 倍。価値は規模より速く伸びます。', run: function (a) {
        grow(a, 6);
      }, wait: 3800 },
      { line: [7, 8], say: '両側が互いを引き寄せます。清掃員が増えれば<b>待ち時間が短くなり</b>、世帯が増え、さらに仕事が増えます。', run: function (a) {
        a.draw('stm3-pf-loop1 stm3-pf-loop2');
      }, wait: 4000 },
      { line: [10, 11], say: 'でも初日は空っぽです。清掃員がいないので世帯も来ない、世帯がいないので清掃員も来ない。これが<b>コールドスタート</b>です。', run: function (a) {
        a.hide(nodeIds(6, 'h') + ' ' + nodeIds(6, 'c')); a.rm(lineIds(6) + ' stm3-pf-loop1 stm3-pf-loop2', 'drawn');
        a.text('stm3-pf-nh', '0'); a.text('stm3-pf-nc', '0'); a.text('stm3-pf-nm', '0'); a.show('stm3-pf-empty');
      }, wait: 3800 },
      { line: [12, 13], say: '解決策：<b>片側に補助を出し</b>（清掃員に 1 か月目の稼働時間を保証）、<b>1 つの区</b>から始めて供給を密にします。', run: function (a) {
        a.hide('stm3-pf-empty'); a.show('stm3-pf-sub stm3-pf-ward'); a.show(nodeIds(4, 'c'));
        a.later(700, function () { grow(a, 4); });
      }, wait: 4200 },
      { line: [15, 16, 17], say: '収益：Tasuki は<b>15% の手数料</b>、つまり ¥4,000 の予約ごとに ¥600 を受け取ります。月 5,000 件で ¥3M です。', run: function (a) {
        a.later(0, function () { grow(a, 6); }); a.show('stm3-pf-money'); a.draw('stm3-pf-loop1 stm3-pf-loop2');
      }, wait: 4000 },
      { line: [19, 20, 21], say: '2 つのリスクに注意します。一度よいマッチングができると、アプリを<b>通さずに</b>直接取引されることがあり、両側が競合アプリを併用することもあります。', run: function (a) {
        a.draw('stm3-pf-by'); a.show('stm3-pf-risk'); a.hide('stm3-pf-sub');
      }, wait: 4000 },
      { say: 'プラットフォームは<b>コールドスタート</b>を乗り越え、両側が互いを育てる仕組みで勝ちます。', run: function (a) {
        a.show('stm3-pf-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 10. LTV, CAC and Payback ======================= */
  var ARPU = 5000, GM = 0.8, CH = 0.025, CH2 = 0.05, SPEND = 30000000, NEWC = 600;
  var MARGIN = ARPU * GM, LIFE = 1 / CH, LTV = MARGIN / CH, LTV2 = MARGIN / CH2, CAC = SPEND / NEWC;
  var RATIO = LTV / CAC, RATIO2 = LTV2 / CAC, SIMPLE = CAC / MARGIN;
  var cum = function (m, ch) { return MARGIN / ch * (1 - Math.pow(1 - ch, m)); };
  var payback = function (ch) { for (var m = 1; m < 100; m++) if (cum(m, ch) >= CAC) return m; return 0; };
  if (MARGIN !== 4000 || Math.round(LIFE) !== 40 || Math.round(LTV) !== 160000 || Math.round(LTV2) !== 80000 || CAC !== 50000 ||
    Math.abs(RATIO - 3.2) > 1e-9 || Math.abs(RATIO2 - 1.6) > 1e-9 || SIMPLE !== 12.5 || payback(CH) !== 15 || payback(CH2) !== 20) {
    throw new Error('ltv-cac: data drifted');
  }
  /* chart: months 0..48 -> x 360..760; yen 0..180k -> y 350..50 */
  var LX = function (m) { return +(360 + m * 400 / 48).toFixed(1); };
  var LY = function (v) { return +(350 - v * 300 / 180000).toFixed(1); };
  var curve = function (ch) { return 'M ' + range(49).map(function (m) { return LX(m) + ' ' + LY(cum(m, ch)); }).join(' L '); };
  var hline = function (v) { return 'M ' + LX(0) + ' ' + LY(v) + ' L ' + LX(48) + ' ' + LY(v); };
  S.push({
    level: 'adv', id: 'ltv-cac', title: 'LTV、CAC、回収期間', pillar: 'お金', file: 'ltv-cac.md',
    tag: '顧客が<b>長期的にもたらす価値</b>、顧客の<b>獲得にかかる費用</b>、そして回収までの期間です。',
    code: [
      '# LTV、CAC、回収期間',
      'Nami Books：中小企業向けクラウド会計',
      '',
      '# 顧客生涯価値（LTV）',
      '- 月 ¥5,000 × 粗利率 80% = ¥4,000',
      '- 毎月 2.5% が解約 → 平均利用期間 40 か月',
      '- LTV = ¥4,000 ÷ 0.025 = ¥160,000',
      '',
      '# 顧客獲得コスト（CAC）',
      '- 営業・マーケティング費 ¥30M ÷ 新規顧客 600 社',
      '- CAC = ¥50,000',
      '',
      '# 回収期間と比率',
      '- 単純な回収期間：¥50,000 ÷ ¥4,000 = 12.5 か月',
      '- 解約を考えると 15 か月かかる',
      '- LTV ÷ CAC = 3.2（約 3 がよく使われる目安）',
      '',
      '# 解約率が 5% に倍増したら',
      '- LTV ¥80,000、比率 1.6、回収 20 か月',
      '',
      '# レバー',
      '- 解約を減らす、値上げ、アップセル、安い獲得チャネル'
    ].join('\n'),
    html:
      I('stm3-lc-u', 20, 20, '<div class="hd">顧客 1 社</div>' +
        '<div class="field"><i>月額</i><b>¥5,000</b></div>' +
        '<div class="field"><i>粗利率 80%</i><b>¥4,000</b></div>' +
        '<div class="field hidden" id="stm3-lc-f2"><i>月間解約率</i><b id="stm3-lc-ch">2.5%</b></div>' +
        '<div class="field hidden" id="stm3-lc-f3"><i>平均利用期間</i><b id="stm3-lc-life">40 か月</b></div>', { w: 300, cls: 'card blue stm3-kpi hidden' }) +
      I('stm3-lc-k', 20, 184, '<div class="field stm3-ltv hidden" id="stm3-lc-f4"><i>LTV</i><b id="stm3-lc-ltv">¥160,000</b></div>' +
        '<div class="field stm3-cac hidden" id="stm3-lc-f5"><i>CAC</i><b>¥50,000</b></div>' +
        '<div class="field hidden" id="stm3-lc-f6"><i>回収期間</i><b id="stm3-lc-pb">15 か月</b></div>' +
        '<div class="field hidden" id="stm3-lc-f7"><i>LTV ÷ CAC</i><b id="stm3-lc-r">3.2</b></div>', { w: 300, cls: 'card purple stm3-kpi hidden' }) +
      I('stm3-lc-chart', 330, 20, '', { w: 450, h: 366, cls: 'stm3-chart hidden' }) +
      svg(
        wire('stm3-lc-ax', 'M 360 44 L 360 350 L 770 350', { cls: 'stm3-axis', marker: 'none' }) +
        wire('stm3-lc-ltvl', hline(LTV), { cls: 'stm3-l-ltv dashed', marker: 'none' }) +
        wire('stm3-lc-ltvl2', hline(LTV2), { cls: 'stm3-l-ltv2 dashed', marker: 'none' }) +
        wire('stm3-lc-cacl', hline(CAC), { cls: 'stm3-l-cac', marker: 'none' }) +
        wire('stm3-lc-cur', curve(CH), { cls: 'stm3-l-cur', marker: 'none' }) +
        wire('stm3-lc-cur2', curve(CH2), { cls: 'stm3-l-cur2', marker: 'none' }) +
        wire('stm3-lc-pbl', 'M ' + LX(15) + ' 350 L ' + LX(15) + ' ' + LY(CAC), { cls: 'stm3-l-pb dashed', marker: 'none' }) +
        wire('stm3-lc-pbl2', 'M ' + LX(20) + ' 350 L ' + LX(20) + ' ' + LY(CAC), { cls: 'stm3-l-pb2 dashed', marker: 'none' })
      ) +
      I('stm3-lc-x0', 350, 356, '0', { w: 20, cls: 'stm3-tick hidden' }) +
      I('stm3-lc-x1', LX(12) - 20, 356, '12', { w: 40, cls: 'stm3-tick hidden' }) +
      I('stm3-lc-x2', LX(24) - 20, 356, '24', { w: 40, cls: 'stm3-tick hidden' }) +
      I('stm3-lc-x3', LX(36) - 20, 356, '36', { w: 40, cls: 'stm3-tick hidden' }) +
      I('stm3-lc-x4', LX(48) - 40, 356, '48', { w: 40, cls: 'stm3-tick stm3-r hidden' }) +
      I('stm3-lc-xl', 560, 370, '顧客になってからの月数', { w: 210, cls: 'stm3-tick stm3-r hidden' }) +
      I('stm3-lc-tl', 370, LY(LTV) - 20, 'LTV ¥160,000', { w: 160, cls: 'stm3-ll stm3-c-ltv hidden' }) +
      I('stm3-lc-tl2', 610, LY(LTV2) - 20, '解約 5% の LTV：¥80,000', { w: 160, cls: 'stm3-ll stm3-c-ltv2 stm3-r hidden' }) +
      I('stm3-lc-cl', 610, LY(CAC) + 4, 'CAC ¥50,000', { w: 160, cls: 'stm3-ll stm3-c-cac stm3-r hidden' }) +
      I('stm3-lc-pl', LX(15) - 30, LY(CAC) - 46, '回収完了<br>15 か月目', { w: 80, cls: 'stm3-ll stm3-c-cur hidden' }) +
      I('stm3-lc-pl2', LX(20) + 6, LY(CAC) + 20, '5% の場合：<br>20 か月目', { w: 80, cls: 'stm3-ll stm3-c-cur2 hidden' }) +
      I('stm3-lc-lev', 20, 322, '<span class="stm3-lbl">レバー：</span> <span class="chip green">解約を減らす</span> <span class="chip green">値上げ</span> <span class="chip green">アップセル</span> <span class="chip green">安いチャネル</span>',
        { w: 300, cls: 'stm3-chips hidden' }) +
      moral('stm3-lc-moral', '成長が報われるのは LTV が CAC を明確に上回るときだけ'),
    steps: [
      { line: [0, 1, 3, 4], say: '<b>Nami Books</b> はクラウド会計を販売しています。顧客は月 ¥5,000 を払い、提供コストを引いた <b>¥4,000</b> が粗利です。', run: function (a) {
        a.show('stm3-lc-u');
      }, wait: 3600 },
      { line: [5], say: '毎月 <b>2.5%</b> の顧客が解約します。平均すると顧客は 1 ÷ 0.025 = <b>40 か月</b>とどまります。', run: function (a) {
        a.show('stm3-lc-f2 stm3-lc-f3');
      }, wait: 3600 },
      { line: [6], say: 'よって顧客生涯価値は ¥4,000 ÷ 0.025 = <b>¥160,000</b>。一般的な顧客が利用期間全体でもたらす粗利です。', run: function (a) {
        a.show('stm3-lc-k stm3-lc-f4 stm3-lc-chart stm3-lc-x0 stm3-lc-x1 stm3-lc-x2 stm3-lc-x3 stm3-lc-x4 stm3-lc-xl stm3-lc-tl');
        a.draw('stm3-lc-ax stm3-lc-ltvl');
      }, wait: 4000 },
      { line: [8, 9, 10], say: '顧客の獲得にはお金がかかります。営業・マーケティングに ¥30M をかけて 600 社を獲得したので、<b>CAC は ¥50,000</b> です。', run: function (a) {
        a.show('stm3-lc-f5 stm3-lc-cl'); a.draw('stm3-lc-cacl');
      }, wait: 3800 },
      { line: [12, 13, 14], say: '粗利は月ごとに積み上がります。単純計算では 12.5 か月ですが、解約で遅れ、CAC は <b>15 か月目に回収</b>されます。', run: function (a) {
        a.draw('stm3-lc-cur'); a.later(800, function () { a.draw('stm3-lc-pbl'); a.show('stm3-lc-pl stm3-lc-f6'); });
      }, wait: 4400 },
      { line: [15], say: 'LTV ÷ CAC = <b>3.2</b>。多くの投資家は約 3 を目安にしますが、法則ではなく経験則です。', run: function (a) {
        a.show('stm3-lc-f7'); tone(a, 'stm3-lc-k', 'green');
      }, wait: 3600 },
      { line: [17, 18], say: '解約率が <b>5%</b> に倍増すると、LTV は ¥80,000 に半減し、比率は 1.6 に下がり、回収は 20 か月目に延びます。', run: function (a) {
        a.set('stm3-lc-ch', '5%'); a.text('stm3-lc-life', '20 か月'); a.set('stm3-lc-ltv', '¥80,000'); a.text('stm3-lc-pb', '20 か月'); a.set('stm3-lc-r', '1.6');
        tone(a, 'stm3-lc-k', 'red'); a.draw('stm3-lc-ltvl2 stm3-lc-cur2'); a.show('stm3-lc-tl2');
        a.later(800, function () { a.draw('stm3-lc-pbl2'); a.show('stm3-lc-pl2'); });
      }, wait: 4400 },
      { line: [20, 21], say: 'レバーは、まず<b>解約を減らす</b>こと。次に値上げ、アップセル、そしてより安い顧客獲得の方法です。', run: function (a) {
        a.show('stm3-lc-lev');
      }, wait: 3600 },
      { say: '成長が報われるのは <b>LTV が CAC を明確に上回る</b>ときだけです。', run: function (a) {
        a.show('stm3-lc-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'vrio': {
      facts: [
        ['VRIO', '価値（Valuable）、希少性（Rare）、模倣困難性（Inimitable）、組織（Organised）：Jay Barney による資源の評価法'],
        ['競争均衡（同等）', '多くの競合が持つ資源。競争には必要だが優位にはならない'],
        ['一時的な競争優位', '価値があり希少だが、いずれ競合にまねされる'],
        ['持続的な競争優位', '4 つすべてに合格。市場が変わるまで続く'],
        ['モート（堀）', '利益を守る持続的な優位の通称']
      ],
      pitfalls: [
        'どの競合にもあるもの（「優秀な社員」「新しいウェブサイト」）を強みとして挙げる。',
        'O を忘れる：誰も使わない資産は優位にならない。',
        '特許やブランドが永遠に続くと考える。競合が追いつく速さを確認する。',
        '資源を単体で評価する。優位は多くの資源の組み合わせから生まれることが多い。'
      ],
      uses: [
        '投資先を選ぶ：4 つすべてに合格する資源を守り、伸ばす。',
        '企業のデューデリジェンス：主張する優位のうち、模倣が難しいのはどれか？',
        '内製するものと、購入・外注するものを決める。'
      ],
      interview: [
        { q: '価値があり希少な資源が、必ずしも持続的な優位にならないのはなぜですか？', a: '競合がまねしたり、代替品を見つけたりするかもしれないからです。持続するのは、模倣が難しく（例えば長年かけて築いた、多くの部分がつながっている）、かつ会社がそれを活用する体制を持っている場合だけです。' },
        { q: 'モートの種類を 3 つ挙げてください。', a: 'ネットワーク効果（利用者が増えるほど他の利用者にとって良くなる）、スイッチングコスト（乗り換えが大変）、規模の経済（大きいほど安くなる）。ブランドや特許・許認可もあります。' }
      ]
    },
    'platforms': {
      facts: [
        ['プラットフォーム', '2 つ以上のグループをつなぐことで価値を生むビジネス'],
        ['ネットワーク効果', '利用者が増えるほど製品の価値が高まること'],
        ['サイド間ネットワーク効果', '片側の利用者が増えると、もう片側にとってプラットフォームが良くなること'],
        ['コールドスタート', '初期には、どちらの側も空っぽのプラットフォームに参加したがらないという問題'],
        ['手数料率（テイクレート）', 'プラットフォームが各取引から受け取る割合'],
        ['マルチホーミング', '複数の競合プラットフォームを同時に使う利用者']
      ],
      pitfalls: [
        '一度に全地域で始め、どの地域でも両側が薄いままになる。',
        '誰も価値を得ていない初日から両側に課金する。',
        '手数料率を高くしすぎて、一度会った利用者が直接取引するようになる。',
        '質を無視する：悪いマッチングが増えると、ネットワークの価値は上がらず下がる。'
      ],
      uses: [
        '部屋、配車、フリーランス、中古品のマーケットプレイス。',
        '開発者や店舗と利用者をつなぐアプリストアや決済ネットワーク。',
        '工場の空き生産能力と買い手をマッチングする B2B プラットフォーム。'
      ],
      interview: [
        { q: '新しいマーケットプレイスのコールドスタートをどう解決しますか？', a: 'ネットワークが充実して感じられるよう小さな地域から始め、集めにくい側に補助を出し（収入保証や無料掲載）、最初の片側を自社で用意することもあります。その後、地域ごとに広げます。' },
        { q: '利用者がプラットフォームを通さなくなるのはなぜですか？ どう防ぎますか？', a: '一度よいマッチングができると、直接取引すれば手数料を節約できるからです。決済、保険、レビュー、予約管理など、中でしか得られない価値と適正な手数料率で引き留めます。' }
      ]
    },
    'ltv-cac': {
      facts: [
        ['LTV', '顧客生涯価値：顧客が取引期間全体でもたらす粗利'],
        ['簡易 LTV', '月間粗利 ÷ 月間解約率（解約率が一定と仮定）'],
        ['CAC', '顧客獲得コスト：営業・マーケティング費 ÷ 獲得した新規顧客数'],
        ['回収期間', '顧客の累計粗利が CAC を回収するまでの月数'],
        ['LTV ÷ CAC', '顧客獲得に使った 1 円あたりに生まれる価値。約 3 がよく使われる目安']
      ],
      pitfalls: [
        'LTV に粗利ではなく売上を使い、過大に見積もる。',
        'CAC に広告費だけを入れ、営業人件費やツール費を除く。',
        'チャネルや顧客層で動きが大きく違うのに、1 つの平均値を使う。',
        '解約データが数か月分しかない若い会社で、長い LTV を信じる。'
      ],
      uses: [
        '各マーケティングチャネルにいくら使うかを決める。',
        'サブスクリプション事業が資金切れせずに成長できるかを確認する。',
        '解約を減らすことが投資に値する理由を経営陣に説明する。'
      ],
      interview: [
        { q: '粗利が月 ¥4,000、月間解約率が 2.5% のとき、LTV はいくらですか？', a: '簡易 LTV は ¥4,000 ÷ 0.025 = ¥160,000 です。平均的な顧客は 1 ÷ 0.025 = 40 か月とどまるからです。' },
        { q: 'LTV ÷ CAC はとても良いのに、会社は資金不足です。なぜでしょうか？', a: '回収期間が長いのかもしれません。CAC は今払い、回収は何か月もかけて行います。そのため急成長には多くの先行資金が要ります。回収期間の短縮、年間前払い、安いチャネルが効きます。' }
      ]
    }
  });
})();
