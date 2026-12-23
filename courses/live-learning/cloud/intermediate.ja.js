/* Cloud Computing track — intermediate lessons: scaling policies, managed databases, queues & pub/sub, cost basics.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data next to each lesson (with a check that throws if it
 * drifts), and every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so deep links land on the same picture as live playback.
 * CSS: intermediate.css. Every class and element id is prefixed dcl-m-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'dcl-m-';
  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* short ids → prefixed element ids */
  var q = function (s) { return Array.isArray(s) ? s : String(s).trim().split(/\s+/).map(function (k) { return P + k; }); };
  var t1 = function (x) { return Array.isArray(x) ? x : P + x; };
  var hid = function (id) { return ' id="' + P + id + '"'; };
  var it = function (id, x, y, html, o) { return I(P + id, x, y, html, o); };
  var wr = function (id, d, o) { return wire(P + id, d, o); };
  var sid = function (pre, n, from) { return range(n).map(function (k) { return pre + (k + (from || 0)); }).join(' '); };
  var moral = function (id, text) { return it(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return it(id, x, y, '<b' + hid(id + '-b') + '>' + title + '</b><small' + hid(id + '-s') + '>' + sub + '</small>',
      { w: w, h: h, cls: 'dcl-m-box ' + (cls || 'gray') });
  };
  var kv = function (id, k, v, cls) {
    return '<div class="dcl-m-kv ' + (cls || '') + '"' + hid(id) + '><i>' + k + '</i><b' + hid(id + '-v') + '>' + v + '</b></div>';
  };
  /* the player API, but every id is prefixed */
  var wrap = function (a) {
    var w = {
      show: function (s) { a.show(q(s)); }, hide: function (s) { a.hide(q(s)); },
      add: function (s, c) { a.add(q(s), c); }, rm: function (s, c) { a.rm(q(s), c); },
      css: function (s, p, v) { a.css(q(s), p, v); }, text: function (s, h) { a.text(q(s), h); },
      set: function (s, h) { a.set(q(s), h); }, draw: function (s) { a.draw(q(s)); },
      undraw: function (s) { a.rm(q(s), 'drawn'); },
      flash: function (s, c) { a.flash(q(s), c); },
      spawn: function (id, from) { a.spawn(P + id, t1(from)); },
      send: function (from, to, label, cls) { a.send(t1(from), t1(to), label, cls); },
      later: function (ms, fn) { a.later(ms, fn); },
      tone: function (s, c) { a.rm(q(s), TONES); if (c) a.add(q(s), c); }
    };
    return w;
  };
  var step = function (line, say, fn, wait) {
    var s = { say: say, run: function (a) { fn(wrap(a)); }, wait: wait || 2800 };
    if (line !== null) s.line = line;
    return s;
  };
  var status = function (a, list, t, sub, title) {
    list.split(' ').forEach(function (id) {
      a.tone(id, t);
      if (sub !== undefined && sub !== null) a.set(id + '-s', sub);
      if (title) a.set(id + '-b', title);
    });
  };
  var usd = function (v) { return '$' + Math.round(v).toLocaleString('en-US'); };

  var S = [];

  /* ======================= M1. Scaling policies: datapoints, warm-up, cooldown ======================= */
  var AS = { cap: 100, hi: 70, lo: 30, need: 2, add: 2, warm: 3, cool: 4, start: 4, inNeed: 5 };
  var AS_LOAD = [240, 250, 340, 360, 370, 380, 380, 370, 360, 200, 150, 140];   /* req/s each minute */
  /* one datapoint a minute: CPU = load / (serving x capacity); new instances serve only after warm-up */
  var asSim = function (cool) {
    var launches = [], streak = 0, low = 0, until = -1;
    return AS_LOAD.map(function (load, t) {
      var serving = AS.start, pending = 0;
      launches.forEach(function (r) { if (r <= t) serving += AS.add; else pending += AS.add; });
      var cpu = Math.round(load / (serving * AS.cap) * 100);
      streak = cpu > AS.hi ? streak + 1 : 0;
      low = cpu < AS.lo ? low + 1 : 0;
      var fire = streak >= AS.need, act = fire && t >= until;
      if (act) { launches.push(t + AS.warm); streak = 0; until = t + (cool ? AS.cool : 0); pending += AS.add; }
      return { cpu: cpu, serving: serving, pending: pending, act: act, blocked: fire && !act, low: low };
    });
  };
  var AS_OK = asSim(true), AS_NO = asSim(false);
  var AS_END = AS_OK[AS_OK.length - 1], NO_END = AS_NO[AS_NO.length - 1];
  var NO_ACTS = range(AS_NO.length).filter(function (t) { return AS_NO[t].act; });
  if (AS_OK.map(function (r) { return r.cpu; }).join() !== '60,63,85,90,93,95,63,62,60,33,25,23' || !AS_OK[3].act || !AS_OK[5].blocked ||
    AS_END.serving !== 6 || NO_END.serving !== 8 || AS_NO[8].cpu !== 45 || NO_ACTS.join() !== '3,5' || AS_END.low !== 2) throw new Error('autoscaling: data');

  var asX = function (k) { return 36 + k * 39; };
  var AS_TOP = 92, AS_H = 150;                                   /* bar area: 100% = 150 px */
  var asY = function (p) { return AS_TOP + AS_H - p * AS_H / 100; };
  var asTone = function (c) { return c > AS.hi ? 'red' : c < AS.lo ? 'blue' : 'green'; };
  var asCols = function (a, n) {
    range(n).forEach(function (k) {
      var c = AS_OK[k].cpu;
      a.show('as-c' + k + ' as-v' + k + ' as-t' + k);
      a.css('as-c' + k + 'b', 'height', c + '%');
      a.tone('as-c' + k + ' as-v' + k, asTone(c));
      a.text('as-v' + k, String(c));
    });
  };
  var asRow = function (a, k) { a.rm(sid('as-p', 4), 'dcl-m-on'); if (k !== null) a.add('as-p' + k, 'dcl-m-on'); };
  var asDec = function (a, text, t) { a.show('as-dec'); a.set('as-dt', text); a.tone('as-dec', t); };
  var asChip = function (k, sub, cls) {
    return it('as-i' + k, 20 + k * 64, 316, '<b>i' + (k + 1) + '</b><small' + hid('as-i' + k + '-s') + '>' + sub + '</small>', { w: 60, h: 44, cls: 'dcl-m-chip ' + cls });
  };
  var AS_ROWS = [
    ['スケールアウト', '&gt;' + AS.hi + '% ×' + AS.need + ' → +' + AS.add],
    ['warm-up', (AS.warm * 60) + ' s'],
    ['クールダウン', (AS.cool * 60) + ' s'],
    ['スケールイン', '&lt;' + AS.lo + '% ×' + AS.inNeed + ' → −1']
  ];

  S.push({
    level: 'mid', id: 'autoscaling', title: 'スケーリングポリシー：ウォームアップとクールダウン', pillar: 'コンピューティング', file: 'scaling.yml', lang: 'yaml',
    tag: 'オートスケーリングは<b>数分間</b>のデータに基づいて動きます。十分なデータポイントを待ち、新しいインスタンスに<b>ウォームアップ</b>の時間を与え、<b>クールダウン</b>で一時停止します。',
    code: [
      '# scaling policy for group "web" (generic)',
      'group: web',
      'capacity: {min: 2, max: 10, start: 4}',
      'metric:',
      '  name: avg_cpu_percent  # serving only',
      '  period_s: 60       # 1 datapoint a minute',
      'scale_out:',
      '  when: avg_cpu_percent > 70',
      '  datapoints: 2      # 2 minutes in a row',
      '  add_instances: 2',
      '  cooldown_s: 240    # then wait 4 minutes',
      'instance_warmup_s: 180  # not counted yet',
      'scale_in:',
      '  when: avg_cpu_percent < 30',
      '  datapoints: 5      # slower on purpose',
      '  remove_instances: 1',
      'scheduled:',
      '  - cron: "50 8 * * MON-FRI" # before 9:00',
      '    min: 6',
      '  - cron: "0 19 * * MON-FRI" # evening',
      '    min: 2'
    ].join('\n'),
    html:
      it('as-ch', 20, 44, '<span class="region-l">平均 CPU · 1 分に 1 データポイント</span>', { w: 516, h: 240, cls: 'region' }) +
      it('as-hi', 30, asY(AS.hi), '', { w: 470, cls: 'dcl-m-thr red hidden' }) +
      it('as-hil', 502, asY(AS.hi) - 8, AS.hi + '%', { w: 32, cls: 'dcl-m-thl red hidden' }) +
      it('as-lo', 30, asY(AS.lo), '', { w: 470, cls: 'dcl-m-thr blue hidden' }) +
      it('as-lol', 502, asY(AS.lo) - 8, AS.lo + '%', { w: 32, cls: 'dcl-m-thl blue hidden' }) +
      range(AS_LOAD.length).map(function (k) {
        return it('as-c' + k, asX(k), AS_TOP, '<i' + hid('as-c' + k + 'b') + '></i>', { w: 32, h: AS_H, cls: 'dcl-m-col gray hidden' }) +
          it('as-v' + k, asX(k) - 4, 247, '–', { w: 40, cls: 'dcl-m-v hidden' }) +
          it('as-t' + k, asX(k) - 4, 263, 't' + k, { w: 40, cls: 'dcl-m-tk hidden' });
      }).join('') +
      it('as-dec', 292, 54, '<b' + hid('as-dt') + '>–</b>', { w: 236, cls: 'dcl-m-pill gray hidden' }) +
      it('as-pl', 20, 294, '<b>インスタンス</b> · 処理中 / 起動中', { cls: 'label' }) +
      range(AS.start).map(function (k) { return asChip(k, '稼働中', 'green'); }).join('') +
      asChip(4, '起動中', 'amber hidden') + asChip(5, '起動中', 'amber hidden') +
      asChip(6, '過剰', 'red dcl-m-ghost hidden') + asChip(7, '過剰', 'red dcl-m-ghost hidden') +
      it('as-pol', 556, 44, '<div class="hd">ポリシー · web</div>' + AS_ROWS.map(function (r, k) {
        return '<div class="dcl-m-pr"' + hid('as-p' + k) + '><span>' + r[0] + '</span><b>' + r[1] + '</b></div>';
      }).join(''), { w: 228, cls: 'card gray' }) +
      it('as-no', 556, 214, '<div class="hd">クールダウンなし</div>' +
        kv('as-no0', 'scale-outs', 't' + NO_ACTS.join(' + t')) +
        kv('as-no1', 't8 のインスタンス数', String(AS_NO[8].serving)) +
        kv('as-no2', 't8 の CPU', AS_NO[8].cpu + '%'), { w: 228, cls: 'card red hidden' }) +
      it('as-sc', 556, 214, '<div class="hd">スケジュールスケーリング</div>' +
        kv('as-sc0', '月〜金 08:50', '最小 6') +
        kv('as-sc1', '月〜金 19:00', '最小 2') +
        '<div class="dcl-m-txt">9:00 の混雑前に温めておく</div>', { w: 228, cls: 'card purple hidden' }) +
      moral('as-moral', 'しきい値だけでなく、データポイント・ウォームアップ・クールダウンを調整する'),
    steps: [
      step([1, 2, 3, 4, 5], 'グループは<b>4 台のインスタンス</b>で始まります。毎分 1 つのデータポイントとして、処理中のインスタンスの<b>平均 CPU</b> を記録します。', function (a) {
        a.show('as-hi as-hil as-lo as-lol');
        asCols(a, 2); asRow(a, null);
        asDec(a, 't1 · ' + AS_OK[1].cpu + '% · 対応なし', 'gray');
      }, 2700),
      step([6, 7, 8], '負荷が上がります。t2 は <b>' + AS_OK[2].cpu + '%</b> で、70% を超えています。高い値が 1 分だけでは不十分です。ルールは<b>2 回連続</b>を求めるので、短いスパイクは無視されます。', function (a) {
        asCols(a, 3); asRow(a, 0);
        asDec(a, 't2 · ' + AS_OK[2].cpu + '% · 高い値 1/2', 'amber');
      }, 3000),
      step([8, 9], 't3 は <b>' + AS_OK[3].cpu + '%</b> で、2 回目の高いデータポイントです。ポリシーは<b>インスタンスを 2 台</b>追加し、4 台から 6 台にします。', function (a) {
        asCols(a, 4); asRow(a, 0);
        asDec(a, 't3 · 高い値 2/2 → +2', 'red');
        a.spawn('as-i4', 'as-dec'); a.spawn('as-i5', 'as-dec');
        status(a, 'as-i4', 'amber', '起動中'); status(a, 'as-i5', 'amber', '起動中');
      }, 2900),
      step(11, '新しいインスタンスは起動とウォームアップに<b>3 分</b>かかります。まだトラフィックを受けないため、CPU は高いままです： ' + AS_OK[4].cpu + '%、続いて ' + AS_OK[5].cpu + '%.', function (a) {
        asCols(a, 6); asRow(a, 1);
        asDec(a, 't5 · さらに 2 分間高い値', 'amber');
        a.flash('as-i4 as-i5', 'pulse');
      }, 3000),
      step(10, 'クールダウンがないと、t5 でアラームが<b>再び</b>発火します。追加の 2 台は問題が解決した後に届きます：<b>8 台</b>で CPU は ' + AS_NO[8].cpu + '%.', function (a) {
        asRow(a, 2);
        a.hide('as-sc'); a.show('as-no');
        a.spawn('as-i6', 'as-no'); a.spawn('as-i7', 'as-no');
      }, 3300),
      step(10, '<b>クールダウン</b>（t3 から 4 分間）があると、2 回目のアクションはブロックされます。t6 で新しいインスタンスが処理を始め、CPU は次の値まで下がります：<b>' + AS_OK[6].cpu + '%</b>.', function (a) {
        a.hide('as-no as-i6 as-i7');
        asCols(a, 9); asRow(a, 2);
        asDec(a, 't5 はブロック · t8 ' + AS_OK[8].cpu + '%（6 台）', 'green');
        status(a, 'as-i4', 'green', '稼働中'); status(a, 'as-i5', 'green', '稼働中');
      }, 3300),
      step([12, 13, 14, 15], '負荷が下がります： ' + AS_OK[9].cpu + '%, ' + AS_OK[10].cpu + '%, ' + AS_OK[11].cpu + '%。スケールインには<b>低い値が 5 分</b>続く必要があるため、2 分の時点では待ちます。スケールアウトは速く、スケールインはゆっくり。', function (a) {
        asCols(a, AS_LOAD.length); asRow(a, 3);
        asDec(a, 't11 · 低い値 2/5 · 待機', 'blue');
      }, 3300),
      step([16, 17, 18, 19, 20], '<b>予測</b>できるピークはスケジュールします：08:50 に最小 6 台にすれば、9:00 の混雑前にインスタンスが温まっています。', function (a) {
        asRow(a, null);
        a.hide('as-no'); a.show('as-sc'); a.add('as-sc', 'glow');
      }, 3200),
      step(null, 'スケーリングは数分間のデータに反応します。だから<b>データポイント</b>、<b>ウォームアップ</b>、<b>クールダウン</b>を調整します。', function (a) {
        a.rm('as-sc', 'glow'); a.show('as-moral');
      }, 3400)
    ]
  });

  /* ======================= M2. Managed databases: standby, replicas, backups ======================= */
  var DB = { local: 2, sync: 1, lag: 0.8, readAt: 0.3, detect: 20, promote: 10, ttl: 30, snapH: 3, logMin: 5, keep: 7 };
  var DB_COMMIT = DB.local + DB.sync;
  var DB_FAIL = DB.detect + DB.promote + DB.ttl;
  var DB_TO = 10 * 3600 + 41 * 60 + 59;                        /* restore target 10:41:59, in seconds */
  var DB_SEGS = Math.ceil((DB_TO - DB.snapH * 3600) / (DB.logMin * 60));
  if (DB_COMMIT !== 3 || DB_FAIL !== 60 || DB_SEGS !== 93 || !(DB.readAt < DB.lag)) throw new Error('managed-databases: data');
  var dbX = function (h) { return Math.round(40 + (h - 2) * 72); };   /* 02:00 → x 40, 12:00 → x 760 */
  var DB_BAD = 10 + 42 / 60;

  S.push({
    level: 'mid', id: 'managed-databases', title: 'マネージドデータベース：レプリカとバックアップ', pillar: 'データベース', file: 'database.yml', lang: 'yaml',
    tag: '<b>スタンバイ</b>はゾーン障害を乗り越え、<b>リードレプリカ</b>は読み取りを分散し、ミスを元に戻せるのは<b>バックアップ</b>だけです。',
    code: [
      '# managed database (generic settings)',
      'database: orders-db',
      'engine: postgres-16',
      'size: 4 vCPU / 16 GB',
      'multi_zone:',
      '  standby_zone: zone-b  # sync copy',
      '  failover: automatic   # promote, move DNS',
      'endpoints:',
      '  writer: db-w.internal  # the primary',
      '  reader: db-r.internal  # read replicas',
      'read_replicas:',
      '  - zone: zone-c         # async copy',
      'backups:',
      '  snapshot_window: "03:00-03:30"',
      '  log_upload_min: 5      # transaction logs',
      '  retention_days: 7',
      'maintenance_window: "sun 04:00-04:30"',
      '# point-in-time restore = NEW instance',
      'restore:',
      '  source: orders-db',
      '  to_time: "10:41:59"  # before the DELETE',
      '  new_name: orders-db-restored'
    ].join('\n'),
    html: svg(
      wr('db-aw', 'M 144 154 C 156 154, 154 104, 166 104', { cls: 'dcl-m-w' }) +
      wr('db-wp', 'M 348 104 L 380 104', { cls: 'dcl-m-w' }) +
      wr('db-ps', 'M 554 103 L 598 103', { cls: 'dcl-m-w' }) +
      wr('db-pr', 'M 468 134 L 468 190', { cls: 'dcl-m-w dashed' }) +
      wr('db-ar', 'M 144 176 C 156 176, 154 223, 166 223', { cls: 'dcl-m-w' }) +
      wr('db-rr', 'M 348 223 L 380 223', { cls: 'dcl-m-w' }) +
      wr('db-ws', 'M 348 96 C 380 -20, 640 -20, 686 70', { cls: 'dcl-m-w dcl-m-wnew' })) +
      box('db-app', 20, 132, 124, 64, 'アプリ', '注文 API', 'gray') +
      it('db-ew', 168, 88, '<span><b>writer</b> · <span' + hid('db-ewv') + '>db-w.internal</span></span>', { w: 180, h: 32, cls: 'dcl-m-ep blue hidden' }) +
      it('db-er', 168, 207, '<span><b>reader</b> · db-r.internal</span>', { w: 180, h: 32, cls: 'dcl-m-ep purple hidden' }) +
      it('db-za', 366, 44, '<span class="region-l">zone-a</span>', { w: 204, h: 108, cls: 'region' }) +
      it('db-zb', 586, 44, '<span class="region-l">zone-b</span>', { w: 200, h: 108, cls: 'region hidden' }) +
      it('db-zc', 366, 164, '<span class="region-l">zone-c</span>', { w: 204, h: 108, cls: 'region hidden' }) +
      box('db-pri', 382, 72, 172, 62, 'プライマリ', '読み取り + 書き込み', 'blue') +
      box('db-sb', 600, 72, 172, 62, 'スタンバイ', '同期コピー · 読み取り不可', 'gray hidden') +
      box('db-rp', 382, 192, 172, 62, 'リードレプリカ', '非同期 · 遅延 ' + DB.lag + ' s', 'purple hidden') +
      it('db-cm', 586, 164, '<div class="hd">コミット · ' + DB_COMMIT + ' ms</div>' +
        kv('db-cm0', 'プライマリへの書き込み', DB.local + ' ms') + kv('db-cm1', 'スタンバイの ACK', DB.sync + ' ms') +
        kv('db-cm2', 'リードレプリカ', '後で · 非同期', 'dcl-m-dimr'), { w: 200, cls: 'card blue hidden' }) +
      it('db-fo', 586, 164, '<div class="hd">フェイルオーバー ≈ ' + DB_FAIL + ' s</div>' +
        kv('db-fo0', '検知', DB.detect + ' s') + kv('db-fo1', '昇格', DB.promote + ' s', 'dcl-m-dimr') +
        kv('db-fo2', 'DNS TTL', DB.ttl + ' s', 'dcl-m-dimr'), { w: 200, cls: 'card red hidden' }) +
      it('db-rs', 586, 164, '<div class="hd">ポイントインタイムリストア</div>' +
        kv('db-rs0', '起点', 'スナップショット 03:00') + kv('db-rs1', 'リプレイ', DB_SEGS + ' 個のログセグメント') +
        kv('db-rs2', '復元先', '新しいインスタンス'), { w: 200, cls: 'card green hidden' }) +
      it('db-bk', 20, 302, '<span class="region-l">バックアップ · 保持 ' + DB.keep + ' 日</span>', { w: 766, h: 86, cls: 'region hidden' }) +
      it('db-tl', 40, 362, '', { w: 720, h: 6, cls: 'dcl-m-tl hidden' }) +
      it('db-lg', dbX(DB.snapH), 359, '', { w: dbX(DB_BAD) - dbX(DB.snapH), h: 12, cls: 'dcl-m-logs hidden' }) +
      it('db-m0', dbX(DB.snapH) - 2, 354, '', { w: 4, h: 22, cls: 'dcl-m-mk amber hidden' }) +
      it('db-m1', dbX(DB_BAD) - 2, 354, '', { w: 4, h: 22, cls: 'dcl-m-mk red hidden' }) +
      it('db-snap', dbX(DB.snapH) - 50, 326, '◆ スナップショット 03:00', { w: 150, cls: 'chip amber dcl-m-c hidden' }) +
      it('db-bad', dbX(DB_BAD) - 70, 326, '✗ 10:42 に DELETE', { w: 150, cls: 'chip red dcl-m-c hidden' }) +
      it('db-rst', dbX(DB_BAD) - 262, 326, '↺ 10:41:59 に復元', { w: 180, cls: 'chip green dcl-m-c hidden' }) +
      moral('db-moral', 'フェイルオーバーにはスタンバイ、読み取りにはレプリカ、ミスにはバックアップ'),
    steps: [
      step([0, 1, 2, 3, 7, 8], '<b>マネージドデータベース</b>：エンジンとサイズを選ぶだけで、パッチ適用、バックアップ、フェイルオーバーはプロバイダーが行います。アプリは <b>writer</b> エンドポイントに接続します。', function (a) {
        a.show('db-ew'); a.draw('db-aw db-wp');
        a.send('db-app', 'db-ew', 'SQL', '');
        a.later(700, function () { a.send('db-ew', 'db-pri', 'SQL', ''); });
      }, 2800),
      step([4, 5], 'マルチゾーン：すべてのコミットは zone-b のスタンバイへ<b>同期的に</b>コピーされます。スタンバイが受け取って初めてコミットが返ります： ' + DB.local + ' + ' + DB.sync + ' = <b>' + DB_COMMIT + ' ms</b>。', function (a) {
        a.show('db-zb db-sb db-cm'); a.draw('db-ps');
        status(a, 'db-sb', 'green', '同期済み');
        a.send('db-app', 'db-pri', 'INSERT 1041', '');
        a.later(750, function () { a.send('db-pri', 'db-sb', '1041', ''); });
        a.later(1450, function () { a.send('db-sb', 'db-pri', 'ack', 'ok'); });
        a.later(2100, function () { a.send('db-pri', 'db-app', 'COMMIT', 'ok'); });
      }, 3300),
      step([9, 10, 11], '<b>リードレプリカ</b>は変更を<b>非同期で</b>受け取り、約 ' + DB.lag + ' 秒遅れます。レポートや検索は <b>reader</b> エンドポイント経由でこれを使います。', function (a) {
        a.show('db-zc db-rp db-er'); a.draw('db-pr db-ar db-rr');
        a.rm('db-cm2', 'dcl-m-dimr');
        a.send('db-pri', 'db-rp', '変更', '');
        a.later(800, function () { a.send('db-app', 'db-er', 'レポート', ''); });
        a.later(1450, function () { a.send('db-er', 'db-rp', 'SELECT', ''); });
      }, 3000),
      step([8, 9], '落とし穴：注文 1041 はコミット済みですが、その ' + DB.readAt + ' 秒後にレプリカから読むと<b>何も</b>見つかりません。自分が書いたばかりのデータは <b>writer</b> から読みます。', function (a) {
        status(a, 'db-rp', 'amber', '1041 はまだない');
        a.send('db-er', 'db-rp', 'GET 1041', '');
        a.later(750, function () { a.send('db-rp', 'db-app', '0 行', 'bad'); });
        a.later(1500, function () { a.flash('db-rp', 'shake'); });
      }, 3200),
      step(6, 'zone-a が障害になります。ヘルスチェックが約 <b>' + DB.detect + ' 秒</b>で検知し、それまでは書き込みが失敗します。', function (a) {
        status(a, 'db-rp', 'purple', '非同期 · 遅延 ' + DB.lag + ' s');
        a.add('db-za', 'dcl-m-down'); status(a, 'db-pri', 'red', 'zone-a 停止 ✗');
        a.undraw('db-wp db-ps db-pr');
        a.hide('db-cm'); a.show('db-fo');
        a.send('db-app', 'db-ew', 'SQL', 'bad');
        a.flash('db-pri', 'shake');
      }, 2900),
      step([6, 8], 'スタンバイが<b>昇格</b>し（' + DB.promote + ' 秒）、writer の名前がそちらへ移ります（TTL ' + DB.ttl + ' 秒）。エラーは約 <b>' + DB_FAIL + ' 秒</b>続き、コミット済みのデータは失われません。', function (a) {
        a.rm('db-fo1 db-fo2', 'dcl-m-dimr');
        status(a, 'db-sb', 'blue', '読み取り + 書き込み', '新プライマリ');
        a.text('db-ewv', 'zone-b');
        a.draw('db-ws'); a.add('db-fo', 'glow');
        status(a, 'db-rp', 'purple', '新プライマリに追従');
        a.later(900, function () { a.send('db-app', 'db-ew', '再試行', ''); });
        a.later(1600, function () { a.send('db-ew', 'db-sb', 'SQL', 'ok'); });
      }, 3400),
      step(17, '10:42 の誤った <code>DELETE</code> で orders テーブルが空になります。レプリケーションはこのミスも数ミリ秒で<b>すべての</b>コピーに伝えます。レプリカはバックアップではありません。', function (a) {
        a.rm('db-fo', 'glow');
        a.show('db-bk db-tl db-m1 db-bad');
        status(a, 'db-sb', 'red', 'orders: 0 行');
        status(a, 'db-rp', 'red', 'orders: 0 行');
        a.send('db-sb', 'db-rp', 'DELETE', 'bad');
        a.flash('db-sb db-rp', 'shake');
      }, 3200),
      step([12, 13, 14, 15, 18, 19, 20, 21], 'バックアップが救いです：03:00 の<b>スナップショット</b>から始め、 ' + DB_SEGS + ' 個のログセグメントを <b>10:41:59</b> まで再生します。復元先は<b>新しい</b>インスタンスです。', function (a) {
        a.show('db-snap db-m0 db-lg db-rst');
        a.hide('db-fo'); a.show('db-rs'); a.add('db-rs', 'glow');
      }, 3400),
      step(null, 'フェイルオーバーには<b>スタンバイ</b>、読み取りには<b>レプリカ</b>、ミスには<b>バックアップ</b>。', function (a) {
        a.rm('db-rs', 'glow'); a.show('db-moral');
      }, 3400)
    ]
  });

  /* ======================= M3. Queues & pub/sub ======================= */
  var QU = { burst: 600, batch: 10, rate: 5, w1: 2, w2: 6, vis: 30, tries: 3, outage: 40 };
  var drain = function (n, w) { return n / (w * QU.rate); };
  /* counters after each queue step: [visible, in flight, done] */
  var QS = [
    [QU.burst, 0, 0],
    [QU.burst - QU.w1 * QU.batch, QU.w1 * QU.batch, 0],
    [QU.burst - QU.w1 * QU.batch, 0, QU.w1 * QU.batch]
  ];
  /* both workers take 10 more; worker 1 finishes, worker 2 crashes and its 10 come back */
  QS.push([QS[2][0] - QU.batch, 0, QS[2][2] + QU.batch]);
  QS.push([QS[3][0] - 1, 0, QS[3][2]]);                       /* poison message m7 → dead-letter queue */
  if (drain(QU.burst, QU.w1) !== 60 || drain(QU.burst, QU.w2) !== 20 || QS[3].join() !== '570,0,30' || QS[4][0] !== 569) throw new Error('queues-pubsub: data');
  var quK = function (a, k) {
    a.set('qu-k0', String(QS[k][0])); a.set('qu-k1', String(QS[k][1])); a.set('qu-k2', String(QS[k][2]));
  };
  var quT = function (a, tiles, t) { a.show(tiles); a.tone(tiles, t); };
  var QW = function (k) { return [452 + (k % 2) * 96, 54 + Math.floor(k / 2) * 52]; };
  var SUBS = ['email-q', 'billing-q', 'analytics-q'], SUBX = [420, 540, 660];

  S.push({
    level: 'mid', id: 'queues-pubsub', title: 'キューと Pub/Sub', pillar: 'メッセージング', file: 'worker.py', lang: 'python',
    tag: '<b>キュー</b>はワーカーが空くまで仕事を保持し、ワーカーが落ちたら仕事を戻します。<b>トピック</b>は 1 つのイベントをすべてのサブスクライバーにコピーします。',
    code: [
      '# producer: put the job on the queue',
      'queue.send({"order": 1041})',
      'VISIBILITY_S = 30  # hidden while worked on',
      'MAX_TRIES = 3      # then: dead-letter',
      '',
      'def work(queue, dlq, handle):',
      '    while True:',
      '        batch = queue.receive(max_n=10,',
      '            visibility_s=VISIBILITY_S,',
      '            wait_s=20)  # long poll',
      '        for m in batch:',
      '            if m.receive_count > MAX_TRIES:',
      '                dlq.send(m.body)  # park',
      '                queue.delete(m.receipt)',
      '                continue',
      '            handle(m.body)  # idempotent!',
      '            queue.delete(m.receipt)  # ack',
      '            # crash before delete: retry',
      '',
      '# pub/sub: each subscription gets a copy',
      'topic.publish("order-placed", order)',
      '# subs: email-q, billing-q, analytics-q',
      '# drain = backlog / (workers x rate)',
      '# 600/(2x5) = 60 s · 600/(6x5) = 20 s'
    ].join('\n'),
    html: svg(
      wr('qu-wp', 'M 140 120 L 158 120', { cls: 'dcl-m-w' }) +
      wr('qu-w0', 'M 156 334 L 208 334', { cls: 'dcl-m-w' }) +
      wr('qu-w1', 'M 360 334 L 418 334', { cls: 'dcl-m-w' }) +
      wr('qu-w2', 'M 360 320 C 400 292, 560 292, 594 304', { cls: 'dcl-m-w' }) +
      wr('qu-w3', 'M 360 348 C 400 382, 700 382, 714 364', { cls: 'dcl-m-w' })) +
      box('qu-pr', 20, 92, 120, 56, '注文 API', 'プロデューサー', 'gray') +
      it('qu-q', 160, 50, '<span class="region-l">キュー · ジョブ</span>', { w: 272, h: 152, cls: 'region' }) +
      range(10).map(function (k) { return it('qu-t' + k, 174 + k * 25, 80, '', { w: 20, h: 34, cls: 'dcl-m-tile blue hidden' }); }).join('') +
      it('qu-k', 172, 128, '<div class="dcl-m-kpis">' +
        '<div class="dcl-m-kpi blue"><i>可視</i><b' + hid('qu-k0') + '>0</b></div>' +
        '<div class="dcl-m-kpi amber"><i>処理中</i><b' + hid('qu-k1') + '>0</b></div>' +
        '<div class="dcl-m-kpi green"><i>完了</i><b' + hid('qu-k2') + '>0</b></div></div>', { w: 248 }) +
      range(QU.w2).map(function (k) {
        var p = QW(k);
        return box('qu-w' + k + 'x', p[0], p[1], 88, 44, 'ワーカー ' + (k + 1), '待機中', 'gray' + (k < QU.w1 ? '' : ' hidden'));
      }).join('') +
      box('qu-dl', 646, 54, 140, 56, 'dead-letter', '0 件', 'gray') +
      it('qu-m', 646, 122, '<div class="hd">メッセージ m7</div>' + kv('qu-m0', '試行回数', '0 / ' + QU.tries) +
        '<div class="dcl-m-txt"' + hid('qu-ms') + '>可視</div>', { w: 140, cls: 'card amber hidden' }) +
      it('qu-dr', 160, 214, '<b' + hid('qu-drv') + '>–</b>', { w: 272, cls: 'dcl-m-pill gray hidden' }) +
      it('qu-ps', 20, 276, '<span class="region-l">Pub/Sub · ファンアウト</span>', { w: 766, h: 110, cls: 'region hidden' }) +
      box('qu-pb', 36, 306, 120, 56, 'checkout', 'パブリッシャー', 'gray hidden') +
      box('qu-tp', 210, 306, 150, 56, 'トピック', 'order-placed', 'purple hidden') +
      range(3).map(function (k) { return box('qu-s' + k, SUBX[k], 306, 108, 56, SUBS[k], '待機 0 件', 'blue hidden'); }).join('') +
      moral('qu-moral', 'キューはバーストと障害を吸収し、トピックは 1 つのイベントを配る'),
    steps: [
      step([0, 1], 'API は<b> ' + QU.burst + '</b> 件の請求書ジョブを一度にキューに入れ、すぐに応答を返します。キューはワーカーが空くまでそれらを保持します。', function (a) {
        a.draw('qu-wp');
        quT(a, sid('qu-t', 10), 'blue'); quK(a, 0);
        range(4).forEach(function (i) { a.later(i * 250, function () { a.send('qu-pr', 'qu-q', 'ジョブ', ''); }); });
      }, 2800),
      step([5, 6, 7, 8, 9], '各ワーカーは最大 10 件のメッセージを<b>受信</b>します。メッセージは削除されず、<b>非表示</b>になるだけです（ ' + QU.vis + ' 秒間）。そのため、ほかのワーカーが取ることはありません。', function (a) {
        quT(a, sid('qu-t', 4), 'amber'); quK(a, 1);
        status(a, 'qu-w0x', 'amber', '10 件非表示'); status(a, 'qu-w1x', 'amber', '10 件非表示');
        a.send('qu-q', 'qu-w0x', '×10', ''); a.send('qu-q', 'qu-w1x', '×10', '');
      }, 2900),
      step([15, 16], 'メッセージを処理したら、ワーカーはそれを<b>削除</b>します。これが確認応答（ack）です。完了 ' + QS[2][2] + ' 件、待機 ' + QS[2][0] + ' 件。', function (a) {
        a.hide(sid('qu-t', 4)); quK(a, 2);
        status(a, 'qu-w0x', 'green', '10 件削除'); status(a, 'qu-w1x', 'green', '10 件削除');
        a.send('qu-w0x', 'qu-q', '削除', 'ok'); a.send('qu-w1x', 'qu-q', '削除', 'ok');
      }, 2900),
      step([17, 2], 'ワーカー 2 は 10 件のメッセージを削除する前に<b>クラッシュ</b>します。 ' + QU.vis + ' 秒後にそれらは再び<b>可視</b>になるので、何も失われません。ただし、メッセージが<b>2 回</b>届くことがあります。', function (a) {
        status(a, 'qu-w0x', 'green', '10 件削除');
        status(a, 'qu-w1x', 'red', 'クラッシュ ✗');
        a.flash('qu-w1x', 'shake');
        quT(a, sid('qu-t', 2, 4), 'blue');
        a.later(900, function () { a.send('qu-w1x', 'qu-q', '×10 戻る', 'bad'); });
        a.later(1300, function () { quK(a, 3); a.flash('qu-t4 qu-t5', 'pulse'); });
      }, 3300),
      step([10, 11, 12, 13, 14, 3], 'メッセージ m7 はデータが不正で、<b>毎回</b>失敗します。 ' + QU.tries + ' 回試行すると、作業をいつまでも妨げる代わりに<b>デッドレターキュー</b>へ移されます。', function (a) {
        status(a, 'qu-w1x', 'gray', '再起動済み');
        a.show('qu-m'); a.tone('qu-t6', 'red');
        range(QU.tries).forEach(function (i) {
          a.later(i * 500, function () { a.set('qu-m0-v', (i + 1) + ' / ' + QU.tries); });
        });
        a.later(QU.tries * 500, function () {
          a.hide('qu-t6'); quK(a, 4);
          a.text('qu-ms', 'デッドレターへ移動'); a.tone('qu-m', 'red');
          status(a, 'qu-dl', 'red', '1 件');
          a.send('qu-q', 'qu-dl', 'm7', 'bad');
        });
      }, 3300),
      step([22, 23], 'ジョブ ' + QU.burst + ' 件の処理時間は？ ' + QU.burst + ' ÷ (ワーカー 2 台 × ' + QU.rate + '/s) = <b>' + drain(QU.burst, QU.w1) + ' 秒</b>。ワーカーは<b>キューの深さ</b>でスケールします：6 台なら <b>' + drain(QU.burst, QU.w2) + ' s</b>.', function (a) {
        a.show('qu-dr'); a.tone('qu-dr', 'amber');
        a.set('qu-drv', QU.burst + ' ÷ (2 × ' + QU.rate + '/s) = ' + drain(QU.burst, QU.w1) + ' s');
        a.later(1200, function () {
          range(QU.w2 - QU.w1).forEach(function (j) { var k = QU.w1 + j; a.spawn('qu-w' + k + 'x', 'qu-dr'); status(a, 'qu-w' + k + 'x', 'blue', '処理中'); });
          status(a, 'qu-w0x qu-w1x', 'blue', '処理中');
          a.tone('qu-dr', 'green');
          a.set('qu-drv', QU.burst + ' ÷ (6 × ' + QU.rate + '/s) = ' + drain(QU.burst, QU.w2) + ' s');
        });
      }, 3400),
      step([19, 20, 21], '<b>Pub/Sub</b>：checkout が <code>order-placed</code> イベントを 1 つ発行します。トピックはそれを<b>すべての</b>サブスクリプションにコピーし、各サブスクリプションは専用のキューを持ちます。', function (a) {
        a.show('qu-ps qu-pb qu-tp'); a.show(sid('qu-s', 3)); a.draw('qu-w0 qu-w1 qu-w2 qu-w3');
        a.send('qu-pb', 'qu-tp', '1041', '');
        a.later(750, function () { range(3).forEach(function (k) { a.send('qu-tp', 'qu-s' + k, '1041', ''); }); });
        a.later(1500, function () { status(a, 'qu-s0 qu-s1 qu-s2', 'blue', '待機 1 件'); });
      }, 3200),
      step(21, '分析サービスが 1 時間停止します。そのキューはイベントを保持し（<b>待機' + QU.outage + ' 件</b>）、その間もメールと請求は動き続けます。checkout は何も気づきません。', function (a) {
        status(a, 'qu-s0 qu-s1', 'green', '待機 0 件');
        status(a, 'qu-s2', 'amber', QU.outage + ' 件待ち');
        a.flash('qu-s2', 'pulse');
        range(3).forEach(function (i) {
          a.later(i * 350, function () { a.send('qu-tp', 'qu-s' + i, '', 'dcl-m-dot'); });
        });
      }, 3200),
      step(null, '<b>キュー</b>はバーストやクラッシュを吸収し、<b>トピック</b>は 1 つのイベントを多数の独立したコンシューマーに配信します。', function (a) {
        a.show('qu-moral');
      }, 3400)
    ]
  });

  /* ======================= M4. Cloud cost basics ======================= */
  var H = 730;                                                   /* hours in an average month */
  var CO_KEYS = ['web', 'db', 'storage', 'egress', 'dev'];
  var CO0 = { web: 4 * 0.20 * H, db: 1 * 0.50 * H, storage: 2000 * 0.023, egress: 3000 * 0.09, dev: 2 * 0.20 * H };
  var CO_LEVERS = [                                              /* [row changed, new value] */
    ['web', 4 * 0.10 * H],                                       /* 1. right-size: half-size VMs */
    ['dev', 2 * 0.20 * 260],                                     /* 2. schedule: 12 h x 5 days */
    ['web', 4 * 0.10 * H * (1 - 0.40)],                          /* 3. commit 1 year: 40% off */
    ['storage', 500 * 0.023 + 1500 * 0.004],                     /* 4. cold tier for old files */
    ['egress', 3000 * 0.6 * 0.09]                                /* 5. compress: 40% less data out */
  ];
  var CO = [CO0];
  CO_LEVERS.forEach(function (l) { var b = Object.assign({}, CO[CO.length - 1]); b[l[0]] = l[1]; CO.push(b); });
  var coSum = function (b) { return CO_KEYS.reduce(function (s, k) { return s + b[k]; }, 0); };
  var CO_SAVE = CO_LEVERS.map(function (l, i) { return CO[i][l[0]] - l[1]; });
  var CO_T0 = coSum(CO[0]), CO_T5 = coSum(CO[5]);
  var CO_PCT = Math.round((CO_T0 - CO_T5) / CO_T0 * 100);
  if (Math.round(CO_T0) !== 1557 || Math.round(CO_T5) !== 824 || CO_PCT !== 47 || Math.round(CO_SAVE[2]) !== 117 ||
    Math.round(CO[5].storage) !== 18) throw new Error('cost-basics: data');
  var CO_MAX = 600;
  var coW = function (v) { return (v / CO_MAX * 100).toFixed(1) + '%'; };
  var CO_NAMES = ['1 · web を適正サイズに', '2 · dev をスケジュール運用', '3 · 1 年間のコミット', '4 · コールドストレージ層', '5 · egress を圧縮'];
  var CO_NOTES = [
    'web = VM 4 台 × $0.20/h × 730 h = ' + usd(CO0.web),
    'web = VM 4 台 × $0.10/h × 730 h = ' + usd(CO[1].web),
    'dev = VM 2 台 × $0.20/h × 260 h = ' + usd(CO[2].dev),
    'web = ' + usd(CO[2].web) + ' × (1 − 0.40) = ' + usd(CO[3].web),
    'storage = 500 GB × $0.023 + 1,500 GB × $0.004 = ' + usd(CO[4].storage),
    'egress = 1,800 GB × $0.09 = ' + usd(CO[5].egress),
    '節約額 ' + usd(CO_T0 - CO_T5) + ' / 月 = ' + CO_PCT + '%'
  ];
  /* apply lever k (1..5): bill state CO[k] */
  var coState = function (a, k) {
    CO_KEYS.forEach(function (key, r) {
      a.css('co-r' + r + 'b', 'width', coW(CO[k][key]));
      a.text('co-r' + r + 'v', usd(CO[k][key]));
      a.tone('co-r' + r, CO[k][key] < CO0[key] ? 'green' : 'gray');
    });
    a.rm(sid('co-r', 5), 'glow');
    range(5).forEach(function (j) {
      a[j < k ? 'rm' : 'add']('co-l' + j, 'dcl-m-dimr');
      a[j === k - 1 ? 'add' : 'rm']('co-l' + j, 'dcl-m-on');
    });
    a.text('co-now', usd(coSum(CO[k])));
    a.text('co-pct', Math.round((CO_T0 - coSum(CO[k])) / CO_T0 * 100) + '%');
  };
  var coLever = function (a, k) {
    coState(a, k);
    var r = CO_KEYS.indexOf(CO_LEVERS[k - 1][0]);
    a.add('co-r' + r, 'glow'); a.flash('co-r' + r + 'v co-now', 'changed');
    a.set('co-nt', CO_NOTES[k]);
  };

  S.push({
    level: 'mid', id: 'cost-basics', title: 'クラウドコストの基本', pillar: 'コスト', file: 'bill.py', lang: 'python',
    tag: 'クラウドの請求は<b>単価 × 数量 × 時間</b>です。適正サイズにし、止められるものは止め、安定した基盤分はコミットし、ストレージと外向きデータ転送に注意します。',
    code: [
      '# monthly bill (illustrative prices)',
      'HOURS = 730              # hours a month',
      'bill = {',
      '    "web": 4 * 0.20 * HOURS,  # 4 VMs',
      '    "db": 1 * 0.50 * HOURS,   # managed',
      '    "storage": 2000 * 0.023,  # GB-month',
      '    "egress": 3000 * 0.09,    # GB out',
      '    "dev": 2 * 0.20 * HOURS,  # on 24/7',
      '}',
      'print(round(sum(bill.values())))  # 1557',
      '# 1. right-size: web CPU averages 15%',
      'bill["web"] = 4 * 0.10 * HOURS',
      '# 2. schedule: dev on 12 h x 5 days',
      'bill["dev"] = 2 * 0.20 * 260  # h a month',
      '# 3. commit 1 year: 40% off the base',
      'bill["web"] *= 1 - 0.40',
      '# 4. move old 1,500 GB to a cold tier',
      'bill["storage"] = 500*0.023 + 1500*0.004',
      '# 5. compress: 40% less data out',
      'bill["egress"] = 3000 * 0.6 * 0.09',
      'print(round(sum(bill.values())))  # 824'
    ].join('\n'),
    html:
      it('co-bg', 20, 44, '<span class="region-l">月額請求 · 説明用の価格</span>', { w: 516, h: 336, cls: 'region' }) +
      CO_KEYS.map(function (key, r) {
        return it('co-r' + r, 36, 74 + r * 50, '<b class="dcl-m-rn">' + key + '</b><span class="dcl-m-trk"><i class="dcl-m-gh" style="width:' + coW(CO0[key]) + '"></i>' +
          '<i class="dcl-m-now"' + hid('co-r' + r + 'b') + ' style="width:0%"></i></span><b class="dcl-m-rv"' + hid('co-r' + r + 'v') + '>–</b>',
          { w: 484, h: 40, cls: 'dcl-m-row gray hidden' });
      }).join('') +
      it('co-n', 36, 330, '<span' + hid('co-nt') + '>–</span>', { w: 484, cls: 'dcl-m-note gray hidden' }) +
      it('co-lv', 556, 44, '<div class="hd">節約レバー</div>' + CO_NAMES.map(function (n, j) {
        return '<div class="dcl-m-pr dcl-m-dimr"' + hid('co-l' + j) + '><span>' + n + '</span><b>−' + usd(CO_SAVE[j]) + '</b></div>';
      }).join(''), { w: 228, cls: 'card green' }) +
      it('co-tot', 556, 254, '<div class="hd">月額合計</div>' + kv('co-b4', '適用前', usd(CO_T0)) +
        kv('co-nw', '現在', '<span' + hid('co-now') + '>' + usd(CO_T0) + '</span>') + kv('co-sv', '節約', '<span' + hid('co-pct') + '>0%</span>'),
        { w: 228, cls: 'card blue hidden' }) +
      moral('co-moral', '使った分だけ払う：適正サイズ化、停止、その後にコミット'),
    steps: [
      step([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], '小さなチームの月額請求：<b>' + usd(CO_T0) + '</b>。クラウドの価格の多くは<b>単価 × 数量 × 時間</b>で、1 か月は約 730 時間です。', function (a) {
        a.show(sid('co-r', 5) + ' co-n co-tot');
        coState(a, 0);
        a.set('co-nt', CO_NOTES[0]);
      }, 3000),
      step([3, 4, 7], '大きい行から見ます：web <b>' + usd(CO0.web) + '</b>、db ' + usd(CO0.db) + '、dev ' + usd(CO0.dev) + '。<code>team</code> や <code>env</code> などのタグで、それぞれの持ち主が分かります。', function (a) {
        coState(a, 0);
        a.add('co-r0 co-r1 co-r4', 'glow');
        a.set('co-nt', CO_NOTES[0]);
      }, 3000),
      step([10, 11], 'Web サーバーの平均は <b>CPU 15%</b> なので、半分のサイズの VM で足ります。Web： ' + usd(CO0.web) + ' → <b>' + usd(CO[1].web) + '</b>.', function (a) {
        coLever(a, 1);
      }, 3000),
      step([12, 13], '開発用 VM は 24 時間 365 日動いていましたが、使うのは 12 時間 × 5 日だけです。夜間は止めます：730 → 260 時間、 ' + usd(CO0.dev) + ' → <b>' + usd(CO[2].dev) + '</b>.', function (a) {
        coLever(a, 2);
      }, 3200),
      step([14, 15], 'web の基盤部分は 1 年中動くので、1 年間<b>コミット</b>して 40% 割引にします： ' + usd(CO[2].web) + ' → <b>' + usd(CO[3].web) + '</b>。まず適正サイズにし、それからコミットします。', function (a) {
        coLever(a, 3);
      }, 3200),
      step([16, 17], '古いファイル 1,500 GB はほとんど読まれません。<b>コールド層</b>なら GB あたり $0.023 ではなく $0.004 です：storage ' + usd(CO0.storage) + ' → <b>' + usd(CO[4].storage) + '</b>.', function (a) {
        coLever(a, 4);
      }, 3200),
      step([18, 19], 'インターネットへの<b>外向きデータ転送</b>は GB 単位で課金されます。レスポンスを圧縮すると 40% 減ります： ' + usd(CO0.egress) + ' → <b>' + usd(CO[5].egress) + '</b>.', function (a) {
        coLever(a, 5);
      }, 3000),
      step(20, '新しい合計は月 <b>' + usd(CO_T5) + '</b>。<b>' + CO_PCT + '% 削減</b>です。アプリもユーザーも同じままです。', function (a) {
        coState(a, 5); a.rm(sid('co-l', 5), 'dcl-m-on');
        a.set('co-nt', CO_NOTES[6]); a.tone('co-n', 'green');
        a.add('co-tot', 'glow');
      }, 3200),
      step(null, '<b>使った分</b>だけ払う：適正サイズにし、アイドルなものを止め、それから安定した基盤分をコミットします。', function (a) {
        a.rm('co-tot', 'glow'); a.show('co-moral');
      }, 3400)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'autoscaling': {
      facts: [
        ['データポイント', '連続 N 期間しきい値を超えて初めてアラームが発火する（例：1 分ごとの値で 2 回中 2 回）。短いスパイクを除外できる'],
        ['ウォームアップ', '新しいインスタンスが起動し、コードを読み込み、ヘルスチェックに合格するまでの時間。それまでのメトリクスは数えない'],
        ['クールダウン', 'スケーリングの後に置く待ち時間。次の判断が前回のアクションの効果を見られるようにする'],
        ['ポリシーの種類', '<b>ターゲット追跡</b>（値を維持）、<b>ステップ</b>（超過が大きいほど多く追加）、<b>スケジュール</b>（既知のピーク）、<b>予測</b>（履歴から予測）']
      ],
      pitfalls: [
        '本当のボトルネックが別のところ（データベース接続、キューの深さ、メモリ）にあるのに、CPU でスケーリングすること。',
        '実際の起動時間より短いウォームアップ：まだ役に立てないインスタンスを、グループが追加し続ける。',
        '対称なルール（スケールアウトと同じ速さでスケールイン）：容量が数分ごとに増減を繰り返す（フラッピング）。',
        '最大サイズが小さすぎて実際のピークに耐えられない、または大きすぎて暴走ループから予算を守れないこと。'
      ],
      uses: [
        '毎日トラフィックの波がある Web 層や API 層。',
        'CPU ではなくキューの深さでスケールするワーカー群。',
        '既知のイベント前のスケジュールスケーリング：営業時間、セール、テレビ CM。'
      ],
      interview: [
        { q: 'スパイク時にオートスケーリングが過剰にプロビジョニングすることがあるのはなぜですか？', a: '新しいインスタンスの起動中もメトリクスがしきい値を超え続けるため、ウォームアップやクールダウンがないと評価のたびに容量が追加されます。インスタンスが揃う頃には必要以上になっています。' },
        { q: 'スケールインをスケールアウトより遅くするのはなぜですか？', a: '容量が足りないとユーザーにエラーが出ますが、数分余分な容量はわずかなコストで済みます。ゆっくりスケールインすれば、フラッピングも防げます。' }
      ]
    },
    'managed-databases': {
      facts: [
        ['マネージド', 'ハードウェア、OS とエンジンのパッチ適用、バックアップ、フェイルオーバーはプロバイダーが担当。スキーマ、クエリ、ユーザー、データは自分の責任'],
        ['スタンバイ', '別ゾーンにある同期コピー。多くのエンジンでは読み取り不可。フェイルオーバー時に昇格する（RPO ≈ 0、RTO ≈ 1〜2 分）'],
        ['リードレプリカ', '非同期で読み取り可能なコピー。数秒遅れることがあり、別リージョンに置くこともできる'],
        ['ポイントインタイムリストア', 'スナップショット + トランザクションログを指定した秒まで再生する。必ず新しいインスタンスが作られる']
      ],
      pitfalls: [
        '自分の書き込みをレプリカから読み、ユーザーに古いデータを見せてしまうこと。',
        'アプリでデータベースの IP をキャッシュしたり DNS TTL を長くしたりして、フェイルオーバー後も停止したプライマリを呼び続けること。',
        'レプリカをバックアップ扱いすること：誤った DELETE や DROP はすべてに複製される。',
        'リストアを一度もテストしないこと。所要時間を知るのが本番の初回では遅すぎる。'
      ],
      uses: [
        'データベース専任チームが待機していない Web アプリのリレーショナルデータ。',
        '読み取りの多いレポートをレプリカに移し、プライマリを守る。',
        '本番のスナップショットを複製して、マイグレーションを安全にテストする。'
      ],
      interview: [
        { q: 'スタンバイとリードレプリカの違いは何ですか？', a: 'スタンバイはフェイルオーバー用に保持する同期コピーで、通常は読み取れません。リードレプリカは読み取りをスケールさせるための読み取り可能な非同期コピーで、プライマリより遅れることがあります。' },
        { q: '誤った DELETE からどう復旧しますか？', a: 'ミスの直前の時点を指定して新しいインスタンスにポイントインタイムリストアし、失われた行をコピーして戻すか、アプリを復元したインスタンスに切り替えます。' }
      ]
    },
    'queues-pubsub': {
      facts: [
        ['キュー', 'ポイントツーポイント：各メッセージは、競合する多数のコンシューマーのうち 1 つが処理する'],
        ['可視性タイムアウト', '受信したメッセージは削除されず非表示になる。時間内に削除されなければ再び現れる（at-least-once 配信）'],
        ['デッドレターキュー', '受信の失敗が多すぎたメッセージの行き先。1 つの不良メッセージが残りを止めないようにする'],
        ['トピック', 'パブリッシュ/サブスクライブ：各サブスクリプションが自分用のコピーを受け取る。サブスクライバー同士は互いを知らない']
      ],
      pitfalls: [
        '処理時間より短い可視性タイムアウト：同じメッセージが並行して 2 回処理される。',
        'べき等でないハンドラー（例：カード決済）。メッセージが 2 回届くと誤動作する。',
        '誰もデッドレターキューを見ておらず、失敗した作業が知らないうちに積み上がること。',
        '厳密な順序を前提にすること：FIFO タイプを選ばない限り、多くのキューはおおよその先入れ先出しにすぎない。'
      ],
      uses: [
        'バーストの平準化：サインアップ、アップロード、請求書ジョブ。',
        'サービスを疎結合にし、遅い・壊れたコンシューマーがプロデューサーを壊さないようにする。',
        'イベントのファンアウト：1 つの「注文確定」イベントでメール、請求、分析が動く。'
      ],
      interview: [
        { q: 'at-least-once 配信は、コードにとって何を意味しますか？', a: 'メッセージは複数回届くことがあります（例：削除前にクラッシュした後）。そのためハンドラーはべき等でなければなりません。同じメッセージを 2 回処理しても、1 回処理したのと同じ結果になる必要があります。' },
        { q: 'キューではなくトピックを選ぶのはどんなときですか？', a: '複数の独立したコンシューマーが、それぞれすべてのイベントを必要とするときです。キューは各メッセージを 1 つのコンシューマーに渡し、トピックはすべてのサブスクリプションにコピーします。' }
      ]
    },
    'cost-basics': {
      facts: [
        ['料金の形', 'コンピューティングは時間または秒単位、ストレージは GB 月、リクエストは 100 万件単位、外向きデータ転送は GB 単位'],
        ['オンデマンド', 'コミットメントなし、単価は最も高い'],
        ['コミットメント', '1 年または 3 年のコミットメント（リザーブド / Savings Plans）で、安定した利用の価格を下げる。多くは 30〜60%'],
        ['スポット / プリエンプティブル', '余剰容量を大幅な割引で使えるが、短い予告で回収されることがある。バッチには向くが、データベースには向かない']
      ],
      pitfalls: [
        '適正サイズにする前にコミットし、無駄を何年も固定してしまうこと。',
        '忘れられたリソース：アイドルなディスク、古いスナップショット、未接続の IP、つけっぱなしのテスト環境。',
        'データ転送を無視すること：インターネットやリージョン間への転送は、コンピューティングより速く増えることがある。',
        'タグがなく、どのチームのコストか誰も分からず、誰も対処しないこと。'
      ],
      uses: [
        '毎月のコストレビュー：まず大きい行、次に削減策。',
        'タグに基づく、チームやプロジェクトごとの予算とアラート。',
        '開発環境やテスト環境を夜間と週末に停止するスケジュール。'
      ],
      interview: [
        { q: 'クラウドの請求をどの順番で減らしますか？', a: 'まず無駄（アイドルなリソースや忘れられたリソース）を消し、次に適正サイズにし、本番以外をスケジュール運用し、最後に残った安定した基盤分にだけコミットします。' },
        { q: 'スポット容量が良い選択になるのはどんなときですか？', a: '中断されても再試行できる作業です：バッチジョブ、CI ビルド、レンダリング、キューの背後にあるステートレスなワーカー。単一のデータベースや、短い予告で止められないものには向きません。' }
      ]
    }
  });
})();
