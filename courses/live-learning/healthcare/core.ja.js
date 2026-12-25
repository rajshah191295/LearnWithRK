/* Healthcare & Hospitals track — Foundations lessons (level 'core'): how a hospital gets paid, patient flow
 * (outpatient, emergency, inpatient), departments and roles.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by their full text with a finder (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not medical or legal advice.
 * CSS: core.css (every class and id prefixed thealthcare-c-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'thealthcare-c-';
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

  /* ======================= 1. How a hospital gets paid ======================= */
  var mnCode = [
    '# 病院はどうやって収入を得るか',
    '病院は診療を提供する：外来、検査、入院、手術',
    '診療を受けるのは患者、費用の大半は他者が払う',
    '',
    '# 誰が払うか',
    '- 保険者（公的・民間）：最大の割合',
    '- 患者：窓口での自己負担',
    '- 国・自治体：補助金と公的制度',
    '',
    '# 青空総合病院の外来1回（架空）',
    '請求 ¥10,000 = 患者 ¥3,000（30%）+ 保険者 ¥7,000',
    '',
    '# 価格の決まり方',
    '- 出来高払い：診療項目ごとに価格',
    '- 1件ごと・1日ごと：診断群ごとに1つの価格',
    '- 日本：全国一律の点数表、1点 = ¥10',
    '',
    '# お金の行き先',
    '- 収益：入院診療が最大',
    '- 人件費は費用全体の約半分',
    '- 利益率は薄い：多くは数パーセント',
    '',
    '# バリューチェーン',
    '受診 → 診断 → 治療 → 退院 → 請求・回収',
    '',
    '# まとめ',
    '診療は一度、支払いは複数の主体がルールに従って行う'
  ];
  var mnAt = finder('hc-money', mnCode);
  var MN_BILL = 10000, MN_COPAY = 30, MN_PT = MN_BILL * MN_COPAY / 100, MN_INS = MN_BILL - MN_PT;
  var MN_POINTS = 1000, MN_YEN_PER_POINT = 10;
  /* one month at Aozora General, ¥ million: [name, value, tone] */
  var MN_REV = [['入院', 600, 'blue'], ['外来', 260, 'green'], ['その他', 40, 'gray']];
  var MN_COST = [['人件費', 486, 'purple'], ['薬剤・材料', 234, 'amber'], ['建物・IT・その他', 162, 'gray']];
  var MN_RT = sum(MN_REV.map(function (r) { return r[1]; })), MN_CT = sum(MN_COST.map(function (r) { return r[1]; }));
  var MN_MARGIN = MN_RT - MN_CT, MN_MPCT = (100 * MN_MARGIN / MN_RT).toFixed(1), MN_STAFF = Math.round(100 * MN_COST[0][1] / MN_CT);
  var MN_CHAIN = [['受診', '予約、紹介、救急車', 'blue'], ['診断', '診察、検査、画像', 'purple'],
    ['治療', '薬、手術、看護', 'green'], ['退院', '自宅、リハビリ、通院', 'amber'], ['請求・回収', '自己負担＋保険請求', 'gray']];
  if (MN_PT !== 3000 || MN_INS !== 7000 || MN_POINTS * MN_YEN_PER_POINT !== MN_BILL || MN_RT !== 900 || MN_CT !== 882 ||
    MN_MARGIN !== 18 || MN_MPCT !== '2.0' || MN_STAFF !== 55) throw new Error('hc-money: data');
  var MN_PX = 0.5, MN_SEGW = 420;
  var MN_SEG_PT = Math.round(MN_SEGW * MN_COPAY / 100);
  var MN_ALL = ['pt', 'hosp', 'ins', 'bh', 'bp', 'bi', 'ffs', 'case', 'pts', 'rh', 'rt', 'ch', 'ct', 'side', 'moral']
    .concat(keys('rl', 3), keys('r', 3), keys('cl', 3), keys('c', 3), keys('v', 5));
  var MN_W = ['w0', 'w1'].concat(keys('vw', 4));
  var MN_FLOW = ['pt', 'hosp', 'ins', 'side'];
  var MN_BILLS = ['bh', 'bp', 'bi'];
  S.push({
    level: 'core', id: 'hc-money', title: '病院はどうやって収入を得るか', pillar: 'ビジネス', file: 'money.md',
    tag: '診療を受けるのは患者ですが、<b>費用の大半は保険者が払い</b>、価格はルールで決まります。',
    code: mnCode.join('\n'),
    html: svg(wire($('w0'), 'M 95 126 L 190 190', { marker: 'none' }) + wire($('w1'), 'M 270 190 L 365 126', { marker: 'none' }) +
        range(4).map(function (k) { return wire($('vw' + k), 'M 230 ' + (88 + k * 66) + ' L 230 ' + (106 + k * 66), {}); }).join('')) +
      I($('pt'), 20, 60, '<b>患者</b><small>診療を受ける</small>', { w: 150, h: 66, cls: P + 'node blue hidden' }) +
      I($('ins'), 290, 60, '<b>保険者</b><small>費用の大半を払う</small>', { w: 150, h: 66, cls: P + 'node purple hidden' }) +
      I($('hosp'), 140, 190, '<b>青空総合病院</b><small>病院 · 300床</small>', { w: 180, h: 70, cls: P + 'node green hidden' }) +
      I($('bh'), 20, 296, f('外来1回 · 請求額 {0}', yen(MN_BILL)), { w: 420, cls: P + 'cap hidden' }) +
      I($('bp'), 20, 324, '<span>' + f('患者 {0}%', MN_COPAY) + '</span><b>' + yen(MN_PT) + '</b>', { w: MN_SEG_PT, h: 52, cls: P + 'seg blue hidden' }) +
      I($('bi'), 20 + MN_SEG_PT, 324, '<span>' + f('保険者 {0}%', 100 - MN_COPAY) + '</span><b>' + yen(MN_INS) + '</b>', { w: MN_SEGW - MN_SEG_PT, h: 52, cls: P + 'seg purple hidden' }) +
      I($('ffs'), 20, 40, hd('出来高払い') + li('<b>項目ごと</b>に価格：診察、検査、X線、薬ごと。') +
        li('項目が増えれば収益も増えるので、件数が増えがち。'), { w: 420, cls: 'card blue hidden' }) +
      I($('case'), 20, 200, hd('1件ごと・1日ごと') + li('<b>診断群</b>（例：人工股関節置換）ごとに1件または1日あたり1つの価格。') +
        li('効率的な診療が報われ、入院が長引くリスクは病院が負う。'), { w: 420, cls: 'card purple hidden' }) +
      I($('pts'), 20, 40, hd('日本 · 全国一律の点数表（診療報酬）') +
        li(f('すべての診療項目に<b>点数</b>の価格があり、1点 = {0}。', yen(MN_YEN_PER_POINT))) +
        li(f('この外来：{0}点 × {1} = <b>{2}</b>。', MN_POINTS.toLocaleString('en-US'), yen(MN_YEN_PER_POINT), yen(MN_BILL))) +
        li('どの病院でも同じ価格。国が通常2年ごとに改定します。'), { w: 420, cls: 'card amber hidden' }) +
      I($('rh'), 20, 50, '青空総合病院 · 1か月の収益（百万円）', { w: 420, cls: P + 'cap hidden' }) +
      I($('ch'), 20, 50, '青空総合病院 · 同じ月の費用（百万円）', { w: 420, cls: P + 'cap hidden' }) +
      MN_REV.map(function (r, k) {
        return I($('rl' + k), 20, 96 + k * 50, r[0], { w: 110, h: 34, cls: P + 'blab hidden' }) +
          I($('r' + k), 140, 96 + k * 50, '<span>' + r[1] + '</span>', { w: Math.max(40, r[1] * MN_PX), h: 34, cls: P + 'bar ' + r[2] + ' hidden' });
      }).join('') +
      MN_COST.map(function (r, k) {
        return I($('cl' + k), 20, 96 + k * 50, r[0], { w: 110, h: 34, cls: P + 'blab hidden' }) +
          I($('c' + k), 140, 96 + k * 50, '<span>' + r[1] + '</span>', { w: Math.max(40, r[1] * MN_PX), h: 34, cls: P + 'bar ' + r[2] + ' hidden' });
      }).join('') +
      I($('rt'), 20, 260, f('総収益：1か月 {0}百万円', MN_RT), { w: 420, cls: P + 'tag blue hidden' }) +
      I($('ct'), 20, 260, f('収益 {0} − 費用 {1} = {2} → 利益率 {3}%', MN_RT, MN_CT, MN_MARGIN, MN_MPCT), { w: 420, cls: P + 'tag red hidden' }) +
      MN_CHAIN.map(function (c, k) {
        return I($('v' + k), 40, 40 + k * 66, '<b>' + (k + 1) + ' · ' + c[0] + '</b><small>' + c[1] + '</small>', { w: 380, h: 48, cls: P + 'node ' + c[2] + ' hidden' });
      }).join('') +
      side('side') +
      moral('moral', '診療は一度 — 支払いは複数の主体がルールに従って行う'),
    steps: [
      { line: mnAt('# 病院はどうやって収入を得るか', '病院は診療を提供する：外来、検査、入院、手術'), say: '病院は<b>診療</b>を提供します：外来、検査、入院、手術。お店と違い、受け取る人が主な支払者ではありません。', run: function (a) {
        a.text($('side'), hd('3つの当事者') + li('<b>患者</b>：診療を受ける。') + li('<b>病院</b>（医療機関）：診療を提供する。') +
          li('<b>保険者</b>（支払側）：費用の大半を払う。'));
        paint(a, MN_ALL, MN_FLOW); wires(a, MN_W, []);
      }, wait: 3600 },
      { line: mnAt('診療を受けるのは患者、費用の大半は他者が払う'), say: '診療は病院から患者へ流れます — でも<b>お金の大半は別のところから来ます</b>。', run: function (a) {
        a.text($('side'), hd('診療は一方向に流れる') + li('医師と看護師が患者を治療します。') +
          li('多くの国では、患者は窓口で<b>一部</b>だけを払います。'));
        paint(a, MN_ALL, MN_FLOW); wires(a, MN_W, ['w0']);
        a.send($('hosp'), $('pt'), '診療');
      }, wait: 3400 },
      { line: mnAt('# 誰が払うか', '- 保険者（公的・民間）：最大の割合', '- 患者：窓口での自己負担', '- 国・自治体：補助金と公的制度'), say: '病院は保険者に<b>請求</b>を送り、保険者が最大の割合を払います。患者は<b>自己負担</b>を払います。', run: function (a) {
        a.text($('side'), hd('誰が払うか') + li('<b>保険者</b>：公的または民間。請求を審査してから最大の割合を払う。') +
          li('<b>患者</b>：窓口で自己負担（決まった割合）を払う。') + li('<b>国・自治体</b>：補助金、公的制度、建物費用の一部。'));
        paint(a, MN_ALL, MN_FLOW); wires(a, MN_W, ['w0', 'w1']);
        a.send($('hosp'), $('ins'), '請求');
        a.later(900, function () { a.send($('ins'), $('hosp'), '支払い'); });
      }, wait: 3800 },
      { line: mnAt('# 青空総合病院の外来1回（架空）', '請求 ¥10,000 = 患者 ¥3,000（30%）+ 保険者 ¥7,000'), say: f('外来1回は{0}です。自己負担{1}%なら、患者は窓口で<b>{2}</b>を払い、保険者は後で<b>{3}</b>を払います。', yen(MN_BILL), MN_COPAY, yen(MN_PT), yen(MN_INS)), run: function (a) {
        a.text($('side'), hd('1つの請求を分ける') + li(f('自己負担{0}% → 患者 {1}。', MN_COPAY, yen(MN_PT))) +
          li(f('残りの{0}% → 保険者 {1}、1〜2か月後に支払い。', 100 - MN_COPAY, yen(MN_INS))) +
          li('だから病院は、収入の大半を常に待つことになります。'));
        paint(a, MN_ALL, MN_FLOW.concat(MN_BILLS)); wires(a, MN_W, ['w0', 'w1']);
        a.send($('pt'), $('hosp'), yen(MN_PT));
        a.later(700, function () { a.send($('ins'), $('hosp'), yen(MN_INS)); });
      }, wait: 4000 },
      { line: mnAt('# 価格の決まり方', '- 出来高払い：診療項目ごとに価格', '- 1件ごと・1日ごと：診断群ごとに1つの価格'), say: '価格はルールに従います：<b>出来高払い</b>は項目ごと、<b>1件ごと・1日ごと</b>は診断群ごとに1つの価格です。', run: function (a) {
        a.text($('side'), hd('価格を決める2つの方法') + li('<b>出来高払い</b>：単純だが件数が報われる。') +
          li('<b>1件・1日ごと</b>：効率が報われ、長引く入院は病院の負担になる。') +
          li('多くの国は両方を組み合わせています。'));
        paint(a, MN_ALL, ['ffs', 'case', 'side']); wires(a, MN_W, []);
        a.flash($('case'));
      }, wait: 4000 },
      { line: mnAt('- 日本：全国一律の点数表、1点 = ¥10'), say: f('日本は<b>全国一律の点数表</b>を使います：すべての項目に点数の価格があり、1点 = {0}です。', yen(MN_YEN_PER_POINT)), run: function (a) {
        a.text($('side'), hd('日本の要点') + li('価格は<b>どこでも同じ</b>。病院は価格ではなく質と受けやすさで競います。') +
          li('多くの急性期病院は、入院について<b>診断群ごとの1日あたり</b>の支払い（DPC）を受けます。') +
          li('2025年時点。細部は改定ごとに変わります。'));
        paint(a, MN_ALL, ['pts', 'side'].concat(MN_BILLS)); wires(a, MN_W, []);
      }, wait: 4000 },
      { line: mnAt('# お金の行き先', '- 収益：入院診療が最大'), say: f('青空総合病院の1か月の収益は{0}百万円。そのうち<b>入院診療</b>が{1}百万円です。', MN_RT, MN_REV[0][1]), run: function (a) {
        a.text($('side'), hd('収益') + li('<b>入院</b>：入院日数、手術、入院中の薬。') +
          li('<b>外来</b>：診察、検査、処方。') + li('<b>その他</b>：健診、個室料、文書料。'));
        paint(a, MN_ALL, ['rh', 'rt', 'side'].concat(keys('rl', 3), keys('r', 3))); wires(a, MN_W, []);
        a.flash($('r0'));
      }, wait: 3800 },
      { line: mnAt('- 人件費は費用全体の約半分', '- 利益率は薄い：多くは数パーセント'), say: f('<b>人件費</b>は費用の{0}%。すべての費用を引くと、残りは{1}百万円だけ：利益率<b>{2}%</b>です。', MN_STAFF, MN_MARGIN, MN_MPCT), run: function (a) {
        a.text($('side'), hd('薄い利益率') + li('診療は人が生み出します：医師、看護師、技師。') +
          li('価格はルールで決まるので、病院は<b>病床と職員をうまく使う</b>ことで成果を上げます。') +
          li('だから患者の流れとKPIがとても大事なのです。'));
        paint(a, MN_ALL, ['ch', 'ct', 'side'].concat(keys('cl', 3), keys('c', 3))); wires(a, MN_W, []);
        a.flash($('ct'));
      }, wait: 4000 },
      { line: mnAt('# バリューチェーン', '受診 → 診断 → 治療 → 退院 → 請求・回収', '# まとめ', '診療は一度、支払いは複数の主体がルールに従って行う'), say: 'バリューチェーンは<b>受診から請求</b>まで続きます。お金が入るのは最後、診療が記録され請求されてからです。', run: function (a) {
        a.text($('side'), hd('バリューチェーン') + li('各ステップが<b>データ</b>を生みます：記録、オーダー、結果、コード。') +
          li('どこかでデータが欠けると、請求は遅れ、査定され、または返戻されます。'));
        paint(a, MN_ALL, keys('v', 5).concat(['side', 'moral'])); wires(a, MN_W, keys('vw', 4));
        range(4).forEach(function (k) { a.later(k * 350, function () { a.send($('v' + k), $('v' + (k + 1)), '▪'); }); });
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Patient flow ======================= */
  var flCode = [
    '# 病院への3つの入り口',
    '外来、救急、入院',
    '',
    '# 外来',
    '- 受付 → 待ち → 診察 → 検査 → 会計',
    '',
    '# ある外来の午前（架空）',
    '- 病院にいた時間は合計140分',
    '- 待ち85分（61%）、診療30分（21%）',
    '- 昔からの冗談：「3時間待ちの3分診療」',
    '',
    '# 救急',
    '- まずトリアージ：重症の人から診る',
    '- 日本はJTAS：5段階、1が最も緊急',
    '- 治療し、帰宅か入院',
    '',
    '# 入院',
    '- 入院 → 病床 → 日々のケア → 退院',
    '- 病床が限られた資源',
    '- 病棟が満床だと救急が待たされる（ボーディング）',
    '',
    '# まとめ',
    '3つの流れは1つのシステム：病床と職員を共有する'
  ];
  var flAt = finder('hc-patient-flow', flCode);
  /* lanes: [label, sub, tone, nodes] */
  var FL_LANES = [
    ['外来', '外来', 'blue', ['受付', '待ち', '診察', '検査', '会計・薬局']],
    ['救急', '救急', 'red', ['到着', 'トリアージ', '治療', '帰宅か入院']],
    ['入院', '入院', 'green', ['入院', '病床', '日々のケア', '退院']]
  ];
  var FL_Y = [30, 105, 180], FL_X0 = 130, FL_DX = 128, FL_NW = 116, FL_NH = 52;
  /* one outpatient morning: [label, minutes, kind] — kind: care | wait | admin */
  var FL_TL = [['受付', 10, 'admin'], ['診察待ち', 55, 'wait'], ['診察', 10, 'care'], ['採血', 15, 'care'],
    ['結果待ち', 30, 'wait'], ['再診察', 5, 'care'], ['会計・薬局', 15, 'admin']];
  var flMin = function (kind) { return sum(FL_TL.filter(function (s) { return s[2] === kind; }).map(function (s) { return s[1]; })); };
  var FL_TOTAL = sum(FL_TL.map(function (s) { return s[1]; })), FL_WAIT = flMin('wait'), FL_CARE = flMin('care'), FL_ADMIN = flMin('admin');
  var FL_WPCT = Math.round(100 * FL_WAIT / FL_TOTAL), FL_CPCT = Math.round(100 * FL_CARE / FL_TOTAL);
  var FL_KTONE = { care: 'green', wait: 'red', admin: 'gray' };
  /* ER arrivals in order: [name, time, JTAS level, tone] */
  var FL_Q = [['患者A', '09:02', 4, 'green'], ['患者B', '09:05', 2, 'red'], ['患者C', '09:07', 3, 'amber']];
  var FL_ORDER = FL_Q.map(function (q, k) { return k; }).sort(function (x, y) { return FL_Q[x][2] - FL_Q[y][2]; });
  /* beds today */
  var FL_BEDS = 300, FL_OCC = 280, FL_ER_ADMIT = 12, FL_PLANNED = 14;
  var FL_FREE = FL_BEDS - FL_OCC, FL_NEED = FL_ER_ADMIT + FL_PLANNED, FL_WAITING = FL_NEED - FL_FREE, FL_OPCT = Math.round(100 * FL_OCC / FL_BEDS);
  var FL_SQ = 30, FL_PER = FL_BEDS / FL_SQ, FL_FILLED = FL_OCC / FL_PER;
  if (FL_TOTAL !== 140 || FL_WAIT !== 85 || FL_CARE !== 30 || FL_ADMIN !== 25 || FL_WPCT !== 61 || FL_CPCT !== 21 ||
    FL_ORDER.join('') !== '120' || FL_FREE !== 20 || FL_NEED !== 26 || FL_WAITING !== 6 || FL_OPCT !== 93 || FL_FILLED !== 28) throw new Error('hc-patient-flow: data');
  var FL_PX = 440 / FL_TOTAL;
  var FL_SEGX = []; (function () { var t = 0; FL_TL.forEach(function (s) { FL_SEGX.push(Math.round(20 + t * FL_PX)); t += s[1]; }); FL_SEGX.push(460); })();
  var flNode = function (l, s) { return 'n' + l + s; };
  var FL_NODES = []; FL_LANES.forEach(function (ln, l) { ln[3].forEach(function (n, s) { FL_NODES.push(flNode(l, s)); }); });
  var flLane = function (l) { return FL_LANES[l][3].map(function (n, s) { return flNode(l, s); }); };
  var FL_LABELS = keys('lb', 3);
  var FL_ALL = FL_NODES.concat(FL_LABELS, keys('t', FL_TL.length), keys('q', 3), keys('bd', FL_SQ),
    ['tlh', 'tll', 'qh', 'bdh', 'bdt', 'note', 'moral']);
  var FL_W = ['wa'];
  var flBase = function (a, onLanes) {
    var on = []; onLanes.forEach(function (l) { on = on.concat(flLane(l)); });
    mark(a, FL_NODES, FL_NODES.filter(function (k) { return on.indexOf(k) < 0; }), 'dim');
    return FL_NODES.concat(FL_LABELS);
  };
  var flQueue = function (a, sorted) {
    FL_Q.forEach(function (q, k) {
      var pos = sorted ? FL_ORDER.indexOf(k) : k;
      a.move($('q' + k), 20 + pos * 148, 290);
    });
  };
  var flNote = function (a, title, html) { a.text($('note'), hd(title) + html); };
  S.push({
    level: 'core', id: 'hc-patient-flow', title: '患者の流れ：外来、救急、入院', pillar: 'フロー', file: 'flow.md',
    tag: '患者は<b>3つの入り口</b>から入ります。流れは病床と職員を共有するので、1つが詰まると他も滞ります。',
    code: flCode.join('\n'),
    html: svg(wire($('wa'), 'M 572 157 C 572 172, 188 166, 188 180', { cls: 'dashed' })) +
      FL_LANES.map(function (ln, l) {
        return I($('lb' + l), 20, FL_Y[l], ln[0] + '<small>' + ln[1] + '</small>', { w: 100, h: FL_NH, cls: P + 'lane hidden' }) +
          ln[3].map(function (n, s) {
            return I($(flNode(l, s)), FL_X0 + s * FL_DX, FL_Y[l], '<b>' + n + '</b>', { w: FL_NW, h: FL_NH, cls: P + 'node ' + ln[2] + ' hidden' });
          }).join('');
      }).join('') +
      I($('tlh'), 20, 252, f('ある外来の午前：病院に{0}分', FL_TOTAL), { w: 440, cls: P + 'cap hidden' }) +
      FL_TL.map(function (s, k) {
        return I($('t' + k), FL_SEGX[k], 280, '<b>' + s[1] + '</b>', { w: FL_SEGX[k + 1] - FL_SEGX[k], h: 46, cls: P + 'seg ' + FL_KTONE[s[2]] + ' hidden' });
      }).join('') +
      I($('tll'), 20, 336, f('待ち{0}分（{1}%） · 診療{2}分（{3}%） · 事務{4}分', FL_WAIT, FL_WPCT, FL_CARE, FL_CPCT, FL_ADMIN), { w: 440, cls: P + 'tag red hidden' }) +
      I($('qh'), 20, 256, '救急の到着順', { w: 440, cls: P + 'cap hidden' }) +
      FL_Q.map(function (q, k) {
        return I($('q' + k), 20 + k * 148, 290, '<i>' + q[2] + '</i><span>' + q[0] + '<br><small>' + q[1] + '</small></span>', { w: 136, h: 50, cls: P + 'pchip ' + q[3] + ' hidden' });
      }).join('') +
      I($('bdh'), 20, 252, f('今日の病床：{1}床中{0}床が使用中（{2}%） · 1マス = {3}床', FL_OCC, FL_BEDS, FL_OPCT, FL_PER), { w: 440, cls: P + 'cap hidden' }) +
      range(FL_SQ).map(function (k) {
        return I($('bd' + k), 20 + (k % 15) * 29, 286 + Math.floor(k / 15) * 26, '', { w: 23, h: 19, cls: P + 'bed ' + (k < FL_FILLED ? 'green' : 'gray ' + P + 'free') + ' hidden' });
      }).join('') +
      I($('bdt'), 20, 346, f('今日の入院{0}人（救急から{1}人） · 空床{2} → {3}人が退院待ち', FL_NEED, FL_ER_ADMIT, FL_FREE, FL_WAITING), { w: 440, cls: P + 'tag amber hidden' }) +
      I($('note'), 480, 250, '', { w: 300, cls: 'card gray ' + P + 'side hidden' }) +
      moral('moral', '3つの流れは1つのシステム：病床と職員を共有する'),
    steps: [
      { line: flAt('# 病院への3つの入り口', '外来、救急、入院'), say: '患者は<b>3つの入り口</b>から来ます：外来、救急外来、そして入院病棟です。', run: function (a) {
        flNote(a, '3つの入り口', li('<b>外来</b>：予定された受診、その日のうちに帰宅。') + li('<b>救急</b>：予定外、いつでも。'));
        paint(a, FL_ALL, flBase(a, []).concat(['note'])); wires(a, FL_W, []);
      }, wait: 3600 },
      { line: flAt('# 外来', '- 受付 → 待ち → 診察 → 検査 → 会計'), say: '<b>外来患者</b>は受付し、待ち、医師の診察を受け、検査をして、会計します — すべて同じ日に。', run: function (a) {
        flNote(a, '外来', li('多くは予約か紹介による受診です。') + li('混んでいる外来では毎朝多くの患者を診ます。'));
        paint(a, FL_ALL, flBase(a, [0]).concat(['note'])); wires(a, FL_W, []);
        range(4).forEach(function (s) { a.later(s * 380, function () { a.send($(flNode(0, s)), $(flNode(0, s + 1)), '●'); }); });
      }, wait: 3800 },
      { line: flAt('# ある外来の午前（架空）', '- 病院にいた時間は合計140分'), say: f('1人の患者を追います：受付から帰るまで<b>{0}分</b>。各ブロックが午前の一部分です。', FL_TOTAL), run: function (a) {
        flNote(a, 'タイムスタンプが物語る', li('受付、呼び出し、検査、会計の時刻は病院のシステムから取れます。'));
        paint(a, FL_ALL, flBase(a, [0]).concat(['note', 'tlh']).concat(keys('t', FL_TL.length))); wires(a, FL_W, []);
      }, wait: 3600 },
      { line: flAt('- 待ち85分（61%）、診療30分（21%）', '- 昔からの冗談：「3時間待ちの3分診療」'), say: f('<b>時間の{0}%は待ち</b>で、診療は{1}%だけ。多くのフロー改善プロジェクトはここを狙います。', FL_WPCT, FL_CPCT), run: function (a) {
        flNote(a, '時間の使われ方', li('<b>赤</b> = 待ち、<b>緑</b> = 診療、灰色 = 事務。') + li('待ち時間の短縮に医師の増員はほとんど要りません：必要なのはよい流れです。'));
        paint(a, FL_ALL, flBase(a, [0]).concat(['note', 'tlh', 'tll']).concat(keys('t', FL_TL.length))); wires(a, FL_W, []);
        a.flash($$(['t1', 't4']));
      }, wait: 4000 },
      { line: flAt('# 救急', '- まずトリアージ：重症の人から診る'), say: '<b>救急外来</b>（ER）には予定外に患者が来ます。まず看護師が<b>トリアージ</b>、つまり各患者の緊急度をすばやく確認します。', run: function (a) {
        flNote(a, '救急', li('徒歩の来院と救急車、昼も夜も。') + li('到着順は診療の順番<b>ではありません</b>。'));
        paint(a, FL_ALL, flBase(a, [1]).concat(['note', 'qh']).concat(keys('q', 3))); wires(a, FL_W, []);
        a.text($('qh'), '救急の到着順');
        flQueue(a, false);
      }, wait: 3800 },
      { line: flAt('- 日本はJTAS：5段階、1が最も緊急'), say: 'トリアージは<b>緊急度</b>で並べます：患者B（レベル2）は、先に来たレベル4の患者Aより先に診察されます。', run: function (a) {
        flNote(a, 'トリアージの尺度', li('日本はカナダのCTASをもとにした5段階の<b>JTAS</b>を使います。') + li('レベルごとに医師の診察までの目標時間があります。'));
        paint(a, FL_ALL, flBase(a, [1]).concat(['note', 'qh']).concat(keys('q', 3))); wires(a, FL_W, []);
        a.text($('qh'), 'トリアージレベル順に診察（1 = 最も緊急）');
        flQueue(a, true);
      }, wait: 3800 },
      { line: flAt('- 治療し、帰宅か入院'), say: '治療後、多くの救急患者は帰宅し、重症の人は病棟に<b>入院</b>します。', run: function (a) {
        flNote(a, '救急は病棟につながる', li(f('今日は救急患者{0}人が病床を必要としています。', FL_ER_ADMIT)) + li('入院は救急と病棟が出会う場所です。'));
        paint(a, FL_ALL, flBase(a, [1, 2]).concat(['note'])); wires(a, FL_W, ['wa']);
        a.send($(flNode(1, 3)), $(flNode(2, 0)), '入院');
      }, wait: 3600 },
      { line: flAt('# 入院', '- 入院 → 病床 → 日々のケア → 退院', '- 病床が限られた資源', '- 病棟が満床だと救急が待たされる（ボーディング）'), say: f('病棟は<b>{0}%埋まっています</b>。{1}人が病床を必要とするのに空きは{2}床だけで、{3}人は誰かが退院するまで救急で待ちます — <b>ボーディング</b>です。', FL_OPCT, FL_NEED, FL_FREE, FL_WAITING), run: function (a) {
        flNote(a, '入院', li('病床が空くのは<b>退院</b>の後だけで、多くは夕方です。') + li('早めの退院が救急のための病床を空けます。'));
        paint(a, FL_ALL, flBase(a, [2]).concat(['note', 'bdh', 'bdt']).concat(keys('bd', FL_SQ))); wires(a, FL_W, []);
        a.flash($('bdt'));
      }, wait: 4200 },
      { line: flAt('# まとめ', '3つの流れは1つのシステム：病床と職員を共有する'), say: '3つの流れは<b>1つのシステム</b>です：病床、職員、検査室、スキャナーを共有します。入り口ごとではなく、端から端まで流れを直します。', run: function (a) {
        flNote(a, '流れで考える', li('受け渡しごとの<b>待ち</b>を測る。') + li('ボトルネックは苦情が出る場所から遠いことが多い。'));
        paint(a, FL_ALL, flBase(a, [0, 1, 2]).concat(['note', 'moral'])); wires(a, FL_W, ['wa']);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Departments and roles ======================= */
  var dpCode = [
    '# 病院は多くのチーム',
    '各部門が患者の道のりの一部を担う',
    '',
    '# 診療科',
    '- 専門分野ごとの医師：内科、外科 …',
    '- 救急部門は徒歩の来院と救急車を受け入れる',
    '',
    '# 中央診療部門',
    '- 検査、放射線、薬剤、リハビリテーション',
    '- すべての診療科を支える',
    '',
    '# 看護部',
    '- 最大のチーム：24時間ベッドサイドにいる',
    '',
    '# 事務部',
    '- 医事課：受付と会計',
    '- 診療情報管理とITがデータを正しく保つ',
    '',
    '# 1人の患者、多くの部門',
    '救急 → 検査 → 放射線 → 循環器 → 病棟 → 薬剤 → 会計',
    '',
    '# 青空総合病院の職員（架空）',
    '- 職員500人、看護師が56%',
    '',
    '# まとめ',
    '診療はリレー：うまくいかないのは受け渡しのところ'
  ];
  var dpAt = finder('hc-departments', dpCode);
  /* groups: [title, Japanese, tone, x, y, [departments]] */
  var DP_G = [
    ['診療科', '診療科', 'blue', 20, 40, ['内科', '外科', '小児科', '救急']],
    ['中央診療部門', '中央診療部門', 'purple', 240, 40, ['検査部', '放射線部', '薬剤部', 'リハビリ']],
    ['看護部', '看護部', 'green', 20, 206, ['病棟', '外来', '手術室', 'ICU']],
    ['事務部', '事務部', 'amber', 240, 206, ['医事課', '診療情報管理', 'IT', '経理・人事']]
  ];
  var dpD = function (g) { return range(4).map(function (j) { return 'd' + (g * 4 + j); }); };
  var DP_DEPTS = [].concat(dpD(0), dpD(1), dpD(2), dpD(3));
  /* one patient's path (department index) and what happens there */
  var DP_PATH = [[3, '胸痛'], [4, '血液検査'], [5, '胸部CT'], [0, '循環器内科'], [8, '病棟に入院'], [6, '薬'], [12, '会計'], [13, 'コーディング']];
  var DP_STAFF = [['医師', 60, 'blue'], ['看護師', 280, 'green'], ['薬剤師', 12, 'purple'], ['検査・放射線', 40, 'amber'],
    ['療法士', 25, 'gray'], ['事務・その他', 83, 'red']];
  var DP_TOTAL = sum(DP_STAFF.map(function (s) { return s[1]; })), DP_NPCT = Math.round(100 * DP_STAFF[1][1] / DP_TOTAL);
  if (DP_TOTAL !== 500 || DP_NPCT !== 56 || DP_PATH.length !== 8 || DP_DEPTS.length !== 16) throw new Error('hc-departments: data');
  var DP_ALL = keys('g', 4).concat(DP_DEPTS, keys('sl', 6), keys('s', 6), ['sh', 'st', 'side', 'moral']);
  var DP_GRID = keys('g', 4).concat(DP_DEPTS);
  var dpOn = function (a, on) { mark(a, DP_DEPTS, on, 'on'); mark(a, DP_DEPTS, DP_DEPTS.filter(function (k) { return on.indexOf(k) < 0; }), 'dim'); };
  S.push({
    level: 'core', id: 'hc-departments', title: '病院の部門と役割', pillar: '組織', file: 'departments.md',
    tag: '病院は<b>多くのチーム</b> — 診療、支援、看護、事務 — が1人の患者を受け渡していく場所です。',
    code: dpCode.join('\n'),
    html: DP_G.map(function (g, gi) {
      return I($('g' + gi), g[3], g[4], hd(g[0] + '<small>' + g[1] + '</small>'), { w: 210, h: 156, cls: 'card ' + g[2] + ' ' + P + 'grp hidden' }) +
        g[5].map(function (d, j) {
          return I($('d' + (gi * 4 + j)), g[3] + 8 + (j % 2) * 100, g[4] + 54 + Math.floor(j / 2) * 50, '<b>' + d + '</b>', { w: 94, h: 42, cls: P + 'node ' + P + 'dept ' + g[2] + ' hidden' });
        }).join('');
    }).join('') +
      I($('sh'), 20, 40, '青空総合病院 · 職種別の職員数（人）', { w: 420, cls: P + 'cap hidden' }) +
      DP_STAFF.map(function (s, k) {
        return I($('sl' + k), 20, 76 + k * 44, s[0], { w: 110, h: 32, cls: P + 'blab hidden' }) +
          I($('s' + k), 140, 76 + k * 44, '<span>' + s[1] + '</span>', { w: Math.max(36, s[1]), h: 32, cls: P + 'bar ' + s[2] + ' hidden' });
      }).join('') +
      I($('st'), 20, 346, f('職員合計{0}人 · 看護師{1}%', DP_TOTAL, DP_NPCT), { w: 420, cls: P + 'tag green hidden' }) +
      side('side') +
      moral('moral', '診療はリレー：うまくいかないのは受け渡しのところ'),
    steps: [
      { line: dpAt('# 病院は多くのチーム', '各部門が患者の道のりの一部を担う'), say: '病院は1つのチームではなく、部門の<b>4つのグループ</b>で、それぞれが患者の道のりの一部を担います。', run: function (a) {
        a.text($('side'), hd('4つのグループ') + li('<b>診療</b>：専門分野ごとの医師。') + li('<b>支援</b>：検査、画像、薬。') +
          li('<b>看護</b>：ベッドサイドのケア。') + li('<b>事務</b>：お金、記録、IT。'));
        paint(a, DP_ALL, keys('g', 4).concat(['side'])); dpOn(a, []);
      }, wait: 3600 },
      { line: dpAt('# 診療科', '- 専門分野ごとの医師：内科、外科 …'), say: '<b>診療科</b>は医師を専門分野ごとにまとめます。各科が患者の診断と治療計画を担います。', run: function (a) {
        a.text($('side'), hd('診療科') + li('300床の病院なら15〜25の診療科があることもあります。') +
          li('<b>主治医</b>が計画を決め、オーダーを出します。'));
        paint(a, DP_ALL, DP_GRID.concat(['side'])); dpOn(a, dpD(0));
      }, wait: 3600 },
      { line: dpAt('- 救急部門は徒歩の来院と救急車を受け入れる'), say: '<b>救急部門</b>は閉まらない入り口です：徒歩の来院と救急車を昼夜受け入れます。', run: function (a) {
        a.text($('side'), hd('救急') + li('まず状態を安定させ、それから専門科に引き継ぎます。') +
          li('日本では救急病院を提供できる医療の水準で区分しています。'));
        paint(a, DP_ALL, DP_GRID.concat(['side'])); dpOn(a, ['d3']);
        a.flash($('d3'));
      }, wait: 3400 },
      { line: dpAt('# 中央診療部門', '- 検査、放射線、薬剤、リハビリテーション', '- すべての診療科を支える'), say: '<b>中央診療部門</b> — 検査、放射線、薬剤、リハビリ — はすべての診療科を支えます。医師の<b>オーダー</b>で動きます。', run: function (a) {
        a.text($('side'), hd('中央診療部門') + li('<b>検査部</b>：血液・尿の検査。') + li('<b>放射線部</b>：X線、CT、MRI。') +
          li('<b>薬剤部</b>：薬を確認して調剤。') + li('<b>リハビリ</b>：理学療法と作業療法。'));
        paint(a, DP_ALL, DP_GRID.concat(['side'])); dpOn(a, dpD(1));
      }, wait: 3800 },
      { line: dpAt('# 看護部', '- 最大のチーム：24時間ベッドサイドにいる'), say: '<b>看護部</b>は最大のチームです。看護師は交代制で24時間患者のそばにいて、ほとんどのオーダーを実施します。', run: function (a) {
        a.text($('side'), hd('看護部') + li('病棟看護師は薬を投与し、バイタルサインを測り、変化を見守ります。') +
          li('申し送りで患者を次の看護師に引き継ぎます。'));
        paint(a, DP_ALL, DP_GRID.concat(['side'])); dpOn(a, dpD(2));
      }, wait: 3600 },
      { line: dpAt('# 事務部', '- 医事課：受付と会計', '- 診療情報管理とITがデータを正しく保つ'), say: '<b>事務部</b>はお金とデータを正しく保ちます：受付と会計（医事課）、診療情報管理、IT、経理、人事。', run: function (a) {
        a.text($('side'), hd('事務部') + li('<b>医事課</b>：受付、会計、保険請求。') +
          li('<b>診療情報管理</b>：コーディングと記録の品質。') + li('<b>IT</b>：電子カルテとその周りのすべてのシステム。'));
        paint(a, DP_ALL, DP_GRID.concat(['side'])); dpOn(a, dpD(3));
      }, wait: 3800 },
      { line: dpAt('# 1人の患者、多くの部門', '救急 → 検査 → 放射線 → 循環器 → 病棟 → 薬剤 → 会計'), say: '胸痛の患者を1人追います：<b>8つの部門</b>が関わり、次々に受け渡していきます。', run: function (a) {
        a.text($('side'), hd('森さん、58歳、胸痛') + li(DP_PATH.map(function (p) { return p[1]; }).join(' → ')) +
          li('受け渡しのたびに<b>情報</b>が渡ります：オーダー、結果、記録。'));
        paint(a, DP_ALL, DP_GRID.concat(['side'])); dpOn(a, DP_PATH.map(function (p) { return 'd' + p[0]; }));
        range(DP_PATH.length - 1).forEach(function (k) { a.later(k * 330, function () { a.send($('d' + DP_PATH[k][0]), $('d' + DP_PATH[k + 1][0]), '●'); }); });
      }, wait: 4200 },
      { line: dpAt('# 青空総合病院の職員（架空）', '- 職員500人、看護師が56%'), say: f('青空総合病院の職員は{0}人。<b>看護師が{1}%</b>で、医師は{2}人だけです。', DP_TOTAL, DP_NPCT, DP_STAFF[0][1]), run: function (a) {
        a.text($('side'), hd('職員の構成') + li('人員配置の基準（例：患者あたりの看護師数）は病院の収入にも影響します。') +
          li('ITシステムはまず<b>看護師</b>に使いやすくなければなりません：最もよく使うからです。'));
        paint(a, DP_ALL, keys('sl', 6).concat(keys('s', 6), ['sh', 'st', 'side'])); dpOn(a, []);
        a.flash($('s1'));
      }, wait: 3800 },
      { line: dpAt('# まとめ', '診療はリレー：うまくいかないのは受け渡しのところ'), say: '診療は<b>リレー</b>です。誤りや遅れの多くは受け渡しで起きるので、よいシステムは受け渡しを明確にします。', run: function (a) {
        a.text($('side'), hd('ITにとって大事な理由') + li('部門ごとにシステムはあっても、<b>患者の記録</b>は1つでなければなりません。') +
          li('次のレベル：電子カルテ、オーダー、結果。'));
        paint(a, DP_ALL, DP_GRID.concat(['side', 'moral'])); dpOn(a, DP_PATH.map(function (p) { return 'd' + p[0]; }));
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hc-money': {
      facts: [
        ['医療機関（提供者）', '診療を提供する側：病院、診療所、薬局'],
        ['支払側', '費用の大半を払う側：公的・民間の保険者、または国'],
        ['自己負担', '患者が窓口で払う分（定額または割合）'],
        ['出来高払い', '診療項目ごとの価格。単純だが件数が報われる'],
        ['1件ごと / 1日ごと', '診断群ごとに1入院または1日あたり1つの価格（例：米国のDRG、日本のDPC）']
      ],
      pitfalls: [
        '患者が収入の主な顧客だと考える：ほとんどの制度では支払側のルールが価格を決めます。',
        '遅れを忘れる：保険者が払うのは診療の数週間後なので、資金繰りの計画が必要です。',
        '「件数が多いほどよい」と考える：1件ごとの支払いでは入院が長引くと赤字になりえます。',
        '他国の価格やルールを日本に当てはめる：点数表や自己負担は国ごとに違い、時とともに変わります。'
      ],
      uses: [
        '月の締めまでに請求データをそろえる必要がある理由をITチームに説明する。',
        'プロジェクトの価値を見積もる：利益率が約2%なら、病床利用1%の改善が大きい。',
        '病院の年次報告を読む：入院・外来別の収益と人件費率。'
      ],
      interview: [
        { q: '病院には誰が払い、価格はどう決まりますか？', a: '主に保険者（公的・民間）、加えて患者の自己負担と一部の公費です。価格はルールで決まります：項目ごとの出来高払い、または診断群ごとに1件・1日あたり1つの価格。日本は点数による全国一律の点数表を使います。' },
        { q: '病院の利益率はなぜ薄いのですか？', a: '価格は支払側が決め、費用 — 主に人件費 — は高く削りにくいからです。成果は主に病床・職員・設備をうまく使うことで上がります。' }
      ]
    },
    'hc-patient-flow': {
      facts: [
        ['外来', '宿泊しない診療：予定された受診、検査、処方'],
        ['入院', '少なくとも1泊、病床が必要な診療'],
        ['トリアージ', '救急患者を到着順ではなく緊急度で並べるすばやい確認'],
        ['JTAS', '日本の緊急度判定支援システム：5段階、カナダのCTASがもと'],
        ['ボーディング', '空床がなく、入院が決まった患者が救急で待つこと']
      ],
      pitfalls: [
        '本当のボトルネックが他（多くは病床）にあるのに、1つの部門の列だけを直す。',
        '平均だけを測る：ごく一部の非常に長い待ちが最もこたえる。',
        '夕方に退院させ、救急が満杯になった後に病床が空く。',
        'トリアージの順番を不公平と扱う：安全のルールであり、患者への説明が必要。'
      ],
      uses: [
        '受付から会計までのタイムスタンプを並べ、外来患者がどこで待つかを見つける。',
        '空床、清掃中、退院予定の病床を示すベッドボード。',
        '正午前の退院を計画し、救急の入院患者が早く病床に入れるようにする。'
      ],
      interview: [
        { q: 'ボーディングとは何で、なぜ問題なのですか？', a: '入院が決まった患者が救急で病床を待つことです。救急の場所がふさがり、新しい患者が長く待ちます。解決策は多くの場合救急ではなく病棟側（早めの退院、病床管理）にあります。' },
        { q: '外来患者がどこで時間を失っているかをどう見つけますか？', a: '各ステップ（受付、呼び出し、検査、結果、会計）のタイムスタンプを取り、ステップごとに待ちと診療の時間を計算し、最大の待ちとそのばらつきを見ます。' }
      ]
    },
    'hc-departments': {
      facts: [
        ['診療科（しんりょうか）', '診療科：専門分野ごとにまとめた医師'],
        ['中央診療部門', '中央診療部門：検査、放射線、薬剤、リハビリ、手術室'],
        ['看護部（かんごぶ）', '看護部門。通常、最大の職員グループ'],
        ['医事課（いじか）', '医事：受付、会計、保険請求'],
        ['主治医（しゅじい）', '患者の計画に責任を持つ担当医']
      ],
      pitfalls: [
        '医師だけを中心にシステムを設計する：看護師や事務職員のほうがずっと多く使う。',
        'ある部門が他部門のしたことを知っていると思い込む：受け渡しには明確な情報が必要。',
        '人員配置やシステム停止の計画で夜間・週末の勤務を無視する。',
        'ITプロジェクトで診療情報管理や医事課を忘れる — データ品質の担い手です。'
      ],
      uses: [
        '病院のITプロジェクトで誰に話を聞くかを決める：患者の道のりにいるすべてのグループ。',
        'オーダーシステムがなぜ検査・放射線・薬剤・看護に同時に関わるかを説明する。',
        '1人の患者の道のりを部門をまたいで描き、受け渡しの遅れを見つける。'
      ],
      interview: [
        { q: '病院の部門の主なグループを挙げてください。', a: '診療科（専門分野）、中央診療部門（検査、放射線、薬剤、リハビリ）、看護、事務（医事・会計、診療情報管理、IT、経理、人事）です。' },
        { q: '病院で受け渡しが大事なのはなぜですか？', a: '患者は多くのチームを通り、受け渡しのたびに情報や時間が失われえます。1つの共有記録にある明確なオーダー、結果、記録が受け渡しを安全にします。' }
      ]
    }
  });
})();
