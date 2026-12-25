/* Manufacturing track — Foundations (level 'core'): how a factory makes money, process types and the
 * order decoupling point, BOM / routing / lead time.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by EXACT text with
 * MFG.finder (it throws if a line is missing), so notes and steps cannot drift apart, also in Japanese.
 * Steps build on each other; a jump replays them with a.instant, so a deep link lands on the same picture.
 * window.MFG holds small helpers shared by every level file of this track (classes mfg-*, CSS in core.css).
 * People, companies and figures are fictional examples (Minato Seiki is not a real company). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';

  var MFG = window.MFG = {
    TONES: TONES,
    /* at('full line', 'full line') -> index (or indexes) of the note lines with exactly that text */
    finder: function (lines, name) {
      return function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = lines.indexOf(arguments[k]);
          if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      };
    },
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    moral: function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    /* a bar row: label, track with a fill (#id-f), value (#id-v) */
    bar: function (id, label, t, lw) {
      return '<div class="mfg-brow" id="' + id + '"' + (lw ? ' style="--lw:' + lw + 'px"' : '') + '><span>' + label + '</span>' +
        '<div class="mfg-btr"><i class="mfg-bf ' + (t || 'blue') + '" id="' + id + '-f"></i></div><b id="' + id + '-v"></b></div>';
    },
    pct: function (v, max) { return (Math.round(v / max * 1000) / 10) + '%'; },
    yen: function (n) { return '¥' + n.toLocaleString('en-US'); },
    num: function (n) { return n.toLocaleString('en-US'); }
  };
  var tone = MFG.tone, moral = MFG.moral, yen = MFG.yen, num = MFG.num;

  var S = [];

  /* ======================= 1. How a Factory Makes Money ======================= */
  var vcL = [
    '# 工場はどう利益を生むか',
    'ミナト精機は自動車メーカー向けに鋼製ブラケットを作る',
    '',
    '# バリューチェーン',
    '- サプライヤー → 受入 → 生産 → 品質 → 出荷 → 顧客',
    '- 顧客が払うのは、期限どおりに届いた良品だけ',
    '',
    '# ブラケット1個の原価（価格 ¥1,000）',
    '- 材料 ¥450：鋼材が最大のコスト',
    '- 直接労務費 ¥150',
    '- 間接費：月 ¥3.0M を全部品で分担',
    '',
    '# 数量が効く',
    '- 月 20,000 個：間接費 ¥150 → 利益 ¥250 (25%)',
    '- 月 12,000 個：間接費 ¥250 → 利益 ¥150 (15%)',
    '',
    '# 利益が漏れるところ',
    '- スクラップ：お金を払った材料を捨てている',
    '- 在庫：現金が棚で眠る',
    '- 停止時間：固定費は止まらない',
    '',
    '# キーワード',
    '- 売上原価、粗利益率、稼働率、スループット'
  ];
  var vcAt = MFG.finder(vcL, 'mfg-value-chain');
  var PRICE = 1000, MAT = 450, LAB = 150, FIX = 3000000, VOL1 = 20000, VOL2 = 12000;
  var OH1 = FIX / VOL1, OH2 = FIX / VOL2;
  var MG1 = PRICE - MAT - LAB - OH1, MG2 = PRICE - MAT - LAB - OH2;
  if (OH1 !== 150 || OH2 !== 250 || MG1 !== 250 || MG2 !== 150 || MG1 / PRICE !== 0.25 || MG2 / PRICE !== 0.15) throw new Error('mfg-value-chain: data drifted');
  var CHAIN = [
    ['サプライヤー', '鋼板コイル'], ['受入', '検査して保管'], ['生産', '切断・プレス・溶接'],
    ['品質', '検査'], ['出荷', '梱包して納品'], ['顧客', '自動車メーカー']
  ];
  var vcNodes = CHAIN.map(function (c, k) {
    return I('mfg1-vc-n' + k, 8 + k * 132, 30, c[0] + '<small>' + c[1] + '</small>', { w: 116, cls: 'card mfg-node ' + (k === 0 || k === 5 ? 'purple' : 'blue') + ' hidden' });
  }).join('');
  var vcWires = svg([0, 1, 2, 3, 4].map(function (k) {
    var x = 8 + k * 132 + 118;
    return wire('mfg1-vc-w' + k, 'M' + x + ' 60 L' + (x + 12) + ' 60', { cls: 'mfg-blue' });
  }).join(''));
  var pc = function (v) { return (v / PRICE * 100) + '%'; };
  var costRow = function (k, key, label) {
    return '<div class="field hidden" id="mfg1-vc-r' + k + '"><i><span class="mfg1-key ' + key + '"></span>' + label + '</i><b id="mfg1-vc-v' + k + '"></b></div>';
  };
  S.push({
    level: 'core', id: 'mfg-value-chain', title: '工場はどう利益を生むか', pillar: 'ビジネス', file: 'value-chain.md',
    tag: '工場は価格と原価の差である<b>利益</b>で稼ぎ、その大きさは<b>数量</b>とムダで決まります。',
    code: vcL.join('\n'),
    html:
      vcWires + vcNodes +
      I('mfg1-vc-pay', 560, 104, '良品1個 ¥1,000', { cls: 'mfg-tag green hidden' }) +
      I('mfg1-vc-cost', 20, 140, '<div class="hd">SB-100 ブラケット1個の原価</div>' +
        '<div class="mfg1-stack"><i class="mfg1-sm" id="mfg1-vc-sm"></i><i class="mfg1-sl" id="mfg1-vc-sl"></i><i class="mfg1-so" id="mfg1-vc-so"></i><i class="mfg1-sg" id="mfg1-vc-sg"></i></div>' +
        '<div class="field"><i>価格</i><b>' + yen(PRICE) + '</b></div>' +
        costRow(0, 'mfg1-km', '材料（鋼材）') + costRow(1, 'mfg1-kl', '直接労務費') +
        costRow(2, 'mfg1-ko', '間接費') + costRow(3, 'mfg1-kg', '利益'),
        { w: 400, cls: 'card gray mfg1-cost hidden' }) +
      I('mfg1-vc-vol', 450, 140, '<div class="hd">固定の間接費：月 ¥3.0M</div>' +
        '<div class="field"><i>月の生産数</i><b id="mfg1-vc-vn">' + num(VOL1) + '</b></div>' +
        '<div class="field"><i>1個あたり間接費</i><b id="mfg1-vc-vo">' + yen(OH1) + '</b></div>',
        { w: 330, cls: 'card amber hidden' }) +
      I('mfg1-vc-leak', 450, 270, '<div class="hd">利益が漏れるところ</div><div class="mfg-chips">' +
        '<span class="chip red">スクラップ</span><span class="chip red">在庫</span><span class="chip red">停止時間</span></div>',
        { w: 330, cls: 'card red hidden' }) +
      I('mfg1-vc-terms', 450, 270, '<div class="hd">キーワード</div><div class="mfg-chips">' +
        '<span class="chip purple">COGS</span><span class="chip purple">粗利益率</span><span class="chip purple">稼働率</span><span class="chip purple">スループット</span></div>',
        { w: 330, cls: 'card purple hidden' }) +
      moral('mfg1-vc-moral', '利益 = 価格 − 原価。数量とムダがそれを決める'),
    steps: [
      { line: vcAt('# 工場はどう利益を生むか', 'ミナト精機は自動車メーカー向けに鋼製ブラケットを作る'),
        say: '架空の部品メーカー、ミナト精機は鋼材を自動車メーカー向けの<b>ブラケット</b>に変えます。お金が戻るのは部品が届いたときだけです。',
        run: function (a) { a.show('mfg1-vc-n0 mfg1-vc-n5'); } , wait: 3200 },
      { line: vcAt('# バリューチェーン', '- サプライヤー → 受入 → 生産 → 品質 → 出荷 → 顧客'),
        say: 'サプライヤーと顧客の間にあるのが<b>バリューチェーン</b>：受け入れ、作り、検査し、出荷する。どの工程もコストを足します。',
        run: function (a) {
          [1, 2, 3, 4].forEach(function (k) { a.later(180 * k, function () { a.show('mfg1-vc-n' + k); }); });
          a.later(900, function () { a.draw('mfg1-vc-w0 mfg1-vc-w1 mfg1-vc-w2 mfg1-vc-w3 mfg1-vc-w4'); });
        }, wait: 3400 },
      { line: vcAt('- 顧客が払うのは、期限どおりに届いた良品だけ'),
        say: '自動車メーカーは期限どおりに届いた良品1個に<b>¥1,000</b>を払います。遅れた部品や不良品はお金になりません。',
        run: function (a) { a.show('mfg1-vc-pay'); a.send('mfg1-vc-n5', 'mfg1-vc-n2', '¥', 'ok'); }, wait: 3400 },
      { line: vcAt('# ブラケット1個の原価（価格 ¥1,000）', '- 材料 ¥450：鋼材が最大のコスト'),
        say: '最大のコストは鋼材で、¥1,000 のうち<b>¥450</b>です。部品メーカーでは材料が原価の半分以上を占めることがよくあります。',
        run: function (a) {
          a.show('mfg1-vc-cost mfg1-vc-r0'); a.text('mfg1-vc-v0', yen(MAT)); a.css('mfg1-vc-sm', 'width', pc(MAT));
        }, wait: 3600 },
      { line: vcAt('- 直接労務費 ¥150', '- 間接費：月 ¥3.0M を全部品で分担', '- 月 20,000 個：間接費 ¥150 → 利益 ¥250 (25%)'),
        say: '労務費が<b>¥150</b>。月 ¥3.0M の固定間接費を 20,000 個で分けると、さらに<b>¥150</b>。利益は<b>¥250</b>、25%です。',
        run: function (a) {
          a.show('mfg1-vc-vol mfg1-vc-r1 mfg1-vc-r2 mfg1-vc-r3');
          a.text('mfg1-vc-v1', yen(LAB)); a.text('mfg1-vc-v2', yen(OH1)); a.text('mfg1-vc-v3', yen(MG1) + ' · 25%');
          a.css('mfg1-vc-sl', 'width', pc(LAB)); a.css('mfg1-vc-so', 'width', pc(OH1)); a.css('mfg1-vc-sg', 'width', pc(MG1));
        }, wait: 4000 },
      { line: vcAt('# 数量が効く', '- 月 12,000 個：間接費 ¥250 → 利益 ¥150 (15%)'),
        say: '注文が月<b>12,000</b>個に減りました。固定費は変わらないので1個あたり ¥250 の間接費を背負い、利益は<b>15%</b>に落ちます。',
        run: function (a) {
          a.set('mfg1-vc-vn', num(VOL2)); a.set('mfg1-vc-vo', yen(OH2));
          a.set('mfg1-vc-v2', yen(OH2)); a.set('mfg1-vc-v3', yen(MG2) + ' · 15%');
          a.css('mfg1-vc-so', 'width', pc(OH2)); a.css('mfg1-vc-sg', 'width', pc(MG2));
          tone(a, 'mfg1-vc-cost', 'amber');
        }, wait: 4000 },
      { line: vcAt('# 利益が漏れるところ', '- スクラップ：お金を払った材料を捨てている', '- 在庫：現金が棚で眠る', '- 停止時間：固定費は止まらない'),
        say: '利益は<b>漏れ</b>もします。スクラップは買った鋼材のムダ、在庫は現金を寝かせ、止まった機械もお金がかかります。',
        run: function (a) { a.show('mfg1-vc-leak'); a.flash('mfg1-vc-leak'); }, wait: 3600 },
      { line: vcAt('# キーワード', '- 売上原価、粗利益率、稼働率、スループット'),
        say: '<b>COGS</b>は売上原価、<b>粗利益率</b>は価格から売上原価を引いた割合、<b>稼働率</b>は設備がどれだけ忙しいか、<b>スループット</b>は1時間あたりの良品の出来高です。',
        run: function (a) { a.hide('mfg1-vc-leak'); a.show('mfg1-vc-terms'); }, wait: 4200 },
      { say: '利益は<b>価格 − 原価</b>。いくら残るかは数量とムダが決めます。',
        run: function (a) { a.show('mfg1-vc-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 2. Make-to-Stock, Make-to-Order and Flow ======================= */
  var ptL = [
    '# 見込み生産、受注生産、流れ生産',
    '工場を形づくる2つの問い：いくつ作るか、どれだけ多品種か',
    '',
    '# 生産方式（量と品種）',
    '- 個別生産（ジョブショップ）：一品物、汎用機（金型、試作）',
    '- ロット生産：中くらいの量で設備を共用',
    '- ライン・流れ生産：大量・少品種（ライン3）',
    '- 連続生産：止まらない（鉄鋼、化学）',
    '',
    '# 注文はいつ入るか',
    '- 見込み生産（MTS）：在庫から出荷、1日',
    '- 受注組立生産（ATO）：部品は在庫、3日',
    '- 受注生産（MTO）：注文後に作る、7日',
    '- 個別受注設計生産（ETO）：まず設計、27日',
    '',
    '# トレードオフ',
    '- 在庫を持つ点が早いほど納期は短く、在庫リスクは大きい'
  ];
  var ptAt = MFG.finder(ptL, 'mfg-production-types');
  var STAGES = [['設計', 10], ['材料購入', 10], ['部品加工', 4], ['組立', 2], ['出荷', 1]];
  var waitFrom = function (k) { var s = 0; for (var j = k; j < STAGES.length; j++) s += STAGES[j][1]; return s; };
  /* strategy -> first stage that waits for the order */
  var STRAT = [['MTS', 4], ['ATO', 3], ['MTO', 2], ['ETO', 0]];
  var WAITS = STRAT.map(function (s) { return waitFrom(s[1]); });
  if (WAITS.join() !== '1,3,7,27') throw new Error('mfg-production-types: data drifted');
  var STOCK = ['完成品', '部品', '原材料', 'なし'];
  var DOTS = [['個別生産', 30, 20, 'purple'], ['ロット生産', 100, 85, 'blue'], ['ライン・流れ', 170, 150, 'green'], ['連続生産', 230, 212, 'amber']];
  var ptPlot = '<div class="hd">量と品種</div><div class="mfg1-plot">' +
    '<span class="mfg1-ax mfg1-axy">↑ 品種</span><span class="mfg1-ax mfg1-axx">量 →</span>' +
    '<svg class="wires" width="320" height="262" viewBox="0 0 320 262" style="position:absolute;left:0;top:0">' +
    wire('mfg1-pt-diag', 'M20 18 L300 250', { cls: 'dashed', marker: 'none' }) + '</svg>' +
    DOTS.map(function (d, k) {
      return '<span class="chip ' + d[3] + ' hidden" id="mfg1-pt-d' + k + '" style="position:absolute;left:' + d[1] + 'px;top:' + d[2] + 'px">' + d[0] + '</span>';
    }).join('') + '</div>';
  var ptRows = STAGES.map(function (s, k) {
    return '<div class="field" id="mfg1-pt-r' + k + '"><i>' + s[0] + '</i><em class="mfg1-ord">注文 ▸</em><b>' + s[1] + ' 日</b></div>';
  }).join('');
  var setDp = function (a, si) {
    var k = STRAT[si][1];
    STAGES.forEach(function (s, j) { tone(a, 'mfg1-pt-r' + j, j >= k ? 'blue' : 'gray'); a[j === k ? 'add' : 'rm']('mfg1-pt-r' + j, 'mfg1-cut'); });
    a.show('mfg1-pt-res');
    a.set('mfg1-pt-wv', WAITS[si] + (WAITS[si] === 1 ? ' 日' : ' 日'));
    a.set('mfg1-pt-sv', STOCK[si]);
    STRAT.forEach(function (s, j) { a[j === si ? 'add' : 'rm']('mfg1-pt-s' + j, 'mfg1-on'); });
  };
  S.push({
    level: 'core', id: 'mfg-production-types', title: '見込み生産、受注生産、流れ生産', pillar: '戦略', file: 'production-types.md',
    tag: '量と品種が<b>生産方式</b>を決め、注文が流れに入る位置が<b>納期</b>を決めます。',
    code: ptL.join('\n'),
    html:
      I('mfg1-pt-plot', 20, 30, ptPlot, { w: 360, cls: 'card gray hidden' }) +
      I('mfg1-pt-line', 400, 30, '<div class="hd">1件の注文の道のり</div><div class="mfg1-rows">' + ptRows + '</div>', { w: 380, cls: 'card gray mfg1-rows hidden' }) +
      I('mfg1-pt-res', 400, 262, '<div class="field"><i>顧客の待ち時間</i><b id="mfg1-pt-wv"></b></div>' +
        '<div class="field"><i>持つ在庫</i><b id="mfg1-pt-sv"></b></div>' +
        '<div class="mfg-chips mfg1-str" style="margin-top:8px">' + STRAT.map(function (s, j) {
          return '<span class="chip ' + ['green', 'blue', 'amber', 'purple'][j] + '" id="mfg1-pt-s' + j + '">' + s[0] + '</span>';
        }).join('') + '</div>', { w: 380, cls: 'card blue hidden' }) +
      moral('mfg1-pt-moral', '早く在庫を持てば速く、遅く作れば在庫リスクは小さい'),
    steps: [
      { line: ptAt('# 見込み生産、受注生産、流れ生産', '工場を形づくる2つの問い：いくつ作るか、どれだけ多品種か'),
        say: '工場を形づくる問いは2つ。<b>いくつ</b>作るか、そして<b>どれだけ多品種</b>か、です。',
        run: function (a) { a.show('mfg1-pt-plot'); }, wait: 3000 },
      { line: ptAt('# 生産方式（量と品種）', '- 個別生産（ジョブショップ）：一品物、汎用機（金型、試作）'),
        say: '少量・多品種なら<b>個別生産</b>（ジョブショップ）。汎用機と熟練者が、金型や試作のような一品物を作ります。',
        run: function (a) { a.show('mfg1-pt-d0'); a.flash('mfg1-pt-d0'); }, wait: 3400 },
      { line: ptAt('- ロット生産：中くらいの量で設備を共用', '- ライン・流れ生産：大量・少品種（ライン3）'),
        say: '中くらいの量は機械を共用して<b>ロット</b>で作ります。大量・少品種なら、ミナト精機のライン3のような専用<b>ライン</b>で流します。',
        run: function (a) { a.show('mfg1-pt-d1 mfg1-pt-d2'); a.flash('mfg1-pt-d2'); }, wait: 3600 },
      { line: ptAt('- 連続生産：止まらない（鉄鋼、化学）'),
        say: '鉄鋼や化学のような<b>連続生産</b>の工場は止まりません。多くの工場はこの対角線の近くにあります。量が増えるほど品種は少なくなります。',
        run: function (a) { a.show('mfg1-pt-d3'); a.draw('mfg1-pt-diag'); }, wait: 3600 },
      { line: ptAt('# 注文はいつ入るか'),
        say: '2つめの問い：顧客の注文は<b>いつ</b>入るのでしょうか。これが1件の注文の全行程と、工程ごとの日数です。',
        run: function (a) { a.show('mfg1-pt-line'); }, wait: 3400 },
      { line: ptAt('- 見込み生産（MTS）：在庫から出荷、1日'),
        say: '<b>見込み生産</b>：予測で作って棚から出荷します。顧客の待ちは1日ですが、売れ残りはあなたのリスクです。',
        run: function (a) { setDp(a, 0); }, wait: 3800 },
      { line: ptAt('- 受注組立生産（ATO）：部品は在庫、3日'),
        say: '<b>受注組立生産</b>：部品を在庫し、注文が来たら組み立てます。待ちは3日に延びます。',
        run: function (a) { setDp(a, 1); }, wait: 3600 },
      { line: ptAt('- 受注生産（MTO）：注文後に作る、7日'),
        say: '<b>受注生産</b>：棚で待つのは原材料だけなので、顧客は7日待ちます。',
        run: function (a) { setDp(a, 2); }, wait: 3400 },
      { line: ptAt('- 個別受注設計生産（ETO）：まず設計、27日'),
        say: '<b>個別受注設計生産</b>は特注プレスのように、注文後に設計し購入します。27日かかり、在庫はほぼありません。',
        run: function (a) { setDp(a, 3); }, wait: 3600 },
      { line: ptAt('# トレードオフ', '- 在庫を持つ点が早いほど納期は短く、在庫リスクは大きい'),
        say: '注文の線が<b>デカップリングポイント</b>です。速さを取るなら前へ、在庫リスクを減らすなら後ろへ動かします。',
        run: function (a) { a.show('mfg1-pt-moral'); }, wait: 3600 }
    ]
  });

  /* ======================= 3. BOM, Routing and Lead Time ======================= */
  var brL = [
    '# BOM、工程表、リードタイム',
    'どの製品にもレシピと道のりがある',
    '',
    '# 部品表（BOM）',
    '- SB-100 シートブラケット = プレート1 + アーム2 + ボルト4',
    '- プレートとアームは鋼板から内製、ボルトは購入',
    '- 500個の注文 → プレート 500、アーム 1,000、ボルト 2,000',
    '',
    '# 工程表（ルーティング）',
    '- 切断 → プレス → 溶接 → 塗装 → 検査',
    '- 各工程は作業区（ワークセンター）でサイクルタイムをもって動く',
    '- 最も遅い工程（溶接 0.8 min）= ボトルネック：1時間に75個',
    '',
    '# リードタイム',
    '- 500個の加工時間：1,100 min',
    '- 待ち行列での待ち：2,400 min (69%)',
    '',
    '# キーワード',
    '- SKU、BOM、工程表、作業区、サイクルタイム、リードタイム'
  ];
  var brAt = MFG.finder(brL, 'mfg-bom-routing');
  var ORDER = 500;
  var KIDS = [['プレート', 'BP-10', 1], ['アーム', 'SA-20', 2], ['ボルト', 'B-6', 4]];
  var NEED = KIDS.map(function (c) { return c[2] * ORDER; });
  var ROUTE = [['切断', 4], ['プレス', 5], ['溶接', 8], ['塗装', 3], ['検査', 2]]; /* cycle time, tenths of a minute */
  var CT_SUM = ROUTE.reduce(function (s, r) { return s + r[1]; }, 0);
  var CT_MAX = Math.max.apply(null, ROUTE.map(function (r) { return r[1]; }));
  var RUN = ORDER * CT_SUM / 10, QUEUE = 2400, LEAD = RUN + QUEUE, PER_HOUR = 600 / CT_MAX;
  var QPCT = Math.round(QUEUE / LEAD * 100);
  if (NEED.join() !== '500,1000,2000' || RUN !== 1100 || LEAD !== 3500 || PER_HOUR !== 75 || QPCT !== 69) throw new Error('mfg-bom-routing: data drifted');
  var kidX = [28, 142, 256];
  var brTree =
    I('mfg1-br-top', 110, 40, 'SB-100<small>シートブラケット</small>', { w: 150, cls: 'card mfg-node purple hidden' }) +
    KIDS.map(function (c, k) {
      return I('mfg1-br-k' + k, kidX[k], 150, c[0] + '<small>' + c[1] + '</small>', { w: 92, cls: 'card mfg-node blue hidden' }) +
        I('mfg1-br-q' + k, kidX[k] + 30, 112, '×' + c[2], { cls: 'chip amber mfg1-q hidden' }) +
        I('mfg1-br-n' + k, kidX[k], 214, num(NEED[k]), { w: 92, cls: 'mfg1-n hidden' });
    }).join('') +
    I('mfg1-br-raw', 28, 250, '鋼板', { w: 206, cls: 'card mfg-node gray hidden' }) +
    I('mfg1-br-buy', 256, 250, '購入品', { w: 92, cls: 'card mfg-node amber hidden' });
  var brWires = svg(
    kidX.map(function (x, k) { return wire('mfg1-br-w' + k, 'M185 96 L' + (x + 46) + ' 148', { cls: 'mfg-purple', marker: 'none' }); }).join('') +
    wire('mfg1-br-w3', 'M74 238 L74 248', { marker: 'none' }) + wire('mfg1-br-w4', 'M188 238 L188 248', { marker: 'none' }));
  S.push({
    level: 'core', id: 'mfg-bom-routing', title: 'BOM、工程表、リードタイム', pillar: '用語', file: 'bom-routing.md',
    tag: '<b>BOM</b>は製品が何でできているか、<b>工程表</b>はどう作るかを示します。<b>リードタイム</b>の大半は待ち時間です。',
    code: brL.join('\n'),
    html:
      brWires + brTree +
      I('mfg1-br-route', 380, 30, '<div class="hd">SB-100 の工程表・サイクルタイム</div>' +
        ROUTE.map(function (r, k) { return MFG.bar('mfg1-br-b' + k, r[0], 'blue', 78); }).join('') +
        '<div class="field hidden" id="mfg1-br-out"><i>ライン出来高（60 ÷ 0.8）</i><b>' + PER_HOUR + ' 個/時</b></div>',
        { w: 400, cls: 'card gray hidden' }) +
      I('mfg1-br-lead', 380, 250, '<div class="hd">500個の注文のリードタイム</div>' +
        '<div class="mfg1-lt"><i class="mfg1-lr" id="mfg1-br-lr"></i><i class="mfg1-lq" id="mfg1-br-lq"></i></div>' +
        '<div class="field"><i>加工</i><b>' + num(RUN) + ' 分</b></div>' +
        '<div class="field hidden" id="mfg1-br-qv"><i>待ち行列での待ち</i><b>' + num(QUEUE) + ' 分 · ' + QPCT + '%</b></div>',
        { w: 400, cls: 'card gray hidden' }) +
      I('mfg1-br-terms', 20, 300, '<div class="mfg-chips"><span class="chip purple">SKU</span><span class="chip purple">BOM</span>' +
        '<span class="chip purple">工程表</span><span class="chip purple">作業区</span><span class="chip purple">サイクルタイム</span><span class="chip purple">リードタイム</span></div>',
        { w: 340, cls: 'hidden' }) +
      moral('mfg1-br-moral', 'レシピと道のりとボトルネックを知り、待ち時間を攻める'),
    steps: [
      { line: brAt('# BOM、工程表、リードタイム', 'どの製品にもレシピと道のりがある', '# 部品表（BOM）'),
        say: '<b>部品表</b>（BOM）は製品のレシピです。いちばん上にあるのがミナト精機の SB-100 シートブラケットです。',
        run: function (a) { a.show('mfg1-br-top'); }, wait: 3000 },
      { line: brAt('- SB-100 シートブラケット = プレート1 + アーム2 + ボルト4'),
        say: 'ブラケット1個に<b>プレート1、アーム2、ボルト4</b>が要ります。BOMの各行には品番と、親1個あたりの数量があります。',
        run: function (a) {
          a.show('mfg1-br-k0 mfg1-br-k1 mfg1-br-k2 mfg1-br-q0 mfg1-br-q1 mfg1-br-q2');
          a.draw('mfg1-br-w0 mfg1-br-w1 mfg1-br-w2');
        }, wait: 3600 },
      { line: brAt('- プレートとアームは鋼板から内製、ボルトは購入'),
        say: 'プレートとアームは鋼板から社内で<b>作り</b>、ボルトはサプライヤーから<b>買い</b>ます。内製か購入かもBOMの一部です。',
        run: function (a) { a.show('mfg1-br-raw mfg1-br-buy'); a.draw('mfg1-br-w3 mfg1-br-w4'); }, wait: 3600 },
      { line: brAt('- 500個の注文 → プレート 500、アーム 1,000、ボルト 2,000'),
        say: '500個の注文がBOMを通じて<b>展開</b>され、プレート 500、アーム 1,000、ボルト 2,000 になります。',
        run: function (a) { a.show('mfg1-br-n0 mfg1-br-n1 mfg1-br-n2'); a.flash('mfg1-br-n0 mfg1-br-n1 mfg1-br-n2'); }, wait: 3400 },
      { line: brAt('# 工程表（ルーティング）', '- 切断 → プレス → 溶接 → 塗装 → 検査'),
        say: '<b>工程表</b>は道のりです。切断、プレス、溶接、塗装、検査。各工程は<b>作業区</b>で行う作業です。',
        run: function (a) { a.show('mfg1-br-route'); }, wait: 3200 },
      { line: brAt('- 各工程は作業区（ワークセンター）でサイクルタイムをもって動く', '- 最も遅い工程（溶接 0.8 min）= ボトルネック：1時間に75個'),
        say: '各工程には<b>サイクルタイム</b>があります。溶接は 0.8 min で最も遅いので<b>ボトルネック</b>です。ラインは1時間に75個作ります。',
        run: function (a) {
          ROUTE.forEach(function (r, k) {
            a.css('mfg1-br-b' + k + '-f', 'width', MFG.pct(r[1], CT_MAX)); a.text('mfg1-br-b' + k + '-v', (r[1] / 10) + ' 分');
          });
          tone(a, 'mfg1-br-b2-f', 'red'); a.add('mfg1-br-b2', 'mfg-hot'); a.show('mfg1-br-out');
        }, wait: 4000 },
      { line: brAt('# リードタイム', '- 500個の加工時間：1,100 min'),
        say: '500個すべてを5工程に通すと、機械時間で<b>1,100分</b>かかります。',
        run: function (a) { a.show('mfg1-br-lead'); a.css('mfg1-br-lr', 'width', MFG.pct(RUN, LEAD)); }, wait: 3200 },
      { line: brAt('- 待ち行列での待ち：2,400 min (69%)'),
        say: 'でもロットは工程の間の待ち行列でも待ちます：<b>2,400分</b>。リードタイムは3,500分で、その<b>69%</b>が待ちです。',
        run: function (a) { a.show('mfg1-br-qv'); a.css('mfg1-br-lq', 'width', MFG.pct(QUEUE, LEAD)); tone(a, 'mfg1-br-lead', 'red'); }, wait: 4000 },
      { line: brAt('# キーワード', '- SKU、BOM、工程表、作業区、サイクルタイム、リードタイム'),
        say: '毎日聞くことば：<b>SKU</b>、BOM、工程表、作業区、サイクルタイム、リードタイム。',
        run: function (a) { a.show('mfg1-br-terms'); }, wait: 3200 },
      { say: 'レシピと道のりとボトルネックを知り、<b>待ち時間</b>を攻めましょう。',
        run: function (a) { a.show('mfg1-br-moral'); }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mfg-value-chain': {
      facts: [
        ['COGS', '売上原価：売った部品の材料費、直接労務費、製造間接費'],
        ['粗利益率', '（売上 − 売上原価）÷ 売上'],
        ['固定費と変動費', '家賃、減価償却、月給の人員は固定。材料は量とともに増える'],
        ['配賦（吸収）', '間接費を数量で割り振ること。数量が減ると1個あたりの間接費が増える'],
        ['スループット', '工場が単位時間に生む良品（またはお金）']
      ],
      pitfalls: [
        'ある数量で部品の利益を判断し、数量が変われば1個あたり間接費も変わることを忘れる。',
        '良品でなく出来高を数える：スクラップも材料、機械時間、労務を使っている。',
        '間接費を「吸収」するために在庫を作る：紙の上の利益は良く見えるが、現金は棚に眠る。'
      ],
      uses: [
        '自動車メーカーへの新部品の見積もり（想定数量での単価）。',
        '2直目を回すか、新しい機械を買うかの判断。',
        'ボトルネックの1時間の停止がなぜ高くつくかを、ITやコンサルタントに説明する。'
      ],
      interview: [
        { q: '価格が同じでも、注文が減ると工場が赤字になり得るのはなぜですか？', a: '固定費は残るので、1個あたりの間接費が増えるからです。ミナト精機では 20,000 → 12,000 個で、1個あたり間接費が ¥150 から ¥250 に増え、利益率は 25% から 15% に下がりました。' },
        { q: '価格以外に工場の利益が漏れる道を3つ挙げてください。', a: 'スクラップと手直し、現金を寝かせる過剰在庫、そして固定費が出ていく間の停止時間です。' }
      ]
    },
    'mfg-production-types': {
      facts: [
        ['製品・工程マトリクス', '量と品種：個別生産 → ロット → ライン → 連続'],
        ['デカップリングポイント', '予測で動く仕事が終わり、注文で動く仕事が始まる点。そこに在庫を置く'],
        ['MTS', '見込み生産：待ちは短いが、在庫と陳腐化のリスク'],
        ['ATO', '受注組立生産：モジュールを在庫し、最後に仕様を決める（PCやオプション付き機械でよくある）'],
        ['MTO / ETO', '受注生産・個別受注設計生産：在庫は少ないが、リードタイムは長くばらつく']
      ],
      pitfalls: [
        '受注生産の在庫水準なのに、見込み生産の速さを約束する。',
        '工場全体を1つの方式とみなす：多くの工場はライン（量産品）とロットのセル（少量品）を組み合わせている。',
        '計画を変えずにデカップリングポイントを動かす：その上流はすべて予測が必要になる。'
      ],
      uses: [
        'ERPでの計画方式の選択（予測型か受注型か）。',
        '自動車メーカーの短い納入指示に備え、どの部品を在庫するかを決める。',
        'ERPやMESのプロジェクト規模の見積もり：ETOの工場はプロジェクト管理、ラインは高速なデータ収集が必要。'
      ],
      interview: [
        { q: '顧客は3日で納品してほしいのに、受注生産のリードタイムは7日です。何を変えられますか？', a: 'デカップリングポイントを上流へ動かします。部品やサブアッセンブリーを在庫し（受注組立生産）、注文後は組立と出荷だけにします。その部品は予測で計画します。' },
        { q: '大量・少品種の製品が専用ラインに向いているのはなぜですか？', a: '同じ工程が繰り返されるので、機械を流れに並べられ、段取り替えは少なく、サイクルタイムは短く安定するからです。' }
      ]
    },
    'mfg-bom-routing': {
      facts: [
        ['BOMの階層', '完成品 → サブアッセンブリー → 構成部品 → 原材料'],
        ['ファントム・キット', '在庫されず、通過するだけのBOMの階層'],
        ['工程表（ルーティング）', '順序づけられた作業。それぞれに作業区、段取り時間、加工時間がある'],
        ['ボトルネック', '能力が最も小さい工程。ライン全体の出来高を決める'],
        ['リードタイム', '待ち + 段取り + 加工 + 停滞 + 運搬。たいてい待ちが大半']
      ],
      pitfalls: [
        '設計BOM（設計どおり）と製造BOM（作るとおり）がずれていく。',
        'ボトルネックでない工程を速くする：ラインの出来高は変わらない。',
        '加工時間だけでリードタイムを答え、待ち行列を忘れる。'
      ],
      uses: [
        'MRPはBOMを使って需要を部品の所要量に展開する。',
        '原価計算：BOMから材料、工程表から労務と機械時間。',
        'スケジューリング：工程表がMESに次の作業区を教える。'
      ],
      interview: [
        { q: '溶接は1個 0.8 min、ほかの工程はすべてそれより速い。ラインの1時間あたり出来高は？', a: '60 ÷ 0.8 = 1時間に75個。ボトルネックがペースを決めます。' },
        { q: '加工時間は 1,100 min、リードタイムは 3,500 min。まずどこを見ますか？', a: '2,400 min の待ち（69%）です。小ロット化、引き渡しの削減、工程間の流れ化のほうが、機械を速くするよりリードタイムを縮めます。' }
      ]
    }
  });
})();
