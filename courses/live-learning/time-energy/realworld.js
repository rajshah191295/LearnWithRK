/* Time & Energy Management track: Real-world lessons (level 'pro').
 * Lessons: a team lead's maker/manager week, overtime and paid leave in Japan, and a launch crunch.
 * Stage is 800 x 450 px; the right panel is a NOTES panel. Steps point at note lines by fixed keys.
 * Every step calls R(a, k), which paints the whole picture for step k (deep links match playback).
 * Every class and id starts with tem4- (CSS: realworld.css). Numbers come from fixed data, checked in code.
 * People, companies and figures are fictional examples. The Japan lesson is general education as of 2026,
 * not legal advice: learners are told to check the official MHLW source. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* F('Saved <b>{0} h</b>', 5): one translatable sentence with numbered slots */
  var F = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function (list) {
        return (list || []).map(function (key) {
          var i = keys.indexOf(key);
          if (i < 0) throw new Error(name + ': note key not found: ' + key);
          return i;
        });
      }
    };
  };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* vis(k, [[from, 'ids'], [from, 'ids', to]]) -> the ids visible at step k */
  var vis = function (k, map) {
    return map.filter(function (m) { return k >= m[0] && (m[2] === undefined || k <= m[2]); }).map(function (m) { return m[1]; }).join(' ');
  };
  var build = function (o) {
    var all = o.ids.split(/\s+/).filter(Boolean);
    var paint = function (a, shown) {
      var on = shown.split(/\s+/).filter(Boolean);
      var off = all.filter(function (x) { return on.indexOf(x) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
    return {
      level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.N.code, html: o.html,
      steps: o.steps.map(function (s, k) {
        return {
          line: o.N.at(s.l), say: s.say, wait: s.w || 3400,
          run: function (a) { o.R(a, k, paint); if (s.fx) s.fx(a); }
        };
      })
    };
  };
  var S = [];

  /* ======================= 10. A Team Lead's Week: Maker vs Manager ======================= */
  (function () {
    var GX = 74, GY = 70, CW = 82, RH = 36;
    var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    var MT = ['1:1 Aki', '1:1 Ben', 'Planning', 'Client', 'Hiring', 'Review', 'Sync', 'Demo', 'Budget', 'Retro'];
    var BEFORE = [[0, 1], [0, 5], [1, 2], [1, 6], [2, 3], [2, 4], [3, 1], [3, 7], [4, 2], [4, 5]];
    var AFTER = [[0, 4], [0, 5], [1, 4], [1, 5], [1, 6], [1, 7], [3, 4], [3, 5], [3, 6], [3, 7]];
    var OFFICE = [0, 6, 2]; /* office hours: Monday 15:00-17:00 */
    var CODE0 = 6, CODE1 = 15; /* Aiko's logged coding hours a week, before and two weeks after */
    var halfFree = function (busy) {
      var n = 0;
      for (var d = 0; d < 5; d++) for (var half = 0; half < 2; half++) {
        var free = true;
        for (var s = half * 4; s < half * 4 + 4; s++) if (busy.some(function (b) { return b[0] === d && b[1] === s; })) free = false;
        if (free) n++;
      }
      return n;
    };
    var officeCells = [[OFFICE[0], OFFICE[1]], [OFFICE[0], OFFICE[1] + 1]];
    var H0 = halfFree(BEFORE), H1 = halfFree(AFTER.concat(officeCells));
    if (MT.length !== 10 || BEFORE.length !== 10 || AFTER.length !== 10 || H0 !== 0 || H1 !== 7) throw new Error('te-maker-manager: data drifted');
    var pos = function (c) { return [GX + c[0] * CW + 2, GY + c[1] * RH + 2]; };
    var head = DAYS.map(function (dn, i) { return I('tem4-m-d' + i, GX + i * CW, GY - 22, dn, { w: CW, cls: 'tem4-dh' }); }).join('');
    var rows = '';
    for (var h = 0; h < 8; h++) rows += I('tem4-m-hr' + h, 22, GY + h * RH + 8, (9 + h) + ':00', { w: 46, cls: 'tem4-hl' });
    var halves = '';
    for (var d = 0; d < 5; d++) for (var hf = 0; hf < 2; hf++) {
      halves += I('tem4-m-h' + d + hf, GX + d * CW + 1, GY + hf * 4 * RH + 1, '', { w: CW - 2, h: 4 * RH - 2, cls: 'tem4-half hidden' });
    }
    var HALF_IDS = []; for (var d2 = 0; d2 < 5; d2++) for (var h2 = 0; h2 < 2; h2++) HALF_IDS.push('tem4-m-h' + d2 + h2);
    var freeHalf = function (busy) {
      return HALF_IDS.filter(function (id) {
        var d = +id.charAt(id.length - 2), hf = +id.charAt(id.length - 1);
        for (var s = hf * 4; s < hf * 4 + 4; s++) if (busy.some(function (b) { return b[0] === d && b[1] === s; })) return false;
        return true;
      });
    };
    var meets = MT.map(function (m, i) { var p = pos(BEFORE[i]); return I('tem4-m-t' + i, p[0], p[1], m, { w: CW - 4, h: RH - 4, cls: 'tem4-blk amber hidden' }); }).join('');
    var op = pos([OFFICE[0], OFFICE[1]]);
    var T_IDS = MT.map(function (m, i) { return 'tem4-m-t' + i; }).join(' ');
    var ids = 'tem4-m-cal tem4-m-off tem4-m-who tem4-m-cnt tem4-m-pg tem4-m-plan tem4-m-ofc tem4-m-norm tem4-m-log tem4-m-moral ' + T_IDS + ' ' + HALF_IDS.join(' ');

    var N = notes('te-maker-manager', [
      ['h', '# A Team Lead’s Week: Maker vs Manager'],
      ['h2', 'Aiko leads 5 engineers at Sakura Systems and still codes'],
      ['', ''],
      ['p', '# The problem'],
      ['p1', '- 10 h of meetings, 30 h “free”, yet 6 h of coding'],
      ['p2', '- One meeting in every half-day breaks it up'],
      ['', ''],
      ['i', '# Maker’s schedule, manager’s schedule'],
      ['i1', '- Managers work in 1-hour slots'],
      ['i2', '- Makers need half-days; one meeting can ruin one'],
      ['i3', '- (an essay by Paul Graham, 2009)'],
      ['', ''],
      ['s', '# Split the week'],
      ['s1', '- Meetings on three manager afternoons'],
      ['s2', '- Office hours for the team’s questions'],
      ['s3', '- Mornings and two afternoons stay maker time'],
      ['', ''],
      ['n', '# Make it a team norm'],
      ['n1', '- Agree it with your manager and team first'],
      ['n2', '- Put it in the shared calendar'],
      ['n3', '- Check after two weeks with the same log']
    ]);

    S.push(build({
      level: 'pro', id: 'te-maker-manager', title: 'A Team Lead’s Week', pillar: 'Case', file: 'maker-manager.md',
      tag: 'A lead who codes and manages: <b>cluster meetings</b> into manager afternoons and win back maker half-days.',
      N: N, ids: ids,
      html:
        I('tem4-m-cal', 14, 16, '<div class="hd">Aiko’s week</div>', { w: 484, h: 368, cls: 'card gray hidden' }) +
        head + rows + halves + meets +
        I('tem4-m-off', op[0], op[1], 'Office hours', { w: CW - 4, h: 2 * RH - 4, cls: 'tem4-blk blue hidden' }) +
        I('tem4-m-who', 516, 16, F('<div class="hd">Aiko · team lead</div><div class="tem4-small">{0} h of meetings, {1} h free on paper.<br>Coding last week: <b>{2} h</b>.</div>', 10, 30, CODE0),
          { w: 268, cls: 'card amber hidden' }) +
        I('tem4-m-cnt', 516, 130, '<div class="hd">Free half-days</div><b class="tem4-big" id="tem4-m-cv"></b><div class="tem4-tiny">a half-day = 9–13 or 13–17 with no meeting</div>',
          { w: 268, cls: 'card purple hidden' }) +
        I('tem4-m-pg', 516, 250, '<div class="hd">Maker vs manager</div><div class="tem4-small">A manager’s day is cut into hours. A maker needs <b>half-days</b>: one meeting in the middle can ruin one.</div>',
          { w: 268, cls: 'card blue hidden' }) +
        I('tem4-m-plan', 516, 250, '<div class="hd">The split</div><div class="tem4-small">Manager afternoons: <b>Mon, Tue, Thu</b>.<br>Maker time: every morning, Wed and Fri afternoons.</div>',
          { w: 268, cls: 'card green hidden' }) +
        I('tem4-m-ofc', 516, 250, '<div class="hd">Office hours</div><div class="tem4-small">Mon 15–17: the team brings questions here instead of pinging all week.</div>',
          { w: 268, cls: 'card blue hidden' }) +
        I('tem4-m-norm', 516, 250, '<div class="hd">Team norm</div><div class="tem4-small">Agreed with her manager and team, and blocked in the shared calendar. Urgent client issues still come first.</div>',
          { w: 268, cls: 'card gray hidden' }) +
        I('tem4-m-log', 516, 250, F('<div class="hd">Two weeks later</div><div class="tem4-small">Same log: coding <b>{0} h → {1} h</b> a week, with the same meetings.</div>', CODE0, CODE1),
          { w: 268, cls: 'card green hidden' }) +
        moral('tem4-m-moral', 'Cluster meetings; protect half-days for making'),
      R: function (a, k, paint) {
        var busy = k >= 4 ? AFTER.concat(k >= 5 ? officeCells : []) : BEFORE;
        var free = k >= 1 ? freeHalf(busy).join(' ') : '';
        paint(a, vis(k, [[0, 'tem4-m-cal ' + T_IDS], [0, 'tem4-m-who', 0], [1, 'tem4-m-cnt'], [2, 'tem4-m-pg', 2], [3, 'tem4-m-plan', 4], [5, 'tem4-m-off'], [5, 'tem4-m-ofc', 5],
          [7, 'tem4-m-norm', 7], [8, 'tem4-m-log'], [9, 'tem4-m-moral']]) + ' ' + free);
        MT.forEach(function (m, i) { var p = pos(k >= 4 ? AFTER[i] : BEFORE[i]); a.move('tem4-m-t' + i, p[0], p[1]); });
        var n = freeHalf(busy).length;
        a.text('tem4-m-cv', F('{0} of 10', n));
        tone(a, 'tem4-m-cnt', n ? 'green' : 'red');
        a.rm(T_IDS, 'tem4-hit'); if (k === 1 || k === 2) a.add(T_IDS, 'tem4-hit');
      },
      steps: [
        { l: ['h', 'h2', 'p', 'p1'], say: F('Aiko leads five engineers and still writes code. She has {0} h of meetings and {1} h “free”, yet coded only <b>{2} h</b> last week.', 10, 30, CODE0), w: 4200 },
        { l: ['p2'], say: F('Look at the shape: there is a meeting in <b>every half-day</b>. Free half-days: {0} of 10.', H0) },
        { l: ['i', 'i1', 'i2', 'i3'], say: 'Paul Graham’s essay names it: managers work in <b>1-hour slots</b>, makers need <b>half-days</b>. One meeting can ruin a maker’s afternoon.', w: 4200 },
        { l: ['s', 's1'], say: 'Aiko is both, so she <b>splits the week</b>: Monday, Tuesday and Thursday afternoons are for managing.' },
        { l: ['s1', 's3'], say: 'She moves the same ten meetings into those afternoons. <b>Nothing is cancelled</b>; it is only grouped.', w: 3600 },
        { l: ['s2'], say: 'Team questions get <b>office hours</b>, Monday 15–17, instead of pings scattered through the week.' },
        { l: ['s3'], say: F('Free half-days: {0} → <b>{1} of 10</b>. That is {2} hours of unbroken maker time.', H0, H1, H1 * 4) },
        { l: ['n', 'n1', 'n2'], say: 'She makes it a <b>team norm</b>: agreed with her manager and the team, and visible in the shared calendar.' },
        { l: ['n3'], say: F('Two weeks later, the same log: coding up from {0} h to <b>{1} h</b> a week, with the same meetings.', CODE0, CODE1) },
        { l: [], say: '<b>Cluster meetings</b>; protect half-days for making.' }
      ]
    }));
  })();

  /* ======================= 11. Overtime and Leave in Japan ======================= */
  (function () {
    var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    var OT = [52, 48, 61, 38, 33, 30];
    var CAP_M = 45, CAP_Y = 360, SPECIAL_MONTHS = 6;
    var OVER = OT.filter(function (h) { return h > CAP_M; }).length;
    var H1 = OT.reduce(function (s, h) { return s + h; }, 0);
    var CAUSES = [['Spec rework', 40], ['Late meetings', 25], ['Client changes', 20], ['Other', 15]];
    var LEAVE_MIN = 5, TAKEN = 1;
    var cs = CAUSES.reduce(function (s, c) { return s + c[1]; }, 0);
    if (OVER !== 3 || H1 !== 262 || cs !== 100 || Math.max.apply(null, OT) !== 61 || (OT[1] + OT[2]) / 2 !== 54.5) throw new Error('te-japan-overtime: data drifted');
    var BX = 50, BW = 56, GAP = 18, BASE = 330, PXH = 3.2;
    var bx = function (i) { return BX + i * (BW + GAP); };
    var bars = MON.map(function (m, i) {
      var h = Math.round(OT[i] * PXH);
      return I('tem4-j-b' + i, bx(i), BASE - h, '<b>' + OT[i] + '</b>', { w: BW, h: h, cls: 'tem4-bar ' + (OT[i] > CAP_M ? 'red' : 'green') + ' hidden' }) +
        I('tem4-j-m' + i, bx(i), BASE + 6, m, { w: BW, cls: 'tem4-ml hidden' });
    }).join('');
    var B1 = [0, 1, 2].map(function (i) { return 'tem4-j-b' + i + ' tem4-j-m' + i; }).join(' ');
    var B2 = [3, 4, 5].map(function (i) { return 'tem4-j-b' + i + ' tem4-j-m' + i; }).join(' ');
    var causeRows = CAUSES.map(function (c, i) {
      return '<div class="tem4-cr"><span>' + c[0] + '</span><div class="tem4-tr"><i style="width:' + c[1] * 2 + '%"></i></div><b>' + c[1] + '%</b></div>';
    }).join('');
    var dots = '';
    for (var dd = 0; dd < LEAVE_MIN; dd++) dots += '<i id="tem4-j-l' + dd + '" class="tem4-dot"></i>';
    var ids = 'tem4-j-frame tem4-j-cap tem4-j-who tem4-j-law tem4-j-sp tem4-j-cause tem4-j-fix tem4-j-leave tem4-j-cult tem4-j-src tem4-j-moral ' + B1 + ' ' + B2;

    var N = notes('te-japan-overtime', [
      ['h', '# Overtime and Leave in Japan'],
      ['h2', 'General education as of 2026, not legal advice'],
      ['', ''],
      ['l', '# The overtime cap'],
      ['l1', '- Overtime needs a labour-management agreement (the 36 Agreement)'],
      ['l2', '- Cap in principle: 45 h a month, 360 h a year'],
      ['l3', '- Special clause: above 45 h in at most 6 months a year'],
      ['l4', '- and under 100 h a month, 80 h average over 2–6 months, 720 h a year'],
      ['l5', '- (Work Style Reform; large firms from April 2019, SMEs from April 2020)'],
      ['', ''],
      ['a', '# Fix the causes, not the symptoms'],
      ['a1', '- Audit where the overtime comes from'],
      ['a2', '- Review specs with the client on day one'],
      ['a3', '- Batch change requests weekly, with an impact estimate'],
      ['', ''],
      ['p', '# Paid leave'],
      ['p1', '- Staff given 10+ days a year must take at least 5'],
      ['p2', '- Plan the days early, e.g. around Obon or year-end'],
      ['', ''],
      ['c', '# Culture'],
      ['c1', '- Leaders leave on time and say so'],
      ['c2', '- Check the official MHLW pages and your company rules']
    ]);

    S.push(build({
      level: 'pro', id: 'te-japan-overtime', title: 'Overtime and Leave in Japan', pillar: 'Japan', file: 'japan-overtime.md',
      tag: 'Japan caps overtime and requires 5 days of paid leave: <b>fix the causes</b> of overtime and plan leave early.',
      N: N, ids: ids,
      html:
        I('tem4-j-frame', 14, 16, '<div class="hd">Ken’s overtime, hours per month</div>', { w: 484, h: 368, cls: 'card gray hidden' }) + bars +
        I('tem4-j-cap', BX - 10, BASE - Math.round(CAP_M * PXH), F('{0} h', CAP_M), { w: 6 * (BW + GAP), cls: 'tem4-capl hidden' }) +
        I('tem4-j-who', 516, 16, '<div class="hd">Ken · engineer</div><div class="tem4-small">Kitsune Systems, a Tokyo IT services firm. Busy client projects since January.</div>',
          { w: 268, cls: 'card amber hidden' }) +
        I('tem4-j-law', 516, 16, F('<div class="hd">The cap in principle</div><div class="tem4-small">Overtime needs a <b>36 Agreement</b>. Then: <b>{0} h</b> a month, <b>{1} h</b> a year.</div>', CAP_M, CAP_Y),
          { w: 268, cls: 'card blue hidden' }) +
        I('tem4-j-sp', 516, 138, F('<div class="hd">Special clause</div><div class="tem4-small">Above {0} h in at most <b>{1} months</b> a year. Ken has used <b>{2}</b> by March.</div>', CAP_M, SPECIAL_MONTHS, OVER),
          { w: 268, cls: 'card red hidden' }) +
        I('tem4-j-cause', 516, 16, '<div class="hd">Where the overtime came from</div>' + causeRows, { w: 268, cls: 'card purple hidden' }) +
        I('tem4-j-fix', 516, 200, '<span class="chip">spec review on day one</span> <span class="chip">no meetings after 17:00</span> <span class="chip">change requests weekly</span>',
          { w: 268, cls: 'tem4-chips hidden' }) +
        I('tem4-j-leave', 516, 16, F('<div class="hd">Paid leave this year</div><div class="tem4-dots">{0}</div><div class="tem4-small">At least {1} days must be taken. Ken has taken {2}; he books {3} more now.</div>', dots, LEAVE_MIN, TAKEN, LEAVE_MIN - TAKEN),
          { w: 268, cls: 'card green hidden' }) +
        I('tem4-j-cult', 516, 200, '<div class="hd">Culture</div><div class="tem4-small">His manager leaves at 18:00 and says so. “お先に失礼します” is easy to say when leaders say it first.</div>',
          { w: 268, cls: 'card blue hidden' }) +
        I('tem4-j-src', 516, 200, '<div class="hd">Check the source</div><div class="tem4-small">General education only. Rules have details and exceptions: read the official MHLW pages and your company rules.</div>',
          { w: 268, cls: 'card gray hidden' }) +
        moral('tem4-j-moral', 'Cut overtime at its cause, and plan your leave early'),
      R: function (a, k, paint) {
        paint(a, vis(k, [[0, 'tem4-j-frame ' + B1], [0, 'tem4-j-who', 0], [1, 'tem4-j-cap'], [1, 'tem4-j-law', 2], [2, 'tem4-j-sp', 2], [3, 'tem4-j-cause', 4], [4, 'tem4-j-fix', 5],
          [5, B2], [6, 'tem4-j-leave'], [7, 'tem4-j-cult', 7], [8, 'tem4-j-src'], [9, 'tem4-j-moral']]));
        for (var i = 0; i < LEAVE_MIN; i++) {
          a.rm('tem4-j-l' + i, 'tem4-took tem4-plan');
          if (i < TAKEN) a.add('tem4-j-l' + i, 'tem4-took'); else if (k >= 6) a.add('tem4-j-l' + i, 'tem4-plan');
        }
        a.rm(B1, 'tem4-glow'); if (k === 2) a.add(B1, 'tem4-glow');
      },
      steps: [
        { l: ['h', 'h2'], say: F('Ken is an engineer at a Tokyo IT services firm. Busy projects push his overtime to {0}, {1} and <b>{2} h</b> a month.', OT[0], OT[1], OT[2]), w: 3800 },
        { l: ['l', 'l1', 'l2'], say: F('Japan’s rule: overtime needs a <b>36 Agreement</b>, and is capped in principle at {0} h a month and {1} h a year.', CAP_M, CAP_Y), w: 4000 },
        { l: ['l3', 'l4', 'l5'], say: F('A special clause allows more, but in at most <b>{0} months</b> a year, with hard upper limits. Ken has used {1} by March.', SPECIAL_MONTHS, OVER), w: 4200 },
        { l: ['a', 'a1'], say: F('Ken and his manager audit the overtime. The biggest cause: <b>spec rework</b>, {0}% of the hours.', CAUSES[0][1]) },
        { l: ['a2', 'a3'], say: 'They fix causes, not symptoms: a <b>spec review on day one</b>, no meetings after 17:00, change requests batched weekly.', w: 3800 },
        { l: ['a1'], say: F('April to June: {0}, {1} and <b>{2} h</b>, all under the {3} h line, with the same projects.', OT[3], OT[4], OT[5], CAP_M) },
        { l: ['p', 'p1', 'p2'], say: F('Leave counts too: staff given 10 or more days a year must take at least <b>{0}</b>. Ken has taken {1}; he books {2} more now.', LEAVE_MIN, TAKEN, LEAVE_MIN - TAKEN), w: 4200 },
        { l: ['c', 'c1'], say: 'Rules work better with culture: when the manager <b>leaves on time</b> and says so, the team can too.' },
        { l: ['c2'], say: 'This is general education. Rules have details and exceptions: <b>check the official MHLW source</b> and your company rules.', w: 3800 },
        { l: [], say: 'Cut overtime <b>at its cause</b>, and plan your leave early.' }
      ]
    }));
  })();

  /* ======================= 12. Launch Crunch Without Burnout ======================= */
  (function () {
    var DEVS = 4, WEEKS = 3, NORMAL = 40, CRUNCH = 50, NEED = 600;
    var CAP = DEVS * WEEKS * NORMAL;
    var REWORK = [0, 10, 20]; /* % of crunch hours lost to rework as people tire (example) */
    var EFF = REWORK.map(function (r) { return DEVS * CRUNCH * (100 - r) / 100; });
    var EFFSUM = EFF.reduce(function (s, x) { return s + x; }, 0);
    var MUST = 340, SHOULD = 80, COULD = 180;
    var PLAN = MUST + SHOULD, BUFH = CAP - PLAN;
    var PULSE_A = [8, 6, 4, 3], PULSE_B = [8, 7, 7, 7]; /* weekly team pulse survey, 1-10 (example) */
    if (CAP !== 480 || NEED - CAP !== 120 || DEVS * CRUNCH * WEEKS !== NEED || EFFSUM !== 540 || MUST + SHOULD + COULD !== NEED || BUFH !== 60)
      throw new Error('te-launch-crunch: data drifted');
    var PX = 0.55;
    var PXB = 0.7;
    var bar = function (id, x, y, h, cls, label, px) { return I(id, x, y, label, { w: Math.round(h * (px || PX)), h: 28, cls: 'tem4-hb ' + cls + ' hidden' }); };
    /* pulse mini charts: svg 150 x 70 */
    var pl = function (vals) { return vals.map(function (v, i) { return (i ? 'L' : 'M') + (10 + i * 43) + ' ' + (64 - v * 6); }).join(' '); };
    var spark = function (id, vals, cls) {
      return '<svg width="150" height="70" viewBox="0 0 150 70" aria-hidden="true"><line class="tem4-base" x1="6" y1="64" x2="146" y2="64"/>' +
        '<path id="' + id + '" class="tem4-sp ' + cls + '" d="' + pl(vals) + '" pathLength="1"/></svg>';
    };
    var AX = 24, BXX = 412, TOPY = 150;
    var aBars = EFF.map(function (e, i) {
      var full = DEVS * CRUNCH;
      return I('tem4-c-a' + i, AX + 10, TOPY + 30 + i * 36, F('Week {0}', i + 1) + ' <b id="tem4-c-av' + i + '"></b>', { w: 110, cls: 'tem4-wl hidden' }) +
        I('tem4-c-af' + i, AX + 120, TOPY + 30 + i * 36, '', { w: Math.round(full * PX * 0.9), h: 24, cls: 'tem4-wk hidden' }) +
        I('tem4-c-ar' + i, AX + 120 + Math.round(e * PX * 0.9), TOPY + 30 + i * 36, '', { w: Math.max(0, Math.round((full - e) * PX * 0.9)), h: 24, cls: 'tem4-rw hidden' });
    }).join('');
    var A_IDS = [0, 1, 2].map(function (i) { return 'tem4-c-a' + i + ' tem4-c-af' + i; }).join(' ');
    var AR_IDS = [1, 2].map(function (i) { return 'tem4-c-ar' + i; }).join(' ') + ' tem4-c-ar0';
    var ids = 'tem4-c-next tem4-c-need tem4-c-cap tem4-c-gap tem4-c-pa tem4-c-pb tem4-c-asum tem4-c-apulse tem4-c-must tem4-c-should tem4-c-buf tem4-c-could tem4-c-bsum tem4-c-call tem4-c-rec tem4-c-bpulse tem4-c-moral ' +
      A_IDS + ' ' + AR_IDS;

    var N = notes('te-launch-crunch', [
      ['h', '# Launch Crunch Without Burnout'],
      ['h2', 'PaperKite launches in 3 weeks; the work does not fit'],
      ['', ''],
      ['g', '# Size the gap'],
      ['g1', '- Need: 600 h of work · Have: 4 people × 40 h × 3 weeks'],
      ['', ''],
      ['a', '# Option A: crunch'],
      ['a1', '- 50-hour weeks fill the gap on paper'],
      ['a2', '- Tired people make mistakes; rework eats the extra hours'],
      ['a3', '- Energy falls week by week; bugs ship with the launch'],
      ['', ''],
      ['b', '# Option B: cut scope (MoSCoW)'],
      ['b1', '- Must have, Should have, Could have, Won’t have (this time)'],
      ['b2', '- Plan Must + Should, keep a buffer'],
      ['b3', '- Could-haves go to the next release'],
      ['', ''],
      ['l', '# Launch week'],
      ['l1', '- An on-call rota: two people per night, not everyone'],
      ['l2', '- A recovery day and a retro after the launch']
    ]);

    S.push(build({
      level: 'pro', id: 'te-launch-crunch', title: 'Launch Crunch Without Burnout', pillar: 'Case', file: 'launch-crunch.md',
      tag: 'When work does not fit the deadline, <b>cut scope, not sleep</b>: crunch hours leak into rework.',
      N: N, ids: ids,
      html:
        bar('tem4-c-need', 150, 24, NEED, 'red', F('need {0} h', NEED)) +
        bar('tem4-c-cap', 150, 60, CAP, 'blue', F('have {0} h', CAP)) +
        I('tem4-c-gap', 150 + Math.round(CAP * PX) + 6, 64, F('gap {0} h', NEED - CAP), { cls: 'tem4-tag red hidden' }) +
        I('tem4-c-pa', AX, TOPY, '<div class="hd">Option A · crunch, 50 h weeks</div>', { w: 370, h: 236, cls: 'card red hidden' }) +
        I('tem4-c-pb', BXX, TOPY, '<div class="hd">Option B · cut scope</div>', { w: 370, h: 236, cls: 'card green hidden' }) +
        aBars +
        I('tem4-c-asum', AX + 10, TOPY + 142, F('Delivered: <b>{0} h</b> of {1} h', EFFSUM, NEED), { w: 200, cls: 'tem4-small hidden' }) +
        I('tem4-c-apulse', AX + 210, TOPY + 132, spark('tem4-c-sa', PULSE_A, 'tem4-red') + '<div class="tem4-tiny">team pulse 8 → 3</div>', { w: 150, cls: 'hidden' }) +
        bar('tem4-c-must', BXX + 12, TOPY + 32, MUST, 'green', F('Must {0} h', MUST), PXB) +
        bar('tem4-c-should', BXX + 12 + Math.round(MUST * PXB), TOPY + 32, SHOULD, 'blue', F('{0} h', SHOULD), PXB) +
        bar('tem4-c-buf', BXX + 12 + Math.round(PLAN * PXB), TOPY + 32, BUFH, 'amber tem4-bufb', '', PXB) +
        bar('tem4-c-could', BXX + 12, TOPY + 72, COULD, 'gray tem4-later', F('Could {0} h', COULD), PXB) +
        I('tem4-c-next', BXX + 18 + Math.round(COULD * PXB), TOPY + 76, '→ next release', { cls: 'tem4-tag gray hidden' }) +
        I('tem4-c-bsum', BXX + 12, TOPY + 112, F('Plan {0} h + buffer {1} h = <b>{2} h</b>, what the team has', PLAN, BUFH, CAP), { w: 340, cls: 'tem4-small hidden' }) +
        I('tem4-c-call', BXX + 12, TOPY + 112, '<span class="chip">on-call: 2 per night</span> <span class="chip">the rest go home</span>', { w: 340, cls: 'tem4-chips hidden' }) +
        I('tem4-c-rec', BXX + 12, TOPY + 112, '<span class="chip green">recovery day</span> <span class="chip">retro on Monday</span>', { w: 340, cls: 'tem4-chips hidden' }) +
        I('tem4-c-bpulse', BXX + 200, TOPY + 150, spark('tem4-c-sb', PULSE_B, 'tem4-green') + '<div class="tem4-tiny">team pulse 8 → 7</div>', { w: 150, cls: 'hidden' }) +
        moral('tem4-c-moral', 'Cut scope, not sleep'),
      R: function (a, k, paint) {
        paint(a, vis(k, [[0, 'tem4-c-need tem4-c-cap tem4-c-gap'], [1, 'tem4-c-pa ' + A_IDS], [2, AR_IDS + ' tem4-c-asum'], [3, 'tem4-c-apulse'], [4, 'tem4-c-pb tem4-c-must'],
          [5, 'tem4-c-should tem4-c-buf'], [5, 'tem4-c-bsum', 6], [6, 'tem4-c-could tem4-c-next'], [7, 'tem4-c-call', 7], [8, 'tem4-c-rec tem4-c-bpulse'], [9, 'tem4-c-moral']]));
        EFF.forEach(function (e, i) { a.text('tem4-c-av' + i, k >= 2 ? e + ' h' : DEVS * CRUNCH + ' h'); });
        a.rm('tem4-c-sa', 'tem4-drawn'); if (k >= 3) a.add('tem4-c-sa', 'tem4-drawn');
        a.rm('tem4-c-sb', 'tem4-drawn'); if (k >= 8) a.add('tem4-c-sb', 'tem4-drawn');
      },
      steps: [
        { l: ['h', 'h2', 'g', 'g1'], say: F('PaperKite launches in {0} weeks. The work left needs <b>{1} h</b>; {2} developers have {3} h. A gap of {4} h.', WEEKS, NEED, DEVS, CAP, NEED - CAP), w: 4000 },
        { l: ['a', 'a1'], say: F('Option A, <b>crunch</b>: {0}-hour weeks. {1} × {0} × {2} = {3} h. On paper, the gap is gone.', CRUNCH, DEVS, WEEKS, NEED), w: 3800 },
        { l: ['a2'], say: F('But tired people make mistakes. Rework eats {0}% of week 2 and {1}% of week 3: only <b>{2} h</b> of real progress.', REWORK[1], REWORK[2], EFFSUM), w: 4000 },
        { l: ['a3'], say: F('The team pulse falls from {0} to <b>{1}</b>, bugs ship with the launch, and the next sprint starts exhausted.', PULSE_A[0], PULSE_A[3]), w: 3800 },
        { l: ['b', 'b1'], say: F('Option B, <b>cut scope</b> with MoSCoW. The must-haves for launch: {0} h.', MUST) },
        { l: ['b2'], say: F('Add the should-haves ({0} h): the plan is {1} h, leaving a <b>{2} h buffer</b> inside the {3} h the team really has.', SHOULD, PLAN, BUFH, CAP), w: 4000 },
        { l: ['b3'], say: F('The could-haves, {0} h, move to the <b>next release</b>. Customers get a smaller launch that works.', COULD) },
        { l: ['l', 'l1'], say: 'Launch week: an <b>on-call rota</b> with two people per night. Everyone else goes home at a normal time.' },
        { l: ['l2'], say: F('After the launch: a <b>recovery day</b> and a retro. The pulse stays at {0}, and the team is ready for the next sprint.', PULSE_B[3]), w: 3800 },
        { l: [], say: '<b>Cut scope</b>, not sleep.' }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'te-maker-manager': {
      facts: [['Maker’s schedule', 'Work that needs long, unbroken stretches: coding, writing, design'],
        ['Manager’s schedule', 'A day cut into 1-hour slots for meetings and decisions'],
        ['Office hours', 'A fixed slot when people can bring questions'],
        ['Meeting clustering', 'Grouping meetings together to leave long free blocks']],
      pitfalls: ['Changing your calendar without telling the team, so people feel shut out.',
        'Letting one “quick” meeting slip into a maker half-day every week.',
        'Judging the change by feel instead of comparing the same log before and after.'],
      uses: ['Engineering leads with “no-meeting” days or mornings.',
        'Teams spread across time zones grouping meetings in their shared overlap hours.'],
      interview: [{ q: 'As a lead, how do you balance hands-on work and managing?', a: 'I split the week: meetings and office hours on set afternoons, focus half-days for hands-on work. I agree it with my team and manager and check the result with a simple time log.' }]
    },
    'te-japan-overtime': {
      facts: [['36 Agreement (サブロク協定)', 'A labour-management agreement required before staff work overtime'],
        ['Overtime cap in principle', '45 h a month and 360 h a year'],
        ['Special clause', 'More overtime in at most 6 months a year, within hard upper limits'],
        ['5 days of paid leave', 'Staff given 10+ days of annual leave must take at least 5 days a year']],
      pitfalls: ['Treating the cap as a target instead of a ceiling.',
        'Cutting recorded hours instead of the work (unrecorded overtime is a serious problem).',
        'Leaving paid leave to the end of the year, when projects make it hard to take.'],
      uses: ['Managers track team overtime monthly and act before the special-clause months run out.',
        'Teams plan leave around Golden Week, Obon and the year-end holidays.'],
      interview: [{ q: 'Your team’s overtime keeps rising. What do you do?', a: 'I audit where it comes from, fix the main causes such as late spec changes, track hours monthly against the limits, and make sure people plan their paid leave. I check the official rules and our company policy for the details.' }]
    },
    'te-launch-crunch': {
      facts: [['Crunch', 'A long stretch of extra hours before a deadline'],
        ['Rework', 'Fixing work that was done wrong the first time'],
        ['MoSCoW', 'Must have, Should have, Could have, Won’t have (this time)'],
        ['On-call rota', 'A schedule of who responds to problems, so not everyone has to']],
      pitfalls: ['Adding hours without checking how much of them turns into rework.',
        'Calling everything a must-have, so there is nothing left to cut.',
        'Crunching with no end date, so it becomes the normal way of working.'],
      uses: ['Release planning: agree the must-haves with the client before the final weeks.',
        'Incident-heavy launches staffed by a rota with recovery time afterwards.'],
      interview: [{ q: 'The deadline cannot move and the work does not fit. What do you do?', a: 'I size the gap, then cut scope with the stakeholders using MoSCoW, keep a buffer, and avoid long crunch, because tired teams create rework. For launch week I use an on-call rota and plan recovery afterwards.' }]
    }
  });
})();
