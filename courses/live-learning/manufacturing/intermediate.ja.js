/* Manufacturing track — Intermediate (level 'mid'): MPS and MRP, the MES and the IT stack (sample
 * architecture), OEE and factory KPIs, the Toyota Production System.
 * Stage 800 x 450; notes panel; steps find note lines by exact text (MFG.finder from core.js).
 * Every number on stage comes from the data at the top of each lesson, with a check that throws if it drifts.
 * Classes and ids start with mfg2- (intermediate.css); shared mfg-* pieces are in core.css.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var MFG = window.MFG, tone = MFG.tone, moral = MFG.moral, num = MFG.num;
  var S = [];

  /* ======================= 1. MPS and MRP ======================= */
  var mrL = [
    '# MPSとMRP',
    '需要を「何を、いつ作り、いつ買うか」に変える',
    '',
    '# 基準生産計画（MPS）',
    '- 週ごとの SB-100 完成数：400、500、300、600',
    '',
    '# アーム SA-20 のMRP（ブラケット1個に2個）',
    '- 総所要量 = MPS × 2',
    '- 手持在庫（1,200）と発注残（600）を引く',
    '- 不足 = 正味所要量',
    '- ロットサイズ（1,000）に切り上げる',
    '- リードタイム分早く手配する（1週）',
    '',
    '# アウトプット',
    '- 計画された製造指図と購買発注',
    '- 例外メッセージ：前倒し、延期、取消',
    '',
    '# ゴミを入れればゴミが出る',
    '- BOM、在庫、リードタイムは正確でなければならない'
  ];
  var mrAt = MFG.finder(mrL, 'mfg-mps-mrp');
  var MPS = [400, 500, 300, 600], QPER = 2, SR = [0, 600, 0, 0], OH0 = 1200, LOT = 1000, LT = 1;
  var GR = MPS.map(function (v) { return v * QPER; });
  var POH = [], NET = [], PRC = [], REL = [0, 0, 0, 0];
  (function () {
    var have = OH0;
    for (var w = 0; w < 4; w++) {
      have = have + SR[w] - GR[w];
      NET[w] = have < 0 ? -have : 0;
      PRC[w] = NET[w] ? Math.ceil(NET[w] / LOT) * LOT : 0;
      have += PRC[w];
      POH[w] = have;
      if (PRC[w]) REL[w - LT] = PRC[w];
    }
  })();
  if (GR.join() !== '800,1000,600,1200' || POH.join() !== '400,0,400,200' || NET.join() !== '0,0,600,800' ||
      PRC.join() !== '0,0,1000,1000' || REL.join() !== '0,1000,1000,0') throw new Error('mfg-mps-mrp: data drifted');
  var ROWS = ['総所要量', '発注残（入庫予定）', '予定手持在庫', '正味所要量', '計画入庫', '計画オーダー発行'];
  var cell = function (r, w) { return 'mfg2-mr-r' + r + 'w' + w; };
  var mrTable = '<div class="mfg-tbl mfg2-mrp"><div class="mfg-th"></div>' +
    [1, 2, 3, 4].map(function (w) { return '<div class="mfg-th">W' + w + '</div>'; }).join('') +
    ROWS.map(function (name, r) {
      return '<div class="mfg-rh" id="mfg2-mr-h' + r + '">' + name + '</div>' +
        [0, 1, 2, 3].map(function (w) { return '<div id="' + cell(r, w) + '"></div>'; }).join('');
    }).join('') + '</div>';
  var fillRow = function (a, r, vals, blankZero) {
    vals.forEach(function (v, w) { a.text(cell(r, w), blankZero && !v ? '–' : num(v)); });
  };
  var mark = function (a, r, w, cls) { a.add(cell(r, w), cls); };
  S.push({
    level: 'mid', id: 'mfg-mps-mrp', title: 'MPSとMRP', pillar: '計画', file: 'mps-mrp.md',
    tag: '<b>MRP</b>は生産計画を部品の手配に変えます：需要 × BOM − 在庫を、リードタイム分早く手配します。',
    code: mrL.join('\n'),
    html:
      I('mfg2-mr-mps', 20, 30, '<div class="hd">MPS・完成させる SB-100 ブラケット</div><div class="mfg-tbl mfg2-mps"><div class="mfg-th"></div>' +
        [1, 2, 3, 4].map(function (w) { return '<div class="mfg-th">W' + w + '</div>'; }).join('') +
        '<div class="mfg-rh">ブラケット</div>' + MPS.map(function (v) { return '<div>' + num(v) + '</div>'; }).join('') + '</div>',
        { w: 470, cls: 'card purple hidden' }) +
      I('mfg2-mr-tab', 20, 132, '<div class="hd">MRP・アーム SA-20</div>' + mrTable, { w: 470, cls: 'card blue hidden' }) +
      I('mfg2-mr-par', 510, 30, '<div class="hd">計画データ</div>' +
        '<div class="field"><i>ブラケット1個のアーム数</i><b>' + QPER + '</b></div>' +
        '<div class="field hidden" id="mfg2-mr-p1"><i>手持在庫</i><b>' + num(OH0) + '</b></div>' +
        '<div class="field hidden" id="mfg2-mr-p2"><i>発注残（W2）</i><b>' + num(SR[1]) + '</b></div>' +
        '<div class="field hidden" id="mfg2-mr-p3"><i>ロットサイズ</i><b>' + num(LOT) + '</b></div>' +
        '<div class="field hidden" id="mfg2-mr-p4"><i>リードタイム</i><b>1 週</b></div>',
        { w: 270, cls: 'card gray mfg2-par hidden' }) +
      I('mfg2-mr-out', 510, 262, '<div class="hd">MRPの出力</div><div class="mfg-chips">' +
        '<span class="chip green">製造指図</span><span class="chip green">購買発注</span><span class="chip amber">前倒し</span><span class="chip amber">延期</span></div>',
        { w: 270, cls: 'card green hidden' }) +
      I('mfg2-mr-gigo', 510, 262, '<div class="hd">正確さが必須</div><div class="mfg-chips">' +
        '<span class="chip red">BOM</span><span class="chip red">在庫</span><span class="chip red">リードタイム</span></div>',
        { w: 270, cls: 'card red hidden' }) +
      moral('mfg2-mr-moral', 'MRP = 需要 × BOM − 在庫を、リードタイム分早く手配'),
    steps: [
      { line: mrAt('# MPSとMRP', '需要を「何を、いつ作り、いつ買うか」に変える', '# 基準生産計画（MPS）', '- 週ごとの SB-100 完成数：400、500、300、600'),
        say: '計画は需要から始まります。<b>基準生産計画</b>（MPS）は、SB-100 ブラケットを毎週いくつ完成させるかを示します。',
        run: function (a) { a.show('mfg2-mr-mps'); }, wait: 3400 },
      { line: mrAt('# アーム SA-20 のMRP（ブラケット1個に2個）', '- 総所要量 = MPS × 2'),
        say: 'MRPはBOMを読みます。ブラケット1個にアーム2個なので、アーム SA-20 の<b>総所要量</b>は 800、1,000、600、1,200 です。',
        run: function (a) { a.show('mfg2-mr-tab mfg2-mr-par'); fillRow(a, 0, GR); a.send('mfg2-mr-mps', 'mfg2-mr-h0', '× 2'); }, wait: 3800 },
      { line: mrAt('- 手持在庫（1,200）と発注残（600）を引く'),
        say: '手持在庫は<b>1,200</b>個、さらに2週目に600個が入る予定です（<b>発注残</b>）。1週目と2週目は足ります。',
        run: function (a) {
          a.show('mfg2-mr-p1 mfg2-mr-p2'); fillRow(a, 1, SR, true);
          a.text(cell(2, 0), num(POH[0])); a.text(cell(2, 1), num(POH[1]));
        }, wait: 3800 },
      { line: mrAt('- 不足 = 正味所要量'),
        say: '3週目は600個が要りますが、在庫は使い切っています。<b>正味所要量</b>は600です。',
        run: function (a) { a.text(cell(3, 0), '–'); a.text(cell(3, 1), '–'); a.text(cell(3, 2), num(NET[2])); mark(a, 3, 2, 'mfg-bad'); }, wait: 3200 },
      { line: mrAt('- ロットサイズ（1,000）に切り上げる'),
        say: 'アームは<b>1,000</b>個単位で作るので、MRPは3週目に1,000を計画し、400が残ります。4週目は800足りないので、もう1,000を計画し、200が残ります。',
        run: function (a) {
          a.show('mfg2-mr-p3'); fillRow(a, 2, POH); fillRow(a, 3, NET, true); fillRow(a, 4, PRC, true);
          mark(a, 3, 3, 'mfg-bad'); mark(a, 4, 2, 'mfg-good'); mark(a, 4, 3, 'mfg-good');
        }, wait: 4200 },
      { line: mrAt('- リードタイム分早く手配する（1週）'),
        say: 'アームを作るのに<b>1週</b>かかるので、各オーダーは必要な週の1週前、つまり2週目と3週目に発行します。これが<b>リードタイムのずらし</b>です。',
        run: function (a) { a.show('mfg2-mr-p4'); fillRow(a, 5, REL, true); mark(a, 5, 1, 'mfg-hot'); mark(a, 5, 2, 'mfg-hot'); }, wait: 3800 },
      { line: mrAt('# アウトプット', '- 計画された製造指図と購買発注', '- 例外メッセージ：前倒し、延期、取消'),
        say: '計画オーダーは、内製部品なら<b>製造指図</b>、購入部品なら<b>購買発注</b>になります。MRPは前倒しや延期が必要なオーダーも知らせます。',
        run: function (a) { a.show('mfg2-mr-out'); }, wait: 3800 },
      { line: mrAt('# ゴミを入れればゴミが出る', '- BOM、在庫、リードタイムは正確でなければならない'),
        say: 'MRPの質はデータ次第です。<b>BOM</b>、在庫数、リードタイムが間違っていれば、手配も間違います。計画担当者が計画を確認します。自動操縦ではありません。',
        run: function (a) { a.hide('mfg2-mr-out'); a.show('mfg2-mr-gigo'); }, wait: 3800 },
      { say: 'MRPは需要 × BOM − 在庫を、<b>リードタイム分早く</b>手配します。',
        run: function (a) { a.show('mfg2-mr-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 2. Shop Floor, MES and the IT Stack ======================= */
  var msL = [
    '# 現場、MES、ITの階層',
    'ISA-95 モデルのレベル',
    '',
    '# レベル4：ERP',
    '- 受注、在庫、購買、原価（日〜週）',
    '',
    '# レベル3：MES',
    '- 製造指図をラインに差し立てる',
    '- 実績を追う：良品、スクラップ、ロット、作業者',
    '- WO-4471：計画 500、良品 488、スクラップ 12 (97.6%)',
    '',
    '# レベル2〜0：制御',
    '- SCADA / HMI：工程を監視する',
    '- PLC：ミリ秒単位で機械を制御',
    '- センサーと機械：カウント、温度、アラーム',
    '- ヒストリアン：時系列データを保存',
    '',
    '# 階層のまわり',
    '- PLM：設計と設計BOM',
    '- QMS：検査、不良、是正処置',
    '- WMS：倉庫の在庫とロケーション'
  ];
  var msAt = MFG.finder(msL, 'mfg-mes-stack');
  var WO_QTY = 500, WO_GOOD = 488, WO_SCRAP = 12;
  var WO_YIELD = Math.round(WO_GOOD / WO_QTY * 1000) / 10;
  if (WO_GOOD + WO_SCRAP !== WO_QTY || WO_YIELD !== 97.6) throw new Error('mfg-mes-stack: data drifted');
  var LAYERS = [
    ['L4', 'ERP', '受注・在庫・原価', 'purple', '日'],
    ['L3', 'MES', '差立・追跡・品質', 'blue', '分'],
    ['L2', 'SCADA / HMI', '工程を監視', 'green', '秒'],
    ['L1', 'PLC', '機械を制御', 'amber', 'ms'],
    ['L0', '機械とセンサー', 'プレス・溶接機・カメラ', 'gray', '信号']
  ];
  var LY = function (k) { return 30 + k * 64; };
  var msHtml = LAYERS.map(function (l, k) {
    return I('mfg2-ms-l' + k, 20, LY(k), '<b>' + l[0] + '</b><span>' + l[1] + '</span><small>' + l[2] + '</small>', { w: 400, cls: 'card gray mfg2-lay hidden' }) +
      I('mfg2-ms-c' + k, 430, LY(k) + 12, l[4], { w: 74, cls: 'chip ' + l[3] + ' mfg2-clk hidden' });
  }).join('');
  var msWires = svg(
    [0, 1, 2, 3].map(function (k) {
      return wire('mfg2-ms-dn' + k, 'M70 ' + (LY(k) + 44) + ' L70 ' + (LY(k + 1) + 2), { cls: 'mfg-blue' }) +
        wire('mfg2-ms-up' + k, 'M370 ' + (LY(k + 1) + 2) + ' L370 ' + (LY(k) + 44), { cls: 'mfg-green' });
    }).join(''));
  S.push({
    level: 'mid', id: 'mfg-mes-stack', title: '現場、MES、ITの階層', pillar: 'システム', file: 'mes-stack.md',
    tag: '計画はERPから機械へ<b>下り</b>、事実はMESを通って<b>上がり</b>ます。',
    code: msL.join('\n'),
    html:
      msWires + msHtml +
      I('mfg2-ms-wo', 520, 30, '<div class="hd">WO-4471 · SB-100</div>' +
        '<div class="field"><i>計画</i><b>' + WO_QTY + '</b></div>' +
        '<div class="field hidden" id="mfg2-ms-g"><i>良品</i><b>' + WO_GOOD + '</b></div>' +
        '<div class="field hidden" id="mfg2-ms-s"><i>スクラップ</i><b>' + WO_SCRAP + '</b></div>' +
        '<div class="field hidden" id="mfg2-ms-y"><i>歩留まり</i><b>' + WO_YIELD + '%</b></div>' +
        '<div class="field hidden" id="mfg2-ms-lot"><i>ロット・作業者</i><b>C-88 · 伊藤</b></div>',
        { w: 260, cls: 'card blue hidden' }) +
      I('mfg2-ms-hist', 520, 254, '<span class="chip gray">ヒストリアン：時系列</span>', { w: 260, cls: 'hidden' }) +
      I('mfg2-ms-side', 520, 290, '<div class="hd">階層のまわり</div><div class="mfg-chips">' +
        '<span class="chip purple">PLM</span><span class="chip red">QMS</span><span class="chip amber">WMS</span></div>',
        { w: 260, cls: 'card gray hidden' }) +
      moral('mfg2-ms-moral', '計画は下り、事実は上がる'),
    steps: [
      { line: msAt('# 現場、MES、ITの階層', 'ISA-95 モデルのレベル'),
        say: '工場のソフトウェアは<b>階層</b>になっています。よく使われる参照モデルが ISA-95 で、レベル0が機械、レベル4が事業計画です。',
        run: function (a) { LAYERS.forEach(function (l, k) { a.later(150 * k, function () { a.show('mfg2-ms-l' + k); }); }); }, wait: 3400 },
      { line: msAt('# レベル4：ERP', '- 受注、在庫、購買、原価（日〜週）'),
        say: '<b>レベル4</b>のERPは日や週の単位で計画します：受注、在庫、購買、原価。機械が今何をしているかは見えません。',
        run: function (a) { tone(a, 'mfg2-ms-l0', 'purple'); }, wait: 3600 },
      { line: msAt('# レベル3：MES', '- 製造指図をラインに差し立てる'),
        say: 'ERPが500個のブラケットの製造指図<b>WO-4471</b>を発行します。レベル3の<b>MES</b>がそれをライン3に差し立て、作業者に何を作るかを示します。',
        run: function (a) { tone(a, 'mfg2-ms-l1', 'blue'); a.show('mfg2-ms-wo'); a.draw('mfg2-ms-dn0'); a.send('mfg2-ms-l0', 'mfg2-ms-l1', 'WO-4471'); }, wait: 3800 },
      { line: msAt('# レベル2〜0：制御', '- SCADA / HMI：工程を監視する', '- PLC：ミリ秒単位で機械を制御'),
        say: 'その下では<b>PLC</b>（レベル1）が各機械をミリ秒単位で制御し、<b>SCADA / HMI</b>の画面（レベル2）で人が工程を監視します。',
        run: function (a) { tone(a, 'mfg2-ms-l2', 'green'); tone(a, 'mfg2-ms-l3', 'amber'); a.draw('mfg2-ms-dn1 mfg2-ms-dn2 mfg2-ms-dn3'); }, wait: 3800 },
      { line: msAt('- センサーと機械：カウント、温度、アラーム', '- ヒストリアン：時系列データを保存'),
        say: '<b>レベル0</b>のセンサーがカウント、温度、アラームを上へ送ります。<b>ヒストリアン</b>がこの時系列を分析用に保存します。',
        run: function (a) {
          a.draw('mfg2-ms-up3 mfg2-ms-up2 mfg2-ms-up1'); a.show('mfg2-ms-hist');
          a.send('mfg2-ms-l4', 'mfg2-ms-l2', '42 °C');
        }, wait: 3800 },
      { line: msAt('- 実績を追う：良品、スクラップ、ロット、作業者', '- WO-4471：計画 500、良品 488、スクラップ 12 (97.6%)'),
        say: 'MESは実際に起きたことを記録します：<b>良品 488</b>、スクラップ 12、どの鋼材ロットで、どの作業者か。このつながりを<b>系譜</b>（ジェネアロジー）と呼びます。',
        run: function (a) { a.show('mfg2-ms-g mfg2-ms-s mfg2-ms-y mfg2-ms-lot'); a.flash('mfg2-ms-wo'); }, wait: 4000 },
      { line: msAt('# 階層のまわり', '- PLM：設計と設計BOM', '- QMS：検査、不良、是正処置', '- WMS：倉庫の在庫とロケーション'),
        say: '実績はERPへ上がり、在庫と原価を更新します。階層のまわりには<b>PLM</b>（設計・BOM）、<b>QMS</b>（品質）、<b>WMS</b>（倉庫）があります。',
        run: function (a) { a.draw('mfg2-ms-up0'); a.send('mfg2-ms-l1', 'mfg2-ms-l0', '488 ✓', 'ok'); a.show('mfg2-ms-side'); }, wait: 4000 },
      { line: msAt('# レベル4：ERP', '# レベル3：MES', '# レベル2〜0：制御'),
        say: 'レベルごとに時計が違います。ERPは日、MESは分、制御はミリ秒。良い連携はこの速さの違いを尊重します。',
        run: function (a) { LAYERS.forEach(function (l, k) { a.show('mfg2-ms-c' + k); }); }, wait: 3800 },
      { say: '計画は<b>下り</b>、事実は<b>上がり</b>ます。',
        run: function (a) { a.show('mfg2-ms-moral'); }, wait: 3000 }
    ]
  });

  /* ======================= 3. OEE and Factory KPIs ======================= */
  var oeL = [
    '# OEEと工場のKPI',
    'ライン3、1直',
    '',
    '# 時間稼働率 = 稼働時間 ÷ 計画時間',
    '- 計画 400 min − 停止 40 min = 360 → 90%',
    '',
    '# 性能稼働率 = 理論時間 ÷ 稼働時間',
    '- 600個 × 0.5 min = 300 ÷ 360 → 83.3%',
    '',
    '# 良品率 = 良品 ÷ 総数',
    '- 570 ÷ 600 → 95%',
    '',
    '# OEE = A × P × Q',
    '- 90% × 83.3% × 95% = 71.25%',
    '- 検算：良品 × 理論 ÷ 計画 = 285 ÷ 400',
    '',
    '# 6大ロス',
    '- 時間稼働率：故障、段取り・段取り替え',
    '- 性能稼働率：チョコ停、速度低下',
    '- 良品率：不良・手直し、立ち上がりロス',
    '',
    '# そのほかのKPI',
    '- 直行率、スクラップ率、納期遵守率、リードタイム',
    '- OEE 85% は世界水準とよく言われる'
  ];
  var oeAt = MFG.finder(oeL, 'mfg-oee-kpis');
  var PLAN = 400, DOWN = 40, ICT = 0.5, TOTAL = 600, GOOD = 570;
  var RUN = PLAN - DOWN, IDEAL = TOTAL * ICT, GOODT = GOOD * ICT;
  var AV = RUN / PLAN, PF = IDEAL / RUN, QL = GOOD / TOTAL, OEE = AV * PF * QL;
  var p1 = function (v) { return (Math.round(v * 1000) / 10) + '%'; };
  if (RUN !== 360 || IDEAL !== 300 || GOODT !== 285 || p1(AV) !== '90%' || p1(PF) !== '83.3%' || p1(QL) !== '95%' ||
      Math.round(OEE * 10000) !== 7125 || Math.abs(OEE - GOODT / PLAN) > 1e-9) throw new Error('mfg-oee-kpis: data drifted');
  var OB = [['計画時間', PLAN, 'gray'], ['稼働時間', RUN, 'blue'], ['出来高の理論時間', IDEAL, 'purple'], ['良品の時間', GOODT, 'green']];
  S.push({
    level: 'mid', id: 'mfg-oee-kpis', title: 'OEEと工場のKPI', pillar: 'KPI', file: 'oee.md',
    tag: '<b>OEE</b> = 時間稼働率 × 性能稼働率 × 良品率。計画時間のうち、全速で良品を作った割合です。',
    code: oeL.join('\n'),
    html:
      I('mfg2-oe-bars', 20, 30, '<div class="hd">ライン3・1直（分）</div>' +
        OB.map(function (b, k) { return MFG.bar('mfg2-oe-b' + k, b[0], b[2], 150); }).join('') +
        '<div class="mfg-chips mfg2-loss" style="margin-top:10px">' +
        '<span class="chip red hidden" id="mfg2-oe-l0">停止 40</span><span class="chip amber hidden" id="mfg2-oe-l1">速度ロス 60</span>' +
        '<span class="chip purple hidden" id="mfg2-oe-l2">不良 15</span></div>',
        { w: 470, cls: 'card gray hidden' }) +
      I('mfg2-oe-kpi', 510, 30, '<div class="hd">OEE</div>' +
        '<div class="field hidden" id="mfg2-oe-a"><i>時間稼働率</i><b>' + p1(AV) + '</b></div>' +
        '<div class="field hidden" id="mfg2-oe-p"><i>性能稼働率</i><b>' + p1(PF) + '</b></div>' +
        '<div class="field hidden" id="mfg2-oe-q"><i>良品率</i><b>' + p1(QL) + '</b></div>' +
        '<div class="mfg-big hidden" id="mfg2-oe-v">' + (Math.round(OEE * 10000) / 100) + '%</div>' +
        '<div class="mfg-cap hidden" id="mfg2-oe-chk">285 ÷ 400 = 71.25% ✓</div>',
        { w: 270, cls: 'card blue mfg2-oee hidden' }) +
      I('mfg2-oe-six', 20, 222, '<div class="hd">6大ロス</div><div class="mfg2-six">' +
        '<div class="red"><b>時間稼働率</b>故障・段取り替え</div>' +
        '<div class="amber"><b>性能稼働率</b>チョコ停・速度低下</div>' +
        '<div class="purple"><b>良品率</b>不良・手直し・立ち上がりロス</div></div>',
        { w: 470, cls: 'card gray hidden' }) +
      I('mfg2-oe-more', 510, 246, '<div class="hd">そのほかのKPI</div><div class="mfg-chips mfg2-loss">' +
        '<span class="chip green">直行率</span><span class="chip red">スクラップ率</span><span class="chip blue">納期遵守率</span><span class="chip amber">リードタイム</span></div>' +
        '<div class="mfg-cap">85%：世界水準とよく言われる</div>',
        { w: 270, cls: 'card gray hidden' }) +
      moral('mfg2-oe-moral', 'OEEは計画時間がどこでロスに変わるかを示す'),
    steps: [
      { line: oeAt('# OEEと工場のKPI', 'ライン3、1直'),
        say: 'ライン3の1直の計画生産時間は<b>400分</b>です。休憩や予定された会議はすでに除いてあります。',
        run: function (a) { a.show('mfg2-oe-bars'); a.css('mfg2-oe-b0-f', 'width', '100%'); a.text('mfg2-oe-b0-v', PLAN + ' 分'); }, wait: 3200 },
      { line: oeAt('# 時間稼働率 = 稼働時間 ÷ 計画時間', '- 計画 400 min − 停止 40 min = 360 → 90%'),
        say: '故障と段取り替えでラインが40分止まりました。稼働時間は360なので、<b>時間稼働率</b>は 360 ÷ 400 = 90% です。',
        run: function (a) {
          a.css('mfg2-oe-b1-f', 'width', MFG.pct(RUN, PLAN)); a.text('mfg2-oe-b1-v', RUN + ' 分');
          a.show('mfg2-oe-l0 mfg2-oe-kpi mfg2-oe-a');
        }, wait: 3800 },
      { line: oeAt('# 性能稼働率 = 理論時間 ÷ 稼働時間', '- 600個 × 0.5 min = 300 ÷ 360 → 83.3%'),
        say: '理論サイクルは 0.5 min なので、600個は300分で作れるはずが、360分かかりました。<b>性能稼働率</b>は 300 ÷ 360 = 83.3%。チョコ停はここに隠れます。',
        run: function (a) {
          a.css('mfg2-oe-b2-f', 'width', MFG.pct(IDEAL, PLAN)); a.text('mfg2-oe-b2-v', IDEAL + ' 分');
          a.show('mfg2-oe-l1 mfg2-oe-p');
        }, wait: 4200 },
      { line: oeAt('# 良品率 = 良品 ÷ 総数', '- 570 ÷ 600 → 95%'),
        say: '600個のうち30個が不良です。良品 570 ÷ 600 = 95% の<b>良品率</b>です。',
        run: function (a) {
          a.css('mfg2-oe-b3-f', 'width', MFG.pct(GOODT, PLAN)); a.text('mfg2-oe-b3-v', GOODT + ' 分');
          a.show('mfg2-oe-l2 mfg2-oe-q');
        }, wait: 3400 },
      { line: oeAt('# OEE = A × P × Q', '- 90% × 83.3% × 95% = 71.25%'),
        say: '掛け合わせます：90% × 83.3% × 95% = OEE <b>71.25%</b>。計画時間のうち、全速で良品を作ったのは約71%だけです。',
        run: function (a) { a.show('mfg2-oe-v'); a.flash('mfg2-oe-v'); }, wait: 3800 },
      { line: oeAt('- 検算：良品 × 理論 ÷ 計画 = 285 ÷ 400'),
        say: '検算：良品 570 個 × 0.5 min = 完璧な生産 285 分、285 ÷ 400 = <b>71.25%</b>。同じ答えです。',
        run: function (a) { a.show('mfg2-oe-chk'); tone(a, 'mfg2-oe-kpi', 'green'); }, wait: 3800 },
      { line: oeAt('# 6大ロス', '- 時間稼働率：故障、段取り・段取り替え', '- 性能稼働率：チョコ停、速度低下', '- 良品率：不良・手直し、立ち上がりロス'),
        say: '<b>6大ロス</b>は3つの要素に対応するので、OEEを見ればまずどこを見るべきかがわかります。',
        run: function (a) { a.show('mfg2-oe-six'); }, wait: 3600 },
      { line: oeAt('# そのほかのKPI', '- 直行率、スクラップ率、納期遵守率、リードタイム', '- OEE 85% は世界水準とよく言われる'),
        say: '工場はほかにも追います：<b>直行率</b>、スクラップ率、納期遵守率、リードタイム。OEE 85% は世界水準とよく言われますが、ライン自身の推移と比べましょう。',
        run: function (a) { a.show('mfg2-oe-more'); }, wait: 4200 },
      { say: 'OEEは計画時間がどこで<b>ロス</b>に変わるかを示します。',
        run: function (a) { a.show('mfg2-oe-moral'); }, wait: 3000 }
    ]
  });

  /* ======================= 4. TPS: Just-in-Time, Jidoka and Kanban ======================= */
  var tpL = [
    '# TPS：ジャスト・イン・タイム、自働化、かんばん',
    '目的：最高の品質、最低のコスト、最短のリードタイム',
    '',
    '# タクトタイム = 稼働可能時間 ÷ 需要',
    '- 450 min ÷ 900 個 = 0.5 min (30 s)',
    '',
    '# ジャスト・イン・タイム',
    '- 必要なものを、必要なときに、必要なだけ作る',
    '- かんばんが戻る = もう1箱作る',
    '- かんばん 3 枚 × 50 個 = 間にあるのは最大 150 個',
    '',
    '# 自働化（ジドウカ）',
    '- 最初の異常で止める',
    '- アンドンで助けを呼び、原因を直す',
    '',
    '# 土台',
    '- 平準化：品種と量をならす',
    '- 標準作業と改善（日々の改善）',
    '',
    '# 7つのムダ',
    '- つくりすぎ、手待ち、運搬、加工そのもの',
    '- 在庫、動作、不良'
  ];
  var tpAt = MFG.finder(tpL, 'mfg-tps-lean');
  var AVAIL = 450, DEMAND = 900, CARDS = 3, BOX = 50;
  var TAKT = AVAIL / DEMAND, TAKT_S = TAKT * 60, WIP = CARDS * BOX;
  if (TAKT !== 0.5 || TAKT_S !== 30 || WIP !== 150) throw new Error('mfg-tps-lean: data drifted');
  var tpWires = svg(
    wire('mfg2-tp-f0', 'M520 188 L548 188', { cls: 'mfg-blue' }) + wire('mfg2-tp-f1', 'M652 188 L680 188', { cls: 'mfg-blue' }) +
    wire('mfg2-tp-k0', 'M730 222 L730 244 L460 244 L460 222', { cls: 'dashed mfg-amber' }));
  S.push({
    level: 'mid', id: 'mfg-tps-lean', title: 'TPS：ジャスト・イン・タイム、自働化、かんばん', pillar: 'リーン', file: 'tps.md',
    tag: 'トヨタ生産方式：顧客のペースで<b>引き</b>、問題で<b>止め</b>、毎日改善します。',
    code: tpL.join('\n'),
    html:
      tpWires +
      I('mfg2-tp-roof', 20, 30, '最高の品質・最低のコスト・最短のリードタイム', { w: 360, cls: 'card amber mfg2-roof hidden' }) +
      I('mfg2-tp-jit', 20, 110, 'ジャスト・イン・タイム<small>必要なものを、必要なときに、必要なだけ</small>', { w: 112, h: 120, cls: 'card blue mfg2-pil hidden' }) +
      I('mfg2-tp-ppl', 144, 110, '人<small>チームワークと尊重</small>', { w: 112, h: 120, cls: 'card gray mfg2-pil hidden' }) +
      I('mfg2-tp-jid', 268, 110, '自働化<small>最初の問題で止めて直す</small>', { w: 112, h: 120, cls: 'card red mfg2-pil hidden' }) +
      I('mfg2-tp-base', 20, 248, '平準化・標準作業・改善', { w: 360, cls: 'card green mfg2-base hidden' }) +
      I('mfg2-tp-takt', 410, 30, '<div class="hd">タクトタイム</div>' +
        '<div class="field"><i>450 分 ÷ 900 個</i><b>' + TAKT + ' 分 = ' + TAKT_S + ' 秒</b></div>', { w: 370, cls: 'card purple hidden' }) +
      I('mfg2-tp-a', 410, 160, 'プレス<small>アームを作る</small>', { w: 110, cls: 'card mfg-node blue hidden' }) +
      I('mfg2-tp-m', 550, 160, 'ストア<div class="mfg2-stk" id="mfg2-tp-mv">' + CARDS + ' × ' + BOX + '</div>', { w: 100, cls: 'card mfg-node amber hidden' }) +
      I('mfg2-tp-b', 682, 160, '溶接<small>アームを使う</small>', { w: 98, cls: 'card mfg-node blue hidden' }) +
      I('mfg2-tp-kc', 560, 233, 'かんばん', { cls: 'mfg-tag amber hidden' }) +
      I('mfg2-tp-andon', 744, 128, '', { cls: 'mfg2-andon green hidden' }) +
      I('mfg2-tp-cap', 410, 262, '<div class="field"><i>プレスと溶接の間の最大数</i><b>' + WIP + ' 個</b></div>', { w: 370, cls: 'hidden amber' }) +
      I('mfg2-tp-waste', 410, 312, '<div class="mfg-chips"><span class="chip red">つくりすぎ</span><span class="chip red">手待ち</span>' +
        '<span class="chip red">運搬</span><span class="chip red">加工そのもの</span><span class="chip red">在庫</span>' +
        '<span class="chip red">動作</span><span class="chip red">不良</span></div>', { w: 370, cls: 'mfg2-loss hidden' }) +
      moral('mfg2-tp-moral', 'タクトで引き、問題で止め、毎日改善する'),
    steps: [
      { line: tpAt('# TPS：ジャスト・イン・タイム、自働化、かんばん', '目的：最高の品質、最低のコスト、最短のリードタイム'),
        say: '<b>トヨタ生産方式</b>（TPS）は、最高の品質、最低のコスト、最短のリードタイムを同時にめざします。よく家の形で描かれます。',
        run: function (a) { a.show('mfg2-tp-roof'); }, wait: 3400 },
      { line: tpAt('# タクトタイム = 稼働可能時間 ÷ 需要', '- 450 min ÷ 900 個 = 0.5 min (30 s)'),
        say: '顧客から始めます。<b>タクトタイム</b> = 稼働可能時間 ÷ 需要：450 分 ÷ 900 個 = <b>30秒</b>に1個です。',
        run: function (a) { a.show('mfg2-tp-takt'); }, wait: 3800 },
      { line: tpAt('# ジャスト・イン・タイム', '- 必要なものを、必要なときに、必要なだけ作る'),
        say: '1本目の柱は<b>ジャスト・イン・タイム</b>：必要なものを、必要なときに、必要なだけ作ります。各工程は前の工程から引き取ります。',
        run: function (a) { a.show('mfg2-tp-jit mfg2-tp-a mfg2-tp-m mfg2-tp-b'); a.draw('mfg2-tp-f0 mfg2-tp-f1'); }, wait: 3800 },
      { line: tpAt('- かんばんが戻る = もう1箱作る'),
        say: '溶接がストアからアームを1箱取ります。その箱の<b>かんばん</b>がプレスに戻り、ちょうどもう1箱作れという合図になります。',
        run: function (a) {
          a.send('mfg2-tp-m', 'mfg2-tp-b', '50'); a.draw('mfg2-tp-k0'); a.show('mfg2-tp-kc');
          a.later(700, function () { a.send('mfg2-tp-b', 'mfg2-tp-a', 'kanban'); });
        }, wait: 4000 },
      { line: tpAt('- かんばん 3 枚 × 50 個 = 間にあるのは最大 150 個'),
        say: 'かんばん3枚 × 50個：2つの工程の間のアームは<b>150</b>個を超えません。かんばんがなければ作らないので、つくりすぎは起きません。',
        run: function (a) { a.show('mfg2-tp-cap'); a.flash('mfg2-tp-mv'); }, wait: 3800 },
      { line: tpAt('# 自働化（ジドウカ）', '- 最初の異常で止める', '- アンドンで助けを呼び、原因を直す'),
        say: '2本目の柱は<b>自働化</b>：異常を検知した機械は自ら止まり、誰でもラインを止められます。<b>アンドン</b>が助けを呼ぶので、不良は後工程に流れません。',
        run: function (a) { a.show('mfg2-tp-jid mfg2-tp-andon'); tone(a, 'mfg2-tp-andon', 'red'); tone(a, 'mfg2-tp-b', 'red'); }, wait: 4200 },
      { line: tpAt('# 土台', '- 平準化：品種と量をならす', '- 標準作業と改善（日々の改善）'),
        say: '土台は<b>平準化</b>（品種と量をならす）、<b>標準作業</b>、そして現場の人が日々行う小さな改善、<b>カイゼン</b>です。',
        run: function (a) { a.show('mfg2-tp-base mfg2-tp-ppl'); tone(a, 'mfg2-tp-andon', 'green'); tone(a, 'mfg2-tp-b', 'blue'); }, wait: 4000 },
      { line: tpAt('# 7つのムダ', '- つくりすぎ、手待ち、運搬、加工そのもの', '- 在庫、動作、不良'),
        say: '改善は<b>7つのムダ</b>を探します。最悪なのはつくりすぎで、ほかのムダをすべて隠してしまうからです。',
        run: function (a) { a.show('mfg2-tp-waste'); }, wait: 3600 },
      { say: '<b>タクト</b>で引き、問題で止め、毎日改善しましょう。',
        run: function (a) { a.show('mfg2-tp-moral'); }, wait: 3000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mfg-mps-mrp': {
      facts: [
        ['S&OP', '月次の販売・生産計画：製品群の単位で需要と能力を合わせる'],
        ['MPS', '期間ごとの完成品の数。MRPが展開する入力'],
        ['総所要量 → 正味', '正味所要量 = 総所要量 − 手持在庫 − 発注残（0未満にはしない）'],
        ['ロットまとめ', 'ロット・フォー・ロット、固定数量、最小・倍数発注'],
        ['リードタイムのずらし', '必要になる時点よりリードタイム分早くオーダーを出す'],
        ['CRP', '能力所要量計画：MRPの計画を作業区がこなせるかを確かめる']
      ],
      pitfalls: [
        '棚と合わない在庫記録：MRPが多すぎたり少なすぎたりする手配を出す。',
        '現実と合わなくなったERPの固定リードタイム。',
        '毎日変わるMPS（「神経質な」計画）：直近の週は固定する。'
      ],
      uses: [
        '部品メーカーのERPでの週次計画実行。',
        'サプライヤーから何を、いつ買うかの決定。',
        '顧客の予測増加に対応できるかの確認。'
      ],
      interview: [
        { q: '手持在庫 1,200、総所要量は W1 と W2 に 800 と 1,000、W2 に 600 入庫。W2 末の予定手持在庫は？', a: '1,200 − 800 = 400; 400 + 600 − 1,000 = 0.' },
        { q: 'MRPはなぜ能力を無限と仮定するのですか？ 計画担当者はどう対処しますか？', a: 'MRPは材料の正味計算だけで、機械がその仕事をこなせるかは確かめません。計画担当者は能力チェック（CRPや有限スケジューリング）を行い、MPSを平準化します。' }
      ]
    },
    'mfg-mes-stack': {
      facts: [
        ['ISA-95 / IEC 62264', '企業システムと制御システムの統合に関する国際規格群'],
        ['MESの機能', '差立、データ収集、品質、系譜、パフォーマンス、作業者管理'],
        ['PLC', '高速なスキャンサイクルで機械のロジックを動かす産業用コンピューター'],
        ['SCADA / HMI', 'オペレーター向けの監視画面、アラーム、操作'],
        ['ヒストリアン', 'プロセスデータの時系列データベース'],
        ['OPC UA / MQTT', '機械のデータをITシステムに取り込むための代表的なプロトコル']
      ],
      pitfalls: [
        'ERPからPLCへ直接つなぐ：時計の速さも故障の仕方も大きく違う。',
        '問いを持たずに全信号を集める：データの沼ができ、洞察は生まれない。',
        'MESをITプロジェクトとしてだけ扱う：作業者が紙より速いと感じなければならない。'
      ],
      uses: [
        'ラインでの電子作業票と作業指示。',
        '顧客クレームやリコールのためのロット系譜。',
        '機械のカウントから作るリアルタイムのOEEダッシュボード。'
      ],
      interview: [
        { q: 'ERPとMESの違いは何ですか？', a: 'ERPは日や週の単位で事業を計画します（受注、在庫、原価）。MESは分や秒の単位で現場の実行を動かし、記録します（差立、実績、品質、系譜）。' },
        { q: 'WO-4471：計画 500、良品 488。歩留まりは？', a: '488 ÷ 500 = 97.6%。12個がスクラップになりました。' }
      ]
    },
    'mfg-oee-kpis': {
      facts: [
        ['時間稼働率', '稼働時間 ÷ 計画生産時間'],
        ['性能稼働率', '（理論サイクルタイム × 総数）÷ 稼働時間'],
        ['品質', '良品数 ÷ 総数'],
        ['OEE', 'A × P × Q、または 良品数 × 理論サイクルタイム ÷ 計画時間'],
        ['TEEP', 'OEE × 暦時間のうち計画された割合：隠れた能力が見える'],
        ['直行率', '手直しなしで最初から良品になった部品の割合']
      ],
      pitfalls: [
        '理論値でなく遅めの「標準」サイクルタイムを使う：性能稼働率が実際より良く見える。',
        '計画停止のルールが違う工場どうしでOEEを比べる。',
        '裏にある最大のロスではなく、OEEの数字を追いかける。'
      ],
      uses: [
        '毎日のライン会議：昨日いちばん大きかったロスは？',
        '改善プロジェクトか新しい機械の購入かの判断。',
        'MESのカウントからリアルタイムのダッシュボードを作る。'
      ],
      interview: [
        { q: '計画 400 min、停止 40、理論サイクル 0.5 min、生産 600、良品 570。OEEは？', a: 'A = 360/400 = 90%、P = 300/360 = 83.3%、Q = 570/600 = 95%。OEE = 71.25%（= 285/400）。' },
        { q: 'チョコ停が隠れるのはOEEのどの要素ですか？', a: '性能稼働率です。短い停止は停止時間として記録されにくく、理論サイクルより遅く動いているように見えます。' }
      ]
    },
    'mfg-tps-lean': {
      facts: [
        ['タクトタイム', '稼働可能時間 ÷ 顧客の需要：生産すべきペース'],
        ['かんばん', '決まった量の生産や運搬を許可するカードや合図'],
        ['自働化', '人の知恵を付けた自動化：異常で止まる'],
        ['アンドン', '問題があるときに助けを呼ぶランプや表示板'],
        ['平準化', '量と品種構成を時間でならすこと'],
        ['ムダ・ムラ・ムリ', '浪費・ばらつき・過負荷']
      ],
      pitfalls: [
        '考え方なしに道具（かんばんボード、5Sのポスター）をまねる：問題は解決されず隠れるだけ。',
        '需要が不安定で平準化もないままかんばんを回す：ストアが空になるかあふれる。',
        'アンドンを引いた人を責める：そのうち誰もラインを止めなくなる。'
      ],
      uses: [
        'ラインやセルの設計：1タクトに何秒分の作業が入るか。',
        'プレス職場と溶接の間、またはサプライヤーとのかんばん。',
        'ソフトウェアでのリーン：WIP制限、ビルドが壊れたらラインを止める。'
      ],
      interview: [
        { q: '稼働可能時間 450 min、需要 900 個。タクトタイムは？', a: '450 ÷ 900 = 0.5 min、30秒に1個です。' },
        { q: 'つくりすぎが最悪のムダと言われるのはなぜですか？', a: '在庫、運搬、手待ちを生み、材料と能力を先に使い、不良や故障などの問題を在庫の陰に隠すからです。' }
      ]
    }
  });
})();
