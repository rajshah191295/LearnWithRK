/* Pharmaceuticals track — Foundations lessons (level 'core').
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by their full text with a finder (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items; wires() draws exactly the
 * listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. Rules described as of 2026. General education, not legal or medical advice.
 * CSS: core.css (every class and id prefixed tpharma-c-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpharma-c-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Year {0} of {1}', 3, 12): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + P + 'li">' + h + '</div>'; };
  var tone = function (a, k, t) { a.rm($(k), TONES); if (t) a.add($(k), t); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('pharma ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var off = all.filter(function (k) { return on.indexOf(k) < 0; });
    if (off.length) a.hide($$(off));
    if (on.length) a.show($$(on));
  };
  var wires = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.draw($(k)); else a.rm($(k), 'drawn'); }); };
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), P + c); else a.rm($(k), P + c); }); };
  var side = function (k, y) { return I($(k), 470, y || 40, '', { w: 310, cls: 'card gray ' + P + 'side hidden' }); };
  var card = function (k, x, y, w, html, t) { return I($(k), x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'card hidden' }); };
  var moral = function (k, text) { return I($(k), 20, 396, '<span>' + text + '</span>', { w: 760, cls: 'moral ' + P + 'moral hidden' }); };
  var node = function (k, x, y, w, h, b, s, t) { return I($(k), x, y, '<b>' + b + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: P + 'node ' + (t || 'gray') + ' hidden' }); };
  var chip = function (k, x, y, w, h, t, c) { return I($(k), x, y, t, { w: w, h: h, cls: P + 'chip ' + (c || 'gray') + ' hidden' }); };
  var cap = function (k, x, y, w, t) { return I($(k), x, y, t, { w: w, cls: P + 'cap hidden' }); };
  var tag = function (k, x, y, w, t, c) { return I($(k), x, y, t, { w: w, cls: P + 'tag ' + (c || 'gray') + ' hidden' }); };
  var bar = function (k, x, y, w, h, t, c, out) { return I($(k), x, y, '<span>' + t + '</span>', { w: w, h: h, cls: P + 'bar ' + (c || 'gray') + (out ? ' ' + P + 'out' : '') + ' hidden' }); };
  var blab = function (k, x, y, w, h, t) { return I($(k), x, y, t, { w: w, h: h, cls: P + 'blab hidden' }); };
  var seg = function (k, x, y, w, h, s, b, c) { return I($(k), x, y, '<span>' + s + '</span>' + (b ? '<b>' + b + '</b>' : ''), { w: w, h: h, cls: P + 'seg ' + (c || 'gray') + ' hidden' }); };
  var row = function (k, x, y, w, i, t, c) { return I($(k), x, y, '<i>' + i + '</i><span>' + t + '</span>', { w: w, cls: P + 'row ' + (c || 'gray') + ' hidden' }); };
  var big = function (k, x, y, w, t, s, c) { return I($(k), x, y, t + (s ? '<small>' + s + '</small>' : ''), { w: w, cls: P + 'big ' + (c || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. How a drug company makes money ======================= */
  var mnCode = [
    '# How a drug company makes money',
    'An originator invents a drug and sells it under patent',
    'The price pays back years of research and many failures',
    '',
    '# Who pays',
    '- Patients get the drug through doctors and pharmacies',
    '- Insurers and governments pay most of the price',
    '- Japan: the national price list (NHI) sets every price',
    '',
    '# Hoshi Pharma in one year (fictional)',
    'Revenue ¥600bn: cost of goods 25%, R&D 20%, SG&A 30%',
    'Operating profit ¥150bn (25%)',
    '',
    '# Exclusivity, then the cliff',
    '- A patent lasts 20 years from filing',
    '- Filed early, so exclusivity on the market is often about 10 years',
    '- An extension can add up to 5 years',
    '- When it ends, generics enter and sales fall fast',
    '',
    '# Generics and biosimilars',
    '- Generic: same active ingredient, shown to be bioequivalent',
    '- Biosimilar: a highly similar copy of a biologic',
    '',
    '# Takeaway',
    'Innovation is paid for in a short window of exclusivity'
  ];
  var mnAt = finder('ph-money', mnCode);
  /* Hoshi Pharma, one year, ¥ billion: [label, value, tone] */
  var MN_REV = 600;
  var MN_PL = [['Cost of goods', 150, 'gray'], ['R&D', 120, 'purple'], ['Sales & admin', 180, 'amber'], ['Profit', 150, 'green']];
  var MN_PCT = MN_PL.map(function (r) { return Math.round(100 * r[1] / MN_REV); });
  /* patent timeline, years from filing */
  var MN_FILE = 0, MN_APPROVE = 11, MN_EXPIRE = 20, MN_PTE = 5, MN_EXCL = MN_EXPIRE - MN_APPROVE;
  /* sales of the top product HP-101 by year, ¥ billion (generics enter after year 4) */
  var MN_SALES = [150, 200, 240, 240, 96, 48], MN_LOE = 4;
  var MN_DROP = Math.round(100 * (MN_SALES[3] - MN_SALES[5]) / MN_SALES[3]);
  if (sum(MN_PL.map(function (r) { return r[1]; })) !== MN_REV || MN_PCT.join() !== '25,20,30,25' || MN_EXCL !== 9 ||
    MN_DROP !== 80 || MN_SALES.length !== 6) throw new Error('ph-money: data');
  var MN_SEGW = 420, MN_PX = MN_SEGW / MN_REV;
  var MN_SX = []; MN_PL.reduce(function (x, r) { MN_SX.push(x); return x + r[1] * MN_PX; }, 20);
  var MN_YX = function (y) { return 30 + 16 * y; };
  var MN_BAR_H = function (v) { return Math.round(v * 0.62); };
  var MN_ALL = ['co', 'doc', 'ins', 'pt', 'nhi', 'plh', 'plt', 'rd', 'op', 'tdev', 'texc', 'text', 'm0', 'm1', 'm2', 'tcap',
    'ch', 'loe', 'gen', 'bio', 'side', 'moral'].concat(keys('s', 4), keys('b', 6), keys('y', 6));
  var MN_W = ['w0', 'w1', 'w2'];
  var MN_FLOW = ['co', 'doc', 'ins', 'pt', 'side'];
  var MN_PLS = ['plh', 'plt', 'side'].concat(keys('s', 4));
  var MN_TL = ['tdev', 'texc', 'm0', 'm1', 'm2', 'tcap', 'side'];
  S.push({
    level: 'core', id: 'ph-money', title: 'How a Drug Company Makes Money', pillar: 'Business', file: 'money.md',
    tag: 'A new medicine earns its money in a <b>short window of patent protection</b>, then generics arrive.',
    code: mnCode.join('\n'),
    html: svg(wire($('w0'), 'M 200 112 L 120 170', {}) + wire($('w1'), 'M 120 232 L 190 290', {}) + wire($('w2'), 'M 350 170 L 280 112', {})) +
      node('co', 140, 50, 180, 62, 'Hoshi Pharma', 'originator · invents drugs', 'purple') +
      node('doc', 20, 170, 170, 62, 'Doctor & pharmacy', 'prescribe and dispense', 'blue') +
      node('ins', 280, 170, 170, 62, 'Insurer / government', 'pays most of the price', 'amber') +
      node('pt', 140, 290, 180, 62, 'Patient', 'takes it, pays a copay', 'green') +
      card('nhi', 20, 40, 430, hd('Japan · NHI drug price list (薬価基準)') +
        li('The government sets a <b>price for every reimbursed drug</b>.') +
        li('Hospitals and pharmacies are paid back at that list price.') +
        li('Prices are revised regularly, and they usually go down.'), 'amber') +
      cap('plh', 20, 56, 430, 'Hoshi Pharma · one year (¥ billion, fictional)') +
      tag('plt', 20, 96, 420, f('Revenue ¥{0}bn', MN_REV), 'blue') +
      MN_PL.map(function (r, k) {
        return seg('s' + k, MN_SX[k], 140, r[1] * MN_PX, 64, r[0], num(r[1]), r[2]);
      }).join('') +
      tag('rd', 20, 226, 420, f('R&amp;D ¥{0}bn = {1}% of revenue: one of the highest of any industry', MN_PL[1][1], MN_PCT[1]), 'purple') +
      tag('op', 20, 276, 420, f('Operating profit ¥{0}bn = {1}% of revenue', MN_PL[3][1], MN_PCT[3]), 'green') +
      cap('tcap', 20, 70, 430, 'Life of one patent (years from filing)') +
      seg('tdev', MN_YX(MN_FILE), 130, MN_YX(MN_APPROVE) - MN_YX(MN_FILE), 50, 'Research &amp; trials', f('{0} yrs', MN_APPROVE), 'blue') +
      seg('texc', MN_YX(MN_APPROVE), 130, MN_YX(MN_EXPIRE) - MN_YX(MN_APPROVE), 50, 'On the market', f('{0} yrs', MN_EXCL), 'green') +
      seg('text', MN_YX(MN_EXPIRE), 130, MN_YX(MN_EXPIRE + MN_PTE) - MN_YX(MN_EXPIRE), 50, 'Extension', f('≤ {0} yrs', MN_PTE), 'amber') +
      tag('m0', 10, 200, 130, f('Filed · year {0}', MN_FILE), 'gray') +
      tag('m1', 150, 200, 130, f('Approved · year {0}', MN_APPROVE), 'blue') +
      tag('m2', 290, 200, 140, f('Expires · year {0}', MN_EXPIRE), 'red') +
      cap('ch', 20, 50, 430, 'HP-101 sales by year (¥ billion, fictional)') +
      MN_SALES.map(function (v, k) {
        var h = MN_BAR_H(v);
        return I($('b' + k), 40 + k * 66, 330 - h, '<span>' + v + '</span>', { w: 46, h: h, style: 'align-items:flex-start;justify-content:center;padding-top:4px',
          cls: P + 'bar ' + (k < MN_LOE ? 'purple' : 'red') + ' hidden' }) +
          cap('y' + k, 30 + k * 66, 338, 66, f('Year {0}', k + 1));
      }).join('') +
      tag('loe', 270, 96, 170, 'Generics enter', 'red') +
      card('gen', 20, 40, 430, hd('Generic (後発医薬品)') +
        li('Same active ingredient, strength and form as the original.') +
        li('Approved by showing <b>bioequivalence</b>, without repeating large trials.') +
        li('So it can be sold for a fraction of the price.'), 'blue') +
      card('bio', 20, 222, 430, hd('Biosimilar (バイオシミラー)') +
        li('A copy of a <b>biologic</b>, a medicine made in living cells.') +
        li('Highly similar, not identical: it needs more studies than a generic.'), 'purple') +
      side('side') +
      moral('moral', 'Innovation is paid for in a short window of exclusivity'),
    steps: [
      { line: mnAt('# How a drug company makes money', 'An originator invents a drug and sells it under patent', 'The price pays back years of research and many failures'), say: 'An <b>originator</b> company invents a medicine and sells it under patent. The price must pay back <b>years of research</b>, including the many projects that failed.', run: function (a) {
        a.text($('side'), hd('Two kinds of company') + li('<b>Originator</b> (新薬メーカー): invents new drugs, spends heavily on research.') +
          li('<b>Generic maker</b> (後発品メーカー): copies drugs after the patent ends, at a low price.'));
        paint(a, MN_ALL, ['co', 'side']); wires(a, MN_W, []);
        a.flash($('co'));
      }, wait: 3800 },
      { line: mnAt('# Who pays', '- Patients get the drug through doctors and pharmacies', '- Insurers and governments pay most of the price'), say: 'The patient takes the drug, but a <b>doctor chooses it</b> and an <b>insurer pays most of the price</b>. Three different parties decide, use and pay.', run: function (a) {
        a.text($('side'), hd('Who decides, who pays') + li('<b>Doctor</b>: prescribes; the pharmacy dispenses.') +
          li('<b>Patient</b>: takes the drug, pays a copay.') + li('<b>Insurer / government</b>: pays the rest, so it pushes prices down.'));
        paint(a, MN_ALL, MN_FLOW); wires(a, MN_W, MN_W);
        a.send($('co'), $('doc'), 'drug');
        a.later(700, function () { a.send($('ins'), $('co'), 'payment'); });
      }, wait: 3800 },
      { line: mnAt('- Japan: the national price list (NHI) sets every price'), say: 'In Japan the government sets <b>one list price</b> for every reimbursed drug: the NHI price (薬価). A company cannot simply choose its own price.', run: function (a) {
        a.text($('side'), hd('Why it matters') + li('Revenue = <b>volume × list price</b>, and the list price is set by the state.') +
          li('Regular price cuts shrink revenue even when volume stays the same.') +
          li('More on this in the Japan lesson.'));
        paint(a, MN_ALL, ['nhi', 'side']); wires(a, MN_W, []);
      }, wait: 3800 },
      { line: mnAt('# Hoshi Pharma in one year (fictional)', 'Revenue ¥600bn: cost of goods 25%, R&D 20%, SG&A 30%'), say: f('Hoshi Pharma earns ¥{0}bn a year. Making the pills costs only {1}%; <b>R&amp;D takes {2}%</b> and sales and admin {3}%.', MN_REV, MN_PCT[0], MN_PCT[1], MN_PCT[2]), run: function (a) {
        a.text($('side'), hd('Where the money goes') + li('<b>Cost of goods</b>: making and packing the product.') +
          li('<b>R&amp;D</b>: discovery and clinical trials.') + li('<b>SG&amp;A</b>: selling, general and admin costs, such as sales reps and medical teams.'));
        paint(a, MN_ALL, MN_PLS); wires(a, MN_W, []);
      }, wait: 4000 },
      { line: mnAt('Operating profit ¥150bn (25%)'), say: f('What is left is an operating profit of <b>{0}%</b>, high next to most industries. It is earned mostly by drugs that are <b>still under patent</b>.', MN_PCT[3]), run: function (a) {
        a.text($('side'), hd('High margin, high risk') + li('Margins are high <b>while</b> a drug is protected.') +
          li('A few top products often bring a large share of all sales.') +
          li('So losing one patent can hurt the whole company.'));
        paint(a, MN_ALL, MN_PLS.concat(['rd', 'op'])); wires(a, MN_W, []);
        a.flash($('s3'));
      }, wait: 4000 },
      { line: mnAt('# Exclusivity, then the cliff', '- A patent lasts 20 years from filing', '- Filed early, so exclusivity on the market is often about 10 years'), say: f('A patent lasts <b>20 years from filing</b>, but it is filed in discovery. Here approval comes in year {0}, so only <b>{1} years</b> are left on the market.', MN_APPROVE, MN_EXCL), run: function (a) {
        a.text($('side'), hd('Why the window is short') + li('Companies file early, before rivals can.') +
          li('Trials and review then use up half the patent life.') +
          li('The years on the market are what pay back R&amp;D.'));
        paint(a, MN_ALL, MN_TL); wires(a, MN_W, []);
        a.flash($('texc'));
      }, wait: 4200 },
      { line: mnAt('- An extension can add up to 5 years'), say: f('Because trials eat patent time, Japan, the US and the EU allow a <b>patent term extension</b> of up to {0} years. Separate data protection also delays generics.', MN_PTE), run: function (a) {
        a.text($('side'), hd('Extra protection') + li('<b>Patent term extension</b>: up to 5 years, for time lost in review.') +
          li('Japan: during the <b>re-examination period</b> (再審査期間, often 8 years for a new active ingredient) a generic cannot be approved.') +
          li('Rules as of 2026; details differ by country.'));
        paint(a, MN_ALL, MN_TL.concat(['text'])); wires(a, MN_W, []);
        a.flash($('text'));
      }, wait: 4400 },
      { line: mnAt('- When it ends, generics enter and sales fall fast'), say: f('When exclusivity ends, generics enter at a much lower price. HP-101 falls from ¥{0}bn to ¥{1}bn in two years: <b>−{2}%</b>. This is the <b>patent cliff</b>.', MN_SALES[3], MN_SALES[5], MN_DROP), run: function (a) {
        a.text($('side'), hd('The patent cliff') + li('Payers and pharmacies switch to the cheaper generic.') +
          li('An originator must launch <b>new drugs</b> before the cliff.') +
          li('That is why the pipeline matters so much.'));
        paint(a, MN_ALL, ['ch', 'loe', 'side'].concat(keys('b', 6), keys('y', 6))); wires(a, MN_W, []);
        a.flash($('b4'));
      }, wait: 4200 },
      { line: mnAt('# Generics and biosimilars', '- Generic: same active ingredient, shown to be bioequivalent', '- Biosimilar: a highly similar copy of a biologic', '# Takeaway', 'Innovation is paid for in a short window of exclusivity'), say: 'A <b>generic</b> proves it behaves the same in the body; a <b>biosimilar</b> copies a biologic and needs more evidence. Both bring prices down after the window closes.', run: function (a) {
        a.text($('side'), hd('Two business models') + li('<b>Originator</b>: high risk, high price, short window.') +
          li('<b>Generic</b>: low risk, low price, high volume and tight costs.') +
          li('Many patients gain when prices fall.'));
        paint(a, MN_ALL, ['gen', 'bio', 'side', 'moral']); wires(a, MN_W, []);
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. The drug pipeline ======================= */
  var plCode = [
    '# The drug pipeline',
    'Seven stages, from an idea to a medicine on the shelf',
    '',
    '# Discovery (about 4 years)',
    'Target → hit → lead → one candidate molecule',
    '',
    '# Preclinical (about 1 year)',
    'Lab and animal safety studies, run under GLP',
    'Then the regulator is told before the first human dose',
    '',
    '# Clinical trials',
    '- Phase I: tens of people; is it safe, what dose?',
    '- Phase II: hundreds of patients; does it work?',
    '- Phase III: thousands of patients; confirm the benefit',
    '',
    '# Review (about 1 year)',
    'A dossier in CTD format goes to PMDA, FDA or EMA',
    '',
    '# Post-marketing',
    'Safety monitoring and new studies, for as long as it is sold',
    '',
    '# Takeaway',
    'About 12 years from idea to patient, in this example'
  ];
  var plAt = finder('ph-pipeline', plCode);
  /* [stage, typical years, tone]; post-marketing has no end */
  var PL_ST = [['Discovery', 4, 'purple'], ['Preclinical', 1, 'purple'], ['Phase I', 1, 'blue'], ['Phase II', 2, 'blue'],
    ['Phase III', 3, 'blue'], ['Review', 1, 'amber'], ['Post-market', 0, 'green']];
  var PL_TOTAL = sum(PL_ST.map(function (s) { return s[1]; }));
  /* people in each trial phase of HP-205 (fictional) */
  var PL_PPL = [['Phase I', 60], ['Phase II', 250], ['Phase III', 2400]];
  if (PL_TOTAL !== 12 || PL_ST.length !== 7 || PL_PPL[2][1] / PL_PPL[0][1] !== 40) throw new Error('ph-pipeline: data');
  var PL_YPX = 35, PL_X = []; PL_ST.reduce(function (x, s) { PL_X.push(x); return x + s[1] * PL_YPX; }, 20);
  var PL_PW = function (n) { return Math.max(44, Math.round(n / 8)); };
  var PL_ALL = ['mol', 'yh', 'pph', 'tot', 'side', 'moral'].concat(keys('c', 7), keys('g', 6), keys('pl', 3), keys('pp', 3));
  var plStage = function (a, k, extra) {
    var on = keys('c', 7).concat(keys('g', Math.min(k + 1, 6)), ['mol', 'yh', 'side'], extra || []);
    paint(a, PL_ALL, on);
    mark(a, keys('c', 7), ['c' + k], 'on');
    mark(a, keys('c', 7), keys('c', 7).filter(function (c) { return c !== 'c' + k; }), 'dim');
    a.move($('mol'), 20 + k * 110 + 41, 82);
  };
  var plPeople = function (n) { return ['pph'].concat(keys('pl', n), keys('pp', n)); };
  S.push({
    level: 'core', id: 'ph-pipeline', title: 'The Drug Pipeline, Stage by Stage', pillar: 'Value chain', file: 'pipeline.md',
    tag: 'One molecule passes <b>seven stages</b>, each answering a harder question with more people and money.',
    code: plCode.join('\n'),
    html: PL_ST.map(function (s, k) { return chip('c' + k, 20 + k * 110, 26, 104, 44, s[0], s[2]); }).join('') +
      I($('mol'), 61, 82, '', { w: 22, h: 22, cls: P + 'dot purple hidden' }) +
      cap('yh', 20, 120, 430, 'Typical years in each stage') +
      PL_ST.slice(0, 6).map(function (s, k) {
        return seg('g' + k, PL_X[k], 146, s[1] * PL_YPX, 46, s[1] > 1 ? f('{0} yrs', s[1]) : f('{0} yr', s[1]), '', s[2]);
      }).join('') +
      cap('pph', 20, 214, 430, 'People in each trial of HP-205 (fictional)') +
      PL_PPL.map(function (p, k) {
        return blab('pl' + k, 20, 238 + k * 40, 90, 32, p[0]) + bar('pp' + k, 120, 238 + k * 40, PL_PW(p[1]), 32, num(p[1]), 'blue');
      }).join('') +
      tag('tot', 20, 360, 420, f('Total ≈ {0} years before the first patient can be prescribed it', PL_TOTAL), 'purple') +
      side('side', 120) +
      moral('moral', 'Each stage asks a harder question, with more people and more money'),
    steps: [
      { line: plAt('# The drug pipeline', 'Seven stages, from an idea to a medicine on the shelf'), say: 'Every new medicine passes the same <b>seven stages</b>. Each one answers a harder question, so each costs more than the last.', run: function (a) {
        a.text($('side'), hd('The questions') + li('Is there a good <b>target</b>? Is the molecule <b>safe</b>?') +
          li('Does it <b>work</b>, at what dose, better than today’s care?') + li('Is it still safe in <b>real use</b>?'));
        paint(a, PL_ALL, keys('c', 7).concat(['side'])); mark(a, keys('c', 7), [], 'on'); mark(a, keys('c', 7), [], 'dim');
        a.move($('mol'), 61, 82);
      }, wait: 3600 },
      { line: plAt('# Discovery (about 4 years)', 'Target → hit → lead → one candidate molecule'), say: 'In <b>discovery</b>, scientists pick a <b>target</b> (often a protein linked to the disease), screen many molecules for a hit, then improve it into one candidate.', run: function (a) {
        a.text($('side'), hd('Discovery') + li('<b>Target</b>: what the drug should act on.') +
          li('<b>Hit → lead</b>: screen thousands of molecules, then optimise the best.') +
          li('<b>Candidate</b>: the one molecule taken forward.'));
        plStage(a, 0);
      }, wait: 4000 },
      { line: plAt('# Preclinical (about 1 year)', 'Lab and animal safety studies, run under GLP', 'Then the regulator is told before the first human dose'), say: 'In <b>preclinical</b> work, lab and animal studies test safety under <b>GLP</b> rules. Then the sponsor tells the regulator before anyone takes the drug.', run: function (a) {
        a.text($('side'), hd('Preclinical') + li('<b>Toxicology</b>: what harm, at what dose?') +
          li('<b>GLP</b>: Good Laboratory Practice, rules for these studies.') +
          li('Japan: a clinical trial notification (治験届). US: an IND.'));
        plStage(a, 1);
      }, wait: 4200 },
      { line: plAt('# Clinical trials', '- Phase I: tens of people; is it safe, what dose?'), say: f('<b>Phase I</b> gives the drug to about {0} people, often healthy volunteers. It checks <b>safety</b> and how the body handles the drug, to choose a dose.', PL_PPL[0][1]), run: function (a) {
        a.text($('side'), hd('Phase I') + li('Small, careful, often in a clinic overnight.') +
          li('<b>Pharmacokinetics</b>: how the body absorbs and clears the drug.') +
          li('Cancer drugs are often tested in patients from the start.'));
        plStage(a, 2, plPeople(1));
      }, wait: 4000 },
      { line: plAt('- Phase II: hundreds of patients; does it work?'), say: f('<b>Phase II</b> treats about {0} patients. It asks the key question for the first time: <b>does it work</b>, and at which dose?', PL_PPL[1][1]), run: function (a) {
        a.text($('side'), hd('Phase II') + li('First sign of <b>efficacy</b> in patients.') +
          li('Compares doses, often against a placebo.') +
          li('Most candidates fail here: the next lesson shows how many.'));
        plStage(a, 3, plPeople(2));
      }, wait: 4000 },
      { line: plAt('- Phase III: thousands of patients; confirm the benefit'), say: f('<b>Phase III</b> enrols about {0} patients at many sites to <b>confirm the benefit</b> and find rarer side effects. It is the longest and most costly stage.', num(PL_PPL[2][1])), run: function (a) {
        a.text($('side'), hd('Phase III') + li('Large, often global, randomised and blinded.') +
          li('Compared with placebo or the current standard of care.') +
          li('Its results are the core of the approval.'));
        plStage(a, 4, plPeople(3));
      }, wait: 4200 },
      { line: plAt('# Review (about 1 year)', 'A dossier in CTD format goes to PMDA, FDA or EMA'), say: 'The company files a <b>dossier</b> in the common CTD format. Regulators such as Japan’s <b>PMDA</b> review it, usually for about a year.', run: function (a) {
        a.text($('side'), hd('Review') + li('<b>CTD</b>: five modules: regional, summaries, quality, nonclinical, clinical.') +
          li('Japan: PMDA reviews, the health ministry (MHLW) approves.') +
          li('Priority review can be faster for urgent needs.'));
        plStage(a, 5, plPeople(3));
      }, wait: 4200 },
      { line: plAt('# Post-marketing', 'Safety monitoring and new studies, for as long as it is sold'), say: 'After approval, the work goes on: <b>pharmacovigilance</b> watches for side effects, and new studies test new uses. This lasts <b>as long as the drug is sold</b>.', run: function (a) {
        a.text($('side'), hd('Post-marketing') + li('Rare side effects appear only in <b>large, real use</b>.') +
          li('Phase IV studies, label updates, new indications.') +
          li('Japan: a re-examination after several years of use.'));
        plStage(a, 6, plPeople(3));
      }, wait: 4200 },
      { line: plAt('# Takeaway', 'About 12 years from idea to patient, in this example'), say: f('Added up, this example takes <b>{0} years</b> from idea to patient. Ten to fifteen years is typical across the industry.', PL_TOTAL), run: function (a) {
        a.text($('side'), hd('Why so long?') + li('Each stage must finish before the next can safely start.') +
          li('Phase III alone often takes several years.') +
          li('Every year saved means more years under patent.'));
        paint(a, PL_ALL, keys('c', 7).concat(keys('g', 6), plPeople(3), ['yh', 'tot', 'side', 'moral']));
        mark(a, keys('c', 7), [], 'on'); mark(a, keys('c', 7), [], 'dim');
        a.move($('mol'), 61, 82);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Attrition and cost ======================= */
  var atCode = [
    '# Attrition: most candidates fail',
    'Follow 100 candidates that enter Phase I (fictional)',
    '',
    '# The funnel',
    '- Phase I → Phase II: 50 of 100 go on (50%)',
    '- Phase II → Phase III: 15 of 50 (30%)',
    '- Phase III → filing: 9 of 15 (60%)',
    '- Filing → approval: 8 of 9',
    '',
    '# Why they fail',
    '- It does not work well enough: the most common reason',
    '- Safety problems; strategy or market reasons',
    '',
    '# What it costs',
    'Each later phase costs much more per trial',
    'Spend on all 100 ÷ 8 approvals = cost per drug',
    'Most of the money is spent on drugs that fail',
    '',
    '# Levers',
    '- Kill weak candidates early, while it is cheap',
    '- Better targets and biomarkers; smarter trial designs',
    '',
    '# Takeaway',
    'Each approved drug also pays for the ones that failed'
  ];
  var atAt = finder('ph-attrition', atCode);
  var AT_N = [100, 50, 15, 9, 8];
  var AT_L = ['Enter Phase I', 'Enter Phase II', 'Enter Phase III', 'Filed', 'Approved'];
  var AT_RATE = AT_N.slice(1).map(function (n, k) { return Math.round(100 * n / AT_N[k]); });
  var AT_OVERALL = Math.round(100 * AT_N[4] / AT_N[0]);
  /* reasons for the 92 failures (fictional): [label, count, tone] */
  var AT_WHY = [['Not effective enough', 48, 'red'], ['Safety', 22, 'amber'], ['Strategy or market', 16, 'purple'], ['Other', 6, 'gray']];
  /* cost per trial, US$ million (illustrative): Phase I, II, III, review; trials run = drugs entering each */
  var AT_COST = [['Phase I', 4], ['Phase II', 15], ['Phase III', 60], ['Review', 3]];
  var AT_SPEND = AT_COST.map(function (c, k) { return c[1] * AT_N[k]; });
  var AT_TOTAL = sum(AT_SPEND);
  var AT_PER = Math.round(AT_TOTAL / AT_N[4]);
  var AT_WIN = AT_N[4] * sum(AT_COST.map(function (c) { return c[1]; }));
  var AT_FAILPCT = Math.round(100 * (AT_TOTAL - AT_WIN) / AT_TOTAL);
  if (AT_RATE.join() !== '50,30,60,89' || AT_OVERALL !== 8 || sum(AT_WHY.map(function (w) { return w[1]; })) !== AT_N[0] - AT_N[4] ||
    AT_SPEND.join() !== '400,750,900,27' || AT_TOTAL !== 2077 || AT_PER !== 260 || AT_WIN !== 656 || AT_FAILPCT !== 68) throw new Error('ph-attrition: data');
  var AT_BW = function (n) { return Math.max(16, Math.round(n * 2.5)); };
  var AT_ALL = ['fh', 'wh', 'ch', 'sh', 'stot', 'per', 'fail', 'lev', 'side', 'moral'].concat(keys('fl', 5), keys('f', 5), keys('r', 4),
    keys('wl', 4), keys('w', 4), keys('cl', 4), keys('c', 4), keys('sl', 4), keys('s', 4));
  var atFunnel = function (n) { return ['fh'].concat(keys('fl', n), keys('f', n), keys('r', n - 1)); };
  S.push({
    level: 'core', id: 'ph-attrition', title: 'Attrition: Why Most Drugs Fail, and What It Costs', pillar: 'Economics', file: 'attrition.md',
    tag: 'Of 100 candidates that reach people, <b>only about 8 are approved</b>, and the winners pay for the losers.',
    code: atCode.join('\n'),
    html: cap('fh', 20, 30, 430, 'Out of 100 candidates entering Phase I (fictional)') +
      AT_N.map(function (n, k) {
        return blab('fl' + k, 20, 62 + k * 54, 130, 40, AT_L[k]) +
          bar('f' + k, 160, 62 + k * 54, AT_BW(n), 40, n, k === 4 ? 'green' : 'blue', AT_BW(n) < 40);
      }).join('') +
      AT_RATE.map(function (r, k) { return tag('r' + k, 380, 70 + (k + 1) * 54, 66, r + '%', k === 1 ? 'red' : 'gray'); }).join('') +
      cap('wh', 20, 40, 430, f('Why the {0} failures stopped (fictional)', AT_N[0] - AT_N[4])) +
      AT_WHY.map(function (w, k) {
        return blab('wl' + k, 20, 80 + k * 52, 150, 38, w[0]) + bar('w' + k, 180, 80 + k * 52, w[1] * 5, 38, w[1], w[2]);
      }).join('') +
      cap('ch', 20, 40, 430, 'Cost of one trial (US$ million, illustrative)') +
      AT_COST.map(function (c, k) {
        return blab('cl' + k, 20, 80 + k * 52, 100, 38, c[0]) + bar('c' + k, 130, 80 + k * 52, Math.max(30, c[1] * 5), 38, c[1], 'amber', c[1] < 6);
      }).join('') +
      cap('sh', 20, 40, 430, 'Spend on all 100 candidates (US$ million)') +
      AT_SPEND.map(function (s, k) {
        return blab('sl' + k, 20, 80 + k * 52, 150, 38, f('{0} × {1}', AT_N[k], AT_COST[k][1])) +
          bar('s' + k, 180, 80 + k * 52, Math.max(30, Math.round(s / 3.6)), 38, num(s), 'amber', s < 100);
      }).join('') +
      tag('stot', 20, 296, 420, f('Total ${0} million for {1} approved drugs', num(AT_TOTAL), AT_N[4]), 'amber') +
      big('per', 20, 70, 430, f('${0}M', AT_PER), 'clinical spend per approved drug', 'purple') +
      big('fail', 20, 200, 430, f('{0}%', AT_FAILPCT), 'of the money went to drugs that failed', 'red') +
      card('lev', 20, 40, 430, hd('Levers that change the maths') +
        li('<b>Fail fast</b>: stop weak candidates in Phase I or II, before Phase III money.') +
        li('<b>Better targets</b>: human genetics and data raise the odds.') +
        li('<b>Biomarkers</b>: pick the patients most likely to respond.') +
        li('<b>Smarter trials</b>: adaptive designs, shared control groups.'), 'green') +
      side('side') +
      moral('moral', 'Each approved drug also pays for the ones that failed'),
    steps: [
      { line: atAt('# Attrition: most candidates fail', 'Follow 100 candidates that enter Phase I (fictional)'), say: 'Follow <b>100 candidates</b> as they enter Phase I. The rates in this lesson are illustrative, close to <b>published industry averages</b>.', run: function (a) {
        a.text($('side'), hd('Attrition') + li('<b>Attrition</b> = the share of candidates that drop out at each stage.') +
          li('Rates differ a lot by disease: cancer is lower, vaccines higher.'));
        paint(a, AT_ALL, atFunnel(1).concat(['side']));
      }, wait: 3600 },
      { line: atAt('# The funnel', '- Phase I → Phase II: 50 of 100 go on (50%)'), say: f('After Phase I, <b>{0} of {1}</b> go on. The rest stop for safety, poor absorption, or because the company changes its plans.', AT_N[1], AT_N[0]), run: function (a) {
        a.text($('side'), hd('Phase I → II') + li(f('{0}% move on.', AT_RATE[0])) + li('Typical stop reasons: side effects, the body clears it too fast.'));
        paint(a, AT_ALL, atFunnel(2).concat(['side']));
        a.flash($('f1'));
      }, wait: 3600 },
      { line: atAt('- Phase II → Phase III: 15 of 50 (30%)'), say: f('Phase II is the big filter: only <b>{0} of {1}</b> go on ({2}%). This is where most drugs show they <b>do not work well enough</b>.', AT_N[2], AT_N[1], AT_RATE[1]), run: function (a) {
        a.text($('side'), hd('Phase II → III') + li('The first real test of efficacy in patients.') +
          li('The idea that worked in animals often fails in people.'));
        paint(a, AT_ALL, atFunnel(3).concat(['side']));
        a.flash($('r1'));
      }, wait: 4000 },
      { line: atAt('- Phase III → filing: 9 of 15 (60%)', '- Filing → approval: 8 of 9'), say: f('Phase III passes {0} of {1}, and the regulator approves {2}. Overall, only <b>{3} of 100</b> become medicines: <b>{4}%</b>.', AT_N[3], AT_N[2], AT_N[4], AT_N[4], AT_OVERALL), run: function (a) {
        a.text($('side'), hd('End to end') + li(f('{0}% × {1}% × {2}% × {3}% ≈ {4}%.', AT_RATE[0], AT_RATE[1], AT_RATE[2], AT_RATE[3], AT_OVERALL)) +
          li('Failing in Phase III hurts most: the most money is already spent.'));
        paint(a, AT_ALL, atFunnel(5).concat(['side']));
        a.flash($('f4'));
      }, wait: 4200 },
      { line: atAt('# Why they fail', '- It does not work well enough: the most common reason', '- Safety problems; strategy or market reasons'), say: f('Of the {0} failures, <b>{1}</b> did not work well enough and {2} had safety problems. Some good drugs stop for <b>business reasons</b>.', AT_N[0] - AT_N[4], AT_WHY[0][1], AT_WHY[1][1]), run: function (a) {
        a.text($('side'), hd('Reasons') + li('<b>Efficacy</b>: no clear benefit over placebo or standard care.') +
          li('<b>Safety</b>: side effects outweigh the benefit.') + li('<b>Strategy</b>: a rival got there first, or the market is too small.'));
        paint(a, AT_ALL, ['wh', 'side'].concat(keys('wl', 4), keys('w', 4)));
      }, wait: 4000 },
      { line: atAt('# What it costs', 'Each later phase costs much more per trial'), say: f('One Phase III trial costs about <b>${0} million</b> here, {1} times a Phase I trial. Later phases are bigger, longer and run in many countries.', AT_COST[2][1], AT_COST[2][1] / AT_COST[0][1]), run: function (a) {
        a.text($('side'), hd('Cost drivers') + li('Number of patients and sites.') + li('Length of treatment and follow-up.') +
          li('Monitoring, data management, drug supply.'));
        paint(a, AT_ALL, ['ch', 'side'].concat(keys('cl', 4), keys('c', 4)));
      }, wait: 4000 },
      { line: atAt('Spend on all 100 ÷ 8 approvals = cost per drug'), say: f('Now add up every trial run: {0} Phase I trials, {1} Phase II, {2} Phase III and {3} reviews. The total is <b>${4} million</b>.', AT_N[0], AT_N[1], AT_N[2], AT_N[3], num(AT_TOTAL)), run: function (a) {
        a.text($('side'), hd('Spend = trials × cost') + li('Many cheap early trials, a few very costly late ones.') +
          li(f('Phase III is {0}% of the total.', Math.round(100 * AT_SPEND[2] / AT_TOTAL))));
        paint(a, AT_ALL, ['sh', 'stot', 'side'].concat(keys('sl', 4), keys('s', 4)));
        a.flash($('stot'));
      }, wait: 4200 },
      { line: atAt('Most of the money is spent on drugs that fail'), say: f('Divide by {0} approvals: about <b>${1} million</b> per drug, for clinical work alone. And <b>{2}%</b> of the money went to drugs that failed.', AT_N[4], AT_PER, AT_FAILPCT), run: function (a) {
        a.text($('side'), hd('The full cost is higher') + li('Add discovery and preclinical work.') +
          li('Add the <b>cost of capital</b>: money tied up for 10+ years.') +
          li('Published estimates per approved drug vary widely, often above US$1 billion.'));
        paint(a, AT_ALL, ['per', 'fail', 'side']);
      }, wait: 4400 },
      { line: atAt('# Levers', '- Kill weak candidates early, while it is cheap', '- Better targets and biomarkers; smarter trial designs', '# Takeaway', 'Each approved drug also pays for the ones that failed'), say: 'The best lever is to <b>fail early and cheaply</b>. Better targets, biomarkers and smarter trials all raise the odds before the costly phases.', run: function (a) {
        a.text($('side'), hd('Where data and AI help') + li('Choosing targets with stronger evidence.') +
          li('Finding the right patients faster.') + li('Spotting safety signals sooner.'));
        paint(a, AT_ALL, ['lev', 'side', 'moral']);
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ph-money': {
      facts: [['Originator', 'A company that discovers and develops new drugs (新薬メーカー)'], ['Loss of exclusivity (LOE)', 'The date when patents and data protection end and generics can enter'],
        ['Patent term extension', 'Up to 5 extra years to make up for time lost in trials and review (Japan, US, EU)'], ['Re-examination period', 'Japan: years after approval when the drug is re-checked and generics cannot be approved'],
        ['NHI price', 'Japan’s national list price for a reimbursed drug (薬価)']],
      pitfalls: ['Thinking the patent starts at launch: it starts at filing, years earlier.', 'Treating generics and biosimilars as the same: biologics are much harder to copy.',
        'Reading a high margin as easy money: it pays for many failed projects.'],
      uses: ['Planning which new drugs must launch before a top product hits its cliff.', 'Pricing and market-access teams preparing for NHI listing in Japan.'],
      interview: [{ q: 'Why do drug companies care so much about the pipeline?', a: 'Revenue comes mostly from patented drugs, and each patent window is short. When a top product loses exclusivity, generics take most of its sales within a year or two, so new launches must replace it.' },
        { q: 'How is a generic approved without large trials?', a: 'It has the same active ingredient, strength and form, and shows bioequivalence: it reaches the same levels in the blood as the original. The original’s efficacy and safety data then apply.' }]
    },
    'ph-pipeline': {
      facts: [['Target', 'The molecule in the body (often a protein) that the drug acts on'], ['GLP', 'Good Laboratory Practice: rules for nonclinical safety studies'],
        ['Phase I / II / III', 'Safety and dose / first efficacy / confirmation in large numbers'], ['CTD', 'Common Technical Document: the shared format of an approval dossier, in 5 modules'],
        ['治験届', 'Japan: the clinical trial notification sent to the regulator before a trial']],
      pitfalls: ['Treating phases as fixed boxes: many programmes overlap phases or combine them (e.g. Phase I/II).', 'Forgetting post-marketing: safety work never stops while the drug is sold.',
        'Assuming one global timeline: each region has its own filing and review.'],
      uses: ['Reading a company’s pipeline chart in an annual report.', 'Planning IT and data work around each stage: ELN in discovery, EDC in trials, a safety database after launch.'],
      interview: [{ q: 'What is the difference between Phase II and Phase III?', a: 'Phase II is the first test of efficacy in a few hundred patients and helps choose the dose. Phase III confirms the benefit in thousands of patients, usually randomised against placebo or standard care, and forms the core of the approval.' },
        { q: 'Who approves a new drug in Japan?', a: 'PMDA reviews the application and the Ministry of Health, Labour and Welfare (MHLW) grants the approval.' }]
    },
    'ph-attrition': {
      facts: [['Attrition', 'The share of candidates that drop out at each stage'], ['Likelihood of approval', 'The chance that a candidate entering Phase I is approved; often under 10% overall'],
        ['Capitalised cost', 'Cost per approved drug including failures and the cost of capital'], ['Fail fast', 'Stopping a weak candidate early, before costly late trials']],
      pitfalls: ['Quoting one “cost per drug” number without its method: estimates differ by a factor of several.', 'Counting only the winners’ trials: most of the money is spent on failures.',
        'Applying average success rates to every disease: they differ widely.'],
      uses: ['Portfolio teams valuing a pipeline with risk-adjusted forecasts.', 'Deciding where AI or biomarkers could raise the odds of success.'],
      interview: [{ q: 'Why is Phase II called the “valley of death”?', a: 'It is the first proper test of efficacy in patients, and most candidates fail there. A drug that worked in animals often shows too little benefit in people.' },
        { q: 'Why is the cost per approved drug so high?', a: 'Because the spend on all the failed candidates, plus discovery, preclinical work and the cost of money tied up for over a decade, is spread across the few that are approved.' }]
    }
  });
})();
