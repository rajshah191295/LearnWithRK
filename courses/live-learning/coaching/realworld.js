/* Coaching & Mentoring track — Real world lessons (level 'pro'): a coaching session end to end,
 * peer coaching circles, measuring growth.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names are fictional.
 * CSS: realworld.css (every class and id prefixed co4-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, who) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('coaching realworld ' + who + ': note line not found: ' + arguments[k]);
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
  var avg = function (arr) { return sum(arr) / arr.length; };
  var fmt1 = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="co4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="co4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="co4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="co4-eye" cx="27" cy="18.5" r="1.8"/><circle class="co4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="co4-mo co4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="co4-mo co4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="co4-mo co4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small id="' + id + '-r">' + (role || '') + '</small>', { w: 64, cls: 'co4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'co4-hap co4-sad'); if (m) a.add(id, 'co4-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'co4-bub co4-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. A coaching session, end to end ======================= */
  var csCode = [
    '# A coaching session · 45 minutes',
    'Contract: time, confidentiality, roles',
    'Goal: “What do you want from today?”',
    'Reality: “What is happening now?” (facts, a 1–10 scale)',
    'Options: “What could you do? What else?”',
    'Will: “What will you do, and by when?”',
    'Close: confidence 1–10 + “What was useful?”',
    '',
    '# The coach’s habits',
    '- The coachee talks most; the coach a third or less',
    '- One short question at a time',
    '- Allow silence: thinking is happening',
    '- Advice only with permission: “Can I offer an idea?”',
    '',
    '# After the session',
    '- The coachee writes their own action',
    '- Coach notes: agreements, not diagnoses',
    '- Next time, start with: “What happened?”'
  ];
  var csAt = finder(csCode, 'coaching-session');
  /* phases: [label, minutes, tone, coach talk minutes] */
  var CS_PH = [
    ['Contract', 4, 'gray', 2],
    ['Goal', 8, 'blue', 1],
    ['Reality', 12, 'purple', 2],
    ['Options', 10, 'amber', 2],
    ['Will', 8, 'green', 1],
    ['Close', 3, 'gray', 1]
  ];
  var CS_MIN = sum(CS_PH.map(function (p) { return p[1]; }));
  var CS_TALK = sum(CS_PH.map(function (p) { return p[3]; }));
  /* cumulative share of coach talk after phase n, in % */
  var csPct = function (n) {
    var part = CS_PH.slice(0, n + 1);
    return Math.round(100 * sum(part.map(function (p) { return p[3]; })) / sum(part.map(function (p) { return p[1]; })));
  };
  var CS_CONF = [4, 8];   /* confidence before / after */
  if (CS_MIN !== 45 || CS_TALK !== 9 || csPct(CS_PH.length - 1) !== 20 || csPct(0) !== 50) throw new Error('coaching-session: phase data');
  var CS_OPT = [
    ['Send the agenda on Friday', 'Leo'],
    ['Timebox each item', 'Leo'],
    ['Ask Sara to run one item', 'Leo'],
    ['End with a 2-minute round: “Any risks?”', 'Mina’s idea · offered, not imposed']
  ];
  var CS_PICK = [0, 1, 2];
  var CS_ALL = ['co4-a-tl', 'co4-a-coach', 'co4-a-leo', 'co4-a-bc', 'co4-a-bl', 'co4-a-ct', 'co4-a-goal', 'co4-a-scale',
    'co4-a-opt', 'co4-a-will', 'co4-a-sil', 'co4-a-talk', 'co4-a-msg', 'co4-a-notes', 'co4-a-moral'];
  var CS_BASE = 'co4-a-tl co4-a-coach co4-a-leo co4-a-talk';
  var csPhase = function (a, n) {
    CS_PH.forEach(function (p, k) {
      if (k === n) a.add('co4-a-p' + k, 'co4-now'); else a.rm('co4-a-p' + k, 'co4-now');
      if (k < n) a.add('co4-a-p' + k, 'co4-done'); else a.rm('co4-a-p' + k, 'co4-done');
    });
    var c = csPct(Math.min(n, CS_PH.length - 1));
    a.text('co4-a-tk', 'Talk time so far · coach <b>' + c + '%</b> · Leo <b>' + (100 - c) + '%</b>');
    a.css('co4-a-tkc', 'width', c + '%');
  };
  var csScale = function (a, v, label) {
    range(10).forEach(function (k) { if (k < v) a.add('co4-a-k' + k, 'co4-on'); else a.rm('co4-a-k' + k, 'co4-on'); });
    a.text('co4-a-scl', label);
  };
  var csOpts = function (a, n, pick) {
    CS_OPT.forEach(function (o, k) {
      if (k < n) a.rm('co4-a-o' + k, 'co4-gone'); else a.add('co4-a-o' + k, 'co4-gone');
      if (pick && CS_PICK.indexOf(k) >= 0) a.add('co4-a-o' + k, 'co4-pick'); else a.rm('co4-a-o' + k, 'co4-pick');
    });
  };
  var csSay = function (a, c, l) { a.text('co4-a-bc', '<small>Mina · coach</small>' + c); a.text('co4-a-bl', '<small>Leo</small>' + l); };
  S.push({
    level: 'pro', id: 'coaching-session', title: 'A Coaching Session, End to End', pillar: 'Practice', file: 'session.md',
    tag: 'Contract, then <b>GROW</b>, then a clear close: a full 45-minute session where the coachee does most of the thinking.',
    code: csCode.join('\n'),
    html: I('co4-a-tl', 30, 12, CS_PH.map(function (p, k) {
      return '<span id="co4-a-p' + k + '" class="co4-ph ' + p[2] + '" style="flex-grow:' + p[1] + '"><b>' + p[0] + '</b><small>' + p[1] + ' min</small></span>';
    }).join(''), { w: 620, cls: 'co4-tl hidden' }) +
      fig('co4-a-coach', 44, 290, 'Mina', 'coach', 'purple') +
      fig('co4-a-leo', 692, 290, 'Leo', 'new team lead', 'blue') +
      bub('co4-a-bc', 30, 214, 320, 'bl', 'purple') +
      bub('co4-a-bl', 450, 214, 320, 'br', 'blue') +
      I('co4-a-ct', 150, 70, '<div class="hd">Contract · agreed first</div><div class="co4-chips">' +
        '<span class="chip gray">⏱ ' + CS_MIN + ' minutes</span><span class="chip purple">🔒 confidential</span><span class="chip blue">you choose the topic · I ask</span></div>', { w: 500, cls: 'card gray hidden' }) +
      I('co4-a-goal', 150, 70, '<div class="hd">Goal for today</div><div class="co4-big">A plan for Monday’s planning meeting that <b>ends on time</b></div>', { w: 500, cls: 'card blue hidden' }) +
      I('co4-a-scale', 150, 70, '<div class="hd" id="co4-a-scl"></div><div class="co4-scale">' + range(10).map(function (k) {
        return '<span id="co4-a-k' + k + '">' + (k + 1) + '</span>';
      }).join('') + '</div>', { w: 500, cls: 'card purple hidden' }) +
      I('co4-a-opt', 90, 58, '<div class="hd">Options · Leo’s list</div><div class="co4-grid">' + CS_OPT.map(function (o, k) {
        return '<div id="co4-a-o' + k + '" class="co4-opt co4-gone' + (k === 3 ? ' co4-idea' : '') + '"><i>' + (k + 1) + '</i><span>' + o[0] + '<em>' + o[1] + '</em></span></div>';
      }).join('') + '</div>', { w: 620, cls: 'card amber hidden' }) +
      I('co4-a-will', 90, 58, '<div class="hd">Will · Leo’s commitment</div><div class="co4-grid">' +
        '<div class="field"><i>What</i><b>agenda + timeboxes; Sara runs item 3</b></div>' +
        '<div class="field"><i>When</i><b>agenda out Friday 4 pm</b></div>' +
        '<div class="field"><i>First step</i><b>ask Sara today</b></div>' +
        '<div class="field"><i>Support</i><b>Mina checks in next session</b></div></div>', { w: 620, cls: 'card green hidden' }) +
      I('co4-a-sil', 300, 186, '… 5 seconds of silence …', { w: 200, cls: 'co4-tag gray hidden' }) +
      I('co4-a-talk', 170, 318, '<div class="co4-tkc" id="co4-a-tk"></div><div class="co4-tbar"><i id="co4-a-tkc"></i><em style="left:33%">aim: 1/3 or less</em></div>', { w: 460, cls: 'co4-talk hidden' }) +
      I('co4-a-msg', 30, 64, '<div class="hd">Leo → Mina · that evening</div>' +
        '<div class="co4-li">“My action: agenda out <b>Friday 4 pm</b>, a timebox on each item, Sara runs item 3.”</div>' +
        '<div class="co4-li">“First step done: Sara said yes.”</div>', { w: 360, cls: 'card blue hidden' }) +
      I('co4-a-notes', 410, 64, '<div class="hd">Mina’s notes · kept short</div>' +
        '<div class="co4-li co4-yes">✓ Agreed: Leo’s 3 actions, by Friday</div>' +
        '<div class="co4-li co4-yes">✓ Confidence ' + CS_CONF[0] + ' → ' + CS_CONF[1] + '</div>' +
        '<div class="co4-li co4-no">✗ “Leo is a poor facilitator” — not a note</div>' +
        '<div class="co4-li">Next session opens: “What happened?”</div>', { w: 360, cls: 'card purple hidden' }) +
      moral('co4-a-moral', 'Their goal, their thinking, their action — the coach holds the structure'),
    steps: [
      { line: csAt('# A coaching session', 'Contract:'), say: 'Before any coaching, a short <b>contract</b>: how long, what stays private, and who does what.', run: function (a) {
        csPhase(a, 0);
        csSay(a, '“We have 45 minutes. What you say stays between us. You pick the topic — I’ll mostly ask.”', '“Sounds good.”');
        mood(a, 'co4-a-leo', null);
        paint(a, CS_ALL, CS_BASE + ' co4-a-ct co4-a-bc co4-a-bl');
      }, wait: 4000 },
      { line: csAt('Goal:'), say: '<b>Goal</b>: what does Leo want to leave with <b>today</b>? A clear goal keeps the session focused.', run: function (a) {
        csPhase(a, 1);
        csSay(a, '“What do you want to leave with today?”', '“A plan for Monday’s planning meeting. It keeps running 30 minutes over.”');
        mood(a, 'co4-a-leo', null);
        paint(a, CS_ALL, CS_BASE + ' co4-a-goal co4-a-bc co4-a-bl');
      }, wait: 4000 },
      { line: csAt('Reality:', '- One short question'), say: '<b>Reality</b>: facts first, then a <b>1–10 scale</b>. Leo rates his confidence a ' + CS_CONF[0] + '.', run: function (a) {
        csPhase(a, 2);
        csSay(a, '“What happens now? On 1–10, how confident are you running it?”', '“About ' + CS_CONF[0] + '. I end up doing most of the talking.”');
        csScale(a, CS_CONF[0], 'Leo’s confidence today: ' + CS_CONF[0] + ' / 10');
        mood(a, 'co4-a-leo', 'sad');
        paint(a, CS_ALL, CS_BASE + ' co4-a-scale co4-a-bc co4-a-bl');
      }, wait: 4000 },
      { line: csAt('- Allow silence'), say: 'Mina asks “What else?” — and then <b>waits</b>. In the silence, Leo finds something new.', run: function (a) {
        csPhase(a, 2);
        csSay(a, '“What else is going on?”', '“…Actually, I never send an agenda before the meeting.”');
        csScale(a, CS_CONF[0], 'Leo’s confidence today: ' + CS_CONF[0] + ' / 10');
        mood(a, 'co4-a-leo', null);
        paint(a, CS_ALL, CS_BASE + ' co4-a-scale co4-a-bc co4-a-sil');
        a.later(1400, function () { a.show('co4-a-bl'); a.flash('co4-a-bl'); });
      }, wait: 4200 },
      { line: csAt('Options:'), say: '<b>Options</b>: Leo lists what he could try. “What else?” pulls out a third idea.', run: function (a) {
        csPhase(a, 3);
        csSay(a, '“What could you try? …What else?”', '“Send the agenda early. Timebox items. Maybe ask Sara to run one.”');
        mood(a, 'co4-a-leo', null);
        csOpts(a, 1, false);
        paint(a, CS_ALL, CS_BASE + ' co4-a-opt co4-a-bc co4-a-bl');
        a.later(500, function () { csOpts(a, 2, false); });
        a.later(1000, function () { csOpts(a, 3, false); });
      }, wait: 4000 },
      { line: csAt('- Advice only with permission'), say: 'Mina has an idea too — so she <b>asks permission</b> first, and Leo decides whether it fits.', run: function (a) {
        csPhase(a, 3);
        csSay(a, '“Can I offer an idea? Some teams end with a quick round: ‘Any risks?’”', '“Maybe later. The first three feel right for now.”');
        csOpts(a, 4, false);
        paint(a, CS_ALL, CS_BASE + ' co4-a-opt co4-a-bc co4-a-bl');
        a.flash('co4-a-o3');
      }, wait: 4200 },
      { line: csAt('Will:', '- The coachee writes'), say: '<b>Will</b>: which options, by when, and the first step. Leo picks three and says them in his own words.', run: function (a) {
        csPhase(a, 4);
        csSay(a, '“Which will you do, and by when?”', '“Agenda out Friday at 4. Timebox each item. I’ll ask Sara today.”');
        mood(a, 'co4-a-leo', 'hap');
        paint(a, CS_ALL, CS_BASE + ' co4-a-will co4-a-bc co4-a-bl');
      }, wait: 4000 },
      { line: csAt('Close:', '- The coachee talks most'), say: '<b>Close</b>: confidence rose from ' + CS_CONF[0] + ' to ' + CS_CONF[1] + '. Mina talked only <b>' + csPct(CS_PH.length - 1) + '%</b> of the time — well under a third.', run: function (a) {
        csPhase(a, 5);
        csSay(a, '“How confident are you now, 1–10? And what was useful today?”', '“' + CS_CONF[1] + '. Saying it out loud — I heard my own plan.”');
        csScale(a, CS_CONF[1], 'Confidence: ' + CS_CONF[0] + ' → ' + CS_CONF[1] + ' / 10');
        mood(a, 'co4-a-leo', 'hap');
        paint(a, CS_ALL, CS_BASE + ' co4-a-scale co4-a-bc co4-a-bl');
      }, wait: 4200 },
      { line: csAt('# After the session', '- Coach notes', '- Next time'), say: 'After: Leo writes his action down; Mina notes <b>agreements, not judgements</b>, and will open next time with “What happened?”', run: function (a) {
        csPhase(a, CS_PH.length);
        mood(a, 'co4-a-leo', 'hap');
        paint(a, CS_ALL, 'co4-a-tl co4-a-coach co4-a-leo co4-a-msg co4-a-notes co4-a-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Peer coaching circles ======================= */
  var pcCode = [
    '# Peer coaching circle · 6 peers, 60 min',
    'Roles rotate: presenter, coaches, timekeeper',
    'Ground rules: confidential, questions not advice',
    '',
    '# One round · 25 minutes',
    '1. Presenter shares a real challenge (5 min)',
    '2. Clarifying questions: facts only (5 min)',
    '3. Coaching questions: open, no advice (10 min)',
    '4. Presenter reflects, picks one action (5 min)',
    '',
    '# The meeting',
    '- Check-in on last time’s actions (10 min)',
    '- Two rounds → two presenters per meeting',
    '- Everyone presents once per cycle',
    '',
    '# Why it works',
    '- Many minds, no hierarchy, low cost',
    '- Everyone practises coaching on real problems',
    '- Trust grows when the circle is safe'
  ];
  var pcAt = finder(pcCode, 'peer-coaching');
  var PC_ROUND = [['Share', 5], ['Clarify', 5], ['Coach', 10], ['Reflect', 5]];
  var PC_RMIN = sum(PC_ROUND.map(function (r) { return r[1]; }));
  var PC_CHECK = 10, PC_PER = 2;
  var PC_MEET = PC_CHECK + PC_PER * PC_RMIN;
  /* peers: [name, x, y] — seated around the table */
  var PC_P = [['Ana', 110, 26], ['Ben', 360, 26], ['Chiara', 466, 160], ['Dev', 360, 294], ['Emi', 110, 294], ['Farah', 8, 160]];
  var PC_CYCLE = PC_P.length / PC_PER;
  if (PC_RMIN !== 25 || PC_MEET !== 60 || PC_CYCLE !== 3) throw new Error('peer-coaching: timing data');
  var PC_ALL = ids('co4-b-p', PC_P.length).concat(['co4-b-tbl', 'co4-b-side', 'co4-b-act', 'co4-b-moral']);
  var PC_BASE = ids('co4-b-p', PC_P.length).join(' ') + ' co4-b-tbl co4-b-side';
  /* roles: presenter index, timekeeper index; everyone else coaches */
  var pcRoles = function (a, pr, tk) {
    PC_P.forEach(function (p, k) {
      var r = k === pr ? ['presenter', 'amber'] : k === tk ? ['timekeeper', 'purple'] : ['coach', 'blue'];
      a.text('co4-b-p' + k + '-r', r[0]);
      tone(a, 'co4-b-p' + k, r[1]);
    });
  };
  var pcTimer = function (n) {
    var used = sum(PC_ROUND.slice(0, n + 1).map(function (r) { return r[1]; }));
    return '<div class="hd">One round · ' + PC_RMIN + ' min</div>' + PC_ROUND.map(function (r, k) {
      return '<div class="co4-rr' + (k === n ? ' co4-now' : k < n ? ' co4-done' : '') + '"><i>' + (k + 1) + '</i><span>' + r[0] + '</span><b>' + r[1] + ' min</b></div>';
    }).join('') + '<div class="co4-rt">⏱ ' + used + ' of ' + PC_RMIN + ' min</div>';
  };
  var pcTable = function (a, who, html, cls) {
    a.text('co4-b-tbl', '<small>' + who + '</small><span>' + html + '</span>');
    tone(a, 'co4-b-tbl', cls || 'gray');
  };
  var pcSetup = function (a) { pcRoles(a, 0, 1); range(PC_P.length).forEach(function (k) { mood(a, 'co4-b-p' + k, null); }); };
  S.push({
    level: 'pro', id: 'peer-coaching', title: 'Peer Coaching Circles', pillar: 'Groups', file: 'peer-circle.md',
    tag: 'Six peers, one real challenge, and a strict rule: <b>questions, not advice</b>.',
    code: pcCode.join('\n'),
    html: PC_P.map(function (p, k) { return fig('co4-b-p' + k, p[1], p[2], p[0], 'coach', 'blue'); }).join('') +
      I('co4-b-tbl', 128, 126, '', { w: 278, h: 150, cls: 'co4-table gray hidden' }) +
      I('co4-b-side', 548, 50, '', { w: 232, cls: 'card gray co4-side hidden' }) +
      I('co4-b-act', 146, 266, '', { w: 242, cls: 'co4-tag green hidden' }) +
      moral('co4-b-moral', 'A safe circle of peers turns one person’s problem into everyone’s practice'),
    steps: [
      { line: pcAt('# Peer coaching circle', 'Roles rotate'), say: 'Six peers meet for an hour. Today <b>Ana presents</b>, <b>Ben keeps time</b>, and the other four coach.', run: function (a) {
        pcSetup(a);
        pcTable(a, 'the circle', 'No boss in the room — everyone is a peer.');
        a.text('co4-b-side', '<div class="hd">Roles · they rotate</div>' +
          '<div class="co4-li amber"><b>Presenter</b> brings a real challenge</div>' +
          '<div class="co4-li blue"><b>Coaches</b> ask questions</div>' +
          '<div class="co4-li purple"><b>Timekeeper</b> guards time and rules</div>');
        paint(a, PC_ALL, PC_BASE);
      }, wait: 4000 },
      { line: pcAt('Ground rules'), say: 'Two <b>ground rules</b> make it safe: what is said stays in the circle, and we ask rather than fix.', run: function (a) {
        pcSetup(a);
        pcTable(a, 'ground rules', '🔒 What is said here stays here.<br>❓ We ask; we don’t fix.', 'purple');
        a.text('co4-b-side', '<div class="hd">Ground rules</div>' +
          '<div class="co4-li co4-yes">✓ Confidential</div>' +
          '<div class="co4-li co4-yes">✓ Questions, not advice</div>' +
          '<div class="co4-li co4-yes">✓ Phones away, start on time</div>' +
          '<div class="co4-li co4-yes">✓ Real challenges only</div>');
        paint(a, PC_ALL, PC_BASE);
      }, wait: 3800 },
      { line: pcAt('1. Presenter shares'), say: 'Round step 1: Ana shares a <b>real</b> challenge in five minutes.', run: function (a) {
        pcSetup(a);
        pcTable(a, 'Ana · presenter', '“My team keeps missing deadlines, and I end up doing the work myself.”', 'amber');
        a.text('co4-b-side', pcTimer(0));
        paint(a, PC_ALL, PC_BASE);
        a.flash('co4-b-p0');
      }, wait: 4000 },
      { line: pcAt('2. Clarifying questions'), say: 'Step 2: <b>clarifying</b> questions — short, factual, to understand the situation.', run: function (a) {
        pcSetup(a);
        pcTable(a, 'Chiara · Dev → Ana', '“How many people are on the team?” · “Since when?”<br><em>“Five. Since the spring.”</em>', 'blue');
        a.text('co4-b-side', pcTimer(1));
        paint(a, PC_ALL, PC_BASE);
        a.send('co4-b-p2', 'co4-b-p0', 'how many?');
        a.later(450, function () { a.send('co4-b-p3', 'co4-b-p0', 'since when?'); });
      }, wait: 4000 },
      { line: pcAt('3. Coaching questions'), say: 'Step 3: open <b>coaching</b> questions help Ana think — not answers handed to her.', run: function (a) {
        pcSetup(a);
        pcTable(a, 'Emi · Farah → Ana', '“What would ‘on time’ look like?”<br>“What do you do when a deadline slips?”', 'blue');
        a.text('co4-b-side', pcTimer(2));
        paint(a, PC_ALL, PC_BASE);
        a.send('co4-b-p4', 'co4-b-p0', 'what would…?');
        a.later(450, function () { a.send('co4-b-p5', 'co4-b-p0', 'what do you do…?'); });
      }, wait: 4000 },
      { line: pcAt('Ground rules', '3. Coaching questions'), say: 'Dev slips into advice. Ben, the timekeeper, asks him to <b>turn it into a question</b>.', run: function (a) {
        pcSetup(a);
        pcTable(a, 'Dev → Ben → Dev', '<s>“You should set stricter deadlines.”</s><br>Ben: “As a question?”<br>Dev: “What would make deadlines feel shared?”', 'red');
        a.text('co4-b-side', pcTimer(2));
        mood(a, 'co4-b-p3', 'sad');
        paint(a, PC_ALL, PC_BASE);
        a.send('co4-b-p1', 'co4-b-p3', 'as a question?', 'bad');
        a.later(900, function () { mood(a, 'co4-b-p3', null); tone(a, 'co4-b-tbl', 'blue'); });
      }, wait: 4400 },
      { line: pcAt('4. Presenter reflects'), say: 'Step 4: Ana reflects on what she noticed and picks <b>one action</b>. The round took ' + PC_RMIN + ' minutes.', run: function (a) {
        pcSetup(a);
        mood(a, 'co4-b-p0', 'hap');
        pcTable(a, 'Ana · reflects', '“I take tasks back too fast. Nobody else owns the deadline.”', 'amber');
        a.text('co4-b-act', 'Ana’s action: ask “What do you need?” before stepping in');
        a.text('co4-b-side', pcTimer(3));
        paint(a, PC_ALL, PC_BASE + ' co4-b-act');
      }, wait: 4200 },
      { line: pcAt('- Check-in', '- Two rounds', '- Everyone presents'), say: 'A meeting is a check-in plus <b>two rounds</b> = ' + PC_MEET + ' minutes. Roles rotate, so in ' + PC_CYCLE + ' meetings everyone has presented once.', run: function (a) {
        pcRoles(a, 1, 2);
        range(PC_P.length).forEach(function (k) { mood(a, 'co4-b-p' + k, null); });
        pcTable(a, 'round 2', 'Now Ben presents and Chiara keeps time.', 'amber');
        a.text('co4-b-side', '<div class="hd">Meeting · ' + PC_MEET + ' min</div>' +
          '<div class="co4-li">Check-in ' + PC_CHECK + ' + 2 rounds × ' + PC_RMIN + '</div>' +
          '<div class="hd co4-hd2">Cycle · ' + PC_CYCLE + ' meetings</div>' + range(PC_CYCLE).map(function (m) {
            return '<div class="co4-li' + (m === 0 ? ' co4-cur' : '') + '"><b>M' + (m + 1) + '</b> ' + PC_P[m * PC_PER][0] + ' · ' + PC_P[m * PC_PER + 1][0] + '</div>';
          }).join(''));
        paint(a, PC_ALL, PC_BASE);
        a.flash('co4-b-p1');
      }, wait: 4400 },
      { line: pcAt('# Why it works', '- Many minds', '- Everyone practises', '- Trust grows'), say: 'Next meeting opens with the check-in. Many minds, no hierarchy, and real practice — <b>trust</b> keeps it going.', run: function (a) {
        pcSetup(a);
        mood(a, 'co4-b-p0', 'hap');
        pcTable(a, 'next meeting · check-in', 'Ana: “I asked first, twice. One task came back on time.”', 'green');
        a.text('co4-b-side', '<div class="hd">Why it works</div>' +
          '<div class="co4-li">Six views on one problem</div>' +
          '<div class="co4-li">No boss: people speak freely</div>' +
          '<div class="co4-li">Cheap: an hour, a room</div>' +
          '<div class="co4-li">Coaching skills grow for all</div>');
        paint(a, PC_ALL, PC_BASE + ' co4-b-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Measuring growth ======================= */
  var mgCode = [
    '# Measuring growth · Leo, 12 weeks',
    'Baseline: rate each goal area 1–10 today',
    '- Self-rating + a mini 360 (3–5 people)',
    '- A gap between the two is something to explore',
    '',
    '# Track two kinds of signal',
    'Leading: actions done, habits kept (weekly)',
    'Lagging: what others notice, results',
    'Kirkpatrick: reaction → learning → behaviour → results',
    '',
    '# Review every 6 weeks',
    '- Same questions, same raters',
    '- Look at the trend, not one score',
    '- Ask for stories: “What did you see change?”',
    '',
    '# Read it wisely',
    '- Self-scores can dip as awareness grows',
    '- A number starts a conversation, not a verdict',
    '- Celebrate progress; reset goals that no longer fit'
  ];
  var mgAt = finder(mgCode, 'measuring-growth');
  var MG_AREA = ['Delegating', 'Listening', 'Clear feedback'];
  var MG_SHORT = ['Deleg.', 'Listen.', 'Feedb.'];
  var MG_WK = [0, 6, 12];
  var MG_RATERS = ['Manager', 'Peer 1', 'Peer 2', 'Report'];
  var MG_SELF = [[4, 6, 5], [5, 5, 6], [7, 6, 7]];
  /* MG_R[checkpoint][area] = the four raters' scores */
  var MG_R = [
    [[3, 4, 4, 5], [4, 5, 4, 5], [5, 4, 5, 6]],
    [[5, 5, 4, 6], [5, 6, 5, 6], [6, 5, 6, 5]],
    [[6, 7, 6, 7], [6, 7, 7, 6], [7, 6, 7, 6]]
  ];
  var MG_O = MG_R.map(function (w) { return w.map(avg); });
  var MG_HABIT = [1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1];   /* "delegate one task" kept, week by week */
  var MG_HDONE = sum(MG_HABIT), MG_HPCT = Math.round(100 * MG_HDONE / MG_HABIT.length);
  (function () {
    var want = [[4, 4.5, 5], [5, 5.5, 5.5], [6.5, 6.5, 6.5]];
    want.forEach(function (w, i) { w.forEach(function (v, k) { if (MG_O[i][k] !== v) throw new Error('measuring-growth: rater data'); }); });
    if (MG_HDONE !== 10 || MG_HPCT !== 83) throw new Error('measuring-growth: habit data');
    if (!(MG_SELF[1][1] < MG_SELF[0][1] && MG_O[1][1] > MG_O[0][1])) throw new Error('measuring-growth: dip data');
  })();
  var MG_GAP = MG_SELF[0][1] - MG_O[0][1];
  /* chart geometry: scale 1..10 between X0 and X1; rows of height 60 */
  var MG_X0 = 196, MG_X1 = 500, MG_ROWY = [104, 180, 256];
  var mgX = function (v) { return Math.round(MG_X0 + (v - 1) * (MG_X1 - MG_X0) / 9) - 11; };
  var MG_ALL = ['co4-c-tabs', 'co4-c-ax', 'co4-c-leg', 'co4-c-side', 'co4-c-moral']
    .concat(ids('co4-c-row', 3), ids('co4-c-s', 3), ids('co4-c-o', 3), ids('co4-c-g', 3));
  var MG_CHART = 'co4-c-tabs co4-c-ax co4-c-leg co4-c-side ' + ids('co4-c-row', 3).join(' ');
  /* place markers for checkpoint w; others shown or not; ghost = week 0 others */
  var mgAt2 = function (a, w, others) {
    MG_WK.forEach(function (wk, k) { if (k === w) a.add('co4-c-w' + k, 'co4-on'); else a.rm('co4-c-w' + k, 'co4-on'); });
    MG_AREA.forEach(function (n, k) {
      a.move('co4-c-s' + k, mgX(MG_SELF[w][k]), MG_ROWY[k] + 8);
      a.move('co4-c-o' + k, mgX(MG_O[w][k]), MG_ROWY[k] + 32);
      a.text('co4-c-v' + k, 'self ' + MG_SELF[w][k] + (others ? ' · others ' + fmt1(MG_O[w][k]) : ''));
      a.rm('co4-c-row' + k, 'co4-hot');
    });
  };
  S.push({
    level: 'pro', id: 'measuring-growth', title: 'Measuring Growth', pillar: 'Results', file: 'growth-tracker.md',
    tag: 'A baseline, a mini 360, weekly habits and a review every 6 weeks: <b>trends and stories</b>, not one score.',
    code: mgCode.join('\n'),
    html: I('co4-c-tabs', 30, 14, MG_WK.map(function (wk, k) { return '<span id="co4-c-w' + k + '">Week ' + wk + '</span>'; }).join(''), { w: 480, cls: 'co4-tabs hidden' }) +
      I('co4-c-ax', MG_X0 - 11, 74, range(10).map(function (k) {
        return '<span style="left:' + (mgX(k + 1) - MG_X0 + 11) + 'px">' + (k + 1) + '</span>';
      }).join(''), { w: MG_X1 - MG_X0 + 22, h: 20, cls: 'co4-ax hidden' }) +
      MG_AREA.map(function (n, k) {
        return I('co4-c-row' + k, 30, MG_ROWY[k], '<b>' + n + '</b><small id="co4-c-v' + k + '"></small><i class="co4-track" style="left:' + (MG_X0 - 30) + 'px;width:' + (MG_X1 - MG_X0) + 'px"></i>', { w: 494, h: 64, cls: 'co4-row hidden' });
      }).join('') +
      MG_AREA.map(function (n, k) {
        return I('co4-c-g' + k, mgX(MG_O[0][k]), MG_ROWY[k] + 32, '', { w: 22, h: 22, cls: 'co4-dot co4-ghost hidden' }) +
          I('co4-c-s' + k, mgX(MG_SELF[0][k]), MG_ROWY[k] + 8, 'S', { w: 22, h: 22, cls: 'co4-dot blue hidden' }) +
          I('co4-c-o' + k, mgX(MG_O[0][k]), MG_ROWY[k] + 32, 'O', { w: 22, h: 22, cls: 'co4-dot green hidden' });
      }).join('') +
      I('co4-c-leg', 30, 338, '<span class="chip blue">S = self</span><span class="chip green">O = others’ average (' + MG_RATERS.length + ')</span><span class="chip gray">◌ = others, week 0</span>', { w: 494, cls: 'co4-chips hidden' }) +
      I('co4-c-side', 548, 50, '', { w: 232, cls: 'card gray co4-side hidden' }) +
      moral('co4-c-moral', 'Measure to learn, not to judge — trends and stories together'),
    steps: [
      { line: mgAt('# Measuring growth', 'Baseline:'), say: 'Leo’s three coaching goals get a <b>baseline</b>: where is he today, on a 1–10 scale?', run: function (a) {
        mgAt2(a, 0, false);
        a.text('co4-c-side', '<div class="hd">Week 0 · self-rating</div>' + MG_AREA.map(function (n, k) {
          return '<div class="co4-li">' + n + ' <b class="co4-r">' + MG_SELF[0][k] + '</b></div>';
        }).join('') + '<div class="co4-li co4-mut">Same questions will be asked again at week 6 and 12.</div>');
        paint(a, MG_ALL, MG_CHART + ' ' + ids('co4-c-s', 3).join(' '));
      }, wait: 4000 },
      { line: mgAt('- Self-rating + a mini 360'), say: 'A <b>mini 360</b>: four people who see Leo work rate the same areas. Their average is the O marker.', run: function (a) {
        mgAt2(a, 0, true);
        a.text('co4-c-side', '<div class="hd">Week 0 · mini 360</div><table class="co4-tb"><tr><th></th>' + MG_SHORT.map(function (n) { return '<th>' + n + '</th>'; }).join('') + '</tr>' +
          MG_RATERS.map(function (r, i) {
            return '<tr><td>' + r + '</td>' + MG_AREA.map(function (n, k) { return '<td>' + MG_R[0][k][i] + '</td>'; }).join('') + '</tr>';
          }).join('') + '<tr class="co4-avg"><td>Average</td>' + MG_AREA.map(function (n, k) { return '<td>' + fmt1(MG_O[0][k]) + '</td>'; }).join('') + '</tr></table>');
        paint(a, MG_ALL, MG_CHART + ' ' + ids('co4-c-s', 3).join(' ') + ' ' + ids('co4-c-o', 3).join(' '));
      }, wait: 4400 },
      { line: mgAt('- A gap between'), say: 'Listening: Leo says ' + MG_SELF[0][1] + ', others say ' + fmt1(MG_O[0][1]) + '. A <b>gap of ' + fmt1(MG_GAP) + '</b> is not a verdict — it is a question to explore.', run: function (a) {
        mgAt2(a, 0, true);
        a.add('co4-c-row1', 'co4-hot');
        a.text('co4-c-side', '<div class="hd">Explore the gap</div>' +
          '<div class="co4-li">Listening: self ' + MG_SELF[0][1] + ' vs others ' + fmt1(MG_O[0][1]) + ' → gap <b>' + fmt1(MG_GAP) + '</b></div>' +
          '<div class="co4-li">“What might they see that you don’t?”</div>' +
          '<div class="co4-li">“When do you listen at your best?”</div>');
        paint(a, MG_ALL, MG_CHART + ' ' + ids('co4-c-s', 3).join(' ') + ' ' + ids('co4-c-o', 3).join(' '));
      }, wait: 4400 },
      { line: mgAt('# Track two kinds', 'Leading:'), say: '<b>Leading</b> signals move first: did Leo keep his weekly habit? ' + MG_HDONE + ' of ' + MG_HABIT.length + ' weeks = <b>' + MG_HPCT + '%</b>.', run: function (a) {
        mgAt2(a, 0, true);
        a.text('co4-c-side', '<div class="hd">Habit · delegate one task a week</div><div class="co4-habit">' + MG_HABIT.map(function (v, k) {
          return '<span class="' + (v ? 'co4-on' : '') + '"><b>' + (v ? '✓' : '–') + '</b><small>W' + (k + 1) + '</small></span>';
        }).join('') + '</div><div class="co4-li">Kept <b>' + MG_HDONE + ' / ' + MG_HABIT.length + '</b> weeks = <b>' + MG_HPCT + '%</b></div>' +
          '<div class="co4-li co4-mut">Missed weeks are data too: what got in the way?</div>');
        paint(a, MG_ALL, MG_CHART + ' ' + ids('co4-c-s', 3).join(' ') + ' ' + ids('co4-c-o', 3).join(' '));
      }, wait: 4400 },
      { line: mgAt('Lagging:', 'Kirkpatrick:'), say: '<b>Lagging</b> signals come later: what others notice, and results. Kirkpatrick’s four levels go from “liked it” to “results”.', run: function (a) {
        mgAt2(a, 0, true);
        a.text('co4-c-side', '<div class="hd">Kirkpatrick · 4 levels</div>' +
          '<div class="co4-lad"><i>4</i><b>Results</b><span>team ships on time more often</span></div>' +
          '<div class="co4-lad"><i>3</i><b>Behaviour</b><span>delegates weekly, others speak first</span></div>' +
          '<div class="co4-lad"><i>2</i><b>Learning</b><span>knows how to hand over a task</span></div>' +
          '<div class="co4-lad"><i>1</i><b>Reaction</b><span>finds the sessions useful</span></div>');
        paint(a, MG_ALL, MG_CHART + ' ' + ids('co4-c-s', 3).join(' ') + ' ' + ids('co4-c-o', 3).join(' '));
      }, wait: 4400 },
      { line: mgAt('# Review every 6 weeks', '- Same questions', '- Self-scores can dip'), say: 'Week 6, same questions, same raters. Leo’s Listening self-score <b>dips</b> to ' + MG_SELF[1][1] + ' while others’ rises to ' + fmt1(MG_O[1][1]) + ': he now notices more.', run: function (a) {
        mgAt2(a, 1, true);
        a.add('co4-c-row1', 'co4-hot');
        a.text('co4-c-side', '<div class="hd">Week 6 review</div>' +
          '<div class="co4-li">Listening, self: ' + MG_SELF[0][1] + ' → <b>' + MG_SELF[1][1] + '</b></div>' +
          '<div class="co4-li">Listening, others: ' + fmt1(MG_O[0][1]) + ' → <b>' + fmt1(MG_O[1][1]) + '</b></div>' +
          '<div class="co4-li co4-yes">A dip from awareness, not a step back</div>');
        paint(a, MG_ALL, MG_CHART + ' ' + ids('co4-c-s', 3).join(' ') + ' ' + ids('co4-c-o', 3).join(' '));
      }, wait: 4600 },
      { line: mgAt('- Look at the trend'), say: 'Week 12: read the <b>trend</b> across three checkpoints, not any single score.', run: function (a) {
        mgAt2(a, 2, true);
        a.text('co4-c-side', '<div class="hd">Others’ average · trend</div><table class="co4-tb"><tr><th></th>' + MG_WK.map(function (w) { return '<th>W' + w + '</th>'; }).join('') + '<th>Δ</th></tr>' +
          MG_AREA.map(function (n, k) {
            return '<tr><td>' + MG_SHORT[k] + '</td>' + MG_WK.map(function (w, i) { return '<td>' + fmt1(MG_O[i][k]) + '</td>'; }).join('') +
              '<td class="co4-up">+' + fmt1(MG_O[2][k] - MG_O[0][k]) + '</td></tr>';
          }).join('') + '</table>');
        paint(a, MG_ALL, MG_CHART + ' ' + ids('co4-c-s', 3).join(' ') + ' ' + ids('co4-c-o', 3).join(' ') + ' ' + ids('co4-c-g', 3).join(' '));
      }, wait: 4400 },
      { line: mgAt('- Ask for stories', '- A number starts'), say: 'Numbers start the conversation; <b>stories</b> show what actually changed.', run: function (a) {
        mgAt2(a, 2, true);
        a.text('co4-c-side', '<div class="hd">“What did you see change?”</div>' +
          '<div class="co4-li">“In stand-up he asks me first, then really listens.” <small>— report</small></div>' +
          '<div class="co4-li">“He handed me the vendor report and didn’t take it back.” <small>— peer</small></div>');
        paint(a, MG_ALL, MG_CHART + ' ' + ids('co4-c-s', 3).join(' ') + ' ' + ids('co4-c-o', 3).join(' ') + ' ' + ids('co4-c-g', 3).join(' '));
      }, wait: 4400 },
      { line: mgAt('- Celebrate progress'), say: '<b>Celebrate</b> the progress, then reset: a goal that is met makes room for the next one.', run: function (a) {
        mgAt2(a, 2, true);
        a.text('co4-c-side', '<div class="hd">Next 12 weeks</div>' +
          '<div class="co4-li co4-yes">🎉 Delegating +' + fmt1(MG_O[2][0] - MG_O[0][0]) + ' — celebrate</div>' +
          '<div class="co4-li">Keep: Listening habit</div>' +
          '<div class="co4-li">New goal: coach his own team</div>');
        paint(a, MG_ALL, MG_CHART + ' ' + ids('co4-c-s', 3).join(' ') + ' ' + ids('co4-c-o', 3).join(' ') + ' ' + ids('co4-c-g', 3).join(' ') + ' co4-c-moral');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'coaching-session': {
      facts: [
        ['GROW', 'Goal, Reality, Options, Will (or Way forward) — the session structure made popular by John Whitmore’s “Coaching for Performance”'],
        ['Contracting', 'agreeing time, confidentiality, roles and the session goal up front; it makes the rest of the session safe and focused'],
        ['Scaling questions', '“On 1–10, where are you?” then “What would make it one point higher?” — quick to ask and easy to compare later'],
        ['Talk ratio', 'many coaches aim to speak a third of the time or less; the coachee’s thinking is the work'],
        ['Permission', 'offering an idea is allowed — ask first, offer it lightly, and let the coachee choose']
      ],
      pitfalls: [
        'Skipping the goal and coaching whatever comes up first.',
        'Asking two or three questions in one breath.',
        'Filling every silence; the coachee’s best insight often comes after a pause.',
        'Ending without a specific action, date and first step.'
      ],
      uses: [
        'A 30–45 minute coaching 1:1 with someone in your team.',
        'A short “corridor” version: goal, one reality question, one option, one action — in 10 minutes.',
        'Helping a peer prepare for a hard conversation or a new role.'
      ],
      interview: [
        { q: 'Walk me through how you would run a coaching conversation.', a: 'Contract first (time, confidentiality, roles), then GROW: agree today’s goal, explore reality with facts and a scale, generate options, and close with a specific action, date and a confidence check.' },
        { q: 'When is it OK for a coach to give advice?', a: 'When the coachee is stuck and you ask permission first. Offer it as one option among theirs, and let them decide.' }
      ]
    },
    'peer-coaching': {
      facts: [
        ['Peer coaching circle', 'a small group (often 4–6) of peers who take turns bringing real challenges and coaching each other'],
        ['Action learning', 'Reg Revans’ approach of learning by working on real problems with questions in a small set — a close relative of peer circles'],
        ['Rotation', 'presenter, coaches and timekeeper roles rotate so everyone gives and receives'],
        ['Questions over advice', 'the strict rule that keeps the presenter thinking and stops the group “solving” too early'],
        ['Check-in', 'each meeting opens by reviewing last time’s actions, which builds accountability']
      ],
      pitfalls: [
        'Mixing levels so that a manager sits with their own reports — people stop speaking freely.',
        'Letting advice in “as a question” (“Have you thought about just…?”).',
        'Bringing safe, small topics instead of real challenges.',
        'No timekeeper: the first round eats the whole hour.'
      ],
      uses: [
        'New managers supporting each other in their first year.',
        'A cross-team circle for engineers or leads who rarely meet.',
        'Keeping coaching skills alive after a training course.'
      ],
      interview: [
        { q: 'How would you set up a peer coaching circle?', a: 'Pick 4–6 peers without reporting lines between them, agree confidentiality and “questions, not advice”, use a timed round (share, clarify, coach, reflect), rotate roles and open each meeting with a check-in.' },
        { q: 'Someone keeps giving advice in the circle. What do you do?', a: 'As timekeeper, ask them to turn it into a question; restate the ground rule; if it continues, talk to them privately.' }
      ]
    },
    'measuring-growth': {
      facts: [
        ['Baseline', 'a first measure before coaching starts, so later change can be seen'],
        ['Mini 360', 'a few short ratings from people who see the person work: manager, peers, reports'],
        ['Leading vs lagging', 'leading signals (habits, actions) move first; lagging signals (others’ ratings, results) follow'],
        ['Kirkpatrick model', 'four levels of evaluation: reaction, learning, behaviour, results (Donald Kirkpatrick)'],
        ['Awareness dip', 'self-ratings can fall as people learn what “good” looks like, even while others see progress']
      ],
      pitfalls: [
        'Changing the questions or the raters between reviews, so numbers cannot be compared.',
        'Treating one score as a grade instead of a conversation starter.',
        'Measuring only “did they like the sessions” (reaction) and calling it impact.',
        'Sharing individual raters’ scores; keep the 360 anonymous and averaged.'
      ],
      uses: [
        'Showing a sponsor or manager that a coaching programme changes behaviour.',
        'Deciding with a coachee when a goal is met and what comes next.',
        'Tracking your own growth as a coach with feedback from coachees.'
      ],
      interview: [
        { q: 'How would you show that coaching worked?', a: 'Set a baseline with self and others’ ratings, track weekly habits (leading), review the same questions with the same raters every 6 weeks, and collect concrete stories of changed behaviour and results.' },
        { q: 'A coachee’s self-rating went down after 6 weeks. Is that bad?', a: 'Not necessarily. Compare with others’ ratings — often awareness has grown. Discuss it as a conversation, not a verdict.' }
      ]
    }
  });
})();
