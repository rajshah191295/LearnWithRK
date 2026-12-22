/* Emotional Intelligence track — Foundations (level 'core'): what EQ is (Goleman's five parts),
 * self-awareness (body signals, naming emotions, triggers, an emotion log) and
 * self-regulation (pause, reappraise, respond).
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step highlights
 * the note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a text is missing).
 * People are simple schematic SVG figures with fictional names, never real people.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: core.css (eq1-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('emotional-intelligence core: note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person (front view): moods '' (neutral) / hap / sad (worried) / ang (upset) ---- */
  var FIG = '<svg class="eq1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="eq1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="eq1-hd" cx="32" cy="20" r="14"/>' +
    '<path class="eq1-br eq1-br-ang" d="M23.5 13 L29.5 15.5 M40.5 13 L34.5 15.5"/>' +
    '<path class="eq1-br eq1-br-sad" d="M23.5 15.5 L29.5 13 M40.5 15.5 L34.5 13"/>' +
    '<circle class="eq1-eye" cx="27" cy="19" r="1.8"/><circle class="eq1-eye" cx="37" cy="19" r="1.8"/>' +
    '<path class="eq1-mo eq1-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="eq1-mo eq1-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="eq1-mo eq1-mo-sad" d="M26.5 28.5 Q32 24 37.5 28.5"/></svg>';
  var fig = function (id, x, y, name, t) {
    return I(id, x, y, FIG + '<b>' + name + '</b>', { w: 84, cls: 'eq1-fig ' + (t || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'eq1-hap eq1-sad eq1-ang'); if (m) a.add(id, 'eq1-' + m); };
  /* bubble; tail: bl / br (down) or tu (up); tx = tail offset from the left edge in px */
  var bub = function (id, x, y, w, tail, tx) {
    return I(id, x, y, '', { w: w, cls: 'eq1-bub eq1-' + tail + ' gray hidden', style: '--tx:' + tx + 'px;' });
  };
  /* say (speech) or think (dashed thought bubble) */
  var say = function (a, id, html, t) { a.rm(id, 'eq1-th'); tone(a, id, t || 'gray'); a.text(id, html); a.show(id); a.flash(id); };
  var think = function (a, id, html, t) { say(a, id, html, t); a.add(id, 'eq1-th'); };
  /* ten-cell intensity bar: cells <p>0..9 */
  var cells = function (p) { return '<span class="eq1-cells">' + range(10).map(function (k) { return '<i id="' + p + k + '"></i>'; }).join('') + '</span>'; };
  var level = function (a, p, n) {
    range(10).forEach(function (k) { if (k < n) a.add(p + k, 'eq1-fill'); else a.rm(p + k, 'eq1-fill'); });
  };

  var S = [];

  /* ======================= 1. What Emotional Intelligence Is ======================= */
  var wiCode = [
    '# Emotional intelligence (EQ)',
    'Noticing, understanding and managing emotions,',
    '  your own and other people’s',
    'Popularised by Daniel Goleman (1995), building',
    '  on Salovey & Mayer’s research (1990)',
    '',
    '# Goleman’s five parts',
    '1. Self-awareness: know what you feel and why',
    '2. Self-regulation: choose how you respond',
    '3. Motivation: drive from inside, not just rewards',
    '4. Empathy: sense what others feel and need',
    '5. Social skills: build rapport, solve conflict',
    '',
    '# Example: criticism in a meeting',
    'Feel defensive → notice it → pause → stay on goal',
    '  → see their worry → solve it together',
    '',
    '# Two directions',
    'Inward (you): parts 1–3',
    'Outward (others): parts 4–5',
    '',
    '# Why it matters',
    '- Skills, not fixed traits: they grow with practice',
    '- Feelings are data, not commands',
    '- EQ is not “being nice” all the time'
  ];
  var wiAt = finder(wiCode);
  var PARTS = [
    { n: 'Self-awareness', h: 'know what you feel and why', dir: 0 },
    { n: 'Self-regulation', h: 'choose how you respond', dir: 0 },
    { n: 'Motivation', h: 'drive from inside', dir: 0 },
    { n: 'Empathy', h: 'sense what others feel', dir: 1 },
    { n: 'Social skills', h: 'rapport, solving conflict', dir: 1 }
  ];
  var DIRS = [{ t: 'blue', l: 'inward · you' }, { t: 'green', l: 'outward · others' }];
  var dirCount = [0, 0];
  PARTS.forEach(function (p) { dirCount[p.dir]++; });
  if (PARTS.length !== 5 || dirCount[0] !== 3 || dirCount[1] !== 2) throw new Error('what-is-eq: data');
  var wiPart = function (a, k) {
    range(5).forEach(function (j) {
      a.rm('eq1-wi-r' + j, 'eq1-on eq1-done');
      if (j < k) a.add('eq1-wi-r' + j, 'eq1-done');
    });
    a.add('eq1-wi-r' + k, 'eq1-on'); a.flash('eq1-wi-r' + k);
  };
  var feel = function (a, id, html, t) { a.show(id); a.set(id, html); tone(a, id, t); };
  S.push({
    level: 'core', id: 'what-is-eq', title: 'What Emotional Intelligence Is', pillar: 'Foundations', file: 'what-is-eq.md',
    tag: 'Noticing, understanding and managing emotions — yours and other people’s — through <b>Goleman’s five parts</b>.',
    code: wiCode.join('\n'),
    html:
      I('eq1-wi-def', 20, 20, '<b>EQ</b> = notice · understand · manage emotions', { cls: 'chip big blue hidden' }) +
      I('eq1-wi-def2', 20, 66, 'in yourself <b>and</b> in other people', { cls: 'chip gray hidden' }) +
      I('eq1-wi-slide', 188, 232, '<div class="eq1-scr"><i></i><i></i><i class="s"></i></div><small>launch plan</small>', { w: 124, cls: 'eq1-slide hidden' }) +
      fig('eq1-wi-mia', 62, 206, 'Mia', 'blue') +
      fig('eq1-wi-sam', 346, 206, 'Sam', 'amber') +
      I('eq1-wi-fm', 14, 326, '', { w: 200, cls: 'eq1-feel chip gray hidden' }) +
      I('eq1-wi-fs', 298, 326, '', { w: 180, cls: 'eq1-feel chip gray hidden' }) +
      bub('eq1-wi-bm', 14, 112, 236, 'bl', 76) +
      bub('eq1-wi-bs', 252, 112, 220, 'br', 132) +
      I('eq1-wi-card', 490, 50, '<div class="hd">Goleman’s five parts</div>' + PARTS.map(function (p, k) {
        return '<div class="eq1-part gray" id="eq1-wi-r' + k + '"><span class="eq1-num">' + (k + 1) + '</span><div><b>' + p.n + '</b><small>' + p.h + '</small></div></div>';
      }).join(''), { w: 290, cls: 'card purple hidden' }) +
      I('eq1-wi-dir', 490, 350, DIRS.map(function (d, k) {
        return '<span class="chip ' + d.t + '">' + (k === 0 ? '1–3' : '4–5') + ' ' + d.l + '</span>';
      }).join(''), { w: 290, cls: 'eq1-dirs hidden' }) +
      I('eq1-wi-why', 14, 140, '<div class="hd">why it matters</div>' +
        '<div class="eq1-li green">✓ skills, not fixed traits: they grow with practice</div>' +
        '<div class="eq1-li blue">✓ feelings are data, not commands</div>' +
        '<div class="eq1-li red">✗ not “being nice” all the time</div>', { w: 456, cls: 'card green hidden' }) +
      moral('eq1-wi-m', 398, 'Notice it, name it, choose what to do with it'),
    steps: [
      { line: wiAt('# Emotional intelligence', 'Noticing, understanding', 'your own and other'), say: '<b>Emotional intelligence</b> (EQ) is noticing, understanding and managing emotions — in yourself and in other people.', run: function (a) {
        a.show('eq1-wi-def eq1-wi-mia eq1-wi-sam eq1-wi-slide');
        a.later(500, function () { a.show('eq1-wi-def2'); });
        mood(a, 'eq1-wi-mia', ''); mood(a, 'eq1-wi-sam', '');
      }, wait: 3000 },
      { line: wiAt('Popularised by', 'on Salovey', '# Goleman’s five parts'), say: 'Psychologist <b>Daniel Goleman</b> made the idea popular in 1995, building on research by Salovey and Mayer. His model has <b>five parts</b>.', run: function (a) {
        a.show('eq1-wi-card'); a.rm(ids('eq1-wi-r', 5), 'eq1-on eq1-done');
      }, wait: 3200 },
      { line: wiAt('# Example: criticism', 'Feel defensive'), say: 'A real moment: in a meeting, Sam says Mia’s slide is confusing. Mia feels a hot flash of <b>defensiveness</b>.', run: function (a) {
        say(a, 'eq1-wi-bs', '“This slide is confusing. Did anyone check it?”', 'amber');
        mood(a, 'eq1-wi-mia', 'ang');
        feel(a, 'eq1-wi-fm', 'Mia feels: defensive', 'red');
      }, wait: 3200 },
      { line: wiAt('1. Self-awareness'), say: '<b>Self-awareness</b>: Mia notices what she feels, and why — “I feel defensive; my face is hot.”', run: function (a) {
        wiPart(a, 0); a.hide('eq1-wi-bs');
        think(a, 'eq1-wi-bm', '<i>I feel defensive… my face is hot.</i>', 'blue');
      }, wait: 3200 },
      { line: wiAt('2. Self-regulation'), say: '<b>Self-regulation</b>: she takes a breath before answering, and chooses a calm reply instead of a sharp one.', run: function (a) {
        wiPart(a, 1);
        say(a, 'eq1-wi-bm', '“Thanks. Which part is unclear?”', 'blue');
        mood(a, 'eq1-wi-mia', '');
        feel(a, 'eq1-wi-fm', 'Mia feels: calmer', 'amber');
      }, wait: 3200 },
      { line: wiAt('3. Motivation'), say: '<b>Motivation</b>: she stays on her own goal — a plan the client loves — not on winning the argument.', run: function (a) {
        wiPart(a, 2);
        think(a, 'eq1-wi-bm', '<i>My goal: a plan the client loves.</i>', 'blue');
        feel(a, 'eq1-wi-fm', 'Mia feels: focused', 'blue');
      }, wait: 3000 },
      { line: wiAt('4. Empathy'), say: '<b>Empathy</b>: Sam looks tense. Mia senses the worry behind the words: the client was hard on Sam today.', run: function (a) {
        wiPart(a, 3);
        say(a, 'eq1-wi-bs', '“Sorry. The client was tough on me today.”', 'amber');
        mood(a, 'eq1-wi-sam', 'sad');
        feel(a, 'eq1-wi-fs', 'Sam feels: worried', 'amber');
        think(a, 'eq1-wi-bm', '<i>Sam is worried, not attacking me.</i>', 'blue');
      }, wait: 3400 },
      { line: wiAt('5. Social skills', '→ see their worry'), say: '<b>Social skills</b>: Mia turns it into teamwork. Both leave the meeting on the same side.', run: function (a) {
        wiPart(a, 4);
        say(a, 'eq1-wi-bm', '“Let’s fix it together after this.”', 'green');
        a.later(600, function () { say(a, 'eq1-wi-bs', '“Thanks, that would really help.”', 'green'); });
        mood(a, 'eq1-wi-mia', 'hap'); mood(a, 'eq1-wi-sam', 'hap');
        feel(a, 'eq1-wi-fm', 'Mia feels: steady', 'green');
        feel(a, 'eq1-wi-fs', 'Sam feels: relieved', 'green');
      }, wait: 3400 },
      { line: wiAt('# Two directions', 'Inward (you)', 'Outward (others)'), say: 'Two directions: parts 1–3 point <b>inward</b> (you), parts 4–5 point <b>outward</b> (other people).', run: function (a) {
        PARTS.forEach(function (p, k) { a.rm('eq1-wi-r' + k, 'eq1-on eq1-done'); tone(a, 'eq1-wi-r' + k, DIRS[p.dir].t); a.add('eq1-wi-r' + k, 'eq1-done'); });
        a.show('eq1-wi-dir'); a.flash('eq1-wi-dir');
      }, wait: 3000 },
      { line: wiAt('# Why it matters', '- Skills, not fixed', '- Feelings are data', '- EQ is not'), say: 'These are <b>skills</b> you can practise. Feelings are useful data, not orders — and EQ does not mean always being nice.', run: function (a) {
        a.hide('eq1-wi-bm eq1-wi-bs eq1-wi-def eq1-wi-def2 eq1-wi-mia eq1-wi-sam eq1-wi-slide eq1-wi-fm eq1-wi-fs');
        a.show('eq1-wi-why');
        a.later(900, function () { a.show('eq1-wi-m'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Self-Awareness ======================= */
  var saCode = [
    '# Self-awareness',
    'Notice what you feel, as it happens, and why',
    '',
    '# 1. Notice the body',
    'Body signals often come first:',
    '  hot face, tight jaw, fast heart, tense stomach',
    '',
    '# 2. Name it precisely',
    'Move from vague to precise:',
    '  bad → upset → frustrated → let down',
    'Rate the intensity from 1 to 10',
    'Putting a feeling into words often calms it a little',
    '',
    '# 3. Find the trigger',
    'Event → story you tell → feeling → urge',
    'Same event, different story, different feeling',
    '',
    '# 4. Spot your patterns',
    'Keep a short log: when, what, feeling, 1–10',
    'Look for repeats: times, people, situations',
    '',
    '# Tips',
    '- Emotions are signals, not good or bad',
    '- Ask “What am I feeling?” a few times a day',
    '- Notice without judging yourself'
  ];
  var saAt = finder(saCode);
  /* body signals: dot position on the big figure (viewBox 140 x 190) and label row */
  var SIG = [
    { l: 'hot face', cx: 88, cy: 48, ly: 140 },
    { l: 'tight jaw', cx: 70, cy: 66, ly: 176 },
    { l: 'fast heart', cx: 86, cy: 112, ly: 226 },
    { l: 'tense stomach', cx: 70, cy: 150, ly: 266 }
  ];
  var FX = 36, FY = 120;   /* big figure position */
  var WORDS = [
    { w: 'bad', h: 'too vague to act on', t: 'gray' },
    { w: 'upset', h: 'closer', t: 'amber' },
    { w: 'frustrated', h: 'closer still', t: 'amber' },
    { w: 'let down', h: 'precise', t: 'red' }
  ];
  var INT = { before: 7, after: 5 };
  if (!(INT.after < INT.before && INT.before <= 10)) throw new Error('self-awareness: intensity');
  var CHAIN = [
    { st: '“They think my work is bad.”', f: 'let down', n: 7, u: 'send a sharp reply', t: 'red' },
    { st: '“They need it right for the client.”', f: 'some pressure', n: 3, u: 'ask what to change', t: 'green' }
  ];
  if (CHAIN[0].n !== INT.before) throw new Error('self-awareness: chain');
  var COLS = ['event', 'story you tell', 'feeling', 'urge'];
  var CX = [20, 214, 408, 602], CW = 176;
  var LOG = [
    { d: 'Mon', t: '09:30', w: 'Stand-up ran 30 min long', f: 'impatient', n: 4 },
    { d: 'Tue', t: '16:45', w: 'Report sent back to redo', f: 'let down', n: 7 },
    { d: 'Wed', t: '11:00', w: 'A client praised the demo', f: 'proud', n: 6 },
    { d: 'Thu', t: '17:10', w: 'Urgent request, skipped lunch', f: 'irritated', n: 8 },
    { d: 'Fri', t: '16:30', w: 'The build failed again', f: 'anxious', n: 6 }
  ];
  var late = LOG.map(function (r) { return +r.t.slice(0, 2) >= 16; });
  var lateN = late.filter(Boolean).length;
  var lateAvg = LOG.reduce(function (s, r, k) { return s + (late[k] ? r.n : 0); }, 0) / lateN;
  if (lateN !== 3 || lateAvg !== 7 || LOG[1].n !== INT.before) throw new Error('self-awareness: log');
  var bigFig = '<svg class="eq1-big" viewBox="0 0 140 190" width="140" height="190" aria-hidden="true">' +
    '<path class="eq1-bd" d="M20 190 C20 112 40 84 70 84 C100 84 120 112 120 190 Z"/>' +
    '<circle class="eq1-hd" cx="70" cy="42" r="30"/>' +
    '<path class="eq1-brw" d="M52 30 L64 34 M88 30 L76 34"/>' +
    '<circle class="eq1-eye" cx="60" cy="40" r="3"/><circle class="eq1-eye" cx="80" cy="40" r="3"/>' +
    '<path class="eq1-mth" d="M60 57 L80 57"/>' +
    SIG.map(function (s, k) { return '<circle id="eq1-sa-s' + k + '" class="eq1-sig" cx="' + s.cx + '" cy="' + s.cy + '" r="9"/>'; }).join('') +
    '</svg>';
  var chainRow = function (r, y) {
    var c = CHAIN[r];
    var box = function (k, html) {
      return I('eq1-sa-c' + r + k, CX[k], y, html, { w: CW, cls: 'eq1-box ' + (k === 0 ? 'gray' : c.t) + ' hidden' });
    };
    return box(0, '<span>Report sent back:<br>“redo it by Friday”</span>') +
      box(1, '<span><i>' + c.st + '</i></span>') +
      box(2, '<span><b>' + c.f + '</b> · ' + c.n + '/10</span>') +
      box(3, '<span>' + c.u + '</span>');
  };
  var chainWires = [0, 1].map(function (r) {
    var y = r === 0 ? 132 : 256;
    return [0, 1, 2].map(function (k) {
      return wire('eq1-sa-w' + r + k, 'M ' + (CX[k] + CW + 2) + ' ' + y + ' L ' + (CX[k + 1] - 3) + ' ' + y, { cls: 'eq1-arr' });
    }).join('');
  }).join('');
  var saPhaseA = 'eq1-sa-mail eq1-sa-fig eq1-sa-name eq1-sa-int ' + ids('eq1-sa-l', 4);
  var saChain = function (r) { return ids('eq1-sa-c' + r, 4); };
  var saWires = function (r) { return ids('eq1-sa-w' + r, 3); };
  S.push({
    level: 'core', id: 'self-awareness', title: 'Self-Awareness', pillar: 'Self', file: 'self-awareness.md',
    tag: 'Catch the <b>body signal</b>, give the feeling a <b>precise name</b>, find the <b>trigger</b> — and spot your patterns.',
    code: saCode.join('\n'),
    html: svg(chainWires) +
      I('eq1-sa-mail', 20, 40, '<div class="hd">✉ from: manager · 16:45</div><div class="eq1-mail">“Please redo the report by Friday.”</div>', { w: 330, cls: 'card gray hidden' }) +
      I('eq1-sa-fig', FX, FY, bigFig + '<b>Leo</b>', { w: 140, cls: 'eq1-bigfig blue hidden' }) +
      SIG.map(function (s, k) {
        return I('eq1-sa-l' + k, 196, s.ly, '← ' + s.l, { cls: 'chip red hidden' });
      }).join('') +
      I('eq1-sa-name', 486, 50, '<div class="hd">name it: vague → precise</div>' + WORDS.map(function (w, k) {
        return '<div class="eq1-word ' + w.t + '" id="eq1-sa-n' + k + '"><b>' + w.w + '</b><small>' + w.h + '</small></div>';
      }).join(''), { w: 296, cls: 'card amber hidden' }) +
      I('eq1-sa-int', 486, 284, '<div class="hd">intensity · 1 to 10</div><div class="eq1-irow">' + cells('eq1-sa-i') +
        '<b id="eq1-sa-iv">–</b></div><small id="eq1-sa-in" class="eq1-note"></small>', { w: 296, cls: 'card red hidden' }) +
      COLS.map(function (c, k) { return I('eq1-sa-h' + k, CX[k], 64, c, { w: CW, cls: 'eq1-colh hidden' }); }).join('') +
      chainRow(0, 92) +
      I('eq1-sa-alt', 20, 190, 'same event, another story ↓', { w: 760, cls: 'eq1-alt hidden' }) +
      chainRow(1, 216) +
      I('eq1-sa-lesson', 0, 322, '<span class="chip big purple">same event · different story → different feeling</span>', { w: 800, cls: 'eq1-c hidden' }) +
      I('eq1-sa-log', 20, 50, '<div class="hd">Leo’s emotion log · one week</div>' +
        '<div class="eq1-lrow eq1-lhd"><span>day</span><span>when</span><span>what happened</span><span>feeling</span><span>1–10</span></div>' +
        LOG.map(function (r, k) {
          return '<div class="eq1-lrow" id="eq1-sa-g' + k + '"><span>' + r.d + '</span><span>' + r.t + '</span><span>' + r.w + '</span><span><b>' + r.f + '</b></span>' +
            '<span class="eq1-mini"><i style="width:' + r.n * 12 + 'px"></i><em>' + r.n + '</em></span></div>';
        }).join(''), { w: 760, cls: 'card blue hidden' }) +
      I('eq1-sa-pat', 0, 316, '<span class="chip big amber">' + lateN + ' of ' + LOG.length + ' strong feelings came after 16:00 · avg ' + lateAvg + '/10 → tired? hungry?</span>', { w: 800, cls: 'eq1-c hidden' }) +
      I('eq1-sa-tips', 0, 356, '<span class="chip blue">notice the body</span> → <span class="chip amber">name it</span> → <span class="chip red">find the trigger</span> → <span class="chip purple">spot patterns</span>', { w: 800, cls: 'eq1-c eq1-flow hidden' }) +
      moral('eq1-sa-m', 398, 'You can’t manage what you haven’t noticed'),
    steps: [
      { line: saAt('# Self-awareness', 'Notice what you feel'), say: 'Self-awareness means noticing what you feel <b>as it happens</b>, and why. Leo gets an email at 16:45.', run: function (a) {
        a.show('eq1-sa-mail eq1-sa-fig'); a.flash('eq1-sa-mail');
        a.rm(ids('eq1-sa-s', 4), 'eq1-on');
      }, wait: 2800 },
      { line: saAt('# 1. Notice the body', 'Body signals often', 'hot face, tight jaw'), say: 'The <b>body</b> often reacts first: a hot face, a tight jaw, a fast heart, a tense stomach. These are early clues.', run: function (a) {
        a.add('eq1-sa-fig', 'eq1-tense');
        SIG.forEach(function (s, k) {
          a.later(k * 350, function () { a.add('eq1-sa-s' + k, 'eq1-on'); a.show('eq1-sa-l' + k); });
        });
      }, wait: 3400 },
      { line: saAt('# 2. Name it precisely', 'Move from vague', 'bad → upset'), say: '<b>Name it precisely</b>. “Bad” is too vague to act on. Keep asking until the word fits: Leo feels <b>let down</b>.', run: function (a) {
        a.show('eq1-sa-name');
        WORDS.forEach(function (w, k) {
          a.rm('eq1-sa-n' + k, 'eq1-on eq1-past');
          a.later(k * 450, function () {
            if (k > 0) { a.rm('eq1-sa-n' + (k - 1), 'eq1-on'); a.add('eq1-sa-n' + (k - 1), 'eq1-past'); }
            a.add('eq1-sa-n' + k, 'eq1-on');
          });
        });
      }, wait: 3600 },
      { line: saAt('Rate the intensity'), say: 'Then rate how strong it is, from 1 to 10. Leo says <b>' + INT.before + '</b>.', run: function (a) {
        a.show('eq1-sa-int');
        level(a, 'eq1-sa-i', INT.before); a.set('eq1-sa-iv', INT.before + ' / 10');
        a.text('eq1-sa-in', 'let down · rated by Leo');
      }, wait: 2800 },
      { line: saAt('Putting a feeling into words'), say: 'Putting a feeling into words (“affect labelling”) often <b>calms it a little</b>. After naming it, Leo rates it ' + INT.after + '.', run: function (a) {
        a.rm('eq1-sa-fig', 'eq1-tense');
        a.rm(ids('eq1-sa-s', 2), 'eq1-on'); a.hide('eq1-sa-l0 eq1-sa-l1');
        level(a, 'eq1-sa-i', INT.after); a.set('eq1-sa-iv', INT.after + ' / 10');
        a.text('eq1-sa-in', 'after naming: ' + INT.before + ' → ' + INT.after + ' · often eases a little');
      }, wait: 3200 },
      { line: saAt('# 3. Find the trigger', 'Event → story'), say: 'Find the <b>trigger</b>. Between the event and the feeling sits a <b>story</b> we tell ourselves — and the story drives the urge.', run: function (a) {
        a.hide(saPhaseA); a.rm(ids('eq1-sa-s', 4), 'eq1-on');
        a.show(ids('eq1-sa-h', 4));
        range(4).forEach(function (k) { a.later(k * 350, function () { a.show('eq1-sa-c0' + k); if (k) a.draw('eq1-sa-w0' + (k - 1)); }); });
      }, wait: 3600 },
      { line: saAt('Same event, different story'), say: 'Same email, another story: “They need it right for the client.” Now the feeling is mild, and the urge is helpful.', run: function (a) {
        a.show('eq1-sa-alt');
        range(4).forEach(function (k) { a.later(k * 350, function () { a.show('eq1-sa-c1' + k); if (k) a.draw('eq1-sa-w1' + (k - 1)); }); });
        a.later(1500, function () { a.show('eq1-sa-lesson'); });
      }, wait: 3800 },
      { line: saAt('# 4. Spot your patterns', 'Keep a short log', 'Look for repeats'), say: 'A one-week <b>emotion log</b> shows patterns: ' + lateN + ' of Leo’s ' + LOG.length + ' strong feelings came late in the afternoon, when he was tired.', run: function (a) {
        a.hide(ids('eq1-sa-h', 4) + ' ' + saChain(0) + ' ' + saChain(1) + ' eq1-sa-alt eq1-sa-lesson');
        a.rm(saWires(0) + ' ' + saWires(1), 'drawn');
        a.show('eq1-sa-log'); a.rm(ids('eq1-sa-g', 5), 'eq1-hit');
        a.later(700, function () { late.forEach(function (l, k) { if (l) a.add('eq1-sa-g' + k, 'eq1-hit'); }); a.show('eq1-sa-pat'); });
      }, wait: 3800 },
      { line: saAt('# Tips', '- Emotions are signals', '- Ask “What am I', '- Notice without'), say: 'Emotions are <b>signals</b>, not good or bad. Check in a few times a day, and notice without judging yourself.', run: function (a) {
        a.show('eq1-sa-tips');
        a.later(800, function () { a.show('eq1-sa-m'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Self-Regulation ======================= */
  var srCode = [
    '# Self-regulation',
    'Feel the emotion fully; choose the action',
    '',
    '# The gap',
    'Trigger → (pause) → response',
    'Without a pause we react on autopilot',
    '',
    '# 1. Pause',
    'One slow breath out, or count to six',
    'Delay sending: draft now, send later',
    '',
    '# 2. Reappraise',
    'Ask: “What else could this mean?”',
    'Ask: “Will this matter in a week?”',
    'Reappraisal changes the feeling itself',
    'Suppression hides it: the stress stays inside',
    '',
    '# 3. Respond',
    'Pick the response that serves your goal',
    'Name the feeling calmly, then make a request',
    '',
    '# Tips',
    '- Not the same as never feeling angry',
    '- HALT: hungry, angry, lonely, tired? Wait.'
  ];
  var srAt = finder(srCode);
  /* Priya's own rating of how upset she is, after each move */
  var G = [
    { n: 8, why: 'trigger: “AGAIN?!” in the team chat' },
    { n: 6, why: 'after one slow breath out' },
    { n: 4, why: '“Ben is stressed: release is today”' },
    { n: 3, why: '“In a week, only the fix matters”' }
  ];
  G.forEach(function (g, k) { if (k && g.n >= G[k - 1].n) throw new Error('self-regulation: gauge'); });
  var SUPP = G[0].n, REAP = G[G.length - 1].n;
  if (SUPP - REAP !== 5) throw new Error('self-regulation: compare');
  var gauge = function (a, k) {
    var g = G[k];
    level(a, 'eq1-sr-i', g.n); a.set('eq1-sr-gv', g.n + ' / 10'); a.text('eq1-sr-gw', g.why);
    tone(a, 'eq1-sr-g', g.n >= 7 ? 'red' : g.n >= 5 ? 'amber' : 'green');
  };
  var msg = function (id, who, t, extra) {
    return '<div class="eq1-msg ' + t + ' hidden" id="' + id + '"><b>' + who + '</b><span id="' + id + '-t"></span>' + (extra || '') + '</div>';
  };
  var miniFace = function (m) {
    return '<svg class="eq1-svg eq1-sm" viewBox="0 0 64 44" aria-hidden="true"><circle class="eq1-hd" cx="32" cy="22" r="18"/>' +
      '<circle class="eq1-eye" cx="26" cy="20" r="2"/><circle class="eq1-eye" cx="38" cy="20" r="2"/><path class="eq1-mth" d="' + m + '"/></svg>';
  };
  var panel = function (id, x, t, title, n, note) {
    return I(id, x, 312, miniFace('M25 29 L39 29') + '<div><b>' + title + '</b><small>outside: calm</small>' +
      '<span class="eq1-in">inside ' + '<span class="eq1-mini"><i style="width:' + n * 7 + 'px"></i><em>' + n + '</em></span></span><small>' + note + '</small></div>',
      { w: 212, cls: 'eq1-pan ' + t + ' hidden' });
  };
  S.push({
    level: 'core', id: 'self-regulation', title: 'Self-Regulation', pillar: 'Self', file: 'self-regulation.md',
    tag: 'Feel it fully, then choose: <b>pause</b>, <b>reappraise</b>, and <b>respond</b> in the way that serves your goal.',
    code: srCode.join('\n'),
    html:
      I('eq1-sr-chat', 20, 40, '<div class="hd"># team-chat</div>' +
        msg('eq1-sr-m0', 'Ben', 'amber') + msg('eq1-sr-m1', 'Priya', 'red') + msg('eq1-sr-m2', 'Ben', 'amber') + msg('eq1-sr-m3', 'Priya · later, 1:1', 'purple'),
        { w: 440, h: 256, cls: 'card gray hidden' }) +
      I('eq1-sr-g', 486, 50, '<div class="hd">how upset Priya feels</div><div class="eq1-irow">' + cells('eq1-sr-i') +
        '<b id="eq1-sr-gv">–</b></div><small id="eq1-sr-gw" class="eq1-note"></small>', { w: 296, cls: 'card red hidden' }) +
      I('eq1-sr-ring', 494, 168, '<i></i><small>breathe out…</small>', { w: 100, cls: 'eq1-ring blue hidden' }) +
      fig('eq1-sr-pri', 640, 168, 'Priya', 'purple') +
      bub('eq1-sr-th', 486, 296, 296, 'tu', 190) +
      I('eq1-sr-tl0', 20, 306, 'trigger', { w: 110, cls: 'eq1-tl red hidden' }) +
      I('eq1-sr-tl1', 140, 306, '<span>pause</span>', { w: 20, cls: 'eq1-tl eq1-gap amber hidden' }) +
      I('eq1-sr-tl2', 344, 306, 'response', { w: 116, cls: 'eq1-tl green hidden' }) +
      panel('eq1-sr-p0', 20, 'red', 'suppress', SUPP, 'the stress stays') +
      panel('eq1-sr-p1', 248, 'green', 'reappraise', REAP, 'the feeling changes') +
      I('eq1-sr-halt', 486, 296, '<div class="hd">HALT — wait if you are…</div><div class="eq1-halt">' +
        ['hungry', 'angry', 'lonely', 'tired'].map(function (w) { return '<span><b>' + w.charAt(0).toUpperCase() + '</b>' + w + '</span>'; }).join('') + '</div>', { w: 296, cls: 'card amber hidden' }) +
      moral('eq1-sr-m', 398, 'Feel it fully — then choose what you do'),
    steps: [
      { line: srAt('# Self-regulation', 'Feel the emotion fully'), say: 'Self-regulation is not hiding feelings. You <b>feel</b> them fully, then <b>choose</b> the action. The trigger: Ben’s message.', run: function (a) {
        a.show('eq1-sr-chat eq1-sr-m0 eq1-sr-g eq1-sr-pri');
        a.text('eq1-sr-m0-t', '“Who broke the build AGAIN?!”'); a.flash('eq1-sr-m0');
        gauge(a, 0); mood(a, 'eq1-sr-pri', 'ang');
      }, wait: 3200 },
      { line: srAt('Without a pause'), say: 'On <b>autopilot</b>, the reply writes itself — and starts an argument. Priya drafts it… but does not send it yet.', run: function (a) {
        a.show('eq1-sr-m1'); tone(a, 'eq1-sr-m1', 'red'); a.rm('eq1-sr-m1', 'eq1-cut');
        a.text('eq1-sr-m1-t', '<i>draft:</i> “Not me. Check your own code.”<small>autopilot → argument, team tension</small>');
        a.flash('eq1-sr-m1');
      }, wait: 3200 },
      { line: srAt('# The gap', 'Trigger → (pause)'), say: 'Between trigger and response there is a <b>gap</b>. The skill is to make that gap a little wider.', run: function (a) {
        a.show('eq1-sr-tl0 eq1-sr-tl1 eq1-sr-tl2');
        a.css('eq1-sr-tl1', 'width', '20px');
        a.later(500, function () { a.css('eq1-sr-tl1', 'width', '192px'); a.flash('eq1-sr-tl1'); });
      }, wait: 3000 },
      { line: srAt('# 1. Pause', 'One slow breath', 'Delay sending'), say: '<b>Pause</b>: one slow breath out, or count to six. The draft waits. Priya’s rating drops from ' + G[0].n + ' to ' + G[1].n + '.', run: function (a) {
        a.show('eq1-sr-ring'); a.add('eq1-sr-ring', 'eq1-go');
        a.add('eq1-sr-m1', 'eq1-cut');
        a.text('eq1-sr-m1-t', '<i>draft:</i> “Not me. Check your own code.”<small>saved · not sent</small>');
        gauge(a, 1); mood(a, 'eq1-sr-pri', '');
      }, wait: 3600 },
      { line: srAt('# 2. Reappraise', 'Ask: “What else'), say: '<b>Reappraise</b>: “What else could this mean?” Ben is stressed: the release is today. The feeling itself softens.', run: function (a) {
        a.rm('eq1-sr-ring', 'eq1-go'); a.hide('eq1-sr-ring');
        think(a, 'eq1-sr-th', '<i>What else could this mean?</i><br>→ Ben is stressed: release is today.', 'purple');
        gauge(a, 2);
      }, wait: 3400 },
      { line: srAt('Ask: “Will this matter'), say: '“Will this matter in a week?” No — only the fix will. Priya is now at <b>' + G[3].n + '</b>.', run: function (a) {
        think(a, 'eq1-sr-th', '<i>Will this matter in a week?</i><br>→ No. Only the fix will.', 'purple');
        gauge(a, 3);
      }, wait: 3200 },
      { line: srAt('Reappraisal changes', 'Suppression hides'), say: 'Compare: <b>suppressing</b> looks calm outside but stays at ' + SUPP + ' inside. <b>Reappraising</b> changes the feeling itself, down to ' + REAP + '.', run: function (a) {
        a.hide('eq1-sr-tl0 eq1-sr-tl1 eq1-sr-tl2');
        a.show('eq1-sr-p0'); a.later(500, function () { a.show('eq1-sr-p1'); });
      }, wait: 3800 },
      { line: srAt('# 3. Respond', 'Pick the response'), say: '<b>Respond</b> with your goal in mind: a working build. The calm reply gets the build fixed in 20 minutes.', run: function (a) {
        a.hide('eq1-sr-th');
        tone(a, 'eq1-sr-m1', 'green'); a.rm('eq1-sr-m1', 'eq1-cut');
        a.text('eq1-sr-m1-t', '“I pushed last — checking now. Can you send the error?”');
        a.flash('eq1-sr-m1'); mood(a, 'eq1-sr-pri', 'hap');
        a.later(700, function () { a.show('eq1-sr-m2'); a.text('eq1-sr-m2-t', '“Thanks! Log attached. Fixed in 20 min 🎉”'); });
      }, wait: 3400 },
      { line: srAt('Name the feeling calmly', '- Not the same as never'), say: 'Later, she <b>names the feeling</b> calmly and makes a request. Self-regulation is not pretending you were never annoyed.', run: function (a) {
        a.show('eq1-sr-m3');
        a.text('eq1-sr-m3-t', '“When I read ‘again’, I felt blamed. Could you ask in the thread first?”');
        a.flash('eq1-sr-m3');
      }, wait: 3600 },
      { line: srAt('- HALT'), say: '<b>HALT</b>: if you are hungry, angry, lonely or tired, wait before big replies and decisions.', run: function (a) {
        a.hide('eq1-sr-p0 eq1-sr-p1');
        a.show('eq1-sr-halt');
        a.later(800, function () { a.show('eq1-sr-m'); });
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'what-is-eq': {
      facts: [
        ['Origins', 'Psychologists Peter Salovey and John Mayer described “emotional intelligence” in 1990; Daniel Goleman’s 1995 book made it widely known'],
        ['Ability vs mixed models', 'Mayer & Salovey see EQ as abilities (perceive, use, understand, manage emotions); Goleman’s model also includes traits such as motivation'],
        ['Five parts', 'Self-awareness, self-regulation, motivation, empathy and social skills; later versions group them into four domains'],
        ['Evidence', 'Research links EQ to teamwork and leadership, but effect sizes vary; it adds to, not replaces, skill and knowledge']
      ],
      pitfalls: [
        'Treating EQ as a fixed score you either have or don’t: the parts are skills that grow with practice and feedback.',
        'Thinking EQ means hiding emotions or always being pleasant: it means using emotions well, including honest disagreement.',
        'Using emotional skills to manipulate people: empathy without integrity breaks trust fast.'
      ],
      uses: [
        'Meetings and reviews: staying calm under criticism and turning it into a joint fix.',
        'Customer and client work: reading what someone needs behind what they say.',
        'Leading teams: noticing stress early and responding before it becomes conflict.'
      ],
      interview: [
        { q: 'Name Goleman’s five parts of emotional intelligence.', a: 'Self-awareness, self-regulation, motivation, empathy and social skills. The first three face inward, the last two outward.' },
        { q: 'Is a high-EQ person someone who never gets angry?', a: 'No. They feel anger like anyone, but they notice it, understand it and choose a useful way to act on it.' }
      ]
    },
    'self-awareness': {
      facts: [
        ['Emotional granularity', 'Researchers such as Lisa Feldman Barrett call precise emotion words “granularity”; people with more precise words often cope better with stress'],
        ['Affect labelling', 'Brain-imaging studies (e.g. Lieberman and colleagues, 2007) found that naming a feeling can reduce the alarm response a little'],
        ['Interoception', 'Sensing your body’s inner signals (heart, breath, muscles) is a building block of noticing emotions'],
        ['Inside and outside', 'Self-awareness has two sides: knowing yourself, and knowing how others see you; feedback helps with the second']
      ],
      pitfalls: [
        'Stopping at “I feel bad” or “stressed”: vague words give you no clue what to do next.',
        'Judging the feeling (“I shouldn’t feel this”): it adds a second layer of upset on top of the first.',
        'Endless rumination: self-awareness is a quick check-in, not hours of going round in circles.'
      ],
      uses: [
        'Before a hard conversation: check your own state first, so you don’t walk in already at 8/10.',
        'In the moment: spot the body signal early and give yourself time before you reply.',
        'Weekly review: look at your log to see which times, people or tasks set you off.'
      ],
      interview: [
        { q: 'Why does naming an emotion help?', a: 'A precise name tells you what you need (for example, “let down” points to a missed expectation), and putting it into words often calms the feeling a little.' },
        { q: 'What is a trigger chain?', a: 'Event → the story you tell about it → feeling → urge. Changing the story is often the easiest way to change the feeling and the action.' }
      ]
    },
    'self-regulation': {
      facts: [
        ['Process model', 'James Gross’s model shows you can regulate at several points: choose the situation, shift attention, reappraise, or change the response'],
        ['Reappraisal vs suppression', 'Studies often find reappraisal lowers the felt emotion, while suppression hides the expression but keeps body stress high'],
        ['The pause', 'Even a few seconds and one slow breath out can stop the automatic reply; delaying “send” gives you more time'],
        ['HALT', 'A memory aid from recovery programmes: hungry, angry, lonely, tired — states that make reactions sharper']
      ],
      pitfalls: [
        'Bottling it up forever: suppressed feelings tend to leak out later as sarcasm or burnout.',
        'Venting to “get it out”: shouting or ranting often keeps anger going instead of releasing it.',
        'Replying to an angry email at once: draft it if you like, but send it later.'
      ],
      uses: [
        'Chat and email: draft now, re-read after a break, then send the calm version.',
        'Meetings: breathe out, ask a question, and buy time before reacting to criticism.',
        'Follow-up: name the feeling and make a clear request in a calm 1:1.'
      ],
      interview: [
        { q: 'What is the difference between reappraisal and suppression?', a: 'Reappraisal changes how you interpret the event, so the feeling itself changes. Suppression only hides the outward sign; the stress stays inside.' },
        { q: 'Give an example of a calm response that names a feeling.', a: '“When I read ‘again’, I felt blamed. Could you ask me in the thread first next time?” It names the feeling, the trigger and a clear request.' }
      ]
    }
  });
})();
