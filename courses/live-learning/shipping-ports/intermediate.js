/* Shipping & Ports track: Intermediate lessons (level 'mid'): the milestones of one import box, the IT systems
 * and messages of a port (sample architecture), and the KPIs of a container terminal.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples; prices are example prices.
 * CSS: core.css (shared shp-) + intermediate.css (shp2-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="shp-li' + (c ? ' shp-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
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
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'shp2-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral shp-moral hidden' }); },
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

  /* ======================= 1. The journey of an import box ======================= */
  var N1 = notes('sp-box-journey', [
    ['h', '# Nine milestones of one import box'],
    ['book', '1 Booking: the line confirms space and releases an empty box'],
    ['gin', '2 Gate-in: the packed box enters the export terminal'],
    ['load', '3 Loaded on board; the ship sails'],
    ['bl', '4 Bill of lading issued; documents go to the buyer'],
    ['dis', '5 Discharged at the import terminal'],
    ['cus', '6 Customs release: the import declaration is cleared'],
    ['do', '7 Delivery order: the line releases the box (freight paid)'],
    ['gout', '8 Gate-out on a truck to the consignee'],
    ['mt', '9 Empty box returned to the depot'],
    ['b1', ''],
    ['h2', '# Every milestone is an event'],
    ['ev', 'Some system records it: what, which box, where, when'],
    ['b2', ''],
    ['h3', '# Import dwell time'],
    ['dw', 'Dwell = gate-out time − discharge time']
  ]);
  /* box KMLU 482931 (fictional) from Shanghai to Tokyo; time = [day, hour, minute], day 0 = sailing day */
  var EV = [
    ['book', 'Booking confirmed', 'Line booking system', 'Shanghai', [-10, 9, 0]],
    ['gin', 'Gate-in (full)', 'Terminal TOS', 'Shanghai terminal', [-2, 14, 20]],
    ['load', 'Loaded on board', 'Terminal TOS', 'Shanghai terminal', [-1, 3, 10]],
    ['bl', 'B/L issued', 'Line documentation', 'Shanghai', [0, 10, 0]],
    ['dis', 'Discharged', 'Terminal TOS', 'Tokyo terminal', [18, 6, 40]],
    ['cus', 'Customs release', 'Customs system', 'Tokyo', [19, 11, 0]],
    ['do', 'Delivery order', 'Line documentation', 'Tokyo', [19, 15, 30]],
    ['gout', 'Gate-out (full)', 'Terminal gate', 'Tokyo terminal', [21, 9, 40]],
    ['mt', 'Empty returned', 'Depot system', 'Tokyo depot', [23, 13, 0]]
  ];
  var hrs = function (t) { return t[0] * 24 + t[1] + t[2] / 60; };
  var stamp = function (t) { return 'Day ' + (t[0] < 0 ? '−' + (-t[0]) : t[0]) + ' · ' + (t[1] < 10 ? '0' : '') + t[1] + ':' + (t[2] < 10 ? '0' : '') + t[2]; };
  var J_DWELL = Math.round(hrs(EV[7][4]) - hrs(EV[4][4])), J_SEA = EV[4][4][0] - EV[3][4][0];
  if (J_DWELL !== 75 || J_SEA !== 18 || EV.length !== 9) throw new Error('sp-box-journey: data drifted');
  var k1 = kit('j');
  /* node positions: row 1 left to right (export), row 2 right to left (import) */
  var J_POS = [[30, 30], [225, 30], [420, 30], [615, 30], [640, 176], [485, 176], [330, 176], [175, 176], [20, 176]];
  var J_W = [150, 150, 150, 150, 140, 140, 140, 140, 140];
  var J_TONE = ['blue', 'blue', 'blue', 'purple', 'green', 'red', 'purple', 'green', 'gray'];
  var J_NAME = ['Booking', 'Gate-in', 'Loaded &amp; sailed', 'B/L issued', 'Discharged', 'Customs release', 'Delivery order', 'Gate-out', 'Empty return'];
  var jNodes = EV.map(function (e, k) { return 'n' + k; }).join(' ');
  var jUpto = function (n) { var o = []; for (var k = 0; k < n; k++) o.push('n' + k); return o.join(' '); };
  var jBox = function (a, k) { var p = J_POS[k]; a.move(k1.id('box'), p[0] + J_W[k] / 2 - 18, p[1] - 14); };
  var jStat = function (a, k, extra) {
    var e = EV[k];
    a.text(k1.id('stat'), hd('Event ' + (k + 1) + ' of 9 · box KMLU 482931') + fld('What', e[1]) + fld('Where', e[3]) + fld('When', stamp(e[4])) + fld('Recorded by', e[2]) + (extra || ''));
  };
  var jOn = function (a, n) { k1.mark(a, jNodes, jUpto(n), 'shp-on'); };
  var J_ROW = EV.map(function (e) {
    return '<tr><td>' + e[1] + '</td><td>' + e[3] + '</td><td class="shp-n">' + stamp(e[4]) + '</td><td>' + e[2] + '</td></tr>';
  }).join('');
  S.push({
    level: 'mid', id: 'sp-box-journey', title: 'The Journey of an Import Box', pillar: 'Processes', file: 'box-journey.md',
    tag: 'One box passes <b>nine milestones</b>, and each one is an <b>event</b> some system records.',
    code: N1.code,
    html: svg(
        k1.wire('r1', 'M 180 59 L 225 59 M 375 59 L 420 59 M 570 59 L 615 59', { cls: 'shp-wb' }) +
        k1.wire('sea', 'M 765 76 C 800 104 800 150 780 190', { cls: 'shp-wb shp-thick' }) +
        k1.wire('r2', 'M 640 205 L 625 205 M 485 205 L 470 205 M 330 205 L 315 205 M 175 205 L 160 205', { cls: 'shp-wg' })) +
      EV.map(function (e, k) {
        return k1.box('n' + k, J_POS[k][0], J_POS[k][1], '<b>' + J_NAME[k] + '</b><small>' + e[3] + '</small>', { w: J_W[k], h: 58, cls: 'shp-node ' + J_TONE[k] });
      }).join('') +
      k1.box('days', 630, 118, J_SEA + ' days at sea', { w: 120, cls: 'shp-tag blue' }) +
      k1.box('box', 90, 32, 'BOX', { w: 36, h: 18, cls: 'shp-tok amber' }) +
      k1.box('stat', 20, 256, '', { w: 760, cls: 'card gray shp-card shp2-stat' }) +
      k1.box('log', 20, 24, hd('Event log for box KMLU 482931') +
        '<table class="shp-tbl"><tr><th>Event</th><th>Where</th><th class="shp-n">When</th><th>Recorded by</th></tr>' + J_ROW + '</table>', { w: 760, cls: 'card blue shp-card' }) +
      k1.box('dwl', 20, 330, 'Discharged ' + stamp(EV[4][4]) + ' → gate-out ' + stamp(EV[7][4]) + ' = <b>' + J_DWELL + ' hours</b> import dwell', { w: 760, cls: 'shp-tag amber' }) +
      k1.moral('A box moves only when every party has said yes'),
    steps: [
      { line: N1.at('h', 'book'), say: 'A shipper in Shanghai <b>books</b> space with a line. The line confirms and releases an <b>empty box</b> from its depot.', run: function (a) {
        k1.paint(a, jNodes + ' box stat'); k1.wires(a, 'r1 sea r2'); jOn(a, 1); jBox(a, 0); jStat(a, 0);
      }, wait: 3600 },
      { line: N1.at('gin'), say: 'The shipper packs the box and a truck brings it to the export terminal. The gate records <b>gate-in</b>, the first event the terminal owns.', run: function (a) {
        k1.paint(a, jNodes + ' box stat'); k1.wires(a, 'r1 sea r2'); jOn(a, 2); jBox(a, 1); jStat(a, 1);
      }, wait: 3600 },
      { line: N1.at('load'), say: 'A quay crane <b>loads</b> the box into its planned slot, and the ship sails on its loop.', run: function (a) {
        k1.paint(a, jNodes + ' box stat'); k1.wires(a, 'r1 sea r2'); jOn(a, 3); jBox(a, 2); jStat(a, 2);
      }, wait: 3400 },
      { line: N1.at('bl'), say: 'The line issues the <b>bill of lading</b>. The documents travel to the buyer while the box is at sea for ' + J_SEA + ' days.', run: function (a) {
        k1.paint(a, jNodes + ' box stat days'); k1.wires(a, 'r1 sea r2'); jOn(a, 4); jBox(a, 3); jStat(a, 3);
      }, wait: 3800 },
      { line: N1.at('dis'), say: 'In Tokyo the box is <b>discharged</b> and stacked in the yard. The dwell clock starts now.', run: function (a) {
        k1.paint(a, jNodes + ' box stat days'); k1.wires(a, 'r1 sea r2'); jOn(a, 5); jBox(a, 4); jStat(a, 4);
      }, wait: 3400 },
      { line: N1.at('cus', 'do'), say: 'Two locks must open: <b>customs</b> clears the import declaration, and the line issues a <b>delivery order</b> once freight is paid.', run: function (a) {
        k1.paint(a, jNodes + ' box stat days'); k1.wires(a, 'r1 sea r2'); jOn(a, 7); jBox(a, 6);
        jStat(a, 6, li('Customs release: done (' + stamp(EV[5][4]) + ')', 'ok') + li('Delivery order: done (' + stamp(EV[6][4]) + ')', 'ok'));
      }, wait: 4200 },
      { line: N1.at('gout', 'mt'), say: 'Only then may a truck collect it: <b>gate-out</b>. After unpacking, the empty goes back to a depot and the journey ends.', run: function (a) {
        k1.paint(a, jNodes + ' box stat days'); k1.wires(a, 'r1 sea r2'); jOn(a, 9); jBox(a, 7); a.later(900, function () { jBox(a, 8); });
        jStat(a, 8);
      }, wait: 4000 },
      { line: N1.at('h2', 'ev'), say: 'Each milestone is a status <b>event</b> written by a different system: the line, the terminal, customs, the depot. Together they are the box\'s story.', run: function (a) {
        k1.paint(a, 'log'); k1.wires(a, '');
      }, wait: 4200 },
      { line: N1.at('h3', 'dw'), say: 'Two events give a key KPI: <b>import dwell</b> = gate-out − discharge = <b>' + J_DWELL + ' hours</b>. Long dwell fills the yard.', run: function (a) {
        k1.paint(a, 'log dwl moral'); k1.wires(a, '');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Port IT: systems and messages ======================= */
  var N2 = notes('sp-port-systems', [
    ['h', '# The terminal\'s brain'],
    ['tos', 'TOS (terminal operating system): berth, yard and crane plans'],
    ['b1', ''],
    ['h2', '# Messages before the ship arrives'],
    ['bap', 'BAPLIE: the bay plan, which box sits in which slot'],
    ['cop', 'COPRAR: the list of boxes to load and discharge'],
    ['b2', ''],
    ['h3', '# During and after the call'],
    ['wo', 'Work orders go to cranes and yard machines'],
    ['coa', 'COARRI: report of boxes actually loaded and discharged'],
    ['b3', ''],
    ['h4', '# Around the terminal'],
    ['cus', 'Customs system: declarations in, release out'],
    ['pcs', 'Port community system: one hub instead of many links'],
    ['gate', 'Gate: cameras read numbers; CODECO reports gate-in/out'],
    ['data', 'Data platform: events become KPIs and AI forecasts']
  ]);
  var A_N = 6, A_P2P = A_N * (A_N - 1) / 2, A_HUB = A_N;
  if (A_P2P !== 15 || A_HUB !== 6) throw new Error('sp-port-systems: data drifted');
  var k2 = kit('s');
  var A_NODE = [
    ['line', 20, 40, 'Shipping line', 'booking · stowage plan', 'blue'],
    ['fwd', 20, 190, 'Forwarder / broker', 'bookings · declarations', 'purple'],
    ['cus', 20, 330, 'Customs system', 'declarations · release', 'red'],
    ['pcs', 315, 330, 'Port community system', 'one shared hub', 'amber'],
    ['tos', 300, 172, 'Terminal operating system', 'berth · yard · crane plans', 'green'],
    ['eq', 610, 40, 'Cranes &amp; yard machines', 'work orders on screen', 'gray'],
    ['gate', 610, 190, 'Gate cameras (OCR)', 'read box &amp; truck numbers', 'gray'],
    ['data', 610, 330, 'Data platform', 'events → KPIs, AI', 'purple']
  ];
  var aAll = A_NODE.map(function (n) { return n[0]; }).join(' ');
  var aInfo = function (a, h, rows) { a.text(k2.id('info'), hd(h) + rows.map(function (r) { return li(r); }).join('')); };
  var A_W = 'wl weq wg wf wc wp wd';
  S.push({
    level: 'mid', id: 'sp-port-systems', title: 'Port IT: Systems and Messages', pillar: 'Systems', file: 'port-systems.md',
    tag: 'A terminal runs on one <b>TOS</b>, fed and read by many partners through <b>standard messages</b>.',
    code: N2.code,
    html: svg(
        k2.wire('wl', 'M 190 71 L 300 192', { cls: 'shp-wb' }) +
        k2.wire('weq', 'M 500 192 L 610 71', { cls: 'shp-wl' }) +
        k2.wire('wg', 'M 610 221 L 500 221', { cls: 'shp-wl' }) +
        k2.wire('wf', 'M 190 221 L 340 330', { cls: 'shp-wa' }) +
        k2.wire('wc', 'M 190 361 L 315 361', { cls: 'shp-wr' }) +
        k2.wire('wp', 'M 400 330 L 400 256', { cls: 'shp-wa' }) +
        k2.wire('wd', 'M 500 250 L 610 352', { cls: 'shp-wl' })) +
      A_NODE.map(function (n) {
        return k2.box(n[0], n[1], n[2], '<b>' + n[3] + '</b><small>' + n[4] + '</small>', { w: n[0] === 'tos' ? 200 : 170, h: n[0] === 'tos' ? 84 : 62, cls: 'shp-node ' + n[5] });
      }).join('') +
      k2.box('info', 222, 20, '', { w: 356, cls: 'card gray shp-card shp2-info' }) +
      k2.moral('Get the events and messages right, and every system can trust the data'),
    steps: [
      { line: N2.at('h', 'tos'), say: 'At the centre sits the <b>terminal operating system</b> (TOS). It plans which berth a ship gets, where each box is stacked, and what every crane does next.', run: function (a) {
        k2.paint(a, 'tos info'); k2.wires(a, ''); k2.mark(a, aAll, 'tos', 'shp-on');
        aInfo(a, 'TOS plans', ['Berth plan: which ship, which quay, when', 'Yard plan: a slot for every box', 'Crane plan: the order of every lift']);
      }, wait: 3800 },
      { line: N2.at('h2', 'bap'), say: 'Before arrival, the line sends a <b>BAPLIE</b>: the bay plan saying which box sits in which slot on the ship.', run: function (a) {
        k2.paint(a, 'tos line info'); k2.wires(a, 'wl'); k2.mark(a, aAll, 'line', 'shp-on');
        a.send(k2.id('line'), k2.id('tos'), 'BAPLIE');
        aInfo(a, 'UN/EDIFACT messages', ['Standard formats every line and terminal can read', '<b>BAPLIE</b> = bay plan (what is on board, where)']);
      }, wait: 3800 },
      { line: N2.at('cop'), say: 'A <b>COPRAR</b> lists the boxes to discharge here and to load. The TOS now plans the crane sequence and the yard slots.', run: function (a) {
        k2.paint(a, 'tos line info'); k2.wires(a, 'wl'); k2.mark(a, aAll, 'tos', 'shp-on');
        a.send(k2.id('line'), k2.id('tos'), 'COPRAR');
        aInfo(a, 'Plan the call', ['<b>COPRAR</b> = load and discharge lists', 'TOS builds the crane sequence', 'Yard slots chosen for each box']);
      }, wait: 3800 },
      { line: N2.at('h3', 'wo', 'coa'), say: 'During the call, <b>work orders</b> flow to crane and yard machine screens. Afterwards the TOS sends a <b>COARRI</b>: what was really moved.', run: function (a) {
        k2.paint(a, 'tos line eq info'); k2.wires(a, 'wl weq'); k2.mark(a, aAll, 'eq', 'shp-on');
        a.send(k2.id('tos'), k2.id('eq'), 'work order');
        a.later(1200, function () { a.send(k2.id('tos'), k2.id('line'), 'COARRI'); });
        aInfo(a, 'Execute and report', ['Each lift is confirmed on the machine screen', '<b>COARRI</b> = loaded and discharged report', 'The line updates its own records']);
      }, wait: 4200 },
      { line: N2.at('h4', 'cus'), say: 'The forwarder files the import declaration with the <b>customs system</b> (in Japan, NACCS). The release decision must reach the terminal.', run: function (a) {
        k2.paint(a, 'tos line eq fwd cus pcs info'); k2.wires(a, 'wl weq wf wc wp'); k2.mark(a, aAll, 'cus', 'shp-on');
        a.send(k2.id('fwd'), k2.id('cus'), 'declaration');
        a.later(1100, function () { a.send(k2.id('cus'), k2.id('pcs'), 'release'); });
        aInfo(a, 'Customs', ['Declaration: goods, value, HS code', 'Risk check, then <b>release</b>', 'No release, no gate-out']);
      }, wait: 4200 },
      { line: N2.at('pcs'), say: 'With ' + A_N + ' parties, linking each pair needs <b>' + A_P2P + '</b> interfaces. A <b>port community system</b> is one hub: just ' + A_HUB + ' links.', run: function (a) {
        k2.paint(a, 'tos line eq fwd cus pcs info'); k2.wires(a, 'wl weq wf wc wp'); k2.mark(a, aAll, 'pcs', 'shp-on');
        a.send(k2.id('pcs'), k2.id('tos'), 'release');
        aInfo(a, 'Why a hub', ['Point to point: n × (n − 1) ÷ 2 = <b>' + A_P2P + '</b> links', 'Through one hub: <b>' + A_HUB + '</b> links', 'Each party connects once']);
      }, wait: 4400 },
      { line: N2.at('gate'), say: 'At the gate, <b>cameras</b> read the box and truck numbers. The TOS checks release and booking, then sends a <b>CODECO</b> gate report to the line.', run: function (a) {
        k2.paint(a, 'tos line eq fwd cus pcs gate info'); k2.wires(a, 'wl weq wg wf wc wp'); k2.mark(a, aAll, 'gate', 'shp-on');
        a.send(k2.id('gate'), k2.id('tos'), 'box no.');
        a.later(1100, function () { a.send(k2.id('tos'), k2.id('line'), 'CODECO'); });
        aInfo(a, 'Gate', ['OCR reads the numbers, no paper', 'Checks: release, delivery order, booking', '<b>CODECO</b> = gate-in / gate-out report']);
      }, wait: 4200 },
      { line: N2.at('data'), say: 'Every event also lands in a <b>data platform</b>. That is where dwell, crane rates and gate times are measured, and where AI forecasts are trained.', run: function (a) {
        k2.paint(a, aAll + ' info'); k2.wires(a, A_W); k2.mark(a, aAll, 'data', 'shp-on');
        a.send(k2.id('tos'), k2.id('data'), 'events');
        aInfo(a, 'Data platform', ['One copy of every event', 'KPI dashboards', 'Forecasts: arrival times, yard load']);
      }, wait: 4200 },
      { line: N2.at('tos', 'pcs', 'data'), say: 'That is the whole picture: one TOS, standard messages, a shared hub, and a data layer. Most port IT projects change one piece of it.', run: function (a) {
        k2.paint(a, aAll + ' info moral'); k2.wires(a, A_W); k2.mark(a, aAll, '', 'shp-on');
        aInfo(a, 'Sample architecture', ['Partners → messages → TOS', 'TOS → machines and gate', 'Everything → data platform']);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Terminal KPIs ======================= */
  var N3 = notes('sp-terminal-kpis', [
    ['h', '# At the berth (one ship call)'],
    ['call', 'Ship at berth 30 h; cranes working 25 h; 2,400 moves'],
    ['gcp', 'Crane productivity = moves ÷ crane hours'],
    ['bp', 'Berth productivity = moves ÷ hours at berth'],
    ['b1', ''],
    ['h2', '# Across the week'],
    ['occ', 'Berth occupancy = hours occupied ÷ hours available'],
    ['q', 'Above about 75–80%, ships start to queue'],
    ['b2', ''],
    ['h3', '# Yard and gate'],
    ['yard', 'Yard utilisation = TEU in the yard ÷ yard capacity'],
    ['gate', 'Truck turn time = gate-out − gate-in, per truck'],
    ['b3', ''],
    ['h4', '# The scorecard'],
    ['card', 'Track a few KPIs, each with a formula and a target']
  ]);
  var K_MOVES = 2400, K_CR = 3, K_CH = 25, K_BH = 30;
  var K_GCP = K_MOVES / (K_CR * K_CH), K_BP = K_MOVES / K_BH;
  /* week at Minato Container Terminal: [berth, start hour, length] */
  var K_CALLS = [[0, 0, 30], [0, 40, 26], [0, 80, 34], [0, 125, 30], [1, 10, 28], [1, 50, 36], [1, 95, 30], [1, 135, 38]];
  var K_BERTHS = 2, K_WEEK = 168, K_USED = sum(K_CALLS.map(function (c) { return c[2]; }));
  var K_OCC = Math.round(100 * K_USED / (K_BERTHS * K_WEEK));
  var K_YT = 9600, K_YC = 12000, K_YU = Math.round(100 * K_YT / K_YC);
  var K_TRUCK = [38, 45, 71, 49, 58, 51], K_TT = sum(K_TRUCK) / K_TRUCK.length, K_TTGOAL = 45;
  if (K_GCP !== 32 || K_BP !== 80 || K_USED !== 252 || K_OCC !== 75 || K_YU !== 80 || K_TT !== 52) throw new Error('sp-terminal-kpis: data drifted');
  /* relative waiting time ρ ÷ (1 − ρ): a simple queue model */
  var K_RHO = [50, 60, 70, 80, 90];
  var kW = function (r) { return (r / 100) / (1 - r / 100); };
  var k3 = kit('k');
  var T_X0 = 60, T_PX = 680 / K_BH;
  var tx = function (h) { return Math.round(T_X0 + h * T_PX); };
  var W_X0 = 140, W_PX = 630 / K_WEEK;
  var C_X0 = 80, C_Y0 = 340, C_PXX = 360 / 40, C_PXY = 200 / 9;
  var cP = function (r) { return { x: Math.round(C_X0 + (r - 50) * C_PXX), y: Math.round(C_Y0 - kW(r) * C_PXY) }; };
  var cPath = 'M ' + K_RHO.map(function (r) { var p = cP(r); return p.x + ' ' + p.y; }).join(' L ');
  var K_CARD = [
    ['Crane productivity', 'moves ÷ crane hours', K_GCP + ' / h', '30+ / h', 'green'],
    ['Berth productivity', 'moves ÷ hours at berth', K_BP + ' / h', '75+ / h', 'green'],
    ['Berth occupancy', 'hours used ÷ hours available', K_OCC + '%', 'under 75%', 'amber'],
    ['Yard utilisation', 'TEU in yard ÷ capacity', K_YU + '%', 'under 75%', 'red'],
    ['Truck turn time', 'gate-out − gate-in', K_TT + ' min', 'under ' + K_TTGOAL + ' min', 'red']
  ];
  var tBerth = 'tl t0 t1 t2 ta0 ta1 ta2 ta3';
  var tCr = 'c0 c1 c2 cl0 cl1 cl2';
  var wAll = K_CALLS.map(function (c, k) { return 'w' + k; }).join(' ') + ' wb0 wb1 wax wt';
  var qAll = 'qax qay qlab qnow qnl ' + K_RHO.map(function (r, k) { return 'qd' + k + ' qx' + k; }).join(' ');
  var yAll = []; for (var yb = 0; yb < 10; yb++) yAll.push('y' + yb); yAll = yAll.join(' ');
  var gAll = K_TRUCK.map(function (t, k) { return 'g' + k; }).join(' ') + ' ggoal';
  S.push({
    level: 'mid', id: 'sp-terminal-kpis', title: 'Terminal KPIs: Berth, Yard and Gate', pillar: 'KPIs', file: 'terminal-kpis.md',
    tag: 'A few KPIs, each with a <b>formula</b>, tell you if a terminal is fast, full or stuck.',
    code: N3.code,
    html: svg(k3.wire('qa', 'M ' + C_X0 + ' 110 L ' + C_X0 + ' ' + C_Y0 + ' L ' + (C_X0 + 370) + ' ' + C_Y0, { cls: 'shp-wl', marker: 'none' }) +
        k3.wire('qc', cPath, { cls: 'shp-wr shp-thick', marker: 'none' })) +
      /* berth timeline of one call */
      k3.box('tl', 20, 30, 'One call at Minato Container Terminal · Kumo Line ship', { w: 760, cls: 'shp-cap' }) +
      k3.box('t0', tx(0), 60, '<span>moor</span>', { w: tx(2) - tx(0), h: 34, cls: 'shp-seg gray' }) +
      k3.box('t1', tx(2), 60, '<span>cranes working · ' + K_CH + ' h</span>', { w: tx(27) - tx(2), h: 34, cls: 'shp-seg green' }) +
      k3.box('t2', tx(27), 60, '<span>sail</span>', { w: tx(30) - tx(27), h: 34, cls: 'shp-seg gray' }) +
      [0, 10, 20, 30].map(function (h, k) { return k3.box('ta' + k, tx(h) - 20, 98, h + ' h', { w: 40, cls: 'shp-ax shp-c' }); }).join('') +
      [0, 1, 2].map(function (k) {
        return k3.box('cl' + k, 0, 136 + k * 40, 'Crane ' + (k + 1), { w: tx(2) - 6, h: 30, cls: 'shp-blab' }) +
          k3.box('c' + k, tx(2), 136 + k * 40, '<span>' + num(K_MOVES / K_CR) + ' moves</span>', { w: tx(27) - tx(2), h: 30, cls: 'shp-bar blue' });
      }).join('') +
      k3.box('gcp', 60, 270, 'Crane productivity = ' + num(K_MOVES) + ' ÷ (' + K_CR + ' × ' + K_CH + ' h) = <b>' + K_GCP + ' moves / h</b>', { w: 680, cls: 'shp-tag blue' }) +
      k3.box('bp', 60, 316, 'Berth productivity = ' + num(K_MOVES) + ' ÷ ' + K_BH + ' h = <b>' + K_BP + ' moves / h</b>: what the line feels', { w: 680, cls: 'shp-tag green' }) +
      /* week of berth occupancy */
      k3.box('wt', 20, 40, 'One week at Minato Container Terminal · each block is one ship call', { w: 760, cls: 'shp-cap' }) +
      k3.box('wb0', 20, 80, 'Berth 1', { w: 110, h: 50, cls: 'shp-blab' }) +
      k3.box('wb1', 20, 150, 'Berth 2', { w: 110, h: 50, cls: 'shp-blab' }) +
      K_CALLS.map(function (c, k) {
        return k3.box('w' + k, Math.round(W_X0 + c[1] * W_PX), 80 + c[0] * 70, '<span>' + c[2] + ' h</span>', { w: Math.round(c[2] * W_PX), h: 50, cls: 'shp-seg ' + (c[0] ? 'purple' : 'blue') });
      }).join('') +
      k3.box('wax', W_X0, 210, 'Mon → Sun · 168 hours per berth', { w: 630, cls: 'shp-ax shp-c' }) +
      k3.box('occ', 60, 260, 'Occupancy = ' + K_USED + ' h ÷ (' + K_BERTHS + ' × ' + K_WEEK + ' h) = <b>' + K_OCC + '%</b>', { w: 680, cls: 'shp-tag amber' }) +
      /* queue curve */
      k3.box('qay', 10, 120, 'Waiting<br>time', { w: 64, cls: 'shp-ax shp-c' }) +
      K_RHO.map(function (r, k) { return k3.box('qx' + k, cP(r).x - 22, C_Y0 + 6, r + '%', { w: 44, cls: 'shp-ax shp-c' }); }).join('') +
      k3.box('qax', C_X0, C_Y0 + 26, 'Berth occupancy', { w: 360, cls: 'shp-ax shp-c' }) +
      k3.box('qnow', cP(75).x - 6, cP(75).y - 6, '', { w: 12, h: 12, cls: 'shp-dot amber' }) +
      k3.box('qnl', cP(75).x - 150, cP(75).y - 40, 'This week: ' + K_OCC + '%', { w: 130, cls: 'shp-tag amber' }) +
      K_RHO.map(function (r, k) { var p = cP(r); return k3.box('qd' + k, p.x - 6, p.y - 6, '', { w: 12, h: 12, cls: 'shp-dot red' }); }).join('') +
      k3.box('qlab', 470, 80, hd('Why not fill every berth?') +
        li('Ships do not arrive evenly. As occupancy rises, the chance that a berth is busy when a ship arrives rises too.') +
        li('In this simple model, waiting at 90% is <b>' + Math.round(kW(90) / kW(70) * 10) / 10 + '×</b> the wait at 70%.') +
        li('So terminals plan new berths well before 100%.'), { w: 310, cls: 'card red shp-card' }) +
      /* yard */
      k3.box('yl', 20, 40, 'Container yard · 10 blocks · capacity ' + num(K_YC) + ' TEU', { w: 760, cls: 'shp-cap' }) +
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) {
        return k3.box('y' + k, 30 + (k % 5) * 150, 80 + Math.floor(k / 5) * 90, '<div class="shp2-fill"></div><span>' + (k < 8 ? 'full' : 'empty') + '</span>', { w: 130, h: 70, cls: 'shp2-blk' + (k < 8 ? ' shp2-full' : '') });
      }).join('') +
      k3.box('yu', 60, 270, 'Yard utilisation = ' + num(K_YT) + ' ÷ ' + num(K_YC) + ' TEU = <b>' + K_YU + '%</b>', { w: 680, cls: 'shp-tag red' }) +
      k3.box('yn', 60, 316, li('Past about 75%, boxes get buried: cranes must move other boxes to reach the one a truck wants (<b>rehandles</b>).'), { w: 680, cls: 'shp-card' }) +
      /* gate */
      k3.box('gl', 20, 40, 'Six trucks this morning · minutes from gate-in to gate-out', { w: 760, cls: 'shp-cap' }) +
      K_TRUCK.map(function (t, k) {
        return k3.box('g' + k, 120, 76 + k * 34, '<span>' + t + ' min</span>', { w: t * 7, h: 26, cls: 'shp-bar ' + (t > K_TTGOAL ? 'red' : 'green') });
      }).join('') +
      K_TRUCK.map(function (t, k) { return k3.box('gt' + k, 20, 76 + k * 34, 'Truck ' + (k + 1), { w: 92, h: 26, cls: 'shp-blab' }); }).join('') +
      k3.box('ggoal', 120 + K_TTGOAL * 7, 70, '', { w: 2, h: 210, cls: 'shp2-goal' }) +
      k3.box('gtt', 60, 300, 'Average turn time = ' + sum(K_TRUCK) + ' ÷ ' + K_TRUCK.length + ' = <b>' + K_TT + ' min</b> · target ' + K_TTGOAL + ' min', { w: 680, cls: 'shp-tag red' }) +
      /* scorecard */
      k3.box('card', 20, 30, hd('Weekly scorecard · Minato Container Terminal') +
        '<table class="shp-tbl"><tr><th>KPI</th><th>Formula</th><th class="shp-n">This week</th><th class="shp-n">Target</th></tr>' +
        K_CARD.map(function (r) { return '<tr><td><span class="chip ' + r[4] + '">' + r[0] + '</span></td><td>' + r[1] + '</td><td class="shp-n">' + r[2] + '</td><td class="shp-n">' + r[3] + '</td></tr>'; }).join('') +
        '</table>', { w: 760, cls: 'card gray shp-card' }) +
      k3.box('cardn', 60, 290, li('Cranes and berths are fine; the <b>yard</b> and the <b>gate</b> are the bottleneck. Fix dwell and truck arrivals first.'), { w: 680, cls: 'shp-card' }) +
      k3.moral('Measure berth, yard and gate, then fix the slowest one'),
    steps: [
      { line: N3.at('h', 'call'), say: 'Start with one ship call: the ship spends <b>' + K_BH + ' hours</b> at the berth, but cranes work for only <b>' + K_CH + '</b>. Mooring and lashing take the rest.', run: function (a) {
        k3.paint(a, tBerth); k3.wires(a, '');
      }, wait: 3800 },
      { line: N3.at('gcp'), say: K_CR + ' cranes share ' + num(K_MOVES) + ' moves. <b>Crane productivity</b> = moves ÷ crane hours = <b>' + K_GCP + ' moves an hour</b> per crane.', run: function (a) {
        k3.paint(a, tBerth + ' ' + tCr + ' gcp'); k3.wires(a, '');
      }, wait: 4000 },
      { line: N3.at('bp'), say: 'The line cares about time in port. <b>Berth productivity</b> = all moves ÷ hours at berth = <b>' + K_BP + ' an hour</b>. More cranes per ship raise it.', run: function (a) {
        k3.paint(a, tBerth + ' ' + tCr + ' gcp bp'); k3.wires(a, '');
      }, wait: 4000 },
      { line: N3.at('h2', 'occ'), say: 'Now the whole week: ' + K_CALLS.length + ' calls on ' + K_BERTHS + ' berths used ' + K_USED + ' of ' + (K_BERTHS * K_WEEK) + ' hours. <b>Berth occupancy</b> is <b>' + K_OCC + '%</b>.', run: function (a) {
        k3.paint(a, wAll + ' occ'); k3.wires(a, '');
      }, wait: 4000 },
      { line: N3.at('q'), say: 'Why not aim for 100%? Arrivals are uneven, so <b>waiting grows fast</b> as occupancy rises. Planners treat about 75–80% as busy.', run: function (a) {
        k3.paint(a, qAll); k3.wires(a, 'qa qc');
      }, wait: 4400 },
      { line: N3.at('h3', 'yard'), say: 'The yard holds ' + num(K_YT) + ' TEU of its ' + num(K_YC) + ' TEU capacity: <b>' + K_YU + '% utilisation</b>. A crowded yard means more rehandles and slower trucks.', run: function (a) {
        k3.paint(a, 'yl ' + yAll + ' yu yn'); k3.wires(a, '');
      }, wait: 4200 },
      { line: N3.at('gate'), say: '<b>Truck turn time</b> = gate-out − gate-in. Six trucks average <b>' + K_TT + ' minutes</b>, above the ' + K_TTGOAL + '-minute target. Truckers notice this first.', run: function (a) {
        var gt = K_TRUCK.map(function (t, k) { return 'gt' + k; }).join(' ');
        k3.paint(a, 'gl ' + gAll + ' ' + gt + ' gtt'); k3.wires(a, '');
      }, wait: 4200 },
      { line: N3.at('h4', 'card'), say: 'Put them on one <b>scorecard</b>: each KPI with its formula and target. Green at the berth, red in the yard and at the gate.', run: function (a) {
        k3.paint(a, 'card'); k3.wires(a, '');
      }, wait: 4000 },
      { line: N3.at('card'), say: 'The scorecard points to the real bottleneck: <b>dwell and truck arrivals</b>, not cranes. The next lessons fix exactly those.', run: function (a) {
        k3.paint(a, 'card cardn moral'); k3.wires(a, '');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sp-box-journey': {
      facts: [
        ['Gate-in / gate-out', 'The moments a box enters or leaves a terminal through the truck gate; both are recorded events.'],
        ['Delivery order (D/O)', 'The line\'s permission to release an import box, usually given once freight and charges are paid.'],
        ['Customs release', 'The customs authority\'s decision that the goods may enter the country.'],
        ['Dwell time', 'How long a box stays in the terminal, e.g. from discharge to gate-out for imports.'],
        ['Empty return', 'Bringing the empty box back to a depot named by the line; late return can cost detention charges.']
      ],
      pitfalls: [
        'Treating “discharged” as “available”: a box also needs customs release and a delivery order.',
        'Reading the ship\'s arrival time as the box\'s arrival: discharge can take a day or more on a big ship.',
        'Forgetting the empty leg: the journey ends only when the empty box is back.'
      ],
      uses: [
        'Answering a buyer who asks “where is my box?” by reading its event list.',
        'Finding which lock (customs or delivery order) is holding up a box.',
        'Measuring dwell time to plan yard space.'
      ],
      interview: [
        { q: 'A box was discharged three days ago but has not left. What do you check?', a: 'Whether customs has released it, whether the line has issued a delivery order (freight paid), and whether a truck has been booked. The event list shows which step is missing.' },
        { q: 'How do you calculate import dwell time?', a: 'Gate-out time minus discharge time for each box, then the average or the share above a limit, such as more than 5 days.' }
      ]
    },
    'sp-port-systems': {
      facts: [
        ['TOS', 'Terminal operating system: plans and records berths, yard slots, crane work and gate moves.'],
        ['BAPLIE', 'UN/EDIFACT bay plan message: which container is in which slot on the ship.'],
        ['COPRAR / COARRI', 'Load and discharge order sent to the terminal / report of what was actually loaded and discharged.'],
        ['CODECO', 'Gate-in and gate-out report from the terminal or depot to the line.'],
        ['Port community system (PCS)', 'A shared platform that connects the parties of a port so each connects once.'],
        ['NACCS', 'Japan\'s electronic system for customs and port procedures.']
      ],
      pitfalls: [
        'Building point-to-point links to every partner: the number of links grows much faster than the number of partners.',
        'Assuming every partner sends clean data: wrong box numbers or late bay plans break the crane plan.',
        'Putting KPI reports on the TOS itself, so heavy queries slow the live operation.'
      ],
      uses: [
        'Drawing the system map at the start of a port IT project.',
        'Tracing a missing release by following the message path.',
        'Designing a data platform that copies TOS events for analytics.'
      ],
      interview: [
        { q: 'Why does a port community system reduce integration work?', a: 'Each party connects once to the hub instead of to every other party. With n parties, point-to-point needs n × (n − 1) ÷ 2 links; a hub needs n.' },
        { q: 'Which message tells the terminal where boxes are on an arriving ship?', a: 'The BAPLIE bay plan from the line. The COPRAR then lists what to discharge and load.' }
      ]
    },
    'sp-terminal-kpis': {
      facts: [
        ['Crane productivity', 'Moves ÷ crane working hours; often 25–35 moves an hour per crane at a busy terminal.'],
        ['Berth productivity', 'Moves ÷ hours the ship is at the berth; the number lines care about.'],
        ['Berth occupancy', 'Hours occupied ÷ hours available; waiting grows fast when it is high.'],
        ['Yard utilisation', 'TEU in the yard ÷ yard capacity; high values mean rehandles.'],
        ['Truck turn time', 'Gate-out minus gate-in for a truck; the main KPI for truckers.']
      ],
      pitfalls: [
        'Mixing crane hours and berth hours: the same call gives very different rates.',
        'Aiming for 100% berth occupancy: queues and delays explode well before that.',
        'Reporting averages only: a few trucks stuck for hours hide inside a fine average.'
      ],
      uses: [
        'Weekly performance review with a shipping line.',
        'Choosing whether to invest in cranes, yard space or the gate.',
        'Setting service levels in a terminal contract.'
      ],
      interview: [
        { q: 'A ship had 1,800 moves, 3 cranes worked 20 hours each, and it stayed 24 hours. Give both productivity figures.', a: 'Crane productivity = 1,800 ÷ 60 = 30 moves an hour. Berth productivity = 1,800 ÷ 24 = 75 moves an hour.' },
        { q: 'Why can a terminal with fast cranes still have angry truckers?', a: 'Truckers feel the yard and gate, not the quay. A full yard, buried boxes or a queue at the gate raise turn time even when cranes are fast.' }
      ]
    }
  });
})();
