/* Product Management track — Real world lessons (level 'pro'), builder B:
 * 1. launching a feature (tier, success criteria, readiness, rollout, day-7 and day-30 reviews),
 * 2. the feature-request flood (one inbox, problems not features, weigh, decide, close the loop),
 * 3. a product strategy on one page (diagnosis, who, how we win, bets, non-goals, metrics).
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step highlights the note
 * line(s) it illustrates, looked up by text with `at(...)` (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and every moving item is
 * placed explicitly), so a deep link or fast-forward lands on the same picture as playback.
 * Numbers are computed from the fixed data next to each lesson, with checks that throw if they drift.
 * The product (PlanPal), people, customers and all figures are fictional.
 * CSS: realworld.css + the shared pieces in advanced.css (every class and id prefixed prm-b-). */
(function () {
  'use strict';
  var P = 'prm-b-';
  var TONES = 'gray blue green red amber purple';
  var pid = function (s) {
    return [].concat(s).join(' ').trim().split(/\s+/).filter(Boolean).map(function (k) { return P + k; }).join(' ');
  };
  var I = function (id, x, y, html, o) { return LL.item(P + id, x, y, html, o); };
  var txt = function (a, id, h) { a.text(pid(id), h); };
  var tone = function (a, id, t) { a.rm(pid(id), TONES); if (t) a.add(pid(id), t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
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
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(pid(off));
    if (on.trim()) a.show(pid(on));
  };
  var FIG = '<svg class="prm-b-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="prm-b-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="prm-b-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="prm-b-eye" cx="27" cy="18.5" r="1.8"/><circle class="prm-b-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="prm-b-mo prm-b-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="prm-b-mo prm-b-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="prm-b-mo prm-b-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, c) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'prm-b-fig ' + (c || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(pid(id), 'prm-b-hap prm-b-sad'); if (m) a.add(pid(id), 'prm-b-' + m); };
  var bub = function (id, x, y, w, tail, c) { return I(id, x, y, '', { w: w, cls: 'prm-b-bub prm-b-' + tail + ' ' + (c || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Case: launching a feature ======================= */
  var lnCode = [
    '# A launch is not a deploy',
    'Code shipped + people know + help is ready',
    '',
    '# Pick a launch tier',
    'Tier 1 big · Tier 2 medium · Tier 3 quiet',
    '- Score reach, strategic value and risk',
    '',
    '# Success criteria, before launch',
    '- Adoption: 20% of active teams in 30 days',
    '- Guardrail: support tickets per 1k teams',
    '',
    '# Readiness, function by function',
    'Eng · Support · Marketing · Sales · Legal',
    '- One red item → fix it or move the date',
    '',
    '# Roll out in stages',
    'Beta → 10% → 50% → 100%, with gates',
    '',
    '# Launch day',
    '- Release note, in-app tip, segment email',
    '- One channel for issues; owner on call',
    '',
    '# Review at day 7 and day 30',
    '- Compare with the criteria, then decide',
    '- Write a short launch retro'
  ];
  var lnAt = finder('pd-launch', lnCode);
  var LN_SCORE = [['Reach · customers affected', 2], ['Strategic value', 3], ['Risk · change to habits', 1]];
  var LN_TOT = sum(LN_SCORE.map(function (s) { return s[1]; }));
  var LN_TIERS = [['Tier 1', 7, 'press, email to all, sales training, webinar', 'red'], ['Tier 2', 5, 'in-app tip, segment email, blog post', 'amber'], ['Tier 3', 3, 'release note only', 'gray']];
  var LN_TIER = LN_TIERS.findIndex(function (t) { return LN_TOT >= t[1]; });
  if (LN_TOT !== 6 || LN_TIER !== 1) throw new Error('pd-launch: tier');
  var LN_READY = [
    ['Engineering', 'Jordan', 'flag, monitoring, rollback plan', 'green'],
    ['Support', 'Sam', 'help article, saved replies, training', 'red'],
    ['Marketing', 'Rio', 'release note, in-app tip, email', 'green'],
    ['Sales', 'Ava', 'one-pager, demo script', 'amber'],
    ['Privacy & legal', 'Mina', 'no new personal data — checked', 'green']
  ];
  var lnCount = function (t) { return LN_READY.filter(function (r) { return r[3] === t; }).length; };
  if (lnCount('green') !== 3 || lnCount('amber') !== 1 || lnCount('red') !== 1) throw new Error('pd-launch: readiness');
  var LN_ROLL = [['Beta', '20 customers', '1 week', 'no blocker bugs'], ['10%', 'of teams', '3 days', 'errors < 1%'], ['50%', 'of teams', '3 days', 'tickets ≤ 5 / 1k'], ['100%', 'everyone', 'launch day', 'comms go out']];
  /* day 7: adoption so far, the straight-line pace needed for 20% by day 30, tickets per 1k teams */
  var LN_TARGET = 20, LN_D7 = 9.0, LN_PACE = Math.round(10 * LN_TARGET * 7 / 30) / 10, LN_TK7 = 6.1, LN_TK_MAX = 5;
  if (LN_PACE !== 4.7 || !(LN_D7 >= LN_PACE) || !(LN_TK7 > LN_TK_MAX)) throw new Error('pd-launch: day 7');
  /* day 30: [metric, value, target, higher is better] */
  var LN_D30 = [['Adoption · active teams using it', 22, 20, 1, '%'], ['Still using after 3 cycles', 64, 60, 1, '%'], ['Support tickets / 1k teams', 3.2, 5, 0, ''], ['Error rate', 0.3, 1, 0, '%']];
  var LN_OK = LN_D30.map(function (r) { return r[3] ? r[1] >= r[2] : r[1] <= r[2]; });
  if (!LN_OK.every(Boolean)) throw new Error('pd-launch: day 30');

  var LN_PEOPLE = [['mina', 'Mina', 'product manager', 'blue'], ['jordan', 'Jordan', 'engineering', 'green'], ['sam', 'Sam', 'support', 'amber'], ['rio', 'Rio', 'marketing', 'purple']];
  var LN_FX = [90, 270, 450, 630];
  var lnFigs = 'r1-mina r1-jordan r1-sam r1-rio';
  var lnPlace = function (a, xs) { LN_PEOPLE.forEach(function (p, k) { a.move(pid('r1-' + p[0]), xs[k], 268); }); };
  var lnRoll = function (n) {
    return '<div class="hd">Rollout · a feature flag opens the gate step by step</div><div class="prm-b-roll">' + LN_ROLL.map(function (r, k) {
      return '<div class="prm-b-stage ' + (k < n ? 'prm-b-done green' : k === n ? 'prm-b-now blue' : 'gray') + '"><b>' + r[0] + '</b>' + r[1] + '<em>' + r[2] + '</em><em>gate: ' + r[3] + '</em></div>';
    }).join('') + '</div>';
  };
  var LN_ALL = ['r1-hd', 'r1-feat', 'r1-t1', 'r1-score', 'r1-tiers', 'r1-crit', 'r1-ready', 'r1-move', 'r1-roll', 'r1-rn', 'r1-comms', 'r1-b', 'r1-d7', 'r1-d30', 'r1-sum', 'r1-moral',
    'r1-mina', 'r1-jordan', 'r1-sam', 'r1-rio'];
  S.push({
    level: 'pro', id: 'pd-launch', title: 'Case: Launching a Feature', pillar: 'Launch', file: 'launch-plan.md',
    tag: 'PlanPal launches <b>recurring plans</b>: pick a tier, set success criteria, check readiness, roll out in stages and <b>review</b> at day 7 and 30.',
    code: lnCode.join('\n'),
    html: I('r1-hd', 40, 14, '', { w: 560, cls: 'prm-b-strip blue hidden' }) +
      I('r1-feat', 200, 64, '<div class="prm-b-k">New feature</div><div class="prm-b-big">🔁 Recurring plans</div><div class="prm-b-sub">repeat a plan every week or month · code merged, behind a feature flag</div>', { w: 400, h: 108, cls: 'card blue prm-b-feat hidden' }) +
      I('r1-t1', 200, 186, 'Deployed ≠ launched: who knows, who can help?', { w: 400, cls: 'prm-b-tag amber hidden' }) +
      LN_PEOPLE.map(function (p, k) { return fig('r1-' + p[0], LN_FX[k], 268, p[1], p[2], p[3]); }).join('') +
      I('r1-score', 40, 66, '<div class="hd">Launch tier score · 1 (low) to 3 (high)</div><table class="prm-b-tbl">' +
        LN_SCORE.map(function (s) { return '<tr><td>' + s[0] + '</td><td class="prm-b-n">' + s[1] + ' / 3</td></tr>'; }).join('') +
        '<tr class="prm-b-tot"><td>Total</td><td class="prm-b-n">' + LN_TOT + ' / 9</td></tr></table>' +
        '<div class="prm-b-li amber" style="margin-top:10px">→ <b>' + LN_TIERS[LN_TIER][0] + '</b>: a medium launch, not a press event</div>', { w: 420, cls: 'card gray hidden' }) +
      I('r1-tiers', 490, 66, '<div class="hd">Tiers</div>' + LN_TIERS.map(function (t, k) {
        return '<div class="prm-b-li ' + (k === LN_TIER ? 'prm-b-warn' : '') + '"><b>' + t[0] + '</b> (score ≥ ' + t[1] + ')<br><small>' + t[2] + '</small></div>';
      }).join(''), { w: 270, cls: 'card gray hidden' }) +
      I('r1-crit', 110, 66, '<div class="hd">Success criteria · written before launch</div>' +
        '<div class="prm-b-li blue"><b>Adoption:</b> ≥ 20% of active teams create a recurring plan within 30 days</div>' +
        '<div class="prm-b-li blue"><b>Value:</b> ≥ 60% of those teams still use it after 3 cycles</div>' +
        '<div class="prm-b-li prm-b-warn"><b>Guardrail:</b> support tickets ≤ 5 per 1,000 active teams</div>' +
        '<div class="prm-b-li prm-b-warn"><b>Guardrail:</b> error rate below 1%</div>' +
        '<div class="prm-b-fict" style="margin-top:6px">targets are fictional</div>', { w: 580, cls: 'card blue hidden' }) +
      I('r1-ready', 40, 62, '<div class="hd">Readiness review · one week before launch</div><table class="prm-b-tbl"><tr><th>function</th><th>owner</th><th>ready means…</th><th>status</th></tr>' +
        LN_READY.map(function (r) {
          return '<tr class="' + (r[3] === 'red' ? 'prm-b-bad' : '') + '"><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td><span class="prm-b-dot ' + r[3] + '"></span>' +
            (r[3] === 'green' ? 'ready' : r[3] === 'amber' ? 'Friday' : 'not trained') + '</td></tr>';
        }).join('') + '</table>', { w: 720, cls: 'card gray hidden' }) +
      I('r1-move', 60, 300, '1 red → launch moves from Tuesday to Thursday; Sam’s team gets a 1-hour training', { w: 680, cls: 'prm-b-tag red hidden' }) +
      I('r1-roll', 40, 70, '', { w: 720, cls: 'card gray hidden' }) +
      I('r1-rn', 120, 272, 'Each gate is checked on the dashboard before the flag opens wider', { w: 560, cls: 'prm-b-tag gray hidden' }) +
      I('r1-comms', 30, 62, '<div class="hd">Launch day (Tier 2)</div>' +
        '<div class="prm-b-li purple">📝 Release note + short blog post</div>' +
        '<div class="prm-b-li purple">💡 In-app tip on the plan screen</div>' +
        '<div class="prm-b-li purple">✉️ Email to 1,900 teams that plan weekly</div>' +
        '<div class="prm-b-li amber">📚 Help article live, saved replies ready</div>' +
        '<div class="prm-b-li blue">💬 One #launch channel, Jordan on call</div>', { w: 420, cls: 'card gray hidden' }) +
      bub('r1-b', 400, 170, 300, 'br', 'amber') +
      I('r1-d7', 40, 62, '<div class="hd">Day 7 review</div>' +
        '<div class="prm-b-hb green"><span>Adoption so far</span><span class="prm-b-tr"><span class="prm-b-fl" style="display:block;width:' + LN_D7 * 4 + '%"></span></span><span class="prm-b-v">' + LN_D7.toFixed(1) + '%</span></div>' +
        '<div class="prm-b-hb gray"><span>Pace needed for 20%</span><span class="prm-b-tr"><span class="prm-b-fl" style="display:block;width:' + LN_PACE * 4 + '%"></span></span><span class="prm-b-v">' + LN_PACE + '%</span></div>' +
        '<div class="prm-b-hb red"><span>Tickets / 1k teams</span><span class="prm-b-tr"><span class="prm-b-fl" style="display:block;width:' + LN_TK7 * 10 + '%"></span></span><span class="prm-b-v">' + LN_TK7 + ' &gt; ' + LN_TK_MAX + '</span></div>' +
        '<div class="prm-b-li prm-b-no" style="margin-top:10px">Top ticket reason: “my repeat plan appears on the wrong day” — time zones</div>' +
        '<div class="prm-b-li prm-b-yes">Fix shipped on day 9; saved reply updated; tickets back to 3.0</div>', { w: 720, cls: 'card gray hidden' }) +
      I('r1-d30', 40, 62, '<div class="hd">Day 30 review</div><table class="prm-b-tbl"><tr><th>criterion</th><th class="prm-b-n">result</th><th class="prm-b-n">target</th><th></th></tr>' +
        LN_D30.map(function (r, k) {
          return '<tr><td>' + r[0] + '</td><td class="prm-b-n">' + r[1] + r[4] + '</td><td class="prm-b-n">' + (r[3] ? '≥ ' : '≤ ') + r[2] + r[4] + '</td><td class="' + (LN_OK[k] ? 'prm-b-ok">✓' : 'prm-b-x">✗') + '</td></tr>';
        }).join('') + '</table>' +
        '<div class="prm-b-li green" style="margin-top:10px"><b>Decision:</b> launch done. Two small follow-ups go to the backlog; the team moves on.</div>' +
        '<div class="prm-b-li"><b>Retro:</b> keep the readiness review; next time, train support before the beta.</div>', { w: 720, cls: 'card green hidden' }) +
      I('r1-sum', 40, 196, '<span class="chip amber">tier</span><span class="chip blue">criteria first</span><span class="chip red">readiness</span>' +
        '<span class="chip green">staged rollout</span><span class="chip purple">launch comms</span><span class="chip gray">day 7 · day 30</span>', { w: 720, cls: 'prm-b-row hidden' }) +
      moral('r1-moral', 'Launch = shipped + known + supported + measured'),
    steps: [
      { line: lnAt('# A launch is not a deploy', 'Code shipped'), say: 'Recurring plans are built and merged behind a flag. But <b>deployed is not launched</b>: customers must know, support must be ready, and someone must measure.', run: function (a) {
        txt(a, 'r1-hd', 'Feature done… <b>launch</b> not yet');
        lnPlace(a, LN_FX); mood(a, 'r1-mina r1-jordan r1-sam r1-rio', null);
        paint(a, LN_ALL, 'r1-hd r1-feat r1-t1 ' + lnFigs);
      }, wait: 4000 },
      { line: lnAt('# Pick a launch tier', 'Tier 1 big', '- Score reach'), say: 'Not every feature needs a big launch. A quick score — reach, strategic value, risk — gives <b>Tier 2</b>: in-app tip, segment email, blog post.', run: function (a) {
        paint(a, LN_ALL, 'r1-score r1-tiers');
      }, wait: 4200 },
      { line: lnAt('# Success criteria', '- Adoption', '- Guardrail'), say: 'Mina writes the <b>success criteria</b> before launch, so the day-30 review is a check, not a debate.', run: function (a) {
        paint(a, LN_ALL, 'r1-crit');
      }, wait: 4000 },
      { line: lnAt('# Readiness', 'Eng · Support', '- One red'), say: 'One week out, a <b>readiness review</b>: every function has an owner and a clear “ready”. Support is red — nobody is trained yet.', run: function (a) {
        paint(a, LN_ALL, 'r1-ready r1-move');
      }, wait: 4400 },
      { line: lnAt('# Roll out in stages', 'Beta →'), say: 'Roll out in <b>stages</b>: 20 beta customers, then 10%, 50%, 100% of teams. Each step opens only if its gate passes.', run: function (a) {
        txt(a, 'r1-roll', lnRoll(2));
        paint(a, LN_ALL, 'r1-roll r1-rn');
      }, wait: 4200 },
      { line: lnAt('# Launch day', '- Release note', '- One channel'), say: 'Launch day: the comms for Tier 2 go out, and every issue goes to <b>one channel</b> with an owner on call.', run: function (a) {
        txt(a, 'r1-b', 'Saved replies are ready. Anything odd → #launch, and I tag Jordan. <small>— Sam, support</small>');
        lnPlace(a, [90, 270, 640, 630]);
        mood(a, 'r1-sam', 'hap');
        paint(a, LN_ALL, 'r1-comms r1-b r1-sam');
      }, wait: 4200 },
      { line: lnAt('# Review at day 7', '- Compare with'), say: 'Day 7: adoption is ahead of pace, but tickets are <b>above the guardrail</b>. The cause is time zones; a fix ships on day 9.', run: function (a) {
        lnPlace(a, LN_FX);
        paint(a, LN_ALL, 'r1-d7');
      }, wait: 4400 },
      { line: lnAt('- Compare with', '- Write a short'), say: 'Day 30: every criterion is met. Mina <b>closes</b> the launch, logs two follow-ups, and runs a short retro.', run: function (a) {
        paint(a, LN_ALL, 'r1-d30');
      }, wait: 4200 },
      { line: lnAt('# A launch is not a deploy', '# Review at day 7'), say: 'A good launch is planned like a product: the right size, criteria first, people ready, a careful rollout and an honest review.', run: function (a) {
        txt(a, 'r1-hd', 'Recurring plans: <b>launched</b>');
        lnPlace(a, LN_FX); mood(a, 'r1-mina r1-jordan r1-sam r1-rio', 'hap');
        paint(a, LN_ALL, 'r1-hd r1-feat r1-sum r1-moral ' + lnFigs);
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Case: the feature-request flood ======================= */
  var rfCode = [
    '# The flood',
    '40 requests in a month, from everywhere',
    '',
    '# 1. One inbox',
    '- Log who, what, why, which customer',
    '',
    '# 2. Ask for the problem, not the feature',
    '“What were you trying to do?”',
    '',
    '# 3. Group by problem',
    '- Many asks, a few real problems',
    '',
    '# 4. Weigh, don’t just count',
    '- Accounts, revenue, fit with strategy',
    '',
    '# 5. Decide: now · next · later · no',
    '- Then order “now” with RICE or similar',
    '',
    '# 6. Close the loop',
    '- Tell people what you decided and why',
    '- Tell them again when it ships',
    '',
    '# Traps',
    '✗ The loudest voice wins',
    '✗ Building for one customer',
    '✗ Forgetting people who left silently'
  ];
  var rfAt = finder('pd-request-flood', rfCode);
  var RF_SRC = [['Support', 'amber'], ['Sales', 'blue'], ['Community', 'green'], ['Leaders', 'purple']];
  /* themes: [name, requests by source (support, sales, community, leaders), accounts, MRR of asking accounts $, fit, decision] */
  var RF_TH = [
    ['Weekly status reports', [6, 4, 3, 1], 11, 2100, 'yes', 0],
    ['Calendar sync', [5, 1, 2, 1], 8, 900, 'partly', 2],
    ['Admin permissions', [2, 5, 0, 1], 3, 6400, 'yes', 1],
    ['Dark mode', [3, 0, 2, 0], 5, 300, 'no', 3],
    ['One-offs', [2, 2, 0, 0], 4, 500, '—', 3]
  ];
  var RF_N = RF_TH.map(function (t) { return sum(t[1]); });
  var RF_BYSRC = RF_SRC.map(function (s, k) { return sum(RF_TH.map(function (t) { return t[1][k]; })); });
  if (sum(RF_N) !== 40 || RF_N.join() !== '14,9,8,5,4' || RF_BYSRC.join() !== '18,12,7,3') throw new Error('pd-request-flood: request data');
  var rfTop = function (col) { var best = 0; RF_TH.forEach(function (t, k) { if (t[col] > RF_TH[best][col]) best = k; }); return best; };
  if (rfTop(3) !== 2) throw new Error('pd-request-flood: weigh data');
  /* chips: one per request, grouped by theme; arrival order is a fixed shuffle */
  var RF_C = [];
  RF_TH.forEach(function (t, ti) { t[1].forEach(function (n, si) { for (var j = 0; j < n; j++) RF_C.push({ t: ti, s: si }); }); });
  var RF_ORDER = (function () {
    var o = range(RF_C.length), seed = 7;
    for (var k = o.length - 1; k > 0; k--) { seed = (seed * 1103515245 + 12345) % 2147483648; var j = seed % (k + 1); var tmp = o[k]; o[k] = o[j]; o[j] = tmp; }
    return o;
  })();
  var RF_POS = RF_C.map(function () { return 0; });
  RF_ORDER.forEach(function (c, k) { RF_POS[c] = k; });
  var CW = 30, CH = 14;
  var rfScatter = function (k) {
    var p = RF_POS[k], col = p % 10, row = Math.floor(p / 10);
    return [52 + col * 72 + ((row * 37 + col * 13) % 30), 72 + row * 66 + ((col * 29 + row * 11) % 34)];
  };
  var rfInbox = function (k) { var p = RF_POS[k]; return [56 + (p % 8) * 44, 104 + Math.floor(p / 8) * 46]; };
  var RF_SLOT = (function () { var seen = RF_TH.map(function () { return 0; }); return RF_C.map(function (c) { return seen[c.t]++; }); })();
  var RF_BASE = 316;
  var rfCol = function (t) { return 52 + t * 146; };
  var rfCluster = function (k) { return [rfCol(RF_C[k].t) + 36, RF_BASE - (RF_SLOT[k] + 1) * (CH + 3)]; };
  var rfChips = function (a, where) {
    RF_C.forEach(function (c, k) { var p = where(k); a.move(pid('r2-c' + k), p[0], p[1]); });
  };
  var RF_CHIPS = keys('r2-c', RF_C.length);
  var RF_ALL = ['r2-hd', 'r2-leg', 'r2-inbox', 'r2-log', 'r2-mina', 'r2-ava', 'r2-b1', 'r2-b2', 'r2-prob', 'r2-weigh', 'r2-wn', 'r2-board',
    'r2-mail', 'r2-tr0', 'r2-tr1', 'r2-tr2', 'r2-sum', 'r2-moral'].concat(RF_CHIPS, keys('r2-l', RF_TH.length));
  var DEC = [['Now', 'green'], ['Next', 'blue'], ['Later', 'amber'], ['No · not now', 'gray']];
  var DEC_WHY = [
    '14 asks, 11 accounts, fits strategy; discovery done',
    '3 big accounts, $6,400 MRR; interview them first',
    '9 asks; first check use of today’s integration',
    'dark mode: low value, revisit in July · one-offs: reply 1:1'
  ];
  S.push({
    level: 'pro', id: 'pd-request-flood', title: 'Case: The Feature-Request Flood', pillar: 'Backlog',
    file: 'requests.md',
    tag: '40 requests in a month. Collect them in <b>one inbox</b>, dig for the <b>problem</b>, weigh — don’t just count — then decide and <b>close the loop</b>.',
    code: rfCode.join('\n'),
    html: I('r2-hd', 40, 14, '', { w: 560, cls: 'prm-b-strip amber hidden' }) +
      I('r2-leg', 40, 350, RF_SRC.map(function (s, k) { return '<span class="chip ' + s[1] + '">' + s[0] + ' · ' + RF_BYSRC[k] + '</span>'; }).join(''), { w: 720, cls: 'prm-b-row hidden' }) +
      I('r2-inbox', 36, 64, '<span class="region-l">one inbox · 40 requests</span>', { w: 380, h: 272, cls: 'region hidden' }) +
      I('r2-log', 440, 64, '<div class="hd">Request #17</div>' +
        '<div class="prm-b-li"><b>From:</b> Ava (sales)</div>' +
        '<div class="prm-b-li"><b>Customer:</b> Northwind Studio · Team plan · 12 members</div>' +
        '<div class="prm-b-li"><b>Ask:</b> “Excel export of all plans”</div>' +
        '<div class="prm-b-li prm-b-warn"><b>Why:</b> ? — not asked yet</div>' +
        '<div class="prm-b-li"><b>Date · link:</b> 4 Nov · deal notes</div>', { w: 330, cls: 'card blue hidden' }) +
      RF_C.map(function (c, k) { var p = rfScatter(k); return I('r2-c' + k, p[0], p[1], '', { w: CW, h: CH, cls: 'prm-b-req ' + RF_SRC[c.s][1] + ' hidden' }); }).join('') +
      RF_TH.map(function (t, k) {
        return I('r2-l' + k, rfCol(k) - 14, RF_BASE + 6, '<b>' + RF_N[k] + '</b>' + t[0], { w: 130, cls: 'prm-b-lab hidden' });
      }).join('') +
      fig('r2-ava', 120, 268, 'Ava', 'sales', 'blue') +
      fig('r2-mina', 600, 268, 'Mina', 'product manager', 'purple') +
      bub('r2-b1', 100, 170, 240, 'bl', 'blue') +
      bub('r2-b2', 360, 170, 296, 'br', 'purple') +
      I('r2-prob', 170, 70, '', { w: 460, cls: 'prm-b-tag green hidden' }) +
      I('r2-weigh', 40, 62, '<div class="hd">Weigh, don’t just count · strategy: help 10–50 person teams plan and report</div><table class="prm-b-tbl"><tr><th>problem</th><th class="prm-b-n">asks</th><th class="prm-b-n">accounts</th><th class="prm-b-n">their MRR</th><th>fits strategy?</th></tr>' +
        RF_TH.map(function (t, k) {
          return '<tr class="' + (k === 2 ? 'prm-b-hi blue' : '') + '"><td>' + t[0] + '</td><td class="prm-b-n">' + RF_N[k] + '</td><td class="prm-b-n">' + t[2] + '</td><td class="prm-b-n">$' + fmt(t[3]) + '</td><td>' +
            (t[4] === 'yes' ? '<span class="prm-b-ok">✓ yes</span>' : t[4] === 'no' ? '<span class="prm-b-x">✗ no</span>' : t[4]) + '</td></tr>';
        }).join('') + '</table>', { w: 720, cls: 'card gray hidden' }) +
      I('r2-wn', 90, 312, 'By count, status reports lead. By revenue, permissions lead — 3 accounts, $6,400', { w: 620, cls: 'prm-b-tag blue hidden' }) +
      I('r2-board', 40, 62, '<div class="prm-b-board">' + DEC.map(function (d, k) {
        return '<div class="' + d[1] + '"><div class="hd">' + d[0] + '</div>' + RF_TH.map(function (t) {
          return t[5] === k ? '<div class="prm-b-li"><b>' + t[0] + '</b></div>' : '';
        }).join('') + '<div class="prm-b-li"><small>' + DEC_WHY[k] + '</small></div></div>';
      }).join('') + '</div>', { w: 720, cls: 'hidden' }) +
      I('r2-mail', 40, 62, '<div class="hd">Closing the loop · reply to Ava (and Northwind)</div><div class="prm-b-mail">' +
        '<p>Hi Ava — thanks for passing on Northwind’s request.</p>' +
        '<p>We grouped it with <b>13 similar asks</b>: teams need a weekly status report. That is our <b>Now</b> item this quarter.</p>' +
        '<p>It may not be an Excel export. Could Northwind join a 30-minute call to try a draft report?</p>' +
        '<p>I’ll tell you the day it ships. — Mina</p></div>', { w: 420, cls: 'card green hidden' }) +
      I('r2-tr0', 40, 62, '<div class="hd">✗ Loudest voice wins</div><div class="prm-b-li">A leader’s request is one input. Weigh it like the others — and explain the call.</div>', { w: 230, cls: 'card red hidden' }) +
      I('r2-tr1', 285, 62, '<div class="hd">✗ One-customer builds</div><div class="prm-b-li">A big deal asks for a custom feature. Build it only if it solves a shared problem.</div>', { w: 230, cls: 'card red hidden' }) +
      I('r2-tr2', 530, 62, '<div class="hd">✗ Silent leavers</div><div class="prm-b-li">People who churned don’t send requests. Read exit surveys and cancel reasons too.</div>', { w: 230, cls: 'card red hidden' }) +
      I('r2-sum', 40, 250, '<span class="chip amber">one inbox</span><span class="chip green">problem, not feature</span><span class="chip blue">group</span>' +
        '<span class="chip purple">weigh</span><span class="chip gray">decide</span><span class="chip green">close the loop</span>', { w: 720, cls: 'prm-b-row hidden' }) +
      moral('r2-moral', 'Requests are clues to problems — not a to-do list'),
    steps: [
      { line: rfAt('# The flood', '40 requests'), say: 'In one month PlanPal gets <b>40 feature requests</b> — from support tickets, sales calls, the community forum and leaders. Each one feels urgent.', run: function (a) {
        txt(a, 'r2-hd', '40 requests · every one “urgent”');
        rfChips(a, rfScatter);
        paint(a, RF_ALL, 'r2-hd r2-leg ' + RF_CHIPS.join(' '));
      }, wait: 4000 },
      { line: rfAt('# 1. One inbox', '- Log who'), say: 'Step one: put every request in <b>one inbox</b>, logged the same way — who asked, for which customer, and why.', run: function (a) {
        txt(a, 'r2-hd', 'One inbox, one format');
        rfChips(a, rfInbox);
        paint(a, RF_ALL, 'r2-hd r2-leg r2-inbox r2-log ' + RF_CHIPS.join(' '));
      }, wait: 4000 },
      { line: rfAt('# 2. Ask for the problem', '“What were you'), say: 'A request is a <b>solution</b> someone imagined. Ask what they were trying to do: the problem behind it.', run: function (a) {
        txt(a, 'r2-b1', 'Northwind needs an <b>Excel export</b> of all plans — urgently!');
        txt(a, 'r2-b2', 'What will they do with it? <small>“Their manager builds a status report every Monday — by hand, 1 hour.”</small>');
        txt(a, 'r2-prob', 'Problem: weekly status reporting takes too long');
        mood(a, 'r2-mina r2-ava', 'hap');
        a.move(pid('r2-mina'), 600, 268); a.move(pid('r2-b2'), 360, 170); a.css(pid('r2-b2'), 'width', '296px');
        paint(a, RF_ALL, 'r2-ava r2-mina r2-b1 r2-b2 r2-prob');
      }, wait: 4400 },
      { line: rfAt('# 3. Group by problem', '- Many asks'), say: 'Group by <b>problem</b>, not by wording. 40 requests shrink to 4 real problems and a few one-offs.', run: function (a) {
        txt(a, 'r2-hd', '40 asks → 4 problems + one-offs');
        rfChips(a, rfCluster);
        paint(a, RF_ALL, 'r2-hd ' + RF_CHIPS.join(' ') + ' ' + keys('r2-l', RF_TH.length).join(' '));
      }, wait: 4200 },
      { line: rfAt('# 4. Weigh', '- Accounts'), say: 'Now <b>weigh</b>: how many accounts, how much revenue, and does it fit the strategy? Counting alone would miss the permissions problem.', run: function (a) {
        paint(a, RF_ALL, 'r2-weigh r2-wn');
      }, wait: 4400 },
      { line: rfAt('# 5. Decide', '- Then order'), say: 'Decide in four buckets: <b>now, next, later, no</b>. Each has a reason you can say out loud. RICE can then order the Now column.', run: function (a) {
        paint(a, RF_ALL, 'r2-board');
      }, wait: 4400 },
      { line: rfAt('# 6. Close the loop', '- Tell people what', '- Tell them again'), say: '<b>Close the loop</b>: tell the person who asked what you decided and why — and invite the customer into discovery.', run: function (a) {
        txt(a, 'r2-b2', 'A clear “not now, because…” builds more trust than silence.');
        mood(a, 'r2-mina', 'hap');
        a.move(pid('r2-mina'), 660, 268);
        paint(a, RF_ALL, 'r2-mail r2-mina r2-b2');
        a.move(pid('r2-b2'), 480, 170);
        a.css(pid('r2-b2'), 'width', '250px');
      }, wait: 4400 },
      { line: rfAt('# Traps', '✗ The loudest', '✗ Building', '✗ Forgetting'), say: 'Three traps: the <b>loudest voice</b>, building for <b>one customer</b>, and forgetting the users who left without a word.', run: function (a) {
        a.move(pid('r2-mina'), 600, 268); a.move(pid('r2-b2'), 360, 170); a.css(pid('r2-b2'), 'width', '296px');
        paint(a, RF_ALL, 'r2-tr0 r2-tr1 r2-tr2 r2-sum r2-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Case: a product strategy on one page ======================= */
  var stCode = [
    '# Why one page',
    'A strategy: a few choices you can recall',
    '',
    '# 1. Diagnosis: what is really going on',
    '- Evidence, not wishes',
    '',
    '# 2. Who we serve — and who we don’t',
    '',
    '# 3. How we will win (guiding policy)',
    '',
    '# 4. Three bets, each with a metric',
    '',
    '# 5. Non-goals: what we will say no to',
    '',
    '# 6. Metrics: north star + inputs',
    '',
    '# Test it',
    '✗ A goal is not a strategy',
    '✗ Could any rival write the same page?',
    '✓ Does it help a team say no?',
    '',
    '# Keep it alive',
    '- Revisit each quarter; use it in reviews',
    'Kernel: diagnosis · policy · actions'
  ];
  var stAt = finder('pd-strategy', stCode);
  /* MRR by team size ($) and monthly churn (%) — fictional, matches the pricing lesson total */
  var ST_SEG = [['1–9 people', 12000, 4.0, 'gray'], ['10–50 people', 29000, 1.8, 'green'], ['51+ people', 9000, 6.5, 'red']];
  var ST_TOT = sum(ST_SEG.map(function (s) { return s[1]; }));
  var ST_SHARE = Math.round(100 * ST_SEG[1][1] / ST_TOT);
  if (ST_TOT !== 50000 || ST_SHARE !== 58) throw new Error('pd-strategy: segment data');
  var ST_NS = [3120, 4000], ST_UP = Math.round(100 * (ST_NS[1] - ST_NS[0]) / ST_NS[0]);
  if (ST_UP !== 28) throw new Error('pd-strategy: north star target');
  var ST_SEC = [
    ['Diagnosis', '10–50 person teams bring ' + ST_SHARE + '% of revenue and churn least. 51+ teams leave within months: they need admin we don’t have. We spread effort over everyone.', 'red'],
    ['Who we serve', 'Team leads at 10–50 person teams who plan every week. Not: big enterprises, solo users.', 'blue'],
    ['How we win', 'The easiest way for a mid-size team to plan the week and report on it — no setup, no admin team.', 'purple'],
    ['Three bets', '① Weekly status reports ② plan templates ③ light permissions for up to 50 people', 'amber'],
    ['Non-goals', 'No enterprise suite this year · no new mobile app · no one-customer custom work', 'gray'],
    ['Metrics', 'North star: weekly active planning teams ' + fmt(ST_NS[0]) + ' → ' + fmt(ST_NS[1]) + ' (+' + ST_UP + '%) · inputs per bet', 'green']
  ];
  var stDoc = function (n) {
    return '<div class="prm-b-dt">PlanPal · product strategy 2027 (one page)</div>' + ST_SEC.map(function (s, k) {
      return '<div class="prm-b-sec ' + s[2] + (k >= n ? ' prm-b-todo' : k === n - 1 ? ' prm-b-new' : '') + '"><i>' + (k + 1) + '</i><span><b>' + s[0] + '</b>' + (k < n ? ' · ' + s[1] : '') + '</span></div>';
    }).join('');
  };
  var ST_MAX = Math.max.apply(null, ST_SEG.map(function (s) { return s[2]; }));
  var stChart = '<div class="hd">Evidence · by team size</div><div class="prm-b-sub">monthly churn (bar) · share of MRR</div><div class="prm-b-vbar">' + ST_SEG.map(function (s) {
    return '<div class="' + s[3] + '"><b>' + s[2].toFixed(1) + '%</b><i style="height:' + Math.round(80 * s[2] / ST_MAX) + 'px"></i>' + s[0] + '<br>' + Math.round(100 * s[1] / ST_TOT) + '% MRR</div>';
  }).join('') + '</div><div class="prm-b-fict" style="margin-top:6px">fictional data</div>';
  var ST_SIDE = [
    '<div class="hd">Without a strategy</div><div class="prm-b-li prm-b-no">A roadmap of 14 features, each with its own fan</div><div class="prm-b-li prm-b-no">Every request is “strategic”</div><div class="prm-b-li prm-b-no">Teams can’t say why one thing beats another</div>',
    stChart,
    '<div class="hd">Choosing who</div><div class="prm-b-li">Naming who you <b>don’t</b> serve is what makes it a choice.</div><div class="prm-b-li">Large firms can still buy — we just won’t build for them this year.</div>',
    '<div class="hd">Guiding policy</div><div class="prm-b-li">One sentence that rules out options. It turns the diagnosis into a direction.</div><div class="prm-b-li">Leadership track: where to play, how to win.</div>',
    '<div class="hd">Bets, not promises</div><div class="prm-b-li">① % of teams sending a weekly report</div><div class="prm-b-li">② time to first plan</div><div class="prm-b-li">③ churn of 30–50 person teams</div><div class="prm-b-li">Each bet may fail — the metric tells you.</div>',
    '<div class="hd">Saying no in advance</div><div class="prm-b-li">Non-goals end debates before they start.</div><div class="prm-b-li">Dark mode? Enterprise sign-on? “Not this year — see page 1.”</div>',
    '<div class="hd">Metrics</div><div class="prm-b-li green">★ ' + fmt(ST_NS[0]) + ' → ' + fmt(ST_NS[1]) + ' weekly active planning teams</div><div class="prm-b-li">One input metric per bet, owned by one team.</div>',
    '<div class="hd">Test the page</div><div class="prm-b-li prm-b-no">✗ “Be the #1 planning tool” — a goal, not a strategy</div><div class="prm-b-li prm-b-no">✗ Could a rival sign this page unchanged?</div><div class="prm-b-li prm-b-yes">✓ Helps a team say no to dark mode</div><div class="prm-b-li prm-b-yes">✓ Diagnosis backed by data</div>',
    '<div class="hd">Keep it alive</div><div class="prm-b-li">Quarterly: check the diagnosis and the bets’ metrics.</div><div class="prm-b-li">Open every roadmap review with this page.</div><div class="prm-b-li"><b>Kernel</b> (Rumelt): diagnosis · guiding policy · coherent actions</div>'
  ];
  var ST_ALL = ['r3-hd', 'r3-doc', 'r3-side', 'r3-moral'];
  var stShow = function (a, n, side, extra) {
    txt(a, 'r3-doc', stDoc(n));
    txt(a, 'r3-side', ST_SIDE[side]);
    paint(a, ST_ALL, 'r3-doc r3-side ' + (extra || ''));
  };
  S.push({
    level: 'pro', id: 'pd-strategy', title: 'Case: A Product Strategy on One Page', pillar: 'Strategy', file: 'strategy.md',
    tag: 'Mina writes PlanPal’s strategy on <b>one page</b>: diagnosis, who we serve, how we win, three bets, <b>non-goals</b> and metrics.',
    code: stCode.join('\n'),
    html: I('r3-hd', 40, 14, '', { w: 560, cls: 'prm-b-strip purple hidden' }) +
      I('r3-doc', 30, 44, '', { w: 450, cls: 'prm-b-doc hidden' }) +
      I('r3-side', 500, 44, '', { w: 270, cls: 'card gray hidden' }) +
      moral('r3-moral', 'A strategy is the choices that make the roadmap obvious'),
    steps: [
      { line: stAt('# Why one page', 'A strategy:'), say: 'Without a strategy, a roadmap is a list of features with fans. A <b>one-page</b> strategy is a short set of choices everyone can remember.', run: function (a) {
        stShow(a, 0, 0);
      }, wait: 4000 },
      { line: stAt('# 1. Diagnosis', '- Evidence'), say: 'Start with a <b>diagnosis</b> from evidence: mid-size teams bring 58% of revenue and churn least; big teams leave fast.', run: function (a) {
        stShow(a, 1, 1);
      }, wait: 4400 },
      { line: stAt('# 2. Who we serve'), say: 'Choose <b>who</b> you serve — and say who you don’t. That is what makes it a choice.', run: function (a) {
        stShow(a, 2, 2);
      }, wait: 4000 },
      { line: stAt('# 3. How we will win'), say: 'The <b>guiding policy</b>: one sentence on how you will win for them, which rules many options out.', run: function (a) {
        stShow(a, 3, 3);
      }, wait: 4000 },
      { line: stAt('# 4. Three bets'), say: 'Three <b>bets</b>, each with a metric. They are bets because they can fail — the metric tells you early.', run: function (a) {
        stShow(a, 4, 4);
      }, wait: 4200 },
      { line: stAt('# 5. Non-goals'), say: '<b>Non-goals</b> are the most useful line on the page: they end arguments before they start.', run: function (a) {
        stShow(a, 5, 5);
      }, wait: 4000 },
      { line: stAt('# 6. Metrics'), say: 'Finish with <b>metrics</b>: the north star target and one input per bet, each owned by a team.', run: function (a) {
        stShow(a, 6, 6);
      }, wait: 4000 },
      { line: stAt('# Test it', '✗ A goal', '✗ Could any', '✓ Does it help'), say: '<b>Test</b> the page: a goal is not a strategy, a page any rival could sign is too vague, and a good one helps a team say no.', run: function (a) {
        stShow(a, 6, 7);
      }, wait: 4400 },
      { line: stAt('# Keep it alive', '- Revisit', 'Kernel:'), say: 'Keep it <b>alive</b>: revisit each quarter and open every roadmap review with it. Diagnosis, policy, actions — Rumelt’s kernel.', run: function (a) {
        stShow(a, 6, 8, 'r3-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pd-launch': {
      facts: [
        ['Launch tier', 'a size for the launch (big, medium, quiet) picked from reach, strategic value and risk; it sets the comms and effort'],
        ['Success criteria', 'adoption, value and guardrail targets written before launch and checked at fixed review dates'],
        ['Readiness review', 'each function (engineering, support, marketing, sales, legal) has an owner and a clear definition of “ready”'],
        ['Feature flag', 'lets you turn a feature on for a share of users and off again without a new deploy'],
        ['Launch retro', 'a short review of what to keep and change for the next launch']
      ],
      pitfalls: [
        'Treating “merged to main” as the launch.',
        'Training support after customers start asking.',
        'Announcing to everyone before the rollout reaches 100%.',
        'No success criteria, so every result can be called a success.'
      ],
      uses: [
        'A one-page launch plan for each feature: tier, criteria, owners, rollout, comms, review dates.',
        'A shared launch calendar so marketing and support are not surprised.',
        'AI-specific launch risks (kill switches for model behaviour) are covered in the AI Product Management track.'
      ],
      interview: [
        { q: 'Your launch is in two days and support is not ready. What do you do?', a: 'Treat it as a red item: move the date a little or narrow the rollout, and get support trained with a help article and saved replies before customers can see it.' },
        { q: 'How do you know if a launch worked?', a: 'Compare the results at day 7 and day 30 with the success criteria written before launch — adoption, continued use and guardrails — then decide to iterate, invest more or move on.' }
      ]
    },
    'pd-request-flood': {
      facts: [
        ['Single intake', 'one place and one format for requests from every channel, linked to the customer and the reason'],
        ['Problem framing', 'asking “what were you trying to do?” turns a requested feature into a problem you can solve in several ways'],
        ['Weighing', 'number of requests is only one signal; accounts, revenue at risk, segment and strategy fit matter more'],
        ['Now / next / later / no', 'simple buckets that make decisions visible; a framework like RICE can then order items within a bucket'],
        ['Closing the loop', 'telling requesters the decision and the reason, and again when something ships']
      ],
      pitfalls: [
        'A public vote board where the most active users decide the roadmap.',
        'Saying “it’s on the list” to everything — a silent no.',
        'Custom features for one large customer that nobody else needs.',
        'Only listening to current users and missing why people left.'
      ],
      uses: [
        'A monthly request review with support and sales, ending with decisions and replies.',
        'Tagging requests by problem and segment so patterns show up over time.',
        'Inviting the requesting customers into discovery interviews for the “now” items.'
      ],
      interview: [
        { q: 'Your CEO forwards a request from a friend’s company. How do you handle it?', a: 'Log it like any other, find the underlying problem, weigh it against the strategy and other requests, then explain the decision to the CEO with the evidence.' },
        { q: 'Sales says a deal needs a custom feature. What questions do you ask?', a: 'What problem does it solve? Do other customers have it? What is the deal worth versus the cost to build and maintain? Is there a non-custom way to meet the need?' }
      ]
    },
    'pd-strategy': {
      facts: [
        ['Kernel of strategy', 'Richard Rumelt’s idea: a diagnosis, a guiding policy and coherent actions'],
        ['Diagnosis', 'a clear, evidence-based account of the key challenge — not a list of goals'],
        ['Non-goals', 'explicit things you will not do; they make the choices real'],
        ['Bets', 'a few big pieces of work, each with a metric that shows whether it is working'],
        ['Product vs company strategy', 'company strategy chooses markets and how to win (see the Leadership track); product strategy turns that into choices for one product']
      ],
      pitfalls: [
        'Writing goals (“be #1”, “grow 50%”) and calling them a strategy.',
        'Trying to serve every segment equally.',
        'A strategy so vague any competitor could sign it.',
        'Writing it once and never using it in roadmap decisions.'
      ],
      uses: [
        'Open quarterly planning with the one-pager; check each roadmap item against the bets and non-goals.',
        'Use the non-goals list when answering feature requests.',
        'Share it with new team members on day one.'
      ],
      interview: [
        { q: 'What is the difference between a goal and a strategy?', a: 'A goal says what you want (grow revenue 30%). A strategy explains how, based on a diagnosis of the situation, and which choices you make — including what you will not do.' },
        { q: 'How do you know your strategy is working?', a: 'Each bet has a metric; review them each quarter alongside the north star, and recheck whether the diagnosis still holds.' }
      ]
    }
  });
})();
