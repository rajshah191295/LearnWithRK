/* How to Learn a New Domain Fast track: Advanced lessons (level 'adv'):
 * KPIs and how they are computed, regulations and risks, finding where IT and AI can help,
 * validating your understanding.
 * Running example: Hoshi Foods (a regional food wholesaler in Osaka) and its vendor Sakura Systems
 * (Aya, team lead; Ken, developer). People, companies and figures are fictional examples.
 * Laws and rules are described as of 2026, in outline only: general education, not legal or tax advice.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step finds its note lines by their FULL
 * text (at(...) throws if a line is missing, and identical strings translate identically).
 * Every step paints its full end state from a visibility table (VIS: key -> [first step, last step]),
 * so a deep link lands on the same picture as playback. Every class and id starts with tlearnadoma-a-
 * (CSS: advanced.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tlearnadoma-a-';
  var TONES = 'gray blue green red amber purple';

  var ids = function (keys) { return keys.split(' ').map(function (k) { return P + k; }).join(' '); };
  var tone = function (a, keys, t) { a.rm(ids(keys), TONES); a.add(ids(keys), t); };
  var vis = function (a, k, table) {
    Object.keys(table).forEach(function (key) {
      var r = table[key];
      if (k >= r[0] && k <= r[1]) a.show(P + key); else a.hide(P + key);
    });
  };
  var onIf = function (a, cond, keys, cls) { a[cond ? 'add' : 'rm'](ids(keys), cls); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var j = lines.indexOf(arguments[k]);
        if (j < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(j);
      }
      return out;
    };
  };
  var moral = function (key, text) { return I(P + key, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var steps = function (list, paint) {
    return list.map(function (s, k) {
      return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { paint(a, k); } };
    });
  };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var pct = function (a, b) { return Math.round(a / b * 100); };

  var S = [];

  /* ======================= 1. KPIs and How They Are Computed ======================= */
  var N1 = [
    '# KPI とその計算方法',
    'KPI は数字ではなく、計算式である',
    '',
    '# 同じ名前、二つの数字',
    '- 営業：充足率 94%',
    '- 倉庫：充足率 98%',
    '',
    '# 四つのことを聞く',
    '- 分子：何を数えるか？',
    '- 分母：何に対してか？',
    '- 期間：どの日か？',
    '- ソース：どのシステムやシートか？',
    '',
    '# 二つのレシピ',
    '- 行充足率：1,880 ÷ 2,000 行 = 94%',
    '- 数量充足率：49,000 ÷ 50,000 個 = 98%',
    '- 顧客が感じるのは行充足率',
    '',
    '# その他の主要 KPI',
    '- 粗利率：(400 − 340) ÷ 400 = 15%',
    '- 在庫日数：170 ÷ 340 × 30 = 15 日',
    '- 定時配送率：8,640 ÷ 9,000 = 96%',
    '',
    '# まとめ',
    '- 数字ではなく、計算式を聞く'
  ];
  var at1 = finder(N1, 'kpis-computed');
  var LINES = { ordered: 2000, full: 1880 }, UNITS = { ordered: 50000, shipped: 49000 };
  var SALES = 400, COGS = 340, INV = 170, DAYS = 30; /* ¥M for one month */
  var DELIV = { all: 9000, onTime: 8640 };
  var LFR = pct(LINES.full, LINES.ordered), UFR = pct(UNITS.shipped, UNITS.ordered);
  var GM = pct(SALES - COGS, SALES), DOS = INV / COGS * DAYS, TURN = COGS / INV, OTD = pct(DELIV.onTime, DELIV.all);
  if (LFR !== 94 || UFR !== 98 || GM !== 15 || DOS !== 15 || TURN !== 2 || OTD !== 96 || SALES * 12 !== 4800)
    throw new Error('kpis-computed: data drifted');
  var RECIPES = [
    ['…', '…', '…', '…'],
    ['全量出荷した行', '受注した行', '月〜日、先週', '受注システム'],
    ['出荷数量', '受注数量', '月〜日、先週', 'WMS']
  ];
  var row = function (key, label) { return '<div class="field"><i>' + label + '</i><b id="' + P + key + '">…</b></div>'; };
  var bar = function (key, label, a, b, p) {
    return '<div class="tlearnadoma-a-bar" id="' + P + key + '"><div class="tlearnadoma-a-bl"><span>' + label + '</span><b>' + num(a) + ' ÷ ' + num(b) + ' = ' + p + '%</b></div>' +
      '<div class="tlearnadoma-a-tk"><i id="' + P + key + 'f"></i></div></div>';
  };
  var V1 = {
    dash: [0, 4], rcp: [1, 4], bars: [2, 4], gl: [4, 4], gm: [5, 7], dos: [6, 7], tbl: [7, 7], m1: [8, 8]
  };
  var paint1 = function (a, k) {
    vis(a, k, V1);
    var r = RECIPES[k === 2 ? 1 : k >= 3 ? 2 : 0];
    ['rn', 'rd', 'rp', 'rs'].forEach(function (key, j) { a.text(P + key, r[j]); });
    a.text(P + 'rh', k === 2 ? '営業のレシピ' : k >= 3 ? '倉庫のレシピ' : 'KPI のレシピ');
    tone(a, 'rcp', k === 2 ? 'blue' : k >= 3 ? 'purple' : 'gray');
    a.css(P + 'b0f', 'width', (k >= 2 ? LFR : 0) + '%');
    a.css(P + 'b1f', 'width', (k >= 3 ? UFR : 0) + '%');
    onIf(a, k === 0, 'ds dw', 'glow');
    if (k === 1) a.flash(P + 'rcp');
    if (k === 4) a.flash(P + 'gl');
    if (k === 5) a.flash(P + 'gmv');
    if (k === 6) a.flash(P + 'dosv');
  };
  S.push({
    level: 'adv', id: 'kpis-computed', title: 'KPI とその計算方法', pillar: '数字', file: 'kpis-computed.md',
    tag: '二つのチームが違う<b>充足率</b>を報告します。どちらも正しく、使っている<b>計算式</b>が違うのです。',
    code: N1.join('\n'),
    html:
      I(P + 'dash', 20, 20, '<div class="hd">週次レポート · 充足率</div>' +
        '<div class="field" id="' + P + 'ds"><i>営業</i><b>' + LFR + '%</b></div>' +
        '<div class="field" id="' + P + 'dw"><i>倉庫</i><b>' + UFR + '%</b></div>', { w: 360, cls: 'card amber hidden' }) +
      I(P + 'rcp', 20, 150, '<div class="hd" id="' + P + 'rh"></div>' + row('rn', '分子') + row('rd', '分母') + row('rp', '期間') + row('rs', 'ソース'),
        { w: 360, cls: 'card gray hidden' }) +
      I(P + 'bars', 400, 20, '<div class="hd">同じ週、二つの計算式</div>' +
        bar('b0', '行充足率', LINES.full, LINES.ordered, LFR) + bar('b1', '数量充足率', UNITS.shipped, UNITS.ordered, UFR), { w: 380, cls: 'card blue hidden' }) +
      I(P + 'gl', 400, 230, '<div class="hd">用語集：二つの名前</div><div class="tlearnadoma-a-sm">行充足率 = 顧客が感じるもの：1品欠けると電話が1本来る。</div>' +
        '<div class="tlearnadoma-a-sm">数量充足率 = 倉庫が動かす量。</div>', { w: 380, cls: 'card green hidden' }) +
      I(P + 'gm', 20, 20, '<div class="hd">粗利率 · 11月</div>' +
        '<div class="field"><i>売上</i><b>¥' + SALES + 'M</b></div><div class="field"><i>売上原価</i><b>¥' + COGS + 'M</b></div>' +
        '<div class="tlearnadoma-a-res" id="' + P + 'gmv">(' + SALES + ' − ' + COGS + ') ÷ ' + SALES + ' = <b>' + GM + '%</b></div>', { w: 370, cls: 'card blue hidden' }) +
      I(P + 'dos', 410, 20, '<div class="hd">在庫日数 · 11月</div>' +
        '<div class="field"><i>平均在庫(原価)</i><b>¥' + INV + 'M</b></div><div class="field"><i>売上原価</i><b>¥' + COGS + 'M</b></div>' +
        '<div class="tlearnadoma-a-res" id="' + P + 'dosv">' + INV + ' ÷ ' + COGS + ' × ' + DAYS + ' = <b>' + DOS + ' 日</b></div>', { w: 370, cls: 'card purple hidden' }) +
      I(P + 'tbl', 20, 200, '<div class="hd">KPI シート · Hoshi Foods</div>' + [
        ['行充足率', '全量出荷行 ÷ 受注行', LFR + '%'],
        ['粗利率', '(売上 − 売上原価) ÷ 売上', GM + '%'],
        ['在庫日数', '平均在庫 ÷ 売上原価 × 日数', DOS + ' 日'],
        ['定時配送率', '時間内の配送 ÷ 全配送', OTD + '%']
      ].map(function (t) { return '<div class="tlearnadoma-a-kr"><b>' + t[0] + '</b><span>' + t[1] + '</span><em>' + t[2] + '</em></div>'; }).join(''),
        { w: 760, cls: 'card green hidden' }) +
      moral('m1', '数字ではなく、計算式を聞く'),
    steps: steps([
      [at1('# KPI とその計算方法', '# 同じ名前、二つの数字', '- 営業：充足率 94%', '- 倉庫：充足率 98%'), '週次会議で、営業は<b>充足率 94%</b> と報告します。倉庫は 98% です。同じ名前、同じ週です。', 3800],
      [at1('KPI は数字ではなく、計算式である', '# 四つのことを聞く', '- 分子：何を数えるか？', '- 分母：何に対してか？', '- 期間：どの日か？', '- ソース：どのシステムやシートか？'), 'Ken は各 KPI について四つのことを聞きます。<b>分子</b>、<b>分母</b>、期間、そしてソースです。', 3800],
      [at1('# 二つのレシピ', '- 行充足率：1,880 ÷ 2,000 行 = 94%'), '営業は全量出荷した<b>受注行</b>を数えます：2,000 行のうち 1,880 行 = 94% です。', 3600],
      [at1('- 数量充足率：49,000 ÷ 50,000 個 = 98%'), '倉庫は<b>個数</b>を数えます：50,000 個のうち 49,000 個 = 98% です。どちらの数字も正しいのです。', 3600],
      [at1('- 顧客が感じるのは行充足率'), '用語集で二つの名前を付けます。顧客が感じるのは<b>行充足率</b>です。1品欠けると電話が1本来ます。', 3800],
      [at1('# その他の主要 KPI', '- 粗利率：(400 − 340) ÷ 400 = 15%'), '11月の<b>粗利率</b>：売上 ¥400M、売上原価 ¥340M なので、(400 − 340) ÷ 400 = 15% です。', 3800],
      [at1('- 在庫日数：170 ÷ 340 × 30 = 15 日'), '<b>在庫日数</b>：平均在庫 ¥170M ÷ 売上原価 ¥340M × 30 日 = 棚にある売上 15 日分です。', 4000],
      [at1('- 定時配送率：8,640 ÷ 9,000 = 96%'), 'Ken はすべての KPI を1枚のシートにまとめます。名前、<b>計算式</b>、今月の値を書き、報告する人と確認します。', 3800],
      [at1('# まとめ', '- 数字ではなく、計算式を聞く'), '数字ではなく、<b>計算式</b>を聞きましょう。', 3200]
    ], paint1)
  });

  /* ======================= 2. Regulations and Risks ======================= */
  var N2 = [
    '# 法規制とリスク',
    'ルールは顧客と同じくらい業務を形づくる',
    '(2026年時点の概要。法的助言ではありません)',
    '',
    '# ルールを業務に当てはめる',
    '- 食品衛生：HACCP に沿った衛生管理、温度記録',
    '- 表示と期限：安全な古い在庫から出荷',
    '- リコール：どのロットがどの顧客に行ったか把握',
    '- 請求書：日本のインボイス制度(2023年10月から)',
    '- 顧客の連絡先：個人情報保護法(APPI)の個人情報',
    '',
    '# 数字で見る請求書のルール',
    '- 食品 8%：¥100,000 → 税 ¥8,000',
    '- ビール 10%：¥20,000 → 税 ¥2,000',
    '- 登録番号と税率ごとの合計',
    '',
    '# リスク登録簿',
    '- スコア = 発生可能性 × 影響度(各 1–5)',
    '- 上位：税率の誤り(12)、ロット追跡不可(10)',
    '- 上位リスクは要件とテストにする',
    '',
    '# まとめ',
    '- ルールに見つかる前に、ルールを見つける'
  ];
  var at2 = finder(N2, 'regulations-risks');
  var STEPS2 = ['受注', 'ピッキング', '出荷', '納品', '請求', '回収'];
  var COLX = function (j) { return 20 + j * 127; };
  /* rule chips: [key, first column, columns spanned, row, text] */
  var RULES = [
    ['r0', 1, 2, 0, '食品衛生(HACCP)· 温度記録'],
    ['r1', 1, 1, 1, '表示 · 期限'],
    ['r2', 2, 2, 1, 'リコール：ロット → 顧客'],
    ['r3', 4, 1, 0, 'インボイス'],
    ['r4', 0, 1, 0, '個人情報(APPI)']
  ];
  var TAX = [['食品', 100000, 8], ['ビール', 20000, 10]];
  var taxOf = function (t) { return t[1] * t[2] / 100; };
  var TAX_TOTAL = TAX.reduce(function (s, t) { return s + taxOf(t); }, 0);
  var NET = TAX.reduce(function (s, t) { return s + t[1]; }, 0);
  /* risks: [label, likelihood, impact] */
  var RISKS = [['請求書の税率の誤り', 3, 4], ['リコール時にロットを追えない', 2, 5], ['温度記録の欠落', 3, 3], ['期限切れ商品の出荷', 2, 4], ['顧客データの漏えい', 1, 5]];
  var score = function (r) { return r[1] * r[2]; };
  var SC = RISKS.map(score);
  if (TAX_TOTAL !== 10000 || NET + TAX_TOTAL !== 130000 || SC.join() !== '12,10,9,8,5' || STEPS2.length !== 6)
    throw new Error('regulations-risks: data drifted');
  var heat = function (s) { return s >= 10 ? 'red' : s >= 6 ? 'amber' : 'green'; };
  var CELL = 30;
  var matrix = function () {
    var h = '';
    for (var imp = 5; imp >= 1; imp--) {
      for (var li = 1; li <= 5; li++) {
        var hit = -1;
        RISKS.forEach(function (r, j) { if (r[1] === li && r[2] === imp) hit = j; });
        h += '<div class="tlearnadoma-a-cell ' + heat(li * imp) + '">' + (hit >= 0 ? '<i class="tlearnadoma-a-dot" id="' + P + 'd' + hit + '">' + (hit + 1) + '</i>' : '') + '</div>';
      }
    }
    return '<div class="tlearnadoma-a-mx" style="grid-template-columns:repeat(5,' + CELL + 'px);grid-auto-rows:' + CELL + 'px">' + h + '</div>';
  };
  var V2 = {
    s0: [0, 8], s1: [0, 8], s2: [0, 8], s3: [0, 8], s4: [0, 8], s5: [0, 8],
    r0: [1, 7], r1: [2, 7], r2: [3, 7], r3: [4, 7], r4: [5, 7],
    inv: [4, 5], risk: [6, 7], top: [7, 7], m2: [8, 8]
  };
  var paint2 = function (a, k) {
    vis(a, k, V2);
    var hot = [null, [1, 2], [1, 2], [2, 3], [4], [0], null, null, null][k] || [];
    STEPS2.forEach(function (s, j) { tone(a, 's' + j, hot.indexOf(j) >= 0 ? 'amber' : 'blue'); });
    onIf(a, k >= 6, 'risk', 'tlearnadoma-a-live');
    onIf(a, k === 7, 'd0 d1', 'tlearnadoma-a-big');
    if (k >= 1 && k <= 5) a.flash(P + 'r' + (k - 1));
    if (k === 4) a.flash(P + 'invt');
  };
  S.push({
    level: 'adv', id: 'regulations-risks', title: '法規制とリスク', pillar: 'ルール', file: 'regulations-risks.md',
    tag: '業務の各ステップに<b>ルール</b>を当てはめ、<b>リスク</b>を採点します：発生可能性 × 影響度。',
    code: N2.join('\n'),
    html:
      STEPS2.map(function (s, j) { return I(P + 's' + j, COLX(j), 20, s, { w: 120, cls: 'tlearnadoma-a-step blue hidden' }); }).join('') +
      RULES.map(function (r) {
        return I(P + r[0], COLX(r[1]), 70 + r[3] * 50, r[4], { w: r[2] * 127 - 7, cls: 'tlearnadoma-a-rule hidden' });
      }).join('') +
      I(P + 'inv', 20, 180, '<div class="hd">請求書 · Café Mori</div>' +
        '<div class="tlearnadoma-a-sm">登録番号 T1234567890123(例)</div>' +
        TAX.map(function (t) {
          return '<div class="tlearnadoma-a-kr2"><span>' + t[0] + ' · ' + t[2] + '%</span><span>¥' + num(t[1]) + '</span><b>¥' + num(taxOf(t)) + '</b></div>';
        }).join('') +
        '<div class="tlearnadoma-a-kr2 tlearnadoma-a-tot" id="' + P + 'invt"><span>税込合計</span><span>¥' + num(NET) + '</span><b>¥' + num(NET + TAX_TOTAL) + '</b></div>',
        { w: 380, cls: 'card amber hidden' }) +
      I(P + 'risk', 430, 180, '<div class="hd">リスク登録簿</div><div class="tlearnadoma-a-rk">' +
        '<div class="tlearnadoma-a-ax"><span>影響度 ↑</span>' + matrix() + '<span class="tlearnadoma-a-axx">発生可能性 →</span></div>' +
        '<ol class="tlearnadoma-a-ol">' + RISKS.map(function (r, j) { return '<li>' + r[0] + ' <b>' + SC[j] + '</b></li>'; }).join('') + '</ol></div>',
        { w: 350, cls: 'card gray hidden' }) +
      I(P + 'top', 20, 180, '<div class="hd">上位リスク → 要件</div>' +
        '<div class="tlearnadoma-a-sm"><b>1</b> 請求書の全明細に税率、8% / 10% 混在のテスト付き</div>' +
        '<div class="tlearnadoma-a-sm"><b>2</b> 全出荷にロット番号、リコール訓練付き</div>', { w: 380, cls: 'card red hidden' }) +
      moral('m2', 'ルールに見つかる前に、ルールを見つける'),
    steps: steps([
      [at2('# 法規制とリスク', 'ルールは顧客と同じくらい業務を形づくる', '(2026年時点の概要。法的助言ではありません)', '# ルールを業務に当てはめる'), 'Ken は業務を理解しました。次の問いは、どの<b>ルール</b>が各ステップに関わるかです。ルールは顧客と同じくらいビジネスを形づくります。', 3800],
      [at2('- 食品衛生：HACCP に沿った衛生管理、温度記録'), '日本の食品事業者は<b>HACCP に沿った</b>衛生管理が必要です。卸売業者にとっては、冷蔵保管と温度記録を意味します。', 4000],
      [at2('- 表示と期限：安全な古い在庫から出荷'), 'どの商品にも期限の表示があります。ピッキングでは<b>安全な古い在庫から</b>出荷し、期限切れは決して出しません。', 3600],
      [at2('- リコール：どのロットがどの顧客に行ったか把握'), 'メーカーがロットを回収したら、Hoshi Foods はそれを受け取った顧客をすべて見つける必要があります。そのためには各出荷に<b>ロット番号</b>が必要です。', 3800],
      [at2('- 請求書：日本のインボイス制度(2023年10月から)', '# 数字で見る請求書のルール', '- 食品 8%：¥100,000 → 税 ¥8,000', '- ビール 10%：¥20,000 → 税 ¥2,000', '- 登録番号と税率ごとの合計'), '<b>インボイス</b>制度では、請求書に登録番号と税率ごとの税額を記載します：食品 8%、ビール 10%。', 4200],
      [at2('- 顧客の連絡先：個人情報保護法(APPI)の個人情報'), '飲食店オーナーの氏名や電話番号は、日本の APPI でいう<b>個人情報</b>です。収集・保管・共有は慎重に行います。', 3800],
      [at2('# リスク登録簿', '- スコア = 発生可能性 × 影響度(各 1–5)'), '次は<b>リスク登録簿</b>です。各リスクに 1〜5 の発生可能性と影響度を付け、その積をスコアにします。', 3800],
      [at2('- 上位：税率の誤り(12)、ロット追跡不可(10)', '- 上位リスクは要件とテストにする'), '上位二つ、税率の誤り(12)とロット追跡不可(10)は、メモではなく<b>要件とテスト</b>にします。', 4000],
      [at2('# まとめ', '- ルールに見つかる前に、ルールを見つける'), 'ルールに見つかる前に、<b>ルール</b>を見つけましょう。', 3200]
    ], paint2)
  });

  /* ======================= 3. Finding Where IT and AI Can Help ======================= */
  var N3 = [
    '# IT と AI が役立つ場所を見つける',
    '技術からではなく、困りごとから始める',
    '',
    '# 困りごとの大きさを測る',
    '- 件数 × 1件あたりの分 = 1日の時間',
    '- 時間 × ¥2,500 × 22 日 = 月の価値',
    '',
    '# 適切な道具を選ぶ',
    '- ルールどおりの繰り返し作業：普通の IT',
    '- 乱雑な入力や予測：AI',
    '- 壊れた引き継ぎ：まず業務を変える',
    '',
    '# 価値と労力',
    '- 労力は人週で',
    '- クイックウィン：伝票を経理へ、FAX を AI で読み取り',
    '- 大きな賭け：生鮮食品の需要予測',
    '',
    '# AI を約束する前に',
    '- きれいなデータは十分にあるか？',
    '- 出力を誰が、どう確認するか？',
    '',
    '# まとめ',
    '- 最善の解決策は AI でないことが多い'
  ];
  var at3 = finder(N3, 'where-it-ai-helps');
  var RATE = 2500, WORKDAYS = 22;
  /* [label, kind, cases a day, minutes per case, share saved, effort in person-weeks, value override ¥/month] */
  var OPP = [
    ['納品伝票 → 経理', 'it', 300, 2, 1, 3, 0],
    ['FAX 注文の読み取り', 'ai', 135, 4, 2 / 3, 6, 0],
    ['リアルタイム在庫画面', 'it', 60, 3, 1, 4, 0],
    ['飲食店向け Web 注文', 'proc', 45, 5, 0.8, 10, 0],
    ['生鮮食品の需要予測', 'ai', 0, 0, 0, 16, 600000]
  ];
  var hours = function (o) { return o[2] * o[3] * o[4] / 60; };
  var value = function (o) { return o[6] || hours(o) * RATE * WORKDAYS; };
  var VAL = OPP.map(value), HRS = OPP.map(hours);
  var QUICK = OPP.map(function (o, j) { return VAL[j] >= 300000 && o[5] <= 6; });
  if (HRS.join() !== '10,6,3,3,0' || VAL.join() !== '550000,330000,165000,165000,600000' || QUICK.join() !== 'true,true,false,false,false')
    throw new Error('where-it-ai-helps: data drifted');
  var KIND_T = { it: 'blue', ai: 'purple', proc: 'amber' };
  var KIND_L = { it: 'IT', ai: 'AI', proc: '業務の変更' };
  var MX = { x: 420, y: 52, w: 340, h: 250, maxE: 20, maxV: 700000 };
  var dotXY = function (j) {
    return [Math.round(MX.x + OPP[j][5] / MX.maxE * MX.w) - 14, Math.round(MX.y + MX.h - VAL[j] / MX.maxV * MX.h) - 14];
  };
  var LISTXY = function (j) { return [338, 34 + j * 66]; };
  var yenK = function (v) { return '¥' + num(Math.round(v / 1000)) + 'k'; };
  var V3 = {
    o0: [0, 7], o1: [0, 7], o2: [0, 7], o3: [0, 7], o4: [0, 7],
    mx: [5, 7], d0: [5, 7], d1: [5, 7], d2: [5, 7], d3: [5, 7], d4: [5, 7], ai: [7, 7], m3: [8, 8]
  };
  var paint3 = function (a, k) {
    vis(a, k, V3);
    OPP.forEach(function (o, j) {
      var h = o[2] ? num(o[2]) + ' × ' + o[3] + ' 分' + (o[4] < 1 ? ' × ' + Math.round(o[4] * 100) + '%' : '') + ' = ' + HRS[j] + ' 時間/日' : '廃棄削減：¥2,000k × 30%';
      a.text(P + 'h' + j, k >= 1 ? h : '');
      a.text(P + 'v' + j, k >= 2 ? yenK(VAL[j]) + ' / 月' : '');
      a[k >= 3 ? 'rm' : 'add'](P + 'k' + j, 'tlearnadoma-a-off');
      a.text(P + 'e' + j, k >= 4 ? o[5] + ' 人週' : '');
      tone(a, 'o' + j, k >= 6 && QUICK[j] ? 'green' : k >= 6 && j === 4 ? 'purple' : 'gray');
      var p = dotXY(j);
      var q = LISTXY(j);
      if (k >= 5) a.move(P + 'd' + j, p[0], p[1]); else a.move(P + 'd' + j, q[0], q[1]);
    });
    onIf(a, k >= 6, 'd0 d1', 'tlearnadoma-a-win');
    onIf(a, k >= 6, 'd4', 'tlearnadoma-a-bet');
    onIf(a, k >= 6, 'qw', 'tlearnadoma-a-glowq');
    if (k === 1) a.flash(ids('h0 h1 h2 h3'));
    if (k === 2) a.flash(ids('v0 v1 v2 v3 v4'));
    if (k === 7) a.flash(P + 'ai');
  };
  S.push({
    level: 'adv', id: 'where-it-ai-helps', title: 'IT と AI が役立つ場所を見つける', pillar: '機会', file: 'where-it-ai-helps.md',
    tag: '困りごとを時間と円で測り、<b>IT・AI・業務変更</b>のどれかを選び、<b>価値と労力</b>を図にします。',
    code: N3.join('\n'),
    html:
      OPP.map(function (o, j) {
        return I(P + 'o' + j, 20, 20 + j * 66, '<div class="tlearnadoma-a-ot"><b>' + o[0] + '</b><span class="chip ' + KIND_T[o[1]] + ' tlearnadoma-a-off" id="' + P + 'k' + j + '">' + KIND_L[o[1]] + '</span></div>' +
          '<div class="tlearnadoma-a-om"><span id="' + P + 'h' + j + '"></span><b id="' + P + 'v' + j + '"></b><em id="' + P + 'e' + j + '"></em></div>', { w: 380, h: 58, cls: 'card gray tlearnadoma-a-opp hidden' });
      }).join('') +
      I(P + 'mx', 410, 20, '<div class="hd">価値と労力</div>' +
        '<div class="tlearnadoma-a-q tlearnadoma-a-qw" id="' + P + 'qw">クイックウィン</div><div class="tlearnadoma-a-q tlearnadoma-a-qb">大きな賭け</div>' +
        '<i class="tlearnadoma-a-vl"></i><i class="tlearnadoma-a-hl"></i><span class="tlearnadoma-a-yl">月の価値 ↑</span><span class="tlearnadoma-a-xl">労力(人週)→</span>', { w: 370, h: 300, cls: 'card gray hidden' }) +
      OPP.map(function (o, j) { var p = LISTXY(j); return I(P + 'd' + j, p[0], p[1], String(j + 1), { w: 28, h: 28, cls: 'tlearnadoma-a-pt ' + KIND_T[o[1]] + ' hidden' }); }).join('') +
      I(P + 'ai', 410, 330, '<b>AI を約束する前に：</b>きれいなデータは十分？出力は誰が確認？', { w: 370, cls: 'card purple hidden' }) +
      moral('m3', '最善の解決策は AI でないことが多い'),
    steps: steps([
      [at3('# IT と AI が役立つ場所を見つける', '技術からではなく、困りごとから始める'), '顧客は「AI はどこで役立ちますか？」と聞きます。Aya は技術からではなく、ヒアリングで見つかった<b>困りごと</b>から始めます。', 3800],
      [at3('# 困りごとの大きさを測る', '- 件数 × 1件あたりの分 = 1日の時間'), '困りごとを測ります：<b>件数 × 分</b>。納品伝票 300 枚を 2 分ずつ再入力すると、1日 10 時間です。', 3800],
      [at3('- 時間 × ¥2,500 × 22 日 = 月の価値'), '時間を<b>円</b>に換算します：時間 × ¥2,500 × 22 営業日。食品廃棄は直接評価します：¥2,000k を 30% 削減。', 4000],
      [at3('# 適切な道具を選ぶ', '- ルールどおりの繰り返し作業：普通の IT', '- 乱雑な入力や予測：AI', '- 壊れた引き継ぎ：まず業務を変える'), '道具を選びます：ルールどおりの作業には<b>普通の IT</b>、手書き FAX や予測には <b>AI</b>、電話注文には業務の変更が必要です。', 4200],
      [at3('# 価値と労力', '- 労力は人週で'), 'チームはそれぞれの<b>労力</b>を人週で見積もります。', 3200],
      [at3('# 価値と労力'), '<b>価値と労力</b>を図にします。左上が安くて価値の高いものです。', 3400],
      [at3('- クイックウィン：伝票を経理へ、FAX を AI で読み取り', '- 大きな賭け：生鮮食品の需要予測'), '<b>クイックウィン</b>は二つ：伝票の連携と FAX の AI 読み取りです。需要予測は<b>大きな賭け</b>：価値も労力も大きいものです。', 4000],
      [at3('# AI を約束する前に', '- きれいなデータは十分にあるか？', '- 出力を誰が、どう確認するか？'), 'AI を約束する前に、<b>データ</b>があるか確かめ、出力を誰が確認するか決めます。FAX 読み取りでも、読みにくい行には人が必要です。', 4000],
      [at3('# まとめ', '- 最善の解決策は AI でないことが多い'), '最善の解決策は<b>AI でない</b>ことが多いのです。ここで一番のクイックウィンは普通のシステム連携です。', 3400]
    ], paint3)
  });

  /* ======================= 4. Validating Your Understanding ======================= */
  var N4 = [
    '# 理解を検証する',
    'その上に作る前に、証明する',
    '',
    '# 説明し返す',
    '- Ken が Mori-san に請求業務を 5 分で説明',
    '- 訂正 2 点：返品と休日のルール',
    '',
    '# 実際の注文を1件たどる',
    '- FAX → 受注 → ピッキングリスト → 伝票 → 請求書',
    '- 請求書は受注数 10、伝票は 8',
    '- ルール：納品した分を請求する',
    '',
    '# 実際の1か月で照合する',
    '- 私たちのモデル：¥401.8M、先方のレポート：¥400.0M',
    '- 差額 ¥1.8M = モデルにない返品',
    '',
    '# 確信度マップ',
    '- 領域ごとに高・中・低',
    '- 低い領域を次のヒアリングに',
    '- 残りは書面で確認',
    '',
    '# まとめ',
    '- 実際の書類と実際の数字が証明になる'
  ];
  var at4 = finder(N4, 'validating-understanding');
  var DOCS = ['FAX', '受注', 'ピッキングリスト', '伝票', '請求'];
  var QTY = { ordered: 10, delivered: 8 };
  var MODEL = 4018, REPORT = 4000, RETURNS = 18; /* tenths of ¥1M */
  var m = function (t) { return '¥' + (t / 10).toFixed(1) + 'M'; };
  var AREAS = [['受注', 3, 3], ['ピッキング', 3, 3], ['配送', 2, 2], ['請求', 2, 3], ['返品', 1, 2], ['リコール', 1, 1]];
  if (MODEL - REPORT !== RETURNS || MODEL - RETURNS !== REPORT || QTY.ordered - QTY.delivered !== 2 || DOCS.length !== 5)
    throw new Error('validating-understanding: data drifted');
  var LVL = ['', '低', '中', '高'], LVT = ['', 'red', 'amber', 'green'];
  var V4 = {
    conf: [0, 8], exp: [1, 1], chain: [2, 3], mis: [3, 3], rec: [4, 5], ret: [5, 5], next: [6, 7], sign: [7, 7], m4: [8, 8]
  };
  var paint4 = function (a, k) {
    vis(a, k, V4);
    AREAS.forEach(function (ar, j) {
      var lv = k === 0 ? 0 : k >= 6 ? ar[2] : ar[1];
      a.text(P + 'cl' + j, lv ? LVL[lv] : '?');
      tone(a, 'cl' + j, lv ? LVT[lv] : 'gray');
    });
    DOCS.forEach(function (d, j) {
      var bad = k === 3 && j === 4;
      a.text(P + 'ck' + j, k >= 2 ? (bad ? '✗' : '✓') : '');
      tone(a, 'dc' + j, bad ? 'red' : 'green');
    });
    a.css(P + 'rm', 'width', (k >= 4 ? Math.round(MODEL / MODEL * 100) : 0) + '%');
    a.css(P + 'rr', 'width', (k >= 4 ? Math.round(REPORT / MODEL * 100) : 0) + '%');
    a.text(P + 'rg', k >= 5 ? '差額 ' + m(0) + ' ✓' : '差額 ' + m(MODEL - REPORT));
    tone(a, 'rg', k >= 5 ? 'green' : 'red');
    a.text(P + 'rmv', k >= 5 ? m(MODEL) + ' − ' + m(RETURNS) + ' = ' + m(MODEL - RETURNS) : m(MODEL));
    if (k === 1) a.flash(P + 'exp');
    if (k === 3) a.flash(P + 'mis');
    if (k === 5) a.flash(P + 'ret');
    if (k === 6) a.flash(ids('cl3 cl4'));
  };
  S.push({
    level: 'adv', id: 'validating-understanding', title: '理解を検証する', pillar: '検証', file: 'validating-understanding.md',
    tag: '説明し返し、<b>実際の書類をたどり</b>、実際の1か月を照合し、<b>確信度マップ</b>を保ちます。',
    code: N4.join('\n'),
    html:
      I(P + 'conf', 560, 20, '<div class="hd">確信度マップ</div>' + AREAS.map(function (ar, j) {
        return '<div class="tlearnadoma-a-cf"><span>' + ar[0] + '</span><b class="tlearnadoma-a-lv gray" id="' + P + 'cl' + j + '">?</b></div>';
      }).join(''), { w: 220, cls: 'card blue hidden' }) +
      I(P + 'exp', 20, 20, '<div class="hd">説明し返す · Ken → Mori-san(経理)</div>' +
        '<div class="tlearnadoma-a-sm">「請求書は20日締めで、すべての納品を載せます…」</div>' +
        '<div class="tlearnadoma-a-fix">✎ 返品は同じ請求書で差し引く</div>' +
        '<div class="tlearnadoma-a-fix">✎ 20日が休日でも20日で締める</div>', { w: 520, cls: 'card purple hidden' }) +
      I(P + 'chain', 20, 20, '<div class="hd">注文 A-1042 · 実際の1件を最初から最後まで</div><div class="tlearnadoma-a-ch">' + DOCS.map(function (d, j) {
        return '<div class="tlearnadoma-a-doc green" id="' + P + 'dc' + j + '"><span>' + d + '</span><b id="' + P + 'ck' + j + '"></b></div>';
      }).join('<i>→</i>') + '</div>', { w: 520, cls: 'card gray hidden' }) +
      I(P + 'mis', 20, 150, '<div class="hd">不一致：豆腐</div><div class="field"><i>請求数量</i><b>' + QTY.ordered + '</b></div>' +
        '<div class="field"><i>納品伝票</i><b>' + QTY.delivered + '</b></div><div class="tlearnadoma-a-sm">見つかったルール：受注した分ではなく、<b>納品した</b>分を請求する。</div>', { w: 520, cls: 'card red hidden' }) +
      I(P + 'rec', 20, 20, '<div class="hd">11月の売上 · 照合</div>' +
        '<div class="tlearnadoma-a-bar"><div class="tlearnadoma-a-bl"><span>私たちのモデル</span><b id="' + P + 'rmv"></b></div><div class="tlearnadoma-a-tk"><i id="' + P + 'rm"></i></div></div>' +
        '<div class="tlearnadoma-a-bar"><div class="tlearnadoma-a-bl"><span>顧客のレポート</span><b>' + m(REPORT) + '</b></div><div class="tlearnadoma-a-tk"><i class="tlearnadoma-a-g" id="' + P + 'rr"></i></div></div>' +
        '<span class="chip red" id="' + P + 'rg"></span>', { w: 520, cls: 'card amber hidden' }) +
      I(P + 'ret', 20, 210, '<div class="hd">原因判明</div>返品 ' + m(RETURNS) + ' はレポートでは差し引かれ、モデルでは差し引かれていない。', { w: 520, cls: 'card green hidden' }) +
      I(P + 'next', 20, 20, '<div class="hd">来週</div><div class="tlearnadoma-a-sm"><b>返品</b>と<b>リコール</b>のヒアリング(まだ低い)</div>' +
        '<div class="tlearnadoma-a-sm">ドメインノート v0.3 を Hoshi Foods にレビュー依頼</div>', { w: 520, cls: 'card blue hidden' }) +
      I(P + 'sign', 20, 160, '<div class="hd">書面での確認</div>Mori-san が請求ルールをメールで確認。✓', { w: 520, cls: 'card green hidden' }) +
      moral('m4', '実際の書類と実際の数字が証明になる'),
    steps: steps([
      [at4('# 理解を検証する', 'その上に作る前に、証明する'), '3週間後、Aya は問います：私たちは Hoshi Foods を<b>本当に</b>理解しているか？その上に作る前に証明します。どの領域も最初は「？」です。', 4000],
      [at4('# 説明し返す', '- Ken が Mori-san に請求業務を 5 分で説明', '- 訂正 2 点：返品と休日のルール'), 'Ken は経理の Mori-san に、請求業務を 5 分で<b>説明し返します</b>。Mori-san は2点を訂正します。', 4000],
      [at4('# 実際の注文を1件たどる', '- FAX → 受注 → ピッキングリスト → 伝票 → 請求書'), '次に、<b>実際の注文を1件</b>、すべての書類でたどります：FAX、受注、ピッキングリスト、伝票、請求書。', 3800],
      [at4('- 請求書は受注数 10、伝票は 8', '- ルール：納品した分を請求する'), '請求書には豆腐 10 パックとありますが、伝票は 8 です。新しいルール：<b>納品した分を請求する</b>。', 4000],
      [at4('# 実際の1か月で照合する', '- 私たちのモデル：¥401.8M、先方のレポート：¥400.0M'), '<b>実際の1か月を照合</b>します：チームのモデルでは11月は ¥401.8M。顧客のレポートは ¥400.0M です。', 3800],
      [at4('- 差額 ¥1.8M = モデルにない返品'), '差額 ¥1.8M は、モデルが抜かしていた<b>返品</b>です。返品を差し引くと、数字はぴったり一致します。', 3800],
      [at4('# 確信度マップ', '- 領域ごとに高・中・低', '- 低い領域を次のヒアリングに'), '<b>確信度マップ</b>を更新します。請求は高になりました。返品とリコールはまだ低いので、次のヒアリングに回します。', 4000],
      [at4('- 残りは書面で確認'), '理解したことは<b>書面で</b>確認します。会議でのうなずきより、顧客からのメール1通のほうが価値があります。', 3600],
      [at4('# まとめ', '- 実際の書類と実際の数字が証明になる'), '<b>実際の書類と実際の数字</b>が、理解していることの証明になります。', 3200]
    ], paint4)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kpis-computed': {
      facts: [
        ['KPI', '重要業績評価指標：ビジネスが舵取りに使う、目標付きの指標'],
        ['充足率', '在庫から出荷できた需要の割合。行・数量・注文単位があるので、必ずどれかを聞く'],
        ['粗利率', '(売上 − 売上原価) ÷ 売上'],
        ['在庫日数', '平均在庫 ÷ 売上原価 × 期間の日数。在庫回転率はその逆の見方'],
        ['OTIF', 'On Time In Full：時間どおり、かつ全量そろって初めて数える配送']
      ],
      pitfalls: [
        'KPI の名前だけを計算式なしでシステムに写すこと。二つのチームが「間違った」数字で揉める。',
        '一つのグラフで期間(週と月)やソース(受注システムと WMS)を混ぜること。',
        '合計から計算し直さず、規模の違うグループの割合を平均すること。',
        'ビジネス側が定義に合意する前にダッシュボードを作ること。'
      ],
      uses: [
        'レポートやダッシュボードの要件：KPI ごとに1行で、計算式・期間・ソース・責任者。',
        '自分のビジネスモデルを、顧客自身が報告している数字と照らし合わせる。',
        '改善の価値を見積もる(例：充足率1ポイント分の失注額)。'
      ],
      interview: [
        { q: '二つの部署が同じ KPI で違う値を報告しています。どうしますか？', a: 'それぞれに分子・分母・期間・ソースを聞き、元データから両方を計算し直し、用語集で名前と公式の定義を一つに合意します。' },
        { q: '在庫日数は卸売業者に何を教えてくれますか？', a: '棚に何日分の売上が眠っているかです。多すぎると資金が寝て期限切れのリスクがあり、少なすぎると欠品のリスクがあります。' }
      ]
    },
    'regulations-risks': {
      facts: [
        ['HACCP', 'Hazard Analysis and Critical Control Points：食品安全の手法。日本では2021年6月から、食品事業者に HACCP に沿った衛生管理が求められている'],
        ['インボイス制度', 'インボイス制度、2023年10月1日から：仕入税額控除を受けるには、原則として登録事業者が発行した、登録番号と税率ごとの税額が記載された請求書が必要'],
        ['軽減税率', '2019年10月から、飲食料品(酒類を除く)は 8%、酒類やその他の多くの商品は 10%'],
        ['APPI', '個人情報の保護に関する法律：日本の主要な個人情報の法律'],
        ['リスク登録簿', '発生可能性・影響度・責任者・対応を記したリスクの一覧。定期的に見直す']
      ],
      pitfalls: [
        'ルールを「顧客の問題」として扱うこと。ルールは機能、データ項目、テストになる。',
        '確認していない法律の細部を断言すること。顧客の法務や税務の専門家に確認する。',
        '一度書いたきり見直さないリスク登録簿。',
        '発生可能性だけで採点すること。まれでも影響の大きいリスク(リコール)には計画が要る。'
      ],
      uses: [
        '必須項目(ロット番号、明細ごとの税率)を早めにデータモデルに入れる。',
        '1枚の請求書に税率が混在するなど、ルールが絡むケースのテストを計画する。',
        '一部のスコープがなぜ省けないのかを顧客に説明する。'
      ],
      interview: [
        { q: '新しいドメインで重要な法規制はどう見つけますか？', a: '顧客のコンプライアンス・品質・経理の担当者に、どのルールで監査されているかを聞き、公式の概要を読み、各ルールが関わる業務ステップに当てはめます。' },
        { q: 'リスクをチームが行動できるものにするには？', a: '採点し、責任者を決め、対応を期限付きの要件・統制・テストにします。' }
      ]
    },
    'where-it-ai-helps': {
      facts: [
        ['価値と労力のマトリクス', '2 × 2 の図：クイックウィン(価値大・労力小)、大きな賭け、穴埋め、金食い虫'],
        ['自動化', '構造化データを使うルールどおりの繰り返し作業：システム連携、スクリプト、ワークフローツール'],
        ['AI が向くもの', '乱雑・非構造の入力(手書き、自由記述、画像)と予測(需要、リスク)'],
        ['ヒューマン・イン・ザ・ループ', '誤りの代償が大きい、または確信度が低い場合に、人が AI の出力を確認する'],
        ['AI-OCR', '印刷や手書きの帳票をデータとして読み取る。日本では FAX 注文や請求書で広く使われている']
      ],
      pitfalls: [
        '測った困りごとではなく「AI が必要」から始めること。',
        'データの準備状況を無視すること。予測には何年分もの、きれいで一貫した売上履歴が必要。',
        '本当に時間が空くか(空いた時間で何をするか)を確かめずに、削減した分を数えること。',
        '引き継ぎを先に直さず、壊れた業務をそのまま自動化すること。'
      ],
      uses: [
        '顧客の DX や AI 計画の優先順位付きロードマップを作る。',
        '選択肢ごとに時間・円・労力を示したビジネスケースを書く。',
        'パイロットを選ぶ：信頼を築くクイックウィン1つと、探索する大きな賭け1つ。'
      ],
      interview: [
        { q: '顧客に AI はどこで役立つかと聞かれました。どう答えますか？', a: '業務を図にし、困りごとを件数 × 時間とコストで測り、困りごとごとに IT・AI・業務変更を選び、価値と労力で順位を付けます。AI の項目はデータの準備状況も確認します。' },
        { q: 'AI が間違った選択になるのはどんなときですか？', a: '作業が完全にルールどおりのとき、良いデータが足りないとき、誤りの代償が大きいのに誰も出力を確認できないときです。' }
      ]
    },
    'validating-understanding': {
      facts: [
        ['説明し返し', '業務をドメインの専門家に説明する。その訂正がギャップを示す'],
        ['エンドツーエンドの追跡', '実際の取引1件を、すべての書類とシステムでたどること'],
        ['照合', '自分で計算した合計を顧客の公式な数字と比べ、すべての差を説明すること'],
        ['確信度マップ', '領域ごとの評価(高 / 中 / 低)。次にどこを掘るかを決める'],
        ['書面での確認', '顧客が同意した議事録やメール。日本では会議後に確認する議事録が多い']
      ],
      pitfalls: [
        '会議での沈黙やうなずきを合意と受け取ること。',
        '実際の書類や実際の月ではなく、作った例で検証すること。',
        '足りないルールを探さず、小さな差を「端数」で片付けること。',
        '検証を一度きりの行事にして、学ぶたびに繰り返さないこと。'
      ],
      uses: [
        '基本設計を始める前のチェックポイント。',
        'テストデータ：たどった実際の注文が受け入れテストのケースになる。',
        '確信度が分かった状態で新しいメンバーに引き継ぐ。'
      ],
      interview: [
        { q: '顧客のビジネスを設計できるほど理解したと、どうやって分かりますか？', a: '訂正なしに説明し返せ、実際の取引を最初から最後までたどれ、先方の報告数字を再現でき、まだ分からない領域が把握され予定に入っているときです。' },
        { q: 'モデルと顧客のレポートが 0.45% 違います。無視しますか？', a: 'いいえ。小さな差には、返品や赤伝のような足りないルールが隠れていることが多いです。見つけて用語集とテストに加えます。' }
      ]
    }
  });
})();
