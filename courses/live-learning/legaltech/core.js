/* Legal & LegalTech track: Foundations lessons (level 'core'): who buys legal work, how law firms charge
 * (billable hours vs fixed fees), and the legal value chain with the LegalTech tools that serve each step.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each note line has a fixed key and steps find
 * their lines by key (at() throws if a key is missing), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items), so a deep link or a jump
 * lands on the same picture as playback. Every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. Every class and id starts with lgt1- (CSS: core.css).
 * People, companies and figures are fictional examples. General education, not legal advice. */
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
  var li = function (h) { return '<div class="lgt1-li">' + h + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral lgt1-moral hidden' }); };
  /* notes(name, [[key, line], ...]) -> { code, at(key, ...) }: lines are found by key, never by text */
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = keys.indexOf(arguments[k]);
          if (hit < 0) throw new Error('legaltech core ' + name + ': note key not found: ' + arguments[k]);
          out.push(hit);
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
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };
  /* a horizontal bar row inside a card: label, bar (width in px), value */
  var brow = function (label, w, val, t) {
    return '<div class="lgt1-brow ' + t + '"><span>' + label + '</span><i style="width:' + w + 'px"></i><b>' + val + '</b></div>';
  };

  var S = [];

  /* ======================= 1. Who buys legal work ======================= */
  var wb = notes('legal-buyers', [
    ['h1', '# Who buys legal work'],
    ['l1', '- Every business creates legal work'],
    ['l2', '- Contracts, advice, disputes'],
    ['', ''],
    ['h2', '# In-house legal team (法務部)'],
    ['l3', '- Employed by the company'],
    ['l4', '- Handles most day-to-day requests'],
    ['l5', '- Owns the legal budget'],
    ['', ''],
    ['h3', '# Law firms (outside counsel)'],
    ['l6', '- Big deals, disputes, specialist areas'],
    ['l7', '- Sell lawyer time or a fixed fee'],
    ['', ''],
    ['h4', '# The legal budget'],
    ['l8', '- Staff + outside counsel + tools'],
    ['l9', '- Outside counsel: few matters, big spend'],
    ['', ''],
    ['h5', '# Where LegalTech sells'],
    ['l10', '- In-house: CLM, e-signature, compliance'],
    ['l11', '- Law firms: research, e-discovery, billing'],
    ['', ''],
    ['h6', '# In Japan'],
    ['l12', '- 法務部 staff are often not admitted lawyers'],
    ['l13', '- In-house 弁護士 numbers have grown fast'],
    ['', ''],
    ['h7', '# Takeaway'],
    ['l14', '- Companies buy legal work; tools serve both sides']
  ]);
  /* Kitsune Foods: legal requests in one year */
  var WB_REQ = [['Contracts', 840, 'blue'], ['Advice', 240, 'purple'], ['Disputes', 120, 'red']];
  var WB_TOTAL = sum(WB_REQ.map(function (r) { return r[1]; }));
  var WB_OUT = 60, WB_IN = WB_TOTAL - WB_OUT, WB_OUTPCT = Math.round(100 * WB_OUT / WB_TOTAL);
  /* legal budget in ¥ million */
  var WB_BUD = [['In-house staff', 120, 'blue'], ['Outside counsel', 150, 'amber'], ['Tools & data', 30, 'green']];
  var WB_BT = sum(WB_BUD.map(function (b) { return b[1]; }));
  var WB_OCPCT = Math.round(100 * WB_BUD[1][1] / WB_BT), WB_TOOLPCT = Math.round(100 * WB_BUD[2][1] / WB_BT);
  if (WB_TOTAL !== 1200 || WB_IN !== 1140 || WB_OUTPCT !== 5 || WB_BT !== 300 || WB_OCPCT !== 50 || WB_TOOLPCT !== 10) throw new Error('legal-buyers: data');
  var WB_PX = 0.2, WB_BPX = 1.5;
  var WB_W = ['lgt1-a-w0', 'lgt1-a-w1', 'lgt1-a-w2', 'lgt1-a-w3'];
  var WB_ALL = ['lgt1-a-co', 'lgt1-a-mix', 'lgt1-a-in', 'lgt1-a-lf', 'lgt1-a-bud', 'lgt1-a-vend', 'lgt1-a-tin', 'lgt1-a-tlf', 'lgt1-a-jp', 'lgt1-a-side', 'lgt1-a-moral'];
  var wbMix = function () {
    return hd(f('Legal requests in a year · {0}', num(WB_TOTAL))) + WB_REQ.map(function (r) { return brow(r[0], Math.round(r[1] * WB_PX), num(r[1]), r[2]); }).join('');
  };
  var wbBud = function () {
    return hd(f('Legal budget · ¥{0}M a year', WB_BT)) + '<div class="lgt1-stack">' + WB_BUD.map(function (b) {
      return '<span class="' + b[2] + '" style="width:' + Math.round(b[1] * WB_BPX) + 'px">¥' + b[1] + 'M</span>';
    }).join('') + '</div><div class="lgt1-keys">' + WB_BUD.map(function (b) { return '<em class="' + b[2] + '">' + b[0] + '</em>'; }).join('') + '</div>';
  };
  var wbIn = function (sub) { return '<b>' + 'In-house legal team' + '</b><small>' + sub + '</small>'; };
  var wbLf = function (sub) { return '<b>' + 'Law firm · Aoba Law' + '</b><small>' + sub + '</small>'; };
  S.push({
    level: 'core', id: 'legal-buyers', title: 'Who Buys Legal Work', pillar: 'Business', file: 'buyers.md',
    tag: 'Legal work is bought by <b>companies</b>: an in-house team does most of it and buys the rest from <b>law firms</b>.',
    code: wb.code,
    html: svg(
      wire('lgt1-a-w0', 'M 130 128 L 130 196', {}) + wire('lgt1-a-w1', 'M 244 236 L 296 236', {}) +
      wire('lgt1-a-w2', 'M 230 112 L 150 196', {}) + wire('lgt1-a-w3', 'M 310 112 L 390 196', {})) +
      I('lgt1-a-co', 20, 24, hd('Kitsune Foods') + '<div class="row"><span class="chip blue">' + 'Sales' + '</span><span class="chip blue">' + 'Procurement' +
        '</span><span class="chip blue">' + 'HR' + '</span><span class="chip blue">' + 'Product' + '</span></div>', { w: 228, cls: 'card gray hidden' }) +
      I('lgt1-a-mix', 270, 24, wbMix(), { w: 252, cls: 'card blue hidden' }) +
      I('lgt1-a-in', 20, 196, '', { w: 224, h: 80, cls: 'lgt1-node blue hidden' }) +
      I('lgt1-a-lf', 296, 196, '', { w: 224, h: 80, cls: 'lgt1-node amber hidden' }) +
      I('lgt1-a-bud', 20, 296, wbBud(), { w: 500, cls: 'card gray hidden' }) +
      I('lgt1-a-vend', 160, 40, '<b>' + 'LegalTech vendors' + '</b><small>' + 'software + data' + '</small>', { w: 220, h: 70, cls: 'lgt1-node green hidden' }) +
      I('lgt1-a-tin', 20, 292, hd('Sells to in-house') + '<div class="row"><span class="chip blue">CLM</span><span class="chip blue">' + 'e-signature' +
        '</span><span class="chip blue">' + 'compliance' + '</span></div>', { w: 224, cls: 'card blue hidden' }) +
      I('lgt1-a-tlf', 296, 292, hd('Sells to law firms') + '<div class="row"><span class="chip amber">' + 'research' + '</span><span class="chip amber">' + 'e-discovery' +
        '</span><span class="chip amber">' + 'billing' + '</span></div>', { w: 224, cls: 'card amber hidden' }) +
      I('lgt1-a-jp', 20, 24, hd('Legal buyers in Japan') + li('<b>法務部</b> (homubu): the company legal department. Many staff are legal specialists without bar admission.') +
        li('<b>組織内弁護士</b>: in-house lawyers admitted to the bar. Their number has grown fast since the 2000s.') +
        li('<b>法律事務所</b>: law firms, from four-lawyer offices to firms with hundreds of lawyers.'), { w: 500, cls: 'card purple hidden' }) +
      I('lgt1-a-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt1-a-moral', 0, 400, 800, 'Companies buy legal work; LegalTech sells to both sides'),
    steps: [
      { line: wb.at('h1', 'l1'), say: 'Every business creates <b>legal work</b>: sales sign contracts, procurement buys, HR hires. Our example is the food maker <b>Kitsune Foods</b>.', run: function (a) {
        side(a, 'lgt1-a-side', 'Legal work comes from the business', ['Sales sign customer contracts.', 'Procurement signs supplier contracts.', 'HR hires, and sometimes has disputes.']);
        paint(a, WB_ALL, 'lgt1-a-co lgt1-a-side'); wires(a, WB_W, '');
      }, wait: 3600 },
      { line: wb.at('l2'), say: f('In one year Kitsune Foods sends <b>{0} legal requests</b>: most are contracts, then advice, then a few disputes.', num(WB_TOTAL)), run: function (a) {
        side(a, 'lgt1-a-side', 'The request mix', [f('<b>Contracts</b>: {0} ({1}%).', num(WB_REQ[0][1]), Math.round(100 * WB_REQ[0][1] / WB_TOTAL)), f('<b>Advice</b>: {0} questions, e.g. “Can we run this campaign?”', WB_REQ[1][1]), f('<b>Disputes</b>: {0}, from late payments to a lawsuit.', WB_REQ[2][1])]);
        paint(a, WB_ALL, 'lgt1-a-co lgt1-a-mix lgt1-a-side'); wires(a, WB_W, '');
      }, wait: 3800 },
      { line: wb.at('h2', 'l3', 'l4'), say: f('The <b>in-house legal team</b> works for the company and handles most requests itself: {0} of {1}.', num(WB_IN), num(WB_TOTAL)), run: function (a) {
        a.text('lgt1-a-in', wbIn(f('6 people · {0} requests handled', num(WB_IN))));
        side(a, 'lgt1-a-side', 'In-house legal', ['Employees of the company, not a supplier.', 'They know the business and its risks.', 'They decide what to send outside.']);
        paint(a, WB_ALL, 'lgt1-a-co lgt1-a-mix lgt1-a-in lgt1-a-side'); wires(a, WB_W, 'lgt1-a-w0');
        a.send('lgt1-a-co', 'lgt1-a-in', 'request');
      }, wait: 3800 },
      { line: wb.at('h3', 'l6'), say: f('Only <b>{0} matters ({1}%)</b> go to a law firm: a big acquisition, a lawsuit, a question on foreign law.', WB_OUT, WB_OUTPCT), run: function (a) {
        a.text('lgt1-a-in', wbIn(f('6 people · {0} requests handled', num(WB_IN))));
        a.text('lgt1-a-lf', wbLf(f('{0} matters a year', WB_OUT)));
        side(a, 'lgt1-a-side', 'Outside counsel', ['A law firm hired for one <b>matter</b> (a case or a deal).', 'Chosen for skill the team lacks, or for extra hands.', 'In-house lawyers manage the firm and its bills.']);
        paint(a, WB_ALL, 'lgt1-a-co lgt1-a-mix lgt1-a-in lgt1-a-lf lgt1-a-side'); wires(a, WB_W, 'lgt1-a-w0 lgt1-a-w1');
        a.send('lgt1-a-in', 'lgt1-a-lf', 'matter');
      }, wait: 3800 },
      { line: wb.at('l7'), say: 'A law firm sells <b>lawyer time</b> (billable hours) or a <b>fixed fee</b> per piece of work. The next lesson opens that up.', run: function (a) {
        a.text('lgt1-a-in', wbIn(f('6 people · {0} requests handled', num(WB_IN))));
        a.text('lgt1-a-lf', wbLf('hours × rate, or a fixed fee'));
        side(a, 'lgt1-a-side', 'What a law firm sells', ['<b>Hours</b>: each lawyer has an hourly rate.', '<b>Fixed fee</b>: one price for a defined job.', '<b>Retainer</b>: a monthly fee for ongoing advice.']);
        paint(a, WB_ALL, 'lgt1-a-co lgt1-a-in lgt1-a-lf lgt1-a-side'); wires(a, WB_W, 'lgt1-a-w0 lgt1-a-w1');
      }, wait: 3600 },
      { line: wb.at('h4', 'l8', 'l9'), say: f('The legal budget is <b>¥{0}M</b>. Outside counsel takes {1}% of it for only {2}% of the matters.', WB_BT, WB_OCPCT, WB_OUTPCT), run: function (a) {
        a.text('lgt1-a-in', wbIn('owns the budget'));
        a.text('lgt1-a-lf', wbLf(f('¥{0}M for {1} matters', WB_BUD[1][1], WB_OUT)));
        side(a, 'lgt1-a-side', 'Where the money goes', [f('Staff ¥{0}M, outside counsel ¥{1}M, tools ¥{2}M.', WB_BUD[0][1], WB_BUD[1][1], WB_BUD[2][1]), 'Outside counsel is the biggest and least predictable line.', f('Tools are only {0}%: a small budget that must show savings.', WB_TOOLPCT)]);
        paint(a, WB_ALL, 'lgt1-a-co lgt1-a-in lgt1-a-lf lgt1-a-bud lgt1-a-side'); wires(a, WB_W, 'lgt1-a-w0 lgt1-a-w1');
      }, wait: 4000 },
      { line: wb.at('h5', 'l10', 'l11'), say: '<b>LegalTech</b> vendors sell to both buyers: workflow tools to in-house teams, research and review tools to law firms.', run: function (a) {
        a.text('lgt1-a-in', wbIn('wants speed and control'));
        a.text('lgt1-a-lf', wbLf('wants expertise at scale'));
        side(a, 'lgt1-a-side', 'Two markets', ['<b>In-house</b> buys to handle more work with the same team.', '<b>Law firms</b> buy to research and review faster.', 'Many products sell to both.']);
        paint(a, WB_ALL, 'lgt1-a-vend lgt1-a-in lgt1-a-lf lgt1-a-tin lgt1-a-tlf lgt1-a-side'); wires(a, WB_W, 'lgt1-a-w2 lgt1-a-w3');
      }, wait: 4000 },
      { line: wb.at('h6', 'l12', 'l13'), say: 'In Japan, the <b>法務部</b> often includes legal specialists who are not admitted lawyers; in-house <b>弁護士</b> are a fast-growing group.', run: function (a) {
        side(a, 'lgt1-a-side', 'Why it matters', ['Tools must suit lawyers and non-lawyer staff alike.', 'Some work must stay with an admitted lawyer.', 'You will meet both in Japanese projects.']);
        paint(a, WB_ALL, 'lgt1-a-jp lgt1-a-side'); wires(a, WB_W, '');
      }, wait: 3800 },
      { line: wb.at('h7', 'l14'), say: '<b>Companies buy legal work.</b> The in-house team does most of it, law firms do the rest, and LegalTech helps both.', run: function (a) {
        a.text('lgt1-a-in', wbIn(f('{0} requests in-house', num(WB_IN))));
        a.text('lgt1-a-lf', wbLf(f('{0} matters, ¥{1}M', WB_OUT, WB_BUD[1][1])));
        side(a, 'lgt1-a-side', 'Remember', ['Follow the requests: who sends them, who handles them.', 'Follow the money: outside counsel is the big line.', 'Ask which buyer a tool serves.']);
        paint(a, WB_ALL, 'lgt1-a-co lgt1-a-in lgt1-a-lf lgt1-a-bud lgt1-a-side lgt1-a-moral'); wires(a, WB_W, 'lgt1-a-w0 lgt1-a-w1');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Billable hours vs fixed fees ======================= */
  var bh = notes('billing-models', [
    ['h1', '# Billable hours'],
    ['l1', '- Revenue = hours billed × hourly rate'],
    ['l2', '- Utilisation = billable hours ÷ available hours'],
    ['l3', '- Realisation = collected ÷ billed'],
    ['', ''],
    ['h2', '# Leverage'],
    ['l4', '- One partner, several associates'],
    ['l5', '- Associate hours pay for the pyramid'],
    ['', ''],
    ['h3', '# One matter, two prices'],
    ['l6', '- Hourly: client carries the overrun risk'],
    ['l7', '- Fixed fee: the firm carries it'],
    ['', ''],
    ['h4', '# When AI cuts the hours'],
    ['l8', '- Hourly: faster work = less revenue'],
    ['l9', '- Fixed fee: faster work = more margin'],
    ['', ''],
    ['h5', '# Other models'],
    ['l10', '- Capped fees, success fees, subscriptions'],
    ['l11', '- Japan: monthly retainer (顧問契約)'],
    ['', ''],
    ['h6', '# Takeaway'],
    ['l12', '- The pricing model decides who gains from efficiency']
  ]);
  /* Aoba Law: one associate's year */
  var BH = { rate: 30000, avail: 2000, bill: 1600, realPct: 90, cost: 14400000 };
  var BH_UTIL = Math.round(100 * BH.bill / BH.avail);
  var BH_COLL = BH.bill * BH.realPct / 100;
  var BH_REV = BH_COLL * BH.rate;
  var BH_CPH = BH.cost / BH.bill;
  /* one supply-agreement review: hours normally, with an overrun, and with an AI first pass */
  var BM = { hours: 10, fee: 250000, over: 14, ai: 4 };
  var BM_COL = [
    { k: 'Hourly', h: BM.hours, rev: BM.hours * BH.rate, t: 'blue' },
    { k: 'Fixed fee', h: BM.hours, rev: BM.fee, t: 'purple' },
    { k: 'Hourly + AI', h: BM.ai, rev: BM.ai * BH.rate, t: 'blue' },
    { k: 'Fixed + AI', h: BM.ai, rev: BM.fee, t: 'purple' }
  ];
  BM_COL.forEach(function (c) { c.cost = c.h * BH_CPH; c.mar = c.rev - c.cost; });
  var BM_OVERCOST = BM.over * BH_CPH, BM_OVERMAR = BM.fee - BM_OVERCOST;
  if (BH_UTIL !== 80 || BH_COLL !== 1440 || BH_REV !== 43200000 || BH_CPH !== 9000 ||
    BM_COL[0].rev !== 300000 || BM_COL[0].mar !== 210000 || BM_COL[1].mar !== 160000 || BM_COL[2].rev !== 120000 ||
    BM_COL[2].mar !== 84000 || BM_COL[3].mar !== 214000 || BM_OVERCOST !== 126000 || BM_OVERMAR !== 124000) throw new Error('billing-models: data');
  /* column chart: base line y 340, 300,000 yen -> 200 px */
  var BM_BASE = 340, BM_SC = 200 / 300000, BM_X = [40, 150, 290, 400], BM_CW = 76;
  var BM_R = ids('lgt1-b-r', 4), BM_C = ids('lgt1-b-c', 4), BM_V = ids('lgt1-b-v', 4), BM_L = ids('lgt1-b-l', 4);
  var BM_ALL = BM_R.concat(BM_C, BM_V, BM_L, ['lgt1-b-form', 'lgt1-b-util', 'lgt1-b-pyr', 'lgt1-b-ax', 'lgt1-b-leg', 'lgt1-b-oth', 'lgt1-b-side', 'lgt1-b-moral']);
  var bmH = function (v) { return Math.round(v * BM_SC); };
  /* set the cost part of column k to `cost` yen (repaints position and height) */
  var bmCost = function (a, k, cost) {
    a.css('lgt1-b-c' + k, 'height', bmH(cost) + 'px'); a.css('lgt1-b-c' + k, 'top', (BM_BASE - bmH(cost)) + 'px');
  };
  var bmCols = function (on) { return on.map(function (k) { return BM_R[k] + ' ' + BM_C[k] + ' ' + BM_V[k] + ' ' + BM_L[k]; }).join(' '); };
  var bmUtil = function (stage) {
    var w = 440, bw = Math.round(w * BH.bill / BH.avail), cw = Math.round(w * BH_COLL / BH.avail);
    return hd('One associate · one year') +
      '<div class="lgt1-ubar"><span class="lgt1-u0" style="width:' + w + 'px"></span>' +
      (stage > 0 ? '<span class="lgt1-u1" style="width:' + bw + 'px"></span>' : '') +
      (stage > 1 ? '<span class="lgt1-u2" style="width:' + cw + 'px"></span>' : '') + '</div>' +
      '<div class="field"><i>' + 'Available hours' + '</i><b>' + num(BH.avail) + '</b></div>' +
      (stage > 0 ? '<div class="field blue"><i>' + f('Billable hours · utilisation {0}%', BH_UTIL) + '</i><b>' + num(BH.bill) + '</b></div>' : '') +
      (stage > 1 ? '<div class="field green"><i>' + f('Collected · realisation {0}%', BH.realPct) + '</i><b>' + num(BH_COLL) + ' h</b></div>' +
        '<div class="field green"><i>' + f('Revenue · {0} h × {1}', num(BH_COLL), yen(BH.rate)) + '</i><b>' + yen(BH_REV) + '</b></div>' : '');
  };
  S.push({
    level: 'core', id: 'billing-models', title: 'Billable Hours vs Fixed Fees', pillar: 'Business', file: 'billing.md',
    tag: 'Law firms sell <b>time</b> or a <b>fixed price</b>, and the choice decides who gains when work gets faster.',
    code: bh.code,
    html:
      I('lgt1-b-form', 20, 24, hd('How a law firm earns') + '<div class="lgt1-formula">' + 'revenue' + ' = <b>' + 'hours billed' + '</b> × <b>' + 'hourly rate' + '</b></div>' +
        '<div class="field"><i>' + 'Associate rate at Aoba Law' + '</i><b>' + yen(BH.rate) + '/h</b></div>', { w: 500, cls: 'card blue hidden' }) +
      I('lgt1-b-util', 20, 150, '', { w: 500, cls: 'card gray hidden' }) +
      I('lgt1-b-pyr', 20, 24, hd('Leverage: the pyramid') +
        '<div class="lgt1-pyr"><span class="chip purple">' + 'Partner' + '</span></div>' +
        '<div class="lgt1-pyr">' + range(4).map(function () { return '<span class="chip blue">' + 'Associate' + '</span>'; }).join('') + '</div>' +
        '<div class="lgt1-pyr">' + range(2).map(function () { return '<span class="chip gray">' + 'Paralegal' + '</span>'; }).join('') + '</div>' +
        li(f('Each associate: {0} revenue, {1} cost (salary + office).', yen(BH_REV), yen(BH.cost))) +
        li(f('The gap, {0} each, pays the partner and the firm.', yen(BH_REV - BH.cost))), { w: 500, cls: 'card purple hidden' }) +
      BM_COL.map(function (c, k) {
        return I('lgt1-b-r' + k, BM_X[k], BM_BASE - bmH(c.rev), '', { w: BM_CW, h: bmH(c.rev), cls: 'lgt1-col ' + c.t + ' hidden' }) +
          I('lgt1-b-c' + k, BM_X[k], BM_BASE - bmH(c.cost), '', { w: BM_CW, h: bmH(c.cost), cls: 'lgt1-cost hidden' }) +
          I('lgt1-b-v' + k, BM_X[k] - 22, BM_BASE - bmH(c.rev) - 24, yen(c.rev), { w: BM_CW + 44, cls: 'lgt1-val hidden' }) +
          I('lgt1-b-l' + k, BM_X[k] - 22, BM_BASE + 8, '<b>' + c.k + '</b><small>' + f('{0} hours', c.h) + '</small>', { w: BM_CW + 44, cls: 'lgt1-xl hidden' });
      }).join('') +
      I('lgt1-b-ax', 20, BM_BASE, '', { w: 500, h: 2, cls: 'lgt1-axis hidden' }) +
      I('lgt1-b-leg', 20, 24, '<span class="lgt1-sw lgt1-swr"></span>' + 'revenue to the firm' + ' <span class="lgt1-sw lgt1-swc"></span>' + 'cost of lawyer time',
        { w: 500, cls: 'lgt1-legend hidden' }) +
      I('lgt1-b-oth', 20, 24, hd('Other ways to price legal work') +
        li('<b>Capped fee</b>: hourly, but never above an agreed maximum.') +
        li('<b>Success fee</b>: part of the fee depends on the outcome, where the rules allow it.') +
        li('<b>Subscription</b>: a flat monthly price for a defined service.') +
        li('<b>顧問契約</b> (komon keiyaku): in Japan, a monthly retainer for ongoing advice is common, especially for smaller companies.'), { w: 500, cls: 'card green hidden' }) +
      I('lgt1-b-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt1-b-moral', 0, 400, 800, 'The pricing model decides who gains from efficiency'),
    steps: [
      { line: bh.at('h1', 'l1'), say: f('A law firm mostly sells <b>time</b>: revenue = hours billed × hourly rate. An associate at Aoba Law bills {0} an hour.', yen(BH.rate)), run: function (a) {
        side(a, 'lgt1-b-side', 'The billable hour', ['Lawyers record their time, often in 6-minute units.', 'Each lawyer has a rate set by seniority.', 'The client gets a bill listing the hours.']);
        a.text('lgt1-b-util', bmUtil(0));
        paint(a, BM_ALL, 'lgt1-b-form lgt1-b-util lgt1-b-side');
      }, wait: 3800 },
      { line: bh.at('l2'), say: f('<b>Utilisation</b>: of {0} available hours, {1} are billable, {2}%. The rest is training, admin and winning clients.', num(BH.avail), num(BH.bill), BH_UTIL), run: function (a) {
        side(a, 'lgt1-b-side', 'Utilisation', ['Billable ÷ available hours.', 'Firms set yearly hour targets per lawyer.', 'Non-billable work still matters, but earns nothing directly.']);
        a.text('lgt1-b-util', bmUtil(1));
        paint(a, BM_ALL, 'lgt1-b-form lgt1-b-util lgt1-b-side');
      }, wait: 3800 },
      { line: bh.at('l3'), say: f('<b>Realisation</b>: clients push back on some hours, so only {0}% is collected. Revenue: <b>{1}</b> per associate.', BH.realPct, yen(BH_REV)), run: function (a) {
        side(a, 'lgt1-b-side', 'Realisation', ['Collected ÷ billed.', 'Write-offs happen when the client says “too many hours”.', 'In-house teams review bills line by line.']);
        a.text('lgt1-b-util', bmUtil(2));
        paint(a, BM_ALL, 'lgt1-b-form lgt1-b-util lgt1-b-side');
      }, wait: 4000 },
      { line: bh.at('h2', 'l4', 'l5'), say: '<b>Leverage</b>: one partner works with several associates. Their hours earn more than they cost, and the gap pays the partner.', run: function (a) {
        side(a, 'lgt1-b-side', 'Why the pyramid', [f('Revenue per associate: {0}.', yen(BH_REV)), f('Cost per associate: {0}.', yen(BH.cost)), 'More associates per partner = more profit, while the hours last.']);
        paint(a, BM_ALL, 'lgt1-b-pyr lgt1-b-side');
      }, wait: 4000 },
      { line: bh.at('h3', 'l6'), say: f('One matter: a supply-agreement review takes {0} hours. Billed hourly, that is <b>{1}</b>. If it runs over, the client pays more.', BM.hours, yen(BM_COL[0].rev)), run: function (a) {
        side(a, 'lgt1-b-side', 'Hourly billing', [f('{0} h × {1} = {2}.', BM.hours, yen(BH.rate), yen(BM_COL[0].rev)), f('The firm’s cost: {0} h × {1} = {2}.', BM.hours, yen(BH_CPH), yen(BM_COL[0].cost)), 'The client cannot know the final price in advance.']);
        bmCost(a, 1, BM_COL[1].cost);
        paint(a, BM_ALL, bmCols([0]) + ' lgt1-b-ax lgt1-b-leg lgt1-b-side');
      }, wait: 4000 },
      { line: bh.at('l7'), say: f('A <b>fixed fee</b> of {0}: the client knows the price. If the work takes {1} hours, the firm absorbs the extra cost.', yen(BM.fee), BM.over), run: function (a) {
        side(a, 'lgt1-b-side', 'Fixed fee', [f('Planned: {0} h, cost {1}, margin {2}.', BM.hours, yen(BM_COL[1].cost), yen(BM_COL[1].mar)), f('Overrun to {0} h: cost {1}, margin only {2}.', BM.over, yen(BM_OVERCOST), yen(BM_OVERMAR)), 'The firm must scope and estimate well.']);
        bmCost(a, 1, BM_OVERCOST);
        paint(a, BM_ALL, bmCols([0, 1]) + ' lgt1-b-ax lgt1-b-leg lgt1-b-side');
        a.flash('lgt1-b-c1');
      }, wait: 4200 },
      { line: bh.at('h4', 'l8', 'l9'), say: f('An AI first pass cuts the work to <b>{0} hours</b>. Hourly revenue falls to {1}; under the fixed fee the margin rises to {2}.', BM.ai, yen(BM_COL[2].rev), yen(BM_COL[3].mar)), run: function (a) {
        side(a, 'lgt1-b-side', 'Who gains from AI?', [f('Hourly margin: {0} → {1}.', yen(BM_COL[0].mar), yen(BM_COL[2].mar)), f('Fixed-fee margin: {0} → {1}.', yen(BM_COL[1].mar), yen(BM_COL[3].mar)), 'Hourly firms lose revenue when they get faster; this slows adoption.']);
        bmCost(a, 1, BM_COL[1].cost);
        paint(a, BM_ALL, bmCols([0, 1, 2, 3]) + ' lgt1-b-ax lgt1-b-leg lgt1-b-side');
        a.flash('lgt1-b-r3');
      }, wait: 4400 },
      { line: bh.at('h5', 'l10', 'l11'), say: 'Between the two sit <b>capped fees</b>, <b>success fees</b> and <b>subscriptions</b>. In Japan, a monthly retainer, <b>顧問契約</b>, is common.', run: function (a) {
        side(a, 'lgt1-b-side', 'Clients ask for', ['Price certainty for routine work.', 'Hourly billing for open-ended disputes.', 'Reports that show value, not only hours.']);
        paint(a, BM_ALL, 'lgt1-b-oth lgt1-b-side');
      }, wait: 4000 },
      { line: bh.at('h6', 'l12'), say: 'The <b>pricing model</b> decides who gains when work gets faster: the client under hourly billing, the firm under a fixed fee.', run: function (a) {
        side(a, 'lgt1-b-side', 'Remember', ['Hours × rate × utilisation × realisation.', 'Fixed fees move the risk to the firm.', 'Efficiency tools pay off fastest under fixed prices.']);
        bmCost(a, 1, BM_COL[1].cost);
        paint(a, BM_ALL, bmCols([0, 1, 2, 3]) + ' lgt1-b-ax lgt1-b-leg lgt1-b-side lgt1-b-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. The legal value chain and the LegalTech map ======================= */
  var vc = notes('legal-value-chain', [
    ['h1', '# The legal value chain'],
    ['l1', '- Legal work follows the life of a deal'],
    ['', ''],
    ['h2', '# Advise'],
    ['l2', '- Research law and past advice'],
    ['h3', '# Draft and negotiate'],
    ['l3', '- Templates, clause library, redlines'],
    ['h4', '# Sign'],
    ['l4', '- E-signature with an audit trail'],
    ['h5', '# Manage'],
    ['l5', '- Repository, obligations, compliance'],
    ['h6', '# Resolve disputes'],
    ['l6', '- Matter management, e-discovery'],
    ['', ''],
    ['h7', '# Where the hours go'],
    ['l7', '- Contracts take the biggest share'],
    ['', ''],
    ['h8', '# Key terms'],
    ['l8', '- Matter, redline, playbook, privilege'],
    ['', ''],
    ['h9', '# Takeaway'],
    ['l9', '- Map every tool to a step in the chain']
  ]);
  /* [stage, tools, tone] */
  var VC = [
    ['Advise', 'research databases', 'purple'],
    ['Draft', 'templates · clause library', 'blue'],
    ['Negotiate', 'redlines · CLM workflow', 'blue'],
    ['Sign', 'e-signature', 'green'],
    ['Manage', 'repository · obligations', 'amber'],
    ['Resolve disputes', 'matters · e-discovery', 'red']
  ];
  /* an in-house lawyer's 40-hour week */
  var VC_WEEK = [['Contracts', 18, 'blue'], ['Advice', 8, 'purple'], ['Compliance', 6, 'amber'], ['Disputes', 4, 'red'], ['Admin', 4, 'gray']];
  var VC_WT = sum(VC_WEEK.map(function (w) { return w[1]; }));
  var VC_CPCT = Math.round(100 * VC_WEEK[0][1] / VC_WT);
  if (VC.length !== 6 || VC_WT !== 40 || VC_CPCT !== 45) throw new Error('legal-value-chain: data');
  /* snake layout: row 1 left to right (0-2), row 2 right to left (3-5) */
  var VC_POS = [[20, 30], [190, 30], [360, 30], [360, 150], [190, 150], [20, 150]], VC_NW = 150, VC_NH = 76;
  var VC_N = ids('lgt1-c-n', 6), VC_WI = ids('lgt1-c-w', 5);
  var VC_WD = ['M 170 68 L 188 68', 'M 340 68 L 358 68', 'M 435 106 L 435 148', 'M 360 188 L 342 188', 'M 190 188 L 172 188'];
  var VC_ALL = VC_N.concat(['lgt1-c-det', 'lgt1-c-week', 'lgt1-c-terms', 'lgt1-c-side', 'lgt1-c-moral']);
  var vcNodes = function (a, showTools, on) {
    VC.forEach(function (s, k) { a.text('lgt1-c-n' + k, '<b>' + (k + 1) + ' · ' + s[0] + '</b>' + (showTools ? '<small>' + s[1] + '</small>' : '')); });
    mark(a, VC_N, on.map(function (k) { return 'lgt1-c-n' + k; }), 'lgt1-on');
    mark(a, VC_N, on.length ? VC_N.filter(function (n, k) { return on.indexOf(k) < 0; }) : [], 'lgt1-dim');
  };
  var vcDet = function (a, title, items, t) { a.text('lgt1-c-det', hd(title) + items.map(li).join('')); tone(a, 'lgt1-c-det', t); };
  var vcWeek = function () {
    return hd(f('An in-house lawyer’s week · {0} hours', VC_WT)) + '<div class="lgt1-stack">' + VC_WEEK.map(function (w) {
      return '<span class="' + w[2] + '" style="width:' + Math.round(w[1] * 11.5) + 'px">' + w[1] + 'h</span>';
    }).join('') + '</div><div class="lgt1-keys">' + VC_WEEK.map(function (w) { return '<em class="' + w[2] + '">' + w[0] + '</em>'; }).join('') + '</div>';
  };
  S.push({
    level: 'core', id: 'legal-value-chain', title: 'The Legal Value Chain and the LegalTech Map', pillar: 'Value chain', file: 'value-chain.md',
    tag: 'Legal work follows a deal from <b>advice</b> to <b>dispute</b>, and every LegalTech tool serves one step of that chain.',
    code: vc.code,
    html: svg(VC_WD.map(function (d, k) { return wire('lgt1-c-w' + k, d, {}); }).join('')) +
      VC.map(function (s, k) { return I('lgt1-c-n' + k, VC_POS[k][0], VC_POS[k][1], '', { w: VC_NW, h: VC_NH, cls: 'lgt1-node ' + s[2] + ' hidden' }); }).join('') +
      I('lgt1-c-det', 20, 252, '', { w: 500, cls: 'card gray hidden' }) +
      I('lgt1-c-week', 20, 252, vcWeek(), { w: 500, cls: 'card blue hidden' }) +
      I('lgt1-c-terms', 20, 24, hd('Words you will hear') +
        li('<b>Matter</b>: one case, deal or project a lawyer works on. Work and bills are filed by matter.') +
        li('<b>Redline</b>: a draft showing the other side’s changes as marked-up edits.') +
        li('<b>Playbook</b>: the team’s rules for each clause: what we accept and what we refuse.') +
        li('<b>Privilege</b>: protection that keeps lawyer–client advice from being disclosed. In Japan the protection is narrower than in common-law countries.') +
        li('<b>Counsel</b>: a lawyer; outside counsel = a law firm.'), { w: 500, cls: 'card purple hidden' }) +
      I('lgt1-c-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt1-c-moral', 0, 400, 800, 'Map every tool to a step in the chain'),
    steps: [
      { line: vc.at('h1', 'l1'), say: 'Legal work follows the life of a deal in <b>six steps</b>: advise, draft, negotiate, sign, manage, and sometimes resolve a dispute.', run: function (a) {
        vcNodes(a, false, []);
        vcDet(a, 'Example: Kitsune Foods buys from a new supplier', ['Can we work with this supplier? → <b>advise</b>', 'Write and agree the contract → <b>draft, negotiate, sign</b>', 'Deliveries, prices, renewal → <b>manage</b>; late goods → maybe a <b>dispute</b>'], 'gray');
        side(a, 'lgt1-c-side', 'The value chain', ['Each step turns a business need into a protected deal.', 'Most deals never reach step 6.', 'Tools are sold step by step.']);
        paint(a, VC_ALL, VC_N.join(' ') + ' lgt1-c-det lgt1-c-side'); wires(a, VC_WI, VC_WI.join(' '));
      }, wait: 4000 },
      { line: vc.at('h2', 'l2'), say: '<b>Advise</b>: lawyers research laws, cases and past internal advice. Tools: legal research databases and knowledge bases.', run: function (a) {
        vcNodes(a, false, [0]);
        vcDet(a, '1 · Advise', ['Legal research databases: laws, court decisions, commentary.', 'Internal knowledge base: “what did we advise last time?”', 'AI research assistants: newer, and must cite their sources.'], 'purple');
        side(a, 'lgt1-c-side', 'Buyer', ['Law firms are the biggest buyers of research tools.', 'In-house teams buy them too.']);
        paint(a, VC_ALL, VC_N.join(' ') + ' lgt1-c-det lgt1-c-side'); wires(a, VC_WI, VC_WI.join(' '));
      }, wait: 3800 },
      { line: vc.at('h3', 'l3'), say: '<b>Draft and negotiate</b>: start from a template, choose approved clauses, then trade <b>redlines</b> with the other side.', run: function (a) {
        vcNodes(a, false, [1, 2]);
        vcDet(a, '2–3 · Draft and negotiate', ['<b>Templates</b> and a <b>clause library</b> of approved wording.', '<b>Redlines</b>: each side marks its changes in the draft.', '<b>CLM workflow</b> tracks versions, comments and approvals.'], 'blue');
        side(a, 'lgt1-c-side', 'The busiest steps', ['Most in-house hours are spent here.', 'Small contracts (NDAs) repeat the same issues.', 'That repetition is why automation works.']);
        paint(a, VC_ALL, VC_N.join(' ') + ' lgt1-c-det lgt1-c-side'); wires(a, VC_WI, VC_WI.join(' '));
      }, wait: 4000 },
      { line: vc.at('h4', 'l4'), say: '<b>Sign</b>: an <b>e-signature</b> service sends the final document, records who signed and when, and seals it against changes.', run: function (a) {
        vcNodes(a, false, [3]);
        vcDet(a, '4 · Sign', ['Send → identify the signer → sign → seal the file.', 'An <b>audit trail</b> records every event with a time stamp.', 'In Japan this replaces the company seal (hanko) on many contracts.'], 'green');
        side(a, 'lgt1-c-side', 'Why it matters', ['Days of posting paper become minutes.', 'The signed file is easy to find later.']);
        paint(a, VC_ALL, VC_N.join(' ') + ' lgt1-c-det lgt1-c-side'); wires(a, VC_WI, VC_WI.join(' '));
      }, wait: 3800 },
      { line: vc.at('h5', 'l5'), say: '<b>Manage</b>: store the signed contract, track its <b>obligations</b> and renewal dates, and keep the company compliant.', run: function (a) {
        vcNodes(a, false, [4]);
        vcDet(a, '5 · Manage', ['<b>Repository</b>: one searchable home for signed contracts.', '<b>Obligations</b>: deliver, pay, report, renew or end on time.', '<b>Compliance</b> tools: policies, training, attestations.'], 'amber');
        side(a, 'lgt1-c-side', 'Often forgotten', ['Contracts signed and then filed away still bind the company.', 'A missed renewal date can cost a year of fees.']);
        paint(a, VC_ALL, VC_N.join(' ') + ' lgt1-c-det lgt1-c-side'); wires(a, VC_WI, VC_WI.join(' '));
      }, wait: 3800 },
      { line: vc.at('h6', 'l6'), say: '<b>Resolve disputes</b>: track each case as a <b>matter</b> with budget and deadlines; collect and review evidence with <b>e-discovery</b> tools.', run: function (a) {
        vcNodes(a, false, [5]);
        vcDet(a, '6 · Resolve disputes', ['<b>Matter management</b>: parties, deadlines, documents, budget.', '<b>E-billing</b>: law-firm invoices checked against the budget.', '<b>E-discovery</b>: find relevant evidence in large volumes of data.'], 'red');
        side(a, 'lgt1-c-side', 'Rare but costly', ['Few matters, but they use most of the outside-counsel budget.', 'Good contracts upstream mean fewer disputes.']);
        paint(a, VC_ALL, VC_N.join(' ') + ' lgt1-c-det lgt1-c-side'); wires(a, VC_WI, VC_WI.join(' '));
      }, wait: 4000 },
      { line: vc.at('h7', 'l7'), say: f('Where does an in-house lawyer’s week go? <b>Contracts take {0} of {1} hours ({2}%)</b>, so contract tools are the biggest category.', VC_WEEK[0][1], VC_WT, VC_CPCT), run: function (a) {
        vcNodes(a, true, [1, 2, 3, 4]);
        side(a, 'lgt1-c-side', 'Follow the hours', ['Tools for steps 2–5 are called <b>CLM</b>: contract lifecycle management.', 'The next level opens CLM up.']);
        paint(a, VC_ALL, VC_N.join(' ') + ' lgt1-c-week lgt1-c-side'); wires(a, VC_WI, VC_WI.join(' '));
      }, wait: 4200 },
      { line: vc.at('h8', 'l8'), say: 'Four words you will hear every day: <b>matter</b>, <b>redline</b>, <b>playbook</b> and <b>privilege</b>.', run: function (a) {
        side(a, 'lgt1-c-side', 'Tip', ['Ask “which matter?” before you file anything.', 'Every IT design for legal starts from the matter and the contract.']);
        paint(a, VC_ALL, 'lgt1-c-terms lgt1-c-side'); wires(a, VC_WI, '');
      }, wait: 4000 },
      { line: vc.at('h9', 'l9'), say: 'When you meet a LegalTech product, ask <b>which step of the chain</b> it serves and who does that step today.', run: function (a) {
        vcNodes(a, true, []);
        side(a, 'lgt1-c-side', 'Remember', ['Advise → draft → negotiate → sign → manage → resolve.', 'Contracts use the most hours.', 'One tool, one step, one buyer.']);
        paint(a, VC_ALL, VC_N.join(' ') + ' lgt1-c-week lgt1-c-side lgt1-c-moral'); wires(a, VC_WI, VC_WI.join(' '));
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'legal-buyers': {
      facts: [
        ['In-house legal team', 'Lawyers and legal staff employed by a company; in Japan the 法務部 (homubu)'],
        ['Outside counsel', 'A law firm hired by the company for a specific matter'],
        ['Matter', 'One case, deal or project; work, documents and bills are filed by matter'],
        ['Legal spend', 'Staff + outside counsel + tools; outside counsel is usually the least predictable line'],
        ['Legal operations', 'The team or role that runs legal as a business: budget, vendors, tools, data']
      ],
      pitfalls: [
        'Assuming the buyer of LegalTech is always a lawyer: in many companies legal operations or IT choose the tool.',
        'Counting matters instead of money: a few outside-counsel matters can be half the budget.',
        'Forgetting the business units: they create the requests, so they must be able to use the intake channel.'
      ],
      uses: [
        'Sizing a LegalTech market: count in-house teams and law firms separately.',
        'A legal department’s yearly budget review: staff vs outside counsel vs tools.',
        'Designing an intake portal that routes requests to in-house lawyers or to a firm.'
      ],
      interview: [
        { q: 'Who are the main buyers of legal services, and how do they differ?', a: 'Companies, through their in-house legal team, which handles most day-to-day work, and law firms, which sell specialist and peak work by the hour or for a fixed fee. In-house teams want control and speed; firms want expertise at scale.' },
        { q: 'Why might a legal department want a tool when outside counsel is half its budget?', a: 'Tools let the team handle more work itself, so fewer matters go out, and they give data to manage firms’ bills. A small tool budget can cut a large outside-counsel line.' }
      ]
    },
    'billing-models': {
      facts: [
        ['Billable hour', 'Time recorded against a matter and charged at the lawyer’s hourly rate'],
        ['Utilisation', 'Billable hours ÷ available hours'],
        ['Realisation', 'Amount collected ÷ amount billed at standard rates'],
        ['Leverage', 'Number of associates per partner; more leverage, more profit per partner while hours last'],
        ['Fixed fee', 'One price for a defined scope; the firm carries the overrun risk'],
        ['顧問契約 (komon keiyaku)', 'A monthly retainer for ongoing legal advice, common in Japan']
      ],
      pitfalls: [
        'Thinking AI is welcome everywhere: under hourly billing it cuts the firm’s revenue unless prices change.',
        'Setting a fixed fee without a clear scope: every extra round of negotiation is unpaid.',
        'Reading utilisation alone: high utilisation with low realisation means clients refuse the bills.'
      ],
      uses: [
        'A law firm pricing a repeatable service (NDA reviews, standard leases) as a fixed fee.',
        'An in-house team negotiating capped fees with its panel of firms.',
        'A LegalTech vendor explaining its value differently to hourly and fixed-fee firms.'
      ],
      interview: [
        { q: 'Why can efficiency hurt a law firm that bills by the hour?', a: 'Revenue is hours × rate. If a tool halves the hours, revenue halves too, while the client keeps the saving. Under a fixed fee the firm keeps the saving as margin, so it has a reason to adopt the tool.' },
        { q: 'What is realisation, and why does it matter?', a: 'The share of billed value actually collected. Low realisation means clients dispute the hours; it shows pricing or scoping problems that utilisation alone hides.' }
      ]
    },
    'legal-value-chain': {
      facts: [
        ['Legal value chain', 'Advise → draft → negotiate → sign → manage → resolve disputes'],
        ['CLM', 'Contract lifecycle management: tools for the draft-to-manage steps'],
        ['Redline', 'A marked-up draft showing changes; also the act of marking them'],
        ['Playbook', 'Rules for each clause: preferred position, fallbacks, and what to refuse'],
        ['E-discovery', 'Finding, preserving and reviewing electronic evidence for a dispute'],
        ['Privilege', 'Protection of lawyer–client communications from disclosure; its scope differs by country']
      ],
      pitfalls: [
        'Buying a tool for one step and expecting it to fix the whole chain.',
        'Ignoring step 5: signed contracts with unmanaged obligations still create risk.',
        'Assuming common-law privilege rules apply in Japan; the protection there is narrower.'
      ],
      uses: [
        'Mapping a legal team’s current tools onto the chain to find gaps.',
        'Positioning a LegalTech product: which step, which buyer, which hours it saves.',
        'Planning a roadmap: start where the hours are (contracts), then extend.'
      ],
      interview: [
        { q: 'Walk me through the legal value chain and name one tool per step.', a: 'Advise (research databases), draft (templates, clause library), negotiate (redlining, CLM workflow), sign (e-signature), manage (contract repository, obligation tracking, compliance tools), resolve disputes (matter management, e-discovery).' },
        { q: 'Why is CLM the largest LegalTech category for in-house teams?', a: 'Contracts take the biggest share of in-house hours, and the work repeats, so templates, workflow and automation save the most time there.' }
      ]
    }
  });
})();
