/* System Design track — Foundations (builder A): back-of-envelope maths, scaling up vs out, caching layers.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: core.css (every class and id prefixed sds-a-; intermediate.js reuses the shared ones). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* 1234567.8 -> "1,234,568" */
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var usd = function (v) { return '$' + v.toFixed(2); };

  /* a box with an icon, a title and one value line (id + 'v') */
  var node = function (id, x, y, w, h, icon, title, val, tn) {
    return I(id, x, y, '<div class="sds-a-nt"><span class="sds-a-ic">' + icon + '</span><b id="' + id + 'n">' + title + '</b></div>' +
      '<div class="sds-a-nv" id="' + id + 'v">' + val + '</div>', { w: w, h: h, cls: 'sds-a-node ' + tn + ' hidden' });
  };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'sds-a-note amber hidden' }); };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };

  var S = [];

  /* ======================= 1. Requirements & back-of-envelope maths ======================= */
  var EM = { dau: 2000000, posts: 2, views: 50, kb: 200, peak: 3, day: 86400, box: 500 };
  var EM_W = EM.dau * EM.posts / EM.day;
  var EM_R = EM.dau * EM.views / EM.day;
  var EM_P = (EM_W + EM_R) * EM.peak;
  var EM_TB = EM.dau * EM.posts * EM.kb / 1e9;
  var EM_5Y = EM_TB * 365 * 5;
  var EM_MB = EM_R * EM.kb / 1000;
  var EM_BOX = Math.ceil(EM_P / EM.box);
  var EM_QUICK = EM.dau * EM.posts / 1e5;
  var EM_SPARE = 2;
  if (Math.round(EM_W) !== 46 || Math.round(EM_R) !== 1157 || Math.round(EM_P) !== 3611 || EM_TB.toFixed(1) !== '0.8' ||
    Math.round(EM_5Y) !== 1460 || Math.round(EM_MB) !== 231 || EM_BOX !== 8 || EM.views / EM.posts !== 25 ||
    EM_QUICK !== 40 || (EM_5Y / 1000).toFixed(1) !== '1.5') throw new Error('envelope-math: data');
  var EM_IN = [
    ['daily users', comma(EM.dau)], ['notes posted / user / day', String(EM.posts)], ['notes viewed / user / day', String(EM.views)],
    ['photo size', EM.kb + ' KB'], ['peak ÷ average', '× ' + EM.peak], ['seconds / day', comma(EM.day)], ['one server', EM.box + ' req/s']
  ];
  var EM_ROWS = [
    ['writes / s', comma(EM.dau) + ' × ' + EM.posts + ' ÷ ' + comma(EM.day), comma(EM_W)],
    ['reads / s', comma(EM.dau) + ' × ' + EM.views + ' ÷ ' + comma(EM.day), comma(EM_R)],
    ['peak req / s', '(' + comma(EM_W) + ' + ' + comma(EM_R) + ') × ' + EM.peak, comma(EM_P)],
    ['storage / day', comma(EM.dau * EM.posts) + ' notes × ' + EM.kb + ' KB', EM_TB.toFixed(1) + ' TB'],
    ['storage, 5 years', EM_TB.toFixed(1) + ' TB × 365 × 5', comma(EM_5Y) + ' TB'],
    ['bandwidth out', comma(EM_R) + ' reads/s × ' + EM.kb + ' KB', comma(EM_MB) + ' MB/s'],
    ['servers at peak', comma(EM_P) + ' ÷ ' + EM.box + ', rounded up', String(EM_BOX)]
  ];
  var emRows = ids('sds-a-em-r', EM_ROWS.length);
  /* rows 0..k-1 done (blue), row k-1 just computed (green) */
  var emUpTo = function (a, k) {
    emRows.forEach(function (id, i) {
      if (i < k) { a.show(id); a.text(id + 'v', EM_ROWS[i][2]); tone(a, id, i === k - 1 ? 'green' : 'blue'); }
      else { a.hide(id); }
    });
  };
  var emIn = function (a, hot) {
    ids('sds-a-em-a', EM_IN.length).forEach(function (id, i) { if (hot.indexOf(i) !== -1) a.add(id, 'sds-a-hot'); else a.rm(id, 'sds-a-hot'); });
  };

  S.push({
    level: 'core', id: 'envelope-math', title: 'Requirements & Back-of-Envelope Maths', pillar: 'Estimation', file: 'estimate.py',
    tag: 'Before drawing boxes, write down what the system must do and turn it into <b>numbers</b>: requests per second, storage, bandwidth and servers. Rough is fine — <b>missing</b> is not.',
    code: [
      'import math',
      'DAU = 2_000_000       # daily active users',
      'POSTS = 2             # posts / user / day',
      'VIEWS = 50            # views / user / day',
      'PHOTO_KB = 200        # average photo size',
      'PEAK = 3              # busiest hour / avg',
      'DAY = 86_400          # seconds, about 10**5',
      'PER_BOX = 500         # req/s one server',
      '',
      'writes = DAU * POSTS / DAY',
      'reads = DAU * VIEWS / DAY',
      'print(round(writes), round(reads))',
      '# 46 writes/s, 1157 reads/s',
      'peak = (writes + reads) * PEAK',
      'print(round(peak))          # 3611 req/s',
      'tb = DAU * POSTS * PHOTO_KB / 1e9',
      'print(tb, "TB/day")         # 0.8',
      'print(round(tb * 365 * 5))  # 1460 TB/5y',
      'mb_s = reads * PHOTO_KB / 1000',
      'print(round(mb_s), "MB/s")  # 231',
      'boxes = math.ceil(peak / PER_BOX)',
      'print(boxes, "servers")     # 8 + spares'
    ].join('\n'),
    html: svg() +
      I('sds-a-em-req', 20, 12, '<div class="hd">requirements · SnapNote</div><div class="sds-a-list">' +
        '<i>functional</i><span>• post a photo note</span><span>• view a feed of notes</span>' +
        '<i>non-functional</i><span>• ' + comma(EM.dau) + ' daily users</span><span>• feed loads in &lt; 200 ms</span><span>• 99.9% available</span></div>',
        { w: 250, cls: 'card blue hidden' }) +
      I('sds-a-em-in', 20, 192, '<div class="hd">assumptions</div>' + EM_IN.map(function (r, i) {
        return '<div class="sds-a-kv" id="sds-a-em-a' + i + '"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>';
      }).join(''), { w: 250, cls: 'card purple hidden' }) +
      EM_ROWS.map(function (r, i) {
        return I('sds-a-em-r' + i, 290, 12 + i * 44, '<b class="sds-a-tagn">' + r[0] + '</b><span class="sds-a-fx">' + r[1] + '</span>' +
          '<b class="sds-a-val" id="sds-a-em-r' + i + 'v">–</b>', { w: 490, h: 38, cls: 'sds-a-row gray hidden' });
      }).join('') +
      noteBox('sds-a-em-note', 290, 330, 490) +
      I('sds-a-em-moral', 290, 340, '<span>Rough numbers, early, decide the design</span>', { w: 490, cls: 'moral hidden' }),
    steps: [
      { line: [1, 2, 3], say: 'SnapNote is a photo-notes app. Start with the <b>requirements</b>: what it must <b>do</b> (functional) and how <b>well</b> (non-functional).', run: function (a) {
        a.show('sds-a-em-req');
      }, wait: 3000 },
      { line: [1, 2, 3, 4, 5, 6, 7], say: 'Turn them into <b>assumptions</b> you can multiply. Write every one down: a wrong guess is easy to fix, a hidden one is not.', run: function (a) {
        a.show('sds-a-em-in'); emIn(a, []);
      }, wait: 3000 },
      { line: 6, say: 'A handy trick: a day has 86,400 seconds — call it <b>10⁵</b>. Then ' + comma(EM.dau * EM.posts) + ' posts a day ≈ <b>' + EM_QUICK + '</b> per second in your head.', run: function (a) {
        emIn(a, [5]); emUpTo(a, 0);
        note(a, 'sds-a-em-note', 'amber', '86,400 s ≈ 10⁵ s. ' + comma(EM.dau * EM.posts) + ' ÷ 10⁵ = <b>' + EM_QUICK + '</b> — close to the exact answer, good enough to choose a design.');
      }, wait: 3400 },
      { line: [9, 11, 12], say: 'Writes: ' + comma(EM.dau) + ' users × ' + EM.posts + ' notes ÷ 86,400 s = <b>' + comma(EM_W) + '</b> writes per second. Small.', run: function (a) {
        emIn(a, [0, 1, 5]); emUpTo(a, 1); a.hide('sds-a-em-note');
      }, wait: 3000 },
      { line: [10, 11, 12], say: 'Reads: ' + EM.views + ' views each = <b>' + comma(EM_R) + '</b> per second — <b>' + (EM.views / EM.posts) + '×</b> the writes. This app is <b>read-heavy</b>.', run: function (a) {
        emIn(a, [0, 2, 5]); emUpTo(a, 2);
        note(a, 'sds-a-em-note', 'blue', 'Reads ' + (EM.views / EM.posts) + '× writes → plan for <b>caches</b> and <b>read replicas</b>; writes can stay on one primary database.');
      }, wait: 3400 },
      { line: [13, 14], say: 'Traffic is not flat. The busiest hour is ' + EM.peak + '× the average, so size for <b>' + comma(EM_P) + '</b> requests per second.', run: function (a) {
        emIn(a, [4]); emUpTo(a, 3); a.hide('sds-a-em-note');
      }, wait: 3000 },
      { line: [15, 16, 17], say: 'Storage: ' + EM_TB.toFixed(1) + ' TB of photos a day, <b>' + comma(EM_5Y) + ' TB</b> in five years. That decides <b>where</b> photos live.', run: function (a) {
        emIn(a, [0, 1, 3]); emUpTo(a, 5);
        note(a, 'sds-a-em-note', 'purple', 'About <b>' + (EM_5Y / 1000).toFixed(1) + ' PB</b> in 5 years → photos go to <b>object storage</b>; the database keeps only small rows and links.');
      }, wait: 3400 },
      { line: [18, 19], say: 'Bandwidth: every read sends a ' + EM.kb + ' KB photo, so <b>' + comma(EM_MB) + ' MB/s</b> leaves the servers on average.', run: function (a) {
        emIn(a, [2, 3]); emUpTo(a, 6);
        note(a, 'sds-a-em-note', 'blue', comma(EM_MB) + ' MB/s of the same popular photos → serve them from a <b>CDN</b> close to users.');
      }, wait: 3400 },
      { line: [20, 21], say: 'Servers: ' + comma(EM_P) + ' ÷ ' + EM.box + ' = <b>' + EM_BOX + '</b> at peak. Add spares for failures and deploys.', run: function (a) {
        emIn(a, [6]); emUpTo(a, 7);
        note(a, 'sds-a-em-note', 'green', EM_BOX + ' servers at peak + ' + EM_SPARE + ' spares = run <b>' + (EM_BOX + EM_SPARE) + '</b>. Each number above now points to a design choice.');
      }, wait: 3400 },
      { line: [9, 13, 20], say: 'Ten minutes of maths told us: read-heavy, needs a cache, a CDN, object storage and about ten servers.', run: function (a) {
        emIn(a, []); a.hide('sds-a-em-note');
        a.show('sds-a-em-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Scaling up vs out ======================= */
  var SO_BOX = [['small', 500, 0.20], ['large', 1800, 1.00], ['xlarge', 6000, 5.00]];
  var SO_PEAK = 3600;
  var soUp = function (peak) { for (var k = 0; k < SO_BOX.length; k++) if (SO_BOX[k][1] >= peak) return k; return -1; };
  var soOut = function (peak, spare) { var n = Math.ceil(peak / SO_BOX[0][1]) + spare; return [n, n * SO_BOX[0][1], n * SO_BOX[0][2]]; };
  var SO_U = soUp(SO_PEAK), SO_O = soOut(SO_PEAK, 1);
  var SO_FAIL = (SO_O[0] - 1) * SO_BOX[0][1];
  var SO_U10 = soUp(SO_PEAK * 10), SO_O10 = soOut(SO_PEAK * 10, 1);
  var SO_USE_UP = SO_PEAK / SO_BOX[SO_U][1], SO_USE_OUT = SO_PEAK / SO_O[1];
  if (SO_U !== 2 || SO_O.join() !== '9,4500,1.8' || SO_FAIL !== 4000 || SO_U10 !== -1 ||
    SO_O10[0] !== 73 || SO_O10[1] !== 36500 || SO_O10[2].toFixed(2) !== '14.60' ||
    Math.round(SO_USE_UP * 100) !== 60 || Math.round(SO_USE_OUT * 100) !== 80) throw new Error('scaling-out: data');
  var soTiles = ids('sds-a-so-b', SO_O[0]);
  var soLeft = ['sds-a-so-ru', 'sds-a-so-us'].concat(ids('sds-a-so-l', SO_BOX.length));
  var soStat = function (a, side, tn, rows) {
    var id = 'sds-a-so-' + side;
    a.show(id); tone(a, id, tn);
    rows.forEach(function (r, i) { a.text(id + i, r); });
  };
  var soTilesReset = function (a) {
    soTiles.forEach(function (id, k) {
      a.show(id); a.rm(id, 'shake dim'); tone(a, id, k === SO_O[0] - 1 ? 'gray' : 'blue');
      a.text(id + 't', k === SO_O[0] - 1 ? 'spare' : 'box ' + (k + 1));
    });
  };

  S.push({
    level: 'core', id: 'scaling-out', title: 'Scaling Up vs Out', pillar: 'Scaling', file: 'scale.py',
    tag: '<b>Scale up</b>: buy a bigger machine. <b>Scale out</b>: add more machines. Up is simple but has a ceiling and one point of failure; out needs <b>stateless</b> servers.',
    code: [
      'import math',
      'BOXES = {              # req/s, $ per hour',
      '    "small": (500, 0.20),',
      '    "large": (1_800, 1.00),',
      '    "xlarge": (6_000, 5.00)}',
      'PEAK = 3_600           # from the estimate',
      '',
      'def scale_up():        # one bigger box',
      '    for name, (rps, usd) in BOXES.items():',
      '        if rps >= PEAK:',
      '            return name, rps, usd',
      '    return None        # nothing big enough',
      'def scale_out(spare=1):  # many small boxes',
      '    rps, usd = BOXES["small"]',
      '    n = math.ceil(PEAK / rps) + spare',
      '    return n, n * rps, round(n * usd, 2)',
      'print(scale_up())   # xlarge 6000 5.0',
      'print(scale_out())  # 9 4500 1.8',
      '# one box dies: up -> 0, out -> 8 * 500',
      'PEAK *= 10          # a great year',
      'print(scale_up(), scale_out())',
      '# None (73, 36500, 14.6)',
      'sessions = {}       # in ONE box\'s RAM: bad',
      '# fix: keep sessions in a shared store'
    ].join('\n'),
    html: svg() +
      I('sds-a-so-need', 20, 10, 'peak need: <b>' + comma(SO_PEAK) + ' req/s</b>', { cls: 'chip blue big hidden' }) +
      I('sds-a-so-ru', 20, 56, '<span class="region-l">scale up · one bigger box</span>', { w: 370, h: 286, cls: 'region hidden' }) +
      I('sds-a-so-ro', 410, 56, '<span class="region-l">scale out · more boxes</span>', { w: 370, h: 286, cls: 'region hidden' }) +
      SO_BOX.map(function (b, k) {
        return I('sds-a-so-l' + k, 36, 86 + k * 44, '<b class="sds-a-tagn">' + b[0] + '</b><span class="sds-a-fx">' + comma(b[1]) + ' req/s · ' + usd(b[2]) + '/h</span>' +
          '<b class="sds-a-val" id="sds-a-so-l' + k + 'v">–</b>', { w: 338, h: 38, cls: 'sds-a-row sds-a-narrow gray hidden' });
      }).join('') +
      soTiles.map(function (id, k) {
        return I(id, 426 + (k % 3) * 114, 86 + Math.floor(k / 3) * 44, '<span class="sds-a-ic">🖥</span><span id="' + id + 't">box ' + (k + 1) + '</span>',
          { w: 106, h: 38, cls: 'sds-a-tile blue' + (k === SO_O[0] - 1 ? ' sds-a-spare' : '') + ' hidden' });
      }).join('') +
      ['us', 'os'].map(function (side) {
        var x = side === 'us' ? 36 : 426;
        return I('sds-a-so-' + side, x, 226, '<div class="sds-a-st" id="sds-a-so-' + side + '0">–</div><div class="sds-a-st" id="sds-a-so-' + side + '1">–</div>' +
          '<div class="sds-a-st" id="sds-a-so-' + side + '2">–</div>', { w: 338, h: 104, cls: 'card gray hidden' });
      }).join('') +
      node('sds-a-so-store', 426, 226, 338, 104, '🗄', 'shared session store', 'every box reads sessions from here', 'green') +
      noteBox('sds-a-so-note', 20, 352, 760) +
      moral('sds-a-so-moral', 398, 'Scale out for headroom and survival — keep servers stateless'),
    steps: [
      { line: 5, say: 'From our estimate, SnapNote needs <b>' + comma(SO_PEAK) + '</b> requests per second at peak. Two ways to get there.', run: function (a) {
        a.show('sds-a-so-need sds-a-so-ru sds-a-so-ro');
      }, wait: 2800 },
      { line: [7, 8, 9, 10, 16], say: '<b>Scale up</b>: pick the smallest single machine that is big enough. Small and large are too weak; <b>xlarge</b> does ' + comma(SO_BOX[2][1]) + ' req/s.', run: function (a) {
        SO_BOX.forEach(function (b, k) {
          a.show('sds-a-so-l' + k); tone(a, 'sds-a-so-l' + k, k === SO_U ? 'green' : 'red');
          a.text('sds-a-so-l' + k + 'v', k === SO_U ? '✓' : '✗');
        });
        soStat(a, 'us', 'blue', ['1 × xlarge', comma(SO_BOX[SO_U][1]) + ' req/s · ' + usd(SO_BOX[SO_U][2]) + '/h', 'busy: ' + Math.round(SO_USE_UP * 100) + '% at peak']);
      }, wait: 3200 },
      { line: [12, 13, 14, 15, 17], say: '<b>Scale out</b>: ' + comma(SO_PEAK) + ' ÷ 500 → ' + (SO_O[0] - 1) + ' small boxes, plus <b>1 spare</b> = ' + SO_O[0] + ' boxes, ' + comma(SO_O[1]) + ' req/s.', run: function (a) {
        soTilesReset(a);
        soStat(a, 'os', 'blue', [SO_O[0] + ' × small (1 spare)', comma(SO_O[1]) + ' req/s · ' + usd(SO_O[2]) + '/h', 'busy: ' + Math.round(SO_USE_OUT * 100) + '% at peak']);
      }, wait: 3200 },
      { line: [16, 17], say: 'Cost: <b>' + usd(SO_BOX[SO_U][2]) + '/h</b> for the big box vs <b>' + usd(SO_O[2]) + '/h</b> for the fleet. Big machines cost more per request, and much of the big one sits idle.', run: function (a) {
        tone(a, 'sds-a-so-us', 'amber'); tone(a, 'sds-a-so-os', 'green');
        note(a, 'sds-a-so-note', 'amber', 'Price grows faster than size at the top end. Out is <b>' + Math.round((1 - SO_O[2] / SO_BOX[SO_U][2]) * 100) + '% cheaper</b> here — and you add boxes in small steps.');
      }, wait: 3400 },
      { line: 18, say: 'Now one machine dies. Scale up: <b>0 req/s</b> — a full outage. Scale out: ' + (SO_O[0] - 1) + ' boxes still give <b>' + comma(SO_FAIL) + '</b> ≥ ' + comma(SO_PEAK) + '.', run: function (a) {
        soTilesReset(a);
        tone(a, 'sds-a-so-l2', 'red'); a.text('sds-a-so-l2v', '✗ down');
        soStat(a, 'us', 'red', ['1 × xlarge — down', '0 req/s', '✗ outage until it is replaced']);
        tone(a, 'sds-a-so-b2', 'red'); a.text('sds-a-so-b2t', 'down'); a.add('sds-a-so-b2', 'shake');
        soStat(a, 'os', 'green', [(SO_O[0] - 1) + ' boxes left', comma(SO_FAIL) + ' req/s', '✓ still above ' + comma(SO_PEAK)]);
        note(a, 'sds-a-so-note', 'red', 'One big box is a <b>single point of failure</b>. Many boxes + one spare = <b>N+1</b>: any one can fail.');
      }, wait: 3600 },
      { line: [19, 20, 21], say: 'A great year: traffic × 10 = <b>' + comma(SO_PEAK * 10) + '</b> req/s. No single machine is that big. Out just needs <b>' + SO_O10[0] + '</b> small boxes.', run: function (a) {
        soTilesReset(a);
        SO_BOX.forEach(function (b, k) { tone(a, 'sds-a-so-l' + k, 'red'); a.text('sds-a-so-l' + k + 'v', '✗'); });
        soStat(a, 'us', 'red', ['need ' + comma(SO_PEAK * 10) + ' req/s', 'biggest box: ' + comma(SO_BOX[2][1]), '✗ hit the ceiling']);
        soStat(a, 'os', 'green', [SO_O10[0] + ' × small', comma(SO_O10[1]) + ' req/s · ' + usd(SO_O10[2]) + '/h', '✓ just add boxes']);
        note(a, 'sds-a-so-note', 'amber', 'Scaling up has a <b>ceiling</b> (the biggest machine you can buy). Scaling out keeps going.');
      }, wait: 3400 },
      { line: 22, say: 'The catch: Kai logs in on box 1, which keeps the session in its own memory. The next request lands on box 5 — <b>“who are you?”</b>', run: function (a) {
        soTilesReset(a);
        a.hide('sds-a-so-os sds-a-so-store');
        a.add(soLeft, 'dim');
        a.text('sds-a-so-b0t', '🔑 Kai'); tone(a, 'sds-a-so-b0', 'purple');
        a.send('sds-a-so-b0', 'sds-a-so-b4', 'Kai’s next request', 'bad');
        a.later(700, function () { tone(a, 'sds-a-so-b4', 'red'); a.text('sds-a-so-b4t', 'who?'); a.add('sds-a-so-b4', 'shake'); });
        note(a, 'sds-a-so-note', 'red', 'State in one box’s memory (sessions, uploads, counters) breaks scale-out: any box must be able to serve <b>any</b> request.');
      }, wait: 3600 },
      { line: 23, say: 'Fix: make the servers <b>stateless</b>. Sessions live in a shared store, so every box can answer Kai.', run: function (a) {
        soTilesReset(a);
        tone(a, soTiles, 'green');
        a.add(soLeft, 'dim');
        a.hide('sds-a-so-os'); a.show('sds-a-so-store');
        a.send('sds-a-so-b4', 'sds-a-so-store', 'session?', 'ok');
        note(a, 'sds-a-so-note', 'green', 'Stateless servers are interchangeable: add, remove or replace any of them at any time.');
      }, wait: 3400 },
      { line: [7, 12, 23], say: 'Scale up while it is cheap and simple; scale out for headroom and survival — and keep state out of the servers.', run: function (a) {
        a.hide('sds-a-so-note');
        a.show('sds-a-so-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Caching layers ======================= */
  var CL_L = [['browser', 0, 0.30, '🌐'], ['CDN', 20, 0.50, '🛰'], ['app cache', 2, 0.80, '⚡'], ['database', 50, 1.00, '🗄']];
  var CL_RPS = 10000, CL_DBMAX = 2000, CL_TTL = 60;
  var CL_IN = [], CL_SERVED = [], CL_MS = 0;
  (function () {
    var left = 1;
    CL_L.forEach(function (l) {
      CL_MS += left * l[1];
      CL_IN.push(CL_RPS * left);
      CL_SERVED.push(CL_RPS * left * l[2]);
      left *= 1 - l[2];
    });
  })();
  var CL_DB_MS = CL_L[3][1];
  if (CL_IN.map(Math.round).join() !== '10000,7000,3500,700' || CL_SERVED.map(Math.round).join() !== '3000,3500,2800,700' ||
    CL_MS.toFixed(1) !== '18.2' || CL_DB_MS !== 50 || CL_TTL + 20 !== 80) throw new Error('cache-layers: data');
  var clNodes = ids('sds-a-cl-n', 4), clWires = ids('sds-a-cl-w', 3);
  /* m cache layers switched on (0..3) */
  var clOn = function (a, m) {
    a.show(clNodes); a.show(ids('sds-a-cl-f', 4)); a.draw(clWires);
    range(3).forEach(function (k) {
      var id = 'sds-a-cl-n' + k, on = k < m;
      tone(a, id, on ? 'blue' : 'gray');
      if (on) a.rm(id, 'dim'); else a.add(id, 'dim');
      a.text(id + 'v', on ? 'hit ' + Math.round(CL_L[k][2] * 100) + '% · ' + CL_L[k][1] + ' ms' : 'off');
      a.text('sds-a-cl-f' + k, on ? '<span>in ' + comma(CL_IN[k]) + '/s</span><span>served ' + comma(CL_SERVED[k]) + '</span>' : '<span>–</span>');
      if (on) a.rm('sds-a-cl-f' + k, 'dim'); else a.add('sds-a-cl-f' + k, 'dim');
    });
    var dbIn = m === 0 ? CL_RPS : CL_IN[m];
    if (m === 3) dbIn = CL_IN[3];
    var over = dbIn > CL_DBMAX;
    tone(a, 'sds-a-cl-n3', over ? 'red' : 'green');
    tone(a, 'sds-a-cl-f3', over ? 'red' : 'green');
    a.text('sds-a-cl-f3', '<span>in ' + comma(dbIn) + '/s</span><span>' + (over ? '✗ over ' : '✓ under ') + comma(CL_DBMAX) + '</span>');
  };
  var clLog = function (a, rows) {
    range(4).forEach(function (k) {
      var id = 'sds-a-cl-g' + k;
      if (rows[k]) { a.show(id); a.text(id, rows[k][0]); tone(a, id, rows[k][1]); } else a.hide(id);
    });
  };
  var CL_G0 = ['t=0 s · get mug → <b>miss</b> → DB → $12, keep until t=' + CL_TTL, 'blue'];
  var CL_G1 = ['t=5 s · get mug → <b>hit</b> $12 (' + CL_L[2][1] + ' ms, DB not touched)', 'green'];

  S.push({
    level: 'core', id: 'cache-layers', title: 'Caching Layers', pillar: 'Caching', file: 'cache.py',
    tag: 'Caches sit in <b>layers</b> between the user and the database: browser, CDN, app cache. Each layer answers some requests, so far fewer reach the database. The price is <b>stale</b> data.',
    code: [
      'LAYERS = [             # name, ms, hit rate',
      '    ("browser", 0, 0.30),',
      '    ("CDN", 20, 0.50),',
      '    ("app cache", 2, 0.80),',
      '    ("database", 50, 1.00)]',
      'DB_MAX = 2_000         # DB limit, queries/s',
      'def walk(rps=10_000):',
      '    left, ms = 1.0, 0.0   # share not served',
      '    for name, cost, hit in LAYERS:',
      '        ms += left * cost   # misses pay',
      '        print(name, round(rps * left))',
      '        left *= 1 - hit     # misses go on',
      '    return round(ms, 1)',
      'print(walk())   # 18.2 ms; DB sees 700/s',
      'cache, TTL = {}, 60     # app cache, seconds',
      'def get(key, now):      # cache-aside read',
      '    hit = cache.get(key)',
      '    if hit and hit[1] > now:   # fresh',
      '        return hit[0]',
      '    val = db_read(key)         # miss',
      '    cache[key] = (val, now + TTL)',
      '    return val',
      'def update(key, val):',
      '    db_write(key, val)',
      '    cache.pop(key, None)       # invalidate'
    ].join('\n'),
    html: svg(clWires.map(function (id, k) {
      var x = 185 + k * 195;
      return wire(id, 'M' + x + ' 91 L' + (x + 28) + ' 91');
    }).join('')) +
      I('sds-a-cl-u', 20, 10, '👥 users: <b>' + comma(CL_RPS) + ' req/s</b>', { cls: 'chip blue big hidden' }) +
      CL_L.map(function (l, k) {
        return node('sds-a-cl-n' + k, 20 + k * 195, 56, 165, 70, l[3], l[0], k === 3 ? 'max ' + comma(CL_DBMAX) + '/s · ' + l[1] + ' ms' : 'off', 'gray') +
          I('sds-a-cl-f' + k, 20 + k * 195, 134, '<span>–</span>', { w: 165, h: 40, cls: 'sds-a-flow gray hidden' });
      }).join('') +
      I('sds-a-cl-lat', 20, 186, '<div class="hd">average response time</div>' +
        '<div class="sds-a-brow"><i>database only</i><span class="sds-a-bar"><em id="sds-a-cl-b0"></em></span><b>' + CL_DB_MS + ' ms</b></div>' +
        '<div class="sds-a-brow"><i>with 3 caches</i><span class="sds-a-bar green"><em id="sds-a-cl-b1"></em></span><b>' + CL_MS.toFixed(1) + ' ms</b></div>' +
        '<div class="sds-a-small">expected = Σ (share that reaches a layer × its ms)</div>',
        { w: 300, cls: 'card blue hidden' }) +
      node('sds-a-cl-app', 340, 186, 120, 50, '⚙', 'app', 'get("mug")', 'gray') +
      node('sds-a-cl-c', 476, 186, 168, 50, '⚡', 'cache', 'empty', 'blue') +
      node('sds-a-cl-d', 660, 186, 120, 50, '🗄', 'DB', 'mug $12', 'gray') +
      I('sds-a-cl-log', 340, 244, range(4).map(function (k) { return '<div class="sds-a-log hidden" id="sds-a-cl-g' + k + '">–</div>'; }).join(''),
        { w: 440, cls: 'sds-a-logbox hidden' }) +
      noteBox('sds-a-cl-note', 20, 352, 760) +
      moral('sds-a-cl-moral', 398, 'Cache close to the user — and decide how stale is OK'),
    steps: [
      { line: [4, 5], say: '<b>' + comma(CL_RPS) + '</b> requests per second, and every one goes to the database. It can take ' + comma(CL_DBMAX) + '. It falls over.', run: function (a) {
        a.show('sds-a-cl-u');
        clOn(a, 0);
        a.send('sds-a-cl-u', 'sds-a-cl-n3', comma(CL_RPS) + '/s', 'bad');
        a.later(700, function () { a.add('sds-a-cl-n3', 'shake'); });
      }, wait: 3200 },
      { line: [1, 6, 7, 8, 10, 11], say: 'Layer 1, the <b>browser</b>: it keeps images and scripts it already has. ' + Math.round(CL_L[0][2] * 100) + '% never leave the phone — ' + comma(CL_IN[1]) + ' go on.', run: function (a) {
        a.rm('sds-a-cl-n3', 'shake');
        clOn(a, 1);
      }, wait: 3000 },
      { line: 2, say: 'Layer 2, the <b>CDN</b>: copies near the user serve half of what is left. ' + comma(CL_IN[2]) + ' go on.', run: function (a) {
        clOn(a, 2);
      }, wait: 2800 },
      { line: 3, say: 'Layer 3, the <b>app cache</b> (in memory, next to the servers): ' + Math.round(CL_L[2][2] * 100) + '% hits. Only <b>' + comma(CL_IN[3]) + '</b> per second reach the database — well under its limit.', run: function (a) {
        clOn(a, 3);
        a.flash('sds-a-cl-f3', 'pulse');
      }, wait: 3200 },
      { line: [9, 12, 13], say: 'Faster too: average response drops from ' + CL_DB_MS + ' ms to <b>' + CL_MS.toFixed(1) + ' ms</b>, because most requests stop at a near layer.', run: function (a) {
        clOn(a, 3);
        a.show('sds-a-cl-lat');
        a.css('sds-a-cl-b0', 'width', '100%');
        a.css('sds-a-cl-b1', 'width', Math.round(CL_MS / CL_DB_MS * 100) + '%');
      }, wait: 3200 },
      { line: [14, 15, 16, 17, 18, 19, 20, 21], say: 'Inside the app cache: <b>cache-aside</b>. Look in the cache; on a miss read the DB and keep a copy for <b>' + CL_TTL + ' s</b> (the TTL). The next read is a hit.', run: function (a) {
        a.show('sds-a-cl-app sds-a-cl-c sds-a-cl-d sds-a-cl-log');
        tone(a, 'sds-a-cl-c', 'blue'); tone(a, 'sds-a-cl-d', 'gray');
        a.text('sds-a-cl-dv', 'mug $12');
        a.set('sds-a-cl-cv', 'mug $12 · to t=' + CL_TTL);
        a.send('sds-a-cl-d', 'sds-a-cl-c', '$12');
        clLog(a, [CL_G0, CL_G1]);
      }, wait: 3400 },
      { line: [14, 22, 23], say: 'At t=10 s the price changes to $15 in the database. The cache still says <b>$12</b> — and will until its TTL runs out.', run: function (a) {
        a.set('sds-a-cl-dv', 'mug <b>$15</b>'); tone(a, 'sds-a-cl-d', 'green');
        tone(a, 'sds-a-cl-c', 'red'); a.text('sds-a-cl-cv', 'mug $12 · to t=' + CL_TTL);
        clLog(a, [CL_G0, CL_G1, ['t=10 s · update DB → $15 (cache not told)', 'amber'], ['t=20 s · get mug → hit <b>$12</b> ✗ stale until t=' + CL_TTL, 'red']]);
        a.add('sds-a-cl-c', 'shake');
        note(a, 'sds-a-cl-note', 'red', 'A TTL alone means users can see old data for up to ' + CL_TTL + ' s. Fine for a feed, not for a price at checkout.');
      }, wait: 3600 },
      { line: [22, 23, 24], say: 'Fix: when you write, <b>delete</b> the cached copy. The next read misses and fetches <b>$15</b>.', run: function (a) {
        a.rm('sds-a-cl-c', 'shake');
        a.text('sds-a-cl-dv', 'mug <b>$15</b>'); tone(a, 'sds-a-cl-d', 'green');
        tone(a, 'sds-a-cl-c', 'green'); a.set('sds-a-cl-cv', 'mug $15 · to t=' + (20 + CL_TTL));
        a.send('sds-a-cl-d', 'sds-a-cl-c', '$15', 'ok');
        clLog(a, [CL_G0, CL_G1, ['t=10 s · update DB → $15, <b>delete</b> cache key', 'amber'], ['t=20 s · get mug → miss → DB → <b>$15</b> ✓', 'green']]);
        note(a, 'sds-a-cl-note', 'green', 'Invalidate on write, and keep a TTL as a safety net. Each layer needs its own rule: browser and CDN copies are harder to recall.');
      }, wait: 3600 },
      { line: [0, 15, 24], say: 'Layers of caches cut load and latency. For each one, decide how fresh the data must be.', run: function (a) {
        a.hide('sds-a-cl-note');
        a.show('sds-a-cl-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'envelope-math': {
      facts: [
        ['Functional vs non-functional', 'Functional = what it does (post, view). Non-functional = how well: users, latency, availability, cost'],
        ['QPS', 'Queries (requests) per second = events per day ÷ 86,400. Round the day to 10⁵ s for mental maths'],
        ['Peak factor', 'Busy hours run 2–10× the daily average; size for the peak, not the average'],
        ['Read:write ratio', 'Tells you where the pressure is: read-heavy → caches, replicas, CDN; write-heavy → queues, sharding'],
        ['Units', '1 KB × 1 million = 1 GB; 1 MB × 1 million = 1 TB. Bytes vs bits: network speeds are usually in bits (× 8)']
      ],
      pitfalls: [
        'Sizing for the average day and falling over every evening at peak.',
        'Forgetting growth: estimate for the next 1–3 years, not today.',
        'Hiding assumptions inside formulas — list them so others can challenge them.',
        'Chasing precision: the goal is the right order of magnitude (10× matters, 10% does not).'
      ],
      uses: [
        'The first five minutes of any system design interview.',
        'Checking a vendor quote or a cloud bill against what the load should cost.',
        'Deciding whether a single database is enough before adding complexity.'
      ],
      interview: [
        { q: '10 million users each send 20 messages a day. What is the average QPS?', a: '200 million ÷ 86,400 ≈ 2,300 per second (or 2×10⁸ ÷ 10⁵ = 2,000 in your head). With a peak factor of 3, plan for about 7,000.' },
        { q: 'Why estimate storage before choosing a database?', a: 'Size and growth decide the storage tier: a few GB fits one database; hundreds of TB of files belong in object storage, with only metadata in the database.' },
        { q: 'What does a 25:1 read:write ratio suggest?', a: 'The system is read-heavy, so caching, read replicas and a CDN give the biggest win; writes can stay simple on one primary.' }
      ]
    },

    'scaling-out': {
      facts: [
        ['Vertical scaling (up)', 'Bigger CPU, memory or disk on one machine. No code change, but a hard ceiling and one point of failure'],
        ['Horizontal scaling (out)', 'More machines behind a load balancer. Near-unlimited, but needs stateless servers and more operations'],
        ['Stateless server', 'Keeps no user data between requests; sessions and files live in shared stores'],
        ['N+1', 'Run one more machine than the peak needs, so any single failure is survivable (N+2 covers a deploy + a failure)'],
        ['Databases', 'Stateful parts are hardest to scale out: usually scale up first, then add read replicas, then shard']
      ],
      pitfalls: [
        'Keeping sessions, uploads or in-memory counters on one server, then adding servers and losing them.',
        'Scaling out a server while the database behind it is the real bottleneck.',
        'Running exactly enough machines for the peak — the first failure becomes an outage.'
      ],
      uses: [
        'Web and API tiers: stateless, so they scale out behind a load balancer.',
        'A single large database server, scaled up until sharding is truly needed.',
        'Autoscaling groups that add small machines as traffic rises.'
      ],
      interview: [
        { q: 'When would you scale up instead of out?', a: 'When the part is hard to split (a relational database, a legacy app) and a bigger machine is still affordable. It buys time with no code change.' },
        { q: 'What makes a service hard to scale out?', a: 'State held on the server: sessions, local files, in-memory caches that must agree, or sticky connections. Move that state to shared stores first.' },
        { q: 'What is N+1 redundancy?', a: 'Capacity for the peak (N) plus one spare unit, so losing any one machine still leaves enough capacity.' }
      ]
    },

    'cache-layers': {
      facts: [
        ['Elsewhere on the site', 'The Algorithms track builds an LRU cache and the Cloud track covers CDNs; this lesson is about <b>stacking</b> caches and keeping them correct'],
        ['Hit rate', 'Share of requests a layer answers itself; misses continue to the next layer'],
        ['Cache-aside', 'The app reads the cache, and on a miss reads the database and fills the cache'],
        ['TTL', 'Time to live: how long a copy may be served before it must be fetched again'],
        ['Invalidation', 'Delete (or update) the cached copy when the source changes'],
        ['Write-through', 'Write to cache and database together; reads are always fresh, writes are slower']
      ],
      pitfalls: [
        'Cache stampede: a hot key expires and thousands of requests hit the database at once — use a lock or refresh early.',
        'Caching per-user or private data in a shared CDN layer.',
        'Updating the database but forgetting one of the cached copies.',
        'Treating the cache as the source of truth: it can be emptied at any time.'
      ],
      uses: [
        'Browser and CDN caching for images, scripts and public pages.',
        'An in-memory app cache for product pages, profiles and session data.',
        'Caching expensive query results or computed feeds for a short TTL.'
      ],
      interview: [
        { q: 'How do you keep a cache consistent with the database?', a: 'Invalidate (delete) the key on every write and keep a TTL as a safety net. For data that must be exact, such as balances, read from the database.' },
        { q: 'What is a cache stampede and how do you prevent it?', a: 'Many requests miss the same expired key at once and all hit the database. Let one request rebuild it (a lock), serve the old value meanwhile, or add random jitter to TTLs.' },
        { q: 'Where would you cache a product image vs a shopping cart?', a: 'The image is public and rarely changes: browser and CDN. The cart is private and changes often: the app cache or a database, never a shared CDN.' }
      ]
    }
  });
})();
