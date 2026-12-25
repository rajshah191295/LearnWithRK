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
    ['h1', '# Four conduct duties'],
    ['su', 'Suitability: advice must fit the client'],
    ['di', 'Disclosure: show every cost, in yen as well as %'],
    ['co', 'Conflicts of interest: find them, manage them, tell the client'],
    ['be', 'Best execution and fair treatment'],
    ['b1', ''],
    ['h2', '# Case: Mr Ishida, ¥10 m, three years'],
    ['pa', 'Path A: switch to a new active fund every year (3.3% charge + 1.65%)'],
    ['pb', 'Path B: one no-load index fund (0.10%)'],
    ['df', f('Cost gap: ¥{0} over {1} years', num(CF_TA - CF_TB), CF_YEARS)],
    ['b2', ''],
    ['h3', '# Controls'],
    ['c1', 'Review frequent switching; pay advisers for outcomes, not sales'],
    ['c2', 'Publish KPIs: share of clients in profit, costs, holding periods'],
    ['b3', ''],
    ['jp', '# 顧客本位の業務運営 · 利益相反 · 回転売買']
  ]);
  var CF_PX = 1485000 / 300;   /* yen per pixel: the tallest stack is 300 px */
  var CF_BA = ids('awa-cf-a', 3), CF_BB = ids('awa-cf-b', 3), CF_D = ids('awa-cf-d', 4);
  var CF_ALL = CF_BA.concat(CF_BB, CF_D, ['awa-cf-la', 'awa-cf-lb', 'awa-cf-ta', 'awa-cf-tb', 'awa-cf-gap', 'awa-cf-dis', 'awa-cf-side', 'awa-cf-moral']);
  var CF_DUTY = [['Suitability', 'fits the client', 'blue'], ['Disclosure', 'all costs, in yen', 'green'], ['Conflicts', 'find · manage · tell', 'amber'], ['Fair treatment', 'best execution', 'purple']];
  var CF_BASE = 372;
  /* stacked yearly cost blocks: path A in column x 60, path B in column x 220 */
  var cfBlocks = function () {
    return range(CF_YEARS).map(function (k) {
      var hA = Math.round(CF_YA / CF_PX), hB = Math.max(4, Math.round(CF_YB / CF_PX));
      return I('awa-cf-a' + k, 60, CF_BASE - hA * (k + 1), f('Year {0}', k + 1), { w: 110, h: hA - 2, cls: 'awm-bar red awa-cf-blk hidden' }) +
        I('awa-cf-b' + k, 220, CF_BASE - hB * (k + 1), '', { w: 110, h: hB, cls: 'awm-bar green hidden' });
    }).join('');
  };
  var CF_STACK = 'awa-cf-la awa-cf-lb';
  S.push({
    level: 'adv', id: 'conduct-fees', title: 'Conduct Rules: Suitability, Fees and Conflicts', pillar: 'Regulation', file: 'conduct.md',
    tag: 'Regulators judge wealth firms on <b>conduct</b>: suitable advice, clear costs and managed <b>conflicts of interest</b>. Fee arithmetic shows why.',
    code: cf.code,
    html: cfBlocks() +
      CF_DUTY.map(function (r, k) { return I('awa-cf-d' + k, 10 + k * 120, 40, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 108, h: 80, cls: 'awm-box ' + r[2] + ' hidden' }); }).join('') +
      I('awa-cf-la', 40, 380, 'A: switch yearly', { w: 150, cls: 'awm-cap awm-c hidden' }) +
      I('awa-cf-lb', 200, 380, 'B: buy and hold', { w: 150, cls: 'awm-cap awm-c hidden' }) +
      I('awa-cf-ta', 20, 30, '', { w: 190, cls: 'awm-tag red hidden' }) +
      I('awa-cf-tb', 190, 300, '', { w: 170, cls: 'awm-tag green hidden' }) +
      I('awa-cf-gap', 356, 150, '', { w: 130, cls: 'awm-kpi amber hidden' }) +
      I('awa-cf-dis', 356, 270, '', { w: 130, cls: 'awm-kpi red hidden' }) +
      I('awa-cf-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awa-cf-moral', 0, 404, 800, 'If advice earns the firm more than it earns the client, it is a conflict to manage and disclose'),
    steps: [
      { line: cf.at('h1', 'su', 'di', 'co', 'be'), say: 'Conduct rules come down to four duties: give <b>suitable</b> advice, <b>disclose</b> every cost, manage <b>conflicts of interest</b> and treat clients fairly.', run: function (a) {
        a.text('awa-cf-side', hd('Why conduct matters') + li('Clients cannot easily judge advice: they rely on the adviser\'s honesty.') +
          li('Breaches lead to fines, orders to repay clients and lost licences.'));
        paint(a, CF_ALL, CF_D.join(' ') + ' awa-cf-side');
      }, wait: 4000 },
      { line: cf.at('h2', 'pa'), say: f('Mr Ishida has ¥{0}. In path A his adviser moves him into a <b>new active fund every year</b>, each time with a 3.3% sales charge, plus a 1.65% yearly fee.', num(CF_AMT)), run: function (a) {
        a.text('awa-cf-ta', f('¥{0} a year', num(CF_YA)));
        a.text('awa-cf-side', hd('Path A, per year') + li(f('Sales charge 3.3% = ¥{0}', num(CF_AMT * CF_A.sales / 10000))) +
          li(f('Ongoing fee 1.65% = ¥{0}', num(CF_AMT * CF_A.ongoing / 10000))) + li(f('Total <b>¥{0}</b>', num(CF_YA))));
        a.css('awa-cf-ta', 'top', (CF_BASE - Math.round(CF_YA / CF_PX) - 36) + 'px');
        paint(a, CF_ALL, 'awa-cf-a0 awa-cf-ta ' + CF_STACK + ' awa-cf-side');
      }, wait: 4200 },
      { line: cf.at('pa'), say: f('After {0} years path A has cost <b>¥{1}</b>, before any market gain or loss.', CF_YEARS, num(CF_TA)), run: function (a) {
        a.text('awa-cf-ta', f('¥{0} in {1} years', num(CF_TA), CF_YEARS));
        a.text('awa-cf-side', hd('Switching') + li('Each switch restarts the sales charge.') +
          li('Frequent buying and selling for the seller\'s benefit is called <b>churning</b>.'));
        a.css('awa-cf-ta', 'top', '24px');
        paint(a, CF_ALL, CF_BA.join(' ') + ' awa-cf-ta ' + CF_STACK + ' awa-cf-side');
        a.flash(CF_BA.join(' '));
      }, wait: 4000 },
      { line: cf.at('pb'), say: f('Path B: one <b>no-load index fund</b> at 0.10% a year. Three years cost <b>¥{0}</b>.', num(CF_TB)), run: function (a) {
        a.text('awa-cf-ta', f('¥{0} in {1} years', num(CF_TA), CF_YEARS));
        a.text('awa-cf-tb', f('¥{0} in {1} years', num(CF_TB), CF_YEARS));
        a.text('awa-cf-side', hd('Path B') + li(f('0.10% × ¥{0} = ¥{1} a year', num(CF_AMT), num(CF_YB))) + li('No sales charge, no switching.'));
        a.css('awa-cf-ta', 'top', '24px');
        paint(a, CF_ALL, CF_BA.concat(CF_BB).join(' ') + ' awa-cf-ta awa-cf-tb ' + CF_STACK + ' awa-cf-side');
      }, wait: 4000 },
      { line: cf.at('df'), say: f('The gap is <b>¥{0}</b>. Path A must beat path B by about 5% a year just to break even.', num(CF_TA - CF_TB)), run: function (a) {
        a.text('awa-cf-gap', '<small>Cost gap</small><b>' + f('¥{0}', num(CF_TA - CF_TB)) + '</b><i>' + f('{0} − {1}', num(CF_TA), num(CF_TB)) + '</i>');
        a.text('awa-cf-side', hd('Not always wrong') + li('An active fund can be suitable: a goal, a view, a client who wants it.') +
          li('The question is whether the switching served the <b>client</b>, and whether it was explained.'));
        paint(a, CF_ALL, CF_BA.concat(CF_BB).join(' ') + ' awa-cf-ta awa-cf-tb awa-cf-gap ' + CF_STACK + ' awa-cf-side');
        a.flash('awa-cf-gap');
      }, wait: 4200 },
      { line: cf.at('co'), say: f('Who gained? The distributor kept <b>¥{0}</b> in sales charges from path A. That is a <b>conflict of interest</b>: more switching, more revenue.', num(CF_DIS)), run: function (a) {
        a.text('awa-cf-dis', '<small>Sales charges kept</small><b>' + f('¥{0}', num(CF_DIS)) + '</b><i>3 × 3.3%</i>');
        a.text('awa-cf-side', hd('Conflict of interest') + li('Adviser pay tied to sales pushes toward switching.') +
          li('Funds that pay distributors more can be pushed over better ones.'));
        paint(a, CF_ALL, CF_BA.concat(CF_BB).join(' ') + ' awa-cf-ta awa-cf-tb awa-cf-gap awa-cf-dis ' + CF_STACK + ' awa-cf-side');
        a.flash('awa-cf-dis');
      }, wait: 4200 },
      { line: cf.at('h3', 'c1'), say: 'Firms <b>control</b> it: compliance reviews frequent switches, adviser pay rewards client outcomes, and every proposal shows the cost <b>in yen</b>.', run: function (a) {
        a.text('awa-cf-side', hd('Controls') + li('Alert when a client switches more than once a year.', 'awm-ok') +
          li('Pay advisers on client assets and satisfaction, not sales.', 'awm-ok') + li('Cost shown in yen before the client signs.', 'awm-ok'));
        paint(a, CF_ALL, CF_BA.concat(CF_BB).join(' ') + ' awa-cf-ta awa-cf-tb awa-cf-gap awa-cf-dis ' + CF_STACK + ' awa-cf-side');
      }, wait: 4200 },
      { line: cf.at('c2'), say: 'In Japan, the FSA\'s <b>Principles for Customer-Oriented Business Conduct</b> ask firms to act in the client\'s best interest, and many distributors publish <b>common KPIs</b>, such as the share of clients in profit.', run: function (a) {
        a.text('awa-cf-side', hd('Outcome KPIs') + li('Share of clients with a gain on their funds.') + li('Average cost and average risk of funds held.') +
          li('Average holding period: short periods can signal churning.'));
        paint(a, CF_ALL, CF_BA.concat(CF_BB).join(' ') + ' awa-cf-ta awa-cf-tb awa-cf-gap awa-cf-dis ' + CF_STACK + ' awa-cf-side');
      }, wait: 4400 },
      { line: cf.at('jp'), say: 'In Japanese: customer-oriented conduct is <b>顧客本位の業務運営</b>, conflict of interest is <b>利益相反</b> and churning is <b>回転売買</b>.', run: function (a) {
        a.text('awa-cf-side', hd('In Japanese') + li(jp('顧客本位の業務運営', 'kokyaku honi no gyoumu unei', 'client first')) + li(jp('利益相反', 'rieki souhan', 'conflict')) +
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
    ['h1', '# Volatility'],
    ['v', 'Equity 20% a year · bonds 5% a year'],
    ['avg', 'Weighted average 60 / 40: 14.0%'],
    ['div', f('With correlation 0.2 the mix is only {0}%', PR_VOL.toFixed(1))],
    ['b1', ''],
    ['h2', '# Loss measures'],
    ['var', f('VaR 95%, one year: 1.645 × {0}% ≈ {1}%', PR_VOL.toFixed(1), PR_VAR.toFixed(1))],
    ['dd', f('Maximum drawdown: peak {0} to trough {1} = −{2}%', PR_PEAK, PR_LOW, PR_DD)],
    ['st', f('Stress test: equity −30%, bonds +2% gives {0}%', PR_SL.toFixed(1))],
    ['b2', ''],
    ['h3', '# Other risks'],
    ['oth', 'Liquidity, concentration, currency, operational'],
    ['b3', ''],
    ['jp', '# 標準偏差 · 相関 · 最大ドローダウン']
  ]);
  var PR_BPX = 20;   /* px per 1% volatility */
  var PR_B = ids('awa-pr-v', 4), PR_R = ids('awa-pr-r', 3), PR_C = ids('awa-pr-c', 7);
  var PR_ALL = PR_B.concat(PR_R, PR_C, ['awa-pr-var', 'awa-pr-dd', 'awa-pr-st', 'awa-pr-pk', 'awa-pr-side', 'awa-pr-moral']);
  var PR_BARS = [['Equity', PR_V[0], 'purple'], ['Bonds', PR_V[1], 'blue'], ['Average', PR_AVG, 'gray'], ['Portfolio', PR_VOL, 'green']];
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
    level: 'adv', id: 'portfolio-risk', title: 'Portfolio Risk: Volatility, VaR and Drawdown', pillar: 'Risk', file: 'risk.md',
    tag: 'Risk is measured in several ways: <b>volatility</b>, the loss you might see in a bad year (<b>VaR</b>), the worst fall from a peak, and <b>stress tests</b>.',
    code: pr.code,
    html:
      PR_BARS.map(function (r, k) { return I('awa-pr-v' + k, 10, 30 + k * 40, '', { w: 60, h: 32, cls: 'awm-bar ' + r[2] + ' hidden' }); }).join('') +
      PR_RHOS.map(function (r, k) { return I('awa-pr-r' + k, 10 + k * 158, 196, '<small>' + f('correlation {0}', r) + '</small><b>' + prVol(r).toFixed(1) + '%</b><i>60 / 40 mix</i>', { w: 148, cls: 'awm-kpi ' + ['red', 'green', 'blue'][k] + ' hidden' }); }).join('') +
      I('awa-pr-var', 10, 196, '', { w: 470, cls: 'awm-tag amber hidden' }) +
      prCols() +
      I('awa-pr-pk', 20, 210, '', { w: 340, cls: 'awm-tag red hidden' }) +
      I('awa-pr-dd', 376, 290, '', { w: 104, cls: 'awm-kpi red hidden' }) +
      I('awa-pr-st', 10, 196, '', { w: 470, cls: 'awm-tag red hidden' }) +
      I('awa-pr-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awa-pr-moral', 0, 404, 800, 'Diversification lowers risk; use several measures, because each one misses something'),
    steps: [
      { line: pr.at('h1', 'v'), say: '<b>Volatility</b> measures how much returns swing, as a standard deviation per year. Equity here swings <b>20%</b>, bonds <b>5%</b>.', run: function (a) {
        prBars(a);
        a.text('awa-pr-side', hd('Volatility') + li('About two years in three, the return lands within one volatility of its average.') +
          li('Higher volatility: wider range of outcomes, both good and bad.'));
        paint(a, PR_ALL, 'awa-pr-v0 awa-pr-v1 awa-pr-side');
      }, wait: 3800 },
      { line: pr.at('avg'), say: f('A ¥{0} m portfolio holds 60% equity and 40% bonds. A simple weighted average suggests <b>{1}%</b> volatility.', PR_AMT, PR_AVG.toFixed(1)), run: function (a) {
        prBars(a);
        a.text('awa-pr-side', hd('The naive answer') + li('60% × 20 + 40% × 5 = <b>14.0%</b>') + li('This would only be right if both always moved together.'));
        paint(a, PR_ALL, 'awa-pr-v0 awa-pr-v1 awa-pr-v2 awa-pr-side');
      }, wait: 3800 },
      { line: pr.at('div'), say: f('But shares and bonds do not move in step. With a <b>correlation</b> of 0.2 the mix swings only <b>{0}%</b>: that gap is the gain from diversification.', PR_VOL.toFixed(1)), run: function (a) {
        prBars(a);
        a.text('awa-pr-side', hd('Correlation') + li('+1: always move together. 0: unrelated. −1: always opposite.') +
          li('Lower correlation, more of the swings cancel out.'));
        paint(a, PR_ALL, PR_B.join(' ') + ' awa-pr-side');
        a.flash('awa-pr-v3');
      }, wait: 4200 },
      { line: pr.at('div'), say: 'The same 60 / 40 mix at three correlations. In a crisis correlations often <b>rise</b>, so diversification gives less help exactly when it is needed.', run: function (a) {
        prBars(a);
        a.text('awa-pr-side', hd('Correlations change') + li('In a market panic many assets fall together.') +
          li('Risk teams test portfolios with higher correlations, not only the calm average.'));
        paint(a, PR_ALL, PR_B.join(' ') + ' ' + PR_R.join(' ') + ' awa-pr-side');
      }, wait: 4200 },
      { line: pr.at('h2', 'var'), say: f('<b>Value at Risk</b> turns volatility into money: at 95% over one year, about <b>¥{0} m</b> could be lost in one year out of twenty, or more.', PR_VAR.toFixed(1)), run: function (a) {
        prBars(a);
        a.text('awa-pr-var', f('VaR 95%, 1 year: 1.645 × {0}% × ¥{1} m ≈ <b>¥{2} m</b>', PR_VOL.toFixed(1), PR_AMT, PR_VAR.toFixed(1)));
        a.text('awa-pr-side', hd('Reading VaR') + li('It is a threshold, <b>not</b> the worst case: losses beyond it happen.') +
          li('This simple version assumes a normal distribution and ignores the average return.'));
        paint(a, PR_ALL, PR_B.join(' ') + ' awa-pr-var awa-pr-side');
      }, wait: 4400 },
      { line: pr.at('dd'), say: f('Clients feel risk as a <b>drawdown</b>: the fall from a peak. Here the value went from ¥{0} m to ¥{1} m, a <b>{2}%</b> drawdown, before recovering.', PR_PEAK, PR_LOW, PR_DD), run: function (a) {
        prBars(a);
        a.text('awa-pr-pk', f('Peak ¥{0} m → trough ¥{1} m', PR_PEAK, PR_LOW));
        a.text('awa-pr-dd', '<small>Max drawdown</small><b>' + f('−{0}%', PR_DD) + '</b><i>' + f('{0} ÷ {1}', PR_PEAK - PR_LOW, PR_PEAK) + '</i>');
        a.text('awa-pr-side', hd('Drawdown') + li('Easy to explain: "at worst you were 20% below your high point."') +
          li('Many clients sell near the bottom. Advice aims to prevent that.'));
        paint(a, PR_ALL, PR_B.join(' ') + ' ' + PR_COLS + ' awa-pr-pk awa-pr-dd awa-pr-side');
        mark(a, PR_C, ['awa-pr-c2', 'awa-pr-c4'], 'awa-pr-hot');
      }, wait: 4400 },
      { line: pr.at('st'), say: f('A <b>stress test</b> asks "what if?": equity −30% and bonds +2% gives <b>{0}%</b>, a loss of ¥{1} m.', PR_SL.toFixed(1), (-PR_SL).toFixed(1)), run: function (a) {
        prBars(a);
        a.text('awa-pr-st', f('Stress: 60% × −30 + 40% × +2 = <b>{0}%</b> → −¥{1} m', PR_SL.toFixed(1), (-PR_SL).toFixed(1)));
        a.text('awa-pr-side', hd('Stress tests') + li('Use history (a past crash) or a made-up scenario.') +
          li('They catch what VaR hides: rare, extreme moves.'));
        paint(a, PR_ALL, PR_B.join(' ') + ' awa-pr-st awa-pr-side');
        mark(a, PR_C, [], 'awa-pr-hot');
      }, wait: 4200 },
      { line: pr.at('h3', 'oth'), say: 'Market risk is not the only one. <b>Liquidity</b> (can we sell in time?), <b>concentration</b>, <b>currency</b> and <b>operational</b> risk all need limits and monitoring.', run: function (a) {
        prBars(a);
        a.text('awa-pr-side', hd('Risk team') + li('Independent of the portfolio managers.') + li('Sets limits, checks them daily, escalates breaches.') +
          li('<b>Operational risk</b>: errors, fraud and system failures, such as a wrong price in the NAV.'));
        paint(a, PR_ALL, PR_B.join(' ') + ' awa-pr-st awa-pr-side');
      }, wait: 4200 },
      { line: pr.at('jp'), say: 'In Japanese: volatility is usually shown as <b>標準偏差</b> (standard deviation), correlation is <b>相関</b> and drawdown is <b>最大ドローダウン</b>.', run: function (a) {
        prBars(a);
        a.text('awa-pr-side', hd('In Japanese') + li(jp('標準偏差', 'hyoujun hensa', 'standard deviation')) + li(jp('相関係数', 'soukan keisuu', 'correlation')) +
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
    ['h1', '# Robo-advice'],
    ['on', 'Online questionnaire → model portfolio → automatic investing'],
    ['tg', 'Target 60% equity / 40% bonds, band ±5 points'],
    ['dr', f('Equity +30%: weight drifts to {0}%', RB_W)],
    ['rb', f('Rebalance: sell ¥{0} equity, buy ¥{0} bonds', num(RB_TRADE))],
    ['b1', ''],
    ['h2', '# AI in wealth management'],
    ['ai1', 'Summarise client meetings and update the CRM'],
    ['ai2', 'Next best action: who to call, and why'],
    ['ai3', 'Read documents: statements, forms, reports'],
    ['b2', ''],
    ['h3', '# Guardrails'],
    ['g1', 'A licensed human approves advice'],
    ['g2', 'Only suitable products; every output logged'],
    ['g3', 'Client data stays inside approved systems'],
    ['b3', ''],
    ['jp', '# ロボアドバイザー · リバランス · 生成AI']
  ]);
  var RB_PX = 4.5;   /* px per 1% of the account */
  var RB_ALL = ['awa-rb-e', 'awa-rb-b', 'awa-rb-band', 'awa-rb-w', 'awa-rb-tr', 'awa-rb-ai0', 'awa-rb-ai1', 'awa-rb-ai2', 'awa-rb-g', 'awa-rb-side', 'awa-rb-moral'];
  var rbBars = function (a, e, b) {
    var t = e + b;
    a.css('awa-rb-e', 'width', Math.round(100 * e / t * RB_PX) + 'px');
    a.css('awa-rb-b', 'width', Math.round(100 * b / t * RB_PX) + 'px');
    a.text('awa-rb-e', '<span>' + f('Equity ¥{0}', num(e)) + '</span>');
    a.text('awa-rb-b', '<span>' + f('Bonds ¥{0}', num(b)) + '</span>');
    a.text('awa-rb-w', f('Equity weight {0}% · target 60% · band 55–65%', (100 * e / t).toFixed(1)));
  };
  var RB_AI = [['Meeting notes', 'speech → summary → CRM', 'blue'], ['Next best action', 'alerts and ideas for advisers', 'purple'], ['Document reading', 'forms and statements → data', 'amber']];
  var RB_AIS = 'awa-rb-ai0 awa-rb-ai1 awa-rb-ai2';
  S.push({
    level: 'adv', id: 'robo-ai', title: 'Robo-Advice, Rebalancing and AI', pillar: 'Digital & AI', file: 'robo-ai.md',
    tag: 'Software already <b>rebalances</b> thousands of accounts every night. AI now helps advisers with notes, ideas and documents, inside firm <b>guardrails</b>.',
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
      moral('awa-rb-moral', 0, 404, 800, 'Automate the rules, keep a human responsible for the advice'),
    steps: [
      { line: rb.at('h1', 'on'), say: 'A <b>robo-adviser</b> runs the advice process online: a questionnaire, a risk band, a model portfolio of low-cost funds, then automatic investing.', run: function (a) {
        rbBars(a, RB_T[0], RB_T[1]);
        a.text('awa-rb-side', hd('Robo-advice') + li('Low minimums and low fees: it serves clients too small for a human adviser.') +
          li('Many banks now offer a <b>hybrid</b>: robo for the routine, humans for big decisions.'));
        paint(a, RB_ALL, 'awa-rb-e awa-rb-b awa-rb-side');
      }, wait: 3800 },
      { line: rb.at('tg'), say: f('This account has ¥{0}, invested at its target: <b>60% equity, 40% bonds</b>, with a tolerance band of ±{1} points.', num(sum(RB_T)), RB_BAND), run: function (a) {
        rbBars(a, RB_T[0], RB_T[1]);
        a.text('awa-rb-side', hd('Target and band') + li('The target comes from the client\'s risk band.') +
          li('The band avoids trading on every small move, which would cost money and tax.'));
        paint(a, RB_ALL, 'awa-rb-e awa-rb-b awa-rb-band awa-rb-w awa-rb-side');
      }, wait: 3800 },
      { line: rb.at('dr'), say: f('Equity rises 30%. The account is now ¥{0} and equity is <b>{1}%</b>, outside the band: the client now holds more risk than they chose.', num(RB_TOT), RB_W), run: function (a) {
        rbBars(a, RB_N[0], RB_N[1]);
        a.text('awa-rb-side', hd('Drift') + li(f('Equity ¥{0} → ¥{1}', num(RB_T[0]), num(RB_N[0]))) +
          li(f('Weight {0}%: drift +{1} points > {2}', RB_W, RB_DRIFT, RB_BAND)));
        tone(a, 'awa-rb-w', 'red');
        paint(a, RB_ALL, 'awa-rb-e awa-rb-b awa-rb-band awa-rb-w awa-rb-side');
        a.flash('awa-rb-w');
      }, wait: 4200 },
      { line: rb.at('rb'), say: f('The engine <b>rebalances</b>: sell ¥{0} of equity, buy ¥{0} of bonds. Back to exactly 60 / 40.', num(RB_TRADE)), run: function (a) {
        rbBars(a, RB_TGT, RB_N[1] + RB_TRADE);
        a.text('awa-rb-tr', f('Orders: SELL equity ¥{0} · BUY bonds ¥{0}', num(RB_TRADE)));
        a.text('awa-rb-side', hd('Rebalancing') + li('Rules decide, not emotions: it sells what rose and buys what fell.') +
          li('Smart engines use new deposits first, and think about tax before selling.'));
        tone(a, 'awa-rb-w', 'green');
        paint(a, RB_ALL, 'awa-rb-e awa-rb-b awa-rb-band awa-rb-w awa-rb-tr awa-rb-side');
      }, wait: 4200 },
      { line: rb.at('h2', 'ai1'), say: 'AI helps human advisers too. A first use case: turn a recorded meeting into a <b>summary</b> and update the CRM, saving the adviser paperwork.', run: function (a) {
        a.text('awa-rb-side', hd('Meeting notes') + li('Speech to text, then a model drafts the summary and action items.') +
          li('The adviser checks and edits before saving: the record is a compliance document.'));
        tone(a, 'awa-rb-w', 'green');
        paint(a, RB_ALL, 'awa-rb-e awa-rb-b awa-rb-w awa-rb-ai0 awa-rb-side');
        mark(a, ['awa-rb-ai0', 'awa-rb-ai1', 'awa-rb-ai2'], ['awa-rb-ai0'], 'awm-on');
      }, wait: 4200 },
      { line: rb.at('ai2', 'ai3'), say: '<b>Next best action</b> flags who needs a call (a big cash deposit, a drifted portfolio, a birthday), and AI reads <b>documents</b> into data.', run: function (a) {
        a.text('awa-rb-side', hd('More use cases') + li('Alerts: "client has ¥5 m idle cash", "profile due for review".') +
          li('Document reading: account forms, statements from other banks, fund reports.') + li('Drafting client letters and reports for review.'));
        tone(a, 'awa-rb-w', 'green');
        paint(a, RB_ALL, 'awa-rb-e awa-rb-b awa-rb-w ' + RB_AIS + ' awa-rb-side');
        mark(a, ['awa-rb-ai0', 'awa-rb-ai1', 'awa-rb-ai2'], ['awa-rb-ai1', 'awa-rb-ai2'], 'awm-on');
      }, wait: 4200 },
      { line: rb.at('h3', 'g1', 'g2', 'g3'), say: 'Every AI use sits inside <b>guardrails</b>: a licensed person stays responsible for advice, outputs are logged, and client data never leaves approved systems.', run: function (a) {
        a.text('awa-rb-g', hd('Guardrails') + li('Human approves any advice or client message', 'awm-ok') + li('Only products suitable for this client', 'awm-ok') +
          li('Logs of prompts and outputs for audit', 'awm-ok'));
        a.text('awa-rb-side', hd('Why') + li('A model can sound sure and still be wrong.') + li('The firm, not the model, is liable for the advice.'));
        tone(a, 'awa-rb-w', 'green');
        paint(a, RB_ALL, 'awa-rb-e awa-rb-b awa-rb-w awa-rb-g awa-rb-side');
        mark(a, ['awa-rb-ai0', 'awa-rb-ai1', 'awa-rb-ai2'], [], 'awm-on');
      }, wait: 4400 },
      { line: rb.at('g2'), say: 'A test before go-live: run the AI on past cases and check it never suggests an unsuitable product. Then keep <b>monitoring</b> its outputs.', run: function (a) {
        a.text('awa-rb-g', hd('Guardrails') + li('Human approves any advice or client message', 'awm-ok') + li('Only products suitable for this client', 'awm-ok') +
          li('Logs of prompts and outputs for audit', 'awm-ok') + li('Test set of past cases before each release', 'awm-ok'));
        a.text('awa-rb-side', hd('Model risk') + li('Treat an AI system like any model: owner, tests, approval, monitoring.') +
          li('Measure errors, complaints and overrides each month.'));
        tone(a, 'awa-rb-w', 'green');
        paint(a, RB_ALL, 'awa-rb-e awa-rb-b awa-rb-w awa-rb-g awa-rb-side');
      }, wait: 4200 },
      { line: rb.at('jp'), say: 'In Japanese: robo-adviser is <b>ロボアドバイザー</b>, rebalancing is <b>リバランス</b> and generative AI is <b>生成AI</b>.', run: function (a) {
        a.text('awa-rb-side', hd('In Japanese') + li(jp('ロボアドバイザー', 'robo adobaizaa', 'robo-adviser')) + li(jp('リバランス', 'ribaransu', 'rebalancing')) +
          li(jp('生成AI', 'seisei AI', 'generative AI')) + li(jp('目標配分', 'mokuhyou haibun', 'target mix')));
        tone(a, 'awa-rb-w', 'green');
        paint(a, RB_ALL, 'awa-rb-e awa-rb-b awa-rb-w awa-rb-g awa-rb-side awa-rb-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'conduct-fees': {
      facts: [['Suitability', 'Advice must fit the client\'s knowledge, experience, assets and aims'], ['Churning', 'Excessive trading or switching that mainly earns the seller fees'],
        ['Conflict of interest', 'When the firm\'s gain and the client\'s gain point in different ways'], ['No-load', 'Sold without a sales charge'],
        ['Common KPIs', 'Outcome measures Japanese distributors publish, such as share of clients in profit'], ['特定投資家', 'Professional investor category in Japan, with lighter rules']],
      pitfalls: ['Showing fees only as % : clients understand yen far better.', 'Paying advisers mainly on sales volume, then being surprised by churning.',
        'Treating a signed form as proof of suitability: the reason must make sense for the client.'],
      uses: ['Designing adviser pay plans.', 'Building surveillance alerts for frequent switching.', 'Writing the cost section of a proposal.'],
      interview: [{ q: 'A client switched funds three times this year. Is that a problem?', a: 'Not automatically, but it needs review: check each switch had a client reason, the costs were disclosed in yen, and the adviser\'s pay did not drive it. Repeated switching with sales charges is a classic churning pattern.' },
        { q: 'How would you manage the conflict when funds pay distributors different fees?', a: 'Choose the product list on client value, pay advisers on outcomes rather than product revenue, disclose the payments, and monitor which funds are sold to which clients.' }]
    },
    'portfolio-risk': {
      facts: [['Volatility', 'Standard deviation of returns, usually per year'], ['Correlation', 'How two assets move together, from −1 to +1'],
        ['VaR', 'Loss not exceeded with a given confidence over a period'], ['Drawdown', 'Fall from a peak to a later low'],
        ['Stress test', 'Portfolio result under a chosen extreme scenario'], ['Liquidity risk', 'Not being able to sell in time without a big price cut']],
      pitfalls: ['Reading VaR as the worst case: losses beyond it happen.', 'Using calm-period correlations: in a crisis they rise.',
        'Measuring only market risk and missing concentration or liquidity.'],
      uses: ['Setting risk limits for each model portfolio.', 'Explaining to a client how bad a bad year could be.', 'Daily risk reports to the investment committee.'],
      interview: [{ q: 'Why is a 60 / 40 portfolio\'s volatility lower than the weighted average of its parts?', a: 'Because the two assets are not perfectly correlated, part of their swings cancel out. Only with correlation +1 does portfolio volatility equal the weighted average.' },
        { q: 'What are the limits of VaR?', a: 'It says nothing about how big losses beyond the threshold are, depends on assumptions such as a normal distribution and past correlations, and can look calm right before a crisis. Use it with stress tests and drawdown.' }]
    },
    'robo-ai': {
      facts: [['Robo-adviser', 'Online service that profiles, invests and rebalances automatically'], ['Rebalancing', 'Trading back to the target mix after drift'],
        ['Tolerance band', 'How far a weight may drift before rebalancing'], ['Next best action', 'System suggestion of the most useful next step for a client'],
        ['Hybrid advice', 'Digital tools plus a human adviser'], ['Model risk', 'Risk of loss from a wrong or misused model, AI included']],
      pitfalls: ['Rebalancing on every tiny move: costs and taxes eat the benefit.', 'Letting an AI draft go to a client unchecked.',
        'Sending client data to an outside AI service without approval.'],
      uses: ['Designing a rebalancing engine for a wealth platform.', 'Rolling out meeting-summary tools to advisers.', 'Writing an AI usage policy for a financial firm.'],
      interview: [{ q: 'How does a calendar rebalance differ from a band rebalance?', a: 'Calendar rebalancing trades back to target on fixed dates; band rebalancing trades only when a weight leaves its tolerance band. Bands trade less in calm markets and react faster in big moves.' },
        { q: 'Where would you start with generative AI in a wealth firm?', a: 'With low-risk internal tasks that save adviser time, such as meeting summaries and document reading, with a human reviewing every output, logging, approved data handling and tests on past cases.' }]
    }
  });
})();
