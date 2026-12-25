/* Healthcare & Hospitals track — Real world lessons (level 'pro'): a client case cutting ER waiting times,
 * the Japan market (universal insurance and medical DX), and a case replacing a hospital's electronic records.
 * Stage is 800 x 450 px. NOTES panel; each step finds its note lines by their full text (finder throws if missing).
 * Every step paints its full end state (paint/wires/mark), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Japan rules are described by structure, as of 2025. People, companies and figures are fictional examples
 * (Aozora General Hospital, Hikari Health Systems). General education, not medical, legal or financial advice.
 * CSS: realworld.css (every class and id prefixed thealthcare-p-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'thealthcare-p-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Beds {0} of {1}', 276, 300): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="' + P + 'li' + (c ? ' ' + P + c : '') + '">' + h + '</div>'; };
  var tone = function (a, k, t) { a.rm($(k), TONES); if (t) a.add($(k), t); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('healthcare ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var off = all.filter(function (k) { return on.indexOf(k) < 0; });
    if (off.length) a.hide($$(off));
    if (on.length) a.show($$(on));
  };
  var wires = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.draw($(k)); else a.rm($(k), 'drawn'); }); };
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), P + c); else a.rm($(k), P + c); }); };
  var side = function (k) { return I($(k), 470, 40, '', { w: 310, cls: 'card gray ' + P + 'side hidden' }); };
  var moral = function (k, text) { return I($(k), 20, 396, '<span>' + text + '</span>', { w: 760, cls: 'moral ' + P + 'moral hidden' }); };

  var S = [];

  /* ======================= 1. Case: cutting ER waiting times ======================= */
  var ecCode = [
    '# 依頼内容',
    '- 青空総合病院の救急：待ち時間が長いという苦情',
    '- 目標：6か月で救急滞在時間の中央値を4時間未満に',
    '',
    '# まず測る：4週間分のタイムスタンプ',
    '- 到着 → トリアージ → 医師 → 判断 → 退出',
    '- 救急滞在の中央値5.2時間、入院患者は9.0時間',
    '',
    '# ボトルネックを見つける',
    '- 入院患者は病床を5.5時間待つ',
    '- 退院の多くは午後3時以降',
    '- 検査結果待ちが多くの判断を遅らせる',
    '',
    '# 変更',
    '- すべての病棟で正午前に退院',
    '- 病床管理者のためのリアルタイムのベッドボード',
    '- JTAS 4〜5の患者のファストトラック',
    '- 救急での迅速な血液検査（POCT）',
    '',
    '# 3か月後の結果',
    '- 滞在の中央値5.2時間 → 3.6時間、入院患者9.0時間 → 5.8時間',
    '',
    '# 注意点',
    '- 時計をごまかさない：質の指標も確認する',
    '',
    '# まとめ',
    '救急は病棟を待っている：詰まっている場所で流れを直す'
  ];
  var ecAt = finder('hc-er-case', ecCode);
  /* median hours per stage: admitted before / sent home before / admitted after */
  var EC_STAGE = ['トリアージ', '医師まで', '検査と判断', '病床待ち / 退出'];
  var EC_ADM = [0.2, 0.8, 2.5, 5.5], EC_HOME = [0.2, 0.8, 2.0, 0.3], EC_AFT = [0.2, 0.6, 1.7, 3.3];
  var EC_TONE = ['gray', 'blue', 'purple', 'red'];
  var ecSum = function (arr) { return sum(arr).toFixed(1); };
  var EC_ALL_B = 5.2, EC_ALL_A = 3.6, EC_GOAL = 4;
  /* share of discharges by time of day, before and after */
  var EC_DIS = [['正午前', 12, 35], ['正午〜午後3時', 30, 35], ['午後3時以降', 58, 30]];
  /* quality: [measure, before, after, tone] */
  var EC_Q = [['救急滞在の中央値', '5.2時間', '3.6時間', 'green'], ['診察前に帰った患者', '4.0%', '1.5%', 'green'], ['72時間以内の再受診', '3.1%', '3.3%', 'amber']];
  if (ecSum(EC_ADM) !== '9.0' || ecSum(EC_HOME) !== '3.3' || ecSum(EC_AFT) !== '5.8' || EC_ADM[3] !== 5.5 || !(EC_ALL_A < EC_GOAL) ||
    sum(EC_DIS.map(function (d) { return d[1]; })) !== 100 || sum(EC_DIS.map(function (d) { return d[2]; })) !== 100) throw new Error('hc-er-case: data');
  var EC_PX = 44;
  var ecSegs = function (pre, arr, y) {
    var x = 20;
    return arr.map(function (h, j) {
      var w = Math.round(h * EC_PX), s = I($(pre + j), x, y, w >= 30 ? '<b>' + h.toFixed(1) + '</b>' : '', { w: w, h: 44, cls: P + 'seg ' + EC_TONE[j] + ' hidden' });
      x += w; return s;
    }).join('');
  };
  var EC_A = keys('a', 4), EC_H = keys('h', 4), EC_R = keys('r', 4);
  var EC_C = keys('c', 4), EC_DI = keys('dl', 3).concat(keys('db', 3), ['dh', 'dt']), EC_QT = keys('q', 3).concat(['qt']);
  var EC_ALL = EC_A.concat(EC_H, EC_R, EC_C, EC_DI, EC_QT, ['brief', 'th0', 'th1', 'rh1', 'tleg', 'tall', 'labt', 'rt', 'side', 'moral']);
  var ecDis = function (a, col) {
    EC_DIS.forEach(function (d, k) { a.css($('db' + k), 'width', (d[col] * 4) + 'px'); a.text($('db' + k), '<span>' + d[col] + '%</span>'); });
  };
  S.push({
    level: 'pro', id: 'hc-er-case', title: '事例：救急の待ち時間を短くする', pillar: '顧客事例', file: 'er-case.md',
    tag: '顧客プロジェクト：タイムスタンプで救急を測り、<b>病床待ち</b>だとわかり、詰まっている場所で流れを直します。',
    code: ecCode.join('\n'),
    html: I($('brief'), 20, 40, hd('依頼内容 · 青空総合病院の救急') + li('待ち時間への苦情。混む夜には救急車の受け入れを断ることも。') +
        li(f('目標：6か月以内に救急滞在の中央値を{0}時間未満に。', EC_GOAL)) + li('チーム：救急部長、病床管理者、検査部、IT — そしてあなた。'), { w: 420, cls: 'card blue hidden' }) +
      I($('th0'), 20, 58, f('入院患者 · 救急滞在の中央値{0}時間', ecSum(EC_ADM)), { w: 420, cls: P + 'cap hidden' }) + ecSegs('a', EC_ADM, 84) +
      I($('th1'), 20, 146, f('帰宅患者 · 救急滞在の中央値{0}時間', ecSum(EC_HOME)), { w: 420, cls: P + 'cap hidden' }) + ecSegs('h', EC_HOME, 172) +
      I($('rh1'), 20, 146, f('入院患者 · 3か月後 · 中央値{0}時間', ecSum(EC_AFT)), { w: 420, cls: P + 'cap hidden' }) + ecSegs('r', EC_AFT, 172) +
      I($('tleg'), 20, 228, '灰：トリアージ · 青：医師まで · 紫：検査と判断 · 赤：病床待ちまたは退出', { w: 420, cls: P + 'cap hidden' }) +
      I($('tall'), 20, 280, f('全患者：中央値{0}時間 · 目標{1}時間未満', EC_ALL_B, EC_GOAL), { w: 420, cls: P + 'tag red hidden' }) +
      I($('labt'), 20, 280, '検査と判断のうち約1時間は中央検査室からの血液検査結果待ちです。', { w: 420, cls: P + 'tag purple hidden' }) +
      I($('rt'), 20, 280, f('全患者：中央値{0}時間 → {1}時間 · 目標{2}時間未満を達成', EC_ALL_B, EC_ALL_A, EC_GOAL), { w: 420, cls: P + 'tag green hidden' }) +
      I($('dh'), 20, 58, '時間帯別の病棟からの退院（全退院に占める割合）', { w: 420, cls: P + 'cap hidden' }) +
      EC_DIS.map(function (d, k) {
        return I($('dl' + k), 20, 92 + k * 48, d[0], { w: 110, h: 38, cls: P + 'blab hidden' }) +
          I($('db' + k), 140, 92 + k * 48, '<span>' + d[1] + '%</span>', { w: d[1] * 4, h: 38, cls: P + 'bar ' + (k === 2 ? 'red' : 'blue') + ' hidden' });
      }).join('') +
      I($('dt'), 20, 250, '病床が空くのは遅く、救急の入院は午前遅くから増えます。', { w: 420, cls: P + 'tag red hidden' }) +
      [['正午前の退院', '翌日の退院を今日計画し、薬を朝までに準備', 'green'], ['リアルタイムのベッドボード', '空床、清掃中、空く予定の病床を1画面に', 'blue'],
        ['ファストトラック', 'JTAS 4〜5の患者を別の流れで診る', 'amber'], ['迅速検査（POCT）', '主な血液検査を救急で数分で実施', 'purple']].map(function (c, k) {
        return I($('c' + k), 20 + (k % 2) * 215, 40 + Math.floor(k / 2) * 150, hd(c[0]) + li(c[1]), { w: 205, h: 136, cls: 'card ' + c[2] + ' ' + P + 'side hidden' });
      }).join('') +
      EC_Q.map(function (q, k) {
        return I($('q' + k), 20 + k * 145, 60, '<small>' + q[0] + '</small><b>' + q[2] + '</b><em>' + f('以前 {0}', q[1]) + '</em>', { w: 130, h: 108, cls: P + 'tile ' + q[3] + ' hidden' });
      }).join('') +
      I($('qt'), 20, 196, '時計が短くなっても、再受診や安全上の事象が増えないときだけ成功です。', { w: 420, cls: P + 'tag amber hidden' }) +
      side('side') +
      moral('moral', '救急は病棟を待っている：詰まっている場所で流れを直す'),
    steps: [
      { line: ecAt('# 依頼内容', '- 青空総合病院の救急：待ち時間が長いという苦情', '- 目標：6か月で救急滞在時間の中央値を4時間未満に'), say: f('顧客：青空総合病院の救急が混雑しています。目標は6か月以内に<b>救急滞在の中央値を{0}時間未満</b>にすることです。', EC_GOAL), run: function (a) {
        a.text($('side'), hd('最初の会話') + li('誰もが持論を持っています：「救急医を増やすべきだ」。') + li('対策の前に<b>指標</b>と目標を合意します。'));
        paint(a, EC_ALL, ['brief', 'side']);
      }, wait: 3800 },
      { line: ecAt('# まず測る：4週間分のタイムスタンプ', '- 到着 → トリアージ → 医師 → 判断 → 退出', '- 救急滞在の中央値5.2時間、入院患者は9.0時間'), say: f('4週間分のタイムスタンプで滞在を段階に分けます。帰宅患者の滞在は{0}時間、<b>入院患者は{1}時間</b>です。', ecSum(EC_HOME), ecSum(EC_ADM)), run: function (a) {
        a.text($('side'), hd('必要なデータ') + li('到着、トリアージ、最初の医師、判断、退出。') + li('救急のシステムとADTイベントから取り出し、欠けを職員と確認します。'));
        paint(a, EC_ALL, EC_A.concat(EC_H, ['th0', 'th1', 'tleg', 'tall', 'side']));
      }, wait: 4200 },
      { line: ecAt('# ボトルネックを見つける', '- 入院患者は病床を5.5時間待つ'), say: f('最大の塊は救急の中にはありません：入院患者は<b>病棟の病床を{0}時間待ちます</b>（ボーディング）。', EC_ADM[3]), run: function (a) {
        a.text($('side'), hd('本当のボトルネック') + li('病床待ちの患者が救急の場所を埋め、新しい患者が待つ。') + li('救急医を増やしてもこれは変わらない。'));
        paint(a, EC_ALL, EC_A.concat(EC_H, ['th0', 'th1', 'tleg', 'tall', 'side']));
        a.flash($('a3'));
      }, wait: 4000 },
      { line: ecAt('- 退院の多くは午後3時以降'), say: f('なぜ病床がないのか？ <b>退院の{0}%</b>が午後3時以降で、救急の入院は午前遅くから増えます。', EC_DIS[2][1]), run: function (a) {
        a.text($('side'), hd('病床をたどる') + li('退院は医師の回診、次に薬、次に移送を待つ。') + li('病床の清掃と準備は数時間後。'));
        ecDis(a, 1);
        paint(a, EC_ALL, EC_DI.concat(['side']));
      }, wait: 4000 },
      { line: ecAt('- 検査結果待ちが多くの判断を遅らせる'), say: '救急の中では、中央検査室からの<b>血液検査結果待ち</b>が検査と判断を遅らせます。', run: function (a) {
        a.text($('side'), hd('第2の原因') + li('検体は搬送を待ち、検査室の列に並ぶ。') + li('TATのレッスン参照：遅いのは分析装置ではなく採取と搬送。'));
        paint(a, EC_ALL, EC_A.concat(['th0', 'labt', 'side']));
        a.flash($('a2'));
      }, wait: 3800 },
      { line: ecAt('# 変更', '- すべての病棟で正午前に退院', '- 病床管理者のためのリアルタイムのベッドボード', '- JTAS 4〜5の患者のファストトラック', '- 救急での迅速な血液検査（POCT）'), say: '測った原因それぞれに向けた4つの変更：<b>早めの退院</b>、<b>ベッドボード</b>、<b>ファストトラック</b>、<b>迅速検査（POCT）</b>。', run: function (a) {
        a.text($('side'), hd('変革のマネジメント') + li('各病棟が朝の退院リストを持つ。') + li('ITがADTと清掃状況からベッドボードを作る。') + li('2病棟で試行し、その後広げる。'));
        paint(a, EC_ALL, EC_C.concat(['side']));
      }, wait: 4200 },
      { line: ecAt('# 3か月後の結果', '- 滞在の中央値5.2時間 → 3.6時間、入院患者9.0時間 → 5.8時間'), say: f('3か月後、入院患者の滞在は{1}時間から<b>{0}時間</b>になり、全患者の中央値は{2}時間 — 目標未満です。', ecSum(EC_AFT), ecSum(EC_ADM), EC_ALL_A), run: function (a) {
        a.text($('side'), hd('変わったこと') + li(f('午前の退院が{0}%から{1}%に増えた。', EC_DIS[0][1], EC_DIS[0][2]))) ;
        paint(a, EC_ALL, EC_A.concat(EC_R, ['th0', 'rh1', 'rt', 'side']));
        a.flash($('r3'));
      }, wait: 4200 },
      { line: ecAt('# 注意点', '- 時計をごまかさない：質の指標も確認する'), say: '目標の時計はごまかせます。<b>バランス指標</b>を確認します：診察前に帰った患者は減りましたが、72時間以内の再受診はわずかに増えました — 見守り続けます。', run: function (a) {
        a.text($('side'), hd('バランス指標') + li('患者を早く帰しすぎていないか？') + li('安全上の事象や苦情は安定しているか？') + li('主なKPIの隣に報告する。'));
        paint(a, EC_ALL, EC_QT.concat(['side']));
        a.flash($('q2'));
      }, wait: 4200 },
      { line: ecAt('# まとめ', '救急は病棟を待っている：詰まっている場所で流れを直す'), say: '多くの救急プロジェクトの教訓：<b>救急は病棟を待っている</b>。流れ全体を測り、本当の詰まりを直し、質を確認し続けます。', run: function (a) {
        a.text($('side'), hd('コンサルタントのチェックリスト') + li('指標と目標を合意する') + li('段階別のタイムスタンプ') + li('原因を直し、試行し、広げる') + li('バランス指標'));
        paint(a, EC_ALL, EC_A.concat(EC_R, ['th0', 'rh1', 'side', 'moral']));
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Japan: universal insurance and medical DX ======================= */
  var jpCode = [
    '# 国民皆保険',
    '- 1961年から全員が公的保険に加入',
    '- 被用者保険、国民健康保険、後期高齢者医療制度',
    '- 患者はどの診療所・病院も選べる',
    '',
    '# 患者の負担（2025年時点）',
    '- 多くの現役世代：自己負担30%',
    '- 子どもと高齢者は通常より少ない（10〜20%）',
    '- 月ごとの上限で高額な請求を抑える（高額療養費）',
    '',
    '# 価格と支払い',
    '- 全国一律の診療報酬点数表、通常2年ごとに改定',
    '- 多くの急性期病院：DPCによる1日あたりの支払い',
    '',
    '# 電子カルテ',
    '- 2020年の調査：一般病院の約57%、診療所の約半数',
    '- 400床以上の病院：約90%',
    '- 目標：2030年までにほぼすべての医療機関',
    '',
    '# 医療DX（2025年時点）',
    '- 2023年：電子処方箋とオンライン資格確認',
    '- 2024年12月：マイナンバーカードが保険証に',
    '- 次：FHIRによる全国プラットフォームと標準型電子カルテ',
    '',
    '# まとめ',
    '国民皆保険、全国一律の価格、そしてデジタル化への強い推進'
  ];
  var jpAt = finder('hc-japan', jpCode);
  var JP_PLANS = [['被用者保険', '被用者保険 · 会社員、公務員', 'blue'], ['国民健康保険', '国民健康保険 · 自営業、退職者', 'green'],
    ['後期高齢者医療制度', '後期高齢者医療 · 75歳以上', 'amber']];
  var JP_COPAY = [['就学前まで', '20%', 'blue'], ['就学〜69歳', '30%', 'purple'], ['70〜74歳', '20%（高所得者は30%）', 'amber'], ['75歳以上', '10%（所得により20〜30%）', 'green']];
  /* Mr. Mori's stay (from the coding lesson): middle income, under 70 */
  var JP_TOTAL = 482300, JP_RATE = 30, JP_COPAYY = JP_TOTAL * JP_RATE / 100;
  var JP_CAPBASE = 80100, JP_CAPFROM = 267000, JP_CAP = Math.round(JP_CAPBASE + (JP_TOTAL - JP_CAPFROM) * 0.01);
  var JP_EHR = [['一般病院', 57, 'blue'], ['400床以上の病院', 91, 'green'], ['診療所', 50, 'purple']];
  var JP_TL = [['1961', '国民皆保険'], ['2023/1', '電子処方箋開始'], ['2023/4', '資格確認の義務化'],
    ['2024/12', 'マイナ保険証'], ['2030', '電子カルテほぼ全面']];
  if (JP_COPAYY !== 144690 || JP_CAP !== 82253 || JP_CAP >= JP_COPAYY || JP_TL.length !== 5) throw new Error('hc-japan: data');
  var JP_PX = 290 / JP_TOTAL;
  var JP_PL = keys('pl', 3), JP_PW = keys('pw', 3), JP_ACC = ['pt', 'cl', 'hp'], JP_CP = keys('cp', 4).concat(['cph']);
  var JP_K = keys('kl', 3).concat(keys('kb', 3), ['kh', 'kt']), JP_E = keys('el', 3).concat(keys('eb', 3), ['eh', 'et']);
  var JP_T = keys('tn', 5), JP_TW = keys('tw', 4);
  var JP_ALL = JP_PL.concat(JP_ACC, JP_CP, JP_K, JP_E, JP_T, ['all', 'fee', 'plat', 'side', 'moral']);
  var JP_W = JP_PW.concat(JP_TW);
  S.push({
    level: 'pro', id: 'hc-japan', title: '日本：国民皆保険と医療DX', pillar: '日本市場', file: 'japan.md',
    tag: '日本は全員を<b>全国一律の価格</b>でカバーし、2030年までに病院と診療所の<b>デジタル化</b>を進めています。',
    code: jpCode.join('\n'),
    html: svg(JP_PL.map(function (k, i) { return wire($('pw' + i), 'M 210 ' + (78 + i * 70) + ' L 250 150', {}); }).join('') +
        range(4).map(function (k) { var x = 102 + k * 86; return wire($('tw' + k), 'M ' + x + ' 152 L ' + (x + 4) + ' 152', {}); }).join('')) +
      JP_PLANS.map(function (p, i) { return I($('pl' + i), 20, 50 + i * 70, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 190, h: 56, cls: P + 'node ' + p[2] + ' hidden' }); }).join('') +
      I($('all'), 250, 110, '<b>全員が加入</b><small>1961年から</small>', { w: 190, h: 80, cls: P + 'node ' + P + 'on green hidden' }) +
      I($('pt'), 20, 290, '<b>患者</b><small>自由に選べる</small>', { w: 120, h: 52, cls: P + 'node blue hidden' }) +
      I($('cl'), 170, 262, '<b>地域の診療所</b>', { w: 120, h: 44, cls: P + 'node gray hidden' }) +
      I($('hp'), 320, 318, '<b>大病院</b>', { w: 120, h: 44, cls: P + 'node gray hidden' }) +
      I($('cph'), 20, 40, '年齢別の自己負担（2025年時点）', { w: 420, cls: P + 'cap hidden' }) +
      JP_COPAY.map(function (c, k) { return I($('cp' + k), 20, 70 + k * 48, '<span>' + c[0] + '</span><b>' + c[1] + '</b>', { w: 420, h: 40, cls: P + 'row ' + c[2] + ' hidden' }); }).join('') +
      I($('kh'), 20, 40, '森さんの入院 · 中所得、70歳未満（2025年時点）', { w: 420, cls: P + 'cap hidden' }) +
      [['総費用', JP_TOTAL, 'gray'], [f('自己負担{0}%', JP_RATE), JP_COPAYY, 'amber'], ['月の上限', JP_CAP, 'green']].map(function (b, k) {
        return I($('kl' + k), 20, 76 + k * 50, b[0], { w: 120, h: 40, cls: P + 'blab hidden' }) +
          I($('kb' + k), 150, 76 + k * 50, '<span>' + yen(b[1]) + '</span>', { w: Math.max(90, Math.round(b[1] * JP_PX)), h: 40, cls: P + 'bar ' + b[2] + ' hidden' });
      }).join('') +
      I($('kt'), 20, 240, f('上限：¥80,100 +（¥267,000を超えた費用の1%）= {0}。残りは払い戻されるか保険者が支払います。', yen(JP_CAP)), { w: 420, cls: P + 'tag green hidden' }) +
      I($('fee'), 20, 40, hd('価格と支払い') + li('全国一律の<b>点数表</b>（診療報酬）：すべての項目が点数で決まり、1点 = ¥10。') +
        li('国が改定し、通常は2年ごと。') + li('多くの急性期病院は診断群分類ごとに1日あたりで支払われる（<b>DPC</b>）。') +
        li('病院は値上げできないので、効率と患者数が利益を決める。'), { w: 420, cls: 'card amber hidden' }) +
      I($('eh'), 20, 40, '電子カルテの普及率 · 厚生労働省調査、2020年（概数）', { w: 420, cls: P + 'cap hidden' }) +
      JP_EHR.map(function (e, k) {
        return I($('el' + k), 20, 76 + k * 50, e[0], { w: 130, h: 40, cls: P + 'blab hidden' }) +
          I($('eb' + k), 160, 76 + k * 50, '<span>' + e[1] + '%</span>', { w: Math.round(e[1] * 2.8), h: 40, cls: P + 'bar ' + e[2] + ' hidden' });
      }).join('') +
      I($('et'), 20, 240, '小さな病院と診療所は遅れており、費用と職員のスキルが主な壁。', { w: 420, cls: P + 'tag amber hidden' }) +
      JP_TL.map(function (t, k) { return I($('tn' + k), 20 + k * 86, 100, '<b>' + t[0] + '</b><small>' + t[1] + '</small>', { w: 82, h: 104, cls: P + 'node ' + P + 'tln ' + (k === 4 ? 'green' : 'blue') + ' hidden' }); }).join('') +
      I($('plat'), 20, 230, hd('次のステップ（2025年時点）') + li('記録を共有する全国医療情報プラットフォーム。') +
        li('診療所と小規模病院のための標準型クラウド電子カルテ。') + li('HL7 FHIRで3文書6情報を共有。'), { w: 420, cls: 'card green ' + P + 'side ' + P + 'sm hidden' }) +
      side('side') +
      moral('moral', '国民皆保険、全国一律の価格 — そしてデジタル化への強い推進'),
    steps: [
      { line: jpAt('# 国民皆保険', '- 1961年から全員が公的保険に加入', '- 被用者保険、国民健康保険、後期高齢者医療制度'), say: '1961年から<b>日本の全員</b>が、仕事と年齢に応じた3種類の制度のいずれかで公的医療保険に入っています。', run: function (a) {
        a.text($('side'), hd('国民皆保険') + li('会社員は勤務先の保険に入る。') + li('それ以外の人は市町村の国民健康保険に入る。') + li('75歳以上は独自の制度がある。'));
        paint(a, JP_ALL, JP_PL.concat(['all', 'side'])); wires(a, JP_W, JP_PW);
      }, wait: 4000 },
      { line: jpAt('- 患者はどの診療所・病院も選べる'), say: '患者は<b>どの</b>診療所や病院にも行けます。大病院は紹介状のない初診患者に追加料金を求め、まず診療所に行くよう促します。', run: function (a) {
        a.text($('side'), hd('フリーアクセス') + li('患者には良いが、大病院の外来は混む。') + li('紹介状で患者が診療所と病院の間を移る。'));
        paint(a, JP_ALL, JP_PL.concat(JP_ACC, ['all', 'side'])); wires(a, JP_W, JP_PW);
        a.send($('pt'), $('cl'), '●');
        a.later(700, function () { a.send($('cl'), $('hp'), '紹介状'); });
      }, wait: 4000 },
      { line: jpAt('# 患者の負担（2025年時点）', '- 多くの現役世代：自己負担30%', '- 子どもと高齢者は通常より少ない（10〜20%）'), say: '多くの現役世代は<b>3割負担</b>です。幼い子どもと高齢者は通常それより少なく、所得が高いと割合が上がります。', run: function (a) {
        a.text($('side'), hd('自己負担') + li('多くの自治体が子どもの医療費も助成している。') + li('年齢や所得のルールは変わる：最新のものを確認する。'));
        paint(a, JP_ALL, JP_CP.concat(['side'])); wires(a, JP_W, []);
      }, wait: 4000 },
      { line: jpAt('- 月ごとの上限で高額な請求を抑える（高額療養費）'), say: f('<b>月ごとの上限</b>が高額な請求から守ります：森さんの3割負担は{0}ですが、支払いは約<b>{1}</b>です。', yen(JP_COPAYY), yen(JP_CAP)), run: function (a) {
        a.text($('side'), hd('高額療養費制度') + li('高額療養費制度。') + li('上限は年齢と所得区分で決まる。') +
          li('70歳未満の中所得者の例。一般的な学習用で、金銭的な助言ではない。'));
        paint(a, JP_ALL, JP_K.concat(['side'])); wires(a, JP_W, []);
        a.flash($('kb2'));
      }, wait: 4200 },
      { line: jpAt('# 価格と支払い', '- 全国一律の診療報酬点数表、通常2年ごとに改定', '- 多くの急性期病院：DPCによる1日あたりの支払い'), say: '価格は国が改定する全国一律の<b>点数表</b>で決まります — 通常2年ごと。改定のたびにITの変更が必要です。', run: function (a) {
        a.text($('side'), hd('ITチームが気にする理由') + li('改定のたびにコードマスター、請求チェック、レセコンを更新する。') + li('ベンダーと病院は毎回それに備えて計画する。'));
        paint(a, JP_ALL, ['fee', 'side']); wires(a, JP_W, []);
      }, wait: 4000 },
      { line: jpAt('# 電子カルテ', '- 2020年の調査：一般病院の約57%、診療所の約半数', '- 400床以上の病院：約90%'), say: f('電子カルテはまだ普及しきっていません：2020年の調査では一般病院の約<b>{0}%</b>、診療所の約半数が使っており、大病院の多くは導入済みです。', JP_EHR[0][1]), run: function (a) {
        a.text($('side'), hd('規模による差') + li('大病院：ほぼ電子化。') + li('小さな病院と診療所：多くがまだ紙か古いシステム。') + li('新しい調査でも伸びはゆるやか。'));
        paint(a, JP_ALL, JP_E.concat(['side'])); wires(a, JP_W, []);
      }, wait: 4200 },
      { line: jpAt('- 目標：2030年までにほぼすべての医療機関', '# 医療DX（2025年時点）', '- 2023年：電子処方箋とオンライン資格確認'), say: '国の<b>医療DX</b>計画は、2030年までにほぼすべての医療機関での電子カルテ導入を目指しています。最初のステップは2023年に始まりました。', run: function (a) {
        a.text($('side'), hd('2023') + li('<b>オンライン資格確認</b>：4月から多くの医療機関で原則義務化。') +
          li('<b>電子処方箋</b>は1月に開始。'));
        paint(a, JP_ALL, JP_T.concat(['side'])); wires(a, JP_W, JP_TW);
        range(4).forEach(function (k) { a.later(k * 350, function () { a.send($('tn' + k), $('tn' + (k + 1)), '▪'); }); });
      }, wait: 4200 },
      { line: jpAt('- 2024年12月：マイナンバーカードが保険証に', '- 次：FHIRによる全国プラットフォームと標準型電子カルテ'), say: '2024年12月から<b>マイナンバーカード</b>が保険証として使われています。次は<b>FHIR</b>で記録を共有する全国プラットフォームです。', run: function (a) {
        a.text($('side'), hd('マイナ保険証') + li('従来の保険証の新規発行は2024年12月2日に終了。') + li('カードを持たない人には資格確認書が交付される。'));
        paint(a, JP_ALL, JP_T.concat(['plat', 'side'])); wires(a, JP_W, JP_TW);
      }, wait: 4200 },
      { line: jpAt('# まとめ', '国民皆保険、全国一律の価格、そしてデジタル化への強い推進'), say: '日本のベンダーやコンサルタントにとって：<b>一律の価格</b>、頻繁なルール変更、そして<b>デジタルとFHIR</b>への国の推進が、すべてのプロジェクトを形づくります。', run: function (a) {
        a.text($('side'), hd('ビジネスの視点') + li('診療所と小規模病院向けのクラウド電子カルテ。') + li('全国プラットフォームへのFHIRインターフェース。') + li('診療報酬改定の対応支援。'));
        paint(a, JP_ALL, JP_T.concat(['plat', 'side', 'moral'])); wires(a, JP_W, JP_TW);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Case: replacing the electronic records ======================= */
  var rpCode = [
    '# プロジェクト',
    '- 青空総合病院が長年使った電子カルテを更新',
    '- 新ベンダー：ヒカリ・ヘルスシステムズ（架空）',
    '- 18か月：要件定義 → 設計 → 開発 → テスト → 本番移行',
    '',
    '# 範囲',
    '- 24診療科、14インターフェース、利用者1,100人',
    '',
    '# データ移行',
    '- 移す：患者、アレルギー、使用中の薬、病名',
    '- 古い記録：参照専用ビューアに残す',
    '- すべての件数を突合：重複37件を統合、欠損0',
    '',
    '# 研修',
    '- 職種別：医師4時間、看護師6時間、事務8時間',
    '- 研修なしではログインできない',
    '',
    '# 切り替え週末',
    '- 凍結 → 最終移行 → 確認 → 本番',
    '- Go/No-Go判定、切り戻し計画、紙の用紙を準備',
    '',
    '# 本番後',
    '- コマンドセンター：1日の問い合わせが4週間で160件 → 12件',
    '',
    '# まとめ',
    '本番稼働はITのイベントではなく、診療のイベント'
  ];
  var rpAt = finder('hc-ehr-replace', rpCode);
  var RP_PH = [['要件定義', '要件', 3, 'blue'], ['設計', '設計', 4, 'purple'], ['開発', 'ベンダー', 5, 'green'], ['テスト', '利用者と', 4, 'amber'], ['本番移行', '本番', 2, 'red']];
  var RP_MONTHS = sum(RP_PH.map(function (p) { return p[2]; }));
  var RP_SCOPE = [['診療科', 24], ['インターフェース', 14], ['利用者', 1100]];
  /* reconciliation: [data, source, merged or removed, target] */
  var RP_REC = [['患者', 412637, 37, 412600], ['アレルギー', 58300, 0, 58300], ['使用中の薬', 21450, 0, 21450], ['病名リストの項目', 96210, 0, 96210]];
  /* training: [role, users, hours each, tone] */
  var RP_TR = [['医師', 160, 4, 'blue'], ['看護師', 620, 6, 'green'], ['事務ほか', 320, 8, 'amber']];
  var RP_USERS = sum(RP_TR.map(function (t) { return t[1]; })), RP_HOURS = sum(RP_TR.map(function (t) { return t[1] * t[2]; })), RP_DONE = 98;
  var RP_CUT = [['金 18:00', '凍結：旧システムは参照専用'], ['土 2:00', '最終データ移行'], ['土 14:00', '医療者による確認'], ['日 6:00', '本番稼働']];
  var RP_ISS = [160, 85, 40, 12];
  var RP_OK = RP_REC.every(function (r) { return r[1] - r[2] === r[3]; });
  if (RP_MONTHS !== 18 || !RP_OK || RP_REC[0][2] !== 37 || RP_USERS !== RP_SCOPE[2][1] || RP_HOURS !== 6920 || RP_ISS[0] !== 160 || RP_ISS[3] !== 12) throw new Error('hc-ehr-replace: data');
  var RP_G = keys('gl', 5).concat(keys('gb', 5), ['gh']), RP_S = keys('s', 3), RP_M = ['mv', 'vw'], RP_R = keys('mr', 4).concat(['mh', 'mt']);
  var RP_T = keys('tl', 3).concat(keys('tb', 3), ['th', 'tt']), RP_K = keys('k', 4), RP_KW = keys('kw', 3), RP_I = keys('il', 4).concat(keys('ib', 4), ['ih', 'it']);
  var RP_ALL = RP_G.concat(RP_S, RP_M, RP_R, RP_T, RP_K, RP_I, ['gng', 'risk', 'side', 'moral']);
  var n = function (v) { return v.toLocaleString('en-US'); };
  S.push({
    level: 'pro', id: 'hc-ehr-replace', title: '事例：病院の電子カルテを更新する', pillar: '顧客事例', file: 'ehr-replace.md',
    tag: '<b>電子カルテ</b>を更新する18か月のプロジェクト：証明できるデータを移し、全利用者を研修し、本番稼働を<b>診療のイベント</b>として扱います。',
    code: rpCode.join('\n'),
    html: svg(range(3).map(function (k) { var x = 120 + k * 108; return wire($('kw' + k), 'M ' + x + ' 116 L ' + (x + 8) + ' 116', {}); }).join('')) +
      I($('gh'), 20, 40, f('{0}か月の計画（1マス = 1か月）', RP_MONTHS), { w: 420, cls: P + 'cap hidden' }) +
      (function () {
        var t = 0;
        return RP_PH.map(function (p, k) {
          var h = I($('gl' + k), 20, 70 + k * 44, p[0] + '<small>' + p[1] + '</small>', { w: 96, h: 36, cls: P + 'blab ' + P + 'stack hidden' }) +
            I($('gb' + k), 126 + t * 16, 70 + k * 44, '<span>' + p[2] + '</span>', { w: p[2] * 16, h: 36, cls: P + 'bar ' + p[3] + ' hidden' });
          t += p[2]; return h;
        }).join('');
      })() +
      RP_SCOPE.map(function (s, k) { return I($('s' + k), 20 + k * 145, 60, '<small>' + s[0] + '</small><b>' + n(s[1]) + '</b>', { w: 130, h: 90, cls: P + 'tile ' + ['blue', 'purple', 'green'][k] + ' hidden' }); }).join('') +
      I($('mv'), 20, 40, hd('移行する') + li('患者とID') + li('アレルギー') + li('使用中の薬') + li('病名リスト'), { w: 200, cls: 'card green ' + P + 'side hidden' }) +
      I($('vw'), 240, 40, hd('参照専用ビューア') + li('古い記録と報告書') + li('完了したオーダー') + li('スキャンした紙') + li('法定の保存期間だけ保管'), { w: 200, cls: 'card gray ' + P + 'side hidden' }) +
      I($('mh'), 20, 40, '突合 · 移行元 → 統合 → 移行先', { w: 420, cls: P + 'cap hidden' }) +
      RP_REC.map(function (r, k) {
        return I($('mr' + k), 20, 68 + k * 42, '<span>' + r[0] + '</span><b>' + n(r[1]) + ' − ' + r[2] + ' = ' + n(r[3]) + ' ✓</b>', { w: 420, h: 34, cls: P + 'row green hidden' });
      }).join('') +
      I($('mt'), 20, 246, f('移行前に重複患者{0}件を統合。200件は医療者も確認。', RP_REC[0][2]), { w: 420, cls: P + 'tag green hidden' }) +
      I($('th'), 20, 40, '職種別の研修時間（利用者 × 1人あたりの時間）', { w: 420, cls: P + 'cap hidden' }) +
      RP_TR.map(function (t, k) {
        return I($('tl' + k), 20, 72 + k * 50, f('{0} · {1}人 × {2}時間', t[0], t[1], t[2]), { w: 130, h: 40, cls: P + 'blab hidden' }) +
          I($('tb' + k), 160, 72 + k * 50, '<span>' + n(t[1] * t[2]) + '時間</span>', { w: Math.round(t[1] * t[2] * 0.075), h: 40, cls: P + 'bar ' + t[3] + ' hidden' });
      }).join('') +
      I($('tt'), 20, 236, f('利用者{0}人 · 研修{1}時間 · 本番前に{2}%が研修済み', n(RP_USERS), n(RP_HOURS), RP_DONE), { w: 420, cls: P + 'tag blue hidden' }) +
      RP_CUT.map(function (c, k) { return I($('k' + k), 20 + k * 108, 80, '<b>' + c[0] + '</b><small>' + c[1] + '</small>', { w: 100, h: 72, cls: P + 'node ' + (k === 3 ? 'green' : 'blue') + ' hidden' }); }).join('') +
      I($('gng'), 20, 176, hd('Go / No-Go · 土曜 20:00') + li('14のインターフェースすべてがエンドツーエンド試験に合格。') + li('件数が一致し、医療者の確認に合格。') +
        li('満たさなければ切り戻し — 旧システムを再び読み書き可能に。', 'warn') + li('全病棟にダウンタイム用の紙の用紙を準備。'), { w: 420, cls: 'card amber ' + P + 'sm hidden' }) +
      I($('ih'), 20, 40, '本番後の1日の問い合わせ件数（週平均）', { w: 420, cls: P + 'cap hidden' }) +
      RP_ISS.map(function (v, k) {
        return I($('il' + k), 20, 72 + k * 46, f('{0}週目', k + 1), { w: 80, h: 36, cls: P + 'blab hidden' }) +
          I($('ib' + k), 110, 72 + k * 46, '<span>' + v + '</span>', { w: Math.max(40, Math.round(v * 1.8)), h: 36, cls: P + 'bar ' + (k === 0 ? 'red' : k === 3 ? 'green' : 'amber') + ' hidden' });
      }).join('') +
      I($('it'), 20, 264, 'コマンドセンター：IT、ベンダー、全病棟のスーパーユーザーが2週間24時間体制。', { w: 420, cls: P + 'tag blue hidden' }) +
      I($('risk'), 20, 40, hd('主なリスク（リスク登録簿）') + li('検査インターフェースの障害 → 実際の件数で試験。代替として紙のオーダー。') +
        li('薬データの不一致 → 薬剤師が使用中のオーダーをすべて確認。') + li('研修未受講の利用者 → 研修なしではログイン不可。') +
        li('朝9時のピークで画面が遅い → 全利用者で負荷試験。'), { w: 420, cls: 'card red ' + P + 'sm hidden' }) +
      side('side') +
      moral('moral', '本番稼働はITのイベントではなく、診療のイベント'),
    steps: [
      { line: rpAt('# プロジェクト', '- 青空総合病院が長年使った電子カルテを更新', '- 新ベンダー：ヒカリ・ヘルスシステムズ（架空）', '- 18か月：要件定義 → 設計 → 開発 → テスト → 本番移行'), say: f('青空総合病院が新しいベンダーで電子カルテを更新します：日本の典型的なSIの工程で進む<b>{0}か月</b>のプロジェクトです。', RP_MONTHS), run: function (a) {
        a.text($('side'), hd('あなたの役割') + li('医療者とベンダーの間に立つ、病院のPMO（プロジェクト管理室）。') + li('各工程はレビューと承認で終わり、検収で契約が締まる。'));
        paint(a, RP_ALL, RP_G.concat(['side']));
      }, wait: 4000 },
      { line: rpAt('# 範囲', '- 24診療科、14インターフェース、利用者1,100人'), say: f('数字で見る範囲：<b>{0}診療科</b>、{1}インターフェース、同じ朝に一斉に切り替える利用者{2}人。', RP_SCOPE[0][1], RP_SCOPE[1][1], n(RP_SCOPE[2][1])), run: function (a) {
        a.text($('side'), hd('要件定義') + li('全診療科とのワークショップ。') + li('旧システムの良い習慣は残し、回避策は捨てる。') + li('範囲は早めに固める：後からの変更が最も高くつく。'));
        paint(a, RP_ALL, RP_S.concat(['side']));
      }, wait: 4000 },
      { line: rpAt('# データ移行', '- 移す：患者、アレルギー、使用中の薬、病名', '- 古い記録：参照専用ビューアに残す'), say: 'すべてを移行しません。<b>今の診療に必要なもの</b>を移し、履歴は<b>参照専用ビューア</b>に残します。', run: function (a) {
        a.text($('side'), hd('なぜ全部移さないのか？') + li('別形式の古い記録は変換と確認に大きな費用がかかる。') + li('医療者には初日からアレルギーと使用中の薬が正しく必要。'));
        paint(a, RP_ALL, RP_M.concat(['side']));
        a.send($('mv'), $('vw'), '履歴');
      }, wait: 4000 },
      { line: rpAt('- すべての件数を突合：重複37件を統合、欠損0'), say: f('移行を証明します：すべての件数が突合できなければなりません。まず重複患者{0}件を統合したので、すべてのテーブルで<b>移行元 − 統合 = 移行先</b>です。', RP_REC[0][2]), run: function (a) {
        a.text($('side'), hd('突合') + li('テーブルごとの件数、次に項目レベルの抜き取り。') + li('医療者が知っている実際の患者を確認する。') + li('リハーサルのたびに繰り返す。'));
        paint(a, RP_ALL, RP_R.concat(['side']));
      }, wait: 4200 },
      { line: rpAt('# 研修', '- 職種別：医師4時間、看護師6時間、事務8時間', '- 研修なしではログインできない'), say: f('職種別の研修：合計<b>{0}時間</b>。効くルールは<b>研修なしではログインできない</b>です。', n(RP_HOURS)), run: function (a) {
        a.text($('side'), hd('スーパーユーザー') + li('各病棟・各勤務帯に研修を受けた「スーパーユーザー」が1人いて同僚を助ける。') + li('夜勤の職員にも研修が必要。'));
        paint(a, RP_ALL, RP_T.concat(['side']));
      }, wait: 4000 },
      { line: rpAt('# 切り替え週末', '- 凍結 → 最終移行 → 確認 → 本番'), say: '<b>切り替え週末</b>：旧システムを凍結し、最終移行を行い、確認して、病院が最も静かな日曜早朝に本番稼働します。', run: function (a) {
        a.text($('side'), hd('リハーサルする') + li('切り替え全体を試験環境で少なくとも2回、時間を計って行う。') + li('すべてのステップに担当と時刻がある。'));
        paint(a, RP_ALL, RP_K.concat(['side']));
        range(3).forEach(function (k) { a.later(k * 420, function () { a.send($('k' + k), $('k' + (k + 1)), '▪'); }); });
      }, wait: 4000 },
      { line: rpAt('- Go/No-Go判定、切り戻し計画、紙の用紙を準備'), say: '書面の基準を持つ明確な<b>Go / No-Go</b>判定 — そして誰も使いたくない切り戻し計画。その間は紙の用紙で診療を続けます。', run: function (a) {
        a.text($('side'), hd('事前に決める') + li('誰が決めるか：病院長、CIO、ベンダー責任者。') + li('「十分」とは何かを週末の前に書いておく。'));
        paint(a, RP_ALL, RP_K.concat(['gng', 'side']));
      }, wait: 4200 },
      { line: rpAt('# 本番後', '- コマンドセンター：1日の問い合わせが4週間で160件 → 12件'), say: f('<b>コマンドセンター</b>がすべての問い合わせを受けます。慣れと修正で、1日の問い合わせは1週目の{0}件から4週目には{1}件に減ります。', RP_ISS[0], RP_ISS[3]), run: function (a) {
        a.text($('side'), hd('ハイパーケア') + li('問い合わせを仕分ける：まず患者安全、次に業務、最後に要望。') + li('修正とヒントを毎日発信する。'));
        paint(a, RP_ALL, RP_I.concat(['side']));
      }, wait: 4000 },
      { line: rpAt('# まとめ', '本番稼働はITのイベントではなく、診療のイベント'), say: '本番稼働を<b>診療のイベント</b>として扱います：患者安全、人員、ダウンタイム計画が先、技術はその次です。', run: function (a) {
        a.text($('side'), hd('教訓') + li('本番の週は外来予約を減らす。') + li('Go/No-GoはITではなく診療の責任者が持つ。'));
        paint(a, RP_ALL, ['risk', 'side', 'moral']);
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hc-er-case': {
      facts: [
        ['救急滞在時間', '到着から救急を出るまで。段階に分けて遅れを見つける'],
        ['ボーディング', '病棟の病床を救急で待つ入院患者'],
        ['ファストトラック', '軽症患者（例：JTAS 4〜5）のための別の流れ'],
        ['迅速検査（POCT）', '中央検査室ではなく患者のそばで行う検査'],
        ['バランス指標', '変更が他の場所で害を生んでいないかを確かめる指標']
      ],
      pitfalls: [
        '段階別に測る前に解決策（「医師を増やす」）から始める。',
        '詰まりが病棟の病床なのに救急だけを直す。',
        '時計をごまかす：まだ救急の中にある「待機エリア」に患者を移す。',
        '72時間以内の再受診などのバランス指標を無視する。'
      ],
      uses: [
        'コンサルティングの計画：測る、診断する、試行する、広げる。',
        'ADT、清掃、退院予定のデータから作るベッドボード。',
        '病院の経営会議向けの週次の流れレポート。'
      ],
      interview: [
        { q: '救急が混雑しています。どこから始めますか？', a: '指標と目標を合意し、数週間分のタイムスタンプを段階別に取り出します。最大の遅れは入院患者の病床待ちであることが多いので、対策は病棟側：早めの退院とリアルタイムの病床管理です。' },
        { q: 'バランス指標とは何ですか？', a: '1つのKPIの改善が他の場所で害を生んでいないかを示す指標 — 救急なら72時間以内の再受診、診察前に帰った患者、安全上の事象です。' }
      ]
    },
    'hc-japan': {
      facts: [
        ['国民皆保険', '国民皆保険。1961年に実現'],
        ['高額療養費制度', '高額療養費：年齢と所得による自己負担の月ごとの上限'],
        ['診療報酬改定', '全国一律の点数表の改定。通常2年ごと'],
        ['オンライン資格確認', '保険資格のオンライン確認。2023年4月から原則義務化'],
        ['マイナ保険証', 'マイナンバーカードを保険証として使う。従来の保険証の新規発行は2024年12月に終了']
      ],
      pitfalls: [
        '自己負担のルールや上限を記憶で引用する：年齢と所得で決まり、時とともに変わる。',
        '日本の病院はすべてデジタルだと思い込む：小さな病院の多くはそうではない。',
        '次の診療報酬改定を予定に入れずにプロジェクトを計画する。',
        '国のDXの期限を任意だと考える：ベンダーのロードマップを左右する。一般的な学習用で、法的・金銭的な助言ではない。'
      ],
      uses: [
        '診療所と小規模病院のクラウド電子カルテの市場規模推定。',
        '全国のデータ共有に向けたFHIRインターフェースの計画。',
        'プロジェクトの前に海外の同僚へ日本の制度を説明する。'
      ],
      interview: [
        { q: '日本の医療保険制度を1分で説明してください。', a: '1961年から、被用者保険、国民健康保険、75歳以上の制度による国民皆保険です。患者は医療機関を自由に選び、自己負担（多くの成人は3割）を月ごとの上限つきで払い、価格は約2年ごとに改定される全国一律の点数表で決まります。' },
        { q: '日本の医療DXを動かしているものは？', a: '国の計画：オンライン資格確認と電子処方箋（2023年）、マイナンバーカードの保険証利用（2024年）、FHIRで記録を共有する全国プラットフォーム、2030年までにほぼすべてで電子カルテという目標 — さらに高齢化と医師の時間外労働の上限。' }
      ]
    },
    'hc-ehr-replace': {
      facts: [
        ['要件定義 → 本番移行', '日本のSIの工程：要件定義、設計、開発、テスト、本番移行（切り替え）'],
        ['突合', '移行したデータが移行元と一致することを件数と抜き取りで証明すること'],
        ['切り替え', '旧システムから新システムへの計画された切り替え。時刻と担当つき'],
        ['Go / No-Go', '本番前の、書面の基準を持つ判定ポイント'],
        ['ハイパーケア', '本番後の最初の数週間の手厚い支援（コマンドセンター、スーパーユーザー）']
      ],
      pitfalls: [
        '「念のため」全部を移行し、大事なものを確認する時間がなくなる。',
        '夜勤やパートの職員への研修が足りない。',
        '切り替えのリハーサルをせず、本番の週末が延びる。',
        'Go/No-Goを診療の責任者ではなくITだけに決めさせる。'
      ],
      uses: [
        '分単位のステップと担当を書いた切り替え手順書。',
        '利用部門の医療者が承認した移行突合レポート。',
        '運営委員会が毎週見直すリスク登録簿。'
      ],
      interview: [
        { q: '古い電子カルテから何を移行しますか？', a: '今の診療に必要なもの：重複を整理したうえで、患者とID、アレルギー、使用中の薬、病名リスト。古い記録と報告書は参照専用ビューアに残し、突合した件数と医療者の確認で移行を証明します。' },
        { q: '本番稼働のリスクをどう減らしますか？', a: '切り替えをリハーサルし、書面のGo/No-Go基準と切り戻し計画を決め、全利用者を職種別に研修し、ダウンタイム用の紙の用紙を準備し、本番の週は予約を減らし、スーパーユーザーとともにコマンドセンターを運営します。' }
      ]
    }
  });
})();
