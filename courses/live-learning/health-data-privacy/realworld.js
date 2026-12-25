/* Healthcare Data & Privacy track: Real-world lessons (level 'pro'):
 * a client case (a hospital group shares data with a pharma company), the Japan market (medical DX and the
 * My Number card), and running a privacy impact assessment (the track's mini project in action).
 * Stage is 800 x 450 px. NOTES panel; steps point at note lines by short keys (notes() below).
 * Every step paints its full end state. Every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. Shared stage kit: core.css (hdp-*); this level: hdp4-* (realworld.css).
 * People, companies and figures are fictional examples. General education, not legal advice; facts as of 2026. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var o = []; for (var k = 0; k < n; k++) o.push(k); return o; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* fill {name} placeholders, so every sentence stays one translatable string */
  var fmt = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : m; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="hdp-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var side = function (id, y, w) { return I(id, 800 - 16 - (w || 288), y || 16, '', { w: w || 288, cls: 'card gray hdp-side hidden' }); };
  var tag = function (id, x, y, text, t, w) { return I(id, x, y, text, { w: w, cls: 'hdp-tag ' + (t || 'gray') + ' hidden' }); };
  var node = function (id, x, y, w, ico, title, sub, t, h) {
    return I(id, x, y, '<i class="hdp-ico">' + ico + '</i><b id="' + id + '-b">' + title + '</b>' + (sub !== undefined ? '<small id="' + id + '-s">' + sub + '</small>' : ''),
      { w: w, h: h, cls: 'card hdp-node ' + (t || 'gray') + ' hidden' });
  };
  /* a table: widths[] per column, head[] and rows[][]; cell ids <id>-<row>-<col>, header <id>-h-<col>, row <id>-r<row> */
  var table = function (id, x, y, widths, head, rows) {
    var w = sum(widths) + 3;
    var cell = function (rid, k, v) { return '<span id="' + rid + '-' + k + '" style="width:' + widths[k] + 'px">' + v + '</span>'; };
    return I(id, x, y, '<div class="hdp-tr hdp-th" id="' + id + '-rh">' + head.map(function (v, k) { return cell(id + '-h', k, v); }).join('') + '</div>' +
      rows.map(function (r, i) { return '<div class="hdp-tr" id="' + id + '-r' + i + '">' + r.map(function (v, k) { return cell(id + '-' + i, k, v); }).join('') + '</div>'; }).join(''),
      { w: w, cls: 'hdp-tbl hidden' });
  };
  /* notes panel: rows of [key, text]; at('key', ...) -> line index (or array) */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var list = function (v) { return Array.isArray(v) ? v : v.split(/\s+/).filter(Boolean); };
  /* show exactly the ids in `on` among `all` */
  var paint = function (a, all, on) {
    var keep = {}, o = list(on);
    o.forEach(function (k) { keep[k] = 1; });
    var off = list(all).filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (o.length) a.show(o);
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    list(on).forEach(function (k) { keep[k] = 1; });
    list(all).forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    list(on).forEach(function (k) { keep[k] = 1; });
    list(all).forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. Client Case: Hospital Data for a Pharma Study ======================= */
  var N1 = notes('hdp-case-rwd', [
    ['h1', '# The ask'],
    ['p1', '- Hikari Pharma wants diabetes data'],
    ['p2', '- From Sakura Medical Group: 5 hospitals'],
    ['', ''],
    ['h2', '# Scope it down'],
    ['p3', '- Keep only fields the study needs'],
    ['p4', '- Coarsen the rest: age band, prefecture, month'],
    ['', ''],
    ['h3', '# Compare the routes'],
    ['p5', '- Consent · in-house anonymised · certified producer'],
    ['p6', '- Score: law, coverage, detail, speed, trust'],
    ['', ''],
    ['h4', '# Plan the delivery'],
    ['p7', '- Contract, patient notice, processing'],
    ['', ''],
    ['h5', '# Contract terms'],
    ['p8', '- No re-identification, no linking, deletion, audit'],
    ['', ''],
    ['h6', '# Push back when needed'],
    ['p9', '- “Can we have the doctors’ notes?” No.']
  ]);
  /* requested fields: [label, keep 0/1, coarser version or ''] */
  var FLD = [['Name', 0, ''], ['Insurance no.', 0, ''], ['Address', 0, ''], ['Birth date', 1, 'Age band'], ['Sex', 1, ''], ['Postcode', 1, 'Prefecture'],
    ['Diagnosis codes', 1, ''], ['HbA1c results', 1, ''], ['Prescriptions', 1, ''], ['Visit dates', 1, 'Visit month'], ['Doctors’ notes', 0, ''], ['Employer', 0, '']];
  var KEEP = FLD.filter(function (f) { return f[1]; }).length;
  var COARSE = FLD.filter(function (f) { return f[2]; }).length;
  /* route scoring: criteria [name, weight]; scores 1-3 per route */
  var CRIT = [['Legal certainty', 3], ['Coverage', 3], ['Data detail', 2], ['Speed', 1], ['Patient trust', 2]];
  var ROUTES = ['Consent', 'In-house anonymised', 'Certified producer'];
  var SC = [[3, 2, 3], [1, 3, 3], [3, 1, 2], [1, 2, 2], [3, 2, 2]];
  var TOT = ROUTES.map(function (r, j) { return sum(CRIT.map(function (c, i) { return c[1] * SC[i][j]; })); });
  var WIN = TOT.indexOf(Math.max.apply(null, TOT));
  /* delivery plan in months: [phase, start, length, tone] */
  var PLAN = [['Scope and route', 0, 1, 'blue'], ['Contract', 1, 1, 'purple'], ['Patient notice', 1, 2, 'amber'], ['Processing', 3, 1.5, 'green'], ['Delivery', 4.5, 0.5, 'green']];
  var END = Math.max.apply(null, PLAN.map(function (p) { return p[1] + p[2]; }));
  var MX = 150, MW = 64; /* x of month 0, px per month */
  if (FLD.length !== 12 || KEEP !== 7 || COARSE !== 3 || TOT.join(',') !== '25,23,28' || WIN !== 2 || END !== 5) throw new Error('hdp-case-rwd: data drifted');
  var A_F = range(FLD.length).map(function (k) { return 'hdp4-a-f' + k; });
  var A_P = range(PLAN.length).map(function (k) { return 'hdp4-a-p' + k; });
  var A_PL = range(PLAN.length).map(function (k) { return 'hdp4-a-pl' + k; });
  var A_ALL = A_F.concat(A_P, A_PL, ['hdp4-a-n0', 'hdp4-a-n1', 'hdp4-a-ask', 'hdp4-a-fh', 'hdp4-a-t', 'hdp4-a-win', 'hdp4-a-ax', 'hdp4-a-ct', 'hdp4-a-pb', 'hdp4-a-side', 'hdp4-a-moral']);
  var aSide = function (a, html) { a.text('hdp4-a-side', html); };
  /* fields: mode 0 as requested · 1 dropped/kept · 2 coarsened */
  var aFields = function (a, mode) {
    FLD.forEach(function (f, k) {
      a.text(A_F[k], mode >= 2 && f[2] ? f[2] : f[0]);
      tone(a, A_F[k], mode === 0 ? 'gray' : !f[1] ? 'red' : mode >= 2 && f[2] ? 'amber' : 'green');
      if (mode >= 1 && !f[1]) a.add(A_F[k], 'hdp4-drop'); else a.rm(A_F[k], 'hdp4-drop');
    });
  };
  var TROWS = CRIT.map(function (c, i) { return [fmt('{c} ×{w}', { c: c[0], w: c[1] })].concat(SC[i].map(String)); })
    .concat([['Weighted total'].concat(TOT.map(String))]);
  var aTable = function (a, win) {
    range(4).forEach(function (j) {
      tone(a, 'hdp4-a-t-h-' + j, win && j === WIN + 1 ? 'green' : '');
      range(TROWS.length).forEach(function (i) { tone(a, 'hdp4-a-t-' + i + '-' + j, win && j === WIN + 1 ? 'green' : ''); });
    });
  };
  S.push({
    level: 'pro', id: 'hdp-case-rwd', title: 'Client Case: Hospital Data for a Pharma Study', pillar: 'Client project', file: 'case-rwd.md',
    tag: 'A real project shape: <b>scope</b> the data down, <b>score</b> the legal routes, plan the delivery, and write the limits into the contract.',
    code: N1.code,
    html: svg(wire('hdp4-a-ax', 'M ' + MX + ' 300 L ' + (MX + END * MW) + ' 300', { marker: 'none' })) +
      node('hdp4-a-n0', 16, 60, 170, '🏥', 'Sakura Medical Group', '5 hospitals', 'blue', 70) +
      node('hdp4-a-n1', 308, 60, 170, '🏭', 'Hikari Pharma', 'drug safety team', 'purple', 70) +
      I('hdp4-a-ask', 16, 160, hd('The request') + li('“All records of diabetic patients for the last 5 years, to study real-world outcomes of our drug.”') +
        li('Your firm is hired by the hospital group to make it lawful and safe.'), { w: 462, cls: 'card gray hidden' }) +
      I('hdp4-a-fh', 16, 16, hd(fmt('Requested fields: {n}', { n: FLD.length })), { w: 462, cls: 'card gray hidden' }) +
      FLD.map(function (f, k) { return I('hdp4-a-f' + k, 16 + (k % 3) * 156, 70 + Math.floor(k / 3) * 52, f[0], { w: 148, cls: 'hdp-tag gray hdp4-fld hidden' }); }).join('') +
      table('hdp4-a-t', 16, 16, [150, 90, 110, 110], ['Criterion · weight'].concat(ROUTES), TROWS).replace('hdp-tbl', 'hdp-tbl hdp-wrap') +
      tag('hdp4-a-win', 16, 250, fmt('Best fit: {r} · {s} points', { r: ROUTES[WIN], s: TOT[WIN] }), 'green', 460) +
      PLAN.map(function (p, k) {
        return I('hdp4-a-pl' + k, 16, 40 + k * 48, p[0], { w: 126, h: 36, cls: 'hdp-blab hidden' }) +
          I('hdp4-a-p' + k, MX + p[1] * MW, 40 + k * 48, '', { w: Math.round(p[2] * MW), h: 36, cls: 'hdp-bar ' + p[3] + ' hidden' });
      }).join('') +
      I('hdp4-a-ct', 16, 16, hd('Contract terms') + li('Use only for the named drug-safety study.') + li('No attempt to re-identify; no linking with other data without approval.') +
        li('Secure storage, named users, audit rights for the hospital group.') + li('Delete or return the data when the study ends.'), { w: 462, cls: 'card purple hidden' }) +
      I('hdp4-a-pb', 16, 16, hd('Requests to push back on') + li('“Add the doctors’ notes, our AI can read them.” Free text holds identifiers: no.', 'hdp-no') +
        li('“Exact visit dates, please.” Months are enough for this question.', 'hdp-no') + li('“Link it with our trial patients.” Only if a separate legal review approves it.', 'hdp-no'),
        { w: 462, cls: 'card red hidden' }) +
      side('hdp4-a-side', 16, 290) +
      moral('hdp4-a-moral', 'Less data, the right route, and limits in writing: that is what makes a data deal last'),
    steps: [
      { line: N1.at('h1', 'p1', 'p2'), say: '<b>Hikari Pharma</b> asks <b>Sakura Medical Group</b> (both fictional) for five years of diabetes records to study its drug in real-world use.', run: function (a) {
        aSide(a, hd('Your role') + li('Privacy consultant for the hospital group.') + li('Goal: say yes safely, or say no with reasons.'));
        paint(a, A_ALL, 'hdp4-a-n0 hdp4-a-n1 hdp4-a-ask hdp4-a-side'); wires(a, 'hdp4-a-ax', '');
      }, wait: 3800 },
      { line: N1.at('h2'), say: fmt('First, look at what they asked for: <b>{n} fields</b>, including names and doctors’ notes.', { n: FLD.length }), run: function (a) {
        aFields(a, 0);
        aSide(a, hd('Ask: what is the question?') + li('Real-world outcomes of one drug: HbA1c over time, by age and sex.') + li('Which fields does that question really need?'));
        paint(a, A_ALL, A_F.concat(['hdp4-a-fh', 'hdp4-a-side'])); wires(a, 'hdp4-a-ax', '');
      }, wait: 3600 },
      { line: N1.at('p3'), say: fmt('<b>Drop</b> what the study does not need. {k} of {n} fields stay.', { k: KEEP, n: FLD.length }), run: function (a) {
        aFields(a, 1);
        aSide(a, hd('Minimum data') + li('Identifiers are never needed for this question.') + li('Doctors’ notes and employer add risk, not value.', 'hdp-no'));
        paint(a, A_ALL, A_F.concat(['hdp4-a-fh', 'hdp4-a-side'])); wires(a, 'hdp4-a-ax', '');
      }, wait: 3600 },
      { line: N1.at('p4'), say: fmt('<b>Coarsen</b> {c} more: birth date becomes an age band, postcode a prefecture, visit dates a month.', { c: COARSE }), run: function (a) {
        aFields(a, 2);
        aSide(a, hd('Coarsen') + li('These were the quasi-identifiers.') + li('The study still works: trends by age band and month.', 'hdp-yes'));
        paint(a, A_ALL, A_F.concat(['hdp4-a-fh', 'hdp4-a-side'])); wires(a, 'hdp4-a-ax', '');
      }, wait: 3800 },
      { line: N1.at('h3', 'p5', 'p6'), say: 'Now compare three legal <b>routes</b>, scoring each from 1 to 3 on five weighted criteria.', run: function (a) {
        aTable(a, false);
        aSide(a, hd('The routes') + li('<b>Consent</b>: ask every patient.') + li('<b>In-house anonymised</b>: each hospital makes 匿名加工情報.') + li('<b>Certified producer</b>: under the Next-Generation Medical Infrastructure Act.'));
        paint(a, A_ALL, 'hdp4-a-t hdp4-a-side'); wires(a, 'hdp4-a-ax', '');
      }, wait: 4000 },
      { line: N1.at('p6'), say: fmt('Weighted totals: {a}, {b} and <b>{c}</b>. The <b>certified producer</b> route fits best: lawful, wide coverage and enough detail.', { a: TOT[0], b: TOT[1], c: TOT[2] }), run: function (a) {
        aTable(a, true);
        aSide(a, hd('Why not consent?') + li('Strong, but most past patients cannot be reached, so coverage is low.') + li('Why not in-house? Five hospitals must each process data to the same standard.'));
        paint(a, A_ALL, 'hdp4-a-t hdp4-a-win hdp4-a-side'); wires(a, 'hdp4-a-ax', '');
        a.flash('hdp4-a-win');
      }, wait: 4200 },
      { line: N1.at('h4', 'p7'), say: fmt('Plan the delivery: contract, a <b>patient notice</b> period so people can refuse, then processing. First data in about <b>{m} months</b>.', { m: END }), run: function (a) {
        aSide(a, hd('Set expectations') + li('Clients often expect data in weeks.') + li('The notice period protects patients and the project.'));
        paint(a, A_ALL, A_P.concat(A_PL, ['hdp4-a-side'])); wires(a, 'hdp4-a-ax', 'hdp4-a-ax');
      }, wait: 4000 },
      { line: N1.at('h5', 'p8'), say: 'Write the limits into the <b>contract</b>: one purpose, no re-identification, no linking, deletion at the end, and audit rights.', run: function (a) {
        aSide(a, hd('Trust, in writing') + li('The law already forbids re-identification; the contract makes it checkable.') + li('Add a contact for patient questions.'));
        paint(a, A_ALL, 'hdp4-a-ct hdp4-a-side'); wires(a, 'hdp4-a-ax', '');
      }, wait: 3800 },
      { line: N1.at('h6', 'p9'), say: 'Clients will ask for more. <b>Push back</b> with the reason, and offer what does answer their question.', run: function (a) {
        aSide(a, hd('Saying no well') + li('Name the risk in one line.') + li('Offer an alternative: months instead of dates, a secure workspace instead of a copy.'));
        paint(a, A_ALL, 'hdp4-a-pb hdp4-a-side hdp4-a-moral'); wires(a, 'hdp4-a-ax', '');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Japan Market: Medical DX ======================= */
  var N2 = notes('hdp-japan-dx', [
    ['h1', '# Japan’s medical DX'],
    ['p1', '- The My Number card works as the insurance card'],
    ['p2', '- New old-style insurance cards stopped in Dec 2024'],
    ['', ''],
    ['h2', '# At reception'],
    ['p3', '- Card + face check at a terminal'],
    ['p4', '- The patient chooses what to share'],
    ['', ''],
    ['h3', '# What the doctor sees'],
    ['p5', '- Past medicines and check-ups, with consent'],
    ['', ''],
    ['h4', '# E-prescriptions'],
    ['p6', '- Since Jan 2023, through a national server'],
    ['', ''],
    ['h5', '# Patients see their own data'],
    ['p7', '- マイナポータル (Mynaportal)'],
    ['', ''],
    ['h6', '# Privacy lessons'],
    ['p8', '- 2023: records linked to the wrong person'],
    ['p9', '- Consent each visit, logs, data quality'],
    ['', ''],
    ['h7', '# For vendors'],
    ['p10', '- Guidelines, standard formats, Japanese UX']
  ]);
  /* [icon, name, sub, x, y, w, tone] */
  var DN = [['🧑', 'Patient', 'My Number card', 16, 200, 108, 'blue'], ['📟', 'Terminal', 'face check', 142, 200, 108, 'blue'],
    ['👩‍⚕️', 'Doctor', 'sees history', 268, 200, 100, 'green'], ['💊', 'Pharmacy', 'e-prescription', 386, 200, 92, 'green'],
    ['🏛️', 'National system', 'eligibility · e-Rx', 200, 40, 170, 'purple'], ['📱', 'Mynaportal', 'own records', 16, 40, 140, 'amber']];
  var DW = ['M 124 232 L 140 232', 'M 210 198 L 250 106', 'M 300 106 L 316 198', 'M 368 232 L 384 232', 'M 352 106 C 420 120 432 160 432 198', 'M 198 73 L 158 73'];
  /* a fictional clinic's month: visits, card used, consented to share */
  var VIS = 1200, CARD = 840, SHARE = 714;
  var CARD_P = Math.round(100 * CARD / VIS), SHARE_P = Math.round(100 * SHARE / CARD);
  if (CARD_P !== 70 || SHARE_P !== 85 || DN.length !== 6 || DW.length !== 6) throw new Error('hdp-japan-dx: data drifted');
  var B_N = range(DN.length).map(function (k) { return 'hdp4-b-n' + k; });
  var B_W = range(DW.length).map(function (k) { return 'hdp4-b-w' + k; });
  var B_ALL = B_N.concat(['hdp4-b-cons', 'hdp4-b-k0', 'hdp4-b-k1', 'hdp4-b-mis', 'hdp4-b-ven', 'hdp4-b-side', 'hdp4-b-moral']);
  var bSide = function (a, html) { a.text('hdp4-b-side', html); };
  var bOn = function (a, on) { mark(a, B_N, on, 'hdp-on'); };
  S.push({
    level: 'pro', id: 'hdp-japan-dx', title: 'Japan Market: Medical DX and the My Number Card', pillar: 'Japan market', file: 'japan-dx.md',
    tag: 'Japan is connecting care nationwide: the <b>My Number card</b> as insurance card, consent at the terminal, and <b>e-prescriptions</b>.',
    code: N2.code,
    html: svg(DW.map(function (d, k) { return wire('hdp4-b-w' + k, d, { cls: k === 5 ? 'hdp-warn' : 'hdp-ok' }); }).join('')) +
      DN.map(function (n, k) { return node('hdp4-b-n' + k, n[3], n[4], n[5], n[0], n[1], n[2], n[6], 64); }).join('') +
      I('hdp4-b-cons', 16, 290, hd('Terminal screen') + 'Share your past medicines and check-up results with this clinic?' +
        '<div class="row hdp4-btns"><span class="chip green">Yes, share</span><span class="chip">No</span></div>', { w: 330, cls: 'card blue hidden' }) +
      tag('hdp4-b-k0', 16, 300, fmt('Aoba Clinic: {p}% of visits used the card', { p: CARD_P }), 'blue', 340) +
      tag('hdp4-b-k1', 16, 340, fmt('{p}% of those agreed to share', { p: SHARE_P }), 'green', 340) +
      I('hdp4-b-mis', 16, 290, hd('2023: wrong links found') + 'Some insurance records had been linked to the <b>wrong person’s</b> My Number, so a doctor could see a stranger’s medicines. A nationwide check followed.',
        { w: 462, cls: 'card red hidden' }) +
      I('hdp4-b-ven', 16, 290, hd('Selling into Japan') + '<div class="row hdp4-btns"><span class="chip">3省2ガイドライン</span><span class="chip">HL7 FHIR formats</span>' +
        '<span class="chip">Clear Japanese consent text</span><span class="chip">Access logs</span><span class="chip">Small-clinic friendly</span></div>', { w: 462, cls: 'card green hidden' }) +
      side('hdp4-b-side', 16, 290) +
      moral('hdp4-b-moral', 'National data sharing works only with per-visit consent, clean data and visible logs'),
    steps: [
      { line: N2.at('h1', 'p1', 'p2'), say: 'Japan’s <b>medical DX</b> plan connects care nationwide. The <b>My Number card</b> now works as the health insurance card.', run: function (a) {
        bOn(a, B_N[0]);
        bSide(a, hd('The switch') + li('Old-style insurance cards stopped being newly issued in December 2024.') + li('People without a card-based setup get a certificate to confirm eligibility instead.'));
        paint(a, B_ALL, [B_N[0], 'hdp4-b-side']); wires(a, B_W, '');
      }, wait: 3800 },
      { line: N2.at('h2', 'p3'), say: 'At reception, the patient puts the card on a <b>terminal</b> and confirms with a <b>face check</b> or PIN.', run: function (a) {
        bOn(a, B_N[1]);
        bSide(a, hd('Online eligibility check') + li('オンライン資格確認: the clinic checks insurance status online.') + li('Most providers had to introduce it from April 2023.'));
        paint(a, B_ALL, B_N.slice(0, 2).concat(['hdp4-b-side'])); wires(a, B_W, B_W[0]);
        a.send('hdp4-b-n0', 'hdp4-b-n1', '🪪');
      }, wait: 3600 },
      { line: N2.at('p4'), say: 'The terminal asks the patient <b>each visit</b> whether to share past medicines and check-up results with this clinic.', run: function (a) {
        bOn(a, B_N[1]);
        bSide(a, hd('Consent in the moment') + li('A clear yes or no, at the point of care.') + li('The patient can say no and still be treated.', 'hdp-yes'));
        paint(a, B_ALL, B_N.slice(0, 2).concat(['hdp4-b-cons', 'hdp4-b-side'])); wires(a, B_W, B_W[0]);
      }, wait: 3600 },
      { line: N2.at('h3', 'p5'), say: fmt('With a yes, the doctor sees past <b>medicines</b> and <b>check-ups</b>. At fictional Aoba Clinic, {c}% of visits used the card and {s}% of those shared.', { c: CARD_P, s: SHARE_P }), run: function (a) {
        bOn(a, [B_N[2], B_N[4]]);
        bSide(a, hd('Why it helps') + li('Fewer duplicate tests and dangerous drug combinations.') + li(fmt('{n} of {t} card visits shared data this month.', { n: SHARE, t: CARD })));
        paint(a, B_ALL, [B_N[0], B_N[1], B_N[2], B_N[4], 'hdp4-b-k0', 'hdp4-b-k1', 'hdp4-b-side']); wires(a, B_W, B_W.slice(0, 3));
        a.send('hdp4-b-n4', 'hdp4-b-n2', '📋');
      }, wait: 4000 },
      { line: N2.at('h4', 'p6'), say: '<b>Electronic prescriptions</b>, started in January 2023, go through a national server to any pharmacy.', run: function (a) {
        bOn(a, [B_N[3], B_N[4]]);
        bSide(a, hd('E-prescriptions') + li('The pharmacy also sees recent prescriptions from other clinics.') + li('Each pharmacy and clinic must join the system.'));
        paint(a, B_ALL, B_N.slice(0, 5).concat(['hdp4-b-side'])); wires(a, B_W, B_W.slice(0, 5));
        a.send('hdp4-b-n4', 'hdp4-b-n3', '💊');
      }, wait: 3800 },
      { line: N2.at('h5', 'p7'), say: 'Patients can see their own medicines and check-ups in <b>Mynaportal</b>, a government website and app.', run: function (a) {
        bOn(a, B_N[5]);
        bSide(a, hd('Personal health records') + li('People can see what the system holds about them.') + li('Some apps can connect to it, with the person’s permission.'));
        paint(a, B_ALL, B_N.concat(['hdp4-b-side'])); wires(a, B_W, B_W);
      }, wait: 3600 },
      { line: N2.at('h6', 'p8'), say: 'In 2023, some insurance records were found <b>linked to the wrong person</b>. A doctor could see a stranger’s medicines.', run: function (a) {
        bOn(a, []);
        bSide(a, hd('Data quality is privacy') + li('A wrong link shows one person’s health data to another.', 'hdp-no') + li('The cause was often manual registration work.'));
        paint(a, B_ALL, B_N.concat(['hdp4-b-mis', 'hdp4-b-side'])); wires(a, B_W, B_W);
        a.flash('hdp4-b-mis');
      }, wait: 4000 },
      { line: N2.at('p9'), say: 'Lessons for any national system: <b>consent each visit</b>, visible <b>access logs</b>, and checks on <b>data quality</b> at registration.', run: function (a) {
        bOn(a, [B_N[1], B_N[5]]);
        bSide(a, hd('Design lessons') + li('Match records on more than one field, and double-check manual entries.') + li('Let people see who accessed their data.') + li('Plan for staff and patients who struggle with new devices.'));
        paint(a, B_ALL, B_N.concat(['hdp4-b-side'])); wires(a, B_W, B_W);
      }, wait: 3800 },
      { line: N2.at('h7', 'p10'), say: 'For vendors entering Japan: follow the <b>guidelines</b>, use standard formats such as <b>HL7 FHIR</b>, and write consent in clear Japanese.', run: function (a) {
        bOn(a, []);
        bSide(a, hd('Market shape') + li('Many small clinics with little IT staff.') + li('Simple setup and support in Japanese matter as much as features.'));
        paint(a, B_ALL, B_N.concat(['hdp4-b-ven', 'hdp4-b-side', 'hdp4-b-moral'])); wires(a, B_W, B_W);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Running a Privacy Impact Assessment ======================= */
  var N3 = notes('hdp-pia', [
    ['h1', '# A privacy impact assessment (PIA)'],
    ['p1', '- Before launch, not after'],
    ['', ''],
    ['h2', '# 1. Map the data'],
    ['p2', '- What, from where, to whom, how long'],
    ['', ''],
    ['h3', '# 2. Check the legal basis'],
    ['p3', '- Each flow: consent, entrustment or other'],
    ['', ''],
    ['h4', '# 3. List and score risks'],
    ['p4', '- Score = likelihood × impact (1–3 each)'],
    ['p5', '- 6 or more = high'],
    ['', ''],
    ['h5', '# 4. Add controls, score again'],
    ['p6', '- One control per risk, with an owner'],
    ['p7', '- Residual risk must be accepted by someone'],
    ['', ''],
    ['h6', '# 5. Sign off and review'],
    ['p8', '- Review when the data, purpose or vendor changes']
  ]);
  /* Tsubame Health (fictional): a diabetes coaching app with Aoba Clinic. [icon, name, sub, x, y, w, tone] */
  var PN = [['📟', 'Glucose sensor', 'every 15 min', 16, 40, 130, 'blue'], ['📱', 'Tsubame app', 'on the phone', 16, 170, 130, 'blue'],
    ['☁️', 'Tsubame cloud', 'stores readings', 190, 170, 140, 'purple'], ['🤖', 'AI coach', 'daily tips', 190, 40, 140, 'purple'], ['🏥', 'Aoba Clinic', 'sends HbA1c', 362, 170, 116, 'green']];
  var PW = ['M 81 106 L 81 168', 'M 146 202 L 188 202', 'M 260 168 L 260 108', 'M 362 202 L 332 202'];
  /* risks: [risk, likelihood, impact, control, likelihood after, impact after] */
  var RK = [['App sends data to an advert SDK', 3, 3, 'Remove advert SDKs; review every library', 1, 3],
    ['Clinic sends the full chart, not just HbA1c', 2, 3, 'API with three fields only', 1, 2],
    ['AI coach gives unsafe advice', 2, 3, 'Clinician-approved rules; review of tips', 1, 3],
    ['Lost phone shows readings', 2, 2, 'App lock; nothing in notifications', 1, 2],
    ['Data kept forever', 3, 2, 'Delete one year after a user leaves', 1, 1]];
  var HIGH = 6;
  var before = RK.map(function (r) { return r[1] * r[2]; }), after = RK.map(function (r) { return r[4] * r[5]; });
  var B_TOT = sum(before), A_TOT = sum(after);
  var B_HIGH = before.filter(function (v) { return v >= HIGH; }).length, A_HIGH = after.filter(function (v) { return v >= HIGH; }).length;
  if (B_TOT !== 31 || A_TOT !== 11 || B_HIGH !== 4 || A_HIGH !== 0 || RK.length !== 5) throw new Error('hdp-pia: data drifted');
  var level = function (v) { return v >= HIGH ? 'red' : v >= 3 ? 'amber' : 'green'; };
  var C_N = range(PN.length).map(function (k) { return 'hdp4-c-n' + k; });
  var C_W = range(PW.length).map(function (k) { return 'hdp4-c-w' + k; });
  var C_R = range(RK.length).map(function (i) { return 'hdp4-c-t-r' + i; });
  var C_ALL = C_N.concat(['hdp4-c-inv', 'hdp4-c-law', 'hdp4-c-t', 'hdp4-c-sc', 'hdp4-c-sign', 'hdp4-c-side', 'hdp4-c-moral']);
  var cSide = function (a, html) { a.text('hdp4-c-side', html); };
  /* table mode: 0 risks + L×I · 1 scores toned · 2 controls · 3 after */
  var cTable = function (a, mode) {
    RK.forEach(function (r, i) {
      a.text('hdp4-c-t-' + i + '-2', mode >= 0 ? fmt('{l}×{m}={s}', { l: r[1], m: r[2], s: before[i] }) : '');
      tone(a, 'hdp4-c-t-' + i + '-2', mode >= 1 ? level(before[i]) : '');
      a.text('hdp4-c-t-' + i + '-3', mode >= 2 ? r[3] : '');
      a.text('hdp4-c-t-' + i + '-4', mode >= 3 ? String(after[i]) : '');
      tone(a, 'hdp4-c-t-' + i + '-4', mode >= 3 ? level(after[i]) : '');
    });
    a.text('hdp4-c-sc', mode >= 3 ? fmt('Total {b} → {a} · high risks {h} → {z}', { b: B_TOT, a: A_TOT, h: B_HIGH, z: A_HIGH }) : fmt('Total {b} · high risks (6+): {h}', { b: B_TOT, h: B_HIGH }));
    tone(a, 'hdp4-c-sc', mode >= 3 ? 'green' : mode >= 1 ? 'red' : 'gray');
  };
  S.push({
    level: 'pro', id: 'hdp-pia', title: 'Running a Privacy Impact Assessment', pillar: 'PIA', file: 'pia.md',
    tag: 'A <b>PIA</b> maps the data, checks the legal basis, scores each risk, and shows how controls bring it down <b>before launch</b>.',
    code: N3.code,
    html: svg(PW.map(function (d, k) { return wire('hdp4-c-w' + k, d, {}); }).join('')) +
      PN.map(function (n, k) { return node('hdp4-c-n' + k, n[3], n[4], n[5], n[0], n[1], n[2], n[6], 66); }).join('') +
      I('hdp4-c-inv', 16, 260, hd('Data inventory') + li('Glucose readings · every 15 min · kept while a user') + li('HbA1c from the clinic · monthly') + li('Name, email, phone model'), { w: 462, cls: 'card gray hidden' }) +
      I('hdp4-c-law', 16, 260, hd('Legal basis per flow') + li('User → app: in-app consent for health data, in plain words', 'hdp-yes') +
        li('Clinic → Tsubame: a third-party provision, so the patient’s consent is needed', 'hdp-yes') + li('Tsubame → cloud host: entrustment, with a contract', 'hdp-yes'), { w: 462, cls: 'card blue hidden' }) +
      table('hdp4-c-t', 16, 16, [28, 156, 64, 158, 52], ['#', 'Risk', 'Before', 'Control', 'After'],
        RK.map(function (r, i) { return ['R' + (i + 1), r[0], '', '', '']; })).replace('hdp-tbl', 'hdp-tbl hdp-wrap') +
      tag('hdp4-c-sc', 16, 340, '', 'gray', 461) +
      I('hdp4-c-sign', 16, 40, hd('Sign-off') + li('Risk owner accepts the residual risk: Tsubame’s product head.') + li('Privacy officer and clinic both sign.') +
        li('Review triggers: new data type, new purpose, new vendor, or an incident.') + li('Publish a short summary for users.'), { w: 462, cls: 'card green hidden' }) +
      side('hdp4-c-side', 16, 290) +
      moral('hdp4-c-moral', 'Score risks honestly, attach a control and an owner to each, and score again'),
    steps: [
      { line: N3.at('h1', 'p1'), say: '<b>Tsubame Health</b> (fictional) is launching a diabetes coaching app with Aoba Clinic. You run the <b>PIA</b> before launch.', run: function (a) {
        cSide(a, hd('Why a PIA') + li('Find privacy problems while they are cheap to fix.') + li('A written record that you thought about the risks.'));
        paint(a, C_ALL, C_N.concat(['hdp4-c-side'])); wires(a, C_W, '');
      }, wait: 3600 },
      { line: N3.at('h2', 'p2'), say: 'Step 1, <b>map the data</b>: readings from the sensor, HbA1c from the clinic, and tips from an AI coach.', run: function (a) {
        cSide(a, hd('Map every flow') + li('What data, from where, to whom, and for how long.') + li('Include vendors: cloud host, analytics, support tools.'));
        paint(a, C_ALL, C_N.concat(['hdp4-c-inv', 'hdp4-c-side'])); wires(a, C_W, C_W);
        a.send('hdp4-c-n0', 'hdp4-c-n1', '▪'); a.later(300, function () { a.send('hdp4-c-n4', 'hdp4-c-n2', '▪'); });
      }, wait: 3800 },
      { line: N3.at('h3', 'p3'), say: 'Step 2, check the <b>legal basis</b> of each flow. The clinic sending HbA1c to Tsubame is a third-party provision: it needs the patient’s consent.', run: function (a) {
        cSide(a, hd('Typical finding') + li('The first design had the clinic upload results for all its diabetic patients.', 'hdp-no') + li('Fixed: only patients who connect the app and agree.', 'hdp-yes'));
        paint(a, C_ALL, C_N.concat(['hdp4-c-law', 'hdp4-c-side'])); wires(a, C_W, C_W);
      }, wait: 4000 },
      { line: N3.at('h4', 'p4'), say: 'Step 3, list the <b>risks</b> and score each: <b>likelihood × impact</b>, from 1 to 3 each.', run: function (a) {
        cTable(a, 0);
        cSide(a, hd('Scoring') + li('Likelihood: how easily could it happen?') + li('Impact: how badly would patients be hurt?') + li('Agree the scale before scoring, so scores are comparable.'));
        paint(a, C_ALL, 'hdp4-c-t hdp4-c-sc hdp4-c-side'); wires(a, C_W, '');
      }, wait: 3800 },
      { line: N3.at('p5'), say: fmt('Colour by level: <b>{h} of {n}</b> risks score 6 or more. The advert SDK is the worst: 3 × 3 = 9.', { h: B_HIGH, n: RK.length }), run: function (a) {
        cTable(a, 1);
        cSide(a, hd('Advert SDKs') + li('Many free libraries send device and usage data to ad networks.') + li('In a health app, that can reveal a condition.', 'hdp-no'));
        paint(a, C_ALL, 'hdp4-c-t hdp4-c-sc hdp4-c-side'); wires(a, C_W, '');
        a.flash('hdp4-c-t-0-2');
      }, wait: 3800 },
      { line: N3.at('h5', 'p6'), say: 'Step 4, add one <b>control</b> per risk, each with an owner and a date.', run: function (a) {
        cTable(a, 2);
        cSide(a, hd('Good controls') + li('Remove the cause where you can (no SDK, fewer fields).') + li('Otherwise reduce the chance or the harm.') + li('Every control has an owner.'));
        paint(a, C_ALL, 'hdp4-c-t hdp4-c-sc hdp4-c-side'); wires(a, C_W, '');
      }, wait: 3800 },
      { line: N3.at('p6', 'p7'), say: fmt('Score again. The total falls from <b>{b} to {a}</b>, and no risk is high any more.', { b: B_TOT, a: A_TOT }), run: function (a) {
        cTable(a, 3);
        cSide(a, hd('Residual risk') + li('Risk rarely reaches zero: the AI coach can still be wrong.') + li('Someone senior must accept what is left, in writing.'));
        paint(a, C_ALL, 'hdp4-c-t hdp4-c-sc hdp4-c-side'); wires(a, C_W, '');
        a.flash('hdp4-c-sc');
      }, wait: 4000 },
      { line: N3.at('h6', 'p8'), say: 'Step 5, <b>sign off</b>, and set triggers to review the PIA when the data, the purpose or a vendor changes.', run: function (a) {
        cSide(a, hd('A living document') + li('A PIA from launch day is out of date within months.') + li('Add a PIA check to the release process.'));
        paint(a, C_ALL, 'hdp4-c-sign hdp4-c-side'); wires(a, C_W, '');
      }, wait: 3800 },
      { line: N3.at('h1', 'h4', 'h5'), say: 'That is the track’s <b>mini project</b>: map, check the basis, score, control, score again, sign off.', run: function (a) {
        cTable(a, 3);
        cSide(a, hd('Your turn') + li('Open the mini project and run a PIA for a clinic feature of your own.'));
        paint(a, C_ALL, 'hdp4-c-t hdp4-c-sc hdp4-c-side hdp4-c-moral'); wires(a, C_W, '');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hdp-case-rwd': {
      facts: [
        ['Real-world data (RWD)', 'data from routine care and claims, used to study how drugs work outside trials'],
        ['Data minimisation', 'collecting and sharing only the fields a question needs'],
        ['Weighted scoring', 'rating options on criteria with weights to make a choice explainable'],
        ['Certified producer', 'a government-certified body under the Next-Generation Medical Infrastructure Act that processes medical data for users'],
        ['Data use agreement', 'a contract that limits purpose, users, linking, storage and deletion']
      ],
      pitfalls: [
        'Starting from what the client asked for instead of the question they want answered.',
        'Promising a delivery date before the patient notice period is planned.',
        'Accepting “we will not re-identify” without audit rights.',
        'Letting free-text notes slip into a release.'
      ],
      uses: [
        'Running a data-sharing request from pharma or an insurer.',
        'Writing the options paper for a hospital board.',
        'Negotiating data terms with a client’s legal team.'
      ],
      interview: [
        { q: 'A pharma client asks for all records of diabetic patients. What do you do first?', a: 'Ask what question they want to answer, then reduce the fields to what that question needs, and coarsen quasi-identifiers. Only then choose the legal route.' },
        { q: 'How do you justify choosing one legal route over another?', a: 'Score the options on agreed, weighted criteria such as legal certainty, coverage, detail, speed and patient trust, and record why. It makes the decision explainable to the board and to patients.' }
      ]
    },
    'hdp-japan-dx': {
      facts: [
        ['マイナ保険証', 'using the My Number card as the health insurance card'],
        ['オンライン資格確認', 'online check of insurance eligibility at the clinic; required for most providers from April 2023'],
        ['電子処方箋', 'electronic prescriptions through a national server, started in January 2023'],
        ['マイナポータル', 'Mynaportal, the government site and app where people see their own records'],
        ['HL7 FHIR', 'an international standard for exchanging health data, used in Japan’s plans for shared records']
      ],
      pitfalls: [
        'Assuming every clinic has IT staff and modern systems.',
        'Matching patient records on one field and trusting manual entry.',
        'Writing consent screens in legal Japanese that patients cannot follow.'
      ],
      uses: [
        'Planning a clinic system product for the Japanese market.',
        'Designing a consent screen or patient app that connects to national services.',
        'Explaining Japan’s medical DX to an overseas client.'
      ],
      interview: [
        { q: 'How does a Japanese clinic see a new patient’s past medicines?', a: 'The patient uses the My Number card at the reception terminal and agrees to share; the clinic then sees past prescriptions and check-up results through the national system.' },
        { q: 'What privacy lesson came from the 2023 wrong-link cases?', a: 'Data quality is privacy: a wrong link shows one person’s health data to another. Match on several fields, double-check manual entries and let people see access to their data.' }
      ]
    },
    'hdp-pia': {
      facts: [
        ['PIA', 'privacy impact assessment: a structured review of a project’s data, legal basis and risks before launch'],
        ['Likelihood × impact', 'a simple risk score; here 1–3 each, so 1 to 9'],
        ['Control', 'an action that removes a risk or lowers its chance or harm, with an owner'],
        ['Residual risk', 'the risk left after controls, which someone senior must accept'],
        ['Review trigger', 'an event, such as a new vendor or purpose, that requires updating the PIA']
      ],
      pitfalls: [
        'Doing the PIA after launch, as paperwork.',
        'Scoring every risk “medium” so nothing needs action.',
        'Controls without owners or dates.',
        'Never updating the PIA when the product changes.'
      ],
      uses: [
        'Reviewing a new health app or feature before launch.',
        'Assessing a vendor’s AI tool for a hospital.',
        'Supporting a hospital board decision with a clear risk picture.'
      ],
      interview: [
        { q: 'Walk me through a PIA.', a: 'Map the data flows, check the legal basis of each, list risks and score likelihood × impact, add a control and owner for each, score again, have the residual risk accepted, and set review triggers.' },
        { q: 'Which risk would you look for first in a free health app?', a: 'Third-party SDKs, such as advert or analytics libraries, that send device and usage data out. In a health app that can reveal a condition.' }
      ]
    }
  });
})();
