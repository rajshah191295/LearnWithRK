/* Power Generation & Power Plants track: Real-world lessons (level 'pro'): the Japan market and generation mix
 * since 2011, a client case (shortening a planned outage) and an incident (a unit trip at the summer peak).
 * Same lesson() builder as core.js (kept in each file so the level files stay independent): steps point at note
 * lines by key, and every step paints its full end state. Every number on stage comes from the fixed data below,
 * with checks that throw if they drift. Market shares are approximate and labelled so; companies, plants and
 * other figures are fictional. Prefix: tpowerplant-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpowerplant-', TONES = 'gray blue green red amber purple';
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (t) { return '<div class="tpowerplant-li">' + t + '</div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };

  /* lesson(o): o.pre (id prefix), o.notes [[key, line]], o.items [[id, x, y, w, h, cls, html]],
   * o.wires [[id, d, cls]], o.css0 { id: { prop: value } } (start values of any CSS a step changes),
   * o.steps [{ k: key | [keys], say, on: 'visible ids', w: 'drawn wires', set: { id: html },
   * tone: { id: tone }, css: { id: { prop: value } }, send: [[from, to, label]], flash: 'ids', wait }] */
  function lesson(o) {
    var pre = P + o.pre + '-';
    var keys = o.notes.map(function (n) { return n[0]; });
    var at = function (k) { var i = keys.indexOf(k); if (i < 0) throw new Error('power-plants ' + o.id + ': no note line ' + k); return i; };
    var base = {}, tone0 = {}, all = [];
    var html = o.items.map(function (it) {
      if (base[it[0]] !== undefined) throw new Error('power-plants ' + o.id + ': duplicate item ' + it[0]);
      base[it[0]] = it[6]; all.push(pre + it[0]);
      var m = (' ' + it[5] + ' ').match(/ (gray|blue|green|red|amber|purple) /);
      tone0[it[0]] = m ? m[1] : '';
      return I(pre + it[0], it[1], it[2], it[6], { w: it[3] || undefined, h: it[4] || undefined, cls: it[5] + ' hidden' });
    }).join('');
    var wids = (o.wires || []).map(function (w) { return w[0]; });
    if (wids.length) html = svg(o.wires.map(function (w) { return wire(pre + w[0], w[1], { cls: w[2] || '' }); }).join('')) + html;
    var need = function (k, pool, what) { if (pool.indexOf(k) < 0) throw new Error('power-plants ' + o.id + ': unknown ' + what + ' ' + k); };
    var list = function (s, pool, what) { return (s || '').split(/\s+/).filter(Boolean).map(function (k) { need(k, pool, what); return pre + k; }); };
    var names = Object.keys(base);
    /* start state of everything any step changes */
    var st = {};
    o.steps.forEach(function (s) {
      Object.keys(s.set || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).html = base[k]; });
      Object.keys(s.tone || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).tone = tone0[k]; });
      Object.keys(s.css || {}).forEach(function (k) {
        need(k, names, 'item'); st[k] = st[k] || {}; st[k].css = st[k].css || {};
        Object.keys(s.css[k]).forEach(function (p) {
          if (!o.css0 || !o.css0[k] || o.css0[k][p] === undefined) throw new Error('power-plants ' + o.id + ': no start value for ' + k + ' ' + p);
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

  /* ======================= 10. Japan's generation mix since 2011 ======================= */
  /* approximate shares of generation, rounded to whole %: [label, nuclear, thermal, renewables incl. hydro] */
  var MIX = [['FY2010', 25, 65, 10], ['FY2014', 0, 88, 12], ['FY2023', 9, 69, 22]];
  MIX.forEach(function (m) { if (m[1] + m[2] + m[3] !== 100) throw new Error('pp-japan-mix: shares must add to 100'); });
  if (MIX[1][1] !== 0 || MIX[0][1] !== 25) throw new Error('pp-japan-mix: data drifted');
  var BX = 150, BW = 600, bs = function (p) { return p * BW / 100; };
  var MIXT = [['purple', 'nuclear'], ['red', 'thermal'], ['green', 'renewables']];
  var mixRow = function (r, y) {
    var m = MIX[r], x = BX, out = [['ml' + r, 20, y + 8, 120, 0, 'tpowerplant-cap', m[0]]];
    for (var s = 0; s < 3; s++) {
      var w = bs(m[s + 1]);
      out.push(['m' + r + s, x, y, Math.max(w, 2), 40, 'tpowerplant-bar ' + MIXT[s][0], w >= 50 ? m[s + 1] + '%' : '']);
      x += w;
    }
    return out;
  };
  var ROW = function (r) { return 'ml' + r + ' m' + r + '0 m' + r + '1 m' + r + '2'; };
  var TL = [['2012', 'Feed-in tariff for renewables'], ['2012', 'Nuclear Regulation Authority set up'], ['2015', 'OCCTO grid body set up; first reactor restart'],
    ['2016', 'Retail fully open to competition'], ['2020', 'Grid companies legally separated'], ['2025', '7th Strategic Energy Plan']];
  var TLI = TL.map(function (t, k) { return 'tl' + k; }).join(' ');
  S.push(lesson({
    level: 'pro', id: 'pp-japan-mix', pre: 'r1', title: 'Japan\'s Generation Mix Since 2011', pillar: 'Japan market', file: 'japan-mix.md',
    tag: 'After March 2011 Japan\'s reactors stopped and <b>thermal</b> plants filled the gap; since then <b>renewables</b> and <b>restarts</b> have grown, and the market was opened up.',
    notes: [
      ['h1', '# Before and after March 2011'],
      ['b1', 'Before 2011, nuclear made roughly a quarter of Japan\'s electricity'],
      ['b2', 'After the Fukushima Daiichi accident, reactors stopped one by one'],
      ['b3', 'From September 2013 to August 2015 no reactor was generating'],
      ['b4', 'LNG, coal and oil plants filled the gap; fuel imports rose'],
      ['e1', ''],
      ['h2', '# What changed since'],
      ['c1', 'Restarts need approval under the NRA\'s new standards (first in 2015)'],
      ['c2', 'A feed-in tariff from 2012 drove fast growth of solar'],
      ['c3', 'Retail fully opened to competition in April 2016'],
      ['c4', 'Grid companies legally separated from generation in April 2020'],
      ['p1', '7th Strategic Energy Plan (2025), FY2040 aim: renewables 40–50%, nuclear about 20%, thermal 30–40%'],
      ['e2', ''],
      ['h3', '# Two grids, two frequencies'],
      ['f1', 'East (Hokkaido, Tohoku, Tokyo areas): 50 Hz'],
      ['f2', 'West (Chubu, Hokuriku, Kansai, Chugoku, Shikoku, Kyushu, Okinawa areas): 60 Hz'],
      ['f3', 'Frequency converter stations link them, with limited capacity'],
      ['e3', ''],
      ['h4', '# Takeaway'],
      ['t1', 'Shares shown are approximate; check the latest official statistics (METI / ANRE)']
    ],
    items: mixRow(0, 70).concat(mixRow(1, 140)).concat(mixRow(2, 210)).concat([
      ['key', BX, 36, BW, 0, 'tpowerplant-axl', '<b>purple</b> nuclear · <b>red</b> thermal (LNG, coal, oil) · <b>green</b> renewables incl. hydro · approx., rounded'],
      ['ev', 30, 280, 740, 0, 'card gray tpowerplant-box', ''],
      ['tline', 30, 190, 740, 3, 'tpowerplant-axis', '']
    ]).concat(TL.map(function (t, k) {
      return ['tl' + k, 24 + k * 126, 90, 118, 0, 'card ' + (k % 2 ? 'purple' : 'blue') + ' tpowerplant-box', hd(t[0]) + '<div class="tpowerplant-li">' + t[1] + '</div>'];
    })).concat([
      ['east', 60, 80, 300, 150, 'tpowerplant-node blue', '50 Hz · East<small>Hokkaido · Tohoku · Tokyo areas</small>'],
      ['west', 440, 80, 300, 150, 'tpowerplant-node amber', '60 Hz · West<small>Chubu · Hokuriku · Kansai · Chugoku · Shikoku · Kyushu · Okinawa</small>'],
      ['conv', 330, 250, 140, 0, 'tpowerplant-tag gray', 'converters ⇄'],
      ['plan', 150, 70, 500, 0, 'card green tpowerplant-box', hd('7th Strategic Energy Plan (Feb 2025) · FY2040 aim') +
        li('renewables <b>40–50%</b>') + li('nuclear <b>about 20%</b>') + li('thermal <b>30–40%</b>, with lower-carbon fuels such as hydrogen and ammonia')],
      ['moral', 0, 404, 800, 0, 'moral tpowerplant-moral', '<span>Thermal still leads; renewables and restarts are growing</span>']
    ]),
    wires: [['wconv', 'M 362 160 L 438 160', 'tpowerplant-pow']],
    steps: [
      { k: ['h1', 'b1'], say: 'Around <b>FY2010</b>, nuclear made roughly <b>a quarter</b> of Japan\'s electricity, thermal about two-thirds, renewables (mostly hydro) the rest.',
        on: 'key ' + ROW(0) },
      { k: 'b2', say: 'On <b>11 March 2011</b> the Great East Japan Earthquake and tsunami led to the <b>Fukushima Daiichi</b> accident. Over the next months, reactors across Japan stopped one by one.',
        on: 'key ' + ROW(0) + ' ev',
        set: { ev: li('<b>March 2011:</b> earthquake, tsunami and the Fukushima Daiichi nuclear accident. Reactors elsewhere stopped for inspections and did not restart.') } },
      { k: 'b3', say: 'From <b>September 2013 to August 2015</b> no reactor in Japan was generating. In FY2014 nuclear\'s share was <b>zero</b>.',
        on: 'key ' + ROW(0) + ' ' + ROW(1) + ' ev', flash: 'm10',
        set: { ev: li('<b>FY2014:</b> nuclear <b>0%</b>. Thermal plants, including old oil units, ran hard to fill the gap.') } },
      { k: 'b4', say: 'Thermal rose to about <b>' + MIX[1][2] + '%</b>. Japan imports almost all its LNG, coal and oil, so fuel imports rose, and so did power prices and CO₂.',
        on: 'key ' + ROW(0) + ' ' + ROW(1) + ' ev', flash: 'm11', tone: { ev: 'red' },
        set: { ev: li('<b>The cost:</b> more imported fuel, higher electricity prices and higher CO₂. Energy security became a national topic.') } },
      { k: 'c2', say: 'In <b>2012</b> a <b>feed-in tariff</b> guaranteed prices for renewable power. Solar grew very fast, especially on rooftops and idle land.',
        on: 'key ' + ROW(0) + ' ' + ROW(1) + ' ev', tone: { ev: 'green' },
        set: { ev: li('<b>2012 feed-in tariff (FIT):</b> fixed prices for renewable power for many years. Solar capacity grew quickly; later the system moved toward market-linked premiums (FIP).') } },
      { k: 'c1', say: 'Reactors can restart only after passing the <b>NRA\'s</b> new standards; the first came back in 2015. By <b>FY2023</b>: nuclear about ' + MIX[2][1] + '%, thermal about ' + MIX[2][2] + '%, renewables about ' + MIX[2][3] + '%.',
        on: 'key ' + ROW(0) + ' ' + ROW(1) + ' ' + ROW(2) + ' ev', tone: { ev: 'purple' },
        set: { ev: li('<b>Restarts:</b> each reactor needs NRA approval and often local agreement, so they come back slowly. Shares here are approximate and rounded.') } },
      { k: ['h2', 'c3', 'c4'], say: 'The market changed too: a national grid body (<b>OCCTO</b>) in 2015, <b>full retail competition</b> in 2016, and <b>grid companies separated</b> from generation in 2020.',
        on: 'tline ' + TLI },
      { k: ['h3', 'f1', 'f2', 'f3'], say: 'A Japan-only detail: the east runs at <b>50 Hz</b>, the west at <b>60 Hz</b>. Converter stations link them, but only so much power can cross, which mattered in 2011.',
        on: 'east west conv', w: 'wconv' },
      { k: ['p1', 'h4', 't1'], say: 'The 2025 plan aims, by FY2040, for renewables <b>40–50%</b>, nuclear about <b>20%</b> and thermal <b>30–40%</b>. Always check the latest official statistics before quoting numbers.',
        on: 'plan moral', wait: 4800 }
    ]
  }));

  /* ======================= 11. Client case: shortening a planned outage ======================= */
  /* Seto Bay Power (fictional), Unit 3, 450 MW CCGT. Tasks: [id, name, days, predecessors] */
  var TK = [['A', 'Shut down &amp; cool down', 3, []], ['B', 'Open the gas turbine', 5, ['A']], ['C', 'Hot-gas-path parts', 12, ['B']],
    ['D', 'Reassemble', 6, ['C']], ['E', 'Generator inspection', 14, ['A']], ['F', 'Heat-recovery boiler &amp; valves', 16, ['A']], ['G', 'Start-up &amp; tests', 3, ['D', 'E', 'F']]];
  var plan = function (cDays) {
    var es = {}, ef = {}, ix = {};
    TK.forEach(function (t, k) { ix[t[0]] = k; });
    TK.forEach(function (t) {
      var d = t[0] === 'C' ? cDays : t[2];
      es[t[0]] = t[3].reduce(function (m, p) { return Math.max(m, ef[p]); }, 0);
      ef[t[0]] = es[t[0]] + d;
    });
    var end = ef.G, fl = {};
    fl.E = es.G - ef.E; fl.F = es.G - ef.F;
    return { es: es, ef: ef, end: end, fl: fl };
  };
  var P0 = plan(12), P1 = plan(8), P2 = plan(13);
  var MW_U = 450, MARGIN = 3000, DAYS_SAVED = P0.end - P1.end, VALUE = DAYS_SAVED * MW_U * 24 * MARGIN, FEE = 60000000, NET = VALUE - FEE;
  if (P0.end !== 29 || P1.end !== 25 || P2.end !== 30 || P0.fl.E !== 9 || P0.fl.F !== 7 || P1.fl.F !== 3 || VALUE !== 129600000 || NET !== 69600000) throw new Error('pp-outage-case: data drifted');
  var GX = 220, GD = 18, GY = 64, GR = 38;
  var gbar = function (t, k, p) { var d = p.ef[t[0]] - p.es[t[0]]; return { left: (GX + p.es[t[0]] * GD) + 'px', width: (d * GD - 2) + 'px' }; };
  var GANTT = TK.map(function (t, k) { return 'gl' + k + ' gb' + k; }).join(' ');
  var CRIT = ['A', 'B', 'C', 'D', 'G'];
  var critTone = {}; TK.forEach(function (t, k) { critTone['gb' + k] = CRIT.indexOf(t[0]) >= 0 ? 'red' : 'blue'; });
  var css0 = {}; TK.forEach(function (t, k) { css0['gb' + k] = gbar(t, k, P0); });
  var cssP1 = {}; TK.forEach(function (t, k) { cssP1['gb' + k] = gbar(t, k, P1); });
  var endX = function (p) { return { left: (GX + p.end * GD - 2) + 'px' }; };
  var flX = function (p, t) { return { left: (GX + p.ef[t] * GD + 6) + 'px' }; };
  css0.gend = endX(P0); css0.fE = flX(P0, 'E'); css0.fF = flX(P0, 'F');
  cssP1.gend = endX(P1); cssP1.fE = flX(P1, 'E'); cssP1.fF = flX(P1, 'F');
  S.push(lesson({
    level: 'pro', id: 'pp-outage-case', pre: 'r2', title: 'Client Case: Shortening a Planned Outage', pillar: 'Client project', file: 'outage-case.md',
    tag: 'A Japanese generator asks you to cut a <b>29-day</b> gas-turbine outage. Find the <b>critical path</b>, shorten it, <b>price every day</b>, and keep the safety scope.',
    notes: [
      ['h1', '# The client'],
      ['k1', 'Seto Bay Power (fictional): Unit 3, a 450 MW combined-cycle unit'],
      ['k2', 'Ask: shorten the 29-day gas-turbine outage without cutting safety'],
      ['e1', ''],
      ['h2', '# Build the schedule'],
      ['s1', 'List tasks, durations and what each one waits for'],
      ['s2', 'Critical path = the longest chain; it sets the length'],
      ['s3', 'Work off the critical path has slack (float)'],
      ['e2', ''],
      ['h3', '# Options'],
      ['o1', 'Swap in pre-repaired parts instead of repairing on site'],
      ['o2', 'Add shifts only to critical-path work'],
      ['o3', 'Value each day: MW × 24 h × margin'],
      ['o4', 'Plan for risks found when the machine is opened'],
      ['e3', ''],
      ['h4', '# Japan project notes'],
      ['j1', 'Agree the scope early with the client and the turbine maker (OEM)'],
      ['j2', 'Keep the statutory inspection items and records complete'],
      ['j3', 'Report in the client\'s format, in Japanese, with clear owners'],
      ['e4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Shorten the critical path, price every day, keep the safety scope']
    ],
    items: [
      ['client', 150, 90, 500, 0, 'card blue tpowerplant-box', hd('Seto Bay Power · Unit 3 (fictional)') + li('450 MW combined cycle, gas-turbine major inspection') +
        li('<b>Today:</b> 29 days off line, every spring') + li('<b>Ask:</b> shorter outage, same safety and inspection scope') + li('<b>You:</b> outage planning consultant')],
      ['gtitle', GX, 30, 540, 0, 'tpowerplant-cap', 'days →  each row: one task']
    ].concat(TK.map(function (t, k) { return ['gl' + k, 20, GY + k * GR + 4, 190, 0, 'tpowerplant-cap', t[0] + ' · ' + t[1]]; }))
      .concat(TK.map(function (t, k) { return ['gb' + k, GX, GY + k * GR, 20, 28, 'tpowerplant-bar gray', '']; }))
      .concat([
        ['gend', 0, GY - 10, 3, TK.length * GR + 4, 'tpowerplant-vline', '<span>day ' + P0.end + '</span>'],
        ['fE', GX + P0.ef.E * GD + 6, GY + 4 * GR + 4, 94, 0, 'tpowerplant-axl', 'float ' + P0.fl.E + ' days'],
        ['fF', GX + P0.ef.F * GD + 6, GY + 5 * GR + 4, 94, 0, 'tpowerplant-axl', 'float ' + P0.fl.F + ' days'],
        ['note', 30, 340, 740, 0, 'card gray tpowerplant-box', ''],
        ['jp', 150, 70, 500, 0, 'card purple tpowerplant-box', hd('Working with a Japanese generator') + li('agree scope early with the client and the turbine maker (OEM)') +
          li('keep every <b>statutory inspection</b> item and record') + li('report in the client\'s format, in Japanese, with clear owners (担当) and dates')],
        ['moral', 0, 404, 800, 0, 'moral tpowerplant-moral', '<span>Shorten the critical path, price every day, keep the safety scope</span>']
      ]),
    css0: css0,
    steps: [
      { k: ['h1', 'k1', 'k2'], say: 'Your client, <b>Seto Bay Power</b>, takes Unit 3 off line for <b>' + P0.end + ' days</b> every spring for a gas-turbine inspection. They ask: can it be shorter, safely?',
        on: 'client' },
      { k: ['h2', 's1'], say: 'First, list every task, its duration and what it waits for. Generator and boiler work can run <b>in parallel</b> with the turbine work.',
        on: 'gtitle ' + GANTT },
      { k: 's2', say: 'The <b>critical path</b> is the longest chain: shut down, open, parts, reassemble, start up = <b>' + P0.end + ' days</b>. Only this chain sets the outage length.',
        on: 'gtitle ' + GANTT + ' gend', tone: critTone },
      { k: 's3', say: 'The generator and boiler tasks have <b>float</b> (' + P0.fl.E + ' and ' + P0.fl.F + ' days). Speeding them up would not move the return date at all.',
        on: 'gtitle ' + GANTT + ' gend fE fF' },
      { k: ['h3', 'o1'], say: 'Option: instead of repairing the hot-gas-path parts on site, <b>swap in a pre-repaired set</b> from the maker. Task C falls from 12 to <b>8 days</b>.',
        on: 'gtitle ' + GANTT + ' gend fE fF', css: cssP1, flash: 'gb2', set: { gend: '<span>day ' + P1.end + '</span>', fE: 'float ' + P1.fl.E + ' days', fF: 'float ' + P1.fl.F + ' days' } },
      { k: 'o2', say: 'The outage is now <b>' + P1.end + ' days</b>. The boiler work has only <b>' + P1.fl.F + ' days</b> of float left: watch it, or it becomes the new critical path. Extra shifts go only where they move the end date.',
        on: 'gtitle ' + GANTT + ' gend fE fF note', flash: 'fF',
        set: { note: li('New length <b>' + P1.end + ' days</b> (−' + DAYS_SAVED + '). Boiler float only <b>' + P1.fl.F + ' days</b>: it is now near-critical.') } },
      { k: 'o3', say: 'Price it: ' + DAYS_SAVED + ' days × ' + MW_U + ' MW × 24 h × ¥' + fmt(MARGIN) + '/MWh margin = <b>¥' + (VALUE / 1e6).toFixed(1) + 'M</b>. Minus the ¥' + FEE / 1e6 + 'M exchange fee: <b>¥' + (NET / 1e6).toFixed(1) + 'M</b> net.',
        on: 'gtitle ' + GANTT + ' gend fE fF note', tone: { note: 'green' },
        set: { note: li(DAYS_SAVED + ' days × ' + MW_U + ' MW × 24 h × ¥' + fmt(MARGIN) + ' = <b>¥' + (VALUE / 1e6).toFixed(1) + 'M</b> − ¥' + (FEE / 1e6) + 'M fee = <b>¥' + (NET / 1e6).toFixed(1) + 'M net</b>') } },
      { k: 'o4', say: 'Risk: opening the turbine may reveal a crack in a part outside the exchange set: <b>+5 days</b> on that task, and the outage would be <b>' + P2.end + ' days</b>. Agree the plan B before the outage starts.',
        on: 'gtitle ' + GANTT + ' gend fE fF note', tone: { note: 'amber' },
        set: { note: li('<b>Risk:</b> a crack outside the exchange set adds 5 days → <b>' + P2.end + ' days</b>. <b>Plan B:</b> reserve a spare part with the maker now; decide on day 9 after the inspection.') } },
      { k: ['h4', 'j1', 'j2', 'j3', 'h5', 't1'], say: 'In Japan, agree scope early with the client and the maker, never trim <b>statutory inspection</b> items, and report in the client\'s format. Shorter, priced, and just as safe.',
        on: 'jp moral', wait: 4800 }
    ]
  }));

  /* ======================= 12. Incident: a unit trips at the summer peak ======================= */
  var U2 = 600, GRID = 20000, LOSS = Math.round(1000 * U2 / GRID) / 10;
  /* grid frequency after the trip (fictional 60 Hz area): [seconds after the trip, Hz] */
  var FQ = [[0, 60.00], [2, 59.70], [5, 59.62], [10, 59.75], [30, 59.85], [60, 59.92], [300, 60.00]];
  var NADIR = Math.min.apply(null, FQ.map(function (p) { return p[1]; })), NK = FQ.findIndex(function (p) { return p[1] === NADIR; });
  if (LOSS !== 3 || NADIR !== 59.62 || NK !== 2) throw new Error('pp-trip-incident: data drifted');
  var FX = 360, FSX = 66, fx = function (k) { return FX + k * FSX; }, fy = function (f) { return Math.round(110 + (60.05 - f) * 400); };
  var fpath = function (a, b) { var p = []; for (var k = a; k <= b; k++) p.push(fx(k) + ' ' + fy(FQ[k][1])); return 'M ' + p.join(' L '); };
  var WHY = [['Why did the unit trip?', 'Feed pump B failed; protection stopped the unit'], ['Why did the pump fail?', 'Its bearing overheated: dirty lubricating oil'],
    ['Why was the oil dirty?', 'The oil filter change was skipped'], ['Why was it skipped?', 'A schedule change in the CMMS dropped the task']];
  var FCH = 'ftitle fax f60 fnad ' + FQ.map(function (p, k) { return 'ft' + k; }).join(' ');
  S.push(lesson({
    level: 'pro', id: 'pp-trip-incident', pre: 'r3', title: 'Incident: A Unit Trips at the Summer Peak', pillar: 'Incident', file: 'trip-incident.md',
    tag: 'When a big unit <b>trips</b>, the grid\'s frequency falls in seconds. The grid responds, the crew makes the unit <b>safe</b> and informs dispatch, and the plant <b>learns</b> the root cause.',
    notes: [
      ['h1', '# 14:05, a hot August afternoon'],
      ['i1', 'Unit 2 (600 MW, fictional) trips: a feed pump fails and protection stops the unit'],
      ['i2', 'The grid loses 600 MW in a second; frequency drops'],
      ['e1', ''],
      ['h2', '# The grid responds'],
      ['g1', 'Other units\' governors add power within seconds'],
      ['g2', 'Reserves called by the grid operator take over in minutes'],
      ['g3', 'If frequency falls too far, automatic load shedding protects the grid'],
      ['e2', ''],
      ['h3', '# In the control room'],
      ['c1', 'Confirm the unit is safe: turbine stopped, boiler secured'],
      ['c2', 'Tell the dispatch centre: MW lost, expected return time'],
      ['c3', 'Keep logs and alarm records for the investigation'],
      ['e3', ''],
      ['h4', '# Afterwards'],
      ['a1', 'Root cause analysis: why did the pump fail, why no early warning?'],
      ['a2', 'Fix the cause and share the lesson across the fleet'],
      ['a3', 'Hokkaido, 2018: after an earthquake, losing a large plant led to an island-wide blackout'],
      ['e4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Make the unit safe, inform the grid, learn the lesson']
    ],
    items: [
      ['unit', 30, 60, 270, 0, 'card green tpowerplant-box', ''],
      ['mw', 30, 210, 270, 34, 'tpowerplant-bar green', ''],
      ['mwl', 30, 250, 270, 0, 'tpowerplant-axl', 'Unit 2 output'],
      ['ftitle', FX, 40, 420, 0, 'tpowerplant-cap', 'Grid frequency (Hz) · seconds after the trip'],
      ['fax', FX, 300, 6 * FSX + 10, 2, 'tpowerplant-axis', ''],
      ['f60', FX, fy(60), 6 * FSX + 10, 2, 'tpowerplant-hline green', '<span>60.00 Hz</span>'],
      ['fnad', fx(NK) - 7, fy(NADIR) - 7, 14, 14, 'tpowerplant-dot red', '']
    ].concat(FQ.map(function (p, k) { return ['ft' + k, fx(k) - 26, 306, 52, 0, 'tpowerplant-axl', p[0] + ' s']; })).concat([
      ['nlab', fx(NK) - 20, fy(NADIR) + 10, 110, 0, 'tpowerplant-axl', '<b>' + NADIR.toFixed(2) + ' Hz</b>'],
      ['gcard', 30, 330, 740, 0, 'card blue tpowerplant-box', ''],
      ['chk', 30, 60, 360, 0, 'card amber tpowerplant-box', hd('Control room · first 15 minutes') + li('✓ turbine stopped, on turning gear') + li('✓ boiler secured, drum level safe') +
        li('✓ no one hurt, area checked by field operators') + li('✓ alarm list and logs saved')],
      ['call', 410, 60, 360, 0, 'card blue tpowerplant-box', hd('Call to the dispatch centre · 14:09') + li('"Minato Unit 2 tripped at 14:05. 600 MW lost."') + li('"Cause: feed pump B. Unit safe."') + li('"Earliest return: 22:00, will confirm."')],
      ['moral', 0, 404, 800, 0, 'moral tpowerplant-moral', '<span>Make it safe, inform the grid, learn the lesson</span>'],
      ['hok', 30, 300, 740, 0, 'card red tpowerplant-box', li('<b>Hokkaido, September 2018:</b> after a strong earthquake, the loss of a large coal plant and other units caused an island-wide blackout (ブラックアウト). It was investigated nationally, and the grid\'s safeguards were strengthened.')]
    ]).concat(WHY.map(function (w, k) { return ['why' + k, 30 + k * 190, 90, 175, 0, 'card ' + (k === 3 ? 'red' : 'gray') + ' tpowerplant-box', hd(w[0]) + li(w[1])]; })),
    wires: [['wf1', fpath(0, NK), 'tpowerplant-hot'], ['wf2', fpath(NK, 4), 'tpowerplant-pow'], ['wf3', fpath(4, 6), 'tpowerplant-ok']],
    css0: { mw: { width: '270px' } },
    steps: [
      { k: ['h1', 'i1'], say: '14:05 on a hot August afternoon. <b>Feed pump B</b> on Unit 2 fails; with no water going to the boiler, the protection system <b>trips</b> the unit.',
        on: 'unit mw mwl', css: { mw: { width: '2px' } }, tone: { unit: 'red', mw: 'red' },
        set: { unit: hd('Unit 2 · TRIP 14:05') + '<div class="tpowerplant-big">' + U2 + ' → 0 MW</div>' + li('first alarm: feed pump B trip') } },
      { k: 'i2', say: 'The grid loses ' + U2 + ' MW (' + LOSS + '% of a ' + fmt(GRID) + ' MW demand) in a second. With less power than load, <b>frequency falls</b>: to <b>' + NADIR.toFixed(2) + ' Hz</b> within ' + FQ[NK][0] + ' seconds.',
        on: 'unit mw mwl ' + FCH + ' nlab', w: 'wf1', css: { mw: { width: '2px' } }, tone: { unit: 'red', mw: 'red' } },
      { k: ['h2', 'g1'], say: 'Within seconds, the <b>governors</b> of other running units sense the drop and add power automatically. The fall stops and frequency climbs back.',
        on: 'unit mw mwl ' + FCH + ' nlab gcard', w: 'wf1 wf2',
        set: { gcard: li('<b>Seconds:</b> governors on every running unit react to frequency by themselves; spinning inertia slows the fall.') } },
      { k: 'g2', say: 'Over minutes, the grid operator calls <b>reserves</b>: hydro and gas units ramp up, and frequency returns to <b>60.00 Hz</b> after about ' + FQ[6][0] / 60 + ' minutes.',
        on: 'unit mw mwl ' + FCH + ' nlab gcard', w: 'wf1 wf2 wf3', tone: { gcard: 'green' },
        set: { gcard: li('<b>Minutes:</b> reserves bought for this moment replace the lost 600 MW. Frequency back to 60.00 Hz.') } },
      { k: 'g3', say: 'If the loss were bigger and frequency kept falling, relays would <b>shed load</b>: cut some customers on purpose so the whole grid does not collapse.',
        on: 'unit mw mwl ' + FCH + ' nlab gcard', w: 'wf1 wf2 wf3', tone: { gcard: 'red' },
        set: { gcard: li('<b>Last line:</b> under-frequency relays disconnect blocks of load at set levels, to save the rest of the grid.') } },
      { k: ['h3', 'c1', 'c3'], say: 'In the control room, first make the unit <b>safe</b>: turbine stopped and on turning gear, boiler secured, people accounted for, records kept.',
        on: 'chk' },
      { k: 'c2', say: 'Then <b>tell the dispatch centre</b>: what was lost, why if known, and when the unit can return. Short, factual, and confirmed later.',
        on: 'chk call', send: [['chk', 'call', 'report']] },
      { k: ['h4', 'a1', 'a2'], say: 'Afterwards, ask <b>why</b> until you reach something you can fix. Here the real cause is a <b>CMMS schedule change</b> that silently dropped an oil-filter task.',
        on: 'why0 why1 why2 why3', flash: 'why3' },
      { k: ['a3', 'h5', 't1'], say: 'Trips are normal; blackouts must not be. In <b>2018</b> Hokkaido showed what happens when too much generation is lost at once. Make it safe, inform the grid, learn the lesson.',
        on: 'why0 why1 why2 why3 hok moral', wait: 4800 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pp-japan-mix': {
      facts: [['METI / ANRE', 'Ministry of Economy, Trade and Industry and its Agency for Natural Resources and Energy: energy policy and statistics'],
        ['NRA', 'Nuclear Regulation Authority (原子力規制委員会), set up in 2012'], ['OCCTO', 'Organization for Cross-regional Coordination of Transmission Operators (電力広域的運営推進機関), set up in 2015'],
        ['FIT / FIP', 'Feed-in tariff (from 2012) and feed-in premium (from 2022) for renewables'],
        ['Legal unbundling', 'From April 2020 the big utilities\' grid businesses became separate companies'], ['50 / 60 Hz', 'Eastern Japan runs at 50 Hz, western Japan at 60 Hz']],
      pitfalls: ['Quoting a generation share without its year and source: the mix changes every year.', 'Treating "renewables" as only solar and wind: in Japan, hydro is a large part.',
        'Assuming power can flow freely between east and west: the 50/60 Hz converters limit it.'],
      uses: ['Opening a client proposal with the market context.', 'Explaining to a foreign team why LNG and coal still matter in Japan.', 'Checking that a project plan fits national targets.'],
      interview: [{ q: 'Why did thermal generation rise in Japan after 2011?', a: 'Reactors stopped after the Fukushima Daiichi accident and could restart only after passing new safety reviews, so LNG, coal and oil plants made up most of the lost output.' },
        { q: 'Why can\'t eastern and western Japan simply share power?', a: 'They run at different frequencies, 50 Hz and 60 Hz, so power must pass through converter stations with limited capacity.' }]
    },
    'pp-outage-case': {
      facts: [['Critical path', 'The longest chain of dependent tasks; it sets the total length'], ['Float (slack)', 'How long a task can slip without moving the end date'],
        ['OEM', 'Original equipment maker, e.g. the gas-turbine supplier'], ['Hot-gas-path inspection', 'Inspection of the parts in the hottest part of a gas turbine'],
        ['Parts exchange', 'Fitting a pre-repaired set and repairing the removed set later'], ['Lost margin', 'MW × hours × (price − running cost) not earned while off line']],
      pitfalls: ['Speeding up tasks that have float: money spent, no days saved.', 'Forgetting near-critical paths: shorten one chain and another becomes critical.',
        'Cutting inspection scope to save days: it moves risk into a forced outage later, and statutory items cannot be cut.'],
      uses: ['Outage planning and scheduling software projects.', 'Business cases for spare-part pools.', 'Client reports in Japanese with owners and dates.'],
      interview: [{ q: 'Two tasks run in parallel; one has 7 days of float. You shorten the critical one by 4 days. What happens to the float?', a: 'The parallel task\'s float shrinks by 4 days to 3. If you shortened the critical chain by more than 7 days, the parallel task would become the new critical path.' },
        { q: 'How do you value one day of outage?', a: 'Multiply the unit\'s MW by 24 hours and by the margin it would earn per MWh. For 450 MW at ¥3,000/MWh that is about ¥32.4 million a day.' }]
    },
    'pp-trip-incident': {
      facts: [['Trip', 'An automatic, immediate shutdown by the protection system'], ['Frequency nadir', 'The lowest frequency reached after a sudden loss of generation'],
        ['Governor response', 'Automatic output increase of running units when frequency falls'], ['Reserves', 'Capacity held ready for the grid operator to call'],
        ['Under-frequency load shedding', 'Relays that disconnect load at set frequencies to save the grid'], ['RCA', 'Root cause analysis, e.g. "5 whys" or a fault tree']],
      pitfalls: ['Restarting before the cause is understood and the unit is proven safe.', 'Stopping the root cause analysis at "the pump failed".',
        'Losing evidence: alarm lists and historian data must be saved early.'],
      uses: ['Writing an incident report and a fleet-wide lesson.', 'Designing an incident timeline view from historian and alarm data.', 'Checking that maintenance tasks cannot silently drop out of the CMMS.'],
      interview: [{ q: 'Why does frequency fall when a large unit trips?', a: 'Load is suddenly larger than generation. The missing energy comes from the spinning machines slowing down, so frequency drops until governors and reserves restore the balance.' },
        { q: 'What are the first actions in the control room after a trip?', a: 'Confirm the unit is safe and stopped correctly, check people and the area, tell the dispatch centre what was lost and when it might return, and save logs and alarms for the investigation.' }]
    }
  });
})();
