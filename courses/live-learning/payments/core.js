/* Payments & Cards track: Foundations lessons (level 'core'): the four-party card model, interchange and
 * the merchant discount rate (a worked example), and authorisation vs clearing vs settlement.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note line by a fixed key
 * (notes() rows are [key, text]), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or jump lands on the same picture as playback. All numbers on stage come from the fixed data
 * below, with checks that throw if they drift. Every class and id starts with pay- (CSS: core.css).
 * People, companies and figures are fictional examples; fee rates are example rates. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + num(n); };
  var f = function (s) { var args = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="pay-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var box = function (title, sub) { return '<b>' + title + '</b><small>' + sub + '</small>'; };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral pay-moral hidden' }); };

  /* notes panel: rows are [key, text]; at('k1', 'k2') -> 0-indexed line numbers (throws if a key is missing) */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (!arguments[k] || i < 0) throw new Error('payments core ' + name + ': note key not found: ' + arguments[k]);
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

  /* ======================= 1. The four-party card model ======================= */
  var FP = notes('pay-four-party', [
    ['h1', '# Who takes part in one card payment'],
    ['c', 'Cardholder: Aoi pays for lunch with a card'],
    ['m', 'Merchant: Hinoki Coffee sells the ¥1,200 lunch'],
    ['i', 'Issuer: Aoi’s bank, which gave the card and the credit'],
    ['a', 'Acquirer: the merchant’s card bank, which pays the shop'],
    ['n', 'Card network (scheme): rules, routing and the brand'],
    ['p', 'PSP: the shop’s gateway, terminal and one contract'],
    ['', ''],
    ['h2', '# One question travels the whole loop'],
    ['q', 'Shop → PSP → acquirer → network → issuer: approve?'],
    ['', ''],
    ['h3', '# Four-party vs three-party'],
    ['f4', '- Four-party: issuer and acquirer are different firms'],
    ['f3', '- Three-party: one company issues and acquires'],
    ['', ''],
    ['h4', '# Takeaway'],
    ['t', 'A card payment joins two banks through one network']
  ]);
  var FP_AMT = 1200;
  /* [id suffix, x, y, tone, title, sub] */
  var FP_N = [
    ['ch', 40, 24, 'blue', 'Cardholder', 'Aoi Mori · pays by card'],
    ['mer', 570, 24, 'green', 'Merchant', 'Hinoki Coffee · café'],
    ['iss', 40, 288, 'blue', 'Issuer', 'Tsubame Bank · Aoi’s card bank'],
    ['acq', 570, 288, 'green', 'Acquirer', 'Kumo Acquiring · pays the shop'],
    ['net', 305, 156, 'purple', 'Card network', 'rules · routing · brand'],
    ['psp', 570, 156, 'amber', 'PSP', 'PayLoom · gateway + contract'],
    ['three', 305, 156, 'purple', 'Three-party network', 'issues and acquires itself']
  ];
  if (FP_N.length !== 7 || FP_AMT !== 1200) throw new Error('pay-four-party: data drifted');
  var FP_ID = FP_N.map(function (n) { return 'pay-fp-' + n[0]; });
  var FP_W = ids('pay-fp-w', 9);
  var FP_WD = [
    'M 234 60 L 566 60',      /* 0 cardholder -> merchant */
    'M 135 100 L 135 284',    /* 1 cardholder - issuer */
    'M 665 100 L 665 152',    /* 2 merchant -> psp */
    'M 665 232 L 665 284',    /* 3 psp -> acquirer */
    'M 566 318 L 470 234',    /* 4 acquirer -> network */
    'M 330 234 L 234 318',    /* 5 network -> issuer */
    'M 665 100 L 665 284',    /* 6 merchant - acquirer (before the PSP) */
    'M 234 90 L 330 152',     /* 7 cardholder -> three-party */
    'M 566 90 L 470 152'      /* 8 merchant -> three-party */
  ];
  var FP_L = ['pay-fp-l0', 'pay-fp-l1', 'pay-fp-l2'];
  var FP_ALL = FP_ID.concat(FP_L, ['pay-fp-ask', 'pay-fp-ok', 'pay-fp-note', 'pay-fp-moral']);
  var FP_FOUR = 'pay-fp-ch pay-fp-mer pay-fp-iss pay-fp-acq pay-fp-net pay-fp-psp pay-fp-l0 pay-fp-l1 pay-fp-l2';
  var FP_FOURW = 'pay-fp-w0 pay-fp-w1 pay-fp-w2 pay-fp-w3 pay-fp-w4 pay-fp-w5';
  var fpPaint = function (a, on, w, hot) {
    paint(a, FP_ALL, on); wires(a, FP_W, w); mark(a, FP_ID, hot || [], 'pay-on');
  };

  S.push({
    level: 'core', id: 'pay-four-party', title: 'The Four-Party Card Model', pillar: 'Value chain', file: 'four-party.md',
    tag: 'One tap of a card joins <b>four parties</b>, cardholder, merchant, issuer and acquirer, through a <b>card network</b>, usually with a <b>PSP</b> in front.',
    code: FP.code,
    html:
      svg(FP_WD.map(function (d, k) {
        return wire(FP_W[k], d, { cls: (k === 1 || k === 6) ? 'dashed' : '', marker: (k === 1 || k === 6) ? 'none' : undefined });
      }).join('')) +
      FP_N.map(function (n, k) { return I(FP_ID[k], n[1], n[2], box(n[4], n[5]), { w: 190, h: 76, cls: 'pay-box ' + n[3] + ' hidden' }); }).join('') +
      I('pay-fp-l0', 290, 66, f('pays {0} for lunch', yen(FP_AMT)), { w: 220, cls: 'pay-wl hidden' }) +
      I('pay-fp-l1', 145, 170, 'account and credit line', { w: 150, cls: 'pay-wl hidden', style: 'text-align:left' }) +
      I('pay-fp-l2', 674, 236, 'merchant agreement', { w: 90, cls: 'pay-wl hidden', style: 'text-align:left' }) +
      I('pay-fp-ask', 300, 104, f('Approve {0}?', yen(FP_AMT)), { w: 200, cls: 'pay-tag amber hidden' }) +
      I('pay-fp-ok', 300, 244, 'Approved · code 7KQ2LM', { w: 200, cls: 'pay-tag green hidden' }) +
      I('pay-fp-note', 250, 276, hd('Same idea, fewer firms') + li('One company signs up cardholders <b>and</b> shops. American Express is the classic example.'),
        { w: 300, cls: 'card purple pay-card hidden' }) +
      moral('pay-fp-moral', 396, 'A card payment joins two banks through one network'),
    steps: [
      { line: FP.at('h1', 'c'), say: 'Start with the <b>cardholder</b>: Aoi has a card and wants to pay for lunch. Everything else exists to make that tap work.', run: function (a) {
        fpPaint(a, 'pay-fp-ch', '', ['pay-fp-ch']); a.flash('pay-fp-ch');
      }, wait: 3400 },
      { line: FP.at('m'), say: f('The <b>merchant</b>, Hinoki Coffee, sells the {0} lunch. It wants the money, and does not care which bank Aoi uses.', yen(FP_AMT)), run: function (a) {
        fpPaint(a, 'pay-fp-ch pay-fp-mer pay-fp-l0', 'pay-fp-w0', ['pay-fp-mer']);
      }, wait: 3600 },
      { line: FP.at('i'), say: 'The <b>issuer</b> is Aoi’s bank. It gave Aoi the card and the credit line, decides whether to approve, and bills Aoi later.', run: function (a) {
        fpPaint(a, 'pay-fp-ch pay-fp-mer pay-fp-l0 pay-fp-iss pay-fp-l1', 'pay-fp-w0 pay-fp-w1', ['pay-fp-iss']);
      }, wait: 3800 },
      { line: FP.at('a'), say: 'The <b>acquirer</b> is the merchant’s card bank. It signs a merchant agreement, accepts card sales for the shop and pays the shop.', run: function (a) {
        fpPaint(a, 'pay-fp-ch pay-fp-mer pay-fp-l0 pay-fp-iss pay-fp-l1 pay-fp-acq pay-fp-l2', 'pay-fp-w0 pay-fp-w1 pay-fp-w6', ['pay-fp-acq']);
      }, wait: 3800 },
      { line: FP.at('n'), say: 'Issuer and acquirer rarely know each other. The <b>card network</b> (scheme) connects them: it sets the rules, routes the messages and owns the brand on the card.', run: function (a) {
        fpPaint(a, 'pay-fp-ch pay-fp-mer pay-fp-l0 pay-fp-iss pay-fp-l1 pay-fp-acq pay-fp-l2 pay-fp-net', 'pay-fp-w0 pay-fp-w1 pay-fp-w6 pay-fp-w4 pay-fp-w5', ['pay-fp-net']);
      }, wait: 4000 },
      { line: FP.at('p'), say: 'Most shops never talk to the acquirer directly. A <b>PSP</b> (payment service provider) gives them the terminal or checkout, one contract, and the connection to one or more acquirers.', run: function (a) {
        fpPaint(a, FP_FOUR, FP_FOURW, ['pay-fp-psp']);
      }, wait: 4000 },
      { line: FP.at('h2', 'q'), say: f('When Aoi taps, one question travels the loop: <b>approve {0}?</b> The answer comes back the same way in about a second or two.', yen(FP_AMT)), run: function (a) {
        fpPaint(a, FP_FOUR + ' pay-fp-ask pay-fp-ok', FP_FOURW, ['pay-fp-iss']);
        a.send('pay-fp-mer', 'pay-fp-psp', 'approve?');
        a.later(700, function () { a.send('pay-fp-psp', 'pay-fp-acq', 'approve?'); });
        a.later(1400, function () { a.send('pay-fp-acq', 'pay-fp-net', 'approve?'); });
        a.later(2100, function () { a.send('pay-fp-net', 'pay-fp-iss', 'approve?'); });
      }, wait: 4400 },
      { line: FP.at('h3', 'f4', 'f3'), say: 'In a <b>three-party</b> model one company is network, issuer and acquirer at once. Fewer firms share the fee, but the shop needs a separate contract with it.', run: function (a) {
        fpPaint(a, 'pay-fp-ch pay-fp-mer pay-fp-l0 pay-fp-three pay-fp-note', 'pay-fp-w0 pay-fp-w7 pay-fp-w8', ['pay-fp-three']);
      }, wait: 4200 },
      { line: FP.at('h4', 't'), say: 'Remember the four corners and the network in the middle. Fees, rules, disputes and fraud checks all follow this picture.', run: function (a) {
        fpPaint(a, FP_FOUR + ' pay-fp-moral', FP_FOURW, []);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Interchange and the merchant discount rate ======================= */
  var MD = notes('pay-mdr', [
    ['h1', '# One card sale: ¥10,000'],
    ['s', 'Aoi pays ¥10,000; Hinoki Coffee does not get it all'],
    ['', ''],
    ['h2', '# Merchant discount rate (MDR): 3.25%'],
    ['m1', '- The shop pays ¥325 and receives ¥9,675'],
    ['', ''],
    ['h3', '# Where the ¥325 goes (example rates)'],
    ['i', '- Interchange to the issuer: 2.00% = ¥200'],
    ['n', '- Scheme fee to the network: 0.15% = ¥15'],
    ['a', '- Acquirer / PSP margin: the rest = ¥110'],
    ['u', '- The issuer funds points, fraud and free credit'],
    ['', ''],
    ['h4', '# Two ways to price it'],
    ['b', '- Blended: one rate for every card'],
    ['ic', '- Interchange++: pass-through costs + a markup'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['t', 'The shop pays the MDR; most of it is interchange']
  ]);
  var MD_SALE = 10000, MD_MDR = 3.25, MD_IC = 2.0, MD_SCH = 0.15, MD_PTS = 1.0;
  var MD_FEE = Math.round(MD_SALE * MD_MDR / 100), MD_NET = MD_SALE - MD_FEE;
  var MD_ICY = Math.round(MD_SALE * MD_IC / 100), MD_SCHY = Math.round(MD_SALE * MD_SCH / 100), MD_ACQ = MD_FEE - MD_ICY - MD_SCHY;
  var MD_PTSY = Math.round(MD_SALE * MD_PTS / 100);
  /* interchange++ on a debit card: [interchange %, scheme %, markup %] */
  var MD_DB = [0.8, 0.15, 0.6];
  var MD_DBY = MD_DB.map(function (p) { return Math.round(MD_SALE * p / 100); });
  var MD_DBT = MD_DBY[0] + MD_DBY[1] + MD_DBY[2];
  if (MD_FEE !== 325 || MD_NET !== 9675 || MD_ICY !== 200 || MD_SCHY !== 15 || MD_ACQ !== 110 || MD_PTSY !== 100 || MD_DBT !== 155) throw new Error('pay-mdr: data drifted');
  var MD_X = 40, MD_BW = 720;
  var MD_NW = Math.round(MD_BW * MD_NET / MD_SALE), MD_FW = MD_BW - MD_NW;
  var MD_ZI = Math.round(MD_BW * MD_ICY / MD_FEE), MD_ZN = Math.round(MD_BW * MD_SCHY / MD_FEE), MD_ZA = MD_BW - MD_ZI - MD_ZN;
  var MD_ZW = ['pay-md-z0', 'pay-md-z1'];
  var MD_ALL = ['pay-md-head', 'pay-md-full', 'pay-md-net', 'pay-md-fee', 'pay-md-fl', 'pay-md-frame', 'pay-md-si', 'pay-md-sn', 'pay-md-sa',
    'pay-md-li', 'pay-md-ln', 'pay-md-la', 'pay-md-ci', 'pay-md-cn', 'pay-md-ca', 'pay-md-bl', 'pay-md-ic', 'pay-md-moral'];
  var MD_TOP = 'pay-md-head pay-md-net pay-md-fee pay-md-fl pay-md-frame';
  var MD_ISS0 = hd('Issuer · Tsubame Bank') + li(f('Gets the <b>interchange</b>: {0}', yen(MD_ICY))) + li('Set by the network, paid by the acquirer');
  var MD_ISS1 = hd('Issuer · what the ¥200 pays for') + li(f('Points for Aoi: {0}% = <b>{1}</b>', MD_PTS, yen(MD_PTSY))) +
    li('Fraud losses and card operations') + li('Credit until Aoi pays next month');

  S.push({
    level: 'core', id: 'pay-mdr', title: 'Interchange and the Merchant Discount Rate', pillar: 'Business', file: 'mdr.md',
    tag: 'A worked example: on a <b>¥10,000</b> card sale the shop pays a <b>3.25%</b> MDR, and we follow every yen of it to the issuer, the network and the acquirer.',
    code: MD.code,
    html:
      svg(wire(MD_ZW[0], 'M ' + (MD_X + MD_NW) + ' 98 L ' + MD_X + ' 150', { cls: 'dashed', marker: 'none' }) +
        wire(MD_ZW[1], 'M ' + (MD_X + MD_BW) + ' 98 L ' + (MD_X + MD_BW) + ' 150', { cls: 'dashed', marker: 'none' })) +
      I('pay-md-head', 40, 16, f('One card sale at Hinoki Coffee: <b>{0}</b>', yen(MD_SALE)), { w: 560, cls: 'pay-title hidden' }) +
      I('pay-md-full', MD_X, 60, f('Aoi pays {0}', yen(MD_SALE)), { w: MD_BW, h: 36, cls: 'pay-bar blue hidden' }) +
      I('pay-md-net', MD_X, 60, f('Hinoki Coffee receives {0}', yen(MD_NET)), { w: MD_NW, h: 36, cls: 'pay-bar blue hidden' }) +
      I('pay-md-fee', MD_X + MD_NW, 60, '', { w: MD_FW, h: 36, cls: 'pay-bar red hidden' }) +
      I('pay-md-fl', 470, 18, f('MDR {0}% = <b>{1}</b>', MD_MDR, yen(MD_FEE)), { w: 290, cls: 'pay-read red hidden', style: 'text-align:right' }) +
      I('pay-md-frame', MD_X - 4, 148, '', { w: MD_BW + 8, h: 48, cls: 'pay-frame hidden' }) +
      I('pay-md-si', MD_X, 152, 'Interchange', { w: MD_ZI, h: 40, cls: 'pay-bar blue hidden' }) +
      I('pay-md-sn', MD_X + MD_ZI, 152, '', { w: MD_ZN, h: 40, cls: 'pay-bar purple hidden' }) +
      I('pay-md-sa', MD_X + MD_ZI + MD_ZN, 152, 'Acquirer', { w: MD_ZA, h: 40, cls: 'pay-bar green hidden' }) +
      I('pay-md-li', MD_X + MD_ZI / 2 - 90, 200, f('{0}% · {1}', MD_IC.toFixed(2), yen(MD_ICY)), { w: 180, cls: 'pay-val hidden' }) +
      I('pay-md-ln', MD_X + MD_ZI + MD_ZN / 2 - 70, 200, f('{0}% · {1}', MD_SCH, yen(MD_SCHY)), { w: 140, cls: 'pay-val hidden' }) +
      I('pay-md-la', MD_X + MD_ZI + MD_ZN + MD_ZA / 2 - 80, 200, f('the rest · {0}', yen(MD_ACQ)), { w: 160, cls: 'pay-val hidden' }) +
      I('pay-md-ci', 40, 234, MD_ISS0, { w: 230, cls: 'card blue pay-card hidden' }) +
      I('pay-md-cn', 285, 234, hd('Card network') + li(f('Gets <b>scheme fees</b>: {0}', yen(MD_SCHY))) + li('Charged to both banks for each sale'), { w: 230, cls: 'card purple pay-card hidden' }) +
      I('pay-md-ca', 530, 234, hd('Acquirer / PSP') + li(f('Keeps <b>{0}</b>', yen(MD_ACQ))) + li('Pays for terminals, support, risk and its profit'), { w: 230, cls: 'card green pay-card hidden' }) +
      I('pay-md-bl', 40, 234, hd('Blended pricing') + li(f('{0}% on every card = <b>{1}</b>', MD_MDR, yen(MD_FEE))) + li('Simple to read; cheap cards subsidise dear ones'),
        { w: 345, cls: 'card amber pay-card hidden' }) +
      I('pay-md-ic', 415, 234, hd('Interchange++ · a debit card') +
        li(f('{0}% + {1}% + {2}% markup', MD_DB[0], MD_DB[1], MD_DB[2]), 'pay-mono') +
        li(f('= <b>{0}</b> instead of {1}', yen(MD_DBT), yen(MD_FEE))) + li('Fair and transparent; the bill is harder to read'),
        { w: 345, cls: 'card green pay-card hidden' }) +
      moral('pay-md-moral', 396, 'The shop pays the MDR; most of it is interchange'),
    steps: [
      { line: MD.at('h1', 's'), say: f('Aoi pays <b>{0}</b> by card at Hinoki Coffee. Aoi pays the full price, but the shop will not receive all of it.', yen(MD_SALE)), run: function (a) {
        paint(a, MD_ALL, 'pay-md-head pay-md-full'); wires(a, MD_ZW, '');
      }, wait: 3400 },
      { line: MD.at('h2', 'm1'), say: f('The acquirer charges the shop a <b>merchant discount rate (MDR)</b>: {0}% here, so {1}. Hinoki Coffee receives {2}.', MD_MDR, yen(MD_FEE), yen(MD_NET)), run: function (a) {
        paint(a, MD_ALL, 'pay-md-head pay-md-net pay-md-fee pay-md-fl'); wires(a, MD_ZW, ''); a.flash('pay-md-fee');
      }, wait: 3800 },
      { line: MD.at('h3'), say: f('{0} is a thin slice of the sale. Zoom in: it is split <b>three ways</b>, and the shop only sees the total.', yen(MD_FEE)), run: function (a) {
        paint(a, MD_ALL, MD_TOP); wires(a, MD_ZW, MD_ZW.join(' '));
      }, wait: 3400 },
      { line: MD.at('i'), say: f('The biggest part is <b>interchange</b>: {0}% = {1}, paid by the acquirer to the issuer. The network sets the rates; the shop cannot bargain over them.', MD_IC.toFixed(2), yen(MD_ICY)), run: function (a) {
        paint(a, MD_ALL, MD_TOP + ' pay-md-si pay-md-li pay-md-ci'); wires(a, MD_ZW, MD_ZW.join(' ')); a.text('pay-md-ci', MD_ISS0); a.flash('pay-md-si');
      }, wait: 4000 },
      { line: MD.at('n'), say: f('The network charges <b>scheme fees</b> to both banks for each sale: about {0} of this one. Small per sale, large across billions of sales.', yen(MD_SCHY)), run: function (a) {
        paint(a, MD_ALL, MD_TOP + ' pay-md-si pay-md-li pay-md-ci pay-md-sn pay-md-ln pay-md-cn'); wires(a, MD_ZW, MD_ZW.join(' ')); a.text('pay-md-ci', MD_ISS0); a.flash('pay-md-sn');
      }, wait: 3800 },
      { line: MD.at('a'), say: f('The acquirer (or the PSP in front of it) keeps the rest: <b>{0}</b>. That pays for terminals, support, the risk that a shop fails, and profit.', yen(MD_ACQ)), run: function (a) {
        paint(a, MD_ALL, MD_TOP + ' pay-md-si pay-md-li pay-md-ci pay-md-sn pay-md-ln pay-md-cn pay-md-sa pay-md-la pay-md-ca'); wires(a, MD_ZW, MD_ZW.join(' '));
        a.text('pay-md-ci', MD_ISS0); a.flash('pay-md-sa');
      }, wait: 3800 },
      { line: MD.at('u'), say: f('Why does the issuer get the most? Interchange funds <b>points</b> ({0} here), fraud losses, and the free credit until Aoi pays next month.', yen(MD_PTSY)), run: function (a) {
        paint(a, MD_ALL, MD_TOP + ' pay-md-si pay-md-li pay-md-ci pay-md-sn pay-md-ln pay-md-cn pay-md-sa pay-md-la pay-md-ca'); wires(a, MD_ZW, MD_ZW.join(' '));
        a.set('pay-md-ci', MD_ISS1);
      }, wait: 4200 },
      { line: MD.at('h4', 'b', 'ic'), say: f('Two price models. <b>Blended</b>: {0}% on every card. <b>Interchange++</b>: real interchange and scheme fees plus a markup, so a cheap debit card costs {1}, not {2}.', MD_MDR, yen(MD_DBT), yen(MD_FEE)), run: function (a) {
        paint(a, MD_ALL, MD_TOP + ' pay-md-si pay-md-li pay-md-sn pay-md-ln pay-md-sa pay-md-la pay-md-bl pay-md-ic'); wires(a, MD_ZW, MD_ZW.join(' '));
      }, wait: 4400 },
      { line: MD.at('h5', 't'), say: 'When a shop asks “why is my card fee so high?”, the answer is mostly <b>interchange</b>. Negotiate the acquirer’s part, and choose a price model that fits your card mix.', run: function (a) {
        paint(a, MD_ALL, MD_TOP + ' pay-md-si pay-md-li pay-md-ci pay-md-sn pay-md-ln pay-md-cn pay-md-sa pay-md-la pay-md-ca pay-md-moral'); wires(a, MD_ZW, MD_ZW.join(' '));
        a.text('pay-md-ci', MD_ISS0);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Authorisation, clearing and settlement ======================= */
  var AC = notes('pay-auth-clear-settle', [
    ['h1', '# Three stages of one card payment'],
    ['s1', '1. Authorisation: a message, in seconds'],
    ['s2', '2. Clearing: the final sale, in a batch file'],
    ['s3', '3. Settlement: the money moves'],
    ['', ''],
    ['h2', '# Hotel Sora, Aoi checks in'],
    ['a1', '- Authorise ¥30,000: the issuer holds it'],
    ['a2', '- No money has moved yet'],
    ['a3', '- Check-out: capture ¥28,000, release ¥2,000'],
    ['', ''],
    ['h3', '# That night and the next day'],
    ['c1', '- Clearing file: acquirer → network → issuer'],
    ['c2', '- The network nets what each bank owes'],
    ['c3', '- Issuer pays ¥27,440 (sale − interchange)'],
    ['c4', '- The hotel gets ¥27,090 (sale − MDR) on payout day'],
    ['c5', '- Aoi pays the issuer next month'],
    ['', ''],
    ['h4', '# Takeaway'],
    ['t', 'Approved is not paid: money moves at settlement']
  ]);
  var AC_LIM = 200000, AC_AUTH = 30000, AC_FIN = 28000, AC_IC = 2.0, AC_MDR = 3.25;
  var AC_REL = AC_AUTH - AC_FIN;
  var AC_ICY = Math.round(AC_FIN * AC_IC / 100), AC_ISSPAY = AC_FIN - AC_ICY;
  var AC_FEE = Math.round(AC_FIN * AC_MDR / 100), AC_PAYOUT = AC_FIN - AC_FEE;
  if (AC_REL !== 2000 || AC_ICY !== 560 || AC_ISSPAY !== 27440 || AC_FEE !== 910 || AC_PAYOUT !== 27090) throw new Error('pay-auth-clear-settle: data drifted');
  var AC_H = ids('pay-ac-h', 3), AC_D = ids('pay-ac-d', 3);
  var AC_ALL = AC_H.concat(AC_D, ['pay-ac-cl', 'pay-ac-mo', 'pay-ac-moral']);
  var AC_HD = [['1 · Authorisation', 'seconds · a message', 'blue'], ['2 · Clearing', 'that night · a batch file', 'purple'], ['3 · Settlement', 'next day · real money', 'green']];
  var acLine = function (hold, used) {
    var avail = AC_LIM - hold - used, k = 346 / AC_LIM;
    return hd('Aoi’s credit line') +
      '<div class="pay-meter"><i class="pay-used" style="width:' + Math.round(used * k) + 'px"></i><i class="pay-hold" style="width:' + Math.round(hold * k) + 'px"></i></div>' +
      li(f('Held <b>{0}</b> · used <b>{1}</b> · available <b>{2}</b>', yen(hold), yen(used), yen(avail)));
  };
  var acMoney = function (lines) { return hd('Money moved so far') + lines.map(function (l) { return li(l); }).join(''); };
  var AC_D0 = [
    li('Asks the issuer: is the card good for this amount?') + li('If yes, the amount is <b>held</b>'),
    li(f('Hotel Sora asks to authorise <b>{0}</b>', yen(AC_AUTH))) + li('Issuer checks card, limit and fraud score') + li('Approved · code 4F7Q2Z', 'pay-mono'),
    li(f('Check-out: <b>capture</b> {0}', yen(AC_FIN))) + li(f('The other {0} of the hold is released', yen(AC_REL)))
  ];
  var AC_D1 = [
    li('Sends the final sale details to the issuer in a <b>batch</b>'),
    li('Acquirer → network → issuer') + li(f('Hotel Sora · {0} · 4F7Q2Z', yen(AC_FIN)), 'pay-mono') + li('The issuer posts it to Aoi’s statement'),
    li('Acquirer → network → issuer') + li(f('Hotel Sora · {0} · 4F7Q2Z', yen(AC_FIN)), 'pay-mono') + li(f('Net: issuer owes <b>{0}</b>', yen(AC_ISSPAY)))
  ];
  var AC_D2 = [
    li('Moves the money between the banks, then to the shop'),
    li(f('Issuer → acquirer: <b>{0}</b>', yen(AC_ISSPAY))) + li(f('Acquirer → hotel: <b>{0}</b> on payout day', yen(AC_PAYOUT))),
    li(f('Issuer → acquirer: <b>{0}</b>', yen(AC_ISSPAY))) + li(f('Acquirer → hotel: <b>{0}</b> on payout day', yen(AC_PAYOUT))) + li('Aoi → issuer: next month’s bill')
  ];
  var acPaint = function (a, d, hot, cl, money, extra) {
    paint(a, AC_ALL, AC_H.join(' ') + ' ' + AC_D.join(' ') + ' pay-ac-cl pay-ac-mo' + (extra ? ' ' + extra : ''));
    a.text('pay-ac-d0', AC_D0[d[0]]); a.text('pay-ac-d1', AC_D1[d[1]]); a.text('pay-ac-d2', AC_D2[d[2]]);
    mark(a, AC_H, hot === null ? [] : [AC_H[hot]], 'pay-on');
    AC_D.forEach(function (id, k) { if (hot === null || k === hot) a.rm(id, 'pay-dim'); else a.add(id, 'pay-dim'); });
    a.text('pay-ac-cl', acLine(cl[0], cl[1]));
    a.text('pay-ac-mo', acMoney(money));
  };
  var AC_M0 = ['Nothing yet: <b>¥0</b>'];

  S.push({
    level: 'core', id: 'pay-auth-clear-settle', title: 'Authorisation, Clearing and Settlement', pillar: 'Process', file: 'auth-clear-settle.md',
    tag: 'An approval is only a <b>promise</b>. Follow one hotel stay through <b>authorisation</b>, <b>clearing</b> and <b>settlement</b> to see when the money really moves.',
    code: AC.code,
    html:
      AC_HD.map(function (h, k) { return I(AC_H[k], 20 + k * 260, 14, box(h[0], h[1]), { w: 240, h: 56, cls: 'pay-box ' + h[2] + ' hidden' }); }).join('') +
      AC_D.map(function (id, k) { return I(id, 20 + k * 260, 80, '', { w: 240, h: 192, cls: 'card ' + AC_HD[k][2] + ' pay-card hidden' }); }).join('') +
      I('pay-ac-cl', 20, 286, '', { w: 370, cls: 'card amber pay-card hidden' }) +
      I('pay-ac-mo', 410, 286, '', { w: 370, cls: 'card green pay-card hidden' }) +
      moral('pay-ac-moral', 400, 'Approved is not paid: money moves at settlement'),
    steps: [
      { line: AC.at('h1', 's1', 's2', 's3'), say: 'Every card payment has <b>three stages</b>: authorisation asks, clearing confirms the final amount, and settlement moves the money.', run: function (a) {
        acPaint(a, [0, 0, 0], null, [0, 0], AC_M0);
      }, wait: 3800 },
      { line: AC.at('h2', 'a1'), say: f('Aoi checks in at Hotel Sora. The hotel <b>authorises {0}</b>. The issuer checks the card, the limit and the fraud score, approves, and <b>holds</b> the amount.', yen(AC_AUTH)), run: function (a) {
        acPaint(a, [1, 0, 0], 0, [AC_AUTH, 0], AC_M0); a.flash('pay-ac-d0');
      }, wait: 4200 },
      { line: AC.at('a2'), say: 'Look at the money box: <b>nothing has moved</b>. Aoi’s available credit is lower, but the hotel has only a promise. A hold that is never used drops off after some days.', run: function (a) {
        acPaint(a, [1, 0, 0], 0, [AC_AUTH, 0], AC_M0); a.flash('pay-ac-mo');
      }, wait: 4200 },
      { line: AC.at('a3'), say: f('At check-out the bill is {0}. The hotel <b>captures</b> {0}, and the other {1} of the hold is released.', yen(AC_FIN), yen(AC_REL)), run: function (a) {
        acPaint(a, [2, 0, 0], 0, [0, AC_FIN], AC_M0); a.flash('pay-ac-cl');
      }, wait: 3800 },
      { line: AC.at('h3', 'c1'), say: 'That night the acquirer sends the day’s captured sales in a <b>clearing file</b>. The network routes each record to its issuer, which posts it to Aoi’s statement.', run: function (a) {
        acPaint(a, [2, 1, 0], 1, [0, AC_FIN], AC_M0); a.flash('pay-ac-d1');
      }, wait: 4200 },
      { line: AC.at('c2', 'c3'), say: f('The network adds up millions of records and works out one <b>net amount</b> per bank. For this sale the issuer owes {0}: the sale minus the interchange of {1}.', yen(AC_ISSPAY), yen(AC_ICY)), run: function (a) {
        acPaint(a, [2, 2, 0], 1, [0, AC_FIN], AC_M0);
      }, wait: 4400 },
      { line: AC.at('c4'), say: f('<b>Settlement</b>: the issuer pays {0} through the network’s settlement bank. On the payout day in its contract, the acquirer pays the hotel {1}, the sale minus the MDR.', yen(AC_ISSPAY), yen(AC_PAYOUT)), run: function (a) {
        acPaint(a, [2, 2, 1], 2, [0, AC_FIN], [f('Issuer → acquirer: <b>{0}</b>', yen(AC_ISSPAY)), f('Acquirer → Hotel Sora: <b>{0}</b>', yen(AC_PAYOUT))]);
        a.flash('pay-ac-d2');
      }, wait: 4400 },
      { line: AC.at('c5'), say: 'Last, Aoi pays the issuer on the statement date, often next month. Until then the <b>issuer</b> has lent the money: that is one reason interchange exists.', run: function (a) {
        acPaint(a, [2, 2, 2], 2, [0, AC_FIN], [f('Issuer → acquirer: <b>{0}</b>', yen(AC_ISSPAY)), f('Acquirer → Hotel Sora: <b>{0}</b>', yen(AC_PAYOUT)), f('Aoi → issuer: <b>{0}</b> next month', yen(AC_FIN))]);
      }, wait: 4000 },
      { line: AC.at('h4', 't'), say: 'An approval is a promise, clearing fixes the amount, and only <b>settlement</b> moves money. Refunds, disputes and reconciliation all depend on knowing which stage you are in.', run: function (a) {
        acPaint(a, [2, 2, 2], null, [0, AC_FIN], [f('Issuer → acquirer: <b>{0}</b>', yen(AC_ISSPAY)), f('Acquirer → Hotel Sora: <b>{0}</b>', yen(AC_PAYOUT)), f('Aoi → issuer: <b>{0}</b> next month', yen(AC_FIN))], 'pay-ac-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pay-four-party': {
      facts: [
        ['Cardholder', 'the person who holds the card and pays with it'],
        ['Issuer', 'the bank or card company that gives the card, approves payments and bills the cardholder'],
        ['Acquirer', 'the bank or company that signs up merchants, accepts their card sales and pays them'],
        ['Card network (scheme)', 'sets the rules, routes messages between acquirers and issuers, runs clearing and settlement; e.g. Visa, Mastercard, JCB'],
        ['PSP', 'payment service provider: gives the shop a checkout or terminal, one contract and connections to acquirers'],
        ['Payment facilitator', 'a PSP that signs up many small shops under its own acquirer agreement, so each shop starts fast'],
        ['Three-party model', 'one company issues cards and acquires shops itself, e.g. American Express']
      ],
      pitfalls: [
        'Thinking the network lends the money. In the four-party model the issuer gives the credit and takes the credit risk.',
        'Mixing up issuer and acquirer: the issuer is on the cardholder’s side, the acquirer on the shop’s side.',
        'Assuming the PSP is the acquirer. Some PSPs are licensed acquirers, many only connect to one.'
      ],
      uses: [
        'Choosing a payment partner: ask who is the acquirer of record and which networks it supports.',
        'Explaining a decline to a shop: the issuer decided, not the PSP or the terminal.',
        'Mapping fees: each party in the picture takes a part of the merchant’s fee.'
      ],
      interview: [
        { q: 'Who decides whether a card payment is approved?', a: 'The issuer, because it holds the account and the credit risk. The PSP, acquirer and network can block a payment for their own rules, but the yes comes from the issuer.' },
        { q: 'What is the difference between a four-party and a three-party card scheme?', a: 'In four-party schemes different banks issue cards and acquire merchants, joined by the network. In three-party schemes one company does both, so it controls pricing on both sides.' }
      ]
    },
    'pay-mdr': {
      facts: [
        ['MDR', 'merchant discount rate: the share of each card sale the acquirer charges the shop'],
        ['Interchange', 'the fee the acquirer pays the issuer on each sale; rates are set by the network by card type, region and channel'],
        ['Scheme fees', 'fees the network charges issuers and acquirers for using its system'],
        ['Acquirer margin', 'what is left of the MDR after interchange and scheme fees'],
        ['Blended pricing', 'one rate for all cards; simple, but hides the real cost of each card'],
        ['Interchange++ (IC++)', 'interchange + scheme fees passed through at cost, plus the acquirer’s markup'],
        ['Example rates', 'the rates in this lesson are examples, not any network’s real table']
      ],
      pitfalls: [
        'Blaming the PSP for the whole fee: most of the MDR is usually interchange, which the PSP does not set.',
        'Comparing offers by headline rate only: fixed fees per sale, monthly fees and chargeback fees change the total.',
        'Forgetting that premium reward cards usually carry higher interchange than plain debit cards.'
      ],
      uses: [
        'Negotiating a payment contract: ask for IC++ when your card mix has many cheap debit cards.',
        'Pricing small payments: a fixed fee per sale can cost more than the percentage on low amounts.',
        'Explaining to finance why the card fee line moves when the card mix changes.'
      ],
      interview: [
        { q: 'On a ¥10,000 sale with a 3.25% MDR and 2% interchange, what does the acquirer side keep before scheme fees?', a: 'MDR ¥325 minus interchange ¥200 = ¥125; after ¥15 of scheme fees, ¥110.' },
        { q: 'Why might a merchant prefer interchange++ pricing?', a: 'It passes through the real cost of each card, so low-cost cards such as debit cost less, and the acquirer’s markup is visible and negotiable.' }
      ]
    },
    'pay-auth-clear-settle': {
      facts: [
        ['Authorisation', 'a real-time request to the issuer; if approved, the amount is held on the card'],
        ['Hold', 'an amount reserved on the cardholder’s limit; it expires if never captured'],
        ['Capture', 'the merchant confirms the final amount it will claim; often at shipping or check-out'],
        ['Clearing', 'exchanging the final sale records between acquirer and issuer through the network, usually in batches'],
        ['Settlement', 'the actual movement of funds between issuer, network settlement bank and acquirer'],
        ['Payout', 'the acquirer or PSP pays the merchant, minus fees, on the date in the contract'],
        ['Reversal', 'cancels an authorisation before capture, so the hold is released at once']
      ],
      pitfalls: [
        'Shipping goods as soon as “approved” appears, then never capturing: the hold expires and the shop is never paid.',
        'Capturing more than was authorised: many card types allow only a small tolerance, or none.',
        'Telling a customer “we refunded you” when you only cancelled a hold: the customer sees a different thing on the statement.'
      ],
      uses: [
        'Hotels, car rental and fuel: authorise an estimate, capture the final amount.',
        'E-commerce: authorise at checkout, capture when the parcel ships.',
        'Finance: forecast cash from payout dates, not from approval times.'
      ],
      interview: [
        { q: 'What is the difference between authorisation and settlement?', a: 'Authorisation is a real-time promise from the issuer that funds are available, with a hold. Settlement is the later movement of money between banks, after clearing has fixed the final amount.' },
        { q: 'Why do issuers and acquirers settle net amounts?', a: 'Netting millions of sales into one amount per bank per cycle needs far fewer money transfers and less liquidity than paying each sale on its own.' }
      ]
    }
  });
})();
