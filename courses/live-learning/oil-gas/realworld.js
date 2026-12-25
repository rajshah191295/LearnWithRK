/* Oil & Gas track: Real-world lessons (level 'pro'): a night-shift compressor trip, the Japan market, and a client project (a daily refinery margin dashboard).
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

  /* ======================= 1. Incident: a compressor trip at night ======================= */
  /* fictional Minato platform: normal output and the compressor's share (boe/day), oil price, inspection hours */
  var NORM = 43500, KLOSS = 12000, DOWN = NORM - KLOSS, OPR = 70, PER_H = KLOSS / 24, COST_H = PER_H * OPR;
  var INSP_H = 8, COST_B = PER_H * INSP_H * OPR;
  /* option A, restart at once: chance of damage, days lost if damaged */
  var P_DMG = 0.1, D_DMG = 14, COST_DMG = KLOSS * D_DMG * OPR, COST_A = Math.round(COST_DMG * P_DMG);
  if (DOWN !== 31500 || PER_H !== 500 || COST_H !== 35000 || COST_B !== 280000 || COST_DMG !== 11760000 || COST_A !== 1176000) throw new Error('og-incident: data drifted');
  var EV = [['02:10', 'Trip'], ['02:15', 'Safe state'], ['02:40', 'Options'], ['03:00', 'Decision'], ['11:00', 'Restart']];
  var EV_ITEMS = EV.map(function (e, k) { return ['e' + k, 22 + k * 154, 24, 140, 46, 'toilgas-node gray', e[1] + '<small>' + e[0] + '</small>']; });
  var EVS = EV_ITEMS.map(function (e) { return e[0]; }).join(' ') + ' eax';
  var PSC2 = 0.012, pw = function (v) { return Math.round(v * PSC2) + 'px'; };
  var WHY = ['Compressor tripped', 'Bearing temperature too high', 'Too little lube oil flow', 'Lube oil filter clogged', 'Filter change stretched from 3 to 6 months, with no MOC review'];
  var WHY_ITEMS = WHY.map(function (w, k) { return ['y' + k, 30 + k * 14, 96 + k * 54, 440 - k * 14, 0, 'toilgas-tag ' + (k === 4 ? 'red' : 'amber'), F('<b>Why {0}?</b> {1}', k + 1, w)]; });
  var WHYS = WHY_ITEMS.map(function (w) { return w[0]; }).join(' ');
  var BAR = 'plab prod pval';
  S.push(lesson({
    level: 'pro', id: 'og-incident', pre: 'p1', title: 'Incident: A Compressor Trip at 2 a.m.', pillar: 'Incident', file: 'incident.md',
    tag: 'When a key machine trips, the night shift makes the plant <b>safe first</b>, then weighs a fast restart against the <b>risk of a bigger failure</b>.',
    notes: [
      ['h1', '# 02:10 · the trip'],
      ['i1', 'Gas compressor K-101 trips; output falls by a quarter'],
      ['i2', 'First: safe state, extra gas to the flare, everyone accounted for'],
      ['b1', ''],
      ['h2', '# The decision'],
      ['c1', 'Every hour down costs deferred production'],
      ['c2', 'A: restart now · B: inspect for 8 hours first'],
      ['c3', 'Compare expected costs, not just the first number'],
      ['b2', ''],
      ['h3', '# The fix'],
      ['f1', 'Inspection finds a clogged lube oil filter'],
      ['b3', ''],
      ['h4', '# Root cause: ask why five times'],
      ['r1', 'The real cause was an unreviewed change, not the filter'],
      ['b4', ''],
      ['h5', '# Keep people informed'],
      ['m1', 'Short updates: what happened, impact, actions, next update'],
      ['b5', ''],
      ['h6', '# Takeaway'],
      ['t1', 'Safe first, then decide with numbers, then fix the cause']
    ],
    items: EV_ITEMS.concat([
      ['eax', 22, 46, 756, 2, 'toilgas-axis', ''],
      ['plab', 30, 92, 400, 0, 'toilgas-cap', 'Platform output · boe/day'],
      ['prod', 30, 116, NORM * PSC2, 30, 'toilgas-bar green', ''],
      ['pval', 560, 120, 220, 0, 'toilgas-cap', '<b>' + fmt(NORM) + '</b>'],
      ['info', 30, 170, 740, 0, 'card red toilgas-box', ''],
      ['oa', 30, 170, 360, 0, 'card amber toilgas-box', hd('A · Restart now') + li('Output back within the hour.') + li(F('If the cause is still there: <b>{0}% chance</b> of damage and {1} days down.', P_DMG * 100, D_DMG))],
      ['ob', 410, 170, 360, 0, 'card blue toilgas-box', hd('B · Inspect first') + li(F('<b>{0} hours</b> down for checks.', INSP_H)) + li('Restart only once the cause is found and fixed.')],
      ['ex', 30, 300, 740, 0, 'card purple toilgas-box', hd('Expected cost') + li(F('A: {0}% × ${1} = <b>${2}</b> · B: {3} h × ${4} = <b>${5}</b>', P_DMG * 100, fmt(COST_DMG), fmt(COST_A), INSP_H, fmt(COST_H), fmt(COST_B)))],
      ['moc', 520, 96, 250, 0, 'card red toilgas-box', hd('Fix the system') + li('Restore the 3-month filter change.') + li('Put maintenance interval changes under <b>MOC</b>.') + li('Check other machines for the same change.')],
      ['rep', 30, 96, 740, 0, 'card blue toilgas-box', hd('Update to managers and partners · 06:00') + li('<b>What</b>: K-101 tripped at 02:10; no injuries, no gas release.') +
        li(F('<b>Impact</b>: output {0} → {1} boe/day.', fmt(NORM), fmt(DOWN))) + li(F('<b>Action</b>: inspecting, restart expected about {0}.', EV[4][0])) + li('<b>Next update</b>: 10:00, or sooner if anything changes.')],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>Safe first, then decide with numbers, then fix the cause</span>']
    ]).concat(WHY_ITEMS),
    css0: { prod: { width: pw(NORM) } },
    steps: [
      { k: ['h1', 'i1'], say: F('<b>02:10</b>. Gas compressor K-101 trips. Platform output falls from {0} to <b>{1} boe a day</b>.', fmt(NORM), fmt(DOWN)),
        on: EVS + ' ' + BAR + ' info', tone: { e0: 'red', prod: 'red' }, css: { prod: { width: pw(DOWN) } }, flash: 'e0',
        set: { pval: '<b>' + fmt(DOWN) + '</b>', info: hd('Alarm in the control room') + li('The compressor stops on its own protection: a trip.') + li('Gas that cannot be exported must go somewhere safe.') } },
      { k: 'i2', say: 'The first minutes are about <b>safety</b>, not barrels: bring the plant to a safe state, send extra gas to the flare, and make sure everyone is accounted for.',
        on: EVS + ' ' + BAR + ' info', tone: { e0: 'red', e1: 'green', prod: 'red' }, css: { prod: { width: pw(DOWN) } },
        set: { pval: '<b>' + fmt(DOWN) + '</b>', info: hd('Make it safe') + li('Follow the trip procedure; check for leaks and alarms.') + li('Muster check: every person on board is accounted for.') } },
      { k: ['h2', 'c1'], say: F('Now the clock: {0} boe a day lost is <b>{1} boe an hour</b>, or about <b>${2} an hour</b> at ${3} a barrel.', fmt(KLOSS), PER_H, fmt(COST_H), OPR),
        on: EVS + ' ' + BAR + ' info', tone: { e0: 'red', e1: 'green', prod: 'red', info: 'amber' }, css: { prod: { width: pw(DOWN) } },
        set: { pval: '<b>' + fmt(DOWN) + '</b>', info: hd('Cost of waiting') + li(F('{0} ÷ 24 = <b>{1} boe an hour</b>', fmt(KLOSS), PER_H)) + li(F('× ${0} = <b>${1} an hour</b> of deferred revenue', OPR, fmt(COST_H))) } },
      { k: 'c2', say: F('The shift lead has two options: <b>restart now</b> and hope, or <b>inspect for {0} hours</b> first. Pressure to restart is strong at 2 a.m.', INSP_H),
        on: EVS + ' ' + BAR + ' oa ob', tone: { e0: 'red', e1: 'green', e2: 'amber', prod: 'red' }, css: { prod: { width: pw(DOWN) } }, set: { pval: '<b>' + fmt(DOWN) + '</b>' } },
      { k: 'c3', say: F('Expected cost of A: {0}% × ${1} = <b>${2}</b>. Cost of B: <b>${3}</b>. Inspecting first is cheaper, and safer.', P_DMG * 100, fmt(COST_DMG), fmt(COST_A), fmt(COST_B)),
        on: EVS + ' ' + BAR + ' oa ob ex', tone: { e0: 'red', e1: 'green', e2: 'amber', e3: 'green', prod: 'red', ob: 'green', oa: 'red' }, css: { prod: { width: pw(DOWN) } },
        set: { pval: '<b>' + fmt(DOWN) + '</b>' }, flash: 'ob', wait: 4600 },
      { k: ['h3', 'f1'], say: F('The inspection finds a <b>clogged lube oil filter</b>: the bearing was running hot. The filter is changed and K-101 restarts at <b>{0}</b>.', EV[4][0]),
        on: EVS + ' ' + BAR + ' info', tone: { e0: 'red', e1: 'green', e2: 'amber', e3: 'green', e4: 'green', prod: 'green', info: 'green' }, css: { prod: { width: pw(NORM) } },
        set: { pval: '<b>' + fmt(NORM) + '</b>', info: hd('Found and fixed') + li('Clogged filter → too little oil → hot bearing → trip.') + li(F('Lost: {0} h × {1} boe = <b>{2} boe</b>, not weeks.', INSP_H, PER_H, fmt(PER_H * INSP_H))) } },
      { k: ['h4', 'r1'], say: 'The filter is not the root cause. Asking <b>why</b> five times shows the change interval was stretched with no <b>management of change</b> review.',
        on: WHYS + ' moc', flash: 'y4', wait: 4800 },
      { k: ['h5', 'm1'], say: 'All through the night, short <b>updates</b> go to managers and partners: what happened, the impact, the actions, and when the next update comes.',
        on: 'rep' },
      { k: ['h6', 't1'], say: 'Good incident handling has a rhythm: <b>safe first</b>, then a decision with numbers, then a fix for the <b>cause</b>, not just the part.',
        on: EVS + ' ' + BAR + ' moral', tone: { e0: 'red', e1: 'green', e2: 'amber', e3: 'green', e4: 'green', prod: 'green' }, css: { prod: { width: pw(NORM) } }, set: { pval: '<b>' + fmt(NORM) + '</b>' } }
    ]
  }));

  /* ======================= 2. The Japan market ======================= */
  /* fictional Hoshi Refining: domestic fuel sales index, falling 2% a year for 10 years */
  var DEC = 0.02, IDX = [];
  for (var k2 = 0; k2 <= 10; k2++) IDX.push(Math.round(100 * Math.pow(1 - DEC, k2) * 10) / 10);
  if (IDX.length !== 11 || IDX[10] !== 81.7) throw new Error('og-japan: data drifted');
  var JSC = 2.2, JB = 330;
  var J_ITEMS = [];
  IDX.forEach(function (v, k) {
    var h = Math.round(v * JSC);
    J_ITEMS.push(['j' + k, 40 + k * 40, JB - h, 28, h, 'toilgas-col blue', '']);
    J_ITEMS.push(['jy' + k, 34 + k * 40, JB + 6, 40, 0, 'toilgas-axl', '+' + k]);
  });
  J_ITEMS.push(['jv0', 20, JB - Math.round(IDX[0] * JSC) - 20, 70, 0, 'toilgas-axl', '<b>' + IDX[0] + '</b>']);
  J_ITEMS.push(['jv1', 420, JB - Math.round(IDX[10] * JSC) - 20, 70, 0, 'toilgas-axl', '<b>' + IDX[10] + '</b>']);
  var JCOLS = J_ITEMS.map(function (j) { return j[0]; }).join(' ') + ' jax jlab';
  var JOLD = {}; [6, 7, 8, 9, 10].forEach(function (k) { JOLD['j' + k] = 'red'; });
  var MAP = 'me au ot jp hz';
  S.push(lesson({
    level: 'pro', id: 'og-japan', pre: 'p2', title: 'The Japan Market: Imports, LNG and Shrinking Demand', pillar: 'Japan', file: 'japan-market.md',
    tag: 'Japan <b>imports almost all</b> its oil and gas, keeps large stockpiles, and its oil companies are reshaping as <b>fuel demand falls</b>.',
    notes: [
      ['h1', '# Almost everything is imported'],
      ['j1', 'Crude: more than 90% comes from the Middle East'],
      ['j2', 'Large national and private stockpiles protect supply'],
      ['b1', ''],
      ['h2', '# LNG'],
      ['l1', 'All gas arrives by ship; Australia is the largest supplier'],
      ['b2', ''],
      ['h3', '# Demand is falling'],
      ['d1', 'Fewer people, efficient cars and EVs cut fuel sales'],
      ['d2', 'Refineries close or merge; service stations about halved since the mid-1990s'],
      ['b3', ''],
      ['h4', '# New businesses'],
      ['n1', 'SAF, hydrogen and ammonia, chemicals, renewables and power'],
      ['b4', ''],
      ['h5', '# Working with Japanese clients'],
      ['w1', 'Consensus building, detailed specs, long relationships'],
      ['w2', 'Projects: system integration after mergers, carbon data, plant DX'],
      ['b5', ''],
      ['h6', '# Takeaway'],
      ['t1', 'Security of supply today, a smaller and greener business tomorrow']
    ],
    items: [
      ['me', 30, 20, 180, 54, 'toilgas-node amber', 'Middle East<small>crude oil</small>'],
      ['au', 30, 92, 180, 54, 'toilgas-node blue', 'Australia<small>largest LNG supplier</small>'],
      ['ot', 30, 164, 180, 54, 'toilgas-node gray', 'Other countries<small>LNG and crude</small>'],
      ['jp', 600, 84, 180, 70, 'toilgas-node purple', 'Japan<small>imports almost all</small>'],
      ['hz', 300, 22, 190, 0, 'toilgas-tag red', 'Strait of Hormuz'],
      ['info', 30, 236, 740, 0, 'card blue toilgas-box', '']
    ].concat(J_ITEMS).concat([
      ['jax', 30, JB, 450, 2, 'toilgas-axis', ''],
      ['jlab', 30, 20, 450, 0, 'toilgas-axl toilgas-left', 'Hoshi Refining (fictional) · fuel sales index · years from now'],
      ['dinfo', 510, 40, 270, 0, 'card amber toilgas-box', ''],
      ['n0', 30, 40, 360, 0, 'card green toilgas-box', hd('Sustainable aviation fuel') + li('Jet fuel made from waste oils and other sources, blended with normal jet fuel.')],
      ['n1', 410, 40, 360, 0, 'card blue toilgas-box', hd('Hydrogen and ammonia') + li('New fuels for power plants, ships and industry, using existing ports and tanks.')],
      ['n2', 30, 190, 360, 0, 'card purple toilgas-box', hd('Chemicals') + li('Turn more of each barrel into plastics and materials instead of fuel.')],
      ['n3', 410, 190, 360, 0, 'card amber toilgas-box', hd('Renewables and power') + li('Solar, wind and geothermal, and selling electricity to homes and firms.')],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>Security of supply today, a smaller and greener business tomorrow</span>']
    ]),
    wires: [['r0', 'M 210 47 L 600 105', 'toilgas-oil'], ['r1', 'M 210 119 L 600 119', 'toilgas-gas'], ['r2', 'M 210 191 L 600 133', 'toilgas-gas']],
    steps: [
      { k: ['h1', 'j1'], say: 'Japan produces almost no oil or gas of its own. More than <b>90%</b> of its crude comes from the <b>Middle East</b>, by tanker.',
        on: 'me jp info', w: 'r0', send: [['me', 'jp', 'crude']],
        set: { info: hd('Crude oil') + li('Tankers sail for about three weeks from the Gulf to Japanese refineries.') + li('That is why the <b>Dubai / Oman</b> price matters so much here.') } },
      { k: 'j2', say: 'Most of that crude passes the <b>Strait of Hormuz</b>. To guard against a cut, Japan holds large <b>stockpiles</b>, well above the 90 days the IEA asks of its members.',
        on: 'me jp hz info', w: 'r0', flash: 'hz', tone: { info: 'red' },
        set: { info: hd('Energy security') + li('<b>National</b> stockpiles, <b>private</b> stocks that companies must hold, and stocks held jointly with producer countries.') + li('They can be released if supply is cut.') } },
      { k: ['h2', 'l1'], say: 'Japan has no gas pipelines from abroad, so all imported gas comes as <b>LNG</b>. <b>Australia</b> is the largest supplier; many contracts are long-term and linked to oil (JCC).',
        on: MAP + ' info', w: 'r0 r1 r2', send: [['au', 'jp', 'LNG'], ['ot', 'jp', 'LNG']], tone: { info: 'blue' },
        set: { info: hd('LNG buyers') + li('Power companies and city gas companies buy most of it.') + li('<b>Long-term</b> contracts give security; <b>spot</b> cargoes (JKM) fill the gaps.') } },
      { k: ['h3', 'd1'], say: F('At home, fuel demand is shrinking: fewer people, efficient cars and more EVs. If sales fall 2% a year, a refiner sells <b>{0}%</b> less in ten years.', (100 - IDX[10]).toFixed(1)),
        on: JCOLS + ' jv0 jv1 dinfo', tone: JOLD,
        set: { dinfo: hd('Shrinking market') + li(F('Index <b>{0} → {1}</b> in 10 years', IDX[0], IDX[10])) + li('Fixed costs stay, so margins get squeezed.') } },
      { k: 'd2', say: 'The industry has answered with mergers and closures. Today a few large groups do most of the refining, and the number of service stations has <b>roughly halved</b> since the mid-1990s.',
        on: JCOLS + ' jv0 jv1 dinfo', tone: JOLD,
        set: { dinfo: hd('Consolidation') + li('Refineries closed or merged to cut spare capacity.') + li('Rural areas worry about "SS deserts": towns with no station nearby.') } },
      { k: ['h4', 'n1'], say: 'Oil companies are building <b>new businesses</b> on their sites, ports and customers: sustainable aviation fuel, hydrogen and ammonia, chemicals and power.',
        on: 'n0 n1 n2 n3', wait: 4400 },
      { k: ['h5', 'w1'], say: 'Working with Japanese clients takes patience: decisions are built by <b>consensus</b> (nemawashi, then a formal approval), specs are detailed, and relationships last decades.',
        on: MAP + ' info', w: 'r0 r1 r2', tone: { info: 'purple' },
        set: { info: hd('How projects run') + li('Talk to each stakeholder <b>before</b> the meeting; the meeting confirms.') + li('Expect detailed design documents, often in Japanese, and careful testing.') } },
      { k: 'w2', say: 'Typical IT work: joining systems after <b>mergers</b>, <b>carbon data</b> for disclosure, station and loyalty apps, and plant <b>DX</b> as veteran engineers retire.',
        on: MAP + ' info', w: 'r0 r1 r2', tone: { info: 'green' },
        set: { info: hd('Where IT helps') + li('<b>Integration</b> after mergers · <b>carbon</b> accounting · customer apps') + li('<b>Plant DX</b>: capture veterans\' know-how in data, models and digital procedures.') } },
      { k: ['h6', 't1'], say: 'Japan\'s oil and gas business has two jobs at once: keep supply <b>secure</b> today, and turn into a <b>smaller, greener</b> energy business tomorrow.',
        on: MAP + ' moral', w: 'r0 r1 r2' }
    ]
  }));

  /* ======================= 3. Client project: a refinery margin dashboard ======================= */
  /* fictional client Hoshi Refining: crude run, days on stream, margin per barrel ($/bbl) */
  var RUN2 = 100000, DAYS = 350, PRODV = 92.40, CRUDEC = 76.10, VARC = 4.30, GM = Math.round((PRODV - CRUDEC - VARC) * 100) / 100;
  var GAIN = 0.10, VAL = Math.round(GAIN * RUN2 * DAYS), COST = 1400000, PAYBACK = Math.round(COST / VAL * 12 * 10) / 10;
  var PLAN = [['Discovery', 2, 'blue'], ['Data pipelines', 4, 'purple'], ['MVP dashboard', 6, 'amber'], ['Rollout', 4, 'green']];
  var WEEKS = sum(PLAN.map(function (p) { return p[1]; }));
  var LAG0 = 21, LAG1 = 1;
  if (GM !== 12 || VAL !== 3500000 || PAYBACK !== 4.8 || WEEKS !== 16) throw new Error('og-client: data drifted');
  var WK = 34, GX0 = 200, GT = [], wk0 = 0;
  PLAN.forEach(function (p, k) {
    GT.push(['gl' + k, 30, 58 + k * 46, 160, 0, 'toilgas-axl toilgas-left', F('<b>{0}</b> · {1} wk', p[0], p[1])]);
    GT.push(['g' + k, GX0 + wk0 * WK, 50 + k * 46, p[1] * WK, 32, 'toilgas-bar ' + p[2], '']);
    wk0 += p[1];
  });
  var GANTT = GT.map(function (g) { return g[0]; }).join(' ') + ' gax glab';
  var SRC = [['Trading system', 'crude cost'], ['LP model &amp; lab', 'yields'], ['Market feed', 'product prices'], ['Historian &amp; ERP', 'energy, costs']];
  var SRC_ITEMS = SRC.map(function (s, k) { return ['s' + k, 20, 20 + k * 62, 170, 50, 'toilgas-node gray', s[0] + '<small>' + s[1] + '</small>']; });
  var SRC_WIRES = SRC.map(function (s, k) { return ['sw' + k, 'M 190 ' + (45 + k * 62) + ' L 300 138', 'toilgas-gas toilgas-thin']; });
  var DATA = 's0 s1 s2 s3 dp dash', DATAW = 'sw0 sw1 sw2 sw3 dw';
  var LAGW = function (d) { return (d * 12) + 'px'; };
  S.push(lesson({
    level: 'pro', id: 'og-client', pre: 'p3', title: 'Client Project: A Daily Refinery Margin Dashboard', pillar: 'Client project', file: 'client-project.md',
    tag: 'A refiner learns its margin <b>three weeks late</b>. The project: join four data sources and show the margin <b>every day</b>.',
    notes: [
      ['h1', '# The client'],
      ['c1', 'Hoshi Refining (fictional), 100,000 bbl/day, Japan'],
      ['c2', 'Margin known 21 days after month end, from spreadsheets'],
      ['b1', ''],
      ['h2', '# Discovery'],
      ['d1', 'Who decides what with the margin? Planners, traders, operations, finance'],
      ['d2', 'Four data sources: trading, LP and lab, market prices, historian and ERP'],
      ['d3', 'Margin = product value − crude cost − variable cost'],
      ['b2', ''],
      ['h3', '# Plan, risks and value'],
      ['p1', '16 weeks: discovery, data, MVP, rollout'],
      ['p2', 'Risks: late lab data, unclear owners, change fatigue'],
      ['p3', 'Value: better crude choices, measured per barrel'],
      ['b3', ''],
      ['h4', '# After go-live'],
      ['g1', 'Margin known the next morning; adoption tracked weekly'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Start from the decision the client wants to make faster']
    ],
    items: [
      ['mlab', 30, 40, 400, 0, 'toilgas-cap', 'From the end of the month to a known margin'],
      ['month', 30, 70, 300, 34, 'toilgas-bar blue', 'Month of crude runs'],
      ['lag', 330, 70, LAG0 * 12, 34, 'toilgas-bar red', ''],
      ['info', 30, 150, 740, 0, 'card blue toilgas-box', ''],
      ['hub', 330, 160, 140, 60, 'toilgas-node purple', 'Daily margin<small>one number</small>'],
      ['k0', 60, 40, 150, 0, 'toilgas-tag blue', 'Planners · LP'],
      ['k1', 325, 40, 150, 0, 'toilgas-tag amber', 'Traders'],
      ['k2', 590, 40, 150, 0, 'toilgas-tag green', 'Operations'],
      ['k3', 60, 300, 150, 0, 'toilgas-tag purple', 'Finance'],
      ['k4', 590, 300, 150, 0, 'toilgas-tag gray', 'IT &amp; data']
    ].concat(SRC_ITEMS).concat([
      ['dp', 300, 110, 140, 56, 'toilgas-node blue', 'Data platform<small>joined daily</small>'],
      ['dash', 300, 230, 140, 56, 'toilgas-node green', 'Margin dashboard<small>by crude, by unit</small>'],
      ['finfo', 470, 20, 310, 0, 'card green toilgas-box', ''],
      ['gax', GX0, 240, WEEKS * WK, 2, 'toilgas-axis', ''],
      ['glab', GX0, 248, WEEKS * WK, 0, 'toilgas-axl', F('{0} weeks', WEEKS)],
      ['ginfo', 30, 280, 740, 0, 'card amber toilgas-box', ''],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>Start from the decision the client wants to make faster</span>']
    ]).concat(GT),
    wires: SRC_WIRES.concat([['dw', 'M 370 166 L 370 230', 'toilgas-ok'], ['h0', 'M 135 64 L 330 175', 'toilgas-prod toilgas-thin'], ['h1', 'M 400 64 L 400 160', 'toilgas-prod toilgas-thin'],
      ['h2', 'M 665 64 L 470 175', 'toilgas-prod toilgas-thin'], ['h3', 'M 135 300 L 330 210', 'toilgas-prod toilgas-thin'], ['h4', 'M 665 300 L 470 210', 'toilgas-prod toilgas-thin']]),
    css0: { lag: { width: LAGW(LAG0) } },
    steps: [
      { k: ['h1', 'c1', 'c2'], say: F('<b>Hoshi Refining</b> runs {0} barrels a day. Its margin by crude is built in spreadsheets and known <b>{1} days</b> after each month ends.', fmt(RUN2), LAG0),
        on: 'mlab month lag info',
        set: { lag: F('{0} days of spreadsheets', LAG0), info: hd('The problem') + li('Traders buy next month\'s crude without knowing which crude paid best last month.') + li('Nobody trusts one number: each team has its own spreadsheet.') } },
      { k: ['h2', 'd1'], say: 'Discovery starts with people, not data: who would <b>decide</b> differently with a daily margin? Planners, traders, operations and finance all would.',
        on: 'hub k0 k1 k2 k3 k4', w: 'h0 h1 h2 h3 h4', flash: 'hub' },
      { k: 'd2', say: 'Then the data: crude costs from the <b>trading system</b>, yields from the <b>LP model and lab</b>, product prices from a <b>market feed</b>, energy and costs from the <b>historian and ERP</b>.',
        on: DATA + ' finfo', w: DATAW, send: [['s0', 'dp', '$'], ['s2', 'dp', '$']],
        set: { finfo: hd('Four sources, four owners') + li('Each source has an <b>owner</b> who must agree to share it daily.') + li('Units, crude names and time stamps must be mapped first.') } },
      { k: 'd3', say: F('Agree the formula early. Today: products ${0} − crude ${1} − variable cost ${2} = <b>${3} a barrel</b>.', PRODV.toFixed(2), CRUDEC.toFixed(2), VARC.toFixed(2), GM.toFixed(2)),
        on: DATA + ' finfo', w: DATAW, tone: { dash: 'green', finfo: 'amber' }, flash: 'dash',
        set: { finfo: hd('Gross margin per barrel') + li(F('${0} − ${1} − ${2}', PRODV.toFixed(2), CRUDEC.toFixed(2), VARC.toFixed(2))) + '<div class="toilgas-big">$' + GM.toFixed(2) + ' / bbl</div>' + li('Finance signs off the definition before any build.') } },
      { k: ['h3', 'p1'], say: F('The plan: <b>{0} weeks</b> in four phases, with a working dashboard for real users by week {1}.', WEEKS, PLAN[0][1] + PLAN[1][1] + PLAN[2][1]),
        on: GANTT + ' ginfo', tone: { ginfo: 'blue' },
        set: { ginfo: hd('Show value early') + li('A first page with one crude and one unit goes to traders in week 6, then grows.') } },
      { k: 'p2', say: 'The main risks are human: lab data arrives late, nobody owns a data source, and busy plant teams resist one more tool. Each risk gets an owner and a plan.',
        on: GANTT + ' ginfo', tone: { ginfo: 'red', g1: 'red' },
        set: { ginfo: hd('Risks and answers') + li('<b>Late lab data</b>: use LP yields first, correct with lab results.') + li('<b>Buy-in</b>: meet plant managers one by one before the steering meeting.') } },
      { k: 'p3', say: F('Value: if better crude choices add just <b>${0} a barrel</b>, that is {1} × {2} days = <b>${3} a year</b>. The project costs ${4}: payback in about <b>{5} months</b>.', GAIN.toFixed(2), fmt(RUN2), DAYS, fmt(VAL), fmt(COST), PAYBACK),
        on: GANTT + ' ginfo', tone: { ginfo: 'green' },
        set: { ginfo: hd('Business case') + li(F('${0} × {1} bbl × {2} days = <b>${3} a year</b>', GAIN.toFixed(2), fmt(RUN2), DAYS, fmt(VAL))) + li(F('Cost <b>${0}</b> → payback ≈ <b>{1} months</b>', fmt(COST), PAYBACK)) }, wait: 4800 },
      { k: ['h4', 'g1'], say: F('After go-live the margin is known <b>the next morning</b>, not after {0} days. The team tracks weekly users and which decisions used it.', LAG0),
        on: 'mlab month lag info', tone: { lag: 'green', info: 'green' }, css: { lag: { width: LAGW(LAG1) + '' } },
        set: { lag: '', info: hd('After go-live') + li(F('Margin delay: <b>{0} days → {1} day</b>', LAG0, LAG1)) + li('Adoption KPIs: weekly users, crudes reviewed, decisions changed.') } },
      { k: ['h5', 't1'], say: 'The dashboard was never the goal. The goal was a better <b>crude decision</b>, made sooner, with numbers everyone trusts.',
        on: DATA + ' moral', w: DATAW, tone: { dash: 'green' } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'og-incident': {
      facts: [['Trip', 'An automatic stop of a machine by its protection system'], ['Deferred production', 'Output lost or delayed while equipment is down'],
        ['Expected cost', 'Probability × cost, summed over outcomes'], ['5 whys', 'Asking why repeatedly until a system cause appears'],
        ['Sitrep', 'Situation report: a short, regular status update']],
      pitfalls: ['Restarting before the cause is known because the night shift feels pressure.', 'Stopping the root cause analysis at the broken part.',
        'Going silent during an incident: managers fill the gap with guesses.'],
      uses: ['Shift leads use trip procedures and restart checklists.', 'Reliability teams review every significant trip and track actions to closure.'],
      interview: [{ q: 'A machine trips at night. What do you do first?', a: 'Make the plant and people safe, follow the trip procedure, and check for leaks. Only then look at restart options and their costs.' },
        { q: 'Why compare expected costs?', a: 'A fast restart looks free, but a small chance of serious damage can cost far more than a short inspection. Probability × impact makes that visible.' }]
    },
    'og-japan': {
      facts: [['Middle East share', 'More than 90% of Japan\'s crude imports'], ['Stockpiles', 'National, private and joint stocks, well above the IEA 90-day level'],
        ['JCC', 'Japan Crude Cocktail: average price of crude imported into Japan, used in LNG contracts'], ['SAF', 'Sustainable aviation fuel'],
        ['Nemawashi', 'Talking to each stakeholder before a meeting so the meeting can confirm a decision']],
      pitfalls: ['Pitching a "big bang" change without building consensus first.', 'Ignoring that many specs and reviews are in Japanese.',
        'Assuming demand will recover: plans in Japan assume a smaller fuel market.'],
      uses: ['Refiners plan closures and new businesses around falling demand.', 'Utilities balance long-term LNG contracts with spot cargoes.'],
      interview: [{ q: 'Why does Japan keep such large oil stockpiles?', a: 'It imports almost all its oil, mostly from the Middle East through one narrow strait. Stocks buy time if supply is cut.' },
        { q: 'What digital work is common for Japanese oil companies?', a: 'System integration after mergers, carbon accounting for disclosure, customer apps for stations, and plant DX to keep know-how as veterans retire.' }]
    },
    'og-client': {
      facts: [['Gross margin per barrel', 'Product value − crude cost − variable cost'], ['LP model', 'Linear programming model that plans crude choice and unit runs'],
        ['MVP', 'Minimum viable product: the smallest version real users can use'], ['Payback', 'Months until benefits repay the cost'],
        ['Data owner', 'The person accountable for a source\'s quality and sharing']],
      pitfalls: ['Building the dashboard before agreeing the margin formula with finance.', 'Claiming the whole margin as project value instead of the improvement.',
        'Leaving adoption to chance after go-live.'],
      uses: ['Refiners run daily margin calls with planners and traders.', 'Consultants open projects with discovery interviews and a value hypothesis.'],
      interview: [{ q: 'How do you size the value of a margin dashboard?', a: 'Estimate the improvement per barrel from better decisions, multiply by volume and days, and compare with the cost. Use a cautious number and measure it after go-live.' },
        { q: 'What do you do first in a data project like this?', a: 'Find the decisions and the people who make them, agree the definitions, then map the data sources and owners.' }]
    }
  });
})();
