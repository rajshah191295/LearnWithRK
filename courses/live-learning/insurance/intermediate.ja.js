/* Insurance track: Intermediate lessons (level 'mid'): underwriting and rating, the policy lifecycle and core
 * systems (with a sample architecture), the claims process, and the KPIs (loss, expense, combined ratio,
 * persistency). Stage is 800 x 450 px; NOTES panel, lines found by text. Every step paints its full end state.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * Every class and id starts with isr2- (CSS: intermediate.css).
 * People, companies and figures are fictional examples. General education, not financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* f('text {0} and {1}', x, y): one translatable string with numbers filled in */
  var f = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return g[+k + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="isr2-li">' + h + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral isr2-moral hidden' }); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('insurance mid ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };

  var S = [];

  /* ======================= 1. Underwriting and rating ======================= */
  var uwCode = [
    '# 引受',
    '判断する：リスクを受けるか？いくらで？どんな条件で？',
    '',
    '# 料率要素（自動車の例）',
    '基本保険料 × 年齢係数 × 走行距離係数 × 無事故割引',
    '',
    '# 計算例',
    '低リスクの運転者：割引で価格が下がる',
    '若く走行距離の多い運転者：係数で価格が上がる',
    '',
    '# 回付ルール',
    '最近の請求が多い → 人の引受担当者に回す',
    '',
    '# 4 つの結果',
    '引受 · 割増付き引受 · 不担保付き引受 · 謝絶',
    '',
    '# 生命保険の引受',
    '健康に関する質問（告知 kokuchi：告知義務）',
    '喫煙者：割増、過去の病気：不担保または謝絶',
    '',
    '# 自動化',
    'ルールエンジンが単純な案件の多くを自動で引き受ける',
    '',
    '# まとめ',
    '各リスクに公平な価格を付けないと、プールに悪いリスクが集まる'
  ];
  var uwAt = finder('underwriting', uwCode);
  /* Kaede General motor rating: base and factors */
  var UW_BASE = 60000;
  var UW_F = { young: 1.5, high: 1.2, ncd: 0.6, load: 1.3 };
  /* applicants: [name, age, mileage, claims in 3 yrs, has no-claims discount] */
  var UW_APP = [['Ren Ito', 45, 'low', 0, true], ['Yui Kato', 22, 'high', 0, false], ['Daichi Abe', 35, 'low', 3, false]];
  var uwPrice = function (p) { return Math.round(UW_BASE * (p[1] < 26 ? UW_F.young : 1) * (p[2] === 'high' ? UW_F.high : 1) * (p[4] ? UW_F.ncd : 1)); };
  var UW_P = UW_APP.map(uwPrice), UW_PC = Math.round(UW_P[2] * UW_F.load);
  /* 1,000 applications through the rules engine */
  var UW_FLOW = { apps: 1000, auto: 780, refer: 180, autoDecl: 40, referAcc: 150 };
  var UW_ACC = UW_FLOW.auto + UW_FLOW.referAcc;
  /* life: Hoshi Mutual term life, age 40 */
  var UW_LIFE = { std: 48000, smoke: 1.5 };
  if (UW_P[0] !== 36000 || UW_P[1] !== 108000 || UW_P[2] !== 60000 || UW_PC !== 78000 || UW_FLOW.auto + UW_FLOW.refer + UW_FLOW.autoDecl !== UW_FLOW.apps ||
    UW_ACC !== 930 || UW_LIFE.std * UW_LIFE.smoke !== 72000) throw new Error('underwriting: data');
  var UW_A = ids('isr2-a-p', 3);
  var UW_O = ids('isr2-a-o', 4);
  var UW_FB = ids('isr2-a-fb', 4), UW_FL = ids('isr2-a-fl', 4);
  var UW_ALL = UW_A.concat(UW_O, UW_FB, UW_FL, ['isr2-a-tbl', 'isr2-a-calc', 'isr2-a-life', 'isr2-a-side', 'isr2-a-moral']);
  var uwCard = function (p, k) {
    return hd(p[0]) + '<div class="field"><i>' + '年齢' + '</i><b>' + p[1] + '</b></div>' +
      '<div class="field"><i>' + '走行距離' + '</i><b>' + (p[2] === 'high' ? '多い' : '少ない') + '</b></div>' +
      '<div class="field"><i>' + '請求（3 年）' + '</i><b>' + p[3] + '</b></div>' +
      '<div class="field"><i>' + '無事故割引' + '</i><b>' + (p[4] ? 'あり' : 'なし') + '</b></div>';
  };
  var UW_OUT = [['引受', '標準の価格', 'green'], ['引受 + 割増', '高い価格', 'amber'], ['引受 + 不担保', '一部を補償しない', 'purple'], ['謝絶', 'または延期', 'red']];
  var UW_FD = [['申込', UW_FLOW.apps, 'blue'], ['自動で引受', UW_FLOW.auto, 'green'], ['人に回付', UW_FLOW.refer, 'amber'], ['自動で謝絶', UW_FLOW.autoDecl, 'red']];
  var UW_FPX = 0.3;
  var uwApp = function (a, hl) { mark(a, UW_A, hl, 'glow'); };
  S.push({
    level: 'mid', id: 'underwriting', title: '引受と料率', pillar: '引受', file: 'underwriting.md',
    tag: '引受では、リスクを受ける<b>かどうか</b>、<b>いくらで</b>、<b>どんな条件で</b>受けるかを決めます。',
    code: uwCode.join('\n'),
    html:
      UW_APP.map(function (p, k) { return I('isr2-a-p' + k, 20 + k * 172, 20, uwCard(p, k), { w: 162, cls: 'card blue hidden' }); }).join('') +
      I('isr2-a-tbl', 20, 205, hd('Kaede の自動車料率 · 基本' + yen(UW_BASE)) +
        '<table class="isr2-tbl"><tr><th>' + '要素' + '</th><th>' + '条件' + '</th><th class="isr2-n">' + '係数' + '</th></tr>' +
        '<tr><td>' + '年齢' + '</td><td>' + '26 歳未満' + '</td><td class="isr2-n">×' + UW_F.young + '</td></tr>' +
        '<tr><td>' + '走行距離' + '</td><td>' + '年 10,000 km 超' + '</td><td class="isr2-n">×' + UW_F.high + '</td></tr>' +
        '<tr><td>' + '無事故割引' + '</td><td>' + '数年間請求なし' + '</td><td class="isr2-n">×' + UW_F.ncd + '</td></tr></table>', { w: 505, cls: 'card gray hidden' }) +
      I('isr2-a-calc', 20, 205, '', { w: 505, cls: 'card green hidden' }) +
      UW_OUT.map(function (o, k) { return I('isr2-a-o' + k, 20 + k * 127, 320, '<b>' + o[0] + '</b><small>' + o[1] + '</small>', { w: 118, h: 62, cls: 'isr2-node ' + o[2] + ' hidden' }); }).join('') +
      I('isr2-a-life', 20, 20, '', { w: 505, cls: 'card purple hidden' }) +
      UW_FD.map(function (r, k) {
        return I('isr2-a-fl' + k, 20, 214 + k * 40, r[0], { w: 170, cls: 'isr2-bl isr2-r hidden' }) +
          I('isr2-a-fb' + k, 200, 208 + k * 40, '<span class="isr2-bl">' + num(r[1]) + '</span>', { w: Math.max(44, Math.round(r[1] * UW_FPX)), h: 28, cls: 'isr2-bar ' + r[2] + ' hidden', style: 'padding:5px 6px' });
      }).join('') +
      I('isr2-a-side', 540, 20, '', { w: 240, cls: 'card gray isr2-side hidden' }) +
      moral('isr2-a-moral', 0, 400, 800, '各リスクに公平な価格がプールを健全に保つ'),
    steps: [
      { line: uwAt('# 引受', '判断する：リスクを受けるか？いくらで？どんな条件で？'), say: '3 人の運転者が Kaede General に申し込みます。<b>引受</b>では、それぞれを受けるか、いくらで、どんな条件かを決めます。', run: function (a) {
        side(a, 'isr2-a-side', '引受担当者の仕事', ['リスクについて事実を集める。', '保険会社の<b>引受方針</b>やルールと比べる。', '決める：引受、価格、条件、または謝絶。']);
        paint(a, UW_ALL, UW_A.join(' ') + ' isr2-a-side'); uwApp(a, []);
      }, wait: 3800 },
      { line: uwAt('# 料率要素（自動車の例）', '基本保険料 × 年齢係数 × 走行距離係数 × 無事故割引'), say: '自動車保険の価格は<b>基本保険料</b>から始まり、請求を予測する<b>料率要素</b>を掛けていきます。', run: function (a) {
        side(a, 'isr2-a-side', '料率要素', ['各要素は請求データから来ています：若い運転者や走行距離の多さは請求の多さにつながります。', '<b>無事故割引</b>は注意深い運転者に報います。', '要素は公平で、規制上認められたものである必要があります。']);
        paint(a, UW_ALL, UW_A.join(' ') + ' isr2-a-tbl isr2-a-side'); uwApp(a, []);
      }, wait: 4000 },
      { line: uwAt('# 計算例', '低リスクの運転者：割引で価格が下がる'), say: f('Ren さん、45 歳、走行距離少なめ、無事故割引あり：{0} × {1} = <b>{2}</b>。', yen(UW_BASE), UW_F.ncd, yen(UW_P[0])), run: function (a) {
        a.text('isr2-a-calc', hd('Ren Ito') + '<div class="field"><i>' + f('{0} × 1.0（年齢）× 1.0（走行距離）× {1}（割引）', yen(UW_BASE), UW_F.ncd) + '</i><b>' + yen(UW_P[0]) + '</b></div>');
        side(a, 'isr2-a-side', '低リスク', ['長い無事故の実績。', '価格は基本を大きく下回ります。', '競合他社も欲しがる顧客です。']);
        paint(a, UW_ALL, UW_A.join(' ') + ' isr2-a-calc isr2-a-side'); uwApp(a, ['isr2-a-p0']);
      }, wait: 4000 },
      { line: uwAt('若く走行距離の多い運転者：係数で価格が上がる'), say: f('Yui さん、22 歳、走行距離多め：{0} × {1} × {2} = <b>{3}</b>、Ren さんの 3 倍です。', yen(UW_BASE), UW_F.young, UW_F.high, yen(UW_P[1])), run: function (a) {
        a.text('isr2-a-calc', hd('Yui Kato') + '<div class="field"><i>' + f('{0} × {1}（年齢）× {2}（走行距離）× 1.0', yen(UW_BASE), UW_F.young, UW_F.high) + '</i><b>' + yen(UW_P[1]) + '</b></div>');
        side(a, 'isr2-a-side', '高いリスクには高い価格', ['若い運転者は平均すると事故が多いです。', '全員に ¥60,000 を請求すると、Ren さんがYui さんの分を払うことになり、Ren さんは離れていきます。']);
        paint(a, UW_ALL, UW_A.join(' ') + ' isr2-a-calc isr2-a-side'); uwApp(a, ['isr2-a-p1']);
      }, wait: 4200 },
      { line: uwAt('# 回付ルール', '最近の請求が多い → 人の引受担当者に回す'), say: f('Daichi さんは 3 年で 3 件の請求：<b>回付ルール</b>で人の引受担当者に回り、担当者は 30% の割増を付けます：<b>{0}</b>。', yen(UW_PC)), run: function (a) {
        a.text('isr2-a-calc', hd('Daichi Abe · 回付') + '<div class="field"><i>' + f('{0} × {1}（請求履歴による割増）', yen(UW_P[2]), UW_F.load) + '</i><b>' + yen(UW_PC) + '</b></div>' +
          '<div class="field"><i>' + '免責金額を引き上げ' + '</i><b>' + yen(100000) + '</b></div>');
        side(a, 'isr2-a-side', '回付', ['ルールは料率表では判断できない案件を拾います。', '引受担当者は請求が起きた<b>理由</b>を見ます。', '価格だけでなく条件も：免責金額を上げると注意を保てます。']);
        paint(a, UW_ALL, UW_A.join(' ') + ' isr2-a-calc isr2-a-side'); uwApp(a, ['isr2-a-p2']);
      }, wait: 4400 },
      { line: uwAt('# 4 つの結果', '引受 · 割増付き引受 · 不担保付き引受 · 謝絶'), say: 'どの案件も<b>4 つの結果</b>のどれかになります：引受、割増付き引受、不担保付き引受、謝絶。', run: function (a) {
        side(a, 'isr2-a-side', '4 つの結果', ['<b>割増</b>：余分なリスクへの追加料金。', '<b>不担保</b>：わかっている 1 つのリスクを外す。', '<b>謝絶</b>：引受方針の外、または延期して後で見直す。']);
        paint(a, UW_ALL, UW_A.join(' ') + ' ' + UW_O.join(' ') + ' isr2-a-side'); uwApp(a, []);
      }, wait: 4000 },
      { line: uwAt('# 生命保険の引受', '健康に関する質問（告知 kokuchi：告知義務）', '喫煙者：割増、過去の病気：不担保または謝絶'), say: f('生命保険の引受では<b>健康に関する質問</b>を使います。Hoshi Mutual では、40 歳の喫煙者は 50% の割増で、{1} ではなく {0} を払います。', yen(UW_LIFE.std * UW_LIFE.smoke), yen(UW_LIFE.std)), run: function (a) {
        a.text('isr2-a-life', hd('Hoshi Mutual Life · 定期保険、40 歳') +
          '<div class="field"><i>' + '標準の価格' + '</i><b>' + yen(UW_LIFE.std) + '</b></div>' +
          '<div class="field"><i>' + '喫煙者（+50% 割増）' + '</i><b>' + yen(UW_LIFE.std * UW_LIFE.smoke) + '</b></div>' +
          li('<b>告知</b>：申込者は健康に関する質問に正直に答える必要があります。知っている病気を隠すと、保険会社が契約を解除できることがあります。') +
          li('過去の腰の手術：医療特約で腰の治療を<b>不担保</b>にすることがあります。'));
        side(a, 'isr2-a-side', '生命保険は違う', ['契約は何十年も続き、毎年価格を見直せません。', 'だから最初の選択がさらに重要です。', '保険金額が大きいと診査が必要なこともあります。']);
        paint(a, UW_ALL, 'isr2-a-life ' + UW_O.join(' ') + ' isr2-a-side'); uwApp(a, []);
      }, wait: 4600 },
      { line: uwAt('# 自動化', 'ルールエンジンが単純な案件の多くを自動で引き受ける'), say: f('<b>ルールエンジン</b>は {1} 件の申込のうち {0} 件を自動で引き受け、{2} 件を人に回し、{3} 件を自動で謝絶します。', num(UW_FLOW.auto), num(UW_FLOW.apps), UW_FLOW.refer, UW_FLOW.autoDecl), run: function (a) {
        a.text('isr2-a-life', hd('Kaede · 自動車保険の申込 1 か月分') + li('単純な案件は、代理店の画面で数秒で価格が出ます。') + li(f('引受担当者は回付された {0} 件に時間を使い、そのうち {1} 件を、多くは割増付きで引き受けます。', UW_FLOW.refer, UW_FLOW.referAcc)) +
          li(f('引受合計：{1} 件中 {0} 件（{2}%）。', UW_ACC, num(UW_FLOW.apps), Math.round(100 * UW_ACC / UW_FLOW.apps))));
        side(a, 'isr2-a-side', 'ストレート・スルー処理', ['<b>STP</b>：人の手を介さない。', 'ルールはコードと同じようにテストし、バージョン管理します。', '自動引受した契約の損害率を見守ります。']);
        paint(a, UW_ALL, 'isr2-a-life ' + UW_FB.join(' ') + ' ' + UW_FL.join(' ') + ' isr2-a-side'); uwApp(a, []);
      }, wait: 4600 },
      { line: uwAt('# まとめ', '各リスクに公平な価格を付けないと、プールに悪いリスクが集まる'), say: '引受はプールを<b>健全</b>に保ちます：よいリスクには公平な価格を、悪いリスクには割増や条件を。', run: function (a) {
        side(a, 'isr2-a-side', 'ポイント', ['料率要素が価格を決め、ルールが人の判断の要否を決める。', '4 つの結果：引受、割増、不担保、謝絶。', '生命保険の引受は正直な告知が頼り。']);
        paint(a, UW_ALL, UW_A.join(' ') + ' ' + UW_O.join(' ') + ' isr2-a-side isr2-a-moral'); uwApp(a, []);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Policy lifecycle and core systems ======================= */
  var paCode = [
    '# 契約のライフサイクル',
    '見積 → 締結 → 発行 → 期中変更 → 更新',
    'または終了：失効（未払）か解約',
    '',
    '# 期中変更（異動）',
    '追加保険料 = (新しい年額 − 古い年額) × 残り月数 ÷ 12',
    '',
    '# 更新と失効',
    '満期前に更新案内、猶予期間後に失効',
    '',
    '# 基幹システム',
    'チャネル：代理店ポータル、Web とアプリ、コールセンター',
    '連携レイヤー（API）',
    '料率エンジン · 契約管理システム（PAS）· 収納',
    '保険金 · 顧客マスター · 再保険',
    'データウェアハウス → 報告、アクチュアリー、当局',
    '',
    '# レガシー',
    '歴史の長い保険会社の多くは、今も基幹システムをメインフレームで動かしている',
    'API で基幹の周りを近代化し、段階的に置き換える',
    '',
    '# まとめ',
    '契約の記録が唯一の正しい情報源'
  ];
  var paAt = finder('policy-admin', paCode);
  var PA = [['見積', '価格を出す', 'blue'], ['締結', '顧客が同意', 'blue'], ['発行', '証券 + 証明書', 'green'], ['変更', '異動', 'amber'], ['更新', '翌年', 'purple']];
  var PA_N = ids('isr2-b-n', 5), PA_W = ids('isr2-b-w', 4);
  /* endorsement: Ren adds his son as a driver with 6 months left */
  var PA_E = { old: 36000, neu: 72000, left: 6 };
  var PA_EXTRA = (PA_E.neu - PA_E.old) * PA_E.left / 12;
  if (PA_EXTRA !== 18000) throw new Error('policy-admin: data');
  /* architecture boxes: [id, x, y, w, h, title, sub, tone] */
  var PA_AR = [
    ['isr2-b-c0', 20, 20, 155, 46, '代理店ポータル', '代理店、販売店', 'blue'],
    ['isr2-b-c1', 195, 20, 155, 46, 'Web とアプリ', '顧客', 'blue'],
    ['isr2-b-c2', 370, 20, 155, 46, 'コールセンター', 'サービス、事故受付', 'blue'],
    ['isr2-b-api', 20, 96, 505, 38, '連携レイヤー（API）', '', 'gray'],
    ['isr2-b-r', 20, 164, 155, 54, '料率エンジン', '価格、ルール', 'amber'],
    ['isr2-b-pas', 195, 164, 155, 54, '契約管理（PAS）', '契約の記録', 'purple'],
    ['isr2-b-bil', 370, 164, 155, 54, '収納', '集金、返金', 'green'],
    ['isr2-b-clm', 20, 250, 155, 54, '保険金システム', '事故受付から支払まで', 'red'],
    ['isr2-b-cus', 195, 250, 155, 54, '顧客マスター', '1 人を 1 つの姿で', 'gray'],
    ['isr2-b-re', 370, 250, 155, 54, '再保険', '出再、回収', 'purple'],
    ['isr2-b-dw', 20, 336, 505, 44, 'データウェアハウス', '報告 · アクチュアリー · 当局への届出', 'gray']
  ];
  var PA_AW = [
    ['isr2-b-x0', 'M 97 66 L 97 94'], ['isr2-b-x1', 'M 272 66 L 272 94'], ['isr2-b-x2', 'M 447 66 L 447 94'],
    ['isr2-b-x3', 'M 97 134 L 97 162'], ['isr2-b-x4', 'M 272 134 L 272 162'], ['isr2-b-x5', 'M 447 134 L 447 162'],
    ['isr2-b-x6', 'M 175 191 L 193 191'], ['isr2-b-x7', 'M 350 191 L 368 191'],
    ['isr2-b-x8', 'M 230 218 L 140 248'], ['isr2-b-x9', 'M 272 218 L 272 248'], ['isr2-b-x10', 'M 314 218 L 404 248'],
    ['isr2-b-x11', 'M 97 304 L 97 334'], ['isr2-b-x12', 'M 272 304 L 272 334'], ['isr2-b-x13', 'M 447 304 L 447 334']
  ];
  var PA_AID = PA_AR.map(function (b) { return b[0]; }), PA_AWID = PA_AW.map(function (w) { return w[0]; });
  var PA_ALLW = PA_W.concat(PA_AWID, ['isr2-b-wl', 'isr2-b-wc']);
  var PA_ALL = PA_N.concat(PA_AID, ['isr2-b-lapse', 'isr2-b-cancel', 'isr2-b-calc', 'isr2-b-side', 'isr2-b-moral']);
  var paArch = function (a, n) {
    /* n = how many layers are shown: 1 channels+api, 2 + core trio, 3 everything */
    var on = PA_AID.slice(0, n === 1 ? 4 : n === 2 ? 7 : 11);
    var w = PA_AWID.slice(0, n === 1 ? 3 : n === 2 ? 8 : 14);
    return { on: on.join(' '), w: w.join(' ') };
  };
  S.push({
    level: 'mid', id: 'policy-admin', title: '契約のライフサイクルと基幹システム', pillar: 'オペレーション', file: 'policy-admin.md',
    tag: '契約は<b>見積</b>から<b>更新</b>へと進みます。契約管理システムが持つ記録を、ほかのすべてのシステムが読みます。',
    code: paCode.join('\n'),
    html: svg(PA_W.map(function (w, k) { var x = 20 + k * 102 + 92; return wire(w, 'M ' + x + ' 65 L ' + (x + 10) + ' 65', {}); }).join('') +
      wire('isr2-b-wl', 'M 474 100 L 400 140', {}) + wire('isr2-b-wc', 'M 474 100 L 474 140', {}) +
      PA_AW.map(function (w) { return wire(w[0], w[1], {}); }).join('')) +
      PA.map(function (s, k) { return I('isr2-b-n' + k, 20 + k * 102, 30, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 92, h: 70, cls: 'isr2-node ' + s[2] + ' hidden' }); }).join('') +
      I('isr2-b-lapse', 330, 142, '<b>' + '失効' + '</b><small>' + '未払' + '</small>', { w: 90, h: 50, cls: 'isr2-node red hidden' }) +
      I('isr2-b-cancel', 432, 142, '<b>' + '解約' + '</b><small>' + '未経過分を返金' + '</small>', { w: 92, h: 50, cls: 'isr2-node gray hidden' }) +
      I('isr2-b-calc', 20, 215, '', { w: 505, cls: 'card blue hidden' }) +
      PA_AR.map(function (b) { return I(b[0], b[1], b[2], '<b>' + b[5] + '</b>' + (b[6] ? '<small>' + b[6] + '</small>' : ''), { w: b[3], h: b[4], cls: 'isr2-node ' + b[7] + ' hidden' }); }).join('') +
      I('isr2-b-side', 540, 20, '', { w: 240, cls: 'card gray isr2-side hidden' }) +
      moral('isr2-b-moral', 0, 400, 800, '1 つの契約記録を、すべてのシステムが読む'),
    steps: [
      { line: paAt('# 契約のライフサイクル', '見積 → 締結 → 発行 → 期中変更 → 更新'), say: 'すべては<b>見積</b>から始まります。代理店がRen さんの情報を入力し、料率エンジンが価格を返します。', run: function (a) {
        a.text('isr2-b-calc', hd('見積 · Ren Ito') + '<div class="field"><i>' + '自動車、4 月 1 日から 1 年' + '</i><b>' + yen(PA_E.old) + '</b></div>' + li('見積は短期間だけ有効な提示です。まだ何も補償されていません。'));
        side(a, 'isr2-b-side', '見積', ['ほとんどの見積は契約になりません。', '<b>見積から締結への転換率</b>は、価格と販売プロセスの競争力を示します。']);
        paint(a, PA_ALL, PA_N.join(' ') + ' isr2-b-calc isr2-b-side'); wires(a, PA_ALLW, PA_W.join(' ')); mark(a, PA_N, ['isr2-b-n0'], 'isr2-on');
      }, wait: 3800 },
      { line: paAt('見積 → 締結 → 発行 → 期中変更 → 更新'), say: 'Ren さんが同意：契約が<b>締結</b>され（補償開始）、書類と最初の請求書とともに<b>発行</b>されます。', run: function (a) {
        a.text('isr2-b-calc', hd('締結と発行') + li('<b>締結</b>：顧客が同意し、開始日からの補償が確定する。') + li('<b>発行</b>：証券番号、約款、証明書、支払方法（年払または月払）。'));
        side(a, 'isr2-b-side', '契約の記録', ['誰が被保険者か、何を補償するか、限度額、保険料、日付。', '保険金、収納、再保険はすべてこの記録を読みます。']);
        paint(a, PA_ALL, PA_N.join(' ') + ' isr2-b-calc isr2-b-side'); wires(a, PA_ALLW, PA_W.join(' ')); mark(a, PA_N, ['isr2-b-n1', 'isr2-b-n2'], 'isr2-on');
      }, wait: 3800 },
      { line: paAt('# 期中変更（異動）', '追加保険料 = (新しい年額 − 古い年額) × 残り月数 ÷ 12'), say: f('年の途中で Ren さんが息子を運転者に追加します。年間保険料は {0} になり、残り {1} か月なので <b>{2}</b> を追加で払います。', yen(PA_E.neu), PA_E.left, yen(PA_EXTRA)), run: function (a) {
        a.text('isr2-b-calc', hd('異動（期中変更）') + '<div class="field"><i>' + f('({0} − {1}) × {2} ÷ 12', yen(PA_E.neu), yen(PA_E.old), PA_E.left) + '</i><b>' + yen(PA_EXTRA) + '</b></div>' +
          li('変更のたびに、独自の発効日を持つ契約の新しい<b>バージョン</b>ができます。'));
        side(a, 'isr2-b-side', '異動', ['新しい車、新しい住所、新しい運転者。', 'システムは<b>事故の日に</b>何が補償されていたかに答えられなければなりません。']);
        paint(a, PA_ALL, PA_N.join(' ') + ' isr2-b-calc isr2-b-side'); wires(a, PA_ALLW, PA_W.join(' ')); mark(a, PA_N, ['isr2-b-n3'], 'isr2-on');
      }, wait: 4400 },
      { line: paAt('# 更新と失効', '満期前に更新案内、猶予期間後に失効', 'または終了：失効（未払）か解約'), say: '満期の前に<b>更新</b>の案内を送ります。猶予期間を過ぎても保険料が払われないと契約は<b>失効</b>し、顧客が<b>解約</b>することもできます。', run: function (a) {
        a.text('isr2-b-calc', hd('1 年の終わり') + li('<b>更新</b>：今年のデータで料率を見直し、案内を送り、保険料を集める。') + li('<b>失効</b>：猶予期間後も保険料が未払なら補償が終わる。') + li('<b>解約</b>：顧客が途中で終え、約款に従い未経過分が返る。'));
        side(a, 'isr2-b-side', '顧客を保つ', ['更新は保険会社にとって最も安く獲得できる契約です。', '<b>継続率</b> = 更新した契約 ÷ 更新対象の契約。']);
        paint(a, PA_ALL, PA_N.join(' ') + ' isr2-b-lapse isr2-b-cancel isr2-b-calc isr2-b-side'); wires(a, PA_ALLW, PA_W.join(' ') + ' isr2-b-wl isr2-b-wc'); mark(a, PA_N, ['isr2-b-n4'], 'isr2-on');
      }, wait: 4400 },
      { line: paAt('# 基幹システム', 'チャネル：代理店ポータル、Web とアプリ、コールセンター', '連携レイヤー（API）'), say: '次は背後のシステムです。<b>チャネル</b>（代理店、Web、コールセンター）は API の<b>連携レイヤー</b>を通じて基幹とやり取りします。', run: function (a) {
        var v = paArch(a, 1);
        side(a, 'isr2-b-side', 'アーキテクチャの例', ['チャネルは頻繁に変わりますが、基幹まで変える必要はありません。', '連携レイヤーが、安定した API の後ろに基幹を隠します。']);
        paint(a, PA_ALL, v.on + ' isr2-b-side'); wires(a, PA_ALLW, v.w); mark(a, PA_AID, [], 'isr2-on');
      }, wait: 4000 },
      { line: paAt('料率エンジン · 契約管理システム（PAS）· 収納'), say: '中心には、価格を出す<b>料率エンジン</b>、記録を持つ<b>契約管理システム</b>（PAS）、お金を集める<b>収納</b>があります。', run: function (a) {
        var v = paArch(a, 2);
        side(a, 'isr2-b-side', '中核の 3 つ', ['<b>PAS</b>：商品、契約、バージョン、更新。', '<b>料率</b>：別エンジンにすることが多く、価格をすばやく変えられる。', '<b>収納</b>：分割払、口座振替、返金。']);
        paint(a, PA_ALL, v.on + ' isr2-b-side'); wires(a, PA_ALLW, v.w); mark(a, PA_AID, ['isr2-b-pas'], 'isr2-on');
        a.send('isr2-b-c0', 'isr2-b-pas', 'quote');
      }, wait: 4200 },
      { line: paAt('保険金 · 顧客マスター · 再保険', 'データウェアハウス → 報告、アクチュアリー、当局'), say: '<b>保険金</b>、<b>顧客マスター</b>、<b>再保険</b>が契約の記録を読み、<b>データウェアハウス</b>が報告、アクチュアリー、当局にデータを渡します。', run: function (a) {
        var v = paArch(a, 3);
        side(a, 'isr2-b-side', 'データの流れ', ['保険金では事故日の補償を確認します。', '再保険では各契約のどれだけを出再するかを計算します。', 'アクチュアリーはウェアハウスから料率と準備金を計算します。']);
        paint(a, PA_ALL, v.on + ' isr2-b-side'); wires(a, PA_ALLW, v.w); mark(a, PA_AID, ['isr2-b-pas'], 'isr2-on');
        a.send('isr2-b-pas', 'isr2-b-dw', 'nightly');
      }, wait: 4400 },
      { line: paAt('# レガシー', '歴史の長い保険会社の多くは、今も基幹システムをメインフレームで動かしている', 'API で基幹の周りを近代化し、段階的に置き換える'), say: '歴史の長い保険会社の多くは、今も基幹を<b>メインフレーム</b>で動かしています。よくある道筋は、API で包んでから<b>段階的に</b>置き換えることです。', run: function (a) {
        var v = paArch(a, 3);
        side(a, 'isr2-b-side', '近代化', ['古い PAS には何十年分の商品が入っています。', '一括の置き換えは危険です。商品ごとに移行します。', '契約の履歴を残す：請求は何年も後に来ることがあります。']);
        paint(a, PA_ALL, v.on + ' isr2-b-side'); wires(a, PA_ALLW, v.w); mark(a, PA_AID, ['isr2-b-pas', 'isr2-b-api'], 'isr2-on');
      }, wait: 4400 },
      { line: paAt('# まとめ', '契約の記録が唯一の正しい情報源'), say: 'すべてのシステムが<b>契約の記録</b>を読みます。正しく、バージョン管理し、取り出しやすく保ちましょう。', run: function (a) {
        var v = paArch(a, 3);
        side(a, 'isr2-b-side', 'ポイント', ['見積 → 締結 → 発行 → 変更 → 更新、または失効・解約。', '期中変更は日割り（月割り）。', '中心に PAS、その周りにチャネルとデータ。']);
        paint(a, PA_ALL, v.on + ' isr2-b-side isr2-b-moral'); wires(a, PA_ALLW, v.w); mark(a, PA_AID, ['isr2-b-pas'], 'isr2-on');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. The claims process ======================= */
  var clCode = [
    '# 保険金支払のプロセス',
    '事故受付 → 振り分け → 査定 → 備金 → 支払 → 終了',
    '',
    '# 事故受付（FNOL）',
    '顧客が報告：アプリ、電話、代理店',
    '',
    '# 振り分け',
    '単純 → ファストトラック · 複雑 → 損害調査担当 · 疑わしい → SIU',
    '',
    '# 査定と備金',
    '費用を見積もり、支払備金を設定し、事実が判明するたびに更新する',
    '',
    '# 支払と終了',
    '支払額 = 合意した費用 − 免責金額',
    '責任のある相手から回収する（代位求償）',
    '日本の自動車保険：保険会社が契約者に代わって交渉する（示談代行）',
    '',
    '# 備金',
    '支払備金：既知の請求で、まだ未払のもの',
    'IBNR：既発生未報告',
    '',
    '# 指標',
    '処理日数、ストレート・スルー率、顧客満足度',
    '',
    '# まとめ',
    '保険金支払は約束を果たすこと：速く、公正に、十分な備金で'
  ];
  var clAt = finder('claims-process', clCode);
  var CL = [['事故受付', '報告', 'blue'], ['振り分け', '経路を決める', 'purple'], ['査定', '見積もる', 'amber'], ['準備金', '取り置く', 'gray'], ['支払', '支払', 'green'], ['終了', '回収', 'gray']];
  var CL_N = ids('isr2-c-n', 6), CL_W = ids('isr2-c-w', 5);
  /* Hana Mori's claim, ¥ */
  var CL_C = { init: 300000, est: 480000, ded: 50000 };
  var CL_PAY = CL_C.est - CL_C.ded;
  /* reserve on day 0, 3, 10, 20 (after payment) */
  var CL_RES = [[0, CL_C.init], [3, CL_C.est], [10, CL_C.est], [20, 0]];
  /* one month: [lane, claims, average days] */
  var CL_LANE = [['ファストトラック', 550, 2, 'green'], ['損害調査担当', 400, 18, 'amber'], ['SIU', 50, 40, 'red']];
  var CL_TOT = sum(CL_LANE.map(function (l) { return l[1]; }));
  var CL_AVG = sum(CL_LANE.map(function (l) { return l[1] * l[2]; })) / CL_TOT;
  /* portfolio, ¥ billion */
  var CL_PF = { paid: 40, cas: 25, ibnr: 10 };
  var CL_ULT = CL_PF.paid + CL_PF.cas + CL_PF.ibnr;
  if (CL_PAY !== 430000 || CL_TOT !== 1000 || CL_AVG !== 10.3 || CL_ULT !== 75) throw new Error('claims-process: data');
  var CL_LB = ids('isr2-c-lb', 3), CL_LL = ids('isr2-c-ll', 3);
  var CL_RB = ids('isr2-c-rb', 4), CL_RL = ids('isr2-c-rl', 4);
  var CL_PB = ['isr2-c-pf0', 'isr2-c-pf1', 'isr2-c-pf2', 'isr2-c-pfh', 'isr2-c-pfl'];
  var CL_RPX = 110 / 480000, CL_PPX = 6;
  var CL_ALL = CL_N.concat(CL_LB, CL_LL, CL_RB, CL_RL, CL_PB, ['isr2-c-card', 'isr2-c-rh', 'isr2-c-side', 'isr2-c-moral']);
  var clStep = function (a, on) { mark(a, CL_N, on.map(function (k) { return 'isr2-c-n' + k; }), 'isr2-on'); };
  S.push({
    level: 'mid', id: 'claims-process', title: '保険金支払のプロセス', pillar: '保険金', file: 'claims.md',
    tag: '請求は<b>事故受付</b>から<b>支払</b>へと進み、その費用を追う備金が付いて回ります。',
    code: clCode.join('\n'),
    html: svg(CL_W.map(function (w, k) { var x = 20 + k * 86 + 78; return wire(w, 'M ' + x + ' 60 L ' + (x + 8) + ' 60', {}); }).join('')) +
      CL.map(function (s, k) { return I('isr2-c-n' + k, 20 + k * 86, 30, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 78, h: 60, cls: 'isr2-node ' + s[2] + ' hidden' }); }).join('') +
      I('isr2-c-card', 20, 112, '', { w: 505, cls: 'card blue hidden' }) +
      CL_LANE.map(function (l, k) {
        return I('isr2-c-ll' + k, 20, 262 + k * 40, f('{0} · {1} 日', l[0], l[2]), { w: 150, cls: 'isr2-bl isr2-r hidden' }) +
          I('isr2-c-lb' + k, 180, 256 + k * 40, '<span class="isr2-bl">' + l[1] + '</span>', { w: Math.max(40, Math.round(l[1] * 0.6)), h: 28, cls: 'isr2-bar ' + l[3] + ' hidden', style: 'padding:5px 6px' });
      }).join('') +
      I('isr2-c-rh', 20, 236, 'Hana さんの請求の支払備金（¥）', { w: 505, cls: 'isr2-cap hidden' }) +
      CL_RES.map(function (r, k) {
        var h = Math.max(3, Math.round(r[1] * CL_RPX));
        return I('isr2-c-rb' + k, 60 + k * 120, 390 - h, '', { w: 60, h: h, cls: 'isr2-bar ' + (r[1] ? 'purple' : 'green') + ' hidden' }) +
          I('isr2-c-rl' + k, 30 + k * 120, 370 - h, f('{0} 日目 · {1}', r[0], r[1] ? (r[1] / 1000) + 'k' : 'paid'), { w: 120, cls: 'isr2-bl isr2-c hidden' });
      }).join('') +
      I('isr2-c-pfh', 20, 250, f('Kaede の 1 年分の全請求（¥ 十億）· 最終 {0}', CL_ULT), { w: 505, cls: 'isr2-cap hidden' }) +
      I('isr2-c-pf0', 20, 280, '<span class="isr2-bl">' + CL_PF.paid + '</span>', { w: CL_PF.paid * CL_PPX, h: 40, cls: 'isr2-bar green hidden', style: 'padding:10px 6px' }) +
      I('isr2-c-pf1', 20 + CL_PF.paid * CL_PPX, 280, '<span class="isr2-bl">' + CL_PF.cas + '</span>', { w: CL_PF.cas * CL_PPX, h: 40, cls: 'isr2-bar amber hidden', style: 'padding:10px 6px' }) +
      I('isr2-c-pf2', 20 + (CL_PF.paid + CL_PF.cas) * CL_PPX, 280, '<span class="isr2-bl">' + CL_PF.ibnr + '</span>', { w: CL_PF.ibnr * CL_PPX, h: 40, cls: 'isr2-bar red hidden', style: 'padding:10px 6px' }) +
      I('isr2-c-pfl', 20, 330, '<span class="chip green">' + '支払済' + '</span> <span class="chip amber">' + '支払備金' + '</span> <span class="chip red">' + 'IBNR' + '</span>', { w: 505, cls: 'hidden' }) +
      I('isr2-c-side', 540, 20, '', { w: 240, cls: 'card gray isr2-side hidden' }) +
      moral('isr2-c-moral', 0, 400, 800, '保険金支払は約束を果たすこと：速く、公正に、十分な備金で'),
    steps: [
      { line: clAt('# 保険金支払のプロセス', '事故受付 → 振り分け → 査定 → 備金 → 支払 → 終了'), say: '請求は 6 つのステップを通ります：<b>事故受付</b>、振り分け、査定、備金、支払、終了です。', run: function (a) {
        a.text('isr2-c-card', hd('Hana Mori さんの請求') + li('Hana さんは駐車場で車をバックさせて柱にぶつけました。けが人はなく、後部が大きくへこみました。'));
        side(a, 'isr2-c-side', '保険金の流れ', ['どの保険会社も、呼び方は違ってもこのステップを踏みます。', '速さは大事ですが、金額を正しくすることも大事です。']);
        paint(a, CL_ALL, CL_N.join(' ') + ' isr2-c-card isr2-c-side'); wires(a, CL_W, CL_W.join(' ')); clStep(a, []);
      }, wait: 3600 },
      { line: clAt('# 事故受付（FNOL）', '顧客が報告：アプリ、電話、代理店'), say: '<b>事故受付</b>（FNOL）：Hana さんは写真付きでアプリから報告します。システムは事故日に契約が有効だったかを確認します。', run: function (a) {
        a.text('isr2-c-card', hd('事故受付 · 0 日目') + li('誰が、何を、いつ、どこで。損傷の写真。') + li('確認：事故日に契約が有効か、車と運転者が補償対象か。') + li('請求番号がすぐに発行されます。'));
        side(a, 'isr2-c-side', '最初の報告', ['よい受付データで、その後のすべてのステップが速くなります。', '写真付きのデジタル受付が今では一般的です。']);
        paint(a, CL_ALL, CL_N.join(' ') + ' isr2-c-card isr2-c-side'); wires(a, CL_W, CL_W.join(' ')); clStep(a, [0]);
      }, wait: 4000 },
      { line: clAt('# 振り分け', '単純 → ファストトラック · 複雑 → 損害調査担当 · 疑わしい → SIU'), say: f('<b>振り分け</b>で各請求の経路を決めます：月 {1} 件のうち {0} 件がファストトラック、{2} 件が損害調査担当、{3} 件が特別調査部門（<b>SIU</b>）へ。', CL_LANE[0][1], num(CL_TOT), CL_LANE[1][1], CL_LANE[2][1]), run: function (a) {
        a.text('isr2-c-card', hd('振り分けのルールとスコア') + li('小さく明確な損傷 → <b>ファストトラック</b>。') + li('けが、争い、高額 → <b>損害調査担当</b>。') + li('不正の兆候 → <b>SIU</b>（特別調査部門）。'));
        side(a, 'isr2-c-side', '振り分ける理由', ['大半の請求は単純です。難しい案件の後ろで待たせないようにします。', 'Hana さんの請求：明確で ¥1,000,000 未満 → ファストトラック。']);
        paint(a, CL_ALL, CL_N.join(' ') + ' isr2-c-card isr2-c-side ' + CL_LB.concat(CL_LL).join(' ')); wires(a, CL_W, CL_W.join(' ')); clStep(a, [1]);
      }, wait: 4400 },
      { line: clAt('# 査定と備金', '費用を見積もり、支払備金を設定し、事実が判明するたびに更新する'), say: f('受付時に<b>支払備金</b> {0}（この種類の平均）を設定します。3 日目に修理見積が届き、備金は <b>{1}</b> に上がります。', yen(CL_C.init), yen(CL_C.est)), run: function (a) {
        a.text('isr2-c-card', hd('査定') + li(f('修理工場の見積：{0}。写真と照らして確認。', yen(CL_C.est))) + li('備金は、この請求にかかる費用についての保険会社の最善の見積もりです。'));
        side(a, 'isr2-c-side', '支払備金', ['この請求のために会計上取り置くお金。', '新しい事実がわかるたびに更新します。', '低すぎると損失を隠し、高すぎると利益を隠します。']);
        paint(a, CL_ALL, CL_N.join(' ') + ' isr2-c-card isr2-c-side isr2-c-rh ' + CL_RB.slice(0, 3).concat(CL_RL.slice(0, 3)).join(' ')); wires(a, CL_W, CL_W.join(' ')); clStep(a, [2, 3]);
      }, wait: 4600 },
      { line: clAt('# 支払と終了', '支払額 = 合意した費用 − 免責金額'), say: f('<b>支払</b>：{0} から免責金額 {1} を引いた <b>{2}</b> を修理工場に支払います。備金はゼロになります。', yen(CL_C.est), yen(CL_C.ded), yen(CL_PAY)), run: function (a) {
        a.text('isr2-c-card', hd('支払 · 20 日目') + '<div class="field"><i>' + f('{0} − {1}', yen(CL_C.est), yen(CL_C.ded)) + '</i><b>' + yen(CL_PAY) + '</b></div>' + li('免責金額は Hana さんが自分で工場に払います。'));
        side(a, 'isr2-c-side', '支払済', ['支払うと、お金は備金から<b>支払済</b>に移ります。', '発生 = 支払済 + 備金。これでこの請求の総費用が確定します。']);
        paint(a, CL_ALL, CL_N.join(' ') + ' isr2-c-card isr2-c-side isr2-c-rh ' + CL_RB.concat(CL_RL).join(' ')); wires(a, CL_W, CL_W.join(' ')); clStep(a, [4]);
        a.send('isr2-c-n4', 'isr2-c-card', '¥');
      }, wait: 4400 },
      { line: clAt('責任のある相手から回収する（代位求償）', '日本の自動車保険：保険会社が契約者に代わって交渉する（示談代行）'), say: '<b>終了</b>の前に、保険会社は責任のある相手からできるだけ回収します（<b>代位求償</b>）。日本では、自動車保険会社が契約者に代わって相手方と交渉もします（示談代行）。', run: function (a) {
        a.text('isr2-c-card', hd('終了') + li('<b>代位求償</b>：支払った後、保険会社が顧客の相手方への請求権を引き継ぐ。') +
          li('<b>示談代行</b>：他の車との事故では、保険会社が顧客に代わって示談交渉を行う。') + li('Hana さんがぶつけたのは柱なので回収先はなく、請求は終了します。'));
        side(a, 'isr2-c-side', '終了', ['回収で保険金の正味の費用が減ります。', 'これ以上何もないと見込まれたらファイルを閉じます。再開もできます。']);
        paint(a, CL_ALL, CL_N.join(' ') + ' isr2-c-card isr2-c-side'); wires(a, CL_W, CL_W.join(' ')); clStep(a, [5]);
      }, wait: 4800 },
      { line: clAt('# 備金', '支払備金：既知の請求で、まだ未払のもの', 'IBNR：既発生未報告'), say: f('1 年間で：支払済 {0}、支払備金 {1}、さらに発生したがまだ報告されていない請求のための <b>IBNR {2}</b>。最終費用：{3}（¥ 十億）。', CL_PF.paid, CL_PF.cas, CL_PF.ibnr, CL_ULT), run: function (a) {
        a.text('isr2-c-card', hd('貸借対照表の備金') + li('<b>支払備金</b>：保険金担当者が請求ごとに設定する。') + li('<b>IBNR</b>：報告が数か月や数年遅れる損害があるため、アクチュアリーが過去のパターンから推定する。'));
        side(a, 'isr2-c-side', 'IBNR が必要な理由', ['賠償責任の請求は事故の何年も後に来ることがあります。', 'IBNR がないと、今年の利益が高く見えすぎます。', '推定の方法は上級の「アクチュアリーの基礎」で説明します。']);
        paint(a, CL_ALL, CL_N.join(' ') + ' isr2-c-card isr2-c-side ' + CL_PB.join(' ')); wires(a, CL_W, CL_W.join(' ')); clStep(a, [3]);
      }, wait: 4800 },
      { line: clAt('# 指標', '処理日数、ストレート・スルー率、顧客満足度'), say: f('今月の平均<b>処理日数</b>：{0} 日。ファストトラックは 2 日ですが、SIU の案件は 40 日かかります。', CL_AVG), run: function (a) {
        a.text('isr2-c-card', hd('保険金の KPI') + '<div class="field"><i>' + '平均処理日数（受付から支払まで）' + '</i><b>' + f('{0} 日', CL_AVG) + '</b></div>' +
          '<div class="field"><i>' + 'ファストトラックの割合' + '</i><b>' + Math.round(100 * CL_LANE[0][1] / CL_TOT) + '%</b></div>' + li('ほかに：顧客満足度、再開率、漏れ（過払い）、1 件あたりの費用。'));
        side(a, 'isr2-c-side', '流れを測る', ['平均 1 つでは長い尾が隠れます。経路ごとに報告しましょう。', '速くても誤った支払は<b>漏れ</b>です。']);
        paint(a, CL_ALL, CL_N.join(' ') + ' isr2-c-card isr2-c-side ' + CL_LB.concat(CL_LL).join(' ')); wires(a, CL_W, CL_W.join(' ')); clStep(a, []);
      }, wait: 4400 },
      { line: clAt('# まとめ', '保険金支払は約束を果たすこと：速く、公正に、十分な備金で'), say: '保険金支払は約束を果たす場です：単純な請求は<b>速く</b>、難しい請求は<b>慎重に</b>、そして常に<b>十分な備金</b>で。', run: function (a) {
        a.text('isr2-c-card', hd('Hana さんの請求、最初から最後まで') + li(f('0 日目に報告 · 備金 {0} → {1} · 20 日目に {2} を支払。', yen(CL_C.init), yen(CL_C.est), yen(CL_PAY))));
        side(a, 'isr2-c-side', 'ポイント', ['事故受付 → 振り分け → 査定 → 備金 → 支払 → 終了。', '発生 = 支払済 + 備金（ポートフォリオでは + IBNR）。', '振り分けで単純な請求を速く保つ。']);
        paint(a, CL_ALL, CL_N.join(' ') + ' isr2-c-card isr2-c-side isr2-c-moral'); wires(a, CL_W, CL_W.join(' ')); clStep(a, []);
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. Insurance KPIs ======================= */
  var kpCode = [
    '# 収入保険料と既経過保険料',
    '収入：今年販売した契約の保険料',
    '既経過：すでに提供した補償の部分',
    '',
    '# 発生保険金',
    '発生 = 支払済 + 備金の増減',
    '',
    '# 比率（既経過保険料ベース）',
    '損害率 = 発生保険金 ÷ 既経過保険料',
    '事業費率 = 経費 ÷ 保険料',
    'コンバインド・レシオ = 損害率 + 事業費率',
    '100% 未満 = 保険引受利益',
    '',
    '# 種目別',
    '合計の中に赤字の種目が隠れることがある',
    '',
    '# 生命保険：継続率',
    '13 か月目継続率 = まだ有効な契約 ÷ 販売した契約',
    '',
    '# まとめ',
    'コンバインド・レシオは種目別に、継続率はチャネル別に読む'
  ];
  var kpAt = finder('insurance-kpis', kpCode);
  /* written vs earned: ¥120,000 annual policy written 1 October; fiscal year ends 31 March */
  var KP_WE = { prem: 120000, months: 6 };
  var KP_EARN = KP_WE.prem * KP_WE.months / 12;
  /* Kaede, ¥ billion: [line, earned premium, incurred losses, expenses] */
  var KP_LOB = [['自動車', 50, 35, 15], ['火災', 20, 9, 7], ['賠償責任', 10, 8, 4]];
  var KP_EP = sum(KP_LOB.map(function (l) { return l[1]; })), KP_L = sum(KP_LOB.map(function (l) { return l[2]; })), KP_E = sum(KP_LOB.map(function (l) { return l[3]; }));
  var KP_PAID = 45, KP_DRES = KP_L - KP_PAID;
  var pct = function (x, y) { return Math.round(1000 * x / y) / 10; };
  var KP_LR = pct(KP_L, KP_EP), KP_ER = pct(KP_E, KP_EP), KP_CR = Math.round(10 * (KP_LR + KP_ER)) / 10;
  var KP_LOBR = KP_LOB.map(function (l) { return [pct(l[2], l[1]), pct(l[3], l[1])]; });
  /* Hoshi Mutual: 10,000 policies sold; in force at month 13, 25, 37 */
  var KP_SOLD = 10000, KP_IF = [8900, 8100, 7600];
  var KP_PER = KP_IF.map(function (n) { return pct(n, KP_SOLD); });
  if (KP_EARN !== 60000 || KP_EP !== 80 || KP_L !== 52 || KP_E !== 26 || KP_DRES !== 7 || KP_LR !== 65 || KP_ER !== 32.5 || KP_CR !== 97.5 ||
    KP_LOBR[0][0] + KP_LOBR[0][1] !== 100 || KP_LOBR[1][0] + KP_LOBR[1][1] !== 80 || KP_LOBR[2][0] + KP_LOBR[2][1] !== 120 || KP_PER[0] !== 89) throw new Error('insurance-kpis: data');
  /* combined-ratio bars: 100% = 300 px from x 150 */
  var KP_X = 150, KP_PX = 3;
  var KP_CB = ['isr2-d-tl', 'isr2-d-te', 'isr2-d-tn', 'isr2-d-tv'];
  var KP_LB = [], KP_LT = [];
  KP_LOB.forEach(function (l, k) { KP_LB.push('isr2-d-l' + k, 'isr2-d-e' + k); KP_LT.push('isr2-d-n' + k, 'isr2-d-v' + k); });
  var KP_PB = ids('isr2-d-pb', 3), KP_PL = ids('isr2-d-pl', 3);
  var KP_ALL = KP_CB.concat(KP_LB, KP_LT, KP_PB, KP_PL, ['isr2-d-y', 'isr2-d-yw', 'isr2-d-ye', 'isr2-d-card', 'isr2-d-line', 'isr2-d-side', 'isr2-d-moral']);
  var KP_Y = { x: 20, w: 480 };
  S.push({
    level: 'mid', id: 'insurance-kpis', title: '損害率、事業費率、コンバインド・レシオ', pillar: 'KPI', file: 'kpis.md',
    tag: '<b>コンバインド・レシオ</b>（(損害 + 経費) ÷ 保険料）は引受で稼げているかを、<b>継続率</b>は生命保険の顧客が残っているかを示します。',
    code: kpCode.join('\n'),
    html:
      I('isr2-d-y', KP_Y.x, 30, '<span>' + '4 月' + '</span><span>' + '10 月' + '</span><span>' + '3 月（期末）' + '</span><span>' + '9 月' + '</span>', { w: KP_Y.w, cls: 'isr2-ax hidden', style: 'display:flex;justify-content:space-between' }) +
      I('isr2-d-yw', KP_Y.x + KP_Y.w / 2, 54, '<span class="isr2-bl">' + '保険年度' + '</span>', { w: KP_Y.w / 2, h: 34, cls: 'isr2-bar blue hidden', style: 'padding:8px 6px' }) +
      I('isr2-d-ye', KP_Y.x + KP_Y.w / 2, 96, '<span class="isr2-bl">' + '既経過' + '</span>', { w: KP_Y.w / 4, h: 34, cls: 'isr2-bar green hidden', style: 'padding:8px 6px' }) +
      I('isr2-d-card', 20, 150, '', { w: 505, cls: 'card blue hidden' }) +
      I('isr2-d-tl', KP_X, 300, '', { w: Math.round(KP_LR * KP_PX), h: 40, cls: 'isr2-bar red hidden' }) +
      I('isr2-d-te', KP_X + Math.round(KP_LR * KP_PX), 300, '', { w: Math.round(KP_ER * KP_PX), h: 40, cls: 'isr2-bar amber hidden' }) +
      I('isr2-d-tn', 20, 312, 'Kaede 合計', { w: 120, cls: 'isr2-bl isr2-r hidden' }) +
      I('isr2-d-tv', KP_X, 346, f('損害 {0}% + 経費 {1}% = <b>{2}%</b>', KP_LR, KP_ER, KP_CR), { w: 360, cls: 'isr2-bl hidden' }) +
      KP_LOB.map(function (l, k) {
        var y = 170 + k * 66, lw = Math.round(KP_LOBR[k][0] * KP_PX), ew = Math.round(KP_LOBR[k][1] * KP_PX);
        return I('isr2-d-n' + k, 20, y + 10, l[0], { w: 120, cls: 'isr2-bl isr2-r hidden' }) +
          I('isr2-d-l' + k, KP_X, y, '', { w: lw, h: 36, cls: 'isr2-bar red hidden' }) +
          I('isr2-d-e' + k, KP_X + lw, y, '', { w: ew, h: 36, cls: 'isr2-bar amber hidden' }) +
          I('isr2-d-v' + k, KP_X, y + 40, f('{0}% + {1}% = {2}%', KP_LOBR[k][0], KP_LOBR[k][1], KP_LOBR[k][0] + KP_LOBR[k][1]), { w: 300, cls: 'isr2-bl hidden' });
      }).join('') +
      I('isr2-d-line', KP_X + 100 * KP_PX, 160, '<span class="isr2-ax">100%</span>', { w: 2, h: 230, cls: 'hidden', style: 'background:var(--text);opacity:.6' }) +
      KP_IF.map(function (n, k) {
        var h = Math.round(KP_PER[k] * 2);
        return I('isr2-d-pb' + k, 90 + k * 140, 385 - h, '<span class="isr2-bl">' + KP_PER[k] + '%</span>', { w: 80, h: h, cls: 'isr2-bar purple hidden', style: 'padding:6px;text-align:center' }) +
          I('isr2-d-pl' + k, 70 + k * 140, 385 - h - 22, f('{0} か月目', [13, 25, 37][k]), { w: 120, cls: 'isr2-bl isr2-c hidden' });
      }).join('') +
      I('isr2-d-side', 540, 20, '', { w: 240, cls: 'card gray isr2-side hidden' }) +
      moral('isr2-d-moral', 0, 400, 800, '100% 未満は利益。ただし種目ごとに読む'),
    steps: [
      { line: kpAt('# 収入保険料と既経過保険料', '収入：今年販売した契約の保険料', '既経過：すでに提供した補償の部分'), say: f('10 月 1 日に販売した {0} の契約は、3 月 31 日の期末までに補償の半分しか提供していません：<b>既経過は {1}</b>、残りは未経過です。', yen(KP_WE.prem), yen(KP_EARN)), run: function (a) {
        a.text('isr2-d-card', hd('収入と既経過') + '<div class="field"><i>' + '今年の収入保険料' + '</i><b>' + yen(KP_WE.prem) + '</b></div>' +
          '<div class="field"><i>' + f('既経過（12 か月中 {0} か月）', KP_WE.months) + '</i><b>' + yen(KP_EARN) + '</b></div>' + li('未経過分は負債として持ちます：顧客にまだ負っている補償です。'));
        side(a, 'isr2-d-side', 'なぜ既経過？', ['比率は、保険金を<b>同じ</b>補償期間の保険料と比べます。', '日本の保険会社の会計年度はふつう 3 月 31 日に終わります。']);
        paint(a, KP_ALL, 'isr2-d-y isr2-d-yw isr2-d-ye isr2-d-card isr2-d-side');
      }, wait: 4400 },
      { line: kpAt('# 発生保険金', '発生 = 支払済 + 備金の増減'), say: f('<b>発生保険金</b> = 支払済 + 備金の増減：支払 {0} + 備金の増加 {1} = <b>{2}</b>（¥ 十億）。', KP_PAID, KP_DRES, KP_L), run: function (a) {
        a.text('isr2-d-card', hd('Kaede General · 今年（¥ 十億）') + '<div class="field"><i>' + '既経過保険料' + '</i><b>' + KP_EP + '</b></div>' +
          '<div class="field"><i>' + '支払保険金' + '</i><b>' + KP_PAID + '</b></div>' + '<div class="field"><i>' + '備金の増加' + '</i><b>' + KP_DRES + '</b></div>' +
          '<div class="field"><i>' + '発生保険金' + '</i><b>' + KP_L + '</b></div>' + '<div class="field"><i>' + '経費' + '</i><b>' + KP_E + '</b></div>');
        side(a, 'isr2-d-side', '支払ではなく発生で', ['支払保険金だけでは、まだ未決の請求を見落とします。', '備金によって、今年の事故の費用を今年に計上できます。']);
        paint(a, KP_ALL, 'isr2-d-card isr2-d-side');
      }, wait: 4400 },
      { line: kpAt('損害率 = 発生保険金 ÷ 既経過保険料'), say: f('<b>損害率</b> = {0} ÷ {1} = 既経過保険料の <b>{2}%</b> が保険金に使われました。', KP_L, KP_EP, KP_LR), run: function (a) {
        a.text('isr2-d-card', hd('損害率') + '<div class="field"><i>' + f('{0} ÷ {1}', KP_L, KP_EP) + '</i><b>' + KP_LR + '%</b></div>' + li('自動車や火災は 55–70% 程度のことが多いです（例示の範囲）。種目と市場によります。'));
        side(a, 'isr2-d-side', '損害率', ['料率と引受の質を測る中心的な指標。', '保険会社は損害調査費を損害に含めることがよくあります。']);
        paint(a, KP_ALL, 'isr2-d-card isr2-d-side isr2-d-tl isr2-d-tn isr2-d-line');
      }, wait: 4200 },
      { line: kpAt('事業費率 = 経費 ÷ 保険料'), say: f('<b>事業費率</b> = {0} ÷ {1} = <b>{2}%</b>：手数料、人件費、システム、事務所。', KP_E, KP_EP, KP_ER), run: function (a) {
        a.text('isr2-d-card', hd('事業費率') + '<div class="field"><i>' + f('{0} ÷ {1}', KP_E, KP_EP) + '</i><b>' + KP_ER + '%</b></div>' + li('この比率を収入保険料で割る会社もあります。必ず定義を確認しましょう。'));
        side(a, 'isr2-d-side', '事業費率', ['代理店手数料が最大の項目であることが多いです。', 'デジタル販売と自動化で下がります。']);
        paint(a, KP_ALL, 'isr2-d-card isr2-d-side isr2-d-tl isr2-d-te isr2-d-tn isr2-d-line');
      }, wait: 4200 },
      { line: kpAt('コンバインド・レシオ = 損害率 + 事業費率', '100% 未満 = 保険引受利益'), say: f('<b>コンバインド・レシオ</b> = {0}% + {1}% = <b>{2}%</b>。100% 未満なので、Kaede は小さな<b>保険引受利益</b>を出しました。', KP_LR, KP_ER, KP_CR), run: function (a) {
        a.text('isr2-d-card', hd('コンバインド・レシオ') + '<div class="field"><i>' + f('{0}% + {1}%', KP_LR, KP_ER) + '</i><b>' + KP_CR + '%</b></div>' + li(f('保険引受利益 = {0} − {1} − {2} = {3}（¥ 十億）。', KP_EP, KP_L, KP_E, KP_EP - KP_L - KP_E)));
        side(a, 'isr2-d-side', '最重要の KPI', ['100% 未満：引受で稼げている。', '100% 超：赤字で、運用収益で穴を埋める必要がある。']);
        paint(a, KP_ALL, 'isr2-d-card isr2-d-side isr2-d-tl isr2-d-te isr2-d-tn isr2-d-tv isr2-d-line');
      }, wait: 4400 },
      { line: kpAt('# 種目別', '合計の中に赤字の種目が隠れることがある'), say: '種目別では、<b>火災 80%</b> は高収益、<b>自動車 100%</b> はとんとん、<b>賠償責任 120%</b> は赤字です。合計 97.5% がこれを隠していました。', run: function (a) {
        side(a, 'isr2-d-side', '中身を見る', ['賠償責任には値上げか引受の厳格化が必要です。', '火災も大きな火災の年があれば赤字になり得ます。複数年で確認しましょう。', '赤 = 損害率、黄 = 事業費率。']);
        paint(a, KP_ALL, KP_LB.concat(KP_LT).join(' ') + ' isr2-d-line isr2-d-side');
        a.flash('isr2-d-l2');
      }, wait: 4600 },
      { line: kpAt('# 生命保険：継続率', '13 か月目継続率 = まだ有効な契約 ÷ 販売した契約'), say: f('生命保険会社では<b>継続率</b>が重要です：Hoshi Mutual が販売した {0} 件のうち、13 か月目にまだ有効なのは {1} 件で、<b>{2}%</b> です。', num(KP_SOLD), num(KP_IF[0]), KP_PER[0]), run: function (a) {
        a.text('isr2-d-card', hd('継続率 · Hoshi Mutual Life') + li('生命保険の契約は販売に費用がかかります（手数料、診査）。早く失効すると、その費用は回収できません。') + li('継続率が低いのは不適切な販売の兆候でもあります。'));
        side(a, 'isr2-d-side', '継続率', ['13、25、37 か月目がよく使われる確認点です。', 'チャネル、商品、募集人ごとに比べます。']);
        paint(a, KP_ALL, 'isr2-d-card isr2-d-side ' + KP_PB.concat(KP_PL).join(' '));
      }, wait: 4400 },
      { line: kpAt('# まとめ', 'コンバインド・レシオは種目別に、継続率はチャネル別に読む'), say: '損害保険は種目別の<b>コンバインド・レシオ</b>、生命保険はチャネル別の<b>継続率</b>を使います。常に同じ定義で。', run: function (a) {
        a.text('isr2-d-card', hd('KPI 早見表') +
          '<div class="field"><i>' + '損害率' + '</i><b>' + KP_LR + '%</b></div>' + '<div class="field"><i>' + '事業費率' + '</i><b>' + KP_ER + '%</b></div>' +
          '<div class="field"><i>' + 'コンバインド・レシオ' + '</i><b>' + KP_CR + '%</b></div>' + '<div class="field"><i>' + '13 か月目継続率' + '</i><b>' + KP_PER[0] + '%</b></div>');
        side(a, 'isr2-d-side', 'ポイント', ['既経過保険料、発生保険金。', 'コンバインド・レシオ = 損害率 + 事業費率。', 'ほかの KPI：継続率（更新率）、処理日数、ソルベンシー比率。']);
        paint(a, KP_ALL, 'isr2-d-card isr2-d-side isr2-d-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'underwriting': {
      facts: [
        ['引受', 'リスクを受けるか、いくらで、どんな条件で受けるかを決めること'],
        ['料率要素', '請求を予測する特性（年齢、走行距離、所在地、建物の種類）'],
        ['割増', '標準より高いリスクへの追加料金'],
        ['不担保', '補償から外す特定のリスク'],
        ['引受方針', '保険会社が引き受けたいリスク。引受ガイドラインに書かれる'],
        ['告知義務 kokuchi gimu', '保険会社の質問に正直に答える申込者の義務。生命保険や医療保険で特に重要']
      ],
      pitfalls: [
        '保護すべき特性の代理変数になる料率要素：公平性と規制により使えるものは限られます。',
        '誰も責任を持たないルールエンジン：ルールが積み重なって矛盾し、なぜ回付されたのか誰もわからなくなります。',
        '引受を緩めて成長する：新契約の損害率に 1〜2 年後に表れます。'
      ],
      uses: [
        '企業向け（工場、船舶）は専門家が 1 件ずつ引き受けます。',
        '個人向け（自動車、住宅）は大半が自動で料率計算され、特殊な案件だけ回付されます。'
      ],
      interview: [
        { q: 'なぜすべての運転者に同じ価格を付けないのですか？', a: 'リスクの低い運転者は払いすぎて他社に移り、プールはリスクの高い人で埋まり、価格は上がり続けることになるからです（逆選択）。' },
        { q: 'よい回付ルールの条件は？', a: '料率表で判断できない案件を狙い、責任者と理由がはっきりしていて、回付件数や引受担当者の判断が測定されていることです。' }
      ]
    },
    'policy-admin': {
      facts: [
        ['見積 / 締結 / 発行', '価格を提示 / 顧客が同意し補償開始 / 契約書類を作成'],
        ['異動', '契約の期中変更。ふつう保険料を日割り（月割り）で変える'],
        ['失効', '保険料が払われなかったために契約が終わること'],
        ['PAS', '契約管理システム：商品と契約の記録の要となるシステム'],
        ['料率エンジン', '料率要素とルールから保険料を計算する'],
        ['継続率', '更新した契約 ÷ 更新対象の契約']
      ],
      pitfalls: [
        'バージョン管理せずに契約を上書きする：保険金では事故日の補償を知る必要があります。',
        '基幹の一括置き換え：そうしたプログラムの多くは遅れます。商品ごとの移行のほうが安全です。',
        'マスターなしで契約データを多くのシステムにコピーする：名前や住所が食い違っていきます。'
      ],
      uses: [
        '日本の代理店ポータルでは、代理店がその場で見積・発行でき、保険会社の基幹と API でつながっていることも多いです。',
        'データウェアハウスはアクチュアリーの料率計算、準備金、規制報告にデータを渡します。'
      ],
      interview: [
        { q: '残り 6 か月で運転者を追加し、年間保険料が ¥36,000 から ¥72,000 になります。請求額は？', a: '(¥72,000 − ¥36,000) × 6 ÷ 12 = ¥18,000.' },
        { q: '基幹の前に連携レイヤーを置くのはなぜ？', a: 'チャネルは速く変わります。安定した API があれば基幹に触れずに変えられ、後で同じ API の裏で基幹を置き換えることもできます。' }
      ]
    },
    'claims-process': {
      facts: [
        ['事故受付', '事故受付（FNOL）：請求の最初の報告'],
        ['振り分け', '複雑さとリスクで請求の経路を決める：ファストトラック、損害調査担当、SIU'],
        ['支払備金', '未決の請求にこれからかかる費用についての担当者の見積もり'],
        ['IBNR', '既発生未報告：まだわかっていない請求についてのアクチュアリーの推定'],
        ['代位求償', '保険会社が支払った分を、責任のある相手から回収すること'],
        ['漏れ（リーケージ）', '払うべきでなかったお金：過払い、回収漏れ、詐欺']
      ],
      pitfalls: [
        '備金の更新が遅い：決算で利益が出ても、後で消えます。',
        '速さだけを測る：ファストトラックの漏れが節約分を上回ることがあります。',
        'すべての請求を同じに扱う：単純な請求が複雑な請求の後ろで待たされます。'
      ],
      uses: [
        '写真による見積とデジタル受付で、自動車保険の支払が速くなります。',
        '日本の自動車保険会社は、顧客に代わって相手方と示談交渉をします（示談代行）。'
      ],
      interview: [
        { q: '支払備金と IBNR の違いは？', a: '支払備金は既知の請求について担当者が設定するもの、IBNR は発生したがまだ報告されていない請求をポートフォリオ全体でアクチュアリーが推定するものです。' },
        { q: '修理 ¥480,000、免責金額 ¥50,000：支払額は？', a: '¥430,000。免責金額は顧客が負担します。' }
      ]
    },
    'insurance-kpis': {
      facts: [
        ['既経過保険料', '収入保険料のうち、すでに提供した補償に対応する部分'],
        ['発生保険金', '支払保険金 + 備金の増減（支払備金と IBNR）'],
        ['損害率', '発生保険金 ÷ 既経過保険料'],
        ['事業費率', '経費 ÷ 保険料（既経過か収入か：定義を確認）'],
        ['コンバインド・レシオ', '損害率 + 事業費率。100% 未満なら保険引受利益'],
        ['継続率', '13 か月、25 か月…後にまだ有効な生命保険契約の割合']
      ],
      pitfalls: [
        '定義の違う会社同士で比率を比べる。',
        '1 年だけで判断する：巨大災害や備金の変動で単年は揺れます。',
        '合計だけを見る：赤字の種目が黒字の種目の陰に隠れることがあります。'
      ],
      uses: [
        '取締役会やアナリストは、損害保険会社についてまずコンバインド・レシオを見ます。',
        '生命保険会社は不適切な販売を見つけるため、チャネルや募集人ごとに継続率を追います。'
      ],
      interview: [
        { q: '既経過保険料 80、損害 52、経費 26：コンバインド・レシオは？', a: '65% + 32.5% = 97.5%：保険引受利益 2 の小さな黒字です。' },
        { q: '損害率に収入保険料ではなく既経過保険料を使うのはなぜ？', a: '保険金はすでに提供した補償に属します。既経過保険料は同じ期間に対応するので、年末に販売した契約で比率がゆがみません。' }
      ]
    }
  });
})();
