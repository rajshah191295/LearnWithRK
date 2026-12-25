/* Logistics & Warehousing track: Intermediate lessons (level 'mid'): the WMS as system of record, picking
 * methods and pick rate, and the systems map with the core logistics KPIs.
 * Stage is 800 x 450 px. Notes panel; steps find their note lines by fixed keys (notes().at).
 * Every step paints its full end state (kit().paint shows exactly the listed items).
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. CSS: intermediate.css (every class and id starts with lgm-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="lgm-li' + (c ? ' lgm-' + c : '') + '">' + h + '</div>'; };
  var hhmm = function (m) { var h = Math.floor(m / 60), r = m % 60; return (h < 10 ? '0' : '') + h + ':' + (r < 10 ? '0' : '') + r; };
  /* notes panel: rows are [key, text]; at('key', ...) -> 0-indexed line numbers, found by fixed key (survives translation) */
  var notes = function (name, rows) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': no note line ' + arguments[k]);
          out.push(hit);
        }
        return out;
      }
    };
  };
  /* one lesson's stage kit: every id is lgm-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'lgm-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral lgm-moral hidden' }); },
      paint: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        var off = all.filter(function (x) { return !keep[x]; }), sh = all.filter(function (x) { return keep[x]; });
        if (off.length) a.hide(off);
        if (sh.length) a.show(sh);
      },
      wires: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        wl.forEach(function (x) { if (keep[x]) a.draw(x); else a.rm(x, 'drawn'); });
      },
      tone: function (a, k, t) { a.rm(id(k), TONES); if (t) a.add(id(k), t); },
      mark: function (a, keys, on, c) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        ids(keys).forEach(function (x) { if (keep[x]) a.add(x, c); else a.rm(x, c); });
      }
    };
  };
  var S = [];

  /* ======================= 4. WMS: the warehouse's system of record ======================= */
  var N4 = notes('lg-wms', [
    ['h', '# WMS · warehouse management system'],
    ['what', 'Knows every location, what is in it and how many'],
    ['addr', 'Location address: aisle - bay - level, e.g. B-02-1'],
    ['b1', ''],
    ['h2', '# Inbound'],
    ['asn', 'ASN arrives → WMS creates a receive task'],
    ['put', 'Directed put-away: the WMS chooses the location'],
    ['scan', 'RF scan of location + item confirms the move'],
    ['b2', ''],
    ['h3', '# Outbound'],
    ['alloc', 'Allocation: which stock to use; FEFO = first expired, first out'],
    ['pick', 'Pick task → scan → stock record goes down'],
    ['wrong', 'Wrong scan = error at once, not a complaint next week'],
    ['b3', ''],
    ['rule', 'If it was not scanned, it did not happen']
  ]);
  /* rack map: [location, SKU, qty, expiry] ('' = empty) */
  var M_LOC = [
    ['A-01-1', 'TEA-500', 24, '2027-03'], ['A-02-1', 'COF-250', 36, '2027-06'], ['A-03-1', 'RICE-2K', 10, '2027-12'], ['A-04-1', '', 0, ''],
    ['B-01-1', 'MISO-1K', 18, '2027-02'], ['B-02-1', '', 0, ''], ['B-03-1', 'SOY-1L', 30, '2028-01'], ['B-04-1', 'NORI-10', 50, '2027-08']
  ];
  var M_IN = 40, M_INEXP = '2027-09', M_OUT = 6, M_DEST = 5, M_SRC = 0, M_WRONG = 1;
  var M_T0 = M_LOC[0][2], M_T1 = M_T0 + M_IN, M_T2 = M_T1 - M_OUT, M_A2 = M_T0 - M_OUT;
  if (M_T1 !== 64 || M_T2 !== 58 || M_A2 !== 18 || M_LOC[M_DEST][1] !== '' || M_LOC[M_SRC][3] >= M_INEXP) throw new Error('lg-wms: data drifted');
  var kw = kit('w');
  var wCellX = function (k) { return 24 + (k % 4) * 96; }, wCellY = function (k) { return k < 4 ? 62 : 168; };
  var wCell = function (k, sku, qty) {
    return '<b>' + M_LOC[k][0] + '</b><small>' + (sku ? sku + ' · ' + qty : 'Empty') + '</small>';
  };
  var W_CELLS = M_LOC.map(function (r, k) { return 'c' + k; }).join(' ');
  /* paint every cell: dest / src quantities for this step */
  var wCells = function (a, dest, src, on) {
    M_LOC.forEach(function (r, k) {
      var sku = r[1], q = r[2];
      if (k === M_DEST && dest) { sku = 'TEA-500'; q = dest; }
      if (k === M_SRC) q = src;
      a.text(kw.id('c' + k), wCell(k, sku, q));
    });
    kw.mark(a, W_CELLS, on, 'lgm-on');
  };
  var wRec = function (rows, total, hot) {
    return hd('WMS · stock of TEA-500') + '<table class="lgm-tbl"><tr><th>Location</th><th class="lgm-n">Qty</th><th>Expiry</th></tr>' +
      rows.map(function (r, k) { return '<tr' + (k === hot ? ' class="lgm-ok"' : '') + '><td>' + r[0] + '</td><td class="lgm-n">' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') +
      '<tr><td><b>Total</b></td><td class="lgm-n"><b>' + total + '</b></td><td></td></tr></table>';
  };
  var W_R1 = [[M_LOC[0][0], M_T0, M_LOC[0][3]]];
  var W_R2 = [[M_LOC[0][0], M_T0, M_LOC[0][3]], [M_LOC[M_DEST][0], M_IN, M_INEXP]];
  var W_R3 = [[M_LOC[0][0], M_A2, M_LOC[0][3]], [M_LOC[M_DEST][0], M_IN, M_INEXP]];
  var W_BASE = W_CELLS + ' dock pack rec';
  S.push({
    level: 'mid', id: 'lg-wms', title: 'WMS: The Warehouse’s System of Record', pillar: 'Systems', file: 'wms.md',
    tag: 'The <b>WMS</b> knows every location and every unit, because every move is <b>scanned</b>.',
    code: N4.code,
    html: svg(kw.wire('pw', 'M 120 300 C 200 280 ' + (wCellX(M_DEST) + 40) + ' 280 ' + (wCellX(M_DEST) + 44) + ' 240', { cls: 'dashed lgm-wb' })) +
      M_LOC.map(function (r, k) { return kw.box('c' + k, wCellX(k), wCellY(k), wCell(k, r[1], r[2]), { w: 90, h: 72, cls: 'lgm-node ' + (k < 4 ? 'blue' : 'purple') }); }).join('') +
      kw.box('dock', 24, 290, '<b>Inbound dock</b>', { w: 180, h: 44, cls: 'lgm-node gray' }) +
      kw.box('pack', 220, 290, '<b>Pack area</b>', { w: 180, h: 44, cls: 'lgm-node gray' }) +
      kw.box('addr', 24, 350, 'B-02-1 = aisle <b>B</b> · bay <b>02</b> · level <b>1</b>', { w: 376, cls: 'lgm-tag blue' }) +
      kw.box('rec', 420, 48, '', { w: 360, cls: 'card blue lgm-card' }) +
      kw.box('task', 420, 220, '', { w: 360, cls: 'card amber lgm-card' }) +
      kw.box('tok', 64, 296, '📦 ' + M_IN, { w: 90, h: 32, cls: 'lgm-tok amber' }) +
      kw.box('err', 420, 220, hd('✗ Wrong location') + li('Scanned <b>' + M_LOC[M_WRONG][0] + '</b>, expected <b>' + M_LOC[M_SRC][0] + '</b>. The handheld beeps and blocks the pick.', 'bad'), { w: 360, cls: 'card red lgm-card' }) +
      kw.moral('If it was not scanned, it did not happen'),
    steps: [
      { line: N4.at('h', 'what', 'addr'), say: 'The <b>WMS</b> keeps a map of every location. An address like <b>B-02-1</b> means aisle B, bay 02, level 1.', run: function (a) {
        kw.paint(a, W_CELLS + ' dock pack addr'); wCells(a, 0, M_T0, 'c' + M_DEST); kw.wires(a, '');
      }, wait: 3600 },
      { line: N4.at('what'), say: 'For each location it records the <b>SKU, quantity and expiry</b>. Here: ' + M_T0 + ' of TEA-500 in A-01-1.', run: function (a) {
        kw.paint(a, W_BASE); wCells(a, 0, M_T0, 'c0'); kw.wires(a, ''); a.text(kw.id('rec'), wRec(W_R1, M_T0, -1));
      }, wait: 3400 },
      { line: N4.at('h2', 'asn'), say: 'An <b>ASN</b> says ' + M_IN + ' TEA-500 (expiry ' + M_INEXP + ') are coming. The WMS creates a <b>receive task</b>.', run: function (a) {
        kw.paint(a, W_BASE + ' task tok'); wCells(a, 0, M_T0, ''); kw.wires(a, ''); a.move(kw.id('tok'), 64, 296);
        a.text(kw.id('rec'), wRec(W_R1, M_T0, -1));
        a.text(kw.id('task'), hd('Task · Receive') + li('ASN-0912: <b>' + M_IN + ' × TEA-500</b>, expiry ' + M_INEXP) + li('Count and check at the inbound dock'));
      }, wait: 3600 },
      { line: N4.at('put'), say: '<b>Directed put-away</b>: the WMS picks the location, an empty slot that fits, here <b>' + M_LOC[M_DEST][0] + '</b>.', run: function (a) {
        kw.paint(a, W_BASE + ' task tok'); wCells(a, 0, M_T0, 'c' + M_DEST); kw.wires(a, 'pw'); a.move(kw.id('tok'), 64, 296);
        a.text(kw.id('rec'), wRec(W_R1, M_T0, -1));
        a.text(kw.id('task'), hd('Task · Put-away') + li('Move <b>' + M_IN + ' × TEA-500</b> → <b>' + M_LOC[M_DEST][0] + '</b>') + li('Rule: empty, fits the pallet, close to the pick area'));
      }, wait: 3600 },
      { line: N4.at('scan'), say: 'The worker scans the <b>location</b>, then the <b>item</b>. Only then does the record change: TEA-500 total ' + M_T0 + ' → <b>' + M_T1 + '</b>.', run: function (a) {
        kw.paint(a, W_BASE + ' task tok'); wCells(a, M_IN, M_T0, 'c' + M_DEST); kw.wires(a, 'pw');
        a.move(kw.id('tok'), wCellX(M_DEST), wCellY(M_DEST) - 34);
        a.text(kw.id('rec'), wRec(W_R2, M_T1, 1));
        a.text(kw.id('task'), hd('RF scanner') + li('Scan location ' + M_LOC[M_DEST][0] + ' ✓', 'ok') + li('Scan item TEA-500 ✓ · qty ' + M_IN, 'ok'));
      }, wait: 3800 },
      { line: N4.at('h3', 'alloc'), say: 'Orders need ' + M_OUT + ' TEA-500. The WMS <b>allocates</b> by <b>FEFO</b>: the stock that expires first, in A-01-1.', run: function (a) {
        kw.paint(a, W_BASE + ' task'); wCells(a, M_IN, M_T0, 'c' + M_SRC); kw.wires(a, '');
        a.text(kw.id('rec'), wRec(W_R2, M_T1, 0));
        a.text(kw.id('task'), hd('Task · Pick') + li('Wave 3 needs <b>' + M_OUT + ' × TEA-500</b>') + li('FEFO: ' + M_LOC[M_SRC][3] + ' before ' + M_INEXP + ' → <b>' + M_LOC[M_SRC][0] + '</b>'));
      }, wait: 3800 },
      { line: N4.at('pick'), say: 'The picker scans A-01-1 and takes ' + M_OUT + '. The record drops to <b>' + M_A2 + '</b> there, <b>' + M_T2 + '</b> in total.', run: function (a) {
        kw.paint(a, W_BASE + ' task'); wCells(a, M_IN, M_A2, 'c' + M_SRC); kw.wires(a, '');
        a.text(kw.id('rec'), wRec(W_R3, M_T2, 0));
        a.text(kw.id('task'), hd('RF scanner') + li('Scan location ' + M_LOC[M_SRC][0] + ' ✓', 'ok') + li('Pick ' + M_OUT + ' ✓ · left ' + M_A2, 'ok'));
        a.send(kw.id('c' + M_SRC), kw.id('pack'), '6 × TEA');
      }, wait: 3600 },
      { line: N4.at('wrong'), say: 'If the picker scans the <b>wrong location</b>, the handheld stops them at once, before a wrong item reaches a customer.', run: function (a) {
        kw.paint(a, W_BASE + ' err'); wCells(a, M_IN, M_A2, 'c' + M_WRONG); kw.wires(a, '');
        a.text(kw.id('rec'), wRec(W_R3, M_T2, -1));
      }, wait: 3600 },
      { line: N4.at('rule'), say: 'The record is only as good as the scans. <b>If it was not scanned, it did not happen.</b>', run: function (a) {
        kw.paint(a, W_BASE + ' moral'); wCells(a, M_IN, M_A2, 'c' + M_SRC + ' c' + M_DEST); kw.wires(a, '');
        a.text(kw.id('rec'), wRec(W_R3, M_T2, -1));
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. Picking methods and pick rate ======================= */
  var N5 = notes('lg-picking', [
    ['h', '# Picking: the biggest labour cost in most DCs'],
    ['disc', 'Discrete: one picker, one order, one trip'],
    ['split', 'Time per line = travel + pick and scan + other'],
    ['batch', 'Batch: one trip collects several orders on a cart'],
    ['zone', 'Zone: each picker stays in one area; totes move on'],
    ['wave', 'Wave: release orders in groups timed to carrier cut-offs'],
    ['b1', ''],
    ['h2', '# Slotting'],
    ['abc', 'ABC: a few SKUs make most of the picks'],
    ['slot', 'Put A items close to packing, at waist height'],
    ['b2', ''],
    ['h3', '# Pick rate'],
    ['rate', 'Pick rate = lines picked ÷ labour hours'],
    ['cut', 'Cut walking, not picking']
  ]);
  /* seconds per order line: [travel, pick & scan, other] */
  var P_SEC = { disc: [40, 15, 5], batch: [20, 15, 5], slot: [10, 15, 5] };
  var pRate = function (r) { return 3600 / sum(r); };
  var P_R = [pRate(P_SEC.disc), pRate(P_SEC.batch), pRate(P_SEC.slot)];
  var P_TRAVEL = Math.round(100 * P_SEC.disc[0] / sum(P_SEC.disc));
  /* picks per SKU in one week, sorted */
  var P_FREQ = [450, 350, 60, 40, 30, 25, 20, 12, 8, 5];
  var P_TOT = sum(P_FREQ), P_A = Math.round(100 * (P_FREQ[0] + P_FREQ[1]) / P_TOT), P_ASKU = Math.round(100 * 2 / P_FREQ.length);
  if (P_R[0] !== 60 || P_R[1] !== 90 || P_R[2] !== 120 || P_TRAVEL !== 67 || P_TOT !== 1000 || P_A !== 80 || P_ASKU !== 20) throw new Error('lg-picking: data drifted');
  var kp = kit('p');
  var P_RACK = [80, 170, 260, 350];
  var P_PATH = {
    disc: 'M 90 362 L 140 362 L 140 96 L 140 362 L 320 362 L 320 120 L 320 362 L 150 362',
    batch: 'M 90 362 L 140 362 L 140 66 L 230 66 L 230 340 L 320 340 L 320 66 L 410 66 L 410 362 L 150 362',
    slot: 'M 90 362 L 140 362 L 140 296 L 230 296 L 230 362 L 150 362'
  };
  var P_PX = 5;   /* px per second in the time bars */
  var pBar = function (pre, y, secs) {
    var x = 470, out = '', lab = ['Travel', 'Pick', 'Other'], tone = ['red', 'blue', 'gray'];
    secs.forEach(function (s, k) { out += kp.box(pre + k, x, y, s >= 10 ? lab[k] + ' ' + s + ' s' : s + ' s', { w: s * P_PX, h: 40, cls: 'lgm-seg ' + tone[k] }); x += s * P_PX; });
    return out;
  };
  var P_MAP = 'r0 r1 r2 r3 pack';
  S.push({
    level: 'mid', id: 'lg-picking', title: 'Picking Methods and Pick Rate', pillar: 'Operations', file: 'picking.md',
    tag: 'Most picking time is <b>walking</b>; batch picking and smart <b>slotting</b> cut it.',
    code: N5.code,
    html: svg(kp.wire('wd', P_PATH.disc, { cls: 'lgm-wr lgm-thick' }) + kp.wire('wb', P_PATH.batch, { cls: 'lgm-wa lgm-thick' }) + kp.wire('ws', P_PATH.slot, { cls: 'lgm-wg lgm-thick' })) +
      P_RACK.map(function (x, k) { return kp.box('r' + k, x, 60, '<b>' + 'ABCD'.charAt(k) + '</b>', { w: 34, h: 270, cls: 'lgm-node gray' }); }).join('') +
      kp.box('pack', 20, 346, '<b>Pack</b>', { w: 66, h: 34, cls: 'lgm-node green' }) +
      kp.box('hot', 112, 270, '<b>A</b>', { w: 26, h: 50, cls: 'lgm-node amber lgm-on' }) +
      kp.box('hot2', 144, 270, '<b>A</b>', { w: 26, h: 50, cls: 'lgm-node amber lgm-on' }) +
      kp.box('lab', 30, 22, '', { w: 400, cls: 'lgm-tag gray' }) +
      kp.box('bh', 470, 60, 'Seconds per order line', { w: 310, cls: 'lgm-cap' }) +
      pBar('d', 90, P_SEC.disc) + pBar('b', 90, P_SEC.batch) + pBar('s', 90, P_SEC.slot) +
      kp.box('rt', 470, 142, '', { w: 310, cls: 'lgm-tag blue' }) +
      kp.box('zw', 470, 200, hd('Zone and wave') + li('<b>Zone</b>: each picker owns one area; totes travel between zones on a conveyor.') + li('<b>Wave</b>: orders are released in groups, timed so each carrier’s orders are ready before its cut-off.'), { w: 310, cls: 'card purple lgm-card' }) +
      kp.box('ah', 470, 54, 'Picks per SKU, one week', { w: 310, cls: 'lgm-cap' }) +
      P_FREQ.map(function (f, k) { return kp.box('f' + k, 470 + k * 31, 330 - Math.round(f * 0.5), '', { w: 26, h: Math.round(f * 0.5), cls: 'lgm-bar ' + (k < 2 ? 'amber' : k < 5 ? 'blue' : 'gray') }); }).join('') +
      kp.box('at', 470, 342, '<b>' + P_ASKU + '%</b> of SKUs (A) = <b>' + P_A + '%</b> of picks', { w: 310, cls: 'lgm-tag amber' }) +
      ['Discrete', 'Batch', 'Batch + slotting'].map(function (n, k) {
        return kp.box('cn' + k, 450, 112 + k * 64, n, { w: 120, h: 40, cls: 'lgm-blab' }) +
          kp.box('cb' + k, 580, 112 + k * 64, '<span>' + P_R[k] + '</span>', { w: P_R[k] * 1.6, h: 40, cls: 'lgm-bar ' + ['red', 'amber', 'green'][k] });
      }).join('') +
      kp.box('ch', 450, 70, 'Pick rate, lines per labour hour', { w: 330, cls: 'lgm-cap' }) +
      kp.moral('Cut walking, not picking'),
    steps: [
      { line: N5.at('h', 'disc'), say: '<b>Discrete picking</b>: one picker walks the aisles for one order, returns to packing, and starts again.', run: function (a) {
        kp.paint(a, P_MAP + ' lab'); kp.wires(a, 'wd'); a.text(kp.id('lab'), 'Discrete: <b>1 order</b> per trip');
      }, wait: 3400 },
      { line: N5.at('split'), say: 'Time one order line: <b>' + P_SEC.disc[0] + ' s walking</b>, ' + P_SEC.disc[1] + ' s picking and scanning, ' + P_SEC.disc[2] + ' s other. Walking is <b>' + P_TRAVEL + '%</b>.', run: function (a) {
        kp.paint(a, P_MAP + ' lab bh d0 d1 d2 rt'); kp.wires(a, 'wd'); a.text(kp.id('lab'), 'Discrete: <b>1 order</b> per trip');
        a.text(kp.id('rt'), sum(P_SEC.disc) + ' s per line → <b>' + P_R[0] + ' lines/h</b>');
      }, wait: 3800 },
      { line: N5.at('batch'), say: '<b>Batch picking</b>: one walk fills a cart with totes for 4 orders. Walking per line halves, so the rate rises to <b>' + P_R[1] + '</b>.', run: function (a) {
        kp.paint(a, P_MAP + ' lab bh b0 b1 b2 rt'); kp.wires(a, 'wb'); a.text(kp.id('lab'), 'Batch: <b>4 orders</b> per trip');
        a.text(kp.id('rt'), sum(P_SEC.batch) + ' s per line → <b>' + P_R[1] + ' lines/h</b>');
      }, wait: 3800 },
      { line: N5.at('zone', 'wave'), say: '<b>Zone</b> picking keeps each picker in one area; <b>waves</b> release orders in groups timed to each carrier’s cut-off.', run: function (a) {
        kp.paint(a, P_MAP + ' lab zw'); kp.wires(a, 'wb'); a.text(kp.id('lab'), 'Methods can be combined');
      }, wait: 3800 },
      { line: N5.at('h2', 'abc'), say: '<b>ABC analysis</b>: rank SKUs by picks. The top <b>' + P_ASKU + '%</b> of SKUs make <b>' + P_A + '%</b> of all picks.', run: function (a) {
        kp.paint(a, P_MAP + ' ah at f0 f1 f2 f3 f4 f5 f6 f7 f8 f9'); kp.wires(a, '');
      }, wait: 3800 },
      { line: N5.at('slot'), say: '<b>Slotting</b>: move the A items next to packing, at waist height. Most walks become very short.', run: function (a) {
        kp.paint(a, P_MAP + ' lab hot hot2 ah at f0 f1 f2 f3 f4 f5 f6 f7 f8 f9'); kp.wires(a, 'ws'); a.text(kp.id('lab'), 'A items in the first aisle, near packing');
        a.flash([kp.id('hot'), kp.id('hot2')]);
      }, wait: 3800 },
      { line: N5.at('slot', 'rate'), say: 'With batch picking and slotting, walking drops to <b>' + P_SEC.slot[0] + ' s</b> per line: <b>' + P_R[2] + ' lines per hour</b>.', run: function (a) {
        kp.paint(a, P_MAP + ' lab hot hot2 bh s0 s1 s2 rt'); kp.wires(a, 'ws'); a.text(kp.id('lab'), 'Batch + slotting');
        a.text(kp.id('rt'), sum(P_SEC.slot) + ' s per line → <b>' + P_R[2] + ' lines/h</b>');
      }, wait: 3800 },
      { line: N5.at('h3', 'rate'), say: '<b>Pick rate</b> = lines ÷ labour hours. The same people now pick <b>' + P_R[0] + ' → ' + P_R[1] + ' → ' + P_R[2] + '</b> lines an hour.', run: function (a) {
        kp.paint(a, P_MAP + ' hot hot2 ch cn0 cn1 cn2 cb0 cb1 cb2'); kp.wires(a, 'ws');
      }, wait: 3800 },
      { line: N5.at('cut'), say: 'The pick itself did not get faster. The gain came from <b>less walking</b>.', run: function (a) {
        kp.paint(a, P_MAP + ' hot hot2 ch cn0 cn1 cn2 cb0 cb1 cb2 moral'); kp.wires(a, 'ws');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Systems map and logistics KPIs ======================= */
  var N6 = notes('lg-systems-kpis', [
    ['h', '# Systems map'],
    ['oms', 'OMS / e-commerce: takes the customer order'],
    ['erp', 'ERP: item master, purchasing, finance, billing'],
    ['wms', 'WMS: stock and tasks inside the building'],
    ['tms', 'TMS: plans loads, books carriers, tracks shipments'],
    ['car', 'Carrier: moves the goods, sends tracking events and POD'],
    ['b1', ''],
    ['h2', '# KPIs for one week'],
    ['otd', 'On-time delivery = on-time orders ÷ orders'],
    ['acc', 'Order accuracy = error-free orders ÷ orders'],
    ['rate', 'Pick rate = lines ÷ picking hours'],
    ['cpo', 'Cost per order = total cost ÷ orders'],
    ['inv', 'Inventory accuracy = correct locations ÷ counted'],
    ['d2s', 'Dock-to-stock = average hours from arrival to stored'],
    ['b2', ''],
    ['data', 'Every KPI is built from system events: bad scans, bad KPIs']
  ]);
  /* [key, name, sub, x, y, tone] */
  var K_SYS = [
    ['cust', 'Customer', 'Places the order', 20, 150, 'gray'],
    ['oms', 'OMS', 'Online shop orders', 200, 50, 'blue'],
    ['erp', 'ERP', 'Items, money', 200, 260, 'purple'],
    ['wms', 'WMS', 'Stock, tasks', 400, 150, 'amber'],
    ['sup', 'Supplier', 'Sends goods + ASN', 400, 320, 'gray'],
    ['tms', 'TMS', 'Loads, carriers', 600, 50, 'green'],
    ['car', 'Carrier', 'Trucks, tracking', 600, 260, 'red']
  ];
  var K_BW = 160, K_BH = 62;
  var kPos = {}; K_SYS.forEach(function (s) { kPos[s[0]] = s; });
  var kc = function (k, side) {
    var s = kPos[k], x = s[3], y = s[4];
    return side === 'r' ? [x + K_BW, y + K_BH / 2] : side === 'l' ? [x, y + K_BH / 2] : side === 't' ? [x + K_BW / 2, y] : [x + K_BW / 2, y + K_BH];
  };
  var kLine = function (p, q) { return 'M ' + p[0] + ' ' + p[1] + ' L ' + q[0] + ' ' + q[1]; };
  /* [wire key, from, side, to, side] */
  var K_WIRE = [
    ['e1', 'cust', 'r', 'oms', 'l'], ['e2', 'oms', 'r', 'wms', 'l'], ['e3', 'erp', 'r', 'wms', 'l'], ['e4', 'sup', 't', 'wms', 'b'],
    ['e5', 'wms', 'r', 'tms', 'l'], ['e6', 'tms', 'b', 'car', 't'], ['e7', 'car', 'l', 'wms', 'r']
  ];
  /* one week at Kumo Mart's DC */
  var K_ORD = 5000, K_ONTIME = 4750, K_ERR = 25, K_LINES = 18000, K_HRS = 200, K_COST = 3000000, K_LOCS = 500, K_LOCOK = 485, K_D2S = [3, 5, 4, 6];
  var K_V = {
    otd: (100 * K_ONTIME / K_ORD).toFixed(1), acc: (100 * (K_ORD - K_ERR) / K_ORD).toFixed(1), rate: K_LINES / K_HRS,
    cpo: K_COST / K_ORD, inv: (100 * K_LOCOK / K_LOCS).toFixed(1), d2s: (sum(K_D2S) / K_D2S.length).toFixed(1)
  };
  if (K_V.otd !== '95.0' || K_V.acc !== '99.5' || K_V.rate !== 90 || K_V.cpo !== 600 || K_V.inv !== '97.0' || K_V.d2s !== '4.5') throw new Error('lg-systems-kpis: data drifted');
  /* [key, name, value, formula, source, example target, tone] */
  var K_TILE = [
    ['otd', 'On-time delivery', K_V.otd + '%', num(K_ONTIME) + ' ÷ ' + num(K_ORD), 'TMS + carrier events', 'Target 98%', 'red'],
    ['acc', 'Order accuracy', K_V.acc + '%', num(K_ORD - K_ERR) + ' ÷ ' + num(K_ORD), 'WMS + complaints', 'Target 99.8%', 'amber'],
    ['rate', 'Pick rate', K_V.rate + ' lines/h', num(K_LINES) + ' ÷ ' + K_HRS + ' h', 'WMS scans + time clock', 'Target 85', 'green'],
    ['cpo', 'Cost per order', yen(K_V.cpo), yen(K_COST) + ' ÷ ' + num(K_ORD), 'ERP finance', 'Target ¥650', 'green'],
    ['inv', 'Inventory accuracy', K_V.inv + '%', K_LOCOK + ' ÷ ' + K_LOCS + ' locations', 'WMS cycle counts', 'Target 99%', 'red'],
    ['d2s', 'Dock-to-stock', K_V.d2s + ' h', '(' + K_D2S.join(' + ') + ') ÷ ' + K_D2S.length, 'WMS receipts', 'Target 8 h', 'green']
  ];
  var kk = kit('k');
  var K_NODES = K_SYS.map(function (s) { return 'n' + s[0]; }).join(' ');
  var K_TILES = K_TILE.map(function (t) { return 't' + t[0]; });
  S.push({
    level: 'mid', id: 'lg-systems-kpis', title: 'Systems Map and Logistics KPIs', pillar: 'Data & KPIs', file: 'systems.md',
    tag: 'Orders, ASNs and tracking events flow between <b>OMS, ERP, WMS, TMS and carriers</b>; KPIs are built from those events.',
    code: N6.code,
    html: svg(K_WIRE.map(function (w) {
        var p = kc(w[1], w[2]), q = kc(w[3], w[4]);
        if (w[0] === 'e7') { p = [p[0], p[1] + 8]; q = [q[0], q[1] + 12]; }
        if (w[0] === 'e5') { p = [p[0], p[1] - 8]; }
        return kk.wire(w[0], kLine(p, q), { cls: w[0] === 'e7' ? 'lgm-wr' : '' });
      }).join('')) +
      K_SYS.map(function (s) { return kk.box('n' + s[0], s[3], s[4], '<b>' + s[1] + '</b><small>' + s[2] + '</small>', { w: K_BW, h: K_BH, cls: 'lgm-node ' + s[5] }); }).join('') +
      K_TILE.map(function (t, k) {
        return kk.box('t' + t[0], 16 + (k % 3) * 258, 46 + Math.floor(k / 3) * 166, hd(t[1]) + '<div class="lgm-big">' + t[2] + '</div>' +
          '<div class="lgm-ax">' + t[3] + '</div><div class="row"><span class="chip">' + t[4] + '</span></div><div class="lgm-ax">' + t[5] + '</div>', { w: 250, h: 156, cls: 'card gray lgm-card lgm-kpi' });
      }).join('') +
      kk.moral('Every KPI is built from system events', 392),
    steps: [
      { line: N6.at('h', 'oms', 'erp', 'wms', 'tms', 'car'), say: 'A typical systems map: <b>OMS</b> for orders, <b>ERP</b> for items and money, <b>WMS</b> inside the building, <b>TMS</b> for transport, and the <b>carrier</b>.', run: function (a) {
        kk.paint(a, K_NODES); kk.wires(a, 'e1 e2 e3 e4 e5 e6 e7'); kk.mark(a, K_NODES, '', 'lgm-on');
      }, wait: 4200 },
      { line: N6.at('oms'), say: 'A customer orders online. The <b>OMS</b> checks payment and sends the order to the WMS.', run: function (a) {
        kk.paint(a, K_NODES); kk.wires(a, 'e1 e2 e3 e4 e5 e6 e7'); kk.mark(a, K_NODES, 'ncust noms nwms', 'lgm-on');
        a.send(kk.id('ncust'), kk.id('noms'), 'Order'); a.later(700, function () { a.send(kk.id('noms'), kk.id('nwms'), 'Order'); });
      }, wait: 3600 },
      { line: N6.at('erp', 'wms'), say: 'The <b>ERP</b> owns the item master (sizes, weights); the supplier sends an <b>ASN</b>. The WMS owns stock <b>by location</b>.', run: function (a) {
        kk.paint(a, K_NODES); kk.wires(a, 'e1 e2 e3 e4 e5 e6 e7'); kk.mark(a, K_NODES, 'nerp nsup nwms', 'lgm-on');
        a.send(kk.id('nerp'), kk.id('nwms'), 'Items'); a.send(kk.id('nsup'), kk.id('nwms'), 'ASN');
      }, wait: 3800 },
      { line: N6.at('tms'), say: 'When the order is packed, the WMS sends a <b>shipment</b> (weight, size, address). The <b>TMS</b> chooses a carrier and books it.', run: function (a) {
        kk.paint(a, K_NODES); kk.wires(a, 'e1 e2 e3 e4 e5 e6 e7'); kk.mark(a, K_NODES, 'nwms ntms ncar', 'lgm-on');
        a.send(kk.id('nwms'), kk.id('ntms'), 'Shipment'); a.later(700, function () { a.send(kk.id('ntms'), kk.id('ncar'), 'Booking'); });
      }, wait: 3800 },
      { line: N6.at('car'), say: 'The carrier sends <b>tracking events</b> and a <b>proof of delivery</b> (POD) back. These events feed on-time KPIs and billing.', run: function (a) {
        kk.paint(a, K_NODES); kk.wires(a, 'e1 e2 e3 e4 e5 e6 e7'); kk.mark(a, K_NODES, 'ncar nwms', 'lgm-on');
        a.send(kk.id('ncar'), kk.id('nwms'), 'POD', 'ok');
      }, wait: 3800 },
      { line: N6.at('h2', 'otd'), say: 'One week at the DC: ' + num(K_ONTIME) + ' of ' + num(K_ORD) + ' orders arrived on time, so <b>on-time delivery is ' + K_V.otd + '%</b>, below the 98% target.', run: function (a) {
        kk.paint(a, K_TILES[0]); kk.wires(a, ''); kk.tone(a, K_TILES[0], 'red');
      }, wait: 3800 },
      { line: N6.at('acc', 'rate'), say: '<b>Order accuracy</b> ' + K_V.acc + '% (' + K_ERR + ' orders had an error) and <b>pick rate</b> ' + K_V.rate + ' lines per hour.', run: function (a) {
        kk.paint(a, K_TILES.slice(0, 3).join(' ')); kk.wires(a, ''); kk.tone(a, K_TILES[0], 'red'); kk.tone(a, K_TILES[1], 'amber'); kk.tone(a, K_TILES[2], 'green');
      }, wait: 3800 },
      { line: N6.at('cpo', 'inv', 'd2s'), say: '<b>Cost per order</b> ' + yen(K_V.cpo) + ', <b>inventory accuracy</b> ' + K_V.inv + '%, <b>dock-to-stock</b> ' + K_V.d2s + ' hours. Two KPIs are red.', run: function (a) {
        kk.paint(a, K_TILES.join(' ')); kk.wires(a, '');
        K_TILE.forEach(function (t, k) { kk.tone(a, K_TILES[k], t[6]); });
      }, wait: 4200 },
      { line: N6.at('data'), say: 'Each tile comes from <b>system events</b>. Missed scans or late carrier events make the KPI wrong, not just the work.', run: function (a) {
        kk.paint(a, K_TILES.join(' ') + ' moral'); kk.wires(a, '');
        K_TILE.forEach(function (t, k) { kk.tone(a, K_TILES[k], t[6]); });
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lg-wms': {
      facts: [
        ['WMS (倉庫管理システム)', 'Software that tracks stock by location and directs warehouse tasks.'],
        ['RF / handheld', 'A barcode scanner with a screen that shows tasks and confirms each move.'],
        ['Directed put-away', 'The WMS chooses the storage location by rules (space, size, nearness).'],
        ['FIFO / FEFO', 'First in, first out / first expired, first out: rules for which stock to pick first.'],
        ['Lot and expiry', 'Batch number and best-before date tracked per location, vital for food and medicine.']
      ],
      pitfalls: [
        'Letting staff "fix" stock in the system without a count: the record drifts from reality.',
        'Bad master data (wrong case size or weight): put-away rules choose locations that do not fit.',
        'Allowing manual overrides of the scan "just this once": the exceptions become the norm.'
      ],
      uses: [
        'Finding all stock of a recalled lot within minutes.',
        'Guiding new temporary staff through tasks during peak season.',
        'Giving clients of a 3PL a live view of their stock.'
      ],
      interview: [
        { q: 'What is the difference between ERP stock and WMS stock?', a: 'The ERP usually holds stock per site for finance and planning. The WMS holds stock per location, lot and status inside the building and runs the tasks. They are reconciled regularly.' },
        { q: 'Why use FEFO instead of FIFO for food?', a: 'Goods do not always arrive in expiry order. FEFO ships the earliest expiry first, so less stock expires on the shelf and customers get enough shelf life.' }
      ]
    },
    'lg-picking': {
      facts: [
        ['Order line', 'One SKU on one order, whatever the quantity; the usual unit for pick rate.'],
        ['Batch picking', 'One trip picks several orders at once into separate totes.'],
        ['Zone picking', 'Pickers stay in one area; orders travel between zones.'],
        ['Wave picking', 'Orders released in timed groups, often per carrier or route.'],
        ['ABC / slotting', 'Ranking SKUs by picks and placing fast movers in the best locations.']
      ],
      pitfalls: [
        'Comparing pick rates between sites with different order profiles (lines per order, item size).',
        'Slotting once and never again: demand changes with seasons and promotions.',
        'Batching so many orders that sorting them at packing takes longer than the walk it saved.'
      ],
      uses: [
        'Choosing a picking method for a new e-commerce client.',
        'Re-slotting before the year-end peak.',
        'Setting fair productivity targets for each zone.'
      ],
      interview: [
        { q: 'How would you raise pick rate without buying robots?', a: 'Measure where time goes. Usually walking dominates, so batch or zone pick, re-slot fast movers near packing, and fix waiting time between waves.' },
        { q: 'Why measure pick rate in lines and not units?', a: 'Each line needs a walk, a search and a scan; picking 10 units of one SKU takes little longer than 1. Lines reflect the work better.' }
      ]
    },
    'lg-systems-kpis': {
      facts: [
        ['OMS', 'Order management system: captures and routes customer orders.'],
        ['TMS (輸配送管理システム)', 'Transport management system: load planning, carrier booking, tracking, freight bills.'],
        ['POD', 'Proof of delivery: signature, photo or scan confirming the delivery.'],
        ['EDI / API', 'The way systems exchange orders, ASNs and events; older EDI and newer APIs both common.'],
        ['SLA', 'Service level agreement: the KPI targets a 3PL promises its client.']
      ],
      pitfalls: [
        'Measuring on-time against the promised ship date but not the delivery the customer saw.',
        'Defining a KPI differently at each site, so they cannot be compared.',
        'Reporting only averages: one terrible day hides inside a good weekly number.'
      ],
      uses: [
        'Designing the integration for a new client onboarding.',
        'Building a weekly KPI review with a 3PL.',
        'Linking a KPI drop back to the system event that caused it.'
      ],
      interview: [
        { q: 'Which system is the source of truth for stock by location?', a: 'The WMS. The ERP holds financial stock per site, and the two are reconciled, but tasks and locations live in the WMS.' },
        { q: 'What KPIs would you put on a warehouse dashboard?', a: 'On-time shipping or delivery, order accuracy, pick rate (lines per hour), cost per order, inventory accuracy and dock-to-stock time, each with a clear formula and target.' }
      ]
    }
  });
})();
