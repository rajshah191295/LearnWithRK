/* Managing Teams track — core lessons. Every idea is a looping, step-synced animation.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang 'notes'): `code` holds short
 * plain-language notes and each step's `line` (0-indexed) highlights the matching note.
 * People are simple figures (head + shoulders); every number on stage comes from fixed data below,
 * and every step sets its end state directly (a.later runs immediately while fast-forwarding), so a
 * deep link lands on exactly the same picture as live playback. CSS lives in track.css (tm-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  /* plain (always visible) SVG path */
  var path = function (id, d, cls) { return '<path id="' + id + '" class="' + cls + '" d="' + d + '"/>'; };
  var line = function (p, q) { return 'M ' + r1(p[0]) + ' ' + r1(p[1]) + ' L ' + r1(q[0]) + ' ' + r1(q[1]); };
  /* a person: round head + shoulders, coloured by tone */
  var fig = function (id, x, y, t, cls) { return I(id, x, y, '', { w: 34, h: 44, cls: 'tm-fig ' + (t || 'gray') + (cls ? ' ' + cls : '') }); };
  var name = function (id, cx, y, text, cls) { return I(id, cx - 34, y, text, { w: 68, cls: 'tm-name' + (cls ? ' ' + cls : '') }); };
  var zone = function (id, x, y, w, h, label, cls) {
    return I(id, x, y, '<span class="region-l">' + label + '</span>', { w: w, h: h, cls: 'region ' + (cls || '') });
  };
  /* speech / thought bubble (tail bottom-left; tm-r = bottom-right) */
  var bub = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: 'tm-bub ' + (cls || '') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Tuckman stages ======================= */
  var TK = [
    [[50, 185], [80, 180], [120, 205], [185, 248]],
    [[185, 248], [230, 278], [240, 190], [280, 168]],
    [[280, 168], [320, 146], [340, 98], [385, 94]],
    [[385, 94], [430, 90], [460, 110], [522, 215]]
  ];
  var bz = function (s, t) {
    var u = 1 - t, P = TK[s];
    return [0, 1].map(function (d) { return u * u * u * P[0][d] + 3 * u * u * t * P[1][d] + 3 * u * t * t * P[2][d] + t * t * t * P[3][d]; });
  };
  /* arc length along the curve, so the dot can ride it with offset-distance */
  var tkSamp = TK.map(function (_, s) {
    var acc = 0, prev = bz(s, 0), out = [0];
    for (var k = 1; k <= 80; k++) { var p = bz(s, k / 80); acc += Math.sqrt((p[0] - prev[0]) * (p[0] - prev[0]) + (p[1] - prev[1]) * (p[1] - prev[1])); out.push(acc); prev = p; }
    return out;
  });
  var tkTotal = tkSamp.reduce(function (t, s) { return t + s[80]; }, 0);
  var tkPct = function (s, t) {
    var before = 0;
    for (var k = 0; k < s; k++) before += tkSamp[k][80];
    return ((before + tkSamp[s][Math.round(t * 80)]) / tkTotal * 100).toFixed(2) + '%';
  };
  var tkD = 'M 50 185 ' + TK.map(function (P) { return 'C ' + P.slice(1).map(function (q) { return q.join(' '); }).join(', '); }).join(' ');
  var BANDS = [[50, 140, 'Forming'], [140, 230, 'Storming'], [230, 330, 'Norming'], [330, 430, 'Performing'], [430, 522, 'Adjourning']];
  var TS = [
    { at: tkPct(0, 0.45), t: 'blue', mood: 'polite, unsure of goals and roles', st: 0, lt: 'set goals, roles, ground rules' },
    { at: tkPct(1, 0.1), t: 'red', mood: 'friction over roles, ideas and power', st: 1, lt: 'surface conflict, keep it on work' },
    { at: tkPct(1, 1), t: 'amber', mood: 'agreements form on how we work', st: 2, lt: 'let the team own its norms' },
    { at: tkPct(2, 1), t: 'green', mood: 'trust, flow and high output', st: 3, lt: 'remove blockers, then step back' },
    { at: tkPct(3, 0.72), t: 'purple', mood: 'work ends — wrap up and part', st: -1, lt: 'recognise work, capture lessons' }
  ];
  var FP = {
    form: [[566, 104], [728, 104], [566, 190], [728, 190]],
    storm: [[588, 104], [632, 104], [680, 184], [724, 184]],
    ring: [[597, 93], [697, 93], [697, 173], [597, 173]],
    apart: [[572, 86], [722, 86], [722, 194], [572, 194]]
  };
  var tkC = FP.ring.map(function (p) { return [p[0] + 17, p[1] + 22]; });
  var tkFigs = ids('t-f', 4), tkLinks = ids('t-l', 4);
  var tkPlace = function (a, P) { range(4).forEach(function (k) { a.move('t-f' + k, P[k][0], P[k][1]); }); };
  var tkStage = function (a, k) {
    var T = TS[k];
    a.show('t-dot'); a.css('t-dot', 'offset-distance', T.at); tone(a, 't-dot', T.t);
    a.rm(ids('t-b', 5), 'tm-on'); tone(a, ids('t-b', 5), null); a.add('t-b' + k, 'tm-on ' + T.t);
    a.show('t-mood'); tone(a, 't-mood', T.t); a.text('t-mood-n', BANDS[k][2]); a.set('t-mood-t', T.mood);
    a.show('t-lead'); a.rm(ids('t-s', 4), 'tm-on'); if (T.st >= 0) a.add('t-s' + T.st, 'tm-on'); a.set('t-lt', T.lt);
  };

  S.push({
    id: 'tuckman-stages', title: 'Team Stages: Tuckman', pillar: 'Team dynamics', file: 'team-stages.md',
    tag: 'New teams don’t start great — they move through <b>forming, storming, norming, performing</b>, and the leader adapts.',
    code: [
      '# Tuckman’s team stages (1965)',
      'Forming: polite, unsure of goals',
      '- Leader: direct — goals, roles, rules',
      'Storming: friction over roles & ideas',
      '- Leader: coach — surface the conflict',
      'Norming: agreements on how we work',
      '- Leader: support — team owns its norms',
      'Performing: trust, flow, high output',
      '- Leader: delegate — remove blockers',
      'Adjourning: wrap up, celebrate, part',
      '(added by Tuckman & Jensen, 1977)',
      '- Leader: recognise work, keep lessons',
      '# Style arc: direct → coach →',
      '# support → delegate (tell → trust)',
      '(change can send a team back a stage)'
    ].join('\n'),
    html: svg(
      path('t-ax', 'M 46 62 L 46 290 L 524 290', 'tm-axis') +
      [140, 230, 330, 430].map(function (x, k) { return path('t-g' + k, 'M ' + x + ' 70 L ' + x + ' 290', 'tm-grid'); }).join('') +
      wire('t-curve', tkD, { cls: 'tm-curve', marker: 'none' }) +
      tkLinks.map(function (id, k) { return wire(id, line(tkC[k], tkC[(k + 1) % 4]), { cls: 'tm-link blue', marker: 'none' }); }).join('')) +
      I('t-yl', 54, 56, '↑ <b>performance</b>', { cls: 'label' }) +
      I('t-xl', 480, 266, 'time →', { w: 44, cls: 'label' }) +
      BANDS.map(function (b, k) { return I('t-b' + k, b[0], 296, b[2], { w: b[1] - b[0], cls: 'tm-band' }); }).join('') +
      I('t-dot', 0, 0, '', { w: 18, h: 18, cls: 'tm-dot blue hidden', style: "offset-path:path('" + tkD + "');offset-distance:" + TS[0].at + ';' }) +
      I('t-mood', 40, 330, '<b id="t-mood-n">Forming</b><span id="t-mood-t">–</span>', { w: 484, cls: 'tm-mood blue hidden' }) +
      zone('t-team', 548, 52, 232, 190, 'the team') +
      I('t-norm', 602, 143, 'our norms', { w: 124, cls: 'tm-cchip blue hidden' }) +
      FP.form.map(function (p, k) { return fig('t-f' + k, p[0], p[1], 'gray'); }).join('') +
      FP.form.map(function (p, k) { return I('t-q' + k, p[0] + 8, p[1] - 21, '?', { w: 18, cls: 'tm-q hidden' }); }).join('') +
      I('t-z0', 615, 80, '⚡', { w: 20, cls: 'tm-zap hidden' }) +
      I('t-z1', 707, 160, '⚡', { w: 20, cls: 'tm-zap hidden' }) +
      I('t-lead', 548, 256, '<div class="hd">leader’s style</div><div class="tm-styles">' +
        ['Direct', 'Coach', 'Support', 'Delegate'].map(function (s, k) { return '<span class="tm-sty" id="t-s' + k + '">' + s + '</span>'; }).join('') +
        '</div><div class="tm-lt" id="t-lt">–</div>', { w: 232, cls: 'card purple hidden' }) +
      moral(398, 'Every team storms — lead each stage differently'),
    steps: [
      { line: 0, say: 'Bruce <b>Tuckman (1965)</b>: a new team’s performance follows <b>stages</b>, not a straight line.', run: function (a) {
        a.draw('t-curve'); a.flash(ids('t-b', 5));
      }, wait: 2400 },
      { line: [1, 2], say: '<b>Forming</b>: everyone is polite but unsure — the leader <b>directs</b>: goals, roles, ground rules.', run: function (a) {
        tkStage(a, 0); a.show(ids('t-q', 4));
      }, wait: 2800 },
      { line: [3, 4], say: '<b>Storming</b>: real opinions surface and people clash — performance dips; the leader <b>coaches</b>.', run: function (a) {
        a.hide(ids('t-q', 4)); tkStage(a, 1); tkPlace(a, FP.storm); tone(a, tkFigs, 'red');
        a.later(600, function () { a.show('t-z0 t-z1'); a.flash(tkFigs, 'shake'); });
      }, wait: 3000 },
      { line: [5, 6], say: '<b>Norming</b>: the team agrees how it works together; the leader <b>supports</b> and lets it own the norms.', run: function (a) {
        a.hide('t-z0 t-z1'); tkStage(a, 2); tkPlace(a, FP.ring); tone(a, tkFigs, 'blue');
        a.later(600, function () { a.draw(tkLinks); a.show('t-norm'); });
      }, wait: 2900 },
      { line: [7, 8], say: '<b>Performing</b>: trust and flow, high output — the leader <b>delegates</b> and clears blockers.', run: function (a) {
        tkStage(a, 3); tone(a, tkFigs.concat(tkLinks, ['t-norm']), 'green'); a.add(tkLinks, 'tm-strong'); a.set('t-norm', 'in flow ✓');
        range(4).forEach(function (k) { a.later(200 + k * 260, function () { a.send('t-f' + k, 't-f' + ((k + 1) % 4), '', 'tm-pk ok'); }); });
      }, wait: 2900 },
      { line: [9, 10, 11], say: '<b>Adjourning</b> (added 1977): the work ends — celebrate, capture lessons, say goodbye.', run: function (a) {
        tkStage(a, 4); a.rm(tkLinks, 'drawn'); tkPlace(a, FP.apart); tone(a, tkFigs.concat(['t-norm']), 'purple');
        a.add(tkFigs, 'tm-faded'); a.set('t-norm', 'thanks + lessons');
      }, wait: 2800 },
      { line: [12, 13, 14], say: 'The leader’s style moves from <b>telling</b> to <b>trusting</b> — and steps back again if the team changes.', run: function (a) {
        a.rm(ids('t-s', 4), 'tm-on'); a.set('t-lt', 'telling → trusting');
        range(4).forEach(function (k) { a.later(300 + k * 350, function () { a.add('t-s' + k, 'tm-on'); }); });
      }, wait: 3000 },
      { say: 'Storming is normal — match your leadership to the stage the team is in.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Psychological safety ======================= */
  var psA = ['p-za', 'p-ma', 'p-la', 'p-man', 'p-lan', 'p-wa', 'p-ba', 'p-ta', 'p-oa'];
  var psB = ['p-zb', 'p-mb', 'p-lb', 'p-mbn', 'p-lbn', 'p-wb', 'p-sb', 'p-rb', 'p-ob'];
  var DO = ['Frame the work as learning', 'Admit your own fallibility', 'Ask questions, invite input', 'Respond appreciatively to bad news'];
  S.push({
    id: 'psychological-safety', title: 'Psychological Safety', pillar: 'Team dynamics', file: 'psych-safety.md',
    tag: 'Teams learn fastest when people feel <b>safe to speak up</b> — about mistakes, questions and ideas.',
    code: [
      '# Psychological safety',
      'Definition: a shared belief that the team',
      'is safe for interpersonal risk-taking',
      '(Amy Edmondson, 1999)',
      '',
      '# Team A: blame → fear',
      '- “If I admit it, I’ll look bad…”',
      '- Silence → the problem grows',
      '# Team B: safe → speak up',
      '- “I made a mistake in the report.”',
      '- “Thanks — what can we learn?”',
      '',
      '# Google’s Project Aristotle (2015)',
      '- 180+ teams studied',
      '- Reported top factor: psych. safety',
      '- Then: dependability, structure &',
      '  clarity, meaning, impact',
      '',
      '# What leaders do (Edmondson)',
      '1. Frame the work as learning',
      '2. Admit your own fallibility',
      '3. Ask questions, invite input',
      '4. Respond appreciatively'
    ].join('\n'),
    html:
      zone('p-za', 20, 52, 370, 168, 'Team A · blame') +
      zone('p-zb', 410, 52, 370, 168, 'Team B · safe to speak up', 'tm-faded') +
      fig('p-ma', 60, 124, 'blue') + fig('p-la', 336, 124, 'purple') +
      name('p-man', 77, 169, 'teammate') + name('p-lan', 353, 169, 'lead') +
      fig('p-mb', 450, 124, 'blue', 'tm-faded') + fig('p-lb', 726, 124, 'purple', 'tm-faded') +
      name('p-mbn', 467, 169, 'teammate', 'tm-faded') + name('p-lbn', 743, 169, 'lead', 'tm-faded') +
      I('p-wa', 92, 110, '!', { w: 22, h: 22, cls: 'tm-warn red hidden' }) +
      I('p-wb', 482, 110, '!', { w: 22, h: 22, cls: 'tm-warn red hidden' }) +
      bub('p-ba', 196, 74, 170, '“Who messed this up?!”', 'tm-r red') +
      bub('p-ta', 100, 110, 214, '“If I admit it, I’ll look bad…”', 'tm-think gray') +
      bub('p-sb', 490, 74, 214, '“I made a mistake in the report.”', 'blue') +
      bub('p-rb', 520, 110, 194, '“Thanks — what can we learn?”', 'tm-r green') +
      I('p-oa', 40, 188, '<span class="chip red">silence → problem grows</span>', { w: 330, cls: 'tm-ctr hidden' }) +
      I('p-ob', 430, 188, '<span class="chip green">spoken early → fixed fast</span>', { w: 330, cls: 'tm-ctr hidden' }) +
      I('p-ar', 20, 232, '<div class="hd">Google · Project Aristotle (2015)</div>' +
        '<div class="tm-sub">180+ teams studied · top factor reported:</div>' +
        '<div class="tm-rank" id="p-rank">#1 Psychological safety</div>' +
        '<div class="tm-sub">then: dependability · structure &amp; clarity ·<br>meaning · impact</div>', { w: 370, cls: 'card blue hidden' }) +
      I('p-do', 410, 232, '<div class="hd">What leaders do (Edmondson)</div>' +
        DO.map(function (t, k) { return '<div class="tm-do hidden" id="p-d' + k + '"><i>' + (k + 1) + '</i>' + t + '</div>'; }).join(''),
        { w: 370, cls: 'card green hidden' }) +
      moral(398, 'Safe to speak up → problems surface early'),
    steps: [
      { line: 5, say: 'In <b>Team A</b>, the lead meets problems with <b>blame</b>.', run: function (a) {
        a.show('p-ba'); a.flash('p-la', 'shake');
      }, wait: 2300 },
      { line: [5, 6], say: 'A teammate spots their own mistake — and <b>hesitates</b>: speaking up feels risky.', run: function (a) {
        a.show('p-wa'); a.later(400, function () { a.show('p-ta'); a.add('p-ma', 'tm-hes'); });
      }, wait: 2600 },
      { line: 7, say: 'So they stay <b>silent</b> — and the problem quietly grows until it is costly.', run: function (a) {
        a.rm('p-ma', 'tm-hes'); a.add('p-wa', 'tm-grow'); a.show('p-oa');
      }, wait: 2500 },
      { line: [8, 9], say: 'In <b>Team B</b>, the same mistake happens — and the teammate <b>says so</b> right away.', run: function (a) {
        a.add(psA, 'tm-faded'); a.rm(psB, 'tm-faded');
        a.show('p-wb'); a.later(400, function () { a.show('p-sb'); });
      }, wait: 2600 },
      { line: 10, say: 'The lead responds with <b>thanks</b> and curiosity, and the fix starts the same day.', run: function (a) {
        a.show('p-rb'); a.send('p-lb', 'p-mb', 'help', 'ok');
        a.later(700, function () { tone(a, 'p-wb', 'green'); a.set('p-wb', '✓'); a.show('p-ob'); });
      }, wait: 2700 },
      { line: [0, 1, 2, 3], say: 'The difference is <b>psychological safety</b>: a shared belief that it’s safe to take interpersonal risks.', run: function (a) {
        a.rm(psA, 'tm-faded'); a.add('p-zb', 'tm-safe');
      }, wait: 2900 },
      { line: [12, 13, 14, 15, 16], say: 'Google’s <b>Project Aristotle</b> studied 180+ teams and reported psychological safety as the top factor.', run: function (a) {
        a.show('p-ar'); a.later(500, function () { a.add('p-rank', 'glow'); a.flash('p-rank'); });
      }, wait: 3000 },
      { line: [18, 19, 20, 21, 22], say: 'Leaders build it: frame work as learning, admit fallibility, ask questions, <b>thank</b> people for bad news.', run: function (a) {
        a.rm('p-rank', 'glow'); a.show('p-do');
        range(4).forEach(function (k) { a.later(250 + k * 350, function () { a.show('p-d' + k); }); });
      }, wait: 3200 },
      { say: 'When speaking up is safe, mistakes become <b>early lessons</b> instead of late disasters.', run: function (a) {
        a.rm('p-zb', 'tm-safe'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. RACI ======================= */
  var COLS = ['Sponsor', 'PM', 'Dev', 'Design', 'Mktg', 'Support'];
  var TASKS = ['Set launch date', 'Build landing page', 'Write help FAQ', 'Train support team'];
  var DRAFT = [
    ['', 'R', 'C', 'I', 'C', 'I'],
    ['I', 'A', 'R', 'R', 'R', 'I'],
    ['C', 'A', 'C', 'C', 'C', 'R'],
    ['', 'A', 'C', '', 'I', 'R']
  ];
  var LT = { R: 'blue', A: 'purple', C: 'amber', I: 'gray', '?': 'red' };
  var rcx = function (k) { return 200 + k * 52; };
  var rry = function (i) { return 116 + i * 46; };
  var cell = function (a, i, k, L) {
    var id = 'rc' + i + '-' + k;
    if (!L) { a.hide(id); return; }
    a.text(id, L); tone(a, id, LT[L]); a.show(id);
  };
  var chk = function (a, i, ok, text) { var id = 'rq' + i; tone(a, id, ok ? 'green' : 'red'); a.set(id, text); };
  var call = function (a, t, head, text) { a.show('rcall'); tone(a, 'rcall', t); a.text('rcall-h', head); a.set('rcall-t', text); };
  var rowSt = function (a, i, st) { a.rm('rr' + i, 'tm-bad tm-good'); if (st) a.add('rr' + i, st); };
  S.push({
    id: 'raci', title: 'Roles & Responsibilities: RACI', pillar: 'Structure', file: 'launch-raci.md',
    tag: 'A RACI matrix says who <b>does</b>, who <b>owns</b>, who is <b>asked</b> and who is <b>told</b> — for every task.',
    code: [
      '# RACI for a product launch',
      'R: Responsible — does the work',
      'A: Accountable — owns the outcome',
      'C: Consulted — asked before (two-way)',
      'I: Informed — told after (one-way)',
      '',
      '# Rules of thumb',
      '1. Exactly one A per task',
      '2. At least one R per task',
      '3. Few Cs; Is are cheap',
      '# Problems found',
      '- No A → nobody decides, work stalls',
      '- Fix: Sponsor is A for the date',
      '- 3 Rs → duplicated or dropped work',
      '- Fix: Dev is R; Design, Mktg are C',
      '- 4 Cs → decision by committee',
      '- Fix: consult Dev; inform the rest',
      '',
      '# Result: clear owners, no dropped',
      '# balls, no duplicated work'
    ].join('\n'),
    html:
      COLS.map(function (c, k) {
        return I('rh' + k, rcx(k) + 14, 56, '', { w: 24, h: 32, cls: 'tm-fig tm-sm gray' }) +
          I('rn' + k, rcx(k), 92, c, { w: 52, cls: 'tm-name' });
      }).join('') +
      TASKS.map(function (t, i) { return I('rr' + i, 24, rry(i), '<span>' + t + '</span>', { w: 484, h: 40, cls: 'tm-rrow' }); }).join('') +
      TASKS.map(function (_, i) {
        return COLS.map(function (__, k) { return I('rc' + i + '-' + k, rcx(k) + 6, rry(i) + 5, '', { w: 40, h: 30, cls: 'tm-cell gray hidden' }); }).join('');
      }).join('') +
      I('rcall', 24, 310, '<b id="rcall-h">–</b><span id="rcall-t">–</span>', { w: 484, cls: 'tm-call red hidden' }) +
      I('rk', 528, 56, '<div class="hd">RACI key</div>' +
        [['R', 'Responsible', 'does the work'], ['A', 'Accountable', 'owns it · only one'], ['C', 'Consulted', 'asked before · 2-way'], ['I', 'Informed', 'told after · 1-way']].map(function (r) {
          return '<div class="tm-key"><span class="tm-cell ' + LT[r[0]] + '">' + r[0] + '</span><span><b>' + r[1] + '</b> ' + r[2] + '</span></div>';
        }).join(''), { w: 252, cls: 'card gray hidden' }) +
      I('rq', 528, 226, '<div class="hd">row checks</div>' +
        TASKS.map(function (t, i) { return '<div class="tm-chk"><span>' + t + '</span><b id="rq' + i + '">…</b></div>'; }).join(''),
        { w: 252, cls: 'card gray hidden' }) +
      moral(398, 'One A per task → clear owners, no dropped balls'),
    steps: [
      { line: 0, say: 'A product launch: <b>4 tasks</b>, <b>6 people</b> — who does what?', run: function (a) {
        a.flash(ids('rh', 6)); a.flash(ids('rr', 4));
      }, wait: 2200 },
      { line: [1, 2, 3, 4], say: '<b>R</b> does the work, <b>A</b> owns the outcome, <b>C</b> is asked first, <b>I</b> is told after.', run: function (a) {
        a.show('rk');
      }, wait: 2800 },
      { line: 0, say: 'The first draft fills every row — it <b>looks</b> complete. Now check each row.', run: function (a) {
        DRAFT.forEach(function (row, i) { row.forEach(function (L, k) { a.later(60 * (i * 6 + k), function () { cell(a, i, k, L); }); }); });
        a.later(1700, function () {
          a.show('rq'); chk(a, 0, false, 'no A ✗'); chk(a, 1, false, '3 Rs ✗'); chk(a, 2, false, '4 Cs ✗'); chk(a, 3, true, '✓');
        });
      }, wait: 3300 },
      { line: [7, 10, 11], say: '<b>No A</b> on the launch date: nobody has the final say, so the date keeps slipping.', run: function (a) {
        rowSt(a, 0, 'tm-bad'); cell(a, 0, 0, '?'); a.flash('rq0');
        call(a, 'red', 'No A', 'nobody makes the call → work stalls');
      }, wait: 2700 },
      { line: [7, 12], say: 'Fix: the <b>Sponsor</b> becomes Accountable — exactly <b>one A</b> per task.', run: function (a) {
        cell(a, 0, 0, 'A'); a.flash('rc0-0'); rowSt(a, 0, 'tm-good'); chk(a, 0, true, '✓');
        call(a, 'green', 'Fixed', 'Sponsor owns the date; PM does it');
      }, wait: 2500 },
      { line: [13, 14], say: '<b>Three Rs</b> on one page: work is duplicated — or each assumes another has it.', run: function (a) {
        rowSt(a, 1, 'tm-bad'); a.flash(['rc1-2', 'rc1-3', 'rc1-4'], 'shake');
        call(a, 'red', '3 Rs', 'three builders → clashes or gaps');
        a.later(1500, function () {
          cell(a, 1, 3, 'C'); cell(a, 1, 4, 'C'); rowSt(a, 1, 'tm-good'); chk(a, 1, true, '✓');
          call(a, 'green', 'Fixed', 'Dev builds it; Design and Mktg advise');
        });
      }, wait: 3500 },
      { line: [15, 16], say: '<b>Four Cs</b> turn the FAQ into a committee — consult one, just <b>inform</b> the rest.', run: function (a) {
        rowSt(a, 2, 'tm-bad'); a.flash(['rc2-0', 'rc2-2', 'rc2-3', 'rc2-4'], 'shake');
        call(a, 'red', '4 Cs', 'everyone must weigh in → slow');
        a.later(1500, function () {
          cell(a, 2, 0, ''); cell(a, 2, 3, 'I'); cell(a, 2, 4, 'I'); rowSt(a, 2, 'tm-good'); chk(a, 2, true, '✓');
          call(a, 'green', 'Fixed', 'consult Dev; inform Design and Mktg');
        });
      }, wait: 3500 },
      { line: [7, 8, 18, 19], say: 'Every task now has <b>one A</b> and <b>at least one R</b>: no dropped balls, no duplicated work.', run: function (a) {
        range(4).forEach(function (i) { rowSt(a, i, 'tm-good'); });
        call(a, 'green', 'Clear', 'one owner per task, few voices per decision');
        a.add('rq', 'glow'); tone(a, 'rq', 'green');
      }, wait: 2900 },
      { say: 'Make ownership explicit: <b>one Accountable</b> per task, agreed up front.', run: function (a) {
        a.rm('rq', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Communication channels ======================= */
  var CC = [230, 218], CR = 148, NS = [3, 5, 10, 15];
  var chN = function (n) { return n * (n - 1) / 2; };
  var cPos = function (n, k) { var t = (-90 + 360 * k / n) * Math.PI / 180; return [CC[0] + CR * Math.cos(t), CC[1] + CR * Math.sin(t)]; };
  var chIds = function (n) { var r = []; for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) r.push('ch' + n + '-' + i + '-' + j); return r; };
  var CLU = [[140, 130], [320, 130], [230, 300]];
  var clPos = function (c, k) {
    var a0 = Math.atan2(187 - CLU[c][1], 230 - CLU[c][0]), t = a0 + k * 2 * Math.PI / 5;
    return [CLU[c][0] + 52 * Math.cos(t), CLU[c][1] + 52 * Math.sin(t)];
  };
  var cqIds = function () { var r = []; for (var c = 0; c < 3; c++) for (var i = 0; i < 5; i++) for (var j = i + 1; j < 5; j++) r.push('cq' + c + '-' + i + '-' + j); return r; };
  var LEADS = [[0, 1], [1, 2], [0, 2]];
  var leadIds = LEADS.map(function (p) { return 'cl' + p[0] + p[1]; });
  var allCh = NS.reduce(function (r, n) { return r.concat(chIds(n)); }, []).concat(cqIds(), leadIds);
  var nodes = ids('cn', 15);
  var setN = function (a, n, k) {
    range(15).forEach(function (i) {
      if (i < n) { var p = cPos(n, i); a.show('cn' + i); a.move('cn' + i, r1(p[0] - 14), r1(p[1] - 14)); }
      else { a.hide('cn' + i); a.move('cn' + i, CC[0] - 14, CC[1] - 14); }
    });
    a.rm(allCh, 'drawn'); a.later(350, function () { a.draw(chIds(n)); });
    a.text('c-n', n + ' people'); a.set('c-ch', String(chN(n))); a.set('c-calc', n + ' × ' + (n - 1) + ' ÷ 2 = ' + chN(n));
    a.show('c-b' + k); a.css('c-bi' + k, 'width', (chN(n) / 105 * 100).toFixed(1) + '%');
    a.rm(ids('c-b', 4), 'tm-hot'); a.add('c-b' + k, 'tm-hot');
  };
  S.push({
    id: 'communication-channels', title: 'Communication Overhead', pillar: 'Structure', file: 'team-size.md',
    tag: 'Every person you add must stay in sync with everyone else — channels grow as <b>n(n−1)/2</b>.',
    code: [
      '# Communication channels',
      'Formula: n(n−1)/2 for n people',
      '- 3 people  → 3 channels',
      '- 5 people  → 10 channels',
      '- 10 people → 45 channels',
      '- 15 people → 105 channels',
      '(5× the people, 35× the channels)',
      '',
      '# Brooks’s law (Fred Brooks, 1975)',
      '“Adding manpower to a late software',
      'project makes it later.”',
      '- Newcomers need ramp-up time',
      '- Each one adds more channels',
      '',
      '# Fixes',
      '1. Small teams: 3 teams of 5 → 33',
      '2. Clear interfaces: leads link teams',
      '3. Async written updates'
    ].join('\n'),
    html: svg(
      NS.map(function (n) {
        return chIds(n).map(function (id) {
          var m = id.split('-'), p = cPos(n, +m[1]), q = cPos(n, +m[2]);
          return wire(id, line(p, q), { cls: 'tm-chan blue' + (n >= 10 ? ' tm-thin' : ''), marker: 'none' });
        }).join('');
      }).join('') +
      cqIds().map(function (id) {
        var m = id.slice(2).split('-'), c = +m[0];
        return wire(id, line(clPos(c, +m[1]), clPos(c, +m[2])), { cls: 'tm-chan ' + ['blue', 'green', 'purple'][c], marker: 'none' });
      }).join('') +
      LEADS.map(function (p, k) { return wire(leadIds[k], line(clPos(p[0], 0), clPos(p[1], 0)), { cls: 'tm-chan tm-lead amber', marker: 'none' }); }).join('')) +
      nodes.map(function (id, k) {
        var p = k < 3 ? cPos(3, k) : CC;
        return I(id, r1(p[0] - 14), r1(p[1] - 14), '', { w: 28, h: 28, cls: 'tm-node blue' + (k < 3 ? '' : ' hidden') });
      }).join('') +
      I('c-doc', 296, 236, '✎ written update', { w: 116, cls: 'tm-doc hidden' }) +
      I('c-f', 440, 56, '<div class="hd">channels = n(n−1)/2</div>' +
        '<div class="tm-big"><span id="c-n">3 people</span><i>→</i><b id="c-ch">3</b><small>channels</small></div>' +
        '<div class="tm-calc" id="c-calc">3 × 2 ÷ 2 = 3</div>', { w: 340, cls: 'card blue' }) +
      I('c-bars', 440, 170, '<div class="hd">people → channels</div>' + NS.map(function (n, k) {
        return '<div class="tm-hbar hidden" id="c-b' + k + '"><span>' + n + ' people</span><span class="tm-track"><i id="c-bi' + k + '" style="width:0"></i></span><b>' + chN(n) + '</b></div>';
      }).join(''), { w: 340, cls: 'card gray' }) +
      I('c-k', 440, 314, '<div class="hd" id="c-kh">–</div><div class="tm-kb" id="c-kb">–</div>', { w: 340, cls: 'card amber hidden' }) +
      moral(398, 'Every person adds channels — keep teams small, link them clearly'),
    steps: [
      { line: [1, 2], say: '<b>3 people</b> need <b>3</b> channels to stay in sync — easy.', run: function (a) {
        setN(a, 3, 0);
      }, wait: 2300 },
      { line: 3, say: '<b>5 people</b>: <b>10</b> channels — still one conversation.', run: function (a) {
        setN(a, 5, 1);
      }, wait: 2300 },
      { line: 4, say: '<b>10 people</b>: <b>45</b> channels — meetings get long, news travels slowly.', run: function (a) {
        setN(a, 10, 2);
      }, wait: 2500 },
      { line: [5, 6], say: '<b>15 people</b>: <b>105</b> channels — 5× the people, <b>35×</b> the coordination.', run: function (a) {
        setN(a, 15, 3);
      }, wait: 2700 },
      { line: [8, 9, 10, 11, 12], say: '<b>Brooks’s law</b>: adding people to a late project makes it later — ramp-up plus more channels.', run: function (a) {
        tone(a, nodes.slice(10), 'amber'); a.flash(nodes.slice(10));
        a.show('c-k'); tone(a, 'c-k', 'amber'); a.text('c-kh', 'Brooks’s law (1975)');
        a.set('c-kb', '“Adding manpower to a late software project makes it later.”');
      }, wait: 3100 },
      { line: [14, 15], say: 'Fix: split into <b>3 teams of 5</b> — 30 channels inside + 3 between leads = <b>33</b>.', run: function (a) {
        a.rm(allCh, 'drawn');
        range(15).forEach(function (i) { var c = Math.floor(i / 5), p = clPos(c, i % 5); a.move('cn' + i, r1(p[0] - 14), r1(p[1] - 14)); tone(a, 'cn' + i, ['blue', 'green', 'purple'][c]); });
        a.later(600, function () { a.draw(cqIds()); });
        a.text('c-n', '3 teams of 5'); a.set('c-ch', '33'); a.set('c-calc', '3 × 10 inside + 3 between leads');
        a.rm(ids('c-b', 4), 'tm-hot');
        tone(a, 'c-k', 'green'); a.text('c-kh', 'Fixes');
        a.set('c-kb', '<span class="tm-fx tm-on" id="c-x0">1 small teams</span><span class="tm-fx" id="c-x1">2 clear interfaces</span><span class="tm-fx" id="c-x2">3 async updates</span>');
      }, wait: 3000 },
      { line: [16, 17], say: 'Leads form a clear <b>interface</b> between teams, and <b>written updates</b> replace extra meetings.', run: function (a) {
        a.draw(leadIds); a.add(['cn0', 'cn5', 'cn10'], 'tm-leadn'); a.show('c-doc');
        a.add('c-x1 c-x2', 'tm-on');
        [0, 5, 10].forEach(function (n, k) { a.later(400 + k * 250, function () { a.send('cn' + n, 'c-doc', '', 'tm-pk'); }); });
      }, wait: 3000 },
      { say: 'Smaller teams with clear links keep coordination cost <b>flat</b> as you grow.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. Scrum ======================= */
  var PILLS = ['Product backlog', 'Sprint planning', 'Sprint backlog', 'Daily Scrum', 'Increment', 'Sprint review', 'Retrospective'];
  var spx = function (k) { return 18 + k * 110; };
  var STORY = ['Sign-up', 'Search', 'Cart', 'Export', 'Dark mode', 'Gift cards'];
  var blPos = function (r) { return [34, 160 + r * 34]; };
  var bdPos = function (c, r) { return [192 + c * 140, 160 + r * 38]; };
  var spOn = function (a, k) { a.rm(ids('sp', 7), 'tm-on'); a.add('sp' + k, 'tm-on'); };
  var mv = function (a, id, p) { a.move(id, p[0], p[1]); };
  var day = function (a, d) { a.set('ss-d', d + ' / 10'); a.css('ss-bar', 'width', (d * 10) + '%'); };
  S.push({
    id: 'scrum', title: 'Agile with Scrum', pillar: 'Process', file: 'scrum.md',
    tag: 'Scrum delivers in short <b>sprints</b>: plan a goal, sync daily, ship an increment, then inspect and improve.',
    code: [
      '# The Scrum Team (Scrum Guide)',
      'Product Owner: maximises value',
      'Scrum Master: coaches, clears blockers',
      'Developers: build the increment',
      '',
      '# Product backlog: ordered by the PO',
      '',
      '# One sprint (≤ 1 month; here 2 weeks)',
      '1. Sprint planning: goal + items',
      '   → the sprint backlog',
      '2. Daily Scrum: 15 min, every day —',
      '   inspect progress, adapt the plan',
      '3. Increment: done, usable work',
      '   (meets the Definition of Done)',
      '4. Sprint review: show stakeholders,',
      '   update the product backlog',
      '5. Retrospective: improve how we work',
      '↺ The next sprint starts right away'
    ].join('\n'),
    html: svg(
      range(6).map(function (k) { return wire('sa' + k, 'M ' + (spx(k) + 101) + ' 73 L ' + (spx(k + 1) - 1) + ' 73', { cls: 'tm-flow' }); }).join('') +
      wire('sret', 'M 728 91 L 728 113 L 178 113 L 178 93', { cls: 'tm-flow tm-ret' })) +
      PILLS.map(function (p, k) { return I('sp' + k, spx(k), 56, p, { w: 100, h: 34, cls: 'tm-pill' }); }).join('') +
      I('sret-l', 400, 104, '↺ next sprint', { w: 110, cls: 'tm-loopl hidden' }) +
      I('sbl', 18, 128, '<div class="hd">product backlog</div>', { w: 156, h: 212, cls: 'card gray' }) +
      ['To do', 'In progress', 'Done'].map(function (c, k) { return zone('scol' + k, 186 + k * 140, 128, 132, 212, c); }).join('') +
      STORY.map(function (s, k) { var p = blPos(Math.min(k, 2)); return I('st' + k, p[0], p[1], s, { w: 120, h: 28, cls: 'tm-story gray hidden' }); }).join('') +
      I('sinc', 472, 300, 'Increment ✓', { w: 120, h: 28, cls: 'tm-story tm-inc green hidden' }) +
      I('sgoal', 186, 348, '<b>Sprint goal:</b> shoppers can check out', { w: 412, cls: 'tm-goal hidden' }) +
      I('sretro', 196, 176, '<div class="hd">retrospective</div><div class="tm-sub"><b>keep:</b> pairing on tricky work</div>' +
        '<div class="tm-sub"><b>try:</b> smaller stories next sprint</div>', { w: 252, cls: 'card purple hidden' }) +
      I('sr', 614, 128, '<div class="hd">Scrum Team</div>' +
        [['Product Owner', 'orders the backlog'], ['Scrum Master', 'coaches, clears blockers'], ['Developers', 'build the increment']].map(function (r, k) {
          return '<div class="tm-role" id="sr' + k + '"><b>' + r[0] + '</b><small>' + r[1] + '</small></div>';
        }).join(''), { w: 166, cls: 'card purple hidden' }) +
      I('ss', 614, 284, '<div class="hd">sprint · 2 weeks</div>' +
        '<div class="tm-day"><span class="tm-spin" id="ss-spin">↻</span>Daily Scrum · 15 min</div>' +
        '<div class="tm-prog"><i id="ss-bar"></i></div><div class="tm-dayn">day <b id="ss-d">0 / 10</b></div>', { w: 166, cls: 'card blue hidden' }) +
      moral(398, 'Short sprints + daily sync + review & retro = steady learning'),
    steps: [
      { line: [0, 1, 2, 3], say: 'A Scrum Team: a <b>Product Owner</b>, a <b>Scrum Master</b> and the <b>Developers</b>.', run: function (a) {
        a.show('sr'); a.flash(ids('sr', 3));
      }, wait: 2600 },
      { line: 5, say: 'The <b>Product Owner</b> keeps one <b>product backlog</b>, ordered by value.', run: function (a) {
        spOn(a, 0); a.add('sr0', 'tm-on');
        range(5).forEach(function (k) { a.later(k * 150, function () { mv(a, 'st' + k, blPos(k)); a.show('st' + k); }); });
      }, wait: 2500 },
      { line: [8, 9], say: '<b>Sprint planning</b>: the team sets a <b>sprint goal</b> and pulls the top items into the sprint backlog.', run: function (a) {
        a.rm('sr0', 'tm-on'); spOn(a, 1); a.show('sgoal');
        a.later(600, function () {
          spOn(a, 2);
          range(3).forEach(function (k) { mv(a, 'st' + k, bdPos(0, k)); tone(a, 'st' + k, 'blue'); });
          mv(a, 'st3', blPos(0)); mv(a, 'st4', blPos(1));
          a.show('ss'); day(a, 0);
        });
      }, wait: 2900 },
      { line: [10, 11], say: 'Each day a 15-minute <b>Daily Scrum</b>: inspect progress, adapt the plan. Sign-up starts.', run: function (a) {
        spOn(a, 3); a.add('ss-spin', 'tm-run'); a.add('sr2', 'tm-on'); day(a, 1);
        mv(a, 'st0', bdPos(1, 0)); tone(a, 'st0', 'amber');
      }, wait: 2600 },
      { line: [10, 11], say: 'Day 5: Sign-up is done; Cart is <b>blocked</b> — the Scrum Master clears the way.', run: function (a) {
        day(a, 5); mv(a, 'st0', bdPos(2, 0)); tone(a, 'st0', 'green');
        mv(a, 'st1', bdPos(1, 1)); mv(a, 'st2', bdPos(1, 2)); tone(a, 'st1', 'amber'); tone(a, 'st2', 'red'); a.text('st2', 'Cart · blocked');
        a.later(1100, function () {
          a.rm('sr2', 'tm-on'); a.add('sr1', 'tm-on'); a.send('sr1', 'st2', 'unblock', 'ok');
          a.later(700, function () { tone(a, 'st2', 'amber'); a.set('st2', 'Cart'); });
        });
      }, wait: 3300 },
      { line: [12, 13], say: 'Day 10: everything meets the <b>Definition of Done</b> — a usable <b>Increment</b>.', run: function (a) {
        a.rm('sr1', 'tm-on'); spOn(a, 4); day(a, 10); a.rm('ss-spin', 'tm-run');
        mv(a, 'st1', bdPos(2, 1)); mv(a, 'st2', bdPos(2, 2)); tone(a, 'st1 st2', 'green');
        a.later(500, function () { a.show('sinc'); a.add('sinc', 'glow'); });
      }, wait: 2700 },
      { line: [14, 15], say: '<b>Sprint review</b>: stakeholders try the increment; feedback becomes a new backlog item.', run: function (a) {
        spOn(a, 5); a.rm('sinc', 'glow'); a.add('sr0', 'tm-on');
        a.send('sinc', 'sbl', 'feedback');
        a.later(700, function () { mv(a, 'st5', blPos(2)); a.show('st5'); tone(a, 'st5', 'purple'); });
      }, wait: 2800 },
      { line: [16, 17], say: '<b>Retrospective</b>: the team improves <b>how</b> it works — then the next sprint begins.', run: function (a) {
        a.rm('sr0', 'tm-on'); spOn(a, 6); a.show('sretro'); a.add(['st0', 'st1', 'st2'], 'tm-faded');
        a.later(900, function () { a.draw('sret'); a.show('sret-l'); a.add('sp1', 'tm-on'); });
      }, wait: 3000 },
      { say: 'Scrum is a loop of <b>plan → build → inspect → adapt</b>, every few weeks.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Decision making ======================= */
  var DX = function (b) { return 60 + b * 340; };
  var DY = function (s) { return 320 - s * 240; };
  var MODES = [
    { n: 'Autocratic', b: 0.10, s: 0.92, lab: [12, -9] },
    { n: 'Consultative', b: 0.38, s: 0.70, lab: [12, -9] },
    { n: 'Consensus', b: 0.92, s: 0.14, lab: [-86, -9], right: true },
    { n: 'Consent', b: 0.72, s: 0.48, lab: [12, -9] },
    { n: 'Delegated', b: 0.58, s: 0.80, lab: [12, -9] }
  ];
  var PEOPLE = ['Kim', 'Sam', 'Alex', 'Lee', 'Jo'];
  var dfx = function (k) { return 462 + k * 64; };
  var dFigs = ids('d-f', 5), dMarks = ids('d-m', 5), dNames = ids('d-n', 5);
  var mark = function (a, k, txt, t) { var id = 'd-m' + k; if (!txt) { a.hide(id); return; } a.text(id, txt); tone(a, id, t); a.show(id); };
  var marks = function (a, list) { list.forEach(function (m, k) { if (m) mark(a, k, m[0], m[1]); else mark(a, k, ''); }); };
  var dMode = function (a, k, text) {
    var M = MODES[k];
    tone(a, ids('d-p', 5), 'gray'); a.rm(ids('d-l', 5), 'tm-on'); a.rm(ids('d-p', 5), 'glow');
    a.show(['d-p' + k, 'd-l' + k]); tone(a, 'd-p' + k, 'blue'); a.add('d-p' + k, 'glow'); a.add('d-l' + k, 'tm-on');
    a.set('d-mode', text);
    if (M) a.rm(dFigs, 'glow tm-faded');
  };
  S.push({
    id: 'decision-making', title: 'Making Team Decisions', pillar: 'Process', file: 'decisions.md',
    tag: 'Decide <b>how</b> you’ll decide: trade speed against buy-in, name who approves, then commit and write it down.',
    code: [
      '# Who decides? (pick before deciding)',
      'Autocratic: leader decides alone',
      'Consultative: ask input, leader decides',
      'Consensus: everyone must agree',
      'Consent: go unless a strong objection',
      'Delegated: closest person/team decides',
      '(trade-off: speed vs buy-in)',
      '',
      '# DACI: name the roles up front',
      'Driver: runs the process — Sam',
      'Approver: makes the call (one) — Alex',
      'Contributors: give input — Kim, Lee',
      'Informed: told the result — Jo, team',
      '',
      '# After the decision',
      '- Disagree and commit:',
      '  “I’d pick B, but I’m all in on A.”',
      '- Write it down: what, why, who, when'
    ].join('\n'),
    html: svg(
      '<defs><marker id="tm-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="tm-ahp" d="M0,0 L10,5 L0,10 z"/></marker></defs>' +
      '<path class="tm-axis" d="M 60 70 L 60 320 L 412 320" marker-start="url(#tm-ah)" marker-end="url(#tm-ah)"/>' +
      wire('d-trade', 'M 80 86 C 170 130, 290 210, 392 302', { cls: 'tm-trade', marker: 'none' })) +
      I('d-yl', 70, 60, '<b>faster</b>', { cls: 'label' }) +
      I('d-xl', 306, 328, 'more <b>buy-in</b>', { w: 106, cls: 'label' }) +
      MODES.map(function (M, k) {
        var x = DX(M.b), y = DY(M.s);
        return I('d-p' + k, r1(x - 7), r1(y - 7), '', { w: 14, h: 14, cls: 'tm-pt gray hidden' }) +
          I('d-l' + k, r1(x + M.lab[0]), r1(y + M.lab[1]), M.n, { w: 78, cls: 'tm-plab hidden' + (M.right ? ' tm-rt' : '') });
      }).join('') +
      PEOPLE.map(function (p, k) {
        return fig('d-f' + k, dfx(k), 64, k === 2 ? 'purple' : 'blue') + name('d-n' + k, dfx(k) + 17, 110, p) +
          I('d-m' + k, dfx(k) + 22, 54, '', { cls: 'tm-mark gray hidden' });
      }).join('') +
      I('d-mode', 450, 136, '–', { w: 330, cls: 'tm-mode' }) +
      I('d-daci', 450, 166, '<div class="hd">DACI · pick an analytics tool</div>' +
        [['D', 'Driver', 'Sam', 'blue'], ['A', 'Approver', 'Alex', 'purple'], ['C', 'Contributors', 'Kim, Lee', 'amber'], ['I', 'Informed', 'Jo + team', 'gray']].map(function (r, k) {
          return '<div class="tm-drow hidden" id="d-r' + k + '"><span class="tm-cell ' + r[3] + '">' + r[0] + '</span><i>' + r[1] + '</i><b>' + r[2] + '</b></div>';
        }).join(''), { w: 330, cls: 'card blue hidden' }) +
      I('d-rec', 450, 306, '<div class="hd">decision record · 3 Mar</div>' +
        '<div class="tm-sub"><b>Adopt Tool A</b> — cheaper, fits our stack</div>' +
        '<div class="tm-sub">approver: Alex · revisit next quarter</div>', { w: 330, cls: 'card green hidden' }) +
      moral(398, 'Agree how you’ll decide — then commit and write it down'),
    steps: [
      { line: [0, 1], say: '<b>Autocratic</b>: the leader decides alone — fastest, but little buy-in.', run: function (a) {
        dMode(a, 0, 'Alex decides alone'); a.add(['d-f0', 'd-f1', 'd-f3', 'd-f4'], 'tm-faded'); a.add('d-f2', 'glow');
        marks(a, [null, null, ['✓', 'purple'], null, null]);
      }, wait: 2500 },
      { line: 2, say: '<b>Consultative</b>: the leader gathers input first, then decides.', run: function (a) {
        dMode(a, 1, 'Alex asks everyone, then decides'); a.add('d-f2', 'glow');
        marks(a, [null, null, null, null, null]);
        [0, 1, 3, 4].forEach(function (k, i) { a.later(i * 180, function () { a.send('d-f' + k, 'd-f2', '', 'tm-pk'); }); });
        a.later(1200, function () { mark(a, 2, '✓', 'purple'); });
      }, wait: 2700 },
      { line: 3, say: '<b>Consensus</b>: everyone must agree — full buy-in, but one holdout stalls it.', run: function (a) {
        dMode(a, 2, 'everyone must say yes');
        marks(a, [['✓', 'green'], ['✓', 'green'], ['✓', 'green'], ['✗', 'red'], ['✓', 'green']]);
        a.later(1300, function () { mark(a, 3, '✓', 'green'); a.flash('d-m3'); });
      }, wait: 2900 },
      { line: 4, say: '<b>Consent</b>: go ahead unless someone raises a <b>strong objection</b> — “good enough, safe to try”.', run: function (a) {
        dMode(a, 3, 'go unless a strong objection');
        marks(a, [['✓', 'green'], ['✓', 'green'], ['✓', 'green'], ['~', 'amber'], ['✓', 'green']]);
      }, wait: 2800 },
      { line: [5, 6], say: '<b>Delegated</b>: hand it to whoever is closest to the work. Each style trades <b>speed</b> for <b>buy-in</b>.', run: function (a) {
        dMode(a, 4, 'Alex hands the call to Kim'); marks(a, [null, null, null, null, null]);
        a.send('d-f2', 'd-f0', 'yours', 'ok'); a.later(700, function () { a.add('d-f0', 'glow'); mark(a, 0, '✓', 'blue'); });
        a.later(900, function () { a.draw('d-trade'); a.show(ids('d-p', 5).concat(ids('d-l', 5))); });
      }, wait: 3000 },
      { line: [8, 9, 10, 11, 12], say: 'A <b>DACI</b> (or RAPID) chart names who drives, who <b>approves</b> — just one — who contributes, who’s told.', run: function (a) {
        a.rm(dFigs, 'glow'); a.set('d-mode', 'roles agreed before the debate'); a.show('d-daci');
        marks(a, [['C', 'amber'], ['D', 'blue'], ['A', 'purple'], ['C', 'amber'], ['I', 'gray']]);
        range(4).forEach(function (k) { a.later(200 + k * 300, function () { a.show('d-r' + k); }); });
      }, wait: 3200 },
      { line: [14, 15, 16], say: 'Lee preferred Tool B, but once Alex decides, Lee <b>disagrees and commits</b> — no quiet sabotage.', run: function (a) {
        mark(a, 3, '✗', 'red'); a.set('d-mode', 'Lee: “I’d pick B, but I’m all in on A.”');
        a.later(1200, function () { mark(a, 3, '✓', 'green'); a.flash('d-m3'); a.add('d-f3', 'glow'); });
      }, wait: 3000 },
      { line: 17, say: '<b>Write it down</b>: what was decided, why, who approved, and when to revisit.', run: function (a) {
        a.rm('d-f3', 'glow'); a.set('d-mode', 'everyone can find the decision later');
        a.send('d-daci', 'd-rec', 'record', 'ok'); a.later(600, function () { a.show('d-rec'); a.add('d-rec', 'glow'); });
      }, wait: 2800 },
      { say: 'Clear <b>who decides</b> + commitment + a written record = decisions that stick.', run: function (a) {
        a.rm('d-rec', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.TEAM_SCENES = S;
})();
