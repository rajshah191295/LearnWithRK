/* Chemicals & Materials track — Intermediate (level 'mid'): recipes and ISA-88, the plant IT stack
 * (DCS, SIS, historian, LIMS, MES, ERP: the sample architecture diagram), and plant KPIs.
 * Uses window.CHM from core.js. Every step calls one paint(a, k) that sets the full end state of step k.
 * Classes and ids start with chm2- (CSS: intermediate.css). People, companies and figures are fictional. */
(function () {
  'use strict';
  var C = window.CHM, I = C.I, svg = C.svg, wire = C.wire;
  var card = C.card, moral = C.moral, bar = C.bar, setBar = C.setBar, vis = C.vis, ids = C.ids, tone = C.tone, num = C.num;
  var S = [];

  /* ======================= 4. Recipes and ISA-88 ======================= */
  var raL = [
    '# レシピと ISA-88',
    'ISA-88(IEC 61512)はバッチ制御の共通モデル',
    '',
    '# 4 つのレシピ階層',
    '- 一般レシピ:化学のみ、設備なし(研究開発から)',
    '- サイトレシピ:その拠点の原料とルールに合わせる',
    '- マスターレシピ:1 つのプロセスセルとその設備向けに作る',
    '- コントロールレシピ:バッチごとに 1 部、バッチ ID 付き',
    '',
    '# 手順を分解する',
    '- プロシージャ → ユニットプロシージャ → オペレーション → フェーズ',
    '- 樹脂 R-7 を作る → 反応器 R-101 で → 反応 → 85 °C に昇温',
    '',
    '# 仕事をするのは設備',
    '- フェーズは DCS の再利用できる機能:仕込み、昇温、撹拌',
    '- レシピはパラメータを渡すだけ:1,200 kg、85 °C、5 h',
    '- 新製品 = 新しいレシピパラメータ。新しい制御コードではない',
    '',
    '# バッチ記録',
    '- 各フェーズが設定値、実績値、時刻を記録',
    '- キーワード:レシピ、ユニット、フェーズ、電子バッチ記録'
  ];
  var raAt = C.finder(raL, 'chm-isa88-recipes');
  var LEVELS = [['一般レシピ', '化学のみ · 研究開発', 'gray'], ['サイトレシピ', '現地の原料とルール', 'blue'],
    ['マスターレシピ', '1 つのプロセスセル', 'purple'], ['コントロールレシピ', 'バッチ B-24117', 'green']];
  var PROC = [['プロシージャ', '樹脂 R-7 を作る'], ['ユニットプロシージャ', '反応器 R-101 で'], ['オペレーション', '反応'], ['フェーズ', '85 °C に昇温']];
  var PHASES = ['仕込み', '昇温', '撹拌', '冷却', '抜き出し'];
  /* [phase, parameter label, R-7 value, R-9 value, actual for batch B-24117 (R-7)] */
  var PARAMS = [['仕込み', '量', '1,200 kg', '900 kg', '1,198 kg'], ['昇温', '目標', '85 °C', '70 °C', '85.4 °C'], ['反応', '時間', '5 h', '3 h', '5.2 h']];
  if (LEVELS.length !== 4 || PROC.length !== 4 || PARAMS.length !== 3) throw new Error('chm-isa88-recipes: data drifted');
  var raHtml =
    LEVELS.map(function (l, k) {
      return I('chm2-ra-l' + k, 20, 16 + k * 72, '<b>' + l[0] + '</b><small>' + l[1] + '</small>', { w: 260, cls: 'card chm-c chm2-lv ' + l[2] + ' hidden' });
    }).join('') +
    card('chm2-ra-pr', 300, 16, 480, '手順モデル',
      PROC.map(function (p, k) {
        return '<div class="chm2-pr" id="chm2-ra-p' + k + '" style="margin-left:' + (k * 22) + 'px"><i>' + p[0] + '</i><b id="chm2-ra-pv' + k + '">' + p[1] + '</b></div>';
      }).join(''), 'blue') +
    card('chm2-ra-ph', 300, 214, 480, 'DCS のフェーズ(反応器 R-101)',
      '<div class="chm-chips">' + PHASES.map(function (p, k) { return '<span class="chip gray" id="chm2-ra-c' + k + '">' + p + '</span>'; }).join('') + '</div>' +
      '<div id="chm2-ra-pa">' + PARAMS.map(function (p, k) {
        return '<div class="field"><i>' + p[0] + ' · ' + p[1] + '</i><b id="chm2-ra-v' + k + '"></b></div>';
      }).join('') + '</div>', 'amber') +
    I('chm2-ra-r9', 640, 222, '樹脂 R-9', { cls: 'chm-tag purple hidden' }) +
    card('chm2-ra-rec', 20, 16, 260, 'バッチ記録 B-24117',
      '<div class="chm-tbl chm2-rec"><div class="chm-th">フェーズ</div><div class="chm-th">設定</div><div class="chm-th">実績</div>' +
      PARAMS.map(function (p) { return '<div class="chm-rh">' + p[0] + '</div><div>' + p[2] + '</div><div class="chm-ok">' + p[4] + '</div>'; }).join('') +
      '</div><div class="chm-cap">電子署名し、監査や苦情対応のため保管</div>', 'green') +
    moral('chm2-ra-moral', 'レシピは何を作るかを、設備のフェーズはどう作るかを知っている');
  var raAll = ids('chm2-ra-l', 4).concat(['chm2-ra-pr', 'chm2-ra-pa', 'chm2-ra-ph', 'chm2-ra-r9', 'chm2-ra-rec', 'chm2-ra-moral'], ids('chm2-ra-p', 4));
  var raPaint = function (a, k) {
    var on = k < 9 ? ids('chm2-ra-l', Math.min(4, k + 1)) : ['chm2-ra-rec', 'chm2-ra-moral'];
    if (k >= 4) on = on.concat(['chm2-ra-pr'], ids('chm2-ra-p', 4));
    if (k >= 6) on.push('chm2-ra-ph');
    if (k >= 7) on.push('chm2-ra-pa');
    if (k === 8) on.push('chm2-ra-r9');
    vis(a, raAll, on);
    PROC.forEach(function (p, j) { a[k >= 5 ? 'rm' : 'add']('chm2-ra-pv' + j, 'chm-off'); });
    PHASES.forEach(function (p, j) { tone(a, 'chm2-ra-c' + j, k >= 7 && j <= 1 ? 'amber' : 'gray'); });
    PARAMS.forEach(function (p, j) { a.text('chm2-ra-v' + j, k === 8 ? p[3] : p[2]); });
    if (k <= 3) a.flash('chm2-ra-l' + k);
    if (k === 8) a.flash('chm2-ra-pa');
  };
  S.push({
    level: 'mid', id: 'chm-isa88-recipes', title: 'レシピと ISA-88', pillar: 'プロセス', file: 'isa88-recipes.md',
    tag: 'ISA-88 はバッチ制御を、何を作るかを示す<b>レシピ</b>と、どう作るかを知る<b>設備のフェーズ</b>に分けます。',
    code: raL.join('\n'),
    html: raHtml,
    steps: C.steps([
      { line: raAt('# レシピと ISA-88', 'ISA-88(IEC 61512)はバッチ制御の共通モデル', '# 4 つのレシピ階層', '- 一般レシピ:化学のみ、設備なし(研究開発から)'),
        say: '<b>ISA-88</b> はバッチ制御の共通モデルです。出発点は<b>一般レシピ</b>:研究開発からの化学の情報で、設備は含みません。', wait: 4000 },
      { line: raAt('- サイトレシピ:その拠点の原料とルールに合わせる'),
        say: '<b>サイトレシピ</b>はそれを 1 つの拠点に合わせます:買える原料、現地のルールや言語です。' },
      { line: raAt('- マスターレシピ:1 つのプロセスセルとその設備向けに作る'),
        say: '<b>マスターレシピ</b>は 1 つのプロセスセル向けに書かれます:この反応器、このポンプ、このサイズです。' },
      { line: raAt('- コントロールレシピ:バッチごとに 1 部、バッチ ID 付き'),
        say: '各バッチには専用の<b>コントロールレシピ</b>が作られます。マスターのコピーで、<b>B-24117</b> のようなバッチ ID が付きます。' },
      { line: raAt('# 手順を分解する', '- プロシージャ → ユニットプロシージャ → オペレーション → フェーズ'),
        say: '中身の手順は 4 階層に分解されます:<b>プロシージャ → ユニットプロシージャ → オペレーション → フェーズ</b>。' },
      { line: raAt('- 樹脂 R-7 を作る → 反応器 R-101 で → 反応 → 85 °C に昇温'),
        say: '例:樹脂 R-7 を作る、反応器 R-101 で、反応オペレーション、そのフェーズ <b>85 °C に昇温</b>。' },
      { line: raAt('# 仕事をするのは設備', '- フェーズは DCS の再利用できる機能:仕込み、昇温、撹拌'),
        say: '<b>フェーズ</b>は制御システムの再利用できる機能です:仕込み、昇温、撹拌。設備ごとに一度作ってテストします。', wait: 4000 },
      { line: raAt('- レシピはパラメータを渡すだけ:1,200 kg、85 °C、5 h'),
        say: 'レシピはフェーズに<b>パラメータ</b>を渡すだけです:1,200 kg、85 °C、5 時間。' },
      { line: raAt('- 新製品 = 新しいレシピパラメータ。新しい制御コードではない'),
        say: '樹脂 R-9 は同じフェーズを別の値で使います。<b>新製品は新しいレシピ</b>であって、新しい制御コードではありません。', wait: 4000 },
      { line: raAt('# バッチ記録', '- 各フェーズが設定値、実績値、時刻を記録', '- キーワード:レシピ、ユニット、フェーズ、電子バッチ記録'),
        say: '各フェーズは設定値と実績値を<b>電子バッチ記録</b>に残します。レシピは何を作るかを、フェーズはどう作るかを知っています。', wait: 4200 }
    ], raPaint)
  });

  /* ======================= 5. DCS, Historian and Lab Systems ======================= */
  var dsL = [
    '# DCS、ヒストリアン、ラボシステム',
    '化学プラントのアーキテクチャ例',
    '',
    '# 制御層(OT)',
    '- フィールド:発信器とバルブ。例:TT-101 反応器温度',
    '- DCS:コントローラが各ループを毎秒実行。運転員は HMI を使う',
    '- SIS:限界値でプラントをトリップさせる独立した安全システム',
    '',
    '# データ層',
    '- ヒストリアン:すべてのタグを時系列で何年も保存',
    '- 600 タグ × 毎秒 1 値 = 1 日 5,180 万値',
    '- 圧縮でトレンドを変える点だけを残す',
    '',
    '# ラボと業務の層',
    '- LIMS:サンプル、試験、規格、分析証明書',
    '- MES / バッチシステム:指図、レシピ、バッチ記録',
    '- ERP:受注、在庫、原価',
    '',
    '# OT と IT の間',
    '- DMZ にオフィス利用者向けのヒストリアンのコピーを置く',
    '- オフィスのネットワークから DCS への直接の経路はない',
    '- キーワード:タグ、ループ、インターロック、DMZ'
  ];
  var dsAt = C.finder(dsL, 'chm-dcs-historian');
  var TAGS = 600, PER_DAY = 86400, VALUES = TAGS * PER_DAY, KEPT = 2400;
  var SAVED = Math.round((1 - KEPT / PER_DAY) * 100);
  if (VALUES !== 51840000 || SAVED !== 97) throw new Error('chm-dcs-historian: data drifted');
  var node = function (id, x, y, name, sub, t) {
    return I(id, x, y, name + '<small>' + sub + '</small>', { w: 150, cls: 'card chm2-nd ' + t + ' hidden' });
  };
  var dsHtml =
    I('chm2-ds-dmz', 10, 92, '<span class="region-l">DMZ</span>', { w: 510, h: 66, cls: 'region hidden' }) +
    svg(
      wire('chm2-ds-w0', 'M95 270 L250 232', { cls: 'chm-w-blue hidden', marker: 'url(#m-arrow)' }) +
      wire('chm2-ds-w1', 'M280 232 L280 268', { cls: 'chm-w-blue hidden', marker: 'url(#m-arrow)' }) +
      wire('chm2-ds-w2', 'M435 268 L435 234', { cls: 'chm-w-red hidden', marker: 'url(#m-arrow)' }) +
      wire('chm2-ds-w3', 'M190 202 L172 202', { cls: 'chm-w-green hidden', marker: 'url(#m-arrow)' }) +
      wire('chm2-ds-w4', 'M95 172 L95 125 L188 125', { cls: 'chm-w-green hidden', marker: 'url(#m-arrow)' }) +
      wire('chm2-ds-w5', 'M265 100 L265 72', { cls: 'chm-w-green hidden', marker: 'url(#m-arrow)' }) +
      wire('chm2-ds-w6', 'M190 42 L172 42', { cls: 'chm-w-purple hidden', marker: 'url(#m-arrow)' })) +
    node('chm2-ds-erp', 20, 14, 'ERP', '受注、在庫、原価', 'purple') +
    node('chm2-ds-mes', 190, 14, 'MES / バッチ', 'レシピ、記録', 'purple') +
    node('chm2-ds-lims', 360, 14, 'LIMS', 'サンプル、規格', 'purple') +
    node('chm2-ds-cp', 190, 100, 'ヒストリアンのコピー', '読み取り専用', 'green') +
    node('chm2-ds-his', 20, 174, 'ヒストリアン', '時系列', 'green') +
    node('chm2-ds-dcs', 190, 174, 'DCS + HMI', '制御ループ', 'blue') +
    node('chm2-ds-sis', 360, 174, 'SIS', '安全トリップ', 'red') +
    node('chm2-ds-tt', 20, 270, 'TT-101', '温度', 'gray') +
    node('chm2-ds-tv', 190, 270, 'TV-101', '冷却バルブ', 'gray') +
    node('chm2-ds-tz', 360, 270, 'TT-102', 'SIS センサー', 'gray') +
    card('chm2-ds-d0', 540, 14, 240, 'ループ TIC-101',
      '<div class="field"><i>設定値</i><b>85.0 °C</b></div><div class="field"><i>測定値</i><b>85.3 °C</b></div>' +
      '<div class="field"><i>バルブ</i><b>開度 42%</b></div><div class="field"><i>実行周期</i><b>1 s</b></div>', 'blue') +
    card('chm2-ds-d1', 540, 14, 240, 'SIS:独立でシンプル',
      '<div class="field"><i>専用センサー</i><b>TT-102</b></div><div class="field"><i>トリップ</i><b>105 °C</b></div>' +
      '<div class="chm-txt">DCS が故障していても、原料を止めて冷却を全開にします。</div>', 'red') +
    card('chm2-ds-d2', 540, 14, 240, 'ヒストリアンの負荷',
      '<div class="field"><i>タグ数</i><b>' + num(TAGS) + '</b></div><div class="field"><i>1 タグ 1 日の値</i><b>' + num(PER_DAY) + '</b></div>' +
      '<div class="field"><i>1 日の値</i><b>5,180 万</b></div>', 'green') +
    card('chm2-ds-d3', 540, 14, 240, '安定したタグ 1 つ、1 日分',
      bar('chm2-ds-b0', '生データ', 'gray', 54) + bar('chm2-ds-b1', '保存', 'green', 54) +
      '<div class="chm-txt" style="margin-top:8px"><b>' + SAVED + '%</b> 少ない値で同じトレンド。</div>', 'green') +
    card('chm2-ds-d4', 540, 14, 240, 'LIMS サンプル S-5531',
      '<div class="field"><i>採取</i><b>08:00</b></div><div class="field"><i>粘度</i><b>320 mPa·s</b></div>' +
      '<div class="field"><i>規格</i><b>280–340</b></div><div class="field"><i>判定</i><b>合格 → CoA</b></div>', 'purple') +
    card('chm2-ds-d5', 540, 14, 240, '受注からバッチへ',
      '<div class="chm2-flow"><span class="chip purple">ERP の受注</span><span class="chip purple">MES のバッチ</span>' +
      '<span class="chip blue">DCS のレシピ</span><span class="chip green">記録を返す</span></div>', 'purple') +
    card('chm2-ds-d6', 540, 14, 240, 'セキュリティのルール',
      '<div class="chm-txt">オフィス利用者は DMZ の<b>コピー</b>を読みます。オフィスのネットワークから DCS へ直接書き込めるものは何もありません。</div>', 'amber') +
    card('chm2-ds-terms', 20, 336, 500, '', '<div class="chm-chips"><span class="chip purple">タグ</span><span class="chip purple">ループ</span>' +
      '<span class="chip purple">インターロック</span><span class="chip purple">DMZ</span></div>', 'purple') +
    moral('chm2-ds-moral', '制御は DCS、安全は SIS、記憶はヒストリアン');
  var dsDet = ids('chm2-ds-d', 7);
  var dsAll = ['chm2-ds-dmz', 'chm2-ds-erp', 'chm2-ds-mes', 'chm2-ds-lims', 'chm2-ds-cp', 'chm2-ds-his', 'chm2-ds-dcs', 'chm2-ds-sis',
    'chm2-ds-tt', 'chm2-ds-tv', 'chm2-ds-tz', 'chm2-ds-terms', 'chm2-ds-moral'].concat(dsDet, ids('chm2-ds-w', 7));
  /* detail card shown at each step (-1 = none) */
  var DET = [-1, 0, 1, 2, 3, 4, 5, 6, 6, 6];
  var dsPaint = function (a, k) {
    var on = ['chm2-ds-tt', 'chm2-ds-tv'];
    if (k >= 1) on.push('chm2-ds-dcs', 'chm2-ds-w0', 'chm2-ds-w1');
    if (k >= 2) on.push('chm2-ds-sis', 'chm2-ds-tz', 'chm2-ds-w2');
    if (k >= 3) on.push('chm2-ds-his', 'chm2-ds-w3');
    if (k >= 5) on.push('chm2-ds-lims');
    if (k >= 6) on.push('chm2-ds-mes', 'chm2-ds-erp', 'chm2-ds-w6');
    if (k >= 7) on.push('chm2-ds-dmz', 'chm2-ds-cp', 'chm2-ds-w4', 'chm2-ds-w5');
    if (k >= 8) on.push('chm2-ds-terms');
    if (k >= 9) on.push('chm2-ds-moral');
    if (DET[k] >= 0) on.push('chm2-ds-d' + DET[k]);
    vis(a, dsAll, on);
    setBar(a, 'chm2-ds-b0', 100, num(PER_DAY));
    setBar(a, 'chm2-ds-b1', k >= 4 ? KEPT / PER_DAY * 100 : 0, num(KEPT));
    if (k === 1 && !a.instant) { a.send('chm2-ds-tt', 'chm2-ds-dcs', '85.3'); a.later(800, function () { a.send('chm2-ds-dcs', 'chm2-ds-tv', '42%'); }); }
    if (k === 3 && !a.instant) a.send('chm2-ds-dcs', 'chm2-ds-his', 'tags');
    if (k === 7) a.flash('chm2-ds-cp');
  };
  S.push({
    level: 'mid', id: 'chm-dcs-historian', title: 'DCS、ヒストリアン、ラボシステム', pillar: 'システム', file: 'plant-it-stack.md',
    tag: 'プラントのアーキテクチャ例:<b>DCS</b> が制御し、<b>SIS</b> が守り、<b>ヒストリアン</b>が記憶し、<b>LIMS</b> が分析結果を持ちます。',
    code: dsL.join('\n'),
    html: dsHtml,
    steps: C.steps([
      { line: dsAt('# DCS、ヒストリアン、ラボシステム', '化学プラントのアーキテクチャ例', '# 制御層(OT)', '- フィールド:発信器とバルブ。例:TT-101 反応器温度'),
        say: 'プラントのアーキテクチャ例を下から組み立てましょう。<b>フィールド</b>では TT-101 のような発信器が測り、TV-101 のようなバルブが動きます。', wait: 4000 },
      { line: dsAt('- DCS:コントローラが各ループを毎秒実行。運転員は HMI を使う'),
        say: '<b>DCS</b>(分散制御システム)は 85.3 °C を読み、設定値と比べて冷却バルブを動かします。これを毎秒行います。運転員は <b>HMI</b> 画面で監視します。', wait: 4400 },
      { line: dsAt('- SIS:限界値でプラントをトリップさせる独立した安全システム'),
        say: '<b>SIS</b>(安全計装システム)は専用センサーを持つ独立したシステムです。105 °C で、DCS が故障していても反応器をトリップさせます。', wait: 4200 },
      { line: dsAt('# データ層', '- ヒストリアン:すべてのタグを時系列で何年も保存', '- 600 タグ × 毎秒 1 値 = 1 日 5,180 万値'),
        say: '<b>ヒストリアン</b>はすべてのタグを時系列で保存します。600 タグ、毎秒 1 値で<b>1 日 5,180 万値</b>、それを何年も保管します。', wait: 4200 },
      { line: dsAt('- 圧縮でトレンドを変える点だけを残す'),
        say: '安定した温度はほとんど変わらないので、ヒストリアンは<b>圧縮</b>します:2,400 点で 86,400 点と同じトレンドを再現でき、97% 少なくなります。', wait: 4200 },
      { line: dsAt('# ラボと業務の層', '- LIMS:サンプル、試験、規格、分析証明書'),
        say: '品質は <b>LIMS</b>(ラボ情報管理システム)にあります:サンプル S-5531 は 320 mPa·s で規格内なので、バッチに分析証明書が出ます。', wait: 4400 },
      { line: dsAt('- MES / バッチシステム:指図、レシピ、バッチ記録', '- ERP:受注、在庫、原価'),
        say: '<b>ERP</b> は受注と在庫を持ち、<b>MES やバッチシステム</b>は受注をバッチに変え、レシピを下ろし、記録を受け取ります。', wait: 4400 },
      { line: dsAt('# OT と IT の間', '- DMZ にオフィス利用者向けのヒストリアンのコピーを置く', '- オフィスのネットワークから DCS への直接の経路はない'),
        say: 'プラント(OT)とオフィス(IT)の間には <b>DMZ</b> があります。オフィス利用者はヒストリアンのコピーを読み、オフィスから DCS へ直接書き込めるものはありません。', wait: 4400 },
      { line: dsAt('- キーワード:タグ、ループ、インターロック、DMZ'),
        say: '<b>タグ</b>は 1 つの測定値や設定値、<b>ループ</b>はセンサー・コントローラ・バルブの組、<b>インターロック</b>は危険な操作を自動で止める仕組みです。', wait: 4000 },
      { say: '<b>制御は DCS、安全は SIS、記憶はヒストリアン。</b>プラントの AI プロジェクトは、どの箱にデータがあるかを知ることから始まります。', wait: 3600 }
    ], dsPaint)
  });

  /* ======================= 6. Plant KPIs ======================= */
  var kpL = [
    '# プラントの KPI:収率、稼働率、エネルギー',
    '架空の朝凪化学、反応ライン 2 の 1 週間',
    '',
    '# 転化率、選択率、収率(原料 100 kg あたり)',
    '- 転化率:原料 90 kg が反応 = 90%',
    '- 選択率:90 kg のうち 72 kg が製品に = 80%',
    '- 収率 = 転化率 × 選択率 = 72%',
    '',
    '# バッチ',
    '- 16 バッチ開始、14 が初回で規格合格、2 が手直し',
    '- 初回合格率 = 14 ÷ 16 = 87.5%',
    '',
    '# 稼働率とエネルギー',
    '- 稼働率 = 運転 151 h ÷ 168 h = 89.9%',
    '- エネルギー原単位 = 96 GJ ÷ 良品 30 t = 3.2 GJ/t',
    '',
    '# 数値の読み方',
    '- 収率と初回合格率は原料を、停止は能力を失う',
    '- プラント平均ではなく、同じ製品を時系列で比べる',
    '- キーワード:転化率、選択率、収率、稼働率'
  ];
  var kpAt = C.finder(kpL, 'chm-plant-kpis');
  var FEED = 100, REACTED = 90, PRODUCT = 72, BATCHES = 16, FTR_OK = 14, RUN_H = 151, WEEK_H = 168, GJ = 96, GOOD_T = 30;
  var CONV = REACTED / FEED, SEL = PRODUCT / REACTED, YIELD = PRODUCT / FEED, FTR = FTR_OK / BATCHES;
  var OSF = Math.round(RUN_H / WEEK_H * 1000) / 10, EI = GJ / GOOD_T;
  if (CONV !== 0.9 || SEL !== 0.8 || YIELD !== 0.72 || Math.abs(CONV * SEL - YIELD) > 1e-9 || FTR !== 0.875 || OSF !== 89.9 || EI !== 3.2)
    throw new Error('chm-plant-kpis: data drifted');
  var kpHtml =
    card('chm2-kp-y', 20, 14, 440, '原料 100 kg あたり',
      bar('chm2-kp-b0', '原料', 'gray', 70) + bar('chm2-kp-b1', '反応', 'blue', 70) + bar('chm2-kp-b2', '製品', 'green', 70) +
      '<div class="field" id="chm2-kp-f0"><i>転化率</i><b>90 ÷ 100 = 90%</b></div>' +
      '<div class="field" id="chm2-kp-f1"><i>選択率</i><b>72 ÷ 90 = 80%</b></div>' +
      '<div class="field" id="chm2-kp-f2"><i>収率</i><b>90% × 80% = 72%</b></div>' +
      '<div class="chm-chips" id="chm2-kp-ch" style="margin-top:6px"><span class="chip gray">未反応 10 kg → リサイクル</span><span class="chip amber">副産物 18 kg</span></div>', 'blue') +
    card('chm2-kp-bt', 480, 14, 300, '今週のバッチ',
      '<div class="chm2-sqs">' + ids('chm2-kp-q', BATCHES).map(function (id, j) { return '<i id="' + id + '"' + (j >= FTR_OK ? ' class="chm2-rw"' : '') + '></i>'; }).join('') + '</div>' +
      '<div class="field"><i>初回合格率</i><b>14 ÷ 16 = 87.5%</b></div>', 'green') +
    card('chm2-kp-os', 480, 140, 145, '稼働率', '<div class="chm-big">' + OSF + '%</div><div class="chm-cap">151 h ÷ 168 h</div>', 'blue') +
    card('chm2-kp-en', 635, 140, 145, 'エネルギー', '<div class="chm-big">' + EI + '</div><div class="chm-cap">トンあたり GJ</div>', 'amber') +
    card('chm2-kp-rd', 20, 272, 760, '数値の読み方', '<div class="chm2-g3">' +
      '<div class="field chm2-cell" id="chm2-kp-r0"><i>収率や初回合格率が低い</i><b>原料を失う</b></div>' +
      '<div class="field chm2-cell" id="chm2-kp-r1"><i>稼働率が低い</i><b>能力を失う</b></div>' +
      '<div class="field chm2-cell" id="chm2-kp-r2"><i>比べ方</i><b>同じ製品を週ごとに</b></div></div>', 'purple') +
    moral('chm2-kp-moral', '収率、初回合格率、稼働率、エネルギー:4 つの数字がプラントを動かす');
  var kpAll = ['chm2-kp-y', 'chm2-kp-f0', 'chm2-kp-f1', 'chm2-kp-f2', 'chm2-kp-ch', 'chm2-kp-bt', 'chm2-kp-os', 'chm2-kp-en', 'chm2-kp-rd', 'chm2-kp-r0', 'chm2-kp-r1', 'chm2-kp-r2', 'chm2-kp-moral'];
  var kpPaint = function (a, k) {
    var on = ['chm2-kp-y'];
    if (k >= 1) on.push('chm2-kp-f0');
    if (k >= 2) on.push('chm2-kp-f1');
    if (k >= 3) on.push('chm2-kp-f2', 'chm2-kp-ch');
    if (k >= 4) on.push('chm2-kp-bt');
    if (k >= 5) on.push('chm2-kp-os');
    if (k >= 6) on.push('chm2-kp-en');
    if (k >= 7) on.push('chm2-kp-rd', 'chm2-kp-r0', 'chm2-kp-r1');
    if (k >= 8) on.push('chm2-kp-r2');
    if (k >= 9) on.push('chm2-kp-moral');
    vis(a, kpAll, on);
    setBar(a, 'chm2-kp-b0', 100, FEED + ' kg');
    setBar(a, 'chm2-kp-b1', k >= 1 ? REACTED : 0, REACTED + ' kg');
    setBar(a, 'chm2-kp-b2', k >= 3 ? PRODUCT : 0, PRODUCT + ' kg');
    ids('chm2-kp-q', BATCHES).forEach(function (id, j) { a[k >= 4 ? 'rm' : 'add'](id, 'chm-off'); });
    if (k === 3) a.flash('chm2-kp-f2');
  };
  S.push({
    level: 'mid', id: 'chm-plant-kpis', title: 'プラントの KPI:収率、稼働率、エネルギー', pillar: 'KPIs', file: 'plant-kpis.md',
    tag: '化学プラントを動かすのは 4 つの数字です:<b>収率</b>、<b>初回合格率</b>、<b>稼働率</b>、<b>エネルギー原単位</b>。',
    code: kpL.join('\n'),
    html: kpHtml,
    steps: C.steps([
      { line: kpAt('# プラントの KPI:収率、稼働率、エネルギー', '架空の朝凪化学、反応ライン 2 の 1 週間', '# 転化率、選択率、収率(原料 100 kg あたり)'),
        say: '架空の朝凪化学、反応ライン 2 の 1 週間。まず<b>原料 100 kg</b> がどうなるかを見ます。', wait: 3400 },
      { line: kpAt('- 転化率:原料 90 kg が反応 = 90%'),
        say: '<b>転化率</b>:原料のうちどれだけが反応したか。100 kg 中 90 kg なので 90% です。' },
      { line: kpAt('- 選択率:90 kg のうち 72 kg が製品に = 80%'),
        say: '<b>選択率</b>:反応した分のうちどれだけが目的の製品になったか。90 kg 中 72 kg なので 80%。残りは副産物です。', wait: 4000 },
      { line: kpAt('- 収率 = 転化率 × 選択率 = 72%'),
        say: '<b>収率</b> = 転化率 × 選択率 = <b>72%</b>。未反応の 10 kg はリサイクルできますが、副産物の 18 kg はできません。', wait: 4200 },
      { line: kpAt('# バッチ', '- 16 バッチ開始、14 が初回で規格合格、2 が手直し', '- 初回合格率 = 14 ÷ 16 = 87.5%'),
        say: '16 バッチを開始し、14 が初回の試験で規格に合格しました。<b>初回合格率</b>は 87.5% です。手直しの 2 バッチは時間、エネルギー、反応器の時間を消費します。', wait: 4400 },
      { line: kpAt('# 稼働率とエネルギー', '- 稼働率 = 運転 151 h ÷ 168 h = 89.9%'),
        say: 'ラインは 168 時間中 151 時間運転しました:<b>稼働率</b>は 89.9% です。失った時間は失った能力です。' },
      { line: kpAt('- エネルギー原単位 = 96 GJ ÷ 良品 30 t = 3.2 GJ/t'),
        say: '<b>エネルギー原単位</b>:良品 30 t に蒸気と電力 96 GJ、トンあたり 3.2 GJ です。コストと CO₂ を左右します。', wait: 4000 },
      { line: kpAt('# 数値の読み方', '- 収率と初回合格率は原料を、停止は能力を失う'),
        say: '収率や初回合格率が低いと<b>原料</b>を、稼働率が低いと<b>能力</b>を無駄にします。どちらが痛いかは、プラントがフル販売かどうかで決まります。', wait: 4200 },
      { line: kpAt('- プラント平均ではなく、同じ製品を時系列で比べる', '- キーワード:転化率、選択率、収率、稼働率'),
        say: '<b>同じ製品</b>を週ごとに比べましょう。プラント平均は製品構成の変化を隠します:作りやすい製品が多いとプラントがよく見えます。', wait: 4000 },
      { say: '<b>収率、初回合格率、稼働率、エネルギー</b>:4 つの数字がプラントを動かし、そのすべてをヒストリアンと LIMS が持っています。', wait: 3400 }
    ], kpPaint)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'chm-isa88-recipes': {
      facts: [
        ['ISA-88 / IEC 61512', 'バッチ制御の標準モデルと用語:レシピ、手順、設備'],
        ['レシピ階層', '一般 → サイト → マスター → コントロール。後になるほど具体的'],
        ['手順モデル', 'プロシージャ → ユニットプロシージャ → オペレーション → フェーズ'],
        ['物理モデル', 'プロセスセル → ユニット → 機器モジュール → 制御モジュール'],
        ['電子バッチ記録', '1 つのバッチで実際に何が起きたかを示す署名付きの記録']
      ],
      pitfalls: [
        '製品ロジックを制御コードに書き込み、新製品のたびにプログラマと再テストが必要になること。',
        'フェーズを大きくしすぎて(「製品全体を作る」)、ほかのレシピで再利用できなくすること。',
        'マスターレシピを版管理や承認なしに編集できるようにすること。'
      ],
      uses: [
        'テスト済みのフェーズを再利用するレシピを書いて、新製品を数日で追加する。',
        '顧客の苦情に、該当ロットのバッチ記録を引き出して回答する。'
      ],
      interview: [
        { q: 'マスターレシピとコントロールレシピの違いは何ですか?', a: 'マスターレシピは 1 つのプロセスセル向けに承認されたひな形で、コントロールレシピは 1 バッチのために作られたコピーで、バッチ ID と実績値を持ちます。' },
        { q: 'ISA-88 がレシピと設備を分けるのはなぜですか?', a: '制御コードを変えずに製品を変えられるようにするためです。レシピは、設備ごとに一度作ってテストしたフェーズにパラメータを渡します。' }
      ]
    },
    'chm-dcs-historian': {
      facts: [
        ['DCS', '分散制御システム:プラントのループを動かすコントローラと運転員画面'],
        ['SIS', '安全計装システム:プラントを安全な状態にする独立したセンサー、ロジック、バルブ'],
        ['ヒストリアン', 'タグの値を圧縮して何年も保管する時系列データベース'],
        ['LIMS', 'ラボ情報管理システム:サンプル、試験、規格、分析証明書'],
        ['DMZ', 'オフィス利用者が制御システムに直接届かないよう、プラントとオフィスの間に置く緩衝ネットワーク']
      ],
      pitfalls: [
        '分析プロジェクトのデータを、ヒストリアンのコピーではなく DCS から直接取ること。',
        '分析結果とプロセスデータを、採取時刻ではなく試験時刻で結合すること。',
        '圧縮されたヒストリアンのデータに毎秒の値があると思い込むこと:トレンドを変える点しか保存していない。'
      ],
      uses: [
        'どのプラント案件でも最初の週にこの図を描き、各データの所在を合意する。',
        'ヒストリアンと LIMS のデータを DMZ 経由でソフトセンサーやエネルギーダッシュボードに渡す。'
      ],
      interview: [
        { q: 'SIS が DCS から独立しているのはなぜですか?', a: '1 つの故障で制御と防護の両方が失われないようにするためです。SIS は専用のセンサー、ロジック、最終操作端を持ち、限界値で動作します。' },
        { q: 'モデル用に 2 年分の反応器温度をどこから取りますか?', a: 'ヒストリアンから、DMZ にあるそのコピー経由で取ります。DCS のコントローラに問い合わせることは決してしません。' }
      ]
    },
    'chm-plant-kpis': {
      facts: [
        ['転化率', '原料のうち反応した割合'],
        ['選択率', '反応した原料のうち目的の製品になった割合'],
        ['収率', '製品量 ÷ 原料使用量(1 パスなら = 転化率 × 選択率)'],
        ['初回合格率', '初回試験で規格内のバッチ数 ÷ 開始したバッチ数'],
        ['稼働率', '運転時間 ÷ 期間の総時間'],
        ['エネルギー原単位', 'エネルギー使用量 ÷ 良品のトン数']
      ],
      pitfalls: [
        '転化率を収率のように報告すること:転化率が高くても選択率が低ければ原料は無駄になる。',
        '製品構成が週ごとに変わるのに、プラント平均を使うこと。',
        '規格外品を含む全生産量でエネルギーを割り、数値をよく見せること。'
      ],
      uses: [
        'ヒストリアン(時間、エネルギー)と LIMS(初回合格率)のデータから週次の KPI ボードを作る。',
        '改善の規模を見積もる:大量生産ラインの収率 1 ポイントは、新製品 1 つより価値があることもある。'
      ],
      interview: [
        { q: '転化率 90%、選択率 80% です。収率はいくつですか?', a: '72%:原料の 90% が反応し、そのうち 80% が製品になります。' },
        { q: '稼働率と収率、どちらが重要ですか?', a: 'プラントがフル販売なら通常は稼働率(能力)が最も重要で、需要が弱いなら収率とトンあたりコストのほうが重要です。' }
      ]
    }
  });
})();
