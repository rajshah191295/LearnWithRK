/* Public Speaking track: Intermediate lessons (level 'mid'): pace, pause and emphasis; rehearsing without a
 * script; handling questions. Stage is 800 x 450 px. NOTES panel lines are looked up by fixed keys (N.at).
 * Every step paints its full end state (K.paint), so a deep link lands on the same picture as playback.
 * Every class and id starts with pbs (CSS: intermediate.css; shared kit in core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* fmt('{0} of {1}', a, b): whole sentences stay one string, so they translate as one */
  var fmt = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, i) { return g[+i + 1]; }); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  /* kit('pbs1a-'): it() places an item (hidden at first) and remembers its id; paint(a, 'x y') shows exactly x and y */
  var kit = function (pre) {
    var ids = [];
    var P = function (s) { return s.split(' ').filter(Boolean).map(function (x) { return pre + x; }); };
    return {
      it: function (id, x, y, html, o) { o = o || {}; ids.push(pre + id); o.cls = (o.cls || '') + ' hidden'; return I(pre + id, x, y, html, o); },
      P: function (s) { return P(s).join(' '); },
      paint: function (a, shown) {
        var on = P(shown);
        var off = ids.filter(function (id) { return on.indexOf(id) < 0; });
        if (off.length) a.hide(off.join(' '));
        if (on.length) a.show(on.join(' '));
      }
    };
  };
  var moralHtml = function (text) { return '<span>' + text + '</span>'; };
  /* a small person: body, head, eyes and three mouths (ok / happy / sad) */
  var FIG = '<svg class="pbs-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pbs-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/><circle class="pbs-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pbs-eye" cx="27" cy="18.5" r="1.8"/><circle class="pbs-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pbs-mo pbs-mo-ok" d="M27 26.5 L37 26.5"/><path class="pbs-mo pbs-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pbs-mo pbs-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var figHtml = function (name, role) { return FIG + '<b>' + name + '</b><small>' + role + '</small>'; };
  var mood = function (a, id, m) { a.rm(id, 'pbs-hap pbs-sad'); if (m) a.add(id, 'pbs-' + m); };

  var S = [];

  /* ======================= 1. Your Voice: Pace, Pause, Emphasis ======================= */
  (function () {
    var K = kit('pbs2a-'), it = K.it;
    var N = notes('voice-pace', [
      ['h', '# Your Voice: Pace, Pause, Emphasis'],
      ['h1', 'Your voice carries the meaning, not only the words'],
      ['', ''],
      ['pa', '# Pace'],
      ['pa1', '- Nerves push you to rush'],
      ['pa2', '- Aim for about 130–150 words a minute'],
      ['', ''],
      ['pu', '# Pause'],
      ['pu1', '- Pause before and after the key line'],
      ['pu2', '- A pause feels longer to you than to them'],
      ['pu3', '- Swap “um” for a silent pause'],
      ['', ''],
      ['em', '# Emphasis'],
      ['em1', '- Stress the word that carries the meaning'],
      ['em2', '- Same sentence, new stress, new message'],
      ['', ''],
      ['vo', '# Volume and pitch'],
      ['vo1', '- Speak to the back row, not the front'],
      ['vo2', '- Let the pitch fall at the end of a statement'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Slow down, pause on purpose, stress the key word']
    ]);
    var WORDS = 630, SLOT = 300, RUSH = 180, PLAN = 140, PAUSES = 15, PAUSE_S = 2, BAR_S = 10;
    var secs = function (wpm) { return WORDS / wpm * 60; };
    var T_RUSH = secs(RUSH), T_PLAN = secs(PLAN), T_FULL = T_PLAN + PAUSES * PAUSE_S, NB = SLOT / BAR_S;
    var GAPS = [8, 17, 25];   // bars that become pauses (3 bars x 10 s = the 15 pauses of 2 s)
    if (T_RUSH !== 210 || T_PLAN !== 270 || T_FULL !== SLOT || NB !== 30 || GAPS.length * BAR_S !== PAUSES * PAUSE_S) throw new Error('voice-pace: data drifted');
    var H = [22, 34, 28, 40, 18, 30, 38, 26, 20, 36, 30, 24, 42, 28, 18, 32, 36, 22, 30, 40, 26, 34, 20, 38, 28, 24, 36, 30, 22, 32];
    var bars = '';
    for (var b = 0; b < NB; b++) bars += '<i id="pbs2a-b' + b + '" style="--h:' + H[b] + 'px"></i>';
    var WORDS_EM = ['We', 'cut the wait time by', 'half.'];   // stressed chunks: 0 (who) and 2 (how much)
    var html =
      it('ttl', 20, 10, fmt('Kenji · 5-minute project update · {0} words', WORDS), { cls: 'pbs-lab' }) +
      it('wv', 20, 34, '<div class="hd">His voice over time · one bar = 10 s</div><div class="pbs2a-wave">' + bars + '</div>' +
        '<div class="pbs2a-axis"><span>0</span><span>' + fmt('{0} s', SLOT / 2) + '</span><span>' + fmt('{0} s', SLOT) + '</span></div>', { w: 760, cls: 'card gray' }) +
      it('pm', 20, 170, '<div class="hd">Pace</div><div class="pbs2a-big"><b id="pbs2a-wpm">0</b> words / min</div>' +
        '<div class="pbs2a-gauge"><span class="pbs2a-zone"></span><em id="pbs2a-ndl"></em></div>' +
        '<div class="pbs2a-ticks"><span>100</span><span>130–150</span><span>200</span></div>', { w: 240, cls: 'card blue' }) +
      it('tm', 20, 300, '', { w: 240, cls: 'pbs-box gray' }) +
      it('fl', 280, 170, '<div class="hd">Fillers → pauses</div><div class="pbs2a-say" id="pbs2a-say"></div>', { w: 500, cls: 'card amber' }) +
      it('em', 280, 170, '<div class="hd">Same words, different stress</div><div class="pbs2a-words">' +
        WORDS_EM.map(function (w, i) { return '<span id="pbs2a-w' + i + '">' + w + '</span>'; }).join(' ') + '</div>' +
        '<div class="pbs-cap" id="pbs2a-mean"></div>', { w: 500, cls: 'card purple' }) +
      it('vo', 280, 300, '<div class="hd">Volume: who can hear him?</div><div class="pbs2a-room"><i class="pbs2a-me"></i>' +
        '<span class="pbs2a-arc a1"></span><span class="pbs2a-arc a2"></span><span class="pbs2a-arc a3"></span>' +
        '<b class="r1">row 1</b><b class="r2">row 4</b><b class="r3">row 8</b></div>', { w: 500, cls: 'card green' }) +
      it('pt', 280, 300, '<div class="hd">Pitch at the end of a statement</div>' +
        '<div class="pbs-row bad"><span>↗ “…by half?”</span><b>sounds unsure</b></div>' +
        '<div class="pbs-row good"><span>↘ “…by half.”</span><b>sounds sure</b></div>', { w: 500, cls: 'card blue' }) +
      I('pbs2a-moral', 0, 398, moralHtml('Slow down, pause on purpose, stress the key word'), { w: 800, cls: 'moral hidden' });
    var allBars = function () { var o = []; for (var k = 0; k < NB; k++) o.push('pbs2a-b' + k); return o.join(' '); };
    /* wave(a, n, gaps): first n bars are speech, the bars in gaps are silent pauses */
    var wave = function (a, n, gaps) {
      a.rm(allBars(), 'pbs2a-on pbs2a-gap pbs2a-fast');
      for (var k = 0; k < n; k++) a.add('pbs2a-b' + k, gaps && gaps.indexOf(k) >= 0 ? 'pbs2a-gap' : 'pbs2a-on');
    };
    var pace = function (a, wpm) {
      a.text('pbs2a-wpm', String(wpm));
      a.css('pbs2a-ndl', 'left', wpm ? Math.round((wpm - 100) / 100 * 100) + '%' : '0%');
      tone(a, 'pbs2a-pm', wpm > 150 ? 'red' : wpm ? 'green' : 'blue');
    };
    var time = function (a, s, t) {
      a.text('pbs2a-tm', s === SLOT ? fmt('Talk time: <b>{0} s</b> of {1} s ✓', s, SLOT) :
        s ? fmt('Talk time: <b>{0} s</b> of {1} s · {2} s early', s, SLOT, SLOT - s) : fmt('Slot: <b>{0} s</b>', SLOT));
      tone(a, 'pbs2a-tm', t);
    };
    var stress = function (a, k, mean) {
      WORDS_EM.forEach(function (w, i) { a[i === k ? 'add' : 'rm']('pbs2a-w' + i, 'pbs2a-hit'); });
      a.text('pbs2a-mean', mean);
    };
    var UM = 'So, <s>um</s> the pilot <s>um</s> finished and, <s>uh</s> the wait time fell.';
    var PAUSED = 'So, <i>‖</i> the pilot finished. <i>‖</i> And the wait time fell.';
    S.push({
      level: 'mid', id: 'voice-pace', title: 'Your Voice: Pace, Pause, Emphasis', pillar: 'Voice', file: 'voice-pace.md',
      tag: 'How you say it changes what they hear: a steady <b>pace</b>, planned <b>pauses</b> and the right <b>stress</b> on the key word.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('Kenji has a {0}-minute slot and a {1}-word update. Each bar will show 10 seconds of his voice.', SLOT / 60, WORDS), run: function (a) {
          K.paint(a, 'ttl wv pm tm'); wave(a, 0); pace(a, 0); time(a, 0, 'gray');
        }, wait: 3600 },
        { line: N.at('pa', 'pa1'), say: fmt('Nervous, he races at <b>{0} words a minute</b>. He finishes in {1} s, {2} s early, and half the room missed the key numbers.', RUSH, T_RUSH, SLOT - T_RUSH), run: function (a) {
          K.paint(a, 'ttl wv pm tm'); wave(a, T_RUSH / BAR_S); a.add(allBars(), 'pbs2a-fast'); pace(a, RUSH); time(a, T_RUSH, 'red');
        }, wait: 4200 },
        { line: N.at('pa2'), say: fmt('He slows to <b>{0} words a minute</b>, an easy pace to follow. The same words now take {1} s.', PLAN, T_PLAN), run: function (a) {
          K.paint(a, 'ttl wv pm tm'); wave(a, T_PLAN / BAR_S); pace(a, PLAN); time(a, T_PLAN, 'amber');
        }, wait: 3800 },
        { line: N.at('pu', 'pu1', 'pu2'), say: fmt('Then he plans <b>{0} pauses</b> of {1} s, before and after each key line. They add {2} s and the talk fills the slot exactly.', PAUSES, PAUSE_S, PAUSES * PAUSE_S), run: function (a) {
          K.paint(a, 'ttl wv pm tm'); wave(a, NB, GAPS); pace(a, PLAN); time(a, T_FULL, 'green');
        }, wait: 4200 },
        { line: N.at('pu3'), say: 'His “um” and “uh” become <b>silent pauses</b>. To the room, a short silence sounds confident; a filler sounds unsure.', run: function (a) {
          K.paint(a, 'ttl wv pm tm fl'); wave(a, NB, GAPS); pace(a, PLAN); time(a, T_FULL, 'green');
          a.text('pbs2a-say', UM); a.later(1300, function () { a.set('pbs2a-say', PAUSED); });
        }, wait: 4200 },
        { line: N.at('em', 'em1'), say: 'Stress changes meaning. “<b>We</b> cut the wait time by half” says: our team did this, not someone else.', run: function (a) {
          K.paint(a, 'ttl wv pm tm em'); wave(a, NB, GAPS); pace(a, PLAN); time(a, T_FULL, 'green');
          stress(a, 0, '→ <b>who</b> did it: our team');
        }, wait: 4000 },
        { line: N.at('em2'), say: 'Stress “<b>half</b>” and the same sentence is about the size of the result. Choose the word that carries <b>your</b> message.', run: function (a) {
          K.paint(a, 'ttl wv pm tm em'); wave(a, NB, GAPS); pace(a, PLAN); time(a, T_FULL, 'green');
          stress(a, 2, '→ <b>how much</b>: the size of the result');
        }, wait: 4000 },
        { line: N.at('vo', 'vo1'), say: 'He speaks to the <b>back row</b>, not the first. If row 8 can hear him, everyone can.', run: function (a) {
          K.paint(a, 'ttl wv pm tm em vo'); wave(a, NB, GAPS); pace(a, PLAN); time(a, T_FULL, 'green');
          stress(a, 2, '→ <b>how much</b>: the size of the result'); a.flash('pbs2a-vo');
        }, wait: 3800 },
        { line: N.at('vo2'), say: 'A rising pitch at the end turns a fact into a question. He lets the pitch <b>fall</b> at the end, so the result sounds certain.', run: function (a) {
          K.paint(a, 'ttl wv pm tm em pt'); wave(a, NB, GAPS); pace(a, PLAN); time(a, T_FULL, 'green');
          stress(a, 2, '→ <b>how much</b>: the size of the result');
        }, wait: 4000 },
        { line: N.at('tk', 'tk1'), say: 'Same words, a better voice: slow down, <b>pause on purpose</b> and stress the word that matters.', run: function (a) {
          K.paint(a, 'ttl wv pm tm em pt moral'); wave(a, NB, GAPS); pace(a, PLAN); time(a, T_FULL, 'green');
          stress(a, 2, '→ <b>how much</b>: the size of the result');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Rehearsing Without a Script ======================= */
  (function () {
    var K = kit('pbs2b-'), it = K.it;
    var N = notes('rehearse', [
      ['h', '# Rehearsing Without a Script'],
      ['h1', 'Rehearse out loud, the way you will give it'],
      ['', ''],
      ['me', '# Don’t memorise every word'],
      ['me1', '- One forgotten word can stop you cold'],
      ['me2', '- Learn the first and last 30 seconds by heart'],
      ['me3', '- Key-word cards for the middle'],
      ['', ''],
      ['la', '# The rehearsal ladder'],
      ['la1', '- 1. Talk it through at your desk'],
      ['la2', '- 2. Aloud, standing, with a timer'],
      ['la3', '- 3. Record it and watch it once'],
      ['la4', '- 4. Give it to one honest listener'],
      ['', ''],
      ['fx', '# Fix with the timer'],
      ['fx1', '- Too long? Cut content, don’t speed up'],
      ['fx2', '- Finish a little under the slot'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Rehearse aloud, timed, then with a listener']
    ]);
    var SLOT = 360;
    var RUNS = [470, 405, 372, 352];
    var CUTS = [65, 33, 20];   // what each round of fixes removed (seconds)
    var ok = RUNS.every(function (r, i) { return !i || RUNS[i - 1] - r === CUTS[i - 1]; });
    if (!ok || RUNS[3] >= SLOT || SLOT - RUNS[3] !== 8 || RUNS[0] - RUNS[3] !== 118) throw new Error('rehearse: data drifted');
    var mmss = function (s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
    var SC = 300 / 500;   // px per second on the bars
    var LAD = ['1 · desk talk-through', '2 · aloud, standing, timer', '3 · recorded, watched once', '4 · one honest listener'];
    var rows = RUNS.map(function (r, i) {
      return '<div class="pbs2b-run" id="pbs2b-r' + i + '"><span>' + LAD[i] + '</span><i><em class="' + (r > SLOT ? 'red' : 'green') + '" style="width:' + Math.round(r * SC) + 'px"></em></i><b>' + mmss(r) + '</b></div>';
    }).join('');
    var lines = '';
    for (var l = 0; l < 10; l++) lines += '<i id="pbs2b-l' + l + '" style="width:' + [92, 80, 96, 70, 88, 94, 76, 90, 84, 66][l] + '%"></i>';
    var html =
      it('scr', 20, 40, '<div class="hd">Full script · 2 pages</div><div class="pbs2b-lines">' + lines + '</div>', { w: 210, cls: 'card gray' }) +
      it('frz', 140, 120, '…what came next?', { w: 140, cls: 'pbs-bub pbs-bl red' }) +
      it('kw', 20, 262, '<div class="hd">Key-word card</div><div class="pbs2b-kw"><span>1 · waiting times</span><span>2 · the pilot</span><span>3 · next month</span></div>', { w: 210, cls: 'card green' }) +
      it('ch', 260, 40, '<div class="hd">' + fmt('Run times vs the {0}-minute slot', SLOT / 60) + '</div><div class="pbs2b-runs">' + rows +
        '<span class="pbs2b-goal" style="left:calc(170px + ' + Math.round(SLOT * SC) + 'px)"></span></div>', { w: 520, cls: 'card blue' }) +
      it('fix', 260, 236, '', { w: 520, cls: 'pbs-box amber' }) +
      it('lis', 600, 300, figHtml('Tomo', 'listener'), { w: 64, cls: 'pbs-fig purple' }) +
      it('lq', 430, 296, 'What does SLA mean?', { w: 160, cls: 'pbs-bub pbs-br purple' }) +
      it('sum', 260, 300, '', { w: 320, cls: 'pbs-box green' }) +
      I('pbs2b-moral', 0, 398, moralHtml('Rehearse aloud, timed, then with a listener'), { w: 800, cls: 'moral hidden' });
    var runs = function (a, n) { for (var k = 0; k < RUNS.length; k++) a[k < n ? 'rm' : 'add']('pbs2b-r' + k, 'pbs-dim'); };
    var lineState = function (a, mode) {
      for (var k = 0; k < 10; k++) {
        a.rm('pbs2b-l' + k, 'pbs2b-hot pbs2b-lost pbs2b-mid');
        if (mode === 'freeze' && k === 5) a.add('pbs2b-l' + k, 'pbs2b-lost');
        if (mode === 'ends') a.add('pbs2b-l' + k, k < 2 || k > 7 ? 'pbs2b-hot' : 'pbs2b-mid');
      }
    };
    var fix = function (a, html, t) { a.text('pbs2b-fix', html); tone(a, 'pbs2b-fix', t); };
    S.push({
      level: 'mid', id: 'rehearse', title: 'Rehearsing Without a Script', pillar: 'Practice', file: 'rehearse.md',
      tag: 'Learn the <b>opening and close</b> by heart, use key words for the middle, and climb a <b>rehearsal ladder</b> with a timer.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('Mika has a <b>{0}-minute</b> slot at an industry meetup. She has written a full two-page script.', SLOT / 60), run: function (a) {
          K.paint(a, 'scr ch'); lineState(a, ''); runs(a, 0);
        }, wait: 3400 },
        { line: N.at('me', 'me1'), say: 'She tries to memorise it <b>word for word</b>. In line six one word slips, and the whole chain stops.', run: function (a) {
          K.paint(a, 'scr ch frz'); lineState(a, 'freeze'); runs(a, 0);
        }, wait: 3800 },
        { line: N.at('me2', 'me3'), say: 'New plan: the <b>first and last 30 seconds</b> by heart, where nerves are highest. The middle becomes three <b>key words</b>.', run: function (a) {
          K.paint(a, 'scr ch kw'); lineState(a, 'ends'); runs(a, 0);
        }, wait: 4000 },
        { line: N.at('la', 'la1'), say: fmt('Rung 1: she talks it through at her desk. Run time <b>{0}</b>, far over the {1}:00 slot.', mmss(RUNS[0]), SLOT / 60), run: function (a) {
          K.paint(a, 'scr ch kw fix'); lineState(a, 'ends'); runs(a, 1);
          fix(a, fmt('Run 1: <b>{0} s over</b>. First runs are always long.', RUNS[0] - SLOT), 'red');
        }, wait: 3800 },
        { line: N.at('la2', 'fx', 'fx1'), say: fmt('Rung 2: aloud, standing, with a timer. She <b>cuts</b> the history part instead of talking faster: {0}.', mmss(RUNS[1])), run: function (a) {
          K.paint(a, 'scr ch kw fix'); lineState(a, 'ends'); runs(a, 2);
          fix(a, fmt('Cut, don’t speed up: history part <b>−{0} s</b>', CUTS[0]), 'amber');
        }, wait: 4000 },
        { line: N.at('la3'), say: fmt('Rung 3: she records it on her phone and watches it once. She drops an example she repeats twice: {0}.', mmss(RUNS[2])), run: function (a) {
          K.paint(a, 'scr ch kw fix'); lineState(a, 'ends'); runs(a, 3);
          fix(a, fmt('Seen on video: a repeated example <b>−{0} s</b>', CUTS[1]), 'amber');
        }, wait: 4000 },
        { line: N.at('la4'), say: fmt('Rung 4: one honest listener. Tomo asks what “SLA” means, so she adds a short line to explain it. Final run: <b>{0}</b>.', mmss(RUNS[3])), run: function (a) {
          K.paint(a, 'scr ch kw fix lis lq'); lineState(a, 'ends'); runs(a, 4);
          fix(a, fmt('Tighter close, fewer fillers <b>−{0} s</b>', CUTS[2]), 'green');
        }, wait: 4200 },
        { line: N.at('fx2'), say: fmt('From {0} to {1}: <b>{2} s</b> shorter, and <b>{3} s under</b> the slot. That spare time absorbs a slow start or a laugh.', mmss(RUNS[0]), mmss(RUNS[3]), RUNS[0] - RUNS[3], SLOT - RUNS[3]), run: function (a) {
          K.paint(a, 'scr ch kw sum lis'); lineState(a, 'ends'); runs(a, 4);
          a.text('pbs2b-sum', fmt('{0} → {1} · <b>{2} s under</b> the slot ✓', mmss(RUNS[0]), mmss(RUNS[3]), SLOT - RUNS[3]));
        }, wait: 4200 },
        { line: N.at('tk', 'tk1'), say: 'No word-for-word script, four timed rehearsals, one honest listener. <b>Rehearse the way you will deliver it.</b>', run: function (a) {
          K.paint(a, 'scr ch kw sum lis moral'); lineState(a, 'ends'); runs(a, 4);
          a.text('pbs2b-sum', fmt('{0} → {1} · <b>{2} s under</b> the slot ✓', mmss(RUNS[0]), mmss(RUNS[3]), SLOT - RUNS[3]));
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Handling Questions ======================= */
  (function () {
    var K = kit('pbs2c-'), it = K.it;
    var N = notes('handle-qa', [
      ['h', '# Handling Questions'],
      ['h1', 'Q&A is part of the talk, so plan it'],
      ['', ''],
      ['bf', '# Before the talk'],
      ['bf1', '- List the ten questions you dread most'],
      ['bf2', '- Prepare a short answer for each one'],
      ['', ''],
      ['an', '# A four-step answer'],
      ['an1', '- 1. Listen to the end; don’t interrupt'],
      ['an2', '- 2. Rephrase it so the whole room hears it'],
      ['an3', '- 3. Answer briefly: the point, one reason'],
      ['an4', '- 4. Check: “Does that answer it?”'],
      ['', ''],
      ['hd', '# Hard cases'],
      ['hd1', '- Don’t know? Say so, and when you’ll follow up'],
      ['hd2', '- Hostile tone? Answer the issue, not the tone'],
      ['hd3', '- A long story? Thank them, find the question'],
      ['', ''],
      ['cl', '# After the last question'],
      ['cl1', '- End on your key message, not on Q&A'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Listen, rephrase, answer short, close strong']
    ]);
    var PREP = 10, COST = 1.2, SAVE = 0.4, SETUP = 0.48;          // ¥M: yearly cost, yearly saving, one-off setup
    var PAYBACK = Math.round(SETUP / SAVE * 12);                    // months
    var Q = [
      { who: 'Ms. Ono · finance', q: 'So what will it cost us?', re: 'The question is: what is the yearly cost?',
        ans: fmt('¥{0}M a year, ¥{1}M less than today’s tool. The breakdown is in the handout.', COST.toFixed(1), SAVE.toFixed(1)), list: true },
      { who: 'Mr. Sato · IT', q: 'Does it connect to the Osaka warehouse system?', re: 'The question is about the Osaka system.',
        ans: 'I don’t know yet. I’ll check with the vendor and email you by Friday.', list: true },
      { who: 'Mr. Mori · sales', q: 'Isn’t this just another waste of money?', re: 'The concern is whether it pays back.',
        ans: fmt('It pays back the ¥{0}M setup in about {1} months.', SETUP.toFixed(2), PAYBACK), list: true },
      { who: 'Ms. Kudo · support', q: 'Back in 2019 we tried a tool, and the reports… (2 minutes later)', re: 'Thank you. So: can we keep the old reports?',
        ans: 'Yes. They stay readable for one year after the switch.', list: false }
    ];
    var ON_LIST = Q.filter(function (x) { return x.list; }).length;
    if (PAYBACK !== 14 || ON_LIST !== 3 || Q.length !== 4 || SAVE >= COST) throw new Error('handle-qa: data drifted');
    var STEPS4 = ['Listen', 'Rephrase', 'Answer', 'Check'];
    var html =
      it('spk', 40, 176, figHtml('Daichi', 'speaker'), { w: 64, cls: 'pbs-fig blue' }) +
      it('prep', 20, 20, '<div class="hd">' + fmt('{0} dreaded questions', PREP) + '</div>' +
        '<div class="pbs2c-li">✓ What will it cost?</div><div class="pbs2c-li">✓ Does it work with our systems?</div>' +
        '<div class="pbs2c-li">✓ Why now?</div><div class="pbs2c-li pbs2c-more">' + fmt('+ {0} more, each with a short answer', PREP - 3) + '</div>', { w: 230, cls: 'card gray' }) +
      STEPS4.map(function (s, k) { return it('p' + k, 280 + k * 126, 20, (k + 1) + ' · ' + s, { w: 116, cls: 'pbs2c-step' }); }).join('') +
      it('q', 280, 70, '<div class="hd" id="pbs2c-who"></div><div class="pbs2c-q" id="pbs2c-qt"></div>', { w: 500, cls: 'card amber' }) +
      it('re', 280, 160, '', { w: 500, cls: 'pbs-box purple' }) +
      it('ans', 280, 212, '', { w: 500, cls: 'card green' }) +
      it('chk', 600, 300, '“Does that answer it?”', { w: 180, cls: 'pbs-bub pbs-br blue' }) +
      it('tal', 280, 300, '', { w: 300, cls: 'pbs-box gray' }) +
      it('end', 130, 300, 'Last word: <b>“Approve the pilot today.”</b>', { w: 140, cls: 'pbs-box green' }) +
      I('pbs2c-moral', 0, 398, moralHtml('Listen, rephrase, answer short, close strong'), { w: 800, cls: 'moral hidden' });
    var lit = function (a, n) { for (var k = 0; k < 4; k++) { a.rm('pbs2c-p' + k, 'pbs2c-on pbs2c-done'); if (k < n - 1) a.add('pbs2c-p' + k, 'pbs2c-done'); if (k === n - 1) a.add('pbs2c-p' + k, 'pbs2c-on'); } };
    var ask = function (a, i) { a.text('pbs2c-who', Q[i].who); a.text('pbs2c-qt', '“' + Q[i].q + '”'); };
    var tally = function (a, n) {
      var on = Q.slice(0, n).filter(function (x) { return x.list; }).length;
      a.text('pbs2c-tal', fmt('Questions: <b>{0}</b> · on the prep list: <b>{1}</b>', n, on));
    };
    S.push({
      level: 'mid', id: 'handle-qa', title: 'Handling Questions', pillar: 'Q&A', file: 'handle-qa.md',
      tag: 'Prepare for the questions you dread, answer in <b>four steps</b>, and stay calm when you don’t know or the tone turns sharp.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'Daichi will propose a new booking tool to the managers. Q&A is where most decisions are made, so he <b>plans it</b> like the talk itself.', run: function (a) {
          K.paint(a, 'spk'); lit(a, 0); mood(a, 'pbs2c-spk', null);
        }, wait: 3600 },
        { line: N.at('bf', 'bf1', 'bf2'), say: fmt('He writes down the <b>{0} questions</b> he fears most and a two-sentence answer for each.', PREP), run: function (a) {
          K.paint(a, 'spk prep'); lit(a, 0); a.flash('pbs2c-prep');
        }, wait: 3600 },
        { line: N.at('an', 'an1'), say: 'First question, from finance. He <b>listens to the end</b> without jumping in, even though he knows where it is going.', run: function (a) {
          K.paint(a, 'spk prep p0 p1 p2 p3 q tal'); lit(a, 1); ask(a, 0); tally(a, 1);
        }, wait: 3800 },
        { line: N.at('an2'), say: '<b>Rephrasing</b> lets the back row hear the question, checks he understood it, and gives him three seconds to think.', run: function (a) {
          K.paint(a, 'spk prep p0 p1 p2 p3 q re tal'); lit(a, 2); ask(a, 0); a.text('pbs2c-re', Q[0].re); tally(a, 1);
        }, wait: 3800 },
        { line: N.at('an3', 'an4'), say: 'He answers <b>briefly</b>, the point and one reason, then checks with the person who asked.', run: function (a) {
          K.paint(a, 'spk prep p0 p1 p2 p3 q re ans chk tal'); lit(a, 4); ask(a, 0); a.text('pbs2c-re', Q[0].re); a.text('pbs2c-ans', Q[0].ans); tally(a, 1);
        }, wait: 4000 },
        { line: N.at('hd', 'hd1'), say: 'He doesn’t know the answer to the IT question. Guessing would cost trust, so he <b>says so</b> and promises a date.', run: function (a) {
          K.paint(a, 'spk prep p0 p1 p2 p3 q re ans tal'); lit(a, 3); ask(a, 1); a.text('pbs2c-re', Q[1].re); a.text('pbs2c-ans', Q[1].ans); tally(a, 2);
        }, wait: 4000 },
        { line: N.at('hd2'), say: 'A sharp one from sales. He ignores the tone and answers the <b>real issue</b> underneath: does it pay back?', run: function (a) {
          K.paint(a, 'spk prep p0 p1 p2 p3 q re ans tal'); lit(a, 3); ask(a, 2); a.text('pbs2c-re', Q[2].re); a.text('pbs2c-ans', Q[2].ans); tally(a, 3);
        }, wait: 4000 },
        { line: N.at('hd3'), say: 'A long story with no question in sight. He thanks her and <b>finds the question</b> inside it, politely.', run: function (a) {
          K.paint(a, 'spk prep p0 p1 p2 p3 q re ans tal'); lit(a, 3); ask(a, 3); a.text('pbs2c-re', Q[3].re); a.text('pbs2c-ans', Q[3].ans); tally(a, 4);
        }, wait: 4000 },
        { line: N.at('cl', 'cl1'), say: fmt('{0} of the {1} questions were on his list. He ends with his <b>key message</b>, not with “OK, no more questions?”.', ON_LIST, Q.length), run: function (a) {
          K.paint(a, 'spk prep tal end'); lit(a, 0); tally(a, 4); mood(a, 'pbs2c-spk', 'hap'); a.flash('pbs2c-end');
        }, wait: 4000 },
        { line: N.at('tk', 'tk1'), say: 'Prepare the hard ones, then <b>listen, rephrase, answer short, check</b>, and close on your message.', run: function (a) {
          K.paint(a, 'spk prep tal end p0 p1 p2 p3 moral'); lit(a, 5); tally(a, 4); mood(a, 'pbs2c-spk', 'hap');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'voice-pace': {
      facts: [
        ['Speaking rate', 'Words per minute (wpm); many trainers suggest roughly 130–150 for presenting, slower for complex content'],
        ['Planned pause', 'A deliberate silence before or after a key line; gives the room time to think'],
        ['Filler words', '“Um”, “uh”, “like”, “you know”: a few are normal, many make you sound unsure'],
        ['Emphasis (stress)', 'Saying one word louder, longer or higher to show it carries the meaning'],
        ['Falling intonation', 'Pitch going down at the end of a statement; rising pitch can make a statement sound like a question']
      ],
      pitfalls: [
        'Speeding up to fit too much content into the slot, instead of cutting content.',
        'Stressing every word, so nothing stands out.',
        'Pausing in random places (mid-phrase) instead of around key lines.',
        'Fixing volume for the first row and losing the back of the room.'
      ],
      uses: [
        'Time your talk: count your words and divide by your speaking rate before you rehearse.',
        'Mark pauses (‖) and stressed words (underline) on your key-word cards.',
        'On calls, slow down a little more: audio compression and delay make fast speech harder to follow.'
      ],
      interview: [
        { q: 'How do you know if you speak too fast?', a: 'I time a rehearsal and divide the word count by the minutes. Above about 160 wpm I cut content and add planned pauses, and I ask a listener whether they could follow the numbers.' },
        { q: 'How do you get rid of filler words?', a: 'Record a run, count the fillers, then practise replacing each one with a short silent pause, especially at transitions where they cluster.' }
      ]
    },
    'rehearse': {
      facts: [
        ['Key-word card', 'A card with 3–6 words that trigger each section; you speak in your own words'],
        ['Rehearsal ladder', 'Read-through → aloud and timed → recorded → in front of a listener'],
        ['Timed run', 'A full run with a stopwatch; the only reliable way to know your length'],
        ['Buffer', 'Finishing a little under the slot leaves room for a slow start, a laugh or a question'],
        ['Memorised ends', 'Opening and close learned by heart, because nerves peak at the start and endings must land']
      ],
      pitfalls: [
        'Rehearsing silently in your head: it is always faster than speaking aloud.',
        'Memorising word for word, then freezing when one word is lost.',
        'Speeding up to fit, instead of cutting a section.',
        'Never hearing yourself: one recording shows habits nobody tells you about.'
      ],
      uses: [
        'Before a client demo: two timed runs and one run for a colleague who plays the client.',
        'Before a conference talk: a full dress rehearsal in the room or on the same equipment.',
        'Before an interview: rehearse your answers to the five most likely questions aloud.'
      ],
      interview: [
        { q: 'How do you prepare for an important presentation?', a: 'I write key words, not a script, learn the opening and close by heart, and do at least two timed runs aloud plus one in front of a colleague. I cut content until I finish a little under time.' },
        { q: 'Your rehearsal runs two minutes over. What do you do?', a: 'Cut a whole section or example, not speed. I keep the part that best supports the main message and move details to a handout or the Q&A.' }
      ]
    },
    'handle-qa': {
      facts: [
        ['Rephrase', 'Repeat the question in your words: everyone hears it, you check you understood, you gain time'],
        ['Short answer', 'The point plus one reason or number; offer more detail if they want it'],
        ['“I don’t know”', 'Honest and fine, if you add how and when you will find out'],
        ['Bridge', 'Move from a hostile or off-topic question to the issue you can answer'],
        ['Final word', 'After Q&A, give your key message again so the talk ends on it']
      ],
      pitfalls: [
        'Interrupting because you think you know the question.',
        'Answering a hostile tone with a defensive tone.',
        'Guessing when you don’t know, and being proven wrong later.',
        'Long answers that eat the time for other questions.'
      ],
      uses: [
        'Steering committees and budget meetings, where most of the decision happens in Q&A.',
        'Job interviews: the same four steps work for every question.',
        'Town halls and all-hands meetings with tough questions from staff.'
      ],
      interview: [
        { q: 'A senior manager asks a question you cannot answer. What do you do?', a: 'Say I don’t know, explain what I do know, and promise a specific follow-up: who I will ask and by when. Then actually send it.' },
        { q: 'How do you handle a hostile question in front of a group?', a: 'Stay calm, rephrase it neutrally to find the real concern, answer that concern with facts, and if it turns into a debate, offer to continue one-to-one after the session.' }
      ]
    }
  });
})();
