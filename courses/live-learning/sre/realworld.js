/* Site Reliability Engineering track: Real-world lessons (level 'pro'):
 * a New Year sale peak (capacity, degradation, load shedding), bringing SRE to a Japanese enterprise,
 * a production readiness review before a launch.
 * Stage is 800 x 450 px. Notes panel; step `line` values are 0-indexed note lines.
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Companies and people are fictional. Shared styles: core.css; this level: realworld.css (prefix tsre-). */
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
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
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

  /* ======================= 1. New Year sale peak ======================= */
  /* hourly requests/s, 20:00 .. 04:00 (9 points): a normal night and the sale night */
  var M_HRS = ['20', '21', '22', '23', '00', '01', '02', '03', '04'];
  var M_NORM = [4000, 3800, 3200, 2400, 1500, 900, 600, 500, 500];
  var M_SALE = [4200, 4300, 5200, 8000, 12000, 9000, 5000, 2500, 1500];
  var M_PEAK = Math.max.apply(null, M_SALE), M_POD = 400, M_NEED = M_PEAK / M_POD, M_ZONES = 3, M_RUN = M_NEED * M_ZONES / (M_ZONES - 1);
  var M_DB = 13000, M_ACT = 13400, M_SHED_MIN = 6, M_RETRY = 3, M_STORM = M_RETRY + 1;
  check(M_PEAK === 12000 && M_NEED === 30 && M_RUN === 45 && M_ACT > M_DB && M_STORM === 4, 'peak');
  var mx = function (k) { return Math.round(60 + k * 52); }, my = function (v) { return Math.round(330 - v * 0.019); };
  var mpath = function (arr) { return arr.map(function (v, k) { return (k ? 'L ' : 'M ') + mx(k) + ' ' + my(v); }).join(' '); };
  var M_PODS = ids('tsre-m-p', 45);
  var M_PRI = [['checkout', 'red', 'never shed'], ['cart', 'amber', 'shed last'], ['browse & search', 'blue', 'cache, then shed'], ['recommendations', 'gray', 'turn off first']];
  var M_PR = ids('tsre-m-r', 4), M_X = ids('tsre-m-x', 9);
  var M_ALL = M_PODS.concat(M_PR, M_X, ['tsre-m-cap', 'tsre-m-pk', 'tsre-m-ax', 'tsre-m-calc', 'tsre-m-z0', 'tsre-m-z1', 'tsre-m-z2', 'tsre-m-zx', 'tsre-m-lt', 'tsre-m-dbl', 'tsre-m-shed', 'tsre-m-retry', 'tsre-m-plan', 'tsre-m-res', 'tsre-m-side', 'tsre-m-moral']);
  var M_W = ['tsre-m-w0', 'tsre-m-w1', 'tsre-m-w2'];
  var M_CH = 'tsre-m-cap tsre-m-ax ' + M_X.join(' ');
  var pods = function (a, lostZone) {
    M_PODS.forEach(function (p, k) { tone(a, p, lostZone >= 0 && Math.floor(k / 15) === lostZone ? 'red' : 'green'); });
  };
  var M_POD_ON = M_PODS.join(' ') + ' tsre-m-z0 tsre-m-z1 tsre-m-z2';
  S.push({
    level: 'pro', id: 'peak-sale', title: 'Surviving a New Year Sale Peak', pillar: 'Capacity', file: 'peak.md',
    tag: 'Forecast the peak, plan for losing a zone, test to find the real limit, and decide <b>what to drop first</b>.',
    code: [
      '# Sakura Mart (fictional) · 初売り hatsuuri sale',
      'The New Year sale opens online at 00:00 on 1 January',
      'Forecast peak: 12,000 req/s (3× a normal evening)',
      '',
      '# Capacity',
      'One pod serves 400 req/s at a safe load',
      '12,000 ÷ 400 = 30 pods',
      'Survive losing 1 of 3 zones: 30 × 3 ÷ 2 = 45 pods',
      '',
      '# Load test before the day',
      'App was fine; the database hit its limit at 13,000 req/s',
      '',
      '# Degrade gracefully',
      'Priority: checkout > cart > browse > recommendations',
      'Turn off the least important features first',
      '',
      '# Shed load, do not collapse',
      'Reject low-priority requests fast with 503',
      'Retries: 3 retries can mean 4× the load → backoff + jitter',
      '',
      '# On the day',
      'Change freeze from 28 December · war room · runbooks ready'
    ].join('\n'),
    html: svg(wire('tsre-m-w0', mpath(M_NORM), { cls: 'tsre-wblue', marker: 'none' }) + wire('tsre-m-w1', mpath(M_SALE), { cls: 'tsre-wred', marker: 'none' }) +
      wire('tsre-m-w2', 'M 40 ' + my(M_DB) + ' L 500 ' + my(M_DB), { cls: 'tsre-wamber dashed', marker: 'none' })) +
      I('tsre-m-cap', 30, 34, 'Requests per second · normal night (blue) vs sale night (red)', { w: 480, cls: 'tsre-cap hidden' }) +
      I('tsre-m-ax', 40, 332, '', { w: 460, h: 2, cls: 'tsre-axis hidden' }) +
      M_HRS.map(function (h, k) { return I('tsre-m-x' + k, mx(k) - 20, 340, h + ':00', { w: 40, cls: 'tsre-ax tsre-c hidden' }); }).join('') +
      I('tsre-m-pk', mx(4) + 10, my(M_PEAK) - 4, fmt('peak {0}', num(M_PEAK)), { w: 120, cls: 'tsre-mark red tsre-l hidden' }) +
      I('tsre-m-dbl', 300, my(M_DB) - 26, fmt('DB limit {0}', num(M_DB)), { w: 150, cls: 'tsre-mark amber tsre-l hidden' }) +
      I('tsre-m-calc', 30, 34, hd('Pods needed') + '<div class="tsre-big">' + num(M_PEAK) + ' ÷ ' + M_POD + ' = <b>' + M_NEED + ' pods</b></div>', { w: 470, cls: 'card blue hidden' }) +
      [0, 1, 2].map(function (z) { return I('tsre-m-z' + z, 40 + z * 160, 130, 'zone ' + 'ABC'.charAt(z), { w: 140, cls: 'tsre-cap tsre-c hidden' }); }).join('') +
      M_PODS.map(function (p, k) {
        var z = Math.floor(k / 15), j = k % 15;
        return I(p, 46 + z * 160 + (j % 5) * 26, 156 + Math.floor(j / 5) * 26, '', { w: 20, h: 20, cls: 'tsre-px green hidden' });
      }).join('') +
      I('tsre-m-zx', 30, 250, fmt('Zone A lost: {0} pods carry {1} req/s', M_NEED, num(M_PEAK)), { w: 470, cls: 'tsre-tag amber hidden' }) +
      I('tsre-m-lt', 30, 34, hd('Load test result') + '<div class="field"><i>app pods</i><b>fine at 15,000 req/s</b></div>' +
        '<div class="field tsre-hl"><i>database</i><b>limit at ' + num(M_DB) + ' req/s</b></div>' + li('the real limit is often not where you expect'), { w: 470, cls: 'card amber hidden' }) +
      M_PRI.map(function (p, k) { return I('tsre-m-r' + k, 60 + k * 24, 60 + k * 62, '<b>' + (k + 1) + ' · ' + p[0] + '</b><small>' + p[2] + '</small>', { w: 300, h: 50, cls: 'tsre-node ' + p[1] + ' hidden' }); }).join('') +
      I('tsre-m-shed', 30, 310, hd('Overload') + li('fast 503 for low priority beats slow pages for everyone'), { w: 470, cls: 'card red hidden' }) +
      I('tsre-m-retry', 30, 34, hd('Retry storm') + '<div class="tsre-big">1 request + 3 retries = up to <b>4×</b> load</div>' +
        '<div class="row"><span class="chip green">exponential backoff</span><span class="chip green">random jitter</span><span class="chip green">retry budget</span></div>', { w: 470, cls: 'card red hidden' }) +
      I('tsre-m-plan', 30, 34, hd('On the day') + '<div class="field"><i>from 28 Dec</i><b>change freeze</b></div><div class="field"><i>31 Dec 22:00</i><b>war room opens</b></div>' +
        '<div class="field"><i>00:00</i><b>sale opens</b></div><div class="field"><i>switches</i><b>recommendations off · search cache on</b></div>', { w: 470, cls: 'card blue hidden' }) +
      I('tsre-m-res', 30, 34, hd('What happened') + '<div class="field"><i>real peak</i><b>' + num(M_ACT) + ' req/s at 00:02</b></div>' +
        '<div class="field"><i>recommendations shed</i><b>' + M_SHED_MIN + ' min</b></div><div class="field tsre-hl"><i>checkout SLO</i><b>met</b></div>', { w: 470, cls: 'card green hidden' }) +
      I('tsre-m-side', 530, 30, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-m-moral', 10, 396, 510, 'Plan the peak, and plan what to drop'),
    steps: [
      { line: [0, 1, 2], say: fmt('Sakura Mart’s New Year sale opens at midnight. Forecast peak: <b>{0} requests a second</b>, three times a normal evening.', num(M_PEAK)), run: function (a) {
        side(a, 'tsre-m-side', '初売り', ['New Year sales are a big shopping tradition in Japan.', 'Forecast from last year’s data plus marketing plans.']);
        paint(a, M_ALL, M_CH + ' tsre-m-pk tsre-m-side'); wires(a, M_W, 'tsre-m-w0 tsre-m-w1');
      }, wait: 4000 },
      { line: [4, 5, 6], say: fmt('Each pod serves {0} req/s at a safe load, so the peak needs <b>{1} pods</b>.', M_POD, M_NEED), run: function (a) {
        side(a, 'tsre-m-side', 'Safe load', ['Measured, not guessed: from load tests.', 'Leave headroom: latency rises near 100%.']);
        pods(a, -1);
        paint(a, M_ALL, 'tsre-m-calc tsre-m-side ' + M_PODS.slice(0, 30).join(' ')); wires(a, M_W, '');
      }, wait: 3800 },
      { line: [7], say: fmt('A whole zone can fail. With 3 zones, the other 2 must carry the peak, so run <b>{0} pods</b>.', M_RUN), run: function (a) {
        side(a, 'tsre-m-side', 'N+1 for zones', ['15 pods per zone.', 'Lose one zone: 30 pods are left, exactly enough.']);
        pods(a, 0);
        paint(a, M_ALL, 'tsre-m-calc tsre-m-zx tsre-m-side ' + M_POD_ON); wires(a, M_W, '');
      }, wait: 4000 },
      { line: [9, 10], say: fmt('A load test two weeks before finds the real limit: not the pods, but the <b>database at {0} req/s</b>.', num(M_DB)), run: function (a) {
        side(a, 'tsre-m-side', 'Test the whole path', ['Test with realistic traffic mixes.', 'Now there is time to fix or plan around it.']);
        paint(a, M_ALL, 'tsre-m-lt tsre-m-side'); wires(a, M_W, '');
      }, wait: 3800 },
      { line: [10], say: fmt('The forecast is under the limit, but by only {0}. If demand is higher, something must give.', num(M_DB - M_PEAK)), run: function (a) {
        side(a, 'tsre-m-side', 'Thin margin', ['Forecasts are often wrong for big events.', 'Decide in advance what gives first.']);
        paint(a, M_ALL, M_CH + ' tsre-m-pk tsre-m-dbl tsre-m-side'); wires(a, M_W, 'tsre-m-w1 tsre-m-w2');
      }, wait: 3800 },
      { line: [12, 13, 14], say: 'The team ranks features. <b>Recommendations</b> are turned off first; <b>checkout</b> is protected at all costs.', run: function (a) {
        side(a, 'tsre-m-side', 'Graceful degradation', ['Agree the order with the business before the day.', 'Each switch is tested in advance.']);
        paint(a, M_ALL, M_PR.join(' ') + ' tsre-m-side'); wires(a, M_W, '');
      }, wait: 3800 },
      { line: [16, 17], say: 'If overloaded, <b>shed load</b>: reject low-priority requests quickly, instead of letting every page get slow.', run: function (a) {
        side(a, 'tsre-m-side', 'Load shedding', ['A quick “try later” is better than a 30-second wait.', 'Slow requests hold resources and spread the overload.']);
        paint(a, M_ALL, M_PR.join(' ') + ' tsre-m-shed tsre-m-side'); wires(a, M_W, '');
        a.flash('tsre-m-r3');
      }, wait: 3800 },
      { line: [18], say: fmt('Retries can turn trouble into collapse: with {0} retries, one request can become <b>{1}</b>. Back off, add jitter, cap retries.', M_RETRY, M_STORM), run: function (a) {
        side(a, 'tsre-m-side', 'Cascading failure', ['Many clients retrying at once hit a struggling server harder.', 'Jitter spreads retries out in time.']);
        paint(a, M_ALL, 'tsre-m-retry tsre-m-side'); wires(a, M_W, '');
      }, wait: 4000 },
      { line: [20, 21], say: 'Before the day: a change freeze, a war room, and runbooks for every switch. Nobody improvises at midnight.', run: function (a) {
        side(a, 'tsre-m-side', 'Prepare the people', ['Names and roles for the night.', 'Practise the switches in a rehearsal.']);
        paint(a, M_ALL, 'tsre-m-plan tsre-m-side'); wires(a, M_W, '');
      }, wait: 3800 },
      { line: [2, 13], say: fmt('Real peak: {0} req/s, above the forecast and the DB limit. Recommendations were shed for {1} minutes; checkout met its SLO.', num(M_ACT), M_SHED_MIN), run: function (a) {
        side(a, 'tsre-m-side', 'It worked', ['The plan absorbed a wrong forecast.', 'Postmortem anyway: what would break at 15,000?']);
        paint(a, M_ALL, 'tsre-m-res tsre-m-side tsre-m-moral'); wires(a, M_W, '');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. SRE in a Japanese enterprise ======================= */
  var N_BEFORE = { rel: 1, mttr: 180, hid: 0 }, N_AFTER = { rel: 4, mttr: 40 };
  var N_SLO = 99.5, N_DAYS = 28, N_MIN = N_DAYS * 24 * 60, N_BUD = Math.round(N_MIN * (100 - N_SLO) / 100);
  var N_STEPS = 120, N_AUTO = 104, N_LEFT = N_STEPS - N_AUTO;
  check(N_MIN === 40320 && N_BUD === 202 && N_LEFT === 16 && N_BEFORE.hid === 0 && N_AFTER.rel === 4, 'japan');
  var N_TERMS = [['SLO', 'サービスレベル目標'], ['error budget', 'エラーバジェット'], ['postmortem', 'ポストモーテム'], ['toil', 'トイル'], ['runbook', '手順書 · ランブック']];
  var N_ALL = ['tsre-n-own', 'tsre-n-ops', 'tsre-n-dev', 'tsre-n-cab', 'tsre-n-kpi', 'tsre-n-hide', 'tsre-n-slo', 'tsre-n-bud', 'tsre-n-old', 'tsre-n-new', 'tsre-n-xl', 'tsre-n-xa', 'tsre-n-rep', 'tsre-n-terms', 'tsre-n-res', 'tsre-n-side', 'tsre-n-moral'];
  var N_W = ['tsre-n-w0', 'tsre-n-w1', 'tsre-n-w2'];
  var N_MAP = 'tsre-n-own tsre-n-ops tsre-n-dev';
  S.push({
    level: 'pro', id: 'sre-in-japan', title: 'Bringing SRE to a Japanese Enterprise', pillar: 'Adoption', file: 'adoption.md',
    tag: 'Start with <b>one journey and one SLO</b>, then change contracts, runbooks and reports step by step.',
    code: [
      '# Minato Logistics (fictional)',
      'Owner + an SIer for 運用保守 (operation & maintenance) + a dev vendor',
      'Monthly change board; releases once a month',
      '',
      '# The problem',
      'KPI: 障害件数 0 (zero incidents)',
      '→ small incidents go unreported; every change feels dangerous',
      '',
      '# Start small',
      'One journey: delivery tracking',
      'SLO 99.5% over 28 days, agreed with the business side',
      'Budget: 202 bad minutes per 28 days',
      '',
      '# Change the contract KPIs (with legal review)',
      'From incident count → SLO met + toil reduced',
      '',
      '# 手順書 → automation',
      '120-step Excel procedure → script; 16 steps left for people',
      '',
      '# Reports',
      'Internal: blameless postmortem',
      'Management / client: 障害報告書 built from it',
      '',
      '# Words people will use',
      'SLO · エラーバジェット · ポストモーテム · トイル'
    ].join('\n'),
    html: svg(wire('tsre-n-w0', 'M 180 95 L 300 95', { marker: 'none' }) + wire('tsre-n-w1', 'M 115 125 L 115 175', { marker: 'none' }) + wire('tsre-n-w2', 'M 180 205 L 300 205', { cls: 'dashed', marker: 'none' })) +
      I('tsre-n-own', 40, 65, '<b>Minato Logistics</b><small>system owner</small>', { w: 150, h: 60, cls: 'tsre-node blue hidden' }) +
      I('tsre-n-ops', 300, 65, '<b>SIer</b><small>運用保守 contract</small>', { w: 170, h: 60, cls: 'tsre-node amber hidden' }) +
      I('tsre-n-dev', 40, 175, '<b>Dev vendor</b><small>builds features</small>', { w: 150, h: 60, cls: 'tsre-node purple hidden' }) +
      I('tsre-n-cab', 300, 175, '<b>Change board</b><small>once a month</small>', { w: 170, h: 60, cls: 'tsre-node gray hidden' }) +
      I('tsre-n-kpi', 30, 34, hd('Contract KPI') + '<div class="tsre-big">障害件数 (incidents) = <b>0</b></div>', { w: 470, cls: 'card red hidden' }) +
      I('tsre-n-hide', 30, 150, hd('What it causes') + li('small incidents are not reported') + li('releases are delayed “to be safe”') + li('nobody learns from near misses'), { w: 470, cls: 'card gray hidden' }) +
      I('tsre-n-slo', 30, 34, hd('First SLO · delivery tracking') + '<div class="field"><i>SLI</i><b>tracking pages that load in &lt; 2 s</b></div>' +
        '<div class="field"><i>SLO</i><b>' + N_SLO + '% over ' + N_DAYS + ' days</b></div><div class="field"><i>agreed with</i><b>business side + SIer + dev vendor</b></div>', { w: 470, cls: 'card blue hidden' }) +
      I('tsre-n-bud', 30, 200, hd('Error budget') + '<div class="tsre-big">' + num(N_MIN) + ' min × 0.5% ≈ <b>' + N_BUD + ' bad minutes</b></div>' + li('budget left → the change board can approve more often'), { w: 470, cls: 'card green hidden' }) +
      I('tsre-n-old', 30, 34, hd('Old KPIs') + li('incident count = 0') + li('report every incident with an apology'), { w: 225, cls: 'card red hidden' }) +
      I('tsre-n-new', 275, 34, hd('New KPIs') + li('SLO met each month') + li('toil hours down each quarter') + li('postmortem actions closed'), { w: 225, cls: 'card green hidden' }) +
      I('tsre-n-xl', 30, 34, hd('手順書 · restart.xlsx') + '<div class="tsre-steps">' + range(30).map(function (k) { return '<i class="' + (k < 26 ? 'tsre-auto' : '') + '"></i>'; }).join('') + '</div>' +
        li(fmt('{0} steps · each square ≈ 4 steps', N_STEPS)), { w: 470, cls: 'card gray hidden' }) +
      I('tsre-n-xa', 30, 220, hd('After automation') + '<div class="field"><i>done by script</i><b>' + N_AUTO + ' steps</b></div><div class="field"><i>left for a person</i><b>' + N_LEFT + ' steps (checks and decisions)</b></div>', { w: 470, cls: 'card green hidden' }) +
      I('tsre-n-rep', 30, 34, '<div class="tsre-cols2"><div>' + hd('Internal · blameless') + li('timeline, factors, actions') + li('no names as causes') + '</div><div>' + hd('障害報告書 · formal') +
        li('概要 summary, 原因 cause') + li('再発防止策 prevention') + '</div></div>', { w: 470, cls: 'card blue hidden' }) +
      I('tsre-n-terms', 30, 34, hd('Words you will hear') + N_TERMS.map(function (t) { return '<div class="field"><i>' + t[0] + '</i><b>' + t[1] + '</b></div>'; }).join(''), { w: 470, cls: 'card gray hidden' }) +
      I('tsre-n-res', 30, 34, hd('After 6 months (one journey)') + '<div class="field"><i>releases per month</i><b>' + N_BEFORE.rel + ' → ' + N_AFTER.rel + '</b></div>' +
        '<div class="field"><i>time to restore</i><b>' + N_BEFORE.mttr + ' min → ' + N_AFTER.mttr + ' min</b></div><div class="field"><i>next</i><b>two more journeys</b></div>', { w: 470, cls: 'card green hidden' }) +
      I('tsre-n-side', 530, 30, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-n-moral', 10, 396, 510, 'One journey, one SLO, then grow'),
    steps: [
      { line: [0, 1, 2], say: 'Minato Logistics owns its systems, but an SIer runs them under a 運用保守 contract and a dev vendor builds features.', run: function (a) {
        side(a, 'tsre-n-side', 'A common setup', ['Many Japanese companies outsource operations to SIers.', 'Reliability is spread across three companies.']);
        paint(a, N_ALL, N_MAP + ' tsre-n-cab tsre-n-side'); wires(a, N_W, N_W.join(' '));
      }, wait: 4000 },
      { line: [4, 5, 6], say: 'The SIer’s KPI is <b>zero incidents</b>. So small problems go unreported, and every change looks like a threat.', run: function (a) {
        side(a, 'tsre-n-side', 'The wrong target', ['Zero incidents is the 100% target in disguise.', 'It rewards hiding, not learning.']);
        paint(a, N_ALL, 'tsre-n-kpi tsre-n-hide tsre-n-side'); wires(a, N_W, '');
      }, wait: 4000 },
      { line: [8, 9, 10], say: fmt('Start small: one user journey, delivery tracking, with an SLO of {0}% over {1} days agreed by all three companies.', N_SLO, N_DAYS), run: function (a) {
        side(a, 'tsre-n-side', 'One journey first', ['Pick one that customers notice.', 'A visible win makes the next step easier.']);
        paint(a, N_ALL, 'tsre-n-slo tsre-n-side'); wires(a, N_W, '');
      }, wait: 4000 },
      { line: [11], say: fmt('The SLO gives a budget of about <b>{0} bad minutes</b> per {1} days. While budget is left, changes can be approved more often.', N_BUD, N_DAYS), run: function (a) {
        side(a, 'tsre-n-side', 'A new conversation', ['“How much budget is left?” replaces “is it 100% safe?”', 'The change board uses data.']);
        paint(a, N_ALL, 'tsre-n-slo tsre-n-bud tsre-n-side'); wires(a, N_W, '');
      }, wait: 4000 },
      { line: [13, 14], say: 'At contract renewal, the KPIs move from incident count to <b>SLO met and toil reduced</b>. Contract changes go through legal review.', run: function (a) {
        side(a, 'tsre-n-side', 'Incentives', ['People follow what they are measured on.', 'Share the SLO dashboard with the SIer.']);
        paint(a, N_ALL, 'tsre-n-old tsre-n-new tsre-n-side'); wires(a, N_W, '');
      }, wait: 4000 },
      { line: [16, 17], say: fmt('A {0}-step Excel 手順書 for restarts becomes a script. Only {1} steps, checks and decisions, stay with people.', N_STEPS, N_LEFT), run: function (a) {
        side(a, 'tsre-n-side', 'Procedures → code', ['Detailed 手順書 are a great start for automation.', 'Keep the human steps where judgment is needed.']);
        paint(a, N_ALL, 'tsre-n-xl tsre-n-xa tsre-n-side'); wires(a, N_W, '');
      }, wait: 4000 },
      { line: [19, 20, 21], say: 'Internally, incidents get a <b>blameless postmortem</b>; management still gets a formal 障害報告書 built from the same facts.', run: function (a) {
        side(a, 'tsre-n-side', 'Respect both needs', ['The formal report is expected; keep it.', 'Make its 再発防止策 the postmortem’s action items.']);
        paint(a, N_ALL, 'tsre-n-rep tsre-n-side'); wires(a, N_W, '');
      }, wait: 4000 },
      { line: [23, 24], say: 'Many teams in Japan use the English terms in katakana, so learn both forms.', run: function (a) {
        side(a, 'tsre-n-side', 'Shared words', ['Agree on a small glossary early.', 'Same word in documents, tools and meetings.']);
        paint(a, N_ALL, 'tsre-n-terms tsre-n-side'); wires(a, N_W, '');
      }, wait: 3600 },
      { line: [8, 9], say: fmt('After six months: releases went from {0} to {1} a month and time to restore from {2} to {3} minutes on that journey.', N_BEFORE.rel, N_AFTER.rel, N_BEFORE.mttr, N_AFTER.mttr), run: function (a) {
        side(a, 'tsre-n-side', 'Grow from the win', ['Use the numbers to add the next journeys.', 'Fictional figures; real changes take time.']);
        paint(a, N_ALL, 'tsre-n-res tsre-n-side tsre-n-moral'); wires(a, N_W, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Production readiness review ======================= */
  /* [area, result: g / a / r, finding] */
  var O_AREA = [['SLOs', 'g', 'defined for pay and top-up'], ['Alerts', 'a', '2 alerts with no runbook'], ['Runbooks', 'a', 'drafts only'], ['On-call', 'g', 'rotation of 7'],
    ['Capacity', 'g', 'tested to 2× launch peak'], ['Rollback', 'r', 'never tested'], ['Dependencies', 'a', 'one 99.5% KYC API'], ['Backups', 'r', 'never restored'], ['Security', 'g', 'review passed']];
  var O_CNT = { g: 0, a: 0, r: 0 };
  O_AREA.forEach(function (o) { O_CNT[o[1]]++; });
  check(O_AREA.length === 9 && O_CNT.g === 4 && O_CNT.a === 3 && O_CNT.r === 2, 'prr');
  var O_KYC = 99.5, O_CORE = 99.95, O_CHAIN = Math.round(O_KYC * O_CORE) / 100;
  check(Math.abs(O_CHAIN - 99.45) < 0.01, 'prr-chain');
  var O_PEAK = 800, O_TEST = 1600, O_SOFT = 5;
  check(O_TEST === 2 * O_PEAK, 'prr-cap');
  var O_TONE = { g: 'green', a: 'amber', r: 'red' };
  var O_A = ids('tsre-o-a', 9);
  var O_ALL = O_A.concat(['tsre-o-req', 'tsre-o-kyc', 'tsre-o-app', 'tsre-o-q', 'tsre-o-dep', 'tsre-o-cap', 'tsre-o-go', 'tsre-o-soft', 'tsre-o-side', 'tsre-o-moral']);
  var O_W = ['tsre-o-w0', 'tsre-o-w1'];
  var areas = function (a, mode, hl) {
    O_AREA.forEach(function (o, k) {
      a.text('tsre-o-a' + k, '<b>' + o[0] + '</b><small>' + (mode === 'blank' ? 'not checked' : o[2]) + '</small>');
      var t = mode === 'blank' ? 'gray' : mode === 'fixed' && o[1] === 'r' ? 'green' : O_TONE[o[1]];
      tone(a, 'tsre-o-a' + k, t);
      if (hl && hl.indexOf(o[1]) >= 0) a.add('tsre-o-a' + k, 'tsre-on'); else a.rm('tsre-o-a' + k, 'tsre-on');
    });
  };
  var O_GRID = O_A.join(' ');
  S.push({
    level: 'pro', id: 'production-readiness', title: 'Production Readiness Review', pillar: 'Launch', file: 'prr.md',
    tag: 'Before SRE takes the pager for a new service, check it is <b>ready to run</b>: red items block the launch.',
    code: [
      '# Hikari Pay wallet (fictional) · launch in 3 weeks',
      'The product team asks SRE to support it in production',
      '',
      '# Production readiness review (PRR)',
      'SLOs · alerts · runbooks · on-call · capacity',
      'Rollback · dependencies · backups · security',
      '',
      '# Results',
      '4 green · 3 amber · 2 red',
      'Red: rollback never tested; backups never restored',
      '',
      '# Dependencies',
      'KYC API 99.5% × wallet 99.95% ≈ 99.45%',
      'Fix: queue sign-ups when KYC is down; pay keeps working',
      '',
      '# Go / no-go',
      'No red items left; every amber has an owner and a date',
      '',
      '# Launch carefully',
      'Soft launch to 5% of invited users',
      'SRE takes the pager once the SLO holds for 4 weeks'
    ].join('\n'),
    html: svg(wire('tsre-o-w0', 'M 190 120 L 290 120', {}) + wire('tsre-o-w1', 'M 190 210 L 290 140', { cls: 'dashed' })) +
      I('tsre-o-req', 30, 34, hd('Request from the product team') + li('“Hikari Pay launches in 3 weeks. Can SRE run it?”') + li('SRE answers with a review, not a yes or no.'), { w: 470, cls: 'card blue hidden' }) +
      O_A.map(function (o, k) { return I(o, 30 + (k % 3) * 160, 34 + Math.floor(k / 3) * 92, '', { w: 150, h: 80, cls: 'tsre-node gray hidden' }); }).join('') +
      I('tsre-o-q', 30, 316, hd('PRR questions') + li('Can we see it break? Can we undo a change? Can we restore data?'), { w: 470, cls: 'card gray hidden' }) +
      I('tsre-o-app', 30, 90, '<b>Wallet</b><small>' + O_CORE + '%</small>', { w: 160, h: 60, cls: 'tsre-node green hidden' }) +
      I('tsre-o-kyc', 290, 90, '<b>KYC API (external)</b><small>' + O_KYC + '%</small>', { w: 200, h: 60, cls: 'tsre-node amber hidden' }) +
      I('tsre-o-dep', 30, 190, '', { w: 470, cls: 'card amber hidden' }) +
      I('tsre-o-cap', 30, 316, fmt('Load test: {0} req/s = 2× the expected launch peak of {1}', num(O_TEST), O_PEAK), { w: 470, cls: 'tsre-tag green hidden' }) +
      I('tsre-o-go', 30, 316, hd('Go / no-go') + li('rollback tested ✓ · backup restored in 35 min ✓ · ambers have owners'), { w: 470, cls: 'card green hidden' }) +
      I('tsre-o-soft', 30, 34, hd('Launch plan') + '<div class="field"><i>week 1</i><b>soft launch: ' + O_SOFT + '% of invited users</b></div>' +
        '<div class="field"><i>weeks 2–4</i><b>widen in steps, watch the SLO</b></div><div class="field"><i>after 4 weeks in SLO</i><b>SRE takes the pager</b></div>' +
        li('if toil or pages are too high, the pager goes back to the product team'), { w: 470, cls: 'card blue hidden' }) +
      I('tsre-o-side', 530, 30, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-o-moral', 10, 396, 510, 'Ready to run, not just ready to ship'),
    steps: [
      { line: [0, 1], say: 'Hikari Pay’s wallet launches in three weeks, and the product team asks SRE to run it.', run: function (a) {
        side(a, 'tsre-o-side', 'Not just “yes”', ['SRE support comes after a review.', 'Shared goal: a calm launch.']);
        paint(a, O_ALL, 'tsre-o-req tsre-o-side'); wires(a, O_W, '');
      }, wait: 3600 },
      { line: [3, 4, 5], say: 'A <b>production readiness review</b> checks nine areas: can we see it, run it, change it and recover it?', run: function (a) {
        side(a, 'tsre-o-side', 'PRR', ['A checklist plus conversations.', 'Done early enough to fix what it finds.']);
        areas(a, 'blank');
        paint(a, O_ALL, O_GRID + ' tsre-o-q tsre-o-side'); wires(a, O_W, '');
      }, wait: 3800 },
      { line: [7, 8], say: fmt('Result: {0} green, {1} amber and {2} red.', O_CNT.g, O_CNT.a, O_CNT.r), run: function (a) {
        side(a, 'tsre-o-side', 'Traffic lights', ['Green: ready.', 'Amber: fix soon, with an owner.', 'Red: blocks the launch.']);
        areas(a, 'res');
        paint(a, O_ALL, O_GRID + ' tsre-o-side'); wires(a, O_W, '');
      }, wait: 3800 },
      { line: [9], say: 'The two reds: <b>rollback was never tested</b> and <b>backups were never restored</b>. An untested backup is a hope, not a plan.', run: function (a) {
        side(a, 'tsre-o-side', 'Red items', ['Both only matter on a bad day.', 'That is exactly when they must work.']);
        areas(a, 'res', ['r']);
        paint(a, O_ALL, O_GRID + ' tsre-o-side'); wires(a, O_W, '');
      }, wait: 4000 },
      { line: [11, 12], say: fmt('The wallet needs an external KYC API at {0}%. As a hard dependency it caps sign-ups near {1}%.', O_KYC, O_CHAIN), run: function (a) {
        side(a, 'tsre-o-side', 'Dependencies', ['KYC: identity checks for new users.', 'Multiply availabilities in a chain.']);
        a.text('tsre-o-dep', hd('Hard dependency') + '<div class="tsre-big">' + O_KYC + '% × ' + O_CORE + '% ≈ <b>' + O_CHAIN + '%</b></div>');
        paint(a, O_ALL, 'tsre-o-app tsre-o-kyc tsre-o-dep tsre-o-side'); wires(a, O_W, 'tsre-o-w0');
      }, wait: 4000 },
      { line: [13], say: 'Fix: when KYC is down, sign-ups wait in a <b>queue</b> and finish later. Payments for existing users never need KYC.', run: function (a) {
        side(a, 'tsre-o-side', 'Soften it', ['The dependency becomes soft for most traffic.', 'Users see “we will confirm soon”, not an error.']);
        a.text('tsre-o-dep', hd('Soft dependency') + li('sign-ups: queued while KYC is down') + li('payments: no KYC call, so no impact'));
        tone(a, 'tsre-o-dep', 'green');
        paint(a, O_ALL, 'tsre-o-app tsre-o-kyc tsre-o-dep tsre-o-side'); wires(a, O_W, 'tsre-o-w1');
      }, wait: 4000 },
      { line: [4], say: fmt('Capacity was tested to {0} req/s, twice the expected launch peak, because launch forecasts are often wrong.', num(O_TEST)), run: function (a) {
        side(a, 'tsre-o-side', 'Headroom', ['Marketing success can double traffic overnight.', 'Know where it breaks before users find out.']);
        tone(a, 'tsre-o-dep', 'amber');
        areas(a, 'res', ['g']);
        paint(a, O_ALL, O_GRID + ' tsre-o-cap tsre-o-side'); wires(a, O_W, '');
      }, wait: 3800 },
      { line: [15, 16], say: 'At go / no-go, both reds are fixed: rollback works and a restore took 35 minutes. Each amber has an owner and a date.', run: function (a) {
        side(a, 'tsre-o-side', 'Clear rule', ['No red items at launch.', 'Ambers are tracked, not forgotten.']);
        areas(a, 'fixed');
        paint(a, O_ALL, O_GRID + ' tsre-o-go tsre-o-side'); wires(a, O_W, '');
      }, wait: 4000 },
      { line: [18, 19, 20], say: fmt('Launch starts with {0}% of invited users. SRE takes the pager only after the SLO holds for four weeks.', O_SOFT), run: function (a) {
        side(a, 'tsre-o-side', 'Earn the handover', ['The product team stays on call at first.', 'Shared ownership keeps reliability everyone’s job.']);
        paint(a, O_ALL, 'tsre-o-soft tsre-o-side tsre-o-moral'); wires(a, O_W, '');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'peak-sale': {
      facts: [
        ['Capacity plan', 'peak forecast ÷ safe load per instance, plus room to lose a zone'],
        ['N+1 zones', 'with 3 zones, run 1.5× the need so 2 zones can carry the peak'],
        ['Graceful degradation', 'turning off less important features to protect the core journey'],
        ['Load shedding', 'rejecting some requests quickly so the rest stay fast'],
        ['Retry storm', 'many clients retrying at once multiply the load; use backoff, jitter and retry budgets']
      ],
      pitfalls: [
        'Load testing only the app servers and missing the database or a third party.',
        'Deciding what to turn off during the incident instead of before.',
        'Clients that retry instantly and forever.'
      ],
      uses: [
        'Preparing for a sale, a ticket launch or a TV advert.',
        'Writing a capacity plan for a yearly peak such as year-end.',
        'Designing priority levels for an API.'
      ],
      interview: [
        { q: 'How do you size for a peak of 12,000 req/s if one instance safely serves 400 and you must survive losing one of three zones?', a: '12,000 ÷ 400 = 30 instances needed; to survive one zone loss the other two must hold 30, so run 45 (15 per zone).' },
        { q: 'What is the difference between graceful degradation and load shedding?', a: 'Degradation removes less important features for everyone; shedding rejects some requests, usually low priority, so the rest are served well.' }
      ]
    },
    'sre-in-japan': {
      facts: [
        ['運用保守', 'unyou hoshu: operation and maintenance, often contracted to an SIer'],
        ['障害件数', 'shougai kensuu: incident count, a common but risky KPI when the target is zero'],
        ['手順書', 'tejunsho: a written procedure; a good starting point for runbooks and automation'],
        ['障害報告書', 'the formal incident report many organisations expect'],
        ['Start small', 'one journey, one SLO, one visible win, then grow']
      ],
      pitfalls: [
        'Announcing “we are doing SRE now” across all systems at once.',
        'Keeping a zero-incident KPI next to an error budget: the two fight each other.',
        'Dropping the formal report instead of building it from the postmortem.'
      ],
      uses: [
        'Proposing SRE practices to a client with outsourced operations.',
        'Rewriting vendor KPIs at contract renewal.',
        'Turning Excel procedures into scripts.'
      ],
      interview: [
        { q: 'Why is “zero incidents” a poor KPI?', a: 'It is a 100% target in disguise: it rewards hiding small incidents and avoiding change, and it gives no room to learn.' },
        { q: 'How would you start SRE in a company where operations is outsourced?', a: 'Pick one important journey, agree an SLO with the business and vendors, share the dashboard, use the budget in change decisions, then move contract KPIs to SLO and toil goals.' }
      ]
    },
    'production-readiness': {
      facts: [
        ['PRR', 'production readiness review: checks a service can be observed, operated, changed and recovered'],
        ['Red / amber / green', 'red blocks launch; amber needs an owner and a date; green is ready'],
        ['Soft launch', 'opening to a small group of users first'],
        ['Restore test', 'proving a backup can actually be restored, and how long it takes'],
        ['Pager handover', 'SRE takes on-call only when the service meets its SLO with acceptable toil']
      ],
      pitfalls: [
        'Doing the review the week before launch, when nothing can be fixed.',
        'Counting backups that were never restored.',
        'SRE taking the pager for a service nobody else understands.'
      ],
      uses: [
        'A launch checklist for every new service.',
        'Deciding whether SRE should support an existing service.',
        'Agreeing go / no-go criteria with product leaders.'
      ],
      interview: [
        { q: 'What would you check in a production readiness review?', a: 'SLOs, alerts and runbooks, on-call, capacity and load tests, rollback, dependencies and fallbacks, backups with restore tests, and security.' },
        { q: 'A new service depends on a 99.5% external API. What do you do?', a: 'Measure the impact on the SLO, then soften it: cache, queue or degrade so most traffic does not need the API, or agree a lower SLO.' }
      ]
    }
  });
})();
