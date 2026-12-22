/* Learning How to Learn track — Intermediate lessons (level 'mid'): interleaving, deliberate practice,
 * chunking & mental models. Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * People are simple schematic SVG figures; moods change the mouth.
 * Every number on stage is computed from fixed data below, with checks that throw if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: intermediate.css (ll22-*). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="ll22-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ll22-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="ll22-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ll22-eye" cx="27" cy="18.5" r="1.8"/><circle class="ll22-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ll22-mo ll22-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ll22-mo ll22-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ll22-mo ll22-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'll22-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'll22-hap ll22-sad'); if (m) a.add(id, 'll22-' + m); };
  /* speech bubble; tail: bl (down-left) or lf (pointing left) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'll22-bub ll22-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  /* show exactly one panel of a group */
  var only = function (a, all, key) { all.forEach(function (k) { if (k !== key) a.hide(k); }); if (key) { a.show(key); a.flash(key); } };

  var S = [];

  /* ======================= 1. Interleaving & Variety ======================= */
  var ilCode = [
    '# Interleaving & Variety',
    'Blocked: AAAA BBBB CCCC (one kind at a time)',
    'Interleaved: mix the kinds: A B C B A C …',
    '(same 12 problems, different order)',
    '',
    '# Blocked feels better',
    '- You know the method before you read',
    '- Practice scores look high',
    '',
    '# Interleaved feels harder',
    '- Each problem: “Which kind is this?”',
    '- Choosing the method is the real skill',
    '',
    '# The test a week later',
    '- Mixed practice usually wins',
    '- e.g. Rohrer & Taylor (2007), maths classes',
    '',
    '# Fluency is not learning',
    '- Easy practice can fool you',
    '- “Desirable difficulties” (Robert Bjork)',
    '',
    '# Add variety too',
    '- Change numbers, wording and context',
    '- Practise in different places and formats',
    '',
    '# When to block',
    '- Brand-new skill: a short block first',
    '- Then mix it with older topics',
    '- Mix kinds that look alike'
  ];
  var ilAt = finder(ilCode, 'interleaving');
  var IL_KIND = [['A', 'area', 'blue'], ['B', 'speed', 'green'], ['C', 'ratio', 'amber']];
  var IL_BLOCK = 'AAAABBBBCCCC', IL_MIX = 'ABCBACACBCAB';
  /* illustrative scores in %, [blocked, mixed]; the pattern follows classroom studies */
  var IL_PRAC = [89, 60], IL_TEST = [20, 63];
  (function () {
    var cnt = function (s, c) { return s.split(c).length - 1; };
    var ok = IL_BLOCK.length === 12 && IL_MIX.length === 12;
    'ABC'.split('').forEach(function (c) { ok = ok && cnt(IL_BLOCK, c) === 4 && cnt(IL_MIX, c) === 4; });
    for (var k = 1; k < IL_MIX.length; k++) ok = ok && IL_MIX[k] !== IL_MIX[k - 1];
    ok = ok && IL_PRAC[0] > IL_PRAC[1] && IL_TEST[1] > IL_TEST[0];
    if (!ok) throw new Error('interleaving: data');
  })();
  var IL_DROP = IL_PRAC[0] - IL_TEST[0], IL_GAIN = IL_TEST[1] - IL_PRAC[1];
  if (IL_DROP !== 69 || IL_GAIN !== 3) throw new Error('interleaving: drop');
  var ilX = function (k) { return 24 + k * 36; };
  var ilTile = function (pre, seq, y) {
    return seq.split('').map(function (c, k) {
      var kd = IL_KIND['ABC'.indexOf(c)];
      return I(pre + k, ilX(k), y, '<b>' + kd[0] + '</b>', { w: 32, h: 34, cls: 'll22-tile ' + kd[2] + ' hidden' });
    }).join('');
  };
  var ilShowRow = function (a, pre) { range(12).forEach(function (k) { a.later(70 * k, function () { a.show(pre + k); }); }); };
  var ilBar = function (a, key, v) { a.css('ll22-il-' + key, 'width', v + '%'); a.set('ll22-il-' + key + 'v', v + '%'); };
  var IL_PANELS = ['ll22-il-p0', 'll22-il-p1', 'll22-il-p2', 'll22-il-p3'];
  var ilRow = function (key, label, t) {
    return '<div class="ll22-brow ' + t + '"><i>' + label + '</i><span class="ll22-track"><span class="ll22-fill" id="ll22-il-' + key + '"></span></span><b id="ll22-il-' + key + 'v">–</b></div>';
  };
  S.push({
    level: 'mid', id: 'interleaving', title: 'Interleaving & Variety', pillar: 'Practice design', file: 'interleaving.md',
    tag: 'Mixing different kinds of problems feels <b>harder</b> while you practise, but it usually helps you <b>remember and choose</b> the right method later.',
    code: ilCode.join('\n'),
    html:
      I('ll22-il-leg', 24, 12, IL_KIND.map(function (k) { return '<span class="chip ' + k[2] + '"><b>' + k[0] + '</b> ' + k[1] + '</span>'; }).join(' '),
        { w: 440, cls: 'll22-leg hidden' }) +
      I('ll22-il-lb', 24, 52, '<b>Blocked</b><small>one kind at a time</small>', { w: 430, cls: 'll22-rowl hidden' }) +
      ilTile('ll22-il-b', IL_BLOCK, 76) +
      I('ll22-il-lm', 24, 124, '<b>Interleaved</b><small>kinds mixed</small>', { w: 430, cls: 'll22-rowl hidden' }) +
      ilTile('ll22-il-m', IL_MIX, 148) +
      I('ll22-il-q', ilX(4) - 34, 190, '? which kind', { cls: 'll22-tag purple hidden' }) +
      fig('ll22-il-mina', 40, 288, 'Mina', 'student', 'blue hidden') +
      bub('ll22-il-bm', 120, 262, 300, 'lf', 'blue') +
      I('ll22-il-score', 490, 46, '<div class="hd">scores (illustrative)</div>' +
        '<div class="ll22-sub">during practice</div>' + ilRow('pb', 'blocked', 'gray') + ilRow('pm', 'mixed', 'purple') +
        '<div class="ll22-sub">test · 1 week later</div>' + ilRow('tb', 'blocked', 'gray') + ilRow('tm', 'mixed', 'purple'),
        { w: 290, cls: 'card blue hidden' }) +
      I('ll22-il-p0', 490, 258, '<div class="hd">the hidden skill</div>' +
        '<div class="ll22-flow gray"><i>blocked</i><span>kind is given</span><b>→</b><span>solve</span></div>' +
        '<div class="ll22-flow purple"><i>mixed</i><span>spot the kind</span><b>→</b><span>solve</span></div>',
        { w: 290, cls: 'card purple hidden' }) +
      I('ll22-il-p1', 490, 258, '<div class="hd">feels easy ≠ learned well</div>' +
        '<div class="ll22-flow gray"><i>blocked</i><span>' + IL_PRAC[0] + '% → ' + IL_TEST[0] + '%</span><b class="ll22-neg">−' + IL_DROP + '</b></div>' +
        '<div class="ll22-flow purple"><i>mixed</i><span>' + IL_PRAC[1] + '% → ' + IL_TEST[1] + '%</span><b class="ll22-pos">+' + IL_GAIN + '</b></div>',
        { w: 290, cls: 'card amber hidden' }) +
      I('ll22-il-p2', 490, 258, '<div class="hd">vary the practice</div><div class="ll22-chips">' +
        '<span class="chip green">new numbers</span><span class="chip green">new wording</span>' +
        '<span class="chip green">real-life context</span><span class="chip green">other places</span></div>',
        { w: 290, cls: 'card green hidden' }) +
      I('ll22-il-p3', 490, 258, '<div class="hd">a good order</div>' +
        '<div class="ll22-flow blue"><i>day 1</i><span>new kind D: short block</span></div>' +
        '<div class="ll22-flow purple"><i>later</i><span>mix D with A, B, C</span></div>',
        { w: 290, cls: 'card blue hidden' }) +
      moral('ll22-il-moral', 'Mix it up: practice feels harder, learning lasts longer'),
    steps: [
      { line: ilAt('# Interleaving', 'Blocked: AAAA'), say: 'Mina has 12 maths problems of 3 kinds: area, speed and ratio. <b>Blocked</b> practice does one kind at a time.', run: function (a) {
        a.show('ll22-il-leg ll22-il-lb ll22-il-mina'); ilShowRow(a, 'll22-il-b');
      }, wait: 3000 },
      { line: ilAt('# Blocked feels better', '- You know the method', '- Practice scores look high'), say: 'Blocked feels smooth: she knows the method <b>before</b> she reads the problem. Practice scores look great.', run: function (a) {
        mood(a, 'll22-il-mina', 'hap'); talk(a, 'll22-il-bm', '“Easy! Same method again.”');
        a.show('ll22-il-score'); ilBar(a, 'pb', IL_PRAC[0]);
      }, wait: 3200 },
      { line: ilAt('Interleaved: mix', '(same 12 problems'), say: '<b>Interleaved</b> practice uses the same 12 problems, just shuffled so the kinds are mixed.', run: function (a) {
        a.show('ll22-il-lm'); ilShowRow(a, 'll22-il-m'); mood(a, 'll22-il-mina', null);
        talk(a, 'll22-il-bm', '“Same problems, new order.”');
      }, wait: 3000 },
      { line: ilAt('# Interleaved feels harder', '- Each problem', '- Choosing the method'), say: 'Now each problem asks first: “<b>which kind is this?</b>” Practice feels harder and scores drop. But choosing the method is the real skill.', run: function (a) {
        mood(a, 'll22-il-mina', 'sad'); talk(a, 'll22-il-bm', '“Hmm… which kind is this one?”');
        a.show('ll22-il-q'); a.add('ll22-il-m4', 'glow'); ilBar(a, 'pm', IL_PRAC[1]); only(a, IL_PANELS, 'll22-il-p0');
      }, wait: 3800 },
      { line: ilAt('# The test a week later', '- Mixed practice usually', 'Rohrer & Taylor'), say: 'A week later comes a mixed test. The interleaved group usually does <b>much better</b>: ' + IL_TEST[1] + '% vs ' + IL_TEST[0] + '% here.', run: function (a) {
        a.hide('ll22-il-q'); a.rm('ll22-il-m4', 'glow');
        ilBar(a, 'tb', IL_TEST[0]); a.later(400, function () { ilBar(a, 'tm', IL_TEST[1]); });
        mood(a, 'll22-il-mina', 'hap'); talk(a, 'll22-il-bm', '“The mixed practice paid off!”');
      }, wait: 3600 },
      { line: ilAt('# Fluency is not learning', '- Easy practice can fool', 'Desirable difficulties'), say: 'Easy practice can <b>fool</b> you. Blocked fell ' + IL_DROP + ' points from practice to test; mixed held up. Bjork calls helpful struggle a “desirable difficulty”.', run: function (a) {
        only(a, IL_PANELS, 'll22-il-p1'); mood(a, 'll22-il-mina', null);
        talk(a, 'll22-il-bm', '“Feeling fluent is not the same as knowing it.”');
      }, wait: 3800 },
      { line: ilAt('# Add variety too', '- Change numbers', '- Practise in different'), say: 'Add <b>variety</b> too: change the numbers, the wording and the setting, so the skill does not depend on one way of asking.', run: function (a) {
        only(a, IL_PANELS, 'll22-il-p2'); talk(a, 'll22-il-bm', '“Same idea, many faces.”');
      }, wait: 3200 },
      { line: ilAt('# When to block', '- Brand-new skill', '- Then mix it', '- Mix kinds that look alike'), say: 'For a <b>brand-new</b> skill, a short block first is fine. Then mix it with older topics, especially kinds that look alike.', run: function (a) {
        only(a, IL_PANELS, 'll22-il-p3'); mood(a, 'll22-il-mina', 'hap');
        talk(a, 'll22-il-bm', '“Learn it a little, then shuffle it in.”');
      }, wait: 3400 },
      { say: 'Mix it up: practice feels <b>harder</b>, but learning lasts <b>longer</b>.', run: function (a) {
        a.show('ll22-il-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Deliberate Practice ======================= */
  var dpCode = [
    '# Deliberate Practice',
    '(K. Anders Ericsson: how experts really improve)',
    'Not just more hours: better hours',
    '',
    '# Naive practice',
    '- Play it top to bottom, again and again',
    '- The same mistakes repeat',
    '- Progress stalls: a plateau',
    '',
    '# 1. Find the weak spot',
    '- Measure: where do mistakes happen?',
    '- Bars 9–12 hold most of them',
    '',
    '# 2. Set a specific goal',
    '- “Bars 9–12, clean 3 times in a row, at 60% speed”',
    '',
    '# 3. Stay in the stretch zone',
    '- Comfort: easy, little growth',
    '- Stretch: hard but doable',
    '- Panic: too hard to learn from',
    '',
    '# 4. Get fast feedback',
    '- Teacher, recording, metronome, answer key',
    '',
    '# 5. Repeat, then put it back together',
    '- Raise the speed step by step',
    '- Play the whole piece again',
    '',
    '# Quality over quantity',
    '- Full focus is tiring: short sessions, breaks',
    '- Rest and sleep help it stick'
  ];
  var dpAt = finder(dpCode, 'deliberate-practice');
  /* mistakes per bar in one full run, before and after; naive runs; focused sessions [tempo %, mistakes in bars 9–12] */
  var DP_ERR = [0, 0, 1, 0, 0, 1, 0, 0, 3, 4, 3, 2, 0, 1, 0, 0];
  var DP_AFTER = [0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0];
  var DP_NAIVE = [15, 14, 15, 13, 14];
  var DP_FOCUS = [[60, 6], [70, 4], [80, 3], [90, 2], [100, 1]];
  var DP_HARD = [8, 9, 10, 11];
  var dpHard = function (arr) { return sum(DP_HARD.map(function (k) { return arr[k]; })); };
  var DP_TOTAL = sum(DP_ERR), DP_HARD_N = dpHard(DP_ERR), DP_PCT = Math.round(DP_HARD_N / DP_TOTAL * 100);
  var DP_BEFORE = DP_NAIVE[DP_NAIVE.length - 1], DP_FINAL = sum(DP_AFTER);
  var DP_CUT = Math.round((DP_BEFORE - DP_FINAL) / DP_BEFORE * 100);
  if (DP_ERR.length !== 16 || DP_AFTER.length !== 16 || DP_TOTAL !== DP_NAIVE[0] || DP_HARD_N !== 12 || DP_PCT !== 80 ||
      dpHard(DP_AFTER) !== DP_FOCUS[DP_FOCUS.length - 1][1] || DP_FINAL !== 4 || DP_CUT !== 71 || DP_FOCUS[0][0] !== 60) throw new Error('deliberate-practice: data');
  var DP_BASE = 252, DP_PX = 4;
  var dpCx = function (k) { return 62 + k * 82; };
  var heat = function (v) { return v === 0 ? '' : v === 1 ? 'amber' : 'red'; };
  var dpStrip = function (a, arr) {
    arr.forEach(function (v, k) { a.text('ll22-dp-e' + k, v ? String(v) : ''); tone(a, 'll22-dp-s' + k, heat(v)); });
  };
  var dpClear = function (a) { range(16).forEach(function (k) { a.text('ll22-dp-e' + k, ''); tone(a, 'll22-dp-s' + k, null); }); };
  var dpCols = function (a, vals, labels, t, px) {
    vals.forEach(function (v, k) {
      a.later(150 * k, function () {
        var id = 'll22-dp-c' + k;
        a.show(id + ' ll22-dp-l' + k); tone(a, id, t);
        a.move(id, dpCx(k), DP_BASE - v * px); a.css(id, 'height', (v * px) + 'px');
        a.text(id, '<b>' + v + '</b>'); a.text('ll22-dp-l' + k, labels[k]);
      });
    });
  };
  var DP_PANELS = ['ll22-dp-goal', 'll22-dp-zone', 'll22-dp-fb', 'll22-dp-res', 'll22-dp-rest'];
  var DP_RULES = ['find the weak spot', 'set a specific goal', 'stay in the stretch zone', 'get fast feedback', 'repeat, then rebuild'];
  var dpRule = function (a, n) { range(5).forEach(function (k) { if (k < n) a.show('ll22-dp-r' + k); a.rm('ll22-dp-r' + k, 'll22-on'); }); if (n) a.add('ll22-dp-r' + (n - 1), 'll22-on'); };
  S.push({
    level: 'mid', id: 'deliberate-practice', title: 'Deliberate Practice', pillar: 'Practice design', file: 'deliberate-practice.md',
    tag: 'Experts improve by practising the <b>hard parts</b> on purpose, with a clear goal and fast feedback, not just by putting in hours.',
    code: dpCode.join('\n'),
    html:
      I('ll22-dp-lbl', 20, 14, '<b>Kai’s piano piece</b><small>16 bars · colour = mistakes in one run</small>', { w: 450, cls: 'll22-rowl hidden' }) +
      range(16).map(function (k) {
        return I('ll22-dp-s' + k, 20 + k * 28, 58, '<small>' + (k + 1) + '</small><b id="ll22-dp-e' + k + '"></b>', { w: 26, h: 42, cls: 'll22-cell hidden' });
      }).join('') +
      I('ll22-dp-br', 20 + 8 * 28 - 4, 53, '', { w: 4 * 28 + 4, h: 52, cls: 'll22-bracket red hidden' }) +
      I('ll22-dp-brt', 20 + 8 * 28 - 30, 110, DP_HARD_N + ' of ' + DP_TOTAL + ' mistakes · ' + DP_PCT + '%', { cls: 'll22-tag red hidden' }) +
      I('ll22-dp-chart', 20, 140, '<div class="hd" id="ll22-dp-ct">mistakes per full run</div>', { w: 450, h: 140, cls: 'card gray hidden' }) +
      range(5).map(function (k) {
        return I('ll22-dp-c' + k, dpCx(k), DP_BASE, '', { w: 40, h: 0, cls: 'll22-col gray hidden' }) +
          I('ll22-dp-l' + k, dpCx(k) - 20, DP_BASE + 4, '', { w: 80, cls: 'll22-coll hidden' });
      }).join('') +
      I('ll22-dp-plat', 330, 150, 'plateau', { cls: 'll22-tag gray hidden' }) +
      fig('ll22-dp-kai', 30, 292, 'Kai', 'learner', 'green hidden') +
      bub('ll22-dp-bk', 110, 300, 330, 'lf', 'green') +
      I('ll22-dp-rules', 490, 46, '<div class="hd">deliberate practice</div>' + DP_RULES.map(function (r, k) {
        return '<div class="ll22-rule hidden" id="ll22-dp-r' + k + '"><i>' + (k + 1) + '</i><span>' + r + '</span></div>';
      }).join(''), { w: 290, cls: 'card green hidden' }) +
      I('ll22-dp-goal', 490, 270, '<div class="hd">a specific goal</div>' +
        '<div class="ll22-xrow red">✗ “practise more”</div>' +
        '<div class="ll22-xrow green">✓ bars 9–12 · 3 clean runs · ' + DP_FOCUS[0][0] + '% speed</div>', { w: 290, cls: 'card blue hidden' }) +
      I('ll22-dp-zone', 490, 270, '<div class="hd">three zones</div><div class="ll22-zones">' +
        '<div class="green"><b>comfort</b><span>bars 1–8, full speed</span></div>' +
        '<div class="amber ll22-on"><b>stretch</b><span>bars 9–12 at ' + DP_FOCUS[0][0] + '%</span></div>' +
        '<div class="red"><b>panic</b><span>bars 9–12, full speed</span></div></div>', { w: 290, cls: 'card amber hidden' }) +
      I('ll22-dp-fb', 490, 270, '<div class="hd">fast feedback</div><div class="ll22-chips">' +
        '<span class="chip purple">teacher</span><span class="chip purple">recording</span>' +
        '<span class="chip purple">metronome</span><span class="chip purple">answer key</span></div>', { w: 290, cls: 'card purple hidden' }) +
      I('ll22-dp-res', 490, 270, '<div class="hd">whole piece, full speed</div>' +
        '<div class="ll22-big"><span class="ll22-neg">' + DP_BEFORE + '</span><b>→</b><span class="ll22-pos">' + DP_FINAL + '</span><small>mistakes · −' + DP_CUT + '%</small></div>',
        { w: 290, cls: 'card green hidden' }) +
      I('ll22-dp-rest', 490, 270, '<div class="hd">quality over quantity</div><div class="ll22-chips">' +
        '<span class="chip blue">short, focused sessions</span><span class="chip blue">breaks</span>' +
        '<span class="chip blue">sleep</span><span class="chip blue">come back tomorrow</span></div>', { w: 290, cls: 'card blue hidden' }) +
      moral('ll22-dp-moral', 'Practise the hard part, on purpose, with feedback'),
    steps: [
      { line: dpAt('# Deliberate Practice', '(K. Anders Ericsson', 'Not just more hours'), say: 'Kai is learning a 16-bar piano piece. Research by <b>Anders Ericsson</b> shows experts get better through <b>how</b> they practise, not just how long.', run: function (a) {
        a.show('ll22-dp-lbl ll22-dp-kai ' + ids('ll22-dp-s', 16)); dpClear(a);
        talk(a, 'll22-dp-bk', '“I’ll just practise an hour a day!”');
      }, wait: 3400 },
      { line: dpAt('# Naive practice', '- Play it top to bottom', '- The same mistakes', '- Progress stalls'), say: 'Kai plays the whole piece top to bottom, again and again. The <b>same mistakes</b> repeat and progress stalls: a plateau.', run: function (a) {
        a.show('ll22-dp-chart'); a.set('ll22-dp-ct', 'mistakes per full run');
        dpStrip(a, DP_ERR); dpCols(a, DP_NAIVE, range(5).map(function (k) { return 'run ' + (k + 1); }), 'gray', DP_PX);
        a.later(800, function () { a.show('ll22-dp-plat'); });
        mood(a, 'll22-dp-kai', 'sad'); talk(a, 'll22-dp-bk', '“Five runs… still ' + DP_BEFORE + ' mistakes.”');
      }, wait: 3800 },
      { line: dpAt('# 1. Find the weak spot', '- Measure', '- Bars 9–12 hold'), say: 'Rule 1: <b>measure</b> where the mistakes happen. Bars 9–12 hold ' + DP_HARD_N + ' of ' + DP_TOTAL + ' mistakes (' + DP_PCT + '%).', run: function (a) {
        a.show('ll22-dp-br ll22-dp-brt ll22-dp-rules'); a.flash('ll22-dp-br'); dpRule(a, 1); mood(a, 'll22-dp-kai', null);
        talk(a, 'll22-dp-bk', '“So the problem is bars 9 to 12.”');
      }, wait: 3400 },
      { line: dpAt('# 2. Set a specific goal', 'clean 3 times'), say: 'Rule 2: a <b>specific</b> goal. Not “practise more”, but “bars 9–12, clean 3 times in a row, at 60% speed”.', run: function (a) {
        dpRule(a, 2); only(a, DP_PANELS, 'll22-dp-goal');
        talk(a, 'll22-dp-bk', '“Clear target: I’ll know when I’ve hit it.”');
      }, wait: 3400 },
      { line: dpAt('# 3. Stay in the stretch zone', '- Comfort:', '- Stretch:', '- Panic:'), say: 'Rule 3: practise in the <b>stretch</b> zone. Easy bars teach little; hard bars at full speed are panic. Hard bars, slowed down, are just right.', run: function (a) {
        dpRule(a, 3); only(a, DP_PANELS, 'll22-dp-zone');
        talk(a, 'll22-dp-bk', '“Slow enough to get it right, hard enough to grow.”');
      }, wait: 3800 },
      { line: dpAt('# 4. Get fast feedback', '- Teacher, recording'), say: 'Rule 4: <b>fast feedback</b>. A teacher, a recording or a metronome shows exactly what went wrong, right away.', run: function (a) {
        dpRule(a, 4); only(a, DP_PANELS, 'll22-dp-fb');
        talk(a, 'll22-dp-bk', '“The recording shows I rush bar 10.”');
      }, wait: 3400 },
      { line: dpAt('# 5. Repeat, then put', '- Raise the speed'), say: 'Rule 5: repeat the hard part and <b>raise the speed</b> step by step. Mistakes in bars 9–12 fall from ' + DP_FOCUS[0][1] + ' to ' + DP_FOCUS[4][1] + '.', run: function (a) {
        dpRule(a, 5); only(a, DP_PANELS, null); a.hide('ll22-dp-plat ll22-dp-fb');
        a.set('ll22-dp-ct', 'mistakes in bars 9–12 · per session');
        dpCols(a, DP_FOCUS.map(function (f) { return f[1]; }), DP_FOCUS.map(function (f) { return f[0] + '% speed'; }), 'green', DP_PX * 2.5);
        mood(a, 'll22-dp-kai', 'hap'); talk(a, 'll22-dp-bk', '“Faster each day, still clean.”');
      }, wait: 3800 },
      { line: dpAt('- Play the whole piece again'), say: 'Then he <b>puts it back together</b> and plays the whole piece at full speed: ' + DP_FINAL + ' mistakes instead of ' + DP_BEFORE + '.', run: function (a) {
        a.hide('ll22-dp-br ll22-dp-brt'); dpStrip(a, DP_AFTER); only(a, DP_PANELS, 'll22-dp-res');
        talk(a, 'll22-dp-bk', '“Whole piece: only ' + DP_FINAL + ' mistakes!”');
      }, wait: 3600 },
      { line: dpAt('# Quality over quantity', '- Full focus is tiring', '- Rest and sleep'), say: 'Full focus is <b>tiring</b>. Short sessions with breaks, plus rest and sleep, beat long distracted hours.', run: function (a) {
        only(a, DP_PANELS, 'll22-dp-rest'); talk(a, 'll22-dp-bk', '“Better hours, not just more hours.”');
      }, wait: 3400 },
      { say: 'Practise the <b>hard part</b>, on purpose, with <b>feedback</b>.', run: function (a) {
        a.show('ll22-dp-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Chunking & Mental Models ======================= */
  var chCode = [
    '# Chunking & Mental Models',
    'Working memory is small: about 4 chunks',
    '(Cowan, 2001; Miller’s “7 ± 2” was an early estimate)',
    '',
    '# Raw letters overflow',
    'S U N C A T D O G R E D',
    '- 12 separate items: most fall out',
    '',
    '# Group them into chunks',
    'SUN · CAT · DOG · RED',
    '- Same 12 letters, only 4 chunks',
    '',
    '# Kanji are chunks too',
    '語 = 言 + 五 + 口 (14 strokes → 3 parts)',
    '休 = 亻 person + 木 tree: “rest”',
    '- A story glues the parts together',
    '',
    '# Experts see chunks',
    '- Chess masters recall real positions well',
    '- Random boards: little better than novices',
    '- (Chase & Simon, 1973)',
    '',
    '# Build a chunk',
    '1. Focus on one idea',
    '2. Understand the core: why it works',
    '3. Practise it in context: when to use it',
    '',
    '# Link chunks into a mental model',
    '氵 = water → 海 sea · 泳 swim · 池 pond',
    '- A model lets you guess new things'
  ];
  var chAt = finder(chCode, 'chunking');
  var CH_SLOTS = 4, CH_LET = 'SUNCATDOGRED', CH_WORDS = ['SUN', 'CAT', 'DOG', 'RED'];
  var CH_GO = [['言', 7], ['五', 4], ['口', 3]], CH_REST = [['亻', 2, 'person'], ['木', 4, 'tree']];
  /* approximate pieces recalled after a 5-second look (pattern after Chase & Simon, 1973) */
  var CH_CHESS = [['master · real game', 16, 'green'], ['novice · real game', 4, 'gray'], ['master · random', 3, 'green'], ['novice · random', 3, 'gray']];
  var chStrokes = function (p) { return sum(p.map(function (x) { return x[1]; })); };
  if (CH_LET.length !== 12 || CH_WORDS.join('') !== CH_LET || CH_WORDS.length > CH_SLOTS ||
      chStrokes(CH_GO) !== 14 || chStrokes(CH_REST) !== 6 || CH_CHESS[0][1] !== 4 * CH_CHESS[1][1]) throw new Error('chunking: data');
  var CH_DROP = CH_LET.length - CH_SLOTS;
  var slotX = function (k) { return 24 + k * 112; };
  var letX = function (k) { return 24 + k * 37; };
  var grpX = function (k) { return slotX(Math.floor(k / 3)) + 1 + (k % 3) * 34; };
  var chSlots = function (a, arr, t) {
    range(CH_SLOTS).forEach(function (k) { var v = arr[k] || ''; a.text('ll22-ch-s' + k, v); tone(a, 'll22-ch-s' + k, v ? t : null); });
  };
  var CH_PANELS = ['ll22-ch-cnt', 'll22-ch-kan', 'll22-ch-chess', 'll22-ch-build', 'll22-ch-model'];
  var kanRow = function (id, big, parts, note) {
    return '<div class="ll22-kan" id="' + id + '"><b class="ll22-jp">' + big + '</b><span>=</span>' +
      parts.map(function (p) { return '<i class="ll22-jp">' + p[0] + '</i>'; }).join('<span>+</span>') +
      '<small>' + note + '</small></div>';
  };
  S.push({
    level: 'mid', id: 'chunking', title: 'Chunking & Mental Models', pillar: 'Memory', file: 'chunking.md',
    tag: 'Working memory holds only a few items. Grouping them into meaningful <b>chunks</b>, and linking chunks into <b>models</b>, lets you hold far more.',
    code: chCode.join('\n'),
    html:
      I('ll22-ch-lbl', 24, 14, '<b>Working memory</b><small>about ' + CH_SLOTS + ' slots</small>', { w: 440, cls: 'll22-rowl hidden' }) +
      range(CH_SLOTS).map(function (k) { return I('ll22-ch-s' + k, slotX(k), 46, '', { w: 100, h: 62, cls: 'll22-slot hidden' }); }).join('') +
      I('ll22-ch-inl', 24, 126, '<b>Incoming</b><small>to remember</small>', { w: 440, cls: 'll22-rowl hidden' }) +
      CH_LET.split('').map(function (c, k) { return I('ll22-ch-t' + k, letX(k), 152, '<b>' + c + '</b>', { w: 30, h: 36, cls: 'll22-tile gray hidden' }); }).join('') +
      I('ll22-ch-drop', 200, 196, CH_DROP + ' dropped', { cls: 'll22-tag red hidden' }) +
      I('ll22-ch-big', 24, 136, '', { w: 440, cls: 'll22-bigk hidden' }) +
      fig('ll22-ch-aki', 30, 288, 'Aki', 'JLPT learner', 'purple hidden') +
      bub('ll22-ch-ba', 110, 296, 340, 'lf', 'purple') +
      I('ll22-ch-cnt', 490, 46, '<div class="hd">same letters, fewer items</div>' +
        '<div class="ll22-flow red" id="ll22-ch-c0"><i>raw</i><span>' + CH_LET.length + ' items → ' + CH_DROP + ' lost</span></div>' +
        '<div class="ll22-flow green hidden" id="ll22-ch-c1"><i>chunked</i><span>' + CH_WORDS.length + ' chunks → all fit ✓</span></div>',
        { w: 290, cls: 'card blue hidden' }) +
      I('ll22-ch-kan', 490, 46, '<div class="hd">kanji as chunks</div>' +
        kanRow('ll22-ch-k0', '語', CH_GO, chStrokes(CH_GO) + ' strokes → ' + CH_GO.length + ' parts · “language”') +
        kanRow('ll22-ch-k1', '休', CH_REST, 'person + tree → “rest”'),
        { w: 290, cls: 'card purple hidden' }) +
      I('ll22-ch-chess', 490, 46, '<div class="hd">chess pieces recalled</div><div class="ll22-sub">after a 5-second look (approx.)</div>' +
        CH_CHESS.map(function (c, k) {
          return '<div class="ll22-brow ' + c[2] + '"><i>' + c[0] + '</i><span class="ll22-track"><span class="ll22-fill" id="ll22-ch-f' + k + '"></span></span><b>' + c[1] + '</b></div>';
        }).join(''), { w: 290, cls: 'card green hidden' }) +
      I('ll22-ch-build', 490, 46, '<div class="hd">build a chunk</div>' +
        ['focus on one idea', 'understand why it works', 'practise it in context', 'recall it later'].map(function (r, k) {
          return '<div class="ll22-rule"><i>' + (k + 1) + '</i><span>' + r + '</span></div>';
        }).join(''), { w: 290, cls: 'card amber hidden' }) +
      I('ll22-ch-model', 490, 46, '<div class="hd">a tiny mental model</div>' +
        '<div class="ll22-root"><b class="ll22-jp">氵</b><small>water</small></div>' +
        '<div class="ll22-kids">' + [['海', 'sea'], ['泳', 'swim'], ['池', 'pond']].map(function (k) {
          return '<div><b class="ll22-jp">' + k[0] + '</b><small>' + k[1] + '</small></div>';
        }).join('') + '</div>' +
        '<div class="ll22-guess hidden" id="ll22-ch-g"><b class="ll22-jp">湖</b><span>new! has 氵 → water… <b>lake</b> ✓</span></div>',
        { w: 290, cls: 'card blue hidden' }) +
      moral('ll22-ch-moral', 'Group it, give it meaning, connect it'),
    steps: [
      { line: chAt('# Chunking', 'Working memory is small', '(Cowan'), say: '<b>Working memory</b>, the mind’s workbench, is small: it holds only about ' + CH_SLOTS + ' chunks at once.', run: function (a) {
        a.show('ll22-ch-lbl ll22-ch-aki ' + ids('ll22-ch-s', CH_SLOTS)); chSlots(a, [], null);
        talk(a, 'll22-ch-ba', '“Only four slots? That’s not much.”');
      }, wait: 3200 },
      { line: chAt('# Raw letters overflow', 'S U N C A T', '- 12 separate items'), say: 'Aki tries to hold 12 <b>separate</b> letters. The first four fit; the other ' + CH_DROP + ' fall out.', run: function (a) {
        a.show('ll22-ch-inl');
        range(12).forEach(function (k) {
          a.later(60 * k, function () { a.show('ll22-ch-t' + k); a.move('ll22-ch-t' + k, letX(k), 152); tone(a, 'll22-ch-t' + k, k < CH_SLOTS ? 'blue' : 'red'); if (k >= CH_SLOTS) a.add('ll22-ch-t' + k, 'll22-drop'); });
        });
        chSlots(a, CH_LET.slice(0, CH_SLOTS).split(''), 'blue');
        a.show('ll22-ch-drop'); only(a, CH_PANELS, 'll22-ch-cnt'); a.hide('ll22-ch-c1');
        mood(a, 'll22-ch-aki', 'sad'); talk(a, 'll22-ch-ba', '“S, U, N, C… what came next?”');
      }, wait: 3600 },
      { line: chAt('# Group them into chunks', 'SUN · CAT', '- Same 12 letters'), say: 'Now group the same letters into <b>words</b>: SUN, CAT, DOG, RED. 12 letters become ' + CH_WORDS.length + ' chunks, and they all fit.', run: function (a) {
        a.hide('ll22-ch-drop');
        range(12).forEach(function (k) { a.rm('ll22-ch-t' + k, 'll22-drop'); tone(a, 'll22-ch-t' + k, 'green'); a.move('ll22-ch-t' + k, grpX(k), 152); });
        chSlots(a, CH_WORDS, 'green'); a.show('ll22-ch-c1'); a.flash('ll22-ch-c1');
        mood(a, 'll22-ch-aki', 'hap'); talk(a, 'll22-ch-ba', '“SUN CAT DOG RED. Easy!”');
      }, wait: 3600 },
      { line: chAt('# Kanji are chunks too', '語 = 言'), say: 'Kanji work the same way. 語 has ' + chStrokes(CH_GO) + ' strokes, but once you know its parts it is just <b>' + CH_GO.length + ' chunks</b>: 言 + 五 + 口.', run: function (a) {
        a.hide('ll22-ch-inl ' + ids('ll22-ch-t', 12));
        a.show('ll22-ch-big'); a.text('ll22-ch-big', '<b class="ll22-jp">語</b><span>' + chStrokes(CH_GO) + ' strokes → ' + CH_GO.length + ' chunks</span>');
        chSlots(a, CH_GO.map(function (p) { return p[0]; }), 'purple');
        only(a, CH_PANELS, 'll22-ch-kan'); a.hide('ll22-ch-k1');
        mood(a, 'll22-ch-aki', null); talk(a, 'll22-ch-ba', '“' + chStrokes(CH_GO) + ' strokes? I only need ' + CH_GO.length + ' parts.”');
      }, wait: 3600 },
      { line: chAt('休 = 亻', '- A story glues'), say: 'A little <b>story</b> glues the parts: 休 is a person (亻) leaning on a tree (木), so it means “rest”.', run: function (a) {
        a.text('ll22-ch-big', '<b class="ll22-jp">休</b><span>' + chStrokes(CH_REST) + ' strokes → ' + CH_REST.length + ' chunks + a story</span>');
        chSlots(a, CH_REST.map(function (p) { return p[0] + '<small>' + p[2] + '</small>'; }), 'purple');
        a.show('ll22-ch-k1'); a.flash('ll22-ch-k1');
        mood(a, 'll22-ch-aki', 'hap'); talk(a, 'll22-ch-ba', '“A person resting by a tree. I won’t forget that.”');
      }, wait: 3600 },
      { line: chAt('# Experts see chunks', '- Chess masters', '- Random boards', '(Chase & Simon'), say: 'Chess masters recall <b>real</b> game positions far better than novices, but on <b>random</b> boards the gap almost vanishes. Their memory is not bigger; their chunks are.', run: function (a) {
        a.hide('ll22-ch-big'); chSlots(a, [], null);
        only(a, CH_PANELS, 'll22-ch-chess');
        CH_CHESS.forEach(function (c, k) { a.later(200 * k, function () { a.css('ll22-ch-f' + k, 'width', (c[1] / 20 * 100) + '%'); }); });
        mood(a, 'll22-ch-aki', null); talk(a, 'll22-ch-ba', '“Experts don’t have more slots, they have bigger chunks.”');
      }, wait: 4000 },
      { line: chAt('# Build a chunk', '1. Focus', '2. Understand', '3. Practise it in context'), say: 'To build a chunk: <b>focus</b> on one idea, <b>understand</b> why it works, then <b>practise</b> it in context. Recall it later so it stays.', run: function (a) {
        only(a, CH_PANELS, 'll22-ch-build'); talk(a, 'll22-ch-ba', '“Focus, understand, use it, recall it.”');
      }, wait: 3600 },
      { line: chAt('# Link chunks into', '氵 = water', '- A model lets you guess'), say: 'Link chunks into a <b>mental model</b>. Knowing 氵 means water explains 海, 泳 and 池, and lets Aki <b>guess</b> a new kanji: 湖, lake.', run: function (a) {
        only(a, CH_PANELS, 'll22-ch-model'); chSlots(a, ['氵<small>water</small>'], 'blue');
        a.later(900, function () { a.show('ll22-ch-g'); a.flash('ll22-ch-g'); });
        mood(a, 'll22-ch-aki', 'hap'); talk(a, 'll22-ch-ba', '“湖 has 氵… so it’s about water. Lake?”');
      }, wait: 4000 },
      { say: 'Group it, give it <b>meaning</b>, connect it.', run: function (a) {
        a.show('ll22-ch-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'interleaving': {
      facts: [
        ['Blocked practice', 'all problems of one kind, then the next kind (AAA BBB CCC)'],
        ['Interleaved practice', 'kinds mixed in one session (ABC BAC…), so you must first spot which kind each one is'],
        ['Discrimination', 'the main benefit: learning <b>which</b> method fits, not only how to run it'],
        ['Evidence', 'classroom maths studies (e.g. Rohrer &amp; Taylor, 2007) and art-style studies (Kornell &amp; Bjork, 2008) found mixed practice beat blocked on later tests'],
        ['Desirable difficulty', 'Robert Bjork’s term for struggle during practice that improves long-term learning'],
        ['Varied practice', 'changing numbers, wording, setting or format so the skill transfers to new situations']
      ],
      pitfalls: [
        'Judging a method by how smooth practice feels.',
        'Mixing in a topic you have never seen: learn the basics first.',
        'Mixing unrelated subjects only; the biggest gain comes from kinds that are easy to confuse.',
        'Giving up when scores drop during mixed practice: that drop is expected.'
      ],
      uses: [
        'Maths and physics problem sets: shuffle chapters together.',
        'Language study: mix grammar points that look alike (e.g. は vs が, に vs で).',
        'Sport and music: vary shots, distances, tempos and pieces.',
        'Coding: mix kata on different patterns instead of ten of the same.'
      ],
      interview: [
        { q: 'Why does interleaving often feel worse but work better?', a: 'Each problem makes you retrieve and choose the right method, which is effortful and lowers practice scores. That effort builds the skill of telling problem types apart, which shows up on later, mixed tests.' },
        { q: 'When would you still use blocked practice?', a: 'When a skill is brand new: a short block helps you get the basic steps. Then move quickly to mixing it with older material.' }
      ]
    },
    'deliberate-practice': {
      facts: [
        ['Deliberate practice', 'K. Anders Ericsson’s term: focused practice on specific weaknesses, at the edge of ability, with feedback, usually designed by a teacher or coach'],
        ['Purposeful practice', 'the same idea without a coach: specific goals, focus, feedback, leaving the comfort zone (Ericsson &amp; Pool, <i>Peak</i>, 2016)'],
        ['Plateau', 'when repeating what you can already do stops producing gains'],
        ['Stretch zone', 'hard but doable; comfort teaches little, panic overwhelms'],
        ['Limits', 'in Ericsson’s 1993 study of violinists, even top students rarely did more than about 4 hours of deliberate practice a day'],
        ['“10,000 hours”', 'a popular simplification: the hours vary a lot by field and person, and the quality of practice matters most']
      ],
      pitfalls: [
        'Counting hours instead of measuring progress.',
        'Always playing the parts you already enjoy and can do.',
        'Practising too fast and repeating mistakes until they stick.',
        'No feedback: you cannot fix what you cannot see.',
        'Grinding when exhausted; focus drops and errors creep in.'
      ],
      uses: [
        'Music and sport: isolate hard passages or moves and slow them down.',
        'Languages: shadow one tricky sentence until it is smooth.',
        'Presentations: record a run-through and fix the weakest minute.',
        'Coding: redo a kata focusing on one skill, and compare with a model solution.'
      ],
      interview: [
        { q: 'How is deliberate practice different from just practising more?', a: 'It targets a specific weakness with a clear, measurable goal, stays just beyond current ability, uses fast feedback, and repeats with full focus. More hours of comfortable repetition often lead to a plateau.' },
        { q: 'You have 30 minutes a day to improve your typing. How would you use them?', a: 'Measure first (speed, accuracy, which keys or words fail). Drill the worst letter pairs slowly for accuracy, check with the tool’s feedback, raise speed gradually, then finish with a short full test to track progress.' }
      ]
    },
    'chunking': {
      facts: [
        ['Working memory', 'the small mental workspace for what you are thinking about right now'],
        ['Capacity', 'about 4 chunks for most adults (Cowan, 2001); George Miller’s 1956 “7 ± 2” was an earlier estimate'],
        ['Chunk', 'a group of items bound by meaning that is used as one unit, like a word, a kanji radical or a chess pattern'],
        ['Chase &amp; Simon (1973)', 'chess masters recalled real positions far better than beginners; on random boards their advantage almost disappeared'],
        ['Mental model', 'a connected set of chunks that explains how something works and lets you predict new cases'],
        ['Long-term memory', 'chunks are stored there; working memory just holds a “pointer” to each']
      ],
      pitfalls: [
        'Memorising pieces without understanding: they do not bind into chunks.',
        'Thinking you have a chunk after reading once; test yourself to be sure.',
        'Overloading working memory: long lists, many new terms at once.',
        'Trusting one mental model for everything; models are maps, not the territory.'
      ],
      uses: [
        'Kanji: learn radicals and their meanings, then whole characters as parts + a story.',
        'Phone numbers and codes: split into groups (090-1234-5678).',
        'Programming: learn patterns (loop over a list, filter, map) as single units.',
        'Teaching: present 3–4 ideas at a time and link each to something known.'
      ],
      interview: [
        { q: 'Why can experts handle so much more information than beginners?', a: 'Not because of bigger working memory. They have many large, meaningful chunks in long-term memory, so a complex situation fits in a few slots.' },
        { q: 'How would you help a new teammate learn a large codebase faster?', a: 'Give them a mental model first (main parts and how data flows), then chunk by area, explain the why behind key patterns, and let them practise with small tasks in each area.' }
      ]
    }
  });
})();
