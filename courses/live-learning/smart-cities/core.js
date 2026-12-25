/* Smart Cities track: Foundations lessons (level 'core').
 * What a smart city is (and is not), who pays for it, the value chain of players, and a project that pays back.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires() draws
 * exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate.
 * People, cities, companies and figures are fictional examples; prices are example prices.
 * CSS: core.css (shared kit classes smc-, this level's ids smc1-). */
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
  var li = function (html, cls) { return '<div class="smc-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral smc-moral hidden' }); };
  var side = function (id) { return I(id, 508, 16, '', { w: 274, cls: 'card gray smc-side hidden' }); };
  var box = function (id, x, y, w, h, html, t) { return I(id, x, y, html, { w: w, h: h, cls: 'smc-box ' + (t || 'gray') + ' hidden' }); };
  var tag = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: 'smc-tag ' + (t || 'gray') + ' hidden' }); };
  var bt = function (b, s) { return '<b>' + b + '</b>' + (s ? '<small>' + s + '</small>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('smart-cities ' + name + ': notes key not found: ' + arguments[k]);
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
  var sideSet = function (a, id, title, lines) { a.text(id, hd(title) + lines.map(function (l) { return li(l); }).join('')); };

  var S = [];

  /* ======================= 1. What a smart city is (and is not) ======================= */
  /* two pilots in Aokawa City (fictional): [sensors, cost ¥ million, users] */
  var WA = { sens: 2000, cost: 180, users: 12 }, WB = { sens: 40, cost: 15, users: 9000 };
  var WA_PER = WA.cost * 1e6 / WA.users, WB_PER = Math.round(WB.cost * 1e6 / WB.users);
  if (WA_PER !== 15000000 || WB_PER !== 1667 || WA.sens / WB.sens !== 50) throw new Error('sc-what-is: data');
  var wi = notes('sc-what-is', [
    ['h1', '# What a smart city is'],
    ['d1', 'A city that uses data and connected tech'],
    ['d2', 'to run public services better'],
    ['d3', 'judged by outcomes for residents'],
    ['b1', ''],
    ['h2', '# What it is not'],
    ['n1', 'Not a sensor count or a showcase district'],
    ['n2', 'Not one vendor\'s platform'],
    ['n3', 'Not a tech project with no service owner'],
    ['b2', ''],
    ['h3', '# Aokawa City (fictional) · two pilots'],
    ['pa', f('Pilot A: {0} sensors, no service owner', num(WA.sens))],
    ['pb', f('Pilot B: one problem, {0} sensors, a bus team', WB.sens)],
    ['b3', ''],
    ['h4', '# Four layers, read from the top'],
    ['l1', 'Problem → service → data → devices'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Start from a resident problem, not a gadget']
  ]);
  var WI_CH = ids('smc1-wi-c', 3), WI_NO = ids('smc1-wi-n', 3), WI_LY = ids('smc1-wi-l', 4);
  var WI_W = ['smc1-wi-wd', 'smc1-wi-wu'];
  var WI_ALL = WI_CH.concat(WI_NO, WI_LY, ['smc1-wi-a', 'smc1-wi-b', 'smc1-wi-ka', 'smc1-wi-kb', 'smc1-wi-ld', 'smc1-wi-lu', 'smc1-wi-side', 'smc1-wi-moral']);
  var WI_LT = [['Problem', 'what residents struggle with', 'red'], ['Service', 'what changes for them', 'amber'],
    ['Data', 'what we need to know', 'blue'], ['Devices', 'sensors, cameras, meters', 'purple']];
  var WI_LB = ['Buses run late; nobody knows the wait', 'Live arrival times at stops and in the app', 'Bus GPS position every 15 seconds',
    f('{0} GPS units on buses', WB.sens)];
  var wiCard = function (k, d, title, outcome) {
    return hd(title) + '<div class="field"><i>Sensors</i><b>' + num(d.sens) + '</b></div>' +
      '<div class="field"><i>Cost</i><b>' + f('¥{0}M', d.cost) + '</b></div>' + '<div class="field"><i>Service owner</i><b>' + outcome + '</b></div>';
  };
  var wiLayers = function (a, filled) {
    WI_LT.forEach(function (r, k) { a.text('smc1-wi-l' + k, bt(r[0], filled ? WI_LB[k] : r[1])); });
  };
  S.push({
    level: 'core', id: 'sc-what-is', title: 'What a Smart City Is (and Isn\'t)', pillar: 'Basics', file: 'what-is.md',
    tag: 'A smart city is not a pile of sensors. It is a city that uses data to <b>fix residents\' problems</b>, and can show it.',
    code: wi.code,
    html: svg(wire('smc1-wi-wd', 'M 40 70 L 40 344', {}) + wire('smc1-wi-wu', 'M 470 344 L 470 70', { cls: 'smc-red' })) +
      I('smc1-wi-c0', 20, 20, 'Data', { w: 140, cls: 'smc-tag blue hidden' }) +
      I('smc1-wi-c1', 175, 20, 'Services', { w: 140, cls: 'smc-tag amber hidden' }) +
      I('smc1-wi-c2', 330, 20, 'Outcomes', { w: 140, cls: 'smc-tag green hidden' }) +
      tag('smc1-wi-n0', 20, 300, 150, '✕ Sensor counts', 'red') +
      tag('smc1-wi-n1', 175, 300, 150, '✕ One vendor', 'red') +
      tag('smc1-wi-n2', 330, 300, 150, '✕ No owner', 'red') +
      I('smc1-wi-a', 20, 70, wiCard(0, WA, 'Pilot A · city-wide sensors', 'No one'), { w: 225, cls: 'card gray smc-card hidden' }) +
      I('smc1-wi-b', 258, 70, wiCard(1, WB, 'Pilot B · late buses', 'bus team'), { w: 225, cls: 'card gray smc-card hidden' }) +
      tag('smc1-wi-ka', 20, 236, 225, f('{0} dashboard users a month', WA.users), 'red') +
      tag('smc1-wi-kb', 258, 236, 225, f('{0} riders use it daily', num(WB.users)), 'green') +
      WI_LT.map(function (r, k) { return box('smc1-wi-l' + k, 60, 70 + k * 70, 390, 58, '', r[2]); }).join('') +
      I('smc1-wi-ld', 50, 350, 'Problem-first: read down', { w: 200, cls: 'smc-cap hidden' }) +
      I('smc1-wi-lu', 260, 350, 'Tech-first: built up, stops at data', { w: 220, cls: 'smc-cap smc-r hidden' }) +
      side('smc1-wi-side') +
      moral('smc1-wi-moral', 'Start from a resident problem, not a gadget'),
    steps: [
      { line: wi.at('h1', 'd1', 'd2', 'd3'), say: 'A <b>smart city</b> uses data and connected technology to run public services better, and is judged by what changes for residents.', run: function (a) {
        sideSet(a, 'smc1-wi-side', 'Three parts', ['<b>Data</b>: from sensors, systems and people.', '<b>Services</b>: buses, lights, waste, warnings.',
          '<b>Outcomes</b>: shorter waits, safer streets, lower costs.']);
        paint(a, WI_ALL, WI_CH.join(' ') + ' smc1-wi-side'); wires(a, WI_W, '');
        a.flash(WI_CH.join(' '));
      }, wait: 3800 },
      { line: wi.at('h2', 'n1', 'n2', 'n3'), say: 'It is <b>not</b> a count of sensors, a showcase district, or one vendor\'s platform. Those are means, never the goal.', run: function (a) {
        sideSet(a, 'smc1-wi-side', 'Common traps', ['Counting devices instead of results.', 'Buying a whole "smart city package" from one vendor.',
          'A project run by IT with no department that owns the service.']);
        paint(a, WI_ALL, WI_CH.join(' ') + ' ' + WI_NO.join(' ') + ' smc1-wi-side'); wires(a, WI_W, '');
      }, wait: 3800 },
      { line: wi.at('h3', 'pa'), say: f('Aokawa City (fictional) ran two pilots. Pilot A put <b>{0}</b> sensors across the city for ¥{1} million.', num(WA.sens), WA.cost), run: function (a) {
        sideSet(a, 'smc1-wi-side', 'Pilot A', ['Air, noise, footfall and parking sensors everywhere.', 'All data flows into one dashboard.',
          'No department asked for it or owns a service built on it.']);
        paint(a, WI_ALL, 'smc1-wi-a smc1-wi-side'); wires(a, WI_W, '');
      }, wait: 3600 },
      { line: wi.at('pa'), say: f('A year later: <b>{0}</b> dashboard users a month. That is ¥{1} of spend per user. Lots of data, no service.', WA.users, num(WA_PER)), run: function (a) {
        sideSet(a, 'smc1-wi-side', 'Data without a service', ['Nobody\'s daily work changed, so nobody looked.', 'Sensors drift and batteries die; nobody fixes them.',
          'At budget review, the pilot cannot show a result.']);
        paint(a, WI_ALL, 'smc1-wi-a smc1-wi-ka smc1-wi-side'); wires(a, WI_W, '');
        a.flash('smc1-wi-ka');
      }, wait: 3800 },
      { line: wi.at('pb'), say: f('Pilot B started from one complaint: <b>buses run late and nobody knows the wait</b>. It needed only {0} GPS units.', WB.sens), run: function (a) {
        sideSet(a, 'smc1-wi-side', 'Pilot B', ['Owner: the city\'s bus team.', 'One question: "When does my bus come?"',
          f('Cost: ¥{0} million, {1}× fewer devices than Pilot A.', WB.cost, WA.sens / WB.sens)]);
        paint(a, WI_ALL, 'smc1-wi-a smc1-wi-ka smc1-wi-b smc1-wi-side'); wires(a, WI_W, '');
      }, wait: 3800 },
      { line: wi.at('pb'), say: f('Result: <b>{0}</b> riders a day check arrival times, about ¥{1} per user. Small, owned and used.', num(WB.users), num(WB_PER)), run: function (a) {
        sideSet(a, 'smc1-wi-side', 'Why it worked', ['A named owner with a daily need.', 'A visible change for residents.',
          'A number to report: riders served and waits reduced.']);
        paint(a, WI_ALL, 'smc1-wi-a smc1-wi-ka smc1-wi-b smc1-wi-kb smc1-wi-side'); wires(a, WI_W, '');
        a.flash('smc1-wi-kb');
      }, wait: 3800 },
      { line: wi.at('h4', 'l1'), say: 'Think in four layers. Good projects read <b>down</b> from a problem; failed ones are built <b>up</b> from devices and stop at data.', run: function (a) {
        wiLayers(a, false);
        sideSet(a, 'smc1-wi-side', 'Four layers', ['<b>Problem</b> decides the <b>service</b>.', 'The service decides what <b>data</b> is needed.',
          'Only then choose <b>devices</b>, often the cheapest part.']);
        paint(a, WI_ALL, WI_LY.join(' ') + ' smc1-wi-ld smc1-wi-lu smc1-wi-side'); wires(a, WI_W, WI_W.join(' '));
      }, wait: 4000 },
      { line: wi.at('l1'), say: 'Pilot B, layer by layer: a real problem, a service riders see, the minimum data, and a few cheap devices.', run: function (a) {
        wiLayers(a, true);
        sideSet(a, 'smc1-wi-side', 'Pilot B, read down', ['Each layer answers the one above it.', 'Nothing is collected "just in case".',
          'Less data also means less privacy risk.']);
        paint(a, WI_ALL, WI_LY.join(' ') + ' smc1-wi-ld smc1-wi-side'); wires(a, WI_W, 'smc1-wi-wd');
        a.flash(WI_LY.join(' '));
      }, wait: 4000 },
      { line: wi.at('h5', 't1'), say: 'Takeaway: a smart city starts from a resident\'s problem and a service owner. Technology comes last.', run: function (a) {
        wiLayers(a, true);
        sideSet(a, 'smc1-wi-side', 'Ask first', ['Whose problem is this?', 'Who will own the service?', 'How will we know it worked?']);
        paint(a, WI_ALL, WI_LY.join(' ') + ' smc1-wi-ld smc1-wi-side smc1-wi-moral'); wires(a, WI_W, 'smc1-wi-wd');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Who pays: budgets, PPPs and grants ======================= */
  /* Aokawa smart bus-stop programme, ¥ million per year, years 1-5 */
  var WP_CAPEX = [120, 40, 0, 0, 0], WP_OPEX = [10, 25, 30, 30, 30];
  var WP_GRANT = [60, 20, 0, 0, 0], WP_PART = [30, 10, 8, 8, 8], WP_CITY = [40, 35, 22, 22, 22];
  var WP_COST = WP_CAPEX.map(function (c, k) { return c + WP_OPEX[k]; });
  WP_COST.forEach(function (c, k) { if (WP_GRANT[k] + WP_PART[k] + WP_CITY[k] !== c) throw new Error('sc-who-pays: year ' + (k + 1)); });
  var WP_T = { cost: sum(WP_COST), grant: sum(WP_GRANT), part: sum(WP_PART), city: sum(WP_CITY), capex: sum(WP_CAPEX) };
  var WP_PCT = function (v) { return Math.round(100 * v / WP_T.cost); };
  var WP_LATE = WP_OPEX[4] * 8;   /* running cost years 3-10 */
  if (WP_T.cost !== 285 || WP_T.grant !== 80 || WP_T.part !== 64 || WP_T.city !== 141 || WP_PCT(WP_T.grant) !== 28 || WP_PCT(WP_T.part) !== 22 ||
    WP_PCT(WP_T.city) !== 49 || WP_T.capex !== 160 || WP_LATE !== 240) throw new Error('sc-who-pays: data');
  var wp = notes('sc-who-pays', [
    ['h1', '# Who pays for a smart city'],
    ['s1', 'City budget: taxes, through the yearly budget'],
    ['s2', 'National grants: build costs, with conditions'],
    ['s3', 'Private partners (PPP): invest for a return'],
    ['s4', 'Users and fees: parking, ads, data services'],
    ['b1', ''],
    ['h2', '# Aokawa smart bus stops · ¥ million'],
    ['c1', f('Build (capex) {0} · run (opex) {1}/yr', WP_T.capex, WP_OPEX[4])],
    ['c2', f('5-year cost {0}', WP_T.cost)],
    ['f1', f('Grant {0} · partner {1} · city {2}', WP_T.grant, WP_T.part, WP_T.city)],
    ['b2', ''],
    ['h3', '# The grant cliff'],
    ['g1', 'Grants end; running costs never do'],
    ['g2', f('Years 3–10 running cost: {0}', WP_LATE)],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Fund the running costs, not just the launch']
  ]);
  var WP_PX = 2, WP_BASE = 360, WP_X0 = 60, WP_BW = 62, WP_GAP = 86;
  var WP_SRC = [['g', WP_GRANT, 'purple'], ['p', WP_PART, 'blue'], ['c', WP_CITY, 'amber']];
  var WP_BARS = [];
  var wpHtml = '';
  WP_COST.forEach(function (c, k) {
    var x = WP_X0 + k * WP_GAP, y = WP_BASE;
    wpHtml += I('smc1-wp-o' + k, x, WP_BASE - c * WP_PX, '<span>' + c + '</span>', { w: WP_BW, h: c * WP_PX, cls: 'smc-out hidden' });
    WP_SRC.forEach(function (s) {
      var v = s[1][k];
      if (!v) return;
      y -= v * WP_PX;
      WP_BARS.push('smc1-wp-' + s[0] + k);
      wpHtml += I('smc1-wp-' + s[0] + k, x, y, '<span>' + v + '</span>', { w: WP_BW, h: v * WP_PX, cls: 'smc-seg ' + s[2] + ' hidden' });
    });
    wpHtml += I('smc1-wp-y' + k, x, WP_BASE + 6, f('Year {0}', k + 1), { w: WP_BW, cls: 'smc-cap smc-c hidden' });
  });
  var WP_O = ids('smc1-wp-o', 5), WP_Y = ids('smc1-wp-y', 5);
  var segs = function (p) { return WP_BARS.filter(function (b) { return b.indexOf('smc1-wp-' + p) === 0; }); };
  var WP_ALL = WP_O.concat(WP_Y, WP_BARS, ['smc1-wp-axis', 'smc1-wp-lg', 'smc1-wp-tot', 'smc1-wp-cliff', 'smc1-wp-side', 'smc1-wp-moral']);
  var WP_AX = 'smc1-wp-axis ' + WP_Y.join(' ');
  S.push({
    level: 'core', id: 'sc-who-pays', title: 'Who Pays: Budgets, PPPs and Grants', pillar: 'Business', file: 'who-pays.md',
    tag: 'Grants pay to <b>build</b>; the city pays to <b>run</b>, every year after. Plan for both before you start.',
    code: wp.code,
    html:
      I('smc1-wp-axis', 40, WP_BASE, '', { w: 450, h: 2, cls: 'smc-axis hidden' }) + wpHtml +
      I('smc1-wp-lg', 20, 8, '<i class="smc-sw purple"></i>Grant <i class="smc-sw blue"></i>Partner (PPP) <i class="smc-sw amber"></i>City budget', { w: 470, cls: 'smc-cap hidden' }) +
      tag('smc1-wp-tot', 20, 40, 470, f('5 years: grant {0}% · partner {1}% · city {2}%', WP_PCT(WP_T.grant), WP_PCT(WP_T.part), WP_PCT(WP_T.city)), 'gray') +
      I('smc1-wp-cliff', 228, 200, f('After the grant: city pays {0} every year', WP_CITY[4]), { w: 250, h: 50, cls: 'smc-alert hidden' }) +
      side('smc1-wp-side') +
      moral('smc1-wp-moral', 'Fund the running costs, not just the launch'),
    steps: [
      { line: wp.at('h1', 's1', 's2', 's3', 's4'), say: 'City projects are paid from four pockets: the <b>city budget</b>, <b>national grants</b>, <b>private partners</b> and <b>user fees</b>.', run: function (a) {
        sideSet(a, 'smc1-wp-side', 'Four pockets', ['<b>Budget</b>: decided once a year by the assembly.', '<b>Grants</b>: from national ministries, for set purposes.',
          '<b>PPP</b>: a company invests and earns over a long contract.', '<b>Fees</b>: usually small next to the cost.']);
        paint(a, WP_ALL, WP_AX + ' smc1-wp-side');
      }, wait: 4000 },
      { line: wp.at('h2', 'c1', 'c2'), say: f('Aokawa\'s smart bus stops cost ¥{0} million to build and ¥{1} million a year to run. Five years: <b>¥{2} million</b>.', WP_T.capex, WP_OPEX[4], WP_T.cost), run: function (a) {
        sideSet(a, 'smc1-wp-side', 'Capex and opex', ['<b>Capex</b>: displays, sensors, installation, software build.', '<b>Opex</b>: network, cloud, repairs, staff, licences.',
          'Build cost peaks early; running cost stays.']);
        paint(a, WP_ALL, WP_AX + ' ' + WP_O.join(' ') + ' smc1-wp-side');
      }, wait: 3800 },
      { line: wp.at('s2', 'f1'), say: f('A national <b>grant</b> covers half of the build cost: ¥{0} million in years 1 and 2, then nothing.', WP_T.grant), run: function (a) {
        sideSet(a, 'smc1-wp-side', 'Grants', ['Usually pay for building, not for running.', 'Come with rules: purpose, schedule, reporting, audits.',
          'The city must usually add its own share.']);
        paint(a, WP_ALL, WP_AX + ' ' + WP_O.join(' ') + ' ' + segs('g').join(' ') + ' smc1-wp-lg smc1-wp-side');
        a.flash(segs('g').join(' '));
      }, wait: 3800 },
      { line: wp.at('s3', 'f1'), say: f('A <b>private partner</b> pays a quarter of the build and ¥{0} million a year, in return for selling ads on the stop displays.', WP_PART[4]), run: function (a) {
        sideSet(a, 'smc1-wp-side', 'Public-private partnership', ['The partner invests because it earns from the asset (ads, fees, data services).', 'A long contract shares risk: who pays if ad income falls?',
          'Japan has formal PFI rules for this kind of deal.']);
        paint(a, WP_ALL, WP_AX + ' ' + WP_O.join(' ') + ' ' + segs('g').concat(segs('p')).join(' ') + ' smc1-wp-lg smc1-wp-side');
        a.flash(segs('p').join(' '));
      }, wait: 4000 },
      { line: wp.at('s1', 'f1'), say: f('The <b>city budget</b> fills the gap: ¥{0} million over five years.', WP_T.city), run: function (a) {
        sideSet(a, 'smc1-wp-side', 'City budget', ['Competes with schools, roads and welfare.', 'Approved one year at a time, so multi-year plans need political support.',
          'Debt-financed build costs (municipal bonds) are another route.']);
        paint(a, WP_ALL, WP_AX + ' ' + WP_BARS.join(' ') + ' smc1-wp-lg smc1-wp-side');
        a.flash(segs('c').join(' '));
      }, wait: 3800 },
      { line: wp.at('f1'), say: f('Over five years the city still pays <b>{0}%</b>. The grant, the headline in the press release, is only {1}%.', WP_PCT(WP_T.city), WP_PCT(WP_T.grant)), run: function (a) {
        sideSet(a, 'smc1-wp-side', 'Read the whole period', ['A "half-funded by grant" project is never half-funded over its life.', 'Always show the city share by year.']);
        paint(a, WP_ALL, WP_AX + ' ' + WP_BARS.join(' ') + ' smc1-wp-lg smc1-wp-tot smc1-wp-side');
      }, wait: 3800 },
      { line: wp.at('h3', 'g1', 'g2'), say: f('From year 3 the grant is gone and the city pays ¥{0} million <b>every year</b>. Years 3–10 cost ¥{1} million, more than the build.', WP_CITY[4], WP_LATE), run: function (a) {
        sideSet(a, 'smc1-wp-side', 'The grant cliff', ['Many pilots stop here: built with a grant, switched off when running costs reach the budget.',
          f('Running cost over 8 years ({0}) is larger than the build ({1}).', WP_LATE, WP_T.capex)]);
        paint(a, WP_ALL, WP_AX + ' ' + WP_BARS.join(' ') + ' smc1-wp-lg smc1-wp-cliff smc1-wp-side');
        a.flash('smc1-wp-cliff');
      }, wait: 4200 },
      { line: wp.at('s4', 'g1'), say: 'Ways out: savings that pay the running cost, shared services with nearby towns, partner revenue, and a budget line agreed <b>before</b> the build.', run: function (a) {
        sideSet(a, 'smc1-wp-side', 'Paying for the long run', ['Pick projects that save money (lighting, energy, routes).', 'Share platforms and staff with neighbouring towns.',
          'Write the running budget into the plan before applying for a grant.']);
        paint(a, WP_ALL, WP_AX + ' ' + WP_BARS.join(' ') + ' smc1-wp-lg smc1-wp-cliff smc1-wp-side');
      }, wait: 4000 },
      { line: wp.at('h4', 't1'), say: 'Takeaway: a grant is a start, not a business model. Plan who pays to <b>run</b> it in year 6.', run: function (a) {
        sideSet(a, 'smc1-wp-side', 'Before you sign', ['5-year and 10-year cost, by year.', 'Who pays each line, in writing.', 'What happens if a partner leaves.']);
        paint(a, WP_ALL, WP_AX + ' ' + WP_BARS.join(' ') + ' smc1-wp-lg smc1-wp-tot smc1-wp-side smc1-wp-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. The value chain ======================= */
  /* a ¥100 million contract, split by who receives the money: [label, ¥ million, tone] */
  var VC_SPLIT = [['Devices', 25, 'purple'], ['Network', 10, 'blue'], ['Platform', 20, 'green'], ['Apps', 15, 'amber'], ['Integration & PM', 30, 'red']];
  var VC_TOT = sum(VC_SPLIT.map(function (r) { return r[1]; }));
  if (VC_TOT !== 100 || VC_SPLIT[4][1] !== 30) throw new Error('sc-value-chain: data');
  var vc = notes('sc-value-chain', [
    ['h1', '# Who is in a smart city project'],
    ['p1', 'Device makers: sensors, cameras, meters'],
    ['p2', 'Network operators: mobile, LPWA, fibre'],
    ['p3', 'Platform provider: the city data hub'],
    ['p4', 'App and service providers'],
    ['p5', 'System integrator (SI): builds and joins it'],
    ['p6', 'Data holders: transport, utilities, shops'],
    ['b1', ''],
    ['h2', '# Two flows'],
    ['fd', 'Data flows up from devices to residents'],
    ['fm', 'Money flows down from the city to suppliers'],
    ['b2', ''],
    ['h3', '# A ¥100 million contract (example)'],
    ['sp', 'Devices 25 · network 10 · platform 20 · apps 15 · SI 30'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['t1', 'The city buys outcomes; keep the data rights']
  ]);
  var VC_N = [['Devices', 'sensors · cameras', 'purple'], ['Network', 'mobile · LPWA', 'blue'], ['Platform', 'data hub', 'green'],
    ['Apps', 'Services', 'amber'], ['Residents', 'and businesses', 'gray']];
  var VC_B = ids('smc1-vc-n', 5);
  var VC_DW = ids('smc1-vc-d', 4);
  var VC_MW = ['smc1-vc-m0', 'smc1-vc-m1'];
  var VC_SB = ids('smc1-vc-s', 5);
  var VC_ALL = VC_B.concat(VC_SB, ['smc1-vc-city', 'smc1-vc-si', 'smc1-vc-dh', 'smc1-vc-ld', 'smc1-vc-lm', 'smc1-vc-sc', 'smc1-vc-side', 'smc1-vc-moral']);
  var VC_WALL = VC_DW.concat(VC_MW, ['smc1-vc-dx']);
  var vcSplit = '';
  (function () {
    var x = 20;
    VC_SPLIT.forEach(function (r, k) {
      var w = Math.round(r[1] * 4.6);
      vcSplit += I('smc1-vc-s' + k, x, 330, '<span>' + r[1] + '</span>', { w: w - 2, h: 34, cls: 'smc-seg smc-segh ' + r[2] + ' hidden' });
      x += w;
    });
  })();
  S.push({
    level: 'core', id: 'sc-value-chain', title: 'The Smart City Value Chain', pillar: 'Business', file: 'value-chain.md',
    tag: 'Data flows <b>up</b> from devices to residents; money flows <b>down</b> from the city through an integrator to suppliers.',
    code: vc.code,
    html: svg(VC_DW.map(function (id, k) { return wire(id, 'M ' + (102 + k * 96) + ' 150 L ' + (114 + k * 96) + ' 150', { cls: 'smc-blue' }); }).join('') +
      wire('smc1-vc-m0', 'M 70 62 L 70 82', { cls: 'smc-amber' }) + wire('smc1-vc-m1', 'M 444 114 L 444 37 L 226 37', { cls: 'smc-amber' }) +
      wire('smc1-vc-dx', 'M 300 236 L 262 186', { cls: 'smc-blue dashed', marker: 'none' })) +
      I('smc1-vc-city', 20, 14, bt('City departments', 'owner and buyer'), { w: 200, h: 46, cls: 'smc-box red hidden' }) +
      VC_N.map(function (r, k) { return box('smc1-vc-n' + k, 18 + k * 96, 118, 84, 64, bt(r[0], r[1]), r[2]); }).join('') +
      I('smc1-vc-si', 18, 84, 'System integrator (SI) · builds and joins it all', { w: 372, cls: 'smc-band hidden' }) +
      box('smc1-vc-dh', 250, 236, 170, 50, bt('Data holders', 'buses · power · shops'), 'blue') +
      I('smc1-vc-ld', 20, 196, '→ Data flows up to residents', { w: 220, cls: 'smc-cap hidden' }) +
      I('smc1-vc-lm', 20, 236, '↓ Money flows down from the city; residents pay taxes', { w: 220, cls: 'smc-cap hidden' }) +
      I('smc1-vc-sc', 20, 300, f('Where a ¥{0} million contract goes', VC_TOT), { w: 470, cls: 'smc-cap hidden' }) + vcSplit +
      side('smc1-vc-side') +
      moral('smc1-vc-moral', 'The city buys outcomes; keep the data rights'),
    steps: [
      { line: vc.at('h1', 'p1'), say: 'Start at the bottom: <b>device makers</b> sell sensors, cameras and smart meters. Hardware is a one-off sale plus spares.', run: function (a) {
        sideSet(a, 'smc1-vc-side', 'Device makers', ['Sell hardware, often with a few years of warranty.', 'Margins are thin and products are similar.', 'Many sell a full "platform" too, to lock buyers in.']);
        paint(a, VC_ALL, 'smc1-vc-n0 smc1-vc-side'); wires(a, VC_WALL, '');
      }, wait: 3600 },
      { line: vc.at('p2', 'p3'), say: 'Data needs a <b>network</b> (mobile, LPWA or fibre) and a <b>platform</b> that stores it and serves it through APIs.', run: function (a) {
        sideSet(a, 'smc1-vc-side', 'Network and platform', ['<b>Network</b>: a monthly fee per device or a private network.', '<b>Platform</b>: a yearly licence or cloud fee.', 'Both are <b>recurring</b> income for suppliers, and recurring cost for the city.']);
        paint(a, VC_ALL, 'smc1-vc-n0 smc1-vc-n1 smc1-vc-n2 smc1-vc-side'); wires(a, VC_WALL, 'smc1-vc-d0 smc1-vc-d1');
      }, wait: 3800 },
      { line: vc.at('p4', 'fd'), say: '<b>Apps and services</b> turn data into something residents use: bus times, alerts, reports of broken lights.', run: function (a) {
        sideSet(a, 'smc1-vc-side', 'Apps reach people', ['Only this layer is visible to residents.', 'Often small local firms or startups.', 'Data flows up the chain to here.']);
        paint(a, VC_ALL, VC_B.join(' ') + ' smc1-vc-ld smc1-vc-side'); wires(a, VC_WALL, VC_DW.join(' '));
        a.send('smc1-vc-n0', 'smc1-vc-n4', 'Data');
      }, wait: 3800 },
      { line: vc.at('p6', 'fd'), say: 'Much useful data is not the city\'s: bus operators, power and gas companies, shops. <b>Data holders</b> share it only on agreed terms.', run: function (a) {
        sideSet(a, 'smc1-vc-side', 'Data holders', ['Transport operators, utilities, telecoms, retailers.', 'They ask: what do we get, and who can see our data?', 'Agreements set purpose, format and fees.']);
        paint(a, VC_ALL, VC_B.join(' ') + ' smc1-vc-ld smc1-vc-dh smc1-vc-side'); wires(a, VC_WALL, VC_DW.join(' ') + ' smc1-vc-dx');
      }, wait: 4000 },
      { line: vc.at('p5', 'fm'), say: 'The <b>city</b> is the buyer. It usually signs one contract with a <b>system integrator</b>, which buys from everyone else.', run: function (a) {
        sideSet(a, 'smc1-vc-side', 'The SI as prime contractor', ['One contract is easier for the city to manage.', 'The SI subcontracts devices, network and apps.', 'In Japan, large SIers often lead public projects as prime contractor.']);
        paint(a, VC_ALL, VC_B.join(' ') + ' smc1-vc-city smc1-vc-si smc1-vc-ld smc1-vc-lm smc1-vc-dh smc1-vc-side');
        wires(a, VC_WALL, VC_DW.join(' ') + ' smc1-vc-dx smc1-vc-m0');
      }, wait: 4000 },
      { line: vc.at('h2', 'fd', 'fm'), say: 'Two flows: <b>data up</b> to residents, <b>money down</b> from the city budget, which comes from residents\' taxes.', run: function (a) {
        sideSet(a, 'smc1-vc-side', 'Follow both flows', ['Residents pay (taxes) and benefit (services).', 'Each supplier is paid by the one above it.', 'Data value is created at the top; cost sits at the bottom.']);
        paint(a, VC_ALL, VC_B.join(' ') + ' smc1-vc-city smc1-vc-si smc1-vc-ld smc1-vc-lm smc1-vc-dh smc1-vc-side');
        wires(a, VC_WALL, VC_DW.join(' ') + ' smc1-vc-dx ' + VC_MW.join(' '));
      }, wait: 3800 },
      { line: vc.at('h3', 'sp'), say: f('In a ¥{0} million contract (example), devices get {1} and the SI keeps <b>{2}</b> for design, integration and project management.', VC_TOT, VC_SPLIT[0][1], VC_SPLIT[4][1]), run: function (a) {
        sideSet(a, 'smc1-vc-side', 'Where the money goes', ['Integration and project work is often the largest share.', 'Devices are a smaller part than people expect.', 'Recurring fees (network, platform) come on top every year.']);
        paint(a, VC_ALL, VC_B.join(' ') + ' smc1-vc-city smc1-vc-si smc1-vc-sc ' + VC_SB.join(' ') + ' smc1-vc-side');
        wires(a, VC_WALL, VC_DW.join(' ') + ' ' + VC_MW.join(' '));
      }, wait: 4000 },
      { line: vc.at('p3', 't1'), say: 'The risk: if the contract gives the supplier the data and the API, the city cannot change supplier later. That is <b>lock-in</b>.', run: function (a) {
        sideSet(a, 'smc1-vc-side', 'Protect the city', ['Data belongs to the city; export in open formats.', 'Open, documented APIs as a contract term.', 'Separate contracts for platform and apps where possible.']);
        paint(a, VC_ALL, VC_B.join(' ') + ' smc1-vc-city smc1-vc-si smc1-vc-side');
        wires(a, VC_WALL, VC_DW.join(' ') + ' ' + VC_MW.join(' '));
        tone(a, 'smc1-vc-n2', 'red'); a.flash('smc1-vc-n2');
      }, wait: 4000 },
      { line: vc.at('h4', 't1'), say: 'Takeaway: know who earns at each layer, buy outcomes, and keep the data rights with the city.', run: function (a) {
        tone(a, 'smc1-vc-n2', 'green');
        sideSet(a, 'smc1-vc-side', 'Remember', ['One-off: devices, integration.', 'Recurring: network, platform, apps, repairs.', 'Data rights: written into every contract.']);
        paint(a, VC_ALL, VC_B.join(' ') + ' smc1-vc-city smc1-vc-si smc1-vc-dh smc1-vc-side smc1-vc-moral');
        wires(a, VC_WALL, VC_DW.join(' ') + ' smc1-vc-dx ' + VC_MW.join(' '));
      }, wait: 4000 }
    ]
  });
  /* the lock-in step recolours the platform box; every other step restores it */
  S[S.length - 1].steps.forEach(function (st, k) {
    if (k === 7 || k === 8) return;
    var run = st.run;
    st.run = function (a) { tone(a, 'smc1-vc-n2', 'green'); run(a); };
  });

  /* ======================= 4. Smart streetlights pay back ======================= */
  /* 8,000 lights; watts; hours a year; example price ¥/kWh; maintenance ¥/light/yr; cost ¥/light */
  var SL = { n: 8000, wOld: 120, wLed: 50, dim: 0.3, hours: 4200, price: 30, mOld: 6000, mNew: 2500, unit: 45000, platform: 20 };
  var SL_WNEW = SL.wLed * (1 - SL.dim);
  var SL_KWH_OLD = SL.n * SL.wOld * SL.hours / 1000, SL_KWH_NEW = SL.n * SL_WNEW * SL.hours / 1000;
  var SL_KWH_SAVE = SL_KWH_OLD - SL_KWH_NEW;
  var SL_E = SL_KWH_SAVE * SL.price / 1e6;                       /* ¥ million a year */
  var SL_M = SL.n * (SL.mOld - SL.mNew) / 1e6;
  var SL_SAVE = SL_E + SL_M;
  var SL_COST = SL.n * SL.unit / 1e6 + SL.platform;
  var SL_PAY = SL_COST / SL_SAVE;
  var SL_CITY = SL_SAVE * 0.25;
  var SL_PCT = Math.round(100 * SL_KWH_SAVE / SL_KWH_OLD);
  if (SL_WNEW !== 35 || SL_KWH_OLD !== 4032000 || SL_KWH_NEW !== 1176000 || Math.abs(SL_E - 85.68) > 1e-9 || SL_M !== 28 ||
    Math.abs(SL_SAVE - 113.68) > 1e-9 || SL_COST !== 380 || SL_PAY.toFixed(1) !== '3.3' || SL_PCT !== 71 || SL_CITY.toFixed(0) !== '28') throw new Error('sc-streetlights: data');
  var sl = notes('sc-streetlights', [
    ['h1', '# Smart streetlights · Aokawa (example)'],
    ['n', f('{0} lights, on {1} hours a year', num(SL.n), num(SL.hours))],
    ['w', f('Old lamps {0} W → LED {1} W, dimmed late at night ≈ {2} W', SL.wOld, SL.wLed, SL_WNEW)],
    ['b1', ''],
    ['h2', '# Savings a year'],
    ['e', f('Energy: {0} → {1} kWh (−{2}%)', num(SL_KWH_OLD), num(SL_KWH_NEW), SL_PCT)],
    ['ey', f('At ¥{0}/kWh: ¥{1}M', SL.price, SL_E.toFixed(1))],
    ['m', f('Repairs: remote fault alerts save ¥{0}M', SL_M)],
    ['b2', ''],
    ['h3', '# Business case'],
    ['c', f('Cost ¥{0}M · saves ¥{1}M/yr', SL_COST, SL_SAVE.toFixed(0))],
    ['p', f('Simple payback ≈ {0} years', SL_PAY.toFixed(1))],
    ['es', 'Shared savings: a partner pays, is repaid from savings'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Start with projects that pay for themselves']
  ]);
  var SL_L = ids('smc1-sl-l', 5);
  var SL_ALL = SL_L.concat(['smc1-sl-road', 'smc1-sl-bo', 'smc1-sl-bn', 'smc1-sl-lo', 'smc1-sl-ln', 'smc1-sl-k0', 'smc1-sl-k1', 'smc1-sl-k2', 'smc1-sl-fault',
    'smc1-sl-es', 'smc1-sl-side', 'smc1-sl-moral']);
  var SL_PX = 400 / SL_KWH_OLD;
  var slLamps = function (a, mode) {   /* 0 old, 1 LED, 2 LED dimmed, 3 one faulty */
    SL_L.forEach(function (id, k) {
      a.rm(id, 'smc-old smc-led smc-dim smc-bad');
      a.add(id, mode === 0 ? 'smc-old' : mode === 2 ? 'smc-dim' : (mode === 3 && k === 2) ? 'smc-bad' : 'smc-led');
    });
  };
  S.push({
    level: 'core', id: 'sc-streetlights', title: 'Smart Streetlights: a Project That Pays Back', pillar: 'Business', file: 'streetlights.md',
    tag: 'LED lights with remote control cut energy and repair costs so much that they <b>pay for themselves</b> in a few years.',
    code: sl.code,
    html:
      I('smc1-sl-road', 20, 128, '', { w: 470, h: 10, cls: 'smc-road hidden' }) +
      SL_L.map(function (id, k) { return I(id, 40 + k * 96, 30, '<i></i>', { w: 30, h: 100, cls: 'smc-lamp smc-old hidden' }); }).join('') +
      I('smc1-sl-lo', 20, 160, 'Old lamps · kWh a year', { w: 470, cls: 'smc-cap hidden' }) +
      I('smc1-sl-bo', 20, 182, '<span>' + num(SL_KWH_OLD) + '</span>', { w: Math.round(SL_KWH_OLD * SL_PX), h: 28, cls: 'smc-bar amber hidden' }) +
      I('smc1-sl-ln', 20, 218, 'LED + dimming · kWh a year', { w: 470, cls: 'smc-cap hidden' }) +
      I('smc1-sl-bn', 20, 240, '<span>' + num(SL_KWH_NEW) + '</span>', { w: Math.round(SL_KWH_NEW * SL_PX), h: 28, cls: 'smc-bar green hidden' }) +
      I('smc1-sl-fault', 150, 4, 'Fault alert: lamp 3', { w: 170, cls: 'smc-tag red hidden' }) +
      I('smc1-sl-k0', 20, 284, '<small>Saved a year</small><b>' + f('¥{0}M', SL_SAVE.toFixed(0)) + '</b><i>' + f('energy {0} + repairs {1}', SL_E.toFixed(0), SL_M) + '</i>', { w: 150, cls: 'smc-kpi green hidden' }) +
      I('smc1-sl-k1', 180, 284, '<small>Cost</small><b>' + f('¥{0}M', SL_COST) + '</b><i>' + f('¥{0} per light + platform', num(SL.unit)) + '</i>', { w: 150, cls: 'smc-kpi amber hidden' }) +
      I('smc1-sl-k2', 340, 284, '<small>Payback</small><b>' + f('{0} yrs', SL_PAY.toFixed(1)) + '</b><i>cost ÷ savings</i>', { w: 150, cls: 'smc-kpi blue hidden' }) +
      I('smc1-sl-es', 20, 284, f('Shared savings: the partner pays ¥{0}M and takes 75% of savings for a set term; the city keeps about ¥{1}M a year from day one.', SL_COST, SL_CITY.toFixed(0)), { w: 470, cls: 'smc-tag purple hidden' }) +
      side('smc1-sl-side') +
      moral('smc1-sl-moral', 'Start with projects that pay for themselves'),
    steps: [
      { line: sl.at('h1', 'n', 'w'), say: f('Aokawa has <b>{0}</b> streetlights with old {1} W lamps, on about {2} hours a year.', num(SL.n), SL.wOld, num(SL.hours)), run: function (a) {
        slLamps(a, 0);
        sideSet(a, 'smc1-sl-side', 'Why lighting first', ['Every city owns thousands of lights.', 'Energy and repair costs are known and measured.', 'Savings come back to the same budget.']);
        paint(a, SL_ALL, SL_L.join(' ') + ' smc1-sl-road smc1-sl-side');
      }, wait: 3600 },
      { line: sl.at('e'), say: f('Old lamps use <b>{0} kWh</b> a year: lights × watts × hours ÷ 1,000.', num(SL_KWH_OLD)), run: function (a) {
        slLamps(a, 0);
        sideSet(a, 'smc1-sl-side', 'Energy use', [f('{0} × {1} W × {2} h ÷ 1,000', num(SL.n), SL.wOld, num(SL.hours)), f('= {0} kWh', num(SL_KWH_OLD))]);
        paint(a, SL_ALL, SL_L.join(' ') + ' smc1-sl-road smc1-sl-lo smc1-sl-bo smc1-sl-side');
      }, wait: 3600 },
      { line: sl.at('w'), say: f('LED lamps give the same light at <b>{0} W</b>. Each lamp gets a small controller on the network.', SL.wLed), run: function (a) {
        slLamps(a, 1);
        sideSet(a, 'smc1-sl-side', 'LED + controller', ['LEDs use less than half the power and last much longer.', 'A controller per lamp reports status and takes commands.', 'This is what makes the light "smart".']);
        paint(a, SL_ALL, SL_L.join(' ') + ' smc1-sl-road smc1-sl-lo smc1-sl-bo smc1-sl-side');
      }, wait: 3600 },
      { line: sl.at('w', 'e'), say: f('Late at night, when streets are empty, lamps dim by {0}%. Average power ≈ {1} W; energy falls <b>{2}%</b>.', SL.dim * 100, SL_WNEW, SL_PCT), run: function (a) {
        slLamps(a, 2);
        sideSet(a, 'smc1-sl-side', 'Dimming by schedule', ['Full light in the evening, dimmed after midnight.', 'Some cities brighten again when motion is detected.', 'Safety rules set the minimum light level.']);
        paint(a, SL_ALL, SL_L.join(' ') + ' smc1-sl-road smc1-sl-lo smc1-sl-bo smc1-sl-ln smc1-sl-bn smc1-sl-side');
      }, wait: 3800 },
      { line: sl.at('ey'), say: f('At an example price of ¥{0}/kWh, that saves <b>¥{1} million</b> a year in electricity.', SL.price, SL_E.toFixed(1)), run: function (a) {
        slLamps(a, 2);
        sideSet(a, 'smc1-sl-side', 'Energy saving', [f('{0} kWh saved', num(SL_KWH_SAVE)), f('× ¥{0} = ¥{1}M a year', SL.price, SL_E.toFixed(1)), 'Electricity prices change, so test a low and a high price.']);
        paint(a, SL_ALL, SL_L.join(' ') + ' smc1-sl-road smc1-sl-lo smc1-sl-bo smc1-sl-ln smc1-sl-bn smc1-sl-side');
      }, wait: 3800 },
      { line: sl.at('m'), say: f('A lamp that fails <b>reports itself</b>. No night patrols, fewer truck trips: repairs fall from ¥{0} to ¥{1} per light, saving ¥{2} million.', num(SL.mOld), num(SL.mNew), SL_M), run: function (a) {
        slLamps(a, 3);
        sideSet(a, 'smc1-sl-side', 'Remote fault alerts', ['Before: patrols at night and resident phone calls.', 'After: the lamp reports a fault and its location.', 'Crews plan one trip for several repairs.']);
        paint(a, SL_ALL, SL_L.join(' ') + ' smc1-sl-road smc1-sl-fault smc1-sl-lo smc1-sl-bo smc1-sl-ln smc1-sl-bn smc1-sl-side');
        a.flash('smc1-sl-l2 smc1-sl-fault');
      }, wait: 4000 },
      { line: sl.at('h3', 'c', 'p'), say: f('Cost ¥{0} million, savings ¥{1} million a year: the project pays back in about <b>{2} years</b>.', SL_COST, SL_SAVE.toFixed(0), SL_PAY.toFixed(1)), run: function (a) {
        slLamps(a, 2);
        sideSet(a, 'smc1-sl-side', 'Simple payback', ['Payback = cost ÷ yearly savings.', 'LEDs last well beyond the payback period.', 'A full case also counts financing cost and price changes.']);
        paint(a, SL_ALL, SL_L.join(' ') + ' smc1-sl-road smc1-sl-lo smc1-sl-bo smc1-sl-ln smc1-sl-bn smc1-sl-k0 smc1-sl-k1 smc1-sl-k2 smc1-sl-side');
        a.flash('smc1-sl-k2');
      }, wait: 4000 },
      { line: sl.at('es'), say: 'No money to build it? Under <b>shared savings</b>, a partner pays the cost and is repaid from the savings over a set term.', run: function (a) {
        slLamps(a, 2);
        sideSet(a, 'smc1-sl-side', 'Shared savings (ESCO style)', ['No up-front cost for the city.', 'The partner carries the risk that savings fall short.', 'After the term, all savings stay with the city.']);
        paint(a, SL_ALL, SL_L.join(' ') + ' smc1-sl-road smc1-sl-lo smc1-sl-bo smc1-sl-ln smc1-sl-bn smc1-sl-es smc1-sl-side');
      }, wait: 4200 },
      { line: sl.at('h4', 't1'), say: 'Takeaway: start with projects that pay for themselves. The lamp network can later carry other sensors.', run: function (a) {
        slLamps(a, 2);
        sideSet(a, 'smc1-sl-side', 'A first step', ['Savings fund the running cost.', 'Poles and power become a base for other sensors.', 'Cameras on poles need extra care: see the privacy lesson.']);
        paint(a, SL_ALL, SL_L.join(' ') + ' smc1-sl-road smc1-sl-lo smc1-sl-bo smc1-sl-ln smc1-sl-bn smc1-sl-k0 smc1-sl-k1 smc1-sl-k2 smc1-sl-side smc1-sl-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sc-what-is': {
      facts: [['Smart city', 'A city that uses data and connected technology to improve services, judged by outcomes'], ['Service owner', 'The department that runs the service and answers for its results'],
        ['Tech-first', 'Buying devices first and looking for a use later'], ['Problem-first', 'Starting from a resident need and working down to data and devices']],
      pitfalls: ['Reporting the number of sensors installed as success.', 'Pilots with no owner: they end when the budget or the champion leaves.', 'Collecting data "just in case": it costs money and raises privacy risk.'],
      uses: ['Writing a project charter that starts with the resident problem and a measurable outcome.', 'Reviewing a vendor proposal by asking which service and owner each device serves.'],
      interview: [{ q: 'How would you tell a good smart city project from a showcase?', a: 'A good one names a resident problem, a department that owns the service, the minimum data it needs, and a measurable outcome with a baseline. A showcase leads with devices and dashboards and cannot say what changed for residents.' }]
    },
    'sc-who-pays': {
      facts: [['Capex / opex', 'One-off build cost / yearly running cost'], ['Grant', 'National money for a set purpose, usually for building, with reporting rules'],
        ['PPP / PFI', 'Public-private partnership: a company invests and earns over a long contract; PFI is Japan\'s formal scheme for it'], ['Grant cliff', 'The year the grant ends and running costs fall on the city budget']],
      pitfalls: ['Showing only the grant share in the plan.', 'No running budget agreed before the build.', 'PPP contracts that leave the city with the risk if partner revenue falls.'],
      uses: ['A 10-year cost table by year and by payer, attached to every grant application.', 'Sharing a platform and its staff across neighbouring towns to cut running cost.'],
      interview: [{ q: 'A mayor wants a grant-funded pilot next year. What do you ask?', a: 'What it costs to run after the grant, who pays that from which budget, what result would justify keeping it, and what happens to the equipment and data if it is stopped.' }]
    },
    'sc-value-chain': {
      facts: [['System integrator (SI)', 'Designs, builds and joins the parts; often the prime contractor'], ['Platform provider', 'Runs the data hub: storage, APIs, access control'],
        ['Data holder', 'An organisation whose data the city wants: transport, utilities, shops'], ['Lock-in', 'When changing supplier is too costly because data or interfaces are closed']],
      pitfalls: ['Contracts that do not say who owns the data.', 'One contract for everything, with no way to replace a part.', 'Forgetting recurring fees: network, licences, cloud.'],
      uses: ['Mapping every supplier and the money and data each one receives before a procurement.', 'Writing data ownership, export formats and open APIs into the tender.'],
      interview: [{ q: 'Why do cities worry about lock-in more than companies do?', a: 'Public procurement is slow and contracts are long, so changing supplier is hard; and residents\' data and services must outlive any one vendor. Open APIs, data export rights and split contracts reduce the risk.' }]
    },
    'sc-streetlights': {
      facts: [['Energy (kWh)', 'Lights × watts × hours ÷ 1,000'], ['Simple payback', 'Cost ÷ yearly savings'], ['Shared savings (ESCO)', 'A partner pays the upgrade and is repaid from the savings'],
        ['Remote monitoring', 'Each lamp reports faults and accepts dimming commands']],
      pitfalls: ['Using one electricity price; test a range.', 'Dimming below safe light levels on roads and crossings.', 'Forgetting the running cost of the network and platform.'],
      uses: ['LED retrofits are among the most common first projects for cities.', 'Using poles and power as mounting points for later sensors.'],
      interview: [{ q: 'Why is street lighting a popular first smart city project?', a: 'Costs and savings are easy to measure, the city owns the assets, savings return to the same budget, and the controller network can later support other services.' }]
    }
  });
})();
