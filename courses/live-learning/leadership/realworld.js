/* Leadership & Strategy track — Real world lessons (level 'pro'): your first 90 days, leading through a crisis,
 * growing future leaders.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`; a missing text throws).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * The top-right corner of the stage is kept clear for the player badge.
 * CSS: realworld.css (every class and id prefixed ld4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('leadership realworld ' + name + ': note line not found: ' + arguments[k]);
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for leads ---- */
  var FIG = '<svg class="ld4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ld4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="ld4-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="ld4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ld4-eye" cx="27" cy="18.5" r="1.8"/><circle class="ld4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ld4-mo ld4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ld4-mo ld4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ld4-mo ld4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'ld4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, idl, m) { a.rm(idl, 'ld4-hap ld4-sad'); if (m) a.add(idl, 'ld4-' + m); };
  /* speech bubble; tail: bl / br / bc (down-left / down-right / down-centre) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'ld4-bub ld4-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var tag = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: 'ld4-tag ' + (cls || 'gray') + ' hidden' }); };
  var li = function (html, cls) { return '<div class="ld4-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  /* horizontal bars: rows [label, value, tone]; max = full width */
  var bars = function (rows, max, unit) {
    return rows.map(function (r) {
      return '<div class="ld4-bar ' + r[2] + '"><span class="ld4-bl">' + r[0] + '</span><span class="ld4-bt"><i style="width:' +
        (100 * r[1] / max).toFixed(1) + '%"></i></span><b>' + r[1] + (unit || '') + '</b></div>';
    }).join('');
  };

  var S = [];

  /* ======================= 1. Your first 90 days ======================= */
  var f9Code = [
    '# Your first 90 days (after Michael Watkins)',
    'Promote yourself: let go of the old job',
    '- Your value now = the team’s results',
    '',
    '# Weeks 1–3 · learn fast',
    '- Listening tour: 1:1s with team, boss, peers, customers',
    '- Ask: what works? what doesn’t? what would you change?',
    '- Look for themes, not one loud voice',
    '',
    '# Diagnose the situation · STARS',
    'Start-up · Turnaround · Accelerated growth',
    'Realignment · Sustaining success',
    '',
    '# Agree expectations with your boss',
    '- Situation, expectations, style, resources, your growth',
    '- Write down 3 goals for day 90',
    '',
    '# Secure early wins',
    '- Pick 1–2 visible problems the team cares about',
    '- Win the right way: with the team, not as a hero',
    '',
    '# Build the team',
    '- Observe real work first; judge roles fairly by day 60',
    '',
    '# 30-60-90 plan',
    'Days 1–30 learn · 31–60 first wins · 61–90 build'
  ];
  var f9At = finder(f9Code, 'first-90-days');
  var F9_PH = [['Days 1–30', 'learn'], ['Days 31–60', 'first wins'], ['Days 61–90', 'build']];
  /* Maya's week: hands-on coding hours before and target */
  var F9_WEEK = 40, F9_CODE = [32, 8];
  var f9Pct = F9_CODE.map(function (h) { return Math.round(100 * h / F9_WEEK); });
  if (f9Pct[0] !== 80 || f9Pct[1] !== 20) throw new Error('first-90-days: week data');
  /* listening tour: [group, who, conversations, x, y, tone] */
  var F9_TOUR = [
    ['Team', 'your 6 engineers', 6, 96, 96, 'green'],
    ['Boss', 'Omar · director', 1, 640, 96, 'amber'],
    ['Peers', 'other team leads', 3, 96, 252, 'purple'],
    ['Customers', 'internal users', 2, 640, 252, 'blue']
  ];
  var F9_TOTAL = sum(F9_TOUR.map(function (t) { return t[2]; }));
  if (F9_TOTAL !== 12) throw new Error('first-90-days: tour data');
  /* themes heard in the tour: [theme, how many of the 12 people raised it, tone] */
  var F9_THEMES = [
    ['Releases are slow and risky', 7, 'red'],
    ['Priorities change every week', 5, 'amber'],
    ['On-call is overloaded', 4, 'amber'],
    ['“Rewrite it all in a new language”', 1, 'gray']
  ];
  F9_THEMES.forEach(function (t, k) {
    if (t[1] > F9_TOTAL || (k && t[1] > F9_THEMES[k - 1][1])) throw new Error('first-90-days: theme data');
  });
  var F9_STARS = [
    ['Start-up', 'build something new', 'gather people & resources'],
    ['Turnaround', 'in clear trouble', 'act fast, stop the losses'],
    ['Accelerated growth', 'growing fast', 'add structure, hire well'],
    ['Realignment', 'drifting toward trouble', 'make the need for change visible'],
    ['Sustaining success', 'doing well', 'protect what works, then build']
  ];
  var F9_PICK = 3;   /* the checkout team's situation */
  var F9_FIVE = ['Situation', 'Expectations', 'Style', 'Resources', 'Your growth'];
  /* early-win candidates: [key, label, impact 1-5, effort 1-5] */
  var F9_WINS = [
    ['A', 'Publish one clear priority list', 4, 1],
    ['B', 'Fix the flaky release tests', 5, 2],
    ['C', 'Rewrite the checkout service', 5, 5],
    ['D', 'Design a new team logo', 1, 1]
  ];
  var f9Score = F9_WINS.map(function (w) { return w[2] / w[3]; });
  var f9Order = range(F9_WINS.length).sort(function (p, q) { return f9Score[q] - f9Score[p]; });
  var F9_CHOSEN = f9Order.filter(function (k) { return F9_WINS[k][2] >= 3; }).slice(0, 2);
  if (F9_CHOSEN.join() !== '0,1') throw new Error('first-90-days: early-win data');
  var f9X = function (effort) { return 120 + (effort - 1) * 72; };
  var f9Y = function (impact) { return 330 - (impact - 1) * 50; };
  /* release lead time in days, four releases before and after the early win */
  var F9_REL = [[3, 4, 2, 3], [1, 1, 1, 1]];
  var f9Rel = F9_REL.map(function (r) { return sum(r) / r.length; });
  if (f9Rel[0] !== 3 || f9Rel[1] !== 1) throw new Error('first-90-days: release data');
  var F9_TEAM = ['Ana', 'Leo', 'Kai', 'Mei', 'Jo', 'Noor'];
  if (F9_TEAM.length !== F9_TOUR[0][2]) throw new Error('first-90-days: team data');
  var F9_PLAN = [
    ['12 listening 1:1s', 'Diagnose: Realignment', '3 goals agreed with Omar'],
    ['Priority list live (win A)', 'Flaky tests fixed by the team (win B)', 'Releases: ' + f9Rel[0] + ' days → ' + f9Rel[1]],
    ['Roles and growth plans for all 6', 'On-call rota rebalanced', 'Day-90 review with Omar']
  ];

  var F9_ALL = ['f1-maya', 'f1-old', 'f1-new', 'f1-hrs', 'f1-cnt', 'f1-qs', 'f1-th', 'f1-sn', 'f1-omar', 'f1-five', 'f1-bm', 'f1-bo', 'f1-goal',
    'f1-grid', 'f1-ax', 'f1-ay', 'f1-wins', 'f1-hero', 'f1-good', 'f1-res', 'f1-obs', 'f1-moral']
    .concat(ids('f1-p', 3), ids('f1-g', F9_TOUR.length), ids('f1-gt', F9_TOUR.length), ids('f1-st', F9_STARS.length),
      ids('f1-c', F9_WINS.length), ids('f1-tm', F9_TEAM.length), ids('f1-q', 3));
  var F9_PHS = ids('f1-p', 3).join(' ');
  var f9Phase = function (a, k) {
    range(3).forEach(function (j) {
      tone(a, 'f1-p' + j, (k === 3 || j === k) ? (k === 3 ? 'green' : 'blue') : 'gray');
      if (j === k) a.add('f1-p' + j, 'ld4-on'); else a.rm('f1-p' + j, 'ld4-on');
    });
  };
  var F9_SN = ['One loud voice wants a rewrite — note it, but act on the patterns',
    'Realignment: many people don’t feel the problem yet → show the data before changing things'];
  var f9Sn = function (a, k) { a.text('f1-sn', F9_SN[k]); if (k) { a.move('f1-sn', 100, 250); a.css('f1-sn', 'width', '600px'); } else { a.move('f1-sn', 140, 300); a.css('f1-sn', 'width', '520px'); } };
  var f9Maya = function (a, boss) { if (boss) a.move('f1-maya', 150, 266); else a.move('f1-maya', 368, 150); };
  var f9Wires = function (a, on) { range(F9_TOUR.length).forEach(function (k) { if (on) a.draw('f1-w' + k); else a.rm('f1-w' + k, 'drawn'); }); };
  var F9_TOURV = 'f1-maya f1-cnt ' + ids('f1-g', F9_TOUR.length).join(' ') + ' ' + ids('f1-gt', F9_TOUR.length).join(' ');
  var F9_GRIDV = 'f1-grid f1-ax f1-ay f1-wins ' + ids('f1-c', F9_WINS.length).join(' ');

  S.push({
    level: 'pro', id: 'first-90-days', title: 'Your First 90 Days', pillar: 'Transitions', file: 'first-90-days.md',
    tag: 'Step into a new leadership role: <b>learn fast</b>, agree expectations, win early — the right way.',
    code: f9Code.join('\n'),
    html: svg(F9_TOUR.map(function (t, k) {
      return wire('f1-w' + k, 'M 400 214 L ' + (t[3] + 32) + ' ' + (t[4] + 32), { cls: 'dashed', marker: 'none' });
    }).join('')) +
      F9_PH.map(function (p, k) {
        return I('f1-p' + k, 40 + k * 204, 14, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 192, cls: 'ld4-ph gray hidden' });
      }).join('') +
      /* step 1: the old job and the new job */
      fig('f1-maya', 368, 150, 'Maya', 'new team lead', 'blue ld4-mgr') +
      I('f1-old', 40, 96, '<div class="hd">Old job · senior engineer</div>' + li('Write the hardest code myself') + li('Fix bugs at night') + li('Success = my own output'),
        { w: 290, cls: 'card red hidden' }) +
      I('f1-new', 470, 96, '<div class="hd">New job · team lead</div>' + li('Set direction and priorities') + li('Grow people, remove blockers') + li('Success = the team’s results'),
        { w: 290, cls: 'card green hidden' }) +
      I('f1-hrs', 150, 272, '<div class="hd">Hands-on coding · hours per week (of ' + F9_WEEK + ')</div>' +
        bars([['before · ' + f9Pct[0] + '%', F9_CODE[0], 'red'], ['target · ' + f9Pct[1] + '%', F9_CODE[1], 'green']], F9_WEEK, ' h'),
        { w: 500, cls: 'card gray hidden' }) +
      /* step 2: listening tour */
      F9_TOUR.map(function (t, k) {
        return fig('f1-g' + k, t[3], t[4], t[0], t[1], t[5]) +
          tag('f1-gt' + k, t[3] - 33, t[4] + 104, 130, t[2] + ' one-to-one' + (t[2] > 1 ? 's' : ''), t[5]);
      }).join('') +
      tag('f1-cnt', 250, 330, 300, F9_TOTAL + ' conversations in 3 weeks', 'blue') +
      /* step 3: questions and themes */
      I('f1-qs', 40, 90, '<div class="hd">Same 3 questions for everyone</div>' + li('What works well here?') + li('What doesn’t work?') + li('If you were me, what would you change?'),
        { w: 300, cls: 'card blue hidden' }) +
      I('f1-th', 362, 90, '<div class="hd">Themes · how many of ' + F9_TOTAL + ' raised it</div>' +
        bars(F9_THEMES.map(function (t) { return [t[0], t[1], t[2]]; }), F9_TOTAL), { w: 398, cls: 'card gray hidden' }) +
      tag('f1-sn', 140, 300, 520, '', 'amber') +
      /* step 4: STARS */
      F9_STARS.map(function (s, k) {
        return I('f1-st' + k, 40 + k * 146, 90, '<b>' + s[0] + '</b><span>' + s[1] + '</span><small>→ ' + s[2] + '</small>', { w: 136, h: 132, cls: 'ld4-tile gray hidden' });
      }).join('') +
      /* step 5: boss conversation */
      fig('f1-omar', 600, 266, 'Omar', 'your boss · director', 'amber ld4-mgr') +
      I('f1-five', 40, 86, F9_FIVE.map(function (f, k) { return '<span class="chip amber">' + (k + 1) + ' · ' + f + '</span>'; }).join(''), { w: 720, cls: 'ld4-row hidden' }) +
      bub('f1-bm', 40, 150, 330, 'bl', 'blue') +
      bub('f1-bo', 430, 150, 330, 'br', 'amber') +
      tag('f1-goal', 180, 372, 440, '✍ 3 written goals for day 90 — agreed by both', 'green') +
      /* step 6: early wins grid */
      I('f1-grid', 40, 70, '<span class="region-l">early-win candidates</span>', { w: 400, h: 318, cls: 'region hidden' }) +
      I('f1-ay', 50, 100, '↑ impact', { cls: 'ld4-lab hidden' }) +
      I('f1-ax', 330, 362, 'effort →', { cls: 'ld4-lab hidden' }) +
      F9_WINS.map(function (w, k) {
        return I('f1-c' + k, f9X(w[3]) - 15, f9Y(w[2]) - 15, w[0], { w: 30, h: 30, cls: 'ld4-dot gray hidden' });
      }).join('') +
      I('f1-wins', 462, 70, '<div class="hd">Score = impact ÷ effort</div>' + f9Order.map(function (k) {
        var w = F9_WINS[k], ok = F9_CHOSEN.indexOf(k) !== -1;
        return li('<b>' + w[0] + '</b> ' + w[1] + '<br><small>' + w[2] + ' ÷ ' + w[3] + ' = ' + (+f9Score[k].toFixed(1)) + (ok ? ' · ✓ pick' : '') + '</small>', ok ? 'ld4-yes' : '');
      }).join('') + li('C is important but slow: plan it for later, don’t start with it.', 'ld4-dim'), { w: 298, cls: 'card gray hidden' }) +
      /* step 7: hero vs team win */
      I('f1-hero', 40, 90, '<div class="hd">✗ Hero win</div>' + li('Maya fixes the tests herself at midnight') + li('Team learns: “wait for the boss”') + li('Next problem lands on Maya again'),
        { w: 340, cls: 'card red hidden' }) +
      I('f1-good', 420, 90, '<div class="hd">✓ Team win</div>' + li('Ana and Leo own the fix') + li('Maya gets them 2 sprints of time and clears a blocker') + li('Team learns: “we fix our own problems”'),
        { w: 340, cls: 'card green hidden' }) +
      tag('f1-res', 170, 310, 460, 'Average release time: ' + f9Rel[0] + ' days → ' + f9Rel[1] + ' day by day 55', 'green') +
      /* step 8: build the team */
      F9_TEAM.map(function (n, k) { return fig('f1-tm' + k, 60 + k * 118, 96, n, 'engineer', 'green'); }).join('') +
      I('f1-obs', 110, 236, '<div class="hd">Observe first, then decide fairly</div>' +
        li('Watch real work for weeks, not one meeting') + li('Ask each person: strengths, goals, what drains them') +
        li('Separate “wrong role” from “needs support” — and act kindly, with HR when needed'), { w: 580, cls: 'card purple hidden' }) +
      /* step 9: 30-60-90 plan */
      F9_PLAN.map(function (col, k) {
        return I('f1-q' + k, 40 + k * 244, 90, '<div class="hd">' + F9_PH[k][0] + ' · ' + F9_PH[k][1] + '</div>' + col.map(function (c) { return li('✓ ' + c); }).join(''),
          { w: 232, cls: 'card ' + ['blue', 'amber', 'green'][k] + ' hidden' });
      }).join('') +
      moral('f1-moral', 'Learn first, win small with the team, then build'),
    steps: [
      { line: f9At('Promote yourself', '- Your value now'), say: 'Maya was the best engineer; now she leads the team. Step one: <b>promote yourself</b> — let go of the old job.', run: function (a) {
        f9Phase(a, 0); f9Wires(a, false); mood(a, 'f1-maya', null); f9Maya(a, false);
        paint(a, F9_ALL, F9_PHS + ' f1-maya f1-old f1-new f1-hrs');
      }, wait: 4000 },
      { line: f9At('- Listening tour'), say: 'Weeks 1–3: a <b>listening tour</b>. Maya has one-to-ones with her team, boss, peers and customers.', run: function (a) {
        f9Phase(a, 0); f9Wires(a, true); mood(a, 'f1-maya', null); f9Maya(a, false);
        paint(a, F9_ALL, F9_PHS + ' ' + F9_TOURV);
        F9_TOUR.forEach(function (t, k) { a.later(200 + k * 300, function () { a.send('f1-maya', 'f1-g' + k, '1:1'); }); });
      }, wait: 3800 },
      { line: f9At('- Ask:', '- Look for themes'), say: 'She asks everyone the <b>same three questions</b>, then looks for <b>themes</b> — not the loudest voice.', run: function (a) {
        f9Phase(a, 0); f9Wires(a, false); f9Sn(a, 0);
        paint(a, F9_ALL, F9_PHS + ' f1-qs f1-th f1-sn');
      }, wait: 4200 },
      { line: f9At('# Diagnose', 'Start-up', 'Realignment'), say: 'Diagnose with <b>STARS</b>. Shipping works today, but it gets slower each month: a <b>Realignment</b>.', run: function (a) {
        f9Phase(a, 0);
        range(F9_STARS.length).forEach(function (k) { tone(a, 'f1-st' + k, k === F9_PICK ? 'amber' : 'gray'); if (k === F9_PICK) a.add('f1-st' + k, 'ld4-on'); else a.rm('f1-st' + k, 'ld4-on'); });
        f9Sn(a, 1);
        paint(a, F9_ALL, F9_PHS + ' f1-sn ' + ids('f1-st', F9_STARS.length).join(' '));
      }, wait: 4200 },
      { line: f9At('# Agree expectations', '- Situation', '- Write down'), say: 'Then the key relationship: agree <b>expectations</b> with her boss — and write the goals down.', run: function (a) {
        f9Phase(a, 0); mood(a, 'f1-maya f1-omar', 'hap');
        a.text('f1-bm', '“What does success look like on day 90? How do you like updates?”');
        a.text('f1-bo', '“Faster, safer releases. A short written update every Friday.”');
        f9Maya(a, true);
        paint(a, F9_ALL, F9_PHS + ' f1-maya f1-omar f1-five f1-bm f1-bo f1-goal');
      }, wait: 4400 },
      { line: f9At('# Secure early wins', '- Pick 1–2'), say: 'Early wins: score each problem by <b>impact ÷ effort</b> and pick 1–2 the team cares about.', run: function (a) {
        f9Phase(a, 1); mood(a, 'f1-maya f1-omar', null); f9Maya(a, false);
        F9_WINS.forEach(function (w, k) { tone(a, 'f1-c' + k, F9_CHOSEN.indexOf(k) !== -1 ? 'green' : 'gray'); });
        paint(a, F9_ALL, F9_PHS + ' ' + F9_GRIDV);
        F9_CHOSEN.forEach(function (k, j) { a.later(400 + j * 400, function () { a.flash('f1-c' + k); }); });
      }, wait: 4400 },
      { line: f9At('- Win the right way'), say: 'Win <b>the right way</b>: a hero fix teaches the team to wait; a team fix teaches them they can.', run: function (a) {
        f9Phase(a, 1);
        paint(a, F9_ALL, F9_PHS + ' f1-hero f1-good f1-res');
      }, wait: 4200 },
      { line: f9At('# Build the team', '- Observe real work'), say: 'Build the team: <b>observe real work</b> before judging, and decide on roles fairly by about day 60.', run: function (a) {
        f9Phase(a, 2); mood(a, ids('f1-tm', F9_TEAM.length).join(' '), null);
        paint(a, F9_ALL, F9_PHS + ' f1-obs ' + ids('f1-tm', F9_TEAM.length).join(' '));
      }, wait: 4000 },
      { line: f9At('# 30-60-90', 'Days 1–30'), say: 'Put it together as a <b>30-60-90 plan</b>: learn, then first wins, then build.', run: function (a) {
        f9Phase(a, 3);
        paint(a, F9_ALL, F9_PHS + ' f1-q0 f1-q1 f1-q2 f1-moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 2. Leading through a crisis ======================= */
  var crCode = [
    '# Leading through a crisis',
    'Priorities: people → stop harm → restore → explain',
    '',
    '# The first 30 minutes',
    'Stabilise: safety and people first',
    'Take charge calmly: name one incident lead',
    '- Separate roles: lead, fixers, communicator, scribe',
    '- One channel, one log',
    '',
    '# Communicate early and often',
    '- Say what you know, what you don’t, what you’re doing',
    '- Give the time of the next update — and keep it',
    '- Update on a fixed rhythm, even with no news',
    '',
    '# Decide with incomplete information',
    '- Make reversible moves fast; protect one-way doors',
    '- Chaos: act → sense → respond (Cynefin)',
    '',
    '# Look after people',
    '- Rotate shifts; hand over in writing',
    '- Show calm; name the stress',
    '',
    '# After the crisis',
    '- Blameless review: what happened, why, what changes',
    '- Thank people; fix the system, not the person'
  ];
  var crAt = finder(crCode, 'crisis-leadership');
  /* minutes after 09:00 on sale day at ShopCo */
  var CR = { alert: 12, lead: 18, rollback: 30, restored: 100 };
  var CR_UPD = [25, 55, 85, 105];
  var CR_ERR = [[12, 38, 'alert'], [50, 4, 'after rollback'], [100, 0, 'promo cache off']];
  (function () {
    if (CR_UPD[0] - CR.alert > 15) throw new Error('crisis-leadership: first update data');
    for (var k = 1; k < CR_UPD.length; k++) if (CR_UPD[k] - CR_UPD[k - 1] > 30) throw new Error('crisis-leadership: update rhythm data');
    for (var j = 1; j < CR_ERR.length; j++) if (CR_ERR[j][1] >= CR_ERR[j - 1][1]) throw new Error('crisis-leadership: error data');
    if (CR_ERR[CR_ERR.length - 1][0] !== CR.restored || CR_ERR[CR_ERR.length - 1][1] !== 0) throw new Error('crisis-leadership: restore data');
    if (CR_UPD[CR_UPD.length - 1] < CR.restored) throw new Error('crisis-leadership: all-clear data');
  })();
  var hm = function (m) { var t = 540 + m, h = Math.floor(t / 60), mm = t % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; };
  var CR_SPAN = 120;
  var CR_PEOPLE = [['Ana', 'engineer', 70, 'green'], ['Leo', 'engineer', 220, 'green'], ['Sam', 'eng manager', 370, 'blue ld4-mgr'], ['Kai', 'support lead', 520, 'purple'], ['Mei', 'engineer', 670, 'green']];
  var CR_ROLES = [
    ['Incident lead', 'Sam', 'decides, sets priorities, keeps calm', 'blue'],
    ['Fixers', 'Ana · Leo', 'investigate and repair', 'green'],
    ['Communicator', 'Kai', 'updates customers and leaders', 'purple'],
    ['Scribe', 'Mei', 'logs times, facts and decisions', 'amber']
  ];
  /* if it runs all day: [name, role, from hour, to hour] */
  var CR_ROTA = [['Sam', 'lead', 9, 13], ['Priya', 'lead', 13, 17], ['Ana', 'fixer', 9, 13], ['Leo', 'fixer', 9, 13], ['Mei', 'fixer', 13, 17], ['Jo', 'fixer', 13, 17]];
  (function () {
    CR_ROTA.forEach(function (r) { if (r[3] - r[2] > 4) throw new Error('crisis-leadership: rota length data'); });
    for (var h = 9; h < 17; h++) {
      var on = CR_ROTA.filter(function (r) { return r[2] <= h && h < r[3]; });
      if (on.filter(function (r) { return r[1] === 'lead'; }).length !== 1 || on.length < 2) throw new Error('crisis-leadership: rota cover data');
    }
  })();
  var crTl = function () {
    var ev = [[CR.alert, 'red', 'alert', 0], [CR.lead, 'purple', 'lead named', 1], [CR.restored, 'green', 'restored', 1]]
      .concat(CR_UPD.map(function (m, k) { return [m, 'blue', 'update ' + (k + 1), k % 2 === 0 ? 0 : 0]; }));
    return '<div class="hd">Sale day · 09:00 → 11:00</div><div class="ld4-tl"><span class="ld4-tla"></span>' +
      ev.map(function (e) {
        return '<span class="ld4-ev ' + e[1] + (e[3] ? ' ld4-dn' : '') + '" style="left:' + (100 * e[0] / CR_SPAN).toFixed(2) + '%"><i></i><b>' + hm(e[0]) + '</b><small>' + e[2] + '</small></span>';
      }).join('') +
      [0, 30, 60, 90, 120].map(function (m) { return '<em style="left:' + (100 * m / CR_SPAN) + '%">' + hm(m) + '</em>'; }).join('') + '</div>';
  };
  var crRota = function () {
    return '<div class="hd">If it runs all day: shifts of 4 h or less</div>' + CR_ROTA.map(function (r) {
      return '<div class="ld4-rr ' + (r[1] === 'lead' ? 'blue' : 'green') + '"><span>' + r[0] + ' · ' + r[1] + '</span><span class="ld4-rt"><i style="left:' +
        (100 * (r[2] - 9) / 8) + '%;width:' + (100 * (r[3] - r[2]) / 8) + '%">' + r[2] + ':00–' + r[3] + ':00</i></span></div>';
    }).join('');
  };
  var CR_ALL = ['f2-ban', 'f2-pri', 'f2-sale', 'f2-b0', 'f2-b1', 'f2-b2', 'f2-bs', 'f2-one', 'f2-upd', 'f2-tip', 'f2-tl', 'f2-rh', 'f2-oA', 'f2-oB', 'f2-door',
    'f2-loop', 'f2-err', 'f2-rota', 'f2-calm', 'f2-rev', 'f2-thx', 'f2-moral']
    .concat(ids('f2-p', CR_PEOPLE.length), ids('f2-r', CR_ROLES.length));
  var CR_PPL = ids('f2-p', CR_PEOPLE.length).join(' ');
  var crBan = function (a, ok) {
    var last = CR_ERR[CR_ERR.length - 1];
    a.text('f2-ban', ok ? '<b>' + hm(last[0]) + '</b> · Payments restored · ' + last[1] + '% errors' : '<b>' + hm(CR_ERR[0][0]) + '</b> · Payments failing · ' + CR_ERR[0][1] + '% of checkouts');
    tone(a, 'f2-ban', ok ? 'green' : 'red');
  };

  S.push({
    level: 'pro', id: 'crisis-leadership', title: 'Leading through a Crisis', pillar: 'Crisis', file: 'incident-lead.md',
    tag: 'When things break: <b>take charge calmly</b>, split roles, update on a rhythm and learn without blame.',
    code: crCode.join('\n'),
    html: I('f2-ban', 40, 14, '', { w: 600, cls: 'ld4-ban red hidden' }) +
      I('f2-pri', 40, 76, '<div class="hd">Priorities, in order</div>' + li('<b>1</b> People and safety') + li('<b>2</b> Stop the harm getting bigger') + li('<b>3</b> Restore the service') + li('<b>4</b> Explain and learn'),
        { w: 320, cls: 'card red hidden' }) +
      tag('f2-sale', 400, 130, 370, 'Sale day · customers can’t pay · phones ringing', 'red') +
      CR_PEOPLE.map(function (p, k) { return fig('f2-p' + k, p[2], 276, p[0], p[1], p[3]); }).join('') +
      bub('f2-b0', 20, 170, 180, 'bl', 'green') +
      bub('f2-b1', 180, 100, 190, 'bl', 'green') +
      bub('f2-b2', 470, 170, 200, 'bl', 'purple') +
      bub('f2-bs', 220, 150, 360, 'bc', 'blue') +
      CR_ROLES.map(function (r, k) {
        return I('f2-r' + k, 40 + k * 182, 80, '<b>' + r[0] + '</b><span>' + r[1] + '</span><small>' + r[2] + '</small>', { w: 170, h: 120, cls: 'ld4-tile ' + r[3] + ' hidden' });
      }).join('') +
      tag('f2-one', 150, 226, 500, 'One lead · one chat channel · one shared log', 'blue') +
      I('f2-upd', 110, 76, '<div class="hd">Status update · ' + hm(CR_UPD[0]) + ' · from Kai</div>' +
        li('<b>Known:</b> since ' + hm(CR.alert) + ', about ' + CR_ERR[0][1] + '% of card payments fail.') +
        li('<b>Not known yet:</b> the cause. No data has been lost so far.') +
        li('<b>Doing:</b> rolling back yesterday’s release.') +
        li('<b>Next update:</b> ' + hm(CR_UPD[1]) + ' — even if there is no news.'), { w: 580, cls: 'card purple hidden' }) +
      tag('f2-tip', 150, 320, 500, 'Plain words · no guessing · no blame · a time for the next update', 'purple') +
      I('f2-tl', 40, 80, '', { w: 720, cls: 'card gray hidden' }) +
      tag('f2-rh', 130, 290, 540, CR_UPD.length + ' updates, never more than 30 min apart — “no news yet” is news too', 'blue') +
      I('f2-oA', 40, 76, '<div class="hd">✓ Roll back yesterday’s release</div>' + li('Two-way door: can be redone in 10 min') + li('Low risk, may fix it') + li('Do it now', 'ld4-yes'),
        { w: 340, cls: 'card green hidden' }) +
      I('f2-oB', 420, 76, '<div class="hd">✗ Edit payment records by hand</div>' + li('One-way door: may lose orders') + li('Hard to undo, easy to get wrong') + li('Not under pressure — needs a review', 'ld4-no'),
        { w: 340, cls: 'card red hidden' }) +
      tag('f2-door', 140, 300, 520, 'Move fast on what you can undo; slow down on what you can’t', 'amber') +
      I('f2-loop', 40, 80, '<div class="hd">Chaos: act → sense → respond</div>' +
        '<div class="ld4-loop"><span class="blue">act</span><i>→</i><span class="amber">sense</span><i>→</i><span class="green">respond</span><i>↺</i></div>' +
        li('In chaos there is no time for full analysis.') + li('Take a safe step, watch the result, adjust.'), { w: 320, cls: 'card gray hidden' }) +
      I('f2-err', 390, 80, '<div class="hd">Failed payments · %</div>' + bars(CR_ERR.map(function (e, k) {
        return [hm(e[0]) + ' · ' + e[2], e[1], ['red', 'amber', 'green'][k]];
      }), CR_ERR[0][1], '%'), { w: 370, cls: 'card gray hidden' }) +
      I('f2-rota', 40, 76, '', { w: 430, cls: 'card gray hidden' }) +
      I('f2-calm', 494, 76, '<div class="hd">Show calm</div>' + li('Slow voice, clear asks') + li('Name it: “This is hard, and we have a plan.”') + li('Breaks and food — no heroes all night'),
        { w: 266, cls: 'card purple hidden' }) +
      I('f2-rev', 40, 76, '<div class="hd">Blameless review · 3 days later</div>' +
        li('<b>What happened:</b> payments failed ' + hm(CR.alert) + '–' + hm(CR.restored) + ' on sale day') +
        li('<b>Why:</b> a promo cache setting changed with no test — the process allowed it') +
        li('<b>What changes:</b> test for cache settings (Leo, Fri) · staged rollouts (Ana) · status-page template (Kai)'),
        { w: 720, cls: 'card green hidden' }) +
      tag('f2-thx', 170, 300, 460, '“Thank you, all of you.” — fix the system, not the person', 'green') +
      moral('f2-moral', 'Calm lead, clear roles, steady updates, blameless learning'),
    steps: [
      { line: crAt('Priorities:', 'Stabilise'), say: 'Sale day at ShopCo: payments start failing. First, <b>stabilise</b> — people and safety, then stop the harm.', run: function (a) {
        crBan(a, false); mood(a, CR_PPL, 'sad');
        paint(a, CR_ALL, 'f2-ban f2-pri f2-sale ' + CR_PPL);
      }, wait: 4000 },
      { line: crAt('Take charge calmly'), say: 'Everyone jumps in at once. Sam <b>takes charge calmly</b>: “I’m the incident lead.”', run: function (a) {
        crBan(a, false); mood(a, CR_PPL, 'sad');
        a.text('f2-b0', '“Is it the database?”'); a.text('f2-b1', '“I’ll restart everything!”'); a.text('f2-b2', '“Should we tell customers?”');
        a.text('f2-bs', '“I’m incident lead. Let’s split roles — two minutes.”');
        paint(a, CR_ALL, 'f2-ban f2-b0 f2-b1 f2-b2 ' + CR_PPL);
        a.later(1500, function () { a.hide('f2-b0 f2-b1 f2-b2'); a.show('f2-bs'); mood(a, CR_PPL, null); });
      }, wait: 4200 },
      { line: crAt('- Separate roles', '- One channel'), say: 'Clear <b>roles</b>: one lead, fixers, a communicator and a scribe — in one channel, with one log.', run: function (a) {
        crBan(a, false);
        paint(a, CR_ALL, 'f2-ban f2-one ' + ids('f2-r', CR_ROLES.length).join(' '));
      }, wait: 4000 },
      { line: crAt('- Say what you know', '- Give the time'), say: 'The first update says what is <b>known</b>, what is <b>not known</b>, what is being done — and <b>when</b> the next update comes.', run: function (a) {
        crBan(a, false);
        paint(a, CR_ALL, 'f2-ban f2-upd f2-tip');
      }, wait: 4400 },
      { line: crAt('- Update on a fixed rhythm'), say: 'Updates come on a <b>fixed rhythm</b>. Silence makes people guess; a steady beat builds trust.', run: function (a) {
        crBan(a, false); a.text('f2-tl', crTl());
        paint(a, CR_ALL, 'f2-ban f2-tl f2-rh');
      }, wait: 4200 },
      { line: crAt('- Make reversible'), say: 'Decide without all the facts: take the <b>reversible</b> step fast; protect the one-way doors.', run: function (a) {
        crBan(a, false);
        paint(a, CR_ALL, 'f2-ban f2-oA f2-oB f2-door');
      }, wait: 4200 },
      { line: crAt('- Chaos:'), say: 'In chaos, <b>act → sense → respond</b>. The rollback helps; turning off the promo cache finishes the job.', run: function (a) {
        crBan(a, true);
        paint(a, CR_ALL, 'f2-ban f2-loop f2-err');
      }, wait: 4400 },
      { line: crAt('# Look after people', '- Rotate shifts', '- Show calm'), say: 'Look after <b>people</b>: if it runs long, rotate shifts with written handovers, and show calm.', run: function (a) {
        crBan(a, true); a.text('f2-rota', crRota());
        paint(a, CR_ALL, 'f2-ban f2-rota f2-calm');
      }, wait: 4400 },
      { line: crAt('- Blameless review', '- Thank people'), say: 'Afterwards: a <b>blameless review</b> and real thanks. Fix the system, not the person.', run: function (a) {
        crBan(a, true);
        paint(a, CR_ALL, 'f2-ban f2-rev f2-thx f2-moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 3. Growing future leaders ======================= */
  var lpCode = [
    '# The leadership pipeline (Charan, Drotter & Noel)',
    'Each step up is a turn: new skills, time use, values',
    '1 Manage self → manage others',
    '2 Manage others → manage managers',
    '3 Manage managers → lead a function',
    '- Biggest trap: still doing the old job',
    '',
    '# Spot potential',
    '- Signs: learns fast, good judgement, lifts others',
    '- Not just: the loudest voice or the best coder',
    '- 9-box: performance × potential — a talk starter, check for bias',
    '',
    '# Develop with 70-20-10',
    '70% stretch work · 20% coaching & feedback · 10% courses',
    '',
    '# Give real stretch',
    '- Lead a project, run a meeting, mentor a new joiner',
    '- Safety net: regular check-ins, not rescue',
    '',
    '# Plan succession',
    '- At least one “ready soon” person for each key role',
    '- Ask people about their goals; not everyone wants to manage'
  ];
  var lpAt = finder(lpCode, 'leadership-pipeline');
  var LP_STEPS = [['Manage self', 'own work'], ['Manage others', 'first-line lead'], ['Manage managers', 'leader of leads'], ['Lead a function', 'head of an area']];
  var lpSX = function (k) { return 250 + k * 132; }, lpSY = function (k) { return 330 - k * 58; };
  var LP_TURNS = [
    ['Turn 1 · self → others', ['<b>Skills:</b> plan, delegate, coach, give feedback', '<b>Time:</b> make time for 1:1s and the team', '<b>Values:</b> others’ success is my success']],
    ['Turns 2–3 · leading leaders', ['<b>Turn 2:</b> choose and coach first-line leads; judge them by how they lead', '<b>Turn 3:</b> lead work you never did yourself; think across teams and years']]
  ];
  /* Ravi's first months as a lead: hours per week (of 40) spent doing vs leading */
  var LP_WEEK = 40, LP_DO = [24, 8];
  var lpDoPct = LP_DO.map(function (h) { return Math.round(100 * h / LP_WEEK); });
  if (lpDoPct[0] !== 60 || lpDoPct[1] !== 20) throw new Error('leadership-pipeline: week data');
  /* 9-box: [name, performance 1-3, potential 1-3] */
  var LP_9 = [['Lina', 3, 3], ['Ravi', 2, 3], ['Ben', 3, 1], ['Sara', 2, 2], ['Tom', 1, 2], ['Ira', 3, 2]];
  (function () {
    var seen = {};
    LP_9.forEach(function (p) {
      var key = p[1] + '-' + p[2];
      if (seen[key] || p[1] < 1 || p[1] > 3 || p[2] < 1 || p[2] > 3) throw new Error('leadership-pipeline: 9-box data');
      seen[key] = 1;
    });
  })();
  var LP_GROW = LP_9.filter(function (p) { return p[2] === 3; }).map(function (p) { return p[0]; });
  if (LP_GROW.join() !== 'Lina,Ravi') throw new Error('leadership-pipeline: grow-now data');
  var LP_BOX = { x: 70, y: 84, c: 100 };   /* grid origin and cell size */
  /* Lina's development plan for a quarter: [part, hours, what, tone] */
  var LP_PLAN = [['Stretch work', 56, 'leads the checkout migration', 'blue'], ['Coaching & feedback', 16, 'mentor every 2 weeks · feedback after each demo', 'green'], ['Courses', 8, 'a short leadership course', 'amber']];
  var LP_HRS = sum(LP_PLAN.map(function (p) { return p[1]; }));
  var lpPct = LP_PLAN.map(function (p) { return Math.round(100 * p[1] / LP_HRS); });
  if (lpPct.join() !== '70,20,10') throw new Error('leadership-pipeline: 70-20-10 data');
  /* stretch ladder: [week, task] */
  var LP_STRETCH = [[1, 'Runs the stand-up'], [3, 'Runs the retro'], [6, 'Leads a small project'], [9, 'Mentors a new joiner']];
  for (var ls = 1; ls < LP_STRETCH.length; ls++) if (LP_STRETCH[ls][0] <= LP_STRETCH[ls - 1][0]) throw new Error('leadership-pipeline: stretch data');
  /* succession: [key role, ready now, ready soon (6–12 months), later] */
  var LP_SUCC = [['Team lead · Checkout', 0, 2, 1], ['Team lead · Search', 1, 1, 0], ['Head of Platform', 0, 0, 2], ['Eng manager · Payments', 1, 0, 1]];
  var LP_GAP = LP_SUCC.map(function (r, k) { return r[1] + r[2] === 0 ? k : -1; }).filter(function (k) { return k >= 0; });
  if (LP_GAP.join() !== '2') throw new Error('leadership-pipeline: succession data');

  var LP_ALL = ['f3-ravi', 'f3-side', 'f3-hrs', 'f3-br', 'f3-yes', 'f3-no', 'f3-grid', 'f3-ax', 'f3-ay', 'f3-key', 'f3-plan', 'f3-mentor', 'f3-bm', 'f3-succ', 'f3-moral']
    .concat(ids('f3-s', LP_STEPS.length), ids('f3-n', LP_9.length), ids('f3-x', LP_STRETCH.length));
  var LP_STAIRS = ids('f3-s', LP_STEPS.length).join(' ');
  var lpStep = function (a, on) {
    range(LP_STEPS.length).forEach(function (k) {
      var hit = on.indexOf(k) !== -1;
      tone(a, 'f3-s' + k, hit ? 'blue' : 'gray');
      if (hit) a.add('f3-s' + k, 'ld4-on'); else a.rm('f3-s' + k, 'ld4-on');
    });
  };
  var lpRavi = function (a, k) { a.move('f3-ravi', lpSX(k) + 24, lpSY(k) - 104); };
  var lpSide = function (a, t) { a.text('f3-side', '<div class="hd">' + LP_TURNS[t][0] + '</div>' + LP_TURNS[t][1].map(function (l) { return li(l); }).join('')); };

  S.push({
    level: 'pro', id: 'leadership-pipeline', title: 'Growing Future Leaders', pillar: 'Talent', file: 'growing-leaders.md',
    tag: 'Build the next leaders on purpose: spot potential, give <b>real stretch</b>, and plan succession.',
    code: lpCode.join('\n'),
    html: LP_STEPS.map(function (s, k) {
      return I('f3-s' + k, lpSX(k), lpSY(k), '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 136, h: 54, cls: 'ld4-step gray hidden' });
    }).join('') +
      fig('f3-ravi', lpSX(0) + 24, lpSY(0) - 104, 'Ravi', 'engineer → lead', 'blue') +
      I('f3-side', 30, 70, '', { w: 300, cls: 'card blue hidden' }) +
      /* the trap */
      I('f3-hrs', 40, 230, '<div class="hd">Ravi · hours per week doing the old job (of ' + LP_WEEK + ')</div>' +
        bars([['month 1 · ' + lpDoPct[0] + '%', LP_DO[0], 'red'], ['goal · ' + lpDoPct[1] + '%', LP_DO[1], 'green']], LP_WEEK, ' h'), { w: 480, cls: 'card gray hidden' }) +
      bub('f3-br', 40, 120, 330, 'bl', 'red') +
      /* spot potential */
      I('f3-yes', 40, 80, '<div class="hd">✓ Signs of potential</div>' + li('Learns fast from new situations') + li('Good judgement when things are unclear') + li('Lifts others: helps, shares credit') + li('Wants the role — ask, don’t assume'),
        { w: 340, cls: 'card green hidden' }) +
      I('f3-no', 420, 80, '<div class="hd">✗ Not enough on its own</div>' + li('The loudest voice in meetings') + li('The best individual coder') + li('Looks or sounds like current leaders') + li('Longest time in the team'),
        { w: 340, cls: 'card red hidden' }) +
      /* 9-box */
      I('f3-grid', LP_BOX.x, LP_BOX.y, range(9).map(function (c) {
        var col = c % 3, row = 2 - Math.floor(c / 3);
        return '<span class="ld4-cell' + (row === 2 ? ' ld4-hot' : '') + '" style="left:' + (col * LP_BOX.c) + 'px;top:' + ((2 - row) * LP_BOX.c) + 'px"></span>';
      }).join(''), { w: LP_BOX.c * 3, h: LP_BOX.c * 3, cls: 'ld4-nine hidden' }) +
      I('f3-ay', 20, 64, '↑ potential', { cls: 'ld4-lab hidden' }) +
      I('f3-ax', 250, 392, 'performance →', { cls: 'ld4-lab hidden' }) +
      LP_9.map(function (p, k) {
        return I('f3-n' + k, LP_BOX.x + (p[1] - 1) * LP_BOX.c + 14, LP_BOX.y + (3 - p[2]) * LP_BOX.c + 30, p[0], { w: 72, cls: 'ld4-pill gray hidden' });
      }).join('') +
      I('f3-key', 404, 84, '<div class="hd">Use the 9-box with care</div>' +
        li('<b>Grow now</b> (top row): ' + LP_GROW.join(', ') + ' — give stretch', 'ld4-yes') +
        li('<b>Ben</b>: top performer, happy where he is — a valued expert path') +
        li('Ratings are opinions: bring evidence, compare with peers, check for bias') +
        li('Then talk with each person about their goals'), { w: 356, cls: 'card gray hidden' }) +
      /* 70-20-10 */
      I('f3-plan', 40, 80, '<div class="hd">Lina’s plan for one quarter · ' + LP_HRS + ' hours of growth</div>' +
        '<div class="ld4-seg">' + LP_PLAN.map(function (p, k) { return '<span class="' + p[3] + '" style="width:' + lpPct[k] + '%">' + lpPct[k] + '%</span>'; }).join('') + '</div>' +
        LP_PLAN.map(function (p, k) { return li('<b>' + lpPct[k] + '% · ' + p[0] + '</b> (' + p[1] + ' h): ' + p[2]); }).join(''),
        { w: 720, cls: 'card gray hidden' }) +
      /* stretch ladder */
      LP_STRETCH.map(function (s, k) {
        return I('f3-x' + k, 40 + k * 130, 238 - k * 44, '<b>Week ' + s[0] + '</b><small>' + s[1] + '</small><i>✓ check-in</i>', { w: 120, h: 90 + k * 44, cls: 'ld4-rung green hidden' });
      }).join('') +
      fig('f3-mentor', 650, 260, 'Dana', 'mentor', 'amber ld4-mgr') +
      bub('f3-bm', 560, 110, 220, 'br', 'amber') +
      /* succession */
      I('f3-succ', 40, 76, '<div class="hd">Succession · key roles</div><table class="ld4-tbl"><tr><th>Role</th><th>ready now</th><th>ready soon<br><small>6–12 months</small></th><th>later</th></tr>' +
        LP_SUCC.map(function (r, k) {
          var gap = LP_GAP.indexOf(k) !== -1;
          return '<tr class="' + (gap ? 'ld4-gap' : '') + '"><td>' + r[0] + (gap ? ' <b>⚠ gap</b>' : '') + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>';
        }).join('') + '</table>', { w: 720, cls: 'card gray hidden' }) +
      moral('f3-moral', 'Leaders are grown on purpose: stretch, support, plan'),
    steps: [
      { line: lpAt('# The leadership pipeline', 'Each step up'), say: 'The <b>leadership pipeline</b>: each step up is a turn that needs new skills, a new use of time and new values.', run: function (a) {
        lpStep(a, []); lpRavi(a, 0); mood(a, 'f3-ravi', null);
        a.text('f3-side', '<div class="hd">Every turn changes</div>' + li('<b>Skills</b> — what you are good at') + li('<b>Time</b> — where your hours go') + li('<b>Values</b> — what you see as “real work”'));
        paint(a, LP_ALL, LP_STAIRS + ' f3-ravi f3-side');
      }, wait: 4000 },
      { line: lpAt('1 Manage self'), say: 'Turn 1: from doing the work to <b>getting work done through others</b>. Ravi steps up.', run: function (a) {
        lpStep(a, [1]); lpRavi(a, 1); mood(a, 'f3-ravi', 'hap'); lpSide(a, 0);
        paint(a, LP_ALL, LP_STAIRS + ' f3-ravi f3-side');
      }, wait: 4200 },
      { line: lpAt('2 Manage others', '3 Manage managers'), say: 'Later turns: leading <b>leaders</b>, then whole functions — work you never did yourself.', run: function (a) {
        lpStep(a, [2, 3]); lpRavi(a, 1); mood(a, 'f3-ravi', null); lpSide(a, 1);
        paint(a, LP_ALL, LP_STAIRS + ' f3-ravi f3-side');
      }, wait: 4200 },
      { line: lpAt('- Biggest trap'), say: 'The biggest trap: <b>still doing the old job</b>. Ravi spends ' + lpDoPct[0] + '% of his week coding.', run: function (a) {
        lpStep(a, [1]); a.move('f3-ravi', 600, 130); mood(a, 'f3-ravi', 'sad');
        a.text('f3-br', '“I’ll just fix it myself — it’s faster.”<small>Faster today, slower for the team every day after.</small>');
        paint(a, LP_ALL, 'f3-ravi f3-hrs f3-br');
      }, wait: 4200 },
      { line: lpAt('# Spot potential', '- Signs:', '- Not just:'), say: 'Spot <b>potential</b> by behaviour: learning fast, judgement, lifting others — not volume or tenure.', run: function (a) {
        paint(a, LP_ALL, 'f3-yes f3-no');
      }, wait: 4200 },
      { line: lpAt('- 9-box'), say: 'The <b>9-box</b> maps performance against potential. Use it to start conversations, and check it for bias.', run: function (a) {
        LP_9.forEach(function (p, k) { tone(a, 'f3-n' + k, p[2] === 3 ? 'green' : (p[1] === 3 ? 'blue' : 'gray')); });
        paint(a, LP_ALL, 'f3-grid f3-ax f3-ay f3-key ' + ids('f3-n', LP_9.length).join(' '));
      }, wait: 4600 },
      { line: lpAt('# Develop with 70-20-10', '70% stretch'), say: 'Develop with <b>70-20-10</b>: most growth comes from stretch work, then coaching, then courses.', run: function (a) {
        paint(a, LP_ALL, 'f3-plan');
      }, wait: 4200 },
      { line: lpAt('- Lead a project', '- Safety net'), say: 'Give <b>real stretch</b>, step by step, with check-ins as a safety net — not a rescue.', run: function (a) {
        mood(a, 'f3-mentor', 'hap');
        a.text('f3-bm', '“I won’t take it back. What’s your next step? I’m here if you need me.”');
        paint(a, LP_ALL, 'f3-mentor f3-bm ' + ids('f3-x', LP_STRETCH.length).join(' '));
      }, wait: 4400 },
      { line: lpAt('# Plan succession', '- At least one', '- Ask people'), say: 'Plan <b>succession</b>: each key role needs someone ready soon. Head of Platform has a gap — start now.', run: function (a) {
        paint(a, LP_ALL, 'f3-succ f3-moral');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'first-90-days': {
      facts: [
        ['The First 90 Days', 'Michael Watkins’ book on leadership transitions: promote yourself, accelerate learning, match strategy to the situation, secure early wins, negotiate success, build the team'],
        ['STARS', 'Start-up, Turnaround, Accelerated growth, Realignment, Sustaining success — each needs a different first move'],
        ['Breakeven point', 'the moment a new leader adds more value than they cost; good transitions reach it sooner'],
        ['Five conversations', 'with your boss: situation, expectations, style, resources, personal development'],
        ['Early wins', 'small, visible improvements that build credibility — chosen to also build the habits you want']
      ],
      pitfalls: [
        'Changing things in week one, before you understand why they are the way they are.',
        'Staying in your comfort zone: doing the old job because it feels productive.',
        'Listening only to the loudest people, or only to your boss.',
        'Assuming you know what your boss wants instead of asking and writing it down.',
        'A heroic early win that teaches the team to depend on you.'
      ],
      uses: [
        'Promotion from engineer to team lead, or from lead to manager of leads.',
        'Joining a new company or taking over an existing team from another leader.',
        'Moving into a project or client role where nobody knows you yet.'
      ],
      interview: [
        { q: 'You start as a new team lead next week. What do you do in the first month?', a: 'Listen before changing: 1:1s with the team, boss, peers and customers using the same questions; find themes; diagnose the situation; agree written goals with my boss; pick 1–2 early wins the team can own.' },
        { q: 'How do you choose an early win?', a: 'A visible problem the team cares about, with high impact for low effort — and solved with the team, so it builds the right habits instead of a hero culture.' }
      ]
    },

    'crisis-leadership': {
      facts: [
        ['Incident command', 'a common pattern from emergency services and site reliability: one incident lead, clear roles, one channel and one log'],
        ['Update rhythm', 'regular status updates with the time of the next one; many teams use every 15–30 minutes for a major incident'],
        ['Cynefin', 'Dave Snowden’s framework: in a chaotic situation, act first to stabilise, then sense and respond'],
        ['Two-way doors', 'reversible decisions can be made fast; one-way doors need more care even in a hurry'],
        ['Blameless review', 'a post-incident review that looks at systems and conditions, so people share facts openly']
      ],
      pitfalls: [
        'Everyone fixing at once with no lead — duplicated work and risky changes.',
        'Going silent until you have the full answer.',
        'Guessing the cause in public, then having to take it back.',
        'Making a one-way change (like editing data by hand) under pressure.',
        'Blaming a person in the review — the next incident will be hidden longer.'
      ],
      uses: [
        'A production outage or security incident.',
        'A key customer escalation or a failed launch.',
        'A team shock such as sudden reorganisation — the same calm, update rhythm and care for people apply.'
      ],
      interview: [
        { q: 'A major outage starts. What do you do in the first 15 minutes?', a: 'Make sure people are safe, name one incident lead, split roles (fixers, communicator, scribe), open one channel and log, and send a first update with what we know, what we don’t and when the next update comes.' },
        { q: 'What makes a post-incident review useful?', a: 'It is blameless: a clear timeline, the conditions that allowed the failure, and a few concrete actions with owners and dates — plus thanks for the people who responded.' }
      ]
    },

    'leadership-pipeline': {
      facts: [
        ['The Leadership Pipeline', 'Ram Charan, Stephen Drotter and James Noel: each leadership level is a “turn” with new skills, time applications and work values'],
        ['70-20-10', 'a rule of thumb from the Center for Creative Leadership (Lombardo & Eichinger): most development comes from experience, then from others, then from courses'],
        ['9-box grid', 'performance (now) against potential (future); widely used in talent reviews, but ratings can be biased and should be discussed with evidence'],
        ['Ready now / ready soon', 'common succession labels: could step in today, or within about 6–12 months with development'],
        ['Expert path', 'many companies offer a senior individual-contributor track so people can grow without managing']
      ],
      pitfalls: [
        'Promoting the best individual performer without checking they want or can learn to lead.',
        'Choosing future leaders who look and sound like current leaders.',
        'Development plans that are only courses — with no real stretch work.',
        'Rescuing someone the moment a stretch task gets hard.',
        'A succession plan that nobody has talked about with the people in it.'
      ],
      uses: [
        'Yearly talent reviews and promotion decisions.',
        'Writing a quarterly development plan with a team member.',
        'Checking risk: which key roles have nobody ready if the current person leaves?'
      ],
      interview: [
        { q: 'How would you develop a strong engineer who wants to become a lead?', a: 'Agree goals, then 70-20-10: real stretch (run the stand-up, then the retro, then lead a small project), regular coaching and feedback, and a short course. Check in often, but don’t take the work back.' },
        { q: 'What is the risk of the 9-box?', a: 'Potential ratings are opinions and can reflect bias, such as favouring people like us. Use evidence, calibrate with other managers, and treat it as the start of a conversation, not a label.' }
      ]
    }
  });
})();
