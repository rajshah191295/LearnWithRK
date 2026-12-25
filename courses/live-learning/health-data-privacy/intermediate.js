/* Healthcare Data & Privacy track: Intermediate lessons (level 'mid'):
 * consent and purpose of use as a process, measuring re-identification risk (k-anonymity, l-diversity),
 * and a sample privacy-safe data platform with its KPIs.
 * Stage is 800 x 450 px. NOTES panel; steps point at note lines by short keys (notes() below).
 * Every step paints its full end state. Every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. Shared stage kit: core.css (hdp-*); this level: hdp2-* (intermediate.css).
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

  /* ======================= 1. Consent and Purpose of Use ======================= */
  var N1 = notes('hdp-consent', [
    ['h1', '# Purpose of use comes first'],
    ['p1', '- Say why data is used: posters, website'],
    ['', ''],
    ['h2', '# Care uses: covered by the notice'],
    ['p2', '- Treatment, billing, referral letters'],
    ['', ''],
    ['h3', '# New purposes need their own basis'],
    ['p3', '- Research, AI products, marketing'],
    ['p4', '- Consent, anonymised data, or a special law'],
    ['', ''],
    ['h4', '# Good consent is'],
    ['p5', '- Specific, informed, freely given'],
    ['p6', '- As easy to withdraw as to give'],
    ['', ''],
    ['h5', '# Consent is data'],
    ['p7', '- Record: who, what scope, when, form version'],
    ['p8', '- Check it before every export'],
    ['', ''],
    ['h6', '# KPIs'],
    ['p9', '- Consent coverage · days to honour a withdrawal']
  ]);
  /* purposes on the clinic notice: [text, status]  0 covered · 1 own basis · 2 opt-in or drop */
  var PUR = [['Treating you and talking with your care team', 0], ['Billing your public insurer', 0], ['Referral letters to another hospital', 0],
    ['A university study on diabetes', 1], ['Training a vendor’s AI product', 1], ['Adverts for health foods', 2]];
  var PST = [['covered by the notice', 'green'], ['needs its own basis', 'amber'], ['opt-in consent, or drop it', 'red']];
  /* consent records: [patient, form version, research yes?, withdrawn?] */
  var CR = [['P-01', 'v2', 1, 0], ['P-02', 'v2', 0, 0], ['P-03', 'v1', 1, 0], ['P-04', 'v2', 1, 1], ['P-05', 'v2', 1, 0],
    ['P-06', 'v1', 0, 0], ['P-07', 'v2', 1, 0], ['P-08', 'v2', 1, 0], ['P-09', 'v1', 1, 1], ['P-10', 'v2', 0, 0]];
  /* filter stages: a row is dropped at stage s when drop(row) <= s */
  var dropAt = function (r) { return !r[2] ? 1 : r[3] ? 2 : r[1] !== 'v2' ? 3 : 99; };
  var left = function (s) { return CR.filter(function (r) { return dropAt(r) > s; }).length; };
  var N_R = left(1), N_W = left(2), N_V = left(3);
  var WD_DAYS = [2, 5];
  var COVER = Math.round(100 * N_R / CR.length);
  if (CR.length !== 10 || N_R !== 7 || N_W !== 5 || N_V !== 4 || COVER !== 70 || Math.max.apply(null, WD_DAYS) !== 5) throw new Error('hdp-consent: data drifted');
  var A_P = range(PUR.length).map(function (k) { return 'hdp2-a-p' + k; });
  var A_S = range(PUR.length).map(function (k) { return 'hdp2-a-s' + k; });
  var A_ROWS = range(CR.length).map(function (i) { return 'hdp2-a-t-r' + i; });
  var A_ALL = A_P.concat(A_S, ['hdp2-a-nh', 'hdp2-a-form', 'hdp2-a-t', 'hdp2-a-cnt', 'hdp2-a-side', 'hdp2-a-moral']);
  var aSide = function (a, html) { a.text('hdp2-a-side', html); };
  /* stage s: rows dropped at or before s are struck; label of the count tag */
  var CNT = ['{n} patients in the study group', '{n} said yes to research', '{n} have not withdrawn', '{n} signed form v2, which covers AI'];
  var aTable = function (a, s) {
    mark(a, A_ROWS, CR.map(function (r, i) { return dropAt(r) <= s ? A_ROWS[i] : ''; }).filter(Boolean), 'hdp-x');
    var col = s === 1 ? 2 : s === 2 ? 3 : s === 3 ? 1 : -1;
    [1, 2, 3].forEach(function (k) { tone(a, 'hdp2-a-t-h-' + k, k === col ? 'amber' : ''); });
    a.text('hdp2-a-cnt', fmt(CNT[s], { n: [CR.length, N_R, N_W, N_V][s] }));
    tone(a, 'hdp2-a-cnt', s === 3 ? 'green' : 'blue');
  };
  S.push({
    level: 'mid', id: 'hdp-consent', title: 'Consent and Purpose of Use', pillar: 'Process', file: 'consent.md',
    tag: 'Every use needs a <b>purpose</b> and a <b>basis</b>: care is covered by the notice, new uses need their own, and consent is data you must check.',
    code: N1.code,
    html: I('hdp2-a-nh', 16, 16, hd('Aoba Clinic · How we use your information'), { w: 462, cls: 'card blue hidden' }) +
      PUR.map(function (p, k) {
        return I('hdp2-a-p' + k, 16, 66 + k * 52, p[0], { w: 290, cls: 'card gray hdp2-pur hidden' }) +
          tag('hdp2-a-s' + k, 316, 72 + k * 52, PST[p[1]][0], PST[p[1]][1], 162);
      }).join('') +
      I('hdp2-a-form', 16, 16, hd('Research consent · form v2') +
        li('☐ Use my records for diabetes research, including AI models') + li('☐ Contact me about future studies') +
        li('Saying no does not change your care in any way.', 'hdp-yes') + li('Change your mind any time: at reception or in the patient portal.', 'hdp-yes') +
        '<div class="row hdp2-chips"><span class="chip">Specific</span><span class="chip">Informed</span><span class="chip">Free</span><span class="chip">Withdrawable</span></div>',
        { w: 462, cls: 'card purple hidden' }) +
      table('hdp2-a-t', 16, 16, [86, 66, 92, 102], ['Patient', 'Form', 'Research', 'Withdrawn'],
        CR.map(function (r) { return [r[0], r[1], r[2] ? 'Yes' : 'No', r[3] ? 'Yes' : '—']; })) +
      tag('hdp2-a-cnt', 16, 306, '', 'blue', 349) +
      side('hdp2-a-side', 16, 290) +
      moral('hdp2-a-moral', 'Purpose first, the right basis for each use, and check consent before every export'),
    steps: [
      { line: N1.at('h1', 'p1'), say: 'Under Japan’s APPI a hospital must <b>specify its purposes of use</b> and tell patients, usually with posters in the waiting room and on its website.', run: function (a) {
        aSide(a, hd('Purpose of use') + li('Write each purpose in plain words.') + li('Data may only be used within these purposes, unless another basis applies.'));
        paint(a, A_ALL, ['hdp2-a-nh', 'hdp2-a-side'].concat(A_P));
      }, wait: 3600 },
      { line: N1.at('h2', 'p2'), say: 'Uses that are part of <b>care</b>, such as treatment, billing and referral letters, are covered by the notice.', run: function (a) {
        aSide(a, hd('Care uses') + li('Japanese guidance lets clinics rely on the posted notice for routine care sharing, unless the patient objects.') + li('Patients expect these flows.', 'hdp-yes'));
        paint(a, A_ALL, ['hdp2-a-nh', 'hdp2-a-side'].concat(A_P, A_S.slice(0, 3)));
      }, wait: 3800 },
      { line: N1.at('h3', 'p3', 'p4'), say: 'A study, an AI product or marketing is a <b>new purpose</b>. It needs its own basis: consent, anonymised data or a special law.', run: function (a) {
        aSide(a, hd('New purposes') + li('Research: consent, or research rules with ethics review.') + li('A vendor’s own AI product: not entrustment, so another route.') + li('Adverts: only with clear opt-in, or not at all.', 'hdp-no'));
        paint(a, A_ALL, ['hdp2-a-nh', 'hdp2-a-side'].concat(A_P, A_S));
        a.flash('hdp2-a-s3 hdp2-a-s4 hdp2-a-s5');
      }, wait: 4000 },
      { line: N1.at('h4', 'p5', 'p6'), say: 'Good consent is <b>specific</b>, <b>informed</b> and <b>freely given</b>, with one box per use, and as easy to withdraw as to give.', run: function (a) {
        aSide(a, hd('Avoid these') + li('One box that bundles care and research.', 'hdp-no') + li('Pre-ticked boxes or vague words like “improving services”.', 'hdp-no') + li('Making care depend on saying yes.', 'hdp-no'));
        paint(a, A_ALL, 'hdp2-a-form hdp2-a-side');
      }, wait: 4000 },
      { line: N1.at('h5', 'p7'), say: 'Consent is <b>data</b>: store who agreed, to which scope, when, and on which <b>form version</b>.', run: function (a) {
        aTable(a, 0);
        aSide(a, hd('The consent register') + li('A study team wants an export for an AI diabetes study.') + li('Before any export, filter by the register.'));
        paint(a, A_ALL, 'hdp2-a-t hdp2-a-cnt hdp2-a-side');
      }, wait: 3600 },
      { line: N1.at('p8'), say: fmt('Filter 1: keep only patients who said <b>yes to research</b>. {n} of {t} remain.', { n: N_R, t: CR.length }), run: function (a) {
        aTable(a, 1);
        aSide(a, hd('Filter 1 · scope') + li('“No” means the record never leaves.') + li(fmt('Consent coverage: {c}% of patients asked.', { c: COVER })));
        paint(a, A_ALL, 'hdp2-a-t hdp2-a-cnt hdp2-a-side');
      }, wait: 3600 },
      { line: N1.at('p6', 'p8'), say: fmt('Filter 2: drop anyone who has <b>withdrawn</b>. {n} remain.', { n: N_W }), run: function (a) {
        aTable(a, 2);
        aSide(a, hd('Filter 2 · withdrawal') + li('Withdrawal stops future use from that day.') + li(fmt('Here, withdrawals reached the register in at most {d} days.', { d: Math.max.apply(null, WD_DAYS) })));
        paint(a, A_ALL, 'hdp2-a-t hdp2-a-cnt hdp2-a-side');
      }, wait: 3600 },
      { line: N1.at('p7', 'p8'), say: fmt('Filter 3: form v1 did not mention AI, so those patients are out. <b>{n} of {t}</b> can be exported.', { n: N_V, t: CR.length }), run: function (a) {
        aTable(a, 3);
        aSide(a, hd('Filter 3 · version') + li('Consent covers what the form said at the time.') + li('A new use may need re-consent from earlier patients.'));
        paint(a, A_ALL, 'hdp2-a-t hdp2-a-cnt hdp2-a-side');
        a.flash('hdp2-a-cnt');
      }, wait: 3800 },
      { line: N1.at('h6', 'p9'), say: 'Track the process with <b>KPIs</b>: consent coverage, days to honour a withdrawal, and exports checked against the register.', run: function (a) {
        aTable(a, 3);
        aSide(a, hd('KPIs') + li(fmt('<b>Coverage</b>: {c}% said yes to research.', { c: COVER })) +
          li(fmt('<b>Withdrawal time</b>: at most {d} days.', { d: Math.max.apply(null, WD_DAYS) })) + li('<b>Exports checked</b>: target 100%.'));
        paint(a, A_ALL, 'hdp2-a-t hdp2-a-cnt hdp2-a-side hdp2-a-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Measuring Re-identification Risk ======================= */
  var N2 = notes('hdp-k-anonymity', [
    ['h1', '# k-anonymity'],
    ['p1', '- Every row looks like at least k − 1 others'],
    ['p2', '- k = size of the smallest group'],
    ['', ''],
    ['h2', '# Step 1: generalise'],
    ['p3', '- Exact age → decade · postcode → area'],
    ['', ''],
    ['h3', '# Step 2: suppress rare rows'],
    ['p4', '- Remove or mask what still stands alone'],
    ['', ''],
    ['h4', '# Risk'],
    ['p5', '- Chance of picking the right person ≤ 1 / k'],
    ['', ''],
    ['h5', '# k is not enough'],
    ['p6', '- One group, one diagnosis: it leaks anyway'],
    ['p7', '- l-diversity: at least l different values per group'],
    ['', ''],
    ['h6', '# Measure, fix, measure again'],
    ['p8', '- Coarser data is safer but less useful']
  ]);
  /* [age, sex, postcode, diagnosis] */
  var KR = [[34, 'F', '160-0023', 'Diabetes'], [36, 'F', '160-0011', 'Asthma'], [38, 'F', '160-0023', 'Diabetes'],
    [41, 'M', '164-0001', 'Gout'], [45, 'M', '164-0012', 'Hypertension'], [47, 'M', '164-0001', 'Diabetes'],
    [52, 'F', '160-0011', 'Depression'], [55, 'F', '160-0023', 'Depression'], [58, 'F', '160-0011', 'Depression'],
    [33, 'M', '164-0012', 'Asthma'], [37, 'M', '164-0001', 'Gout'], [81, 'F', '160-0023', 'Dementia']];
  var band = function (age) { var d = Math.floor(age / 10) * 10; return d + '–' + (d + 9); };
  var area = function (pc) { return pc.slice(0, 3) + '-****'; };
  var keyRaw = function (r) { return r[0] + '|' + r[1] + '|' + r[2]; };
  var keyGen = function (r) { return band(r[0]) + '|' + r[1] + '|' + area(r[2]); };
  var sizes = function (key, keep) {
    var c = {};
    KR.forEach(function (r, i) { if (keep(i)) c[key(r)] = (c[key(r)] || 0) + 1; });
    return KR.map(function (r, i) { return keep(i) ? c[key(r)] : 0; });
  };
  var all = function () { return true; };
  var SZ_RAW = sizes(keyRaw, all), SZ_GEN = sizes(keyGen, all);
  var SUPP = KR.map(function (r, i) { return SZ_GEN[i] < 2; });
  var SZ_SUP = sizes(keyGen, function (i) { return !SUPP[i]; });
  var kOf = function (sz) { return Math.min.apply(null, sz.filter(function (v) { return v > 0; })); };
  var K_RAW = kOf(SZ_RAW), K_GEN = kOf(SZ_GEN), K_SUP = kOf(SZ_SUP);
  var N_SUPP = SUPP.filter(Boolean).length, UNIQ_RAW = SZ_RAW.filter(function (v) { return v === 1; }).length;
  /* groups after suppression, in order of first appearance: key -> {rows, dx set} */
  var GK = [], GROUP = KR.map(function (r, i) {
    if (SUPP[i]) return -1;
    var k = keyGen(r), g = GK.indexOf(k);
    if (g < 0) { GK.push(k); g = GK.length - 1; }
    return g;
  });
  var LDIV = GK.map(function (k, g) {
    var seen = {};
    KR.forEach(function (r, i) { if (GROUP[i] === g) seen[r[3]] = 1; });
    return Object.keys(seen).length;
  });
  var L_MIN = Math.min.apply(null, LDIV), L_BAD = LDIV.indexOf(L_MIN);
  var RISK_MAX = Math.round(100 / K_SUP), RISK_3 = Math.round(100 / 3);
  if (K_RAW !== 1 || UNIQ_RAW !== 12 || K_GEN !== 1 || N_SUPP !== 1 || K_SUP !== 2 || GK.length !== 4 || L_MIN !== 1 || L_BAD !== 2 || RISK_MAX !== 50)
    throw new Error('hdp-k-anonymity: data drifted');
  var GTONE = ['blue', 'green', 'purple', 'amber'];
  var B_ROWS = range(KR.length).map(function (i) { return 'hdp2-b-t-r' + i; });
  var B_ALL = ['hdp2-b-t', 'hdp2-b-k', 'hdp2-b-side', 'hdp2-b-moral'];
  var bc = function (i, k) { return 'hdp2-b-t-' + i + '-' + k; };
  var bSide = function (a, html) { a.text('hdp2-b-side', html); };
  /* mode: 0 raw · 1 kinds marked · 2 raw sizes · 3 generalised · 4 suppressed · 5 l-diversity */
  var bTable = function (a, mode) {
    var gen = mode >= 3;
    [1, 2, 3].forEach(function (k) { tone(a, 'hdp2-b-t-h-' + k, mode >= 1 ? 'amber' : ''); });
    tone(a, 'hdp2-b-t-h-4', mode >= 1 ? 'purple' : '');
    KR.forEach(function (r, i) {
      var sup = mode >= 4 && SUPP[i];
      a.text(bc(i, 1), sup ? '*' : gen ? band(r[0]) : String(r[0]));
      a.text(bc(i, 3), sup ? '*' : gen ? area(r[2]) : r[2]);
      a.text(bc(i, 5), mode < 2 ? '' : sup ? '—' : String(mode >= 4 ? SZ_SUP[i] : gen ? SZ_GEN[i] : SZ_RAW[i]));
      tone(a, B_ROWS[i], gen && !sup ? (mode >= 4 ? GTONE[GROUP[i]] : (SZ_GEN[i] < 2 ? 'red' : GTONE[GK.indexOf(keyGen(r)) < 0 ? 0 : GK.indexOf(keyGen(r))])) : (mode === 2 ? 'red' : ''));
    });
    mark(a, B_ROWS, mode >= 4 ? B_ROWS.filter(function (id, i) { return SUPP[i]; }) : [], 'hdp-x');
    mark(a, B_ROWS, mode === 5 ? B_ROWS.filter(function (id, i) { return GROUP[i] === L_BAD; }) : [], 'hdp-hot');
  };
  var bK = function (a, text, t) { a.text('hdp2-b-k', text); tone(a, 'hdp2-b-k', t); };
  S.push({
    level: 'mid', id: 'hdp-k-anonymity', title: 'Measuring Re-identification Risk', pillar: 'De-identification', file: 'k-anonymity.md',
    tag: '<b>k-anonymity</b> measures how many people share each combination of quasi-identifiers; <b>l-diversity</b> checks that a group does not share one secret.',
    code: N2.code,
    html: table('hdp2-b-t', 16, 16, [32, 70, 44, 86, 108, 58], ['#', 'Age', 'Sex', 'Postcode', 'Diagnosis', 'Group'],
        KR.map(function (r, i) { return [String(i + 1), String(r[0]), r[1], r[2], r[3], '']; })) +
      tag('hdp2-b-k', 16, 352, '', 'gray', 401) +
      side('hdp2-b-side', 16, 290) +
      moral('hdp2-b-moral', 'Measure k and l before release, fix the weak groups, then measure again'),
    steps: [
      { line: N2.at('h1'), say: 'A study wants this table. Before release, ask: can anyone <b>single out</b> one row?', run: function (a) {
        bTable(a, 0); bK(a, '12 rows · not yet measured', 'gray');
        bSide(a, hd('k-anonymity') + li('A table is <b>k-anonymous</b> if every row shares its quasi-identifiers with at least k − 1 other rows.') + li('Then an attacker can narrow a person down to a group of k, but not to one row.'));
        paint(a, B_ALL, 'hdp2-b-t hdp2-b-k hdp2-b-side');
      }, wait: 3600 },
      { line: N2.at('p1'), say: 'Age, sex and postcode are the <b>quasi-identifiers</b> (amber). The diagnosis is the <b>sensitive attribute</b> (purple).', run: function (a) {
        bTable(a, 1); bK(a, '12 rows · not yet measured', 'gray');
        bSide(a, hd('Choose the quasi-identifiers') + li('Ask what an outsider could know: a neighbour, a newsletter, social media.') + li('That list decides which columns we group on.'));
        paint(a, B_ALL, 'hdp2-b-t hdp2-b-k hdp2-b-side');
      }, wait: 3600 },
      { line: N2.at('p2'), say: fmt('Group rows with the same age, sex and postcode. Every group has size 1: <b>k = {k}</b>, and {u} of 12 rows are unique.', { k: K_RAW, u: UNIQ_RAW }), run: function (a) {
        bTable(a, 2); bK(a, fmt('k = {k} · {u} of 12 rows unique', { k: K_RAW, u: UNIQ_RAW }), 'red');
        bSide(a, hd('k = 1') + li('Each row is the only one with its combination.') + li('Anyone who knows those three facts finds the diagnosis.', 'hdp-no'));
        paint(a, B_ALL, 'hdp2-b-t hdp2-b-k hdp2-b-side');
      }, wait: 3800 },
      { line: N2.at('h2', 'p3'), say: 'Step 1, <b>generalise</b>: ages become decades and postcodes become areas. Rows now fall into groups.', run: function (a) {
        bTable(a, 3); bK(a, fmt('k = {k} · one row still stands alone', { k: K_GEN }), 'red');
        bSide(a, hd('Generalise') + li('Less detail, so more people share each value.') + li('One woman in her 80s is still the only one of her kind.', 'hdp-no'));
        paint(a, B_ALL, 'hdp2-b-t hdp2-b-k hdp2-b-side');
      }, wait: 3800 },
      { line: N2.at('h3', 'p4'), say: fmt('Step 2, <b>suppress</b> the row that still stands alone. Now the smallest group has {k} rows: <b>k = {k}</b>.', { k: K_SUP }), run: function (a) {
        bTable(a, 4); bK(a, fmt('k = {k} · {n} row suppressed', { k: K_SUP, n: N_SUPP }), 'amber');
        bSide(a, hd('Suppress') + li('Rare rows are removed or masked with *.') + li('Old and rare-disease patients are often the ones at risk, so check what suppression does to the study.'));
        paint(a, B_ALL, 'hdp2-b-t hdp2-b-k hdp2-b-side');
      }, wait: 3800 },
      { line: N2.at('h4', 'p5'), say: fmt('<b>Risk ≤ 1 / k</b>: in the smallest group an attacker has up to a {r}% chance of picking the right person; in groups of 3, about {r3}%.', { r: RISK_MAX, r3: RISK_3 }), run: function (a) {
        bTable(a, 4); bK(a, fmt('k = {k} · worst-case risk {r}%', { k: K_SUP, r: RISK_MAX }), 'amber');
        bSide(a, hd('From k to risk') + li(fmt('Smallest group: {k} rows → up to {r}%.', { k: K_SUP, r: RISK_MAX })) +
          li('Wider releases usually set a higher target, such as k = 5 or more, decided before you start.'));
        paint(a, B_ALL, 'hdp2-b-t hdp2-b-k hdp2-b-side');
      }, wait: 4000 },
      { line: N2.at('h5', 'p6', 'p7'), say: 'But look at the purple group: all three women in their 50s have <b>depression</b>. Knowing she is in the group is enough.', run: function (a) {
        bTable(a, 5); bK(a, fmt('k = {k}, but l = {l} in one group', { k: K_SUP, l: L_MIN }), 'red');
        bSide(a, hd('l-diversity') + li('Each group should hold at least <b>l</b> different sensitive values.') + li('Here one group has only one value, so the diagnosis leaks without picking a row.', 'hdp-no'));
        paint(a, B_ALL, 'hdp2-b-t hdp2-b-k hdp2-b-side');
      }, wait: 4000 },
      { line: N2.at('h6'), say: 'Fix the weak group: <b>coarsen</b> more, suppress, or leave the column out. Then <b>measure again</b>.', run: function (a) {
        bTable(a, 5); bK(a, fmt('k = {k}, but l = {l} in one group', { k: K_SUP, l: L_MIN }), 'red');
        bSide(a, hd('Options') + li('Merge age bands, for example 30–49 and 50–69.') + li('Release the diagnosis only as a broader category.') + li('Or keep this table inside a secure workspace instead of releasing it.'));
        paint(a, B_ALL, 'hdp2-b-t hdp2-b-k hdp2-b-side');
      }, wait: 3800 },
      { line: N2.at('h6', 'p8'), say: 'Every fix makes data <b>safer but less useful</b>. Agree targets with the study team first, then measure, fix and measure again.', run: function (a) {
        bTable(a, 4); bK(a, fmt('k = {k} · worst-case risk {r}%', { k: K_SUP, r: RISK_MAX }), 'amber');
        bSide(a, hd('Remember') + li('k protects against <b>finding</b> a row.') + li('l protects against <b>learning</b> the secret anyway.') + li('Neither stops linking with new outside data, so keep contracts and controls too.'));
        paint(a, B_ALL, 'hdp2-b-t hdp2-b-k hdp2-b-side hdp2-b-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. A Privacy-Safe Data Platform ======================= */
  var N3 = notes('hdp-platform', [
    ['h1', '# A privacy-safe data platform'],
    ['h2', '# 1. Sources'],
    ['p1', '- EHR, lab and claims feed in'],
    ['h3', '# 2. Raw zone'],
    ['p2', '- Few engineers, every access logged'],
    ['h4', '# 3. Pseudonymise'],
    ['p3', '- Name and numbers → a token'],
    ['p4', '- The key is kept apart, by another team'],
    ['h5', '# 4. De-identified zone'],
    ['p5', '- Coarsen quasi-identifiers, measure k'],
    ['h6', '# 5. Secure workspace'],
    ['p6', '- Code goes in, only checked results come out'],
    ['h7', '# 6. Access control and audit'],
    ['p7', '- Role + purpose decide access'],
    ['p8', '- Every look is logged and reviewed'],
    ['h8', '# 7. KPIs'],
    ['p9', '- Pseudonymised share, reviews, alerts, requests']
  ]);
  /* [icon, name, sub, x, y, w, tone] */
  var PN = [['🏥', 'EHR', 'notes, orders', 16, 30, 96, 'blue'], ['🧪', 'Lab', 'results', 16, 120, 96, 'blue'], ['🧾', 'Claims', 'レセプト', 16, 210, 96, 'blue'],
    ['🗃️', 'Raw zone', 'restricted', 128, 120, 102, 'red'], ['🔀', 'Pseudonymise', 'name → token', 246, 120, 108, 'amber'],
    ['🔑', 'Key vault', 'another team', 246, 232, 108, 'purple'], ['🗄️', 'De-id zone', 'coarsened', 370, 120, 108, 'green'],
    ['🔒', 'Workspace', 'no downloads', 370, 232, 108, 'green'], ['👩‍💻', 'Analyst', 'gets results', 370, 336, 108, 'gray']];
  var PW = ['M 112 61 C 120 61 118 151 126 151', 'M 112 151 L 126 151', 'M 112 241 C 120 241 118 151 126 151',
    'M 230 151 L 244 151', 'M 354 151 L 368 151', 'M 300 184 L 300 230', 'M 424 184 L 424 230', 'M 424 296 L 424 334'];
  var PW_CLS = ['', '', '', '', 'hdp-ok', 'dashed', 'hdp-ok', 'hdp-ok'];
  /* KPIs: [name, formula, numerator, denominator, good] ; the last one is a median of days */
  var KPI = [['Datasets pseudonymised', 'pseudonymised ÷ datasets', 18, 20, '100% of shared data'], ['Access reviews on time', 'done on time ÷ due', 46, 50, '95% or more'],
    ['Alerts checked in 24 h', 'checked ÷ alerts', 27, 30, '100%']];
  var REQ_DAYS = [4, 6, 9, 12, 21];
  var median = function (v) { var s = v.slice().sort(function (x, y) { return x - y; }); return s[Math.floor(s.length / 2)]; };
  var pct = function (k) { return Math.round(100 * KPI[k][2] / KPI[k][3]); };
  var REQ_MED = median(REQ_DAYS);
  if (pct(0) !== 90 || pct(1) !== 92 || pct(2) !== 90 || REQ_MED !== 9 || PN.length !== 9 || PW.length !== 8) throw new Error('hdp-platform: data drifted');
  var C_N = range(PN.length).map(function (k) { return 'hdp2-c-n' + k; });
  var C_W = range(PW.length).map(function (k) { return 'hdp2-c-w' + k; });
  var C_ALL = C_N.concat(['hdp2-c-tok', 'hdp2-c-log', 'hdp2-c-kpi', 'hdp2-c-side', 'hdp2-c-moral']);
  var cSide = function (a, html) { a.text('hdp2-c-side', html); };
  var cOn = function (a, on) { mark(a, C_N, on, 'hdp-on'); };
  var KROWS = KPI.map(function (k, i) { return [k[0], k[1], fmt('{p}%', { p: pct(i) }), k[4]]; })
    .concat([['Disclosure requests', 'median days to answer', fmt('{d} days', { d: REQ_MED }), 'without delay']]);
  S.push({
    level: 'mid', id: 'hdp-platform', title: 'A Privacy-Safe Data Platform', pillar: 'Systems & KPIs', file: 'platform.md',
    tag: 'A sample architecture: <b>pseudonymise</b> early, keep the key apart, analyse in a <b>secure workspace</b>, and log every look.',
    code: N3.code,
    html: svg(PW.map(function (d, k) { return wire('hdp2-c-w' + k, d, { cls: PW_CLS[k], marker: k === 5 ? 'none' : undefined }); }).join('')) +
      PN.map(function (n, k) { return node('hdp2-c-n' + k, n[3], n[4], n[5], n[0], n[1], n[2], n[6], 62); }).join('') +
      I('hdp2-c-tok', 128, 30, '<b>Hana Mori · 0123-4567</b><br>→ <b>PT-4821</b>', { w: 226, cls: 'card amber hdp-c hidden' }) +
      I('hdp2-c-log', 16, 300, hd('Audit log (sample)') +
        li('09:12 · Dr Abe · opened PT-0042 · own patient', 'hdp-yes') + li('09:40 · Clerk Ono · opened PT-0007 · not her ward', 'hdp-no'),
        { w: 338, cls: 'card gray hidden' }) +
      table('hdp2-c-kpi', 16, 16, [132, 132, 70, 122], ['KPI', 'Formula', 'Now', 'Good'], KROWS).replace('hdp-tbl', 'hdp-tbl hdp-wrap') +
      side('hdp2-c-side', 16, 290) +
      moral('hdp2-c-moral', 'Pseudonymise early, keep the key apart, analyse in place, and log every look'),
    steps: [
      { line: N3.at('h1', 'h2', 'p1'), say: 'Data arrives from the <b>EHR</b>, the <b>lab</b> and <b>claims</b>. All of it is identifiable health data.', run: function (a) {
        cOn(a, C_N.slice(0, 3));
        cSide(a, hd('Sources') + li('Each system has its own patient ID and formats.') + li('Standards such as HL7 FHIR make the feeds easier to join.'));
        paint(a, C_ALL, C_N.slice(0, 3).concat(['hdp2-c-side'])); wires(a, C_W, '');
      }, wait: 3400 },
      { line: N3.at('h3', 'p2'), say: 'Everything lands first in a <b>raw zone</b>: fully identifiable, so only a few engineers can enter, and every access is logged.', run: function (a) {
        cOn(a, C_N[3]);
        cSide(a, hd('Raw zone') + li('The most dangerous place: treat it like the EHR itself.') + li('No analysts, no exports, short retention.', 'hdp-no'));
        paint(a, C_ALL, C_N.slice(0, 4).concat(['hdp2-c-side'])); wires(a, C_W, C_W.slice(0, 3));
        a.send('hdp2-c-n0', 'hdp2-c-n3', '▪'); a.later(300, function () { a.send('hdp2-c-n2', 'hdp2-c-n3', '▪'); });
      }, wait: 3600 },
      { line: N3.at('h4', 'p3'), say: '<b>Pseudonymisation</b> swaps names and numbers for a <b>token</b>, so analysts can link a patient’s records without seeing who it is.', run: function (a) {
        cOn(a, C_N[4]);
        cSide(a, hd('Tokens') + li('The same patient always gets the same token, so records still join.') + li('Dates and other quasi-identifiers are handled in the next zone.'));
        paint(a, C_ALL, C_N.slice(0, 5).concat(['hdp2-c-tok', 'hdp2-c-side'])); wires(a, C_W, C_W.slice(0, 4));
        a.send('hdp2-c-n3', 'hdp2-c-n4', '▪');
      }, wait: 3800 },
      { line: N3.at('p4'), say: 'The key that maps tokens back to people sits in a <b>separate vault</b>, run by another team.', run: function (a) {
        cOn(a, C_N[5]);
        cSide(a, hd('Still personal data') + li('Whoever holds the key can reverse the tokens.') + li('So pseudonymised data is still personal data, and must be protected as such.', 'hdp-no'));
        paint(a, C_ALL, C_N.slice(0, 6).concat(['hdp2-c-side'])); wires(a, C_W, C_W.slice(0, 4).concat([C_W[5]]));
      }, wait: 3600 },
      { line: N3.at('h5', 'p5'), say: 'In the <b>de-identified zone</b>, quasi-identifiers are coarsened and k is measured, as in the last lesson.', run: function (a) {
        cOn(a, C_N[6]);
        cSide(a, hd('De-identified zone') + li('Birth date → year, postcode → area, rare values suppressed.') + li('Datasets here are built for one approved purpose each.'));
        paint(a, C_ALL, C_N.slice(0, 7).concat(['hdp2-c-side'])); wires(a, C_W, C_W.slice(0, 6));
        a.send('hdp2-c-n4', 'hdp2-c-n6', '▪');
      }, wait: 3600 },
      { line: N3.at('h6', 'p6'), say: 'Analysts work in a <b>secure workspace</b>: their code runs next to the data, and only <b>checked results</b> come out.', run: function (a) {
        cOn(a, [C_N[7], C_N[8]]);
        cSide(a, hd('Data stays, results leave') + li('No downloads, no copy and paste out.') + li('Results are checked before release; many teams block counts below a set size, such as 10.'));
        paint(a, C_ALL, C_N.concat(['hdp2-c-side'])); wires(a, C_W, C_W);
        a.send('hdp2-c-n7', 'hdp2-c-n8', '📊');
      }, wait: 3800 },
      { line: N3.at('h7', 'p7', 'p8'), say: '<b>Role and purpose</b> decide who sees what, and the <b>audit log</b> records every look, so unusual access stands out.', run: function (a) {
        cOn(a, []);
        cSide(a, hd('Access control') + li('A doctor sees their own patients in the EHR; an analyst sees only the de-id zone.') + li('“Break-glass” emergency access is allowed, but always reviewed.') + li('Insiders looking up neighbours are a common cause of incidents.', 'hdp-no'));
        paint(a, C_ALL, C_N.slice(3).concat(['hdp2-c-log', 'hdp2-c-side'])); wires(a, C_W, C_W.slice(3));
        a.flash('hdp2-c-log');
      }, wait: 4000 },
      { line: N3.at('h8', 'p9'), say: 'Run it with <b>KPIs</b>: how much data is pseudonymised, access reviews and alerts on time, and how fast patients get answers.', run: function (a) {
        cOn(a, []);
        cSide(a, hd('Reading the KPIs') + li(fmt('{n} of {t} datasets pseudonymised: find the other {r}.', { n: KPI[0][2], t: KPI[0][3], r: KPI[0][3] - KPI[0][2] })) +
          li(fmt('{n} of {t} access reviews on time.', { n: KPI[1][2], t: KPI[1][3] })) + li('Under the APPI, disclosure requests are answered without delay.'));
        paint(a, C_ALL, 'hdp2-c-kpi hdp2-c-side'); wires(a, C_W, '');
      }, wait: 4200 },
      { line: N3.at('h1'), say: 'The whole picture: identifiable data stays <b>left</b>, only pseudonymised and checked data moves <b>right</b>, and every step is logged.', run: function (a) {
        cOn(a, [C_N[4], C_N[5], C_N[7]]);
        cSide(a, hd('Design rules') + li('Pseudonymise as early as possible.') + li('Keep the key apart.') + li('Bring the analyst to the data, not the data to the analyst.'));
        paint(a, C_ALL, C_N.concat(['hdp2-c-side', 'hdp2-c-moral'])); wires(a, C_W, C_W);
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hdp-consent': {
      facts: [
        ['Purpose of use (利用目的)', 'what the data will be used for; APPI requires it to be specified and notified or published'],
        ['Notice', 'posters, website and leaflets that tell patients the purposes of use'],
        ['Opt-in consent', 'the person actively agrees, for example by ticking an unticked box'],
        ['Withdrawal', 'the person takes back consent; future use on that basis must stop'],
        ['Consent register', 'a record of who agreed to which scope, when and on which form version']
      ],
      pitfalls: [
        'One form that bundles care, research and marketing into a single signature.',
        'Vague purposes such as “to improve our services”.',
        'Keeping consent on paper only, so nobody checks it before an export.',
        'Forgetting that an old form version may not cover a new use such as AI.'
      ],
      uses: [
        'Designing the consent screen of a patient portal or health app.',
        'Building the export check for a research data request.',
        'Reviewing a hospital’s posted purposes before a new project starts.'
      ],
      interview: [
        { q: 'When is a hospital’s posted notice not enough?', a: 'When the use goes beyond care, such as a study, a vendor’s own product or marketing. Those need their own basis: consent, anonymised data, research rules or a special law.' },
        { q: 'How would you make consent checkable?', a: 'Store it as data: patient, scope, date, form version and withdrawal date. Filter every export by it automatically, and measure coverage and withdrawal time.' }
      ]
    },
    'hdp-k-anonymity': {
      facts: [
        ['k-anonymity', 'every row shares its quasi-identifier values with at least k − 1 other rows'],
        ['Equivalence class', 'a group of rows with the same quasi-identifier values; k is the size of the smallest one'],
        ['Generalisation', 'replacing a value with a broader one: age → age band, postcode → area'],
        ['Suppression', 'removing or masking rows or values that still stand alone'],
        ['l-diversity', 'each group holds at least l different values of the sensitive attribute']
      ],
      pitfalls: [
        'Measuring k on the wrong set of quasi-identifiers.',
        'Reaching a high k but leaving a group where everyone shares one diagnosis.',
        'Suppressing so much that the rare patients a study needs disappear.',
        'Treating k as a guarantee: new outside data can still enable linking.'
      ],
      uses: [
        'Checking a research extract before it leaves the hospital.',
        'Agreeing a release target (for example k = 5) with a data requester.',
        'Explaining to a client why a table cannot be released as it is.'
      ],
      interview: [
        { q: 'What is k in k-anonymity and how do you compute it?', a: 'Group rows by their quasi-identifier values; k is the size of the smallest group. The worst-case chance of picking the right person is at most 1 / k.' },
        { q: 'Why is k-anonymity alone not enough?', a: 'If everyone in a group shares the same sensitive value, knowing a person is in the group reveals it. l-diversity requires several different values per group.' }
      ]
    },
    'hdp-platform': {
      facts: [
        ['Pseudonymisation', 'replacing direct identifiers with a token; reversible by whoever holds the key'],
        ['Key vault', 'a separate, tightly controlled store of the token-to-person mapping'],
        ['Secure workspace', 'an environment where analysts run code next to the data and only checked results leave'],
        ['Break-glass access', 'emergency access beyond normal rights, always logged and reviewed afterwards'],
        ['Audit log', 'a record of who looked at or changed which record, when and from where']
      ],
      pitfalls: [
        'Calling pseudonymised data anonymous: it is still personal data.',
        'Keeping the key in the same database as the tokens.',
        'Letting analysts download extracts “just for this once”.',
        'Collecting audit logs that nobody ever reviews.'
      ],
      uses: [
        'Drawing the target architecture for a hospital data warehouse project.',
        'Writing access-control rules by role and purpose.',
        'Setting up a monthly privacy KPI report for the data governance board.'
      ],
      interview: [
        { q: 'Where would you pseudonymise in a health data pipeline, and why?', a: 'As early as possible after ingestion, so only a small, locked raw zone holds identifiable data. Keep the key in a separate vault run by another team.' },
        { q: 'Name two KPIs for a health data platform.', a: 'For example the share of datasets pseudonymised, access reviews done on time, unusual-access alerts checked within 24 hours, and days to answer disclosure requests.' }
      ]
    }
  });
})();
