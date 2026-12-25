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
    '# Underwriting',
    'Decide: accept the risk? at what price? on what terms?',
    '',
    '# Rating factors (motor example)',
    'Base premium × age factor × mileage factor × no-claims discount',
    '',
    '# Worked prices',
    'Low-risk driver: discounts bring the price down',
    'Young, high-mileage driver: factors push it up',
    '',
    '# Referral rules',
    'Many recent claims → refer to a human underwriter',
    '',
    '# Four outcomes',
    'Accept · accept with loading · accept with exclusion · decline',
    '',
    '# Life underwriting',
    'Health questions (告知 kokuchi: duty of disclosure)',
    'Smoker: loading; past illness: exclusion or decline',
    '',
    '# Automation',
    'Rules engine accepts most simple cases straight through',
    '',
    '# Takeaway',
    'Price each risk fairly, or the pool attracts the bad risks'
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
    return hd(p[0]) + '<div class="field"><i>' + 'Age' + '</i><b>' + p[1] + '</b></div>' +
      '<div class="field"><i>' + 'Mileage' + '</i><b>' + (p[2] === 'high' ? 'High' : 'Low') + '</b></div>' +
      '<div class="field"><i>' + 'Claims (3 yrs)' + '</i><b>' + p[3] + '</b></div>' +
      '<div class="field"><i>' + 'No-claims discount' + '</i><b>' + (p[4] ? 'Yes' : 'No') + '</b></div>';
  };
  var UW_OUT = [['Accept', 'Standard price', 'green'], ['Accept + loading', 'Higher price', 'amber'], ['Accept + exclusion', 'Part not covered', 'purple'], ['Decline', 'Or postpone', 'red']];
  var UW_FD = [['Applications', UW_FLOW.apps, 'blue'], ['Auto-accepted', UW_FLOW.auto, 'green'], ['Referred to a person', UW_FLOW.refer, 'amber'], ['Auto-declined', UW_FLOW.autoDecl, 'red']];
  var UW_FPX = 0.3;
  var uwApp = function (a, hl) { mark(a, UW_A, hl, 'glow'); };
  S.push({
    level: 'mid', id: 'underwriting', title: 'Underwriting and Rating', pillar: 'Underwriting', file: 'underwriting.md',
    tag: 'Underwriting decides <b>whether</b> to accept a risk, at <b>what price</b> and on <b>what terms</b>.',
    code: uwCode.join('\n'),
    html:
      UW_APP.map(function (p, k) { return I('isr2-a-p' + k, 20 + k * 172, 20, uwCard(p, k), { w: 162, cls: 'card blue hidden' }); }).join('') +
      I('isr2-a-tbl', 20, 205, hd('Kaede motor rating · base ' + yen(UW_BASE)) +
        '<table class="isr2-tbl"><tr><th>' + 'Factor' + '</th><th>' + 'Condition' + '</th><th class="isr2-n">' + 'Multiplier' + '</th></tr>' +
        '<tr><td>' + 'Age' + '</td><td>' + 'Under 26' + '</td><td class="isr2-n">×' + UW_F.young + '</td></tr>' +
        '<tr><td>' + 'Mileage' + '</td><td>' + 'Over 10,000 km a year' + '</td><td class="isr2-n">×' + UW_F.high + '</td></tr>' +
        '<tr><td>' + 'No-claims discount' + '</td><td>' + 'Several years without claims' + '</td><td class="isr2-n">×' + UW_F.ncd + '</td></tr></table>', { w: 505, cls: 'card gray hidden' }) +
      I('isr2-a-calc', 20, 205, '', { w: 505, cls: 'card green hidden' }) +
      UW_OUT.map(function (o, k) { return I('isr2-a-o' + k, 20 + k * 127, 320, '<b>' + o[0] + '</b><small>' + o[1] + '</small>', { w: 118, h: 62, cls: 'isr2-node ' + o[2] + ' hidden' }); }).join('') +
      I('isr2-a-life', 20, 20, '', { w: 505, cls: 'card purple hidden' }) +
      UW_FD.map(function (r, k) {
        return I('isr2-a-fl' + k, 20, 214 + k * 40, r[0], { w: 170, cls: 'isr2-bl isr2-r hidden' }) +
          I('isr2-a-fb' + k, 200, 208 + k * 40, '<span class="isr2-bl">' + num(r[1]) + '</span>', { w: Math.max(44, Math.round(r[1] * UW_FPX)), h: 28, cls: 'isr2-bar ' + r[2] + ' hidden', style: 'padding:5px 6px' });
      }).join('') +
      I('isr2-a-side', 540, 20, '', { w: 240, cls: 'card gray isr2-side hidden' }) +
      moral('isr2-a-moral', 0, 400, 800, 'Fair prices for each risk keep the pool healthy'),
    steps: [
      { line: uwAt('# Underwriting', 'Decide:'), say: 'Three drivers apply to Kaede General. <b>Underwriting</b> decides whether to accept each one, at what price and on what terms.', run: function (a) {
        side(a, 'isr2-a-side', 'The underwriter’s job', ['Collect facts about the risk.', 'Compare them with the insurer’s <b>appetite</b> and rules.', 'Decide: accept, price, terms, or decline.']);
        paint(a, UW_ALL, UW_A.join(' ') + ' isr2-a-side'); uwApp(a, []);
      }, wait: 3800 },
      { line: uwAt('# Rating factors', 'Base premium ×'), say: 'Motor prices start from a <b>base premium</b> and multiply by <b>rating factors</b> that predict claims.', run: function (a) {
        side(a, 'isr2-a-side', 'Rating factors', ['Each factor comes from claims data: young drivers and high mileage mean more claims.', 'A <b>no-claims discount</b> rewards careful drivers.', 'Factors must be fair and allowed by regulation.']);
        paint(a, UW_ALL, UW_A.join(' ') + ' isr2-a-tbl isr2-a-side'); uwApp(a, []);
      }, wait: 4000 },
      { line: uwAt('# Worked prices', 'Low-risk driver'), say: f('Ren, 45, low mileage, with a no-claims discount: {0} × {1} = <b>{2}</b>.', yen(UW_BASE), UW_F.ncd, yen(UW_P[0])), run: function (a) {
        a.text('isr2-a-calc', hd('Ren Ito') + '<div class="field"><i>' + f('{0} × 1.0 (age) × 1.0 (mileage) × {1} (discount)', yen(UW_BASE), UW_F.ncd) + '</i><b>' + yen(UW_P[0]) + '</b></div>');
        side(a, 'isr2-a-side', 'Low risk', ['Long record without claims.', 'Price falls well below the base.', 'This is the customer competitors want too.']);
        paint(a, UW_ALL, UW_A.join(' ') + ' isr2-a-calc isr2-a-side'); uwApp(a, ['isr2-a-p0']);
      }, wait: 4000 },
      { line: uwAt('Young, high-mileage'), say: f('Yui, 22, high mileage: {0} × {1} × {2} = <b>{3}</b>, three times Ren’s price.', yen(UW_BASE), UW_F.young, UW_F.high, yen(UW_P[1])), run: function (a) {
        a.text('isr2-a-calc', hd('Yui Kato') + '<div class="field"><i>' + f('{0} × {1} (age) × {2} (mileage) × 1.0', yen(UW_BASE), UW_F.young, UW_F.high) + '</i><b>' + yen(UW_P[1]) + '</b></div>');
        side(a, 'isr2-a-side', 'Higher risk, higher price', ['Young drivers have more accidents on average.', 'Charging everyone ¥60,000 would make Ren pay for Yui, and Ren would leave.']);
        paint(a, UW_ALL, UW_A.join(' ') + ' isr2-a-calc isr2-a-side'); uwApp(a, ['isr2-a-p1']);
      }, wait: 4200 },
      { line: uwAt('# Referral rules', 'Many recent claims'), say: f('Daichi had 3 claims in 3 years: a <b>referral rule</b> sends him to a human underwriter, who adds a 30% loading: <b>{0}</b>.', yen(UW_PC)), run: function (a) {
        a.text('isr2-a-calc', hd('Daichi Abe · referred') + '<div class="field"><i>' + f('{0} × {1} (loading for claims history)', yen(UW_P[2]), UW_F.load) + '</i><b>' + yen(UW_PC) + '</b></div>' +
          '<div class="field"><i>' + 'Deductible raised to' + '</i><b>' + yen(100000) + '</b></div>');
        side(a, 'isr2-a-side', 'Referral', ['Rules catch cases the price list cannot judge.', 'The underwriter looks at <b>why</b> the claims happened.', 'Terms, not only price: a higher deductible keeps him careful.']);
        paint(a, UW_ALL, UW_A.join(' ') + ' isr2-a-calc isr2-a-side'); uwApp(a, ['isr2-a-p2']);
      }, wait: 4400 },
      { line: uwAt('# Four outcomes', 'Accept ·'), say: 'Every case ends in one of <b>four outcomes</b>: accept, accept with a loading, accept with an exclusion, or decline.', run: function (a) {
        side(a, 'isr2-a-side', 'Four outcomes', ['<b>Loading</b>: an extra charge for extra risk.', '<b>Exclusion</b>: one known risk is left out.', '<b>Decline</b>: outside the appetite, or postpone and look again later.']);
        paint(a, UW_ALL, UW_A.join(' ') + ' ' + UW_O.join(' ') + ' isr2-a-side'); uwApp(a, []);
      }, wait: 4000 },
      { line: uwAt('# Life underwriting', 'Health questions', 'Smoker:'), say: f('Life underwriting uses <b>health questions</b>. At Hoshi Mutual, a 40-year-old smoker pays a 50% loading: {0} instead of {1}.', yen(UW_LIFE.std * UW_LIFE.smoke), yen(UW_LIFE.std)), run: function (a) {
        a.text('isr2-a-life', hd('Hoshi Mutual Life · term life, age 40') +
          '<div class="field"><i>' + 'Standard price' + '</i><b>' + yen(UW_LIFE.std) + '</b></div>' +
          '<div class="field"><i>' + 'Smoker (+50% loading)' + '</i><b>' + yen(UW_LIFE.std * UW_LIFE.smoke) + '</b></div>' +
          li('<b>告知 kokuchi</b>: the applicant must answer the health questions truthfully. Hiding a known illness can let the insurer cancel the contract.') +
          li('A past back operation: the medical rider may <b>exclude</b> back treatment.'));
        side(a, 'isr2-a-side', 'Life is different', ['The contract lasts decades and cannot be re-priced each year.', 'So selection at the start matters even more.', 'Larger sums may need a medical exam.']);
        paint(a, UW_ALL, 'isr2-a-life ' + UW_O.join(' ') + ' isr2-a-side'); uwApp(a, []);
      }, wait: 4600 },
      { line: uwAt('# Automation', 'Rules engine'), say: f('A <b>rules engine</b> accepts {0} of {1} applications straight through; {2} go to a person, {3} are declined automatically.', num(UW_FLOW.auto), num(UW_FLOW.apps), UW_FLOW.refer, UW_FLOW.autoDecl), run: function (a) {
        a.text('isr2-a-life', hd('Kaede · one month of motor applications') + li('Simple cases get a price in seconds, on the agent’s screen.') + li(f('Underwriters spend their time on the {0} referred cases; {1} of them are accepted, many with loadings.', UW_FLOW.refer, UW_FLOW.referAcc)) +
          li(f('Total accepted: {0} of {1} ({2}%).', UW_ACC, num(UW_FLOW.apps), Math.round(100 * UW_ACC / UW_FLOW.apps))));
        side(a, 'isr2-a-side', 'Straight-through processing', ['<b>STP</b>: no human touch.', 'Rules must be tested and versioned like code.', 'Watch the loss ratio of auto-accepted business.']);
        paint(a, UW_ALL, 'isr2-a-life ' + UW_FB.join(' ') + ' ' + UW_FL.join(' ') + ' isr2-a-side'); uwApp(a, []);
      }, wait: 4600 },
      { line: uwAt('# Takeaway', 'Price each risk'), say: 'Underwriting keeps the pool <b>healthy</b>: fair prices for good risks, loadings or terms for poor ones.', run: function (a) {
        side(a, 'isr2-a-side', 'Remember', ['Rating factors set the price; rules decide who needs a person.', 'Four outcomes: accept, load, exclude, decline.', 'Life underwriting relies on honest disclosure.']);
        paint(a, UW_ALL, UW_A.join(' ') + ' ' + UW_O.join(' ') + ' isr2-a-side isr2-a-moral'); uwApp(a, []);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Policy lifecycle and core systems ======================= */
  var paCode = [
    '# Policy lifecycle',
    'Quote → Bind → Issue → Mid-term change → Renewal',
    'Or it ends: lapse (unpaid) or cancel',
    '',
    '# Mid-term change (endorsement)',
    'Extra premium = (new − old annual) × months left ÷ 12',
    '',
    '# Renewal and lapse',
    'Renewal notice before expiry; lapse after the grace period',
    '',
    '# Core systems',
    'Channels: agent portal, web and app, call centre',
    'Integration layer (APIs)',
    'Rating engine · Policy admin system (PAS) · Billing',
    'Claims · Customer master · Reinsurance',
    'Data warehouse → reports, actuarial, regulators',
    '',
    '# Legacy',
    'Many long-established insurers still run core systems on mainframes',
    'Modernise around the core with APIs, then replace in steps',
    '',
    '# Takeaway',
    'The policy record is the single source of truth'
  ];
  var paAt = finder('policy-admin', paCode);
  var PA = [['Quote', 'Price it', 'blue'], ['Bind', 'Customer agrees', 'blue'], ['Issue', 'Policy + certificate', 'green'], ['Change', 'Endorsement', 'amber'], ['Renewal', 'Next year', 'purple']];
  var PA_N = ids('isr2-b-n', 5), PA_W = ids('isr2-b-w', 4);
  /* endorsement: Ren adds his son as a driver with 6 months left */
  var PA_E = { old: 36000, neu: 72000, left: 6 };
  var PA_EXTRA = (PA_E.neu - PA_E.old) * PA_E.left / 12;
  if (PA_EXTRA !== 18000) throw new Error('policy-admin: data');
  /* architecture boxes: [id, x, y, w, h, title, sub, tone] */
  var PA_AR = [
    ['isr2-b-c0', 20, 20, 155, 46, 'Agent portal', 'Agencies, dealers', 'blue'],
    ['isr2-b-c1', 195, 20, 155, 46, 'Web and app', 'Customers', 'blue'],
    ['isr2-b-c2', 370, 20, 155, 46, 'Call centre', 'Service, claims', 'blue'],
    ['isr2-b-api', 20, 96, 505, 38, 'Integration layer (APIs)', '', 'gray'],
    ['isr2-b-r', 20, 164, 155, 54, 'Rating engine', 'Prices, rules', 'amber'],
    ['isr2-b-pas', 195, 164, 155, 54, 'Policy admin (PAS)', 'The policy record', 'purple'],
    ['isr2-b-bil', 370, 164, 155, 54, 'Billing', 'Collect, refund', 'green'],
    ['isr2-b-clm', 20, 250, 155, 54, 'Claims system', 'FNOL to payment', 'red'],
    ['isr2-b-cus', 195, 250, 155, 54, 'Customer master', 'One view of a party', 'gray'],
    ['isr2-b-re', 370, 250, 155, 54, 'Reinsurance', 'Cessions, recoveries', 'purple'],
    ['isr2-b-dw', 20, 336, 505, 44, 'Data warehouse', 'Reports · actuarial · regulator returns', 'gray']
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
    level: 'mid', id: 'policy-admin', title: 'Policy Lifecycle and Core Systems', pillar: 'Operations', file: 'policy-admin.md',
    tag: 'A policy moves from <b>quote</b> to <b>renewal</b>; the policy admin system keeps the record that every other system reads.',
    code: paCode.join('\n'),
    html: svg(PA_W.map(function (w, k) { var x = 20 + k * 102 + 92; return wire(w, 'M ' + x + ' 65 L ' + (x + 10) + ' 65', {}); }).join('') +
      wire('isr2-b-wl', 'M 474 100 L 400 140', {}) + wire('isr2-b-wc', 'M 474 100 L 474 140', {}) +
      PA_AW.map(function (w) { return wire(w[0], w[1], {}); }).join('')) +
      PA.map(function (s, k) { return I('isr2-b-n' + k, 20 + k * 102, 30, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 92, h: 70, cls: 'isr2-node ' + s[2] + ' hidden' }); }).join('') +
      I('isr2-b-lapse', 330, 142, '<b>' + 'Lapse' + '</b><small>' + 'Unpaid' + '</small>', { w: 90, h: 50, cls: 'isr2-node red hidden' }) +
      I('isr2-b-cancel', 432, 142, '<b>' + 'Cancel' + '</b><small>' + 'Refund unused part' + '</small>', { w: 92, h: 50, cls: 'isr2-node gray hidden' }) +
      I('isr2-b-calc', 20, 215, '', { w: 505, cls: 'card blue hidden' }) +
      PA_AR.map(function (b) { return I(b[0], b[1], b[2], '<b>' + b[5] + '</b>' + (b[6] ? '<small>' + b[6] + '</small>' : ''), { w: b[3], h: b[4], cls: 'isr2-node ' + b[7] + ' hidden' }); }).join('') +
      I('isr2-b-side', 540, 20, '', { w: 240, cls: 'card gray isr2-side hidden' }) +
      moral('isr2-b-moral', 0, 400, 800, 'One policy record, read by every system'),
    steps: [
      { line: paAt('# Policy lifecycle', 'Quote →'), say: 'It starts with a <b>quote</b>: the agent enters Ren’s details and the rating engine returns a price.', run: function (a) {
        a.text('isr2-b-calc', hd('Quote · Ren Ito') + '<div class="field"><i>' + 'Motor, 1 year from 1 April' + '</i><b>' + yen(PA_E.old) + '</b></div>' + li('A quote is an offer, valid for a short time. Nothing is covered yet.'));
        side(a, 'isr2-b-side', 'Quote', ['Most quotes never become policies.', 'The <b>quote-to-bind</b> rate shows how competitive the price and the sales process are.']);
        paint(a, PA_ALL, PA_N.join(' ') + ' isr2-b-calc isr2-b-side'); wires(a, PA_ALLW, PA_W.join(' ')); mark(a, PA_N, ['isr2-b-n0'], 'isr2-on');
      }, wait: 3800 },
      { line: paAt('Quote →'), say: 'Ren accepts: the policy is <b>bound</b> (cover starts) and <b>issued</b> with its documents and the first bill.', run: function (a) {
        a.text('isr2-b-calc', hd('Bind and issue') + li('<b>Bind</b>: the customer agrees and cover is confirmed from the start date.') + li('<b>Issue</b>: a policy number, the wording, a certificate, and a payment plan (yearly or monthly).'));
        side(a, 'isr2-b-side', 'The policy record', ['Who is insured, what is covered, the limits, the premium, the dates.', 'Claims, billing and reinsurance all read this record.']);
        paint(a, PA_ALL, PA_N.join(' ') + ' isr2-b-calc isr2-b-side'); wires(a, PA_ALLW, PA_W.join(' ')); mark(a, PA_N, ['isr2-b-n1', 'isr2-b-n2'], 'isr2-on');
      }, wait: 3800 },
      { line: paAt('# Mid-term change', 'Extra premium ='), say: f('Mid-year Ren adds his son as a driver. The annual price becomes {0}, so with {1} months left he pays <b>{2}</b> extra.', yen(PA_E.neu), PA_E.left, yen(PA_EXTRA)), run: function (a) {
        a.text('isr2-b-calc', hd('Endorsement (mid-term change)') + '<div class="field"><i>' + f('({0} − {1}) × {2} ÷ 12', yen(PA_E.neu), yen(PA_E.old), PA_E.left) + '</i><b>' + yen(PA_EXTRA) + '</b></div>' +
          li('Every change creates a new <b>version</b> of the policy, with its own effective date.'));
        side(a, 'isr2-b-side', 'Endorsements', ['New car, new address, a new driver.', 'The system must answer: what was covered <b>on the date of the accident</b>?']);
        paint(a, PA_ALL, PA_N.join(' ') + ' isr2-b-calc isr2-b-side'); wires(a, PA_ALLW, PA_W.join(' ')); mark(a, PA_N, ['isr2-b-n3'], 'isr2-on');
      }, wait: 4400 },
      { line: paAt('# Renewal and lapse', 'Renewal notice', 'Or it ends'), say: 'Before expiry a <b>renewal</b> offer goes out. If the premium is not paid after the grace period, the policy <b>lapses</b>; a customer can also <b>cancel</b>.', run: function (a) {
        a.text('isr2-b-calc', hd('End of the year') + li('<b>Renewal</b>: re-rate with this year’s data, send the offer, collect the premium.') + li('<b>Lapse</b>: unpaid premium after the grace period ends the cover.') + li('<b>Cancel</b>: the customer ends it early and gets back the unused part, as the terms say.'));
        side(a, 'isr2-b-side', 'Keeping customers', ['Renewals are the cheapest business an insurer writes.', '<b>Retention rate</b> = renewed ÷ due for renewal.']);
        paint(a, PA_ALL, PA_N.join(' ') + ' isr2-b-lapse isr2-b-cancel isr2-b-calc isr2-b-side'); wires(a, PA_ALLW, PA_W.join(' ') + ' isr2-b-wl isr2-b-wc'); mark(a, PA_N, ['isr2-b-n4'], 'isr2-on');
      }, wait: 4400 },
      { line: paAt('# Core systems', 'Channels:', 'Integration layer'), say: 'Now the systems behind it. <b>Channels</b> (agents, web, call centre) talk to the core through an <b>integration layer</b> of APIs.', run: function (a) {
        var v = paArch(a, 1);
        side(a, 'isr2-b-side', 'A sample architecture', ['Channels change often; the core should not have to.', 'The integration layer hides the core behind stable APIs.']);
        paint(a, PA_ALL, v.on + ' isr2-b-side'); wires(a, PA_ALLW, v.w); mark(a, PA_AID, [], 'isr2-on');
      }, wait: 4000 },
      { line: paAt('Rating engine ·'), say: 'At the core: the <b>rating engine</b> prices, the <b>policy admin system</b> (PAS) keeps the record, and <b>billing</b> collects the money.', run: function (a) {
        var v = paArch(a, 2);
        side(a, 'isr2-b-side', 'The core trio', ['<b>PAS</b>: products, policies, versions, renewals.', '<b>Rating</b>: often a separate engine, so pricing can change quickly.', '<b>Billing</b>: instalments, bank transfers, refunds.']);
        paint(a, PA_ALL, v.on + ' isr2-b-side'); wires(a, PA_ALLW, v.w); mark(a, PA_AID, ['isr2-b-pas'], 'isr2-on');
        a.send('isr2-b-c0', 'isr2-b-pas', 'quote');
      }, wait: 4200 },
      { line: paAt('Claims · Customer', 'Data warehouse →'), say: '<b>Claims</b>, the <b>customer master</b> and <b>reinsurance</b> read the policy record; a <b>data warehouse</b> feeds reports, actuaries and regulators.', run: function (a) {
        var v = paArch(a, 3);
        side(a, 'isr2-b-side', 'Data flows', ['Claims checks cover on the loss date.', 'Reinsurance works out what share of each policy is ceded.', 'Actuaries price and reserve from the warehouse.']);
        paint(a, PA_ALL, v.on + ' isr2-b-side'); wires(a, PA_ALLW, v.w); mark(a, PA_AID, ['isr2-b-pas'], 'isr2-on');
        a.send('isr2-b-pas', 'isr2-b-dw', 'nightly');
      }, wait: 4400 },
      { line: paAt('# Legacy', 'Many long-established', 'Modernise around'), say: 'Many long-established insurers still run the core on <b>mainframes</b>. A common path: wrap it with APIs, then replace it <b>step by step</b>.', run: function (a) {
        var v = paArch(a, 3);
        side(a, 'isr2-b-side', 'Modernisation', ['Decades of products live in the old PAS.', 'A big-bang replacement is risky; migrate product by product.', 'Keep the policy history: claims may arrive years later.']);
        paint(a, PA_ALL, v.on + ' isr2-b-side'); wires(a, PA_ALLW, v.w); mark(a, PA_AID, ['isr2-b-pas', 'isr2-b-api'], 'isr2-on');
      }, wait: 4400 },
      { line: paAt('# Takeaway', 'The policy record is'), say: 'Every system reads the <b>policy record</b>: keep it right, versioned and easy to reach.', run: function (a) {
        var v = paArch(a, 3);
        side(a, 'isr2-b-side', 'Remember', ['Quote → bind → issue → change → renew; or lapse and cancel.', 'Mid-term changes are pro-rata.', 'PAS at the centre; channels and data around it.']);
        paint(a, PA_ALL, v.on + ' isr2-b-side isr2-b-moral'); wires(a, PA_ALLW, v.w); mark(a, PA_AID, ['isr2-b-pas'], 'isr2-on');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. The claims process ======================= */
  var clCode = [
    '# Claims process',
    'FNOL → Triage → Assess → Reserve → Settle → Close',
    '',
    '# FNOL (first notice of loss)',
    'The customer reports: app, phone, agent',
    '',
    '# Triage',
    'Simple → fast track · complex → adjuster · suspicious → SIU',
    '',
    '# Assess and reserve',
    'Estimate the cost; set the case reserve, update it as facts arrive',
    '',
    '# Settle and close',
    'Pay = agreed cost − deductible',
    'Recover from the party at fault (subrogation)',
    'Japan motor: the insurer negotiates for the insured (示談代行)',
    '',
    '# Reserves',
    'Case reserves: known claims, not yet paid',
    'IBNR: incurred but not yet reported',
    '',
    '# Metrics',
    'Cycle time, straight-through rate, customer satisfaction',
    '',
    '# Takeaway',
    'Claims is the promise kept: fast, fair and well reserved'
  ];
  var clAt = finder('claims-process', clCode);
  var CL = [['FNOL', 'Report', 'blue'], ['Triage', 'Route', 'purple'], ['Assess', 'Estimate', 'amber'], ['Reserve', 'Set aside', 'gray'], ['Settle', 'Pay', 'green'], ['Close', 'Recover', 'gray']];
  var CL_N = ids('isr2-c-n', 6), CL_W = ids('isr2-c-w', 5);
  /* Hana Mori's claim, ¥ */
  var CL_C = { init: 300000, est: 480000, ded: 50000 };
  var CL_PAY = CL_C.est - CL_C.ded;
  /* reserve on day 0, 3, 10, 20 (after payment) */
  var CL_RES = [[0, CL_C.init], [3, CL_C.est], [10, CL_C.est], [20, 0]];
  /* one month: [lane, claims, average days] */
  var CL_LANE = [['Fast track', 550, 2, 'green'], ['Adjuster', 400, 18, 'amber'], ['SIU', 50, 40, 'red']];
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
    level: 'mid', id: 'claims-process', title: 'The Claims Process', pillar: 'Claims', file: 'claims.md',
    tag: 'A claim moves from <b>first notice</b> to <b>payment</b>, with a reserve that tracks what it will cost.',
    code: clCode.join('\n'),
    html: svg(CL_W.map(function (w, k) { var x = 20 + k * 86 + 78; return wire(w, 'M ' + x + ' 60 L ' + (x + 8) + ' 60', {}); }).join('')) +
      CL.map(function (s, k) { return I('isr2-c-n' + k, 20 + k * 86, 30, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 78, h: 60, cls: 'isr2-node ' + s[2] + ' hidden' }); }).join('') +
      I('isr2-c-card', 20, 112, '', { w: 505, cls: 'card blue hidden' }) +
      CL_LANE.map(function (l, k) {
        return I('isr2-c-ll' + k, 20, 262 + k * 40, f('{0} · {1} days', l[0], l[2]), { w: 150, cls: 'isr2-bl isr2-r hidden' }) +
          I('isr2-c-lb' + k, 180, 256 + k * 40, '<span class="isr2-bl">' + l[1] + '</span>', { w: Math.max(40, Math.round(l[1] * 0.6)), h: 28, cls: 'isr2-bar ' + l[3] + ' hidden', style: 'padding:5px 6px' });
      }).join('') +
      I('isr2-c-rh', 20, 236, 'Case reserve on Hana’s claim (¥)', { w: 505, cls: 'isr2-cap hidden' }) +
      CL_RES.map(function (r, k) {
        var h = Math.max(3, Math.round(r[1] * CL_RPX));
        return I('isr2-c-rb' + k, 60 + k * 120, 390 - h, '', { w: 60, h: h, cls: 'isr2-bar ' + (r[1] ? 'purple' : 'green') + ' hidden' }) +
          I('isr2-c-rl' + k, 30 + k * 120, 370 - h, f('Day {0} · {1}', r[0], r[1] ? (r[1] / 1000) + 'k' : 'paid'), { w: 120, cls: 'isr2-bl isr2-c hidden' });
      }).join('') +
      I('isr2-c-pfh', 20, 250, f('All of Kaede’s claims for one year (¥ billion) · ultimate {0}', CL_ULT), { w: 505, cls: 'isr2-cap hidden' }) +
      I('isr2-c-pf0', 20, 280, '<span class="isr2-bl">' + CL_PF.paid + '</span>', { w: CL_PF.paid * CL_PPX, h: 40, cls: 'isr2-bar green hidden', style: 'padding:10px 6px' }) +
      I('isr2-c-pf1', 20 + CL_PF.paid * CL_PPX, 280, '<span class="isr2-bl">' + CL_PF.cas + '</span>', { w: CL_PF.cas * CL_PPX, h: 40, cls: 'isr2-bar amber hidden', style: 'padding:10px 6px' }) +
      I('isr2-c-pf2', 20 + (CL_PF.paid + CL_PF.cas) * CL_PPX, 280, '<span class="isr2-bl">' + CL_PF.ibnr + '</span>', { w: CL_PF.ibnr * CL_PPX, h: 40, cls: 'isr2-bar red hidden', style: 'padding:10px 6px' }) +
      I('isr2-c-pfl', 20, 330, '<span class="chip green">' + 'Paid' + '</span> <span class="chip amber">' + 'Case reserves' + '</span> <span class="chip red">' + 'IBNR' + '</span>', { w: 505, cls: 'hidden' }) +
      I('isr2-c-side', 540, 20, '', { w: 240, cls: 'card gray isr2-side hidden' }) +
      moral('isr2-c-moral', 0, 400, 800, 'Claims is the promise kept: fast, fair, well reserved'),
    steps: [
      { line: clAt('# Claims process', 'FNOL →'), say: 'A claim follows six steps: <b>FNOL</b>, triage, assess, reserve, settle and close.', run: function (a) {
        a.text('isr2-c-card', hd('Hana Mori’s claim') + li('Hana backs her car into a pole in a car park. Nobody is hurt; the rear is badly dented.'));
        side(a, 'isr2-c-side', 'The claims journey', ['Every insurer follows these steps, with different names.', 'Speed matters, but so does getting the amount right.']);
        paint(a, CL_ALL, CL_N.join(' ') + ' isr2-c-card isr2-c-side'); wires(a, CL_W, CL_W.join(' ')); clStep(a, []);
      }, wait: 3600 },
      { line: clAt('# FNOL', 'The customer reports'), say: '<b>FNOL</b> (first notice of loss): Hana reports it in the app with photos. The system checks the policy was in force on that date.', run: function (a) {
        a.text('isr2-c-card', hd('FNOL · day 0') + li('Who, what, when, where; photos of the damage.') + li('Check: policy in force on the loss date, the car and driver are covered.') + li('A claim number is issued at once.'));
        side(a, 'isr2-c-side', 'First notice', ['Good FNOL data makes every later step faster.', 'Digital FNOL with photos is now common.']);
        paint(a, CL_ALL, CL_N.join(' ') + ' isr2-c-card isr2-c-side'); wires(a, CL_W, CL_W.join(' ')); clStep(a, [0]);
      }, wait: 4000 },
      { line: clAt('# Triage', 'Simple →'), say: f('<b>Triage</b> routes each claim: {0} of {1} a month go to the fast track, {2} to an adjuster, {3} to the special investigation unit (<b>SIU</b>).', CL_LANE[0][1], num(CL_TOT), CL_LANE[1][1], CL_LANE[2][1]), run: function (a) {
        a.text('isr2-c-card', hd('Triage rules and scores') + li('Small, clear damage → <b>fast track</b>.') + li('Injury, a dispute or a large amount → <b>adjuster</b>.') + li('Fraud signals → <b>SIU</b> (special investigation unit).'));
        side(a, 'isr2-c-side', 'Why triage', ['Most claims are simple: do not make them wait behind the hard ones.', 'Hana’s claim: clear and under ¥1,000,000 → fast track.']);
        paint(a, CL_ALL, CL_N.join(' ') + ' isr2-c-card isr2-c-side ' + CL_LB.concat(CL_LL).join(' ')); wires(a, CL_W, CL_W.join(' ')); clStep(a, [1]);
      }, wait: 4400 },
      { line: clAt('# Assess and reserve', 'Estimate the cost'), say: f('At FNOL a <b>case reserve</b> of {0} (the average for this type) is set. On day 3 the repair estimate arrives: the reserve rises to <b>{1}</b>.', yen(CL_C.init), yen(CL_C.est)), run: function (a) {
        a.text('isr2-c-card', hd('Assess') + li(f('The repair shop’s estimate: {0}, checked against the photos.', yen(CL_C.est))) + li('The reserve is the insurer’s best estimate of what this claim will cost.'));
        side(a, 'isr2-c-side', 'Case reserve', ['Money set aside in the accounts for this claim.', 'Updated whenever new facts arrive.', 'Too low hides losses; too high hides profit.']);
        paint(a, CL_ALL, CL_N.join(' ') + ' isr2-c-card isr2-c-side isr2-c-rh ' + CL_RB.slice(0, 3).concat(CL_RL.slice(0, 3)).join(' ')); wires(a, CL_W, CL_W.join(' ')); clStep(a, [2, 3]);
      }, wait: 4600 },
      { line: clAt('# Settle and close', 'Pay = agreed'), say: f('<b>Settle</b>: {0} minus the {1} deductible = <b>{2}</b>, paid to the repair shop. The reserve drops to zero.', yen(CL_C.est), yen(CL_C.ded), yen(CL_PAY)), run: function (a) {
        a.text('isr2-c-card', hd('Settle · day 20') + '<div class="field"><i>' + f('{0} − {1}', yen(CL_C.est), yen(CL_C.ded)) + '</i><b>' + yen(CL_PAY) + '</b></div>' + li('Hana pays the deductible to the shop herself.'));
        side(a, 'isr2-c-side', 'Paid', ['Payment moves money from the reserve to <b>paid</b>.', 'Incurred = paid + reserve, so the total cost of the claim is now final.']);
        paint(a, CL_ALL, CL_N.join(' ') + ' isr2-c-card isr2-c-side isr2-c-rh ' + CL_RB.concat(CL_RL).join(' ')); wires(a, CL_W, CL_W.join(' ')); clStep(a, [4]);
        a.send('isr2-c-n4', 'isr2-c-card', '¥');
      }, wait: 4400 },
      { line: clAt('Recover from', 'Japan motor'), say: 'Before <b>closing</b>, the insurer recovers what it can from anyone at fault (<b>subrogation</b>). In Japan, motor insurers also negotiate with the other side for the policyholder (示談代行).', run: function (a) {
        a.text('isr2-c-card', hd('Close') + li('<b>Subrogation</b>: after paying, the insurer takes over the customer’s right to claim from the party at fault.') +
          li('<b>示談代行 jidan daikō</b>: in an accident with another car, the insurer handles the settlement talks for its customer.') + li('Hana hit a pole: nobody else to recover from, so the claim closes.'));
        side(a, 'isr2-c-side', 'Closing', ['Recoveries reduce the net cost of claims.', 'Close the file when nothing more is expected; it can be reopened.']);
        paint(a, CL_ALL, CL_N.join(' ') + ' isr2-c-card isr2-c-side'); wires(a, CL_W, CL_W.join(' ')); clStep(a, [5]);
      }, wait: 4800 },
      { line: clAt('# Reserves', 'Case reserves:', 'IBNR:'), say: f('Across a year: {0} paid, {1} in case reserves, plus <b>{2} IBNR</b> for claims that happened but are not yet reported. Ultimate cost: {3} (¥ billion).', CL_PF.paid, CL_PF.cas, CL_PF.ibnr, CL_ULT), run: function (a) {
        a.text('isr2-c-card', hd('Reserves on the balance sheet') + li('<b>Case reserves</b>: set by claims handlers, claim by claim.') + li('<b>IBNR</b>: estimated by actuaries from past patterns, because some losses are reported months or years later.'));
        side(a, 'isr2-c-side', 'Why IBNR', ['A liability claim may arrive years after the accident.', 'Without IBNR, this year’s profit would look too high.', 'Actuarial basics (advanced level) shows how it is estimated.']);
        paint(a, CL_ALL, CL_N.join(' ') + ' isr2-c-card isr2-c-side ' + CL_PB.join(' ')); wires(a, CL_W, CL_W.join(' ')); clStep(a, [3]);
      }, wait: 4800 },
      { line: clAt('# Metrics', 'Cycle time'), say: f('Average <b>cycle time</b> this month: {0} days. The fast track takes 2 days, but SIU cases take 40.', CL_AVG), run: function (a) {
        a.text('isr2-c-card', hd('Claims KPIs') + '<div class="field"><i>' + 'Average cycle time (FNOL to payment)' + '</i><b>' + f('{0} days', CL_AVG) + '</b></div>' +
          '<div class="field"><i>' + 'Fast-track share' + '</i><b>' + Math.round(100 * CL_LANE[0][1] / CL_TOT) + '%</b></div>' + li('Also: customer satisfaction, reopen rate, leakage (overpayment), cost per claim.'));
        side(a, 'isr2-c-side', 'Measure the journey', ['A single average hides the long tail: report each lane.', 'Fast but wrong payments are <b>leakage</b>.']);
        paint(a, CL_ALL, CL_N.join(' ') + ' isr2-c-card isr2-c-side ' + CL_LB.concat(CL_LL).join(' ')); wires(a, CL_W, CL_W.join(' ')); clStep(a, []);
      }, wait: 4400 },
      { line: clAt('# Takeaway', 'Claims is the promise'), say: 'Claims is where the promise is kept: <b>fast</b> for the simple ones, <b>careful</b> for the hard ones, and <b>well reserved</b> throughout.', run: function (a) {
        a.text('isr2-c-card', hd('Hana’s claim, start to end') + li(f('Reported day 0 · reserved {0} → {1} · paid {2} on day 20.', yen(CL_C.init), yen(CL_C.est), yen(CL_PAY))));
        side(a, 'isr2-c-side', 'Remember', ['FNOL → triage → assess → reserve → settle → close.', 'Incurred = paid + reserves (+ IBNR at portfolio level).', 'Triage keeps simple claims fast.']);
        paint(a, CL_ALL, CL_N.join(' ') + ' isr2-c-card isr2-c-side isr2-c-moral'); wires(a, CL_W, CL_W.join(' ')); clStep(a, []);
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. Insurance KPIs ======================= */
  var kpCode = [
    '# Written vs earned premium',
    'Written: premium on policies sold this year',
    'Earned: the part of the cover already given',
    '',
    '# Incurred losses',
    'incurred = paid + change in reserves',
    '',
    '# Ratios (on earned premium)',
    'Loss ratio = incurred losses ÷ earned premium',
    'Expense ratio = expenses ÷ premium',
    'Combined ratio = loss ratio + expense ratio',
    'Below 100% = underwriting profit',
    '',
    '# By line of business',
    'The total can hide a line that loses money',
    '',
    '# Life: persistency',
    '13th-month persistency = policies still in force ÷ policies sold',
    '',
    '# Takeaway',
    'Read the combined ratio by line, and persistency by channel'
  ];
  var kpAt = finder('insurance-kpis', kpCode);
  /* written vs earned: ¥120,000 annual policy written 1 October; fiscal year ends 31 March */
  var KP_WE = { prem: 120000, months: 6 };
  var KP_EARN = KP_WE.prem * KP_WE.months / 12;
  /* Kaede, ¥ billion: [line, earned premium, incurred losses, expenses] */
  var KP_LOB = [['Motor', 50, 35, 15], ['Fire', 20, 9, 7], ['Liability', 10, 8, 4]];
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
    level: 'mid', id: 'insurance-kpis', title: 'Loss, Expense and Combined Ratios', pillar: 'KPIs', file: 'kpis.md',
    tag: 'The <b>combined ratio</b> (losses + expenses ÷ premium) says whether underwriting makes money; <b>persistency</b> says whether life customers stay.',
    code: kpCode.join('\n'),
    html:
      I('isr2-d-y', KP_Y.x, 30, '<span>' + 'Apr' + '</span><span>' + 'Oct' + '</span><span>' + 'Mar (year end)' + '</span><span>' + 'Sep' + '</span>', { w: KP_Y.w, cls: 'isr2-ax hidden', style: 'display:flex;justify-content:space-between' }) +
      I('isr2-d-yw', KP_Y.x + KP_Y.w / 2, 54, '<span class="isr2-bl">' + 'Policy year' + '</span>', { w: KP_Y.w / 2, h: 34, cls: 'isr2-bar blue hidden', style: 'padding:8px 6px' }) +
      I('isr2-d-ye', KP_Y.x + KP_Y.w / 2, 96, '<span class="isr2-bl">' + 'Earned' + '</span>', { w: KP_Y.w / 4, h: 34, cls: 'isr2-bar green hidden', style: 'padding:8px 6px' }) +
      I('isr2-d-card', 20, 150, '', { w: 505, cls: 'card blue hidden' }) +
      I('isr2-d-tl', KP_X, 300, '', { w: Math.round(KP_LR * KP_PX), h: 40, cls: 'isr2-bar red hidden' }) +
      I('isr2-d-te', KP_X + Math.round(KP_LR * KP_PX), 300, '', { w: Math.round(KP_ER * KP_PX), h: 40, cls: 'isr2-bar amber hidden' }) +
      I('isr2-d-tn', 20, 312, 'Kaede total', { w: 120, cls: 'isr2-bl isr2-r hidden' }) +
      I('isr2-d-tv', KP_X, 346, f('loss {0}% + expense {1}% = <b>{2}%</b>', KP_LR, KP_ER, KP_CR), { w: 360, cls: 'isr2-bl hidden' }) +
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
          I('isr2-d-pl' + k, 70 + k * 140, 385 - h - 22, f('Month {0}', [13, 25, 37][k]), { w: 120, cls: 'isr2-bl isr2-c hidden' });
      }).join('') +
      I('isr2-d-side', 540, 20, '', { w: 240, cls: 'card gray isr2-side hidden' }) +
      moral('isr2-d-moral', 0, 400, 800, 'Below 100% is profit, but read it line by line'),
    steps: [
      { line: kpAt('# Written vs earned', 'Written:', 'Earned:'), say: f('A {0} policy written on 1 October has given only half its cover by the 31 March year end: <b>{1} is earned</b>, the rest is still unearned.', yen(KP_WE.prem), yen(KP_EARN)), run: function (a) {
        a.text('isr2-d-card', hd('Written vs earned') + '<div class="field"><i>' + 'Written this year' + '</i><b>' + yen(KP_WE.prem) + '</b></div>' +
          '<div class="field"><i>' + f('Earned ({0} of 12 months)', KP_WE.months) + '</i><b>' + yen(KP_EARN) + '</b></div>' + li('The unearned part is held as a liability: cover still owed to the customer.'));
        side(a, 'isr2-d-side', 'Why earned?', ['Ratios compare claims with the premium for the <b>same</b> period of cover.', 'Japanese insurers’ fiscal year usually ends on 31 March.']);
        paint(a, KP_ALL, 'isr2-d-y isr2-d-yw isr2-d-ye isr2-d-card isr2-d-side');
      }, wait: 4400 },
      { line: kpAt('# Incurred losses', 'incurred ='), say: f('<b>Incurred losses</b> = paid + change in reserves: {0} paid + {1} more in reserves = <b>{2}</b> (¥ billion).', KP_PAID, KP_DRES, KP_L), run: function (a) {
        a.text('isr2-d-card', hd('Kaede General · this year (¥ billion)') + '<div class="field"><i>' + 'Earned premium' + '</i><b>' + KP_EP + '</b></div>' +
          '<div class="field"><i>' + 'Claims paid' + '</i><b>' + KP_PAID + '</b></div>' + '<div class="field"><i>' + 'Increase in reserves' + '</i><b>' + KP_DRES + '</b></div>' +
          '<div class="field"><i>' + 'Incurred losses' + '</i><b>' + KP_L + '</b></div>' + '<div class="field"><i>' + 'Expenses' + '</i><b>' + KP_E + '</b></div>');
        side(a, 'isr2-d-side', 'Incurred, not paid', ['Paid claims alone would miss the claims still open.', 'Reserves make this year carry the cost of this year’s accidents.']);
        paint(a, KP_ALL, 'isr2-d-card isr2-d-side');
      }, wait: 4400 },
      { line: kpAt('Loss ratio ='), say: f('<b>Loss ratio</b> = {0} ÷ {1} = <b>{2}%</b> of earned premium went to claims.', KP_L, KP_EP, KP_LR), run: function (a) {
        a.text('isr2-d-card', hd('Loss ratio') + '<div class="field"><i>' + f('{0} ÷ {1}', KP_L, KP_EP) + '</i><b>' + KP_LR + '%</b></div>' + li('Motor and fire often run around 55–70% (example range); it depends on the line and the market.'));
        side(a, 'isr2-d-side', 'Loss ratio', ['The core measure of pricing and underwriting quality.', 'Insurers often add claims-handling costs to losses (loss adjustment expenses).']);
        paint(a, KP_ALL, 'isr2-d-card isr2-d-side isr2-d-tl isr2-d-tn isr2-d-line');
      }, wait: 4200 },
      { line: kpAt('Expense ratio ='), say: f('<b>Expense ratio</b> = {0} ÷ {1} = <b>{2}%</b>: commissions, staff, systems and offices.', KP_E, KP_EP, KP_ER), run: function (a) {
        a.text('isr2-d-card', hd('Expense ratio') + '<div class="field"><i>' + f('{0} ÷ {1}', KP_E, KP_EP) + '</i><b>' + KP_ER + '%</b></div>' + li('Some insurers divide by written premium for this ratio; always check the definition.'));
        side(a, 'isr2-d-side', 'Expense ratio', ['Commission to agents is often the largest part.', 'Digital sales and automation lower it.']);
        paint(a, KP_ALL, 'isr2-d-card isr2-d-side isr2-d-tl isr2-d-te isr2-d-tn isr2-d-line');
      }, wait: 4200 },
      { line: kpAt('Combined ratio =', 'Below 100%'), say: f('<b>Combined ratio</b> = {0}% + {1}% = <b>{2}%</b>. Below 100%: Kaede made a small <b>underwriting profit</b>.', KP_LR, KP_ER, KP_CR), run: function (a) {
        a.text('isr2-d-card', hd('Combined ratio') + '<div class="field"><i>' + f('{0}% + {1}%', KP_LR, KP_ER) + '</i><b>' + KP_CR + '%</b></div>' + li(f('Underwriting profit = {0} − {1} − {2} = {3} (¥ billion).', KP_EP, KP_L, KP_E, KP_EP - KP_L - KP_E)));
        side(a, 'isr2-d-side', 'The headline KPI', ['Under 100%: underwriting makes money.', 'Over 100%: it loses money, and investment income must cover the gap.']);
        paint(a, KP_ALL, 'isr2-d-card isr2-d-side isr2-d-tl isr2-d-te isr2-d-tn isr2-d-tv isr2-d-line');
      }, wait: 4400 },
      { line: kpAt('# By line of business', 'The total can hide'), say: 'By line: <b>fire 80%</b> is very profitable, <b>motor 100%</b> breaks even, <b>liability 120%</b> loses money. The 97.5% total hid this.', run: function (a) {
        side(a, 'isr2-d-side', 'Look underneath', ['Liability needs a price rise or tighter underwriting.', 'One big fire year could turn fire red: check several years.', 'Red = loss ratio, amber = expense ratio.']);
        paint(a, KP_ALL, KP_LB.concat(KP_LT).join(' ') + ' isr2-d-line isr2-d-side');
        a.flash('isr2-d-l2');
      }, wait: 4600 },
      { line: kpAt('# Life: persistency', '13th-month'), say: f('For life insurers, <b>persistency</b> matters: of {0} policies Hoshi Mutual sold, {1} were still in force at month 13: <b>{2}%</b>.', num(KP_SOLD), num(KP_IF[0]), KP_PER[0]), run: function (a) {
        a.text('isr2-d-card', hd('Persistency · Hoshi Mutual Life') + li('A life policy costs a lot to sell (commission, medical checks). If it lapses early, that cost is never earned back.') + li('Low persistency can also signal mis-selling.'));
        side(a, 'isr2-d-side', 'Persistency', ['Month 13, 25 and 37 are common check points.', 'Compare by channel, product and agent.']);
        paint(a, KP_ALL, 'isr2-d-card isr2-d-side ' + KP_PB.concat(KP_PL).join(' '));
      }, wait: 4400 },
      { line: kpAt('# Takeaway', 'Read the combined'), say: 'Use the <b>combined ratio</b> by line for non-life and <b>persistency</b> by channel for life; always on the same definitions.', run: function (a) {
        a.text('isr2-d-card', hd('KPI cheat sheet') +
          '<div class="field"><i>' + 'Loss ratio' + '</i><b>' + KP_LR + '%</b></div>' + '<div class="field"><i>' + 'Expense ratio' + '</i><b>' + KP_ER + '%</b></div>' +
          '<div class="field"><i>' + 'Combined ratio' + '</i><b>' + KP_CR + '%</b></div>' + '<div class="field"><i>' + '13th-month persistency' + '</i><b>' + KP_PER[0] + '%</b></div>');
        side(a, 'isr2-d-side', 'Remember', ['Earned premium, incurred losses.', 'Combined ratio = loss ratio + expense ratio.', 'Other KPIs: retention, claims cycle time, solvency ratio.']);
        paint(a, KP_ALL, 'isr2-d-card isr2-d-side isr2-d-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'underwriting': {
      facts: [
        ['Underwriting', 'Deciding whether to accept a risk, at what price and on what terms'],
        ['Rating factor', 'A characteristic that predicts claims (age, mileage, location, building type)'],
        ['Loading', 'An extra charge for a higher-than-standard risk'],
        ['Exclusion', 'A specific risk left out of the cover'],
        ['Appetite', 'The risks an insurer wants to write, written down in underwriting guidelines'],
        ['告知義務 kokuchi gimu', 'The applicant’s duty to answer the insurer’s questions truthfully, important in life and medical insurance']
      ],
      pitfalls: [
        'Rating factors that act as proxies for protected characteristics: fairness and regulation limit what can be used.',
        'Rules engines nobody owns: rules pile up, conflict, and nobody knows why a case was referred.',
        'Growing by loosening underwriting: the loss ratio of new business shows it a year or two later.'
      ],
      uses: [
        'Commercial lines (factories, ships) are underwritten case by case by specialists.',
        'Personal lines (motor, home) are mostly priced automatically, with referrals for unusual cases.'
      ],
      interview: [
        { q: 'Why not charge every driver the same price?', a: 'Low-risk drivers would overpay and leave for a competitor; the pool would fill with high risks and the price would have to keep rising (adverse selection).' },
        { q: 'What makes a good referral rule?', a: 'It targets cases the price list cannot judge, has a clear owner and reason, and is measured: how many cases it refers and what underwriters decide.' }
      ]
    },
    'policy-admin': {
      facts: [
        ['Quote / bind / issue', 'Offer a price / customer agrees and cover starts / policy documents produced'],
        ['Endorsement', 'A mid-term change to a policy, usually with a pro-rata premium change'],
        ['Lapse', 'The policy ends because the premium was not paid'],
        ['PAS', 'Policy administration system: the system of record for products and policies'],
        ['Rating engine', 'Calculates premiums from rating factors and rules'],
        ['Retention rate', 'Policies renewed ÷ policies due for renewal']
      ],
      pitfalls: [
        'Overwriting a policy instead of versioning it: claims need to know the cover on the loss date.',
        'Big-bang core replacement: many such programmes run late; product-by-product migration is safer.',
        'Copying policy data into many systems without a master: names and addresses drift apart.'
      ],
      uses: [
        'Agent portals in Japan let agencies quote and issue on the spot, often connected to the insurer’s core by API.',
        'Data warehouses feed actuarial pricing, reserving and regulatory reports.'
      ],
      interview: [
        { q: 'A customer adds a driver with 6 months left; the annual price goes from ¥36,000 to ¥72,000. What is charged?', a: '(¥72,000 − ¥36,000) × 6 ÷ 12 = ¥18,000.' },
        { q: 'Why put an integration layer in front of the core?', a: 'Channels change fast; stable APIs let them change without touching the core, and let you replace the core later behind the same APIs.' }
      ]
    },
    'claims-process': {
      facts: [
        ['FNOL', 'First notice of loss: the first report of a claim'],
        ['Triage', 'Routing claims by complexity and risk: fast track, adjuster, SIU'],
        ['Case reserve', 'The handler’s estimate of what an open claim will still cost'],
        ['IBNR', 'Incurred but not reported: the actuarial estimate for claims not yet known'],
        ['Subrogation', 'The insurer recovering its payment from the party at fault'],
        ['Leakage', 'Money paid that should not have been: overpayment, missed recoveries, fraud']
      ],
      pitfalls: [
        'Slow reserve updates: the accounts show a profit that later disappears.',
        'Measuring only speed: fast-track leakage can cost more than it saves.',
        'Treating every claim the same: simple ones wait behind complex ones.'
      ],
      uses: [
        'Photo-based estimating and digital FNOL shorten motor claims.',
        'Japanese motor insurers handle settlement talks with the other party for their customers (示談代行).'
      ],
      interview: [
        { q: 'What is the difference between a case reserve and IBNR?', a: 'A case reserve is set on a known claim by the handler; IBNR covers claims that have happened but are not yet reported, estimated by actuaries for the whole portfolio.' },
        { q: 'Repair ¥480,000, deductible ¥50,000: what is paid?', a: '¥430,000. The customer pays the deductible.' }
      ]
    },
    'insurance-kpis': {
      facts: [
        ['Earned premium', 'The part of written premium for cover already given'],
        ['Incurred losses', 'Paid claims + change in reserves (case and IBNR)'],
        ['Loss ratio', 'Incurred losses ÷ earned premium'],
        ['Expense ratio', 'Expenses ÷ premium (earned or written: check the definition)'],
        ['Combined ratio', 'Loss ratio + expense ratio; below 100% is an underwriting profit'],
        ['Persistency', 'Share of life policies still in force after 13, 25… months']
      ],
      pitfalls: [
        'Comparing ratios across companies with different definitions.',
        'Judging one year: catastrophes and reserve changes make single years noisy.',
        'Reading only the total: one loss-making line can hide behind a profitable one.'
      ],
      uses: [
        'Boards and analysts read the combined ratio first for non-life insurers.',
        'Life insurers track persistency by channel and agent to spot mis-selling.'
      ],
      interview: [
        { q: 'Earned premium 80, losses 52, expenses 26: what is the combined ratio?', a: '65% + 32.5% = 97.5%: a small underwriting profit of 2.' },
        { q: 'Why use earned rather than written premium for the loss ratio?', a: 'Claims belong to cover already given; earned premium matches that same period, so the ratio is not distorted by policies sold late in the year.' }
      ]
    }
  });
})();
