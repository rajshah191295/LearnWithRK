/* Learning How to Learn track — Advanced lessons (level 'adv'): metacognition, learning a language,
 * the Feynman Technique.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names are fictional.
 * CSS: advanced.css (every class and id prefixed ll23-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, who) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(who + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };

  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="ll23-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ll23-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="ll23-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ll23-eye" cx="27" cy="18.5" r="1.8"/><circle class="ll23-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ll23-mo ll23-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ll23-mo ll23-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ll23-mo ll23-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'll23-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'll23-hap ll23-sad'); if (m) a.add(id, 'll23-' + m); };

  /* left-column thought bubble: a tall box whose bubble sits at the bottom, tail pointing down at the figure */
  var LBUB = function (id) { return I(id, 16, 24, '', { w: 210, h: 226, cls: 'll23-bw hidden' }); };
  var lsay = function (a, id, html, t) { a.text(id, '<div class="ll23-bub ll23-bc ' + (t || 'gray') + '">' + html + '</div>'); };
  /* free bubble with a tail: bl / br */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'll23-bub ll23-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var head = function (id) { return I(id, 252, 22, '', { w: 370, cls: 'll23-h hidden' }); };
  var tag = function (id, y, cls) { return I(id, 252, y, '', { w: 516, cls: 'll23-tag ' + (cls || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Metacognition ======================= */
  var mcCode = [
    '# Metacognition · thinking about your thinking',
    'Plan → Monitor → Evaluate: before, during, after',
    '',
    '# The illusion of knowing',
    '- Re-reading feels fluent, but fluency ≠ memory',
    '- Recognising an answer ≠ recalling it',
    '',
    '# Calibrate: predict, then check',
    '- Rate your confidence 1–5 before each answer',
    '- Compare confidence with the real result',
    '- Overconfident: sure, but wrong → study these first',
    '- Judge later, from memory, not right after reading',
    '',
    '# Monitor while you study',
    '- Ask: “Could I explain this with no notes?”',
    '- Mark topics red / amber / green',
    '',
    '# Evaluate and adjust',
    '- Give the next session mostly to red topics',
    '- Change the method, not just the hours'
  ];
  var mcAt = finder(mcCode, 'metacognition');
  /* illusion of knowing: how well it feels vs what was recalled (percent) */
  var MC_FEEL = 90, MC_RECALL = 40;
  if (!(MC_FEEL > MC_RECALL)) throw new Error('metacognition: fluency data');
  /* recognise vs recall: the median of 3, 7, 9, 20 */
  var MC_SET = [3, 7, 9, 20];
  var MC_MEDIAN = (MC_SET[1] + MC_SET[2]) / 2, MC_MEAN = sum(MC_SET) / MC_SET.length;
  if (MC_MEDIAN !== 8 || MC_MEAN !== 9.75) throw new Error('metacognition: median data');
  /* calibration: 8 quiz questions, confidence 1–5 and result (1 = right) */
  var MC_CONF = [5, 4, 5, 2, 4, 5, 1, 4];
  var MC_RES = [1, 1, 0, 1, 1, 0, 0, 0];
  var MC_PRED = sum(MC_CONF) / 5, MC_ACT = sum(MC_RES);
  var MC_OVER = range(8).filter(function (k) { return MC_CONF[k] >= 4 && !MC_RES[k]; });
  var MC_UNDER = range(8).filter(function (k) { return MC_CONF[k] <= 2 && MC_RES[k]; });
  if (MC_PRED !== 6 || MC_ACT !== 4 || MC_OVER.length !== 3 || MC_UNDER.length !== 1) throw new Error('metacognition: calibration data');
  /* topics: [name, self-test score out of 3]; 3 = green, 2 = amber, 0–1 = red */
  var MC_TOP = [['Mean', 3], ['Median', 3], ['Standard deviation', 2], ['p-values', 0], ['Regression', 1]];
  var mcTone = function (s) { return s === 3 ? 'green' : s === 2 ? 'amber' : 'red'; };
  var mcWord = { green: 'green · got it', amber: 'amber · shaky', red: 'red · not yet' };
  /* next session: minutes and method by status */
  var MC_MIN = { red: 20, amber: 10, green: 5 };
  var MC_HOW = { red: 'explain from scratch + new problems', amber: 'practice problems', green: 'quick quiz only' };
  var MC_TOTAL = sum(MC_TOP.map(function (t) { return MC_MIN[mcTone(t[1])]; }));
  if (MC_TOTAL !== 60) throw new Error('metacognition: plan data');

  var mcMeter = function (k, label, t) {
    return '<div class="ll23-mrow ' + t + '"><span>' + label + '</span><i class="ll23-track"><i id="ll23-a-f' + k + '" class="ll23-fill" style="width:0%"></i></i><b id="ll23-a-v' + k + '">0%</b></div>';
  };
  var mcTable = '<div class="hd">Stats quiz · rate first, then check</div><div class="ll23-grid">' +
    '<span class="ll23-gl">question</span>' + range(8).map(function (k) { return '<span class="ll23-gh">Q' + (k + 1) + '</span>'; }).join('') +
    '<span class="ll23-gl">sure (1–5)</span>' + range(8).map(function (k) { return '<span id="ll23-a-c' + k + '" class="ll23-gc">' + MC_CONF[k] + '</span>'; }).join('') +
    '<span class="ll23-gl">result</span>' + range(8).map(function (k) { return '<span id="ll23-a-r' + k + '" class="ll23-gc ll23-gr">?</span>'; }).join('') +
    '</div>';
  var mcRag = '<div class="hd">Self-test · 3 questions per topic</div>' + MC_TOP.map(function (t) {
    var tn = mcTone(t[1]);
    return '<div class="ll23-rag"><span class="ll23-rn">' + t[0] + '</span><span class="ll23-dots">' +
      range(3).map(function (k) { return '<i class="' + (k < t[1] ? 'll23-ok' : 'll23-no') + '">' + (k < t[1] ? '✓' : '✗') + '</i>'; }).join('') +
      '</span><span class="chip ' + tn + '">' + mcWord[tn] + '</span></div>';
  }).join('');
  var mcPlan = '<div class="hd">Next session · ' + MC_TOTAL + ' minutes</div>' + MC_TOP.map(function (t) {
    var tn = mcTone(t[1]), m = MC_MIN[tn];
    return '<div class="ll23-prow ' + tn + '"><span class="ll23-rn">' + t[0] + '</span><i class="ll23-pbar" style="width:' + (m * 5) + 'px"></i><b>' + m + ' min</b><small>' + MC_HOW[tn] + '</small></div>';
  }).join('');

  var MC_ALL = ['ll23-a-h', 'll23-a-mia', 'll23-a-bub', 'll23-a-p0', 'll23-a-p1', 'll23-a-p2', 'll23-a-lp', 'll23-a-met', 'll23-a-t1',
    'll23-a-rc0', 'll23-a-rc1', 'll23-a-tab', 'll23-a-sum', 'll23-a-d0', 'll23-a-d1', 'll23-a-rag', 'll23-a-plan', 'll23-a-moral'];
  var MC_CYCLE = 'll23-a-p0 ll23-a-p1 ll23-a-p2 ll23-a-lp';
  var mcWires = function (a, on) {
    var w = ['ll23-a-w0', 'll23-a-w1', 'll23-a-w2'];
    if (on) a.draw(w); else a.rm(w, 'drawn');
  };
  var mcResults = function (a, show) {
    range(8).forEach(function (k) {
      var id = 'll23-a-r' + k, cid = 'll23-a-c' + k;
      a.rm(cid, 'll23-over ll23-under');
      if (!show) { a.text(id, '?'); tone(a, id, null); return; }
      a.text(id, MC_RES[k] ? '✓' : '✗'); tone(a, id, MC_RES[k] ? 'green' : 'red');
      if (MC_OVER.indexOf(k) !== -1) a.add(cid, 'll23-over');
      if (MC_UNDER.indexOf(k) !== -1) a.add(cid, 'll23-under');
    });
  };
  var mcOverList = MC_OVER.map(function (k) { return 'Q' + (k + 1); }).join(', ');

  S.push({
    level: 'adv', id: 'metacognition', title: 'Metacognition (Knowing What You Know)', pillar: 'Metacognition', file: 'metacognition.md',
    tag: 'Plan, monitor and evaluate your learning, and check how sure you are against how you actually do.',
    code: mcCode.join('\n'),
    html: svg(
        wire('ll23-a-w0', 'M402 132 L428 132') +
        wire('ll23-a-w1', 'M582 132 L608 132') +
        wire('ll23-a-w2', 'M687 186 C687 252 327 252 327 190')) +
      head('ll23-a-h') +
      LBUB('ll23-a-bub') +
      fig('ll23-a-mia', 89, 262, 'Mia', 'stats student', 'blue') +
      I('ll23-a-p0', 252, 80, '<b>Plan</b><span>before</span><small>What is my goal? Which method?</small>', { w: 150, h: 104, cls: 'll23-tile blue hidden' }) +
      I('ll23-a-p1', 432, 80, '<b>Monitor</b><span>during</span><small>Do I really get this?</small>', { w: 150, h: 104, cls: 'll23-tile amber hidden' }) +
      I('ll23-a-p2', 612, 80, '<b>Evaluate</b><span>after</span><small>What worked? What next?</small>', { w: 150, h: 104, cls: 'll23-tile green hidden' }) +
      I('ll23-a-lp', 397, 252, 'repeat every study session', { w: 220, cls: 'll23-lab ll23-c gray hidden' }) +
      I('ll23-a-met', 252, 76, '<div class="hd">After re-reading chapter 4 three times</div>' +
        mcMeter(0, 'feels like I know it', 'blue') + mcMeter(1, 'recalled on a blank page', 'red'), { w: 516, cls: 'card gray hidden' }) +
      tag('ll23-a-t1', 268) +
      I('ll23-a-rc0', 252, 76, '<div class="hd">Recognise</div><div class="ll23-p">What is the median of ' + MC_SET.join(', ') + '?</div>' +
        '<div class="row"><span class="chip green">a) ' + MC_MEDIAN + ' ✓</span><span class="chip gray">b) ' + MC_MEAN + '</span></div>' +
        '<div class="ll23-foot">feels easy: the answer is in front of you</div>', { w: 245, h: 170, cls: 'card green hidden' }) +
      I('ll23-a-rc1', 517, 76, '<div class="hd">Recall</div><div class="ll23-p">How do you find the median? (no options)</div>' +
        '<div class="ll23-blank"></div><div class="ll23-blank"></div>' +
        '<div class="ll23-foot">harder: you must pull it from memory</div>', { w: 245, h: 170, cls: 'card amber hidden' }) +
      I('ll23-a-tab', 252, 64, mcTable, { w: 516, cls: 'card gray hidden' }) +
      I('ll23-a-sum', 252, 214, '', { w: 516, cls: 'll23-row hidden' }) +
      I('ll23-a-d0', 252, 76, '<div class="hd">Right after reading</div>' +
        '<div class="ll23-li">The page is still fresh in short-term memory.</div>' +
        '<div class="ll23-li">Confidence: high.</div>' +
        '<div class="ll23-li">Says little about next week.</div>', { w: 245, h: 172, cls: 'card amber hidden' }) +
      I('ll23-a-d1', 517, 76, '<div class="hd">A day later, from memory</div>' +
        '<div class="ll23-li">Only what is stored long-term comes back.</div>' +
        '<div class="ll23-li">Confidence: closer to the truth.</div>' +
        '<div class="ll23-li">A good guide for what to review.</div>', { w: 245, h: 172, cls: 'card green hidden' }) +
      I('ll23-a-rag', 252, 64, mcRag, { w: 516, cls: 'card gray hidden' }) +
      I('ll23-a-plan', 252, 64, mcPlan, { w: 516, cls: 'card gray hidden' }) +
      moral('ll23-a-moral', 'Know what you know — then spend your time on what you don’t'),
    steps: [
      { line: mcAt('Plan →'), say: '<b>Metacognition</b> is thinking about your own thinking: you <b>plan</b>, <b>monitor</b> and <b>evaluate</b> your learning.', run: function (a) {
        a.text('ll23-a-h', 'Steer your own learning');
        lsay(a, 'll23-a-bub', 'Before, during and after each session, I ask myself one question.', 'blue');
        paint(a, MC_ALL, 'll23-a-h ll23-a-mia ll23-a-bub ' + MC_CYCLE);
        mcWires(a, true); mood(a, 'll23-a-mia', null);
      }, wait: 3600 },
      { line: mcAt('Re-reading'), say: 'Re-reading makes a page feel <b>familiar</b>. But feeling fluent is not the same as being able to <b>recall</b> it.', run: function (a) {
        a.text('ll23-a-h', 'The illusion of knowing');
        lsay(a, 'll23-a-bub', 'I’ve read it three times — I know this!', 'blue');
        a.text('ll23-a-t1', '<b>Fluency ≠ memory</b> · easy to read is not the same as able to recall');
        tone(a, 'll23-a-t1', 'amber');
        paint(a, MC_ALL, 'll23-a-h ll23-a-mia ll23-a-bub ll23-a-met ll23-a-t1');
        mcWires(a, false); mood(a, 'll23-a-mia', 'hap');
        a.later(250, function () {
          a.css('ll23-a-f0', 'width', MC_FEEL + '%'); a.text('ll23-a-v0', MC_FEEL + '%');
          a.css('ll23-a-f1', 'width', MC_RECALL + '%'); a.text('ll23-a-v1', MC_RECALL + '%');
        });
      }, wait: 3800 },
      { line: mcAt('Recognising'), say: 'Spotting the right option is <b>recognition</b>. Producing it from a blank page is <b>recall</b> — and that is what exams and real work ask for.', run: function (a) {
        a.text('ll23-a-h', 'Recognise ≠ recall');
        lsay(a, 'll23-a-bub', 'Multiple choice felt easy… the blank page didn’t.', 'blue');
        a.text('ll23-a-t1', 'Exams and real work ask you to <b>recall</b>, not just to recognise');
        tone(a, 'll23-a-t1', 'gray');
        paint(a, MC_ALL, 'll23-a-h ll23-a-mia ll23-a-bub ll23-a-rc0 ll23-a-rc1 ll23-a-t1');
        mood(a, 'll23-a-mia', 'sad');
      }, wait: 3800 },
      { line: mcAt('Rate your confidence'), say: 'To <b>calibrate</b>, rate how sure you are (1–5) <b>before</b> you check each answer.', run: function (a) {
        a.text('ll23-a-h', 'Calibrate: predict first');
        lsay(a, 'll23-a-bub', 'Before checking, I write down how sure I am.', 'blue');
        mcResults(a, false);
        a.text('ll23-a-sum', '<span class="chip blue">my prediction: ' + MC_PRED.toFixed(1) + ' / 8 right</span>');
        paint(a, MC_ALL, 'll23-a-h ll23-a-mia ll23-a-bub ll23-a-tab ll23-a-sum');
        mood(a, 'll23-a-mia', null);
      }, wait: 3600 },
      { line: mcAt('Compare confidence', 'Overconfident'), say: 'Now compare. Answers where you were <b>sure but wrong</b> are your hidden gaps — study those first.', run: function (a) {
        a.text('ll23-a-h', 'Then check');
        lsay(a, 'll23-a-bub', 'I was sure on ' + mcOverList + ' — and wrong.', 'red');
        mcResults(a, true);
        a.text('ll23-a-sum', '<span class="chip blue">predicted ' + MC_PRED.toFixed(1) + ' / 8</span><span class="chip gray">actual ' + MC_ACT + ' / 8</span>' +
          '<span class="chip red">overconfident ×' + MC_OVER.length + '</span><span class="chip purple">underconfident ×' + MC_UNDER.length + '</span>');
        paint(a, MC_ALL, 'll23-a-h ll23-a-mia ll23-a-bub ll23-a-tab ll23-a-sum');
        mood(a, 'll23-a-mia', 'sad');
      }, wait: 4200 },
      { line: mcAt('Judge later'), say: 'Judge your learning <b>after a delay</b> and from memory. Right after reading, everything feels known.', run: function (a) {
        a.text('ll23-a-h', 'When to judge yourself');
        lsay(a, 'll23-a-bub', 'Tomorrow I’ll test myself before I open the notes.', 'blue');
        a.text('ll23-a-t1', 'A delayed, closed-book check is a much more honest signal');
        tone(a, 'll23-a-t1', 'green');
        paint(a, MC_ALL, 'll23-a-h ll23-a-mia ll23-a-bub ll23-a-d0 ll23-a-d1 ll23-a-t1');
        mood(a, 'll23-a-mia', null);
      }, wait: 3800 },
      { line: mcAt('Ask:', 'Mark topics'), say: 'While you study, keep asking “could I explain this with no notes?” and mark each topic <b>red, amber or green</b>.', run: function (a) {
        a.text('ll23-a-h', 'Monitor: a traffic light');
        lsay(a, 'll23-a-bub', 'Could I explain p-values with no notes? …No. Red.', 'blue');
        paint(a, MC_ALL, 'll23-a-h ll23-a-mia ll23-a-bub ll23-a-rag');
        mood(a, 'll23-a-mia', null);
      }, wait: 3800 },
      { line: mcAt('Give the next', 'Change the method'), say: 'Evaluate: give the next session mostly to <b>red</b> topics — and change <b>how</b> you study them, not just how long.', run: function (a) {
        a.text('ll23-a-h', 'Evaluate and adjust');
        lsay(a, 'll23-a-bub', 'Less re-reading of what I know. More practice on what I don’t.', 'green');
        paint(a, MC_ALL, 'll23-a-h ll23-a-mia ll23-a-bub ll23-a-plan');
        mood(a, 'll23-a-mia', 'hap');
      }, wait: 4000 },
      { line: mcAt('Plan →', 'Change the method'), say: 'Plan, monitor, evaluate — every session. Small honest checks beat hours of comfortable re-reading.', run: function (a) {
        a.text('ll23-a-h', 'Steer your own learning');
        lsay(a, 'll23-a-bub', 'Now I know what I know — and what I don’t.', 'green');
        paint(a, MC_ALL, 'll23-a-h ll23-a-mia ll23-a-bub ll23-a-moral ' + MC_CYCLE);
        mcWires(a, true); mood(a, 'll23-a-mia', 'hap');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Learning a language ======================= */
  var lgCode = [
    '# Learning a language · four daily habits',
    'Input · lots of listening and reading you understand',
    'Vocabulary & kanji · spaced repetition (SRS)',
    'Shadowing · copy sound, rhythm and pitch',
    'Output · speak and write, then get feedback',
    '',
    '# Comprehensible input (Krashen)',
    '- Pick material where you know ~95% of the words',
    '- Graded readers, slow podcasts, shows with JP subtitles',
    '',
    '# Kanji & vocabulary with SRS',
    '- Learn each word inside a short sentence',
    '- Card: kanji → reading + meaning + example',
    '- Right → longer gap; wrong → back to 1 day',
    '',
    '# Shadowing',
    '- Speak along, half a step behind the audio',
    '- Copy pitch: 箸 hashi (chopsticks) vs 橋 hashi (bridge)',
    '',
    '# Output with feedback',
    '- Write 3 sentences a day; get them corrected',
    '',
    '# A sample JLPT N4 day (45 min)',
    '- SRS 15 · input 15 · shadowing 10 · writing 5',
    '- Track hours of input, not just cards'
  ];
  var lgAt = finder(lgCode, 'language-learning');
  /* the four habits: [key line, label, note, tone] */
  var LG_SK = [
    ['Input', 'listen & read', 'lots, and mostly understood', 'blue'],
    ['SRS', 'vocab & kanji', 'short daily reviews', 'amber'],
    ['Shadowing', 'sound & pitch', 'speak along with audio', 'purple'],
    ['Output', 'speak & write', 'with feedback', 'green']
  ];
  /* comprehensible input: 20 words per text; positions of unknown words */
  var LG_TX = [
    { n: 'graded reader (N4 level)', miss: [12], t: 'green', v: 'just right' },
    { n: 'newspaper article', miss: [2, 5, 8, 11, 15, 18], t: 'red', v: 'too hard: you stop every line' }
  ];
  var LG_PCT = LG_TX.map(function (x) { return Math.round(100 * (20 - x.miss.length) / 20); });
  if (LG_PCT[0] !== 95 || LG_PCT[1] !== 70) throw new Error('language-learning: coverage data');
  /* SRS gaps in days when you keep getting a card right */
  var LG_GAPS = [1, 3, 7, 16, 35];
  for (var g = 1; g < LG_GAPS.length; g++) if (!(LG_GAPS[g] >= 2 * LG_GAPS[g - 1])) throw new Error('language-learning: SRS gaps');
  /* shadowing wave (bar heights) */
  var LG_WAVE = [8, 18, 26, 14, 6, 22, 30, 24, 10, 4, 16, 28, 20, 12, 6, 20, 26, 18, 8, 4, 14, 24, 16, 6];
  /* daily plan in minutes: [label, minutes, tone] */
  var LG_DAY = [['SRS', 15, 'amber'], ['input', 15, 'blue'], ['shadowing', 10, 'purple'], ['writing', 5, 'green']];
  var LG_DAYMIN = sum(LG_DAY.map(function (d) { return d[1]; })), LG_WEEK = LG_DAYMIN * 7;
  if (LG_DAYMIN !== 45 || LG_WEEK !== 315) throw new Error('language-learning: plan data');
  var LG_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  var lgCov = '<div class="hd">How many words do you already know?</div>' + LG_TX.map(function (x, i) {
    return '<div class="ll23-cov"><span class="ll23-rn">' + x.n + '</span><span class="ll23-sq">' +
      range(20).map(function (k) { return '<i class="' + (x.miss.indexOf(k) === -1 ? 'll23-kn' : 'll23-un') + '"></i>'; }).join('') +
      '</span><b class="' + x.t + '">' + LG_PCT[i] + '%</b><span class="chip ' + x.t + '">' + x.v + '</span></div>';
  }).join('') + '<div class="ll23-key"><i class="ll23-kn"></i> known word <i class="ll23-un"></i> new word</div>';
  var lgLad = '<div class="hd">Input that grows with you</div>' + [
    ['N5', 'gray', ['picture books', 'graded readers L0–1', 'beginner podcasts']],
    ['N4', 'blue', ['graded readers L2–3', 'slow podcasts', 'easy YouTube in Japanese']],
    ['N3', 'purple', ['shows with Japanese subtitles', 'easy news sites', 'manga']]
  ].map(function (r) {
    return '<div class="ll23-lad"><span class="chip ' + r[1] + '"><b>' + r[0] + '</b></span>' + r[2].map(function (c) { return '<span class="ll23-src">' + c + '</span>'; }).join('') + '</div>';
  }).join('');
  var lgGap = '<div class="hd">Each review = a tiny recall test</div><div class="ll23-gaps">' + LG_GAPS.map(function (d, k) {
    return (k ? '<em>→</em>' : '') + '<span class="chip green" style="padding-left:' + (8 + k * 3) + 'px;padding-right:' + (8 + k * 3) + 'px">' + d + ' d</span>';
  }).join('') + '</div><div class="ll23-gaps ll23-reset"><span class="chip red">✗ forgot at ' + LG_GAPS[3] + ' d</span><em>→</em><span class="chip amber">back to ' + LG_GAPS[0] + ' d</span></div>' +
    '<div class="ll23-li">Each day: do the reviews first, then add about 10 new cards.</div>';
  var lgWave = function (cls, off) {
    return '<div class="ll23-wave ' + cls + '" style="margin-left:' + off + 'px">' + LG_WAVE.map(function (h) { return '<i style="height:' + h + 'px"></i>'; }).join('') + '</div>';
  };
  var lgSh = '<div class="hd">Shadowing a short line</div>' +
    '<div class="ll23-jpl">おはようございます。今日もよろしくお願いします。</div>' +
    '<div class="ll23-tr"><span>audio</span>' + lgWave('blue', 0) + '</div>' +
    '<div class="ll23-tr"><span>you</span>' + lgWave('purple', 18) + '</div>' +
    '<div class="ll23-li">Start with the script, then without it. Record yourself and compare.</div>';
  /* pitch: two morae, H = high, L = low */
  var lgPitch = function (kj, hl, en) {
    var y = function (c) { return c === 'H' ? 14 : 44; };
    return '<div class="ll23-pc"><b>' + kj + '</b><svg viewBox="0 0 120 60" width="120" height="60" aria-hidden="true">' +
      '<path class="ll23-pl" d="M30 ' + y(hl[0]) + ' L90 ' + y(hl[1]) + '"/>' +
      '<circle class="ll23-pd" cx="30" cy="' + y(hl[0]) + '" r="7"/><circle class="ll23-pd" cx="90" cy="' + y(hl[1]) + '" r="7"/></svg>' +
      '<span class="ll23-mora"><i>は ' + hl[0] + '</i><i>し ' + hl[1] + '</i></span><small>' + en + '</small></div>';
  };
  var lgPi = '<div class="hd">Same sounds, different pitch (Tokyo Japanese)</div><div class="ll23-pitch">' +
    lgPitch('箸', 'HL', 'chopsticks · high → low') + lgPitch('橋', 'LH', 'bridge · low → high') + '</div>';
  var lgOut = '<div class="hd">Today’s 3 sentences · corrected by a tutor</div>' +
    '<div class="ll23-li ll23-no">1. 昨日、友達と映画を<s>見ます</s> <b class="green">見ました</b>。<small>past tense: yesterday → ました</small></div>' +
    '<div class="ll23-li ll23-yes">2. 日本語の勉強はおもしろいです。 ✓</div>' +
    '<div class="ll23-li ll23-yes">3. 週末に京都へ行きたいです。 ✓</div>';
  var lgWk = '<div class="hd">One week · ' + LG_DAYMIN + ' min a day</div><div class="ll23-bars">' + LG_DAYS.map(function (d) {
    return '<div class="ll23-col">' + LG_DAY.slice().reverse().map(function (s) { return '<i class="' + s[2] + '" style="height:' + (s[1] * 3) + 'px"></i>'; }).join('') + '<span>' + d + '</span></div>';
  }).join('') + '<div class="ll23-leg">' + LG_DAY.map(function (s) { return '<span class="chip ' + s[2] + '">' + s[0] + ' ' + s[1] + '</span>'; }).join('') +
    '<b>' + LG_WEEK + ' min ≈ ' + Math.floor(LG_WEEK / 60) + ' h ' + (LG_WEEK % 60) + ' min a week</b></div></div>';

  var LG_ALL = ['ll23-b-h', 'll23-b-ken', 'll23-b-bub', 'll23-b-cov', 'll23-b-lad', 'll23-b-fr', 'll23-b-bk', 'll23-b-gap', 'll23-b-sh',
    'll23-b-pi', 'll23-b-out', 'll23-b-wk', 'll23-b-t1', 'll23-b-moral'].concat(ids('ll23-b-s', 4));
  var LG_SKILLS = ids('ll23-b-s', 4).join(' ');
  var lgHi = function (a, k) { a.rm(ids('ll23-b-s', 4), 'll23-on'); if (k >= 0) a.add('ll23-b-s' + k, 'll23-on'); };
  var lgBase = 'll23-b-h ll23-b-ken ll23-b-bub ';

  S.push({
    level: 'adv', id: 'language-learning', title: 'Learning a Language', pillar: 'Languages', file: 'language-plan.md',
    tag: 'Lots of understandable input, steady SRS reviews, shadowing and a little corrected output every day.',
    code: lgCode.join('\n'),
    html: svg(wire('ll23-b-w0', 'M466 155 L500 155')) +
      head('ll23-b-h') +
      LBUB('ll23-b-bub') +
      fig('ll23-b-ken', 89, 262, 'Ken', 'JLPT N4 learner', 'purple') +
      LG_SK.map(function (s, k) {
        return I('ll23-b-s' + k, 252 + (k % 2) * 262, 70 + Math.floor(k / 2) * 112, '<b>' + s[0] + '</b><span>' + s[1] + '</span><small>' + s[2] + '</small>', { w: 250, h: 98, cls: 'll23-tile ' + s[3] + ' hidden' });
      }).join('') +
      I('ll23-b-cov', 252, 64, lgCov, { w: 516, cls: 'card gray hidden' }) +
      I('ll23-b-lad', 252, 64, lgLad, { w: 516, cls: 'card blue hidden' }) +
      I('ll23-b-fr', 262, 76, '<small>front</small><b>食べる</b>', { w: 200, h: 150, cls: 'll23-flash amber hidden' }) +
      I('ll23-b-bk', 502, 76, '<small>back</small><span class="ll23-rd">たべる · taberu</span><span>to eat</span>' +
        '<span class="ll23-ex">毎朝パンを食べる。</span><em>I eat bread every morning.</em>', { w: 260, h: 150, cls: 'll23-flash amber hidden' }) +
      I('ll23-b-gap', 252, 64, lgGap, { w: 516, cls: 'card green hidden' }) +
      I('ll23-b-sh', 252, 64, lgSh, { w: 516, cls: 'card purple hidden' }) +
      I('ll23-b-pi', 252, 64, lgPi, { w: 516, cls: 'card purple hidden' }) +
      I('ll23-b-out', 252, 64, lgOut, { w: 516, cls: 'card green hidden' }) +
      I('ll23-b-wk', 252, 56, lgWk, { w: 516, cls: 'card gray hidden' }) +
      tag('ll23-b-t1', 300) +
      moral('ll23-b-moral', 'Lots of input, steady SRS, a little output — every day'),
    steps: [
      { line: lgAt('Input ·', 'Vocabulary &', 'Shadowing ·', 'Output ·'), say: 'A language grows from <b>four daily habits</b>: input, spaced reviews, shadowing and output with feedback.', run: function (a) {
        a.text('ll23-b-h', 'Four habits, a little every day');
        lsay(a, 'll23-b-bub', 'Goal: pass JLPT N4 in six months.', 'purple');
        paint(a, LG_ALL, lgBase + LG_SKILLS);
        lgHi(a, -1); mood(a, 'll23-b-ken', null);
      }, wait: 3600 },
      { line: lgAt('Pick material'), say: 'Input works best when you understand <b>most</b> of it — around <b>95%</b> of the words. Then the new ones are learnable from context.', run: function (a) {
        a.text('ll23-b-h', 'Comprehensible input');
        lsay(a, 'll23-b-bub', 'The news article was exhausting. The graded reader I can actually enjoy.', 'purple');
        a.text('ll23-b-t1', 'Krashen’s idea: we acquire language from input we <b>mostly understand</b>, just a little above our level');
        tone(a, 'll23-b-t1', 'blue'); a.move('ll23-b-t1', 252, 308);
        paint(a, LG_ALL, lgBase + 'll23-b-cov ll23-b-t1');
        mood(a, 'll23-b-ken', null);
      }, wait: 4000 },
      { line: lgAt('Graded readers'), say: 'Pick sources at your level and move up as you grow: graded readers, slow podcasts, then shows with Japanese subtitles.', run: function (a) {
        a.text('ll23-b-h', 'Choose input at your level');
        lsay(a, 'll23-b-bub', 'I listen to a slow podcast on the train every day.', 'purple');
        a.text('ll23-b-t1', 'Track <b>hours</b> of input — it adds up quietly');
        tone(a, 'll23-b-t1', 'gray'); a.move('ll23-b-t1', 252, 246);
        paint(a, LG_ALL, lgBase + 'll23-b-lad ll23-b-t1');
        mood(a, 'll23-b-ken', 'hap');
      }, wait: 3800 },
      { line: lgAt('Learn each word', 'Card:'), say: 'Make an <b>SRS card</b> for each new word: kanji on the front; reading, meaning and a <b>sentence</b> on the back.', run: function (a) {
        a.text('ll23-b-h', 'Kanji & vocabulary cards');
        lsay(a, 'll23-b-bub', 'I try to say the reading before I flip the card.', 'purple');
        a.text('ll23-b-t1', 'One word, one short sentence, one card — add audio if you can');
        tone(a, 'll23-b-t1', 'amber'); a.move('ll23-b-t1', 252, 246);
        paint(a, LG_ALL, lgBase + 'll23-b-fr ll23-b-bk ll23-b-t1');
        a.draw('ll23-b-w0'); mood(a, 'll23-b-ken', null);
      }, wait: 3800 },
      { line: lgAt('Right → longer'), say: 'Get it right and the next review comes <b>later</b>: 1, 3, 7, 16, 35 days. Forget it and it goes back to 1 day.', run: function (a) {
        a.text('ll23-b-h', 'Spaced repetition (SRS)');
        lsay(a, 'll23-b-bub', '15 minutes a day keeps hundreds of words alive.', 'purple');
        paint(a, LG_ALL, lgBase + 'll23-b-gap');
        a.rm('ll23-b-w0', 'drawn'); mood(a, 'll23-b-ken', null);
      }, wait: 4000 },
      { line: lgAt('Speak along'), say: '<b>Shadowing</b>: play a short line and speak along, half a step behind, copying the rhythm and melody.', run: function (a) {
        a.text('ll23-b-h', 'Shadowing');
        lsay(a, 'll23-b-bub', 'I copy the rhythm first, then the exact sounds.', 'purple');
        paint(a, LG_ALL, lgBase + 'll23-b-sh');
        a.rm('ll23-b-w0', 'drawn'); mood(a, 'll23-b-ken', null);
      }, wait: 3800 },
      { line: lgAt('Copy pitch'), say: 'Japanese uses <b>pitch</b>: in Tokyo Japanese 箸 (chopsticks) goes high→low, 橋 (bridge) low→high. Shadowing trains your ear for it.', run: function (a) {
        a.text('ll23-b-h', 'Pitch accent');
        lsay(a, 'll23-b-bub', 'Same letters, different melody — I hear it now.', 'purple');
        paint(a, LG_ALL, lgBase + 'll23-b-pi');
        mood(a, 'll23-b-ken', 'hap');
      }, wait: 4000 },
      { line: lgAt('Write 3 sentences'), say: 'Output shows you what you <b>cannot</b> say yet. Write a few sentences a day and get them <b>corrected</b>.', run: function (a) {
        a.text('ll23-b-h', 'Output with feedback');
        lsay(a, 'll23-b-bub', 'Oops — yesterday needs the past tense.', 'purple');
        a.text('ll23-b-t1', 'A tutor, teacher or language partner — feedback turns mistakes into learning');
        tone(a, 'll23-b-t1', 'green'); a.move('ll23-b-t1', 252, 250);
        paint(a, LG_ALL, lgBase + 'll23-b-out ll23-b-t1');
        mood(a, 'll23-b-ken', null);
      }, wait: 3800 },
      { line: lgAt('SRS 15', 'Track hours'), say: 'A realistic day: <b>' + LG_DAYMIN + ' minutes</b>. Over a week that is about <b>' + Math.floor(LG_WEEK / 60) + ' hours</b> — consistency beats weekend cramming.', run: function (a) {
        a.text('ll23-b-h', 'A sample JLPT N4 week');
        lsay(a, 'll23-b-bub', 'Small, every day. I tick each block off.', 'purple');
        paint(a, LG_ALL, lgBase + 'll23-b-wk');
        mood(a, 'll23-b-ken', 'hap');
      }, wait: 4000 },
      { line: lgAt('Input ·', 'Output ·'), say: 'Input, SRS, shadowing, output: four small habits, every day, adjusted to your level.', run: function (a) {
        a.text('ll23-b-h', 'Four habits, a little every day');
        lsay(a, 'll23-b-bub', 'Six months of small days — N4, here I come.', 'green');
        paint(a, LG_ALL, lgBase + LG_SKILLS + ' ll23-b-moral');
        lgHi(a, -1); mood(a, 'll23-b-ken', 'hap');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. The Feynman Technique ======================= */
  var fyCode = [
    '# The Feynman Technique',
    '1. Pick a concept; write its name at the top',
    '2. Explain it in plain words, as if to a 12-year-old',
    '3. Find the gaps: where you get stuck or use jargon',
    '   → go back to the source, then try again',
    '4. Simplify: short sentences and one good analogy',
    '   + a tiny example with real numbers',
    '',
    '# Signs of a gap',
    '- A word you can’t define in simple terms',
    '- “That’s just how it works” (hand-waving)',
    '',
    '# Test it on a real listener',
    '- Their questions show your gaps',
    '- Ask them to explain it back to you',
    '',
    '# Why it works',
    '- Explaining = active recall + elaboration',
    '- Generation effect: making it beats reading it'
  ];
  var fyAt = finder(fyCode, 'feynman-technique');
  /* the draft explanation: jargon / hand-waving parts are wrapped in <u> */
  var FY_DRAFT = 'Compound interest is when interest is <u>compounded</u> periodically on the <u>principal</u> plus <u>accrued</u> interest, ' +
    'so it grows exponentially — <u>that’s just how it works</u>.';
  var FY_GAPS = [['compounded', 'I can’t say what it means'], ['principal', 'jargon'], ['accrued', 'jargon'], ['“that’s just how it works”', 'hand-waving']];
  if ((FY_DRAFT.match(/<u>/g) || []).length !== FY_GAPS.length) throw new Error('feynman-technique: gap data');
  /* ¥10,000 growing 10% a year: compound vs simple */
  var FY_START = 10000, FY_RATE = 0.1, FY_YEARS = 3;
  var FY_C = [FY_START], FY_S = [FY_START];
  for (var y = 1; y <= FY_YEARS; y++) { FY_C.push(Math.round(FY_C[y - 1] * (1 + FY_RATE))); FY_S.push(Math.round(FY_START * (1 + FY_RATE * y))); }
  if (FY_C[3] !== 13310 || FY_S[3] !== 13000) throw new Error('feynman-technique: interest data');
  var FY_I1 = FY_C[1] - FY_C[0], FY_I2 = FY_C[2] - FY_C[1];
  if (FY_I1 !== 1000 || FY_I2 !== 1100) throw new Error('feynman-technique: yearly interest');

  var FY_STEPS = ['1 · pick', '2 · explain', '3 · find gaps', '4 · simplify'];
  var fyPage = function (body) { return '<div class="ll23-pt">Compound interest</div>' + body; };
  var FY_SIMPLE = '<p class="ll23-pp">You put <b>¥' + fmt(FY_START) + '</b> in. Each year it grows by <b>' + (FY_RATE * 100) + '%</b>.</p>' +
    '<p class="ll23-pp">The extra money <b>stays in</b>, so next year the extra earns extra too.</p>' +
    '<p class="ll23-pp ll23-an">Like a snowball rolling downhill: the bigger it gets, the more snow it picks up.</p>';
  var fyMax = FY_C[FY_YEARS];
  var fyChart = '<div class="hd">¥' + fmt(FY_START) + ' at ' + (FY_RATE * 100) + '% a year</div><div class="ll23-ch">' +
    range(FY_YEARS).map(function (k) {
      var y = k + 1;
      return '<div class="ll23-yr"><div class="ll23-pair">' +
        '<i class="gray" style="height:' + Math.round(110 * FY_S[y] / fyMax) + 'px"><em>' + fmt(FY_S[y]) + '</em></i>' +
        '<i class="green" style="height:' + Math.round(110 * FY_C[y] / fyMax) + 'px"><em>' + fmt(FY_C[y]) + '</em></i>' +
        '</div><span>year ' + y + '</span></div>';
    }).join('') + '</div><div class="row"><span class="chip gray">simple: +' + fmt(FY_S[1] - FY_S[0]) + ' every year</span><span class="chip green">compound: +' + fmt(FY_I1) + ', +' + fmt(FY_I2) + ', +' + fmt(FY_C[3] - FY_C[2]) + '</span></div>';
  var fyGaps = '<div class="hd">Gaps found · ' + FY_GAPS.length + '</div>' + FY_GAPS.map(function (g) {
    return '<div class="ll23-li ll23-no"><b>' + g[0] + '</b> · ' + g[1] + '</div>';
  }).join('');
  var fyDefs = '<div class="hd">Back to the source</div>' +
    '<div class="ll23-li"><b>principal</b> = the money you start with</div>' +
    '<div class="ll23-li"><b>interest</b> = extra money paid for letting it be used</div>' +
    '<div class="ll23-li"><b>accrued</b> = added up so far</div>' +
    '<div class="ll23-li"><b>compounding</b> = adding the interest to the pot, so it earns too</div>';
  var fyWhy = '<div class="hd">Why it works</div>' +
    '<div class="ll23-li"><b>Active recall</b> · you pull it from memory</div>' +
    '<div class="ll23-li"><b>Elaboration</b> · you link it to things you know</div>' +
    '<div class="ll23-li"><b>Generation effect</b> · making an explanation beats re-reading one</div>';

  var FY_ALL = ['ll23-c-pg', 'll23-c-side', 'll23-c-aiko', 'll23-c-leo', 'll23-c-ba', 'll23-c-bl', 'll23-c-moral'].concat(ids('ll23-c-st', 4));
  var FY_STRIP = ids('ll23-c-st', 4).join(' ');
  var fyStep = function (a, k) {
    ids('ll23-c-st', 4).forEach(function (id, i) { a.rm(id, 'll23-on ll23-done'); if (i < k) a.add(id, 'll23-done'); if (i === k) a.add(id, 'll23-on'); });
  };
  var fyGapMark = function (a, on) { if (on) a.add('ll23-c-pg', 'll23-gap'); else a.rm('ll23-c-pg', 'll23-gap'); };
  var fyBase = FY_STRIP + ' ll23-c-pg ll23-c-aiko ';

  S.push({
    level: 'adv', id: 'feynman-technique', title: 'The Feynman Technique', pillar: 'Understanding', file: 'feynman.md',
    tag: 'Explain it simply, find where you get stuck, go back to the source, and simplify again.',
    code: fyCode.join('\n'),
    html: FY_STEPS.map(function (s, k) {
      return I('ll23-c-st' + k, 24 + k * 146, 18, s, { w: 136, cls: 'll23-step hidden' });
    }).join('') +
      I('ll23-c-pg', 24, 66, '', { w: 440, h: 214, cls: 'll23-page hidden' }) +
      I('ll23-c-side', 488, 66, '', { w: 290, cls: 'card gray hidden' }) +
      fig('ll23-c-aiko', 40, 292, 'Aiko', 'learner', 'blue') +
      fig('ll23-c-leo', 706, 292, 'Leo', 'age 12', 'amber ll23-kid') +
      bub('ll23-c-ba', 120, 302, 330, 'bl', 'blue') +
      bub('ll23-c-bl', 470, 302, 226, 'br', 'amber') +
      moral('ll23-c-moral', 'Can’t explain it simply? You’ve found the gap — now fill it'),
    steps: [
      { line: fyAt('1. Pick'), say: 'Pick <b>one concept</b> and write its name at the top of a blank page. Aiko picks <b>compound interest</b>.', run: function (a) {
        a.text('ll23-c-pg', fyPage('<p class="ll23-pp ll23-mut">(blank page — no notes, no book)</p>'));
        a.text('ll23-c-ba', 'I “know” compound interest… let’s see.');
        fyStep(a, 0); fyGapMark(a, false);
        paint(a, FY_ALL, fyBase + 'll23-c-ba');
        mood(a, 'll23-c-aiko', null);
      }, wait: 3400 },
      { line: fyAt('2. Explain'), say: 'Explain it in plain words, as if to a <b>12-year-old</b>. Write it down, from memory.', run: function (a) {
        a.text('ll23-c-pg', fyPage('<p class="ll23-pp">' + FY_DRAFT + '</p>'));
        a.text('ll23-c-ba', 'That sounds clever. Is it clear?');
        fyStep(a, 1); fyGapMark(a, false);
        paint(a, FY_ALL, fyBase + 'll23-c-ba');
        mood(a, 'll23-c-aiko', 'hap');
      }, wait: 3800 },
      { line: fyAt('3. Find the gaps', 'A word you', 'That’s just how'), say: 'Now look for <b>gaps</b>: words you cannot define simply, and hand-waving like “that’s just how it works”.', run: function (a) {
        a.text('ll23-c-pg', fyPage('<p class="ll23-pp">' + FY_DRAFT + '</p>'));
        a.text('ll23-c-side', fyGaps); tone(a, 'll23-c-side', 'red');
        a.text('ll23-c-ba', 'If I can’t say it simply, I don’t really know it yet.');
        fyStep(a, 2); fyGapMark(a, true);
        paint(a, FY_ALL, fyBase + 'll23-c-side ll23-c-ba');
        mood(a, 'll23-c-aiko', 'sad');
      }, wait: 4000 },
      { line: fyAt('→ go back'), say: 'Each gap sends you <b>back to the source</b> — the book, the lecture — just for that piece. Then try again.', run: function (a) {
        a.text('ll23-c-pg', fyPage('<p class="ll23-pp">' + FY_DRAFT + '</p>'));
        a.text('ll23-c-side', fyDefs); tone(a, 'll23-c-side', 'blue');
        a.text('ll23-c-ba', 'Targeted reading — only what I was missing.');
        fyStep(a, 2); fyGapMark(a, true);
        paint(a, FY_ALL, fyBase + 'll23-c-side ll23-c-ba');
        mood(a, 'll23-c-aiko', null);
      }, wait: 3800 },
      { line: fyAt('4. Simplify'), say: 'Rewrite it: <b>short sentences</b>, everyday words and <b>one good analogy</b>.', run: function (a) {
        a.text('ll23-c-pg', fyPage(FY_SIMPLE));
        a.text('ll23-c-ba', 'No jargon left — and a picture to hold on to.');
        fyStep(a, 3); fyGapMark(a, false);
        paint(a, FY_ALL, fyBase + 'll23-c-ba');
        mood(a, 'll23-c-aiko', 'hap');
      }, wait: 3800 },
      { line: fyAt('+ a tiny example'), say: 'Add a tiny example with real numbers: the compound line pulls ahead because each year’s extra also earns.', run: function (a) {
        a.text('ll23-c-pg', fyPage(FY_SIMPLE));
        a.text('ll23-c-side', fyChart); tone(a, 'll23-c-side', 'green');
        a.text('ll23-c-ba', 'Year 1: +¥' + fmt(FY_I1) + '. Year 2: +¥' + fmt(FY_I2) + '. It speeds up.');
        fyStep(a, 3); fyGapMark(a, false);
        paint(a, FY_ALL, fyBase + 'll23-c-side ll23-c-ba');
        mood(a, 'll23-c-aiko', 'hap');
      }, wait: 4000 },
      { line: fyAt('Their questions'), say: 'Test it on a <b>real listener</b>. Their questions show the gaps you could not see yourself.', run: function (a) {
        a.text('ll23-c-pg', fyPage(FY_SIMPLE));
        a.text('ll23-c-bl', 'Why does year 2 give ¥' + fmt(FY_I2) + ' but year 1 only ¥' + fmt(FY_I1) + '?');
        a.text('ll23-c-ba', 'Because year 2 earns ' + (FY_RATE * 100) + '% of ¥' + fmt(FY_C[1]) + ', not of ¥' + fmt(FY_START) + '.');
        fyStep(a, 3); fyGapMark(a, false);
        paint(a, FY_ALL, fyBase + 'll23-c-leo ll23-c-bl');
        a.later(1800, function () { a.show('ll23-c-ba'); });
        mood(a, 'll23-c-aiko', null); mood(a, 'll23-c-leo', null);
      }, wait: 4200 },
      { line: fyAt('Ask them to explain'), say: 'Finally, ask them to <b>explain it back</b>. If they can, your explanation works.', run: function (a) {
        a.text('ll23-c-pg', fyPage(FY_SIMPLE));
        a.text('ll23-c-bl', 'So the extra money makes its own extra — like the snowball!');
        a.text('ll23-c-ba', 'Exactly ✓ — now I know I understand it.');
        fyStep(a, 3); fyGapMark(a, false);
        paint(a, FY_ALL, fyBase + 'll23-c-leo ll23-c-bl');
        a.later(1800, function () { a.show('ll23-c-ba'); });
        mood(a, 'll23-c-aiko', 'hap'); mood(a, 'll23-c-leo', 'hap');
      }, wait: 4000 },
      { line: fyAt('Explaining =', 'Generation effect'), say: 'It works because explaining is <b>active recall</b> plus <b>elaboration</b>, and making something yourself sticks better than reading it.', run: function (a) {
        a.text('ll23-c-pg', fyPage(FY_SIMPLE));
        a.text('ll23-c-side', fyWhy); tone(a, 'll23-c-side', 'purple');
        fyStep(a, 4); fyGapMark(a, false);
        paint(a, FY_ALL, fyBase + 'll23-c-side ll23-c-leo ll23-c-moral');
        mood(a, 'll23-c-aiko', 'hap'); mood(a, 'll23-c-leo', 'hap');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'metacognition': {
      facts: [
        ['Metacognition', 'knowing about and steering your own thinking; the term is usually credited to John Flavell (1970s)'],
        ['Plan · Monitor · Evaluate', 'a common way to teach self-regulated learning: before, during and after a task'],
        ['Illusion of fluency', 'easy-to-process material feels learned; re-reading raises confidence more than recall'],
        ['Calibration', 'how well your confidence matches your real accuracy; many learners are overconfident'],
        ['Delayed judgments', 'judging how well you know something after a delay is usually more accurate than right after study']
      ],
      pitfalls: [
        'Using “it feels familiar” as the test for “I know it”.',
        'Studying only what you already like — the green topics — because it feels good.',
        'Checking your answers with the notes open, so recognition replaces recall.',
        'Adding more hours with the same method instead of changing the method.'
      ],
      uses: [
        'Before an exam: rate each topic 1–5, do a closed-book quiz, then compare.',
        'At work: before a presentation, explain the key point aloud with no slides.',
        'At the end of each study session: one line on what worked and what to change.'
      ],
      interview: [
        { q: 'How do you know when you have really learned something?', a: 'I test it: I try to recall or apply it without notes, ideally after a delay, and compare that result with how confident I felt.' },
        { q: 'What is the illusion of fluency?', a: 'When material feels easy because it is familiar (for example after re-reading), so we think we know it — but we cannot recall or use it.' }
      ]
    },

    'language-learning': {
      facts: [
        ['Comprehensible input', 'Stephen Krashen’s idea that we acquire language mainly from input we understand; often summarised as “i+1”'],
        ['~95% coverage', 'research on reading suggests knowing about 95–98% of the words makes a text comfortable to read'],
        ['SRS', 'spaced repetition software schedules each card just before you are likely to forget it'],
        ['Shadowing', 'repeating audio a moment behind the speaker; trains listening, rhythm and pronunciation'],
        ['Pitch accent', 'Japanese words differ by high/low pitch patterns, e.g. 箸 (HL) vs 橋 (LH) in Tokyo Japanese'],
        ['JLPT', 'Japanese-Language Proficiency Test, levels N5 (easiest) to N1; it tests reading and listening, not speaking']
      ],
      pitfalls: [
        'Only doing flashcards — words without input and sentences rarely stick or get used.',
        'Adding too many new cards a day, then drowning in reviews and quitting.',
        'Choosing material far above your level and calling the struggle “immersion”.',
        'Never speaking or writing because you want to be “ready” first.'
      ],
      uses: [
        'Commute: 15–20 minutes of a slow podcast or a graded audiobook.',
        'Morning: SRS reviews before checking messages.',
        'Weekly: one 30-minute lesson or exchange with a tutor or language partner for corrections.'
      ],
      interview: [
        { q: 'How would you plan 6 months of study for JLPT N4?', a: 'Daily SRS for vocab/kanji, daily comprehensible input (graded readers, podcasts), grammar from example sentences, a little shadowing and corrected writing, plus practice tests every few weeks.' },
        { q: 'Why learn words inside sentences?', a: 'Context shows meaning, grammar and usage together and gives more memory cues, so the word is easier to recall and use correctly.' }
      ]
    },

    'feynman-technique': {
      facts: [
        ['Name', 'named after the physicist Richard Feynman, known for clear explanations; the 4-step version is a later popular summary'],
        ['Core idea', 'if you cannot explain it simply, you have found a gap in your understanding'],
        ['Generation effect', 'information you produce yourself is usually remembered better than information you only read'],
        ['Self-explanation', 'explaining steps to yourself while learning improves understanding (a well-studied learning strategy)'],
        ['Protégé effect', 'preparing to teach others tends to improve your own learning']
      ],
      pitfalls: [
        'Copying the textbook wording instead of using your own words.',
        'Skipping step 3: not looking honestly for the weak spots.',
        'Over-simplifying until the explanation becomes wrong — simple, but still correct.',
        'Only explaining in your head; writing it or saying it aloud exposes more gaps.'
      ],
      uses: [
        'Before an exam: one blank page per key concept.',
        'At work: explain a new system to a colleague from another team.',
        'After reading an article: write a 5-sentence explanation from memory.'
      ],
      interview: [
        { q: 'Describe a technique you use to learn a new technical topic.', a: 'The Feynman Technique: I write a plain explanation from memory, mark where I get stuck or use jargon, go back to the source for those parts, then simplify with an analogy and an example.' },
        { q: 'Why is explaining to a beginner useful even if they know nothing?', a: 'Their questions expose the steps you skipped, and having them explain it back shows whether your explanation really works.' }
      ]
    }
  });
})();
