/* Accounting, Audit & Tax for System Builders track: Real-world lessons (level 'pro'):
 * a client project (getting a billing system ready for the invoice system), a year-end incident
 * (duplicate postings), and the Japanese accounting calendar and market.
 * Same conventions as core.js (reuses window.TACC): notes lines found by key, every step paints its full end
 * state, numbers from fixed data with checks that throw, sentences with numbers built with f('text {0}', v).
 * Japan facts are structural, as of December 2026. People, companies and figures are fictional examples.
 * General education, not accounting, tax or legal advice.
 * CSS: shared kit in core.css (+ advanced.css); this level's extras in realworld.css (prefix taccounting-). */
(function () {
  'use strict';
  var T = window.TACC;
  var I = T.I, svg = T.svg, wire = T.wire;
  var f = T.f, num = T.num, hd = T.hd, paint = T.paint, side = T.side, tbl = T.tbl;

  T.ACC['5700'] = 'Subcontracted transport';
  var S = [];

  /* ======================= 1. Case: getting a billing system invoice-ready ======================= */
  var P1_N = T.notes('invoice-readiness-case', [
    ['h1', '# Case: Hoshino Trading, 2023'],
    ['b1', 'Osaka food and packaging wholesaler (fictional)'],
    ['b2', 'Goal: qualified invoices from 1 October 2023'],
    ['s0', ''],
    ['h2', '# Work'],
    ['w1', '- Gap assessment of billing, purchasing, masters'],
    ['w2', '- Redesign the invoice; fix tax rounding'],
    ['w3', '- Check every supplier\'s registration'],
    ['w4', '- Parallel run, go-live, hypercare'],
    ['s1', ''],
    ['h3', '# Autumn 2026 follow-up'],
    ['f1', '- Deduction for unregistered suppliers drops to 50%'],
    ['s2', ''],
    ['h4', '# Lessons'],
    ['t1', 'Legal deadlines are fixed: scope the law first, extras later']
  ]);
  var P1_INV = 18000, P1_DIFF = [['±1 yen', 480, 'amber'], ['±2 yen', 60, 'red']], P1_DTOT = T.sum(P1_DIFF.map(function (d) { return d[1]; }));
  var P1_PCT = P1_DTOT / P1_INV * 100;
  var P1_SUP = [['Registered, name matches', 1020, 'green'], ['Not registered', 150, 'amber'], ['Number or name mismatch', 30, 'red']];
  var P1_NSUP = T.sum(P1_SUP.map(function (s) { return s[1]; }));
  var P1_UNREG = 33000000, P1_UNTAX = P1_UNREG / 11;
  var P1_LOST80 = P1_UNTAX * 20 / 100, P1_LOST50 = P1_UNTAX * 50 / 100;
  T.check(P1_DTOT === 540 && P1_PCT === 3 && P1_NSUP === 1200 && P1_UNTAX === 3000000 && P1_LOST80 === 600000 && P1_LOST50 === 1500000, 'invoice-readiness-case');
  var P1_GAPS = [['G1 Invoice layout', 'No registration number; no tax per rate', 'red'], ['G2 Tax rounding', 'Rounded per line, then summed', 'red'],
    ['G3 Monthly statement', 'Deliveries listed without rate totals', 'amber'], ['G4 Supplier master', 'No registration number or status', 'amber'], ['G5 Rebates and returns', 'No qualified return invoice', 'purple']];
  var P1_ALL = ['taccounting-p1-main', 'taccounting-p1-tag', 'taccounting-p1-side', 'taccounting-p1-moral'];
  var p1Gaps = function (on, done) {
    return hd('Gap assessment') + '<div class="taccounting-grid">' + P1_GAPS.map(function (g, k) {
      return T.cell(g[0] + (done && done.indexOf(k) >= 0 ? ' ✓' : ''), '<span>' + g[1] + '</span>', done && done.indexOf(k) >= 0 ? 'green' : g[2], on === k);
    }).join('') + '</div>';
  };
  S.push({
    level: 'pro', id: 'invoice-readiness-case', title: 'Case: Getting Billing Ready for the Invoice System', pillar: 'Client project', file: 'invoice-case.md',
    tag: 'A wholesaler had six months to issue <b>qualified invoices</b>: a gap assessment, a rounding fix, a supplier check and one descoped item that came back.',
    code: P1_N.code,
    html: I('taccounting-p1-main', 20, 20, '', { w: 450, h: 366, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-p1-tag', 20, 345, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-p1-side') +
      T.moral('taccounting-p1-moral', 0, 398, 800, 'Legal deadlines are fixed: scope the law first, extras later'),
    steps: [
      { line: P1_N.at('h1', 'b1', 'b2'), say: f('Spring 2023. <b>Hoshino Trading</b> sells food (8%) and packaging (10%) to shops, issuing about {0} invoices a month. It must issue qualified invoices from 1 October.', num(P1_INV)), run: function (a) {
        a.text('taccounting-p1-main', hd('Client brief') + tbl([['Item', ''], ['Value', '']], [['Business', 'Food and packaging wholesale, Osaka'], ['Invoices a month', num(P1_INV)], ['Suppliers', num(P1_NSUP)],
          ['Billing system', 'In-house, 15 years old'], ['Accounting', 'Packaged ERP'], ['Deadline', '1 October 2023 (fixed by law)']], ['', '', '', '', '', 'warn']));
        side(a, 'taccounting-p1-side', 'Your role', ['You lead a five-person team from a systems integrator.', 'Mixed rates on one invoice make this harder than for a pure software firm.', ['The date cannot move.', 'taccounting-warn']]);
        paint(a, P1_ALL, 'taccounting-p1-main taccounting-p1-side');
      }, wait: 4200 },
      { line: P1_N.at('h2', 'w1'), say: 'Two weeks of interviews and sample invoices produce <b>five gaps</b>. G1, G2 and G4 block the deadline; G5 is rare, so the client asks to postpone it.', run: function (a) {
        a.text('taccounting-p1-main', p1Gaps(-1));
        side(a, 'taccounting-p1-side', 'Prioritise by the law', ['Must have: G1, G2, G3, G4.', ['G5 postponed to "phase 2" to save two weeks.', 'taccounting-warn'], 'Write the decision and who made it in the minutes.']);
        paint(a, P1_ALL, 'taccounting-p1-main taccounting-p1-side');
      }, wait: 4200 },
      { line: P1_N.at('w2'), say: 'G1 and G3: the invoice and the monthly statement are redesigned to carry the <b>registration number</b>, reduced-rate marks and totals and tax <b>per rate</b>.', run: function (a) {
        a.text('taccounting-p1-main', hd('Invoice fields: before and after') + tbl([['Field', ''], ['Before', 'c'], ['After', 'c']], [
          ['Registration number', '—', '✓'], ['Reduced-rate mark (※)', '—', '✓'], ['Total per rate', '—', '✓'], ['Tax per rate', 'One total', '✓'], ['Buyer name', '✓', '✓'], ['Date', '✓', '✓']],
          ['bad', 'bad', 'bad', 'bad', 'ok', 'ok']));
        side(a, 'taccounting-p1-side', 'Monthly statements', ['Hoshino bills shops once a month for many deliveries.', 'The monthly statement becomes the qualified invoice, so it gets the same fields.']);
        paint(a, P1_ALL, 'taccounting-p1-main taccounting-p1-side');
      }, wait: 4200 },
      { line: P1_N.at('w2'), say: f('G2: the team replays a month of invoices through the new "once per rate" rule. <b>{0}</b> of {1} come out different, {2}%, all by one or two yen.', P1_DTOT, num(P1_INV), P1_PCT), run: function (a) {
        a.text('taccounting-p1-main', p1Gaps(1) + hd(f('Replay: {0} of {1} invoices differ', P1_DTOT, num(P1_INV))) + T.hbars(P1_DIFF.map(function (d) { return [d[0], d[1], d[2]]; }), P1_DTOT, 200));
        side(a, 'taccounting-p1-side', 'Replay before you switch', ['Old invoices stay as issued; the new rule applies from 1 October.', ['Tell big customers early: their totals may move by a yen.', 'taccounting-yes']]);
        paint(a, P1_ALL, 'taccounting-p1-main taccounting-p1-side');
      }, wait: 4400 },
      { line: P1_N.at('w3'), say: f('G4: all {0} suppliers are checked against the National Tax Agency\'s public register. {1} match, {2} are not registered and {3} need a call.', num(P1_NSUP), num(P1_SUP[0][1]), P1_SUP[1][1], P1_SUP[2][1]), run: function (a) {
        a.text('taccounting-p1-main', p1Gaps(3) + hd('Supplier check') + T.hbars(P1_SUP, P1_NSUP, 200));
        side(a, 'taccounting-p1-side', 'Master data work', ['New fields: number, status, registered name, checked on.', 'The register offers downloads and an API, so the check can repeat monthly.', ['30 mismatches: wrong digits or a changed company name.', 'taccounting-warn']]);
        paint(a, P1_ALL, 'taccounting-p1-main taccounting-p1-side');
      }, wait: 4400 },
      { line: P1_N.at('w4'), say: 'In September both versions run side by side for a full month. Per-rate totals agree after the known rounding gaps, and go-live on <b>1 October</b> is approved.', run: function (a) {
        a.text('taccounting-p1-main', hd('Plan') + tbl([['Phase', ''], ['When', ''], ['Exit check', '']], [
          ['Assess', 'April', 'Gaps signed off'], ['Design', 'May', 'Invoice layout approved'], ['Build', 'June–July', 'Unit tests pass'], ['Test + parallel run', 'August–September', 'Old vs new explained'],
          ['Go-live', '1 October', 'First invoices checked'], ['Hypercare', 'October', 'Issues closed']], ['', '', '', 'ok', 'ok', '']));
        side(a, 'taccounting-p1-side', 'Parallel run', ['Same input, old and new logic, compare per customer and rate.', ['Every difference is either the expected rounding or a bug.', 'taccounting-yes']]);
        paint(a, P1_ALL, 'taccounting-p1-main taccounting-p1-side');
      }, wait: 4200 },
      { line: P1_N.at('w4'), say: 'Hypercare, week two: a supermarket chain rejects a <b>rebate</b> credit note because it is not a qualified return invoice. The postponed G5 is back, urgently.', run: function (a) {
        a.text('taccounting-p1-main', p1Gaps(4, [0, 1, 2, 3]));
        side(a, 'taccounting-p1-side', 'Rebates count too', ['When a seller gives money back (returns, discounts, rebates) it must issue a qualified return invoice (適格返還請求書).', ['"Rare" in volume, large in value: the chain gets big yearly rebates.', 'taccounting-no']]);
        paint(a, P1_ALL, 'taccounting-p1-main taccounting-p1-side');
      }, wait: 4400 },
      { line: P1_N.at('h3', 'f1'), say: f('October 2026: the deduction for unregistered suppliers falls from 80% to 50%. On {0} of such purchases, the lost tax rises from {1} to <b>{2}</b> a year.', T.yen(P1_UNREG), num(P1_LOST80), num(P1_LOST50)), run: function (a) {
        a.text('taccounting-p1-main', hd('Tax Hoshino cannot deduct each year') + T.hbars([['Until Sep 2026 (20% lost)', P1_LOST80, 'amber'], ['From Oct 2026 (50% lost)', P1_LOST50, 'red'], ['From Oct 2029 (all lost)', P1_UNTAX, 'red']], P1_UNTAX, 180) +
          T.small(f('Tax inside {0} of purchases = {1}', num(P1_UNREG), num(P1_UNTAX))));
        side(a, 'taccounting-p1-side', 'Options', ['Ask key suppliers whether they plan to register.', 'Review prices together, case by case.', ['Do not force price cuts: Japan\'s Fair Trade Commission has warned buyers against that.', 'taccounting-warn']]);
        paint(a, P1_ALL, 'taccounting-p1-main taccounting-p1-side');
      }, wait: 4600 },
      { line: P1_N.at('h4', 't1'), say: 'Lessons: scope everything the <b>law</b> requires first, replay real data before switching, and turn master-data checks into a monthly job.', run: function (a) {
        a.text('taccounting-p1-main', p1Gaps(-1, [0, 1, 2, 3, 4]));
        a.text('taccounting-p1-tag', 'All five gaps closed · supplier check runs monthly');
        side(a, 'taccounting-p1-side', 'Remember', ['Descoping a legal item needs a clear risk owner.', 'Replay one month of real data through new tax logic.', ['Registration status changes: re-check it on a schedule.', 'taccounting-yes']]);
        paint(a, P1_ALL, 'taccounting-p1-main taccounting-p1-tag taccounting-p1-side taccounting-p1-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Incident: duplicate postings at year-end ======================= */
  var P2_N = T.notes('year-end-duplicate-incident', [
    ['h1', '# Incident: invoices posted twice'],
    ['i1', 'Minato Logistics (fictional), year-end close, WD2'],
    ['s0', ''],
    ['h2', '# Timeline'],
    ['l1', '09:10 Interface times out; an operator reruns it'],
    ['l2', '11:30 Reconciliation flags a gap in payables'],
    ['l3', '11:45 Freeze postings, hold the 17:00 payment run'],
    ['l4', '13:00 Root cause: first run had committed'],
    ['l5', '15:00 Reverse the duplicates (never delete)'],
    ['l6', '16:30 Gap is zero; payment run released'],
    ['s1', ''],
    ['h3', '# Actions'],
    ['a1', '- Unique source id; control totals; rerun runbook'],
    ['s2', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Make reruns safe, reconcile early, reverse instead of delete']
  ]);
  var P2_N_INV = 312, P2_AMT = 46800000, P2_SRC = 210000000, P2_ERP = P2_SRC + P2_AMT;
  T.check(P2_ERP === 256800000 && P2_AMT / P2_N_INV === 150000, 'year-end-duplicate-incident');
  var P2_NODE = ['taccounting-p2-wf', 'taccounting-p2-erp', 'taccounting-p2-pay'], P2_WIRE = ['taccounting-p2-w0', 'taccounting-p2-w1'];
  var P2_ALL = P2_NODE.concat(['taccounting-p2-main', 'taccounting-p2-side', 'taccounting-p2-moral']);
  var P2_TL = [['09:10', 'Timeout, rerun'], ['11:30', 'Gap found'], ['11:45', 'Freeze + hold'], ['13:00', 'Root cause'], ['15:00', 'Reverse'], ['16:30', 'Gap zero']];
  var p2Tl = function (k) {
    return '<div class="taccounting-tl">' + P2_TL.map(function (t, j) { return '<div class="' + (j < k ? 'done' : j === k ? 'now' : '') + '"><b>' + t[0] + '</b><span>' + t[1] + '</span></div>'; }).join('') + '</div>';
  };
  var p2Pic = function (a, wires, on, bad, extra) {
    T.wires(a, P2_WIRE, wires);
    T.mark(a, P2_NODE, on, 'taccounting-on');
    T.mark(a, P2_NODE, bad, 'taccounting-bad');
    paint(a, P2_ALL, P2_NODE.concat(extra));
  };
  S.push({
    level: 'pro', id: 'year-end-duplicate-incident', title: 'Incident: Invoices Posted Twice at Year-End', pillar: 'Operations', file: 'duplicate-incident.md',
    tag: 'A rerun interface posted 312 supplier invoices twice during the year-end close. A reconciliation caught it <b>hours before</b> a payment run would have paid them.',
    code: P2_N.code,
    html: svg(wire('taccounting-p2-w0', T.line(150, 45, 176, 45), {}) + wire('taccounting-p2-w1', T.line(306, 45, 332, 45), {})) +
      I('taccounting-p2-wf', 20, 20, '<b>Invoice workflow</b><small>approved bills</small>', { w: 130, h: 52, cls: 'taccounting-node blue hidden' }) +
      I('taccounting-p2-erp', 176, 20, '<b>ERP payables</b><small>AP + GL 2100</small>', { w: 130, h: 52, cls: 'taccounting-node green hidden' }) +
      I('taccounting-p2-pay', 332, 20, '<b>Payment run</b><small>today 17:00</small>', { w: 138, h: 52, cls: 'taccounting-node amber hidden' }) +
      I('taccounting-p2-main', 20, 86, '', { w: 450, h: 300, cls: 'card gray taccounting-panel hidden' }) +
      T.sideBox('taccounting-p2-side') +
      T.moral('taccounting-p2-moral', 0, 398, 800, 'Make reruns safe, reconcile early, reverse instead of delete'),
    steps: [
      { line: P2_N.at('h1', 'i1'), say: 'Minato Logistics closes its March year-end. Approved bills flow from the <b>invoice workflow</b> into ERP payables, and a payment run pays them at 17:00.', run: function (a) {
        a.text('taccounting-p2-main', hd('WD2 of the year-end close') + p2Tl(-1) + tbl([['System', ''], ['Holds', '']], [['Invoice workflow', 'Approved, unpaid bills (the source)'], ['ERP payables', 'AP subledger and GL account 2100'], ['Payment run', 'Pays what ERP says is due']]));
        side(a, 'taccounting-p2-side', 'The setting', ['Year-end: auditors arrive next week; the board pack is due soon.', 'Payment run today: about 900 suppliers.']);
        p2Pic(a, P2_WIRE, [], [], ['taccounting-p2-main', 'taccounting-p2-side']);
      }, wait: 4000 },
      { line: P2_N.at('h2', 'l1'), say: f('09:10: the nightly interface times out. An operator reruns it. ERP now holds <b>{0}</b> of those invoices twice.', P2_N_INV), run: function (a) {
        a.text('taccounting-p2-main', hd('09:10 · interface batch') + p2Tl(0) + tbl([['', ''], ['Invoices', 'n'], ['Amount', 'n']], [['Sent by workflow', String(P2_N_INV), num(P2_AMT)], ['Posted in ERP', String(P2_N_INV * 2), num(P2_AMT * 2)]], ['', 'bad']));
        side(a, 'taccounting-p2-side', 'What nobody saw', ['The first run had committed before the timeout reached the operator.', ['The interface accepted the same invoices again.', 'taccounting-no']]);
        p2Pic(a, P2_WIRE, ['taccounting-p2-erp'], [], ['taccounting-p2-main', 'taccounting-p2-side']);
        a.send('taccounting-p2-wf', 'taccounting-p2-erp', '×2');
      }, wait: 4200 },
      { line: P2_N.at('l2'), say: f('11:30: the daily <b>reconciliation</b> compares unpaid bills in the workflow ({0}) with ERP payables ({1}). Gap: {2}.', num(P2_SRC), num(P2_ERP), num(P2_AMT)), run: function (a) {
        a.text('taccounting-p2-main', hd('11:30 · source vs ERP') + p2Tl(1) + tbl([['Side', ''], ['Unpaid bills', 'n']], [['Invoice workflow', num(P2_SRC)], ['ERP payables (2100)', num(P2_ERP)], ['Gap', num(P2_AMT)]], ['', '', 'tot bad']));
        side(a, 'taccounting-p2-side', 'Caught by a control', ['The daily reconciliation was added after a smaller incident last year.', ['Without it, the gap would surface at month-end, after payment.', 'taccounting-warn']]);
        p2Pic(a, P2_WIRE, [], ['taccounting-p2-erp'], ['taccounting-p2-main', 'taccounting-p2-side']);
      }, wait: 4400 },
      { line: P2_N.at('l3'), say: '11:45: contain first. Stop the interface, freeze AP postings and <b>hold the payment run</b>, then tell the controller and treasury.', run: function (a) {
        a.text('taccounting-p2-main', hd('11:45 · containment') + p2Tl(2) + tbl([['Action', ''], ['Owner', '']], [['Pause interface', 'IT operations'], ['Freeze AP postings', 'Accounting'], ['Hold 17:00 payment run', 'Treasury'], ['Status update every hour', 'Incident lead']], ['ok', 'ok', 'ok', '']));
        side(a, 'taccounting-p2-side', 'Stop the bleeding', [f('Paying twice would send {0} to the wrong place; getting it back takes weeks.', T.yen(P2_AMT)), ['Hold first, investigate second.', 'taccounting-yes']]);
        p2Pic(a, [], [], ['taccounting-p2-pay'], ['taccounting-p2-main', 'taccounting-p2-side']);
      }, wait: 4200 },
      { line: P2_N.at('l4'), say: '13:00: root cause. The interface had <b>no unique key</b> per source invoice, so a rerun posted everything again, and the runbook said "just rerun".', run: function (a) {
        a.text('taccounting-p2-main', hd('13:00 · five whys (short)') + p2Tl(3) + tbl([['Why?', ''], ['Because', '']], [
          ['Invoices posted twice', 'The batch ran twice'], ['Ran twice', 'Timeout looked like failure'], ['Second run accepted', 'No unique source id in ERP'], ['No check after', 'Control totals only at month-end']], ['', '', 'bad', 'bad']));
        side(a, 'taccounting-p2-side', 'Blameless', ['The operator followed the runbook.', ['Fix the system and the runbook, not the person.', 'taccounting-yes']]);
        p2Pic(a, [], ['taccounting-p2-erp'], [], ['taccounting-p2-main', 'taccounting-p2-side']);
      }, wait: 4400 },
      { line: P2_N.at('l5'), say: f('15:00: fix the data by <b>reversing</b> the {0} duplicates in one batch that points to the originals. Nothing is deleted, so the audit trail stays whole.', P2_N_INV), run: function (a) {
        a.text('taccounting-p2-main', hd('15:00 · reversal batch REV-0331') + p2Tl(4) + T.entryTbl([['2100', P2_AMT, 0], ['5700', 0, P2_AMT]]) +
          T.small(f('{0} reversals, each referencing its duplicate · tax lines reversed the same way', P2_N_INV)));
        side(a, 'taccounting-p2-side', 'Reverse, never delete', ['Auditors will ask what happened; the reversal shows it.', ['The batch has its own control total: 312 / 46,800,000.', 'taccounting-yes']]);
        p2Pic(a, [], ['taccounting-p2-erp'], [], ['taccounting-p2-main', 'taccounting-p2-side']);
      }, wait: 4400 },
      { line: P2_N.at('l6'), say: '16:30: the reconciliation shows a <b>zero gap</b>. Treasury releases the payment run at 17:30, half an hour late, paying each supplier once.', run: function (a) {
        a.text('taccounting-p2-main', hd('16:30 · source vs ERP') + p2Tl(5) + tbl([['Side', ''], ['Unpaid bills', 'n']], [['Invoice workflow', num(P2_SRC)], ['ERP payables (2100)', num(P2_SRC)], ['Gap', '0']], ['', '', 'tot ok']));
        side(a, 'taccounting-p2-side', 'Outcome', [['No duplicate payments; year-end figures correct.', 'taccounting-yes'], 'Cost: 30 minutes of delay and an afternoon of work.']);
        p2Pic(a, P2_WIRE, P2_NODE, [], ['taccounting-p2-main', 'taccounting-p2-side']);
      }, wait: 4200 },
      { line: P2_N.at('h3', 'a1'), say: 'The postmortem sets four actions with owners and dates, so the same failure <b>cannot</b> happen again, not just "be more careful".', run: function (a) {
        a.text('taccounting-p2-main', hd('Postmortem actions') + tbl([['Action', ''], ['Owner', ''], ['Due', '']], [
          ['Unique source invoice id; ERP rejects repeats', 'IT', 'April'], ['Count + amount check after every batch', 'IT', 'April'],
          ['Runbook: check status before any rerun', 'Operations', 'Next week'], ['Payment run blocked if the gap is not zero', 'Treasury', 'April']]));
        side(a, 'taccounting-p2-side', 'Good actions', ['Change the system, so the error is impossible or caught in minutes.', 'Each has one owner and a date.', 'Share the write-up with the auditors.']);
        p2Pic(a, P2_WIRE, [], [], ['taccounting-p2-main', 'taccounting-p2-side']);
      }, wait: 4400 },
      { line: P2_N.at('h4', 't1'), say: 'Three habits saved the year-end: a <b>daily reconciliation</b>, <b>contain first</b>, and <b>reverse instead of delete</b>. The fourth, safe reruns, is now built in.', run: function (a) {
        a.text('taccounting-p2-main', hd('Timeline') + p2Tl(6) + T.small('Detected in 2 h 20 min · contained in 15 min · fixed the same day'));
        side(a, 'taccounting-p2-side', 'Remember', ['Every interface must be safe to rerun.', 'Reconcile source and ledger daily during the close.', ['Hold payments first; fix data with reversals.', 'taccounting-yes']]);
        p2Pic(a, P2_WIRE, P2_NODE, [], ['taccounting-p2-main', 'taccounting-p2-side', 'taccounting-p2-moral']);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Japan: the accounting calendar and market ======================= */
  var P3_N = T.notes('japan-accounting-calendar', [
    ['h1', '# Japan: the accounting year'],
    ['y1', 'Companies choose their year-end; March is the most common'],
    ['s0', ''],
    ['h2', '# After a 31 March year-end'],
    ['d1', '- April–May: close and audit'],
    ['d2', '- Tax returns due within 2 months (31 May)'],
    ['d3', '- Corporate tax: 1-month extension is common'],
    ['d4', '- Late June: shareholders\' meeting'],
    ['d5', '- Securities report within 3 months (listed)'],
    ['s1', ''],
    ['h3', '# Every month and December'],
    ['m1', '- Withheld income tax paid by the 10th'],
    ['m2', '- Year-end adjustment of employees\' tax'],
    ['s2', ''],
    ['h4', '# People and systems'],
    ['p1', '- In-house accounting, tax accountants, CPAs'],
    ['p2', '- e-Tax filing; cloud accounting; ERPs'],
    ['s3', ''],
    ['t1', 'Build the calendar into the system, not into people\'s heads']
  ]);
  /* last day of the month that is m months after the year-end month (Date.UTC month index; day 0 = last day of previous month) */
  var P3_FYE = [2026, 3];
  var p3End = function (m) { var d = new Date(Date.UTC(P3_FYE[0], P3_FYE[1] + m, 0)); return d.toISOString().slice(0, 10); };
  var P3_TAX = p3End(2), P3_EXT = p3End(3), P3_SEC = p3End(3);
  T.check(p3End(0) === '2026-03-31' && P3_TAX === '2026-05-31' && P3_EXT === '2026-06-30' && P3_SEC === '2026-06-30', 'japan-accounting-calendar');
  /* months on the strip: [label, events] (events are indexes into P3_EV) */
  var P3_EV = [['Year-end close', 'blue'], ['Audit', 'purple'], ['Tax returns due', 'amber'], ['Shareholders\' meeting', 'green'], ['Securities report', 'green'], ['Corporate tax (extended)', 'amber']];
  var P3_MON = [['Mar', [0]], ['Apr', [1]], ['May', [1, 2]], ['Jun', [3, 4, 5]]];
  var P3_ALL = ['taccounting-p3-cal', 'taccounting-p3-main', 'taccounting-p3-tag', 'taccounting-p3-side', 'taccounting-p3-moral'];
  var p3Cal = function (hi) {
    return '<div class="taccounting-mon">' + P3_MON.map(function (m) {
      return '<div><b>' + m[0] + ' 2026</b>' + m[1].map(function (e) {
        return '<span class="' + P3_EV[e][1] + (hi.indexOf(e) >= 0 ? ' on' : '') + '">' + P3_EV[e][0] + '</span>';
      }).join('') + '</div>';
    }).join('') + '</div>';
  };
  S.push({
    level: 'pro', id: 'japan-accounting-calendar', title: 'Japan: The Accounting Calendar and Market', pillar: 'Japan market', file: 'japan-calendar.md',
    tag: 'After a March year-end, Japanese companies move through close, audit, <b>tax returns in two months</b> and a June shareholders\' meeting, and the systems must keep that pace.',
    code: P3_N.code,
    html: I('taccounting-p3-cal', 20, 20, '', { w: 450, h: 140, cls: 'hidden' }) +
      I('taccounting-p3-main', 20, 172, '', { w: 450, h: 214, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-p3-tag', 20, 345, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-p3-side') +
      T.moral('taccounting-p3-moral', 0, 398, 800, 'Build the calendar into the system, not into people\'s heads'),
    steps: [
      { line: P3_N.at('h1', 'y1'), say: 'Japanese companies choose their own year-end, but <b>31 March</b> is by far the most common among listed companies. Minato Logistics is one of them.', run: function (a) {
        a.text('taccounting-p3-cal', p3Cal([0]));
        a.text('taccounting-p3-main', hd('Minato Logistics K.K. (fictional)') + tbl([['Item', ''], ['Value', '']], [['Fiscal year', 'April 2025 – March 2026'], ['Listed', 'Yes, on a Tokyo market'], ['Year-end', p3End(0)]]));
        side(a, 'taccounting-p3-side', 'Why March?', ['It matches the government\'s fiscal year (April–March).', 'Many deadlines then fall in the same weeks for thousands of companies.', 'Audit firms and tax accountants are busiest in April–June.']);
        paint(a, P3_ALL, 'taccounting-p3-cal taccounting-p3-main taccounting-p3-side');
      }, wait: 4200 },
      { line: P3_N.at('h2', 'd1'), say: 'April and May: the year-end close, then the <b>audit</b> by an external audit firm, required for listed and other large companies.', run: function (a) {
        a.text('taccounting-p3-cal', p3Cal([0, 1]));
        a.text('taccounting-p3-main', hd('Close and audit') + tbl([['Task', ''], ['When', '']], [['Year-end close (年次決算)', 'Early April'], ['Earnings summary to the exchange (決算短信)', 'Often late April to mid May'], ['Audit fieldwork', 'April–May']]));
        side(a, 'taccounting-p3-side', 'What auditors need', ['Trial balance, reconciliations, schedules.', 'Evidence of controls (J-SOX).', ['Clean, reproducible reports from the ledger save weeks.', 'taccounting-yes']]);
        paint(a, P3_ALL, 'taccounting-p3-cal taccounting-p3-main taccounting-p3-side');
      }, wait: 4200 },
      { line: P3_N.at('d2', 'd3'), say: f('<b>Corporate tax</b> and <b>consumption tax</b> returns are due within two months: {0}. Corporate tax is often extended by a month, to {1}, when the audit and meeting come later.', P3_TAX, P3_EXT), run: function (a) {
        a.text('taccounting-p3-cal', p3Cal([2, 5]));
        a.text('taccounting-p3-main', hd('Tax deadlines') + tbl([['Return', ''], ['Due', '']], [['Corporate tax (法人税)', P3_TAX], ['Consumption tax (消費税)', P3_TAX], ['Corporate tax with 1-month extension', P3_EXT]], ['hi', 'hi', '']) +
          T.small('Payment of the tax is still due by the original date in general; check the current rules.'));
        side(a, 'taccounting-p3-side', 'Two months is short', ['Tax adjustments start from the ledger: depreciation limits, entertainment, consumption tax by code.', ['Tax codes on every line (Advanced level) pay off here.', 'taccounting-yes']]);
        paint(a, P3_ALL, 'taccounting-p3-cal taccounting-p3-main taccounting-p3-side');
      }, wait: 4600 },
      { line: P3_N.at('d4', 'd5'), say: f('Late June brings the <b>shareholders\' meeting</b>, and listed companies file the securities report within three months, by {0}.', P3_SEC), run: function (a) {
        a.text('taccounting-p3-cal', p3Cal([3, 4]));
        a.text('taccounting-p3-main', hd('Disclosure') + tbl([['Document', ''], ['Law', ''], ['When', '']], [['Business report and statements (計算書類)', 'Companies Act', 'For the meeting'],
          ['Securities report (有価証券報告書)', 'Financial Instruments and Exchange Act', f('By {0}', P3_SEC)], ['Internal control report (J-SOX)', 'Same Act', 'With the securities report']]));
        side(a, 'taccounting-p3-side', 'June peak', ['Many March companies hold their meeting on a few days in late June.', 'Disclosure teams need final numbers early: late changes ripple through every document.']);
        paint(a, P3_ALL, 'taccounting-p3-cal taccounting-p3-main taccounting-p3-side');
      }, wait: 4400 },
      { line: P3_N.at('h3', 'm1', 'm2'), say: 'Payroll has its own rhythm: income tax withheld from salaries is paid by the <b>10th</b> of the next month, and in December the <b>year-end adjustment</b> settles each employee\'s tax.', run: function (a) {
        a.text('taccounting-p3-cal', p3Cal([]));
        a.text('taccounting-p3-main', hd('Payroll calendar') + tbl([['What', ''], ['When', '']], [['Withheld income tax paid (源泉所得税)', 'By the 10th, monthly'], ['Resident tax paid for employees', 'By the 10th, monthly'],
          ['Year-end adjustment (年末調整)', 'With the December (or last) salary'], ['Withholding slips to employees', 'January']]));
        side(a, 'taccounting-p3-side', 'Year-end adjustment', ['The employer recalculates each employee\'s annual income tax and refunds or collects the difference.', 'Most employees then need no tax return of their own.', ['December is a payroll peak.', 'taccounting-warn']]);
        paint(a, P3_ALL, 'taccounting-p3-cal taccounting-p3-main taccounting-p3-side');
      }, wait: 4600 },
      { line: P3_N.at('h3'), say: 'Business habits shape the data. Many firms bill on a <b>closing day</b> (締め日) and pay at the end of the next month, so one invoice often covers a whole month of deliveries.', run: function (a) {
        a.text('taccounting-p3-cal', p3Cal([]));
        a.text('taccounting-p3-main', hd('Common payment terms') + tbl([['Term', ''], ['Meaning', '']], [['月末締め翌月末払い', 'Close at month-end, pay at the end of next month'], ['20日締め翌月10日払い', 'Close on the 20th, pay on the 10th of next month'],
          ['五十日 (gotōbi)', 'Days ending in 5 or 0: payment peaks']]));
        side(a, 'taccounting-p3-side', 'For builders', ['Model the closing day and payment day per partner.', 'Monthly statements group many deliveries into one invoice.', ['DSO looks long by design: about 30–60 days is normal here.', 'taccounting-yes']]);
        paint(a, P3_ALL, 'taccounting-p3-cal taccounting-p3-main taccounting-p3-side');
      }, wait: 4400 },
      { line: P3_N.at('h4', 'p1'), say: 'Three professions meet the books: in-house <b>accounting</b> (経理), licensed <b>tax accountants</b> (税理士) and <b>CPAs</b> (公認会計士) who audit.', run: function (a) {
        a.text('taccounting-p3-cal', p3Cal([]));
        a.text('taccounting-p3-main', hd('Who does what') + '<div class="taccounting-grid">' +
          T.cell('経理 · in-house accounting', '<span>Daily books, close, payments</span>', 'blue', false) +
          T.cell('税理士 · tax accountant', '<span>Tax returns and tax advice for clients</span>', 'amber', false) +
          T.cell('公認会計士 · CPA', '<span>Statutory audits, usually through an audit firm</span>', 'purple', false) + '</div>');
        side(a, 'taccounting-p3-side', 'Working with them', ['Small firms often keep the books themselves and send data to a tax accountant.', ['Give each role the exports it needs: trial balance, ledger, tax summary.', 'taccounting-yes']]);
        paint(a, P3_ALL, 'taccounting-p3-cal taccounting-p3-main taccounting-p3-side');
      }, wait: 4400 },
      { line: P3_N.at('p2'), say: 'Systems follow company size: <b>cloud accounting</b> with bank feeds for small firms, ERPs for large groups, and <b>e-Tax</b> for online filing, which large companies must use.', run: function (a) {
        a.text('taccounting-p3-cal', p3Cal([]));
        a.text('taccounting-p3-main', hd('The market by size') + tbl([['Size', ''], ['Typical systems', '']], [['Sole traders, small firms', 'Cloud accounting with bank and card feeds'], ['Mid-size', 'Packaged accounting + sales and purchasing modules'],
          ['Large groups', 'ERP, consolidation and tax tools'], ['Filing', 'e-Tax (国税) and eLTAX (地方税)']]) +
          T.small('Companies with capital over ¥100 million must file corporate and consumption tax returns electronically.'));
        side(a, 'taccounting-p3-side', 'Trends', ['Invoice system and e-records rules pushed many firms to digital.', 'Peppol e-invoices and AI coding are next.', 'Japanese UI, Japanese tax codes and local support decide many deals.']);
        paint(a, P3_ALL, 'taccounting-p3-cal taccounting-p3-main taccounting-p3-side');
      }, wait: 4600 },
      { line: P3_N.at('t1'), say: 'Turn the calendar into <b>system dates</b>: period locks, tax-return extracts, payroll jobs and reminders, all driven by the company\'s year-end.', run: function (a) {
        a.text('taccounting-p3-cal', p3Cal([0, 1, 2, 3, 4, 5]));
        a.text('taccounting-p3-main', hd('Dates computed from the year-end') + tbl([['Event', ''], ['Rule', ''], ['Date', '']], [['Year-end', '—', p3End(0)], ['Tax returns', '+2 months', P3_TAX], ['Securities report', '+3 months', P3_SEC]], ['', 'hi', 'hi']));
        a.text('taccounting-p3-tag', 'One year-end setting drives every deadline');
        side(a, 'taccounting-p3-side', 'Remember', ['March year-end → tax in May, meeting and securities report in June.', 'Withholding by the 10th; year-end adjustment in December.', ['Compute deadlines from settings; never hard-code dates.', 'taccounting-yes']]);
        paint(a, P3_ALL, 'taccounting-p3-cal taccounting-p3-main taccounting-p3-tag taccounting-p3-side taccounting-p3-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'invoice-readiness-case': {
      facts: [['Gap assessment', 'Comparing current systems and documents with what a new rule requires'], ['Parallel run', 'Running old and new logic on the same data and explaining every difference'],
        ['Qualified return invoice (適格返還請求書)', 'The document a seller issues when it returns money: returns, discounts, rebates'], ['Hypercare', 'A period of close support right after go-live']],
      pitfalls: ['Descoping a legally required item because it is "rare" without checking its value.', 'Switching tax logic without replaying real data first.',
        'Treating supplier registration as a one-off check instead of a recurring job.', 'Telling customers about changed totals only after they complain.'],
      uses: ['Most Japanese companies ran a project like this in 2023.', 'The same pattern fits any rule change with a fixed date: rate changes, e-records rules, new reports.'],
      interview: [{ q: 'The client wants to postpone a legally required feature to hit a deadline. What do you do?', a: 'Make the risk explicit: what the law requires, how often and how much money the case involves, and what happens if a customer rejects a document. Offer a minimal compliant version (even a manual template) instead of nothing, and record the decision and the risk owner.' }]
    },
    'year-end-duplicate-incident': {
      facts: [['Idempotency', 'Running the same operation twice has the same effect as once'], ['Containment', 'Stopping damage from spreading before fixing the cause'],
        ['Reversal entry', 'A new entry with the sides swapped, pointing to the original'], ['Blameless postmortem', 'A review that fixes systems and processes, not people']],
      pitfalls: ['Deleting duplicate entries directly in the database, destroying the audit trail.', 'Rerunning a failed batch without checking whether it partly committed.',
        'Letting the payment run start while a reconciliation gap is open.', 'Postmortem actions like "be careful" with no owner or date.'],
      uses: ['Finance operations runbooks: check status, then rerun only missing items.', 'Payment run pre-checks: block if source and ledger disagree.'],
      interview: [{ q: 'How would you design a GL interface so that reruns are safe?', a: 'Each source document carries a unique id stored on the journal with a unique constraint; the interface skips or rejects ids already posted. Each batch has count and amount control totals checked automatically, and the runbook checks batch status before any rerun.' }]
    },
    'japan-accounting-calendar': {
      facts: [['March year-end', 'The most common fiscal year-end among listed Japanese companies'], ['Tax return deadline', 'Corporate and consumption tax: within two months of year-end; corporate tax extension of one month is common'],
        ['Securities report (有価証券報告書)', 'Annual filing for listed companies, within three months of year-end'], ['Year-end adjustment (年末調整)', 'Employer settles each employee\'s annual income tax in December'],
        ['e-Tax', 'The National Tax Agency\'s online filing system']],
      pitfalls: ['Hard-coding "31 March" in code instead of reading the company\'s year-end setting.', 'Planning a system cut-over in April–June, the busiest months for March companies.',
        'Ignoring closing days and payment terms in billing data models.', 'Assuming everyone is on a calendar-year fiscal year, as in many other countries.'],
      uses: ['Close-calendar tools and reminders generated from the year-end.', 'Tax-return extracts by tax code, ready for the tax accountant or e-Tax.'],
      interview: [{ q: 'When would you avoid scheduling a finance system go-live for a Japanese client with a March year-end?', a: 'From late March through June: year-end close, audit, tax returns, the shareholders\' meeting and the securities report all fall there. Prefer the start of a quiet quarter, after a month-end close, with a period lock in place.' }]
    }
  });
})();
