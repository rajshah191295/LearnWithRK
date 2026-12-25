/* Asset & Wealth Management track: Advanced lessons (level 'adv').
 * Regulation, risk, digital and AI: conduct rules and fee conflicts, portfolio risk measures, robo-advice
 * with rebalancing and AI use cases with guardrails.
 * Same conventions as core.js: notes panel with keyed lines (N.at), paint() paints the full end state, numbers come
 * from fixed data with checks that throw. People, companies and figures are fictional. Not investment advice.
 * CSS: core.css (shared kit awm-) and advanced.css (this level, awa-). */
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

  /* ======================= 1. Conduct: suitability, fees and conflicts ======================= */
  /* Mr Ren Ishida (fictional) has ¥10,000,000. Market moves are left out so the costs stand alone. Fees in bp a year. */
  var CF_AMT = 10000000, CF_YEARS = 3;
  var CF_A = { sales: 330, ongoing: 165 };   /* switched to a new active fund every year: sales charge (incl. tax) + ongoing fee */
  var CF_B = { sales: 0, ongoing: 10 };      /* bought once: a no-load index fund */
  var cfYear = function (p) { return CF_AMT * (p.sales + p.ongoing) / 10000; };
  var CF_YA = cfYear(CF_A), CF_YB = cfYear(CF_B), CF_TA = CF_YA * CF_YEARS, CF_TB = CF_YB * CF_YEARS;
  var CF_DIS = CF_AMT * CF_A.sales / 10000 * CF_YEARS;   /* sales charges the distributor keeps */
  if (CF_YA !== 495000 || CF_YB !== 10000 || CF_TA !== 1485000 || CF_TB !== 30000 || CF_TA - CF_TB !== 1455000 || CF_DIS !== 990000) throw new Error('conduct-fees: data');
  var cf = notes('conduct-fees', [
    ['h1', '# 4つの行為義務'],
    ['su', '適合性：助言は顧客に合ったものに'],
    ['di', '開示：すべてのコストを%と円の両方で示す'],
    ['co', '利益相反：見つけ、管理し、顧客に伝える'],
    ['be', '最良執行と公正な取扱い'],
    ['b1', ''],
    ['h2', '# ケース：石田さん、1,000万円、3年間'],
    ['pa', 'パスA：毎年新しいアクティブファンドに乗り換え（手数料3.3%＋1.65%）'],
    ['pb', 'パスB：ノーロードのインデックスファンド1本（0.10%）'],
    ['df', f('コストの差：{1}年で¥{0}', num(CF_TA - CF_TB), CF_YEARS)],
    ['b2', ''],
    ['h3', '# 統制'],
    ['c1', '頻繁な乗り換えを点検し、販売額ではなく成果でアドバイザーを評価'],
    ['c2', 'KPIを公表：利益が出ている顧客の割合、コスト、保有期間'],
    ['b3', ''],
    ['jp', '# 顧客本位の業務運営 · 利益相反 · 回転売買']
  ]);
  var CF_PX = 1485000 / 300;   /* yen per pixel: the tallest stack is 300 px */
  var CF_BA = ids('awa-cf-a', 3), CF_BB = ids('awa-cf-b', 3), CF_D = ids('awa-cf-d', 4);
  var CF_ALL = CF_BA.concat(CF_BB, CF_D, ['awa-cf-la', 'awa-cf-lb', 'awa-cf-ta', 'awa-cf-tb', 'awa-cf-gap', 'awa-cf-dis', 'awa-cf-side', 'awa-cf-moral']);
  var CF_DUTY = [['適合性', '顧客に合う', 'blue'], ['開示', '全コストを円で', 'green'], ['利益相反', '発見・管理・説明', 'amber'], ['公正な取扱い', '最良執行', 'purple']];
  var CF_BASE = 372;
  /* stacked yearly cost blocks: path A in column x 60, path B in column x 220 */
  var cfBlocks = function () {
    return range(CF_YEARS).map(function (k) {
      var hA = Math.round(CF_YA / CF_PX), hB = Math.max(4, Math.round(CF_YB / CF_PX));
      return I('awa-cf-a' + k, 60, CF_BASE - hA * (k + 1), f('{0}年目', k + 1), { w: 110, h: hA - 2, cls: 'awm-bar red awa-cf-blk hidden' }) +
        I('awa-cf-b' + k, 220, CF_BASE - hB * (k + 1), '', { w: 110, h: hB, cls: 'awm-bar green hidden' });
    }).join('');
  };
  var CF_STACK = 'awa-cf-la awa-cf-lb';
  S.push({
    level: 'adv', id: 'conduct-fees', title: '行為規制：適合性、手数料、利益相反', pillar: '規制', file: 'conduct.md',
    tag: '規制当局はウェルス事業者を<b>行為</b>で評価します。適切な助言、明確なコスト、管理された<b>利益相反</b>です。手数料の計算がその理由を示します。',
    code: cf.code,
    html: cfBlocks() +
      CF_DUTY.map(function (r, k) { return I('awa-cf-d' + k, 10 + k * 120, 40, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 108, h: 80, cls: 'awm-box ' + r[2] + ' hidden' }); }).join('') +
      I('awa-cf-la', 40, 380, 'A：毎年乗り換え', { w: 150, cls: 'awm-cap awm-c hidden' }) +
      I('awa-cf-lb', 200, 380, 'B：買って持ち続ける', { w: 150, cls: 'awm-cap awm-c hidden' }) +
      I('awa-cf-ta', 20, 30, '', { w: 190, cls: 'awm-tag red hidden' }) +
      I('awa-cf-tb', 190, 300, '', { w: 170, cls: 'awm-tag green hidden' }) +
      I('awa-cf-gap', 356, 150, '', { w: 130, cls: 'awm-kpi amber hidden' }) +
      I('awa-cf-dis', 356, 270, '', { w: 130, cls: 'awm-kpi red hidden' }) +
      I('awa-cf-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awa-cf-moral', 0, 404, 800, '助言で顧客より会社が多く稼ぐなら、それは管理と開示が必要な利益相反'),
    steps: [
      { line: cf.at('h1', 'su', 'di', 'co', 'be'), say: '行為規制は4つの義務にまとめられます。<b>適切な</b>助言、すべてのコストの<b>開示</b>、<b>利益相反</b>の管理、そして顧客の公正な取扱いです。', run: function (a) {
        a.text('awa-cf-side', hd('行為が大切な理由') + li('顧客は助言の良し悪しを判断しにくく、アドバイザーの誠実さに頼っています。') +
          li('違反すると、罰金、顧客への返金命令、免許の取消しにつながります。'));
        paint(a, CF_ALL, CF_D.join(' ') + ' awa-cf-side');
      }, wait: 4000 },
      { line: cf.at('h2', 'pa'), say: f('石田さんは¥{0}を持っています。パスAでは、アドバイザーが<b>毎年新しいアクティブファンド</b>に乗り換えさせ、そのたびに3.3%の販売手数料と年1.65%の信託報酬がかかります。', num(CF_AMT)), run: function (a) {
        a.text('awa-cf-ta', f('年¥{0}', num(CF_YA)));
        a.text('awa-cf-side', hd('パスA：1年あたり') + li(f('販売手数料3.3% = ¥{0}', num(CF_AMT * CF_A.sales / 10000))) +
          li(f('信託報酬1.65% = ¥{0}', num(CF_AMT * CF_A.ongoing / 10000))) + li(f('合計<b>¥{0}</b>', num(CF_YA))));
        a.css('awa-cf-ta', 'top', (CF_BASE - Math.round(CF_YA / CF_PX) - 36) + 'px');
        paint(a, CF_ALL, 'awa-cf-a0 awa-cf-ta ' + CF_STACK + ' awa-cf-side');
      }, wait: 4200 },
      { line: cf.at('pa'), say: f('{0}年後、パスAのコストは市場の損益を除いても<b>¥{1}</b>になります。', CF_YEARS, num(CF_TA)), run: function (a) {
        a.text('awa-cf-ta', f('{1}年で¥{0}', num(CF_TA), CF_YEARS));
        a.text('awa-cf-side', hd('乗り換え') + li('乗り換えるたびに販売手数料が再びかかります。') +
          li('売り手の利益のために売買を繰り返すことを<b>回転売買</b>と呼びます。'));
        a.css('awa-cf-ta', 'top', '24px');
        paint(a, CF_ALL, CF_BA.join(' ') + ' awa-cf-ta ' + CF_STACK + ' awa-cf-side');
        a.flash(CF_BA.join(' '));
      }, wait: 4000 },
      { line: cf.at('pb'), say: f('パスB：年0.10%の<b>ノーロードのインデックスファンド</b>を1本。3年間のコストは<b>¥{0}</b>です。', num(CF_TB)), run: function (a) {
        a.text('awa-cf-ta', f('{1}年で¥{0}', num(CF_TA), CF_YEARS));
        a.text('awa-cf-tb', f('{1}年で¥{0}', num(CF_TB), CF_YEARS));
        a.text('awa-cf-side', hd('パスB') + li(f('0.10% × ¥{0} = 年¥{1}', num(CF_AMT), num(CF_YB))) + li('販売手数料なし、乗り換えなし。'));
        a.css('awa-cf-ta', 'top', '24px');
        paint(a, CF_ALL, CF_BA.concat(CF_BB).join(' ') + ' awa-cf-ta awa-cf-tb ' + CF_STACK + ' awa-cf-side');
      }, wait: 4000 },
      { line: cf.at('df'), say: f('差は<b>¥{0}</b>です。パスAは損益ゼロにするだけで、パスBより年約5%多く稼ぐ必要があります。', num(CF_TA - CF_TB)), run: function (a) {
        a.text('awa-cf-gap', '<small>コストの差</small><b>' + f('¥{0}', num(CF_TA - CF_TB)) + '</b><i>' + f('{0} − {1}', num(CF_TA), num(CF_TB)) + '</i>');
        a.text('awa-cf-side', hd('常に悪いわけではない') + li('目的や相場観があり、顧客が望むなら、アクティブファンドも適切になり得ます。') +
          li('問題は、乗り換えが<b>顧客</b>のためだったか、そして説明されたかです。'));
        paint(a, CF_ALL, CF_BA.concat(CF_BB).join(' ') + ' awa-cf-ta awa-cf-tb awa-cf-gap ' + CF_STACK + ' awa-cf-side');
        a.flash('awa-cf-gap');
      }, wait: 4200 },
      { line: cf.at('co'), say: f('得をしたのは誰でしょう。販売会社はパスAから販売手数料<b>¥{0}</b>を受け取りました。これが<b>利益相反</b>です。乗り換えが増えるほど収益が増えます。', num(CF_DIS)), run: function (a) {
        a.text('awa-cf-dis', '<small>受け取った販売手数料</small><b>' + f('¥{0}', num(CF_DIS)) + '</b><i>3 × 3.3%</i>');
        a.text('awa-cf-side', hd('利益相反') + li('販売額に連動する報酬は、乗り換えを促します。') +
          li('販売会社への支払いが多いファンドが、より良いファンドより優先されることがあります。'));
        paint(a, CF_ALL, CF_BA.concat(CF_BB).join(' ') + ' awa-cf-ta awa-cf-tb awa-cf-gap awa-cf-dis ' + CF_STACK + ' awa-cf-side');
        a.flash('awa-cf-dis');
      }, wait: 4200 },
      { line: cf.at('h3', 'c1'), say: '会社はこれを<b>統制</b>します。コンプライアンスが頻繁な乗り換えを点検し、報酬は顧客の成果に連動させ、すべての提案でコストを<b>円で</b>示します。', run: function (a) {
        a.text('awa-cf-side', hd('統制') + li('顧客が年に2回以上乗り換えたらアラート。', 'awm-ok') +
          li('アドバイザーの報酬は販売額ではなく、顧客資産と満足度で決める。', 'awm-ok') + li('顧客が署名する前にコストを円で表示。', 'awm-ok'));
        paint(a, CF_ALL, CF_BA.concat(CF_BB).join(' ') + ' awa-cf-ta awa-cf-tb awa-cf-gap awa-cf-dis ' + CF_STACK + ' awa-cf-side');
      }, wait: 4200 },
      { line: cf.at('c2'), say: '日本では、金融庁の<b>顧客本位の業務運営に関する原則</b>が顧客の最善の利益を求めており、多くの販売会社が利益の出ている顧客の割合などの<b>共通KPI</b>を公表しています。', run: function (a) {
        a.text('awa-cf-side', hd('成果KPI') + li('ファンドで利益が出ている顧客の割合。') + li('保有ファンドの平均コストと平均リスク。') +
          li('平均保有期間：短すぎると回転売買の兆候。'));
        paint(a, CF_ALL, CF_BA.concat(CF_BB).join(' ') + ' awa-cf-ta awa-cf-tb awa-cf-gap awa-cf-dis ' + CF_STACK + ' awa-cf-side');
      }, wait: 4400 },
      { line: cf.at('jp'), say: '日本語では、顧客本位の業務運営は<b>顧客本位の業務運営</b>、利益相反は<b>利益相反</b>、回転売買は<b>回転売買</b>です。', run: function (a) {
        a.text('awa-cf-side', hd('日本語では') + li(jp('顧客本位の業務運営', 'kokyaku honi no gyoumu unei', 'client first')) + li(jp('利益相反', 'rieki souhan', 'conflict')) +
          li(jp('回転売買', 'kaiten baibai', 'churning')) + li(jp('販売手数料', 'hanbai tesuuryou', 'sales charge')));
        paint(a, CF_ALL, CF_BA.concat(CF_BB).join(' ') + ' awa-cf-ta awa-cf-tb awa-cf-gap awa-cf-dis ' + CF_STACK + ' awa-cf-side awa-cf-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Portfolio risk ======================= */
  /* a ¥100 m portfolio: 60% equity (volatility 20%), 40% bonds (volatility 5%), correlation 0.2 */
  var PR_AMT = 100, PR_W = [60, 40], PR_V = [20, 5], PR_RHO = 0.2;
  var prVol = function (rho) {
    var w = PR_W.map(function (x) { return x / 100; });
    return Math.sqrt(w[0] * w[0] * PR_V[0] * PR_V[0] + w[1] * w[1] * PR_V[1] * PR_V[1] + 2 * w[0] * w[1] * rho * PR_V[0] * PR_V[1]);
  };
  var PR_AVG = (PR_W[0] * PR_V[0] + PR_W[1] * PR_V[1]) / 100;
  var PR_VOL = prVol(PR_RHO), PR_Z = 1.645, PR_VAR = PR_Z * PR_VOL;
  var PR_RHOS = [1, 0.2, -0.5];
  var PR_PATH = [100, 108, 115, 104, 92, 97, 110];   /* portfolio value, ¥ m, end of each quarter */
  var PR_PEAK = Math.max.apply(null, PR_PATH.slice(0, 5)), PR_LOW = Math.min.apply(null, PR_PATH), PR_DD = Math.round(100 * (PR_PEAK - PR_LOW) / PR_PEAK);
  var PR_STRESS = [-30, 2], PR_SL = (PR_W[0] * PR_STRESS[0] + PR_W[1] * PR_STRESS[1]) / 100;
  if (PR_AVG !== 14 || PR_VOL.toFixed(1) !== '12.6' || prVol(1).toFixed(1) !== '14.0' || prVol(-0.5).toFixed(1) !== '11.1' || PR_VAR.toFixed(1) !== '20.7' ||
    PR_PEAK !== 115 || PR_LOW !== 92 || PR_DD !== 20 || PR_SL !== -17.2) throw new Error('portfolio-risk: data');
  var pr = notes('portfolio-risk', [
    ['h1', '# ボラティリティ'],
    ['v', '株式は年20%・債券は年5%'],
    ['avg', '60 / 40の加重平均：14.0%'],
    ['div', f('相関0.2なら、組み合わせはわずか{0}%', PR_VOL.toFixed(1))],
    ['b1', ''],
    ['h2', '# 損失の指標'],
    ['var', f('VaR 95%、1年：1.645 × {0}% ≈ {1}%', PR_VOL.toFixed(1), PR_VAR.toFixed(1))],
    ['dd', f('最大ドローダウン：ピーク{0}から底{1}まで = −{2}%', PR_PEAK, PR_LOW, PR_DD)],
    ['st', f('ストレステスト：株式−30%、債券+2%で{0}%', PR_SL.toFixed(1))],
    ['b2', ''],
    ['h3', '# その他のリスク'],
    ['oth', '流動性、集中、為替、オペレーショナル'],
    ['b3', ''],
    ['jp', '# 標準偏差 · 相関 · 最大ドローダウン']
  ]);
  var PR_BPX = 20;   /* px per 1% volatility */
  var PR_B = ids('awa-pr-v', 4), PR_R = ids('awa-pr-r', 3), PR_C = ids('awa-pr-c', 7);
  var PR_ALL = PR_B.concat(PR_R, PR_C, ['awa-pr-var', 'awa-pr-dd', 'awa-pr-st', 'awa-pr-pk', 'awa-pr-side', 'awa-pr-moral']);
  var PR_BARS = [['株式', PR_V[0], 'purple'], ['債券', PR_V[1], 'blue'], ['平均', PR_AVG, 'gray'], ['ポートフォリオ', PR_VOL, 'green']];
  var prBars = function (a) {
    range(4).forEach(function (k) {
      a.css('awa-pr-v' + k, 'width', Math.round(PR_BARS[k][1] * PR_BPX) + 'px');
      a.text('awa-pr-v' + k, '<span>' + f('{0} {1}%', PR_BARS[k][0], PR_BARS[k][1].toFixed(1)) + '</span>');
    });
  };
  /* quarterly value columns: 2 px per ¥1 m above ¥60 m */
  var prCols = function () {
    return PR_PATH.map(function (v, k) {
      var h = (v - 60) * 2.4;
      return I('awa-pr-c' + k, 20 + k * 50, 384 - h, '<span>' + v + '</span>', { w: 40, h: h, cls: 'awm-bar awa-pr-col blue hidden' });
    }).join('');
  };
  var PR_COLS = PR_C.join(' ');
  S.push({
    level: 'adv', id: 'portfolio-risk', title: 'ポートフォリオのリスク：ボラティリティ、VaR、ドローダウン', pillar: 'リスク', file: 'risk.md',
    tag: 'リスクの測り方はいくつかあります。<b>ボラティリティ</b>、悪い年に起こり得る損失（<b>VaR</b>）、ピークからの最大の下落、そして<b>ストレステスト</b>です。',
    code: pr.code,
    html:
      PR_BARS.map(function (r, k) { return I('awa-pr-v' + k, 10, 30 + k * 40, '', { w: 60, h: 32, cls: 'awm-bar ' + r[2] + ' hidden' }); }).join('') +
      PR_RHOS.map(function (r, k) { return I('awa-pr-r' + k, 10 + k * 158, 196, '<small>' + f('相関 {0}', r) + '</small><b>' + prVol(r).toFixed(1) + '%</b><i>60 / 40の組み合わせ</i>', { w: 148, cls: 'awm-kpi ' + ['red', 'green', 'blue'][k] + ' hidden' }); }).join('') +
      I('awa-pr-var', 10, 196, '', { w: 470, cls: 'awm-tag amber hidden' }) +
      prCols() +
      I('awa-pr-pk', 20, 210, '', { w: 340, cls: 'awm-tag red hidden' }) +
      I('awa-pr-dd', 376, 290, '', { w: 104, cls: 'awm-kpi red hidden' }) +
      I('awa-pr-st', 10, 196, '', { w: 470, cls: 'awm-tag red hidden' }) +
      I('awa-pr-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awa-pr-moral', 0, 404, 800, '分散でリスクは下がる。どの指標にも見落としがあるので、複数を使う'),
    steps: [
      { line: pr.at('h1', 'v'), say: '<b>ボラティリティ</b>はリターンの振れ幅を、年率の標準偏差で表します。ここでは株式が<b>20%</b>、債券が<b>5%</b>振れます。', run: function (a) {
        prBars(a);
        a.text('awa-pr-side', hd('ボラティリティ') + li('およそ3年に2年は、リターンが平均からボラティリティ1つ分の範囲に収まります。') +
          li('ボラティリティが高いほど、良くも悪くも結果の幅が広がります。'));
        paint(a, PR_ALL, 'awa-pr-v0 awa-pr-v1 awa-pr-side');
      }, wait: 3800 },
      { line: pr.at('avg'), say: f('¥{0} mのポートフォリオが、株式60%と債券40%を持ちます。単純な加重平均ではボラティリティは<b>{1}%</b>に見えます。', PR_AMT, PR_AVG.toFixed(1)), run: function (a) {
        prBars(a);
        a.text('awa-pr-side', hd('単純な答え') + li('60% × 20 + 40% × 5 = <b>14.0%</b>') + li('これが正しいのは、両者が常に同じ動きをする場合だけです。'));
        paint(a, PR_ALL, 'awa-pr-v0 awa-pr-v1 awa-pr-v2 awa-pr-side');
      }, wait: 3800 },
      { line: pr.at('div'), say: f('しかし株と債券は同じようには動きません。<b>相関</b>が0.2なら、組み合わせの振れ幅はわずか<b>{0}%</b>です。この差が分散の効果です。', PR_VOL.toFixed(1)), run: function (a) {
        prBars(a);
        a.text('awa-pr-side', hd('相関') + li('+1：常に同じ方向。0：無関係。−1：常に逆方向。') +
          li('相関が低いほど、振れが打ち消し合います。'));
        paint(a, PR_ALL, PR_B.join(' ') + ' awa-pr-side');
        a.flash('awa-pr-v3');
      }, wait: 4200 },
      { line: pr.at('div'), say: '同じ60 / 40を3つの相関で比べます。危機の時には相関が<b>上がる</b>ことが多く、分散が最も必要な時に効きにくくなります。', run: function (a) {
        prBars(a);
        a.text('awa-pr-side', hd('相関は変わる') + li('市場がパニックになると、多くの資産が一緒に下がります。') +
          li('リスク部門は、平常時の平均だけでなく、高い相関でもポートフォリオを検証します。'));
        paint(a, PR_ALL, PR_B.join(' ') + ' ' + PR_R.join(' ') + ' awa-pr-side');
      }, wait: 4200 },
      { line: pr.at('h2', 'var'), say: f('<b>バリュー・アット・リスク</b>はボラティリティを金額に直します。95%・1年なら、20年に1年は約<b>¥{0} m</b>以上の損失が起こり得ます。', PR_VAR.toFixed(1)), run: function (a) {
        prBars(a);
        a.text('awa-pr-var', f('VaR 95%、1年：1.645 × {0}% × ¥{1} m ≈ <b>¥{2} m</b>', PR_VOL.toFixed(1), PR_AMT, PR_VAR.toFixed(1)));
        a.text('awa-pr-side', hd('VaRの読み方') + li('これは最悪のケースでは<b>なく</b>、しきい値です。それを超える損失も起こります。') +
          li('この簡易版は正規分布を仮定し、平均リターンを無視しています。'));
        paint(a, PR_ALL, PR_B.join(' ') + ' awa-pr-var awa-pr-side');
      }, wait: 4400 },
      { line: pr.at('dd'), say: f('顧客はリスクを<b>ドローダウン</b>、つまりピークからの下落として感じます。ここでは¥{0} mから¥{1} mへと<b>{2}%</b>下落し、その後回復しました。', PR_PEAK, PR_LOW, PR_DD), run: function (a) {
        prBars(a);
        a.text('awa-pr-pk', f('ピーク¥{0} m → 底¥{1} m', PR_PEAK, PR_LOW));
        a.text('awa-pr-dd', '<small>最大ドローダウン</small><b>' + f('−{0}%', PR_DD) + '</b><i>' + f('{0} ÷ {1}', PR_PEAK - PR_LOW, PR_PEAK) + '</i>');
        a.text('awa-pr-side', hd('ドローダウン') + li('説明しやすい：「最悪の時、最高値より20%下にいました」。') +
          li('多くの顧客は底値近くで売ってしまいます。助言はそれを防ぐためのものです。'));
        paint(a, PR_ALL, PR_B.join(' ') + ' ' + PR_COLS + ' awa-pr-pk awa-pr-dd awa-pr-side');
        mark(a, PR_C, ['awa-pr-c2', 'awa-pr-c4'], 'awa-pr-hot');
      }, wait: 4400 },
      { line: pr.at('st'), say: f('<b>ストレステスト</b>は「もし～なら？」を問います。株式−30%、債券+2%なら<b>{0}%</b>、損失は¥{1} mです。', PR_SL.toFixed(1), (-PR_SL).toFixed(1)), run: function (a) {
        prBars(a);
        a.text('awa-pr-st', f('ストレス：60% × −30 + 40% × +2 = <b>{0}%</b> → −¥{1} m', PR_SL.toFixed(1), (-PR_SL).toFixed(1)));
        a.text('awa-pr-side', hd('ストレステスト') + li('過去の暴落や仮想のシナリオを使います。') +
          li('VaRが隠すまれで極端な動きを捉えます。'));
        paint(a, PR_ALL, PR_B.join(' ') + ' awa-pr-st awa-pr-side');
        mark(a, PR_C, [], 'awa-pr-hot');
      }, wait: 4200 },
      { line: pr.at('h3', 'oth'), say: 'リスクは市場リスクだけではありません。<b>流動性</b>（間に合うように売れるか）、<b>集中</b>、<b>為替</b>、<b>オペレーショナル</b>リスクにも、上限と監視が必要です。', run: function (a) {
        prBars(a);
        a.text('awa-pr-side', hd('リスク部門') + li('ポートフォリオマネージャーから独立しています。') + li('上限を設定し、毎日確認し、違反をエスカレーションします。') +
          li('<b>オペレーショナルリスク</b>：誤り、不正、システム障害。たとえば基準価額に使う価格の誤り。'));
        paint(a, PR_ALL, PR_B.join(' ') + ' awa-pr-st awa-pr-side');
      }, wait: 4200 },
      { line: pr.at('jp'), say: '日本語では、ボラティリティは通常<b>標準偏差</b>で示し、相関は<b>相関</b>、ドローダウンは<b>最大ドローダウン</b>と呼びます。', run: function (a) {
        prBars(a);
        a.text('awa-pr-side', hd('日本語では') + li(jp('標準偏差', 'hyoujun hensa', 'standard deviation')) + li(jp('相関係数', 'soukan keisuu', 'correlation')) +
          li(jp('最大ドローダウン', 'saidai doroodaun', 'max drawdown')) + li(jp('分散投資', 'bunsan toushi', 'diversification')));
        paint(a, PR_ALL, PR_B.join(' ') + ' ' + PR_R.join(' ') + ' awa-pr-side awa-pr-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Robo-advice, rebalancing and AI ======================= */
  /* a ¥1,000,000 robo account, target 60 / 40, band ±5 points; equity then rises 30%, bonds flat */
  var RB_T = [600000, 400000], RB_UP = [30, 0], RB_BAND = 5;
  var RB_N = RB_T.map(function (v, i) { return v * (100 + RB_UP[i]) / 100; });
  var RB_TOT = sum(RB_N), RB_W = (100 * RB_N[0] / RB_TOT).toFixed(1), RB_TGT = RB_TOT * 60 / 100, RB_TRADE = RB_N[0] - RB_TGT;
  var RB_DRIFT = (100 * RB_N[0] / RB_TOT - 60).toFixed(1);
  if (RB_N[0] !== 780000 || RB_N[1] !== 400000 || RB_TOT !== 1180000 || RB_W !== '66.1' || RB_DRIFT !== '6.1' || +RB_DRIFT <= RB_BAND || RB_TGT !== 708000 || RB_TRADE !== 72000 ||
    RB_N[1] + RB_TRADE !== RB_TOT * 40 / 100) throw new Error('robo-ai: data');
  var rb = notes('robo-ai', [
    ['h1', '# ロボアドバイザー'],
    ['on', 'オンライン質問票 → モデルポートフォリオ → 自動で投資'],
    ['tg', '目標は株式60% / 債券40%、許容幅±5ポイント'],
    ['dr', f('株式+30%：比率が{0}%にずれる', RB_W)],
    ['rb', f('リバランス：株式を¥{0}売り、債券を¥{0}買う', num(RB_TRADE))],
    ['b1', ''],
    ['h2', '# ウェルスマネジメントのAI'],
    ['ai1', '顧客面談を要約してCRMを更新'],
    ['ai2', '次の最適な行動：誰に、なぜ連絡するか'],
    ['ai3', '書類を読む：明細書、申込書、レポート'],
    ['b2', ''],
    ['h3', '# ガードレール'],
    ['g1', '資格を持つ人が助言を承認する'],
    ['g2', '適合する商品だけ。出力はすべて記録'],
    ['g3', '顧客データは承認されたシステムの中にとどめる'],
    ['b3', ''],
    ['jp', '# ロボアドバイザー · リバランス · 生成AI']
  ]);
  var RB_PX = 4.5;   /* px per 1% of the account */
  var RB_ALL = ['awa-rb-e', 'awa-rb-b', 'awa-rb-band', 'awa-rb-w', 'awa-rb-tr', 'awa-rb-ai0', 'awa-rb-ai1', 'awa-rb-ai2', 'awa-rb-g', 'awa-rb-side', 'awa-rb-moral'];
  var rbBars = function (a, e, b) {
    var t = e + b;
    a.css('awa-rb-e', 'width', Math.round(100 * e / t * RB_PX) + 'px');
    a.css('awa-rb-b', 'width', Math.round(100 * b / t * RB_PX) + 'px');
    a.text('awa-rb-e', '<span>' + f('株式 ¥{0}', num(e)) + '</span>');
    a.text('awa-rb-b', '<span>' + f('債券 ¥{0}', num(b)) + '</span>');
    a.text('awa-rb-w', f('株式比率{0}% · 目標60% · 許容幅55–65%', (100 * e / t).toFixed(1)));
  };
  var RB_AI = [['面談メモ', '音声 → 要約 → CRM', 'blue'], ['次の最適な行動', 'アドバイザーへのアラートと提案', 'purple'], ['書類の読み取り', '申込書・明細書 → データ', 'amber']];
  var RB_AIS = 'awa-rb-ai0 awa-rb-ai1 awa-rb-ai2';
  S.push({
    level: 'adv', id: 'robo-ai', title: 'ロボアドバイザー、リバランス、AI', pillar: 'デジタルとAI', file: 'robo-ai.md',
    tag: 'ソフトウェアはすでに毎晩何千もの口座を<b>リバランス</b>しています。AIは今、会社の<b>ガードレール</b>の中で、メモ、提案、書類の面でアドバイザーを助けています。',
    code: rb.code,
    html:
      I('awa-rb-band', 10 + Math.round(55 * RB_PX), 40, '<span>55–65%</span>', { w: Math.round(10 * RB_PX), h: 58, cls: 'awa-rb-zone hidden' }) +
      I('awa-rb-e', 10, 52, '', { w: 150, h: 36, cls: 'awm-bar purple hidden' }) +
      I('awa-rb-b', 10, 100, '', { w: 100, h: 36, cls: 'awm-bar blue hidden' }) +
      I('awa-rb-w', 10, 162, '', { w: 470, cls: 'awm-tag gray hidden' }) +
      I('awa-rb-tr', 10, 206, '', { w: 470, cls: 'awm-tag green hidden' }) +
      RB_AI.map(function (r, k) { return I('awa-rb-ai' + k, 10 + k * 160, 196, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 150, h: 84, cls: 'awm-box ' + r[2] + ' hidden' }); }).join('') +
      I('awa-rb-g', 10, 196, '', { w: 470, cls: 'card green hidden' }) +
      I('awa-rb-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awa-rb-moral', 0, 404, 800, 'ルールは自動化し、助言の責任は人が持つ'),
    steps: [
      { line: rb.at('h1', 'on'), say: '<b>ロボアドバイザー</b>は助言のプロセスをオンラインで行います。質問票、リスク区分、低コストファンドのモデルポートフォリオ、そして自動の積立です。', run: function (a) {
        rbBars(a, RB_T[0], RB_T[1]);
        a.text('awa-rb-side', hd('ロボアドバイザー') + li('最低額も手数料も低く、人のアドバイザーには小さすぎる顧客にも対応します。') +
          li('今では多くの銀行が<b>ハイブリッド</b>を提供しています。日常はロボ、大きな判断は人です。'));
        paint(a, RB_ALL, 'awa-rb-e awa-rb-b awa-rb-side');
      }, wait: 3800 },
      { line: rb.at('tg'), say: f('この口座は¥{0}で、目標どおり<b>株式60%、債券40%</b>に投資され、許容幅は±{1}ポイントです。', num(sum(RB_T)), RB_BAND), run: function (a) {
        rbBars(a, RB_T[0], RB_T[1]);
        a.text('awa-rb-side', hd('目標と許容幅') + li('目標は顧客のリスク区分から決まります。') +
          li('許容幅があるので、小さな動きのたびに売買してコストや税金を払わずに済みます。'));
        paint(a, RB_ALL, 'awa-rb-e awa-rb-b awa-rb-band awa-rb-w awa-rb-side');
      }, wait: 3800 },
      { line: rb.at('dr'), say: f('株式が30%上がりました。口座は¥{0}になり、株式は<b>{1}%</b>と許容幅の外です。顧客は自分で選んだより多くのリスクを抱えています。', num(RB_TOT), RB_W), run: function (a) {
        rbBars(a, RB_N[0], RB_N[1]);
        a.text('awa-rb-side', hd('ドリフト') + li(f('株式 ¥{0} → ¥{1}', num(RB_T[0]), num(RB_N[0]))) +
          li(f('比率{0}%：ずれ+{1}ポイント > {2}', RB_W, RB_DRIFT, RB_BAND)));
        tone(a, 'awa-rb-w', 'red');
        paint(a, RB_ALL, 'awa-rb-e awa-rb-b awa-rb-band awa-rb-w awa-rb-side');
        a.flash('awa-rb-w');
      }, wait: 4200 },
      { line: rb.at('rb'), say: f('エンジンが<b>リバランス</b>します。株式を¥{0}売り、債券を¥{0}買って、ちょうど60 / 40に戻します。', num(RB_TRADE)), run: function (a) {
        rbBars(a, RB_TGT, RB_N[1] + RB_TRADE);
        a.text('awa-rb-tr', f('注文：株式を売り ¥{0} · 債券を買い ¥{0}', num(RB_TRADE)));
        a.text('awa-rb-side', hd('リバランス') + li('感情ではなくルールで決めるので、上がったものを売り、下がったものを買います。') +
          li('賢いエンジンは、まず新しい入金を使い、売る前に税金も考えます。'));
        tone(a, 'awa-rb-w', 'green');
        paint(a, RB_ALL, 'awa-rb-e awa-rb-b awa-rb-band awa-rb-w awa-rb-tr awa-rb-side');
      }, wait: 4200 },
      { line: rb.at('h2', 'ai1'), say: 'AIは人のアドバイザーも助けます。最初の使い道は、録音した面談を<b>要約</b>してCRMを更新し、事務作業を減らすことです。', run: function (a) {
        a.text('awa-rb-side', hd('面談メモ') + li('音声をテキストにし、モデルが要約とやることリストを下書きします。') +
          li('保存前にアドバイザーが確認して直します。この記録はコンプライアンス上の書類です。'));
        tone(a, 'awa-rb-w', 'green');
        paint(a, RB_ALL, 'awa-rb-e awa-rb-b awa-rb-w awa-rb-ai0 awa-rb-side');
        mark(a, ['awa-rb-ai0', 'awa-rb-ai1', 'awa-rb-ai2'], ['awa-rb-ai0'], 'awm-on');
      }, wait: 4200 },
      { line: rb.at('ai2', 'ai3'), say: '<b>次の最適な行動</b>は、連絡すべき顧客（多額の入金、ずれたポートフォリオ、誕生日）を知らせ、AIは<b>書類</b>を読み取ってデータにします。', run: function (a) {
        a.text('awa-rb-side', hd('その他の使い道') + li('アラート：「顧客に¥5 mの待機資金」「プロファイルの見直し時期」。') +
          li('書類の読み取り：口座開設書類、他行の明細書、ファンドのレポート。') + li('顧客への手紙やレポートの下書きを作り、人が確認する。'));
        tone(a, 'awa-rb-w', 'green');
        paint(a, RB_ALL, 'awa-rb-e awa-rb-b awa-rb-w ' + RB_AIS + ' awa-rb-side');
        mark(a, ['awa-rb-ai0', 'awa-rb-ai1', 'awa-rb-ai2'], ['awa-rb-ai1', 'awa-rb-ai2'], 'awm-on');
      }, wait: 4200 },
      { line: rb.at('h3', 'g1', 'g2', 'g3'), say: 'AIの利用はすべて<b>ガードレール</b>の中で行います。助言の責任は資格を持つ人が持ち、出力は記録され、顧客データは承認されたシステムの外に出ません。', run: function (a) {
        a.text('awa-rb-g', hd('ガードレール') + li('助言や顧客へのメッセージはすべて人が承認', 'awm-ok') + li('この顧客に適合する商品だけ', 'awm-ok') +
          li('監査用にプロンプトと出力を記録', 'awm-ok'));
        a.text('awa-rb-side', hd('理由') + li('モデルは自信ありげに間違えることがあります。') + li('助言の責任を負うのはモデルではなく会社です。'));
        tone(a, 'awa-rb-w', 'green');
        paint(a, RB_ALL, 'awa-rb-e awa-rb-b awa-rb-w awa-rb-g awa-rb-side');
        mark(a, ['awa-rb-ai0', 'awa-rb-ai1', 'awa-rb-ai2'], [], 'awm-on');
      }, wait: 4400 },
      { line: rb.at('g2'), say: '本番前のテスト：過去の事例でAIを動かし、不適合な商品を決して提案しないか確認します。その後も出力の<b>監視</b>を続けます。', run: function (a) {
        a.text('awa-rb-g', hd('ガードレール') + li('助言や顧客へのメッセージはすべて人が承認', 'awm-ok') + li('この顧客に適合する商品だけ', 'awm-ok') +
          li('監査用にプロンプトと出力を記録', 'awm-ok') + li('リリースごとに過去事例のテストセットで確認', 'awm-ok'));
        a.text('awa-rb-side', hd('モデルリスク') + li('AIシステムも他のモデルと同じく扱います：責任者、テスト、承認、監視。') +
          li('誤り、苦情、人による修正を毎月測定します。'));
        tone(a, 'awa-rb-w', 'green');
        paint(a, RB_ALL, 'awa-rb-e awa-rb-b awa-rb-w awa-rb-g awa-rb-side');
      }, wait: 4200 },
      { line: rb.at('jp'), say: '日本語では、robo-adviserは<b>ロボアドバイザー</b>、rebalancingは<b>リバランス</b>、generative AIは<b>生成AI</b>です。', run: function (a) {
        a.text('awa-rb-side', hd('日本語では') + li(jp('ロボアドバイザー', 'robo adobaizaa', 'robo-adviser')) + li(jp('リバランス', 'ribaransu', 'rebalancing')) +
          li(jp('生成AI', 'seisei AI', 'generative AI')) + li(jp('目標配分', 'mokuhyou haibun', 'target mix')));
        tone(a, 'awa-rb-w', 'green');
        paint(a, RB_ALL, 'awa-rb-e awa-rb-b awa-rb-w awa-rb-g awa-rb-side awa-rb-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'conduct-fees': {
      facts: [['適合性', '助言は顧客の知識、経験、財産、目的に合っていなければならない'], ['回転売買', '主に売り手の手数料のための過度な売買や乗り換え'],
        ['利益相反', '会社の利益と顧客の利益が別の方向を向く状態'], ['ノーロード', '販売手数料なしで販売されるもの'],
        ['共通KPI', '日本の販売会社が公表する成果指標。利益が出ている顧客の割合など'], ['特定投資家', '日本のプロ投資家の区分。規制が一部緩やか']],
      pitfalls: ['手数料を%だけで示す：顧客は円のほうがずっと理解しやすい。', 'アドバイザーを主に販売額で評価し、回転売買に驚く。',
        '署名済みの書類を適合性の証拠とみなす：理由が顧客にとって筋が通っている必要がある。'],
      uses: ['アドバイザーの報酬制度の設計。', '頻繁な乗り換えを検知する監視アラートの構築。', '提案書のコスト欄の作成。'],
      interview: [{ q: '顧客が今年3回ファンドを乗り換えました。問題ですか？', a: '自動的に問題とは言えませんが、点検が必要です。各乗り換えに顧客側の理由があったか、コストを円で開示したか、アドバイザーの報酬が動機でなかったかを確認します。販売手数料のかかる乗り換えの繰り返しは、典型的な回転売買のパターンです。' },
        { q: 'ファンドごとに販売会社への支払いが違う場合、利益相反をどう管理しますか？', a: '顧客にとっての価値で商品ラインアップを選び、商品収益ではなく成果でアドバイザーを評価し、支払いを開示し、どのファンドがどの顧客に売られているかを監視します。' }]
    },
    'portfolio-risk': {
      facts: [['ボラティリティ', 'リターンの標準偏差。通常は年率'], ['相関', '2つの資産がどれだけ一緒に動くか。−1から+1'],
        ['VaR', '一定期間に、一定の信頼度で超えない損失額'], ['ドローダウン', 'ピークからその後の安値までの下落'],
        ['ストレステスト', '選んだ極端なシナリオでのポートフォリオの結果'], ['流動性リスク', '大きく値下げせずには間に合うように売れないこと']],
      pitfalls: ['VaRを最悪のケースと読む：それを超える損失も起こる。', '平常時の相関を使う：危機の時は相関が上がる。',
        '市場リスクだけを測り、集中や流動性を見落とす。'],
      uses: ['各モデルポートフォリオのリスク上限の設定。', '悪い年がどれほど悪くなり得るかを顧客に説明する。', '投資委員会への日次リスク報告。'],
      interview: [{ q: '60 / 40ポートフォリオのボラティリティが、各資産の加重平均より低いのはなぜですか？', a: '2つの資産の相関が完全ではないため、振れの一部が打ち消し合うからです。相関が+1のときだけ、ポートフォリオのボラティリティは加重平均と等しくなります。' },
        { q: 'VaRの限界は何ですか？', a: 'しきい値を超えた損失がどれほど大きいかは分かりません。正規分布や過去の相関といった前提に依存し、危機の直前に落ち着いて見えることもあります。ストレステストやドローダウンと併用します。' }]
    },
    'robo-ai': {
      facts: [['ロボアドバイザー', 'プロファイリング、投資、リバランスを自動で行うオンラインサービス'], ['リバランス', 'ずれた後に目標の配分へ戻す売買'],
        ['許容幅', 'リバランスまでに比率がどこまでずれてよいか'], ['次の最適な行動', '顧客にとって最も役立つ次の一手をシステムが提案すること'],
        ['ハイブリッド型助言', 'デジタルツールと人のアドバイザーの組み合わせ'], ['モデルリスク', '誤ったモデルや誤用による損失のリスク。AIも含む']],
      pitfalls: ['わずかな動きのたびにリバランスする：コストと税金で効果が消える。', 'AIの下書きを確認せずに顧客へ送る。',
        '承認なしに顧客データを外部のAIサービスに送る。'],
      uses: ['ウェルスプラットフォーム向けリバランスエンジンの設計。', 'アドバイザーへの面談要約ツールの展開。', '金融機関のAI利用方針の作成。'],
      interview: [{ q: 'カレンダー型リバランスと許容幅型リバランスはどう違いますか？', a: 'カレンダー型は決まった日に目標へ戻し、許容幅型は比率が許容幅を外れたときだけ売買します。許容幅型は平穏な相場では売買が少なく、大きな動きには早く反応します。' },
        { q: 'ウェルスマネジメント会社で生成AIを始めるなら、どこからですか？', a: '面談の要約や書類の読み取りなど、アドバイザーの時間を節約するリスクの低い社内業務からです。すべての出力を人が確認し、記録を残し、承認されたデータ管理と過去事例でのテストを行います。' }]
    }
  });
})();
