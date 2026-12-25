/* History of Computing & AI track: Foundations lessons (level 'core'):
 * counting machines and the carry, Babbage's method of differences, Turing's tape machine.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes() below), so translated notes stay aligned.
 * Every step paints its full end state (paint() shows exactly the listed items, every value and position is
 * set again), so a jump or deep link lands on the same picture as playback.
 * Every number on stage is computed from the fixed data at the top of each lesson and checked (throws on drift).
 * Every class and id starts with hcx (shared CSS in core.css). Example people and companies are fictional. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* f('Text {0} and {1}', x, y): fill numbered holes (keeps whole sentences together for translation) */
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hcx-moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var words = function (s) { return s.split(/\s+/).filter(Boolean); };
  /* notes(name, [[key, line], ...]) -> { code, at(key...) } : at() throws if a key is missing */
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `shown` among `all`, hide the rest */
  var paint = function (a, all, shown) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (shown.trim()) a.show(words(shown));
  };
  /* draw exactly the wires in `shown` among `all` */
  var wires = function (a, all, shown) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `shown` among `all` */
  var mark = function (a, all, shown, c) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. From Counting Boards to Calculating Machines ======================= */
  var cN = notes('counting-machines', [
    ['t', '# From fingers to machines'],
    ['a1', '- Tally marks and counting boards held numbers'],
    ['a2', '- Abacus / soroban: beads, one rod per digit'],
    ['b0', ''],
    ['h1', '# The hard part: the carry'],
    ['c1', '- 9 + 1 on one rod: reset it, push one on the next rod'],
    ['b1', ''],
    ['h2', '# Mechanical calculators'],
    ['m1', '- 1623 Schickard: a "calculating clock" (design, now lost)'],
    ['m2', '- 1642 Pascal: the Pascaline adds with geared wheels'],
    ['m3', '- 1670s Leibniz: the stepped drum, for multiplying'],
    ['m4', '- 1820 Arithmometer: patented; made in numbers from the 1850s'],
    ['b2', ''],
    ['h3', '# Multiplying = adding again and again'],
    ['x1', '- Turn the crank 3 times: 478 + 478 + 478'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['k1', '- Computing began as automating the carry']
  ]);
  /* Pascaline: 478 + 256, one digit at a time, the carry ripples into the next wheel */
  var C_A = [4, 7, 8], C_B = [2, 5, 6], C_PLACE = ['100s', '10s', '1s'];
  var cSt = C_A.slice(), C_STATES = [C_A.slice()], C_LOG = [];
  for (var cp = 2; cp >= 0; cp--) {
    var cBefore = cSt[cp], cSum = cBefore + C_B[cp], cCarry = cSum >= 10;
    cSt[cp] = cSum % 10;
    if (cCarry) cSt[cp - 1] += 1;
    C_LOG.push([cp, cBefore, C_B[cp], cSum, cSt[cp], cCarry]);
    C_STATES.push(cSt.slice());
  }
  var cNum = function (d) { return d.reduce(function (s, v) { return s * 10 + v; }, 0); };
  var C_RES = cNum(cSt);
  var C_MUL = [1, 2, 3].map(function (k) { return k * cNum(C_A); });
  if (C_RES !== 734 || C_RES !== cNum(C_A) + cNum(C_B) || !C_LOG[0][5] || !C_LOG[1][5] || C_LOG[2][5] ||
      cSt.some(function (v) { return v > 9; }) || C_MUL[2] !== 1434) throw new Error('counting-machines: data drifted');

  /* soroban geometry: 4 rods (1000s .. 1s) */
  var SR_X = [56, 120, 184, 248], SR_BW = 50;
  var srHeaven = function (on) { return on ? 82 : 52; };
  var srEarth = function (j, on) { return 114 + j * 22 + (on ? 0 : 34); };
  var SR_BEADS = [];
  SR_X.forEach(function (x, r) { SR_BEADS.push('hcx-a-h' + r); range(4).forEach(function (j) { SR_BEADS.push('hcx-a-e' + r + j); }); });
  var soro = function (a, digits) {
    digits.forEach(function (d, r) {
      var x = SR_X[r] - SR_BW / 2;
      a.move('hcx-a-h' + r, x, srHeaven(d >= 5));
      if (d >= 5) a.add('hcx-a-h' + r, 'hcx-act'); else a.rm('hcx-a-h' + r, 'hcx-act');
      range(4).forEach(function (j) {
        var act = j < d % 5;
        a.move('hcx-a-e' + r + j, x, srEarth(j, act));
        if (act) a.add('hcx-a-e' + r + j, 'hcx-act'); else a.rm('hcx-a-e' + r + j, 'hcx-act');
      });
    });
  };
  var C_W = ids('hcx-a-w', 3), C_WX = [330, 418, 506];
  var wheels = function (a, st) { st.forEach(function (d, k) { a.text('hcx-a-w' + k, String(d)); }); };
  var C_LR = ids('hcx-a-l', 3);
  var C_TL = ids('hcx-a-t', 4);
  var C_TL_Y = [26, 112, 198, 284];
  var C_TLD = [['1623', 'Schickard: a "calculating clock" (lost)', 'gray'], ['1642', 'Pascal: wheels that add and carry', 'amber'],
    ['1670s', 'Leibniz: stepped drum, can multiply', 'blue'], ['1820', 'Arithmometer: the first office calculator sold widely', 'green']];
  var SORO = ['hcx-a-frm', 'hcx-a-beam'].concat(ids('hcx-a-rod', 4), SR_BEADS);
  var C_ALL = SORO.concat(['hcx-a-frm', 'hcx-a-read', 'hcx-a-cy1', 'hcx-a-cy2', 'hcx-a-wh', 'hcx-a-in', 'hcx-a-c0', 'hcx-a-c1', 'hcx-a-log', 'hcx-a-res',
    'hcx-a-mul', 'hcx-a-tla', 'hcx-a-moral']).concat(C_W, C_TL, ids('hcx-a-td', 4), ids('hcx-a-wl', 3));
  var cPaint = function (a, shown, st, logN, sor) {
    paint(a, C_ALL, shown.indexOf('hcx-a-frm') >= 0 ? shown + ' ' + SORO.join(' ') : shown);
    wheels(a, st);
    mark(a, C_LR, C_LR.slice(0, logN).join(' '), 'hcx-new');
    a.css(C_LR.slice(logN), 'display', 'none');
    a.css(C_LR.slice(0, logN), 'display', 'flex');
    soro(a, sor);
  };
  S.push({
    level: 'core', id: 'counting-machines', title: 'From Counting Boards to Calculating Machines', pillar: 'Mechanical', file: 'counting.md',
    tag: 'The first computing machines automated one hard step of arithmetic: <b>the carry</b>.',
    code: cN.code,
    html:
      I('hcx-a-frm', 20, 40, '', { w: 264, h: 216, cls: 'hcx-frm hidden' }) +
      SR_X.map(function (x, r) {
        return I('hcx-a-rod' + r, x - 2, 46, '', { w: 4, h: 204, cls: 'hcx-rod hidden' }) +
          I('hcx-a-h' + r, x - SR_BW / 2, srHeaven(false), '', { w: SR_BW, cls: 'hcx-bead hidden' }) +
          range(4).map(function (j) { return I('hcx-a-e' + r + j, x - SR_BW / 2, srEarth(j, false), '', { w: SR_BW, cls: 'hcx-bead hidden' }); }).join('');
      }).join('') +
      I('hcx-a-beam', 26, 104, '', { w: 252, cls: 'hcx-beam hidden' }) +
      I('hcx-a-read', 20, 264, '<b>1000 · 100 · 10 · 1</b><small id="hcx-a-rv">reads 478</small>', { w: 264, cls: 'hcx-box amber hcx-c hidden' }) +
      I('hcx-a-cy1', 150, 6, 'carry → 10s', { w: 120, cls: 'hcx-tag red hidden' }) +
      I('hcx-a-cy2', 22, 6, 'carry → 100s', { w: 120, cls: 'hcx-tag red hidden' }) +
      I('hcx-a-wh', 316, 8, 'Pascaline-style wheels', { w: 262, cls: 'hcx-cap hcx-c hidden' }) +
      C_WX.map(function (x, k) {
        return I('hcx-a-w' + k, x, 52, '0', { w: 64, h: 64, cls: 'hcx-cell hcx-wheel amber hidden' }) +
          I('hcx-a-wl' + k, x, 122, C_PLACE[k], { w: 64, cls: 'hcx-lab hidden' });
      }).join('') +
      I('hcx-a-c0', 466, 24, '← +1', { w: 56, cls: 'hcx-tag red hidden' }) +
      I('hcx-a-c1', 378, 24, '← +1', { w: 56, cls: 'hcx-tag red hidden' }) +
      I('hcx-a-in', 316, 146, 'Dial in: + 256', { w: 262, cls: 'hcx-tag blue hidden' }) +
      I('hcx-a-log', 316, 186, '<div class="hd">One wheel at a time</div>' + C_LOG.map(function (l, k) {
        return '<div class="hcx-row" id="hcx-a-l' + k + '"><span>' + C_PLACE[l[0]] + '</span><b>' +
          (l[5] ? f('{0} + {1} = {2} → {3}, carry 1', l[1], l[2], l[3], l[4]) : f('{0} + {1} = {2}', l[1], l[2], l[3])) + '</b></div>';
      }).join(''), { w: 262, cls: 'hcx-box amber hidden' }) +
      I('hcx-a-res', 316, 330, f('478 + 256 = <b>{0}</b>', C_RES), { w: 262, cls: 'hcx-tag green hidden' }) +
      I('hcx-a-mul', 20, 40, '<div class="hd">Crank turns = repeated adding</div>' + C_MUL.map(function (v, k) {
        return '<div class="hcx-row"><span>' + f('turn {0}', k + 1) + '</span><b>' + v + '</b></div>';
      }).join('') + '<small>' + f('478 × 3 = {0}, with only additions', C_MUL[2]) + '</small>', { w: 264, cls: 'hcx-box blue hidden' }) +
      I('hcx-a-tla', 610, 20, '', { w: 3, h: 350, cls: 'hcx-axis hidden' }) +
      C_TLD.map(function (e, k) {
        return I('hcx-a-td' + k, 604, C_TL_Y[k] + 4, '', { cls: 'hcx-dot ' + e[2] + ' hidden' }) +
          I('hcx-a-t' + k, 628, C_TL_Y[k], '<b>' + e[0] + '</b>' + e[1], { w: 166, cls: 'hcx-ev ' + e[2] + ' hidden' });
      }).join('') +
      moral('hcx-a-moral', 'Computing began as automating the carry'),
    steps: [
      { line: cN.at('t', 'a1', 'a2'), say: 'Before machines, people kept numbers on <b>counting boards</b> and the abacus. On a Japanese soroban each rod is one digit: the top bead counts 5, each lower bead counts 1. This one reads <b>478</b>.', run: function (a) {
        cPaint(a, 'hcx-a-frm hcx-a-read', C_STATES[0], 0, [0, 4, 7, 8]);
        a.text('hcx-a-rv', 'reads 478');
      }, wait: 4200 },
      { line: cN.at('h1', 'c1'), say: 'Add 256 by hand: on the ones rod 8 + 6 is more than 9, so you clear the rod and push one bead on the next rod. That push is the <b>carry</b>, and it is where people slip.', run: function (a) {
        cPaint(a, 'hcx-a-frm hcx-a-read hcx-a-cy1 hcx-a-cy2', C_STATES[0], 0, [0, 7, 3, 4]);
        a.text('hcx-a-rv', 'reads 734 after two carries');
        a.flash('hcx-a-cy1 hcx-a-cy2');
      }, wait: 4200 },
      { line: cN.at('h2', 'm2'), say: 'In <b>1642</b> Blaise Pascal built a box of geared wheels, one wheel per digit. You dial a number in and the wheels turn. The same 478 sits on three wheels.', run: function (a) {
        cPaint(a, 'hcx-a-frm hcx-a-read hcx-a-wh hcx-a-w0 hcx-a-w1 hcx-a-w2 hcx-a-wl0 hcx-a-wl1 hcx-a-wl2 hcx-a-in', C_STATES[0], 0, [0, 4, 7, 8]);
        a.text('hcx-a-rv', 'reads 478');
      }, wait: 3800 },
      { line: cN.at('m2', 'c1'), say: 'Dial 6 on the ones wheel. It passes 9, falls back to <b>4</b>, and a little arm kicks the tens wheel on by one: the machine does the carry itself.', run: function (a) {
        cPaint(a, 'hcx-a-wh hcx-a-w0 hcx-a-w1 hcx-a-w2 hcx-a-wl0 hcx-a-wl1 hcx-a-wl2 hcx-a-in hcx-a-c0 hcx-a-log', C_STATES[1], 1, [0, 4, 7, 8]);
        a.add('hcx-a-w2', 'hcx-on'); a.rm('hcx-a-w0 hcx-a-w1', 'hcx-on');
        a.flash('hcx-a-c0');
      }, wait: 4000 },
      { line: cN.at('m2', 'c1'), say: 'Dial 5 on the tens wheel: 8 + 5 = 13, so it shows <b>3</b> and carries into the hundreds wheel.', run: function (a) {
        cPaint(a, 'hcx-a-wh hcx-a-w0 hcx-a-w1 hcx-a-w2 hcx-a-wl0 hcx-a-wl1 hcx-a-wl2 hcx-a-in hcx-a-c1 hcx-a-log', C_STATES[2], 2, [0, 4, 7, 8]);
        a.add('hcx-a-w1', 'hcx-on'); a.rm('hcx-a-w0 hcx-a-w2', 'hcx-on');
        a.flash('hcx-a-c1');
      }, wait: 3800 },
      { line: cN.at('m2'), say: f('Dial 2 on the hundreds wheel: no carry this time. The wheels now read <b>{0}</b>. No step needed a person to remember a carry.', C_RES), run: function (a) {
        cPaint(a, 'hcx-a-wh hcx-a-w0 hcx-a-w1 hcx-a-w2 hcx-a-wl0 hcx-a-wl1 hcx-a-wl2 hcx-a-in hcx-a-log hcx-a-res', C_STATES[3], 3, [0, 4, 7, 8]);
        a.add('hcx-a-w0', 'hcx-on'); a.rm('hcx-a-w1 hcx-a-w2', 'hcx-on');
        a.flash('hcx-a-res');
      }, wait: 3800 },
      { line: cN.at('m3', 'h3', 'x1'), say: f('Multiplying is adding again and again. Leibniz’s <b>stepped drum</b> let you add a whole number with one crank turn: three turns give 478 × 3 = <b>{0}</b>.', C_MUL[2]), run: function (a) {
        cPaint(a, 'hcx-a-mul hcx-a-wh hcx-a-w0 hcx-a-w1 hcx-a-w2 hcx-a-wl0 hcx-a-wl1 hcx-a-wl2 hcx-a-log hcx-a-res', C_STATES[3], 3, [0, 4, 7, 8]);
        a.rm(C_W, 'hcx-on');
        a.flash('hcx-a-mul');
      }, wait: 4200 },
      { line: cN.at('m1', 'm2', 'm3', 'm4'), say: 'Two hundred years of machines: Schickard’s design, Pascal’s wheels, Leibniz’s drum, and the <b>Arithmometer</b>, which offices bought in numbers from the 1850s.', run: function (a) {
        cPaint(a, 'hcx-a-mul hcx-a-wh hcx-a-w0 hcx-a-w1 hcx-a-w2 hcx-a-wl0 hcx-a-wl1 hcx-a-wl2 hcx-a-log hcx-a-res hcx-a-tla ' +
          C_TL.join(' ') + ' ' + ids('hcx-a-td', 4).join(' '), C_STATES[3], 3, [0, 4, 7, 8]);
        a.rm(C_W, 'hcx-on');
      }, wait: 4200 },
      { line: cN.at('h4', 'k1'), say: 'All of these did one thing: they took the error-prone <b>carry</b> away from people. Every later computer still does carries, only billions of times a second.', run: function (a) {
        cPaint(a, 'hcx-a-mul hcx-a-wh hcx-a-w0 hcx-a-w1 hcx-a-w2 hcx-a-wl0 hcx-a-wl1 hcx-a-wl2 hcx-a-log hcx-a-res hcx-a-tla ' +
          C_TL.join(' ') + ' ' + ids('hcx-a-td', 4).join(' ') + ' hcx-a-moral', C_STATES[3], 3, [0, 4, 7, 8]);
        a.rm(C_W, 'hcx-on');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Babbage, Lovelace and the Engine Idea ======================= */
  var dN = notes('difference-engine', [
    ['t', '# Why Babbage wanted an engine'],
    ['a1', '- Printed maths tables were full of human errors'],
    ['a2', '- 1822: the Difference Engine, to compute and print tables'],
    ['b0', ''],
    ['h1', '# The method of differences'],
    ['d1', '- f(n) = n² + n + 41 : values 41, 43, 47, 53 …'],
    ['d2', '- First differences 2, 4, 6 …; the second is always 2'],
    ['d3', '- So each new value needs only two additions'],
    ['b1', ''],
    ['h2', '# The Analytical Engine (from 1834)'],
    ['e1', '- Store (memory) + Mill (processor) + punched cards'],
    ['e2', '- The cards came from the Jacquard loom'],
    ['b2', ''],
    ['h3', '# Ada Lovelace (1843)'],
    ['l1', '- Her notes set out the steps to compute Bernoulli numbers'],
    ['l2', '- She saw it could work on symbols, not only numbers'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['k1', '- Turn hard maths into many simple, repeatable steps']
  ]);
  var dF = function (n) { return n * n + n + 41; };
  /* the engine: three columns; each crank turn adds D2 into D1 and D1 into V */
  var D_START = 2;                                     /* engine set up after f(0..2) are known */
  var dCols = [dF(D_START), dF(D_START + 1) - dF(D_START), 2];
  var D_TURNS = [dCols.slice()];
  for (var dt = 0; dt < 3; dt++) {
    dCols = [dCols[0] + dCols[1], dCols[1] + dCols[2], dCols[2]];
    D_TURNS.push(dCols.slice());
  }
  var D_TABLE = range(7).map(dF);
  D_TURNS.forEach(function (c, k) { if (c[0] !== dF(D_START + k)) throw new Error('difference-engine: engine and formula disagree'); });
  if (D_TABLE.join(',') !== '41,43,47,53,61,71,83' || D_TURNS[3][0] !== 71 || D_TURNS[3][1] !== 12) throw new Error('difference-engine: data drifted');
  var D_COL = ids('hcx-b-c', 3), D_TR = ids('hcx-b-r', 7);
  var D_ALL = ['hcx-b-bad', 'hcx-b-f', 'hcx-b-df', 'hcx-b-crank', 'hcx-b-tab', 'hcx-b-ae', 'hcx-b-st', 'hcx-b-mi', 'hcx-b-cd', 'hcx-b-pr',
    'hcx-b-ada', 'hcx-b-sym', 'hcx-b-moral'].concat(D_COL, ids('hcx-b-cl', 3));
  var D_W = ['hcx-b-w0', 'hcx-b-w1', 'hcx-b-w2', 'hcx-b-w3'];
  var dPaint = function (a, shown, turn, rows, w) {
    paint(a, D_ALL, shown);
    wires(a, D_W, w || '');
    var c = D_TURNS[turn];
    c.forEach(function (v, k) { a.text('hcx-b-c' + k, String(v)); });
    D_TR.forEach(function (r, k) { a.css(r, 'display', k < rows ? 'flex' : 'none'); });
    mark(a, D_TR, rows > 3 ? D_TR[rows - 1] : '', 'hcx-new');
  };
  var D_CX = [40, 150, 260];
  S.push({
    level: 'core', id: 'difference-engine', title: 'Babbage, Lovelace and the Engine Idea', pillar: 'Engines', file: 'engines.md',
    tag: 'Babbage turned hard maths into <b>repeated additions</b> a machine could do; Lovelace saw it could do far more.',
    code: dN.code,
    html:
      svg(wire('hcx-b-w0', 'M 186 300 L 236 300', {}) + wire('hcx-b-w1', 'M 346 300 L 396 300', {}) +
        wire('hcx-b-w2', 'M 458 268 L 458 248 L 291 248 L 291 266', {}) + wire('hcx-b-w3', 'M 458 324 L 458 348', {})) +
      I('hcx-b-bad', 20, 20, '<div class="hd">A hand-made table, 1810s</div><div class="hcx-row"><span>n = 3</span><b>53</b></div>' +
        '<div class="hcx-row hcx-bad"><span>n = 4</span><b>16 ✗ (should be 61)</b></div><small>copying and typesetting errors</small>', { w: 250, cls: 'hcx-box red hidden' }) +
      I('hcx-b-f', 290, 20, '<div class="hd">f(n) = n² + n + 41</div><small>each value by hand: a multiply and two adds</small>', { w: 250, cls: 'hcx-box blue hidden' }) +
      I('hcx-b-df', 290, 96, '<div class="hcx-row"><span>values</span><b>41 · 43 · 47 · 53</b></div>' +
        '<div class="hcx-row"><span>1st difference</span><b>2 · 4 · 6</b></div><div class="hcx-row"><span>2nd difference</span><b>2 · 2</b></div>', { w: 250, cls: 'hcx-box blue hidden' }) +
      D_CX.map(function (x, k) {
        return I('hcx-b-c' + k, x, 210, '0', { w: 90, h: 60, cls: 'hcx-cell ' + ['green', 'blue', 'purple'][k] + ' hidden' }) +
          I('hcx-b-cl' + k, x - 10, 274, ['Value', '1st diff', '2nd diff'][k], { w: 110, cls: 'hcx-lab hidden' });
      }).join('') +
      I('hcx-b-crank', 20, 304, 'Each turn: Value + 1st diff → Value; 1st diff + 2nd diff → 1st diff', { w: 330, cls: 'hcx-tag amber hidden' }) +
      I('hcx-b-tab', 580, 20, '<div class="hd">Printed table</div>' + D_TABLE.map(function (v, k) {
        return '<div class="hcx-row" id="hcx-b-r' + k + '"><span>' + f('n = {0}', k) + '</span><b>' + v + '</b></div>';
      }).join(''), { w: 190, cls: 'hcx-box green hidden' }) +
      I('hcx-b-ae', 20, 172, 'Analytical Engine plan', { w: 500, cls: 'hcx-cap hcx-c hidden' }) +
      I('hcx-b-cd', 40, 270, '<b>Punched cards</b><small>the program</small>', { w: 146, cls: 'hcx-box amber hcx-c hidden' }) +
      I('hcx-b-mi', 236, 270, '<b>Mill</b><small>does the sums</small>', { w: 110, cls: 'hcx-box red hcx-c hidden' }) +
      I('hcx-b-st', 396, 270, '<b>Store</b><small>1,000 numbers planned</small>', { w: 124, cls: 'hcx-box blue hcx-c hidden' }) +
      I('hcx-b-pr', 396, 352, '<b>Printer</b>', { w: 124, cls: 'hcx-box gray hcx-c hidden' }) +
      I('hcx-b-ada', 20, 20, '<div class="hd">Ada Lovelace, Note G (1843)</div><small>a step-by-step plan for the engine to compute Bernoulli numbers: often called the first published program</small>', { w: 250, cls: 'hcx-box purple hidden' }) +
      I('hcx-b-sym', 290, 20, '<div class="hd">Her bigger idea</div><small>if symbols such as musical notes follow rules, the engine could work on them too</small>', { w: 250, cls: 'hcx-box purple hidden' }) +
      moral('hcx-b-moral', 'Turn hard maths into many simple, repeatable steps'),
    steps: [
      { line: dN.at('t', 'a1'), say: 'Ships, banks and engineers lived on printed <b>tables</b> of numbers. People computed and typeset them by hand, and the errors were everywhere.', run: function (a) {
        dPaint(a, 'hcx-b-bad', 0, 0);
        a.flash('hcx-b-bad');
      }, wait: 3600 },
      { line: dN.at('h1', 'd1'), say: 'Take one table: <b>f(n) = n² + n + 41</b>. By hand every value needs a multiplication, which is slow and easy to get wrong.', run: function (a) {
        dPaint(a, 'hcx-b-bad hcx-b-f', 0, 0);
      }, wait: 3600 },
      { line: dN.at('d1', 'd2'), say: 'Subtract each value from the next: the gaps are 2, 4, 6. Subtract again: always <b>2</b>. For any polynomial, some level of differences is constant.', run: function (a) {
        dPaint(a, 'hcx-b-bad hcx-b-f hcx-b-df', 0, 0);
        a.flash('hcx-b-df');
      }, wait: 4000 },
      { line: dN.at('a2', 'd3'), say: f('Babbage’s <b>Difference Engine</b> (1822) holds one column per level. Set it up from the first values: Value {0}, 1st diff {1}, 2nd diff {2}.', D_TURNS[0][0], D_TURNS[0][1], D_TURNS[0][2]), run: function (a) {
        dPaint(a, 'hcx-b-f hcx-b-df hcx-b-c0 hcx-b-c1 hcx-b-c2 hcx-b-cl0 hcx-b-cl1 hcx-b-cl2 hcx-b-crank hcx-b-tab', 0, 3);
      }, wait: 4000 },
      { line: dN.at('d3'), say: f('Turn the crank once: Value becomes {0} + {1} = <b>{2}</b>, and the 1st difference grows to {3}. Two additions, no multiplying, and the value goes to the printer.', D_TURNS[0][0], D_TURNS[0][1], D_TURNS[1][0], D_TURNS[1][1]), run: function (a) {
        dPaint(a, 'hcx-b-f hcx-b-df hcx-b-c0 hcx-b-c1 hcx-b-c2 hcx-b-cl0 hcx-b-cl1 hcx-b-cl2 hcx-b-crank hcx-b-tab', 1, 4);
        a.flash('hcx-b-c0 hcx-b-c1');
      }, wait: 4200 },
      { line: dN.at('d3'), say: f('Turn again: <b>{0}</b>, then <b>{1}</b>. Each matches the formula, and a machine never miscopies a digit.', D_TURNS[2][0], D_TURNS[3][0]), run: function (a) {
        dPaint(a, 'hcx-b-f hcx-b-df hcx-b-c0 hcx-b-c1 hcx-b-c2 hcx-b-cl0 hcx-b-cl1 hcx-b-cl2 hcx-b-crank hcx-b-tab', 3, 6);
        a.flash('hcx-b-c0');
      }, wait: 4000 },
      { line: dN.at('h2', 'e1', 'e2'), say: 'Babbage then planned something general: the <b>Analytical Engine</b>. Punched cards, borrowed from the Jacquard loom, give the program; the <b>Mill</b> computes; the <b>Store</b> keeps numbers.', run: function (a) {
        dPaint(a, 'hcx-b-ae hcx-b-cd hcx-b-mi hcx-b-st hcx-b-pr hcx-b-tab', 3, 6, 'hcx-b-w0 hcx-b-w1 hcx-b-w3');
      }, wait: 4400 },
      { line: dN.at('e1'), say: 'The Mill can read a result back from the Store and choose the next card from it. Program, processor, memory, output: the plan of a modern computer, a century early. It was never finished.', run: function (a) {
        dPaint(a, 'hcx-b-ae hcx-b-cd hcx-b-mi hcx-b-st hcx-b-pr hcx-b-tab', 3, 6, 'hcx-b-w0 hcx-b-w1 hcx-b-w2 hcx-b-w3');
        a.flash('hcx-b-mi hcx-b-st');
      }, wait: 4400 },
      { line: dN.at('h3', 'l1', 'l2'), say: 'In <b>1843</b> Ada Lovelace published notes on the engine, with a full plan of steps for Bernoulli numbers. She also saw that it could handle any symbols that follow rules.', run: function (a) {
        dPaint(a, 'hcx-b-ae hcx-b-cd hcx-b-mi hcx-b-st hcx-b-pr hcx-b-ada hcx-b-sym', 3, 6, 'hcx-b-w0 hcx-b-w1 hcx-b-w2 hcx-b-w3');
      }, wait: 4400 },
      { line: dN.at('h4', 'k1'), say: 'The lasting idea: break a hard problem into many <b>simple steps</b> a machine can repeat without error. That is still what programming means.', run: function (a) {
        dPaint(a, 'hcx-b-ae hcx-b-cd hcx-b-mi hcx-b-st hcx-b-pr hcx-b-ada hcx-b-sym hcx-b-moral', 3, 6, 'hcx-b-w0 hcx-b-w1 hcx-b-w2 hcx-b-w3');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Turing's Machine on a Tape ======================= */
  var tN = notes('turing-machine', [
    ['t', '# 1936: what can be computed at all?'],
    ['a1', '- Alan Turing imagined a machine with a tape and a head'],
    ['a2', '- Each cell holds a symbol; the head reads or writes one'],
    ['b0', ''],
    ['h1', '# A rule table drives it'],
    ['r1', '- (state, symbol read) → write, move, next state'],
    ['b1', ''],
    ['h2', '# Example: add 1 to a binary number'],
    ['e1', '- Go right to the end, then carry back to the left'],
    ['e2', '- Read 1: write 0, keep carrying. Read 0 or blank: write 1, stop'],
    ['b2', ''],
    ['h3', '# Why it matters'],
    ['w1', '- Universal machine: one machine can run any rule table'],
    ['w2', '- Some questions no machine can answer (the halting problem)'],
    ['w3', '- Alonzo Church reached the same limits the same year'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['k1', '- A computer follows rules; software is the rules']
  ]);
  /* rule table: [state, read, write, move, next] ; '_' = blank */
  var T_RULES = [
    ['right', '0', '0', 'R', 'right'], ['right', '1', '1', 'R', 'right'], ['right', '_', '_', 'L', 'carry'],
    ['carry', '1', '0', 'L', 'carry'], ['carry', '0', '1', '-', 'halt'], ['carry', '_', '1', '-', 'halt']
  ];
  var T_LEN = 8, T_OFF = 2, T_IN = '1011';
  var tTape = range(T_LEN).map(function (k) { return k >= T_OFF && k < T_OFF + T_IN.length ? T_IN[k - T_OFF] : '_'; });
  var tHead = T_OFF, tState = 'right', T_SNAP = [{ tape: tTape.slice(), head: tHead, state: tState, rule: -1 }];
  for (var tg = 0; tg < 50 && tState !== 'halt'; tg++) {
    var tR = -1;
    for (var tj = 0; tj < T_RULES.length; tj++) if (T_RULES[tj][0] === tState && T_RULES[tj][1] === tTape[tHead]) tR = tj;
    if (tR < 0) throw new Error('turing-machine: no rule');
    tTape[tHead] = T_RULES[tR][2];
    tHead += T_RULES[tR][3] === 'R' ? 1 : T_RULES[tR][3] === 'L' ? -1 : 0;
    tState = T_RULES[tR][4];
    T_SNAP.push({ tape: tTape.slice(), head: tHead, state: tState, rule: tR });
  }
  var T_OUT = tTape.join('').replace(/_/g, '');
  /* snapshots: 0 start, 4 at the blank, 5 turned left, 6 and 7 carrying, 8 halted */
  var T_MOVES = T_SNAP.length - 1;
  if (T_OUT !== '1100' || T_SNAP.length !== 9 || parseInt(T_OUT, 2) !== parseInt(T_IN, 2) + 1 || T_SNAP[4].state !== 'right' || T_SNAP[5].state !== 'carry') throw new Error('turing-machine: data drifted');
  var T_CX = function (k) { return 40 + k * 62; };
  var T_CELL = ids('hcx-c-t', T_LEN), T_RR = ids('hcx-c-r', T_RULES.length);
  var T_ALL = ['hcx-c-head', 'hcx-c-st', 'hcx-c-rules', 'hcx-c-cnt', 'hcx-c-res', 'hcx-c-uni', 'hcx-c-ut', 'hcx-c-halt', 'hcx-c-ch', 'hcx-c-moral'].concat(T_CELL);
  var T_ST_LABEL = { right: 'state: right', carry: 'state: carry', halt: 'state: halt' };
  var tPaint = function (a, shown, snap, note) {
    paint(a, T_ALL, shown);
    var s = T_SNAP[snap];
    s.tape.forEach(function (v, k) { a.text('hcx-c-t' + k, v === '_' ? '' : v); });
    mark(a, T_CELL, 'hcx-c-t' + s.head, 'hcx-on');
    a.move('hcx-c-head', T_CX(s.head) - 16, 128);
    a.text('hcx-c-st', T_ST_LABEL[s.state]);
    tone(a, 'hcx-c-st', s.state === 'halt' ? 'green' : s.state === 'carry' ? 'red' : 'blue');
    mark(a, T_RR, s.rule >= 0 ? 'hcx-c-r' + s.rule : '', 'hcx-on');
    a.text('hcx-c-cnt', note || '');
  };
  S.push({
    level: 'core', id: 'turing-machine', title: 'Turing’s Machine on a Tape', pillar: 'Theory', file: 'turing.md',
    tag: 'A tape, a head and a small <b>rule table</b> are enough to compute anything a computer can.',
    code: tN.code,
    html:
      I('hcx-c-st', 40, 16, 'state: right', { w: 150, cls: 'hcx-tag blue hidden' }) +
      I('hcx-c-cnt', 210, 16, '', { w: 340, cls: 'hcx-cap hidden' }) +
      range(T_LEN).map(function (k) { return I('hcx-c-t' + k, T_CX(k), 64, '', { w: 54, h: 54, cls: 'hcx-cell blue hidden' }); }).join('') +
      I('hcx-c-head', T_CX(T_OFF) - 16, 128, '▲ head', { w: 86, cls: 'hcx-tag amber hidden' }) +
      I('hcx-c-rules', 40, 160, '<div class="hd">Rule table</div>' +
        '<div class="hcx-row"><span>state · read</span><b>write · move · next</b></div>' + T_RULES.map(function (r, k) {
          return '<div class="hcx-row" id="hcx-c-r' + k + '"><span>' + r[0] + ' · ' + r[1] + '</span><b>' + r[2] + ' · ' + r[3] + ' · ' + r[4] + '</b></div>';
        }).join(''), { w: 300, cls: 'hcx-box gray hidden' }) +
      I('hcx-c-res', 380, 160, f('1011 (11) + 1 = <b>{0}</b> ({1})', T_OUT, parseInt(T_OUT, 2)), { w: 260, cls: 'hcx-tag green hidden' }) +
      I('hcx-c-uni', 380, 210, '<div class="hd">Universal machine</div><small>its tape holds another machine’s rule table plus the data, and it simulates that machine step by step</small>', { w: 260, cls: 'hcx-box purple hidden' }) +
      I('hcx-c-ut', 380, 330, 'rules + data on one tape = a stored program', { w: 260, cls: 'hcx-tag purple hidden' }) +
      I('hcx-c-halt', 652, 160, '<div class="hd">Halting problem</div><small>no rule table can decide, for every program and input, whether it will ever stop</small>', { w: 140, cls: 'hcx-box red hidden' }) +
      I('hcx-c-ch', 652, 344, 'Church, 1936: same limits', { w: 140, cls: 'hcx-tag gray hidden' }) +
      moral('hcx-c-moral', 'A computer follows rules; software is the rules'),
    steps: [
      { line: tN.at('t', 'a1', 'a2'), say: 'In <b>1936</b> Alan Turing asked what can be computed at all. His answer was an imaginary machine: a tape of cells, and a head that reads or writes one cell at a time.', run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head ' + T_CELL.join(' '), 0, 'the tape holds 1011 (eleven in binary)');
      }, wait: 4200 },
      { line: tN.at('h1', 'r1'), say: 'A short <b>rule table</b> drives it. Each row says: in this state, reading this symbol, write something, move, and switch state. Nothing else.', run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head hcx-c-cnt hcx-c-rules ' + T_CELL.join(' '), 0, 'the tape holds 1011 (eleven in binary)');
      }, wait: 4000 },
      { line: tN.at('h2', 'e1'), say: 'Task: add 1. In state <b>right</b> the head moves right over every 0 and 1, changing nothing, until it reads a blank.', run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head hcx-c-cnt hcx-c-rules ' + T_CELL.join(' '), 4, '4 moves right');
      }, wait: 3800 },
      { line: tN.at('e1', 'r1'), say: 'At the blank, the rule says: step back left and switch to state <b>carry</b>. Now the head sits on the last digit.', run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head hcx-c-cnt hcx-c-rules ' + T_CELL.join(' '), 5, 'blank found: turn back');
      }, wait: 3600 },
      { line: tN.at('e2'), say: 'Carry, reading 1: write <b>0</b> and keep carrying to the left, exactly like 9 + 1 on a soroban rod.', run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head hcx-c-cnt hcx-c-rules ' + T_CELL.join(' '), 6, '1 → 0, carry on');
      }, wait: 3600 },
      { line: tN.at('e2'), say: 'Another 1: write 0 and move left again.', run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head hcx-c-cnt hcx-c-rules ' + T_CELL.join(' '), 7, '1 → 0, carry on');
      }, wait: 3200 },
      { line: tN.at('e2'), say: f('Carry, reading 0: write <b>1</b> and halt. The tape now reads {0}: eleven plus one is twelve. {1} rule steps from a table of six rows, and no understanding needed.', T_OUT, T_MOVES), run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head hcx-c-cnt hcx-c-rules hcx-c-res ' + T_CELL.join(' '), 8, 'Halted');
        a.flash('hcx-c-res');
      }, wait: 4200 },
      { line: tN.at('h3', 'w1'), say: 'Turing’s big step: a <b>universal machine</b> reads another machine’s rules from its own tape and acts them out. One machine, any program: the idea behind every general-purpose computer.', run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head hcx-c-cnt hcx-c-rules hcx-c-res hcx-c-uni hcx-c-ut ' + T_CELL.join(' '), 8, 'Halted');
      }, wait: 4400 },
      { line: tN.at('w2', 'w3'), say: 'He also proved limits: no program can decide for every program whether it will stop. Alonzo Church reached the same result the same year with a different method.', run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head hcx-c-cnt hcx-c-rules hcx-c-res hcx-c-uni hcx-c-ut hcx-c-halt hcx-c-ch ' + T_CELL.join(' '), 8, 'Halted');
      }, wait: 4400 },
      { line: tN.at('h4', 'k1'), say: 'So a computer is a fast, faithful <b>rule-follower</b>. What it can do depends on the rules you give it: the software.', run: function (a) {
        tPaint(a, 'hcx-c-st hcx-c-head hcx-c-cnt hcx-c-rules hcx-c-res hcx-c-uni hcx-c-ut hcx-c-halt hcx-c-ch hcx-c-moral ' + T_CELL.join(' '), 8, 'Halted');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'counting-machines': {
      facts: [['Soroban', 'The Japanese abacus: one bead worth 5 above the beam, four beads worth 1 below, on each rod'],
        ['Pascaline (1642)', 'Blaise Pascal’s adding machine; each wheel passes a carry to the next'],
        ['Stepped drum', 'Leibniz’s cylinder with teeth of different lengths, so one crank turn adds a chosen digit; used in calculators for 200 years'],
        ['Arithmometer', 'Thomas de Colmar’s calculator, patented in 1820; the first made and sold in large numbers']],
      pitfalls: ['Thinking calculators began with electronics: mechanical ones were in offices for about a century before.',
        'Treating the abacus as obsolete: in Japan soroban is still taught, and trained users do mental arithmetic by picturing the beads.'],
      uses: ['Explaining binary adders: the carry problem is the same, with two symbols instead of ten.',
        'Reading odometers and old meters: they are carry wheels too.'],
      interview: [{ q: 'Why is the carry the hard part of mechanical addition?', a: 'Each digit is easy, but a carry can ripple through many places (999 + 1). A machine must pass it reliably from wheel to wheel; Pascal solved this with a weighted lever.' }]
    },
    'difference-engine': {
      facts: [['Method of differences', 'For a polynomial of degree d, the d-th differences are constant, so a table can be built with additions only'],
        ['Difference Engine No. 2', 'Babbage’s later design; the Science Museum in London built one from his drawings, and its calculating section worked in 1991'],
        ['Analytical Engine', 'A general design with a Store, a Mill, punched-card programs and conditional branching; never completed'],
        ['Note G', 'Ada Lovelace’s 1843 note with a step-by-step plan for Bernoulli numbers']],
      pitfalls: ['Saying Babbage built a working computer: the Analytical Engine was never finished in his lifetime.',
        'Reducing Lovelace to “the first programmer” only: her more original point was that machines could work on any symbols, not just numbers.'],
      uses: ['Finite differences still underlie numerical methods and quick checks of sequences.',
        'The store / mill split maps directly to memory / processor when you explain computer architecture.'],
      interview: [{ q: 'How does a difference engine avoid multiplication?', a: 'It keeps the value and its differences in columns. Each turn adds every difference into the column above it, so each new value of the polynomial needs only additions.' }]
    },
    'turing-machine': {
      facts: [['Turing machine', 'Tape + head + states + rule table; a model of what any algorithm can do'],
        ['Universal Turing machine', 'A machine that runs any other machine described on its tape'],
        ['Halting problem', 'No algorithm can decide, for all programs and inputs, whether the program stops'],
        ['Church–Turing thesis', 'Anything effectively computable can be computed by a Turing machine (a thesis, not a theorem)']],
      pitfalls: ['Thinking Turing machines were built as hardware: they are a mathematical model.',
        'Reading the halting problem as “we can never tell if code stops”: you often can for one program; you cannot for all programs with one method.'],
      uses: ['“Turing-complete” describes languages and systems that can compute anything computable (even spreadsheets and some games).',
        'Undecidability explains why perfect static analysis or virus detection cannot exist; tools must approximate.'],
      interview: [{ q: 'What does Turing-complete mean?', a: 'A system that can simulate any Turing machine, given enough memory and time. Most programming languages are; a plain regular expression is not.' }]
    }
  });
})();
