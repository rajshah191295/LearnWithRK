/* Emotional Intelligence track — Real world lessons (level 'pro'): leading with EQ, psychological safety,
 * building EQ habits (a 30-day plan).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`; a missing text throws).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names are fictional. General education, not clinical advice.
 * CSS: realworld.css (every class and id prefixed eq4-). */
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
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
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
  var avg = function (xs) { return sum(xs) / xs.length; };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for leads ---- */
  var FIG = '<svg class="eq4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="eq4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="eq4-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="eq4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="eq4-eye" cx="27" cy="18.5" r="1.8"/><circle class="eq4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="eq4-mo eq4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="eq4-mo eq4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="eq4-mo eq4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'eq4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'eq4-hap eq4-sad'); if (m) a.add(id, 'eq4-' + m); };
  /* a 1–5 mood score -> face */
  var face = function (v) { return v <= 2 ? 'sad' : v >= 4 ? 'hap' : null; };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'eq4-bub eq4-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var li = function (html, cls) { return '<div class="eq4-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. Leading with EQ ======================= */
  var elCode = [
    '# Why EQ matters more when you lead',
    '- People feel the leader’s mood first',
    '- Emotions spread in a team (emotional contagion)',
    '- Calm under pressure spreads; so does panic',
    '',
    '# Goleman’s six leadership styles',
    'Visionary · “Come with me” — a shared direction',
    'Coaching · “Try this” — grow people',
    'Affiliative · “People come first” — heal rifts',
    'Democratic · “What do you think?” — buy-in',
    'Pacesetting · “Do as I do, now” — use sparingly',
    'Commanding · “Do what I tell you” — crises only',
    '- Strong leaders switch style to fit the moment',
    '',
    '# Leading through a tough moment',
    '1. Regulate yourself first: pause, breathe',
    '2. Name what people may feel',
    '3. Share the facts — and what is still unknown',
    '4. Give a clear next step and an owner',
    '5. Follow up 1:1 with those most affected',
    '',
    '# Watch out',
    '✗ Empathy is not agreeing with everything',
    '✗ Hiding your mood rarely works — people read it',
    '✓ Be honest and steady, not falsely cheerful'
  ];
  var elAt = finder('eq-leadership', elCode);
  var EL_TEAM = [['Leo', 'developer'], ['Ana', 'designer'], ['Sam', 'tester'], ['Rin', 'developer']];
  var EL_X = [420, 515, 610, 705], EL_Y = 250;
  /* team mood scores (1–5) in each moment of the story */
  var EL_MOODS = { tense: [2, 2, 1, 3], calm: [4, 4, 3, 5], news: [2, 1, 2, 2], steady: [3, 4, 3, 4] };
  (function () {
    if (avg(EL_MOODS.tense) !== 2 || avg(EL_MOODS.calm) !== 4 || avg(EL_MOODS.news) !== 1.75 || avg(EL_MOODS.steady) !== 3.5) throw new Error('eq-leadership: mood data');
    Object.keys(EL_MOODS).forEach(function (k) { if (EL_MOODS[k].length !== EL_TEAM.length) throw new Error('eq-leadership: mood data'); });
  })();
  /* [name, phrase, best for, climate: 1 = usually lifts the team climate, 0 = use sparingly] */
  var EL_STYLES = [
    ['Visionary', '“Come with me”', 'a new direction is needed', 1],
    ['Coaching', '“Try this”', 'growing someone’s skills', 1],
    ['Affiliative', '“People come first”', 'healing rifts, rebuilding trust', 1],
    ['Democratic', '“What do you think?”', 'buy-in from the team', 1],
    ['Pacesetting', '“Do as I do, now”', 'a skilled team, short burst', 0],
    ['Commanding', '“Do what I tell you”', 'a real crisis, for minutes', 0]
  ];
  /* situation -> index of the style that fits */
  var EL_SIT = [['A new hire is unsure how to start', 1], ['Two teammates keep clashing', 2], ['Live outage — minutes count', 5]];
  if (EL_STYLES.filter(function (s) { return s[3]; }).length !== 4) throw new Error('eq-leadership: style data');
  var EL_STEPS = ['Regulate yourself: pause, breathe', 'Name what people may feel', 'Share facts — and unknowns', 'Clear next step + owner', 'Follow up 1:1'];
  var EL_ALL = ['e1-lead', 'e1-bl', 'e1-meter', 'e1-news', 'e1-ring', 'e1-chk', 'e1-warn', 'e1-moral']
    .concat(ids('e1-m', 4), ids('e1-s', 6), ids('e1-c', 3));
  var EL_TEAMV = 'e1-lead ' + ids('e1-m', 4).join(' ');
  var EL_TILES = ids('e1-s', 6).join(' ');
  var elMoods = function (a, key) {
    var v = EL_MOODS[key];
    v.forEach(function (s, k) { mood(a, 'e1-m' + k, face(s)); });
    var m = avg(v);
    a.text('e1-meter', '<span>team mood</span><i class="eq4-mbar"><i style="width:' + (m / 5 * 100) + '%"></i></i><b>' + m.toFixed(1) + ' / 5</b>');
    tone(a, 'e1-meter', m < 2.5 ? 'red' : m < 3.5 ? 'amber' : 'green');
  };
  var elLead = function (a, t, m) { tone(a, 'e1-lead', t); mood(a, 'e1-lead', m); };
  var elTiles = function (a, fit, on) {
    EL_STYLES.forEach(function (s, k) {
      tone(a, 'e1-s' + k, fit ? (s[3] ? 'green' : 'amber') : 'purple');
      if (fit) a.add('e1-s' + k, 'eq4-fit'); else a.rm('e1-s' + k, 'eq4-fit');
      a.rm('e1-s' + k, 'eq4-on eq4-dim');
      if (on) a.add('e1-s' + k, on.indexOf(k) >= 0 ? 'eq4-on' : 'eq4-dim');
    });
  };
  /* checklist: steps before `n` are done, steps in `cur` are happening now, the rest are still to come */
  var elChk = function (a, n, cur) {
    a.text('e1-chk', '<div class="hd">A tough moment, step by step</div>' + EL_STEPS.map(function (t, k) {
      return li('<b>' + (k + 1) + '.</b> ' + t, cur.indexOf(k) >= 0 ? 'eq4-cur' : k < n ? 'eq4-done' : 'eq4-off');
    }).join(''));
  };
  var elSend = function (a, label, cls) {
    range(4).forEach(function (k) { a.later(150 + k * 180, function () { a.send('e1-lead', 'e1-m' + k, label, cls); }); });
  };
  S.push({
    level: 'pro', id: 'eq-leadership', title: 'Leading with EQ', pillar: 'Leadership', file: 'leading-with-eq.md',
    tag: 'A leader’s mood spreads through the team — <b>manage it first</b>, then pick the style the moment needs.',
    code: elCode.join('\n'),
    html: fig('e1-lead', 90, EL_Y, 'Maya', 'team lead', 'purple eq4-mgr') +
      EL_TEAM.map(function (p, k) { return fig('e1-m' + k, EL_X[k], EL_Y, p[0], p[1], 'blue'); }).join('') +
      I('e1-ring', 72, EL_Y - 20, '<span>pause · breathe</span>', { w: 100, h: 100, cls: 'eq4-ring hidden' }) +
      bub('e1-bl', 30, 116, 340, 'bl', 'purple') +
      I('e1-meter', 420, 358, '', { w: 350, cls: 'eq4-meter hidden' }) +
      I('e1-news', 30, 18, '<b>News:</b> Project Atlas is cancelled today', { w: 380, cls: 'eq4-strip red hidden' }) +
      I('e1-chk', 420, 48, '', { w: 350, cls: 'card amber eq4-tight hidden' }) +
      I('e1-warn', 420, 48, '<div class="hd">Watch out</div>' +
        li('✗ Empathy ≠ agreeing with everything', 'eq4-no') +
        li('✗ Hiding your mood — people read it anyway', 'eq4-no') +
        li('✓ Honest and steady, not falsely cheerful', 'eq4-yes'), { w: 350, cls: 'card gray hidden' }) +
      EL_STYLES.map(function (s, k) {
        return I('e1-s' + k, 30 + (k % 3) * 250, 58 + Math.floor(k / 3) * 124,
          '<b>' + s[0] + '</b><span>' + s[1] + '</span><small>best for: ' + s[2] + '</small><em>' + (s[3] ? '↑ usually lifts the climate' : '! use sparingly') + '</em>',
          { w: 236, h: 112, cls: 'eq4-tile purple hidden' });
      }).join('') +
      EL_SIT.map(function (s, k) {
        return I('e1-c' + k, 30 + k * 250, 316, s[0] + ' <b>→ ' + EL_STYLES[s[1]][0] + '</b>', { w: 236, cls: 'eq4-sit hidden' });
      }).join('') +
      moral('e1-moral', 'Your mood is contagious — lead it on purpose'),
    steps: [
      { line: elAt('- People feel', '- Emotions spread'), say: 'A team watches its leader’s face first. When Maya snaps under pressure, the stress <b>spreads</b> to everyone.', run: function (a) {
        elLead(a, 'red', 'sad'); elMoods(a, 'tense');
        a.text('e1-bl', '“Why is this <b>still</b> broken? We have no time for this!”');
        tone(a, 'e1-bl', 'red');
        paint(a, EL_ALL, EL_TEAMV + ' e1-bl e1-meter');
        elSend(a, 'stress', 'bad');
      }, wait: 3800 },
      { line: elAt('- Calm under'), say: 'Same problem, calmer leader: Maya names it and invites help. The team mood <b>lifts</b> — calm spreads too.', run: function (a) {
        elLead(a, 'green', null); elMoods(a, 'calm');
        a.text('e1-bl', '“We have a problem. Let’s look at it together — what do we know so far?”');
        tone(a, 'e1-bl', 'green');
        paint(a, EL_ALL, EL_TEAMV + ' e1-bl e1-meter');
        elSend(a, 'calm', 'ok');
      }, wait: 3800 },
      { line: elAt('# Goleman’s six', 'Visionary', 'Coaching ·', 'Affiliative', 'Democratic', 'Pacesetting', 'Commanding'), say: 'Goleman describes <b>six leadership styles</b>. Each one has a typical phrase and a moment where it fits.', run: function (a) {
        elTiles(a, false, null);
        paint(a, EL_ALL, EL_TILES);
      }, wait: 4200 },
      { line: elAt('Pacesetting', 'Commanding'), say: 'In his research, the first four usually <b>lift</b> team climate. Pacesetting and commanding often <b>hurt</b> it if used for long.', run: function (a) {
        elTiles(a, true, null);
        paint(a, EL_ALL, EL_TILES);
      }, wait: 4200 },
      { line: elAt('- Strong leaders switch'), say: 'No single style is “right”. Read the moment, then <b>switch</b>: coach a new hire, heal a clash, command only in a real crisis.', run: function (a) {
        elTiles(a, true, EL_SIT.map(function (s) { return s[1]; }));
        paint(a, EL_ALL, EL_TILES + ' ' + ids('e1-c', 3).join(' '));
      }, wait: 4400 },
      { line: elAt('# Leading through', '1. Regulate'), say: 'Bad news arrives. Before she speaks, Maya <b>regulates herself</b>: a pause and a slow breath.', run: function (a) {
        elLead(a, 'amber', null); elMoods(a, 'news'); elChk(a, 0, [0]);
        paint(a, EL_ALL, EL_TEAMV + ' e1-news e1-ring e1-chk e1-meter');
      }, wait: 3800 },
      { line: elAt('2. Name', '3. Share'), say: 'Then she <b>names</b> what people may feel, and shares what is known — and what is not known yet.', run: function (a) {
        elLead(a, 'purple', null); elMoods(a, 'news'); elChk(a, 1, [1, 2]);
        a.text('e1-bl', '“I know this is disappointing, and some of you may be worried. <b>Known:</b> Atlas stops today. <b>Not yet known:</b> new projects — I’ll tell you by Friday.”');
        tone(a, 'e1-bl', 'purple');
        paint(a, EL_ALL, EL_TEAMV + ' e1-news e1-bl e1-chk e1-meter');
      }, wait: 4800 },
      { line: elAt('4. Give', '5. Follow up'), say: 'A clear <b>next step with an owner</b>, then short 1:1s with those most affected. The mood steadies.', run: function (a) {
        elLead(a, 'green', 'hap'); elMoods(a, 'steady'); elChk(a, 3, [3, 4]);
        a.text('e1-bl', '“Next step: Ana leads the hand-over plan by Wednesday. I’ll meet each of you 1:1 this week.”');
        tone(a, 'e1-bl', 'green');
        paint(a, EL_ALL, EL_TEAMV + ' e1-news e1-bl e1-chk e1-meter');
        a.later(300, function () { a.send('e1-lead', 'e1-m1', 'owner', 'ok'); });
        a.later(800, function () { a.send('e1-lead', 'e1-m3', '1:1', 'ok'); });
      }, wait: 4400 },
      { line: elAt('✗ Empathy', '✗ Hiding', '✓ Be honest'), say: 'Two traps: empathy is <b>not</b> agreeing with everything, and a hidden mood still leaks. Be honest and steady.', run: function (a) {
        elLead(a, 'green', 'hap'); elMoods(a, 'steady');
        paint(a, EL_ALL, EL_TEAMV + ' e1-warn e1-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Psychological safety ======================= */
  var psCode = [
    '# Psychological safety (Amy Edmondson)',
    'A shared belief: it is safe to take interpersonal risks here',
    '- Ask a question · admit a mistake · raise a concern',
    '- Silence is a warning sign, not peace',
    '',
    '# Safety × standards: four zones',
    'Low safety, low standards → apathy',
    'High safety, low standards → comfort',
    'Low safety, high standards → anxiety',
    'High safety, high standards → learning',
    '- Safety is not “being nice”; keep the bar high',
    '',
    '# What leaders do',
    '1. Frame work as learning: “we will hit problems”',
    '2. Admit your own gaps: “I may be missing something”',
    '3. Ask real questions — then listen',
    '4. Meet bad news with thanks, then fix it together',
    '',
    '# Signals to watch',
    '- Who speaks in meetings, and who never does?',
    '- How fast do mistakes and bad news surface?',
    '',
    '# Not a cure-all',
    '- Safe ≠ no conflict: disagree about ideas, respect people',
    '- Safe ≠ low standards: people are still accountable'
  ];
  var psAt = finder('psychological-safety', psCode);
  var PS_TEAM = ['Leo', 'Sam', 'Ana', 'Kai'];
  var PS_X = [360, 470, 580, 690], PS_Y = 260;
  /* what each person is thinking but not saying; [text, x, y, tail] — the tail sits above its owner */
  var PS_TH = [
    ['The Friday date looks too tight.', 356, 104, 'bl'],
    ['I broke the build last night…', 466, 176, 'bl'],
    ['What does the API limit mean for us?', 576, 98, 'bl'],
    ['We could reuse the old test suite.', 618, 176, 'br']
  ];
  /* zones: [key cls, name, line, col (0 low / 1 high standards), row (0 high / 1 low safety), tone] */
  var PS_Z = [
    ['comfort', 'high safety · low standards', 0, 0, 'blue'],
    ['learning', 'high safety · high standards', 1, 0, 'green'],
    ['apathy', 'low safety · low standards', 0, 1, 'gray'],
    ['anxiety', 'low safety · high standards', 1, 1, 'red']
  ];
  var PS_ZN = ['Comfort', 'Learning', 'Apathy', 'Anxiety'];
  var PS_MX = 240, PS_MY = 58, PS_CW = 220, PS_CH = 118;
  var psCell = function (k) { return { x: PS_MX + PS_Z[k][2] * PS_CW, y: PS_MY + PS_Z[k][3] * PS_CH }; };
  var psDot = function (k) { var c = psCell(k); return { x: c.x + PS_CW / 2 - 60, y: c.y + PS_CH - 36 }; };
  if (PS_Z[1][2] !== 1 || PS_Z[1][3] !== 0 || PS_Z[3][3] !== 1) throw new Error('psychological-safety: zone data');
  /* signals: airtime share in the weekly meeting (Nora + 4 people) and days until a problem is raised */
  var PS_AIR = { before: [70, 10, 5, 10, 5], after: [35, 20, 15, 15, 15] };
  var PS_DAYS = { before: 12, after: 2 };
  if (sum(PS_AIR.before) !== 100 || sum(PS_AIR.after) !== 100 || PS_AIR.before.length !== PS_TEAM.length + 1) throw new Error('psychological-safety: airtime data');
  var PS_TONES = ['purple', 'blue', 'green', 'amber', 'red'];
  var PS_ALL = ['e2-lead', 'e2-bl', 'e2-cnt', 'e2-def', 'e2-chips', 'e2-ay', 'e2-ayh', 'e2-ayl', 'e2-ax', 'e2-axl', 'e2-axh', 'e2-dot', 'e2-note',
    'e2-move', 'e2-bad', 'e2-sig', 'e2-sum', 'e2-moral'].concat(ids('e2-m', 4), ids('e2-t', 4), ids('e2-z', 4));
  var PS_MEET = 'e2-lead e2-cnt ' + ids('e2-m', 4).join(' ');
  var PS_MAT = 'e2-ay e2-ayh e2-ayl e2-ax e2-axl e2-axh ' + ids('e2-z', 4).join(' ');
  /* which thoughts are spoken out loud (others stay as unspoken thoughts) */
  var psSaid = function (a, said, showThoughts) {
    range(4).forEach(function (k) {
      if (said.indexOf(k) >= 0) a.add('e2-t' + k, 'eq4-said'); else a.rm('e2-t' + k, 'eq4-said');
      mood(a, 'e2-m' + k, said.indexOf(k) >= 0 ? 'hap' : 'sad');
    });
    a.text('e2-cnt', 'spoke up: ' + said.length + ' of ' + PS_TEAM.length);
    tone(a, 'e2-cnt', said.length === 0 ? 'red' : said.length < PS_TEAM.length ? 'amber' : 'green');
    return showThoughts ? ' ' + ids('e2-t', 4).join(' ') : '';
  };
  var psMove = function (a, n, text) { a.text('e2-move', '<b>' + n + '</b> ' + text); };
  var psZone = function (a, on) { range(4).forEach(function (k) { a.rm('e2-z' + k, 'eq4-on'); }); if (on >= 0) a.add('e2-z' + on, 'eq4-on'); };
  var psBars = function () {
    var bar = function (v) {
      return '<span class="eq4-bs">' + v.map(function (p, k) {
        return '<i class="' + PS_TONES[k] + '" style="width:' + p + '%">' + (p >= 10 ? p + '%' : '') + '</i>';
      }).join('') + '</span>';
    };
    return '<div class="hd">Signals · Nora’s weekly meeting</div>' +
      '<div class="eq4-cap">share of talking time</div>' +
      '<div class="eq4-leg">' + ['Nora'].concat(PS_TEAM).map(function (n, k) { return '<span class="' + PS_TONES[k] + '"><i></i>' + n + '</span>'; }).join('') + '</div>' +
      '<div class="eq4-bar"><span class="eq4-bn">before</span>' + bar(PS_AIR.before) + '<b>Nora ' + PS_AIR.before[0] + '%</b></div>' +
      '<div class="eq4-bar"><span class="eq4-bn">3 months later</span>' + bar(PS_AIR.after) + '<b>Nora ' + PS_AIR.after[0] + '%</b></div>' +
      '<div class="eq4-cap eq4-gap">days until a problem is raised</div>' +
      '<div class="eq4-days"><span class="red"><b>' + PS_DAYS.before + '</b> days · before</span><span class="green"><b>' + PS_DAYS.after + '</b> days · after</span></div>';
  };
  S.push({
    level: 'pro', id: 'psychological-safety', title: 'Psychological Safety in Teams', pillar: 'Teams', file: 'psychological-safety.md',
    tag: 'Teams learn fastest when it feels <b>safe to speak up</b> — and the bar stays high.',
    code: psCode.join('\n'),
    html: fig('e2-lead', 90, PS_Y, 'Nora', 'team lead', 'purple eq4-mgr') +
      PS_TEAM.map(function (n, k) { return fig('e2-m' + k, PS_X[k], PS_Y, n, '', 'blue'); }).join('') +
      PS_TH.map(function (t, k) { return I('e2-t' + k, t[1], t[2], t[0], { w: 140, cls: 'eq4-bub eq4-th eq4-' + t[3] + ' blue hidden' }); }).join('') +
      bub('e2-bl', 26, 116, 262, 'bl', 'purple') +
      I('e2-cnt', 400, 364, '', { w: 260, cls: 'eq4-tag red hidden' }) +
      I('e2-move', 26, 18, '', { w: 600, cls: 'eq4-strip purple hidden' }) +
      I('e2-def', 60, 18, '<b>Psychological safety</b><span>a shared belief that it is safe to take interpersonal risks here</span>', { w: 560, cls: 'eq4-strip green hidden' }) +
      I('e2-chips', 60, 96, '<span class="chip blue">? ask a question</span><span class="chip amber">! admit a mistake</span><span class="chip red">⚠ raise a concern</span>', { w: 560, cls: 'eq4-row hidden' }) +
      /* matrix */
      PS_Z.map(function (z, k) {
        var c = psCell(k);
        return I('e2-z' + k, c.x, c.y, '<b>' + PS_ZN[k] + '</b><small>' + z[1] + '</small>', { w: PS_CW - 6, h: PS_CH - 6, cls: 'eq4-zone ' + z[4] + ' hidden' });
      }).join('') +
      I('e2-ay', 40, PS_MY + PS_CH - 30, 'psychological<br>safety ↑', { w: 150, cls: 'eq4-ax hidden' }) +
      I('e2-ayh', 196, PS_MY + 48, 'high', { cls: 'eq4-axs hidden' }) +
      I('e2-ayl', 200, PS_MY + PS_CH + 48, 'low', { cls: 'eq4-axs hidden' }) +
      I('e2-ax', PS_MX, PS_MY + 2 * PS_CH + 26, 'standards & accountability →', { w: 2 * PS_CW, cls: 'eq4-ax eq4-c hidden' }) +
      I('e2-axl', PS_MX + PS_CW / 2 - 12, PS_MY + 2 * PS_CH + 4, 'low', { cls: 'eq4-axs hidden' }) +
      I('e2-axh', PS_MX + PS_CW * 1.5 - 14, PS_MY + 2 * PS_CH + 4, 'high', { cls: 'eq4-axs hidden' }) +
      I('e2-dot', psDot(3).x, psDot(3).y, '<i></i>Nora’s team', { w: 120, cls: 'eq4-dot hidden' }) +
      I('e2-note', 110, 346, 'Goal: keep the high bar, <b>add</b> safety — move up, not left.', { w: 580, cls: 'eq4-tag green hidden' }) +
      I('e2-bad', 300, 56, '✗ “Who did this?” → the next mistake gets hidden', { w: 400, cls: 'eq4-tag red hidden' }) +
      I('e2-sig', 40, 58, '', { w: 720, cls: 'card gray hidden' }) +
      I('e2-sum', 120, 70, '<div class="hd">Not a cure-all</div>' +
        li('<b>Safe ≠ no conflict:</b> disagree hard about ideas, stay respectful to people') +
        li('<b>Safe ≠ low standards:</b> deadlines and quality still matter') +
        li('<b>Safe ≠ instant:</b> trust builds slowly, through many small responses') +
        li('<b>One bad reaction</b> can undo months — and repair starts with owning it', 'eq4-no'), { w: 560, cls: 'card green hidden' }) +
      moral('e2-moral', 'Safe to speak up, high bar to meet — that is where teams learn'),
    steps: [
      { line: psAt('- Silence is'), say: 'Nora asks for questions and hears <b>silence</b>. But everyone is thinking something they are not saying.', run: function (a) {
        a.text('e2-bl', '“Any questions? No? Great — we ship on Friday.”');
        var th = psSaid(a, [], true);
        paint(a, PS_ALL, PS_MEET + ' e2-bl' + th);
      }, wait: 4200 },
      { line: psAt('# Psychological safety', 'A shared belief', '- Ask a question'), say: '<b>Psychological safety</b> (Amy Edmondson): a shared belief that it is safe to ask, admit a mistake or raise a concern here.', run: function (a) {
        psSaid(a, [], false);
        paint(a, PS_ALL, PS_MEET + ' e2-def e2-chips');
      }, wait: 4200 },
      { line: psAt('# Safety ×', 'Low safety, low', 'High safety, low', 'Low safety, high', 'High safety, high'), say: 'Safety is only half the picture. Put it against <b>standards</b> and you get four zones.', run: function (a) {
        psZone(a, -1);
        paint(a, PS_ALL, PS_MAT);
      }, wait: 4400 },
      { line: psAt('- Safety is not'), say: 'Nora’s team has a high bar but low safety: <b>anxiety</b>. The goal is the <b>learning zone</b> — same bar, more safety.', run: function (a) {
        psZone(a, 1);
        var s = psDot(3), e = psDot(1);
        a.move('e2-dot', s.x, s.y);
        paint(a, PS_ALL, PS_MAT + ' e2-dot e2-note');
        a.later(900, function () { a.move('e2-dot', e.x, e.y); });
      }, wait: 4200 },
      { line: psAt('1. Frame'), say: 'Move 1: <b>frame the work as learning</b>. Expecting problems out loud makes them easier to raise.', run: function (a) {
        psMove(a, '①', 'Frame work as learning');
        a.text('e2-bl', '“This release is new for all of us. We <b>will</b> hit problems — I need to hear them early.”');
        var th = psSaid(a, [0], true);
        paint(a, PS_ALL, PS_MEET + ' e2-move e2-bl' + th);
      }, wait: 4200 },
      { line: psAt('2. Admit', '3. Ask real'), say: 'Moves 2 and 3: <b>admit your own gaps</b>, then ask a real question — by name — and listen.', run: function (a) {
        psMove(a, '②③', 'Admit your gaps · ask real questions');
        a.text('e2-bl', '“I may be missing something. Ana, what worries you most about this?”');
        var th = psSaid(a, [0, 2, 3], true);
        paint(a, PS_ALL, PS_MEET + ' e2-move e2-bl' + th);
      }, wait: 4400 },
      { line: psAt('4. Meet bad news'), say: 'Move 4, the real test: Sam admits a mistake. Nora <b>thanks</b> him first, then they fix it together.', run: function (a) {
        psMove(a, '④', 'Meet bad news with thanks');
        a.text('e2-bl', '“Thank you for telling us fast. Let’s fix it together — then see how to prevent it.”');
        var th = psSaid(a, [0, 1, 2, 3], true);
        paint(a, PS_ALL, PS_MEET + ' e2-bl e2-bad' + th);
      }, wait: 4600 },
      { line: psAt('# Signals', '- Who speaks', '- How fast'), say: 'How do you know it works? Watch two <b>signals</b>: who talks in meetings, and how fast problems surface.', run: function (a) {
        a.text('e2-sig', psBars());
        paint(a, PS_ALL, 'e2-sig');
      }, wait: 4600 },
      { line: psAt('# Not a cure-all', '- Safe ≠ no conflict', '- Safe ≠ low'), say: 'Safety is <b>not</b> comfort: people still disagree about ideas and are still accountable for results.', run: function (a) {
        paint(a, PS_ALL, 'e2-sum e2-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Building EQ habits (30 days) ======================= */
  var hbCode = [
    '# Why habits, not just insight',
    '- Knowing about EQ ≠ doing it under stress',
    '- Small daily reps change your default reaction',
    '',
    '# The 30-day plan',
    'Week 1 · Notice: 3 emotion check-ins a day',
    'Week 2 · Pause: one breath before you reply',
    'Week 3 · Understand: one curious question a day',
    'Days 22–30 · Respond: a new response to one trigger',
    '',
    '# Daily emotion log (2 minutes)',
    '- Time · situation · emotion (name it) · intensity 1–10',
    '- What I did · what I’ll try next time',
    '',
    '# If–then plans (implementation intentions)',
    'If [trigger], then [new response]',
    'e.g. If a message makes me angry, then I wait 10 minutes',
    '',
    '# Track and review',
    '- Tick each day: most days, not perfect days',
    '- Weekly review: patterns, wins, one change',
    '- Ask someone you trust what they notice'
  ];
  var hbAt = finder('eq-habits', hbCode);
  /* the 30 days: [week label, focus, first day, last day] (1-based) */
  var HB_WEEKS = [
    ['Week 1', 'Notice', 1, 7, 'blue'],
    ['Week 2', 'Pause', 8, 14, 'green'],
    ['Week 3', 'Understand', 15, 21, 'amber'],
    ['Days 22–30', 'Respond', 22, 30, 'purple']
  ];
  var HB_MISS = [5, 11, 12, 19, 26, 27];   /* days skipped — and that is fine */
  var HB_DAYS = 30, HB_DONE = HB_DAYS - HB_MISS.length, HB_PCT = Math.round(100 * HB_DONE / HB_DAYS);
  if (HB_WEEKS[3][3] !== HB_DAYS || HB_DONE !== 24 || HB_PCT !== 80) throw new Error('eq-habits: calendar data');
  /* how strong the reaction to the same trigger (a critical message) felt, 1–10, logged 4 times a week */
  var HB_INT = [[8, 7, 8, 7], [7, 6, 7, 6], [6, 5, 6, 5], [5, 4, 5, 4]];
  var HB_AVG = HB_INT.map(avg);
  if (HB_AVG.join(',') !== '7.5,6.5,5.5,4.5') throw new Error('eq-habits: intensity data');
  /* one day of the emotion log: [time, situation, emotion, intensity, what I did, next time] */
  var HB_LOG = [
    ['09:40', 'stand-up: my plan was questioned', 'defensive', 7, 'argued back', 'ask “what is the concern?”'],
    ['13:15', 'lunch with the team', 'relaxed', 3, 'listened', 'keep doing it'],
    ['18:05', 'client email changes the scope', 'frustrated', 8, 'drafted a sharp reply, did not send', 'reply tomorrow morning']
  ];
  if (avg(HB_LOG.map(function (r) { return r[3]; })) !== 6) throw new Error('eq-habits: log data');
  var HB_ALL = ['e3-know', 'e3-cal', 'e3-side', 'e3-log', 'e3-trig', 'e3-pause', 'e3-resp', 'e3-cnt', 'e3-trend', 'e3-moral',
    'e3-w0', 'e3-w1', 'e3-w2'];
  /* calendar: active week (-1 none); weeks before `ticked` show done/missed marks */
  var hbCal = function (a, active, ticked) {
    HB_WEEKS.forEach(function (w, k) {
      if (k === active) a.add('e3-r' + k, 'eq4-act'); else a.rm('e3-r' + k, 'eq4-act');
    });
    for (var d = 1; d <= HB_DAYS; d++) {
      var wk = 0; while (d > HB_WEEKS[wk][3]) wk++;
      a.rm('e3-d' + d, 'eq4-tick eq4-miss');
      if (wk < ticked) a.add('e3-d' + d, HB_MISS.indexOf(d) >= 0 ? 'eq4-miss' : 'eq4-tick');
    }
  };
  /* paint + make sure wires that are not shown lose their 'drawn' state (drawn wins over hidden) */
  var hbPaint = function (a, on) {
    paint(a, HB_ALL, on);
    ['e3-w0', 'e3-w1', 'e3-w2'].forEach(function (w) { if ((' ' + on + ' ').indexOf(' ' + w + ' ') < 0) a.rm(w, 'drawn'); });
  };
  /* chain: trigger -> (pause) -> response */
  var hbChain = function (a, pause, resp, good) {
    a.text('e3-resp', resp);
    tone(a, 'e3-resp', good ? 'green' : 'red');
    if (pause) { a.draw('e3-w1 e3-w2'); a.rm('e3-w0', 'drawn'); } else { a.draw('e3-w0'); a.rm('e3-w1 e3-w2', 'drawn'); }
    return 'e3-trig e3-resp' + (pause ? ' e3-pause e3-w1 e3-w2' : ' e3-w0');
  };
  var HB_TRIG = '<small>trigger</small>a sharp message from a client';
  var hbTrend = function () {
    return '<div class="hd">Same trigger, by week</div>' + HB_AVG.map(function (v, k) {
      return '<div class="eq4-tr"><span>W' + (k + 1) + '</span><i class="' + HB_WEEKS[k][4] + '" style="width:' + (v * 10) + '%"></i><b>' + v.toFixed(1) + '</b></div>';
    }).join('') + '<div class="eq4-cap eq4-gap">felt intensity, 1–10</div>';
  };
  S.push({
    level: 'pro', id: 'eq-habits', title: 'Building EQ Habits (a 30-Day Plan)', pillar: 'Habits', file: 'eq-30-day-plan.md',
    tag: 'EQ grows through <b>small daily reps</b>: notice, pause, understand, respond — for 30 days.',
    code: hbCode.join('\n'),
    html: svg(
      wire('e3-w0', 'M 300 336 L 488 336') +
      wire('e3-w1', 'M 300 336 L 334 336') +
      wire('e3-w2', 'M 456 336 L 488 336')
    ) +
      I('e3-know', 110, 60, '<div class="hd">Knowing ≠ doing</div>' +
        li('You <b>know</b>: “stay calm, ask before reacting.”') +
        li('Under stress, the brain picks the <b>well-worn path</b>.', 'eq4-no') +
        li('Repetition builds a new path — one small rep at a time.', 'eq4-yes'), { w: 500, cls: 'card gray hidden' }) +
      I('e3-cal', 30, 58, '<div class="hd">30 days</div>' + HB_WEEKS.map(function (w, k) {
        var cells = '';
        for (var d = w[2]; d <= w[3]; d++) cells += '<i id="e3-d' + d + '">' + d + '</i>';
        return '<div id="e3-r' + k + '" class="eq4-wk ' + w[4] + '"><span class="eq4-wl"><b>' + w[0] + '</b><small>' + w[1] + '</small></span><span class="eq4-ds">' + cells + '</span></div>';
      }).join(''), { w: 490, cls: 'card gray eq4-cal hidden' }) +
      I('e3-side', 540, 58, '', { w: 232, cls: 'card gray hidden' }) +
      I('e3-log', 30, 58, '<div class="hd">Emotion log · Tuesday</div>' +
        '<div class="eq4-lg eq4-lgh"><span>time</span><span>situation</span><span>emotion</span><span>1–10</span><span>what I did</span><span>next time</span></div>' +
        HB_LOG.map(function (r) {
          return '<div class="eq4-lg"><span>' + r[0] + '</span><span>' + r[1] + '</span><span><b>' + r[2] + '</b></span><span class="eq4-n">' + r[3] + '</span><span>' + r[4] + '</span><span>' + r[5] + '</span></div>';
        }).join('') +
        '<div class="eq4-cap eq4-gap">average intensity today: ' + avg(HB_LOG.map(function (r) { return r[3]; })).toFixed(1) + ' · two minutes, every evening</div>', { w: 740, cls: 'card blue hidden' }) +
      I('e3-trig', 90, 312, HB_TRIG, { w: 210, cls: 'eq4-box amber hidden' }) +
      I('e3-pause', 334, 312, '<small>pause</small>one slow breath', { w: 122, cls: 'eq4-box green hidden' }) +
      I('e3-resp', 488, 312, '', { w: 232, cls: 'eq4-box red hidden' }) +
      I('e3-cnt', 30, 316, '', { w: 490, cls: 'eq4-tag green hidden' }) +
      I('e3-trend', 540, 58, '', { w: 232, cls: 'card purple hidden' }) +
      moral('e3-moral', 'Not perfect days — most days. That is how habits stick'),
    steps: [
      { line: hbAt('- Knowing about EQ'), say: 'Most of us <b>know</b> what a calm reply looks like. Under stress, the old reaction still wins.', run: function (a) {
        var ch = hbChain(a, false, '<small>old habit</small>fire back an angry reply', false);
        hbPaint(a, 'e3-know ' + ch);
      }, wait: 4200 },
      { line: hbAt('- Small daily reps', '# The 30-day plan'), say: 'So we train it like a skill: <b>30 days</b>, one small focus each week.', run: function (a) {
        hbCal(a, -1, 0);
        a.text('e3-side', '<div class="hd">The plan</div>' + HB_WEEKS.map(function (w) {
          return li('<b>' + w[1] + '</b> · ' + w[0]);
        }).join('') + '<div class="eq4-cap eq4-gap">~5 minutes a day</div>');
        hbPaint(a, 'e3-cal e3-side');
      }, wait: 4000 },
      { line: hbAt('Week 1'), say: 'Week 1, <b>notice</b>: three short check-ins a day. “What am I feeling, and how strong is it?”', run: function (a) {
        hbCal(a, 0, 0);
        a.text('e3-side', '<div class="hd">Week 1 · Notice</div>' +
          '<div class="eq4-row eq4-l"><span class="chip blue">10:00</span><span class="chip blue">14:00</span><span class="chip blue">18:00</span></div>' +
          li('What am I feeling? <b>Name it</b>.') + li('How strong? <b>1–10</b>.') + li('Just notice — no fixing yet.'));
        hbPaint(a, 'e3-cal e3-side');
      }, wait: 4200 },
      { line: hbAt('- Time · situation', '- What I did'), say: 'An evening <b>emotion log</b> takes two minutes. Patterns appear fast: the same triggers keep coming back.', run: function (a) {
        hbPaint(a, 'e3-log');
      }, wait: 4800 },
      { line: hbAt('Week 2'), say: 'Week 2, <b>pause</b>: one slow breath between the trigger and your reply. That gap is where choice lives.', run: function (a) {
        hbCal(a, 1, 1);
        a.text('e3-side', '<div class="hd">Week 2 · Pause</div>' + li('Trigger → <b>one breath</b> → reply.') + li('Hard message? Draft now, send later.'));
        var ch = hbChain(a, true, '<small>reply</small>a calmer, shorter reply', true);
        hbPaint(a, 'e3-cal e3-side ' + ch);
      }, wait: 4400 },
      { line: hbAt('Week 3'), say: 'Week 3, <b>understand</b>: one curious question a day — about your feeling or the other person’s.', run: function (a) {
        hbCal(a, 2, 2);
        a.text('e3-side', '<div class="hd">Week 3 · Understand</div>' +
          li('“What need of mine is not met here?”') + li('“What might they be under pressure from?”') + li('“What is the concern behind this?”'));
        hbPaint(a, 'e3-cal e3-side');
      }, wait: 4400 },
      { line: hbAt('Days 22–30', 'If [trigger]', 'e.g. If a message'), say: 'Days 22–30, <b>respond</b>: pick one trigger and write an <b>if–then plan</b> for it. Then rehearse it.', run: function (a) {
        hbCal(a, 3, 3);
        a.text('e3-side', '<div class="hd">If–then plan</div>' +
          li('<b>If</b> a message makes me angry,') + li('<b>then</b> I wait 10 minutes and ask one question first.', 'eq4-yes'));
        var ch = hbChain(a, true, '<small>new response</small>wait 10 min, then ask one question', true);
        hbPaint(a, 'e3-cal e3-side ' + ch);
      }, wait: 4600 },
      { line: hbAt('- Tick each day'), say: 'Tick each day. <b>' + HB_DONE + ' of ' + HB_DAYS + '</b> days is a win — and the same trigger now feels much less strong.', run: function (a) {
        hbCal(a, -1, 4);
        a.text('e3-cnt', '✓ ' + HB_DONE + ' / ' + HB_DAYS + ' days · ' + HB_PCT + '% — most days, not perfect days');
        a.text('e3-trend', hbTrend());
        hbPaint(a, 'e3-cal e3-cnt e3-trend');
      }, wait: 4600 },
      { line: hbAt('- Weekly review', '- Ask someone'), say: 'Each week, a short <b>review</b>: what patterns, what worked, one change. And ask someone you trust what they notice.', run: function (a) {
        hbCal(a, -1, 4);
        a.text('e3-side', '<div class="hd">Weekly review · 10 min</div>' +
          li('<b>Patterns:</b> which triggers came back?') + li('<b>Wins:</b> where did I pause?') + li('<b>One change</b> for next week') +
          li('Ask a trusted colleague: “What do you notice?”', 'eq4-yes'));
        hbPaint(a, 'e3-cal e3-side e3-moral');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'eq-leadership': {
      facts: [
        ['Emotional contagion', 'people tend to pick up the moods of those around them — and a leader’s mood is watched most closely'],
        ['Six styles (Goleman)', 'visionary, coaching, affiliative, democratic, pacesetting, commanding — from his research on leaders and team climate'],
        ['Climate', 'how it feels to work in a team: clarity, standards, recognition, commitment; style choices shape it'],
        ['Switching', 'leaders who can use several styles, and pick by situation, tend to get better results than one-style leaders'],
        ['Self-regulation first', 'a short pause before responding to bad news lets you choose a style instead of reacting']
      ],
      pitfalls: [
        'Using commanding or pacesetting as the default “because it is faster”.',
        'Pretending everything is fine — people sense the gap and trust drops.',
        'Confusing empathy with agreement, and avoiding necessary decisions.',
        'Sharing bad news in a group, then never following up one-to-one.'
      ],
      uses: [
        'Before a hard announcement, write down: what people may feel, what is known, what is unknown, the next step.',
        'At the end of a week, ask: which style did I use most, and did it fit?',
        'In a crisis, be directive for minutes — then switch back to explaining and involving people.'
      ],
      interview: [
        { q: 'Tell me about a time you had to share bad news with your team.', a: 'Describe pausing first, naming the feelings, separating known from unknown, giving a clear next step with an owner, and following up 1:1.' },
        { q: 'Which leadership style do you use most, and when do you change it?', a: 'Name your default honestly (e.g. democratic), give one example where you switched (coaching a new hire, commanding in an outage), and what you learned.' }
      ]
    },

    'psychological-safety': {
      facts: [
        ['Definition', 'Amy Edmondson: a shared belief held by team members that the team is safe for interpersonal risk-taking'],
        ['Four zones', 'safety × standards: apathy, comfort, anxiety, learning — the aim is high on both'],
        ['Team research', 'large studies of teams (for example Google’s “Project Aristotle”) found psychological safety among the strongest signs of effective teams'],
        ['Leader moves', 'frame the work as learning, show your own fallibility, ask real questions, respond productively'],
        ['Built slowly', 'safety grows from many small reactions; one harsh one can set it back']
      ],
      pitfalls: [
        'Thinking safety means “being nice” or avoiding disagreement.',
        'Asking “any questions?” to a silent room and taking silence as agreement.',
        'Thanking people for raising problems — then quietly punishing them later.',
        'Lowering standards to make people comfortable.'
      ],
      uses: [
        'Open a project kickoff with: “We will hit problems; here is how to raise them.”',
        'In meetings, ask named, specific questions: “Ana, what would worry you about this?”',
        'Run blameless post-incident reviews: what happened, why, what we change.'
      ],
      interview: [
        { q: 'How would you know if your team lacks psychological safety?', a: 'Few people speak in meetings, bad news arrives late, mistakes are hidden, questions are rare, and only the leader’s ideas move forward.' },
        { q: 'Someone tells you they made a costly mistake. What do you do?', a: 'Thank them for raising it quickly, focus on fixing it together, then run a blameless review on how to prevent it — no blame in public.' }
      ]
    },

    'eq-habits': {
      facts: [
        ['Habits', 'repeated behaviour in a stable context gradually becomes more automatic'],
        ['Affect labelling', 'putting a feeling into words (“I feel frustrated”) is linked to lower emotional intensity'],
        ['Implementation intentions', 'if–then plans (studied by Gollwitzer and others) make it more likely you act as planned when the trigger happens'],
        ['Time to form', 'studies suggest habits take weeks to months to form, and vary a lot by person and habit — 30 days is a start, not a finish line'],
        ['Missed days', 'missing an occasional day does not seem to undo a habit; giving up after a miss does']
      ],
      pitfalls: [
        'Trying to change everything at once instead of one small focus per week.',
        'Turning the emotion log into a long diary that you stop after three days.',
        'Judging feelings as “bad” instead of naming and noticing them.',
        'Quitting after a missed day — aim for most days.'
      ],
      uses: [
        'Set three phone reminders for emotion check-ins during week 1.',
        'Write one if–then plan for your most common work trigger and put it where you will see it.',
        'Book a 10-minute weekly review in your calendar.'
      ],
      interview: [
        { q: 'How have you worked on your emotional intelligence?', a: 'Give a concrete practice: an emotion log, a pause habit, an if–then plan for a trigger — and one result you noticed.' },
        { q: 'What do you do when something at work makes you angry?', a: 'Notice and name it, pause before replying (draft, don’t send), get curious about the other side, then respond with the facts and a clear request.' }
      ]
    }
  });
})();
