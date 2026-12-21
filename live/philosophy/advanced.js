/* Human Philosophy — advanced lessons (Eastern philosophy, logic & fallacies, theory of knowledge).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of the notes in `code`.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so deep links land on the same picture as live playback. CSS lives in advanced.css (xph-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var region = function (id, x, y, w, h, label) {
    return I(id, x, y, '<span class="xph-rl">' + label + '</span>', { w: w, h: h, cls: 'region' });
  };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b id="' + id + '-b">' + title + '</b><small id="' + id + '-s">' + sub + '</small>', { w: w, h: h, cls: 'xph-box ' + (cls || 'gray') });
  };

  var S = [];

  /* ======================= A1. Eastern Philosophy ======================= */
  /* Middle Way track: seeker dot sits under one of three boxes (centre x of each) */
  var MW = [{ id: 'ep-ind', x: 30, t: 'Indulgence', s: 'palace luxury', c: 'red' },
            { id: 'ep-mid', x: 160, t: 'Middle Way', s: 'balance', c: 'green' },
            { id: 'ep-aus', x: 290, t: 'Austerity', s: 'harsh fasting', c: 'amber' }];
  var seekX = function (k) { return MW[k].x + 58 - 10; };
  var TRUTH = [
    { x: 150, y: 140, t: '1 · Suffering', s: 'dukkha: life chafes' },
    { x: 278, y: 239, t: '2 · Its cause', s: 'craving (tanha)' },
    { x: 150, y: 330, t: '3 · Its end', s: 'cessation (nirodha)' },
    { x: 22, y: 239, t: '4 · The path', s: 'the Eightfold Path' }
  ];
  var ARCS = ['M 288 163 Q 346 163 346 236', 'M 346 288 Q 346 353 289 353', 'M 147 353 Q 90 353 90 288', 'M 90 236 Q 90 163 147 163'];
  var RELS = ['ruler ⇄ subject', 'parent ⇄ child', 'husband ⇄ wife', 'elder ⇄ younger', 'friend ⇄ friend'];
  /* water streams part around the rock at (680, 150) */
  var STREAMS = [
    'M 584 112 C 632 112 648 100 680 100 C 712 100 728 112 772 112',
    'M 584 134 C 630 134 646 118 680 118 C 714 118 730 134 772 134',
    'M 584 166 C 630 166 646 182 680 182 C 714 182 730 166 772 166',
    'M 584 188 C 632 188 648 200 680 200 C 712 200 728 188 772 188'
  ];
  var YINYANG = '<svg viewBox="-52 -52 104 104" width="100" height="100" aria-hidden="true">' +
    '<circle class="xph-yang" r="50"/>' +
    '<path class="xph-yin" d="M0,-50 A50,50 0 0,1 0,50 A25,25 0 0,1 0,0 A25,25 0 0,0 0,-50 Z"/>' +
    '<circle class="xph-yang" cx="0" cy="-25" r="7"/><circle class="xph-yin" cx="0" cy="25" r="7"/>' +
    '<circle class="xph-ring" r="50"/></svg>';

  S.push({
    id: 'eastern-philosophy', title: 'Eastern Philosophy', pillar: 'World thought', file: 'eastern-thought.md',
    tag: 'The Buddha’s <b>Middle Way</b>, Taoism’s <b>balance</b> and <b>flow</b>, and Confucius’ <b>humaneness</b>.',
    code: [
      '# The Buddha (c. 5th century BCE)',
      'Middle Way: not indulgence, not austerity',
      '- palace luxury left him unsatisfied',
      '- harsh fasting nearly killed him',
      '1. Suffering (dukkha) is part of life',
      '2. Its cause is craving (tanha)',
      '3. Suffering can cease (nirodha)',
      '4. The Eightfold Path leads there',
      '(symptom → cause → cure → treatment)',
      '',
      '# Taoism (Laozi, Tao Te Ching)',
      'Yin-yang: opposites that complete',
      '- each holds a seed of the other',
      'Wu wei: effortless, unforced action',
      '- like water flowing around a rock',
      '',
      '# Confucius (551–479 BCE)',
      'Ren: humaneness, care for others',
      '- duties run both ways in relationships',
      '- li: courtesy and ritual shape character'
    ].join('\n'),
    html: svg(
      '<path class="xph-track" d="M 46 110 L 390 110"/>' +
      ARCS.map(function (d, k) { return wire('ep-a' + k, d, { cls: 'xph-arc' }); }).join('') +
      STREAMS.map(function (d, k) { return '<path id="ep-st' + k + '" class="xph-stream xph-off" d="' + d + '"/>'; }).join('') +
      wire('ep-fw', 'M 588 150 L 644 150', { cls: 'xph-force' })
    ) +
      region('ep-rb', 16, 14, 404, 370, 'The Buddha') +
      region('ep-rt', 436, 50, 348, 184, 'Taoism · Laozi') +
      region('ep-rc', 436, 244, 348, 140, 'Confucius') +
      MW.map(function (m) { return box(m.id, m.x, 40, 116, 48, m.t, m.s, 'gray'); }).join('') +
      I('ep-me', seekX(0), 100, '', { w: 20, h: 20, cls: 'xph-seek hidden' }) +
      TRUTH.map(function (t, k) { return box('ep-t' + k, t.x, t.y, 136, 46, t.t, t.s, 'purple hidden'); }).join('') +
      I('ep-ring', 160, 236, '<b>Four Noble Truths</b><small>like a doctor’s diagnosis</small>', { w: 116, cls: 'xph-center hidden' }) +
      I('ep-yy', 456, 80, YINYANG, { w: 100, h: 100, cls: 'xph-yy hidden' }) +
      I('ep-yyl', 446, 192, 'yin ⇄ yang', { w: 120, cls: 'xph-cap hidden' }) +
      I('ep-rock', 650, 128, 'rock', { w: 60, h: 44, cls: 'xph-rock hidden' }) +
      I('ep-ww', 590, 208, '<b>wu wei</b> · flow, don’t force', { w: 180, cls: 'xph-cap hidden' }) +
      I('ep-ren', 454, 278, '<b>仁</b><small>ren</small>', { w: 88, h: 88, cls: 'xph-ren hidden' }) +
      I('ep-rel', 560, 268, RELS.map(function (r, k) {
        return '<div class="xph-rel hidden" id="ep-r' + k + '">' + r + '</div>';
      }).join(''), { w: 212 }) +
      moral(398, 'Balance, not extremes — in the self, in nature, between people'),
    steps: [
      { line: [0, 1, 2], say: 'Prince Siddhartha first lived in <b>palace luxury</b> — pleasure did not end his restlessness.', run: function (a) {
        a.show('ep-me'); tone(a, 'ep-ind', 'red'); a.add('ep-ind', 'glow');
      }, wait: 2600 },
      { line: 3, say: 'Then he tried <b>extreme austerity</b>, fasting until he nearly died. Pain was no answer either.', run: function (a) {
        a.rm('ep-ind', 'glow'); a.add('ep-ind', 'dim');
        a.move('ep-me', seekX(2), 100); tone(a, 'ep-aus', 'amber'); a.add('ep-aus', 'glow');
      }, wait: 2600 },
      { line: 1, say: 'He chose the <b>Middle Way</b>: neither indulgence nor self-punishment, but balance.', run: function (a) {
        a.rm('ep-aus', 'glow'); a.add('ep-aus', 'dim');
        a.move('ep-me', seekX(1), 100); tone(a, 'ep-mid ep-me', 'green'); a.add('ep-mid', 'glow');
      }, wait: 2600 },
      { line: [4, 5], say: 'His first teaching: life involves <b>suffering</b> (dukkha), and it comes from <b>craving</b> and clinging.', run: function (a) {
        a.rm('ep-mid', 'glow'); a.show('ep-ring ep-t0'); a.add('ep-t0', 'glow');
        a.later(500, function () { a.draw('ep-a0'); a.rm('ep-t0', 'glow'); a.show('ep-t1'); a.add('ep-t1', 'glow'); });
      }, wait: 3000 },
      { line: [6, 7, 8], say: 'Suffering can <b>cease</b>, and the <b>Eightfold Path</b> leads there — symptom, cause, cure, treatment.', run: function (a) {
        a.rm('ep-t1', 'glow'); a.draw('ep-a1'); a.show('ep-t2');
        a.later(500, function () {
          a.draw('ep-a2'); a.show('ep-t3'); tone(a, 'ep-t3', 'green'); a.add('ep-t3', 'glow');
          a.later(500, function () { a.draw('ep-a3'); });
        });
      }, wait: 3200 },
      { line: [10, 11, 12], say: 'Taoism: <b>yin and yang</b> are opposites that complete each other — each holds a seed of the other.', run: function (a) {
        a.rm('ep-t3', 'glow'); a.show('ep-yy ep-yyl'); a.add('ep-yy', 'xph-spin');
      }, wait: 3000 },
      { line: [13, 14], say: 'Forcing straight at the rock gets nowhere. <b>Wu wei</b>: like water, yield and flow around it.', run: function (a) {
        a.show('ep-rock'); a.draw('ep-fw'); a.flash('ep-rock', 'shake');
        a.later(1100, function () {
          a.rm('ep-fw', 'drawn');
          a.rm(ids('ep-st', STREAMS.length).split(' '), 'xph-off');
          a.show('ep-ww');
        });
      }, wait: 3400 },
      { line: [16, 17, 18, 19], say: 'Confucius: <b>ren</b> (humaneness) is lived through relationships, with duties running <b>both ways</b>.', run: function (a) {
        a.show('ep-ren'); a.add('ep-ren', 'glow');
        range(RELS.length).forEach(function (k) { a.later(250 + k * 220, function () { a.show('ep-r' + k); }); });
      }, wait: 3200 },
      { say: 'Three traditions, one thread: <b>balance</b> — in desire, in action, and in how we treat each other.', run: function (a) {
        a.rm('ep-ren', 'glow'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= A2. Logic & Fallacies ======================= */
  var FALL = [
    { n: 'ad hominem', h1: 'A argues', s: '“We should fund the new library.”', h2: 'B replies',
      r: '“You failed maths, so your plan is nonsense.”', trick: 'aims at the person', g: 'speaker ≠ argument',
      spot: 'Is the reply about the <b>claim</b> — or about the <b>speaker</b>?' },
    { n: 'straw man', h1: 'A argues', s: '“We should trim the road budget a little.”', h2: 'B replies',
      r: '“So you want every road to crumble!”', trick: 'distorts the claim', g: 'real view → weaker copy',
      spot: 'Would the original speaker <b>recognise</b> this version of their view?' },
    { n: 'false dilemma', h1: 'the claim', s: '“Back this plan, or you don’t care about kids.”', h2: 'left out',
      r: 'a better plan · a partial plan · more study', trick: 'hides other options', g: '2 options shown, many exist',
      spot: 'Are there really only <b>two</b> choices? Look for a third way.' },
    { n: 'slippery slope', h1: 'first step', s: '“If we allow phones at lunch…”', h2: 'claimed chain',
      r: '“…then in class, grades fall, nobody graduates!”', trick: 'unproven chain', g: 'A → B → C → disaster?',
      spot: 'Is <b>each step</b> in the chain actually likely, with evidence?' },
    { n: 'appeal to popularity', h1: 'premise', s: '“Millions of people believe it…”', h2: 'conclusion',
      r: '“…so it must be true.”', trick: 'popular ≠ true', g: 'head-count is not evidence',
      spot: 'Would it be any less true — or false — if <b>fewer</b> believed it?' }
  ];
  var tagX = function (k) { return 24 + k * 152; };
  var fallStep = function (k) {
    var f = FALL[k];
    return function (a) {
      if (k === 0) {
        a.rm('lf-c lf-dot', 'glow');
        a.show('lf-said lf-reply lf-trick lf-g lf-x lf-spot');
        a.draw('lf-l0 lf-l1');
      }
      range(k).forEach(function (j) { a.rm('lf-f' + j, 'glow'); a.add('lf-f' + j, 'xph-done'); });
      a.show('lf-f' + k); a.add('lf-f' + k, 'glow');
      a.text('lf-said-h', f.h1); a.text('lf-reply-h', f.h2);
      a.set('lf-said-t', f.s); a.set('lf-reply-t', f.r);
      a.set('lf-trick', f.trick); a.text('lf-g', f.g); a.set('lf-spot-t', f.spot);
      a.flash('lf-x', 'shake');
    };
  };

  S.push({
    id: 'logic-fallacies', title: 'Logic & Fallacies', pillar: 'Reasoning', file: 'arguments.md',
    tag: 'A <b>valid</b> argument links premises to a conclusion; a <b>fallacy</b> only looks like it does.',
    code: [
      '# A valid syllogism',
      'Premise 1: All humans are mortal.',
      'Premise 2: Socrates is a human.',
      'Conclusion: So Socrates is mortal.',
      'Valid: true premises force the conclusion',
      'Sound: valid AND the premises are true',
      '',
      '# Fallacies: the link is broken',
      'Ad hominem: attacks the person',
      '- Spot it: is the reply about the claim?',
      'Straw man: attacks a distorted version',
      '- Spot it: would they agree it’s theirs?',
      'False dilemma: only two options offered',
      '- Spot it: what about a third way?',
      'Slippery slope: one step → disaster',
      '- Spot it: is each step actually likely?',
      'Appeal to popularity: many believe it',
      '- Spot it: popular is not the same as true'
    ].join('\n'),
    html: svg(
      '<circle id="lf-out" class="xph-eu blue xph-off" cx="500" cy="112" r="92"/>' +
      '<circle id="lf-in" class="xph-eu purple xph-off" cx="482" cy="130" r="50"/>' +
      wire('lf-l0', 'M 282 290 L 388 290', { marker: 'none', cls: 'xph-broken' }) +
      wire('lf-l1', 'M 412 290 L 518 290', { cls: 'xph-broken' })
    ) +
      I('lf-p1', 24, 22, '<i>Premise 1</i>All humans are mortal.', { w: 300, cls: 'xph-prem blue hidden' }) +
      I('lf-p2', 24, 68, '<i>Premise 2</i>Socrates is a human.', { w: 300, cls: 'xph-prem purple hidden' }) +
      I('lf-bar', 24, 117, '', { w: 300, h: 3, cls: 'xph-bar hidden' }) +
      I('lf-c', 24, 128, '<i>So</i>Socrates is mortal.', { w: 300, cls: 'xph-prem green hidden' }) +
      I('lf-ok', 24, 176, '<b>VALID ✓</b> the form guarantees it', { w: 300, cls: 'xph-ok hidden' }) +
      I('lf-outl', 440, 36, 'mortal things', { w: 120, cls: 'xph-eul blue hidden' }) +
      I('lf-inl', 442, 92, 'humans', { w: 80, cls: 'xph-eul purple hidden' }) +
      I('lf-dot', 474, 124, '', { w: 16, h: 16, cls: 'xph-dot green hidden' }) +
      I('lf-dotl', 438, 144, 'Socrates', { w: 88, cls: 'xph-eul green hidden' }) +
      I('lf-form', 620, 60, '<div class="hd">the form</div>' +
        '<div class="xph-fl">All A are B</div><div class="xph-fl">x is A</div><div class="xph-fl xph-fc">∴ x is B</div>',
        { w: 164, cls: 'card green hidden' }) +
      FALL.map(function (f, k) { return I('lf-f' + k, tagX(k), 214, f.n, { w: 144, cls: 'xph-tag red hidden' }); }).join('') +
      I('lf-said', 24, 252, '<i id="lf-said-h">A argues</i><span id="lf-said-t"></span>', { w: 252, h: 76, cls: 'xph-said gray hidden' }) +
      I('lf-reply', 524, 252, '<i id="lf-reply-h">B replies</i><span id="lf-reply-t"></span>', { w: 252, h: 76, cls: 'xph-said red hidden' }) +
      I('lf-trick', 286, 256, '', { w: 228, cls: 'xph-trick hidden' }) +
      I('lf-x', 388, 277, '✗', { w: 24, h: 26, cls: 'xph-x hidden' }) +
      I('lf-g', 286, 306, '', { w: 228, cls: 'xph-cap hidden' }) +
      I('lf-spot', 24, 340, '<b>Spot it</b><span id="lf-spot-t"></span>', { w: 752, cls: 'xph-spot hidden' }) +
      moral(398, 'Check two things: are the premises true, and does the link hold?'),
    steps: [
      { line: [0, 1], say: 'A <b>syllogism</b> starts with a general premise: <b>all humans are mortal</b> — the humans circle sits inside the mortal one.', run: function (a) {
        a.show('lf-p1 lf-outl lf-inl'); a.rm('lf-out lf-in', 'xph-off'); a.add('lf-p1', 'glow');
      }, wait: 3000 },
      { line: 2, say: 'A second premise places one case: <b>Socrates is a human</b>, so his dot lands in the humans circle.', run: function (a) {
        a.rm('lf-p1', 'glow'); a.show('lf-p2 lf-dotl'); a.add('lf-p2', 'glow'); a.spawn('lf-dot', [500, 10]);
      }, wait: 2800 },
      { line: [3, 4, 5], say: 'The conclusion <b>follows</b>: inside humans means inside mortal. True premises + valid form = <b>sound</b>.', run: function (a) {
        a.rm('lf-p2', 'glow'); a.show('lf-bar lf-c lf-ok lf-form'); a.add('lf-c lf-dot', 'glow');
      }, wait: 3200 },
      { line: [7, 8, 9], say: '<b>Ad hominem</b> attacks the arguer, not the argument — the link to the conclusion is broken.', run: fallStep(0), wait: 3400 },
      { line: [10, 11], say: '<b>Straw man</b> swaps the real claim for a weaker copy, then knocks that down instead.', run: fallStep(1), wait: 3400 },
      { line: [12, 13], say: '<b>False dilemma</b> offers only two options when many more exist.', run: fallStep(2), wait: 3400 },
      { line: [14, 15], say: '<b>Slippery slope</b> claims one step must lead to disaster, without showing each link.', run: fallStep(3), wait: 3400 },
      { line: [16, 17], say: '<b>Appeal to popularity</b>: many believers do not make a claim true (or false).', run: fallStep(4), wait: 3400 },
      { say: 'Good arguments need <b>true premises</b> and a <b>link that holds</b>; fallacies fake the link.', run: function (a) {
        a.rm(ids('lf-f', FALL.length), 'glow xph-done'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= A3. Theory of Knowledge ======================= */
  /* nested layers peeled by Descartes' doubt: [x, y, w, h, label, why] */
  var LAYER = [
    [24, 40, 352, 340, 'the senses', 'a stick in water looks bent'],
    [54, 80, 292, 270, 'the outside world', 'I might be dreaming'],
    [84, 120, 232, 200, 'even maths', 'an evil demon could fool me']
  ];
  var SENSE = ['red', 'loud', 'warm'];

  S.push({
    id: 'theory-of-knowledge', title: 'How Do We Know?', pillar: 'Knowledge', file: 'knowledge.md',
    tag: 'Doubt everything you can, see what survives — then ask whether knowledge starts in <b>reason</b> or <b>experience</b>.',
    code: [
      '# Descartes: the method of doubt',
      '1. Senses deceive (a stick looks bent)',
      '2. I might be dreaming right now',
      '3. An evil demon could fool me in maths',
      'Cogito: “I think, therefore I am”',
      '(Discourse on the Method, 1637)',
      '',
      '# Rationalism: reason comes first',
      '- Descartes, Spinoza, Leibniz',
      '- some ideas are innate: maths, logic',
      '',
      '# Empiricism: experience comes first',
      '- Locke: the mind starts as a blank slate',
      '- every idea is built from the senses',
      '- Hume: “cause” is a habit of expecting',
      '',
      '# Kant: a synthesis (1781)',
      '- knowledge begins with experience',
      '- the mind shapes it: space, time, cause',
      '“Thoughts without content are empty;',
      'intuitions without concepts are blind”'
    ].join('\n'),
    html: svg() +
      LAYER.map(function (L, k) {
        return I('tk-l' + k, L[0], L[1], '<span class="xph-lt" id="tk-l' + k + '-t">' + L[4] + '</span>' +
          '<span class="xph-why hidden" id="tk-y' + k + '">✗ ' + L[5] + '</span>', { w: L[2], h: L[3], cls: 'xph-layer blue' });
      }).join('') +
      I('tk-core', 114, 160, '<b id="tk-core-b">?</b><small id="tk-core-s">what can’t be doubted?</small>', { w: 172, h: 120, cls: 'xph-core gray' }) +
      I('tk-rat', 400, 50, '<div class="hd">Rationalism</div><div class="xph-sub">reason comes first</div>' +
        '<div class="xph-names">Descartes · Spinoza · Leibniz</div>' +
        '<div class="xph-sub">innate ideas</div><div class="row"><span class="chip blue xph-chip">2 + 2 = 4</span><span class="chip blue xph-chip">A = A</span></div>',
        { w: 184, h: 166, cls: 'card blue hidden' }) +
      I('tk-emp', 600, 50, '<div class="hd">Empiricism</div><div class="xph-sub">experience comes first</div>' +
        '<div class="xph-names">Locke · Berkeley · Hume</div>' +
        '<div class="xph-slate" id="tk-slate"><i class="xph-sl" id="tk-sl">blank slate</i>' +
        SENSE.map(function (s, k) { return '<span class="xph-sense hidden" id="tk-s' + k + '">' + s + '</span>'; }).join('') + '</div>' +
        '<div class="xph-hume hidden" id="tk-hume">Hume: we see A, then B —<br>never the “cause” itself</div>',
        { w: 184, h: 166, cls: 'card green hidden' }) +
      I('tk-kant', 400, 226, '<div class="hd">Kant · Critique of Pure Reason</div>', { w: 384, h: 154, cls: 'card purple hidden' }) +
      box('tk-in', 412, 274, 98, 50, 'sensations', 'from the world', 'green hidden') +
      box('tk-lens', 540, 268, 132, 62, 'the mind', 'space · time · cause', 'blue hidden xph-lens') +
      box('tk-out', 692, 274, 84, 50, 'experience', 'as we know it', 'purple hidden') +
      I('tk-w0', 510, 286, '→', { w: 30, cls: 'xph-arrow hidden' }) +
      I('tk-w1', 672, 286, '→', { w: 20, cls: 'xph-arrow hidden' }) +
      I('tk-q', 410, 338, '“Thoughts without content are empty;<br>intuitions without concepts are blind.”', { w: 364, cls: 'xph-quote hidden' }) +
      moral(398, 'Reason and experience: for Kant, knowledge needs both'),
    steps: [
      { line: [0, 1], say: 'Descartes resolves to doubt anything that <b>could</b> be false. First to go: the <b>senses</b>, which sometimes deceive.', run: function (a) {
        a.add('tk-l0', 'xph-peeled'); tone(a, 'tk-l0', 'red'); a.show('tk-y0');
      }, wait: 3000 },
      { line: 2, say: 'Next, the whole <b>outside world</b>: dreams feel real, so how can I be sure I am awake now?', run: function (a) {
        a.add('tk-l1', 'xph-peeled'); tone(a, 'tk-l1', 'red'); a.show('tk-y1');
      }, wait: 3000 },
      { line: 3, say: 'Even <b>2 + 3 = 5</b> could be a trick, if an all-powerful evil demon were deceiving me.', run: function (a) {
        a.add('tk-l2', 'xph-peeled'); tone(a, 'tk-l2', 'red'); a.show('tk-y2');
      }, wait: 3000 },
      { line: [4, 5], say: 'But the doubting itself proves a doubter: <b>“I think, therefore I am”</b> survives every doubt.', run: function (a) {
        tone(a, 'tk-core', 'green'); a.add('tk-core', 'glow');
        a.set('tk-core-b', 'Cogito, ergo sum'); a.text('tk-core-s', 'I think, therefore I am');
      }, wait: 3200 },
      { line: [7, 8, 9], say: '<b>Rationalists</b> build knowledge from reason: some truths, like maths and logic, are known without looking.', run: function (a) {
        a.rm('tk-core', 'glow'); a.show('tk-rat'); a.add('tk-rat', 'glow');
      }, wait: 3000 },
      { line: [11, 12, 13], say: '<b>Empiricists</b> reply: the mind starts as a <b>blank slate</b> (Locke), filled only by what the senses bring.', run: function (a) {
        a.rm('tk-rat', 'glow'); a.show('tk-emp'); a.add('tk-emp', 'glow'); a.add('tk-sl', 'xph-faint');
        range(SENSE.length).forEach(function (k) { a.later(300 + k * 260, function () { a.show('tk-s' + k); a.flash('tk-s' + k); }); });
      }, wait: 3200 },
      { line: 14, say: '<b>Hume</b> pushed further: we never <i>see</i> a cause, only A followed by B — “cause” is a habit of expecting.', run: function (a) {
        a.rm('tk-emp', 'glow'); a.show('tk-hume'); a.flash('tk-hume', 'changed');
      }, wait: 3200 },
      { line: [16, 17, 18, 19, 20], say: '<b>Kant</b>: knowledge begins with sensations, but the mind <b>structures</b> them through space, time and cause.', run: function (a) {
        a.show('tk-kant tk-in tk-lens tk-out tk-q tk-w0 tk-w1'); a.add('tk-lens', 'glow');
        a.later(400, function () { a.send('tk-in', 'tk-lens', 'raw', ''); });
        a.later(1300, function () { a.send('tk-lens', 'tk-out', 'shaped', 'ok'); });
      }, wait: 3600 },
      { say: 'Descartes found a foundation in reason, Locke and Hume in experience; Kant argued we need <b>both</b>.', run: function (a) {
        a.rm('tk-lens', 'glow'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.LL_ADVANCED = S;
})();
