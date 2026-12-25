/* Oil & Gas track: Intermediate lessons (level 'mid'): the upstream life cycle, production operations and KPIs, and systems and data (the track's sample architecture diagram).
 * Same conventions as core.js: notes lines found by key, every step paints its full end state (lesson() works
 * out the complete state of every item for every step), numbers from fixed data with checks that throw, and
 * sentences with numbers built with F(...). People, companies and figures are fictional examples.
 * Every class and id starts with toilgas- (shared classes in core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'toilgas-', TONES = 'gray blue green red amber purple';
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (t) { return '<div class="toilgas-li">' + t + '</div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var F = function (s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return a[+k + 1]; }); };

  /* lesson(o): o.pre (id prefix), o.notes [[key, line]], o.items [[id, x, y, w, h, cls, html]],
   * o.wires [[id, d, cls]], o.css0 { id: { prop: value } } (start values of any CSS a step changes),
   * o.steps [{ k: key | [keys], say, on: 'visible ids', w: 'drawn wires', set: { id: html },
   * tone: { id: tone }, css: { id: { prop: value } }, send: [[from, to, label]], flash: 'ids', wait }] */
  function lesson(o) {
    var pre = P + o.pre + '-';
    var keys = o.notes.map(function (n) { return n[0]; });
    var at = function (k) { var i = keys.indexOf(k); if (i < 0) throw new Error('oil-gas ' + o.id + ': no note line ' + k); return i; };
    var base = {}, tone0 = {}, all = [];
    var html = o.items.map(function (it) {
      if (base[it[0]] !== undefined) throw new Error('oil-gas ' + o.id + ': duplicate item ' + it[0]);
      base[it[0]] = it[6]; all.push(pre + it[0]);
      var m = (' ' + it[5] + ' ').match(/ (gray|blue|green|red|amber|purple) /);
      tone0[it[0]] = m ? m[1] : '';
      return I(pre + it[0], it[1], it[2], it[6], { w: it[3] || undefined, h: it[4] || undefined, cls: it[5] + ' hidden' });
    }).join('');
    var wids = (o.wires || []).map(function (w) { return w[0]; });
    if (wids.length) html = svg(o.wires.map(function (w) { return wire(pre + w[0], w[1], { cls: w[2] || '' }); }).join('')) + html;
    var need = function (k, pool, what) { if (pool.indexOf(k) < 0) throw new Error('oil-gas ' + o.id + ': unknown ' + what + ' ' + k); };
    var list = function (s, pool, what) { return (s || '').split(/\s+/).filter(Boolean).map(function (k) { need(k, pool, what); return pre + k; }); };
    var names = Object.keys(base);
    var st = {};
    o.steps.forEach(function (s) {
      Object.keys(s.set || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).html = base[k]; });
      Object.keys(s.tone || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).tone = tone0[k]; });
      Object.keys(s.css || {}).forEach(function (k) {
        need(k, names, 'item'); st[k] = st[k] || {}; st[k].css = st[k].css || {};
        Object.keys(s.css[k]).forEach(function (p) {
          if (!o.css0 || !o.css0[k] || o.css0[k][p] === undefined) throw new Error('oil-gas ' + o.id + ': no start value for ' + k + ' ' + p);
          st[k].css[p] = o.css0[k][p];
        });
      });
    });
    var steps = o.steps.map(function (s) {
      Object.keys(s.set || {}).forEach(function (k) { st[k].html = s.set[k]; });
      Object.keys(s.tone || {}).forEach(function (k) { st[k].tone = s.tone[k]; });
      Object.keys(s.css || {}).forEach(function (k) { Object.keys(s.css[k]).forEach(function (p) { st[k].css[p] = s.css[k][p]; }); });
      var snap = JSON.parse(JSON.stringify(st)), changed = s.set || {};
      var on = list(s.on, names, 'item'), won = list(s.w, wids, 'wire'), fl = list(s.flash, names, 'item');
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      (s.send || []).forEach(function (x) { need(x[0], names, 'item'); need(x[1], names, 'item'); });
      return {
        line: [].concat(s.k).map(at), say: s.say, wait: s.wait || 3800,
        run: function (a) {
          Object.keys(snap).forEach(function (k) {
            var v = snap[k], id = pre + k;
            if (v.html !== undefined) { if (changed[k] !== undefined && !a.instant) a.set(id, v.html); else a.text(id, v.html); }
            if (v.tone !== undefined) { a.rm(id, TONES); if (v.tone) a.add(id, v.tone); }
            if (v.css) Object.keys(v.css).forEach(function (p) { a.css(id, p, v.css[p]); });
          });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          wids.forEach(function (w) { if (won.indexOf(pre + w) >= 0) a.draw(pre + w); else a.rm(pre + w, 'drawn'); });
          if (fl.length) a.flash(fl);
          (s.send || []).forEach(function (x) { a.send(pre + x[0], pre + x[1], x[2]); });
        }
      };
    });
    return { level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.map(function (n) { return n[1]; }).join('\n'), html: html, steps: steps };
  }

  var S = [];

  /* ======================= 1. Upstream: from prospect to plug and abandon ======================= */
  /* fictional Hikari field: oil in place (million bbl), recovery factor, plateau rate (bbl/day), decline per year */
  var OIP = 600, RF = 0.3, REC = OIP * RF, PLAT = 40000, PLAT_Y = PLAT * 365 / 1e6, DECL = 0.12;
  /* life of a field: [phase, start year, years, tone] */
  var PH = [['Exploration', 0, 3, 'blue'], ['Appraisal', 3, 2, 'purple'], ['Development', 5, 4, 'amber'], ['Production', 9, 25, 'green'], ['Decommissioning', 34, 2, 'red']];
  /* first 10 production years (million bbl): build-up year, 3 plateau years, then 12% decline a year */
  var PR = [6, PLAT_Y, PLAT_Y, PLAT_Y];
  for (var y = 1; y <= 6; y++) PR.push(Math.round(PLAT_Y * Math.pow(1 - DECL, y) * 10) / 10);
  var PR_SUM = Math.round(sum(PR) * 10) / 10;
  PH.forEach(function (p, k) { if (k && p[1] !== PH[k - 1][1] + PH[k - 1][2]) throw new Error('og-upstream: phases not contiguous'); });
  if (Math.abs(REC - 180) > 1e-9 || Math.abs(PLAT_Y - 14.6) > 1e-9 || PH[4][1] + PH[4][2] !== 36 || PR.length !== 10 ||
    PR[4] !== 12.8 || PR[9] !== 6.8 || PR_SUM !== 107.1) throw new Error('og-upstream: data drifted');
  var GX = 170, GSC = 7.5;
  var PH_ITEMS = [];
  PH.forEach(function (p, k) {
    var y0 = 62 + k * 52;
    PH_ITEMS.push(['pl' + k, 14, y0 + 2, 150, 0, 'toilgas-axl toilgas-left', F('<b>{0}</b><br>{1} yrs', p[0], p[2])]);
    PH_ITEMS.push(['pb' + k, GX + p[1] * GSC, y0, p[2] * GSC, 26, 'toilgas-bar ' + p[3], '']);
  });
  var PHASES = PH_ITEMS.map(function (p) { return p[0]; }).join(' ') + ' fo';
  var PSC = 13.7, PBASE = 350;
  var PC_ITEMS = [];
  PR.forEach(function (v, k) {
    var h = Math.round(v * PSC);
    PC_ITEMS.push(['pc' + k, 40 + k * 40, PBASE - h, 28, h, 'toilgas-col ' + (k === 0 ? 'blue' : k < 4 ? 'green' : 'amber'), '']);
    PC_ITEMS.push(['px' + k, 34 + k * 40, PBASE + 6, 40, 0, 'toilgas-axl', 'Y' + (k + 1)]);
  });
  var PCOLS = PC_ITEMS.map(function (p) { return p[0]; }).join(' ') + ' pax';
  var GEO = 'g0 g1 g2 g3 surf trap';
  S.push(lesson({
    level: 'mid', id: 'og-upstream', pre: 'm1', title: 'Upstream: From Prospect to Plug and Abandon', pillar: 'Upstream', file: 'upstream.md',
    tag: 'An oil field lives for <b>30 years or more</b>: years of exploring and building come <b>before the first barrel</b>, and the wells must be sealed at the end.',
    notes: [
      ['h1', '# Where oil and gas sit'],
      ['r1', 'Source rock makes it; reservoir rock holds it; a seal traps it'],
      ['b1', ''],
      ['h2', '# Explore and appraise'],
      ['e1', 'Seismic surveys map the rock with sound waves'],
      ['e2', 'An exploration well tests the idea; many find nothing'],
      ['e3', 'Reserves = oil in place × recovery factor'],
      ['b2', ''],
      ['h3', '# Develop and produce'],
      ['d1', 'Final investment decision (FID), then years of building'],
      ['d2', 'Production builds up, holds a plateau, then declines'],
      ['d3', 'Workovers and new wells slow the decline'],
      ['b3', ''],
      ['h4', '# The end of a field'],
      ['a1', 'Plug and abandon: seal the wells with cement, remove the facilities'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Years of spending come before the first barrel']
    ],
    items: [
      ['surf', 14, 98, 200, 0, 'toilgas-axl toilgas-left', 'surface'],
      ['g0', 10, 120, 430, 62, 'toilgas-layer gray', '<span>shale and sand</span>'],
      ['g1', 10, 182, 430, 48, 'toilgas-layer purple', '<span>seal rock</span>'],
      ['g2', 10, 230, 430, 70, 'toilgas-layer amber', '<span>reservoir rock</span>'],
      ['g3', 10, 300, 430, 70, 'toilgas-layer gray', '<span>source rock</span>'],
      ['trap', 120, 196, 200, 60, 'toilgas-trap amber', ''],
      ['ship', 30, 70, 130, 0, 'toilgas-tag blue', 'seismic survey'],
      ['rig', 196, 62, 48, 58, 'toilgas-rig', '<i></i>rig'],
      ['shaft', 218, 120, 5, 102, 'toilgas-shaft', ''],
      ['plug', 208, 150, 24, 24, 'toilgas-tag gray', ''],
      ['info', 460, 20, 320, 0, 'card blue toilgas-box', ''],
      ['res', 460, 20, 320, 0, 'card green toilgas-box', hd('Appraisal: how big is it?') + li(F('Oil in place: <b>{0} million bbl</b>', OIP)) +
        li(F('Recovery factor: <b>{0}%</b> can be produced', RF * 100)) + '<div class="toilgas-big">' + F('{0} million bbl', REC) + '</div>' + li('These are the <b>reserves</b>.')],
      ['fo', GX + PH[3][1] * GSC, 40, 3, 290, 'toilgas-vline green', '<span>first oil</span>'],
      ['tinfo', 460, 20, 320, 0, 'card amber toilgas-box', hd('Final investment decision (FID)') + li('After appraisal, the owners decide to <b>spend billions</b> on wells, platforms and pipelines.') +
        li(F('In this example, first oil comes <b>{0} years</b> after exploration starts.', PH[3][1]))],
      ['pax', 30, PBASE, 410, 2, 'toilgas-axis', ''],
      ['pinfo', 460, 20, 320, 0, 'card green toilgas-box', hd('Production profile') + li(F('Plateau: <b>{0} bbl/day</b> = {1} million bbl a year', fmt(PLAT), PLAT_Y)) +
        li(F('Then it falls about <b>{0}%</b> a year as pressure drops and water rises.', DECL * 100)) + li(F('First 10 years: <b>{0} million bbl</b> of the {1} million in reserves.', PR_SUM, REC))],
      ['winfo', 460, 20, 320, 0, 'card amber toilgas-box', hd('Fighting the decline') + li('<b>Workovers</b> repair or clean old wells.') + li('<b>Infill wells</b> reach oil the first wells missed.') + li('<b>Water or gas injection</b> keeps the reservoir pressure up.')],
      ['dinfo', 460, 20, 320, 0, 'card red toilgas-box', hd('Decommissioning') + li('Each well is <b>plugged with cement</b> so oil and gas cannot leak later.') + li('Platforms and pipes are removed or made safe. The cost is set aside years earlier as a <b>provision</b>.')],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>Years of spending come before the first barrel</span>']
    ].concat(PH_ITEMS).concat(PC_ITEMS),
    steps: [
      { k: ['h1', 'r1'], say: 'Oil forms in <b>source rock</b>, moves up into porous <b>reservoir rock</b> and stays there only if a tight <b>seal</b> above forms a trap.',
        on: GEO + ' info', flash: 'trap',
        set: { info: hd('A trap') + li('<b>Source rock</b>: rich in old plant and animal matter, cooked over millions of years.') + li('<b>Reservoir</b>: sandstone or limestone with tiny pores.') + li('<b>Seal</b>: tight rock such as shale or salt.') } },
      { k: ['h2', 'e1'], say: 'A <b>seismic survey</b> sends sound into the ground and listens to the echoes. Geologists turn them into a 3D picture of the rock.',
        on: GEO + ' ship info', send: [['ship', 'trap', 'sound']],
        set: { info: hd('Seismic survey') + li('Echoes from each rock layer show where a trap <b>might</b> be.') + li('A map is still a guess: only a well can prove there is oil.') } },
      { k: 'e2', say: 'An <b>exploration well</b> tests the idea. Offshore, one well can cost tens of millions of dollars, and many find no oil at all: a <b>dry hole</b>.',
        on: GEO + ' rig shaft info', flash: 'rig',
        set: { info: hd('Exploration well') + li('Success: the well finds oil or gas in the trap.') + li('Failure: a <b>dry hole</b>. The money is spent and written off.') } },
      { k: 'e3', say: F('<b>Appraisal</b> wells size the find. {0} million barrels are in place, but only about {1}% can be produced, so the reserves are <b>{2} million barrels</b>.', OIP, RF * 100, REC),
        on: GEO + ' rig shaft res', tone: { trap: 'green' } },
      { k: ['h3', 'd1'], say: F('With the size known, the owners take the <b>final investment decision</b> and build for years. Here first oil arrives in year <b>{0}</b>.', PH[3][1]),
        on: PHASES + ' tinfo', flash: 'pb2' },
      { k: 'd2', say: F('Production <b>builds up</b>, holds a <b>plateau</b> of {0} barrels a day, then <b>declines</b> about {1}% a year.', fmt(PLAT), DECL * 100),
        on: PCOLS + ' pinfo', wait: 4400 },
      { k: 'd3', say: 'Engineers fight the decline with <b>workovers</b>, new <b>infill wells</b> and water or gas <b>injection</b>. Every barrel they add uses facilities that are already paid for.',
        on: PCOLS + ' winfo', tone: { pc4: 'red', pc5: 'red', pc6: 'red', pc7: 'red', pc8: 'red', pc9: 'red' } },
      { k: ['h4', 'a1'], say: 'At the end, every well is <b>plugged and abandoned</b> with cement, and the facilities are removed. The bill comes when the field earns nothing.',
        on: GEO + ' shaft plug dinfo', tone: { trap: 'gray' }, flash: 'plug' },
      { k: ['h5', 't1'], say: F('Upstream is <b>long, risky and capital-heavy</b>: {0} years of spending before the first barrel, and a clean-up bill after the last.', PH[3][1]),
        on: PHASES + ' moral' }
    ]
  }));

  /* ======================= 2. Production operations and KPIs ======================= */
  /* fictional Minato platform, boe/day */
  var POT = 50000, LOSS = [['Planned', 2500, 'amber'], ['Unplanned', 3000, 'red'], ['Wells', 1000, 'purple']];
  var ACT = POT - sum(LOSS.map(function (l) { return l[1]; })), PE = Math.round(100 * ACT / POT);
  /* unplanned losses by cause, boe/day */
  var CAUSE = [['Gas compressor', 1800], ['Power supply', 700], ['Instruments', 500]];
  var OPEX = 120e6, BOE_Y = ACT * 365, LC = OPEX / BOE_Y;
  var ACT2 = ACT + LOSS[1][1] / 2, LC2 = OPEX / (ACT2 * 365);
  var ADDED = 18.0, RRR = Math.round(100 * ADDED / (BOE_Y / 1e6));
  if (ACT !== 43500 || PE !== 87 || sum(CAUSE.map(function (c) { return c[1]; })) !== LOSS[1][1] || BOE_Y !== 15877500 ||
    LC.toFixed(2) !== '7.56' || ACT2 !== 45000 || LC2.toFixed(2) !== '7.31' || RRR !== 113) throw new Error('og-ops-kpis: data drifted');
  /* waterfall: y axis from 40,000 (base y 340) at 0.025 px per boe/d */
  var WB = 340, WS = 0.025, wy = function (v) { return Math.round(WB - (v - 40000) * WS); };
  var WX = [30, 130, 230, 330, 430];
  var wcol = function (id, k, top, bot, t) { return [id, WX[k], wy(top), 80, wy(bot) - wy(top), 'toilgas-col ' + t, '']; };
  var lev = [POT, POT - LOSS[0][1], POT - LOSS[0][1] - LOSS[1][1], ACT];
  var lev2 = [POT, POT - LOSS[0][1], POT - LOSS[0][1] - LOSS[1][1] / 2, ACT2];
  var wlab = function (id, k, top, html) { return [id, WX[k] - 10, wy(top) - 22, 100, 0, 'toilgas-axl', html]; };
  var wlab2 = function (id, k, bot, html) { return [id, WX[k] - 10, wy(bot) + 4, 100, 0, 'toilgas-axl', html]; };
  /* positions of the moving columns and their value labels for one set of levels (loss labels sit under their bar) */
  var wpos = function (L, act) {
    return { c2: { top: wy(L[1]) + 'px', height: (wy(L[2]) - wy(L[1])) + 'px' }, c3: { top: wy(L[2]) + 'px' }, c4: { top: wy(act) + 'px', height: (WB - wy(act)) + 'px' },
      v2: { top: (wy(L[2]) + 4) + 'px' }, v3: { top: (wy(L[3]) + 4) + 'px' }, v4: { top: (wy(act) - 22) + 'px' } };
  };
  var WCSS0 = wpos(lev, ACT), WCSS2 = wpos(lev2, ACT2);
  var WSET0 = { v2: '<b>−' + fmt(LOSS[1][1]) + '</b>', v4: '<b>' + fmt(ACT) + '</b>' };
  var withBase = function (o) { Object.keys(WSET0).forEach(function (k) { o[k] = WSET0[k]; }); return o; };
  var WATER0 = 'wax c0 x0 v0', WLOSS = 'c1 c2 c3 x1 x2 x3 v1 v2 v3', WACT = 'c4 x4 v4';
  S.push(lesson({
    level: 'mid', id: 'og-ops-kpis', pre: 'm2', title: 'Production Operations and Their KPIs', pillar: 'Operations', file: 'operations.md',
    tag: 'Operations teams track how much of the <b>potential</b> they deliver, what each lost barrel costs, and whether <b>reserves</b> keep up.',
    notes: [
      ['h1', '# From potential to actual production'],
      ['c1', 'Potential: what wells and plant could deliver'],
      ['c2', 'Losses: planned maintenance, unplanned trips, wells and reservoir'],
      ['c3', 'Production efficiency = actual ÷ potential'],
      ['b1', ''],
      ['h2', '# Attack the biggest loss first'],
      ['u1', 'Rank unplanned losses by cause (a Pareto chart)'],
      ['b2', ''],
      ['h3', '# Unit cost'],
      ['l1', 'Lifting cost = operating cost ÷ barrels produced'],
      ['l2', 'Most costs are fixed, so more uptime means a lower unit cost'],
      ['b3', ''],
      ['h4', '# Reserves'],
      ['r1', 'Reserves replacement ratio = reserves added ÷ produced'],
      ['b4', ''],
      ['h5', '# The morning meeting'],
      ['m1', 'Safety first, then production against plan, losses and backlog'],
      ['b5', ''],
      ['h6', '# Takeaway'],
      ['t1', 'A lost barrel still carries its share of the fixed cost']
    ],
    items: [
      ['wax', 20, WB, 500, 2, 'toilgas-axis', ''],
      wcol('c0', 0, POT, 40000, 'blue'), wcol('c1', 1, lev[0], lev[1], 'amber'), wcol('c2', 2, lev[1], lev[2], 'red'),
      wcol('c3', 3, lev[2], lev[3], 'purple'), wcol('c4', 4, ACT, 40000, 'green'),
      ['x0', WX[0] - 10, WB + 6, 100, 0, 'toilgas-axl', 'Potential'],
      ['x1', WX[1] - 10, WB + 6, 100, 0, 'toilgas-axl', 'Planned'],
      ['x2', WX[2] - 10, WB + 6, 100, 0, 'toilgas-axl', 'Unplanned'],
      ['x3', WX[3] - 10, WB + 6, 100, 0, 'toilgas-axl', 'Wells'],
      ['x4', WX[4] - 10, WB + 6, 100, 0, 'toilgas-axl', 'Actual'],
      wlab('v0', 0, POT, '<b>' + fmt(POT) + '</b>'), wlab2('v1', 1, lev[1], '<b>−' + fmt(LOSS[0][1]) + '</b>'),
      wlab2('v2', 2, lev[2], '<b>−' + fmt(LOSS[1][1]) + '</b>'), wlab2('v3', 3, lev[3], '<b>−' + fmt(LOSS[2][1]) + '</b>'), wlab('v4', 4, ACT, '<b>' + fmt(ACT) + '</b>'),
      ['ynote', 20, 20, 500, 0, 'toilgas-axl toilgas-left', 'boe/day · the axis starts at 40,000'],
      ['info', 540, 40, 240, 0, 'card blue toilgas-box', ''],
      ['dash', 540, 40, 240, 0, 'card purple toilgas-box', hd('Morning meeting') + li('<b>Safety</b>: incidents, permits, barriers') + li(F('<b>Production</b>: {0} vs plan {1}', fmt(ACT), fmt(44000))) +
        li('<b>Losses</b>: top causes and owners') + li('<b>Backlog</b>: overdue maintenance')],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>A lost barrel still carries its share of the fixed cost</span>']
    ],
    css0: WCSS0,
    steps: [
      { k: ['h1', 'c1'], say: F('Start from the <b>potential</b>: what the wells and the plant could deliver if nothing stopped. Here, <b>{0} boe a day</b>.', fmt(POT)),
        on: WATER0 + ' ynote info',
        set: { info: hd('Potential') + '<div class="toilgas-big">' + fmt(POT) + '</div>' + li('Set by the wells and by the smallest unit in the plant.') } },
      { k: 'c2', say: F('Then subtract the <b>losses</b>: {0} for planned maintenance, {1} for unplanned trips and {2} from wells and the reservoir.', fmt(LOSS[0][1]), fmt(LOSS[1][1]), fmt(LOSS[2][1])),
        on: WATER0 + ' ' + WLOSS + ' ynote info',
        set: { info: hd('Losses (deferment)') + li('<b>Planned</b>: maintenance, inspections') + li('<b>Unplanned</b>: trips and breakdowns') + li('<b>Wells</b>: sand, water, low pressure') } },
      { k: 'c3', say: F('What is left is the <b>actual</b>: {0} boe a day. Production efficiency is {0} ÷ {1} = <b>{2}%</b>.', fmt(ACT), fmt(POT), PE),
        on: WATER0 + ' ' + WLOSS + ' ' + WACT + ' ynote info', flash: 'c4',
        set: { info: hd('Production efficiency') + '<div class="toilgas-big">' + PE + '%</div>' + li(F('{0} ÷ {1}', fmt(ACT), fmt(POT))) } },
      { k: ['h2', 'u1'], say: F('Unplanned losses are the ones to attack. Ranked by cause, the <b>gas compressor</b> alone costs {0} of the {1} boe a day.', fmt(CAUSE[0][1]), fmt(LOSS[1][1])),
        on: WATER0 + ' ' + WLOSS + ' ' + WACT + ' ynote info', flash: 'c2', tone: { info: 'red' },
        set: { info: hd('Unplanned losses by cause') + CAUSE.map(function (c) { return li(F('{0}: <b>{1}</b> ({2}%)', c[0], fmt(c[1]), Math.round(100 * c[1] / LOSS[1][1]))); }).join('') } },
      { k: ['h3', 'l1'], say: F('<b>Lifting cost</b> is operating cost per barrel: ${0} million a year ÷ {1} boe = <b>${2} per boe</b>.', OPEX / 1e6, fmt(BOE_Y), LC.toFixed(2)),
        on: WATER0 + ' ' + WLOSS + ' ' + WACT + ' ynote info', tone: { info: 'amber' },
        set: { info: hd('Lifting cost') + li(F('Opex <b>${0}M</b> a year', OPEX / 1e6)) + li(F('÷ {0} boe', fmt(BOE_Y))) + '<div class="toilgas-big">$' + LC.toFixed(2) + ' / boe</div>' } },
      { k: 'l2', say: F('Halve the unplanned losses and output rises to {0}. The opex hardly changes, so lifting cost falls to <b>${1}</b>.', fmt(ACT2), LC2.toFixed(2)),
        on: WATER0 + ' ' + WLOSS + ' ' + WACT + ' ynote info', tone: { info: 'green', c2: 'amber' }, flash: 'c4',
        css: WCSS2,
        set: { v2: '<b>−' + fmt(LOSS[1][1] / 2) + '</b>', v4: '<b>' + fmt(ACT2) + '</b>',
          info: hd('Fewer trips') + li(F('Output <b>{0} → {1}</b>', fmt(ACT), fmt(ACT2))) + li(F('Lifting cost <b>${0} → ${1}</b>', LC.toFixed(2), LC2.toFixed(2))) + li('Same crew, same platform, more barrels.') } },
      { k: ['h4', 'r1'], say: F('Every barrel produced shrinks the reserves. This year {0} million boe were produced and {1} million added: a reserves replacement ratio of <b>{2}%</b>.', (BOE_Y / 1e6).toFixed(1), ADDED.toFixed(1), RRR),
        on: WATER0 + ' ' + WLOSS + ' ' + WACT + ' ynote info', tone: { info: 'purple', c2: 'red' }, css: WCSS0,
        set: withBase({ info: hd('Reserves replacement') + li(F('Produced: <b>{0}M boe</b>', (BOE_Y / 1e6).toFixed(1))) + li(F('Added: <b>{0}M boe</b>', ADDED.toFixed(1))) + '<div class="toilgas-big">' + RRR + '%</div>' + li('Above 100% means the company is not shrinking.') }) },
      { k: ['h5', 'm1'], say: 'Each morning the team meets for a few minutes: <b>safety first</b>, then production against plan, the biggest losses and the maintenance backlog.',
        on: WATER0 + ' ' + WLOSS + ' ' + WACT + ' ynote dash', tone: { c2: 'red' }, css: WCSS0, set: withBase({}) },
      { k: ['h6', 't1'], say: 'Crews, platforms and contracts cost almost the same whether the plant runs or not. Uptime is the cheapest barrel there is.',
        on: WATER0 + ' ' + WLOSS + ' ' + WACT + ' ynote dash moral', tone: { c2: 'red' }, css: WCSS0, set: withBase({}) }
    ]
  }));

  /* ======================= 3. Systems and data: a sample architecture ======================= */
  var TAGS = 20000, PTS = TAGS * 86400;
  /* allocation: export meter vs well tests (boe/day) */
  var EXPORT = 43500, WT = [['Well A', 15000], ['Well B', 18000], ['Well C', 12000]];
  var WT_SUM = sum(WT.map(function (w) { return w[1]; })), AF = EXPORT / WT_SUM;
  var ALLOC = WT.map(function (w) { return Math.round(w[1] * AF); });
  if (PTS !== 1728000000 || WT_SUM !== 45000 || sum(ALLOC) !== EXPORT || ALLOC[0] !== 14500 || AF.toFixed(3) !== '0.967') throw new Error('og-systems: data drifted');
  var nd = function (id, x, y, name, sub) { return [id, x, y, 116, 56, 'toilgas-node gray', name + '<small>' + sub + '</small>']; };
  S.push(lesson({
    level: 'mid', id: 'og-systems', pre: 'm3', title: 'Systems and Data: From Sensor to Dashboard', pillar: 'Systems', file: 'systems.md',
    tag: 'Plant data flows from <b>sensors</b> through control systems and a <b>historian</b>, across a guarded OT/IT boundary, into ERP, accounting and analytics.',
    notes: [
      ['h1', '# Operational technology (OT)'],
      ['o1', 'Sensors measure pressure, temperature, flow and vibration'],
      ['o2', 'DCS / SCADA: operators watch and control the plant'],
      ['o3', 'A separate safety system (SIS) can shut the plant down'],
      ['o4', 'The historian stores every reading as a time series'],
      ['b1', ''],
      ['h2', '# The OT / IT boundary'],
      ['i1', 'A guarded zone (DMZ) lets data out without opening a way in'],
      ['b2', ''],
      ['h3', '# Information technology (IT)'],
      ['i2', 'ERP: maintenance work orders, purchasing, finance'],
      ['i3', 'Production accounting splits the metered total back to each well'],
      ['i4', 'A data platform joins it all for dashboards and AI'],
      ['b3', ''],
      ['h4', '# Data problems you will meet'],
      ['q1', 'Different tag names, gaps, units and a weak asset hierarchy'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Value comes from joining OT and IT data, safely']
    ],
    items: [
      ['ot', 6, 10, 390, 220, 'toilgas-region amber', '<span>OT · plant</span>'],
      ['it', 404, 10, 390, 220, 'toilgas-region blue', '<span>IT · business</span>'],
      nd('sen', 16, 50, 'Sensors', 'field'),
      nd('ctl', 142, 50, 'DCS / SCADA', 'control room'),
      nd('sis', 142, 150, 'Safety system', 'SIS'),
      nd('his', 270, 50, 'Historian', 'time series'),
      nd('dp', 418, 95, 'Data platform', 'lake / warehouse'),
      nd('ana', 546, 40, 'Dashboards &amp; AI', 'insight'),
      nd('pa', 546, 160, 'Production acct.', 'allocation'),
      nd('erp', 674, 95, 'ERP', 'maintenance, finance'),
      ['fw', 399, 30, 3, 190, 'toilgas-vline red', ''],
      ['fwl', 330, 202, 140, 0, 'toilgas-axl toilgas-fw', 'firewall · DMZ'],
      ['info', 30, 245, 740, 0, 'card blue toilgas-box', ''],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>Value comes from joining OT and IT data, safely</span>']
    ],
    wires: [['w0', 'M 132 78 L 142 78', 'toilgas-oil'], ['w1', 'M 258 78 L 270 78', 'toilgas-oil'], ['w2', 'M 74 106 L 74 178 L 142 178', 'toilgas-hot'],
      ['w3', 'M 386 78 L 394 78 L 394 123 L 418 123', 'toilgas-oil'], ['w4', 'M 534 112 L 546 76', 'toilgas-gas'], ['w5', 'M 534 134 L 546 180', 'toilgas-gas'],
      ['w6', 'M 674 123 L 534 123', 'toilgas-gas']],
    steps: [
      { k: ['h1', 'o1'], say: 'It starts in the field: thousands of <b>sensors</b> measure pressure, temperature, flow and vibration, many times a minute.',
        on: 'ot sen info', tone: { sen: 'amber' },
        set: { info: hd('Sensors and instruments') + li('Each signal has a <b>tag</b> name, such as a pressure on one pump.') + li(F('A platform can have about <b>{0}</b> tags.', fmt(TAGS))) } },
      { k: 'o2', say: 'The <b>DCS</b> (or SCADA, for spread-out sites such as pipelines) shows the plant to operators in the control room and sends commands to valves and pumps.',
        on: 'ot sen ctl info', w: 'w0', tone: { sen: 'amber', ctl: 'amber' }, send: [['sen', 'ctl', 'data']],
        set: { info: hd('DCS / SCADA') + li('Operators see live values, alarms and trends.') + li('Control loops keep levels and pressures on target, second by second.') } },
      { k: 'o3', say: 'A separate <b>safety instrumented system</b> watches critical values and shuts the plant down on its own if they go out of range.',
        on: 'ot sen ctl sis info', w: 'w0 w2', tone: { sen: 'amber', ctl: 'amber', sis: 'red' }, flash: 'sis',
        set: { info: hd('Safety instrumented system (SIS)') + li('Independent of normal control, so one failure cannot disable both.') + li('Changes to it need strict review and testing.') } },
      { k: 'o4', say: F('The <b>historian</b> stores every reading. {0} tags read once a second make <b>{1}</b> values a day.', fmt(TAGS), fmt(PTS)),
        on: 'ot sen ctl sis his info', w: 'w0 w1 w2', tone: { sen: 'amber', ctl: 'amber', sis: 'red', his: 'amber' }, send: [['ctl', 'his', 'data']],
        set: { info: hd('Historian') + li(F('{0} × 86,400 s = <b>{1}</b> values a day', fmt(TAGS), fmt(PTS))) + li('Engineers use it to study trips, trends and performance.') } },
      { k: ['h2', 'i1'], say: 'Plant networks must not be reachable from the office or the internet. A guarded zone, the <b>DMZ</b>, lets data flow out to IT without opening a way back in.',
        on: 'ot it sen ctl sis his fw fwl dp info', w: 'w0 w1 w2 w3', tone: { sen: 'amber', ctl: 'amber', sis: 'red', his: 'amber', dp: 'blue' }, send: [['his', 'dp', 'copy']],
        set: { info: hd('OT / IT boundary') + li('Firewalls, and sometimes one-way <b>data diodes</b>, sit between the layers.') + li('A cyber attack on OT can stop production or hurt people, so this boundary matters.') } },
      { k: ['h3', 'i2'], say: '<b>ERP</b> runs the business side: maintenance work orders, spare parts, purchasing and finance.',
        on: 'ot it sen ctl sis his fw fwl dp erp info', w: 'w0 w1 w2 w3 w6', tone: { sen: 'amber', ctl: 'amber', sis: 'red', his: 'amber', dp: 'blue', erp: 'blue' },
        set: { info: hd('ERP and maintenance') + li('A failed pump becomes a <b>work order</b> with parts, hours and cost.') + li('The <b>asset hierarchy</b> (site → unit → equipment) links each work order to a tag.') } },
      { k: 'i3', say: F('<b>Production accounting</b> splits what the export meter measured back to each well. The well tests add up to {0}, the meter says {1}, so each test is scaled by <b>{2}</b>.', fmt(WT_SUM), fmt(EXPORT), AF.toFixed(3)),
        on: 'ot it sen ctl sis his fw fwl dp erp pa info', w: 'w0 w1 w2 w3 w5 w6', tone: { sen: 'amber', ctl: 'amber', sis: 'red', his: 'amber', dp: 'blue', erp: 'blue', pa: 'purple' }, flash: 'pa',
        set: { info: hd('Allocation') + li(F('Meter {0} ÷ well tests {1} = <b>{2}</b>', fmt(EXPORT), fmt(WT_SUM), AF.toFixed(3))) +
          li(WT.map(function (w, k) { return F('{0}: {1} → <b>{2}</b>', w[0], fmt(w[1]), fmt(ALLOC[k])); }).join(' · ')) + li('Partners and governments are paid from these numbers.') }, wait: 4600 },
      { k: 'i4', say: 'A <b>data platform</b> joins historian, ERP and accounting data, so dashboards and AI models can see the whole picture.',
        on: 'ot it sen ctl sis his fw fwl dp erp pa ana info', w: 'w0 w1 w2 w3 w4 w5 w6', tone: { sen: 'amber', ctl: 'amber', sis: 'red', his: 'amber', dp: 'blue', erp: 'blue', pa: 'purple', ana: 'green' },
        set: { info: hd('Data platform') + li('Example question: which pumps fail most, and what do they cost in lost barrels?') + li('That needs <b>sensor</b> data and <b>work order</b> data in one place.') } },
      { k: ['h4', 'q1'], say: 'The hard part is rarely the tool. It is the data: different tag names on each site, gaps, mixed units and an asset hierarchy that does not match.',
        on: 'ot it sen ctl sis his fw fwl dp erp pa ana info', w: 'w0 w1 w2 w3 w4 w5 w6', tone: { sen: 'amber', ctl: 'amber', sis: 'red', his: 'amber', dp: 'red', erp: 'blue', pa: 'purple', ana: 'green', info: 'red' },
        set: { info: hd('Typical data issues') + li('<b>Tags</b>: the same pressure is named differently at each site.') + li('<b>Quality</b>: frozen values, gaps, kPa mixed with bar.') + li('<b>Master data</b>: equipment in ERP does not match tags in the historian.') } },
      { k: ['h5', 't1'], say: 'Learn this map before any digital project: where the data is born, where it is stored, and which boundary it must cross.',
        on: 'ot it sen ctl sis his fw fwl dp erp pa ana moral', w: 'w0 w1 w2 w3 w4 w5 w6', tone: { sen: 'amber', ctl: 'amber', sis: 'red', his: 'amber', dp: 'blue', erp: 'blue', pa: 'purple', ana: 'green' } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'og-upstream': {
      facts: [['Prospect', 'A mapped trap that might hold oil or gas, not yet drilled'], ['Dry hole', 'An exploration well that finds no oil or gas worth producing'],
        ['Recovery factor', 'The share of oil in place that can be produced; often well under half'], ['FID', 'Final investment decision: the point where the owners commit to build'],
        ['P&amp;A', 'Plug and abandon: sealing a well permanently at the end of its life']],
      pitfalls: ['Mixing up oil in place and reserves: only the recoverable part counts as reserves.', 'Assuming a plateau lasts: decline starts sooner than plans hope.',
        'Forgetting the decommissioning bill when valuing an old field.'],
      uses: ['Planners use production profiles to forecast revenue and size facilities.', 'Investors judge a company by how many years of reserves it holds.'],
      interview: [{ q: 'Why do upstream projects carry so much risk?', a: 'Money is spent for years before first oil, the reservoir is never fully known, and the oil price at the time of production is uncertain.' },
        { q: 'How can you slow a field\'s decline?', a: 'With workovers, infill wells and pressure support such as water or gas injection, and by keeping the facilities running with fewer trips.' }]
    },
    'og-ops-kpis': {
      facts: [['Production efficiency', 'Actual production ÷ potential production'], ['Deferment', 'Production lost or delayed by planned or unplanned events'],
        ['Lifting cost', 'Operating cost per barrel (or boe) produced'], ['Reserves replacement ratio', 'Reserves added in a year ÷ production in the year'],
        ['Pareto chart', 'Causes ranked from largest to smallest, so the team fixes the biggest first']],
      pitfalls: ['Comparing lifting costs across fields with different accounting rules.', 'Treating planned losses as free: a long shutdown can cost more than many trips.',
        'Chasing production while the maintenance backlog grows.'],
      uses: ['Daily production reports and morning meetings on every asset.', 'Asset managers set yearly targets for efficiency and lifting cost.'],
      interview: [{ q: 'Why does uptime lower lifting cost?', a: 'Most operating costs are fixed: crews, leases, contracts. More barrels share the same cost, so the cost per barrel falls.' },
        { q: 'What does a reserves replacement ratio below 100% mean?', a: 'The company produced more than it added, so its reserve base is shrinking. Over time production will fall unless it finds or buys more.' }]
    },
    'og-systems': {
      facts: [['DCS / SCADA', 'Control systems for a plant (DCS) or spread-out sites such as pipelines (SCADA)'], ['SIS', 'Safety instrumented system: independent automatic shutdown'],
        ['Historian', 'A database for time-series readings from the plant'], ['DMZ', 'A guarded network zone between OT and IT'],
        ['Allocation', 'Splitting a measured total back to wells or owners']],
      pitfalls: ['Connecting OT straight to the internet for a quick dashboard.', 'Building analytics before agreeing on tag names and the asset hierarchy.',
        'Ignoring allocation rules: they decide how partners and governments get paid.'],
      uses: ['Remote operations centres watch many sites from one room.', 'Maintenance teams join historian and ERP data to rank bad actors.'],
      interview: [{ q: 'Why keep OT and IT networks apart?', a: 'An attack or a mistake on OT can stop production or harm people. Separation with a DMZ limits what can reach the control systems.' },
        { q: 'What is a historian used for?', a: 'It stores every plant reading over time, so engineers can study trips, trends and performance, and feed data to analytics.' }]
    }
  });
})();
