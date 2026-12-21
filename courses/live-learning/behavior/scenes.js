/* How Human Behaviour Works — core lessons as looping, step-synced animations.
 * Stage is 800 x 450 px. The right panel shows plain-language NOTES (lang: 'notes');
 * a step's `line` is the 0-indexed notes line it highlights.
 * Every number on stage is fixed data declared next to its scene, and every step sets its end
 * state directly (a.later runs immediately while fast-forwarding), so a deep link lands on
 * exactly the picture live playback shows. Styles live in track.css (bh-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  var ids = function (pre, list) { return list.map(function (k) { return pre + k; }).join(' '); };
  var off = function (a, s) { a.add(s, 'bh-off'); };
  var on = function (a, s) { a.rm(s, 'bh-off'); };

  /* a simple person: round head + shoulders, coloured by the tone class */
  var FIG = '<svg viewBox="0 0 30 46" aria-hidden="true"><circle cx="15" cy="9" r="8"/><path d="M2 46 V33 a13 13 0 0 1 26 0 V46 Z"/></svg>';
  var person = function (id, x, y, w, cls) { return I(id, x, y, FIG, { w: w, h: Math.round(w * 46 / 30), cls: 'bh-p ' + (cls || 'gray') }); };
  var bubble = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: 'bh-bub ' + (cls || 'gray hidden') }); };
  var emo = function (id, x, y, ch, size, cls) {
    return I(id, x, y, ch, { w: size + 10, h: size + 10, cls: 'bh-emo ' + (cls || ''), style: 'font-size:' + size + 'px;' });
  };
  var zone = function (id, x, y, w, h, label, cls) { return I(id, x, y, '<span class="region-l">' + label + '</span>', { w: w, h: h, cls: 'region bh-zone ' + (cls || '') }); };
  var txt = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: 'bh-txt ' + (cls || '') }); };
  var tip = function (id, x, y, w, text) { return I(id, x, y, '✓ ' + text, { w: w, cls: 'bh-tip hidden' }); };
  var meter = function (label, id, val, pct) {
    return '<div class="bh-meter"><i>' + label + '</i><span class="bh-track"><i id="' + id + '" style="width:' + pct + '%"></i></span><b id="' + id + '-n">' + val + '</b></div>';
  };
  var setMeter = function (a, id, pct, label) { a.css(id, 'width', pct + '%'); a.set(id + '-n', label); };

  var S = [];

  /* ======================= 1. Maslow's Hierarchy of Needs ======================= */
  var MZ = { cx: 260, base: 360, apex: -10, half: 240, lh: 56 };
  var mzHW = function (y) { return MZ.half * (y - MZ.apex) / (MZ.base - MZ.apex); };
  var MZL = [
    ['Physiological', 'food · water · sleep', 'red', 'lunch, a good night’s sleep'],
    ['Safety', 'home · income · health', 'amber', 'rent paid, a steady job'],
    ['Love & belonging', 'friends · family', 'green', 'friends, his partner'],
    ['Esteem', 'respect · achievement', 'blue', 'work he is proud of'],
    ['Self-actualization', 'growth · purpose', 'purple', 'learning to paint']
  ];
  var mzY1 = function (k) { return MZ.base - MZ.lh * k; };
  var mzY0 = function (k) { return mzY1(k) - MZ.lh; };
  var mzPoly = function (k) {
    var y0 = mzY0(k), y1 = mzY1(k), h0 = mzHW(y0), h1 = mzHW(y1);
    var pts = [[MZ.cx - h0, y0], [MZ.cx + h0, y0], [MZ.cx + h1, y1], [MZ.cx - h1, y1]];
    return '<polygon id="mzp' + k + '" class="bh-lay ' + MZL[k][2] + '" points="' + pts.map(function (p) { return f1(p[0]) + ',' + p[1]; }).join(' ') + '"/>';
  };
  var mzLab = function (k) {
    var y0 = mzY0(k), w = Math.round(2 * mzHW(y0 + 12));
    return I('mzl' + k, Math.round(MZ.cx - w / 2), y0, '<b>' + MZL[k][0] + '</b><small>' + MZL[k][1] + '</small>',
      { w: w, h: MZ.lh, cls: 'bh-lab ' + MZL[k][2] });
  };
  var mzMe = function (k) { var y1 = mzY1(k); return [Math.round(MZ.cx + mzHW(y1 - 28) + 8), y1 - 46]; };
  var mzHump = function (k) {
    var c = 26 + 41 * k, top = [16, 22, 12, 26, 34][k];
    return '<path id="mzh' + k + '" class="bh-hump bh-off ' + MZL[k][2] + '" d="M ' + (c - 36) + ' 92 C ' + (c - 14) + ' 92 ' + (c - 16) + ' ' + top + ' ' + c + ' ' + top +
      ' C ' + (c + 16) + ' ' + top + ' ' + (c + 14) + ' 92 ' + (c + 36) + ' 92"/>';
  };
  var mzOn = function (a, k) {
    a.add('mzp' + k + ' mzl' + k, 'bh-on'); a.flash('mzl' + k);
    var p = mzMe(k); a.move('mz-me', p[0], p[1]);
    tone(a, 'mz-card', MZL[k][2]); a.set('mz-need', MZL[k][0]); a.set('mz-mind', MZL[k][3]);
  };
  var mzStart = mzMe(0);

  S.push({
    id: 'maslow-needs', title: 'Maslow’s Hierarchy of Needs', pillar: 'Motivation', file: 'needs.md',
    tag: 'Basic needs pull on our attention first; once they feel secure, people reach for connection, respect and growth.',
    code: [
      '# Maslow’s hierarchy of needs (1943)',
      'Needs, from the base up:',
      '1. Physiological: food, water, sleep',
      '2. Safety: home, income, health',
      '3. Love & belonging: friends, family',
      '4. Esteem: respect, achievement',
      '5. Self-actualization: growth, purpose',
      '',
      '# When a lower need is threatened',
      '- Job loss → safety is at risk',
      '- Attention drops back to that level',
      '- Higher goals wait until it feels safe',
      '',
      '# Later research',
      '- Needs overlap; not a strict ladder',
      '- People pursue several at once',
      '(Use it as a lens, not a law)'
    ].join('\n'),
    html: svg(range(5).map(mzPoly).join('')) +
      range(5).map(mzLab).join('') +
      person('mz-me', mzStart[0], mzStart[1], 28, 'blue hidden') +
      I('mz-card', 540, 60, '<div class="hd">Sam’s attention</div>' +
        '<div class="bh-kv"><i>need in focus</i><b id="mz-need">–</b></div>' +
        '<div class="bh-kv"><i>on his mind</i><b id="mz-mind">–</b></div>', { w: 240, cls: 'card gray' }) +
      I('mz-job', 560, 214, '✉ You’re laid off', { w: 150, cls: 'bh-letter hidden' }) +
      I('mz-ov', 540, 206, '<div class="hd">Later research</div>' +
        '<svg class="bh-mini" viewBox="0 0 216 96" width="216" height="96" aria-hidden="true"><path class="bh-axis" d="M 0 93 L 216 93"/>' + range(5).map(mzHump).join('') + '</svg>' +
        '<div class="bh-cap">needs rise and overlap, not one at a time</div>', { w: 240, cls: 'card purple hidden' }) +
      moral(398, 'Unmet basic needs grab attention — meet them and people can grow'),
    steps: [
      { line: [0, 1, 2], say: 'The base: <b>physiological</b> needs — food, water, sleep — come first.', run: function (a) {
        a.show('mz-me'); mzOn(a, 0);
        ['food', 'water', 'sleep'].forEach(function (w, i) { a.later(250 + i * 300, function () { a.send('mz-card', 'mzl0', w); }); });
      }, wait: 2600 },
      { line: 3, say: 'Once fed and rested, <b>safety</b> matters: a home, steady income, health.', run: function (a) {
        mzOn(a, 1);
      }, wait: 2300 },
      { line: 4, say: 'Next, <b>love & belonging</b>: friends, family, a community.', run: function (a) {
        mzOn(a, 2);
      }, wait: 2300 },
      { line: 5, say: '<b>Esteem</b>: respect from others and a sense of achievement.', run: function (a) {
        mzOn(a, 3);
      }, wait: 2300 },
      { line: 6, say: 'At the top, <b>self-actualization</b>: growing into who you can be.', run: function (a) {
        mzOn(a, 4); a.add('mzp4', 'bh-glow');
      }, wait: 2600 },
      { line: [8, 9, 10, 11], say: 'Sam loses his job — his attention <b>drops</b> straight back to safety.', run: function (a) {
        a.rm('mzp4', 'bh-glow');
        a.spawn('mz-job', [790, 240]);
        a.later(700, function () {
          a.add('mzp1', 'bh-alert'); a.flash('mzl1', 'shake');
          a.add('mzp2 mzp3 mzp4 mzl2 mzl3 mzl4', 'bh-dim');
          var p = mzMe(1); a.move('mz-me', p[0], p[1]);
          tone(a, 'mz-card', 'red'); a.set('mz-need', 'Safety ⚠'); a.set('mz-mind', 'rent, bills, finding work');
        });
      }, wait: 3000 },
      { line: [13, 14, 15], say: 'Later research: needs <b>overlap</b> — he still needs friends while job hunting.', run: function (a) {
        a.hide('mz-job'); a.rm('mzp2 mzp3 mzp4 mzl2 mzl3 mzl4', 'bh-dim');
        a.show('mz-ov'); tone(a, 'mz-card', 'purple');
        a.set('mz-need', 'several at once'); a.set('mz-mind', 'work + friends + skills');
        range(5).forEach(function (k) { a.later(k * 220, function () { on(a, 'mzh' + k); }); });
      }, wait: 3000 },
      { line: 16, say: 'Use the pyramid as a <b>lens</b>: ask which need is unmet right now.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. The Habit Loop ======================= */
  var HB = { cx: 230, cy: 214, R: 128, r: 78 };
  var HBN = [
    ['Cue', 'phone buzzes', 0, -1, 'amber'],
    ['Craving', '“who is it?”', 1, 0, 'purple'],
    ['Response', 'check the phone', 0, 1, 'blue'],
    ['Reward', 'news · novelty', -1, 0, 'green']
  ];
  var HBLAW = ['make it obvious', 'make it attractive', 'make it easy', 'make it satisfying'];
  var hbNode = function (k) {
    var n = HBN[k], x = HB.cx + n[2] * HB.R, y = HB.cy + n[3] * HB.R;
    return I('hbn' + k, x - 73, y - 25, '<b>' + n[0] + '</b><small id="hbn' + k + '-s">' + n[1] + '</small>', { w: 146, h: 50, cls: 'bh-node gray hidden' });
  };
  var hbChev = function (deg) {
    var t = deg * Math.PI / 180, px = HB.cx + HB.R * Math.cos(t), py = HB.cy + HB.R * Math.sin(t);
    var tx = -Math.sin(t), ty = Math.cos(t), nx = -ty, ny = tx;
    var b1 = [px - 6 * tx + 7 * nx, py - 6 * ty + 7 * ny], b2 = [px - 6 * tx - 7 * nx, py - 6 * ty - 7 * ny], tip = [px + 6 * tx, py + 6 * ty];
    return '<path class="bh-chev bh-off" d="M ' + f1(b1[0]) + ' ' + f1(b1[1]) + ' L ' + f1(tip[0]) + ' ' + f1(tip[1]) + ' L ' + f1(b2[0]) + ' ' + f1(b2[1]) + '"/>';
  };
  var hbRing = 'M ' + HB.cx + ' ' + (HB.cy - HB.R) + ' A ' + HB.R + ' ' + HB.R + ' 0 0 1 ' + HB.cx + ' ' + (HB.cy + HB.R) +
    ' A ' + HB.R + ' ' + HB.R + ' 0 0 1 ' + HB.cx + ' ' + (HB.cy - HB.R);
  var hbTokD = 'M ' + HB.cx + ' ' + (HB.cy - HB.r) + ' A ' + HB.r + ' ' + HB.r + ' 0 0 1 ' + HB.cx + ' ' + (HB.cy + HB.r) +
    ' A ' + HB.r + ' ' + HB.r + ' 0 0 1 ' + HB.cx + ' ' + (HB.cy - HB.r) + ' Z';
  var hbNodes = ids('hbn', [0, 1, 2, 3]);
  var hbAt = function (a, k, dist) {
    a.rm(hbNodes, 'glow'); tone(a, 'hbn' + k, HBN[k][4]); a.add('hbn' + k, 'glow');
    a.css('hb-tok', 'offset-distance', dist + '%');
  };
  var hbWidth = function (a, w) { a.rm('hb-ring', 'bh-w2 bh-w3'); if (w) a.add('hb-ring', w); };

  S.push({
    id: 'habit-loop', title: 'The Habit Loop', pillar: 'Habits', file: 'habits.md',
    tag: 'A habit is a loop — <b>cue → craving → response → reward</b> — that repetition wears into autopilot.',
    code: [
      '# The habit loop',
      '1. Cue: the phone buzzes',
      '2. Craving: “who is it?”',
      '3. Response: check the phone',
      '4. Reward: news + a bit of novelty',
      '',
      '# Repetition',
      'Each loop strengthens the link',
      '→ less thought, more autopilot',
      '(One study: median ~66 days, wide range)',
      '',
      '# Change a habit',
      'Keep the cue and the reward,',
      'swap the routine:',
      '- buzz → jot it down → check at a break',
      '',
      '# Build a good habit',
      '- Make it obvious (book on the pillow)',
      '- Make it attractive',
      '- Make it easy (just one page)',
      '- Make it satisfying (tick a streak)',
      '(Four-step loop: James Clear)'
    ].join('\n'),
    html: svg(wire('hb-ring', hbRing, { cls: 'bh-ring', marker: 'none' }) + [45, 135, 225, 315].map(hbChev).join('')) +
      range(4).map(hbNode).join('') +
      I('hb-n', 180, 192, '×1<small>loops</small>', { w: 100, cls: 'bh-big hidden' }) +
      I('hb-tok', 0, 0, '📱', { w: 40, h: 30, cls: 'bh-tok blue hidden', style: "offset-path:path('" + hbTokD + "');offset-distance:0%;" }) +
      I('hb-k0', 312, 70, 'keep ✓', { w: 64, cls: 'bh-keep hidden' }) +
      I('hb-k3', 44, 248, 'keep ✓', { w: 64, cls: 'bh-keep hidden' }) +
      zone('hb-ex', 470, 56, 310, 150, 'Example') +
      person('hb-me', 494, 118, 40, 'blue') +
      emo('hb-ph', 600, 122, '📱', 30) +
      emo('hb-pad', 650, 122, '📝', 30, 'hidden') +
      emo('hb-book', 600, 122, '📖', 30, 'hidden') +
      bubble('hb-th', 560, 82, 170, '“who is it?”', 'purple hidden') +
      I('hb-rw', 600, 170, '✓ new message', { w: 170, cls: 'bh-keep hidden' }) +
      I('hb-st', 470, 222, '<div class="hd">Habit strength</div>' +
        '<div class="field"><i>repetitions</i><b id="hb-reps">0</b></div>' +
        meter('autopilot', 'hb-auto', '0%', 0) +
        '<div class="bh-cap" id="hb-note">thinking needed: a lot</div>', { w: 310, cls: 'card blue' }) +
      moral(398, 'Habits are loops — keep the cue and reward, redesign the routine'),
    steps: [
      { line: 1, say: 'A <b>cue</b> starts the loop: the phone buzzes.', run: function (a) {
        a.show(hbNodes + ' hb-tok'); a.draw('hb-ring');
        a.stage.querySelectorAll('.bh-chev').forEach(function (e) { e.classList.remove('bh-off'); });
        hbAt(a, 0, 0); a.flash('hb-ph', 'shake');
      }, wait: 2300 },
      { line: 2, say: 'The <b>craving</b>: the brain anticipates a reward — dopamine rises.', run: function (a) {
        hbAt(a, 1, 25); a.show('hb-th');
      }, wait: 2500 },
      { line: 3, say: 'The <b>response</b>: you pick up the phone and check it.', run: function (a) {
        hbAt(a, 2, 50); a.move('hb-ph', 536, 134);
      }, wait: 2300 },
      { line: 4, say: 'The <b>reward</b>: something new — and the loop is learned a little more.', run: function (a) {
        hbAt(a, 3, 75); a.show('hb-rw hb-n'); a.set('hb-reps', '1'); setMeter(a, 'hb-auto', 5, '5%');
      }, wait: 2500 },
      { line: [6, 7, 8, 9], say: 'Repeat it hundreds of times and the path gets <b>thicker</b> — it runs on autopilot.', run: function (a) {
        a.rm(hbNodes, 'glow');
        var reps = ['×10', '×50', '×200'], pct = [30, 60, 90], w = ['bh-w2', 'bh-w2', 'bh-w3'];
        range(3).forEach(function (i) {
          a.later(i * 750, function () {
            a.css('hb-tok', 'offset-distance', (175 + 100 * i) + '%');
            a.set('hb-n', reps[i] + '<small>loops</small>'); a.set('hb-reps', reps[i].slice(1));
            hbWidth(a, w[i]); setMeter(a, 'hb-auto', pct[i], pct[i] + '%');
          });
        });
        a.set('hb-note', 'thinking needed: almost none');
      }, wait: 3200 },
      { line: [11, 12, 13, 14], say: 'To change it, keep the <b>cue</b> and <b>reward</b> — swap only the <b>routine</b>.', run: function (a) {
        a.show('hb-k0 hb-k3'); a.css('hb-tok', 'offset-distance', '450%');
        a.rm(hbNodes, 'glow'); tone(a, 'hbn2', 'green'); a.add('hbn2', 'glow'); a.set('hbn2-s', 'jot it · check at a break');
        a.move('hb-ph', 600, 122); a.add('hb-ph', 'bh-dim'); a.show('hb-pad');
        a.set('hb-th', 'note it for later'); a.set('hb-rw', '✓ news, at the break');
        hbWidth(a, 'bh-w2'); a.set('hb-n', '×1<small>new routine</small>'); a.set('hb-reps', '1 (new)');
        setMeter(a, 'hb-auto', 10, '10%'); a.set('hb-note', 'repeat the new routine to wear it in');
      }, wait: 3200 },
      { line: [16, 17, 18, 19, 20], say: 'Build good habits the same way: make them <b>obvious</b>, <b>attractive</b>, <b>easy</b>, <b>satisfying</b>.', run: function (a) {
        a.hide('hb-k0 hb-k3 hb-ph hb-pad'); a.show('hb-book'); a.rm(hbNodes, 'glow');
        range(4).forEach(function (k) { a.later(k * 250, function () { tone(a, 'hbn' + k, 'green'); a.set('hbn' + k + '-s', HBLAW[k]); }); });
        a.set('hb-th', 'just one page'); a.set('hb-rw', '✓ streak: 7 days');
        a.css('hb-tok', 'offset-distance', '475%'); a.text('hb-tok', '📖');
        a.set('hb-n', '×7<small>days</small>'); a.set('hb-reps', '7');
        setMeter(a, 'hb-auto', 25, '25%'); a.set('hb-note', 'small, easy, rewarded — every day');
      }, wait: 3400 },
      { line: 21, say: 'Design the <b>cue</b>, the <b>routine</b> and the <b>reward</b> — and let repetition do the rest.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Cognitive Biases ======================= */
  var CBN = [1, 0, 1, 0, 1, 0];                 /* 1 = news that fits Mia's belief */
  var cbX = function (k) { return 34 + k * 37; };
  var cbX$ = function (v) { return 300 + 2 * v; };   /* $0..$100 number line */
  var cbRow = function (r, y, first) {
    return I('cb-t' + r, 292, y, 'first seen: <b>$' + first + '</b>', { cls: 'chip amber hidden' }) +
      txt('cb-x' + r + '0', 288, y + 70, 24, '$0', 'bh-c') + txt('cb-x' + r + '1', 386, y + 70, 28, '$50', 'bh-c') +
      txt('cb-x' + r + '2', 482, y + 70, 36, '$100', 'bh-c') +
      I('cb-a' + r, cbX$(first) - 8, y + 52, '', { w: 16, h: 16, cls: 'bh-pin amber hidden' }) +
      I('cb-g' + r, cbX$(first) - 8, y + 52, '', { w: 16, h: 16, cls: 'bh-pin blue hidden' }) +
      txt('cb-gl' + r, cbX$(first) - 45, y + 30, 90, '', 'bh-c bh-strong blue hidden');
  };
  var cbGuess = function (a, r, v) {
    var x = cbX$(v);
    a.show('cb-g' + r + ' cb-gl' + r); a.move('cb-g' + r, x - 8, (r ? 212 : 112) + 52); a.move('cb-gl' + r, x - 45, (r ? 212 : 112) + 30);
    a.set('cb-gl' + r, 'guess $' + v);
  };
  var CBB = [['cb-bp1', 568, 96, 'amber'], ['cb-ba1', 598, 5, 'blue'], ['cb-bp2', 678, 34, 'amber'], ['cb-ba2', 708, 100, 'blue']];
  var cbBar = function (a, k) { var b = CBB[k]; a.css(b[0], 'height', b[2] + 'px'); a.move(b[0], b[1], 300 - b[2]); };

  S.push({
    id: 'cognitive-biases', title: 'Cognitive Biases', pillar: 'Thinking', file: 'biases.md',
    tag: 'Mental shortcuts save effort but tilt judgment in <b>predictable</b> directions — which means we can correct for them.',
    code: [
      '# Confirmation bias',
      'We notice what fits our belief',
      'and discount what does not.',
      '- Mia lets in 3 “for”, blocks 3 “against”',
      '- Split evidence → stronger belief',
      '',
      '# Anchoring',
      'The first number pulls our estimate.',
      '- Saw $90 → guessed $60; saw $15 → $25',
      '(T&K 1974: wheel 10 → 25%, 65 → 45%)',
      '',
      '# Availability',
      'Vivid, easy-to-recall events feel common.',
      '- Per mile, driving is far riskier',
      '',
      '# Debiasing habits',
      '- Look for the strongest counter-case',
      '- Make your own estimate before others',
      '- Ask: what do the base rates say?'
    ].join('\n'),
    html: svg(
      '<path id="cb-fun" class="bh-funnel bh-off" d="M 62 122 L 222 122 L 154 186 L 154 208 L 130 208 L 130 186 Z"/>' +
      '<path class="bh-axis" d="M 300 172 L 500 172 M 300 166 L 300 178 M 400 166 L 400 178 M 500 166 L 500 178"/>' +
      '<path class="bh-axis" d="M 300 272 L 500 272 M 300 266 L 300 278 M 400 266 L 400 278 M 500 266 L 500 278"/>' +
      '<path class="bh-axis" d="M 552 300 L 768 300"/>') +
      zone('cb-r1', 20, 52, 245, 330, 'Confirmation') +
      zone('cb-r2', 278, 52, 245, 330, 'Anchoring') +
      zone('cb-r3', 536, 52, 244, 330, 'Availability') +
      CBN.map(function (f, k) { return I('cb-n' + k, cbX(k), 80, f ? '✓' : '✗', { w: 34, h: 26, cls: 'bh-news hidden ' + (f ? 'green' : 'red') }); }).join('') +
      person('cb-me', 124, 222, 36, 'purple') +
      I('cb-bel', 32, 284, '💭 “Coffee is good for me”', { w: 220, cls: 'bh-bub purple' }) +
      I('cb-conf', 32, 316, meter('confidence', 'cb-cv', '60%', 60), { w: 220 }) +
      txt('cb-mug', 290, 76, 222, '☕ <b>What is this mug worth?</b>', 'bh-c') +
      cbRow(0, 112, 90) + cbRow(1, 212, 15) +
      txt('cb-ill', 290, 312, 222, '(illustrative prices)', 'bh-c') +
      range(3).map(function (k) { return I('cb-h' + k, 548, 76 + k * 28, '✈ PLANE CRASH!', { w: 128, cls: 'bh-head hidden' }); }).join('') +
      I('cb-car', 686, 76, '<b>🚗 drives</b><small>no news</small>', { w: 82, h: 52, cls: 'bh-quiet hidden' }) +
      CBB.map(function (b) { return I(b[0], b[1], 300, '', { w: 26, h: 0, cls: 'bh-bar ' + b[3] }); }).join('') +
      txt('cb-l1', 560, 306, 70, '✈ fly', 'bh-c') + txt('cb-l2', 670, 306, 70, '🚗 drive', 'bh-c') +
      txt('cb-leg', 548, 328, 228, '<i class="bh-key amber"></i>feels <i class="bh-key blue"></i>real risk / mile', 'bh-c hidden') +
      tip('cb-k1', 32, 350, 221, 'seek the other side') +
      tip('cb-k2', 290, 350, 221, 'estimate before you look') +
      tip('cb-k3', 548, 350, 220, 'check the real numbers') +
      moral(398, 'Biases are predictable — so are the habits that correct them'),
    steps: [
      { line: [0, 1, 2], say: '<b>Confirmation bias</b>: Mia already believes coffee is good for her.', run: function (a) {
        a.add('cb-r1', 'bh-focus'); a.flash('cb-bel');
      }, wait: 2300 },
      { line: 3, say: 'She lets in the news that <b>fits</b> and waves away the news that doesn’t.', run: function (a) {
        on(a, 'cb-fun'); a.show(ids('cb-n', range(6)));
        var pile = 0;
        CBN.forEach(function (f, k) {
          var id = 'cb-n' + k;
          if (f) {
            a.later(400 + k * 260, function () { a.move(id, 125, 150); });
            a.later(900 + k * 260, function () { a.move(id, 125, 228); });
            a.later(1300 + k * 260, function () { a.add(id, 'hidden'); });
          } else {
            var y = 134 + 32 * pile++;
            a.later(400 + k * 260, function () { a.move(id, 228, y); a.add(id, 'bh-rej'); });
          }
        });
      }, wait: 3200 },
      { line: 4, say: 'The evidence was split <b>3 vs 3</b> — yet her confidence climbs.', run: function (a) {
        setMeter(a, 'cb-cv', 92, '92%'); a.flash('cb-me');
      }, wait: 2400 },
      { line: [6, 7], say: '<b>Anchoring</b>: see “$90” first and the guess stays near it — <b>$60</b>.', run: function (a) {
        a.rm('cb-r1', 'bh-focus'); a.add('cb-r2', 'bh-focus');
        a.show('cb-t0 cb-a0'); a.later(600, function () { cbGuess(a, 0, 60); });
      }, wait: 2600 },
      { line: [8, 9], say: 'See “$15” first and the <b>same mug</b> seems worth only $25.', run: function (a) {
        a.show('cb-t1 cb-a1'); a.later(600, function () { cbGuess(a, 1, 25); });
      }, wait: 2600 },
      { line: [11, 12], say: '<b>Availability</b>: vivid crash news makes flying <b>feel</b> very risky.', run: function (a) {
        a.rm('cb-r2', 'bh-focus'); a.add('cb-r3', 'bh-focus');
        range(3).forEach(function (k) { a.later(k * 300, function () { a.show('cb-h' + k); }); });
        a.show('cb-car cb-leg');
        a.later(900, function () { cbBar(a, 0); cbBar(a, 2); });
      }, wait: 2800 },
      { line: 13, say: 'Per mile, everyday driving is far riskier — it just rarely makes the news.', run: function (a) {
        cbBar(a, 1); cbBar(a, 3);
      }, wait: 2600 },
      { line: [15, 16, 17, 18], say: 'Simple habits help: seek the other side, estimate first, check base rates.', run: function (a) {
        a.rm('cb-r3', 'bh-focus');
        ['cb-k1', 'cb-k2', 'cb-k3'].forEach(function (id, k) { a.later(k * 280, function () { a.show(id); }); });
      }, wait: 3000 },
      { say: 'Knowing the shortcut is the first step to <b>catching</b> it.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. System 1 vs System 2 ======================= */
  var TS1 = ['2 + 2 = ?', 'read a face', 'empty road'];
  var TS2 = ['17 × 24 = ?', 'a tax form', 'tight parking'];
  var TSW = [
    ['If ball = 10¢ → bat = $1.10', ''],
    ['total = $1.10 + 10¢ = $1.20 ✗', 'bh-bad'],
    ['ball = x,  bat = x + $1.00', ''],
    ['x + (x + $1.00) = $1.10', ''],
    ['2x = $0.10  →  x = 5¢ ✓', 'bh-good']
  ];
  var tsCard = function (id, y, icon, name, sub, chips, cls, effort) {
    return I(id, 20, y, '<div class="hd">' + icon + ' ' + name + '</div><div class="bh-sub">' + sub + '</div>' +
      '<div class="row">' + chips.map(function (c, k) { return '<span class="chip hidden" id="' + id + '-c' + k + '">' + c + '</span>'; }).join('') + '</div>' +
      meter('effort', id + '-e', '–', 0), { w: 280, h: 150, cls: 'card ' + cls + ' hidden' });
  };

  S.push({
    id: 'two-systems', title: 'System 1 vs System 2', pillar: 'Thinking', file: 'two-systems.md',
    tag: 'A fast, automatic mind answers first; a slow, effortful one can check it — if we let it.',
    code: [
      '# Two ways of thinking (Kahneman)',
      'System 1: fast, automatic, effortless',
      '- 2 + 2, reading a face, an empty road',
      'System 2: slow, deliberate, effortful',
      '- 17 × 24, a tax form, tight parking',
      '',
      '# Bat and ball',
      '“A bat and a ball cost $1.10.',
      'The bat costs $1.00 more than the ball.',
      'How much is the ball?”',
      'Fast answer: 10¢ → total $1.20 ✗',
      'Check: x + (x + 1.00) = 1.10',
      '2x = 0.10 → x = 0.05',
      'Answer: 5¢ (bat $1.05) ✓',
      '(Over half of students at top US',
      'universities said 10¢ — Frederick 2005)',
      '',
      '# When to slow down',
      '- High stakes or hard to undo',
      '- Numbers, odds and probabilities',
      '- Unfamiliar situations',
      '- An answer that feels instantly obvious',
      '(A useful model, not two brain parts)'
    ].join('\n'),
    html: svg('') +
      tsCard('ts-s1', 54, '⚡', 'System 1', 'fast · automatic · effortless', TS1, 'amber') +
      tsCard('ts-s2', 218, '🐢', 'System 2', 'slow · deliberate · effortful', TS2, 'blue') +
      I('ts-q', 320, 54, '<div class="hd">Puzzle</div>' +
        '<p>A bat and a ball cost <b>$1.10</b> in total.</p>' +
        '<p>The bat costs <b>$1.00 more</b> than the ball.</p>' +
        '<p>How much does the ball cost?</p>', { w: 460, cls: 'card purple bh-q hidden' }) +
      I('ts-a1', 320, 166, '⚡ fast: <b>10¢</b>', { w: 220, cls: 'bh-ans amber hidden' }) +
      I('ts-a2', 560, 166, '🐢 checked: <b>5¢</b>', { w: 220, cls: 'bh-ans green hidden' }) +
      I('ts-w', 320, 214, '<div class="hd">System 2 checks</div>' +
        TSW.map(function (w, k) { return '<div class="bh-wk hidden ' + w[1] + '" id="ts-w' + k + '">' + w[0] + '</div>'; }).join(''),
        { w: 460, cls: 'card blue hidden' }) +
      I('ts-slow', 320, 214, '<div class="hd">Slow down when…</div><div class="row">' +
        ['high stakes', 'numbers & odds', 'unfamiliar', 'it feels too obvious'].map(function (c, k) {
          return '<span class="chip big blue hidden" id="ts-sc' + k + '">' + c + '</span>';
        }).join('') + '</div><div class="bh-cap">(two systems are a model, not two brain parts)</div>',
        { w: 460, cls: 'card blue hidden' }) +
      moral(398, 'Intuition is fast — check it when the stakes or the numbers rise'),
    steps: [
      { line: [0, 1, 2], say: '<b>System 1</b> is fast and automatic: 2 + 2, a face, an empty road.', run: function (a) {
        a.show('ts-s1');
        range(3).forEach(function (k) { a.later(300 + k * 300, function () { a.show('ts-s1-c' + k); }); });
        a.later(900, function () { setMeter(a, 'ts-s1-e', 10, 'low'); });
      }, wait: 2500 },
      { line: [3, 4], say: '<b>System 2</b> is slow and effortful: 17 × 24, a tax form, tight parking.', run: function (a) {
        a.show('ts-s2');
        range(3).forEach(function (k) { a.later(400 + k * 500, function () { a.show('ts-s2-c' + k); }); });
        a.later(900, function () { setMeter(a, 'ts-s2-e', 85, 'high'); });
      }, wait: 2900 },
      { line: [6, 7, 8, 9], say: 'Try it: a bat and a ball cost <b>$1.10</b>; the bat costs <b>$1.00 more</b>.', run: function (a) {
        a.show('ts-q'); a.add('ts-q', 'glow');
      }, wait: 3000 },
      { line: 10, say: 'System 1 instantly answers <b>10¢</b> — it feels obviously right.', run: function (a) {
        a.rm('ts-q', 'glow'); a.add('ts-s1', 'glow');
        a.send('ts-s1', 'ts-a1', '10¢', '');
        a.later(500, function () { a.show('ts-a1'); });
      }, wait: 2400 },
      { line: 10, say: 'Check it: a 10¢ ball means a $1.10 bat — total <b>$1.20</b>, not $1.10.', run: function (a) {
        a.rm('ts-s1', 'glow'); a.add('ts-s2', 'glow'); a.show('ts-w');
        a.later(300, function () { a.show('ts-w0'); });
        a.later(1000, function () { a.show('ts-w1'); tone(a, 'ts-a1', 'red'); a.set('ts-a1', '⚡ fast: <b>10¢ ✗</b>'); a.flash('ts-a1', 'shake'); });
      }, wait: 2900 },
      { line: [11, 12], say: 'System 2 does the algebra: <b>2x = $0.10</b>, so the ball is 5¢.', run: function (a) {
        [2, 3, 4].forEach(function (k, i) { a.later(200 + i * 650, function () { a.show('ts-w' + k); }); });
      }, wait: 2900 },
      { line: [13, 14, 15], say: 'Ball <b>5¢</b> + bat <b>$1.05</b> = $1.10 ✓ — yet most people answer 10¢.', run: function (a) {
        a.send('ts-s2', 'ts-a2', '5¢', 'ok');
        a.later(500, function () { a.show('ts-a2'); a.add('ts-a2', 'glow'); });
      }, wait: 2800 },
      { line: [17, 18, 19, 20, 21, 22], say: 'Slow down when stakes are high, numbers are involved, or it feels too easy.', run: function (a) {
        a.rm('ts-s2 ts-a2', 'glow'); a.hide('ts-w');
        a.show('ts-slow');
        range(4).forEach(function (k) { a.later(250 + k * 250, function () { a.show('ts-sc' + k); }); });
      }, wait: 3000 },
      { say: 'Let System 1 run the familiar — and <b>call in System 2</b> when it matters.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. Learning by Conditioning ======================= */
  var CDF = [3, 7, 11], CDV = [1, 7, 8];           /* rewarded presses: fixed (every 4th) vs variable */
  var cdDot = function (r, k) {
    var win = (r ? CDV : CDF).indexOf(k) >= 0;
    return I('cd-d' + r + '-' + k, 200 + k * 23, r ? 344 : 312, win ? '★' : '', { w: 18, h: 18, cls: 'bh-dot ' + (win ? 'bh-win' : '') + (r ? ' purple' : ' blue') });
  };
  var cdBar = function (a, id, h) { a.css(id, 'height', h + 'px'); a.move(id, id === 'cd-bA' ? 656 : 712, 220 - h); };
  var cdResp = function (a, html, t) { tone(a, 'cd-resp', t); a.set('cd-resp', html); };

  S.push({
    id: 'conditioning', title: 'Learning by Conditioning', pillar: 'Learning', file: 'conditioning.md',
    tag: 'We learn what <b>predicts</b> good things (Pavlov) and repeat what <b>gets rewarded</b> (Skinner).',
    code: [
      '# Classical conditioning (Pavlov)',
      'Food → salivation (natural reflex)',
      '(unconditioned stimulus → response)',
      'Bell alone → nothing (neutral)',
      'Bell + food, paired many times',
      '- the bell starts to predict food',
      'Bell alone → salivation',
      '(now a conditioned response)',
      '',
      '# Operant conditioning (Skinner)',
      'Behaviour + reward → happens more',
      'Behaviour + punishment → happens less',
      '(Punishment suppresses; reward teaches)',
      '',
      '# Reinforcement schedules',
      '- Fixed: reward every 4th press',
      '- Variable: unpredictable → most persistent',
      '',
      '# Everyday',
      '- Treat when the dog sits',
      '- App streaks, likes (variable rewards)',
      '- Praise a child’s effort'
    ].join('\n'),
    html: svg(
      wire('cd-wb', 'M 88 106 L 196 122', { cls: 'bh-cw' }) +
      wire('cd-wf', 'M 88 176 L 196 146', { cls: 'bh-cw' }) +
      '<path class="bh-axis" d="M 640 220 L 768 220"/>') +
      zone('cd-rc', 20, 52, 370, 206, 'Classical · Pavlov') +
      zone('cd-ro', 410, 52, 370, 206, 'Operant · Skinner') +
      emo('cd-bell', 40, 82, '🔔', 34) + emo('cd-food', 40, 152, '🍖', 34) +
      emo('cd-dog', 198, 90, '🐕', 64) + emo('cd-drool', 268, 136, '💧', 22, 'hidden') +
      txt('cd-pair', 34, 222, 150, 'pairings: <b id="cd-pn">0</b>') +
      I('cd-resp', 190, 216, '–', { w: 186, cls: 'bh-resp gray' }) +
      I('cd-lA', 428, 90, '<b>A</b> → 🟤 food', { w: 118, cls: 'bh-lever green' }) +
      I('cd-lB', 428, 166, '<b>B</b> → 🔊 buzz', { w: 118, cls: 'bh-lever red' }) +
      emo('cd-rat', 568, 122, '🐀', 34) +
      txt('cd-ct', 636, 80, 136, 'presses / min', 'bh-c') +
      I('cd-bA', 656, 196, '', { w: 34, h: 24, cls: 'bh-bar green' }) +
      I('cd-bB', 712, 160, '', { w: 34, h: 60, cls: 'bh-bar red' }) +
      txt('cd-xA', 656, 226, 34, 'A', 'bh-c') + txt('cd-xB', 712, 226, 34, 'B', 'bh-c') +
      I('cd-sch', 20, 272, '<div class="hd">Reinforcement schedules</div>', { w: 470, h: 108, cls: 'card purple hidden' }) +
      txt('cd-s0', 34, 312, 160, 'fixed · every 4th', 'hidden') + txt('cd-s1', 34, 344, 160, 'variable · random', 'hidden') +
      range(12).map(function (k) { return cdDot(0, k) + cdDot(1, k); }).join('') +
      I('cd-ev', 510, 272, '<div class="hd">Everyday</div>' +
        ['🐕 sits → gets a treat', '📱 streaks & likes (variable)', '🧒 praise for effort'].map(function (t, k) {
          return '<div class="bh-line hidden" id="cd-e' + k + '">' + t + '</div>';
        }).join(''), { w: 270, h: 108, cls: 'card green hidden' }) +
      moral(398, 'What gets rewarded gets repeated — so choose rewards wisely'),
    steps: [
      { line: [0, 1, 2], say: 'Food makes a dog salivate <b>naturally</b> — no learning needed.', run: function (a) {
        a.add('cd-ro', 'bh-dim'); a.add('cd-bell', 'bh-dim');
        a.draw('cd-wf'); a.send('cd-food', 'cd-dog', '🍖', '');
        a.later(600, function () { a.show('cd-drool'); cdResp(a, 'salivates · natural', 'green'); });
      }, wait: 2500 },
      { line: 3, say: 'A bell alone means <b>nothing</b> to the dog — yet.', run: function (a) {
        a.rm('cd-wf', 'drawn'); a.hide('cd-drool'); a.rm('cd-bell', 'bh-dim'); a.add('cd-food', 'bh-dim');
        a.draw('cd-wb'); a.flash('cd-bell', 'shake'); cdResp(a, 'no response', 'gray');
      }, wait: 2300 },
      { line: [4, 5], say: 'Ring the bell, then give food — <b>again and again</b>.', run: function (a) {
        a.rm('cd-food', 'bh-dim'); a.draw('cd-wf'); cdResp(a, 'learning…', 'amber');
        range(10).forEach(function (k) {
          a.later(k * 230, function () { a.set('cd-pn', String(k + 1)); if (k % 3 === 0) { a.flash('cd-bell', 'shake'); a.send('cd-food', 'cd-dog', '🍖', ''); } });
        });
        a.show('cd-drool');
      }, wait: 3200 },
      { line: [6, 7], say: 'Now the <b>bell alone</b> triggers salivation: a conditioned response.', run: function (a) {
        a.rm('cd-wf', 'drawn'); a.add('cd-food', 'bh-dim'); a.hide('cd-drool');
        a.flash('cd-bell', 'shake');
        a.later(500, function () { a.show('cd-drool'); a.flash('cd-drool'); cdResp(a, 'salivates to the bell!', 'purple'); });
      }, wait: 2800 },
      { line: [9, 10], say: '<b>Operant</b>: a behaviour followed by a <b>reward</b> happens more often.', run: function (a) {
        a.rm('cd-ro', 'bh-dim'); a.add('cd-rc', 'bh-dim');
        a.move('cd-rat', 556, 84);
        [0, 1, 2].forEach(function (i) {
          a.later(300 + i * 600, function () { a.flash('cd-lA'); a.send('cd-lA', 'cd-rat', '🟤', 'ok'); cdBar(a, 'cd-bA', [48, 72, 100][i]); });
        });
      }, wait: 2900 },
      { line: [11, 12], say: 'A behaviour followed by something unpleasant happens <b>less</b>.', run: function (a) {
        a.move('cd-rat', 556, 160);
        a.later(400, function () { a.flash('cd-lB', 'shake'); a.send('cd-lB', 'cd-rat', '🔊', 'bad'); });
        a.later(900, function () { cdBar(a, 'cd-bB', 12); a.move('cd-rat', 568, 122); });
      }, wait: 2700 },
      { line: [14, 15, 16], say: 'Rewards that come <b>unpredictably</b> keep a behaviour going the longest.', run: function (a) {
        a.rm('cd-rc', 'bh-dim'); a.show('cd-sch cd-s0 cd-s1');
        range(12).forEach(function (k) { a.later(k * 140, function () { a.add('cd-d0-' + k + ' cd-d1-' + k, 'bh-lit'); }); });
      }, wait: 3200 },
      { line: [18, 19, 20, 21], say: 'Everyday: a treat for a sitting dog, app streaks and likes, praise for effort.', run: function (a) {
        a.show('cd-ev');
        range(3).forEach(function (k) { a.later(250 + k * 350, function () { a.show('cd-e' + k); }); });
      }, wait: 3000 },
      { say: 'Notice the rewards around you — and the ones <b>you</b> hand out.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Social Influence ======================= */
  var SIP = 5;                                       /* the real participant's seat */
  var siX = function (k) { return 206 + k * 38; };
  var siPaper = '<svg viewBox="0 0 156 140" width="156" height="140" aria-hidden="true">' +
    '<text x="78" y="16" text-anchor="middle">Which matches X?</text>' +
    '<path class="bh-sep" d="M 48 30 L 48 116"/>' +
    '<path class="bh-ln" d="M 22 46 L 22 110"/>' +
    '<path class="bh-ln" d="M 74 66 L 74 110"/>' +
    '<path id="si-lB" class="bh-ln" d="M 102 46 L 102 110"/>' +
    '<path class="bh-ln" d="M 130 26 L 130 110"/>' +
    [['X', 22], ['A', 74], ['B', 102], ['C', 130]].map(function (l) { return '<text x="' + l[1] + '" y="130" text-anchor="middle">' + l[0] + '</text>'; }).join('') +
    '</svg>';
  var siSay = function (a, k, txt2, t) { tone(a, 'si-q' + k, t); a.show('si-q' + k); a.set('si-q' + k, txt2); };

  S.push({
    id: 'social-influence', title: 'Social Influence', pillar: 'Social', file: 'social.md',
    tag: 'Other people quietly steer what we say and do — knowing how helps us choose when to go along.',
    code: [
      '# Conformity (Asch, 1950s)',
      'Which line matches X? Clearly B.',
      'Actors in the group all answer “A”.',
      '- About 1/3 of answers went along',
      '- One ally → conformity fell to ~5%',
      '(1950s US students; varies by culture)',
      '',
      '# Social proof',
      '- A busy place “must be good”',
      '# Authority',
      '- Titles and uniforms raise compliance',
      '(Milgram’s studies; methods debated)',
      '# Bystander effect',
      '- Alone: 85% helped; 4 others: 31%',
      '(Darley & Latané 1968. CCTV study, 2019:',
      'someone helped in ~9 of 10 conflicts)',
      '',
      '# Ways to resist',
      '- Find one ally, or be one',
      '- Ask why the crowd is there',
      '- Ask: is this expert right here?',
      '- Point at one person: “You, call for help”'
    ].join('\n'),
    html: svg('') +
      zone('si-r1', 20, 52, 460, 200, 'Conformity · Asch') +
      zone('si-r2', 496, 52, 284, 200, 'Social proof') +
      zone('si-r3', 20, 264, 460, 120, 'Bystander effect') +
      zone('si-r4', 496, 264, 284, 120, 'Authority') +
      I('si-card', 34, 80, siPaper, { w: 156, h: 140, cls: 'bh-paper' }) +
      range(7).map(function (k) {
        return person('si-p' + k, siX(k), 150, 26, k === SIP ? 'blue' : 'gray') +
          bubble('si-q' + k, siX(k) - 3, 116, 32, 'A', 'gray hidden');
      }).join('') +
      txt('si-you', siX(SIP) - 8, 194, 42, 'you', 'bh-c bh-strong blue') +
      txt('si-stat', 206, 220, 260, '', 'hidden') +
      tip('si-t1', 206, 216, 256, 'find one ally — or be one') +
      I('si-shA', 510, 82, '<b>🍝 Luigi’s</b><small>queue outside</small>', { w: 124, h: 58, cls: 'bh-shop green dim' }) +
      I('si-shB', 646, 82, '<b>🍜 Mei’s</b><small>empty</small>', { w: 124, h: 58, cls: 'bh-shop gray dim' }) +
      range(4).map(function (k) { return person('si-c' + k, 516 + k * 24, 150, 20, 'gray hidden'); }).join('') +
      person('si-nw', 700, 150, 20, 'blue hidden') +
      txt('si-spl', 510, 196, 260, '“busy → must be good”', 'bh-c hidden') +
      tip('si-t2', 512, 218, 254, 'ask why it’s busy') +
      person('si-boss', 514, 296, 30, 'purple dim') +
      bubble('si-ord', 556, 290, 112, '“Do it now.”', 'purple hidden') +
      range(3).map(function (k) { return person('si-f' + k, 690 + k * 28, 304, 22, 'gray dim'); }).join('') +
      txt('si-aul', 510, 354, 256, 'titles & uniforms → compliance', 'bh-c hidden') +
      tip('si-t4', 512, 348, 254, 'is this expert right here?') +
      person('si-v', 46, 300, 26, 'red bh-lie dim') +
      person('si-y0', 100, 296, 22, 'gray hidden') +
      range(4).map(function (k) { return person('si-y' + (k + 1), 130 + k * 26, 296, 22, 'gray hidden'); }).join('') +
      I('si-br0', 254, 300, '<span>alone</span><span class="bh-track"><i id="si-bv0" style="width:0%"></i></span><b id="si-bn0">–</b>', { w: 216, cls: 'bh-hrow green hidden' }) +
      I('si-br1', 254, 326, '<span>+4 others</span><span class="bh-track"><i id="si-bv1" style="width:0%"></i></span><b id="si-bn1">–</b>', { w: 216, cls: 'bh-hrow red hidden' }) +
      tip('si-t3', 34, 352, 436, 'point at one person: “You — call for help!”') +
      moral(398, 'Groups shape behaviour — one clear voice can change the outcome'),
    steps: [
      { line: [0, 1], say: '<b>Asch</b>: which line matches X? Easy — it’s <b>B</b>.', run: function (a) {
        a.add('si-r1', 'bh-focus'); a.add('si-lB', 'bh-ok');
      }, wait: 2400 },
      { line: 2, say: 'But five people before you all say <b>A</b> — calmly and confidently.', run: function (a) {
        range(5).forEach(function (k) { a.later(k * 330, function () { siSay(a, k, 'A', 'amber'); }); });
      }, wait: 2900 },
      { line: 3, say: 'Many go along: about <b>a third</b> of answers matched the wrong group.', run: function (a) {
        siSay(a, SIP, 'A…', 'amber'); a.flash('si-p' + SIP, 'shake');
        a.show('si-stat'); a.set('si-stat', 'conformed on ~<b>1 in 3</b> answers');
      }, wait: 2700 },
      { line: [4, 5], say: 'With just <b>one ally</b> giving the right answer, conformity drops sharply.', run: function (a) {
        tone(a, 'si-p1', 'green'); siSay(a, 1, 'B', 'green');
        a.later(600, function () { siSay(a, SIP, 'B', 'green'); });
        a.set('si-stat', 'with one ally: ~<b>5%</b> conformed');
      }, wait: 2800 },
      { line: [7, 8], say: '<b>Social proof</b>: a busy restaurant looks better — so we join the queue.', run: function (a) {
        a.rm('si-r1', 'bh-focus'); a.add('si-r2', 'bh-focus'); a.rm('si-shA si-shB', 'dim');
        range(4).forEach(function (k) { a.later(k * 150, function () { a.show('si-c' + k); }); });
        a.show('si-nw'); a.later(800, function () { a.move('si-nw', 614, 150); a.show('si-spl'); });
      }, wait: 2800 },
      { line: [9, 10, 11], say: '<b>Authority</b>: a uniform or title makes people more likely to comply.', run: function (a) {
        a.rm('si-r2', 'bh-focus'); a.add('si-r4', 'bh-focus'); a.rm('si-boss', 'dim'); a.show('si-ord');
        range(3).forEach(function (k) {
          a.later(400 + k * 250, function () { a.send('si-ord', 'si-f' + k, '', 'bh-dotp'); });
          a.later(900 + k * 250, function () { a.rm('si-f' + k, 'dim'); tone(a, 'si-f' + k, 'amber'); });
        });
        a.show('si-aul');
      }, wait: 2900 },
      { line: [12, 13, 14, 15], say: '<b>Bystander effect</b>: with more people around, each feels less responsible.', run: function (a) {
        a.rm('si-r4', 'bh-focus'); a.add('si-r3', 'bh-focus'); a.rm('si-v', 'dim'); a.show('si-y0 si-br0');
        a.later(400, function () { a.css('si-bv0', 'width', '85%'); a.set('si-bn0', '85%'); });
        a.later(1300, function () {
          range(4).forEach(function (k) { a.spawn('si-y' + (k + 1), [140 + k * 26, 450]); });
          a.show('si-br1'); a.css('si-bv1', 'width', '31%'); a.set('si-bn1', '31%');
        });
      }, wait: 3400 },
      { line: [17, 18, 19, 20, 21], say: 'Resist: find an ally, ask why, question titles, and point at <b>one</b> helper.', run: function (a) {
        a.rm('si-r3', 'bh-focus'); a.hide('si-stat si-aul');
        ['si-t1', 'si-t2', 'si-t4', 'si-t3'].forEach(function (id, k) { a.later(k * 280, function () { a.show(id); }); });
      }, wait: 3200 },
      { say: 'Understanding influence lets you <b>choose</b> when to follow — and when to lead.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.BEHAV_SCENES = S;
})();
