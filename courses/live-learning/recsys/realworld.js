/* Recommender Systems track — real-world lessons (level 'pro'): offline vs online evaluation with an A/B
 * test, feedback loops and popularity bias, and a client case for an online shop in Japan.
 * People, companies and figures are fictional examples (Hanamori Market is not a real company).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`. Every number on stage is
 * computed from the fixed data at the top of each lesson and checked (throws if it drifts). Every step
 * calls one paint function that sets the whole end state, so a jump looks exactly like playback.
 * Every class and element id starts with trecsys-p- (CSS: realworld.css, self-contained). */
(function () {
  'use strict';
  var I = LL.item;
  var P = 'trecsys-p-';
  var q = function (s) {
    return (Array.isArray(s) ? s : String(s).trim().split(/\s+/)).filter(Boolean).map(function (x) { return P + x; });
  };
  var hid = function (k) { return ' id="' + P + k + '"'; };
  var must = function (ok, what) { if (!ok) throw new Error('recsys realworld: ' + what); };
  var sum = function (xs) { return xs.reduce(function (t, v) { return t + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var pc = function (v, d) { return (100 * v).toFixed(d === undefined ? 1 : d) + '%'; };
  var spc = function (v, d) { return (v >= 0 ? '+' : '−') + pc(Math.abs(v), d); };
  var yen = function (v, d) {
    var s = v.toFixed(d || 0).split('.');
    return '¥' + fmt(s[0]) + (s[1] ? '.' + s[1] : '');
  };
  /* fill {0}, {1} ... so a caption stays one translatable string */
  var T = function (s) {
    var args = arguments;
    return s.replace(/\{(\d+)\}/g, function (_, k) { return args[+k + 1]; });
  };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var kv = function (label, k, v) {
    return '<div class="trecsys-p-kv"><i>' + label + '</i><b' + (k ? hid(k) : '') + '>' + (v === undefined ? '–' : v) + '</b></div>';
  };
  /* show exactly the listed keys of a lesson, hide the rest */
  var viewer = function (keys) {
    var all = q(keys);
    return function (a, shown) {
      var on = q(shown);
      var off = all.filter(function (x) { return on.indexOf(x) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
  };
  var join = function (xs) { return xs.join(' '); };
  var keys = function (pre, n) { return range(n).map(function (k) { return pre + k; }); };

  /* small maths, the same as Python's zlib.crc32 and math.erfc */
  var CRC = range(256).map(function (n) {
    var c = n;
    for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  var crc32 = function (s) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < s.length; i++) c = CRC[(c ^ s.charCodeAt(i)) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  };
  var erfc = function (x) {          /* Abramowitz & Stegun 7.1.26, error < 2e-7, x >= 0 */
    var t = 1 / (1 + 0.3275911 * x);
    var y = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
    return y * Math.exp(-x * x);
  };
  /* two-proportion z-test on [sessions, clicks] pairs */
  var ztest = function (A, B) {
    var ra = A[1] / A[0], rb = B[1] / B[0], p = (A[1] + B[1]) / (A[0] + B[0]);
    var se = Math.sqrt(p * (1 - p) * (1 / A[0] + 1 / B[0]));
    var z = (rb - ra) / se;
    return { ra: ra, rb: rb, lift: rb / ra - 1, pool: p, z: z, p: erfc(Math.abs(z) / Math.SQRT2) };
  };

  var S = [];

  /* ======================= 1. Offline vs online: A/B testing ======================= */
  var AB_OFF = [0.312, 0.372];                          /* NDCG@10 on last month's log: old, new */
  var AB_LOG = [5000, 4800];                            /* logged clicks; of them on the old top 10 */
  var AB_POS = [0.080, 0.046, 0.031, 0.024, 0.019];     /* logged CTR by position */
  var AB_USERS = ['u2048', 'u3172', 'u4415', 'u5530', 'u6091', 'u7264'];
  var AB_P = [0.050, 0.055], AB_PERDAY = 2500;
  var AB_WEEK = [2300, 2300, 2300, 2400, 2500, 2800, 2900];   /* sessions per arm, Mon..Sun */
  var AB_DAY7 = [[17500, 870], [17500, 955]];           /* [sessions, clicks] for A, B */
  var AB_END = [[35000, 1750], [35000, 1925]];
  var AB_REV = [182, 184], AB_P95 = [210, 238];         /* yen per session; ms */
  var AB_ARMS = AB_USERS.map(function (u) { return crc32(u) % 2; });   /* 0 = A, 1 = B */
  var AB_N = Math.pow(1.96 + 0.84, 2) * (AB_P[0] * (1 - AB_P[0]) + AB_P[1] * (1 - AB_P[1])) / Math.pow(AB_P[1] - AB_P[0], 2);
  var AB_NEED = AB_N / AB_PERDAY, AB_DAYS = Math.ceil(AB_NEED / 7) * 7;
  var AB_OLIFT = AB_OFF[1] / AB_OFF[0] - 1;
  var AB_Z7 = ztest(AB_DAY7[0], AB_DAY7[1]), AB_Z = ztest(AB_END[0], AB_END[1]);
  var AB_REVOK = AB_REV[1] >= 0.99 * AB_REV[0], AB_LAT = AB_P95[1] - AB_P95[0];
  must(crc32('u2048') === 443614833 && AB_ARMS.join('') === '101010', 'ab split');
  must(AB_OLIFT.toFixed(3) === '0.192' && AB_LOG[1] / AB_LOG[0] === 0.96, 'ab offline');
  must(Math.round(AB_N) === 31195 && AB_NEED.toFixed(1) === '12.5' && AB_DAYS === 14 &&
    sum(AB_WEEK) === AB_DAY7[0][0] && 2 * sum(AB_WEEK) === AB_END[0][0] && sum(AB_WEEK) / 7 === AB_PERDAY, 'ab sample size');
  must(AB_Z.lift.toFixed(3) === '0.100' && AB_Z.z.toFixed(2) === '2.97' && AB_Z.p.toFixed(3) === '0.003' && AB_Z.pool === 0.0525 &&
    AB_Z7.p.toFixed(3) === '0.041' && AB_Z7.ra.toFixed(4) === '0.0497' && AB_Z7.rb.toFixed(4) === '0.0546', 'ab z-test');
  must(AB_REVOK && AB_LAT === 28 && AB_LAT <= 50, 'ab guardrails');
  var AB_DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var abBar = function (v) { return Math.round(v * 500); };
  var AB_ALL = join(['oc', 'ox', 'ol', 'lg', 'ln', 'ul', 'uh', 'ga', 'gb', 'pl', 'rs', 'cl', 'nt', 'm']
    .concat(keys('ob', 2), keys('ov', 2), keys('on', 2), keys('u', 6), keys('d', 14)));
  var abView = viewer(AB_ALL);
  var abSlot = function (k) {                    /* the k-th user's place inside its arm card */
    var arm = AB_ARMS[k], j = AB_ARMS.slice(0, k).filter(function (x) { return x === arm; }).length;
    return [162 + j * 88, arm ? 248 : 112];
  };
  var abArm = function (a, arm, st) {
    var ids = arm ? ['sb0', 'sb1', 'sb2'] : ['sa0', 'sa1', 'sa2'];
    var v = st === 2 ? AB_END[arm] : st === 1 ? AB_DAY7[arm] : null;
    a.text(q(ids[0]), v ? fmt(v[0]) : '–');
    a.text(q(ids[1]), v ? fmt(v[1]) : '–');
    a.text(q(ids[2]), v ? pc(v[1] / v[0], 2) : '–');
  };
  var abPaint = function (a, k) {
    var on = [];
    if (k < 2) on = ['oc', 'ox', 'ol'].concat(keys('ob', 2), keys('ov', 2), keys('on', 2));
    if (k === 1) on = on.concat(['lg', 'ln']);
    if (k >= 2) on = ['ul', 'uh', 'ga', 'gb'].concat(keys('u', 6));
    if (k >= 3 && k <= 5) on.push('pl');
    if (k >= 4) on = on.concat(['cl'], keys('d', 14));
    if (k === 5) on.push('nt');
    if (k >= 6) on.push('rs');
    if (k === 9) on.push('m');
    abView(a, join(on));
    /* users move into their arms */
    var place = function () {
      AB_USERS.forEach(function (_, u) { var s = abSlot(u); a.move(P + 'u' + u, s[0], s[1]); });
    };
    AB_USERS.forEach(function (_, u) { tone(a, q('u' + u), k >= 2 ? (AB_ARMS[u] ? 'green' : 'gray') : ''); });
    if (k === 2 && !a.instant) {
      AB_USERS.forEach(function (_, u) { a.move(P + 'u' + u, 20, 44 + u * 36); });
      a.later(700, place);
    } else if (k >= 2) place();
    /* counters and calendar */
    abArm(a, 0, k >= 6 ? 2 : k === 5 ? 1 : 0);
    abArm(a, 1, k >= 6 ? 2 : k === 5 ? 1 : 0);
    range(14).forEach(function (d) {
      if ((k === 5 && d < 7) || k >= 6) a.add(q('d' + d), 'trecsys-p-on'); else a.rm(q('d' + d), 'trecsys-p-on');
    });
    /* result rows */
    a.text(q('r2'), k >= 7 ? AB_Z.z.toFixed(2) : '–');
    a.text(q('r3'), k >= 7 ? AB_Z.p.toFixed(3) : '–');
    a.text(q('r4'), k >= 8 ? yen(AB_REV[0]) + ' → ' + yen(AB_REV[1]) + ' ✓' : '–');
    a.text(q('r5'), k >= 8 ? AB_P95[0] + ' → ' + AB_P95[1] + ' ms ✓' : '–');
    if (k >= 8) a.show(q('r6')); else a.hide(q('r6'));
    tone(a, q('rs'), k >= 8 ? 'green' : k >= 7 ? 'blue' : 'gray');
    if (k === 8) a.add(q('gb'), 'glow'); else a.rm(q('gb'), 'glow');
  };

  S.push({
    level: 'pro', id: 'rs-ab-test', title: 'Offline vs Online: A/B Testing', pillar: 'Evaluation', file: 'ab_test.py',
    tag: 'A better score on <b>logged data</b> is a hypothesis, not a result. A planned, randomised <b>A/B test</b> with guardrails decides what ships.',
    code: [
      'import math, zlib',
      'old, new = 0.312, 0.372   # NDCG@10, log',
      'print(f"{new / old - 1:+.1%}")   # +19.2%',
      '',
      'def arm(user):            # stable 50/50',
      '    h = zlib.crc32(user.encode())',
      '    return "AB"[h % 2]',
      '',
      '# sessions per arm: 5.0% -> 5.5%',
      'p1, p2 = 0.050, 0.055     # CTR A, B',
      'var = p1 * (1 - p1) + p2 * (1 - p2)',
      'z2 = (1.96 + 0.84) ** 2   # alpha, power',
      'n = z2 * var / (p2 - p1) ** 2',
      'print(round(n), n / 2_500)  # 31195 12.5',
      '# 12.5 days -> round up to 14 (2 weeks)',
      '',
      'sa, ca = 35_000, 1_750    # A: old model',
      'sb, cb = 35_000, 1_925    # B: new model',
      'ra, rb = ca / sa, cb / sb  # .050 .055',
      'print(f"{rb / ra - 1:+.1%}")  # lift +10.0%',
      'p = (ca + cb) / (sa + sb)  # pooled CTR',
      'se = math.sqrt(p * (1 - p) * (1/sa + 1/sb))',
      'z = (rb - ra) / se         # 2.97',
      'pval = math.erfc(z / 2 ** .5)  # 0.003',
      '# day 7 gave p = 0.041: do not stop early',
      'rev, p95 = (182, 184), (210, 238)  # yen, ms',
      'ok = (rev[1] >= 0.99 * rev[0]',
      '      and p95[1] - p95[0] <= 50)',
      'ship = pval < 0.05 and ok',
      'print("ship B" if ship else "keep A")'
    ].join('\n'),
    html:
      /* offline view */
      I(P + 'oc', 20, 14, '<span class="region-l">offline · last month’s log</span>', { w: 300, h: 316, cls: 'region hidden' }) +
      I(P + 'ox', 40, 280, '', { w: 260, h: 2, cls: 'trecsys-p-axis hidden' }) +
      AB_OFF.map(function (v, k) {
        var h = abBar(v), x = 76 + k * 124;
        return I(P + 'ob' + k, x, 280 - h, '', { w: 70, h: h, cls: 'trecsys-p-bar ' + (k ? 'green' : 'gray') + ' hidden' }) +
          I(P + 'ov' + k, x - 15, 280 - h - 20, v.toFixed(3), { w: 100, cls: 'trecsys-p-tiny trecsys-p-c hidden' }) +
          I(P + 'on' + k, x - 25, 288, k ? 'new model' : 'old model', { w: 120, cls: 'trecsys-p-lab trecsys-p-c hidden' });
      }).join('') +
      I(P + 'ol', 36, 40, T('NDCG@10, new vs old: <b>{0}</b>', spc(AB_OLIFT)), { w: 270, cls: 'trecsys-p-tiny amber hidden' }) +
      I(P + 'lg', 340, 14, '<div class="hd">what the log can show</div>' +
        kv('clicks in the log', '', fmt(AB_LOG[0])) +
        kv('on items in the old model’s top 10', '', pc(AB_LOG[1] / AB_LOG[0], 0)) +
        '<div class="trecsys-p-sub">logged CTR by position</div>' +
        AB_POS.map(function (v, k) {
          return '<div class="trecsys-p-hb"><i>' + T('position {0}', k + 1) + '</i><span><em style="width:' +
            Math.round(100 * v / AB_POS[0]) + '%"></em></span><b>' + pc(v) + '</b></div>';
        }).join(''), { w: 440, cls: 'card blue hidden' }) +
      I(P + 'ln', 340, 262, 'Items the old model never showed have <b>no clicks</b>, so the log scores them as bad. And top slots get clicks partly because they are on top.', { w: 440, cls: 'trecsys-p-note red hidden' }) +
      /* online view */
      I(P + 'ul', 20, 14, 'visitors', { w: 120, cls: 'trecsys-p-lab hidden' }) +
      I(P + 'uh', 20, 238, 'crc32(id) % 2<br>0 → A · 1 → B', { w: 124, cls: 'trecsys-p-tiny hidden' }) +
      I(P + 'ga', 150, 14, '<div class="hd">A · control · old model</div>' + kv('sessions', 'sa0') + kv('clicks', 'sa1') + kv('CTR', 'sa2'),
        { w: 280, h: 128, cls: 'card gray hidden' }) +
      I(P + 'gb', 150, 150, '<div class="hd">B · test · new model</div>' + kv('sessions', 'sb0') + kv('clicks', 'sb1') + kv('CTR', 'sb2'),
        { w: 280, h: 128, cls: 'card green hidden' }) +
      AB_USERS.map(function (u, k) { return I(P + 'u' + k, 20, 44 + k * 36, u, { w: 76, cls: 'trecsys-p-uc hidden' }); }).join('') +
      I(P + 'pl', 450, 14, '<div class="hd">test plan · written first</div>' +
        kv('primary metric', '', 'CTR') +
        kv('guardrail: revenue / session', '', '≥ −1%') +
        kv('guardrail: p95 latency', '', '≤ +50 ms') +
        kv('α · power', '', '0.05 · 80%') +
        kv('sessions per arm (5.0% → 5.5%)', '', fmt(Math.round(AB_N))) +
        kv(T('days at {0} per arm', fmt(AB_PERDAY)), '', AB_NEED.toFixed(1) + ' → ' + AB_DAYS),
        { w: 330, cls: 'card purple hidden' }) +
      I(P + 'rs', 450, 14, '<div class="hd">' + T('result after {0} days', AB_DAYS) + '</div>' +
        kv('CTR, A → B', 'r0', pc(AB_Z.ra, 2) + ' → ' + pc(AB_Z.rb, 2)) +
        kv('relative lift', 'r1', spc(AB_Z.lift)) +
        kv('z', 'r2') + kv('p-value', 'r3') +
        kv('revenue / session', 'r4') + kv('p95 latency', 'r5') +
        '<div class="trecsys-p-dec hidden"' + hid('r6') + '>decision: ship B, keep a 5% holdout</div>',
        { w: 330, cls: 'card gray hidden' }) +
      I(P + 'cl', 20, 282, T('{0} days = two full weeks · weekends are busier', AB_DAYS), { w: 760, cls: 'trecsys-p-tiny hidden' }) +
      range(14).map(function (d) {
        return I(P + 'd' + d, 20 + d * 54, 300, '<b>' + AB_DOW[d % 7] + '</b><small>' + fmt(AB_WEEK[d % 7]) + '</small>',
          { w: 50, h: 36, cls: 'trecsys-p-day' + (d % 7 >= 5 ? ' trecsys-p-we' : '') + ' hidden' });
      }).join('') +
      I(P + 'nt', 20, 346, T('Day 7: A {0}, B {1}, p = {2}. Tempting, but the plan says {3} days: stopping the first time p dips under 0.05 (<b>peeking</b>) makes false wins far more likely.',
        pc(AB_Z7.ra, 2), pc(AB_Z7.rb, 2), AB_Z7.p.toFixed(3), AB_DAYS), { w: 760, cls: 'trecsys-p-note amber hidden' }) +
      moral('m', 398, 'Offline metrics pick candidates; an online test decides'),
    steps: [
      { line: [1, 2], say: T('Offline, the new ranker wins: NDCG@10 <b>{0} → {1}</b> ({2}) on last month’s click log. Will customers really click more?',
        AB_OFF[0].toFixed(3), AB_OFF[1].toFixed(3), spc(AB_OLIFT)), run: function (a) { abPaint(a, 0); }, wait: 3200 },
      { line: [1], say: T('Not necessarily. The log only holds reactions to what the <b>old model showed</b>: {0} of its clicks sit on the old top 10, and top slots win clicks just for being on top (<b>position bias</b>).',
        pc(AB_LOG[1] / AB_LOG[0], 0)), run: function (a) { abPaint(a, 1); }, wait: 3800 },
      { line: [4, 5, 6], say: 'So test it online. Each visitor is hashed into arm <b>A</b> (old model) or <b>B</b> (new model): random, 50/50, and the same person always sees the same arm.',
        run: function (a) { abPaint(a, 2); }, wait: 3400 },
      { line: [8, 9, 10, 11, 12], say: T('Write the plan <b>before</b> starting: one primary metric (CTR), guardrails that must not get worse, and the sample size: <b>{0}</b> sessions per arm to detect 5.0% → 5.5%.',
        fmt(Math.round(AB_N))), run: function (a) { abPaint(a, 3); }, wait: 3800 },
      { line: [13, 14], say: T('At {0} sessions per arm a day that is {1} days. Round up to <b>{2} days</b>, two full weeks, because weekday and weekend shoppers behave differently.',
        fmt(AB_PERDAY), AB_NEED.toFixed(1), AB_DAYS), run: function (a) { abPaint(a, 4); }, wait: 3600 },
      { line: [24], say: T('Day 7: B is ahead and p = {0}, already under 0.05. Stopping now would be <b>peeking</b>. The plan said {1} days, so the test keeps running.',
        AB_Z7.p.toFixed(3), AB_DAYS), run: function (a) { abPaint(a, 5); }, wait: 3800 },
      { line: [16, 17, 18, 19], say: T('Day {0}: A {1}, B {2}. A relative <b>lift of {3}</b>: real, but well below the {4} the offline score suggested.',
        AB_DAYS, pc(AB_Z.ra, 2), pc(AB_Z.rb, 2), spc(AB_Z.lift), spc(AB_OLIFT)), run: function (a) { abPaint(a, 6); }, wait: 3600 },
      { line: [20, 21, 22, 23], say: T('Two-proportion z-test: pooled CTR {0}, z = <b>{1}</b>, p = <b>{2}</b>. A gap this big would be very unlikely if the two models were equal.',
        pc(AB_Z.pool, 2), AB_Z.z.toFixed(2), AB_Z.p.toFixed(3)), run: function (a) { abPaint(a, 7); }, wait: 3600 },
      { line: [25, 26, 27, 28, 29], say: T('Guardrails hold: revenue per session {0} → {1}, p95 latency +{2} ms (limit +50). Decision: <b>ship B</b>, and keep a small holdout to watch it over time.',
        yen(AB_REV[0]), yen(AB_REV[1]), AB_LAT), run: function (a) { abPaint(a, 8); }, wait: 3800 },
      { line: [29], say: 'Offline scores tell you <b>what to test</b>. Only a planned, randomised online test tells you <b>what to ship</b>.',
        run: function (a) { abPaint(a, 9); }, wait: 3600 }
    ]
  });

  /* ======================= 2. Feedback loops and popularity bias ======================= */
  var FB_IT = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  var FB_C0 = [40, 36, 30, 24, 18, 12, 8, 4];                     /* clicks so far */
  var FB_CTR = [0.05, 0.04, 0.05, 0.03, 0.06, 0.04, 0.09, 0.07];  /* true CTR, unknown to the model */
  var FB_SLOT = [500, 300, 200];                                  /* views per round, by slot */
  var FB_R = 6;
  var fbRun = function (explore) {
    var c = FB_C0.slice(), seen = FB_C0.map(function () { return 0; }), gain = seen.slice(), hist = [];
    for (var r = 0; r < FB_R; r++) {
      var top = range(8).sort(function (x, y) { return c[y] - c[x] || x - y; });
      var show = top.slice(0, 3);
      if (explore) { var tail = top.slice(2); show = top.slice(0, 2).concat([tail[r % tail.length]]); }
      show.forEach(function (it, s) {
        var g = Math.round(FB_SLOT[s] * FB_CTR[it]);
        seen[it] += FB_SLOT[s]; c[it] += g; gain[it] += g;
      });
      hist.push({ show: show, c: c.slice(), seen: seen.slice(), gain: gain.slice() });
    }
    return hist;
  };
  var gini = function (xs) {
    var s = xs.slice().sort(function (x, y) { return x - y; }), n = s.length;
    var cum = sum(s.map(function (x, i) { return (i + 1) * x; }));
    return 2 * cum / (n * sum(s)) - (n + 1) / n;
  };
  var fbStats = function (h) {
    return { cover: h.seen.filter(function (v) { return v > 0; }).length / 8, gini: gini(h.seen), add: sum(h.c) - sum(FB_C0) };
  };
  var FB_POP = fbRun(false), FB_EXP = fbRun(true);
  var FB_S0 = fbStats(FB_POP[FB_R - 1]), FB_S1 = fbStats(FB_EXP[FB_R - 1]);
  var FB_SEQ = FB_EXP.map(function (h) { return FB_IT[h.show[2]]; });
  var FB_BEST = FB_CTR.indexOf(Math.max.apply(null, FB_CTR));
  must(FB_POP[0].c.join() === '65,48,40,24,18,12,8,4' && FB_POP[2].c[0] === 115 &&
    FB_POP[5].c.join() === '190,108,90,24,18,12,8,4' && FB_POP[5].seen.join() === '3000,1800,1200,0,0,0,0,0', 'loop run');
  must(FB_EXP[5].c.join() === '190,108,40,30,30,20,26,18' && FB_SEQ.join('') === 'CDEFGH', 'explore run');
  must(FB_S0.cover === 0.375 && FB_S0.gini.toFixed(3) === '0.700' && FB_S0.add === 282 &&
    FB_S1.cover === 1 && FB_S1.gini.toFixed(3) === '0.575' && FB_S1.add === 290 && FB_BEST === 6, 'loop stats');
  must(FB_EXP[5].gain[6] / FB_EXP[5].seen[6] === FB_CTR[6], 'measured CTR');
  var FB_BASE = 250, fbX = function (i) { return 112 + i * 42; };
  var FB_ALL = join(['fc', 'fx0', 'lv', 'lt', 'lm', 'rd', 'mt', 'fx', 'fn', 'fm']
    .concat(keys('b', 8), keys('bv', 8), keys('bl', 8), keys('vw', 8), keys('tc', 8), keys('mc', 8)));
  var fbView = viewer(FB_ALL);
  var fbPaint = function (a, k) {
    /* which simulated state is on stage */
    var h = k === 0 ? null : k === 1 ? FB_POP[0] : k === 2 ? FB_POP[2] : k <= 5 ? FB_POP[5] : FB_EXP[5];
    var c = h ? h.c : FB_C0, seen = h ? h.seen : FB_C0.map(function () { return 0; });
    var on = ['fc', 'fx0', 'lv', 'rd', 'mt'].concat(keys('b', 8), keys('bv', 8), keys('bl', 8), keys('vw', 8));
    if (k >= 4) on = on.concat(['lt'], keys('tc', 8));
    if (k === 5 || k >= 7) on = on.concat(['lm'], keys('mc', 8));
    if (k === 8 || k === 9) { on.splice(on.indexOf('rd'), 1); on.push('fx'); }
    if (k === 4) on.push('fn');
    if (k === 9) on.push('fm');
    fbView(a, join(on));
    FB_IT.forEach(function (_, i) {
      var hgt = Math.max(2, c[i]);
      a.css(P + 'b' + i, 'top', (FB_BASE - hgt) + 'px');
      a.css(P + 'b' + i, 'height', hgt + 'px');
      a.css(P + 'bv' + i, 'top', (FB_BASE - hgt - 17) + 'px');
      a.text(q('bv' + i), String(c[i]));
      a.text(q('vw' + i), seen[i] ? fmt(seen[i]) : '0');
      a.text(q('mc' + i), seen[i] ? pc(h.gain[i] / seen[i], 0) : '?');
      tone(a, q('b' + i), k === 4 && i === FB_BEST ? 'red' : seen[i] ? (k >= 6 && i >= 2 ? 'purple' : 'blue') : 'gray');
      if (k === 4 && i === FB_BEST) a.add(q('b' + i + ' tc' + i), 'glow'); else a.rm(q('b' + i + ' tc' + i), 'glow');
    });
    /* round card */
    var r = k === 0 ? 0 : k === 1 ? 1 : k === 2 ? 3 : FB_R;
    a.text(q('rh'), k >= 6 ? T('{0} rounds · slot 3 explores', FB_R) : r ? T('round {0} of {1} · rank by clicks', r, FB_R) : 'before round 1 · rank by clicks');
    range(3).forEach(function (s) {
      var v = '–';
      if (h) v = k >= 6 && s === 2 ? FB_SEQ.join(' ') : FB_IT[h.show[s]];
      a.text(q('fr' + s), v);
    });
    /* metrics */
    a.text(q('m00'), k >= 5 ? pc(FB_S0.cover) : '–');
    a.text(q('m01'), k >= 5 ? FB_S0.gini.toFixed(3) : '–');
    a.text(q('m02'), k >= 5 ? String(FB_S0.add) : '–');
    a.text(q('m10'), k >= 7 ? pc(FB_S1.cover, 0) : '–');
    a.text(q('m11'), k >= 7 ? FB_S1.gini.toFixed(3) : '–');
    a.text(q('m12'), k >= 7 ? String(FB_S1.add) : '–');
    tone(a, q('mt'), k >= 7 ? 'green' : k >= 5 ? 'red' : 'gray');
  };
  var FB_IPW = FB_SLOT.map(function (v) { return sum(FB_SLOT) / v; });
  must(FB_IPW.map(function (v) { return v.toFixed(1); }).join() === '2.0,3.3,5.0', 'ipw');

  S.push({
    level: 'pro', id: 'rs-feedback-loop', title: 'Feedback Loops and Popularity Bias', pillar: 'Bias', file: 'feedback_loop.py',
    tag: 'A recommender trains on clicks it <b>caused</b>. Popular items get shown, clicked and shown again, while the <b>long tail</b> never gets a chance.',
    code: [
      'clicks = {"A": 40, "B": 36, "C": 30,',
      '          "D": 24, "E": 18, "F": 12,',
      '          "G": 8, "H": 4}',
      'ctr = {"A": .05, "B": .04, "C": .05,',
      '       "D": .03, "E": .06, "F": .04,',
      '       "G": .09, "H": .07}    # hidden',
      'SLOTS = [500, 300, 200]   # views/round',
      'START = sum(clicks.values())   # 172',
      '',
      'def run(rounds, explore=False):',
      '    c = dict(clicks)',
      '    seen = dict.fromkeys(clicks, 0)',
      '    for r in range(rounds):',
      '        top = sorted(c, key=c.get,',
      '                     reverse=True)',
      '        show = top[:3]  # most clicked',
      '        if explore:  # slot 3 = tail',
      '            tail = top[2:]',
      '            pick = tail[r % len(tail)]',
      '            show = top[:2] + [pick]',
      '        for item, v in zip(show, SLOTS):',
      '            seen[item] += v',
      '            c[item] += round(v * ctr[item])',
      '    return c, seen',
      '',
      'def gini(xs):         # 0 even, 1 one item',
      '    xs, n = sorted(xs), len(xs)',
      '    cum = sum((i + 1) * x',
      '              for i, x in enumerate(xs))',
      '    total = n * sum(xs)',
      '    return 2 * cum / total - (n + 1) / n',
      '',
      'for explore in (False, True):',
      '    c, seen = run(6, explore)',
      '    views = list(seen.values())',
      '    cover = sum(v > 0 for v in views) / 8',
      '    new = sum(c.values()) - START',
      '    print(cover, round(gini(views), 3), new)',
      '# False: 0.375 0.7 282',
      '# True:  1.0 0.575 290'
    ].join('\n'),
    html:
      I(P + 'fc', 20, 14, '<span class="region-l">clicks per item</span>', { w: 440, h: 324, cls: 'region hidden' }) +
      I(P + 'fx0', 108, FB_BASE, '', { w: 340, h: 2, cls: 'trecsys-p-axis hidden' }) +
      FB_IT.map(function (it, i) {
        var x = fbX(i);
        return I(P + 'b' + i, x, FB_BASE - FB_C0[i], '', { w: 30, h: FB_C0[i], cls: 'trecsys-p-bar gray hidden' }) +
          I(P + 'bv' + i, x - 10, FB_BASE - FB_C0[i] - 17, String(FB_C0[i]), { w: 50, cls: 'trecsys-p-tiny trecsys-p-c hidden' }) +
          I(P + 'bl' + i, x - 10, FB_BASE + 5, '<b>' + it + '</b>', { w: 50, cls: 'trecsys-p-lab trecsys-p-c hidden' }) +
          I(P + 'vw' + i, x - 10, FB_BASE + 27, '0', { w: 50, cls: 'trecsys-p-tiny trecsys-p-c hidden' }) +
          I(P + 'tc' + i, x - 4, FB_BASE + 47, pc(FB_CTR[i], 0), { w: 38, cls: 'trecsys-p-tiny trecsys-p-c trecsys-p-tag amber hidden' }) +
          I(P + 'mc' + i, x - 10, FB_BASE + 69, '?', { w: 50, cls: 'trecsys-p-tiny trecsys-p-c hidden' });
      }).join('') +
      I(P + 'lv', 26, FB_BASE + 27, 'views', { w: 80, cls: 'trecsys-p-rl hidden' }) +
      I(P + 'lt', 26, FB_BASE + 47, 'true CTR', { w: 80, cls: 'trecsys-p-rl amber hidden' }) +
      I(P + 'lm', 26, FB_BASE + 69, 'measured', { w: 80, cls: 'trecsys-p-rl hidden' }) +
      I(P + 'rd', 480, 14, '<div class="hd"' + hid('rh') + '>–</div>' +
        FB_SLOT.map(function (v, s) { return kv(T('slot {0} · {1} views', s + 1, v), 'fr' + s); }).join(''),
        { w: 300, cls: 'card blue hidden' }) +
      I(P + 'fx', 480, 14, '<div class="hd">more fixes</div>' +
        '<div class="trecsys-p-fix"><b>exploration</b><span>a small share ε of slots goes to new and tail items</span></div>' +
        '<div class="trecsys-p-fix"><b>IPW</b><span>' + T('weight a click by 1 / chance it was seen: slot 1 ×{0}, slot 3 ×{1}', FB_IPW[0].toFixed(0), FB_IPW[2].toFixed(0)) + '</span></div>' +
        '<div class="trecsys-p-fix"><b>penalty</b><span>subtract a little for popularity in the score</span></div>' +
        '<div class="trecsys-p-fix"><b>diversity</b><span>cap items per category in the top slots</span></div>',
        { w: 300, cls: 'card purple hidden' }) +
      I(P + 'mt', 480, 226, '<div class="hd">after 6 rounds</div>' +
        '<div class="trecsys-p-tr trecsys-p-th"><i></i><b>popularity</b><b>+ explore</b></div>' +
        '<div class="trecsys-p-tr"><i>items ever shown</i><b' + hid('m00') + '>–</b><b' + hid('m10') + '>–</b></div>' +
        '<div class="trecsys-p-tr"><i>exposure Gini</i><b' + hid('m01') + '>–</b><b' + hid('m11') + '>–</b></div>' +
        '<div class="trecsys-p-tr"><i>new clicks</i><b' + hid('m02') + '>–</b><b' + hid('m12') + '>–</b></div>',
        { w: 300, cls: 'card gray hidden' }) +
      I(P + 'fn', 20, 346, T('G would earn {0} clicks per 1,000 views, more than any other item, but with 0 views it has 0 clicks, so the model keeps ranking it last.',
        Math.round(1000 * FB_CTR[FB_BEST])), { w: 440, cls: 'trecsys-p-note red hidden' }) +
      moral('fm', 398, 'A model learns only from what it shows: give the tail a fair chance'),
    steps: [
      { line: [0, 1, 2, 6], say: T('Eight products and their clicks so far. Each round {0} views go to three slots ({1}, {2}, {3}), and the model fills them with the <b>most-clicked</b> items.',
        fmt(sum(FB_SLOT)), FB_SLOT[0], FB_SLOT[1], FB_SLOT[2]), run: function (a) { fbPaint(a, 0); }, wait: 3400 },
      { line: [12, 13, 14, 15, 20, 21, 22], say: T('Round 1: A, B and C are shown and win {0} new clicks between them. Nobody else can win one: <b>no views, no clicks</b>.',
        sum(FB_POP[0].c) - sum(FB_C0)), run: function (a) { fbPaint(a, 1); }, wait: 3400 },
      { line: [12, 22], say: T('Round 3: A is at {0}. More clicks → a higher rank → more views → more clicks. That is the <b>feedback loop</b>.',
        FB_POP[2].c[0]), run: function (a) { fbPaint(a, 2); }, wait: 3200 },
      { line: [32, 33], say: T('Round {0}: A {1}, B {2}, C {3}. D to H have not moved since the start: the <b>long tail starves</b>.',
        FB_R, FB_POP[5].c[0], FB_POP[5].c[1], FB_POP[5].c[2]), run: function (a) { fbPaint(a, 3); }, wait: 3200 },
      { line: [3, 4, 5], say: T('The hidden truth: G’s real CTR is <b>{0}</b>, the best in the catalogue. It never got a single view, so the clicks will never tell the model.',
        pc(FB_CTR[FB_BEST], 0)), run: function (a) { fbPaint(a, 4); }, wait: 3800 },
      { line: [25, 26, 27, 28, 29, 30, 35], say: T('Measure it: only <b>{0}</b> of items were ever shown, and the <b>Gini of exposure</b> is {1} (0 = every item seen equally, 1 = one item gets all views).',
        pc(FB_S0.cover), FB_S0.gini.toFixed(3)), run: function (a) { fbPaint(a, 5); }, wait: 3800 },
      { line: [16, 17, 18, 19], say: T('Fix: make slot 3 an <b>exploration slot</b> that moves through the tail ({0}). Real systems pick at random with a small ε; here it rotates so the numbers stay fixed.',
        FB_SEQ.join(' → ')), run: function (a) { fbPaint(a, 6); }, wait: 3800 },
      { line: [34, 35, 36, 37, 38, 39], say: T('Every item has now been seen: coverage {0}, Gini {1}, and {2} new clicks instead of {3}. The model can now <b>measure</b> G’s {4}.',
        pc(FB_S1.cover, 0), FB_S1.gini.toFixed(3), FB_S1.add, FB_S0.add, pc(FB_CTR[FB_BEST], 0)), run: function (a) { fbPaint(a, 7); }, wait: 3800 },
      { line: [22], say: 'More fixes: weight each click by <b>1 / its chance of being seen</b> (inverse propensity weighting), add a popularity penalty, and keep diversity rules in the final list.',
        run: function (a) { fbPaint(a, 8); }, wait: 3800 },
      { line: [39], say: 'Popularity feeds itself. Spend a little traffic on exploration and correct for exposure, or the model only ever learns about its own favourites.',
        run: function (a) { fbPaint(a, 9); }, wait: 3600 }
    ]
  });

  /* ======================= 3. Case: an online shop in Japan ======================= */
  var JP_SESS = 1200000, JP_MOB = 0.78, JP_CONV = 0.02, JP_AOV = 4800, JP_MEM = 0.62, JP_GOAL = 0.05;
  var JP_RPS = Math.round(JP_CONV * JP_AOV * 100) / 100;
  var JP_MON = [52, 34, 36, 35, 37, 44, 58, 40, 36, 38, 47, 66];      /* orders per month, thousands */
  var JP_MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var JP_TAG = { 0: '福袋', 6: 'お中元', 11: 'お歳暮' };
  var JP_AVG = sum(JP_MON) / 12, JP_RATIO = JP_MON[11] / JP_AVG;
  var JP_TOP3 = range(12).sort(function (x, y) { return JP_MON[y] - JP_MON[x]; }).slice(0, 3);
  var JP_WEEKS = [4, 6, 8, 4];
  var JP_WEND = JP_WEEKS.map(function (_, j) { return sum(JP_WEEKS.slice(0, j + 1)); });
  var JP_STAGE = [['Baseline', 'KPI: clicks on recs'], ['Bought together', 'KPI: add-to-cart'], ['Personal ranking', 'KPI: NDCG offline'], ['A/B test', 'KPI: revenue / session']];
  var JP_ITEMS = ['Sencha', 'Wagashi', 'Gift box', 'Rice 5 kg', 'Miso', 'Towels'];
  var JP_DEC = [['Rice 5 kg', 2600], ['Sencha gift set', 4100], ['Towel gift set', 2900], ['Wagashi assortment', 3650], ['Miso trio', 1200]];
  var JP_DECS = JP_DEC.slice().sort(function (x, y) { return y[1] - x[1]; });
  var JP_BASK = [[0, 1], [0, 1, 2], [0, 2], [3, 4], [0, 1], [5, 2], [3, 4, 0], [4]];
  var JP_HAS = JP_BASK.filter(function (b) { return b.indexOf(0) >= 0; });
  var jpWith = function (it) { return JP_HAS.filter(function (b) { return b.indexOf(it) >= 0; }).length; };
  var JP_CONF = jpWith(1) / JP_HAS.length, JP_CONF2 = jpWith(2) / JP_HAS.length;
  var JP_BASE = JP_BASK.filter(function (b) { return b.indexOf(1) >= 0; }).length / JP_BASK.length;
  var JP_LIFT = JP_CONF / JP_BASE;
  var JP_SCORE = [[3, 0.31], [1, 0.29], [2, 0.24], [0, 0.22], [4, 0.18], [5, 0.12]];
  var JP_BOUGHT = [3, 0];
  var JP_TOP4 = JP_SCORE.filter(function (s) { return JP_BOUGHT.indexOf(s[0]) < 0; })
    .sort(function (x, y) { return y[1] - x[1]; }).slice(0, 4).map(function (s) { return s[0]; });
  var JP_A = [280000, 5600, 4800], JP_B = [280000, 5936, 4950];
  var jpRps = function (x) { return x[1] * x[2] / x[0]; };
  var JP_R = [jpRps(JP_A), jpRps(JP_B)], JP_UP = JP_R[1] / JP_R[0] - 1;
  var JP_Z = ztest([JP_A[0], JP_A[1]], [JP_B[0], JP_B[1]]);
  var JP_MONTH = Math.round(JP_SESS * (JP_R[1] - JP_R[0]));
  must(JP_RPS === 96 && sum(JP_MON) === 523 && JP_RATIO.toFixed(2) === '1.51' && JP_AVG.toFixed(1) === '43.6' &&
    JP_TOP3.join() === '11,6,0' && JP_WEND.join() === '4,10,18,22', 'jp season/plan');
  must(JP_DECS[0] === JP_DEC[1] && JP_HAS.length === 5 && jpWith(1) === 3 && JP_CONF === 0.6 && JP_CONF2 === 0.4 &&
    JP_BASE === 0.375 && JP_LIFT.toFixed(2) === '1.60', 'jp baskets');
  must(JP_TOP4.join() === '1,2,4,5', 'jp ranking');
  must(JP_R[0] === 96 && JP_R[1].toFixed(2) === '104.94' && JP_UP.toFixed(3) === '0.093' && JP_UP > JP_GOAL &&
    JP_Z.z.toFixed(2) === '3.16' && JP_Z.p.toFixed(3) === '0.002' && JP_MONTH === 10728000, 'jp results');
  var JP_ALL = join(['br', 'dt', 'w0', 'w1', 'w2', 'w3', 'w4', 'w5', 'jm'].concat(keys('pc', 4)));
  var jpView = viewer(JP_ALL);
  var jpPaint = function (a, k) {
    var on = ['br'];
    if (k >= 1) on.push('dt');
    var ws = { 2: 'w0', 3: 'w0', 4: 'w1', 5: 'w2', 6: 'w3', 7: 'w4', 8: 'w5', 9: 'w5' }[k];
    if (ws) on.push(ws);
    if (k >= 3 && k !== 7) on = on.concat(keys('pc', 4));
    if (k === 9) on.push('jm');
    jpView(a, join(on));
    var act = k >= 4 && k <= 6 ? k - 4 : k >= 8 ? 3 : -1;
    range(4).forEach(function (j) {
      var t = act < 0 ? 'gray' : j < act || k >= 9 ? 'green' : j === act ? 'blue' : 'gray';
      tone(a, q('pc' + j), t);
      if (j === act && k < 9) a.add(q('pc' + j), 'glow'); else a.rm(q('pc' + j), 'glow');
    });
    tone(a, q('br'), k >= 8 ? 'green' : 'blue');
    a.text(q('bg'), k >= 8 ? T('{0} reached: {1}', spc(JP_GOAL, 0), spc(JP_UP)) : T('goal: {0} revenue / session', spc(JP_GOAL, 0)));
  };
  var jpBar = function (v) { return Math.round(v * 100 / 66); };

  S.push({
    level: 'pro', id: 'rs-japan-shop', title: 'Case: An Online Shop in Japan', pillar: 'Client case', file: 'hanamori.py',
    tag: 'A client project for a Tokyo online shop: <b>KPIs</b>, the data, Japan’s <b>gift seasons</b>, a staged plan, privacy, and results proved with an A/B test.',
    code: [
      '# orders per month (thousands), Jan..Dec',
      'months = [52, 34, 36, 35, 37, 44,',
      '          58, 40, 36, 38, 47, 66]',
      'avg = sum(months) / 12          # 43.6',
      'print(round(months[11] / avg, 2))  # 1.51',
      '# peaks: Jan 福袋, Jul お中元, Dec お歳暮',
      '',
      'baskets = [',
      '    {"sencha", "wagashi"},',
      '    {"sencha", "wagashi", "gift box"},',
      '    {"sencha", "gift box"},',
      '    {"rice", "miso"},',
      '    {"sencha", "wagashi"},',
      '    {"towels", "gift box"},',
      '    {"rice", "miso", "sencha"}, {"miso"}]',
      'has = [b for b in baskets if "sencha" in b]',
      'both = sum("wagashi" in b for b in has)',
      'conf = both / len(has)    # 3/5 = 0.6',
      'n_w = sum("wagashi" in b for b in baskets)',
      'base = n_w / len(baskets)       # 0.375',
      'print(conf, round(conf / base, 2))  # 1.6',
      '',
      'score = {"rice": .31, "wagashi": .29,',
      '         "gift box": .24, "sencha": .22,',
      '         "miso": .18, "towels": .12}',
      'bought = {"rice", "sencha"}  # 30 days',
      'left = [k for k in score if k not in bought]',
      'top4 = sorted(left, key=score.get,',
      '              reverse=True)[:4]',
      '',
      '# (sessions, orders, average order in yen)',
      'A = (280_000, 5_600, 4_800)     # control',
      'B = (280_000, 5_936, 4_950)     # personal',
      'rps = [o * aov / s for s, o, aov in (A, B)]',
      'lift = rps[1] / rps[0] - 1      # +9.3%',
      'ca, cb = A[1] / A[0], B[1] / B[0]',
      'p = (A[1] + B[1]) / (A[0] + B[0])',
      'se = (p * (1 - p) * 2 / A[0]) ** .5',
      'z = (cb - ca) / se              # 3.16',
      'gain = 1_200_000 * (rps[1] - rps[0])',
      'print(rps, f"{lift:+.1%}", round(z, 2))',
      'print(round(gain))              # 10728000'
    ].join('\n'),
    html:
      I(P + 'br', 20, 14, '<div class="hd">Hanamori Market · Tokyo</div>' +
        '<div class="trecsys-p-sub">online shop: food, gifts, home goods</div>' +
        kv('sessions / month', '', (JP_SESS / 1e6).toFixed(1) + 'M') +
        kv('on smartphones', '', pc(JP_MOB, 0)) +
        kv('conversion', '', pc(JP_CONV, 2)) +
        kv('average order', '', yen(JP_AOV)) +
        kv('revenue / session', '', yen(JP_RPS)) +
        '<div class="trecsys-p-goal"' + hid('bg') + '>–</div>', { w: 250, cls: 'card blue hidden' }) +
      I(P + 'dt', 20, 222, '<div class="hd">data we can use</div>' +
        kv('orders', '', '24 months') +
        kv('product views, cart adds', '', '90 days') +
        kv('point members', '', T('{0} of orders', pc(JP_MEM, 0))) +
        kv('guests', '', 'session only'), { w: 250, cls: 'card gray hidden' }) +
      /* workspace 0: seasons */
      I(P + 'w0', 290, 14, '<div class="hd">orders per month, last year (thousands)</div>' +
        '<div class="trecsys-p-mons">' + JP_MON.map(function (v, m) {
          var pk = JP_TOP3.indexOf(m) >= 0;
          return '<div class="trecsys-p-mo' + (pk ? ' red' : '') + '"><em>' + (JP_TAG[m] || '') + '</em><small>' + v + '</small>' +
            '<i style="height:' + jpBar(v) + 'px"></i><b>' + JP_MN[m] + '</b></div>';
        }).join('') + '</div>' +
        '<div class="trecsys-p-sub">' + T('average {0}k a month · December is {1}× the average', JP_AVG.toFixed(1), JP_RATIO.toFixed(2)) + '</div>',
        { w: 490, h: 200, cls: 'card gray hidden' }) +
      /* workspace 1: baseline */
      I(P + 'w1', 290, 14, '<div class="hd">stage 1 · top sellers in Gifts, December</div>' +
        JP_DECS.map(function (r, k) {
          return '<div class="trecsys-p-hb trecsys-p-rank' + (k < 3 ? ' blue' : '') + '"><i>' + (k + 1) + '. ' + r[0] + '</i><span><em style="width:' +
            Math.round(100 * r[1] / JP_DECS[0][1]) + '%"></em></span><b>' + fmt(r[1]) + '</b></div>';
        }).join('') +
        '<div class="trecsys-p-sub">top 3 shown to everyone · no personal data needed</div>',
        { w: 490, h: 200, cls: 'card blue hidden' }) +
      /* workspace 2: bought together */
      I(P + 'w2', 290, 14, '<div class="hd">stage 2 · frequently bought together</div>' +
        '<div class="trecsys-p-bk">' + JP_BASK.map(function (b) {
          var hit = b.indexOf(0) >= 0;
          return '<div class="trecsys-p-bx' + (hit ? (b.indexOf(1) >= 0 ? ' green' : ' blue') : '') + '">' +
            b.map(function (it) { return '<span>' + JP_ITEMS[it] + '</span>'; }).join('') + '</div>';
        }).join('') + '</div>' +
        '<div class="trecsys-p-bs">' +
        kv('baskets with Sencha', '', String(JP_HAS.length)) +
        kv('… also Wagashi', '', jpWith(1) + ' = ' + pc(JP_CONF, 0)) +
        kv('… also Gift box', '', jpWith(2) + ' = ' + pc(JP_CONF2, 0)) +
        kv('Wagashi in any basket', '', pc(JP_BASE, 1)) +
        kv('lift', '', JP_LIFT.toFixed(2)) + '</div>',
        { w: 490, h: 200, cls: 'card blue hidden' }) +
      /* workspace 3: personal ranking on a phone */
      I(P + 'w3', 290, 14, '<div class="hd">stage 3 · personal ranking for one member</div>' +
        '<div class="trecsys-p-ph"><div class="trecsys-p-pt">for you</div>' +
        JP_TOP4.map(function (it) { return '<div class="trecsys-p-tile">' + JP_ITEMS[it] + '</div>'; }).join('') + '</div>' +
        '<div class="trecsys-p-cand">' + JP_SCORE.map(function (s) {
          var out = JP_BOUGHT.indexOf(s[0]) >= 0;
          return '<div class="trecsys-p-kv' + (out ? ' trecsys-p-out' : '') + '"><i>' + JP_ITEMS[s[0]] + (out ? ' · bought, skip' : '') + '</i><b>' + s[1].toFixed(2) + '</b></div>';
        }).join('') + '</div>',
        { w: 490, h: 200, cls: 'card blue hidden' }) +
      /* workspace 4: risks */
      I(P + 'w4', 290, 14, '<div class="hd">risks and how we handle them</div>' +
        '<div class="trecsys-p-fix"><b>privacy</b><span>As of 2026, Japan’s Act on the Protection of Personal Information (APPI) applies to businesses that handle personal data. Say what the data is used for, keep it secure, and take care before giving it to anyone else. Collect only what the recommender needs.</span></div>' +
        '<div class="trecsys-p-fix"><b>seasons</b><span>a test in December mixes gift buying with the model: test in a calm month, then watch the peak</span></div>' +
        '<div class="trecsys-p-fix"><b>cold start</b><span>new seasonal gift sets have no history: use category and price until clicks arrive</span></div>' +
        '<div class="trecsys-p-fix"><b>repeats</b><span>nobody needs a second rice cooker: filter recent purchases</span></div>' +
        '<div class="trecsys-p-sub">General education, not legal advice.</div>',
        { w: 490, cls: 'card amber hidden' }) +
      /* workspace 5: results */
      I(P + 'w5', 290, 14, '<div class="hd">stage 4 · A/B test, 4 weeks in October</div>' +
        '<div class="trecsys-p-tr trecsys-p-th"><i></i><b>control</b><b>personal</b></div>' +
        '<div class="trecsys-p-tr"><i>sessions</i><b>' + fmt(JP_A[0]) + '</b><b>' + fmt(JP_B[0]) + '</b></div>' +
        '<div class="trecsys-p-tr"><i>orders · conversion</i><b>' + fmt(JP_A[1]) + ' · ' + pc(JP_Z.ra, 2) + '</b><b>' + fmt(JP_B[1]) + ' · ' + pc(JP_Z.rb, 2) + '</b></div>' +
        '<div class="trecsys-p-tr"><i>average order</i><b>' + yen(JP_A[2]) + '</b><b>' + yen(JP_B[2]) + '</b></div>' +
        '<div class="trecsys-p-tr"><i>revenue / session</i><b>' + yen(JP_R[0], 2) + '</b><b>' + yen(JP_R[1], 2) + '</b></div>' +
        '<div class="trecsys-p-sub">' + T('lift {0} · conversion z = {1}, p = {2} · about {3} a month', spc(JP_UP), JP_Z.z.toFixed(2), JP_Z.p.toFixed(3), '¥' + (JP_MONTH / 1e6).toFixed(1) + 'M') + '</div>',
        { w: 490, h: 200, cls: 'card green hidden' }) +
      /* plan board */
      JP_STAGE.map(function (s, j) {
        return I(P + 'pc' + j, 290 + j * 124, 226, '<b>' + (j + 1) + ' · ' + s[0] + '</b><small>' + T('weeks {0}–{1}', j ? JP_WEND[j - 1] + 1 : 1, JP_WEND[j]) + '</small><em>' + s[1] + '</em>',
          { w: 118, h: 112, cls: 'trecsys-p-stg gray hidden' });
      }).join('') +
      moral('jm', 398, 'Ship in stages, respect seasons and privacy, prove it with a test'),
    steps: [
      { line: [33, 34], say: T('Client: <b>Hanamori Market</b>, a Tokyo online shop for food, gifts and home goods. Goal: raise <b>revenue per session</b> ({0}) by at least {1}.',
        yen(JP_RPS), pc(JP_GOAL, 0)), run: function (a) { jpPaint(a, 0); }, wait: 3400 },
      { line: [25], say: T('The data: two years of orders, recent views and cart adds, and the <b>point programme</b>. Members place {0} of orders, so most buyers have a history. {1} of sessions are on phones.',
        pc(JP_MEM, 0), pc(JP_MOB, 0)), run: function (a) { jpPaint(a, 1); }, wait: 3800 },
      { line: [0, 1, 2, 3, 4, 5], say: T('Japan has strong gift seasons: summer gifts (<b>お中元</b>) in July, year-end gifts (<b>お歳暮</b>) in December, and New Year lucky bags (<b>福袋</b>). December is {0}× an average month.',
        JP_RATIO.toFixed(2)), run: function (a) { jpPaint(a, 2); }, wait: 4000 },
      { line: [5], say: T('A staged plan over {0} weeks. Each stage ships something useful on its own and prepares the next: <b>simple first, personal later</b>.',
        JP_WEND[3]), run: function (a) { jpPaint(a, 3); }, wait: 3400 },
      { line: [1, 2], say: T('Stage 1, baseline: top sellers per category <b>this season</b>. It needs no personal data and works for every visitor; in December, {0} leads Gifts.',
        JP_DECS[0][0]), run: function (a) { jpPaint(a, 4); }, wait: 3600 },
      { line: [7, 15, 16, 17, 18, 19, 20], say: T('Stage 2, <b>bought together</b>: {0} of the {1} baskets with Sencha also hold Wagashi. Confidence {2}, lift {3} over Wagashi’s usual {4}.',
        jpWith(1), JP_HAS.length, pc(JP_CONF, 0), JP_LIFT.toFixed(1), pc(JP_BASE, 1)), run: function (a) { jpPaint(a, 5); }, wait: 4000 },
      { line: [22, 25, 26, 27, 28], say: T('Stage 3, <b>personal ranking</b>: members are scored on their own history, minus what they just bought. A phone screen shows about {0} tiles, so the top {0} matter most.',
        JP_TOP4.length), run: function (a) { jpPaint(a, 6); }, wait: 3800 },
      { line: [25], say: 'Risks first: <b>personal data</b>, seasons that distort tests, new gift sets with no history, and items people buy only once. Privacy is handled from day one, not at the end.',
        run: function (a) { jpPaint(a, 7); }, wait: 4200 },
      { line: [30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41], say: T('Stage 4: a 4-week A/B test in October, away from gift peaks. Revenue per session {0} → {1} (<b>{2}</b>), conversion z = {3}: about <b>{4}</b> more a month.',
        yen(JP_R[0]), yen(JP_R[1], 2), spc(JP_UP), JP_Z.z.toFixed(2), '¥' + (JP_MONTH / 1e6).toFixed(1) + 'M'), run: function (a) { jpPaint(a, 8); }, wait: 4200 },
      { line: [41], say: 'Respect the calendar and the customer’s data, ship in stages, and let an A/B test put a number on the value. Then re-check during the next gift peak.',
        run: function (a) { jpPaint(a, 9); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rs-ab-test': {
      facts: [
        ['Offline evaluation', 'Scores a model on logged data (NDCG, recall). Cheap and fast, but the log only reflects what the old system showed'],
        ['Position bias', 'Higher slots get more clicks whatever the item. Logged clicks mix item quality with position'],
        ['A/B test', 'Random users see A or B at the same time; one primary metric decides, guardrail metrics must not get worse'],
        ['Sample size', 'Smaller effects need far more data: halving the detectable gap needs about four times the sessions'],
        ['Two-proportion z-test', 'z = (p_B − p_A) / sqrt(p(1 − p)(1/n_A + 1/n_B)) with the pooled rate p; |z| > 1.96 is about p < 0.05 two-sided']
      ],
      pitfalls: [
        'Shipping on an offline gain alone: the online lift is often much smaller, or zero.',
        'Peeking: checking every day and stopping at the first p < 0.05 makes false wins much more likely.',
        'Splitting by session instead of by user, so one person sees both models.',
        'Running only part of a week: weekday and weekend shoppers behave differently.'
      ],
      uses: [
        'Deciding whether a new ranking model replaces the current one.',
        'Checking that a recommendation change does not hurt revenue, latency or returns (guardrails).',
        'Keeping a small long-term holdout to measure the lasting value of recommendations.'
      ],
      interview: [
        { q: 'Your new model has better NDCG offline but no lift online. Why could that be?', a: 'The log was produced by the old model, so items it never showed have no feedback and position bias inflates its own picks. The offline metric may also not match the business goal, and novelty or user behaviour can differ. Only an online test measures the real effect.' },
        { q: 'How do you choose how long to run an A/B test?', a: 'Compute the sample size from the baseline rate, the smallest lift worth detecting, the significance level and the power. Divide by daily traffic per arm, then round up to whole weeks. Fix this before starting and do not stop early.' },
        { q: 'What are guardrail metrics?', a: 'Metrics that must not get worse even if the primary metric improves, such as revenue per session, latency, error rate or unsubscribes. A win on CTR that breaks a guardrail is not shipped.' }
      ]
    },

    'rs-feedback-loop': {
      facts: [
        ['Feedback loop', 'The model is trained on clicks from its own recommendations, so its past choices shape its future data'],
        ['Popularity bias', 'Popular items get more exposure and so more clicks, beyond what their quality explains'],
        ['Coverage', 'Share of the catalogue that is ever recommended; low coverage means a starving long tail'],
        ['Gini of exposure', '0 when every item gets the same views, close to 1 when one item gets almost all of them'],
        ['Inverse propensity weighting', 'Weight each logged click by 1 / probability the item was shown in that slot, to correct for exposure']
      ],
      pitfalls: [
        'Measuring only CTR: the loop looks healthy while coverage and discovery collapse.',
        'Exploring with no limit: too much random traffic hurts users; keep ε small and track its cost.',
        'Tiny propensities in IPW make weights huge and noisy; clip or smooth them.',
        'Retraining on the latest log with no exploration at all, so new items can never break in.'
      ],
      uses: [
        'Giving new products a fair first exposure (cold-start exploration slots).',
        'Monitoring catalogue coverage and exposure concentration next to CTR on a dashboard.',
        'Debiasing training data with propensity weights estimated from position CTRs.'
      ],
      interview: [
        { q: 'What is a feedback loop in a recommender system?', a: 'The system recommends items, users click among what they were shown, and those clicks become the next training data. Items shown often look better and get shown more, while unseen items never collect evidence.' },
        { q: 'How would you measure popularity bias?', a: 'Compare exposure across items: catalogue coverage, the Gini coefficient or the share of views going to the top 1% of items, and how they change over time. Also compare recommended popularity with the popularity in users’ own histories.' },
        { q: 'Name ways to reduce popularity bias.', a: 'Exploration (ε-greedy or bandits) for tail and new items, inverse propensity weighting in training, a popularity penalty or re-ranking for diversity and novelty, and limits per category or per item in the final list.' }
      ]
    },

    'rs-japan-shop': {
      facts: [
        ['Gift seasons', 'お中元 (summer gifts) and お歳暮 (year-end gifts) are well-known gift-giving seasons in Japan; 福袋 lucky bags are a New Year sales tradition'],
        ['Point programmes', 'Loyalty point programmes are common in Japanese retail and link purchases to a member, which helps personalisation'],
        ['Mobile first', 'When most sessions are on phones, only the first few recommendation tiles are seen; rank quality at the top matters most'],
        ['Staged delivery', 'Baseline → item-to-item → personal ranking → A/B test: each stage is useful alone and gives data for the next'],
        ['Privacy (as of 2026)', 'Japan’s Act on the Protection of Personal Information (APPI) applies to businesses that handle personal information. General education, not legal advice']
      ],
      pitfalls: [
        'Running the A/B test during a gift peak and taking the seasonal jump for model lift.',
        'Recommending items people just bought, such as rice or appliances, instead of what goes with them.',
        'Starting with a complex model before a simple seasonal baseline exists to beat.',
        'Treating privacy as a launch checklist item instead of a design input from the start.'
      ],
      uses: [
        'Scoping a recommendation project with a retail client: KPIs, data audit, staged plan.',
        'Season-aware “popular now” lists for visitors who are not logged in.',
        '“Frequently bought together” blocks on product and cart pages.'
      ],
      interview: [
        { q: 'A Japanese retailer wants personalised recommendations. Where do you start?', a: 'Agree on the business KPI (for example revenue per session) and guardrails, audit the data (orders, views, point-programme members), build a seasonal popularity baseline, then add item-to-item and personal ranking, and prove each step with an A/B test.' },
        { q: 'How do strong seasons affect evaluation?', a: 'They change traffic and behaviour, so compare arms over the same period, avoid starting or ending a test on a peak, cover whole weeks, and re-check the model during the next peak.' },
        { q: 'What does lift mean in “frequently bought together”?', a: 'Confidence divided by the item’s normal rate. If 60% of baskets with item A contain B, but B is in 37.5% of all baskets, lift is 1.6: buying A makes B 1.6 times as likely.' }
      ]
    }
  });
})();
