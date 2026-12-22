/* Learning How to Learn track — Real world lessons (level 'pro'): building a study plan,
 * learning on the job, learning with AI tools.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Numbers on stage come from fixed data below, with checks that throw if they drift.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: realworld.css (every class and id prefixed ll24-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('learning-to-learn realworld ' + name + ': note line not found: ' + arguments[k]);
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
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  /* set the inner HTML of a child element (sel) of stage item id */
  var sub = function (a, id, sel, html) { var e = a.el(id); var c = e && e.querySelector(sel); if (c) c.innerHTML = html; };
  var li = function (html, cls) { return '<div class="ll24-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="ll24-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ll24-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="ll24-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ll24-eye" cx="27" cy="18.5" r="1.8"/><circle class="ll24-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ll24-mo ll24-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ll24-mo ll24-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ll24-mo ll24-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  /* ---- an AI assistant: a simple robot ---- */
  var BOT = '<svg class="ll24-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ll24-ant" d="M32 4 L32 10"/><circle class="ll24-bd" cx="32" cy="4" r="2.6"/>' +
    '<rect class="ll24-hd" x="16" y="10" width="32" height="24" rx="7"/>' +
    '<circle class="ll24-eye" cx="25" cy="21" r="2.4"/><circle class="ll24-eye" cx="39" cy="21" r="2.4"/>' +
    '<path class="ll24-mo ll24-mo-ok" d="M26 28 L38 28"/>' +
    '<path class="ll24-mo ll24-mo-hap" d="M26 27 Q32 31.5 38 27"/>' +
    '<path class="ll24-mo ll24-mo-sad" d="M26 30 Q32 25.5 38 30"/>' +
    '<rect class="ll24-bd" x="14" y="38" width="36" height="26" rx="8"/></svg>';
  var fig = function (id, x, y, name, role, cls, body) {
    return I(id, x, y, (body || FIG) + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'll24-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'll24-hap ll24-sad'); if (m) a.add(id, 'll24-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'll24-bub ll24-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Building a study plan ======================= */
  var spCode = [
    '# 1. A clear goal',
    'Specific, dated and measurable',
    '✗ “Get better at cloud”',
    '✓ “Score 70% on a mock exam by 28 Mar”',
    '',
    '# 2. Know where you start',
    'Take a baseline test on day 0',
    '',
    '# 3. Work backwards from the date',
    'Exam → weekly milestones → daily tasks',
    '',
    '# 4. A realistic time budget',
    'Short daily sessions beat one long cram',
    'Put the slots in your calendar',
    '',
    '# 5. A weekly template',
    'New material · review · a practice test',
    'Spaced reviews: +1 day, +3, +7, +14',
    '',
    '# 6. Track and adjust',
    'Measure with tests, not hours',
    'Behind? Cut scope, never the reviews',
    'Sunday: 20-min weekly review'
  ];
  var spAt = finder('study-plan', spCode);
  /* one week: [type key, minutes]; n = new material, r = review, t = mock test, w = weekly review */
  var SP_WEEK = [['n', 40], ['n', 40], ['r', 40], ['n', 40], ['r', 40], ['t', 60], ['w', 20]];
  var SP_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var SP_MIN = sum(SP_WEEK.map(function (d) { return d[1]; }));
  if (SP_MIN !== 280 || SP_WEEK.length !== 7) throw new Error('study-plan: week data');
  var SP_TYPE = { n: ['blue', 'new'], r: ['green', 'review'], t: ['amber', 'mock'], w: ['purple', 'plan'], x: ['red', 'exam'] };
  var SP_WEEKS = 4, SP_N = SP_WEEKS * 7;
  /* the exam replaces the last Sunday */
  var spType = function (k) { return k === SP_N - 1 ? 'x' : SP_WEEK[k % 7][0]; };
  var spMin = function (k) { return k === SP_N - 1 ? 0 : SP_WEEK[k % 7][1]; };
  var SP_MILE = [['W1', 'basics'], ['W2', 'core topics'], ['W3', 'hard + mixed'], ['W4', 'mocks + gaps']];
  /* spaced reviews of the topic learned on day 1 (cell 0) */
  var SP_GAPS = [1, 3, 7, 14];
  var SP_REV = SP_GAPS.map(function (g) { return 0 + g; });
  if (SP_REV[SP_REV.length - 1] >= SP_N - 1) throw new Error('study-plan: reviews must fit before the exam');
  /* baseline, target and weekly mock scores (Saturdays) */
  var SP_BASE = 52, SP_GOAL = 70;
  var SP_PLAN = range(SP_WEEKS).map(function (k) { return Math.round(SP_BASE + (SP_GOAL - SP_BASE) * (k + 1) / SP_WEEKS); });
  var SP_ACT = [58, 63, 64, 72];
  if (SP_PLAN.join() !== '57,61,66,70') throw new Error('study-plan: plan data');
  if (!(SP_ACT[0] >= SP_PLAN[0] && SP_ACT[1] >= SP_PLAN[1] && SP_ACT[2] < SP_PLAN[2] && SP_ACT[3] >= SP_GOAL)) throw new Error('study-plan: score data');
  var SP_GAP = SP_GOAL - SP_BASE;

  /* calendar geometry */
  var CX = 118, CY = 102, CW = 48, CH = 58, CG = 4, RH = CH + 8;
  var spCells = range(SP_N).map(function (k) {
    var r = Math.floor(k / 7), c = k % 7;
    return I('ll24-p1-c' + k, CX + c * (CW + CG), CY + r * RH, '<em>' + (k + 1) + '</em><b></b><i class="ll24-rvb"></i>', { w: CW, h: CH, cls: 'll24-cell hidden' });
  }).join('');
  var spCellAll = ids('ll24-p1-c', SP_N);
  /* mode: 'blank' | 'min' | 'type' */
  var spFill = function (a, mode, rev) {
    range(SP_N).forEach(function (k) {
      var id = 'll24-p1-c' + k, t = spType(k);
      a.rm(id, 'll24-on ll24-rv ll24-src');
      tone(a, id, mode === 'type' || t === 'x' ? SP_TYPE[t][0] : null);
      if (mode !== 'blank' || t === 'x') a.add(id, 'll24-on');
      sub(a, id, 'b', mode === 'min' ? (t === 'x' ? 'exam' : spMin(k) + 'm') : (mode === 'type' || t === 'x') ? SP_TYPE[t][1] : '');
      sub(a, id, '.ll24-rvb', '');
    });
    if (rev) {
      a.add('ll24-p1-c0', 'll24-src'); sub(a, 'll24-p1-c0', '.ll24-rvb', 'learn');
      SP_REV.forEach(function (d, i) { a.add('ll24-p1-c' + d, 'll24-rv'); sub(a, 'll24-p1-c' + d, '.ll24-rvb', '+' + SP_GAPS[i] + 'd'); });
    }
  };
  var spWeekLabel = function (k) { return '<b>' + SP_MILE[k][0] + '</b><small>' + SP_MILE[k][1] + '</small>'; };
  var spScores = function (n, note) {
    return '<div class="hd">Saturday mock scores</div>' + range(SP_WEEKS).map(function (k) {
      var on = k < n, ok = on && SP_ACT[k] >= SP_PLAN[k];
      return '<div class="ll24-sc' + (on ? '' : ' ll24-dim') + '"><span>' + SP_MILE[k][0] + '</span>' +
        '<span class="ll24-sbar"><i class="' + (on ? (ok ? 'green' : 'red') : 'gray') + '" style="width:' + (on ? SP_ACT[k] : 0) + '%"></i><u style="left:' + SP_PLAN[k] + '%"></u></span>' +
        '<b>' + (on ? SP_ACT[k] + '%' : '—') + '</b><small>plan ' + SP_PLAN[k] + '</small></div>';
    }).join('') + (note || '');
  };
  var SP_ALL = ['ll24-p1-vague', 'll24-p1-arrow', 'll24-p1-sharp', 'll24-p1-chips', 'll24-p1-goal', 'll24-p1-base', 'll24-p1-cal', 'll24-p1-dh', 'll24-p1-side', 'll24-p1-moral', 'll24-p1-mina']
    .concat(spCellAll, ids('ll24-p1-w', SP_WEEKS));
  var SP_CAL = 'll24-p1-goal ll24-p1-cal ll24-p1-dh ll24-p1-side ' + spCellAll.join(' ') + ' ' + ids('ll24-p1-w', SP_WEEKS).join(' ');
  S.push({
    level: 'pro', id: 'study-plan', title: 'Building a Study Plan', pillar: 'Planning', file: 'study-plan.md',
    tag: 'Turn a vague wish into a <b>dated goal</b>, plan backwards, and build spaced reviews into every week.',
    code: spCode.join('\n'),
    html: I('ll24-p1-goal', 30, 6, '<b>Goal</b> Score ' + SP_GOAL + '% on a CloudCert mock exam by 28 Mar · ' + SP_WEEKS + ' weeks', { w: 560, cls: 'll24-strip green hidden' }) +
      fig('ll24-p1-mina', 70, 170, 'Mina', 'learner', 'blue') +
      I('ll24-p1-vague', 180, 140, '<small>vague wish</small><b>“Get better at cloud”</b><span>no date · no measure · no finish line</span>', { w: 250, cls: 'll24-goal red hidden' }) +
      I('ll24-p1-arrow', 446, 176, '→', { w: 40, cls: 'll24-arrow hidden' }) +
      I('ll24-p1-sharp', 500, 140, '<small>clear goal</small><b>“Score ' + SP_GOAL + '% on a mock exam by 28 Mar”</b><span>specific · dated · measurable</span>', { w: 270, cls: 'll24-goal green hidden' }) +
      I('ll24-p1-chips', 180, 290, '<span class="chip blue">specific: which exam?</span><span class="chip purple">dated: by when?</span><span class="chip green">measurable: what score?</span>', { w: 590, cls: 'll24-row hidden' }) +
      I('ll24-p1-base', 180, 120, '<div class="hd">Day 0 · baseline mock exam</div>' +
        '<div class="ll24-bline"><span>today</span><span class="ll24-sbar"><i class="amber" style="width:' + SP_BASE + '%"></i></span><b>' + SP_BASE + '%</b></div>' +
        '<div class="ll24-bline"><span>goal</span><span class="ll24-sbar"><i class="green" style="width:' + SP_GOAL + '%"></i></span><b>' + SP_GOAL + '%</b></div>' +
        '<div class="ll24-p">Gap: <b>' + SP_GAP + ' points</b> in ' + SP_WEEKS + ' weeks. The test also shows <b>which topics</b> are weak — that is where the time goes.</div>', { w: 560, cls: 'card amber hidden' }) +
      I('ll24-p1-cal', 30, 52, '<span class="region-l">' + SP_WEEKS + '-week plan</span>', { w: 450, h: 336, cls: 'region hidden' }) +
      I('ll24-p1-dh', CX, 80, SP_DAYS.map(function (d) { return '<span>' + d + '</span>'; }).join(''), { w: 7 * (CW + CG), cls: 'll24-dh hidden' }) +
      range(SP_WEEKS).map(function (k) { return I('ll24-p1-w' + k, 40, CY + k * RH + 10, spWeekLabel(k), { w: 74, cls: 'll24-wl hidden' }); }).join('') +
      spCells +
      I('ll24-p1-side', 498, 62, '', { w: 282, cls: 'card gray ll24-side hidden' }) +
      moral('ll24-p1-moral', 'A plan is a goal, a calendar and a feedback loop — adjust it every week'),
    steps: [
      { line: spAt('# 1. A clear goal', 'Specific, dated', '✗ “Get better'), say: 'Mina wants to “get better at cloud”. That is a wish: it has <b>no date</b> and <b>no finish line</b>.', run: function (a) {
        paint(a, SP_ALL, 'll24-p1-mina ll24-p1-vague');
        mood(a, 'll24-p1-mina', 'sad');
      }, wait: 3200 },
      { line: spAt('Specific, dated', '✓ “Score'), say: 'A plan needs a goal that is <b>specific</b>, <b>dated</b> and <b>measurable</b>: a score, on a test, by a day.', run: function (a) {
        paint(a, SP_ALL, 'll24-p1-mina ll24-p1-vague ll24-p1-arrow ll24-p1-sharp ll24-p1-chips');
        mood(a, 'll24-p1-mina', 'hap');
      }, wait: 3600 },
      { line: spAt('# 2. Know where', 'Take a baseline'), say: 'Day 0: a <b>baseline</b> mock exam. ' + SP_BASE + '% today, ' + SP_GOAL + '% needed — a gap of ' + SP_GAP + ' points.', run: function (a) {
        paint(a, SP_ALL, 'll24-p1-goal ll24-p1-mina ll24-p1-base');
        mood(a, 'll24-p1-mina', null);
      }, wait: 3800 },
      { line: spAt('# 3. Work backwards', 'Exam →'), say: 'Start at the exam date and <b>work backwards</b>: each week gets one milestone.', run: function (a) {
        spFill(a, 'blank', false);
        a.text('ll24-p1-side', '<div class="hd">Work backwards</div>' +
          li('<b>28 Mar</b> exam day') +
          li('<b>W4</b> two full mocks, fix the gaps') +
          li('<b>W3</b> hard topics, mixed practice') +
          li('<b>W2</b> the core topics') +
          li('<b>W1</b> basics, set up the routine'));
        tone(a, 'll24-p1-side', 'purple');
        paint(a, SP_ALL, SP_CAL);
      }, wait: 3800 },
      { line: spAt('# 4. A realistic', 'Short daily', 'Put the slots'), say: 'Find <b>real</b> time: ' + SP_WEEK[0][1] + ' minutes on weekdays, ' + SP_WEEK[5][1] + ' on Saturday — ' + SP_MIN + ' minutes a week, booked in the calendar.', run: function (a) {
        spFill(a, 'min', false);
        a.text('ll24-p1-side', '<div class="hd">Time budget · per week</div>' +
          li('Mon–Fri: <b>' + SP_WEEK[0][1] + ' min</b> before work') +
          li('Sat: <b>' + SP_WEEK[5][1] + ' min</b> mock test') +
          li('Sun: <b>' + SP_WEEK[6][1] + ' min</b> weekly review') +
          li('Total: <b>' + SP_MIN + ' min</b> ≈ ' + (SP_MIN / 60).toFixed(1) + ' h', 'll24-yes') +
          '<div class="ll24-p">Short, regular sessions leave room for sleep and spacing between them.</div>');
        tone(a, 'll24-p1-side', 'blue');
        paint(a, SP_ALL, SP_CAL);
      }, wait: 4000 },
      { line: spAt('# 5. A weekly', 'New material ·'), say: 'One <b>weekly template</b>, repeated: new material, review days, a Saturday mock and a short Sunday plan.', run: function (a) {
        spFill(a, 'type', false);
        a.text('ll24-p1-side', '<div class="hd">Weekly template</div>' +
          ['n', 'r', 't', 'w'].map(function (t) {
            var days = SP_WEEK.map(function (d, i) { return d[0] === t ? SP_DAYS[i] : ''; }).filter(Boolean).join(', ');
            return '<div class="ll24-li ' + SP_TYPE[t][0] + '"><b>' + SP_TYPE[t][1] + '</b> · ' + days + '</div>';
          }).join('') +
          '<div class="ll24-p">Same pattern every week: less to decide, easier to keep.</div>');
        tone(a, 'll24-p1-side', 'gray');
        paint(a, SP_ALL, SP_CAL);
      }, wait: 4000 },
      { line: spAt('Spaced reviews'), say: 'A topic learned on day 1 comes back on days <b>' + SP_REV.map(function (d) { return d + 1; }).join(', ') + '</b> — reviews spaced wider each time.', run: function (a) {
        spFill(a, 'type', true);
        a.text('ll24-p1-side', '<div class="hd">Spaced reviews · “networking”</div>' +
          li('Learn: <b>day 1</b>') +
          SP_GAPS.map(function (g, i) { return li('Review +' + g + ' day' + (g > 1 ? 's' : '') + ' → <b>day ' + (SP_REV[i] + 1) + '</b>', 'green'); }).join('') +
          '<div class="ll24-p">Each review is a quick quiz from memory, not a re-read.</div>');
        tone(a, 'll24-p1-side', 'green');
        paint(a, SP_ALL, SP_CAL);
        SP_REV.forEach(function (d, i) { a.later(250 + i * 300, function () { a.flash('ll24-p1-c' + d); }); });
      }, wait: 4200 },
      { line: spAt('# 6. Track', 'Measure with tests'), say: 'Track <b>results</b>, not hours: each Saturday mock is compared with the plan line.', run: function (a) {
        spFill(a, 'type', false);
        a.text('ll24-p1-side', spScores(2, '<div class="ll24-p">Weeks 1–2: on or above plan.</div>'));
        tone(a, 'll24-p1-side', 'blue');
        paint(a, SP_ALL, SP_CAL);
      }, wait: 3800 },
      { line: spAt('Behind? Cut scope', 'Sunday: 20-min'), say: 'Week 3 is <b>behind plan</b> (' + SP_ACT[2] + '% vs ' + SP_PLAN[2] + '). In the Sunday review Mina cuts a side topic but <b>keeps every review</b> — week 4 ends at ' + SP_ACT[3] + '%.', run: function (a) {
        spFill(a, 'type', false);
        a.text('ll24-p1-side', spScores(4, li('W3 behind → drop the optional deep-dive, keep reviews, add one mixed quiz', 'amber')));
        tone(a, 'll24-p1-side', 'green');
        paint(a, SP_ALL, SP_CAL + ' ll24-p1-moral');
        a.later(300, function () { a.flash('ll24-p1-c' + (SP_N - 1)); });
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Learning on the job ======================= */
  var ljCode = [
    '# 70-20-10 (a rule of thumb)',
    '70 · challenging work and projects',
    '20 · other people: feedback, mentors',
    '10 · courses and reading',
    '',
    '# Learn from experience (Kolb)',
    'Do → Reflect → Make sense → Try again',
    '',
    '# After-action review · 15 min',
    'What did we expect? What happened?',
    'Why the difference? What next time?',
    '',
    '# Learn from people',
    '- Shadow and pair; ask “how did you decide?”',
    '- Good question: tried X, expected Y, saw Z',
    '',
    '# Stretch, don’t snap',
    '- Pick tasks a little beyond your skill',
    '',
    '# Make it stick',
    '- A learning log: 3 lines a day',
    '- Teach it back: a short demo or doc'
  ];
  var ljAt = finder('learning-at-work', ljCode);
  var LJ_MIX = [[70, 'work', 'stretch tasks, projects, mistakes', 'blue'], [20, 'people', 'feedback, mentors, pairing', 'green'], [10, 'courses', 'courses, books, videos', 'purple']];
  if (sum(LJ_MIX.map(function (m) { return m[0]; })) !== 100) throw new Error('learning-at-work: 70-20-10 data');
  /* Kolb cycle nodes: [label, sub, x, y] around the centre (230, 214) */
  var LJ_C = { x: 230, y: 214 };
  var LJ_K = [
    ['Do', 'concrete experience', LJ_C.x - 75, 76],
    ['Reflect', 'what happened?', LJ_C.x + 70, LJ_C.y - 23],
    ['Make sense', 'why? a rule of thumb', LJ_C.x - 75, 306],
    ['Try again', 'test the new idea', LJ_C.x - 220, LJ_C.y - 23]
  ];
  var LJ_KW = 150, LJ_KH = 46;
  /* stretch zones: skill level and task difficulty on a 1–10 scale */
  var LJ_SKILL = 3;
  var LJ_TASKS = [['Fix a typo in the docs', 2], ['Add a field to an API', 4], ['Run the next release', 5], ['Redesign payments', 9]];
  var ljZone = function (d) { var g = d - LJ_SKILL; return g <= 0 ? 0 : g <= 2 ? 1 : 2; };
  var LJ_ZN = [['comfort', 'little to learn', 'gray'], ['stretch', 'learn the most', 'green'], ['panic', 'too far, too soon', 'red']];
  var ljCount = [0, 0, 0]; LJ_TASKS.forEach(function (t) { ljCount[ljZone(t[1])]++; });
  if (ljCount.join() !== '1,2,1') throw new Error('learning-at-work: stretch data');
  /* zone ring radii (centre LJ_C) and dot positions */
  var LJ_R = [56, 108, 160];
  var LJ_DOT = [[LJ_C.x - 22, LJ_C.y + 8], [LJ_C.x + 62, LJ_C.y - 58], [LJ_C.x - 92, LJ_C.y + 42], [LJ_C.x + 92, LJ_C.y + 96]];
  LJ_TASKS.forEach(function (t, k) {
    var d = Math.hypot(LJ_DOT[k][0] - LJ_C.x, LJ_DOT[k][1] - LJ_C.y), z = ljZone(t[1]);
    if (!(d < LJ_R[z] && (z === 0 || d > LJ_R[z - 1]))) throw new Error('learning-at-work: dot ' + k + ' not in its zone');
  });
  var LJ_LOG = [
    ['Mon', 'Deploy failed: missing env var', 'Check the config list first'],
    ['Tue', 'Paired with Rina on a bug', 'Read the logs from the top'],
    ['Wed', 'My estimate was 2× too short', 'Split tasks under a day'],
    ['Thu', 'Asked how rollback works', 'Draw it, then ask'],
    ['Fri', 'Demo’d the new field to the team', 'Teaching showed one gap']
  ];
  var ljBar = function (n) {
    return '<div class="ll24-mix">' + LJ_MIX.map(function (m, k) {
      return '<span class="' + m[3] + (k < n ? '' : ' ll24-off') + '" style="width:' + m[0] + '%"><b>' + m[0] + '</b>' + (m[0] >= 20 ? ' ' + m[1] : '') + '</span>';
    }).join('') + '</div>';
  };
  var LJ_ALL = ['ll24-p2-mix', 'll24-p2-mc0', 'll24-p2-mc1', 'll24-p2-mc2', 'll24-p2-note', 'll24-p2-dot', 'll24-p2-side', 'll24-p2-sam', 'll24-p2-rina', 'll24-p2-bs', 'll24-p2-br', 'll24-p2-bad', 'll24-p2-good',
    'll24-p2-log', 'll24-p2-moral', 'll24-p2-zl'].concat(ids('ll24-p2-k', 4), ids('ll24-p2-z', 3), ids('ll24-p2-t', LJ_TASKS.length));
  var LJ_CYC = ids('ll24-p2-k', 4).join(' ') + ' ll24-p2-dot ll24-p2-side';
  var ljWires = function (a, n) { range(4).forEach(function (k) { if (k < n) a.draw('ll24-p2-a' + k); else a.rm('ll24-p2-a' + k, 'drawn'); }); };
  var ljNode = function (a, k) { a.rm(ids('ll24-p2-k', 4), 'll24-on'); if (k >= 0) { a.add('ll24-p2-k' + k, 'll24-on'); a.move('ll24-p2-dot', LJ_K[k][2] - 7, LJ_K[k][3] - 7); } };
  /* curved arrows between the node edges, clockwise */
  var LJ_ARC = [
    'M ' + (LJ_K[0][2] + LJ_KW) + ' ' + (LJ_K[0][3] + 30) + ' Q ' + (LJ_K[1][2] + 80) + ' 110 ' + (LJ_K[1][2] + 75) + ' ' + (LJ_K[1][3] - 4),
    'M ' + (LJ_K[1][2] + 75) + ' ' + (LJ_K[1][3] + LJ_KH + 4) + ' Q ' + (LJ_K[1][2] + 80) + ' 318 ' + (LJ_K[2][2] + LJ_KW + 4) + ' ' + (LJ_K[2][3] + 16),
    'M ' + LJ_K[2][2] + ' ' + (LJ_K[2][3] + 16) + ' Q ' + (LJ_K[3][2] + 70) + ' 318 ' + (LJ_K[3][2] + 75) + ' ' + (LJ_K[3][3] + LJ_KH + 4),
    'M ' + (LJ_K[3][2] + 75) + ' ' + (LJ_K[3][3] - 4) + ' Q ' + (LJ_K[3][2] + 70) + ' 110 ' + (LJ_K[0][2] - 4) + ' ' + (LJ_K[0][3] + 30)
  ];
  S.push({
    level: 'pro', id: 'learning-at-work', title: 'Learning on the Job', pillar: 'Real world', file: 'learning-at-work.md',
    tag: 'Most growth at work comes from <b>doing, reflecting and asking</b> — make that loop deliberate.',
    code: ljCode.join('\n'),
    html: svg(LJ_ARC.map(function (d, k) { return wire('ll24-p2-a' + k, d); }).join('')) +
      I('ll24-p2-mix', 40, 40, ljBar(3), { w: 718, cls: 'hidden' }) +
      LJ_MIX.map(function (m, k) {
        return I('ll24-p2-mc' + k, 40 + k * 245, 120, '<div class="hd">' + m[0] + '% · ' + m[1] + '</div><div class="ll24-p">' + m[2] + '</div>', { w: 228, cls: 'card ' + m[3] + ' hidden' });
      }).join('') +
      I('ll24-p2-note', 40, 246, 'A rule of thumb from leadership research (McCall, Lombardo &amp; Eichinger) — not exact numbers. The point: courses work best <b>joined to real work</b>.', { w: 720, cls: 'll24-tag gray ll24-wrap hidden' }) +
      /* Kolb cycle */
      LJ_K.map(function (n, k) {
        return I('ll24-p2-k' + k, n[2], n[3], '<b>' + n[0] + '</b><small>' + n[1] + '</small>', { w: LJ_KW, h: LJ_KH, cls: 'll24-node ' + ['blue', 'amber', 'purple', 'green'][k] + ' hidden' });
      }).join('') +
      I('ll24-p2-dot', 0, 0, '', { w: 18, h: 18, cls: 'll24-dot hidden' }) +
      I('ll24-p2-side', 470, 40, '', { w: 310, cls: 'card gray ll24-side hidden' }) +
      /* people */
      fig('ll24-p2-sam', 90, 290, 'Sam', 'new to the team', 'blue') +
      fig('ll24-p2-rina', 330, 290, 'Rina', 'senior engineer', 'green') +
      bub('ll24-p2-bs', 70, 160, 260, 'bl', 'blue') +
      bub('ll24-p2-br', 170, 50, 240, 'br', 'green') +
      bub('ll24-p2-bad', 30, 40, 400, 'bl', 'red') +
      bub('ll24-p2-good', 30, 150, 400, 'bl', 'green') +
      /* stretch zones */
      LJ_R.slice().reverse().map(function (r, j) {
        var k = 2 - j;
        return I('ll24-p2-z' + k, LJ_C.x - r, LJ_C.y - r, '', { w: 2 * r, h: 2 * r, cls: 'll24-zone ' + LJ_ZN[k][2] + ' hidden' });
      }).join('') +
      I('ll24-p2-zl', LJ_C.x - 160, 18, LJ_ZN.map(function (z) { return '<span class="chip ' + z[2] + '">' + z[0] + '</span>'; }).join(''), { w: 320, cls: 'll24-row hidden' }) +
      LJ_TASKS.map(function (t, k) {
        return I('ll24-p2-t' + k, LJ_DOT[k][0] - 13, LJ_DOT[k][1] - 13, String(k + 1), { w: 26, h: 26, cls: 'll24-pin ' + LJ_ZN[ljZone(t[1])][2] + ' hidden' });
      }).join('') +
      /* learning log */
      I('ll24-p2-log', 30, 40, '<div class="hd">Sam’s learning log · week 3</div>' +
        '<div class="ll24-lg ll24-lgh"><span>day</span><span>what happened</span><span>what I’ll do next time</span></div>' +
        LJ_LOG.map(function (r) { return '<div class="ll24-lg"><b>' + r[0] + '</b><span>' + r[1] + '</span><span>' + r[2] + '</span></div>'; }).join(''), { w: 420, cls: 'card blue hidden' }) +
      moral('ll24-p2-moral', 'Do, reflect, ask, teach back — on purpose, every week'),
    steps: [
      { line: ljAt('# 70-20-10', '70 ·', '20 ·', '10 ·'), say: 'A popular rule of thumb: about <b>70%</b> of growth comes from challenging work, <b>20%</b> from people, <b>10%</b> from courses.', run: function (a) {
        ljWires(a, 0); ljNode(a, -1);
        paint(a, LJ_ALL, 'll24-p2-mix ll24-p2-mc0 ll24-p2-mc1 ll24-p2-mc2 ll24-p2-note');
      }, wait: 4200 },
      { line: ljAt('# Learn from experience', 'Do →'), say: 'Experience only teaches if you close the loop. Kolb’s cycle starts with <b>doing</b>: Sam’s first on-call shift.', run: function (a) {
        ljWires(a, 1); ljNode(a, 0);
        a.text('ll24-p2-side', '<div class="hd">Sam’s first on-call shift</div>' +
          li('<b>Do:</b> a deploy fails at 9 pm') +
          li('Sam rolls it back with Rina’s help') +
          '<div class="ll24-p">Without the next steps, this is just a stressful evening.</div>');
        tone(a, 'll24-p2-side', 'blue');
        paint(a, LJ_ALL, LJ_CYC);
      }, wait: 3600 },
      { line: ljAt('Do →'), say: 'Then <b>reflect</b>, <b>make sense</b> of it, and <b>try again</b> with a new idea — one turn of the cycle.', run: function (a) {
        ljWires(a, 4); ljNode(a, 3);
        a.text('ll24-p2-side', '<div class="hd">One turn of the cycle</div>' +
          li('<b>Reflect:</b> the new config value was never set', 'amber') +
          li('<b>Make sense:</b> “check config before deploy”', 'purple') +
          li('<b>Try again:</b> add a check to the deploy list', 'green'));
        tone(a, 'll24-p2-side', 'gray');
        paint(a, LJ_ALL, LJ_CYC);
        range(3).forEach(function (k) { a.later(300 + k * 550, function () { ljNode(a, k + 1); }); });
      }, wait: 4200 },
      { line: ljAt('# After-action', 'What did we expect', 'Why the difference'), say: 'Make reflection a habit with a 15-minute <b>after-action review</b>: four questions, no blame.', run: function (a) {
        ljWires(a, 4); ljNode(a, 1);
        a.text('ll24-p2-side', '<div class="hd">After-action review · 15 min</div>' +
          li('<b>Expected?</b> deploy in 10 minutes') +
          li('<b>Happened?</b> failed, rolled back after 40') +
          li('<b>Why?</b> a new setting was missing') +
          li('<b>Next time?</b> config check in the list', 'll24-yes'));
        tone(a, 'll24-p2-side', 'amber');
        paint(a, LJ_ALL, LJ_CYC);
      }, wait: 4200 },
      { line: ljAt('- Shadow and pair'), say: 'The 20%: learn from people. <b>Shadow</b>, <b>pair</b>, and ask experts <b>how they decided</b> — not just what they did.', run: function (a) {
        ljWires(a, 0); ljNode(a, -1);
        a.text('ll24-p2-bs', '“How did you know to roll back instead of fixing it live?”');
        a.text('ll24-p2-br', '“Rule of thumb: if the fix takes over 5 minutes, roll back first.”');
        a.text('ll24-p2-side', '<div class="hd">Ways to learn from people</div>' +
          li('Shadow an expert for an hour') +
          li('Pair on a real task, then swap roles') +
          li('Ask for the <b>reasoning</b>, not only the steps') +
          li('Ask for one piece of feedback a week'));
        tone(a, 'll24-p2-side', 'green');
        paint(a, LJ_ALL, 'll24-p2-sam ll24-p2-rina ll24-p2-bs ll24-p2-br ll24-p2-side');
        mood(a, 'll24-p2-sam', null); mood(a, 'll24-p2-rina', 'hap');
        a.show('ll24-p2-bs'); a.hide('ll24-p2-br');
        a.later(900, function () { a.show('ll24-p2-br'); a.flash('ll24-p2-br'); });
      }, wait: 4200 },
      { line: ljAt('- Good question'), say: 'A good question saves the expert time and teaches <b>you</b> more: say what you tried, expected and saw.', run: function (a) {
        a.text('ll24-p2-bad', '✗ “It doesn’t work. Can you help?”');
        a.text('ll24-p2-good', '✓ “I <b>tried</b> restarting the service. I <b>expected</b> a 200, but I <b>saw</b> a timeout after 30 s. I think it’s the database — what am I missing?”');
        a.text('ll24-p2-side', '<div class="hd">Before you ask</div>' +
          li('Try for 15–30 minutes first') +
          li('<b>Tried</b> X · <b>expected</b> Y · <b>saw</b> Z') +
          li('Share your best guess') +
          li('Write down the answer — in your log', 'll24-yes'));
        tone(a, 'll24-p2-side', 'blue');
        paint(a, LJ_ALL, 'll24-p2-sam ll24-p2-rina ll24-p2-bad ll24-p2-good ll24-p2-side');
        mood(a, 'll24-p2-sam', 'hap'); mood(a, 'll24-p2-rina', 'hap');
      }, wait: 4400 },
      { line: ljAt('# Stretch', '- Pick tasks'), say: 'Choose tasks in the <b>stretch zone</b>: a little beyond your skill. Too easy teaches little; too hard causes panic.', run: function (a) {
        a.text('ll24-p2-side', '<div class="hd">Sam’s skill: ' + LJ_SKILL + ' / 10</div>' +
          LJ_TASKS.map(function (t, k) {
            var z = ljZone(t[1]);
            return li('<b>' + (k + 1) + '</b> ' + t[0] + ' · level ' + t[1] + ' → ' + LJ_ZN[z][0], LJ_ZN[z][2]);
          }).join('') +
          '<div class="ll24-p">Ask your manager for one stretch task per month — with support.</div>');
        tone(a, 'll24-p2-side', 'green');
        paint(a, LJ_ALL, 'll24-p2-z0 ll24-p2-z1 ll24-p2-z2 ll24-p2-zl ll24-p2-side ' + ids('ll24-p2-t', LJ_TASKS.length).join(' '));
        range(LJ_TASKS.length).forEach(function (k) { a.later(200 + k * 300, function () { a.flash('ll24-p2-t' + k); }); });
      }, wait: 4400 },
      { line: ljAt('# Make it stick', '- A learning log'), say: 'Keep a <b>learning log</b>: what happened and what you will do next time. Three lines, five minutes.', run: function (a) {
        a.text('ll24-p2-side', '<div class="hd">Why a log works</div>' +
          li('Writing it down forces reflection') +
          li('Re-reading it on Fridays is a spaced review') +
          li(LJ_LOG.length + ' entries this week = ' + LJ_LOG.length + ' lessons kept', 'll24-yes'));
        tone(a, 'll24-p2-side', 'purple');
        paint(a, LJ_ALL, 'll24-p2-log ll24-p2-side');
      }, wait: 4000 },
      { line: ljAt('- Teach it back'), say: 'Finally, <b>teach it back</b>: a 10-minute demo or a short doc. Explaining shows the gaps — and helps the team.', run: function (a) {
        a.text('ll24-p2-side', '<div class="hd">Teach it back · Friday</div>' +
          li('10-min demo: “how our rollback works”') +
          li('A one-page doc in the team wiki') +
          li('Questions from the team reveal one gap', 'amber') +
          li('That gap goes into next week’s log', 'll24-yes'));
        tone(a, 'll24-p2-side', 'green');
        paint(a, LJ_ALL, 'll24-p2-log ll24-p2-side ll24-p2-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Learning with AI tools ======================= */
  var aiCode = [
    '# AI as a tutor, not a ghost-writer',
    'Use it to explain, quiz and give feedback',
    'Don’t let it do the thinking you need to learn',
    '',
    '# Good prompts for learning',
    '“Explain at my level, with one example”',
    '“Quiz me, one question at a time”',
    '“Here is my explanation: what is missing?”',
    '',
    '# Shortcuts that backfire',
    'Copy the answer → feels fast, little sticks',
    '',
    '# Trust, but verify',
    'AI can be confidently wrong',
    'Check sources; run the code',
    '',
    '# A simple loop',
    'Try first → ask → close it → recall → practise',
    '',
    '# Rules and privacy',
    '✗ No confidential or personal data',
    '✓ Follow your course and company rules'
  ];
  var aiAt = finder('learning-with-ai', aiCode);
  /* illustrative scores (%): practice with the tool, and a test a week later without it */
  var AI_RES = [['copy the answers', 'red', 90, 45], ['use it as a tutor', 'green', 70, 75]];
  if (!(AI_RES[0][2] > AI_RES[1][2] && AI_RES[0][3] < AI_RES[1][3])) throw new Error('learning-with-ai: result data');
  var AI_LOOP = [['Try first', 'blue'], ['Ask AI', 'purple'], ['Close it', 'gray'], ['Recall', 'amber'], ['Practise', 'green']];
  var aiMsg = function (who, html) {
    return '<div class="ll24-msg ll24-' + who + '"><i>' + (who === 'me' ? 'Mina' : 'AI tutor') + '</i>' + html + '</div>';
  };
  var aiRes = function () {
    return '<div class="hd">Same topic, two ways · illustrative</div>' +
      '<div class="ll24-rh"><span></span><span>practice score (with AI)</span><span>test a week later (no AI)</span></div>' +
      AI_RES.map(function (r) {
        return '<div class="ll24-rr"><b class="' + r[1] + '">' + r[0] + '</b>' +
          [2, 3].map(function (j) { return '<span class="ll24-sbar"><i class="' + r[1] + '" style="width:' + r[j] + '%"></i><em>' + r[j] + '%</em></span>'; }).join('') + '</div>';
      }).join('') +
      '<div class="ll24-p">Copying feels faster and scores higher <b>today</b> — but less sticks. Effortful recall is what builds memory.</div>';
  };
  var AI_ALL = ['ll24-p3-mina', 'll24-p3-bot', 'll24-p3-tut', 'll24-p3-gw', 'll24-p3-chat', 'll24-p3-res', 'll24-p3-term', 'll24-p3-rules', 'll24-p3-moral', 'll24-p3-cap'].concat(ids('ll24-p3-l', AI_LOOP.length));
  var AI_CHAT = 'll24-p3-mina ll24-p3-bot ll24-p3-chat';
  S.push({
    level: 'pro', id: 'learning-with-ai', title: 'Learning with AI Tools', pillar: 'AI', file: 'learning-with-ai.md',
    tag: 'Use AI as a <b>tutor</b> that makes you think — not a shortcut that thinks for you.',
    code: aiCode.join('\n'),
    html: svg(AI_LOOP.slice(0, -1).map(function (s, k) {
      var x = 70 + k * 136 + 118;
      return wire('ll24-p3-w' + k, 'M ' + x + ' 230 L ' + (x + 16) + ' 230');
    }).join('')) +
      fig('ll24-p3-mina', 40, 300, 'Mina', 'learner', 'blue') +
      fig('ll24-p3-bot', 690, 300, 'AI tutor', 'a chat assistant', 'purple', BOT) +
      I('ll24-p3-tut', 40, 60, '<div class="hd">✓ Tutor</div>' +
        li('explains at your level') + li('asks <b>you</b> questions') + li('checks your answer') + li('you do the thinking', 'll24-yes'), { w: 340, cls: 'card green hidden' }) +
      I('ll24-p3-gw', 420, 60, '<div class="hd">✗ Ghost-writer</div>' +
        li('writes the answer for you') + li('you copy and paste') + li('feels productive') + li('little is learned', 'll24-no'), { w: 340, cls: 'card red hidden' }) +
      I('ll24-p3-chat', 130, 20, '', { w: 540, cls: 'll24-chat hidden' }) +
      I('ll24-p3-res', 110, 70, aiRes(), { w: 580, cls: 'card gray hidden' }) +
      I('ll24-p3-term', 130, 210, '', { w: 540, cls: 'll24-term hidden' }) +
      I('ll24-p3-cap', 70, 150, 'A study loop that keeps the effort with you', { w: 660, cls: 'll24-cap hidden' }) +
      AI_LOOP.map(function (s, k) {
        return I('ll24-p3-l' + k, 70 + k * 136, 206, '<b>' + (k + 1) + '</b> ' + s[0], { w: 118, h: 48, cls: 'll24-step ' + s[1] + ' hidden' });
      }).join('') +
      I('ll24-p3-rules', 130, 90, '<div class="ll24-two"><div><div class="hd">✓ Do</div>' +
        li('use made-up or public examples') + li('say when you used AI, if asked') + li('follow the course / company policy') +
        '</div><div><div class="hd">✗ Don’t</div>' +
        li('paste client data or passwords', 'll24-no') + li('paste colleagues’ personal details', 'll24-no') + li('submit AI work as your own in a test', 'll24-no') +
        '</div></div>', { w: 540, cls: 'card amber hidden' }) +
      moral('ll24-p3-moral', 'If the AI does the thinking, the AI does the learning'),
    steps: [
      { line: aiAt('# AI as a tutor', 'Use it to explain', 'Don’t let it'), say: 'An AI chat tool can be a patient <b>tutor</b> — or a <b>ghost-writer</b> that does your homework. Only one helps you learn.', run: function (a) {
        paint(a, AI_ALL, 'll24-p3-mina ll24-p3-bot ll24-p3-tut ll24-p3-gw');
        mood(a, 'll24-p3-mina', null); mood(a, 'll24-p3-bot', null);
      }, wait: 3800 },
      { line: aiAt('“Explain at my level'), say: 'Ask it to <b>explain at your level</b>, with one concrete example — then put it in your own words.', run: function (a) {
        a.text('ll24-p3-chat', aiMsg('me', 'I’m new to cloud. Explain a <b>load balancer</b> at beginner level, with one everyday example.') +
          aiMsg('ai', 'Think of a supermarket with five tills. A staff member sends each new customer to the shortest queue. A load balancer does that for web requests across servers.'));
        paint(a, AI_ALL, AI_CHAT);
        mood(a, 'll24-p3-mina', null); mood(a, 'll24-p3-bot', 'hap');
      }, wait: 4200 },
      { line: aiAt('“Quiz me'), say: 'Better still: ask it to <b>quiz you</b>, one question at a time. Answering from memory is active recall.', run: function (a) {
        a.text('ll24-p3-chat', aiMsg('me', 'Quiz me on load balancers. <b>One question at a time</b>, and don’t give the answer until I try.') +
          aiMsg('ai', 'Q1: One of three servers crashes. What should the load balancer do?') +
          aiMsg('me', 'Stop sending traffic to it… using a health check?'));
        paint(a, AI_ALL, AI_CHAT);
        mood(a, 'll24-p3-mina', 'hap'); mood(a, 'll24-p3-bot', 'hap');
      }, wait: 4200 },
      { line: aiAt('“Here is my explanation'), say: 'Write your <b>own explanation</b> first, then ask what is wrong or missing — feedback on your thinking.', run: function (a) {
        a.text('ll24-p3-chat', aiMsg('me', 'My explanation: “A load balancer makes one server faster.” <b>What is wrong or missing?</b>') +
          aiMsg('ai', 'Not quite: it doesn’t make one server faster. It <b>spreads</b> requests across servers and skips unhealthy ones. Try again in one sentence?'));
        paint(a, AI_ALL, AI_CHAT);
        mood(a, 'll24-p3-mina', null); mood(a, 'll24-p3-bot', null);
      }, wait: 4400 },
      { line: aiAt('# Shortcuts', 'Copy the answer'), say: 'The trap: copying answers <b>feels</b> fast and scores high in practice — but a week later, much less is left.', run: function (a) {
        paint(a, AI_ALL, 'll24-p3-res');
      }, wait: 4600 },
      { line: aiAt('# Trust, but verify', 'AI can be confidently'), say: 'AI can be <b>confidently wrong</b>. Here it suggests a method that Python lists do not have.', run: function (a) {
        a.text('ll24-p3-chat', aiMsg('me', 'How do I count the items in a Python list?') +
          aiMsg('ai', 'Use <code>my_list.length()</code>.'));
        a.text('ll24-p3-term', '<div class="ll24-th">quick check · run it</div><code>&gt;&gt;&gt; [3, 1, 2].length()</code><code class="ll24-err">AttributeError: \'list\' object has no attribute \'length\'</code>');
        paint(a, AI_ALL, 'll24-p3-chat ll24-p3-mina ll24-p3-bot');
        mood(a, 'll24-p3-mina', 'sad'); mood(a, 'll24-p3-bot', null);
        a.later(800, function () { a.show('ll24-p3-term'); a.flash('ll24-p3-term'); });
      }, wait: 4200 },
      { line: aiAt('Check sources'), say: '<b>Verify</b>: run the code, check the official docs or a textbook. Here the fix is <code>len(my_list)</code>.', run: function (a) {
        a.text('ll24-p3-chat', aiMsg('me', 'How do I count the items in a Python list?') +
          aiMsg('ai', 'Use <code>my_list.length()</code>.'));
        a.text('ll24-p3-term', '<div class="ll24-th">checked in the Python docs · run it</div><code>&gt;&gt;&gt; len([3, 1, 2])</code><code class="ll24-ok">3</code>');
        paint(a, AI_ALL, 'll24-p3-chat ll24-p3-term ll24-p3-mina ll24-p3-bot');
        mood(a, 'll24-p3-mina', 'hap'); mood(a, 'll24-p3-bot', null);
      }, wait: 4000 },
      { line: aiAt('# A simple loop', 'Try first →'), say: 'A loop that keeps the effort with you: <b>try first</b>, ask, then <b>close the chat</b> and recall it yourself.', run: function (a) {
        range(AI_LOOP.length - 1).forEach(function (k) { a.rm('ll24-p3-w' + k, 'drawn'); });
        paint(a, AI_ALL, 'll24-p3-cap ll24-p3-mina ll24-p3-bot ' + ids('ll24-p3-l', AI_LOOP.length).join(' '));
        mood(a, 'll24-p3-mina', 'hap'); mood(a, 'll24-p3-bot', 'hap');
        range(AI_LOOP.length - 1).forEach(function (k) { a.later(200 + k * 350, function () { a.draw('ll24-p3-w' + k); a.flash('ll24-p3-l' + (k + 1)); }); });
      }, wait: 4200 },
      { line: aiAt('# Rules and privacy', '✗ No confidential', '✓ Follow your'), say: 'Last, the rules: no confidential or personal data in a chat tool, and follow your <b>course and company policy</b>.', run: function (a) {
        range(AI_LOOP.length - 1).forEach(function (k) { a.rm('ll24-p3-w' + k, 'drawn'); });
        paint(a, AI_ALL, 'll24-p3-rules ll24-p3-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'study-plan': {
      facts: [
        ['Goal', 'specific, dated and measurable — “score 70% on a mock by 28 March”, not “get better”'],
        ['Baseline', 'a test on day 0 shows the gap and which topics are weak, so time goes where it is needed'],
        ['Backward planning', 'start from the date, set one milestone per week, then daily tasks'],
        ['Spacing', 'reviews spread over days and weeks beat the same time massed in one session (the spacing effect)'],
        ['Implementation intentions', '“When it is 7:00 on a weekday, I study for 40 minutes at my desk” — a fixed when and where makes a plan far more likely to happen (Gollwitzer)'],
        ['Feedback loop', 'weekly mock scores against a plan line show early if you are behind']
      ],
      pitfalls: [
        'Planning by hours (“study 10 hours”) instead of results.',
        'Filling the plan with new material and no review days.',
        'An ideal schedule that ignores real life — plan for 80% of your free time, not 100%.',
        'When behind, skipping reviews to “catch up” on new topics: the old ones fade.',
        'Never re-planning: a plan that is not adjusted becomes a guilt list.'
      ],
      uses: [
        'Preparing for a certification or language exam (for example JLPT) in a fixed number of weeks.',
        'Learning a new tool for a project that starts on a known date.',
        'Planning a team’s onboarding: week-by-week milestones and check-in quizzes.'
      ],
      interview: [
        { q: 'How would you plan to learn a new technology in a month?', a: 'Set a measurable goal with a date, take a baseline, work back to weekly milestones, book short daily sessions, build in spaced reviews and a weekly practice test, and adjust each week based on the results.' },
        { q: 'You are behind your study plan. What do you cut?', a: 'Optional or low-value topics. I keep the reviews, because skipping them means forgetting what I already learned.' }
      ]
    },

    'learning-at-work': {
      facts: [
        ['70-20-10', 'a rule of thumb from the Center for Creative Leadership (McCall, Lombardo & Eichinger): most development comes from experience, then people, then formal learning — the numbers are not exact'],
        ['Kolb’s cycle', 'concrete experience → reflective observation → abstract conceptualisation → active experimentation'],
        ['After-action review', 'a short, blame-free debrief: what was expected, what happened, why, what to do next time; first used by the US Army'],
        ['Stretch zone', 'tasks a little beyond current skill, with support, give the most learning (compare Vygotsky’s zone of proximal development)'],
        ['Protégé effect', 'preparing to teach and explaining to others helps you learn it better yourself']
      ],
      pitfalls: [
        'Waiting for a course before learning anything — most learning is in the work itself.',
        'Doing the same tasks for years: experience without stretch or reflection adds little.',
        'Reviews that turn into blame — people stop sharing what really happened.',
        'Asking “it doesn’t work, help?” without saying what you tried.',
        'Taking a stretch task with no support — that is the panic zone.'
      ],
      uses: [
        'Onboarding into a new team or codebase.',
        'Turning incidents and missed deadlines into team learning with after-action reviews.',
        'Agreeing one stretch goal per quarter with your manager, plus a mentor to ask.'
      ],
      interview: [
        { q: 'How do you learn a new domain quickly in a new job?', a: 'Take real tasks early, pair with experts and ask how they decide, keep a short learning log, review after each milestone and teach back what I learned in a demo or doc.' },
        { q: 'How would you run a review after a failed release?', a: 'A blame-free after-action review: what we expected, what happened, why, and one or two concrete changes with owners — then check later that they happened.' }
      ]
    },

    'learning-with-ai': {
      facts: [
        ['Tutor vs ghost-writer', 'learning needs effort from you: recalling, explaining, solving. A tool that does all of that for you removes the learning'],
        ['Evidence', 'a 2024 field study with high-school maths students (Bastani and colleagues) found that open chat access raised practice scores but lowered later exam scores; a tutor version that gave hints, not answers, largely avoided the harm'],
        ['Fluency illusion', 'reading a clear answer feels like understanding; only testing yourself shows what you can really do'],
        ['Hallucination', 'language models can produce fluent, confident text that is wrong, including made-up functions or sources'],
        ['Verify', 'run the code, check official documentation, a textbook or a trusted source']
      ],
      pitfalls: [
        'Asking for the full solution before trying the problem yourself.',
        'Copying an explanation without putting it into your own words.',
        'Trusting a citation or API without checking that it exists.',
        'Pasting confidential work data, customer data or passwords into a chat tool.',
        'Breaking exam or course rules on AI use.'
      ],
      uses: [
        '“Quiz me one question at a time” before an exam, then review the mistakes.',
        'Asking for a simpler explanation or another example when a textbook is not clear.',
        'Getting feedback on your own summary or code — then fixing it yourself.',
        'Generating practice problems; you solve them before looking at answers.'
      ],
      interview: [
        { q: 'How do you use AI tools to learn something new?', a: 'I try first, then ask for an explanation at my level or a quiz, close the chat and recall it myself, and verify facts and code against official sources.' },
        { q: 'What are the risks of using AI for learning?', a: 'Skipping the effort that builds memory, trusting wrong answers, and leaking confidential data. I keep the thinking on my side, verify, and follow the rules.' }
      ]
    }
  });
})();
