/* Managing People track — core lessons as looping, step-synced animations.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step
 * highlights the note line(s) it illustrates (0-indexed, looked up by text with `at`).
 * People are simple SVG figures (manager wears a tie); moods change the mouth.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on exactly the same picture as live playback. CSS: track.css (pp-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for managers ---- */
  var FIG = '<svg class="pp-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pp-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="pp-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="pp-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pp-eye" cx="27" cy="18.5" r="1.8"/><circle class="pp-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pp-mo pp-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="pp-mo pp-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pp-mo pp-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'pp-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'pp-hap pp-sad'); if (m) a.add(id, 'pp-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right), l / r (pointing left / right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'pp-bub pp-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  /* labelled horizontal meter; value text has id <id>-v */
  var meter = function (id, label, t) {
    return '<div class="pp-mrow ' + t + '"><span>' + label + '</span><span class="pp-track"><i id="' + id + '"></i></span><b id="' + id + '-v">–</b></div>';
  };
  var setM = function (a, id, pct, txt) { a.css(id, 'width', pct + '%'); a.text(id + '-v', txt); };

  var S = [];

  /* ======================= 1. Situational Leadership ======================= */
  var slCode = [
    '# Situational Leadership',
    '(Hersey & Blanchard; SLII style names)',
    'Directive: tell what, how and when',
    'Supportive: listen, encourage, involve',
    '',
    '# Four styles',
    'S1 Directing: high direct, low support',
    'S2 Coaching: high direct, high support',
    'S3 Supporting: low direct, high support',
    'S4 Delegating: low direct, low support',
    '',
    '# Match the person (per task)',
    '1. New and eager → Directing',
    '2. Learning, discouraged → Coaching',
    '3. Able but unsure → Supporting',
    '4. Able and confident → Delegating',
    '- New task? Start again at 1',
    '',
    '# Watch for mismatches',
    '- Directing an expert = micromanaging',
    '- Delegating to a novice = abandoning'
  ];
  var slAt = finder(slCode);
  /* quadrants: x = directive (low → high), y = supportive (high at top) */
  var QW = 175, QH = 128;
  var SQ = {
    S3: { x: 40, y: 64, t: 'green', n: 'S3 · Supporting', s: 'listen &amp; encourage', c: 'pp-q1' },
    S2: { x: 215, y: 64, t: 'purple', n: 'S2 · Coaching', s: 'explain &amp; encourage', c: 'pp-q2' },
    S4: { x: 40, y: 192, t: 'amber', n: 'S4 · Delegating', s: 'hand over &amp; trust', c: 'pp-q3' },
    S1: { x: 215, y: 192, t: 'blue', n: 'S1 · Directing', s: 'tell &amp; show how', c: 'pp-q4' }
  };
  var SQK = ['S1', 'S2', 'S3', 'S4'];
  var DEV = [['D4', 'amber'], ['D3', 'green'], ['D2', 'purple'], ['D1', 'blue']];   /* left → right under the grid */
  var SL = [
    { q: 'S1', mon: 'month 1', comp: [15, 'low'], comm: [90, 'high'], d: 3, dl: 'D1 · enthusiastic beginner',
      leo: '“Here’s how: I’ll show you, then you try.”', maya: '“I’m new — and excited!”', m: 'hap' },
    { q: 'S2', mon: 'month 3', comp: [40, 'some'], comm: [30, 'low'], d: 2, dl: 'D2 · disillusioned learner',
      leo: '“Tough week? Let’s work it out together.”', maya: '“This is harder than I thought…”', m: 'sad' },
    { q: 'S3', mon: 'month 6', comp: [72, 'good'], comm: [55, 'wobbly'], d: 1, dl: 'D3 · capable but cautious',
      leo: '“You’ve got this. What’s your plan?”', maya: '“I can do it… I think?”', m: null },
    { q: 'S4', mon: 'month 12', comp: [92, 'high'], comm: [92, 'high'], d: 0, dl: 'D4 · self-reliant achiever',
      leo: '“It’s yours. Tell me how it goes.”', maya: '“On it — I’ll keep you posted.”', m: 'hap' },
    { q: 'S1', mon: 'new task: pitch', comp: [15, 'low'], comm: [85, 'high'], d: 3, dl: 'D1 again · for pitching',
      leo: '“First pitch? Let’s plan it step by step.”', maya: '“I’ve never pitched before!”', m: null }
  ];
  var slStage = function (a, k) {
    var s = SL[k], q = SQ[s.q];
    a.rm('sl-S1 sl-S2 sl-S3 sl-S4', 'pp-on');
    a.add('sl-' + s.q, 'pp-on');
    a.show('sl-mk'); a.move('sl-mk', q.x + 42, q.y + 88); tone(a, 'sl-mk', q.t);
    a.set('sl-mon', s.mon);
    setM(a, 'sl-comp', s.comp[0], s.comp[1]); setM(a, 'sl-comm', s.comm[0], s.comm[1]);
    a.text('sl-dl', s.dl); tone(a, 'sl-dl', DEV[s.d][1]);
    a.rm(ids('sl-d', 4), 'pp-on'); a.add('sl-d' + s.d, 'pp-on');
    talk(a, 'sl-bl', s.leo); tone(a, 'sl-bl', q.t);
    a.later(500, function () { talk(a, 'sl-bm', s.maya); });
    mood(a, 'sl-maya', s.m);
  };
  S.push({
    id: 'situational-leadership', title: 'Situational Leadership', pillar: 'Leading', file: 'leadership-styles.md',
    tag: 'No single best style: adjust how much you <b>direct</b> and <b>support</b> to the person’s development on the task.',
    code: slCode.join('\n'),
    html: svg(
      wire('sl-ay', 'M 30 322 L 30 66', { cls: '' }) +
      wire('sl-ax', 'M 40 330 L 388 330', { cls: '' }) +
      wire('sl-cv', 'M 372 300 C 330 40, 100 40, 58 300', { cls: 'pp-curve', marker: 'none' })) +
      SQK.map(function (k) {
        var q = SQ[k];
        return I('sl-' + k, q.x, q.y, '<b>' + q.n + '</b><small>' + q.s + '</small>', { w: QW, h: QH, cls: 'pp-quad ' + q.c + ' ' + q.t + ' hidden' });
      }).join('') +
      I('sl-yl', 40, 42, 'supportive behaviour ↑', { cls: 'pp-axl hidden' }) +
      I('sl-xl', 215, 336, 'directive behaviour →', { w: 175, cls: 'pp-axl hidden', style: 'text-align:right;' }) +
      I('sl-dev', 40, 354, DEV.map(function (d, k) { return '<span id="sl-d' + k + '" class="' + d[1] + '">' + d[0] + '</span>'; }).join(''), { w: 350, cls: 'pp-dev hidden' }) +
      I('sl-mk', SQ.S1.x + 42, SQ.S1.y + 88, 'Leo’s style', { w: 92, h: 24, cls: 'pp-mark blue hidden' }) +
      I('sl-card', 420, 52, '<div class="hd">Maya · <span id="sl-mon">month 1</span></div>' +
        meter('sl-comp', 'competence', 'blue') + meter('sl-comm', 'commitment', 'green') +
        '<div class="pp-cardline" id="sl-dl">–</div>', { w: 360, cls: 'card gray hidden' }) +
      bub('sl-bl', 416, 194, 196, 'bl') +
      bub('sl-bm', 622, 194, 158, 'br', 'purple') +
      fig('sl-leo', 434, 286, 'Leo', 'manager', 'blue pp-mgr hidden') +
      fig('sl-maya', 704, 286, 'Maya', 'new analyst', 'purple hidden') +
      I('sl-mm1', 416, 206, '✗ Directing an expert → micromanaged', { cls: 'chip red hidden' }) +
      I('sl-mm2', 416, 244, '✗ Delegating to a novice → abandoned', { cls: 'chip red hidden' }) +
      moral(398, 'No single best style — match it to the person and the task'),
    steps: [
      { line: slAt('Directive:', 'Supportive:'), say: 'Two dials every manager controls: <b>directive</b> (tell how) and <b>supportive</b> (listen, encourage).', run: function (a) {
        a.draw('sl-ay sl-ax'); a.show('sl-yl sl-xl'); a.flash('sl-yl sl-xl');
      }, wait: 2600 },
      { line: slAt('S1 Directing', 'S2 Coaching', 'S3 Supporting', 'S4 Delegating'), say: 'Combine them and you get four styles: <b>Directing, Coaching, Supporting, Delegating</b>.', run: function (a) {
        SQK.forEach(function (k, i) { a.later(i * 260, function () { a.show('sl-' + k); a.flash('sl-' + k); }); });
      }, wait: 2800 },
      { line: slAt('1. New and eager'), say: 'Month 1: Maya is eager but has no skills yet, so Leo uses <b>Directing</b>.', run: function (a) {
        a.show('sl-card sl-dev sl-leo sl-maya'); slStage(a, 0);
      }, wait: 3200 },
      { line: slAt('2. Learning, discouraged'), say: 'Month 3: skills growing, confidence dips — Leo shifts to <b>Coaching</b>.', run: function (a) {
        slStage(a, 1);
      }, wait: 3000 },
      { line: slAt('3. Able but unsure'), say: 'Month 6: capable but unsure — <b>Supporting</b>: less telling, more listening.', run: function (a) {
        slStage(a, 2);
      }, wait: 3000 },
      { line: slAt('4. Able and confident'), say: 'Month 12: skilled and confident — <b>Delegating</b>; Leo’s style has followed the curve.', run: function (a) {
        slStage(a, 3); a.later(400, function () { a.draw('sl-cv'); });
      }, wait: 3200 },
      { line: slAt('- New task?'), say: 'Development is <b>per task</b>: her first client pitch puts her back at D1, so Directing again.', run: function (a) {
        slStage(a, 4);
      }, wait: 3200 },
      { line: slAt('- Directing an expert', '- Delegating to a novice'), say: 'Mismatch the style and it backfires: experts feel <b>micromanaged</b>, novices feel <b>abandoned</b>.', run: function (a) {
        a.hide('sl-bl sl-bm'); a.show('sl-mm1'); a.later(300, function () { a.show('sl-mm2'); });
      }, wait: 3000 },
      { say: 'Good leaders <b>flex</b>: same person, different tasks, different styles.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Feedback: SBI ======================= */
  var fbCode = [
    '# Feedback with SBI',
    '(Center for Creative Leadership)',
    '',
    '# Vague labels make people defensive',
    '✗ “You’re unprofessional.”',
    '  (a judgement: no facts, nothing to fix)',
    '',
    '# Situation · Behavior · Impact',
    'Situation: when and where',
    '  “In Tuesday’s client call,”',
    'Behavior: what you saw or heard',
    '  “you interrupted the client 3 times.”',
    'Impact: the effect it had',
    '  “They stopped sharing details.”',
    '',
    '# Then make it a two-way talk',
    '1. Ask: “How did it look to you?”',
    '2. Agree next steps together',
    '',
    '# Praise works the same way',
    '  “In today’s demo,”',
    '  “you paused to invite questions;”',
    '  “the client signed off on the spot.”',
    '',
    '# Timing and place',
    '- Soon, while it is fresh',
    '- Criticism in private',
    '- Praise: private or public, as they like'
  ];
  var fbAt = finder(fbCode);
  var SBI = [['S', 'Situation', 'blue'], ['B', 'Behavior', 'amber'], ['I', 'Impact', 'purple']];
  var FB_NEG = ['In Tuesday’s client call,', 'you interrupted the client three times.', 'They stopped sharing details we needed.'];
  var FB_POS = ['In today’s demo,', 'you paused to invite questions —', 'the client signed off on the spot.'];
  var fbRow = function (a, k, text) { a.set('fb-t' + k, text); a.rm('fb-r' + k, 'pp-empty'); };
  S.push({
    id: 'feedback-sbi', title: 'Giving Feedback: SBI', pillar: 'Communication', file: 'feedback.md',
    tag: 'Swap vague labels for <b>Situation, Behavior, Impact</b>, then turn it into a conversation.',
    code: fbCode.join('\n'),
    html:
      I('fb-vague', 140, 60, '<div class="hd">vague feedback</div><div class="pp-quote">“You’re unprofessional.”</div>' +
        '<div class="row" style="justify-content:center"><span class="chip red">a label</span><span class="chip red">no facts</span><span class="chip red">nothing to fix</span></div>',
        { w: 520, cls: 'card red hidden' }) +
      I('fb-sbi', 120, 56, '<div class="hd" id="fb-h">SBI feedback</div>' + SBI.map(function (s, k) {
        return '<div class="pp-sbi pp-empty ' + s[2] + '" id="fb-r' + k + '"><i>' + s[0] + '</i><span>' + s[1] + '</span><b id="fb-t' + k + '">…</b></div>';
      }).join(''), { w: 560, cls: 'card blue hidden' }) +
      fig('fb-leo', 44, 272, 'Leo', 'manager', 'blue pp-mgr') +
      fig('fb-maya', 692, 272, 'Maya', 'analyst', 'purple') +
      bub('fb-bl', 128, 266, 272, 'l', 'blue') +
      bub('fb-bm', 406, 266, 270, 'r', 'purple') +
      I('fb-tag', 672, 240, '', { w: 108, cls: 'pp-tag gray hidden' }) +
      I('fb-next', 120, 346, '<span class="chip green big">Next call: Maya lets them finish · Leo keeps time</span>', { w: 560, cls: 'hidden', style: 'text-align:center;' }) +
      I('fb-when', 80, 348, '<span class="chip blue">⏱ soon, while fresh</span> <span class="chip red">criticism: in private</span> <span class="chip green">praise: as they prefer</span>',
        { w: 640, cls: 'hidden', style: 'text-align:center;' }) +
      moral(398, 'Facts, not labels: Situation · Behavior · Impact — then listen'),
    steps: [
      { line: fbAt('✗ “You’re', '(a judgement'), say: 'A vague label gives no facts to act on, so it only triggers <b>defensiveness</b>.', run: function (a) {
        talk(a, 'fb-bl', '“Maya, you’re unprofessional.”');
        a.later(700, function () {
          talk(a, 'fb-bm', '“What? When? That’s not fair!”'); mood(a, 'fb-maya', 'sad'); a.flash('fb-maya', 'shake');
          a.show('fb-tag'); a.text('fb-tag', 'defensive'); tone(a, 'fb-tag', 'red');
        });
        a.later(1300, function () { a.show('fb-vague'); });
      }, wait: 3400 },
      { line: fbAt('Situation:', 'Tuesday'), say: '<b>Situation</b>: anchor it to a specific time and place.', run: function (a) {
        a.hide('fb-vague fb-bm'); a.show('fb-sbi'); mood(a, 'fb-maya', null);
        a.text('fb-tag', 'listening'); tone(a, 'fb-tag', 'blue');
        talk(a, 'fb-bl', '“' + FB_NEG[0]); fbRow(a, 0, FB_NEG[0]);
      }, wait: 2600 },
      { line: fbAt('Behavior:', 'interrupted'), say: '<b>Behavior</b>: what you actually saw or heard — no labels, no guessing motives.', run: function (a) {
        talk(a, 'fb-bl', FB_NEG[1] + '”'); fbRow(a, 1, FB_NEG[1]);
      }, wait: 2800 },
      { line: fbAt('Impact:', 'stopped sharing'), say: '<b>Impact</b>: the effect it had on the client, the team or the work.', run: function (a) {
        talk(a, 'fb-bl', '“' + FB_NEG[2] + '”'); fbRow(a, 2, FB_NEG[2]);
      }, wait: 2800 },
      { line: fbAt('1. Ask:'), say: 'Then <b>ask for their view</b>: there may be context you missed.', run: function (a) {
        talk(a, 'fb-bl', '“How did it look from your side?”');
        a.later(700, function () {
          talk(a, 'fb-bm', '“I was worried we’d run out of time.”');
          a.text('fb-tag', 'engaged'); tone(a, 'fb-tag', 'green');
        });
      }, wait: 3000 },
      { line: fbAt('2. Agree'), say: '<b>Agree next steps</b> together, so feedback ends in a plan, not a verdict.', run: function (a) {
        talk(a, 'fb-bl', '“Deal. I’ll keep an eye on the clock.”');
        talk(a, 'fb-bm', '“Next time I’ll let them finish.”');
        a.show('fb-next'); a.flash('fb-next');
        mood(a, 'fb-maya', 'hap'); mood(a, 'fb-leo', 'hap');
      }, wait: 3000 },
      { line: fbAt('# Praise', 'In today', 'paused', 'signed off'), say: 'Use SBI for <b>praise</b> too: specific praise shows exactly what to repeat.', run: function (a) {
        a.hide('fb-next fb-bm'); tone(a, 'fb-sbi', 'green'); a.set('fb-h', 'SBI praise');
        FB_POS.forEach(function (t, k) { a.later(k * 300, function () { fbRow(a, k, t); }); });
        talk(a, 'fb-bl', '“In today’s demo, you paused for questions…”');
        a.text('fb-tag', 'motivated'); tone(a, 'fb-tag', 'green');
      }, wait: 3200 },
      { line: fbAt('- Soon', '- Criticism', '- Praise'), say: 'Give it <b>soon</b>; criticism in <b>private</b>, praise the way the person prefers.', run: function (a) {
        a.hide('fb-bl'); a.show('fb-when');
      }, wait: 3000 },
      { say: 'Specific, timely and two-way: feedback people can actually <b>use</b>.', run: function (a) {
        a.hide('fb-when'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Effective One-on-Ones ======================= */
  var ooCode = [
    '# Effective one-on-ones',
    'Cadence: weekly or every two weeks',
    'Length: 30 min, same slot, rarely moved',
    '',
    '# Trap: the status meeting',
    '✗ “So… what’s the status?”',
    '  (status belongs in the tracker)',
    '',
    '# Their meeting, their agenda',
    '- Report adds topics beforehand',
    '- Manager adds theirs last',
    '',
    '# A balanced mix',
    '- Wins since last time',
    '- Blockers you can remove',
    '- Growth and career',
    '- Wellbeing: “How are you, really?”',
    '- Feedback both ways',
    '  “What could I do better for you?”',
    '',
    '# Listen more than you talk',
    '- Open questions, then pause',
    '- Let them do most of the talking',
    '',
    '# Close the loop',
    '- Shared notes: owner + date per action',
    '- Open the next 1:1 with last actions'
  ];
  var ooAt = finder(ooCode);
  /* minutes of a 30-minute 1:1 spent on each topic */
  var OT = [['status', 'red'], ['wins', 'green'], ['blockers', 'amber'], ['growth', 'purple'], ['wellbeing', 'blue'], ['feedback ⇄', 'green']];
  var OO_TRAP = [26, 2, 2, 0, 0, 0], OO_MID = [2, 5, 9, 8, 6, 0], OO_GOOD = [2, 4, 8, 6, 4, 6];
  var ooMix = function (a, mins) { mins.forEach(function (m, k) { setM(a, 'oo-m' + k, Math.round(m / 30 * 100), m + ' min'); }); };
  var ooTalk = function (a, leo) {
    a.css('oo-tl', 'width', leo + '%'); a.css('oo-ts', 'width', (100 - leo) + '%');
    a.text('oo-tlv', 'Leo ' + leo + '%'); a.text('oo-tsv', 'Sam ' + (100 - leo) + '%');
  };
  var OO_AG = ['1. Release went well', '2. Blocked on API access', '3. I’d like to lead a demo'];
  var OO_ACT = ['<b>Leo</b>: get Sam API access · Tue', '<b>Sam</b>: draft demo outline · Fri'];
  S.push({
    id: 'one-on-ones', title: 'Effective One-on-Ones', pillar: 'Communication', file: 'one-on-ones.md',
    tag: 'A regular 1:1 is <b>their</b> meeting: their agenda, a balanced mix of topics, and follow-through.',
    code: ooCode.join('\n'),
    html:
      I('oo-cal', 30, 52, '<div class="hd">calendar · 1:1 Leo + Sam · 30 min</div><div class="pp-cal">' +
        range(6).map(function (k) { return '<div class="pp-cell" id="oo-w' + k + '">wk ' + (k + 1) + '<em>Thu</em></div>'; }).join('') +
        '</div>', { w: 420, cls: 'card blue hidden' }) +
      bub('oo-bl', 30, 150, 300, 'bl', 'blue') +
      bub('oo-bs', 150, 150, 300, 'br', 'green') +
      fig('oo-leo', 40, 200, 'Leo', 'manager', 'blue pp-mgr hidden') +
      fig('oo-sam', 376, 200, 'Sam', 'engineer', 'green hidden') +
      I('oo-ag', 118, 192, '<div class="hd">Sam’s agenda</div>' +
        OO_AG.map(function (t, k) { return '<div class="pp-li green hidden" id="oo-a' + k + '">' + t + '</div>'; }).join(''),
        { w: 244, cls: 'card green hidden' }) +
      I('oo-tt', 30, 340, 'talk time', { cls: 'pp-title hidden' }) +
      I('oo-talk', 120, 336, '<div class="pp-split"><i id="oo-tl" class="blue" style="width:50%"></i><i id="oo-ts" class="green" style="width:50%"></i></div>' +
        '<div class="pp-splitl"><span id="oo-tlv" style="color:var(--blue)">Leo 50%</span><span id="oo-tsv" style="color:var(--green)">Sam 50%</span></div>',
        { w: 330, cls: 'hidden' }) +
      I('oo-mix', 470, 52, '<div class="hd">how the 30 min are spent</div>' +
        OT.map(function (t, k) { return meter('oo-m' + k, t[0], t[1]); }).join(''), { w: 310, cls: 'card purple hidden' }) +
      I('oo-notes', 470, 246, '<div class="hd" id="oo-nh">shared notes · wk 1</div>' +
        OO_ACT.map(function (t, k) { return '<div class="pp-li amber hidden" id="oo-n' + k + '">☐ ' + t + '</div>'; }).join(''),
        { w: 310, cls: 'card amber hidden' }) +
      moral(398, 'Their agenda, your full attention, and follow-through every time'),
    steps: [
      { line: ooAt('Cadence:', 'Length:'), say: 'A <b>recurring</b> 1:1: same slot every week (or two), and rarely cancelled.', run: function (a) {
        a.show('oo-cal');
        range(6).forEach(function (k) { a.later(150 + k * 160, function () { a.add('oo-w' + k, 'pp-on'); }); });
      }, wait: 2600 },
      { line: ooAt('# Trap', '✗ “So', '(status belongs'), say: 'Trap: the 1:1 shrinks into a <b>status update</b>, with the manager doing most of the talking.', run: function (a) {
        a.add('oo-w0', 'pp-now'); a.show('oo-leo oo-sam oo-mix oo-tt oo-talk');
        talk(a, 'oo-bl', '“So… what’s the status?”'); mood(a, 'oo-sam', 'sad');
        ooMix(a, OO_TRAP); ooTalk(a, 80);
      }, wait: 3200 },
      { line: ooAt('# Their meeting', '- Report adds', '- Manager adds'), say: 'Fix: it’s <b>their</b> meeting, so Sam brings the agenda.', run: function (a) {
        a.hide('oo-bl'); a.show('oo-ag'); mood(a, 'oo-sam', null);
        range(3).forEach(function (k) {
          a.later(k * 380, function () { a.send('oo-sam', 'oo-a' + k, '', 'pp-dot'); });
          a.later(k * 380 + 520, function () { a.show('oo-a' + k); });
        });
      }, wait: 2800 },
      { line: ooAt('- Wins', '- Blockers', '- Growth', '- Wellbeing'), say: 'Balance the topics: <b>wins, blockers, growth and wellbeing</b>, not just tasks.', run: function (a) {
        ooMix(a, OO_MID);
      }, wait: 2800 },
      { line: ooAt('- Feedback both', 'What could I'), say: 'Ask for <b>feedback both ways</b>: the manager’s work is on the agenda too.', run: function (a) {
        talk(a, 'oo-bl', '“What could I do better for you?”'); ooMix(a, OO_GOOD);
      }, wait: 2800 },
      { line: ooAt('- Open questions', '- Let them do'), say: '<b>Listen more than you talk</b>: open questions, then pause.', run: function (a) {
        talk(a, 'oo-bl', '“Tell me more: what’s behind that?”'); ooTalk(a, 30); mood(a, 'oo-sam', 'hap');
      }, wait: 2800 },
      { line: ooAt('- Shared notes'), say: 'Capture each action with an <b>owner and a date</b> in shared notes.', run: function (a) {
        a.hide('oo-bl'); a.show('oo-notes');
        range(2).forEach(function (k) { a.later(250 + k * 350, function () { a.show('oo-n' + k); a.flash('oo-n' + k); }); });
      }, wait: 2600 },
      { line: ooAt('- Open the next'), say: 'Next week opens with last week’s actions — <b>follow-through builds trust</b>.', run: function (a) {
        a.send('oo-notes', 'oo-w1', 'actions', '');
        a.later(650, function () {
          a.rm('oo-w0', 'pp-now'); a.add('oo-w1', 'pp-now'); a.set('oo-nh', 'shared notes · wk 2: done?');
          range(2).forEach(function (k) { a.text('oo-n' + k, '✓ ' + OO_ACT[k]); a.add('oo-n' + k, 'pp-done'); });
          talk(a, 'oo-bl', '“First: your API access is sorted.”');
        });
      }, wait: 3000 },
      { say: 'A good 1:1 is the most valuable <b>30 minutes</b> of your week together.', run: function (a) {
        a.hide('oo-bl'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Delegation Levels ======================= */
  var dlCode = [
    '# Five levels of delegation',
    '1. Do as told',
    '   “Use vendor B; here’s the template.”',
    '2. Research and report',
    '   “Compare three vendors for me.”',
    '3. Recommend',
    '   “Which would you pick? I’ll decide.”',
    '4. Decide and inform',
    '   “Your call; tell me what you chose.”',
    '5. Full ownership',
    '   “Vendor choices are yours now.”',
    '',
    '# Choosing the level',
    'Skill: how experienced are they here?',
    'Risk: what if it goes wrong?',
    '- Low skill or high risk → lower level',
    '- High skill, low risk → higher level',
    '',
    '# Avoid both extremes',
    '✗ Dumping: autonomy without context',
    '✗ Micromanaging: control without need',
    '',
    '# Check-ins scale down as trust grows',
    '- Daily → weekly → monthly'
  ];
  var dlAt = finder(dlCode);
  var DL = [
    { n: 'Do as told', leo: '“Use vendor B; here’s the template.”', who: 'Leo', ci: 'daily', dots: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] },
    { n: 'Research &amp; report', leo: '“Compare three vendors for me.”', who: 'Leo', ci: 'every other day', dots: [0, 2, 4, 6, 8] },
    { n: 'Recommend', leo: '“Which would you pick? I’ll decide.”', who: 'Leo, on advice', ci: 'twice a week', dots: [0, 3, 5, 8] },
    { n: 'Decide &amp; inform', leo: '“Your call; tell me what you chose.”', who: 'Maya, tells Leo', ci: 'weekly', dots: [0, 5] },
    { n: 'Own it', leo: '“Vendor choices are yours now.”', who: 'Maya', ci: 'monthly', dots: [0] }
  ];
  var dlX = function (k) { return 36 + k * 88; };
  var dlTop = function (k) { return 310 - k * 30; };
  var dlLevel = function (a, k, quiet) {
    var d = DL[k];
    a.rm(ids('dl-s', 5), 'pp-on'); a.add('dl-s' + k, 'pp-on');
    a.show('dl-tok'); a.move('dl-tok', dlX(k) + 6, dlTop(k) - 32);
    a.set('dl-lv', (k + 1) + ' · ' + d.n); a.set('dl-who', d.who); a.set('dl-ci', d.ci);
    range(10).forEach(function (i) { if (d.dots.indexOf(i) !== -1) a.add('dl-d' + i, 'pp-on'); else a.rm('dl-d' + i, 'pp-on'); });
    if (!quiet) talk(a, 'dl-b', d.leo);
  };
  S.push({
    id: 'delegation', title: 'Delegation Levels', pillar: 'Leading', file: 'delegation.md',
    tag: 'Delegation is a <b>dial</b>, not a switch: hand over as much autonomy as skill and risk allow.',
    code: dlCode.join('\n'),
    html:
      fig('dl-leo', 40, 52, 'Leo', 'manager', 'blue pp-mgr hidden') +
      fig('dl-maya', 392, 52, 'Maya', 'buyer', 'purple hidden') +
      bub('dl-b', 116, 64, 264, 'l', 'blue') +
      range(5).map(function (k) {
        return I('dl-s' + k, dlX(k), dlTop(k), '<i>' + (k + 1) + '</i>' + DL[k].n, { w: 84, h: 352 - dlTop(k), cls: 'pp-step blue hidden' });
      }).join('') +
      I('dl-tok', dlX(0) + 6, dlTop(0) - 32, 'the task', { w: 72, h: 26, cls: 'pp-tok amber hidden' }) +
      I('dl-axis', 36, 358, '<span>← more direction</span><span>more autonomy →</span>', { w: 436, cls: 'pp-splitl hidden', style: 'color:var(--muted);' }) +
      I('dl-card', 500, 52, '<div class="hd">Maya · choosing a vendor</div>' +
        '<div class="field"><i>level</i><b id="dl-lv">–</b></div>' +
        '<div class="field"><i>decides</i><b id="dl-who">–</b></div>' +
        '<div class="field"><i>check-ins</i><b id="dl-ci">–</b></div>' +
        '<div class="pp-dots blue">' + range(10).map(function (i) { return '<i id="dl-d' + i + '"></i>'; }).join('') + '</div>' +
        '<div class="pp-sub">check-ins over two work weeks</div>', { w: 280, cls: 'card blue hidden' }) +
      I('dl-fit', 500, 252, '<div class="hd">pick the level</div>' +
        '<div class="field"><i>Maya’s skill</i><b>high</b></div>' +
        '<div class="field"><i>risk</i><b>high · big contract</b></div>' +
        '<div class="field"><i>so</i><b>level 3 · Recommend</b></div>', { w: 280, cls: 'card amber hidden' }) +
      I('dl-x1', 116, 62, '✗ Dumping on a novice', { cls: 'chip red hidden' }) +
      I('dl-x2', 116, 100, '✗ Micromanaging an expert', { cls: 'chip red hidden' }) +
      moral(398, 'Hand over as much as skill and risk allow — then step back as trust grows'),
    steps: [
      { line: dlAt('# Five levels'), say: 'Delegation isn’t on or off: it’s a <b>staircase</b> of five levels of autonomy.', run: function (a) {
        a.show('dl-leo dl-maya dl-card dl-axis');
        range(5).forEach(function (k) { a.later(k * 200, function () { a.show('dl-s' + k); }); });
      }, wait: 2600 },
      { line: dlAt('1. Do as told', 'vendor B'), say: 'Level 1, <b>do as told</b>: Leo decides everything and checks in daily.', run: function (a) { dlLevel(a, 0); }, wait: 2800 },
      { line: dlAt('2. Research', 'Compare three'), say: 'Level 2, <b>research and report</b>: Maya gathers the facts; Leo still decides.', run: function (a) { dlLevel(a, 1); }, wait: 2800 },
      { line: dlAt('3. Recommend', 'Which would you'), say: 'Level 3, <b>recommend</b>: Maya proposes a choice; Leo makes the call.', run: function (a) { dlLevel(a, 2); }, wait: 2800 },
      { line: dlAt('4. Decide and', 'Your call'), say: 'Level 4, <b>decide and inform</b>: Maya decides, then tells Leo.', run: function (a) { dlLevel(a, 3); }, wait: 2800 },
      { line: dlAt('5. Full', 'Vendor choices', '- Daily'), say: 'Level 5, <b>full ownership</b>: as trust grew, check-ins dropped from daily to monthly.', run: function (a) {
        dlLevel(a, 4); mood(a, 'dl-maya', 'hap');
      }, wait: 3000 },
      { line: dlAt('Skill:', 'Risk:', '- Low skill', '- High skill'), say: 'Match the level to <b>skill and risk</b>: a big new contract means level 3, even for skilled Maya.', run: function (a) {
        a.show('dl-fit'); dlLevel(a, 2, true); mood(a, 'dl-maya', null);
        talk(a, 'dl-b', '“This one’s big: recommend, and I’ll decide.”');
      }, wait: 3400 },
      { line: dlAt('✗ Dumping', '✗ Micromanaging'), say: 'Avoid both extremes: <b>dumping</b> work on a novice, or <b>micromanaging</b> an expert.', run: function (a) {
        a.hide('dl-b'); a.show('dl-x1'); a.later(300, function () { a.show('dl-x2'); });
      }, wait: 3000 },
      { say: 'Say the level out loud, so both of you know <b>who decides</b>.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. Herzberg's Two Factors ======================= */
  var hzCode = [
    '# Herzberg’s two-factor theory',
    '(Frederick Herzberg, 1959)',
    '',
    'Myth: one scale, unhappy → motivated',
    'Herzberg: two separate scales',
    '',
    '# Hygiene factors',
    '- Pay and benefits',
    '- Company policies',
    '- Working conditions',
    '- Supervision and job security',
    'Poor: dissatisfaction',
    'Good: “no complaints” — not drive',
    '',
    '# Motivators',
    '- Achievement',
    '- Recognition',
    '- Meaningful work',
    '- Growth',
    '- Responsibility',
    'Present: engagement and effort',
    '',
    '# Use both',
    '1. Fix hygiene to stop dissatisfaction',
    '2. Build motivators for engagement',
    '(a useful lens; later research is mixed)'
  ];
  var hzAt = finder(hzCode);
  var HY = ['Pay &amp; benefits', 'Policies', 'Conditions', 'Supervision', 'Job security'];
  var MO = ['Achievement', 'Recognition', 'Meaningful work', 'Growth', 'Responsibility'];
  var hzY = function (k) { return 108 + k * 44; };
  var hzL = function (a, pct, txt) { a.css('hz-fl', 'height', pct + '%'); a.set('hz-lv', txt); };
  var hzR = function (a, pct, txt) { a.css('hz-fr', 'height', pct + '%'); a.set('hz-rv', txt); };
  var hzTag = function (a, text, t) { a.show('hz-tag'); a.text('hz-tag', text); tone(a, 'hz-tag', t); };
  var hzHy = function (a, k, good) { tone(a, 'hz-h' + k, good ? 'green' : 'red'); a.text('hz-hm' + k, good ? '✓' : '✗'); };
  S.push({
    id: 'motivation-herzberg', title: 'Motivation: Herzberg’s Two Factors', pillar: 'Motivation', file: 'motivation.md',
    tag: '<b>Hygiene</b> factors stop dissatisfaction; <b>motivators</b> create engagement. They are two different scales.',
    code: hzCode.join('\n'),
    html:
      I('hz-one', 180, 60, '<div class="hd">one scale?</div><div class="pp-scale"><span class="pp-ptr" id="hz-ptr" style="left:10%"></span></div>' +
        '<div class="pp-scl"><span>unhappy</span><span>neutral</span><span>motivated</span></div>', { w: 440, cls: 'card gray hidden' }) +
      I('hz-ht', 30, 82, 'hygiene factors', { cls: 'pp-title red hidden' }) +
      I('hz-mt', 580, 82, 'motivators', { cls: 'pp-title green hidden' }) +
      HY.map(function (n, k) { return I('hz-h' + k, 30, hzY(k), n + '<i id="hz-hm' + k + '">✗</i>', { w: 190, h: 34, cls: 'pp-hy red hidden' }); }).join('') +
      MO.map(function (n, k) { return I('hz-m' + k, 580, hzY(k), n + '<i>+</i>', { w: 190, h: 34, cls: 'pp-hy green hidden' }); }).join('') +
      I('hz-lt', 212, 84, 'dissatisfaction', { w: 140, cls: 'pp-title pp-c red hidden' }) +
      I('hz-rt', 448, 84, 'motivation', { w: 140, cls: 'pp-title pp-c green hidden' }) +
      I('hz-vl', 252, 110, '<i id="hz-fl"></i>', { w: 60, h: 210, cls: 'pp-vm red hidden' }) +
      I('hz-vr', 488, 110, '<i id="hz-fr"></i>', { w: 60, h: 210, cls: 'pp-vm green hidden' }) +
      I('hz-lv', 212, 328, '–', { w: 140, cls: 'pp-val red hidden' }) +
      I('hz-rv', 448, 328, '–', { w: 140, cls: 'pp-val green hidden' }) +
      fig('hz-maya', 368, 196, 'Maya', 'designer', 'purple hidden') +
      I('hz-tag', 332, 160, '', { w: 136, cls: 'pp-tag gray hidden' }) +
      I('hz-sep', 200, 356, 'two separate scales, not one', { w: 400, cls: 'pp-axl hidden', style: 'text-align:center;' }) +
      moral(398, 'Hygiene stops dissatisfaction; motivators create engagement — you need both'),
    steps: [
      { line: hzAt('Myth:'), say: 'The common belief: one scale from unhappy to motivated, so just <b>raise pay</b>.', run: function (a) {
        a.show('hz-one');
        range(3).forEach(function (k) {
          a.later(300 + k * 450, function () { a.send([150, 98], 'hz-ptr', 'pay ↑', ''); });
          a.later(900 + k * 450, function () { a.css('hz-ptr', 'left', (10 + (k + 1) * 27) + '%'); });
        });
      }, wait: 3200 },
      { line: hzAt('Herzberg:'), say: 'Herzberg found <b>two separate scales</b>: one for dissatisfaction, one for motivation.', run: function (a) {
        a.hide('hz-one');
        a.show('hz-lt hz-rt hz-vl hz-vr hz-lv hz-rv hz-maya hz-sep');
        hzL(a, 75, 'high'); hzR(a, 0, 'zero'); mood(a, 'hz-maya', 'sad'); hzTag(a, 'unhappy', 'red');
      }, wait: 3000 },
      { line: hzAt('# Hygiene', '- Pay and', '- Company', '- Working', '- Supervision', 'Poor:'), say: 'Poor <b>hygiene factors</b> (pay, policies, conditions) fuel dissatisfaction.', run: function (a) {
        a.show('hz-ht');
        range(5).forEach(function (k) { a.later(k * 180, function () { a.show('hz-h' + k); hzHy(a, k, false); a.send('hz-h' + k, 'hz-vl', '', 'bad pp-dot'); }); });
      }, wait: 3000 },
      { line: hzAt('Good:'), say: 'Fix them and dissatisfaction drops to zero, but motivation <b>stays at zero</b>.', run: function (a) {
        range(5).forEach(function (k) { a.later(k * 220, function () { hzHy(a, k, true); a.flash('hz-h' + k); }); });
        a.later(1100, function () { hzL(a, 0, 'none'); mood(a, 'hz-maya', null); hzTag(a, 'no complaints', 'gray'); });
      }, wait: 3200 },
      { line: hzAt('- Pay and', 'Good:'), say: 'Another raise on top of fair pay? A brief lift, then motivation <b>falls back</b>.', run: function (a) {
        a.send('hz-h0', 'hz-vr', 'raise', 'ok');
        a.later(700, function () { hzR(a, 12, 'blip'); });
        a.later(1700, function () { hzR(a, 0, 'zero'); });
      }, wait: 3200 },
      { line: hzAt('# Motivators', '- Achievement', '- Recognition', '- Meaningful', '- Growth', '- Responsibility'), say: '<b>Motivators</b> (achievement, recognition, meaningful work, growth, responsibility) build drive.', run: function (a) {
        a.show('hz-mt');
        range(5).forEach(function (k) {
          a.later(k * 380, function () { a.show('hz-m' + k); a.send('hz-m' + k, 'hz-vr', '+', 'ok pp-dot'); });
          a.later(k * 380 + 600, function () { hzR(a, (k + 1) * 17, k === 4 ? 'high' : 'rising'); });
        });
      }, wait: 3400 },
      { line: hzAt('Present:'), say: 'With motivators in place Maya is <b>engaged</b>: the effort comes from the work itself.', run: function (a) {
        mood(a, 'hz-maya', 'hap'); hzTag(a, 'engaged', 'green'); a.add('hz-vr', 'glow');
      }, wait: 2800 },
      { line: hzAt('Poor:', '1. Fix hygiene'), say: 'Let hygiene slip (unfair pay) and dissatisfaction returns; motivators <b>can’t cancel it</b>.', run: function (a) {
        a.rm('hz-vr', 'glow'); hzHy(a, 0, false); a.flash('hz-h0', 'shake');
        a.later(400, function () { hzL(a, 45, 'back'); mood(a, 'hz-maya', 'sad'); hzTag(a, 'pay feels unfair', 'amber'); });
      }, wait: 3200 },
      { line: hzAt('1. Fix hygiene', '2. Build'), say: 'Fix pay again: <b>both scales</b> need attention, separately.', run: function (a) {
        hzHy(a, 0, true); hzL(a, 0, 'none'); mood(a, 'hz-maya', 'hap'); hzTag(a, 'engaged', 'green');
        a.hide('hz-sep'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Handling Conflict ======================= */
  var cfCode = [
    '# Thomas–Kilmann conflict modes',
    '(Kenneth Thomas & Ralph Kilmann)',
    'Assertive: pursue my own concerns',
    'Cooperative: meet their concerns',
    '',
    '# Five styles',
    '- Competing: I win, you lose',
    '- Accommodating: you win, I yield',
    '- Avoiding: sidestep it for now',
    '- Compromising: split the difference',
    '- Collaborating: find a win–win',
    '',
    '# Mediating Maya and Sam',
    'Positions: “Ship Friday!” / “Not yet!”',
    '1. Separate people from the problem',
    '   “It’s us versus the problem.”',
    '2. Ask for interests behind positions',
    '   “What matters most to you here?”',
    '3. Generate options, then agree',
    '   “Core on Friday, rest next week.”',
    '(interests, not positions: Fisher & Ury)',
    '',
    '# When each style fits',
    'Competing: emergencies, safety calls',
    'Accommodating: it matters more to them',
    'Avoiding: trivial, or cool off first',
    'Compromising: time pressure, equal power',
    'Collaborating: important, time to talk'
  ];
  var cfAt = finder(cfCode);
  /* x = cooperativeness (→), y = assertiveness (↑) */
  var CS = [
    { id: 'cmp', n: 'Competing', s: 'I win', x: 60, y: 76, t: 'red', fit: 'emergencies, safety calls' },
    { id: 'acc', n: 'Accommodating', s: 'you win', x: 220, y: 268, t: 'blue', fit: 'it matters more to them' },
    { id: 'avo', n: 'Avoiding', s: 'not now', x: 60, y: 268, t: 'gray', fit: 'trivial, or cool off first' },
    { id: 'com', n: 'Compromising', s: 'split it', x: 140, y: 172, t: 'amber', fit: 'time pressure, equal power' },
    { id: 'col', n: 'Collaborating', s: 'we both win', x: 220, y: 76, t: 'green', fit: 'important, time to talk' }
  ];
  var cfIds = CS.map(function (c) { return 'cf-' + c.id; }).join(' ');
  var cfPick = function (a, id) { a.rm(cfIds, 'glow'); if (id) a.add('cf-' + id, 'glow'); };
  S.push({
    id: 'handling-conflict', title: 'Handling Conflict', pillar: 'Communication', file: 'conflict.md',
    tag: 'Five conflict styles (Thomas–Kilmann), and how a manager turns a clash into a <b>joint problem</b>.',
    code: cfCode.join('\n'),
    html: svg(
      wire('cf-ay', 'M 40 330 L 40 62', { cls: '' }) +
      wire('cf-ax', 'M 40 330 L 372 330', { cls: '' }) +
      '<path id="cf-clash" class="pp-clash pp-off" d="M 480 214 L 506 200 L 532 222 L 558 200 L 584 222 L 610 200 L 636 222 L 662 200 L 700 214"/>') +
      I('cf-grid', 48, 62, '', { w: 316, h: 262, cls: 'pp-grid hidden' }) +
      I('cf-yl', 48, 42, 'assertiveness ↑ (my concerns)', { cls: 'pp-axl hidden' }) +
      I('cf-xl', 112, 338, 'cooperativeness → (their concerns)', { w: 260, cls: 'pp-axl hidden', style: 'text-align:right;' }) +
      CS.map(function (c) { return I('cf-' + c.id, c.x, c.y, '<b>' + c.n + '</b><small>' + c.s + '</small>', { w: 128, h: 46, cls: 'pp-sty ' + c.t + ' hidden' }); }).join('') +
      fig('cf-maya', 404, 170, 'Maya', 'account lead', 'purple hidden') +
      fig('cf-sam', 712, 170, 'Sam', 'engineer', 'blue hidden') +
      fig('cf-leo', 558, 52, 'Leo', 'manager', 'amber pp-mgr hidden') +
      bub('cf-bm', 392, 96, 160, 'bl', 'purple') +
      bub('cf-bs', 628, 96, 152, 'br', 'blue') +
      bub('cf-bl', 392, 56, 156, 'r', 'amber') +
      I('cf-prob', 478, 178, '<small id="cf-pl">the problem</small><span id="cf-pt">Release date</span>', { w: 226, h: 72, cls: 'pp-prob amber hidden' }) +
      I('cf-im', 392, 290, '<span class="chip purple">needs: client trust</span>', { cls: 'hidden' }) +
      I('cf-is', 572, 290, '<span class="chip blue">needs: a safe launch</span>', { w: 208, cls: 'hidden', style: 'text-align:right;' }) +
      I('cf-fit', 392, 56, '<div class="hd">when each style fits</div>' + CS.map(function (c, k) {
        return '<div class="pp-fit ' + c.t + ' hidden" id="cf-f' + k + '"><b>' + c.n + '</b><span>' + c.fit + '</span></div>';
      }).join(''), { w: 388, cls: 'card gray hidden' }) +
      moral(398, 'Separate people from the problem, dig for interests, pick the style that fits'),
    steps: [
      { line: cfAt('Assertive:', 'Cooperative:'), say: 'Conflict styles sit on two axes: <b>assertiveness</b> (my concerns) and <b>cooperativeness</b> (theirs).', run: function (a) {
        a.show('cf-grid cf-yl cf-xl'); a.draw('cf-ay cf-ax');
      }, wait: 2800 },
      { line: cfAt('- Competing', '- Accommodating', '- Avoiding', '- Compromising', '- Collaborating'), say: 'That gives five styles, from <b>competing</b> to <b>collaborating</b>.', run: function (a) {
        CS.forEach(function (c, k) { a.later(k * 240, function () { a.show('cf-' + c.id); a.flash('cf-' + c.id); }); });
      }, wait: 2800 },
      { line: cfAt('Positions:'), say: 'Maya and Sam clash over <b>positions</b>: both are competing.', run: function (a) {
        a.show('cf-maya cf-sam'); mood(a, 'cf-maya', 'sad'); mood(a, 'cf-sam', 'sad');
        talk(a, 'cf-bm', '“We promised Friday. Ship it!”');
        a.later(600, function () { talk(a, 'cf-bs', '“It isn’t tested. Not yet!”'); a.rm('cf-clash', 'pp-off'); a.flash('cf-maya cf-sam', 'shake'); });
        cfPick(a, 'cmp');
      }, wait: 3200 },
      { line: cfAt('1. Separate', 'versus the problem'), say: 'Leo <b>separates people from the problem</b>: both now face the release date, not each other.', run: function (a) {
        a.hide('cf-bm cf-bs'); a.add('cf-clash', 'pp-off');
        a.show('cf-leo'); talk(a, 'cf-bl', '“It’s us versus the problem.”');
        a.later(400, function () { a.spawn('cf-prob', 'cf-leo'); });
        mood(a, 'cf-maya', null); mood(a, 'cf-sam', null); cfPick(a, 'col');
      }, wait: 3200 },
      { line: cfAt('2. Ask for', 'What matters most'), say: 'Ask what’s <b>behind</b> each position: Maya needs client trust, Sam a safe launch.', run: function (a) {
        talk(a, 'cf-bl', '“What matters most to each of you?”');
        a.later(500, function () { a.spawn('cf-im', 'cf-maya'); });
        a.later(900, function () { a.spawn('cf-is', 'cf-sam'); });
      }, wait: 3200 },
      { line: cfAt('3. Generate', 'Core on Friday'), say: 'An option that serves <b>both interests</b> beats a winner and a loser.', run: function (a) {
        talk(a, 'cf-bl', '“So: core on Friday, rest next week?”');
        tone(a, 'cf-prob', 'green'); a.add('cf-prob', 'pp-solid');
        a.set('cf-pl', 'agreed'); a.set('cf-pt', 'Core features Friday · the rest next week, tested');
        mood(a, 'cf-maya', 'hap'); mood(a, 'cf-sam', 'hap');
      }, wait: 3200 },
      { line: cfAt('# When each', 'Competing: emerg', 'Accommodating: it', 'Avoiding: trivial', 'Compromising: time', 'Collaborating: imp'), say: 'No style is always right: each one <b>fits</b> a different situation.', run: function (a) {
        a.hide('cf-maya cf-sam cf-leo cf-bl cf-prob cf-im cf-is'); a.show('cf-fit');
        CS.forEach(function (c, k) { a.later(k * 380, function () { a.show('cf-f' + k); cfPick(a, c.id); }); });
      }, wait: 3600 },
      { say: 'Most team conflicts deserve a try at <b>collaborating</b> first.', run: function (a) {
        cfPick(a, 'col'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.PEOPLE_SCENES = S;
})();
