/* Freelancing & Consulting track: Advanced lessons (level 'adv'): contract essentials, stopping scope creep,
 * and cash flow. Stage is 800 x 450 px; NOTES panel lines are found by key (notes().at).
 * Every number on stage comes from the fixed data at the top of each lesson, with checks that throw.
 * Every step paints its visible items; jumping replays the steps. Classes and ids start with fz3-
 * (CSS: advanced.css; shared fz- pieces in core.css). People, companies and figures are fictional examples.
 * Contract content is general education, not legal advice. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var F = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (rows, name) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var painter = function (ids) {
    var all = ids.split(' ');
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      a.hide(all.filter(function (x) { return on.indexOf(x) < 0; }));
      if (on.length) a.show(on);
    };
  };

  var S = [];

  /* ======================= 7. Contract Essentials ======================= */
  var ce = notes([
    ['h', '# Contract Essentials'],
    ['h2', 'Write it down while everyone is friendly'],
    ['', ''],
    ['cl', '# Clauses that protect both sides'],
    ['k1', '- Scope and deliverables (what is in and out)'],
    ['k2', '- Acceptance: review time, then it counts as accepted'],
    ['k3', '- Payment: deposit, due date, late fee'],
    ['k4', '- Change requests: in writing, with price and date'],
    ['k5', '- IP: client owns the work once paid; you keep your tools'],
    ['k6', '- Confidentiality'],
    ['k7', '- Liability cap: usually up to the fees paid'],
    ['k8', '- Termination: notice period, pay for work done'],
    ['', ''],
    ['st', '# Structure'],
    ['st1', '- Master agreement: legal terms, signed once'],
    ['st2', '- Statement of work (SOW): one per project'],
    ['', ''],
    ['ed', '# Note'],
    ['ed1', '- General education, not legal advice'],
    ['ed2', '- Have a lawyer review your template once']
  ], 'contract-essentials');
  var CE_K = ['Parties, dates, term', 'Scope and deliverables', 'Acceptance: 5 business days', 'Payment: 30% upfront, 30 days',
    'Change requests: written + priced', 'IP: transfers on full payment', 'Confidentiality', 'Liability cap: fees paid', 'Termination: 14 days notice'];
  /* each event: [clause index, client says, how the clause helps, shield label] */
  var CE_EV = [
    [1, '“Can you also add a mobile app? It’s small.”', 'The app is <b>out of scope</b>. It becomes a change request with its own price and date.', 'scope'],
    [2, '“We’ll review it next month.”', 'After <b>5 business days</b> without comments the delivery counts as accepted, and you can invoice.', 'acceptance'],
    [3, '“Finance is busy; your invoice will be 45 days late.”', 'The contract says <b>30 days</b>, with a late fee. The 30% deposit means you never carry all the risk.', 'payment'],
    [5, '“We want the code and your reusable library too.”', 'The client <b>owns the deliverables</b> once paid; your own pre-existing tools stay yours, under a licence.', 'IP'],
    [7, '“A bug cost us ¥5M in sales. You pay for it.”', 'A <b>liability cap</b> limits what you can owe, often to the fees paid, where the law allows. Insurance helps too.', 'liability'],
    [8, '“We’re stopping the project tomorrow.”', 'The <b>termination</b> clause gives 14 days notice and payment for all work done so far.', 'exit']
  ];
  if (CE_K.length !== 9 || CE_EV.length !== 6 || CE_EV.some(function (e) { return !CE_K[e[0]]; })) throw new Error('contract-essentials: data');
  var ceDoc = CE_K.map(function (k, j) { return '<div class="fz-line gray" id="fz3-ce-k' + j + '"><i>' + (j + 1) + '</i><span>' + k + '</span></div>'; }).join('');
  var ceShield = CE_EV.map(function (e, j) { return '<span class="chip green hidden" id="fz3-ce-s' + j + '">✓ ' + e[3] + '</span>'; }).join('');
  var CE_SH = CE_EV.map(function (e, j) { return 'fz3-ce-s' + j; });
  var cePaint = painter('fz3-ce-doc fz3-ce-ev fz3-ce-fx fz3-ce-sh fz3-ce-st fz3-ce-ed fz3-ce-moral ' + CE_SH.join(' '));
  var ceHi = function (a, j) {
    a.rm(CE_K.map(function (k, i) { return 'fz3-ce-k' + i; }), 'fz-hi'); tone(a, CE_K.map(function (k, i) { return 'fz3-ce-k' + i; }), 'gray');
    if (j !== null) { a.add('fz3-ce-k' + j, 'fz-hi'); tone(a, 'fz3-ce-k' + j, 'blue'); }
  };
  var ceEvent = function (a, n) {
    var e = CE_EV[n];
    cePaint(a, 'fz3-ce-doc fz3-ce-ev fz3-ce-fx fz3-ce-sh ' + CE_SH.slice(0, n + 1).join(' '));
    ceHi(a, e[0]);
    a.set('fz3-ce-evt', e[1]); a.text('fz3-ce-fxt', e[2]);
    tone(a, 'fz3-ce-ev', 'red');
    a.send('fz3-ce-k' + e[0], 'fz3-ce-fx', '§' + (e[0] + 1));
  };
  S.push({
    level: 'adv', id: 'contract-essentials', title: 'Contract Essentials', pillar: 'Legal', file: 'contract-essentials.md',
    tag: 'A written contract turns the usual <b>freelance disputes</b> into a clause you already agreed on.',
    code: ce.code,
    html:
      I('fz3-ce-doc', 20, 24, '<div class="hd">Contract · Hoshino Logistics</div>' + ceDoc, { w: 300, cls: 'card gray fz3-doc hidden' }) +
      I('fz3-ce-ev', 350, 24, '<div class="hd">The client says</div><div class="fz3-ev" id="fz3-ce-evt"></div>', { w: 430, cls: 'card red hidden' }) +
      I('fz3-ce-fx', 350, 138, '<div class="hd">The contract says</div><div class="fz3-fx" id="fz3-ce-fxt"></div>', { w: 430, cls: 'card green hidden' }) +
      I('fz3-ce-sh', 350, 262, '<div class="fz-cap">Protected so far</div><div class="fz3-shield">' + ceShield + '</div>', { w: 430, cls: 'hidden' }) +
      I('fz3-ce-st', 350, 24, '<div class="hd">Two layers</div><div class="fz3-two">' +
        '<div class="purple"><b>Master agreement</b>Legal terms: payment, IP, liability, exit. Signed once.</div>' +
        '<div class="blue"><b>SOW per project</b>Scope, deliverables, price, dates. One page each time.</div></div>', { w: 430, cls: 'card purple hidden' }) +
      I('fz3-ce-ed', 350, 150, '<div class="hd">Before you use a template</div><div class="fz3-fx">This is general education, <b>not legal advice</b>. Laws differ by country: have a lawyer review your template once, then reuse it.</div>',
        { w: 430, cls: 'card amber hidden' }) +
      moral('fz3-ce-moral', 'Agree on the hard parts while everyone is friendly'),
    steps: [
      { line: ce.at('h', 'h2'), say: 'The client says “Let’s just start, we trust each other.” Trust is good; <b>writing it down</b> keeps the trust when something goes wrong.', run: function (a) {
        cePaint(a, 'fz3-ce-doc fz3-ce-ev'); ceHi(a, null); tone(a, 'fz3-ce-ev', 'amber');
        a.text('fz3-ce-evt', '“Let’s just start. We trust each other.”');
      }, wait: 3800 },
      { line: ce.at('cl', 'k1', 'k4'), say: 'A request arrives that was never discussed. The <b>scope</b> clause says it is out, so it becomes a priced <b>change request</b>.', run: function (a) {
        ceEvent(a, 0); a.add('fz3-ce-k4', 'fz-hi'); tone(a, 'fz3-ce-k4', 'blue');
      }, wait: 4000 },
      { line: ce.at('k2'), say: 'The client goes quiet after delivery. An <b>acceptance</b> window means silence does not block your invoice forever.', run: function (a) {
        ceEvent(a, 1);
      }, wait: 3800 },
      { line: ce.at('k3'), say: '<b>Payment terms</b>: a deposit, a due date and a late fee set clear expectations before the first invoice.', run: function (a) {
        ceEvent(a, 2);
      }, wait: 3800 },
      { line: ce.at('k5'), say: 'Who owns what? The client gets the <b>deliverables once paid</b>; your reusable tools stay yours.', run: function (a) {
        ceEvent(a, 3);
      }, wait: 3800 },
      { line: ce.at('k7'), say: 'A bug causes a big loss. A <b>liability cap</b> keeps one mistake from ending your business.', run: function (a) {
        ceEvent(a, 4);
      }, wait: 3800 },
      { line: ce.at('k8'), say: 'The project stops suddenly. <b>Termination</b> terms give notice and pay for the work already done.', run: function (a) {
        ceEvent(a, 5);
      }, wait: 3800 },
      { line: ce.at('st', 'st1', 'st2'), say: 'Keep it light with <b>two layers</b>: a master agreement signed once, and a one-page statement of work for each project.', run: function (a) {
        cePaint(a, 'fz3-ce-doc fz3-ce-st fz3-ce-sh ' + CE_SH.join(' ')); ceHi(a, null);
      }, wait: 4000 },
      { line: ce.at('ed', 'ed1', 'ed2'), say: 'Laws differ by country, so treat this as a checklist, <b>not legal advice</b>. Have a lawyer review your template once.', run: function (a) {
        cePaint(a, 'fz3-ce-doc fz3-ce-st fz3-ce-ed'); ceHi(a, null);
      }, wait: 3800 },
      { say: 'Agree on the <b>hard parts</b> while everyone is friendly.', run: function (a) {
        cePaint(a, 'fz3-ce-doc fz3-ce-st fz3-ce-ed fz3-ce-moral'); ceHi(a, null);
      }, wait: 3200 }
    ]
  });

  /* ======================= 8. Stopping Scope Creep ======================= */
  var sc = notes([
    ['h', '# Stopping Scope Creep'],
    ['h2', 'Many small “quick favours” add up to a big unpaid job'],
    ['', ''],
    ['deal', '# The deal (from the pricing lesson)'],
    ['deal1', '- Fixed price ¥637,500, budget 75 h'],
    ['deal2', '- Base work done in 60 h: ¥10,625/h'],
    ['', ''],
    ['asks', '# The asks'],
    ['a1', '- “One more filter?” +4 h'],
    ['a2', '- “Export to Excel?” +6 h · “New colours?” +3 h'],
    ['a3', '- “A second dashboard?” +8 h · weekly calls +5 h'],
    ['sum', '- 26 h unpaid: rate falls to ¥7,413/h'],
    ['', ''],
    ['cr', '# Change request process'],
    ['cr1', '- Log → estimate → price → approve in writing → schedule'],
    ['bill', '- Bill the real changes: 19 h × ¥8,500 = ¥161,500'],
    ['gw', '- Small goodwill (7 h): say it out loud'],
    ['', ''],
    ['res', '# Result'],
    ['res1', '- ¥799,000 ÷ 86 h = ¥9,291/h, above the floor']
  ], 'scope-creep');
  var SC_PRICE = 637500, SC_BUDGET = 75, SC_BASE = 60, SC_RATE = 8500, SC_FLOOR = 8300;
  var SC_ASK = [['One more filter', 4, 0], ['Export to Excel', 6, 1], ['New colours', 3, 0], ['Second dashboard', 8, 1], ['Weekly calls', 5, 1]];
  var scSum = function (n) { var t = SC_BASE; for (var k = 0; k < n; k++) t += SC_ASK[k][1]; return t; };
  var SC_HOURS = scSum(5), SC_CREEP = SC_HOURS - SC_BASE;
  var SC_BILLH = SC_ASK.filter(function (x) { return x[2]; }).reduce(function (s, x) { return s + x[1]; }, 0);
  var SC_FREEH = SC_CREEP - SC_BILLH, SC_BILL = SC_BILLH * SC_RATE, SC_REV = SC_PRICE + SC_BILL;
  var scRate = function (rev, h) { return Math.round(rev / h); };
  if (SC_HOURS !== 86 || SC_CREEP !== 26 || SC_BILLH !== 19 || SC_FREEH !== 7 || SC_BILL !== 161500 || SC_REV !== 799000 ||
    scRate(SC_PRICE, SC_BASE) !== 10625 || scRate(SC_PRICE, SC_HOURS) !== 7413 || scRate(SC_REV, SC_HOURS) !== 9291 ||
    scRate(SC_PRICE, scSum(1)) !== 9961 || scRate(SC_PRICE, scSum(3)) !== 8733 || SC_CREEP * SC_RATE !== 221000) throw new Error('scope-creep: data');
  var SC_PX = 7; /* px per hour, 0..100 h */
  var scBlk = function (id, from, h, label, cls) {
    return '<div class="fz3-blk ' + cls + '" id="' + id + '" style="left:' + (from * SC_PX) + 'px;width:' + (h * SC_PX) + 'px">' + label + '</div>';
  };
  var scBlocks = scBlk('fz3-sc-b', 0, SC_BASE, F('base work {h} h', { h: SC_BASE }), 'green') +
    SC_ASK.map(function (x, k) { return scBlk('fz3-sc-x' + k, scSum(k), x[1], '+' + x[1], 'amber hidden'); }).join('');
  var SC_X = SC_ASK.map(function (x, k) { return 'fz3-sc-x' + k; });
  var scList = SC_ASK.map(function (x, k) {
    return '<div class="fz-line amber fz3-ask hidden" id="fz3-sc-l' + k + '"><span>' + x[0] + ' · ' + x[1] + ' h</span><em id="fz3-sc-e' + k + '">free?</em></div>';
  }).join('');
  var SC_L = SC_ASK.map(function (x, k) { return 'fz3-sc-l' + k; });
  var scPaint = painter('fz3-sc-bar fz3-sc-list fz3-sc-g fz3-sc-cr fz3-sc-moral ' + SC_X.join(' ') + ' ' + SC_L.join(' '));
  var scUpto = function (n) { return SC_X.slice(0, n).concat(SC_L.slice(0, n)).join(' '); };
  var scGauge = function (a, rev, h) {
    var r = scRate(rev, h);
    a.text('fz3-sc-rev', yen(rev)); a.text('fz3-sc-hrs', h + ' h'); a.set('fz3-sc-rate', yen(r));
    tone(a, 'fz3-sc-rl', r < SC_FLOOR ? 'red' : 'green');
  };
  var scScale = [0, 25, 50, 75, 100].map(function (h) { return '<span style="left:' + (h * SC_PX) + 'px">' + h + ' h</span>'; }).join('');
  S.push({
    level: 'adv', id: 'scope-creep', title: 'Stopping Scope Creep', pillar: 'Delivery', file: 'scope-creep.md',
    tag: 'Small favours add up. A simple <b>change request</b> habit protects your rate and the relationship.',
    code: sc.code,
    html:
      I('fz3-sc-bar', 20, 26, '<div class="hd">Hours on a fixed-price job</div><div class="fz3-track" style="width:' + (100 * SC_PX) + 'px">' + scBlocks +
        '<div class="fz3-budget" style="left:' + (SC_BUDGET * SC_PX) + 'px"><span>' + F('budget {h} h', { h: SC_BUDGET }) + '</span></div></div>' +
        '<div class="fz3-scale" style="width:' + (100 * SC_PX) + 'px">' + scScale + '</div>', { w: 760, cls: 'card gray hidden' }) +
      I('fz3-sc-list', 20, 150, '<div class="hd">“Could you just…?”</div>' + scList, { w: 350, cls: 'card amber hidden' }) +
      I('fz3-sc-g', 400, 150, '<div class="hd">Effective rate</div>' +
        '<div class="fz-line gray"><span>Revenue</span><b id="fz3-sc-rev"></b></div>' +
        '<div class="fz-line gray"><span>Hours worked</span><b id="fz3-sc-hrs"></b></div>' +
        '<div class="fz-line green fz-hi" id="fz3-sc-rl"><span>' + F('Per hour (floor {f})', { f: yen(SC_FLOOR) }) + '</span><b id="fz3-sc-rate"></b></div>',
        { w: 380, cls: 'card blue hidden' }) +
      I('fz3-sc-cr', 400, 296, '<div class="hd">Change request</div><div class="fz3-flow">' +
        '<span class="chip blue">Log</span><b>→</b><span class="chip blue">Estimate</span><b>→</b><span class="chip blue">Price</span><b>→</b>' +
        '<span class="chip green">Approve</span><b>→</b><span class="chip purple">Schedule</span></div>', { w: 380, cls: 'card purple hidden' }) +
      moral('fz3-sc-moral', 'Every change gets a name, a price and a yes in writing'),
    steps: [
      { line: sc.at('h', 'deal', 'deal1', 'deal2'), say: F('The fixed-price dashboard: {p} with a 75-hour budget. The base work took {h} hours, so you earned <b>{r}</b> an hour.', { p: yen(SC_PRICE), h: SC_BASE, r: yen(scRate(SC_PRICE, SC_BASE)) }), run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g'); scGauge(a, SC_PRICE, SC_BASE);
      }, wait: 3800 },
      { line: sc.at('asks', 'a1'), say: F('“Could you just add <b>one more filter</b>?” Four hours. Saying yes feels friendly. Rate: {r}.', { r: yen(scRate(SC_PRICE, scSum(1))) }), run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g fz3-sc-list ' + scUpto(1)); scGauge(a, SC_PRICE, scSum(1));
      }, wait: 3600 },
      { line: sc.at('a2'), say: F('Then an <b>Excel export</b> and <b>new colours</b>. Nine more hours, still no paperwork. Rate: {r}.', { r: yen(scRate(SC_PRICE, scSum(3))) }), run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g fz3-sc-list ' + scUpto(3)); scGauge(a, SC_PRICE, scSum(3));
      }, wait: 3600 },
      { line: sc.at('a3', 'sum'), say: F('A <b>second dashboard</b> and weekly calls push you past the budget. At {h} hours you earn {r}, <b>below your floor</b>.', { h: SC_HOURS, r: yen(scRate(SC_PRICE, SC_HOURS)) }), run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g fz3-sc-list ' + scUpto(5)); scGauge(a, SC_PRICE, SC_HOURS);
        tone(a, SC_X.slice(3).join(' '), 'red');
      }, wait: 4000 },
      { line: sc.at('sum'), say: F('No single ask was big, and nobody kept count. Together they are {h} hours, about <b>{v}</b> of free work.', { h: SC_CREEP, v: yen(SC_CREEP * SC_RATE) }), run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g fz3-sc-list ' + scUpto(5)); a.flash(SC_X.join(' '));
      }, wait: 3800 },
      { line: sc.at('cr', 'cr1'), say: 'The fix is a light <b>change request</b> habit: log the ask, estimate it, price it, get a written yes, then schedule it.', run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g fz3-sc-list fz3-sc-cr ' + scUpto(5));
      }, wait: 4000 },
      { line: sc.at('bill'), say: F('The export, the second dashboard and the calls are real changes: {h} h × {r} = <b>{b}</b>, agreed by email before you start.', { h: SC_BILLH, r: yen(SC_RATE), b: yen(SC_BILL) }), run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g fz3-sc-list fz3-sc-cr ' + scUpto(5));
        SC_ASK.forEach(function (x, k) {
          if (!x[2]) return;
          a.rm('fz3-sc-x' + k, 'amber red'); a.add('fz3-sc-x' + k, 'blue'); tone(a, 'fz3-sc-l' + k, 'blue'); a.text('fz3-sc-e' + k, 'billed');
        });
      }, wait: 4000 },
      { line: sc.at('gw'), say: F('The two tiny asks ({h} h) you give as <b>goodwill</b>, and you say so: “No charge for these two.” Now it is a gift, not an expectation.', { h: SC_FREEH }), run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g fz3-sc-list fz3-sc-cr ' + scUpto(5));
        SC_ASK.forEach(function (x, k) {
          if (x[2]) return;
          a.rm('fz3-sc-x' + k, 'amber red'); a.add('fz3-sc-x' + k, 'gray'); tone(a, 'fz3-sc-l' + k, 'gray'); a.text('fz3-sc-e' + k, 'goodwill');
        });
      }, wait: 4000 },
      { line: sc.at('res', 'res1'), say: F('Same hours, different result: {v} for {h} hours is <b>{r}</b> an hour, back above the floor.', { v: yen(SC_REV), h: SC_HOURS, r: yen(scRate(SC_REV, SC_HOURS)) }), run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g fz3-sc-list fz3-sc-cr ' + scUpto(5)); scGauge(a, SC_REV, SC_HOURS);
      }, wait: 3800 },
      { say: 'Every change gets a <b>name, a price and a yes</b> in writing.', run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g fz3-sc-list fz3-sc-cr fz3-sc-moral ' + scUpto(5));
      }, wait: 3200 }
    ]
  });

  /* ======================= 9. Cash Flow and Getting Paid ======================= */
  var cf = notes([
    ['h', '# Cash Flow and Getting Paid'],
    ['h2', 'A profitable project can still leave you with no cash'],
    ['', ''],
    ['base', '# Starting point (example)'],
    ['base1', '- Costs: ¥450,000 a month · savings ¥900,000'],
    ['base2', '- Project: ¥1,200,000, April to June'],
    ['', ''],
    ['terms', '# Payment terms'],
    ['terms1', '- 月末締め翌月末払い: closed at month end,'],
    ['terms2', '  paid at the end of the next month'],
    ['', ''],
    ['a', '# A: one invoice at the end'],
    ['a1', '- Paid 31 July · June balance −¥450,000'],
    ['b', '# B: 30% deposit + milestones'],
    ['b1', '- Deposit on signing, then 40% and 30% at milestones'],
    ['b2', '- Lowest balance during the project: ¥390,000'],
    ['same', '- Same total, no dip'],
    ['', ''],
    ['hab', '# Habits'],
    ['hab1', '- Invoice the day a milestone is accepted'],
    ['hab2', '- Deposit from new clients'],
    ['hab3', '- Friendly reminder the day after the due date'],
    ['run', '- Keep 3–6 months of costs as a buffer']
  ], 'cash-flow');
  var CF_COST = 450, CF_START = 900, CF_PROJ = 1200; /* thousands of yen */
  var CF_M = ['Apr', 'May', 'Jun', 'Jul'];
  var CF_INA = [0, 0, 0, 1200], CF_INB = [360, 480, 0, 360];
  var cfRun = function (ins) { var b = CF_START; return ins.map(function (v) { b += v - CF_COST; return b; }); };
  var CF_A = cfRun(CF_INA), CF_B = cfRun(CF_INB);
  var CF_RUNWAY = CF_START / CF_COST;
  var CF_BMIN = Math.min.apply(null, CF_B.slice(0, 3)); /* lowest balance while the project runs */
  if (CF_A.join() !== '450,0,-450,300' || CF_B.join() !== '810,840,390,300' || CF_RUNWAY !== 2 ||
    CF_INB.reduce(function (s, v) { return s + v; }, 0) !== CF_PROJ || CF_INB[0] !== Math.round(CF_PROJ * 0.3) || CF_INB[1] !== Math.round(CF_PROJ * 0.4) ||
    CF_BMIN !== 390) throw new Error('cash-flow: data');
  var k1 = function (v) { return (v < 0 ? '−¥' : '¥') + Math.abs(v * 1000).toLocaleString('en-US'); };
  var kM = function (v) { return '¥' + (v / 1000) + 'M'; };
  var kShort = function (v) { return (v < 0 ? '−' : '') + Math.abs(v) + 'k'; };
  /* chart: zero at y 140, 0.13 px per ¥1k */
  var CF_Z = 140, CF_K = 0.13;
  var cfGeo = function (v) { var h = Math.max(2, Math.round(Math.abs(v) * CF_K)); return v >= 0 ? { top: CF_Z - h, h: h } : { top: CF_Z, h: h }; };
  var cfBar = function (id, x, v, cls) {
    var g = cfGeo(v);
    return '<div class="fz3-cb ' + cls + '" id="' + id + '" style="left:' + x + 'px;top:' + g.top + 'px;height:' + g.h + 'px"></div>' +
      '<div class="fz3-cv ' + cls + '" id="' + id + 'v" style="left:' + (x - 15) + 'px;top:' + (v >= 0 ? g.top - 14 : g.top + g.h + 3) + 'px">' + kShort(v) + '</div>';
  };
  var cfX = function (g) { return 16 + g * 92; };
  var cfChart = cfBar('fz3-cf-s', cfX(0) + 21, CF_START, 'gray') + '<div class="fz3-cm" style="left:' + (cfX(0)) + 'px;top:214px">Start</div>' +
    CF_M.map(function (m, k) {
      var x = cfX(k + 1);
      return cfBar('fz3-cf-a' + k, x + 4, CF_A[k], CF_A[k] < 0 ? 'red hidden' : 'amber hidden') + cfBar('fz3-cf-b' + k, x + 38, CF_B[k], 'green hidden') +
        '<div class="fz3-cm" style="left:' + x + 'px;top:214px">' + m + '</div>';
    }).join('') + '<div class="fz3-zero" style="top:' + CF_Z + 'px"></div>';
  var CF_AIDS = [], CF_BIDS = [];
  CF_M.forEach(function (m, k) { CF_AIDS.push('fz3-cf-a' + k, 'fz3-cf-a' + k + 'v'); CF_BIDS.push('fz3-cf-b' + k, 'fz3-cf-b' + k + 'v'); });
  var cfPaint = painter('fz3-cf-chart fz3-cf-base fz3-cf-run fz3-cf-terms fz3-cf-hab fz3-cf-pa fz3-cf-pb fz3-cf-moral ' + CF_AIDS.join(' ') + ' ' + CF_BIDS.join(' '));
  var CF_AS = CF_AIDS.join(' '), CF_BS = CF_BIDS.join(' ');
  S.push({
    level: 'adv', id: 'cash-flow', title: 'Cash Flow and Getting Paid', pillar: 'Money', file: 'cash-flow.md',
    tag: 'Profit is not cash. <b>When</b> you get paid decides whether you can pay your rent.',
    code: cf.code,
    html:
      I('fz3-cf-chart', 20, 26, '<div class="hd">Bank balance at month end</div>' +
        '<div class="fz3-leg"><span><i style="background:var(--amber)"></i>A: bill at the end</span><span><i style="background:var(--green)"></i>B: deposit + milestones</span></div>' +
        '<div class="fz3-cf">' + cfChart + '</div>', { w: 500, cls: 'card gray hidden' }) +
      I('fz3-cf-base', 540, 26, '<div class="hd">Starting point</div>' +
        '<div class="field"><i>Costs/month</i><b>' + k1(CF_COST) + '</b></div>' +
        '<div class="field"><i>Savings</i><b>' + k1(CF_START) + '</b></div>' +
        '<div class="field hidden" id="fz3-cf-proj"><i>Project</i><b>' + k1(CF_PROJ) + '</b></div>', { w: 240, cls: 'card blue hidden' }) +
      I('fz3-cf-terms', 540, 168, '<div class="hd">月末締め翌月末払い</div><div class="fz-cap">Closed at month end, paid at the end of the next month</div>' +
        '<div class="fz3-tl"><div class="blue"><b>30 Jun</b>final invoice</div><div class="green"><b>31 Jul</b>cash arrives</div></div>', { w: 240, cls: 'card purple hidden' }) +
      I('fz3-cf-hab', 540, 168, '<div class="hd">Habits</div>' +
        '<div class="fz-line green"><span>Invoice on acceptance day</span></div>' +
        '<div class="fz-line green"><span>Deposit from new clients</span></div>' +
        '<div class="fz-line green"><span>Reminder after due date</span></div>', { w: 240, cls: 'card green hidden' }) +
      I('fz3-cf-run', 540, 318, '<div class="fz-cap">Buffer goal: 3–6 months</div><div class="fz-big" style="font-size:19px">' + kM(CF_COST * 3) + ' – ' + kM(CF_COST * 6) + '</div>', { w: 240, cls: 'card amber hidden' }) +
      I('fz3-cf-pa', 20, 336, '<span class="chip amber">A: 31 Jul ' + k1(CF_PROJ) + '</span>', { w: 500, cls: 'hidden' }) +
      I('fz3-cf-pb', 20, 366, '<span class="chip green">B: 30 Apr ' + k1(CF_INB[0]) + ' · 31 May ' + k1(CF_INB[1]) + ' · 31 Jul ' + k1(CF_INB[3]) + '</span>', { w: 500, cls: 'hidden' }) +
      moral('fz3-cf-moral', 'Plan cash, not just profit: get paid in stages'),
    steps: [
      { line: cf.at('h', 'base', 'base1'), say: F('You spend {c} a month and have {s} saved: a runway of <b>{r} months</b>.', { c: k1(CF_COST), s: k1(CF_START), r: CF_RUNWAY }), run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base'); a.hide('fz3-cf-proj');
      }, wait: 3600 },
      { line: cf.at('base2'), say: F('Great news: a <b>{p}</b> project from April to June. Well above your costs, so all good?', { p: k1(CF_PROJ) }), run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base'); a.show('fz3-cf-proj'); a.flash('fz3-cf-proj');
      }, wait: 3400 },
      { line: cf.at('terms', 'terms1', 'terms2'), say: 'Many Japanese companies pay <b>月末締め翌月末払い</b>: work is closed at month end and paid at the end of the next month. A 30 June invoice is paid on 31 July.', run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base fz3-cf-terms'); a.show('fz3-cf-proj');
      }, wait: 4200 },
      { line: cf.at('a', 'a1'), say: F('<b>Plan A</b>: one invoice when the project ends. Each month only costs go out, and the money arrives in July.', {}), run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base fz3-cf-terms fz3-cf-pa ' + CF_AS); a.show('fz3-cf-proj');
      }, wait: 3800 },
      { line: cf.at('a1'), say: F('In June the balance hits <b>{v}</b>. The project is profitable, yet you cannot pay rent without borrowing.', { v: k1(CF_A[2]) }), run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base fz3-cf-terms fz3-cf-pa ' + CF_AS); a.show('fz3-cf-proj'); a.flash('fz3-cf-a2');
      }, wait: 3800 },
      { line: cf.at('b', 'b1'), say: 'Plan B: a <b>30% deposit</b> paid on signing in April, then 40% for the April milestone and 30% at the end, both on normal terms.', run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base fz3-cf-terms fz3-cf-pa fz3-cf-pb ' + CF_AS + ' ' + CF_BS); a.show('fz3-cf-proj');
      }, wait: 4000 },
      { line: cf.at('b2', 'same'), say: F('Both plans end July at {e}. But while the project runs, B never drops below <b>{m}</b>: same money, no crisis.', { e: k1(CF_B[3]), m: k1(CF_BMIN) }), run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base fz3-cf-terms fz3-cf-pa fz3-cf-pb ' + CF_AS + ' ' + CF_BS); a.show('fz3-cf-proj'); a.flash('fz3-cf-b2');
      }, wait: 3800 },
      { line: cf.at('hab', 'hab1', 'hab2', 'hab3'), say: '<b>Habits</b> that keep cash flowing: invoice the day work is accepted, ask new clients for a deposit, and send a friendly reminder the day after the due date.', run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base fz3-cf-hab fz3-cf-pa fz3-cf-pb ' + CF_AS + ' ' + CF_BS); a.show('fz3-cf-proj');
      }, wait: 4200 },
      { line: cf.at('run'), say: F('And keep a <b>buffer</b> of 3–6 months of costs: here {lo} to {hi}. Two months was too thin.', { lo: k1(CF_COST * 3), hi: k1(CF_COST * 6) }), run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base fz3-cf-hab fz3-cf-run fz3-cf-pa fz3-cf-pb ' + CF_AS + ' ' + CF_BS); a.show('fz3-cf-proj');
      }, wait: 3800 },
      { say: 'Plan <b>cash</b>, not just profit: get paid in stages.', run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base fz3-cf-hab fz3-cf-run fz3-cf-pa fz3-cf-pb fz3-cf-moral ' + CF_AS + ' ' + CF_BS); a.show('fz3-cf-proj');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'contract-essentials': {
      facts: [
        ['Master agreement (MSA)', 'Long-term legal terms between you and a client, signed once'],
        ['Statement of work (SOW)', 'Per-project document: scope, deliverables, price, dates, acceptance'],
        ['Acceptance clause', 'How and by when the client approves a delivery'],
        ['IP assignment', 'When ownership of the work moves to the client, often on full payment'],
        ['Liability cap', 'Upper limit on what one side can claim from the other']
      ],
      pitfalls: [
        'Starting work before the contract is signed “because the client is in a hurry”.',
        'Signing the client’s template without reading the IP, liability and payment clauses.',
        'Vague scope words such as “website” or “support” with no list of deliverables.'
      ],
      uses: [
        'A reusable template: one master agreement plus a one-page SOW per project.',
        'Calm conversations when problems arise: “Let’s look at what we agreed in section 5.”'
      ],
      interview: [
        { q: 'Which contract clauses matter most to an independent?', a: 'Scope and deliverables, acceptance, payment terms with a deposit, change requests, IP ownership, a liability cap and termination with payment for work done. Have a lawyer review the template once.' }
      ]
    },
    'scope-creep': {
      facts: [
        ['Scope creep', 'Gradual growth of the work beyond the agreed scope without new budget or time'],
        ['Change request', 'A written request for a change, with an estimate, price and new date'],
        ['Change log', 'A simple list of every request, its size and its status'],
        ['Goodwill', 'Small extra work given for free on purpose, and named as such']
      ],
      pitfalls: [
        'Saying “sure, no problem” in a meeting and only thinking about cost later.',
        'Treating scope talk as conflict; clients usually accept a clear, friendly change process.',
        'Giving free extras silently, so they become the new normal.'
      ],
      uses: [
        'Fixed-price projects, where every unpaid hour lowers your effective rate.',
        'Retainers: compare the requests each month with the hours included.'
      ],
      interview: [
        { q: 'A client asks for “one small thing” for the third time this week. What do you say?', a: 'I thank them, note it in the change log, give a quick estimate and price, and ask for a written OK before I start. Tiny items I may give as goodwill, but I say so clearly.' }
      ]
    },
    'cash-flow': {
      facts: [
        ['Cash flow', 'Money actually coming in and going out each month'],
        ['Payment terms', 'When an invoice must be paid, e.g. 30 days after the invoice date'],
        ['月末締め翌月末払い', 'Japanese custom: closed at month end, paid at the end of the next month'],
        ['Deposit', 'Part of the fee paid before work starts, often 30–50% for new clients'],
        ['Runway', 'Months you can pay your costs from savings with no income']
      ],
      pitfalls: [
        'Billing once at the end of a long project.',
        'Waiting weeks to send an invoice after the work is accepted.',
        'Spending a big payment at once and forgetting the tax due later.'
      ],
      uses: [
        'Choosing a payment schedule in every proposal and contract.',
        'A simple monthly cash plan: expected payments in, costs out, end balance.'
      ],
      interview: [
        { q: 'Your project is profitable, but your account is nearly empty. What went wrong?', a: 'The timing: income arrives later than costs. Fix it with deposits and milestone payments, prompt invoicing, clear payment terms, and a buffer of a few months of costs.' }
      ]
    }
  });
})();
