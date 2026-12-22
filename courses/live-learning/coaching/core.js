/* Coaching & Mentoring track — Foundations (level 'core'): coaching vs mentoring vs managing,
 * the GROW model, powerful questions.
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing, so notes
 * and steps cannot drift apart). People are simple schematic SVG figures with fictional names.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest,
 * texts / moods / tones are set every time), so a deep link or fast-forward lands on the same
 * picture as live playback. Numbers on stage come from fixed data with checks that throw.
 * CSS: core.css (every class and id prefixed co1-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for managers ---- */
  var FIG = '<svg class="co1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="co1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="co1-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="co1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="co1-eye" cx="27" cy="18.5" r="1.8"/><circle class="co1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="co1-mo co1-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="co1-mo co1-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="co1-mo co1-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'co1-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'co1-hap co1-sad'); if (m) a.add(id, 'co1-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'co1-bub co1-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Coaching vs Mentoring vs Managing ======================= */
  var cmCode = [
    '# Three ways to help someone grow',
    'Same problem, three different hats',
    '',
    '# Managing · tell',
    '- Sets goals, gives direction, owns results',
    '- “Cut it to 10 slides by Friday.”',
    '',
    '# Mentoring · share',
    '- Shares own experience, advice and contacts',
    '- “When I had this, I…” · often long-term',
    '',
    '# Coaching · ask',
    '- Asks questions; the answer is theirs',
    '- “What do you think is making it long?”',
    '- Builds awareness and ownership (John Whitmore)',
    '',
    '# The push–pull spectrum (Myles Downey)',
    '- Push: instruct, advise, share',
    '- Pull: ask, reflect, listen',
    '',
    '# Pick the hat for the moment',
    '- Urgent, or new to the task → tell',
    '- Wants your path or contacts → mentor',
    '- Capable but stuck → coach',
    '- Say which hat you are wearing'
  ];
  var cmAt = finder(cmCode, 'coaching-vs-mentoring');
  /* share of the conversation spoken by the helper (the rest is Sam), in % */
  var CM_TALK = [['Dana', 'tell', 80, 'amber'], ['Omar', 'share', 60, 'purple'], ['Lin', 'ask', 20, 'green']];
  (function () {
    var ok = CM_TALK.every(function (r) { return r[2] > 0 && r[2] < 100; }) &&
      CM_TALK[0][2] > CM_TALK[1][2] && CM_TALK[1][2] > CM_TALK[2][2] && CM_TALK[2][2] < 50;
    if (!ok) throw new Error('coaching-vs-mentoring: talk data');
  })();
  /* push–pull spectrum: 5 ticks, each helper sits on one tick */
  var CM_TICKS = ['instruct', 'advise', 'share', 'ask', 'listen'];
  var CM_POS = [0, 2, 3];
  if (CM_POS.some(function (p) { return p < 0 || p >= CM_TICKS.length; })) throw new Error('coaching-vs-mentoring: spectrum data');
  /* situation -> hat (index into CM_TALK) */
  var CM_SIT = [['The client demo is in one hour and the server is down', 0], ['Wants to grow into a tech lead role one day', 1], ['Capable, but stuck choosing between two designs', 2]];
  var CM_HAT = ['tell', 'mentor', 'coach'];

  var cmTalkRow = function (k) {
    var r = CM_TALK[k];
    return '<div class="co1-trow" id="co1-a-t' + k + '"><span>' + r[0] + ' · ' + r[1] + '</span>' +
      '<div class="co1-stack"><i class="' + r[3] + '" style="width:' + r[2] + '%">' + r[2] + '%</i>' +
      '<i class="blue" style="width:' + (100 - r[2]) + '%">' + (100 - r[2]) + '%</i></div></div>';
  };
  var cmSpec = function () {
    return '<div class="hd">push ↔ pull</div>' +
      '<div class="co1-spec"><div class="co1-sbar"></div><div class="co1-ticks">' +
      CM_TICKS.map(function (t, k) {
        var who = CM_POS.map(function (p, j) { return p === k ? '<b class="' + CM_TALK[j][3] + '">' + CM_TALK[j][0] + '</b>' : ''; }).join('');
        return '<div class="co1-tick"><div class="co1-who">' + who + '</div><i></i><span>' + t + '</span></div>';
      }).join('') + '</div></div>' +
      '<div class="co1-ends"><span>◀ push: you give the answer</span><span>pull: they find it ▶</span></div>';
  };
  var CM_ALL = ['co1-a-prob', 'co1-a-sam', 'co1-a-dana', 'co1-a-omar', 'co1-a-lin', 'co1-a-bs', 'co1-a-bd', 'co1-a-bo', 'co1-a-bl',
    'co1-a-talk', 'co1-a-grid', 'co1-a-spec', 'co1-a-sit', 'co1-a-moral'];
  var CM_BASE = 'co1-a-prob co1-a-sam co1-a-dana co1-a-omar co1-a-lin';
  var cmRows = function (a, n, hi) {
    range(CM_TALK.length).forEach(function (k) {
      if (k < n) a.rm('co1-a-t' + k, 'co1-off'); else a.add('co1-a-t' + k, 'co1-off');
      if (k === hi) a.add('co1-a-t' + k, 'co1-hi'); else a.rm('co1-a-t' + k, 'co1-hi');
    });
  };
  var cmFocus = function (a, k) {
    var f = ['co1-a-dana', 'co1-a-omar', 'co1-a-lin'];
    f.forEach(function (id, j) { if (k < 0 || j === k) a.rm(id, 'co1-dim'); else a.add(id, 'co1-dim'); });
  };
  var cmSam = function (a, html, m) { a.text('co1-a-bs', html); mood(a, 'co1-a-sam', m); };

  S.push({
    level: 'core', id: 'coaching-vs-mentoring', title: 'Coaching vs Mentoring vs Managing', pillar: 'Roles', file: 'three-hats.md',
    tag: 'Same problem, three hats: a manager <b>tells</b>, a mentor <b>shares</b>, a coach <b>asks</b>.',
    code: cmCode.join('\n'),
    html:
      I('co1-a-prob', 20, 46, '<div class="hd">Sam’s problem</div><div class="co1-p">My client demos keep running <b>15 minutes</b> over time.</div>', { w: 290, cls: 'card blue hidden' }) +
      fig('co1-a-sam', 70, 292, 'Sam', 'developer', 'blue') +
      fig('co1-a-dana', 330, 292, 'Dana', 'manager', 'amber co1-mgr') +
      fig('co1-a-omar', 500, 292, 'Omar', 'mentor', 'purple') +
      fig('co1-a-lin', 670, 292, 'Lin', 'coach', 'green') +
      bub('co1-a-bs', 50, 204, 240, 'bl', 'blue') +
      bub('co1-a-bd', 300, 206, 200, 'bl', 'amber') +
      bub('co1-a-bo', 476, 206, 220, 'bl', 'purple') +
      bub('co1-a-bl', 550, 206, 210, 'br', 'green') +
      I('co1-a-talk', 330, 46, '<div class="hd">who does the talking? <span class="co1-key"><i class="blue"></i>Sam’s share</span></div>' + range(CM_TALK.length).map(cmTalkRow).join(''), { w: 450, cls: 'card gray hidden' }) +
      I('co1-a-grid', 330, 46, '<div class="co1-grid">' +
        '<span></span><b class="amber">manage</b><b class="purple">mentor</b><b class="green">coach</b>' +
        '<em>who has the answer?</em><span>manager</span><span>mentor</span><span class="co1-y">Sam</span>' +
        '<em>focus</em><span>the work</span><span>career, know-how</span><span>Sam’s thinking</span>' +
        '<em>time frame</em><span>today, ongoing</span><span>months, years</span><span>a few sessions</span>' +
        '<em>main move</em><span>tell</span><span>share</span><span>ask</span></div>', { w: 450, cls: 'card gray hidden' }) +
      I('co1-a-spec', 330, 46, cmSpec(), { w: 450, cls: 'card gray hidden' }) +
      I('co1-a-sit', 330, 46, '<div class="hd">which hat?</div>' + CM_SIT.map(function (s) {
        var t = CM_TALK[s[1]][3];
        return '<div class="co1-srow"><span>' + s[0] + '</span><b class="chip ' + t + '">' + CM_HAT[s[1]] + '</b></div>';
      }).join(''), { w: 450, cls: 'card gray hidden' }) +
      moral('co1-a-moral', 'Ask first, tell when you must, and say which hat you are wearing'),
    steps: [
      { line: cmAt('# Three ways', 'Same problem'), say: 'Sam has a problem: client demos keep running <b>15 minutes</b> over. Three people could help, each in a different way.', run: function (a) {
        cmSam(a, 'My demos keep running long. Any help?', 'sad'); cmFocus(a, -1);
        paint(a, CM_ALL, CM_BASE + ' co1-a-bs');
      }, wait: 3400 },
      { line: cmAt('# Managing', '- Sets goals', '- “Cut it'), say: 'Dana, the <b>manager</b>, tells: a clear instruction and a deadline. Fast, and Dana owns the solution.', run: function (a) {
        cmSam(a, 'OK…', null); cmFocus(a, 0); cmRows(a, 1, -1);
        a.text('co1-a-bd', 'Cut it to <b>10 slides</b> and rehearse by Friday.');
        paint(a, CM_ALL, CM_BASE + ' co1-a-bs co1-a-bd co1-a-talk');
      }, wait: 3600 },
      { line: cmAt('# Mentoring', '- Shares own', '- “When I had'), say: 'Omar, a <b>mentor</b>, shares his own experience: what worked for him, and who to talk to.', run: function (a) {
        cmSam(a, 'That’s useful, thanks.', null); cmFocus(a, 1); cmRows(a, 2, -1);
        a.text('co1-a-bo', 'When I had this, I timed each part. Here are my notes.');
        paint(a, CM_ALL, CM_BASE + ' co1-a-bs co1-a-bo co1-a-talk');
      }, wait: 3600 },
      { line: cmAt('# Coaching', '- Asks questions', '- “What do you think'), say: 'Lin, a <b>coach</b>, asks a question and waits. Sam does most of the talking and thinking.', run: function (a) {
        cmSam(a, 'Hmm… I show <b>every</b> feature. They only care about three.', null); cmFocus(a, 2); cmRows(a, 3, -1);
        a.text('co1-a-bl', 'What do you think is making it run long?');
        paint(a, CM_ALL, CM_BASE + ' co1-a-bs co1-a-bl co1-a-talk');
      }, wait: 3800 },
      { line: cmAt('- Builds awareness'), say: 'Sam found the answer, so Sam <b>owns</b> it. Coaching builds awareness and responsibility, not dependence.', run: function (a) {
        cmSam(a, 'I’ll demo just those three, and stop at 30 minutes.', 'hap'); cmFocus(a, 2); cmRows(a, 3, 2);
        a.text('co1-a-bl', 'Great. What will you try first?');
        paint(a, CM_ALL, CM_BASE + ' co1-a-bs co1-a-bl co1-a-talk');
      }, wait: 3800 },
      { line: cmAt('# Managing', '# Mentoring', '# Coaching'), say: 'Side by side: who holds the answer, what the focus is, and how long the relationship lasts.', run: function (a) {
        mood(a, 'co1-a-sam', null); cmFocus(a, -1);
        paint(a, CM_ALL, CM_BASE + ' co1-a-grid');
      }, wait: 4000 },
      { line: cmAt('# The push–pull', '- Push:', '- Pull:'), say: 'Think of a <b>spectrum</b>: push (you give the answer) to pull (they find it). All three hats are useful.', run: function (a) {
        mood(a, 'co1-a-sam', null); cmFocus(a, -1);
        paint(a, CM_ALL, CM_BASE + ' co1-a-spec');
      }, wait: 3800 },
      { line: cmAt('- Urgent, or new', '- Wants your path', '- Capable but stuck'), say: 'Pick the hat for the moment: <b>tell</b> in a crisis, <b>mentor</b> for a career path, <b>coach</b> when they are able but stuck.', run: function (a) {
        mood(a, 'co1-a-sam', null); cmFocus(a, -1);
        paint(a, CM_ALL, CM_BASE + ' co1-a-sit');
      }, wait: 4200 },
      { line: cmAt('- Say which hat'), say: 'You can switch hats in one conversation. Just <b>say so</b>, and ask first.', run: function (a) {
        cmSam(a, 'Yes, please!', 'hap'); cmFocus(a, 2);
        a.text('co1-a-bl', 'Can I switch to my <b>mentor</b> hat and share what worked for me?');
        paint(a, CM_ALL, CM_BASE + ' co1-a-bs co1-a-bl');
      }, wait: 3600 },
      { say: 'Ask first, tell when you must, and <b>say which hat</b> you are wearing.', run: function (a) {
        mood(a, 'co1-a-sam', 'hap'); cmFocus(a, -1);
        paint(a, CM_ALL, CM_BASE + ' co1-a-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. The GROW model ======================= */
  var grCode = [
    '# The GROW model',
    'Four stages for one coaching conversation',
    '(John Whitmore, Graham Alexander, 1980s)',
    '',
    '# G · Goal',
    '- “What would you like to be different?”',
    '- Specific, measurable, theirs',
    '',
    '# R · Reality',
    '- “Where are you now, 0–10?”',
    '- “What have you tried so far?”',
    '- Facts, not judgments',
    '',
    '# O · Options',
    '- “What could you do? What else?”',
    '- Collect ideas first; don’t judge yet',
    '- “Which one appeals most?”',
    '',
    '# W · Will (way forward)',
    '- “What will you do, and by when?”',
    '- “How committed are you, 0–10?”',
    '- Below 7? “What would make it higher?”',
    '',
    '# Tips',
    '- Not a straight line: loop back when needed',
    '- You ask; they decide'
  ];
  var grAt = finder(grCode, 'grow-model');
  var GR_T = [['G', 'Goal', 'What do you want?', 'blue'], ['R', 'Reality', 'Where are you now?', 'amber'], ['O', 'Options', 'What could you do?', 'purple'], ['W', 'Will', 'What will you do?', 'green']];
  var GR_NOW = 4, GR_GOAL = 7, GR_GAP = GR_GOAL - GR_NOW;
  /* Aiko's options and how much each appeals to her (0–10) */
  var GR_OPT = [['Short agenda with a time for each item', 8], ['Ask a colleague to keep time', 6], ['Practise the opening with a friend', 7], ['Watch how another lead runs theirs', 5]];
  var GR_PICK = 0;
  GR_OPT.forEach(function (o, k) { if (o[1] > GR_OPT[GR_PICK][1]) GR_PICK = k; });
  var GR_COMMIT = 8, GR_BAR = 7;
  if (GR_GAP !== 3 || GR_PICK !== 0 || GR_OPT.length !== 4 || GR_COMMIT < GR_BAR || GR_COMMIT > 10) throw new Error('grow-model: data');

  var grScale = function () {
    return '<div class="co1-scale">' + range(11).map(function (n) {
      var c = n === GR_NOW ? ' co1-now' : n === GR_GOAL ? ' co1-goal' : n > GR_NOW && n < GR_GOAL ? ' co1-gap' : '';
      return '<i class="' + c + '">' + n + '</i>';
    }).join('') + '</div>' +
      '<div class="co1-legend"><span class="amber"><i></i>now ' + GR_NOW + '</span><span class="blue"><i></i>goal ' + GR_GOAL + '</span>' +
      '<span>gap = ' + GR_GOAL + ' − ' + GR_NOW + ' = <b>' + GR_GAP + '</b></span></div>';
  };
  var grOpts = function (pick) {
    return '<div class="hd">Options · appeal 0–10</div>' + GR_OPT.map(function (o, k) {
      var c = pick ? (k === GR_PICK ? ' co1-pick' : ' co1-dimr') : '';
      return '<div class="co1-orow' + c + '"><span>' + o[0] + '</span><div class="co1-dots">' +
        range(10).map(function (d) { return '<i' + (d < o[1] ? ' class="on"' : '') + '></i>'; }).join('') + '</div><b>' + o[1] + '</b></div>';
    }).join('');
  };
  var grMeter = function () {
    return '<div class="co1-meter">' + range(10).map(function (d) {
      return '<i class="' + (d < GR_COMMIT ? 'on' : '') + (d === GR_BAR - 1 ? ' co1-bar7' : '') + '"></i>';
    }).join('') + '</div>' +
      '<div class="co1-legend"><span class="green"><i></i>commitment ' + GR_COMMIT + '/10</span><span>line at ' + GR_BAR + '</span></div>';
  };
  var GR_PANEL = {
    goal: '<div class="hd">Goal</div><div class="co1-goalbox">Run the weekly team meeting calmly, with everyone joining in: confidence <b>' + GR_GOAL + '/10</b> by 31 March.</div>' +
      '<div class="co1-chips"><span class="chip green">✓ specific</span><span class="chip green">✓ measurable</span><span class="chip green">✓ hers</span></div>',
    real: '<div class="hd">Reality · confidence today</div>' + grScale(),
    facts: '<div class="hd">Reality · confidence today</div>' + grScale() +
      '<div class="co1-li">Loses the thread when two people argue</div><div class="co1-li">Tried: longer agendas (did not help)</div>',
    opts: grOpts(false),
    pick: grOpts(true),
    will: '<div class="hd">Will · the plan</div>' +
      '<div class="co1-plan"><em>what</em><span>Send a 3-item agenda with times</span>' +
      '<em>when</em><span>Every Monday, starting next week</span>' +
      '<em>support</em><span>Ken keeps time in the meeting</span>' +
      '<em>if stuck</em><span>“Let’s park that and come back to it”</span></div>',
    commit: '<div class="hd">Will · how committed, 0–10?</div>' + grMeter() +
      '<div class="co1-li">Below ' + GR_BAR + '? Ask “What would make it higher?” and shrink the step.</div>',
    loop: '<div class="hd">Tips</div><div class="co1-li">GROW is a <b>loop</b>, not a straight line: new facts → back to Reality; a new wish → back to Goal.</div>' +
      '<div class="co1-li">You ask; <b>Aiko decides</b>. Your idea is only an option if she picks it.</div>'
  };
  var GR_ALL = ['co1-b-lin', 'co1-b-aiko', 'co1-b-bl', 'co1-b-ba', 'co1-b-pan', 'co1-b-moral'].concat(ids('co1-b-g', 4));
  var GR_BASE = 'co1-b-lin co1-b-aiko ' + ids('co1-b-g', 4).join(' ');
  var grTile = function (a, k) {
    range(4).forEach(function (j) {
      a.rm('co1-b-g' + j, 'co1-on co1-dim');
      if (k === -2) a.add('co1-b-g' + j, 'co1-on');
      else if (k >= 0) a.add('co1-b-g' + j, j === k ? 'co1-on' : 'co1-dim');
    });
  };
  var grStep = function (a, k, panel, lin, aiko, m, loop) {
    grTile(a, k);
    a.text('co1-b-bl', lin); a.text('co1-b-ba', aiko);
    mood(a, 'co1-b-aiko', m);
    if (panel) a.text('co1-b-pan', GR_PANEL[panel]);
    paint(a, GR_ALL, GR_BASE + ' co1-b-bl co1-b-ba' + (panel ? ' co1-b-pan' : ''));
    if (loop) a.draw('co1-b-w0 co1-b-w1'); else a.rm('co1-b-w0 co1-b-w1', 'drawn');
  };

  S.push({
    level: 'core', id: 'grow-model', title: 'The GROW Model', pillar: 'Framework', file: 'grow-session.md',
    tag: '<b>Goal, Reality, Options, Will</b>: four stages that turn a worry into a plan the person owns.',
    code: grCode.join('\n'),
    html:
      GR_T.map(function (t, k) {
        return I('co1-b-g' + k, 20 + k * 195, 46, '<b>' + t[0] + '</b><span>' + t[1] + '</span><small>' + t[2] + '</small>', { w: 180, h: 66, cls: 'co1-tile ' + t[3] + ' hidden' });
      }).join('') +
      svg(wire('co1-b-w0', 'M 500 46 C 480 18, 330 18, 310 46', { cls: 'co1-arc' }) +
        wire('co1-b-w1', 'M 305 46 C 285 22, 135 22, 115 46', { cls: 'co1-arc' })) +
      fig('co1-b-lin', 40, 292, 'Lin', 'coach', 'green') +
      fig('co1-b-aiko', 150, 292, 'Aiko', 'team lead', 'blue') +
      bub('co1-b-bl', 20, 136, 310, 'bl', 'green') +
      bub('co1-b-ba', 130, 208, 200, 'bl', 'blue') +
      I('co1-b-pan', 350, 136, '', { w: 430, cls: 'card gray co1-pan hidden' }) +
      moral('co1-b-moral', 'Goal → Reality → Options → Will: you ask, they own the answer'),
    steps: [
      { line: grAt('# The GROW model', 'Four stages', '(John Whitmore'), say: 'Aiko dreads running her team’s weekly meeting. Coach Lin uses <b>GROW</b>: four stages, one conversation.', run: function (a) {
        grStep(a, -1, null, 'Let’s take it step by step: goal, reality, options, will.', 'I dread running our weekly meeting.', 'sad');
      }, wait: 3600 },
      { line: grAt('# G · Goal', '- “What would you like', '- Specific, measurable'), say: '<b>Goal</b>: what does Aiko want? Make it specific, measurable and <b>hers</b>, not the coach’s.', run: function (a) {
        grStep(a, 0, 'goal', 'What would you like to be different by the end of March?', 'To run it calmly, with everyone joining in.', null);
      }, wait: 4000 },
      { line: grAt('# R · Reality', '- “Where are you now'), say: '<b>Reality</b>: where is she now? A 0–10 scale makes it concrete: now ' + GR_NOW + ', goal ' + GR_GOAL + ', a gap of <b>' + GR_GAP + '</b>.', run: function (a) {
        grStep(a, 1, 'real', 'On a scale of 0 to 10, where are you today?', 'About ' + GR_NOW + '. I’d like a ' + GR_GOAL + '.', null);
      }, wait: 4000 },
      { line: grAt('- “What have you tried', '- Facts, not judgments'), say: 'Still in Reality: what happens, and what has she tried? <b>Facts</b>, not “I’m bad at this”.', run: function (a) {
        grStep(a, 1, 'facts', 'What happens when it goes wrong? What have you tried?', 'I lose the thread when people argue. Longer agendas didn’t help.', null);
      }, wait: 4000 },
      { line: grAt('# O · Options', '- “What could you do', '- Collect ideas first'), say: '<b>Options</b>: collect ideas first, and keep asking “what else?”. Judging comes later.', run: function (a) {
        grStep(a, 2, 'opts', 'What could you do? … What else?', 'A short agenda, a timekeeper, practising, watching others.', null);
      }, wait: 4000 },
      { line: grAt('- “Which one appeals'), say: 'Then Aiko chooses. The short agenda appeals most: <b>' + GR_OPT[GR_PICK][1] + '/10</b>.', run: function (a) {
        grStep(a, 2, 'pick', 'Which one appeals most?', 'The short agenda with times. That feels doable.', 'hap');
      }, wait: 3800 },
      { line: grAt('# W · Will', '- “What will you do'), say: '<b>Will</b>: turn the choice into a plan: what, when, who helps, and what to do if it gets stuck.', run: function (a) {
        grStep(a, 3, 'will', 'What exactly will you do, and by when?', 'Send a 3-item agenda every Monday. Ken keeps time.', 'hap');
      }, wait: 4000 },
      { line: grAt('- “How committed', '- Below 7?'), say: 'Check commitment: <b>' + GR_COMMIT + '/10</b>. Below ' + GR_BAR + ', ask what would make it higher, or make the step smaller.', run: function (a) {
        grStep(a, 3, 'commit', 'How committed are you, 0 to 10?', GR_COMMIT + '. I’ll send the first one on Monday.', 'hap');
      }, wait: 4000 },
      { line: grAt('# Tips', '- Not a straight line', '- You ask; they decide'), say: 'GROW is a <b>loop</b>: new facts send you back to Reality, a new wish back to Goal. The coach asks; Aiko decides.', run: function (a) {
        grStep(a, -2, 'loop', 'Something new came up? Let’s go back to your goal.', 'Thanks, this is my plan now.', 'hap', true);
      }, wait: 4200 },
      { say: '<b>Goal → Reality → Options → Will</b>: you ask, they own the answer.', run: function (a) {
        grTile(a, -2); mood(a, 'co1-b-aiko', 'hap');
        a.rm('co1-b-w0 co1-b-w1', 'drawn');
        paint(a, GR_ALL, GR_BASE + ' co1-b-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Powerful Questions ======================= */
  var pqCode = [
    '# Powerful Questions',
    'A good question makes them think, not you',
    '',
    '# Swap weak questions for open ones',
    '- Closed (yes/no) → “What have you tried?”',
    '- Leading (your idea) → “What options do you see?”',
    '- “Why…?” (sounds like blame) → “What got in the way?”',
    '- Stacked (three at once) → ask one at a time',
    '',
    '# Keep digging',
    '- “And what else?”',
    '- The first problem is often not the real one',
    '- “What’s the real challenge here for you?”',
    '',
    '# After you ask',
    '- Stop talking; let the silence work',
    '- Count to five before you speak again',
    '',
    '# A small toolkit',
    '- “What would success look like?”',
    '- “What’s one small next step?”',
    '- “How can I help?”',
    '(more in The Coaching Habit, Michael Bungay Stanier)'
  ];
  var pqAt = finder(pqCode, 'powerful-questions');
  /* each pair: [type, tone, weak question, Ravi's reply, open question, Ravi's reply, words in weak reply, words in open reply]
   * word counts are fixed numbers (not counted from the text, which gets translated) */
  var PQ = [
    ['closed · yes/no', 'Did you talk to the team?', 'Yes.', 'What have you tried so far?', 'I moved two tasks and asked Jo for help with testing.', 1, 11],
    ['leading · your idea', 'Shouldn’t you just cut the scope?', 'I suppose so.', 'What options do you see?', 'Cut scope, add a tester, or move the date by a week.', 3, 12],
    ['“why” · sounds like blame', 'Why did you miss the date?', 'Because we were busy.', 'What got in the way?', 'Late design changes, and I said yes to all of them.', 4, 11],
    ['stacked · three at once', 'What happened, who knew, and what now?', 'Um… which one first?', 'What matters most right now?', 'Getting a date the client can trust.', 4, 7]
  ];
  var PQ_MAX = 12;
  var pqSum = function (i) { return PQ.reduce(function (s, p) { return s + p[i]; }, 0); };
  var PQ_WEAK = pqSum(5), PQ_OPEN = pqSum(6);
  var PQ_AVG_W = Math.round(PQ_WEAK / PQ.length), PQ_AVG_O = Math.round(PQ_OPEN / PQ.length);
  if (PQ_WEAK !== 12 || PQ_OPEN !== 41 || PQ_AVG_W !== 3 || PQ_AVG_O !== 10 ||
    PQ.some(function (p) { return !(p[6] > p[5]) || p[6] > PQ_MAX; })) throw new Error('powerful-questions: data');
  var PQ_WAIT = 5;

  var pqCard = function (k) {
    var p = PQ[k];
    return '<div class="co1-qtype"><span class="chip red">' + p[0] + '</span></div>' +
      '<div class="co1-qa"><div class="co1-weak"><s>' + p[1] + '</s><small>→ “' + p[2] + '”</small></div>' +
      '<i>➜</i><div class="co1-strong">' + p[3] + '</div></div>';
  };
  var pqBars = function (w, o, cap) {
    var row = function (lab, n, t) {
      return '<div class="co1-brow"><span>' + lab + '</span><div class="co1-track"><i class="' + t + '" style="width:' + Math.round(n / PQ_MAX * 100) + '%"></i></div><b>' + n + '</b></div>';
    };
    return '<div class="hd">' + cap + '</div>' + row('weak question', w, 'red') + row('open question', o, 'green');
  };
  var PQ_ALL = ['co1-c-lin', 'co1-c-ravi', 'co1-c-bl', 'co1-c-br', 'co1-c-qa', 'co1-c-bars', 'co1-c-dig', 'co1-c-wait', 'co1-c-kit', 'co1-c-moral'];
  var PQ_BASE = 'co1-c-lin co1-c-ravi';
  var pqTalk = function (a, lin, ravi, m) { a.text('co1-c-bl', lin); a.text('co1-c-br', ravi); mood(a, 'co1-c-ravi', m); };
  var pqPair = function (a, k) {
    var p = PQ[k];
    a.text('co1-c-qa', pqCard(k));
    a.text('co1-c-bars', pqBars(p[5], p[6], 'words in Ravi’s reply'));
    pqTalk(a, p[3], p[4], null);
    paint(a, PQ_ALL, PQ_BASE + ' co1-c-bl co1-c-br co1-c-qa co1-c-bars');
  };

  S.push({
    level: 'core', id: 'powerful-questions', title: 'Powerful Questions', pillar: 'Questions', file: 'questions.md',
    tag: 'Swap closed, leading and “why” questions for short <b>open</b> ones, then stay quiet and listen.',
    code: pqCode.join('\n'),
    html:
      fig('co1-c-lin', 60, 292, 'Lin', 'coach', 'green') +
      fig('co1-c-ravi', 676, 292, 'Ravi', 'project lead', 'blue') +
      bub('co1-c-bl', 40, 170, 330, 'bl', 'green') +
      bub('co1-c-br', 430, 196, 330, 'br', 'blue') +
      I('co1-c-qa', 20, 46, '', { w: 760, cls: 'card gray hidden' }) +
      I('co1-c-bars', 200, 292, '', { w: 400, cls: 'card gray hidden' }) +
      I('co1-c-dig', 20, 46, '<div class="hd">keep digging</div><div class="co1-digrow">' +
        '<span class="co1-layer">1st answer: <b>late design changes</b></span><i>➜</i>' +
        '<span class="co1-ask">“And what else?”</span><i>➜</i>' +
        '<span class="co1-layer co1-real">real challenge: <b>telling the client</b></span></div>', { w: 760, cls: 'card purple hidden' }) +
      I('co1-c-wait', 250, 318, '<span class="co1-pause">' + range(PQ_WAIT).map(function (n) { return '<i>' + (n + 1) + '</i>'; }).join('') + '</span><small>silence · let them think</small>', { w: 300, cls: 'co1-waitb hidden' }) +
      I('co1-c-kit', 20, 46, '<div class="hd">a small toolkit</div><div class="co1-kit">' +
        ['What’s on your mind?', 'And what else?', 'What’s the real challenge here for you?', 'What would success look like?', 'What’s one small next step?', 'How can I help?']
          .map(function (q) { return '<span class="chip green">' + q + '</span>'; }).join('') + '</div>', { w: 760, cls: 'card green hidden' }) +
      moral('co1-c-moral', 'Ask short, open questions, then let the silence work'),
    steps: [
      { line: pqAt('# Powerful Questions', 'A good question'), say: 'Ravi’s release keeps slipping. Coach Lin wants <b>Ravi</b> to do the thinking, so the questions matter.', run: function (a) {
        pqTalk(a, 'Tell me more. What’s on your mind?', 'The release keeps slipping, and I’m stuck.', 'sad');
        paint(a, PQ_ALL, PQ_BASE + ' co1-c-bl co1-c-br');
      }, wait: 3600 },
      { line: pqAt('# Swap weak', '- Closed'), say: 'A <b>closed</b> question gets “yes”. An open “what” question gets ' + PQ[0][6] + ' words of real information.', run: function (a) { pqPair(a, 0); }, wait: 4000 },
      { line: pqAt('- Leading'), say: 'A <b>leading</b> question hides your own idea. Ravi just agrees. Ask what <b>he</b> sees instead.', run: function (a) { pqPair(a, 1); }, wait: 4000 },
      { line: pqAt('- “Why…?”'), say: '“<b>Why</b> did you…?” can sound like blame, so people defend. “What got in the way?” invites facts.', run: function (a) { pqPair(a, 2); }, wait: 4000 },
      { line: pqAt('- Stacked'), say: '<b>Stacked</b> questions confuse. Ask one, then wait for the answer.', run: function (a) { pqPair(a, 3); }, wait: 3800 },
      { line: pqAt('# Keep digging', '- “And what else?”', '- The first problem'), say: '“<b>And what else?</b>” The first answer is often not the real one.', run: function (a) {
        pqTalk(a, 'And what else?', 'Honestly… I’m afraid to tell the client the date will move.', 'sad');
        paint(a, PQ_ALL, PQ_BASE + ' co1-c-bl co1-c-br co1-c-dig');
      }, wait: 4000 },
      { line: pqAt('- “What’s the real challenge', '# After you ask', '- Stop talking', '- Count to five'), say: 'Ask, then <b>stop talking</b>. Count to five. The silence gives Ravi room to find his own step.', run: function (a) {
        pqTalk(a, 'What’s the real challenge here for you?', 'Saying no. I’ll call the client today with a new date.', 'hap');
        paint(a, PQ_ALL, PQ_BASE + ' co1-c-bl co1-c-br co1-c-dig co1-c-wait');
      }, wait: 4200 },
      { line: pqAt('# A small toolkit', '- “What would success', '- “What’s one small', '- “How can I help?”'), say: 'Keep a few short questions ready. Most start with “<b>what</b>” or “<b>how</b>”.', run: function (a) {
        mood(a, 'co1-c-ravi', 'hap');
        paint(a, PQ_ALL, PQ_BASE + ' co1-c-kit');
      }, wait: 4000 },
      { line: pqAt('A good question'), say: 'Across the four swaps, Ravi’s replies grew from about <b>' + PQ_AVG_W + '</b> words to about <b>' + PQ_AVG_O + '</b>. He did the thinking.', run: function (a) {
        mood(a, 'co1-c-ravi', 'hap');
        a.text('co1-c-bars', pqBars(PQ_AVG_W, PQ_AVG_O, 'average words in Ravi’s reply'));
        paint(a, PQ_ALL, PQ_BASE + ' co1-c-kit co1-c-bars');
      }, wait: 4000 },
      { say: 'Ask short, <b>open</b> questions, then let the silence work.', run: function (a) {
        mood(a, 'co1-c-ravi', 'hap');
        paint(a, PQ_ALL, PQ_BASE + ' co1-c-kit co1-c-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'coaching-vs-mentoring': {
      facts: [
        ['Managing', 'directing work toward results: setting goals, deciding, giving instructions and feedback'],
        ['Mentoring', 'a usually longer relationship where someone more experienced shares advice, stories and contacts'],
        ['Coaching', 'helping a person find their own answers through questions and listening; John Whitmore described its aim as raising awareness and responsibility'],
        ['Push–pull spectrum', 'Myles Downey’s range of helping styles, from instructing (push) to listening and reflecting (pull)'],
        ['Coaching style', 'managers can coach too: same questions, but they still own the results and sometimes must decide']
      ],
      pitfalls: [
        'Coaching in a crisis, when someone needs a clear instruction now.',
        'Calling it “coaching” but really steering toward your own answer.',
        'Mentoring by telling long war stories that do not fit the other person’s situation.',
        'Switching hats without saying so, so the person is not sure if it is advice or an order.'
      ],
      uses: [
        'One-to-ones: coach on problems the person can solve, tell on non-negotiables.',
        'Onboarding a new hire: more telling and mentoring at first, more coaching later.',
        'Career talks with a senior colleague outside your reporting line (mentoring).'
      ],
      interview: [
        { q: 'What is the difference between coaching and mentoring?', a: 'A mentor shares their own experience and advice, often over a long time. A coach mainly asks questions and listens, so the person finds their own answer. Many good leaders use both and say which one they are doing.' },
        { q: 'When would you not coach?', a: 'When it is urgent or safety-critical, when the person is new to the task and lacks the knowledge, or when the decision is not theirs to make. Then I tell clearly, and coach later.' }
      ]
    },
    'grow-model': {
      facts: [
        ['GROW', 'Goal, Reality, Options, Will (or Way forward); developed in the UK in the 1980s by Graham Alexander, Alan Fine and John Whitmore'],
        ['Coaching for Performance', 'John Whitmore’s book that made GROW widely known'],
        ['Scaling questions', '“0–10, where are you now?” turns a vague feeling into something you can track'],
        ['Commitment check', 'many coaches ask for a 0–10 commitment score; a low score means the step is too big or not really wanted'],
        ['Variants', 'some add a T for Topic at the start (T-GROW) or a review step at the end']
      ],
      pitfalls: [
        'Rushing to Options before the Goal and Reality are clear.',
        'A goal that belongs to the coach or the company, not the person.',
        'Judging ideas while they are still being collected.',
        'Ending without a concrete next step and date.'
      ],
      uses: [
        'A 20-minute one-to-one about a skill someone wants to build.',
        'Self-coaching: write your own answers to the four stages.',
        'Team retrospectives: goal, what happened, options, agreed actions.'
      ],
      interview: [
        { q: 'Walk me through the GROW model.', a: 'Goal: what do you want? Reality: where are you now and what have you tried? Options: what could you do, what else? Will: what will you do, by when, and how committed are you? It is a loop, so you go back when something new comes up.' },
        { q: 'The person says their commitment is 4 out of 10. What do you do?', a: 'Ask what would make it higher, or make the step smaller until they can honestly say 7 or more. A low score is useful information, not a failure.' }
      ]
    },
    'powerful-questions': {
      facts: [
        ['Open questions', 'usually start with “what” or “how” and cannot be answered with yes or no'],
        ['Leading questions', 'suggest the answer (“Shouldn’t you…?”); they are advice dressed as a question'],
        ['“Why” questions', 'can feel like a demand for justification; “what” and “how” keep the focus on facts and next steps'],
        ['“And what else?”', 'a simple follow-up popularised by Michael Bungay Stanier’s The Coaching Habit; it often brings out the real issue'],
        ['Silence', 'a pause after a good question gives the person time to think; many coaches wait several seconds before speaking']
      ],
      pitfalls: [
        'Asking a question while you already have an answer in mind.',
        'Filling every silence because it feels awkward.',
        'Interrogating: question after question with no paraphrase or empathy.',
        'Long, complicated questions: the best ones are often under ten words.'
      ],
      uses: [
        'Starting a one-to-one: “What’s on your mind?”',
        'Helping someone solve a problem without taking it over.',
        'Ending a meeting: “What’s one small next step?”',
        'Offering help without assuming: “How can I help?”'
      ],
      interview: [
        { q: 'Turn this into a better question: “Why didn’t you finish the report?”', a: '“What got in the way of finishing the report?” or “What would help you finish it?” Both look at facts and next steps instead of asking for a defence.' },
        { q: 'What makes a coaching question powerful?', a: 'It is short and open, it is about what the person wants or sees, it has no hidden answer, and it makes them think. Then you stay quiet and listen.' }
      ]
    }
  });
})();
