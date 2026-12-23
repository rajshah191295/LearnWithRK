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
    ['1 日のユーザー数', comma(EM.dau)], ['投稿ノート数 / ユーザー / 日', String(EM.posts)], ['閲覧ノート数 / ユーザー / 日', String(EM.views)],
    ['写真サイズ', EM.kb + ' KB'], ['ピーク ÷ 平均', '× ' + EM.peak], ['秒 / 日', comma(EM.day)], ['サーバー 1 台', EM.box + ' req/s']
  ];
  var EM_ROWS = [
    ['書き込み / 秒', comma(EM.dau) + ' × ' + EM.posts + ' ÷ ' + comma(EM.day), comma(EM_W)],
    ['読み取り / 秒', comma(EM.dau) + ' × ' + EM.views + ' ÷ ' + comma(EM.day), comma(EM_R)],
    ['ピーク時リクエスト / 秒', '(' + comma(EM_W) + ' + ' + comma(EM_R) + ') × ' + EM.peak, comma(EM_P)],
    ['ストレージ / 日', comma(EM.dau * EM.posts) + ' ノート × ' + EM.kb + ' KB', EM_TB.toFixed(1) + ' TB'],
    ['ストレージ（5 年）', EM_TB.toFixed(1) + ' TB × 365 × 5', comma(EM_5Y) + ' TB'],
    ['送信帯域', comma(EM_R) + ' 読み取り/秒 × ' + EM.kb + ' KB', comma(EM_MB) + ' MB/s'],
    ['ピーク時のサーバー数', comma(EM_P) + ' ÷ ' + EM.box + '（切り上げ）', String(EM_BOX)]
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
    level: 'core', id: 'envelope-math', title: '要件定義と概算（Back-of-Envelope）の計算', pillar: '推定', file: 'estimate.py',
    tag: '箱を描く前に、システムがすべきことを書き出し、それを<b>数値</b>に変えます。1 秒あたりのリクエスト数、ストレージ、帯域幅、サーバー台数です。大まかで構いませんが、<b>抜け</b>があってはいけません。',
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
      I('sds-a-em-req', 20, 12, '<div class="hd">要件 · SnapNote</div><div class="sds-a-list">' +
        '<i>機能要件</i><span>• 写真ノートを投稿する</span><span>• ノートのフィードを見る</span>' +
        '<i>非機能要件</i><span>• ' + comma(EM.dau) + ' 人の日次ユーザー</span><span>• フィードの表示 &lt; 200 ms</span><span>• 可用性 99.9%</span></div>',
        { w: 250, cls: 'card blue hidden' }) +
      I('sds-a-em-in', 20, 192, '<div class="hd">前提</div>' + EM_IN.map(function (r, i) {
        return '<div class="sds-a-kv" id="sds-a-em-a' + i + '"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>';
      }).join(''), { w: 250, cls: 'card purple hidden' }) +
      EM_ROWS.map(function (r, i) {
        return I('sds-a-em-r' + i, 290, 12 + i * 44, '<b class="sds-a-tagn">' + r[0] + '</b><span class="sds-a-fx">' + r[1] + '</span>' +
          '<b class="sds-a-val" id="sds-a-em-r' + i + 'v">–</b>', { w: 490, h: 38, cls: 'sds-a-row gray hidden' });
      }).join('') +
      noteBox('sds-a-em-note', 290, 330, 490) +
      I('sds-a-em-moral', 290, 340, '<span>早めの概算が設計を決める</span>', { w: 490, cls: 'moral hidden' }),
    steps: [
      { line: [1, 2, 3], say: 'SnapNote は写真ノートアプリです。まず<b>要件</b>から始めます。何を<b>する</b>か（機能要件）と、どれだけ<b>うまく</b>やるか（非機能要件）です。', run: function (a) {
        a.show('sds-a-em-req');
      }, wait: 3000 },
      { line: [1, 2, 3, 4, 5, 6, 7], say: '要件を、掛け算できる<b>前提</b>に変えます。すべて書き出しましょう。間違った推測は直せますが、隠れた前提は直せません。', run: function (a) {
        a.show('sds-a-em-in'); emIn(a, []);
      }, wait: 3000 },
      { line: 6, say: '便利なコツ：1 日は 86,400 秒、つまり約 <b>10⁵</b> 秒です。すると 1 日 ' + comma(EM.dau * EM.posts) + ' 件の投稿は、暗算で 1 秒あたり ≈ <b>' + EM_QUICK + '</b> 件です。', run: function (a) {
        emIn(a, [5]); emUpTo(a, 0);
        note(a, 'sds-a-em-note', 'amber', '86,400 s ≈ 10⁵ s. ' + comma(EM.dau * EM.posts) + ' ÷ 10⁵ = <b>' + EM_QUICK + '</b>。正確な答えに近く、設計を選ぶには十分です。');
      }, wait: 3400 },
      { line: [9, 11, 12], say: '書き込み： ' + comma(EM.dau) + ' ユーザー × ' + EM.posts + ' ノート ÷ 86,400 秒 = 1 秒あたり <b>' + comma(EM_W) + '</b> 件の書き込み。少量です。', run: function (a) {
        emIn(a, [0, 1, 5]); emUpTo(a, 1); a.hide('sds-a-em-note');
      }, wait: 3000 },
      { line: [10, 11, 12], say: '読み取り：各 ' + EM.views + ' 回閲覧 = 1 秒あたり <b>' + comma(EM_R) + '</b> 件。書き込みの <b>' + (EM.views / EM.posts) + '倍</b>です。このアプリは<b>読み取り中心</b>です。', run: function (a) {
        emIn(a, [0, 2, 5]); emUpTo(a, 2);
        note(a, 'sds-a-em-note', 'blue', '読み取りは書き込みの ' + (EM.views / EM.posts) + '倍 → <b>キャッシュ</b>と<b>リードレプリカ</b>を計画します。書き込みは 1 台のプライマリデータベースのままで構いません。');
      }, wait: 3400 },
      { line: [13, 14], say: 'トラフィックは一定ではありません。最も混む時間帯は平均の ' + EM.peak + '倍なので、1 秒あたり <b>' + comma(EM_P) + '</b> リクエストに合わせて容量を決めます。', run: function (a) {
        emIn(a, [4]); emUpTo(a, 3); a.hide('sds-a-em-note');
      }, wait: 3000 },
      { line: [15, 16, 17], say: 'ストレージ：写真が 1 日 ' + EM_TB.toFixed(1) + ' TB、5 年で <b>' + comma(EM_5Y) + ' TB</b>。これで写真を<b>どこに</b>置くかが決まります。', run: function (a) {
        emIn(a, [0, 1, 3]); emUpTo(a, 5);
        note(a, 'sds-a-em-note', 'purple', '5 年で約 <b>' + (EM_5Y / 1000).toFixed(1) + ' PB</b> → 写真は<b>オブジェクトストレージ</b>へ。データベースには小さな行とリンクだけを置きます。');
      }, wait: 3400 },
      { line: [18, 19], say: '帯域幅：読み取りのたびに ' + EM.kb + ' KB の写真を送るので、平均 <b>' + comma(EM_MB) + ' MB/s</b> がサーバーから出ていきます。', run: function (a) {
        emIn(a, [2, 3]); emUpTo(a, 6);
        note(a, 'sds-a-em-note', 'blue', comma(EM_MB) + ' MB/s は同じ人気写真の繰り返し → ユーザーの近くの <b>CDN</b> から配信します。');
      }, wait: 3400 },
      { line: [20, 21], say: 'サーバー： ' + comma(EM_P) + ' ÷ ' + EM.box + ' = <b>' + EM_BOX + '</b> 台（ピーク時）。障害とデプロイ用に予備を足します。', run: function (a) {
        emIn(a, [6]); emUpTo(a, 7);
        note(a, 'sds-a-em-note', 'green', EM_BOX + ' 台（ピーク時）+ 予備 ' + EM_SPARE + ' 台 = <b>' + (EM_BOX + EM_SPARE) + '</b> 台で運用。上の数値がそれぞれ設計上の選択につながりました。');
      }, wait: 3400 },
      { line: [9, 13, 20], say: '10 分の計算で分かったこと：読み取り中心で、キャッシュ、CDN、オブジェクトストレージ、約 10 台のサーバーが必要です。', run: function (a) {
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
      a.text(id + 't', k === SO_O[0] - 1 ? '予備' : 'マシン ' + (k + 1));
    });
  };

  S.push({
    level: 'core', id: 'scaling-out', title: 'スケールアップとスケールアウト', pillar: 'スケーリング', file: 'scale.py',
    tag: '<b>スケールアップ</b>：より大きなマシンを買う。<b>スケールアウト</b>：マシンを増やす。スケールアップは単純ですが上限があり、単一障害点になります。スケールアウトには<b>ステートレス</b>なサーバーが必要です。',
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
      I('sds-a-so-need', 20, 10, 'ピーク時の必要量：<b>' + comma(SO_PEAK) + ' req/s</b>', { cls: 'chip blue big hidden' }) +
      I('sds-a-so-ru', 20, 56, '<span class="region-l">スケールアップ · 大きな 1 台</span>', { w: 370, h: 286, cls: 'region hidden' }) +
      I('sds-a-so-ro', 410, 56, '<span class="region-l">スケールアウト · 台数を増やす</span>', { w: 370, h: 286, cls: 'region hidden' }) +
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
      node('sds-a-so-store', 426, 226, 338, 104, '🗄', '共有セッションストア', '全マシンがここからセッションを読む', 'green') +
      noteBox('sds-a-so-note', 20, 352, 760) +
      moral('sds-a-so-moral', 398, '余裕と耐障害性のためにスケールアウト — サーバーはステートレスに'),
    steps: [
      { line: 5, say: '見積もりから、SnapNote はピーク時に 1 秒あたり <b>' + comma(SO_PEAK) + '</b> リクエストが必要です。実現する方法は 2 つあります。', run: function (a) {
        a.show('sds-a-so-need sds-a-so-ru sds-a-so-ro');
      }, wait: 2800 },
      { line: [7, 8, 9, 10, 16], say: '<b>スケールアップ</b>：十分な大きさの単一マシンのうち最小のものを選びます。small と large では足りません。<b>xlarge</b> は ' + comma(SO_BOX[2][1]) + ' req/s。', run: function (a) {
        SO_BOX.forEach(function (b, k) {
          a.show('sds-a-so-l' + k); tone(a, 'sds-a-so-l' + k, k === SO_U ? 'green' : 'red');
          a.text('sds-a-so-l' + k + 'v', k === SO_U ? '✓' : '✗');
        });
        soStat(a, 'us', 'blue', ['1 × xlarge', comma(SO_BOX[SO_U][1]) + ' req/s · ' + usd(SO_BOX[SO_U][2]) + '/h', '使用率： ' + Math.round(SO_USE_UP * 100) + '%（ピーク時）']);
      }, wait: 3200 },
      { line: [12, 13, 14, 15, 17], say: '<b>スケールアウト</b>： ' + comma(SO_PEAK) + ' ÷ 500 → ' + (SO_O[0] - 1) + ' 台の small に<b>予備 1 台</b>を加えて ' + SO_O[0] + ' 台、 ' + comma(SO_O[1]) + ' req/s。', run: function (a) {
        soTilesReset(a);
        soStat(a, 'os', 'blue', [SO_O[0] + ' × small（予備 1 台）', comma(SO_O[1]) + ' req/s · ' + usd(SO_O[2]) + '/h', '使用率： ' + Math.round(SO_USE_OUT * 100) + '%（ピーク時）']);
      }, wait: 3200 },
      { line: [16, 17], say: 'コスト：大きな 1 台は <b>' + usd(SO_BOX[SO_U][2]) + '/h</b>、台数を並べると <b>' + usd(SO_O[2]) + '/h</b>。大きなマシンはリクエストあたりのコストが高く、しかも大部分が遊んでいます。', run: function (a) {
        tone(a, 'sds-a-so-us', 'amber'); tone(a, 'sds-a-so-os', 'green');
        note(a, 'sds-a-so-note', 'amber', '上位のサイズほど、価格は性能以上に上がります。ここではスケールアウトが <b>' + Math.round((1 - SO_O[2] / SO_BOX[SO_U][2]) * 100) + '% 安く</b>、しかも小刻みに台数を増やせます。');
      }, wait: 3400 },
      { line: 18, say: 'ここで 1 台が故障します。スケールアップ：<b>0 req/s</b>、完全な停止です。スケールアウト： ' + (SO_O[0] - 1) + ' 台でもまだ <b>' + comma(SO_FAIL) + '</b> ≥ ' + comma(SO_PEAK) + '.', run: function (a) {
        soTilesReset(a);
        tone(a, 'sds-a-so-l2', 'red'); a.text('sds-a-so-l2v', '✗ 停止');
        soStat(a, 'us', 'red', ['1 × xlarge — 停止', '0 req/s', '✗ 交換されるまで停止']);
        tone(a, 'sds-a-so-b2', 'red'); a.text('sds-a-so-b2t', '停止'); a.add('sds-a-so-b2', 'shake');
        soStat(a, 'os', 'green', [(SO_O[0] - 1) + ' 台が残存', comma(SO_FAIL) + ' req/s', '✓ まだ上回る： ' + comma(SO_PEAK)]);
        note(a, 'sds-a-so-note', 'red', '大きな 1 台は<b>単一障害点</b>です。多数の台数 + 予備 1 台 = <b>N+1</b>。どの 1 台が故障しても大丈夫です。');
      }, wait: 3600 },
      { line: [19, 20, 21], say: '大当たりの年：トラフィック × 10 = <b>' + comma(SO_PEAK * 10) + '</b> req/s。そこまで大きな単一マシンはありません。スケールアウトなら small を <b>' + SO_O10[0] + '</b> 台並べるだけです。', run: function (a) {
        soTilesReset(a);
        SO_BOX.forEach(function (b, k) { tone(a, 'sds-a-so-l' + k, 'red'); a.text('sds-a-so-l' + k + 'v', '✗'); });
        soStat(a, 'us', 'red', ['必要： ' + comma(SO_PEAK * 10) + ' req/s', '最大のマシン： ' + comma(SO_BOX[2][1]), '✗ 上限に到達']);
        soStat(a, 'os', 'green', [SO_O10[0] + ' × small', comma(SO_O10[1]) + ' req/s · ' + usd(SO_O10[2]) + '/h', '✓ 台数を足すだけ']);
        note(a, 'sds-a-so-note', 'amber', 'スケールアップには<b>上限</b>（買える最大のマシン）があります。スケールアウトはどこまでも伸ばせます。');
      }, wait: 3400 },
      { line: 22, say: '落とし穴：Kai は box 1 にログインし、box 1 は自分のメモリにセッションを保存します。次のリクエストは box 5 に届き、<b>「どちら様？」</b>となります。', run: function (a) {
        soTilesReset(a);
        a.hide('sds-a-so-os sds-a-so-store');
        a.add(soLeft, 'dim');
        a.text('sds-a-so-b0t', '🔑 Kai'); tone(a, 'sds-a-so-b0', 'purple');
        a.send('sds-a-so-b0', 'sds-a-so-b4', 'Kai の次のリクエスト', 'bad');
        a.later(700, function () { tone(a, 'sds-a-so-b4', 'red'); a.text('sds-a-so-b4t', '誰が？'); a.add('sds-a-so-b4', 'shake'); });
        note(a, 'sds-a-so-note', 'red', '1 台のメモリにある状態（セッション、アップロード、カウンター）はスケールアウトを壊します。どのマシンも<b>どの</b>リクエストにも応えられなければなりません。');
      }, wait: 3600 },
      { line: 23, say: '解決策：サーバーを<b>ステートレス</b>にします。セッションは共有ストアに置くので、どのマシンも Kai に応答できます。', run: function (a) {
        soTilesReset(a);
        tone(a, soTiles, 'green');
        a.add(soLeft, 'dim');
        a.hide('sds-a-so-os'); a.show('sds-a-so-store');
        a.send('sds-a-so-b4', 'sds-a-so-store', 'セッションは？', 'ok');
        note(a, 'sds-a-so-note', 'green', 'ステートレスなサーバーは交換可能です。いつでも追加、削除、入れ替えができます。');
      }, wait: 3400 },
      { line: [7, 12, 23], say: '安く単純なうちはスケールアップ。余裕と耐障害性のためにはスケールアウト。そして状態はサーバーの外に置きます。', run: function (a) {
        a.hide('sds-a-so-note');
        a.show('sds-a-so-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Caching layers ======================= */
  var CL_L = [['ブラウザ', 0, 0.30, '🌐'], ['CDN', 20, 0.50, '🛰'], ['アプリキャッシュ', 2, 0.80, '⚡'], ['データベース', 50, 1.00, '🗄']];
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
      a.text(id + 'v', on ? 'ヒット ' + Math.round(CL_L[k][2] * 100) + '% · ' + CL_L[k][1] + ' ms' : 'オフ');
      a.text('sds-a-cl-f' + k, on ? '<span>流入 ' + comma(CL_IN[k]) + '/s</span><span>応答 ' + comma(CL_SERVED[k]) + '</span>' : '<span>–</span>');
      if (on) a.rm('sds-a-cl-f' + k, 'dim'); else a.add('sds-a-cl-f' + k, 'dim');
    });
    var dbIn = m === 0 ? CL_RPS : CL_IN[m];
    if (m === 3) dbIn = CL_IN[3];
    var over = dbIn > CL_DBMAX;
    tone(a, 'sds-a-cl-n3', over ? 'red' : 'green');
    tone(a, 'sds-a-cl-f3', over ? 'red' : 'green');
    a.text('sds-a-cl-f3', '<span>流入 ' + comma(dbIn) + '/s</span><span>' + (over ? '✗ 上限超過 ' : '✓ 上限内 ') + comma(CL_DBMAX) + '</span>');
  };
  var clLog = function (a, rows) {
    range(4).forEach(function (k) {
      var id = 'sds-a-cl-g' + k;
      if (rows[k]) { a.show(id); a.text(id, rows[k][0]); tone(a, id, rows[k][1]); } else a.hide(id);
    });
  };
  var CL_G0 = ['t=0 s · get mug → <b>ミス</b> → DB → $12、保持期限 t=' + CL_TTL, 'blue'];
  var CL_G1 = ['t=5 s · get mug → <b>ヒット</b> $12（' + CL_L[2][1] + ' ms、DB にはアクセスなし）', 'green'];

  S.push({
    level: 'core', id: 'cache-layers', title: 'キャッシュの階層', pillar: 'キャッシュ', file: 'cache.py',
    tag: 'キャッシュはユーザーとデータベースの間に<b>階層</b>として並びます。ブラウザー、CDN、アプリキャッシュです。各層が一部のリクエストに応えるので、データベースに届くリクエストは大幅に減ります。その代償が<b>古い（stale）</b>データです。',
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
      I('sds-a-cl-u', 20, 10, '👥 ユーザー：<b>' + comma(CL_RPS) + ' req/s</b>', { cls: 'chip blue big hidden' }) +
      CL_L.map(function (l, k) {
        return node('sds-a-cl-n' + k, 20 + k * 195, 56, 165, 70, l[3], l[0], k === 3 ? '最大 ' + comma(CL_DBMAX) + '/s · ' + l[1] + ' ms' : 'オフ', 'gray') +
          I('sds-a-cl-f' + k, 20 + k * 195, 134, '<span>–</span>', { w: 165, h: 40, cls: 'sds-a-flow gray hidden' });
      }).join('') +
      I('sds-a-cl-lat', 20, 186, '<div class="hd">平均応答時間</div>' +
        '<div class="sds-a-brow"><i>データベースのみ</i><span class="sds-a-bar"><em id="sds-a-cl-b0"></em></span><b>' + CL_DB_MS + ' ms</b></div>' +
        '<div class="sds-a-brow"><i>キャッシュ 3 層あり</i><span class="sds-a-bar green"><em id="sds-a-cl-b1"></em></span><b>' + CL_MS.toFixed(1) + ' ms</b></div>' +
        '<div class="sds-a-small">期待値 = Σ（その層に届く割合 × その層の ms）</div>',
        { w: 300, cls: 'card blue hidden' }) +
      node('sds-a-cl-app', 340, 186, 120, 50, '⚙', 'アプリ', 'get("mug")', 'gray') +
      node('sds-a-cl-c', 476, 186, 168, 50, '⚡', 'キャッシュ', '空', 'blue') +
      node('sds-a-cl-d', 660, 186, 120, 50, '🗄', 'DB', 'mug $12', 'gray') +
      I('sds-a-cl-log', 340, 244, range(4).map(function (k) { return '<div class="sds-a-log hidden" id="sds-a-cl-g' + k + '">–</div>'; }).join(''),
        { w: 440, cls: 'sds-a-logbox hidden' }) +
      noteBox('sds-a-cl-note', 20, 352, 760) +
      moral('sds-a-cl-moral', 398, 'キャッシュはユーザーの近くに — どこまで古くてよいかを決める'),
    steps: [
      { line: [4, 5], say: '<b>' + comma(CL_RPS) + '</b> リクエスト/秒が、すべてデータベースへ向かいます。処理できるのは ' + comma(CL_DBMAX) + 'まで。データベースは倒れます。', run: function (a) {
        a.show('sds-a-cl-u');
        clOn(a, 0);
        a.send('sds-a-cl-u', 'sds-a-cl-n3', comma(CL_RPS) + '/s', 'bad');
        a.later(700, function () { a.add('sds-a-cl-n3', 'shake'); });
      }, wait: 3200 },
      { line: [1, 6, 7, 8, 10, 11], say: '第 1 層は<b>ブラウザー</b>：すでに持っている画像やスクリプトを保持します。 ' + Math.round(CL_L[0][2] * 100) + '% は端末から出ません。先へ進むのは ' + comma(CL_IN[1]) + ' 件です。', run: function (a) {
        a.rm('sds-a-cl-n3', 'shake');
        clOn(a, 1);
      }, wait: 3000 },
      { line: 2, say: '第 2 層は <b>CDN</b>：ユーザーの近くにあるコピーが、残りの半分に応えます。先へ進むのは ' + comma(CL_IN[2]) + ' 件です。', run: function (a) {
        clOn(a, 2);
      }, wait: 2800 },
      { line: 3, say: '第 3 層は<b>アプリキャッシュ</b>（メモリ上、サーバーのすぐ隣）：ヒット率 ' + Math.round(CL_L[2][2] * 100) + '%。データベースに届くのは 1 秒あたり <b>' + comma(CL_IN[3]) + '</b> 件だけ。上限を大きく下回ります。', run: function (a) {
        clOn(a, 3);
        a.flash('sds-a-cl-f3', 'pulse');
      }, wait: 3200 },
      { line: [9, 12, 13], say: '速さも向上：平均応答時間は ' + CL_DB_MS + ' ms から <b>' + CL_MS.toFixed(1) + ' ms</b> に下がります。ほとんどのリクエストが近い層で止まるからです。', run: function (a) {
        clOn(a, 3);
        a.show('sds-a-cl-lat');
        a.css('sds-a-cl-b0', 'width', '100%');
        a.css('sds-a-cl-b1', 'width', Math.round(CL_MS / CL_DB_MS * 100) + '%');
      }, wait: 3200 },
      { line: [14, 15, 16, 17, 18, 19, 20, 21], say: 'アプリキャッシュの中は<b>キャッシュアサイド</b>です。まずキャッシュを見て、ミスしたら DB を読み、コピーを <b>' + CL_TTL + ' 秒</b>（TTL）保持します。次の読み取りはヒットします。', run: function (a) {
        a.show('sds-a-cl-app sds-a-cl-c sds-a-cl-d sds-a-cl-log');
        tone(a, 'sds-a-cl-c', 'blue'); tone(a, 'sds-a-cl-d', 'gray');
        a.text('sds-a-cl-dv', 'mug $12');
        a.set('sds-a-cl-cv', 'mug $12 · 期限 t=' + CL_TTL);
        a.send('sds-a-cl-d', 'sds-a-cl-c', '$12');
        clLog(a, [CL_G0, CL_G1]);
      }, wait: 3400 },
      { line: [14, 22, 23], say: 't=10 s にデータベースの価格が $15 に変わります。キャッシュはまだ <b>$12</b> のまま。TTL が切れるまで変わりません。', run: function (a) {
        a.set('sds-a-cl-dv', 'mug <b>$15</b>'); tone(a, 'sds-a-cl-d', 'green');
        tone(a, 'sds-a-cl-c', 'red'); a.text('sds-a-cl-cv', 'mug $12 · 期限 t=' + CL_TTL);
        clLog(a, [CL_G0, CL_G1, ['t=10 s · DB を $15 に更新（キャッシュには通知なし）', 'amber'], ['t=20 s · get mug → ヒット <b>$12</b> ✗ 古いデータ、期限 t=' + CL_TTL, 'red']]);
        a.add('sds-a-cl-c', 'shake');
        note(a, 'sds-a-cl-note', 'red', 'TTL だけだと、ユーザーは最大 ' + CL_TTL + ' 秒間古いデータを見る可能性があります。フィードなら問題ありませんが、決済時の価格ではいけません。');
      }, wait: 3600 },
      { line: [22, 23, 24], say: '解決策：書き込み時にキャッシュのコピーを<b>削除</b>します。次の読み取りはミスし、<b>$15</b> を取得します。', run: function (a) {
        a.rm('sds-a-cl-c', 'shake');
        a.text('sds-a-cl-dv', 'mug <b>$15</b>'); tone(a, 'sds-a-cl-d', 'green');
        tone(a, 'sds-a-cl-c', 'green'); a.set('sds-a-cl-cv', 'mug $15 · 期限 t=' + (20 + CL_TTL));
        a.send('sds-a-cl-d', 'sds-a-cl-c', '$15', 'ok');
        clLog(a, [CL_G0, CL_G1, ['t=10 s · DB を $15 に更新、キャッシュキーを<b>削除</b>', 'amber'], ['t=20 s · get mug → ミス → DB → <b>$15</b> ✓', 'green']]);
        note(a, 'sds-a-cl-note', 'green', '書き込み時に無効化し、安全網として TTL も残します。層ごとにルールが必要です。ブラウザーや CDN のコピーは取り消すのが難しくなります。');
      }, wait: 3600 },
      { line: [0, 15, 24], say: 'キャッシュを重ねると負荷とレイテンシが下がります。層ごとに、データがどれだけ新しくあるべきかを決めます。', run: function (a) {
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
        ['機能要件と非機能要件', '機能要件 = 何をするか（投稿、閲覧）。非機能要件 = どれだけうまくやるか：ユーザー数、レイテンシ、可用性、コスト'],
        ['QPS', '1 秒あたりのクエリ（リクエスト）数 = 1 日のイベント数 ÷ 86,400。暗算では 1 日を 10⁵ 秒に丸める'],
        ['ピーク係数', '混雑する時間帯は 1 日平均の 2〜10 倍。平均ではなくピークに合わせて容量を決める'],
        ['読み取り:書き込み比', '負荷がどこにかかるかが分かる：読み取り中心 → キャッシュ、レプリカ、CDN。書き込み中心 → キュー、シャーディング'],
        ['単位', '1 KB × 100 万 = 1 GB、1 MB × 100 万 = 1 TB。バイトとビット：ネットワーク速度は通常ビット単位（× 8）']
      ],
      pitfalls: [
        '1 日の平均に合わせて容量を決め、毎晩のピークで倒れること。',
        '成長を忘れること。今日ではなく、今後 1〜3 年に向けて見積もります。',
        '前提を式の中に隠すこと。他の人が検証できるよう一覧にします。',
        '精度を追い求めること。目的は正しい桁です（10 倍の差は重要、10% の差は重要ではない）。'
      ],
      uses: [
        'あらゆるシステム設計面接の最初の 5 分間。',
        'ベンダーの見積もりやクラウドの請求額が、負荷から見て妥当かを確認する。',
        '複雑さを増やす前に、データベース 1 台で足りるかを判断する。'
      ],
      interview: [
        { q: '1,000 万人のユーザーがそれぞれ 1 日に 20 件のメッセージを送ります。平均 QPS はいくつですか？', a: '2 億 ÷ 86,400 ≈ 1 秒あたり 2,300（暗算なら 2×10⁸ ÷ 10⁵ = 2,000）。ピーク係数が 3 なら、約 7,000 を計画します。' },
        { q: 'データベースを選ぶ前にストレージを見積もるのはなぜですか？', a: 'サイズと成長がストレージの層を決めるからです。数 GB ならデータベース 1 台に収まりますが、数百 TB のファイルはオブジェクトストレージに置き、データベースにはメタデータだけを置きます。' },
        { q: '読み取り:書き込み比が 25:1 なら、何が示唆されますか？', a: 'システムは読み取り中心なので、キャッシュ、リードレプリカ、CDN の効果が最も大きくなります。書き込みは 1 台のプライマリで単純なままにできます。' }
      ]
    },

    'scaling-out': {
      facts: [
        ['垂直スケーリング（スケールアップ）', '1 台のマシンの CPU、メモリ、ディスクを大きくする。コード変更は不要だが、明確な上限があり単一障害点になる'],
        ['水平スケーリング（スケールアウト）', 'ロードバランサーの後ろにマシンを増やす。ほぼ無制限だが、ステートレスなサーバーと運用の手間が必要'],
        ['ステートレスサーバー', 'リクエスト間でユーザーデータを保持しない。セッションやファイルは共有ストアに置く'],
        ['N+1', 'ピークに必要な台数より 1 台多く動かし、どの 1 台が故障しても耐えられるようにする（N+2 ならデプロイ + 障害 1 件に対応）'],
        ['データベース', '状態を持つ部分は最もスケールアウトしにくい：通常はまずスケールアップし、次にリードレプリカを追加し、それからシャーディングする']
      ],
      pitfalls: [
        'セッション、アップロード、メモリ上のカウンターを 1 台のサーバーに置いたままサーバーを増やし、それらを失うこと。',
        '本当のボトルネックが背後のデータベースなのに、サーバーをスケールアウトすること。',
        'ピークにちょうど足りる台数だけを動かすこと。最初の障害がそのまま停止になります。'
      ],
      uses: [
        'Web 層と API 層：ステートレスなので、ロードバランサーの後ろでスケールアウトする。',
        '1 台の大きなデータベースサーバーを、本当にシャーディングが必要になるまでスケールアップする。',
        'トラフィックの増加に合わせて小さなマシンを追加するオートスケーリンググループ。'
      ],
      interview: [
        { q: 'スケールアウトではなくスケールアップを選ぶのはどんなときですか？', a: '分割しにくい部分（リレーショナルデータベース、レガシーアプリ）で、大きなマシンがまだ手頃な価格のときです。コードを変えずに時間を稼げます。' },
        { q: 'サービスをスケールアウトしにくくするものは何ですか？', a: 'サーバーが持つ状態です。セッション、ローカルファイル、一致させる必要があるメモリ内キャッシュ、スティッキーな接続などです。まずその状態を共有ストアに移します。' },
        { q: 'N+1 冗長化とは何ですか？', a: 'ピークに必要な容量（N）に予備 1 台を加えたものです。どの 1 台を失っても十分な容量が残ります。' }
      ]
    },

    'cache-layers': {
      facts: [
        ['サイト内の関連コンテンツ', 'アルゴリズムトラックでは LRU キャッシュを作り、クラウドトラックでは CDN を扱います。このレッスンはキャッシュを<b>重ねる</b>ことと、それを正しく保つことがテーマです'],
        ['ヒット率', 'ある層が自分で応えるリクエストの割合。ミスは次の層へ進む'],
        ['キャッシュアサイド', 'アプリがキャッシュを読み、ミスしたらデータベースを読んでキャッシュを埋める'],
        ['TTL', 'Time to live：コピーを再取得せずに提供してよい期間'],
        ['無効化（インバリデーション）', '元データが変わったら、キャッシュのコピーを削除（または更新）する'],
        ['ライトスルー', 'キャッシュとデータベースに同時に書き込む。読み取りは常に最新だが、書き込みは遅くなる']
      ],
      pitfalls: [
        'キャッシュスタンピード：人気のキーが期限切れになり、数千のリクエストが一斉にデータベースへ向かうこと。ロックを使うか、早めに更新します。',
        'ユーザーごとのデータや非公開データを、共有の CDN 層にキャッシュすること。',
        'データベースを更新したのに、キャッシュのコピーの 1 つを忘れること。',
        'キャッシュを信頼できる唯一の情報源として扱うこと。キャッシュはいつ空になってもおかしくありません。'
      ],
      uses: [
        '画像、スクリプト、公開ページのブラウザーキャッシュと CDN キャッシュ。',
        '商品ページ、プロフィール、セッションデータ用のメモリ上のアプリキャッシュ。',
        '重いクエリの結果や計算済みのフィードを、短い TTL でキャッシュする。'
      ],
      interview: [
        { q: 'キャッシュをデータベースと一貫させるにはどうしますか？', a: '書き込みのたびにキーを無効化（削除）し、安全網として TTL も残します。残高のように正確さが必要なデータは、データベースから読みます。' },
        { q: 'キャッシュスタンピードとは何で、どう防ぎますか？', a: '多数のリクエストが同じ期限切れのキーで一斉にミスし、すべてがデータベースに向かうことです。1 つのリクエストだけに再構築させる（ロック）、その間は古い値を返す、TTL にランダムなジッターを加える、といった方法があります。' },
        { q: '商品画像とショッピングカートは、それぞれどこにキャッシュしますか？', a: '画像は公開されていてめったに変わらないので、ブラウザーと CDN です。カートは非公開で頻繁に変わるので、アプリキャッシュかデータベースです。共有の CDN には決して置きません。' }
      ]
    }
  });
})();
