/* Psychology Basics track: Advanced (level 'adv'): fast and slow thinking, everyday biases, social influence.
 * Stage is 800 x 450 px. NOTES panel (lang: 'notes'); steps find their note lines by full text with a finder.
 * Steps build on each other; a jump replays every earlier step at once, so a deep link lands on the same
 * picture as playback. Numbers come from fixed data with checks that throw if they drift.
 * Every class and id starts with psy3- (CSS: advanced.css).
 * People, companies and figures are fictional examples; classic studies are described in our own words. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var fm = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var yen = function (n) { return '¥' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var FIG = '<svg class="psy3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="psy3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/><circle class="psy3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="psy3-eye" cx="27" cy="18.5" r="1.8"/><circle class="psy3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="psy3-mo" d="M27 26.5 L37 26.5"/></svg>';
  var fig = function (id, x, y, name, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>', { w: 56, cls: 'psy3-fig ' + (cls || 'gray') });
  };

  var S = [];

  /* ======================= 1. Fast and Slow Thinking ======================= */
  var tsCode = [
    '# Fast and Slow Thinking',
    'Two modes of thinking work together',
    '',
    '# System 1: fast',
    '- Automatic, effortless, always on',
    '- Great for familiar patterns, prone to shortcuts',
    '',
    '# System 2: slow',
    '- Deliberate and effortful',
    '- Lazy: it checks System 1 only when prompted',
    '',
    '# A quick puzzle',
    '- A notebook and a pen cost ¥1,100 together',
    '- The notebook costs ¥1,000 more than the pen',
    '- Fast answer: the pen costs ¥100 (wrong)',
    '- Slow check: pen ¥50, notebook ¥1,050',
    '',
    '# When to slow down',
    '- High stakes, unfamiliar, or numbers involved',
    '- Tired, rushed or upset: System 2 slips'
  ];
  var tsAt = finder(tsCode, 'two-systems');
  var TOTAL = 1100, DIFF = 1000, FAST = 100;
  var PEN = (TOTAL - DIFF) / 2, NOTE = PEN + DIFF, FAST_SUM = FAST + (FAST + DIFF), MUL = [17, 24];
  if (PEN !== 50 || NOTE !== 1050 || PEN + NOTE !== TOTAL || FAST_SUM !== 1200 || MUL[0] * MUL[1] !== 408) throw new Error('two-systems: data');
  var PX = 0.25, bw = function (v) { return (v * PX).toFixed(1) + 'px'; };
  var bar = function (id, pen, note, cls) {
    return '<div class="psy3-pb hidden" id="' + id + '"><i class="psy3-pen" style="width:' + bw(pen) + '"></i><i class="psy3-note ' + cls + '" style="width:' + bw(note) + '"></i></div>';
  };
  S.push({
    level: 'adv', id: 'two-systems', title: 'Fast and Slow Thinking', pillar: 'Judgement', file: 'two-systems.md',
    tag: 'A fast, automatic mode handles most of life; a slow, effortful mode must be <b>called in</b> to check it.',
    code: tsCode.join('\n'),
    html:
      I('psy3-ts-s1', 20, 40, '<div class="hd">⚡ System 1: fast</div><div class="psy3-sm">Automatic, effortless</div>' +
        '<div class="psy3-ans hidden" id="psy3-ts-a0">2 + 2 → 4</div><div class="psy3-ans hidden" id="psy3-ts-a1">Face → “she’s angry”</div>' +
        '<div class="psy3-ans red hidden" id="psy3-ts-a2">' + fm('Pen → {0}?', yen(FAST)) + '</div>', { w: 250, h: 160, cls: 'card amber hidden' }) +
      I('psy3-ts-s2', 20, 216, '<div class="hd">⚙ System 2: slow</div><div class="psy3-sm">Deliberate, effortful</div>' +
        '<div class="psy3-ans hidden" id="psy3-ts-b0">' + fm('{0} × {1} → … {2}', MUL[0], MUL[1], MUL[0] * MUL[1]) + '</div>' +
        '<div class="psy3-sm psy3-lz hidden" id="psy3-ts-lazy">Lazy: checks only when prompted</div>' +
        '<div class="psy3-ans green hidden" id="psy3-ts-b1">' + fm('Pen → {0} ✓', yen(PEN)) + '</div>', { w: 250, h: 160, cls: 'card blue hidden' }) +
      I('psy3-ts-q', 300, 190, 'Question', { cls: 'chip gray hidden' }) +
      I('psy3-ts-pz', 420, 40, '<div class="hd">A quick puzzle</div>' +
        '<div class="psy3-eq">' + fm('Notebook + pen = <b>{0}</b>', yen(TOTAL)) + '</div>' +
        '<div class="psy3-eq">' + fm('Notebook = pen + <b>{0}</b>', yen(DIFF)) + '</div>' +
        '<div class="psy3-eq">Pen = ?</div>' +
        '<div class="psy3-bars"><em class="psy3-lim" style="left:' + bw(TOTAL) + '"></em>' +
        bar('psy3-ts-w', FAST, FAST + DIFF, 'red') + bar('psy3-ts-r', PEN, NOTE, 'green') + '</div>' +
        '<div class="psy3-cap hidden" id="psy3-ts-wc">' + fm('{0} + {1} = {2} ✗ too much', yen(FAST), yen(FAST + DIFF), yen(FAST_SUM)) + '</div>' +
        '<div class="psy3-cap hidden" id="psy3-ts-rc">' + fm('2 × pen + {0} = {1} → pen = {2}', yen(DIFF), yen(TOTAL), yen(PEN)) + '</div>',
        { w: 360, h: 236, cls: 'card gray hidden' }) +
      I('psy3-ts-when', 420, 296, '<span class="chip purple">High stakes</span> <span class="chip purple">Unfamiliar</span> <span class="chip purple">Numbers</span>', { w: 360, cls: 'hidden' }) +
      I('psy3-ts-slip', 420, 338, 'Tired, rushed, upset → System 2 slips', { cls: 'chip red hidden' }) +
      moral('psy3-ts-moral', 'Trust fast thinking for routine, slow down when it matters'),
    steps: [
      { line: tsAt('# Fast and Slow Thinking', 'Two modes of thinking work together'), say: 'A popular model of the mind has <b>two modes</b>: one fast and automatic, one slow and deliberate.', run: function (a) {
        a.show('psy3-ts-s1 psy3-ts-s2');
      }, wait: 3200 },
      { line: tsAt('# System 1: fast', '- Automatic, effortless, always on'), say: '<b>System 1</b> answers “2 + 2” or reads an angry face instantly, with no effort. You cannot switch it off.', run: function (a) {
        a.show('psy3-ts-q'); a.send('psy3-ts-q', 'psy3-ts-s1', '2 + 2');
        a.show('psy3-ts-a0'); a.later(500, function () { a.show('psy3-ts-a1'); });
      }, wait: 3600 },
      { line: tsAt('# System 2: slow', '- Deliberate and effortful'), say: fm('<b>System 2</b> handles “{0} × {1}”. It is slow and takes effort: you feel yourself working.', MUL[0], MUL[1]), run: function (a) {
        a.send('psy3-ts-q', 'psy3-ts-s2', MUL[0] + ' × ' + MUL[1], 'ok'); a.later(700, function () { a.show('psy3-ts-b0'); });
      }, wait: 3600 },
      { line: tsAt('- Lazy: it checks System 1 only when prompted', '- Great for familiar patterns, prone to shortcuts'), say: 'System 2 is <b>lazy</b>: it usually accepts System 1’s answer. Fine for routine, risky for traps.', run: function (a) {
        a.show('psy3-ts-lazy'); a.flash('psy3-ts-lazy');
      }, wait: 3400 },
      { line: tsAt('# A quick puzzle', '- A notebook and a pen cost ¥1,100 together', '- The notebook costs ¥1,000 more than the pen'), say: fm('Try it: a notebook and a pen cost <b>{0}</b>. The notebook costs {1} more than the pen. What does the pen cost?', yen(TOTAL), yen(DIFF)), run: function (a) {
        a.show('psy3-ts-pz');
      }, wait: 4000 },
      { line: tsAt('- Fast answer: the pen costs ¥100 (wrong)'), say: fm('System 1 jumps in: <b>{0}</b>. It feels right, and most people stop there.', yen(FAST)), run: function (a) {
        a.send('psy3-ts-pz', 'psy3-ts-s1', yen(FAST), 'bad'); a.show('psy3-ts-a2'); a.flash('psy3-ts-a2');
      }, wait: 3400 },
      { line: tsAt('- Fast answer: the pen costs ¥100 (wrong)'), say: fm('Check it: if the pen is {0}, the notebook is {1}, and the total is <b>{2}</b>. Too much.', yen(FAST), yen(FAST + DIFF), yen(FAST_SUM)), run: function (a) {
        a.show('psy3-ts-w psy3-ts-wc'); a.flash('psy3-ts-wc', 'shake');
      }, wait: 3800 },
      { line: tsAt('- Slow check: pen ¥50, notebook ¥1,050'), say: fm('System 2 works it out: two pens plus {0} make {1}, so the pen is <b>{2}</b> and the notebook {3}.', yen(DIFF), yen(TOTAL), yen(PEN), yen(NOTE)), run: function (a) {
        a.show('psy3-ts-r psy3-ts-rc psy3-ts-b1'); a.add('psy3-ts-w psy3-ts-wc', 'dim');
        a.send('psy3-ts-s2', 'psy3-ts-pz', yen(PEN), 'ok');
      }, wait: 4000 },
      { line: tsAt('# When to slow down', '- High stakes, unfamiliar, or numbers involved', '- Tired, rushed or upset: System 2 slips'), say: 'Slow down on purpose when stakes are high, the case is new or numbers are involved. Tired or rushed, System 2 <b>slips</b>.', run: function (a) {
        a.show('psy3-ts-when'); a.later(600, function () { a.show('psy3-ts-slip'); });
      }, wait: 3800 },
      { say: 'Trust fast thinking for <b>routine</b>; slow down when it <b>matters</b>.', run: function (a) {
        a.show('psy3-ts-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 2. Everyday Biases ======================= */
  var bsCode = [
    '# Everyday Biases',
    'Mental shortcuts: often right, sometimes badly wrong',
    '',
    '# Anchoring',
    '- The first number you see pulls your estimate',
    '',
    '# Availability',
    '- Vivid, recent examples feel more common',
    '',
    '# Confirmation bias',
    '- We notice evidence that agrees with us',
    '',
    '# Loss aversion',
    '- A loss hurts more than an equal gain pleases',
    '',
    '# Framing',
    '- Same facts, different wording, different choice',
    '',
    '# Countermeasures',
    '- Make your own estimate before you see others',
    '- Look for evidence that would prove you wrong',
    '- For big decisions, set the criteria first'
  ];
  var bsAt = finder(bsCode, 'biases');
  var TILES = ['Anchoring', 'Availability', 'Confirmation', 'Loss aversion', 'Framing'];
  /* illustrative anchoring result: average guesses for the same used bike after a high or low anchor */
  var ANCH = [[80000, 52000], [20000, 31000]], APX = 0.0056;
  var GAP = ANCH[0][1] - ANCH[1][1];
  /* confirmation: 12 complaint tickets, only 3 mention the new feature */
  var TICKETS = 12, SUPPORT = [1, 6, 10];
  /* loss aversion bet: 50% lose ¥1,000, 50% win ¥1,500 */
  var LOSS = 1000, WIN = 1500, EV = 0.5 * WIN - 0.5 * LOSS;
  if (GAP !== 21000 || EV !== 250 || SUPPORT.length !== 3 || TICKETS - SUPPORT.length !== 9) throw new Error('biases: data');
  var panel = function (k, html) { return I('psy3-bs-p' + k, 20, 92, html, { w: 760, h: 214, cls: 'card gray hidden' }); };
  S.push({
    level: 'adv', id: 'biases', title: 'Everyday Biases', pillar: 'Judgement', file: 'biases.md',
    tag: 'Biases are <b>shortcuts</b> that usually help but bend judgement in predictable ways, so you can plan for them.',
    code: bsCode.join('\n'),
    html:
      I('psy3-bs-tiles', 20, 40, TILES.map(function (t, k) { return '<span class="chip gray psy3-tile" id="psy3-bs-t' + k + '">' + t + '</span>'; }).join(''), { w: 760, cls: 'psy3-tiles hidden' }) +
      panel(0, '<div class="hd">Anchoring: “Is this used bike worth more or less than…?”</div>' + ANCH.map(function (r, k) {
        return '<div class="psy3-arow"><span class="chip ' + (k ? 'blue' : 'amber') + '">' + fm('Anchor {0}', yen(r[0])) + '</span><div class="psy3-atrk"><i id="psy3-bs-a' + k + '" class="' + (k ? 'blue' : 'amber') + '" style="width:0"></i></div><b id="psy3-bs-v' + k + '" class="hidden">' + fm('Avg guess {0}', yen(r[1])) + '</b></div>';
      }).join('') + '<div class="psy3-sm" id="psy3-bs-ac">Same bike, two groups (illustrative results)</div>') +
      panel(1, '<div class="hd">Availability: which feels more dangerous?</div><div class="psy3-two">' +
        '<div class="psy3-half amber"><div class="psy3-ic">✈</div><b>A rare plane crash</b><span>On the news for days, easy to picture</span></div>' +
        '<div class="psy3-half blue"><div class="psy3-ic">🚗</div><b>Everyday driving</b><span>Per kilometre, far riskier than flying</span></div></div>') +
      panel(2, '<div class="hd">Confirmation: Ken is sure the new feature drives complaints</div><div class="psy3-tix">' +
        range(TICKETS).map(function (k) { return '<i class="psy3-tk" id="psy3-bs-k' + k + '">' + (SUPPORT.indexOf(k) >= 0 ? 'Feature' : 'Other') + '</i>'; }).join('') +
        '</div><div class="psy3-sm" id="psy3-bs-kc">' + fm('He quotes the {0} that agree and skips the other {1}.', SUPPORT.length, TICKETS - SUPPORT.length) + '</div>') +
      panel(3, '<div class="hd">Loss aversion: flip a coin?</div><svg class="psy3-scale" viewBox="0 0 400 130" aria-hidden="true"><path class="psy3-post" d="M200 120 L200 40"/>' +
        '<g id="psy3-bs-beam" class="psy3-beam"><path d="M60 40 L340 40"/><rect x="40" y="44" width="110" height="34" rx="8" class="psy3-pl"/><rect x="250" y="44" width="110" height="34" rx="8" class="psy3-pg"/>' +
        '<text x="95" y="66" text-anchor="middle">' + fm('Lose {0}', yen(LOSS)) + '</text><text x="305" y="66" text-anchor="middle">' + fm('Win {0}', yen(WIN)) + '</text></g></svg>' +
        '<div class="psy3-cap" id="psy3-bs-ev">' + fm('Average result: +{0} per flip, yet most people say no', yen(EV)) + '</div>') +
      panel(4, '<div class="hd">Framing: the same surgery, two descriptions</div><div class="psy3-two">' +
        '<div class="psy3-half green"><b>“90% are alive after 5 years.”</b><span>More people choose the surgery</span></div>' +
        '<div class="psy3-half red"><b>“10% die within 5 years.”</b><span>Fewer people choose it</span></div></div><div class="psy3-sm">Same fact; only the wording changed.</div>') +
      I('psy3-bs-cm', 20, 318, '', { w: 760, cls: 'psy3-cms hidden' }) +
      moral('psy3-bs-moral', 'You cannot switch biases off, but you can design around them'),
    steps: [
      { line: bsAt('# Everyday Biases', 'Mental shortcuts: often right, sometimes badly wrong'), say: 'System 1 uses <b>shortcuts</b>. Usually they help; sometimes they bend judgement in predictable ways, called biases.', run: function (a) {
        a.show('psy3-bs-tiles');
      }, wait: 3200 },
      { line: bsAt('# Anchoring', '- The first number you see pulls your estimate'), say: fm('<b>Anchoring</b>: two groups value the same bike. One first hears {0}, the other {1}.', yen(ANCH[0][0]), yen(ANCH[1][0])), run: function (a) {
        a.show('psy3-bs-p0'); tone(a, 'psy3-bs-t0', 'amber');
      }, wait: 3400 },
      { line: bsAt('- The first number you see pulls your estimate'), say: fm('Their guesses follow the anchor: {0} vs {1}, a <b>{2}</b> gap for the same bike.', yen(ANCH[0][1]), yen(ANCH[1][1]), yen(GAP)), run: function (a) {
        a.css('psy3-bs-a0', 'width', (ANCH[0][1] * APX).toFixed(0) + 'px'); a.css('psy3-bs-a1', 'width', (ANCH[1][1] * APX).toFixed(0) + 'px');
        a.show('psy3-bs-v0 psy3-bs-v1');
      }, wait: 3800 },
      { line: bsAt('# Availability', '- Vivid, recent examples feel more common'), say: '<b>Availability</b>: a plane crash fills the news, so flying feels risky. Per kilometre, driving is far riskier.', run: function (a) {
        a.hide('psy3-bs-p0'); a.show('psy3-bs-p1'); tone(a, 'psy3-bs-t0', 'green'); tone(a, 'psy3-bs-t1', 'amber');
      }, wait: 3800 },
      { line: bsAt('# Confirmation bias', '- We notice evidence that agrees with us'), say: fm('<b>Confirmation bias</b>: Ken is sure the new feature drives complaints. He quotes {0} tickets and skips {1}.', SUPPORT.length, TICKETS - SUPPORT.length), run: function (a) {
        a.hide('psy3-bs-p1'); a.show('psy3-bs-p2'); tone(a, 'psy3-bs-t1', 'green'); tone(a, 'psy3-bs-t2', 'amber');
        range(TICKETS).forEach(function (k) { a.add('psy3-bs-k' + k, SUPPORT.indexOf(k) >= 0 ? 'psy3-hit' : 'dim'); });
      }, wait: 3800 },
      { line: bsAt('# Loss aversion', '- A loss hurts more than an equal gain pleases'), say: fm('<b>Loss aversion</b>: lose {0} or win {1} on a coin flip. On average you gain {2}, yet most people refuse.', yen(LOSS), yen(WIN), yen(EV)), run: function (a) {
        a.hide('psy3-bs-p2'); a.show('psy3-bs-p3'); tone(a, 'psy3-bs-t2', 'green'); tone(a, 'psy3-bs-t3', 'amber');
        a.add('psy3-bs-beam', 'psy3-tilt');
      }, wait: 4000 },
      { line: bsAt('# Framing', '- Same facts, different wording, different choice'), say: '<b>Framing</b>: “90% survive” and “10% die” are the same fact, but more people choose the surgery with the first wording.', run: function (a) {
        a.hide('psy3-bs-p3'); a.show('psy3-bs-p4'); tone(a, 'psy3-bs-t3', 'green'); tone(a, 'psy3-bs-t4', 'amber');
      }, wait: 4000 },
      { line: bsAt('# Countermeasures', '- Make your own estimate before you see others', '- Look for evidence that would prove you wrong'), say: 'Countermeasures: write your <b>own estimate first</b>, and actively look for evidence that would prove you <b>wrong</b>.', run: function (a) {
        tone(a, 'psy3-bs-t4', 'green');
        a.text('psy3-bs-cm', '<span class="chip blue">✓ Own estimate first</span> <span class="chip blue">✓ Seek disconfirming evidence</span>'); a.show('psy3-bs-cm');
      }, wait: 3800 },
      { line: bsAt('- For big decisions, set the criteria first'), say: 'For big decisions, agree the <b>criteria before</b> you see the options, and reframe numbers both ways.', run: function (a) {
        a.text('psy3-bs-cm', '<span class="chip blue">✓ Own estimate first</span> <span class="chip blue">✓ Seek disconfirming evidence</span> <span class="chip blue">✓ Criteria first</span>');
      }, wait: 3600 },
      { say: 'You cannot switch biases off, but you can <b>design around</b> them.', run: function (a) {
        a.show('psy3-bs-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. The Power of the Group ======================= */
  var siCode = [
    '# The Power of the Group',
    'Other people shape what we see, say and do',
    '',
    '# Conformity',
    '- Classic line test: the group gives a wrong answer',
    '- About 3 in 4 went along at least once',
    '- One ally who disagrees cuts conformity sharply',
    '',
    '# Social proof',
    '- When unsure, we copy what others do',
    '',
    '# Bystander effect',
    '- In a crowd, each person waits for someone else',
    '- Point at one person and give a clear task',
    '',
    '# Attribution error',
    '- We blame others’ character, but our own situation',
    '',
    '# Use it well',
    '- Ask for views before the most senior person speaks'
  ];
  var siAt = finder(siCode, 'social-influence');
  var NAMES = ['Aoi', 'Ben', 'Chika', 'Dev', 'Emi', 'Goro', 'Yuto'];
  var YOU = NAMES.length - 1, ALLY = 2, LINES = [96, 70, 96, 118]; /* reference, A, B, C: B matches */
  var MATCH = LINES.slice(1).indexOf(LINES[0]) + 1;
  if (MATCH !== 2 || LINES[2] !== LINES[0] || YOU !== 6) throw new Error('social-influence: data');
  var OPT = ['', 'A', 'B', 'C'];
  var FX = function (k) { return 342 + k * 63; };
  S.push({
    level: 'adv', id: 'social-influence', title: 'The Power of the Group', pillar: 'Social', file: 'social-influence.md',
    tag: 'Groups pull us toward <b>agreement</b>, even against our own eyes, and one dissenting voice changes everything.',
    code: siCode.join('\n'),
    html:
      I('psy3-si-lc', 20, 40, '<div class="hd">Which line matches the first?</div><svg class="psy3-lines" viewBox="0 0 280 120" aria-hidden="true">' +
        '<path class="psy3-ln" d="M30 ' + (110 - LINES[0]) + ' L30 110"/><text x="30" y="122" text-anchor="middle">X</text>' +
        [1, 2, 3].map(function (k) { return '<path id="psy3-si-l' + k + '" class="psy3-ln" d="M' + (110 + k * 48) + ' ' + (110 - LINES[k]) + ' L' + (110 + k * 48) + ' 110"/><text x="' + (110 + k * 48) + '" y="122" text-anchor="middle">' + OPT[k] + '</text>'; }).join('') +
        '</svg>', { w: 300, h: 168, cls: 'card gray hidden' }) +
      NAMES.map(function (n, k) { return fig('psy3-si-f' + k, FX(k), 110, n, (k === YOU ? 'blue' : 'gray') + ' hidden'); }).join('') +
      NAMES.map(function (n, k) { return I('psy3-si-b' + k, FX(k) + 10, 72, '', { cls: 'psy3-say hidden' }); }).join('') +
      I('psy3-si-st', 342, 214, '', { w: 438, cls: 'chip gray psy3-wide hidden' }) +
      I('psy3-si-c0', 20, 254, '<div class="hd">Social proof</div><div class="psy3-sm">Two ramen shops: one with a queue, one empty. Most people join the queue.</div>', { w: 360, cls: 'card purple hidden' }) +
      I('psy3-si-c1', 20, 254, '<div class="hd">Bystander effect</div><div class="psy3-sm" id="psy3-si-c1t">Someone faints on a busy platform. Twenty people look; each waits for another.</div>', { w: 360, cls: 'card red hidden' }) +
      I('psy3-si-c2', 420, 254, '<div class="hd">Attribution error</div><div class="psy3-sm">Ren is late: “He’s careless.” I am late: “The train was delayed.”</div>', { w: 360, cls: 'card amber hidden' }) +
      I('psy3-si-use', 20, 360, 'Ask juniors first, then the senior person', { cls: 'chip green hidden' }) +
      moral('psy3-si-moral', 'Be the first honest voice, and make it safe for others'),
    steps: [
      { line: siAt('# The Power of the Group', 'Other people shape what we see, say and do'), say: 'Seven people sit at a table for a “vision test”. Yuto is the only real participant; the other six are actors.', run: function (a) {
        a.show('psy3-si-lc ' + ids('psy3-si-f', NAMES.length));
      }, wait: 3600 },
      { line: siAt('# Conformity'), say: fm('The task is easy: which line matches X? Clearly <b>{0}</b>. Alone, people almost never get this wrong.', OPT[MATCH]), run: function (a) {
        a.add('psy3-si-l' + MATCH, 'psy3-ok');
      }, wait: 3400 },
      { line: siAt('- Classic line test: the group gives a wrong answer'), say: 'One by one, the six actors calmly answer <b>A</b>. Yuto stares at the lines.', run: function (a) {
        range(YOU).forEach(function (k) { a.later(260 * k, function () { a.text('psy3-si-b' + k, 'A'); a.show('psy3-si-b' + k); }); });
      }, wait: 3800 },
      { line: siAt('- Classic line test: the group gives a wrong answer'), say: 'Yuto hesitates… and says <b>A</b> too. He is not blind; going against the group feels costly.', run: function (a) {
        a.text('psy3-si-b' + YOU, 'A…'); a.show('psy3-si-b' + YOU); a.add('psy3-si-b' + YOU, 'psy3-warn'); a.flash('psy3-si-f' + YOU, 'shake');
      }, wait: 3600 },
      { line: siAt('- About 3 in 4 went along at least once'), say: 'In the classic 1950s studies, about <b>3 in 4</b> people went along with a wrong group at least once.', run: function (a) {
        a.text('psy3-si-st', 'Classic result: about 3 in 4 conformed at least once'); a.show('psy3-si-st'); tone(a, 'psy3-si-st', 'amber');
      }, wait: 3800 },
      { line: siAt('- One ally who disagrees cuts conformity sharply'), say: fm('Now one actor, {0}, gives the right answer, <b>B</b>. With a single ally, Yuto says B too. Conformity drops sharply.', NAMES[ALLY]), run: function (a) {
        a.text('psy3-si-b' + ALLY, 'B'); a.add('psy3-si-b' + ALLY, 'psy3-good'); a.rm('psy3-si-b' + YOU, 'psy3-warn');
        a.text('psy3-si-b' + YOU, 'B'); a.add('psy3-si-b' + YOU, 'psy3-good');
        a.text('psy3-si-st', 'One ally: conformity drops sharply'); tone(a, 'psy3-si-st', 'green');
      }, wait: 4000 },
      { line: siAt('# Social proof', '- When unsure, we copy what others do'), say: '<b>Social proof</b>: when unsure, we copy others. A queue outside a ramen shop pulls in more people.', run: function (a) {
        a.show('psy3-si-c0');
      }, wait: 3600 },
      { line: siAt('# Bystander effect', '- In a crowd, each person waits for someone else', '- Point at one person and give a clear task'), say: 'In a crowd, each person waits for someone else: the <b>bystander effect</b>. Fix it: point at one person and give one task.', run: function (a) {
        a.hide('psy3-si-c0'); a.show('psy3-si-c1');
        a.later(1200, function () { a.set('psy3-si-c1t', '“You, in the blue jacket: call 119!” One person, one clear task.'); });
      }, wait: 4200 },
      { line: siAt('# Attribution error', '- We blame others’ character, but our own situation', '# Use it well', '- Ask for views before the most senior person speaks'), say: 'We blame others’ <b>character</b> but our own <b>situation</b>. In meetings, ask juniors first so the senior view does not anchor everyone.', run: function (a) {
        a.show('psy3-si-c2 psy3-si-use');
      }, wait: 4000 },
      { say: 'Be the first <b>honest voice</b>, and make it safe for others.', run: function (a) {
        a.show('psy3-si-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'two-systems': {
      facts: [['Dual-process theory', 'The idea that thinking runs in a fast, intuitive mode and a slow, reflective mode'], ['System 1', 'Automatic, quick, effortless; works by pattern and association'], ['System 2', 'Controlled, slow, effortful; follows rules and checks'], ['Cognitive reflection', 'The habit of stopping to check an intuitive answer'], ['Heuristic', 'A mental rule of thumb that gives a fast, usually good-enough answer']],
      pitfalls: ['Treating “System 1” and “System 2” as two places in the brain: they are a useful model, not anatomy.', 'Thinking System 1 is “bad”: experts rely on trained intuition every day.', 'Making big decisions late at night or under time pressure.'],
      uses: ['Checklists in aviation and medicine force a System 2 check at key moments.', 'Code review: a second, slower look at a change that “obviously works”.', 'Pricing and estimates: always recompute numbers that “feel” right.'],
      interview: [{ q: 'When should you trust a gut feeling at work?', a: 'When you have lots of experience in a stable setting with quick feedback, like a senior engineer spotting a familiar bug. In new, high-stakes or numeric situations, slow down and check it.' }]
    },
    'biases': {
      facts: [['Anchoring', 'Estimates pulled toward a number seen first, even an irrelevant one'], ['Availability heuristic', 'Judging how common something is by how easily examples come to mind'], ['Confirmation bias', 'Seeking, noticing and remembering evidence that fits what we believe'], ['Loss aversion', 'Losses feel larger than equal gains; often about twice as strong in studies'], ['Framing effect', 'Choices change with wording, such as gains vs losses, for the same facts']],
      pitfalls: ['Believing you are less biased than others (the “bias blind spot”).', 'Opening a negotiation or estimate meeting with someone else’s number.', 'Only collecting data after you have decided.'],
      uses: ['Independent estimates before discussion in planning poker.', 'Pre-registering success criteria before an A/B test.', 'Showing risks both as “x% succeed” and “y% fail” in proposals.'],
      interview: [{ q: 'How would you reduce bias in a product decision meeting?', a: 'Agree the decision criteria first, collect written independent views before discussion, have someone argue the opposite case, and look for data that would show we are wrong.' }]
    },
    'social-influence': {
      facts: [['Conformity', 'Changing what you say or do to match a group'], ['Asch line studies', '1950s experiments where actors gave wrong answers to a simple line task'], ['Social proof', 'Using others’ behaviour as information when unsure'], ['Bystander effect', 'People are less likely to help when many others are present'], ['Fundamental attribution error', 'Explaining others’ actions by character and underplaying the situation']],
      pitfalls: ['Starting meetings with the boss’s opinion, then asking “any concerns?”.', 'Treating silence as agreement.', 'Judging a colleague as lazy without asking what is going on.'],
      uses: ['Meeting rules: juniors speak first, or written views before discussion.', 'Emergency training: name a person and a task.', 'Using honest social proof, such as real customer counts, in product pages.'],
      interview: [{ q: 'You notice your team always agrees with the first idea. What would you change?', a: 'Collect ideas silently first (written or in a doc), let the most senior person speak last, and assign someone to raise the strongest objection. One dissenting voice makes it easier for others to speak.' }]
    }
  });
})();
