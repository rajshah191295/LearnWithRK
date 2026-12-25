/* Site Reliability Engineering track: Foundations lessons (level 'core'):
 * what SRE is, SLI / SLO / SLA, counting nines, error budgets.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; step `line` values are 0-indexed note lines
 * (plain numbers, so the Japanese copy, which keeps one string per line, stays aligned).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest;
 * wires() draws exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Companies and people are fictional. CSS: core.css (every class and id starts with tsre-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var fmt = function (s) { var args = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="tsre-li">' + h + '</div>'; };
  var side = function (a, id, h, lines) { a.text(id, hd(h) + lines.map(li).join('')); };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral tsre-moral hidden' }); };
  var check = function (ok, name) { if (!ok) throw new Error('sre-data-' + name); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var near = function (x, y) { return Math.abs(x - y) < 1e-9; };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var S = [];

  /* ======================= 1. What SRE is ======================= */
  /* scaling: traffic (millions of users) vs people needed for manual ops vs an automated team */
  var SC_USERS = [1, 2, 4, 8];
  var SC_MANUAL = SC_USERS.map(function (u) { return u * 2; });
  var SC_AUTO = [2, 3, 3, 4];
  check(SC_MANUAL[3] === 16 && SC_AUTO[3] === 4, 'what-is-sre-scale');
  /* the user's path: phone network, home ISP, your service */
  var PATH = [['Mobile network', 99.0], ['Home ISP', 99.9], ['Your service', 99.99]];
  var PATH_ALL = PATH.reduce(function (p, s) { return p * s[1] / 100; }, 1) * 100;
  check(Math.abs(PATH_ALL - 98.89) < 0.01, 'what-is-sre-path');
  var A_ALL = ['tsre-a-title', 'tsre-a-dev', 'tsre-a-ops', 'tsre-a-wall', 'tsre-a-sre', 'tsre-a-th', 'tsre-a-tops', 'tsre-a-teng', 'tsre-a-tcap',
    'tsre-a-ch', 'tsre-a-leg', 'tsre-a-p0', 'tsre-a-p1', 'tsre-a-p2', 'tsre-a-pall', 'tsre-a-prs', 'tsre-a-devops', 'tsre-a-srebox', 'tsre-a-side', 'tsre-a-moral']
    .concat([0, 1, 2, 3].map(function (k) { return 'tsre-a-m' + k; }), [0, 1, 2, 3].map(function (k) { return 'tsre-a-u' + k; }),
      [0, 1, 2, 3].map(function (k) { return 'tsre-a-x' + k; }));
  var A_W = ['tsre-a-w0', 'tsre-a-w1', 'tsre-a-w2', 'tsre-a-w3', 'tsre-a-w4'];
  var A_CH = [0, 1, 2, 3].map(function (k) { return 'tsre-a-m' + k + ' tsre-a-u' + k + ' tsre-a-x' + k; }).join(' ') + ' tsre-a-ch tsre-a-leg';
  var A_PATH = 'tsre-a-p0 tsre-a-p1 tsre-a-p2 tsre-a-pall';
  var chBase = 330, chUnit = 14;
  S.push({
    level: 'core', id: 'what-is-sre', title: 'What Site Reliability Engineering Is', pillar: 'Basics', file: 'sre.md',
    tag: 'SRE runs production with <b>software engineering</b>: one shared reliability target instead of a fight between Dev and Ops.',
    code: [
      '# Site Reliability Engineering (SRE)',
      'Software engineering applied to running production',
      'Started at Google around 2003 (Ben Treynor Sloss)',
      '',
      '# The old split',
      'Dev: ship features fast',
      'Ops: keep the system stable, so change slowly',
      'Same system, opposite goals → friction',
      '',
      '# The SRE answer',
      'One shared, measurable reliability target',
      'Cap manual ops work at about 50% of time',
      'Spend the rest on engineering: automation, fixes',
      '',
      '# Why it must scale',
      'Manual ops grows with traffic; code does not',
      '',
      '# 100% is the wrong target',
      'Users cannot tell 99.99% from 100%',
      'Each extra nine costs far more',
      '',
      '# The core practices (this track)',
      'SLOs · error budgets · toil · incidents · postmortems',
      '',
      '# SRE and DevOps',
      'DevOps: a culture of shared ownership',
      'SRE: one concrete way to practise it'
    ].join('\n'),
    html: svg(
      wire('tsre-a-w0', 'M 220 120 L 290 120', { cls: 'tsre-wred', marker: 'none' }) +
      wire('tsre-a-w1', 'M 130 170 L 210 236', {}) + wire('tsre-a-w2', 'M 390 170 L 310 236', {}) +
      wire('tsre-a-w3', 'M 172 160 L 200 160', {}) + wire('tsre-a-w4', 'M 352 160 L 380 160', {})) +
      I('tsre-a-title', 40, 110, '<b>SRE</b><small>Site Reliability Engineering</small>', { w: 440, cls: 'tsre-mid hidden' }) +
      I('tsre-a-dev', 40, 70, hd('Dev team') + '<div class="row"><span class="chip blue">ship features</span></div>', { w: 180, cls: 'card blue hidden' }) +
      I('tsre-a-ops', 300, 70, hd('Ops team') + '<div class="row"><span class="chip amber">keep it stable</span></div>', { w: 180, cls: 'card amber hidden' }) +
      I('tsre-a-wall', 196, 30, 'change = risk', { w: 128, cls: 'tsre-tag red hidden' }) +
      I('tsre-a-sre', 150, 240, hd('SRE') + '<div class="row"><span class="chip green">shared target: 99.9%</span></div>', { w: 220, cls: 'card green hidden' }) +
      I('tsre-a-th', 40, 318, 'An SRE’s week', { w: 440, cls: 'tsre-cap hidden' }) +
      I('tsre-a-tops', 40, 342, '<span>ops work ≤ 50%</span>', { w: 220, h: 34, cls: 'tsre-seg amber hidden' }) +
      I('tsre-a-teng', 260, 342, '<span>engineering ≥ 50%</span>', { w: 220, h: 34, cls: 'tsre-seg green hidden' }) +
      I('tsre-a-tcap', 236, 382, 'cap', { w: 48, cls: 'tsre-tag amber hidden' }) +
      I('tsre-a-ch', 40, 40, 'People needed to run the service', { w: 440, cls: 'tsre-cap hidden' }) +
      SC_USERS.map(function (u, k) {
        var x = 70 + k * 105;
        return I('tsre-a-m' + k, x, chBase - SC_MANUAL[k] * chUnit, '<span>' + SC_MANUAL[k] + '</span>', { w: 36, h: SC_MANUAL[k] * chUnit, cls: 'tsre-col amber hidden' }) +
          I('tsre-a-u' + k, x + 40, chBase - SC_AUTO[k] * chUnit, '<span>' + SC_AUTO[k] + '</span>', { w: 36, h: SC_AUTO[k] * chUnit, cls: 'tsre-col green hidden' }) +
          I('tsre-a-x' + k, x - 10, chBase + 6, fmt('{0} M users', u), { w: 96, cls: 'tsre-ax tsre-c hidden' });
      }).join('') +
      I('tsre-a-leg', 40, 366, '<span class="chip amber">manual ops</span> <span class="chip green">automated (SRE)</span>', { w: 440, cls: 'tsre-c hidden' }) +
      PATH.map(function (p, k) {
        return I('tsre-a-p' + k, 30 + k * 172, 130, '<b>' + p[0] + '</b><small>' + p[1] + '%</small>', { w: 142, h: 60, cls: 'tsre-node ' + (k === 2 ? 'green' : 'gray') + ' hidden' });
      }).join('') +
      I('tsre-a-pall', 80, 220, fmt('What the user feels: {0}%', PATH_ALL.toFixed(2)), { w: 360, cls: 'tsre-tag blue hidden' }) +
      I('tsre-a-prs', 30, 60, hd('The practices in this track') +
        '<div class="row"><span class="chip blue">SLIs &amp; SLOs</span><span class="chip green">error budgets</span><span class="chip amber">toil</span></div>' +
        '<div class="row"><span class="chip red">incidents &amp; on-call</span><span class="chip purple">blameless postmortems</span></div>', { w: 460, cls: 'card gray hidden' }) +
      I('tsre-a-devops', 30, 220, hd('DevOps') + li('a culture: Dev and Ops share ownership'), { w: 220, cls: 'card blue hidden' }) +
      I('tsre-a-srebox', 270, 220, hd('SRE') + li('a concrete way: targets, budgets, roles'), { w: 220, cls: 'card green hidden' }) +
      I('tsre-a-side', 530, 24, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-a-moral', 10, 396, 510, 'Run production like a software problem'),
    steps: [
      { line: [0, 1, 2], say: '<b>Site Reliability Engineering</b> (SRE) treats running production as a software problem. Google started it around 2003.', run: function (a) {
        side(a, 'tsre-a-side', 'What it is', ['Engineers who write code to keep services <b>reliable</b>, fast and efficient.', 'Today many companies have SRE teams or SRE roles.']);
        paint(a, A_ALL, 'tsre-a-title tsre-a-side'); wires(a, A_W, '');
      }, wait: 3600 },
      { line: [4, 5, 6, 7], say: 'The old split: <b>Dev</b> is rewarded for shipping, <b>Ops</b> for stability. Every release becomes a fight.', run: function (a) {
        side(a, 'tsre-a-side', 'The old split', ['Dev pushes changes; Ops sees each change as a risk.', 'Releases slow down, blame grows, nobody owns the whole.']);
        paint(a, A_ALL, 'tsre-a-dev tsre-a-ops tsre-a-wall tsre-a-side'); wires(a, A_W, 'tsre-a-w0');
        a.send('tsre-a-dev', 'tsre-a-wall', 'release', 'bad');
      }, wait: 3800 },
      { line: [9, 10], say: 'SRE replaces opinions with <b>one shared, measurable target</b> that both sides agree on, such as 99.9% of requests good.', run: function (a) {
        side(a, 'tsre-a-side', 'One target', ['The target is set from what <b>users</b> need.', 'Above it: ship faster. Below it: slow down and fix.']);
        paint(a, A_ALL, 'tsre-a-dev tsre-a-ops tsre-a-sre tsre-a-side'); wires(a, A_W, 'tsre-a-w1 tsre-a-w2');
        a.flash('tsre-a-sre');
      }, wait: 3800 },
      { line: [11, 12], say: 'SREs <b>cap manual ops work</b> at about half their time; the rest goes to engineering that removes future work.', run: function (a) {
        side(a, 'tsre-a-side', 'The 50% cap', ['Tickets, pages and manual tasks: at most about half.', 'If ops work grows past it, the team pushes work back or automates.']);
        paint(a, A_ALL, 'tsre-a-sre tsre-a-th tsre-a-tops tsre-a-teng tsre-a-tcap tsre-a-side'); wires(a, A_W, '');
      }, wait: 3800 },
      { line: [14, 15], say: fmt('When traffic grows {0}×, manual ops needs {0}× the people ({1} → {2}); automated operations grows far slower ({3} → {4}).', SC_USERS[3], SC_MANUAL[0], SC_MANUAL[3], SC_AUTO[0], SC_AUTO[3]), run: function (a) {
        side(a, 'tsre-a-side', 'Why it must scale', ['People do not scale with traffic; code does.', 'Fictional numbers, but the shape is real.']);
        paint(a, A_ALL, A_CH + ' tsre-a-side'); wires(a, A_W, '');
        a.flash('tsre-a-m3');
      }, wait: 4000 },
      { line: [17, 18], say: fmt('A user reaches you through other systems. Even if your service is 99.99%, they feel about {0}%.', PATH_ALL.toFixed(2)), run: function (a) {
        side(a, 'tsre-a-side', '100% is the wrong target', ['The phone network and the home ISP fail more often than you.', 'Your last nine is invisible to the user.']);
        paint(a, A_ALL, A_PATH + ' tsre-a-side'); wires(a, A_W, 'tsre-a-w3 tsre-a-w4');
      }, wait: 4000 },
      { line: [19], say: 'Each extra nine needs more redundancy, slower releases and more people, so pick the <b>lowest target users are happy with</b>.', run: function (a) {
        side(a, 'tsre-a-side', 'Each nine costs more', ['More regions, more automation, more careful change.', 'Reliability is a feature with a price, not a free extra.']);
        paint(a, A_ALL, A_PATH + ' tsre-a-side'); wires(a, A_W, 'tsre-a-w3 tsre-a-w4');
        a.flash('tsre-a-p2');
      }, wait: 3800 },
      { line: [21, 22], say: 'The core practices of SRE, and the rest of this track: <b>SLOs, error budgets, toil, incidents and postmortems</b>.', run: function (a) {
        side(a, 'tsre-a-side', 'Map of the track', ['Foundations: targets and budgets.', 'Then signals, alerts, on-call, incidents and safe releases.']);
        paint(a, A_ALL, 'tsre-a-prs tsre-a-side'); wires(a, A_W, '');
      }, wait: 3600 },
      { line: [24, 25, 26], say: 'DevOps is the culture of shared ownership; SRE is <b>one concrete way to practise it</b>, with numbers, roles and rules.', run: function (a) {
        side(a, 'tsre-a-side', 'SRE and DevOps', ['They are not rivals.', 'Many teams use DevOps culture and SRE practices together.']);
        paint(a, A_ALL, 'tsre-a-prs tsre-a-devops tsre-a-srebox tsre-a-side tsre-a-moral'); wires(a, A_W, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. SLI, SLO and SLA ======================= */
  var SL_SEEN = 1003000, SL_HEALTH = 3000, SL_VALID = SL_SEEN - SL_HEALTH;
  var SL_ERR = 600, SL_SLOW = 200, SL_GOOD = SL_VALID - SL_ERR - SL_SLOW;
  var SL_SLI = 100 * SL_GOOD / SL_VALID;
  var SL_SLO = 99.9, SL_SLA = 99.5;
  check(SL_VALID === 1000000 && SL_GOOD === 999200 && near(SL_SLI, 99.92), 'sli');
  /* the same month measured at three places */
  var SL_TAP = [['server', 99.95], ['load balancer', 99.92], ['client app', 99.8]];
  /* ruler: 99.0% .. 100% over 440 px from x=40 */
  var rx = function (p) { return Math.round(40 + (p - 99) * 440); };
  var B_ALL = ['tsre-b-users', 'tsre-b-api', 'tsre-b-cnt', 'tsre-b-bad', 'tsre-b-rule', 'tsre-b-r0', 'tsre-b-r1', 'tsre-b-slo', 'tsre-b-act', 'tsre-b-sla', 'tsre-b-cred',
    'tsre-b-lb', 'tsre-b-t0', 'tsre-b-t1', 'tsre-b-t2', 'tsre-b-kinds', 'tsre-b-buf', 'tsre-b-side', 'tsre-b-moral'];
  var B_W = ['tsre-b-w0', 'tsre-b-w1', 'tsre-b-w2'];
  var B_RULE = 'tsre-b-rule tsre-b-r0 tsre-b-r1';
  var cnt = function (a, mode) {
    var rows = '<div class="field"><i>requests seen</i><b>' + num(SL_SEEN) + '</b></div>' +
      '<div class="field"><i>health checks (not valid)</i><b>−' + num(SL_HEALTH) + '</b></div>' +
      '<div class="field"><i>valid</i><b>' + num(SL_VALID) + '</b></div>';
    if (mode > 0) rows += '<div class="field"><i>good</i><b>' + num(SL_GOOD) + '</b></div>' +
      '<div class="field tsre-hl"><i>SLI = good ÷ valid</i><b>' + SL_SLI.toFixed(2) + '%</b></div>';
    a.text('tsre-b-cnt', hd('Checkout · 30 days') + rows);
  };
  S.push({
    level: 'core', id: 'sli-slo-sla', title: 'SLI, SLO and SLA', pillar: 'Targets', file: 'targets.md',
    tag: 'An <b>SLI</b> measures what users feel, an <b>SLO</b> is your target for it, an <b>SLA</b> is the looser promise in a contract.',
    code: [
      '# SLI · service level indicator',
      'A measurement of what users feel',
      'SLI = good events ÷ valid events × 100',
      'Example: checkout requests that succeed in < 500 ms',
      '',
      '# SLO · service level objective',
      'Your internal target for an SLI, over a window',
      'Example: 99.9% of checkouts good, rolling 30 days',
      '',
      '# SLA · service level agreement',
      'A contract with customers, with a penalty',
      'Set looser than the SLO: 99.5% → service credit',
      '',
      '# Good SLIs',
      'Measured close to the user (load balancer, client)',
      'Availability, latency, correctness, freshness',
      '',
      '# Order of strictness',
      'SLA (loosest) < SLO < what you actually achieve'
    ].join('\n'),
    html: svg(wire('tsre-b-w0', 'M 140 95 L 330 95', {}) + wire('tsre-b-w1', 'M 140 95 L 200 95', {}) + wire('tsre-b-w2', 'M 330 95 L 380 95', {})) +
      I('tsre-b-users', 30, 70, '<b>Users</b><small>Kaede Shop app</small>', { w: 110, h: 50, cls: 'tsre-node blue hidden' }) +
      I('tsre-b-api', 330, 70, '<b>Checkout API</b><small>/pay</small>', { w: 150, h: 50, cls: 'tsre-node green hidden' }) +
      I('tsre-b-lb', 200, 70, '<b>Load balancer</b>', { w: 130, h: 50, cls: 'tsre-node gray hidden' }) +
      I('tsre-b-cnt', 30, 150, '', { w: 300, cls: 'card gray hidden' }) +
      I('tsre-b-bad', 340, 150, hd('Not good') + '<div class="field"><i>errors (5xx)</i><b>' + SL_ERR + '</b></div>' +
        '<div class="field"><i>slower than 500 ms</i><b>' + SL_SLOW + '</b></div>', { w: 170, cls: 'card red hidden' }) +
      I('tsre-b-rule', 40, 300, '', { w: 440, h: 8, cls: 'tsre-rule hidden' }) +
      I('tsre-b-r0', 20, 314, '99.0%', { w: 40, cls: 'tsre-ax tsre-c hidden' }) +
      I('tsre-b-r1', 460, 314, '100%', { w: 40, cls: 'tsre-ax tsre-c hidden' }) +
      I('tsre-b-sla', rx(SL_SLA) - 50, 272, 'SLA ' + SL_SLA + '%', { w: 100, cls: 'tsre-mark amber hidden' }) +
      I('tsre-b-slo', rx(SL_SLO) - 104, 272, 'SLO ' + SL_SLO + '%', { w: 100, cls: 'tsre-mark blue hidden' }) +
      I('tsre-b-act', rx(SL_SLI) - 10, 330, 'actual ' + SL_SLI.toFixed(2) + '%', { w: 120, cls: 'tsre-mark green tsre-up hidden' }) +
      I('tsre-b-cred', 40, 340, 'below 99.5% → 10% service credit', { w: 300, cls: 'tsre-tag amber hidden' }) +
      SL_TAP.map(function (t, k) {
        return I('tsre-b-t' + k, [350, 210, 30][k], 140, '<b>' + t[1] + '%</b><small>' + t[0] + '</small>', { w: 130, h: 50, cls: 'tsre-node ' + (k === 2 ? 'blue' : 'gray') + ' hidden' });
      }).join('') +
      I('tsre-b-kinds', 30, 220, hd('Common SLI types') +
        '<div class="field"><i>availability</i><b>requests that succeed</b></div>' +
        '<div class="field"><i>latency</i><b>requests under 500 ms</b></div>' +
        '<div class="field"><i>correctness</i><b>right answer</b></div>' +
        '<div class="field"><i>freshness</i><b>data under 1 min old</b></div>', { w: 460, cls: 'card blue hidden' }) +
      I('tsre-b-buf', 40, 200, 'SLA &lt; SLO &lt; actual: buffers on both sides', { w: 440, cls: 'tsre-tag blue hidden' }) +
      I('tsre-b-side', 530, 24, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-b-moral', 10, 396, 510, 'Measure what users feel; promise less than you aim for'),
    steps: [
      { line: [0, 1], say: 'An <b>SLI</b> (service level indicator) is a number that tracks what users actually feel, such as checkouts that work.', run: function (a) {
        side(a, 'tsre-b-side', 'SLI', ['Kaede Shop (fictional) measures its <b>checkout</b>.', 'Every request is an event: good or not good.']);
        paint(a, B_ALL, 'tsre-b-users tsre-b-api tsre-b-side'); wires(a, B_W, 'tsre-b-w0');
        a.send('tsre-b-users', 'tsre-b-api', '200 OK', 'ok'); a.later(500, function () { a.send('tsre-b-users', 'tsre-b-api', '503', 'bad'); });
      }, wait: 3600 },
      { line: [2], say: fmt('Count only <b>valid</b> events: health checks are removed, leaving {0} real checkout requests in 30 days.', num(SL_VALID)), run: function (a) {
        side(a, 'tsre-b-side', 'Valid events', ['Robots, health checks and test traffic are not users.', 'Decide in writing what counts.']);
        cnt(a, 0);
        paint(a, B_ALL, 'tsre-b-users tsre-b-api tsre-b-cnt tsre-b-side'); wires(a, B_W, 'tsre-b-w0');
      }, wait: 3800 },
      { line: [3], say: fmt('A request is <b>good</b> only if it succeeds and is fast enough. {0} errors and {1} slow ones leave an SLI of {2}%.', SL_ERR, SL_SLOW, SL_SLI.toFixed(2)), run: function (a) {
        side(a, 'tsre-b-side', 'Good = works and is fast', ['A checkout that takes 9 seconds is not a success for the user.', 'One SLI can combine both rules.']);
        cnt(a, 1);
        paint(a, B_ALL, 'tsre-b-users tsre-b-api tsre-b-cnt tsre-b-bad tsre-b-side'); wires(a, B_W, 'tsre-b-w0');
        a.flash('tsre-b-bad');
      }, wait: 4000 },
      { line: [5, 6, 7], say: fmt('The <b>SLO</b> is the target: {0}% good over a rolling 30 days. At {1}% the team is just above it.', SL_SLO, SL_SLI.toFixed(2)), run: function (a) {
        side(a, 'tsre-b-side', 'SLO', ['An internal goal, owned by the team.', 'Rolling window: always the last 30 days.']);
        paint(a, B_ALL, B_RULE + ' tsre-b-slo tsre-b-act tsre-b-side'); wires(a, B_W, '');
        a.flash('tsre-b-act');
      }, wait: 3800 },
      { line: [9, 10, 11], say: fmt('The <b>SLA</b> is a contract with money attached. Set it looser ({0}%) so you can miss the SLO without paying.', SL_SLA), run: function (a) {
        side(a, 'tsre-b-side', 'SLA', ['Written by sales and legal, with credits or refunds.', 'Not every service has an SLA; every service should have an SLO.']);
        paint(a, B_ALL, B_RULE + ' tsre-b-slo tsre-b-act tsre-b-sla tsre-b-cred tsre-b-side'); wires(a, B_W, '');
        a.flash('tsre-b-sla');
      }, wait: 4000 },
      { line: [13, 14], say: 'Where you measure matters. The <b>client app</b> sees failures the server never logs, such as timeouts on the network.', run: function (a) {
        side(a, 'tsre-b-side', 'Measure close to users', ['Server logs miss requests that never arrive.', 'The load balancer is a good, cheap middle ground.']);
        paint(a, B_ALL, 'tsre-b-users tsre-b-lb tsre-b-api tsre-b-t0 tsre-b-t1 tsre-b-t2 tsre-b-side'); wires(a, B_W, 'tsre-b-w1 tsre-b-w2');
      }, wait: 3800 },
      { line: [15], say: 'Common SLI types: <b>availability, latency, correctness and freshness</b>. Pick the few that match what users care about.', run: function (a) {
        side(a, 'tsre-b-side', 'Few SLIs, well chosen', ['Two or three per user journey is usually enough.', 'Too many SLIs means nobody watches any.']);
        paint(a, B_ALL, 'tsre-b-users tsre-b-api tsre-b-kinds tsre-b-side'); wires(a, B_W, 'tsre-b-w0');
      }, wait: 3600 },
      { line: [17, 18], say: 'The order is always <b>SLA &lt; SLO &lt; actual</b>: the SLO warns you long before the contract is broken.', run: function (a) {
        side(a, 'tsre-b-side', 'Two buffers', ['Actual above SLO: room to change things.', 'SLO above SLA: time to react before money is lost.']);
        paint(a, B_ALL, B_RULE + ' tsre-b-slo tsre-b-act tsre-b-sla tsre-b-buf tsre-b-side tsre-b-moral'); wires(a, B_W, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Counting nines ======================= */
  var N_MIN = 30 * 24 * 60;
  var N_LV = [99, 99.9, 99.99, 99.999];
  var N_DOWN = N_LV.map(function (p) { return (100 - p) / 100 * N_MIN; });
  check(N_MIN === 43200 && Math.round(N_DOWN[0]) === 432 && Math.abs(N_DOWN[1] - 43.2) < 1e-6 && Math.abs(N_DOWN[2] - 4.32) < 1e-6 && Math.round(N_DOWN[3] * 60) === 26, 'nines');
  var N_LBL = ['432 min', '43.2 min', '4.32 min', 'about 26 s'];
  /* log-scale bar widths: 0.432 min .. 432 min */
  var nW = function (m) { return Math.round(40 + 95 * Math.log10(m / 0.432)); };
  var N_DEP = 99.9, N_SER = Math.pow(N_DEP / 100, 3) * 100;
  var N_REP = 99, N_PAR = (1 - Math.pow(1 - N_REP / 100, 2)) * 100;
  check(Math.abs(N_SER - 99.7) < 0.01 && near(N_PAR, 99.99), 'nines-deps');
  /* a human response: page, wake up, log in, look */
  var N_RESP = [['page', 1], ['wake up + ack', 3], ['log in', 2], ['find the cause', 10]];
  var N_RESP_T = N_RESP.reduce(function (s, r) { return s + r[1]; }, 0);
  check(N_RESP_T === 16, 'nines-resp');
  var C_BARS = [0, 1, 2, 3].map(function (k) { return 'tsre-c-l' + k + ' tsre-c-b' + k; });
  var C_ALL = ['tsre-c-f', 'tsre-c-cap', 'tsre-c-resp', 'tsre-c-rt', 'tsre-c-d0', 'tsre-c-d1', 'tsre-c-d2', 'tsre-c-dres', 'tsre-c-dnote', 'tsre-c-r0', 'tsre-c-r1', 'tsre-c-rres', 'tsre-c-side', 'tsre-c-moral']
    .concat(C_BARS.join(' ').split(' '));
  var C_W = ['tsre-c-w0', 'tsre-c-w1', 'tsre-c-w2', 'tsre-c-w3'];
  var nBars = function (n) { return C_BARS.slice(0, n).join(' ') + ' tsre-c-cap'; };
  S.push({
    level: 'core', id: 'counting-nines', title: 'Counting Nines and Downtime', pillar: 'Targets', file: 'nines.md',
    tag: 'Every extra <b>nine</b> leaves ten times less room for failure, and your dependencies set a ceiling.',
    code: [
      '# Counting nines',
      '99.9% = "three nines"',
      'Allowed downtime = (1 − target) × window',
      '',
      '# 30-day window = 43,200 minutes',
      '99%     → 432 min (7.2 h)',
      '99.9%   → 43.2 min',
      '99.99%  → 4.32 min',
      '99.999% → about 26 s',
      '',
      '# Each nine = 10× less room',
      'Humans cannot react in 4 minutes: automate',
      '',
      '# Dependencies multiply',
      'Serial: A × B × C (3 × 99.9% ≈ 99.7%)',
      'You cannot beat your hard dependencies',
      '',
      '# Redundancy adds nines',
      'Parallel: 1 − (1 − A) × (1 − B)',
      'Two 99% replicas → 99.99% (if failures are independent)'
    ].join('\n'),
    html: svg(wire('tsre-c-w0', 'M 162 150 L 186 150', {}) + wire('tsre-c-w1', 'M 318 150 L 342 150', {}) +
      wire('tsre-c-w2', 'M 140 100 L 220 160', { marker: 'none' }) + wire('tsre-c-w3', 'M 140 230 L 220 180', { marker: 'none' })) +
      I('tsre-c-f', 40, 70, hd('Allowed downtime') + '<div class="tsre-big">(1 − 0.999) × 43,200 min = <b>43.2 min</b></div>' +
        li('per 30 days, at a 99.9% target'), { w: 450, cls: 'card blue hidden' }) +
      I('tsre-c-cap', 30, 40, 'Downtime allowed per 30 days (log scale)', { w: 470, cls: 'tsre-cap hidden' }) +
      N_LV.map(function (p, k) {
        return I('tsre-c-l' + k, 20, 80 + k * 56, p + '%', { w: 76, h: 34, cls: 'tsre-blab hidden' }) +
          I('tsre-c-b' + k, 106, 80 + k * 56, '<span>' + N_LBL[k] + '</span>', { w: nW(N_DOWN[k]), h: 34, cls: 'tsre-bar ' + ['gray', 'blue', 'amber', 'red'][k] + ' hidden' });
      }).join('') +
      I('tsre-c-resp', 30, 312, N_RESP.map(function (r) { return '<span class="tsre-step" style="flex:' + (r[1] + 3) + '">' + r[0] + '<b>' + r[1] + ' min</b></span>'; }).join(''), { w: 470, cls: 'tsre-strip hidden' }) +
      I('tsre-c-rt', 30, 366, fmt('A person: ~{0} min. 99.99%: {1} min a month', N_RESP_T, N_DOWN[2].toFixed(2)), { w: 470, cls: 'tsre-tag red hidden' }) +
      ['DNS', 'Database', 'Payments'].map(function (n, k) {
        return I('tsre-c-d' + k, 30 + k * 156, 120, '<b>' + n + '</b><small>' + N_DEP + '%</small>', { w: 132, h: 60, cls: 'tsre-node gray hidden' });
      }).join('') +
      I('tsre-c-dres', 60, 210, fmt('All three in a row: {0}%', N_SER.toFixed(2)), { w: 400, cls: 'tsre-tag amber hidden' }) +
      I('tsre-c-dnote', 60, 260, 'so a 99.9% promise is already broken', { w: 400, cls: 'tsre-tag red hidden' }) +
      I('tsre-c-r0', 30, 70, '<b>Replica A</b><small>' + N_REP + '%</small>', { w: 110, h: 60, cls: 'tsre-node gray hidden' }) +
      I('tsre-c-r1', 30, 200, '<b>Replica B</b><small>' + N_REP + '%</small>', { w: 110, h: 60, cls: 'tsre-node gray hidden' }) +
      I('tsre-c-rres', 220, 140, fmt('Both down at once: 1% × 1%<br><b>Available: {0}%</b>', N_PAR.toFixed(2)), { w: 270, cls: 'card green hidden' }) +
      I('tsre-c-side', 530, 24, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-c-moral', 10, 396, 510, 'Pick the nines you can earn, and pay for'),
    steps: [
      { line: [0, 1, 2], say: 'People name targets by their <b>nines</b>: 99.9% is three nines. The rest, 0.1%, is the time you may be down.', run: function (a) {
        side(a, 'tsre-c-side', 'From percent to minutes', ['Multiply the failure share by the window.', 'A 30-day window has 30 × 24 × 60 = 43,200 minutes.']);
        paint(a, C_ALL, 'tsre-c-f tsre-c-side'); wires(a, C_W, '');
      }, wait: 3800 },
      { line: [4, 5], say: fmt('Two nines (99%) allows {0} minutes a month: more than seven hours of failure.', Math.round(N_DOWN[0])), run: function (a) {
        side(a, 'tsre-c-side', 'Two nines', ['Fine for an internal report tool.', 'Painful for a shop: a whole evening offline.']);
        paint(a, C_ALL, nBars(1) + ' tsre-c-side'); wires(a, C_W, '');
      }, wait: 3600 },
      { line: [6], say: fmt('Three nines leaves {0} minutes: one slow rollback can use all of it.', N_DOWN[1]), run: function (a) {
        side(a, 'tsre-c-side', 'Three nines', ['A common SLO for user-facing web services.', 'Bars use a log scale: each step is 10× smaller.']);
        paint(a, C_ALL, nBars(2) + ' tsre-c-side'); wires(a, C_W, '');
        a.flash('tsre-c-b1');
      }, wait: 3600 },
      { line: [7, 8], say: fmt('Four nines leaves {0} minutes a month; five nines, about 26 seconds.', N_DOWN[2].toFixed(2)), run: function (a) {
        side(a, 'tsre-c-side', 'Four and five nines', ['Usually only for core infrastructure.', 'Needs several regions and fully automatic failover.']);
        paint(a, C_ALL, nBars(4) + ' tsre-c-side'); wires(a, C_W, '');
      }, wait: 3600 },
      { line: [10, 11], say: fmt('A person needs about {0} minutes just to start fixing. At four nines, <b>only automation</b> is fast enough.', N_RESP_T), run: function (a) {
        side(a, 'tsre-c-side', 'Humans are slow', ['Paging, waking up and logging in take minutes.', 'High targets need automatic detection and recovery.']);
        paint(a, C_ALL, nBars(4) + ' tsre-c-resp tsre-c-rt tsre-c-side'); wires(a, C_W, '');
      }, wait: 4000 },
      { line: [13, 14], say: fmt('A request that needs DNS, a database and payments succeeds only if <b>all three</b> work: {0}% overall.', N_SER.toFixed(2)), run: function (a) {
        side(a, 'tsre-c-side', 'Serial dependencies', ['Multiply the availabilities.', '0.999 × 0.999 × 0.999 ≈ 0.997']);
        paint(a, C_ALL, 'tsre-c-d0 tsre-c-d1 tsre-c-d2 tsre-c-dres tsre-c-side'); wires(a, C_W, 'tsre-c-w0 tsre-c-w1');
      }, wait: 4000 },
      { line: [15], say: 'So you cannot promise more than your <b>hard dependencies</b> give you, unless you remove or soften them.', run: function (a) {
        side(a, 'tsre-c-side', 'Soften a dependency', ['Cache answers, retry another provider, or degrade gracefully.', 'A soft dependency can fail without failing you.']);
        paint(a, C_ALL, 'tsre-c-d0 tsre-c-d1 tsre-c-d2 tsre-c-dres tsre-c-dnote tsre-c-side'); wires(a, C_W, 'tsre-c-w0 tsre-c-w1');
        a.flash('tsre-c-dnote');
      }, wait: 3800 },
      { line: [17, 18, 19], say: fmt('Redundancy adds nines: two {0}% replicas are both down only 1% × 1% of the time, so {1}%.', N_REP, N_PAR.toFixed(2)), run: function (a) {
        side(a, 'tsre-c-side', 'Parallel replicas', ['Only true if failures are <b>independent</b>.', 'Same zone, same bad config or same deploy breaks both.']);
        paint(a, C_ALL, 'tsre-c-r0 tsre-c-r1 tsre-c-rres tsre-c-side tsre-c-moral'); wires(a, C_W, 'tsre-c-w2 tsre-c-w3');
      }, wait: 4200 }
    ]
  });

  /* ======================= 4. Error budgets ======================= */
  var E_SLO = 99.9, E_REQ = 10000000;
  var E_BUD = Math.round(E_REQ * (100 - E_SLO) / 100);
  /* [day, failed requests, what happened] */
  var E_EV = [[3, 6000, 'bad deploy'], [12, 1500, 'slow database'], [20, 3000, 'provider outage']];
  var E_LEFT = [];
  E_EV.reduce(function (left, e) { var l = left - e[1]; E_LEFT.push(l); return l; }, E_BUD);
  check(E_BUD === 10000 && E_LEFT[0] === 4000 && E_LEFT[1] === 2500 && E_LEFT[2] === -500, 'budget');
  /* chart: x = day 0..30 over 40..460, y = budget 10,000..-1,000 over 90..310 */
  var ex = function (d) { return Math.round(40 + d * 14); }, ey = function (v) { return Math.round(290 - v * 0.02); };
  var E_PATH = [];
  (function () {
    var prev = E_BUD, from = 0;
    E_EV.forEach(function (e, k) {
      E_PATH.push('M ' + ex(from) + ' ' + ey(prev) + ' L ' + ex(e[0]) + ' ' + ey(prev) + ' L ' + ex(e[0]) + ' ' + ey(E_LEFT[k]));
      prev = E_LEFT[k]; from = e[0];
    });
  })();
  var E_ALL = ['tsre-d-f', 'tsre-d-tank', 'tsre-d-fill', 'tsre-d-tl', 'tsre-d-ax', 'tsre-d-a0', 'tsre-d-a1', 'tsre-d-zero', 'tsre-d-e0', 'tsre-d-e1', 'tsre-d-e2',
    'tsre-d-pol', 'tsre-d-frz', 'tsre-d-who', 'tsre-d-alt', 'tsre-d-side', 'tsre-d-moral'];
  var E_W = ['tsre-d-w0', 'tsre-d-w1', 'tsre-d-w2'];
  var E_CH = 'tsre-d-ax tsre-d-a0 tsre-d-a1 tsre-d-zero';
  var tank = function (a, left) {
    var w = Math.max(0, Math.round(440 * left / E_BUD));
    a.css('tsre-d-fill', 'width', w + 'px');
    tone(a, 'tsre-d-fill', left <= 0 ? 'red' : left < 3000 ? 'amber' : 'green');
    a.text('tsre-d-tl', left > 0 ? fmt('{0} failures left ({1}%)', num(left), Math.round(100 * left / E_BUD)) : fmt('budget gone: {0} over', num(-left)));
  };
  S.push({
    level: 'core', id: 'error-budgets', title: 'Error Budgets', pillar: 'Budgets', file: 'error-budget.md',
    tag: 'The <b>error budget</b> is the failure your SLO allows; spend it on change, and slow down when it runs out.',
    code: [
      '# Error budget',
      'Budget = 1 − SLO',
      '99.9% SLO → 0.1% of requests may fail',
      '10,000,000 requests / 30 days → 10,000 failures',
      '',
      '# Spending it',
      'Bad deploys, incidents, planned risky changes',
      'Track what is left, every day',
      '',
      '# Error budget policy (agreed in advance)',
      'Budget left → ship features, take risks',
      'Budget gone → freeze features, fix reliability',
      '',
      '# Why it works',
      'Dev and SRE share one number, not opinions',
      'Too reliable is waste: unspent budget = room to move faster'
    ].join('\n'),
    html: svg(E_PATH.map(function (d, k) { return wire('tsre-d-w' + k, d, { cls: k === 2 ? 'tsre-wred' : 'tsre-wblue', marker: 'none' }); }).join('')) +
      I('tsre-d-f', 40, 70, hd('Budget = 1 − SLO') + '<div class="tsre-big">100% − 99.9% = <b>0.1%</b></div>' +
        li('of valid requests may fail in the window'), { w: 440, cls: 'card blue hidden' }) +
      I('tsre-d-tank', 40, 356, '', { w: 440, h: 26, cls: 'tsre-tank hidden' }) +
      I('tsre-d-fill', 40, 356, '', { w: 440, h: 26, cls: 'tsre-fill green hidden' }) +
      I('tsre-d-tl', 40, 330, '', { w: 440, cls: 'tsre-cap hidden' }) +
      I('tsre-d-ax', 40, ey(0), '', { w: 420, h: 2, cls: 'tsre-axis hidden' }) +
      I('tsre-d-a0', 52, 76, 'failures left', { w: 160, cls: 'tsre-ax hidden' }) +
      I('tsre-d-a1', 400, ey(0) + 6, 'day 30', { w: 60, cls: 'tsre-ax tsre-r hidden' }) +
      I('tsre-d-zero', 0, ey(0) - 8, '0', { w: 34, cls: 'tsre-ax tsre-r hidden' }) +
      E_EV.map(function (e, k) {
        return I('tsre-d-e' + k, k === 2 ? ex(e[0]) - 266 : ex(e[0]) + 6, ey(E_LEFT[k]) - (k === 2 ? 2 : 14), fmt('day {0}: {1}', e[0], e[2]) + ' −' + num(e[1]), { w: 260, cls: 'tsre-mark ' + (k === 2 ? 'red' : 'amber tsre-l') + ' hidden' });
      }).join('') +
      I('tsre-d-pol', 40, 70, hd('Error budget policy') + '<div class="field"><i>budget left</i><b>ship features, run experiments</b></div>' +
        '<div class="field"><i>budget gone</i><b>freeze features, fix reliability</b></div>', { w: 440, cls: 'card green hidden' }) +
      I('tsre-d-frz', 300, 120, '❄ feature freeze', { w: 170, cls: 'tsre-tag red hidden' }) +
      I('tsre-d-who', 40, 70, hd('One number for everyone') + '<div class="row"><span class="chip blue">product</span><span class="chip green">developers</span><span class="chip amber">SRE</span></div>' +
        li('“How much budget is left?” replaces “Is it safe to release?”'), { w: 440, cls: 'card gray hidden' }) +
      I('tsre-d-alt', 40, 200, hd('Another month: 9,000 left on day 30') + li('the team was too careful: release more often, try canaries, upgrade the database'), { w: 440, cls: 'card amber hidden' }) +
      I('tsre-d-side', 530, 24, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-d-moral', 10, 396, 510, 'The budget turns reliability into a shared decision'),
    steps: [
      { line: [0, 1, 2], say: 'An <b>error budget</b> is the amount of failure the SLO allows. A 99.9% SLO allows 0.1% of requests to fail.', run: function (a) {
        side(a, 'tsre-d-side', 'The budget', ['Failure is expected and planned for.', 'The question is how to spend it wisely.']);
        paint(a, E_ALL, 'tsre-d-f tsre-d-side'); wires(a, E_W, '');
      }, wait: 3600 },
      { line: [3], say: fmt('Hoshi Pay (fictional) expects {0} requests in 30 days, so the budget is <b>{1} failed requests</b>.', num(E_REQ), num(E_BUD)), run: function (a) {
        side(a, 'tsre-d-side', 'In requests', ['10,000,000 × 0.1% = 10,000.', 'Count in events, or in bad minutes for time-based SLOs.']);
        tank(a, E_BUD);
        paint(a, E_ALL, 'tsre-d-f tsre-d-tank tsre-d-fill tsre-d-tl tsre-d-side'); wires(a, E_W, '');
      }, wait: 3800 },
      { line: [5, 6], say: fmt('Day {0}: a bad deploy fails {1} requests before rollback. {2} failures are left.', E_EV[0][0], num(E_EV[0][1]), num(E_LEFT[0])), run: function (a) {
        side(a, 'tsre-d-side', 'Spending', ['Deploys, incidents and risky changes all spend budget.', 'A fast rollback would have spent less.']);
        tank(a, E_LEFT[0]);
        paint(a, E_ALL, E_CH + ' tsre-d-e0 tsre-d-tank tsre-d-fill tsre-d-tl tsre-d-side'); wires(a, E_W, 'tsre-d-w0');
      }, wait: 4000 },
      { line: [7], say: fmt('Day {0}: a slow database costs {1} more. Only {2}% of the budget is left, with 18 days to go.', E_EV[1][0], num(E_EV[1][1]), Math.round(100 * E_LEFT[1] / E_BUD)), run: function (a) {
        side(a, 'tsre-d-side', 'Watch the trend', ['Check what is left every day, on a shared dashboard.', 'A fast fall is a warning even before it hits zero.']);
        tank(a, E_LEFT[1]);
        paint(a, E_ALL, E_CH + ' tsre-d-e0 tsre-d-e1 tsre-d-tank tsre-d-fill tsre-d-tl tsre-d-side'); wires(a, E_W, 'tsre-d-w0 tsre-d-w1');
      }, wait: 4000 },
      { line: [9, 10], say: 'The <b>error budget policy</b> is agreed in advance by product, developers and SRE, so nobody argues during a crisis.', run: function (a) {
        side(a, 'tsre-d-side', 'Policy first', ['Written down and signed off before it is needed.', 'Budget left: normal release speed.']);
        paint(a, E_ALL, 'tsre-d-pol tsre-d-side'); wires(a, E_W, '');
      }, wait: 3800 },
      { line: [11], say: fmt('Day {0}: a provider outage costs {1}. The budget is gone, so the policy starts a <b>feature freeze</b>.', E_EV[2][0], num(E_EV[2][1])), run: function (a) {
        side(a, 'tsre-d-side', 'Budget gone', ['Only reliability fixes and urgent security changes ship.', 'The freeze ends when the rolling window recovers.']);
        tank(a, E_LEFT[2]);
        paint(a, E_ALL, E_CH + ' tsre-d-e0 tsre-d-e1 tsre-d-e2 tsre-d-frz tsre-d-tank tsre-d-fill tsre-d-tl tsre-d-side'); wires(a, E_W, 'tsre-d-w0 tsre-d-w1 tsre-d-w2');
        a.flash('tsre-d-frz');
      }, wait: 4200 },
      { line: [13, 14], say: 'The budget turns “is it safe to release?” into a <b>number everyone can see</b>.', run: function (a) {
        side(a, 'tsre-d-side', 'No more opinions', ['Product decides how to spend the budget.', 'SRE makes sure the number is measured honestly.']);
        paint(a, E_ALL, 'tsre-d-who tsre-d-side'); wires(a, E_W, '');
      }, wait: 3600 },
      { line: [15], say: 'A budget that is never spent is also a signal: the team could <b>move faster</b> or try bolder changes.', run: function (a) {
        side(a, 'tsre-d-side', 'Too reliable', ['Users do not reward reliability above the SLO.', 'Unspent budget is room for speed and learning.']);
        paint(a, E_ALL, 'tsre-d-who tsre-d-alt tsre-d-side tsre-d-moral'); wires(a, E_W, '');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'what-is-sre': {
      facts: [
        ['SRE', 'Site Reliability Engineering: engineers use software to run production reliably and efficiently'],
        ['Origin', 'Started at Google around 2003; the book “Site Reliability Engineering” (2016) made it widely known'],
        ['50% cap', 'a common guideline: manual operations work should stay at or below about half of an SRE’s time'],
        ['Reliability target', 'set from what users need, never 100%; the gap is room for change'],
        ['DevOps vs SRE', 'DevOps is a culture of shared ownership; SRE is a concrete way to practise it']
      ],
      pitfalls: [
        'Renaming the old Ops team “SRE” without changing the work or giving time for engineering.',
        'Aiming for 100%: it blocks every change and users cannot tell the difference.',
        'Letting manual work grow with traffic instead of automating it.'
      ],
      uses: [
        'A platform team that owns uptime for many product teams.',
        'An SRE embedded in one product team to set targets and fix the riskiest parts.',
        'A consultancy helping a client move from ticket-driven ops to SRE practices.'
      ],
      interview: [
        { q: 'How is SRE different from a traditional operations team?', a: 'SREs are engineers who measure reliability against agreed targets, cap manual work and automate it away, so operations scales with code instead of people.' },
        { q: 'Why not aim for 100% availability?', a: 'Users reach you through networks that are less reliable than that, each extra nine costs much more, and a 100% target leaves no room to release changes.' }
      ]
    },
    'sli-slo-sla': {
      facts: [
        ['SLI', 'service level indicator: good events ÷ valid events, measured from the user’s side'],
        ['SLO', 'service level objective: the internal target for an SLI over a window, such as 99.9% over 30 days'],
        ['SLA', 'service level agreement: a contract, usually with credits or refunds, set looser than the SLO'],
        ['Valid events', 'the events that count, with health checks, bots and test traffic removed'],
        ['Rolling window', 'always the last N days, so a bad day keeps counting until it ages out']
      ],
      pitfalls: [
        'Measuring only on the server and missing failures users see in the network or app.',
        'Counting a request as good when it succeeded but took far too long.',
        'Setting the SLA equal to the SLO, so every miss costs money.'
      ],
      uses: [
        'Writing an SLO document for a checkout or login journey.',
        'Reviewing a vendor contract to see how its SLA compares with your needs.',
        'Showing SLO status on a dashboard that product managers read.'
      ],
      interview: [
        { q: 'Explain SLI, SLO and SLA with one example.', a: 'SLI: share of checkout requests that succeed under 500 ms. SLO: 99.9% of them over 30 days. SLA: a customer contract that pays a credit below 99.5%.' },
        { q: 'Where should you measure an availability SLI?', a: 'As close to the user as is practical: the load balancer is a good start, and client-side data catches failures the server never sees.' }
      ]
    },
    'counting-nines': {
      facts: [
        ['Downtime', 'allowed downtime = (1 − target) × window; 30 days = 43,200 minutes'],
        ['99.9%', 'about 43 minutes per 30 days, or about 8.8 hours per year'],
        ['99.99%', 'about 4.3 minutes per 30 days, or about 53 minutes per year'],
        ['Serial', 'availability of parts in a chain multiplies: 0.999³ ≈ 0.997'],
        ['Parallel', '1 − (1 − A)(1 − B), valid only when failures are independent']
      ],
      pitfalls: [
        'Promising more nines than your hard dependencies give you.',
        'Counting two replicas as independent when they share a zone, a config or a deploy.',
        'Choosing four nines while recovery still depends on a person waking up.'
      ],
      uses: [
        'Checking whether a target is realistic before you sign it.',
        'Explaining to managers what “one more nine” costs in design and people.',
        'Deciding which dependency to cache or make optional first.'
      ],
      interview: [
        { q: 'Your service calls three services that are each 99.9% available. What can you promise?', a: 'At most about 99.7% if all three are hard dependencies, since 0.999³ ≈ 0.997. To promise more, remove, cache or make some of them soft.' },
        { q: 'How much downtime does 99.95% allow in 30 days?', a: '0.05% of 43,200 minutes = 21.6 minutes.' }
      ]
    },
    'error-budgets': {
      facts: [
        ['Error budget', '1 − SLO: the failure the SLO allows in its window'],
        ['Spend', 'failed requests or bad minutes from deploys, incidents and risky changes'],
        ['Error budget policy', 'an agreement made in advance on what happens when the budget is low or gone'],
        ['Feature freeze', 'only reliability and urgent security work ships until the budget recovers'],
        ['Unspent budget', 'a sign the team can release faster or take bolder risks']
      ],
      pitfalls: [
        'Writing the policy during an outage, when everyone is upset.',
        'Treating the budget as a target to hit zero every month.',
        'Freezing releases but not putting the time into reliability fixes.'
      ],
      uses: [
        'Deciding whether a big migration can go out this month.',
        'Giving product managers a clear trade-off between speed and stability.',
        'Showing leadership why a team needs reliability work in the next quarter.'
      ],
      interview: [
        { q: 'What is an error budget and how do you use it?', a: 'It is 1 − SLO, the failure the SLO allows. While budget is left the team ships normally; when it is gone, the agreed policy slows releases and moves effort to reliability.' },
        { q: 'The team ends every month with 90% of its budget left. Is that good?', a: 'Not necessarily: it suggests the team is too careful. It could release more often, run experiments or take on riskier upgrades.' }
      ]
    }
  });
})();
