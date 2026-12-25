/* Chemicals & Materials track — Advanced (level 'adv'): chemical regulation (REACH, CSCL, TSCA, GHS),
 * process safety (HAZOP, risk matrix, LOPA) and digital and AI use cases.
 * Uses window.CHM from core.js. Every step calls one paint(a, k) that sets the full end state of step k.
 * Classes and ids start with chm3- (CSS: advanced.css). People, companies and figures are fictional. */
(function () {
  'use strict';
  var C = window.CHM, I = C.I, svg = C.svg, wire = C.wire;
  var card = C.card, moral = C.moral, bar = C.bar, setBar = C.setBar, vis = C.vis, ids = C.ids, tone = C.tone, num = C.num;
  var S = [];

  /* ======================= 7. Chemical Regulation ======================= */
  var rgL = [
    '# 化学品規制:REACH、化審法、GHS',
    '化学品を売る前に、法律はこう問います:それは何か、安全か?',
    '',
    '# 物質を知る',
    '- すべての物質を各国のインベントリと照合する',
    '- 新規物質は製造・輸入の前に届出または登録が必要',
    '',
    '# EU:REACH',
    '- 1社あたり年 1 トン以上で ECHA に登録',
    '- 「データなくして市場なし」:登録がなければ販売できない',
    '- 高懸念物質(SVHC)は認可が必要な場合がある',
    '',
    '# 日本と米国',
    '- 日本:化学物質審査規制法(化審法)',
    '- 米国:EPA が運用する TSCA。新規物質は製造前届出が必要',
    '',
    '# 危険有害性の伝達:GHS',
    '- 16 項目の安全データシート(SDS)',
    '- ラベル:絵表示、注意喚起語、危険有害性情報',
    '',
    '# 例:添加剤 AX-12(架空)',
    '- 販売計画:EU 15 t、日本 40 t、米国 8 t/年',
    '- キーワード:インベントリ、登録、SVHC、SDS'
  ];
  var rgAt = C.finder(rgL, 'chm-regulation');
  /* [market, law, tonnes a year, tone] */
  var MK = [['EU', 'REACH', 15, 'blue'], ['日本', '化審法', 40, 'red'], ['米国', 'TSCA', 8, 'purple']];
  var REACH_MIN = 1, SDS_SECTIONS = 16;
  var TOTAL_T = MK.reduce(function (s, m) { return s + m[2]; }, 0);
  if (TOTAL_T !== 63 || MK[0][2] < REACH_MIN || SDS_SECTIONS !== 16) throw new Error('chm-regulation: data drifted');
  /* per market: [check row text, new-substance row text] */
  var MROWS = [['インベントリ:未収載', '登録:15 t ≥ 1 t'], ['インベントリ:未収載', '製造前に届出'], ['インベントリ:未収載', '製造前届出(PMN)']];
  var rgHtml =
    card('chm3-rg-ax', 20, 16, 200, '添加剤 AX-12',
      '<div class="chm-cap">防食添加剤</div>' +
      '<div class="field" id="chm3-rg-new"><i>新規?</i><b>はい</b></div>' +
      MK.map(function (m, k) { return '<div class="field"><i>' + m[0] + '</i><b>' + m[2] + ' t</b></div>'; }).join(''), 'gray') +
    MK.map(function (m, k) {
      return card('chm3-rg-m' + k, 236 + k * 184, 16, 172, m[0] + ' · ' + m[1],
        '<div class="field chm3-row" id="chm3-rg-r' + k + 'a"><i>' + MROWS[k][0] + '</i></div>' +
        '<div class="field chm3-row" id="chm3-rg-r' + k + 'b"><i>' + MROWS[k][1] + '</i></div>' +
        (k === 0 ? '<div class="field chm3-row" id="chm3-rg-r0c"><i>SVHC:確認済み、該当なし</i></div>' : ''), m[3]);
    }).join('') +
    I('chm3-rg-nd', 254, 176, 'データなくして市場なし', { cls: 'chm-tag red hidden' }) +
    card('chm3-rg-terms', 20, 236, 200, 'キーワード', '<div class="chm-chips"><span class="chip purple">インベントリ</span>' +
      '<span class="chip purple">登録</span><span class="chip purple">SVHC</span><span class="chip purple">SDS</span></div>', 'purple') +
    card('chm3-rg-sds', 236, 236, 260, '安全データシート',
      '<div class="chm3-sds">' + ids('chm3-rg-q', SDS_SECTIONS).map(function (id, j) { return '<i id="' + id + '">' + (j + 1) + '</i>'; }).join('') + '</div>' +
      '<div class="chm-cap">16 項目:危険有害性、応急措置、保管、輸送…</div>', 'amber') +
    card('chm3-rg-lab', 512, 236, 268, 'GHS ラベル',
      '<div class="chm3-lab"><span class="chm3-dia"><span>!</span></span><div><b>警告</b><div class="chm-cap">皮膚刺激</div></div></div>' +
      '<div class="chm-cap">絵表示は世界共通、言語は現地語</div>', 'red') +
    moral('chm3-rg-moral', 'インベントリ確認と SDS がなければ、どの市場でも販売できない');
  var rgAll = ['chm3-rg-ax', 'chm3-rg-nd', 'chm3-rg-terms', 'chm3-rg-sds', 'chm3-rg-lab', 'chm3-rg-moral'].concat(ids('chm3-rg-m', 3));
  var rgRows = ['chm3-rg-r0a', 'chm3-rg-r0b', 'chm3-rg-r0c', 'chm3-rg-r1a', 'chm3-rg-r1b', 'chm3-rg-r2a', 'chm3-rg-r2b'];
  var rgPaint = function (a, k) {
    var on = ['chm3-rg-ax'];
    if (k >= 1) on = on.concat(ids('chm3-rg-m', 3));
    if (k === 3) on.push('chm3-rg-nd');
    if (k >= 7) on.push('chm3-rg-sds');
    if (k >= 8) on.push('chm3-rg-lab');
    if (k >= 9) on.push('chm3-rg-terms', 'chm3-rg-moral');
    vis(a, rgAll, on);
    /* which rows are lit at step k */
    var lit = [];
    if (k >= 1) lit.push('chm3-rg-r0a', 'chm3-rg-r1a', 'chm3-rg-r2a');
    if (k >= 2) lit.push('chm3-rg-r0b');
    if (k >= 4) lit.push('chm3-rg-r0c');
    if (k >= 5) lit.push('chm3-rg-r1b');
    if (k >= 6) lit.push('chm3-rg-r2b');
    rgRows.forEach(function (id) { a[lit.indexOf(id) >= 0 ? 'rm' : 'add'](id, 'chm-off'); });
    tone(a, 'chm3-rg-m0', k === 3 ? 'red' : 'blue');
    tone(a, 'chm3-rg-new', k === 1 ? 'amber' : '');
    ids('chm3-rg-q', SDS_SECTIONS).forEach(function (id) { a[k >= 7 ? 'rm' : 'add'](id, 'chm-off'); });
    if (k === 2) a.flash('chm3-rg-r0b');
    if (k === 5) a.flash('chm3-rg-r1b');
    if (k === 6) a.flash('chm3-rg-r2b');
  };
  S.push({
    level: 'adv', id: 'chm-regulation', title: '化学品規制:REACH、化審法、GHS', pillar: '規制', file: 'regulation.md',
    tag: 'どの市場も販売前に<b>その物質が何か</b>を問い、<b>GHS</b> が作業者と顧客に取り扱い方を伝えます。',
    code: rgL.join('\n'),
    html: rgHtml,
    steps: C.steps([
      { line: rgAt('# 化学品規制:REACH、化審法、GHS', '化学品を売る前に、法律はこう問います:それは何か、安全か?', '# 例:添加剤 AX-12(架空)', '- 販売計画:EU 15 t、日本 40 t、米国 8 t/年'),
        say: '架空の添加剤 <b>AX-12</b> の発売準備ができました:EU で年 15 t、日本で 40 t、米国で 8 t。まず法律が問います:<b>それは何か、安全か?</b>', wait: 4400 },
      { line: rgAt('# 物質を知る', '- すべての物質を各国のインベントリと照合する', '- 新規物質は製造・輸入の前に届出または登録が必要'),
        say: '各国は既知の物質の<b>インベントリ</b>を持っています。AX-12 はどれにも載っていないので、どこでも<b>新規物質</b>です。', wait: 4200 },
      { line: rgAt('# EU:REACH', '- 1社あたり年 1 トン以上で ECHA に登録'),
        say: 'EU の <b>REACH</b> は、製造者や輸入者ごとに<b>年 1 トン</b>から ECHA への登録を求めます。15 t の AX-12 には登録書類が必要です。', wait: 4400 },
      { line: rgAt('- 「データなくして市場なし」:登録がなければ販売できない'),
        say: 'ルールは短く、<b>「データなくして市場なし」</b>。登録がなければ、EU でその物質を製造も販売もできません。' },
      { line: rgAt('- 高懸念物質(SVHC)は認可が必要な場合がある'),
        say: '<b>高懸念物質</b>(SVHC)は用途ごとに特別な認可が必要な場合があります。チームは AX-12 をリストと照合し、該当なしと確認します。', wait: 4000 },
      { line: rgAt('# 日本と米国', '- 日本:化学物質審査規制法(化審法)'),
        say: '日本では<b>化審法</b>(化学物質審査規制法)が、新規物質の製造・輸入の<b>前に</b>届出と審査を求めます。', wait: 4200 },
      { line: rgAt('- 米国:EPA が運用する TSCA。新規物質は製造前届出が必要'),
        say: '米国では EPA が <b>TSCA</b> を運用しています。新規物質は生産開始前に<b>製造前届出</b>が必要です。', wait: 4000 },
      { line: rgAt('# 危険有害性の伝達:GHS', '- 16 項目の安全データシート(SDS)'),
        say: '国連の <b>GHS</b> は危険有害性の伝え方を定めています。製品ごとに、危険有害性や応急措置から輸送まで 16 項目の<b>安全データシート</b>を作ります。', wait: 4200 },
      { line: rgAt('- ラベル:絵表示、注意喚起語、危険有害性情報'),
        say: '<b>ラベル</b>には絵表示、注意喚起語(<b>危険</b>または<b>警告</b>)、危険有害性情報を現地語で記載します。', wait: 4000 },
      { line: rgAt('- キーワード:インベントリ、登録、SVHC、SDS'),
        say: '規制対応は最初の販売の何か月も前に始まります。<b>インベントリ確認と SDS がなければ販売なし</b>、どの市場でも同じです。', wait: 3600 }
    ], rgPaint)
  });

  /* ======================= 8. Process Safety ======================= */
  var psL = [
    '# プロセス安全:HAZOP と防護層',
    'プロセス安全は火災・爆発・有毒物の漏えいを防ぐ',
    '',
    '# HAZOP:プロセスがおかしくなったら?',
    '- プラントをノードに分ける。例:反応器 R-101 の冷却',
    '- ガイドワード + パラメータ = ずれ:流量なし、温度増加',
    '- ずれごとに:原因、影響、安全対策',
    '',
    '# リスクを評価する',
    '- リスク = 発生頻度 × 重大度。5 × 5 マトリクスがよく使われる',
    '',
    '# 防護層(LOPA)',
    '- 冷却の故障は年 0.1 回起こる',
    '- DCS 警報 + 運転員:10 回に 1 回失敗 → 0.01',
    '- SIS トリップ(SIL 2):100 回に 1 回失敗 → 0.0001',
    '- 安全弁:100 回に 1 回失敗 → 年 0.000001',
    '- 目標:年 0.00001 未満 → 達成',
    '',
    '# 防護層を健全に保つ',
    '- トリップ試験、安全弁の点検、すべての変更をレビュー(MOC)',
    '- キーワード:HAZOP、ずれ、LOPA、SIL'
  ];
  var psAt = C.finder(psL, 'chm-process-safety');
  /* frequencies as powers of ten, to avoid float drift: start 10^-1, each layer divides */
  var START_E = -1, LAYERS = [['DCS 警報', 1], ['SIS トリップ', 2], ['安全弁', 2]], TARGET_E = -5;
  var FREQ_E = [START_E];
  LAYERS.forEach(function (l) { FREQ_E.push(FREQ_E[FREQ_E.length - 1] - l[1]); });
  var fmtE = function (e) { return '0.' + new Array(-e).join('0') + '1'; };
  if (FREQ_E.join() !== '-1,-2,-4,-6' || !(FREQ_E[3] < TARGET_E) || fmtE(-4) !== '0.0001') throw new Error('chm-process-safety: data drifted');
  var GW = ['なし', '増加', '減少', '逆', 'その他'];
  var RISK_BEFORE = [4, 5], RISK_AFTER = [1, 5]; /* [likelihood, severity] */
  var cellCls = function (l, s) { var r = l * s; return r >= 15 ? 'chm-bad' : r >= 8 ? 'chm-hot' : 'chm-ok'; };
  var matrix = '<div class="chm-tbl chm3-mx"><div class="chm-th"></div>' + [1, 2, 3, 4, 5].map(function (s) { return '<div class="chm-th">' + s + '</div>'; }).join('') +
    [5, 4, 3, 2, 1].map(function (l) {
      return '<div class="chm-th">' + l + '</div>' + [1, 2, 3, 4, 5].map(function (s) { return '<div class="' + cellCls(l, s) + '" id="chm3-ps-x' + l + s + '"></div>'; }).join('');
    }).join('') + '</div><div class="chm-cap">縦:発生頻度 · 横:重大度</div>';
  var LN = [['冷却故障', '起点'], ['DCS 警報', '運転員が対応'], ['SIS トリップ', 'SIL 2'], ['安全弁', '機械式'], ['漏えい', '結果']];
  var psHtml =
    card('chm3-ps-hz', 20, 16, 400, 'HAZOP ノード:R-101 冷却',
      '<div class="chm-chips" id="chm3-ps-gw">' + GW.map(function (g, j) { return '<span class="chip gray" id="chm3-ps-g' + j + '">' + g + '</span>'; }).join('') + '</div>' +
      '<div class="field" id="chm3-ps-f0"><i>ずれ</i><b>温度増加</b></div>' +
      '<div class="field" id="chm3-ps-f1"><i>原因</i><b>冷却ポンプ停止</b></div>' +
      '<div class="field" id="chm3-ps-f2"><i>影響</i><b>暴走反応、過圧</b></div>' +
      '<div class="field" id="chm3-ps-f3"><i>安全対策</i><b>警報 · SIS · 安全弁</b></div>', 'blue') +
    card('chm3-ps-rk', 440, 16, 340, 'リスクマトリクス', matrix, 'gray') +
    svg([0, 1, 2, 3].map(function (k) {
      var x = 20 + k * 152 + 140;
      return wire('chm3-ps-w' + k, 'M' + x + ' 296 L' + (x + 12) + ' 296', { cls: 'chm-w-red hidden', marker: 'url(#m-arrow)' });
    }).join('')) +
    LN.map(function (n, k) {
      return I('chm3-ps-n' + k, 20 + k * 152, 250, n[0] + '<small>' + n[1] + '</small><div class="chm3-fq" id="chm3-ps-v' + k + '"></div>',
        { w: 140, cls: 'card chm-node chm3-ln ' + (k === 0 ? 'red' : k === 4 ? 'gray' : 'green') + ' hidden' });
    }).join('') +
    I('chm3-ps-tg', 580, 358, '目標 0.00001 → 達成', { cls: 'chm-tag green hidden' }) +
    moral('chm3-ps-moral', 'ずれを見つけ、独立した防護層を重ねる');
  var psAll = ['chm3-ps-hz', 'chm3-ps-rk', 'chm3-ps-gw', 'chm3-ps-f0', 'chm3-ps-f1', 'chm3-ps-f2', 'chm3-ps-f3', 'chm3-ps-tg', 'chm3-ps-moral'].concat(ids('chm3-ps-n', 5), ids('chm3-ps-w', 4));
  var psPaint = function (a, k) {
    var on = ['chm3-ps-hz'];
    if (k >= 2) on.push('chm3-ps-gw', 'chm3-ps-f0');
    if (k >= 3) on.push('chm3-ps-f1', 'chm3-ps-f2', 'chm3-ps-f3');
    if (k >= 4) on.push('chm3-ps-rk');
    if (k >= 5) on.push('chm3-ps-n0');
    if (k >= 6) on.push('chm3-ps-n1', 'chm3-ps-w0');
    if (k >= 7) on.push('chm3-ps-n2', 'chm3-ps-w1');
    if (k >= 8) on.push('chm3-ps-n3', 'chm3-ps-w2', 'chm3-ps-n4', 'chm3-ps-w3', 'chm3-ps-tg');
    if (k >= 9) on.push('chm3-ps-moral');
    vis(a, psAll, on);
    GW.forEach(function (g, j) { tone(a, 'chm3-ps-g' + j, j === 1 && k >= 2 ? 'red' : 'gray'); });
    tone(a, 'chm3-ps-hz', k === 1 ? 'amber' : 'blue');
    /* frequency after each layer */
    var shown = k >= 8 ? 4 : k >= 7 ? 3 : k >= 6 ? 2 : k >= 5 ? 1 : 0;
    for (var j = 0; j < 4; j++) a.text('chm3-ps-v' + j, j < shown ? fmtE(FREQ_E[j]) + ' /年' : '');
    a.text('chm3-ps-v4', k >= 8 ? fmtE(FREQ_E[3]) + ' /年' : '');
    /* the marker in the risk matrix */
    var at = k >= 8 ? RISK_AFTER : RISK_BEFORE;
    [1, 2, 3, 4, 5].forEach(function (l) { [1, 2, 3, 4, 5].forEach(function (s) { a.text('chm3-ps-x' + l + s, l === at[0] && s === at[1] ? '●' : ''); }); });
    if (k === 4) a.flash('chm3-ps-x' + RISK_BEFORE[0] + RISK_BEFORE[1]);
    if (k === 8) a.flash('chm3-ps-tg');
  };
  S.push({
    level: 'adv', id: 'chm-process-safety', title: 'プロセス安全:HAZOP と防護層', pillar: 'リスク', file: 'process-safety.md',
    tag: '<b>HAZOP</b> で起こりうる不具合を見つけ、<b>防護層</b>で許容できるほど稀にします。',
    code: psL.join('\n'),
    html: psHtml,
    steps: C.steps([
      { line: psAt('# プロセス安全:HAZOP と防護層', 'プロセス安全は火災・爆発・有毒物の漏えいを防ぐ'),
        say: '<b>プロセス安全</b>は、火災・爆発・有毒物漏えいといった稀で大きな事象を扱います。日常の労働安全とは別の仕事です。', wait: 4000 },
      { line: psAt('# HAZOP:プロセスがおかしくなったら?', '- プラントをノードに分ける。例:反応器 R-101 の冷却'),
        say: '<b>HAZOP</b> スタディはプラントを<b>ノード</b>(例:反応器 R-101 の冷却)に分け、技術者と運転員のチームでそこで何が起こりうるかを問います。', wait: 4400 },
      { line: psAt('- ガイドワード + パラメータ = ずれ:流量なし、温度増加'),
        say: '<b>ガイドワード</b>とパラメータを組み合わせると<b>ずれ</b>になります:「なし」+ 流量、「増加」+ 温度。ここでは<b>温度増加</b>です。', wait: 4000 },
      { line: psAt('- ずれごとに:原因、影響、安全対策'),
        say: 'ずれごとに、チームは<b>原因</b>(冷却ポンプ停止)、<b>影響</b>(暴走反応)、既存の<b>安全対策</b>を書き出します。', wait: 4400 },
      { line: psAt('# リスクを評価する', '- リスク = 発生頻度 × 重大度。5 × 5 マトリクスがよく使われる'),
        say: '次にリスクを評価します:<b>発生頻度 × 重大度</b>。暴走反応は重大度 5 で、防護がなければ<b>赤</b>の領域です。', wait: 4000 },
      { line: psAt('# 防護層(LOPA)', '- 冷却の故障は年 0.1 回起こる'),
        say: '<b>LOPA</b>(防護層解析)で数値を付けます。冷却ポンプは<b>年 0.1 回</b>ほど故障します:10 年に 1 回です。', wait: 4000 },
      { line: psAt('- DCS 警報 + 運転員:10 回に 1 回失敗 → 0.01'),
        say: '第 1 層:<b>DCS 警報</b>と運転員。10 回に 1 回ほど失敗するので、すり抜けるのは年 <b>0.01</b> 回だけです。' },
      { line: psAt('- SIS トリップ(SIL 2):100 回に 1 回失敗 → 0.0001'),
        say: '第 2 層:独立した <b>SIS トリップ</b>。安全度水準 <b>SIL 2</b> で作られています。100 回に 1 回失敗:年 <b>0.0001</b> 回です。', wait: 4000 },
      { line: psAt('- 安全弁:100 回に 1 回失敗 → 年 0.000001', '- 目標:年 0.00001 未満 → 達成'),
        say: '第 3 層:機械式の<b>安全弁</b>。漏えいは約 100 万年に 1 回となり、目標の <b>0.00001</b> を下回ります。リスクは緑に移ります。', wait: 4400 },
      { line: psAt('# 防護層を健全に保つ', '- トリップ試験、安全弁の点検、すべての変更をレビュー(MOC)', '- キーワード:HAZOP、ずれ、LOPA、SIL'),
        say: 'この数値は防護層が機能してこそ成り立ちます:<b>トリップを試験し、安全弁を点検し</b>、すべての変更を <b>MOC</b>(変更管理)でレビューします。', wait: 4200 }
    ], psPaint)
  });

  /* ======================= 9. Digital and AI Use Cases ======================= */
  var aiL = [
    '# 化学における DX と AI のユースケース',
    '価値とデータの準備度でユースケースを選ぶ',
    '',
    '# よくある 5 つのユースケース',
    '- ソフトセンサー:プロセスデータから分析値を予測',
    '- 予知保全:ポンプや圧縮機の故障を早めに検知',
    '- 高度制御:最適点の近くで運転',
    '- マテリアルズ・インフォマティクス:モデルで次の実験を選ぶ',
    '- 生成 AI:SDS や規制文書の下書きを作り、専門家が確認',
    '',
    '# 価値を見積もる(架空のライン、原料 300 kt/年)',
    '- 収率 +0.5 ポイント = 同じ原料から製品 1.5 kt 増',
    '- 1.5 kt × ¥200/kg = 年 ¥3 億の売上増',
    '',
    '# 準備度を確認する',
    '- データ:数年分のヒストリアンと LIMS のデータを採取時刻で結合',
    '- 人:運転員が結果を信頼して使う',
    '- 安全:モデルは助言するだけ。判断は DCS と SIS',
    '',
    '# マテリアルズ・インフォマティクス(架空の研究所)',
    '- 200 回ではなく 40 回の実験で目標に到達',
    '- キーワード:ソフトセンサー、APC、マテリアルズ・インフォマティクス、MLOps'
  ];
  var aiAt = C.finder(aiL, 'chm-digital-ai');
  /* [name, x, y on stage (right = more ready, up = more value), tone, input, output] */
  var UC = [
    ['ソフトセンサー', 262, 116, 'green', '温度、トルク、原料', '毎分の粘度'],
    ['予知保全', 226, 176, 'blue', '振動、電流', '数週間前に故障を警告'],
    ['高度制御', 140, 76, 'purple', 'プラントのリアルタイムデータ', 'より良い設定値'],
    ['マテリアルズ・インフォマティクス', 44, 116, 'amber', '過去の実験', '次に試すレシピ'],
    ['生成 AI', 300, 220, 'gray', '仕様、試験データ', '確認用の SDS 下書き']
  ];
  var FEED_KT = 300, YIELD_PT = 0.5, PRICE = 200;
  var EXTRA_T = FEED_KT * 1000 * YIELD_PT / 100, SALES = EXTRA_T * 1000 * PRICE;
  var EXP_OLD = 200, EXP_NEW = 40;
  if (EXTRA_T !== 1500 || SALES !== 300000000 || EXP_OLD / EXP_NEW !== 5) throw new Error('chm-digital-ai: data drifted');
  var aiHtml =
    card('chm3-ai-mx', 20, 16, 440, '価値 × 準備度', '<div class="chm3-mxa"></div>', 'gray') +
    I('chm3-ai-q', 372, 56, 'ここから', { cls: 'chm-tag green hidden' }) +
    I('chm3-ai-ax', 300, 258, '準備度 →', { cls: 'label hidden' }) +
    I('chm3-ai-ay', 32, 44, '↑ 価値', { cls: 'label hidden' }) +
    UC.map(function (u, k) { return I('chm3-ai-u' + k, u[1], u[2], u[0], { cls: 'chip ' + u[3] + ' hidden' }); }).join('') +
    UC.map(function (u, k) {
      return card('chm3-ai-d' + k, 480, 16, 300, u[0],
        '<div class="field"><i>入力</i><b>' + u[4] + '</b></div><div class="field"><i>出力</i><b>' + u[5] + '</b></div>', u[3]);
    }).join('') +
    card('chm3-ai-mi', 480, 16, 300, 'マテリアルズ・インフォマティクス',
      bar('chm3-ai-e0', '試行錯誤', 'gray', 110) + bar('chm3-ai-e1', 'モデル活用', 'amber', 110) +
      '<div class="chm-cap">目標到達までの実験回数(架空の研究所)</div>', 'amber') +
    card('chm3-ai-val', 20, 290, 440, '価値の見積もり:原料 300 kt/年',
      '<div class="field"><i>収率 +0.5 ポイント</i><b>+' + num(EXTRA_T) + ' t 増産</b></div>' +
      '<div class="field"><i>× ¥200/kg</i><b>年 ¥3 億</b></div>', 'green') +
    card('chm3-ai-rd', 480, 150, 300, '準備度チェック',
      '<div class="field" id="chm3-ai-r0"><i>データ</i><b>ヒストリアン + LIMS</b></div>' +
      '<div class="field" id="chm3-ai-r1"><i>人</i><b>運転員が信頼</b></div>' +
      '<div class="field" id="chm3-ai-r2"><i>安全</i><b>モデルは助言のみ</b></div>', 'blue') +
    moral('chm3-ai-moral', '高価値でデータが揃ったものから。モデルは助言し、判断はプラント');
  var aiAll = ['chm3-ai-mx', 'chm3-ai-q', 'chm3-ai-ax', 'chm3-ai-ay', 'chm3-ai-mi', 'chm3-ai-val', 'chm3-ai-rd', 'chm3-ai-r0', 'chm3-ai-r1', 'chm3-ai-r2', 'chm3-ai-moral']
    .concat(ids('chm3-ai-u', 5), ids('chm3-ai-d', 5));
  var aiPaint = function (a, k) {
    var on = ['chm3-ai-mx', 'chm3-ai-ax', 'chm3-ai-ay'].concat(ids('chm3-ai-u', Math.min(5, k)));
    if (k >= 1 && k <= 5) on.push('chm3-ai-d' + (k - 1));
    if (k >= 6) on.push('chm3-ai-q', 'chm3-ai-val');
    if (k >= 7 && k !== 8) on.push('chm3-ai-rd', 'chm3-ai-r0', 'chm3-ai-r1', 'chm3-ai-r2');
    if (k === 8) on.push('chm3-ai-mi');
    if (k >= 9) on.push('chm3-ai-moral');
    vis(a, aiAll, on);
    setBar(a, 'chm3-ai-e0', k === 8 ? 100 : 0, String(EXP_OLD));
    setBar(a, 'chm3-ai-e1', k === 8 ? EXP_NEW / EXP_OLD * 100 : 0, String(EXP_NEW));
    UC.forEach(function (u, j) { a[k >= 6 && k !== 8 && j !== 0 && j !== 2 ? 'add' : 'rm']('chm3-ai-u' + j, 'chm-off'); });
    if (k >= 1 && k <= 5) a.flash('chm3-ai-u' + (k - 1));
  };
  S.push({
    level: 'adv', id: 'chm-digital-ai', title: '化学における DX と AI のユースケース', pillar: 'AI', file: 'digital-ai.md',
    tag: 'AI のユースケースを<b>価値</b>と<b>データの準備度</b>で順位付けし、モデルは<b>助言</b>役にとどめます。',
    code: aiL.join('\n'),
    html: aiHtml,
    steps: C.steps([
      { line: aiAt('# 化学における DX と AI のユースケース', '価値とデータの準備度でユースケースを選ぶ', '# よくある 5 つのユースケース'),
        say: '化学メーカーは毎週のように AI の話を聞きます。大事な問いは:<b>価値はいくらか</b>、そして<b>データはどこまで揃っているか</b>です。', wait: 3800 },
      { line: aiAt('- ソフトセンサー:プロセスデータから分析値を予測'),
        say: '<b>ソフトセンサー</b>は、ヒストリアンにすでにあるプロセスデータから、粘度などの分析値を毎分予測します。価値も準備度も高いです。', wait: 4400 },
      { line: aiAt('- 予知保全:ポンプや圧縮機の故障を早めに検知'),
        say: '<b>予知保全</b>は振動とモーター電流を監視し、ポンプや圧縮機の故障を数週間前に警告します。', wait: 4000 },
      { line: aiAt('- 高度制御:最適点の近くで運転'),
        say: '<b>高度制御</b>(APC)は設定値を動かして、装置を最適点の近くで運転させます。価値は大きいですが、熟練したエンジニアが必要です。', wait: 4200 },
      { line: aiAt('- マテリアルズ・インフォマティクス:モデルで次の実験を選ぶ'),
        say: '<b>マテリアルズ・インフォマティクス</b>は過去の実験のモデルを使って次に試すレシピを選びます。研究開発での価値は高いものの、データが散らばっていることが多いです。', wait: 4400 },
      { line: aiAt('- 生成 AI:SDS や規制文書の下書きを作り、専門家が確認'),
        say: '<b>生成 AI</b> は試験データから安全データシートや規制文書の下書きを作れます。それでも専門家が全行を確認する必要があります。', wait: 4000 },
      { line: aiAt('# 価値を見積もる(架空のライン、原料 300 kt/年)', '- 収率 +0.5 ポイント = 同じ原料から製品 1.5 kt 増', '- 1.5 kt × ¥200/kg = 年 ¥3 億の売上増'),
        say: '金額で見積もります。原料 300 kt のラインで収率が 0.5 ポイント上がれば<b>製品 1.5 kt 増</b>:¥200/kg で年約 <b>¥3 億</b>です。', wait: 4600 },
      { line: aiAt('# 準備度を確認する', '- データ:数年分のヒストリアンと LIMS のデータを採取時刻で結合', '- 人:運転員が結果を信頼して使う', '- 安全:モデルは助言するだけ。判断は DCS と SIS'),
        say: '次に準備度を確認します:採取時刻で結合した<b>データ</b>、結果を信頼する<b>人</b>、そして<b>安全</b>:モデルは助言し、判断は DCS と SIS です。', wait: 4600 },
      { line: aiAt('# マテリアルズ・インフォマティクス(架空の研究所)', '- 200 回ではなく 40 回の実験で目標に到達'),
        say: '研究開発での効果はスピードです。架空の研究所は <b>200 回ではなく 40 回の実験</b>で目標に到達しました。5 分の 1 です。', wait: 4000 },
      { line: aiAt('- キーワード:ソフトセンサー、APC、マテリアルズ・インフォマティクス、MLOps'),
        say: '<b>MLOps</b> でモデルを監視し、再学習させます。<b>価値が高くデータが揃ったもの</b>から始めましょう。モデルは助言し、判断はプラントです。', wait: 3800 }
    ], aiPaint)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'chm-regulation': {
      facts: [
        ['REACH', '化学品の登録・評価・認可・制限に関する EU 規則。登録書類は ECHA に提出'],
        ['化審法', '日本の化学物質審査規制法:新規物質は製造・輸入の前に届出と審査を受ける'],
        ['TSCA', '米国の有害物質規制法。EPA が運用し、新規物質は製造前届出が必要'],
        ['インベントリ', 'その国の市場にすでに流通している物質のリスト'],
        ['GHS', '危険有害性を分類し、ラベルと SDS で示すための国連の世界調和システム'],
        ['SDS', '特定から輸送、その他の情報まで 16 項目からなる安全データシート']
      ],
      pitfalls: [
        '販売開始が決まってから規制対応を始めること:登録や審査には数か月かかることがある。',
        '1 つの登録ですべての国をカバーできると思い込むこと:市場ごとにインベントリとルールがある。',
        'SDS を逐語訳し、現地の書式や分類ルールに従わないこと。'
      ],
      uses: [
        '製品と市場ごとの規制チェックリストを製品発売プロセスに組み込む。',
        'ERP の製品マスタを SDS の版と結び付け、注文ごとに正しいシートを出荷する。'
      ],
      interview: [
        { q: 'REACH の「データなくして市場なし」とはどういう意味ですか?', a: 'EU で 1 社あたり年 1 トン以上製造・輸入する物質は、その性質のデータとともに登録しなければならず、登録がなければ EU で販売できません。' },
        { q: 'グローバルな化学メーカーに規制管理システムが必要なのはなぜですか?', a: '製品ごとに多くのインベントリと照合し、国と言語ごとに SDS とラベルを用意する必要があり、そのデータを処方変更に合わせて最新に保たなければならないからです。' }
      ]
    },
    'chm-process-safety': {
      facts: [
        ['HAZOP', '各ノードにガイドワードを当てはめて、ずれを見つけるチームによる体系的なレビュー'],
        ['ずれ', 'ガイドワード + パラメータ。例:「流量なし」「温度増加」'],
        ['LOPA', '防護層解析:事象の発生頻度に各防護層の失敗確率を掛け合わせる'],
        ['SIL', '安全機能の安全度水準。SIL 2 は作動要求時に 100 回に 1 回から 1,000 回に 1 回の割合で失敗する'],
        ['MOC', '変更管理:プロセス・設備・材料の変更を実施前にレビューすること']
      ],
      pitfalls: [
        'センサーや電源を共有する 2 つの防護層を独立として数えること。',
        '「このバッチだけ」とトリップをバイパスし、戻し忘れること。',
        'HAZOP を一度だけ行い、プラントや化学反応を変えた後に見直さないこと。'
      ],
      uses: [
        '新しい SIS 機能が必要か、どの SIL を満たすべきかを決める。',
        'HAZOP の対策を、担当者と期限付きで追跡システムに登録する。'
      ],
      interview: [
        { q: 'ある事象が年 0.1 回起こります。独立した 2 つの防護層がそれぞれ 100 回に 1 回失敗します。結果はいくつですか?', a: '0.1 × 0.01 × 0.01 = 年 0.00001、約 10 万年に 1 回です。' },
        { q: '防護層はなぜ独立していなければならないのですか?', a: '共有センサーなど 1 つの故障で 2 つの層が無効になるなら、実際のリスクは掛け算の数値よりはるかに高くなるからです。' }
      ]
    },
    'chm-digital-ai': {
      facts: [
        ['ソフトセンサー', '測りにくい値をプロセスデータからリアルタイムに推定するモデル'],
        ['予知保全', '状態データを使い、故障する前に設備を修理すること'],
        ['APC', '高度プロセス制御:設定値を最適点へ動かす多変数制御'],
        ['マテリアルズ・インフォマティクス', '材料の設計や実験の選択に使うデータサイエンスとモデル'],
        ['MLOps', 'モデルを安全に導入・監視・再学習させるための実践']
      ],
      pitfalls: [
        'プラントがすでに知っている高コストの問題ではなく、アルゴリズムから始めること。',
        '分析データを採取時刻ではなく試験時刻で結合して学習させること。',
        'MOC と安全なフォールバックなしに、モデルに制御システムへ直接書き込ませること。'
      ],
      uses: [
        '顧客プラントのユースケースを価値と準備度で順位付けしたポートフォリオを作る。',
        '生成 AI で規制文書の下書きを作り、専門家のレビューと変更記録を残す。'
      ],
      interview: [
        { q: '樹脂プラントで最初に取り組む AI ユースケースは何ですか?その理由は?', a: '多くの場合、主要な品質値のソフトセンサーです。データはすでにヒストリアンと LIMS にあり、手直しバッチの減少という価値がはっきりしていて、助言として運用できます。' },
        { q: 'プラントで AI モデルを安全に保つにはどうしますか?', a: '助言にとどめるか DCS が定めた範囲内で動かし、SIS は独立のまま、MOC を通し、精度を監視して分析へのフォールバックを用意します。' }
      ]
    }
  });
})();
