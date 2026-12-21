/* How Human Behaviour Works — advanced lessons (emotions & the brain, motivation / SDT, loss aversion).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of the notes in `code`.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so deep links land on the same picture as live playback. CSS lives in advanced.css (xbh-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b>' + title + '</b><small id="' + id + '-s">' + sub + '</small>', { w: w, h: h, cls: 'xbh-box ' + (cls || 'gray') });
  };
  var kv = function (id, k, v) { return '<div class="xbh-kv" id="' + id + '"><i>' + k + '</i><b id="' + id + '-v">' + v + '</b></div>'; };
  var meter = function (id, k, pct) {
    return '<div class="xbh-kv"><i>' + k + '</i><span class="xbh-meter"><i id="' + id + '" style="width:' + pct + '%"></i></span></div>';
  };
  var path = function (id, d, cls) { return '<path id="' + id + '" class="' + cls + '" d="' + d + '"/>'; };

  var S = [];

  /* ======================= A1. Emotions & the Brain ======================= */
  /* body readings at each moment: calm → alarm → reappraised → argument → regulated */
  var BODY = {
    calm:  { hr: 72,  ad: 8,  br: 'calm',     mu: 'relaxed' },
    alarm: { hr: 128, ad: 88, br: 'fast',     mu: 'tense · jump!' },
    eased: { hr: 88,  ad: 40, br: 'slowing',  mu: 'loosening' },
    fight: { hr: 118, ad: 80, br: 'fast',     mu: 'clenched' },
    reg:   { hr: 78,  ad: 22, br: 'slow',     mu: 'easing' }
  };
  var setBody = function (a, k, t) {
    var b = BODY[k];
    a.set('em-hr-v', b.hr + ' bpm'); a.css('em-ad', 'width', b.ad + '%');
    a.set('em-br-v', b.br); a.set('em-mu-v', b.mu);
    tone(a, 'em-body', t);
  };

  S.push({
    id: 'emotions-brain', title: 'Emotions & the Brain', pillar: 'Emotion', file: 'emotions.md',
    tag: 'A fast alarm fires <b>before</b> you think — then a slower, smarter check catches up and calms it down.',
    code: [
      '# Emotions & the brain',
      '(a fast alarm, then a slower check)',
      '',
      '1. Senses → thalamus (relay station)',
      '2. Low road: thalamus → amygdala',
      '   fast but rough: “snake?!”',
      '3. Body: heart rate up, adrenaline',
      '   fight / flight / freeze',
      '4. High road: → sensory cortex',
      '   slower, detailed: “just a stick”',
      '5. Prefrontal cortex calms the alarm',
      '   (the body takes minutes to settle)',
      '',
      '# In an argument',
      '- Trigger: “You always…”',
      '- Hijack: alarm outruns reasoning',
      '',
      '# Regulate',
      '- Pause: slow breath, longer exhale',
      '- Name it: “I’m feeling defensive”',
      '  (labelling can dampen the alarm)',
      '',
      'Takeaway: feel first, think second'
    ].join('\n'),
    html: svg(
      wire('em-w0', 'M 192 138 L 228 138') +
      wire('em-w1', 'M 295 168 L 295 234', { cls: 'xbh-hot' }) +
      wire('em-w2', 'M 362 132 C 390 120, 395 90, 418 88', { cls: 'xbh-cool' }) +
      wire('em-w3', 'M 495 118 L 495 164', { cls: 'xbh-cool' }) +
      wire('em-w4', 'M 420 206 C 395 214, 385 236, 364 250', { cls: 'xbh-cool' }) +
      wire('em-w5', 'M 362 282 C 520 304, 566 268, 604 206', { cls: 'xbh-hot' })) +
    I('em-stim', 20, 60, '<div class="hd">on the path…</div>' +
      '<svg class="xbh-stim" width="146" height="74" viewBox="0 0 146 74" aria-hidden="true">' +
      path('em-twig', 'M 96 26 L 108 6 M 40 44 L 30 64', 'xbh-twig xbh-off') +
      path('em-stick', 'M 6 44 C 30 12, 46 70, 72 40 S 116 16, 140 34', 'xbh-stick') + '</svg>' +
      '<div class="xbh-what" id="em-what">?</div>', { w: 170, h: 160, cls: 'card gray hidden' }) +
    box('em-thal', 230, 110, 130, 56, 'Thalamus', 'sensory relay', 'gray hidden') +
    box('em-amy', 230, 236, 130, 56, 'Amygdala', 'threat alarm', 'gray hidden') +
    box('em-ctx', 420, 60, 150, 56, 'Sensory cortex', 'detailed look', 'blue hidden') +
    box('em-pfc', 420, 166, 150, 56, 'Prefrontal cortex', 'context · reason', 'blue hidden') +
    I('em-lo', 196, 184, 'low road<br><b>fast · rough</b>', { w: 92, cls: 'xbh-wl red hidden' }) +
    I('em-hi', 236, 80, 'high road · <b>slower</b>', { w: 150, cls: 'xbh-wl blue hidden' }) +
    I('em-body', 600, 60, '<div class="hd">body</div>' + kv('em-hr', 'heart rate', BODY.calm.hr + ' bpm') +
      meter('em-ad', 'adrenaline', BODY.calm.ad) + kv('em-br', 'breathing', BODY.calm.br) + kv('em-mu', 'muscles', BODY.calm.mu),
      { w: 180, cls: 'card gray hidden' }) +
    box('em-trig', 20, 326, 170, 46, '“You always…”', 'trigger in an argument', 'amber hidden') +
    box('em-hij', 204, 326, 186, 46, 'Hijack', 'snap back, regret it', 'red hidden') +
    box('em-brt', 404, 326, 180, 46, 'Pause & breathe', 'slow, longer exhale', 'green hidden') +
    box('em-name', 598, 326, 182, 46, 'Name it', '“I feel defensive”', 'green hidden') +
    moral(396, 'Feel first, think second — then pause and name it'),
    steps: [
      { line: [3], say: 'A curvy shape lies on the path. Your eyes pass the signal to the <b>thalamus</b>, the brain’s sensory relay.', run: function (a) {
        a.show('em-stim em-thal'); a.draw('em-w0');
        a.send('em-stim', 'em-thal', 'signal', '');
      }, wait: 2400 },
      { line: [4, 5], say: 'The <b>low road</b>: a quick, rough copy goes straight to the <b>amygdala</b>, which sounds the alarm — “snake?!”', run: function (a) {
        a.show('em-amy em-lo'); a.draw('em-w1');
        a.send('em-thal', 'em-amy', 'danger?', 'bad');
        a.later(600, function () {
          tone(a, 'em-amy', 'red'); a.add('em-amy', 'glow'); a.flash('em-amy', 'shake');
          a.add('em-stick', 'xbh-snake'); a.set('em-what', 'snake?!'); tone(a, 'em-what', 'red');
        });
      }, wait: 2800 },
      { line: [6, 7], say: 'Before you have “thought” anything, the body is ready: heart races, <b>adrenaline</b> surges, you freeze or jump back.', run: function (a) {
        a.show('em-body'); a.draw('em-w5');
        a.send('em-amy', 'em-body', 'adrenaline', 'bad');
        a.later(650, function () { setBody(a, 'alarm', 'red'); a.add('em-body', 'glow'); });
      }, wait: 2800 },
      { line: [8, 9], say: 'Meanwhile the <b>high road</b> sends a fuller picture to the sensory cortex. Slower — but it sees bark and a twig: <b>just a stick</b>.', run: function (a) {
        a.rm('em-body', 'glow');
        a.show('em-ctx em-hi'); a.draw('em-w2');
        a.send('em-thal', 'em-ctx', 'details', '');
        a.later(700, function () {
          a.add('em-ctx', 'glow');
          a.rm('em-stick', 'xbh-snake'); a.rm('em-twig', 'xbh-off');
          a.set('em-what', 'just a stick'); tone(a, 'em-what', 'green');
        });
      }, wait: 3000 },
      { line: [10, 11], say: 'The <b>prefrontal cortex</b> adds context and damps the alarm. Heart rate falls — though the adrenaline lingers for minutes.', run: function (a) {
        a.rm('em-ctx', 'glow');
        a.show('em-pfc'); a.draw('em-w3 em-w4');
        a.send('em-pfc', 'em-amy', 'calm', 'ok');
        a.later(650, function () {
          a.rm('em-amy', 'glow'); tone(a, 'em-amy', 'amber');
          setBody(a, 'eased', 'amber');
        });
      }, wait: 3000 },
      { line: [13, 14, 15], say: 'Words can trip the same alarm. In a heated argument the amygdala can outrun reasoning — an “<b>emotional hijack</b>”.', run: function (a) {
        a.add('em-stim', 'dim');
        a.show('em-trig em-hij');
        a.send('em-trig', 'em-amy', 'threat!', 'bad');
        a.later(650, function () {
          tone(a, 'em-amy', 'red'); a.add('em-amy', 'glow'); a.flash('em-amy', 'shake');
          setBody(a, 'fight', 'red'); a.add('em-hij', 'glow');
        });
      }, wait: 3200 },
      { line: [17, 18, 19, 20], say: 'Regulate: <b>pause</b> for a slow breath with a longer exhale, and <b>name</b> the feeling — labelling it can quiet the alarm.', run: function (a) {
        a.rm('em-hij', 'glow'); a.add('em-hij', 'dim');
        a.show('em-brt em-name'); a.add('em-pfc', 'glow');
        a.send('em-name', 'em-pfc', 'name it', 'ok');
        a.later(700, function () {
          a.rm('em-amy', 'glow'); tone(a, 'em-amy', 'green');
          setBody(a, 'reg', 'green');
        });
      }, wait: 3200 },
      { line: [22], say: 'Emotions arrive fast for good reason. You can’t stop the first spark — but you can <b>pause</b> before you act on it.', run: function (a) {
        a.rm('em-pfc', 'glow'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= A2. Motivation: Intrinsic vs Extrinsic (SDT) ======================= */
  var LOW = -62, HIGH = 58;    /* dial needle angles (deg) */
  var NEEDS = [
    { id: 'mo-d0', n: 'Autonomy', sub: '“I chose this”', t: 'blue' },
    { id: 'mo-d1', n: 'Competence', sub: '“I’m improving”', t: 'green' },
    { id: 'mo-d2', n: 'Relatedness', sub: '“I belong”', t: 'purple' }
  ];
  var dy = function (k) { return 60 + 86 * k; };   /* dial card top */
  /* Lepper, Greene & Nisbett (1973): % of later free-play time spent drawing */
  var STUDY = [['no reward', 16.7, 'gray'], ['surprise reward', 18.1, 'green'], ['expected reward', 8.6, 'red']];
  var dialCard = function (d, k) {
    return I(d.id, 20, dy(k), '<div class="xbh-dt"><b>' + d.n + '</b><small>' + d.sub + '</small></div>' +
      '<svg class="xbh-dial" width="72" height="44" viewBox="0 0 72 44" aria-hidden="true">' +
      '<path class="xbh-arc" d="M 8 38 A 28 28 0 0 1 64 38"/>' +
      '<line id="' + d.id + '-n" class="xbh-needle" x1="36" y1="38" x2="36" y2="14" style="transform:rotate(' + LOW + 'deg)"/>' +
      '<circle class="xbh-hub" cx="36" cy="38" r="4"/></svg>', { w: 220, h: 74, cls: 'xbh-dialcard ' + d.t + ' hidden' });
  };
  var needle = function (a, k, deg) { a.css(NEEDS[k].id + '-n', 'transform', 'rotate(' + deg + 'deg)'); };
  var tank = function (a, pct, word) { a.css('mo-fill', 'height', pct + '%'); a.set('mo-st', word); };
  var studyRow = function (r, k) {
    return '<div class="xbh-bar ' + r[2] + '"><i>' + r[0] + '</i><span class="xbh-meter"><i id="mo-b' + k + '" style="width:0%"></i></span>' +
      '<b id="mo-b' + k + '-v">–</b></div>';
  };
  var apply = function (id, y, label, chips) {
    return I(id, 20, y, '<i>' + label + '</i>' + chips.map(function (c, k) { return '<span class="chip ' + NEEDS[k].t + '">' + c + '</span>'; }).join(''),
      { w: 760, cls: 'xbh-apply hidden' });
  };

  S.push({
    id: 'motivation-sdt', title: 'Motivation: Intrinsic vs Extrinsic', pillar: 'Motivation', file: 'motivation.md',
    tag: 'Three needs — <b>autonomy</b>, <b>competence</b>, <b>relatedness</b> — fuel the drive that comes from inside; controlling rewards can drain it.',
    code: [
      '# Self-Determination Theory',
      '(Deci & Ryan, 1985 onward)',
      '',
      'Intrinsic: done for its own sake',
      'Extrinsic: done for a separate payoff',
      '',
      '# Three needs feed intrinsic drive',
      '1. Autonomy: “I chose this”',
      '2. Competence: “I’m getting better”',
      '3. Relatedness: “I belong here”',
      '',
      '# Overjustification effect',
      '- Promise a prize for drawing',
      '- Later: free-time drawing drops',
      '  (Lepper, Greene & Nisbett, 1973)',
      '',
      '# Context matters',
      '- Controlling reward: interest can dip',
      '- Surprise or feedback: usually fine',
      '- Dull tasks: rewards often help',
      '',
      '# Apply it',
      '- Learning: choice, progress, peers',
      '- Work: ownership, mastery, team'
    ].join('\n'),
    html: svg(
      NEEDS.map(function (d, k) {
        return wire('mo-w' + k, 'M 242 ' + (dy(k) + 37) + ' C 262 ' + (dy(k) + 37) + ', 270 ' + (150 + 40 * k) + ', 298 ' + (150 + 40 * k), { cls: 'xbh-c' + k });
      }).join('') +
      wire('mo-w3', 'M 370 80 L 370 112', { cls: 'xbh-hot' })) +
    NEEDS.map(dialCard).join('') +
    I('mo-rw', 290, 50, '$ “Draw → get a prize”', { w: 160, cls: 'xbh-pill amber hidden' }) +
    I('mo-tank', 300, 114, '<div class="xbh-th">intrinsic<br>motivation</div><div class="xbh-vtank"><i id="mo-fill" style="height:20%"></i></div>' +
      '<div class="xbh-st" id="mo-st">low</div>', { w: 140, h: 196, cls: 'card purple hidden' }) +
    I('mo-study', 470, 56, '<div class="hd">Drawing study · Lepper ’73</div><div class="xbh-sub">kids who already loved drawing —<br>share of later free time spent drawing</div>' +
      STUDY.map(studyRow).join(''), { w: 310, cls: 'card blue hidden' }) +
    I('mo-ctl', 470, 228, '<b>Controlling</b> “do X, get Y” → interest can dip', { w: 310, cls: 'xbh-note red hidden' }) +
    I('mo-inf', 470, 268, '<b>Informational</b> praise, surprise → usually fine', { w: 310, cls: 'xbh-note green hidden' }) +
    apply('mo-ap0', 318, 'Learning', ['choose the project', 'visible progress', 'learn with peers']) +
    apply('mo-ap1', 354, 'Work', ['own how you work', 'stretch + feedback', 'a team that cares']) +
    moral(398, 'Feed the three needs — use rewards to inform, not to control'),
    steps: [
      { line: [3, 4], say: '<b>Intrinsic</b> motivation: doing something because it’s interesting or meaningful. <b>Extrinsic</b>: doing it for a separate payoff.', run: function (a) {
        a.show('mo-tank ' + NEEDS.map(function (d) { return d.id; }).join(' '));
        tank(a, 20, 'low');
      }, wait: 2800 },
      { line: [6, 7], say: '<b>Autonomy</b>: feeling you chose it and can steer how. Turn that dial up and the inner drive rises.', run: function (a) {
        needle(a, 0, HIGH); a.add('mo-d0', 'glow'); a.draw('mo-w0');
        a.send('mo-d0', 'mo-tank', 'choice', 'xbh-pk0');
        a.later(600, function () { tank(a, 42, 'rising'); });
      }, wait: 2600 },
      { line: [8], say: '<b>Competence</b>: feeling effective and improving — challenges that stretch you, with clear feedback.', run: function (a) {
        a.rm('mo-d0', 'glow'); needle(a, 1, HIGH); a.add('mo-d1', 'glow'); a.draw('mo-w1');
        a.send('mo-d1', 'mo-tank', 'progress', 'xbh-pk1');
        a.later(600, function () { tank(a, 64, 'rising'); });
      }, wait: 2600 },
      { line: [9], say: '<b>Relatedness</b>: feeling connected to people who care. All three satisfied → strong, self-sustaining motivation.', run: function (a) {
        a.rm('mo-d1', 'glow'); needle(a, 2, HIGH); a.add('mo-d2', 'glow'); a.draw('mo-w2');
        a.send('mo-d2', 'mo-tank', 'belonging', 'xbh-pk2');
        a.later(600, function () { tank(a, 86, 'high'); });
      }, wait: 2800 },
      { line: [11, 12], say: 'Now add a <b>controlling</b> reward: “draw and you’ll get a prize.” It can feel like pressure — autonomy drops, and so does interest.', run: function (a) {
        a.rm('mo-d2', 'glow'); a.show('mo-rw'); a.draw('mo-w3');
        a.send('mo-rw', 'mo-tank', 'pressure', 'bad');
        a.later(650, function () { needle(a, 0, -8); tank(a, 52, 'dropping'); a.flash('mo-tank', 'shake'); });
      }, wait: 3000 },
      { line: [12, 13, 14], say: 'The classic study: children who <b>expected</b> a prize later chose drawing about <b>half</b> as often as children given none or a surprise one.', run: function (a) {
        a.show('mo-study');
        STUDY.forEach(function (r, k) {
          a.later(300 + k * 350, function () { a.css('mo-b' + k, 'width', (r[1] / 20 * 100) + '%'); a.set('mo-b' + k + '-v', '≈' + Math.round(r[1]) + '%'); });
        });
      }, wait: 3200 },
      { line: [16, 17, 18, 19], say: 'Context matters: the effect is debated in size. <b>Controlling</b>, expected rewards tend to undermine; <b>informational</b> praise and surprises usually don’t.', run: function (a) {
        a.show('mo-ctl mo-inf');
        a.text('mo-rw', '“Great progress!”'); tone(a, 'mo-rw', 'green'); a.add('mo-w3', 'xbh-ok');
        a.later(600, function () { needle(a, 0, 44); tank(a, 80, 'recovering'); });
      }, wait: 3400 },
      { line: [21, 22, 23], say: 'Apply it: in learning and at work, design for <b>choice</b>, visible <b>progress</b> and real <b>connection</b> — not just carrots.', run: function (a) {
        a.show('mo-ap0'); a.later(400, function () { a.show('mo-ap1'); });
      }, wait: 3000 },
      { say: 'Pay people fairly — then let autonomy, competence and relatedness do the motivating.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= A3. Loss Aversion & Prospect Theory ======================= */
  var ALPHA = 0.88, LAMBDA = 2;           /* curvature and loss-aversion ratio (approximate) */
  var OX = 210, OY = 172, SX = 1.6, SY = 0.9;
  var v = function (x) { return x >= 0 ? Math.pow(x, ALPHA) : -LAMBDA * Math.pow(-x, ALPHA); };
  var px = function (x) { return OX + SX * x; };
  var py = function (x) { return OY - SY * v(x); };
  var curve = function (from, to) {
    var d = '', n = 24;
    for (var k = 0; k <= n; k++) {
      var x = from + (to - from) * k / n;
      d += (k ? ' L ' : 'M ') + px(x).toFixed(1) + ' ' + py(x).toFixed(1);
    }
    return d;
  };
  var GAIN = 100, LOSS = -100, WIN = 150;
  var BET = 0.5 * v(WIN) + 0.5 * v(LOSS);                         /* felt value of the coin flip (< 0) */
  var EV = 0.5 * WIN + 0.5 * LOSS;                                 /* expected money (+25) */
  var RATIO = -v(LOSS) / v(GAIN);                                  /* = LAMBDA */
  var MUG = { buy: 2.87, sell: 7.12 };                             /* Kahneman, Knetsch & Thaler (1990) medians */

  S.push({
    id: 'loss-aversion', title: 'Loss Aversion & Prospect Theory', pillar: 'Decisions', file: 'decisions.md',
    tag: 'Losing $100 stings roughly <b>twice</b> as much as winning $100 pleases — and that tilts many of our choices.',
    code: [
      '# Prospect theory',
      '(Kahneman & Tversky, 1979)',
      '',
      '- Outcomes felt as gains or losses',
      '  from a reference point (status quo)',
      '- Gains: the curve flattens out',
      '- Losses: the curve is steeper',
      '  −$100 hurts ≈ 2× what +$100 pleases',
      '  (estimates vary, about 1.5–2.5×)',
      '',
      'Bet: 50% win $150 / 50% lose $100',
      '  → many people say no',
      '',
      '# Framing',
      '- “90% survive” → more pick surgery',
      '- “10% die” → fewer pick it',
      '  (same facts, different frame)',
      '',
      '# Endowment effect',
      '- Owners ask ~$7 for a mug',
      '- Buyers offer ~$3 for the same mug',
      '  (Kahneman, Knetsch & Thaler, 1990)',
      '',
      '# Decide better',
      '1. Reframe it both ways',
      '2. Think in final totals',
      '3. “Would I buy it today?”'
    ].join('\n'),
    html: svg(
      '<rect class="xbh-plotbg" x="20" y="50" width="380" height="266" rx="14"/>' +
      wire('la-ax', 'M 34 ' + OY + ' L 388 ' + OY, { marker: 'none', cls: 'xbh-axis' }) +
      wire('la-ay', 'M ' + OX + ' 60 L ' + OX + ' 306', { marker: 'none', cls: 'xbh-axis' }) +
      wire('la-cg', curve(0, 105), { marker: 'none', cls: 'xbh-curve xbh-cg' }) +
      wire('la-cl', curve(-105, 0), { marker: 'none', cls: 'xbh-curve xbh-cl' }) +
      wire('la-bg', 'M ' + px(GAIN) + ' ' + OY + ' L ' + px(GAIN) + ' ' + py(GAIN).toFixed(1), { marker: 'none', cls: 'xbh-mag xbh-cg' }) +
      wire('la-bl', 'M ' + px(LOSS) + ' ' + OY + ' L ' + px(LOSS) + ' ' + py(LOSS).toFixed(1), { marker: 'none', cls: 'xbh-mag xbh-cl' })) +
    I('la-t0', 30, 178, '← losses', { cls: 'xbh-tick hidden' }) +
    I('la-t1', 336, 178, 'gains →', { cls: 'xbh-tick hidden' }) +
    I('la-t2', 216, 56, 'feels good', { cls: 'xbh-tick hidden' }) +
    I('la-t3', 216, 292, 'feels bad', { cls: 'xbh-tick hidden' }) +
    I('la-o', OX - 6, OY - 6, '', { w: 12, h: 12, cls: 'xbh-pt gray hidden' }) +
    I('la-ol', 218, 178, 'status quo', { cls: 'xbh-tick hidden' }) +
    I('la-pg', px(GAIN) - 6, py(GAIN) - 6, '', { w: 12, h: 12, cls: 'xbh-pt green hidden' }) +
    I('la-lg', px(GAIN) - 96, py(GAIN) - 34, '+$100 → joy <b>1×</b>', { w: 120, cls: 'xbh-val green hidden' }) +
    I('la-pl', px(LOSS) - 6, py(LOSS) - 6, '', { w: 12, h: 12, cls: 'xbh-pt red hidden' }) +
    I('la-ll', px(LOSS) + 14, py(LOSS) + 6, '−$100 → pain <b>≈' + RATIO.toFixed(0) + '×</b>', { w: 134, cls: 'xbh-val red hidden' }) +
    I('la-bet', 32, 58, '<div class="hd">coin-flip bet</div>' + kv('la-bh', 'heads', '+$' + WIN) + kv('la-bt', 'tails', '−$' + (-LOSS)) +
      kv('la-bv', 'feels', '–'), { w: 166, cls: 'card amber xbh-mini hidden' }) +
    I('la-fr', 420, 50, '<div class="hd">framing · same operation</div><div class="xbh-fr">' +
      '<div class="xbh-fc green"><b>“90% survive”</b><span class="xbh-meter"><i id="la-f0" style="width:0%"></i></span><small id="la-f0v">choose surgery?</small></div>' +
      '<div class="xbh-fc red"><b>“10% die”</b><span class="xbh-meter"><i id="la-f1" style="width:0%"></i></span><small id="la-f1v">choose surgery?</small></div>' +
      '</div>', { w: 360, cls: 'card purple hidden' }) +
    I('la-en', 420, 196, '<div class="hd">endowment effect · one mug</div>' +
      '<div class="xbh-bar gray"><i>buyers pay</i><span class="xbh-meter"><i id="la-m0" style="width:0%"></i></span><b id="la-m0v">–</b></div>' +
      '<div class="xbh-bar amber hidden" id="la-own"><i>owners ask</i><span class="xbh-meter"><i id="la-m1" style="width:0%"></i></span><b id="la-m1v">–</b></div>',
      { w: 360, cls: 'card amber hidden' }) +
    box('la-d0', 20, 328, 240, 48, 'Reframe both ways', '“survive” and “die”', 'green hidden') +
    box('la-d1', 280, 328, 240, 48, 'Think in final totals', 'not gains vs losses', 'green hidden') +
    box('la-d2', 540, 328, 240, 48, '“Would I buy it today?”', 'beats “but it’s mine”', 'green hidden') +
    moral(398, 'Losses loom larger than gains — check the frame before you choose'),
    steps: [
      { line: [3, 4], say: 'We judge outcomes as <b>gains or losses</b> from a reference point — usually where we are now — not as final totals.', run: function (a) {
        a.draw('la-ax la-ay'); a.show('la-t0 la-t1 la-t2 la-t3 la-o la-ol'); a.add('la-o', 'glow');
      }, wait: 2600 },
      { line: [5], say: 'Gains feel good, but each extra dollar adds a little less — the curve <b>flattens</b>.', run: function (a) {
        a.rm('la-o', 'glow'); a.draw('la-cg');
        a.later(700, function () { a.show('la-pg la-lg'); a.draw('la-bg'); });
      }, wait: 2600 },
      { line: [6, 7, 8], say: 'Losses fall <b>steeper</b>: losing $100 hurts roughly <b>twice</b> as much as winning $100 feels good (estimates vary).', run: function (a) {
        a.draw('la-cl');
        a.later(700, function () { a.show('la-pl la-ll'); a.draw('la-bl'); a.flash('la-ll', 'pulse'); });
      }, wait: 3000 },
      { line: [10, 11], say: 'So a fair-looking bet — +$' + WIN + ' or −$' + (-LOSS) + ', on average <b>+$' + EV + '</b> — still <b>feels</b> like a loss. Many people turn it down.', run: function (a) {
        a.show('la-bet');
        a.later(500, function () { a.set('la-bv-v', (BET < 0 ? '−' : '+') + Math.abs(BET).toFixed(0) + ' → no'); tone(a, 'la-bv', 'red'); });
      }, wait: 3000 },
      { line: [13, 14, 15], say: '<b>Framing</b>: the same surgery described as “90% survive” or as “10% die”.', run: function (a) {
        a.show('la-fr');
      }, wait: 2400 },
      { line: [14, 15, 16], say: 'Identical facts, but the <b>loss</b> frame (“die”) makes fewer people — even doctors — choose surgery.', run: function (a) {
        a.later(300, function () { a.css('la-f0', 'width', '82%'); a.set('la-f0v', 'more say yes'); });
        a.later(650, function () { a.css('la-f1', 'width', '50%'); a.set('la-f1v', 'fewer say yes'); });
      }, wait: 3000 },
      { line: [18, 19, 20, 21], say: '<b>Endowment effect</b>: once a mug is yours, giving it up is a loss — owners asked about $' + Math.round(MUG.sell) + ', buyers offered about $' + Math.round(MUG.buy) + '.', run: function (a) {
        a.show('la-en');
        a.later(300, function () { a.css('la-m0', 'width', (MUG.buy / 8 * 100) + '%'); a.set('la-m0v', '≈$' + Math.round(MUG.buy)); });
        a.later(800, function () { a.show('la-own'); a.css('la-m1', 'width', (MUG.sell / 8 * 100) + '%'); a.set('la-m1v', '≈$' + Math.round(MUG.sell)); });
      }, wait: 3400 },
      { line: [23, 24, 25, 26], say: 'Decide better: <b>reframe</b> both ways, think in <b>final totals</b>, and ask “would I buy this today?”', run: function (a) {
        a.show('la-d0');
        a.later(300, function () { a.show('la-d1'); });
        a.later(600, function () { a.show('la-d2'); });
      }, wait: 3200 },
      { say: 'Loss aversion is normal — noticing the <b>frame</b> is how you stop it deciding for you.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.LL_ADVANCED = S;
})();
