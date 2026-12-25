/* Health Insurance & Claims track: Advanced lessons (level 'adv'): claim review and red flags, the digital shift
 * (My Number card, online checks, e-prescriptions) and AI in claims and data health, with their risks.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by exact text
 * (finder throws if a line is missing). Every step paints its full end state, so a deep link or a jump lands
 * on the same picture as playback. Every number on stage comes from the fixed data in the file, with checks
 * that throw if it drifts. Classes reuse the shared hic1- look (core.css); ids and own classes start with hic3.
 * People, companies and figures are fictional examples. Japan rules in outline, as of 2026.
 * General education, not legal, medical or financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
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

  /* ======================= 1. Claim review: rules, returns and red flags ======================= */
  var rvCode = [
    '# Four kinds of check',
    '- Format and eligibility: is the claim complete, the patient insured?',
    '- Medical rules: do the diagnoses support each item?',
    '- 突合: the clinic’s claim matched with the pharmacy’s claim',
    '- 縦覧: the same patient across several months',
    '',
    '# A month at a review office (fictional)',
    '- 10,000 claims in; computer checks flag 600',
    '- People review the 600: 420 pass, 120 reduced, 60 returned',
    '',
    '# Red flags',
    '- The same test billed twice, or far too often',
    '- Items with no diagnosis that supports them',
    '- A pattern far from similar clinics',
    '',
    '# Errors versus fraud',
    '- Most problems are mistakes; fraud is rare but costly',
    '- Regional health bureaus (地方厚生局) can guide and audit providers',
    '',
    '# Takeaway',
    '- Computers sort, people judge, and patterns show what one claim hides'
  ];
  var rvAt = finder('review', rvCode);
  var RV = { inN: 10000, flag: 600, pass2: 420, red: 120, ret: 60 };
  var RV_AUTO = RV.inN - RV.flag;
  if (RV.pass2 + RV.red + RV.ret !== RV.flag || RV_AUTO !== 9400 || pct(RV.red, RV.inN) !== 1.2 || pct(RV.ret, RV.inN) !== 0.6) throw new Error('review: data');
  /* one clinic vs its peers: share of visits with test T (%) */
  var RV_PEER = [['Peer median', 12, 'gray'], ['Peer top 10%', 19, 'blue'], ['Clinic K', 46, 'red']];
  if (RV_PEER[2][1] / RV_PEER[0][1] < 3.8) throw new Error('review: peers');
  var RV_C = ids('hic3r-c', 4);
  var RV_W = ids('hic3r-w', 5);
  var RV_P = ids('hic3r-p', 3);
  var RV_ALL = RV_C.concat(RV_P, ['hic3r-in', 'hic3r-auto', 'hic3r-flag', 'hic3r-ok', 'hic3r-red', 'hic3r-ret', 'hic3r-dup', 'hic3r-pl', 'hic3r-aud', 'hic3r-side', 'hic3r-moral']);
  var RV_CHK = [['Format · eligibility', 'blue'], ['Medical rules', 'purple'], ['突合 · matching', 'green'], ['縦覧 · months', 'amber']];
  S.push({
    level: 'adv', id: 'hik-review', title: 'Claim Review: Rules, Returns and Red Flags', pillar: 'Control', file: 'review.md',
    tag: 'Computers check every claim, <b>people judge the flagged ones</b>, and patterns across claims catch what one claim hides.',
    code: rvCode.join('\n'),
    html:
      svg(wire('hic3r-w0', 'M 150 132 L 196 92', {}) + wire('hic3r-w1', 'M 150 160 L 196 196', {}) +
        wire('hic3r-w2', 'M 336 196 L 372 150', {}) + wire('hic3r-w3', 'M 336 206 L 372 214', {}) + wire('hic3r-w4', 'M 336 216 L 372 278', {})) +
      RV_CHK.map(function (c, k) { return tag(RV_C[k], 20 + k * 122, 14, 114, c[1], c[0]); }).join('') +
      node('hic3r-in', 20, 110, 130, 76, 'gray', '<b>' + num(RV.inN) + '</b><small>claims in</small>') +
      node('hic3r-auto', 196, 60, 140, 64, 'green', '<b>' + num(RV_AUTO) + '</b><small>pass the computer</small>') +
      node('hic3r-flag', 196, 168, 140, 64, 'amber', '<b>' + num(RV.flag) + '</b><small>flagged for people</small>') +
      node('hic3r-ok', 372, 124, 140, 50, 'green', '<b>' + RV.pass2 + '</b><small>pass after review</small>') +
      node('hic3r-red', 372, 188, 140, 50, 'red', '<b>' + RV.red + '</b><small>reduced · 査定</small>') +
      node('hic3r-ret', 372, 252, 140, 50, 'amber', '<b>' + RV.ret + '</b><small>returned · 返戻</small>') +
      card('hic3r-dup', 20, 250, 316, 'red', hd('Red flags in one claim') +
        fld('Test billed twice', 'same day') + fld('Item', 'no supporting diagnosis')) +
      I('hic3r-pl', 20, 76, 'Share of visits with test T (fictional)', { w: 480, cls: 'hic1-cap hidden' }) +
      RV_PEER.map(function (p, k) {
        return I(RV_P[k], 20, 104 + k * 56, f('{0} · {1}%', p[0], p[1]), { w: Math.round(p[1] * 9), h: 40, cls: 'hic1-bar ' + p[2] + ' hic3-lbar hidden' });
      }).join('') +
      card('hic3r-aud', 20, 290, 480, 'purple', hd('Errors versus fraud') +
        fld('Most problems', 'mistakes: fix and teach') + fld('Rare', 'fraud: audit, recover, cancel')) +
      sidebox('hic3r-side') +
      moral('hic3r-moral', 'Computers sort, people judge, and patterns show what one claim hides'),
    steps: [
      { line: rvAt('# Four kinds of check', '- Format and eligibility: is the claim complete, the patient insured?'), say: 'Review starts with the basics: is the claim <b>complete</b>, and was the patient <b>insured</b> by this insurer that month?', run: function (a) {
        side(a, 'hic3r-side', 'Basic checks', ['Missing fields, wrong codes, wrong insurer number.', 'Most failures here end as a return (返戻).', 'Cheap to catch before sending.']);
        paint(a, RV_ALL, 'hic3r-c0 hic3r-side'); wires(a, RV_W, ''); mark(a, RV_C, 'hic3r-c0', 'hic1-hl');
      }, wait: 3600 },
      { line: rvAt('- Medical rules: do the diagnoses support each item?'), say: 'Next, <b>medical rules</b>: each test, drug and procedure must be backed by a diagnosis on the claim, within the allowed limits.', run: function (a) {
        side(a, 'hic3r-side', 'Medical rules', ['A drug needs a disease it is approved for.', 'Some tests are limited per month.', 'Failures here are often reduced (査定).']);
        paint(a, RV_ALL, 'hic3r-c0 hic3r-c1 hic3r-side'); wires(a, RV_W, ''); mark(a, RV_C, 'hic3r-c1', 'hic1-hl');
      }, wait: 3800 },
      { line: rvAt('- 突合: the clinic’s claim matched with the pharmacy’s claim', '- 縦覧: the same patient across several months'), say: 'Then two <b>cross-checks</b>: the clinic’s claim against the pharmacy’s (突合), and one patient’s claims across months (縦覧).', run: function (a) {
        side(a, 'hic3r-side', 'Patterns, not single claims', ['突合: a prescription must fit the clinic’s diagnoses.', '縦覧: a once-a-year test billed every month stands out.', 'Only visible when claims are joined.']);
        paint(a, RV_ALL, RV_C.join(' ') + ' hic3r-side'); wires(a, RV_W, ''); mark(a, RV_C, 'hic3r-c2 hic3r-c3', 'hic1-hl');
      }, wait: 4000 },
      { line: rvAt('# A month at a review office (fictional)', '- 10,000 claims in; computer checks flag 600'), say: f('A fictional review office gets {0} claims. Computer checks pass <b>{1}</b> and flag <b>{2}</b> for a person to look at.', num(RV.inN), num(RV_AUTO), num(RV.flag)), run: function (a) {
        side(a, 'hic3r-side', 'Computers sort', [f('{0}% of claims need a human.', pct(RV.flag, RV.inN)), 'Rules come from the fee schedule and past decisions.', 'Real review bodies handle millions of claims a month.']);
        paint(a, RV_ALL, 'hic3r-in hic3r-auto hic3r-flag hic3r-side'); wires(a, RV_W, 'hic3r-w0 hic3r-w1'); mark(a, RV_C, '', 'hic1-hl');
        a.send('hic3r-in', 'hic3r-flag', num(RV.flag));
      }, wait: 4000 },
      { line: rvAt('- People review the 600: 420 pass, 120 reduced, 60 returned'), say: f('Reviewers decide: <b>{0}</b> pass, <b>{1}</b> are reduced and <b>{2}</b> are returned. Doctors on review committees judge the medical questions.', RV.pass2, RV.red, RV.ret), run: function (a) {
        side(a, 'hic3r-side', 'People judge', [f('Reduced: {0}% of all claims.', pct(RV.red, RV.inN)), f('Returned: {0}%.', pct(RV.ret, RV.inN)), 'A flag is a question, not a verdict.']);
        paint(a, RV_ALL, 'hic3r-in hic3r-auto hic3r-flag hic3r-ok hic3r-red hic3r-ret hic3r-side'); wires(a, RV_W, RV_W.join(' ')); mark(a, RV_C, '', 'hic1-hl');
      }, wait: 4200 },
      { line: rvAt('# Red flags', '- The same test billed twice, or far too often', '- Items with no diagnosis that supports them'), say: 'Inside one claim, typical <b>red flags</b> are a test billed twice and items no diagnosis supports.', run: function (a) {
        side(a, 'hic3r-side', 'Single-claim flags', ['Duplicate lines from a copy-paste in the claims computer.', 'A diagnosis forgotten, not care that was wrong.', 'Usually a mistake: fix the process.']);
        paint(a, RV_ALL, 'hic3r-in hic3r-auto hic3r-flag hic3r-ok hic3r-red hic3r-ret hic3r-dup hic3r-side'); wires(a, RV_W, RV_W.join(' ')); mark(a, RV_C, '', 'hic1-hl');
        a.flash('hic3r-dup');
      }, wait: 3800 },
      { line: rvAt('- A pattern far from similar clinics'), say: f('Across many claims, <b>Clinic K</b> orders test T at {0}% of visits, while similar clinics sit near {1}%. One claim looks fine; the pattern does not.', RV_PEER[2][1], RV_PEER[0][1]), run: function (a) {
        side(a, 'hic3r-side', 'Peer comparison', ['Compare like with like: same specialty, similar patients.', 'An outlier may have a good reason, such as a special clinic.', 'Ask first, then decide.']);
        paint(a, RV_ALL, 'hic3r-pl hic3r-side ' + RV_P.join(' ')); wires(a, RV_W, ''); mark(a, RV_C, '', 'hic1-hl');
        a.flash('hic3r-p2');
      }, wait: 4200 },
      { line: rvAt('# Errors versus fraud', '- Most problems are mistakes; fraud is rare but costly'), say: 'Most problems are <b>mistakes</b>, fixed with better checks and training. <b>Fraud</b>, such as billing care never given, is rare but serious.', run: function (a) {
        side(a, 'hic3r-side', 'Know which one', ['Mistakes: feedback, training, system rules.', 'Fraud: evidence, recovery of money, legal steps.', 'Do not treat every outlier as a cheat.']);
        paint(a, RV_ALL, 'hic3r-pl hic3r-aud hic3r-side ' + RV_P.join(' ')); wires(a, RV_W, ''); mark(a, RV_C, '', 'hic1-hl');
      }, wait: 4000 },
      { line: rvAt('- Regional health bureaus (地方厚生局) can guide and audit providers'), say: 'Beyond claim review, the <b>regional health bureaus</b> can give guidance to providers and audit them, up to cancelling their right to bill insurance.', run: function (a) {
        side(a, 'hic3r-side', 'Guidance and audits', ['指導: education and review of records.', '監査: when there is serious doubt.', 'Insurers can also ask providers to repay.']);
        paint(a, RV_ALL, 'hic3r-pl hic3r-aud hic3r-side ' + RV_P.join(' ')); wires(a, RV_W, ''); mark(a, RV_C, '', 'hic1-hl');
        a.flash('hic3r-aud');
      }, wait: 4000 },
      { line: rvAt('# Takeaway', '- Computers sort, people judge, and patterns show what one claim hides'), say: 'Good review is a <b>funnel</b>: computers sort, people judge, and patterns across claims catch what a single claim hides.', run: function (a) {
        side(a, 'hic3r-side', 'Remember', ['Four checks: basics, rules, 突合, 縦覧.', 'Flagged ≠ wrong.', 'Most issues are mistakes; fix the process.']);
        paint(a, RV_ALL, RV_C.join(' ') + ' hic3r-in hic3r-auto hic3r-flag hic3r-ok hic3r-red hic3r-ret hic3r-side hic3r-moral'); wires(a, RV_W, RV_W.join(' ')); mark(a, RV_C, '', 'hic1-hl');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. The digital shift: My Number card, online checks, e-prescriptions ======================= */
  var dxCode = [
    '# Timeline (as of 2026)',
    '- Oct 2021: online eligibility checks start nationwide',
    '- Jan 2023: electronic prescriptions start',
    '- Apr 2023: most clinics must offer online checks',
    '- Dec 2024: new paper insurance cards stop being issued',
    '- Dec 2025: the last old paper cards expire',
    '- No card linked? The insurer sends a 資格確認書',
    '',
    '# What changes at the counter',
    '- Eligibility confirmed in seconds, so fewer returned claims',
    '- With consent: past drugs and check-ups shared with the doctor',
    '- The high-cost cap applies without a paper certificate',
    '',
    '# Risks to manage',
    '- 2023: records linked to the wrong person led to a nationwide check',
    '- Health data is 要配慮個人情報: consent and strict controls',
    '- Card readers and networks fail: keep a fallback',
    '',
    '# Aozora Clinic (fictional)',
    '- Eligibility returns fell from 12 to 4 per 1,000 claims',
    '',
    '# Takeaway',
    '- Digital eligibility cuts errors only if the data behind it is right'
  ];
  var dxAt = finder('digital', dxCode);
  /* [label, short text, x] */
  var DX_T = [['Oct 2021', 'Online checks'], ['Jan 2023', 'e-prescriptions'], ['Apr 2023', 'Clinics must offer'], ['Dec 2024', 'No new paper cards'], ['Dec 2025', 'Old cards expire']];
  var DX_D = ids('hic3d-t', 5);
  var DX_BEFORE = 12, DX_AFTER = 4, DX_PER = 1000;
  var DX_CUT = Math.round(100 * (DX_BEFORE - DX_AFTER) / DX_BEFORE);
  if (DX_T.length !== 5 || DX_CUT !== 67) throw new Error('digital: data');
  var DX_ALL = DX_D.concat(['hic3d-line', 'hic3d-doc', 'hic3d-pt', 'hic3d-rd', 'hic3d-svc', 'hic3d-g0', 'hic3d-g1', 'hic3d-g2', 'hic3d-bb', 'hic3d-ba', 'hic3d-bl', 'hic3d-r0', 'hic3d-r1', 'hic3d-r2', 'hic3d-side', 'hic3d-moral']);
  var DX_W = ['hic3d-w0', 'hic3d-w1'];
  S.push({
    level: 'adv', id: 'hik-digital', title: 'The Digital Shift: My Number Card and Online Checks', pillar: 'Digital', file: 'digital.md',
    tag: 'Japan moved insurance cards onto the <b>My Number card</b>: faster checks and shared data, if the records behind them are right.',
    code: dxCode.join('\n'),
    html:
      svg(wire('hic3d-w0', 'M 138 200 L 186 200', {}) + wire('hic3d-w1', 'M 326 200 L 372 200', {})) +
      I('hic3d-line', 30, 172, '', { w: 470, h: 4, cls: 'hic3-line hidden' }) +
      DX_T.map(function (t, k) {
        return I(DX_D[k], 20 + k * 96, 120, '<b>' + t[0] + '</b><small>' + t[1] + '</small>', { w: 90, cls: 'hic3-dot hidden' });
      }).join('') +
      tag('hic3d-doc', 20, 270, 480, 'amber', '<b>資格確認書</b> · sent to people without a linked card, so no one loses cover') +
      node('hic3d-pt', 20, 166, 118, 70, 'blue', '<b>Patient</b><small>My Number card</small>') +
      node('hic3d-rd', 186, 166, 140, 70, 'blue', '<b>Clinic reader</b><small>face or PIN</small>') +
      node('hic3d-svc', 372, 166, 140, 70, 'purple', '<b>National service</b><small>eligibility · data</small>') +
      tag('hic3d-g0', 20, 256, 156, 'green', '<b>Insured today?</b> in seconds') +
      tag('hic3d-g1', 186, 256, 156, 'green', '<b>Past drugs</b> with consent') +
      tag('hic3d-g2', 352, 256, 156, 'green', '<b>Cap applied</b> at the desk') +
      I('hic3d-bl', 20, 168, f('Eligibility returns per {0} claims', num(DX_PER)), { w: 400, cls: 'hic1-cap hidden' }) +
      I('hic3d-bb', 20, 194, f('Before · {0}', DX_BEFORE), { w: DX_BEFORE * 30, h: 36, cls: 'hic1-bar red hidden' }) +
      I('hic3d-ba', 20, 240, f('After · {0}', DX_AFTER), { w: DX_AFTER * 30 + 40, h: 36, cls: 'hic1-bar green hidden' }) +
      card('hic3d-r0', 20, 160, 156, 'red', hd('Wrong links') + '<small class="hic1-cap">' + 'One person’s data on another’s card' + '</small>') +
      card('hic3d-r1', 186, 160, 156, 'purple', hd('Privacy') + '<small class="hic1-cap">' + 'Sensitive data: consent, access logs' + '</small>') +
      card('hic3d-r2', 352, 160, 156, 'amber', hd('Outages') + '<small class="hic1-cap">' + 'Reader or network down: fallback' + '</small>') +
      sidebox('hic3d-side') +
      moral('hic3d-moral', 'Digital eligibility cuts errors only if the data behind it is right'),
    steps: [
      { line: dxAt('# Timeline (as of 2026)', '- Oct 2021: online eligibility checks start nationwide'), say: 'In <b>October 2021</b>, online eligibility checks started nationwide: a clinic can ask, in seconds, who insures a patient today.', run: function (a) {
        side(a, 'hic3d-side', 'Online checks', ['Uses the My Number card’s chip, not the 12-digit number itself.', 'Insurers upload their members to a shared service.']);
        paint(a, DX_ALL, 'hic3d-line hic3d-t0 hic3d-side'); wires(a, DX_W, ''); mark(a, DX_D, 'hic3d-t0', 'hic1-hl');
      }, wait: 3800 },
      { line: dxAt('- Jan 2023: electronic prescriptions start', '- Apr 2023: most clinics must offer online checks'), say: 'In <b>2023</b>, electronic prescriptions began (January), and from April most clinics and pharmacies had to offer online checks.', run: function (a) {
        side(a, 'hic3d-side', '2023', ['電子処方箋: the prescription goes through a central service, not on paper.', 'The duty had some exceptions, such as clinics that do not bill online.']);
        paint(a, DX_ALL, 'hic3d-line hic3d-t0 hic3d-t1 hic3d-t2 hic3d-side'); wires(a, DX_W, ''); mark(a, DX_D, 'hic3d-t1 hic3d-t2', 'hic1-hl');
      }, wait: 4000 },
      { line: dxAt('- Dec 2024: new paper insurance cards stop being issued', '- Dec 2025: the last old paper cards expire'), say: 'From <b>December 2024</b> no new paper insurance cards were issued, and by <b>December 2025</b> the last old cards had expired.', run: function (a) {
        side(a, 'hic3d-side', 'Paper cards end', ['The My Number card registered for insurance (マイナ保険証) is now the normal way.', 'A big change for every clinic and insurer.']);
        paint(a, DX_ALL, 'hic3d-line hic3d-side ' + DX_D.join(' ')); wires(a, DX_W, ''); mark(a, DX_D, 'hic3d-t3 hic3d-t4', 'hic1-hl');
      }, wait: 4000 },
      { line: dxAt('- No card linked? The insurer sends a 資格確認書'), say: 'People without a linked card are not left out: their insurer sends a <b>資格確認書</b>, a document that proves their cover.', run: function (a) {
        side(a, 'hic3d-side', 'No one loses cover', ['Insurance does not depend on having the card.', 'The certificate shows insurer and member details.']);
        paint(a, DX_ALL, 'hic3d-line hic3d-doc hic3d-side ' + DX_D.join(' ')); wires(a, DX_W, ''); mark(a, DX_D, '', 'hic1-hl');
      }, wait: 3800 },
      { line: dxAt('# What changes at the counter', '- Eligibility confirmed in seconds, so fewer returned claims'), say: 'At the counter: the patient taps the card, confirms with <b>face or PIN</b>, and the reader asks the national service. The answer is current, not last year’s card.', run: function (a) {
        side(a, 'hic3d-side', 'Fewer surprises', ['A job change shows up once the new insurer uploads it.', 'The clinic bills the right insurer from day one.']);
        paint(a, DX_ALL, 'hic3d-pt hic3d-rd hic3d-svc hic3d-g0 hic3d-side'); wires(a, DX_W, DX_W.join(' ')); mark(a, DX_D, '', 'hic1-hl');
        a.send('hic3d-rd', 'hic3d-svc', 'Insured?');
      }, wait: 4000 },
      { line: dxAt('- With consent: past drugs and check-ups shared with the doctor', '- The high-cost cap applies without a paper certificate'), say: 'With the patient’s <b>consent</b>, the doctor can see past drugs and check-ups. The hospital also sees the income band, so the <b>high-cost cap</b> applies at once.', run: function (a) {
        side(a, 'hic3d-side', 'Better care, smaller bills', ['Fewer duplicate drugs and tests.', 'No need to apply for a limit certificate first.']);
        paint(a, DX_ALL, 'hic3d-pt hic3d-rd hic3d-svc hic3d-g0 hic3d-g1 hic3d-g2 hic3d-side'); wires(a, DX_W, DX_W.join(' ')); mark(a, DX_D, '', 'hic1-hl');
      }, wait: 4200 },
      { line: dxAt('# Aozora Clinic (fictional)', '- Eligibility returns fell from 12 to 4 per 1,000 claims'), say: f('At the fictional Aozora Clinic, claims returned for eligibility errors fell from <b>{0}</b> to <b>{1}</b> per {2}: a {3}% cut.', DX_BEFORE, DX_AFTER, num(DX_PER), DX_CUT), run: function (a) {
        side(a, 'hic3d-side', 'Measure it', ['Compare the same months, before and after.', 'Remaining returns: late uploads by insurers, other errors.']);
        paint(a, DX_ALL, 'hic3d-bl hic3d-bb hic3d-ba hic3d-side'); wires(a, DX_W, ''); mark(a, DX_D, '', 'hic1-hl');
      }, wait: 4000 },
      { line: dxAt('# Risks to manage', '- 2023: records linked to the wrong person led to a nationwide check'), say: 'Risks come with it. In <b>2023</b>, cases of insurance records linked to the <b>wrong person</b> came to light, and a nationwide check of the links followed.', run: function (a) {
        side(a, 'hic3d-side', 'Data quality', ['Causes included manual entry and matching on name and birthday only.', 'A wrong link can show someone else’s drugs.', 'Match on more than one key.']);
        paint(a, DX_ALL, 'hic3d-r0 hic3d-side'); wires(a, DX_W, ''); mark(a, DX_D, '', 'hic1-hl');
        a.flash('hic3d-r0');
      }, wait: 4200 },
      { line: dxAt('- Health data is 要配慮個人情報: consent and strict controls', '- Card readers and networks fail: keep a fallback'), say: 'Health data is <b>sensitive personal data</b> under Japan’s privacy law, and readers or networks can fail, so every clinic needs a <b>fallback</b>.', run: function (a) {
        side(a, 'hic3d-side', 'Controls', ['Consent before sharing, access logs, least access.', 'Fallback: the 資格確認書 or other proof, then check later.']);
        paint(a, DX_ALL, 'hic3d-r0 hic3d-r1 hic3d-r2 hic3d-side'); wires(a, DX_W, ''); mark(a, DX_D, '', 'hic1-hl');
      }, wait: 4000 },
      { line: dxAt('# Takeaway', '- Digital eligibility cuts errors only if the data behind it is right'), say: 'Digital checks make the counter faster and claims cleaner, but only if <b>the data behind the card is right</b>.', run: function (a) {
        side(a, 'hic3d-side', 'Remember', ['Paper cards are gone; the card or a 資格確認書 proves cover.', 'Benefits: current eligibility, shared data, cap at the desk.', 'Risks: wrong links, privacy, outages.']);
        paint(a, DX_ALL, 'hic3d-line hic3d-side hic3d-moral ' + DX_D.join(' ')); wires(a, DX_W, ''); mark(a, DX_D, '', 'hic1-hl');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. AI in claims and data health ======================= */
  var aiCode = [
    '# Where AI helps',
    '- Sorting claims: which ones need a human reviewer',
    '- Data health: who should get a check-up reminder or guidance',
    '- Reading paper forms and answering member questions',
    '',
    '# Testing a claim-flagging model (fictional)',
    '- 10,000 claims, 100 really wrong',
    '- The model flags 300 and catches 80 of the 100',
    '- Precision 27%: most flags are false alarms',
    '- Recall 80%: 20 wrong claims still slip through',
    '',
    '# Moving the threshold',
    '- Stricter: 120 flags, 60 caught; looser: 600 flags, 92 caught',
    '',
    '# Risks',
    '- Bias: a model trained on past reviews repeats their blind spots',
    '- Explain every flag in words a reviewer can check',
    '- Privacy: use the least data needed; health data needs consent',
    '',
    '# Takeaway',
    '- AI picks where people look; people still make the decision'
  ];
  var aiAt = finder('ai', aiCode);
  var AI = { n: 10000, bad: 100, flag: 300, tp: 80 };
  var AI_FP = AI.flag - AI.tp, AI_FN = AI.bad - AI.tp, AI_TN = AI.n - AI.flag - AI_FN;
  var AI_PREC = Math.round(100 * AI.tp / AI.flag), AI_REC = Math.round(100 * AI.tp / AI.bad);
  /* thresholds: [name, flags, caught] */
  var AI_TH = [['Stricter', 120, 60], ['Chosen', 300, 80], ['Looser', 600, 92]];
  var aiP = function (t) { return Math.round(100 * t[2] / t[1]); };
  var aiR = function (t) { return Math.round(100 * t[2] / AI.bad); };
  if (AI_FP !== 220 || AI_FN !== 20 || AI_TN !== 9680 || AI.tp + AI_FP + AI_FN + AI_TN !== AI.n || AI_PREC !== 27 || AI_REC !== 80 ||
    aiP(AI_TH[0]) !== 50 || aiP(AI_TH[2]) !== 15 || aiR(AI_TH[2]) !== 92 || AI_TH[1][1] !== AI.flag) throw new Error('ai: data');
  var AI_U = ids('hic3a-u', 3), AI_M = ids('hic3a-m', 4);
  var AI_ALL = AI_U.concat(AI_M, ['hic3a-data', 'hic3a-th', 'hic3a-ml', 'hic3a-pr', 'hic3a-rc', 'hic3a-k0', 'hic3a-k1', 'hic3a-k2', 'hic3a-hum', 'hic3a-side', 'hic3a-moral']);
  var AI_CELL = [
    [AI.tp, 'Flagged · really wrong', 'green'],
    [AI_FP, 'Flagged · fine (false alarm)', 'amber'],
    [AI_FN, 'Missed · really wrong', 'red'],
    [AI_TN, 'Not flagged · fine', 'gray']
  ];
  var aiTable = function (hl) {
    return hd('Threshold trade-off') + '<table class="hic1-tbl"><tr><th></th><th class="hic1-n">' + 'Flags' + '</th><th class="hic1-n">' + 'Caught' + '</th><th class="hic1-n">' + 'Precision' + '</th><th class="hic1-n">' + 'Recall' + '</th></tr>' +
      AI_TH.map(function (t, k) {
        return '<tr' + (k === hl ? ' class="hic1-hl"' : '') + '><td>' + t[0] + '</td><td class="hic1-n">' + t[1] + '</td><td class="hic1-n">' + t[2] + '</td><td class="hic1-n">' + aiP(t) + '%</td><td class="hic1-n">' + aiR(t) + '%</td></tr>';
      }).join('') + '</table>';
  };
  S.push({
    level: 'adv', id: 'hik-ai', title: 'AI in Claims and Data Health', pillar: 'AI', file: 'ai.md',
    tag: 'AI can decide <b>where reviewers and health staff look first</b>; precision, recall, bias and privacy decide if it helps.',
    code: aiCode.join('\n'),
    html:
      node('hic3a-u0', 20, 30, 150, 90, 'purple', '<b>Claim sorting</b><i>Which claims need a person?</i>') +
      node('hic3a-u1', 186, 30, 150, 90, 'green', '<b>Data health</b><i>Who gets a reminder first?</i>') +
      node('hic3a-u2', 352, 30, 150, 90, 'blue', '<b>Forms and questions</b><i>Read forms, answer members</i>') +
      card('hic3a-data', 20, 20, 480, 'gray', hd('Test set (fictional)') + fld('Claims', num(AI.n)) + fld('Really wrong (found by reviewers)', AI.bad)) +
      I('hic3a-ml', 20, 140, 'What the model did', { w: 300, cls: 'hic1-cap hidden' }) +
      AI_CELL.map(function (c, k) {
        return node(AI_M[k], 20 + (k % 2) * 160, 162 + Math.floor(k / 2) * 86, 150, 76, c[2], '<span class="hic1-big">' + num(c[0]) + '</span><small>' + c[1] + '</small>');
      }).join('') +
      card('hic3a-pr', 344, 162, 156, 'amber', hd('Precision') + '<div class="hic1-big">' + AI_PREC + '%</div><small class="hic1-cap">' + f('{0} ÷ {1} flags', AI.tp, AI.flag) + '</small>') +
      card('hic3a-rc', 344, 262, 156, 'red', hd('Recall') + '<div class="hic1-big">' + AI_REC + '%</div><small class="hic1-cap">' + f('{0} ÷ {1} wrong', AI.tp, AI.bad) + '</small>') +
      card('hic3a-th', 20, 140, 480, 'blue', '') +
      card('hic3a-k0', 20, 150, 156, 'red', hd('Bias') + '<small class="hic1-cap">' + 'Learns past reviewers’ blind spots' + '</small>') +
      card('hic3a-k1', 186, 150, 156, 'purple', hd('Explain') + '<small class="hic1-cap">' + 'Every flag gives a reason a person can check' + '</small>') +
      card('hic3a-k2', 352, 150, 156, 'amber', hd('Privacy') + '<small class="hic1-cap">' + 'Least data, consent, access logs' + '</small>') +
      tag('hic3a-hum', 20, 300, 488, 'green', '<b>Human in the loop</b> · the model ranks; a reviewer decides and can overrule') +
      sidebox('hic3a-side') +
      moral('hic3a-moral', 'AI picks where people look; people still make the decision'),
    steps: [
      { line: aiAt('# Where AI helps', '- Sorting claims: which ones need a human reviewer'), say: 'The clearest use of AI in claims is <b>sorting</b>: ranking which claims a human reviewer should see first.', run: function (a) {
        side(a, 'hic3a-side', 'Sorting', ['Rules catch known errors; models score unusual ones.', 'Review bodies in Japan use computer checks to decide which claims people review.']);
        paint(a, AI_ALL, 'hic3a-u0 hic3a-side'); mark(a, AI_U, 'hic3a-u0', 'hic1-hl');
      }, wait: 3600 },
      { line: aiAt('- Data health: who should get a check-up reminder or guidance', '- Reading paper forms and answering member questions'), say: 'Insurers also use models for <b>data health</b> (who to remind or guide first) and for reading forms and answering member questions.', run: function (a) {
        side(a, 'hic3a-side', 'Data health', ['Insurers write data health plans (データヘルス計画).', 'A model can rank members by risk from claims and check-ups.', 'Staff time is the scarce resource.']);
        paint(a, AI_ALL, AI_U.join(' ') + ' hic3a-side'); mark(a, AI_U, 'hic3a-u1 hic3a-u2', 'hic1-hl');
      }, wait: 4000 },
      { line: aiAt('# Testing a claim-flagging model (fictional)', '- 10,000 claims, 100 really wrong'), say: f('Test a fictional claim-flagging model on {0} past claims, of which reviewers found <b>{1}</b> really wrong.', num(AI.n), AI.bad), run: function (a) {
        side(a, 'hic3a-side', 'Test on past data', ['Use claims the model never saw in training.', 'The “truth” is past reviewers’ decisions, which can be wrong too.']);
        paint(a, AI_ALL, 'hic3a-data hic3a-side'); mark(a, AI_U, '', 'hic1-hl');
      }, wait: 3600 },
      { line: aiAt('- The model flags 300 and catches 80 of the 100'), say: f('The model flags <b>{0}</b> claims. {1} of them are really wrong; {2} are false alarms; {3} wrong claims are missed.', AI.flag, AI.tp, AI_FP, AI_FN), run: function (a) {
        side(a, 'hic3a-side', 'Four boxes', ['Caught, false alarm, missed, correctly passed.', 'Every model makes both kinds of error.']);
        paint(a, AI_ALL, 'hic3a-data hic3a-ml hic3a-side ' + AI_M.join(' ')); mark(a, AI_U, '', 'hic1-hl');
      }, wait: 4000 },
      { line: aiAt('- Precision 27%: most flags are false alarms'), say: f('<b>Precision</b> = caught ÷ flagged = {0} ÷ {1} = <b>{2}%</b>. Most flags waste a reviewer’s time.', AI.tp, AI.flag, AI_PREC), run: function (a) {
        side(a, 'hic3a-side', 'Precision', ['Matters when reviewers are few.', 'Still far better than checking claims at random (1%).']);
        paint(a, AI_ALL, 'hic3a-data hic3a-ml hic3a-pr hic3a-side ' + AI_M.join(' ')); mark(a, AI_U, '', 'hic1-hl');
      }, wait: 4000 },
      { line: aiAt('- Recall 80%: 20 wrong claims still slip through'), say: f('<b>Recall</b> = caught ÷ really wrong = {0} ÷ {1} = <b>{2}%</b>. {3} wrong claims still get paid.', AI.tp, AI.bad, AI_REC, AI_FN), run: function (a) {
        side(a, 'hic3a-side', 'Recall', ['Matters when a miss is costly.', 'Precision and recall pull against each other.']);
        paint(a, AI_ALL, 'hic3a-data hic3a-ml hic3a-pr hic3a-rc hic3a-side ' + AI_M.join(' ')); mark(a, AI_U, '', 'hic1-hl');
      }, wait: 4000 },
      { line: aiAt('# Moving the threshold', '- Stricter: 120 flags, 60 caught; looser: 600 flags, 92 caught'), say: f('Move the threshold: <b>stricter</b> gives {0}% precision but {1}% recall; <b>looser</b> catches {2}% but only {3}% of flags are real.', aiP(AI_TH[0]), aiR(AI_TH[0]), aiR(AI_TH[2]), aiP(AI_TH[2])), run: function (a) {
        a.text('hic3a-th', aiTable(1));
        side(a, 'hic3a-side', 'Choose with the business', ['How many claims can reviewers handle a month?', 'What does one missed wrong claim cost?', 'Pick the threshold from those, not from the model.']);
        paint(a, AI_ALL, 'hic3a-data hic3a-th hic3a-side'); mark(a, AI_U, '', 'hic1-hl');
      }, wait: 4400 },
      { line: aiAt('# Risks', '- Bias: a model trained on past reviews repeats their blind spots', '- Explain every flag in words a reviewer can check'), say: 'Two model risks: <b>bias</b> (it learns what past reviewers chose to look at) and <b>opaque flags</b>. Every flag needs a reason a person can check.', run: function (a) {
        side(a, 'hic3a-side', 'Fair and clear', ['Watch flag rates by clinic type and region.', 'Show the reason: “test billed 3× peer rate”.', 'A clinic must be able to answer a decision.']);
        paint(a, AI_ALL, 'hic3a-k0 hic3a-k1 hic3a-side'); mark(a, AI_U, '', 'hic1-hl');
      }, wait: 4200 },
      { line: aiAt('- Privacy: use the least data needed; health data needs consent'), say: 'And <b>privacy</b>: claims are sensitive data. Use the least data the task needs, control access and log it, and respect consent rules.', run: function (a) {
        side(a, 'hic3a-side', 'Privacy', ['Check purpose and consent under Japan’s privacy law (APPI).', 'Remove names where the model does not need them.', 'Keep data inside approved systems.']);
        paint(a, AI_ALL, 'hic3a-k0 hic3a-k1 hic3a-k2 hic3a-hum hic3a-side'); mark(a, AI_U, '', 'hic1-hl');
      }, wait: 4000 },
      { line: aiAt('# Takeaway', '- AI picks where people look; people still make the decision'), say: 'Used well, AI <b>points people to the right claims and members</b>. A person still decides, explains and can overrule.', run: function (a) {
        side(a, 'hic3a-side', 'Remember', ['Uses: sorting, data health, forms.', 'Measure precision and recall; pick the threshold with the business.', 'Bias, explanations, privacy, human in the loop.']);
        paint(a, AI_ALL, AI_U.join(' ') + ' hic3a-hum hic3a-side hic3a-moral'); mark(a, AI_U, '', 'hic1-hl');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hik-review': {
      facts: [
        ['審査', 'Claim review by the review bodies: computer checks, then staff and doctors on review committees.'],
        ['突合点検', 'Matching a clinic’s claim with the pharmacy claim made from its prescription.'],
        ['縦覧点検', 'Checking one patient’s claims across several months for items with time limits.'],
        ['返戻 / 査定 / 再審査', 'Return for correction, reduction of items, and re-review on request.'],
        ['指導・監査', 'Guidance and audits of insured providers by the regional health bureaus (地方厚生局).']
      ],
      pitfalls: [
        'Treating every flagged claim as wrong: a flag only asks a question.',
        'Judging one clinic against all clinics instead of similar ones.',
        'Fixing returned claims one by one without fixing the cause in the claims computer.'
      ],
      uses: [
        'Clinics run the same kinds of checks before sending claims.',
        'Insurers add their own 縦覧 checks and request re-reviews.',
        'Analysts build peer-comparison reports for outlier clinics.'
      ],
      interview: [
        { q: 'Why are 突合 and 縦覧 checks powerful?', a: 'They join claims that look fine alone: a prescription that does not fit the clinic’s diagnoses, or a test with a yearly limit billed every month. Patterns show what one claim hides.' },
        { q: 'A clinic orders a test four times as often as its peers. Is it fraud?', a: 'Not necessarily. Compare with truly similar clinics, ask for the reason (it may treat a special group of patients), and look at the records before deciding. Most outliers are mistakes or explainable.' }
      ]
    },
    'hik-digital': {
      facts: [
        ['マイナ保険証', 'A My Number card registered for use as a health insurance card.'],
        ['オンライン資格確認', 'Online eligibility check; started nationwide in October 2021, a duty for most providers from April 2023.'],
        ['電子処方箋', 'Electronic prescriptions through a central service, from January 2023.'],
        ['資格確認書', 'A certificate of eligibility the insurer sends to people who cannot use a linked card.'],
        ['要配慮個人情報', 'Sensitive personal data under the APPI, which includes medical history.']
      ],
      pitfalls: [
        'Thinking the card holds medical records: it is a key; the data sits in national services.',
        'Matching people on name and birthday only: it caused wrong links.',
        'Having no fallback when the reader or network fails.'
      ],
      uses: [
        'Clinic receptions confirm eligibility at every visit.',
        'Insurers upload joiners and leavers quickly and run link checks.',
        'Doctors and pharmacists see past drugs (with consent) to avoid duplicates.'
      ],
      interview: [
        { q: 'How does the My Number card reduce returned claims?', a: 'The clinic gets the current insurer from a live check instead of reading an old paper card, so claims go to the right insurer, as long as the insurer has uploaded the change.' },
        { q: 'What went wrong with wrong links in 2023, and what is the lesson?', a: 'Some insurance records were linked to the wrong person, partly through manual entry and weak matching. The lesson: match on several keys, check data quality, and treat linking as a controlled process.' }
      ]
    },
    'hik-ai': {
      facts: [
        ['Precision', 'Caught ÷ flagged: how many flags are real.'],
        ['Recall', 'Caught ÷ really wrong: how many wrong claims the model finds.'],
        ['Threshold', 'The score above which a claim is flagged; trades precision for recall.'],
        ['データヘルス計画', 'Data health plan: insurers plan health programmes from claims and check-up data.'],
        ['Human in the loop', 'People review the model’s output and make the decision.']
      ],
      pitfalls: [
        'Reporting accuracy only: with 1% wrong claims, flagging nothing is 99% “accurate”.',
        'Training on past review decisions and calling them the truth.',
        'Letting a model reduce payments with no reason a person can check.'
      ],
      uses: [
        'Ranking claims for reviewers.',
        'Choosing which members get check-up reminders or guidance first.',
        'Reading paper forms and drafting replies to member questions, checked by staff.'
      ],
      interview: [
        { q: 'The model has 27% precision. Is it useless?', a: 'No. If about 1% of claims are wrong, random checking gives 1% precision; 27% means reviewers find wrong claims far faster. Whether it is good enough depends on reviewer capacity and the cost of misses.' },
        { q: 'How do you choose the threshold?', a: 'From the business: how many flags reviewers can handle, and the cost of a missed wrong claim versus a wasted review. Show the trade-off table and agree it with the owners.' }
      ]
    }
  });
})();
