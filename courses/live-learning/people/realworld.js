/* Managing People track — Real world lessons (level 'pro'): people management applied at work.
 * 1. turning around underperformance, 2. telling a team about a reorg,
 * 3. inheriting a team (a people plan and a time budget), 4. conflict between two teams.
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); a step's `line`
 * lists the 0-indexed notes lines it highlights.
 * Every number on stage is computed from the fixed data next to its lesson, with a check that throws
 * if it drifts. Every step paints its full end state through a view() function, so a deep link or
 * fast-forward lands on the same picture as live playback.
 * All companies and people are fictional. Figures and bubbles reuse track.css (pp-*);
 * everything new is in realworld.css (every class and id prefixed dpp-p-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, idl, t) { a.rm(idl, TONES); if (t) a.add(idl, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var avg = function (xs) { return sum(xs) / xs.length; };
  var median = function (xs) {
    var s = xs.slice().sort(function (p, q) { return p - q; }), m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* show exactly the ids in `on` among the toggleable ids in `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var glowOnly = function (a, all, on) { a.rm(all, 'glow'); if (on.length) a.add(on, 'glow'); };

  /* ---- the track's person figure (track.css pp-fig): head, body, three mouths, tie for managers ---- */
  var FIG = '<svg class="pp-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pp-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="pp-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="pp-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pp-eye" cx="27" cy="18.5" r="1.8"/><circle class="pp-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pp-mo pp-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="pp-mo pp-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pp-mo pp-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small id="' + id + '-r">' + (role || '&nbsp;') + '</small>', { w: 64, cls: 'pp-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'pp-hap pp-sad'); if (m) a.add(id, 'pp-' + m); };
  /* speech bubble (track.css pp-bub); tail: l / r / bl / br / nt (none) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'pp-bub pp-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  /* vertical bar + its value label (label id = id + 'v') */
  var bar = function (id, x, base, w, t) {
    return I(id, x, base, '', { w: w, h: 0, cls: 'dpp-p-bar dpp-p-zero ' + (t || 'blue') }) +
      I(id + 'v', x - 8, base - 18, '', { w: w + 16, cls: 'dpp-p-bv hidden' });
  };
  var setBar = function (a, id, x, base, px, txt, t) {
    a.css(id, 'height', px + 'px'); a.css(id, 'top', (base - px) + 'px');
    if (px) a.rm(id, 'dpp-p-zero'); else a.add(id, 'dpp-p-zero');
    tone(a, id + ' ' + id + 'v', t);
    a.move(id + 'v', x - 8, base - px - 18);
    a.text(id + 'v', px ? txt : '');
    if (px) a.show(id + 'v'); else a.hide(id + 'v');
  };
  /* dashed horizontal reference line with its label to the right */
  var hline = function (id, x, y, w, label, t) {
    return I(id, x, y, '<span class="dpp-p-hll">' + label + '</span>', { w: w, h: 0, cls: 'dpp-p-hl ' + t + ' hidden' });
  };
  /* a labelled meter row: label · track · value (ids id-b, id-v) */
  var mrow = function (id, label, t) {
    return '<div class="dpp-p-mr ' + (t || 'gray') + '" id="' + id + '"><i>' + label + '</i><span class="dpp-p-tr"><i id="' + id + '-b"></i></span><b id="' + id + '-v">–</b></div>';
  };
  var setRow = function (a, id, pct, label) { a.css(id + '-b', 'width', Math.max(0, Math.min(100, pct)) + '%'); a.text(id + '-v', label); };

  var S = [];

  /* ======================= 1. Case: turning around underperformance ======================= */
  var UP = {
    team: [26, 29, 30, 32, 35],                            /* colleagues' weekly averages */
    om: [31, 29, 30, 19, 17, 16, 20, 23, 25, 27, 28, 29],  /* Omar, tickets resolved in weeks 1..12 */
    share: 0.85, planFrom: 6, due: 9                       /* plan starts in week 7; target due in week 10 */
  };
  var UP_MED = median(UP.team);
  var UP_BEF = Math.round(avg(UP.om.slice(0, 3)));
  var UP_AFT = Math.round(avg(UP.om.slice(3, 6)));
  var UP_DROP = Math.round(100 * (1 - avg(UP.om.slice(3, 6)) / avg(UP.om.slice(0, 3))));
  var UP_TGT = Math.ceil(UP.share * UP_MED);
  var UP_HIT = -1;
  UP.om.forEach(function (v, k) { if (UP_HIT < 0 && k >= UP.planFrom && v >= UP_TGT) UP_HIT = k; });
  if (UP_MED !== 30 || UP_BEF !== 30 || UP_AFT !== 17 || UP_DROP !== 42 || UP_TGT !== 26 || UP_HIT !== UP.due ||
      UP.om[UP_HIT] !== 27 || UP.om.slice(UP.planFrom, UP_HIT).join() !== '20,23,25' || UP.om.slice(10).join() !== '28,29') throw new Error('pp-underperformer: data');

  var UPB = 246, UPS = 5;                                  /* chart baseline y, px per ticket */
  var upX = function (k) { return 40 + k * 31; };
  var UP_DX = [
    ['Can’t', 'skill or knowledge'],
    ['Won’t', 'motivation or fit'],
    ['Blocked', 'tools, process, load']
  ];
  /* diagnosis after the talk: [status text, tone] */
  var UP_DXR = [['yes · billing is new', 'amber'], ['no · asks for help', 'gray'], ['yes · never trained', 'amber']];
  var UP_PLAN = [
    'Target: ' + UP_TGT + ' a week by week ' + (UP.due + 1),
    'Billing training + pairing, 2 h a week',
    'Check-in every Friday, 15 min'
  ];
  var UP_SAY = [
    ['“Since week 4 you resolve about 17 a week, not 30. What changed?”', ''],
    ['“Since week 4 you resolve about 17 a week, not 30. What changed?”', '“Since I moved to billing, I guess a lot. I was never trained.”'],
    ['“Let’s aim for 26 a week by week 10, with training and pairing.”', '“That would really help. Thank you.”']
  ];
  var UP_ALL = ['dpp-p-u-ch', 'dpp-p-u-reg', 'dpp-p-u-med', 'dpp-p-u-tgt', 'dpp-p-u-facts', 'dpp-p-u-dx', 'dpp-p-u-plan',
    'dpp-p-u-nad', 'dpp-p-u-om', 'dpp-p-u-sn', 'dpp-p-u-so', 'dpp-p-u-f0', 'dpp-p-u-f1', 'dpp-p-u-res', 'dpp-p-u-m'];
  /* s: { wk: weeks shown, red: mark weeks 4-6, facts, dx: -1 | 0 | 1, plan, closed, talk: index into UP_SAY, fork, res, moral } */
  var upView = function (a, s) {
    var on = ['dpp-p-u-ch', 'dpp-p-u-med'];
    if (s.facts && !s.plan) on.push('dpp-p-u-facts');
    if (s.dx >= 0) on.push('dpp-p-u-dx');
    if (s.plan) on.push('dpp-p-u-plan', 'dpp-p-u-tgt', 'dpp-p-u-reg');
    if (s.talk >= 0 || s.fork) on.push('dpp-p-u-nad', 'dpp-p-u-om');
    if (s.talk >= 0) { on.push('dpp-p-u-sn'); if (s.talk > 0) on.push('dpp-p-u-so'); }
    if (s.fork) on.push('dpp-p-u-f0', 'dpp-p-u-f1');
    if (s.res) on.push('dpp-p-u-res');
    if (s.moral) on.push('dpp-p-u-m');
    paint(a, UP_ALL, on);
    UP.om.forEach(function (v, k) {
      var t = k < 3 ? 'blue' : k < UP.planFrom ? (s.red ? 'red' : 'blue') : v >= UP_TGT ? 'green' : 'amber';
      setBar(a, 'dpp-p-u-w' + k, upX(k), UPB, k < s.wk ? v * UPS : 0, String(v), t);
    });
    a.rm('dpp-p-u-w' + UP_HIT, 'glow');
    if (s.res && s.wk === UP_HIT + 1) a.add('dpp-p-u-w' + UP_HIT, 'glow');
    UP_DX.forEach(function (d, k) {
      var r = s.dx > 0 ? UP_DXR[k] : ['?', 'gray'];
      a.text('dpp-p-u-x' + k, r[0]); tone(a, 'dpp-p-u-x' + k + ' dpp-p-u-xr' + k, r[1]);
      if (s.dx > 0 && k === 1) a.add('dpp-p-u-xr' + k, 'dpp-p-out'); else a.rm('dpp-p-u-xr' + k, 'dpp-p-out');
      if (s.dx > 0) a.add('dpp-p-u-xr' + k, 'dpp-p-done'); else a.rm('dpp-p-u-xr' + k, 'dpp-p-done');
    });
    a.text('dpp-p-u-ph', s.closed ? 'Support plan · closed ✓' : 'Support plan · 6 weeks');
    tone(a, 'dpp-p-u-plan', s.closed ? 'green' : 'blue');
    if (s.talk >= 0) { a.text('dpp-p-u-sn', UP_SAY[s.talk][0]); a.text('dpp-p-u-so', UP_SAY[s.talk][1]); }
    mood(a, 'dpp-p-u-om', s.talk === 0 ? 'sad' : s.talk === 2 || s.fork ? 'hap' : null);
  };

  S.push({
    level: 'pro', id: 'pp-underperformer', title: 'Case: Turning Around Underperformance', pillar: 'Performance',
    file: 'underperformance.md',
    tag: 'Omar’s output fell by 42%. Facts first, then a <b>diagnosis</b> (can’t, won’t or blocked?), a fair <b>support plan</b> with a number, and the trend decides.',
    code: [
      '# Case: Omar’s output dropped',
      'Team median: 30 tickets a week',
      'Omar, weeks 4–6: about 17 a week',
      '',
      '# 1. Facts before feelings',
      '- Look at several weeks, not one bad day',
      '- No labels: “lazy”, “not committed”',
      '',
      '# 2. Diagnose: can’t, won’t or blocked?',
      '- Can’t: missing skill or knowledge',
      '- Won’t: motivation, fit, a personal issue',
      '- Blocked: tools, process, workload',
      'Found: moved to billing, never trained',
      '',
      '# 3. Agree a support plan (6 weeks)',
      'Target: 85% of median = 26 a week by week 10',
      '- Billing training + pairing with Lina, 2 h a week',
      '- Check-in every Friday, 15 min',
      '',
      '# 4. Let the trend decide',
      '- On track: close the plan, and say so',
      '- No progress: formal process with HR',
      'Result: 27 in week 10 → plan closed'
    ].join('\n'),
    html: svg() +
      I('dpp-p-u-ch', 16, 14, '<div class="hd">Omar · tickets resolved per week</div>', { w: 480, h: 252, cls: 'card gray hidden' }) +
      I('dpp-p-u-reg', upX(UP.planFrom) - 5, 54, '<span class="dpp-p-regl">support plan</span>', { w: upX(11) - upX(UP.planFrom) + 32, h: UPB - 54, cls: 'dpp-p-reg green hidden' }) +
      hline('dpp-p-u-med', 32, UPB - UP_MED * UPS, 382, 'median ' + UP_MED, 'purple') +
      hline('dpp-p-u-tgt', 32, UPB - UP_TGT * UPS, 382, 'target ' + UP_TGT, 'green') +
      UP.om.map(function (v, k) {
        return bar('dpp-p-u-w' + k, upX(k), UPB, 22, 'blue') + I('dpp-p-u-t' + k, upX(k) - 4, UPB + 3, String(k + 1), { w: 30, cls: 'dpp-p-tick' });
      }).join('') +
      I('dpp-p-u-facts', 510, 14, '<div class="hd">Facts · weeks 1–3 vs 4–6</div>' +
        '<div class="field"><i>weeks 1–3</i><b>' + UP_BEF + ' a week</b></div>' +
        '<div class="field"><i>weeks 4–6</i><b>' + UP_AFT + ' a week</b></div>' +
        '<div class="field"><i>change</i><b class="dpp-p-v red">−' + UP_DROP + '%</b></div>' +
        '<div class="pp-li red dpp-p-strike">✗ “Omar is lazy”</div>', { w: 274, cls: 'card purple hidden' }) +
      I('dpp-p-u-plan', 510, 14, '<div class="hd" id="dpp-p-u-ph">Support plan · 6 weeks</div>' +
        UP_PLAN.map(function (t) { return '<div class="pp-li green">' + t + '</div>'; }).join(''), { w: 274, cls: 'card blue hidden' }) +
      I('dpp-p-u-dx', 510, 194, '<div class="hd">Can’t, won’t or blocked?</div>' +
        UP_DX.map(function (d, k) {
          return '<div class="dpp-p-dxr gray" id="dpp-p-u-xr' + k + '"><b>' + d[0] + '</b><small>' + d[1] + '</small><em id="dpp-p-u-x' + k + '">?</em></div>';
        }).join(''), { w: 274, cls: 'card amber hidden' }) +
      I('dpp-p-u-res', 510, 340, 'week 10: <b>' + UP.om[UP_HIT] + '</b> ≥ ' + UP_TGT + ' ✓ plan closed', { w: 274, cls: 'dpp-p-pill green hidden' }) +
      fig('dpp-p-u-nad', 26, 284, 'Nadia', 'manager', 'blue pp-mgr') +
      fig('dpp-p-u-om', 420, 284, 'Omar', 'support', 'gray') +
      bub('dpp-p-u-sn', 104, 280, 300, 'l', 'blue') +
      bub('dpp-p-u-so', 104, 334, 300, 'r', 'gray') +
      I('dpp-p-u-f0', 104, 288, 'On track → close the plan, and say so', { w: 300, cls: 'pp-li green dpp-p-fork hidden' }) +
      I('dpp-p-u-f1', 104, 336, 'No progress → formal process with HR', { w: 300, cls: 'pp-li gray dpp-p-fork hidden' }) +
      moral('dpp-p-u-m', 'Facts, a diagnosis and a fair plan — then let the trend decide'),
    steps: [
      { line: [0, 1, 2], say: 'Omar used to resolve about <b>' + UP_BEF + '</b> tickets a week, in line with the team median of ' + UP_MED + '. Since week 4 it is about <b>' + UP_AFT + '</b>.', run: function (a) {
        upView(a, { wk: 6, dx: -1, talk: -1 });
      }, wait: 3000 },
      { line: [4, 5, 6], say: 'Start with facts over several weeks, not a label. Weeks 1–3 average ' + UP_BEF + ', weeks 4–6 average ' + UP_AFT + ': a <b>' + UP_DROP + '% drop</b>.', run: function (a) {
        upView(a, { wk: 6, red: true, facts: true, dx: -1, talk: -1 });
        a.flash('dpp-p-u-facts', 'pulse');
      }, wait: 3200 },
      { line: [8, 9, 10, 11], say: 'Before acting, <b>diagnose</b>: can’t (skill), won’t (motivation) or blocked (tools, process, load)? Ask with facts. Don’t guess.', run: function (a) {
        upView(a, { wk: 6, red: true, facts: true, dx: 0, talk: 0 });
      }, wait: 3400 },
      { line: [12], say: 'Omar moved to the billing queue and was never trained. The cause is a <b>skill gap the company created</b>, not a lack of effort.', run: function (a) {
        upView(a, { wk: 6, red: true, facts: true, dx: 1, talk: 1 });
        a.flash('dpp-p-u-xr0 dpp-p-u-xr2', 'pulse');
      }, wait: 3600 },
      { line: [14, 15, 16, 17], say: 'Agree a <b>support plan</b> together: a clear target (85% of the median = <b>' + UP_TGT + '</b> a week by week ' + (UP.due + 1) + '), real help and a weekly check-in.', run: function (a) {
        upView(a, { wk: 6, red: true, dx: 1, plan: true, talk: 2 });
      }, wait: 3600 },
      { line: [17], say: 'Friday check-ins follow the trend: <b>' + UP.om.slice(UP.planFrom, UP_HIT).join(', ') + '</b>. Rising, not there yet, so keep the support going.', run: function (a) {
        upView(a, { wk: UP_HIT, red: true, dx: 1, plan: true, talk: -1 });
      }, wait: 3200 },
      { line: [19, 20, 22], say: 'Week ' + (UP_HIT + 1) + ': <b>' + UP.om[UP_HIT] + '</b>, above the target of ' + UP_TGT + '. Close the plan and tell Omar clearly that it is closed.', run: function (a) {
        upView(a, { wk: UP_HIT + 1, red: true, dx: 1, plan: true, closed: true, talk: -1, res: true });
      }, wait: 3200 },
      { line: [21], say: 'With no progress, the next step would be a <b>formal process with HR</b>. It is fair only because real support came first.', run: function (a) {
        upView(a, { wk: UP_HIT + 1, red: true, dx: 1, plan: true, closed: true, talk: -1, res: true, fork: true });
      }, wait: 3200 },
      { line: [22], say: 'Weeks 11 and 12 hold at <b>' + UP.om.slice(10).join(' and ') + '</b>. Support and a clear target fixed what a warning alone would not.', run: function (a) {
        upView(a, { wk: 12, red: true, dx: 1, plan: true, closed: true, talk: -1, res: true });
      }, wait: 3000 },
      { line: [4, 8, 14, 19], say: 'Facts, a diagnosis and a fair plan with a number. Then the <b>trend</b> decides, not a mood.', run: function (a) {
        upView(a, { wk: 12, red: true, dx: 1, plan: true, closed: true, talk: -1, res: true, moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Case: telling a team about a reorg ======================= */
  /* [name, impact h|m|l, new squad p|a] */
  var RO = [
    ['Carl', 'h', 'a'], ['Gia', 'h', 'a'], ['Hugo', 'h', 'p'], ['Bea', 'm', 'p'], ['Dara', 'm', 'p'],
    ['Eli', 'm', 'a'], ['Finn', 'm', 'p'], ['Iris', 'm', 'a'], ['Jae', 'l', 'p'], ['Kit', 'l', 'a']
  ];
  var RO_IMP = { h: ['high', 'red'], m: ['medium', 'amber'], l: ['low', 'green'] };
  var RO_SQ = { p: 'Payments', a: 'Accounts' };
  var RO_MIN = { h: 30, huddle: 20, team: 30 };
  var roCount = function (i) { return RO.filter(function (p) { return p[1] === i; }).length; };
  var RO_N = { h: roCount('h'), m: roCount('m'), l: roCount('l') };
  var RO_H = RO.filter(function (p) { return p[1] === 'h'; });
  var RO_START = 9 * 60;
  var hm = function (t) { return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); };
  /* the day plan: [label, minutes, who hears: impact keys or squad, row tone] */
  var RO_ROWS = RO_H.map(function (p) { return ['1:1 · ' + p[0], RO_MIN.h, 'h:' + p[0], 'red']; }).concat([
    ['Payments squad huddle', RO_MIN.huddle, 'm:p', 'amber'],
    ['Accounts squad huddle', RO_MIN.huddle, 'm:a', 'amber'],
    ['Team meeting · all 10', RO_MIN.team, 'all', 'blue']
  ]);
  var RO_T = [RO_START];
  RO_ROWS.forEach(function (r) { RO_T.push(RO_T[RO_T.length - 1] + r[1]); });
  var RO_TOTAL = sum(RO_ROWS.map(function (r) { return r[1]; }));
  var RO_END = hm(RO_START + RO_TOTAL);
  if (RO.length !== 10 || RO_N.h !== 3 || RO_N.m !== 5 || RO_N.l !== 2 || RO_TOTAL !== 160 || RO_END !== '11:40' ||
      RO.filter(function (p) { return p[2] === 'p'; }).length !== 5) throw new Error('pp-team-reorg: data');
  /* who has been told after the first n rows of the day plan */
  var roTold = function (n) {
    return RO.map(function (p) {
      return RO_ROWS.slice(0, n).some(function (r) {
        return r[2] === 'all' || r[2] === 'h:' + p[0] || (p[1] === 'm' && r[2] === 'm:' + p[2]);
      });
    });
  };
  var roX = function (k) { return 30 + (k % 5) * 72; };
  var roY = function (k) { return 158 + Math.floor(k / 5) * 116; };
  var RO_FAQ = [['squads and leads', 'start date: 1 March'], ['desk seating', 'on-call rota']];
  var RO_ALL = ['dpp-p-r-why', 'dpp-p-r-reg', 'dpp-p-r-leg', 'dpp-p-r-tl', 'dpp-p-r-tot', 'dpp-p-r-sc', 'dpp-p-r-sh', 'dpp-p-r-faq', 'dpp-p-r-fu', 'dpp-p-r-m']
    .concat(RO.map(function (p, k) { return 'dpp-p-r-p' + k; }))
    .concat(RO_ROWS.map(function (r, k) { return 'dpp-p-r-row' + k; })).concat(['dpp-p-r-row' + RO_ROWS.length]);
  var RO_FIGS = RO.map(function (p, k) { return 'dpp-p-r-p' + k; });
  /* s: { imp, rows: rows of the day shown (7 = with FAQ row), talk, faq, fu, moral, glow: list of person indexes } */
  var roView = function (a, s) {
    var on = ['dpp-p-r-why', 'dpp-p-r-reg'].concat(RO_FIGS);
    if (s.imp) on.push('dpp-p-r-leg');
    if (s.rows) on.push('dpp-p-r-tl');
    range(Math.min(s.rows, RO_ROWS.length + 1)).forEach(function (k) { on.push('dpp-p-r-row' + k); });
    if (s.rows >= RO_ROWS.length) on.push('dpp-p-r-tot');
    if (s.talk) on.push('dpp-p-r-sc', 'dpp-p-r-sh');
    if (s.faq) on.push('dpp-p-r-faq');
    if (s.fu) on.push('dpp-p-r-fu');
    if (s.moral) on.push('dpp-p-r-m');
    paint(a, RO_ALL, on);
    var told = roTold(Math.min(s.rows, RO_ROWS.length));
    RO.forEach(function (p, k) {
      var id = 'dpp-p-r-p' + k;
      tone(a, id, s.imp ? RO_IMP[p[1]][1] : 'gray');
      a.text(id + '-r', told[k] ? RO_SQ[p[2]] : '&nbsp;');
      mood(a, id, s.fu && k === RO.length - 1 ? 'sad' : null);
    });
    glowOnly(a, RO_FIGS.concat(range(RO_ROWS.length + 1).map(function (k) { return 'dpp-p-r-row' + k; })),
      (s.glow || []).map(function (k) { return 'dpp-p-r-p' + k; }).concat((s.gr || []).map(function (k) { return 'dpp-p-r-row' + k; })));
    range(RO.length).forEach(function (k) { if (s.fu) a.add('dpp-p-r-d' + k, 'dpp-p-on'); else a.rm('dpp-p-r-d' + k, 'dpp-p-on'); });
  };

  S.push({
    level: 'pro', id: 'pp-team-reorg', title: 'Case: Telling a Team about a Reorg', pillar: 'Change',
    file: 'reorg-day.md',
    tag: 'Hana splits a team of 10 into two squads. Map the <b>impact on each person</b>, tell them <b>in order on one day</b>, and follow up with everyone.',
    code: [
      '# Case: Core team → two squads',
      'Why: account fixes wait 9 days behind payments',
      '10 people · new squads: Payments and Accounts',
      '',
      '# 1. Map the impact on each person',
      'High: manager or role changes (3 people)',
      'Medium: new squad, same role (5 people)',
      'Low: same work, new team name (2 people)',
      '',
      '# 2. Tell people in order, on one day',
      '1. High impact first: private 1:1s, 30 min each',
      '2. Medium: one huddle per squad, 20 min each',
      '3. Everyone: team meeting, 30 min',
      '4. Written FAQ the same afternoon',
      'Total: 160 min, done by 11:40',
      '',
      '# 3. In every talk',
      '- Why first, then what changes for you',
      '- What is decided and what is still open',
      '- Let people react: listen, do not argue',
      '',
      '# 4. Follow up',
      '- A 1:1 with each person within a week',
      '- Watch for quiet worry, not only loud pushback'
    ].join('\n'),
    html: svg() +
      I('dpp-p-r-why', 16, 14, '<div class="hd">Why change?</div>' +
        '<div class="field"><i>account fixes wait</i><b class="dpp-p-v red">9 days</b></div>' +
        '<div class="field"><i>goal</i><b class="dpp-p-v green">under 3 days</b></div>', { w: 380, cls: 'card purple hidden' }) +
      I('dpp-p-r-reg', 16, 124, '<span class="region-l">Core team · 10 people</span>', { w: 380, h: 262, cls: 'region hidden' }) +
      I('dpp-p-r-leg', 184, 130, ['h', 'm', 'l'].map(function (i) {
        return '<span class="dpp-p-key ' + RO_IMP[i][1] + '"><i></i>' + RO_IMP[i][0] + ' ' + RO_N[i] + '</span>';
      }).join(''), { w: 206, cls: 'dpp-p-leg hidden' }) +
      RO.map(function (p, k) { return fig('dpp-p-r-p' + k, roX(k), roY(k), p[0], '', 'gray'); }).join('') +
      I('dpp-p-r-tl', 410, 14, '<div class="hd">Tuesday · who hears what, in order</div>' +
        RO_ROWS.map(function (r, k) {
          return '<div class="dpp-p-tlr ' + r[3] + ' hidden" id="dpp-p-r-row' + k + '"><i>' + hm(RO_T[k]) + '</i><span>' + r[0] + '</span><b>' + r[1] + ' min</b></div>';
        }).join('') +
        '<div class="dpp-p-tlr purple hidden" id="dpp-p-r-row' + RO_ROWS.length + '"><i>14:00</i><span>Written FAQ to everyone</span><b>email</b></div>' +
        '<div class="dpp-p-tot hidden" id="dpp-p-r-tot">total <b>' + RO_TOTAL + ' min</b> · everyone told by <b>' + RO_END + '</b></div>',
        { w: 374, cls: 'card blue hidden' }) +
      bub('dpp-p-r-sc', 410, 278, 374, 'nt', 'red') +
      bub('dpp-p-r-sh', 410, 326, 374, 'nt', 'blue') +
      I('dpp-p-r-faq', 410, 278, '<div class="hd">FAQ · be honest about what is open</div><div class="dpp-p-two">' +
        '<div><small class="dpp-p-lbl green">decided</small>' + RO_FAQ[0].map(function (t) { return '<div class="pp-li green">' + t + '</div>'; }).join('') + '</div>' +
        '<div><small class="dpp-p-lbl amber">still open</small>' + RO_FAQ[1].map(function (t) { return '<div class="pp-li amber">' + t + '</div>'; }).join('') + '</div>' +
        '</div>', { w: 374, cls: 'card purple hidden' }) +
      I('dpp-p-r-fu', 410, 278, '<div class="hd">Follow-up 1:1s · within a week</div>' +
        '<div class="dpp-p-dots">' + RO.map(function (p, k) { return '<i id="dpp-p-r-d' + k + '"></i>'; }).join('') + '</div>' +
        '<div class="pp-li amber">Kit: low impact, quiet, but worried</div>', { w: 374, cls: 'card green hidden' }) +
      moral('dpp-p-r-m', 'Tell the most affected first, everyone on one day, and follow up with each person'),
    steps: [
      { line: [0, 1, 2], say: 'Account fixes wait <b>9 days</b> behind payments work, so Hana will split the Core team of 10 into two squads. The <b>why</b> comes first.', run: function (a) {
        roView(a, { rows: 0 });
      }, wait: 3000 },
      { line: [4, 5, 6, 7], say: 'Map the <b>impact on each person</b>: ' + RO_N.h + ' get a new role or manager, ' + RO_N.m + ' move squad in the same role, ' + RO_N.l + ' keep the same work.', run: function (a) {
        roView(a, { imp: true, rows: 0 });
      }, wait: 3200 },
      { line: [9, 10], say: 'The ' + RO_N.h + ' most affected hear it <b>first, in private</b>, ' + RO_MIN.h + ' minutes each. Nobody should learn about their own change in a group.', run: function (a) {
        roView(a, { imp: true, rows: RO_N.h, glow: [0, 1, 2], gr: [0, 1, 2] });
      }, wait: 3200 },
      { line: [16, 17, 19], say: 'Carl reacts. Hana gives the why and what it means for Carl, then <b>listens</b> instead of arguing.', run: function (a) {
        roView(a, { imp: true, rows: RO_N.h, talk: true, glow: [0] });
        a.text('dpp-p-r-sc', '<i class="dpp-p-who">Carl</i>“So I’m not the tech lead any more?”');
        a.text('dpp-p-r-sh', '<i class="dpp-p-who">Hana</i>“You will lead the Accounts squad. What worries you most about it?”');
        mood(a, 'dpp-p-r-p0', 'sad');
      }, wait: 3600 },
      { line: [11], say: 'Next, one short <b>huddle per squad</b> for the ' + RO_N.m + ' people who move: who is in the squad and what stays the same.', run: function (a) {
        roView(a, { imp: true, rows: RO_N.h + 2, glow: [3, 4, 5, 6, 7], gr: [3, 4] });
      }, wait: 3200 },
      { line: [12, 14], say: 'Then the <b>whole team</b> together. Total ' + RO_TOTAL + ' minutes: everyone knows by <b>' + RO_END + '</b>, before rumours can start.', run: function (a) {
        roView(a, { imp: true, rows: RO_ROWS.length, gr: [5] });
      }, wait: 3200 },
      { line: [13, 18], say: 'A written <b>FAQ</b> the same afternoon. Say plainly what is decided and what is <b>still open</b>. Guessing is worse than “not decided yet”.', run: function (a) {
        roView(a, { imp: true, rows: RO_ROWS.length + 1, faq: true, gr: [RO_ROWS.length] });
      }, wait: 3400 },
      { line: [21, 22, 23], say: 'Within a week, a <b>1:1 with each person</b>. Kit had “low impact” but is quietly worried. Loud pushback is easy to see; quiet worry is not.', run: function (a) {
        roView(a, { imp: true, rows: RO_ROWS.length + 1, fu: true, glow: [9] });
      }, wait: 3400 },
      { line: [4, 9, 16, 21], say: 'Map the impact, tell the most affected first, everyone on <b>one day</b>, then follow up with every person.', run: function (a) {
        roView(a, { imp: true, rows: RO_ROWS.length + 1, fu: true, moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Case: inheriting a team (a people plan) ======================= */
  /* [name, skill 0-100, will 0-100] on each person's main task */
  var FT = [['Ravi', 20, 85], ['Jonas', 40, 35], ['Mei', 70, 45], ['Theo', 85, 30], ['Lina', 90, 85], ['Ana', 75, 70]];
  var FT_REVIEW = { who: 1, sk: 62, wi: 35 };              /* Jonas at the week-13 review */
  /* approach by quadrant: [name, hint, hours a week, tone] (core lesson: Situational Leadership) */
  var FT_AP = {
    S1: ['Directing', 'new, eager', 2, 'blue'], S2: ['Coaching', 'learning, low will', 1.5, 'purple'],
    S3: ['Supporting', 'able, unsure', 1, 'green'], S4: ['Delegating', 'able, keen', 0.5, 'amber']
  };
  var FT_KEYS = ['S1', 'S2', 'S3', 'S4'];
  var ftAp = function (sk, wi) { return sk < 50 ? (wi >= 50 ? 'S1' : 'S2') : (wi >= 50 ? 'S4' : 'S3'); };
  var FT_CAP = 6, FT_MENTOR = 0.5;                         /* hours available; time saved when Lina mentors Ravi */
  var ftHours = function (fix, review) {
    return FT.map(function (p, k) {
      var sk = review && k === FT_REVIEW.who ? FT_REVIEW.sk : p[1], wi = review && k === FT_REVIEW.who ? FT_REVIEW.wi : p[2];
      return FT_AP[ftAp(sk, wi)][2] - (fix && k === 0 ? FT_MENTOR : 0);
    });
  };
  var FT_TOT = [sum(ftHours(false, false)), sum(ftHours(true, false)), sum(ftHours(true, true))];
  if (FT.map(function (p) { return ftAp(p[1], p[2]); }).join() !== 'S1,S2,S3,S3,S4,S4' || FT_TOT.join() !== '6.5,6,5.5' ||
      ftAp(FT_REVIEW.sk, FT_REVIEW.wi) !== 'S3') throw new Error('pp-first-90-days: data');
  var FT_ORDER = [3, 0, 1, 2, 4, 5];                       /* week-1 1:1s: Theo first */
  /* map plot inside the card */
  var FX0 = 60, FY0 = 50, FW = 310, FH = 240;
  var ftPx = function (sk) { return FX0 + Math.round(sk / 100 * FW); };
  var ftPy = function (wi) { return FY0 + FH - Math.round(wi / 100 * FH); };
  var FT_Q = { S1: [FX0, FY0], S4: [FX0 + FW / 2, FY0], S2: [FX0, FY0 + FH / 2], S3: [FX0 + FW / 2, FY0 + FH / 2] };
  var FT_PH = ['Week 1', 'Weeks 2–4', 'Weeks 5–8', 'Weeks 9–13'];
  var fh = function (h) { return h + ' h'; };
  var FT_ALL = ['dpp-p-f-meet', 'dpp-p-f-st', 'dpp-p-f-sn', 'dpp-p-f-map', 'dpp-p-f-ax', 'dpp-p-f-ay', 'dpp-p-f-ap', 'dpp-p-f-bud', 'dpp-p-f-ml', 'dpp-p-f-m']
    .concat(FT_KEYS.map(function (q) { return 'dpp-p-f-q' + q; })).concat(FT.map(function (p, k) { return 'dpp-p-f-d' + k; }));
  /* s: { ph: phase 0-3, met: 1:1s done, talk, map, ap, bud, fix, review, moral } */
  var ftView = function (a, s) {
    var on = ['dpp-p-f-map', 'dpp-p-f-ax', 'dpp-p-f-ay'];
    if (!s.ap) on.push('dpp-p-f-meet'); else on.push('dpp-p-f-ap');
    if (s.talk) on.push('dpp-p-f-st', 'dpp-p-f-sn');
    if (s.ap) FT_KEYS.forEach(function (q) { on.push('dpp-p-f-q' + q); });
    if (s.map) FT.forEach(function (p, k) { on.push('dpp-p-f-d' + k); });
    if (s.bud) on.push('dpp-p-f-bud');
    if (s.moral) on.push('dpp-p-f-m');
    paint(a, FT_ALL, on);
    range(4).forEach(function (k) { if (k === s.ph) a.add('dpp-p-f-p' + k, 'dpp-p-on'); else a.rm('dpp-p-f-p' + k, 'dpp-p-on'); });
    FT_ORDER.forEach(function (k, j) {
      var done = j < s.met;
      a.text('dpp-p-f-c' + k, (done ? '✓ ' : '') + FT[k][0]);
      tone(a, 'dpp-p-f-c' + k, done ? 'green' : 'gray');
    });
    a.rm('dpp-p-f-c3', 'glow'); if (s.talk) a.add('dpp-p-f-c3', 'glow');
    if (s.fix) a.show('dpp-p-f-ment dpp-p-f-ml'); else a.hide('dpp-p-f-ment dpp-p-f-ml');
    var hrs = ftHours(s.fix, s.review);
    FT.forEach(function (p, k) {
      var rv = s.review && k === FT_REVIEW.who, sk = rv ? FT_REVIEW.sk : p[1], wi = rv ? FT_REVIEW.wi : p[2];
      var q = ftAp(sk, wi);
      a.move('dpp-p-f-d' + k, ftPx(sk) - 30, ftPy(wi) - 11);
      tone(a, 'dpp-p-f-d' + k, s.ap ? FT_AP[q][3] : 'gray');
      setRow(a, 'dpp-p-f-h' + k, hrs[k] / 2 * 100, fh(hrs[k]));
      tone(a, 'dpp-p-f-h' + k, FT_AP[q][3]);
    });
    glowOnly(a, ['dpp-p-f-d0', 'dpp-p-f-d1', 'dpp-p-f-d4', 'dpp-p-f-h0', 'dpp-p-f-h1'],
      s.review ? ['dpp-p-f-d1', 'dpp-p-f-h1'] : s.fix ? ['dpp-p-f-d0', 'dpp-p-f-d4', 'dpp-p-f-h0'] : []);
    var tot = sum(hrs);
    a.css('dpp-p-f-tb', 'width', (tot / 8 * 100) + '%');
    a.text('dpp-p-f-tv', fh(tot) + ' / ' + fh(FT_CAP));
    tone(a, 'dpp-p-f-tot', tot > FT_CAP ? 'red' : 'green');
  };

  S.push({
    level: 'pro', id: 'pp-first-90-days', title: 'Case: Inheriting a Team', pillar: 'Leading',
    file: 'people-plan.md',
    tag: 'Nadia takes over a team of six. Meet everyone, map <b>skill and will</b>, choose an approach per person, and check it fits a <b>6-hour</b> weekly time budget.',
    code: [
      '# Case: Nadia inherits a team of 6',
      'Goal: know each person, then lead each one differently',
      '',
      '# Week 1: a first 1:1 with everyone',
      '- Theo first: applied for this same job',
      '- Ask: “What should I keep? What should change?”',
      '- Ask: “How do you like to get feedback?”',
      '',
      '# Weeks 2–4: map skill and will (main task)',
      'Approach and weekly time per person:',
      '- Directing (new, eager): 2 h',
      '- Coaching (learning, low will): 1.5 h',
      '- Supporting (able, unsure): 1 h',
      '- Delegating (able, keen): 0.5 h',
      '',
      '# Weeks 5–8: check the time budget',
      'Plan: 6.5 h a week · available: 6 h',
      'Fix: Lina mentors Ravi → Ravi 1.5 h',
      '(a stretch for Lina, too)',
      '',
      '# Weeks 9–13: review the map',
      '- People grow: update each approach',
      'Jonas → Supporting: total 5.5 h',
      '- Share each person’s plan with them'
    ].join('\n'),
    html: svg() +
      I('dpp-p-f-ment', ftPx(FT[0][1]) + 32, ftPy(FT[0][2]), '<i class="dpp-p-arr"></i>', { w: ftPx(FT[4][1]) - ftPx(FT[0][1]) - 64, h: 0, cls: 'dpp-p-ment hidden' }) +
      I('dpp-p-f-map', 16, 14, '<div class="hd">skill and will · each person’s main task</div>', { w: 380, h: 300, cls: 'card gray hidden' }) +
      FT_KEYS.map(function (q) {
        return I('dpp-p-f-q' + q, FT_Q[q][0], FT_Q[q][1], '<span>' + FT_AP[q][0] + '</span>', { w: FW / 2, h: FH / 2, cls: 'dpp-p-quad ' + FT_AP[q][3] + ' hidden' });
      }).join('') +
      I('dpp-p-f-ax', FX0, FY0 + FH + 4, 'skill →', { w: FW, cls: 'dpp-p-axl hidden' }) +
      I('dpp-p-f-ay', 24, FY0 + 2, 'will ↑', { w: 34, cls: 'dpp-p-axl dpp-p-vert hidden' }) +
      I('dpp-p-f-ml', Math.round((ftPx(FT[0][1]) + ftPx(FT[4][1])) / 2) - 40, ftPy(FT[0][2]) - 26, 'mentors', { w: 80, cls: 'dpp-p-axl dpp-p-c hidden' }) +
      FT.map(function (p, k) { return I('dpp-p-f-d' + k, ftPx(p[1]) - 30, ftPy(p[2]) - 11, p[0], { w: 60, cls: 'dpp-p-dot gray hidden' }); }).join('') +
      I('dpp-p-f-ph', 16, 326, FT_PH.map(function (t, k) { return '<span id="dpp-p-f-p' + k + '">' + t + '</span>'; }).join(''), { w: 380, cls: 'dpp-p-phase' }) +
      I('dpp-p-f-meet', 410, 14, '<div class="hd">Week 1 · a first 1:1 with each person</div>' +
        '<div class="dpp-p-chips">' + FT_ORDER.map(function (k) { return '<span class="chip gray" id="dpp-p-f-c' + k + '">' + FT[k][0] + '</span>'; }).join('') + '</div>' +
        '<div class="pp-li blue">“What should I keep? What should change?”</div>' +
        '<div class="pp-li blue">“How do you like to get feedback?”</div>', { w: 374, cls: 'card blue hidden' }) +
      I('dpp-p-f-st', 410, 208, '<i class="dpp-p-who">Theo</i>“I applied for this job. Honestly, it stings.”', { w: 374, cls: 'pp-bub pp-nt amber hidden' }) +
      I('dpp-p-f-sn', 410, 274, '<i class="dpp-p-who">Nadia</i>“Thank you for saying it. I’d like you to lead the API redesign. Shall we plan it together?”', { w: 374, cls: 'pp-bub pp-nt blue hidden' }) +
      I('dpp-p-f-ap', 410, 14, '<div class="hd">approach · your time a week</div>' +
        FT_KEYS.map(function (q) {
          return '<div class="pp-li ' + FT_AP[q][3] + ' dpp-p-apr"><b>' + FT_AP[q][0] + '</b><span>' + FT_AP[q][1] + '</span><em>' + fh(FT_AP[q][2]) + '</em></div>';
        }).join(''), { w: 374, cls: 'card gray hidden' }) +
      I('dpp-p-f-bud', 410, 172, '<div class="hd">weekly people time · per person</div>' +
        FT.map(function (p, k) { return mrow('dpp-p-f-h' + k, p[0], 'gray'); }).join('') +
        '<div class="dpp-p-mr dpp-p-totr red" id="dpp-p-f-tot"><i>total</i><span class="dpp-p-tr"><i id="dpp-p-f-tb"></i><em style="left:' + (FT_CAP / 8 * 100) + '%"></em></span><b id="dpp-p-f-tv">–</b></div>',
        { w: 374, cls: 'card purple hidden' }) +
      moral('dpp-p-f-m', 'Know each person, lead each one differently, and check the hours add up'),
    steps: [
      { line: [0, 1], say: 'Nadia takes over a team of six. The 90-day goal: <b>know each person</b>, then lead each one differently.', run: function (a) {
        ftView(a, { ph: 0, met: 0 });
      }, wait: 2800 },
      { line: [3, 5, 6], say: 'Week 1: a <b>first 1:1 with everyone</b>, with the same questions for all: what to keep, what to change, and how they like feedback.', run: function (a) {
        ftView(a, { ph: 0, met: FT.length });
        FT_ORDER.forEach(function (k, j) { a.later(j * 200, function () { a.flash('dpp-p-f-c' + k, 'pulse'); }); });
      }, wait: 3200 },
      { line: [4], say: 'Theo goes <b>first</b>: Theo applied for this job. Name it, thank them for honesty, and offer real scope.', run: function (a) {
        ftView(a, { ph: 0, met: FT.length, talk: true });
      }, wait: 3600 },
      { line: [8], say: 'Weeks 2–4: watch real work and place each person by <b>skill</b> and <b>will</b> on their main task.', run: function (a) {
        ftView(a, { ph: 1, met: FT.length, map: true });
      }, wait: 3000 },
      { line: [9, 10, 11, 12, 13], say: 'Each quarter of the map needs a different approach, and a <b>different amount of your time</b> each week.', run: function (a) {
        ftView(a, { ph: 1, met: FT.length, map: true, ap: true });
      }, wait: 3400 },
      { line: [15, 16], say: 'Add it up: <b>' + fh(FT_TOT[0]) + '</b> a week, but Nadia has only ' + fh(FT_CAP) + ' for people time. The plan does not fit.', run: function (a) {
        ftView(a, { ph: 2, met: FT.length, map: true, ap: true, bud: true });
        a.flash('dpp-p-f-tot', 'shake');
      }, wait: 3400 },
      { line: [17, 18], say: 'Fix: Lina, the expert, <b>mentors Ravi</b>. Ravi drops to ' + fh(FT_AP.S1[2] - FT_MENTOR) + ', the total is <b>' + fh(FT_TOT[1]) + '</b>, and Lina gets a stretch too.', run: function (a) {
        ftView(a, { ph: 2, met: FT.length, map: true, ap: true, bud: true, fix: true });
      }, wait: 3400 },
      { line: [20, 21, 22], say: 'Weeks 9–13: review the map. Jonas has grown and moves to <b>Supporting</b>, so the total falls to ' + fh(FT_TOT[2]) + '.', run: function (a) {
        ftView(a, { ph: 3, met: FT.length, map: true, ap: true, bud: true, fix: true, review: true });
      }, wait: 3400 },
      { line: [23], say: 'Share each person’s plan <b>with them</b>. Lead each one differently, and check the hours add up.', run: function (a) {
        ftView(a, { ph: 3, met: FT.length, map: true, ap: true, bud: true, fix: true, review: true, moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Case: conflict between two teams ======================= */
  var CT = {
    before: [3, 14, 9, 21, 6, 12, 18, 5],                  /* days Mobile waited for each API change, last quarter */
    after: [4, 6, 3, 7, 5, 4],                             /* the quarter after the change */
    asks: [['Mobile', 8], ['Web', 11], ['Data', 7], ['Billing', 5]],
    room: 20, loan: 5, dropped: 6, hireMonths: 6
  };
  var CT_ASK = sum(CT.asks.map(function (t) { return t[1]; }));
  var CT_LOAD = Math.round(100 * CT_ASK / CT.room);
  var CT_ASK2 = CT_ASK - CT.dropped, CT_ROOM2 = CT.room + CT.loan;
  var CT_LOAD2 = Math.round(100 * CT_ASK2 / CT_ROOM2);
  var CT_MED = [median(CT.before), median(CT.after)];
  if (CT_ASK !== 31 || CT_LOAD !== 155 || CT_ASK2 !== 25 || CT_ROOM2 !== 25 || CT_LOAD2 !== 100 ||
      CT_MED.join() !== '10.5,4.5' || CT.asks[0][1] !== CT.before.length) throw new Error('pp-cross-team-conflict: data');
  var CTB = 292, CTS = 4;
  var ctX = function (k) { return 36 + k * 32; };
  var CT_OPT = [
    ['A · wait for new hires', 'about ' + CT.hireMonths + ' months away'],
    ['B · loan a Mobile engineer, half-time', 'room ' + CT.room + ' → ' + CT_ROOM2 + ' a quarter'],
    ['C · weekly intake meeting', 'drop ' + CT.dropped + ' low-value asks: ' + CT_ASK + ' → ' + CT_ASK2]
  ];
  var CT_SAY = {
    chat: ['<i class="dpp-p-who">Mobile team chat</i>“Platform blocks us again.”', '<i class="dpp-p-who">Platform team chat</i>“Mobile says everything is urgent.”'],
    talk: ['“We share a problem. Can we look at the facts together?”', '“Yes. My team feels it too.”'],
    tell: ['“Same goal: Mobile ships on time, Platform gets fewer fire drills.”', '“And small asks get an answer within 5 days.”']
  };
  var CT_ALL = ['dpp-p-c-nad', 'dpp-p-c-kof', 'dpp-p-c-bl', 'dpp-p-c-br', 'dpp-p-c-iw', 'dpp-p-c-ik', 'dpp-p-c-wt', 'dpp-p-c-med', 'dpp-p-c-dm', 'dpp-p-c-m']
    .concat(CT_OPT.map(function (o, k) { return 'dpp-p-c-o' + k; }));
  /* s: { bub: 'chat' | 'talk' | 'tell' | '', dm: demand card, after: decision applied, int, opt: options shown, pick, res, moral } */
  var ctView = function (a, s) {
    var on = ['dpp-p-c-nad', 'dpp-p-c-kof', 'dpp-p-c-wt', 'dpp-p-c-med'];
    if (s.bub) on.push('dpp-p-c-bl', 'dpp-p-c-br');
    if (s.int) on.push('dpp-p-c-iw', 'dpp-p-c-ik');
    if (s.dm) on.push('dpp-p-c-dm');
    range(s.opt || 0).forEach(function (k) { on.push('dpp-p-c-o' + k); });
    if (s.moral) on.push('dpp-p-c-m');
    paint(a, CT_ALL, on);
    if (s.bub) {
      var t = CT_SAY[s.bub], chat = s.bub === 'chat';
      a.text('dpp-p-c-bl', chat ? t[0] : '<i class="dpp-p-who">Nadia</i>' + t[0]);
      a.text('dpp-p-c-br', chat ? t[1] : '<i class="dpp-p-who">Kofi</i>' + t[1]);
      tone(a, 'dpp-p-c-bl dpp-p-c-br', chat ? 'red' : s.bub === 'tell' ? 'green' : 'blue');
    }
    mood(a, 'dpp-p-c-nad', s.bub === 'chat' ? 'sad' : s.res || s.bub === 'tell' ? 'hap' : null);
    mood(a, 'dpp-p-c-kof', s.bub === 'chat' ? 'sad' : s.res || s.bub === 'tell' ? 'hap' : null);
    var w = s.res ? CT.after : CT.before;
    range(CT.before.length).forEach(function (k) {
      var v = w[k];
      setBar(a, 'dpp-p-c-w' + k, ctX(k), CTB, v === undefined ? 0 : v * CTS, String(v), s.res ? 'green' : v > 10 ? 'red' : 'amber');
    });
    var med = CT_MED[s.res ? 1 : 0];
    a.move('dpp-p-c-med', 30, CTB - Math.round(med * CTS));
    a.text('dpp-p-c-medl', 'median ' + med);
    tone(a, 'dpp-p-c-med', s.res ? 'green' : 'red');
    a.text('dpp-p-c-wh', s.res ? 'Mobile asks · days waited · next quarter' : 'Mobile asks · days waited · last quarter');
    var ask = s.after ? CT_ASK2 : CT_ASK, room = s.after ? CT_ROOM2 : CT.room, load = s.after ? CT_LOAD2 : CT_LOAD;
    setRow(a, 'dpp-p-c-ra', ask / 35 * 100, String(ask));
    setRow(a, 'dpp-p-c-rr', room / 35 * 100, String(room));
    a.text('dpp-p-c-ld', load + '%');
    tone(a, 'dpp-p-c-ldr', load > 100 ? 'red' : 'green');
    CT_OPT.forEach(function (o, k) {
      var id = 'dpp-p-c-o' + k;
      a.rm(id, 'glow dim');
      tone(a, id, s.pick ? (k ? 'green' : 'gray') : ['gray', 'blue', 'purple'][k]);
      if (s.pick && !k) a.add(id, 'dim');
      if (s.pick && k && !s.res) a.add(id, 'glow');
    });
  };

  S.push({
    level: 'pro', id: 'pp-cross-team-conflict', title: 'Case: Conflict Between Two Teams', pillar: 'Conflict',
    file: 'mobile-vs-platform.md',
    tag: 'Mobile waits 10.5 days for Platform and the chat turns to blame. Two managers agree the facts, find the <b>interests</b>, and pick options <b>with numbers</b>.',
    code: [
      '# Case: Mobile waits on Platform',
      '8 API requests last quarter',
      'Median wait: 10.5 days · 2 sprint goals missed',
      'Chat: “Platform blocks us again”',
      '',
      '# 1. Manager to manager, in private',
      '- Nadia talks to Kofi before anyone escalates',
      '- “We share a problem. Can we look at it?”',
      '',
      '# 2. Agree the facts together',
      'Platform: 31 asks a quarter, room for 20 (155%)',
      '',
      '# 3. Interests, not positions',
      'Mobile: predictable dates',
      'Platform: fewer urgent interruptions',
      '',
      '# 4. Options with numbers',
      'A. Wait for new hires: about 6 months',
      'B. Loan a Mobile engineer half-time: room 20 → 25',
      'C. Weekly intake, drop 6 low-value asks: 31 → 25',
      'Decision: B + C for one quarter (100% load)',
      '',
      '# 5. Repair the teams, not only the process',
      '- Announce it to both teams together',
      'Next quarter: median wait 4.5 days'
    ].join('\n'),
    html: svg() +
      fig('dpp-p-c-nad', 30, 16, 'Nadia', 'Mobile lead', 'blue pp-mgr') +
      fig('dpp-p-c-kof', 706, 16, 'Kofi', 'Platform lead', 'purple pp-mgr') +
      bub('dpp-p-c-bl', 112, 16, 300, 'l', 'red') +
      bub('dpp-p-c-br', 388, 72, 300, 'r', 'red') +
      I('dpp-p-c-iw', 16, 126, 'wants: predictable dates', { w: 230, cls: 'chip blue dpp-p-int hidden' }) +
      I('dpp-p-c-ik', 514, 126, 'wants: fewer urgent interruptions', { w: 270, cls: 'chip purple dpp-p-int hidden' }) +
      I('dpp-p-c-wt', 16, 162, '<div class="hd" id="dpp-p-c-wh">Mobile asks · days waited</div>', { w: 370, h: 146, cls: 'card gray hidden' }) +
      CT.before.map(function (v, k) { return bar('dpp-p-c-w' + k, ctX(k), CTB, 22, 'amber'); }).join('') +
      I('dpp-p-c-med', 30, CTB - Math.round(CT_MED[0] * CTS), '<span class="dpp-p-hll" id="dpp-p-c-medl">median</span>', { w: 262, h: 0, cls: 'dpp-p-hl red hidden' }) +
      I('dpp-p-c-dm', 404, 162, '<div class="hd">Platform · asks per quarter</div>' +
        '<div class="dpp-p-chips">' + CT.asks.map(function (t) { return '<span class="dpp-p-key gray"><i></i>' + t[0] + ' ' + t[1] + '</span>'; }).join('') + '</div>' +
        mrow('dpp-p-c-ra', 'asked', 'amber') + mrow('dpp-p-c-rr', 'room', 'blue') +
        '<div class="field dpp-p-ldr red" id="dpp-p-c-ldr"><i>load</i><b id="dpp-p-c-ld">–</b></div>', { w: 380, cls: 'card purple hidden' }) +
      CT_OPT.map(function (o, k) {
        return I('dpp-p-c-o' + k, 16 + k * 260, 320, '<b>' + o[0] + '</b><small>' + o[1] + '</small>', { w: 248, h: 66, cls: 'dpp-p-opt gray hidden' });
      }).join('') +
      moral('dpp-p-c-m', 'Agree the facts, find the interests, choose with numbers — together'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Mobile needs API changes from Platform. Last quarter the <b>median wait was ' + CT_MED[0] + ' days</b>, and the team chats turned to blame.', run: function (a) {
        ctView(a, { bub: 'chat' });
      }, wait: 3200 },
      { line: [5, 6, 7], say: 'Nadia talks to Kofi <b>manager to manager, in private</b>, before anyone escalates. It is a shared problem, not a fight to win.', run: function (a) {
        ctView(a, { bub: 'talk' });
      }, wait: 3200 },
      { line: [9, 10], say: 'They agree the facts together: Platform gets <b>' + CT_ASK + ' asks</b> a quarter from four teams but has room for ' + CT.room + '. A load of <b>' + CT_LOAD + '%</b>: nobody is lazy, the system is overloaded.', run: function (a) {
        ctView(a, { bub: 'talk', dm: true });
        a.flash('dpp-p-c-ldr', 'shake');
      }, wait: 3600 },
      { line: [12, 13, 14], say: 'Behind the positions are <b>interests</b>: Mobile wants predictable dates, Platform wants fewer urgent interruptions. Both can be true.', run: function (a) {
        ctView(a, { dm: true, int: true });
      }, wait: 3200 },
      { line: [16, 17, 18], say: 'Options with numbers. <b>A</b>: new hires are about ' + CT.hireMonths + ' months away. <b>B</b>: Mobile loans an engineer half-time, so room goes from ' + CT.room + ' to ' + CT_ROOM2 + '.', run: function (a) {
        ctView(a, { dm: true, int: true, opt: 2 });
      }, wait: 3400 },
      { line: [19], say: '<b>C</b>: a weekly intake meeting where all four teams rank asks. ' + CT.dropped + ' low-value asks are dropped, so demand goes from ' + CT_ASK + ' to ' + CT_ASK2 + '.', run: function (a) {
        ctView(a, { dm: true, int: true, opt: 3 });
      }, wait: 3400 },
      { line: [20], say: 'Decision: <b>B + C</b> for one quarter. ' + CT_ASK2 + ' asks for room of ' + CT_ROOM2 + ' is a load of <b>' + CT_LOAD2 + '%</b>. A stays on the list for later.', run: function (a) {
        ctView(a, { dm: true, int: true, opt: 3, pick: true, after: true });
      }, wait: 3400 },
      { line: [22, 23], say: 'Repair the teams, not only the process: both managers <b>announce it together</b>, so the blame in the chats stops.', run: function (a) {
        ctView(a, { bub: 'tell', dm: true, opt: 3, pick: true, after: true });
      }, wait: 3400 },
      { line: [24], say: 'Next quarter the median wait is <b>' + CT_MED[1] + ' days</b>, down from ' + CT_MED[0] + '.', run: function (a) {
        ctView(a, { dm: true, opt: 3, pick: true, after: true, res: true });
      }, wait: 3200 },
      { line: [9, 12, 16, 22], say: 'Agree the facts, find the interests, and choose with numbers. Do it <b>together</b>, then tell both teams together.', run: function (a) {
        ctView(a, { dm: true, opt: 3, pick: true, after: true, res: true, moral: true });
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pp-underperformer': {
      facts: [
        ['Can’t / won’t / blocked', 'Three different causes need three different fixes: training, a motivation talk, or removing the obstacle'],
        ['Look at a trend', 'Compare several weeks with the person’s own past and the team median, not one bad day'],
        ['Support plan', 'A written plan with one clear target, the help you will give, check-in dates and an end date'],
        ['Formal process', 'Only after real support has failed, and with HR. Keep notes from the start so it is fair and clear']
      ],
      pitfalls: [
        'Starting with a label (“lazy”, “not committed”). People defend themselves, and you never hear the real cause.',
        'Waiting months and hoping it fixes itself. The person and the team both suffer, and the gap grows.',
        'A plan with no number or no date, so nobody can tell when it has worked.',
        'Forgetting to close the plan. Say clearly when it is over, or the worry stays.'
      ],
      uses: [
        'A drop after a move to new work, a new tool or a new manager.',
        'A personal issue showing up at work: offer support and flexibility, and keep the target realistic.',
        'A mismatch of role and strengths: sometimes the best plan is a different role.'
      ],
      interview: [
        { q: 'A strong performer’s output has dropped for six weeks. What do you do first?', a: 'Collect the facts over several weeks, then ask with those facts in a private 1:1 what has changed. Diagnose whether it is skill, motivation or an obstacle before choosing a fix.' },
        { q: 'What makes a performance improvement plan fair?', a: 'One clear, measurable target, a realistic time frame, real support (training, pairing, time), regular check-ins with notes, and a clear end, whether the plan is closed or escalated.' },
        { q: 'When should HR become involved?', a: 'Early, as advisers, so the process is fair and legal. A formal process starts only when support was given and the trend still does not improve.' }
      ]
    },
    'pp-team-reorg': {
      facts: [
        ['Impact map', 'For each person: what changes (manager, role, squad, nothing) and how much it matters to them'],
        ['Order of telling', 'Most affected first, in private; then small groups; then everyone; then in writing'],
        ['One day', 'Tell everyone within hours, so nobody hears about their own change as a rumour'],
        ['Decided vs open', 'Say what is still open. “Not decided yet, we will tell you by Friday” beats a guess']
      ],
      pitfalls: [
        'Announcing to everyone at once, so people learn about their own role change in front of colleagues.',
        'Spreading the talks over several days. The first people talk, and the rest hear a rumour.',
        'Arguing with people’s first reaction. Let them react, listen, and come back to it in the follow-up.',
        'Only following up with people who push back loudly, and missing the quiet ones.'
      ],
      uses: [
        'Splitting or merging teams, changing who reports to whom.',
        'Moving people to new projects or new locations.',
        'Any change that touches people’s role, manager or daily work.'
      ],
      interview: [
        { q: 'How would you tell a team about a reorg?', a: 'Map the impact on each person, tell the most affected first in private 1:1s, then small groups, then the whole team, all on one day, with a written FAQ and a follow-up 1:1 with each person.' },
        { q: 'Someone reacts angrily to news about their new role. What do you do?', a: 'Listen and acknowledge without arguing, explain why and what it means for them, say what is still open, and book a follow-up after they have had time to think.' },
        { q: 'Why say what is not yet decided?', a: 'People fill gaps with guesses, usually worse than reality. Being honest about what is open, and when it will be decided, builds trust.' }
      ]
    },
    'pp-first-90-days': {
      facts: [
        ['First 1:1s', 'Meet everyone in week 1 with the same open questions, so you compare like with like'],
        ['Skill and will', 'Per task: how able is the person, and how keen? It points to directing, coaching, supporting or delegating'],
        ['Time budget', 'Different approaches need different hours. Add them up and check they fit the time you really have'],
        ['Internal candidate', 'Someone who wanted your job: talk early, acknowledge it, and offer real scope']
      ],
      pitfalls: [
        'Changing things in week 1 before you understand why they are the way they are.',
        'One style for everyone: micromanaging experts and leaving new people alone.',
        'Planning more people time than you have, then cancelling 1:1s first.',
        'Avoiding the person who wanted the job. Avoidance turns disappointment into distance.'
      ],
      uses: [
        'Taking over an existing team as a new or promoted manager.',
        'A team that has grown and needs a fresh look at who needs what.',
        'A yearly review of how you spend your time as a manager.'
      ],
      interview: [
        { q: 'You inherit a team of six. What do you do in the first weeks?', a: 'Hold a first 1:1 with everyone, ask what to keep and what to change, watch real work, then map each person’s skill and will on their main task and choose an approach per person.' },
        { q: 'How do you handle a team member who applied for your job?', a: 'Talk to them first and early, acknowledge the disappointment honestly, and find real scope or a stretch that uses their strengths. Then follow through.' },
        { q: 'Your plan needs more hours than you have. What can you change?', a: 'Use the team: pair experts with new people as mentors, delegate more to people who are able and keen, and review the map often as people grow.' }
      ]
    },
    'pp-cross-team-conflict': {
      facts: [
        ['Manager to manager', 'Talk privately with the other team’s manager before escalating. Escalate together if you need to'],
        ['Shared facts', 'Agree on numbers (asks, capacity, waiting time) before talking about solutions'],
        ['Interests', 'What each team really needs behind its position, e.g. predictable dates vs fewer interruptions'],
        ['Load', 'Demand ÷ capacity. Above 100% means queues grow, whatever people do']
      ],
      pitfalls: [
        'Escalating to your boss first, so the other manager feels ambushed.',
        'Blaming people for a system problem: overload looks like laziness from the outside.',
        'Fixing the process but leaving the teams’ relationship damaged. Announce the change together.',
        'Choosing an option with no numbers, so nobody knows if it worked.'
      ],
      uses: [
        'One team depends on another team’s work (platform, data, design, legal).',
        'Two teams compete for the same people, budget or priorities.',
        'Blame or sarcasm between teams in chat or meetings.'
      ],
      interview: [
        { q: 'Your team keeps waiting on another team. What do you do?', a: 'Talk to the other manager privately, agree the facts with data, find each side’s interests, compare options with numbers, decide together, and announce it together to both teams.' },
        { q: 'When should you escalate a cross-team conflict?', a: 'When the two managers cannot solve it alone, for example it needs headcount or a change in priorities. Escalate together, with shared facts and options, not as a complaint.' },
        { q: 'How do you know the fix worked?', a: 'Pick a measure before you start, such as median waiting time, and compare it after a fixed period. Also check whether the blame between the teams has stopped.' }
      ]
    }
  });
})();
