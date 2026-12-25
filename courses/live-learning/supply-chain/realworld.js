/* Supply Chain Management track: Real world (pro) lessons: a client planning transformation, the Japan supply
 * chain market (the 2024 driver-hours problem), and an incident response to a supplier fire.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. Shared look comes from core.css (scmc-) and the
 * other level files; ids and level styles start with scmr- (realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="scmc-li' + (c ? ' scmc-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var seq = function (p, n) { var r = []; for (var k = 0; k < n; k++) r.push(p + k); return r.join(' '); };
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
    var id = function (k) { return 'scmr-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      bar: function (k, x, bottom, w, h, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, 0, o.html || '', { w: w, h: h, style: 'top:auto;bottom:' + (450 - bottom) + 'px;' + (o.style || ''), cls: 'scmc-bar ' + (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 404, '<span>' + text + '</span>', { w: 800, cls: 'moral scmc-moral hidden' }); },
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
      },
      h: function (a, k, px) { a.css(id(k), 'height', px + 'px'); }
    };
  };
  var S = [];
  /* ======================= 1. Client case: planning transformation ======================= */
  var N1 = notes('scm-case', [
    ['h', '# Client: Tsubame Home Goods (fictional)'],
    ['pain', 'Stockouts and overstock at the same time'],
    ['diag', 'Baseline: accuracy 62%, OTIF 88%, 80 days of stock'],
    ['root', 'Causes: spreadsheet forecasts, wrong lead times, no S&OP'],
    ['b1', ''],
    ['h2', '# The plan'],
    ['design', 'Process and data first, then the planning tool'],
    ['road', 'Diagnose 2 months · design 2 · build and pilot 3 · roll out 2'],
    ['pilot', 'Pilot in cookware: 74%, 94%, 66 days'],
    ['issue', 'Overrides on 40% of items made accuracy worse → reason codes'],
    ['b2', ''],
    ['h3', '# The value'],
    ['value', '14 fewer days of stock = ¥840M cash, ¥168M a year saved']
  ]);
  /* Tsubame Home Goods (fictional), ¥ million */
  var C_COGS = 21900, C_DIO0 = 80, C_DIO1 = 66, C_HP = 20;
  var C_INV0 = C_COGS * C_DIO0 / 365, C_INV1 = C_COGS * C_DIO1 / 365, C_FREE = C_INV0 - C_INV1, C_SAVE = C_FREE * C_HP / 100;
  /* KPIs: [name, baseline, target, pilot, unit, higher is better] */
  var C_K = [['Forecast accuracy', 62, 75, 74, '%', true], ['OTIF', 88, 95, 94, '%', true], ['Days of inventory', 80, 60, 66, ' days', false]];
  var C_BAD = 12, C_OVR0 = 40, C_OVR1 = 10, C_FVA = -3;
  if (C_INV0 !== 4800 || C_INV1 !== 3960 || C_FREE !== 840 || C_SAVE !== 168 || C_K[2][3] !== C_DIO1 || C_K[2][1] !== C_DIO0) throw new Error('scm-case: data drifted');
  var kc = kit('c');
  var C_BX = 190, C_SC = 3.2;
  var cRow = function (k) {
    var r = C_K[k], y = 40 + k * 64;
    return kc.box('kl' + k, 16, y + 4, '<b>' + r[0] + '</b><small>target ' + r[2] + r[4] + '</small>', { w: 168, cls: 'scma-lab' }) +
      kc.box('kb' + k, C_BX, y, '<span>' + r[1] + r[4] + '</span>', { w: Math.round(r[1] * C_SC), h: 30, cls: 'scmc-hbar red scmr-kb' }) +
      kc.box('kt' + k, C_BX + Math.round(r[2] * C_SC) - 1, y - 6, '', { w: 3, h: 42, cls: 'scmr-tgt' });
  };
  var cKpi = function (a, pilot) {
    C_K.forEach(function (r, k) {
      var v = pilot ? r[3] : r[1];
      a.css(kc.id('kb' + k), 'width', Math.round(v * C_SC) + 'px');
      a.text(kc.id('kb' + k), '<span>' + v + r[4] + '</span>');
      kc.tone(a, 'kb' + k, pilot ? 'green' : 'red');
    });
  };
  var C_KPI = seq('kl', 3) + ' ' + seq('kb', 3) + ' ' + seq('kt', 3) + ' kcap';
  /* roadmap: [phase, start month, months, tone] */
  var C_R = [['Diagnose', 0, 2, 'blue'], ['Design', 2, 2, 'purple'], ['Build and pilot', 4, 3, 'amber'], ['Roll out', 7, 2, 'green']];
  if (C_R[3][1] + C_R[3][2] !== 9) throw new Error('scm-case: roadmap drifted');
  var C_ROAD = seq('g', 4) + ' gcap gax';
  S.push({
    level: 'pro', id: 'scm-case', title: 'Client Case: A Planning Transformation', pillar: 'Client case', file: 'client-case.md',
    tag: 'A nine-month project that fixed <b>process and data before the tool</b>, and freed ¥840 million of cash.',
    code: N1.code,
    html:
      kc.box('cl', 16, 16, hd('Tsubame Home Goods (fictional client)') + li('Kitchen and home goods, 3,000 items, sold to retailers and online') +
        li('Some shelves empty, warehouses full of slow items', 'bad') + li('The CFO asks: "Why is stock up while service is down?"'), { w: 470, cls: 'card gray scmc-card' }) +
      kc.box('kcap', 190, 14, 'Bar = value now · line = target', { w: 300, cls: 'scmc-cap' }) +
      [0, 1, 2].map(cRow).join('') +
      kc.box('root', 510, 16, hd('Root causes (diagnosis)') + li('Each salesperson forecasts in a <b>spreadsheet</b>') + li('<b>' + C_BAD + '%</b> of items have wrong lead times in the ERP', 'bad') +
        li('Sales and the factory plan <b>separately</b>: no S&OP'), { w: 270, cls: 'card red scmc-card' }) +
      kc.box('des', 510, 16, hd('Target design') + li('<b>Process</b>: a monthly S&OP cycle') + li('<b>Data</b>: clean lead times, pack sizes, owners') +
        li('<b>Tool</b>: a planning system (APS), chosen last') + li('<b>People</b>: planner roles and training'), { w: 270, cls: 'card blue scmc-card' }) +
      C_R.map(function (r, k) {
        return kc.box('g' + k, 30 + r[1] * 50, 250 + k * 30, '<span>' + r[0] + '</span>', { w: r[2] * 50 - 4, h: 24, cls: 'scmc-span ' + r[3] });
      }).join('') +
      kc.box('gcap', 30, 222, 'Roadmap · months 1–9', { w: 300, cls: 'scmc-cap' }) +
      kc.box('gax', 30, 372, 'month 1 → month 9', { w: 450, cls: 'scmc-ax' }) +
      kc.box('ovr', 510, 16, hd('The pilot\'s surprise') + fld('Items overridden by sales', C_OVR0 + '%') + fld('Accuracy change from overrides', C_FVA + ' points') +
        li('New rule: override only with a <b>reason code</b>', 'ok') + fld('Overrides after the rule', C_OVR1 + '%'), { w: 270, cls: 'card amber scmc-card' }) +
      kc.box('val', 510, 16, hd('Value (¥ million)') + fld('Inventory at ' + C_DIO0 + ' days', num(C_INV0)) + fld('Inventory at ' + C_DIO1 + ' days', num(C_INV1)) +
        fld('Cash freed once', num(C_FREE)) + fld('Holding cost saved a year', num(C_SAVE)), { w: 270, cls: 'card green scmc-card' }) +
      kc.moral('Fix the process and the data first; the tool comes last'),
    steps: [
      { line: N1.at('h', 'pain'), say: 'A client sells 3,000 home goods. Some shelves are <b>empty</b> while warehouses are <b>full</b> of slow items.', run: function (a) {
        kc.paint(a, 'cl');
      }, wait: 3600 },
      { line: N1.at('diag'), say: 'First, measure. Forecast accuracy is <b>62%</b>, OTIF 88%, and there are 80 days of stock. The lines show the targets.', run: function (a) {
        kc.paint(a, C_KPI); cKpi(a, false);
      }, wait: 4000 },
      { line: N1.at('root'), say: 'Interviews and data show three <b>root causes</b>: spreadsheet forecasts, wrong lead times in the ERP, and no S&OP.', run: function (a) {
        kc.paint(a, C_KPI + ' root'); cKpi(a, false);
      }, wait: 4000 },
      { line: N1.at('h2', 'design'), say: 'The design fixes <b>process and data first</b>. The planning tool is chosen last, to support the new process.', run: function (a) {
        kc.paint(a, C_KPI + ' des'); cKpi(a, false);
      }, wait: 4000 },
      { line: N1.at('road'), say: 'The roadmap: diagnose, design, then <b>build and pilot</b> in one category before rolling out to all.', run: function (a) {
        kc.paint(a, C_KPI + ' des ' + C_ROAD); cKpi(a, false);
      }, wait: 3800 },
      { line: N1.at('pilot'), say: 'The pilot in cookware: accuracy <b>74%</b>, OTIF 94%, 66 days of stock. Close to every target.', run: function (a) {
        kc.paint(a, C_KPI + ' des ' + C_ROAD); cKpi(a, true); a.flash(kc.id('g2'));
      }, wait: 4000 },
      { line: N1.at('issue'), say: 'A surprise: sales overrode <b>40%</b> of forecasts and made them worse. A reason-code rule cut overrides to 10%.', run: function (a) {
        kc.paint(a, C_KPI + ' ovr ' + C_ROAD); cKpi(a, true);
      }, wait: 4200 },
      { line: N1.at('h3', 'value'), say: '14 fewer days of stock frees <b>¥840 million</b> once and saves ¥168 million a year in holding cost.', run: function (a) {
        kc.paint(a, C_KPI + ' val ' + C_ROAD); cKpi(a, true); a.flash(kc.id('val'));
      }, wait: 4000 },
      { line: N1.at('value'), say: 'What made it work: one measured baseline, a pilot, and changing <b>how people plan</b>, not only the software.', run: function (a) {
        kc.paint(a, C_KPI + ' val ' + C_ROAD + ' moral'); cKpi(a, true);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. The Japan supply chain market ======================= */
  var N2 = notes('scm-japan', [
    ['h', '# Supply chains in Japan'],
    ['tps', 'Toyota Production System: just-in-time, kanban, jidoka, kaizen'],
    ['psi', 'PSI (生販在) meeting: the Japanese S&OP'],
    ['cust', 'Tight delivery windows, small frequent deliveries, the food "1/3 rule"'],
    ['b1', ''],
    ['h2', '# The 2024 problem'],
    ['cap', 'Since April 2024: truck drivers\' overtime capped at 960 hours a year'],
    ['relay', 'Relay trucking: two drivers swap trailers halfway'],
    ['resp', 'Modal shift, joint delivery, standard pallets, dock booking'],
    ['law', 'Revised logistics law: shippers share the duty to cut waiting time'],
    ['b2', ''],
    ['h3', '# Disasters'],
    ['bcp', '2011: one damaged chip plant stopped car lines worldwide → map tier 2']
  ]);
  var J_KM = 500, J_SPD = 70, J_CAP = 960;
  var J_HALF = J_KM / 2, J_ONE = J_KM * 2 / J_SPD, J_RELAY = J_HALF * 2 / J_SPD;
  if (J_HALF !== 250 || Math.round(J_ONE * 10) !== 143 || Math.round(J_RELAY * 10) !== 71) throw new Error('scm-japan: data drifted');
  var kj = kit('j');
  var J_RX = [40, 370, 700];
  S.push({
    level: 'pro', id: 'scm-japan', title: 'The Japan Supply Chain Market', pillar: 'Japan', file: 'japan.md',
    tag: 'Japan gave the world <b>just-in-time</b>; today its biggest constraint is <b>truck driver hours</b>.',
    code: N2.code,
    html:
      kj.box('tps', 16, 16, hd('Toyota Production System') + li('<b>Just-in-time</b>: make only what is needed, when it is needed') + li('<b>Kanban</b>: a card that pulls the next batch') +
        li('<b>Jidoka</b>: stop the line when something is wrong') + li('<b>Kaizen</b>: small improvements every day'), { w: 370, cls: 'card blue scmc-card' }) +
      kj.box('kb0', 420, 40, '<span class="scmc-ico">⚙️</span><b>Next process</b><small>uses parts</small>', { w: 150, h: 84, cls: 'scmc-node blue' }) +
      kj.box('kb1', 620, 40, '<span class="scmc-ico">📦</span><b>Parts store</b><small>small stock</small>', { w: 150, h: 84, cls: 'scmc-node green' }) +
      kj.box('kbc', 420, 140, 'An empty box sends its kanban back: only what was used is made again', { w: 350, cls: 'scmc-cap scmc-c' }) +
      kj.box('psi', 16, 16, hd('PSI meeting (生販在会議)') + li('<b>P</b>roduction, <b>S</b>ales, <b>I</b>nventory: one monthly balance') + li('The same idea as S&OP, often run by the factory and sales together') +
        li('Plans tracked per month of the April–March fiscal year'), { w: 370, cls: 'card purple scmc-card' }) +
      kj.box('cust', 410, 16, hd('Local customs') + li('Tight <b>delivery time windows</b> at stores and DCs') + li('<b>Small, frequent</b> deliveries (多頻度小口)') +
        li('Food "<b>1/3 rule</b>": deliver within the first third of shelf life'), { w: 370, cls: 'card amber scmc-card' }) +
      kj.box('cap', 16, 16, hd('The 2024 problem (2024年問題)') + li('From <b>April 2024</b>, truck drivers\' overtime is capped at <b>' + J_CAP + ' hours a year</b>') +
        li('Fewer and older drivers: long hauls no longer fit in the rules') + li('Carriers raise prices and refuse some loads', 'bad'), { w: 370, cls: 'card red scmc-card' }) +
      J_RX.map(function (x, k) {
        return kj.box('c' + k, x, 236, '<b>' + ['Tokyo', 'Halfway', 'Osaka'][k] + '</b>', { w: 80, h: 40, cls: 'scmc-node ' + (k === 1 ? 'amber' : 'blue') });
      }).join('') +
      svg(kj.wire('road', 'M 122 256 L 368 256 M 452 256 L 698 256', { marker: 'none', cls: 'scmc-wl scmc-thick' })) +
      kj.box('one', 40, 290, hd('Before: one driver') + li(J_KM + ' km each way, about ' + (Math.round(J_ONE * 10) / 10) + ' hours of driving') + li('A night away from home', 'bad'), { w: 340, cls: 'card red scmc-card' }) +
      kj.box('two', 420, 290, hd('After: relay at the halfway point') + li('Each driver: ' + J_HALF + ' km out, swap trailers, ' + J_HALF + ' km back') +
        li('About ' + (Math.round(J_RELAY * 10) / 10) + ' hours each, home the same day', 'ok'), { w: 360, cls: 'card green scmc-card' }) +
      kj.box('trk0', 60, 196, '🚚', { w: 40, cls: 'scmr-truck' }) +
      kj.box('trk1', 680, 196, '🚚', { w: 40, cls: 'scmr-truck scmr-flip' }) +
      kj.box('resp', 410, 16, hd('Other answers') + li('<b>Modal shift</b>: move long hauls to rail and coastal ships') + li('<b>Joint delivery</b>: rivals share trucks to the same stores') +
        li('<b>Standard pallets</b> instead of hand loading') + li('<b>Dock booking</b> systems to cut waiting time'), { w: 370, cls: 'card green scmc-card' }) +
      kj.box('law', 410, 16, hd('The law changed too') + li('A revised logistics law makes <b>shippers</b>, not only carriers, cut waiting and loading time') +
        li('Large shippers must name a <b>logistics executive (CLO)</b> from April 2026') + li('Supply chain design is now a board topic'), { w: 370, cls: 'card purple scmc-card' }) +
      kj.box('bcp', 16, 16, hd('Disasters and BCP') + li('<b>March 2011</b>: the Great East Japan Earthquake damaged a key car-chip plant in Ibaraki') +
        li('Car lines around the world stopped: the plant was a <b>hidden tier-2</b> source', 'bad') + li('Since then: supplier maps down to tier 2 and 3, multi-site production, BCP drills', 'ok'), { w: 370, cls: 'card amber scmc-card' }) +
      kj.moral('In Japan today, design the chain around fewer truck hours'),
    steps: [
      { line: N2.at('h', 'tps'), say: 'The <b>Toyota Production System</b> made Japan famous for lean supply chains: just-in-time, kanban, jidoka and kaizen.', run: function (a) {
        kj.paint(a, 'tps kb0 kb1 kbc'); a.send(kj.id('kb0'), kj.id('kb1'), 'kanban');
      }, wait: 4000 },
      { line: N2.at('psi'), say: 'Many Japanese firms balance plans in a monthly <b>PSI meeting</b> (生販在): production, sales and inventory. It is S&OP by another name.', run: function (a) {
        kj.paint(a, 'psi cust');
      }, wait: 4000 },
      { line: N2.at('cust'), say: 'Customers expect <b>tight delivery windows</b> and small, frequent drops. Food follows the "1/3 rule" on shelf life.', run: function (a) {
        kj.paint(a, 'psi cust'); a.flash(kj.id('cust'));
      }, wait: 4000 },
      { line: N2.at('h2', 'cap'), say: 'The <b>2024 problem</b>: since April 2024 truck drivers may work at most <b>960 hours</b> of overtime a year, and drivers are ageing.', run: function (a) {
        kj.paint(a, 'cap resp');
      }, wait: 4200 },
      { line: N2.at('relay'), say: 'Tokyo to Osaka is about 500 km. One driver needs a night away. With <b>relay trucking</b>, two drivers swap trailers halfway and both sleep at home.', run: function (a) {
        kj.paint(a, 'cap c0 c1 c2 one two trk0 trk1'); kj.wires(a, 'road');
        a.move(kj.id('trk0'), 330, 196); a.move(kj.id('trk1'), 410, 196);
      }, wait: 4400 },
      { line: N2.at('resp'), say: 'Other answers: move long hauls to <b>rail and ships</b>, share trucks with rivals, use standard pallets and book dock times.', run: function (a) {
        kj.paint(a, 'cap resp'); kj.wires(a, '');
      }, wait: 4000 },
      { line: N2.at('law'), say: 'The law now asks <b>shippers</b> too to cut drivers\' waiting and loading time. Large shippers must appoint a logistics executive.', run: function (a) {
        kj.paint(a, 'cap law'); kj.wires(a, '');
      }, wait: 4200 },
      { line: N2.at('h3', 'bcp'), say: 'Japan also plans for <b>earthquakes</b>. In 2011 one damaged chip plant stopped car lines worldwide, so firms now map tier 2 and 3.', run: function (a) {
        kj.paint(a, 'bcp law'); kj.wires(a, '');
      }, wait: 4200 },
      { line: N2.at('bcp'), say: 'For a project in Japan: respect the delivery customs, plan around <b>driver hours</b>, and design for disasters.', run: function (a) {
        kj.paint(a, 'bcp resp moral'); kj.wires(a, '');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Incident: a supplier fire ======================= */
  var N3 = notes('scm-incident', [
    ['h', '# Incident: fire at the coating supplier'],
    ['alert', '06:10 alert: plant down for about 10 weeks'],
    ['room', 'War room in the first hour: roles, facts, next update time'],
    ['expo', 'Stock covers 4 weeks; doing nothing = 15,000 pans short'],
    ['b1', ''],
    ['h2', '# Response'],
    ['alt', 'Second supplier (qualified last year) ramps 1,000 → 2,000 a week'],
    ['plan', 'New plan: only 1,000 short, in weeks 9–10 (96% served)'],
    ['alloc', 'Short weeks: key accounts first, the rest share fairly'],
    ['comm', 'Tell customers early, with dates; no over-promising'],
    ['b2', ''],
    ['h3', '# After'],
    ['cost', 'Protected ¥67.2M of sales for ¥5.6M extra cost'],
    ['pm', 'Blameless review: what helped, what to fix']
  ]);
  var X_WK = 10, X_DEM = 2500, X_STOCK = 10000, X_ALT = [0, 0, 1000, 1000, 2000, 2000, 2000, 2000, 2000, 2000], X_PRICE = 4800, X_PREM = 400;
  var xRun = function (alt) {
    var st = X_STOCK, rows = [];
    for (var w = 0; w < X_WK; w++) {
      var al = alt[w], need = X_DEM - al, use = Math.min(st, need);
      st -= use; rows.push({ alt: al, stock: use, short: need - use });
    }
    return rows;
  };
  var X_A = xRun([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]), X_B = xRun(X_ALT);
  var xShort = function (r) { return sum(r.map(function (x) { return x.short; })); };
  var X_SA = xShort(X_A), X_SB = xShort(X_B), X_ALTSUM = sum(X_ALT);
  var X_FILL = Math.round(100 * (1 - X_SB / (X_WK * X_DEM)));
  var X_PROT = (X_SA - X_SB) * X_PRICE / 1e6, X_COST = X_ALTSUM * X_PREM / 1e6;
  var X_KEY = 1500, X_REST = X_DEM - X_KEY, X_LAST = X_ALT[9], X_RESTGOT = X_LAST - X_KEY;
  if (X_SA !== 15000 || X_SB !== 1000 || X_FILL !== 96 || X_ALTSUM !== 14000 || X_SA - X_SB !== X_ALTSUM ||
    Math.round(X_PROT * 10) !== 672 || Math.round(X_COST * 10) !== 56 || X_RESTGOT !== 500 || X_B[8].short !== 500) throw new Error('scm-incident: data drifted');
  var kx = kit('x');
  var X_X0 = 40, X_GW = 44, X_BW = 32, X_BOT = 330, X_SC = 0.07;
  var xH = function (v) { return Math.round(v * X_SC); };
  var xBars = function (p, rows) {
    return rows.map(function (r, w) {
      var x = X_X0 + w * X_GW + 4;
      return kx.bar(p + 's' + w, x, X_BOT, X_BW, xH(r.stock), { cls: 'amber' }) +
        kx.bar(p + 'g' + w, x, X_BOT - xH(r.stock), X_BW, xH(r.alt), { cls: 'green' }) +
        (r.short ? kx.bar(p + 'r' + w, x, X_BOT - xH(r.stock) - xH(r.alt), X_BW, xH(r.short), { cls: 'red scmr-short' }) : '');
    }).join('');
  };
  var xIds = function (p, rows) {
    return rows.map(function (r, w) { return p + 's' + w + ' ' + p + 'g' + w + (r.short ? ' ' + p + 'r' + w : ''); }).join(' ');
  };
  var X_CH = 'cap base dem w0 w1 lg';
  var X_SCA = xIds('a', X_A), X_SCB = xIds('b', X_B);
  S.push({
    level: 'pro', id: 'scm-incident', title: 'Incident: A Supplier Fire', pillar: 'Incident', file: 'incident.md',
    tag: 'When a single supplier burns down, the first hours decide the outcome: <b>facts, options, allocation, communication</b>.',
    code: N3.code,
    html:
      kx.box('cap', X_X0, 16, 'Pans a week, weeks 1–10 · demand ' + num(X_DEM), { w: 440, cls: 'scmc-cap' }) +
      kx.box('base', X_X0 - 4, X_BOT, '', { w: X_WK * X_GW + 4, h: 2, cls: 'scmc-tl' }) +
      kx.box('dem', X_X0 - 4, X_BOT - xH(X_DEM), '<span>demand ' + num(X_DEM) + '</span>', { w: X_WK * X_GW + 4, h: 2, cls: 'scmc-hline blue' }) +
      kx.box('w0', X_X0, X_BOT + 6, 'week 1', { w: 60, cls: 'scmc-ax' }) +
      kx.box('w1', X_X0 + X_WK * X_GW - 60, X_BOT + 6, 'week 10', { w: 60, cls: 'scmc-ax scmc-r' }) +
      kx.box('lg', X_X0, 40, '<span class="scmi-sw amber"></span>from stock <span class="scmi-sw green"></span>second supplier <span class="scmi-sw red"></span>short', { w: 440, cls: 'scmc-ax' }) +
      xBars('a', X_A) + xBars('b', X_B) +
      kx.box('alert', 500, 16, hd('06:10 · alert') + li('Fire at the only coating supplier', 'bad') + li('Plant down for about <b>10 weeks</b>') + li('Every Kumo pan needs this coating'), { w: 280, cls: 'card red scmc-card' }) +
      kx.box('room', 500, 16, hd('War room, first hour') + li('<b>Incident lead</b> runs the room') + li('Supply, sales, finance and comms each own a task') +
        fld('Coated stock', num(X_STOCK) + ' pans') + fld('Covers', (X_STOCK / X_DEM) + ' weeks') + li('Next update at 10:00'), { w: 280, cls: 'card blue scmc-card' }) +
      kx.box('expo', 500, 16, hd('If we do nothing') + fld('Pans short in 10 weeks', num(X_SA)) + fld('Share of demand lost', Math.round(100 * X_SA / (X_WK * X_DEM)) + '%') +
        li('Weeks 5–10 have <b>nothing</b> to sell', 'bad'), { w: 280, cls: 'card red scmc-card' }) +
      kx.box('alt', 500, 16, hd('Second source') + li('Qualified last year after the risk review') + fld('Weeks 3–4', num(X_ALT[2]) + ' a week') + fld('From week 5', num(X_ALT[4]) + ' a week') +
        li('Ordered at <b>07:30</b>, before rivals call', 'ok'), { w: 280, cls: 'card green scmc-card' }) +
      kx.box('plan', 500, 16, hd('New plan') + fld('Pans short', num(X_SB)) + fld('Demand served', X_FILL + '%') + li('Stock is stretched to week 8; short only in weeks 9–10', 'ok'), { w: 280, cls: 'card green scmc-card' }) +
      kx.box('alloc', 500, 16, hd('Allocation, weeks 9–10') + fld('Supply a week', num(X_LAST)) + fld('Key accounts (contracts)', num(X_KEY) + ' of ' + num(X_KEY)) +
        fld('Others: fair share', num(X_RESTGOT) + ' of ' + num(X_REST)) + li('Rules agreed by sales leaders, written down'), { w: 280, cls: 'card amber scmc-card' }) +
      kx.box('comm', 500, 16, hd('Communication') + li('Customers told on <b>day 1</b>, with dates') + li('Sales may not promise beyond the allocation') +
        li('Allocate by past orders, so customers do not order extra (bullwhip)'), { w: 280, cls: 'card purple scmc-card' }) +
      kx.box('cost', 500, 16, hd('Result (¥ million)') + fld('Sales protected', (Math.round(X_PROT * 10) / 10).toFixed(1)) + fld('Extra cost (¥' + X_PREM + ' a pan premium)', (Math.round(X_COST * 10) / 10).toFixed(1)) +
        li('The risk work done last year paid for itself', 'ok'), { w: 280, cls: 'card green scmc-card' }) +
      kx.box('pm', 500, 16, hd('Blameless review') + li('Helped: second source ready, clear roles') + li('Fix: tier-2 resin map was out of date', 'bad') + li('Fix: allocation rules took 2 days to agree', 'bad') +
        li('Each fix has an owner and a date'), { w: 280, cls: 'card blue scmc-card' }) +
      kx.moral('Prepare before, decide fast during, learn after'),
    steps: [
      { line: N3.at('h', 'alert'), say: '06:10. The only coating supplier has a <b>fire</b>. Its plant will be down for about ten weeks, and every pan needs the coating.', run: function (a) {
        kx.paint(a, X_CH + ' alert');
      }, wait: 3800 },
      { line: N3.at('room'), say: 'Within the hour a <b>war room</b> opens: one lead, clear roles, and the first fact: coated stock covers <b>4 weeks</b>.', run: function (a) {
        kx.paint(a, X_CH + ' room');
      }, wait: 4000 },
      { line: N3.at('expo'), say: 'If we do nothing, stock runs out in week 4 and weeks 5–10 have nothing: <b>15,000 pans short</b>, 60% of demand.', run: function (a) {
        kx.paint(a, X_CH + ' ' + X_SCA + ' expo');
      }, wait: 4200 },
      { line: N3.at('h2', 'alt'), say: 'The <b>second source</b> qualified after last year\'s risk review is called at 07:30. It ramps to 1,000, then 2,000 a week.', run: function (a) {
        kx.paint(a, X_CH + ' ' + X_SCA + ' alt');
      }, wait: 4200 },
      { line: N3.at('plan'), say: 'Stock now stretches to week 8. Only <b>1,000 pans</b> are short, in weeks 9 and 10: 96% of demand is served.', run: function (a) {
        kx.paint(a, X_CH + ' ' + X_SCB + ' plan');
      }, wait: 4200 },
      { line: N3.at('alloc'), say: 'For the short weeks, <b>allocation rules</b>: key accounts under contract get everything, others share the rest fairly.', run: function (a) {
        kx.paint(a, X_CH + ' ' + X_SCB + ' alloc'); a.flash(kx.id('br8')); a.flash(kx.id('br9'));
      }, wait: 4200 },
      { line: N3.at('comm'), say: 'Customers hear on <b>day 1</b>, with dates. Allocating by past orders stops panic buying, which would start a bullwhip.', run: function (a) {
        kx.paint(a, X_CH + ' ' + X_SCB + ' comm');
      }, wait: 4200 },
      { line: N3.at('h3', 'cost'), say: 'The response protected <b>¥67.2 million</b> of sales for ¥5.6 million of extra cost. Last year\'s risk work paid off.', run: function (a) {
        kx.paint(a, X_CH + ' ' + X_SCB + ' cost');
      }, wait: 4000 },
      { line: N3.at('pm'), say: 'A <b>blameless review</b> lists what helped and what to fix, each with an owner and a date.', run: function (a) {
        kx.paint(a, X_CH + ' ' + X_SCB + ' pm moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'scm-case': {
      facts: [
        ['Baseline', 'The measured starting KPIs; without it, no one can prove the value later.'],
        ['Pilot', 'A limited roll-out (one category or site) to test the design and measure results.'],
        ['Reason code', 'A short label a planner must give for a forecast override, so its effect can be measured.'],
        ['Working capital', 'Cash tied up in stock and receivables minus payables.'],
        ['Change management', 'Helping people adopt new roles, meetings and tools.']
      ],
      pitfalls: [
        'Starting with tool selection before the process and data problems are understood.',
        'Rolling out to every category at once with no pilot.',
        'Reporting value as "forecast accuracy up" without the cash and service numbers the CFO cares about.'
      ],
      uses: [
        'Structuring a planning improvement proposal for a client.',
        'Building a value case from days of inventory and holding cost.',
        'Setting override rules and measuring them with FVA.'
      ],
      interview: [
        { q: 'A client wants to buy a planning tool. Where do you start?', a: 'Measure the baseline and find the root causes first. Often the issues are process (no S&OP) and data (wrong lead times). Then choose a tool to support the designed process.' },
        { q: 'How do you show the value of a planning project?', a: 'Translate KPI changes into money: fewer days of stock times cost of goods gives cash freed; times the holding cost rate gives yearly savings. Add service gains as protected revenue.' }
      ]
    },
    'scm-japan': {
      facts: [
        ['JIT / kanban', 'Just-in-time production pulled by kanban cards, from the Toyota Production System.'],
        ['生販在 (PSI)', 'Production, sales and inventory planning: the common Japanese form of S&OP.'],
        ['2024年問題', 'From April 2024, overtime for truck drivers is capped at 960 hours a year.'],
        ['Modal shift', 'Moving freight from trucks to rail or coastal shipping.'],
        ['共同配送', 'Joint delivery: several shippers share trucks to the same customers.']
      ],
      pitfalls: [
        'Copying overseas delivery models that ignore Japanese time windows and service levels.',
        'Assuming truck capacity will always be there at the old price.',
        'Planning BCP only for your own sites and not for tier-2 suppliers.'
      ],
      uses: [
        'Redesigning a delivery network around driver-hour limits.',
        'Running a PSI meeting with S&OP disciplines.',
        'Building an earthquake-ready supplier map and BCP.'
      ],
      interview: [
        { q: 'What is the 2024 problem in Japanese logistics?', a: 'Since April 2024, truck drivers\' overtime is capped at 960 hours a year. With an ageing driver workforce, this cuts trucking capacity, raises costs and forces new designs such as relay trucking and modal shift.' },
        { q: 'What did the 2011 earthquake teach supply chains?', a: 'That hidden tier-2 and tier-3 suppliers can stop whole industries. Companies mapped deeper tiers, added second sites and built BCPs.' }
      ]
    },
    'scm-incident': {
      facts: [
        ['War room', 'A small team with clear roles that runs the response and meets on a fixed rhythm.'],
        ['Allocation', 'Rules for sharing scarce supply between customers.'],
        ['Fair share', 'Allocating by past orders or forecast, so no customer gains by ordering extra.'],
        ['Blameless review', 'A review that looks for causes in systems and processes, not people.'],
        ['Expedite', 'Paying extra (premium freight, overtime, price) to speed up supply.']
      ],
      pitfalls: [
        'Waiting for perfect information before calling alternative suppliers.',
        'Letting each salesperson promise stock to their own customers.',
        'Closing the incident without fixing what slowed the response.'
      ],
      uses: [
        'Running a disruption response playbook.',
        'Writing allocation rules before a shortage happens.',
        'Linking incident lessons back into the risk review.'
      ],
      interview: [
        { q: 'A key supplier stops. What do you do in the first hour?', a: 'Open a war room with a lead and roles, establish facts (stock, open orders, recovery time), call alternative sources, set allocation rules and agree when and how to update customers.' },
        { q: 'Why allocate by past orders in a shortage?', a: 'If customers get what they order, they order more than they need. Allocating by history removes that incentive and avoids a bullwhip after the shortage.' }
      ]
    }
  });
})();
