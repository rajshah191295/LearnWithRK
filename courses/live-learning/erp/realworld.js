/* ERP Basics track — Real world lessons (level 'pro'): an ERP rollout in a Japanese company, a master-data
 * incident, testing and cut-over.
 * Uses the helper kit window.TERP from core.js (notes by key, paint/wires full end state, f() sentences).
 * Numbers come from the fixed data below, with checks that throw if they drift.
 * Minato Seiki, Hoshi Cycle Co. and all people and figures are fictional. Vendor dates are stated as
 * announced at the time of writing; readers should check their vendor's current terms. CSS: realworld.css. */
(function () {
  'use strict';
  var T = window.TERP, I = T.I, svg = T.svg, wire = T.wire;
  var f = T.f, yen = T.yen, num = T.num, hd = T.hd, li = T.li, fld = T.fld, kv = T.kv, paint = T.paint, wires = T.wires, mark = T.mark;
  var jp = function (j, r, e) { return '<span class="terp-jp">' + j + '</span><span class="terp-ro">' + r + '</span>' + (e ? ' · ' + e : ''); };
  var S = [];

  /* ======================= 13. An ERP rollout in a Japanese company ======================= */
  var M_N = T.notes('japan-rollout', [
    ['h1', '# Minato Seiki · precision parts, Nagoya'],
    ['d1', 'Old ERP since 2008, heavily customised'],
    ['d2', 'アドオン add-ons and 帳票 custom forms everywhere'],
    ['s0', ''],
    ['h2', '# The deadline'],
    ['y1', 'SAP has announced: mainstream maintenance for'],
    ['y2', 'SAP ECC 6.0 ends at the end of 2027;'],
    ['y3', 'optional paid extended maintenance to end of 2030'],
    ['y4', 'In Japan often called the "2027 problem" (2027年問題)'],
    ['s1', ''],
    ['h3', '# The choice'],
    ['c1', 'Convert as is, or re-implement with Fit to Standard'],
    ['s2', ''],
    ['h4', '# Making it work in Japan'],
    ['j1', '- 現場 genba: frontline users in every workshop'],
    ['j2', '- Fewer 帳票: standard forms where customers accept them'],
    ['j3', '- 稟議 ringi: decide gaps fast, with a clear sponsor'],
    ['j4', '- Key users train their own teams'],
    ['s3', ''],
    ['h5', '# Takeaway'],
    ['t1', 'A deadline is a reason to simplify, not to copy']
  ]);
  /* add-on inventory: [label, count, tone] */
  var M_ADD = [['Unused · retire', 460, 'gray'], ['Now standard · retire', 420, 'green'], ['Rebuild as extension', 230, 'amber'], ['Keep as modification', 40, 'red']];
  var M_TOTAL = T.sum(M_ADD.map(function (r) { return r[1]; })), M_KEEP = M_ADD[2][1] + M_ADD[3][1];
  var M_FORMS = 320, M_FORMS_NEW = 85, M_KEYU = 40, M_STAFF = 1800;
  T.check(M_TOTAL === 1150 && M_KEEP === 270 && Math.round(100 * M_KEEP / M_TOTAL) === 23 && M_FORMS - M_FORMS_NEW === 235, 'japan-rollout');
  /* timeline: x of a year (decimal) */
  var mx = function (y) { return Math.round(30 + (y - 2025) * 85); };
  var M_YRS = [2025, 2026, 2027, 2028, 2029, 2030, 2031];
  var M_Y = T.ids('terp-m-y', 7), M_B = T.ids('terp-m-b', 4), M_BL = T.ids('terp-m-bl', 4);
  var M_TL = M_Y.concat(['terp-m-ax', 'terp-m-s0', 'terp-m-s1', 'terp-m-s2', 'terp-m-k0', 'terp-m-k1']), M_W = ['terp-m-w0', 'terp-m-w1'];
  var M_ALL = M_TL.concat(M_B, M_BL, ['terp-m-main', 'terp-m-side', 'terp-m-bh', 'terp-m-moral']);
  var M_PX = 0.55;
  var mShow = function (a, on, w) { paint(a, M_ALL, T.split(on)); wires(a, M_W, w || ''); };
  S.push({
    level: 'pro', id: 'japan-rollout', title: 'An ERP Rollout in a Japanese Company', pillar: 'Japan', file: 'rollout-jp.md',
    tag: 'A Nagoya manufacturer faces the <b>2027 maintenance deadline</b> and uses Fit to Standard to cut 1,150 add-ons down to what really matters.',
    code: M_N.code,
    html: svg(wire('terp-m-w0', T.line(mx(2028), 64, mx(2028), 276), { cls: 'dashed', marker: 'none' }) + wire('terp-m-w1', T.line(mx(2031), 64, mx(2031), 300), { cls: 'dashed', marker: 'none' })) +
      I('terp-m-ax', mx(2025), 110, '', { w: mx(2031) - mx(2025), h: 4, cls: 'terp-axis hidden' }) +
      M_YRS.map(function (y, k) { return I('terp-m-y' + k, mx(y) - 30, 118, String(y), { w: 60, cls: 'terp-yr hidden' }); }).join('') +
      I('terp-m-k0', mx(2028), 24, '<b>end of 2027</b>mainstream maintenance ends', { w: 250, cls: 'terp-mark red hidden' }) +
      I('terp-m-k1', mx(2031) - 250, 300, '<b>end of 2030</b>optional paid extended maintenance ends', { w: 250, cls: 'terp-mark terp-r amber hidden' }) +
      I('terp-m-s0', mx(2025), 152, 'mainstream', { w: mx(2028) - mx(2025), h: 30, cls: 'terp-span blue hidden' }) +
      I('terp-m-s1', mx(2028), 192, 'extended (paid)', { w: mx(2031) - mx(2028), h: 30, cls: 'terp-span amber hidden' }) +
      I('terp-m-s2', mx(2025.5), 236, 'Minato project', { w: mx(2027.25) - mx(2025.5), h: 30, cls: 'terp-span green hidden' }) +
      I('terp-m-main', 20, 24, '', { w: 550, cls: 'card terp-card blue hidden' }) +
      I('terp-m-bh', 20, 24, f('{0} add-ons, by what happens to them', num(M_TOTAL)), { w: 550, cls: 'terp-cap hidden' }) +
      M_ADD.map(function (r, k) {
        return I('terp-m-bl' + k, 20, 58 + k * 50, r[0], { w: 170, h: 36, cls: 'terp-blab hidden' }) +
          I('terp-m-b' + k, 200, 58 + k * 50, '<span>' + r[1] + '</span>', { w: Math.max(Math.round(r[1] * M_PX), 34), h: 36, cls: 'terp-bar ' + r[2] + ' hidden' });
      }).join('') +
      I('terp-m-side', 590, 24, '', { w: 190, cls: 'card gray terp-side hidden' }) +
      T.moral('terp-m-moral', 0, 404, 800, 'A deadline is a reason to simplify, not to copy'),
    steps: [
      { line: M_N.at('h1', 'd1', 'd2'), say: f('<b>Minato Seiki</b> makes precision parts in Nagoya ({0} staff). Its ERP has run since 2008 with <b>{1} add-ons</b> and {2} custom forms.', num(M_STAFF), num(M_TOTAL), M_FORMS), run: function (a) {
        a.text('terp-m-main', hd('Minato Seiki (fictional)') + kv([['Old ERP', 'SAP ECC 6.0, since 2008'], ['Add-ons', num(M_TOTAL)], ['Custom forms', M_FORMS]]) +
          li(jp('アドオン', 'adon', 'custom programs added to the ERP')) + li(jp('帳票', 'chouhyou', 'printed forms: invoices, delivery notes, reports')));
        a.text('terp-m-side', hd('Why so many?') + li('Each department asked for "our way" for 15 years.') + li('Upgrades became slow and risky.', 'terp-no'));
        mShow(a, 'terp-m-main terp-m-side');
      }, wait: 4400 },
      { line: M_N.at('h2', 'y1', 'y2', 'y3'), say: 'SAP has announced that <b>mainstream maintenance</b> for SAP ECC 6.0 ends at the <b>end of 2027</b>, with optional paid extended maintenance to the end of 2030.', run: function (a) {
        a.text('terp-m-side', hd('What it means') + li('After the end date: no regular fixes or legal updates for that release.') + li('Check the vendor’s current terms: dates and options can change.'));
        mShow(a, M_TL.concat('terp-m-side'), M_W);
      }, wait: 4600 },
      { line: M_N.at('y4'), say: 'In Japan many companies run this system, so the press calls it the <b>2027 problem</b>. Minato plans go-live for April 2027, the start of its fiscal year, leaving a buffer.', run: function (a) {
        a.text('terp-m-side', hd(jp('2027年問題', 'nisen-nijuunana-nen mondai')) + li('Many projects at once: consultants and testers are scarce.', 'terp-no') +
          li('Go-live at the start of a fiscal year keeps a clean split of the books.'));
        mShow(a, M_TL.concat('terp-m-side'), M_W);
      }, wait: 4400 },
      { line: M_N.at('h3', 'c1'), say: 'Two main paths: <b>convert</b> the old system as is (keeping the add-ons), or <b>re-implement</b> with Fit to Standard. Minato’s board picks a re-implementation.', run: function (a) {
        a.text('terp-m-main', hd('Options the board compared') +
          li('<b>Convert as is</b> (often called brownfield): faster, keeps the data and the add-ons, and their problems.') +
          li('<b>Re-implement</b> (greenfield): new design on the standard; more change for users.') +
          li('<b>Stay and pay</b> for extended or third-party support: buys time, not a solution.') +
          li('Minato: re-implement, and move open items and balances only.', 'terp-yes'));
        a.text('terp-m-side', hd('Not one right answer') + li('Many firms mix: convert the data, re-think the processes.'));
        mShow(a, 'terp-m-main terp-m-side');
      }, wait: 4600 },
      { line: M_N.at('c1'), say: f('The add-on review: {0} unused, {1} now covered by the standard. Only <b>{2}</b> survive ({3}%), and just {4} as core modifications.', M_ADD[0][1], M_ADD[1][1], M_KEEP, Math.round(100 * M_KEEP / M_TOTAL), M_ADD[3][1]), run: function (a) {
        a.text('terp-m-side', hd('How they sorted') + li('Usage logs: not run for 12 months → retire.') + li('Standard demo → retire if it fits.') + li('The rest: extension first, modification only with a sponsor.'));
        mShow(a, M_B.concat(M_BL, ['terp-m-bh', 'terp-m-side']));
      }, wait: 4600 },
      { line: M_N.at('h4', 'j1', 'j2'), say: f('<b>Fit to Standard</b> workshops include 現場 (frontline) staff. Forms are the hard part: {0} custom forms shrink to {1}.', M_FORMS, M_FORMS_NEW), run: function (a) {
        a.text('terp-m-main', hd('Workshops') + li(jp('現場', 'genba', 'the frontline: shop floor, warehouse, sales office')) +
          li('Show the standard process running, with Minato’s own data.') +
          li(f('{0} forms → {1}: customers accepted standard layouts; some moved to e-documents.', M_FORMS, M_FORMS_NEW), 'terp-yes'));
        a.text('terp-m-side', hd('Typical pushback') + li('"The customer insists on our layout." Ask the customer: often they do not.'));
        mShow(a, 'terp-m-main terp-m-side');
      }, wait: 4600 },
      { line: M_N.at('j3'), say: 'Decisions are where projects stall. Minato keeps <b>稟議</b>-style approval for big gaps but gives a steering committee a one-week rule and a sponsor who backs the standard.', run: function (a) {
        a.text('terp-m-main', hd('Governance') + li(jp('稟議', 'ringi', 'circulating a proposal for approval')) +
          li('Every gap goes to a design authority, then the steering committee within one week.') +
          li('The executive sponsor says it openly: "standard first, exceptions must earn their place".', 'terp-yes'));
        a.text('terp-m-side', hd('Why it matters') + li('Slow decisions turn into custom code: people build "temporary" add-ons while waiting.', 'terp-no'));
        mShow(a, 'terp-m-main terp-m-side');
      }, wait: 4600 },
      { line: M_N.at('j4'), say: f('<b>Change management</b>: {0} key users (one or two per team) learn first, test the system and then train their colleagues.', M_KEYU), run: function (a) {
        a.text('terp-m-main', hd('People, not just system') + li(jp('キーユーザー', 'kii yuuzaa', 'key user')) +
          li(f('{0} key users, about 2 days a week on the project.', M_KEYU)) + li('A simple story for everyone: why change, what changes for me, where to get help.') +
          li('Managers release their best people; the project fails without them.', 'terp-no'));
        a.text('terp-m-side', hd('Training') + li('Hands-on, with real Minato data, in Japanese, by colleagues.', 'terp-yes'));
        mShow(a, 'terp-m-main terp-m-side');
      }, wait: 4600 },
      { line: M_N.at('h5', 't1'), say: f('The deadline became a reason to <b>simplify</b>: {0} add-ons → {1}, {2} forms → {3}, and a core that can be upgraded again.', num(M_TOTAL), M_KEEP, M_FORMS, M_FORMS_NEW), run: function (a) {
        a.text('terp-m-side', hd('Result') + li(f('Add-ons {0} → {1}', num(M_TOTAL), M_KEEP), 'terp-yes') + li(f('Forms {0} → {1}', M_FORMS, M_FORMS_NEW), 'terp-yes') + li('Go-live April 2027, with buffer.'));
        mShow(a, M_B.concat(M_BL, ['terp-m-bh', 'terp-m-side', 'terp-m-moral']));
      }, wait: 4400 }
    ]
  });

  /* ======================= 14. A master-data incident ======================= */
  var N_N = T.notes('master-data-incident', [
    ['h1', '# Incident: invoices 12 times too high'],
    ['d1', 'A dealer calls: one box of brake pads billed ¥72,000'],
    ['s0', ''],
    ['h2', '# Respond'],
    ['r1', '1. Reconstruct: what changed, when, by whom'],
    ['r2', '2. Contain: stop more damage first'],
    ['r3', '3. Size the impact with a query, not a guess'],
    ['r4', '4. Fix the data, then fix the transactions'],
    ['s1', ''],
    ['h3', '# Learn'],
    ['l1', '5. Root cause: why could this happen?'],
    ['l2', '6. Prevent: owner, approval, validation, monitoring'],
    ['s2', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Treat master data as a product with an owner']
  ]);
  var N_PACK = 12, N_BOXP = 6000, N_PCP = N_BOXP / N_PACK, N_INV = 46, N_PCS = 1380, N_BOXES = N_PCS / N_PACK;
  var N_RIGHT = N_BOXES * N_BOXP, N_BILLED = N_PCS * N_BOXP, N_OVER = N_BILLED - N_RIGHT, N_PAID = 9, N_USERS = 30;
  T.check(N_PCP === 500 && N_BOXES === 115 && N_RIGHT === 690000 && N_BILLED === 8280000 && N_OVER === 7590000 && N_BILLED / N_RIGHT === N_PACK, 'master-data-incident');
  /* timeline rows: [time, text] */
  var N_TL = [['Mon 10:00', 'BP-20 sales unit changed: box → piece; price left at ¥6,000'], ['Mon–Wed', f('{0} invoices sent', N_INV)],
    ['Wed 15:00', 'Dealer complains: ¥72,000 for one box'], ['Wed 15:30', 'Incident opened, severity 2'], ['Wed 16:00', 'Billing blocked for BP-20'],
    ['Wed 18:00', 'Impact known'], ['Thu', 'Master fixed; credit notes and new invoices'], ['Fri', 'Root cause review']];
  var nTimeline = function (a, upto, now) {
    a.text('terp-n-tl', hd('Timeline') + '<div class="terp-rb">' + N_TL.slice(0, upto).map(function (r, k) {
      var c = k === now ? 'terp-now' : 'terp-past';
      return '<i class="' + c + '">' + r[0] + '</i><span class="' + c + '">' + r[1] + '</span>';
    }).join('') + '</div>');
  };
  var N_ALL = ['terp-n-tl', 'terp-n-main', 'terp-n-moral'];
  var nShow = function (a, extra) { paint(a, N_ALL, ['terp-n-tl', 'terp-n-main'].concat(T.split(extra || ''))); };
  S.push({
    level: 'pro', id: 'master-data-incident', title: 'A Master-Data Incident', pillar: 'Incident', file: 'incident.md',
    tag: 'One unchecked change to a material’s unit made <b>46 invoices twelve times too high</b>. Contain, size, fix, then make it impossible to repeat.',
    code: N_N.code,
    html: I('terp-n-tl', 20, 24, '', { w: 340, cls: 'card terp-card gray hidden' }) +
      I('terp-n-main', 380, 24, '', { w: 400, cls: 'card terp-card blue hidden' }) +
      T.moral('terp-n-moral', 0, 404, 800, 'Treat master data as a product with an owner'),
    steps: [
      { line: N_N.at('h1', 'd1'), say: f('Wednesday 15:00. A bike shop calls Hoshi Cycle: one box of brake pads BP-20, normally {0}, was invoiced at <b>{1}</b>.', yen(N_BOXP), yen(N_BOXP * N_PACK)), run: function (a) {
        nTimeline(a, 3, 2);
        a.text('terp-n-main', hd('Invoice INV-8841') + kv([['Item', 'Brake pads BP-20'], ['Qty', '12 PC'], ['Price', yen(N_BOXP) + ' / PC'], ['Total', '<b class="terp-bad">' + yen(N_BOXP * N_PACK) + '</b>']]) +
          li('They ordered one box of 12. Something is wrong with the unit or the price.', 'terp-no'));
        a.add('terp-n-main', 'terp-bad');
        nShow(a);
      }, wait: 4200 },
      { line: N_N.at('h2', 'r1'), say: 'First, <b>reconstruct</b>. The master’s change log shows that on Monday at 10:00 someone switched the sales unit from box to piece and did not change the price.', run: function (a) {
        nTimeline(a, 3, 0);
        a.rm('terp-n-main', 'terp-bad');
        a.text('terp-n-main', hd('Change log · material BP-20') + kv([['Field', 'Sales unit'], ['Old', 'BOX (12 PC)'], ['New', 'PC'], ['Price', yen(N_BOXP) + ', unchanged'], ['By', 'sales assistant, Mon 10:00']]) +
          li('Meant well: dealers wanted to order single pieces.') + li('Nobody reviewed the change.', 'terp-no'));
        nShow(a);
      }, wait: 4400 },
      { line: N_N.at('r2'), say: '<b>Contain</b> before anything else: block billing for BP-20, hold invoice output, and tell sales. Every hour of delay sends more wrong invoices.', run: function (a) {
        nTimeline(a, 5, 4);
        a.rm('terp-n-main', 'terp-bad');
        a.text('terp-n-main', hd('Containment · 16:00') + li('Billing block on BP-20: no new invoices.', 'terp-yes') + li('Invoice e-mails on hold for the day.', 'terp-yes') +
          li('Sales and customer service get a short script for callers.') + li('Incident owner named; updates every 2 hours.'));
        nShow(a);
      }, wait: 4200 },
      { line: N_N.at('r3'), say: f('<b>Size the impact</b> with a query: {0} invoices since Monday 10:00, {1} pieces. Billed {2}; correct {3}. Overbilled: <b>{4}</b>.', N_INV, num(N_PCS), yen(N_BILLED), yen(N_RIGHT), yen(N_OVER)), run: function (a) {
        nTimeline(a, 6, 5);
        a.rm('terp-n-main', 'terp-bad');
        a.text('terp-n-main', hd('Impact query · 18:00') + fld('Invoices', N_INV) + fld('Pieces', f('{0} = {1} boxes', num(N_PCS), N_BOXES)) +
          fld('Billed', yen(N_BILLED), 'terp-bad') + fld('Should be', yen(N_RIGHT), 'terp-good') + fld('Overbilled', yen(N_OVER), 'terp-bad') +
          li(f('{0} dealers already paid: refunds needed.', N_PAID), 'terp-no'));
        nShow(a);
      }, wait: 4600 },
      { line: N_N.at('r4'), say: f('<b>Fix the data</b>: with the data owner’s approval, the price becomes {0} per piece ({1} ÷ {2}). One test order proves it before billing is unblocked.', yen(N_PCP), yen(N_BOXP), N_PACK), run: function (a) {
        nTimeline(a, 7, 6);
        a.rm('terp-n-main', 'terp-bad');
        a.text('terp-n-main', hd('Material BP-20 · corrected') + kv([['Sales unit', 'PC'], ['Price', yen(N_PCP) + ' / PC'], ['1 box', f('12 × {0} = {1}', yen(N_PCP), yen(N_BOXP))]]) +
          li('Test order in production with a friendly dealer: correct.', 'terp-yes') + li('Billing block removed.'));
        nShow(a);
      }, wait: 4400 },
      { line: N_N.at('r4'), say: f('Then <b>fix the transactions</b>: never edit posted invoices. Post {0} credit notes, {0} correct invoices, and {1} refunds, each with an apology.', N_INV, N_PAID), run: function (a) {
        nTimeline(a, 7, 6);
        a.rm('terp-n-main', 'terp-bad');
        a.text('terp-n-main', hd('Correcting documents') + fld('Credit notes', f('{0} · {1}', N_INV, yen(N_BILLED))) + fld('New invoices', f('{0} · {1}', N_INV, yen(N_RIGHT)), 'terp-good') +
          fld('Refunds', f('{0} dealers', N_PAID)) + li('The audit trail shows the error and its correction.', 'terp-yes'));
        nShow(a);
      }, wait: 4400 },
      { line: N_N.at('h3', 'l1'), say: f('<b>Root cause</b>, asked without blame: {0} users could change sales units; no second check; no rule linking price to unit; no alert when invoice values jumped.', N_USERS), run: function (a) {
        nTimeline(a, 8, 7);
        a.rm('terp-n-main', 'terp-bad');
        a.text('terp-n-main', hd('Why could it happen?') + li(f('{0} users had change rights on material sales data.', N_USERS), 'terp-no') + li('No approval (four-eyes) workflow.', 'terp-no') +
          li('No validation: unit changed, price untouched.', 'terp-no') + li('No monitoring of unusual invoice values.', 'terp-no'));
        nShow(a);
      }, wait: 4600 },
      { line: N_N.at('l2'), say: 'Prevention: a named <b>data owner</b>, a request-and-approve workflow, a validation rule, and a daily report of invoice lines far above their usual value.', run: function (a) {
        nTimeline(a, 8, -1);
        a.rm('terp-n-main', 'terp-bad');
        a.text('terp-n-main', hd('Controls added') + li('Owner: product data team; sales requests changes.', 'terp-yes') + li('Workflow: request → owner approves → change.', 'terp-yes') +
          li('Rule: unit change with no price change is held for review.', 'terp-yes') + li('Monitor: invoice line value > 3× its 30-day average.', 'terp-yes'));
        nShow(a);
      }, wait: 4600 },
      { line: N_N.at('h4', 't1'), say: '<b>Master data is a product</b>: it needs an owner, quality rules and monitoring, because one wrong field is copied into every document that uses it.', run: function (a) {
        nTimeline(a, 8, -1);
        a.rm('terp-n-main', 'terp-bad');
        a.text('terp-n-main', hd('Postmortem summary') + fld('Detected after', '2 days') + fld('Overbilled', yen(N_OVER)) + fld('Customers refunded', N_PAID) +
          li('Fixed in 2 days; controls stop a repeat.', 'terp-yes'));
        nShow(a, 'terp-n-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 15. Testing and cut-over ======================= */
  var O_N = T.notes('testing-cutover', [
    ['h1', '# Testing an ERP'],
    ['p1', 'Unit → Integration (SIT) → UAT → Performance → Mock cut-overs'],
    ['p2', 'SIT: end-to-end flows with interfaces and migrated data'],
    ['p3', 'UAT: the business runs its real scenarios and signs off'],
    ['s0', ''],
    ['h2', '# Go / no-go criteria'],
    ['g1', '0 critical defects open; few high ones, each with a workaround'],
    ['g2', 'Data reconciled and signed; people trained'],
    ['s1', ''],
    ['h3', '# Cut-over weekend'],
    ['c1', 'Freeze the old system → final extract → load → reconcile'],
    ['c2', 'Sign-off → go/no-go → open for business'],
    ['c3', 'Rollback is possible until the go decision'],
    ['s2', ''],
    ['h4', '# Hypercare'],
    ['h5', 'Extra support for the first weeks after go-live'],
    ['s3', ''],
    ['h6', '# Takeaway'],
    ['t1', 'Rehearse until go-live is boring']
  ]);
  var O_TC = 420, O_PASS = [72, 91, 98], O_CRIT = 0, O_HIGH = 3, O_MAXHIGH = 5, O_MED = 17;
  var O_MOCK = [62, 48, 40], O_WIN = 56, O_HC = [180, 95, 40, 18];
  T.check(O_PASS[2] >= 95 && O_CRIT === 0 && O_HIGH <= O_MAXHIGH && O_MOCK[0] > O_WIN && O_MOCK[2] <= O_WIN && O_WIN - O_MOCK[2] === 16 && T.sum(O_HC) === 333, 'testing-cutover');
  var O_PH = [['Unit', 'one function', 'gray'], ['SIT', 'end to end', 'blue'], ['UAT', 'business', 'purple'], ['Performance', 'volume', 'amber'], ['Mock cut-over', 'rehearsal', 'green']];
  var O_X = [20, 174, 328, 482, 636];
  /* runbook: [time, task] ; hours from Fri 18:00 */
  var O_RB = [['Fri 18:00', 'Freeze old system: no more postings'], ['Fri 20:00', 'Final extract'], ['Sat 02:00', 'Load masters'], ['Sat 08:00', 'Load open items, balances, stock'],
    ['Sat 14:00', 'Reconcile counts and values'], ['Sat 20:00', 'Business sign-off'], ['Sun 10:00', 'Go / no-go (last rollback point)'], ['Sun 12:00', 'Interfaces on, smoke tests'], ['Mon 08:00', 'Open for business']];
  var oRunbook = function (a, now, red) {
    a.text('terp-o-main', hd('Cut-over runbook') + '<div class="terp-rb">' + O_RB.map(function (r, k) {
      var c = k === red ? 'terp-red' : k === now ? 'terp-now' : k < now ? 'terp-past' : '';
      return '<i class="' + c + '">' + r[0] + '</i><span class="' + c + '">' + r[1] + '</span>';
    }).join('') + '</div>');
  };
  var O_P = T.ids('terp-o-p', 5), O_PW = T.ids('terp-o-a', 4);
  var O_ALL = O_P.concat(['terp-o-main', 'terp-o-side', 'terp-o-moral']);
  var oPh = function (a, done, now) {
    mark(a, O_P, done.map(function (k) { return 'terp-o-p' + k; }), 'terp-done');
    mark(a, O_P, now < 0 ? [] : ['terp-o-p' + now], 'terp-on');
  };
  var oShow = function (a, extra) { paint(a, O_ALL, O_P.concat(['terp-o-main', 'terp-o-side'], T.split(extra || ''))); wires(a, O_PW, O_PW); };
  S.push({
    level: 'pro', id: 'testing-cutover', title: 'Testing and Cut-Over', pillar: 'Go-live', file: 'cutover.md',
    tag: 'Test in layers, agree <b>go / no-go criteria</b>, rehearse the cut-over weekend until it fits the window, then support users through hypercare.',
    code: O_N.code,
    html: svg(T.range(4).map(function (k) { return wire('terp-o-a' + k, T.line(O_X[k] + 142, 51, O_X[k + 1] - 2, 51), {}); }).join('')) +
      O_PH.map(function (p, k) { return I('terp-o-p' + k, O_X[k], 24, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 140, h: 56, cls: 'terp-node terp-chain ' + p[2] + ' hidden' }); }).join('') +
      I('terp-o-main', 20, 100, '', { w: 430, cls: 'card terp-card blue hidden' }) +
      I('terp-o-side', 470, 100, '', { w: 310, cls: 'card gray terp-side hidden' }) +
      T.moral('terp-o-moral', 0, 404, 800, 'Rehearse until go-live is boring'),
    steps: [
      { line: O_N.at('h1', 'p1'), say: 'ERP testing comes in layers: each function alone, then <b>end-to-end flows</b>, then the business itself, then volume, then full rehearsals of go-live.', run: function (a) {
        oPh(a, [], -1);
        a.text('terp-o-main', hd('Hoshi Cycle · go-live plan') + li('Unit: does one function work? (a pricing rule, a form)') + li('SIT: do whole processes work across modules and interfaces?') +
          li('UAT: does the business accept it?'));
        a.text('terp-o-side', hd('Why layers?') + li('Cheap bugs are caught early; expensive surprises late are fewer.'));
        oShow(a);
      }, wait: 4200 },
      { line: O_N.at('p2'), say: f('<b>SIT</b> (system integration test) runs {0} end-to-end cases, such as order to cash with EDI and migrated data. Pass rate per cycle: {1}% → {2}% → {3}%.', O_TC, O_PASS[0], O_PASS[1], O_PASS[2]), run: function (a) {
        oPh(a, [0], 1);
        a.text('terp-o-main', hd(f('SIT · {0} test cases', O_TC)) + fld('Cycle 1', O_PASS[0] + '%', 'terp-bad') + fld('Cycle 2', O_PASS[1] + '%') + fld('Cycle 3', O_PASS[2] + '%', 'terp-good') +
          li('Every failure becomes a defect with an owner and a retest.'));
        a.text('terp-o-side', hd('Real flows') + li('Quote → cash, need → pay, receipt → journal → report.') + li('With real interfaces and migrated data, not toy data.'));
        oShow(a);
      }, wait: 4400 },
      { line: O_N.at('p3'), say: '<b>UAT</b> (user acceptance test): key users run their own daily work in the new system. Their sign-off says "we can run the business on this".', run: function (a) {
        oPh(a, [0, 1], 2);
        a.text('terp-o-main', hd('UAT') + li('Scenarios written by the business, not by IT.') + li('Includes month-end close and odd cases: returns, credit blocks, partial deliveries.') +
          li('Signed by each process owner.', 'terp-yes'));
        a.text('terp-o-side', hd('Performance') + li('Next: can it post 3,000 order lines an hour and run MRP overnight in time?'));
        oShow(a);
      }, wait: 4400 },
      { line: O_N.at('h2', 'g1', 'g2'), say: f('<b>Go / no-go criteria</b> are agreed in advance: no critical defects, at most {0} high ones with workarounds. Today: {1} critical, {2} high, {3} medium.', O_MAXHIGH, O_CRIT, O_HIGH, O_MED), run: function (a) {
        oPh(a, [0, 1, 2, 3], -1);
        a.text('terp-o-main', hd('Open defects') + fld('Critical', O_CRIT, 'terp-good') + fld('High (with workaround)', f('{0} ≤ {1}', O_HIGH, O_MAXHIGH), 'terp-good') + fld('Medium', O_MED) +
          li('Data reconciled and signed; 96% of users trained.', 'terp-yes'));
        a.text('terp-o-side', hd('Why in advance?') + li('On the night, pressure is high. Written criteria stop "let’s just go" or endless delay.'));
        oShow(a);
      }, wait: 4600 },
      { line: O_N.at('h3', 'c1'), say: 'The <b>cut-over</b> moves the company from old to new over a weekend. It starts by freezing the old system so nothing changes during the final extract.', run: function (a) {
        oPh(a, [0, 1, 2, 3], 4);
        oRunbook(a, 1, -1);
        a.text('terp-o-side', hd('A runbook') + li('Every task: owner, start, duration, check.') + li('Business stops posting Friday evening; orders are taken on paper or held.'));
        oShow(a);
      }, wait: 4400 },
      { line: O_N.at('c1', 'c2'), say: 'Load, reconcile, and the business <b>signs off</b> the numbers. Sunday 10:00 is the go / no-go meeting: the last point where rolling back is simple.', run: function (a) {
        oPh(a, [0, 1, 2, 3], 4);
        oRunbook(a, 6, -1);
        a.text('terp-o-side', hd('Rollback') + li('Until the go decision, the old system can simply be reopened.') + li('After users post in the new system, going back is very hard.', 'terp-no'));
        oShow(a);
      }, wait: 4400 },
      { line: O_N.at('c3'), say: f('Mock cut-overs check the timing: {0} h, then {1} h, then {2} h, inside the <b>{3}-hour window</b> from Friday 18:00 to Monday 02:00 with {4} h to spare.', O_MOCK[0], O_MOCK[1], O_MOCK[2], O_WIN, O_WIN - O_MOCK[2]), run: function (a) {
        oPh(a, [0, 1, 2, 3, 4], -1);
        a.text('terp-o-main', hd('Mock cut-overs') + fld('Mock 1', O_MOCK[0] + ' h', 'terp-bad') + fld('Mock 2', O_MOCK[1] + ' h') + fld('Mock 3', O_MOCK[2] + ' h', 'terp-good') +
          fld('Window', O_WIN + ' h') + li('Each mock fixes the slowest steps: bigger load batches, parallel loads, fewer manual checks.'));
        a.text('terp-o-side', hd('Dress rehearsal') + li('The last mock follows the real runbook, with the real people, at the real hours.'));
        oShow(a);
      }, wait: 4600 },
      { line: O_N.at('c2'), say: 'Go! Interfaces are switched on, smoke tests pass, and on Monday at 08:00 Hoshi Cycle <b>opens for business</b> on the new ERP.', run: function (a) {
        oPh(a, [0, 1, 2, 3, 4], -1);
        oRunbook(a, 8, -1);
        a.text('terp-o-side', hd('Day one') + li('First orders, first deliveries, first invoices watched closely.', 'terp-yes') + li('Old system: read-only.'));
        oShow(a);
      }, wait: 4200 },
      { line: O_N.at('h4', 'h5', 'h6', 't1'), say: f('<b>Hypercare</b>: a war room for four weeks. Tickets fall {0} → {1} → {2} → {3}. Rehearse until go-live is boring.', O_HC[0], O_HC[1], O_HC[2], O_HC[3]), run: function (a) {
        oPh(a, [0, 1, 2, 3, 4], -1);
        a.text('terp-o-main', hd('Hypercare · tickets per week') + fld('Week 1', O_HC[0]) + fld('Week 2', O_HC[1]) + fld('Week 3', O_HC[2]) + fld('Week 4', O_HC[3], 'terp-good') +
          li('Then hand over to normal support.'));
        a.text('terp-o-side', hd('Most tickets') + li('"How do I…?" questions, access rights, small form fixes.') + li('Key users answer many of them on the floor.', 'terp-yes'));
        oShow(a, 'terp-o-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-rollout': {
      facts: [['2027年問題', 'The "2027 problem": the end of SAP ECC 6.0 mainstream maintenance (end of 2027, as announced)'], ['アドオン (adon)', 'Custom add-on programs in an ERP'],
        ['帳票 (chouhyou)', 'Business forms and printed reports'], ['稟議 (ringi)', 'Approval by circulating a written proposal'], ['現場 (genba)', 'The frontline where the work happens']],
      pitfalls: ['Re-creating every old add-on "to be safe".', 'Workshops with managers only, no 現場 users.', 'Waiting until 2027 when consultants are fully booked.',
        'Assuming extended maintenance dates without checking the vendor’s current terms.'],
      uses: ['Many Japanese firms choose a new start-of-fiscal-year (April) go-live.', 'Usage logs are used to retire add-ons nobody has run for a year.'],
      interview: [{ q: 'A Japanese client wants to keep all 300 custom forms. How do you respond?', a: 'Check which forms customers or law really require, show standard and electronic options with the client’s data, and keep only forms with a clear owner and need.' },
        { q: 'Brownfield or greenfield?', a: 'Brownfield (convert) is faster and keeps history but keeps the add-ons; greenfield is a chance to simplify. Many mix: keep data, re-think processes.' }]
    },
    'master-data-incident': {
      facts: [['Containment', 'Stopping further damage before the full fix'], ['Change log', 'Who changed which field, from what, to what, when'],
        ['Four-eyes principle', 'A second person approves a change'], ['Data owner', 'The role accountable for a master data domain']],
      pitfalls: ['Fixing the master but forgetting the documents already posted.', 'Editing posted invoices instead of credit notes.', 'A blame-the-user postmortem that changes no controls.'],
      uses: ['Data quality dashboards: duplicates, missing fields, unusual values.', 'Master data workflows in ERP or in a separate MDM tool.'],
      interview: [{ q: 'Walk me through your first hour of a data incident.', a: 'Confirm the facts, open an incident with an owner, contain (block the item or process), tell affected teams, and start an impact query. Fix and root cause come after.' }]
    },
    'testing-cutover': {
      facts: [['SIT', 'System integration test: end-to-end flows across modules and interfaces'], ['UAT', 'User acceptance test, signed by the business'],
        ['Cut-over', 'The planned move from the old system to the new one'], ['Go / no-go', 'The decision meeting against agreed criteria'], ['Hypercare', 'Extra support right after go-live']],
      pitfalls: ['UAT scripts written by IT, so the business only "watches".', 'No timed rehearsal, so the cut-over does not fit the weekend.',
        'No clear rollback point.', 'Ending hypercare on a fixed date while tickets are still high.'],
      uses: ['A cut-over runbook in a shared sheet with owners and actual times.', 'A war room with key users, IT and the vendor in the first weeks.'],
      interview: [{ q: 'What goes into go/no-go criteria?', a: 'Open defects by severity (e.g. 0 critical), signed data reconciliation, UAT sign-off, trained users, a tested cut-over and rollback plan, and support ready.' }]
    }
  });
})();
