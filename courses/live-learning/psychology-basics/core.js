/* Psychology Basics track: Foundations (level 'core'): perception, memory, attention.
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it shows, looked up by their full text with a finder (it throws if a line is missing).
 * Steps build on each other; a jump replays every earlier step at once, so a deep link lands on the
 * same picture as playback. Every number on stage comes from the fixed data at the top of each lesson,
 * with a check that throws if it drifts. Every class and id starts with psy1- (CSS: core.css).
 * People, companies and figures are fictional examples. General education, not medical advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* fm('text {0} and {1}', x, y): one translatable string with numbers filled in */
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

  var S = [];

  /* ======================= 1. Seeing Is Interpreting ======================= */
  var pcCode = [
    '# Seeing Is Interpreting',
    'Perception = sensing + making sense',
    'The brain builds a best guess',
    '',
    '# Bottom-up',
    '- Raw signals: light, edges, sound',
    '',
    '# Top-down',
    '- Expectations and context shape what you see',
    '',
    '# Context effect',
    '- The same shape reads as B among letters',
    '- …and as 13 among numbers',
    '',
    '# Gestalt grouping',
    '- Proximity: close things form a group',
    '- Similarity: alike things form a group',
    '',
    '# Why it matters',
    '- Two people can see the same thing differently',
    '- Check your guess before you act'
  ];
  var pcAt = finder(pcCode, 'perception');
  /* 12 dots: 3 rows x 4 columns; proximity pulls the columns into 2 pairs */
  var ROWS = 3, COLS = 4, GX = [470, 540, 610, 680], PX = [470, 506, 644, 680], GY = [104, 160, 216];
  var NDOT = ROWS * COLS, PAIRS = COLS / 2;
  if (NDOT !== 12 || PAIRS !== 2 || GX.length !== COLS || PX.length !== COLS) throw new Error('perception: data');
  var dot = function (k) { return I('psy1-pc-d' + k, GX[k % COLS], GY[Math.floor(k / COLS)], '', { cls: 'psy1-dot gray hidden' }); };
  var GLYPH = '<svg viewBox="0 0 48 64" class="psy1-glyph" aria-hidden="true"><path d="M8 6 L8 58"/>' +
    '<path d="M17 6 Q42 6 42 18 Q42 30 22 31 Q44 32 44 45 Q44 58 17 58"/></svg>';
  S.push({
    level: 'core', id: 'perception', title: 'Seeing Is Interpreting', pillar: 'Perception', file: 'perception.md',
    tag: 'Your brain does not record the world; it makes a <b>best guess</b> from signals plus expectations.',
    code: pcCode.join('\n'),
    html:
      svg(wire('psy1-pc-w1', 'M 184 70 L 226 70') + wire('psy1-pc-w2', 'M 226 104 L 184 104')) +
      I('psy1-pc-eye', 30, 40, '<div class="hd">Senses</div><div class="psy1-sm">Light, edges, sound</div>', { w: 150, cls: 'card blue hidden' }) +
      I('psy1-pc-brain', 230, 40, '<div class="hd">Brain</div><div class="psy1-sm">Builds a best guess</div>', { w: 150, cls: 'card purple hidden' }) +
      I('psy1-pc-bu', 30, 140, 'Bottom-up: data in', { cls: 'chip blue hidden' }) +
      I('psy1-pc-td', 226, 140, 'Top-down: expectations', { cls: 'chip purple hidden' }) +
      I('psy1-pc-box', 30, 186, '', { w: 350, h: 196, cls: 'card gray hidden' }) +
      I('psy1-pc-q', 46, 198, 'What is this?', { cls: 'chip gray hidden' }) +
      I('psy1-pc-a', 128, 260, 'A', { cls: 'psy1-ch hidden' }) +
      I('psy1-pc-c', 262, 260, 'C', { cls: 'psy1-ch hidden' }) +
      I('psy1-pc-n12', 186, 196, '12', { cls: 'psy1-ch hidden' }) +
      I('psy1-pc-n14', 186, 324, '14', { cls: 'psy1-ch hidden' }) +
      I('psy1-pc-g', 188, 258, GLYPH, { w: 48, cls: 'hidden' }) +
      I('psy1-pc-read', 46, 336, '', { cls: 'chip gray hidden' }) +
      I('psy1-pc-gc', 420, 40, '<div class="hd">Gestalt grouping</div>', { w: 360, h: 250, cls: 'card gray hidden' }) +
      range(NDOT).map(dot).join('') +
      I('psy1-pc-gcap', 440, 250, '', { w: 320, cls: 'psy1-cap hidden' }) +
      I('psy1-pc-p1', 420, 306, 'Aya, reading words: “B”', { cls: 'chip blue hidden' }) +
      I('psy1-pc-p2', 420, 346, 'Ken, reading prices: “13”', { cls: 'chip amber hidden' }) +
      moral('psy1-pc-moral', 'You see your best guess: check it before you act'),
    steps: [
      { line: pcAt('# Seeing Is Interpreting', 'Perception = sensing + making sense', 'The brain builds a best guess'), say: '<b>Perception</b> has two parts: the senses pick up signals, and the brain turns them into a <b>best guess</b>.', run: function (a) {
        a.show('psy1-pc-eye psy1-pc-brain');
      }, wait: 3400 },
      { line: pcAt('# Bottom-up', '- Raw signals: light, edges, sound'), say: '<b>Bottom-up</b>: raw signals such as light and edges travel from the senses to the brain.', run: function (a) {
        a.draw('psy1-pc-w1'); a.show('psy1-pc-bu'); a.send('psy1-pc-eye', 'psy1-pc-brain', 'edges');
      }, wait: 3200 },
      { line: pcAt('# Top-down', '- Expectations and context shape what you see'), say: '<b>Top-down</b>: what you expect and the context flow back and shape what you see.', run: function (a) {
        a.draw('psy1-pc-w2'); a.show('psy1-pc-td'); a.send('psy1-pc-brain', 'psy1-pc-eye', 'expect', 'ok');
      }, wait: 3200 },
      { line: pcAt('# Context effect'), say: 'Look at this shape on its own. Is it a letter or a number? The signal alone does not say.', run: function (a) {
        a.show('psy1-pc-box psy1-pc-q psy1-pc-g');
      }, wait: 3200 },
      { line: pcAt('- The same shape reads as B among letters'), say: 'Put <b>A</b> and <b>C</b> beside it, and almost everyone reads it as <b>B</b>.', run: function (a) {
        a.hide('psy1-pc-q'); a.show('psy1-pc-a psy1-pc-c psy1-pc-read');
        a.text('psy1-pc-read', 'Read as: B'); tone(a, 'psy1-pc-read', 'blue'); a.flash('psy1-pc-read');
      }, wait: 3400 },
      { line: pcAt('- …and as 13 among numbers'), say: 'Now put <b>12</b> above and <b>14</b> below. The same pixels now read as <b>13</b>. Context did that.', run: function (a) {
        a.add('psy1-pc-a psy1-pc-c', 'dim'); a.show('psy1-pc-n12 psy1-pc-n14');
        a.text('psy1-pc-read', 'Read as: 13'); tone(a, 'psy1-pc-read', 'amber'); a.flash('psy1-pc-read psy1-pc-g');
      }, wait: 3600 },
      { line: pcAt('# Gestalt grouping', '- Proximity: close things form a group'), say: fm('The brain also groups. Move {0} dots so the columns sit in pairs, and you see <b>{1} groups</b>: proximity.', NDOT, PAIRS), run: function (a) {
        a.show('psy1-pc-gc psy1-pc-gcap ' + ids('psy1-pc-d', NDOT));
        range(NDOT).forEach(function (k) { a.move('psy1-pc-d' + k, PX[k % COLS], GY[Math.floor(k / COLS)]); });
        a.text('psy1-pc-gcap', fm('Proximity: {0} column pairs', PAIRS));
      }, wait: 3600 },
      { line: pcAt('- Similarity: alike things form a group'), say: fm('Space them evenly again but colour the rows, and you see <b>{0} rows</b>: similarity wins.', ROWS), run: function (a) {
        range(NDOT).forEach(function (k) {
          var r = Math.floor(k / COLS);
          a.move('psy1-pc-d' + k, GX[k % COLS], GY[r]); tone(a, 'psy1-pc-d' + k, ['blue', 'amber', 'purple'][r]);
        });
        a.text('psy1-pc-gcap', fm('Similarity: {0} coloured rows', ROWS));
      }, wait: 3600 },
      { line: pcAt('# Why it matters', '- Two people can see the same thing differently', '- Check your guess before you act'), say: 'At work, Aya and Ken read the same chart and see different things. <b>Check your guess</b> before you act on it.', run: function (a) {
        a.show('psy1-pc-p1 psy1-pc-p2'); a.flash('psy1-pc-p1 psy1-pc-p2');
      }, wait: 3600 },
      { say: 'You see your <b>best guess</b>: check it before you act.', run: function (a) {
        a.show('psy1-pc-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 2. How Memory Works ======================= */
  var mmCode = [
    '# How Memory Works',
    'Three stores, three processes',
    '',
    '# Three stores',
    '- Sensory memory: about a second or less',
    '- Working memory: a few items, for seconds',
    '- Long-term memory: large and lasting',
    '',
    '# Working memory is small',
    '- About 4 chunks at once (modern estimate)',
    '- Chunking: group items into meaningful units',
    '',
    '# Encode and retrieve',
    '- Encoding: attention plus meaning',
    '- Retrieval: getting it back out',
    '',
    '# Forgetting curve',
    '- Without review, recall drops fast at first',
    '- Spaced retrieval: each review slows the drop'
  ];
  var mmAt = finder(mmCode, 'memory-model');
  var SENSE = ['K', '7', 'R', 'M', '2', 'T'], KEEP = [1, 4];
  var DIGITS = '08044172390', CHUNKS = ['080', '4417', '2390'], SLOTS = 4;
  if (DIGITS.length !== 11 || CHUNKS.join('') !== DIGITS || CHUNKS.length > SLOTS || DIGITS.length <= SLOTS) throw new Error('memory-model: data');
  /* illustrative forgetting model: recall = e^(-t/S); each review resets recall and multiplies S */
  var S0 = 3, MULT = 2.5, REVIEWS = [1, 3, 7, 14], DAYS = 30;
  var rNone = function (t) { return Math.exp(-t / S0); };
  var rSpaced = function (t) { var last = 0, s = S0; REVIEWS.forEach(function (r) { if (t >= r) { last = r; s *= MULT; } }); return Math.exp(-(t - last) / s); };
  var pctR = function (v) { return Math.round(v * 100); };
  var END_NONE = pctR(rNone(DAYS)), END_SP = pctR(rSpaced(DAYS)), D7 = pctR(rNone(7));
  if (END_NONE !== 0 || END_SP !== 87 || D7 !== 10) throw new Error('memory-model: curve drifted');
  var CX0 = 50, CW = 640, CY0 = 22, CH = 112;
  var cx = function (t) { return (CX0 + t / DAYS * CW).toFixed(1); };
  var cy = function (r) { return (CY0 + (1 - r) * CH).toFixed(1); };
  var curve = function (f, spaced) {
    var d = 'M ' + cx(0) + ' ' + cy(1);
    for (var t = 0.25; t <= DAYS + 0.001; t += 0.25) {
      if (spaced && REVIEWS.indexOf(t) >= 0) d += ' L ' + cx(t) + ' ' + cy(f(t - 0.001));
      d += ' L ' + cx(t) + ' ' + cy(f(t));
    }
    return d;
  };
  var CHART = '<svg class="psy1-chart" viewBox="0 0 760 150" aria-hidden="true">' +
    '<path class="psy1-axis" d="M ' + CX0 + ' ' + CY0 + ' L ' + CX0 + ' ' + (CY0 + CH) + ' L ' + (CX0 + CW) + ' ' + (CY0 + CH) + '"/>' +
    '<text x="' + (CX0 - 8) + '" y="' + (CY0 + 4) + '" text-anchor="end">100%</text><text x="' + (CX0 - 8) + '" y="' + (CY0 + CH) + '" text-anchor="end">0</text>' +
    [0, 7, 14, 30].map(function (t) { return '<text x="' + cx(t) + '" y="' + (CY0 + CH + 15) + '" text-anchor="middle">' + fm('Day {0}', t) + '</text>'; }).join('') +
    '<path id="psy1-mm-l0" class="wire psy1-l-red" pathLength="1" d="' + curve(rNone, false) + '"/>' +
    '<path id="psy1-mm-l1" class="wire psy1-l-green" pathLength="1" d="' + curve(rSpaced, true) + '"/>' +
    REVIEWS.map(function (r, k) { return '<circle id="psy1-mm-r' + k + '" class="psy1-rev hidden" cx="' + cx(r) + '" cy="' + cy(1) + '" r="4.5"/>'; }).join('') +
    '</svg>';
  S.push({
    level: 'core', id: 'memory-model', title: 'How Memory Works', pillar: 'Memory', file: 'memory.md',
    tag: 'Memory is three stores and three steps; <b>chunking</b> and <b>spaced review</b> work with its limits.',
    code: mmCode.join('\n'),
    html:
      svg(wire('psy1-mm-w1', 'M 222 98 L 286 98') + wire('psy1-mm-w2', 'M 512 98 L 576 98') + wire('psy1-mm-w3', 'M 640 168 Q 545 196 450 168')) +
      I('psy1-mm-sen', 20, 40, '<div class="hd">Sensory</div><div class="psy1-sm">About a second</div><div class="psy1-row">' +
        SENSE.map(function (c, k) { return '<span class="psy1-tok hidden" id="psy1-mm-t' + k + '">' + c + '</span>'; }).join('') + '</div>', { w: 200, h: 126, cls: 'card gray hidden' }) +
      I('psy1-mm-wm', 290, 40, '<div class="hd">Working memory</div><div class="psy1-sm">A few items, seconds</div><div class="psy1-row">' +
        range(SLOTS).map(function (k) { return '<span class="psy1-slot" id="psy1-mm-s' + k + '"></span>'; }).join('') + '</div>', { w: 220, h: 126, cls: 'card blue hidden' }) +
      I('psy1-mm-ltm', 580, 40, '<div class="hd">Long-term</div><div class="psy1-sm">Facts, skills, events</div><div class="psy1-sm" id="psy1-mm-lt">Large and lasting</div>', { w: 200, h: 126, cls: 'card purple hidden' }) +
      I('psy1-mm-num', 290, 178, '', { cls: 'chip red hidden' }) +
      I('psy1-mm-enc', 596, 178, 'Encoding: meaning', { cls: 'chip purple hidden' }) +
      I('psy1-mm-ret', 388, 206, 'Retrieval', { cls: 'chip green hidden' }) +
      I('psy1-mm-cc', 20, 234, '<div class="hd">Recall of one fact (illustrative model)</div>' + CHART, { w: 760, h: 160, cls: 'card gray hidden' }) +
      I('psy1-mm-e0', 548, 310, fm('No review: {0}% on day {1}', END_NONE, DAYS), { cls: 'chip red hidden' }) +
      I('psy1-mm-e1', 548, 342, fm('4 reviews: {0}% on day {1}', END_SP, DAYS), { cls: 'chip green hidden' }) +
      moral('psy1-mm-moral', 'Chunk it to hold it; retrieve it again to keep it'),
    steps: [
      { line: mmAt('# How Memory Works', 'Three stores, three processes', '# Three stores'), say: 'A simple model of memory has <b>three stores</b>, each with a different size and time span.', run: function (a) {
        a.show('psy1-mm-sen psy1-mm-wm psy1-mm-ltm');
      }, wait: 3200 },
      { line: mmAt('- Sensory memory: about a second or less'), say: '<b>Sensory memory</b> holds almost everything you see and hear, but only for about a second.', run: function (a) {
        a.show(ids('psy1-mm-t', SENSE.length)); a.flash('psy1-mm-sen');
      }, wait: 3200 },
      { line: mmAt('- Working memory: a few items, for seconds'), say: fm('Only what you <b>pay attention</b> to moves on. Here {0} of {1} signals reach working memory; the rest fade.', KEEP.length, SENSE.length), run: function (a) {
        a.draw('psy1-mm-w1');
        range(SENSE.length).forEach(function (k) { if (KEEP.indexOf(k) < 0) a.add('psy1-mm-t' + k, 'dim'); });
        KEEP.forEach(function (k, j) { a.text('psy1-mm-s' + j, SENSE[k]); a.add('psy1-mm-s' + j, 'psy1-full'); });
        a.send('psy1-mm-sen', 'psy1-mm-wm', SENSE[KEEP[0]]);
      }, wait: 3600 },
      { line: mmAt('# Working memory is small', '- About 4 chunks at once (modern estimate)'), say: fm('Working memory holds about <b>{0} chunks</b>. A phone number of {1} single digits does not fit.', SLOTS, DIGITS.length), run: function (a) {
        a.text('psy1-mm-num', fm('{0}: {1} items &gt; {2} slots', DIGITS, DIGITS.length, SLOTS)); a.show('psy1-mm-num'); a.flash('psy1-mm-num', 'shake');
        range(SLOTS).forEach(function (k) { a.text('psy1-mm-s' + k, DIGITS[k]); a.add('psy1-mm-s' + k, 'psy1-full'); });
        tone(a, 'psy1-mm-wm', 'red');
      }, wait: 3600 },
      { line: mmAt('- Chunking: group items into meaningful units'), say: fm('<b>Chunking</b> groups the digits into {0} meaningful parts. Now it fits, with a slot to spare.', CHUNKS.length), run: function (a) {
        range(SLOTS).forEach(function (k) { a.text('psy1-mm-s' + k, CHUNKS[k] || ''); if (!CHUNKS[k]) a.rm('psy1-mm-s' + k, 'psy1-full'); });
        a.text('psy1-mm-num', fm('{0}: {1} chunks', CHUNKS.join('-'), CHUNKS.length)); tone(a, 'psy1-mm-num', 'green'); tone(a, 'psy1-mm-wm', 'blue');
      }, wait: 3600 },
      { line: mmAt('# Encode and retrieve', '- Encoding: attention plus meaning'), say: '<b>Encoding</b> moves it into long-term memory. Linking it to meaning, like “my dentist”, makes it stick.', run: function (a) {
        a.draw('psy1-mm-w2'); a.show('psy1-mm-enc'); a.send('psy1-mm-wm', 'psy1-mm-ltm', 'meaning');
        a.text('psy1-mm-lt', 'Stored: dentist’s number');
      }, wait: 3600 },
      { line: mmAt('- Retrieval: getting it back out'), say: '<b>Retrieval</b> brings it back into working memory when you need it. Each successful recall strengthens it.', run: function (a) {
        a.draw('psy1-mm-w3'); a.show('psy1-mm-ret'); a.send('psy1-mm-ltm', 'psy1-mm-wm', 'recall', 'ok');
      }, wait: 3400 },
      { line: mmAt('# Forgetting curve', '- Without review, recall drops fast at first'), say: fm('Without review, recall falls <b>fast at first</b>: in this model it is {0}% by day 7 and {1}% by day {2}.', D7, END_NONE, DAYS), run: function (a) {
        a.show('psy1-mm-cc psy1-mm-e0'); a.draw('psy1-mm-l0');
      }, wait: 3800 },
      { line: mmAt('- Spaced retrieval: each review slows the drop'), say: fm('Review on days {0}, {1}, {2} and {3}. Each recall slows the drop, so day {4} ends at <b>{5}%</b>.', REVIEWS[0], REVIEWS[1], REVIEWS[2], REVIEWS[3], DAYS, END_SP), run: function (a) {
        a.draw('psy1-mm-l1'); a.show(ids('psy1-mm-r', REVIEWS.length) + ' psy1-mm-e1');
      }, wait: 4000 },
      { say: '<b>Chunk</b> it to hold it; <b>retrieve</b> it again to keep it.', run: function (a) {
        a.show('psy1-mm-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. Attention Is a Spotlight ======================= */
  var atCode = [
    '# Attention Is a Spotlight',
    'You process only a small part of what reaches you',
    '',
    '# Selective attention',
    '- Focus on one stream, filter the rest',
    '- Your own name can still break through',
    '',
    '# Inattentional blindness',
    '- Busy with a task, people miss the unexpected',
    '- Classic study: counting passes, missing a gorilla suit',
    '',
    '# Multitasking is switching',
    '- The mind swaps tasks; it does not run two at once',
    '- Each switch costs time and adds errors',
    '',
    '# Protect your focus',
    '- Batch messages; single-task the hard work'
  ];
  var atAt = finder(atCode, 'attention');
  var FIELD = ['Email ping', 'Traffic', 'Report', 'Chat', 'Coffee', 'Phone', 'Radio', 'Printer', 'Rain'];
  var FOCUS = 2;
  var FXY = function (k) { return [36 + (k % 3) * 120, 76 + Math.floor(k / 3) * 54]; };
  /* example switching cost: two 30-minute tasks, swapped every 5 minutes, 1 minute lost per switch */
  var TASK = 30, SLICE = 5, COST = 1, PXM = 4.4;
  var blocks = 2 * TASK / SLICE, switches = blocks - 1, total = 2 * TASK + switches * COST, extra = total - 2 * TASK;
  var PASSES = 15;
  if (blocks !== 12 || switches !== 11 || total !== 71 || FIELD.length !== 9) throw new Error('attention: data');
  var seg = function (cls, min) { return '<i class="' + cls + '" style="width:' + (min * PXM).toFixed(1) + 'px"></i>'; };
  var mixBar = range(blocks).map(function (k) { return seg(k % 2 ? 'psy1-tb' : 'psy1-ta', SLICE) + (k < blocks - 1 ? seg('psy1-tx', COST) : ''); }).join('');
  S.push({
    level: 'core', id: 'attention', title: 'Attention Is a Spotlight', pillar: 'Attention', file: 'attention.md',
    tag: 'Attention is a narrow <b>spotlight</b>: what sits outside it is often missed, and switching it has a cost.',
    code: atCode.join('\n'),
    html:
      I('psy1-at-fc', 20, 40, '<div class="hd" id="psy1-at-fh">Everything around you</div>', { w: 380, h: 220, cls: 'card gray hidden' }) +
      I('psy1-at-spot', FXY(FOCUS)[0] - 24, FXY(FOCUS)[1] - 24, '', { w: 132, h: 76, cls: 'psy1-spot hidden' }) +
      FIELD.map(function (t, k) { return I('psy1-at-f' + k, FXY(k)[0], FXY(k)[1], t, { cls: 'chip gray hidden' }); }).join('') +
      I('psy1-at-name', 244, 222, '“…Yui, are you free?”', { cls: 'chip amber hidden' }) +
      I('psy1-at-cnt', 60, 120, fm('Passes counted: {0}', PASSES), { cls: 'psy1-big hidden' }) +
      I('psy1-at-gor', 30, 186, '🦍', { cls: 'psy1-gor slow hidden' }) +
      I('psy1-at-stat', 40, 270, 'Classic study: about half of viewers missed it', { cls: 'chip red hidden' }) +
      I('psy1-at-tc', 420, 40, '<div class="hd">Two 30-minute tasks</div>' +
        '<div class="psy1-tl hidden" id="psy1-at-b0"><span>One at a time</span><div class="psy1-bar">' + seg('psy1-ta', TASK) + seg('psy1-tb', TASK) + '</div><b>' + fm('{0} min', 2 * TASK) + '</b></div>' +
        '<div class="psy1-tl hidden" id="psy1-at-b1"><span>Switch every 5 min</span><div class="psy1-bar">' + mixBar + '</div><b>' + fm('{0} min', total) + '</b></div>' +
        '<div class="psy1-key"><i class="psy1-ta"></i>Task A <i class="psy1-tb"></i>Task B <i class="psy1-tx"></i>Switch cost</div>',
        { w: 360, h: 200, cls: 'card gray hidden' }) +
      I('psy1-at-ex', 420, 260, fm('{0} switches: +{1} min, and more errors', switches, extra), { cls: 'chip red hidden' }) +
      I('psy1-at-tip', 20, 330, '<span class="chip green">Batch messages</span> <span class="chip green">Notifications off</span> <span class="chip green">One hard task</span>', { w: 560, cls: 'hidden' }) +
      moral('psy1-at-moral', 'Point your spotlight on purpose, and keep it there'),
    steps: [
      { line: atAt('# Attention Is a Spotlight', 'You process only a small part of what reaches you'), say: 'Sounds, screens and people all reach you at once. You can only <b>process a small part</b> of it.', run: function (a) {
        a.show('psy1-at-fc ' + ids('psy1-at-f', FIELD.length));
      }, wait: 3200 },
      { line: atAt('# Selective attention', '- Focus on one stream, filter the rest'), say: '<b>Selective attention</b> works like a spotlight: Yui focuses on the report and the rest fades out.', run: function (a) {
        a.show('psy1-at-spot');
        range(FIELD.length).forEach(function (k) { if (k !== FOCUS) a.add('psy1-at-f' + k, 'dim'); });
        tone(a, 'psy1-at-f' + FOCUS, 'blue');
      }, wait: 3400 },
      { line: atAt('- Your own name can still break through'), say: 'Some things still break through, like your <b>own name</b> in a nearby talk: the “cocktail party” effect.', run: function (a) {
        a.show('psy1-at-name'); a.flash('psy1-at-name', 'shake');
      }, wait: 3400 },
      { line: atAt('# Inattentional blindness', '- Busy with a task, people miss the unexpected'), say: 'New task: count the passes in a ball game. The count goes up… while something odd walks past.', run: function (a) {
        a.hide('psy1-at-spot psy1-at-name ' + ids('psy1-at-f', FIELD.length));
        a.text('psy1-at-fh', 'Task: count the passes'); a.show('psy1-at-cnt psy1-at-gor');
        a.move('psy1-at-gor', 330, 186);
      }, wait: 3600 },
      { line: atAt('- Classic study: counting passes, missing a gorilla suit'), say: 'In a classic 1999 study, about <b>half</b> of the viewers who counted passes never saw a person in a gorilla suit.', run: function (a) {
        a.add('psy1-at-gor', 'dim'); a.show('psy1-at-stat');
      }, wait: 3800 },
      { line: atAt('# Multitasking is switching'), say: fm('Now two tasks of {0} minutes each. Done one after the other, they take <b>{1} minutes</b>.', TASK, 2 * TASK), run: function (a) {
        a.show('psy1-at-tc psy1-at-b0');
      }, wait: 3400 },
      { line: atAt('- The mind swaps tasks; it does not run two at once'), say: fm('“Multitasking” is really <b>switching</b>. Swapping every {0} minutes makes {1} blocks and {2} switches.', SLICE, blocks, switches), run: function (a) {
        a.show('psy1-at-b1'); a.flash('psy1-at-b1');
      }, wait: 3600 },
      { line: atAt('- Each switch costs time and adds errors'), say: fm('At about {0} minute lost per switch (an example figure), the same work takes <b>{1} minutes</b>, with more mistakes.', COST, total), run: function (a) {
        a.show('psy1-at-ex'); a.flash('psy1-at-ex');
      }, wait: 3800 },
      { line: atAt('# Protect your focus', '- Batch messages; single-task the hard work'), say: 'Protect your focus: <b>batch</b> messages, turn off alerts, and do one hard task at a time.', run: function (a) {
        a.show('psy1-at-tip');
      }, wait: 3400 },
      { say: 'Point your <b>spotlight</b> on purpose, and keep it there.', run: function (a) {
        a.show('psy1-at-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'perception': {
      facts: [['Sensation', 'Picking up a signal: light on the eye, pressure on the skin'], ['Perception', 'Organising and interpreting signals into objects and meaning'], ['Bottom-up processing', 'Building a picture from the raw features upward'], ['Top-down processing', 'Knowledge, expectation and context guiding what you perceive'], ['Gestalt principles', 'Rules of grouping: proximity, similarity, closure, continuity']],
      pitfalls: ['Treating your first reading of a chart, email or face as fact instead of a guess.', 'Assuming everyone sees what you see: context and experience differ.', 'Designing screens where unrelated items sit close together, so users group them wrongly.'],
      uses: ['UI design: put related controls close together and style them alike.', 'Data charts: label axes and context so readers do not fill gaps with their own guesses.', 'Eyewitness and incident reports: ask what people saw, not what they think happened.'],
      interview: [{ q: 'What is the difference between bottom-up and top-down processing?', a: 'Bottom-up builds perception from raw sensory features; top-down uses expectations, knowledge and context to interpret them. Real perception mixes both, which is why the same shape can read as B or 13.' }]
    },
    'memory-model': {
      facts: [['Working memory', 'A small, short-lived space for what you are thinking about now'], ['Chunk', 'A meaningful unit, such as a word or a familiar number group'], ['Capacity', 'Older estimate “7 ± 2” items (Miller, 1956); newer work suggests about 4 chunks'], ['Forgetting curve', 'Recall falls quickly soon after learning, then more slowly (Ebbinghaus)'], ['Testing effect', 'Recalling something from memory strengthens it more than re-reading']],
      pitfalls: ['Re-reading notes and feeling “I know this”: familiarity is not recall.', 'Cramming everything the night before instead of spacing reviews.', 'Giving people long lists of steps to hold in their head at once.'],
      uses: ['Flashcard apps that schedule reviews further apart each time.', 'Onboarding: a few chunks per session, with practice the next day.', 'Writing instructions in short, numbered groups.'],
      interview: [{ q: 'How would you help a new teammate remember a complex process?', a: 'Chunk it into a few named stages, link each to something they know, and have them recall it from memory after a day and again after a week rather than re-read a document.' }]
    },
    'attention': {
      facts: [['Selective attention', 'Focusing on one source while filtering out others'], ['Cocktail party effect', 'Noticing your own name in a conversation you were ignoring'], ['Inattentional blindness', 'Failing to see something visible because attention is on a task'], ['Task switching', 'Moving between tasks costs time and raises error rates'], ['Change blindness', 'Missing a change in a scene, especially during a brief interruption']],
      pitfalls: ['Believing you are a good multitasker: most people overrate this.', 'Hiding critical alerts among many minor ones, so all are ignored.', 'Scheduling deep work in a day full of 30-minute gaps.'],
      uses: ['Safety: one clear alarm, placed where people already look.', 'Focus blocks in the calendar with chat set to “do not disturb”.', 'Checklists for tasks where missing one item is costly.'],
      interview: [{ q: 'Why is “multitasking” a problem for focused work?', a: 'For demanding tasks the mind switches rather than runs two at once. Each switch costs time to reload context and raises errors, so batching and single-tasking finish the same work faster.' }]
    }
  });
})();
