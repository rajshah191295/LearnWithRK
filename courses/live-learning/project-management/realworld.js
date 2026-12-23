/* Project Management track — Real world lessons (level 'pro'): rescuing a late project, kicking off a fixed-price
 * project, closing a project well. Builder B.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the note
 * line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a deep link
 * or fast-forward lands on the same picture as live playback. Numbers come from fixed data with throw checks.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: realworld.css (every class and id prefixed pmg-b-); generic pmg-b- panel/list/table classes live in advanced.css. */
(function () {
  'use strict';
  var I = LL.item;

  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('project-management realworld: note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var words = function (s) { return String(s).split(/\s+/).filter(Boolean); };
  var paint = function (a, all, on) {
    var keep = {};
    words(on).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (words(on).length) a.show(words(on));
  };
  var lit = function (a, all, on) {
    a.rm(all, 'pmg-b-on');
    if (words(on).length) a.add(words(on), 'pmg-b-on');
  };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var li = function (html, cls) { return '<div class="pmg-b-li ' + (cls || '') + '">' + html + '</div>'; };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var cap = function (t) { return '<div class="pmg-b-cap">' + t + '</div>'; };
  var kv = function (k, v, cls) { return '<div class="pmg-b-kv ' + (cls || '') + '"><span>' + k + '</span><b>' + v + '</b></div>'; };
  var sgn = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="pmg-b-fsvg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pmg-b-fbd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="pmg-b-fhd" cx="32" cy="20" r="14"/>' +
    '<circle class="pmg-b-feye" cx="27" cy="18.5" r="1.8"/><circle class="pmg-b-feye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pmg-b-fmo pmg-b-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="pmg-b-fmo pmg-b-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pmg-b-fmo pmg-b-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, t) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'pmg-b-fig ' + (t || 'gray') + ' hidden' });
  };
  var mood = function (a, ids, m) { a.rm(ids, 'pmg-b-hap pmg-b-sad'); if (m) a.add(ids, 'pmg-b-' + m); };
  var bub = function (id, x, y, w, tail, t) { return I(id, x, y, '', { w: w, cls: 'pmg-b-bub pmg-b-' + tail + ' ' + (t || 'gray') + ' hidden' }); };
  /* a checklist with ticks up to `done` and the current item highlighted */
  var checklist = function (title, items, done, cur) {
    return hd(title) + items.map(function (t, k) {
      return '<div class="pmg-b-ck' + (k < done ? ' pmg-b-ckd' : '') + (k === cur ? ' pmg-b-ckc' : '') + '"><i>' + (k < done ? '✓' : k + 1) + '</i><span>' + t + '</span></div>';
    }).join('');
  };

  var S = [];

  /* ======================= 1. Case: rescuing a late project ======================= */
  var rsCode = [
    '# Case: rescuing a late project',
    'Kumo Logistics · warehouse app, week 8/12',
    'Status said green for six weeks',
    '',
    '# 1 Stop and get the facts',
    '- Re-estimate remaining work with the team',
    '- Compare it with real capacity',
    '',
    '# 2 Find causes, not culprits',
    '',
    '# 3 Lay out the options',
    'Cut scope · move the date · add people',
    'Fast-track · overtime (short bursts only)',
    'Adding people late often slows things down',
    '',
    '# 4 Triage scope: must / should / could',
    '',
    '# 5 Agree a new plan with the sponsor',
    '- Bring options and numbers, not excuses',
    '',
    '# 6 Run the recovery visibly',
    '- Weekly burndown, risks, no surprises',
    '- Protect focus: fewer tasks in progress'
  ];
  var rsAt = finder(rsCode);
  var RS_PEOPLE = 4, RS_WEEKS = 4, RS_OVERHEAD = 0.1;
  var rsGross = RS_PEOPLE * 5 * RS_WEEKS, rsCap = Math.round(rsGross * (1 - RS_OVERHEAD)), rsWeekCap = rsCap / RS_WEEKS;
  /* remaining work in person-days by MoSCoW class */
  var RS_SCOPE = [['Must', 64, 'red', 'scan in · pick list · ship confirm'], ['Should', 34, 'amber', 'returns · stock alerts'], ['Could', 22, 'gray', 'dashboards · dark mode']];
  var rsLeft = sum(RS_SCOPE.map(function (s) { return s[1]; })), rsGap = rsLeft - rsCap;
  var rsR2Weeks = Math.ceil(RS_SCOPE[1][1] / rsWeekCap);
  var RS_BURN = [64, 50, 34, 17, 0];   /* must-have work left at the end of each recovery week */
  (function () {
    if (rsGross !== 80 || rsCap !== 72 || rsWeekCap !== 18) throw new Error('pg-rescue: capacity');
    if (rsLeft !== 120 || rsGap !== 48 || RS_SCOPE[0][1] > rsCap || rsR2Weeks !== 2) throw new Error('pg-rescue: scope');
    if (RS_BURN[0] !== RS_SCOPE[0][1] || RS_BURN[RS_WEEKS] !== 0) throw new Error('pg-rescue: burndown ends');
    for (var w = 1; w <= RS_WEEKS; w++) if (RS_BURN[w - 1] - RS_BURN[w] > rsWeekCap) throw new Error('pg-rescue: burndown above capacity');
  })();
  var RS_STATUS = ['wk 3', 'wk 4', 'wk 5', 'wk 6', 'wk 7', 'wk 8'];
  var RS_CAUSES = [
    ['Scope', 'Scope grew ~30% through unlogged requests', 'amber'],
    ['People', 'Lead developer moved to another project in week 4', 'red'],
    ['Requirements', 'Scanner flow rules unclear; built twice', 'purple'],
    ['Focus', 'Everyone juggling 4+ tasks at once', 'blue']
  ];
  var RS_OPT = [
    ['Cut scope', 'ship musts on the date', 'less at launch', 'green'],
    ['Move the date', 'fits all work', 'misses peak season', 'amber'],
    ['Add 2 people', 'more hands… later', 'onboarding slows the team now', 'red'],
    ['Fast-track', 'test alongside build', 'rework if build changes', 'amber'],
    ['Overtime', 'a little, for a week or two', 'tired people make bugs', 'amber']
  ];
  /* burndown chart (480 x 330 svg) */
  var BX = function (w) { return 70 + w * 92; }, BY = function (v) { return 290 - v * 3.6; };
  var bpts = function (arr) { return arr.map(function (v, w) { return BX(w) + ',' + BY(v).toFixed(1); }).join(' '); };
  var rsSvg = (function () {
    var g = '';
    [0, 16, 32, 48, 64].forEach(function (v) {
      g += '<line class="pmg-b-gr" x1="70" x2="440" y1="' + BY(v) + '" y2="' + BY(v) + '"/><text class="pmg-b-tx pmg-b-r" x="60" y="' + (BY(v) + 4) + '">' + v + '</text>';
    });
    for (var w = 0; w <= RS_WEEKS; w++) g += '<text class="pmg-b-tx pmg-b-m" x="' + BX(w) + '" y="310">' + (w === 0 ? 'start' : 'wk ' + w) + '</text>';
    g += '<text class="pmg-b-tx" x="12" y="40">person-days left (musts)</text>' +
      '<line class="pmg-b-axl" x1="70" y1="290" x2="440" y2="290"/><line class="pmg-b-axl" x1="70" y1="290" x2="70" y2="50"/>' +
      '<polyline id="pmg-b-r-ideal" class="pmg-b-sv pmg-b-ideal" points="' + bpts([64, 48, 32, 16, 0]) + '"/>' +
      '<polyline id="pmg-b-r-act" class="pmg-b-ln pmg-b-burn" pathLength="1" points="' + bpts(RS_BURN) + '"/>' +
      RS_BURN.map(function (v, w) {
        return '<g id="pmg-b-r-d' + w + '" class="pmg-b-sv"><circle class="pmg-b-dot" cx="' + BX(w) + '" cy="' + BY(v).toFixed(1) + '" r="5"/>' +
          '<text class="pmg-b-tx pmg-b-b" x="' + (BX(w) + 9) + '" y="' + (BY(v) - 8).toFixed(1) + '">' + v + '</text></g>';
      }).join('') +
      '<g class="pmg-b-sv pmg-b-on"><line class="pmg-b-lgl pmg-b-idl" x1="280" x2="302" y1="72" y2="72"/><text class="pmg-b-tx pmg-b-b" x="310" y="76">ideal</text>' +
      '<line class="pmg-b-lgl pmg-b-burnl" x1="280" x2="302" y1="92" y2="92"/><text class="pmg-b-tx pmg-b-b" x="310" y="96">actual</text></g>';
    return '<svg class="pmg-b-svg" viewBox="0 0 480 330" width="480" height="330" aria-hidden="true">' + g + '</svg>';
  })();
  var RS_DOTS = RS_BURN.map(function (v, w) { return 'pmg-b-r-d' + w; });
  var RS_ALL = ['pmg-b-r-main', 'pmg-b-r-side', 'pmg-b-r-chart', 'pmg-b-r-noa', 'pmg-b-r-ines', 'pmg-b-r-bn', 'pmg-b-r-bi', 'pmg-b-r-moral'];
  var RS_TALK = 'pmg-b-r-noa pmg-b-r-ines pmg-b-r-bn pmg-b-r-bi';
  var rsShow = function (a, main, side, items) {
    if (main) a.text('pmg-b-r-main', main);
    if (side) a.text('pmg-b-r-side', side);
    paint(a, RS_ALL, (main ? 'pmg-b-r-main ' : '') + (side ? 'pmg-b-r-side ' : '') + (items || ''));
  };
  var rsTalk = function (a, noa, ines, mn, mi) {
    a.text('pmg-b-r-bn', noa); a.text('pmg-b-r-bi', ines);
    mood(a, 'pmg-b-r-noa', mn); mood(a, 'pmg-b-r-ines', mi);
  };
  var hbar = function (label, v, max, t, note) {
    return '<div class="pmg-b-hb"><span>' + label + '</span><div><i class="' + t + '" style="width:' + (100 * v / max).toFixed(1) + '%">' + v + ' pd</i></div>' + (note ? '<small>' + note + '</small>' : '') + '</div>';
  };
  S.push({
    level: 'pro', id: 'pg-rescue', title: 'Case: Rescuing a Late Project', pillar: 'Case study', file: 'rescue-plan.md',
    tag: 'Week 8 of 12 and far behind: get the <b>facts</b>, find the <b>causes</b>, cut scope on purpose and agree a plan you can keep.',
    code: rsCode.join('\n'),
    html: I('pmg-b-r-main', 16, 56, '', { w: 480, cls: 'card gray pmg-b-main hidden' }) +
      I('pmg-b-r-side', 512, 56, '', { w: 268, cls: 'card gray pmg-b-side hidden' }) +
      I('pmg-b-r-chart', 16, 56, rsSvg, { w: 480, h: 330, cls: 'pmg-b-chart hidden' }) +
      bub('pmg-b-r-bi', 520, 64, 256, 'br', 'purple') +
      bub('pmg-b-r-bn', 520, 172, 256, 'bl', 'blue') +
      fig('pmg-b-r-noa', 548, 284, 'Noa', 'project manager', 'blue') +
      fig('pmg-b-r-ines', 684, 284, 'Ines', 'sponsor', 'purple') +
      moral('pmg-b-r-moral', 'Tell the truth early, cut scope on purpose, protect the team'),
    steps: [
      { line: rsAt('Kumo Logistics', 'Status said green'), say: 'Kumo Logistics’ warehouse app is in <b>week 8 of 12</b>. Every report was green — yet only <b>40%</b> of the scope is done. Noa is asked to take over.', run: function (a) {
        rsTalk(a, 'Give me two days to get the real picture. Then we decide together.', 'Six green reports… and now we might miss the date?', null, 'sad');
        rsShow(a, cap('Weekly status reports') + '<div class="pmg-b-row">' + RS_STATUS.map(function (w) { return '<span class="chip green">' + w + ' · on track</span>'; }).join('') + '</div>' +
          cap('Reality at week 8') + '<div class="pmg-b-mel"><div class="pmg-b-melt"><i style="width:67%"></i><span>time used 67%</span></div>' +
          '<div class="pmg-b-melt pmg-b-red"><i style="width:40%"></i><span>scope done 40%</span></div></div>' +
          li('A <b>watermelon project</b>: green outside, red inside.', 'pmg-b-no'), null, RS_TALK);
      }, wait: 4400 },
      { line: rsAt('# 1 Stop', '- Re-estimate', '- Compare'), say: 'The team re-estimates every remaining item: <b>' + rsLeft + ' person-days</b>. Real capacity for 4 weeks is only <b>' + rsCap + '</b>. The gap is <b>' + rsGap + '</b>.', run: function (a) {
        rsShow(a, cap('Remaining work vs capacity (4 weeks left)') + hbar('work left', rsLeft, rsLeft, 'red', 're-estimated by the people doing it') +
          hbar('capacity', rsCap, rsLeft, 'green', RS_PEOPLE + ' people × 5 d × ' + RS_WEEKS + ' wk = ' + rsGross + ', minus ' + Math.round(RS_OVERHEAD * 100) + '% meetings & support') +
          kv('gap', rsGap + ' person-days', 'red pmg-b-tot'),
          hd('How Noa got the facts') + li('Item by item, with the team') + li('Counted only real capacity') + li('No blame, no promises yet', 'pmg-b-ok'));
      }, wait: 4400 },
      { line: rsAt('# 2 Find causes'), say: 'Look for <b>causes</b>, not culprits. Four stand out — and each one needs its own fix, or the new plan will slip too.', run: function (a) {
        rsShow(a, cap('Why did it slip?') + RS_CAUSES.map(function (c) { return '<div class="pmg-b-cause ' + c[2] + '"><b>' + c[0] + '</b><span>' + c[1] + '</span></div>'; }).join(''),
          hd('Blameless questions') + li('“What made this hard?”') + li('“When did we first know?”') + li('“What would have warned us earlier?”'));
      }, wait: 4200 },
      { line: rsAt('# 3 Lay out', 'Cut scope', 'Fast-track', 'Adding people'), say: 'Lay out <b>every option</b> with its effect and its risk. Adding people this late often <b>slows</b> a team down first (Brooks’s law).', run: function (a) {
        rsShow(a, cap('Options to close a ' + rsGap + '-day gap') + '<table class="pmg-b-tbl"><tr><th>option</th><th>effect</th><th>risk</th></tr>' + RS_OPT.map(function (o) {
          return '<tr class="' + o[3] + '"><td><b>' + o[0] + '</b></td><td>' + o[1] + '</td><td>' + o[2] + '</td></tr>';
        }).join('') + '</table>', hd('Brooks’s law') + li('New people need onboarding from the busiest people.') + li('More people = more coordination.') + li('Usually a mix of options works best.', 'pmg-b-ok'));
      }, wait: 4400 },
      { line: rsAt('# 4 Triage'), say: 'Triage the remaining scope with the client. The <b>musts</b> need ' + RS_SCOPE[0][1] + ' person-days — they fit inside ' + rsCap + ', with ' + (rsCap - RS_SCOPE[0][1]) + ' to spare.', run: function (a) {
        rsShow(a, cap('Remaining scope · MoSCoW') + '<div class="pmg-b-stk">' + RS_SCOPE.map(function (s) {
          return '<i class="' + s[2] + '" style="width:' + (100 * s[1] / rsLeft).toFixed(1) + '%">' + s[0] + ' ' + s[1] + '</i>';
        }).join('') + '<em style="left:' + (100 * rsCap / rsLeft).toFixed(1) + '%">capacity ' + rsCap + '</em></div>' +
          RS_SCOPE.map(function (s) { return kv(s[0], s[3], s[2]); }).join(''),
          hd('MoSCoW') + li('<b>Must</b>: no launch without it') + li('<b>Should</b>: important, can follow soon') + li('<b>Could</b>: nice to have') + li('<b>Won’t</b> (this time): said out loud'));
      }, wait: 4400 },
      { line: rsAt('# 5 Agree', '- Bring options'), say: 'Noa brings Ines <b>options and numbers</b>. They agree: release 1 on the date with the musts, release 2 <b>' + rsR2Weeks + ' weeks</b> later with the shoulds.', run: function (a) {
        rsTalk(a, 'Musts on the date, shoulds ' + rsR2Weeks + ' weeks later, coulds to the backlog. Or move everything 3 weeks.', 'Two releases. Peak season needs scanning, not dashboards.', 'hap', 'hap');
        rsShow(a, cap('The proposal') + kv('Release 1 · on the date', 'musts · ' + RS_SCOPE[0][1] + ' pd', 'green') + kv('Release 2 · +' + rsR2Weeks + ' weeks', 'shoulds · ' + RS_SCOPE[1][1] + ' pd', 'amber') +
          kv('Backlog', 'coulds · ' + RS_SCOPE[2][1] + ' pd', 'gray') + li('Release 2: ' + RS_SCOPE[1][1] + ' pd ÷ ' + rsWeekCap + ' pd per week ≈ ' + rsR2Weeks + ' weeks.') +
          li('Decision recorded, client told the same day.', 'pmg-b-ok'), null, RS_TALK);
      }, wait: 4600 },
      { line: rsAt('# 6 Run', '- Protect focus'), say: 'Re-baseline, then run the recovery in the open: short daily check-ins, a weekly burndown to Ines, and <b>one task per person</b> at a time.', run: function (a) {
        rsShow(a, cap('Recovery rhythm') + kv('Daily', '15-min check-in: blockers first') + kv('Weekly', 'burndown + top risks to Ines') + kv('Always', 'one task per person in progress') +
          kv('Changes', 'every new request → change log') + li('Lead developer back full-time for 4 weeks (agreed with the other project).', 'pmg-b-ok'),
          hd('Fixes for the causes') + li('Scope → change log') + li('People → lead dev returns') + li('Requirements → examples signed off') + li('Focus → WIP limit'));
      }, wait: 4400 },
      { line: rsAt('- Weekly burndown'), say: 'The burndown shows the truth every week. A slow first week, then the team steadies — the musts are done on the date.', run: function (a) {
        rsShow(a, null, hd('Burndown · musts') + RS_BURN.slice(1).map(function (v, w) {
          return kv('week ' + (w + 1), (RS_BURN[w] - v) + ' done · ' + v + ' left', v <= 16 * (RS_WEEKS - w - 1) ? 'green' : 'amber');
        }).join('') + li('Never above ' + rsWeekCap + ' pd a week — no heroics.'), 'pmg-b-r-chart');
        lit(a, ['pmg-b-r-ideal', 'pmg-b-r-act'].concat(RS_DOTS), 'pmg-b-r-ideal pmg-b-r-act ' + RS_DOTS.join(' '));
      }, wait: 4400 },
      { line: rsAt('Status said green', '- Weekly burndown'), say: 'The lesson for next time: green status means nothing without <b>evidence</b>. Watch the early warning signs.', run: function (a) {
        rsShow(a, null, hd('Early warning signs') + li('Status green, but no measure of finished work') + li('“Almost done” for weeks') + li('Key person pulled away') +
          li('Requests done “on the side”') + li('Fix: report earned value or a burndown from week 1', 'pmg-b-ok'), 'pmg-b-r-chart pmg-b-r-moral');
        lit(a, ['pmg-b-r-ideal', 'pmg-b-r-act'].concat(RS_DOTS), 'pmg-b-r-ideal pmg-b-r-act ' + RS_DOTS.join(' '));
      }, wait: 4600 }
    ]
  });

  /* ======================= 2. Case: kicking off a fixed-price project ======================= */
  var koCode = [
    '# Case: kicking off a fixed-price project',
    'Bluebird Systems builds a booking site',
    'for Hoshi Hotels · fixed price 260k',
    'Fixed price: the vendor carries overruns',
    '',
    '# 1 Read the SOW line by line',
    '- Turn vague words into written questions',
    '',
    '# 2 Write down assumptions and exclusions',
    '',
    '# 3 Agree acceptance criteria and sign-off',
    '',
    '# 4 Know the money: cost, reserve, margin',
    '',
    '# 5 Agree the change process on day one',
    '',
    '# 6 Roles, rhythm and escalation',
    '',
    '# 7 Run the kickoff meeting',
    '- Same picture of scope, plan and risks'
  ];
  var koAt = finder(koCode);
  var KO_PD = 400, KO_RATE = 0.5;   /* estimate in person-days, cost per person-day in k */
  var koCost = KO_PD * KO_RATE, koRes = Math.round(koCost * 0.15), koMargin = 30, koPrice = koCost + koRes + koMargin;
  var KO_OVER = 50;   /* what-if overrun, k */
  var koMarginLeft = koMargin - Math.max(0, KO_OVER - koRes);
  var KO_CR = { name: 'Add Korean language', pd: 16 };
  var koCrK = KO_CR.pd * KO_RATE;
  var KO_AGENDA = [['Goals & success measures', 10], ['Scope: in and out', 15], ['Milestones', 15], ['Roles & contacts', 10],
    ['Ways of working: status, changes', 10], ['Top risks', 15], ['Acceptance & sign-off', 10], ['Next steps', 5]];
  var koMin = sum(KO_AGENDA.map(function (r) { return r[1]; }));
  (function () {
    if (koCost !== 200 || koRes !== 30 || koPrice !== 260) throw new Error('pg-kickoff: price build-up');
    if (koMarginLeft !== 10 || koCrK !== 8 || koMin !== 90) throw new Error('pg-kickoff: data');
  })();
  var KO_VAGUE = [['support all browsers', 'Which browsers and versions? Mobile too?'], ['user-friendly booking', 'Who tests it, and what counts as a pass?'],
    ['integrate with existing systems', 'Which systems? Read only or write too?']];
  var KO_ALL = ['pmg-b-k-main', 'pmg-b-k-side', 'pmg-b-k-mika', 'pmg-b-k-tomas', 'pmg-b-k-bm', 'pmg-b-k-bt', 'pmg-b-k-moral'];
  var KO_TALK = 'pmg-b-k-mika pmg-b-k-tomas pmg-b-k-bm pmg-b-k-bt';
  var koShow = function (a, main, side, items) {
    a.text('pmg-b-k-main', main);
    if (side) a.text('pmg-b-k-side', side);
    paint(a, KO_ALL, 'pmg-b-k-main ' + (side ? 'pmg-b-k-side ' : '') + (items || ''));
  };
  var koTalk = function (a, m, t, mm, mt) {
    a.text('pmg-b-k-bm', m); a.text('pmg-b-k-bt', t);
    mood(a, 'pmg-b-k-mika', mm); mood(a, 'pmg-b-k-tomas', mt);
  };
  var sowText = function (mark) {
    var s = '3.2 The site shall <u>support all browsers</u> and offer a <u>user-friendly booking</u> flow. It shall <u>integrate with existing systems</u> and go live in 16 weeks.';
    return '<div class="pmg-b-sow' + (mark ? ' pmg-b-mark' : '') + '"><small>Statement of work · section 3</small>' + s + '</div>';
  };
  var stack = function (parts, total) {
    return '<div class="pmg-b-stk">' + parts.map(function (p) { return '<i class="' + p[2] + '" style="width:' + (100 * p[1] / total).toFixed(1) + '%">' + (p[1] >= 60 ? p[0] + ' ' : '') + p[1] + '</i>'; }).join('') + '</div>' +
      '<div class="pmg-b-row">' + parts.map(function (p) { return '<span class="chip ' + p[2] + '">' + p[0] + ' ' + p[1] + 'k</span>'; }).join('') + '</div>';
  };
  S.push({
    level: 'pro', id: 'pg-kickoff', title: 'Case: Kicking Off a Fixed-Price Project', pillar: 'Case study', file: 'kickoff-plan.md',
    tag: 'The contract is signed. Turn vague scope into <b>written</b> assumptions, criteria and a change process — before the first line of code.',
    code: koCode.join('\n'),
    html: I('pmg-b-k-main', 16, 56, '', { w: 480, cls: 'card gray pmg-b-main hidden' }) +
      I('pmg-b-k-side', 512, 56, '', { w: 268, cls: 'card gray pmg-b-side hidden' }) +
      bub('pmg-b-k-bm', 520, 64, 256, 'br', 'purple') +
      bub('pmg-b-k-bt', 520, 172, 256, 'bl', 'blue') +
      fig('pmg-b-k-tomas', 548, 284, 'Tomás', 'vendor PM', 'blue') +
      fig('pmg-b-k-mika', 684, 284, 'Mika', 'client owner', 'purple') +
      moral('pmg-b-k-moral', 'Write it down at the start — every vague word becomes a fight later'),
    steps: [
      { line: koAt('Bluebird', 'for Hoshi', 'Fixed price:'), say: 'Bluebird Systems won a <b>fixed-price</b> contract: a booking site for Hoshi Hotels for <b>' + koPrice + 'k</b>. If the work grows, Bluebird pays for it.', run: function (a) {
        koTalk(a, 'Great — so we get everything we imagined, for the fixed price?', 'Let’s write down exactly what “everything” is, together.', 'hap', null);
        koShow(a, cap('The deal') + kv('Client', 'Hoshi Hotels') + kv('Vendor', 'Bluebird Systems') + kv('Price', koPrice + 'k, fixed') + kv('Go-live', 'in 16 weeks') +
          li('Fixed price ⇒ <b>scope must be fixed too</b>. Any vagueness is the vendor’s risk.', 'pmg-b-warn') +
          li('Choosing the contract type is covered in Methodologies; this case is about starting one well.'), null, KO_TALK);
      }, wait: 4400 },
      { line: koAt('# 1 Read', '- Turn vague'), say: 'Tomás reads the statement of work <b>line by line</b>. Three phrases could mean almost anything — each becomes a written question.', run: function (a) {
        koShow(a, cap('Read the SOW') + sowText(true) + KO_VAGUE.map(function (v, k) { return '<div class="pmg-b-q"><b>Q' + (k + 1) + '</b><span>“' + v[0] + '” → ' + v[1] + '</span></div>'; }).join(''),
          hd('Clarification log') + KO_VAGUE.map(function (v, k) { return kv('Q' + (k + 1), 'answer due wk 1', 'amber'); }).join('') + li('Answers are agreed in writing and attached to the contract.'));
      }, wait: 4600 },
      { line: koAt('# 2 Write down'), say: 'Write down the <b>assumptions</b> the price depends on and what is <b>excluded</b>. If an assumption breaks, that is a change — not a favour.', run: function (a) {
        koShow(a, cap('Assumptions and exclusions') + '<div class="pmg-b-two"><div class="blue"><b>We assume</b><small>Hoshi sends test data by week 3</small><small>API docs for the room system by week 2</small>' +
          '<small>Max 2 review rounds per design</small><small>Hoshi reviews within 5 working days</small></div>' +
          '<div class="red"><b>Not included</b><small>Moving data from the old site</small><small>Hosting costs</small><small>Writing and translating content</small></div></div>',
          hd('Make them work') + li('Each assumption has an <b>owner</b> and a <b>date</b>.') + li('Track them in the RAID log.') + li('Broken assumption → change request.', 'pmg-b-ok'));
      }, wait: 4600 },
      { line: koAt('# 3 Agree acceptance'), say: 'For each deliverable, agree <b>how</b> it will be accepted: criteria, who signs, and how long the review takes.', run: function (a) {
        koShow(a, cap('Acceptance plan') + '<table class="pmg-b-tbl"><tr><th>deliverable</th><th>accepted when</th><th>signs</th></tr>' +
          '<tr><td><b>Screen designs</b></td><td>all 14 screens approved, ≤ 2 rounds</td><td>Mika</td></tr>' +
          '<tr><td><b>Booking flow</b></td><td>all 40 agreed test cases pass</td><td>Mika</td></tr>' +
          '<tr><td><b>Go-live</b></td><td>UAT passed, 0 critical defects</td><td>Haru (sponsor)</td></tr></table>' +
          li('Review window: 5 working days per deliverable.'),
          hd('Why it matters') + li('“Done” is a fact both sides can check.') + li('Payments can follow sign-offs.') + li('No endless “one more round”.', 'pmg-b-ok'));
      }, wait: 4400 },
      { line: koAt('# 4 Know the money'), say: 'Know the price build-up: <b>' + koCost + 'k</b> cost (' + KO_PD + ' person-days), <b>' + koRes + 'k</b> risk reserve, <b>' + koMargin + 'k</b> margin. A ' + KO_OVER + 'k overrun would leave only ' + koMarginLeft + 'k of margin.', run: function (a) {
        koShow(a, cap('Price build-up') + stack([['cost', koCost, 'blue'], ['reserve', koRes, 'amber'], ['margin', koMargin, 'green']], koPrice) +
          kv('Cost', KO_PD + ' pd × ' + KO_RATE + 'k = ' + koCost + 'k · reserve 15%') +
          cap('What if the work overruns by ' + KO_OVER + 'k?') + stack([['cost', koCost, 'blue'], ['reserve used', koRes, 'amber'], ['overrun', KO_OVER - koRes, 'red'], ['margin', koMarginLeft, 'green']], koPrice),
          hd('Guard the reserve') + li('Track reserve use every week.') + li('Use it for <b>risks</b>, not for unpriced scope.') + li('Scope growth → change request.', 'pmg-b-ok'));
      }, wait: 4800 },
      { line: koAt('# 5 Agree the change'), say: 'Agree the <b>change process</b> on day one, with a rate card. Example: adding Korean takes ' + KO_CR.pd + ' person-days → <b>' + koCrK + 'k</b>, signed before work starts.', run: function (a) {
        koShow(a, cap('Change process (in the contract)') + '<div class="pmg-b-row">' + ['request in writing', 'impact in 3 days', 'price from rate card', 'sponsor signs', 'work starts'].map(function (s, k) {
          return '<span class="chip ' + (k === 3 ? 'purple' : 'blue') + '">' + (k + 1) + ' ' + s + '</span>';
        }).join('') + '</div>' + kv('Example', KO_CR.name) + kv('Effort', KO_CR.pd + ' pd × ' + KO_RATE + 'k') + kv('Price', koCrK + 'k', 'blue pmg-b-tot'),
          hd('Agreed up front') + li('Who may request and approve') + li('Rate card per role') + li('Small items swap within a budget') + li('No work before signature', 'pmg-b-ok'));
      }, wait: 4600 },
      { line: koAt('# 6 Roles'), say: 'Name the people, the meeting <b>rhythm</b> and the <b>escalation</b> path, so a stuck issue reaches the sponsors in days, not weeks.', run: function (a) {
        koShow(a, cap('Who is who') + '<table class="pmg-b-tbl"><tr><th>person</th><th>side</th><th>role</th></tr>' +
          '<tr><td><b>Haru</b></td><td>Hoshi</td><td>sponsor · final sign-off</td></tr><tr><td><b>Mika</b></td><td>Hoshi</td><td>product owner · daily decisions</td></tr>' +
          '<tr><td><b>Tomás</b></td><td>Bluebird</td><td>project manager</td></tr><tr><td><b>Sana</b></td><td>Bluebird</td><td>tech lead</td></tr></table>',
          hd('Rhythm & escalation') + kv('Weekly', 'status · Mon') + kv('Monthly', 'steering · sponsors') + li('Stuck 2 days at Mika ↔ Tomás → sponsors.') + li('Status: RAG + facts, not adjectives.'));
      }, wait: 4400 },
      { line: koAt('# 7 Run', '- Same picture'), say: 'The <b>' + koMin + '-minute</b> kickoff gets both teams to the same picture: goals, scope in and out, plan, roles, risks and how changes work.', run: function (a) {
        koShow(a, cap('Kickoff agenda · ' + koMin + ' min') + KO_AGENDA.map(function (r) { return kv(r[0], r[1] + ' min'); }).join(''),
          hd('Outputs') + li('Shared scope list (in / out)') + li('Top 5 risks with owners') + li('Dates for the first sign-offs') + li('Notes sent the same day', 'pmg-b-ok'));
      }, wait: 4400 },
      { line: koAt('- Same picture', 'Fixed price:'), say: 'Two weeks in, both sides have the same written picture. Surprises later become <b>change requests</b>, not arguments.', run: function (a) {
        koTalk(a, 'Now I know exactly what we get, when, and how to ask for more.', 'And we know what the price covers. Let’s build.', 'hap', 'hap');
        koShow(a, cap('First two weeks · done') + ['SOW questions answered', 'Assumptions & exclusions signed', 'Acceptance plan agreed', 'Reserve & margin tracked',
          'Change process & rate card', 'Roles, rhythm, escalation', 'Kickoff held, notes sent'].map(function (t) { return '<div class="pmg-b-ck pmg-b-ckd"><i>✓</i><span>' + t + '</span></div>'; }).join(''),
          null, KO_TALK + ' pmg-b-k-moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 3. Case: closing a project well ======================= */
  var clCode = [
    '# Case: closing a project well',
    'Hoshi Hotels booking site · live 1 June',
    'Many projects fizzle out instead of closing',
    '',
    '# 1 Get formal acceptance',
    '- Check each deliverable; get the sign-off',
    '',
    '# 2 Hand over to operations',
    '- Runbook, known issues, support contacts',
    '',
    '# 3 Compare plan and actual, honestly',
    '',
    '# 4 Capture lessons the next team can use',
    '- Each lesson: what, why, action, owner',
    '',
    '# 5 Close the admin',
    '- Contracts, invoices, access, archive',
    '',
    '# 6 Release and thank people',
    '',
    '# 7 Check the benefits later',
    '- e.g. 3 months after go-live'
  ];
  var clAt = finder(clCode);
  var CL_STEPS = ['Formal acceptance', 'Handover to operations', 'Plan vs actual', 'Lessons learned', 'Admin closed', 'People released & thanked', 'Benefits review booked'];
  /* plan vs actual (vendor view; cost and reserve continue the kickoff case) */
  var CL = { wkP: 16, wkA: 17, costP: 200, costA: 214, res: 30, featP: 44, featA: 42, crs: 5, crOk: 3, crK: 18 };
  var clCostPct = Math.round(100 * (CL.costA - CL.costP) / CL.costP), clResUsed = CL.costA - CL.costP;
  /* benefits: [measure, baseline, target, at 3 months, unit] */
  var CL_BEN = [['Online share of bookings', 30, 45, 41, '%'], ['Phone calls per day', 120, 96, 100, '']];
  (function () {
    if (clCostPct !== 7 || clResUsed !== 14 || clResUsed > CL.res) throw new Error('pg-closure: cost data');
    if (CL.featP - CL.featA !== 2 || CL.wkA - CL.wkP !== 1) throw new Error('pg-closure: scope/time data');
    if (Math.round(100 * (CL_BEN[1][2] - CL_BEN[1][1]) / CL_BEN[1][1]) !== -20) throw new Error('pg-closure: benefit target');
  })();
  var CL_ALL = ['pmg-b-l-main', 'pmg-b-l-side', 'pmg-b-l-f0', 'pmg-b-l-f1', 'pmg-b-l-f2', 'pmg-b-l-moral'];
  var CL_FIGS = 'pmg-b-l-f0 pmg-b-l-f1 pmg-b-l-f2';
  var clShow = function (a, main, done, cur, items) {
    a.text('pmg-b-l-main', main);
    a.text('pmg-b-l-side', checklist('Closure checklist', CL_STEPS, done, cur));
    paint(a, CL_ALL, 'pmg-b-l-main pmg-b-l-side ' + (items || ''));
    mood(a, CL_FIGS, null);
  };
  var row3 = function (a, b, c, t) { return '<tr class="' + (t || '') + '"><td><b>' + a + '</b></td><td>' + b + '</td><td>' + c + '</td></tr>'; };
  S.push({
    level: 'pro', id: 'pg-closure', title: 'Case: Closing a Project Well', pillar: 'Case study', file: 'closure-report.md',
    tag: 'Don’t let a project fizzle out: get <b>sign-off</b>, hand over cleanly, learn honestly, close the admin and thank people.',
    code: clCode.join('\n'),
    html: I('pmg-b-l-main', 16, 56, '', { w: 480, cls: 'card gray pmg-b-main hidden' }) +
      I('pmg-b-l-side', 512, 56, '', { w: 268, cls: 'card gray pmg-b-side hidden' }) +
      fig('pmg-b-l-f0', 70, 290, 'Sana', 'tech lead', 'blue') +
      fig('pmg-b-l-f1', 220, 290, 'Ken', 'operations', 'green') +
      fig('pmg-b-l-f2', 370, 290, 'Mika', 'client owner', 'purple') +
      moral('pmg-b-l-moral', 'Finish on purpose: accept, hand over, learn, close, thank'),
    steps: [
      { line: clAt('Hoshi Hotels', 'Many projects'), say: 'The Hoshi Hotels site went live on 1 June. Now the risky part: people drift to new work and loose ends stay open for months. Tomás plans a <b>proper close</b>.', run: function (a) {
        clShow(a, cap('Two ways to end') + '<div class="pmg-b-two"><div class="red"><b>Fizzle out</b><small>people leave one by one</small><small>no sign-off; last invoice disputed</small><small>support asks “who knows this?”</small><small>same mistakes next time</small></div>' +
          '<div class="green"><b>Close well</b><small>formal acceptance</small><small>clean handover</small><small>lessons with owners</small><small>admin closed, people thanked</small></div></div>', 0, -1);
      }, wait: 4400 },
      { line: clAt('# 1 Get formal', '- Check each'), say: 'Check every deliverable against its agreed criteria and get the <b>written sign-off</b>. Three minor defects are accepted with fix dates in the warranty period.', run: function (a) {
        clShow(a, cap('Acceptance') + '<table class="pmg-b-tbl"><tr><th>deliverable</th><th>criteria</th><th>status</th></tr>' +
          row3('Screen designs', '14 screens approved', '✓ signed', 'green') + row3('Booking flow', '40 / 40 test cases pass', '✓ signed', 'green') +
          row3('Go-live', 'UAT passed, 0 critical', '✓ signed', 'green') + row3('3 minor defects', 'fix in 30-day warranty', 'dates agreed', 'amber') + '</table>' +
          '<div class="pmg-b-stamp">Accepted · Haru (sponsor) · 5 June</div>', 0, 0);
      }, wait: 4400 },
      { line: clAt('# 2 Hand over', '- Runbook'), say: 'Hand the system to <b>operations</b> with everything they need to run it without calling the project team at midnight.', run: function (a) {
        clShow(a, cap('Handover pack for Ken’s ops team') + ['Runbook: start, stop, restore, common alerts', 'Known issues list (3 minor, with dates)', 'Support contacts & warranty terms',
          'Access and passwords moved to ops vault', 'Two training sessions for front-desk staff', 'Ops ran the runbook once themselves'].map(function (t) {
          return '<div class="pmg-b-ck pmg-b-ckd"><i>✓</i><span>' + t + '</span></div>';
        }).join(''), 1, 1);
      }, wait: 4400 },
      { line: clAt('# 3 Compare'), say: 'Compare plan and actual <b>honestly</b>: one week late, cost +' + clCostPct + '% (inside the reserve), two features moved to phase 2 by change request.', run: function (a) {
        clShow(a, cap('Plan vs actual') + '<table class="pmg-b-tbl"><tr><th>measure</th><th>plan → actual</th><th>why</th></tr>' +
          row3('Schedule', CL.wkP + ' → ' + CL.wkA + ' weeks', 'test data 2 weeks late', 'amber') +
          row3('Cost', CL.costP + 'k → ' + CL.costA + 'k (+' + clCostPct + '%)', 'reserve used: ' + clResUsed + ' of ' + CL.res + 'k', 'amber') +
          row3('Scope', CL.featP + ' → ' + CL.featA + ' features', '2 moved to phase 2 (CR)', 'blue') +
          row3('Changes', CL.crs + ' raised, ' + CL.crOk + ' approved', '+' + CL.crK + 'k billed', 'green') +
          row3('Quality', '0 critical at go-live', '3 minor in warranty', 'green') + '</table>', 2, 2);
      }, wait: 4600 },
      { line: clAt('# 4 Capture', '- Each lesson'), say: 'A lesson only counts if it changes something. Each one gets a <b>cause</b>, an <b>action</b> and an <b>owner</b> — and goes where the next team will look.', run: function (a) {
        clShow(a, cap('Lessons learned (to the company templates)') + '<table class="pmg-b-tbl"><tr><th>what happened</th><th>action</th><th>owner</th></tr>' +
          row3('Test data came 2 weeks late', 'Name a client data owner at kickoff', 'Tomás') +
          row3('“Max 2 review rounds” saved weeks', 'Keep it in the SOW template', 'Sana') +
          row3('Late UAT bugs on booking rules', 'Write rules as examples before build', 'Mika') + '</table>' +
          li('Different from a team retrospective: these go to the <b>organisation</b> — templates, checklists, estimates.'), 3, 3);
      }, wait: 4600 },
      { line: clAt('# 5 Close the admin', '- Contracts'), say: 'Close the <b>admin</b>: final invoice, supplier contracts, project accounts, temporary access, and the document archive.', run: function (a) {
        clShow(a, cap('Admin closure') + ['Final invoice sent after sign-off', 'Test-tool licences cancelled', 'Project cost code closed', 'Temporary accounts and access removed',
          'Documents archived where ops can find them'].map(function (t) { return '<div class="pmg-b-ck pmg-b-ckd"><i>✓</i><span>' + t + '</span></div>'; }).join('') +
          li('Open access and running licences are a security risk and a slow cost leak.', 'pmg-b-warn'), 4, 4);
      }, wait: 4400 },
      { line: clAt('# 6 Release'), say: 'Release people on <b>agreed dates</b>, tell their managers what they did well, and say thank you — specifically.', run: function (a) {
        clShow(a, cap('People') + li('Roll-off dates agreed with each manager') + li('Written feedback for each person’s review') +
          li('“Sana’s test-data workaround saved the launch date.”', 'pmg-b-ok'), 5, 5, CL_FIGS);
        mood(a, CL_FIGS, 'hap');
      }, wait: 4200 },
      { line: clAt('# 7 Check the benefits', '- e.g. 3 months'), say: 'Benefits arrive <b>after</b> go-live. At 3 months, online bookings are up from 30% to 41% — on the way to the 45% target. The sponsor owns this review.', run: function (a) {
        clShow(a, cap('Benefits review · 3 months after go-live') + CL_BEN.map(function (b) {
          var up = b[2] > b[1], hit = up ? b[3] >= b[2] : b[3] <= b[2];
          return '<div class="pmg-b-ben"><b>' + b[0] + '</b><span>before ' + b[1] + b[4] + '</span><span>target ' + b[2] + b[4] + '</span><span class="' + (hit ? 'green' : 'amber') + '">now ' + b[3] + b[4] + '</span></div>';
        }).join('') + li('Owner: Haru (sponsor) — the project has ended, the benefits have not.') + li('Next check at 6 months.'), 6, 6);
      }, wait: 4600 },
      { line: clAt('# Case: closing'), say: 'One page sums it up: what was delivered, plan vs actual, top lessons, and open items with owners. Then the project is <b>closed</b>.', run: function (a) {
        clShow(a, cap('Closure report · one page') + kv('Delivered', CL.featA + ' of ' + CL.featP + ' features, accepted 5 June') + kv('Time · cost', '+' + (CL.wkA - CL.wkP) + ' week · +' + clCostPct + '%') +
          kv('Top lesson', 'name a client data owner') + kv('Open items', '3 minor defects · owner Sana') + kv('Benefits', 'review at 6 months · Haru') +
          li('Status: <b>closed</b>.', 'pmg-b-ok'), 7, -1, 'pmg-b-l-moral');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pg-rescue': {
      facts: [
        ['Watermelon status', 'green on the outside, red inside: reports based on feelings rather than measured progress'],
        ['Re-estimate', 'rebuild the remaining estimate bottom-up with the people doing the work'],
        ['Brooks’s law', 'Fred Brooks: adding people to a late software project tends to make it later, because of onboarding and coordination'],
        ['Crashing / fast-tracking', 'adding resources to critical tasks / overlapping tasks that were planned in sequence; both add cost or risk'],
        ['MoSCoW', 'must, should, could, won’t — a simple way to triage scope with the client'],
        ['Re-baseline', 'once a new plan is approved, it becomes the yardstick; keep the old one for lessons learned']
      ],
      pitfalls: [
        'Promising a new date before you know the facts.',
        'Looking for someone to blame instead of causes to fix.',
        'Long overtime as the plan — it raises defects and burnout.',
        'Cutting testing to “save time”, which moves the problem to after launch.'
      ],
      uses: [
        'Taking over a troubled project from another PM.',
        'A mid-project health check when status and reality disagree.',
        'Preparing options for a steering committee.'
      ],
      interview: [
        { q: 'You join a project that is 8 weeks into 12 and far behind. What do you do first?', a: 'Get the facts: re-estimate the remaining work with the team, compare it with real capacity, and find the causes. Then bring the sponsor options with numbers.' },
        { q: 'The sponsor wants to add five developers. Your view?', a: 'It can help if work splits well and there is time, but late additions usually slow the team first (Brooks’s law). Compare it with cutting or splitting scope.' }
      ]
    },

    'pg-kickoff': {
      facts: [
        ['Fixed price', 'scope and price are fixed; the vendor carries the risk of overruns, so scope must be precise'],
        ['SOW', 'statement of work: what will be delivered, by when, and on what terms'],
        ['Assumptions & exclusions', 'what the price depends on and what is not included — broken assumptions lead to change requests'],
        ['Reserve vs margin', 'a contingency reserve covers known risks; margin is the vendor’s profit — overruns eat the reserve, then the margin'],
        ['Rate card', 'agreed prices per role or per person-day for pricing changes'],
        ['Related lesson', 'Methodologies → Fixed-Price Contracts vs Agile compares contract types; this case is about starting one well']
      ],
      pitfalls: [
        'Starting to build before the vague words in the SOW are clarified.',
        'Keeping assumptions in someone’s head instead of in writing.',
        'Spending the reserve on unpriced extra scope.',
        'No agreed review window, so sign-offs drag on for weeks.'
      ],
      uses: [
        'Any vendor–client project with a fixed price or a fixed budget.',
        'Internal projects with a fixed budget, using the same ideas.',
        'Public-sector or Japanese SI projects, where documents and sign-offs are formal.'
      ],
      interview: [
        { q: 'What do you do in the first two weeks of a fixed-price project?', a: 'Clarify the SOW, write assumptions and exclusions, agree acceptance criteria and the change process, set roles and escalation, and run a kickoff so both sides share one picture.' },
        { q: 'The client says “that was obviously included”. How do you avoid this?', a: 'Clarify vague phrases in writing at the start, list exclusions explicitly, and treat anything outside them through the agreed change process.' }
      ]
    },

    'pg-closure': {
      facts: [
        ['Formal acceptance', 'a written sign-off that deliverables meet the agreed criteria; often triggers the final payment'],
        ['Handover', 'runbook, known issues, contacts, access and training for the team that will run the system'],
        ['Lessons learned', 'findings with cause, action and owner, stored where future projects look (templates, checklists)'],
        ['Administrative closure', 'contracts, invoices, cost codes, licences, accounts and archives closed'],
        ['Benefits review', 'checks months later whether the expected business benefits arrived; usually owned by the sponsor'],
        ['Related lesson', 'Teams → Running Good Retrospectives covers team improvement; closure adds acceptance, handover and admin']
      ],
      pitfalls: [
        'Letting people drift off before sign-off and handover.',
        'A “lessons learned” document that nobody reads or acts on.',
        'Leaving accounts, access and licences open.',
        'Declaring success at go-live without checking the benefits.'
      ],
      uses: [
        'End of a client project or a major release.',
        'Closing a phase before the next one starts.',
        'Stopping a project early: the same steps apply, plus a clear record of why it stopped.'
      ],
      interview: [
        { q: 'What does a good project closure include?', a: 'Formal acceptance, a clean handover to operations, an honest plan-vs-actual, lessons with owners, administrative closure, releasing and thanking people, and a later benefits review.' },
        { q: 'How do you make lessons learned useful?', a: 'Write each as what happened, why, the action and an owner, and put the action into templates or checklists the next project will actually use.' }
      ]
    }
  });
})();
