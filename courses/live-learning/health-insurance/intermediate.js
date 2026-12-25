/* Health Insurance & Claims track: Intermediate lessons (level 'mid'): the monthly claim cycle, the systems and
 * data behind it (sample architecture), and the KPIs an insurer and a provider watch.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by exact text
 * (finder throws if a line is missing). Every step paints its full end state, so a deep link or a jump lands
 * on the same picture as playback. Every number on stage comes from the fixed data in the file, with checks
 * that throw if it drifts. Classes reuse the shared hic1- look (core.css); ids and own classes start with hic2.
 * People, companies and figures are fictional examples. Japan rules in outline, as of 2026.
 * General education, not legal, medical or financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var f = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return g[+k + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var pct = function (a, b) { return Math.round(1000 * a / b) / 10; };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="hic1-li">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var card = function (id, x, y, w, t, html, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card ' + t + ' hic1-c hidden' }); };
  var node = function (id, x, y, w, h, t, html) { return I(id, x, y, html, { w: w, h: h, cls: 'hic1-node ' + t + ' hidden' }); };
  var tag = function (id, x, y, w, t, html) { return I(id, x, y, html, { w: w, cls: 'hic1-tag ' + t + ' hidden' }); };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hic1-moral hidden' }); };
  var sidebox = function (id) { return I(id, 540, 16, '', { w: 244, cls: 'card gray hic1-side hidden' }); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('health-insurance ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out;
    };
  };
  var list = function (on) { return (Array.isArray(on) ? on.join(' ') : on).split(/\s+/).filter(Boolean); };
  var paint = function (a, all, on) {
    var keep = {}, shown = list(on);
    shown.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (shown.length) a.show(shown);
  };
  var wires = function (a, all, on) {
    var keep = {};
    list(on).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    list(on).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };

  var S = [];

  /* ======================= 1. The monthly claim cycle (レセプト) ======================= */
  var ccCode = [
    '# One visit',
    '- Every item of care has a fee in points; 1 point = ¥10',
    '- The patient pays the co-payment at the counter',
    '',
    '# One claim per patient per month',
    '- A レセプト (claim) lists a month of care for one patient and one insurer',
    '- Aozora Clinic, May (fictional): 900 claims, 1,350,000 points',
    '',
    '# Send by the 10th',
    '- Claims go online by the 10th of the next month',
    '- Employee plans: 社会保険診療報酬支払基金 (支払基金)',
    '- NHI and 75+: 国民健康保険団体連合会 (国保連)',
    '',
    '# Review, then the insurer',
    '- The review body checks every claim: return (返戻) or reduce (査定)',
    '- The insurer checks again and may ask for a re-review (再審査)',
    '',
    '# Paid about two months later',
    '- Care in May, claim in June, money in July',
    '',
    '# Takeaway',
    '- Care today, claim next month, cash the month after'
  ];
  var ccAt = finder('claim-cycle', ccCode);
  /* one visit, example point values (not the official fee table) */
  var CC_VISIT = [['Consultation', 290], ['Blood test', 410], ['X-ray', 300]];
  var CC_PTS = sum(CC_VISIT.map(function (v) { return v[1]; }));
  var CC_YEN = CC_PTS * 10, CC_PAT = CC_YEN * 30 / 100, CC_INS = CC_YEN - CC_PAT;
  /* the clinic's month */
  var CC = { claims: 900, points: 1350000, retN: 18, retPct: 2, redPct: 0.3 };
  var CC_TOTAL = CC.points * 10, CC_DESK = CC_TOTAL * 30 / 100, CC_CLAIM = CC_TOTAL - CC_DESK;
  var CC_RET = CC_CLAIM * CC.retPct / 100, CC_RED = Math.round(CC_CLAIM * CC.redPct / 100);
  var CC_PAID = CC_CLAIM - CC_RET - CC_RED;
  if (CC_PTS !== 1000 || CC_PAT !== 3000 || CC_INS !== 7000 || CC_TOTAL !== 13500000 || CC_CLAIM !== 9450000 ||
    CC.retN !== CC.claims * CC.retPct / 100 || CC_RET !== 189000 || CC_RED !== 28350 || CC_PAID !== 9232650) throw new Error('claim-cycle: data');
  var CC_MON = [['May', 'Care'], ['10 Jun', 'Claim'], ['June', 'Review'], ['July', 'Paid']];
  var CC_M = ids('hic2c-m', 4), CC_W = ids('hic2c-w', 4);
  var CC_N = ['hic2c-clinic', 'hic2c-body', 'hic2c-ins'];
  var CC_ALL = CC_M.concat(CC_N, ['hic2c-pt', 'hic2c-visit', 'hic2c-rc', 'hic2c-month', 'hic2c-two', 'hic2c-ret', 'hic2c-red', 'hic2c-ins2', 'hic2c-paid', 'hic2c-side', 'hic2c-moral']);
  var ccRows = function (rows) {
    return '<table class="hic1-tbl">' + rows.map(function (r) {
      return '<tr' + (r[2] ? ' class="hic1-sum"' : '') + '><td>' + r[0] + '</td><td class="hic1-n">' + r[1] + '</td></tr>';
    }).join('') + '</table>';
  };
  S.push({
    level: 'mid', id: 'hik-claim-cycle', title: 'The Monthly Claim Cycle (レセプト)', pillar: 'Process', file: 'claims.md',
    tag: 'Care is priced in <b>points</b>, gathered into one <b>claim per patient per month</b>, reviewed, and paid about two months later.',
    code: ccCode.join('\n'),
    html:
      svg(wire('hic2c-w0', 'M 160 64 L 196 64', {}) + wire('hic2c-w1', 'M 346 64 L 382 64', {}) +
        wire('hic2c-w2', 'M 382 98 L 346 98', { cls: 'dashed' }) + wire('hic2c-w3', 'M 196 98 L 160 98', { cls: 'dashed' })) +
      node('hic2c-clinic', 20, 34, 140, 90, 'blue', '<b>Aozora Clinic</b><small>provider</small>') +
      node('hic2c-body', 196, 34, 150, 90, 'purple', '<b>Review body</b><small>支払基金 · 国保連</small>') +
      node('hic2c-ins', 382, 34, 130, 90, 'green', '<b>Insurer</b><small>society · NHI · 75+</small>') +
      I('hic2c-pt', 30, 150, '<div class="hic1-who">🧑</div>', { w: 60, cls: 'hidden' }) +
      card('hic2c-visit', 100, 140, 300, 'blue', hd('One visit (example points)') + ccRows(CC_VISIT.map(function (v) { return [v[0], num(v[1])]; }).concat([
        [f('{0} points × ¥10', num(CC_PTS)), yen(CC_YEN), 1],
        ['Patient 30% at the counter', yen(CC_PAT)],
        ['Claimed from the insurer', yen(CC_INS)]]))) +
      card('hic2c-rc', 20, 140, 180, 'gray', hd('レセプト · May') + '<small class="hic1-cap">' + 'Patient · insurer number · diagnoses · every item of the month · points' + '</small>') +
      card('hic2c-month', 214, 140, 300, 'blue', hd('Aozora Clinic, May') + ccRows([
        ['Claims', num(CC.claims)],
        ['Points', num(CC.points)],
        ['Total cost', yen(CC_TOTAL)],
        ['Paid at the counter', yen(CC_DESK)],
        ['To claim', yen(CC_CLAIM), 1]])) +
      tag('hic2c-two', 196, 132, 150, 'purple', 'Two review bodies, by insurer type') +
      tag('hic2c-ret', 20, 306, 240, 'amber', f('<b>Returned</b> · {0} claims ({1}%) · {2}', CC.retN, CC.retPct, yen(CC_RET))) +
      tag('hic2c-red', 274, 306, 240, 'red', f('<b>Reduced</b> · {0}% of the amount · {1}', CC.redPct, yen(CC_RED))) +
      tag('hic2c-ins2', 382, 132, 130, 'green', 'Second check · 再審査') +
      card('hic2c-paid', 20, 140, 300, 'green', hd('Paid in July') + ccRows([
        ['Claimed', yen(CC_CLAIM)],
        ['Returned (send again)', '− ' + yen(CC_RET)],
        ['Reduced', '− ' + yen(CC_RED)],
        ['Paid', yen(CC_PAID), 1]])) +
      CC_MON.map(function (m, k) {
        return I(CC_M[k], 20 + k * 124, 352, '<b>' + m[0] + '</b> · ' + m[1], { w: 116, cls: 'hic1-step hidden' });
      }).join('') +
      sidebox('hic2c-side') +
      moral('hic2c-moral', 'Care today, claim next month, cash the month after'),
    steps: [
      { line: ccAt('# One visit', '- Every item of care has a fee in points; 1 point = ¥10'), say: f('Every item of insured care has a fee in <b>points</b> from the national fee schedule. <b>1 point = ¥10</b>, so this visit of {0} points costs {1}.', num(CC_PTS), yen(CC_YEN)), run: function (a) {
        side(a, 'hic2c-side', 'The fee schedule', ['診療報酬点数表: one national price list for insured care.', 'The same item costs the same at any clinic.', 'It is revised every two years.']);
        paint(a, CC_ALL, 'hic2c-clinic hic2c-pt hic2c-visit hic2c-side'); wires(a, CC_W, ''); mark(a, CC_M, '', 'hic1-hl');
      }, wait: 4000 },
      { line: ccAt('- The patient pays the co-payment at the counter'), say: f('The patient pays <b>{0}</b> (30%) at the counter. The clinic will claim the other <b>{1}</b> later.', yen(CC_PAT), yen(CC_INS)), run: function (a) {
        side(a, 'hic2c-side', 'Two payers', ['The patient pays now.', 'The insurer pays later, through the claim.', 'The clinic carries the gap until then.']);
        paint(a, CC_ALL, 'hic2c-clinic hic2c-pt hic2c-visit hic2c-side'); wires(a, CC_W, ''); mark(a, CC_M, CC_M[0], 'hic1-hl');
        a.flash('hic2c-visit');
      }, wait: 3800 },
      { line: ccAt('# One claim per patient per month', '- A レセプト (claim) lists a month of care for one patient and one insurer'), say: 'At the end of the month, all of one patient’s care for one insurer becomes <b>one claim</b>: a レセプト.', run: function (a) {
        side(a, 'hic2c-side', 'The レセプト', ['One per patient, per month, per insurer.', 'Lists the diagnoses (傷病名) and every item with its points.', 'Medical, dental and pharmacy claims are separate.']);
        paint(a, CC_ALL, 'hic2c-clinic hic2c-rc hic2c-side ' + CC_M.join(' ')); wires(a, CC_W, ''); mark(a, CC_M, CC_M[0], 'hic1-hl');
      }, wait: 3800 },
      { line: ccAt('- Aozora Clinic, May (fictional): 900 claims, 1,350,000 points'), say: f('In May the fictional <b>Aozora Clinic</b> makes {0} claims worth {1} points. After the counter payments, it has <b>{2}</b> to claim.', num(CC.claims), num(CC.points), yen(CC_CLAIM)), run: function (a) {
        side(a, 'hic2c-side', 'A month of work', ['We keep every patient at 30% to keep the sums simple.', 'This money is earned, but not yet paid.']);
        paint(a, CC_ALL, 'hic2c-clinic hic2c-rc hic2c-month hic2c-side ' + CC_M.join(' ')); wires(a, CC_W, ''); mark(a, CC_M, CC_M[0], 'hic1-hl');
      }, wait: 4000 },
      { line: ccAt('# Send by the 10th', '- Claims go online by the 10th of the next month'), say: 'By the <b>10th of June</b>, the clinic sends May’s claims online to a <b>review and payment body</b>, not to each insurer.', run: function (a) {
        side(a, 'hic2c-side', 'Online claims', ['オンライン請求: claims go over a secure network.', 'One place to send, instead of thousands of insurers.']);
        paint(a, CC_ALL, CC_N.join(' ') + ' hic2c-month hic2c-side ' + CC_M.join(' ')); wires(a, CC_W, 'hic2c-w0'); mark(a, CC_M, CC_M[1], 'hic1-hl');
        a.send('hic2c-clinic', 'hic2c-body', f('{0} claims', num(CC.claims)));
      }, wait: 3800 },
      { line: ccAt('- Employee plans: 社会保険診療報酬支払基金 (支払基金)', '- NHI and 75+: 国民健康保険団体連合会 (国保連)'), say: 'There are two kinds of review body: <b>支払基金</b> for employee plans, and each prefecture’s <b>国保連</b> for NHI and the 75+ system.', run: function (a) {
        side(a, 'hic2c-side', 'Two review bodies', ['支払基金: Health Insurance Claims Review & Reimbursement Services.', '国保連: one federation of NHI insurers per prefecture.', 'The insurer number on the claim decides where it goes.']);
        paint(a, CC_ALL, CC_N.join(' ') + ' hic2c-two hic2c-month hic2c-side ' + CC_M.join(' ')); wires(a, CC_W, 'hic2c-w0'); mark(a, CC_M, CC_M[1], 'hic1-hl');
      }, wait: 4000 },
      { line: ccAt('# Review, then the insurer', '- The review body checks every claim: return (返戻) or reduce (査定)'), say: f('In June every claim is checked. {0} claims are <b>returned</b> to fix and send again; some items are <b>reduced</b>, cutting {1}.', CC.retN, yen(CC_RED)), run: function (a) {
        side(a, 'hic2c-side', 'Two outcomes besides “pass”', ['<b>返戻</b>: sent back unpaid; fix it and claim next month.', '<b>査定</b>: an item is cut or lowered; the rest is paid.', 'Lesson “Claim Review” goes deeper.']);
        paint(a, CC_ALL, CC_N.join(' ') + ' hic2c-month hic2c-ret hic2c-red hic2c-side ' + CC_M.join(' ')); wires(a, CC_W, 'hic2c-w0'); mark(a, CC_M, CC_M[2], 'hic1-hl');
        a.flash('hic2c-ret hic2c-red');
      }, wait: 4200 },
      { line: ccAt('- The insurer checks again and may ask for a re-review (再審査)'), say: 'The review body bills each <b>insurer</b>. Insurers check the claims again and can ask for a <b>re-review</b> if something looks wrong.', run: function (a) {
        side(a, 'hic2c-side', 'The insurer’s check', ['Is the patient really our member that month?', 'Does this claim clash with others for the same person?', 'A re-review can cut the payment later.']);
        paint(a, CC_ALL, CC_N.join(' ') + ' hic2c-ins2 hic2c-month hic2c-ret hic2c-red hic2c-side ' + CC_M.join(' ')); wires(a, CC_W, 'hic2c-w0 hic2c-w1'); mark(a, CC_M, CC_M[2], 'hic1-hl');
        a.send('hic2c-body', 'hic2c-ins', 'Bill');
      }, wait: 4000 },
      { line: ccAt('# Paid about two months later', '- Care in May, claim in June, money in July'), say: f('The insurer pays the review body, which pays the clinic in <b>July</b>: <b>{0}</b>, about two months after the care.', yen(CC_PAID)), run: function (a) {
        side(a, 'hic2c-side', 'Cash timing', ['Clinics fund about two months of work at all times.', 'Returned claims add another month or more.', 'That is why return rates matter (next lessons).']);
        paint(a, CC_ALL, CC_N.join(' ') + ' hic2c-paid hic2c-side ' + CC_M.join(' ')); wires(a, CC_W, CC_W.join(' ')); mark(a, CC_M, CC_M[3], 'hic1-hl');
        a.send('hic2c-body', 'hic2c-clinic', 'Paid', 'ok');
      }, wait: 4000 },
      { line: ccAt('# Takeaway', '- Care today, claim next month, cash the month after'), say: 'The whole system runs on this <b>monthly rhythm</b>: care, claim by the 10th, review, payment.', run: function (a) {
        side(a, 'hic2c-side', 'Remember', ['Points × ¥10 = the price.', 'One claim per patient per month per insurer.', 'Returns and reductions delay or cut the cash.']);
        paint(a, CC_ALL, CC_N.join(' ') + ' hic2c-paid hic2c-side hic2c-moral ' + CC_M.join(' ')); wires(a, CC_W, CC_W.join(' ')); mark(a, CC_M, '', 'hic1-hl');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Systems and data: a sample architecture ======================= */
  var syCode = [
    '# At the clinic',
    '- Electronic medical record (電子カルテ): what the doctor did',
    '- Claims computer (レセコン): turns care into points and claims',
    '- Card reader: checks eligibility online with the My Number card',
    '',
    '# Shared national services',
    '- Online eligibility service: every insurer uploads its members',
    '- Online claims network to the review bodies',
    '',
    '# At the insurer',
    '- Eligibility (適用): who is a member, from when to when',
    '- Benefits (給付): paid claims, high-cost refunds',
    '- Premiums (徴収) and a data warehouse for health programmes',
    '',
    '# The data that moves',
    '- Eligibility record: insurer number, member symbol and number, dates',
    '- Claim record: patient, month, diagnoses, items, points',
    '',
    '# Takeaway',
    '- Eligibility in, claims out: two data flows meet in every claim'
  ];
  var syAt = finder('systems', syCode);
  /* [id suffix, x, y, w, tone, title, sub] */
  var SY_N = [
    ['emr', 20, 40, 120, 'blue', '電子カルテ', 'medical record'],
    ['rece', 20, 150, 120, 'blue', 'レセコン', 'claims computer'],
    ['card', 20, 260, 120, 'blue', 'Card reader', 'My Number card'],
    ['elig', 186, 230, 140, 'purple', 'Eligibility service', 'national, online'],
    ['net', 186, 120, 140, 'purple', 'Review body', 'claims network'],
    ['iapp', 372, 230, 140, 'green', 'Eligibility (適用)', 'insurer'],
    ['iben', 372, 120, 140, 'green', 'Benefits (給付)', 'insurer'],
    ['idwh', 372, 30, 140, 'green', 'Data warehouse', 'premiums · check-ups']
  ];
  var SY_ID = SY_N.map(function (n) { return 'hic2s-' + n[0]; });
  /* wires: [path, dashed] */
  var SY_WP = [
    ['M 80 104 L 80 146', 0],   /* emr → rece */
    ['M 140 286 L 182 274', 0], /* card → elig */
    ['M 372 268 L 330 268', 0], /* iapp → elig (upload) */
    ['M 140 176 L 182 160', 0], /* rece → net */
    ['M 326 160 L 368 160', 0], /* net → iben */
    ['M 442 120 L 442 98', 0],  /* iben → dwh */
    ['M 442 230 L 442 194', 1]  /* iapp → iben (who is a member) */
  ];
  var SY_W = ids('hic2s-w', SY_WP.length);
  if (SY_N.length !== 8 || SY_WP.length !== 7) throw new Error('systems: data');
  var SY_ALL = SY_ID.concat(['hic2s-rec1', 'hic2s-rec2', 'hic2s-zone', 'hic2s-side', 'hic2s-moral']);
  S.push({
    level: 'mid', id: 'hik-systems', title: 'Systems and Data: From Counter to Insurer', pillar: 'Systems', file: 'systems.md',
    tag: 'Two data flows run the system: <b>eligibility</b> from insurers to clinics, and <b>claims</b> from clinics to insurers.',
    code: syCode.join('\n'),
    html:
      svg(SY_WP.map(function (w, k) { return wire(SY_W[k], w[0], { cls: w[1] ? 'dashed' : '' }); }).join('')) +
      SY_N.map(function (n, k) { return node(SY_ID[k], n[1], n[2], n[3], 68, n[4], '<b>' + n[5] + '</b><small>' + n[6] + '</small>'); }).join('') +
      tag('hic2s-zone', 186, 340, 326, 'purple', 'Shared services serve every clinic and insurer') +
      card('hic2s-rec1', 160, 20, 200, 'purple', hd('Eligibility record') +
        fld('Insurer no.', '06xxxxxx') + fld('Symbol · no.', 'A12 · 345') + fld('Valid', 'from · to')) +
      card('hic2s-rec2', 160, 20, 200, 'blue', hd('Claim record') +
        fld('Patient · month', '2026-05') + fld('Diagnoses', 'coded') + fld('Items', 'points')) +
      sidebox('hic2s-side') +
      moral('hic2s-moral', 'Eligibility in, claims out: two data flows meet in every claim'),
    steps: [
      { line: syAt('# At the clinic', '- Electronic medical record (電子カルテ): what the doctor did'), say: 'Start at the clinic. The <b>electronic medical record</b> holds what the doctor saw and did.', run: function (a) {
        side(a, 'hic2s-side', 'Clinical record', ['Notes, orders, prescriptions, results.', 'Made for care, not for billing.', 'Many small clinics still keep paper charts.']);
        paint(a, SY_ALL, 'hic2s-emr hic2s-side'); wires(a, SY_W, ''); mark(a, SY_ID, 'hic2s-emr', 'hic1-hl');
      }, wait: 3400 },
      { line: syAt('- Claims computer (レセコン): turns care into points and claims'), say: 'The <b>レセコン</b> (claims computer) turns each order into fee-schedule items and points, and builds the monthly claims.', run: function (a) {
        side(a, 'hic2s-side', 'Claims computer', ['Holds the fee tables, drug prices and check rules.', 'Prints the bill at the counter.', 'Must update at every fee revision.']);
        paint(a, SY_ALL, 'hic2s-emr hic2s-rece hic2s-side'); wires(a, SY_W, 'hic2s-w0'); mark(a, SY_ID, 'hic2s-rece', 'hic1-hl');
      }, wait: 3600 },
      { line: syAt('- Card reader: checks eligibility online with the My Number card'), say: 'At reception, a <b>card reader</b> reads the My Number card and asks a national service: is this person insured today, and by whom?', run: function (a) {
        side(a, 'hic2s-side', 'Online eligibility', ['オンライン資格確認: an answer in seconds.', 'Gives the current insurer number and the patient’s rate.', 'With consent, also past drugs and check-ups.']);
        paint(a, SY_ALL, 'hic2s-emr hic2s-rece hic2s-card hic2s-elig hic2s-side'); wires(a, SY_W, 'hic2s-w0 hic2s-w1'); mark(a, SY_ID, 'hic2s-card hic2s-elig', 'hic1-hl');
        a.send('hic2s-card', 'hic2s-elig', 'Insured?');
      }, wait: 4000 },
      { line: syAt('# Shared national services', '- Online eligibility service: every insurer uploads its members'), say: 'That service only knows what <b>insurers upload</b>. Each insurer sends joiners and leavers from its own eligibility system.', run: function (a) {
        side(a, 'hic2s-side', 'Fed by insurers', ['Join, leave, change of details: all must be uploaded.', 'A late upload means “no record” at the clinic.', 'This link fails in the real-world incident lesson.']);
        paint(a, SY_ALL, 'hic2s-emr hic2s-rece hic2s-card hic2s-elig hic2s-iapp hic2s-zone hic2s-side'); wires(a, SY_W, 'hic2s-w0 hic2s-w1 hic2s-w2'); mark(a, SY_ID, 'hic2s-iapp hic2s-elig', 'hic1-hl');
        a.send('hic2s-iapp', 'hic2s-elig', 'Members');
      }, wait: 4000 },
      { line: syAt('- Online claims network to the review bodies'), say: 'Each month the レセコン sends claims over the <b>online claims network</b> to the review body.', run: function (a) {
        side(a, 'hic2s-side', 'Claims network', ['A closed network, not the open internet.', 'Claims are checked by computer, then by people.']);
        paint(a, SY_ALL, 'hic2s-emr hic2s-rece hic2s-card hic2s-elig hic2s-iapp hic2s-net hic2s-zone hic2s-side'); wires(a, SY_W, 'hic2s-w0 hic2s-w1 hic2s-w2 hic2s-w3'); mark(a, SY_ID, 'hic2s-net', 'hic1-hl');
        a.send('hic2s-rece', 'hic2s-net', 'Claims');
      }, wait: 3600 },
      { line: syAt('# At the insurer', '- Eligibility (適用): who is a member, from when to when', '- Benefits (給付): paid claims, high-cost refunds'), say: 'Reviewed claims reach the insurer’s <b>benefits</b> system, which checks them against its <b>eligibility</b> data before paying.', run: function (a) {
        side(a, 'hic2s-side', 'Insurer core systems', ['適用: members, dependants, dates.', '給付: claims, payments, high-cost benefits.', 'The dashed line: “was this person ours that month?”']);
        paint(a, SY_ALL, SY_ID.slice(0, 7).join(' ') + ' hic2s-zone hic2s-side'); wires(a, SY_W, SY_W.slice(0, 5).concat('hic2s-w6').join(' ')); mark(a, SY_ID, 'hic2s-iben hic2s-iapp', 'hic1-hl');
        a.send('hic2s-net', 'hic2s-iben', 'Bill');
      }, wait: 4200 },
      { line: syAt('- Premiums (徴収) and a data warehouse for health programmes'), say: 'Claims and check-up results land in a <b>data warehouse</b>, which drives health programmes and next year’s premium rate.', run: function (a) {
        side(a, 'hic2s-side', 'Data for decisions', ['Claims + check-ups = the insurer’s richest data.', 'Used for data health plans (データヘルス計画).', 'Health data is sensitive personal data (要配慮個人情報).']);
        paint(a, SY_ALL, SY_ID.join(' ') + ' hic2s-zone hic2s-side'); wires(a, SY_W, SY_W.join(' ')); mark(a, SY_ID, 'hic2s-idwh', 'hic1-hl');
      }, wait: 4000 },
      { line: syAt('# The data that moves', '- Eligibility record: insurer number, member symbol and number, dates'), say: 'The <b>eligibility record</b> is small: insurer number, member symbol and number, and the dates of cover.', run: function (a) {
        side(a, 'hic2s-side', 'Eligibility record', ['The insurer number routes the claim.', 'The dates decide which insurer pays for which day.', 'Example values here are made up.']);
        paint(a, SY_ALL, 'hic2s-card hic2s-elig hic2s-iapp hic2s-rec1 hic2s-side'); wires(a, SY_W, 'hic2s-w1 hic2s-w2'); mark(a, SY_ID, 'hic2s-elig', 'hic1-hl');
      }, wait: 3800 },
      { line: syAt('- Claim record: patient, month, diagnoses, items, points'), say: 'The <b>claim record</b> carries the patient, the month, coded diagnoses and every item with its points.', run: function (a) {
        side(a, 'hic2s-side', 'Claim record', ['Diagnoses must support every item claimed.', 'A wrong insurer number sends it to the wrong payer.', 'Codes are national master lists.']);
        paint(a, SY_ALL, 'hic2s-rece hic2s-net hic2s-iben hic2s-rec2 hic2s-side'); wires(a, SY_W, 'hic2s-w3 hic2s-w4'); mark(a, SY_ID, 'hic2s-net', 'hic1-hl');
      }, wait: 3800 },
      { line: syAt('# Takeaway', '- Eligibility in, claims out: two data flows meet in every claim'), say: 'Every claim joins the two flows: <b>who is insured</b> (eligibility) and <b>what was done</b> (care). Most errors live where they meet.', run: function (a) {
        side(a, 'hic2s-side', 'Remember', ['Clinic: record, claims computer, card reader.', 'Shared: eligibility service, claims network.', 'Insurer: eligibility, benefits, data.']);
        paint(a, SY_ALL, SY_ID.join(' ') + ' hic2s-zone hic2s-side hic2s-moral'); wires(a, SY_W, SY_W.join(' ')); mark(a, SY_ID, '', 'hic1-hl');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. KPIs: reading the dashboard ======================= */
  var kpCode = [
    '# Sakura Systems society (fictional), last year',
    '- 21,000 people insured; benefits ¥2,600 million',
    '',
    '# Cost',
    '- Benefits per person = benefits ÷ people insured',
    '',
    '# Prevention',
    '- Check-up rate = checked ÷ members aged 40–74',
    '- Guidance completion = completed ÷ people who needed guidance',
    '',
    '# Drug spending',
    '- Generic share = generic units ÷ units that have a generic',
    '- National target: 80% or more',
    '',
    '# The provider’s side',
    '- Return rate = returned claims ÷ claims sent',
    '- Days to cash = days from care to payment',
    '',
    '# Takeaway',
    '- A KPI is only useful with its formula and its denominator'
  ];
  var kpAt = finder('kpis', kpCode);
  var KP = { people: 21000, ben: 2600, age40: 8000, checked: 5920, needG: 1100, doneG: 330, gen: 8420, genAll: 10000, sent: 900, ret: 18 };
  var KP_PER = Math.round(KP.ben * 1e6 / KP.people);
  /* [label, value %, target %, tone] */
  var KP_BARS = [
    ['Check-up rate', pct(KP.checked, KP.age40), 80, 'blue'],
    ['Guidance completion', pct(KP.doneG, KP.needG), 35, 'purple'],
    ['Generic share', pct(KP.gen, KP.genAll), 80, 'green'],
    ['Return rate (clinic)', pct(KP.ret, KP.sent), 1, 'amber']
  ];
  if (KP_PER !== 123810 || KP_BARS[0][1] !== 74 || KP_BARS[1][1] !== 30 || KP_BARS[2][1] !== 84.2 || KP_BARS[3][1] !== 2) throw new Error('kpis: data');
  var KP_MAX = [100, 100, 100, 5]; /* axis of each row, in % */
  var kpPx = function (k, v) { return Math.round(v * 320 / KP_MAX[k]); };
  var KP_B = ids('hic2k-b', 4), KP_T = ids('hic2k-t', 4), KP_L = ids('hic2k-l', 4);
  var KP_ALL = KP_B.concat(KP_T, KP_L, ['hic2k-soc', 'hic2k-per', 'hic2k-fx', 'hic2k-days', 'hic2k-side', 'hic2k-moral']);
  var kpBars = function (a, n) {
    KP_BARS.forEach(function (b, k) {
      var on = k < n;
      tone(a, KP_B[k], b[3]);
      a.css(KP_B[k], 'width', (on ? kpPx(k, b[1]) : 0) + 'px');
      a.text(KP_B[k], on ? b[1] + '%' : '');
    });
    return KP_B.slice(0, n).concat(KP_T.slice(0, n), KP_L.slice(0, n)).join(' ');
  };
  var kpRowY = function (k) { return 178 + k * 56; };
  var kpTone = function (k) { var b = KP_BARS[k]; return k === 3 ? (b[1] <= b[2] ? 'green' : 'red') : (b[1] >= b[2] ? 'green' : 'red'); };
  S.push({
    level: 'mid', id: 'hik-kpis', title: 'Insurer and Provider KPIs', pillar: 'Data', file: 'kpis.md',
    tag: 'A few ratios tell you how an insurer and a clinic are doing, <b>if you know each formula and denominator</b>.',
    code: kpCode.join('\n'),
    html:
      card('hic2k-soc', 20, 20, 240, 'blue', hd('Sakura Systems society') + fld('People insured', num(KP.people)) + fld('Benefits', f('¥{0} million', num(KP.ben)))) +
      card('hic2k-per', 280, 20, 230, 'gray', hd('Benefits per person') + '<div class="hic1-big">' + yen(KP_PER) + '</div><small class="hic1-cap">' + 'a year · compare with last year' + '</small>') +
      KP_BARS.map(function (b, k) {
        return I(KP_L[k], 20, kpRowY(k) - 18, f('{0} · target {1}{2} · axis 0–{3}%', b[0], k === 3 ? '≤ ' : '≥ ', b[2] + '%', KP_MAX[k]), { w: 340, cls: 'hic1-cap hidden' }) +
          I(KP_B[k], 20, kpRowY(k), '', { w: 10, h: 28, cls: 'hic1-bar ' + b[3] + ' hidden' }) +
          I(KP_T[k], 20 + kpPx(k, b[2]), kpRowY(k) - 4, '', { w: 3, h: 36, cls: 'hic2-tick hidden' });
      }).join('') +
      card('hic2k-fx', 360, 140, 160, 'gray', '') +
      card('hic2k-days', 360, 300, 160, 'amber', hd('Days to cash') + '<div class="hic1-big">≈ 60</div><small class="hic1-cap">' + 'May care → July pay' + '</small>') +
      sidebox('hic2k-side') +
      moral('hic2k-moral', 'A KPI is only useful with its formula and its denominator'),
    steps: [
      { line: kpAt('# Sakura Systems society (fictional), last year', '- 21,000 people insured; benefits ¥2,600 million'), say: f('Back to the fictional <b>Sakura Systems</b> society: {0} people insured and ¥{1} million of benefits last year.', num(KP.people), num(KP.ben)), run: function (a) {
        side(a, 'hic2k-side', 'One dashboard', ['Insurers report KPIs to their board and to the national government.', 'Clinics watch their own claims KPIs.']);
        a.text('hic2k-fx', '');
        kpBars(a, 0); paint(a, KP_ALL, 'hic2k-soc hic2k-side');
      }, wait: 3400 },
      { line: kpAt('# Cost', '- Benefits per person = benefits ÷ people insured'), say: f('<b>Benefits per person</b> is the basic cost KPI: ¥{0} million ÷ {1} = <b>{2}</b> a year.', num(KP.ben), num(KP.people), yen(KP_PER)), run: function (a) {
        side(a, 'hic2k-side', 'Cost per person', ['Count members <b>and</b> dependants.', 'Age mix drives it: older members cost more.', 'Watch the trend, not one year.']);
        kpBars(a, 0); paint(a, KP_ALL, 'hic2k-soc hic2k-per hic2k-side');
      }, wait: 3800 },
      { line: kpAt('# Prevention', '- Check-up rate = checked ÷ members aged 40–74'), say: f('<b>Check-up rate</b>: {0} of {1} people aged 40–74 had a check-up, <b>{2}%</b>. The society’s own target is 80%.', num(KP.checked), num(KP.age40), KP_BARS[0][1]), run: function (a) {
        side(a, 'hic2k-side', '特定健診 rate', ['Denominator: insured people aged 40–74, dependants too.', 'Dependants are the hardest group to reach.']);
        a.text('hic2k-fx', hd('Check-ups') + fld('Checked', num(KP.checked)) + fld('Aged 40–74', num(KP.age40)));
        var on = kpBars(a, 1); paint(a, KP_ALL, 'hic2k-soc hic2k-per hic2k-fx hic2k-side ' + on);
        tone(a, 'hic2k-fx', kpTone(0));
      }, wait: 4000 },
      { line: kpAt('- Guidance completion = completed ÷ people who needed guidance'), say: f('<b>Guidance completion</b>: of {0} people whose results called for health guidance, {1} finished it, <b>{2}%</b>.', num(KP.needG), num(KP.doneG), KP_BARS[1][1]), run: function (a) {
        side(a, 'hic2k-side', '特定保健指導', ['Offered when results show lifestyle risks.', 'Low completion is common; it is the harder KPI.', 'Target set by the society (fictional).']);
        a.text('hic2k-fx', hd('Guidance') + fld('Completed', num(KP.doneG)) + fld('Needed it', num(KP.needG)));
        var on = kpBars(a, 2); paint(a, KP_ALL, 'hic2k-soc hic2k-per hic2k-fx hic2k-side ' + on);
        tone(a, 'hic2k-fx', kpTone(1));
      }, wait: 4000 },
      { line: kpAt('# Drug spending', '- Generic share = generic units ÷ units that have a generic', '- National target: 80% or more'), say: f('<b>Generic share</b>: {0} of {1} units that had a generic were generic, <b>{2}%</b>, above the national 80% target.', num(KP.gen), num(KP.genAll), KP_BARS[2][1]), run: function (a) {
        side(a, 'hic2k-side', '後発医薬品', ['Counted by volume, only where a generic exists.', 'Insurers send members letters showing savings.']);
        a.text('hic2k-fx', hd('Generics') + fld('Generic', num(KP.gen)) + fld('Could be', num(KP.genAll)));
        var on = kpBars(a, 3); paint(a, KP_ALL, 'hic2k-soc hic2k-per hic2k-fx hic2k-side ' + on);
        tone(a, 'hic2k-fx', kpTone(2));
      }, wait: 4000 },
      { line: kpAt('# The provider’s side', '- Return rate = returned claims ÷ claims sent'), say: f('Now the clinic’s view. Aozora sent {0} claims and {1} came back: a <b>return rate of {2}%</b>, double its 1% target.', num(KP.sent), KP.ret, KP_BARS[3][1]), run: function (a) {
        side(a, 'hic2k-side', '返戻率', ['Lower is better.', 'Count by claims or by amount, and say which.', 'Each return delays cash by a month or more.']);
        a.text('hic2k-fx', hd('Returns') + fld('Returned', KP.ret) + fld('Sent', num(KP.sent)));
        var on = kpBars(a, 4); paint(a, KP_ALL, 'hic2k-soc hic2k-fx hic2k-side ' + on);
        tone(a, 'hic2k-fx', kpTone(3));
      }, wait: 4000 },
      { line: kpAt('- Days to cash = days from care to payment'), say: '<b>Days to cash</b> is about 60 for a clean claim, and longer for every returned one.', run: function (a) {
        side(a, 'hic2k-side', 'Cash flow', ['Days from the month of care to payment.', 'A high return rate raises it.', 'Banks look at it when they lend to hospitals.']);
        var on = kpBars(a, 4); paint(a, KP_ALL, 'hic2k-soc hic2k-days hic2k-side ' + on);
      }, wait: 3600 },
      { line: kpAt('# Prevention', '# Drug spending', '# The provider’s side'), say: 'Read the board in colour: <b>green</b> meets the target, <b>red</b> needs action. Here: generics fine; check-ups, guidance and returns need work.', run: function (a) {
        side(a, 'hic2k-side', 'What to do next', ['Check-ups: reach dependants.', 'Guidance: make it easier to finish.', 'Returns: find the causes (real-world case).']);
        var on = kpBars(a, 4); paint(a, KP_ALL, 'hic2k-soc hic2k-per hic2k-side ' + on);
        KP_B.forEach(function (id, k) { tone(a, id, kpTone(k)); });
      }, wait: 4200 },
      { line: kpAt('# Takeaway', '- A KPI is only useful with its formula and its denominator'), say: 'Always state the <b>formula</b> and the <b>denominator</b>. “74%” means nothing until you know 74% of whom.', run: function (a) {
        side(a, 'hic2k-side', 'Remember', ['Cost: benefits per person.', 'Prevention: check-ups and guidance.', 'Drugs: generic share. Clinics: returns, days to cash.']);
        var on = kpBars(a, 4); paint(a, KP_ALL, 'hic2k-soc hic2k-per hic2k-side hic2k-moral ' + on);
        KP_B.forEach(function (id, k) { tone(a, id, kpTone(k)); });
      }, wait: 3600 }
    ]
  });
  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hik-claim-cycle': {
      facts: [
        ['診療報酬点数表', 'The national fee schedule: every insured item has a fee in points; 1 point = ¥10. Revised every two years.'],
        ['レセプト (診療報酬明細書)', 'The monthly claim: one per patient, per month, per insurer; medical, dental and pharmacy are separate.'],
        ['支払基金', 'Health Insurance Claims Review & Reimbursement Services: reviews and pays claims for employee plans.'],
        ['国保連', 'Federation of National Health Insurance Organisations, one per prefecture: reviews claims for NHI and the 75+ system.'],
        ['返戻 / 査定', 'Return: sent back unpaid for correction. Reduction: an item cut or lowered, the rest paid.'],
        ['再審査', 'Re-review requested by an insurer (or a provider who disagrees with a reduction).']
      ],
      pitfalls: [
        'Thinking clinics bill each insurer directly: claims go through the review bodies.',
        'Forgetting the two-month cash gap: a new clinic needs funding for it.',
        'Treating a returned claim as lost: it can be fixed and sent again, but the money comes later.'
      ],
      uses: [
        'Clinic staff run a check of every claim before the 10th each month.',
        'Hospital finance teams forecast cash from claims sent and expected payment dates.',
        'Insurers plan monthly payments from the review bodies’ bills.'
      ],
      interview: [
        { q: 'A clinic sees a patient on 28 May. When does it get paid?', a: 'May’s claims go out by 10 June, are reviewed in June, and are paid in July, about two months after the care, if the claim is not returned.' },
        { q: 'What is the difference between 返戻 and 査定?', a: 'A return sends the whole claim back unpaid to be fixed and resubmitted. A reduction cuts or lowers specific items and pays the rest.' }
      ]
    },
    'hik-systems': {
      facts: [
        ['電子カルテ', 'Electronic medical record: the clinical record of care.'],
        ['レセコン', 'Claims computer: applies the fee schedule, prints bills and builds monthly claims.'],
        ['オンライン資格確認', 'Online eligibility check: the clinic asks a national service which insurer covers the patient today.'],
        ['オンライン請求', 'Online claims: submitting claims over a closed network to the review bodies.'],
        ['適用 / 給付 / 徴収', 'Insurer core systems: eligibility, benefits, premium collection.'],
        ['要配慮個人情報', 'Special-care personal information under Japan’s privacy law (APPI): medical history is in this group.']
      ],
      pitfalls: [
        'Assuming the national eligibility service is always right: it is only as current as each insurer’s uploads.',
        'Treating the EMR and the claims computer as one system: they often come from different vendors and must be kept in step.',
        'Copying claims data into analytics without controls: it is sensitive personal data.'
      ],
      uses: [
        'Vendors integrate EMRs with claims computers and card readers.',
        'Insurer IT teams run nightly eligibility uploads and reconcile counts.',
        'Data teams build health programme targeting from claims and check-up data.'
      ],
      interview: [
        { q: 'A clinic’s card reader says “no record” for a patient who just changed jobs. Why?', a: 'The new insurer has not yet uploaded the member to the national eligibility service. The clinic can confirm by other means, but the root cause is the insurer’s upload timing.' },
        { q: 'Where do most claim errors come from?', a: 'Where eligibility and care data meet: wrong or out-of-date insurer details, and diagnoses that do not support the items claimed.' }
      ]
    },
    'hik-kpis': {
      facts: [
        ['一人当たり医療費', 'Medical cost per insured person: benefits ÷ people insured.'],
        ['特定健診実施率', 'Check-up rate: people checked ÷ insured people aged 40–74.'],
        ['特定保健指導実施率', 'Guidance completion: people who finished ÷ people who needed guidance.'],
        ['後発医薬品使用割合', 'Generic share by volume, where a generic exists; the national target has been 80%.'],
        ['返戻率 / 査定率', 'Return rate and reduction rate of a provider’s claims, by count or by amount.']
      ],
      pitfalls: [
        'Quoting a rate without its denominator (members only, or dependants too?).',
        'Comparing cost per person between insurers with very different age mixes.',
        'Mixing return rate by count with return rate by amount.'
      ],
      uses: [
        'Insurer boards review KPIs before setting the premium rate.',
        'Clinic managers track return and reduction rates every month.',
        'Consultants benchmark a society against similar ones.'
      ],
      interview: [
        { q: 'A society reports a 74% check-up rate. What do you ask?', a: 'What the denominator is (insured people aged 40–74, including dependants?), how it compares with last year and with the target, and how members and dependants differ.' },
        { q: 'Why can cost per person rise even if care is used well?', a: 'Because the members are getting older, new expensive treatments are covered, or the fee schedule changed. Check the age mix and the drivers before judging.' }
      ]
    }
  });
})();
