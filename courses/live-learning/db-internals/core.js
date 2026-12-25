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
    level: 'core', id: 'pages', title: 'Pages: How Rows Live on Disk', pillar: 'Storage', file: 'page.py',
    tag: 'A table is a file of fixed-size <b>pages</b>. Inside a page, <b>slots</b> point to rows, so rows can move without breaking their <b>row id</b>.',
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
      pg.I('dbi-pg-fl', 20, 10, 'orders table file · <b>8 KB</b> pages', { cls: 'dbi-lbl' }) +
      pgFile.map(function (id, i) { return pg.I(id, 20 + i * 74, 32, '<b>page ' + i + '</b><small>8 KB</small>', { w: 66, h: 44, cls: 'dbi-cell gray' }); }).join('') +
      pg.I('dbi-pg-pl', 20, 98, 'page 3 · <b>8,192</b> bytes', { cls: 'dbi-lbl' }) +
      pg.I('dbi-pg-box', 20, 122, '', { w: 760, h: 100, cls: 'dbi-reg dbi-solid blue' }) +
      pg.I('dbi-pg-hdr', 28, 132, '<b>header</b><small>24 B</small>', { w: 70, h: 80, cls: 'dbi-cell purple' }) +
      range(4).map(function (i) {
        return pg.I('dbi-pg-s' + i, PG_SX(i), 132, '<span>slot ' + i + '</span><small>4 B</small>', { w: 42, h: 80, cls: 'dbi-cell blue' }) +
          pg.I('dbi-pg-r' + i, PG_X[i], 132, '<span>row ' + i + '</span><small>' + PG_SIZES[i] + ' B</small>', { w: PG_W[i], h: 80, cls: 'dbi-cell blue' });
      }).join('') +
      pg.I('dbi-pg-free', 106, 132, '<span id="dbi-pg-freet"></span>', { w: 200, h: 80, cls: 'dbi-cell dbi-free' }) +
      pg.I('dbi-pg-tid', 20, 268, '<div class="hd">row id = (3, 3)</div><div class="dbi-kv"><i>page</i><b>3</b></div><div class="dbi-kv"><i>slot</i><b>3</b></div>', { w: 340, cls: 'card green' }) +
      pg.I('dbi-pg-calc', 20, 262, '<div class="hd">how many pages?</div>' +
        '<div class="dbi-kv"><i>row + slot</i><b>100 + 4 B</b></div>' +
        '<div class="dbi-kv"><i>rows per page</i><b>' + PG_PER + '</b></div>' +
        '<div class="dbi-kv"><i>' + comma(PG_ROWS) + ' rows</i><b>' + comma(PG_PAGES) + ' pages</b></div>' +
        '<div class="dbi-kv"><i>size on disk</i><b>≈ ' + PG_MB + ' MB</b></div>', { w: 340, cls: 'card amber' }) +
      pg.note('dbi-pg-n', 390, 266, 390) +
      pg.moral('dbi-pg-moral', 400, 'The page is the unit of disk work: fewer pages read, faster query'),
    steps: [
      { line: 0, say: 'A table lives in a file cut into fixed-size <b>pages</b>. Here a page is 8 KB, the PostgreSQL default (MySQL InnoDB uses 16 KB). The disk always reads and writes <b>whole pages</b>.', run: function (a) {
        pgPaint(a, {});
      }, wait: 3600 },
      { line: [0, 1], say: 'Zoom into page 3. It starts with a small <b>header</b> (24 bytes). Everything else is free space: <b>' + comma(PG_F[0]) + ' bytes</b>.', run: function (a) {
        pgPaint(a, { page: true, n: 0 }, 'dbi-pg-n');
        H.say(a, 'dbi-pg-n', 'blue', 'The header stores facts about the page itself, such as where the free space starts and ends.');
      }, wait: 3400 },
      { line: [5, 6, 7, 8], say: 'Insert a 120-byte row. The row data goes at the <b>end</b> of the page, and a 4-byte <b>slot</b> at the front points to it.', run: function (a) {
        pgPaint(a, { page: true, n: 1 }, 'dbi-pg-n');
        H.say(a, 'dbi-pg-n', 'blue', 'Free space: ' + comma(PG_F[0]) + ' − 4 − 120 = <b>' + comma(PG_F[1]) + ' B</b>.');
      }, wait: 3400 },
      { line: [9, 10, 11], say: 'Three more rows. Slots grow from the front, rows grow from the back, and the free space in the middle shrinks to <b>' + comma(PG_F[4]) + ' bytes</b>.', run: function (a) {
        pgPaint(a, { page: true, n: 4 }, 'dbi-pg-n');
        H.say(a, 'dbi-pg-n', 'blue', 'This layout is called a <b>slotted page</b>. Rows can have different sizes, and the page is full when the two ends meet.');
      }, wait: 3600 },
      { line: [8, 12], say: 'A row is found by its <b>row id</b>: (page 3, slot 3). Indexes store this pair, not a byte position, so the row can move inside the page.', run: function (a) {
        pgPaint(a, { page: true, n: 4, tid: true }, 'dbi-pg-tid dbi-pg-n');
        H.say(a, 'dbi-pg-n', 'green', 'PostgreSQL calls it a <b>ctid</b>; other engines have their own name. The idea is the same: page number + slot number.');
      }, wait: 3600 },
      { line: 13, say: 'Delete row 1. Its slot is marked <b>dead</b>, and its 96 bytes become a hole in the middle of the row area.', run: function (a) {
        pgPaint(a, { page: true, n: 4, del: true }, 'dbi-pg-n');
        H.say(a, 'dbi-pg-n', 'red', 'The hole cannot be used yet: the free space is still <b>' + comma(PG_F[4]) + ' B</b> in one piece, plus a 96-byte gap.');
      }, wait: 3400 },
      { line: 14, say: 'Later the page is <b>compacted</b>: rows slide together and the hole joins the free space (<b>' + comma(PG_FC) + ' bytes</b>). Slots 2 and 3 keep their numbers, so their row ids still work.', run: function (a) {
        pgPaint(a, { page: true, n: 4, comp: true }, 'dbi-pg-n');
        H.say(a, 'dbi-pg-n', 'green', 'Only the slot changes where it points. Nothing outside the page needs to know.');
      }, wait: 3800 },
      { line: [15, 16, 17, 18], say: 'How big is a table? With 100-byte rows a page holds <b>' + PG_PER + '</b> of them, so one million rows need <b>' + comma(PG_PAGES) + ' pages</b>, about ' + PG_MB + ' MB.', run: function (a) {
        pgPaint(a, { page: true, n: 4, comp: true }, 'dbi-pg-calc dbi-pg-n');
        H.say(a, 'dbi-pg-n', 'amber', '(8,192 − 24) ÷ (100 + 4) = 78.5, rounded down to <b>78</b>. A query that reads the whole table reads all ' + comma(PG_PAGES) + ' pages.');
      }, wait: 3800 },
      { line: 18, say: 'So the cost of a query is mostly <b>how many pages</b> it must touch. The rest of this track is about touching fewer of them.', run: function (a) {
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
    level: 'core', id: 'buffer-pool', title: 'The Buffer Pool: Memory in Front of Disk', pillar: 'Storage', file: 'buffer_pool.py',
    tag: 'Reading a page from disk is slow, so the database keeps recently used pages in a <b>buffer pool</b> in memory. When it is full, the <b>least recently used</b> page leaves.',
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
      bp.I('dbi-bp-ql', 20, 8, 'requests from queries, in order', { cls: 'dbi-lbl' }) +
      BP_REQ.map(function (r, i) { return bp.I('dbi-bp-q' + i, 20 + i * 70, 28, '<b>' + (r[1] ? 'write' : 'read') + '</b><span>p' + r[0] + '</span>', { w: 62, h: 44, cls: 'dbi-cell gray' }); }).join('') +
      bp.I('dbi-bp-pool', 20, 90, '', { w: 476, h: 160, cls: 'dbi-reg dbi-solid blue' }) +
      bp.I('dbi-bp-pl', 34, 98, 'buffer pool · memory · <b>3 frames</b>', { cls: 'dbi-lbl' }) +
      range(3).map(function (f) {
        return bp.I('dbi-bp-f' + f, 34 + f * 152, 124, '<small>frame ' + f + '</small><span class="dbi-pgno" id="dbi-bp-f' + f + 'p">—</span>' +
          '<span id="dbi-bp-f' + f + 'd"></span><small id="dbi-bp-f' + f + 'o">empty</small>', { w: 140, h: 112, cls: 'dbi-cell dbi-frame gray' });
      }).join('') +
      bp.I('dbi-bp-disk', 516, 90, '', { w: 264, h: 160, cls: 'dbi-reg' }) +
      bp.I('dbi-bp-dl', 530, 98, 'disk · <b>slow</b>', { cls: 'dbi-lbl' }) +
      BP_DISK.map(function (p, j) { return bp.I('dbi-bp-d' + p, 532 + (j % 2) * 122, 124 + Math.floor(j / 2) * 60, '<b>page ' + p + '</b>', { w: 110, h: 48, cls: 'dbi-cell gray' }); }).join('') +
      bp.I('dbi-bp-st', 20, 266, '<div class="hd">counters</div>' +
        '<div class="dbi-kv"><i>hits · cost 1 each</i><b id="dbi-bp-h">0</b></div>' +
        '<div class="dbi-kv"><i>misses · cost 100 each</i><b id="dbi-bp-m">0</b></div>' +
        '<div class="dbi-kv"><i>write-backs · cost 100</i><b id="dbi-bp-w">0</b></div>' +
        '<div class="dbi-kv"><i>total cost</i><b id="dbi-bp-c">0</b></div>', { w: 340, cls: 'card blue' }) +
      bp.note('dbi-bp-n', 380, 266, 400) +
      bp.moral('dbi-bp-moral', 400, 'Memory hides the disk: a good buffer pool turns most reads into hits'),
    steps: [
      { line: [1, 2, 3], say: 'The database never works on disk directly. It copies pages into <b>frames</b> in memory, the <b>buffer pool</b>. Here the pool has 3 frames; real ones hold thousands.', run: function (a) {
        bpPaint(a, -1);
        H.say(a, 'dbi-bp-n', 'blue', 'Example costs: a page found in memory costs <b>1</b>, a page read from disk costs <b>100</b>. Real disks are often 1,000× slower than memory.');
      }, wait: 3800 },
      bpStep(0, [6, 9, 10, 15], 'A query asks for page 7. It is not in memory: a <b>miss</b>. The page is read from disk into a free frame.', 'red',
        'Miss: cost <b>100</b>. Frame 0 now holds page 7.'),
      bpStep(1, [9, 10, 15, 16], 'An UPDATE needs page 3: another miss. The row is changed <b>in memory</b>, so the frame is now <b>dirty</b>: newer than the copy on disk.', 'amber',
        'A dirty page must be written back to disk some time before its frame is reused.'),
      bpStep(2, [6, 7, 8], 'Page 7 again. This time it is already in memory: a <b>hit</b>, cost 1. It becomes the most recently used page.', 'green',
        'Hit: no disk work at all. This is why hot pages make a database fast.'),
      bpStep(3, [9, 10, 15], 'Page 9: a miss, and it takes the last free frame. The pool is now full.', 'red',
        'Frames: p7, p3, p9. Page 3 was used longest ago, so it is the <b>oldest use</b>.'),
      bpStep(4, [6, 7, 8], 'Page 7 a third time: a hit. Pages that are used often stay near the <b>newest</b> end.', 'green',
        'Order from oldest use to newest: p3, p9, p7.'),
      bpStep(5, [11, 12, 13, 14, 15], 'Page 4 is needed, but every frame is full. The <b>least recently used</b> page, p3, must leave. It is dirty, so it is <b>written to disk first</b>.', 'red',
        'Miss + write-back: cost 100 + 100. Frame 1 now holds page 4.', 3800),
      bpStep(6, [11, 12, 15], 'Page 3 is wanted again, right after we evicted it: a miss. This time the victim is p9, which is clean, so no write is needed.', 'red',
        'Clean pages can simply be dropped: the disk already has the same copy.'),
      bpStep(7, [6, 7, 8], 'Page 7 one more time: a hit. In total: <b>3 hits, 5 misses, 1 write-back</b>, cost <b>603</b>.', 'green',
        'Hit ratio 3 ÷ 8 = 37.5%. Busy databases often keep it above <b>99%</b> for their hot data.'),
      { line: 20, say: 'Most of the cost came from misses. More memory, or queries that touch fewer pages, raise the hit ratio.', run: function (a) {
        bpPaint(a, 7, 'dbi-bp-moral');
        H.say(a, 'dbi-bp-n', 'blue', 'Real engines use smarter versions of LRU, for example so that one big scan does not push every hot page out.');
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
    level: 'core', id: 'btree-lookup', title: 'B-Tree Index: A Few Hops to Any Row', pillar: 'Indexes', file: 'btree_lookup.py',
    tag: 'Without an index the database reads every page. A <b>B-tree</b> keeps keys sorted in a short, wide tree, so a lookup touches only <b>3–4 pages</b>.',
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
      bt.I('dbi-bt-hl', 20, 244, 'heap · the table pages', { cls: 'dbi-lbl' }) +
      btHeap.map(function (id, i) { return bt.I(id, 20 + i * 64, 264, '<b>p' + i + '</b>', { w: 56, h: 38, cls: 'dbi-cell gray' }); }).join('') +
      bt.I('dbi-bt-hm', 404, 264, '<b>… ' + comma(BT_SCAN) + ' pages</b>', { w: 150, h: 38, cls: 'dbi-cell gray' }) +
      bt.I('dbi-bt-cnt', 580, 250, '<small class="dbi-lbl">page reads</small><div class="dbi-big" id="dbi-bt-cv">0</div>', { w: 200, cls: 'card blue' }) +
      bt.I('dbi-bt-calc', 20, 318, '<div class="dbi-kv"><i>1 level</i><b>200 keys</b></div><div class="dbi-kv"><i>2 levels</i><b>40,000</b></div><div class="dbi-kv"><i>3 levels</i><b>8,000,000</b></div>', { w: 250, cls: 'card amber' }) +
      bt.note('dbi-bt-n', 290, 320, 490) +
      bt.moral('dbi-bt-moral', 404, 'Sorted, short and wide: a B-tree finds one row among millions in a few page reads'),
    steps: [
      { line: 20, say: 'Find order 72 among a million rows. With no index the only way is a <b>full scan</b>: read every page of the table, all ' + comma(BT_SCAN) + ' of them.', run: function (a) {
        btPaint(a, false);
        tone(a, btHeap.concat('dbi-bt-hm'), 'red');
        a.text('dbi-bt-cv', comma(BT_SCAN));
        H.say(a, 'dbi-bt-n', 'red', 'Every page is read and every row is checked, even though only one row matches.');
      }, wait: 3600 },
      { line: [1, 2, 3, 4], say: 'An index keeps the keys <b>sorted</b>, in pages arranged as a <b>B-tree</b>: one root, internal pages, and leaves at the bottom.', run: function (a) {
        btPaint(a, true);
        a.text('dbi-bt-cv', '0');
        H.say(a, 'dbi-bt-n', 'blue', 'Each internal key is a signpost: smaller keys go left of it, equal or bigger keys go right.');
      }, wait: 3600 },
      { line: [5, 6, 8], say: 'Start at the root. 72 is not smaller than 50, so follow the <b>right</b> pointer. One page read.', run: function (a) {
        btPaint(a, true);
        btOn(a, 'dbi-bt-root'); a.add('dbi-bt-rootk0', 'dbi-hit'); a.add('dbi-bt-w1', 'dbi-wire-on');
        a.text('dbi-bt-cv', '1');
        H.say(a, 'dbi-bt-n', 'green', '72 ≥ 50 → right child.');
      }, wait: 3200 },
      { line: 9, say: 'In the internal page, 72 lies between 70 and 85, so follow the <b>middle</b> pointer. Two page reads.', run: function (a) {
        btPaint(a, true);
        btOn(a, 'dbi-bt-root dbi-bt-m1'); a.add('dbi-bt-m1k0', 'dbi-hit'); a.add('dbi-bt-w1 dbi-bt-x4', 'dbi-wire-on');
        a.text('dbi-bt-cv', '2');
        H.say(a, 'dbi-bt-n', 'green', '70 ≤ 72 < 85 → middle child.');
      }, wait: 3200 },
      { line: [10, 11, 12], say: 'The leaf holds 70, 72 and 77. Key 72 is there, with its <b>row id</b>: page 3, slot 2. Three page reads.', run: function (a) {
        btPaint(a, true);
        btOn(a, 'dbi-bt-root dbi-bt-m1 dbi-bt-l4'); a.add('dbi-bt-l4k1', 'dbi-hit'); a.add('dbi-bt-w1 dbi-bt-x4', 'dbi-wire-on');
        a.text('dbi-bt-cv', '3');
        H.say(a, 'dbi-bt-n', 'green', 'Leaf entry: <b>72 → (3, 2)</b>.');
      }, wait: 3400 },
      { line: [13, 14], say: 'Finally read heap page 3 and take slot 2: the row. <b>4 page reads</b> instead of ' + comma(BT_SCAN) + ' for a full scan.', run: function (a) {
        btPaint(a, true);
        btOn(a, 'dbi-bt-root dbi-bt-m1 dbi-bt-l4'); a.add('dbi-bt-l4k1', 'dbi-hit'); a.add('dbi-bt-w1 dbi-bt-x4', 'dbi-wire-on');
        btOn(a, 'dbi-bt-h3');
        a.send('dbi-bt-l4', 'dbi-bt-h3', '(3, 2)');
        a.text('dbi-bt-cv', '4');
        H.say(a, 'dbi-bt-n', 'green', 'Root, internal, leaf, heap: <b>4</b> reads. And the top pages are usually already in the buffer pool.');
      }, wait: 3600 },
      { line: 11, say: 'Leaves are <b>linked</b> to their neighbours. For a range such as <b>id BETWEEN 70 AND 90</b>, find 70 once, then walk right along the leaves.', run: function (a) {
        btPaint(a, true);
        btOn(a, 'dbi-bt-l4 dbi-bt-l5'); a.add('dbi-bt-s4', 'dbi-wire-on');
        a.text('dbi-bt-cv', '–');
        H.say(a, 'dbi-bt-n', 'blue', 'Because the keys are sorted, a range is one seek plus a short walk. ORDER BY id can also come straight from the index.');
      }, wait: 3600 },
      { line: [15, 16, 17, 18, 19], say: 'Real pages hold about <b>200 keys</b> each. Each level multiplies by 200, so just <b>3 levels</b> cover a million rows; 4 levels cover over a billion.', run: function (a) {
        btPaint(a, true, 'dbi-bt-calc');
        a.text('dbi-bt-cv', '3 + 1');
        H.say(a, 'dbi-bt-n', 'amber', '200 → 40,000 → 8,000,000 keys. The tree grows <b>very slowly</b> as the table grows.');
      }, wait: 3800 },
      { line: 14, say: 'The price: every INSERT, UPDATE of the key and DELETE must also change the index, and the index takes disk space and memory.', run: function (a) {
        btPaint(a, true);
        a.text('dbi-bt-cv', '4');
        H.say(a, 'dbi-bt-n', 'red', 'So index the columns you <b>search by</b>, not every column. Ten indexes on one table means ten extra writes per insert.');
      }, wait: 3600 },
      { line: 14, say: 'A B-tree is the default index in PostgreSQL, MySQL, SQL Server, Oracle and SQLite.', run: function (a) {
        btPaint(a, true, 'dbi-bt-moral');
        btOn(a, 'dbi-bt-root dbi-bt-m1 dbi-bt-l4 dbi-bt-h3'); a.add('dbi-bt-l4k1', 'dbi-hit'); a.add('dbi-bt-w1 dbi-bt-x4', 'dbi-wire-on');
        a.text('dbi-bt-cv', '4');
        H.say(a, 'dbi-bt-n', 'green', 'Next: what happens when an insert lands in a full leaf (Intermediate: page splits).');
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
    level: 'core', id: 'wal', title: 'Write-Ahead Log: Surviving a Crash', pillar: 'Durability', file: 'wal.py',
    tag: 'Before a changed page reaches disk, the change is written to an append-only <b>log</b>. After a crash, the database <b>replays</b> the log, so committed work is never lost.',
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
      wl.I('dbi-wl-ml', 20, 28, 'buffer pool · memory', { cls: 'dbi-lbl' }) +
      wl.I('dbi-wl-ll', 285, 28, 'write-ahead log · append only', { cls: 'dbi-lbl' }) +
      wl.I('dbi-wl-dl', 560, 28, 'data file · disk', { cls: 'dbi-lbl' }) +
      wlCol('dbi-wl-mem', 20, 'pages in memory', 'blue') +
      wl.I('dbi-wl-crash', 20, 52, 'CRASH · memory lost', { w: 220, h: 150, cls: 'dbi-crash' }) +
      wl.I('dbi-wl-logbox', 285, 52, '', { w: 250, h: 190, cls: 'dbi-reg' }) +
      WL_LOG.map(function (r, i) {
        var txt = r.length === 5 ? '<b>' + r[0] + '</b> ' + r[1] + ' <em>' + r[2] + ':</em> ' + r[3] + ' → ' + r[4] : '<b>' + r[0] + '</b> ' + r[1] + ' <em>COMMIT</em>';
        return wl.I('dbi-wl-l' + i, 297, 64 + i * 42, txt, { w: 226, h: 34, cls: 'dbi-row gray' });
      }).join('') +
      wlCol('dbi-wl-disk', 560, 'pages on disk', 'purple') +
      wl.I('dbi-wl-ok', 20, 226, '<span class="dbi-badge green">client: COMMIT OK</span>', {}) +
      wl.note('dbi-wl-n', 20, 262, 760) +
      wl.moral('dbi-wl-moral', 400, 'Log first, data later: the log is what makes a commit durable'),
    steps: [
      { line: [0, 1], say: 'Transaction T1 moves <b>80</b> from account A to account B. The data pages are on disk; the buffer pool holds copies in memory.', run: function (a) {
        wlPaint(a, { mem: WL_DISK, disk: WL_DISK, n: 0 });
        H.say(a, 'dbi-wl-n', 'blue', 'A + B = 800 before the transfer, and must be 800 after it, even if the power fails halfway.');
      }, wait: 3400 },
      { line: [2, 3, 4, 5], say: 'Rule one: <b>log first</b>. Record 101 (“A: 500 → 420”) is appended to the log, and only then is the page in memory changed.', run: function (a) {
        wlPaint(a, { mem: WL_M1, disk: WL_DISK, n: 1, logTone: ['amber'] });
        a.flash('dbi-wl-l0'); a.flash('dbi-wl-memA', 'changed');
        H.say(a, 'dbi-wl-n', 'amber', 'Each record gets a growing number, the <b>LSN</b> (log sequence number). The page on disk still says 500.');
      }, wait: 3600 },
      { line: 6, say: 'Record 102 for B: 300 → 380. Two small records at the end of one file, instead of two writes to two different pages.', run: function (a) {
        wlPaint(a, { mem: WL_M2, disk: WL_DISK, n: 2, logTone: ['amber', 'amber'] });
        a.flash('dbi-wl-l1'); a.flash('dbi-wl-memB', 'changed');
        H.say(a, 'dbi-wl-n', 'amber', 'Appending to the end of a file is <b>sequential</b> I/O, the cheapest kind of disk write.');
      }, wait: 3400 },
      { line: 7, say: 'COMMIT adds record 103 and forces the log to disk with <b>fsync</b>. Only then does the client hear “OK”. The data pages on disk are still old, and that is fine.', run: function (a) {
        wlPaint(a, { mem: WL_M2, disk: WL_DISK, n: 3, ok: true, logTone: ['green', 'green', 'green'] });
        a.flash('dbi-wl-l2');
        H.say(a, 'dbi-wl-n', 'green', 'Durable = the log is safely on disk. Dirty pages are written later, in the background, many changes at a time.');
      }, wait: 3800 },
      { line: 8, say: 'Transaction T2 starts: record 104 sets C to 0. T2 has <b>not committed</b> yet.', run: function (a) {
        wlPaint(a, { mem: WL_M3, disk: WL_DISK, n: 4, ok: true, logTone: ['green', 'green', 'green', 'amber'] });
        a.flash('dbi-wl-l3'); a.flash('dbi-wl-memC', 'changed');
        H.say(a, 'dbi-wl-n', 'amber', 'If it committed, record 104 would be followed by a COMMIT record. There is none.');
      }, wait: 3200 },
      { line: 9, say: 'The power fails. Everything in memory is <b>gone</b>. The disk has old pages (A = 500, B = 300) and the log.', run: function (a) {
        wlPaint(a, { mem: null, disk: WL_DISK, n: 4, logTone: ['green', 'green', 'green', 'amber'] });
        a.flash('dbi-wl-crash', 'shake');
        H.say(a, 'dbi-wl-n', 'red', 'If we used only the data file now, the client was told “OK” but the transfer would be lost.');
      }, wait: 3400 },
      { line: [10, 11, 12, 13], say: 'On restart the database reads the log and <b>redoes</b> every change of committed transactions: A becomes 420, B becomes 380.', run: function (a) {
        wlPaint(a, { mem: null, disk: WL_M2, n: 4, logTone: ['green', 'green', 'green', 'amber'] });
        a.flash('dbi-wl-diskA', 'changed'); a.flash('dbi-wl-diskB', 'changed');
        H.say(a, 'dbi-wl-n', 'green', 'This is <b>crash recovery</b>. Redo makes the committed transfer real on disk.');
      }, wait: 3600 },
      { line: 12, say: 'Record 104 belongs to T2, which never committed, so it is <b>not applied</b>: C stays 50. Half-done work disappears as a whole.', run: function (a) {
        wlPaint(a, { mem: null, disk: WL_AFTER, n: 4, logTone: ['green', 'green', 'green', 'red'] });
        H.say(a, 'dbi-wl-n', 'red', 'Real engines (the ARIES method) redo everything and then <b>undo</b> unfinished work. Our tiny version just skips it.');
      }, wait: 3600 },
      { line: [14, 15], say: 'A + B is still <b>' + (WL_AFTER.A + WL_AFTER.B) + '</b>. A <b>checkpoint</b> later writes the dirty pages to disk, so old log can be recycled and the next restart replays less.', run: function (a) {
        wlPaint(a, { mem: null, disk: WL_AFTER, n: 4, logTone: ['green', 'green', 'green', 'red'] });
        H.say(a, 'dbi-wl-n', 'blue', 'PostgreSQL calls it the WAL; MySQL InnoDB calls it the redo log. Replication (Advanced) ships this same log to other servers.');
      }, wait: 3800 },
      { line: 7, say: 'Atomic and durable, at the price of one sequential write and one fsync per commit.', run: function (a) {
        wlPaint(a, { mem: null, disk: WL_AFTER, n: 4, logTone: ['green', 'green', 'green', 'red'] }, 'dbi-wl-moral');
        H.say(a, 'dbi-wl-n', 'green', 'Some systems relax this, for example committing without waiting for fsync, and accept losing the last few transactions on a crash.');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pages': {
      facts: [['Page (block)', 'The fixed-size unit the database reads and writes: 8 KB in PostgreSQL, 16 KB by default in MySQL InnoDB.'],
        ['Slotted page', 'Slots at the front point to rows stored from the back; free space sits in the middle.'],
        ['Row id', 'Page number + slot number. PostgreSQL calls it a ctid.'],
        ['Heap file', 'A table stored as pages in no particular order (PostgreSQL). InnoDB instead stores rows inside its primary-key B-tree.']],
      pitfalls: ['Thinking a query reads “rows”: the disk only moves whole pages, so 1 row costs a whole page read.',
        'Very wide rows (big JSON, long text) mean fewer rows per page; large values may be moved out of the page (TOAST in PostgreSQL).',
        'Assuming deleted rows free space at once: the space is reused only after the page is cleaned up.'],
      uses: ['Estimating table size and memory needs before a launch.',
        'Explaining why “SELECT *” on wide rows is slower than picking a few columns from a covering index.'],
      interview: [{ q: 'Why do databases use slots instead of byte offsets as row ids?', a: 'So rows can move inside the page (compaction, updates that change size) without changing their id, which indexes store.' },
        { q: 'Roughly how many pages does a 1-million-row table of 100-byte rows need with 8 KB pages?', a: 'About 78 rows per page, so about 12,800 pages, roughly 100 MB.' }]
    },
    'buffer-pool': {
      facts: [['Buffer pool', 'Memory area holding copies of disk pages (shared_buffers in PostgreSQL, innodb_buffer_pool_size in MySQL).'],
        ['Hit ratio', 'Share of page requests served from memory.'],
        ['Dirty page', 'A page changed in memory but not yet written back to disk.'],
        ['Eviction', 'Removing a page to free a frame, usually the least recently used one.']],
      pitfalls: ['A single large scan can push hot pages out of a plain LRU cache; engines protect against this with smarter policies.',
        'Giving the buffer pool all of the RAM: the OS, connections and sorts need memory too.',
        'Judging speed by the hit ratio alone: a query that reads a million pages from memory is still slow.'],
      uses: ['Sizing the database server: the hot data should fit in memory.',
        'Diagnosing a slowdown after a restart (a “cold” cache) or after a new report started scanning big tables.'],
      interview: [{ q: 'What happens when a dirty page is evicted?', a: 'It must be written to disk before its frame is reused. Its log records must already be on disk too (write-ahead rule).' },
        { q: 'Why is a cold restart slow even with the same queries?', a: 'The buffer pool is empty, so every page is a miss until the hot set is loaded again.' }]
    },
    'btree-lookup': {
      facts: [['B-tree (B+tree)', 'Balanced tree of pages; keys are sorted; all leaves are at the same depth.'],
        ['Fanout', 'Pointers per internal page, often in the hundreds, which keeps the tree short.'],
        ['Leaf links', 'Each leaf points to the next, so range scans walk sideways.'],
        ['Height', 'Usually 3–4 levels even for very large tables.']],
      pitfalls: ['Adding an index for every column: each one slows writes and uses memory.',
        'Expecting an index to help a filter that matches most of the table: a full scan is then cheaper.',
        'Wrapping the column in a function (WHERE lower(email) = …) so the plain index cannot be used.'],
      uses: ['Primary keys and unique constraints are enforced with B-tree indexes.',
        'Fast lookups by id, email or order number in almost every web application.'],
      interview: [{ q: 'Why are B-trees short even for billions of rows?', a: 'Each page holds hundreds of keys, so each level multiplies capacity by the fanout: 200⁴ is 1.6 billion.' },
        { q: 'How does a B-tree answer a range query?', a: 'It seeks to the first key once, then follows the leaf links in key order until the range ends.' }]
    },
    'wal': {
      facts: [['WAL / redo log', 'Append-only file of changes, written before the changed pages.'],
        ['LSN', 'Log sequence number: a position in the log that only grows.'],
        ['fsync', 'A call that forces data from OS caches onto the disk.'],
        ['Checkpoint', 'Flushes dirty pages so recovery can start from a later point in the log.']],
      pitfalls: ['Turning off fsync for speed and then losing committed data in a power cut.',
        'Long gaps between checkpoints make crash recovery take longer.',
        'Putting the log on a slow or shared disk: every commit waits for it.'],
      uses: ['Crash recovery after power loss or a killed process.',
        'Replication and point-in-time recovery both read the same log stream.'],
      interview: [{ q: 'Why is writing the log first faster than writing the data pages at commit?', a: 'The log is a small sequential append; data pages are scattered random writes, and many changes to one page can be flushed together later.' },
        { q: 'What does recovery do with a transaction that has no commit record?', a: 'It treats it as never having happened: its changes are not applied (or are undone).' }]
    }
  });
})();
