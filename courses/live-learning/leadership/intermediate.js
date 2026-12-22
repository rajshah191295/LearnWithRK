/* Leadership & Strategy track — Intermediate lessons (level 'mid'): delegation, decision rights (RACI),
 * leading with a coaching style. Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at` (it throws if a looked-up
 * line is missing, so notes and steps cannot drift apart). Numbers on stage (hours, RACI counts, talk time)
 * come from fixed data below, checked with throws. People are simple schematic SVG figures (managers wear a tie).
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding), so a deep link
 * lands on the same picture as live playback. CSS: intermediate.css (ld2-*). */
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
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="ld2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ld2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="ld2-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="ld2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ld2-eye" cx="27" cy="18.5" r="1.8"/><circle class="ld2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ld2-mo ld2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ld2-mo ld2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ld2-mo ld2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'ld2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'ld2-hap ld2-sad'); if (m) a.add(id, 'ld2-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right); th = thought bubble */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'ld2-bub ld2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, tag, html) { a.text(id, '<span class="ld2-btag">' + tag + '</span>' + html); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. Delegation that Works ======================= */
  var dgCode = [
    '# Delegation that Works',
    'Delegate outcomes, not just tasks',
    'Why: grow people, free your time, scale the team',
    '',
    '# What to hand off',
    '- Repeatable work you know well',
    '- Stretch work that grows someone',
    '- Keep: pay, people issues, sensitive calls',
    '',
    '# Match the level to the person',
    '1 Tell: I decide, you do it',
    '2 Recommend: you propose, I decide',
    '3 Consult: you decide after checking with me',
    '4 Act & inform: you decide, then tell me',
    '5 Own it: you decide, no report needed',
    '',
    '# A clear hand-off',
    '- Outcome: what “done” looks like',
    '- Why it matters',
    '- Deadline and limits (budget, quality)',
    '- Authority level (1–5)',
    '- Check-in points',
    '',
    '# Traps',
    '- Dumping: no context, no support',
    '- Micromanaging: hovering, taking it back',
    '- Upward delegation: the problem comes back',
    '  Ask: “What do you suggest?”',
    '',
    '# Follow up',
    '- Check in at agreed points, not constantly',
    '- You stay accountable; they get the credit'
  ];
  var dgAt = finder(dgCode, 'delegation');
  /* Asha's jobs: name, hours per week, who takes it (-1 = Asha keeps it), delegation level */
  var JOBS = [
    ['Weekly status report', 4, 0, 2],
    ['Vendor follow-ups', 5, 1, 4],
    ['Sprint demo prep', 3, 0, 3],
    ['Team 1:1s', 5, -1, 0],
    ['Pay reviews', 3, -1, 0],
    ['Budget sign-off', 4, -1, 0]
  ];
  var OTHER = 28, WMAX = 60;
  var WEEK0 = OTHER + JOBS.reduce(function (s, j) { return s + j[1]; }, 0);
  var FREED = JOBS.reduce(function (s, j) { return s + (j[2] >= 0 ? j[1] : 0); }, 0);
  var WEEK1 = WEEK0 - FREED;
  if (WEEK0 !== 52 || FREED !== 12 || WEEK1 !== 40) throw new Error('delegation: data');
  var LADDER = [
    ['1', 'Tell', 'I decide, you do it'],
    ['2', 'Recommend', 'you propose, I decide'],
    ['3', 'Consult', 'you decide after checking'],
    ['4', 'Act & inform', 'you decide, then tell me'],
    ['5', 'Own it', 'you decide, no report']
  ];
  var LTONE = ['gray', 'blue', 'purple', 'green', 'amber'];
  var dgY = function (k) { return 168 + k * 29; };
  var dgWeek = function (a, h, t) {
    a.css('ld2-dg-fill', 'width', Math.round(h / WMAX * 100) + '%');
    tone(a, 'ld2-dg-week', t);
    a.set('ld2-dg-wh', h + 'h');
  };
  var dgLadder = function (a, on) {
    LADDER.forEach(function (l, k) { if (on.indexOf(k + 1) !== -1) a.add('ld2-dg-r' + k, 'ld2-on'); else a.rm('ld2-dg-r' + k, 'ld2-on'); });
  };
  S.push({
    level: 'mid', id: 'delegation', title: 'Delegation that Works', pillar: 'Delegation', file: 'delegation.md',
    tag: 'Hand off <b>outcomes</b> at the right <b>level</b>, with a clear brief and agreed check-ins.',
    code: dgCode.join('\n'),
    html:
      fig('ld2-dg-asha', 84, 46, 'Asha', 'team lead', 'blue ld2-mgr hidden') +
      fig('ld2-dg-leo', 262, 46, 'Leo', 'new to the report', 'green hidden') +
      fig('ld2-dg-mei', 386, 46, 'Mei', '4 years here', 'purple hidden') +
      I('ld2-dg-kp', 20, 148, 'keep', { w: 210, cls: 'ld2-col amber hidden' }) +
      I('ld2-dg-hf', 240, 148, 'hand off', { w: 210, cls: 'ld2-col green hidden' }) +
      JOBS.map(function (j, k) {
        return I('ld2-dg-t' + k, 20, dgY(k), '<b>' + j[0] + '</b><span>' + j[1] + 'h</span><i id="ld2-dg-l' + k + '" class="hidden">L' + j[3] + '</i>',
          { w: 210, cls: 'ld2-task gray hidden' });
      }).join('') +
      I('ld2-dg-week', 20, 346, '<div class="ld2-wl"><span>Asha’s week</span><b id="ld2-dg-wh">' + WEEK0 + 'h</b></div>' +
        '<div class="ld2-bar"><i id="ld2-dg-fill" style="width:' + Math.round(WEEK0 / WMAX * 100) + '%"></i></div>', { w: 430, cls: 'ld2-week red hidden' }) +
      I('ld2-dg-lad', 470, 46, '<div class="hd">delegation levels</div>' + LADDER.map(function (l, k) {
        return '<div class="ld2-rung ' + LTONE[k] + '" id="ld2-dg-r' + k + '"><i>' + l[0] + '</i><b>' + l[1] + '</b><span>' + l[2] + '</span></div>';
      }).join(''), { w: 310, cls: 'card gray hidden' }) +
      I('ld2-dg-brief', 470, 46, '<div class="hd">hand-off · status report → Leo</div>' +
        '<div class="ld2-li"><b>Outcome</b><span>report sent Fri 4 pm</span></div>' +
        '<div class="ld2-li"><b>Why</b><span>clients plan with it</span></div>' +
        '<div class="ld2-li"><b>Limits</b><span>same format, 1 page</span></div>' +
        '<div class="ld2-li"><b>Authority</b><span>L2: you propose, I decide</span></div>' +
        '<div class="ld2-li"><b>Check-ins</b><span>Wed draft · Fri final</span></div>', { w: 310, cls: 'card blue hidden' }) +
      I('ld2-dg-chat', 470, 46, '<div class="hd">upward delegation</div>' +
        '<div class="ld2-say green"><b>Leo</b><span>Two teams sent no numbers. What should I do?</span></div>' +
        '<div class="ld2-say blue"><b>Asha</b><span>What do you suggest?</span></div>' +
        '<div class="ld2-say green"><b>Leo</b><span>Send it today with a note, then chase them.</span></div>', { w: 310, cls: 'card gray hidden' }) +
      I('ld2-dg-traps', 470, 254, '<div class="hd">traps</div>' +
        '<div class="ld2-trap red" id="ld2-dg-x0"><i>✗</i><b>Dumping</b><span>no context, no support</span></div>' +
        '<div class="ld2-trap red" id="ld2-dg-x1"><i>✗</i><b>Micromanaging</b><span>hovering, taking it back</span></div>' +
        '<div class="ld2-trap amber hidden" id="ld2-dg-x2"><i>↩</i><b>Upward</b><span>the problem comes back</span></div>', { w: 310, cls: 'card red hidden' }) +
      I('ld2-dg-follow', 470, 46, '<div class="hd">follow up</div>' +
        '<div class="ld2-li"><b>Wed</b><span>Leo’s draft: 10-min check</span></div>' +
        '<div class="ld2-li"><b>Fri</b><span>report sent ✓</span></div>' +
        '<div class="ld2-li"><b>Team chat</b><span>“Great report, Leo”</span></div>', { w: 310, cls: 'card green hidden' }) +
      moral('ld2-dg-moral', 'Give the outcome, the level and the check-ins; keep the accountability'),
    steps: [
      { line: dgAt('Delegate outcomes', 'Why: grow people'), say: 'Asha leads a small team. Six jobs sit with her, and her week is <b>' + WEEK0 + ' hours</b>. The team waits on her.', run: function (a) {
        a.show('ld2-dg-asha ld2-dg-week'); mood(a, 'ld2-dg-asha', 'sad'); dgWeek(a, WEEK0, 'red');
        JOBS.forEach(function (j, k) { a.later(k * 160, function () { a.show('ld2-dg-t' + k); }); });
      }, wait: 3200 },
      { line: dgAt('# What to hand off', '- Repeatable', '- Stretch work', '- Keep: pay'), say: 'Sort the pile. Repeatable and stretch work can go. Pay, people issues and sensitive calls <b>stay</b> with Asha.', run: function (a) {
        a.show('ld2-dg-leo ld2-dg-mei ld2-dg-kp ld2-dg-hf');
        var d = 0, kp = 0;
        JOBS.forEach(function (j, k) {
          if (j[2] >= 0) { a.move('ld2-dg-t' + k, 240, dgY(d)); tone(a, 'ld2-dg-t' + k, 'green'); d++; }
          else { a.move('ld2-dg-t' + k, 20, dgY(kp)); tone(a, 'ld2-dg-t' + k, 'amber'); kp++; }
        });
      }, wait: 3400 },
      { line: dgAt('# Match the level', '1 Tell', '2 Recommend', '3 Consult', '4 Act', '5 Own it'), say: 'Delegation is not all or nothing. Pick a <b>level</b>, from 1 (tell) to 5 (own it).', run: function (a) {
        a.show('ld2-dg-lad');
        LADDER.forEach(function (l, k) { a.later(k * 220, function () { a.flash('ld2-dg-r' + k); }); });
      }, wait: 3000 },
      { line: dgAt('2 Recommend', '3 Consult', '4 Act'), say: 'Leo is new to the report: <b>level 2</b>, Leo proposes and Asha decides. Mei knows the vendors well: <b>level 4</b>.', run: function (a) {
        dgLadder(a, [2, 3, 4]);
        JOBS.forEach(function (j, k) { if (j[2] >= 0) { a.show('ld2-dg-l' + k); tone(a, 'ld2-dg-l' + k, LTONE[j[3] - 1]); } });
        a.add('ld2-dg-mei', 'glow');
      }, wait: 3600 },
      { line: dgAt('# A clear hand-off', '- Outcome', '- Why it matters', '- Deadline and limits', '- Authority level', '- Check-in points'), say: 'A clear hand-off: the <b>outcome</b>, why it matters, limits, the authority level and <b>check-in</b> points.', run: function (a) {
        a.hide('ld2-dg-lad'); a.rm('ld2-dg-mei', 'glow'); a.show('ld2-dg-brief'); a.flash('ld2-dg-brief');
        a.add('ld2-dg-t0', 'glow'); a.add('ld2-dg-leo', 'glow');
      }, wait: 3800 },
      { line: dgAt('# Traps', '- Dumping', '- Micromanaging'), say: 'Two traps. <b>Dumping</b>: a job with no context. <b>Micromanaging</b>: hovering, then taking it back.', run: function (a) {
        a.rm('ld2-dg-t0 ld2-dg-leo', 'glow'); a.show('ld2-dg-traps'); a.flash('ld2-dg-traps', 'shake');
      }, wait: 3400 },
      { line: dgAt('- Upward delegation', 'Ask: “What do you'), say: 'The third trap: the problem comes <b>back up</b>. Asha asks “What do you suggest?” and the job stays with Leo.', run: function (a) {
        a.hide('ld2-dg-brief'); a.show('ld2-dg-chat ld2-dg-x2'); a.flash('ld2-dg-chat');
        mood(a, 'ld2-dg-leo', 'hap');
      }, wait: 3800 },
      { line: dgAt('# Follow up', '- Check in at agreed', '- You stay accountable'), say: 'Check in at the agreed points and give Leo the credit. Asha’s week drops from <b>' + WEEK0 + 'h</b> to <b>' + WEEK1 + 'h</b>.', run: function (a) {
        a.hide('ld2-dg-chat ld2-dg-traps'); a.show('ld2-dg-follow'); a.flash('ld2-dg-follow');
        dgWeek(a, WEEK1, 'green'); mood(a, 'ld2-dg-asha', 'hap'); mood(a, 'ld2-dg-mei', 'hap');
      }, wait: 3600 },
      { say: 'Delegate the <b>outcome</b>, at the right <b>level</b>, with check-ins. The accountability stays with you.', run: function (a) {
        a.show('ld2-dg-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Decision Rights (RACI) ======================= */
  var drCode = [
    '# Decision Rights (RACI)',
    'Unclear “who decides” means delays,',
    'rework and conflict',
    '',
    '# List decisions and people',
    '- Rows: key decisions or tasks',
    '- Columns: people or roles',
    '',
    '# The four letters',
    'R Responsible: does the work',
    'A Accountable: owns the result, final yes/no',
    'C Consulted: asked before (two-way)',
    'I Informed: told after (one-way)',
    '',
    '# Check the rows',
    '- Exactly one A per row',
    '- At least one R per row',
    '- Few Cs: each C adds time',
    '',
    '# Check the columns',
    '- Too many Rs: someone is overloaded',
    '- Many As: a bottleneck',
    '- No letters: are they needed?',
    '',
    '# Make it real',
    '- Agree it together, then share it',
    '- Revisit when the team or project changes',
    '- Similar tools: DACI, RAPID'
  ];
  var drAt = finder(drCode, 'decision-rights');
  var PEOPLE = [['Lena', 'product', 'blue'], ['Omar', 'tech lead', 'green'], ['Yui', 'design', 'purple'], ['Sam', 'marketing', 'amber'], ['Ruth', 'director', 'gray']];
  var RACI = [
    ['Release date', ['R', 'C', 'I', 'C', 'A']],
    ['App design', ['A', 'C', 'R', 'I', '']],
    ['Tech stack', ['I', 'AR', 'C', '', '']],
    ['Launch campaign', ['C', 'I', 'C', 'R', 'A']]
  ];
  var LET = { R: 'blue', A: 'purple', C: 'amber', I: 'green' };
  var has = function (cell, L) { return cell.indexOf(L) !== -1; };
  var rowA = RACI.map(function (r) { return r[1].filter(function (c) { return has(c, 'A'); }).length; });
  var rowR = RACI.map(function (r) { return r[1].filter(function (c) { return has(c, 'R'); }).length; });
  var colR = PEOPLE.map(function (p, k) { return RACI.filter(function (r) { return has(r[1][k], 'R'); }).length; });
  var colA = PEOPLE.map(function (p, k) { return RACI.filter(function (r) { return has(r[1][k], 'A'); }).length; });
  if (rowA.join() !== '1,1,1,1' || rowR.join() !== '1,1,1,1' || colR.join() !== '1,1,1,1,0' || colA.join() !== '1,1,0,0,2' ||
      RACI[0][1][0] !== 'R' || RACI[0][1][1] !== 'C' || RACI[0][1][4] !== 'A') throw new Error('decision-rights: data');
  var MFIG = function (p, k) {
    return '<div class="ld2-mh ' + p[2] + (k === 4 ? ' ld2-mgr' : '') + '">' + FIG + '<b>' + p[0] + '</b><small>' + p[1] + '</small></div>';
  };
  var mx = '<div class="ld2-mx" id="ld2-dr-mxg"><div class="ld2-mc ld2-corner">decision ↓ · who →</div>' + PEOPLE.map(MFIG).join('') + '<div class="ld2-mc ld2-ck"></div>' +
    RACI.map(function (r, i) {
      return '<div class="ld2-mc ld2-rl ld2-w' + i + '" id="ld2-dr-rl' + i + '">' + r[0] + '</div>' + r[1].map(function (c) {
        return '<div class="ld2-mc ld2-cell ld2-w' + i + '">' + c.split('').map(function (L) { return '<span class="ld2-k' + L + ' ' + LET[L] + '">' + L + '</span>'; }).join('') + '</div>';
      }).join('') + '<div class="ld2-mc ld2-ck green" id="ld2-dr-ck' + i + '">' + (rowA[i] === 1 && rowR[i] >= 1 ? '✓' : '✗') + '</div>';
    }).join('') +
    '<div class="ld2-mc ld2-rl ld2-foot">per person</div>' + PEOPLE.map(function (p, k) {
      return '<div class="ld2-mc ld2-foot' + (colA[k] > 1 ? ' amber' : '') + '"><span>' + colR[k] + 'R</span><span>' + colA[k] + 'A</span></div>';
    }).join('') + '<div class="ld2-mc ld2-foot"></div></div>';
  var drShow = function (a, L) { a.add('ld2-dr-mx', 'ld2-s' + L); };
  var drLeg = function (a, k) { a.show('ld2-dr-g' + k); a.flash('ld2-dr-g' + k); };
  var drNote = function (a, t, hd, html) { a.show('ld2-dr-note'); tone(a, 'ld2-dr-note', t); a.text('ld2-dr-nh', hd); a.set('ld2-dr-nb', html); };
  S.push({
    level: 'mid', id: 'decision-rights', title: 'Decision Rights (RACI)', pillar: 'Decision rights', file: 'decision-rights.md',
    tag: 'Make <b>who decides</b> visible: one Accountable per decision, the right people Consulted and Informed.',
    code: drCode.join('\n'),
    html:
      fig('ld2-dr-lena', 100, 214, 'Lena', 'product lead', 'blue hidden') +
      fig('ld2-dr-omar', 330, 214, 'Omar', 'tech lead', 'green hidden') +
      bub('ld2-dr-bl', 70, 118, 190, 'bl', 'blue') +
      bub('ld2-dr-bo', 300, 118, 190, 'bl', 'green') +
      I('ld2-dr-q', 175, 330, 'Release date: who decides?', { cls: 'ld2-tag red hidden' }) +
      I('ld2-dr-mx', 16, 46, mx, { w: 480, cls: 'hidden' }) +
      I('ld2-dr-leg', 508, 46, '<div class="hd">the four letters</div>' +
        [['R', 'Responsible', 'does the work'], ['A', 'Accountable', 'owns it · final yes/no'], ['C', 'Consulted', 'asked before · two-way'], ['I', 'Informed', 'told after · one-way']].map(function (g, k) {
          return '<div class="ld2-lg ' + LET[g[0]] + ' hidden" id="ld2-dr-g' + k + '"><i>' + g[0] + '</i><b>' + g[1] + '</b><span>' + g[2] + '</span></div>';
        }).join(''), { w: 272, cls: 'card gray hidden' }) +
      I('ld2-dr-note', 508, 284, '<div class="hd" id="ld2-dr-nh">–</div><div class="ld2-nb" id="ld2-dr-nb"></div>', { w: 272, cls: 'card gray hidden' }) +
      moral('ld2-dr-moral', 'One A per decision; agree the letters before the work starts'),
    steps: [
      { line: drAt('Unclear “who decides”', 'rework and conflict'), say: 'Lena and Omar both think <b>they</b> set the release date. Unclear decision rights cause delays and conflict.', run: function (a) {
        a.show('ld2-dr-lena ld2-dr-omar ld2-dr-q');
        talk(a, 'ld2-dr-bl', 'Lena', 'I set the release date.');
        a.later(600, function () { talk(a, 'ld2-dr-bo', 'Omar', 'No, it’s a tech call. I set it.'); });
        mood(a, 'ld2-dr-lena', 'sad'); mood(a, 'ld2-dr-omar', 'sad');
      }, wait: 3400 },
      { line: drAt('# List decisions', '- Rows: key', '- Columns: people'), say: 'Make a grid: the key <b>decisions</b> down the side, the <b>people</b> across the top.', run: function (a) {
        a.hide('ld2-dr-lena ld2-dr-omar ld2-dr-bl ld2-dr-bo ld2-dr-q');
        a.show('ld2-dr-mx ld2-dr-leg'); a.flash('ld2-dr-mx');
      }, wait: 3000 },
      { line: drAt('R Responsible'), say: '<b>R</b>, Responsible: the person who does the work. Lena drafts the release plan; Yui does the design.', run: function (a) {
        drShow(a, 'R'); drLeg(a, 0);
      }, wait: 3200 },
      { line: drAt('A Accountable', '- Exactly one A'), say: '<b>A</b>, Accountable: owns the result and gives the final yes or no. <b>Only one</b> per row.', run: function (a) {
        drShow(a, 'A'); drLeg(a, 1);
      }, wait: 3400 },
      { line: drAt('C Consulted'), say: '<b>C</b>, Consulted: asked <b>before</b> the decision. A two-way talk, so each C adds time.', run: function (a) {
        drShow(a, 'C'); drLeg(a, 2);
      }, wait: 3200 },
      { line: drAt('I Informed'), say: '<b>I</b>, Informed: told <b>after</b> the decision. One-way, quick and cheap.', run: function (a) {
        drShow(a, 'I'); drLeg(a, 3);
      }, wait: 3000 },
      { line: drAt('# Check the rows', '- Exactly one A', '- At least one R', '- Few Cs'), say: 'Check each row: exactly <b>one A</b>, at least one R, and not too many Cs. All four rows pass.', run: function (a) {
        a.add('ld2-dr-mx', 'ld2-sck');
        RACI.forEach(function (r, i) { a.later(i * 200, function () { a.flash('ld2-dr-ck' + i); }); });
        drNote(a, 'green', 'row check', '<b>' + rowA.filter(function (n) { return n === 1; }).length + ' of ' + RACI.length + '</b> rows have exactly one A and at least one R.');
      }, wait: 3400 },
      { line: drAt('# Check the columns', '- Too many Rs', '- Many As', '- No letters'), say: 'Check each column. The work is spread out. Ruth holds <b>' + colA[4] + ' As</b>: fine, but watch for a queue.', run: function (a) {
        a.add('ld2-dr-mx', 'ld2-sft');
        drNote(a, 'amber', 'column check', 'Each person is R on at most <b>' + Math.max.apply(null, colR) + '</b> row. Ruth is A on <b>' + colA[4] + '</b>: a possible bottleneck.');
      }, wait: 3600 },
      { line: drAt('A Accountable', 'C Consulted', 'R Responsible'), say: 'The old fight is settled: Lena <b>proposes</b> the date (R), Omar <b>advises</b> (C), Ruth <b>decides</b> (A).', run: function (a) {
        a.add('ld2-dr-mx', 'ld2-hl0');
        drNote(a, 'blue', 'release date', '<b>Lena</b> proposes (R) · <b>Omar</b> advises (C) · <b>Ruth</b> decides (A) · <b>Yui</b> is told (I).');
      }, wait: 3800 },
      { line: drAt('# Make it real', '- Agree it together', '- Revisit when', '- Similar tools'), say: 'Agree the grid <b>together</b>, share it, and revisit it when things change. DACI and RAPID are similar tools.', run: function (a) {
        a.show('ld2-dr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Leading with a Coaching Style ======================= */
  var csCode = [
    '# Leading with a Coaching Style',
    'Six styles (Goleman, 2000): directive,',
    'visionary, affiliative, democratic,',
    'pacesetting, coaching',
    'Coaching: often the least used',
    '',
    '# Tell vs ask',
    '- Telling is fast; they learn little',
    '- Asking builds skill and ownership',
    '',
    '# GROW (Whitmore)',
    'G Goal: “What would a good result be?”',
    'R Reality: “What’s happening now?”',
    'O Options: “What could you do? What else?”',
    'W Way forward: “What will you do, and when?”',
    '',
    '# When to tell instead',
    '- A crisis or a safety issue',
    '- Someone new who lacks the skill',
    '- A quick fact they just need',
    '',
    '# Habits',
    '- Ask first, advise later (if at all)',
    '- Stay quiet a little longer',
    '- “And what else?”',
    '- Offer ideas as options, not orders'
  ];
  var csAt = finder(csCode, 'coaching-style');
  var STYLES = ['Directive', 'Visionary', 'Affiliative', 'Democratic', 'Pacesetting', 'Coaching'];
  /* share of talking time, % [Maya, Ravi] */
  var TALK = { tell: [80, 20], coach: [30, 70] };
  if (TALK.tell[0] + TALK.tell[1] !== 100 || TALK.coach[0] + TALK.coach[1] !== 100 || STYLES.length !== 6) throw new Error('coaching-style: data');
  var GROW = [
    ['G', 'Goal', 'What would a good result be?', 'blue'],
    ['R', 'Reality', 'What’s happening now?', 'purple'],
    ['O', 'Options', 'What could you do? What else?', 'amber'],
    ['W', 'Way forward', 'What will you do, and when?', 'green']
  ];
  var csTalk = function (a, k) {
    var t = TALK[k];
    a.show('ld2-cs-talk');
    a.css('ld2-cs-tm', 'width', t[0] + '%'); a.css('ld2-cs-tr', 'width', t[1] + '%');
    a.set('ld2-cs-tmv', 'Maya ' + t[0] + '%'); a.set('ld2-cs-trv', 'Ravi ' + t[1] + '%');
  };
  var csRow = function (a, k) {
    a.show('ld2-cs-grow');
    GROW.forEach(function (g, j) { if (j === k) a.add('ld2-cs-g' + j, 'ld2-on'); else a.rm('ld2-cs-g' + j, 'ld2-on'); if (j <= k) a.rm('ld2-cs-g' + j, 'ld2-dim'); });
  };
  S.push({
    level: 'mid', id: 'coaching-style', title: 'Leading with a Coaching Style', pillar: 'Coaching', file: 'coaching-style.md',
    tag: 'Ask before you tell: use <b>GROW</b> so people solve the problem and own the answer.',
    code: csCode.join('\n'),
    html:
      I('ld2-cs-sty', 20, 46, '<div class="ld2-sty">' + STYLES.map(function (s, k) {
        return '<span id="ld2-cs-s' + k + '" class="' + (k === 5 ? 'green' : k === 0 ? 'red' : 'gray') + '">' + s + '</span>';
      }).join('') + '</div>', { w: 430, cls: 'hidden' }) +
      fig('ld2-cs-maya', 34, 222, 'Maya', 'team lead', 'blue ld2-mgr hidden') +
      fig('ld2-cs-ravi', 380, 222, 'Ravi', 'developer', 'green hidden') +
      bub('ld2-cs-bm', 20, 128, 210, 'bl', 'blue') +
      bub('ld2-cs-br', 236, 128, 214, 'br', 'green') +
      I('ld2-cs-talk', 20, 336, '<div class="ld2-wl"><span>talking time</span></div><div class="ld2-split">' +
        '<i id="ld2-cs-tm" class="blue" style="width:50%"><b id="ld2-cs-tmv">Maya</b></i><i id="ld2-cs-tr" class="green" style="width:50%"><b id="ld2-cs-trv">Ravi</b></i></div>',
        { w: 430, cls: 'ld2-week gray hidden' }) +
      I('ld2-cs-grow', 470, 46, '<div class="hd">GROW</div>' + GROW.map(function (g, k) {
        return '<div class="ld2-gw ' + g[3] + ' ld2-dim" id="ld2-cs-g' + k + '"><i>' + g[0] + '</i><b>' + g[1] + '</b><span>“' + g[2] + '”</span></div>';
      }).join(''), { w: 310, cls: 'card gray hidden' }) +
      I('ld2-cs-opt', 470, 282, '<div class="hd">Ravi’s options</div>' +
        '<div class="ld2-op hidden" id="ld2-cs-o0"><i>1</i>Demo checkout with a test payment</div>' +
        '<div class="ld2-op hidden" id="ld2-cs-o1"><i>2</i>Ask the payments team for help</div>' +
        '<div class="ld2-op hidden" id="ld2-cs-o2"><i>3</i>Move the demo to next week</div>', { w: 310, cls: 'card amber hidden' }) +
      I('ld2-cs-when', 470, 46, '<div class="hd">tell ← → ask</div>' +
        '<div class="ld2-scale"><span>tell</span><i></i><span>ask</span></div>' +
        '<div class="ld2-wn red"><b>Tell</b><span>outage or safety issue</span></div>' +
        '<div class="ld2-wn amber"><b>Teach</b><span>new to the task</span></div>' +
        '<div class="ld2-wn green"><b>Coach</b><span>able, but stuck</span></div>', { w: 310, cls: 'card gray hidden' }) +
      I('ld2-cs-hab', 470, 256, '<div class="hd">habits</div>' +
        '<div class="ld2-op"><i>?</i>Ask first; advise later</div>' +
        '<div class="ld2-op"><i>…</i>Stay quiet a little longer</div>' +
        '<div class="ld2-op"><i>+</i>“And what else?”</div>', { w: 310, cls: 'card green hidden' }) +
      moral('ld2-cs-moral', 'Ask before you tell: the answer they find is the one they own'),
    steps: [
      { line: csAt('Six styles', 'visionary, affiliative', 'pacesetting, coaching', 'Coaching: often'), say: 'Goleman found <b>six</b> leadership styles. Good leaders switch between them. <b>Coaching</b> is often the least used.', run: function (a) {
        a.show('ld2-cs-sty ld2-cs-maya ld2-cs-ravi');
        STYLES.forEach(function (s, k) { a.later(k * 180, function () { a.flash('ld2-cs-s' + k); }); });
        a.add('ld2-cs-s5', 'ld2-on');
      }, wait: 3400 },
      { line: csAt('# Tell vs ask'), say: 'Ravi brings a problem. Maya is tempted to just <b>give the answer</b>.', run: function (a) {
        mood(a, 'ld2-cs-ravi', 'sad');
        talk(a, 'ld2-cs-br', 'Ravi', 'The client demo isn’t ready for Friday. What should I do?');
        a.later(700, function () { a.add('ld2-cs-bm', 'ld2-th'); talk(a, 'ld2-cs-bm', 'Maya thinks', 'I know the fix. I’ll just tell Ravi…'); });
      }, wait: 3400 },
      { line: csAt('- Telling is fast'), say: 'Telling is <b>fast</b>, and sometimes right. But Maya talks most of the time, and Ravi learns little.', run: function (a) {
        a.rm('ld2-cs-bm', 'ld2-th'); talk(a, 'ld2-cs-bm', 'Maya', 'Drop the extras, fix checkout, ask Omar.');
        a.hide('ld2-cs-br'); csTalk(a, 'tell'); mood(a, 'ld2-cs-ravi', null);
      }, wait: 3400 },
      { line: csAt('- Asking builds', '# GROW', 'G Goal'), say: '<b>G</b>, Goal. Maya asks instead of telling: what does a good result look like?', run: function (a) {
        a.rm('ld2-cs-bm', 'ld2-th'); csRow(a, 0);
        talk(a, 'ld2-cs-bm', 'Maya', 'What would a good result be on Friday?');
        a.later(600, function () { talk(a, 'ld2-cs-br', 'Ravi', 'The client sees checkout work, end to end.'); });
      }, wait: 3600 },
      { line: csAt('R Reality'), say: '<b>R</b>, Reality: the facts now, and what has been tried.', run: function (a) {
        csRow(a, 1);
        talk(a, 'ld2-cs-bm', 'Maya', 'What’s happening now? What have you tried?');
        a.later(600, function () { talk(a, 'ld2-cs-br', 'Ravi', 'The payment step fails. I retried twice.'); });
      }, wait: 3600 },
      { line: csAt('O Options', '- “And what else?”'), say: '<b>O</b>, Options: get several ideas. “<b>And what else?</b>” often finds the best one.', run: function (a) {
        csRow(a, 2); a.show('ld2-cs-opt');
        talk(a, 'ld2-cs-bm', 'Maya', 'What could you do? …And what else?');
        a.later(500, function () { talk(a, 'ld2-cs-br', 'Ravi', 'A test payment… or ask the payments team.'); });
        [0, 1, 2].forEach(function (k) { a.later(400 + k * 300, function () { a.show('ld2-cs-o' + k); }); });
      }, wait: 3800 },
      { line: csAt('W Way forward'), say: '<b>W</b>, Way forward: Ravi picks the steps and a time. Now Ravi does most of the talking, and <b>owns</b> the plan.', run: function (a) {
        csRow(a, 3); a.add('ld2-cs-o0 ld2-cs-o1', 'ld2-pick');
        talk(a, 'ld2-cs-bm', 'Maya', 'Which will you do, and by when?');
        a.later(500, function () { talk(a, 'ld2-cs-br', 'Ravi', 'Test payment today; payments team at 10 tomorrow.'); });
        csTalk(a, 'coach'); mood(a, 'ld2-cs-ravi', 'hap'); mood(a, 'ld2-cs-maya', 'hap');
      }, wait: 4000 },
      { line: csAt('# When to tell', '- A crisis', '- Someone new', '- A quick fact'), say: 'Coaching is not always right. In a <b>crisis</b>, or with someone new to the task, tell or teach first.', run: function (a) {
        a.hide('ld2-cs-grow ld2-cs-opt ld2-cs-bm ld2-cs-br'); a.show('ld2-cs-when'); a.flash('ld2-cs-when');
        a.rm('ld2-cs-s5', 'ld2-on'); a.add('ld2-cs-s0 ld2-cs-s5', 'ld2-on');
      }, wait: 3600 },
      { line: csAt('# Habits', '- Ask first', '- Stay quiet', '- “And what else?”', '- Offer ideas'), say: 'Small habits: ask first, stay quiet a little longer, and offer ideas as <b>options</b>, not orders.', run: function (a) {
        a.show('ld2-cs-hab ld2-cs-moral'); a.flash('ld2-cs-hab');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'delegation': {
      facts: [
        ['Delegation', 'giving someone the <b>authority</b> to do work and make decisions, while you keep the accountability'],
        ['Levels', 'a common ladder: tell → recommend → consult → act & inform → own it. Raise the level as trust and skill grow'],
        ['Situational Leadership', 'Hersey & Blanchard: match your style (direct, coach, support, delegate) to the person’s skill and commitment for <b>this</b> task'],
        ['The monkey', 'Oncken & Wass (HBR, 1974), “Who’s Got the Monkey?”: problems that come back up to the manager pile up as hidden work'],
        ['Hand-off brief', 'outcome, why, limits, authority, check-ins: five lines that save hours of rework']
      ],
      pitfalls: [
        'Delegating only the boring tasks: people grow through stretch work too.',
        'Giving the task but not the authority to finish it.',
        'Saying “just do it your way” and then rejecting the result.',
        'Delegating the same level to everyone, whatever their experience.'
      ],
      uses: [
        'A new lead who is still doing their old job full time.',
        'Growing a future team lead with stretch work.',
        'Covering holidays and leave without a drop in quality.',
        'Freeing time for planning, hiring and 1:1s.'
      ],
      interview: [
        { q: 'How do you decide what to delegate and to whom?', a: 'I list my work, keep what only I should do (pay, people issues, sensitive calls) and hand off repeatable and stretch work. I match the level to the person’s experience with that task and agree check-ins.' },
        { q: 'A team member keeps bringing problems back to you. What do you do?', a: 'Ask “What do you suggest?” before answering, agree they come with one or two options next time, and raise their decision level as their judgement proves sound.' }
      ]
    },
    'decision-rights': {
      facts: [
        ['RACI', 'Responsible, Accountable, Consulted, Informed: a grid of decisions or tasks against people'],
        ['One A', 'each row has exactly one Accountable person; two As means nobody really decides'],
        ['C vs I', 'Consulted is two-way and before the decision; Informed is one-way and after it'],
        ['DACI', 'Driver, Approver, Contributors, Informed: a similar grid often used for product decisions'],
        ['RAPID', 'Bain’s model: Recommend, Agree, Perform, Input, Decide. It separates who recommends from who decides']
      ],
      pitfalls: [
        'Making everyone a C “to be safe”: decisions slow to a crawl.',
        'Writing the grid alone and never agreeing it with the team.',
        'Using it for every tiny task instead of the decisions that cause friction.',
        'Never updating it after a re-organisation or a new project phase.'
      ],
      uses: [
        'Project kick-off, before the first disagreement.',
        'Cross-team work where two leads both think they own a decision.',
        'Onboarding a new manager or team member.',
        'Settling a repeated conflict by agreeing who decides next time.'
      ],
      interview: [
        { q: 'Two senior people both claim a decision. How do you resolve it?', a: 'Bring them together with a RACI for that decision. Agree one Accountable person, make the other Consulted with a clear say before the decision, and escalate to a shared manager only if they cannot agree.' },
        { q: 'What is the difference between Responsible and Accountable?', a: 'Responsible does the work; Accountable owns the result and gives the final yes or no. One person can be both, but each row needs exactly one A.' }
      ]
    },
    'coaching-style': {
      facts: [
        ['Six styles', 'Goleman, “Leadership That Gets Results” (HBR, 2000): coercive/directive, authoritative/visionary, affiliative, democratic, pacesetting, coaching'],
        ['Coaching style', 'focuses on the person’s growth; often the least used style, though it tends to help team climate'],
        ['GROW', 'Goal, Reality, Options, Way forward (or Will). Made popular by John Whitmore’s “Coaching for Performance”'],
        ['Tell vs ask', 'telling suits crises and beginners; asking suits capable people who are stuck'],
        ['“And what else?”', 'a simple follow-up question that often surfaces a better second or third idea']
      ],
      pitfalls: [
        'Asking leading questions when you already have one answer in mind.',
        'Coaching in a crisis, when people need clear direction now.',
        'Turning every 1:1 into a coaching session, even when someone just needs a fact.',
        'Skipping the W: a good chat with no agreed next step.'
      ],
      uses: [
        '1:1s, when someone brings a problem.',
        'Growing a senior engineer into a lead.',
        'Performance conversations: letting the person find their own plan.',
        'After an incident review, to help the owner choose the fixes.'
      ],
      interview: [
        { q: 'When would you not use a coaching style?', a: 'In a crisis or safety issue, or when someone is new to a task and lacks the skill. Then I tell or teach first, and switch back to coaching as they gain experience.' },
        { q: 'Walk me through a coaching conversation.', a: 'GROW: agree the goal, explore the reality and what was tried, draw out several options with “what else?”, and end with a specific next step and date that they choose.' }
      ]
    }
  });
})();
