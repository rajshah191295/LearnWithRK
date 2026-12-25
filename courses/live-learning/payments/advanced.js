/* Payments & Cards track: Advanced lessons (level 'adv'): EMV 3-D Secure and the liability shift, an AI fraud
 * score and its threshold, the chargeback lifecycle, and the regulation map (PCI DSS, AML, SCA, privacy, Japan).
 * Stage is 800 x 450 px. NOTES panel; steps find their note line by a fixed key (notes() rows are [key, text]).
 * Every step paints its full end state, so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Every class and id starts with pay- (CSS: core.css + advanced.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + num(n); };
  var f = function (s) { var args = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="pay-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var box = function (title, sub) { return '<b>' + title + '</b><small>' + sub + '</small>'; };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral pay-moral hidden' }); };
  /* one horizontal bar row: label, bar (share of max), value */
  var hbar = function (label, v, max, tone, shown) {
    return '<div class="pay-hb"><span>' + label + '</span><i class="' + tone + '" style="width:' + Math.max(2, Math.round(100 * v / max)) + '%"></i><b>' + (shown || num(v)) + '</b></div>';
  };

  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (!arguments[k] || i < 0) throw new Error('payments adv ' + name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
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

  var S = [];

  /* ======================= 1. EMV 3-D Secure and the liability shift ======================= */
  var TD = notes('pay-3ds', [
    ['h1', '# EMV 3-D Secure: is this really the cardholder?'],
    ['a', 'Online, nobody sees the card or the person'],
    ['b', '3DS lets the issuer check the shopper during checkout'],
    ['dt', '- The shop sends device, browser and order data'],
    ['', ''],
    ['h2', '# Two paths'],
    ['fr', '- Frictionless: the data looks fine, no extra step'],
    ['ch', '- Challenge: one-time code or bank app approval'],
    ['', ''],
    ['h3', '# Liability shift'],
    ['ls', '- Authenticated, then fraud: the issuer usually pays'],
    ['nl', '- Not authenticated: the merchant usually pays'],
    ['', ''],
    ['h4', '# Hinoki Beans: 10,000 online orders'],
    ['d1', '- Challenge everyone: 15% of 10,000 give up'],
    ['d2', '- Risk-based: 8% challenged, 15% of those give up'],
    ['', ''],
    ['h5', '# Japan'],
    ['jp', '- Card security guidelines: EMV 3DS for all online shops by end of March 2025'],
    ['', ''],
    ['h6', '# Takeaway'],
    ['t', 'Challenge the risky few; keep good shoppers frictionless']
  ]);
  var TD_ORD = 10000, TD_FR = 92, TD_AB = 15;
  var TD_CHN = TD_ORD * (100 - TD_FR) / 100, TD_ALL = TD_ORD * TD_AB / 100, TD_RB = TD_CHN * TD_AB / 100;
  if (TD_CHN !== 800 || TD_ALL !== 1500 || TD_RB !== 120) throw new Error('pay-3ds: data drifted');
  /* [id suffix, title, sub, tone] */
  var TD_N = [
    ['sh', 'Shopper', 'Aoi · phone browser', 'blue'],
    ['mc', 'Merchant checkout', 'Hinoki Beans · 3DS server', 'green'],
    ['ds', 'Card network', 'directory server', 'purple'],
    ['is', 'Issuer', 'access control server', 'blue']
  ];
  var TD_ID = TD_N.map(function (n) { return 'pay-3d-' + n[0]; });
  var TD_X = [15, 218, 421, 624];
  var TD_W = ids('pay-3d-w', 3);
  var TD_EX = ['pay-3d-data', 'pay-3d-fr', 'pay-3d-ch', 'pay-3d-l0', 'pay-3d-l1', 'pay-3d-chart', 'pay-3d-jp', 'pay-3d-moral'];
  var TD_ALLI = TD_ID.concat(TD_EX);
  var TD_FOUR = TD_ID.join(' ');
  var tdPaint = function (a, on, w, hot) {
    paint(a, TD_ALLI, on); wires(a, TD_W, w ? TD_W.join(' ') : ''); mark(a, TD_ID.concat(['pay-3d-fr', 'pay-3d-ch']), hot || [], 'pay-on');
  };

  S.push({
    level: 'adv', id: 'pay-3ds', title: '3-D Secure and the Liability Shift', pillar: 'Security', file: '3ds.md',
    tag: 'Online, the issuer cannot see the shopper. <b>EMV 3-D Secure</b> checks risky payments, and moves the <b>fraud liability</b> to the issuer when it does.',
    code: TD.code,
    html:
      svg(TD_W.map(function (id, k) { return wire(id, 'M ' + (TD_X[k] + 172) + ' 52 L ' + (TD_X[k + 1] - 2) + ' 52'); }).join('')) +
      TD_N.map(function (n, k) { return I(TD_ID[k], TD_X[k], 20, box(n[1], n[2]), { w: 170, cls: 'pay-box ' + n[3] + ' hidden' }); }).join('') +
      I('pay-3d-data', 218, 112, hd('Sent with the request') + li('Device and browser, IP address') + li('Amount, shipping address, account age') + li('The issuer scores the risk'),
        { w: 370, cls: 'card purple pay-card hidden' }) +
      I('pay-3d-fr', 15, 112, hd(f('Frictionless · {0}%', TD_FR)) + li('Risk looks low: approved silently') + li('The shopper sees no extra step'), { w: 365, cls: 'card green pay-card hidden' }) +
      I('pay-3d-ch', 420, 112, hd(f('Challenge · {0}%', 100 - TD_FR)) + li('One-time code or bank app approval') + li('Fraudsters usually fail; some real shoppers give up'), { w: 365, cls: 'card amber pay-card hidden' }) +
      I('pay-3d-l0', 15, 262, hd('Authenticated, then fraud') + li('Liability usually shifts to the <b>issuer</b>'), { w: 365, cls: 'card green pay-card hidden' }) +
      I('pay-3d-l1', 420, 262, hd('Not authenticated, then fraud') + li('The <b>merchant</b> usually pays the chargeback'), { w: 365, cls: 'card red pay-card hidden' }) +
      I('pay-3d-chart', 15, 262, hd(f('Shoppers who give up, per {0} orders', num(TD_ORD))) +
        hbar('Challenge everyone', TD_ALL, TD_ALL, 'red') + hbar('Risk-based (8%)', TD_RB, TD_ALL, 'green'), { w: 770, cls: 'card gray pay-card hidden' }) +
      I('pay-3d-jp', 15, 262, hd('Japan') + li('The national card security guidelines ask every online shop to use EMV 3-D Secure (by the end of March 2025)') +
        li('Plus other fraud checks, such as attribute and behaviour checks'), { w: 770, cls: 'card purple pay-card hidden' }) +
      moral('pay-3d-moral', 396, 'Challenge the risky few; keep good shoppers frictionless'),
    steps: [
      { line: TD.at('h1', 'a'), say: 'In a shop the card is tapped in front of a clerk. <b>Online</b>, nobody sees the card or the person, so a stolen card number is enough to buy.', run: function (a) {
        tdPaint(a, 'pay-3d-sh pay-3d-mc', false, ['pay-3d-sh']);
      }, wait: 3600 },
      { line: TD.at('b'), say: '<b>EMV 3-D Secure</b> (3DS) adds a step: during checkout the shop asks the <b>issuer</b>, through the card network, whether this shopper is really the cardholder.', run: function (a) {
        tdPaint(a, TD_FOUR, true, ['pay-3d-is']);
        a.send('pay-3d-mc', 'pay-3d-ds', 'authenticate?');
        a.later(800, function () { a.send('pay-3d-ds', 'pay-3d-is', 'authenticate?'); });
      }, wait: 4000 },
      { line: TD.at('dt'), say: 'The shop sends rich data with the request: <b>device, browser, IP, amount, shipping address</b>, how old the account is. The issuer scores the risk.', run: function (a) {
        tdPaint(a, TD_FOUR + ' pay-3d-data', true, ['pay-3d-is']); a.flash('pay-3d-data');
      }, wait: 4000 },
      { line: TD.at('h2', 'fr'), say: f('Most of the time the data looks normal and the issuer approves <b>frictionlessly</b>: {0}% of Hinoki Beans’ orders. Aoi sees nothing extra.', TD_FR), run: function (a) {
        tdPaint(a, TD_FOUR + ' pay-3d-fr', true, ['pay-3d-fr']);
      }, wait: 3800 },
      { line: TD.at('ch'), say: f('For the risky {0}%, the issuer <b>challenges</b>: a one-time code or an approval in the bank app. Fraudsters usually fail here, but some real shoppers give up.', 100 - TD_FR), run: function (a) {
        tdPaint(a, TD_FOUR + ' pay-3d-fr pay-3d-ch', true, ['pay-3d-ch']);
      }, wait: 4000 },
      { line: TD.at('h3', 'ls', 'nl'), say: 'The reward is the <b>liability shift</b>: if an authenticated payment turns out to be fraud, the issuer usually takes the loss. Without 3DS, the merchant usually pays.', run: function (a) {
        tdPaint(a, TD_FOUR + ' pay-3d-fr pay-3d-ch pay-3d-l0 pay-3d-l1', true, []);
      }, wait: 4400 },
      { line: TD.at('h4', 'd1', 'd2'), say: f('Why not challenge everyone? If {0}% give up at a challenge, that is {1} lost orders. Risk-based 3DS challenges only {2}, so only <b>{3}</b> give up.', TD_AB, num(TD_ALL), num(TD_CHN), num(TD_RB)), run: function (a) {
        tdPaint(a, TD_FOUR + ' pay-3d-fr pay-3d-ch pay-3d-chart', true, []);
      }, wait: 4400 },
      { line: TD.at('h5', 'jp'), say: 'In <b>Japan</b>, the national credit card security guidelines ask all online shops to use EMV 3-D Secure (by the end of March 2025), alongside other fraud checks.', run: function (a) {
        tdPaint(a, TD_FOUR + ' pay-3d-fr pay-3d-ch pay-3d-jp', true, []);
      }, wait: 4200 },
      { line: TD.at('h6', 't'), say: 'Send good data so most shoppers pass silently, challenge only the risky few, and know who carries the loss when fraud still gets through.', run: function (a) {
        tdPaint(a, TD_FOUR + ' pay-3d-fr pay-3d-ch pay-3d-l0 pay-3d-l1 pay-3d-moral', true, []);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. An AI fraud score and its threshold ======================= */
  var FM = notes('pay-fraud-ml', [
    ['h1', '# Hinoki Beans: 10,000 orders, 50 are fraud'],
    ['m', 'A model gives every order a risk score from 0 to 100'],
    ['c', 'Missed fraud costs ¥9,500; a blocked good order ¥2,400'],
    ['', ''],
    ['h2', '# Where do we cut?'],
    ['r0', '- No rule: all 50 frauds get through'],
    ['r90', '- Block 90+: 30 frauds stopped, 20 good blocked'],
    ['r70', '- Block 70+: 42 frauds stopped, 180 good blocked'],
    ['r50', '- Block 50+: 47 frauds stopped, 600 good blocked'],
    ['', ''],
    ['h3', '# Better: three bands'],
    ['b', '- Below 70 approve · 70–89 3DS challenge · 90+ block'],
    ['', ''],
    ['h4', '# Running it'],
    ['o1', '- Fraud labels arrive weeks later, as chargebacks'],
    ['o2', '- Watch for drift; keep reason codes; log decisions'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['t', 'Pick the threshold by cost, not by accuracy']
  ]);
  var FM_ORD = 10000, FM_FR = 50, FM_MISS = 8000 + 1500, FM_GOOD = 2400, FM_AB = 15;
  /* [rule label, cut, frauds stopped, good orders blocked] */
  var FM_R = [['No rule', null, 0, 0], ['Block 90+', 90, 30, 20], ['Block 70+', 70, 42, 180], ['Block 50+', 50, 47, 600]];
  var fmCost = function (r) { return (FM_FR - r[2]) * FM_MISS + r[3] * FM_GOOD; };
  var FM_C = FM_R.map(fmCost);
  /* three bands: block 90+ (as row 1), challenge 70–89: frauds fail, FM_AB% of good shoppers give up */
  var FM_BAND_GOOD = FM_R[2][3] - FM_R[1][3], FM_BAND_AB = FM_BAND_GOOD * FM_AB / 100;
  var FM_BAND = (FM_FR - FM_R[2][2]) * FM_MISS + (FM_R[1][3] + FM_BAND_AB) * FM_GOOD;
  if (FM_C.join() !== '475000,238000,508000,1468500' || FM_BAND_GOOD !== 160 || FM_BAND_AB !== 24 || FM_BAND !== 181600) throw new Error('pay-fraud-ml: data drifted');
  var FM_BX = 40, FM_BW = 720;
  var fmX = function (cut) { return FM_BX + Math.round(FM_BW * cut / 100) - 2; };
  var FM_RI = ids('pay-fm-r', 4);
  var fmRow = function (r, k) {
    return '<span>' + r[0] + '</span><span>' + r[2] + ' / ' + FM_FR + '</span><span>' + num(r[3]) + '</span><span>' + yen(FM_C[k]) + '</span>';
  };
  var FM_ALLI = ['pay-fm-head', 'pay-fm-bar', 'pay-fm-s0', 'pay-fm-s1', 'pay-fm-cut', 'pay-fm-cut2', 'pay-fm-cl', 'pay-fm-cl2', 'pay-fm-feat', 'pay-fm-cost',
    'pay-fm-th', 'pay-fm-band', 'pay-fm-ops', 'pay-fm-moral'].concat(FM_RI);
  var FM_TOP = 'pay-fm-head pay-fm-bar pay-fm-s0 pay-fm-s1';
  var fmCut = function (a, cut, label) {
    if (cut === null) { a.hide('pay-fm-cut pay-fm-cl'); return; }
    a.show('pay-fm-cut pay-fm-cl'); a.move('pay-fm-cut', fmX(cut), 60); a.move('pay-fm-cl', fmX(cut) - 60, 38); a.text('pay-fm-cl', label);
  };
  var fmRows = function (a, upto, hot) {
    FM_RI.forEach(function (id, k) { if (k <= upto) a.show(id); else a.hide(id); });
    mark(a, FM_RI, hot === null ? [] : [FM_RI[hot]], 'pay-on');
  };

  S.push({
    level: 'adv', id: 'pay-fraud-ml', title: 'AI Fraud Scores: Choosing the Threshold', pillar: 'AI', file: 'fraud-score.md',
    tag: 'A machine-learning model scores every order. The hard part is the <b>threshold</b>: we price each kind of mistake and pick the cut, or bands, with the <b>lowest total cost</b>.',
    code: FM.code,
    html:
      I('pay-fm-head', 20, 6, f('Hinoki Beans · {0} online orders · <b>{1}</b> are fraud', num(FM_ORD), FM_FR), { w: 760, cls: 'pay-title hidden' }) +
      I('pay-fm-bar', FM_BX, 66, '', { w: FM_BW, h: 24, cls: 'pay-grad hidden' }) +
      I('pay-fm-s0', FM_BX, 96, 'score 0 · looks safe', { w: 220, cls: 'pay-lab hidden', style: 'text-align:left' }) +
      I('pay-fm-s1', FM_BX + FM_BW - 240, 96, 'score 100 · looks like fraud', { w: 240, cls: 'pay-lab hidden', style: 'text-align:right' }) +
      I('pay-fm-cut', fmX(90), 60, '', { w: 4, h: 36, cls: 'pay-cut hidden' }) +
      I('pay-fm-cut2', fmX(70), 60, '', { w: 4, h: 36, cls: 'pay-cut pay-cut2 hidden' }) +
      I('pay-fm-cl', fmX(90) - 60, 38, 'block 90+', { w: 124, cls: 'pay-lab pay-cutl hidden' }) +
      I('pay-fm-cl2', fmX(70) - 60, 38, 'challenge 70+', { w: 124, cls: 'pay-lab pay-cutl hidden' }) +
      I('pay-fm-feat', 20, 128, hd('Model inputs (features)') + li('New device, or many cards on one device') + li('Billing and shipping address differ') +
        li('Order far above this customer’s usual') + li('Output: a score from 0 to 100 and reason codes'), { w: 370, cls: 'card purple pay-card hidden' }) +
      I('pay-fm-cost', 410, 128, hd('What each mistake costs') + li(f('Missed fraud: {0} goods + {1} chargeback fee = <b>{2}</b>', yen(8000), yen(1500), yen(FM_MISS))) +
        li(f('Blocked good order: lost margin <b>{0}</b>', yen(FM_GOOD))), { w: 370, cls: 'card red pay-card hidden' }) +
      I('pay-fm-th', 20, 128, '<span>Rule</span><span>Frauds stopped</span><span>Good blocked</span><span>Total cost</span>', { w: 760, cls: 'pay-r4 pay-r4h hidden' }) +
      FM_R.map(function (r, k) { return I(FM_RI[k], 20, 160 + k * 34, fmRow(r, k), { w: 760, cls: 'pay-r4 hidden' }); }).join('') +
      I('pay-fm-band', 20, 300, hd('Three bands instead of one cut') + li(f('Below 70: approve · 70–89: 3DS challenge · 90+: block · {0} of {1} challenged good shoppers give up', FM_BAND_AB, FM_BAND_GOOD)) +
        li(f('Total cost <b>{0}</b>, down from {1}', yen(FM_BAND), yen(FM_C[1]))), { w: 760, cls: 'card green pay-card hidden' }) +
      I('pay-fm-ops', 20, 128, hd('Running the model in production') + li('Labels arrive late: a chargeback can come weeks after the order') +
        li('Watch for drift: re-check the threshold every month') + li('Keep reason codes, so analysts can explain each decision') +
        li('Send borderline cases to a review queue, and log every decision'), { w: 760, cls: 'card amber pay-card hidden' }) +
      moral('pay-fm-moral', 396, 'Pick the threshold by cost, not by accuracy'),
    steps: [
      { line: FM.at('h1'), say: f('Hinoki Beans takes {0} online orders a month. About <b>{1}</b> are fraud: 0.5%. We want to stop them without blocking good customers.', num(FM_ORD), FM_FR), run: function (a) {
        paint(a, FM_ALLI, FM_TOP); fmCut(a, null);
      }, wait: 3600 },
      { line: FM.at('m'), say: 'A <b>machine-learning model</b>, trained on past orders and chargebacks, gives each order a <b>risk score</b> from 0 to 100, with reason codes.', run: function (a) {
        paint(a, FM_ALLI, FM_TOP + ' pay-fm-feat'); fmCut(a, null);
      }, wait: 3800 },
      { line: FM.at('c'), say: f('Before choosing a cut, <b>price the mistakes</b>. A missed fraud costs the goods plus a chargeback fee, {0}. A blocked good order loses the margin, {1}.', yen(FM_MISS), yen(FM_GOOD)), run: function (a) {
        paint(a, FM_ALLI, FM_TOP + ' pay-fm-feat pay-fm-cost'); fmCut(a, null); a.flash('pay-fm-cost');
      }, wait: 4200 },
      { line: FM.at('h2', 'r0', 'r90'), say: f('With no rule, fraud costs {0}. <b>Block 90+</b>: {1} frauds stopped, only {2} good orders blocked. Total {3}.', yen(FM_C[0]), FM_R[1][2], FM_R[1][3], yen(FM_C[1])), run: function (a) {
        paint(a, FM_ALLI, FM_TOP + ' pay-fm-th'); fmCut(a, 90, 'block 90+'); fmRows(a, 1, 1);
      }, wait: 4400 },
      { line: FM.at('r70'), say: f('Move the cut to <b>70+</b>: {0} frauds stopped, but {1} good orders blocked. The cost rises to {2}.', FM_R[2][2], FM_R[2][3], yen(FM_C[2])), run: function (a) {
        paint(a, FM_ALLI, FM_TOP + ' pay-fm-th'); fmCut(a, 70, 'block 70+'); fmRows(a, 2, 2);
      }, wait: 4200 },
      { line: FM.at('r50'), say: f('At <b>50+</b> it catches {0} of {1} frauds, which sounds great, but {2} good customers are turned away: {3}. Best single cut: <b>90</b>.', FM_R[3][2], FM_FR, FM_R[3][3], yen(FM_C[3])), run: function (a) {
        paint(a, FM_ALLI, FM_TOP + ' pay-fm-th'); fmCut(a, 50, 'block 50+'); fmRows(a, 3, 1);
      }, wait: 4400 },
      { line: FM.at('h3', 'b'), say: f('Better: <b>three bands</b>. Block 90+, send 70–89 to a 3DS challenge (fraudsters fail it), approve the rest. Cost falls to <b>{0}</b>.', yen(FM_BAND)), run: function (a) {
        paint(a, FM_ALLI, FM_TOP + ' pay-fm-th pay-fm-cut2 pay-fm-cl2 pay-fm-band'); fmCut(a, 90, 'block 90+'); fmRows(a, 3, 1);
      }, wait: 4400 },
      { line: FM.at('h4', 'o1', 'o2'), say: '<b>Running</b> the model is the real work: fraud labels arrive weeks later, fraudsters change tactics (drift), and every decision needs a reason code and a log.', run: function (a) {
        paint(a, FM_ALLI, FM_TOP + ' pay-fm-cut2 pay-fm-cl2 pay-fm-ops'); fmCut(a, 90, 'block 90+'); fmRows(a, -1, null);
      }, wait: 4400 },
      { line: FM.at('h5', 't'), say: 'A model with great accuracy can still lose money at the wrong cut. Price both mistakes, test cuts and bands, and re-check them as fraud changes.', run: function (a) {
        paint(a, FM_ALLI, FM_TOP + ' pay-fm-th pay-fm-cut2 pay-fm-cl2 pay-fm-moral'); fmCut(a, 90, 'block 90+'); fmRows(a, 3, 1);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. The chargeback lifecycle ======================= */
  var DP = notes('pay-disputes', [
    ['h1', '# Order #2231: a ¥8,000 coffee machine'],
    ['s1', '1. Aoi tells the issuer: “it never arrived”'],
    ['s2', '2. Chargeback: the money is taken back from the shop'],
    ['s3', '3. Representment: the shop sends evidence'],
    ['s4', '4. Pre-arbitration, then the network decides'],
    ['', ''],
    ['h2', '# November: 40 disputes'],
    ['r', '- Fraud 18 · not received 12 · other 10'],
    ['w', '- Fought 22 with evidence, won 13'],
    ['ff', '- “Friendly fraud”: a real buyer who forgot or regrets'],
    ['', ''],
    ['h3', '# Prevent, then fight'],
    ['p', '- Clear descriptor, tracking, fast refunds, dispute alerts'],
    ['', ''],
    ['h4', '# Takeaway'],
    ['t', 'Prevent disputes first; fight only the ones you can win']
  ]);
  var DP_AOV = 8000, DP_FEE = 1500, DP_SALES = 12000;
  var DP_RS = [['Fraud', 18, 'red'], ['Not received', 12, 'amber'], ['Not as described', 6, 'purple'], ['Processing error', 4, 'gray']];
  var DP_N = sum(DP_RS.map(function (r) { return r[1]; })), DP_FOUGHT = 22, DP_WON = 13;
  var DP_LOST = (DP_N - DP_WON) * DP_AOV + DP_N * DP_FEE;
  var DP_RATIO = (100 * DP_N / DP_SALES).toFixed(2);
  if (DP_N !== 40 || DP_LOST !== 276000 || DP_RATIO !== '0.33') throw new Error('pay-disputes: data drifted');
  var DP_ST = [['Dispute', 'Aoi calls the issuer'], ['Chargeback', 'money taken back'], ['Representment', 'shop sends evidence'],
    ['Pre-arbitration', 'issuer disagrees'], ['Arbitration', 'the network decides']];
  var DP_SI = ids('pay-dp-s', 5), DP_W = ids('pay-dp-w', 4);
  var DP_X = function (k) { return 8 + k * 158; };
  var DP_ALLI = DP_SI.concat(['pay-dp-case', 'pay-dp-money', 'pay-dp-why', 'pay-dp-res', 'pay-dp-ff', 'pay-dp-prev', 'pay-dp-moral']);
  var DP_CASE = [
    hd(f('Order #2231 · {0}', yen(DP_AOV))) + li('Aoi says the parcel never arrived') + li('She calls her issuer, Tsubame Bank'),
    hd(f('Order #2231 · {0}', yen(DP_AOV))) + li('Reason: <b>goods not received</b>') + li('The issuer files a chargeback via the network'),
    hd('Evidence sent (representment)') + li('Tracking: delivered 14 Nov, photo at the door') + li('Same address as Aoi’s past orders') + li('Sent before the network deadline'),
    hd('If the issuer still disagrees') + li('Pre-arbitration, then arbitration') + li('The network rules; the loser pays an extra fee')
  ];
  var DP_MONEY = [
    hd('Hinoki Beans’ payout') + li('Nothing has changed yet'),
    hd('Hinoki Beans’ payout') + li(f('Sale taken back: <b>{0}</b>', yen(-DP_AOV))) + li(f('Chargeback fee: <b>{0}</b>', yen(-DP_FEE))),
    hd('Hinoki Beans’ payout') + li(f('Won: the {0} comes back', yen(DP_AOV))) + li(f('The {0} fee is usually not refunded', yen(DP_FEE)))
  ];
  var dpPaint = function (a, on, upto, hot, c, m) {
    paint(a, DP_ALLI, DP_SI.join(' ') + ' ' + on);
    wires(a, DP_W, DP_W.join(' '));
    DP_SI.forEach(function (id, k) { if (k <= upto) a.rm(id, 'pay-dim'); else a.add(id, 'pay-dim'); });
    mark(a, DP_SI, hot === null ? [] : [DP_SI[hot]], 'pay-on');
    if (c !== null) a.text('pay-dp-case', DP_CASE[c]);
    if (m !== null) a.text('pay-dp-money', DP_MONEY[m]);
  };
  var DP_WHY = hd(f('{0} disputes in November, by reason', DP_N)) + DP_RS.map(function (r) { return hbar(r[0], r[1], 18, r[2]); }).join('');

  S.push({
    level: 'adv', id: 'pay-disputes', title: 'The Chargeback Lifecycle', pillar: 'Risk', file: 'disputes.md',
    tag: 'A cardholder can dispute a payment with the issuer. Follow one <b>chargeback</b> from dispute to <b>representment</b> and arbitration, then read a month of disputes.',
    code: DP.code,
    html:
      svg(DP_W.map(function (id, k) { return wire(id, 'M ' + (DP_X(k) + 148) + ' 48 L ' + (DP_X(k + 1) - 2) + ' 48'); }).join('')) +
      DP_ST.map(function (s, k) { return I(DP_SI[k], DP_X(k), 16, box(s[0], s[1]), { w: 146, cls: 'pay-box ' + (k < 2 ? 'red' : k === 2 ? 'green' : 'purple') + ' hidden' }); }).join('') +
      I('pay-dp-case', 8, 108, DP_CASE[0], { w: 384, cls: 'card blue pay-card hidden' }) +
      I('pay-dp-money', 408, 108, DP_MONEY[0], { w: 384, cls: 'card amber pay-card hidden' }) +
      I('pay-dp-why', 8, 108, DP_WHY, { w: 784, cls: 'card gray pay-card hidden' }) +
      I('pay-dp-res', 8, 286, hd('November result') + li(f('Fought {0} with evidence, won {1} · ratio {2} ÷ {3} sales = <b>{4}%</b>', DP_FOUGHT, DP_WON, DP_N, num(DP_SALES), DP_RATIO)) +
        li(f('Lost: {0} orders × {1} + {2} fees × {3} = <b>{4}</b>', DP_N - DP_WON, yen(DP_AOV), DP_N, yen(DP_FEE), yen(DP_LOST))), { w: 784, cls: 'card red pay-card hidden' }) +
      I('pay-dp-ff', 8, 108, hd('“Friendly fraud”') + li('A real buyer who forgot, regrets, or whose child bought') +
        li('An unclear statement line makes it worse: “HB*ONL 2231”?') + li('Use a clear descriptor, such as HINOKIBEANS.JP'), { w: 784, cls: 'card purple pay-card hidden' }) +
      I('pay-dp-prev', 8, 108, hd('Prevent first') + li('Clear descriptor and an easy contact page') + li('Tracking numbers and delivery photos kept for every order') +
        li('Refund quickly when asked: a refund has no chargeback fee') + li('Dispute alerts let you refund before a chargeback is filed'), { w: 784, cls: 'card green pay-card hidden' }) +
      moral('pay-dp-moral', 396, 'Prevent disputes first; fight only the ones you can win'),
    steps: [
      { line: DP.at('h1', 's1'), say: f('Aoi bought a {0} coffee machine from Hinoki Beans. She says it never arrived and calls her <b>issuer</b> to dispute the payment.', yen(DP_AOV)), run: function (a) {
        dpPaint(a, 'pay-dp-case pay-dp-money', 0, 0, 0, 0);
      }, wait: 3800 },
      { line: DP.at('s2'), say: f('The issuer files a <b>chargeback</b> with a reason code. The network passes it to the acquirer, which takes {0} back from the shop’s payout, plus a {1} fee.', yen(DP_AOV), yen(DP_FEE)), run: function (a) {
        dpPaint(a, 'pay-dp-case pay-dp-money', 1, 1, 1, 1); a.flash('pay-dp-money');
      }, wait: 4400 },
      { line: DP.at('s3'), say: 'The shop can fight back with <b>representment</b>: evidence that answers the reason code, sent before the network’s deadline. Here, tracking and a delivery photo.', run: function (a) {
        dpPaint(a, 'pay-dp-case pay-dp-money', 2, 2, 2, 2);
      }, wait: 4200 },
      { line: DP.at('s4'), say: 'If the issuer still disagrees, the case goes to <b>pre-arbitration</b> and then <b>arbitration</b>, where the network decides. The loser pays an extra fee, so only strong cases go that far.', run: function (a) {
        dpPaint(a, 'pay-dp-case pay-dp-money', 4, 4, 3, 2);
      }, wait: 4400 },
      { line: DP.at('h2', 'r'), say: f('Now a whole month: <b>{0} disputes</b>. Fraud is the largest reason, then goods not received. Each reason needs different evidence.', DP_N), run: function (a) {
        dpPaint(a, 'pay-dp-why', 4, null, null, null);
      }, wait: 4000 },
      { line: DP.at('w'), say: f('The team fought {0} with evidence and won {1}. With fees on every case, November cost <b>{2}</b>, and the chargeback ratio was {3}%.', DP_FOUGHT, DP_WON, yen(DP_LOST), DP_RATIO), run: function (a) {
        dpPaint(a, 'pay-dp-why pay-dp-res', 4, null, null, null); a.flash('pay-dp-res');
      }, wait: 4400 },
      { line: DP.at('ff'), say: 'Many “fraud” disputes are <b>friendly fraud</b>: a real buyer who forgot, regrets, or whose child used the card. An unclear statement line makes it worse.', run: function (a) {
        dpPaint(a, 'pay-dp-ff pay-dp-res', 4, null, null, null);
      }, wait: 4200 },
      { line: DP.at('h3', 'p'), say: 'Prevention beats fighting: a clear descriptor, tracking, <b>fast refunds</b> (no chargeback fee), and dispute alerts that let you refund before a chargeback is filed.', run: function (a) {
        dpPaint(a, 'pay-dp-prev pay-dp-res', 4, null, null, null);
      }, wait: 4200 },
      { line: DP.at('h4', 't'), say: 'Every chargeback costs a fee and counts against your ratio. Prevent what you can, refund what is fair, and fight with evidence only where you can win.', run: function (a) {
        dpPaint(a, 'pay-dp-why pay-dp-res pay-dp-moral', 4, null, null, null);
      }, wait: 3800 }
    ]
  });

  /* ======================= 4. The regulation map ======================= */
  var RG = notes('pay-regulation', [
    ['h1', '# Four kinds of rules around a payment'],
    ['pci', '1. PCI DSS: protect card data (set by the card brands)'],
    ['sc', '   Hosted fields: SAQ A · own card form: SAQ D'],
    ['aml', '2. AML / KYC: know the merchants you sign up'],
    ['sca', '3. Strong authentication: EU PSD2 SCA, Japan 3DS'],
    ['prv', '4. Privacy: Japan APPI, EU GDPR; mask card numbers'],
    ['', ''],
    ['h2', '# Japan’s two main laws'],
    ['j1', '- Installment Sales Act: card data protection, acquirer registration'],
    ['j2', '- Payment Services Act: prepaid and funds transfer (most QR wallets)'],
    ['', ''],
    ['h3', '# Proof, every year'],
    ['ev', '- Self-assessment or audit, plus an attestation (AOC)'],
    ['', ''],
    ['h4', '# Takeaway'],
    ['t', 'Design out the data you do not need to hold']
  ]);
  /* [id suffix, title, tone, lines] */
  var RG_C = [
    ['pci', 'PCI DSS', 'amber', ['A standard from the card brands’ council', 'For anyone who stores, processes or sends card data', 'v4.0.1; newer rules apply since March 2025']],
    ['aml', 'AML / KYC', 'red', ['Who owns the merchant, what it sells', 'Screen sanctions lists', 'Watch for hidden sellers']],
    ['sca', 'Strong authentication', 'blue', ['EU PSD2: two of three factors', 'Exemptions such as low value or low risk', 'Japan: EMV 3-D Secure']],
    ['prv', 'Privacy', 'purple', ['Japan APPI, EU GDPR', 'Collect only what you need', 'Mask card numbers in logs']]
  ];
  var RG_ID = RG_C.map(function (c) { return 'pay-rg-' + c[0]; });
  var RG_SYS = [1, 14];
  if (RG_C.length !== 4 || RG_SYS[1] - RG_SYS[0] !== 13) throw new Error('pay-regulation: data drifted');
  var RG_ALLI = RG_ID.concat(['pay-rg-s0', 'pay-rg-s1', 'pay-rg-jp', 'pay-rg-ev', 'pay-rg-moral']);
  var RG_FOUR = RG_ID.join(' ');
  var rgPaint = function (a, on, hot) {
    paint(a, RG_ALLI, RG_FOUR + ' ' + on);
    RG_ID.forEach(function (id, k) { if (hot === null || hot.indexOf(k) >= 0) a.rm(id, 'pay-dim'); else a.add(id, 'pay-dim'); });
    mark(a, RG_ID, hot === null ? [] : hot.map(function (k) { return RG_ID[k]; }), 'pay-on');
  };

  S.push({
    level: 'adv', id: 'pay-regulation', title: 'The Regulation Map: PCI DSS, AML, SCA and Japan', pillar: 'Regulation', file: 'regulation.md',
    tag: 'Four kinds of rules shape every payment: <b>card data security</b>, <b>know your merchant</b>, <b>strong authentication</b> and <b>privacy</b>, plus Japan’s two payment laws.',
    code: RG.code,
    html:
      RG_C.map(function (c, k) {
        return I(RG_ID[k], 8 + k * 198, 12, hd(c[1]) + c[3].map(function (l) { return li(l); }).join(''), { w: 188, cls: 'card ' + c[2] + ' pay-card pay-rgc hidden' });
      }).join('') +
      I('pay-rg-s0', 8, 256, hd('Hosted fields (iframe from the PSP)') + li(f('Card data never touches the shop: <b>{0}</b> system in scope', RG_SYS[0])) + li('Smallest self-assessment: <b>SAQ A</b>'),
        { w: 384, cls: 'card green pay-card hidden' }) +
      I('pay-rg-s1', 408, 256, hd('Own card form on the shop’s server') + li(f('Servers, logs, backups: <b>{0}</b> systems in scope', RG_SYS[1])) + li('Full self-assessment: <b>SAQ D</b>'),
        { w: 384, cls: 'card red pay-card hidden' }) +
      I('pay-rg-jp', 8, 240, hd('Japan') + li('<b>Installment Sales Act</b> (credit cards): shops must protect card numbers; acquirers and payment agencies must register and screen merchants') +
        li('<b>Payment Services Act</b>: prepaid payment instruments and funds transfer, which cover most QR code wallets'), { w: 784, cls: 'card purple pay-card hidden' }) +
      I('pay-rg-ev', 8, 256, hd('Proof, every year') + li('Small merchants: a self-assessment questionnaire (SAQ)') + li('Large merchants and PSPs: an on-site audit report (ROC)') +
        li('Both end with an attestation of compliance (AOC) for the acquirer'), { w: 784, cls: 'card amber pay-card hidden' }) +
      moral('pay-rg-moral', 396, 'Design out the data you do not need to hold'),
    steps: [
      { line: RG.at('h1'), say: 'Around every payment sit <b>four kinds of rules</b>. Each one protects something different: card data, the financial system, the shopper’s account and personal data.', run: function (a) {
        rgPaint(a, '', null);
      }, wait: 3800 },
      { line: RG.at('pci'), say: '<b>PCI DSS</b> is the card data security standard from the card brands’ council. It is a contract rule, not a law, and it covers anyone who stores, processes or sends card data.', run: function (a) {
        rgPaint(a, '', [0]); a.flash(RG_ID[0]);
      }, wait: 4400 },
      { line: RG.at('sc'), say: f('Design decides the work. With the PSP’s <b>hosted fields</b>, card data never touches the shop: {0} system in scope, SAQ A. An own card form puts {1} systems in scope.', RG_SYS[0], RG_SYS[1]), run: function (a) {
        rgPaint(a, 'pay-rg-s0 pay-rg-s1', [0]);
      }, wait: 4400 },
      { line: RG.at('aml'), say: '<b>AML / KYC</b>: acquirers and PSPs must know their merchants, who owns them and what they sell, screen sanctions lists, and watch for hidden sellers using an approved shop.', run: function (a) {
        rgPaint(a, '', [1]); a.flash(RG_ID[1]);
      }, wait: 4400 },
      { line: RG.at('sca'), say: '<b>Strong authentication</b>: in the EU, PSD2 asks for two of knowledge, possession and inherence for most online payments, with exemptions. Japan uses EMV 3-D Secure.', run: function (a) {
        rgPaint(a, '', [2]); a.flash(RG_ID[2]);
      }, wait: 4400 },
      { line: RG.at('prv'), say: '<b>Privacy</b> laws such as Japan’s APPI and the EU’s GDPR apply to the person behind the card. Collect only what you need, and mask card numbers on screens and in logs.', run: function (a) {
        rgPaint(a, '', [3]); a.flash(RG_ID[3]);
      }, wait: 4200 },
      { line: RG.at('h2', 'j1', 'j2'), say: 'In <b>Japan</b>, the Installment Sales Act covers credit cards: card data protection for merchants, registration and merchant screening for acquirers. The Payment Services Act covers prepaid and funds transfer, so most QR wallets.', run: function (a) {
        rgPaint(a, 'pay-rg-jp', [0, 1]);
      }, wait: 4800 },
      { line: RG.at('h3', 'ev'), say: 'Compliance needs <b>proof</b> every year: a self-assessment for small merchants, an audit report for large ones and PSPs, and an attestation of compliance for the acquirer.', run: function (a) {
        rgPaint(a, 'pay-rg-ev', [0]);
      }, wait: 4200 },
      { line: RG.at('h4', 't'), say: 'The cheapest compliance is <b>data you never hold</b>: hosted fields, tokens, masked numbers. Then each rule has less to protect.', run: function (a) {
        rgPaint(a, 'pay-rg-s0 pay-rg-s1 pay-rg-moral', null);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pay-3ds': {
      facts: [
        ['EMV 3-D Secure (3DS)', 'a protocol that lets the issuer authenticate an online cardholder during checkout; version 2 sends rich device and order data'],
        ['Frictionless flow', 'the issuer authenticates from the data alone, with no step for the shopper'],
        ['Challenge flow', 'the issuer asks for proof: a one-time code, a bank app approval or biometrics'],
        ['ACS', 'access control server: the issuer’s system that decides and runs the challenge'],
        ['Liability shift', 'for an authenticated payment, fraud chargebacks usually become the issuer’s loss instead of the merchant’s'],
        ['Japan guideline', 'the national credit card security guidelines ask all online merchants to use EMV 3DS, by the end of March 2025']
      ],
      pitfalls: [
        'Challenging every payment: real shoppers give up and conversion falls more than fraud does.',
        'Sending thin data: the issuer cannot score the risk, so it challenges more often.',
        'Assuming the shift covers every dispute: it is about fraud; “not received” disputes still land on the merchant.'
      ],
      uses: [
        'Tuning checkout: measure the challenge rate and the drop-off at the challenge, per issuer.',
        'Fraud strategy: send high-risk orders to 3DS instead of blocking them outright.',
        'Japan e-commerce launches: plan EMV 3DS from day one to meet the card security guidelines.'
      ],
      interview: [
        { q: 'What is the liability shift in 3-D Secure?', a: 'When a payment is successfully authenticated with 3DS and later turns out to be fraud, the fraud chargeback usually becomes the issuer’s loss rather than the merchant’s.' },
        { q: 'Why not challenge every online payment?', a: 'Each challenge loses some genuine shoppers. Risk-based authentication challenges only risky payments, so fraud is cut without hurting conversion much.' }
      ]
    },
    'pay-fraud-ml': {
      facts: [
        ['Risk score', 'a model’s estimate of how likely an order is fraud, here scaled 0 to 100'],
        ['Threshold (cut)', 'the score above which an action happens: block, challenge or review'],
        ['False positive', 'a good order treated as fraud: lost margin and an unhappy customer'],
        ['False negative', 'a fraud that gets through: goods lost plus a chargeback fee'],
        ['Label delay', 'fraud is confirmed only when a chargeback arrives, often weeks later'],
        ['Drift', 'fraud patterns change, so a model and its cut get worse over time'],
        ['Reason codes', 'the top factors behind a score, used to explain decisions']
      ],
      pitfalls: [
        'Choosing the cut that catches the most fraud: blocked good customers often cost more.',
        'Judging a model by accuracy: with 0.5% fraud, “approve everything” is 99.5% accurate.',
        'Training only on blocked orders: you never learn whether they were really fraud.'
      ],
      uses: [
        'Setting approve / challenge / block bands for an online shop.',
        'Monthly model review: compare cost per band against last month and retune.',
        'Routing borderline orders to a human review queue with the model’s reason codes.'
      ],
      interview: [
        { q: 'How would you choose a fraud score threshold?', a: 'Put a cost on each mistake, a missed fraud and a blocked good order, compute the total cost at each candidate cut on recent labelled data, and pick the lowest. Consider a middle band that goes to 3DS or review instead of a single cut.' },
        { q: 'Why is fraud model monitoring hard?', a: 'Labels arrive late as chargebacks, blocked orders have no outcome, and fraudsters adapt, so performance drifts and must be checked with delayed and partial data.' }
      ]
    },
    'pay-disputes': {
      facts: [
        ['Dispute', 'the cardholder asks the issuer to reverse a payment'],
        ['Chargeback', 'the issuer reverses the payment through the network; the acquirer debits the merchant'],
        ['Reason code', 'the network’s code for why: fraud, not received, not as described, processing error'],
        ['Representment', 'the merchant’s answer with evidence, sent before the network’s deadline'],
        ['Pre-arbitration / arbitration', 'later rounds when the issuer still disagrees; the network makes the final decision'],
        ['Friendly fraud', 'a dispute by a real cardholder who did buy, or whose family member did'],
        ['Chargeback ratio', 'chargebacks ÷ sales in a month; networks monitor merchants with high ratios']
      ],
      pitfalls: [
        'Sending generic evidence: it must answer the specific reason code.',
        'Missing the deadline: a late reply loses the case automatically.',
        'Fighting everything: weak cases add fees and work without wins.'
      ],
      uses: [
        'Monthly dispute review by reason code, product and channel.',
        'Writing an evidence pack per reason code: tracking, login history, terms accepted.',
        'Changing the statement descriptor to cut “I do not recognise this” disputes.'
      ],
      interview: [
        { q: 'What is the difference between a refund and a chargeback?', a: 'A refund is the merchant’s choice and has no penalty. A chargeback is forced by the issuer, carries a fee, and counts towards the merchant’s chargeback ratio.' },
        { q: 'How would you lower a shop’s chargeback ratio?', a: 'Make the descriptor clear, keep delivery proof, refund quickly when asked, use dispute alerts, authenticate risky orders, and analyse disputes by reason to fix the root causes.' }
      ]
    },
    'pay-regulation': {
      facts: [
        ['PCI DSS', 'Payment Card Industry Data Security Standard, from the PCI Security Standards Council founded by the card brands; version 4.0.1 is current'],
        ['SAQ', 'self-assessment questionnaire; SAQ A for fully outsourced card entry, SAQ D for full card data handling'],
        ['AOC', 'attestation of compliance, signed each year and given to the acquirer'],
        ['KYC / AML', 'know-your-customer checks and anti-money-laundering controls on merchants and payments'],
        ['PSD2 SCA', 'EU strong customer authentication: two of knowledge, possession and inherence, with exemptions'],
        ['Installment Sales Act (割賦販売法)', 'Japan’s law for credit transactions: card number protection, registration of acquirers and payment agencies, merchant screening'],
        ['Payment Services Act (資金決済法)', 'Japan’s law for prepaid payment instruments and funds transfer services']
      ],
      pitfalls: [
        'Treating PCI DSS as an IT checklist only: process, people and suppliers are in scope too.',
        'Logging full card numbers by accident in debug logs or support tickets.',
        'Onboarding merchants without checking what they really sell.'
      ],
      uses: [
        'Choosing hosted fields or tokens early to keep PCI scope small.',
        'Designing merchant onboarding with KYC, sanctions screening and website checks.',
        'Mapping a Japan launch to the Installment Sales Act and the Payment Services Act.'
      ],
      interview: [
        { q: 'How can a merchant reduce its PCI DSS scope?', a: 'Never let card data touch its systems: use the PSP’s hosted fields or redirect, store tokens instead of card numbers, and mask numbers on screens and in logs.' },
        { q: 'Which Japanese laws matter for a payment business?', a: 'The Installment Sales Act for credit cards (card data protection, acquirer registration and merchant screening) and the Payment Services Act for prepaid payment instruments and funds transfer services.' }
      ]
    }
  });
})();
