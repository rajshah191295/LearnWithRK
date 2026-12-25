/* Accounting, Audit & Tax for System Builders track: Advanced lessons (level 'adv'):
 * Japan's consumption tax and the qualified invoice system, J-SOX and internal controls, and digital
 * records, e-invoicing and AI in accounting.
 * Same conventions as core.js (reuses window.TACC): notes lines found by key, every step paints its full end
 * state, numbers from fixed data with checks that throw, sentences with numbers built with f('text {0}', v).
 * Laws are described at the level of structure, as of December 2026. People, companies and figures are
 * fictional examples. General education, not accounting, tax or legal advice.
 * CSS: shared kit in core.css; this level's extras in advanced.css (prefix taccounting-). */
(function () {
  'use strict';
  var T = window.TACC;
  var I = T.I;
  var f = T.f, num = T.num, hd = T.hd, paint = T.paint, side = T.side, tbl = T.tbl;

  T.ACC['5500'] = '会議費';
  var S = [];

  /* ======================= 1. Consumption tax and the invoice system ======================= */
  var V1_N = T.notes('consumption-tax-invoice', [
    ['h1', '# 消費税'],
    ['r1', '標準税率10% · 軽減税率8%'],
    ['r2', '- 8%：飲食料品（外食と酒類を除く）、定期購読の新聞'],
    ['r3', '- 各事業者は、売上の税から仕入の税を引いて納める'],
    ['s0', ''],
    ['h2', '# 適格請求書等保存方式（インボイス制度）'],
    ['q1', '2023年10月1日から'],
    ['q2', '- 登録事業者は番号を持つ：T + 13桁'],
    ['q3', '- 請求書に税率ごとの金額と税額を書く'],
    ['q4', '- 税額の端数処理は、1枚の請求書につき税率ごとに1回'],
    ['q5', '- 仕入税額控除には適格請求書が必要'],
    ['s1', ''],
    ['h3', '# システムでは'],
    ['y1', '- すべての行に税区分、仕入先の番号を確認'],
    ['s2', ''],
    ['h4', '# ポイント'],
    ['t1', '税はデータ：すべての行に税率、区分、番号']
  ]);
  /* invoice from Hinata Foods to Kumo Labs: [item, qty, unit price, rate %] */
  var V1_ITEMS = [['弁当', 7, 1183, 8], ['緑茶', 9, 147, 8], ['フルーツ盛り合わせ', 3, 411, 8], ['イベント設営サービス', 1, 5500, 10]];
  var v1Amt = function (it) { return it[1] * it[2]; };
  var v1Base = function (rate) { return T.sum(V1_ITEMS.filter(function (it) { return it[3] === rate; }).map(v1Amt)); };
  var V1_B8 = v1Base(8), V1_B10 = v1Base(10);
  var V1_T8 = Math.floor(V1_B8 * 8 / 100), V1_T10 = Math.floor(V1_B10 * 10 / 100);
  var V1_LINE8 = T.sum(V1_ITEMS.filter(function (it) { return it[3] === 8; }).map(function (it) { return Math.floor(v1Amt(it) * 8 / 100); }));
  var V1_TAX = V1_T8 + V1_T10, V1_TOTAL = V1_B8 + V1_B10 + V1_TAX;
  /* value chain: supplier sells to Kumo Labs, Kumo Labs sells to a customer (tax-excluded) */
  var V1_S1 = 300000, V1_S2 = 1000000;
  var V1_P1 = V1_S1 / 10, V1_P2 = V1_S2 / 10 - V1_S1 / 10;
  /* one quarter's return (simplified): taxable sales, qualified purchases, purchases from an unregistered supplier (tax-included) */
  var V1_SALES = 18000000, V1_QPUR = 6000000, V1_UNREG = 1100000;
  var V1_OUT = V1_SALES / 10, V1_IN = V1_QPUR / 10, V1_UNTAX = V1_UNREG / 11, V1_UNDED = V1_UNTAX * 50 / 100;
  var V1_NET = V1_OUT - V1_IN - V1_UNDED;
  T.check(V1_B8 === 10837 && V1_B10 === 5500 && V1_T8 === 866 && V1_LINE8 === 865 && V1_T10 === 550 && V1_TAX === 1416 && V1_TOTAL === 17753, 'consumption-tax-invoice invoice');
  T.check(V1_P1 + V1_P2 === V1_S2 / 10 && V1_P2 === 70000 && V1_UNTAX === 100000 && V1_UNDED === 50000 && V1_NET === 1150000, 'consumption-tax-invoice return');
  var V1_ALL = ['taccounting-v1-main', 'taccounting-v1-tag', 'taccounting-v1-side', 'taccounting-v1-moral'];
  var v1Doc = function (marks) {
    var m = function (k) { return marks ? '<b class="taccounting-mk">' + k + '</b> ' : ''; };
    var rows = V1_ITEMS.map(function (it) { return [it[0] + (it[3] === 8 ? ' ※' : ''), String(it[1]), num(it[2]), num(v1Amt(it))]; });
    return '<div class="taccounting-doc amber" style="height:100%">' +
      '<div class="hd">' + m('1') + '請求書 HF-2611 · Hinata Foods · T1234567890123</div>' +
      m('2') + '日付：2026-11-20 · ' + m('6') + '宛先：Kumo Labs K.K.' +
      tbl([['品目', ''], ['数量', 'n'], ['単価', 'n'], ['金額', 'n']], rows) +
      tbl([['税率', ''], ['金額', 'n'], ['税額', 'n']], [[m('4') + '8% ※', num(V1_B8), m('5') + num(V1_T8)], ['10%', num(V1_B10), num(V1_T10)],
        ['合計（税込）', '', num(V1_TOTAL)]], ['', '', 'tot']) +
      '<div class="taccounting-small">' + m('3') + '※ = 軽減税率対象</div></div>';
  };
  S.push({
    level: 'adv', id: 'consumption-tax-invoice', title: '消費税とインボイス制度', pillar: '消費税', file: 'consumption-tax.md',
    tag: '日本の消費税は取引の各段階で集められます。2023年10月からは、買い手が支払った税を控除するには<b>適格請求書</b>が必要です。',
    code: V1_N.code,
    html: I('taccounting-v1-main', 20, 20, '', { w: 450, h: 366, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-v1-tag', 20, 345, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-v1-side') +
      T.moral('taccounting-v1-moral', 0, 398, 800, '税はデータ：すべての行に税率、区分、番号'),
    steps: [
      { line: V1_N.at('h1', 'r1', 'r2'), say: '消費税の税率は2つ：標準の<b>10%</b>と軽減の<b>8%</b>。軽減税率は主に持ち帰りの飲食料品と定期購読の新聞です。', run: function (a) {
        a.text('taccounting-v1-main', hd('どの税率？') + tbl([['品目', ''], ['税率', 'c']], [
          ['ソフトウェア、サービス、サーバー', '10%'], ['持ち帰りの弁当', '8%'], ['同じ弁当を店内で食べる', '10%'], ['ビールなどの酒類', '10%'],
          ['新聞の定期購読（週2回以上発行）', '8%'], ['イベント設営サービス', '10%']], ['', 'hi', '', '', 'hi', '']));
        side(a, 'taccounting-v1-side', '2019年から税率は2つ', ['10%には地方分が含まれる（国7.8% + 地方2.2%）。', '軽減税率があるので1枚の請求書に税率が混ざる。だからシステムには<b>行ごとの税区分</b>が必要。']);
        paint(a, V1_ALL, 'taccounting-v1-main taccounting-v1-side');
      }, wait: 4000 },
      { line: V1_N.at('r3'), say: f('税は各段階の<b>付加価値</b>にかかります。仕入先は{0}を納め、Kumo Labsは売上の税{1}から仕入の税{0}を引いた{2}を納めます。', num(V1_P1), num(V1_S2 / 10), num(V1_P2)), run: function (a) {
        a.text('taccounting-v1-main', hd('誰がいくら納めるか（10%の品目）') + tbl([['ステップ', ''], ['販売価格', 'n'], ['売上の税', 'n'], ['仕入の税', 'n'], ['納付額', 'n']], [
          ['仕入先 → Kumo Labs', num(V1_S1), num(V1_P1), '0', num(V1_P1)], ['Kumo Labs → 顧客', num(V1_S2), num(V1_S2 / 10), num(V1_P1), num(V1_P2)],
          ['国に納められた合計', '', '', '', num(V1_P1 + V1_P2)]], ['', '', 'tot ok']) +
          T.small(f('{0} = 最終価格{1}の10%：税を負担するのは最終消費者。', num(V1_P1 + V1_P2), num(V1_S2))));
        side(a, 'taccounting-v1-side', '売上の税 − 仕入の税', ['<b>仮受消費税</b>：顧客から預かった税。', '<b>仮払消費税</b>：仕入先に払った税。', '各事業者は差額だけを納める。']);
        paint(a, V1_ALL, 'taccounting-v1-main taccounting-v1-side');
      }, wait: 4400 },
      { line: V1_N.at('h2', 'q1', 'q2'), say: '<b>2023年10月1日</b>から、買い手が仕入税額控除を受けるには、登録事業者が発行する<b>適格請求書</b>が必要です。登録番号は「T」と13桁の数字です。', run: function (a) {
        a.text('taccounting-v1-main', v1Doc(false));
        side(a, 'taccounting-v1-side', '適格請求書', ['日本語では適格請求書。いわゆる「インボイス制度」。', '発行事業者は税務署に登録する。登録番号は国税庁の公表サイトで調べられる。',
          'この例と番号は架空のもの。']);
        paint(a, V1_ALL, 'taccounting-v1-main taccounting-v1-side');
      }, wait: 4200 },
      { line: V1_N.at('q2', 'q3'), say: '適格請求書には<b>6つの事項</b>が必要です：発行者と登録番号、日付、軽減税率の印をつけた品目、税率ごとの金額、税率ごとの税額、宛先。', run: function (a) {
        a.text('taccounting-v1-main', v1Doc(true));
        side(a, 'taccounting-v1-side', '記載事項', ['<b class="taccounting-mk">1</b> 発行者名 + 登録番号 · <b class="taccounting-mk">2</b> 取引年月日', '<b class="taccounting-mk">3</b> 取引内容（軽減税率対象の印） · <b class="taccounting-mk">4</b> 税率ごとの合計と税率',
          '<b class="taccounting-mk">5</b> 税率ごとの消費税額 · <b class="taccounting-mk">6</b> 宛先名', ['1つでも欠けると、買い手は控除を受けられないおそれがある。', 'taccounting-warn']]);
        paint(a, V1_ALL, 'taccounting-v1-main taccounting-v1-side');
      }, wait: 4400 },
      { line: V1_N.at('q4'), say: f('<b>端数処理</b>：税額は1枚の請求書につき税率ごとに1回計算します。行ごとに端数処理して足すと{0}、ルールどおりなら{1}です。', num(V1_LINE8), num(V1_T8)), run: function (a) {
        var rows = V1_ITEMS.filter(function (it) { return it[3] === 8; }).map(function (it) { return [it[0], num(v1Amt(it)), (v1Amt(it) * 8 / 100).toFixed(2), num(Math.floor(v1Amt(it) * 8 / 100))]; });
        rows.push(['行ごとに切り捨てた合計', num(V1_B8), '', num(V1_LINE8)]);
        rows.push(['税率ごとに1回（ルール）', num(V1_B8), (V1_B8 * 8 / 100).toFixed(2), num(V1_T8)]);
        a.text('taccounting-v1-main', hd('8%の品目：2通りの切り捨て') + tbl([['行', ''], ['金額', 'n'], ['8%（端数あり）', 'n'], ['端数処理後', 'n']], rows, ['', '', '', 'bad', 'ok']) +
          T.small('切り捨て、切り上げ、四捨五入は発行者が選ぶ。税率ごとに請求書1枚につき1回、がルール。'));
        side(a, 'taccounting-v1-side', '1円のバグ', ['古い請求システムの多くは行ごとに端数処理していた。', [f('ここでは{1}ではなく{0}になり、請求書として誤り。', num(V1_LINE8), num(V1_T8)), 'taccounting-no'],
          'これを直すのは、インボイス対応プロジェクトでよくある作業だった。']);
        paint(a, V1_ALL, 'taccounting-v1-main taccounting-v1-side');
      }, wait: 4400 },
      { line: V1_N.at('q5', 'y1'), say: f('Kumo Labsが請求書を計上します：費用は税抜で、<b>仮払消費税{0}</b>を1400勘定へ、買掛金は{1}です。', num(V1_TAX), num(V1_TOTAL)), run: function (a) {
        a.text('taccounting-v1-main', hd('請求書HF-2611の計上') + T.entryTbl([['5500', V1_B8 + V1_B10, 0], ['1400', V1_TAX, 0], ['2100', 0, V1_TOTAL]]) +
          T.small('行に税区分を持たせる：「課税仕入8% 適格」「課税仕入10% 適格」。'));
        side(a, 'taccounting-v1-side', '税抜経理', ['費用 = 税抜の金額。税は専用の勘定へ。', '各行の税区分が、後で消費税の申告に使われる。', ['請求書（紙または電子）を証拠として保存する。', 'taccounting-yes']]);
        paint(a, V1_ALL, 'taccounting-v1-main taccounting-v1-side');
      }, wait: 4200 },
      { line: V1_N.at('q5'), say: '<b>登録していない</b>仕入先から買ったら？経過措置で一部は控除できます：2026年9月までは80%、その後2029年9月までは<b>50%</b>、それ以降はゼロです。', run: function (a) {
        a.text('taccounting-v1-main', hd('未登録の仕入先に払った税のうち控除できる割合') + T.hbars([['2023年10月 – 2026年9月', 80, 'green', '80%'], ['2026年10月 – 2029年9月', 50, 'amber', '50%'], ['2029年10月から', 0, 'red', '0%']], 100, 200) +
          T.small('現在（2026年12月）は50%の段階。'));
        side(a, 'taccounting-v1-side', 'なぜ重要か', ['課税売上高¥10 millionの基準以下のフリーランスや小規模事業者は、登録しないこともある。', '段階が下がるたびに、買い手の実質コストが上がる。', 'システムは仕入先ごとに登録の有無を持つ必要がある。']);
        paint(a, V1_ALL, 'taccounting-v1-main taccounting-v1-side');
      }, wait: 4400 },
      { line: V1_N.at('r3', 'q5'), say: f('四半期の申告（簡略化）：売上の税{0} − 仕入の税{1} − 未登録仕入先分{2}の50% = 納付額<b>{3}</b>。', num(V1_OUT), num(V1_IN), num(V1_UNTAX), num(V1_NET)), run: function (a) {
        a.text('taccounting-v1-main', hd('その期間の消費税（簡略化）') + tbl([['品目', ''], ['課税標準', 'n'], ['税額', 'n']], [
          ['売上：課税売上10%', num(V1_SALES), num(V1_OUT)], ['仕入：適格請求書あり', num(V1_QPUR), '−' + num(V1_IN)],
          ['仕入：未登録、税の50%', num(V1_UNREG), '−' + num(V1_UNDED)], ['納付税額', '', num(V1_NET)]], ['', '', 'warn', 'tot ok']) +
          T.small('実際の申告では国税と地方税に分けるが、考え方は同じ。'));
        side(a, 'taccounting-v1-side', '元帳から', ['税区分ごとに合計：売上の行、適格請求書ありの仕入の行、なしの仕入の行。', ['税区分がない = その行は申告書のどこにも入れられない。', 'taccounting-no']]);
        paint(a, V1_ALL, 'taccounting-v1-main taccounting-v1-side');
      }, wait: 4400 },
      { line: V1_N.at('h3', 'y1', 'h4', 't1'), say: 'システムを作る人にとって、インボイス制度は<b>データ</b>の問題です：すべての行に税区分、取引先マスターに登録番号、税率ごとに1回の端数処理。', run: function (a) {
        a.text('taccounting-v1-main', v1Doc(false));
        a.text('taccounting-v1-tag', f('8%：{0} + 税 {1} · 10%：{2} + 税 {3} · 合計 {4}', num(V1_B8), num(V1_T8), num(V1_B10), num(V1_T10), num(V1_TOTAL)));
        side(a, 'taccounting-v1-side', '作るものリスト', ['取引先マスター：登録番号、状態、確認日。', '請求：税率ごとの合計、税率ごとに1回の端数処理、記載事項。', ['購買：行ごとの税区分、未登録の仕入先に印。', 'taccounting-yes']]);
        paint(a, V1_ALL, 'taccounting-v1-main taccounting-v1-tag taccounting-v1-side taccounting-v1-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. J-SOX and internal controls ======================= */
  var V2_N = T.notes('jsox-internal-control', [
    ['h1', '# J-SOX（内部統制報告制度）'],
    ['j1', '上場会社は財務報告に係る内部統制を評価する'],
    ['j2', '- 経営者が報告し、外部監査人がその報告を監査する'],
    ['s0', ''],
    ['h2', '# 統制'],
    ['c1', '- リスク → 統制 → 証跡（リスクコントロールマトリクス）'],
    ['c2', '- 予防的か発見的か · 手作業か自動か'],
    ['c3', '- 職務分掌：1人ですべてを行わない'],
    ['c4', '- IT全般統制：アクセス、変更、運用'],
    ['s1', ''],
    ['h3', '# テスト'],
    ['e1', '- サンプルを取り、例外を見つけ、重大さを判断する'],
    ['s2', ''],
    ['h4', '# ポイント'],
    ['t1', '権限、承認、ログがシステムを監査可能にする']
  ]);
  var V2_LAYERS = [['全社的な内部統制', '経営者の姿勢、倫理、リスク評価', 'purple'], ['業務プロセスの統制', '承認、照合、勘定の照合', 'blue'],
    ['IT全般統制 (ITGC)', 'アクセス、変更管理、運用', 'amber'], ['IT業務処理統制', 'システムの中の自動チェック', 'green']];
  var V2_DUTY = ['仕入先登録', '請求書入力', '支払承認', '支払実行'];
  /* user -> duties held (1 = yes) */
  var V2_USERS = [['佐藤', [1, 0, 0, 1]], ['木村', [0, 1, 0, 0]], ['田中', [0, 0, 1, 0]]];
  var V2_FIX = [['佐藤', [1, 0, 0, 0]], ['木村', [0, 1, 0, 0]], ['田中', [0, 0, 1, 1]]];
  /* conflicting pairs of duties */
  var V2_CONF = [[0, 3], [0, 2], [1, 2]];
  var v2Conf = function (d) { return V2_CONF.some(function (p) { return d[p[0]] && d[p[1]]; }); };
  var V2_POP = 1040, V2_SAMPLE = 25, V2_EXC = 1;
  var V2_CHG = [['CHG-301', '税区分8%（仕入）を追加', 'TCK-88', '承認済'], ['CHG-302', 'レポートの体裁を修正', 'TCK-91', '承認済'], ['CHG-303', '返金の転記ルールを編集', '—', 'なし']];
  T.check(V2_USERS.filter(function (u) { return v2Conf(u[1]); }).length === 1 && V2_FIX.filter(function (u) { return v2Conf(u[1]); }).length === 0 &&
    V2_CHG.filter(function (c) { return c[2] === '—'; }).length === 1 && V2_SAMPLE === 25 && V2_EXC === 1, 'jsox-internal-control');
  var V2_ALL = ['taccounting-v2-main', 'taccounting-v2-tag', 'taccounting-v2-side', 'taccounting-v2-moral'];
  var v2Sod = function (users) {
    var rows = users.map(function (u) { return [u[0]].concat(u[1].map(function (x) { return x ? '●' : ''; })); });
    return hd('誰が何をできるか（支払）') + '<div class="taccounting-wrap">' + tbl([['ユーザー', '']].concat(V2_DUTY.map(function (d) { return [d, 'c']; })), rows, function (k) { return v2Conf(users[k][1]) ? 'bad' : 'ok'; }) + '</div>';
  };
  S.push({
    level: 'adv', id: 'jsox-internal-control', title: 'J-SOXと内部統制', pillar: '監査', file: 'jsox.md',
    tag: 'J-SOXのもとで上場会社は、財務報告の統制が機能していることを示さなければなりません。その統制の多くは、あなたが作る<b>システムの中に</b>あります。',
    code: V2_N.code,
    html: I('taccounting-v2-main', 20, 20, '', { w: 450, h: 366, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-v2-tag', 20, 345, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-v2-side') +
      T.moral('taccounting-v2-moral', 0, 398, 800, '権限、承認、ログがシステムを監査可能にする'),
    steps: [
      { line: V2_N.at('h1', 'j1', 'j2'), say: '<b>J-SOX</b>は、金融商品取引法にもとづく上場会社向けの内部統制報告制度で、2008年から適用されています。', run: function (a) {
        a.text('taccounting-v2-main', hd('毎年、誰が何をするか') + tbl([['誰', ''], ['すること', '']], [
          ['経営者', '統制を評価し、内部統制報告書を提出する'], ['外部監査人', '財務諸表とあわせて、その報告書を監査する'],
          ['内部監査', '経営者のためにテストを行うことが多い'], ['システムチーム', '証跡として権限、ログ、変更記録を提供する']]));
        side(a, 'taccounting-v2-side', 'J-SOXをひとことで', ['日本語では内部統制報告制度。米国のサーベンス・オクスリー法にちなんでJ-SOXと呼ばれる。', '目的：信頼できる財務報告。', '基準は2023年に改訂された。']);
        paint(a, V2_ALL, 'taccounting-v2-main taccounting-v2-side');
      }, wait: 4200 },
      { line: V2_N.at('h2'), say: '統制には<b>層</b>があります：全社の文化、業務プロセスの手順、IT全般統制、そしてアプリケーションの中の自動チェックです。', run: function (a) {
        a.text('taccounting-v2-main', hd('4つの層') + '<div class="taccounting-grid">' + V2_LAYERS.map(function (l) { return T.cell(l[0], '<span>' + l[1] + '</span>', l[2], false); }).join('') + '</div>');
        side(a, 'taccounting-v2-side', 'ITの位置づけ', ['自動統制（3点照合など）が信頼されるのは、その周りの<b>IT全般統制</b>が機能しているときだけ。', 'だから監査人は両方をテストする。']);
        paint(a, V2_ALL, 'taccounting-v2-main taccounting-v2-side');
      }, wait: 4000 },
      { line: V2_N.at('c1'), say: '<b>リスクコントロールマトリクス</b>は、各リスクをそれを防ぐ統制に結びつけます。リスク：架空の仕入先への支払。3つの統制が立ちはだかります。', run: function (a) {
        a.text('taccounting-v2-main', hd('リスクコントロールマトリクス（抜粋）') + tbl([['統制', ''], ['種類', ''], ['証跡', '']], [
          ['C1 仕入先の新規登録・変更には承認が必要', '手作業 · 予防的', '承認記録'], ['C2 支払前の3点照合', '自動 · 予防的', 'システム設定 + テスト'],
          ['C3 新規仕入先の週次レビュー', '手作業 · 発見的', '署名済みのレビューリスト']], ['hi', 'hi', 'hi']) + T.small('リスクR1：架空または誤った仕入先への支払'));
        side(a, 'taccounting-v2-side', 'リスク → 統制 → 証跡', ['日本のチームはRCM（リスクコントロールマトリクス）と呼ぶ。', ['証跡がない = 監査人から見れば、統制は行われなかったのと同じ。', 'taccounting-warn']]);
        paint(a, V2_ALL, 'taccounting-v2-main taccounting-v2-side');
      }, wait: 4200 },
      { line: V2_N.at('c2'), say: '<b>予防的</b>統制は誤りが計上される前に止め、<b>発見的</b>統制は後から見つけます。自動統制は毎回同じように動きます。', run: function (a) {
        a.text('taccounting-v2-main', hd('どの統制にも2つの問い') + '<div class="taccounting-grid" style="grid-template-columns:1fr 1fr">' +
          T.cell('予防的 · 自動', '<span>釣り合わない仕訳を止める、3点照合</span>', 'green', true) + T.cell('予防的 · 手作業', '<span>上長が支払を承認する</span>', 'blue', false) +
          T.cell('発見的 · 自動', '<span>重複した請求書のアラート</span>', 'amber', false) + T.cell('発見的 · 手作業', '<span>月次の照合レビュー</span>', 'purple', false) + '</div>');
        side(a, 'taccounting-v2-side', 'なぜ自動化するか', ['手作業の統制は、毎年サンプルの証跡が必要。', ['自動統制は、IT全般統制がしっかりしていれば、一度テストすれば信頼できる。', 'taccounting-yes']]);
        paint(a, V2_ALL, 'taccounting-v2-main taccounting-v2-side');
      }, wait: 4200 },
      { line: V2_N.at('c3'), say: '<b>職務分掌</b>：佐藤さんは仕入先の登録も支払の実行もできます。1人で架空の仕入先を作り、そこへ支払うことができてしまいます。', run: function (a) {
        a.text('taccounting-v2-main', v2Sod(V2_USERS) + T.small('相反：仕入先登録 + 支払実行または承認 · 請求書入力 + 支払承認'));
        side(a, 'taccounting-v2-side', '相反がある', [['佐藤：仕入先登録 + 支払実行。', 'taccounting-no'], '同じお金の流れを、1人で始め、承認し、完了させてはいけない。']);
        paint(a, V2_ALL, 'taccounting-v2-main taccounting-v2-side');
      }, wait: 4200 },
      { line: V2_N.at('c3'), say: '直し方：「支払実行」を田中さんに移し、相反する組み合わせを再び作る権限変更はシステムが<b>拒否</b>するようにします。', run: function (a) {
        a.text('taccounting-v2-main', v2Sod(V2_FIX) + T.small('アクセス管理のルール：相反する組み合わせを禁止し、権限変更はすべて記録'));
        side(a, 'taccounting-v2-side', '設計で解決', [['相反する組み合わせを持つユーザーはいない。', 'taccounting-yes'], '小さなチーム？<b>補完統制</b>を使う：佐藤さんが実行した支払は、すべて別の人がレビューする。']);
        paint(a, V2_ALL, 'taccounting-v2-main taccounting-v2-side');
      }, wait: 4200 },
      { line: V2_N.at('c4'), say: 'IT全般統制には<b>変更管理</b>が含まれます。CHG-303はチケットも承認もなく転記ルールを編集したので、それに関わる自動統制は信頼できません。', run: function (a) {
        a.text('taccounting-v2-main', hd('本番環境の変更 · 10月') + tbl([['増減', ''], ['内容', ''], ['チケット', ''], ['承認', '']], V2_CHG.map(function (c) { return c; }), ['ok', 'ok', 'bad']) +
          T.small('ほかにもテスト：管理者権限を持つのは誰か、バッチジョブが動いたか、失敗が処理されたか。'));
        side(a, 'taccounting-v2-side', 'ITGC', ['<b>アクセス</b>：正しい人に、定期的に見直す。', '<b>変更</b>：チケット、テスト、承認、そしてリリース。', '<b>運用</b>：ジョブを監視し、バックアップを復元できる。']);
        paint(a, V2_ALL, 'taccounting-v2-main taccounting-v2-side');
      }, wait: 4400 },
      { line: V2_N.at('h3', 'e1'), say: f('テスト：監査人が{1}件の支払承認から{0}件をサンプルとして調べ、申請者が自分の支払を承認したものを{2}件見つけます。ここで不備の重大さを判断します。', V2_SAMPLE, num(V2_POP), V2_EXC), run: function (a) {
        a.text('taccounting-v2-main', hd('統制C4のテスト：支払承認') + tbl([['品目', ''], ['値', 'n']], [['母集団（1年）', num(V2_POP)], ['テストしたサンプル', String(V2_SAMPLE)],
          ['例外', String(V2_EXC)], ['結果', '不備']], ['', '', 'bad', 'warn']) + T.small('サンプル数は監査の方針で決まる。頻度の高い統制では25件がよくある例。'));
        side(a, 'taccounting-v2-side', 'どのくらい重大？', ['<b>不備</b>は直して再テストする。', ['重要な虚偽表示につながるおそれがあれば<b>開示すべき重要な不備</b>となり、報告書で開示される。', 'taccounting-no']]);
        paint(a, V2_ALL, 'taccounting-v2-main taccounting-v2-side');
      }, wait: 4400 },
      { line: V2_N.at('h4', 't1'), say: '作る人にとってJ-SOXとは、<b>権限、承認、変更記録、ログ</b>を初日から組み込むことです。そうすれば証跡は探し物ではなく、1つのレポートになります。', run: function (a) {
        a.text('taccounting-v2-main', v2Sod(V2_FIX));
        a.text('taccounting-v2-tag', '統制を組み込み · 証跡はシステムが出す');
        side(a, 'taccounting-v2-side', 'まとめ', ['リスクを統制と証跡に結びつける。', '自動・予防的な統制を選び、IT全般統制で守る。', ['権限設計で職務を分ける。', 'taccounting-yes']]);
        paint(a, V2_ALL, 'taccounting-v2-main taccounting-v2-tag taccounting-v2-side taccounting-v2-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Digital records, e-invoices and AI ======================= */
  var V3_N = T.notes('digital-records-ai', [
    ['h1', '# 電子帳簿保存法'],
    ['d1', '- 電子帳簿 · スキャナ保存 · 電子取引'],
    ['d2', '- 2024年から：電子取引のデータは電子のまま保存'],
    ['d3', '- 改ざんされず、日付、金額、取引先で検索できること'],
    ['s0', ''],
    ['h2', '# 電子インボイス'],
    ['e1', '- Peppol：アクセスポイント間で構造化された請求書'],
    ['s1', ''],
    ['h3', '# 買掛金業務のAI'],
    ['a1', '- 読み取り、勘定と税区分を提案、照合、警告'],
    ['a2', '- 確信度で振り分け、承認は人'],
    ['a3', '- サンプルをテストし、モデルのバージョンを記録'],
    ['s2', ''],
    ['h4', '# ポイント'],
    ['t1', 'AIが提案し、統制が決め、記録が証明する']
  ]);
  var V3_N_INV = 1000;
  /* confidence routing: [band, count, minutes each, tone] */
  var V3_BANDS = [['高（≥ 0.95）', 700, 0.5, 'green'], ['中（0.70–0.95）', 250, 3, 'amber'], ['低（< 0.70）', 50, 10, 'red']];
  var V3_COUNT = T.sum(V3_BANDS.map(function (b) { return b[1]; }));
  var V3_MANUAL = V3_N_INV * 6, V3_NEW = T.sum(V3_BANDS.map(function (b) { return b[1] * b[2]; }));
  var V3_SAMPLE = 50, V3_WRONG = 1, V3_ERR = V3_WRONG / V3_SAMPLE * 100;
  T.check(V3_COUNT === V3_N_INV && V3_MANUAL === 6000 && V3_NEW === 1600 && V3_ERR === 2, 'digital-records-ai');
  var V3_ALL = ['taccounting-v3-main', 'taccounting-v3-tag', 'taccounting-v3-side', 'taccounting-v3-moral'];
  var v3Flow = function (cells, on) {
    return '<div class="taccounting-flow">' + cells.map(function (c, k) { return (k ? '<i>→</i>' : '') + T.cell(c[0], '<span>' + c[1] + '</span>', c[2], on === k); }).join('') + '</div>';
  };
  var V3_PIPE = [['取込', 'PDFまたは電子インボイス', 'blue'], ['読取', '項目を抽出', 'blue'], ['提案', '勘定 + 税区分', 'purple'], ['照合', '発注と検収', 'amber'], ['承認', '人が承認する', 'green']];
  S.push({
    level: 'adv', id: 'digital-records-ai', title: '電子記録、電子インボイス、AI', pillar: 'デジタルとAI', file: 'digital-ai.md',
    tag: '日本の法律は電子の記録を電子のまま残すことを求め、構造化された電子インボイスが広がり、AIが請求書を仕訳できるようになっています。<b>ただし統制が主導権を持つこと</b>。',
    code: V3_N.code,
    html: I('taccounting-v3-main', 20, 20, '', { w: 450, h: 366, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-v3-tag', 20, 345, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-v3-side') +
      T.moral('taccounting-v3-moral', 0, 398, 800, 'AIが提案し、統制が決め、記録が証明する'),
    steps: [
      { line: V3_N.at('h1', 'd1'), say: '<b>電子帳簿保存法</b>は、税務の記録を電子で保存するルールを3つの区分で定めています。', run: function (a) {
        a.text('taccounting-v3-main', hd('記録の3つの区分') + '<div class="taccounting-grid">' +
          T.cell('電子帳簿等保存', '<span>自社のシステムで作る帳簿や請求書</span>', 'blue', false) +
          T.cell('スキャナ保存', '<span>決められた条件でスキャンした紙の領収書</span>', 'purple', false) +
          T.cell('電子取引データ保存', '<span>データで受け取ったり送ったりした請求書や領収書：メールのPDF、Webからのダウンロード、EDI</span>', 'amber', true) + '</div>');
        side(a, 'taccounting-v3-side', '電子帳簿保存法', ['日本語では<b>電子帳簿保存法</b>（略して電帳法）。', '3つ目の区分はほぼすべての会社に関わる。']);
        paint(a, V3_ALL, 'taccounting-v3-main taccounting-v3-side');
      }, wait: 4000 },
      { line: V3_N.at('d2', 'd3'), say: '<b>2024年1月</b>から、電子で受け取ったデータは電子のまま保存しなければなりません。PDFの請求書を印刷して紙で保管するだけでは足りません。', run: function (a) {
        a.text('taccounting-v3-main', hd('請求書の保管庫 · 検索可能') + tbl([['日付', ''], ['取引先', ''], ['金額', 'n'], ['ファイル', '']], [
          ['2026-11-05', 'Hikari Supply', num(300000), 'HS-907.pdf'], ['2026-11-20', 'Hinata Foods', num(17753), 'HF-2611.pdf'], ['2026-11-28', 'Nagi Cloud', num(261000), 'NC-1130.xml']], ['', 'hi', '']) +
          T.small('検索キー：取引年月日、金額、取引先（範囲指定と組み合わせ）'));
        side(a, 'taccounting-v3-side', '2つの義務', ['<b>真実性</b>：記録が改ざんされていないことを示す。', '<b>検索性</b>：日付、金額、取引先で見つけられる。', '小規模事業者には緩和措置がある。最新のルールを確認する。']);
        paint(a, V3_ALL, 'taccounting-v3-main taccounting-v3-side');
      }, wait: 4200 },
      { line: V3_N.at('d3'), say: '真実性は、<b>タイムスタンプ</b>、すべての変更を履歴に残すシステム、または訂正についての社内規程で示せます。', run: function (a) {
        a.text('taccounting-v3-main', hd('改ざんされていないことを示す方法') + '<div class="taccounting-grid">' +
          T.cell('タイムスタンプ', '<span>受け取ってすぐ、ファイルに信頼できるタイムスタンプを付ける</span>', 'blue', false) +
          T.cell('システムの変更履歴', '<span>訂正・削除ができない、またはすべての版が残る</span>', 'green', true) +
          T.cell('社内規程', '<span>訂正の手順を書面で定め、守り、証跡を残す</span>', 'gray', false) + '</div>');
        side(a, 'taccounting-v3-side', '作る人へ', [['ファイルは追記のみで保存し、版を残し、誰が何をしたか記録する。', 'taccounting-yes'], '同じ設計がJ-SOXの証跡にも役立つ。']);
        paint(a, V3_ALL, 'taccounting-v3-main taccounting-v3-side');
      }, wait: 4200 },
      { line: V3_N.at('h2', 'e1'), say: 'PDFは、まだ人や読み取りツールが入力しなければなりません。<b>Peppol</b>の電子インボイスは、認定されたアクセスポイント間で送られる構造化データです。これが4コーナーモデルです。', run: function (a) {
        a.text('taccounting-v3-main', hd('Peppolの4コーナーモデル') + v3Flow([['1 売り手', '請求システム', 'blue'], ['2 アクセスポイント', '売り手側の事業者', 'purple'], ['3 アクセスポイント', '買い手側の事業者', 'purple'], ['4 買い手', '買掛金システム', 'green']], -1) +
          T.small('日本のPeppol請求書の標準仕様はJP PINTで、デジタル庁が管理している。'));
        side(a, 'taccounting-v3-side', '画像ではなくデータ', ['項目はラベル付きで届く：登録番号、税率、税額、金額。', ['読み取りの誤りがなく、すぐに照合を始められる。', 'taccounting-yes'], '普及は進んでいるが、PDFはまだ何年も残る。']);
        paint(a, V3_ALL, 'taccounting-v3-main taccounting-v3-side');
      }, wait: 4400 },
      { line: V3_N.at('h3', 'a1'), say: f('PDFにはAIのパイプラインが役立ちます。ある顧客は月に{0}件の仕入先請求書を受け取り、モデルが1件ずつ読んで勘定と税区分を<b>提案</b>します。', num(V3_N_INV)), run: function (a) {
        a.text('taccounting-v3-main', hd('買掛金のパイプライン') + v3Flow(V3_PIPE, 2) + T.small('モデルは提案するだけ。計上には照合と承認を通す。'));
        side(a, 'taccounting-v3-side', 'AIが得意なこと', ['仕入先ごとに違うレイアウトを読む。', '同じ仕入先の過去の請求書から仕訳を提案する。', ['支払の承認はしない。', 'taccounting-warn']]);
        paint(a, V3_ALL, 'taccounting-v3-main taccounting-v3-side');
      }, wait: 4200 },
      { line: V3_N.at('a2'), say: f('提案には<b>確信度</b>があります。高が{0}件、中が{1}件、低が{2}件。区分が低いほど、人がよく確認します。', V3_BANDS[0][1], V3_BANDS[1][1], V3_BANDS[2][1]), run: function (a) {
        a.text('taccounting-v3-main', hd('確信度で振り分け') + T.hbars(V3_BANDS.map(function (b) { return [b[0], b[1], b[3]]; }), V3_N_INV, 200) +
          tbl([['区分', ''], ['どうなるか', '']], [['高', '簡単に確認して承認'], ['中', '人が仕訳を確認'], ['低', '手で入力し、学習用に戻す']]));
        side(a, 'taccounting-v3-side', 'しきい値も統制', ['期待ではなく、測った精度から決める。', 'しきい値の変更も変更：チケットと承認。']);
        paint(a, V3_ALL, 'taccounting-v3-main taccounting-v3-side');
      }, wait: 4200 },
      { line: V3_N.at('a1'), say: 'AIはルールが見逃すものも<b>警告</b>します：請求書「HS907」は新しく見えますが、仕入先も金額も同じHS-907の再送です。二重払いを止めます。', run: function (a) {
        a.text('taccounting-v3-main', hd('重複の可能性') + tbl([['請求', ''], ['仕入先', ''], ['日付', ''], ['金額', 'n']], [
          ['HS-907', 'Hikari Supply', '2026-11-05', num(300000)], ['HS907', 'Hikari Supply', '2026-11-19', num(300000)]], ['', 'bad']) +
          T.small('完全一致のルールでは見逃した（番号がハイフン1つ違う）。類似度のスコアで見つけた。'));
        side(a, 'taccounting-v3-side', '異常検知', ['重複、いつもと違う金額、既存の仕入先の振込先の変更。', ['警告はすべて理由つきで人に回る。', 'taccounting-yes']]);
        paint(a, V3_ALL, 'taccounting-v3-main taccounting-v3-side');
      }, wait: 4200 },
      { line: V3_N.at('a3'), say: f('高の区分は本当に安全？毎月、自動で仕訳した請求書{0}件を再確認します：誤りは{1}件、誤り率<b>{2}%</b>で、合意した上限の範囲内です。', V3_SAMPLE, V3_WRONG, V3_ERR), run: function (a) {
        a.text('taccounting-v3-main', hd('モデルに対する月次の統制') + tbl([['チェック', ''], ['結果', '']], [['高区分の請求書のサンプル', String(V3_SAMPLE)], ['仕訳の誤り', String(V3_WRONG)],
          ['誤り率', V3_ERR + '%'], ['合意した上限', '3%'], ['記録したモデルのバージョン', 'v2026.11']], ['', '', 'ok', '', '']));
        side(a, 'taccounting-v3-side', 'モデルを統制として扱う', ['測り、バージョンを記録し、変更後は再テストする。', '人の承認ステップは残す。', ['監査人は、うまく動いているとどうしてわかるのかを聞いてくる。', 'taccounting-warn']]);
        paint(a, V3_ALL, 'taccounting-v3-main taccounting-v3-side');
      }, wait: 4400 },
      { line: V3_N.at('h4', 't1'), say: f('結果：入力時間は月{0}分から{1}分に減り、どの請求書も検索でき、改ざんされず、人が承認したままです。', num(V3_MANUAL), num(V3_NEW)), run: function (a) {
        a.text('taccounting-v3-main', hd('月あたりの分数') + T.hbars([['以前（1件6分）', V3_MANUAL, 'red'], ['以後（区分別）', V3_NEW, 'green']], V3_MANUAL, 200) +
          T.small(f('以後 = {0}×{1} + {2}×{3} + {4}×{5}分', V3_BANDS[0][1], V3_BANDS[0][2], V3_BANDS[1][1], V3_BANDS[1][2], V3_BANDS[2][1], V3_BANDS[2][2])));
        a.text('taccounting-v3-tag', '電子のまま保存 · 検索可能 · AIが提案 · 人が承認');
        side(a, 'taccounting-v3-side', 'まとめ', ['電子データは電子のまま、改ざんされず、検索できるように。', '構造化された電子インボイスはPDFの読み取りに勝る。', ['AIが提案し、しきい値、サンプル、承認が決める。', 'taccounting-yes']]);
        paint(a, V3_ALL, 'taccounting-v3-main taccounting-v3-tag taccounting-v3-side taccounting-v3-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'consumption-tax-invoice': {
      facts: [['消費税 (consumption tax)', 'モノとサービスにかかる税：標準10%、軽減8%'], ['適格請求書 (qualified invoice)', '登録事業者が記載事項をそろえて発行する請求書。2023年10月1日から仕入税額控除に必要'],
        ['登録番号 (registration number)', '「T」に続く13桁'], ['仮受 / 仮払消費税 (output / input tax)', '顧客から預かった税 / 仕入先に払った税'],
        ['経過措置 (transition rule)', '未登録の仕入先からの仕入の一部控除：2026年9月まで80%、2029年9月まで50%']],
      pitfalls: ['税率ごとに請求書1枚につき1回ではなく、行ごとに端数処理して足す。', '仕入の行に税区分がなく、元帳から申告書を作れない。',
        '仕入先の登録番号を、確認しない自由入力のテキストで持つ。', 'POSシステムで店内飲食と持ち帰りを同じに扱う。'],
      uses: ['請求システムはすべての請求書に税率ごとの合計と登録番号を印字する。', '買掛金システムは仕入先の番号を国税庁の公表サイトと照合する。'],
      interview: [{ q: 'うちの請求システムは行ごとに税を端数処理しています。なぜ変えなければならないのですか？', a: 'インボイス制度では、請求書の税額は税率ごとに1回端数処理します。行ごとに端数処理した額を合計すると1円以上ずれることがあり、買い手の控除のための請求書として正しくなくなります。' },
        { q: 'インボイス制度のために、取引先マスターにはどんなデータが必要ですか？', a: '登録番号、登録の有無、登録上の名称、確認した日付、そして仕入先については経過措置の控除が適用されるかどうかです。' }]
    },
    'jsox-internal-control': {
      facts: [['J-SOX（内部統制報告制度）', '金融商品取引法にもとづく、上場会社の内部統制報告'], ['RCM', 'リスクコントロールマトリクス：リスク、統制、担当、証跡'],
        ['職務分掌 (segregation of duties)', '1つの取引のすべての段階を1人で握らない'], ['IT全般統制 (ITGC)', 'アクセス、変更管理、IT運用の統制'],
        ['開示すべき重要な不備 (material weakness)', '内部統制報告書で開示が必要なほど重大な不備']],
      pitfalls: ['管理者アカウントを共有し、誰が何を変えたかわからない。', 'チケットなしで本番を緊急修正し、自動統制への信頼を壊す。',
        '同僚の権限をコピーして権限を増やし、知らないうちに相反が生まれる。', '証跡を個人のメールボックスに置き、監査のときに見つからない。'],
      uses: ['ERPの権限設計は、本番稼働前に相反マトリクスでレビューする。', '変更管理ツールが、チケット、テスト、承認、リリースを監査人のために記録する。'],
      interview: [{ q: '監査人はなぜ会計システムの変更管理を気にするのですか？', a: '自動統制は一度テストしたら、その後は信頼されます。コードや設定がテストや承認なしに変えられるなら、監査人は統制がまだ動いていると考えられません。変更管理はその信頼を守ります。' }]
    },
    'digital-records-ai': {
      facts: [['電子帳簿保存法', '税務の記録を電子で保存するルール'], ['電子取引データ', 'データで受け取ったり送ったりした記録。2024年1月から電子で保存'],
        ['検索性', '取引年月日、金額、取引先で記録を見つけられること'], ['Peppol', '構造化された電子インボイスの国際ネットワーク。日本の仕様はJP PINT'],
        ['確信度のしきい値', 'これを超えるとAIの提案の確認が軽くなるスコア']],
      pitfalls: ['メールで受け取ったPDFの請求書を印刷し、元のファイルを消す。', '人のステップもなく、精度のサンプル確認もなしに、AIモデルに計上や承認をさせる。',
        'モデルのバージョンやしきい値を、記録せずに変える。', '履歴なしで上書きできる共有フォルダに請求書を置く。'],
      uses: ['買掛金の自動化では、仕入先の請求書を読み、仕訳を提案し、発注と照合する。', '支払処理の前に重複と異常を検知する。'],
      interview: [{ q: '統制を弱めずに、AIによる請求書の仕訳をどう導入しますか？', a: '人の承認を残し、測った精度から決めた確信度の区分で振り分け、高区分を毎月サンプル確認し、モデルのバージョンとしきい値を管理された設定として記録し、元のファイルを改ざんされず検索できる形で保存します。' }]
    }
  });
})();
