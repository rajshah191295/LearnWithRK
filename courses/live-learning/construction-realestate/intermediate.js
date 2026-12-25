/* Construction & Real Estate track: Intermediate lessons (level 'mid'): cost and schedule control with
 * earned value, BIM levels and the common data environment (with a sample systems architecture), and
 * pricing a building from NOI and the cap rate.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by fixed keys (notes().at).
 * Every step paints its full end state (kit().paint), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not financial advice.
 * CSS: core.css (shared) + intermediate.css (every class and id starts with crx-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var f = function (s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return a[+k + 1]; }); };
  var num = function (n, d) { return Number(n).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var my = function (n, d) { return (n < 0 ? '−¥' : '¥') + num(Math.abs(n), d) + 'M'; };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="crx-li' + (c ? ' crx-' + c : '') + '">' + h + '</div>'; };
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
    var id = function (k) { return 'crx-m-' + key + '-' + k; };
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

  /* ======================= 1. Earned value ======================= */
  /* Kitamura Construction, steel frame package: budget ¥600M over 10 months. Status at the end of month 5. ¥ millions. */
  var E_PLAN = [0, 20, 60, 120, 200, 290, 380, 460, 520, 570, 600];      /* cumulative planned value by month */
  var E_BAC = E_PLAN[10], E_NOW = 5;
  var E_UNITS = 40, E_DONE = 17;                                          /* 10 floors × 4 zones of frame */
  var E_PV = E_PLAN[E_NOW], E_EV = E_BAC * E_DONE / E_UNITS, E_AC = 300;
  var E_SV = E_EV - E_PV, E_CV = E_EV - E_AC;
  var E_SPI = (E_EV / E_PV).toFixed(2), E_CPI = (E_EV / E_AC).toFixed(2);
  var E_EAC = Math.round(E_BAC / (E_EV / E_AC)), E_VAC = E_BAC - E_EAC, E_ETC = E_EAC - E_AC;
  if (E_BAC !== 600 || E_PV !== 290 || E_EV !== 255 || E_SV !== -35 || E_CV !== -45 || E_SPI !== '0.88' || E_CPI !== '0.85' ||
      E_EAC !== 706 || E_VAC !== -106 || E_ETC !== 406) throw new Error('cr-earned-value: data drifted');
  var EX = function (m) { return 60 + 40 * m; }, EY = function (v) { return Math.round(380 - 0.45 * v); };
  var N1 = notes('cr-earned-value', [
    ['h', '# Earned value: three numbers'],
    ['bac', f('BAC (budget at completion): {0} over 10 months', my(E_BAC))],
    ['pv', 'PV (planned value): the work planned by now, in yen'],
    ['ac', 'AC (actual cost): the money actually spent'],
    ['ev', 'EV (earned value): the work actually done, at budget prices'],
    ['b1', ''],
    ['h2', f('# Status at month {0}', E_NOW)],
    ['sv', f('SV = EV − PV = {0} → behind schedule', my(E_SV))],
    ['spi', f('SPI = EV ÷ PV = {0}', E_SPI)],
    ['cv', f('CV = EV − AC = {0} → over cost', my(E_CV))],
    ['cpi', f('CPI = EV ÷ AC = {0}', E_CPI)],
    ['b2', ''],
    ['h3', '# Forecast'],
    ['eac', f('EAC = BAC ÷ CPI = {0} (if efficiency stays the same)', my(E_EAC))],
    ['act', 'Find the cause: rework, waiting crews, late steel']
  ]);
  var ke = kit('e');
  var E_PATH = 'M ' + E_PLAN.map(function (v, m) { return EX(m) + ' ' + EY(v); }).join(' L ');
  var E_ROWS = [
    ['PV', 'Planned value', my(E_PV), 'blue'], ['EV', 'Earned value', my(E_EV), 'green'], ['AC', 'Actual cost', my(E_AC), 'red'],
    ['SV', 'EV − PV', my(E_SV), 'amber'], ['SPI', 'EV ÷ PV', E_SPI, 'amber'], ['CV', 'EV − AC', my(E_CV), 'red'], ['CPI', 'EV ÷ AC', E_CPI, 'red'],
    ['EAC', 'BAC ÷ CPI', my(E_EAC), 'purple'], ['VAC', 'BAC − EAC', my(E_VAC), 'purple']
  ];
  var eStat = function (keys) {
    return hd(f('Month {0} status', E_NOW)) + E_ROWS.filter(function (r) { return keys.indexOf(r[0]) >= 0; }).map(function (r) {
      return '<div class="field ' + r[3] + '"><i><b>' + r[0] + '</b> ' + r[1] + '</i><b>' + r[2] + '</b></div>';
    }).join('');
  };
  var E_CH = 'ax pv mline bac yl0 yl1 xl';
  var eGrid = function () {
    var out = '';
    for (var fl = 0; fl < 10; fl++) for (var z = 0; z < 4; z++) {
      var k = fl * 4 + z;
      out += ke.box('c' + k, 130 + z * 52, 342 - fl * 28, '', { w: 46, h: 22, cls: 'crx-cell ' + (k < E_DONE ? 'green' : 'gray') });
    }
    return out;
  };
  var E_CELLS = (function () { var r = []; for (var k = 0; k < E_UNITS; k++) r.push('c' + k); return r.join(' '); })();
  S.push({
    level: 'mid', id: 'cr-earned-value', title: 'Earned Value: On Budget and on Time?', pillar: 'Project control', file: 'earned-value.md',
    tag: 'Compare the <b>work done</b> (earned value) with the plan and with the cost. Never compare cost with plan alone.',
    code: N1.code,
    html: svg(ke.wire('ax', 'M ' + EX(0) + ' 60 L ' + EX(0) + ' 380 L ' + (EX(10) + 40) + ' 380', { cls: 'crx-ax', marker: 'none' }) +
        ke.wire('pv', E_PATH, { cls: 'crx-wb crx-thick', marker: 'none' }) +
        ke.wire('mline', 'M ' + EX(E_NOW) + ' 70 L ' + EX(E_NOW) + ' 380', { cls: 'crx-wl dashed', marker: 'none' }) +
        ke.wire('fc', 'M ' + EX(E_NOW) + ' ' + EY(E_AC) + ' L ' + (EX(10) + 30) + ' ' + EY(E_EAC), { cls: 'crx-wp dashed', marker: 'none' }) +
        ke.wire('bacl', 'M ' + EX(0) + ' ' + EY(E_BAC) + ' L ' + (EX(10) + 40) + ' ' + EY(E_BAC), { cls: 'crx-wl dashed', marker: 'none' })) +
      ke.box('yl0', 8, EY(E_BAC) - 8, '600', { w: 46, cls: 'crx-ax crx-r' }) +
      ke.box('yl1', 8, EY(300) - 8, '300', { w: 46, cls: 'crx-ax crx-r' }) +
      ke.box('xl', EX(0), 388, 'Months 0 → 10 · ¥ millions, cumulative', { w: 420, cls: 'crx-ax' }) +
      ke.box('bac', EX(3), EY(E_BAC) - 34, f('BAC <b>{0}</b>: the plan (PV) as an S-curve', my(E_BAC)), { w: 300, cls: 'crx-tag blue' }) +
      ke.box('dpv', EX(E_NOW) - 7, EY(E_PV) - 7, '', { w: 14, h: 14, cls: 'crx-dot blue' }) +
      ke.box('dev', EX(E_NOW) - 7, EY(E_EV) - 7, '', { w: 14, h: 14, cls: 'crx-dot green' }) +
      ke.box('dac', EX(E_NOW) - 7, EY(E_AC) - 7, '', { w: 14, h: 14, cls: 'crx-dot red' }) +
      ke.box('deac', EX(10) + 24, EY(E_EAC) - 7, '', { w: 14, h: 14, cls: 'crx-dot purple' }) +
      ke.box('leac', EX(4) + 10, 16, f('Forecast at completion <b>{0}</b>', my(E_EAC)), { w: 250, cls: 'crx-tag purple' }) +
      ke.box('stat', 530, 40, eStat(['PV']), { w: 250, cls: 'card gray crx-card crx-m-stat' }) +
      ke.box('wrong', 530, 300, li(f('Spent {0} against {1} planned: “only {2} over”? That compares cost with plan and hides the problem.', my(E_AC), my(E_PV), my(E_AC - E_PV)), 'bad'), { w: 250, cls: 'crx-card' }) +
      eGrid() +
      ke.box('gl', 130, 42, 'Steel frame: 10 floors × 4 zones', { w: 260, cls: 'crx-cap' }) +
      ke.box('gev', 360, 200, f('{0} of {1} units done = <b>{2}%</b><br>EV = {2}% × {3} = <b>{4}</b>', E_DONE, E_UNITS, (100 * E_DONE / E_UNITS).toFixed(1), my(E_BAC), my(E_EV)), { w: 160, cls: 'crx-tag green' }) +
      ke.box('act', 530, 300, li('CPI is usually stable after about 20% complete: fix the <b>causes</b> now, not at the end.', 'bad'), { w: 250, cls: 'crx-card' }) +
      ke.moral('Earned value: plan, work done and cost, side by side'),
    steps: [
      { line: N1.at('h', 'bac'), say: f('A steel frame package has a budget (<b>BAC</b>) of {0} over 10 months. The plan, spread by month, forms an <b>S-curve</b>.', my(E_BAC)), run: function (a) {
        ke.paint(a, 'ax pv bac yl0 yl1 xl'); ke.wires(a, 'ax pv bacl');
      }, wait: 3800 },
      { line: N1.at('pv'), say: f('At the end of month {0}, the plan says {1} of work should be done. That is the <b>planned value</b> (PV).', E_NOW, my(E_PV)), run: function (a) {
        ke.paint(a, E_CH + ' dpv stat'); ke.wires(a, 'ax pv mline bacl'); a.text(ke.id('stat'), eStat(['PV']));
      }, wait: 3800 },
      { line: N1.at('ac'), say: f('Accounts say {0} has been spent: the <b>actual cost</b> (AC). Only {1} more than planned. Good news?', my(E_AC), my(E_AC - E_PV)), run: function (a) {
        ke.paint(a, E_CH + ' dpv dac stat wrong'); ke.wires(a, 'ax pv mline bacl'); a.text(ke.id('stat'), eStat(['PV', 'AC']));
      }, wait: 4000 },
      { line: N1.at('ev'), say: f('We cannot tell until we measure the <b>work done</b>. {0} of {1} frame units are complete, so the <b>earned value</b> is {2}.', E_DONE, E_UNITS, my(E_EV)), run: function (a) {
        ke.paint(a, E_CELLS + ' gl gev stat'); ke.wires(a, ''); a.text(ke.id('stat'), eStat(['PV', 'EV', 'AC']));
      }, wait: 4400 },
      { line: N1.at('pv', 'ac', 'ev'), say: 'Put all three on the chart: the green EV dot sits <b>below</b> both the plan and the cost.', run: function (a) {
        ke.paint(a, E_CH + ' dpv dev dac stat'); ke.wires(a, 'ax pv mline bacl'); a.text(ke.id('stat'), eStat(['PV', 'EV', 'AC']));
      }, wait: 3800 },
      { line: N1.at('h2', 'sv', 'spi'), say: f('Schedule: SV = EV − PV = <b>{0}</b>, and SPI = <b>{1}</b>. The job has done only {1} of the planned work per month.', my(E_SV), E_SPI), run: function (a) {
        ke.paint(a, E_CH + ' dpv dev dac stat'); ke.wires(a, 'ax pv mline bacl'); a.text(ke.id('stat'), eStat(['PV', 'EV', 'AC', 'SV', 'SPI']));
      }, wait: 4200 },
      { line: N1.at('cv', 'cpi'), say: f('Cost: CV = EV − AC = <b>{0}</b>, and CPI = <b>{1}</b>: each ¥1 spent buys only ¥{1} of work.', my(E_CV), E_CPI), run: function (a) {
        ke.paint(a, E_CH + ' dpv dev dac stat'); ke.wires(a, 'ax pv mline bacl'); a.text(ke.id('stat'), eStat(['PV', 'EV', 'AC', 'SV', 'SPI', 'CV', 'CPI']));
      }, wait: 4200 },
      { line: N1.at('h3', 'eac'), say: f('If that efficiency continues, the package will cost BAC ÷ CPI = <b>{0}</b>: {1} over budget.', my(E_EAC), my(-E_VAC)), run: function (a) {
        ke.paint(a, E_CH + ' dpv dev dac deac leac stat'); ke.wires(a, 'ax pv mline bacl fc'); a.text(ke.id('stat'), eStat(['PV', 'EV', 'AC', 'SPI', 'CPI', 'EAC', 'VAC']));
      }, wait: 4200 },
      { line: N1.at('act'), say: 'The numbers do not fix anything. Find the <b>cause</b> (rework, waiting crews, late steel) while there is still time to act.', run: function (a) {
        ke.paint(a, E_CH + ' dpv dev dac deac leac stat act moral'); ke.wires(a, 'ax pv mline bacl fc'); a.text(ke.id('stat'), eStat(['SPI', 'CPI', 'EAC', 'VAC']));
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. BIM and the common data environment ======================= */
  var B_LV = [['Level 0', 'Paper and unmanaged CAD', 'gray'], ['Level 1', 'Managed CAD, files per firm', 'blue'],
    ['Level 2', 'Discipline models + a CDE', 'green'], ['Level 3', 'One fully shared model', 'purple']];
  var B_ST = [['WIP', 'Work in progress', 'gray'], ['Shared', 'For other teams', 'blue'], ['Published', 'Approved for use', 'green'], ['Archived', 'History, read-only', 'purple']];
  var B_CL = 140, B_ISS = 35, B_FIX = 28;
  if (B_LV.length !== 4 || B_ST.length !== 4 || B_FIX > B_ISS || B_ISS > B_CL) throw new Error('cr-bim-cde: data drifted');
  var N2 = notes('cr-bim-cde', [
    ['h', '# BIM maturity levels'],
    ['l0', 'Level 0: paper and unmanaged CAD drawings'],
    ['l1', 'Level 1: managed CAD with standards, but each firm keeps its own files'],
    ['l2', 'Level 2: each discipline has a 3D model, shared in a CDE'],
    ['l3', 'Level 3: one shared, integrated model (still rare)'],
    ['b1', ''],
    ['h2', '# Common data environment (CDE)'],
    ['st', 'States: work in progress → shared → published → archived'],
    ['gate', 'Each move passes a check, review or approval'],
    ['fed', f('Federate the models, run clash detection: {0} clashes → {1} issues', B_CL, B_ISS)],
    ['b2', ''],
    ['h3', '# Systems around the CDE'],
    ['sys', 'Authoring · clash · 4D schedule · 5D cost · site app'],
    ['hand', 'Handover: asset data (e.g. COBie) → the FM system']
  ]);
  var kb = kit('b');
  var B_X = [20, 215, 410, 605];
  var B_LVS = 'v0 v1 v2 v3';
  var B_SX = [40, 230, 420, 610];
  var B_STS = 's0 s1 s2 s3';
  var bLvCard = [
    hd('Level 0') + li('Drawings on paper or as loose CAD files, sent by email.') + li('Nobody is sure which version is current.', 'bad'),
    hd('Level 1') + li('CAD with naming and layer standards; some 3D for design.') + li('Each firm still keeps its own files; sharing is by export.', 'bad'),
    hd('Level 2') + li('Architect, structure and MEP each build a <b>3D model</b> to shared standards.') + li('Models meet in a <b>CDE</b> and are combined (federated) for checks. The ISO 19650 series builds on this.', 'ok'),
    hd('Level 3') + li('One integrated model that every party edits live, through the building’s whole life.') + li('A goal more than a daily reality on most projects.')
  ];
  /* systems architecture: [key, x, y, w, title, sub, tone] */
  var B_SYS = [['a0', 20, 110, 200, 'Authoring tools', 'Architecture, structure, MEP models', 'blue'],
    ['a1', 20, 220, 200, 'Clash detection', 'Federated model checks', 'amber'],
    ['a2', 580, 90, 200, '4D: schedule link', 'Model elements ↔ tasks', 'purple'],
    ['a3', 580, 180, 200, '5D: quantities and cost', 'Take-off → estimate', 'green'],
    ['a4', 580, 270, 200, 'Site app', 'Issues, checklists, photos', 'red'],
    ['a5', 20, 310, 200, 'FM system (CAFM)', 'Assets, maintenance, warranties', 'gray']];
  var B_SYSK = B_SYS.map(function (r) { return r[0]; }).join(' ');
  var bSysWire = function (r) {
    var cx = r[1] < 300 ? r[1] + r[3] : r[1], cy = r[2] + 34;
    var tx = r[1] < 300 ? 300 : 500;
    return kb.wire('w' + r[0], 'M ' + cx + ' ' + cy + ' C ' + ((cx + tx) / 2) + ' ' + cy + ' ' + ((cx + tx) / 2) + ' 210 ' + tx + ' 210', { cls: 'crx-wl', marker: 'none' });
  };
  S.push({
    level: 'mid', id: 'cr-bim-cde', title: 'BIM Levels and the Common Data Environment', pillar: 'Systems & data', file: 'bim-cde.md',
    tag: 'BIM is not one big file: it is <b>models with owners and status</b>, shared through a <b>common data environment</b>.',
    code: N2.code,
    html: svg([0, 1, 2].map(function (k) { return kb.wire('st' + k, 'M ' + (B_SX[k] + 152) + ' 236 L ' + (B_SX[k + 1] - 4) + ' 236', {}); }).join('') +
        B_SYS.map(bSysWire).join('') +
        kb.wire('f0', 'M 170 150 C 250 150 260 190 320 200', {}) + kb.wire('f1', 'M 170 220 L 316 220', {}) + kb.wire('f2', 'M 170 290 C 250 290 260 250 320 240', {})) +
      B_LV.map(function (l, k) { return kb.box('v' + k, B_X[k], 30, '<b>' + l[0] + '</b><small>' + l[1] + '</small>', { w: 175, h: 70, cls: 'crx-node ' + l[2] }); }).join('') +
      bLvCard.map(function (h, k) { return kb.box('vc' + k, 20, 130, h, { w: 760, cls: 'card ' + B_LV[k][2] + ' crx-card' }); }).join('') +
      B_ST.map(function (s, k) { return kb.box('s' + k, B_SX[k], 200, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 150, h: 72, cls: 'crx-node ' + s[2] }); }).join('') +
      kb.box('g0', 182, 160, 'Check', { w: 60, cls: 'crx-cap crx-c' }) +
      kb.box('g1', 352, 150, 'Review + approve', { w: 100, cls: 'crx-cap crx-c' }) +
      kb.box('g2', 550, 150, 'Superseded', { w: 100, cls: 'crx-cap crx-c' }) +
      kb.box('stt', 40, 120, 'CDE states (ISO 19650)', { w: 400, cls: 'crx-cap' }) +
      kb.box('tok', B_SX[0] + 20, 290, 'STR-L05 · rev C', { w: 110, cls: 'crx-tag amber' }) +
      kb.box('m0', 20, 120, '<b>Architecture</b><small>Walls, rooms, doors</small>', { w: 150, h: 60, cls: 'crx-node blue' }) +
      kb.box('m1', 20, 190, '<b>Structure</b><small>Beams, columns, slabs</small>', { w: 150, h: 60, cls: 'crx-node amber' }) +
      kb.box('m2', 20, 260, '<b>MEP</b><small>Ducts, pipes, cables</small>', { w: 150, h: 60, cls: 'crx-node purple' }) +
      kb.box('fed', 320, 180, '<span class="crx-ico">🧊</span><b>Federated model</b>', { w: 150, h: 80, cls: 'crx-node green' }) +
      kb.box('cl', 500, 120, hd('Clash detection') + fld('Raw clashes', B_CL) + fld('Grouped into issues', B_ISS) + fld('Fixed before release', B_FIX) +
        li('Example: a duct runs through a beam. Fixed in the model: an hour. Found on site: rework and delay.'), { w: 280, cls: 'card amber crx-card' }) +
      kb.box('cde', 300, 170, '<span class="crx-ico">🗄️</span><b>CDE</b><small>One source of truth, with status</small>', { w: 200, h: 80, cls: 'crx-node blue' }) +
      B_SYS.map(function (r) { return kb.box(r[0], r[1], r[2], '<b>' + r[4] + '</b><small>' + r[5] + '</small>', { w: r[3], h: 68, cls: 'crx-node ' + r[6] }); }).join('') +
      kb.box('ho', 260, 300, li('At handover the model’s asset data (type, serial number, warranty, maintenance interval) flows into the <b>FM system</b>, instead of boxes of paper.', 'ok'), { w: 300, cls: 'crx-card' }) +
      kb.moral('One source of truth, with owners and status'),
    steps: [
      { line: N2.at('h', 'l0'), say: 'BIM maturity is often described in <b>levels</b>. At Level 0, drawings travel on paper or as loose CAD files.', run: function (a) {
        kb.paint(a, B_LVS + ' vc0'); kb.wires(a, ''); kb.mark(a, B_LVS, 'v0', 'crx-on');
      }, wait: 3600 },
      { line: N2.at('l1'), say: 'At Level 1, CAD follows standards, but each firm still keeps <b>its own files</b>. Sharing means exporting and emailing.', run: function (a) {
        kb.paint(a, B_LVS + ' vc1'); kb.wires(a, ''); kb.mark(a, B_LVS, 'v1', 'crx-on');
      }, wait: 3600 },
      { line: N2.at('l2'), say: 'At Level 2, each discipline builds a <b>3D model</b> and shares it through a <b>common data environment</b> (CDE). This is where most BIM projects aim.', run: function (a) {
        kb.paint(a, B_LVS + ' vc2'); kb.wires(a, ''); kb.mark(a, B_LVS, 'v2', 'crx-on');
      }, wait: 4000 },
      { line: N2.at('l3'), say: 'Level 3 means <b>one integrated model</b> for everyone, for the whole life of the building. It remains rare in practice.', run: function (a) {
        kb.paint(a, B_LVS + ' vc3'); kb.wires(a, ''); kb.mark(a, B_LVS, 'v3', 'crx-on');
      }, wait: 3600 },
      { line: N2.at('h2', 'st', 'gate'), say: 'In the CDE every file has a <b>state</b>. A structural model moves from work in progress to shared, then published once approved.', run: function (a) {
        kb.paint(a, 'stt ' + B_STS + ' g0 g1 g2 tok'); kb.wires(a, 'st0 st1 st2'); kb.mark(a, B_STS, 's2', 'crx-on');
        a.move(kb.id('tok'), B_SX[2] + 20, 290);
      }, wait: 4200 },
      { line: N2.at('fed'), say: f('Federate the three models and run <b>clash detection</b>: {0} raw clashes group into {1} real issues, {2} fixed before release.', B_CL, B_ISS, B_FIX), run: function (a) {
        kb.paint(a, 'm0 m1 m2 fed cl'); kb.wires(a, 'f0 f1 f2'); kb.mark(a, 'fed', 'fed', 'crx-on');
      }, wait: 4400 },
      { line: N2.at('h3', 'sys'), say: 'A sample architecture: the <b>CDE</b> sits in the middle. Authoring, clash checks, schedule (4D), cost (5D) and the site app all read from it.', run: function (a) {
        kb.paint(a, 'cde a0 a1 a2 a3 a4'); kb.wires(a, 'wa0 wa1 wa2 wa3 wa4'); kb.mark(a, 'cde ' + B_SYSK, 'cde', 'crx-on');
      }, wait: 4400 },
      { line: N2.at('hand'), say: 'At handover the asset data flows to the <b>FM system</b>. The model keeps working after the builders leave.', run: function (a) {
        kb.paint(a, 'cde ' + B_SYSK + ' ho'); kb.wires(a, 'wa0 wa1 wa2 wa3 wa4 wa5'); kb.mark(a, 'cde ' + B_SYSK, 'a5', 'crx-on');
        a.send(kb.id('cde'), kb.id('a5'), 'Asset data', 'ok');
      }, wait: 4200 },
      { line: N2.at('l2', 'st', 'hand'), say: 'The value of BIM is not the 3D picture. It is <b>shared, checked data with clear status</b>, from design to operations.', run: function (a) {
        kb.paint(a, 'cde ' + B_SYSK + ' moral'); kb.wires(a, 'wa0 wa1 wa2 wa3 wa4 wa5'); kb.mark(a, 'cde ' + B_SYSK, 'cde', 'crx-on');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. NOI and the cap rate ======================= */
  /* Aoba Square (from the Foundations level). ¥ millions a year. */
  var N_AREA = 8000, N_RENT = 3750, N_VACP = 5;
  var N_GPR = N_AREA * N_RENT * 12 / 1e6, N_VAC = N_GPR * N_VACP / 100, N_EGI = N_GPR - N_VAC;
  var N_OPEX = [['Property management fee', 10], ['Maintenance and cleaning', 36], ['Utilities (common areas)', 22], ['Property tax', 28], ['Insurance', 6]];
  var N_OT = sum(N_OPEX.map(function (r) { return r[1]; }));
  var N_NOI = N_EGI - N_OT, N_CAP = 4.8;
  var nVal = function (noi, cap) { return Math.round(noi / (cap / 100)); };
  var N_VAL = nVal(N_NOI, N_CAP), N_CUT = 12, N_NOI2 = N_NOI + N_CUT, N_VAL2 = nVal(N_NOI2, N_CAP);
  var N_CAPS = [4.5, 4.8, 5.0];
  if (N_GPR !== 360 || N_VAC !== 18 || N_EGI !== 342 || N_OT !== 102 || N_NOI !== 240 || N_VAL !== 5000 || nVal(240, 4.5) !== 5333 ||
      nVal(240, 5.0) !== 4800 || N_VAL2 !== 5250) throw new Error('cr-noi-cap: data drifted');
  var N3 = notes('cr-noi-cap', [
    ['h', '# From rent to NOI'],
    ['gpr', f('Potential rent: {0} m² × ¥{1} × 12 = {2}', num(N_AREA), num(N_RENT), my(N_GPR))],
    ['vac', f('− Vacancy and bad debt {0}% = {1} → collected {2}', N_VACP, my(N_VAC), my(N_EGI))],
    ['opex', f('− Operating costs {0}: PM, upkeep, utilities, tax, insurance', my(N_OT))],
    ['noi', f('= NOI (net operating income) {0} a year', my(N_NOI))],
    ['not', 'Not in NOI: loan interest, depreciation, income tax, major capex'],
    ['b1', ''],
    ['h2', '# From NOI to value'],
    ['cap', f('Cap rate = NOI ÷ price, read from similar sales: {0}%', N_CAP)],
    ['val', f('Value = NOI ÷ cap rate = {0} ÷ {1}% = {2}', my(N_NOI), N_CAP, my(N_VAL))],
    ['sens', f('Cap {0}% → {1} · cap {2}% → {3}', N_CAPS[0], my(nVal(N_NOI, N_CAPS[0])), N_CAPS[2].toFixed(1), my(nVal(N_NOI, N_CAPS[2])))],
    ['b2', ''],
    ['h3', '# The lever'],
    ['lever', f('Cut costs {0} a year → NOI {1} → value {2}', my(N_CUT), my(N_NOI2), my(N_VAL2))]
  ]);
  var kn = kit('n');
  var N_X0 = 230, N_PX = 1.35;
  /* waterfall rows: [key, label, start, width value, tone] */
  var nRows = function (cut) {
    var ot = N_OT - cut, noi = N_NOI + cut;
    return [['r0', 'Potential rent', 0, N_GPR, 'blue', my(N_GPR)], ['r1', 'Vacancy, bad debt', N_EGI, N_VAC, 'red', my(-N_VAC)],
      ['r2', 'Collected rent', 0, N_EGI, 'blue', my(N_EGI)], ['r3', 'Operating costs', noi, ot, 'red', my(-ot)], ['r4', 'NOI', 0, noi, 'green', my(noi)]];
  };
  var nPaintRows = function (a, cut) {
    nRows(cut).forEach(function (r) {
      a.css(kn.id(r[0]), 'width', Math.round(r[3] * N_PX) + 'px'); a.move(kn.id(r[0]), N_X0 + Math.round(r[2] * N_PX), kn.Y[r[0]]);
      a.text(kn.id(r[0]), r[5]);
    });
  };
  kn.Y = { r0: 40, r1: 82, r2: 124, r3: 166, r4: 208 };
  var N_RK = 'r0 r1 r2 r3 r4', N_LK = 'q0 q1 q2 q3 q4';
  var nOpex = hd(f('Operating costs: {0} a year', my(N_OT))) + N_OPEX.map(function (r) { return fld(r[0], my(r[1])); }).join('');
  var nCell = function (k, noi, on) {
    var c = N_CAPS[k];
    return '<b>' + f('Cap {0}%', c.toFixed(1)) + '</b><span class="crx-big">' + my(nVal(noi, c)) + '</span>';
  };
  S.push({
    level: 'mid', id: 'cr-noi-cap', title: 'NOI and Cap Rate: Pricing a Building', pillar: 'Valuation', file: 'noi-cap.md',
    tag: 'An income building is priced from its <b>net operating income</b>: value = NOI ÷ <b>cap rate</b>.',
    code: N3.code,
    html: nRows(0).map(function (r, k) {
      return kn.box('q' + k, 20, kn.Y[r[0]] + 6, r[1], { w: 200, cls: 'crx-cap crx-r' }) +
        kn.box(r[0], N_X0 + Math.round(r[2] * N_PX), kn.Y[r[0]], r[5], { w: Math.round(r[3] * N_PX), h: 32, cls: 'crx-seg ' + r[4] });
    }).join('') +
      kn.box('opx', 230, 254, nOpex, { w: 420, cls: 'card red crx-card' }) +
      kn.box('notn', 230, 254, hd('Below the NOI line') + '<div class="row"><span class="chip">Loan interest</span><span class="chip">Depreciation</span><span class="chip">Income tax</span><span class="chip">Major capex</span></div>' +
        li('NOI describes the <b>building</b>, not how the owner pays for it, so buildings can be compared.'), { w: 520, cls: 'card gray crx-card' }) +
      kn.box('fx', 20, 262, hd('Cap rate') + li(f('Similar offices sold at prices where NOI ÷ price ≈ <b>{0}%</b>.', N_CAP)) +
        li(f('Value = <b>{0}</b> ÷ <b>{1}%</b>', my(N_NOI), N_CAP)), { w: 300, cls: 'card purple crx-card' }) +
      N_CAPS.map(function (c, k) { return kn.box('v' + k, 340 + k * 150, 270, nCell(k, N_NOI), { w: 138, h: 90, cls: 'crx-cell ' + (k === 1 ? 'purple' : 'gray') }); }).join('') +
      kn.box('lw', 340, 366, 'Lower cap rate = higher price (lower risk seen)', { w: 438, cls: 'crx-cap crx-c' }) +
      kn.box('lv', 20, 262, hd('The lever') + li(f('Energy and contract savings cut costs by <b>{0}</b> a year.', my(N_CUT))) +
        li(f('At {0}%, each ¥1 of NOI is worth about ¥{1} of value.', N_CAP, (100 / N_CAP).toFixed(1))), { w: 300, cls: 'card green crx-card' }) +
      kn.moral('Value = NOI ÷ cap rate'),
    steps: [
      { line: N3.at('h', 'gpr'), say: f('Start with the <b>potential rent</b>: {0} m² at ¥{1} per m² per month is {2} a year.', num(N_AREA), num(N_RENT), my(N_GPR)), run: function (a) {
        kn.paint(a, 'q0 r0'); nPaintRows(a, 0);
      }, wait: 3600 },
      { line: N3.at('vac'), say: f('Some space is empty and some tenants pay late. Allow {0}% for <b>vacancy and bad debt</b>: {1} is actually collected.', N_VACP, my(N_EGI)), run: function (a) {
        kn.paint(a, 'q0 q1 q2 r0 r1 r2'); nPaintRows(a, 0);
      }, wait: 3800 },
      { line: N3.at('opex'), say: f('The owner pays <b>operating costs</b>: management, upkeep, common-area utilities, property tax and insurance. {0} in total.', my(N_OT)), run: function (a) {
        kn.paint(a, 'q0 q1 q2 q3 r0 r1 r2 r3 opx'); nPaintRows(a, 0);
      }, wait: 4200 },
      { line: N3.at('noi', 'not'), say: f('What is left is <b>NOI</b>: {0} a year. Interest, depreciation and tax are left out, so NOI describes the building itself.', my(N_NOI)), run: function (a) {
        kn.paint(a, N_LK + ' ' + N_RK + ' notn'); nPaintRows(a, 0);
      }, wait: 4200 },
      { line: N3.at('h2', 'cap'), say: f('The market sets a <b>cap rate</b>: NOI ÷ price for similar buildings that sold recently. Here it is {0}%.', N_CAP), run: function (a) {
        kn.paint(a, N_LK + ' ' + N_RK + ' fx'); nPaintRows(a, 0);
      }, wait: 4000 },
      { line: N3.at('val'), say: f('Value = NOI ÷ cap rate = {0} ÷ {1}% = <b>{2}</b>. That matches the sale price in the first level.', my(N_NOI), N_CAP, my(N_VAL)), run: function (a) {
        kn.paint(a, N_LK + ' ' + N_RK + ' fx v1'); nPaintRows(a, 0); a.text(kn.id('v1'), nCell(1, N_NOI));
      }, wait: 4000 },
      { line: N3.at('sens'), say: f('Small changes in the cap rate move the price a lot: {0}% gives {1}, {2}% gives {3}.', N_CAPS[0], my(nVal(N_NOI, N_CAPS[0])), N_CAPS[2].toFixed(1), my(nVal(N_NOI, N_CAPS[2]))), run: function (a) {
        kn.paint(a, N_LK + ' ' + N_RK + ' fx v0 v1 v2 lw'); nPaintRows(a, 0);
        [0, 1, 2].forEach(function (k) { a.text(kn.id('v' + k), nCell(k, N_NOI)); });
      }, wait: 4400 },
      { line: N3.at('h3', 'lever'), say: f('Cut operating costs by {0} a year and NOI becomes {1}. At {2}%, the building is now worth <b>{3}</b>.', my(N_CUT), my(N_NOI2), N_CAP, my(N_VAL2)), run: function (a) {
        kn.paint(a, N_LK + ' ' + N_RK + ' lv v1'); nPaintRows(a, N_CUT); a.text(kn.id('v1'), nCell(1, N_NOI2)); a.flash(kn.id('v1'));
      }, wait: 4400 },
      { line: N3.at('noi', 'val', 'lever'), say: f('So owners care about every yen of cost: at a {0}% cap rate, ¥1 more NOI adds about ¥{1} of value.', N_CAP, (100 / N_CAP).toFixed(1)), run: function (a) {
        kn.paint(a, N_LK + ' ' + N_RK + ' lv v1 moral'); nPaintRows(a, N_CUT); a.text(kn.id('v1'), nCell(1, N_NOI2));
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cr-earned-value': {
      facts: [
        ['BAC', 'Budget at completion: the total approved budget for the work.'],
        ['PV / EV / AC', 'Planned value, earned value, actual cost, all in money, all cumulative to the status date.'],
        ['SPI = EV ÷ PV', 'Below 1.0: less work done than planned.'],
        ['CPI = EV ÷ AC', 'Below 1.0: each yen spent buys less than a yen of planned work.'],
        ['EAC = BAC ÷ CPI', 'A common forecast if cost efficiency stays the same; other formulas exist.'],
        ['Rules of credit', 'How work counts as earned: units installed, milestones, or 0/50/100% per task.']
      ],
      pitfalls: [
        'Comparing actual cost with the plan: it mixes up “spent more” with “did more”.',
        'Measuring EV by “percent complete” guesses instead of counted units or milestones.',
        'Reading a good SPI near the end as success: SPI drifts back to 1.0 as work finishes, even if the job is late.'
      ],
      uses: [
        'Monthly cost reports on large construction and infrastructure projects.',
        'Checking subcontractor payment claims against measured work.',
        'Early warning: a CPI below about 0.9 triggers a recovery plan.'
      ],
      interview: [
        { q: 'A project has spent less than planned. Is it under budget?', a: 'Not necessarily. You need earned value: if less work has been done, it may be behind schedule and over cost at the same time. Compare EV with AC for cost and EV with PV for schedule.' },
        { q: 'What does a CPI of 0.85 tell you?', a: 'Each yen spent buys only 0.85 yen of planned work. If nothing changes, the final cost will be roughly the budget ÷ 0.85, about 18% over.' }
      ]
    },
    'cr-bim-cde': {
      facts: [
        ['BIM', 'Building information modelling: 3D models with data (type, size, maker, cost) used across the building’s life.'],
        ['BIM levels 0–3', 'A maturity scale from the UK, often used to describe how well a project shares information.'],
        ['ISO 19650', 'International standards for managing information with BIM, including the CDE workflow.'],
        ['CDE states', 'Work in progress, shared, published and archived.'],
        ['Federated model', 'Discipline models combined for viewing and checking; each team still owns its own model.'],
        ['4D / 5D', 'The model linked to the schedule (4D) and to quantities and cost (5D).'],
        ['COBie', 'A common format for handing over asset data to facility managers.']
      ],
      pitfalls: [
        'Buying BIM software without agreeing standards, naming and responsibilities first.',
        'Treating the federated model as editable by everyone: ownership of each model must stay clear.',
        'Leaving asset data until handover, when nobody has time or budget to collect it.'
      ],
      uses: [
        'Clash detection before construction to cut rework on site.',
        'Quantity take-off for estimates and for checking payment claims.',
        'Feeding asset registers and maintenance plans for facility management.'
      ],
      interview: [
        { q: 'What is a common data environment?', a: 'The agreed place and process where all project information lives, with each file in a state such as work in progress, shared, published or archived, so everyone knows which version they may use.' },
        { q: 'Why federate models instead of building one model?', a: 'Each discipline keeps ownership and responsibility for its own model and works in its own tools, while the combined view still lets the team check clashes and coordinate.' }
      ]
    },
    'cr-noi-cap': {
      facts: [
        ['Gross potential rent', 'Rent if every space were let at the current rents.'],
        ['Effective gross income', 'Potential rent minus vacancy and bad debt (plus any other income).'],
        ['NOI', 'Effective income minus operating costs; before loan interest, depreciation, income tax and major capex.'],
        ['Cap rate', 'NOI ÷ value. Read from recent sales of similar buildings.'],
        ['Direct capitalisation', 'Value = stabilised NOI ÷ cap rate; one of several valuation methods (others: discounted cash flow, comparable sales).']
      ],
      pitfalls: [
        'Using one year’s NOI with an unusual vacancy or a one-off cost: use a stabilised NOI.',
        'Putting loan interest into operating costs, which makes buildings with different loans impossible to compare.',
        'Forgetting that a small cap rate change moves value a lot: 4.8% to 5.0% cuts value by 4%.',
        'Taking this as investment advice: it is general education with example figures.'
      ],
      uses: [
        'Appraisals and quick price checks when buying or selling an office, shop or flats.',
        'Asset managers showing how cost savings or rent rises add value.',
        'Lenders sizing loans against value and NOI.'
      ],
      interview: [
        { q: 'NOI is ¥240M and the cap rate is 4.8%. What is the value?', a: '¥240M ÷ 0.048 = ¥5,000M.' },
        { q: 'Why does a lower cap rate mean a higher price?', a: 'Value = NOI ÷ cap rate. Buyers accept a lower yield for buildings they see as safer or growing, so they pay more for the same NOI.' }
      ]
    }
  });
})();
