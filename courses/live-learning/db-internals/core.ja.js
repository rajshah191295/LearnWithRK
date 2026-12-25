/* Database Internals track: Foundations lessons (level 'core'): pages, the buffer pool, B-tree lookups, the write-ahead log.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (reg.paint shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with dbi- (CSS: core.css, shared by all four levels).
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  /* ---------- shared helpers for the whole track (window.DBI, used by the other level files) ---------- */
  var H = window.DBI = window.DBI || {};
  H.TONES = 'gray blue green red amber purple';
  H.tone = function (a, ids, t) { a.rm(ids, H.TONES); if (t) a.add(ids, t); };
  H.comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  H.range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* a registry: every item made through it starts hidden, and paint(a, shown) shows exactly `shown` */
  H.reg = function () {
    var list = [];
    var r = {
      I: function (id, x, y, html, o) {
        o = o || {}; list.push(id);
        return I(id, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      W: function (id, d, o) { o = o || {}; list.push(id); return LL.wire(id, d, { cls: 'drawn hidden ' + (o.cls || ''), marker: o.marker }); },
      note: function (id, x, y, w) { return r.I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'dbi-note' }); },
      moral: function (id, y, text) { return r.I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); },
      paint: function (a, shown) {
        var on = [];
        [].concat(shown).forEach(function (s) { if (s) on = on.concat(Array.isArray(s) ? s : String(s).split(' ')); });
        on = on.filter(Boolean);
        var off = list.filter(function (id) { return on.indexOf(id) < 0; });
        if (off.length) a.hide(off);
        if (on.length) a.show(on);
      },
      ids: list
    };
    return r;
  };
  H.say = function (a, id, t, html) { H.tone(a, id, t); a.text(id + 't', html); };

  var tone = H.tone, comma = H.comma, range = H.range;
  var S = [];

  /* ======================= 1. Pages ======================= */
  var PG_PAGE = 8192, PG_HDR = 24, PG_SLOT = 4, PG_SIZES = [120, 96, 140, 88], PG_ROW = 100, PG_ROWS = 1000000;
  var pgFree = function (sizes) { return PG_PAGE - PG_HDR - PG_SLOT * sizes.length - sizes.reduce(function (s, v) { return s + (v || 0); }, 0); };
  var PG_F = [0, 1, 2, 3, 4].map(function (n) { return pgFree(PG_SIZES.slice(0, n)); });
  var PG_FC = pgFree([120, 0, 140, 88]);
  var PG_PER = Math.floor((PG_PAGE - PG_HDR) / (PG_ROW + PG_SLOT));
  var PG_PAGES = Math.ceil(PG_ROWS / PG_PER);
  var PG_MB = Math.floor(PG_PAGES * PG_PAGE / Math.pow(2, 20));
  if (PG_F.join() !== '8168,8044,7944,7800,7708' || PG_FC !== 7804 || PG_PER !== 78 || PG_PAGES !== 12821 || PG_MB !== 100) throw new Error('pages: data');
  var PG_W = PG_SIZES.map(function (s) { return Math.round(s * 0.75); });          /* 90 72 105 66 */
  var PG_X = [682, 606, 497, 427], PG_XC = [682, 0, 573, 503];                       /* row x before / after compaction */
  PG_X.forEach(function (x, i) { if (i && x !== PG_X[i - 1] - 4 - PG_W[i]) throw new Error('pages: layout'); });
  var PG_SX = function (i) { return 104 + i * 46; };
  var pg = H.reg();
  var pgCurve = function (i, x) { var sx = PG_SX(i) + 21, rx = x + PG_W[i] / 2; return 'M ' + sx + ' 213 C ' + sx + ' 252, ' + rx + ' 252, ' + rx + ' 213'; };
  var pgFile = range(6).map(function (i) { return 'dbi-pg-f' + i; });
  var pgFreeBox = function (a, n, comp) {
    var left = n ? (comp ? PG_XC[3] : PG_X[n - 1]) : 772;
    var x0 = 104 + n * 46 + 2;
    a.move('dbi-pg-free', x0, 132);
    a.css('dbi-pg-free', 'width', (left - 4 - x0) + 'px');
  };
  /* st: n rows, del, comp, tid */
  var pgPaint = function (a, st, extra) {
    var on = ['dbi-pg-fl'].concat(pgFile);
    if (st.page) on.push('dbi-pg-box', 'dbi-pg-pl', 'dbi-pg-hdr', 'dbi-pg-free');
    for (var i = 0; i < (st.n || 0); i++) {
      if (st.comp && i === 1) { on.push('dbi-pg-s1'); continue; }
      on.push('dbi-pg-s' + i, 'dbi-pg-r' + i);
      on.push(st.comp && i > 1 ? 'dbi-pg-v' + i : 'dbi-pg-w' + i);
      if (st.del && i === 1) on.pop();
    }
    pg.paint(a, on.concat(extra || []));
    tone(a, pgFile, 'gray'); a.rm(pgFile, 'glow');
    if (st.page) { tone(a, 'dbi-pg-f3', 'blue'); a.add('dbi-pg-f3', 'glow'); }
    a.rm('dbi-pg-s1 dbi-pg-r1', 'dbi-dead'); tone(a, 'dbi-pg-s1 dbi-pg-r1', 'blue');
    if (st.del || st.comp) { a.add('dbi-pg-s1', 'dbi-dead'); tone(a, 'dbi-pg-s1', 'red'); }
    if (st.del) { a.add('dbi-pg-r1', 'dbi-dead'); tone(a, 'dbi-pg-r1', 'red'); }
    [2, 3].forEach(function (i) { a.move('dbi-pg-r' + i, st.comp ? PG_XC[i] : PG_X[i], 132); });
    a.rm('dbi-pg-s3 dbi-pg-r3', 'glow');
    if (st.tid) a.add('dbi-pg-s3 dbi-pg-r3', 'glow');
    var n = st.n || 0, f = st.comp ? PG_FC : PG_F[n];
    pgFreeBox(a, n, st.comp);
    a.text('dbi-pg-freet', 'free <b>' + comma(f) + '</b> B');
  };

  S.push({
    level: 'core', id: 'pages', title: 'ページ: 行はディスクにどう置かれるか', pillar: 'ストレージ', file: 'page.py',
    tag: 'テーブルは固定サイズの<b>ページ</b>の集まりのファイルです。ページの中では<b>スロット</b>が行を指すので、<b>行 ID</b> を変えずに行を動かせます。',
    code: [
      'PAGE, HDR, SLOT = 8192, 24, 4   # bytes',
      'slots, rows = [], []            # one page',
      'def free():',
      '    data = sum(len(r) for r in rows if r)',
      '    return PAGE - HDR - SLOT*len(slots) - data',
      'def insert(row):',
      '    rows.append(row)            # from the end',
      '    slots.append(len(rows) - 1) # slot -> row',
      '    return (3, len(slots) - 1)  # (page, slot)',
      'for size in (120, 96, 140, 88):',
      '    tid = insert(b"x" * size)',
      'print(free())                   # 7708',
      'print(tid)                      # (3, 3)',
      'rows[1] = None                  # delete row 1',
      'print(free())                   # 7804',
      'per_page = (PAGE - HDR) // (100 + SLOT)',
      'print(per_page)                 # 78',
      'pages = -(-1_000_000 // per_page)',
      'print(pages, pages * PAGE >> 20)  # 12821 100'
    ].join('\n'),
    html: svg(
      range(4).map(function (i) { return pg.W('dbi-pg-w' + i, pgCurve(i, PG_X[i]), { cls: 'dbi-ptr' }); }).join('') +
      [2, 3].map(function (i) { return pg.W('dbi-pg-v' + i, pgCurve(i, PG_XC[i]), { cls: 'dbi-ptr' }); }).join('')) +
      pg.I('dbi-pg-fl', 20, 10, 'orders テーブルのファイル · <b>8 KB</b> ページ', { cls: 'dbi-lbl' }) +
      pgFile.map(function (id, i) { return pg.I(id, 20 + i * 74, 32, '<b>page ' + i + '</b><small>8 KB</small>', { w: 66, h: 44, cls: 'dbi-cell gray' }); }).join('') +
      pg.I('dbi-pg-pl', 20, 98, 'ページ 3 · <b>8,192</b> バイト', { cls: 'dbi-lbl' }) +
      pg.I('dbi-pg-box', 20, 122, '', { w: 760, h: 100, cls: 'dbi-reg dbi-solid blue' }) +
      pg.I('dbi-pg-hdr', 28, 132, '<b>ヘッダー</b><small>24 B</small>', { w: 70, h: 80, cls: 'dbi-cell purple' }) +
      range(4).map(function (i) {
        return pg.I('dbi-pg-s' + i, PG_SX(i), 132, '<span>slot ' + i + '</span><small>4 B</small>', { w: 42, h: 80, cls: 'dbi-cell blue' }) +
          pg.I('dbi-pg-r' + i, PG_X[i], 132, '<span>row ' + i + '</span><small>' + PG_SIZES[i] + ' B</small>', { w: PG_W[i], h: 80, cls: 'dbi-cell blue' });
      }).join('') +
      pg.I('dbi-pg-free', 106, 132, '<span id="dbi-pg-freet"></span>', { w: 200, h: 80, cls: 'dbi-cell dbi-free' }) +
      pg.I('dbi-pg-tid', 20, 268, '<div class="hd">行 ID = (3, 3)</div><div class="dbi-kv"><i>ページ</i><b>3</b></div><div class="dbi-kv"><i>スロット</i><b>3</b></div>', { w: 340, cls: 'card green' }) +
      pg.I('dbi-pg-calc', 20, 262, '<div class="hd">何ページ必要？</div>' +
        '<div class="dbi-kv"><i>行 + スロット</i><b>100 + 4 B</b></div>' +
        '<div class="dbi-kv"><i>rows per page</i><b>' + PG_PER + '</b></div>' +
        '<div class="dbi-kv"><i>' + comma(PG_ROWS) + ' rows</i><b>' + comma(PG_PAGES) + ' pages</b></div>' +
        '<div class="dbi-kv"><i>ディスク上のサイズ</i><b>≈ ' + PG_MB + ' MB</b></div>', { w: 340, cls: 'card amber' }) +
      pg.note('dbi-pg-n', 390, 266, 390) +
      pg.moral('dbi-pg-moral', 400, 'ページはディスク処理の単位: 読むページが少ないほどクエリは速い'),
    steps: [
      { line: 0, say: 'テーブルは固定サイズの<b>ページ</b>に区切られたファイルに入っています。ここでは 1 ページ 8 KB で、PostgreSQL の既定値です（MySQL InnoDB は 16 KB）。ディスクは常に<b>ページ単位</b>で読み書きします。', run: function (a) {
        pgPaint(a, {});
      }, wait: 3600 },
      { line: [0, 1], say: 'ページ 3 を拡大します。先頭に小さな<b>ヘッダー</b>（24 バイト）があり、残りはすべて空き領域です: <b>' + comma(PG_F[0]) + ' バイト</b>。', run: function (a) {
        pgPaint(a, { page: true, n: 0 }, 'dbi-pg-n');
        H.say(a, 'dbi-pg-n', 'blue', 'ヘッダーには、空き領域の開始位置と終了位置など、ページ自体の情報が入っています。');
      }, wait: 3400 },
      { line: [5, 6, 7, 8], say: '120 バイトの行を挿入します。行データはページの<b>末尾</b>に置かれ、先頭の 4 バイトの<b>スロット</b>がそれを指します。', run: function (a) {
        pgPaint(a, { page: true, n: 1 }, 'dbi-pg-n');
        H.say(a, 'dbi-pg-n', 'blue', '空き領域: ' + comma(PG_F[0]) + ' − 4 − 120 = <b>' + comma(PG_F[1]) + ' B</b>.');
      }, wait: 3400 },
      { line: [9, 10, 11], say: 'さらに 3 行。スロットは前から、行は後ろから増え、真ん中の空き領域は <b>' + comma(PG_F[4]) + ' バイト</b>。', run: function (a) {
        pgPaint(a, { page: true, n: 4 }, 'dbi-pg-n');
        H.say(a, 'dbi-pg-n', 'blue', 'この配置を<b>スロット付きページ</b>と呼びます。行のサイズはばらばらでもよく、両端がぶつかるとページは満杯です。');
      }, wait: 3600 },
      { line: [8, 12], say: '行は<b>行 ID</b> で見つけます: (ページ 3, スロット 3)。インデックスはバイト位置ではなくこの組を保存するので、行はページ内で動けます。', run: function (a) {
        pgPaint(a, { page: true, n: 4, tid: true }, 'dbi-pg-tid dbi-pg-n');
        H.say(a, 'dbi-pg-n', 'green', 'PostgreSQL ではこれを <b>ctid</b> と呼びます。他のエンジンにも別の名前がありますが、考え方は同じでページ番号 + スロット番号です。');
      }, wait: 3600 },
      { line: 13, say: '行 1 を削除します。スロットは<b>無効</b>の印が付き、その 96 バイトは行領域の真ん中の穴になります。', run: function (a) {
        pgPaint(a, { page: true, n: 4, del: true }, 'dbi-pg-n');
        H.say(a, 'dbi-pg-n', 'red', 'この穴はまだ使えません。空き領域は一続きで <b>' + comma(PG_F[4]) + ' B</b> のままで、それとは別に 96 バイトの隙間があります。');
      }, wait: 3400 },
      { line: 14, say: 'その後ページは<b>コンパクション</b>されます。行が詰められ、穴は空き領域に加わります（<b>' + comma(PG_FC) + ' バイト</b>）。スロット 2 と 3 の番号は変わらないので、行 ID はそのまま使えます。', run: function (a) {
        pgPaint(a, { page: true, n: 4, comp: true }, 'dbi-pg-n');
        H.say(a, 'dbi-pg-n', 'green', '変わるのはスロットが指す位置だけ。ページの外は何も知る必要がありません。');
      }, wait: 3800 },
      { line: [15, 16, 17, 18], say: 'テーブルの大きさは？ 100 バイトの行なら 1 ページに <b>' + PG_PER + '</b> 行入るので、100 万行には <b>' + comma(PG_PAGES) + ' ページ</b>、約 ' + PG_MB + ' MB が必要です。', run: function (a) {
        pgPaint(a, { page: true, n: 4, comp: true }, 'dbi-pg-calc dbi-pg-n');
        H.say(a, 'dbi-pg-n', 'amber', '(8,192 − 24) ÷ (100 + 4) = 78.5 を切り捨てて <b>78</b>。テーブル全体を読むクエリは ' + comma(PG_PAGES) + ' ページすべてを読みます。');
      }, wait: 3800 },
      { line: 18, say: 'つまりクエリのコストは、主に<b>何ページに触れるか</b>で決まります。このトラックの残りは、触れるページを減らす話です。', run: function (a) {
        pgPaint(a, { page: true, n: 4, comp: true }, 'dbi-pg-calc dbi-pg-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Buffer pool ======================= */
  var BP_REQ = [[7, 0], [3, 1], [7, 0], [9, 0], [7, 0], [4, 0], [3, 0], [7, 0]];
  var BP_FR = 3, BP_HIT = 1, BP_MISS = 100;
  /* simulate: frames keep their slot; order = least recently used first */
  var BP_ST = (function () {
    var frames = [null, null, null], order = [], h = 0, m = 0, w = 0, c = 0, out = [];
    BP_REQ.forEach(function (r) {
      var p = r[0], ev = { hit: false, evict: null, flush: false, frame: -1 };
      var f = -1;
      frames.forEach(function (fr, k) { if (fr && fr.p === p) f = k; });
      if (f >= 0) { h++; c += BP_HIT; ev.hit = true; order.splice(order.indexOf(f), 1); order.push(f); }
      else {
        m++; c += BP_MISS;
        f = frames.indexOf(null);
        if (f < 0) {
          f = order.shift(); ev.evict = frames[f].p;
          if (frames[f].d) { w++; c += BP_MISS; ev.flush = true; }
        }
        frames[f] = { p: p, d: false }; order.push(f);
      }
      frames[f].d = frames[f].d || !!r[1];
      ev.frame = f;
      out.push({ frames: frames.map(function (x) { return x && { p: x.p, d: x.d }; }), order: order.slice(), h: h, m: m, w: w, c: c, ev: ev });
    });
    return out;
  })();
  var BP_END = BP_ST[BP_ST.length - 1];
  if (BP_END.h !== 3 || BP_END.m !== 5 || BP_END.w !== 1 || BP_END.c !== 603 || BP_ST[5].ev.evict !== 3 || !BP_ST[5].ev.flush ||
    BP_ST[6].ev.evict !== 9 || BP_ST[6].ev.flush) throw new Error('buffer-pool: data');
  var BP_DISK = [3, 4, 7, 9];
  var bp = H.reg();
  var bpReq = range(8).map(function (i) { return 'dbi-bp-q' + i; });
  var bpFr = range(3).map(function (i) { return 'dbi-bp-f' + i; });
  var bpDisk = BP_DISK.map(function (p) { return 'dbi-bp-d' + p; });
  var bpBase = ['dbi-bp-ql', 'dbi-bp-pool', 'dbi-bp-pl', 'dbi-bp-disk', 'dbi-bp-dl', 'dbi-bp-st', 'dbi-bp-n'].concat(bpReq, bpFr, bpDisk);
  /* paint state after request k (k = -1: empty pool) */
  var bpPaint = function (a, k, extra) {
    bp.paint(a, bpBase.concat(extra || []));
    var st = k >= 0 ? BP_ST[k] : { frames: [null, null, null], order: [], h: 0, m: 0, w: 0, c: 0 };
    bpReq.forEach(function (id, i) {
      a.rm(id, 'glow dim');
      if (i > k) { tone(a, id, 'gray'); return; }
      tone(a, id, BP_ST[i].ev.hit ? 'green' : 'red');
      if (i === k) a.add(id, 'glow'); else a.add(id, 'dim');
    });
    st.frames.forEach(function (fr, f) {
      var id = 'dbi-bp-f' + f, pos = st.order.indexOf(f);
      a.text(id + 'p', fr ? 'p' + fr.p : '—');
      a.text(id + 'd', fr && fr.d ? '<span class="dbi-badge amber">dirty</span>' : '');
      a.text(id + 'o', !fr ? 'empty' : pos === 0 && st.order.length > 1 ? 'oldest use' : pos === st.order.length - 1 ? 'newest use' : 'middle');
      tone(a, id, !fr ? 'gray' : k >= 0 && st.ev.frame === f ? (st.ev.hit ? 'green' : 'red') : 'blue');
      a.rm(id, 'glow');
      if (k >= 0 && st.ev.frame === f) a.add(id, 'glow');
    });
    tone(a, bpDisk, 'gray');
    a.text('dbi-bp-h', String(st.h)); a.text('dbi-bp-m', String(st.m)); a.text('dbi-bp-w', String(st.w)); a.text('dbi-bp-c', String(st.c));
  };
  var bpMove = function (a, k) {
    var ev = BP_ST[k].ev, p = BP_REQ[k][0];
    if (ev.flush) { a.send('dbi-bp-f' + ev.frame, 'dbi-bp-d' + ev.evict, 'p' + ev.evict); tone(a, 'dbi-bp-d' + ev.evict, 'amber'); }
    if (!ev.hit) { a.later(ev.flush ? 700 : 0, function () { a.send('dbi-bp-d' + p, 'dbi-bp-f' + ev.frame, 'p' + p); }); tone(a, 'dbi-bp-d' + p, 'red'); }
    a.flash('dbi-bp-f' + ev.frame);
  };
  var bpStep = function (k, line, say, tn, note, wait) {
    return { line: line, say: say, run: function (a) { bpPaint(a, k); bpMove(a, k); H.say(a, 'dbi-bp-n', tn, note); }, wait: wait || 3400 };
  };

  S.push({
    level: 'core', id: 'buffer-pool', title: 'バッファプール: ディスクの手前のメモリ', pillar: 'ストレージ', file: 'buffer_pool.py',
    tag: 'ディスクからページを読むのは遅いので、データベースは最近使ったページをメモリ上の<b>バッファプール</b>に置いておきます。いっぱいになると、<b>最も長く使われていない</b>ページが出ていきます。',
    code: [
      'from collections import OrderedDict',
      'FRAMES, HIT, MISS = 3, 1, 100  # example costs',
      'pool = OrderedDict()  # page -> dirty?',
      'hits = misses = writes = cost = 0',
      'def get(page, write=False):',
      '    global hits, misses, writes, cost',
      '    if page in pool:',
      '        hits += 1; cost += HIT',
      '        pool.move_to_end(page)  # newest use',
      '    else:',
      '        misses += 1; cost += MISS',
      '        if len(pool) == FRAMES:',
      '            _, dirty = pool.popitem(last=False)',
      '            if dirty:',
      '                writes += 1; cost += MISS',
      '        pool[page] = False',
      '    pool[page] = pool[page] or write',
      'REQ = [7, 3, 7, 9, 7, 4, 3, 7]',
      'for i, page in enumerate(REQ):',
      '    get(page, write=(i == 1))  # UPDATE p3',
      'print(hits, misses, writes, cost)  # 3 5 1 603'
    ].join('\n'),
    html: svg() +
      bp.I('dbi-bp-ql', 20, 8, 'クエリからの要求（順番どおり）', { cls: 'dbi-lbl' }) +
      BP_REQ.map(function (r, i) { return bp.I('dbi-bp-q' + i, 20 + i * 70, 28, '<b>' + (r[1] ? 'write' : 'read') + '</b><span>p' + r[0] + '</span>', { w: 62, h: 44, cls: 'dbi-cell gray' }); }).join('') +
      bp.I('dbi-bp-pool', 20, 90, '', { w: 476, h: 160, cls: 'dbi-reg dbi-solid blue' }) +
      bp.I('dbi-bp-pl', 34, 98, 'バッファプール · メモリ · <b>3 フレーム</b>', { cls: 'dbi-lbl' }) +
      range(3).map(function (f) {
        return bp.I('dbi-bp-f' + f, 34 + f * 152, 124, '<small>frame ' + f + '</small><span class="dbi-pgno" id="dbi-bp-f' + f + 'p">—</span>' +
          '<span id="dbi-bp-f' + f + 'd"></span><small id="dbi-bp-f' + f + 'o">空き</small>', { w: 140, h: 112, cls: 'dbi-cell dbi-frame gray' });
      }).join('') +
      bp.I('dbi-bp-disk', 516, 90, '', { w: 264, h: 160, cls: 'dbi-reg' }) +
      bp.I('dbi-bp-dl', 530, 98, 'ディスク · <b>遅い</b>', { cls: 'dbi-lbl' }) +
      BP_DISK.map(function (p, j) { return bp.I('dbi-bp-d' + p, 532 + (j % 2) * 122, 124 + Math.floor(j / 2) * 60, '<b>page ' + p + '</b>', { w: 110, h: 48, cls: 'dbi-cell gray' }); }).join('') +
      bp.I('dbi-bp-st', 20, 266, '<div class="hd">counters</div>' +
        '<div class="dbi-kv"><i>ヒット · 1 回 1</i><b id="dbi-bp-h">0</b></div>' +
        '<div class="dbi-kv"><i>ミス · 1 回 100</i><b id="dbi-bp-m">0</b></div>' +
        '<div class="dbi-kv"><i>書き戻し · 100</i><b id="dbi-bp-w">0</b></div>' +
        '<div class="dbi-kv"><i>合計コスト</i><b id="dbi-bp-c">0</b></div>', { w: 340, cls: 'card blue' }) +
      bp.note('dbi-bp-n', 380, 266, 400) +
      bp.moral('dbi-bp-moral', 400, 'メモリがディスクを隠す: よいバッファプールは読み取りのほとんどをヒットに変える'),
    steps: [
      { line: [1, 2, 3], say: 'データベースはディスク上で直接作業しません。ページをメモリ上の<b>フレーム</b>、つまり<b>バッファプール</b>にコピーします。ここでは 3 フレームですが、実際は何千もあります。', run: function (a) {
        bpPaint(a, -1);
        H.say(a, 'dbi-bp-n', 'blue', '例のコスト: メモリにあるページは <b>1</b>、ディスクから読むページは <b>100</b>。実際のディスクはメモリより 1,000 倍遅いこともよくあります。');
      }, wait: 3800 },
      bpStep(0, [6, 9, 10, 15], 'クエリがページ 7 を要求します。メモリにはありません: <b>ミス</b>です。ページはディスクから空きフレームに読み込まれます。', 'red',
        'ミス: コスト <b>100</b>。フレーム 0 にページ 7 が入りました。'),
      bpStep(1, [9, 10, 15, 16], 'UPDATE がページ 3 を必要とします: またミス。行は<b>メモリ上で</b>変更されるので、フレームは<b>ダーティ</b>（ディスク上のコピーより新しい）になります。', 'amber',
        'ダーティページは、そのフレームが再利用される前にいずれディスクへ書き戻す必要があります。'),
      bpStep(2, [6, 7, 8], 'もう一度ページ 7。今度はメモリにあります: <b>ヒット</b>、コスト 1。最も最近使われたページになります。', 'green',
        'ヒット: ディスク処理はゼロ。よく使うページがメモリにあるからデータベースは速いのです。'),
      bpStep(3, [9, 10, 15], 'ページ 9: ミスで、最後の空きフレームを使います。これでプールは満杯です。', 'red',
        'フレーム: p7、p3、p9。ページ 3 が最も長く使われていないので、<b>最も古い利用</b>です。'),
      bpStep(4, [6, 7, 8], '3 回目のページ 7: ヒット。よく使われるページは<b>最新</b>側にとどまります。', 'green',
        '古い利用から新しい利用の順: p3、p9、p7。'),
      bpStep(5, [11, 12, 13, 14, 15], 'ページ 4 が必要ですが、フレームはすべて使用中です。<b>最も長く使われていない</b> p3 を追い出します。ダーティなので、<b>先にディスクへ書き込みます</b>。', 'red',
        'ミス + 書き戻し: コスト 100 + 100。フレーム 1 にページ 4 が入りました。', 3800),
      bpStep(6, [11, 12, 15], '追い出した直後にまたページ 3 が必要になります: ミス。今度の犠牲はクリーンな p9 なので、書き込みは不要です。', 'red',
        'クリーンなページは捨てるだけで済みます。ディスクに同じコピーがあるからです。'),
      bpStep(7, [6, 7, 8], 'もう一度ページ 7: ヒット。合計で <b>3 ヒット、5 ミス、1 書き戻し</b>、コスト <b>603</b> です。', 'green',
        'ヒット率は 3 ÷ 8 = 37.5%。忙しいデータベースは、よく使うデータについて <b>99%</b> 以上を保つことが多いです。'),
      { line: 20, say: 'コストのほとんどはミスによるものでした。メモリを増やすか、触れるページの少ないクエリにすれば、ヒット率が上がります。', run: function (a) {
        bpPaint(a, 7, 'dbi-bp-moral');
        H.say(a, 'dbi-bp-n', 'blue', '実際のエンジンは LRU を改良したものを使います。例えば、1 回の大きなスキャンでよく使うページが全部追い出されないようにしています。');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. B-tree lookup ======================= */
  var BT_ROOT = [50], BT_MID = [[20, 35], [70, 85]];
  var BT_LEAF = [[5, 12], [20, 28], [35, 41], [55, 63], [70, 72, 77], [85, 93]];
  var BT_KEY = 72, BT_FAN = 200, BT_ROWS = 1000000, BT_SCAN = Math.ceil(BT_ROWS / PG_PER);
  var btChild = function (keys, k) { var i = 0; while (i < keys.length && k >= keys[i]) i++; return i; };
  var BT_A = btChild(BT_ROOT, BT_KEY), BT_B = btChild(BT_MID[BT_A], BT_KEY), BT_L = BT_A * 3 + BT_B;
  var BT_LV = (function () { var lv = 1, cap = BT_FAN; while (cap < BT_ROWS) { lv++; cap *= BT_FAN; } return lv; })();
  if (BT_A !== 1 || BT_B !== 1 || BT_LEAF[BT_L].indexOf(BT_KEY) !== 1 || BT_LV !== 3 || BT_SCAN !== 12821) throw new Error('btree-lookup: data');
  var BT_LX = [14, 140, 266, 410, 536, 662], BT_MX = [130, 492], BT_RX = 342;
  var node = function (keys, id) { return keys.map(function (k, j) { return '<i id="' + id + 'k' + j + '">' + k + '</i>'; }).join(''); };
  var bt = H.reg();
  var btLeaves = range(6).map(function (i) { return 'dbi-bt-l' + i; });
  var btWires = ['dbi-bt-w0', 'dbi-bt-w1'].concat(range(6).map(function (i) { return 'dbi-bt-x' + i; }));
  var btSib = range(5).map(function (i) { return 'dbi-bt-s' + i; });
  var btHeap = range(6).map(function (i) { return 'dbi-bt-h' + i; });
  var btTree = ['dbi-bt-root', 'dbi-bt-m0', 'dbi-bt-m1'].concat(btLeaves, btWires, btSib);
  var btPaint = function (a, tree, extra) {
    bt.paint(a, ['dbi-bt-q', 'dbi-bt-hl', 'dbi-bt-hm', 'dbi-bt-cnt', 'dbi-bt-n'].concat(btHeap, tree ? btTree : [], extra || []));
    tone(a, ['dbi-bt-root', 'dbi-bt-m0', 'dbi-bt-m1'].concat(btLeaves), 'gray');
    tone(a, btHeap.concat('dbi-bt-hm'), 'gray');
    a.rm(['dbi-bt-root', 'dbi-bt-m0', 'dbi-bt-m1'].concat(btLeaves, btHeap), 'glow');
    a.rm(['dbi-bt-rootk0', 'dbi-bt-m1k0', 'dbi-bt-m1k1', 'dbi-bt-l4k1'], 'dbi-hit');
    a.rm(btWires.concat(btSib), 'dbi-wire-on');
  };
  var btOn = function (a, ids, t) { tone(a, ids, t || 'green'); a.add(ids, 'glow'); };

  S.push({
    level: 'core', id: 'btree-lookup', title: 'B ツリーインデックス: 数回でどの行にも届く', pillar: 'インデックス', file: 'btree_lookup.py',
    tag: 'インデックスがないと、データベースはすべてのページを読みます。<b>B ツリー</b>はキーを低くて幅の広い木に並べて保持するので、検索で触れるのは <b>3〜4 ページ</b>だけです。',
    code: [
      'import bisect',
      'ROOT = [50]',
      'MID = {0: [20, 35], 1: [70, 85]}',
      'LEAF = {(1, 1): [(70, (3, 0)), (72, (3, 2)),',
      '                 (77, (5, 1))]}',
      'def child(keys, k):',
      '    return bisect.bisect_right(keys, k)',
      'def lookup(k):',
      '    reads = 1; a = child(ROOT, k)     # root',
      '    reads += 1; b = child(MID[a], k)  # inner',
      '    reads += 1',
      '    for key, tid in LEAF[(a, b)]:     # leaf',
      '        if key == k:',
      '            return tid, reads + 1     # + heap',
      'print(lookup(72))           # ((3, 2), 4)',
      'FANOUT, ROWS = 200, 1_000_000',
      'levels, cap = 1, FANOUT',
      'while cap < ROWS:',
      '    levels += 1; cap *= FANOUT',
      'print(levels)               # 3',
      'print(-(-ROWS // 78))       # 12821 to scan'
    ].join('\n'),
    html: svg(
      bt.W('dbi-bt-w0', 'M ' + (BT_RX + 20) + ' 60 L ' + (BT_MX[0] + 46) + ' 104', { marker: 'none' }) +
      bt.W('dbi-bt-w1', 'M ' + (BT_RX + 40) + ' 60 L ' + (BT_MX[1] + 46) + ' 104', { marker: 'none' }) +
      range(6).map(function (i) {
        var m = i < 3 ? 0 : 1, sx = BT_MX[m] + 14 + (i % 3) * 32;
        return bt.W('dbi-bt-x' + i, 'M ' + sx + ' 140 L ' + (BT_LX[i] + 56) + ' 186', { marker: 'none' });
      }).join('') +
      range(5).map(function (i) { return bt.W('dbi-bt-s' + i, 'M ' + (BT_LX[i] + 112) + ' 206 L ' + (BT_LX[i + 1] - 2) + ' 206', { cls: 'dashed' }); }).join('')) +
      bt.I('dbi-bt-q', 20, 12, '<div class="hd">SELECT * FROM orders WHERE id = 72</div>', { cls: 'card blue' }) +
      bt.I('dbi-bt-root', BT_RX, 24, node(BT_ROOT, 'dbi-bt-root') + '<small class="dbi-lbl">&nbsp;root</small>', { w: 96, cls: 'dbi-node gray' }) +
      BT_MID.map(function (k, m) { return bt.I('dbi-bt-m' + m, BT_MX[m], 104, node(k, 'dbi-bt-m' + m), { w: 120, cls: 'dbi-node gray' }); }).join('') +
      BT_LEAF.map(function (k, i) { return bt.I('dbi-bt-l' + i, BT_LX[i], 186, node(k, 'dbi-bt-l' + i), { w: 112, cls: 'dbi-node gray' }); }).join('') +
      bt.I('dbi-bt-hl', 20, 244, 'ヒープ · テーブルのページ', { cls: 'dbi-lbl' }) +
      btHeap.map(function (id, i) { return bt.I(id, 20 + i * 64, 264, '<b>p' + i + '</b>', { w: 56, h: 38, cls: 'dbi-cell gray' }); }).join('') +
      bt.I('dbi-bt-hm', 404, 264, '<b>… ' + comma(BT_SCAN) + ' pages</b>', { w: 150, h: 38, cls: 'dbi-cell gray' }) +
      bt.I('dbi-bt-cnt', 580, 250, '<small class="dbi-lbl">ページ読み取り</small><div class="dbi-big" id="dbi-bt-cv">0</div>', { w: 200, cls: 'card blue' }) +
      bt.I('dbi-bt-calc', 20, 318, '<div class="dbi-kv"><i>1 段</i><b>200 キー</b></div><div class="dbi-kv"><i>2 段</i><b>40,000</b></div><div class="dbi-kv"><i>3 段</i><b>8,000,000</b></div>', { w: 250, cls: 'card amber' }) +
      bt.note('dbi-bt-n', 290, 320, 490) +
      bt.moral('dbi-bt-moral', 404, 'ソート済みで低く幅広い: B ツリーは数回のページ読み取りで数百万行から 1 行を見つける'),
    steps: [
      { line: 20, say: '100 万行の中から注文 72 を探します。インデックスがなければ<b>フルスキャン</b>しかありません。テーブルの全ページ、 ' + comma(BT_SCAN) + ' ページすべてを読みます。', run: function (a) {
        btPaint(a, false);
        tone(a, btHeap.concat('dbi-bt-hm'), 'red');
        a.text('dbi-bt-cv', comma(BT_SCAN));
        H.say(a, 'dbi-bt-n', 'red', '一致するのは 1 行だけなのに、すべてのページを読み、すべての行を調べます。');
      }, wait: 3600 },
      { line: [1, 2, 3, 4], say: 'インデックスはキーを<b>ソート</b>して、<b>B ツリー</b>の形に並べたページに保持します: 1 つのルート、内部ページ、一番下のリーフ。', run: function (a) {
        btPaint(a, true);
        a.text('dbi-bt-cv', '0');
        H.say(a, 'dbi-bt-n', 'blue', '内部ページのキーは道しるべです。それより小さいキーは左へ、同じか大きいキーは右へ進みます。');
      }, wait: 3600 },
      { line: [5, 6, 8], say: 'ルートから始めます。72 は 50 より小さくないので、<b>右</b>のポインタをたどります。1 ページ読み取り。', run: function (a) {
        btPaint(a, true);
        btOn(a, 'dbi-bt-root'); a.add('dbi-bt-rootk0', 'dbi-hit'); a.add('dbi-bt-w1', 'dbi-wire-on');
        a.text('dbi-bt-cv', '1');
        H.say(a, 'dbi-bt-n', 'green', '72 ≥ 50 → 右の子。');
      }, wait: 3200 },
      { line: 9, say: '内部ページでは 72 は 70 と 85 の間なので、<b>真ん中</b>のポインタをたどります。2 ページ読み取り。', run: function (a) {
        btPaint(a, true);
        btOn(a, 'dbi-bt-root dbi-bt-m1'); a.add('dbi-bt-m1k0', 'dbi-hit'); a.add('dbi-bt-w1 dbi-bt-x4', 'dbi-wire-on');
        a.text('dbi-bt-cv', '2');
        H.say(a, 'dbi-bt-n', 'green', '70 ≤ 72 < 85 → 真ん中の子。');
      }, wait: 3200 },
      { line: [10, 11, 12], say: 'リーフには 70、72、77 があります。キー 72 とその<b>行 ID</b>（ページ 3、スロット 2）が見つかりました。3 ページ読み取り。', run: function (a) {
        btPaint(a, true);
        btOn(a, 'dbi-bt-root dbi-bt-m1 dbi-bt-l4'); a.add('dbi-bt-l4k1', 'dbi-hit'); a.add('dbi-bt-w1 dbi-bt-x4', 'dbi-wire-on');
        a.text('dbi-bt-cv', '3');
        H.say(a, 'dbi-bt-n', 'green', 'リーフのエントリ: <b>72 → (3, 2)</b>。');
      }, wait: 3400 },
      { line: [13, 14], say: '最後にヒープのページ 3 を読み、スロット 2 から行を取り出します。<b>4 回のページ読み取り</b>で済みます（フルスキャンでは ' + comma(BT_SCAN) + ' ページ）。', run: function (a) {
        btPaint(a, true);
        btOn(a, 'dbi-bt-root dbi-bt-m1 dbi-bt-l4'); a.add('dbi-bt-l4k1', 'dbi-hit'); a.add('dbi-bt-w1 dbi-bt-x4', 'dbi-wire-on');
        btOn(a, 'dbi-bt-h3');
        a.send('dbi-bt-l4', 'dbi-bt-h3', '(3, 2)');
        a.text('dbi-bt-cv', '4');
        H.say(a, 'dbi-bt-n', 'green', 'ルート、内部、リーフ、ヒープで <b>4</b> 回の読み取り。しかも上のほうのページは、たいていバッファプールにあります。');
      }, wait: 3600 },
      { line: 11, say: 'リーフは隣のリーフと<b>つながっています</b>。<b>id BETWEEN 70 AND 90</b> のような範囲なら、70 を一度探してからリーフを右へたどります。', run: function (a) {
        btPaint(a, true);
        btOn(a, 'dbi-bt-l4 dbi-bt-l5'); a.add('dbi-bt-s4', 'dbi-wire-on');
        a.text('dbi-bt-cv', '–');
        H.say(a, 'dbi-bt-n', 'blue', 'キーがソートされているので、範囲は 1 回の探索と短い移動で済みます。ORDER BY id もインデックスからそのまま得られます。');
      }, wait: 3600 },
      { line: [15, 16, 17, 18, 19], say: '実際のページには約 <b>200 キー</b>入ります。1 段ごとに 200 倍になるので、<b>3 段</b>で 100 万行、4 段で 10 億行以上をカバーします。', run: function (a) {
        btPaint(a, true, 'dbi-bt-calc');
        a.text('dbi-bt-cv', '3 + 1');
        H.say(a, 'dbi-bt-n', 'amber', '200 → 40,000 → 8,000,000 キー。テーブルが大きくなっても、木は<b>ほとんど高くなりません</b>。');
      }, wait: 3800 },
      { line: 14, say: '代償: INSERT、キーの UPDATE、DELETE のたびにインデックスも変更する必要があり、インデックスはディスクとメモリを使います。', run: function (a) {
        btPaint(a, true);
        a.text('dbi-bt-cv', '4');
        H.say(a, 'dbi-bt-n', 'red', 'だからインデックスはすべての列ではなく、<b>検索に使う</b>列に張ります。1 つのテーブルにインデックスが 10 個あれば、1 回の挿入で余分な書き込みが 10 回です。');
      }, wait: 3600 },
      { line: 14, say: 'B ツリーは PostgreSQL、MySQL、SQL Server、Oracle、SQLite の既定のインデックスです。', run: function (a) {
        btPaint(a, true, 'dbi-bt-moral');
        btOn(a, 'dbi-bt-root dbi-bt-m1 dbi-bt-l4 dbi-bt-h3'); a.add('dbi-bt-l4k1', 'dbi-hit'); a.add('dbi-bt-w1 dbi-bt-x4', 'dbi-wire-on');
        a.text('dbi-bt-cv', '4');
        H.say(a, 'dbi-bt-n', 'green', '次は、満杯のリーフに挿入が来たときに何が起こるか（中級: ページ分割）。');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Write-ahead log ======================= */
  var WL_DISK = { A: 500, B: 300, C: 50 }, WL_AMT = 80;
  var WL_LOG = [[101, 'T1', 'A', 500, 420], [102, 'T1', 'B', 300, 380], [103, 'T1', 'COMMIT'], [104, 'T2', 'C', 50, 0]];
  var WL_AFTER = (function () {
    var d = { A: WL_DISK.A, B: WL_DISK.B, C: WL_DISK.C };
    var done = WL_LOG.filter(function (r) { return r[2] === 'COMMIT'; }).map(function (r) { return r[1]; });
    WL_LOG.forEach(function (r) { if (r.length === 5 && done.indexOf(r[1]) >= 0) d[r[2]] = r[4]; });
    return d;
  })();
  if (WL_AFTER.A !== WL_DISK.A - WL_AMT || WL_AFTER.B !== WL_DISK.B + WL_AMT || WL_AFTER.C !== 50 || WL_AFTER.A + WL_AFTER.B !== 800) throw new Error('wal: data');
  var wl = H.reg();
  var wlLog = range(4).map(function (i) { return 'dbi-wl-l' + i; });
  var wlCol = function (id, x, title, tn) {
    return wl.I(id, x, 52, '<div class="hd">' + title + '</div>' +
      ['A', 'B', 'C'].map(function (k) { return '<div class="dbi-kv"><i>account ' + k + '</i><b id="' + id + k + '">0</b></div>'; }).join(''), { w: 220, cls: 'card ' + tn });
  };
  /* st: mem values (null = crashed), disk values, n log rows, client ok */
  var wlPaint = function (a, st, extra) {
    var on = ['dbi-wl-ml', 'dbi-wl-ll', 'dbi-wl-dl', 'dbi-wl-disk', 'dbi-wl-logbox', 'dbi-wl-n'].concat(wlLog.slice(0, st.n || 0));
    on.push(st.mem ? 'dbi-wl-mem' : 'dbi-wl-crash');
    if (st.ok) on.push('dbi-wl-ok');
    wl.paint(a, on.concat(extra || []));
    ['A', 'B', 'C'].forEach(function (k) {
      if (st.mem) a.text('dbi-wl-mem' + k, String(st.mem[k]));
      a.text('dbi-wl-disk' + k, String(st.disk[k]));
    });
    wlLog.forEach(function (id, i) { tone(a, id, (st.logTone && st.logTone[i]) || 'gray'); });
  };
  var WL_M1 = { A: 420, B: 300, C: 50 }, WL_M2 = { A: 420, B: 380, C: 50 }, WL_M3 = { A: 420, B: 380, C: 0 };

  S.push({
    level: 'core', id: 'wal', title: '先行書き込みログ: クラッシュを乗り越える', pillar: '永続性', file: 'wal.py',
    tag: '変更されたページがディスクに届く前に、その変更を追記専用の<b>ログ</b>に書きます。クラッシュ後、データベースはログを<b>再生</b>するので、コミット済みの処理は決して失われません。',
    code: [
      'disk = {"A": 500, "B": 300, "C": 50}  # pages',
      'wal, mem = [], dict(disk)       # log, memory',
      'def write(lsn, tx, key, new):',
      '    wal.append((lsn, tx, key, mem[key], new))',
      '    mem[key] = new      # log first, then page',
      'write(101, "T1", "A", 420)',
      'write(102, "T1", "B", 380)',
      'wal.append((103, "T1", "COMMIT"))  # + fsync',
      'write(104, "T2", "C", 0)       # no commit',
      'mem.clear()                     # CRASH',
      'done = {r[1] for r in wal if r[2] == "COMMIT"}',
      'for r in wal:                   # REDO',
      '    if len(r) == 5 and r[1] in done:',
      '        disk[r[2]] = r[4]',
      'print(disk)        # A 420, B 380, C 50',
      'print(disk["A"] + disk["B"])    # 800'
    ].join('\n'),
    html: svg() +
      wl.I('dbi-wl-ml', 20, 28, 'バッファプール · メモリ', { cls: 'dbi-lbl' }) +
      wl.I('dbi-wl-ll', 285, 28, '先行書き込みログ · 追記のみ', { cls: 'dbi-lbl' }) +
      wl.I('dbi-wl-dl', 560, 28, 'データファイル · ディスク', { cls: 'dbi-lbl' }) +
      wlCol('dbi-wl-mem', 20, 'メモリ上のページ', 'blue') +
      wl.I('dbi-wl-crash', 20, 52, 'クラッシュ · メモリ消失', { w: 220, h: 150, cls: 'dbi-crash' }) +
      wl.I('dbi-wl-logbox', 285, 52, '', { w: 250, h: 190, cls: 'dbi-reg' }) +
      WL_LOG.map(function (r, i) {
        var txt = r.length === 5 ? '<b>' + r[0] + '</b> ' + r[1] + ' <em>' + r[2] + ':</em> ' + r[3] + ' → ' + r[4] : '<b>' + r[0] + '</b> ' + r[1] + ' <em>COMMIT</em>';
        return wl.I('dbi-wl-l' + i, 297, 64 + i * 42, txt, { w: 226, h: 34, cls: 'dbi-row gray' });
      }).join('') +
      wlCol('dbi-wl-disk', 560, 'ディスク上のページ', 'purple') +
      wl.I('dbi-wl-ok', 20, 226, '<span class="dbi-badge green">クライアント: COMMIT OK</span>', {}) +
      wl.note('dbi-wl-n', 20, 262, 760) +
      wl.moral('dbi-wl-moral', 400, 'ログが先、データは後: コミットを永続にするのはログ'),
    steps: [
      { line: [0, 1], say: 'トランザクション T1 は口座 A から口座 B へ <b>80</b> を移します。データページはディスクにあり、バッファプールがメモリ上にコピーを持っています。', run: function (a) {
        wlPaint(a, { mem: WL_DISK, disk: WL_DISK, n: 0 });
        H.say(a, 'dbi-wl-n', 'blue', '送金前の A + B = 800 は、途中で電源が落ちても送金後に 800 でなければなりません。');
      }, wait: 3400 },
      { line: [2, 3, 4, 5], say: 'ルール 1: <b>ログが先</b>。レコード 101（「A: 500 → 420」）をログに追記してから、初めてメモリ上のページを変更します。', run: function (a) {
        wlPaint(a, { mem: WL_M1, disk: WL_DISK, n: 1, logTone: ['amber'] });
        a.flash('dbi-wl-l0'); a.flash('dbi-wl-memA', 'changed');
        H.say(a, 'dbi-wl-n', 'amber', '各レコードには増え続ける番号 <b>LSN</b>（ログシーケンス番号）が付きます。ディスク上のページはまだ 500 のままです。');
      }, wait: 3600 },
      { line: 6, say: 'B についてのレコード 102: 300 → 380。別々の 2 ページへの書き込みではなく、1 つのファイルの末尾に小さなレコードが 2 つ。', run: function (a) {
        wlPaint(a, { mem: WL_M2, disk: WL_DISK, n: 2, logTone: ['amber', 'amber'] });
        a.flash('dbi-wl-l1'); a.flash('dbi-wl-memB', 'changed');
        H.say(a, 'dbi-wl-n', 'amber', 'ファイルの末尾への追記は<b>順次</b> I/O で、最も安いディスク書き込みです。');
      }, wait: 3400 },
      { line: 7, say: 'COMMIT でレコード 103 を追加し、<b>fsync</b> でログをディスクに書き込みます。その後に初めてクライアントに「OK」が返ります。ディスク上のデータページはまだ古いままですが、それで問題ありません。', run: function (a) {
        wlPaint(a, { mem: WL_M2, disk: WL_DISK, n: 3, ok: true, logTone: ['green', 'green', 'green'] });
        a.flash('dbi-wl-l2');
        H.say(a, 'dbi-wl-n', 'green', '永続 = ログが安全にディスクにあること。ダーティページは後で裏側から、多くの変更をまとめて書き込みます。');
      }, wait: 3800 },
      { line: 8, say: 'トランザクション T2 が始まります: レコード 104 で C を 0 にします。T2 はまだ<b>コミットしていません</b>。', run: function (a) {
        wlPaint(a, { mem: WL_M3, disk: WL_DISK, n: 4, ok: true, logTone: ['green', 'green', 'green', 'amber'] });
        a.flash('dbi-wl-l3'); a.flash('dbi-wl-memC', 'changed');
        H.say(a, 'dbi-wl-n', 'amber', 'コミットしていれば、レコード 104 の後に COMMIT レコードがあるはずです。それがありません。');
      }, wait: 3200 },
      { line: 9, say: '停電します。メモリ上のものはすべて<b>消えます</b>。ディスクには古いページ（A = 500、B = 300）とログがあります。', run: function (a) {
        wlPaint(a, { mem: null, disk: WL_DISK, n: 4, logTone: ['green', 'green', 'green', 'amber'] });
        a.flash('dbi-wl-crash', 'shake');
        H.say(a, 'dbi-wl-n', 'red', 'ここでデータファイルだけを使えば、クライアントには「OK」と伝えたのに送金が失われてしまいます。');
      }, wait: 3400 },
      { line: [10, 11, 12, 13], say: '再起動時、データベースはログを読み、コミット済みトランザクションのすべての変更を<b>やり直し</b>（redo）ます: A は 420、B は 380 になります。', run: function (a) {
        wlPaint(a, { mem: null, disk: WL_M2, n: 4, logTone: ['green', 'green', 'green', 'amber'] });
        a.flash('dbi-wl-diskA', 'changed'); a.flash('dbi-wl-diskB', 'changed');
        H.say(a, 'dbi-wl-n', 'green', 'これが<b>クラッシュリカバリ</b>です。redo によって、コミットされた送金がディスク上でも本物になります。');
      }, wait: 3600 },
      { line: 12, say: 'レコード 104 はコミットしなかった T2 のものなので<b>適用されません</b>: C は 50 のまま。途中までの処理はまるごと消えます。', run: function (a) {
        wlPaint(a, { mem: null, disk: WL_AFTER, n: 4, logTone: ['green', 'green', 'green', 'red'] });
        H.say(a, 'dbi-wl-n', 'red', '実際のエンジン（ARIES 方式）はすべてを redo してから、未完了の処理を<b>取り消し</b>（undo）ます。この小さな版では単に飛ばしています。');
      }, wait: 3600 },
      { line: [14, 15], say: 'A + B は変わらず <b>' + (WL_AFTER.A + WL_AFTER.B) + '</b> です。後で<b>チェックポイント</b>がダーティページをディスクに書くので、古いログを再利用でき、次の再起動で再生する量が減ります。', run: function (a) {
        wlPaint(a, { mem: null, disk: WL_AFTER, n: 4, logTone: ['green', 'green', 'green', 'red'] });
        H.say(a, 'dbi-wl-n', 'blue', 'PostgreSQL では WAL、MySQL InnoDB では redo ログと呼びます。レプリケーション（上級）はこの同じログを他のサーバーに送ります。');
      }, wait: 3800 },
      { line: 7, say: 'コミットごとに順次書き込み 1 回と fsync 1 回の代償で、原子性と永続性が手に入ります。', run: function (a) {
        wlPaint(a, { mem: null, disk: WL_AFTER, n: 4, logTone: ['green', 'green', 'green', 'red'] }, 'dbi-wl-moral');
        H.say(a, 'dbi-wl-n', 'green', 'fsync を待たずにコミットするなど、これを緩めて、クラッシュ時に最後の数件のトランザクションを失うことを受け入れるシステムもあります。');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pages': {
      facts: [['ページ（ブロック）', 'データベースが読み書きする固定サイズの単位: PostgreSQL は 8 KB、MySQL InnoDB は既定で 16 KB。'],
        ['スロット付きページ', '前方のスロットが後方から格納された行を指し、空き領域は真ん中にある。'],
        ['行 ID', 'ページ番号 + スロット番号。PostgreSQL では ctid と呼ぶ。'],
        ['ヒープファイル', 'ページを特定の順序なしに並べて保存したテーブル（PostgreSQL）。InnoDB は代わりに主キーの B ツリーの中に行を保存する。']],
      pitfalls: ['クエリは「行」を読むと思うこと。ディスクはページ単位でしか動かないので、1 行でも 1 ページ分の読み取りになる。',
        'とても幅の広い行（大きな JSON、長いテキスト）は 1 ページの行数を減らす。大きな値はページの外に移されることがある（PostgreSQL の TOAST）。',
        '行を削除すればすぐに領域が空くと思うこと。領域はページが掃除された後でしか再利用されない。'],
      uses: ['リリース前にテーブルサイズと必要なメモリを見積もる。',
        '幅の広い行での「SELECT *」が、カバリングインデックスから数列だけ取るより遅い理由を説明する。'],
      interview: [{ q: 'なぜデータベースは行 ID にバイト位置ではなくスロットを使うのですか？', a: 'インデックスが保存している ID を変えずに、ページ内で行を動かせる（コンパクション、サイズが変わる更新）ようにするため。' },
        { q: '100 バイトの行が 100 万行あるテーブルは、8 KB ページでおよそ何ページ必要ですか？', a: '1 ページに約 78 行なので、約 12,800 ページ、およそ 100 MB。' }]
    },
    'buffer-pool': {
      facts: [['バッファプール', 'ディスクページのコピーを置くメモリ領域（PostgreSQL の shared_buffers、MySQL の innodb_buffer_pool_size）。'],
        ['ヒット率', 'ページ要求のうちメモリから返せた割合。'],
        ['ダーティページ', 'メモリ上で変更されたが、まだディスクに書き戻されていないページ。'],
        ['追い出し（エビクション）', 'フレームを空けるためにページを外すこと。通常は最も長く使われていないもの。']],
      pitfalls: ['1 回の大きなスキャンが単純な LRU キャッシュからよく使うページを追い出すことがある。エンジンはより賢い方式でこれを防ぐ。',
        'RAM をすべてバッファプールに割り当てる。OS、接続、ソートにもメモリが必要。',
        'ヒット率だけで速さを判断する。100 万ページをメモリから読むクエリはやはり遅い。'],
      uses: ['データベースサーバーのサイジング: よく使うデータがメモリに収まるべき。',
        '再起動後（「コールド」キャッシュ）や、新しいレポートが大きなテーブルをスキャンし始めた後の遅さを調べる。'],
      interview: [{ q: 'ダーティページが追い出されるとき何が起こりますか？', a: 'フレームを再利用する前にディスクへ書く必要がある。そのログレコードも先にディスクにある必要がある（先行書き込みのルール）。' },
        { q: '同じクエリなのに、コールドリスタート直後はなぜ遅いのですか？', a: 'バッファプールが空なので、よく使うページが再び読み込まれるまで、すべてのページがミスになるから。' }]
    },
    'btree-lookup': {
      facts: [['B ツリー（B+ ツリー）', 'ページでできた平衡木。キーはソートされ、すべてのリーフは同じ深さにある。'],
        ['ファンアウト', '内部ページ 1 つあたりのポインタ数。数百になることが多く、木を低く保つ。'],
        ['リーフのリンク', '各リーフが次のリーフを指すので、範囲スキャンは横にたどれる。'],
        ['高さ', '非常に大きなテーブルでも通常 3〜4 段。']],
      pitfalls: ['すべての列にインデックスを張る。どれも書き込みを遅くし、メモリを使う。',
        'テーブルの大部分に当てはまる条件にインデックスが効くと期待すること。その場合はフルスキャンのほうが安い。',
        '列を関数で包む（WHERE lower(email) = …）と、通常のインデックスは使えなくなる。'],
      uses: ['主キーと一意制約は B-tree インデックスで守られている。',
        'ほぼすべての Web アプリでの、ID・メールアドレス・注文番号による高速な検索。'],
      interview: [{ q: '数十億行でも B-tree が浅いのはなぜですか？', a: '1 ページに数百のキーが入るので、1 段ごとに容量がファンアウト倍になる。200⁴ は 16 億。' },
        { q: 'B-tree は範囲検索にどう答えますか？', a: '最初のキーまで一度だけ探索し、範囲が終わるまでリーフのリンクをキー順にたどる。' }]
    },
    'wal': {
      facts: [['WAL / REDO ログ', '変更を記録する追記専用ファイル。変更したページより先に書かれる。'],
        ['LSN', 'ログシーケンス番号: ログ内の位置。増えるだけで減らない。'],
        ['fsync', 'OS のキャッシュにあるデータをディスクへ強制的に書き出す呼び出し。'],
        ['チェックポイント', 'ダーティページを書き出し、復旧をログのより後ろの位置から始められるようにする。']],
      pitfalls: ['速さのために fsync を切り、停電でコミット済みのデータを失うこと。',
        'チェックポイントの間隔が長いと、クラッシュ後の復旧に時間がかかる。',
        'ログを遅いディスクや共有ディスクに置くこと。すべてのコミットがそれを待つ。'],
      uses: ['停電やプロセス強制終了の後のクラッシュリカバリ。',
        'レプリケーションとポイントインタイムリカバリは、どちらも同じログの流れを読む。'],
      interview: [{ q: 'コミット時にデータページを書くより、先にログを書くほうが速いのはなぜですか？', a: 'ログは小さな順次追記で、データページはばらばらのランダム書き込み。しかも 1 ページへの多くの変更を後でまとめて書き出せる。' },
        { q: 'コミットレコードのないトランザクションを、復旧はどう扱いますか？', a: '起きなかったものとして扱う。その変更は適用されない（または取り消される）。' }]
    }
  });
})();
