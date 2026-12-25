/* Healthcare Data & Privacy track: Foundations lessons (level 'core'):
 * why health data is special, the journey of a record (primary and secondary use), identifiers and
 * quasi-identifiers, and who is who (holders, vendors, third parties).
 * Stage is 800 x 450 px. NOTES panel; steps point at note lines by short keys (notes() below), so the Japanese
 * copy stays aligned. Every step paints its full end state (paint/wires/mark set every toggled item).
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * Shared stage kit: core.css (hdp-*); this level: hdp1-*.
 * People, companies and figures are fictional examples. General education, not legal or medical advice; facts as of 2026. */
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

  /* ======================= 1. Why Health Data Is Special ======================= */
  var N1 = notes('hdp-why-special', [
    ['h1', '# Why health data is special'],
    ['p1', 'It joins who you are with what is wrong with you'],
    ['', ''],
    ['h2', '# A leak cannot be undone'],
    ['p2', '- Password: reset it · card: reissue it'],
    ['p3', '- Diagnosis: true for the rest of your life'],
    ['', ''],
    ['h3', '# The harms'],
    ['p4', '- Discrimination at work, in insurance and loans'],
    ['p5', '- Stigma: mental health, infections, addiction'],
    ['p6', '- Genetic data also exposes your relatives'],
    ['p7', '- Records outlive the visit by years'],
    ['', ''],
    ['h4', '# Privacy is about context'],
    ['p8', '- Doctor → pharmacist: expected'],
    ['p9', '- Hospital → employer: a breach of trust'],
    ['', ''],
    ['h5', '# Valuable, so wanted'],
    ['p10', '- Research, public health, AI training'],
    ['p11', '- Also a target: ransomware, insiders'],
    ['', ''],
    ['h6', '# So laws give it extra rules'],
    ['p12', '- Japan APPI: 要配慮個人情報'],
    ['p13', '- EU GDPR: special category · US HIPAA: PHI']
  ]);
  /* [label, value, kind]  kind: id = identity, hl = health */
  var REC = [['Name', 'Hana Mori', 'id'], ['Born', '1985-05-12', 'id'], ['Insurance no.', '0123-4567', 'id'],
    ['Diagnosis', 'Type 2 diabetes', 'hl'], ['Medicine', 'Metformin', 'hl'], ['HbA1c', '7.4%', 'hl']];
  /* [icon, what leaked, what you can do, tone] */
  var LEAK = [['🔑', 'Password', 'reset it in minutes', 'green'], ['💳', 'Card number', 'reissued in a few days', 'green'],
    ['🏠', 'Home address', 'move house: rarely done', 'amber'], ['🩺', 'Diagnosis', 'can never be changed', 'red']];
  var HARM = [['💼', 'Work', 'hiring, promotion'], ['🏦', 'Money', 'insurance, loans'], ['🗣️', 'Stigma', 'mental health, HIV'], ['👪', 'Family', 'relationships, marriage']];
  /* family tree: [label, x, y, tested?] */
  var FAM = [['Father', 120, 40], ['Mother', 300, 40], ['Hana', 120, 170, 1], ['Brother', 300, 170], ['Daughter', 120, 300]];
  var FAM_REL = FAM.filter(function (f) { return !f[3]; }).length;
  var ID_N = REC.filter(function (r) { return r[2] === 'id'; }).length;
  if (REC.length !== 6 || ID_N !== 3 || LEAK.length !== 4 || FAM_REL !== 4) throw new Error('hdp-why-special: data drifted');
  /* context flows: [icon, who, sub, ok?, x, y] */
  var FLOW = [['👩‍⚕️', 'Her doctor', 'treats her', 1, 250, 20], ['💊', 'Pharmacist', 'fills the prescription', 1, 250, 110],
    ['🔬', 'Researcher', 'with safeguards', 1, 250, 200], ['🏢', 'Her employer', 'no care role', 0, 250, 290]];

  var A_REC = REC.map(function (r, k) { return 'hdp1-a-f' + k; });
  var A_LEAK = range(4).map(function (k) { return 'hdp1-a-k' + k; });
  var A_FAM = range(FAM.length).map(function (k) { return 'hdp1-a-m' + k; });
  var A_FW = range(4).map(function (k) { return 'hdp1-a-fw' + k; });
  var A_FN = range(4).map(function (k) { return 'hdp1-a-fn' + k; });
  var A_MW = ['hdp1-a-mw0', 'hdp1-a-mw1', 'hdp1-a-mw2', 'hdp1-a-mw3', 'hdp1-a-mw4'];
  var A_ALL = ['hdp1-a-rec', 'hdp1-a-harm', 'hdp1-a-famt', 'hdp1-a-time', 'hdp1-a-pat', 'hdp1-a-val', 'hdp1-a-atk', 'hdp1-a-law0', 'hdp1-a-law1', 'hdp1-a-law2',
    'hdp1-a-side', 'hdp1-a-moral'].concat(A_LEAK, A_FAM, A_FN);
  var aSide = function (a, html) { a.text('hdp1-a-side', html); };
  var aFields = function (a, on) {
    REC.forEach(function (r, k) { tone(a, 'hdp1-a-f' + k, on ? (r[2] === 'id' ? 'blue' : 'purple') : ''); });
  };
  var fx = function (f) { return f[1] + 27; }, fy = function (f) { return f[2] + 54; };
  S.push({
    level: 'core', id: 'hdp-why-special', title: 'Why Health Data Is Special', pillar: 'Sensitivity', file: 'why-special.md',
    tag: 'A health record joins <b>who you are</b> with <b>what is wrong with you</b>, and a leak can never be undone.',
    code: N1.code,
    html: svg(
      wire('hdp1-a-mw0', 'M ' + fx(FAM[0]) + ' ' + fy(FAM[0]) + ' L ' + fx(FAM[2]) + ' ' + (FAM[2][2] - 2), { marker: 'none' }) +
      wire('hdp1-a-mw1', 'M ' + (FAM[1][1] + 27) + ' ' + fy(FAM[1]) + ' C ' + (FAM[1][1] + 27) + ' 130 ' + fx(FAM[2]) + ' 120 ' + fx(FAM[2]) + ' ' + (FAM[2][2] - 2), { marker: 'none' }) +
      wire('hdp1-a-mw2', 'M ' + (FAM[1][1] + 27) + ' ' + fy(FAM[1]) + ' L ' + (FAM[3][1] + 27) + ' ' + (FAM[3][2] - 2), { marker: 'none' }) +
      wire('hdp1-a-mw3', 'M ' + fx(FAM[2]) + ' ' + fy(FAM[2]) + ' L ' + fx(FAM[4]) + ' ' + (FAM[4][2] - 2), { marker: 'none' }) +
      wire('hdp1-a-mw4', 'M ' + (FAM[0][1] + 56) + ' ' + (FAM[0][2] + 27) + ' L ' + (FAM[1][1] - 2) + ' ' + (FAM[1][2] + 27), { marker: 'none' }) +
      FLOW.map(function (f, k) { return wire('hdp1-a-fw' + k, 'M 150 ' + 204 + ' C 200 204 200 ' + (f[5] + 32) + ' ' + (f[4] - 4) + ' ' + (f[5] + 32), { cls: f[3] ? 'hdp-ok' : 'hdp-bad' }); }).join('')) +
      I('hdp1-a-rec', 16, 16, hd('Patient record · Aoba Clinic') + REC.map(function (r, k) {
        return '<div class="field" id="hdp1-a-f' + k + '"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>';
      }).join(''), { w: 262, cls: 'card blue hdp-rec hidden' }) +
      LEAK.map(function (l, k) {
        return I('hdp1-a-k' + k, 292, 16 + k * 72, '<div class="hdp1-leak"><i>' + l[0] + '</i><div><b>' + l[1] + '</b><small>' + l[2] + '</small></div></div>',
          { w: 190, cls: 'card ' + l[3] + ' hidden' });
      }).join('') +
      I('hdp1-a-harm', 16, 262, hd('If it reaches the wrong people') + '<div class="row">' + HARM.map(function (h) {
        return '<span class="chip red">' + h[0] + ' <b>' + h[1] + '</b> · ' + h[2] + '</span>';
      }).join('') + '</div>', { w: 462, cls: 'card red hidden' }) +
      FAM.map(function (f, k) {
        return I('hdp1-a-m' + k, f[1], f[2], '<i>' + (f[3] ? '🧬' : '👤') + '</i>' + f[0], { w: 54, h: 54, cls: 'hdp1-fam ' + (f[3] ? 'red' : 'amber') + ' hidden' });
      }).join('') +
      I('hdp1-a-famt', 216, 300, fmt('1 genetic test · {n} relatives exposed', { n: FAM_REL }), { w: 250, cls: 'hdp-tag red hidden' }) +
      I('hdp1-a-time', 16, 40, hd('A record outlives the visit') +
        li('<b>Today</b>: Hana, 41, is diagnosed at the clinic.') +
        li('<b>5+ years</b>: Japanese law requires clinics to keep medical charts for at least five years; many keep them longer.') +
        li('<b>Decades</b>: copies in research datasets and backups can live far longer.') +
        li('<b>For life</b>: the diagnosis itself stays true.', 'hdp-no'), { w: 462, cls: 'card amber hidden' }) +
      node('hdp1-a-pat', 30, 172, 120, '🧑', 'Hana', 'her diagnosis', 'blue') +
      FLOW.map(function (f, k) { return node('hdp1-a-fn' + k, f[4], f[5], 200, f[0], f[1], f[2], f[3] ? 'green' : 'red'); }).join('') +
      I('hdp1-a-val', 16, 40, hd('Why it is valuable') + li('New medicines and better treatments') + li('Public health: spotting outbreaks early') + li('Training medical AI'),
        { w: 225, cls: 'card green hidden' }) +
      I('hdp1-a-atk', 253, 40, hd('Why it is attacked') + li('Ransomware can stop a hospital for weeks') + li('Records sell for fraud and blackmail') + li('Curious insiders look up neighbours'),
        { w: 225, cls: 'card red hidden' }) +
      I('hdp1-a-law0', 16, 60, '<b>Japan</b> · APPI<br><span class="hdp-jp">要配慮個人情報</span><br><small>special care-required personal information</small>', { w: 462, cls: 'card purple hidden' }) +
      I('hdp1-a-law1', 16, 160, '<b>EU</b> · GDPR<br>health data is a <b>special category</b>', { w: 462, cls: 'card blue hidden' }) +
      I('hdp1-a-law2', 16, 245, '<b>US</b> · HIPAA<br><b>PHI</b>: protected health information', { w: 462, cls: 'card gray hidden' }) +
      side('hdp1-a-side', 16, 290) +
      moral('hdp1-a-moral', 'You cannot reset a diagnosis: protect it by design, then use it with care'),
    steps: [
      { line: N1.at('h1', 'p1'), say: 'A <b>health record</b> holds identity (name, birth date, insurance number) next to health facts (diagnosis, medicine, lab results).', run: function (a) {
        aFields(a, false);
        aSide(a, hd('Meet Hana') + li('Hana Mori, 41, visits Aoba Clinic (a fictional clinic). Her record is created.') + li('Every later lesson follows records like this one.'));
        paint(a, A_ALL, 'hdp1-a-rec hdp1-a-side'); wires(a, A_MW.concat(A_FW), '');
      }, wait: 3400 },
      { line: N1.at('p1'), say: 'The danger is the <b>combination</b>: blue fields say who she is, purple fields say what is wrong with her.', run: function (a) {
        aFields(a, true);
        aSide(a, hd('Identity + health') + li(fmt('<b>{n} identity fields</b>: anyone can link them to Hana.', { n: ID_N })) +
          li(fmt('<b>{n} health fields</b>: private facts about her body.', { n: REC.length - ID_N })) + li('Either part alone is less harmful. Together they expose a person.'));
        paint(a, A_ALL, 'hdp1-a-rec hdp1-a-side'); wires(a, A_MW.concat(A_FW), '');
        a.flash(A_REC.join(' '));
      }, wait: 3600 },
      { line: N1.at('h2', 'p2', 'p3'), say: 'After a leak you can <b>reset a password</b> or reissue a card, but a <b>diagnosis can never be changed</b>.', run: function (a) {
        aFields(a, true);
        aSide(a, hd('After a leak') + li('Most leaked data can be made useless again: new password, new card.') + li('Health facts stay true. The harm cannot be undone, only prevented.', 'hdp-no'));
        paint(a, A_ALL, ['hdp1-a-rec', 'hdp1-a-side'].concat(A_LEAK)); wires(a, A_MW.concat(A_FW), '');
        a.flash('hdp1-a-k3');
      }, wait: 3800 },
      { line: N1.at('h3', 'p4', 'p5'), say: 'Leaked health data can lead to <b>discrimination</b> at work or in insurance, and to <b>stigma</b> around conditions such as mental illness.', run: function (a) {
        aFields(a, true);
        aSide(a, hd('Real harms') + li('People may be treated differently by employers, lenders or their community.') + li('Some people <b>avoid care</b> if they fear a leak. That harms their health too.'));
        paint(a, A_ALL, 'hdp1-a-rec hdp1-a-harm hdp1-a-side'); wires(a, A_MW.concat(A_FW), '');
      }, wait: 3800 },
      { line: N1.at('p6'), say: 'Genetic results are shared with family: <b>one test</b> also reveals something about parents, siblings and children.', run: function (a) {
        aSide(a, hd('One person, a whole family') + li('Relatives share much of their DNA.') + li(fmt('Hana’s test also says something about <b>{n} relatives</b> who never agreed to it.', { n: FAM_REL })));
        paint(a, A_ALL, A_FAM.concat(['hdp1-a-famt', 'hdp1-a-side'])); wires(a, A_MW.concat(A_FW), A_MW);
        a.flash('hdp1-a-m2');
      }, wait: 3800 },
      { line: N1.at('p7'), say: 'Records <b>outlive the visit</b>: charts are kept for years, and research copies can last for decades.', run: function (a) {
        aSide(a, hd('Long life') + li('The longer data is kept, and the more copies exist, the more chances there are for a leak.') + li('Keep only what you need, for as long as you need it.'));
        paint(a, A_ALL, 'hdp1-a-time hdp1-a-side'); wires(a, A_MW.concat(A_FW), '');
      }, wait: 3800 },
      { line: N1.at('h4', 'p8', 'p9'), say: 'Privacy is about <b>context</b>: the same fact can flow to her pharmacist, but not to her employer.', run: function (a) {
        aSide(a, hd('Expected flows') + li('Doctor and pharmacist: part of her care.', 'hdp-yes') + li('Researcher: possible, with a legal basis and safeguards.', 'hdp-yes') +
          li('Employer: no care role, so the flow breaks her trust.', 'hdp-no'));
        paint(a, A_ALL, ['hdp1-a-pat', 'hdp1-a-side'].concat(A_FN)); wires(a, A_MW.concat(A_FW), A_FW);
      }, wait: 3800 },
      { line: N1.at('h5', 'p10', 'p11'), say: 'Health data is <b>valuable</b> for research and AI, and for the same reason it is a <b>target</b> for attackers and curious insiders.', run: function (a) {
        aSide(a, hd('Two sides') + li('The goal is not to lock data away forever.') + li('It is to <b>use it safely</b>: the right people, the right purpose, the right protection.'));
        paint(a, A_ALL, 'hdp1-a-val hdp1-a-atk hdp1-a-side'); wires(a, A_MW.concat(A_FW), '');
      }, wait: 3800 },
      { line: N1.at('h6', 'p12', 'p13'), say: 'So the law gives health data <b>extra rules</b>: in Japan it is <b>要配慮個人情報</b>, special care-required personal information.', run: function (a) {
        aSide(a, hd('Extra rules') + li('In Japan, getting this kind of data generally needs the person’s <b>prior consent</b>.') + li('The EU and US rules are covered later, only for comparison.'));
        paint(a, A_ALL, 'hdp1-a-law0 hdp1-a-law1 hdp1-a-law2 hdp1-a-side hdp1-a-moral'); wires(a, A_MW.concat(A_FW), '');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. The Journey of a Health Record ======================= */
  var N2 = notes('hdp-data-journey', [
    ['h1', '# The journey of a health record'],
    ['p1', 'One clinic visit creates many data points'],
    ['', ''],
    ['h2', '# Primary use: care and payment'],
    ['p2', '- Electronic record (EHR), lab, pharmacy'],
    ['p3', '- Claims to public insurance (レセプト)'],
    ['', ''],
    ['h3', '# Secondary use: everything else'],
    ['p4', '- Hospital warehouse: quality, management'],
    ['p5', '- Registries, research, pharma, AI'],
    ['', ''],
    ['h4', '# Who pays'],
    ['p6', '- Insurers pay for care, not for data'],
    ['p7', '- Pharma licenses de-identified data'],
    ['p8', '- AI firms partner or pay for access'],
    ['', ''],
    ['h5', '# Every copy is a risk point'],
    ['p9', '- Each hop needs a legal basis and safeguards']
  ]);
  /* data points from one visit: [what, count] */
  var PTS = [['Vital signs', 5], ['Diagnosis codes', 2], ['Prescriptions', 3], ['Lab results', 12], ['Claim lines', 8]];
  var PTS_N = sum(PTS.map(function (p) { return p[1]; }));
  /* nodes: [icon, name, sub, x, y, w, tone] */
  var JN = [['🧑', 'Patient', 'Hana', 16, 170, 92, 'blue'], ['🏥', 'Clinic EHR', 'the record', 130, 170, 104, 'blue'],
    ['🧪', 'Lab', 'tests blood', 130, 34, 104, 'green'], ['💊', 'Pharmacy', 'dispenses', 130, 306, 104, 'green'],
    ['🗄️', 'Warehouse', 'hospital copy', 262, 170, 110, 'amber'], ['🧾', 'Claims', 'to the insurer', 262, 306, 110, 'green'],
    ['📊', 'Registry', 'public health', 404, 34, 136, 'purple'], ['🎓', 'Researchers', 'university', 404, 124, 136, 'purple'],
    ['🏭', 'Pharma', 'real-world data', 404, 214, 136, 'purple'], ['🤖', 'AI developer', 'trains models', 404, 304, 136, 'purple']];
  var COPIES = JN.length - 1;
  if (PTS_N !== 30 || COPIES !== 9) throw new Error('hdp-data-journey: data drifted');
  var jc = function (k) { return { x: JN[k][3] + JN[k][5] / 2, y: JN[k][4] + 32 }; };
  var JW = [
    'M 108 202 L 128 202', 'M 182 168 L 182 100', 'M 182 236 L 182 304', 'M 234 202 L 260 202', 'M 224 236 L 268 304'
  ].concat([6, 7, 8, 9].map(function (k) { var c = jc(k); return 'M 372 202 C 390 202 386 ' + c.y + ' 402 ' + c.y; }));
  var B_N = range(JN.length).map(function (k) { return 'hdp1-b-n' + k; });
  var B_W = range(JW.length).map(function (k) { return 'hdp1-b-w' + k; });
  var B_ALL = B_N.concat(['hdp1-b-r1', 'hdp1-b-r2', 'hdp1-b-pts', 'hdp1-b-cp', 'hdp1-b-side', 'hdp1-b-moral']);
  /* who pays: node index -> money label shown in the node's subtitle */
  var MONEY = { 5: '¥ care fees', 8: '¥ licence fee', 9: '¥ partnership' };
  var bSide = function (a, html, money) {
    a.text('hdp1-b-side', html);
    JN.forEach(function (n, k) { a.text('hdp1-b-n' + k + '-s', money && MONEY[k] ? MONEY[k] : n[2]); tone(a, 'hdp1-b-n' + k, money && MONEY[k] ? 'amber' : n[6]); });
  };
  var bShow = function (n) { return B_N.slice(0, n); };
  S.push({
    level: 'core', id: 'hdp-data-journey', title: 'The Journey of a Health Record', pillar: 'Value chain', file: 'journey.md',
    tag: 'Data made for <b>care</b> (primary use) travels on to research, pharma and AI (<b>secondary use</b>).',
    code: N2.code,
    html: I('hdp1-b-r1', 120, 14, '<span class="region-l">primary use</span>', { w: 262, h: 378, cls: 'hdp1-region hidden' }) +
      I('hdp1-b-r2', 394, 14, '<span class="region-l">secondary use</span>', { w: 156, h: 378, cls: 'hdp1-region amber hidden' }) +
      svg(JW.map(function (d, k) { return wire('hdp1-b-w' + k, d, {}); }).join('')) +
      JN.map(function (n, k) { return node('hdp1-b-n' + k, n[3], n[4], n[5], n[0], n[1], n[2], n[6], 64); }).join('') +
      tag('hdp1-b-pts', 16, 250, fmt('{n} data points', { n: PTS_N }), 'blue', 100) +
      tag('hdp1-b-cp', 16, 330, fmt('{n} copies', { n: COPIES }), 'red', 100) +
      side('hdp1-b-side', 16, 230) +
      moral('hdp1-b-moral', 'Care is primary use; every other use needs its own basis and safeguards'),
    steps: [
      { line: N2.at('h1', 'p1'), say: 'Hana visits Aoba Clinic. The doctor writes into the <b>electronic health record</b> (EHR): this is where her data is born.', run: function (a) {
        bSide(a, hd('Where data is born') + li('An <b>EHR</b> (電子カルテ) stores notes, orders, results and prescriptions.') + li('Let’s follow where her record travels next.'));
        paint(a, B_ALL, bShow(2).concat(['hdp1-b-side'])); wires(a, B_W, 'hdp1-b-w0');
        a.send('hdp1-b-n0', 'hdp1-b-n1', '🩺');
      }, wait: 3400 },
      { line: N2.at('p1'), say: fmt('One short visit creates about <b>{n} data points</b>: vital signs, codes, prescriptions, lab results and claim lines.', { n: PTS_N }), run: function (a) {
        bSide(a, hd('One visit') + PTS.map(function (p) { return li(fmt('<b>{n}</b> × {w}', { n: p[1], w: p[0] })); }).join(''));
        paint(a, B_ALL, bShow(2).concat(['hdp1-b-pts', 'hdp1-b-side'])); wires(a, B_W, 'hdp1-b-w0');
      }, wait: 3800 },
      { line: N2.at('h2', 'p2'), say: 'Orders go to the <b>lab</b> and the <b>pharmacy</b>, and results come back. Each keeps its own copy.', run: function (a) {
        bSide(a, hd('Care needs sharing') + li('The lab gets her sample and ID; the pharmacy gets the prescription.') + li('This sharing is expected: it is part of treating her.', 'hdp-yes'));
        paint(a, B_ALL, bShow(4).concat(['hdp1-b-side'])); wires(a, B_W, 'hdp1-b-w0 hdp1-b-w1 hdp1-b-w2');
        a.send('hdp1-b-n1', 'hdp1-b-n2', '🧪'); a.later(500, function () { a.send('hdp1-b-n1', 'hdp1-b-n3', '💊'); });
      }, wait: 3600 },
      { line: N2.at('p3'), say: 'To get paid, the clinic sends a monthly <b>claim</b> (レセプト) through a claims review body to her public insurer.', run: function (a) {
        bSide(a, hd('Payment') + li('In Japan, almost everyone has public health insurance.') + li('Claims carry diagnoses and treatments, so they are health data too.'));
        paint(a, B_ALL, bShow(4).concat(['hdp1-b-n5', 'hdp1-b-side'])); wires(a, B_W, 'hdp1-b-w0 hdp1-b-w1 hdp1-b-w2 hdp1-b-w4');
        a.send('hdp1-b-n1', 'hdp1-b-n5', '🧾');
      }, wait: 3600 },
      { line: N2.at('h2'), say: 'Care and payment together are the <b>primary use</b>: the reason the data was collected in the first place.', run: function (a) {
        bSide(a, hd('Primary use') + li('Treating the patient, and billing for that treatment.') + li('Patients expect it, and the law allows it as part of care.', 'hdp-yes'));
        paint(a, B_ALL, bShow(4).concat(['hdp1-b-n5', 'hdp1-b-r1', 'hdp1-b-side'])); wires(a, B_W, 'hdp1-b-w0 hdp1-b-w1 hdp1-b-w2 hdp1-b-w4');
      }, wait: 3400 },
      { line: N2.at('h3', 'p4'), say: 'The hospital also copies records into a <b>data warehouse</b> to measure quality and run the business.', run: function (a) {
        bSide(a, hd('The warehouse') + li('Joins EHR, lab and claims data for reports and dashboards.') + li('It is the usual starting point for any secondary use.'));
        paint(a, B_ALL, bShow(6).concat(['hdp1-b-r1', 'hdp1-b-side'])); wires(a, B_W, B_W.slice(0, 5));
        a.send('hdp1-b-n1', 'hdp1-b-n4', '🗄️');
      }, wait: 3400 },
      { line: N2.at('p5'), say: '<b>Secondary use</b> is any use beyond her care: disease registries, academic research, pharma studies and AI training.', run: function (a) {
        bSide(a, hd('Secondary use') + li('It can bring big benefits: new drugs, better guidelines, earlier diagnosis.') + li('But Hana did not visit the clinic for this. It needs its <b>own basis</b>.', 'hdp-no'));
        paint(a, B_ALL, B_N.concat(['hdp1-b-r1', 'hdp1-b-r2', 'hdp1-b-side'])); wires(a, B_W, B_W);
        [6, 7, 8, 9].forEach(function (k, i) { a.later(i * 260, function () { a.send('hdp1-b-n4', 'hdp1-b-n' + k, '▪'); }); });
      }, wait: 3800 },
      { line: N2.at('h4', 'p6', 'p7', 'p8'), say: 'Money follows the data: insurers pay for <b>care</b>, while pharma and AI firms pay for <b>access</b> to de-identified data.', run: function (a) {
        bSide(a, hd('A data business') + li('<b>Real-world data</b> (RWD) firms license de-identified records to pharma.') + li('AI firms often sign research partnerships with hospitals.') + li('Who earns from the data is a trust question for patients.'), true);
        paint(a, B_ALL, B_N.concat(['hdp1-b-r1', 'hdp1-b-r2', 'hdp1-b-side'])); wires(a, B_W, B_W);
      }, wait: 4000 },
      { line: N2.at('h5', 'p9'), say: fmt('Her record now lives in <b>{n} places</b>. Every copy is a place it can leak, so each hop needs a legal basis and safeguards.', { n: COPIES }), run: function (a) {
        bSide(a, hd('Count the copies') + li('Fewer copies and fewer fields mean less risk.') + li('The rest of this track is about making each hop safe.'));
        paint(a, B_ALL, B_N.concat(['hdp1-b-r1', 'hdp1-b-r2', 'hdp1-b-cp', 'hdp1-b-side', 'hdp1-b-moral'])); wires(a, B_W, B_W);
        a.flash(B_N.slice(1).join(' '));
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Identifiers and Quasi-Identifiers ======================= */
  var N3 = notes('hdp-identifiers', [
    ['h1', '# Identifiers and quasi-identifiers'],
    ['', ''],
    ['h2', '# Direct identifiers: name a person alone'],
    ['p1', '- Name, insurance number, My Number'],
    ['p2', '- Phone, email, address, face photo'],
    ['', ''],
    ['h3', '# Quasi-identifiers: identify in combination'],
    ['p3', '- Birth date, sex, postcode'],
    ['p4', '- Visit dates, job, a rare condition'],
    ['', ''],
    ['h4', '# Sensitive attribute: what must stay private'],
    ['p5', '- Diagnosis, medicine, test result'],
    ['', ''],
    ['h5', '# The trap'],
    ['p6', '- Remove names → quasi-identifiers still unique'],
    ['p7', '- Link with a public list → name is back'],
    ['', ''],
    ['h6', '# Hidden identifiers'],
    ['p8', '- Free-text notes, images, device IDs']
  ]);
  var IDH = ['Name', 'Insurance no.', 'Birth date', 'Sex', 'Postcode', 'Diagnosis'];
  var IDW = [86, 90, 84, 38, 72, 96];
  var IDR = [
    ['Hana Mori', '0123-4567', '1985-05-12', 'F', '160-0023', 'Diabetes'],
    ['Kenji Abe', '0456-7712', '1979-11-03', 'M', '160-0023', 'Asthma'],
    ['Yui Sato', '0789-2231', '1992-02-28', 'F', '164-0001', 'Depression'],
    ['Taro Ito', '0234-9981', '1960-07-19', 'M', '160-0011', 'Hypertension'],
    ['Mai Kato', '0567-3345', '1988-09-07', 'F', '164-0012', 'Diabetes'],
    ['Sho Ueda', '0891-6650', '1979-01-22', 'M', '164-0001', 'Gout']
  ];
  var KIND = ['id', 'id', 'qi', 'qi', 'qi', 'sa'];
  /* how many rows are unique on a key */
  var uniq = function (key) {
    var c = {};
    IDR.forEach(function (r) { var k = key(r); c[k] = (c[k] || 0) + 1; });
    return IDR.filter(function (r) { return c[key(r)] === 1; }).length;
  };
  var U_FULL = uniq(function (r) { return r[2] + '|' + r[3] + '|' + r[4]; });
  var U_YEAR = uniq(function (r) { return r[2].slice(0, 4) + '|' + r[3]; });
  var U_DEC = uniq(function (r) { return r[2].slice(0, 3) + '|' + r[3]; });
  var LINK = 0; /* the newsletter names row 0 */
  if (U_FULL !== 6 || U_YEAR !== 4 || U_DEC !== 2 || IDR[LINK][5] !== IDR[4][5]) throw new Error('hdp-identifiers: data drifted');
  var C_ROWS = range(IDR.length).map(function (i) { return 'hdp1-c-t-r' + i; });
  var C_ALL = ['hdp1-c-t', 'hdp1-c-pub', 'hdp1-c-u', 'hdp1-c-res', 'hdp1-c-note', 'hdp1-c-side', 'hdp1-c-moral'];
  var cell = function (i, k) { return 'hdp1-c-t-' + i + '-' + k; };
  /* paint the table: mode 0 raw · 1 ids marked · 2 ids removed · 3 all kinds marked · 4 birth year only */
  var cTable = function (a, mode, hot) {
    IDH.forEach(function (h, k) {
      var t = '';
      if (mode >= 1 && KIND[k] === 'id') t = 'red';
      if (mode >= 3 && KIND[k] === 'qi') t = 'amber';
      if (mode >= 3 && KIND[k] === 'sa') t = 'purple';
      tone(a, 'hdp1-c-t-h-' + k, t);
      IDR.forEach(function (r, i) {
        var gone = mode >= 2 && KIND[k] === 'id';
        var v = gone ? '—' : (mode >= 4 && k === 2 ? r[2].slice(0, 4) : r[k]);
        a.text(cell(i, k), v);
        tone(a, cell(i, k), mode === 1 && KIND[k] === 'id' ? 'red' : '');
        if (gone) a.add(cell(i, k), 'hdp-gone'); else a.rm(cell(i, k), 'hdp-gone');
      });
    });
    mark(a, C_ROWS, hot ? C_ROWS : [], 'hdp-hot');
    tone(a, C_ROWS, '');
  };
  var cSide = function (a, html) { a.text('hdp1-c-side', html); };
  S.push({
    level: 'core', id: 'hdp-identifiers', title: 'Identifiers and Quasi-Identifiers', pillar: 'Identity', file: 'identifiers.md',
    tag: 'Removing names is not enough: <b>quasi-identifiers</b> such as birth date, sex and postcode identify people in combination.',
    code: N3.code,
    html: svg(wire('hdp1-c-lw', 'M 16 266 C 2 236 2 80 13 56', { cls: 'hdp-bad' })) +
      table('hdp1-c-t', 16, 16, IDW, IDH, IDR) +
      I('hdp1-c-pub', 16, 236, hd('Community newsletter (public)') + '“Happy birthday to <b>Hana Mori</b> of 160-0023, born 12 May 1985!”', { w: 300, cls: 'card amber hidden' }) +
      I('hdp1-c-res', 330, 246, '<b>Hana Mori</b><br>→ Diabetes', { w: 150, cls: 'card red hidden' }) +
      tag('hdp1-c-u', 16, 206, '', 'red', 300) +
      I('hdp1-c-note', 16, 236, hd('Free-text note, “de-identified” table') +
        '“Pt brought in by daughter <mark>Aya</mark>, a teacher at <mark>Minami Elementary</mark>. Retired <mark>fire chief</mark>.”', { w: 462, cls: 'card red hidden' }) +
      side('hdp1-c-side', 16, 290) +
      moral('hdp1-c-moral', 'Removing names is the start: quasi-identifiers combine into identity'),
    steps: [
      { line: N3.at('h1'), say: 'Here is a small table from Aoba Clinic. Which columns <b>identify a person</b>?', run: function (a) {
        cTable(a, 0);
        cSide(a, hd('Three kinds of column') + li('<b>Direct identifiers</b>: name a person on their own.') + li('<b>Quasi-identifiers</b>: identify people in combination.') + li('<b>Sensitive attributes</b>: the facts we must protect.'));
        paint(a, C_ALL, 'hdp1-c-t hdp1-c-side'); wires(a, 'hdp1-c-lw', '');
      }, wait: 3400 },
      { line: N3.at('h2', 'p1', 'p2'), say: '<b>Direct identifiers</b> point to one person by themselves: name, insurance number, My Number, phone, face photo.', run: function (a) {
        cTable(a, 1);
        cSide(a, hd('Direct identifiers') + li('Japan’s <b>My Number</b> (個人番号) and insurance numbers are unique to one person.') + li('These are always removed or replaced before data is shared.'));
        paint(a, C_ALL, 'hdp1-c-t hdp1-c-side'); wires(a, 'hdp1-c-lw', '');
      }, wait: 3600 },
      { line: N3.at('h2'), say: 'Remove them, and the table <b>looks anonymous</b>. Many teams stop here, and that is the mistake.', run: function (a) {
        cTable(a, 2);
        cSide(a, hd('Looks safe…') + li('No names, no numbers.') + li('But look at what is left: exact birth dates and postcodes.', 'hdp-no'));
        paint(a, C_ALL, 'hdp1-c-t hdp1-c-side'); wires(a, 'hdp1-c-lw', '');
      }, wait: 3400 },
      { line: N3.at('h3', 'p3', 'p4', 'h4', 'p5'), say: '<b>Quasi-identifiers</b> (amber) are harmless alone but identifying together. The <b>sensitive attribute</b> (purple) is what we protect.', run: function (a) {
        cTable(a, 3);
        cSide(a, hd('Quasi-identifiers') + li('Many people share your birth date, your sex or your postcode.') + li('Far fewer share <b>all three</b>.') + li('Visit dates, job and a rare disease work the same way.'));
        paint(a, C_ALL, 'hdp1-c-t hdp1-c-side'); wires(a, 'hdp1-c-lw', '');
      }, wait: 3800 },
      { line: N3.at('p6'), say: fmt('Count them: <b>{n} of {t} rows</b> have a unique birth date + sex + postcode. Each row points to exactly one person.', { n: U_FULL, t: IDR.length }), run: function (a) {
        cTable(a, 3, true);
        a.text('hdp1-c-u', fmt('unique on birth date + sex + postcode: {n} of {t}', { n: U_FULL, t: IDR.length }));
        cSide(a, hd('Unique = findable') + li('If a combination appears once, anyone who knows it can find that row.') + li('In real populations, birth date + sex + postcode is often unique too.'));
        paint(a, C_ALL, 'hdp1-c-t hdp1-c-u hdp1-c-side'); wires(a, 'hdp1-c-lw', '');
      }, wait: 3800 },
      { line: N3.at('p7'), say: 'A public newsletter gives her name with her birth date and postcode. <b>Linking</b> the two puts her name back on the diagnosis.', run: function (a) {
        cTable(a, 3, false);
        mark(a, C_ROWS, C_ROWS[LINK], 'hdp-hot');
        cSide(a, hd('A linkage attack') + li('No hacking needed: just a join on the quasi-identifiers.') + li('This is called <b>re-identification</b>.', 'hdp-no'));
        paint(a, C_ALL, 'hdp1-c-t hdp1-c-pub hdp1-c-res hdp1-c-side'); wires(a, 'hdp1-c-lw', 'hdp1-c-lw');
      }, wait: 4000 },
      { line: N3.at('p6'), say: fmt('Make them coarser: with only birth year + sex, <b>{n} of {t}</b> rows are still unique. With the decade, only {d}.', { n: U_YEAR, t: IDR.length, d: U_DEC }), run: function (a) {
        cTable(a, 4, false);
        tone(a, 'hdp1-c-t-h-4', 'gray'); IDR.forEach(function (r, i) { a.text(cell(i, 4), '—'); a.add(cell(i, 4), 'hdp-gone'); });
        a.text('hdp1-c-u', fmt('unique on birth year + sex: {n} of {t}', { n: U_YEAR, t: IDR.length }));
        cSide(a, hd('Coarser = safer, less useful') + li('Less detail means more people share each combination.') + li('The next level shows how to measure this: <b>k-anonymity</b>.'));
        paint(a, C_ALL, 'hdp1-c-t hdp1-c-u hdp1-c-side'); wires(a, 'hdp1-c-lw', '');
      }, wait: 4000 },
      { line: N3.at('h6', 'p8'), say: 'Identifiers also hide in <b>free text</b>, images and device data, even after the columns are cleaned.', run: function (a) {
        cTable(a, 2, false);
        cSide(a, hd('Hidden identifiers') + li('Doctors write names, places and jobs into notes.') + li('Scans can show faces; device data carries serial numbers.') + li('Review free text and images separately, or leave them out.'));
        paint(a, C_ALL, 'hdp1-c-t hdp1-c-note hdp1-c-side'); wires(a, 'hdp1-c-lw', '');
      }, wait: 4000 },
      { line: N3.at('h5', 'p6', 'p7'), say: 'Treat every column as <b>direct</b>, <b>quasi</b> or <b>sensitive</b>, and judge the risk of the combination, not of each column alone.', run: function (a) {
        cTable(a, 3, false);
        cSide(a, hd('Checklist') + li('1. Remove or replace direct identifiers.') + li('2. List the quasi-identifiers an outsider could know.') + li('3. Measure how unique the combinations are.') + li('4. Check free text and images.'));
        paint(a, C_ALL, 'hdp1-c-t hdp1-c-side hdp1-c-moral'); wires(a, 'hdp1-c-lw', '');
      }, wait: 4200 }
    ]
  });

  /* ======================= 4. Who Is Who: Holders, Vendors and Third Parties ======================= */
  var N4 = notes('hdp-roles', [
    ['h1', '# Who is who around health data'],
    ['', ''],
    ['h2', '# The patient'],
    ['p1', '- The person the data is about'],
    ['p2', '- Can ask to see, correct or stop some uses'],
    ['', ''],
    ['h3', '# The hospital'],
    ['p3', '- Decides why and how data is used'],
    ['p4', '- Answers for security and staff'],
    ['', ''],
    ['h4', '# Entrusted vendors (委託先)'],
    ['p5', '- Work for the hospital’s purpose only'],
    ['p6', '- Hospital must supervise them'],
    ['', ''],
    ['h5', '# Third parties'],
    ['p7', '- Use data for their own purpose'],
    ['p8', '- Need consent or a legal route'],
    ['p9', '- Joint use (共同利用): announced partners'],
    ['', ''],
    ['h6', '# The regulator'],
    ['p10', '- Japan: Personal Information Protection Commission'],
    ['', ''],
    ['h7', '# Abroad, the same idea'],
    ['p11', '- GDPR: controller · processor'],
    ['p12', '- HIPAA: covered entity · business associate']
  ]);
  /* [icon, name, sub, x, y, w, tone] */
  var RN = [['🧑', 'Patient', 'data subject', 16, 172, 104, 'blue'], ['🏥', 'Hospital', 'decides purpose', 160, 172, 124, 'blue'],
    ['⚖️', 'Regulator', 'PPC', 160, 28, 124, 'gray'],
    ['☁️', 'Cloud EHR vendor', 'runs the system', 340, 40, 168, 'green'], ['🧪', 'Lab company', 'tests samples', 340, 116, 168, 'green'],
    ['🎓', 'University', 'own study', 340, 238, 168, 'amber'], ['🏭', 'Pharma company', 'own product', 340, 314, 168, 'amber']];
  var RW = ['M 120 204 L 158 204', 'M 284 194 C 310 194 314 72 338 72', 'M 284 200 C 312 200 316 148 338 148',
    'M 284 210 C 312 210 316 270 338 270', 'M 284 214 C 310 214 314 346 338 346', 'M 222 92 L 222 170'];
  var RW_CLS = ['', 'hdp-ok', 'hdp-ok', 'hdp-warn', 'hdp-warn', 'dashed'];
  /* classify: [flow, answer, tone] */
  var CLS = [['Cloud EHR runs the hospital’s system', 'entrustment', 'green'], ['Pharma wants records for its drug study', 'third party', 'amber'],
    ['Sister hospital, announced in advance', 'joint use', 'blue'], ['Vendor trains its own AI product', 'not entrustment!', 'red']];
  if (RN.length !== 7 || RW.length !== 6 || CLS.length !== 4) throw new Error('hdp-roles: data drifted');
  var D_N = range(RN.length).map(function (k) { return 'hdp1-d-n' + k; });
  var D_W = range(RW.length).map(function (k) { return 'hdp1-d-w' + k; });
  var D_C = range(CLS.length).map(function (k) { return 'hdp1-d-c' + k; });
  var D_ALL = D_N.concat(D_C, ['hdp1-d-g1', 'hdp1-d-g2', 'hdp1-d-cmp', 'hdp1-d-side', 'hdp1-d-moral']);
  var dSide = function (a, html) { a.text('hdp1-d-side', html); };
  var dOn = function (a, on) { mark(a, D_N, on, 'hdp-on'); };
  S.push({
    level: 'core', id: 'hdp-roles', title: 'Who Is Who: Holders, Vendors and Third Parties', pillar: 'Roles', file: 'roles.md',
    tag: 'A vendor working <b>for</b> the hospital is not the same as a third party using data <b>for itself</b>.',
    code: N4.code,
    html: I('hdp1-d-g1', 326, 18, '<span class="region-l">entrusted</span>', { w: 196, h: 172, cls: 'hdp1-region hidden' }) +
      I('hdp1-d-g2', 326, 212, '<span class="region-l">third parties</span>', { w: 196, h: 172, cls: 'hdp1-region amber hidden' }) +
      svg(RW.map(function (d, k) { return wire('hdp1-d-w' + k, d, { cls: RW_CLS[k], marker: k === 5 ? 'none' : undefined }); }).join('')) +
      RN.map(function (n, k) { return node('hdp1-d-n' + k, n[3], n[4], n[5], n[0], n[1], n[2], n[6], 64); }).join('') +
      CLS.map(function (c, k) {
        return I('hdp1-d-c' + k, 16, 20 + k * 92, '<b>' + c[0] + '</b><br><span class="hdp-tag ' + c[2] + '">' + c[1] + '</span>', { w: 300, cls: 'card ' + c[2] + ' hdp-card hidden' });
      }).join('') +
      I('hdp1-d-cmp', 16, 30, hd('Same roles, different names') +
        '<div class="hdp-tr hdp-th"><span style="width:96px">Role</span><span style="width:118px">Japan APPI</span><span style="width:108px">EU GDPR</span><span style="width:128px">US HIPAA</span></div>' +
        '<div class="hdp-tr"><span style="width:96px">decides</span><span style="width:118px">business operator</span><span style="width:108px">controller</span><span style="width:128px">covered entity</span></div>' +
        '<div class="hdp-tr"><span style="width:96px">works for it</span><span style="width:118px">entrustee</span><span style="width:108px">processor</span><span style="width:128px">business associate</span></div>' +
        '<div class="hdp-tr"><span style="width:96px">contract</span><span style="width:118px">entrustment</span><span style="width:108px">Art. 28 terms</span><span style="width:128px">BAA</span></div>',
        { w: 478, cls: 'card gray hdp-card hdp1-cmp hidden' }) +
      side('hdp1-d-side', 16, 252) +
      moral('hdp1-d-moral', 'Ask of every flow: whose purpose is this, and what makes it lawful?'),
    steps: [
      { line: N4.at('h1', 'h2', 'p1', 'p2'), say: 'The <b>patient</b> is the person the data is about. They can ask to see their record, correct it, or stop some uses.', run: function (a) {
        dOn(a, D_N[0]);
        dSide(a, hd('The patient') + li('Also called the <b>data subject</b>.') + li('In Japan, people can ask for disclosure, correction or a stop to some uses of their data.'));
        paint(a, D_ALL, [D_N[0], 'hdp1-d-side']); wires(a, D_W, '');
      }, wait: 3400 },
      { line: N4.at('h3', 'p3', 'p4'), say: 'The <b>hospital</b> decides why and how the data is used, so it answers for security, staff and every vendor.', run: function (a) {
        dOn(a, D_N[1]);
        dSide(a, hd('The hospital') + li('Tells patients the <b>purpose of use</b>.') + li('Keeps data safe and supervises staff.') + li('Stays responsible even when a vendor does the work.'));
        paint(a, D_ALL, D_N.slice(0, 2).concat(['hdp1-d-side'])); wires(a, D_W, 'hdp1-d-w0');
      }, wait: 3600 },
      { line: N4.at('h4', 'p5'), say: '<b>Entrusted vendors</b> (委託先), such as a cloud EHR or a lab, handle data only for the hospital’s purpose.', run: function (a) {
        dOn(a, [D_N[3], D_N[4]]);
        dSide(a, hd('Entrustment (委託)') + li('Under Japan’s APPI, handing data to a vendor for your own purpose is not a third-party provision.') + li('So it does not need the patient’s consent for that handover.', 'hdp-yes'));
        paint(a, D_ALL, D_N.slice(0, 2).concat(D_N.slice(3, 5), ['hdp1-d-g1', 'hdp1-d-side'])); wires(a, D_W, 'hdp1-d-w0 hdp1-d-w1 hdp1-d-w2');
        a.send('hdp1-d-n1', 'hdp1-d-n3', '▪');
      }, wait: 3800 },
      { line: N4.at('p6'), say: 'But the hospital must <b>supervise</b> them: choose them carefully, sign a contract and check how they protect the data.', run: function (a) {
        dOn(a, D_N[1]);
        dSide(a, hd('Supervision') + li('A contract on purpose, security, sub-contractors and deletion.') + li('Regular checks or audits.') + li('A vendor that reuses the data for itself breaks the deal.', 'hdp-no'));
        paint(a, D_ALL, D_N.slice(0, 2).concat(D_N.slice(3, 5), ['hdp1-d-g1', 'hdp1-d-side'])); wires(a, D_W, 'hdp1-d-w0 hdp1-d-w1 hdp1-d-w2');
      }, wait: 3600 },
      { line: N4.at('h5', 'p7', 'p8'), say: '<b>Third parties</b> such as a university or a pharma company use the data for <b>their own</b> purpose, so they need consent or another legal route.', run: function (a) {
        dOn(a, [D_N[5], D_N[6]]);
        dSide(a, hd('Third-party provision') + li('For health data in Japan, the <b>opt-out</b> route of the APPI is not allowed.') + li('Usual routes: consent, anonymised data, research rules, or special laws such as the Next-Generation Medical Infrastructure Act.'));
        paint(a, D_ALL, D_N.slice(0, 2).concat(D_N.slice(3), ['hdp1-d-g1', 'hdp1-d-g2', 'hdp1-d-side'])); wires(a, D_W, D_W.slice(0, 5));
      }, wait: 4200 },
      { line: N4.at('p9'), say: '<b>Joint use</b> (共同利用) lets named partners, such as hospitals in one group, share data within a scope announced in advance.', run: function (a) {
        dOn(a, D_N[1]);
        dSide(a, hd('Joint use') + li('Announce in advance: the partners, the data items, the purpose and who is responsible.') + li('It is not a free pass: the purpose must match what was announced.'));
        paint(a, D_ALL, D_N.slice(0, 2).concat(D_N.slice(3), ['hdp1-d-g1', 'hdp1-d-g2', 'hdp1-d-side'])); wires(a, D_W, D_W.slice(0, 5));
      }, wait: 3800 },
      { line: N4.at('h6', 'p10'), say: 'In Japan the <b>Personal Information Protection Commission</b> (PPC) supervises, and receives reports when health data leaks.', run: function (a) {
        dOn(a, D_N[2]);
        dSide(a, hd('Oversight') + li('PPC: 個人情報保護委員会.') + li('The health ministry (MHLW) adds guidelines for medical information systems.'));
        paint(a, D_ALL, D_N.concat(['hdp1-d-g1', 'hdp1-d-g2', 'hdp1-d-side'])); wires(a, D_W, D_W);
      }, wait: 3600 },
      { line: N4.at('h7', 'p11', 'p12'), say: 'Other laws use <b>different words for the same roles</b>: controller and processor in the EU, covered entity and business associate in the US.', run: function (a) {
        dOn(a, []);
        dSide(a, hd('For comparison only') + li('Each law has its own details: never copy a rule from one country to another.') + li('The idea is shared: who decides, who only does the work.'));
        paint(a, D_ALL, 'hdp1-d-cmp hdp1-d-side'); wires(a, D_W, '');
      }, wait: 4000 },
      { line: N4.at('h4', 'h5', 'p9'), say: 'Quick check: the same data can be entrustment, third-party provision or joint use. A vendor using it for <b>its own product</b> is no longer entrustment.', run: function (a) {
        dOn(a, []);
        dSide(a, hd('Ask of every flow') + li('Whose <b>purpose</b> is it?') + li('Which <b>route</b> makes it lawful?') + li('Which <b>contract</b> covers it?'));
        paint(a, D_ALL, D_C.concat(['hdp1-d-side', 'hdp1-d-moral'])); wires(a, D_W, '');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hdp-why-special': {
      facts: [
        ['Health data', 'information about a person’s body or mind: diagnoses, medicines, test results, genetics, care history'],
        ['要配慮個人情報', 'Japan APPI category, “special care-required personal information”; it includes medical history and health check results'],
        ['Special category', 'EU GDPR term for sensitive data such as health, genetic and biometric data; processing is banned unless an exception applies'],
        ['PHI', 'US HIPAA term: protected health information held by health plans, providers and their partners'],
        ['Contextual integrity', 'the idea that privacy means information flowing in ways that fit the context it was shared in']
      ],
      pitfalls: [
        'Treating health data like any other customer data in analytics or marketing tools.',
        'Thinking a leak is only a security problem: for patients it is a lasting personal harm.',
        'Forgetting that genetic data is about relatives too.',
        'Keeping copies “just in case” long after the purpose has ended.'
      ],
      uses: [
        'Explaining to a product team why a health feature needs a privacy review before launch.',
        'Deciding which fields a reporting dashboard really needs.',
        'Writing the “why we protect this” part of a staff training session.'
      ],
      interview: [
        { q: 'Why is health data treated more strictly than, say, purchase history?', a: 'It joins identity with intimate facts that cannot be changed after a leak, it can lead to discrimination and stigma, and genetic data affects relatives. That is why laws such as Japan’s APPI give it a special category with stricter rules.' },
        { q: 'Does “special” mean it should never be used?', a: 'No. It is valuable for care, research and AI. The aim is safe use: a clear legal basis, the minimum data, strong security and respect for the context it was collected in.' }
      ]
    },
    'hdp-data-journey': {
      facts: [
        ['Primary use', 'using data for the reason it was collected: the patient’s care and the billing for it'],
        ['Secondary use', 'any other use: quality improvement, research, registries, product development, AI training'],
        ['EHR', 'electronic health record (電子カルテ): notes, orders, results and prescriptions'],
        ['Claims (レセプト)', 'monthly bills from providers to public insurers in Japan; they carry diagnoses and treatments'],
        ['Real-world data (RWD)', 'data from routine care, claims or devices, as opposed to data from a clinical trial']
      ],
      pitfalls: [
        'Assuming that a use inside the same hospital is automatically primary use.',
        'Losing track of copies: exports, spreadsheets and test environments are copies too.',
        'Treating claims data as “just billing”: it reveals diagnoses.'
      ],
      uses: [
        'Drawing a data-flow map before a privacy impact assessment.',
        'Finding which systems hold a patient’s data when they ask for disclosure.',
        'Explaining to a pharma client where real-world data comes from.'
      ],
      interview: [
        { q: 'What is the difference between primary and secondary use?', a: 'Primary use is the reason the data was collected: treating and billing the patient. Secondary use is everything beyond that, such as research or AI training, and it needs its own legal basis and safeguards.' },
        { q: 'Why map data flows before a project?', a: 'Every copy and hop is a place data can leak or be misused. A map shows where the legal basis, the contracts and the security controls must be.' }
      ]
    },
    'hdp-identifiers': {
      facts: [
        ['Direct identifier', 'a value that points to one person by itself: name, insurance number, My Number, phone, face photo'],
        ['Quasi-identifier', 'a value shared by many people that identifies in combination: birth date, sex, postcode, visit dates, job'],
        ['Sensitive attribute', 'the fact that must stay private, such as a diagnosis or test result'],
        ['Linkage attack', 'joining a released table with another source on quasi-identifiers to put names back'],
        ['Re-identification', 'recovering who a supposedly de-identified record belongs to']
      ],
      pitfalls: [
        'Removing names and calling the result anonymous.',
        'Judging each column alone instead of the combination.',
        'Forgetting free text, images and file metadata.',
        'Ignoring what an outsider could already know (newsletters, social media, news).'
      ],
      uses: [
        'Classifying the columns of a dataset before any sharing request.',
        'Reviewing a vendor’s claim that their export is “anonymised”.',
        'Choosing which fields to generalise in a research release.'
      ],
      interview: [
        { q: 'What is a quasi-identifier? Give examples.', a: 'A value that does not name anyone alone but identifies people in combination, such as birth date, sex and postcode, or visit dates and a rare diagnosis.' },
        { q: 'Why is removing names not enough?', a: 'The remaining quasi-identifiers are often unique, so anyone with a second source, such as a public list, can join on them and recover the name.' }
      ]
    },
    'hdp-roles': {
      facts: [
        ['Business operator', 'APPI term (個人情報取扱事業者) for an organisation that handles personal information'],
        ['Entrustment (委託)', 'giving data to a vendor to do work for your purpose; the entrusting party must supervise the vendor'],
        ['Third-party provision', 'giving data to another party for its own use; for health data it needs consent or another legal route'],
        ['Joint use (共同利用)', 'sharing among partners announced in advance, within the announced items and purpose'],
        ['PPC', 'Personal Information Protection Commission (個人情報保護委員会), Japan’s privacy regulator']
      ],
      pitfalls: [
        'Letting a vendor reuse data to improve its own product under an entrustment contract.',
        'Signing a vendor contract with no security, sub-contracting or deletion terms.',
        'Assuming the EU or US role names map one-to-one onto Japanese law.'
      ],
      uses: [
        'Choosing the right contract type before data leaves the hospital.',
        'Answering a vendor questionnaire about data roles.',
        'Explaining to a startup why it cannot train its own model on a client’s data by default.'
      ],
      interview: [
        { q: 'What is the difference between entrustment and third-party provision in Japan?', a: 'In entrustment, a vendor handles data only for the hospital’s purpose and the hospital supervises it. In third-party provision, the receiver uses the data for its own purpose, which for health data needs consent or another legal route.' },
        { q: 'Who is responsible if an entrusted vendor leaks data?', a: 'The vendor is accountable for its failure, but the hospital stays responsible to patients and must show it chose and supervised the vendor properly.' }
      ]
    }
  });
})();
