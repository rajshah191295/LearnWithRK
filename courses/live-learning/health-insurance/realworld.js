/* Health Insurance & Claims track: Real-world lessons (level 'pro'): a client project that cuts a hospital's
 * returned claims, the Japan market and where vendors fit, and an eligibility incident after an insurer merger.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by exact text
 * (finder throws if a line is missing). Every step paints its full end state, so a deep link or a jump lands
 * on the same picture as playback. Every number on stage comes from the fixed data in the file, with checks
 * that throw if it drifts. Classes reuse the shared hic1- look (core.css); ids and own classes start with hic4.
 * People, companies and figures are fictional examples. Japan facts in outline, as of 2026.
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

  /* ======================= 1. Client case: cutting a hospital's returned claims ======================= */
  var csCode = [
    '# The brief (fictional client)',
    '- Minato General Hospital, 9,000 claims a month',
    '- 3.0% returned; goal: 1.0% in three months',
    '',
    '# Measure first',
    '- 270 returned claims a month, about ¥37.8 million paid late',
    '- Sort the causes: two of them make up three quarters',
    '',
    '# Root causes and fixes',
    '- Eligibility: checked once a month → online check at every visit',
    '- Missing diagnoses: orders without a disease name → prompt in the record',
    '- Out-of-date rules: claims computer not updated → vendor update and a pre-check',
    '',
    '# Plan with owners',
    '- Reception lead, medical records lead, IT lead; a weekly 30-minute review',
    '',
    '# Three months later',
    '- 90 returned claims: 1.0%',
    '- About ¥25 million a month no longer paid late',
    '',
    '# Takeaway',
    '- Measure, sort the causes, and fix the process, not just the claims'
  ];
  var csAt = finder('case', csCode);
  var CS = { claims: 9000, avg: 140000 };
  /* causes: [label, before, after, tone] */
  var CS_C = [['Eligibility', 120, 30, 'blue'], ['Missing diagnosis', 80, 25, 'purple'], ['Out-of-date rules', 45, 20, 'amber'], ['Other', 25, 15, 'gray']];
  var CS_B = sum(CS_C.map(function (c) { return c[1]; })), CS_A = sum(CS_C.map(function (c) { return c[2]; }));
  var CS_TOP2 = Math.round(100 * (CS_C[0][1] + CS_C[1][1]) / CS_B);
  var CS_LATE_B = CS_B * CS.avg / 1e6, CS_LATE_A = CS_A * CS.avg / 1e6, CS_FREE = Math.round((CS_LATE_B - CS_LATE_A) * 10) / 10;
  if (CS_B !== 270 || CS_A !== 90 || pct(CS_B, CS.claims) !== 3 || pct(CS_A, CS.claims) !== 1 || CS_TOP2 !== 74 ||
    Math.round(CS_LATE_B * 10) / 10 !== 37.8 || Math.round(CS_LATE_A * 10) / 10 !== 12.6 || CS_FREE !== 25.2) throw new Error('case: data');
  var CS_SC = 2.4; /* px per claim */
  var CS_R = ids('hic4c-r', 4), CS_A2 = ids('hic4c-a', 4), CS_L = ids('hic4c-l', 4), CS_F = ids('hic4c-f', 3);
  var CS_ALL = CS_R.concat(CS_A2, CS_L, CS_F, ['hic4c-brief', 'hic4c-base', 'hic4c-pl', 'hic4c-plan', 'hic4c-res', 'hic4c-side', 'hic4c-moral']);
  var csY = function (k) { return 190 + k * 48; };
  var csBars = function (a, after, hl) {
    CS_C.forEach(function (c, k) {
      a.css(CS_R[k], 'width', Math.round(c[1] * CS_SC) + 'px');
      a.text(CS_R[k], after ? '' : String(c[1]));
      a.css(CS_A2[k], 'width', Math.round(c[2] * CS_SC) + 'px');
      a.text(CS_A2[k], after ? String(c[2]) : '');
    });
    mark(a, CS_R, hl, 'hic1-hl');
    a.css(CS_R.join(' '), 'opacity', after ? '.35' : '1');
    return CS_R.concat(CS_L, after ? CS_A2 : []).join(' ');
  };
  S.push({
    level: 'pro', id: 'hik-case-returns', title: 'Client Case: Cutting a Hospital’s Returned Claims', pillar: 'Project', file: 'case.md',
    tag: 'A three-month project: <b>measure, sort the causes, fix the process</b>, and a hospital gets paid on time.',
    code: csCode.join('\n'),
    html:
      card('hic4c-brief', 20, 20, 480, 'blue', hd('Minato General Hospital (fictional)') +
        fld('Claims a month', num(CS.claims)) + fld('Returned now', '3.0%') + fld('Goal in three months', '1.0%')) +
      card('hic4c-base', 20, 20, 480, 'red', hd('Baseline, one month') +
        fld('Returned claims', CS_B) + fld('Paid late', f('¥{0} million', CS_LATE_B.toFixed(1)))) +
      I('hic4c-pl', 20, 166, 'Returned claims a month, by cause', { w: 480, cls: 'hic1-cap hidden' }) +
      CS_C.map(function (c, k) {
        return I(CS_L[k], 20, csY(k) + 6, c[0], { w: 150, cls: 'hic1-bl hidden' }) +
          I(CS_R[k], 170, csY(k), '', { w: 10, h: 32, cls: 'hic1-bar ' + c[3] + ' hidden' }) +
          I(CS_A2[k], 170, csY(k), '', { w: 10, h: 32, cls: 'hic1-bar green hic4-after hidden' });
      }).join('') +
      card('hic4c-f0', 20, 20, 480, 'blue', hd('Eligibility · fix') + '<small class="hic1-cap">' + 'Online check at every visit, and again before the monthly close' + '</small>') +
      card('hic4c-f1', 20, 20, 480, 'purple', hd('Missing diagnosis · fix') + '<small class="hic1-cap">' + 'The record asks for a disease name when a test or drug is ordered' + '</small>') +
      card('hic4c-f2', 20, 20, 480, 'amber', hd('Out-of-date rules · fix') + '<small class="hic1-cap">' + 'Vendor update after the fee revision, plus a pre-check before the 10th' + '</small>') +
      card('hic4c-plan', 20, 20, 480, 'gray', hd('Plan with owners') + '<table class="hic1-tbl">' +
        '<tr><th>' + 'Fix' + '</th><th>' + 'Owner' + '</th><th class="hic1-n">' + 'Week' + '</th></tr>' +
        '<tr><td>' + 'Check at every visit' + '</td><td>' + 'Reception lead' + '</td><td class="hic1-n">1–2</td></tr>' +
        '<tr><td>' + 'Diagnosis prompt' + '</td><td>' + 'Records lead' + '</td><td class="hic1-n">2–6</td></tr>' +
        '<tr><td>' + 'Update and pre-check' + '</td><td>' + 'IT lead' + '</td><td class="hic1-n">1–4</td></tr></table>') +
      card('hic4c-res', 20, 20, 480, 'green', hd('Three months later') +
        fld('Returned claims', f('{0} → {1}', CS_B, CS_A)) + fld('Return rate', '3.0% → 1.0%') + fld('Paid late each month', f('¥{0}m less', CS_FREE))) +
      sidebox('hic4c-side') +
      moral('hic4c-moral', 'Measure, sort the causes, and fix the process, not just the claims'),
    steps: [
      { line: csAt('# The brief (fictional client)', '- Minato General Hospital, 9,000 claims a month', '- 3.0% returned; goal: 1.0% in three months'), say: f('The client: <b>Minato General Hospital</b>, {0} claims a month, with <b>3.0%</b> returned. The finance director wants 1.0% in three months.', num(CS.claims)), run: function (a) {
        side(a, 'hic4c-side', 'The brief', ['Returned claims mean late cash and rework.', 'Agree the goal and how it will be measured.', 'You are the consultant.']);
        csBars(a, false, ''); paint(a, CS_ALL, 'hic4c-brief hic4c-side');
      }, wait: 4000 },
      { line: csAt('# Measure first', '- 270 returned claims a month, about ¥37.8 million paid late'), say: f('Measure first. One month: <b>{0}</b> returned claims, about <b>¥{1} million</b> paid a month or more late.', CS_B, CS_LATE_B.toFixed(1)), run: function (a) {
        side(a, 'hic4c-side', 'Baseline', ['Pull the return notices for three months.', f('Average returned claim: ¥{0}.', num(CS.avg)), 'Count by claim and by amount.']);
        var on = csBars(a, false, ''); paint(a, CS_ALL, 'hic4c-base hic4c-pl hic4c-side ' + on);
      }, wait: 4000 },
      { line: csAt('- Sort the causes: two of them make up three quarters'), say: f('Sort the returns by cause. <b>Eligibility</b> and <b>missing diagnoses</b> make up {0}%: start there.', CS_TOP2), run: function (a) {
        side(a, 'hic4c-side', 'A Pareto view', ['Biggest causes first.', 'Read a sample of each group to confirm the label.', '“Other” stays small.']);
        var on = csBars(a, false, 'hic4c-r0 hic4c-r1'); paint(a, CS_ALL, 'hic4c-base hic4c-pl hic4c-side ' + on);
      }, wait: 4000 },
      { line: csAt('# Root causes and fixes', '- Eligibility: checked once a month → online check at every visit'), say: f('Why eligibility? Reception checked insurance <b>once a month</b>, so job changes were missed. Fix: an online check at <b>every visit</b>. ({0} a month)', CS_C[0][1]), run: function (a) {
        side(a, 'hic4c-side', 'Root cause, not symptom', ['Ask “why” until you reach a process step.', 'The check costs seconds per visit.', 'Recheck before the monthly close.']);
        var on = csBars(a, false, 'hic4c-r0'); paint(a, CS_ALL, 'hic4c-f0 hic4c-pl hic4c-side ' + on);
      }, wait: 4200 },
      { line: csAt('- Missing diagnoses: orders without a disease name → prompt in the record'), say: 'Missing diagnoses: doctors ordered tests without entering the disease name. Fix: the record <b>asks for it</b> at the moment of ordering.', run: function (a) {
        side(a, 'hic4c-side', 'Fix where it starts', ['Coders filling gaps later is slow and risky.', 'Agree the change with doctors first.', 'Show each department its own numbers.']);
        var on = csBars(a, false, 'hic4c-r1'); paint(a, CS_ALL, 'hic4c-f1 hic4c-pl hic4c-side ' + on);
      }, wait: 4000 },
      { line: csAt('- Out-of-date rules: claims computer not updated → vendor update and a pre-check'), say: 'Out-of-date rules: the claims computer missed part of the last <b>fee revision</b>. Fix: the vendor update, and a <b>pre-check</b> of every claim before the 10th.', run: function (a) {
        side(a, 'hic4c-side', 'Systems', ['Every revision changes rules at once.', 'Test the update with real claims from last month.']);
        var on = csBars(a, false, 'hic4c-r2'); paint(a, CS_ALL, 'hic4c-f2 hic4c-pl hic4c-side ' + on);
      }, wait: 4000 },
      { line: csAt('# Plan with owners', '- Reception lead, medical records lead, IT lead; a weekly 30-minute review'), say: 'Every fix gets an <b>owner</b> and a week. A short <b>weekly review</b> tracks returns by cause.', run: function (a) {
        side(a, 'hic4c-side', 'Run the project', ['Owners inside the hospital, not the consultant.', 'One chart, updated weekly.', 'Escalate blockers to the finance director.']);
        var on = csBars(a, false, ''); paint(a, CS_ALL, 'hic4c-plan hic4c-pl hic4c-side ' + on);
      }, wait: 4000 },
      { line: csAt('# Three months later', '- 90 returned claims: 1.0%'), say: f('Three months later, returns fall from {0} to <b>{1}</b> a month: <b>1.0%</b>. Every cause shrank; eligibility fell the most.', CS_B, CS_A), run: function (a) {
        side(a, 'hic4c-side', 'Before (faded) and after', CS_C.map(function (c) { return f('{0}: {1} → {2}', c[0], c[1], c[2]); }));
        var on = csBars(a, true, ''); paint(a, CS_ALL, 'hic4c-res hic4c-pl hic4c-side ' + on);
      }, wait: 4200 },
      { line: csAt('- About ¥25 million a month no longer paid late'), say: f('In money: about <b>¥{0} million a month</b> no longer arrives late, and staff spend far less time on rework.', CS_FREE), run: function (a) {
        side(a, 'hic4c-side', 'Report the value', [f('Paid late: ¥{0}m → ¥{1}m a month.', CS_LATE_B.toFixed(1), CS_LATE_A.toFixed(1)), 'Plus fewer hours fixing claims.', 'Keep the weekly chart after the project.']);
        var on = csBars(a, true, ''); paint(a, CS_ALL, 'hic4c-res hic4c-pl hic4c-side ' + on);
        a.flash('hic4c-res');
      }, wait: 4000 },
      { line: csAt('# Takeaway', '- Measure, sort the causes, and fix the process, not just the claims'), say: 'The method works for any claims problem: <b>measure, sort the causes, fix the process</b>, and keep measuring.', run: function (a) {
        side(a, 'hic4c-side', 'Remember', ['Baseline by cause.', 'Biggest causes first, at the root.', 'Owners, weekly review, value in yen.']);
        var on = csBars(a, true, ''); paint(a, CS_ALL, 'hic4c-res hic4c-pl hic4c-side hic4c-moral ' + on);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. The Japan market: who buys what ======================= */
  var mkCode = [
    '# The public core',
    '- Over ¥45 trillion of insured care a year',
    '- About 8,000 hospitals, over 100,000 clinics, about 60,000 pharmacies',
    '- Thousands of insurers: societies, 協会けんぽ, NHI, 75+ unions, 共済',
    '',
    '# What drives change',
    '- Ageing: older people use the most care',
    '- Fee revision every two years: every claims system updates at once',
    '- Government digital push: online checks, e-prescriptions, shared records',
    '',
    '# The private layer',
    '- Private medical and cancer insurance pay cash for what the public plan leaves',
    '- Examples: private rooms, lost income, advanced care (先進医療) fees',
    '',
    '# Sizing a niche (fictional vendor Hoshi Health Tech)',
    '- 4,000 clinics × ¥30,000 a month × 12 = ¥1,440 million a year',
    '- Win 5% in year one: ¥72 million',
    '',
    '# Takeaway',
    '- Public rules set the market; vendors win by riding its changes'
  ];
  var mkAt = finder('market', mkCode);
  /* market map: [id suffix, x, y, w, tone, title, sub] */
  var MK_N = [
    ['pay', 20, 30, 150, 'green', 'Insurers', 'thousands'],
    ['rev', 186, 30, 150, 'purple', 'Review bodies', '支払基金 · 国保連'],
    ['prov', 352, 30, 150, 'blue', 'Providers', 'hospitals · clinics · pharmacies'],
    ['pat', 352, 150, 150, 'gray', 'Patients', 'co-payments'],
    ['ven', 186, 150, 150, 'amber', 'IT vendors', 'records · claims · insurer systems'],
    ['prv', 20, 150, 150, 'red', 'Private insurers', 'medical · cancer cover']
  ];
  var MK_ID = MK_N.map(function (n) { return 'hic4m-' + n[0]; });
  var MK = { clinics: 4000, fee: 30000, share: 5 };
  var MK_TAM = MK.clinics * MK.fee * 12 / 1e6, MK_Y1 = MK_TAM * MK.share / 100;
  if (MK_TAM !== 1440 || MK_Y1 !== 72) throw new Error('market: data');
  var MK_D = ids('hic4m-d', 3);
  var MK_ALL = MK_ID.concat(MK_D, ['hic4m-core', 'hic4m-gap', 'hic4m-size', 'hic4m-side', 'hic4m-moral']);
  var MK_W = ids('hic4m-w', 4);
  S.push({
    level: 'pro', id: 'hik-japan-market', title: 'The Japan Market: Who Buys What', pillar: 'Market', file: 'market.md',
    tag: 'A huge, rule-driven public core with a private layer on top; <b>vendors grow by riding each rule change</b>.',
    code: mkCode.join('\n'),
    html:
      svg(wire('hic4m-w0', 'M 352 64 L 340 64', {}) + wire('hic4m-w1', 'M 186 64 L 174 64', {}) +
        wire('hic4m-w2', 'M 261 150 L 261 102', { cls: 'dashed' }) + wire('hic4m-w3', 'M 336 186 L 348 186', { cls: 'dashed' })) +
      MK_N.map(function (n, k) { return node(MK_ID[k], n[1], n[2], n[3], 72, n[4], '<b>' + n[5] + '</b><small>' + n[6] + '</small>'); }).join('') +
      card('hic4m-core', 20, 240, 480, 'green', hd('The public core (rounded)') +
        fld('Insured care a year', 'over ¥45 trillion') + fld('Hospitals · clinics · pharmacies', '8k · 100k+ · 60k')) +
      tag('hic4m-d0', 20, 250, 156, 'amber', '<b>Ageing</b> · more care per person') +
      tag('hic4m-d1', 186, 250, 156, 'purple', '<b>Fee revision</b> · every 2 years') +
      tag('hic4m-d2', 352, 250, 156, 'blue', '<b>Digital push</b> · checks, e-Rx') +
      card('hic4m-gap', 20, 240, 480, 'red', hd('What the public plan leaves') +
        fld('Private room, meals', 'patient pays') + fld('Lost income, advanced care fees', 'private cover')) +
      card('hic4m-size', 20, 240, 480, 'amber', hd('Hoshi Health Tech (fictional): a claims pre-check for clinics') +
        fld(f('{0} clinics × ¥{1} × 12', num(MK.clinics), num(MK.fee)), f('¥{0} million a year', num(MK_TAM))) +
        fld(f('Year one: {0}% of them', MK.share), f('¥{0} million', MK_Y1))) +
      sidebox('hic4m-side') +
      moral('hic4m-moral', 'Public rules set the market; vendors win by riding its changes'),
    steps: [
      { line: mkAt('# The public core', '- Over ¥45 trillion of insured care a year'), say: 'Japan spends <b>over ¥45 trillion</b> a year on insured care, nearly all of it through the public system you have studied.', run: function (a) {
        side(a, 'hic4m-side', 'A public market', ['Prices are set by the fee schedule, not by firms.', 'Spending grows with ageing.']);
        paint(a, MK_ALL, 'hic4m-pay hic4m-rev hic4m-prov hic4m-side'); wires(a, MK_W, 'hic4m-w0 hic4m-w1'); mark(a, MK_ID, '', 'hic1-hl');
      }, wait: 3800 },
      { line: mkAt('- About 8,000 hospitals, over 100,000 clinics, about 60,000 pharmacies', '- Thousands of insurers: societies, 協会けんぽ, NHI, 75+ unions, 共済'), say: 'The buyers: about <b>8,000 hospitals</b>, over <b>100,000 clinics</b>, about <b>60,000 pharmacies</b>, and thousands of insurers.', run: function (a) {
        side(a, 'hic4m-side', 'Who buys IT', ['Hospitals: big systems, long sales cycles.', 'Clinics: many small buyers, packaged products.', 'Insurers: eligibility, benefits and data systems.']);
        paint(a, MK_ALL, 'hic4m-pay hic4m-rev hic4m-prov hic4m-core hic4m-side'); wires(a, MK_W, 'hic4m-w0 hic4m-w1'); mark(a, MK_ID, 'hic4m-prov hic4m-pay', 'hic1-hl');
      }, wait: 4000 },
      { line: mkAt('- Thousands of insurers: societies, 協会けんぽ, NHI, 75+ unions, 共済'), say: 'Around them sit <b>IT vendors</b>, <b>patients</b> and <b>private insurers</b>. Every player is tied to the claim flow.', run: function (a) {
        side(a, 'hic4m-side', 'The full map', ['Vendors build records, claims computers and insurer systems.', 'Patients pay co-payments.', 'Private insurers add cover on top.']);
        paint(a, MK_ALL, MK_ID.join(' ') + ' hic4m-side'); wires(a, MK_W, MK_W.join(' ')); mark(a, MK_ID, 'hic4m-ven hic4m-pat hic4m-prv', 'hic1-hl');
      }, wait: 4000 },
      { line: mkAt('# What drives change', '- Ageing: older people use the most care'), say: 'Three forces drive change. First, <b>ageing</b>: older people use far more care, so spending and workload keep rising.', run: function (a) {
        side(a, 'hic4m-side', 'Ageing', ['More claims, more chronic care, more home care.', 'Fewer workers to do the work.', 'Demand for automation grows.']);
        paint(a, MK_ALL, MK_ID.join(' ') + ' hic4m-d0 hic4m-side'); wires(a, MK_W, MK_W.join(' ')); mark(a, MK_ID, '', 'hic1-hl');
      }, wait: 3800 },
      { line: mkAt('- Fee revision every two years: every claims system updates at once'), say: 'Second, the <b>fee revision</b> every two years: every claims computer in the country must update at the same time, on a fixed cycle.', run: function (a) {
        side(a, 'hic4m-side', 'Revision rush', ['Vendors plan staff around it.', 'Hospitals test updates under time pressure.', 'A source of errors (see the client case).']);
        paint(a, MK_ALL, MK_ID.join(' ') + ' hic4m-d0 hic4m-d1 hic4m-side'); wires(a, MK_W, MK_W.join(' ')); mark(a, MK_ID, 'hic4m-ven', 'hic1-hl');
      }, wait: 4000 },
      { line: mkAt('- Government digital push: online checks, e-prescriptions, shared records'), say: 'Third, the government’s <b>digital push</b>: online checks, e-prescriptions and shared records. Each step is a new product or upgrade.', run: function (a) {
        side(a, 'hic4m-side', 'Digital push', ['Often with subsidies for providers.', 'Deadlines create demand.', 'Security rules rise with it.']);
        paint(a, MK_ALL, MK_ID.join(' ') + ' hic4m-d0 hic4m-d1 hic4m-d2 hic4m-side'); wires(a, MK_W, MK_W.join(' ')); mark(a, MK_ID, 'hic4m-ven', 'hic1-hl');
      }, wait: 4000 },
      { line: mkAt('# The private layer', '- Private medical and cancer insurance pay cash for what the public plan leaves', '- Examples: private rooms, lost income, advanced care (先進医療) fees'), say: 'On top sits a <b>private layer</b>: medical and cancer insurance that pay cash for what the public plan leaves, such as private rooms, lost income and advanced care fees.', run: function (a) {
        side(a, 'hic4m-side', 'Private cover', ['Usually a fixed sum per day or per treatment.', 'It adds to the public plan; it does not replace it.', 'Claims need documents from the hospital.']);
        paint(a, MK_ALL, MK_ID.join(' ') + ' hic4m-gap hic4m-side'); wires(a, MK_W, MK_W.join(' ')); mark(a, MK_ID, 'hic4m-prv', 'hic1-hl');
      }, wait: 4200 },
      { line: mkAt('# Sizing a niche (fictional vendor Hoshi Health Tech)', '- 4,000 clinics × ¥30,000 a month × 12 = ¥1,440 million a year'), say: f('A fictional vendor, <b>Hoshi Health Tech</b>, sizes a claims pre-check for clinics: {0} target clinics × ¥{1} a month = <b>¥{2} million</b> a year.', num(MK.clinics), num(MK.fee), num(MK_TAM)), run: function (a) {
        side(a, 'hic4m-side', 'Size from the bottom up', ['Count real buyers, not “all of healthcare”.', 'Which clinics? Those with their own claims staff.', 'Price from the value: fewer returns.']);
        paint(a, MK_ALL, MK_ID.join(' ') + ' hic4m-size hic4m-side'); wires(a, MK_W, MK_W.join(' ')); mark(a, MK_ID, 'hic4m-ven hic4m-prov', 'hic1-hl');
      }, wait: 4200 },
      { line: mkAt('- Win 5% in year one: ¥72 million'), say: f('Winning {0}% of them in year one is <b>¥{1} million</b>. Timing the launch before a fee revision makes the pitch easier.', MK.share, MK_Y1), run: function (a) {
        side(a, 'hic4m-side', 'Go to market', ['Partner with claims-computer vendors.', 'Show the return rate before and after.', 'Japanese support and documents are a must.']);
        paint(a, MK_ALL, MK_ID.join(' ') + ' hic4m-size hic4m-side'); wires(a, MK_W, MK_W.join(' ')); mark(a, MK_ID, 'hic4m-ven', 'hic1-hl');
        a.flash('hic4m-size');
      }, wait: 4000 },
      { line: mkAt('# Takeaway', '- Public rules set the market; vendors win by riding its changes'), say: 'In Japan’s health insurance market, <b>public rules set the shape</b>; businesses win by helping everyone keep up with the changes.', run: function (a) {
        side(a, 'hic4m-side', 'Remember', ['Huge public core, private layer on top.', 'Ageing, fee revisions, digital push.', 'Size niches from real buyers.']);
        paint(a, MK_ALL, MK_ID.join(' ') + ' hic4m-d0 hic4m-d1 hic4m-d2 hic4m-side hic4m-moral'); wires(a, MK_W, MK_W.join(' ')); mark(a, MK_ID, '', 'hic1-hl');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Incident: claims bounced after a merger ======================= */
  var inCode = [
    '# The change (fictional)',
    '- 1 April: Kaede Foods society merges into Sakura Systems society',
    '- 2,400 members and 1,600 dependants move to a new insurer number',
    '',
    '# What went wrong',
    '- 2–4 April: clinics see “no record” for many moved people',
    '- The upload job sent members only, not dependants',
    '',
    '# Response',
    '- Triage: who is hit, since when, how many',
    '- Fix: upload the 1,600 dependants; check that counts match',
    '- Tell clinics and members what to do and which number to use',
    '- April claims sent to the old number come back; bill the new one',
    '',
    '# Prevention',
    '- Dry run with full counts before the go-live date',
    '- Reconcile every night: our people = people in the national service',
    '- Alert when “no record” answers jump',
    '',
    '# Takeaway',
    '- Every eligibility change needs counts that match on both sides'
  ];
  var inAt = finder('incident', inCode);
  var IN = { mem: 2400, dep: 1600, oldClaims: 380 };
  var IN_ALLP = IN.mem + IN.dep;
  /* "no record" answers for moved people, 1–7 April */
  var IN_DAY = [6, 120, 140, 135, 30, 7, 5];
  var IN_PEAK = Math.max.apply(null, IN_DAY);
  if (IN_ALLP !== 4000 || IN_PEAK !== 140 || IN_DAY.length !== 7 || sum(IN_DAY) !== 443) throw new Error('incident: data');
  var IN_SC = 0.9; /* px per answer */
  var IN_B = ids('hic4i-b', 7);
  var IN_ALL = IN_B.concat(['hic4i-merge', 'hic4i-old', 'hic4i-new', 'hic4i-bl', 'hic4i-why', 'hic4i-rec', 'hic4i-tri', 'hic4i-msg', 'hic4i-clm', 'hic4i-prev', 'hic4i-side', 'hic4i-moral']);
  var IN_W = ['hic4i-w0'];
  var inRec = function (a, fixed) {
    a.text('hic4i-rec', hd('Reconcile counts') + fld('Our system', num(IN_ALLP)) + fld('National service', num(fixed ? IN_ALLP : IN.mem)) + fld('Gap', fixed ? '0' : num(IN.dep)));
    tone(a, 'hic4i-rec', fixed ? 'green' : 'red');
  };
  var inBars = function (a, n) {
    IN_DAY.forEach(function (v, k) {
      var h = k < n ? Math.max(4, Math.round(v * IN_SC)) : 0;
      a.css(IN_B[k], 'height', h + 'px'); a.move(IN_B[k], 30 + k * 66, 372 - h);
      a.text(IN_B[k], k < n && h > 20 ? String(v) : '');
      tone(a, IN_B[k], v > 50 ? 'red' : 'gray');
    });
    return IN_B.slice(0, n).join(' ');
  };
  S.push({
    level: 'pro', id: 'hik-incident', title: 'Incident: Claims Bounced After a Merger', pillar: 'Incident', file: 'incident.md',
    tag: 'An insurer merger sent only half the data to the national service; <b>matching counts</b> would have caught it before day one.',
    code: inCode.join('\n'),
    html:
      svg(wire('hic4i-w0', 'M 174 66 L 340 66', {})) +
      node('hic4i-old', 20, 30, 154, 72, 'gray', '<b>Kaede Foods society</b><small>old insurer number</small>') +
      node('hic4i-new', 340, 30, 160, 72, 'blue', '<b>Sakura Systems society</b><small>new insurer number</small>') +
      tag('hic4i-merge', 186, 34, 142, 'purple', f('<b>1 April</b> · {0} people move', num(IN_ALLP))) +
      I('hic4i-bl', 30, 196, '“No record” answers for moved people, 1–7 April', { w: 470, cls: 'hic1-cap hidden' }) +
      IN_B.map(function (id, k) { return I(id, 30 + k * 66, 372, '', { w: 52, h: 0, cls: 'hic1-bar gray hic4-col hidden' }); }).join('') +
      card('hic4i-why', 20, 20, 480, 'red', hd('Root cause') + fld('Upload job sent', f('{0} members', num(IN.mem))) + fld('Left out', f('{0} dependants', num(IN.dep)))) +
      card('hic4i-rec', 20, 20, 240, 'red', '') +
      card('hic4i-tri', 270, 20, 230, 'amber', hd('Triage') + fld('Who', 'dependants') + fld('Since', '1 April')) +
      card('hic4i-msg', 20, 20, 480, 'blue', hd('Tell people') + '<small class="hic1-cap">' + 'Clinics: use the new insurer number; members: your cover never stopped' + '</small>') +
      card('hic4i-clm', 20, 20, 480, 'amber', hd('Claims clean-up') + fld('April claims to the old number', IN.oldClaims) + fld('Outcome', 'returned, then billed to the new insurer')) +
      card('hic4i-prev', 20, 20, 480, 'green', hd('Prevention') + fld('Before go-live', 'dry run with full counts') + fld('Every night', 'reconcile counts') + fld('Monitoring', 'alert on “no record” spikes')) +
      sidebox('hic4i-side') +
      moral('hic4i-moral', 'Every eligibility change needs counts that match on both sides'),
    steps: [
      { line: inAt('# The change (fictional)', '- 1 April: Kaede Foods society merges into Sakura Systems society', '- 2,400 members and 1,600 dependants move to a new insurer number'), say: f('On <b>1 April</b>, the fictional Kaede Foods society merges into Sakura Systems’ society. {0} members and {1} dependants get a <b>new insurer number</b>.', num(IN.mem), num(IN.dep)), run: function (a) {
        side(a, 'hic4i-side', 'A routine change', ['Society mergers happen when costs rise.', 'For members, cover should simply continue.', 'You are on the insurer’s IT team.']);
        inBars(a, 0); paint(a, IN_ALL, 'hic4i-old hic4i-new hic4i-merge hic4i-side'); wires(a, IN_W, 'hic4i-w0');
      }, wait: 4000 },
      { line: inAt('# What went wrong', '- 2–4 April: clinics see “no record” for many moved people'), say: f('From 2 April, clinics’ online checks answer “<b>no record</b>” for many moved people, up to {0} a day. Phone calls pour in.', IN_PEAK), run: function (a) {
        side(a, 'hic4i-side', 'The symptom', ['Patients asked to pay in full or to show other proof.', 'Clinics unsure which insurer to bill.', 'The help desk is the first to know.']);
        var on = inBars(a, 4); paint(a, IN_ALL, 'hic4i-old hic4i-new hic4i-merge hic4i-bl hic4i-side ' + on); wires(a, IN_W, 'hic4i-w0');
      }, wait: 4000 },
      { line: inAt('# Response', '- Triage: who is hit, since when, how many'), say: 'Triage first: <b>who</b> is hit, <b>since when</b>, <b>how many</b>. Every “no record” case is a dependant; members are fine.', run: function (a) {
        side(a, 'hic4i-side', 'Triage', ['Pull the failed checks by person type.', 'A clear pattern points to one cause.', 'Open an incident and name a lead.']);
        inRec(a, false);
        var on = inBars(a, 4); paint(a, IN_ALL, 'hic4i-rec hic4i-tri hic4i-bl hic4i-side ' + on); wires(a, IN_W, '');
      }, wait: 4000 },
      { line: inAt('- The upload job sent members only, not dependants'), say: f('Root cause: the merger’s upload job sent the <b>{0} members only</b>. The {1} dependants never reached the national service.', num(IN.mem), num(IN.dep)), run: function (a) {
        side(a, 'hic4i-side', 'Why', ['The job was copied from a members-only report.', 'Tests used a small sample with no dependants.', 'No one compared total counts.']);
        var on = inBars(a, 4); paint(a, IN_ALL, 'hic4i-why hic4i-bl hic4i-side ' + on); wires(a, IN_W, '');
      }, wait: 4000 },
      { line: inAt('- Fix: upload the 1,600 dependants; check that counts match'), say: f('Fix: upload the {0} dependants, then <b>reconcile</b>: {1} people in our system, {1} in the national service. The gap is zero.', num(IN.dep), num(IN_ALLP)), run: function (a) {
        side(a, 'hic4i-side', 'Fix and prove it', ['Fixing is not enough: show the counts match.', '“No record” answers drop the next day.']);
        inRec(a, true);
        var on = inBars(a, 7); paint(a, IN_ALL, 'hic4i-rec hic4i-tri hic4i-bl hic4i-side ' + on); wires(a, IN_W, '');
      }, wait: 4200 },
      { line: inAt('- Tell clinics and members what to do and which number to use'), say: 'Tell people: clinics get the <b>new insurer number</b>; members hear that their cover <b>never stopped</b> and how to claim back anything they paid in full.', run: function (a) {
        side(a, 'hic4i-side', 'Communication', ['Short, plain, in Japanese.', 'One page on the website, one letter to members.', 'Help-desk script with the same words.']);
        var on = inBars(a, 7); paint(a, IN_ALL, 'hic4i-msg hic4i-bl hic4i-side ' + on); wires(a, IN_W, '');
      }, wait: 4000 },
      { line: inAt('- April claims sent to the old number come back; bill the new one'), say: f('The tail: in May, <b>{0}</b> April claims were sent to the old number. They are returned in June and billed again to the new insurer.', IN.oldClaims), run: function (a) {
        side(a, 'hic4i-side', 'Incidents have tails', ['Claims arrive a month after care.', 'Track them until the last one is paid.', 'Warn the review bodies in advance.']);
        var on = inBars(a, 7); paint(a, IN_ALL, 'hic4i-clm hic4i-bl hic4i-side ' + on); wires(a, IN_W, '');
      }, wait: 4000 },
      { line: inAt('# Prevention', '- Dry run with full counts before the go-live date', '- Reconcile every night: our people = people in the national service'), say: 'Prevention: a <b>dry run with full counts</b> before go-live, and a <b>nightly reconciliation</b> of our people against the national service.', run: function (a) {
        side(a, 'hic4i-side', 'Blameless review', ['Fix the process, not the person.', 'Add dependants to every test set.', 'Counts are the cheapest test there is.']);
        var on = inBars(a, 7); paint(a, IN_ALL, 'hic4i-prev hic4i-bl hic4i-side ' + on); wires(a, IN_W, '');
      }, wait: 4000 },
      { line: inAt('- Alert when “no record” answers jump'), say: f('And <b>monitoring</b>: a normal day has about {0} “no record” answers. An alert at, say, 30 would have fired on the morning of 2 April.', IN_DAY[0]), run: function (a) {
        side(a, 'hic4i-side', 'Detect early', ['Watch the signal users feel, not only job logs.', 'Alert the on-call person, not a shared inbox.']);
        var on = inBars(a, 7); paint(a, IN_ALL, 'hic4i-prev hic4i-bl hic4i-side ' + on); wires(a, IN_W, '');
        a.flash('hic4i-b1');
      }, wait: 4000 },
      { line: inAt('# Takeaway', '- Every eligibility change needs counts that match on both sides'), say: 'Eligibility is the foundation of every claim. Any change to it needs <b>counts that match on both sides</b>, before and after go-live.', run: function (a) {
        side(a, 'hic4i-side', 'Remember', ['Triage: who, since when, how many.', 'Fix, reconcile, communicate, clean up claims.', 'Dry run, nightly counts, alerts.']);
        inRec(a, true);
        var on = inBars(a, 7); paint(a, IN_ALL, 'hic4i-old hic4i-new hic4i-merge hic4i-bl hic4i-side hic4i-moral ' + on); wires(a, IN_W, 'hic4i-w0');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hik-case-returns': {
      facts: [
        ['返戻率', 'Return rate: returned claims ÷ claims sent; say whether by count or amount.'],
        ['Pareto analysis', 'Sort causes by size; the few biggest usually explain most of the problem.'],
        ['Root cause', 'The process step that produces the error, found by asking “why” repeatedly.'],
        ['Pre-check (事前点検)', 'Checking claims with rules before sending them by the 10th.']
      ],
      pitfalls: [
        'Fixing returned claims one by one and never removing the cause.',
        'Setting a goal without a baseline measured the same way.',
        'Making the consultant the owner of fixes: owners must be inside the client.'
      ],
      uses: [
        'Hospital revenue-cycle projects.',
        'Vendor pre-sales: show the client its own return causes.',
        'Monthly management reports on claims quality.'
      ],
      interview: [
        { q: 'A hospital has a 3% return rate. Where do you start?', a: 'Measure a baseline by cause from the return notices, sort the causes, confirm the labels with a sample, and fix the biggest causes at their root, with owners and a weekly review.' },
        { q: 'How do you show the project’s value?', a: 'In claims and in yen: returns per month before and after, the amount paid late each month, and staff hours saved on rework.' }
      ]
    },
    'hik-japan-market': {
      facts: [
        ['国民医療費', 'National medical care expenditure: over ¥45 trillion a year in recent years.'],
        ['診療報酬改定', 'Fee schedule revision, every two years; every claims system must update.'],
        ['先進医療', 'Advanced medical care: the technical fee is not covered by public insurance; private riders often pay it.'],
        ['医療DX', 'The government’s healthcare digital programme: online checks, e-prescriptions, shared records.']
      ],
      pitfalls: [
        'Sizing a product as a share of all healthcare spending instead of counting real buyers.',
        'Ignoring the fee revision calendar when planning a launch or a project.',
        'Selling private cover as a replacement for public insurance: it only adds to it.'
      ],
      uses: [
        'Vendors plan products and staffing around fee revisions and digital deadlines.',
        'Consultants size niches for insurers and IT firms.',
        'Private insurers design products around what the public plan leaves.'
      ],
      interview: [
        { q: 'Why is the fee revision important for IT vendors?', a: 'Every claims computer and many hospital systems must update at the same time, on a fixed schedule. It is a regular source of work and of risk.' },
        { q: 'Size a product for clinics.', a: 'Count the clinics that would really buy it, multiply by a price based on the value delivered, then assume a realistic first-year share; check it against sales capacity.' }
      ]
    },
    'hik-incident': {
      facts: [
        ['合併', 'Merger of insurers: members move to a new insurer number; cover continues.'],
        ['Reconciliation', 'Comparing counts or records between two systems until they match.'],
        ['Dry run', 'A full rehearsal of a data change with real volumes before go-live.'],
        ['Blameless review', 'A post-incident review that fixes the process instead of blaming a person.']
      ],
      pitfalls: [
        'Testing with a small sample that misses a whole group (here: dependants).',
        'Monitoring only job success, not the result users see.',
        'Closing the incident before the claim tail is cleaned up.'
      ],
      uses: [
        'Insurer IT teams running mergers, system moves and yearly updates.',
        'Help desks spotting patterns in calls.',
        'Vendors adding reconciliation reports to eligibility interfaces.'
      ],
      interview: [
        { q: 'Clinics report “no record” for some of your members. What do you do first?', a: 'Triage: who is affected, since when and how many. Look for a pattern (here: only dependants), open an incident with a lead, then fix, reconcile counts and communicate.' },
        { q: 'What one control would have prevented this?', a: 'Matching total counts between our eligibility system and the national service, in a dry run before go-live and every night after.' }
      ]
    }
  });
})();
