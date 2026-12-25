/* Asset & Wealth Management track: Foundations lessons (level 'core').
 * Who does what in the investment value chain, how asset managers earn (AUM × fee), and how a fund's NAV is struck.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires() draws
 * exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate.
 * People, companies and figures are fictional examples. General education about the industry, not investment advice.
 * CSS: core.css (shared kit classes awm-, this level's ids and classes awc-). */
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

  /* ======================= 1. The investment value chain ======================= */
  /* one investor puts ¥1,000,000 into an investment trust with a 1.10% ongoing fee and a 2.2% sales charge */
  var VC_INV = 1000000;
  var VC_SPLIT = [['Asset manager', 55], ['Distributor', 50], ['Trustee bank', 5]];   /* basis points a year */
  var VC_BP = sum(VC_SPLIT.map(function (r) { return r[1]; }));
  var vcYen = function (bp) { return VC_INV * bp / 10000; };
  var VC_FEE = vcYen(VC_BP), VC_SALES_BP = 220, VC_SALES = vcYen(VC_SALES_BP);
  if (VC_BP !== 110 || VC_FEE !== 11000 || vcYen(55) !== 5500 || vcYen(50) !== 5000 || vcYen(5) !== 500 || VC_SALES !== 22000) throw new Error('awm-value-chain: data');
  var vc = notes('awm-value-chain', [
    ['h1', '# The investment value chain'],
    ['inv', 'Investors: households, pension funds, insurers'],
    ['dis', 'Distributors and advisers: banks, brokers, online platforms'],
    ['mgr', 'Asset managers: design and run the funds'],
    ['mkt', 'Markets: shares, bonds and other assets'],
    ['b1', ''],
    ['h2', '# Service providers behind the fund'],
    ['cus', 'Custodian / trustee: holds the assets safely'],
    ['ta', 'Transfer agent: keeps the register of unitholders'],
    ['fa', 'Fund accountant: values the fund every day'],
    ['b2', ''],
    ['h3', '# Who is paid what (example fund)'],
    ['fee1', f('Ongoing fee {0}% a year, split three ways', (VC_BP / 100).toFixed(2))],
    ['fee2', f('Manager {0}% · distributor {1}% · trustee {2}%', (VC_SPLIT[0][1] / 100).toFixed(2), (VC_SPLIT[1][1] / 100).toFixed(2), (VC_SPLIT[2][1] / 100).toFixed(2))],
    ['fee3', f('Some distributors add a one-off sales charge ({0}% here)', (VC_SALES_BP / 100).toFixed(1))],
    ['b3', ''],
    ['h4', '# Remember'],
    ['r1', 'Asset manager: manages the money'],
    ['r2', 'Wealth manager: looks after the person'],
    ['b4', ''],
    ['jp', '# 委託会社 · 販売会社 · 受託会社 · 信託報酬']
  ]);
  var VC_BOX = [['Investor', 'households · pensions', 'green'], ['Distributor', 'bank · broker · adviser', 'blue'], ['Asset manager', 'runs the fund', 'purple'],
    ['Markets', 'shares · bonds', 'gray']];
  var VC_X = function (k) { return 10 + k * 122; };
  var VC_B = ids('awc-vc-b', 4), VC_W = ids('awc-vc-w', 3), VC_S = ids('awc-vc-s', 3);
  var VC_FEES = 'awc-vc-f0 awc-vc-f1 awc-vc-f2 awc-vc-f3';
  var VC_ALL = VC_B.concat(VC_S, ['awc-vc-reg', 'awc-vc-f0', 'awc-vc-f1', 'awc-vc-f2', 'awc-vc-f3', 'awc-vc-sc', 'awc-vc-side', 'awc-vc-moral']);
  var VC_SV = [['Custodian / trustee', 'holds the assets'], ['Transfer agent', 'register of unitholders'], ['Fund accountant', 'values the fund daily']];
  S.push({
    level: 'core', id: 'awm-value-chain', title: 'Who Does What: The Investment Value Chain', pillar: 'Business', file: 'value-chain.md',
    tag: 'Money flows from <b>investors</b> through <b>distributors</b> to <b>asset managers</b> and into markets. Each link takes a small, steady fee.',
    code: vc.code,
    html: svg(range(3).map(function (k) { var x = VC_X(k) + 104; return wire('awc-vc-w' + k, 'M ' + x + ' 98 L ' + (x + 17) + ' 98', {}); }).join('')) +
      VC_BOX.map(function (r, k) {
        return I('awc-vc-b' + k, VC_X(k), 56, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 104, h: 84, cls: 'awm-box ' + r[2] + ' hidden' });
      }).join('') +
      I('awc-vc-f0', VC_X(0), 148, '', { w: 104, cls: 'awm-tag green awc-fee hidden' }) +
      I('awc-vc-f1', VC_X(1), 148, '', { w: 104, cls: 'awm-tag blue awc-fee hidden' }) +
      I('awc-vc-f2', VC_X(2), 148, '', { w: 104, cls: 'awm-tag purple awc-fee hidden' }) +
      I('awc-vc-sc', VC_X(1) - 20, 184, f('+ ¥{0} once', num(VC_SALES)), { w: 144, cls: 'awm-tag amber awc-fee hidden' }) +
      I('awc-vc-reg', 10, 222, '<div class="awm-region-l">Service providers</div>', { w: 470, h: 136, cls: 'awm-region hidden' }) +
      VC_SV.map(function (r, k) {
        return I('awc-vc-s' + k, 22 + k * 152, 250, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 142, h: 66, cls: 'awm-box amber hidden' });
      }).join('') +
      I('awc-vc-f3', 22, 324, '', { w: 142, cls: 'awm-tag amber awc-fee hidden' }) +
      I('awc-vc-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awc-vc-moral', 0, 404, 800, 'Asset managers manage money; wealth managers look after people'),
    steps: [
      { line: vc.at('h1', 'inv'), say: 'It starts with <b>investors</b>: families saving for later, and big institutions such as pension funds and insurers.', run: function (a) {
        a.text('awc-vc-side', hd('Investors') + li('<b>Retail</b>: individuals and families, often a few hundred thousand yen at a time.') +
          li('<b>Institutional</b>: pension funds, insurers, universities. They invest billions and negotiate fees.') +
          li('Japanese households still keep about half of their financial assets in cash and deposits.'));
        paint(a, VC_ALL, 'awc-vc-b0 awc-vc-side');
        wires(a, VC_W, '');
        mark(a, VC_B, ['awc-vc-b0'], 'awm-on');
      }, wait: 3800 },
      { line: vc.at('dis'), say: 'Most retail money arrives through a <b>distributor</b>: a bank branch, a broker, an online platform or a financial adviser.', run: function (a) {
        a.text('awc-vc-side', hd('Distributors') + li('They own the <b>customer relationship</b>: account opening, explaining products, taking orders.') +
          li('In Japan, banks, securities firms and online brokers all sell investment funds.'));
        paint(a, VC_ALL, 'awc-vc-b0 awc-vc-b1 awc-vc-side');
        wires(a, VC_W, 'awc-vc-w0');
        mark(a, VC_B, ['awc-vc-b1'], 'awm-on');
        a.send('awc-vc-b0', 'awc-vc-b1', '¥');
      }, wait: 3600 },
      { line: vc.at('mgr'), say: 'The money is pooled in a <b>fund</b> run by an <b>asset manager</b>. Its portfolio managers decide what to buy and sell.', run: function (a) {
        a.text('awc-vc-side', hd('Asset manager') + li('Designs funds, does the research, builds the portfolio and trades.') +
          li('It does not usually meet the end investor: it sells <b>through</b> distributors.') +
          li('The fund itself is a separate pot, legally apart from the manager\'s own money.'));
        paint(a, VC_ALL, 'awc-vc-b0 awc-vc-b1 awc-vc-b2 awc-vc-side');
        wires(a, VC_W, 'awc-vc-w0 awc-vc-w1');
        mark(a, VC_B, ['awc-vc-b2'], 'awm-on');
        a.send('awc-vc-b1', 'awc-vc-b2', '¥');
      }, wait: 3800 },
      { line: vc.at('mkt'), say: 'The fund buys <b>shares, bonds</b> and other assets in the markets. Investors own units of the fund, not the shares themselves.', run: function (a) {
        a.text('awc-vc-side', hd('Into the markets') + li('Trades go through brokers; buying and selling securities is the capital-markets world.') +
          li('Gains and losses belong to the <b>investors</b>, not to the manager.'));
        paint(a, VC_ALL, VC_B.join(' ') + ' awc-vc-side');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_B, ['awc-vc-b3'], 'awm-on');
        a.send('awc-vc-b2', 'awc-vc-b3', '¥');
      }, wait: 3600 },
      { line: vc.at('h2', 'cus', 'ta', 'fa'), say: 'Behind every fund sit <b>service providers</b>: a custodian holds the assets, a transfer agent keeps the register, a fund accountant values the fund.', run: function (a) {
        a.text('awc-vc-side', hd('Why separate them?') + li('The manager decides, but <b>never holds</b> the assets: if it failed, the fund\'s assets stay safe with the custodian.') +
          li('Independent records make fraud and errors easier to catch.'));
        paint(a, VC_ALL, VC_B.join(' ') + ' awc-vc-reg ' + VC_S.join(' ') + ' awc-vc-side');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_B, [], 'awm-on');
      }, wait: 4000 },
      { line: vc.at('h3', 'fee1', 'fee2'), say: f('Our investor puts in ¥{0}. The <b>ongoing fee</b> of {1}% costs ¥{2} a year, split between manager, distributor and trustee.', num(VC_INV), (VC_BP / 100).toFixed(2), num(VC_FEE)), run: function (a) {
        a.text('awc-vc-f0', f('pays ¥{0}/yr', num(VC_FEE)));
        a.text('awc-vc-f1', f('¥{0}', num(vcYen(VC_SPLIT[1][1]))));
        a.text('awc-vc-f2', f('¥{0}', num(vcYen(VC_SPLIT[0][1]))));
        a.text('awc-vc-f3', f('trustee ¥{0}', num(vcYen(VC_SPLIT[2][1]))));
        a.text('awc-vc-side', hd(f('¥{0} a year', num(VC_FEE))) + li(f('Manager {0}% = <b>¥{1}</b>', (VC_SPLIT[0][1] / 100).toFixed(2), num(vcYen(VC_SPLIT[0][1])))) +
          li(f('Distributor {0}% = <b>¥{1}</b>, for ongoing service', (VC_SPLIT[1][1] / 100).toFixed(2), num(vcYen(VC_SPLIT[1][1])))) +
          li(f('Trustee {0}% = <b>¥{1}</b>, for safekeeping', (VC_SPLIT[2][1] / 100).toFixed(2), num(vcYen(VC_SPLIT[2][1])))) +
          li('It is taken from the fund a little each day, so the investor never sees a bill.'));
        paint(a, VC_ALL, VC_B.join(' ') + ' awc-vc-reg ' + VC_S.join(' ') + ' ' + VC_FEES + ' awc-vc-side');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_B, [], 'awm-on');
        a.flash(VC_FEES);
      }, wait: 4400 },
      { line: vc.at('fee3'), say: f('Some distributors also charge a one-off <b>sales charge</b>: {0}% here, ¥{1} on day one. Funds sold without one are called <b>no-load</b>.', (VC_SALES_BP / 100).toFixed(1), num(VC_SALES)), run: function (a) {
        a.text('awc-vc-side', hd('Two kinds of fee') + li('<b>Ongoing</b>: a % of the money, every year, for as long as you hold.') +
          li('<b>One-off</b>: a % of each purchase. It rewards selling, not holding, which is why regulators watch it closely.'));
        paint(a, VC_ALL, VC_B.join(' ') + ' awc-vc-reg ' + VC_S.join(' ') + ' ' + VC_FEES + ' awc-vc-sc awc-vc-side');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_B, ['awc-vc-b1'], 'awm-on');
        a.flash('awc-vc-sc');
      }, wait: 4000 },
      { line: vc.at('h4', 'r1', 'r2'), say: 'An <b>asset manager</b> runs products for thousands of investors. A <b>wealth manager</b> serves one client or family across all their money.', run: function (a) {
        a.text('awc-vc-side', hd('Asset vs wealth manager') + li('<b>Asset manager</b>: product-centred. Earns AUM × fee on its funds.') +
          li('<b>Wealth manager</b>: client-centred. Plans goals, tax, inheritance and chooses products from many managers.') +
          li('Wealth managers earn advisory fees on client assets, commissions, or both.'));
        paint(a, VC_ALL, VC_B.join(' ') + ' awc-vc-reg ' + VC_S.join(' ') + ' ' + VC_FEES + ' awc-vc-sc awc-vc-side');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_B, ['awc-vc-b1', 'awc-vc-b2'], 'awm-on');
      }, wait: 4200 },
      { line: vc.at('jp'), say: 'In a Japanese investment trust the same roles have legal names: the <b>委託会社</b> manages, the <b>販売会社</b> sells and the <b>受託会社</b>, a trust bank, holds the assets.', run: function (a) {
        a.text('awc-vc-side', hd('In Japanese') + li(jp('投資信託', 'toushi shintaku', 'investment trust')) + li(jp('委託会社', 'itaku gaisha', 'the manager')) +
          li(jp('販売会社', 'hanbai gaisha', 'the distributor')) + li(jp('受託会社', 'jutaku gaisha', 'the trustee')) + li(jp('信託報酬', 'shintaku houshuu', 'ongoing fee')));
        paint(a, VC_ALL, VC_B.join(' ') + ' awc-vc-reg ' + VC_S.join(' ') + ' ' + VC_FEES + ' awc-vc-sc awc-vc-side awc-vc-moral');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_B, [], 'awm-on');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. AUM × fee ======================= */
  /* Hoshizora Asset Management (fictional): [product, tone]; fees in bp; AUM in ¥ bn for three cases */
  var AF_P = [['Active Japan equity', 'purple'], ['Active global bonds', 'blue'], ['Index funds', 'green'], ['Balanced funds', 'amber']];
  var AF_BP = [80, 40, 10, 60];
  var AF_A = [[400, 300, 800, 500], [320, 240, 640, 400], [320, 315, 1040, 525]];   /* year 1 · after a 20% fall · year 2 */
  var AF_COST = 5000;   /* ¥ million a year */
  var afRev = function (ph, k) { var v = AF_A[ph][k] * AF_BP[k]; if (v % 10) throw new Error('aum-times-fee: not whole millions'); return v / 10; };   /* ¥ m */
  var afAum = function (ph) { return sum(AF_A[ph]); };
  var afTot = function (ph) { return sum(range(4).map(function (k) { return afRev(ph, k); })); };
  var afYld = function (ph) { return (afTot(ph) * 10 / afAum(ph)).toFixed(1); };   /* bp */
  var afPro = function (ph) { return afTot(ph) - AF_COST; };
  var afMar = function (ph) { return Math.round(100 * afPro(ph) / afTot(ph)); };
  var AF_MKT = afAum(0) * 5 / 100, AF_FLOW = [-100, 0, 200, 0];
  var AF_NET = sum(AF_FLOW);
  var AF_ORG = Math.round(100 * AF_NET / afAum(0));
  var AF_PDROP = Math.round(100 * (afPro(0) - afPro(1)) / afPro(0));
  var AF_RCHG = (100 * (afTot(2) - afTot(0)) / afTot(0)).toFixed(1);
  range(4).forEach(function (k) { if (AF_A[2][k] !== AF_A[0][k] * 105 / 100 + AF_FLOW[k] || AF_A[1][k] !== AF_A[0][k] * 80 / 100) throw new Error('aum-times-fee: cases'); });
  if (afAum(0) !== 2000 || afTot(0) !== 8200 || afYld(0) !== '41.0' || afPro(0) !== 3200 || afMar(0) !== 39 ||
    afAum(1) !== 1600 || afTot(1) !== 6560 || afPro(1) !== 1560 || AF_PDROP !== 51 ||
    afAum(2) !== 2200 || afTot(2) !== 8010 || afYld(2) !== '36.4' || afMar(2) !== 38 || AF_MKT !== 100 || AF_NET !== 100 || AF_ORG !== 5 || AF_RCHG !== '-2.3') throw new Error('aum-times-fee: data');
  var af = notes('aum-times-fee', [
    ['h1', '# The revenue engine'],
    ['eq', 'Revenue = AUM × fee rate'],
    ['aum', 'AUM: assets under management, the money in the funds'],
    ['b1', ''],
    ['h2', '# Hoshizora Asset Management (fictional)'],
    ['mix', f('AUM ¥{0} bn in four product lines', num(afAum(0)))],
    ['fee', 'Fees: active equity 0.80% · bonds 0.40% · index 0.10% · balanced 0.60%'],
    ['rev', f('Revenue ¥{0} m · costs ¥{1} m · margin {2}%', num(afTot(0)), num(AF_COST), afMar(0))],
    ['b2', ''],
    ['h3', '# Two things move AUM'],
    ['mk', 'Markets: prices go up and down'],
    ['fl', 'Net flows: new money in minus money out'],
    ['b3', ''],
    ['h4', '# KPIs'],
    ['k1', 'Revenue yield = revenue ÷ average AUM (in bp)'],
    ['k2', 'Organic growth = net flows ÷ starting AUM'],
    ['k3', 'Operating margin = profit ÷ revenue'],
    ['b4', ''],
    ['jp', '# 運用資産残高 · 資金流出入 · 信託報酬率']
  ]);
  var AF_LX = 0, AF_BX = 160, AF_RX = 326, AF_Y = function (k) { return 64 + k * 46; };
  var AF_PXA = 0.15, AF_PXR = 0.045;
  var AF_L = ids('awc-af-l', 4), AF_AB = ids('awc-af-a', 4), AF_RB = ids('awc-af-r', 4);
  var AF_ALL = AF_L.concat(AF_AB, AF_RB, ['awc-af-ha', 'awc-af-hr', 'awc-af-tot', 'awc-af-k0', 'awc-af-k1', 'awc-af-k2', 'awc-af-fl', 'awc-af-side', 'awc-af-moral']);
  var AF_AUMS = AF_L.concat(AF_AB).join(' ') + ' awc-af-ha';
  var AF_REVS = AF_RB.join(' ') + ' awc-af-hr awc-af-tot';
  var AF_KPIS = 'awc-af-k0 awc-af-k1 awc-af-k2';
  /* set bars, totals and KPI tiles for case ph (0 = year 1, 1 = after a 20% fall, 2 = year 2) */
  var afPaint = function (a, ph, fees) {
    range(4).forEach(function (k) {
      a.text('awc-af-l' + k, '<span>' + AF_P[k][0] + '</span>' + (fees ? '<small>' + f('fee {0}%', (AF_BP[k] / 100).toFixed(2)) + '</small>' : ''));
      a.css('awc-af-a' + k, 'width', Math.round(AF_A[ph][k] * AF_PXA) + 'px');
      a.text('awc-af-a' + k, '<span>' + num(AF_A[ph][k]) + '</span>');
      a.css('awc-af-r' + k, 'width', Math.max(44, Math.round(afRev(ph, k) * AF_PXR)) + 'px');
      a.text('awc-af-r' + k, '<span>' + num(afRev(ph, k)) + '</span>');
    });
    a.text('awc-af-tot', f('AUM ¥{0} bn · revenue ¥{1} m a year', num(afAum(ph)), num(afTot(ph))));
    a.text('awc-af-k0', '<small>Revenue yield</small><b>' + f('{0} bp', afYld(ph)) + '</b><i>' + f('{0} ÷ {1}', num(afTot(ph)), num(afAum(ph))) + '</i>');
    a.text('awc-af-k1', '<small>Operating profit</small><b>' + f('¥{0} m', num(afPro(ph))) + '</b><i>' + f('{0} − {1}', num(afTot(ph)), num(AF_COST)) + '</i>');
    a.text('awc-af-k2', '<small>Operating margin</small><b>' + afMar(ph) + '%</b><i>' + f('{0} ÷ {1}', num(afPro(ph)), num(afTot(ph))) + '</i>');
  };
  S.push({
    level: 'core', id: 'aum-times-fee', title: 'AUM × Fee: How Managers Earn', pillar: 'Business', file: 'aum-fee.md',
    tag: 'An asset manager\'s revenue is <b>AUM × fee rate</b>. Markets and the product mix move it as much as new sales do.',
    code: af.code,
    html:
      I('awc-af-ha', AF_BX, 30, 'AUM · ¥ bn', { w: 150, cls: 'awm-cap hidden' }) +
      I('awc-af-hr', AF_RX, 30, 'Revenue · ¥ m a year', { w: 170, cls: 'awm-cap hidden' }) +
      AF_P.map(function (r, k) {
        return I('awc-af-l' + k, AF_LX, AF_Y(k), '', { w: 150, h: 38, cls: 'awm-blab awc-plab hidden' }) +
          I('awc-af-a' + k, AF_BX, AF_Y(k) + 4, '', { w: 60, h: 30, cls: 'awm-bar ' + r[1] + ' hidden' }) +
          I('awc-af-r' + k, AF_RX, AF_Y(k) + 4, '', { w: 60, h: 30, cls: 'awm-bar ' + r[1] + ' hidden' });
      }).join('') +
      I('awc-af-tot', 10, 250, '', { w: 470, cls: 'awm-tag purple hidden' }) +
      I('awc-af-fl', 10, 250, f('Year 2: markets +5% (+{0}) · net flows +{1}: index +{2}, active equity {3}', AF_MKT, AF_NET, AF_FLOW[2], AF_FLOW[0]), { w: 470, cls: 'awm-tag green hidden' }) +
      I('awc-af-k0', 10, 296, '', { w: 148, cls: 'awm-kpi blue hidden' }) +
      I('awc-af-k1', 171, 296, '', { w: 148, cls: 'awm-kpi green hidden' }) +
      I('awc-af-k2', 332, 296, '', { w: 148, cls: 'awm-kpi purple hidden' }) +
      I('awc-af-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awc-af-moral', 0, 404, 800, 'Revenue = AUM × fee: watch the mix, not only the size'),
    steps: [
      { line: af.at('h1', 'eq', 'aum'), say: f('Hoshizora Asset Management runs <b>¥{0} billion</b> across four product lines. That pile of money is its <b>AUM</b>.', num(afAum(0))), run: function (a) {
        afPaint(a, 0, false);
        a.text('awc-af-side', hd('AUM') + li('<b>Assets under management</b>: the market value of everything in the manager\'s funds and mandates.') +
          li('It is the single number the industry ranks managers by.'));
        paint(a, AF_ALL, AF_AUMS + ' awc-af-side');
      }, wait: 3800 },
      { line: af.at('mix', 'fee'), say: 'Each product charges a different <b>fee rate</b>. Active funds charge most, because research and portfolio managers cost money; index funds charge least.', run: function (a) {
        afPaint(a, 0, true);
        a.text('awc-af-side', hd('Fee rates') + li('Quoted as a % of assets a year, or in <b>basis points</b>: 1 bp = 0.01%.') +
          li('<b>Active</b>: tries to beat the market. <b>Index</b>: copies it cheaply.') +
          li('Large institutions pay much less than retail investors for the same strategy.'));
        paint(a, AF_ALL, AF_AUMS + ' awc-af-side');
        a.flash(AF_L.join(' '));
      }, wait: 4000 },
      { line: af.at('eq', 'rev'), say: f('AUM × fee gives revenue. Index funds are the biggest line, yet earn only ¥{0} m; active equity earns ¥{1} m on half the money.', num(afRev(0, 2)), num(afRev(0, 0))), run: function (a) {
        afPaint(a, 0, true);
        a.text('awc-af-side', hd(f('Revenue ¥{0} m', num(afTot(0)))) + li(f('Active equity: {0} × 0.80% = <b>{1}</b>', AF_A[0][0], num(afRev(0, 0)))) +
          li(f('Index: {0} × 0.10% = <b>{1}</b>', AF_A[0][2], num(afRev(0, 2)))) + li('¥1 bn × 0.10% = ¥1 m, so ¥ bn × bp ÷ 10 = ¥ m.'));
        paint(a, AF_ALL, AF_AUMS + ' ' + AF_REVS + ' awc-af-side');
        a.flash(AF_RB.join(' '));
      }, wait: 4200 },
      { line: af.at('rev', 'k1', 'k3'), say: f('Revenue ¥{0} m on ¥{1} bn is a <b>revenue yield</b> of {2} bp. After costs of ¥{3} m, the margin is <b>{4}%</b>.', num(afTot(0)), num(afAum(0)), afYld(0), num(AF_COST), afMar(0)), run: function (a) {
        afPaint(a, 0, true);
        a.text('awc-af-side', hd('Costs') + li('Mostly people (portfolio managers, analysts, sales) and systems and data.') +
          li('Costs hardly change when markets move: they are largely <b>fixed</b>.'));
        paint(a, AF_ALL, AF_AUMS + ' ' + AF_REVS + ' ' + AF_KPIS + ' awc-af-side');
      }, wait: 4000 },
      { line: af.at('h3', 'mk'), say: f('Now markets fall <b>20%</b>. AUM drops to ¥{0} bn and revenue to ¥{1} m, but costs stay: profit falls <b>{2}%</b>.', num(afAum(1)), num(afTot(1)), AF_PDROP), run: function (a) {
        afPaint(a, 1, true);
        a.text('awc-af-side', hd('Operating leverage') + li('Revenue falls with markets, costs do not, so profit swings much more than AUM.') +
          li('A manager\'s results follow the market even if no client leaves.'));
        paint(a, AF_ALL, AF_AUMS + ' ' + AF_REVS + ' ' + AF_KPIS + ' awc-af-side');
        tone(a, 'awc-af-k1', 'red');
        a.flash('awc-af-k1');
      }, wait: 4200 },
      { line: af.at('mk', 'fl'), say: f('A different year 2: markets rise 5% and net flows are +¥{0} bn. But the new money goes to <b>index funds</b> while active equity loses ¥{1} bn.', AF_NET, -AF_FLOW[0]), run: function (a) {
        afPaint(a, 2, true);
        a.text('awc-af-side', hd('Flows') + li('<b>Net flows</b> = subscriptions − redemptions. They show whether clients still choose you.') +
          li(f('<b>Organic growth</b> = {0} ÷ {1} = <b>{2}%</b>.', AF_NET, num(afAum(0)), AF_ORG)));
        tone(a, 'awc-af-k1', 'green');
        paint(a, AF_ALL, AF_AUMS + ' awc-af-fl awc-af-side');
        a.flash('awc-af-a0 awc-af-a2');
      }, wait: 4200 },
      { line: af.at('rev', 'k1'), say: f('AUM is up 10% to ¥{0} bn, yet revenue <b>falls</b> to ¥{1} m ({2}%). The yield drops from {3} to {4} bp: this is <b>fee compression</b>.', num(afAum(2)), num(afTot(2)), AF_RCHG, afYld(0), afYld(2)), run: function (a) {
        afPaint(a, 2, true);
        a.text('awc-af-side', hd('Fee compression') + li('Money keeps moving from active to cheap index funds, worldwide and in Japan.') +
          li('Managers answer with scale, lower costs, or products that still earn a premium.'));
        tone(a, 'awc-af-k1', 'green');
        paint(a, AF_ALL, AF_AUMS + ' ' + AF_REVS + ' ' + AF_KPIS + ' awc-af-side');
        a.flash('awc-af-k0');
      }, wait: 4400 },
      { line: af.at('h4', 'k1', 'k2', 'k3'), say: 'Wealth managers and distributors run the same arithmetic on <b>client assets</b>: an advisory fee or a share of the fund fee, plus any sales charges.', run: function (a) {
        afPaint(a, 2, true);
        a.text('awc-af-side', hd('Same engine, other players') + li('<b>Wealth manager</b>: client assets × advisory fee.') +
          li('<b>Distributor</b>: sales charges + its share of the ongoing fee.') +
          li('<b>Platform</b>: small fee on a very large amount of money.'));
        tone(a, 'awc-af-k1', 'green');
        paint(a, AF_ALL, AF_AUMS + ' ' + AF_REVS + ' ' + AF_KPIS + ' awc-af-side');
      }, wait: 4000 },
      { line: af.at('jp'), say: 'In Japanese reports: AUM is <b>運用資産残高</b>, net flows are <b>資金流出入</b>, and a fund\'s ongoing fee rate is its <b>信託報酬率</b>.', run: function (a) {
        afPaint(a, 2, true);
        a.text('awc-af-side', hd('In Japanese') + li(jp('運用資産残高', 'unyou shisan zandaka', 'AUM')) + li(jp('資金流出入', 'shikin ryuushutsunyuu', 'net flows')) +
          li(jp('信託報酬率', 'shintaku houshuu ritsu', 'fee rate')));
        tone(a, 'awc-af-k1', 'green');
        paint(a, AF_ALL, AF_AUMS + ' ' + AF_REVS + ' ' + AF_KPIS + ' awc-af-side awc-af-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Funds and NAV ======================= */
  /* Sakuragi Balanced Fund (fictional), ¥ million. [label, value, kind] kind: a = asset, l = liability */
  var NV_ROWS = [['Shares', 600, 'a'], ['Bonds', 350, 'a'], ['Cash', 52, 'a'], ['Fees owed', -1, 'l'], ['Bills to pay', -1, 'l']];
  var NV_UNITS = 800;   /* million units */
  var NV_ASSETS = sum(NV_ROWS.filter(function (r) { return r[2] === 'a'; }).map(function (r) { return r[1]; }));
  var NV_NET = sum(NV_ROWS.map(function (r) { return r[1]; }));
  var NV_NAV = NV_NET / NV_UNITS;                          /* ¥ per unit */
  var NV_FEE_BP = 110, NV_DAY = Math.round(NV_NET * 1e6 * NV_FEE_BP / 10000 / 365);
  var NV_SUB = 1000000, NV_SUBU = NV_SUB / NV_NAV;         /* yen, units */
  var NV_NET2 = NV_NET + NV_SUB / 1e6, NV_UNITS2 = NV_UNITS + NV_SUBU / 1e6;
  var NV_UP = 2, NV_SH3 = NV_ROWS[0][1] * (100 + NV_UP) / 100, NV_NET3 = NV_NET2 + NV_SH3 - NV_ROWS[0][1];
  var NV_NAV3 = NV_NET3 / NV_UNITS2;
  var per10k = function (v) { return num(Math.round(v * 10000)); };
  if (NV_ASSETS !== 1002 || NV_NET !== 1000 || NV_NAV !== 1.25 || per10k(NV_NAV) !== '12,500' || NV_DAY !== 30137 || NV_SUBU !== 800000 ||
    NV_NET2 !== 1001 || NV_UNITS2 !== 800.8 || NV_SH3 !== 612 || NV_NET3 !== 1013 || per10k(NV_NAV3) !== '12,650' || per10k(NV_NET2 / NV_UNITS2) !== '12,500') throw new Error('fund-nav: data');
  var nv = notes('fund-nav', [
    ['h1', '# A fund is a pool'],
    ['pool', 'Investors buy units; the fund buys assets'],
    ['b1', ''],
    ['h2', '# NAV, once a day'],
    ['nav', 'NAV per unit = (assets − liabilities) ÷ units'],
    ['as', f('Assets: shares {0} + bonds {1} + cash {2} = {3}', NV_ROWS[0][1], NV_ROWS[1][1], NV_ROWS[2][1], num(NV_ASSETS))],
    ['li', f('Liabilities: fees owed and bills to pay = {0}', -(NV_ROWS[3][1] + NV_ROWS[4][1]))],
    ['val', f('{0} ÷ {1} m units = ¥{2} per unit', num(NV_NET), NV_UNITS, NV_NAV.toFixed(4))],
    ['b2', ''],
    ['h3', '# Fees come out of the fund'],
    ['fee', f('1.10% ÷ 365 × ¥{0} m = ¥{1} a day', num(NV_NET), num(NV_DAY))],
    ['b3', ''],
    ['h4', '# Buying and selling units'],
    ['cut', 'Order before the cut-off, get tonight\'s NAV'],
    ['fwd', 'Forward pricing: the price is not known when you order'],
    ['sub', f('¥{0} ÷ ¥{1} = {2} units', num(NV_SUB), NV_NAV.toFixed(4), num(NV_SUBU))],
    ['b4', ''],
    ['jp', '# 基準価額 · 純資産総額 · 口数']
  ]);
  /* the fund's statement for a phase: 0 assets only, 1 full, 2 after the subscription, 3 next day */
  var nvTable = function (ph) {
    var rows = NV_ROWS.map(function (r) { return r.slice(); });
    if (ph >= 2) rows[2][1] = NV_ROWS[2][1] + NV_SUB / 1e6;
    if (ph >= 3) rows[0][1] = NV_SH3;
    var show = rows.filter(function (r) { return ph > 0 || r[2] === 'a'; });
    var tot = sum(show.map(function (r) { return r[1]; }));
    return '<table><tr><th>¥ million</th><th class="n">value</th></tr>' +
      show.map(function (r, k) { return '<tr><td>' + r[0] + '</td><td class="n">' + num(r[1]) + '</td></tr>'; }).join('') +
      '<tr class="awm-hl"><td>' + (ph > 0 ? 'Net assets' : 'Total assets') + '</td><td class="n">' + num(tot) + '</td></tr></table>';
  };
  var nvNav = function (a, ph) {
    var net = ph >= 3 ? NV_NET3 : ph >= 2 ? NV_NET2 : NV_NET, u = ph >= 2 ? NV_UNITS2 : NV_UNITS;
    a.text('awc-nv-tbl', hd('Sakuragi Balanced Fund') + '<div class="awm-tbl">' + nvTable(ph) + '</div>');
    a.text('awc-nv-u', hd('÷ units outstanding') + '<div class="awm-cap">' + f('{0} m units', num(u, 1)) + '</div><div class="awc-units">' + range(16).map(function () { return '<i></i>'; }).join('') + '</div>');
    a.text('awc-nv-nav', '<small>NAV per 10,000 units</small><b>' + f('¥{0}', per10k(net / u)) + '</b><i>' + f('{0} ÷ {1} = ¥{2} per unit', num(net), num(u, 1), (net / u).toFixed(4)) + '</i>');
  };
  var NV_T = ids('awc-nv-t', 3), NV_TW = ids('awc-nv-tw', 2);
  var NV_ALL = NV_T.concat(['awc-nv-tbl', 'awc-nv-u', 'awc-nv-nav', 'awc-nv-fee', 'awc-nv-side', 'awc-nv-moral']);
  var NV_TL = [['14:00', 'order placed', 'blue'], ['15:00', 'cut-off · markets close', 'amber'], ['evening', 'NAV struck · units issued', 'green']];
  S.push({
    level: 'core', id: 'fund-nav', title: 'Funds and NAV: Pricing a Pool of Money', pillar: 'Products', file: 'nav.md',
    tag: 'A fund\'s price, the <b>NAV</b>, is its assets minus its liabilities, divided by the units investors own. It is struck <b>once a day</b>.',
    code: nv.code,
    html: svg(range(2).map(function (k) { var x = 160 + k * 160; return wire('awc-nv-tw' + k, 'M ' + x + ' 360 L ' + (x + 8) + ' 360', {}); }).join('')) +
      I('awc-nv-tbl', 10, 30, '', { w: 250, cls: 'card blue hidden' }) +
      I('awc-nv-u', 280, 30, '', { w: 200, cls: 'card gray hidden' }) +
      I('awc-nv-nav', 280, 160, '', { w: 200, cls: 'awm-kpi green hidden' }) +
      I('awc-nv-fee', 10, 300, f('Fee accrual: ¥{0} m × 1.10% ÷ 365 = <b>¥{1}</b> a day', num(NV_NET), num(NV_DAY)), { w: 470, cls: 'awm-tag amber hidden' }) +
      NV_TL.map(function (r, k) {
        return I('awc-nv-t' + k, 10 + k * 160, 326, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 150, h: 66, cls: 'awm-box ' + r[2] + ' hidden' });
      }).join('') +
      I('awc-nv-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awc-nv-moral', 0, 404, 800, 'NAV = (assets − liabilities) ÷ units, struck once a day'),
    steps: [
      { line: nv.at('h1', 'pool'), say: f('A <b>fund</b> pools many investors\' money. Each investor owns <b>units</b>; Sakuragi Balanced Fund has {0} million of them.', NV_UNITS), run: function (a) {
        nvNav(a, 0);
        a.text('awc-nv-side', hd('Units') + li('Your share of the fund = your units ÷ all units.') +
          li('The fund grows or shrinks as investors buy and sell units, and as its assets change in value.'));
        paint(a, NV_ALL, 'awc-nv-u awc-nv-side');
      }, wait: 3600 },
      { line: nv.at('h2', 'as'), say: f('Every evening the fund accountant values each holding at the day\'s <b>closing prices</b>: total assets ¥{0} million.', num(NV_ASSETS)), run: function (a) {
        nvNav(a, 0);
        a.text('awc-nv-side', hd('Valuation') + li('Prices come from an independent <b>price feed</b>, not from the portfolio manager.') +
          li('Bonds that rarely trade are priced by a pricing service or a model.'));
        paint(a, NV_ALL, 'awc-nv-u awc-nv-tbl awc-nv-side');
      }, wait: 3800 },
      { line: nv.at('li'), say: f('Then it subtracts what the fund <b>owes</b>: fees built up but not yet paid, and bills for securities bought. Net assets: ¥{0} million.', num(NV_NET)), run: function (a) {
        nvNav(a, 1);
        a.text('awc-nv-side', hd('Liabilities') + li('<b>Accrued fees</b>: the manager, distributor and trustee are owed a slice every day.') +
          li('<b>Payables</b>: trades agreed today but settled in a few days.'));
        paint(a, NV_ALL, 'awc-nv-u awc-nv-tbl awc-nv-side');
        a.flash('awc-nv-tbl');
      }, wait: 3800 },
      { line: nv.at('nav', 'val'), say: f('Divide by units: {0} ÷ {1} m = <b>¥{2}</b> per unit. Japanese funds quote it per 10,000 units: <b>¥{3}</b>.', num(NV_NET), NV_UNITS, NV_NAV.toFixed(4), per10k(NV_NAV)), run: function (a) {
        nvNav(a, 1);
        a.text('awc-nv-side', hd('NAV') + li('<b>Net asset value</b> per unit is the price for both buyers and sellers.') +
          li('Many Japanese funds start at ¥1 per unit, so ¥10,000 per 10,000 units, and the price moves from there.'));
        paint(a, NV_ALL, 'awc-nv-u awc-nv-tbl awc-nv-nav awc-nv-side');
        a.flash('awc-nv-nav');
      }, wait: 4000 },
      { line: nv.at('h3', 'fee'), say: f('The 1.10% ongoing fee is accrued <b>daily</b>: about ¥{0} a day comes out of the fund before the NAV is published.', num(NV_DAY)), run: function (a) {
        nvNav(a, 1);
        a.text('awc-nv-side', hd('Fees inside the NAV') + li('Published returns are already <b>after fees</b>.') +
          li('That is why a fee looks small on paper but adds up: it is charged on the whole pot, every day, every year.'));
        paint(a, NV_ALL, 'awc-nv-u awc-nv-tbl awc-nv-nav awc-nv-fee awc-nv-side');
        a.flash('awc-nv-fee');
      }, wait: 4000 },
      { line: nv.at('h4', 'cut', 'fwd'), say: 'Orders placed before the <b>cut-off</b> are dealt at the NAV struck that evening. The buyer does not know the price when ordering: <b>forward pricing</b>.', run: function (a) {
        nvNav(a, 1);
        a.text('awc-nv-side', hd('Why forward pricing?') + li('If you could buy at yesterday\'s price after seeing today\'s news, you would profit at the other unitholders\' expense.') +
          li('Funds holding foreign assets often use a later NAV date, because those markets close at other times.'));
        paint(a, NV_ALL, 'awc-nv-u awc-nv-tbl awc-nv-nav awc-nv-side ' + NV_T.join(' '));
        wires(a, NV_TW, NV_TW.join(' '));
      }, wait: 4200 },
      { line: nv.at('sub'), say: f('A new investor buys ¥{0}: {1} units at ¥{2}. Cash and units both rise, so the NAV stays <b>¥{3}</b>: nobody is diluted.', num(NV_SUB), num(NV_SUBU), NV_NAV.toFixed(4), per10k(NV_NET2 / NV_UNITS2)), run: function (a) {
        nvNav(a, 2);
        a.text('awc-nv-side', hd('Subscriptions') + li('New money buys units at NAV, so existing holders neither gain nor lose.') +
          li('The <b>transfer agent</b> records the new units against the investor\'s name.'));
        paint(a, NV_ALL, 'awc-nv-u awc-nv-tbl awc-nv-nav awc-nv-side ' + NV_T.join(' '));
        wires(a, NV_TW, NV_TW.join(' '));
        a.flash('awc-nv-u');
      }, wait: 4200 },
      { line: nv.at('val'), say: f('Next day the shares rise {0}%: net assets become ¥{1} million and the NAV <b>¥{2}</b> per 10,000 units (one day\'s fee left out).', NV_UP, num(NV_NET3), per10k(NV_NAV3)), run: function (a) {
        nvNav(a, 3);
        a.text('awc-nv-side', hd('Every unitholder gains') + li(f('Shares {0} → {1}: +{2} for the whole fund.', NV_ROWS[0][1], NV_SH3, NV_SH3 - NV_ROWS[0][1])) +
          li('The gain is shared by unit, including the investor who joined yesterday.'));
        wires(a, NV_TW, '');
        paint(a, NV_ALL, 'awc-nv-u awc-nv-tbl awc-nv-nav awc-nv-side');
        a.flash('awc-nv-nav');
      }, wait: 4000 },
      { line: nv.at('jp'), say: 'In Japan the NAV per 10,000 units is the <b>基準価額</b>, total net assets are the <b>純資産総額</b>, and units are <b>口数</b>.', run: function (a) {
        nvNav(a, 3);
        a.text('awc-nv-side', hd('In Japanese') + li(jp('基準価額', 'kijun kagaku', 'NAV per 10,000 units')) + li(jp('純資産総額', 'junshisan sougaku', 'total net assets')) +
          li(jp('口数', 'kuchisuu', 'units')) + li(jp('申込締切時間', 'moushikomi shimekiri jikan', 'cut-off time')));
        wires(a, NV_TW, '');
        paint(a, NV_ALL, 'awc-nv-u awc-nv-tbl awc-nv-nav awc-nv-side awc-nv-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'awm-value-chain': {
      facts: [['Asset manager', 'Designs and runs funds and mandates; earns a % of AUM'], ['Wealth manager', 'Advises one client or family on all their money; earns advisory fees or commissions'],
        ['Distributor', 'Bank, broker or platform that sells funds and owns the customer relationship'], ['Custodian / trustee', 'Holds the fund\'s assets apart from the manager'],
        ['Transfer agent', 'Keeps the register of who owns how many units'], ['No-load fund', 'A fund sold without a sales charge']],
      pitfalls: ['Mixing up the manager (decides) with the custodian (holds). The split protects investors if the manager fails.',
        'Looking only at the sales charge: the ongoing fee is paid every year and usually costs more over time.',
        'Assuming a wealth manager and an asset manager compete: they are often partners, one buying the other\'s funds.'],
      uses: ['Mapping who owns the customer data before an IT project: often the distributor, not the manager.',
        'Explaining to a client where each yen of fee goes.', 'Designing a partnership between a bank and a fund manager.'],
      interview: [{ q: 'What is the difference between an asset manager and a wealth manager?', a: 'An asset manager builds and runs investment products for many investors and earns a percentage of AUM. A wealth manager serves individual clients across goals, tax and products from many managers, and earns advisory fees or commissions.' },
        { q: 'Why does a fund need a custodian?', a: 'So that the assets are held by an independent party, separate from the manager. If the manager fails or misbehaves, the investors\' assets are protected and records can be checked independently.' }]
    },
    'aum-times-fee': {
      facts: [['AUM', 'Assets under management: market value of money managed'], ['Basis point (bp)', '0.01%; 100 bp = 1%'], ['Revenue yield', 'Revenue ÷ average AUM, in bp'],
        ['Net flows', 'Subscriptions − redemptions'], ['Organic growth', 'Net flows ÷ starting AUM'], ['Fee compression', 'Average fee falling as money moves to cheaper products']],
      pitfalls: ['Celebrating AUM growth that came only from markets: it reverses when markets fall.', 'Ignoring mix: AUM can rise while revenue falls.',
        'Comparing margins without checking how much AUM is low-fee institutional money.'],
      uses: ['Budgeting next year\'s revenue from AUM forecasts and market scenarios.', 'Judging a product launch: will it earn enough bp to cover its costs?', 'Explaining results to a board: market effect vs flows vs mix.'],
      interview: [{ q: 'AUM is up 10% but revenue is down. How is that possible?', a: 'The mix shifted to lower-fee products: flows went to index funds while high-fee active funds lost money, so the average fee (revenue yield) fell faster than AUM grew.' },
        { q: 'Why do asset-manager profits swing more than markets?', a: 'Revenue is a % of AUM and moves with markets, but most costs are fixed people and systems costs, so a fall in revenue hits profit almost one-for-one.' }]
    },
    'fund-nav': {
      facts: [['NAV', 'Net asset value: (assets − liabilities) ÷ units'], ['Cut-off', 'Latest time to order for today\'s NAV'], ['Forward pricing', 'Orders deal at the next NAV, not a known past price'],
        ['Accrual', 'Booking a fee or income a little each day before it is paid'], ['基準価額', 'NAV per 10,000 units in Japanese investment trusts']],
      pitfalls: ['Thinking a lower NAV means a "cheaper" fund: NAV only reflects the starting price and history, not value for money.',
        'Forgetting that distributions paid out also lower the NAV.', 'Using stale prices for illiquid assets: the NAV is then wrong for everyone who deals.'],
      uses: ['Daily fund accounting and NAV publication.', 'Checking that a fund\'s performance figures are after fees.', 'Designing the order cut-off and settlement timeline with a distributor.'],
      interview: [{ q: 'Why do new subscriptions not change the NAV per unit?', a: 'New money buys units at NAV, so cash and units rise in the same proportion. Existing holders are not diluted; the NAV changes only when asset values or liabilities change.' },
        { q: 'What is forward pricing and why use it?', a: 'Orders are dealt at the NAV calculated after the cut-off. It stops investors trading on stale prices at the expense of other unitholders.' }]
    }
  });
})();
