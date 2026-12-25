/* Chemicals & Materials track — Real world (level 'pro'): a client soft-sensor project, the Japan market,
 * and an incident review of a change made without MOC.
 * Uses window.CHM from core.js. Every step calls one paint(a, k) that sets the full end state of step k.
 * Classes and ids start with chm4- (CSS: realworld.css). People, companies and figures are fictional
 * (Asanagi Chemical is not a real company); Japan facts are general and structural. */
(function () {
  'use strict';
  var C = window.CHM, I = C.I, svg = C.svg, wire = C.wire;
  var card = C.card, moral = C.moral, bar = C.bar, setBar = C.setBar, vis = C.vis, ids = C.ids, tone = C.tone, num = C.num;
  var S = [];
  /* a polyline path from [[x, y], ...] in stage pixels */
  var path = function (pts) { return pts.map(function (p, k) { return (k ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' '); };

  /* ======================= 10. Client Case: a Soft Sensor ======================= */
  var ssL = [
    '# 顧客事例:バッチ品質のソフトセンサー',
    '朝凪化学(架空)、樹脂ライン 2:手直しバッチが多すぎる',
    '',
    '# 課題',
    '- 粘度はラボで 4 時間ごとに試験される',
    '- 結果が返ってくる頃には、バッチはすでに規格外',
    '- 昨年:手直し 120 バッチ × ¥150 万 = ¥1.8 億',
    '',
    '# 調査(1〜3 週目)',
    '- 運転員とラボのチームと一緒に現場を歩く',
    '- 2 年分のヒストリアンのデータを LIMS の結果と採取時刻で結合',
    '',
    '# モデルとパイロット(4〜12 週目)',
    '- 温度、トルク、原料から粘度を毎分予測',
    '- パイロット:HMI に助言として表示し、運転員が判断',
    '- 誤差:規格幅 60(280–340)に対して ±12 mPa·s',
    '',
    '# 結果と展開',
    '- パイロット:手直しバッチが月 10 から 6 に減少',
    '- 年 48 回減 × ¥150 万 = 年 ¥7,200 万',
    '- 展開には MOC、モデル監視、分析へのフォールバックが必要',
    '',
    '# 教訓',
    '- アルゴリズムではなく、運転員の課題から始める'
  ];
  var ssAt = C.finder(ssL, 'chm-soft-sensor-case');
  var REWORK_YR = 120, COST_M = 1.5, BEFORE_MO = 10, AFTER_MO = 6, SPEC = [280, 340], ERR = 12;
  var SAVED_YR = (BEFORE_MO - AFTER_MO) * 12;
  if (REWORK_YR * COST_M !== 180 || SAVED_YR !== 48 || SAVED_YR * COST_M !== 72 || SPEC[1] - SPEC[0] !== 60) throw new Error('chm-soft-sensor-case: data drifted');
  /* chart: hours 0..8 → x 60..430; viscosity 260..360 → y 250..100 */
  var cx = function (h) { return 60 + h * 46.25; }, cy = function (v) { return 250 - (v - 260) * 1.5; };
  var LAB = [[0, 300], [4, 318], [8, 352]];
  var SOFT = [[0, 300], [1, 302], [2, 305], [3, 309], [4, 316], [5, 324], [6, 333], [7, 342], [8, 352]];
  var ALERT_H = 6;
  if (SOFT[8][1] !== LAB[2][1] || LAB[2][1] <= SPEC[1] || SOFT[ALERT_H][1] >= SPEC[1]) throw new Error('chm-soft-sensor-case: chart drifted');
  var PH = ['課題', '調査', 'モデル', 'パイロット', '展開'];
  var ssHtml =
    '<div class="chm4-ph item" id="chm4-ss-ph" style="left:20px;top:14px;width:760px">' +
      PH.map(function (p, k) { return '<span class="chip gray" id="chm4-ss-p' + k + '">' + (k + 1) + '. ' + p + '</span>'; }).join('') + '</div>' +
    card('chm4-ss-ch', 20, 56, 440, '粘度、バッチ B-25031(mPa·s)', '<div class="chm4-plot"></div>', 'gray') +
    svg(
      wire('chm4-ss-s0', path([[cx(0), cy(SPEC[1])], [cx(8), cy(SPEC[1])]]), { cls: 'chm-w-red dashed hidden', marker: 'none' }) +
      wire('chm4-ss-s1', path([[cx(0), cy(SPEC[0])], [cx(8), cy(SPEC[0])]]), { cls: 'chm-w-red dashed hidden', marker: 'none' }) +
      wire('chm4-ss-ln', path(SOFT.map(function (p) { return [cx(p[0]), cy(p[1])]; })), { cls: 'chm-w-green chm4-thick hidden', marker: 'none' })) +
    I('chm4-ss-sl', 66, cy(SPEC[1]) - 22, '規格 340', { cls: 'label hidden' }) +
    I('chm4-ss-sl2', 380, cy(SPEC[0]) + 4, '規格 280', { cls: 'label hidden' }) +
    LAB.map(function (p, k) {
      return I('chm4-ss-l' + k, cx(p[0]) - 9, cy(p[1]) - 9, '', { w: 18, h: 18, cls: 'chm4-dot ' + (p[1] > SPEC[1] ? 'chm4-bad' : '') + ' hidden' });
    }).join('') +
    I('chm4-ss-lt', 70, 232, '4 時間ごとにサンプル', { cls: 'label hidden' }) +
    I('chm4-ss-al', cx(ALERT_H) - 180, cy(SOFT[ALERT_H][1]) - 36, 'トレンド → 限界:対処', { cls: 'chm-tag amber hidden' }) +
    card('chm4-ss-d0', 480, 56, 300, '課題',
      '<div class="field"><i>手直しバッチ</i><b>' + REWORK_YR + ' 回/年</b></div>' +
      '<div class="field" id="chm4-ss-c0"><i>1 回のコスト</i><b>¥150 万</b></div>' +
      '<div class="field" id="chm4-ss-c1"><i>年間コスト</i><b>¥1.8 億</b></div>', 'red') +
    card('chm4-ss-d1', 480, 56, 300, '調査、1〜3 週目',
      '<div class="field" id="chm4-ss-c2"><i>現場ウォーク</i><b>運転員、ラボ</b></div>' +
      '<div class="field" id="chm4-ss-c3"><i>データ</i><b>2 年分</b></div>' +
      '<div class="field" id="chm4-ss-c4"><i>結合キー</i><b>採取時刻</b></div>', 'blue') +
    card('chm4-ss-d2', 480, 56, 300, 'モデル、4〜8 週目',
      '<div class="field"><i>入力</i><b>温度 · トルク · 原料</b></div>' +
      '<div class="field"><i>出力</i><b>毎分</b></div>', 'green') +
    card('chm4-ss-d3', 480, 56, 300, 'パイロット、9〜12 週目',
      '<div class="field"><i>表示</i><b>HMI で助言</b></div>' +
      '<div class="field"><i>誤差</i><b>±' + ERR + ' / 60</b></div>' +
      '<div class="field"><i>判断</i><b>運転員</b></div>', 'purple') +
    card('chm4-ss-d4', 480, 56, 300, '展開の前に',
      '<div class="chm-chips"><span class="chip amber">MOC</span><span class="chip blue">モデル監視</span>' +
      '<span class="chip gray">代替:分析</span></div>', 'amber') +
    card('chm4-ss-v', 480, 240, 300, '月あたりの手直しバッチ',
      bar('chm4-ss-b0', '以前', 'red', 60) + bar('chm4-ss-b1', 'パイロット', 'green', 60) +
      '<div class="field" id="chm4-ss-sv"><i>年間削減</i><b>48 × ¥150 万 = ¥7,200 万</b></div>', 'green') +
    moral('chm4-ss-moral', 'アルゴリズムではなく、運転員の課題から始める');
  var ssAll = ['chm4-ss-ch', 'chm4-ss-s0', 'chm4-ss-s1', 'chm4-ss-ln', 'chm4-ss-sl', 'chm4-ss-sl2', 'chm4-ss-lt', 'chm4-ss-al', 'chm4-ss-v', 'chm4-ss-sv', 'chm4-ss-moral']
    .concat(ids('chm4-ss-l', 3), ids('chm4-ss-d', 5), ['chm4-ss-c1', 'chm4-ss-c3', 'chm4-ss-c4']);
  /* phase lit at each step, and detail card shown */
  var SPH = [0, 0, 0, 1, 1, 2, 3, 3, 4, 4], SDET = [0, 0, 0, 1, 1, 2, 3, 3, 4, 4];
  var ssPaint = function (a, k) {
    var on = ['chm4-ss-ch', 'chm4-ss-d' + SDET[k]];
    if (k >= 1) on.push('chm4-ss-s0', 'chm4-ss-s1', 'chm4-ss-sl', 'chm4-ss-sl2', 'chm4-ss-l0', 'chm4-ss-l1', 'chm4-ss-lt');
    if (k >= 2) on.push('chm4-ss-l2', 'chm4-ss-c1');
    if (k >= 4) on.push('chm4-ss-c3', 'chm4-ss-c4');
    if (k === 3) on.push('chm4-ss-c3');
    if (k >= 5) on.push('chm4-ss-ln', 'chm4-ss-al');
    if (k >= 7) on.push('chm4-ss-v');
    if (k >= 8) on.push('chm4-ss-sv');
    if (k >= 9) on.push('chm4-ss-moral');
    vis(a, ssAll, on);
    PH.forEach(function (p, j) { tone(a, 'chm4-ss-p' + j, j === SPH[k] ? 'blue' : j < SPH[k] ? 'green' : 'gray'); });
    setBar(a, 'chm4-ss-b0', k >= 7 ? BEFORE_MO * 10 : 0, String(BEFORE_MO));
    setBar(a, 'chm4-ss-b1', k >= 7 ? AFTER_MO * 10 : 0, String(AFTER_MO));
    if (k === 2) a.flash('chm4-ss-l2');
    if (k === 4) a.flash('chm4-ss-c4');
    if (k === 5) a.flash('chm4-ss-al');
  };
  S.push({
    level: 'pro', id: 'chm-soft-sensor-case', title: '顧客事例:バッチ品質のソフトセンサー', pillar: '顧客案件', file: 'soft-sensor-case.md',
    tag: 'ヒストリアンと LIMS のデータを<b>毎分の粘度予測</b>に変え、手直しバッチを減らす 12 週間のプロジェクトです。',
    code: ssL.join('\n'),
    html: ssHtml,
    steps: C.steps([
      { line: ssAt('# 顧客事例:バッチ品質のソフトセンサー', '朝凪化学(架空)、樹脂ライン 2:手直しバッチが多すぎる', '# 課題'),
        say: '架空の<b>朝凪化学</b>から相談です:樹脂ライン 2 で<b>手直しバッチ</b>が多すぎます。あなたが 12 週間のプロジェクトを率います。', wait: 3800 },
      { line: ssAt('- 粘度はラボで 4 時間ごとに試験される'),
        say: '主要な品質値である<b>粘度</b>は、ラボで<b>4 時間ごと</b>にしか試験されません。サンプルの間、運転員は手探りです。', wait: 4000 },
      { line: ssAt('- 結果が返ってくる頃には、バッチはすでに規格外', '- 昨年:手直し 120 バッチ × ¥150 万 = ¥1.8 億'),
        say: '8 時間目のサンプルは 352 で、上限 340 を超えています:<b>手遅れ</b>です。昨年は 120 バッチを 1 回 ¥150 万で手直ししました:<b>¥1.8 億</b>です。', wait: 4600 },
      { line: ssAt('# 調査(1〜3 週目)', '- 運転員とラボのチームと一緒に現場を歩く'),
        say: '調査はノートではなく現場から始めます。<b>運転員とラボ</b>と一緒にプラントを歩き、何を見ているか、粘度がずれたら何をするかを聞きます。', wait: 4400 },
      { line: ssAt('- 2 年分のヒストリアンのデータを LIMS の結果と採取時刻で結合'),
        say: '<b>2 年分</b>のヒストリアンのデータを LIMS の結果と、試験時刻ではなく<b>採取時刻</b>で結合します。そうしないとモデルが違う時間帯から学んでしまいます。', wait: 4400 },
      { line: ssAt('# モデルとパイロット(4〜12 週目)', '- 温度、トルク、原料から粘度を毎分予測'),
        say: 'モデルは温度、撹拌トルク、原料から粘度を<b>毎分</b>予測します。6 時間目にトレンドが限界を指しています:<b>今すぐ対処</b>です。', wait: 4600 },
      { line: ssAt('- パイロット:HMI に助言として表示し、運転員が判断', '- 誤差:規格幅 60(280–340)に対して ±12 mPa·s'),
        say: 'パイロットでは <b>HMI での助言</b>として表示し、運転員が判断します。誤差は規格幅 60 に対して ±12:舵取りには十分ですが、バッチの出荷判定には使えません。', wait: 4600 },
      { line: ssAt('# 結果と展開', '- パイロット:手直しバッチが月 10 から 6 に減少'),
        say: '結果:パイロット中、手直しバッチは<b>月 10 から 6</b> に減りました。' },
      { line: ssAt('- 年 48 回減 × ¥150 万 = 年 ¥7,200 万', '- 展開には MOC、モデル監視、分析へのフォールバックが必要'),
        say: '年 48 回減で、約 <b>¥7,200 万</b>です。展開にはなお <b>MOC</b>、モデル監視、そしてモデルがドリフトしたときの分析へのフォールバックが必要です。', wait: 4600 },
      { line: ssAt('# 教訓', '- アルゴリズムではなく、運転員の課題から始める'),
        say: 'モデルは簡単な部分でした。<b>運転員の課題から始めれば</b>、価値も定着もついてきます。', wait: 3600 }
    ], ssPaint)
  });

  /* ======================= 11. The Japan Market ======================= */
  var jpL = [
    '# 日本市場:コンビナートと機能性化学品',
    '日本の化学産業は大きく、成熟し、変わりつつある',
    '',
    '# コンビナート',
    '- 製油所とクラッカーを中心に作られた臨海の複合拠点',
    '- 多くの会社が 1 つの拠点、パイプライン、ユーティリティを共有',
    '',
    '# 基礎化学品への圧力',
    '- 中国と中東の大型クラッカーの新設',
    '- 人口減少で国内需要が縮小',
    '- 例の地域(架空):500 kt のクラッカー 3 基、需要 960 kt',
    '- 3 基なら稼働率 64%、1 基を閉じると 2 基で 96%',
    '',
    '# 機能性化学品の強み',
    '- 日本企業は半導体・電子材料に強い',
    '- 長い採用承認が、一度採用された供給者を守る',
    '- 朝凪(架空)の計画:機能性化学品の利益比率を 40% から 65% へ',
    '',
    '# 2050 年カーボンニュートラル',
    '- クラッカーは CO₂ の大きな排出源:新燃料、リサイクル、バイオマス原料',
    '',
    '# 日本の顧客との仕事',
    '- まず合意(根回し)、次に書面の承認(稟議)',
    '- 安全と品質が第一。大きな展開の前にパイロット'
  ];
  var jpAt = C.finder(jpL, 'chm-japan-market');
  var CAP = 500, DEMAND = 960, N0 = 3, N1 = 2;
  var U0 = Math.round(DEMAND / (CAP * N0) * 100), U1 = Math.round(DEMAND / (CAP * N1) * 100);
  var MIX0 = [60, 40], MIX1 = [35, 65];
  if (U0 !== 64 || U1 !== 96 || MIX0[0] + MIX0[1] !== 100 || MIX1[0] + MIX1[1] !== 100) throw new Error('chm-japan-market: data drifted');
  var jpHtml =
    card('chm4-jp-k', 20, 14, 370, '臨海のコンビナート',
      '<div class="chm4-kb"><span class="chip gray" id="chm4-jp-k0">製油所</span><i class="chm1-pipe"></i>' +
      '<span class="chip blue" id="chm4-jp-k1">クラッカー</span><i class="chm1-pipe"></i>' +
      '<span class="chip blue" id="chm4-jp-k2">ポリマー</span><i class="chm1-pipe"></i>' +
      '<span class="chip purple" id="chm4-jp-k3">機能性</span></div>' +
      '<div class="field" id="chm4-jp-sh"><i>共有</i><b>配管 · 蒸気 · 港</b></div>' +
      '<div class="chm-chips" id="chm4-jp-co" style="margin-top:7px"><span class="chip green">新燃料</span>' +
      '<span class="chip green">リサイクル</span><span class="chip green">バイオマス原料</span></div>', 'blue') +
    card('chm4-jp-u', 410, 14, 370, '例の地域:クラッカー稼働率',
      '<div class="chm-chips" id="chm4-jp-pr"><span class="chip red">海外の新設能力</span><span class="chip amber">国内需要 ↓</span></div>' +
      ['A', 'B', 'C'].map(function (n, k) { return bar('chm4-jp-b' + k, 'クラッカー ' + n, 'amber', 86); }).join(''), 'gray') +
    card('chm4-jp-s', 20, 214, 370, '朝凪(架空):利益の構成',
      '<div class="chm4-mix"><span>現在</span><div class="chm1-stack"><i class="chm1-s-f" id="chm4-jp-m0"></i><i class="chm1-s-r" id="chm4-jp-m1"></i></div><b id="chm4-jp-mv0"></b></div>' +
      '<div class="chm4-mix" id="chm4-jp-row1"><span>計画</span><div class="chm1-stack"><i class="chm1-s-f" id="chm4-jp-m2"></i><i class="chm1-s-r" id="chm4-jp-m3"></i></div><b id="chm4-jp-mv1"></b></div>' +
      '<div class="chm-cap"><span class="chm1-key chm1-s-f"></span>汎用品 <span class="chm1-key chm1-s-r" style="margin-left:10px"></span>機能性</div>' +
      '<div class="field" id="chm4-jp-ap"><i>参入障壁</i><b>長い採用承認</b></div>', 'purple') +
    card('chm4-jp-w', 410, 214, 370, '日本の顧客との仕事',
      '<div class="field"><i>根回し</i><b>まず合意</b></div>' +
      '<div class="field"><i>稟議</i><b>書面の承認</b></div>' +
      '<div class="field"><i>展開</i><b>まずパイロット</b></div>', 'green') +
    moral('chm4-jp-moral', '基礎化学品は少数・大型に、機能性化学品は拡大、顧客は慎重で合意重視');
  var jpAll = ['chm4-jp-k', 'chm4-jp-sh', 'chm4-jp-co', 'chm4-jp-u', 'chm4-jp-pr', 'chm4-jp-b0', 'chm4-jp-b1', 'chm4-jp-b2', 'chm4-jp-s', 'chm4-jp-row1', 'chm4-jp-ap', 'chm4-jp-w', 'chm4-jp-moral'];
  var jpPaint = function (a, k) {
    var on = ['chm4-jp-k'];
    if (k >= 1) on.push('chm4-jp-sh');
    if (k >= 2) on.push('chm4-jp-u', 'chm4-jp-pr');
    if (k >= 3) on.push('chm4-jp-b0', 'chm4-jp-b1', 'chm4-jp-b2');
    if (k >= 5) on.push('chm4-jp-s');
    if (k >= 6) on.push('chm4-jp-ap', 'chm4-jp-row1');
    if (k >= 7) on.push('chm4-jp-co');
    if (k >= 8) on.push('chm4-jp-w');
    if (k >= 9) on.push('chm4-jp-moral');
    vis(a, jpAll, on);
    var u = k >= 4 ? U1 : U0;
    [0, 1].forEach(function (j) { setBar(a, 'chm4-jp-b' + j, k >= 3 ? u : 0, u + '%'); });
    setBar(a, 'chm4-jp-b2', k >= 3 && k < 4 ? U0 : 0, k >= 4 ? '停止' : U0 + '%');
    a[k >= 4 ? 'add' : 'rm']('chm4-jp-b2', 'chm-off');
    [0, 1].forEach(function (j) { tone(a, 'chm4-jp-b' + j + '-f', k >= 4 ? 'green' : 'amber'); });
    a.css('chm4-jp-m0', 'width', (k >= 5 ? MIX0[0] : 0) + '%'); a.css('chm4-jp-m1', 'width', (k >= 5 ? MIX0[1] : 0) + '%');
    a.css('chm4-jp-m2', 'width', (k >= 6 ? MIX1[0] : 0) + '%'); a.css('chm4-jp-m3', 'width', (k >= 6 ? MIX1[1] : 0) + '%');
    a.text('chm4-jp-mv0', MIX0[1] + '%'); a.text('chm4-jp-mv1', MIX1[1] + '%');
    tone(a, 'chm4-jp-k', k === 7 ? 'green' : 'blue');
    if (k === 1) a.flash('chm4-jp-sh');
    if (k === 4) a.flash('chm4-jp-b0');
  };
  S.push({
    level: 'pro', id: 'chm-japan-market', title: '日本市場:コンビナートと機能性化学品', pillar: '日本', file: 'japan-market.md',
    tag: '日本は 2050 年カーボンニュートラルの目標のもとで、<b>基礎化学品を集約</b>し、<b>機能性化学品</b>に軸足を移しています。',
    code: jpL.join('\n'),
    html: jpHtml,
    steps: C.steps([
      { line: jpAt('# 日本市場:コンビナートと機能性化学品', '日本の化学産業は大きく、成熟し、変わりつつある', '# コンビナート', '- 製油所とクラッカーを中心に作られた臨海の複合拠点'),
        say: '日本の化学産業は<b>コンビナート</b>で育ちました:製油所とクラッカーを中心に、その川下にポリマーや機能性化学品のプラントが並ぶ臨海の複合拠点です。', wait: 4400 },
      { line: jpAt('- 多くの会社が 1 つの拠点、パイプライン、ユーティリティを共有'),
        say: '1 社だけの拠点と違い、コンビナートには<b>複数の会社</b>が集まることが多く、パイプライン、蒸気、港を共有します。そのため 1 つのプラントの判断が近隣に影響します。', wait: 4600 },
      { line: jpAt('# 基礎化学品への圧力', '- 中国と中東の大型クラッカーの新設', '- 人口減少で国内需要が縮小'),
        say: '基礎化学品は圧力にさらされています:海外の<b>大型クラッカーの新設</b>と、人口減少による国内<b>需要の縮小</b>です。', wait: 4200 },
      { line: jpAt('- 例の地域(架空):500 kt のクラッカー 3 基、需要 960 kt'),
        say: '架空の地域には 500 kt の<b>クラッカーが 3 基</b>ありますが、需要は 960 kt だけです。各基の稼働率は <b>64%</b> で、固定費を賄うには低すぎます。', wait: 4200 },
      { line: jpAt('- 3 基なら稼働率 64%、1 基を閉じると 2 基で 96%'),
        say: '各社は<b>1 基を閉じ</b>、残り 2 基を共同で使うことに合意します。稼働率は <b>96%</b> になります。日本企業がクラッカーの集約を議論するのはこのためです。', wait: 4400 },
      { line: jpAt('# 機能性化学品の強み', '- 日本企業は半導体・電子材料に強い'),
        say: '日本の強みは<b>機能性化学品</b>、とりわけ半導体・電子材料です。そこでは価格より純度と安定性が重視されます。', wait: 4200 },
      { line: jpAt('- 長い採用承認が、一度採用された供給者を守る', '- 朝凪(架空)の計画:機能性化学品の利益比率を 40% から 65% へ'),
        say: '半導体メーカーが新しい材料を<b>承認</b>するには長い時間がかかり、一度採用された供給者は守られます。朝凪は機能性化学品の利益比率を <b>40% から 65%</b> に高める計画です。', wait: 4600 },
      { line: jpAt('# 2050 年カーボンニュートラル', '- クラッカーは CO₂ の大きな排出源:新燃料、リサイクル、バイオマス原料'),
        say: '日本は <b>2050 年のカーボンニュートラル</b>を目指しています。クラッカーは大量の燃料を燃やすため、コンビナートでは新燃料、プラスチックのリサイクル、バイオマス原料を試しています。', wait: 4400 },
      { line: jpAt('# 日本の顧客との仕事', '- まず合意(根回し)、次に書面の承認(稟議)', '- 安全と品質が第一。大きな展開の前にパイロット'),
        say: '日本の顧客とは、書面の承認(稟議)の前に<b>まず合意</b>(根回し)を作り、大きな展開の前には<b>パイロット</b>があると考えておきましょう。', wait: 4600 },
      { say: '<b>基礎化学品は少数・大型に、機能性化学品は拡大、顧客は慎重。</b>この 3 つを踏まえた提案は日本で受け入れられやすくなります。', wait: 3600 }
    ], jpPaint)
  });

  /* ======================= 12. Incident Review: a Change Without MOC ======================= */
  var inL = [
    '# インシデントレビュー:MOC なしの変更',
    '夜勤、反応器 R-204、朝凪化学(架空):ヒヤリハット',
    '',
    '# 何が起きたか(ヒストリアンより)',
    '- 01:10 新しい、より活性の高い触媒グレードでバッチを仕込み',
    '- 02:05 温度が通常より速く上がり始める',
    '- 02:12 98 °C で高温警報。運転員が冷却を全開に',
    '- 02:18 105 °C で SIS がトリップ:原料停止、けが人なし',
    '',
    '# なぜ?(なぜなぜ分析、簡略版)',
    '- コスト削減のため触媒グレードが変更された',
    '- 購買は「同じ製品」と考え、MOC を起票しなかった',
    '- 反応が速くなれば冷却がもっと必要になることを誰も確認しなかった',
    '',
    '# 対策',
    '- 原材料の変更は変更管理を通す',
    '- 新しい反応速度で HAZOP のノードをやり直す',
    '- 教訓を全拠点で共有:ヒヤリハットはタダの教訓',
    '',
    '# キーワード',
    '- ヒヤリハット、根本原因、MOC、ジャストカルチャー'
  ];
  var inAt = C.finder(inL, 'chm-moc-incident');
  /* [minutes after 02:00, °C] */
  var TEMP = [[0, 85], [5, 86], [8, 90], [10, 94], [12, 98], [15, 102], [18, 105], [22, 95], [26, 84]];
  var ALARM = 98, TRIP = 105;
  var at = function (m) { for (var q = 0; q < TEMP.length; q++) if (TEMP[q][0] === m) return TEMP[q][1]; throw new Error('chm-moc-incident: no point ' + m); };
  if (at(12) !== ALARM || at(18) !== TRIP || Math.max.apply(null, TEMP.map(function (p) { return p[1]; })) !== TRIP) throw new Error('chm-moc-incident: data drifted');
  /* chart: minutes 0..26 → x 56..470; °C 80..110 → y 210..75 */
  var tx = function (m) { return Math.round(56 + m * 15.9); }, ty = function (c) { return Math.round(210 - (c - 80) * 4.5); };
  /* the trend is drawn in three parts: to 02:10, to 02:18, and the fall after the trip */
  var SEGS = [TEMP.slice(0, 4), TEMP.slice(3, 7), TEMP.slice(6)];
  var inHtml =
    card('chm4-in-ch', 20, 14, 470, '反応器 R-204 の温度、02:00–02:26', '<div class="chm4-plot"></div>', 'gray') +
    svg(
      wire('chm4-in-nm', path([[tx(0), ty(85)], [tx(26), ty(85)]]), { cls: 'chm-w-gray dashed hidden', marker: 'none' }) +
      wire('chm4-in-a', path([[tx(0), ty(ALARM)], [tx(26), ty(ALARM)]]), { cls: 'chm-w-amber dashed hidden', marker: 'none' }) +
      wire('chm4-in-t', path([[tx(0), ty(TRIP)], [tx(26), ty(TRIP)]]), { cls: 'chm-w-red dashed hidden', marker: 'none' }) +
      SEGS.map(function (sg, k) {
        return wire('chm4-in-g' + k, path(sg.map(function (p) { return [tx(p[0]), ty(p[1])]; })), { cls: (k === 2 ? 'chm-w-green' : 'chm-w-red') + ' chm4-thick hidden', marker: 'none' });
      }).join('')) +
    I('chm4-in-nl', tx(0) + 4, ty(85) + 4, '通常バッチ 85 °C', { cls: 'label hidden' }) +
    I('chm4-in-al', tx(0) + 4, ty(ALARM) - 20, '警報 98', { cls: 'label hidden' }) +
    I('chm4-in-tl', tx(0) + 4, ty(TRIP) - 20, 'SIS トリップ 105', { cls: 'label hidden' }) +
    card('chm4-in-ev', 510, 14, 270, 'タイムライン',
      [['01:10', '新しい触媒'], ['02:05', '速い上昇'], ['02:12', '警報、冷却全開'], ['02:18', 'SIS トリップ、安全']].map(function (e, k) {
        return '<div class="field" id="chm4-in-e' + k + '"><i>' + e[0] + '</i><b>' + e[1] + '</b></div>';
      }).join(''), 'blue') +
    card('chm4-in-why', 20, 236, 470, 'なぜ?(なぜなぜ分析、簡略版)',
      '<div class="chm4-why">' + ['安い触媒', '「同じ製品」', '冷却を未確認'].map(function (w, k) {
        return '<span class="chip gray" id="chm4-in-y' + k + '">' + w + '</span>';
      }).join('<i>→</i>') + '</div>' +
      '<div class="field" id="chm4-in-rc"><i>根本原因</i><b>MOC なしの変更</b></div>', 'amber') +
    card('chm4-in-ac', 510, 236, 270, '対策',
      '<div class="field"><i>1</i><b>材料を MOC の対象に</b></div><div class="field"><i>2</i><b>HAZOP ノードを再実施</b></div>' +
      '<div class="field"><i>3</i><b>全拠点で共有</b></div>', 'green') +
    I('chm4-in-ok', 250, 145, 'けが人なし', { cls: 'chm-tag green hidden' }) +
    moral('chm4-in-moral', '変更はすべて変更:化学を変えうるなら MOC が必要');
  var inAll = ['chm4-in-ch', 'chm4-in-nm', 'chm4-in-a', 'chm4-in-t', 'chm4-in-nl', 'chm4-in-al', 'chm4-in-tl', 'chm4-in-ev', 'chm4-in-why', 'chm4-in-rc', 'chm4-in-ac', 'chm4-in-ok', 'chm4-in-moral']
    .concat(ids('chm4-in-g', 3), ids('chm4-in-e', 4), ids('chm4-in-y', 3));
  var inPaint = function (a, k) {
    var on = ['chm4-in-ch', 'chm4-in-nm', 'chm4-in-nl', 'chm4-in-a', 'chm4-in-t', 'chm4-in-al', 'chm4-in-tl'];
    if (k >= 1) on = on.concat(['chm4-in-ev'], ids('chm4-in-e', Math.min(4, k)));
    if (k >= 2) on.push('chm4-in-g0');
    if (k >= 3) on.push('chm4-in-g1');
    if (k >= 4) on.push('chm4-in-g2', 'chm4-in-ok');
    if (k >= 5) on.push('chm4-in-why', 'chm4-in-y0');
    if (k >= 6) on.push('chm4-in-y1', 'chm4-in-rc');
    if (k >= 7) on.push('chm4-in-y2');
    if (k >= 8) on.push('chm4-in-ac');
    if (k >= 9) on.push('chm4-in-moral');
    vis(a, inAll, on);
    tone(a, 'chm4-in-y1', k >= 6 ? 'red' : 'gray');
    tone(a, 'chm4-in-ch', k === 3 ? 'amber' : k === 4 ? 'red' : 'gray');
    if (k === 6) a.flash('chm4-in-rc');
    if (k >= 1 && k <= 4) a.flash('chm4-in-e' + (k - 1));
  };
  S.push({
    level: 'pro', id: 'chm-moc-incident', title: 'インシデントレビュー:MOC なしの変更', pillar: 'インシデント', file: 'moc-incident.md',
    tag: '安い触媒、<b>変更管理</b>なし、そして <b>SIS</b> に救われた反応器:ヒヤリハットのレビュー方法を学びます。',
    code: inL.join('\n'),
    html: inHtml,
    steps: C.steps([
      { line: inAt('# インシデントレビュー:MOC なしの変更', '夜勤、反応器 R-204、朝凪化学(架空):ヒヤリハット', '# 何が起きたか(ヒストリアンより)'),
        say: '反応器 R-204 の夜勤で起きた<b>ヒヤリハット</b>です。レビューは事実から始め、その事実は<b>ヒストリアン</b>にあります。', wait: 3800 },
      { line: inAt('- 01:10 新しい、より活性の高い触媒グレードでバッチを仕込み'),
        say: '01:10、<b>新しい触媒グレード</b>でバッチを仕込みます。活性が高いのですが、シフトの誰もそれを知りません。', wait: 4000 },
      { line: inAt('- 02:05 温度が通常より速く上がり始める'),
        say: '02:05 から温度が<b>通常のバッチより速く</b>上がります:反応の発熱が冷却で除ける熱を上回っているのです。', wait: 4200 },
      { line: inAt('- 02:12 98 °C で高温警報。運転員が冷却を全開に'),
        say: '02:12、<b>98 °C の警報</b>が鳴り、運転員が冷却を全開にします。それでも温度は上がり続けます。', wait: 4000 },
      { line: inAt('- 02:18 105 °C で SIS がトリップ:原料停止、けが人なし'),
        say: '02:18、<b>105 °C で SIS がトリップ</b>し、原料を止めて反応器が冷えます。けが人はいません:最後の防護層が役目を果たしました。', wait: 4200 },
      { line: inAt('# なぜ?(なぜなぜ分析、簡略版)', '- コスト削減のため触媒グレードが変更された'),
        say: 'ここで責めずに<b>なぜ</b>を問います。なぜ新しい触媒?購買が<b>安いグレード</b>を見つけたからです。', wait: 3800 },
      { line: inAt('- 購買は「同じ製品」と考え、MOC を起票しなかった'),
        say: 'なぜレビューされなかった?<b>「同じ製品」</b>に見えたので、<b>MOC</b> が起票されませんでした。これが根本原因です。', wait: 4200 },
      { line: inAt('- 反応が速くなれば冷却がもっと必要になることを誰も確認しなかった'),
        say: 'そのため、<b>反応が速くなれば反応器が出せる以上の冷却が必要</b>になることを誰も確認しませんでした。', wait: 3800 },
      { line: inAt('# 対策', '- 原材料の変更は変更管理を通す', '- 新しい反応速度で HAZOP のノードをやり直す', '- 教訓を全拠点で共有:ヒヤリハットはタダの教訓'),
        say: '対策:<b>原材料の変更を MOC の対象にし</b>、新しい反応速度で HAZOP のノードをやり直し、<b>教訓を全拠点で共有</b>します。', wait: 4400 },
      { line: inAt('# キーワード', '- ヒヤリハット、根本原因、MOC、ジャストカルチャー'),
        say: '<b>ジャストカルチャー</b>はヒヤリハットの報告を評価します。<b>変更はすべて変更</b>:化学を変えうるなら MOC が必要です。', wait: 3800 }
    ], inPaint)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'chm-soft-sensor-case': {
      facts: [
        ['ソフトセンサー', '分析値をプロセスデータからリアルタイムに推定するモデル'],
        ['現場ウォーク', '仕事が行われている場所に行き、自分の目で見ること(現地現物)'],
        ['採取時刻と試験時刻', '材料を採った時刻と、ラボが試験した時刻。結合は採取時刻で行う'],
        ['モデルのドリフト', '原料、設備、レシピの変化につれて精度が落ちること'],
        ['フォールバック', 'モデルが誤っているか止まったときにプラントが行うこと。ここでは分析']
      ],
      pitfalls: [
        '分析データとヒストリアンのデータを確実に結合できるか確かめる前に、モデルを約束すること。',
        '誤差が規格幅に比べて大きすぎるのに、モデルにバッチの出荷判定をさせること。',
        '手直しバッチの減少ではなく、モデルの精度で成功を測ること。'
      ],
      uses: [
        '顧客プラントでの最初の AI プロジェクト:価値が明確で、データがすでにあり、安全リスクが低い。',
        '提案書のひな形:調査、モデル、パイロット、展開のフェーズと、円建ての価値試算。'
      ],
      interview: [
        { q: 'ソフトセンサーでコストが下がることをどう証明しますか?', a: '同じ製品について、パイロット前と期間中の手直しバッチ数を比べ、1 回あたりの手直しコストを掛け、ほかの要因が変わっていないことを確認します。' },
        { q: '展開の前に何が整っている必要がありますか?', a: 'MOC の承認、分析結果に対するモデル誤差の監視、再学習のルール、そしてモデルがドリフトや故障したときの分析へのフォールバックです。' }
      ]
    },
    'chm-japan-market': {
      facts: [
        ['コンビナート(Kombinat)', '製油所、クラッカー、化学プラントがパイプとユーティリティを共有する臨海の工業地帯'],
        ['クラッカーの集約', 'クラッカーを閉鎖・共同利用して、残りを高い稼働率で運転すること'],
        ['稼働率(設備)', '生産量 ÷ 能力。稼働率が低いと固定費が少ないトン数に乗る'],
        ['根回し(Nemawashi)', '意思決定の会議の前に、関係者と非公式に合意を作ること'],
        ['稟議(Ringi)', '各階層の承認を得るために回覧される書面の提案']
      ],
      pitfalls: [
        '現場でパイロットが結果を出す前に、日本の顧客に一斉展開を提案すること。',
        'コンビナートを 1 社として扱うこと:決定には複数社の合意が必要なことが多い。',
        '純度と供給の安定性が最も重視される電子材料で、低価格が勝つと思い込むこと。'
      ],
      uses: [
        '顧客が関心を持つ 3 つのテーマ、集約・機能性化学品の成長・炭素削減を軸に提案を組み立てる。',
        'プロジェクトの日程に根回しと稟議の時間を組み込む。'
      ],
      interview: [
        { q: '500 kt のクラッカー 3 基が需要 960 kt を賄っています。なぜ集約するのですか?', a: '各基の稼働率が 64% で固定費が薄く広がっているからです。1 基を閉じれば残り 2 基は 96% で運転でき、トンあたりコストが下がります。' },
        { q: '日本の化学メーカーが機能性化学品にシフトしているのはなぜですか?', a: '基礎化学品は海外の大型新設と国内需要の減少に直面している一方、電子材料などの機能性化学品ではノウハウ、純度、長い採用承認が強みになるからです。' }
      ]
    },
    'chm-moc-incident': {
      facts: [
        ['ヒヤリハット', '害を生んだかもしれないが、生まなかった事象'],
        ['根本原因', 'それを直せば事象が再発しない、根底にある理由'],
        ['なぜなぜ分析', '「なぜ?」を繰り返して、症状から原因へ進むこと'],
        ['MOC', '変更管理:プロセス、設備、材料を変更する前のハザードレビューと承認'],
        ['ジャストカルチャー', '誠実なミスを責めないので、人々が問題を早く報告する文化']
      ],
      pitfalls: [
        'なぜシステムがその状況を許したのかを問わず、「運転員のミス」で止めること。',
        '「変更」を狭く定義し、材料の同等品への切り替えがレビューを素通りすること。',
        '実際に機能するか確かめずに、書類上で対策を完了にすること。'
      ],
      uses: [
        'ヒストリアンのトレンドで正確なインシデントのタイムラインを作る。',
        '原材料と供給者の変更を、ハザードチェックリスト付きで MOC システムに加える。'
      ],
      interview: [
        { q: '供給者の変更の後、反応器が高温でトリップしました。まず何を確認しますか?', a: 'その変更が MOC を通ったか、新しい材料が反応速度・発熱・不純物を変えるかを確認し、次にヒストリアンのタイムラインを見ます。' },
        { q: 'ヒヤリハットを報告するのはなぜですか?', a: '害を出さずに、事故より先に弱い防護層を示してくれるからです。共有すればほかの拠点での再発も防げます。' }
      ]
    }
  });
})();
