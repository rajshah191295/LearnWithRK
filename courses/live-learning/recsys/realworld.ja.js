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
  var AB_DOW = ['月', '火', '水', '木', '金', '土', '日'];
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
    level: 'pro', id: 'rs-ab-test', title: 'オフライン vs オンライン：A/Bテスト', pillar: '評価', file: 'ab_test.py',
    tag: '<b>ログデータ</b>でのスコア改善は仮説であって、結果ではありません。ガードレール付きで計画された無作為の<b>A/Bテスト</b>が、何をリリースするかを決めます。',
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
      I(P + 'oc', 20, 14, '<span class="region-l">オフライン · 先月のログ</span>', { w: 300, h: 316, cls: 'region hidden' }) +
      I(P + 'ox', 40, 280, '', { w: 260, h: 2, cls: 'trecsys-p-axis hidden' }) +
      AB_OFF.map(function (v, k) {
        var h = abBar(v), x = 76 + k * 124;
        return I(P + 'ob' + k, x, 280 - h, '', { w: 70, h: h, cls: 'trecsys-p-bar ' + (k ? 'green' : 'gray') + ' hidden' }) +
          I(P + 'ov' + k, x - 15, 280 - h - 20, v.toFixed(3), { w: 100, cls: 'trecsys-p-tiny trecsys-p-c hidden' }) +
          I(P + 'on' + k, x - 25, 288, k ? '新モデル' : '旧モデル', { w: 120, cls: 'trecsys-p-lab trecsys-p-c hidden' });
      }).join('') +
      I(P + 'ol', 36, 40, T('NDCG@10、新 vs 旧：<b>{0}</b>', spc(AB_OLIFT)), { w: 270, cls: 'trecsys-p-tiny amber hidden' }) +
      I(P + 'lg', 340, 14, '<div class="hd">ログからわかること</div>' +
        kv('ログ内のクリック数', '', fmt(AB_LOG[0])) +
        kv('旧モデルのトップ10にあった商品', '', pc(AB_LOG[1] / AB_LOG[0], 0)) +
        '<div class="trecsys-p-sub">表示位置別のCTR（ログ）</div>' +
        AB_POS.map(function (v, k) {
          return '<div class="trecsys-p-hb"><i>' + T('{0}位', k + 1) + '</i><span><em style="width:' +
            Math.round(100 * v / AB_POS[0]) + '%"></em></span><b>' + pc(v) + '</b></div>';
        }).join(''), { w: 440, cls: 'card blue hidden' }) +
      I(P + 'ln', 340, 262, '旧モデルが一度も表示しなかった商品は<b>クリック0</b>なので、ログ上は「悪い商品」と判定されます。また、上位の枠は上にあるというだけでクリックを集めます。', { w: 440, cls: 'trecsys-p-note red hidden' }) +
      /* online view */
      I(P + 'ul', 20, 14, '訪問者', { w: 120, cls: 'trecsys-p-lab hidden' }) +
      I(P + 'uh', 20, 238, 'crc32(id) % 2<br>0 → A · 1 → B', { w: 124, cls: 'trecsys-p-tiny hidden' }) +
      I(P + 'ga', 150, 14, '<div class="hd">A · 対照群 · 旧モデル</div>' + kv('セッション', 'sa0') + kv('クリック', 'sa1') + kv('CTR', 'sa2'),
        { w: 280, h: 128, cls: 'card gray hidden' }) +
      I(P + 'gb', 150, 150, '<div class="hd">B · テスト群 · 新モデル</div>' + kv('セッション', 'sb0') + kv('クリック', 'sb1') + kv('CTR', 'sb2'),
        { w: 280, h: 128, cls: 'card green hidden' }) +
      AB_USERS.map(function (u, k) { return I(P + 'u' + k, 20, 44 + k * 36, u, { w: 76, cls: 'trecsys-p-uc hidden' }); }).join('') +
      I(P + 'pl', 450, 14, '<div class="hd">テスト計画 · 開始前に決める</div>' +
        kv('主要指標', '', 'CTR') +
        kv('ガードレール：セッション当たり売上', '', '≥ −1%') +
        kv('ガードレール：p95レイテンシ', '', '≤ +50 ms') +
        kv('α · 検出力', '', '0.05 · 80%') +
        kv('1群のセッション数（5.0% → 5.5%）', '', fmt(Math.round(AB_N))) +
        kv(T('1群1日{0}セッションでの日数', fmt(AB_PERDAY)), '', AB_NEED.toFixed(1) + ' → ' + AB_DAYS),
        { w: 330, cls: 'card purple hidden' }) +
      I(P + 'rs', 450, 14, '<div class="hd">' + T('{0}日後の結果', AB_DAYS) + '</div>' +
        kv('CTR（A → B）', 'r0', pc(AB_Z.ra, 2) + ' → ' + pc(AB_Z.rb, 2)) +
        kv('相対リフト', 'r1', spc(AB_Z.lift)) +
        kv('z', 'r2') + kv('p値', 'r3') +
        kv('セッション当たり売上', 'r4') + kv('p95レイテンシ', 'r5') +
        '<div class="trecsys-p-dec hidden"' + hid('r6') + '>判断：Bをリリースし、5%をホールドアウトとして残す</div>',
        { w: 330, cls: 'card gray hidden' }) +
      I(P + 'cl', 20, 282, T('{0}日 = ちょうど2週間 · 週末は混雑', AB_DAYS), { w: 760, cls: 'trecsys-p-tiny hidden' }) +
      range(14).map(function (d) {
        return I(P + 'd' + d, 20 + d * 54, 300, '<b>' + AB_DOW[d % 7] + '</b><small>' + fmt(AB_WEEK[d % 7]) + '</small>',
          { w: 50, h: 36, cls: 'trecsys-p-day' + (d % 7 >= 5 ? ' trecsys-p-we' : '') + ' hidden' });
      }).join('') +
      I(P + 'nt', 20, 346, T('7日目：A {0}、B {1}、p = {2}。止めたくなりますが、計画は{3}日です。pが初めて0.05を下回った時点で止める（<b>のぞき見</b>）と、誤った「勝ち」がずっと起きやすくなります。',
        pc(AB_Z7.ra, 2), pc(AB_Z7.rb, 2), AB_Z7.p.toFixed(3), AB_DAYS), { w: 760, cls: 'trecsys-p-note amber hidden' }) +
      moral('m', 398, 'オフライン指標は候補を選び、オンラインテストが決める'),
    steps: [
      { line: [1, 2], say: T('オフラインでは新しいランカーの勝ちです：先月のクリックログでNDCG@10が<b>{0} → {1}</b>（{2}）。でも、お客様は本当にもっとクリックするでしょうか？',
        AB_OFF[0].toFixed(3), AB_OFF[1].toFixed(3), spc(AB_OLIFT)), run: function (a) { abPaint(a, 0); }, wait: 3200 },
      { line: [1], say: T('そうとは限りません。ログには<b>旧モデルが表示したもの</b>への反応しかありません。クリックの{0}は旧モデルのトップ10に集中し、上位の枠は上にあるだけでクリックされます（<b>位置バイアス</b>）。',
        pc(AB_LOG[1] / AB_LOG[0], 0)), run: function (a) { abPaint(a, 1); }, wait: 3800 },
      { line: [4, 5, 6], say: 'そこでオンラインでテストします。訪問者をハッシュで<b>A</b>群（旧モデル）か<b>B</b>群（新モデル）に振り分けます。ランダムで50/50、同じ人はいつも同じ群です。',
        run: function (a) { abPaint(a, 2); }, wait: 3400 },
      { line: [8, 9, 10, 11, 12], say: T('開始<b>前</b>に計画を書きます：主要指標は1つ（CTR）、悪化してはいけないガードレール、そしてサンプルサイズ。5.0% → 5.5%を検出するには1群<b>{0}</b>セッションが必要です。',
        fmt(Math.round(AB_N))), run: function (a) { abPaint(a, 3); }, wait: 3800 },
      { line: [13, 14], say: T('1群1日{0}セッションなら{1}日です。平日と週末で買い物客の行動が違うので、ちょうど2週間の<b>{2}日</b>に切り上げます。',
        fmt(AB_PERDAY), AB_NEED.toFixed(1), AB_DAYS), run: function (a) { abPaint(a, 4); }, wait: 3600 },
      { line: [24], say: T('7日目：Bがリードし、p = {0}ですでに0.05未満です。ここで止めるのは<b>のぞき見</b>です。計画は{1}日なので、テストを続けます。',
        AB_Z7.p.toFixed(3), AB_DAYS), run: function (a) { abPaint(a, 5); }, wait: 3800 },
      { line: [16, 17, 18, 19], say: T('{0}日目：A {1}、B {2}。相対<b>リフトは{3}</b>。本物の改善ですが、オフラインのスコアが示した{4}よりかなり小さい値です。',
        AB_DAYS, pc(AB_Z.ra, 2), pc(AB_Z.rb, 2), spc(AB_Z.lift), spc(AB_OLIFT)), run: function (a) { abPaint(a, 6); }, wait: 3600 },
      { line: [20, 21, 22, 23], say: T('2標本の比率のz検定：プールしたCTRは{0}、z = <b>{1}</b>、p = <b>{2}</b>。2つのモデルが同じなら、これほどの差はまず起きません。',
        pc(AB_Z.pool, 2), AB_Z.z.toFixed(2), AB_Z.p.toFixed(3)), run: function (a) { abPaint(a, 7); }, wait: 3600 },
      { line: [25, 26, 27, 28, 29], say: T('ガードレールも問題なし：セッション当たり売上は{0} → {1}、p95レイテンシは+{2} ms（上限+50）。判断は<b>Bをリリース</b>。小さなホールドアウトを残して長期の効果を見守ります。',
        yen(AB_REV[0]), yen(AB_REV[1]), AB_LAT), run: function (a) { abPaint(a, 8); }, wait: 3800 },
      { line: [29], say: 'オフラインのスコアは<b>何をテストするか</b>を教えてくれます。<b>何をリリースするか</b>を教えてくれるのは、計画された無作為のオンラインテストだけです。',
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
    a.text(q('rh'), k >= 6 ? T('{0}ラウンド · 枠3は探索', FB_R) : r ? T('ラウンド {0}/{1} · クリック数で順位付け', r, FB_R) : 'ラウンド1の前 · クリック数で順位付け');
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
    level: 'pro', id: 'rs-feedback-loop', title: 'フィードバックループと人気バイアス', pillar: 'バイアス', file: 'feedback_loop.py',
    tag: 'レコメンダーは自分が<b>生み出した</b>クリックで学習します。人気商品は表示され、クリックされ、また表示される一方で、<b>ロングテール</b>には出番が回ってきません。',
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
      I(P + 'fc', 20, 14, '<span class="region-l">商品ごとのクリック数</span>', { w: 440, h: 324, cls: 'region hidden' }) +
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
      I(P + 'lv', 26, FB_BASE + 27, '表示数', { w: 80, cls: 'trecsys-p-rl hidden' }) +
      I(P + 'lt', 26, FB_BASE + 47, '本当のCTR', { w: 80, cls: 'trecsys-p-rl amber hidden' }) +
      I(P + 'lm', 26, FB_BASE + 69, '実測CTR', { w: 80, cls: 'trecsys-p-rl hidden' }) +
      I(P + 'rd', 480, 14, '<div class="hd"' + hid('rh') + '>–</div>' +
        FB_SLOT.map(function (v, s) { return kv(T('枠{0} · {1}表示', s + 1, v), 'fr' + s); }).join(''),
        { w: 300, cls: 'card blue hidden' }) +
      I(P + 'fx', 480, 14, '<div class="hd">ほかの対策</div>' +
        '<div class="trecsys-p-fix"><b>探索</b><span>枠の小さな割合εを新商品やテールの商品に回す</span></div>' +
        '<div class="trecsys-p-fix"><b>IPW</b><span>' + T('クリックを「表示された確率」の逆数で重み付け：枠1は×{0}、枠3は×{1}', FB_IPW[0].toFixed(0), FB_IPW[2].toFixed(0)) + '</span></div>' +
        '<div class="trecsys-p-fix"><b>ペナルティ</b><span>スコアから人気度に応じて少し差し引く</span></div>' +
        '<div class="trecsys-p-fix"><b>多様性</b><span>上位枠に入る同じカテゴリの数に上限を設ける</span></div>',
        { w: 300, cls: 'card purple hidden' }) +
      I(P + 'mt', 480, 226, '<div class="hd">6ラウンド後</div>' +
        '<div class="trecsys-p-tr trecsys-p-th"><i></i><b>人気順のみ</b><b>+ 探索</b></div>' +
        '<div class="trecsys-p-tr"><i>一度でも表示された商品</i><b' + hid('m00') + '>–</b><b' + hid('m10') + '>–</b></div>' +
        '<div class="trecsys-p-tr"><i>露出のジニ係数</i><b' + hid('m01') + '>–</b><b' + hid('m11') + '>–</b></div>' +
        '<div class="trecsys-p-tr"><i>新規クリック</i><b' + hid('m02') + '>–</b><b' + hid('m12') + '>–</b></div>',
        { w: 300, cls: 'card gray hidden' }) +
      I(P + 'fn', 20, 346, T('Gは1,000表示あたり{0}クリックを稼げる、どの商品よりも良い商品です。しかし表示0ならクリックも0なので、モデルは最下位のままにし続けます。',
        Math.round(1000 * FB_CTR[FB_BEST])), { w: 440, cls: 'trecsys-p-note red hidden' }) +
      moral('fm', 398, 'モデルは見せたものからしか学べない：テールにも公平なチャンスを'),
    steps: [
      { line: [0, 1, 2, 6], say: T('8つの商品と、これまでのクリック数です。毎ラウンド{0}回の表示が3つの枠（{1}、{2}、{3}）に配られ、モデルは<b>最もクリックされた</b>商品で枠を埋めます。',
        fmt(sum(FB_SLOT)), FB_SLOT[0], FB_SLOT[1], FB_SLOT[2]), run: function (a) { fbPaint(a, 0); }, wait: 3400 },
      { line: [12, 13, 14, 15, 20, 21, 22], say: T('ラウンド1：A、B、Cが表示され、合わせて{0}件の新しいクリックを得ます。ほかの商品は1件も得られません：<b>表示がなければクリックもない</b>のです。',
        sum(FB_POP[0].c) - sum(FB_C0)), run: function (a) { fbPaint(a, 1); }, wait: 3400 },
      { line: [12, 22], say: T('ラウンド3：Aは{0}です。クリックが増える → 順位が上がる → 表示が増える → クリックが増える。これが<b>フィードバックループ</b>です。',
        FB_POP[2].c[0]), run: function (a) { fbPaint(a, 2); }, wait: 3200 },
      { line: [32, 33], say: T('ラウンド{0}：A {1}、B {2}、C {3}。DからHは最初から動いていません：<b>ロングテールが干上がる</b>のです。',
        FB_R, FB_POP[5].c[0], FB_POP[5].c[1], FB_POP[5].c[2]), run: function (a) { fbPaint(a, 3); }, wait: 3200 },
      { line: [3, 4, 5], say: T('隠れた真実：Gの本当のCTRは<b>{0}</b>で、カタログで最高です。でも一度も表示されなかったので、クリックがそれをモデルに教えることはありません。',
        pc(FB_CTR[FB_BEST], 0)), run: function (a) { fbPaint(a, 4); }, wait: 3800 },
      { line: [25, 26, 27, 28, 29, 30, 35], say: T('測ってみましょう：一度でも表示された商品は<b>{0}</b>だけで、<b>露出のジニ係数</b>は{1}です（0 = すべての商品が均等に表示、1 = 1つの商品が全表示を独占）。',
        pc(FB_S0.cover), FB_S0.gini.toFixed(3)), run: function (a) { fbPaint(a, 5); }, wait: 3800 },
      { line: [16, 17, 18, 19], say: T('対策：枠3をテールを順番に回る<b>探索枠</b>にします（{0}）。実際のシステムは小さなεでランダムに選びますが、ここでは数字を固定するため順番に回します。',
        FB_SEQ.join(' → ')), run: function (a) { fbPaint(a, 6); }, wait: 3800 },
      { line: [34, 35, 36, 37, 38, 39], say: T('これですべての商品が表示されました：カバレッジ{0}、ジニ係数{1}、新規クリックは{3}ではなく{2}。モデルはGの{4}を<b>測れる</b>ようになりました。',
        pc(FB_S1.cover, 0), FB_S1.gini.toFixed(3), FB_S1.add, FB_S0.add, pc(FB_CTR[FB_BEST], 0)), run: function (a) { fbPaint(a, 7); }, wait: 3800 },
      { line: [22], say: 'さらなる対策：各クリックを<b>表示された確率の逆数</b>で重み付けし（逆傾向スコア重み付け）、人気ペナルティを加え、最終リストに多様性のルールを設けます。',
        run: function (a) { fbPaint(a, 8); }, wait: 3800 },
      { line: [39], say: '人気は自分自身を育てます。トラフィックの一部を探索に使い、露出の偏りを補正しなければ、モデルは自分のお気に入りのことしか学べません。',
        run: function (a) { fbPaint(a, 9); }, wait: 3600 }
    ]
  });

  /* ======================= 3. Case: an online shop in Japan ======================= */
  var JP_SESS = 1200000, JP_MOB = 0.78, JP_CONV = 0.02, JP_AOV = 4800, JP_MEM = 0.62, JP_GOAL = 0.05;
  var JP_RPS = Math.round(JP_CONV * JP_AOV * 100) / 100;
  var JP_MON = [52, 34, 36, 35, 37, 44, 58, 40, 36, 38, 47, 66];      /* orders per month, thousands */
  var JP_MN = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  var JP_TAG = { 0: '福袋', 6: 'お中元', 11: 'お歳暮' };
  var JP_AVG = sum(JP_MON) / 12, JP_RATIO = JP_MON[11] / JP_AVG;
  var JP_TOP3 = range(12).sort(function (x, y) { return JP_MON[y] - JP_MON[x]; }).slice(0, 3);
  var JP_WEEKS = [4, 6, 8, 4];
  var JP_WEND = JP_WEEKS.map(function (_, j) { return sum(JP_WEEKS.slice(0, j + 1)); });
  var JP_STAGE = [['ベースライン', 'KPI：レコメンドのクリック'], ['一緒に購入', 'KPI：カート追加'], ['個人別順位', 'KPI：オフラインNDCG'], ['A/Bテスト', 'KPI：セッション当たり売上']];
  var JP_ITEMS = ['煎茶', '和菓子', 'ギフト箱', '米5kg', '味噌', 'タオル'];
  var JP_DEC = [['米5kg', 2600], ['煎茶ギフトセット', 4100], ['タオルギフトセット', 2900], ['和菓子詰め合わせ', 3650], ['味噌3種セット', 1200]];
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
    a.text(q('bg'), k >= 8 ? T('{0}達成：{1}', spc(JP_GOAL, 0), spc(JP_UP)) : T('目標：セッション当たり売上{0}', spc(JP_GOAL, 0)));
  };
  var jpBar = function (v) { return Math.round(v * 100 / 66); };

  S.push({
    level: 'pro', id: 'rs-japan-shop', title: 'ケース：日本のオンラインショップ', pillar: 'クライアント事例', file: 'hanamori.py',
    tag: '東京のオンラインショップのクライアント案件：<b>KPI</b>、データ、日本の<b>ギフトシーズン</b>、段階的な計画、プライバシー、そしてA/Bテストで証明した成果。',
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
      I(P + 'br', 20, 14, '<div class="hd">花森マーケット · 東京</div>' +
        '<div class="trecsys-p-sub">オンラインショップ：食品、ギフト、日用品</div>' +
        kv('月間セッション', '', (JP_SESS / 1e6).toFixed(1) + 'M') +
        kv('スマートフォン比率', '', pc(JP_MOB, 0)) +
        kv('コンバージョン率', '', pc(JP_CONV, 2)) +
        kv('平均注文額', '', yen(JP_AOV)) +
        kv('セッション当たり売上', '', yen(JP_RPS)) +
        '<div class="trecsys-p-goal"' + hid('bg') + '>–</div>', { w: 250, cls: 'card blue hidden' }) +
      I(P + 'dt', 20, 222, '<div class="hd">使えるデータ</div>' +
        kv('注文', '', '24か月') +
        kv('商品閲覧・カート追加', '', '90日') +
        kv('ポイント会員', '', T('注文の{0}', pc(JP_MEM, 0))) +
        kv('ゲスト', '', 'セッションのみ'), { w: 250, cls: 'card gray hidden' }) +
      /* workspace 0: seasons */
      I(P + 'w0', 290, 14, '<div class="hd">月別注文数・昨年（千件）</div>' +
        '<div class="trecsys-p-mons">' + JP_MON.map(function (v, m) {
          var pk = JP_TOP3.indexOf(m) >= 0;
          return '<div class="trecsys-p-mo' + (pk ? ' red' : '') + '"><em>' + (JP_TAG[m] || '') + '</em><small>' + v + '</small>' +
            '<i style="height:' + jpBar(v) + 'px"></i><b>' + JP_MN[m] + '</b></div>';
        }).join('') + '</div>' +
        '<div class="trecsys-p-sub">' + T('平均 月{0}k · 12月は平均の{1}倍', JP_AVG.toFixed(1), JP_RATIO.toFixed(2)) + '</div>',
        { w: 490, h: 200, cls: 'card gray hidden' }) +
      /* workspace 1: baseline */
      I(P + 'w1', 290, 14, '<div class="hd">ステージ1 · ギフト売れ筋、12月</div>' +
        JP_DECS.map(function (r, k) {
          return '<div class="trecsys-p-hb trecsys-p-rank' + (k < 3 ? ' blue' : '') + '"><i>' + (k + 1) + '. ' + r[0] + '</i><span><em style="width:' +
            Math.round(100 * r[1] / JP_DECS[0][1]) + '%"></em></span><b>' + fmt(r[1]) + '</b></div>';
        }).join('') +
        '<div class="trecsys-p-sub">上位3件を全員に表示 · 個人データ不要</div>',
        { w: 490, h: 200, cls: 'card blue hidden' }) +
      /* workspace 2: bought together */
      I(P + 'w2', 290, 14, '<div class="hd">ステージ2 · よく一緒に購入される商品</div>' +
        '<div class="trecsys-p-bk">' + JP_BASK.map(function (b) {
          var hit = b.indexOf(0) >= 0;
          return '<div class="trecsys-p-bx' + (hit ? (b.indexOf(1) >= 0 ? ' green' : ' blue') : '') + '">' +
            b.map(function (it) { return '<span>' + JP_ITEMS[it] + '</span>'; }).join('') + '</div>';
        }).join('') + '</div>' +
        '<div class="trecsys-p-bs">' +
        kv('煎茶を含むかご', '', String(JP_HAS.length)) +
        kv('… 和菓子も', '', jpWith(1) + ' = ' + pc(JP_CONF, 0)) +
        kv('… ギフト箱も', '', jpWith(2) + ' = ' + pc(JP_CONF2, 0)) +
        kv('全かごでの和菓子', '', pc(JP_BASE, 1)) +
        kv('リフト', '', JP_LIFT.toFixed(2)) + '</div>',
        { w: 490, h: 200, cls: 'card blue hidden' }) +
      /* workspace 3: personal ranking on a phone */
      I(P + 'w3', 290, 14, '<div class="hd">ステージ3 · ある会員の個人別ランキング</div>' +
        '<div class="trecsys-p-ph"><div class="trecsys-p-pt">おすすめ</div>' +
        JP_TOP4.map(function (it) { return '<div class="trecsys-p-tile">' + JP_ITEMS[it] + '</div>'; }).join('') + '</div>' +
        '<div class="trecsys-p-cand">' + JP_SCORE.map(function (s) {
          var out = JP_BOUGHT.indexOf(s[0]) >= 0;
          return '<div class="trecsys-p-kv' + (out ? ' trecsys-p-out' : '') + '"><i>' + JP_ITEMS[s[0]] + (out ? ' · 購入済み、除外' : '') + '</i><b>' + s[1].toFixed(2) + '</b></div>';
        }).join('') + '</div>',
        { w: 490, h: 200, cls: 'card blue hidden' }) +
      /* workspace 4: risks */
      I(P + 'w4', 290, 14, '<div class="hd">リスクと対応</div>' +
        '<div class="trecsys-p-fix"><b>プライバシー</b><span>2026年時点で、日本の個人情報保護法（APPI）は個人情報を扱う事業者に適用されます。データの利用目的を示し、安全に管理し、他者に提供する前には注意します。レコメンドに必要なデータだけを集めます。</span></div>' +
        '<div class="trecsys-p-fix"><b>季節性</b><span>12月のテストはギフト需要とモデルの効果が混ざる：落ち着いた月にテストし、繁忙期も見守る</span></div>' +
        '<div class="trecsys-p-fix"><b>新商品</b><span>新しい季節のギフトセットには履歴がない（コールドスタート）：クリックが集まるまでカテゴリと価格を使う</span></div>' +
        '<div class="trecsys-p-fix"><b>リピート</b><span>2台目の炊飯器は誰もいらない：最近の購入品は除外する</span></div>' +
        '<div class="trecsys-p-sub">一般的な教育目的の情報であり、法的助言ではありません。</div>',
        { w: 490, cls: 'card amber hidden' }) +
      /* workspace 5: results */
      I(P + 'w5', 290, 14, '<div class="hd">ステージ4 · A/Bテスト、10月に4週間</div>' +
        '<div class="trecsys-p-tr trecsys-p-th"><i></i><b>対照群</b><b>個人化</b></div>' +
        '<div class="trecsys-p-tr"><i>セッション</i><b>' + fmt(JP_A[0]) + '</b><b>' + fmt(JP_B[0]) + '</b></div>' +
        '<div class="trecsys-p-tr"><i>注文数 · コンバージョン率</i><b>' + fmt(JP_A[1]) + ' · ' + pc(JP_Z.ra, 2) + '</b><b>' + fmt(JP_B[1]) + ' · ' + pc(JP_Z.rb, 2) + '</b></div>' +
        '<div class="trecsys-p-tr"><i>平均注文額</i><b>' + yen(JP_A[2]) + '</b><b>' + yen(JP_B[2]) + '</b></div>' +
        '<div class="trecsys-p-tr"><i>セッション当たり売上</i><b>' + yen(JP_R[0], 2) + '</b><b>' + yen(JP_R[1], 2) + '</b></div>' +
        '<div class="trecsys-p-sub">' + T('リフト{0} · コンバージョンのz = {1}、p = {2} · 月に約{3}', spc(JP_UP), JP_Z.z.toFixed(2), JP_Z.p.toFixed(3), '¥' + (JP_MONTH / 1e6).toFixed(1) + 'M') + '</div>',
        { w: 490, h: 200, cls: 'card green hidden' }) +
      /* plan board */
      JP_STAGE.map(function (s, j) {
        return I(P + 'pc' + j, 290 + j * 124, 226, '<b>' + (j + 1) + ' · ' + s[0] + '</b><small>' + T('{0}〜{1}週目', j ? JP_WEND[j - 1] + 1 : 1, JP_WEND[j]) + '</small><em>' + s[1] + '</em>',
          { w: 118, h: 112, cls: 'trecsys-p-stg gray hidden' });
      }).join('') +
      moral('jm', 398, '段階的に届け、季節とプライバシーを尊重し、テストで証明する'),
    steps: [
      { line: [33, 34], say: T('クライアント：<b>花森マーケット</b>。食品、ギフト、日用品を扱う東京のオンラインショップです。目標は<b>セッション当たり売上</b>（{0}）を{1}以上上げることです。',
        yen(JP_RPS), pc(JP_GOAL, 0)), run: function (a) { jpPaint(a, 0); }, wait: 3400 },
      { line: [25], say: T('データ：2年分の注文、最近の閲覧とカート追加、そして<b>ポイントプログラム</b>。会員が注文の{0}を占めるので、ほとんどの購入者には履歴があります。セッションの{1}はスマートフォンからです。',
        pc(JP_MEM, 0), pc(JP_MOB, 0)), run: function (a) { jpPaint(a, 1); }, wait: 3800 },
      { line: [0, 1, 2, 3, 4, 5], say: T('日本には強いギフトシーズンがあります：7月の夏の贈り物（<b>お中元</b>）、12月の年末の贈り物（<b>お歳暮</b>）、そして新年の<b>福袋</b>。12月は平均的な月の{0}倍です。',
        JP_RATIO.toFixed(2)), run: function (a) { jpPaint(a, 2); }, wait: 4000 },
      { line: [5], say: T('{0}週間の段階的な計画です。各ステージはそれだけで役に立つものを届け、次の準備にもなります：<b>まずシンプルに、個人化は後で</b>。',
        JP_WEND[3]), run: function (a) { jpPaint(a, 3); }, wait: 3400 },
      { line: [1, 2], say: T('ステージ1、ベースライン：<b>今の季節</b>のカテゴリ別売れ筋です。個人データは不要で、すべての訪問者に使えます。12月のギフトでは{0}が1位です。',
        JP_DECS[0][0]), run: function (a) { jpPaint(a, 4); }, wait: 3600 },
      { line: [7, 15, 16, 17, 18, 19, 20], say: T('ステージ2、<b>一緒に購入</b>：煎茶を含む{1}個のかごのうち{0}個に和菓子も入っています。確信度{2}、和菓子の通常の割合{4}に対してリフト{3}です。',
        jpWith(1), JP_HAS.length, pc(JP_CONF, 0), JP_LIFT.toFixed(1), pc(JP_BASE, 1)), run: function (a) { jpPaint(a, 5); }, wait: 4000 },
      { line: [22, 25, 26, 27, 28], say: T('ステージ3、<b>個人別ランキング</b>：会員は自分の履歴でスコア付けされ、買ったばかりの商品は除かれます。スマホの画面に出るのは約{0}枚なので、上位{0}件が最も重要です。',
        JP_TOP4.length), run: function (a) { jpPaint(a, 6); }, wait: 3800 },
      { line: [25], say: 'まずリスク：<b>個人データ</b>、テストをゆがめる季節性、履歴のない新しいギフトセット、一度しか買わない商品。プライバシーは最後ではなく初日から扱います。',
        run: function (a) { jpPaint(a, 7); }, wait: 4200 },
      { line: [30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41], say: T('ステージ4：ギフトの繁忙期を避けた10月に4週間のA/Bテスト。セッション当たり売上は{0} → {1}（<b>{2}</b>）、コンバージョンのz = {3}：月に約<b>{4}</b>の増加です。',
        yen(JP_R[0]), yen(JP_R[1], 2), spc(JP_UP), JP_Z.z.toFixed(2), '¥' + (JP_MONTH / 1e6).toFixed(1) + 'M'), run: function (a) { jpPaint(a, 8); }, wait: 4200 },
      { line: [41], say: '暦とお客様のデータを尊重し、段階的に届け、A/Bテストで価値を数字にします。そして次のギフト繁忙期にもう一度確認します。',
        run: function (a) { jpPaint(a, 9); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rs-ab-test': {
      facts: [
        ['オフライン評価', 'ログデータでモデルを採点する（NDCG、再現率）。安くて速いが、ログには旧システムが表示したものしか反映されない'],
        ['位置バイアス', '上の枠ほど、商品に関係なくクリックされやすい。ログのクリックには商品の質と位置が混ざっている'],
        ['A/Bテスト', 'ランダムに選ばれたユーザーが同じ期間にAかBを見る。主要指標1つで判断し、ガードレール指標は悪化してはならない'],
        ['サンプルサイズ', '効果が小さいほど必要なデータは急増する：検出したい差を半分にすると、セッションは約4倍必要'],
        ['2標本の比率のz検定', 'z = (p_B − p_A) / sqrt(p(1 − p)(1/n_A + 1/n_B))、pはプールした比率。両側で|z| > 1.96がおよそp < 0.05']
      ],
      pitfalls: [
        'オフラインの改善だけでリリースする：オンラインのリフトはずっと小さいか、ゼロのことも多い。',
        'のぞき見：毎日確認し、最初にp < 0.05になった時点で止めると、誤った「勝ち」がずっと起きやすくなる。',
        'ユーザー単位ではなくセッション単位で分け、同じ人が両方のモデルを見てしまう。',
        '1週間の一部だけでテストする：平日と週末の買い物客は行動が違う。'
      ],
      uses: [
        '新しいランキングモデルが現行モデルを置き換えるべきかを判断する。',
        'レコメンドの変更が売上、レイテンシ、返品を悪化させないか確認する（ガードレール）。',
        '小さな長期ホールドアウトを残し、レコメンドの持続的な価値を測る。'
      ],
      interview: [
        { q: '新モデルはオフラインのNDCGが良いのに、オンラインではリフトがありません。なぜでしょう？', a: 'ログは旧モデルが作ったもので、表示されなかった商品にはフィードバックがなく、位置バイアスが旧モデル自身の選択を水増しします。オフライン指標がビジネス目標と合っていない場合もあり、目新しさやユーザー行動も異なりえます。本当の効果を測れるのはオンラインテストだけです。' },
        { q: 'A/Bテストの期間はどう決めますか？', a: 'ベースラインの比率、検出する価値のある最小のリフト、有意水準、検出力からサンプルサイズを計算します。1群あたりの1日のトラフィックで割り、週単位に切り上げます。開始前に決め、途中で止めません。' },
        { q: 'ガードレール指標とは何ですか？', a: '主要指標が改善しても悪化してはいけない指標です。たとえばセッション当たり売上、レイテンシ、エラー率、配信停止数など。CTRで勝ってもガードレールを破ればリリースしません。' }
      ]
    },

    'rs-feedback-loop': {
      facts: [
        ['フィードバックループ', 'モデルは自分のレコメンドから生まれたクリックで学習するため、過去の選択が将来のデータを形づくる'],
        ['人気バイアス', '人気商品は露出が多いぶんクリックも多くなり、質だけでは説明できないほど有利になる'],
        ['カバレッジ', 'カタログのうち一度でもレコメンドされる割合。低いとロングテールが干上がっている'],
        ['露出のジニ係数', 'すべての商品の表示数が同じなら0、1つの商品がほぼ全表示を占めると1に近づく'],
        ['逆傾向スコア重み付け（IPW）', 'ログの各クリックを「その枠に表示された確率」の逆数で重み付けし、露出の偏りを補正する']
      ],
      pitfalls: [
        'CTRだけを測る：カバレッジや発見が崩れていても、ループは健全に見える。',
        '際限なく探索する：ランダムなトラフィックが多すぎるとユーザーに不利益。εは小さく保ち、コストを追跡する。',
        'IPWで傾向スコアが極端に小さいと、重みが巨大でノイズだらけになる。クリップや平滑化をする。',
        '探索なしで最新のログだけで再学習し、新商品がいつまでも入り込めない。'
      ],
      uses: [
        '新商品に公平な初回露出を与える（コールドスタート用の探索枠）。',
        'ダッシュボードでCTRと並べて、カタログのカバレッジと露出の集中度を監視する。',
        '表示位置ごとのCTRから推定した傾向スコアの重みで、学習データのバイアスを取り除く。'
      ],
      interview: [
        { q: 'レコメンダーシステムにおけるフィードバックループとは何ですか？', a: 'システムが商品を推薦し、ユーザーは表示されたものの中からクリックし、そのクリックが次の学習データになります。よく表示される商品はより良く見えてさらに表示され、表示されない商品は証拠を集められません。' },
        { q: '人気バイアスはどう測りますか？', a: '商品間の露出を比べます：カタログのカバレッジ、ジニ係数、上位1%の商品が占める表示の割合と、その時間的な変化です。推薦された商品の人気度と、ユーザー自身の履歴の人気度を比べるのも有効です。' },
        { q: '人気バイアスを減らす方法を挙げてください。', a: 'テールや新商品のための探索（ε-greedyやバンディット）、学習時の逆傾向スコア重み付け、多様性や新規性のための人気ペナルティや再ランキング、そして最終リストでのカテゴリ別・商品別の上限です。' }
      ]
    },

    'rs-japan-shop': {
      facts: [
        ['ギフトシーズン', 'お中元（夏の贈り物）とお歳暮（年末の贈り物）は日本でよく知られた贈答の季節。福袋は新年のセールの伝統'],
        ['ポイントプログラム', '日本の小売ではポイントプログラムが一般的で、購入を会員に結びつけるため個人化に役立つ'],
        ['モバイルファースト', 'セッションの大半がスマホなら、見られるのは最初の数枚のレコメンドだけ。上位の順位の質が最も重要'],
        ['段階的な提供', 'ベースライン → アイテム間 → 個人別ランキング → A/Bテスト：各ステージは単独で役立ち、次のためのデータも生む'],
        ['プライバシー（2026年時点）', '日本の個人情報保護法（APPI）は個人情報を扱う事業者に適用される。一般的な教育目的の情報であり、法的助言ではない']
      ],
      pitfalls: [
        'ギフトの繁忙期にA/Bテストを行い、季節による伸びをモデルのリフトと取り違える。',
        '米や家電など買ったばかりの商品を、それと一緒に使う商品の代わりに推薦してしまう。',
        '超えるべきシンプルな季節ベースラインがないまま、複雑なモデルから始める。',
        'プライバシーを最初からの設計要件ではなく、リリース前のチェック項目として扱う。'
      ],
      uses: [
        '小売クライアントとのレコメンド案件のスコープを決める：KPI、データ監査、段階的な計画。',
        'ログインしていない訪問者向けの、季節を考慮した「今人気」リスト。',
        '商品ページやカートページの「よく一緒に購入されている商品」ブロック。'
      ],
      interview: [
        { q: '日本の小売企業が個人化されたレコメンドを求めています。どこから始めますか？', a: 'ビジネスKPI（たとえばセッション当たり売上）とガードレールに合意し、データ（注文、閲覧、ポイント会員）を監査し、季節を考慮した人気ベースラインを作ります。その後アイテム間と個人別ランキングを加え、各ステップをA/Bテストで証明します。' },
        { q: '強い季節性は評価にどう影響しますか？', a: 'トラフィックと行動が変わるので、同じ期間で群を比較し、繁忙期にテストを始めたり終えたりせず、週単位でカバーし、次の繁忙期にモデルを再確認します。' },
        { q: '「よく一緒に購入」におけるリフトとは何ですか？', a: '確信度をその商品の通常の割合で割ったものです。商品Aを含むかごの60%にBが入っていて、Bが全かごの37.5%に入っているなら、リフトは1.6：Aを買うとBを買う可能性が1.6倍になります。' }
      ]
    }
  });
})();
