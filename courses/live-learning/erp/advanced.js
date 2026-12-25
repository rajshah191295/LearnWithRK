/* ERP Basics track — Advanced lessons (level 'adv'): integrations (EDI, APIs), configuration vs customisation
 * (fit to standard), data migration, period-end close.
 * Uses the helper kit window.TERP from core.js (notes by key, paint/wires full end state, f() sentences).
 * Numbers come from the fixed data below, with checks that throw if they drift.
 * All companies, people and figures are fictional. CSS: advanced.css (+ shared rules in core.css). */
(function () {
  'use strict';
  var T = window.TERP, I = T.I, svg = T.svg, wire = T.wire;
  var f = T.f, yen = T.yen, num = T.num, hd = T.hd, li = T.li, fld = T.fld, kv = T.kv, paint = T.paint, wires = T.wires, mark = T.mark;
  var S = [];

  /* ======================= 9. Integrations: EDI and APIs ======================= */
  var I_N = T.notes('erp-integrations', [
    ['h1', '# ERP is never alone'],
    ['d1', 'Customers, suppliers, banks, web shops, logistics'],
    ['s0', ''],
    ['h2', '# EDI · electronic data interchange'],
    ['e1', 'Standard business messages between companies'],
    ['e2', 'e.g. UN/EDIFACT ORDERS, ANSI X12 850'],
    ['e3', 'Often in batches, over AS2 or a network provider'],
    ['s1', ''],
    ['h3', '# APIs'],
    ['a1', 'A system calls the ERP directly, in real time'],
    ['a2', 'e.g. POST /sales-orders with JSON → order number'],
    ['s2', ''],
    ['h4', '# Rules that keep it safe'],
    ['r1', '- Map partner codes to your master data'],
    ['r2', '- Idempotency: the same message twice = one order'],
    ['r3', '- Errors go to a queue, never silently dropped'],
    ['r4', '- A hub (middleware) instead of point-to-point'],
    ['s3', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Integrate through clear contracts and monitoring']
  ]);
  var I_EDI = 120, I_ERR = 1, I_OK = I_EDI - I_ERR, I_SYS = 6, I_P2P = I_SYS * (I_SYS - 1) / 2, I_HUB = I_SYS;
  T.check(I_OK === 119 && I_P2P === 15 && I_HUB === 6, 'erp-integrations');
  var I_ALL = ['terp-i-rt', 'terp-i-ws', 'terp-i-mw', 'terp-i-db', 'terp-i-q', 'terp-i-side', 'terp-i-p2p', 'terp-i-hub', 'terp-i-moral'];
  var I_W = ['terp-i-w0', 'terp-i-w1', 'terp-i-w2', 'terp-i-w3'];
  var iMw = function (a, body) { a.text('terp-i-mw', hd('Integration hub') + (body || '<small class="terp-cap">middleware / iPaaS</small>')); };
  var iBase = function (a) {
    a.text('terp-i-rt', hd('Retailer · Kita Mart') + '<div class="row"><span class="chip">EDI</span><span class="chip">nightly batch</span></div>');
    a.text('terp-i-ws', hd('Web shop') + '<div class="row"><span class="chip">REST API</span><span class="chip">real time</span></div>');
    iMw(a);
  };
  var iQ = function (a, ok, err, extra) { a.text('terp-i-q', hd('Monitor') + fld('Posted', ok, 'terp-good') + fld('In error queue', err, err ? 'terp-bad' : '') + (extra || '')); };
  S.push({
    level: 'adv', id: 'erp-integrations', title: 'Integrations: EDI and APIs', pillar: 'Integration', file: 'integration.md',
    tag: 'Orders arrive by <b>EDI</b> in batches and by <b>API</b> in real time; mapping, idempotency and an error queue keep them safe.',
    code: I_N.code,
    html: svg(wire('terp-i-w0', T.line(192, 74, 258, 112), {}) + wire('terp-i-w1', T.line(192, 206, 258, 160), {}) + wire('terp-i-w2', T.line(442, 130, 498, 112), {}) +
      wire('terp-i-w3', T.line(552, 160, 640, 196), { cls: 'dashed' })) +
      I('terp-i-rt', 20, 30, '', { w: 172, cls: 'card terp-card amber hidden' }) +
      I('terp-i-ws', 20, 160, '', { w: 172, cls: 'card terp-card purple hidden' }) +
      I('terp-i-mw', 258, 70, '', { w: 184, cls: 'card terp-card blue hidden' }) +
      I('terp-i-db', 498, 60, '<b>ERP</b><small>sales orders</small>', { w: 110, h: 96, cls: 'terp-db hidden' }) +
      I('terp-i-q', 624, 170, '', { w: 156, cls: 'card terp-card gray hidden' }) +
      I('terp-i-p2p', 20, 30, '', { w: 370, cls: 'card terp-card red hidden' }) +
      I('terp-i-hub', 410, 30, '', { w: 370, cls: 'card terp-card green hidden' }) +
      I('terp-i-side', 20, 290, '', { w: 760, cls: 'card gray terp-side hidden' }) +
      T.moral('terp-i-moral', 0, 404, 800, 'Integrate through clear contracts and monitoring'),
    steps: [
      { line: I_N.at('h1', 'd1'), say: 'An ERP is never alone. Customers, suppliers, banks, web shops and carriers all exchange data with it, and every link is an <b>integration</b>.', run: function (a) {
        iBase(a);
        a.text('terp-i-side', hd('Two ways orders reach Hoshi Cycle') + li('A big retailer, Kita Mart, sends orders by <b>EDI</b>.') + li('Hoshi’s own web shop sends orders through an <b>API</b>.'));
        paint(a, I_ALL, 'terp-i-rt terp-i-ws terp-i-mw terp-i-db terp-i-side'); wires(a, I_W, 'terp-i-w0 terp-i-w1 terp-i-w2');
      }, wait: 3600 },
      { line: I_N.at('h2', 'e1', 'e2', 'e3'), say: f('<b>EDI</b> sends standard business messages between companies. Tonight Kita Mart’s file holds <b>{0} orders</b> in a standard order format.', I_EDI), run: function (a) {
        iBase(a);
        a.text('terp-i-side', hd('EDI') + li('Both companies agree a <b>standard message</b> (for example UN/EDIFACT ORDERS or ANSI X12 850) and a channel (AS2, or a network provider).') +
          li('Usually batch: files every night or every hour. Reliable and cheap per order, but slow to set up per partner.'));
        paint(a, I_ALL, 'terp-i-rt terp-i-ws terp-i-mw terp-i-db terp-i-side'); wires(a, I_W, 'terp-i-w0 terp-i-w1 terp-i-w2');
        a.send('terp-i-rt', 'terp-i-mw', f('{0} orders', I_EDI));
      }, wait: 4000 },
      { line: I_N.at('r1'), say: 'The hub <b>maps</b> partner codes to Hoshi’s master data: Kita Mart’s item code becomes material M-200, its store code becomes a ship-to customer.', run: function (a) {
        iBase(a);
        iMw(a, '<div class="terp-map"><i>KM-77821</i><b>→</b><span>M-200</span><i>store 0412</i><b>→</b><span>C-100-12</span><i>qty 2 CS</i><b>→</b><span>24 pcs</span></div>');
        a.text('terp-i-side', hd('Mapping') + li('Partners use <b>their</b> codes. Mapping tables translate them into your master data.') +
          li('Units too: 2 cases (CS) of 12 = 24 pieces. A wrong unit mapping is a classic incident.', 'terp-no'));
        paint(a, I_ALL, 'terp-i-rt terp-i-ws terp-i-mw terp-i-db terp-i-side'); wires(a, I_W, 'terp-i-w0 terp-i-w1 terp-i-w2');
        a.send('terp-i-mw', 'terp-i-db', 'SO ×120');
      }, wait: 4200 },
      { line: I_N.at('h3', 'a1', 'a2'), say: 'The web shop uses an <b>API</b>: it calls the ERP the moment a customer clicks "buy" and gets an order number back in under a second.', run: function (a) {
        iBase(a);
        a.text('terp-i-side', hd('API (real time)') + li('<b>POST /sales-orders</b> with JSON → reply: order SO-5120 created.') +
          li('Instant, so the shop can show stock and a delivery date. But the ERP must be up and fast at every moment.'));
        paint(a, I_ALL, 'terp-i-rt terp-i-ws terp-i-mw terp-i-db terp-i-side'); wires(a, I_W, 'terp-i-w0 terp-i-w1 terp-i-w2');
        a.send('terp-i-ws', 'terp-i-mw', 'WEB-88123'); a.later(600, function () { a.send('terp-i-mw', 'terp-i-db', 'POST'); });
        a.later(1200, function () { a.send('terp-i-db', 'terp-i-ws', 'SO-5120', 'ok'); });
      }, wait: 4000 },
      { line: I_N.at('r2'), say: 'A timeout makes the shop <b>send the same order twice</b>. The ERP sees external reference WEB-88123 again and returns the first order instead of creating a duplicate.', run: function (a) {
        iBase(a);
        iMw(a, '<div class="terp-map"><i>WEB-88123</i><b>→</b><span>SO-5120</span><i>WEB-88123</i><b>→</b><span>already SO-5120</span></div>');
        a.text('terp-i-side', hd('Idempotency') + li('Every message carries a unique <b>external reference</b>.') +
          li('Same reference again → same result, no second order and no double shipment.', 'terp-yes'));
        paint(a, I_ALL, 'terp-i-rt terp-i-ws terp-i-mw terp-i-db terp-i-side'); wires(a, I_W, 'terp-i-w0 terp-i-w1 terp-i-w2');
        a.send('terp-i-ws', 'terp-i-mw', 'WEB-88123 (retry)', 'bad');
      }, wait: 4200 },
      { line: I_N.at('r3'), say: f('One EDI line has an unknown item code. It goes to an <b>error queue</b>: {0} orders posted, {1} waiting for someone to fix the mapping and re-process.', I_OK, I_ERR), run: function (a) {
        iBase(a); iQ(a, I_OK, I_ERR);
        a.text('terp-i-side', hd('Errors are visible') + li('Never drop a bad message silently, and never stop the whole file for one line.') +
          li('An owner gets an alert, fixes the code mapping, and re-processes the message.', 'terp-yes'));
        paint(a, I_ALL, 'terp-i-rt terp-i-ws terp-i-mw terp-i-db terp-i-q terp-i-side'); wires(a, I_W, I_W);
        a.flash('terp-i-q');
      }, wait: 4200 },
      { line: I_N.at('r3'), say: 'After the fix the queue is empty and all orders are in. The monitor is checked every morning, like any other business process.', run: function (a) {
        iBase(a); iQ(a, I_EDI, 0);
        a.text('terp-i-side', hd('Monitoring') + li(f('{0} of {0} EDI orders posted; the web shop order once, not twice.', I_EDI), 'terp-yes') +
          li('Good monitors show counts and values per partner, so a missing file is noticed too.'));
        paint(a, I_ALL, 'terp-i-rt terp-i-ws terp-i-mw terp-i-db terp-i-q terp-i-side'); wires(a, I_W, I_W);
      }, wait: 3800 },
      { line: I_N.at('r4'), say: f('Why a hub? With {0} systems linked <b>point-to-point</b> you may need {1} interfaces; through a hub, {2}.', I_SYS, I_P2P, I_HUB), run: function (a) {
        a.text('terp-i-p2p', hd(f('Point-to-point · {0} links', I_P2P)) + li('Every system talks to every other system.') + li('Each change breaks several links; nobody sees the whole picture.', 'terp-no'));
        a.text('terp-i-hub', hd(f('Hub · {0} links', I_HUB)) + li('Each system connects once, to the hub.') + li('Mapping, retries, logs and alerts live in one place.', 'terp-yes'));
        a.text('terp-i-side', hd('Middleware / iPaaS') + li(f('n systems point-to-point: up to n × (n − 1) ÷ 2 = {0} × {1} ÷ 2 = <b>{2}</b>.', I_SYS, I_SYS - 1, I_P2P)) +
          li('Examples of the idea: an enterprise service bus, or a cloud integration platform (iPaaS).'));
        paint(a, I_ALL, 'terp-i-p2p terp-i-hub terp-i-side'); wires(a, I_W, '');
      }, wait: 4400 },
      { line: I_N.at('h5', 't1'), say: '<b>Integrate through clear contracts</b>: agreed formats, mapped codes, unique references, an error queue and someone who watches it.', run: function (a) {
        iBase(a); iQ(a, I_EDI, 0);
        a.text('terp-i-side', hd('Checklist') + li('EDI for partners who need standards; APIs for real-time apps.') + li('Mapping · idempotency · error queue · monitoring · a hub.', 'terp-yes'));
        paint(a, I_ALL, 'terp-i-rt terp-i-ws terp-i-mw terp-i-db terp-i-q terp-i-side terp-i-moral'); wires(a, I_W, I_W);
      }, wait: 4000 }
    ]
  });

  /* ======================= 10. Configuration vs customisation ======================= */
  var J_N = T.notes('fit-to-standard', [
    ['h1', '# Standard vs our way'],
    ['d1', 'ERP comes with a standard process for most things'],
    ['s0', ''],
    ['h2', '# Four answers to a gap'],
    ['l1', '1. Adopt the standard process'],
    ['l2', '2. Configure: settings, no code'],
    ['l3', '3. Extend: code outside the core, via APIs'],
    ['l4', '4. Modify the core: last resort'],
    ['s1', ''],
    ['h3', '# Fit to Standard'],
    ['w1', 'Show the standard first, then discuss real gaps'],
    ['w2', 'not: collect wishes on a blank sheet'],
    ['s2', ''],
    ['h4', '# Clean core'],
    ['c1', 'Fewer modifications → faster, cheaper upgrades'],
    ['c2', 'Differ only where it wins customers'],
    ['s3', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Configure first, extend outside, modify last']
  ]);
  /* 120 requirements from workshops: [label, count, tone] */
  var J_REQ = [['Standard as is', 78, 'green'], ['Configure', 26, 'blue'], ['Extend', 12, 'amber'], ['Modify core', 4, 'red']];
  var J_TOTAL = T.sum(J_REQ.map(function (r) { return r[1]; }));
  var J_OLD = 400, J_DAY_MOD = 1.5, J_DAY_EXT = 0.5;
  var J_OLD_D = J_OLD * J_DAY_MOD, J_NEW_D = J_REQ[3][1] * J_DAY_MOD + J_REQ[2][1] * J_DAY_EXT;
  T.check(J_TOTAL === 120 && J_OLD_D === 600 && J_NEW_D === 12, 'fit-to-standard');
  /* rungs: [title, text, tone] */
  var J_RG = [['Adopt the standard', 'change the process, not the system', 'green'], ['Configure', 'settings: terms, limits, document types', 'blue'],
    ['Extend', 'separate app or add-on, via APIs', 'amber'], ['Modify the core', 'change vendor code: last resort', 'red']];
  var J_R = T.ids('terp-j-r', 4), J_B = T.ids('terp-j-b', 4), J_BL = T.ids('terp-j-bl', 4);
  var J_ALL = J_R.concat(J_B, J_BL, ['terp-j-side', 'terp-j-c0', 'terp-j-c1', 'terp-j-cl0', 'terp-j-cl1', 'terp-j-ch', 'terp-j-bh', 'terp-j-moral']);
  var J_PX = 3.4;
  var jRungs = function (a, on) { mark(a, J_R, on.map(function (k) { return 'terp-j-r' + k; }), 'terp-on'); };
  S.push({
    level: 'adv', id: 'fit-to-standard', title: 'Configuration vs Customisation', pillar: 'Fit to Standard', file: 'fit.md',
    tag: 'Adopt, <b>configure</b>, extend, modify: the order to close a gap. Modifying the core makes every upgrade slower and dearer.',
    code: J_N.code,
    html: J_RG.map(function (r, k) {
      return I('terp-j-r' + k, 20, 30 + k * 70, '<i>' + (k + 1) + '</i><div><b>' + r[0] + '</b>' + r[1] + '</div>', { w: 330, h: 58, cls: 'terp-rung ' + r[2] + ' hidden' });
    }).join('') +
      I('terp-j-bh', 380, 30, f('{0} requirements after the workshops', J_TOTAL), { w: 400, cls: 'terp-cap hidden' }) +
      J_REQ.map(function (r, k) {
        return I('terp-j-bl' + k, 380, 62 + k * 44, r[0], { w: 120, h: 32, cls: 'terp-blab hidden' }) +
          I('terp-j-b' + k, 510, 62 + k * 44, '<span>' + r[1] + '</span>', { w: Math.max(Math.round(r[1] * J_PX), 30), h: 32, cls: 'terp-bar ' + r[2] + ' hidden' });
      }).join('') +
      I('terp-j-ch', 380, 30, 'Retest effort per upgrade (person-days)', { w: 400, cls: 'terp-cap hidden' }) +
      I('terp-j-cl0', 380, 66, 'Old system', { w: 110, h: 36, cls: 'terp-blab hidden' }) +
      I('terp-j-c0', 500, 66, '<span>' + J_OLD_D + '</span>', { w: 270, h: 36, cls: 'terp-bar red hidden' }) +
      I('terp-j-cl1', 380, 114, 'Clean core', { w: 110, h: 36, cls: 'terp-blab hidden' }) +
      I('terp-j-c1', 500, 114, '<span>' + J_NEW_D + '</span>', { w: Math.max(Math.round(270 * J_NEW_D / J_OLD_D), 30), h: 36, cls: 'terp-bar green hidden' }) +
      I('terp-j-side', 380, 230, '', { w: 400, cls: 'card gray terp-side hidden' }) +
      T.moral('terp-j-moral', 0, 404, 800, 'Configure first, extend outside, modify last'),
    steps: [
      { line: J_N.at('h1', 'd1'), say: 'Every ERP comes with a <b>standard process</b> for most things. When the business wants something different, there is a <b>gap</b>. How do you close it?', run: function (a) {
        jRungs(a, []);
        a.text('terp-j-side', hd('A gap') + li('"Our sales reps approve discounts up to 15%, then the branch manager." Is that standard? Partly.') + li('Four possible answers, in this order.'));
        paint(a, J_ALL, J_R.concat('terp-j-side'));
      }, wait: 3800 },
      { line: J_N.at('h2', 'l1'), say: 'First ask: can we <b>adopt the standard</b>? Often "our way" is habit, and the standard process is good enough or better.', run: function (a) {
        jRungs(a, [0]);
        a.text('terp-j-side', hd('1 · Adopt') + li('Change the process, not the system: cheapest now and later.', 'terp-yes') + li('Needs leaders who can say "we will work the standard way".'));
        paint(a, J_ALL, J_R.concat('terp-j-side'));
      }, wait: 3800 },
      { line: J_N.at('l2'), say: '<b>Configuration</b> uses settings the vendor provides: payment terms, approval limits, document types. No code, so it survives upgrades.', run: function (a) {
        jRungs(a, [1]);
        a.text('terp-j-side', hd('2 · Configure') + li('Discount approval: limit 15% for reps, above that the manager. A setting, not code.', 'terp-yes') + li('Still needs design, testing and documentation.'));
        paint(a, J_ALL, J_R.concat('terp-j-side'));
      }, wait: 3800 },
      { line: J_N.at('l3'), say: 'An <b>extension</b> adds code outside the core: a separate app or add-on that talks to the ERP through published APIs or extension points.', run: function (a) {
        jRungs(a, [2]);
        a.text('terp-j-side', hd('3 · Extend') + li('Example: a mobile app for field staff that creates orders through the API.') + li('The core stays standard; the extension is retested, not rewritten, at upgrade.'));
        paint(a, J_ALL, J_R.concat('terp-j-side'));
      }, wait: 3800 },
      { line: J_N.at('l4'), say: '<b>Modifying the core</b> changes the vendor’s own code. It may be needed for a true legal or business must, but every upgrade must re-check it.', run: function (a) {
        jRungs(a, [3]);
        a.text('terp-j-side', hd('4 · Modify') + li('Each modification can break when the vendor changes its code.', 'terp-no') + li('Allow only with a business case and an owner who pays for its upkeep.'));
        paint(a, J_ALL, J_R.concat('terp-j-side'));
      }, wait: 3800 },
      { line: J_N.at('h3', 'w1', 'w2'), say: f('In <b>Fit to Standard</b> workshops users see the standard process running first, then raise real gaps. Here, of {0} requirements, {1} fit as is.', J_TOTAL, J_REQ[0][1]), run: function (a) {
        jRungs(a, [0, 1, 2, 3]);
        a.text('terp-j-side', hd('Fit to Standard') + li('Old style "fit-gap": collect wishes on a blank sheet → hundreds of custom requests.') +
          li(f('Demo first → only {0} extensions and {1} core changes.', J_REQ[2][1], J_REQ[3][1]), 'terp-yes'));
        paint(a, J_ALL, J_R.concat(J_B, J_BL, ['terp-j-bh', 'terp-j-side']));
      }, wait: 4400 },
      { line: J_N.at('h4', 'c1'), say: f('Why it matters: the old system had {0} modifications, about <b>{1} person-days</b> of retesting per upgrade. The clean design needs about <b>{2}</b>.', J_OLD, J_OLD_D, J_NEW_D), run: function (a) {
        jRungs(a, [3]);
        a.text('terp-j-side', hd('Upgrade cost') + li(f('Old: {0} × {1} days = {2}', J_OLD, J_DAY_MOD, J_OLD_D), 'terp-no') +
          li(f('New: {0} × {1} + {2} × {3} = {4}', J_REQ[3][1], J_DAY_MOD, J_REQ[2][1], J_DAY_EXT, J_NEW_D), 'terp-yes') + li('Illustrative numbers; the gap in real projects is often this large.'));
        paint(a, J_ALL, J_R.concat(['terp-j-ch', 'terp-j-c0', 'terp-j-c1', 'terp-j-cl0', 'terp-j-cl1', 'terp-j-side']));
      }, wait: 4400 },
      { line: J_N.at('c2'), say: 'Keep a <b>clean core</b>: standard where you are like everyone else, differ only where it truly wins customers, and build that difference outside the core.', run: function (a) {
        jRungs(a, [0, 1, 2]);
        a.text('terp-j-side', hd('The test question') + li('"Is this how we win customers, or just how we have always done it?"') +
          li('Finance, purchasing, payroll: usually standard. A unique pricing service: maybe extend.'));
        paint(a, J_ALL, J_R.concat(['terp-j-ch', 'terp-j-c0', 'terp-j-c1', 'terp-j-cl0', 'terp-j-cl1', 'terp-j-side']));
      }, wait: 4200 },
      { line: J_N.at('h5', 't1'), say: '<b>Configure first, extend outside, modify last</b>, and write down why for every gap you do not close with the standard.', run: function (a) {
        jRungs(a, [0, 1, 2, 3]);
        a.text('terp-j-side', hd('Decision log') + li('Every gap: the answer chosen (1–4), why, owner, cost.') + li('Reviewed by a design authority, not decided by one team.'));
        paint(a, J_ALL, J_R.concat(J_B, J_BL, ['terp-j-bh', 'terp-j-side', 'terp-j-moral']));
      }, wait: 4000 }
    ]
  });

  /* ======================= 11. Data migration ======================= */
  var K_N = T.notes('data-migration', [
    ['h1', '# Data migration'],
    ['d1', 'Move what the new ERP needs to start running'],
    ['s0', ''],
    ['h2', '# What to move'],
    ['w1', '- Master data: customers, materials, suppliers'],
    ['w2', '- Open items: unpaid invoices, open orders'],
    ['w3', '- Balances: ledger balances, stock qty and value'],
    ['w4', '- History: usually not; archive the old system'],
    ['s1', ''],
    ['h3', '# The steps'],
    ['p1', 'Extract → Cleanse → Map → Load → Reconcile'],
    ['p2', 'Load order: masters, then open items, then balances'],
    ['s2', ''],
    ['h4', '# Rehearse'],
    ['m1', 'Mock loads until errors are below the target'],
    ['m2', 'Reconcile counts and values; owners sign off'],
    ['s3', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Migrate less, cleanse early, reconcile every number']
  ]);
  var K_SRC = 5200, K_DUP = 340, K_OLD = 1260, K_MIG = K_SRC - K_DUP - K_OLD;
  var K_MOCK = [288, 90, 11], K_TARGET = 0.5;
  var K_RATE = K_MOCK.map(function (e) { return Math.round(1000 * e / K_MIG) / 10; });
  var K_ITEMS = 1450, K_VAL = 312400000, K_MISS = 3, K_MISSV = 450000;
  T.check(K_MIG === 3600 && K_RATE[0] === 8 && K_RATE[1] === 2.5 && K_RATE[2] === 0.3 && K_RATE[2] < K_TARGET && K_RATE[1] > K_TARGET, 'data-migration');
  var K_STEP = ['Extract', 'Cleanse', 'Map', 'Load', 'Reconcile'];
  var K_P = T.ids('terp-k-p', 5), K_PW = T.ids('terp-k-a', 4), K_MB = T.ids('terp-k-m', 3), K_ML = T.ids('terp-k-ml', 3);
  var K_ALL = K_P.concat(K_MB, K_ML, ['terp-k-det', 'terp-k-side', 'terp-k-mh', 'terp-k-tgt', 'terp-k-moral']);
  var kPipe = function (a, done, now) {
    mark(a, K_P, done.map(function (k) { return 'terp-k-p' + k; }), 'terp-done');
    mark(a, K_P, now < 0 ? [] : ['terp-k-p' + now], 'terp-on');
  };
  var K_MPX = 0.9;
  S.push({
    level: 'adv', id: 'data-migration', title: 'Data Migration', pillar: 'Migration', file: 'migration.md',
    tag: 'Extract, cleanse, map, load, reconcile, then <b>rehearse it</b> until the numbers match: migration decides how go-live day feels.',
    code: K_N.code,
    html: svg(T.range(4).map(function (k) { return wire('terp-k-a' + k, T.line(20 + k * 154 + 142, 51, 20 + (k + 1) * 154 - 2, 51), {}); }).join('')) +
      K_STEP.map(function (s, k) { return I('terp-k-p' + k, 20 + k * 154, 24, '<b>' + s + '</b>', { w: 140, h: 54, cls: 'terp-node terp-chain gray hidden' }); }).join('') +
      I('terp-k-det', 20, 104, '', { w: 380, cls: 'card terp-card blue hidden' }) +
      I('terp-k-side', 420, 104, '', { w: 360, cls: 'card gray terp-side hidden' }) +
      I('terp-k-mh', 20, 104, 'Records in error per mock load', { w: 380, cls: 'terp-cap hidden' }) +
      K_MOCK.map(function (e, k) {
        return I('terp-k-ml' + k, 20, 136 + k * 46, f('Mock {0}', k + 1), { w: 70, h: 34, cls: 'terp-blab hidden' }) +
          I('terp-k-m' + k, 100, 136 + k * 46, '<span>' + f('{0} · {1}%', e, K_RATE[k]) + '</span>', { w: Math.max(Math.round(e * K_MPX), 96), h: 34, cls: 'terp-bar ' + (K_RATE[k] < K_TARGET ? 'green' : 'red') + ' hidden' });
      }).join('') +
      I('terp-k-tgt', 20, 280, f('Target: below {0}% before go-live', K_TARGET), { w: 380, cls: 'terp-tag green hidden' }) +
      T.moral('terp-k-moral', 0, 404, 800, 'Migrate less, cleanse early, reconcile every number'),
    steps: [
      { line: K_N.at('h1', 'd1', 'h2', 'w1', 'w2', 'w3', 'w4'), say: '<b>Data migration</b> moves what the new ERP needs to start: master data, open items and balances. Usually <b>not</b> years of history.', run: function (a) {
        kPipe(a, [], -1);
        a.text('terp-k-det', hd('What to move') + li('<b>Masters</b>: customers, materials, suppliers') + li('<b>Open items</b>: unpaid invoices, open orders and POs') +
          li('<b>Balances</b>: ledger balances, stock quantity and value'));
        a.text('terp-k-side', hd('What to leave') + li('Closed orders and old invoices: keep the legacy system read-only, or archive it.') + li('Every record you move must be cleaned, mapped and checked.'));
        paint(a, K_ALL, K_P.concat('terp-k-det terp-k-side')); wires(a, K_PW, K_PW);
      }, wait: 4200 },
      { line: K_N.at('h3', 'p1'), say: f('<b>Extract</b>: the legacy system holds {0} customer records. That is where cleaning starts, long before go-live.', num(K_SRC)), run: function (a) {
        kPipe(a, [], 0);
        a.text('terp-k-det', hd('Extract · customers') + fld('Legacy records', num(K_SRC)) + li('Pulled into staging tables where the team can work on them.'));
        a.text('terp-k-side', hd('Who owns it?') + li('Business data owners decide what is right; IT moves it.') + li('Start cleansing months early.'));
        paint(a, K_ALL, K_P.concat('terp-k-det terp-k-side')); wires(a, K_PW, K_PW);
      }, wait: 3800 },
      { line: K_N.at('p1'), say: f('<b>Cleanse</b>: merge {0} duplicates and drop {1} customers with no activity for 3 years. {2} records remain.', K_DUP, num(K_OLD), num(K_MIG)), run: function (a) {
        kPipe(a, [0], 1);
        a.text('terp-k-det', hd('Cleanse') + fld('Legacy records', num(K_SRC)) + fld('Duplicates merged', '−' + K_DUP) + fld('Inactive, not moved', '−' + num(K_OLD)) + fld('To migrate', num(K_MIG), 'terp-good'));
        a.text('terp-k-side', hd('Duplicates') + li('"Sakura Bike Shop" and "SAKURA BIKE SHOP K.K." at one address: one customer.') + li('Migrating less is the cheapest data quality there is.', 'terp-yes'));
        paint(a, K_ALL, K_P.concat('terp-k-det terp-k-side')); wires(a, K_PW, K_PW);
      }, wait: 4200 },
      { line: K_N.at('p1'), say: '<b>Map</b> every field and value: old customer numbers to new ones, old payment-term codes to new ones, free text to proper codes.', run: function (a) {
        kPipe(a, [0, 1], 2);
        a.text('terp-k-det', hd('Mapping rules') + '<div class="terp-map"><i>CUST_NO 004417</i><b>→</b><span>C-100</span><i>PAY_TERM N30</i><b>→</b><span>Net 30</span><i>"Osaka-fu"</i><b>→</b><span>region 27</span></div>');
        a.text('terp-k-side', hd('Field and value mapping') + li('Agreed in a mapping document and signed by the data owner.') + li('Keep the old number in a reference field: people will search by it for years.'));
        paint(a, K_ALL, K_P.concat('terp-k-det terp-k-side')); wires(a, K_PW, K_PW);
      }, wait: 4200 },
      { line: K_N.at('p2'), say: '<b>Load</b> in the right order: masters first, then open items, then balances. An open invoice cannot load before its customer exists.', run: function (a) {
        kPipe(a, [0, 1, 2], 3);
        a.text('terp-k-det', hd('Load order') + li('1 · Customers, materials, suppliers') + li(f('2 · Open items: {0} unpaid invoices, {1}', num(K_ITEMS), yen(K_VAL))) + li('3 · Ledger balances and stock'));
        a.text('terp-k-side', hd('Tools') + li('Vendor migration tools, load templates or APIs, never hand-typing.') + li('Every run is logged: what loaded, what failed, why.'));
        paint(a, K_ALL, K_P.concat('terp-k-det terp-k-side')); wires(a, K_PW, K_PW);
      }, wait: 4200 },
      { line: K_N.at('m2'), say: f('<b>Reconcile</b>: count and value in the old system must equal the new: {0} items, {1} on both sides. Business owners sign it off.', num(K_ITEMS), yen(K_VAL)), run: function (a) {
        kPipe(a, [0, 1, 2, 3], 4);
        a.text('terp-k-det', hd('Open receivables') + fld('Legacy', f('{0} · {1}', num(K_ITEMS), yen(K_VAL))) + fld('New ERP', f('{0} · {1}', num(K_ITEMS), yen(K_VAL)), 'terp-good') + fld('Difference', '0 · ¥0', 'terp-good'));
        a.text('terp-k-side', hd('Sign-off') + li('Finance signs balances; sales signs customers; the warehouse signs stock.', 'terp-yes') + li('No sign-off, no go-live.'));
        paint(a, K_ALL, K_P.concat('terp-k-det terp-k-side')); wires(a, K_PW, K_PW);
      }, wait: 4200 },
      { line: K_N.at('h4', 'm1'), say: f('Nobody gets this right first time, so the team runs <b>mock loads</b>. Errors fall from {0}% to {1}% to {2}%, below the {3}% target.', K_RATE[0], K_RATE[1], K_RATE[2], K_TARGET), run: function (a) {
        kPipe(a, [0, 1, 2, 3, 4], -1);
        a.text('terp-k-side', hd('Mock loads') + li('Each mock runs the full process in a test system, with timings.') + li('Fix the causes (rules, cleansing), not just the failed records.') +
          li('The last mock is a full dress rehearsal of the cut-over.'));
        paint(a, K_ALL, K_P.concat(K_MB, K_ML, ['terp-k-mh', 'terp-k-tgt', 'terp-k-side'])); wires(a, K_PW, K_PW);
      }, wait: 4400 },
      { line: K_N.at('m2'), say: f('Mock 2’s reconciliation found {0} invoices ({1}) missing: their customers were blocked in the old system, and the rule had skipped them.', K_MISS, yen(K_MISSV)), run: function (a) {
        kPipe(a, [0, 1, 2, 3], 4);
        a.text('terp-k-det', hd('Mock 2 · open receivables') + fld('Legacy', f('{0} · {1}', num(K_ITEMS), yen(K_VAL))) +
          fld('New ERP', f('{0} · {1}', num(K_ITEMS - K_MISS), yen(K_VAL - K_MISSV)), 'terp-bad') + fld('Difference', f('{0} · {1}', K_MISS, yen(K_MISSV)), 'terp-bad'));
        a.text('terp-k-side', hd('Root cause') + li('Blocked customers still owe money: their open items must move.', 'terp-no') + li('Fix: migrate blocked customers with the block kept. Mock 3 matched.', 'terp-yes'));
        paint(a, K_ALL, K_P.concat('terp-k-det terp-k-side')); wires(a, K_PW, K_PW);
      }, wait: 4400 },
      { line: K_N.at('h5', 't1'), say: '<b>Migrate less, cleanse early, rehearse, and reconcile every number.</b> Bad data loaded on day one becomes everyone’s problem on day two.', run: function (a) {
        kPipe(a, [0, 1, 2, 3, 4], -1);
        a.text('terp-k-side', hd('Remember') + li(f('{0} records, not {1}.', num(K_MIG), num(K_SRC))) + li('Three mocks; every difference explained.', 'terp-yes'));
        paint(a, K_ALL, K_P.concat(K_MB, K_ML, ['terp-k-mh', 'terp-k-tgt', 'terp-k-side', 'terp-k-moral'])); wires(a, K_PW, K_PW);
      }, wait: 4000 }
    ]
  });

  /* ======================= 12. Period-end close ======================= */
  var L_N = T.notes('period-end-close', [
    ['h1', '# Period-end close'],
    ['d1', 'Make the month’s books complete and correct, then lock them'],
    ['s0', ''],
    ['h2', '# Typical close tasks'],
    ['c1', '- Cut-off: every shipment and receipt in the right month'],
    ['c2', '- Accruals: costs incurred but not yet invoiced'],
    ['c3', '- Depreciation run for fixed assets'],
    ['c4', '- Foreign currency revaluation of open items'],
    ['c5', '- Reconcile sub-ledgers to the general ledger'],
    ['c6', '- Intercompany: both sides must match'],
    ['c7', '- Close the posting period, then report'],
    ['s1', ''],
    ['h3', '# KPI'],
    ['k1', 'Days to close: working days after month-end'],
    ['s2', ''],
    ['h4', '# Takeaway'],
    ['t1', 'A fast close comes from clean daily work']
  ]);
  /* tasks: [label, start day index, length, tone] ; day columns: D-1, D0, D+1 .. D+4 */
  var L_DAYS = ['Day −1', 'Day 0', 'Day +1', 'Day +2', 'Day +3', 'Day +4'];
  var L_T = [['Cut-off', 0, 2, 'blue'], ['Accruals, GR/IR', 2, 1, 'amber'], ['Depreciation', 2, 1, 'purple'], ['FX revaluation', 2, 1, 'purple'],
    ['Reconciliations', 2, 2, 'green'], ['Intercompany', 3, 1, 'amber'], ['Close period', 4, 1, 'red'], ['Reports', 4, 2, 'blue']];
  var L_ASSET = 36000000, L_LIFE = 120, L_DEP = L_ASSET / L_LIFE;
  var L_USD = 50000, L_R0 = 145, L_R1 = 150, L_FX0 = L_USD * L_R0, L_FX1 = L_USD * L_R1, L_FXL = L_FX1 - L_FX0;
  var L_ACC = 820000, L_IC = 5000000, L_SUB = 48600000, L_GL = 48630000, L_DIFF = L_GL - L_SUB;
  var L_HIST = [8, 6, 5, 4];
  T.check(L_DEP === 300000 && L_FX0 === 7250000 && L_FX1 === 7500000 && L_FXL === 250000 && L_DIFF === 30000 && L_HIST[3] === 4, 'period-end-close');
  var L_X0 = 200, L_CW = 66;
  var L_D = T.ids('terp-l-d', 6), L_TL = T.ids('terp-l-t', 8), L_TB = T.ids('terp-l-b', 8);
  var L_ALL = L_D.concat(L_TL, L_TB, ['terp-l-side', 'terp-l-moral']);
  /* now = tasks highlighted; done = tasks finished */
  var lGantt = function (a, now, done) {
    mark(a, L_TB, now.map(function (k) { return 'terp-l-b' + k; }), 'terp-on');
    mark(a, L_TL, now.map(function (k) { return 'terp-l-t' + k; }), 'terp-on');
    mark(a, L_TB, done.map(function (k) { return 'terp-l-b' + k; }), 'terp-done');
  };
  var lShow = function (a, extra) { paint(a, L_ALL, L_D.concat(L_TL, L_TB, T.split(extra))); };
  S.push({
    level: 'adv', id: 'period-end-close', title: 'Period-End Close', pillar: 'Close', file: 'close.md',
    tag: 'Cut-off, accruals, depreciation, revaluation, reconciliations, then <b>lock the period</b>: a close calendar turns a month into trusted numbers.',
    code: L_N.code,
    html: L_DAYS.map(function (d, k) { return I('terp-l-d' + k, L_X0 + k * L_CW, 24, d, { w: L_CW - 4, cls: 'terp-day' + (k === 1 ? ' terp-me' : '') + ' hidden' }); }).join('') +
      L_T.map(function (t, k) {
        return I('terp-l-t' + k, 20, 60 + k * 40, t[0], { w: 170, h: 30, cls: 'terp-task hidden' }) +
          I('terp-l-b' + k, L_X0 + t[1] * L_CW, 60 + k * 40, '', { w: t[2] * L_CW - 4, h: 30, cls: 'terp-gbar ' + t[3] + ' hidden' });
      }).join('') +
      I('terp-l-side', 606, 24, '', { w: 174, cls: 'card gray terp-side hidden' }) +
      T.moral('terp-l-moral', 0, 404, 800, 'A fast close comes from clean daily work'),
    steps: [
      { line: L_N.at('h1', 'd1', 'h2'), say: 'The <b>period-end close</b> makes the month’s books complete and correct, then locks them. A close calendar lists every task by day.', run: function (a) {
        lGantt(a, [], []);
        a.text('terp-l-side', hd('Hoshi’s close calendar') + li('Each task has an owner and a day.') + li(f('Last quarter it took <b>{0}</b> working days.', L_HIST[0])));
        lShow(a, 'terp-l-side');
      }, wait: 3800 },
      { line: L_N.at('c1'), say: '<b>Cut-off</b>: goods shipped on the last day must be posted in that month. A delivery posted next month puts revenue in the wrong period.', run: function (a) {
        lGantt(a, [0], []);
        a.text('terp-l-side', hd('Cut-off') + li('Warehouse posts every goods issue and receipt by midnight.') + li('Late posting = revenue and cost in the wrong month.', 'terp-no'));
        lShow(a, 'terp-l-side');
      }, wait: 3800 },
      { line: L_N.at('c2'), say: f('<b>Accruals</b> record costs already incurred but not yet invoiced, such as electricity, estimated at {0}. Old GR/IR items are reviewed too.', yen(L_ACC)), run: function (a) {
        lGantt(a, [1], [0]);
        a.text('terp-l-side', hd('Accruals') + li(f('Dr Utilities, Cr Accrued costs <b>{0}</b>; reversed next month when the bill arrives.', yen(L_ACC))));
        lShow(a, 'terp-l-side');
      }, wait: 3800 },
      { line: L_N.at('c3'), say: f('The <b>depreciation run</b> posts each asset’s monthly cost: a {0} machine over {1} months is {2} a month.', yen(L_ASSET), L_LIFE, yen(L_DEP)), run: function (a) {
        lGantt(a, [2], [0, 1]);
        a.text('terp-l-side', hd('Depreciation') + li(f('Straight-line: {0} ÷ {1} = <b>{2}</b>', yen(L_ASSET), L_LIFE, yen(L_DEP))) + li('One batch job posts it for every asset.'));
        lShow(a, 'terp-l-side');
      }, wait: 3800 },
      { line: L_N.at('c4'), say: f('<b>FX revaluation</b>: an open payable of USD {0} was booked at {1} yen. At month-end the rate is {2}, so it is now worth {3}, an unrealised loss of {4}.', num(L_USD), L_R0, L_R1, yen(L_FX1), yen(L_FXL)), run: function (a) {
        lGantt(a, [3], [0, 1, 2]);
        a.text('terp-l-side', hd('FX revaluation') + li(f('{0} → {1}', yen(L_FX0), yen(L_FX1)))  + li(f('Loss <b>{0}</b> (rates are examples)', yen(L_FXL)), 'terp-no'));
        lShow(a, 'terp-l-side');
      }, wait: 4200 },
      { line: L_N.at('c5'), say: f('<b>Reconciliations</b>: the receivables sub-ledger says {0}, the general ledger control account {1}. The {2} difference must be explained before closing.', yen(L_SUB), yen(L_GL), yen(L_DIFF)), run: function (a) {
        lGantt(a, [4], [0, 1, 2, 3]);
        a.text('terp-l-side', hd('Reconcile') + li(f('Difference <b>{0}</b>: a manual journal hit the control account directly.', yen(L_DIFF)), 'terp-no') + li('Fix: block direct posting to control accounts.', 'terp-yes'));
        lShow(a, 'terp-l-side');
      }, wait: 4400 },
      { line: L_N.at('c6'), say: f('<b>Intercompany</b>: Hoshi Japan sold parts worth {0} to its US subsidiary. Both companies must show the same amount, or consolidation will not balance.', yen(L_IC)), run: function (a) {
        lGantt(a, [5], [0, 1, 2, 3, 4]);
        a.text('terp-l-side', hd('Intercompany') + li(f('Japan: receivable {0}', yen(L_IC))) + li(f('US: payable {0}', yen(L_IC)), 'terp-yes') + li('Matched, then eliminated in the group accounts.'));
        lShow(a, 'terp-l-side');
      }, wait: 4200 },
      { line: L_N.at('c7'), say: 'Then the <b>posting period is closed</b>: nobody can post into it any more, and the reports are final. Many Japanese companies end their year on 31 March.', run: function (a) {
        lGantt(a, [6, 7], [0, 1, 2, 3, 4, 5]);
        a.text('terp-l-side', hd('Lock and report') + li('Closed period: a late posting is refused (remember the all-or-nothing rule).') + li('Year-end adds audit and annual reports on top.'));
        lShow(a, 'terp-l-side');
      }, wait: 4200 },
      { line: L_N.at('h3', 'k1', 'h4', 't1'), say: f('<b>Days to close</b> fell from {0} to {1} over four quarters: not by working harder at month-end, but by doing cut-off, matching and reconciling <b>every day</b>.', L_HIST[0], L_HIST[3]), run: function (a) {
        lGantt(a, [], [0, 1, 2, 3, 4, 5, 6, 7]);
        a.text('terp-l-side', hd('A faster close') + li(f('Days to close by quarter: {0} → {1} → {2} → <b>{3}</b>', L_HIST[0], L_HIST[1], L_HIST[2], L_HIST[3]), 'terp-yes') +
          li('Daily reconciliations and automatic matching.') + li('Fewer manual journals; a checklist with owners.'));
        lShow(a, 'terp-l-side terp-l-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'erp-integrations': {
      facts: [['EDI', 'Electronic data interchange: standard business messages between companies'], ['API', 'An interface another system calls directly, often REST with JSON'],
        ['Idempotency', 'Processing the same message twice has the same effect as once'], ['Middleware / iPaaS', 'A hub that maps, routes, retries and logs messages'],
        ['Error queue', 'Where failed messages wait to be fixed and re-processed']],
      pitfalls: ['No unique reference on messages, so retries create duplicate orders.', 'Errors that only appear in a log file nobody reads.',
        'Mapping units of measure wrongly (cases vs pieces).', 'Building direct links between every pair of systems.'],
      uses: ['Large retailers and car makers exchange orders, delivery notes and invoices by EDI.', 'Web shops and mobile apps create orders through ERP APIs in real time.'],
      interview: [{ q: 'When would you choose EDI over an API?', a: 'When a trading partner requires a standard message format and batch exchange works for the business; APIs fit real-time, app-to-app needs you control.' },
        { q: 'How do you stop a retry from creating a duplicate order?', a: 'Give every message a unique external reference and make the receiver idempotent: if it has seen the reference, it returns the existing result.' }]
    },
    'fit-to-standard': {
      facts: [['Configuration', 'Vendor-provided settings, no code'], ['Extension', 'Custom code outside the core, through APIs or extension points'],
        ['Modification', 'A change to the vendor’s own code'], ['Fit to Standard', 'Workshops that start from a working standard process'], ['Clean core', 'Keeping the ERP core standard so upgrades stay easy']],
      pitfalls: ['Re-building the old system in the new ERP.', 'Letting each department approve its own custom requests.',
        'Calling an extension "free" and never budgeting its upkeep.'],
      uses: ['A design authority reviews every gap and its chosen answer.', 'Cloud ERPs push frequent upgrades, which rewards a clean core.'],
      interview: [{ q: 'A user insists on a custom screen identical to the old system. What do you do?', a: 'Show the standard process, ask what business outcome the old screen gave, try configuration or training, and only then consider an extension with a business case.' }]
    },
    'data-migration': {
      facts: [['Open item', 'An unpaid invoice or unfinished order to carry over'], ['Mock load', 'A full rehearsal of the migration in a test system'],
        ['Reconciliation', 'Proving counts and values match between old and new'], ['Mapping', 'Rules from old fields and codes to new ones']],
      pitfalls: ['Migrating years of history "just in case".', 'Cleansing data in the last week before go-live.',
        'Checking only record counts, not values.', 'Letting IT sign off data that the business owns.'],
      uses: ['Finance signs the opening trial balance in the new ERP.', 'A read-only legacy archive answers old questions after go-live.'],
      interview: [{ q: 'Why load master data before open items?', a: 'Open items refer to masters: an invoice needs its customer, a purchase order its supplier and materials. Loading in the wrong order fails or creates broken links.' }]
    },
    'period-end-close': {
      facts: [['Cut-off', 'Recording each event in the period it happened'], ['Accrual', 'A cost recorded before its invoice arrives'],
        ['FX revaluation', 'Restating open foreign-currency items at the month-end rate'], ['Control account', 'A G/L account that totals a sub-ledger (AR, AP)'],
        ['Days to close', 'Working days from period end to final numbers']],
      pitfalls: ['Posting manual journals to control accounts.', 'Leaving reconciliations to the last day.', 'Closing the period before late documents are handled.'],
      uses: ['A close checklist with owners and due times, tracked daily.', 'Automatic intercompany matching before consolidation.'],
      interview: [{ q: 'How would you shorten a 10-day close?', a: 'Move work before month-end (daily reconciliations, matching), automate accruals and revaluation, cut manual journals, and track a checklist with owners.' }]
    }
  });
})();
