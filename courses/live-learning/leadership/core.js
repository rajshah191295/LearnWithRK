/* Leadership & Strategy track — Foundations (level 'core'): leading vs managing, vision & purpose, OKRs.
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing, so notes
 * and steps cannot drift apart). People are simple schematic SVG figures with fictional names
 * (managers wear a tie); moods change the mouth. Numbers come from fixed data with throw checks.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding), so a deep
 * link lands on the same picture as live playback. CSS: core.css (every class and id prefixed ld1-). */
(function () {
  'use strict';
  var I = LL.item;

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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="ld1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ld1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="ld1-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="ld1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ld1-eye" cx="27" cy="18.5" r="1.8"/><circle class="ld1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ld1-mo ld1-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ld1-mo ld1-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ld1-mo ld1-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'ld1-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, ids, m) { a.rm(ids, 'ld1-hap ld1-sad'); if (m) a.add(ids, 'ld1-' + m); };
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'ld1-bub ld1-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  var tag = function (a, id, html, t) { a.text(id, html); tone(a, id, t); a.show(id); a.flash(id); };
  var li = function (html, cls) { return '<div class="ld1-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };

  var S = [];

  /* ======================= 1. Leading vs Managing ======================= */
  var lmCode = [
    '# Leading vs Managing',
    'Both matter; they do different jobs',
    'John Kotter: management copes with complexity,',
    '  leadership copes with change',
    '',
    '# Managing: order and results',
    '- Plan and budget',
    '- Organise and staff',
    '- Control and solve problems',
    '',
    '# Leading: direction and change',
    '- Set direction: where we go and why',
    '- Align people behind it',
    '- Motivate and inspire',
    '',
    '# When change hits',
    '- Good management keeps today’s plan running',
    '- Leadership asks: is it still the right plan?',
    '',
    '# You need both',
    '- Over-managed, under-led: orderly but stuck',
    '- Over-led, under-managed: exciting chaos',
    '- Strong on both: change that sticks',
    '',
    '# Check your own week',
    '- Where do your hours go?',
    '- Protect time to lead, not just to run things'
  ];
  var lmAt = finder(lmCode, 'leading-vs-managing');
  /* fixed data: today's load, the change, and Nadia's week (manage, lead, own tickets) */
  var LM_TICKETS = 120, LM_AGENTS = 4, LM_PER = LM_TICKETS / LM_AGENTS, LM_GROW = 50;
  var LM_NEW = LM_TICKETS * (100 + LM_GROW) / 100, LM_GAP = LM_NEW - LM_TICKETS;
  var LM_REPLY = 6, LM_TARGET = 8, LM_HOURS = 40;
  var LM_WEEK = [[22, 6, 12], [20, 12, 8]];
  if (LM_PER !== 30 || LM_NEW !== 180 || LM_GAP !== 60 || !(LM_REPLY < LM_TARGET) ||
    sum(LM_WEEK[0]) !== LM_HOURS || sum(LM_WEEK[1]) !== LM_HOURS || !(LM_WEEK[1][1] > LM_WEEK[0][1])) throw new Error('leading-vs-managing: data');
  var LM_M = [['Plan and budget', 'targets, rota, money'], ['Organise and staff', 'roles, hiring, who does what'], ['Control and solve problems', 'fix issues']];
  var LM_L = [['Set direction', 'where we go and why'], ['Align people', 'everyone pulling one way'], ['Motivate and inspire', 'energy for the hard part']];
  var LM_TEAM = [['Omar', 'agent'], ['Lena', 'agent'], ['Ravi', 'agent'], ['Sam', 'new agent']];
  var LM_T = ids('ld1-lm-t', LM_TEAM.length);
  var lmRows = function (p, rows, t) {
    return rows.map(function (r, k) {
      return '<div class="ld1-row ' + t + '" id="ld1-lm-' + p + k + '"><i>' + (k + 1) + '</i><b>' + r[0] + '</b><span>' + r[1] + '</span></div>';
    }).join('');
  };
  /* light rows 0..n-1 of a card; row n-1 is the current one */
  var lmLight = function (a, p, n) {
    range(3).forEach(function (k) {
      if (k < n) a.add('ld1-lm-' + p + k, 'ld1-on'); else a.rm('ld1-lm-' + p + k, 'ld1-on');
      if (k === n - 1) a.add('ld1-lm-' + p + k, 'ld1-cur'); else a.rm('ld1-lm-' + p + k, 'ld1-cur');
    });
  };
  var lmBoard = function (a, hd, rows, t) { a.text('ld1-lm-board', '<div class="hd">' + hd + '</div>' + rows.join('')); tone(a, 'ld1-lm-board', t || 'gray'); };
  var LM_SEG = [['managing', 'blue'], ['leading', 'purple'], ['own tickets', 'gray']];
  var lmWeek = function (k, label) {
    return '<div class="ld1-wrow"><span>' + label + '</span><div class="ld1-stack">' + LM_WEEK[k].map(function (h, j) {
      return '<i class="' + LM_SEG[j][1] + '" style="width:' + (h / LM_HOURS * 100) + '%">' + h + ' h</i>';
    }).join('') + '</div></div>';
  };
  var LM_MX = [
    ['exciting chaos', 'lots of ideas, little delivery', 'amber'],
    ['change that sticks', 'clear direction, solid delivery', 'green'],
    ['drift', 'no plan, no direction', 'red'],
    ['orderly but stuck', 'runs well, does not adapt', 'blue']
  ];
  S.push({
    level: 'core', id: 'leading-vs-managing', title: 'Leading vs Managing', pillar: 'Roles', file: 'leading-vs-managing.md',
    tag: '<b>Managing</b> keeps today running; <b>leading</b> takes the team somewhere new. A good team lead does both.',
    code: lmCode.join('\n'),
    html:
      I('ld1-lm-board', 20, 44, '', { w: 370, cls: 'card gray ld1-board hidden' }) +
      I('ld1-lm-tag', 20, 222, '', { w: 370, cls: 'ld1-tag gray hidden' }) +
      fig('ld1-lm-n', 30, 266, 'Nadia', 'team lead', 'amber ld1-mgr') +
      LM_TEAM.map(function (p, k) { return fig('ld1-lm-t' + k, 120 + k * 72, 266, p[0], p[1], 'gray'); }).join('') +
      I('ld1-lm-mc', 420, 44, '<div class="hd">Managing · order and results</div>' + lmRows('m', LM_M, 'blue'), { w: 360, cls: 'card blue hidden' }) +
      I('ld1-lm-lc', 420, 212, '<div class="hd">Leading · direction and change</div>' + lmRows('l', LM_L, 'purple'), { w: 360, cls: 'card purple hidden' }) +
      I('ld1-lm-mx', 420, 44, '<div class="hd">You need both</div><div class="ld1-mx">' +
        '<div class="ld1-mxy">leading →</div><div class="ld1-mxg">' + LM_MX.map(function (c, k) {
          return '<div class="ld1-cell ' + c[2] + '" id="ld1-lm-c' + k + '"><b>' + c[0] + '</b><span>' + c[1] + '</span></div>';
        }).join('') + '</div><div></div><div class="ld1-mxx">managing →</div></div>', { w: 360, cls: 'card gray hidden' }) +
      moral('ld1-lm-moral', 'Manage the work, lead the people through change'),
    steps: [
      { line: lmAt('# Leading vs Managing', 'Both matter', 'John Kotter', 'leadership copes'), say: 'Nadia has just become lead of ShopCo’s support team. Her new job has two sides: <b>managing</b> and <b>leading</b>.', run: function (a) {
        a.show('ld1-lm-n ' + LM_T + ' ld1-lm-mc ld1-lm-lc');
        lmBoard(a, 'ShopCo support · week one', [li('Nadia: new <b>team lead</b>'), li('Team: ' + LM_AGENTS + ' agents'), li(LM_TICKETS + ' customer emails a day')]);
        a.show('ld1-lm-board'); lmLight(a, 'm', 0); lmLight(a, 'l', 0);
      }, wait: 3400 },
      { line: lmAt('# Managing: order', '- Plan and budget'), say: 'Managing starts with a <b>plan and a budget</b>: ' + LM_TICKETS + ' tickets a day is ' + LM_PER + ' for each of ' + LM_AGENTS + ' agents.', run: function (a) {
        lmLight(a, 'm', 1);
        lmBoard(a, 'The plan', [li('Target: ' + LM_TICKETS + ' tickets a day, reply within ' + LM_TARGET + ' h'), li('Rota: ' + LM_AGENTS + ' agents × ' + LM_PER + ' tickets'), li('Budget: tools + one part-time helper')], 'blue');
        a.flash('ld1-lm-m0');
      }, wait: 3400 },
      { line: lmAt('- Organise and staff'), say: '<b>Organise and staff</b>: clear roles, so everyone knows who handles what.', run: function (a) {
        lmLight(a, 'm', 2);
        lmBoard(a, 'Who does what', [li('<b>Omar</b> · refunds'), li('<b>Lena</b> · orders'), li('<b>Ravi</b> · tech questions'), li('<b>Sam</b> · in training, paired with Lena')], 'blue');
        a.flash('ld1-lm-m1');
      }, wait: 3400 },
      { line: lmAt('- Control and solve'), say: '<b>Control and solve problems</b>: watch the numbers and fix what breaks. Reply time is ' + LM_REPLY + ' h, inside the ' + LM_TARGET + ' h target.', run: function (a) {
        lmLight(a, 'm', 3);
        lmBoard(a, 'Weekly dashboard', [li('Reply time: <b>' + LM_REPLY + ' h</b> (target ' + LM_TARGET + ' h) ✓', 'ld1-yes'), li('Backlog: 14 open tickets ✓', 'ld1-yes'), li('Stuck refunds → a new 1-day rule')], 'blue');
        mood(a, 'ld1-lm-n ' + LM_T, 'hap');
        tag(a, 'ld1-lm-tag', 'Running smoothly: that is good management', 'green');
      }, wait: 3600 },
      { line: lmAt('# When change hits', '- Good management keeps'), say: 'Then news: live chat launches in 3 months. Contacts grow ' + LM_GROW + '%, to <b>' + LM_NEW + '</b> a day. Today’s plan cannot cover it.', run: function (a) {
        lmLight(a, 'm', 3); a.rm('ld1-lm-m2', 'ld1-cur');
        lmBoard(a, 'Today’s plan vs the new load', [li('Today: ' + LM_TICKETS + ' contacts a day'), li('With live chat: +' + LM_GROW + '% → ' + LM_NEW + ' a day'), li('Gap: <b>' + LM_GAP + ' a day</b>. Running the old plan harder won’t close it', 'ld1-no')], 'red');
        mood(a, LM_T, 'sad'); mood(a, 'ld1-lm-n', null);
        tag(a, 'ld1-lm-tag', 'News: live chat launches in 3 months', 'red');
      }, wait: 3800 },
      { line: lmAt('- Leadership asks', '- Set direction'), say: 'Leading starts here. Nadia asks: is it still the right plan? Then she <b>sets direction</b>: where we go, and why.', run: function (a) {
        lmLight(a, 'l', 1);
        lmBoard(a, 'Direction', [li('<b>Where:</b> from slow email to help in minutes, on chat'), li('<b>Why:</b> today customers wait ' + LM_REPLY + ' h for an answer'), li('The detailed plan comes next, with the team')], 'purple');
        tag(a, 'ld1-lm-tag', 'Nadia: “Where should we be in 3 months, and why?”', 'purple');
        a.flash('ld1-lm-l0'); a.add('ld1-lm-n', 'glow');
      }, wait: 3800 },
      { line: lmAt('- Align people'), say: '<b>Align people</b>: each person sees their part in the new direction, so they pull the same way.', run: function (a) {
        lmLight(a, 'l', 2); a.rm('ld1-lm-n', 'glow');
        lmBoard(a, 'Everyone knows their part', [li('<b>Omar</b> · runs the chat pilot'), li('<b>Lena</b> · writes FAQ answers'), li('<b>Ravi</b> · sets up the chat tool'), li('<b>Sam</b> · learns chat from day one')], 'purple');
        tone(a, LM_T, 'purple'); mood(a, LM_T, null);
        range(LM_TEAM.length).forEach(function (k) { a.later(180 * k, function () { a.send('ld1-lm-n', 'ld1-lm-t' + k, '→'); }); });
        a.hide('ld1-lm-tag');
      }, wait: 3600 },
      { line: lmAt('- Motivate and inspire'), say: '<b>Motivate and inspire</b>: connect the work to something people care about, and celebrate early wins.', run: function (a) {
        lmLight(a, 'l', 3);
        lmBoard(a, 'Energy for the hard part', [li('The why: customers helped in minutes, not hours'), li('Early win: first 100 chats answered ✓', 'ld1-yes'), li('Thank people by name, in front of the team')], 'purple');
        mood(a, 'ld1-lm-n ' + LM_T, 'hap');
        tag(a, 'ld1-lm-tag', '“Our customers will get help in minutes. Let’s build it.”', 'purple');
      }, wait: 3600 },
      { line: lmAt('# You need both', '- Over-managed', '- Over-led', '- Strong on both'), say: 'You need <b>both</b>. Strong management with weak leadership is orderly but stuck; the reverse is exciting chaos.', run: function (a) {
        lmLight(a, 'l', 3); a.rm('ld1-lm-l2', 'ld1-cur');
        a.hide('ld1-lm-mc ld1-lm-lc ld1-lm-tag'); a.show('ld1-lm-mx');
        a.add(ids('ld1-lm-c', 4), 'ld1-dim');
        [3, 0, 2, 1].forEach(function (c, k) { a.later(300 * k, function () { a.rm('ld1-lm-c' + c, 'ld1-dim'); a.flash('ld1-lm-c' + c); }); });
        a.later(1300, function () { a.add('ld1-lm-c1', 'glow'); });
      }, wait: 4000 },
      { line: lmAt('# Check your own week', '- Where do your hours go', '- Protect time'), say: 'Check your own week. Nadia moves from ' + LM_WEEK[0][1] + ' to <b>' + LM_WEEK[1][1] + ' hours</b> of leading, out of ' + LM_HOURS + '. Same hours, new balance.', run: function (a) {
        lmBoard(a, 'Nadia’s ' + LM_HOURS + '-hour week', [lmWeek(0, 'before'), lmWeek(1, 'after'),
          '<div class="ld1-key">' + LM_SEG.map(function (s) { return '<i class="' + s[1] + '"></i>' + s[0]; }).join(' ') + '</div>'], 'gray');
        a.show('ld1-lm-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Vision & Purpose ======================= */
  var vpCode = [
    '# Vision & Purpose',
    'People give more when they know why',
    '',
    '# Three stonecutters (an old parable)',
    '- “I’m cutting stone.” → a task',
    '- “I’m building a wall.” → a goal',
    '- “I’m building a cathedral.” → a purpose',
    '',
    '# Three layers',
    '- Purpose: why we exist, who we help',
    '- Vision: a clear picture of the future',
    '- Plan: what we do this year',
    '(Simon Sinek: start with why)',
    '',
    '# A good vision is',
    '- A picture you can see',
    '- Clear on why it matters',
    '- Set in time: by when',
    '- Short enough to remember',
    '- Linked to everyone’s daily work',
    '',
    '# Make it stick',
    '- Write it with the team, not for them',
    '- Repeat it often, in many places',
    '- Use it to make decisions',
    '',
    '# Line of sight',
    '- Can each person say how their work helps?'
  ];
  var vpAt = finder(vpCode, 'vision-purpose');
  var VP_PURPOSE = 'Help every ShopCo customer feel looked after.';
  var VP_VISION = 'By 2029, every ShopCo customer gets a real answer within 1 hour, on any channel.';
  var VP_PLAN = '2027: live chat pilot · FAQ library · 2 new hires';
  var VP_WORDS = VP_VISION.split(/\s+/).length, VP_MAXW = 25;
  /* the 5 tests: [criterion, draft A, draft B] (1 = passes) */
  var VP_CRIT = [['A picture you can see', 0, 1], ['Clear on why it matters', 0, 1], ['Set in time', 0, 1], ['Short enough to remember', 1, 1], ['Linked to daily work', 0, 1]];
  var VP_SA = sum(VP_CRIT.map(function (c) { return c[1]; })), VP_SB = sum(VP_CRIT.map(function (c) { return c[2]; }));
  /* line of sight: can each person say how their work helps? (Nadia, Omar, Lena, Ravi, Sam) */
  var VP_TEAM = [['Nadia', 'lead', 'amber ld1-mgr'], ['Omar', 'agent', 'gray'], ['Lena', 'agent', 'gray'], ['Ravi', 'agent', 'gray'], ['Sam', 'new agent', 'gray']];
  var VP_BEFORE = [1, 0, 1, 0, 0], VP_AFTER = [1, 1, 1, 1, 0];
  var VP_NB = sum(VP_BEFORE), VP_NA = sum(VP_AFTER), VP_N = VP_TEAM.length;
  if (VP_WORDS !== 15 || VP_WORDS > VP_MAXW || VP_SA !== 1 || VP_SB !== 5 || VP_NB !== 2 || VP_NA !== 4 ||
    VP_BEFORE.length !== VP_N || VP_AFTER.length !== VP_N) throw new Error('vision-purpose: data');
  var vpPct = function (n) { return Math.round(n / VP_N * 100); };
  var VP_SC = [['I’m cutting stone.', 'a task', 'gray'], ['I’m building a wall.', 'a goal', 'blue'], ['I’m building a cathedral.', 'a purpose', 'purple']];
  var VP_F = ids('ld1-vp-f', VP_N);
  var vpLos = function (a, flags) {
    flags.forEach(function (v, k) {
      a.text('ld1-vp-q' + k, v ? '✓ can say it' : '? not sure');
      tone(a, 'ld1-vp-q' + k, v ? 'green' : 'amber');
      mood(a, 'ld1-vp-f' + k, v ? 'hap' : null);
    });
  };
  var vpBar = function (k, label, n, t) {
    return '<div class="ld1-brow" id="ld1-vp-r' + k + '"><span>' + label + '</span><div class="ld1-track"><i class="' + t + '" style="width:' + vpPct(n) + '%"></i></div><b>' + n + ' / ' + VP_N + '</b></div>';
  };
  S.push({
    level: 'core', id: 'vision-purpose', title: 'Vision & Purpose', pillar: 'Direction', file: 'vision-purpose.md',
    tag: 'Give the team a <b>why</b> and a clear <b>picture</b> of where you are going, so daily work has a point.',
    code: vpCode.join('\n'),
    html:
      I('ld1-vp-strip', 150, 34, 'One question to three workers: <b>“What are you doing?”</b>', { w: 500, cls: 'ld1-strip hidden' }) +
      VP_SC.map(function (s, k) {
        return bub('ld1-vp-b' + k, 66 + k * 240, 118, 190, 'bl', s[2]) +
          fig('ld1-vp-s' + k, 128 + k * 240, 214, 'Worker ' + (k + 1), 'stonecutter', 'gray') +
          I('ld1-vp-g' + k, 100 + k * 240, 326, '→ ' + s[1], { w: 120, cls: 'ld1-tag ' + s[2] + ' hidden' });
      }).join('') +
      /* three layers */
      I('ld1-vp-circ', 24, 48, '<div class="ld1-ring ld1-r2" id="ld1-vp-c2"><span>PLAN<br>what · this year</span>' +
        '<div class="ld1-ring ld1-r1" id="ld1-vp-c1"><span>VISION<br>where · 2–5 years</span>' +
        '<div class="ld1-ring ld1-r0" id="ld1-vp-c0"><span>PURPOSE<br>why</span></div></div></div>', { w: 286, h: 286, cls: 'ld1-circ hidden' }) +
      I('ld1-vp-card', 330, 48, '<div class="hd">ShopCo support · our direction</div>' +
        '<div class="ld1-vrow purple" id="ld1-vp-v0"><small>purpose · why</small>' + VP_PURPOSE + '</div>' +
        '<div class="ld1-vrow blue" id="ld1-vp-v1"><small>vision · where</small>' + VP_VISION + ' <span class="chip green">' + VP_WORDS + ' words</span></div>' +
        '<div class="ld1-vrow green" id="ld1-vp-v2"><small>plan · what</small>' + VP_PLAN + '</div>', { w: 450, cls: 'card gray hidden' }) +
      /* draft A vs draft B */
      I('ld1-vp-tbl', 30, 48, '<table class="ld1-tbl"><thead><tr><th></th>' +
        '<th class="red">Draft A<br><span>“Be the best support team in the world.”</span></th>' +
        '<th class="green">Draft B<br><span>“' + VP_VISION + '”</span></th></tr></thead><tbody>' +
        VP_CRIT.map(function (c, k) {
          return '<tr id="ld1-vp-k' + k + '"><td>' + c[0] + '</td><td>' + (c[1] ? '✓' : '✗') + '</td><td>' + (c[2] ? '✓' : '✗') + '</td></tr>';
        }).join('') +
        '<tr class="ld1-tot" id="ld1-vp-tot"><td>score</td><td>' + VP_SA + ' / ' + VP_CRIT.length + '</td><td>' + VP_SB + ' / ' + VP_CRIT.length + '</td></tr>' +
        '</tbody></table>', { w: 740, cls: 'card gray hidden' }) +
      /* make it stick + line of sight */
      I('ld1-vp-stick', 30, 44, '<div class="hd">Make it stick</div>' +
        li('<b>Write it together:</b> a 1-hour team workshop; everyone edits the draft') +
        li('<b>Repeat it:</b> team meetings, the dashboard header, 1:1s, onboarding') +
        li('<b>Decide with it:</b> “Does this get customers a real answer faster?”'), { w: 740, cls: 'card purple hidden' }) +
      I('ld1-vp-los', 150, 44, '<div class="hd">“Can you say how your work helps the vision?”</div>' +
        vpBar(0, 'before', VP_NB, 'amber') + vpBar(1, 'after 3 months', VP_NA, 'green'), { w: 500, cls: 'card gray hidden' }) +
      VP_TEAM.map(function (p, k) {
        return fig('ld1-vp-f' + k, 112 + k * 130, 266, p[0], p[1], p[2]) +
          I('ld1-vp-q' + k, 84 + k * 130, 226, '', { w: 120, cls: 'ld1-tag amber hidden' });
      }).join('') +
      moral('ld1-vp-moral', 'Start with why, paint the picture, repeat it until everyone can say it'),
    steps: [
      { line: vpAt('# Vision & Purpose', 'People give more'), say: 'An old parable: a traveller asks three stonecutters the same question, <b>“What are you doing?”</b>', run: function (a) {
        a.show('ld1-vp-strip ' + ids('ld1-vp-s', 3));
      }, wait: 3200 },
      { line: vpAt('# Three stonecutters', '- “I’m cutting stone', '- “I’m building a wall', '- “I’m building a cathedral'), say: 'Same work, three answers: a <b>task</b>, a <b>goal</b>, a <b>purpose</b>. The third worker knows why the stone matters.', run: function (a) {
        VP_SC.forEach(function (s, k) {
          a.later(600 * k, function () { talk(a, 'ld1-vp-b' + k, s[0]); a.show('ld1-vp-g' + k); });
        });
        a.later(1500, function () { tone(a, 'ld1-vp-s2', 'purple'); mood(a, 'ld1-vp-s2', 'hap'); a.add('ld1-vp-s2', 'glow'); });
      }, wait: 4000 },
      { line: vpAt('# Three layers', '- Purpose:', '(Simon Sinek'), say: 'Leaders give the team three layers. At the centre, <b>purpose</b>: why we exist and who we help. Start with why.', run: function (a) {
        a.hide('ld1-vp-strip ' + ids('ld1-vp-s', 3) + ' ' + ids('ld1-vp-b', 3) + ' ' + ids('ld1-vp-g', 3));
        a.show('ld1-vp-circ ld1-vp-card'); a.add('ld1-vp-v1 ld1-vp-v2', 'ld1-off');
        a.add('ld1-vp-c0', 'ld1-lit'); a.flash('ld1-vp-v0');
      }, wait: 3600 },
      { line: vpAt('- Vision:'), say: '<b>Vision</b>: a clear picture of the future, 2 to 5 years out. You could check if it came true.', run: function (a) {
        a.rm('ld1-vp-v1', 'ld1-off'); a.flash('ld1-vp-v1'); a.add('ld1-vp-c1', 'ld1-lit');
      }, wait: 3600 },
      { line: vpAt('- Plan:'), say: '<b>Plan</b>: what we do this year to move toward the vision. Plans change often; purpose rarely does.', run: function (a) {
        a.rm('ld1-vp-v2', 'ld1-off'); a.flash('ld1-vp-v2'); a.add('ld1-vp-c2', 'ld1-lit');
      }, wait: 3400 },
      { line: vpAt('# A good vision is', '- A picture you', '- Clear on why', '- Set in time', '- Short enough', '- Linked to everyone'), say: 'Test a vision with five questions. Draft A sounds big but scores <b>' + VP_SA + ' of 5</b>; Draft B scores <b>' + VP_SB + ' of 5</b>.', run: function (a) {
        a.hide('ld1-vp-circ ld1-vp-card'); a.show('ld1-vp-tbl');
        a.add(ids('ld1-vp-k', VP_CRIT.length) + ' ld1-vp-tot', 'ld1-dim');
        range(VP_CRIT.length).forEach(function (k) { a.later(350 * k, function () { a.rm('ld1-vp-k' + k, 'ld1-dim'); }); });
        a.later(350 * VP_CRIT.length, function () { a.rm('ld1-vp-tot', 'ld1-dim'); a.flash('ld1-vp-tot'); });
      }, wait: 4400 },
      { line: vpAt('# Make it stick', '- Write it with', '- Repeat it often', '- Use it to make'), say: 'A vision on a wall does nothing. <b>Write it with the team</b>, repeat it often, and use it to make real decisions.', run: function (a) {
        a.hide('ld1-vp-tbl'); a.show('ld1-vp-stick ' + VP_F);
        range(VP_N - 1).forEach(function (k) { a.later(200 * k, function () { a.send('ld1-vp-f0', 'ld1-vp-f' + (k + 1), '★'); }); });
      }, wait: 3800 },
      { line: vpAt('# Line of sight', '- Can each person'), say: 'The real test is <b>line of sight</b>: ' + VP_NB + ' of ' + VP_N + ' could explain how their work helps; three months later, ' + VP_NA + ' of ' + VP_N + '. Sam is still new: keep going.', run: function (a) {
        a.hide('ld1-vp-stick'); a.show('ld1-vp-los ' + ids('ld1-vp-q', VP_N));
        a.add('ld1-vp-r1', 'ld1-off'); vpLos(a, VP_BEFORE);
        a.later(1400, function () { a.rm('ld1-vp-r1', 'ld1-off'); a.flash('ld1-vp-r1'); vpLos(a, VP_AFTER); });
      }, wait: 4400 },
      { say: '<b>Start with why</b>, paint a clear picture, and repeat it until everyone can say it in their own words.', run: function (a) {
        a.show('ld1-vp-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Setting Direction with OKRs ======================= */
  var okCode = [
    '# Setting Direction with OKRs',
    'Objectives and Key Results',
    '(Andy Grove at Intel; later John Doerr)',
    '',
    '# Objective: where we want to go',
    '- Qualitative and inspiring',
    '- Linked to the vision',
    '',
    '# Key results: how we will know',
    '- 2 to 5 per objective',
    '- Measurable: from X to Y by a date',
    '- Outcomes, not tasks',
    '',
    '# Initiatives: the work we try',
    '- Projects that should move the KRs',
    '',
    '# During the quarter',
    '- Weekly check-in: progress + confidence',
    '- Change the initiatives, not the goal',
    '',
    '# Scoring: 0.0 to 1.0',
    '- Score = (actual − start) ÷ (target − start)',
    '- Stretch goals: about 0.7 is healthy',
    '- Always 1.0? The goals may be too safe',
    '',
    '# Keep it healthy',
    '- Few objectives: focus beats a long list',
    '- Many set bottom-up, not only top-down',
    '- Keep scores separate from pay'
  ];
  var okAt = finder(okCode, 'okrs');
  /* key results: [name, start, target, week-6 value, end value, unit, confidence at week 6] */
  var OK_KR = [
    ['First reply time', 9, 1, 5, 2.6, ' h', 'high'],
    ['Customer satisfaction', 80, 90, 83, 87, '%', 'medium'],
    ['Questions solved by FAQ', 10, 30, 12, 22, '%', 'low']
  ];
  var r1 = function (x) { return Math.round(x * 10) / 10; };
  var okScore = function (kr, v) { return r1((v - kr[1]) / (kr[2] - kr[1])); };
  var OK_MID = OK_KR.map(function (kr) { return okScore(kr, kr[3]); });
  var OK_END = OK_KR.map(function (kr) { return okScore(kr, kr[4]); });
  var OK_AVG = r1(sum(OK_END) / OK_END.length);
  (function () {
    var want = [[0.5, 0.3, 0.1], [0.8, 0.7, 0.6]];
    [OK_MID, OK_END].forEach(function (got, g) { got.forEach(function (v, k) { if (Math.abs(v - want[g][k]) > 1e-9) throw new Error('okrs: data'); }); });
    if (Math.abs(OK_AVG - 0.7) > 1e-9) throw new Error('okrs: data');
  })();
  var f1 = function (x) { return x.toFixed(1); };
  var CONF = { high: 'green', medium: 'amber', low: 'red' };
  var OK_IN = [['Live chat pilot', 'KR1'], ['FAQ library: 50 answers', 'KR3'], ['Reply templates + coaching', 'KR1 · KR2']];
  var okBars = function (a, vals, scores) {
    OK_KR.forEach(function (kr, k) {
      a.css('ld1-ok-b' + k, 'width', (vals ? Math.max(0, scores[k]) * 100 : 0) + '%');
      a.text('ld1-ok-s' + k, vals ? f1(scores[k]) : '–');
      a.text('ld1-ok-n' + k, vals ? 'now ' + vals[k] + kr[5] : '');
    });
  };
  var okSide = function (a, html, t) { a.text('ld1-ok-side', html); tone(a, 'ld1-ok-side', t); a.show('ld1-ok-side'); a.flash('ld1-ok-side'); };
  var okChips = function (a, list) {
    a.text('ld1-ok-chips', list.map(function (c) { return '<span class="chip ' + c[1] + '">' + c[0] + '</span>'; }).join(' '));
    a.show('ld1-ok-chips');
  };
  /* the 0–1 scale with the average marker */
  var okScale = '<div class="hd">How to read a score</div><div class="ld1-scale"><i class="red" style="width:40%"></i><i class="amber" style="width:20%"></i>' +
    '<i class="green" style="width:20%"></i><i class="blue" style="width:20%"></i><em style="left:' + (OK_AVG * 100) + '%"></em></div>' +
    '<div class="ld1-sclab"><span>0.0</span><span>0.5</span><span>1.0</span></div>' +
    li('<b>' + f1(OK_AVG) + '</b> our score: a healthy stretch', 'ld1-yes') +
    li('below 0.4: learn why, rethink') + li('always 1.0: aim higher next time');
  S.push({
    level: 'core', id: 'okrs', title: 'Setting Direction with OKRs', pillar: 'Goals', file: 'okrs.md',
    tag: 'Turn the vision into one <b>objective</b> and a few measurable <b>key results</b>, then check in every week.',
    code: okCode.join('\n'),
    html:
      I('ld1-ok-obj', 30, 44, '', { w: 740, cls: 'card purple ld1-obj hidden' }) +
      I('ld1-ok-krs', 30, 150, '<div class="hd">Key results · Q1 2027 (13 weeks)</div>' + OK_KR.map(function (kr, k) {
        return '<div class="ld1-kr" id="ld1-ok-k' + k + '"><i>KR' + (k + 1) + '</i><div><b>' + kr[0] + '</b><small>' + kr[1] + kr[5] + ' → ' + kr[2] + kr[5] + '</small></div>' +
          '<div class="ld1-krb"><div class="ld1-track"><i class="blue" id="ld1-ok-b' + k + '"></i></div><small id="ld1-ok-n' + k + '"></small></div><strong id="ld1-ok-s' + k + '">–</strong></div>';
      }).join(''), { w: 470, cls: 'card blue hidden' }) +
      I('ld1-ok-side', 520, 150, '', { w: 250, cls: 'card gray ld1-side hidden' }) +
      I('ld1-ok-chips', 30, 352, '', { w: 740, cls: 'ld1-chips hidden' }) +
      moral('ld1-ok-moral', 'Few goals, measured by outcomes, checked every week'),
    steps: [
      { line: okAt('# Setting Direction', 'Objectives and Key', '(Andy Grove'), say: 'A vision is years away. <b>OKRs</b> turn it into this quarter: one <b>objective</b>, and key results that show you got there.', run: function (a) {
        a.text('ld1-ok-obj', '<div class="hd">OKR = Objectives and Key Results</div><div class="ld1-otxt">O: where do we want to go? · KR: how will we know we got there?</div>');
        a.show('ld1-ok-obj');
      }, wait: 3400 },
      { line: okAt('# Objective:', '- Qualitative and', '- Linked to the vision'), say: 'Nadia’s team writes a <b>qualitative, inspiring</b> objective, linked to the vision.', run: function (a) {
        a.text('ld1-ok-obj', '<div class="hd">Objective · Q1 2027</div><div class="ld1-otxt">Customers get fast help and feel looked after</div>' +
          '<small>↑ vision: a real answer within 1 hour, on any channel, by 2029</small>');
        a.flash('ld1-ok-obj');
        okChips(a, [['✓ qualitative', 'purple'], ['✓ inspiring', 'purple'], ['✓ linked to the vision', 'purple']]);
      }, wait: 3600 },
      { line: okAt('# Key results:', '- 2 to 5 per', '- Measurable'), say: 'Then <b>three key results</b>, each measurable: from X to Y by the end of the quarter.', run: function (a) {
        a.show('ld1-ok-krs'); okBars(a, null);
        a.add(ids('ld1-ok-k', 3), 'ld1-dim');
        range(3).forEach(function (k) { a.later(350 * k, function () { a.rm('ld1-ok-k' + k, 'ld1-dim'); a.flash('ld1-ok-k' + k); }); });
        okChips(a, [['3 key results', 'blue'], ['from X → to Y', 'blue'], ['by the end of Q1', 'blue']]);
      }, wait: 3800 },
      { line: okAt('- Outcomes, not tasks'), say: '“Launch an FAQ page” is a <b>task</b>: done or not done, it says nothing about customers. The KR is the <b>outcome</b>.', run: function (a) {
        a.hide('ld1-ok-chips');
        okSide(a, '<div class="hd">Outcome, not task</div>' + li('✗ “Launch an FAQ page”<br><small>a task: done, but did it help?</small>', 'ld1-no') +
          li('✓ KR3: questions solved by FAQ<br><small>' + OK_KR[2][1] + '% → ' + OK_KR[2][2] + '%</small>', 'ld1-yes'), 'red');
        a.add('ld1-ok-k2', 'glow');
      }, wait: 3800 },
      { line: okAt('# Initiatives:', '- Projects that should'), say: 'The tasks become <b>initiatives</b>: bets the team tries in order to move the key results.', run: function (a) {
        a.rm('ld1-ok-k2', 'glow');
        okSide(a, '<div class="hd">Initiatives</div>' + OK_IN.map(function (n) { return li('<b>' + n[0] + '</b><br><small>→ ' + n[1] + '</small>'); }).join(''), 'green');
        a.later(400, function () { a.send('ld1-ok-side', 'ld1-ok-k0', '→'); a.send('ld1-ok-side', 'ld1-ok-k2', '→'); });
      }, wait: 3600 },
      { line: okAt('# During the quarter', '- Weekly check-in', '- Change the initiatives'), say: 'Week 6 check-in: progress and <b>confidence</b>. KR3 is stuck, so the team adds a new initiative. The goal stays.', run: function (a) {
        okBars(a, OK_KR.map(function (kr) { return kr[3]; }), OK_MID);
        okSide(a, '<div class="hd">Week 6 of 13 · check-in</div>' + OK_KR.map(function (kr, k) {
          return li('KR' + (k + 1) + ' confidence <span class="chip ' + CONF[kr[6]] + '">' + kr[6] + '</span>');
        }).join('') + li('KR3 low → new: a search box on the help page', 'ld1-yes'), 'amber');
      }, wait: 4200 },
      { line: okAt('# Scoring:', '- Score = (actual'), say: 'End of quarter: score each KR from 0.0 to 1.0. First reply went 9 h → 2.6 h: (2.6 − 9) ÷ (1 − 9) = <b>' + f1(OK_END[0]) + '</b>.', run: function (a) {
        okBars(a, OK_KR.map(function (kr) { return kr[4]; }), OK_END);
        okSide(a, '<div class="hd">Scoring</div><div class="ld1-f">(actual − start) ÷ (target − start)</div>' +
          OK_KR.map(function (kr, k) { return li('KR' + (k + 1) + ': (' + kr[4] + ' − ' + kr[1] + ') ÷ (' + kr[2] + ' − ' + kr[1] + ') = <b>' + f1(OK_END[k]) + '</b>'); }).join('') +
          li('average: <b>' + f1(OK_AVG) + '</b>', 'ld1-yes'), 'blue');
      }, wait: 4400 },
      { line: okAt('- Stretch goals', '- Always 1.0'), say: 'With stretch goals, about <b>0.7</b> is healthy. Hitting 1.0 every time often means the goals were too safe.', run: function (a) {
        okSide(a, okScale, 'green');
      }, wait: 4000 },
      { line: okAt('# Keep it healthy', '- Few objectives', '- Many set bottom-up', '- Keep scores separate'), say: 'Keep OKRs <b>few</b>, let teams write many of their own, and keep scores separate from pay, so people stay honest.', run: function (a) {
        okChips(a, [['✓ 1–3 objectives', 'green'], ['✓ written with the team', 'green'], ['✓ scores ≠ bonus', 'green'], ['✓ weekly check-in', 'green']]);
      }, wait: 3800 },
      { say: '<b>Few goals</b>, measured by outcomes, checked every week.', run: function (a) {
        a.hide('ld1-ok-chips'); a.show('ld1-ok-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'leading-vs-managing': {
      facts: [
        ['Kotter’s distinction', 'John Kotter (“What Leaders Really Do”, 1990): management copes with complexity, leadership copes with change'],
        ['Managing', 'planning and budgeting, organising and staffing, controlling and problem solving'],
        ['Leading', 'setting direction, aligning people, motivating and inspiring'],
        ['Not two people', 'most roles need both; the mix shifts with the situation and the pace of change'],
        ['Warren Bennis', 'often quoted: “Managers do things right; leaders do the right thing”']
      ],
      pitfalls: [
        'Thinking leading is “better” than managing: without management, good ideas never get delivered.',
        'Staying in your old expert job: a new lead who answers all the hard tickets has no time to lead.',
        'Setting direction alone and announcing it: people align faster with a direction they helped shape.',
        'Confusing a title with leadership: anyone can show direction; a title only gives authority.'
      ],
      uses: [
        'Your first weeks as a new team lead: balance running the work with setting direction.',
        'Planning your week: block time for leading (1:1s, direction, change), not just reports.',
        'When a big change is announced: ask “is our plan still right?”, not only “are we on plan?”.',
        'Feedback to yourself: which side do you avoid when you are busy?'
      ],
      interview: [
        { q: 'What is the difference between leading and managing?', a: 'Managing creates order and results today: plans, budgets, roles, control. Leading creates change: a direction, people aligned behind it, and the motivation to get there. A good team lead does both and shifts the mix when change comes.' },
        { q: 'You are promoted to lead your old team. What changes in your week?', a: 'Less of my own hands-on work, more time on the team: a clear plan and roles, regular 1:1s, and time to set direction. I would check my calendar each week to keep time for leading, not only running things.' }
      ]
    },
    'vision-purpose': {
      facts: [
        ['Purpose', 'why the team exists and who it serves; it lasts for many years'],
        ['Vision', 'a clear, concrete picture of the future, often 2–5 years ahead, that you could check'],
        ['Collins & Porras', '“Built to Last” (1994): core ideology (values + purpose) plus an envisioned future'],
        ['Start with why', 'Simon Sinek’s Golden Circle: explain why first, then how, then what'],
        ['Kotter on communication', 'leaders often under-communicate a vision; repeat it in many channels, many times']
      ],
      pitfalls: [
        'Slogans with no picture: “be the best” cannot guide a decision.',
        'Writing the vision alone in a quiet room and announcing it by email.',
        'Saying it once at a kick-off and never again.',
        'A vision that contradicts what leaders reward: people believe actions, not posters.'
      ],
      uses: [
        'A team kick-off or a new lead’s first month.',
        'Choosing between projects: which one moves us closer to the vision?',
        'Hiring and onboarding: explain why the team exists.',
        'Hard times: remind people why the work matters.'
      ],
      interview: [
        { q: 'What makes a good team vision?', a: 'A concrete picture you could check, why it matters, a time frame, short enough to remember, and a clear link to each person’s daily work. For example: “By 2029, every customer gets a real answer within 1 hour, on any channel.”' },
        { q: 'How do you know the vision has landed?', a: 'Line of sight: ask people how their own work helps the vision. If most can explain it in their own words, and decisions refer to it, it has landed.' }
      ]
    },
    'okrs': {
      facts: [
        ['OKR', 'Objectives and Key Results: a goal method from Andy Grove at Intel, spread by John Doerr (“Measure What Matters”, 2018)'],
        ['Objective', 'qualitative, inspiring, time-bound; says where to go'],
        ['Key result', 'measurable outcome, usually 2–5 per objective; “from X to Y by a date”'],
        ['Scoring', '0.0–1.0; for stretch goals many teams treat about 0.6–0.7 as success'],
        ['Committed vs aspirational', 'committed OKRs should reach 1.0; aspirational ones are stretch goals']
      ],
      pitfalls: [
        'Writing tasks as key results (“launch the FAQ page”) instead of outcomes.',
        'Too many OKRs: ten objectives means no focus.',
        'Setting OKRs in January and looking at them again in March.',
        'Linking scores directly to bonuses: people then set safe goals and stop being honest.'
      ],
      uses: [
        'Turning a vision into this quarter’s focus.',
        'Aligning several teams on one company goal.',
        'Weekly team check-ins: progress, confidence, what to change.',
        'Personal goals: one objective and three measurable results for the quarter.'
      ],
      interview: [
        { q: 'What is the difference between a key result and a task?', a: 'A task is work you do (“launch an FAQ page”). A key result is a measurable outcome (“questions solved by FAQ: 10% → 30%”). Tasks become initiatives that try to move the key results.' },
        { q: 'A team scores 1.0 on every OKR, every quarter. Is that good?', a: 'Not necessarily. For stretch goals, about 0.7 is healthy; always 1.0 often means the goals are too safe. Unless they are committed OKRs, I would ask them to aim higher.' }
      ]
    }
  });
})();
