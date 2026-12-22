/* Mindfulness & Wellbeing track — Real world lessons (level 'pro'): wellbeing at work, designing a healthy
 * routine, supporting a colleague.
 * General education, not medical advice. The supporting-others lesson always signposts to professional help.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names are fictional.
 * CSS: realworld.css (every class and id prefixed wb4-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('wellbeing realworld: note line not found: ' + arguments[k]);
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for team leads ---- */
  var FIG = '<svg class="wb4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="wb4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="wb4-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="wb4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="wb4-eye" cx="27" cy="18.5" r="1.8"/><circle class="wb4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="wb4-mo wb4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="wb4-mo wb4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="wb4-mo wb4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'wb4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'wb4-hap wb4-sad'); if (m) a.add(id, 'wb4-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'wb4-bub wb4-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var strip = function (id, x, y, w, cls) { return I(id, x, y, '', { w: w, cls: 'wb4-strip ' + (cls || 'purple') + ' hidden' }); };
  var li = function (html, cls) { return '<div class="wb4-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var card = function (a, id, head, rows) { a.text(id, '<div class="hd">' + head + '</div>' + rows.join('')); };

  var S = [];

  /* ======================= 1. Wellbeing at work ======================= */
  var waCode = [
    '# Wellbeing at work',
    'Not just perks: how the work is designed',
    '(general education, not medical advice)',
    '',
    '# Job demands vs resources',
    'Demands: workload, time pressure, interruptions',
    'Resources: control, support, clarity, recognition',
    '- Strain grows when demands outrun resources',
    '',
    '# Demand–control–support (Karasek)',
    'High demands + low control → high strain',
    'Support from others buffers the strain',
    '',
    '# Recovery (Sonnentag & Fritz)',
    'Detachment · relaxation · mastery · control',
    '- Micro-breaks: a few minutes away from the screen',
    '- Protect a real end to the working day',
    '',
    '# What teams can do',
    '- Clear priorities and realistic deadlines',
    '- Focus time without meetings',
    '- Regular, honest check-ins',
    '',
    '# Speak up early',
    '- Bring facts + one concrete request',
    '- Use EAP, HR or occupational health',
    '- Symptoms that persist → see a doctor'
  ];
  var waAt = finder(waCode);
  /* demands and resources: [label, weight 1–3, tone] */
  var WA_D = [['workload', 3], ['time pressure', 2], ['interruptions', 2], ['emotional load', 1]];
  var WA_R = [['control', 2], ['support', 2], ['clarity', 2], ['recognition', 1], ['growth', 1]];
  var WA_DT = sum(WA_D.map(function (d) { return d[1]; })), WA_RT = sum(WA_R.map(function (d) { return d[1]; }));
  if (WA_DT !== 8 || WA_RT !== 8) throw new Error('wellbeing-at-work: balance data');
  /* the scale: pivot, half-length of the beam, degrees per point of difference */
  var WA_P = { x: 400, y: 296 }, WA_L = 200, WA_K = 1.5, WA_MAX = 12, WA_PH = 200;
  var waAngle = function (d, r) { return Math.max(-WA_MAX, Math.min(WA_MAX, (r - d) * WA_K)); };
  if (waAngle(WA_DT, 0) !== -WA_MAX || waAngle(WA_DT, WA_RT) !== 0) throw new Error('wellbeing-at-work: angle');
  /* Karasek quadrants on a 0–10 scale: high = 5 or more */
  var waQuad = function (c, d) { return d >= 5 ? (c >= 5 ? 'active' : 'strain') : (c >= 5 ? 'low' : 'passive'); };
  var WA_QL = { strain: 'high strain', active: 'active', passive: 'passive', low: 'low strain' };
  var WA_Q = [['strain', 'red'], ['active', 'amber'], ['passive', 'gray'], ['low', 'green']];
  var WA_BEFORE = { c: 2, d: 8 }, WA_AFTER = { c: 7, d: 8 };
  if (waQuad(WA_BEFORE.c, WA_BEFORE.d) !== 'strain' || waQuad(WA_AFTER.c, WA_AFTER.d) !== 'active') throw new Error('wellbeing-at-work: quadrant data');
  var WA_G = { x: 70, y: 52, w: 340, h: 300 };
  var waDot = function (p) { return { x: WA_G.x + p.c / 10 * WA_G.w - 13, y: WA_G.y + (1 - p.d / 10) * WA_G.h - 13 }; };
  /* illustrative energy across a workday (09:00–17:00), 0–10 */
  var WA_HRS = [9, 10, 11, 12, 13, 14, 15, 16, 17];
  var WA_E = [
    { k: 'none', e: [9, 8, 7, 6, 5, 5, 4, 3, 2], b: [] },
    { k: 'breaks', e: [9, 9, 8, 8, 7, 8, 7, 7, 6], b: [10, 12, 14, 15] }
  ];
  if (WA_E.some(function (r) { return r.e.length !== WA_HRS.length; }) || WA_E[0].e[8] !== 2 || WA_E[1].e[8] !== 6) throw new Error('wellbeing-at-work: energy data');
  var WA_EL = { none: 'no breaks', breaks: 'micro-breaks' };
  var WA_REC = [
    ['Detachment', 'switch off from work in your head', 'purple'],
    ['Relaxation', 'calm, low effort: a walk, music, a bath', 'green'],
    ['Mastery', 'a small challenge outside work: a class, a hobby', 'blue'],
    ['Control', 'you choose how to spend your free time', 'amber']
  ];
  var WA_TEAM = [
    ['Clear priorities', 'Agree the top 3; say out loud what can wait'],
    ['Realistic deadlines', 'Plan with buffers, not best-case guesses'],
    ['Focus time', 'e.g. no meetings 09:00–11:00 on two days a week'],
    ['Honest check-ins', '“How is your workload, really?” in every 1:1']
  ];
  var WA_ALL = ['wb4-w-strip', 'wb4-w-beam', 'wb4-w-piv', 'wb4-w-pl', 'wb4-w-pr', 'wb4-w-dt', 'wb4-w-rt', 'wb4-w-maya', 'wb4-w-gauge',
    'wb4-w-grid', 'wb4-w-dot', 'wb4-w-side', 'wb4-w-ax1', 'wb4-w-ax2', 'wb4-w-en', 'wb4-w-end', 'wb4-w-team', 'wb4-w-mia', 'wb4-w-raj',
    'wb4-w-me2', 'wb4-w-sam', 'wb4-w-bm', 'wb4-w-bs', 'wb4-w-routes', 'wb4-w-moral']
    .concat(ids('wb4-w-rc', WA_REC.length));
  var WA_SCALE = 'wb4-w-beam wb4-w-piv wb4-w-pl wb4-w-pr wb4-w-dt wb4-w-rt wb4-w-maya';
  var WA_GRID = 'wb4-w-grid wb4-w-dot wb4-w-side wb4-w-ax1 wb4-w-ax2';
  /* the balance: first nd demands, first nr resources */
  var waScale = function (a, nd, nr) {
    var d = sum(WA_D.slice(0, nd).map(function (x) { return x[1]; })), r = sum(WA_R.slice(0, nr).map(function (x) { return x[1]; }));
    var ang = waAngle(d, r), dy = WA_L * Math.sin(ang * Math.PI / 180);
    a.css('wb4-w-beam', 'transform', 'rotate(' + ang + 'deg)');
    var lift = Math.abs(90 * Math.sin(ang * Math.PI / 180));   /* the pan's high edge sits on the sloped beam */
    a.move('wb4-w-pl', WA_P.x - WA_L - 90, Math.round(WA_P.y - dy - WA_PH - 4 - lift));
    a.move('wb4-w-pr', WA_P.x + WA_L - 90, Math.round(WA_P.y + dy - WA_PH - 4 - lift));
    WA_D.forEach(function (x, k) { if (k < nd) a.show('wb4-w-d' + k); else a.hide('wb4-w-d' + k); });
    WA_R.forEach(function (x, k) { if (k < nr) a.show('wb4-w-r' + k); else a.hide('wb4-w-r' + k); });
    a.text('wb4-w-dt', 'demands <b>' + d + '</b>');
    a.text('wb4-w-rt', 'resources <b>' + r + '</b>');
    var st = d === 0 && r === 0 ? null : d > r + 2 ? 'red' : d > r ? 'amber' : 'green';
    a.text('wb4-w-gauge', st === null ? 'strain: —' : st === 'red' ? 'strain: high' : st === 'amber' ? 'strain: rising' : 'strain: manageable');
    tone(a, 'wb4-w-gauge', st || 'gray');
    mood(a, 'wb4-w-maya', st === 'red' ? 'sad' : st === 'green' ? 'hap' : null);
  };
  var waGrid = function (a, p, halo) {
    var q = waQuad(p.c, p.d), xy = waDot(p);
    a.move('wb4-w-dot', xy.x, xy.y);
    WA_Q.forEach(function (x, k) { a.rm('wb4-w-q' + k, 'wb4-on'); if (x[0] === q) a.add('wb4-w-q' + k, 'wb4-on'); });
    if (halo) a.add('wb4-w-dot', 'wb4-halo'); else a.rm('wb4-w-dot', 'wb4-halo');
  };
  var waEnergy = function () {
    return '<div class="wb4-cap">illustration · energy through a workday (0–10)</div>' + WA_E.map(function (r) {
      return '<div class="wb4-erow"><span class="wb4-en">' + WA_EL[r.k] + '</span><span class="wb4-bars">' + r.e.map(function (v, k) {
        return '<span class="wb4-bc"><i class="' + (v >= 7 ? 'green' : v >= 5 ? 'amber' : 'red') + '" style="height:' + v * 6 + 'px"></i>' +
          '<em>' + WA_HRS[k] + '</em>' + '<small>' + (r.b.indexOf(WA_HRS[k]) >= 0 ? 'break' : '&nbsp;') + '</small>' + '</span>';
      }).join('') + '</span><b class="wb4-ev">' + r.e[r.e.length - 1] + '/10 at 17:00</b></div>';
    }).join('');
  };
  S.push({
    level: 'pro', id: 'wellbeing-at-work', title: 'Wellbeing at Work', pillar: 'Work', file: 'wellbeing-at-work.md',
    tag: 'Wellbeing at work is mostly about <b>how the work is designed</b>: balance demands with resources, and build in recovery.',
    code: waCode.join('\n'),
    html: strip('wb4-w-strip', 170, 14, 460, 'blue') +
      I('wb4-w-gauge', 310, 120, '', { w: 180, cls: 'wb4-tag gray hidden' }) +
      fig('wb4-w-maya', 368, 166, 'Maya', 'product designer', 'blue') +
      I('wb4-w-pl', WA_P.x - WA_L - 90, WA_P.y - WA_PH - 4, WA_D.map(function (d, k) {
        return '<span id="wb4-w-d' + k + '" class="wb4-wt red hidden" style="height:' + (14 * d[1] + 12) + 'px">' + d[0] + ' <i>' + '●'.repeat(d[1]) + '</i></span>';
      }).join(''), { w: 180, h: WA_PH, cls: 'wb4-pan hidden' }) +
      I('wb4-w-pr', WA_P.x + WA_L - 90, WA_P.y - WA_PH - 4, WA_R.map(function (d, k) {
        return '<span id="wb4-w-r' + k + '" class="wb4-wt green hidden" style="height:' + (14 * d[1] + 12) + 'px">' + d[0] + ' <i>' + '●'.repeat(d[1]) + '</i></span>';
      }).join(''), { w: 180, h: WA_PH, cls: 'wb4-pan hidden' }) +
      I('wb4-w-beam', WA_P.x - WA_L - 30, WA_P.y - 4, '', { w: 2 * WA_L + 60, h: 8, cls: 'wb4-beam hidden' }) +
      I('wb4-w-piv', WA_P.x - 22, WA_P.y + 4, '', { w: 44, h: 38, cls: 'wb4-piv hidden' }) +
      I('wb4-w-dt', 110, 352, '', { w: 180, cls: 'wb4-tag red hidden' }) +
      I('wb4-w-rt', 510, 352, '', { w: 180, cls: 'wb4-tag green hidden' }) +
      /* Karasek view */
      I('wb4-w-grid', WA_G.x, WA_G.y, WA_Q.map(function (q, k) {
        return '<span id="wb4-w-q' + k + '" class="wb4-q ' + q[1] + '">' + WA_QL[q[0]] + '</span>';
      }).join(''), { w: WA_G.w, h: WA_G.h, cls: 'wb4-grid hidden' }) +
      I('wb4-w-ax1', WA_G.x, WA_G.y + WA_G.h + 8, 'control →', { w: WA_G.w, cls: 'wb4-axl hidden' }) +
      I('wb4-w-ax2', 8, WA_G.y + WA_G.h / 2 - 8, 'demands ↑', { w: 120, cls: 'wb4-axl wb4-axv hidden' }) +
      I('wb4-w-dot', waDot(WA_BEFORE).x, waDot(WA_BEFORE).y, 'M', { w: 26, h: 26, cls: 'wb4-dot hidden' }) +
      I('wb4-w-side', 450, 64, '', { w: 320, cls: 'card gray hidden' }) +
      /* recovery view */
      WA_REC.map(function (r, k) {
        return I('wb4-w-rc' + k, 30 + k * 188, 70, '<b>' + r[0] + '</b><span>' + r[1] + '</span>', { w: 174, h: 150, cls: 'wb4-tile ' + r[2] + ' hidden' });
      }).join('') +
      I('wb4-w-en', 60, 64, '', { w: 680, cls: 'card gray hidden' }) +
      I('wb4-w-end', 110, 334, 'end of day: write tomorrow’s top 3 → close the laptop → notifications off', { w: 580, cls: 'wb4-tag purple hidden' }) +
      /* team view */
      fig('wb4-w-mia', 70, 260, 'Mia', 'developer', 'green') +
      fig('wb4-w-raj', 170, 260, 'Kai', 'analyst', 'green') +
      fig('wb4-w-sam', 120, 140, 'Sam', 'team lead', 'amber wb4-mgr') +
      I('wb4-w-team', 300, 64, '', { w: 470, cls: 'card green hidden' }) +
      /* speak up view */
      fig('wb4-w-me2', 70, 262, 'Maya', '', 'blue') +
      bub('wb4-w-bm', 30, 64, 400, 'bl', 'blue') +
      bub('wb4-w-bs', 220, 172, 220, 'br', 'amber') +
      I('wb4-w-routes', 470, 64, '', { w: 300, cls: 'card purple hidden' }) +
      moral('wb4-w-moral', 'Balance demands with resources, recover every day, and speak up early'),
    steps: [
      { line: waAt('Not just perks', '(general'), say: 'A fruit bowl does not fix an impossible workload. Wellbeing at work is mostly about <b>how the work is designed</b>.', run: function (a) {
        a.text('wb4-w-strip', '<b>Maya’s job</b> · what weighs on her, and what holds her up?');
        waScale(a, 0, 0);
        paint(a, WA_ALL, 'wb4-w-strip wb4-w-gauge ' + WA_SCALE);
      }, wait: 3600 },
      { line: waAt('Demands:'), say: '<b>Demands</b> pile up: workload, time pressure, interruptions, emotional load. Alone, they tip the scale.', run: function (a) {
        a.text('wb4-w-strip', '<b>Job demands</b> · things that cost energy');
        waScale(a, WA_D.length, 0);
        paint(a, WA_ALL, 'wb4-w-strip wb4-w-gauge ' + WA_SCALE);
      }, wait: 3800 },
      { line: waAt('Resources:', '- Strain grows'), say: '<b>Resources</b> push back: control, support, clarity, recognition, growth. Strain grows only when demands <b>outrun</b> them.', run: function (a) {
        a.text('wb4-w-strip', '<b>Job resources</b> · things that give energy or help');
        waScale(a, WA_D.length, WA_R.length);
        paint(a, WA_ALL, 'wb4-w-strip wb4-w-gauge ' + WA_SCALE);
      }, wait: 4000 },
      { line: waAt('# Demand–control', 'High demands + low'), say: 'Karasek’s model: high demands with <b>little control</b> is the high-strain corner — that is where Maya starts.', run: function (a) {
        waGrid(a, WA_BEFORE, false);
        card(a, 'wb4-w-side', 'Maya, before', [
          li('Demands <b>' + WA_BEFORE.d + '/10</b>: five projects, evening calls'),
          li('Control <b>' + WA_BEFORE.c + '/10</b>: priorities change daily, no say'),
          li('→ <b>' + WA_QL[waQuad(WA_BEFORE.c, WA_BEFORE.d)] + '</b>', 'wb4-no')]);
        tone(a, 'wb4-w-side', 'red');
        paint(a, WA_ALL, WA_GRID);
      }, wait: 4200 },
      { line: waAt('Support from others'), say: 'Same demands, more <b>control</b> (Maya chooses the order of her work) plus <b>support</b>: strain becomes an active, manageable job.', run: function (a) {
        waGrid(a, WA_AFTER, true);
        card(a, 'wb4-w-side', 'Maya, after a talk with her lead', [
          li('Demands still <b>' + WA_AFTER.d + '/10</b>'),
          li('Control <b>' + WA_AFTER.c + '/10</b>: she plans her own week'),
          li('Support: a weekly 1:1 and a buddy for reviews'),
          li('→ <b>' + WA_QL[waQuad(WA_AFTER.c, WA_AFTER.d)] + '</b>: busy, but not stuck', 'wb4-yes')]);
        tone(a, 'wb4-w-side', 'green');
        paint(a, WA_ALL, WA_GRID);
      }, wait: 4400 },
      { line: waAt('# Recovery', 'Detachment ·'), say: 'Energy must be <b>refilled</b>. Research by Sonnentag and Fritz names four recovery experiences.', run: function (a) {
        paint(a, WA_ALL, ids('wb4-w-rc', WA_REC.length).join(' '));
      }, wait: 4000 },
      { line: waAt('- Micro-breaks', '- Protect a real end'), say: 'Short breaks through the day keep energy higher, and a clear <b>end of the day</b> lets you detach.', run: function (a) {
        a.text('wb4-w-en', waEnergy());
        paint(a, WA_ALL, 'wb4-w-en wb4-w-end');
      }, wait: 4400 },
      { line: waAt('- Clear priorities', '- Focus time', '- Regular, honest'), say: 'Teams shape wellbeing too: clear priorities, realistic deadlines, focus time and honest check-ins.', run: function (a) {
        card(a, 'wb4-w-team', 'What a team can do', WA_TEAM.map(function (t, k) { return li('<b>' + (k + 1) + ' · ' + t[0] + '</b> — ' + t[1]); }));
        a.move('wb4-w-sam', 120, 140);   /* Sam stands elsewhere in the speak-up step */
        mood(a, 'wb4-w-mia wb4-w-raj wb4-w-sam', 'hap');
        paint(a, WA_ALL, 'wb4-w-mia wb4-w-raj wb4-w-sam wb4-w-team');
      }, wait: 4200 },
      { line: waAt('- Bring facts', '- Use EAP', '- Symptoms that'), say: 'Speak up <b>early</b>: facts plus one request. Use EAP, HR or occupational health — and see a doctor if symptoms persist.', run: function (a) {
        a.text('wb4-w-bm', '“For three weeks I’ve had five projects at once and evening calls. Could we agree which two can wait?”');
        a.text('wb4-w-bs', '“Thanks for telling me early. Let’s pick the top three now.”');
        card(a, 'wb4-w-routes', 'Where to get support', [
          li('<b>Your manager</b> — workload and priorities'),
          li('<b>EAP</b> — free, confidential counselling (many employers offer it)'),
          li('<b>HR / occupational health</b> — adjustments at work'),
          li('<b>A doctor</b> — sleep, mood or health problems that last weeks')]);
        mood(a, 'wb4-w-me2', null); mood(a, 'wb4-w-sam', 'hap');
        a.move('wb4-w-sam', 360, 262);
        paint(a, WA_ALL, 'wb4-w-me2 wb4-w-sam wb4-w-bm wb4-w-bs wb4-w-routes wb4-w-moral');
      }, wait: 5000 }
    ]
  });

  /* ======================= 2. Designing a healthy routine ======================= */
  var drCode = [
    '# A healthy routine = anchors, not a rigid timetable',
    '(general education, not medical advice)',
    '',
    '# Anchor 1 · sleep window',
    'Same wake time every day (±1 h at weekends)',
    'Most adults need 7–9 h of sleep',
    '',
    '# Anchor 2 · morning',
    'Daylight soon after waking',
    'Water, breakfast, a few minutes of movement',
    '',
    '# Anchor 3 · the work day',
    'Focus blocks with short breaks',
    'Caffeine: stop about 8 h before bed',
    '',
    '# Anchor 4 · movement',
    '150 min of moderate activity a week (WHO)',
    'e.g. 5 × 30 min brisk walking',
    '',
    '# Anchor 5 · wind-down',
    'Screens away 30–60 min before bed',
    'Dim lights, the same short ritual each night',
    '',
    '# Make it stick',
    'Habit stacking: after [habit], I will [new habit]',
    'If–then plan: if it rains, then I walk indoors',
    'Start tiny; track it for two weeks',
    'Bad day? Do the minimum version'
  ];
  var drAt = finder(drCode);
  /* the day: [key, start hour, end hour, tone, label] on a 00:00–24:00 axis */
  var DR_X = 40, DR_PX = 30, DR_Y = 96, DR_H = 46;
  var DR_KEY = [['sleep', 'purple'], ['morning & meals', 'amber'], ['focus', 'blue'], ['breaks & movement', 'green'], ['wind-down', 'gray']];
  var DR_BED = 23, DR_WAKE = 6.5;
  var DR_B = [
    ['s1', 0, DR_WAKE, 'purple', 'sleep'],
    ['mo', DR_WAKE, 7.5, 'amber', ''],
    ['f1', 9, 10.5, 'blue', 'focus'],
    ['b1', 10.5, 10.75, 'green', ''],
    ['f2', 10.75, 12.25, 'blue', 'focus'],
    ['lu', 12.5, 13.25, 'amber', ''],
    ['f3', 13.5, 15, 'blue', 'focus'],
    ['b2', 15, 15.25, 'green', ''],
    ['wk', 18, 18.5, 'green', ''],
    ['wd', 22, DR_BED, 'gray', ''],
    ['s2', DR_BED, 24, 'purple', '']
  ];
  var DR_SLEEP = (DR_WAKE - 0) + (24 - DR_BED);
  var DR_CAF = DR_BED - 8;
  var DR_WEEK = [30, 30, 0, 30, 30, 0, 30];   /* walking minutes Mon–Sun */
  var DR_WSUM = sum(DR_WEEK);
  /* 14-day tracker for one tiny habit (1 = done) */
  var DR_TRACK = [1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1];
  var DR_DONE = sum(DR_TRACK), DR_PCT = Math.round(100 * DR_DONE / DR_TRACK.length);
  if (DR_SLEEP !== 7.5 || DR_CAF !== 15 || DR_WSUM !== 150 || DR_DONE !== 11 || DR_PCT !== 79) throw new Error('daily-routine: data');
  (function () { for (var k = 1; k < DR_B.length; k++) if (DR_B[k][1] < DR_B[k - 1][2]) throw new Error('daily-routine: blocks overlap'); })();
  var drHM = function (h) { return ('0' + Math.floor(h)).slice(-2) + ':' + ('0' + Math.round((h % 1) * 60)).slice(-2); };
  if (drHM(DR_WAKE) !== '06:30' || drHM(DR_CAF) !== '15:00') throw new Error('daily-routine: time format');
  var DR_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  /* which blocks each anchor adds */
  var DR_GROUP = { sleep: ['s1', 's2'], morning: ['mo'], work: ['f1', 'b1', 'f2', 'lu', 'f3', 'b2'], move: ['wk'], wind: ['wd'] };
  var DR_ORDER = ['sleep', 'morning', 'work', 'move', 'wind'];
  var drBlocks = function (upto) {
    var on = [];
    DR_ORDER.slice(0, upto).forEach(function (g) { DR_GROUP[g].forEach(function (k) { on.push('wb4-r-b' + k); }); });
    return on.join(' ');
  };
  var drHi = function (a, g) {
    DR_B.forEach(function (b) { a.rm('wb4-r-b' + b[0], 'wb4-on'); });
    if (g) DR_GROUP[g].forEach(function (k) { a.add('wb4-r-b' + k, 'wb4-on'); });
  };
  var DR_ALL = ['wb4-r-key', 'wb4-r-strip', 'wb4-r-ax', 'wb4-r-ticks', 'wb4-r-caf', 'wb4-r-card', 'wb4-r-side', 'wb4-r-week', 'wb4-r-trk', 'wb4-r-moral']
    .concat(DR_B.map(function (b) { return 'wb4-r-b' + b[0]; }));
  var DR_BASE = 'wb4-r-strip wb4-r-ax wb4-r-ticks';
  var drView = function (a, upto, hi, extra, head, rows, cardTone) {
    a.text('wb4-r-strip', '<b>Jun’s weekday</b> · built from five anchors');
    drHi(a, hi);
    card(a, 'wb4-r-card', head, rows);
    tone(a, 'wb4-r-card', cardTone);
    paint(a, DR_ALL, DR_BASE + ' ' + drBlocks(upto) + ' wb4-r-card ' + (upto ? 'wb4-r-key ' : '') + (extra || ''));
  };
  S.push({
    level: 'pro', id: 'daily-routine', title: 'Designing a Healthy Routine', pillar: 'Habits', file: 'my-routine.md',
    tag: 'Build your day around a few <b>anchors</b> — sleep, morning, focus, movement, wind-down — and make them stick with tiny habits.',
    code: drCode.join('\n'),
    html: strip('wb4-r-strip', 150, 14, 460, 'purple') +
      I('wb4-r-ax', DR_X, DR_Y, '', { w: 24 * DR_PX, h: DR_H, cls: 'wb4-axis hidden' }) +
      DR_B.map(function (b) {
        return I('wb4-r-b' + b[0], DR_X + b[1] * DR_PX, DR_Y, b[4], { w: (b[2] - b[1]) * DR_PX, h: DR_H, cls: 'wb4-blk ' + b[3] + ' hidden' });
      }).join('') +
      I('wb4-r-ticks', DR_X, DR_Y + DR_H + 4, range(9).map(function (k) {
        return '<span style="left:' + (k * 3 * DR_PX) + 'px">' + drHM(k * 3) + '</span>';
      }).join(''), { w: 24 * DR_PX, h: 16, cls: 'wb4-ticks hidden' }) +
      I('wb4-r-caf', DR_X + DR_CAF * DR_PX - 1, DR_Y - 30, '<span>☕ cut-off ' + drHM(DR_CAF) + '</span>', { w: 2, h: DR_H + 36, cls: 'wb4-mark hidden' }) +
      I('wb4-r-card', 40, 180, '', { w: 400, cls: 'card gray hidden' }) +
      I('wb4-r-side', 470, 180, '', { w: 290, cls: 'card gray hidden' }) +
      I('wb4-r-week', 470, 180, '<div class="hd">Walking minutes · one week</div><div class="wb4-week">' + DR_WEEK.map(function (m, k) {
        return '<span class="wb4-wd"><i style="height:' + m * 2 + 'px"></i><b>' + (m || '–') + '</b><em>' + DR_DAYS[k] + '</em></span>';
      }).join('') + '</div><div class="wb4-tot">total <b>' + DR_WSUM + ' min</b> ✓ WHO guideline</div>', { w: 290, cls: 'card green hidden' }) +
      I('wb4-r-trk', 470, 180, '<div class="hd">Tiny habit · 14-day tracker</div><div class="wb4-trk">' + DR_TRACK.map(function (v, k) {
        return '<span class="' + (v ? 'wb4-ok' : 'wb4-miss') + '"><em>' + (k + 1) + '</em>' + (v ? '✓' : '·') + '</span>';
      }).join('') + '</div><div class="wb4-tot"><b>' + DR_DONE + ' / ' + DR_TRACK.length + '</b> days · ' + DR_PCT + '% — missing a day is normal</div>', { w: 290, cls: 'card blue hidden' }) +
      I('wb4-r-key', 40, 364, DR_KEY.map(function (k) { return '<span class="' + k[1] + '"><i></i>' + k[0] + '</span>'; }).join(''), { w: 720, cls: 'wb4-key hidden' }) +
      moral('wb4-r-moral', 'Anchor the day, start tiny, and keep a minimum version for bad days'),
    steps: [
      { line: drAt('# A healthy routine', '(general'), say: 'A healthy routine is not a strict timetable. It is a few <b>anchors</b> that hold the day together.', run: function (a) {
        drView(a, 0, null, 'wb4-r-side', 'Five anchors', [li('1 · sleep window'), li('2 · morning'), li('3 · the work day'), li('4 · movement'), li('5 · wind-down')], 'purple');
        card(a, 'wb4-r-side', 'Why anchors?', [li('Fixed points are easy to keep'), li('Everything else can flex around them'), li('Your body clock likes regular timing')]);
        tone(a, 'wb4-r-side', 'gray');
      }, wait: 3800 },
      { line: drAt('Same wake time', 'Most adults'), say: 'Anchor 1: a steady <b>sleep window</b>. Same wake time daily, aiming for 7–9 hours — here ' + DR_SLEEP + ' h.', run: function (a) {
        drView(a, 1, 'sleep', 'wb4-r-side', 'Anchor 1 · sleep window', [
          li('Bed <b>' + drHM(DR_BED) + '</b> → wake <b>' + drHM(DR_WAKE) + '</b>'),
          li('= <b>' + DR_SLEEP + ' h</b> in bed, within the 7–9 h most adults need', 'wb4-yes')], 'purple');
        card(a, 'wb4-r-side', 'Weekends', [li('Wake by <b>' + drHM(DR_WAKE + 1) + '</b> at the latest (±1 h)'), li('Big lie-ins shift your body clock — like mini jet lag')]);
        tone(a, 'wb4-r-side', 'gray');
      }, wait: 4200 },
      { line: drAt('Daylight soon', 'Water, breakfast'), say: 'Anchor 2: a short <b>morning</b> start — daylight, water, food and a little movement wake the body clock.', run: function (a) {
        drView(a, 2, 'morning', 'wb4-r-side', 'Anchor 2 · morning (' + drHM(DR_WAKE) + '–07:30)', [
          li('Open the curtains or step outside: daylight'), li('A glass of water and breakfast'), li('5–10 min of stretching or a short walk')], 'amber');
        card(a, 'wb4-r-side', 'Keep it short', [li('10 minutes you actually do beats an hour you skip')]);
        tone(a, 'wb4-r-side', 'gray');
      }, wait: 4000 },
      { line: drAt('Focus blocks', 'Caffeine: stop'), say: 'Anchor 3: <b>focus blocks</b> with short breaks, a real lunch, and a caffeine cut-off about 8 h before bed.', run: function (a) {
        drView(a, 3, 'work', 'wb4-r-caf wb4-r-side', 'Anchor 3 · the work day', [
          li('Three focus blocks of about 90 min'), li('Short breaks between them; lunch away from the desk')], 'blue');
        card(a, 'wb4-r-side', 'Caffeine', [li('Bed ' + drHM(DR_BED) + ' − 8 h = last coffee by <b>' + drHM(DR_CAF) + '</b>'), li('Caffeine can disturb sleep many hours later')]);
        tone(a, 'wb4-r-side', 'amber');
      }, wait: 4400 },
      { line: drAt('150 min', 'e.g. 5 ×'), say: 'Anchor 4: <b>movement</b>. The WHO suggests at least 150 minutes of moderate activity a week for adults.', run: function (a) {
        drView(a, 4, 'move', 'wb4-r-caf wb4-r-week', 'Anchor 4 · movement', [
          li('A 30-min brisk walk after work (' + drHM(18) + ')'), li('Plus: stand up and move a little every hour'), li('Anything that raises your breathing counts')], 'green');
      }, wait: 4200 },
      { line: drAt('Screens away', 'Dim lights'), say: 'Anchor 5: a <b>wind-down</b> hour — screens away, lights dim, the same short ritual each night.', run: function (a) {
        drView(a, 5, 'wind', 'wb4-r-caf wb4-r-side', 'Anchor 5 · wind-down (' + drHM(22) + '–' + drHM(DR_BED) + ')', [
          li('Phone charging outside the bedroom'), li('Dim lights; read, stretch, shower'), li('The same order each night signals “sleep is coming”')], 'purple');
        card(a, 'wb4-r-side', 'If you can’t sleep', [li('Get up after ~20 min, do something calm in dim light, return when sleepy')]);
        tone(a, 'wb4-r-side', 'gray');
      }, wait: 4200 },
      { line: drAt('Habit stacking', 'If–then plan'), say: 'Make it stick: <b>stack</b> a new habit onto an old one, and write <b>if–then</b> plans for obstacles.', run: function (a) {
        drView(a, 5, null, 'wb4-r-caf wb4-r-side', 'Habit stacking', [
          li('After I <b>pour my morning coffee</b>, I will <b>step outside for 2 minutes</b>.'),
          li('After I <b>close my laptop</b>, I will <b>put on my walking shoes</b>.')], 'blue');
        card(a, 'wb4-r-side', 'If–then plans', [li('If it rains, then I walk the stairs indoors.'), li('If work runs late, then I do a 10-min walk.')]);
        tone(a, 'wb4-r-side', 'amber');
      }, wait: 4400 },
      { line: drAt('Start tiny'), say: '<b>Start tiny</b> and track it for two weeks. ' + DR_DONE + ' of ' + DR_TRACK.length + ' days is a success — consistency beats perfection.', run: function (a) {
        drView(a, 5, null, 'wb4-r-caf wb4-r-trk', 'Start tiny', [
          li('Change <b>one</b> thing at a time'), li('Make it so small it feels too easy: 2 minutes'), li('Grow it once it is automatic')], 'blue');
      }, wait: 4200 },
      { line: drAt('Bad day?'), say: 'Plan a <b>minimum version</b> for bad days. Keeping the chain alive matters more than a perfect day.', run: function (a) {
        drView(a, 5, null, 'wb4-r-caf wb4-r-side wb4-r-moral', 'Minimum version (bad days)', [
          li('Wake at the usual time'), li('5-minute walk outside'), li('Screens off at ' + drHM(22))], 'green');
        card(a, 'wb4-r-side', 'Still struggling?', [li('If sleep or energy stay poor for weeks despite good habits, talk to a doctor.')]);
        tone(a, 'wb4-r-side', 'gray');
      }, wait: 4600 }
    ]
  });

  /* ======================= 3. Supporting a colleague ======================= */
  var soCode = [
    '# Supporting a colleague',
    'You are a supporter, not a therapist',
    '(general education, not medical advice)',
    '',
    '# 1 · Notice',
    'Changes: withdrawn, irritable, tired, missed deadlines',
    '- Notice changes; don’t diagnose',
    '',
    '# 2 · Ask privately',
    'Pick a quiet time and place',
    '“I’ve noticed … How are you doing?”',
    'Ask twice: “How are you, really?”',
    '',
    '# 3 · Listen',
    '- Listen more than you talk',
    '- Reflect back; don’t rush to fix',
    '✗ “Just think positive” · “I know exactly how you feel”',
    '',
    '# 4 · Signpost to professional help',
    'Doctor · EAP counselling · HR or occupational health',
    '- Offer to help with the first step',
    '',
    '# 5 · Urgent risk?',
    'If someone may harm themselves: stay with them',
    'Call local emergency services or a crisis line',
    'Asking directly about suicide does not plant the idea',
    '',
    '# 6 · Follow up and look after yourself',
    '- Check in again in a few days',
    '- Keep it private; share only to keep someone safe',
    '- Get support for yourself too'
  ];
  var soAt = finder(soCode);
  var SO_SIGNS = [['withdrawn', 'skips team lunch'], ['irritable', 'snaps in meetings'], ['tired', 'looks exhausted'], ['missed deadlines', '2 this month']];
  /* talk time in a 10-minute conversation (minutes) */
  var SO_TALK = { ana: 2, leo: 8 };
  var SO_PCT = Math.round(100 * SO_TALK.leo / (SO_TALK.ana + SO_TALK.leo));
  if (SO_PCT !== 80) throw new Error('supporting-others: talk data');
  /* support ladder, everyday → urgent */
  var SO_LADDER = [
    ['Friends, family, colleagues', 'someone to talk to', 'green'],
    ['Manager / HR', 'workload changes, time off, adjustments', 'blue'],
    ['EAP counselling', 'free and confidential at many employers', 'purple'],
    ['Doctor', 'when low mood, anxiety or poor sleep last weeks', 'amber'],
    ['Emergency services / crisis line', 'if someone is at risk right now', 'red']
  ];
  if (SO_LADDER.length !== 5 || SO_LADDER[SO_LADDER.length - 1][2] !== 'red') throw new Error('supporting-others: ladder data');
  var SO_DONT = ['“Just think positive.”', '“I know exactly how you feel.”', '“You should just take a holiday.”', '“Others have it worse.”'];
  var SO_ALL = ['wb4-s-strip', 'wb4-s-ana', 'wb4-s-leo', 'wb4-s-ba', 'wb4-s-bl', 'wb4-s-mid', 'wb4-s-talk', 'wb4-s-dont', 'wb4-s-lad', 'wb4-s-off',
    'wb4-s-urg', 'wb4-s-urs', 'wb4-s-note', 'wb4-s-fol', 'wb4-s-self', 'wb4-s-room', 'wb4-s-moral']
    .concat(ids('wb4-s-sg', SO_SIGNS.length));
  var SO_PEOPLE = 'wb4-s-strip wb4-s-ana wb4-s-leo';
  var soPeople = function (a, head, ana, leo) {
    a.text('wb4-s-strip', head);
    mood(a, 'wb4-s-ana', ana); mood(a, 'wb4-s-leo', leo);
  };
  var soLadder = function (a, hi) {
    SO_LADDER.forEach(function (r, k) { a.rm('wb4-s-l' + k, 'wb4-on'); if (hi.indexOf(k) >= 0) a.add('wb4-s-l' + k, 'wb4-on'); });
  };
  S.push({
    level: 'pro', id: 'supporting-others', title: 'Supporting a Colleague', pillar: 'Care', file: 'supporting-a-colleague.md',
    tag: 'Notice, ask, <b>listen</b> — then <b>signpost to professional help</b>. You support; you don’t diagnose or treat.',
    code: soCode.join('\n'),
    html: strip('wb4-s-strip', 150, 14, 460, 'green') +
      I('wb4-s-room', 270, 300, 'a quiet room · or a walk outside', { w: 260, cls: 'wb4-tag gray hidden' }) +
      fig('wb4-s-ana', 120, 258, 'Ana', 'you', 'blue') +
      fig('wb4-s-leo', 616, 258, 'Leo', 'colleague', 'purple') +
      bub('wb4-s-ba', 96, 140, 300, 'bl', 'blue') +
      bub('wb4-s-bl', 404, 140, 300, 'br', 'purple') +
      SO_SIGNS.map(function (s, k) {
        return I('wb4-s-sg' + k, 430 + (k % 2) * 172, 72 + Math.floor(k / 2) * 58, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 160, cls: 'wb4-sign amber hidden' });
      }).join('') +
      I('wb4-s-mid', 270, 160, '', { w: 260, cls: 'card gray wb4-big hidden' }) +
      I('wb4-s-talk', 200, 62, '<div class="wb4-cap">who talks · 10-minute chat</div><div class="wb4-split"><i class="blue" style="width:' + (100 - SO_PCT) + '%">Ana ' + SO_TALK.ana + ' min</i>' +
        '<i class="purple" style="width:' + SO_PCT + '%">Leo ' + SO_TALK.leo + ' min · ' + SO_PCT + '%</i></div>', { w: 400, cls: 'wb4-talk hidden' }) +
      I('wb4-s-dont', 260, 64, '<div class="hd">Avoid</div>' + SO_DONT.map(function (d) { return li('✗ ' + d, 'wb4-no'); }).join(''), { w: 280, cls: 'card red hidden' }) +
      I('wb4-s-lad', 40, 56, '<div class="hd">Support ladder · everyday → urgent</div>' + SO_LADDER.map(function (r, k) {
        return '<div id="wb4-s-l' + k + '" class="wb4-rung ' + r[2] + '"><b>' + r[0] + '</b><small>' + r[1] + '</small></div>';
      }).join(''), { w: 420, cls: 'card gray hidden' }) +
      I('wb4-s-off', 490, 56, '', { w: 280, cls: 'card blue wb4-big hidden' }) +
      I('wb4-s-urg', 30, 56, '', { w: 450, cls: 'card red wb4-big hidden' }) +
      I('wb4-s-urs', 500, 56, '', { w: 270, cls: 'card gray wb4-big hidden' }) +
      I('wb4-s-note', 60, 340, 'If you are struggling yourself, reach out to someone you trust or a professional too.', { w: 680, cls: 'wb4-tag purple hidden' }) +
      I('wb4-s-fol', 40, 64, '', { w: 340, cls: 'card green wb4-big hidden' }) +
      I('wb4-s-self', 420, 64, '', { w: 340, cls: 'card purple wb4-big hidden' }) +
      moral('wb4-s-moral', 'Notice, ask, listen — and point to professional help. You don’t have to fix it alone'),
    steps: [
      { line: soAt('You are a supporter', '(general'), say: 'You can make a real difference for a struggling colleague — as a <b>supporter</b>, not a therapist.', run: function (a) {
        soPeople(a, '<b>Your role</b> · notice, ask, listen, signpost', null, null);
        card(a, 'wb4-s-mid', 'You don’t need to', [li('diagnose anything'), li('have all the answers'), li('solve their problems')]);
        tone(a, 'wb4-s-mid', 'gray');
        paint(a, SO_ALL, SO_PEOPLE + ' wb4-s-mid');
      }, wait: 3800 },
      { line: soAt('Changes:', '- Notice changes'), say: '<b>Notice changes</b> over time — quieter, irritable, tired, missing deadlines. Notice; don’t diagnose.', run: function (a) {
        soPeople(a, '<b>1 · Notice</b> · what has changed in the last few weeks?', null, 'sad');
        a.text('wb4-s-ba', '<i>(thinking)</i> Leo has seemed different lately. I won’t guess why — I’ll ask.');
        paint(a, SO_ALL, SO_PEOPLE + ' wb4-s-ba ' + ids('wb4-s-sg', SO_SIGNS.length).join(' '));
      }, wait: 4200 },
      { line: soAt('Pick a quiet', '“I’ve noticed'), say: 'Choose a <b>private</b> moment. Start with what you noticed, then ask an open question.', run: function (a) {
        soPeople(a, '<b>2 · Ask privately</b> · start with what you noticed', null, 'sad');
        a.text('wb4-s-ba', '“I’ve noticed you seem quieter lately. How are you doing?”');
        a.text('wb4-s-bl', '“I’m fine, just busy.”');
        paint(a, SO_ALL, SO_PEOPLE + ' wb4-s-ba wb4-s-bl wb4-s-room');
      }, wait: 4000 },
      { line: soAt('Ask twice'), say: 'People often say “fine” first. <b>Ask twice</b>, gently — it shows you really want to know.', run: function (a) {
        soPeople(a, '<b>2 · Ask twice</b> · give them a second chance to answer', null, 'sad');
        a.text('wb4-s-ba', '“Are you sure? How are you, <b>really</b>? No pressure.”');
        a.text('wb4-s-bl', '“Honestly… it’s been hard. I can’t sleep and work feels like too much.”');
        paint(a, SO_ALL, SO_PEOPLE + ' wb4-s-ba wb4-s-bl wb4-s-room');
      }, wait: 4200 },
      { line: soAt('- Listen more', '- Reflect back'), say: '<b>Listen</b> more than you talk — here Leo talks ' + SO_PCT + '% of the time. Reflect back what you hear.', run: function (a) {
        soPeople(a, '<b>3 · Listen</b> · reflect back, don’t rush to fix', null, null);
        a.text('wb4-s-ba', '“It sounds like you’ve been carrying a lot on your own. Thank you for telling me.”');
        a.text('wb4-s-bl', '“Yes… it helps to say it out loud.”');
        paint(a, SO_ALL, SO_PEOPLE + ' wb4-s-ba wb4-s-bl wb4-s-talk');
      }, wait: 4400 },
      { line: soAt('✗ “Just think'), say: 'Avoid quick fixes, comparisons and “I know exactly how you feel”. They can make people stop talking.', run: function (a) {
        soPeople(a, '<b>3 · Listen</b> · what not to say', null, 'sad');
        paint(a, SO_ALL, SO_PEOPLE + ' wb4-s-dont');
      }, wait: 4000 },
      { line: soAt('Doctor · EAP', '- Offer to help'), say: '<b>Signpost to professional help</b>: a doctor, EAP counselling, HR. Offer to help with the first step.', run: function (a) {
        soLadder(a, [1, 2, 3]);
        card(a, 'wb4-s-off', 'Ana offers', [
          li('“Would it help to talk to someone trained for this? Our EAP is free and confidential.”'),
          li('“If sleep has been bad for weeks, a doctor can help too.”'),
          li('“Want me to find the number with you now?”')]);
        paint(a, SO_ALL, 'wb4-s-lad wb4-s-off');
      }, wait: 4600 },
      { line: soAt('If someone may harm', 'Call local', 'Asking directly'), say: 'If someone may be at <b>risk of harming themselves</b>: ask directly, stay with them, and get urgent help now.', run: function (a) {
        soLadder(a, [4]);
        card(a, 'wb4-s-urg', 'If you think someone is at risk right now', [
          li('<b>Ask directly</b>: “Are you thinking about suicide?” Asking does not put the idea in their head.'),
          li('<b>Stay with them</b> or make sure someone else is with them.'),
          li('<b>Call local emergency services</b> or a crisis line, or go with them to an emergency department.')]);
        card(a, 'wb4-s-urs', 'Know before you need it', [
          li('Your local emergency number'), li('A crisis line in your country'), li('Your company’s EAP and first-aid contacts')]);
        paint(a, SO_ALL, 'wb4-s-urg wb4-s-urs wb4-s-note');
      }, wait: 5000 },
      { line: soAt('- Check in again', '- Keep it private', '- Get support for'), say: '<b>Follow up</b> in a few days, keep it private, and look after <b>yourself</b> too.', run: function (a) {
        card(a, 'wb4-s-fol', 'Follow up', [
          li('A short message in a few days: “Thinking of you — how are things?”'),
          li('Keep it private; share only to keep someone safe'),
          li('Keep treating them normally')]);
        card(a, 'wb4-s-self', 'Look after yourself', [
          li('Supporting someone can be heavy'), li('Talk to your own support or the EAP'), li('You are not responsible for fixing it alone')]);
        paint(a, SO_ALL, 'wb4-s-fol wb4-s-self wb4-s-moral');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'wellbeing-at-work': {
      facts: [
        ['Job demands–resources', 'a model (Bakker & Demerouti) where demands drain energy and resources (control, support, feedback, growth) build it and buffer strain'],
        ['Demand–control–support', 'Karasek’s model, later extended by Johnson & Hall: high demands with low control is the riskiest mix; social support softens it'],
        ['Recovery experiences', 'Sonnentag & Fritz: psychological detachment, relaxation, mastery and control; all are linked to better next-day energy'],
        ['Micro-breaks', 'short breaks of a few minutes can help with energy and fatigue, especially away from the screen'],
        ['EAP', 'an Employee Assistance Programme: confidential counselling and advice paid for by many employers']
      ],
      pitfalls: [
        'Treating wellbeing as perks (apps, snacks) while workload and unclear priorities stay the same.',
        'Answering every message in the evening — you never get to detach.',
        'Waiting until you are exhausted before raising workload.',
        'Assuming everyone recovers the same way; ask people what helps them.'
      ],
      uses: [
        'List your own top demands and resources; pick one resource to increase this month (for example more control over your schedule).',
        'Agree team focus hours and a “no reply expected after 18:00” norm.',
        'Bring a workload conversation to your 1:1 with facts and one request.'
      ],
      interview: [
        { q: 'How would you improve wellbeing on a stretched team without adding headcount?', a: 'Clarify priorities and drop low-value work, give people more control over how and when they work, protect focus time, build in recovery, check in honestly in 1:1s, and point to the EAP.' },
        { q: 'What makes high demands harmful?', a: 'Mostly when they come with low control and little support, and without time to recover. The same demands with control, support and recovery are often manageable.' }
      ]
    },

    'daily-routine': {
      facts: [
        ['Anchors', 'a few fixed points (wake time, meals, movement, wind-down) make the rest of the day easier to organise'],
        ['Sleep', 'most adults need about 7–9 hours; a regular wake time helps keep the body clock stable'],
        ['Activity', 'WHO guidelines: adults should aim for at least 150–300 minutes of moderate activity a week, plus muscle strengthening on 2 days'],
        ['Caffeine', 'its effects can last many hours; a common rule of thumb is no caffeine in the last ~8 hours before bed'],
        ['Implementation intentions', 'Gollwitzer’s “if–then” plans make it more likely you follow through on a goal']
      ],
      pitfalls: [
        'Changing everything at once on a Monday — and dropping it all by Friday.',
        'A routine so rigid that one late meeting breaks it.',
        'Long weekend lie-ins that shift your body clock.',
        'Judging yourself for missed days instead of restarting the next day.'
      ],
      uses: [
        'Choose your wake time and wind-down start; put both in your calendar.',
        'Write one habit-stack sentence and one if–then plan for your biggest obstacle.',
        'Track one tiny habit for two weeks with ✓ marks, then review.'
      ],
      interview: [
        { q: 'How would you build a new habit that sticks?', a: 'Start tiny, attach it to an existing habit (habit stacking), plan for obstacles with if–then plans, track it, and keep a minimum version for bad days.' },
        { q: 'Why keep the same wake time at weekends?', a: 'It keeps the body clock steady; big shifts act like mini jet lag and make Monday harder.' }
      ]
    },

    'supporting-others': {
      facts: [
        ['ALGEE', 'the Mental Health First Aid action plan: approach and assess, listen without judgement, give support and information, encourage professional help, encourage other support'],
        ['Asking about suicide', 'research suggests asking directly does not increase risk and can open the door to help'],
        ['Signposting', 'pointing people to trained help: a doctor, EAP counselling, HR or occupational health, helplines'],
        ['Confidentiality', 'keep what you hear private, except when sharing is needed to keep someone safe'],
        ['Training', 'many workplaces offer mental-health first-aid training — a good next step if colleagues often come to you']
      ],
      pitfalls: [
        'Trying to diagnose or play therapist.',
        'Promising to keep everything secret, even if someone is at risk.',
        'Giving advice before you have listened.',
        'Forgetting to follow up — or to look after yourself.'
      ],
      uses: [
        'A colleague seems withdrawn for weeks: a private, open check-in.',
        'Someone shares they are struggling: listen, then offer EAP or a doctor and help with the first step.',
        'Know your local emergency number, a crisis line and your EAP before you ever need them.'
      ],
      interview: [
        { q: 'A teammate tells you they feel overwhelmed. What do you do?', a: 'Thank them, listen and reflect back, ask what would help, adjust workload if I can, and suggest professional support such as the EAP or a doctor — then follow up in a few days.' },
        { q: 'When should you get urgent help?', a: 'If someone may harm themselves or is in immediate danger: stay with them and contact local emergency services or a crisis line right away.' }
      ]
    }
  });
})();
