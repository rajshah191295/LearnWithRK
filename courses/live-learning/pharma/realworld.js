/* Pharmaceuticals track — Real-world lessons (level 'pro'): a client project, the Japan market and an incident.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates, looked up by their full text with a finder (throws if a line is missing).
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. Japan rules described as of 2026. General education,
 * not legal or medical advice. CSS: realworld.css (every class and id prefixed tpharma-r-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpharma-r-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + P + 'li">' + h + '</div>'; };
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
  var vbar = function (k, x, base, w, h, t, c) { return I($(k), x, base - h, '<span>' + t + '</span>', { w: w, h: h, style: 'align-items:flex-start;justify-content:center;padding-top:4px', cls: P + 'bar ' + (c || 'gray') + ' hidden' }); };
  var blab = function (k, x, y, w, h, t) { return I($(k), x, y, t, { w: w, h: h, cls: P + 'blab hidden' }); };
  var seg = function (k, x, y, w, h, s, b, c) { return I($(k), x, y, '<span>' + s + '</span>' + (b ? '<b>' + b + '</b>' : ''), { w: w, h: h, cls: P + 'seg ' + (c || 'gray') + ' hidden' }); };
  var row = function (k, x, y, w, i, t, c) { return I($(k), x, y, '<i>' + i + '</i><span>' + t + '</span>', { w: w, cls: P + 'row ' + (c || 'gray') + ' hidden' }); };
  var big = function (k, x, y, w, t, s, c) { return I($(k), x, y, t + (s ? '<small>' + s + '</small>' : ''), { w: w, cls: P + 'big ' + (c || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Client case: faster database lock ======================= */
  var dbCode = [
    '# The client',
    'Hoshi Pharma takes 12 weeks from last patient visit to database lock',
    '',
    '# The ask',
    'Cut it to 6 weeks in the next trial, without losing quality',
    '',
    '# Where the 12 weeks go',
    '- Late data entry at sites: 3 weeks',
    '- Open queries: 5 weeks',
    '- Coding and reconciliation: 2 weeks',
    '- Review and sign-off: 2 weeks',
    '',
    '# Root cause',
    'Queries pile up during the trial and are worked at the end',
    '',
    '# Changes',
    '- Edit checks run at entry, not in a batch at the end',
    '- Risk-based monitoring: focus on critical data',
    '- Reconcile safety and lab data monthly',
    '',
    '# Result in the pilot',
    'Lock in 6 weeks; open queries at the last visit fell from 4,000 to 900',
    '',
    '# Lessons',
    '- Change the process first, then the tool',
    '- Agree early what “clean” means with the statisticians',
    '',
    '# Takeaway',
    'Speed comes from cleaning data as you go'
  ];
  var dbAt = finder('ph-case-dblock', dbCode);
  var DB_L = ['Late entry', 'Queries', 'Coding', 'Sign-off'], DB_C = ['blue', 'red', 'purple', 'gray'];
  var DB_BEF = [3, 5, 2, 2], DB_AFT = [1, 2, 1, 2];
  var DB_TB = sum(DB_BEF), DB_TA = sum(DB_AFT), DB_GOAL = 6;
  var DB_OPEN = [500, 1200, 2100, 3000, 4000], DB_Q1 = 4000, DB_Q2 = 900, DB_QCUT = Math.round(100 * (DB_Q1 - DB_Q2) / DB_Q1);
  var DB_CRIT = ['Main endpoint', 'Serious adverse events', 'Consent', 'Dosing'], DB_REST = ['Other visit data', 'Questionnaires', 'Demographics'];
  if (DB_TB !== 12 || DB_TA !== DB_GOAL || DB_OPEN[4] !== DB_Q1 || DB_QCUT !== 78) throw new Error('ph-case-dblock: data');
  var DB_WK = 35;
  var DB_X = function (arr) { var out = []; arr.reduce(function (x, v) { out.push(x); return x + v * DB_WK; }, 20); return out; };
  var DB_BX = DB_X(DB_BEF), DB_AX = DB_X(DB_AFT);
  var DB_ALL = ['brief', 'tot', 'goal', 'gt', 'oh', 'e0', 'e1', 'e2', 'rbh', 'rc0', 'rc1', 'rc2', 'rct', 'bl', 'al', 'qb', 'side', 'moral']
    .concat(keys('b', 4), keys('a', 4), keys('o', 5), keys('om', 5), keys('cr', 4), keys('rs', 3), keys('ls', 2));
  var DB_W = ['w0', 'w1', 'w2', 'w3'];
  var DB_BEFS = keys('b', 4).concat(['bl']);
  S.push({
    level: 'pro', id: 'ph-case-dblock', title: 'Client Case: Halving the Time to Database Lock', pillar: 'Client project', file: 'case-dblock.md',
    tag: 'A sponsor wants trial results sooner. The fix is a <b>process</b> that cleans data during the trial, not after it.',
    code: dbCode.join('\n'),
    html: svg(wire($('w0'), 'M 150 160 L 165 160', {}) + wire($('w1'), 'M 295 160 L 310 160', {}) +
      wire($('w2'), 'M 150 110 L 290 110', {}) + wire($('w3'), 'M 290 150 L 150 150', {})) +
      card('brief', 20, 40, 424, hd('Client brief (fictional)') + li('<b>Client</b>: Hoshi Pharma, clinical data team.') +
        li('<b>Problem</b>: results reach management 3 months after the last visit.') + li('<b>Your role</b>: consultant, 8-week assessment and pilot.'), 'purple') +
      seg('tot', 20, 220, DB_TB * DB_WK, 50, 'Today: LPLV → lock', f('{0} weeks', DB_TB), 'red') +
      seg('goal', 20, 290, DB_GOAL * DB_WK, 50, 'Goal', f('{0} weeks', DB_GOAL), 'green') +
      tag('gt', 250, 300, 190, 'Same quality, half the time', 'green') +
      blab('bl', 20, 80, 150, 24, 'Before') + blab('al', 20, 210, 150, 24, 'After (pilot)') +
      DB_BEF.map(function (v, k) { return seg('b' + k, DB_BX[k], 110, v * DB_WK, 64, DB_L[k], f('{0} wks', v), DB_C[k]); }).join('') +
      DB_AFT.map(function (v, k) { return seg('a' + k, DB_AX[k], 240, v * DB_WK, 64, v > 1 ? DB_L[k] : '', v > 1 ? f('{0} wks', v) : String(v), DB_C[k]); }).join('') +
      cap('oh', 20, 40, 424, 'Open queries at the end of each month of the last trial') +
      DB_OPEN.map(function (v, k) {
        return vbar('o' + k, 40 + k * 80, 330, 56, Math.round(v / 20), num(v), k === 4 ? 'red' : 'amber') +
          cap('om' + k, 30 + k * 80, 336, 76, k === 4 ? 'LPLV' : f('Month {0}', 3 * (k + 1)));
      }).join('') +
      node('e0', 20, 130, 130, 60, 'Site enters data', '', 'green') + node('e1', 165, 130, 130, 60, 'Check at entry', 'range, date, logic', 'blue') +
      node('e2', 310, 130, 130, 60, 'Fixed the same day', 'while notes are fresh', 'green') +
      cap('rbh', 20, 40, 424, 'Monitors check 100% of critical data, and samples the rest') +
      DB_CRIT.map(function (t, k) { return chip('cr' + k, 20 + (k % 2) * 214, 70 + Math.floor(k / 2) * 58, 206, 48, t, 'green'); }).join('') +
      DB_REST.map(function (t, k) { return chip('rs' + k, 20 + k * 142, 200, 136, 48, t, 'gray'); }).join('') +
      node('rc0', 20, 100, 130, 60, 'Safety database', 'serious events', 'purple') +
      node('rc1', 290, 100, 150, 60, 'EDC', 'trial database', 'blue') +
      node('rc2', 20, 190, 130, 60, 'Central lab', 'test results', 'amber') +
      tag('rct', 20, 280, 420, 'Compared every month, not once at the end', 'green') +
      big('qb', 20, 320, 424, f('{0} → {1}', num(DB_Q1), num(DB_Q2)), f('open queries at the last visit (−{0}%)', DB_QCUT), 'green') +
      ['Change the process first, then the tool', 'Agree early what “clean” means with the statisticians'].map(function (t, k) {
        return row('ls' + k, 20, 130 + k * 60, 424, String(k + 1), t, 'purple');
      }).join('') +
      side('side') +
      moral('moral', 'Speed comes from cleaning data as you go'),
    steps: [
      { line: dbAt('# The client', 'Hoshi Pharma takes 12 weeks from last patient visit to database lock'), say: f('Hoshi Pharma needs <b>{0} weeks</b> from the last patient’s last visit to database lock. Management waits three months for every result.', DB_TB), run: function (a) {
        a.text($('side'), hd('Why the client cares') + li('Every week of delay is a week less under patent.') +
          li('Investors and partners wait for the topline result.') + li('Rivals are running similar trials.'));
        paint(a, DB_ALL, ['brief', 'tot', 'side']); wires(a, DB_W, []);
      }, wait: 3800 },
      { line: dbAt('# The ask', 'Cut it to 6 weeks in the next trial, without losing quality'), say: f('The ask: <b>{0} weeks</b> in the next trial, with no loss of quality. Your first job is to find out where the time goes.', DB_GOAL), run: function (a) {
        a.text($('side'), hd('Frame the project') + li('<b>Measure</b>: what takes the time today?') + li('<b>Pilot</b>: test changes in one trial.') +
          li('<b>Guard quality</b>: same error rate at lock, same audit trail.'));
        paint(a, DB_ALL, ['brief', 'tot', 'goal', 'gt', 'side']); wires(a, DB_W, []);
        a.flash($('goal'));
      }, wait: 3800 },
      { line: dbAt('# Where the 12 weeks go', '- Late data entry at sites: 3 weeks', '- Open queries: 5 weeks', '- Coding and reconciliation: 2 weeks', '- Review and sign-off: 2 weeks'), say: f('Interviews and system data show the split. <b>Open queries</b> take {0} of the {1} weeks, the biggest block by far.', DB_BEF[1], DB_TB), run: function (a) {
        a.text($('side'), hd('How you found it') + li('EDC audit trail: when data and queries were entered and closed.') +
          li('Interviews with data managers, monitors and sites.') + li('One timeline the whole team agrees on.'));
        paint(a, DB_ALL, DB_BEFS.concat(['side'])); wires(a, DB_W, []);
        a.flash($('b1'));
      }, wait: 4000 },
      { line: dbAt('# Root cause', 'Queries pile up during the trial and are worked at the end'), say: f('Checks ran in big batches, so queries <b>piled up</b> month after month: {0} were open at the last visit. Sites then answered them in a rush.', num(DB_Q1)), run: function (a) {
        a.text($('side'), hd('Root cause') + li('Edit checks ran in batches every few months.') +
          li('Old queries are slow: site staff must dig out old records.') + li('Monitors checked every field, so the critical ones waited.'));
        paint(a, DB_ALL, ['oh', 'side'].concat(keys('o', 5), keys('om', 5))); wires(a, DB_W, []);
        a.flash($('o4'));
      }, wait: 4200 },
      { line: dbAt('# Changes', '- Edit checks run at entry, not in a batch at the end'), say: 'Change 1: <b>edit checks run at entry</b>. A wrong date or out-of-range value is flagged at once, and the site fixes it the same day.', run: function (a) {
        a.text($('side'), hd('Design the checks') + li('Range, date order and cross-field logic.') + li('Clear messages a nurse can act on quickly.') +
          li('Each check is specified, tested and validated in EDC.'));
        paint(a, DB_ALL, ['e0', 'e1', 'e2', 'side']); wires(a, DB_W, ['w0', 'w1']);
        a.send($('e0'), $('e1'), 'value');
        a.later(700, function () { a.send($('e1'), $('e2'), 'fixed'); });
      }, wait: 4000 },
      { line: dbAt('- Risk-based monitoring: focus on critical data'), say: 'Change 2: <b>risk-based monitoring</b>. Monitors check every value that matters most, such as the main endpoint and serious events, and sample the rest.', run: function (a) {
        a.text($('side'), hd('Risk-based monitoring') + li('Supported by ICH E6 (GCP) guidance.') +
          li('Central checks spot unusual sites from the data.') + li('Visits go where the risk is, not everywhere equally.'));
        paint(a, DB_ALL, ['rbh', 'side'].concat(keys('cr', 4), keys('rs', 3))); wires(a, DB_W, []);
      }, wait: 4000 },
      { line: dbAt('- Reconcile safety and lab data monthly'), say: 'Change 3: compare the <b>safety database</b> and <b>lab data</b> with EDC <b>every month</b>. Mismatches are small and fresh, not a mountain at the end.', run: function (a) {
        a.text($('side'), hd('Reconciliation') + li('Every serious event in the safety database must match EDC.') +
          li('Lab results must match the right patient and visit.') + li('Medical terms are coded as they arrive.'));
        paint(a, DB_ALL, ['rc0', 'rc1', 'rc2', 'rct', 'side']); wires(a, DB_W, ['w2', 'w3']);
        a.send($('rc0'), $('rc1'), 'match?');
        a.later(600, function () { a.send($('rc2'), $('rc1'), 'match?'); });
      }, wait: 4000 },
      { line: dbAt('# Result in the pilot', 'Lock in 6 weeks; open queries at the last visit fell from 4,000 to 900'), say: f('In the pilot trial, lock came in <b>{0} weeks</b>. Open queries at the last visit fell from {1} to {2}: <b>−{3}%</b>.', DB_TA, num(DB_Q1), num(DB_Q2), DB_QCUT), run: function (a) {
        a.text($('side'), hd('Report it honestly') + li('One pilot is a good sign, not proof.') + li('Sign-off still takes 2 weeks: the next target.') +
          li('Quality at lock was the same as before.'));
        paint(a, DB_ALL, DB_BEFS.concat(keys('a', 4), ['al', 'qb', 'side'])); wires(a, DB_W, []);
        a.flash($('qb'));
      }, wait: 4200 },
      { line: dbAt('# Lessons', '- Change the process first, then the tool', '- Agree early what “clean” means with the statisticians', '# Takeaway', 'Speed comes from cleaning data as you go'), say: 'The team did not buy a new system: it changed <b>when</b> the work happens. Agreeing what “clean” means early stopped rework at the end.', run: function (a) {
        a.text($('side'), hd('Roll-out plan') + li('Make the new checks and monitoring plan the standard.') +
          li('Train CROs and sites; track open queries monthly.') + li('KPI: weeks from LPLV to lock, per trial.'));
        paint(a, DB_ALL, keys('ls', 2).concat(['side', 'moral'])); wires(a, DB_W, []);
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. The Japan market ======================= */
  var jpCode = [
    '# Japan: a large, ageing market',
    'One of the largest drug markets in the world',
    'Universal health insurance; patients usually pay 10–30%',
    '',
    '# NHI price list (薬価)',
    '- A new drug is priced against similar drugs, or from its costs',
    '- Prices are revised every year, and they usually fall',
    '',
    '# Generics',
    '- Generics are now around 80% of volume',
    '',
    '# Who sells',
    '- Wholesalers deliver; MRs inform doctors',
    '',
    '# Drug lag and drug loss',
    '- Drug lag: a drug reaches Japan years after the US or EU',
    '- Drug loss: some new drugs are never developed for Japan',
    '',
    '# Recent moves',
    '- Japan joins global trials earlier',
    '',
    '# Takeaway',
    'In Japan the state sets the price, so timing and access decide success'
  ];
  var jpAt = finder('ph-japan', jpCode);
  var JP_CO = [['30%', 'most people under 70', 'blue'], ['20%', 'ages 70–74, and children before school', 'green'], ['10%', 'most people aged 75+', 'purple']];
  var JP_COST = 10000, JP_PAY = 30, JP_PT = JP_COST * JP_PAY / 100, JP_INS = JP_COST - JP_PT;
  /* HP-101 list price per pack (fictional): about −4% at each yearly revision */
  var JP_P = [10000, 9600, 9216, 8847], JP_VOL = 1000000;
  var JP_R0 = JP_P[0] * JP_VOL / 1e9, JP_R3 = Math.round(JP_P[3] * JP_VOL / 1e8) / 10, JP_CUT = Math.round(100 * (JP_P[0] - JP_P[3]) / JP_P[0]);
  var JP_GEN = 80, JP_LAG = 3;
  if (JP_PT !== 3000 || JP_INS !== 7000 || JP_R0 !== 10 || JP_R3 !== 8.8 || JP_CUT !== 12 || Math.round(JP_P[1] * 0.96) !== JP_P[2]) throw new Error('ph-japan: data');
  var JP_ALL = ['mk', 'cs0', 'cs1', 'csh', 'cap', 'np', 'ph', 'rv0', 'rv1', 'rvc', 'gh', 'g0', 'g1', 'mk2', 'wh', 'hp', 'mr', 'dr', 'lh', 'lus', 'ljp', 'loss',
    'now', 'side', 'moral'].concat(keys('co', 3), keys('p', 4), keys('pl', 4));
  var JP_W = ['w0', 'w1', 'w2'];
  S.push({
    level: 'pro', id: 'ph-japan', title: 'The Japan Pharma Market', pillar: 'Japan market', file: 'japan.md',
    tag: 'In Japan the <b>state sets every price</b> and cuts it each year, so launch timing and access matter most.',
    code: jpCode.join('\n'),
    html: svg(wire($('w0'), 'M 150 120 L 190 120', {}) + wire($('w1'), 'M 320 120 L 340 120', {}) + wire($('w2'), 'M 85 280 L 85 300', {})) +
      card('mk', 20, 40, 424, hd('Japan at a glance') + li('One of the largest medicine markets in the world.') +
        li('Everyone is covered by public <b>health insurance</b>.') + li('An ageing population uses more medicine each year.'), 'gray') +
      JP_CO.map(function (c, k) { return row('co' + k, 20, 210 + k * 50, 424, c[0], c[1], c[2]); }).join('') +
      cap('csh', 20, 40, 424, f('A ¥{0} prescription for a patient under 70', num(JP_COST))) +
      seg('cs0', 20, 80, JP_PAY * 4.2, 60, 'Patient', f('¥{0}', num(JP_PT)), 'green') +
      seg('cs1', 20 + JP_PAY * 4.2, 80, (100 - JP_PAY) * 4.2, 60, 'Insurance', f('¥{0}', num(JP_INS)), 'blue') +
      card('cap', 20, 170, 424, hd('Monthly cap') + li('High-cost medical expense benefit (高額療養費): a monthly limit on what a patient pays, by income.'), 'gray') +
      card('np', 20, 40, 424, hd('How a new drug gets its NHI price') + li('<b>Similar-drug comparison</b>: start from the price of a similar drug.') +
        li('<b>Cost-based</b>: when there is no similar drug, build it from costs.') +
        li('Premiums can be added for real innovation or usefulness.'), 'amber') +
      cap('ph', 20, 40, 424, 'HP-101 list price per pack (¥, fictional)') +
      JP_P.map(function (v, k) {
        return vbar('p' + k, 40 + k * 100, 330, 70, Math.round(v / 40), num(v), k ? 'amber' : 'blue') + cap('pl' + k, 30 + k * 100, 336, 90, f('Year {0}', k + 1));
      }).join('') +
      big('rv0', 20, 60, 200, f('¥{0}bn', JP_R0.toFixed(1)), 'sales in year 1', 'blue') +
      big('rv1', 244, 60, 200, f('¥{0}bn', JP_R3.toFixed(1)), 'year 4, same volume', 'red') +
      tag('rvc', 20, 160, 424, f('{0} million packs a year, every year: sales still fall {1}%', JP_VOL / 1e6, JP_CUT), 'red') +
      cap('gh', 20, 40, 424, 'Share of volume where a generic exists') +
      seg('g0', 20, 80, JP_GEN * 4.2, 60, 'Generics', f('about {0}%', JP_GEN), 'green') +
      seg('g1', 20 + JP_GEN * 4.2, 80, (100 - JP_GEN) * 4.2, 60, 'Brand', '', 'gray') +
      node('mk2', 20, 90, 130, 60, 'Drug maker', 'MAH', 'purple') + node('wh', 190, 90, 130, 60, 'Wholesaler', '卸', 'gray') +
      node('hp', 340, 90, 100, 60, 'Hospital · pharmacy', '', 'blue') +
      node('mr', 20, 220, 130, 60, 'MR', 'medical rep', 'purple') + node('dr', 20, 300, 130, 60, 'Doctor', 'prescribes', 'blue') +
      cap('lh', 20, 40, 424, 'Years after the first approval abroad (fictional example)') +
      seg('lus', 20, 80, 100, 56, 'US / EU', 'year 0', 'blue') +
      seg('ljp', 20 + JP_LAG * 100, 80, 100, 56, 'Japan', f('year {0}', JP_LAG), 'amber') +
      card('loss', 20, 170, 424, hd('Drug loss') + li('Some drugs approved abroad have <b>no plan</b> for Japan at all.') +
        li('Often new medicines from small biotech companies, without a Japanese partner.'), 'red') +
      card('now', 20, 40, 424, hd('Recent moves') + li('Japanese patients join <b>global trials</b> earlier, so filings can be at the same time.') +
        li('Regulators have eased the need for a separate Japanese early trial in some cases.') +
        li('Pricing rules keep changing: check each year’s reform.'), 'green') +
      side('side') +
      moral('moral', 'In Japan the state sets the price, so timing and access decide success'),
    steps: [
      { line: jpAt('# Japan: a large, ageing market', 'One of the largest drug markets in the world', 'Universal health insurance; patients usually pay 10–30%'), say: 'Japan is one of the <b>largest</b> medicine markets. Everyone has public insurance, and patients usually pay <b>10–30%</b> of the cost, by age and income.', run: function (a) {
        a.text($('side'), hd('Copay rules') + li('The share depends on age, and for older people on income.') +
          li('Many local governments also help with children’s costs.') + li('Rules as of 2026.'));
        paint(a, JP_ALL, ['mk', 'side'].concat(keys('co', 3))); wires(a, JP_W, []);
      }, wait: 3800 },
      { line: jpAt('Universal health insurance; patients usually pay 10–30%'), say: f('For a ¥{0} prescription, a patient under 70 pays <b>¥{1}</b>; insurance pays ¥{2}. So the real customer for price is the <b>insurance system</b>.', num(JP_COST), num(JP_PT), num(JP_INS)), run: function (a) {
        a.text($('side'), hd('Why it matters') + li('Patients feel only part of the price.') +
          li('The government controls the price to control spending.') + li('Doctors choose; pharmacies dispense; insurers pay.'));
        paint(a, JP_ALL, ['csh', 'cs0', 'cs1', 'cap', 'side']); wires(a, JP_W, []);
      }, wait: 4000 },
      { line: jpAt('# NHI price list (薬価)', '- A new drug is priced against similar drugs, or from its costs'), say: 'A new drug enters the <b>NHI price list</b> soon after approval. Its price is set by comparing with <b>similar drugs</b>, or from its costs, plus any premium.', run: function (a) {
        a.text($('side'), hd('Who decides') + li('The health ministry (MHLW), after advice from an expert council (中医協).') +
          li('The company may only sell at that list price to be reimbursed.') + li('The launch price shapes revenue for years.'));
        paint(a, JP_ALL, ['np', 'side']); wires(a, JP_W, []);
      }, wait: 4000 },
      { line: jpAt('- Prices are revised every year, and they usually fall'), say: f('Since 2021 prices are revised <b>every year</b>, based on what hospitals actually pay. HP-101 falls from ¥{0} to ¥{1} in three revisions.', num(JP_P[0]), num(JP_P[3])), run: function (a) {
        a.text($('side'), hd('Why prices fall') + li('Wholesalers give discounts; the survey finds the real price.') +
          li('The next list price moves toward it.') + li('A premium can protect qualifying innovative drugs while under patent.'));
        paint(a, JP_ALL, ['ph', 'side'].concat(keys('p', 4), keys('pl', 4))); wires(a, JP_W, []);
        a.flash($('p3'));
      }, wait: 4200 },
      { line: jpAt('- Prices are revised every year, and they usually fall'), say: f('Same volume, lower price: sales fall from <b>¥{0}bn</b> to <b>¥{1}bn</b>, −{2}%, without losing a single patient.', JP_R0.toFixed(1), JP_R3.toFixed(1), JP_CUT), run: function (a) {
        a.text($('side'), hd('Plan for it') + li('Forecast with price cuts built in.') +
          li('Grow volume through new uses (indications).') + li('Launch new drugs to replace falling ones.'));
        paint(a, JP_ALL, ['rv0', 'rv1', 'rvc', 'side']); wires(a, JP_W, []);
      }, wait: 4000 },
      { line: jpAt('# Generics', '- Generics are now around 80% of volume'), say: f('Years of policy pushed <b>generics</b> to about <b>{0}%</b> of volume where one exists. Old brands lose sales fast once their patent ends.', JP_GEN), run: function (a) {
        a.text($('side'), hd('What drove it') + li('Pharmacy and hospital incentives for using generics.') +
          li('Prescriptions by ingredient name.') + li('Supply problems at some generic makers have been a recent issue.'));
        paint(a, JP_ALL, ['gh', 'g0', 'g1', 'side']); wires(a, JP_W, []);
      }, wait: 4000 },
      { line: jpAt('# Who sells', '- Wholesalers deliver; MRs inform doctors'), say: 'A few large <b>wholesalers</b> deliver to hospitals and pharmacies and agree the prices. <b>MRs</b> give doctors information about the drug, and collect safety reports.', run: function (a) {
        a.text($('side'), hd('Channels') + li('Wholesalers (卸): logistics and price talks.') +
          li('MRs: product and safety information, under strict promotion rules.') + li('More and more information is shared online.'));
        paint(a, JP_ALL, ['mk2', 'wh', 'hp', 'mr', 'dr', 'side']); wires(a, JP_W, JP_W);
        a.send($('mk2'), $('wh'), 'packs');
      }, wait: 4000 },
      { line: jpAt('# Drug lag and drug loss', '- Drug lag: a drug reaches Japan years after the US or EU', '- Drug loss: some new drugs are never developed for Japan'), say: f('<b>Drug lag</b>: a drug arrives in Japan years after the US or EU, here {0} years. <b>Drug loss</b> is worse: some drugs never come at all.', JP_LAG), run: function (a) {
        a.text($('side'), hd('Why it happens') + li('Falling prices make Japan less attractive to launch in.') +
          li('Extra Japanese trials add cost and time.') + li('Small companies may lack a team in Japan.'));
        paint(a, JP_ALL, ['lh', 'lus', 'ljp', 'loss', 'side']); wires(a, JP_W, []);
      }, wait: 4200 },
      { line: jpAt('# Recent moves', '- Japan joins global trials earlier', '# Takeaway', 'In Japan the state sets the price, so timing and access decide success'), say: 'The answer is to <b>join global trials early</b> and file at the same time as other regions. For companies, success depends on <b>timing, price and access</b>.', run: function (a) {
        a.text($('side'), hd('For a consultant') + li('Know the price rules before planning a launch.') +
          li('Build price cuts into every forecast.') + li('Track each year’s reform.'));
        paint(a, JP_ALL, ['now', 'side', 'moral']); wires(a, JP_W, []);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Incident: cold-chain excursion ======================= */
  var exCode = [
    '# The alert',
    'A logger shows 2,400 vials of a biologic above 8 °C',
    'The label says: store at 2–8 °C',
    '',
    '# First hour',
    '- Quarantine the shipment: do not use, do not destroy',
    '- Open a deviation; tell QA and the MAH quality team',
    '',
    '# Facts first',
    '- Download the logger: peak and time above 8 °C',
    '- Compare with the product’s stability data',
    '',
    '# Decide',
    '- Within proven limits: QA may release it, with a record',
    '- Outside them, or unknown: reject it',
    '',
    '# Root cause and CAPA',
    '- Cause: the cooler was set wrong after a repair',
    '- CAPA: a check after every repair; alarms sent to the carrier',
    '',
    '# If product reached patients',
    '- Assess the risk; a recall may be needed',
    '',
    '# Takeaway',
    'Quarantine first, decide on data, fix the system'
  ];
  var exAt = finder('ph-excursion', exCode);
  /* logger readings every 30 minutes (°C), fictional */
  var EX_T = [5, 6, 9, 12, 14, 14, 13, 10, 7, 5], EX_HI = 8, EX_N = 2400, EX_VAL = 80000;
  var EX_OVER = EX_T.filter(function (t) { return t > EX_HI; }).length * 0.5, EX_PEAK = Math.max.apply(null, EX_T);
  /* stability data (fictional): up to 24 hours in total at or below 25 °C; 2 hours already used earlier */
  var EX_BUD = 24, EX_USED = 2, EX_TOT = EX_USED + EX_OVER, EX_LEFT = EX_BUD - EX_TOT;
  var EX_M = EX_N * EX_VAL / 1e6;
  if (EX_OVER !== 3 || EX_PEAK !== 14 || EX_TOT !== 5 || EX_LEFT !== 19 || EX_M !== 192 || EX_PEAK > 25) throw new Error('ph-excursion: data');
  var EX_H = function (t) { return t * 12; };
  var EX_HX = 17;
  var EX_ALL = ['lh', 'hl', 'alert', 'ship', 'qt', 'qa', 'mah', 'car', 'pk', 'ov', 'bh', 'bu0', 'bu1', 'bu2', 'bt', 'dq', 'dy', 'dn', 'side', 'moral']
    .concat(keys('t', 10), keys('y', 3), keys('c', 3), ['rcl']);
  var EX_W = ['w0', 'w1', 'w2', 'w3', 'w4'];
  var EX_CH = ['lh', 'hl'].concat(keys('t', 10));
  S.push({
    level: 'pro', id: 'ph-excursion', title: 'Incident: A Cold-Chain Temperature Excursion', pillar: 'Incident', file: 'excursion.md',
    tag: f('A shipment of {0} vials got too warm. <b>Quarantine, check the data, decide, then fix the cause.</b>', num(EX_N)),
    code: exCode.join('\n'),
    html: svg(wire($('w0'), 'M 150 120 L 290 70', {}) + wire($('w1'), 'M 150 120 L 290 140', {}) + wire($('w2'), 'M 150 120 L 290 210', {}) +
      wire($('w3'), 'M 230 150 L 130 200', {}) + wire($('w4'), 'M 230 150 L 330 200', {})) +
      cap('lh', 20, 40, 424, 'Truck logger, one reading every 30 minutes (°C)') +
      EX_T.map(function (t, k) { return vbar('t' + k, 30 + k * 42, 300, 34, EX_H(t), t, t > EX_HI ? 'red' : 'blue'); }).join('') +
      I($('hl'), 26, 300 - EX_H(EX_HI), '<span>8 °C</span>', { w: 414, h: 0, style: 'border-top:2px dashed var(--red)', cls: P + 'line hidden' }) +
      tag('alert', 20, 320, 424, f('Alert: {0} vials of biologic HP-310 (fictional) · value ¥{1} million', num(EX_N), EX_M), 'red') +
      node('ship', 20, 90, 130, 60, 'Shipment', f('{0} vials', num(EX_N)), 'red') +
      tag('qt', 20, 170, 130, 'Quarantined', 'red') +
      node('qa', 290, 40, 150, 56, 'Site QA', 'owns the deviation', 'amber') +
      node('mah', 290, 110, 150, 56, 'MAH quality team', 'GQP', 'purple') +
      node('car', 290, 180, 150, 56, 'Carrier', 'logger, truck', 'gray') +
      tag('pk', 20, 320, 200, f('Peak {0} °C', EX_PEAK), 'red') + tag('ov', 240, 320, 200, f('Above 8 °C: {0} hours', EX_OVER), 'red') +
      cap('bh', 20, 60, 424, f('Stability data: up to {0} hours in total at ≤ 25 °C (fictional)', EX_BUD)) +
      seg('bu0', 20, 100, EX_USED * EX_HX, 60, '', f('{0} h', EX_USED), 'gray') +
      seg('bu1', 20 + EX_USED * EX_HX, 100, EX_OVER * EX_HX, 60, '', f('{0} h', EX_OVER), 'red') +
      seg('bu2', 20 + EX_TOT * EX_HX, 100, EX_LEFT * EX_HX, 60, 'Left', f('{0} h', EX_LEFT), 'green') +
      tag('bt', 20, 180, 424, f('Earlier {0} h + this trip {1} h = {2} h of {3} h allowed', EX_USED, EX_OVER, EX_TOT, EX_BUD), 'green') +
      node('dq', 140, 90, 180, 60, 'Within proven limits?', 'peak and time', 'amber') +
      node('dy', 20, 200, 200, 70, 'Yes: QA may release', 'with the record and reason', 'green') +
      node('dn', 240, 200, 200, 70, 'No or unknown: reject', 'and check other shipments', 'red') +
      [['Why too warm?', 'The cooler was set to 15 °C.'], ['Why?', 'It was reset during a repair the day before.'], ['Why not caught?', 'No check of settings after repairs; alarms went only to the driver.']].map(function (r, k) {
        return row('y' + k, 20, 50 + k * 64, 424, String(k + 1), '<b>' + r[0] + '</b> ' + r[1], k === 2 ? 'red' : 'amber');
      }).join('') +
      [['Correct', 'reset the truck; check the carrier’s other trucks this week', 'blue'], ['Prevent', 'settings check after every repair; live alarms to the carrier and to QA', 'green'],
        ['Check', 'review all excursions after 3 months: did they stop?', 'purple']].map(function (r, k) {
        return row('c' + k, 20, 50 + k * 64, 424, String(k + 1), '<b>' + r[0] + '</b>: ' + r[1], r[2]);
      }).join('') +
      card('rcl', 20, 50, 424, hd('If product had reached patients') + li('Assess the health risk with medical and quality experts.') +
        li('Decide on a <b>recall</b> and its level, and report it to the authorities.') +
        li('In Japan, recalls are classed I to III by how serious the health risk is.'), 'red') +
      side('side') +
      moral('moral', 'Quarantine first, decide on data, fix the system'),
    steps: [
      { line: exAt('# The alert', 'A logger shows 2,400 vials of a biologic above 8 °C', 'The label says: store at 2–8 °C'), say: f('A logger shows a shipment of <b>{0} vials</b> rose above <b>8 °C</b>. The label says 2–8 °C, and a biologic can be damaged by heat.', num(EX_N)), run: function (a) {
        a.text($('side'), hd('You are') + li('The quality lead at the distribution centre (fictional).') +
          li('The truck has just arrived; the vials are in a cold room.') + li(f('The stock is worth ¥{0} million and patients are waiting.', EX_M)));
        paint(a, EX_ALL, EX_CH.concat(['alert', 'side'])); wires(a, EX_W, []);
      }, wait: 3800 },
      { line: exAt('# First hour', '- Quarantine the shipment: do not use, do not destroy'), say: '<b>Quarantine</b> first: block the stock in the system and label it. Do not ship it, and do not throw it away: it may still be good.', run: function (a) {
        a.text($('side'), hd('Quarantine') + li('Physical: a separate, labelled area, still at 2–8 °C.') +
          li('System: status “blocked” in ERP or the warehouse system.') + li('Destroying it now would lose evidence and money.'));
        paint(a, EX_ALL, ['ship', 'qt', 'side']); wires(a, EX_W, []);
        a.flash($('qt'));
      }, wait: 3800 },
      { line: exAt('- Open a deviation; tell QA and the MAH quality team'), say: 'Open a <b>deviation</b> and tell the people who decide: site QA, the marketing authorisation holder’s quality team, and the carrier.', run: function (a) {
        a.text($('side'), hd('Who needs to know') + li('<b>QA</b>: owns the investigation.') +
          li('<b>MAH</b>: decides on release to the market (GQP).') + li('<b>Carrier</b>: sends the full logger file and truck records.'));
        paint(a, EX_ALL, ['ship', 'qt', 'qa', 'mah', 'car', 'side']); wires(a, EX_W, ['w0', 'w1', 'w2']);
        a.send($('ship'), $('qa'), 'deviation');
        a.later(500, function () { a.send($('ship'), $('mah'), 'notice'); });
      }, wait: 4000 },
      { line: exAt('# Facts first', '- Download the logger: peak and time above 8 °C'), say: f('The logger data shows a peak of <b>{0} °C</b> and <b>{1} hours</b> above 8 °C. Facts, not guesses, drive the decision.', EX_PEAK, EX_OVER), run: function (a) {
        a.text($('side'), hd('Check the data itself') + li('Is the logger calibrated and the file complete?') +
          li('Where was it in the truck: near the door, or in the middle?') + li('Count time from the readings, not from memory.'));
        paint(a, EX_ALL, EX_CH.concat(['pk', 'ov', 'side'])); wires(a, EX_W, []);
        a.flash($('t4'));
      }, wait: 4000 },
      { line: exAt('- Compare with the product’s stability data'), say: f('Stability studies allow up to <b>{0} hours</b> in total at or below 25 °C. With {1} hours used earlier, this vial lot has now used <b>{2}</b>.', EX_BUD, EX_USED, EX_TOT), run: function (a) {
        a.text($('side'), hd('Stability data') + li('Studies show how long the product stays in spec at higher temperatures.') +
          li('Excursion time adds up over the product’s whole life.') + li('Without data for these conditions, the answer is reject.'));
        paint(a, EX_ALL, ['bh', 'bu0', 'bu1', 'bu2', 'bt', 'side']); wires(a, EX_W, []);
      }, wait: 4200 },
      { line: exAt('# Decide', '- Within proven limits: QA may release it, with a record', '- Outside them, or unknown: reject it'), say: f('The peak of {0} °C and the total of {1} hours are <b>within the proven limits</b>. QA releases the stock, with the deviation record and its reasons.', EX_PEAK, EX_TOT), run: function (a) {
        a.text($('side'), hd('A sound decision') + li('Made by QA, not by sales or logistics.') +
          li('Written with the data and the reason.') + li('The lot’s remaining excursion time is updated.'));
        paint(a, EX_ALL, ['dq', 'dy', 'dn', 'side']); wires(a, EX_W, ['w3', 'w4']);
        a.flash($('dy'));
      }, wait: 4000 },
      { line: exAt('# Root cause and CAPA', '- Cause: the cooler was set wrong after a repair'), say: 'Then ask <b>why</b>, more than once. The cooler was set to 15 °C after a repair, and nobody checked the settings afterwards.', run: function (a) {
        a.text($('side'), hd('Root cause, not blame') + li('“Driver error” is rarely the end of the story.') +
          li('Look for the gap in the process that let it happen.') + li('Here: no check after repairs, alarms to one person only.'));
        paint(a, EX_ALL, keys('y', 3).concat(['side'])); wires(a, EX_W, []);
      }, wait: 4000 },
      { line: exAt('- CAPA: a check after every repair; alarms sent to the carrier'), say: 'The <b>CAPA</b> fixes this truck, prevents a repeat across the fleet, and plans a check that it <b>worked</b>.', run: function (a) {
        a.text($('side'), hd('Good CAPA') + li('Each action has an owner and a date.') +
          li('It covers other trucks, routes and carriers.') + li('An effectiveness check closes it, not just the action.'));
        paint(a, EX_ALL, keys('c', 3).concat(['side'])); wires(a, EX_W, []);
      }, wait: 4000 },
      { line: exAt('# If product reached patients', '- Assess the risk; a recall may be needed', '# Takeaway', 'Quarantine first, decide on data, fix the system'), say: 'Here the stock never left. If it had reached patients outside its limits, the team would assess the risk and might need a <b>recall</b>.', run: function (a) {
        a.text($('side'), hd('The pattern') + li('<b>Contain</b>: quarantine.') + li('<b>Decide</b>: on data, by QA.') +
          li('<b>Fix</b>: the root cause, across the system.'));
        paint(a, EX_ALL, ['rcl', 'side', 'moral']); wires(a, EX_W, []);
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ph-case-dblock': {
      facts: [['LPLV', 'Last patient’s last visit in a trial'], ['Edit check', 'An automatic EDC rule that flags a doubtful value'],
        ['Risk-based monitoring', 'Monitoring focused on the data and sites that matter most'], ['Reconciliation', 'Matching data held in two systems, such as safety and EDC'],
        ['Topline result', 'The first headline result after database lock']],
      pitfalls: ['Buying a new tool before fixing when the work happens.', 'Cutting time by lowering the quality bar at lock.',
        'Claiming a big win from one pilot without a roll-out plan.'],
      uses: ['Consulting projects to speed up clinical data management.', 'KPI dashboards for weeks from LPLV to lock.'],
      interview: [{ q: 'How would you shorten the time from last visit to database lock?', a: 'Measure where the time goes first. Usually queries pile up, so run edit checks at entry, focus monitoring on critical data, reconcile and code continuously, and agree early with statisticians what clean data means.' },
        { q: 'How do you make sure faster does not mean worse?', a: 'Keep the same quality checks at lock, track the error rate and open issues, and keep the audit trail. The time saved should come from doing the work earlier, not from skipping it.' }]
    },
    'ph-japan': {
      facts: [['NHI price (薬価)', 'The national list price paid back for a reimbursed drug'], ['Price revision (薬価改定)', 'Yearly change of list prices toward actual market prices'],
        ['中医協', 'The central council that advises the health ministry on fees and prices'], ['MR', 'Medical representative who informs doctors about medicines'],
        ['Drug lag / drug loss', 'Late arrival in Japan / no development for Japan at all']],
      pitfalls: ['Forecasting Japan sales with flat prices.', 'Treating Japan as a late add-on to a global plan, which causes drug lag.',
        'Assuming you can set your own price as in some other markets.'],
      uses: ['Market-access and pricing plans for a Japan launch.', 'Explaining Japan to a global team or a foreign biotech partner.'],
      interview: [{ q: 'Why do drug sales in Japan fall even when volume is stable?', a: 'List prices are revised every year toward the actual prices paid, and they usually fall. Revenue is volume times list price, so it drops unless volume or new indications grow.' },
        { q: 'What is drug loss, and how can it be reduced?', a: 'It is when a drug approved abroad is never developed for Japan. Joining global trials early, filing at the same time, partnering with Japanese companies and pricing rules that reward innovation all help.' }]
    },
    'ph-excursion': {
      facts: [['Temperature excursion', 'Time outside the labelled storage range'], ['Quarantine', 'Blocking stock from use until a decision is made'],
        ['Stability data', 'Studies showing how long a product stays in spec under given conditions'], ['CAPA', 'Corrective and preventive action, with an effectiveness check'],
        ['Recall class (Japan)', 'Classes I to III, by how serious the health risk is']],
      pitfalls: ['Destroying stock at once: it loses evidence and may waste good product.', 'Letting logistics or sales make the release decision instead of QA.',
        'Ending the investigation at “human error”.'],
      uses: ['Quality and logistics teams handling cold-chain alerts.', 'Designing alarm and escalation flows for logistics systems.'],
      interview: [{ q: 'A cold-chain logger shows an excursion. What do you do first?', a: 'Quarantine the stock without destroying it, open a deviation and inform QA and the marketing authorisation holder. Then get the logger data and compare it with stability data before any decision.' },
        { q: 'What makes a good CAPA after an excursion?', a: 'It fixes the immediate cause, prevents repeats across the fleet or route, has owners and dates, and includes a check later that the problem has really stopped.' }]
    }
  });
})();
