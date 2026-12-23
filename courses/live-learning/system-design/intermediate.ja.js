/* System Design track — Intermediate (builder A): choosing a database, queues & async work, load balancing & health checks.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: intermediate.css + the shared sds-a- pieces in core.css (every class and id prefixed sds-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var node = function (id, x, y, w, h, icon, title, val, tn) {
    return I(id, x, y, '<div class="sds-a-nt"><span class="sds-a-ic">' + icon + '</span><b id="' + id + 'n">' + title + '</b></div>' +
      '<div class="sds-a-nv" id="' + id + 'v">' + val + '</div>', { w: w, h: h, cls: 'sds-a-node ' + tn + ' hidden' });
  };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'sds-a-note amber hidden' }); };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };

  var S = [];

  /* ======================= 4. Choosing a database ======================= */
  /* name, transactions, text search, writes/s, key-only, what it is */
  var DB_W = [
    ['orders', true, false, 300, false, '支払いと在庫を同時に'],
    ['cart', false, false, 2000, true, '買い物客 1 人のカートを get / put'],
    ['catalogue', false, false, 50, false, '商品ごとにフィールドが異なる'],
    ['clicks', false, false, 40000, true, '40,000 イベント/秒、時間で読み取り'],
    ['search', false, true, 100, false, '「赤いランニングシューズ」を探す']
  ];
  var DB_KIND = [
    ['relational', '🗄', 'テーブル · 結合 · トランザクション', 'blue'],
    ['search index', '🔎', '単語 → 一致する文書、ランク付き', 'purple'],
    ['wide-column', '📈', '大量の書き込みストリーム、キー + 時間', 'amber'],
    ['key-value', '🔑', '1 つのキー → 1 つの値、非常に高速', 'green'],
    ['document', '📄', 'JSON 文書、フィールドは異なってよい', 'blue']
  ];
  var DB_LIMIT = 10000;
  var dbChoose = function (w) { return w[1] ? 0 : w[2] ? 1 : w[3] > DB_LIMIT ? 2 : w[4] ? 3 : 4; };
  var DB_PICK = DB_W.map(dbChoose);
  var DB_ORDER = [0, 4, 3, 1, 2];                 /* workloads in the order the rules catch them */
  var DB_DAY1 = DB_W.filter(function (w) { return w[3] <= DB_LIMIT; }).length;
  if (DB_PICK.join() !== '0,3,4,2,1' || DB_ORDER.map(function (k) { return DB_PICK[k]; }).join() !== '0,1,2,3,4' ||
    DB_DAY1 !== 4) throw new Error('choose-db: data');
  var dbY = function (k) { return 12 + k * 62 + 27; };
  var dbWires = ids('sds-a-db-x', DB_W.length), dbFall = ids('sds-a-db-f', DB_W.length);
  /* the first m workloads of DB_ORDER are matched */
  var dbMatch = function (a, m) {
    a.show(ids('sds-a-db-w', DB_W.length)); a.show(ids('sds-a-db-d', DB_KIND.length));
    a.rm(ids('sds-a-db-w', DB_W.length).concat(ids('sds-a-db-d', DB_KIND.length)), 'glow dim');
    DB_W.forEach(function (w, k) {
      var r = DB_ORDER.indexOf(k), on = r < m, j = DB_PICK[k];
      tone(a, 'sds-a-db-w' + k, on ? DB_KIND[j][3] : 'gray');
      if (on) a.draw('sds-a-db-x' + k); else a.rm('sds-a-db-x' + k, 'drawn');
      tone(a, 'sds-a-db-x' + k, on ? DB_KIND[j][3] : '');
      if (r === m - 1) { a.add('sds-a-db-w' + k, 'glow'); a.add('sds-a-db-d' + j, 'glow'); }
    });
    DB_KIND.forEach(function (d, j) {
      var used = DB_ORDER.slice(0, m).some(function (k) { return DB_PICK[k] === j; });
      tone(a, 'sds-a-db-d' + j, used ? d[3] : 'gray');
    });
    a.rm(dbFall, 'drawn');
  };

  S.push({
    level: 'mid', id: 'choose-db', title: 'データベースの選び方', pillar: 'データ', file: 'choose_db.py',
    tag: '最高のデータベースはありません。あるのは<b>アクセスパターン</b>に最も合うものだけです。トランザクション、全文検索、大量の書き込み、それともキーで取得するだけか、を問いましょう。',
    code: [
      '# tx, text search, writes/s, key-only',
      'WORK = {',
      '    "orders": (True, False, 300, False),',
      '    "cart": (False, False, 2_000, True),',
      '    "catalogue": (False, False, 50, False),',
      '    "clicks": (False, False, 40_000, True),',
      '    "search": (False, True, 100, False)}',
      '',
      'def choose(tx, text, writes, by_key):',
      '    if tx:                # money adds up',
      '        return "relational"',
      '    if text:              # words, ranking',
      '        return "search index"',
      '    if writes > 10_000:   # huge stream',
      '        return "wide-column"',
      '    if by_key:            # get/put one key',
      '        return "key-value"',
      '    return "document"     # fields differ',
      '',
      'for name, need in WORK.items():',
      '    print(name, "->", choose(*need))',
      '# orders relational, cart key-value,',
      '# catalogue document, clicks wide-column,',
      '# search search index',
      '# day one: one relational DB covers most'
    ].join('\n'),
    html: svg(DB_W.map(function (w, k) {
      var y1 = dbY(k), y2 = dbY(DB_PICK[k]);
      return wire('sds-a-db-x' + k, 'M320 ' + y1 + ' C390 ' + y1 + ' 390 ' + y2 + ' 456 ' + y2, { cls: 'sds-a-dbw' });
    }).join('') + DB_W.map(function (w, k) {
      var y1 = dbY(k) + 6, y2 = dbY(0) + 10;
      return wire('sds-a-db-f' + k, 'M320 ' + y1 + ' C390 ' + y1 + ' 390 ' + y2 + ' 456 ' + y2, { cls: 'dashed sds-a-dbw green' });
    }).join('')) +
      DB_W.map(function (w, k) {
        return I('sds-a-db-w' + k, 20, 12 + k * 62, '<b class="sds-a-tagn">' + w[0] + '</b><span class="sds-a-wd">' + w[5] + '</span>',
          { w: 300, h: 54, cls: 'sds-a-row gray hidden' });
      }).join('') +
      DB_KIND.map(function (d, j) { return node('sds-a-db-d' + j, 460, 12 + j * 62, 320, 54, d[1], d[0], d[2], 'gray'); }).join('') +
      I('sds-a-db-ops', 340, 316, '🛠 運用するエンジン：<b id="sds-a-db-opsn">5</b>', { cls: 'chip amber hidden' }) +
      noteBox('sds-a-db-note', 20, 352, 760) +
      moral('sds-a-db-moral', 398, 'アクセスパターンでデータベースを選ぶ — まずは 1 つから'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: 'ShopCo は 5 種類のデータを保存します。それぞれ読み書きのされ方が違います。これが<b>アクセスパターン</b>です。', run: function (a) {
        dbMatch(a, 0);
      }, wait: 3000 },
      { line: [8, 9, 10], say: '<b>注文</b>はお金を動かします。支払いと在庫は<b>一緒に変わるか、まったく変わらないか</b>のどちらかでなければなりません。これはトランザクション → <b>リレーショナル</b>データベースです。', run: function (a) {
        dbMatch(a, 1);
        note(a, 'sds-a-db-note', 'blue', 'リレーショナル（SQL）：テーブル、結合、制約、ACID トランザクション。帳尻が合わなければならないものには安全な既定の選択です。');
      }, wait: 3400 },
      { line: [11, 12], say: '<b>検索</b>には単語の一致とランク付けが必要です。<b>検索インデックス</b>は、各単語をそれを含む文書に対応づけます。', run: function (a) {
        dbMatch(a, 2);
        note(a, 'sds-a-db-note', 'purple', '転置インデックスは「<i>red</i> と <i>shoes</i> を含む商品はどれ？」に、タイプミスへの許容とランク付けを含めてミリ秒で答えます。');
      }, wait: 3200 },
      { line: [13, 14], say: '<b>クリック</b>は ' + comma(DB_W[3][3]) + ' 書き込み/秒で届き、上限の ' + comma(DB_LIMIT) + 'を大きく超えます。<b>ワイドカラム</b>ストアは追記を多数のマシンに分散します。', run: function (a) {
        dbMatch(a, 3);
        note(a, 'sds-a-db-note', 'amber', 'ワイドカラムストアや時系列ストアは、キー + 時間範囲で読み取る、追記専用の巨大なストリーム向けに作られています。');
      }, wait: 3200 },
      { line: [15, 16], say: '<b>カート</b>は常に 1 つのキー（買い物客）で読み書きされます。<b>キーバリュー</b>ストアはまさにそれを、非常に高速に行います。', run: function (a) {
        dbMatch(a, 4);
        note(a, 'sds-a-db-note', 'green', 'キーバリュー：<code>get(key)</code> / <code>put(key, value)</code>。結合もキーをまたぐクエリもありません。だから高速なのです。');
      }, wait: 3200 },
      { line: 17, say: '<b>カタログ</b>：靴にはサイズ、ランプには電圧があります。<b>ドキュメント</b>ストアは各商品を 1 つの柔軟な JSON 文書として保存します。', run: function (a) {
        dbMatch(a, 5);
        note(a, 'sds-a-db-note', 'blue', 'ドキュメント：1 レコード = 独自のフィールドを持つ 1 つの JSON 文書。形を変えやすいが、結合は苦手。');
      }, wait: 3200 },
      { line: [19, 20, 21, 22, 23], say: '5 つすべてにルールを当てはめると、5 つのワークロードに 5 つの異なるデータベース。正しいですが、賢明でしょうか？', run: function (a) {
        dbMatch(a, 5);
        a.rm(ids('sds-a-db-w', DB_W.length).concat(ids('sds-a-db-d', DB_KIND.length)), 'glow');
        a.hide('sds-a-db-note');
        a.show('sds-a-db-ops'); a.text('sds-a-db-opsn', String(DB_KIND.length));
      }, wait: 3000 },
      { line: 24, say: 'エンジンはそれぞれ運用、バックアップ、セキュリティ対策、習得が必要です。初日は、リレーショナル DB 1 台（JSON 列とテキストインデックス）でまかなえるのが <b>' + DB_DAY1 + ' / 5</b> 点です。', run: function (a) {
        dbMatch(a, 5);
        a.rm(ids('sds-a-db-w', DB_W.length).concat(ids('sds-a-db-d', DB_KIND.length)), 'glow');
        DB_W.forEach(function (w, k) {
          if (w[3] <= DB_LIMIT && DB_PICK[k] !== 0) { a.rm('sds-a-db-x' + k, 'drawn'); a.draw('sds-a-db-f' + k); }
        });
        [1, 3, 4].forEach(function (j) { a.add('sds-a-db-d' + j, 'dim'); });
        a.show('sds-a-db-ops'); a.set('sds-a-db-opsn', '2');
        note(a, 'sds-a-db-note', 'amber', 'データベースは 1 つから始めます。ワークロードを分けるのは、数値がそれを求めるときだけです。ここで該当するのは ' + comma(DB_W[3][3]) + ' 書き込み/秒のクリックだけです。');
      }, wait: 3800 },
      { line: [8, 24], say: 'データの読み書きのされ方で選び、新しいデータベースは 1 つでは明らかに足りないときだけ追加します。', run: function (a) {
        a.hide('sds-a-db-note');
        a.show('sds-a-db-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Queues & async work ======================= */
  var QA_ARR = [40, 40, 40, 40, 40, 10, 10, 10, 10, 10];
  var QA_RATE = 10, QA_PX = 0.8, QA_CELL = 5;
  var qaSim = function (w) {
    var q = 0, peak = 0, s = [];
    QA_ARR.forEach(function (n) { q = Math.max(0, q + n - w * QA_RATE); peak = Math.max(peak, q); s.push(q); });
    return { s: s, peak: peak, left: q, wait: peak / (w * QA_RATE), empty: s.indexOf(0, QA_ARR.indexOf(10)) };
  };
  var QA = { 2: qaSim(2), 3: qaSim(3), 4: qaSim(4) };
  var QA_AVG = QA_ARR.reduce(function (s, n) { return s + n; }, 0) / QA_ARR.length;
  var QA_BACK = [1, 2, 3].map(function (t) { return Math.pow(2, t); });
  if (QA[2].s.join() !== '20,40,60,80,100,90,80,70,60,50' || QA[2].peak !== 100 || QA[2].left !== 50 || QA[2].wait !== 5 ||
    QA[3].peak !== 50 || QA[3].left !== 0 || QA[3].empty !== 7 || QA[3].wait.toFixed(1) !== '1.7' ||
    QA[4].peak !== 0 || QA_AVG !== 25 || QA_BACK.join() !== '2,4,8') throw new Error('queues-async: data');
  var qaCells = ids('sds-a-qa-c', 100 / QA_CELL);
  var qaWorkers = ids('sds-a-qa-k', 4);
  var QA_TN = { 2: 'red', 3: 'amber', 4: 'green' };
  var qaShowWorkers = function (a, w) {
    qaWorkers.forEach(function (id, k) { if (k < w) a.show(id); else a.hide(id); });
  };
  var qaQueue = function (a, n, tn) {
    a.text('sds-a-qa-qn', String(n));
    var full = Math.ceil(n / QA_CELL);
    qaCells.forEach(function (id, k) { tone(a, id, k < full ? tn : ''); if (k < full) a.add(id, 'sds-a-on'); else a.rm(id, 'sds-a-on'); });
  };
  var qaChart = function (a, w) {
    a.show('sds-a-qa-ch sds-a-qa-st'); a.hide('sds-a-qa-rt');
    var r = w ? QA[w] : null, tn = w ? QA_TN[w] : 'gray';
    QA_ARR.forEach(function (n, k) {
      a.css('sds-a-qa-a' + k, 'height', Math.round(n * QA_PX) + 'px');
      a.css('sds-a-qa-b' + k, 'height', r ? Math.round(r.s[k] * QA_PX) + 'px' : '0px');
      a.text('sds-a-qa-n' + k, r ? String(r.s[k]) : '–');
    });
    tone(a, 'sds-a-qa-ch', tn);
    var cap = w ? w * QA_RATE : 0;
    a.text('sds-a-qa-s0', w ? cap + '/s' : '–');
    a.text('sds-a-qa-s1', QA_AVG + '/s');
    a.text('sds-a-qa-s2', r ? String(r.peak) : '–');
    a.text('sds-a-qa-s3', r ? String(r.left) : '–');
    a.text('sds-a-qa-s4', r ? r.wait.toFixed(1) + ' s' : '–');
    tone(a, 'sds-a-qa-st', tn);
    qaShowWorkers(a, w || 2);
    qaQueue(a, r ? r.peak : 0, tn);
  };
  var qaRetry = function (a, tries) {   /* tries 0..4 shown; 4 = in dead-letter */
    a.hide('sds-a-qa-ch sds-a-qa-st'); a.show('sds-a-qa-rt');
    range(7).forEach(function (k) {
      var id = 'sds-a-qa-t' + k, try_ = Math.floor(k / 2) + 1;
      if (try_ <= tries) { a.show(id); tone(a, id, k % 2 ? 'amber' : 'red'); } else a.hide(id);
    });
    if (tries >= 4) { a.show('sds-a-qa-t8'); tone(a, 'sds-a-qa-t8', 'purple'); } else a.hide('sds-a-qa-t8');
    a.show('sds-a-qa-dl');
  };

  S.push({
    level: 'mid', id: 'queues-async', title: 'キューと非同期処理', pillar: 'メッセージング', file: 'queue.py',
    tag: '遅い処理は<b>キュー</b>に入れ、ワーカーが後で取り出します。キューはバーストを吸収しますが、それはワーカーが<b>平均</b>到着率を上回る場合だけです。失敗にはリトライが必要で、リトライには<b>べき等性</b>が必要です。',
    code: [
      'from collections import deque',
      'ARRIVALS = [40] * 5 + [10] * 5  # jobs/s',
      'RATE = 10               # jobs/s per worker',
      'def simulate(workers):',
      '    q, peak = deque(), 0',
      '    for n in ARRIVALS:',
      '        q.extend(range(n))     # enqueue',
      '        for _ in range(workers * RATE):',
      '            if q: q.popleft()  # do a job',
      '        peak = max(peak, len(q))',
      '    return peak, len(q)',
      'for w in (2, 3, 4):',
      '    print(w, simulate(w))',
      '# 2 (100, 50)  3 (50, 0)  4 (0, 0)',
      'done, dead = set(), []',
      'def handle(job, tries=1):',
      '    if job.id in done:',
      '        return               # duplicate',
      '    try:',
      '        work(job)',
      '        done.add(job.id)     # remember it',
      '    except Exception:',
      '        if tries == 4:',
      '            return dead.append(job)  # DLQ',
      '        later(2 ** tries, job, tries + 1)'
    ].join('\n'),
    html: svg() +
      node('sds-a-qa-web', 20, 26, 160, 64, '🌐', 'Web サーバー', 'すぐに 202 を返す', 'blue') +
      I('sds-a-qa-q', 200, 16, '<div class="hd">キュー · 待機 <b id="sds-a-qa-qn">0</b> 件</div><div class="sds-a-cells">' +
        qaCells.map(function (id) { return '<i id="' + id + '"></i>'; }).join('') + '</div><div class="sds-a-small">1 マス = ' + QA_CELL + ' 件のジョブ</div>',
        { w: 380, cls: 'card gray hidden' }) +
      node('sds-a-qa-dl', 200, 128, 240, 50, '📥', 'デッドレターキュー', '0 件', 'gray') +
      qaWorkers.map(function (id, k) {
        return I(id, 600, 12 + k * 44, '<span class="sds-a-ic">⚙</span><span>ワーカー ' + (k + 1) + ' · ' + QA_RATE + '/s</span>', { w: 180, h: 38, cls: 'sds-a-tile green hidden' });
      }).join('') +
      I('sds-a-qa-ch', 20, 190, '<div class="hd">1 秒あたりのジョブ · <span class="sds-a-lg"><i class="sds-a-la"></i>到着 <i class="sds-a-lb"></i>待機</span></div>' +
        '<div class="sds-a-plot">' + QA_ARR.map(function (n, k) {
          return '<div class="sds-a-col"><i class="sds-a-arr" id="sds-a-qa-a' + k + '"></i><i class="sds-a-bk" id="sds-a-qa-b' + k + '"></i></div>';
        }).join('') + '</div><div class="sds-a-axis">' + QA_ARR.map(function (n, k) { return '<span>s' + (k + 1) + '</span>'; }).join('') + '</div>' +
        '<div class="sds-a-axis sds-a-axn">' + QA_ARR.map(function (n, k) { return '<b id="sds-a-qa-n' + k + '">–</b>'; }).join('') + '</div>',
        { w: 560, cls: 'card gray hidden' }) +
      I('sds-a-qa-st', 600, 190, ['処理能力', '到着（平均）', 'ピーク時の滞留', '終了時の残り', 'ピーク時の待ち時間'].map(function (l, k) {
        return '<div class="sds-a-kv"><i>' + l + '</i><b id="sds-a-qa-s' + k + '">–</b></div>';
      }).join(''), { w: 180, cls: 'card gray hidden' }) +
      I('sds-a-qa-rt', 20, 190, '<div class="hd">失敗し続けるジョブ</div><div class="sds-a-chain">' +
        range(7).map(function (k) {
          var label = k % 2 ? '⏱ 待機 ' + QA_BACK[(k - 1) / 2] + ' s' : '試行 ' + (k / 2 + 1) + ' ✗';
          return '<span class="sds-a-ch hidden" id="sds-a-qa-t' + k + '">' + label + '</span>';
        }).join('') + '<span class="sds-a-ch hidden" id="sds-a-qa-t8">→ デッドレター</span></div>' +
        '<div class="hd sds-a-hd2 hidden" id="sds-a-qa-uh">同じジョブが 2 回届く</div><div class="sds-a-chain">' +
        ['ジョブ 17 → 処理 → done.add(17)', 'ジョブ 17 が再び', '17 は done にある → スキップ ✓'].map(function (t, k) {
          return '<span class="sds-a-ch hidden" id="sds-a-qa-u' + k + '">' + t + '</span>';
        }).join('') + '</div>', { w: 760, cls: 'card gray hidden' }) +
      noteBox('sds-a-qa-note', 20, 352, 760) +
      moral('sds-a-qa-moral', 398, 'キューはバーストをならす — ワーカーは平均を上回ること'),
    steps: [
      { line: [6, 8], say: '写真のリサイズには数秒かかります。Web サーバーは待ちません。<b>ジョブ</b>をキューに入れて、すぐに応答します。<b>ワーカー</b>が後で処理します。', run: function (a) {
        a.show('sds-a-qa-web sds-a-qa-q'); qaShowWorkers(a, 2); qaQueue(a, 0, 'gray');
        a.send('sds-a-qa-web', 'sds-a-qa-q', 'ジョブ');
        a.later(700, function () { a.send('sds-a-qa-q', 'sds-a-qa-k0', 'ジョブ', 'ok'); });
      }, wait: 3200 },
      { line: 1, say: 'トラフィックにはバーストがあります。5 秒間は <b>' + QA_ARR[0] + ' ジョブ/秒</b>、その後は ' + QA_ARR[9] + '/秒。平均は <b>' + QA_AVG + '/s</b>.', run: function (a) {
        qaChart(a, 0);
      }, wait: 3000 },
      { line: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], say: '<b>ワーカー 2 台</b>で ' + (2 * QA_RATE) + ' ジョブ/秒。バーストの間にバックログは最大 <b>' + QA[2].peak + '</b>; ' + QA[2].left + ' 件が最後まで待機したままです。', run: function (a) {
        qaChart(a, 2);
        a.hide('sds-a-qa-note');
      }, wait: 3400 },
      { line: [9, 10, 13], say: 'ジョブはどれだけ待つでしょうか？<b>リトルの法則</b>：バックログ ÷ スループット = ' + QA[2].peak + ' ÷ ' + (2 * QA_RATE) + ' = <b>' + QA[2].wait + ' 秒</b>。さらに悪いことに、 ' + (2 * QA_RATE) + '/秒は平均の ' + QA_AVG + '/秒を下回るので、決して追いつきません。', run: function (a) {
        qaChart(a, 2);
        a.add('sds-a-qa-q', 'shake');
        note(a, 'sds-a-qa-note', 'red', 'ワーカーが<b>平均</b>到着率より遅ければ、キューはどれだけ大きくても永遠に伸び続けます。');
      }, wait: 3800 },
      { line: [11, 12, 13], say: '<b>ワーカー 3 台</b>（' + (3 * QA_RATE) + '/秒、平均を上回る）：バックログのピークは <b>' + QA[3].peak + '</b> 件で、空になるのは ' + (QA[3].empty + 1) + '秒目。ピーク時の待ち時間： ' + QA[3].wait.toFixed(1) + ' s.', run: function (a) {
        a.rm('sds-a-qa-q', 'shake');
        qaChart(a, 3);
        note(a, 'sds-a-qa-note', 'amber', '平均より上、ピークより下：キューが<b>バーストを吸収</b>し、トラフィックが落ち着くと空になります。');
      }, wait: 3400 },
      { line: [11, 12, 13], say: '<b>ワーカー 4 台</b>ならピークに追いつき、バックログはまったく出ません。しかし ' + QA_ARR[9] + '/秒のときはほとんど遊んでいます。通常は平均に合わせて台数を決め、<b>キューの深さ</b>でスケールします。', run: function (a) {
        qaChart(a, 4);
        note(a, 'sds-a-qa-note', 'green', 'キューの長さやジョブの経過時間でワーカーをオートスケールし、最も古いジョブの待ち時間が長すぎるときはアラートを出します。');
      }, wait: 3400 },
      { line: [18, 19, 21, 22, 23, 24], say: '失敗するジョブもあります。苦しんでいるサービスが回復できるよう、<b>待ち時間を伸ばしながら</b>（2、4、8 秒）リトライします。4 回試してもだめなら、人が確認できるよう<b>デッドレターキュー</b>に退避します。', run: function (a) {
        qaShowWorkers(a, 2); qaQueue(a, 0, 'gray');
        qaRetry(a, 4);
        a.hide(ids('sds-a-qa-u', 3).concat(['sds-a-qa-uh']));
        tone(a, 'sds-a-qa-dl', 'purple'); a.set('sds-a-qa-dlv', '1 件 · 手で確認');
        a.send('sds-a-qa-k0', 'sds-a-qa-dl', 'ジョブ 9', 'bad');
        note(a, 'sds-a-qa-note', 'amber', '上限がないと、1 つの悪いジョブ（壊れた写真）が永遠にリトライされ、他のジョブを妨げます。バックオフがないと、リトライが弱ったサービスに殺到します。');
      }, wait: 3800 },
      { line: [14, 15, 16, 17, 20], say: 'キューは<b>少なくとも 1 回</b>届けます。ワーカーが処理を終えた後、「完了」を伝える前にクラッシュすると、ジョブは戻ってきます。完了したジョブの ID を覚えておき、重複は<b>スキップ</b>します。', run: function (a) {
        qaRetry(a, 4);
        tone(a, 'sds-a-qa-dl', 'purple'); a.text('sds-a-qa-dlv', '1 件 · 手で確認');
        a.show(ids('sds-a-qa-u', 3).concat(['sds-a-qa-uh']));
        tone(a, 'sds-a-qa-u0', 'green'); tone(a, 'sds-a-qa-u1', 'amber'); tone(a, 'sds-a-qa-u2', 'green');
        note(a, 'sds-a-qa-note', 'green', '<b>べき等</b> = 2 回実行しても 1 回と同じ効果になること。そうすればリトライや重複は安全です（メールの二重送信も二重請求もなし）。');
      }, wait: 3800 },
      { line: [1, 2, 15], say: 'キューは速いリクエストを遅い処理から切り離します。ワーカーは平均を上回るように用意し、バックオフ付きでリトライし、すべてのジョブをべき等にします。', run: function (a) {
        a.hide('sds-a-qa-note');
        a.show('sds-a-qa-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Load balancing & health checks ======================= */
  var LB_DUR = [9, 1, 1, 9, 1, 1, 9, 1, 1];
  var LB_SV = ['A', 'B', 'C'], LB_TN = ['blue', 'green', 'purple'];
  var lbRun = function (pick) {
    var ends = [[], [], []], who = [];
    LB_DUR.forEach(function (d, t) {
      ends = ends.map(function (e) { return e.filter(function (x) { return x > t; }); });
      var s = pick(t, ends);
      who.push(s); ends[s].push(t + d);
    });
    return { who: who, open: ends.map(function (e) { return e.length; }) };
  };
  var LB_RR = lbRun(function (t) { return t % 3; });
  var LB_LC = lbRun(function (t, ends) {
    var b = 0; ends.forEach(function (e, s) { if (e.length < ends[b].length) b = s; }); return b;
  });
  var LB_EVERY = 5, LB_FAILS = 3, LB_PASSES = 2, LB_CHECKS = [1, 0, 0, 0, 1, 1];
  var LB_H = (function () {
    var up = true, odd = 0, out = [];
    LB_CHECKS.forEach(function (ok) {
      odd = (ok === 1) !== up ? odd + 1 : 0;
      var need = up ? LB_FAILS : LB_PASSES, n = odd;
      if (odd === need) { up = !up; odd = 0; }
      out.push({ ok: ok, up: up, n: n, need: need });
    });
    return out;
  })();
  if (LB_RR.who.join() !== '0,1,2,0,1,2,0,1,2' || LB_RR.open.join() !== '3,0,1' ||
    LB_LC.who.join() !== '0,1,1,1,2,2,2,0,0' || LB_LC.open.join() !== '2,1,1' ||
    LB_H.map(function (h) { return h.up ? 1 : 0; }).join() !== '1,1,1,0,0,1' || LB_FAILS * LB_EVERY !== 15) throw new Error('load-balancing-sd: data');
  var lbReq = ids('sds-a-lb-q', LB_DUR.length), lbSrv = ids('sds-a-lb-s', 3), lbWire = ids('sds-a-lb-w', 3);
  var dots = function (n) { var s = ''; for (var k = 0; k < n; k++) s += '●'; return n ? s + ' ' + n + ' 接続中' : '0 接続中'; };
  var lbAssign = function (a, r, withOpen) {
    lbReq.forEach(function (id, t) {
      a.show(id); tone(a, id, r ? LB_TN[r.who[t]] : 'gray');
      a.text(id + 't', '#' + t + ' ' + LB_DUR[t] + 's' + (r ? '→' + LB_SV[r.who[t]] : ''));
    });
    lbSrv.forEach(function (id, s) {
      a.rm(id, 'dim shake'); tone(a, id, LB_TN[s]);
      if (!r) a.text(id + 'v', '–');
      else if (!withOpen) a.text(id + 'v', '受信 ' + r.who.map(function (w, t) { return w === s ? '#' + t : ''; }).filter(Boolean).join(' '));
      else a.text(id + 'v', dots(r.open[s]) + ' · t=8 時点');
    });
  };
  var lbHealth = function (a, upto) {
    a.show('sds-a-lb-hc');
    LB_H.forEach(function (h, k) {
      var id = 'sds-a-lb-h' + k;
      if (k >= upto) { a.hide(id); return; }
      a.show(id);
      tone(a, id, h.up ? (h.ok ? 'green' : 'amber') : 'red');
      a.text(id + 's', h.ok ? '✓' : '✗');
      a.text(id + 'c', h.n ? (h.ok ? '合格 ' : '不合格 ') + h.n + '/' + h.need : '');
      a.text(id + 'u', h.up ? 'in' : 'OUT');
    });
    var last = LB_H[upto - 1];
    var inB = !last || last.up;
    tone(a, 'sds-a-lb-s1', inB ? 'green' : 'red');
    if (inB) a.rm('sds-a-lb-s1', 'dim'); else a.add('sds-a-lb-s1', 'dim');
    if (inB) a.rm('sds-a-lb-w1', 'sds-a-down'); else a.add('sds-a-lb-w1', 'sds-a-down');
    a.text('sds-a-lb-s1v', inB ? 'ローテーション内' : 'ローテーション外');
  };

  S.push({
    level: 'mid', id: 'load-balancing-sd', title: 'ロードバランシングとヘルスチェック', pillar: 'トラフィック', file: 'balancer.py',
    tag: 'ロードバランサーはリクエストを複数のサーバーに振り分けます。リクエストごとにコストが違うときは<b>どう</b>選ぶかが重要で、どのサーバーにトラフィックを送ってよいかは<b>ヘルスチェック</b>が決めます。',
    code: [
      'DUR = [9, 1, 1] * 3       # secs, 1 req/s',
      'SERVERS = ["A", "B", "C"]',
      'def run(pick):',
      '    ends = {s: [] for s in SERVERS}',
      '    for t, d in enumerate(DUR):',
      '        for e in ends.values():  # drop done',
      '            e[:] = [x for x in e if x > t]',
      '        ends[pick(t, ends)].append(t + d)',
      '    return [len(ends[s]) for s in SERVERS]',
      'def rr(t, ends):             # round-robin',
      '    return SERVERS[t % 3]',
      'def lc(t, ends):             # least-conn',
      '    n = {s: len(e) for s, e in ends.items()}',
      '    return min(SERVERS, key=n.get)',
      'print(run(rr))   # [3, 0, 1] open',
      'print(run(lc))   # [2, 1, 1] open',
      'EVERY, FAILS, PASSES = 5, 3, 2',
      'CHECKS = [1, 0, 0, 0, 1, 1]  # B\'s /health',
      'def track(up=True, odd=0):',
      '    for ok in CHECKS:         # every 5 s',
      '        odd = odd + 1 if ok != up else 0',
      '        if odd == (FAILS if up else PASSES):',
      '            up, odd = not up, 0',
      '        yield up              # in rotation?',
      'print(list(track()))  # T T T F F T'
    ].join('\n'),
    html: svg(lbWire.map(function (id, s) {
      var y = 108 + s * 96;
      return wire(id, 'M200 208 C250 208 250 ' + y + ' 300 ' + y);
    }).join('')) +
      lbReq.map(function (id, t) {
        return I(id, 20 + t * 84, 12, '<span id="' + id + 't">#' + t + ' ' + LB_DUR[t] + 's</span>',
          { w: 78, h: 30, cls: 'sds-a-req gray' + (LB_DUR[t] > 1 ? ' sds-a-slow' : '') + ' hidden' });
      }).join('') +
      node('sds-a-lb-lb', 20, 170, 180, 76, '⚖', 'ロードバランサー', 'round-robin', 'amber') +
      lbSrv.map(function (id, s) { return node(id, 300, 70 + s * 96, 230, 76, '🖥', 'サーバー ' + LB_SV[s], '–', LB_TN[s]); }).join('') +
      I('sds-a-lb-hc', 560, 70, '<div class="hd">B · /health 間隔 ' + LB_EVERY + ' s</div>' + LB_H.map(function (h, k) {
        return '<div class="sds-a-hrow hidden" id="sds-a-lb-h' + k + '"><i>t=' + (k * LB_EVERY) + ' s</i><b id="sds-a-lb-h' + k + 's">–</b>' +
          '<span id="sds-a-lb-h' + k + 'c"></span><em id="sds-a-lb-h' + k + 'u">–</em></div>';
      }).join(''), { w: 220, cls: 'card gray hidden' }) +
      noteBox('sds-a-lb-note', 20, 352, 760) +
      moral('sds-a-lb-moral', 398, '実際の負荷で振り分け、健全性が確認されたサーバーにだけトラフィックを送る'),
    steps: [
      { line: 1, say: 'クライアントに見えるのは 1 つのアドレス、<b>ロードバランサー</b>だけです。その後ろにサーバーが 3 台。リクエストは 1 秒に 1 件届きます。', run: function (a) {
        a.show('sds-a-lb-lb'); a.show(lbSrv); a.draw(lbWire);
        lbAssign(a, null, false);
      }, wait: 3000 },
      { line: [9, 10], say: '<b>ラウンドロビン</b>：A、B、C、A、B、C… 単純で、どのサーバーも同じ<b>数</b>のリクエストを受け取ります。', run: function (a) {
        a.text('sds-a-lb-lbv', 'round-robin');
        lbAssign(a, LB_RR, false);
        a.send('sds-a-lb-lb', 'sds-a-lb-s0', '#0');
      }, wait: 3000 },
      { line: [0, 2, 3, 4, 5, 6, 7, 8, 14], say: 'しかしリクエストはそれぞれ違います。3 件に 1 件は <b>9 秒</b>かかり、ラウンドロビンはそれをすべて A に送ります。t=8 の時点で、A は <b>' + LB_RR.open[0] + '</b> 件の処理中リクエストを抱え、B は ' + LB_RR.open[1] + '.', run: function (a) {
        lbAssign(a, LB_RR, true);
        tone(a, 'sds-a-lb-s0', 'red'); a.add('sds-a-lb-s0', 'shake');
        note(a, 'sds-a-lb-note', 'red', '同じ<b>件数</b>は同じ<b>負荷</b>ではありません。遅いリクエスト、大きなアップロード、ヘビーユーザーが 1 台のサーバーに積み上がることがあります。');
      }, wait: 3600 },
      { line: [11, 12, 13, 15], say: '<b>最小コネクション</b>：処理中のリクエストが最も少ないサーバーに各リクエストを送ります。遅いリクエストが分散されます：<b>' + LB_LC.open.join(' / ') + '</b>.', run: function (a) {
        a.text('sds-a-lb-lbv', 'least connections');
        lbAssign(a, LB_LC, true);
        note(a, 'sds-a-lb-note', 'green', '最小コネクションは実際の負荷に反応します。大規模では「ランダムに 2 台選び、空いているほうを使う」でも、少ない管理コストでほぼ同じ結果が得られます。');
      }, wait: 3600 },
      { line: [16, 17, 19], say: 'サーバーは故障もします。 ' + LB_EVERY + ' 秒ごとに、ロードバランサーは各サーバーの <b>/health</b> を呼び出します。これはサーバー B です。', run: function (a) {
        a.hide('sds-a-lb-note');
        a.text('sds-a-lb-lbv', 'least-conn + /health');
        lbAssign(a, LB_LC, true);
        lbHealth(a, 1);
      }, wait: 3000 },
      { line: [20, 21, 22], say: 'B が ' + LB_FAILS + ' 回連続でチェックに失敗します。そこで初めて<b>ローテーションから外され</b>、新しいリクエストは A と C に送られます。', run: function (a) {
        lbHealth(a, 4);
        a.add('sds-a-lb-s1', 'shake');
      }, wait: 3400 },
      { line: 16, say: 'なぜ ' + LB_FAILS + '回待つのでしょうか？1 回の遅い応答でサーバーを外すべきではないからです（<b>フラッピング</b>）。代償として、最初に最大 ' + LB_FAILS + ' × ' + LB_EVERY + ' = <b>' + (LB_FAILS * LB_EVERY) + ' 秒</b>分のリクエストが失敗します。', run: function (a) {
        a.rm('sds-a-lb-s1', 'shake');
        lbHealth(a, 4);
        note(a, 'sds-a-lb-note', 'amber', '間隔 × しきい値を調整します：検知の速さと誤検知のトレードオフです。別のサーバーへのリトライで、その ' + (LB_FAILS * LB_EVERY) + ' 秒の大部分はユーザーから見えなくなります。');
      }, wait: 3600 },
      { line: [21, 22, 23, 24], say: 'B が回復します。<b>' + LB_PASSES + '</b> 回連続でチェックに合格すると、ローテーションに戻ります。', run: function (a) {
        lbHealth(a, 6);
        note(a, 'sds-a-lb-note', 'green', '良い /health は、サーバーが動くのに必要なもの（データベースに到達できる、ディスクが満杯でない）を確認しつつ、軽く高速に保ちます。');
      }, wait: 3400 },
      { line: [11, 18], say: '実際の負荷で振り分け、健全であることを示し続けるサーバーにだけトラフィックを送ります。', run: function (a) {
        a.hide('sds-a-lb-note');
        a.show('sds-a-lb-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'choose-db': {
      facts: [
        ['リレーショナル', 'テーブル、結合、制約、ACID トランザクション。お金、注文、ユーザーの既定の選択'],
        ['キーバリュー', 'メモリまたはディスク上でキーによる get/put。セッション、カート、キャッシュ、フィーチャーフラグ'],
        ['文書', '独自のフィールドを持つ JSON 文書。カタログ、コンテンツ、ユーザープロフィール'],
        ['ワイドカラム / 時系列', '非常に高い書き込みレートを多数のマシンに分散し、キー + 時間範囲で読み取る。イベント、メトリクス、IoT'],
        ['検索インデックス', '単語から文書への転置インデックス。ランク付けとタイプミス許容つき。商品検索やログ検索'],
        ['ポリグロットパーシステンス', '複数のデータベースをそれぞれ得意な用途に使うこと。強力だが、エンジンごとに運用の手間が増える']
      ],
      pitfalls: [
        'アクセスパターンではなく、流行っているという理由でデータベースを選ぶこと。',
        '帳尻が合わなければならないデータ（支払い、在庫）に、トランザクションのないストアを選ぶこと。',
        'リレーショナルデータベース 1 台で済むのに、初日から 5 つのエンジンを運用すること。',
        'メインのデータベースから検索インデックスへデータがどう届くか（そしてどれだけ古くなりうるか）を忘れること。'
      ],
      uses: [
        'オンラインショップ：注文にはリレーショナル、カートにはキーバリュー、商品には検索インデックス。',
        '分析：クリックやメトリクスのストリームにはワイドカラムストアや時系列ストア。',
        'CMS：フィールドが異なるページにはドキュメントストア。'
      ],
      interview: [
        { q: '新しいプロダクトには SQL と NoSQL のどちらを使いますか？', a: 'アクセスパターンから考えます。ほとんどのプロダクトはリレーショナルデータベースでうまく始められます。トランザクション、柔軟なクエリ、成熟したツールがあるからです。規模や形が明らかに求めるときに、そのワークロードを分離します。' },
        { q: '検索インデックスをメインのデータベースとして使わないのはなぜですか？', a: '検索インデックスは読み取りとランク付けのために作られており、通常は非同期で更新され、トランザクションもありません。信頼できる唯一の情報源はメインのデータベースに置き、そこからインデックスにデータを流します。' },
        { q: 'キーバリューストアが適切な選択になるのはどんなときですか？', a: 'すべての読み書きが既知の 1 つのキーで行われ、大量のアクセスに非常に低いレイテンシが必要なときです。セッション、カート、レート制限のカウンター、キャッシュなどです。' }
      ]
    },

    'queues-async': {
      facts: [
        ['サイト内の関連コンテンツ', 'クラウドトラックではキューと pub/sub をマネージドサービスとして紹介しています。このレッスンでは<b>計算</b>と障害の扱いを学びます'],
        ['非同期処理', 'リクエストはジョブをキューに入れて返るだけ（多くは HTTP 202）。遅い部分はワーカーが後で行う'],
        ['安定性のルール', 'ワーカーの処理能力は平均到着率を上回らなければならない。そうでないとバックログは永遠に伸びる'],
        ['リトルの法則', '待機中の件数 = 到着率 × 待ち時間。したがって待ち時間 ≈ バックログ ÷ スループット'],
        ['バックオフ', '失敗するたびに待ち時間を伸ばす（2、4、8 秒…）。ランダムなジッターを加えるのが理想'],
        ['デッドレターキュー', '何度も失敗したジョブの行き先。人が確認する'],
        ['少なくとも 1 回（at-least-once）', 'ほとんどのキューはジョブを複数回届けることがある。べき等なハンドラーならそれでも安全']
      ],
      pitfalls: [
        '決して成功しないジョブ（「ポイズンメッセージ」）を延々とリトライすること。',
        '即座に、しかも一斉にリトライし、すでに苦しんでいるサービスを叩くこと。',
        'べき等でないジョブ：重複配信でカードに二重請求したり、メールを 2 回送ったりする。',
        'CPU だけを見ること。本当のシグナルはキューの深さと最も古いジョブの経過時間です。'
      ],
      uses: [
        'アップロード後の画像・動画処理。',
        'メール、通知、Webhook の送信。',
        'レガシー API のような遅いシステムの前で、トラフィックの急増をならす。'
      ],
      interview: [
        { q: 'ジョブは平均 25/秒、ピーク 40/秒で届きます。10/秒のワーカーは何台必要ですか？', a: '平均でキューが空になるよう少なくとも 3 台（30/秒）。ピークはキューが吸収します。バースト中の待ち時間を短く保つ必要があるなら、4 台かオートスケーリングを使います。' },
        { q: 'ジョブをべき等にするにはどうしますか？', a: '一意の ID を付け、完了した ID を記録し（またはアップサートや一意制約を使い）、副作用を起こす前に確認します。そうすれば 2 回目の配信では何も起きません。' },
        { q: 'デッドレターキューは何のためにありますか？', a: '何度も失敗したジョブを保持し、メインのキューを妨げないようにして、人が確認、修正、再実行できるようにするためです。' }
      ]
    },

    'load-balancing-sd': {
      facts: [
        ['サイト内の関連コンテンツ', 'クラウドトラックではオートスケーリング付きのマネージドロードバランサーを構築します。このレッスンでは<b>アルゴリズム</b>とヘルスチェックの調整を比較します'],
        ['ラウンドロビン', '順番に次のサーバーへ。件数では公平だが、各リクエストの重さは考慮しない'],
        ['最小接続数', '処理中のリクエストが最も少ないサーバーが選ばれる。遅いリクエストや不均一なサーバーに適応する'],
        ['2 つの選択肢の力（Power of two choices）', 'ランダムに 2 台選び、空いているほうを使う。ほぼ最適で、大規模でも低コスト'],
        ['ヘルスチェック', '定期的なプローブ（例：GET /health）。N 回連続で失敗 → 外す、M 回合格 → 戻す'],
        ['L4 と L7', 'L4 は TCP 接続を振り分け、L7 は HTTP を理解してパス、ヘッダー、Cookie でルーティングできる']
      ],
      pitfalls: [
        'データベースに到達できないときでも、常に OK を返す /health エンドポイント。',
        'すべての依存先を深く確認する /health。1 つの依存先が遅いだけで、全サーバーが一斉に異常と判定されます。',
        'しきい値 1：1 回の遅い応答でサーバーが外され、トラフィックがサーバー間でフラッピングします。',
        'ヘビーユーザーを 1 台のサーバーに固定し、負荷分散を無効にしてしまうスティッキーセッション。'
      ],
      uses: [
        'Web と API のトラフィックをステートレスなサーバーに分散する。',
        'ローリングデプロイ：サーバーをドレインして更新し、ヘルスチェックで復帰させる。',
        'パスによるルーティング：/api はあるプールへ、/images は別のプールへ。'
      ],
      interview: [
        { q: 'ラウンドロビンと最小コネクション、どちらを使いますか？', a: 'リクエストが短く似ているならラウンドロビンで十分です。リクエストのコストがばらつく（アップロード、レポート、ロングポーリング）なら、最小コネクションや Power of two choices で 1 台のサーバーに処理が積み上がるのを防げます。' },
        { q: 'ヘルスチェックが停止したサーバーを検知するのにどれくらいかかりますか？', a: '最大で間隔 × 失敗しきい値です。例えば 5 秒 × 3 = 15 秒。どちらかを下げれば速く検知できますが、誤検知が増えます。' },
        { q: '/health は何を確認すべきですか？', a: 'このサーバーが有用な処理をできること、つまりプロセスが起動していて重要な依存先に到達できることです。高速かつ軽量に保ち、より深い「readiness」チェックを別に設けることもよくあります。' }
      ]
    }
  });
})();
