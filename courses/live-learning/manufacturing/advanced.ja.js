/* Manufacturing track — Advanced (level 'adv'): quality with SPC, Pareto and 5 Whys; maintenance from
 * breakdown to predictive (MTBF, MTTR, AI alerts); risk, traceability and recalls (supply, OT security,
 * safety, AI). Stage 800 x 450; notes panel; steps find note lines by exact text (MFG.finder, core.js).
 * Every number on stage comes from the data at the top of each lesson, with a check that throws if it drifts.
 * Classes and ids start with mfg3- (advanced.css). Laws and standards: general education, as of 2026,
 * not legal advice. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var MFG = window.MFG, tone = MFG.tone, moral = MFG.moral, num = MFG.num;
  var S = [];

  /* ======================= 1. Quality: SPC, Defects and 5 Whys ======================= */
  var spL = [
    '# 品質：SPC、不良、なぜなぜ分析',
    'SB-100の穴径：狙い値 10.00 mm',
    '',
    '# 管理図',
    '- 毎時1個を測って打点する',
    '- 管理限界 = 工程の平均 ± 3σ：9.94〜10.06',
    '- 管理限界は図面ではなく工程から決まる',
    '- 限界内：偶然原因のばらつき。触らない',
    '- 限界外（10.08）：異常原因。止めて調べる',
    '',
    '# 不良のパレート（100個）',
    '- バリ 42、穴径 27：2つの原因で 69%',
    '',
    '# なぜなぜ分析（5 Whys）',
    '- 穴が大きい ← パンチ摩耗 ← 交換時期を過ぎていた',
    '- ← カウントは紙で管理 ← 工具寿命を追う仕組みがない',
    '- 対策：MESに工具寿命カウンター',
    '',
    '# 工程能力（規格 10.00 ± 0.10）',
    '- σ = 0.02：Cp = Cpk = 1.67（中心にある）',
    '- 平均が 10.04 にずれると：Cpk = 1.00',
    '',
    '# 規格',
    '- ISO 9001：品質マネジメントシステム',
    '- IATF 16949：自動車部品メーカー向けの追加要求'
  ];
  var spAt = MFG.finder(spL, 'mfg-spc-quality');
  /* all values in 0.01 mm around 10.00 */
  var SIG = 2, UCL = 3 * SIG, LCL = -3 * SIG;
  var PTS = [1, -1, 2, 0, -2, 1, 3, 0, -1, 2, 8];
  var OUT = PTS.map(function (v, i) { return v > UCL || v < LCL ? i : -1; }).filter(function (i) { return i >= 0; });
  var DEF = [['バリ', 42], ['穴径', 27], ['キズ', 18], ['溶接スパッタ', 9], ['その他', 4]];
  var DEF_TOTAL = DEF.reduce(function (s, d) { return s + d[1]; }, 0);
  var TOP2 = Math.round((DEF[0][1] + DEF[1][1]) / DEF_TOTAL * 100);
  /* capability in 0.001 mm */
  var USL = 10100, LSL = 9900, SD = 20, MU1 = 10000, MU2 = 10040;
  var CP = (USL - LSL) / (6 * SD), cpk = function (mu) { return Math.min(USL - mu, mu - LSL) / (3 * SD); };
  if (UCL !== 6 || OUT.join() !== '10' || DEF_TOTAL !== 100 || TOP2 !== 69 || CP.toFixed(2) !== '1.67' ||
      cpk(MU1).toFixed(2) !== '1.67' || cpk(MU2).toFixed(2) !== '1.00') throw new Error('mfg-spc-quality: data drifted');
  var cy = function (v) { return 80 - v * 7; }, cx = function (i) { return 34 + i * 34; };
  var spChart = '<svg width="440" height="160" viewBox="0 0 440 160" aria-hidden="true">' +
    '<line class="mfg3-cl" x1="20" y1="' + cy(0) + '" x2="392" y2="' + cy(0) + '"/>' +
    '<text class="mfg3-lbl" x="398" y="' + (cy(0) + 4) + '">10.00</text>' +
    '<g id="mfg3-sp-lim" class="hidden">' +
    '<line class="mfg3-lim" x1="20" y1="' + cy(UCL) + '" x2="392" y2="' + cy(UCL) + '"/>' +
    '<line class="mfg3-lim" x1="20" y1="' + cy(LCL) + '" x2="392" y2="' + cy(LCL) + '"/>' +
    '<text class="mfg3-lbl mfg3-red" x="398" y="' + (cy(UCL) + 4) + '">10.06</text>' +
    '<text class="mfg3-lbl mfg3-red" x="398" y="' + (cy(LCL) + 4) + '">9.94</text></g>' +
    PTS.slice(1).map(function (v, k) {
      return wire('mfg3-sp-s' + k, 'M' + cx(k) + ' ' + cy(PTS[k]) + ' L' + cx(k + 1) + ' ' + cy(v), { marker: 'none' });
    }).join('') +
    PTS.map(function (v, i) { return '<circle id="mfg3-sp-p' + i + '" class="mfg3-pt hidden" cx="' + cx(i) + '" cy="' + cy(v) + '" r="5"/>'; }).join('') +
    '</svg>';
  var WHYS = [
    ['1', 'なぜ大きい？ パンチが摩耗していた。'],
    ['2', 'なぜ摩耗？ 交換時期を過ぎて使っていた。'],
    ['3', 'なぜ見逃した？ ショット数を紙で管理していた。'],
    ['4', 'なぜ紙？ 交代時にカウントの担当者がいなかった。'],
    ['5', 'なぜ？ 工具寿命を追う仕組みがなかった。']
  ];
  S.push({
    level: 'adv', id: 'mfg-spc-quality', title: '品質：SPC、不良、なぜなぜ分析', pillar: '品質', file: 'spc-quality.md',
    tag: 'ノイズではなく<b>シグナル</b>に反応し、直せる原因に届くまで「なぜ？」を繰り返します。',
    code: spL.join('\n'),
    html:
      I('mfg3-sp-chart', 20, 30, '<div class="hd">穴径（mm）、1時間に1個</div>' + spChart, { w: 470, cls: 'card gray mfg3-chart hidden' }) +
      I('mfg3-sp-tag', 380, 46, '異常原因', { cls: 'mfg-tag red hidden' }) +
      I('mfg3-sp-par', 510, 30, '<div class="hd">不良品100個の内訳</div>' +
        DEF.map(function (d, k) { return MFG.bar('mfg3-sp-d' + k, d[0], k < 2 ? 'red' : 'gray', 96); }).join('') +
        '<div class="mfg-cap">上位2つ = ' + TOP2 + '%</div>', { w: 270, cls: 'card gray hidden' }) +
      I('mfg3-sp-why', 20, 30, '<div class="hd">なぜなぜ分析・穴が大きい</div>' +
        WHYS.map(function (w, k) { return '<div class="mfg3-why hidden" id="mfg3-sp-w' + k + '"><b>' + w[0] + '</b>' + w[1] + '</div>'; }).join('') +
        '<div class="mfg3-why mfg3-fix hidden" id="mfg3-sp-fix"><b>✓</b>対策：MESの工具寿命カウンターが限界前に警告する。</div>',
        { w: 470, cls: 'card amber hidden' }) +
      I('mfg3-sp-cap', 510, 222, '<div class="hd">工程能力・規格 10.00 ± 0.10</div>' +
        '<div class="field"><i>Cp</i><b>' + CP.toFixed(2) + '</b></div>' +
        '<div class="field"><i>Cpk（中心）</i><b id="mfg3-sp-k">' + cpk(MU1).toFixed(2) + '</b></div>' +
        '<div class="field hidden" id="mfg3-sp-k2"><i>Cpk（平均 10.04）</i><b>' + cpk(MU2).toFixed(2) + '</b></div>',
        { w: 270, cls: 'card blue hidden' }) +
      I('mfg3-sp-std', 20, 330, '<div class="mfg-chips"><span class="chip purple">ISO 9001・品質マネジメント</span>' +
        '<span class="chip purple">IATF 16949・自動車</span></div>', { w: 470, cls: 'hidden' }) +
      moral('mfg3-sp-moral', 'ノイズでなくシグナルに反応し、症状でなく真因を直す'),
    steps: [
      { line: spAt('# 品質：SPC、不良、なぜなぜ分析', 'SB-100の穴径：狙い値 10.00 mm', '# 管理図', '- 毎時1個を測って打点する'),
        say: 'ライン3は全ブラケットに穴をあけます。狙い値は<b>10.00 mm</b>。毎時オペレーターが1個を測って打点します。これが<b>統計的工程管理</b>（SPC）です。',
        run: function (a) { a.show('mfg3-sp-chart'); }, wait: 3600 },
      { line: spAt('- 管理限界 = 工程の平均 ± 3σ：9.94〜10.06', '- 管理限界は図面ではなく工程から決まる'),
        say: '過去データでは平均 10.00、σ = 0.02 mm なので、<b>管理限界</b>は ±3σ の 9.94〜10.06 です。これは工程の姿で、図面の公差ではありません。',
        run: function (a) { a.show('mfg3-sp-lim'); }, wait: 4000 },
      { line: spAt('- 限界内：偶然原因のばらつき。触らない'),
        say: '点は限界内でゆれています。<b>偶然原因</b>のばらつき、つまり普通のノイズです。1点ごとに機械を調整すると、かえって悪くなります。',
        run: function (a) {
          for (var i = 0; i < 10; i++) (function (i) {
            a.later(120 * i, function () { a.show('mfg3-sp-p' + i); if (i) a.draw('mfg3-sp-s' + (i - 1)); });
          })(i);
        }, wait: 3800 },
      { line: spAt('- 限界外（10.08）：異常原因。止めて調べる'),
        say: '11個目は<b>10.08</b>で上方管理限界を超えました。<b>異常原因</b>です。止めて、疑わしい部品を保留し、調査します。',
        run: function (a) { a.draw('mfg3-sp-s9'); a.show('mfg3-sp-p10 mfg3-sp-tag'); a.add('mfg3-sp-p10', 'mfg3-out'); tone(a, 'mfg3-sp-chart', 'red'); }, wait: 3800 },
      { line: spAt('# 不良のパレート（100個）', '- バリ 42、穴径 27：2つの原因で 69%'),
        say: '不良データも同じことを示します。不良品100個のうち<b>バリ</b>（42）と<b>穴径</b>（27）で69%です。<b>パレート図</b>がどこから始めるかを教えてくれます。',
        run: function (a) {
          a.show('mfg3-sp-par');
          DEF.forEach(function (d, k) { a.css('mfg3-sp-d' + k + '-f', 'width', MFG.pct(d[1], DEF[0][1])); a.text('mfg3-sp-d' + k + '-v', String(d[1])); });
        }, wait: 4000 },
      { line: spAt('# なぜなぜ分析（5 Whys）', '- 穴が大きい ← パンチ摩耗 ← 交換時期を過ぎていた'),
        say: '次に<b>なぜ</b>を何度も問います。穴が大きい → パンチが摩耗 → 交換時期を過ぎて使っていた。',
        run: function (a) { a.hide('mfg3-sp-chart mfg3-sp-tag'); a.show('mfg3-sp-why mfg3-sp-w0 mfg3-sp-w1'); }, wait: 3800 },
      { line: spAt('- ← カウントは紙で管理 ← 工具寿命を追う仕組みがない', '- 対策：MESに工具寿命カウンター'),
        say: 'カウントは紙で、工具寿命を追う仕組みはありませんでした。これなら直せます。MESに<b>工具寿命カウンター</b>を入れ、効いたかを確かめます（PDCA）。',
        run: function (a) {
          [2, 3, 4].forEach(function (k, j) { a.later(300 * j, function () { a.show('mfg3-sp-w' + k); }); });
          a.later(1000, function () { a.show('mfg3-sp-fix'); });
        }, wait: 4400 },
      { line: spAt('# 工程能力（規格 10.00 ± 0.10）', '- σ = 0.02：Cp = Cpk = 1.67（中心にある）', '- 平均が 10.04 にずれると：Cpk = 1.00'),
        say: '工程に<b>能力</b>はあるでしょうか。規格幅 ± 0.10 を 6σ（0.12）で割ると Cp = 1.67。平均が 10.04 にずれると <b>Cpk</b> は 1.00 に下がります。多くの自動車メーカーは 1.33 以上を求めます。',
        run: function (a) { a.show('mfg3-sp-cap'); a.later(900, function () { a.show('mfg3-sp-k2'); }); }, wait: 4600 },
      { line: spAt('# 規格', '- ISO 9001：品質マネジメントシステム', '- IATF 16949：自動車部品メーカー向けの追加要求'),
        say: 'これらはすべて<b>品質マネジメントシステム</b>の中にあります。一般的な規格は ISO 9001。自動車メーカーは通常、自動車向けの要求を上乗せした<b>IATF 16949</b>を求めます。',
        run: function (a) { a.show('mfg3-sp-std'); }, wait: 4000 },
      { say: 'ノイズでなくシグナルに反応し、症状でなく<b>真因</b>を直しましょう。',
        run: function (a) { a.show('mfg3-sp-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 2. Maintenance: From Breakdown to Predictive ======================= */
  var mtL = [
    '# 保全：事後保全から予知保全へ',
    'ライン3のプレス P-2',
    '',
    '# 保全の方式',
    '- 事後保全：壊れるまで使い、壊れたら直す',
    '- 予防保全：決まった周期で部品を交換',
    '- 状態基準保全：測定値が限界を超えたら対応',
    '- 予知保全：傾向とモデルで故障を予測',
    '',
    '# 故障記録（直近の稼働600時間）',
    '- 故障 4回、修理は合計 8 h',
    '- MTBF = 600 ÷ 4 = 150 h',
    '- MTTR = 8 ÷ 4 = 2 h',
    '- 稼働率 = 150 ÷ (150 + 2) = 98.7%',
    '',
    '# AIとIIoT',
    '- 振動センサー：9日目に警報、計画停止で修理',
    '- 警報 20件、本物 14件：適合率 70%',
    '- 故障履歴、ラベル、人の確認が必要',
    '',
    '# TPM',
    '- オペレーターが清掃・点検・給油する（自主保全）'
  ];
  var mtAt = MFG.finder(mtL, 'mfg-maintenance');
  var HOURS = 600, REP = [15, 25, 30, 10]; /* tenths of an hour */
  var NF = REP.length, REP_H = REP.reduce(function (s, r) { return s + r; }, 0) / 10;
  var MTBF = HOURS / NF, MTTR = REP_H / NF, AVL = Math.round(MTBF / (MTBF + MTTR) * 1000) / 10;
  var VIB = [21, 22, 21, 23, 24, 26, 29, 33, 38, 45], LIM = 35; /* mm/s × 10 */
  var ALERT_DAY = VIB.findIndex(function (v) { return v > LIM; }) + 1;
  var ALERTS = 20, REAL = 14, PREC = Math.round(REAL / ALERTS * 100);
  if (REP_H !== 8 || MTBF !== 150 || MTTR !== 2 || AVL !== 98.7 || ALERT_DAY !== 9 || PREC !== 70) throw new Error('mfg-maintenance: data drifted');
  var STRATS = [['事後保全', '壊れたら直す', 'red'], ['予防保全', '決まった周期', 'amber'], ['状態基準保全', '限界で対応', 'blue'], ['予知保全', '故障を予測', 'green']];
  var tx = function (d) { return 30 + d * 40; }, ty = function (v) { return 90 - (v - 15) * 2.5; };
  var mtTrend = '<svg width="440" height="96" viewBox="0 0 440 96" aria-hidden="true">' +
    '<g id="mfg3-mt-lim" class="hidden"><line class="mfg3-lim" x1="20" y1="' + ty(LIM) + '" x2="420" y2="' + ty(LIM) + '"/>' +
    '<text class="mfg3-lbl mfg3-red" x="22" y="' + (ty(LIM) - 6) + '">限界 3.5 mm/s</text></g>' +
    VIB.slice(1).map(function (v, k) { return wire('mfg3-mt-s' + k, 'M' + tx(k) + ' ' + ty(VIB[k]) + ' L' + tx(k + 1) + ' ' + ty(v), { marker: 'none' }); }).join('') +
    VIB.map(function (v, d) { return '<circle id="mfg3-mt-p' + d + '" class="mfg3-pt hidden" cx="' + tx(d) + '" cy="' + ty(v) + '" r="4"/>'; }).join('') +
    '</svg>';
  S.push({
    level: 'adv', id: 'mfg-maintenance', title: '保全：事後保全から予知保全へ', pillar: '信頼性', file: 'maintenance.md',
    tag: '<b>MTBF</b>と<b>MTTR</b>を測り、故障を直す保全から予測する保全へ。人の判断も残します。',
    code: mtL.join('\n'),
    html:
      I('mfg3-mt-lad', 20, 30, '<div class="hd">保全の方式</div>' +
        STRATS.map(function (s, k) { return '<div class="field ' + s[2] + ' hidden" id="mfg3-mt-r' + k + '"><i>' + s[0] + '</i><b>' + s[1] + '</b></div>'; }).join(''),
        { w: 360, cls: 'card gray mfg3-lad hidden' }) +
      I('mfg3-mt-log', 400, 30, '<div class="hd">プレス P-2・稼働600時間</div>' +
        '<div class="mfg-tbl mfg3-log"><div class="mfg-th">故障</div>' + REP.map(function (r, k) { return '<div class="mfg-th">#' + (k + 1) + '</div>'; }).join('') +
        '<div class="mfg-rh">修理 (h)</div>' + REP.map(function (r) { return '<div>' + (r / 10) + '</div>'; }).join('') + '</div>' +
        '<div class="field hidden" id="mfg3-mt-f0"><i>MTBF = 600 ÷ 4</i><b>' + MTBF + ' 時間</b></div>' +
        '<div class="field hidden" id="mfg3-mt-f1"><i>MTTR = 8 ÷ 4</i><b>' + MTTR + ' 時間</b></div>' +
        '<div class="field hidden" id="mfg3-mt-f2"><i>稼働率</i><b>' + AVL + '%</b></div>',
        { w: 380, cls: 'card gray hidden' }) +
      I('mfg3-mt-trend', 20, 240, '<div class="hd">P-2 の振動（1〜10日目）</div>' + mtTrend, { w: 470, cls: 'card gray mfg3-trend hidden' }) +
      I('mfg3-mt-alert', 300, 252, '警報：9日目', { cls: 'mfg-tag red hidden' }) +
      I('mfg3-mt-ai', 510, 248, '<div class="hd">モデルの警報</div>' +
        '<div class="field"><i>警報</i><b>' + ALERTS + '</b></div><div class="field"><i>本当の異常</i><b>' + REAL + '</b></div>' +
        '<div class="field"><i>適合率</i><b>' + PREC + '%</b></div>', { w: 270, cls: 'card purple hidden' }) +
      I('mfg3-mt-tpm', 510, 248, '<div class="hd">TPM</div><div class="mfg-chips"><span class="chip green">清掃</span>' +
        '<span class="chip green">点検</span><span class="chip green">給油</span><span class="chip green">増し締め</span></div>' +
        '<div class="mfg-cap">自分の機械は自分で守る</div>', { w: 270, cls: 'card green hidden' }) +
      moral('mfg3-mt-moral', 'MTBFとMTTRを測り、直す保全から予測する保全へ'),
    steps: [
      { line: mtAt('# 保全：事後保全から予知保全へ', 'ライン3のプレス P-2', '# 保全の方式', '- 事後保全：壊れるまで使い、壊れたら直す'),
        say: 'プレス P-2 は壊れるまで動き、壊れたら保全が直します。<b>事後保全</b>は安く見えますが、故障のたびにライン3が計画外に止まります。',
        run: function (a) { a.show('mfg3-mt-lad mfg3-mt-r0'); a.add('mfg3-mt-r0', 'mfg3-on'); }, wait: 3800 },
      { line: mtAt('# 故障記録（直近の稼働600時間）', '- 故障 4回、修理は合計 8 h'),
        say: '直近の<b>稼働600時間</b>の記録：故障4回、修理は合計8時間です。',
        run: function (a) { a.show('mfg3-mt-log'); }, wait: 3200 },
      { line: mtAt('- MTBF = 600 ÷ 4 = 150 h', '- MTTR = 8 ÷ 4 = 2 h', '- 稼働率 = 150 ÷ (150 + 2) = 98.7%'),
        say: '<b>MTBF</b> = 600 ÷ 4 = 故障間隔 150 h。<b>MTTR</b> = 8 ÷ 4 = 修理 2 h。故障だけで見た稼働率は 150 ÷ 152 = 98.7% です。',
        run: function (a) { a.show('mfg3-mt-f0'); a.later(400, function () { a.show('mfg3-mt-f1'); }); a.later(800, function () { a.show('mfg3-mt-f2'); }); }, wait: 4400 },
      { line: mtAt('- 予防保全：決まった周期で部品を交換'),
        say: '一段上が<b>予防保全</b>です。暦や稼働時間で部品を交換します。突発は減りますが、まだ使える部品も早めに捨てることになります。',
        run: function (a) { a.show('mfg3-mt-r1'); a.rm('mfg3-mt-r0', 'mfg3-on'); a.add('mfg3-mt-r1', 'mfg3-on'); }, wait: 3800 },
      { line: mtAt('- 状態基準保全：測定値が限界を超えたら対応'),
        say: '<b>状態基準保全</b>：振動センサーがプレスを見張り、測定値が限界を超えたらチームが対応します。',
        run: function (a) { a.show('mfg3-mt-r2 mfg3-mt-trend mfg3-mt-lim'); a.rm('mfg3-mt-r1', 'mfg3-on'); a.add('mfg3-mt-r2', 'mfg3-on'); }, wait: 3600 },
      { line: mtAt('# AIとIIoT', '- 振動センサー：9日目に警報、計画停止で修理'),
        say: '振動はじわじわ上がり、<b>9日目</b>に限界を超えました。修理はシフト途中の故障ではなく、計画停止に移せます。',
        run: function (a) {
          VIB.forEach(function (v, d) { a.later(110 * d, function () { a.show('mfg3-mt-p' + d); if (d) a.draw('mfg3-mt-s' + (d - 1)); }); });
          a.later(1200, function () { a.show('mfg3-mt-alert'); a.add('mfg3-mt-p8 mfg3-mt-p9', 'mfg3-out'); });
        }, wait: 4200 },
      { line: mtAt('- 予知保全：傾向とモデルで故障を予測'),
        say: '<b>予知保全</b>はさらに先へ進みます。モデルが傾向と過去の故障から学び、部品がいつ壊れるかを予測します。',
        run: function (a) { a.show('mfg3-mt-r3'); a.rm('mfg3-mt-r2', 'mfg3-on'); a.add('mfg3-mt-r3', 'mfg3-on'); }, wait: 3600 },
      { line: mtAt('- 警報 20件、本物 14件：適合率 70%', '- 故障履歴、ラベル、人の確認が必要'),
        say: 'モデルは間違えます。警報<b>20</b>件のうち本物は14件、適合率70%です。誤報が多いと誰も聞かなくなるので、人の確認を残し、結果をフィードバックします。',
        run: function (a) { a.show('mfg3-mt-ai'); }, wait: 4400 },
      { line: mtAt('# TPM', '- オペレーターが清掃・点検・給油する（自主保全）'),
        say: '<b>TPM</b>（全員参加の生産保全）は人を巻き込みます。オペレーターが自分の機械を清掃・点検・給油し、早めに異常に気づきます。',
        run: function (a) { a.hide('mfg3-mt-ai'); a.show('mfg3-mt-tpm'); }, wait: 3800 },
      { say: 'MTBFとMTTRを測り、<b>直す</b>保全から<b>予測する</b>保全へ進みましょう。',
        run: function (a) { a.show('mfg3-mt-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 3. Risk, Traceability and Recalls ======================= */
  var rkL = [
    '# リスク、トレーサビリティ、リコール',
    '系譜：コイルロット → 製造指図 → 完成ロット → 出荷',
    '',
    '# サプライヤーからの警告',
    '- コイル C-88 に割れの恐れ',
    '- 前方トレース：WO-4471 → ロット FL-2 と FL-3',
    '- 保留は 12,000 個ではなく 1,800 個',
    '',
    '# 供給リスク',
    '- 単一調達 → 第2調達先、安全在庫、BCP',
    '',
    '# OTサイバーセキュリティ',
    '- OTネットワークをゾーンに分け、リモート接続を管理',
    '- IEC 62443：産業制御システムのセキュリティ',
    '',
    '# 作業者の安全',
    '- 日本：労働安全衛生法が事業者の義務を定める',
    '- リスクアセスメント、ガード、保全前のロックアウト',
    '- 一般的な学習用の情報で、法的助言ではない',
    '',
    '# デジタルとAI',
    '- 画像検査、デジタルツイン：信頼する前に検証'
  ];
  var rkAt = MFG.finder(rkL, 'mfg-risk-traceability');
  var COILS = ['C-87', 'C-88', 'C-89'];
  var WOS = [['WO-4470', 0], ['WO-4471', 1], ['WO-4472', 2]];               /* [order, coil] */
  var LOTS = [['FL-1', 0, 3000], ['FL-2', 1, 1000], ['FL-3', 1, 800], ['FL-4', 2, 7200]]; /* [lot, order, qty] */
  var SHIPS = [['S-1', [0, 1]], ['S-2', [2, 3]]];
  var BAD = 1;
  var badWo = WOS.map(function (w, k) { return w[1] === BAD ? k : -1; }).filter(function (k) { return k >= 0; });
  var badLots = LOTS.map(function (l, k) { return badWo.indexOf(l[1]) >= 0 ? k : -1; }).filter(function (k) { return k >= 0; });
  var HOLD = badLots.reduce(function (s, k) { return s + LOTS[k][2]; }, 0);
  var MONTH = LOTS.reduce(function (s, l) { return s + l[2]; }, 0);
  var RATIO = (MONTH / HOLD).toFixed(1);
  if (badLots.join() !== '1,2' || HOLD !== 1800 || MONTH !== 12000 || RATIO !== '6.7') throw new Error('mfg-risk-traceability: data drifted');
  var CX = [20, 200, 380, 590], CW = [130, 130, 150, 130];
  var cyC = function (k) { return 46 + k * 58; }, cyL = function (k) { return 36 + k * 44; }, cyS = function (k) { return 66 + k * 88; };
  var gn = function (id, x, y, w, t, sub) { return I(id, x, y, t + (sub ? '<small>' + sub + '</small>' : ''), { w: w, cls: 'card gray mfg3-gn hidden' }); };
  var rkNodes =
    ['コイルロット', '製造指図', '完成ロット', '出荷'].map(function (h, c) { return I('mfg3-rk-h' + c, CX[c], 12, h, { w: CW[c], cls: 'mfg3-col hidden' }); }).join('') +
    COILS.map(function (c, k) { return gn('mfg3-rk-c' + k, CX[0], cyC(k), CW[0], c, '鋼板コイル'); }).join('') +
    WOS.map(function (w, k) { return gn('mfg3-rk-w' + k, CX[1], cyC(k), CW[1], w[0]); }).join('') +
    LOTS.map(function (l, k) { return gn('mfg3-rk-l' + k, CX[2], cyL(k), CW[2], l[0] + ' · ' + num(l[2])); }).join('') +
    SHIPS.map(function (s, k) { return gn('mfg3-rk-s' + k, CX[3], cyS(k), CW[3], s[0], '東工場へ'); }).join('');
  var mid = function (y) { return y + 15; };
  var rkWires = svg(
    WOS.map(function (w, k) { return wire('mfg3-rk-a' + k, 'M' + (CX[0] + CW[0]) + ' ' + mid(cyC(w[1]) + 6) + ' L' + CX[1] + ' ' + mid(cyC(k)), { marker: 'none' }); }).join('') +
    LOTS.map(function (l, k) { return wire('mfg3-rk-b' + k, 'M' + (CX[1] + CW[1]) + ' ' + mid(cyC(l[1])) + ' L' + CX[2] + ' ' + mid(cyL(k)), { marker: 'none' }); }).join('') +
    SHIPS.map(function (s, k) {
      return s[1].map(function (l) { return wire('mfg3-rk-c' + k + 'l' + l, 'M' + (CX[2] + CW[2]) + ' ' + mid(cyL(l)) + ' L' + CX[3] + ' ' + mid(cyS(k) + 6), { marker: 'none' }); }).join('');
    }).join(''));
  var allWires = WOS.map(function (w, k) { return 'mfg3-rk-a' + k; }).concat(LOTS.map(function (l, k) { return 'mfg3-rk-b' + k; }),
    SHIPS.map(function (s, k) { return s[1].map(function (l) { return 'mfg3-rk-c' + k + 'l' + l; }).join(' '); })).join(' ');
  var RISKS = [
    ['供給リスク', 'C-88 は唯一の認定鋼材メーカーからでした。第2調達先、安全在庫、事業継続計画（BCP）を備えます。', 'amber'],
    ['OTサイバーセキュリティ', 'つながった機械は攻撃され得ます。OTネットワークをゾーンに分け、リモート接続を管理し、慎重にパッチを当てます。規格群：IEC 62443。', 'blue'],
    ['作業者の安全', '日本では労働安全衛生法が、事故を防ぐ事業者の義務を定めています：リスクアセスメント、ガード、ロックアウト。一般的な学習用の情報で、法的助言ではありません。', 'red'],
    ['デジタルとAI', '画像検査は割れを見つけ、デジタルツインは変更を仮想で試します。どちらも信頼する前に実際の不良で検証します。', 'purple']
  ];
  var showRisk = function (a, k) {
    RISKS.forEach(function (r, j) { a[j === k ? 'show' : 'hide']('mfg3-rk-r' + j); });
  };
  S.push({
    level: 'adv', id: 'mfg-risk-traceability', title: 'リスク、トレーサビリティ、リコール', pillar: 'リスク', file: 'risk-traceability.md',
    tag: '<b>ロットの系譜</b>があれば、全数リコールが数ロットのリコールで済みます。ほかのリスクも押さえましょう。',
    code: rkL.join('\n'),
    html:
      rkWires + rkNodes +
      I('mfg3-rk-cmp', 20, 248, '<div class="hd">保留する部品</div>' +
        MFG.bar('mfg3-rk-q0', '系譜あり', 'green', 120) + MFG.bar('mfg3-rk-q1', '系譜なし', 'red', 120) +
        '<div class="mfg-cap hidden" id="mfg3-rk-x">' + RATIO + '倍（トレーサビリティなしの場合）</div>',
        { w: 360, cls: 'card gray hidden' }) +
      RISKS.map(function (r, k) {
        return I('mfg3-rk-r' + k, 400, 248, '<div class="hd">' + r[0] + '</div><div class="mfg-txt">' + r[1] + '</div>', { w: 380, cls: 'card mfg3-risk ' + r[2] + ' hidden' });
      }).join('') +
      moral('mfg3-rk-moral', '全ロットを追跡し、リスクを知り、賢い道具は検証する'),
    steps: [
      { line: rkAt('# リスク、トレーサビリティ、リコール', '系譜：コイルロット → 製造指図 → 完成ロット → 出荷'),
        say: 'どのブラケットも追跡できます。<b>系譜</b>（ジェネアロジー）は、鋼板コイルのロットを、使われた製造指図・完成ロット・出荷に結びつけます。',
        run: function (a) {
          [0, 1, 2, 3].forEach(function (c) { a.show('mfg3-rk-h' + c); });
          COILS.forEach(function (c, k) { a.show('mfg3-rk-c' + k + ' mfg3-rk-w' + k); });
          LOTS.forEach(function (l, k) { a.show('mfg3-rk-l' + k); });
          SHIPS.forEach(function (s, k) { a.show('mfg3-rk-s' + k); });
          a.later(500, function () { a.draw(allWires); });
        }, wait: 4000 },
      { line: rkAt('# サプライヤーからの警告', '- コイル C-88 に割れの恐れ'),
        say: '鋼材メーカーから連絡です：コイル<b>C-88</b>に割れの恐れがあります。危ないブラケットはどれで、今どこにあるでしょうか。',
        run: function (a) { tone(a, 'mfg3-rk-c1', 'red'); a.flash('mfg3-rk-c1'); }, wait: 3400 },
      { line: rkAt('- 前方トレース：WO-4471 → ロット FL-2 と FL-3', '- 保留は 12,000 個ではなく 1,800 個'),
        say: '前方トレース：C-88 → WO-4471 → ロット FL-2 と FL-3、2回の出荷で<b>1,800</b>個。これだけを保留して確認します。',
        run: function (a) {
          tone(a, 'mfg3-rk-w1', 'red'); a.add('mfg3-rk-a1 mfg3-rk-b1 mfg3-rk-b2 mfg3-rk-c0l1 mfg3-rk-c1l2', 'mfg-red');
          a.later(400, function () { badLots.forEach(function (k) { tone(a, 'mfg3-rk-l' + k, 'red'); }); });
          a.later(800, function () { tone(a, 'mfg3-rk-s0 mfg3-rk-s1', 'amber'); });
          a.show('mfg3-rk-cmp'); a.css('mfg3-rk-q0-f', 'width', MFG.pct(HOLD, MONTH)); a.text('mfg3-rk-q0-v', num(HOLD));
        }, wait: 4400 },
      { line: rkAt('- 保留は 12,000 個ではなく 1,800 個'),
        say: 'トレーサビリティがなければ、ミナト精機はその月に作った全ブラケット<b>12,000</b>個をリコールすることになります。部品、費用、顧客の怒りが6.7倍です。',
        run: function (a) { a.css('mfg3-rk-q1-f', 'width', '100%'); a.text('mfg3-rk-q1-v', num(MONTH)); a.show('mfg3-rk-x'); }, wait: 4000 },
      { line: rkAt('# 供給リスク', '- 単一調達 → 第2調達先、安全在庫、BCP'),
        say: 'リスク1は<b>供給</b>。C-88 は唯一の認定鋼材メーカーからでした。第2調達先、安全在庫、事業継続計画で被害を抑えます。',
        run: function (a) { showRisk(a, 0); }, wait: 4200 },
      { line: rkAt('# OTサイバーセキュリティ', '- OTネットワークをゾーンに分け、リモート接続を管理', '- IEC 62443：産業制御システムのセキュリティ'),
        say: 'リスク2は<b>サイバー</b>。つながった機械は普通のITと同じく攻撃されます。OTネットワークをゾーン分けし、リモート接続を管理します。規格群は IEC 62443 です。',
        run: function (a) { showRisk(a, 1); }, wait: 4400 },
      { line: rkAt('# 作業者の安全', '- 日本：労働安全衛生法が事業者の義務を定める', '- リスクアセスメント、ガード、保全前のロックアウト', '- 一般的な学習用の情報で、法的助言ではない'),
        say: 'リスク3は<b>安全</b>。プレスはけがを招きます。日本では労働安全衛生法が事業者の義務を定めており、リスクアセスメント、ガード、ロックアウトが第一です。',
        run: function (a) { showRisk(a, 2); }, wait: 4400 },
      { line: rkAt('# デジタルとAI', '- 画像検査、デジタルツイン：信頼する前に検証'),
        say: 'デジタルも役立ちます。<b>画像検査</b>は割れを見つけ、<b>デジタルツイン</b>は変更を仮想で試します。信頼する前に実際の不良で検証しましょう。',
        run: function (a) { showRisk(a, 3); }, wait: 4200 },
      { say: '全<b>ロット</b>を追跡し、リスクを知り、賢い道具は検証しましょう。',
        run: function (a) { a.show('mfg3-rk-moral'); }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mfg-spc-quality': {
      facts: [
        ['管理限界', '工程そのものの平均 ± 3σ。規格ではない'],
        ['偶然原因と異常原因', '仕組みが持つ普通のノイズと、特定できる個別の出来事'],
        ['Cp / Cpk', '規格幅 ÷ 6σ。Cpk は平均の中心からのずれも考慮'],
        ['パレート', '原因を大きい順に並べる。少数の原因が不良の大半を占めることが多い'],
        ['なぜなぜ分析', '手を打てる原因に届くまで「なぜ」を問う。多くは仕組みや工程の穴'],
        ['ISO 9001 / IATF 16949', '品質マネジメント規格。IATF 16949 は自動車向けの要求を追加（2026年時点）']
      ],
      pitfalls: [
        '管理図に規格限界を描いて、それを管理限界と呼ぶ。',
        '1点ごとに機械を調整する（いじりすぎ）：ばらつきが大きくなる。',
        '「作業者のミス」で終わるなぜなぜ分析：なぜ仕組みがミスを許したかを問う。'
      ],
      uses: [
        '自動車メーカーと合意した重要特性へのSPC。',
        '顧客クレームへの 8D や A3 レポート。',
        '新部品の量産開始前の工程能力調査。'
      ],
      interview: [
        { q: '点が管理限界の外、でも規格の内側に出ました。どうしますか？', a: '異常原因として扱います。工程が変わったからです。部品が規格内でも、疑わしい部品を保留し、調べて原因を直します。' },
        { q: 'Cp は 1.67 なのに Cpk は 1.00 です。何がわかりますか？', a: 'ばらつきは十分小さいが、平均が中心からずれています（10.00 ではなく 10.04）。ばらつきを減らす前に、まず中心に戻します。' }
      ]
    },
    'mfg-maintenance': {
      facts: [
        ['MTBF', '平均故障間隔 = 稼働時間 ÷ 故障回数'],
        ['MTTR', '平均修復時間 = 修理時間の合計 ÷ 故障回数'],
        ['固有稼働率', 'MTBF ÷ (MTBF + MTTR)'],
        ['P–F 間隔', '兆候が検出できてから故障するまでの時間。状態監視はこの間で働く'],
        ['TPM', '全員参加の生産保全：自主保全、計画保全、教育訓練など'],
        ['適合率', '本物の警報 ÷ 全警報。低いと誤報が多い']
      ],
      pitfalls: [
        '基本の故障記録や予備品が整う前にセンサーやAIを買う。',
        '保全しすぎ：めったに壊れない部品を時間基準で交換する。',
        'モデルを正解率だけで評価する：故障がまれなら「壊れない」と言うだけで99%正解だが役に立たない。'
      ],
      uses: [
        'プレス、モーター、ポンプの振動・温度監視。',
        '修理を週末や計画停止に合わせて計画する。',
        'MTBF に基づく予備品の計画。'
      ],
      interview: [
        { q: '稼働600時間、故障4回、修理8時間。MTBF、MTTR、稼働率は？', a: 'MTBF 150 h、MTTR 2 h、稼働率 150 ÷ 152 ≈ 98.7%。' },
        { q: '予知モデルが警報を20件出し、14件が本物でした。良いと言えますか？', a: '適合率は70%です。良いかどうかは、点検1回と故障1回のコスト、そして再現率（見逃した故障の数）次第です。両方を追い、人の確認を残します。' }
      ]
    },
    'mfg-risk-traceability': {
      facts: [
        ['前方トレース', '悪い投入物（ロット）から、それが届いた全製品・全顧客へ'],
        ['後方トレース', '悪い製品から、その材料・機械・人へさかのぼる'],
        ['BCP', '事業継続計画：何かが止まっても供給を続ける方法'],
        ['IEC 62443', '産業オートメーション・制御システムのセキュリティに関する国際規格群'],
        ['労働安全衛生法', '労働者の安全と健康について事業者の義務を定める日本の法律（労働安全衛生法）'],
        ['デジタルツイン', '実データを取り込む、製品・機械・ラインの仮想モデル']
      ],
      pitfalls: [
        '工程でロットを混ぜたのに記録しない：系譜が切れ、リコールが大きくなる。',
        '事務所のPCから直接PLCに届くフラットなネットワーク。',
        '簡単なサンプルでしか試していないAI検査を信じる。'
      ],
      uses: [
        'サプライヤーの品質問題を数時間で封じ込める。',
        '自動車メーカーによるトレーサビリティとBCPの顧客監査。',
        '溶接や表面不良の画像検査。'
      ],
      interview: [
        { q: 'ロットの系譜はなぜリコール費用を減らすのですか？', a: '悪い材料を使ったロットだけを保留すればよいからです。ミナト精機では 12,000 個ではなく 1,800 個、6.7分の1です。' },
        { q: '工場ネットワークのOTセキュリティの基本を2つ挙げてください。', a: 'OTを管理された経路（コンジット）でつながるゾーンに分け（例：ITとOTの間にDMZ）、リモート接続を管理・記録します。資産台帳を持ち、パッチは慎重に当てます。' }
      ]
    }
  });
})();
