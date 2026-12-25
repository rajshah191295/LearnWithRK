/* Asset & Wealth Management track: Real-world lessons (level 'pro').
 * Real work: the Japan market and the 2024 NISA, a client project (digital advisory platform) and a NAV pricing
 * incident. The mini project is in track.js.
 * Same conventions as core.js: notes panel with keyed lines (N.at), paint() paints the full end state, numbers come
 * from fixed data with checks that throw. People, companies and figures are fictional. Not investment advice.
 * CSS: core.css (shared kit awm-) and realworld.css (this level, awr-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="awm-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral awm-moral hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="awm-jp">' + j + '</span> <span class="awm-ro">' + r + '</span>' + (e ? ' <span class="awm-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('wealth-management ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. The Japan market and NISA ======================= */
  /* NISA rules since January 2024 (yen). Tax rate on gains in a normal taxable account: 20.315%. */
  var NS_TS = 1200000, NS_GR = 2400000, NS_LIFE = 18000000, NS_GRCAP = 12000000;
  var NS_YEAR = NS_TS + NS_GR, NS_FULL = NS_LIFE / NS_YEAR;
  var NS_TAX = 20315, NS_GAIN = 1000000, NS_TAXYEN = NS_GAIN * NS_TAX / 100000;
  var NS_KEN = 30000, NS_KENY = NS_KEN * 12, NS_KENYRS = NS_LIFE / NS_KENY;
  if (NS_YEAR !== 3600000 || NS_FULL !== 5 || NS_TAXYEN !== 203150 || NS_KENY !== 360000 || NS_KENY > NS_TS || NS_KENYRS !== 50) throw new Error('japan-nisa: data');
  var ns = notes('japan-nisa', [
    ['h1', '# 日本の家計'],
    ['hh', '金融資産の約半分が現金・預金'],
    ['pol', '政策目標：貯蓄から投資へ'],
    ['b1', ''],
    ['h2', '# 2024年からのNISA：利益も配当も非課税'],
    ['ts', 'つみたて投資枠：年120万円、選ばれた低コストのファンド'],
    ['gr', '成長投資枠：年240万円、株式とほとんどのファンド'],
    ['life', '生涯上限は取得価額で1,800万円、うち成長投資枠は最大1,200万円'],
    ['re', '売却すると、翌年から枠が戻る'],
    ['tax', 'NISAの外では、利益に20.315%の税金'],
    ['b2', ''],
    ['h3', '# 業界にとっての意味'],
    ['ind', '何百万もの小さな積立。低コストのインデックスファンドが勝つ'],
    ['b3', ''],
    ['jp', '# 新NISA · つみたて投資枠 · 成長投資枠 · 貯蓄から投資へ']
  ]);
  var NS_SC = 400 / NS_GR;          /* px per yen for the yearly frames */
  var NS_LSC = 450 / NS_LIFE;       /* px per yen for the lifetime bar */
  var NS_SEG = ids('awr-ns-y', 5);
  var NS_ALL = NS_SEG.concat(['awr-ns-hh', 'awr-ns-t0', 'awr-ns-t1', 'awr-ns-f0', 'awr-ns-f1', 'awr-ns-lt', 'awr-ns-cap', 'awr-ns-k0', 'awr-ns-k1', 'awr-ns-ken', 'awr-ns-side', 'awr-ns-moral']);
  var NS_FR = 'awr-ns-t0 awr-ns-t1 awr-ns-f0 awr-ns-f1';
  var nsFill = function (a, full) {
    a.css('awr-ns-f0', 'width', (full ? Math.round(NS_TS * NS_SC) : 0) + 'px');
    a.css('awr-ns-f1', 'width', (full ? Math.round(NS_GR * NS_SC) : 0) + 'px');
    a.text('awr-ns-f0', full ? '<span>120万円</span>' : '');
    a.text('awr-ns-f1', full ? '<span>240万円</span>' : '');
  };
  S.push({
    level: 'pro', id: 'japan-nisa', title: '日本市場：NISAと投資へのシフト', pillar: '日本', file: 'japan-nisa.md',
    tag: '日本の家計はお金の多くを<b>現金</b>で持っています。2024年の<b>NISA</b>は、すべての大人に大きく恒久的な非課税枠を与え、業界を変えつつあります。',
    code: ns.code,
    html:
      I('awr-ns-hh', 10, 30, '', { w: 470, cls: 'card gray hidden' }) +
      I('awr-ns-t0', 10, 40, '<span class="awr-ns-lab">つみたて投資枠 · 年120万円</span>', { w: Math.round(NS_TS * NS_SC), h: 40, cls: 'awr-ns-track hidden' }) +
      I('awr-ns-f0', 10, 40, '', { w: 0, h: 40, cls: 'awm-bar green awr-ns-fill hidden' }) +
      I('awr-ns-t1', 10, 110, '<span class="awr-ns-lab">成長投資枠 · 年240万円</span>', { w: Math.round(NS_GR * NS_SC), h: 40, cls: 'awr-ns-track hidden' }) +
      I('awr-ns-f1', 10, 110, '', { w: 0, h: 40, cls: 'awm-bar blue awr-ns-fill hidden' }) +
      I('awr-ns-lt', 10, 190, '<span class="awr-ns-lab">生涯上限1,800万円（取得価額）</span>', { w: 450, h: 40, cls: 'awr-ns-track hidden' }) +
      NS_SEG.map(function (id, k) { return I(id, 10 + Math.round(k * NS_YEAR * NS_LSC), 190, f('{0}年目', k + 1), { w: Math.round(NS_YEAR * NS_LSC) - 2, h: 40, cls: 'awm-bar purple awr-ns-seg hidden' }); }).join('') +
      I('awr-ns-cap', 10 + Math.round(NS_GRCAP * NS_LSC) - 90, 238, '成長枠は最大1,200万円 ▲', { w: 180, cls: 'awm-cap awm-c hidden' }) +
      I('awr-ns-k0', 10, 280, '', { w: 228, cls: 'awm-kpi red hidden' }) +
      I('awr-ns-k1', 252, 280, '', { w: 228, cls: 'awm-kpi green hidden' }) +
      I('awr-ns-ken', 10, 280, '', { w: 470, cls: 'awm-tag purple hidden' }) +
      I('awr-ns-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awr-ns-moral', 0, 404, 800, 'NISAは小口で長期の新しい投資家を何百万人も生む。規模と低コストが勝つ'),
    steps: [
      { line: ns.at('h1', 'hh'), say: '日本の家計は金融資産の<b>約半分</b>を現金と銀行預金で持っています。米国よりはるかに大きな割合です。', run: function (a) {
        a.text('awr-ns-hh', hd('日本の家計のお金') + li('約半分が<b>現金・預金</b>。') + li('何十年も金利がほぼゼロで、預金はほとんど何も生みませんでした。') +
          li('高齢化が進み、貯蓄をより長く持たせる必要があります。'));
        a.text('awr-ns-side', hd('なぜ重要か') + li('投資へ動く可能性のある巨大な資金のプール。') +
          li('銀行、証券会社、運用会社がみな、それを取り合っています。'));
        nsFill(a, false);
        paint(a, NS_ALL, 'awr-ns-hh awr-ns-side');
      }, wait: 4000 },
      { line: ns.at('pol'), say: '政府の目標は、お金を<b>貯蓄から投資へ</b>動かすことです。主な手段が非課税の投資口座<b>NISA</b>で、2024年1月に大きく拡充されました。', run: function (a) {
        a.text('awr-ns-hh', hd('貯蓄から投資へ') + li('NISAは2014年に、小さな上限と期限つきで始まりました。') +
          li('新NISA（2024年）は<b>恒久的</b>な制度で、非課税保有期間は<b>無期限</b>です。') + li('日本に住む成人が対象で、口座は1人1つ。'));
        a.text('awr-ns-side', hd('NISA') + li('口座の中の利益と配当には税金がかかりません。') + li('NISA口座は1人1つしか持てません。'));
        nsFill(a, false);
        paint(a, NS_ALL, 'awr-ns-hh awr-ns-side');
      }, wait: 4400 },
      { line: ns.at('h2', 'ts', 'gr'), say: '新NISAには毎年2つの枠があります。選ばれた低コストのファンドで積み立てる<b>つみたて</b>投資枠と、株式やほとんどのファンドに使える<b>成長</b>投資枠です。', run: function (a) {
        a.text('awr-ns-side', hd('2つの枠') + li('<b>つみたて投資枠</b>：金融庁の基準を満たすファンドだけ。主に低コストのインデックスファンド。') +
          li('<b>成長投資枠</b>：上場株式と多くのファンド。一部の高リスクのファンドは対象外。'));
        nsFill(a, false);
        paint(a, NS_ALL, NS_FR + ' awr-ns-side');
      }, wait: 4200 },
      { line: ns.at('ts', 'gr'), say: f('両方を使えば、1人で年<b>¥{0}</b>まで投資できます：¥{1} + ¥{2}。', num(NS_YEAR), num(NS_TS), num(NS_GR)), run: function (a) {
        a.text('awr-ns-side', hd('年間の枠') + li(f('つみたて投資枠 ¥{0}', num(NS_TS))) + li(f('成長投資枠 ¥{0}', num(NS_GR))) + li(f('合計 年<b>¥{0}</b>', num(NS_YEAR))));
        nsFill(a, true);
        paint(a, NS_ALL, NS_FR + ' awr-ns-side');
        a.flash('awr-ns-f0 awr-ns-f1');
      }, wait: 4000 },
      { line: ns.at('life'), say: f('¥{0}の<b>生涯上限</b>があり、取得価額で数えます。成長投資枠はそのうち最大¥{1}まで。上限まで投資すると<b>{2}年</b>で埋まります。', num(NS_LIFE), num(NS_GRCAP), NS_FULL), run: function (a) {
        a.text('awr-ns-side', hd('生涯上限') + li(f('{0}年 × ¥{1} = ¥{2}', NS_FULL, num(NS_YEAR), num(NS_LIFE))) +
          li('<b>取得価額</b>で数えるので、値上がりしても上限は減りません。'));
        nsFill(a, true);
        paint(a, NS_ALL, NS_FR + ' awr-ns-lt awr-ns-cap ' + NS_SEG.join(' ') + ' awr-ns-side');
      }, wait: 4400 },
      { line: ns.at('re'), say: '売却すると、その<b>取得価額</b>の分の生涯枠が空き、<b>翌年</b>から再び使えます。年間の上限は変わりません。', run: function (a) {
        a.text('awr-ns-side', hd('再利用できる枠') + li('旧NISAではできず、売った枠は失われました。') + li('新しい購入には年360万円の上限が引き続き適用されます。'));
        nsFill(a, true);
        paint(a, NS_ALL, NS_FR + ' awr-ns-lt awr-ns-cap ' + NS_SEG.slice(0, 4).join(' ') + ' awr-ns-side');
        a.flash('awr-ns-lt');
      }, wait: 4200 },
      { line: ns.at('tax'), say: f('なぜ重要か：通常の口座で¥{0}の利益が出ると、20.315%で<b>¥{1}</b>の税金がかかります。NISAなら<b>ゼロ</b>です。', num(NS_GAIN), num(NS_TAXYEN)), run: function (a) {
        a.text('awr-ns-k0', '<small>課税口座</small><b>' + f('税金 ¥{0}', num(NS_TAXYEN)) + '</b><i>' + f('¥{0} × 20.315%', num(NS_GAIN)) + '</i>');
        a.text('awr-ns-k1', '<small>NISA</small><b>税金 ¥0</b><i>' + f('¥{0}をすべて受け取れる', num(NS_GAIN)) + '</i>');
        a.text('awr-ns-side', hd('20.315%') + li('所得税15% + 住民税5% + 復興特別所得税0.315%。') + li('利益にも配当にもかかります。'));
        nsFill(a, true);
        paint(a, NS_ALL, NS_FR + ' awr-ns-lt awr-ns-cap ' + NS_SEG.join(' ') + ' awr-ns-k0 awr-ns-k1 awr-ns-side');
      }, wait: 4200 },
      { line: ns.at('h3', 'ind'), say: f('典型的な新しい投資家：30歳の健さんは、全世界株のインデックスファンドに<b>月¥{0}</b>（年¥{1}）積み立てています。このペースだと生涯上限は{2}年もちます。', num(NS_KEN), num(NS_KENY), NS_KENYRS), run: function (a) {
        a.text('awr-ns-ken', f('健さん：¥{0} × 12 = 年¥{1} · つみたて投資枠¥{2}に収まる', num(NS_KEN), num(NS_KENY), num(NS_TS)));
        a.text('awr-ns-side', hd('業界にとって') + li('小さな積立が多く、1口座あたりの収益は小さいので、<b>サービス提供コスト</b>はごくわずかでなければなりません。') +
          li('最も伸びたのはネット証券と低コストのインデックスファンドです。') + li('アドバイザーは、より大きく複雑なニーズを持つ顧客に集中します。'));
        nsFill(a, true);
        paint(a, NS_ALL, NS_FR + ' awr-ns-lt awr-ns-cap ' + NS_SEG.join(' ') + ' awr-ns-ken awr-ns-side');
      }, wait: 4400 },
      { line: ns.at('jp'), say: '日本語では、新しいNISAは<b>新NISA</b>、枠は<b>つみたて投資枠</b>と<b>成長投資枠</b>、政策のスローガンは<b>貯蓄から投資へ</b>です。', run: function (a) {
        a.text('awr-ns-side', hd('日本語では') + li(jp('つみたて投資枠', 'tsumitate toushi waku', 'accumulation frame')) + li(jp('成長投資枠', 'seichou toushi waku', 'growth frame')) +
          li(jp('非課税保有限度額', 'hikazei hoyuu gendogaku', 'lifetime limit')) + li(jp('貯蓄から投資へ', 'chochiku kara toushi e', 'savings to investment')));
        nsFill(a, true);
        paint(a, NS_ALL, NS_FR + ' awr-ns-lt awr-ns-cap ' + NS_SEG.join(' ') + ' awr-ns-ken awr-ns-side awr-ns-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Client project: a digital advisory platform ======================= */
  /* Minato Trust Bank (fictional) wealth division */
  var AP_ADV = 120, AP_CLI = 40000, AP_DUP = 2400, AP_PILOT = 15, AP_HRS = 160;
  var AP_KPI = [['提案のリードタイム', 5, 1, '日'], ['適合性の記録がないファイル', 8, 0.5, '%'], ['アドバイザーの顧客対応時間', 30, 45, '%']];
  var AP_H0 = AP_HRS * AP_KPI[2][1] / 100, AP_H1 = AP_HRS * AP_KPI[2][2] / 100, AP_GAIN = (AP_H1 - AP_H0) * AP_ADV;
  var AP_DUPP = 100 * AP_DUP / AP_CLI;
  if (AP_H0 !== 48 || AP_H1 !== 72 || AP_GAIN !== 2880 || AP_DUPP !== 6) throw new Error('advisory-platform: data');
  var ap = notes('advisory-platform', [
    ['h1', '# 依頼内容'],
    ['cl', f('ミナト信託銀行：アドバイザー{0}人、ウェルス顧客{1}人', AP_ADV, num(AP_CLI))],
    ['pb', '提案書は表計算ソフトで手作り。適合性の記録は紙'],
    ['b1', ''],
    ['h2', '# 進め方'],
    ['dis', 'ディスカバリー：アドバイザーに同行し、業務の流れを描き、二重入力を数える'],
    ['arc', '目標：CRM + リスクプロファイラー + モデル + 提案エンジン + 注文'],
    ['dat', f('データ：重複した顧客レコード{0}件を統合（{1}%）', num(AP_DUP), AP_DUPP)],
    ['ph', f('1地域でパイロット（アドバイザー{0}人）、その後展開', AP_PILOT)],
    ['td', 'トレードオフ：プラットフォームは購入、連携は開発'],
    ['b2', ''],
    ['h3', '# 1年後の結果'],
    ['k', 'リードタイム 5 → 1日 · 記録の欠落 8% → 0.5% · 顧客対応時間 30% → 45%'],
    ['b3', ''],
    ['jp', '# 要件定義 · データ移行 · 本番稼働']
  ]);
  var AP_SYS = [['CRM', '顧客 · 連絡先', 'blue', 10, 40], ['リスクプロファイラー', '質問票 · 区分', 'purple', 170, 40], ['モデルポートフォリオ', '本部で一元管理', 'purple', 330, 40],
    ['提案エンジン', 'PDF · コストを円で', 'green', 90, 150], ['注文の送信', 'ファンド基盤へ', 'amber', 270, 150], ['データハブ', '顧客マスター · 保有 · ファンドデータ', 'gray', 10, 250]];
  var AP_B = ids('awr-ap-s', 6), AP_K = ids('awr-ap-k', 3), AP_W = ids('awr-ap-w', 4);
  var AP_ALL = AP_B.concat(AP_K, ['awr-ap-pain', 'awr-ap-ph', 'awr-ap-side', 'awr-ap-moral']);
  var AP_WD = ['M 92 116 L 150 148', 'M 245 116 L 185 148', 'M 360 116 L 232 150', 'M 240 188 L 268 188'];
  var AP_ARCH = AP_B.join(' ');
  var apKpi = function (a) {
    AP_KPI.forEach(function (r, k) {
      a.text('awr-ap-k' + k, '<small>' + r[0] + '</small><b>' + r[1] + ' → ' + r[2] + '</b><i>' + r[3] + '</i>');
    });
  };
  S.push({
    level: 'pro', id: 'advisory-platform', title: '顧客プロジェクト：デジタル助言プラットフォーム', pillar: 'ケーススタディ', file: 'advisory-project.md',
    tag: 'ある信託銀行が、表計算ソフトと紙を1つの<b>助言プラットフォーム</b>に置き換えます。難しいのは画面ではなく、<b>データ</b>、<b>展開</b>、そしてトレードオフです。',
    code: ap.code,
    html: svg(AP_WD.map(function (d, k) { return wire('awr-ap-w' + k, d, {}); }).join('')) +
      AP_SYS.map(function (r, k) { return I('awr-ap-s' + k, r[3], r[4], '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: k === 5 ? 470 : 150, h: k === 5 ? 54 : 76, cls: 'awm-box ' + r[2] + ' hidden' }); }).join('') +
      I('awr-ap-pain', 10, 30, '', { w: 470, cls: 'card red hidden' }) +
      I('awr-ap-ph', 10, 316, '', { w: 470, cls: 'awm-tag blue hidden' }) +
      AP_KPI.map(function (r, k) { return I('awr-ap-k' + k, 10 + k * 161, 316, '', { w: 148, cls: 'awm-kpi ' + ['blue', 'green', 'purple'][k] + ' hidden' }); }).join('') +
      I('awr-ap-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awr-ap-moral', 0, 404, 800, 'データを直し、小さく試し、成果を測る。プラットフォームは簡単な部分'),
    steps: [
      { line: ap.at('h1', 'cl', 'pb'), say: f('顧客はミナト信託銀行のウェルス部門で、アドバイザー{0}人が{1}人の顧客を担当しています。提案書の作成に<b>5日</b>かかります。', AP_ADV, num(AP_CLI)), run: function (a) {
        a.text('awr-ap-pain', hd('課題') + li('顧客データを4つのシステムに手入力', 'awm-bad') + li('提案書は表計算ソフトで作り、メールで確認', 'awm-bad') +
          li('適合性の記録は紙。ファイルの8%が不完全', 'awm-bad'));
        a.text('awr-ap-side', hd('依頼内容') + li('「助言をより速く安全にし、アドバイザーが顧客と過ごす時間を増やしたい。」') +
          li('スポンサー：ウェルス部門長。利用者：アドバイザー、コンプライアンス、オペレーション。'));
        paint(a, AP_ALL, 'awr-ap-pain awr-ap-side');
      }, wait: 4200 },
      { line: ap.at('h2', 'dis'), say: 'まずディスカバリーです。チームは2週間<b>アドバイザーに同行</b>し、業務の流れを描きます。5日の大半は考える時間ではなく、<b>待ち時間と二重入力</b>でした。', run: function (a) {
        a.text('awr-ap-pain', hd('ディスカバリーで分かったこと') + li('同じ顧客データを4回入力', 'awm-bad') + li('メールでのコンプライアンス確認待ちが2日', 'awm-bad') +
          li('アドバイザーは銀行のデータより自分の表計算を信頼', 'awm-bad'));
        a.text('awr-ap-side', hd('ディスカバリー') + li('実際の仕事を観察する。インタビューだけに頼らない。') + li('今ベースラインを測らないと、後で成果を証明できません。'));
        paint(a, AP_ALL, 'awr-ap-pain awr-ap-side');
      }, wait: 4200 },
      { line: ap.at('arc'), say: '目標の設計：<b>CRM</b>、<b>リスクプロファイラー</b>、一元管理の<b>モデルポートフォリオ</b>が<b>提案エンジン</b>につながり、承認された注文を送ります。すべてが1つのデータハブの上にあります。', run: function (a) {
        a.text('awr-ap-side', hd('設計の選択') + li('コンプライアンスのルールは、後からメールでではなく、提案エンジンの<b>中で</b>動きます。') +
          li('適合性の記録は同じデータから自動で作られます。'));
        paint(a, AP_ALL, AP_ARCH + ' awr-ap-side');
        wires(a, AP_W, AP_W.join(' '));
      }, wait: 4400 },
      { line: ap.at('dat'), say: f('次が難所の<b>データ</b>です。顧客レコード{1}件のうち{0}件が重複（{2}%）。本番稼働の前に統合しなければなりません。', num(AP_DUP), num(AP_CLI), AP_DUPP), run: function (a) {
        a.text('awr-ap-ph', f('データ移行：重複{0}件を統合 · 住所とリスクプロファイルを確認', num(AP_DUP)));
        a.text('awr-ap-side', hd('データ移行') + li('データを早めに調べる：重複、リスクプロファイルの欠落、古い住所。') +
          li('どのレコードを残すかは、ITではなく業務部門が決めます。') + li('移行はリハーサルとして何度も実行します。'));
        paint(a, AP_ALL, AP_ARCH + ' awr-ap-ph awr-ap-side');
        wires(a, AP_W, AP_W.join(' '));
        mark(a, AP_B, ['awr-ap-s5'], 'awm-on');
        a.flash('awr-ap-s5');
      }, wait: 4400 },
      { line: ap.at('ph'), say: f('展開は<b>段階的</b>です。1地域のアドバイザー{0}人で3か月パイロットを行い、修正してから残りの{1}人へ。', AP_PILOT, AP_ADV - AP_PILOT), run: function (a) {
        a.text('awr-ap-ph', f('パイロット：アドバイザー{0}人 · 3か月 → 修正 → {1}人に展開', AP_PILOT, AP_ADV));
        a.text('awr-ap-side', hd('なぜパイロットか') + li('実際の利用者は、テストで見落としたものを見つけます。') + li('パイロットのチャンピオンが同僚を教えます。') +
          li('一斉導入の失敗は、顧客の目の前で大きく起こります。'));
        paint(a, AP_ALL, AP_ARCH + ' awr-ap-ph awr-ap-side');
        wires(a, AP_W, AP_W.join(' '));
        mark(a, AP_B, [], 'awm-on');
      }, wait: 4200 },
      { line: ap.at('td'), say: '重要な<b>トレードオフ</b>：すべて作るか、買うか？銀行は中核にウェルスプラットフォームを購入し、自社システムとの<b>連携</b>だけを開発しました。', run: function (a) {
        a.text('awr-ap-ph', '購入：提案エンジン、プロファイラー · 開発：勘定系とファンド基盤との連携');
        a.text('awr-ap-side', hd('購入 vs 開発') + li('<b>購入</b>：速く実績があるが、製品に合わせる必要がある。') + li('<b>開発</b>：ぴったり合うが、時間がかかり、ずっと自分で持ち続ける。') +
          li('カスタマイズは最小限に。さもないとアップグレードが高くつきます。'));
        paint(a, AP_ALL, AP_ARCH + ' awr-ap-ph awr-ap-side');
        wires(a, AP_W, AP_W.join(' '));
        mark(a, AP_B, ['awr-ap-s3', 'awr-ap-s4'], 'awm-on');
      }, wait: 4400 },
      { line: ap.at('h3', 'k'), say: f('1年後：提案書は<b>1日</b>、記録の欠落は<b>0.5%</b>に、アドバイザーは時間の45%を顧客と過ごし、全体で月<b>{0}時間増</b>えました。', num(AP_GAIN)), run: function (a) {
        apKpi(a);
        a.text('awr-ap-side', hd('測定した成果') + li(f('顧客対応時間 アドバイザー1人あたり月{0} → {1}時間', AP_H0, AP_H1)) +
          li(f('× アドバイザー{0}人 = <b>+{1}時間</b>', AP_ADV, num(AP_GAIN))) + li('ディスカバリーのベースラインと比較。'));
        paint(a, AP_ALL, AP_ARCH + ' ' + AP_K.join(' ') + ' awr-ap-side');
        wires(a, AP_W, AP_W.join(' '));
        mark(a, AP_B, [], 'awm-on');
        a.flash(AP_K.join(' '));
      }, wait: 4400 },
      { line: ap.at('k'), say: '日本ならではの事情が設計を左右しました。一部の手続きに残る紙の書類と印鑑、特別な配慮が必要な多くの<b>高齢顧客</b>、そして長い承認の流れです。', run: function (a) {
        apKpi(a);
        a.text('awr-ap-side', hd('日本特有の点') + li('高齢顧客には、2人目の担当者や家族の同席など追加の確認。') +
          li('決定の前に各部署との合意形成（<b>根回し</b>）の時間を計画する。') + li('印刷しやすい提案書：紙を望む顧客はまだ多い。'));
        paint(a, AP_ALL, AP_ARCH + ' ' + AP_K.join(' ') + ' awr-ap-side');
        wires(a, AP_W, AP_W.join(' '));
      }, wait: 4400 },
      { line: ap.at('jp'), say: '日本のプロジェクトでは、requirements definitionは<b>要件定義</b>、data migrationは<b>データ移行</b>、go-liveは<b>本番稼働</b>です。', run: function (a) {
        apKpi(a);
        a.text('awr-ap-side', hd('日本語では') + li(jp('要件定義', 'youken teigi', 'requirements')) + li(jp('データ移行', 'deeta ikou', 'data migration')) +
          li(jp('本番稼働', 'honban kadou', 'go-live')) + li(jp('高齢顧客', 'kourei kokyaku', 'elderly clients')));
        paint(a, AP_ALL, AP_ARCH + ' ' + AP_K.join(' ') + ' awr-ap-side awr-ap-moral');
        wires(a, AP_W, AP_W.join(' '));
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Incident: a wrong price in the NAV ======================= */
  /* Hoshizora Global Bond Fund (fictional), ¥ million. A bond's price feed froze at 100 while the true price was 90. */
  var NE_NET = 50000, NE_UNITS = 40000, NE_FACE = 2000, NE_STALE = 100, NE_TRUE = 90;
  var NE_ERR = NE_FACE * (NE_STALE - NE_TRUE) / 100;
  var NE_REP = NE_NET + NE_ERR;
  var NE_PCT = 100 * NE_ERR / NE_NET, NE_LIMIT = 0.25;
  var ne10k = function (net) { return Math.round(net / NE_UNITS * 10000); };
  var NE_RED = 800, NE_SUB = 400;   /* million units dealt that day */
  var NE_DIFF = (NE_REP - NE_NET) / NE_UNITS;   /* ¥ per unit */
  var NE_COMP = NE_RED * NE_DIFF, NE_REF = NE_SUB * NE_DIFF;
  if (NE_ERR !== 200 || NE_REP !== 50200 || NE_PCT !== 0.4 || ne10k(NE_NET) !== 12500 || ne10k(NE_REP) !== 12550 || NE_DIFF !== 0.005 || NE_COMP !== 4 || NE_REF !== 2 || NE_PCT <= NE_LIMIT) throw new Error('nav-error: data');
  var ne = notes('nav-error', [
    ['h1', '# 08:30 アラート'],
    ['al', '価格チェック：市場が下がっているのに1つの債券が5日間変わらない'],
    ['b1', ''],
    ['h2', '# 規模を測る'],
    ['px', f('フィードの価格{0}、実際の価格{1}、保有は額面¥{2} m', NE_STALE, NE_TRUE, num(NE_FACE))],
    ['er', f('¥{0} mの過大評価 = ファンドの{1}%', NE_ERR, NE_PCT.toFixed(1))],
    ['nv', f('公表した基準価額¥{0}、正しくは1万口あたり¥{1}', num(ne10k(NE_REP)), num(ne10k(NE_NET)))],
    ['th', f('方針のしきい値{0}%：重要なので訂正と補償を行う', NE_LIMIT)],
    ['b2', ''],
    ['h3', '# 投資家への是正'],
    ['rd', f('解約者は¥{0} m多く受け取った：会社がファンドに払い戻す', NE_COMP)],
    ['sb', f('購入者は¥{0} m払いすぎた：追加の口数か返金', NE_REF)],
    ['b3', ''],
    ['h4', '# 再発を防ぐ'],
    ['fx', '価格据え置きの検知ルール、2つ目の価格ソース、手作業の修正はすべて点検'],
    ['b4', ''],
    ['jp', '# 基準価額の訂正 · 価格検証 · 再発防止策']
  ]);
  var NE_ALL = ['awr-ne-al', 'awr-ne-px', 'awr-ne-tbl', 'awr-ne-g', 'awr-ne-gf', 'awr-ne-gl', 'awr-ne-r', 'awr-ne-s', 'awr-ne-fx', 'awr-ne-side', 'awr-ne-moral'];
  var NE_GPX = 470 / 0.5;   /* gauge: 0.5% = full width */
  var neTable = function (fixed) {
    return '<table><tr><th>百万円</th><th class="n">公表</th><th class="n">正しい値</th></tr>' +
      '<tr><td>債券A</td><td class="n">' + num(NE_FACE * NE_STALE / 100) + '</td><td class="n">' + num(NE_FACE * NE_TRUE / 100) + '</td></tr>' +
      '<tr><td>純資産</td><td class="n">' + num(NE_REP) + '</td><td class="n">' + num(NE_NET) + '</td></tr>' +
      '<tr class="awm-hl"><td>1万口あたり基準価額</td><td class="n">' + f('¥{0}', num(ne10k(NE_REP))) + '</td><td class="n">' + (fixed ? f('¥{0}', num(ne10k(NE_NET))) : '?') + '</td></tr></table>';
  };
  var neGauge = function (a) {
    a.text('awr-ne-g', '<span>0.5%</span>');
    a.text('awr-ne-gf', '<span>' + f('誤差 {0}%', NE_PCT.toFixed(1)) + '</span>');
  };
  S.push({
    level: 'pro', id: 'nav-error', title: 'インシデント：基準価額に誤った価格', pillar: 'インシデント', file: 'nav-incident.md',
    tag: '止まった価格フィードのせいで、ファンドが実際より<b>¥200 m</b>多く見えました。誤りの規模を測り、しきい値と比べ、すべての投資家を是正し、そして<b>原因を直します</b>。',
    code: ne.code,
    html:
      I('awr-ne-al', 10, 30, '⚠ 価格チェック：債券Aが5日間変化なし · 債券指数 −4%', { w: 470, h: 40, cls: 'awm-alert hidden' }) +
      I('awr-ne-px', 10, 84, '', { w: 470, cls: 'awm-tag amber hidden' }) +
      I('awr-ne-tbl', 10, 120, '', { w: 470, cls: 'card blue hidden' }) +
      I('awr-ne-g', 10, 276, '', { w: 470, h: 30, cls: 'awr-ne-gauge hidden' }) +
      I('awr-ne-gf', 10, 276, '', { w: Math.round(NE_PCT * NE_GPX), h: 30, cls: 'awm-bar red awr-ne-fill hidden' }) +
      I('awr-ne-gl', 10 + Math.round(NE_LIMIT * NE_GPX) - 1, 270, '<span>' + f('しきい値 {0}%', NE_LIMIT) + '</span>', { w: 3, h: 42, cls: 'awr-ne-line hidden' }) +
      I('awr-ne-r', 10, 322, '', { w: 228, cls: 'awm-kpi red hidden' }) +
      I('awr-ne-s', 252, 322, '', { w: 228, cls: 'awm-kpi amber hidden' }) +
      I('awr-ne-fx', 10, 120, '', { w: 470, cls: 'card green hidden' }) +
      I('awr-ne-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awr-ne-moral', 0, 404, 800, '規模を測り、しきい値と比べ、投資家を元に戻し、統制を直す'),
    steps: [
      { line: ne.at('h1', 'al'), say: '月曜日の8時30分。毎日の<b>価格チェック</b>が債券Aを検知しました。債券市場が4%下がったのに、価格が5日間動いていません。', run: function (a) {
        a.text('awr-ne-side', hd('価格チェック') + li('据え置き価格：数日間変わらない。') + li('似た債券と比べた大きな変動。') +
          li('2つの価格ベンダーの差。'));
        paint(a, NE_ALL, 'awr-ne-al awr-ne-side');
      }, wait: 3800 },
      { line: ne.at('h2', 'px'), say: f('この債券のベンダーのフィードが{0}で<b>止まって</b>いました。ディーラーの提示は今<b>{1}</b>です。ファンドは額面¥{2} mを保有しています。', NE_STALE, NE_TRUE, num(NE_FACE)), run: function (a) {
        a.text('awr-ne-px', f('債券A：フィード{0} · 実際{1} · 額面¥{2} m', NE_STALE, NE_TRUE, num(NE_FACE)));
        a.text('awr-ne-side', hd('調査') + li('ディーラーの提示や2つ目のベンダーで、実際の価格を確認します。') +
          li('価格が誤った最初の日を探します。複数の日の基準価額が誤っているかもしれません。') + li('今回：金曜日の基準価額だけが誤り。'));
        paint(a, NE_ALL, 'awr-ne-al awr-ne-px awr-ne-side');
      }, wait: 4200 },
      { line: ne.at('er'), say: f('規模：¥{0} m × ({1} − {2})% = <b>¥{3} m</b>過大で、¥{4} mのファンドに対して<b>{5}%</b>です。', num(NE_FACE), NE_STALE, NE_TRUE, NE_ERR, num(NE_NET), NE_PCT.toFixed(1)), run: function (a) {
        a.text('awr-ne-px', f('債券A：フィード{0} · 実際{1} · 額面¥{2} m', NE_STALE, NE_TRUE, num(NE_FACE)));
        a.text('awr-ne-tbl', hd('金曜日の基準価額') + '<div class="awm-tbl">' + neTable(false) + '</div>');
        a.text('awr-ne-side', hd('まず規模を測る') + li(f('誤り = ¥{0} m', NE_ERR)) + li(f('{0} ÷ {1} = <b>{2}%</b>', NE_ERR, num(NE_NET), NE_PCT.toFixed(1))));
        paint(a, NE_ALL, 'awr-ne-al awr-ne-px awr-ne-tbl awr-ne-side');
      }, wait: 4200 },
      { line: ne.at('nv'), say: f('金曜日の基準価額は1万口あたり<b>¥{0}</b>で公表されました。正しい値は<b>¥{1}</b>です。', num(ne10k(NE_REP)), num(ne10k(NE_NET))), run: function (a) {
        a.text('awr-ne-tbl', hd('金曜日の基準価額') + '<div class="awm-tbl">' + neTable(true) + '</div>');
        neGauge(a);
        a.text('awr-ne-side', hd('取引した全員に影響') + li(f('{0} ÷ {1} m口 = 1口あたり¥{2}多すぎ', NE_ERR, num(NE_UNITS), NE_DIFF.toFixed(3))) +
          li('金曜日に買った人も売った人も、誤った価格で取引しました。'));
        paint(a, NE_ALL, 'awr-ne-al awr-ne-px awr-ne-tbl awr-ne-side');
        a.flash('awr-ne-tbl');
      }, wait: 4200 },
      { line: ne.at('th'), say: f('会社の誤り対応方針では、しきい値は<b>{0}%</b>です。{1}%の誤りは<b>重要</b>なので、基準価額を訂正し、投資家に補償します。', NE_LIMIT, NE_PCT.toFixed(1)), run: function (a) {
        a.text('awr-ne-tbl', hd('金曜日の基準価額') + '<div class="awm-tbl">' + neTable(true) + '</div>');
        neGauge(a);
        a.text('awr-ne-side', hd('重要性') + li('しきい値は各社・各ファンドが価格誤り対応方針で定め、受託会社と合意します。') +
          li('下回れば：修正して記録。上回れば：訂正、補償、報告。'));
        paint(a, NE_ALL, 'awr-ne-al awr-ne-px awr-ne-tbl awr-ne-g awr-ne-gf awr-ne-gl awr-ne-side');
      }, wait: 4400 },
      { line: ne.at('h3', 'rd'), say: f('金曜日、投資家は高い価格で{0} m口を解約し、<b>¥{1} m</b>多く受け取りました。それは残った受益者の負担です。会社が¥{1} mをファンドに払い込みます。', num(NE_RED), NE_COMP), run: function (a) {
        a.text('awr-ne-tbl', hd('金曜日の基準価額') + '<div class="awm-tbl">' + neTable(true) + '</div>');
        neGauge(a);
        a.text('awr-ne-r', '<small>解約者への払いすぎ</small><b>' + f('¥{0} m', NE_COMP) + '</b><i>' + f('{0} m口 × ¥{1}', num(NE_RED), NE_DIFF.toFixed(3)) + '</i>');
        a.text('awr-ne-side', hd('ファンドを元に戻す') + li('解約者に返還を求めることはまれで、会社がコストを負担します。') +
          li('残った受益者は、本来あるべき状態にちょうど戻ります。'));
        paint(a, NE_ALL, 'awr-ne-al awr-ne-px awr-ne-tbl awr-ne-g awr-ne-gf awr-ne-gl awr-ne-r awr-ne-side');
      }, wait: 4400 },
      { line: ne.at('sb'), say: f('購入者は高い価格で{0} m口を買い、<b>¥{1} m</b>払いすぎました。販売会社を通じて追加の口数か返金を受け取ります。', num(NE_SUB), NE_REF), run: function (a) {
        a.text('awr-ne-tbl', hd('金曜日の基準価額') + '<div class="awm-tbl">' + neTable(true) + '</div>');
        neGauge(a);
        a.text('awr-ne-r', '<small>解約者への払いすぎ</small><b>' + f('¥{0} m', NE_COMP) + '</b><i>' + f('{0} m口 × ¥{1}', num(NE_RED), NE_DIFF.toFixed(3)) + '</i>');
        a.text('awr-ne-s', '<small>購入者の払いすぎ</small><b>' + f('¥{0} m', NE_REF) + '</b><i>' + f('{0} m口 × ¥{1}', num(NE_SUB), NE_DIFF.toFixed(3)) + '</i>');
        a.text('awr-ne-side', hd('関係者を通じて') + li('名義書換代理人が各取引を再計算します。') + li('販売会社が顧客に入金します。') +
          li(f('会社の負担合計：¥{0} mと、その作業。', NE_COMP + NE_REF)));
        paint(a, NE_ALL, 'awr-ne-al awr-ne-px awr-ne-tbl awr-ne-g awr-ne-gf awr-ne-gl awr-ne-r awr-ne-s awr-ne-side');
      }, wait: 4400 },
      { line: ne.at('h4', 'fx'), say: '次に<b>根本原因</b>です。ベンダーは1社だけ、価格据え置きの検知ルールなし、2つ目のソースなし。対策で一つずつ穴をふさぎ、受託会社と販売会社に書面で報告します。', run: function (a) {
        a.text('awr-ne-fx', hd('根本原因と対策') + li('据え置き検知ルール：2日間変わらない価格はすべて警告', 'awm-ok') + li('すべての債券に2つ目のベンダー。差を毎日確認', 'awm-ok') +
          li('手作業の価格修正にはすべて2人目の承認が必要', 'awm-ok') + li('受託会社と販売会社に報告。必要な場合は当局にも', 'awm-ok'));
        a.text('awr-ne-r', '<small>解約者への払いすぎ</small><b>' + f('¥{0} m', NE_COMP) + '</b><i>' + f('{0} m口 × ¥{1}', num(NE_RED), NE_DIFF.toFixed(3)) + '</i>');
        a.text('awr-ne-s', '<small>購入者の払いすぎ</small><b>' + f('¥{0} m', NE_REF) + '</b><i>' + f('{0} m口 × ¥{1}', num(NE_SUB), NE_DIFF.toFixed(3)) + '</i>');
        a.text('awr-ne-side', hd('責めない振り返り') + li('誰を責めるかではなく、なぜ統制が効かなかったかを問う。') + li('すべての対策を、責任者と期日をつけて完了まで追跡する。'));
        paint(a, NE_ALL, 'awr-ne-al awr-ne-fx awr-ne-r awr-ne-s awr-ne-side');
      }, wait: 4400 },
      { line: ne.at('jp'), say: '日本語では、NAV correctionは<b>基準価額の訂正</b>、price verificationは<b>価格検証</b>、prevention planは<b>再発防止策</b>です。', run: function (a) {
        a.text('awr-ne-fx', hd('根本原因と対策') + li('据え置き検知ルール：2日間変わらない価格はすべて警告', 'awm-ok') + li('すべての債券に2つ目のベンダー。差を毎日確認', 'awm-ok') +
          li('手作業の価格修正にはすべて2人目の承認が必要', 'awm-ok') + li('受託会社と販売会社に報告。必要な場合は当局にも', 'awm-ok'));
        a.text('awr-ne-side', hd('日本語では') + li(jp('基準価額の訂正', 'kijun kagaku no teisei', 'NAV correction')) + li(jp('価格検証', 'kakaku kenshou', 'price check')) +
          li(jp('再発防止策', 'saihatsu boushisaku', 'prevention plan')) + li(jp('事務過誤', 'jimu kago', 'operational error')));
        paint(a, NE_ALL, 'awr-ne-al awr-ne-fx awr-ne-r awr-ne-s awr-ne-side awr-ne-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-nisa': {
      facts: [['NISA', '日本の非課税投資口座。2024年1月から新制度'], ['つみたて投資枠', '年120万円、金融庁の基準を満たすファンド'],
        ['成長投資枠', '年240万円、上場株式と多くのファンド'], ['生涯上限', '取得価額で1,800万円。成長投資枠は最大1,200万円'],
        ['iDeCo', '個人型確定拠出年金：別の税制優遇制度'], ['20.315%', '課税口座での利益と配当にかかる通常の税率']],
      pitfalls: ['年間の上限と生涯上限を混同する。', '値上がりで生涯上限が減ると考える：上限は取得価額で数える。',
        'NISAの中で売って、同じ年に枠が戻ると期待する：戻るのは翌年から。'],
      uses: ['銀行や証券会社のNISA口座開設の流れを設計する。', '新しい顧客に口座を説明する。', '低コストのインデックスファンドへの資金流入を予測する。'],
      interview: [{ q: '2024年のNISAは旧制度とどう違いますか？', a: '年間の上限が大きい（つみたて投資枠120万円と成長投資枠240万円）、取得価額で数える生涯上限1,800万円、非課税保有期間は無期限、制度は恒久的、売却した枠は翌年から再利用できる、という点です。' },
        { q: 'NISAは運用会社のビジネスにとって何を意味しますか？', a: '大きな資金流入ですが、主にオンライン経由で低コストのインデックスファンドへ向かうので、1円あたりの収益は低くなります。勝つには、規模、低コスト、強い販売パートナーが必要です。' }]
    },
    'advisory-platform': {
      facts: [['ディスカバリー', '実際の仕事を調べ、ベースラインを決める初期フェーズ'], ['パイロット', '規模を広げる前に学ぶための限定的な初回展開'],
        ['データ移行', '古いシステムから新しいシステムへデータを移し、整えること'], ['購入 vs 開発', 'ベンダー製品か独自開発かを選ぶこと'],
        ['ベースライン', '成果を証明するために測った「前」の数値'], ['要件定義', '日本のプロジェクトの要件定義フェーズ']],
      pitfalls: ['ベースラインを測らず、後で効果を示せない。', '購入したプラットフォームをカスタマイズしすぎて、アップグレードできなくなる。',
        'データの整備を最後の月まで残す。'],
      uses: ['ウェルス向けテクノロジー計画の立案。', '測定できるKPIつきのビジネスケースの作成。', 'パイロットを運営し、Go / No-Goを判断する。'],
      interview: [{ q: '新しい助言プラットフォームがうまくいったことを、どう証明しますか？', a: 'ディスカバリーでベースライン（リードタイム、ファイルの品質、アドバイザーの顧客対応時間）を測り、スポンサーと目標KPIを合意し、展開後に同じ方法で測って比べます。' },
        { q: '一斉導入ではなくパイロットにするのはなぜですか？', a: 'パイロットなら、実際の利用者で本当の問題を低いリスクで見つけ、チャンピオンを育て、全員が頼る前にプロセスとデータを直せます。' }]
    },
    'nav-error': {
      facts: [['据え置き価格', '更新が止まった価格'], ['重要性のしきい値', '基準価額を訂正し投資家に補償する、誤りの大きさの境目'],
        ['補償', '価格の誤りについてファンドや投資家に払い戻すこと'], ['価格検証', '基準価額に使う価格の独立したチェック'],
        ['事後レビュー', '何が起き、なぜ起き、どう直すかの書面での振り返り'], ['再発防止策', '再発を防ぐための対策']],
      pitfalls: ['今日の価格だけ直し、それ以前の日を確認しない。', 'すべての取引を再計算せずに補償金を払う。',
        'ベンダーを責めるだけで、社内の統制を追加しない。'],
      uses: ['価格誤り対応方針の作成。', '受託会社や販売会社とのインシデント対応。', '日々の価格チェックの設計。'],
      interview: [{ q: '基準価額に使った債券の価格が1日間誤っていました。どうしますか？', a: '実際の価格を確認し、影響を受けたすべての日を探し、純資産に対する誤りの規模を測り、方針のしきい値と比べます。重要なら基準価額を訂正し、損をした投資家に補償し、受託会社と販売会社に報告し、効かなかった統制を直します。' },
        { q: '基準価額が高すぎるとき、損をするのは誰ですか？', a: '購入者は払いすぎ、残った受益者は多く受け取った解約者に価値を奪われます。得をするのは解約者です。ふつうは会社がファンドを元に戻し、購入者に返金します。' }]
    }
  });
})();
