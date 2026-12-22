/* Mindfulness & Wellbeing track — Advanced lessons (level 'adv'): building resilience, digital wellbeing,
 * recognising burnout (and when to get help).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at(...)` (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * General education, not medical advice. People are simple schematic SVG figures; all names are fictional.
 * CSS: advanced.css (every class and id prefixed wb3-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var hm = function (min) { return Math.floor(min / 60) + 'h ' + (min % 60 < 10 ? '0' : '') + (min % 60) + 'm'; };

  /* note line lookup: at('text a', 'text b') -> index (or array of indexes) of the first line containing each text */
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="wb3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="wb3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="wb3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="wb3-eye" cx="27" cy="18.5" r="1.8"/><circle class="wb3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="wb3-mo wb3-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="wb3-mo wb3-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="wb3-mo wb3-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'wb3-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'wb3-hap wb3-sad'); if (m) a.add(id, 'wb3-' + m); };
  /* speech bubble above the person, tail pointing down-left */
  var bub = function (id, cls) { return I(id, 16, 170, '', { w: 214, cls: 'wb3-bub ' + (cls || 'gray') + ' hidden' }); };
  /* header strip at the top-left (the top-right corner stays clear for the player badge) */
  var strip = function (id, cls) { return I(id, 30, 16, '', { w: 560, cls: 'wb3-strip ' + (cls || 'blue') + ' hidden' }); };
  var head = function (a, id, title, sub) { a.text(id, '<b>' + title + '</b>' + (sub ? '<span>' + sub + '</span>' : '')); };

  /* the two content slots on the right: upper (y 66) and lower (y 240) */
  var UX = 258, UW = 522, UY = 66, LY = 240;

  /* column chart: values 0..10, one column per label; columns are ids pre+k */
  var cols = function (pre, labels, vals, toneOf) {
    return '<div class="wb3-cols-ch">' + vals.map(function (v, k) {
      return '<div class="wb3-cc ' + toneOf(v) + '" id="' + pre + k + '"><i style="height:' + (v * 10) + '%"><b>' + v + '</b></i><em>' + labels[k] + '</em></div>';
    }).join('') + '</div>';
  };
  var showCols = function (a, pre, n, upto) { range(n).forEach(function (k) { if (k < upto) a.show(pre + k); else a.hide(pre + k); }); };
  var eTone = function (v) { return v >= 6 ? 'green' : v >= 4 ? 'amber' : 'red'; };

  var S = [];

  /* ======================= 1. Building resilience ======================= */
  var rsCode = [
    '# What resilience is',
    '- Bending and recovering, not never breaking',
    '- Skills you can practise, not a fixed trait',
    '- Feeling the dip is normal',
    '',
    '# After a setback',
    '1. Notice and name: “This is hard”',
    '2. Sort: what I control, influence, can’t control',
    '3. Check for thinking traps (from CBT)',
    '4. Take one small next step',
    '',
    '# Thinking traps',
    '- All-or-nothing: “It all failed”',
    '- Catastrophising: “I’ll never lead again”',
    '- Ask: what would I tell a friend?',
    '',
    '# Your resilience bank',
    '- Connection: people you can talk to',
    '- Rest: sleep, breaks, real time off',
    '- Meaning: why the work matters to you',
    '- Skills: calm breathing, problem-solving',
    '',
    '# Recovery, not endurance',
    '- Stress + recovery → growth',
    '- Stress with no recovery → wear and tear',
    '',
    '# Not on your own',
    '- Lean on others early; it is a strength',
    '- Low for more than two weeks? Talk to a doctor',
    '',
    '(general education, not medical advice)'
  ];
  var rsAt = finder('resilience', rsCode);
  /* Lena's self-rated energy (0-10) week by week after the setback: a dip, then recovery */
  var RS_WK = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'];
  var RS_E = [7, 3, 3, 4, 5, 5, 6, 7];
  (function () {
    if (RS_E.length !== RS_WK.length) throw new Error('resilience: data');
    var low = Math.min.apply(null, RS_E);
    if (low !== 3 || RS_E[RS_E.length - 1] < RS_E[0]) throw new Error('resilience: data');
    for (var k = 3; k < RS_E.length; k++) if (RS_E[k] < RS_E[k - 1]) throw new Error('resilience: recovery data');
  })();
  var RS_LOW = Math.min.apply(null, RS_E);
  var RS_CTL = [
    ['I control', 'green', ['my effort this week', 'how I talk to my team']],
    ['I can influence', 'blue', ['the next client pitch', 'team morale']],
    ['I can’t control', 'gray', ['the client’s budget cut', 'a decision already made']]
  ];
  var RS_BANK = [
    ['Connection', 'coffee with mentor Sam', 'blue'],
    ['Rest', 'a full weekend offline', 'purple'],
    ['Meaning', 'test users loved the prototype', 'amber'],
    ['Skills', 'slow breathing before hard talks', 'green']
  ];
  var RS_ALL = ['r1-hd', 'r1-set', 'r1-def', 'r1-ch', 'r1-name', 'r1-ctl', 'r1-trap', 'r1-step', 'r1-bank', 'r1-rec', 'r1-help',
    'r1-lena', 'r1-bl', 'r1-moral'];
  var rsCh = function (a, n) { showCols(a, 'r1-c', RS_E.length, n); };
  S.push({
    level: 'adv', id: 'resilience', title: 'Building Resilience', pillar: 'Resilience', file: 'resilience.md',
    tag: 'Resilience is <b>bending and recovering</b>, not never breaking: a set of skills, a support bank, and recovery time.',
    code: rsCode.join('\n'),
    html: strip('r1-hd', 'green') +
      I('r1-set', UX, UY, '<div class="hd">The setback</div>' +
        '<div class="wb3-li">ShopCo cancelled the app Lena’s team built for <b>6 months</b>.</div>' +
        '<div class="wb3-li">The team is upset. Lena feels she let them down.</div>', { w: UW, cls: 'card amber hidden' }) +
      I('r1-def', UX, LY, '<div class="wb3-two">' +
        '<div class="wb3-col red"><b>✗ Never feel the dip</b><small>pretend it’s fine and push on</small></div>' +
        '<div class="wb3-col green"><b>✓ Bend, then recover</b><small>feel it, bounce back, learn something</small></div></div>',
        { w: UW, cls: 'hidden' }) +
      I('r1-ch', UX, LY, '<div class="hd">Lena’s energy · self-rated 0–10 · week by week</div>' +
        cols('r1-c', RS_WK, RS_E, eTone), { w: UW, cls: 'card gray hidden' }) +
      I('r1-name', UX, UY, '<div class="hd">Step 1 · Notice and name</div>' +
        '<div class="wb3-li">“This is hard. I’m disappointed, and that makes sense.”</div>' +
        '<div class="wb3-li wb3-mut">Putting a feeling into words often makes it easier to handle.</div>', { w: UW, cls: 'card blue hidden' }) +
      I('r1-ctl', UX, UY, '<div class="hd">Step 2 · Sort what is in reach</div><div class="wb3-three">' + RS_CTL.map(function (c) {
        return '<div class="wb3-col ' + c[1] + '"><b>' + c[0] + '</b>' + c[2].map(function (x) { return '<small>' + x + '</small>'; }).join('') + '</div>';
      }).join('') + '</div>', { w: UW, cls: 'card gray hidden' }) +
      I('r1-trap', UX, UY, '<div class="hd">Step 3 · Check for thinking traps</div>' +
        '<div class="wb3-say red"><b>✗</b> “It all failed. I’ll never lead a project again.”<small>all-or-nothing · catastrophising</small></div>' +
        '<div class="wb3-say green"><b>✓</b> “This project ended. What we learned helps the next pitch.”<small>what I would tell a friend</small></div>',
        { w: UW, cls: 'card purple hidden' }) +
      I('r1-step', UX, UY, '<div class="hd">Step 4 · One small next step</div>' +
        '<div class="wb3-fld"><i>Today</i><b>a 20-minute retro with the team</b></div>' +
        '<div class="wb3-fld"><i>Thursday</i><b>coffee with mentor Sam</b></div>' +
        '<div class="wb3-fld"><i>Next week</i><b>reuse the prototype in a new pitch</b></div>', { w: UW, cls: 'card green hidden' }) +
      I('r1-bank', UX, UY, '<div class="hd">Lena’s resilience bank · what refills it</div><div class="wb3-four">' + RS_BANK.map(function (b) {
        return '<div class="wb3-tile ' + b[2] + '"><b>' + b[0] + '</b><small>' + b[1] + '</small></div>';
      }).join('') + '</div>', { w: UW, cls: 'card gray hidden' }) +
      I('r1-rec', UX, UY, '<div class="hd">Recovery, not endurance</div>' +
        '<div class="wb3-flow green"><span>stress</span><i>→</i><span>recovery</span><i>→</i><span>growth</span></div>' +
        '<div class="wb3-flow red"><span>stress</span><i>→</i><span>stress</span><i>→</i><span>stress</span><i>→</i><span>wear and tear</span></div>',
        { w: UW, cls: 'card gray hidden' }) +
      I('r1-help', UX, UY, '<div class="hd">Not on your own</div>' +
        '<div class="wb3-li">Talk to someone you trust: a friend, mentor or manager.</div>' +
        '<div class="wb3-li wb3-warn">Low or hopeless for <b>more than two weeks</b>, or daily life is hard? Talk to a doctor or counsellor.</div>',
        { w: UW, cls: 'card purple hidden' }) +
      fig('r1-lena', 78, 272, 'Lena', 'product lead', 'green') +
      bub('r1-bl', 'green') +
      moral('r1-moral', 'Bend, recover, and refill the bank: with other people'),
    steps: [
      { line: rsAt('# What resilience is', '- Bending and recovering', '- Skills you can'), say: 'A big setback for Lena. <b>Resilience</b> doesn’t mean never feeling it: it means bending, then <b>recovering</b>.', run: function (a) {
        head(a, 'r1-hd', 'Building resilience', 'bend and recover');
        a.text('r1-bl', '“Six months of work… cancelled.”');
        paint(a, RS_ALL, 'r1-hd r1-set r1-def r1-lena r1-bl');
        mood(a, 'r1-lena', 'sad');
      }, wait: 4000 },
      { line: rsAt('- Feeling the dip'), say: 'Her energy drops from ' + RS_E[0] + ' to <b>' + RS_LOW + '</b>. That dip is a normal response, not a weakness.', run: function (a) {
        head(a, 'r1-hd', 'The dip is normal', 'stress is part of the story');
        paint(a, RS_ALL, 'r1-hd r1-set r1-ch r1-lena');
        mood(a, 'r1-lena', 'sad');
        rsCh(a, 1);
        a.later(500, function () { rsCh(a, 2); });
        a.later(1000, function () { rsCh(a, 3); });
      }, wait: 3800 },
      { line: rsAt('1. Notice and name'), say: 'Step 1: she <b>notices and names</b> it, kindly, instead of pushing it away.', run: function (a) {
        head(a, 'r1-hd', 'After a setback', 'step 1 of 4');
        a.text('r1-bl', '“This is hard. I’m <b>disappointed</b>, and that makes sense.”');
        paint(a, RS_ALL, 'r1-hd r1-name r1-ch r1-lena r1-bl');
        mood(a, 'r1-lena', 'sad');
        rsCh(a, 3);
      }, wait: 3800 },
      { line: rsAt('2. Sort:'), say: 'Step 2: she <b>sorts</b> what she controls, what she can influence, and what she can’t. Energy goes where it helps.', run: function (a) {
        head(a, 'r1-hd', 'After a setback', 'step 2 of 4');
        paint(a, RS_ALL, 'r1-hd r1-ctl r1-ch r1-lena');
        mood(a, 'r1-lena', null);
        rsCh(a, 4);
      }, wait: 4200 },
      { line: rsAt('3. Check for thinking', '- All-or-nothing', '- Catastrophising', '- Ask: what would'), say: 'Step 3: she spots two <b>thinking traps</b> and asks what she would tell a friend.', run: function (a) {
        head(a, 'r1-hd', 'After a setback', 'step 3 of 4 · thinking traps');
        paint(a, RS_ALL, 'r1-hd r1-trap r1-ch r1-lena');
        mood(a, 'r1-lena', null);
        rsCh(a, 4);
      }, wait: 4400 },
      { line: rsAt('4. Take one small'), say: 'Step 4: <b>one small next step</b>. Action, even a small one, rebuilds a sense of control.', run: function (a) {
        head(a, 'r1-hd', 'After a setback', 'step 4 of 4');
        a.text('r1-bl', '“Today: a short retro. Just that.”');
        paint(a, RS_ALL, 'r1-hd r1-step r1-ch r1-lena r1-bl');
        mood(a, 'r1-lena', null);
        rsCh(a, 5);
      }, wait: 3800 },
      { line: rsAt('# Your resilience bank', '- Connection:', '- Rest:', '- Meaning:', '- Skills:'), say: 'She refills her <b>resilience bank</b>: connection, rest, meaning and coping skills.', run: function (a) {
        head(a, 'r1-hd', 'The resilience bank', 'deposits before the next storm');
        paint(a, RS_ALL, 'r1-hd r1-bank r1-ch r1-lena');
        mood(a, 'r1-lena', 'hap');
        rsCh(a, 6);
      }, wait: 4200 },
      { line: rsAt('# Recovery, not endurance', '- Stress + recovery', '- Stress with no'), say: 'Stress plus <b>recovery</b> builds strength; stress with no recovery wears you down. By week ' + RS_WK.length + ' her energy is back to ' + RS_E[RS_E.length - 1] + '.', run: function (a) {
        head(a, 'r1-hd', 'Recovery, not endurance', 'like training: load, then rest');
        paint(a, RS_ALL, 'r1-hd r1-rec r1-ch r1-lena');
        mood(a, 'r1-lena', 'hap');
        rsCh(a, 6);
        a.later(500, function () { rsCh(a, 7); });
        a.later(1000, function () { rsCh(a, 8); });
      }, wait: 4400 },
      { line: rsAt('# Not on your own', '- Lean on others', '- Low for more than'), say: 'Resilience is also the people around you. If low mood lasts <b>more than two weeks</b>, talk to a doctor or counsellor.', run: function (a) {
        head(a, 'r1-hd', 'Not on your own', 'asking for help is part of resilience');
        a.text('r1-bl', '“Thanks for listening, Sam.”');
        paint(a, RS_ALL, 'r1-hd r1-help r1-ch r1-lena r1-bl r1-moral');
        mood(a, 'r1-lena', 'hap');
        rsCh(a, 8);
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Digital wellbeing ======================= */
  var dwCode = [
    '# Your attention is limited',
    '- Many apps are designed to pull you back',
    '- Badges, endless feeds, autoplay',
    '',
    '# Look first, without judging',
    '- Check your screen-time report',
    '- Which uses help you? Which drain you?',
    '',
    '# The cost of switching',
    '- Each quick check breaks your focus',
    '- Getting back in takes extra minutes',
    '',
    '# Design your environment',
    '- Turn off non-essential notifications',
    '- Batch messages: a few set times a day',
    '- Phone out of sight when you focus',
    '',
    '# Protect your sleep',
    '- No screens in the last 30–60 minutes',
    '- Charge the phone outside the bedroom',
    '',
    '# Boundaries at work',
    '- Agree your “off” hours and show them',
    '- Use status messages and scheduled send',
    '',
    '# Kind, not strict',
    '- Replace a habit, don’t just remove it',
    '- Try one change for a week, then review'
  ];
  var dwAt = finder('digital-wellbeing', dwCode);
  /* Kenji's daily screen time by use, in minutes: before and after one week; help / drain / mixed */
  var DW_USE = [
    ['Messages', 70, 60, 'help'],
    ['Maps & tools', 25, 25, 'help'],
    ['Social feed', 110, 35, 'drain'],
    ['News', 60, 20, 'drain'],
    ['Video', 55, 50, 'mixed']
  ];
  var DW_B = sum(DW_USE.map(function (u) { return u[1]; })), DW_A = sum(DW_USE.map(function (u) { return u[2]; }));
  if (DW_B !== 320 || DW_A !== 190) throw new Error('digital-wellbeing: usage data');
  var DW_TONE = { help: 'green', drain: 'red', mixed: 'amber' };
  var DW_MAX = Math.max.apply(null, DW_USE.map(function (u) { return u[1]; }));
  /* notifications per day: before -> after (kept / mentions only / batched / off) */
  var DW_NT = [
    ['Calls & family', 6, 6, 'kept'],
    ['Calendar reminders', 6, 6, 'kept'],
    ['Work chat', 40, 10, 'mentions only'],
    ['Email', 30, 0, 'batched'],
    ['Social & news', 58, 0, 'off']
  ];
  var DW_NB = sum(DW_NT.map(function (n) { return n[1]; })), DW_NA = sum(DW_NT.map(function (n) { return n[2]; }));
  if (DW_NB !== 140 || DW_NA !== 22) throw new Error('digital-wellbeing: notification data');
  /* a 2-hour focus block with quick checks (an illustration: real refocus time varies) */
  var DW_BLOCK = 120, DW_CHECKS = 12, DW_CHECK_MIN = 1, DW_BACK_MIN = 3;
  var DW_LOST = DW_CHECKS * (DW_CHECK_MIN + DW_BACK_MIN);
  if (DW_LOST !== 48 || DW_LOST >= DW_BLOCK) throw new Error('digital-wellbeing: focus data');
  var DW_PICK = [96, 41];
  var DW_BATCH = ['10:00', '13:30', '16:30'];
  var DW_ALL = ['d2-hd', 'd2-hook', 'd2-use', 'd2-sw', 'd2-nt', 'd2-bat', 'd2-slp', 'd2-wk', 'd2-res', 'd2-ken', 'd2-ph', 'd2-bk', 'd2-moral'];
  var dwPhone = function (a, n, t) { a.text('d2-pb', String(n)); tone(a, 'd2-ph', t); };
  var dwTone = function (a, on) { DW_USE.forEach(function (u, k) { tone(a, 'd2-u' + k, on ? DW_TONE[u[3]] : 'gray'); }); };
  S.push({
    level: 'adv', id: 'digital-wellbeing', title: 'Digital Wellbeing', pillar: 'Attention', file: 'digital-wellbeing.md',
    tag: 'Look at your screen time without judging, then <b>design your environment</b> so the phone serves you, not the other way round.',
    code: dwCode.join('\n'),
    html: strip('d2-hd', 'blue') +
      I('d2-hook', UX, UY, '<div class="hd">Built to pull you back</div>' +
        '<div class="wb3-row"><span class="chip red">red badges</span><span class="chip amber">endless feed</span><span class="chip purple">autoplay</span><span class="chip blue">pull to refresh</span></div>' +
        '<div class="wb3-li">Kenji picks up his phone <b>' + DW_PICK[0] + '</b> times a day and gets <b>' + DW_NB + '</b> notifications.</div>' +
        '<div class="wb3-li wb3-mut">This is not a willpower failure. Much of it is design.</div>', { w: UW, cls: 'card red hidden' }) +
      I('d2-use', UX, UY, '<div class="hd">Screen time · a normal weekday</div>' + DW_USE.map(function (u, k) {
        return '<div class="wb3-hb gray" id="d2-u' + k + '"><span>' + u[0] + '</span><span class="wb3-trk"><i style="width:' + Math.round(100 * u[1] / DW_MAX) + '%"></i></span><b>' + u[1] + ' min</b>' +
          '<em>' + u[3] + '</em></div>';
      }).join('') + '<div class="wb3-tot">total <b>' + hm(DW_B) + '</b></div>', { w: UW, cls: 'card gray hidden' }) +
      I('d2-sw', UX, UY, '<div class="hd">A 2-hour focus block · ' + DW_CHECKS + ' “quick” checks</div>' +
        '<div class="wb3-blk">' + range(DW_CHECKS).map(function (k) {
          return '<i style="left:' + (100 * (k + 0.5) / DW_CHECKS).toFixed(1) + '%"></i>';
        }).join('') + '</div>' +
        '<div class="wb3-fld"><i>checking</i><b>' + DW_CHECKS + ' × ' + DW_CHECK_MIN + ' min = ' + (DW_CHECKS * DW_CHECK_MIN) + ' min</b></div>' +
        '<div class="wb3-fld"><i>getting back in</i><b>' + DW_CHECKS + ' × ' + DW_BACK_MIN + ' min = ' + (DW_CHECKS * DW_BACK_MIN) + ' min</b></div>' +
        '<div class="wb3-fld wb3-hi"><i>focus lost</i><b>' + DW_LOST + ' of ' + DW_BLOCK + ' min</b></div>' +
        '<div class="wb3-note">An illustration: real refocus time varies by person and task.</div>', { w: UW, cls: 'card amber hidden' }) +
      I('d2-nt', UX, UY, '<div class="hd">Notifications per day · before → after</div>' + DW_NT.map(function (n) {
        return '<div class="wb3-nt ' + (n[2] === 0 ? 'red' : n[2] < n[1] ? 'amber' : 'green') + '"><span>' + n[0] + '</span><b>' + n[1] + ' → ' + n[2] + '</b><em>' + n[3] + '</em></div>';
      }).join('') + '<div class="wb3-tot">total <b>' + DW_NB + ' → ' + DW_NA + '</b></div>', { w: UW, cls: 'card blue hidden' }) +
      I('d2-bat', UX, UY, '<div class="hd">Batch, and put distance in the way</div>' +
        '<div class="wb3-row">' + DW_BATCH.map(function (t) { return '<span class="chip blue big">✉ ' + t + '</span>'; }).join('') + '</div>' +
        '<div class="wb3-li">Messages and email at <b>' + DW_BATCH.length + ' set times</b>, not all day.</div>' +
        '<div class="wb3-li">Focus blocks: phone in a drawer, in another room if possible.</div>', { w: UW, cls: 'card green hidden' }) +
      I('d2-slp', UX, UY, '<div class="hd">Protect sleep · the evening</div>' +
        '<div class="wb3-eve"><span class="gray">20:00<small>dinner</small></span><span class="purple">21:30<small>screens off</small></span><span class="blue">21:30–22:30<small>book · stretch · chat</small></span><span class="green">22:30<small>sleep</small></span></div>' +
        '<div class="wb3-li">The charger lives in the hallway; a cheap alarm clock wakes him.</div>', { w: UW, cls: 'card purple hidden' }) +
      I('d2-wk', UX, UY, '<div class="hd">Boundaries at work</div>' +
        '<div class="wb3-status"><i></i><b>Kenji · off after 19:00</b><span>back at 9:00 · urgent? call me</span></div>' +
        '<div class="wb3-fld"><i>late idea at 22:10</i><b>scheduled send → 08:45 tomorrow</b></div>' +
        '<div class="wb3-li wb3-mut">Agree the “urgent” route with the team, so off hours feel safe.</div>', { w: UW, cls: 'card blue hidden' }) +
      I('d2-res', UX, UY, '<div class="hd">After one week</div>' +
        '<div class="wb3-fld"><i>screen time</i><b>' + hm(DW_B) + ' → ' + hm(DW_A) + '</b></div>' +
        '<div class="wb3-fld"><i>pickups</i><b>' + DW_PICK[0] + ' → ' + DW_PICK[1] + '</b></div>' +
        '<div class="wb3-fld"><i>notifications</i><b>' + DW_NB + ' → ' + DW_NA + '</b></div>' +
        '<div class="wb3-li">Replaced, not just removed: evening feed → a <b>20-minute walk</b>.</div>', { w: UW, cls: 'card green hidden' }) +
      fig('d2-ken', 60, 272, 'Kenji', 'developer', 'blue') +
      I('d2-ph', 150, 282, '<span class="wb3-scr"></span><span class="wb3-pb" id="d2-pb"></span>', { w: 46, h: 82, cls: 'wb3-phone red hidden' }) +
      bub('d2-bk', 'blue') +
      moral('d2-moral', 'Design your environment; don’t rely on willpower'),
    steps: [
      { line: dwAt('# Your attention is limited', '- Many apps are designed', '- Badges'), say: 'Kenji’s phone buzzes all day. Many apps are <b>designed</b> to pull attention back: badges, feeds, autoplay.', run: function (a) {
        head(a, 'd2-hd', 'Digital wellbeing', 'your attention is limited');
        a.text('d2-bk', '“I just meant to check the time…”');
        paint(a, DW_ALL, 'd2-hd d2-hook d2-ken d2-ph d2-bk');
        dwPhone(a, DW_NB, 'red'); mood(a, 'd2-ken', 'sad');
      }, wait: 4000 },
      { line: dwAt('# Look first', '- Check your screen-time'), say: 'First, just <b>look</b>: the weekly report says <b>' + hm(DW_B) + '</b> a day. No judging yet.', run: function (a) {
        head(a, 'd2-hd', 'Look first, without judging', 'the screen-time report');
        paint(a, DW_ALL, 'd2-hd d2-use d2-ken d2-ph');
        dwPhone(a, DW_NB, 'red'); mood(a, 'd2-ken', null); dwTone(a, false);
      }, wait: 3800 },
      { line: dwAt('- Which uses help'), say: 'Then sort: which uses <b>help</b> him (messages, maps) and which <b>drain</b> him (the late-night feed, news)?', run: function (a) {
        head(a, 'd2-hd', 'Help or drain?', 'his own judgement, not a rule');
        paint(a, DW_ALL, 'd2-hd d2-use d2-ken d2-ph');
        dwPhone(a, DW_NB, 'red'); mood(a, 'd2-ken', null); dwTone(a, false);
        a.later(400, function () { dwTone(a, true); });
      }, wait: 4000 },
      { line: dwAt('# The cost of switching', '- Each quick check', '- Getting back in'), say: 'Every “quick check” has a hidden cost: getting back into the work. In this example, <b>' + DW_LOST + ' of ' + DW_BLOCK + '</b> minutes are lost.', run: function (a) {
        head(a, 'd2-hd', 'The cost of switching', 'attention needs time to settle');
        paint(a, DW_ALL, 'd2-hd d2-sw d2-ken d2-ph');
        dwPhone(a, DW_NB, 'red'); mood(a, 'd2-ken', 'sad');
      }, wait: 4200 },
      { line: dwAt('# Design your environment', '- Turn off non-essential'), say: 'Now he <b>designs the environment</b>. Non-essential notifications off: <b>' + DW_NB + ' → ' + DW_NA + '</b> a day.', run: function (a) {
        head(a, 'd2-hd', 'Design your environment', 'notifications');
        paint(a, DW_ALL, 'd2-hd d2-nt d2-ken d2-ph');
        dwPhone(a, DW_NB, 'red'); mood(a, 'd2-ken', null);
        a.later(800, function () { dwPhone(a, DW_NA, 'green'); });
      }, wait: 4000 },
      { line: dwAt('- Batch messages', '- Phone out of sight'), say: 'He <b>batches</b> messages at ' + DW_BATCH.length + ' set times, and puts the phone out of sight in focus blocks.', run: function (a) {
        head(a, 'd2-hd', 'Batch and distance', 'make the easy thing the good thing');
        a.text('d2-bk', '“Out of sight, out of mind. It works.”');
        paint(a, DW_ALL, 'd2-hd d2-bat d2-ken d2-ph d2-bk');
        dwPhone(a, DW_NA, 'green'); mood(a, 'd2-ken', 'hap');
      }, wait: 3800 },
      { line: dwAt('# Protect your sleep', '- No screens in the last', '- Charge the phone'), say: 'He protects <b>sleep</b>: screens off an hour before bed, and the phone charges outside the bedroom.', run: function (a) {
        head(a, 'd2-hd', 'Protect your sleep', 'the last hour matters');
        paint(a, DW_ALL, 'd2-hd d2-slp d2-ken');
        mood(a, 'd2-ken', 'hap');
      }, wait: 3800 },
      { line: dwAt('# Boundaries at work', '- Agree your “off”', '- Use status'), say: 'At work he agrees <b>off hours</b> with the team, shows them in his status, and uses scheduled send.', run: function (a) {
        head(a, 'd2-hd', 'Boundaries at work', 'clear, shared, with an urgent route');
        paint(a, DW_ALL, 'd2-hd d2-wk d2-ken d2-ph');
        dwPhone(a, DW_NA, 'green'); mood(a, 'd2-ken', null);
      }, wait: 4000 },
      { line: dwAt('# Kind, not strict', '- Replace a habit', '- Try one change'), say: 'Kind, not strict: he <b>replaced</b> the evening feed with a walk. One week: <b>' + hm(DW_A) + '</b> a day, ' + DW_PICK[1] + ' pickups.', run: function (a) {
        head(a, 'd2-hd', 'Kind, not strict', 'one experiment, then review');
        a.text('d2-bk', '“I feel less scattered.”');
        paint(a, DW_ALL, 'd2-hd d2-res d2-ken d2-ph d2-bk d2-moral');
        dwPhone(a, DW_NA, 'green'); mood(a, 'd2-ken', 'hap');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Recognising burnout (and when to get help) ======================= */
  var boCode = [
    '# What burnout is',
    '- WHO (ICD-11): an occupational phenomenon',
    '- From chronic work stress not well managed',
    '- Builds slowly, over weeks or months',
    '- Not a medical diagnosis on its own',
    '',
    '# Three signs (Christina Maslach)',
    '- Exhaustion: drained, nothing left',
    '- Cynicism: distant, negative about work',
    '- Low efficacy: “nothing I do matters”',
    '',
    '# Stress vs burnout',
    '- Stress: too much, urgent, “if I just catch up”',
    '- Burnout: empty, flat, “what’s the point?”',
    '',
    '# Early warning signs',
    '- Tired even after rest; sleep changes',
    '- Irritable or withdrawn; more mistakes',
    '- Headaches, getting ill more often',
    '- Dreading the week ahead',
    '',
    '# Six causes at work (Maslach & Leiter)',
    '- Workload · Control · Reward',
    '- Community · Fairness · Values',
    '',
    '# What helps',
    '- Talk to your manager about workload',
    '- Protect rest; take real time off',
    '- Reconnect with people and meaning',
    '',
    '# When to get professional help',
    '- Signs last more than two weeks',
    '- Sleep, eating or daily life badly affected',
    '- Using alcohol or other substances to cope',
    '- See a doctor (GP) or a counsellor',
    '- Many employers offer a free, confidential EAP',
    '',
    '# Urgent: thoughts of self-harm',
    '- Get help now: call your local emergency number',
    '- Or a crisis line, or tell someone you trust',
    '',
    '(general education, not medical advice)'
  ];
  var boAt = finder('burnout-signs', boCode);
  /* Mira's self-rated energy (0-10) over 8 weeks: a slow slide */
  var BO_WK = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'];
  var BO_E = [8, 7, 7, 6, 5, 4, 4, 3];
  (function () {
    if (BO_E.length !== BO_WK.length) throw new Error('burnout-signs: data');
    for (var k = 1; k < BO_E.length; k++) if (BO_E[k] > BO_E[k - 1]) throw new Error('burnout-signs: energy data');
  })();
  /* three dimensions: a self check-in, 0-10 (not a test). For efficacy, low is the warning sign. */
  var BO_DIM = [
    ['Exhaustion', 'how drained I feel', 8, 'red'],
    ['Cynicism', 'how distant from work', 7, 'amber'],
    ['Efficacy', 'how effective I feel', 3, 'purple']
  ];
  var BO_SIG = [
    ['Tired even after a weekend', 1], ['Sleeping badly', 1], ['Snapping at teammates', 1], ['More small mistakes', 0],
    ['Skipping time with friends', 1], ['Headaches most days', 0], ['Dreading Sunday evening', 1], ['Stopped enjoying hobbies', 0]
  ];
  var BO_TICK = BO_SIG.filter(function (s) { return s[1]; }).length;
  if (BO_TICK !== 5 || BO_SIG.length !== 8) throw new Error('burnout-signs: signs data');
  /* six drivers: red = a clear mismatch for Mira, amber = some strain, gray = fine */
  var BO_DRV = [['Workload', 'red', 'two people’s work'], ['Control', 'red', 'no say in priorities'], ['Reward', 'gray', 'fair pay'],
    ['Community', 'gray', 'a kind team'], ['Fairness', 'gray', 'clear rules'], ['Values', 'amber', 'rushed quality']];
  var BO_RED = BO_DRV.filter(function (d) { return d[1] === 'red'; }).length;
  if (BO_DRV.length !== 6 || BO_RED !== 2) throw new Error('burnout-signs: drivers data');
  var BO_LAD = [
    ['Look after yourself', 'rest, sleep, people, movement', 'green'],
    ['Talk at work', 'manager or HR: workload, priorities', 'blue'],
    ['Professional help', 'doctor (GP), counsellor, EAP', 'purple'],
    ['Urgent help, now', 'emergency number or crisis line', 'red']
  ];
  var BO_ALL = ['b3-hd', 'b3-def', 'b3-ch', 'b3-dim', 'b3-vs', 'b3-chk', 'b3-drv', 'b3-plan', 'b3-when', 'b3-lad', 'b3-urg', 'b3-sum',
    'b3-mira', 'b3-bm', 'b3-moral'];
  var boLad = function (a, n, hot) {
    range(BO_LAD.length).forEach(function (k) {
      if (k < n) a.show('b3-l' + k); else a.hide('b3-l' + k);
      if (k === hot) a.add('b3-l' + k, 'wb3-on'); else a.rm('b3-l' + k, 'wb3-on');
    });
  };
  var boChk = function (a, on) { BO_SIG.forEach(function (s, k) { if (on && s[1]) a.add('b3-s' + k, 'wb3-on'); else a.rm('b3-s' + k, 'wb3-on'); }); };
  var boDim = function (a, on) { BO_DIM.forEach(function (d, k) { a.css('b3-f' + k, 'width', (on ? d[2] * 10 : 0) + '%'); }); };
  S.push({
    level: 'adv', id: 'burnout-signs', title: 'Recognising Burnout (and when to get help)', pillar: 'Burnout', file: 'burnout.md',
    tag: 'Spot the <b>three signs</b> early, look at the causes at work, and know <b>when and where to get professional help</b>.',
    code: boCode.join('\n'),
    html: strip('b3-hd', 'amber') +
      I('b3-def', UX, UY, '<div class="hd">What burnout is · WHO, ICD-11</div>' +
        '<div class="wb3-li">An <b>occupational phenomenon</b>: it comes from chronic work stress that has not been well managed.</div>' +
        '<div class="wb3-li wb3-mut">Not a medical diagnosis on its own. A doctor checks for other causes, such as depression or a physical illness.</div>',
        { w: UW, cls: 'card amber hidden' }) +
      I('b3-ch', UX, LY, '<div class="hd">Mira’s energy · self-rated 0–10 · it creeps down</div>' +
        cols('b3-c', BO_WK, BO_E, eTone), { w: UW, cls: 'card gray hidden' }) +
      I('b3-dim', UX, UY, '<div class="hd">Three signs · Mira’s own check-in (not a test)</div>' + BO_DIM.map(function (d, k) {
        return '<div class="wb3-hb ' + d[3] + '"><span>' + d[0] + '</span><span class="wb3-trk"><i id="b3-f' + k + '" style="width:0%"></i></span><b>' + d[2] + '/10</b><em>' + d[1] + '</em></div>';
      }).join('') + '<div class="wb3-note">High exhaustion and cynicism, <b>low</b> efficacy: the classic pattern.</div>', { w: UW, cls: 'card red hidden' }) +
      I('b3-vs', UX, UY, '<div class="hd">Stress vs burnout</div><div class="wb3-two">' +
        '<div class="wb3-col amber"><b>Stress · too much</b><small>urgent, wired, over-busy</small><small>“If I just catch up, I’ll be fine.”</small></div>' +
        '<div class="wb3-col red"><b>Burnout · not enough left</b><small>empty, flat, detached</small><small>“What’s the point?”</small></div></div>',
        { w: UW, cls: 'card gray hidden' }) +
      I('b3-chk', UX, UY, '<div class="hd">Early warning signs · ' + BO_TICK + ' of ' + BO_SIG.length + ' for Mira</div><div class="wb3-chk">' + BO_SIG.map(function (s, k) {
        return '<div class="wb3-ck" id="b3-s' + k + '"><i></i>' + s[0] + '</div>';
      }).join('') + '</div><div class="wb3-note">A reflection to notice change, not a diagnosis.</div>', { w: UW, cls: 'card amber hidden' }) +
      I('b3-drv', UX, UY, '<div class="hd">Six causes at work · Maslach & Leiter</div><div class="wb3-six">' + BO_DRV.map(function (d) {
        return '<div class="wb3-tile ' + d[1] + (d[1] === 'gray' ? '' : ' wb3-on') + '"><b>' + d[0] + '</b><small>' + d[2] + '</small></div>';
      }).join('') + '</div>', { w: UW, cls: 'card gray hidden' }) +
      I('b3-plan', UX, UY, '<div class="hd">Agreed with Tom, her manager</div>' +
        '<div class="wb3-fld"><i>workload</i><b>one project paused until March</b></div>' +
        '<div class="wb3-fld"><i>control</i><b>Mira sets the order of her tasks</b></div>' +
        '<div class="wb3-fld"><i>rest</i><b>Friday off · no chat after 19:00</b></div>' +
        '<div class="wb3-fld"><i>people</i><b>Thursday climbing with friends again</b></div>', { w: UW, cls: 'card blue hidden' }) +
      I('b3-when', UX, UY, '<div class="hd">When to get professional help</div>' +
        '<div class="wb3-li">Signs last <b>more than two weeks</b>, even with rest</div>' +
        '<div class="wb3-li">Sleep, eating or daily life badly affected</div>' +
        '<div class="wb3-li">Using alcohol or other substances to cope</div>' +
        '<div class="wb3-li wb3-mut">Where: a doctor (GP), a counsellor, or your employer’s free, confidential EAP</div>',
        { w: UW, cls: 'card purple hidden' }) +
      I('b3-lad', UX, 254, '<div class="hd">Where to go</div>' + BO_LAD.map(function (l, k) {
        return '<div class="wb3-rung ' + l[2] + '" id="b3-l' + k + '"><em>' + (k + 1) + '</em><b>' + l[0] + '</b><span>' + l[1] + '</span></div>';
      }).join(''), { w: UW, cls: 'card gray hidden' }) +
      I('b3-urg', UX, UY, '<div class="hd">Urgent: thoughts of self-harm, or feeling unsafe</div>' +
        '<div class="wb3-li"><b>Get help now.</b> Call your local emergency number or go to an emergency department.</div>' +
        '<div class="wb3-li">Or call a crisis line, or tell someone you trust and stay with them.</div>',
        { w: UW, cls: 'card red hidden' }) +
      I('b3-sum', UX, UY, '<div class="hd">Remember</div><div class="wb3-four">' +
        '<div class="wb3-tile amber"><b>Spot it early</b><small>energy, sleep, mood</small></div>' +
        '<div class="wb3-tile red"><b>Name the cause</b><small>workload, control…</small></div>' +
        '<div class="wb3-tile blue"><b>Act on work and rest</b><small>talk, pause, recover</small></div>' +
        '<div class="wb3-tile purple"><b>Get help</b><small>if signs persist</small></div></div>' +
        '<div class="wb3-note">General education, not medical advice. If you are worried about your health, talk to a professional.</div>',
        { w: UW, cls: 'card gray hidden' }) +
      fig('b3-mira', 78, 272, 'Mira', 'support lead', 'amber') +
      bub('b3-bm', 'amber') +
      moral('b3-moral', 'Notice early, change the work, and get help early'),
    steps: [
      { line: boAt('# What burnout is', '- WHO (ICD-11)', '- From chronic', '- Not a medical'), say: 'The WHO describes <b>burnout</b> as an occupational phenomenon: chronic work stress that hasn’t been well managed.', run: function (a) {
        head(a, 'b3-hd', 'Recognising burnout', 'and when to get help');
        paint(a, BO_ALL, 'b3-hd b3-def b3-mira');
        mood(a, 'b3-mira', null);
      }, wait: 4200 },
      { line: boAt('- Builds slowly'), say: 'It builds <b>slowly</b>. Over ' + BO_WK.length + ' weeks Mira’s energy slides from ' + BO_E[0] + ' to <b>' + BO_E[BO_E.length - 1] + '</b>, and she barely notices.', run: function (a) {
        head(a, 'b3-hd', 'It creeps in', 'weeks or months, not one bad day');
        a.text('b3-bm', '“I’m just a bit tired. It’ll pass.”');
        paint(a, BO_ALL, 'b3-hd b3-def b3-ch b3-mira b3-bm');
        mood(a, 'b3-mira', null);
        showCols(a, 'b3-c', BO_E.length, 1);
        range(BO_E.length - 1).forEach(function (k) { a.later(300 + k * 300, function () { showCols(a, 'b3-c', BO_E.length, k + 2); }); });
        a.later(300 * BO_E.length, function () { mood(a, 'b3-mira', 'sad'); });
      }, wait: 4600 },
      { line: boAt('# Three signs', '- Exhaustion:', '- Cynicism:', '- Low efficacy:'), say: 'Three signs (Maslach): <b>exhaustion</b>, <b>cynicism</b>, and a low sense of <b>efficacy</b>.', run: function (a) {
        head(a, 'b3-hd', 'Three signs', 'Christina Maslach');
        a.text('b3-bm', '“Nothing I do makes a difference.”');
        paint(a, BO_ALL, 'b3-hd b3-dim b3-ch b3-mira b3-bm');
        showCols(a, 'b3-c', BO_E.length, BO_E.length);
        mood(a, 'b3-mira', 'sad');
        boDim(a, false);
        a.later(300, function () { boDim(a, true); });
      }, wait: 4400 },
      { line: boAt('# Stress vs burnout', '- Stress: too much', '- Burnout: empty'), say: 'Stress often feels like <b>too much</b>. Burnout feels like <b>not enough left</b>: empty and flat.', run: function (a) {
        head(a, 'b3-hd', 'Stress vs burnout', 'over-engaged vs disengaged');
        paint(a, BO_ALL, 'b3-hd b3-vs b3-ch b3-mira');
        showCols(a, 'b3-c', BO_E.length, BO_E.length);
        mood(a, 'b3-mira', 'sad');
      }, wait: 4000 },
      { line: boAt('# Early warning signs', '- Tired even', '- Irritable', '- Headaches', '- Dreading'), say: 'Early warning signs: Mira ticks <b>' + BO_TICK + ' of ' + BO_SIG.length + '</b>. It is a prompt to act, not a diagnosis.', run: function (a) {
        head(a, 'b3-hd', 'Early warning signs', 'body, mood, behaviour');
        paint(a, BO_ALL, 'b3-hd b3-chk b3-mira');
        showCols(a, 'b3-c', BO_E.length, BO_E.length);
        mood(a, 'b3-mira', 'sad');
        boChk(a, false);
        a.later(500, function () { boChk(a, true); });
      }, wait: 4200 },
      { line: boAt('# Six causes', '- Workload', '- Community'), say: 'Burnout is mostly about the <b>work</b>, not the person. For Mira, ' + BO_RED + ' of the six causes stand out: <b>workload</b> and <b>control</b>.', run: function (a) {
        head(a, 'b3-hd', 'Look at the causes', 'a mismatch between person and job');
        paint(a, BO_ALL, 'b3-hd b3-drv b3-mira');
        showCols(a, 'b3-c', BO_E.length, BO_E.length);
        mood(a, 'b3-mira', null);
      }, wait: 4200 },
      { line: boAt('# What helps', '- Talk to your manager', '- Protect rest', '- Reconnect'), say: 'She <b>talks to her manager</b>. Together they change the workload, give her more control, and protect rest.', run: function (a) {
        head(a, 'b3-hd', 'What helps', 'change the work, not just the person');
        a.text('b3-bm', '“Can we talk about my workload?”');
        paint(a, BO_ALL, 'b3-hd b3-plan b3-mira b3-bm');
        showCols(a, 'b3-c', BO_E.length, BO_E.length);
        mood(a, 'b3-mira', null);
      }, wait: 4200 },
      { line: boAt('# When to get professional', '- Signs last', '- Sleep, eating', '- Using alcohol', '- See a doctor', '- Many employers'), say: 'Get <b>professional help</b> if signs last more than two weeks, daily life suffers, or you use alcohol to cope: see a doctor or counsellor, or use your EAP.', run: function (a) {
        head(a, 'b3-hd', 'When to get professional help', 'early is better');
        paint(a, BO_ALL, 'b3-hd b3-when b3-lad b3-mira');
        mood(a, 'b3-mira', null);
        boLad(a, 3, 2);
      }, wait: 4800 },
      { line: boAt('# Urgent', '- Get help now', '- Or a crisis line'), say: 'If there are <b>thoughts of self-harm</b>, it is urgent: call your local emergency number or a crisis line now, or tell someone you trust.', run: function (a) {
        head(a, 'b3-hd', 'Urgent help', 'don’t wait');
        paint(a, BO_ALL, 'b3-hd b3-urg b3-lad b3-mira');
        mood(a, 'b3-mira', null);
        boLad(a, 4, 3);
      }, wait: 4800 },
      { line: boAt('(general education'), say: 'Notice early, change the work, rest properly, and <b>ask for help early</b>. This is general education, not medical advice.', run: function (a) {
        head(a, 'b3-hd', 'Recognising burnout', 'the whole picture');
        a.text('b3-bm', '“I asked early. I’m glad I did.”');
        paint(a, BO_ALL, 'b3-hd b3-sum b3-mira b3-bm b3-moral');
        mood(a, 'b3-mira', 'hap');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'resilience': {
      facts: [
        ['Resilience', 'the ability to adapt and recover after stress or adversity; research (e.g. Ann Masten’s “ordinary magic”) shows it is common and can be built'],
        ['Circle of control', 'sorting what you control, can influence and cannot (Stephen Covey’s circles; also a core idea in Stoic philosophy)'],
        ['Thinking traps', 'cognitive distortions from Aaron Beck’s cognitive therapy, such as all-or-nothing thinking and catastrophising'],
        ['Social support', 'one of the most consistent protective factors for wellbeing after setbacks'],
        ['Stress + recovery', 'like training a muscle: load followed by rest builds capacity; load without rest wears it down']
      ],
      pitfalls: [
        '“Resilience” as “just toughen up”: hiding the dip often makes recovery slower.',
        'Treating it as only individual: workload and support around you matter too.',
        'Waiting until you are empty before refilling the bank.',
        'Toxic positivity: skipping the disappointment instead of feeling it.',
        'Struggling alone for months instead of asking for help.'
      ],
      uses: [
        'After a cancelled project, a failed exam or a rejected proposal.',
        'Supporting a team after bad news: name it, sort control, one next step together.',
        'Building weekly habits (rest, people, meaning) before a busy season.'
      ],
      interview: [
        { q: 'Tell me about a setback and how you recovered.', a: 'Describe the setback, how you acknowledged it, what you focused on within your control, the small steps you took, who supported you, and what you learned.' },
        { q: 'How do you stay resilient in a high-pressure role?', a: 'Plan recovery as seriously as work: sleep and breaks, people I can talk to, a clear sense of why the work matters, and asking for help early.' }
      ]
    },

    'digital-wellbeing': {
      facts: [
        ['Persuasive design', 'features such as variable rewards, infinite scroll and badges are built to keep attention; this is design, not a personal flaw'],
        ['Task switching', 'research (e.g. Gloria Mark) finds interruptions make it slower to get back into focused work; the exact cost varies'],
        ['Phone nearby', 'some studies suggest even a visible phone can pull on attention; evidence is mixed, but distance is an easy test'],
        ['Screens and sleep', 'bright, engaging content late at night can delay sleep; a screen-free last hour is a common sleep-hygiene tip'],
        ['Right to disconnect', 'some countries and many companies now set rules or norms on out-of-hours messages']
      ],
      pitfalls: [
        'A strict “digital detox” that ends after three days; small lasting changes work better.',
        'Judging every minute of screen time as bad: messages to family and useful tools help.',
        'Removing a habit without replacing it: the gap fills with the same app.',
        'Setting off hours alone without agreeing an urgent route with the team.'
      ],
      uses: [
        'A one-week notification audit at work.',
        'Team agreements on chat hours, response times and scheduled send.',
        'Evening and bedroom routines to improve sleep.'
      ],
      interview: [
        { q: 'How do you protect focus in a busy, chat-heavy team?', a: 'Notifications only for mentions, messages batched at set times, focus blocks in the calendar with status shown, and an agreed urgent route.' },
        { q: 'A colleague replies to messages at midnight. What could the team do?', a: 'Agree team norms on off hours, use scheduled send, show status, and make clear that late replies are not expected.' }
      ]
    },

    'burnout-signs': {
      facts: [
        ['WHO ICD-11', 'describes burnout as an occupational phenomenon from chronic workplace stress not well managed; it is not classed as a medical condition'],
        ['Maslach Burnout Inventory', 'Christina Maslach’s measure of three dimensions: exhaustion, cynicism (depersonalisation) and reduced efficacy'],
        ['Six areas of worklife', 'Maslach & Leiter: workload, control, reward, community, fairness and values'],
        ['Overlap', 'burnout signs overlap with depression, anxiety and physical illness, which is why a doctor’s check matters'],
        ['EAP', 'Employee Assistance Programme: many employers offer free, confidential counselling']
      ],
      pitfalls: [
        'Self-diagnosing from a checklist instead of talking to a professional.',
        'Treating it as only a personal weakness: the causes are often in the work itself.',
        'A holiday as the only fix: if workload and control don’t change, it comes back.',
        'Waiting “until things calm down” while the signs get worse.',
        'Using alcohol or other substances to switch off.'
      ],
      uses: [
        'A regular personal check-in on energy, sleep and mood.',
        'One-to-ones where managers ask about workload and control, not just output.',
        'Knowing your company’s EAP and local crisis numbers before you need them.'
      ],
      interview: [
        { q: 'A teammate seems exhausted and detached for weeks. What do you do?', a: 'Talk privately, say what you have noticed, listen without judging, look at workload together, and encourage them to see a doctor or use the EAP. If there is any risk of self-harm, get urgent help.' },
        { q: 'How do you tell stress from burnout?', a: 'Stress is usually too much: urgent and over-engaged, and it eases when demands drop. Burnout is empty and detached, with cynicism and low efficacy. Either way, a professional can help if it persists.' }
      ]
    }
  });
})();
