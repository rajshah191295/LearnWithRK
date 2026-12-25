/* Power Grid & Transmission track: Real-world lessons (level 'pro'):
 * Japan's 50 Hz / 60 Hz split and its links, Japan's power market reform (OCCTO, JEPX, unbundling),
 * and a client case: a smart meter data platform incident.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; step `line` numbers are 0-indexed note lines.
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * Japan facts are stated as of the mid-2020s, in outline; check current figures before quoting them.
 * Client, vendor, people and figures in the case are fictional examples.
 * Every class and id starts with tpowergrid- (shared kit in core.css, lesson styles in realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpowergrid-';
  var TONES = 'gray blue green red amber purple';
  var lst = function (s) { return Array.isArray(s) ? s : String(s).split(/\s+/).filter(Boolean); };
  var mk = function (p) { return function (keys) { return lst(keys).map(function (k) { return p + k; }); }; };
  var paint = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var tf = function (tpl) { var args = arguments; return tpl.replace(/\{(\d)\}/g, function (m, n) { return args[+n + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var box = function (id, x, y, w, html, t, more) { return I(id, x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'box hidden' + (more ? ' ' + more : '') }); };
  var chip = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: P + 'chip ' + (t || 'gray') + ' hidden' }); };
  var moral = function (id, text) { return I(id, 40, 398, '<span>' + text + '</span>', { w: 720, cls: 'moral hidden' }); };
  var field = function (label, val, vid) { return '<div class="field"><i>' + label + '</i>' + tf('<b id="{0}">', vid || '') + val + '</b></div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var S = [];

  /* ======================= 10. Japan's 50 Hz / 60 Hz split ======================= */
  (function () {
    var p = P + 'r1-', ids = mk(p);
    /* [key, area, x, y, Hz] (a schematic, not a map) */
    var AR = [
      ['hk', 'Hokkaido', 446, 30, 50], ['th', 'Tohoku', 440, 110, 50], ['tk', 'Tokyo', 420, 200, 50],
      ['hr', 'Hokuriku', 290, 140, 60], ['cb', 'Chubu', 300, 215, 60], ['ks', 'Kansai', 190, 250, 60],
      ['cg', 'Chugoku', 80, 215, 60], ['sk', 'Shikoku', 150, 322, 60], ['ky', 'Kyushu', 20, 290, 60], ['ok', 'Okinawa', 20, 372, 60]
    ];
    var A = {};
    AR.forEach(function (r) { A[r[0]] = r; });
    var LINKS = [['hk', 'th'], ['th', 'tk'], ['tk', 'cb'], ['cb', 'hr'], ['cb', 'ks'], ['hr', 'ks'], ['ks', 'cg'], ['ks', 'sk'], ['cg', 'sk'], ['cg', 'ky']];
    /* frequency converter stations between east and west, MW */
    var FC = [['Sakuma', 300], ['Shin-Shinano', 600], ['Higashi-Shimizu', 300], ['Hida-Shinano', 900]];
    var FCT = FC.reduce(function (s, f) { return s + f[1]; }, 0), HKL = 900, PLAN = 3000;
    var EAST = AR.filter(function (r) { return r[4] === 50; }).length;
    if (AR.length !== 10 || EAST !== 3 || FCT !== 2100 || LINKS.length !== 10) throw new Error('japan-50-60: data');

    var c = function (k) { return { x: A[k][2] + 48, y: A[k][3] + 19 }; };
    var LW = LINKS.map(function (l, k) { return p + 'w' + k; });
    var html = svg(LINKS.map(function (l, k) {
      var a = c(l[0]), b = c(l[1]);
      return wire(LW[k], 'M ' + a.x + ' ' + a.y + ' L ' + b.x + ' ' + b.y, { cls: P + 'wm ' + P + 'thick', marker: 'none' });
    }).join('') + wire(p + 'edge', 'M 408 104 L 408 300', { cls: P + 'wr ' + P + 'dash', marker: 'none' }));
    var AI = AR.map(function (r) { return p + r[0]; });
    AR.forEach(function (r, k) { html += I(AI[k], r[2], r[3], '<b>' + r[1] + '</b>', { w: 96, h: 38, cls: 'card gray ' + p + 'area hidden' }); });
    html += I(p + 'h60', 318, 304, '← 60 Hz', { w: 82, cls: P + 'chip amber hidden' });
    html += I(p + 'h50', 416, 304, '50 Hz →', { w: 82, cls: P + 'chip blue hidden' });
    html += I(p + 'conv', 420, 252, 'AC → DC → AC', { w: 124, cls: P + 'chip red hidden' });
    html += I(p + 'hvdc', 300, 62, tf('DC link {0} MW', HKL), { w: 136, cls: P + 'chip purple hidden' });
    html += box(p + 'hist', 560, 30, 224, hd('Why two frequencies?') + '<small>In the 1890s Tokyo bought German generators made for 50 Hz, and Osaka bought American ones made for 60 Hz. Each grid grew around its first machines.</small>', 'gray');
    html += box(p + 'fc', 560, 30, 224, hd('Converter stations') + FC.map(function (f) {
      return tf('<div class="{0}row red"><b>', P) + f[0] + tf('</b><span>{0} MW</span></div><span class="{1}hbar"><i style="--v:{2}"></i></span>', f[1], P, Math.round(100 * f[1] / 900));
    }).join('') + field('Total', fmt(FCT) + ' MW') + tf('<small>Plan: about {0} MW later this decade</small>', fmt(PLAN)), 'red');
    html += box(p + 'y11', 560, 276, 224, hd('March 2011') + '<small>After the earthquake the east lost many plants. The west had spare power, but only about 1,000 MW could cross, and the Tokyo area had rolling outages.</small>', 'amber');
    html += box(p + 'hkb', 560, 276, 224, hd('Other weak links') + '<small>Hokkaido reaches Honshu only through undersea DC cables of about 900 MW. OCCTO\'s long-term plan adds capacity between areas.</small>', 'purple');
    html += I(p + 'note', 20, 420, 'Schematic, not to scale', { cls: P + 'lbl hidden' });
    html += moral(p + 'moral', 'Two frequencies, one country: the links are the bottleneck.');

    var MAP = AR.map(function (r) { return r[0]; }).concat(['note']);
    var ALL = ids(MAP.concat(['h60', 'h50', 'conv', 'hvdc', 'hist', 'fc', 'y11', 'hkb', 'moral']));
    var FCW = LW[2], HKW = LW[0];
    /* hz: 0 = all gray, 1 = east coloured, 2 = both coloured */
    var st = function (a, on, hz, edge, hi) {
      paint(a, ALL, ids(MAP.concat(on)));
      wires(a, LW.concat([p + 'edge']), LW.concat(edge ? [p + 'edge'] : []));
      AR.forEach(function (r, k) { tone(a, AI[k], hz === 0 ? 'gray' : r[4] === 50 ? 'blue' : hz === 2 ? 'amber' : 'gray'); });
      LW.forEach(function (w) { a.rm(w, P + 'wr ' + P + 'wp'); a.add(w, P + 'wm'); });
      if (hi === 'fc') { a.rm(FCW, P + 'wm'); a.add(FCW, P + 'wr'); }
      if (hi === 'hk') { a.rm(HKW, P + 'wm'); a.add(HKW, P + 'wp'); }
      mark(a, AI.slice(0, 1), hi === 'hk' ? AI.slice(0, 1) : [], P + 'hl');
    };

    S.push({
      level: 'pro', id: 'japan-50-60', title: 'Japan\'s 50 Hz / 60 Hz Split', pillar: 'Japan', file: 'japan-50-60.md',
      tag: 'Eastern Japan runs at <b>50 Hz</b>, western Japan at <b>60 Hz</b>. Converter stations join them, and their limited size shapes how power can be shared.',
      code: [
        '# Ten areas',
        'Each has its own grid company and balances its own area',
        'Nine are linked; Okinawa stands alone',
        '',
        '# Two frequencies',
        'East, 50 Hz: Hokkaido, Tohoku, Tokyo',
        'West, 60 Hz: Chubu, Hokuriku, Kansai, Chugoku, Shikoku, Kyushu, Okinawa',
        'Boundary: roughly Fuji River (Shizuoka) to Itoigawa (Niigata)',
        'Why: 1890s imports, German 50 Hz (Tokyo), American 60 Hz (Osaka)',
        '',
        '# Joining them',
        '50 Hz and 60 Hz AC cannot connect directly',
        'Frequency converter (FC) stations: AC → DC → AC',
        'Sakuma 300 · Shin-Shinano 600 · Higashi-Shimizu 300',
        '  Hida-Shinano 900 → about 2,100 MW in all (since 2021)',
        '',
        '# Lessons from 2011',
        'Only about 1,000 MW could cross → rolling outages in the east',
        'Plan: about 3,000 MW of FC capacity later this decade',
        'Hokkaido ↔ Honshu: undersea DC links, about 900 MW',
        '',
        'Takeaway: two frequencies, one country; the links are the bottleneck'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: 'Japan\'s grid is split into <b>ten areas</b>. Each has its own grid company that balances supply and demand. Nine are linked; Okinawa stands alone.',
          run: function (a) { st(a, [], 0, false); }, wait: 4000 },
        { line: [4, 5], say: 'Hokkaido, Tohoku and Tokyo run at <b>50 Hz</b>.',
          run: function (a) { st(a, ['h50'], 1, false); }, wait: 3200 },
        { line: [6, 7], say: 'The other seven areas run at <b>60 Hz</b>. The boundary runs roughly from the Fuji River in Shizuoka to Itoigawa in Niigata.',
          run: function (a) { st(a, ['h50', 'h60'], 2, true); }, wait: 4200 },
        { line: [8], say: 'Why? In the 1890s Tokyo bought <b>German</b> generators made for 50 Hz, and Osaka bought <b>American</b> ones made for 60 Hz. Each grid grew around its first machines.',
          run: function (a) { st(a, ['h50', 'h60', 'hist'], 2, true); }, wait: 4400 },
        { line: [10, 11, 12], say: 'You cannot join 50 Hz and 60 Hz AC directly. <b>Frequency converter stations</b> turn AC into DC, then back into AC at the other frequency.',
          run: function (a) { st(a, ['h50', 'h60', 'conv'], 2, true, 'fc'); a.send(p + 'tk', p + 'cb', '50→60'); }, wait: 4200 },
        { line: [13, 14], say: 'Four converter stations link east and west: Sakuma, Shin-Shinano, Higashi-Shimizu and Hida-Shinano. Together about <b>2,100 MW</b>, since Hida-Shinano opened in 2021.',
          run: function (a) { st(a, ['h50', 'h60', 'conv', 'fc'], 2, true, 'fc'); }, wait: 4600 },
        { line: [16, 17, 18], say: 'In March 2011 the east lost many plants. The west had power to spare, but only about <b>1,000 MW</b> could cross, and the Tokyo area had rolling outages. Plans now aim for about 3,000 MW.',
          run: function (a) { st(a, ['h50', 'h60', 'conv', 'fc', 'y11'], 2, true, 'fc'); a.flash(p + 'y11'); }, wait: 4800 },
        { line: [19], say: 'Other links are thin too: Hokkaido reaches Honshu only through undersea <b>DC cables of about 900 MW</b>. OCCTO\'s long-term plan adds capacity between areas.',
          run: function (a) { st(a, ['h50', 'h60', 'hvdc', 'fc', 'hkb'], 2, true, 'hk'); }, wait: 4400 },
        { line: [21], say: 'Two frequencies, one country: the links between areas are the bottleneck. Any Japan grid project should know which side of the line it is on.',
          run: function (a) { st(a, ['h50', 'h60', 'fc', 'hkb', 'moral'], 2, true, 'hk'); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 11. Japan's power market: OCCTO and unbundling ======================= */
  (function () {
    var p = P + 'r2-', ids = mk(p);
    /* timeline: [year, label] */
    var TL = [[1951, '9 regional utilities'], [2000, 'Large users can choose'], [2005, 'JEPX opens'], [2015, 'OCCTO set up'],
      [2016, 'Every home can choose'], [2020, 'Grids split off'], [2021, 'Balancing market'], [2024, 'Capacity market delivers']];
    /* one balancing group, one 30-minute slot (example figures) */
    var PLANMWH = 50, ACTMWH = 54, IMB = 40;
    var SHORT = ACTMWH - PLANMWH, CHARGE = SHORT * 1000 * IMB;
    if (TL.length !== 8 || SHORT !== 4 || CHARGE !== 160000) throw new Error('japan-market: data');

    var TX = function (k) { return 20 + 97 * k; };
    var TI = TL.map(function (t, k) { return p + 't' + k; });
    var html = svg(wire(p + 'axis', 'M 30 52 L 790 52', { cls: P + 'wm', marker: 'none' }) +
      wire(p + 'g1', 'M 192 192 L 236 192', { cls: P + 'wm' }) + wire(p + 'g2', 'M 368 192 L 416 192', { cls: P + 'wm' }) + wire(p + 'g3', 'M 568 192 L 616 192', { cls: P + 'wm' }));
    TL.forEach(function (t, k) {
      html += I(TI[k], TX(k), 38, tf('<b>{0}</b>', t[0]) + '<small>' + t[1] + '</small>', { w: 90, cls: p + 'tick hidden' });
    });
    html += box(p + 'old', 40, 150, 330, hd('Regional utility · ×10') +
      tf('<div class="{0}row purple"><i class="{0}sw"></i>', P) + '<b>Generation</b></div>' +
      tf('<div class="{0}row blue"><i class="{0}sw"></i>', P) + '<b>Transmission & distribution</b></div>' +
      tf('<div class="{0}row green"><i class="{0}sw"></i>', P) + '<b>Retail</b></div>' +
      '<small>One company per area, owning everything</small>', 'gray');
    html += box(p + 'gen', 40, 160, 150, hd('Generators') + '<small>old utilities + new companies</small>', 'purple');
    html += box(p + 'jepx', 240, 160, 126, hd('JEPX') + '<small>wholesale market, 30-min slots</small>', 'amber');
    html += box(p + 'ret', 420, 160, 146, hd('Retailers') + '<small>hundreds since 2016</small>', 'green');
    html += box(p + 'cus', 620, 160, 164, hd('Customers') + '<small>free to switch</small>', 'gray');
    html += box(p + 'tso', 40, 250, 744, hd('Grid companies (neutral)') + '<small>own the wires, balance each area in real time, read the meters, charge every retailer the same network fee</small>', 'blue');
    html += box(p + 'occ', 40, 322, 744, hd('OCCTO') + '<small>plans the grid across areas, orders cross-area support in emergencies, collects plans, runs the switching system</small>', 'red');
    html += box(p + 'bg', 40, 150, 380, hd('Balancing group · Sora Denki') +
      field('Slot', '18:00–18:30') + field('Plan submitted', PLANMWH + ' MWh') + field('Actual (meters)', ACTMWH + ' MWh') +
      tf('<div id="{0}imb">', p) + field('Short', SHORT + ' MWh') + field('Imbalance price (example)', '¥' + IMB + '/kWh') + field('Charge', '¥' + fmt(CHARGE)) + '</div>', 'amber');
    html += box(p + 'rule', 440, 150, 344, hd('Plan = actual, every 30 minutes') + '<small>Since 2016 each balancing group sends plans for every slot (計画値同時同量). The grid company covers any gap in real time and settles it at the imbalance price.</small>', 'gray');
    html += box(p + 'mkts', 440, 150, 344, hd('Newer markets') +
      tf('<div class="{0}row blue">', P) + '<b>Balancing market</b><span>2021 →</span></div>' +
      tf('<div class="{0}row purple">', P) + '<b>Capacity market</b><span>FY2024 →</span></div>' +
      tf('<div class="{0}row green">', P) + '<b>Non-fossil value trading</b><span>certificates</span></div>' +
      '<small>Paying for reserves, for capacity years ahead, and for clean attributes</small>', 'gray');
    html += moral(p + 'moral', 'Competition at both ends, a neutral grid in the middle, OCCTO across areas.');

    var NEW = ['gen', 'jepx', 'ret', 'cus', 'tso', 'occ'];
    var ALL = TI.concat(ids(['old', 'bg', 'rule', 'mkts', 'imb', 'moral'].concat(NEW)));
    var GW = ids('g1 g2 g3');
    var st = function (a, n, on, flow) {
      paint(a, ALL, TI.slice(0, n).concat(ids(on)));
      wires(a, [p + 'axis'].concat(GW), [p + 'axis'].concat(flow ? GW : []));
      mark(a, TI, n ? [TI[n - 1]] : [], P + 'hl');
    };

    S.push({
      level: 'pro', id: 'japan-market', title: 'Japan\'s Power Market: OCCTO and Unbundling', pillar: 'Japan market', file: 'japan-market.md',
      tag: 'Step by step since 2000, Japan opened generation and retail to competition, set up <b>OCCTO</b> and <b>JEPX</b>, and split the grids off as <b>neutral companies</b>.',
      code: [
        '# Before reform',
        '1951: nine regional utilities (Okinawa joined in 1972)',
        '2000: large users can choose their supplier',
        '2004–2005: most business users; JEPX opens (2005)',
        '2015: OCCTO set up (cross-area coordination)',
        '2016: full retail opening, every home can choose',
        '2020: legal unbundling, grids become separate companies',
        '  (the large regional utilities, Okinawa excepted)',
        '',
        '# Balancing groups',
        'Plans for every 30-minute slot, plan = actual',
        'Gap covered by the grid company, paid at the imbalance price',
        'Example: plan 50 MWh, actual 54 → 4 MWh × ¥40 = ¥160,000',
        '',
        '# Newer markets',
        'Balancing market (2021) · capacity market (delivery FY2024)',
        'Non-fossil value trading',
        'Takeaway: competition at both ends, neutral grid in the middle'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'From 1951, each region had one company doing everything: generation, the grid and retail. With Okinawa from 1972, that made <b>ten areas, ten monopolies</b>.',
          run: function (a) { st(a, 1, ['old']); }, wait: 4200 },
        { line: [2, 3], say: 'Reform came in steps. From 2000 large users could choose their supplier, and by 2005 most businesses could. The wholesale exchange <b>JEPX</b> opened in 2005.',
          run: function (a) { st(a, 3, ['old']); }, wait: 4400 },
        { line: [4], say: 'After 2011 reform sped up. <b>OCCTO</b> (2015) plans the grid across areas, can order cross-area support in emergencies, and runs the supplier-switching system.',
          run: function (a) { st(a, 4, ['old', 'occ']); a.flash(p + 'occ'); }, wait: 4400 },
        { line: [5], say: 'Since April 2016 every home can choose its retailer, and hundreds of new retailers have registered.',
          run: function (a) { st(a, 5, ['gen', 'jepx', 'ret', 'cus', 'occ'], true); }, wait: 3800 },
        { line: [6, 7], say: 'In April 2020 the large regional utilities moved their grids into separate companies: <b>legal unbundling</b>. A grid company must treat every generator and retailer the same.',
          run: function (a) { st(a, 6, NEW, true); a.flash(p + 'tso'); }, wait: 4600 },
        { line: [9, 10], say: 'Every retailer and generator belongs to a <b>balancing group</b> that sends a plan for every 30-minute slot. Plan must equal actual.',
          run: function (a) { st(a, 6, ['bg', 'rule']); }, wait: 4200 },
        { line: [11, 12], say: 'Sora Denki planned 50 MWh for 18:00–18:30, but its customers used 54. The grid company covered the <b>4 MWh</b> gap; at an example ¥40/kWh that costs <b>¥160,000</b>.',
          run: function (a) { st(a, 6, ['bg', 'rule', 'imb']); a.flash(p + 'imb'); }, wait: 4800 },
        { line: [14, 15, 16], say: 'Newer markets pay for what energy sales alone do not: a <b>balancing market</b> for reserves (2021), a <b>capacity market</b> (delivery from FY2024) and non-fossil certificates.',
          run: function (a) { st(a, 8, ['bg', 'imb', 'mkts']); }, wait: 4600 },
        { line: [17], say: 'Competition at both ends, a neutral grid in the middle, OCCTO across the areas. Most utility IT projects in Japan sit somewhere on this map.',
          run: function (a) { st(a, 8, NEW.concat(['moral']), true); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 12. Client case: a smart meter data platform ======================= */
  (function () {
    var p = P + 'r3-', ids = mk(p);
    var METERS = 2500000, SLOTS = 48;
    var READS = METERS * SLOTS;
    /* read rates in basis points (1/100 of a percent) */
    var BP1 = 9800, BP2 = 9995;
    var MISS1 = READS * (10000 - BP1) / 10000, MISS2 = READS * (10000 - BP2) / 10000;
    var pct = function (bp) { return (bp / 100).toFixed(bp % 100 ? 2 : 1) + '%'; };
    if (READS !== 120000000 || MISS1 !== 2400000 || MISS2 !== 60000 || pct(BP1) !== '98.0%' || pct(BP2) !== '99.95%') throw new Error('client-case: data');

    /* pipeline boxes: [key, name, sub, x] */
    var PB = [['met', 'Smart meters', '2.5 M', 20], ['hes', 'HES', 'collects', 152], ['que', 'Queue', 'buffers', 284], ['mdm', 'New MDMS', 'validates', 416]];
    var PI = PB.map(function (b) { return p + b[0]; });
    var html = svg(wire(p + 'w0', 'M 134 66 L 148 66', { cls: P + 'wg' }) + wire(p + 'w1', 'M 266 66 L 280 66', { cls: P + 'wg' }) +
      wire(p + 'w2', 'M 398 66 L 412 66', { cls: P + 'wg' }) + wire(p + 'w3', 'M 474 100 L 474 140', { cls: P + 'wg' }) +
      wire(p + 'w4', 'M 338 100 L 338 145', { cls: P + 'wm ' + P + 'dash' }));
    PB.forEach(function (b, k) { html += box(PI[k], b[3], 36, 114, hd(b[1]) + '<small>' + b[2] + '</small>', 'green', P + 'node'); });
    html += box(p + 'out', 416, 144, 124, hd('Settlement') + '<small>retailers, billing</small>', 'blue', P + 'node');
    html += box(p + 'old', 270, 150, 136, hd('Old MDMS') + '<small>parallel run</small>', 'gray', P + 'node');
    html += I(p + 'cmp', 270, 226, 'Compare outputs daily', { w: 136, cls: P + 'chip gray hidden' });
    html += box(p + 'prj', 560, 30, 224, hd('The project') + field('Client', 'Minato Grid') + field('Vendor', 'Sakura Systems') +
      '<small>Replace the meter data system (MDMS) for 2.5 million meters</small>', 'gray');
    html += box(p + 'req', 560, 176, 224, hd('Requirements') + '<small>Data for settlement and retailers on time every morning (example target: 99.9% by 06:00) · full audit trail · critical-infrastructure security</small>', 'amber');
    html += box(p + 'vol', 20, 280, 250, hd('Every day') + field('Meters', fmt(METERS)) + field('Readings each', SLOTS) + field('Readings due', fmt(READS)), 'gray');
    html += box(p + 'inc', 290, 280, 250, hd('Day 3, 06:00') + tf('<div id="{0}rate">', p) + '</div>', 'red');
    html += box(p + 'pm', 560, 176, 224, hd('Incident report') + '<small><b>Cause:</b> the queue consumer stopped at the midnight peak; no alert on queue lag.<br><b>Fixes:</b> lag alert, peak load test, backfill runbook.</small>', 'purple');
    html += moral(p + 'moral', 'In a grid company, late data costs money: design for backfill from day one.');

    var ALL = PI.concat(ids('out old cmp prj req vol inc pm moral'));
    var W = ids('w0 w1 w2 w3 w4');
    var rate = function (a, s) {
      var html2 = s === 0 ? field('Received', pct(BP1)) + field('Missing', fmt(MISS1))
        : s === 1 ? field('Received', pct(BP2)) + field('Missing', fmt(MISS2))
          : field('Received', pct(BP2)) + field('Estimated (VEE)', fmt(MISS2)) + '<small>flagged "estimated", replaced when real reads arrive</small>';
      a.text(p + 'rate', html2);
      tone(a, p + 'inc', s === 0 ? 'red' : s === 1 ? 'amber' : 'green');
    };
    var st = function (a, on, w, q) {
      paint(a, ALL, ids(on));
      wires(a, W, ids(w));
      tone(a, p + 'que', q ? 'red' : 'green');
    };
    var PIPE = ['met', 'hes', 'que', 'mdm', 'out'];

    S.push({
      level: 'pro', id: 'client-case', title: 'Client Case: a Meter Data Platform', pillar: 'Client project', file: 'client-case.md',
      tag: 'A vendor replaces a grid company\'s meter data system. On day 3 a queue stalls, and <b>2.4 million readings</b> are late: how the team recovers and what changes.',
      code: [
        '# The project (fictional)',
        'Client: Minato Grid · vendor: Sakura Systems',
        'Replace the MDMS for 2.5 M smart meters',
        '',
        '2.5 M meters × 48 slots = 120,000,000 readings a day',
        'Meters → HES → queue → new MDMS → settlement, retailers',
        '',
        '# Requirements',
        'On time every morning (example target: 99.9% by 06:00)',
        'Audit trail · critical-infrastructure security',
        '',
        '# Cut-over: parallel run',
        'Old and new MDMS side by side, outputs compared daily',
        '',
        '# Incident, day 3',
        'Queue stalled 2 h → 98.0% received, 2,400,000 missing',
        'Re-collect from meters → 99.95%, 60,000 missing',
        'VEE estimates the rest, flagged as estimated',
        '',
        '# Incident report (障害報告書)',
        'Cause, impact, fixes: lag alert, peak load test, runbook',
        'Takeaway: late data costs money; design for backfill'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: 'Minato Grid, a fictional grid company, hires Sakura Systems to replace its <b>meter data management system</b> (MDMS) for 2.5 million smart meters.',
          run: function (a) { st(a, ['prj', 'met'], ''); }, wait: 4000 },
        { line: [4, 5], say: '2.5 million meters × 48 slots = <b>120,000,000 readings a day</b>. They flow from the meters through the head-end and a queue into the MDMS, then on to settlement and retailers.',
          run: function (a) { st(a, ['prj', 'vol'].concat(PIPE), 'w0 w1 w2 w3'); a.send(p + 'met', p + 'mdm', 'kWh'); }, wait: 4600 },
        { line: [7, 8, 9], say: 'The data is operational: switching, billing and imbalance settlement all wait for it. The contract sets an on-time target, an audit trail and strict security.',
          run: function (a) { st(a, ['prj', 'vol', 'req'].concat(PIPE), 'w0 w1 w2 w3'); a.flash(p + 'req'); }, wait: 4400 },
        { line: [11, 12], say: 'For cut-over the team runs the <b>old and new MDMS in parallel</b> and compares their outputs every day before switching over.',
          run: function (a) { st(a, ['prj', 'vol', 'req', 'old', 'cmp'].concat(PIPE), 'w0 w1 w2 w3 w4'); }, wait: 4200 },
        { line: [14, 15], say: 'Day 3: the queue stalls for two hours at the midnight peak. At 06:00 only <b>98.0%</b> of readings have arrived: <b>2,400,000</b> are missing.',
          run: function (a) { st(a, ['prj', 'vol', 'req', 'inc'].concat(PIPE), 'w0 w1', true); rate(a, 0); a.flash(p + 'que'); }, wait: 4400 },
        { line: [16], say: 'Meters keep recent readings, so the head-end asks again for the gaps. After the re-collect, <b>99.95%</b> are in: 60,000 still missing.',
          run: function (a) { st(a, ['prj', 'vol', 'req', 'inc'].concat(PIPE), 'w0 w1 w2 w3'); rate(a, 1); a.send(p + 'hes', p + 'met', 'resend?'); }, wait: 4400 },
        { line: [17], say: '<b>VEE</b> (validation, estimation, editing) fills the last 60,000 from each meter\'s history. They are flagged as estimated and replaced when the real reads arrive.',
          run: function (a) { st(a, ['prj', 'vol', 'req', 'inc'].concat(PIPE), 'w0 w1 w2 w3'); rate(a, 2); }, wait: 4400 },
        { line: [19, 20], say: 'The client expects a formal <b>incident report</b> (障害報告書): cause, impact and fixes. Here: a lag alert, a load test at the midnight peak, and a backfill runbook.',
          run: function (a) { st(a, ['prj', 'vol', 'inc', 'pm'].concat(PIPE), 'w0 w1 w2 w3'); rate(a, 2); a.flash(p + 'pm'); }, wait: 4600 },
        { line: [21], say: 'In a grid company, late data costs money. Design for backfill from day one, and watch the queue, not just the servers.',
          run: function (a) { st(a, ['prj', 'vol', 'inc', 'pm', 'moral'].concat(PIPE), 'w0 w1 w2 w3'); rate(a, 2); }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-50-60': {
      facts: [
        ['50 Hz areas', 'Hokkaido, Tohoku and Tokyo.'],
        ['60 Hz areas', 'Chubu, Hokuriku, Kansai, Chugoku, Shikoku, Kyushu and Okinawa.'],
        ['Frequency converter (FC)', 'A station that converts AC to DC and back, so areas at 50 Hz and 60 Hz can exchange power.'],
        ['East–west FC capacity', 'About 2.1 GW since 2021, with expansion to about 3 GW planned (check the latest OCCTO plan).'],
        ['Hokkaido–Honshu link', 'Undersea DC links of about 900 MW in total.']
      ],
      pitfalls: [
        'Assuming a device for one frequency works the same on the other: some motors, clocks and appliances need settings or the right model.',
        'Treating Japan as one market: interconnector limits often split prices between areas.',
        'Quoting old FC capacity figures: they have grown since 2011 and expansion is ongoing.'
      ],
      uses: [
        'Traders watch interconnector limits because JEPX prices split between areas when links are full.',
        'Equipment makers design dual 50/60 Hz products for the Japanese market.'
      ],
      interview: [
        { q: 'Why did western Japan\'s spare power not solve the 2011 shortage in the east?', a: 'Power between 50 Hz and 60 Hz areas must pass through converter stations, and their capacity was only about 1 GW then.' },
        { q: 'How do converter stations work?', a: 'They rectify AC to DC on one side and invert it back to AC at the other frequency, so the two grids stay independent in frequency.' }
      ]
    },
    'japan-market': {
      facts: [
        ['OCCTO (電力広域的運営推進機関)', 'Organization for Cross-regional Coordination of Transmission Operators, set up in 2015.'],
        ['JEPX', 'Japan Electric Power Exchange: wholesale trading in 30-minute slots since 2005.'],
        ['Full retail opening', 'Since April 2016 all customers, including homes, can choose their retailer.'],
        ['Legal unbundling', 'Since April 2020 the large regional utilities\' grids are separate companies.'],
        ['計画値同時同量', 'Balancing groups submit plans for every 30-minute slot; gaps are settled at the imbalance price.'],
        ['Watchdog', 'The Electricity and Gas Market Surveillance Commission oversees fair competition.']
      ],
      pitfalls: [
        'Calling the grid company "the utility": in Japan the retailer, the generator and the grid company are now different firms.',
        'Ignoring imbalance risk when pricing a retail plan: one hot evening can wipe out a month\'s margin.',
        'Mixing up the capacity market (paying for future capacity) with the balancing market (paying for reserves).'
      ],
      uses: [
        'New retailers build demand forecasting and plan submission systems to limit imbalance charges.',
        'IT vendors connect retailers and grid companies to OCCTO\'s switching support system.'
      ],
      interview: [
        { q: 'What does OCCTO do that a single grid company cannot?', a: 'It plans and coordinates across all areas: interconnector use, emergency support between areas, long-term grid plans and supplier switching.' },
        { q: 'What is an imbalance, and who pays for it?', a: 'The gap between a balancing group\'s 30-minute plan and its metered actual; the grid company covers it in real time and charges the group at the imbalance price.' }
      ]
    },
    'client-case': {
      facts: [
        ['MDMS', 'Meter data management system: validates, stores and shares meter readings.'],
        ['VEE', 'Validation, estimation and editing: checks reads and fills gaps with flagged estimates.'],
        ['Re-collect', 'Asking meters again for readings they still store, after a missed collection.'],
        ['Parallel run', 'Old and new systems run side by side and outputs are compared before cut-over.'],
        ['障害報告書', 'Incident report: the formal write-up Japanese clients expect after a service problem.']
      ],
      pitfalls: [
        'Monitoring servers but not the data: the CPU looked fine while the queue grew.',
        'Load testing at average volume: meter data arrives in peaks, often just after midnight.',
        'Overwriting real readings with estimates or losing the "estimated" flag, which breaks settlement audits.'
      ],
      uses: [
        'Grid companies and vendors run parallel runs and cut-over rehearsals for every major system change.',
        'Japanese clients usually expect a first report the same day and a full incident report with countermeasures soon after.'
      ],
      interview: [
        { q: 'Two million meter reads are missing at 06:00. What do you do first?', a: 'Stop the bleeding (restart the consumer), tell the client, re-collect from the head-end, then estimate the rest with flags so settlement can run on time.' },
        { q: 'How would you prevent a repeat?', a: 'Alert on queue lag and data completeness, load test at the real peak, and keep a tested backfill runbook.' }
      ]
    }
  });
})();
