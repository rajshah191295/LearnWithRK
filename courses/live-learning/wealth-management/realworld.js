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
    ['h1', '# Japanese households'],
    ['hh', 'About half of financial assets sit in cash and deposits'],
    ['pol', 'Policy goal: from savings to investment'],
    ['b1', ''],
    ['h2', '# NISA since 2024: gains and income tax-free'],
    ['ts', 'Tsumitate (accumulation) frame: ¥1.2 m a year, selected low-cost funds'],
    ['gr', 'Growth frame: ¥2.4 m a year, shares and most funds'],
    ['life', 'Lifetime limit ¥18 m at cost, of which growth at most ¥12 m'],
    ['re', 'Sell, and the room comes back from the next year'],
    ['tax', 'Outside NISA, gains are taxed at 20.315%'],
    ['b2', ''],
    ['h3', '# What it means for the industry'],
    ['ind', 'Millions of small monthly plans; low-cost index funds win'],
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
    a.text('awr-ns-f0', full ? '<span>¥1.2 m</span>' : '');
    a.text('awr-ns-f1', full ? '<span>¥2.4 m</span>' : '');
  };
  S.push({
    level: 'pro', id: 'japan-nisa', title: 'The Japan Market: NISA and the Shift to Investing', pillar: 'Japan', file: 'japan-nisa.md',
    tag: 'Japan\'s households hold much of their money in <b>cash</b>. The 2024 <b>NISA</b> gives every adult a large, permanent tax-free allowance, and it is changing the industry.',
    code: ns.code,
    html:
      I('awr-ns-hh', 10, 30, '', { w: 470, cls: 'card gray hidden' }) +
      I('awr-ns-t0', 10, 40, '<span class="awr-ns-lab">Tsumitate frame · ¥1.2 m a year</span>', { w: Math.round(NS_TS * NS_SC), h: 40, cls: 'awr-ns-track hidden' }) +
      I('awr-ns-f0', 10, 40, '', { w: 0, h: 40, cls: 'awm-bar green awr-ns-fill hidden' }) +
      I('awr-ns-t1', 10, 110, '<span class="awr-ns-lab">Growth frame · ¥2.4 m a year</span>', { w: Math.round(NS_GR * NS_SC), h: 40, cls: 'awr-ns-track hidden' }) +
      I('awr-ns-f1', 10, 110, '', { w: 0, h: 40, cls: 'awm-bar blue awr-ns-fill hidden' }) +
      I('awr-ns-lt', 10, 190, '<span class="awr-ns-lab">Lifetime limit ¥18 m (at cost)</span>', { w: 450, h: 40, cls: 'awr-ns-track hidden' }) +
      NS_SEG.map(function (id, k) { return I(id, 10 + Math.round(k * NS_YEAR * NS_LSC), 190, f('Year {0}', k + 1), { w: Math.round(NS_YEAR * NS_LSC) - 2, h: 40, cls: 'awm-bar purple awr-ns-seg hidden' }); }).join('') +
      I('awr-ns-cap', 10 + Math.round(NS_GRCAP * NS_LSC) - 90, 238, 'growth max ¥12 m ▲', { w: 180, cls: 'awm-cap awm-c hidden' }) +
      I('awr-ns-k0', 10, 280, '', { w: 228, cls: 'awm-kpi red hidden' }) +
      I('awr-ns-k1', 252, 280, '', { w: 228, cls: 'awm-kpi green hidden' }) +
      I('awr-ns-ken', 10, 280, '', { w: 470, cls: 'awm-tag purple hidden' }) +
      I('awr-ns-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awr-ns-moral', 0, 404, 800, 'NISA brings millions of new, small, long-term investors: scale and low cost win'),
    steps: [
      { line: ns.at('h1', 'hh'), say: 'Japanese households keep <b>about half</b> of their financial assets in cash and bank deposits, a far larger share than in the US.', run: function (a) {
        a.text('awr-ns-hh', hd('Household money in Japan') + li('About half in <b>cash and deposits</b>.') + li('Decades of near-zero interest rates meant deposits earned almost nothing.') +
          li('An ageing population needs its savings to last longer.'));
        a.text('awr-ns-side', hd('Why it matters') + li('A huge pool of money that could move into investments.') +
          li('Banks, brokers and managers all compete for it.'));
        nsFill(a, false);
        paint(a, NS_ALL, 'awr-ns-hh awr-ns-side');
      }, wait: 4000 },
      { line: ns.at('pol'), say: 'The government\'s goal is to move money <b>from savings to investment</b>. Its main tool is <b>NISA</b>, a tax-free investment account, greatly expanded in January 2024.', run: function (a) {
        a.text('awr-ns-hh', hd('From savings to investment') + li('NISA started in 2014 with small limits and a time limit.') +
          li('The new NISA (2024) is <b>permanent</b>, and tax-free holding has <b>no time limit</b>.') + li('Open to adults living in Japan, one account each.'));
        a.text('awr-ns-side', hd('NISA') + li('Gains and income inside the account are not taxed.') + li('Each person can hold only one NISA account at a time.'));
        nsFill(a, false);
        paint(a, NS_ALL, 'awr-ns-hh awr-ns-side');
      }, wait: 4400 },
      { line: ns.at('h2', 'ts', 'gr'), say: 'The new NISA has two frames each year: a <b>tsumitate</b> frame for regular saving in selected low-cost funds, and a <b>growth</b> frame for shares and most funds.', run: function (a) {
        a.text('awr-ns-side', hd('Two frames') + li('<b>Tsumitate</b>: only funds that meet the FSA\'s criteria, mostly low-cost index funds.') +
          li('<b>Growth</b>: listed shares and many funds; some high-risk funds are excluded.'));
        nsFill(a, false);
        paint(a, NS_ALL, NS_FR + ' awr-ns-side');
      }, wait: 4200 },
      { line: ns.at('ts', 'gr'), say: f('Used together, one person can invest up to <b>¥{0}</b> a year: ¥{1} + ¥{2}.', num(NS_YEAR), num(NS_TS), num(NS_GR)), run: function (a) {
        a.text('awr-ns-side', hd('Yearly room') + li(f('Tsumitate ¥{0}', num(NS_TS))) + li(f('Growth ¥{0}', num(NS_GR))) + li(f('Total <b>¥{0}</b> a year', num(NS_YEAR))));
        nsFill(a, true);
        paint(a, NS_ALL, NS_FR + ' awr-ns-side');
        a.flash('awr-ns-f0 awr-ns-f1');
      }, wait: 4000 },
      { line: ns.at('life'), say: f('There is a <b>lifetime limit</b> of ¥{0}, counted at purchase cost; the growth frame may use at most ¥{1} of it. Investing the maximum fills it in <b>{2} years</b>.', num(NS_LIFE), num(NS_GRCAP), NS_FULL), run: function (a) {
        a.text('awr-ns-side', hd('Lifetime limit') + li(f('{0} years × ¥{1} = ¥{2}', NS_FULL, num(NS_YEAR), num(NS_LIFE))) +
          li('Counted at <b>cost</b>, so market gains do not use up the limit.'));
        nsFill(a, true);
        paint(a, NS_ALL, NS_FR + ' awr-ns-lt awr-ns-cap ' + NS_SEG.join(' ') + ' awr-ns-side');
      }, wait: 4400 },
      { line: ns.at('re'), say: 'Sell something and its <b>purchase cost</b> is freed from the lifetime limit, to be reused from the <b>next year</b>, still within the yearly limits.', run: function (a) {
        a.text('awr-ns-side', hd('Reusable room') + li('The old NISA did not allow this: sold room was lost.') + li('The yearly ¥3.6 m cap still applies to new purchases.'));
        nsFill(a, true);
        paint(a, NS_ALL, NS_FR + ' awr-ns-lt awr-ns-cap ' + NS_SEG.slice(0, 4).join(' ') + ' awr-ns-side');
        a.flash('awr-ns-lt');
      }, wait: 4200 },
      { line: ns.at('tax'), say: f('Why it matters: a ¥{0} gain in a normal account pays <b>¥{1}</b> tax at 20.315%. Inside NISA it pays <b>nothing</b>.', num(NS_GAIN), num(NS_TAXYEN)), run: function (a) {
        a.text('awr-ns-k0', '<small>Taxable account</small><b>' + f('¥{0} tax', num(NS_TAXYEN)) + '</b><i>' + f('¥{0} × 20.315%', num(NS_GAIN)) + '</i>');
        a.text('awr-ns-k1', '<small>NISA</small><b>¥0 tax</b><i>' + f('keep all ¥{0}', num(NS_GAIN)) + '</i>');
        a.text('awr-ns-side', hd('20.315%') + li('15% national income tax + 5% local tax + 0.315% special reconstruction tax.') + li('It applies to both gains and dividends.'));
        nsFill(a, true);
        paint(a, NS_ALL, NS_FR + ' awr-ns-lt awr-ns-cap ' + NS_SEG.join(' ') + ' awr-ns-k0 awr-ns-k1 awr-ns-side');
      }, wait: 4200 },
      { line: ns.at('h3', 'ind'), say: f('A typical new investor: Ken, 30, saves <b>¥{0} a month</b> (¥{1} a year) in a global index fund. At that pace his lifetime limit lasts {2} years.', num(NS_KEN), num(NS_KENY), NS_KENYRS), run: function (a) {
        a.text('awr-ns-ken', f('Ken: ¥{0} × 12 = ¥{1} a year · fits the ¥{2} tsumitate frame', num(NS_KEN), num(NS_KENY), num(NS_TS)));
        a.text('awr-ns-side', hd('For the industry') + li('Many small monthly plans: low revenue per account, so <b>cost to serve</b> must be tiny.') +
          li('Online brokers and low-cost index funds gained most.') + li('Advisers focus on clients with larger, more complex needs.'));
        nsFill(a, true);
        paint(a, NS_ALL, NS_FR + ' awr-ns-lt awr-ns-cap ' + NS_SEG.join(' ') + ' awr-ns-ken awr-ns-side');
      }, wait: 4400 },
      { line: ns.at('jp'), say: 'In Japanese: the new NISA is <b>新NISA</b>, its frames are <b>つみたて投資枠</b> and <b>成長投資枠</b>, and the policy slogan is <b>貯蓄から投資へ</b>.', run: function (a) {
        a.text('awr-ns-side', hd('In Japanese') + li(jp('つみたて投資枠', 'tsumitate toushi waku', 'accumulation frame')) + li(jp('成長投資枠', 'seichou toushi waku', 'growth frame')) +
          li(jp('非課税保有限度額', 'hikazei hoyuu gendogaku', 'lifetime limit')) + li(jp('貯蓄から投資へ', 'chochiku kara toushi e', 'savings to investment')));
        nsFill(a, true);
        paint(a, NS_ALL, NS_FR + ' awr-ns-lt awr-ns-cap ' + NS_SEG.join(' ') + ' awr-ns-ken awr-ns-side awr-ns-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Client project: a digital advisory platform ======================= */
  /* Minato Trust Bank (fictional) wealth division */
  var AP_ADV = 120, AP_CLI = 40000, AP_DUP = 2400, AP_PILOT = 15, AP_HRS = 160;
  var AP_KPI = [['Proposal lead time', 5, 1, 'days'], ['Files missing a suitability record', 8, 0.5, '%'], ['Adviser time with clients', 30, 45, '%']];
  var AP_H0 = AP_HRS * AP_KPI[2][1] / 100, AP_H1 = AP_HRS * AP_KPI[2][2] / 100, AP_GAIN = (AP_H1 - AP_H0) * AP_ADV;
  var AP_DUPP = 100 * AP_DUP / AP_CLI;
  if (AP_H0 !== 48 || AP_H1 !== 72 || AP_GAIN !== 2880 || AP_DUPP !== 6) throw new Error('advisory-platform: data');
  var ap = notes('advisory-platform', [
    ['h1', '# Brief'],
    ['cl', f('Minato Trust Bank: {0} advisers, {1} wealth clients', AP_ADV, num(AP_CLI))],
    ['pb', 'Proposals built by hand in spreadsheets; paper suitability files'],
    ['b1', ''],
    ['h2', '# Approach'],
    ['dis', 'Discovery: shadow advisers, map the journey, count the re-keying'],
    ['arc', 'Target: CRM + risk profiler + models + proposal engine + orders'],
    ['dat', f('Data: merge {0} duplicate client records ({1}%)', num(AP_DUP), AP_DUPP)],
    ['ph', f('Pilot one region ({0} advisers), then roll out', AP_PILOT)],
    ['td', 'Trade-off: buy the platform, build the integrations'],
    ['b2', ''],
    ['h3', '# Results after one year'],
    ['k', 'Lead time 5 → 1 day · missing records 8% → 0.5% · client time 30% → 45%'],
    ['b3', ''],
    ['jp', '# 要件定義 · データ移行 · 本番稼働']
  ]);
  var AP_SYS = [['CRM', 'clients · contacts', 'blue', 10, 40], ['Risk profiler', 'questionnaire · band', 'purple', 170, 40], ['Model portfolios', 'set centrally', 'purple', 330, 40],
    ['Proposal engine', 'PDF · cost in yen', 'green', 90, 150], ['Order routing', 'to fund platform', 'amber', 270, 150], ['Data hub', 'client master · positions · fund data', 'gray', 10, 250]];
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
    level: 'pro', id: 'advisory-platform', title: 'Client Project: A Digital Advisory Platform', pillar: 'Case study', file: 'advisory-project.md',
    tag: 'A trust bank replaces spreadsheets and paper with one <b>advisory platform</b>. The hard parts are not the screens: they are <b>data</b>, <b>rollout</b> and trade-offs.',
    code: ap.code,
    html: svg(AP_WD.map(function (d, k) { return wire('awr-ap-w' + k, d, {}); }).join('')) +
      AP_SYS.map(function (r, k) { return I('awr-ap-s' + k, r[3], r[4], '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: k === 5 ? 470 : 150, h: k === 5 ? 54 : 76, cls: 'awm-box ' + r[2] + ' hidden' }); }).join('') +
      I('awr-ap-pain', 10, 30, '', { w: 470, cls: 'card red hidden' }) +
      I('awr-ap-ph', 10, 316, '', { w: 470, cls: 'awm-tag blue hidden' }) +
      AP_KPI.map(function (r, k) { return I('awr-ap-k' + k, 10 + k * 161, 316, '', { w: 148, cls: 'awm-kpi ' + ['blue', 'green', 'purple'][k] + ' hidden' }); }).join('') +
      I('awr-ap-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awr-ap-moral', 0, 404, 800, 'Fix the data, pilot small, measure the outcome: the platform is the easy part'),
    steps: [
      { line: ap.at('h1', 'cl', 'pb'), say: f('The client: Minato Trust Bank\'s wealth division, {0} advisers serving {1} clients. A proposal takes <b>five days</b> to prepare.', AP_ADV, num(AP_CLI)), run: function (a) {
        a.text('awr-ap-pain', hd('Pain points') + li('Client data typed into four systems by hand', 'awm-bad') + li('Proposals built in spreadsheets, checked by e-mail', 'awm-bad') +
          li('Suitability records on paper; 8% of files incomplete', 'awm-bad'));
        a.text('awr-ap-side', hd('The brief') + li('"Make advice faster and safer, and give advisers more time with clients."') +
          li('Sponsor: head of wealth. Users: advisers, compliance, operations.'));
        paint(a, AP_ALL, 'awr-ap-pain awr-ap-side');
      }, wait: 4200 },
      { line: ap.at('h2', 'dis'), say: 'Discovery first: the team <b>shadows advisers</b> for two weeks and maps the journey. Most of the five days is <b>waiting and re-keying</b>, not thinking.', run: function (a) {
        a.text('awr-ap-pain', hd('What discovery found') + li('Same client data re-typed four times', 'awm-bad') + li('Two days waiting for a compliance check by e-mail', 'awm-bad') +
          li('Advisers trust their own spreadsheets more than the bank\'s data', 'awm-bad'));
        a.text('awr-ap-side', hd('Discovery') + li('Watch real work; do not rely only on interviews.') + li('Measure the baseline now, or you cannot prove the result later.'));
        paint(a, AP_ALL, 'awr-ap-pain awr-ap-side');
      }, wait: 4200 },
      { line: ap.at('arc'), say: 'The target design: the <b>CRM</b>, <b>risk profiler</b> and central <b>model portfolios</b> feed a <b>proposal engine</b>, which sends approved orders on, all on one data hub.', run: function (a) {
        a.text('awr-ap-side', hd('Design choices') + li('Compliance rules run <b>inside</b> the proposal engine, not after it by e-mail.') +
          li('The suitability record is created automatically from the same data.'));
        paint(a, AP_ALL, AP_ARCH + ' awr-ap-side');
        wires(a, AP_W, AP_W.join(' '));
      }, wait: 4400 },
      { line: ap.at('dat'), say: f('Then the hard part: <b>data</b>. {0} of the {1} client records are duplicates ({2}%). They must be merged before go-live.', num(AP_DUP), num(AP_CLI), AP_DUPP), run: function (a) {
        a.text('awr-ap-ph', f('Data migration: {0} duplicates merged · addresses and risk profiles checked', num(AP_DUP)));
        a.text('awr-ap-side', hd('Data migration') + li('Profile the data early: duplicates, missing risk profiles, old addresses.') +
          li('Business owners decide which record wins, not IT.') + li('Run the migration several times as rehearsals.'));
        paint(a, AP_ALL, AP_ARCH + ' awr-ap-ph awr-ap-side');
        wires(a, AP_W, AP_W.join(' '));
        mark(a, AP_B, ['awr-ap-s5'], 'awm-on');
        a.flash('awr-ap-s5');
      }, wait: 4400 },
      { line: ap.at('ph'), say: f('Rollout is <b>phased</b>: a pilot with {0} advisers in one region for three months, fixes, then the other {1}.', AP_PILOT, AP_ADV - AP_PILOT), run: function (a) {
        a.text('awr-ap-ph', f('Pilot: {0} advisers · 3 months → fixes → rollout to {1}', AP_PILOT, AP_ADV));
        a.text('awr-ap-side', hd('Why a pilot') + li('Real users find what tests miss.') + li('Champions from the pilot train their colleagues.') +
          li('Big-bang launches fail loudly in front of clients.'));
        paint(a, AP_ALL, AP_ARCH + ' awr-ap-ph awr-ap-side');
        wires(a, AP_W, AP_W.join(' '));
        mark(a, AP_B, [], 'awm-on');
      }, wait: 4200 },
      { line: ap.at('td'), say: 'A key <b>trade-off</b>: build everything or buy? The bank bought a wealth platform for the core and built only the <b>integrations</b> with its own systems.', run: function (a) {
        a.text('awr-ap-ph', 'Buy: proposal engine, profiler · Build: links to core banking and the fund platform');
        a.text('awr-ap-side', hd('Buy vs build') + li('<b>Buy</b>: faster, proven, but you adapt to the product.') + li('<b>Build</b>: fits exactly, but slower and you own it forever.') +
          li('Customise as little as possible, or upgrades get expensive.'));
        paint(a, AP_ALL, AP_ARCH + ' awr-ap-ph awr-ap-side');
        wires(a, AP_W, AP_W.join(' '));
        mark(a, AP_B, ['awr-ap-s3', 'awr-ap-s4'], 'awm-on');
      }, wait: 4400 },
      { line: ap.at('h3', 'k'), say: f('After one year: proposals in <b>1 day</b>, missing records down to <b>0.5%</b>, and advisers spend 45% of their time with clients: <b>{0} more hours</b> a month in total.', num(AP_GAIN)), run: function (a) {
        apKpi(a);
        a.text('awr-ap-side', hd('Measured outcome') + li(f('Client time {0} → {1} hours per adviser a month', AP_H0, AP_H1)) +
          li(f('× {0} advisers = <b>+{1} hours</b>', AP_ADV, num(AP_GAIN))) + li('Compared with the baseline from discovery.'));
        paint(a, AP_ALL, AP_ARCH + ' ' + AP_K.join(' ') + ' awr-ap-side');
        wires(a, AP_W, AP_W.join(' '));
        mark(a, AP_B, [], 'awm-on');
        a.flash(AP_K.join(' '));
      }, wait: 4400 },
      { line: ap.at('k'), say: 'Japan details shaped the design: paper forms and seals still in some processes, many <b>elderly clients</b> who need extra care, and long approval chains.', run: function (a) {
        apKpi(a);
        a.text('awr-ap-side', hd('Japan specifics') + li('Extra checks for elderly clients, such as a second staff member or a family member present.') +
          li('Plan time for consensus (<b>nemawashi</b>) with each department before decisions.') + li('Print-friendly proposals: many clients still want paper.'));
        paint(a, AP_ALL, AP_ARCH + ' ' + AP_K.join(' ') + ' awr-ap-side');
        wires(a, AP_W, AP_W.join(' '));
      }, wait: 4400 },
      { line: ap.at('jp'), say: 'In Japanese projects: requirements definition is <b>要件定義</b>, data migration is <b>データ移行</b> and go-live is <b>本番稼働</b>.', run: function (a) {
        apKpi(a);
        a.text('awr-ap-side', hd('In Japanese') + li(jp('要件定義', 'youken teigi', 'requirements')) + li(jp('データ移行', 'deeta ikou', 'data migration')) +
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
    ['h1', '# 08:30 Alert'],
    ['al', 'Price check: one bond unchanged for 5 days while its market fell'],
    ['b1', ''],
    ['h2', '# Size it'],
    ['px', f('Feed price {0}, true price {1}, holding ¥{2} m face value', NE_STALE, NE_TRUE, num(NE_FACE))],
    ['er', f('Overstated by ¥{0} m = {1}% of the fund', NE_ERR, NE_PCT.toFixed(1))],
    ['nv', f('NAV published ¥{0}, correct ¥{1} per 10,000 units', num(ne10k(NE_REP)), num(ne10k(NE_NET)))],
    ['th', f('Policy threshold {0}%: material, so correct and compensate', NE_LIMIT)],
    ['b2', ''],
    ['h3', '# Put investors right'],
    ['rd', f('Sellers were paid ¥{0} m too much: the firm pays it back into the fund', NE_COMP)],
    ['sb', f('Buyers paid ¥{0} m too much: extra units or a refund', NE_REF)],
    ['b3', ''],
    ['h4', '# Prevent it'],
    ['fx', 'Stale-price rule, second price source, review every override'],
    ['b4', ''],
    ['jp', '# 基準価額の訂正 · 価格検証 · 再発防止策']
  ]);
  var NE_ALL = ['awr-ne-al', 'awr-ne-px', 'awr-ne-tbl', 'awr-ne-g', 'awr-ne-gf', 'awr-ne-gl', 'awr-ne-r', 'awr-ne-s', 'awr-ne-fx', 'awr-ne-side', 'awr-ne-moral'];
  var NE_GPX = 470 / 0.5;   /* gauge: 0.5% = full width */
  var neTable = function (fixed) {
    return '<table><tr><th>¥ million</th><th class="n">published</th><th class="n">correct</th></tr>' +
      '<tr><td>Bond A</td><td class="n">' + num(NE_FACE * NE_STALE / 100) + '</td><td class="n">' + num(NE_FACE * NE_TRUE / 100) + '</td></tr>' +
      '<tr><td>Net assets</td><td class="n">' + num(NE_REP) + '</td><td class="n">' + num(NE_NET) + '</td></tr>' +
      '<tr class="awm-hl"><td>NAV per 10,000</td><td class="n">' + f('¥{0}', num(ne10k(NE_REP))) + '</td><td class="n">' + (fixed ? f('¥{0}', num(ne10k(NE_NET))) : '?') + '</td></tr></table>';
  };
  var neGauge = function (a) {
    a.text('awr-ne-g', '<span>0.5%</span>');
    a.text('awr-ne-gf', '<span>' + f('Error {0}%', NE_PCT.toFixed(1)) + '</span>');
  };
  S.push({
    level: 'pro', id: 'nav-error', title: 'Incident: A Wrong Price in the NAV', pillar: 'Incident', file: 'nav-incident.md',
    tag: 'A frozen price feed made a fund look <b>¥200 m</b> richer than it was. Size the error, check the threshold, put every investor right, then <b>fix the cause</b>.',
    code: ne.code,
    html:
      I('awr-ne-al', 10, 30, '⚠ Price check: Bond A unchanged 5 days · bond index −4%', { w: 470, h: 40, cls: 'awm-alert hidden' }) +
      I('awr-ne-px', 10, 84, '', { w: 470, cls: 'awm-tag amber hidden' }) +
      I('awr-ne-tbl', 10, 120, '', { w: 470, cls: 'card blue hidden' }) +
      I('awr-ne-g', 10, 276, '', { w: 470, h: 30, cls: 'awr-ne-gauge hidden' }) +
      I('awr-ne-gf', 10, 276, '', { w: Math.round(NE_PCT * NE_GPX), h: 30, cls: 'awm-bar red awr-ne-fill hidden' }) +
      I('awr-ne-gl', 10 + Math.round(NE_LIMIT * NE_GPX) - 1, 270, '<span>' + f('threshold {0}%', NE_LIMIT) + '</span>', { w: 3, h: 42, cls: 'awr-ne-line hidden' }) +
      I('awr-ne-r', 10, 322, '', { w: 228, cls: 'awm-kpi red hidden' }) +
      I('awr-ne-s', 252, 322, '', { w: 228, cls: 'awm-kpi amber hidden' }) +
      I('awr-ne-fx', 10, 120, '', { w: 470, cls: 'card green hidden' }) +
      I('awr-ne-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awr-ne-moral', 0, 404, 800, 'Size it, compare to the threshold, make investors whole, fix the control'),
    steps: [
      { line: ne.at('h1', 'al'), say: 'Monday 08:30. The daily <b>price check</b> flags Bond A: its price has not moved for five days, while the bond market fell 4%.', run: function (a) {
        a.text('awr-ne-side', hd('Price checks') + li('Stale prices: unchanged for several days.') + li('Big jumps compared with similar bonds.') +
          li('Differences between two price vendors.'));
        paint(a, NE_ALL, 'awr-ne-al awr-ne-side');
      }, wait: 3800 },
      { line: ne.at('h2', 'px'), say: f('The vendor\'s feed for this bond had <b>frozen</b> at {0}. Dealers now quote <b>{1}</b>. The fund holds ¥{2} m face value.', NE_STALE, NE_TRUE, num(NE_FACE)), run: function (a) {
        a.text('awr-ne-px', f('Bond A: feed {0} · true {1} · face ¥{2} m', NE_STALE, NE_TRUE, num(NE_FACE)));
        a.text('awr-ne-side', hd('Investigate') + li('Confirm the true price with dealer quotes or a second vendor.') +
          li('Find the first day the price was wrong: the NAV may be wrong on several days.') + li('Here: wrong on Friday\'s NAV only.'));
        paint(a, NE_ALL, 'awr-ne-al awr-ne-px awr-ne-side');
      }, wait: 4200 },
      { line: ne.at('er'), say: f('Size it: ¥{0} m × ({1} − {2})% = <b>¥{3} m</b> too high, on a ¥{4} m fund: <b>{5}%</b>.', num(NE_FACE), NE_STALE, NE_TRUE, NE_ERR, num(NE_NET), NE_PCT.toFixed(1)), run: function (a) {
        a.text('awr-ne-px', f('Bond A: feed {0} · true {1} · face ¥{2} m', NE_STALE, NE_TRUE, num(NE_FACE)));
        a.text('awr-ne-tbl', hd('Friday\'s NAV') + '<div class="awm-tbl">' + neTable(false) + '</div>');
        a.text('awr-ne-side', hd('Size first') + li(f('Error = ¥{0} m', NE_ERR)) + li(f('{0} ÷ {1} = <b>{2}%</b>', NE_ERR, num(NE_NET), NE_PCT.toFixed(1))));
        paint(a, NE_ALL, 'awr-ne-al awr-ne-px awr-ne-tbl awr-ne-side');
      }, wait: 4200 },
      { line: ne.at('nv'), say: f('Friday\'s NAV was published at <b>¥{0}</b> per 10,000 units. The correct figure is <b>¥{1}</b>.', num(ne10k(NE_REP)), num(ne10k(NE_NET))), run: function (a) {
        a.text('awr-ne-tbl', hd('Friday\'s NAV') + '<div class="awm-tbl">' + neTable(true) + '</div>');
        neGauge(a);
        a.text('awr-ne-side', hd('Every dealer was affected') + li(f('{0} ÷ {1} m units = ¥{2} per unit too much', NE_ERR, num(NE_UNITS), NE_DIFF.toFixed(3))) +
          li('Everyone who bought or sold on Friday dealt at the wrong price.'));
        paint(a, NE_ALL, 'awr-ne-al awr-ne-px awr-ne-tbl awr-ne-side');
        a.flash('awr-ne-tbl');
      }, wait: 4200 },
      { line: ne.at('th'), say: f('The firm\'s error policy sets a threshold of <b>{0}%</b>. At {1}% the error is <b>material</b>: correct the NAV and compensate investors.', NE_LIMIT, NE_PCT.toFixed(1)), run: function (a) {
        a.text('awr-ne-tbl', hd('Friday\'s NAV') + '<div class="awm-tbl">' + neTable(true) + '</div>');
        neGauge(a);
        a.text('awr-ne-side', hd('Materiality') + li('Each firm and fund sets its threshold in its pricing-error policy, agreed with the trustee.') +
          li('Below it: fix and record. Above it: correct, compensate, report.'));
        paint(a, NE_ALL, 'awr-ne-al awr-ne-px awr-ne-tbl awr-ne-g awr-ne-gf awr-ne-gl awr-ne-side');
      }, wait: 4400 },
      { line: ne.at('h3', 'rd'), say: f('On Friday investors sold {0} m units at the high price: they were paid <b>¥{1} m</b> too much, taken from those who stayed. The firm pays ¥{1} m into the fund.', num(NE_RED), NE_COMP), run: function (a) {
        a.text('awr-ne-tbl', hd('Friday\'s NAV') + '<div class="awm-tbl">' + neTable(true) + '</div>');
        neGauge(a);
        a.text('awr-ne-r', '<small>Sellers overpaid</small><b>' + f('¥{0} m', NE_COMP) + '</b><i>' + f('{0} m units × ¥{1}', num(NE_RED), NE_DIFF.toFixed(3)) + '</i>');
        a.text('awr-ne-side', hd('Make the fund whole') + li('Asking sellers to pay back is rarely done: the firm bears the cost.') +
          li('Remaining unitholders end up exactly where they should be.'));
        paint(a, NE_ALL, 'awr-ne-al awr-ne-px awr-ne-tbl awr-ne-g awr-ne-gf awr-ne-gl awr-ne-r awr-ne-side');
      }, wait: 4400 },
      { line: ne.at('sb'), say: f('Buyers took {0} m units at the high price and paid <b>¥{1} m</b> too much. They get extra units or a refund, through their distributors.', num(NE_SUB), NE_REF), run: function (a) {
        a.text('awr-ne-tbl', hd('Friday\'s NAV') + '<div class="awm-tbl">' + neTable(true) + '</div>');
        neGauge(a);
        a.text('awr-ne-r', '<small>Sellers overpaid</small><b>' + f('¥{0} m', NE_COMP) + '</b><i>' + f('{0} m units × ¥{1}', num(NE_RED), NE_DIFF.toFixed(3)) + '</i>');
        a.text('awr-ne-s', '<small>Buyers overcharged</small><b>' + f('¥{0} m', NE_REF) + '</b><i>' + f('{0} m units × ¥{1}', num(NE_SUB), NE_DIFF.toFixed(3)) + '</i>');
        a.text('awr-ne-side', hd('Through the chain') + li('The transfer agent recalculates each deal.') + li('Distributors credit their clients.') +
          li(f('Total cost to the firm: ¥{0} m, plus the work.', NE_COMP + NE_REF)));
        paint(a, NE_ALL, 'awr-ne-al awr-ne-px awr-ne-tbl awr-ne-g awr-ne-gf awr-ne-gl awr-ne-r awr-ne-s awr-ne-side');
      }, wait: 4400 },
      { line: ne.at('h4', 'fx'), say: 'Then the <b>root cause</b>. One vendor, no stale-price rule and no second source. The fixes close each gap, and the trustee and distributors get a written report.', run: function (a) {
        a.text('awr-ne-fx', hd('Root cause and fixes') + li('Stale-price rule: flag any price unchanged for 2 days', 'awm-ok') + li('Second vendor for every bond; differences checked daily', 'awm-ok') +
          li('Every manual price override needs a second approver', 'awm-ok') + li('Report to the trustee and distributors; regulator where required', 'awm-ok'));
        a.text('awr-ne-r', '<small>Sellers overpaid</small><b>' + f('¥{0} m', NE_COMP) + '</b><i>' + f('{0} m units × ¥{1}', num(NE_RED), NE_DIFF.toFixed(3)) + '</i>');
        a.text('awr-ne-s', '<small>Buyers overcharged</small><b>' + f('¥{0} m', NE_REF) + '</b><i>' + f('{0} m units × ¥{1}', num(NE_SUB), NE_DIFF.toFixed(3)) + '</i>');
        a.text('awr-ne-side', hd('Blameless post-mortem') + li('Ask why the control failed, not who to blame.') + li('Track every fix to closure with an owner and a date.'));
        paint(a, NE_ALL, 'awr-ne-al awr-ne-fx awr-ne-r awr-ne-s awr-ne-side');
      }, wait: 4400 },
      { line: ne.at('jp'), say: 'In Japanese: a NAV correction is <b>基準価額の訂正</b>, price verification is <b>価格検証</b> and the prevention plan is the <b>再発防止策</b>.', run: function (a) {
        a.text('awr-ne-fx', hd('Root cause and fixes') + li('Stale-price rule: flag any price unchanged for 2 days', 'awm-ok') + li('Second vendor for every bond; differences checked daily', 'awm-ok') +
          li('Every manual price override needs a second approver', 'awm-ok') + li('Report to the trustee and distributors; regulator where required', 'awm-ok'));
        a.text('awr-ne-side', hd('In Japanese') + li(jp('基準価額の訂正', 'kijun kagaku no teisei', 'NAV correction')) + li(jp('価格検証', 'kakaku kenshou', 'price check')) +
          li(jp('再発防止策', 'saihatsu boushisaku', 'prevention plan')) + li(jp('事務過誤', 'jimu kago', 'operational error')));
        paint(a, NE_ALL, 'awr-ne-al awr-ne-fx awr-ne-r awr-ne-s awr-ne-side awr-ne-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-nisa': {
      facts: [['NISA', 'Japan\'s tax-free investment account; new version since January 2024'], ['Tsumitate frame', '¥1.2 m a year, funds meeting the FSA\'s criteria'],
        ['Growth frame', '¥2.4 m a year, listed shares and many funds'], ['Lifetime limit', '¥18 m at cost; growth frame at most ¥12 m'],
        ['iDeCo', 'Individual defined-contribution pension: a separate tax-advantaged plan'], ['20.315%', 'Usual tax on gains and dividends in a taxable account']],
      pitfalls: ['Mixing up the yearly limits with the lifetime limit.', 'Thinking market gains use up the lifetime limit: it is counted at purchase cost.',
        'Selling inside NISA expecting the room back the same year: it returns from the next year.'],
      uses: ['Designing NISA onboarding for a bank or broker.', 'Explaining the account to a new client.', 'Forecasting flows into low-cost index funds.'],
      interview: [{ q: 'How does the 2024 NISA differ from the old one?', a: 'Higher yearly limits (¥1.2 m tsumitate plus ¥2.4 m growth), a lifetime limit of ¥18 m counted at cost, no time limit on tax-free holding, the account is permanent, and sold room can be reused from the next year.' },
        { q: 'What does NISA mean for an asset manager\'s business?', a: 'Large inflows, but mostly into low-cost index funds through online channels, so revenue per yen is low. Winners need scale, low costs and strong distribution partners.' }]
    },
    'advisory-platform': {
      facts: [['Discovery', 'Early phase that studies real work and sets the baseline'], ['Pilot', 'Limited first rollout to learn before scaling'],
        ['Data migration', 'Moving and cleaning data from old systems to the new one'], ['Buy vs build', 'Choosing a vendor product or custom software'],
        ['Baseline', 'The measured "before" figure that proves the result'], ['要件定義', 'Requirements definition phase in Japanese projects']],
      pitfalls: ['Skipping the baseline, then being unable to show the benefit.', 'Customising a bought platform so much that upgrades become impossible.',
        'Leaving data clean-up to the last month.'],
      uses: ['Planning a wealth-technology programme.', 'Writing a business case with measurable KPIs.', 'Running a pilot and deciding go / no-go.'],
      interview: [{ q: 'How would you prove a new advisory platform worked?', a: 'Measure a baseline in discovery (lead time, file quality, adviser time with clients), agree target KPIs with the sponsor, then measure the same way after rollout and compare.' },
        { q: 'Why pilot instead of a single big launch?', a: 'A pilot shows real problems with real users at low risk, builds champions, and lets the team fix the process and data before everyone depends on it.' }]
    },
    'nav-error': {
      facts: [['Stale price', 'A price that has stopped updating'], ['Materiality threshold', 'Error size above which the NAV is corrected and investors compensated'],
        ['Compensation', 'Paying the fund or investors back for a pricing error'], ['Price verification', 'Independent checks of the prices used for the NAV'],
        ['Post-mortem', 'A written review of what happened, why, and the fixes'], ['再発防止策', 'Measures to prevent a recurrence']],
      pitfalls: ['Fixing today\'s price but not checking earlier days.', 'Paying compensation without recalculating every deal.',
        'Blaming the vendor and adding no internal control.'],
      uses: ['Writing a pricing-error policy.', 'Handling an incident with the trustee and distributors.', 'Designing daily price checks.'],
      interview: [{ q: 'A bond price in your NAV was wrong for a day. What do you do?', a: 'Confirm the true price, find every affected day, size the error against net assets, compare with the policy threshold, and if material correct the NAV, compensate harmed investors, report to the trustee and distributors, then fix the control that failed.' },
        { q: 'Who loses when a NAV is too high?', a: 'Buyers pay too much, and remaining holders lose value to sellers who were paid too much. Sellers gain. The firm usually restores the fund and refunds buyers.' }]
    }
  });
})();
