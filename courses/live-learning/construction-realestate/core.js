/* Construction & Real Estate track: Foundations lessons (level 'core'): who pays whom on a building project,
 * the phases from design to handover, and the real estate chain from land to leases.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not legal or financial advice.
 * CSS: core.css (every class and id starts with crx-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  /* f('Text {0} and {1}', x, y): one translatable sentence with numbers slotted in */
  var f = function (s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return a[+k + 1]; }); };
  var num = function (n, d) { return Number(n).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var my = function (n, d) { return '¥' + num(n, d) + 'M'; };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="crx-li' + (c ? ' crx-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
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
  /* one lesson's stage kit: every id is crx-c-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'crx-c-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral crx-moral hidden' }); },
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

  /* ======================= 1. Who pays whom on a building project ======================= */
  /* Aoba Estate (owner) builds Aoba Square, an office building; Kitamura Construction is the general contractor. ¥ millions. */
  var M_SUM = 2400;
  var M_SUBS = [['Structure', 720, 'blue'], ['MEP', 600, 'purple'], ['Finishes', 480, 'amber'], ['Facade', 240, 'green']];
  var M_ST = sum(M_SUBS.map(function (r) { return r[1]; }));
  var M_SITE = 216, M_MARGIN = M_SUM - M_ST - M_SITE;
  var M_UP = 1.05, M_ST2 = Math.round(M_ST * M_UP), M_MARGIN2 = M_SUM - M_ST2 - M_SITE;
  var pct = function (v, d) { return (100 * v / M_SUM).toFixed(d || 0); };
  if (M_ST !== 2040 || M_MARGIN !== 144 || pct(M_ST) !== '85' || pct(M_SITE) !== '9' || pct(M_MARGIN) !== '6' || M_ST2 !== 2142 || M_MARGIN2 !== 42 || pct(M_MARGIN2, 2) !== '1.75') throw new Error('cr-money-chain: data drifted');
  var M_PX = 740 / M_SUM, M_BX = 30, M_BY = 300;
  var N1 = notes('cr-money-chain', [
    ['h', '# Who pays whom'],
    ['owner', 'Owner (発注者): wants the building and pays for it'],
    ['design', '- Designer: architect + engineers, paid a fee'],
    ['gc', '- General contractor (元請): one contract to build it all'],
    ['subs', '- Subcontractors (下請): specialist trades do most of the work'],
    ['tiers', '- Tiers: subs hire their own subs and crews'],
    ['b1', ''],
    ['h2', f('# Where the {0} goes', my(M_SUM))],
    ['split', f('Subs {0} ({1}%) · GC site costs {2} ({3}%)', my(M_ST), pct(M_ST), my(M_SITE), pct(M_SITE))],
    ['margin', f('GC margin {0}: only {1}% of the contract', my(M_MARGIN), pct(M_MARGIN))],
    ['cash', 'Paid monthly for work done; the GC pays subs from it'],
    ['b2', ''],
    ['h3', '# The risk'],
    ['lump', 'Lump-sum price: overruns come out of the GC margin'],
    ['plus', f('Subs +5% → margin {0} ({1}%)', my(M_MARGIN2), pct(M_MARGIN2, 2))]
  ]);
  var km = kit('m');
  var M_SX = [250, 385, 520, 655], M_SW = 125;
  var mBar = function (st) {
    var ws = [Math.round(st * M_PX), Math.round(M_SITE * M_PX)];
    ws.push(740 - ws[0] - ws[1]);
    return ws;
  };
  var mStack = function (a, st) {
    var ws = mBar(st), x = M_BX;
    ['s0', 's1', 's2'].forEach(function (k, j) { a.css(km.id(k), 'width', ws[j] + 'px'); a.move(km.id(k), x, M_BY); x += ws[j]; });
  };
  var M_TOP = 'own des gc subs0 subs1 subs2 subs3';
  S.push({
    level: 'core', id: 'cr-money-chain', title: 'Who Pays Whom on a Building Project', pillar: 'Business', file: 'money-chain.md',
    tag: 'The owner pays one <b>general contractor</b>, who buys most of the work from <b>specialist subcontractors</b> and keeps a thin margin.',
    code: N1.code,
    html: svg(km.wire('w0', 'M 196 74 L 246 74', { cls: 'crx-thick' }) + km.wire('w1', 'M 110 120 L 110 166', {}) +
        M_SX.map(function (x, k) { return km.wire('t' + k, 'M 400 116 C 400 140 ' + (x + M_SW / 2) + ' 136 ' + (x + M_SW / 2) + ' 164', {}); }).join('')) +
      km.box('own', 26, 36, '<span class="crx-ico">🏢</span><b>Owner (発注者)</b><small>Aoba Estate</small>', { w: 170, h: 80, cls: 'crx-node blue' }) +
      km.box('des', 26, 170, '<span class="crx-ico">📐</span><b>Designer</b><small>Architect + engineers</small>', { w: 170, h: 80, cls: 'crx-node gray' }) +
      km.box('gc', 300, 36, '<span class="crx-ico">🏗️</span><b>General contractor (元請)</b><small>Kitamura Construction</small>', { w: 200, h: 80, cls: 'crx-node amber' }) +
      km.box('ctr', 520, 52, f('Contract <b>{0}</b>', my(M_SUM)), { w: 200, cls: 'crx-tag amber' }) +
      M_SUBS.map(function (r, k) {
        return km.box('subs' + k, M_SX[k], 168, '<b>' + r[0] + '</b><small>' + my(r[1]) + '</small>', { w: M_SW - 8, h: 62, cls: 'crx-node ' + r[2] });
      }).join('') +
      km.box('subt', 250, 238, f('Subcontracts total <b>{0}</b> = <b>{1}%</b>', my(M_ST), pct(M_ST)), { w: 522, cls: 'crx-tag purple' }) +
      km.box('tier', 250, 280, hd('Below each subcontractor') +
        '<div class="row"><span class="chip">2nd tier</span><span class="chip">3rd tier</span><span class="chip">Crews</span><span class="chip">Suppliers</span></div>', { w: 522, cls: 'card gray crx-card' }) +
      km.box('tiern', 26, 270, li('Each tier adds a margin and a handoff. Who is responsible for what gets <b>harder to see</b>.'), { w: 200, cls: 'crx-card' }) +
      km.box('s0', M_BX, M_BY, 'Subcontractors ' + my(M_ST), { w: mBar(M_ST)[0], h: 44, cls: 'crx-seg purple' }) +
      km.box('s1', M_BX + mBar(M_ST)[0], M_BY, '', { w: mBar(M_ST)[1], h: 44, cls: 'crx-seg gray' }) +
      km.box('s2', M_BX + mBar(M_ST)[0] + mBar(M_ST)[1], M_BY, '', { w: mBar(M_ST)[2], h: 44, cls: 'crx-seg green' }) +
      km.box('lg0', 30, 252, f('GC site costs <b>{0}</b> ({1}%): staff, temporary works, insurance', my(M_SITE), pct(M_SITE)), { w: 470, cls: 'crx-tag gray' }) +
      km.box('lg1', 520, 252, f('GC margin <b>{0}</b> = <b>{1}%</b>', my(M_MARGIN), pct(M_MARGIN)), { w: 250, cls: 'crx-tag green' }) +
      km.box('lg2', 520, 252, f('Margin <b>{0}</b> = <b>{1}%</b>', my(M_MARGIN2), pct(M_MARGIN2, 2)), { w: 250, cls: 'crx-tag red' }) +
      km.box('lg3', 30, 252, f('Subcontract prices +5%: <b>{0}</b> → <b>{1}</b>', my(M_ST), my(M_ST2)), { w: 470, cls: 'crx-tag red' }) +
      km.box('cash', 30, 300, li('The owner pays <b>each month</b> for work done. The GC pays its subs from that money, so it must manage the <b>cash gap</b> in between.'), { w: 740, cls: 'crx-card blue' }) +
      km.moral('A GC sells coordination and risk on a thin margin'),
    steps: [
      { line: N1.at('h', 'owner'), say: 'The <b>owner</b> (発注者) wants a building and pays for it. Here it is Aoba Estate, a fictional developer.', run: function (a) {
        km.paint(a, 'own'); km.wires(a, ''); km.mark(a, 'own', 'own', 'crx-on');
      }, wait: 3200 },
      { line: N1.at('design'), say: 'The owner hires <b>designers</b> (architect and engineers) for drawings and specifications, and pays them a fee.', run: function (a) {
        km.paint(a, 'own des'); km.wires(a, 'w1'); km.mark(a, 'own des', 'des', 'crx-on');
      }, wait: 3400 },
      { line: N1.at('gc'), say: f('One <b>general contractor</b> (元請) signs a {0} contract to build everything. It is the single point of responsibility.', my(M_SUM)), run: function (a) {
        km.paint(a, 'own des gc ctr'); km.wires(a, 'w0 w1'); km.mark(a, 'own des gc', 'gc', 'crx-on');
        a.send(km.id('own'), km.id('gc'), 'Contract');
      }, wait: 3600 },
      { line: N1.at('subs'), say: f('The GC buys most of the work from <b>specialist subcontractors</b> (下請): {0} of the {1}.', my(M_ST), my(M_SUM)), run: function (a) {
        km.paint(a, M_TOP + ' ctr subt'); km.wires(a, 'w0 w1 t0 t1 t2 t3'); km.mark(a, M_TOP, 'subs0 subs1 subs2 subs3', 'crx-on');
      }, wait: 3800 },
      { line: N1.at('tiers'), say: 'Subcontractors hire their own subs, crews and suppliers. Many <b>tiers</b> make responsibility and pay harder to trace.', run: function (a) {
        km.paint(a, M_TOP + ' ctr tier tiern'); km.wires(a, 'w0 t0 t1 t2 t3'); km.mark(a, M_TOP, '', 'crx-on');
      }, wait: 3800 },
      { line: N1.at('h2', 'split', 'margin'), say: f('Split the {0}: subcontracts <b>{1}%</b>, the GC’s own site costs <b>{2}%</b>, and a margin of only <b>{3}%</b>.', my(M_SUM), pct(M_ST), pct(M_SITE), pct(M_MARGIN)), run: function (a) {
        km.paint(a, M_TOP + ' ctr s0 s1 s2 lg0 lg1'); km.wires(a, 'w0 t0 t1 t2 t3'); km.mark(a, M_TOP, 'gc', 'crx-on'); mStack(a, M_ST);
        a.text(km.id('s0'), 'Subcontractors ' + my(M_ST));
      }, wait: 4200 },
      { line: N1.at('cash'), say: 'Money flows <b>monthly</b>: the owner pays for work done, and the GC pays the subs. Cash flow matters as much as profit.', run: function (a) {
        km.paint(a, M_TOP + ' ctr cash'); km.wires(a, 'w0 t0 t1 t2 t3'); km.mark(a, M_TOP, 'own gc', 'crx-on');
        a.send(km.id('own'), km.id('gc'), '¥ monthly', 'ok'); a.later(700, function () { a.send(km.id('gc'), km.id('subs1'), '¥', 'ok'); });
      }, wait: 3800 },
      { line: N1.at('h3', 'lump', 'plus'), say: f('With a <b>lump-sum</b> price, overruns hit the GC. If subcontract prices rise 5%, the margin falls to <b>{0}</b> ({1}%).', my(M_MARGIN2), pct(M_MARGIN2, 2)), run: function (a) {
        km.paint(a, M_TOP + ' ctr s0 s1 s2 lg2 lg3'); km.wires(a, 'w0 t0 t1 t2 t3'); km.mark(a, M_TOP, 'gc', 'crx-on'); mStack(a, M_ST2);
        a.text(km.id('s0'), 'Subcontractors ' + my(M_ST2)); a.flash(km.id('s2'));
      }, wait: 4200 },
      { line: N1.at('h', 'margin', 'lump'), say: 'So a GC really sells <b>coordination and risk management</b>. Its profit depends on buying well and controlling change.', run: function (a) {
        km.paint(a, M_TOP + ' ctr s0 s1 s2 lg0 lg1 moral'); km.wires(a, 'w0 w1 t0 t1 t2 t3'); km.mark(a, M_TOP, 'own gc', 'crx-on'); mStack(a, M_ST);
        a.text(km.id('s0'), 'Subcontractors ' + my(M_ST));
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Design → bid → build → handover ======================= */
  var P_PH = [['📐', 'Design', 10, 'blue'], ['📨', 'Bid', 2, 'purple'], ['🏗️', 'Build', 20, 'amber'], ['🔑', 'Handover', 1, 'green']];
  var P_TOT = sum(P_PH.map(function (r) { return r[2]; }));
  var P_EST = 2380;
  var P_BIDS = [['GC A', 2520], ['GC B', 2400], ['GC C', 2150]];
  var pDev = function (v) { var d = 100 * (v - P_EST) / P_EST; return (d > 0 ? '+' : '−') + Math.abs(d).toFixed(1) + '%'; };
  if (P_TOT !== 33 || pDev(2520) !== '+5.9%' || pDev(2400) !== '+0.8%' || pDev(2150) !== '−9.7%') throw new Error('cr-phases: data drifted');
  var N2 = notes('cr-phases', [
    ['h', '# Four phases'],
    ['all', f('Design → bid → build → handover: {0} months here', P_TOT)],
    ['b1', ''],
    ['des', f('1. Design ({0} months): concept → schematic → detailed', P_PH[0][2])],
    ['curve', '   Most of the cost is decided here, while change is cheap'],
    ['bid', f('2. Bid ({0} months): GCs price the drawings and specs', P_PH[1][2])],
    ['low', '   The lowest bid is not always the best: check what it leaves out'],
    ['build', f('3. Build ({0} months): monthly progress, change orders', P_PH[2][2])],
    ['hand', f('4. Handover ({0} month): inspections, punch list, documents, keys', P_PH[3][2])],
    ['b2', ''],
    ['h2', '# Who designs?'],
    ['dbb', 'Design-bid-build: owner’s designer, then a bid'],
    ['db', 'Design-build: one firm designs and builds (common in Japan)']
  ]);
  var kp = kit('p');
  var P_X = [30, 220, 410, 600];
  var P_NODES = 'n0 n1 n2 n3';
  var P_BX = 200, P_BPX = 0.2;
  var pPick = function (a, best) {
    P_BIDS.forEach(function (b, k) { kp.tone(a, 'b' + k, best ? (k === 1 ? 'green' : k === 2 ? 'amber' : 'gray') : 'gray'); });
  };
  S.push({
    level: 'core', id: 'cr-phases', title: 'Design, Bid, Build, Handover', pillar: 'Value chain', file: 'phases.md',
    tag: 'A building moves through <b>four phases</b>. Decisions made early are cheap; changes made late are expensive.',
    code: N2.code,
    html: svg([0, 1, 2].map(function (k) { return kp.wire('g' + k, 'M ' + (P_X[k] + 172) + ' 78 L ' + (P_X[k + 1] - 4) + ' 78', {}); }).join('') +
        kp.wire('ax', 'M 80 380 L 80 150 M 80 380 L 740 380', { cls: 'crx-ax', marker: 'none' }) +
        kp.wire('cv0', 'M 90 168 C 300 176 400 330 730 360', { cls: 'crx-wb crx-thick', marker: 'none' }) +
        kp.wire('cv1', 'M 90 366 C 380 360 520 240 730 168', { cls: 'crx-wr crx-thick', marker: 'none' }) +
        kp.wire('est', 'M ' + (P_BX + P_EST * P_BPX) + ' 160 L ' + (P_BX + P_EST * P_BPX) + ' 310', { cls: 'crx-wl dashed', marker: 'none' })) +
      P_PH.map(function (p, k) {
        return kp.box('n' + k, P_X[k], 40, '<span class="crx-ico">' + p[0] + '</span><b>' + p[1] + '</b><small>' + f('{0} months', p[2]) + '</small>', { w: 170, h: 76, cls: 'crx-node ' + p[3] });
      }).join('') +
      kp.box('dsub', 30, 150, hd('Design gets more detailed') +
        '<div class="row"><span class="chip blue">Concept</span><span class="chip blue">Schematic</span><span class="chip blue">Detailed design</span></div>' +
        li('Output: <b>drawings, specifications and a cost estimate</b>. The owner approves each stage.'), { w: 740, cls: 'card blue crx-card' }) +
      kp.box('ylab', 88, 140, 'High', { w: 60, cls: 'crx-ax' }) +
      kp.box('xlab', 600, 388, 'Time → handover', { w: 140, cls: 'crx-ax crx-r' }) +
      kp.box('l0', 120, 196, 'Ability to change the cost', { w: 220, cls: 'crx-tag blue' }) +
      kp.box('l1', 470, 196, 'Cost of making a change', { w: 220, cls: 'crx-tag red' }) +
      P_BIDS.map(function (b, k) {
        return kp.box('bl' + k, 40, 170 + 48 * k, b[0], { w: 150, h: 36, cls: 'crx-cap crx-r' }) +
          kp.box('b' + k, P_BX, 166 + 48 * k, my(b[1]), { w: Math.round(b[1] * P_BPX), h: 34, cls: 'crx-seg gray' });
      }).join('') +
      kp.box('estl', P_BX + P_EST * P_BPX - 120, 316, f('Owner’s estimate {0}', my(P_EST)), { w: 240, cls: 'crx-cap crx-c' }) +
      kp.box('dv', 40, 344, P_BIDS.map(function (b) { return b[0] + ' <b>' + pDev(b[1]) + '</b>'; }).join(' · '), { w: 720, cls: 'crx-tag gray' }) +
      kp.box('pick', 40, 344, f('GC C is <b>{0}</b> against the estimate: ask what it excludes. GC B is complete → <b>award to B</b>.', pDev(2150)), { w: 720, cls: 'crx-tag green' }) +
      kp.box('bld', 30, 150, hd('On site for 20 months') +
        li('The GC claims payment <b>each month</b> for work done; the owner’s side checks it.') +
        li('Questions go back to the designer as <b>RFIs</b> (requests for information).') +
        li('Owner changes become <b>change orders</b>: new price, maybe new dates.'), { w: 740, cls: 'card amber crx-card' }) +
      kp.box('hnd', 30, 150, hd('Handing over the keys') +
        '<div class="row"><span class="chip green">Inspections</span><span class="chip green">Punch list</span><span class="chip green">As-built drawings</span><span class="chip green">O&amp;M manuals</span><span class="chip green">Training</span><span class="chip green">Keys</span></div>' +
        li('A <b>defects period</b> follows: the GC must fix defects that appear after handover.'), { w: 740, cls: 'card green crx-card' }) +
      kp.box('dbb', 30, 150, hd('Design-bid-build') +
        li('The owner’s designer finishes the drawings, then GCs bid.') +
        li('Clear price comparison, but slower, and design gaps become <b>claims</b>.'), { w: 360, cls: 'card blue crx-card' }) +
      kp.box('dbx', 410, 150, hd('Design-build') +
        li('One firm designs and builds. Common in Japan, where large GCs have design departments.') +
        li('Faster, one point of responsibility, but <b>less price competition</b>.'), { w: 360, cls: 'card amber crx-card' }) +
      kp.moral('Decide early, change little, hand over complete'),
    steps: [
      { line: N2.at('h', 'all'), say: f('A building project runs through <b>four phases</b>. In this example they take {0} months in total.', P_TOT), run: function (a) {
        kp.paint(a, P_NODES); kp.wires(a, 'g0 g1 g2'); kp.mark(a, P_NODES, '', 'crx-on');
      }, wait: 3200 },
      { line: N2.at('des'), say: 'Design moves from <b>concept</b> to <b>schematic</b> to <b>detailed design</b>. The result is drawings, specifications and a cost estimate.', run: function (a) {
        kp.paint(a, P_NODES + ' dsub'); kp.wires(a, 'g0 g1 g2'); kp.mark(a, P_NODES, 'n0', 'crx-on');
      }, wait: 3800 },
      { line: N2.at('curve'), say: 'Early on, a decision can change the cost a lot and a change costs little. Later, the <b>cost of change</b> climbs fast.', run: function (a) {
        kp.paint(a, P_NODES + ' ylab xlab l0 l1'); kp.wires(a, 'g0 g1 g2 ax cv0 cv1'); kp.mark(a, P_NODES, 'n0', 'crx-on');
      }, wait: 4200 },
      { line: N2.at('bid'), say: f('In the <b>bid</b>, three GCs price the same drawings. The owner’s own estimate is {0}.', my(P_EST)), run: function (a) {
        kp.paint(a, P_NODES + ' bl0 bl1 bl2 b0 b1 b2 estl dv'); kp.wires(a, 'g0 g1 g2 est'); kp.mark(a, P_NODES, 'n1', 'crx-on'); pPick(a, false);
      }, wait: 4000 },
      { line: N2.at('low'), say: f('GC C is {0} against the estimate. A bid that low often <b>leaves something out</b> and returns later as claims.', pDev(2150)), run: function (a) {
        kp.paint(a, P_NODES + ' bl0 bl1 bl2 b0 b1 b2 estl pick'); kp.wires(a, 'g0 g1 g2 est'); kp.mark(a, P_NODES, 'n1', 'crx-on'); pPick(a, true);
      }, wait: 4200 },
      { line: N2.at('build'), say: 'During the <b>build</b>, the GC is paid monthly for work done. Questions become RFIs and owner changes become <b>change orders</b>.', run: function (a) {
        kp.paint(a, P_NODES + ' bld'); kp.wires(a, 'g0 g1 g2'); kp.mark(a, P_NODES, 'n2', 'crx-on');
      }, wait: 4000 },
      { line: N2.at('hand'), say: '<b>Handover</b> is more than keys: inspections, a punch list of small defects, as-built drawings and manuals for the people who will run the building.', run: function (a) {
        kp.paint(a, P_NODES + ' hnd'); kp.wires(a, 'g0 g1 g2'); kp.mark(a, P_NODES, 'n3', 'crx-on');
      }, wait: 4200 },
      { line: N2.at('h2', 'dbb', 'db'), say: 'Who designs? In <b>design-bid-build</b> the owner’s designer finishes first. In <b>design-build</b> one firm does both, which is common in Japan.', run: function (a) {
        kp.paint(a, P_NODES + ' dbb dbx'); kp.wires(a, 'g0 g1 g2'); kp.mark(a, P_NODES, 'n0 n1 n2', 'crx-on');
      }, wait: 4200 },
      { line: N2.at('curve', 'low', 'hand'), say: 'Spend effort <b>early</b>: a complete design and a realistic bid prevent most of the expensive surprises on site.', run: function (a) {
        kp.paint(a, P_NODES + ' ylab xlab l0 l1 moral'); kp.wires(a, 'g0 g1 g2 ax cv0 cv1'); kp.mark(a, P_NODES, P_NODES, 'crx-on');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. From land to leases: the real estate chain ======================= */
  /* Aoba Square: ¥ millions. Rentable area 8,000 m², rent ¥3,750 per m² per month. */
  var R_COST = [['Land', 1200], ['Construction', 2400], ['Soft costs: design, fees, finance', 400]];
  var R_TC = sum(R_COST.map(function (r) { return r[1]; }));
  var R_AREA = 8000, R_RENT = 3750, R_OCC = 95;
  var R_GPR = R_AREA * R_RENT * 12 / 1e6;
  var R_NOI = 240, R_CAP = 4.8, R_VAL = Math.round(R_NOI / (R_CAP / 100));
  var R_PROFIT = R_VAL - R_TC, R_POC = Math.round(100 * R_PROFIT / R_TC);
  if (R_TC !== 4000 || R_GPR !== 360 || R_VAL !== 5000 || R_PROFIT !== 1000 || R_POC !== 25 || R_COST[1][1] !== M_SUM) throw new Error('cr-property-life: data drifted');
  var N3 = notes('cr-property-life', [
    ['h', '# The developer’s path'],
    ['land', f('1. Buy land: {0}', my(R_COST[0][1]))],
    ['build', f('2. Build: {0} + soft costs {1} → total {2}', my(R_COST[1][1]), my(R_COST[2][1]), my(R_TC))],
    ['lease', f('3. Lease up: {0} m² at ¥{1} per m² per month', num(R_AREA), num(R_RENT))],
    ['stab', f('4. Stabilise: {0}% let, NOI {1} a year', R_OCC, my(R_NOI))],
    ['exit', f('5. Sell or hold: value {0}, profit {1} ({2}% on cost)', my(R_VAL), my(R_PROFIT), R_POC)],
    ['b1', ''],
    ['h2', '# Who runs the building'],
    ['am', 'Asset manager (AM): strategy and returns for the owner'],
    ['pm', 'Property manager (PM): tenants, rent, budget, contractors'],
    ['fm', 'Facility / building manager (FM/BM): equipment, cleaning, security'],
    ['b2', ''],
    ['h3', '# How each one earns'],
    ['earn', 'Developer: profit on risk · investor: NOI · AM/PM/FM: fees']
  ]);
  var kr = kit('r');
  var R_STG = [['🗺️', 'Land'], ['🏗️', 'Build'], ['🤝', 'Lease up'], ['📈', 'Stabilise'], ['💴', 'Sell or hold']];
  var R_X = [20, 176, 332, 488, 644];
  var R_NODES = 'n0 n1 n2 n3 n4';
  var rCost = function (k) {
    return hd('Development cost') + R_COST.slice(0, k).map(function (r) { return fld(r[0], my(r[1])); }).join('') +
      (k === R_COST.length ? fld('<b>Total cost</b>', my(R_TC)) : '');
  };
  var R_LAY = [['Owner / investor', 'Owns the building, takes the return', 'blue'], ['Asset manager (AM)', 'Plans: buy, hold, refurbish or sell', 'purple'],
    ['Property manager (PM)', 'Leases, rent collection, budgets, tenant care', 'amber'], ['Facility manager (FM/BM)', 'HVAC, lifts, cleaning, security, repairs', 'green']];
  S.push({
    level: 'core', id: 'cr-property-life', title: 'From Land to Leases: The Real Estate Chain', pillar: 'Value chain', file: 'property-chain.md',
    tag: 'A <b>developer</b> turns land into a let building; <b>investors</b> own it; <b>managers</b> earn fees for running it.',
    code: N3.code,
    html: svg([0, 1, 2, 3].map(function (k) { return kr.wire('g' + k, 'M ' + (R_X[k] + 138) + ' 66 L ' + (R_X[k + 1] - 4) + ' 66', {}); }).join('') +
        kr.wire('rent', 'M 640 300 C 560 300 540 170 470 160', { cls: 'crx-wg crx-thick' })) +
      R_STG.map(function (s, k) { return kr.box('n' + k, R_X[k], 30, '<span class="crx-ico">' + s[0] + '</span><b>' + s[1] + '</b>', { w: 136, h: 72, cls: 'crx-node blue' }); }).join('') +
      kr.box('cost', 20, 130, rCost(1), { w: 380, cls: 'card blue crx-card' }) +
      kr.box('lease', 420, 130, hd('Lease-up') + fld('Rentable area', num(R_AREA) + ' m²') + fld('Rent per m² per month', '¥' + num(R_RENT)) +
        fld('Potential rent a year', my(R_GPR)), { w: 360, cls: 'card amber crx-card' }) +
      kr.box('occ', 420, 290, f('Let: <b>{0}%</b> · NOI after costs: <b>{1}</b> a year', R_OCC, my(R_NOI)), { w: 360, cls: 'crx-tag amber' }) +
      kr.box('exit', 20, 300, f('Sold to an investor for <b>{0}</b> → profit <b>{1}</b> = <b>{2}%</b> on cost', my(R_VAL), my(R_PROFIT), R_POC), { w: 380, cls: 'crx-tag green' }) +
      R_LAY.map(function (l, k) {
        return kr.box('y' + k, 30, 124 + 64 * k, '<b>' + l[0] + '</b><small>' + l[1] + '</small>', { w: 410, h: 54, cls: 'crx-node ' + l[2] });
      }).join('') +
      kr.box('ytl', 30, 76, 'Running the building: who does what', { w: 410, cls: 'crx-cap' }) +
      kr.box('ten', 640, 270, '<span class="crx-ico">🧑‍💼</span><b>Tenants</b><small>Pay rent</small>', { w: 140, h: 76, cls: 'crx-node green' }) +
      kr.box('earn', 470, 124, '<table class="crx-tbl"><tr><th>Who</th><th>Earns</th></tr>' +
        '<tr><td>Developer</td><td>One-off profit, high risk</td></tr><tr><td>Investor</td><td>Steady NOI</td></tr>' +
        '<tr><td>AM / PM</td><td>Fees, often a % of value or rent</td></tr><tr><td>FM / BM</td><td>Service contracts</td></tr>' +
        '<tr><td>Leasing agent</td><td>A fee per signed lease</td></tr></table>', { w: 310, cls: 'card gray crx-card' }) +
      kr.moral('Developers earn on risk; managers earn on service'),
    steps: [
      { line: N3.at('h', 'land'), say: f('A <b>developer</b> starts with land. Aoba Estate buys a site for {0}.', my(R_COST[0][1])), run: function (a) {
        kr.paint(a, R_NODES + ' cost'); kr.wires(a, 'g0 g1 g2 g3'); kr.mark(a, R_NODES, 'n0', 'crx-on'); a.text(kr.id('cost'), rCost(1));
      }, wait: 3400 },
      { line: N3.at('build'), say: f('Then it builds: the {0} contract from the first lesson, plus <b>soft costs</b>. Total cost: <b>{1}</b>.', my(R_COST[1][1]), my(R_TC)), run: function (a) {
        kr.paint(a, R_NODES + ' cost'); kr.wires(a, 'g0 g1 g2 g3'); kr.mark(a, R_NODES, 'n1', 'crx-on'); a.text(kr.id('cost'), rCost(3));
      }, wait: 3800 },
      { line: N3.at('lease'), say: f('<b>Leasing</b> agents find tenants for {0} m² at ¥{1} per m² per month: {2} a year if every space is let.', num(R_AREA), num(R_RENT), my(R_GPR)), run: function (a) {
        kr.paint(a, R_NODES + ' cost lease'); kr.wires(a, 'g0 g1 g2 g3'); kr.mark(a, R_NODES, 'n2', 'crx-on'); a.text(kr.id('cost'), rCost(3));
      }, wait: 4000 },
      { line: N3.at('stab'), say: f('Once about {0}% is let, the building is <b>stabilised</b>. After vacancy and running costs it earns a NOI of {1} a year.', R_OCC, my(R_NOI)), run: function (a) {
        kr.paint(a, R_NODES + ' cost lease occ'); kr.wires(a, 'g0 g1 g2 g3'); kr.mark(a, R_NODES, 'n3', 'crx-on'); a.text(kr.id('cost'), rCost(3));
      }, wait: 4000 },
      { line: N3.at('exit'), say: f('An investor buys it for <b>{0}</b>. The developer’s profit is {1}, or {2}% on cost: the reward for years of risk.', my(R_VAL), my(R_PROFIT), R_POC), run: function (a) {
        kr.paint(a, R_NODES + ' cost lease occ exit'); kr.wires(a, 'g0 g1 g2 g3'); kr.mark(a, R_NODES, 'n4', 'crx-on'); a.text(kr.id('cost'), rCost(3));
      }, wait: 4200 },
      { line: N3.at('h2', 'am'), say: 'Now the building must be run. The owner hires an <b>asset manager</b> to plan: hold, refurbish or sell.', run: function (a) {
        kr.paint(a, 'ytl y0 y1'); kr.wires(a, ''); kr.mark(a, 'y0 y1 y2 y3', 'y1', 'crx-on');
      }, wait: 3600 },
      { line: N3.at('pm', 'fm'), say: 'The <b>property manager</b> looks after tenants, rent and budgets. The <b>facility manager</b> keeps the equipment and services running.', run: function (a) {
        kr.paint(a, 'ytl y0 y1 y2 y3 ten'); kr.wires(a, 'rent'); kr.mark(a, 'y0 y1 y2 y3', 'y2 y3', 'crx-on');
        a.send(kr.id('ten'), kr.id('y2'), 'Rent', 'ok');
      }, wait: 4000 },
      { line: N3.at('h3', 'earn'), say: 'Each player earns differently: the developer from <b>risk</b>, the investor from <b>NOI</b>, the managers from <b>fees</b>.', run: function (a) {
        kr.paint(a, 'ytl y0 y1 y2 y3 earn'); kr.wires(a, ''); kr.mark(a, 'y0 y1 y2 y3', '', 'crx-on');
      }, wait: 4000 },
      { line: N3.at('exit', 'earn'), say: 'Remember the chain: <b>land → build → lease → operate → sell</b>. The next level prices a building from its NOI.', run: function (a) {
        kr.paint(a, R_NODES + ' cost exit moral'); kr.wires(a, 'g0 g1 g2 g3'); kr.mark(a, R_NODES, R_NODES, 'crx-on'); a.text(kr.id('cost'), rCost(3));
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cr-money-chain': {
      facts: [
        ['Owner / client (発注者)', 'Commissions and pays for the building: a developer, a company, a public body.'],
        ['General contractor (元請, ゼネコン)', 'Holds the main construction contract and coordinates every trade on site.'],
        ['Subcontractor (下請)', 'A specialist firm (steel, concrete, MEP, finishes) hired by the GC or by another subcontractor.'],
        ['MEP', 'Mechanical, electrical and plumbing: HVAC, power, lighting, water, drainage, fire systems.'],
        ['Lump-sum (fixed-price) contract', 'One price for a defined scope; the contractor carries most cost risk.'],
        ['Cost-plus contract', 'The owner pays actual cost plus a fee; the owner carries more cost risk.']
      ],
      pitfalls: [
        'Reading the contract sum as the GC’s income: most of it passes straight to subcontractors.',
        'Ignoring cash flow: a profitable project can still strain a contractor that pays subs before it is paid.',
        'Pushing every risk onto the lowest tier, where firms have the least money to absorb it.'
      ],
      uses: [
        'Owners compare contract types (lump-sum, cost-plus, design-build) when they plan a project.',
        'Banks and owners check a GC’s margin and cash position before awarding big contracts.',
        'Procurement teams map the subcontract chain to manage safety, quality and payment risk.'
      ],
      interview: [
        { q: 'Why is a general contractor’s margin so thin when its contracts are so large?', a: 'Most of the contract value passes to subcontractors and suppliers. The GC keeps a fee for coordination and risk, often a few percent, so buying well and controlling change decide its profit.' },
        { q: 'What risk does a lump-sum contract move to the contractor?', a: 'Cost risk for the defined scope: if labour or material prices rise, the contractor absorbs it. Changes in scope by the owner are still priced as change orders.' }
      ]
    },
    'cr-phases': {
      facts: [
        ['Schematic design', 'The main layout, structure and systems are fixed; detail comes later.'],
        ['Tender / bid package', 'Drawings, specifications, contract terms and a bill of quantities sent to bidders.'],
        ['RFI', 'Request for information: a site question back to the designer.'],
        ['Change order (変更契約)', 'An agreed change to scope, price or dates during the build.'],
        ['Punch list', 'Small defects to fix before or just after handover.'],
        ['As-built drawings', 'Drawings updated to show what was actually built.']
      ],
      pitfalls: [
        'Starting the bid with an unfinished design, so the gaps return as claims and change orders.',
        'Awarding on price alone without checking exclusions, assumptions and the bidder’s capacity.',
        'Treating handover as a date instead of a process: missing manuals and asset data hurt operations for years.'
      ],
      uses: [
        'Owners set stage gates: no next phase without an approved design and cost estimate.',
        'Bid evaluation sheets score price, programme, method and team, not only price.',
        'Facility teams join before handover to check the equipment data they will need.'
      ],
      interview: [
        { q: 'Why is the lowest bid risky?', a: 'It may leave out scope, assume things the drawings do not say, or come from a firm that hopes to recover money through claims. Compare bids line by line against a complete scope.' },
        { q: 'Design-bid-build or design-build: when would you pick each?', a: 'Design-bid-build when the owner wants control of the design and clear price competition. Design-build when speed and one point of responsibility matter more than full price competition.' }
      ]
    },
    'cr-property-life': {
      facts: [
        ['Developer', 'Buys land, gets permits, builds and leases; earns a profit on cost when it sells or holds.'],
        ['Soft costs', 'Design fees, permits, legal, finance and marketing: everything except land and construction.'],
        ['Stabilised', 'Leased up to a normal long-run occupancy, so income is steady.'],
        ['Asset management (AM)', 'Strategy for the owner: business plan, capital spending, when to sell.'],
        ['Property management (PM)', 'Day-to-day landlord work: leases, rent, budgets, tenant relations.'],
        ['Facility / building management (FM/BM)', 'Running the physical building: maintenance, cleaning, security, energy.']
      ],
      pitfalls: [
        'Counting the developer’s profit before lease-up: empty space earns nothing and the loan interest keeps running.',
        'Mixing up PM and FM: one manages tenants and money, the other manages the building’s systems.',
        'Forgetting soft costs and finance cost in the development budget.'
      ],
      uses: [
        'Developers model cost, lease-up time and exit value before they buy land.',
        'Investors hire AMs and PMs and track them with monthly reports on rent, vacancy and costs.',
        'FM teams plan maintenance and repairs over the building’s life.'
      ],
      interview: [
        { q: 'What is the difference between property management and facility management?', a: 'Property management deals with tenants, leases, rent and budgets. Facility management keeps the physical building running: equipment, maintenance, cleaning, security and energy.' },
        { q: 'Where does a developer’s profit come from?', a: 'From the gap between total development cost and the value of the finished, leased building. It is a reward for taking land, permit, construction and leasing risk.' }
      ]
    }
  });
})();
