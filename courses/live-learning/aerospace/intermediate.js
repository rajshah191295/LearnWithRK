/* Aerospace & Defence Basics track: Intermediate lessons (level 'mid').
 * Core processes, IT systems, data and KPIs: from design to as-built records, the final assembly line and its
 * KPIs, and a sample MRO systems architecture.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their lines by key with N.at('key').
 * Every step paints its full end state (paint/wires/mark below), so a deep link or a jump looks like playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples.
 * CSS: core.css (shared kit classes aes-) and intermediate.css (this level's ids and classes aem-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="aes-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral aes-moral hidden' }); };
  var box = function (id, x, y, w, h, title, sub, t) {
    return I(id, x, y, '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''), { w: w, h: h, cls: 'aes-box ' + (t || 'gray') + ' hidden' });
  };
  var side = function (id, x, y, w) { return I(id, x, y, '', { w: w, cls: 'card gray aes-side hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="aes-jp">' + j + '</span> <span class="aes-ro">' + r + '</span>' + (e ? ' <span class="aes-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('aerospace ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. From design to as-built ======================= */
  /* fictional cabin door assembly: [name, part number, quantity] */
  var DT_EBOM = [['Door structure', 'D100', 1], ['Hinge set', 'D210', 2], ['Latch mechanism', 'D320', 1], ['Door seal', 'D450', 1]];
  var DT_MADD = [['Fastener kit', 'K900', 1], ['Sealant', 'C050', 1]];
  var DT_UNITS = sum(DT_EBOM.map(function (r) { return r[2]; }));
  var DT_MLINES = DT_EBOM.length + DT_MADD.length;
  /* engineering change: aircraft serial numbers in work, and the first serial with the new latch */
  var DT_MSN0 = 101, DT_N = 10, DT_EFF = 105;
  var DT_RETRO = DT_EFF - DT_MSN0, DT_NEW = DT_N - DT_RETRO;
  if (DT_UNITS !== 5 || DT_MLINES !== 6 || DT_RETRO !== 4 || DT_NEW !== 6) throw new Error('aero-digital-thread: data');
  var dt = notes('aero-digital-thread', [
    ['h1', '# From design to a delivered aircraft'],
    ['plm', 'PLM: 3D models, part numbers, revisions'],
    ['ebom', f('eBOM: the product as designed ({0} lines)', DT_EBOM.length)],
    ['mbom', f('mBOM: as it is built, plus kits and consumables ({0} lines)', DT_MLINES)],
    ['erp', 'ERP: plans, buys, stocks and costs the parts'],
    ['mes', 'MES: work instructions and stamps on the shop floor'],
    ['asb', 'As-built record: every serial number, per aircraft'],
    ['b1', ''],
    ['h2', '# An engineering change'],
    ['eco', f('Latch D320 rev B → rev C · from MSN {0}', DT_EFF)],
    ['ret', f('MSN {0}–{1} already built: {2} retrofits', DT_MSN0, DT_EFF - 1, DT_RETRO)],
    ['b2', ''],
    ['h3', '# Configuration management'],
    ['cm', 'As-designed = as-built = as-maintained'],
    ['jp', '# 構成管理 kōsei kanri · 設計変更 sekkei henkō']
  ]);
  var DT_FLOW = [['PLM', 'design data', 'purple'], ['eBOM', 'as designed', 'blue'], ['mBOM', 'as built', 'blue'], ['ERP', 'plan · buy', 'amber'],
    ['MES', 'shop floor', 'green'], ['As-built', 'per aircraft', 'red']];
  var DT_F = ids('aem-dt-f', 6), DT_W = ids('aem-dt-w', 5), DT_M = ids('aem-dt-m', DT_N), DT_C = ids('aem-dt-c', 3);
  var DT_ALL = DT_F.concat(DT_M, DT_C, ['aem-dt-tbl', 'aem-dt-mcap', 'aem-dt-side', 'aem-dt-moral']);
  var dtRow = function (r, cls) { return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><td>' + r[1] + '</td><td>' + r[0] + '</td><td class="n">' + r[2] + '</td></tr>'; };
  /* table: n = number of mBOM extra rows, hl = row index to highlight, rev = latch revision letter */
  var dtTable = function (n, hl, rev) {
    var rows = DT_EBOM.map(function (r, k) { return dtRow(k === 2 ? [r[0] + ' · rev ' + rev, r[1], r[2]] : r, k === hl ? 'aes-hl' : ''); }).join('') +
      DT_MADD.slice(0, n).map(function (r) { return dtRow(r, 'aem-add'); }).join('');
    return '<table><tr><th>P/N</th><th>Item</th><th class="n">Qty</th></tr>' + rows + '</table>';
  };
  var DT_FX = function (k) { return 20 + k * 128; };
  var DT_FLOWALL = DT_F.join(' ');
  S.push({
    level: 'mid', id: 'aero-digital-thread', title: 'From Design to As-Built: PLM, BOMs and Configuration', pillar: 'Processes', file: 'digital-thread.md',
    tag: 'One chain of systems carries a part from the <b>3D model</b> to the <b>serial number</b> fitted on each aircraft.',
    code: dt.code,
    html: svg(DT_W.map(function (w, k) { var x = DT_FX(k) + 116; return wire(w, 'M ' + x + ' 56 L ' + (x + 10) + ' 56', {}); }).join('')) +
      DT_FLOW.map(function (r, k) { return box('aem-dt-f' + k, DT_FX(k), 24, 116, 64, r[0], r[1], r[2]); }).join('') +
      I('aem-dt-tbl', 20, 104, '', { w: 360, cls: 'aes-tbl hidden' }) +
      I('aem-dt-mcap', 20, 288, f('Aircraft in work · MSN {0}–{1}', DT_MSN0, DT_MSN0 + DT_N - 1), { w: 360, cls: 'aes-cap hidden' }) +
      DT_M.map(function (m, k) { return I(m, 20 + k * 36, 310, String(DT_MSN0 + k), { w: 32, cls: 'aes-tag gray hidden' }); }).join('') +
      [['As-designed', 'purple'], ['As-built', 'green'], ['As-maintained', 'amber']].map(function (r, k) {
        return I('aem-dt-c' + k, 20 + k * 140, 354, r[0], { w: 130, cls: 'aes-tag ' + r[1] + ' hidden' });
      }).join('') +
      side('aem-dt-side', 400, 110, 380) +
      moral('aem-dt-moral', 0, 404, 800, 'Every aircraft must match its approved design, part by part, for its whole life'),
    steps: [
      { line: dt.at('h1', 'plm'), say: 'It starts in <b>PLM</b> (product lifecycle management): engineers create 3D models, and every part gets a number and a revision.', run: function (a) {
        a.text('aem-dt-side', hd('PLM') + li('The single home of the <b>approved design</b>: models, drawings, part numbers.') +
          li('A part number plus its <b>revision letter</b> says exactly which version is meant.'));
        paint(a, DT_ALL, 'aem-dt-f0 aem-dt-side');
        wires(a, DT_W, '');
        mark(a, DT_F, [], 'aes-on');
      }, wait: 3800 },
      { line: dt.at('ebom'), say: f('The <b>eBOM</b> (engineering bill of materials) lists the product as designed. Our door has {0} lines.', DT_EBOM.length), run: function (a) {
        a.text('aem-dt-tbl', dtTable(0, -1, 'B'));
        a.text('aem-dt-side', hd('eBOM') + li('A tree of assemblies and parts, in the way engineers think about the product.'));
        paint(a, DT_ALL, 'aem-dt-f0 aem-dt-f1 aem-dt-tbl aem-dt-side');
        wires(a, DT_W, 'aem-dt-w0');
        mark(a, DT_F, ['aem-dt-f1'], 'aes-on');
      }, wait: 3800 },
      { line: dt.at('mbom'), say: f('The <b>mBOM</b> (manufacturing BOM) arranges it by how it is built, and adds kits and consumables: now {0} lines.', DT_MLINES), run: function (a) {
        a.text('aem-dt-tbl', dtTable(2, -1, 'B'));
        a.text('aem-dt-side', hd('mBOM') + li('Grouped by <b>assembly station</b> and order of work.') +
          li('Adds what the factory needs but the design does not show: fastener kits, sealant.'));
        paint(a, DT_ALL, 'aem-dt-f0 aem-dt-f1 aem-dt-f2 aem-dt-tbl aem-dt-side');
        wires(a, DT_W, 'aem-dt-w0 aem-dt-w1');
        mark(a, DT_F, ['aem-dt-f2'], 'aes-on');
        a.flash('aem-dt-tbl');
      }, wait: 4000 },
      { line: dt.at('erp'), say: 'The <b>ERP</b> system uses the mBOM to plan production, order parts from suppliers, hold stock and track cost.', run: function (a) {
        a.text('aem-dt-tbl', dtTable(2, -1, 'B'));
        a.text('aem-dt-side', hd('ERP') + li('Purchase orders, stock levels and the cost of each aircraft.') +
          li('Long lead-time parts are ordered months or years ahead.'));
        paint(a, DT_ALL, 'aem-dt-f0 aem-dt-f1 aem-dt-f2 aem-dt-f3 aem-dt-tbl aem-dt-side');
        wires(a, DT_W, 'aem-dt-w0 aem-dt-w1 aem-dt-w2');
        mark(a, DT_F, ['aem-dt-f3'], 'aes-on');
      }, wait: 3800 },
      { line: dt.at('mes'), say: 'On the shop floor the <b>MES</b> (manufacturing execution system) shows each work step, and the mechanic and inspector stamp it as done.', run: function (a) {
        a.text('aem-dt-tbl', dtTable(2, -1, 'B'));
        a.text('aem-dt-side', hd('MES') + li('No step can be skipped: open steps block the aircraft from moving on.') +
          li('Torque values and inspection results are recorded as data.'));
        paint(a, DT_ALL, 'aem-dt-f0 aem-dt-f1 aem-dt-f2 aem-dt-f3 aem-dt-f4 aem-dt-tbl aem-dt-side');
        wires(a, DT_W, 'aem-dt-w0 aem-dt-w1 aem-dt-w2 aem-dt-w3');
        mark(a, DT_F, ['aem-dt-f4'], 'aes-on');
      }, wait: 3800 },
      { line: dt.at('asb'), say: 'The result is the <b>as-built record</b>: which serial-numbered part, at which revision, went into which aircraft (its MSN).', run: function (a) {
        a.text('aem-dt-tbl', dtTable(2, -1, 'B'));
        a.text('aem-dt-side', hd('As-built record') + li('MSN = manufacturer serial number of the aircraft.') +
          li('It goes to the airline with the aircraft and is kept for its <b>whole life</b>.'));
        paint(a, DT_ALL, DT_FLOWALL + ' aem-dt-tbl aem-dt-mcap ' + DT_M.join(' ') + ' aem-dt-side');
        wires(a, DT_W, DT_W.join(' '));
        mark(a, DT_F, ['aem-dt-f5'], 'aes-on');
        tone(a, DT_M, 'gray');
      }, wait: 4000 },
      { line: dt.at('h2', 'eco'), say: f('Now an <b>engineering change</b>: the latch moves from rev B to rev C, effective from <b>MSN {0}</b>.', DT_EFF), run: function (a) {
        a.text('aem-dt-tbl', dtTable(2, 2, 'C'));
        a.text('aem-dt-side', hd('Engineering change') + li('The change starts in PLM and must flow through <b>every</b> system to the right.') +
          li('<b>Effectivity</b> says from which aircraft the change applies.'));
        paint(a, DT_ALL, DT_FLOWALL + ' aem-dt-tbl aem-dt-mcap ' + DT_M.join(' ') + ' aem-dt-side');
        wires(a, DT_W, DT_W.join(' '));
        mark(a, DT_F, DT_F, 'aes-on');
        DT_M.forEach(function (m, k) { tone(a, m, DT_MSN0 + k >= DT_EFF ? 'green' : 'gray'); });
        a.send('aem-dt-f0', 'aem-dt-f5', 'rev C');
      }, wait: 4000 },
      { line: dt.at('ret'), say: f('MSN {0} to {1} are already built with rev B, so they need <b>{2} retrofits</b>. The other {3} get rev C on the line.', DT_MSN0, DT_EFF - 1, DT_RETRO, DT_NEW), run: function (a) {
        a.text('aem-dt-tbl', dtTable(2, 2, 'C'));
        a.text('aem-dt-side', hd(f('{0} retrofits', DT_RETRO)) + li(f('{0} − {1} = {2} aircraft built before the change', DT_EFF, DT_MSN0, DT_RETRO)) +
          li('Each retrofit is extra work, and must be recorded in that aircraft\'s records.'));
        paint(a, DT_ALL, DT_FLOWALL + ' aem-dt-tbl aem-dt-mcap ' + DT_M.join(' ') + ' aem-dt-side');
        wires(a, DT_W, DT_W.join(' '));
        mark(a, DT_F, [], 'aes-on');
        DT_M.forEach(function (m, k) { tone(a, m, DT_MSN0 + k >= DT_EFF ? 'green' : 'red'); });
      }, wait: 4000 },
      { line: dt.at('h3', 'cm', 'jp'), say: 'This is <b>configuration management</b>: as-designed, as-built and as-maintained must always match. In Japanese, 構成管理.', run: function (a) {
        a.text('aem-dt-tbl', dtTable(2, 2, 'C'));
        a.text('aem-dt-side', hd('Configuration management') + li(jp('構成管理', 'kōsei kanri', 'configuration management')) +
          li(jp('設計変更', 'sekkei henkō', 'engineering change')) + li('Later, the airline\'s maintenance system keeps the <b>as-maintained</b> view.'));
        paint(a, DT_ALL, DT_FLOWALL + ' aem-dt-tbl aem-dt-mcap ' + DT_M.join(' ') + ' ' + DT_C.join(' ') + ' aem-dt-side aem-dt-moral');
        wires(a, DT_W, DT_W.join(' '));
        mark(a, DT_F, [], 'aes-on');
        DT_M.forEach(function (m, k) { tone(a, m, DT_MSN0 + k >= DT_EFF ? 'green' : 'red'); });
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. The final assembly line ======================= */
  var FL_DAYS = 20, FL_RATE = 10, FL_ST = 5;
  var FL_TAKT = FL_DAYS / FL_RATE, FL_FLOW = FL_ST * FL_TAKT;
  var FL_DEL = 500, FL_LATE = 40, FL_OTD = Math.round(100 * (FL_DEL - FL_LATE) / FL_DEL);
  var FL_JOBS = 120, FL_TRAV = 3, FL_TPCT = (100 * FL_TRAV / FL_JOBS).toFixed(1);
  var FL_OUT = 10, FL_REW = 1, FL_FPY = Math.round(100 * (FL_OUT - FL_REW) / FL_OUT);
  if (FL_TAKT !== 2 || FL_FLOW !== 10 || FL_OTD !== 92 || FL_TPCT !== '2.5' || FL_FPY !== 90) throw new Error('aero-assembly-line: data');
  var fl = notes('aero-assembly-line', [
    ['h1', '# Final assembly line (fictional)'],
    ['st', f('{0} stations · the aircraft moves one station per takt', FL_ST)],
    ['rate', f('Rate: {0} aircraft in {1} working days', FL_RATE, FL_DAYS)],
    ['takt', f('Takt = {0} ÷ {1} = {2} days per station', FL_DAYS, FL_RATE, FL_TAKT)],
    ['flow', f('Flow time = {0} × {1} = {2} days on the line', FL_ST, FL_TAKT, FL_FLOW)],
    ['b1', ''],
    ['h2', '# Parts and problems'],
    ['otd', f('Supplier on-time delivery: {0} of {1} = {2}%', FL_DEL - FL_LATE, FL_DEL, FL_OTD)],
    ['trav', f('Travelled work: {0} of {1} jobs = {2}%', FL_TRAV, FL_JOBS, FL_TPCT)],
    ['fpy', f('First-pass yield: {0} of {1} = {2}%', FL_OUT - FL_REW, FL_OUT, FL_FPY)],
    ['b2', ''],
    ['jp', '# 組立ライン kumitate rain · 欠品 keppin']
  ]);
  var FL_SX = function (k) { return 20 + k * 154; };
  var FL_S = ids('aem-fl-s', FL_ST), FL_A = ids('aem-fl-a', 4), FL_K = ids('aem-fl-k', 4);
  var FL_ALL = FL_S.concat(FL_A, FL_K, ['aem-fl-sup', 'aem-fl-alert', 'aem-fl-trav', 'aem-fl-note', 'aem-fl-moral']);
  /* aircraft positions (station index, or -1 = not yet on the line) for each "shift" of the line */
  var FL_POS = [[0, -1, -1, -1], [1, 0, -1, -1], [2, 1, 0, -1], [3, 2, 1, 0], [4, 3, 2, 1]];
  var flPlace = function (a, p) {
    FL_A.forEach(function (id, k) {
      var s = FL_POS[p][k];
      a.move(id, s < 0 ? FL_SX(0) + 34 : FL_SX(s) + 34, s < 0 ? -60 : 104);
    });
    var on = FL_A.filter(function (id, k) { return FL_POS[p][k] >= 0; });
    return on.join(' ');
  };
  var FL_KPI = [['Rate', FL_RATE + '/month', 'aircraft delivered', 'blue'], ['Takt', FL_TAKT + ' days', 'per station', 'purple'],
    ['Supplier OTD', FL_OTD + '%', 'on time, in full', 'amber'], ['First-pass yield', FL_FPY + '%', 'no rework at the end', 'green']];
  var flKpi = function (k) { var r = FL_KPI[k]; return '<small>' + r[0] + '</small><b>' + r[1] + '</b><i>' + r[2] + '</i>'; };
  var FL_BASE = FL_S.join(' ') + ' aem-fl-note';
  S.push({
    level: 'mid', id: 'aero-assembly-line', title: 'The Final Assembly Line and Its KPIs', pillar: 'Operations', file: 'assembly-line.md',
    tag: 'A pulse line moves each aircraft one station per <b>takt</b>; late parts and rework show up straight away in the KPIs.',
    code: fl.code,
    html:
      ['Join fuselage', 'Wings & gear', 'Systems', 'Cabin', 'Test & paint'].map(function (n, k) {
        return box('aem-fl-s' + k, FL_SX(k), 40, 146, 104, n, f('station {0}', k + 1), 'gray');
      }).join('') +
      FL_A.map(function (id, k) { return I(id, FL_SX(0) + 34, -60, 'MSN ' + (201 + k), { w: 78, cls: 'aes-tag blue hidden' }); }).join('') +
      I('aem-fl-sup', FL_SX(1), 160, 'Supplier parts arrive at each station', { w: 300, cls: 'aes-tag amber hidden' }) +
      I('aem-fl-alert', FL_SX(1) + 4, 4, 'Missing part!', { w: 138, h: 30, cls: 'aes-alert hidden' }) +
      I('aem-fl-trav', FL_SX(2), 160, 'Job travels to a later station', { w: 300, cls: 'aes-tag red hidden' }) +
      I('aem-fl-note', 20, 200, '', { w: 760, cls: 'card gray aes-side hidden' }) +
      FL_K.map(function (id, k) { return I(id, 20 + k * 192, 300, flKpi(k), { w: 180, cls: 'aes-kpi ' + FL_KPI[k][3] + ' hidden' }); }).join('') +
      moral('aem-fl-moral', 0, 404, 800, 'Keep the beat: parts on time, work in its station, right first time'),
    steps: [
      { line: fl.at('h1', 'st'), say: f('The <b>final assembly line</b> has {0} stations. Each aircraft moves one station at a time, all together.', FL_ST), run: function (a) {
        a.text('aem-fl-note', li('This kind of line is often called a <b>pulse line</b>: all aircraft move at the same moment.'));
        paint(a, FL_ALL, FL_BASE + ' ' + flPlace(a, 0));
      }, wait: 3600 },
      { line: fl.at('rate', 'takt'), say: f('To deliver <b>{0} a month</b> in {1} working days, the line must move every <b>{2} days</b>. That beat is the <b>takt</b> time.', FL_RATE, FL_DAYS, FL_TAKT), run: function (a) {
        a.text('aem-fl-note', li(f('Takt = available time ÷ demand = {0} ÷ {1} = {2} days.', FL_DAYS, FL_RATE, FL_TAKT)) +
          li('Every station must finish its work within one takt.'));
        paint(a, FL_ALL, FL_BASE + ' aem-fl-k0 aem-fl-k1 ' + flPlace(a, 1));
      }, wait: 4000 },
      { line: fl.at('flow'), say: f('Each aircraft spends {0} × {1} = <b>{2} days</b> on the line, while a new one enters every takt.', FL_ST, FL_TAKT, FL_FLOW), run: function (a) {
        a.text('aem-fl-note', li('So the line always holds several aircraft at different stages: <b>work in progress</b> worth a lot of money.'));
        paint(a, FL_ALL, FL_BASE + ' aem-fl-k0 aem-fl-k1 ' + flPlace(a, 3));
      }, wait: 3800 },
      { line: fl.at('h2', 'otd'), say: f('Thousands of parts must arrive in time. This month {0} of {1} deliveries came on time: <b>{2}% OTD</b>.', FL_DEL - FL_LATE, FL_DEL, FL_OTD), run: function (a) {
        a.text('aem-fl-note', li('OTD = on-time delivery. Most lines want it well above 95%, because each late part hurts.') +
          li(f('{0} late deliveries are {0} chances to stop a station.', FL_LATE)));
        paint(a, FL_ALL, FL_BASE + ' aem-fl-k0 aem-fl-k1 aem-fl-k2 aem-fl-sup ' + flPlace(a, 3));
      }, wait: 4000 },
      { line: fl.at('otd'), say: 'At station 2 a bracket is missing. The line cannot wait, because the other aircraft must keep moving.', run: function (a) {
        a.text('aem-fl-note', li('Holding one station would hold the <b>whole line</b> and every aircraft on it.'));
        paint(a, FL_ALL, FL_BASE + ' aem-fl-k0 aem-fl-k1 aem-fl-k2 aem-fl-alert ' + flPlace(a, 3));
        mark(a, FL_S, ['aem-fl-s1'], 'aes-on');
        tone(a, 'aem-fl-s1', 'red');
        a.flash('aem-fl-alert');
      }, wait: 3800 },
      { line: fl.at('trav'), say: f('So the job <b>travels</b>: the aircraft moves on and the work is done later. This month {0} of {1} jobs travelled.', FL_TRAV, FL_JOBS), run: function (a) {
        a.text('aem-fl-note', li('Travelled work is slower and riskier: other parts are now in the way, and other teams work around it.') +
          li(f('Travelled work = {0} ÷ {1} = {2}% of jobs.', FL_TRAV, FL_JOBS, FL_TPCT)));
        paint(a, FL_ALL, FL_BASE + ' aem-fl-k0 aem-fl-k1 aem-fl-k2 aem-fl-trav ' + flPlace(a, 4));
        mark(a, FL_S, ['aem-fl-s2'], 'aes-on');
        tone(a, 'aem-fl-s1', 'gray');
        tone(a, 'aem-fl-s2', 'amber');
      }, wait: 4000 },
      { line: fl.at('fpy'), say: f('At the end, {0} of {1} aircraft passed final checks with no rework: <b>{2}% first-pass yield</b>.', FL_OUT - FL_REW, FL_OUT, FL_FPY), run: function (a) {
        a.text('aem-fl-note', li('First-pass yield shows quality built in at each station, not fixed at the end.'));
        paint(a, FL_ALL, FL_BASE + ' ' + FL_K.join(' ') + ' ' + flPlace(a, 4));
        mark(a, FL_S, ['aem-fl-s4'], 'aes-on');
        tone(a, 'aem-fl-s1 aem-fl-s2', 'gray');
        tone(a, 'aem-fl-s4', 'green');
      }, wait: 3800 },
      { line: fl.at('h1', 'otd', 'trav', 'fpy'), say: 'Read the KPIs together: low OTD causes travelled work, travelled work causes rework, and rework puts the <b>rate</b> at risk.', run: function (a) {
        a.text('aem-fl-note', li('Teams meet at the line every day to review these numbers and the top problems.') +
          li('Fix the cause upstream (the supplier, the design, the work instruction), not just the symptom.'));
        paint(a, FL_ALL, FL_BASE + ' ' + FL_K.join(' ') + ' ' + flPlace(a, 4));
        mark(a, FL_S, [], 'aes-on');
        tone(a, FL_S, 'gray');
        mark(a, FL_K, [], 'aes-on');
      }, wait: 4000 },
      { line: fl.at('jp'), say: 'The takeaway: a line has a <b>beat</b>. KPIs tell you early when parts, work or quality are falling behind it.', run: function (a) {
        a.text('aem-fl-note', li(jp('組立ライン', 'kumitate rain', 'assembly line')) + li(jp('欠品', 'keppin', 'missing part, shortage')));
        paint(a, FL_ALL, FL_BASE + ' ' + FL_K.join(' ') + ' aem-fl-moral ' + flPlace(a, 4));
        mark(a, FL_S, [], 'aes-on');
        tone(a, FL_S, 'gray');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. MRO systems and a sample architecture ======================= */
  var MS_FLT = 3000, MS_DEL = 24, MS_DR = (100 * (MS_FLT - MS_DEL) / MS_FLT).toFixed(1);
  var MS_TPLAN = 20, MS_TACT = 23, MS_TOVER = MS_TACT - MS_TPLAN;
  var MS_AOG = [6, 14, 4], MS_AOGT = sum(MS_AOG);
  if (MS_DR !== '99.2' || MS_TOVER !== 3 || MS_AOGT !== 24) throw new Error('aero-mro-systems: data');
  var ms = notes('aero-mro-systems', [
    ['h1', '# An airline MRO: systems (sample architecture)'],
    ['ahm', 'Aircraft health monitoring: faults and sensor data from the air'],
    ['me', 'M&E system: maintenance programme, due tasks, records'],
    ['pln', 'Planning: packages tasks into checks and hangar slots'],
    ['erp', 'ERP / parts: stock, serial numbers, release certificates'],
    ['mob', 'Mechanic tablet: electronic task cards and sign-off'],
    ['rec', 'Technical records: the legal history of each aircraft'],
    ['ana', 'Analytics: reliability trends across the fleet'],
    ['b1', ''],
    ['h2', '# KPIs this month (fictional)'],
    ['dr', f('Dispatch reliability: ({0} − {1}) ÷ {0} = {2}%', num(MS_FLT), MS_DEL, MS_DR)],
    ['tat', f('C-check TAT: {0} days vs {1} planned (+{2})', MS_TACT, MS_TPLAN, MS_TOVER)],
    ['aog', f('AOG hours: {0} + {1} + {2} = {3}', MS_AOG[0], MS_AOG[1], MS_AOG[2], MS_AOGT)],
    ['b2', ''],
    ['jp', '# 整備記録 seibi kiroku · maintenance records']
  ]);
  /* boxes: [id suffix, x, y, title, sub, tone] */
  var MS_BX = [['ac', 20, 20, 'Aircraft', 'sensors · fault messages', 'blue'], ['ahm', 210, 20, 'Health monitoring', 'alerts in real time', 'purple'],
    ['ana', 400, 20, 'Analytics', 'fleet reliability', 'purple'], ['pln', 20, 130, 'Planning', 'checks · hangar slots', 'amber'],
    ['me', 210, 130, 'M&E system', 'programme · due tasks', 'green'], ['erp', 400, 130, 'ERP / parts', 'stock · certificates', 'amber'],
    ['mob', 20, 240, 'Mechanic tablet', 'e-task card · sign-off', 'blue'], ['rec', 210, 240, 'Technical records', 'legal history', 'red'],
    ['aud', 400, 240, 'Authority audit', 'checks the records', 'gray']];
  var MS_B = MS_BX.map(function (r) { return 'aem-ms-' + r[0]; });
  /* wires: [id, path] */
  var MS_WR = [['ac', 'M 190 52 L 208 52'], ['ahm', 'M 295 86 L 295 128'], ['pln', 'M 208 162 L 192 162'], ['erp', 'M 382 162 L 398 162'],
    ['mob', 'M 105 238 L 105 196'], ['rec', 'M 295 238 L 295 196'], ['aud', 'M 398 272 L 382 272'], ['ana', 'M 372 128 L 410 88']];
  var MS_W = MS_WR.map(function (r) { return 'aem-ms-w' + r[0]; });
  var MS_K = ids('aem-ms-k', 3);
  var MS_KPI = [['Dispatch reliability', MS_DR + '%', f('{0} delays in {1} flights', MS_DEL, num(MS_FLT)), 'green'],
    ['C-check TAT', f('+{0} days', MS_TOVER), f('{0} vs {1} planned', MS_TACT, MS_TPLAN), 'amber'], ['AOG hours', String(MS_AOGT), f('{0} events', MS_AOG.length), 'red']];
  var msKpi = function (k) { var r = MS_KPI[k]; return '<small>' + r[0] + '</small><b>' + r[1] + '</b><i>' + r[2] + '</i>'; };
  var MS_ALL = MS_B.concat(MS_K, ['aem-ms-side', 'aem-ms-moral']);
  var msB = function (n) { return MS_B.filter(function (b) { return n.split(' ').indexOf(b.replace('aem-ms-', '')) >= 0; }).join(' '); };
  var msW = function (n) { return n.split(' ').filter(Boolean).map(function (k) { return 'aem-ms-w' + k; }).join(' '); };
  var MS_FULL = 'ac ahm ana pln me erp mob rec aud';
  S.push({
    level: 'mid', id: 'aero-mro-systems', title: 'MRO Systems, Data and a Sample Architecture', pillar: 'Systems', file: 'mro-systems.md',
    tag: 'At the centre of an airline\'s maintenance IT sits the <b>M&amp;E system</b>; every other system feeds it or reads from it.',
    code: ms.code,
    html: svg(MS_WR.map(function (r) { return wire('aem-ms-w' + r[0], r[1], {}); }).join('')) +
      MS_BX.map(function (r) { return box('aem-ms-' + r[0], r[1], r[2], 170, 64, r[3], r[4], r[5]); }).join('') +
      MS_K.map(function (id, k) { return I(id, 20 + k * 190, 322, msKpi(k), { w: 170, cls: 'aes-kpi ' + MS_KPI[k][3] + ' hidden' }); }).join('') +
      side('aem-ms-side', 590, 20, 194) +
      moral('aem-ms-moral', 0, 404, 800, 'If it is not in the records, it was not done'),
    steps: [
      { line: ms.at('h1', 'ahm'), say: 'In flight, the <b>aircraft</b> sends fault messages and sensor data to the ground, so <b>health monitoring</b> can warn engineers early.', run: function (a) {
        a.text('aem-ms-side', hd('Health monitoring') + li('Engineers can prepare parts and people <b>before</b> the aircraft lands.'));
        paint(a, MS_ALL, msB('ac ahm') + ' aem-ms-side');
        wires(a, MS_W, msW('ac'));
        mark(a, MS_B, ['aem-ms-ahm'], 'aes-on');
        a.send('aem-ms-ac', 'aem-ms-ahm', 'fault');
      }, wait: 3800 },
      { line: ms.at('me'), say: 'The <b>M&amp;E system</b> (maintenance and engineering) holds the maintenance programme and knows which tasks fall due, by hours, cycles or days.', run: function (a) {
        a.text('aem-ms-side', hd('M&E system') + li('Tracks every aircraft, engine and life-limited part.') + li('The heart of the whole architecture.'));
        paint(a, MS_ALL, msB('ac ahm me') + ' aem-ms-side');
        wires(a, MS_W, msW('ac ahm'));
        mark(a, MS_B, ['aem-ms-me'], 'aes-on');
      }, wait: 3800 },
      { line: ms.at('pln'), say: '<b>Planning</b> groups due tasks into work packages: a night check, or a heavy check in a hangar slot.', run: function (a) {
        a.text('aem-ms-side', hd('Planning') + li('Balances due dates, hangar space, people and the flight schedule.'));
        paint(a, MS_ALL, msB('ac ahm me pln') + ' aem-ms-side');
        wires(a, MS_W, msW('ac ahm pln'));
        mark(a, MS_B, ['aem-ms-pln'], 'aes-on');
      }, wait: 3600 },
      { line: ms.at('erp'), say: '<b>ERP / parts</b> reserves the parts. Each part comes with a <b>release certificate</b> that proves it is airworthy.', run: function (a) {
        a.text('aem-ms-side', hd('Parts') + li('Serial numbers and certificates are tracked for every part fitted.') +
          li('No certificate, no fitting.'));
        paint(a, MS_ALL, msB('ac ahm me pln erp') + ' aem-ms-side');
        wires(a, MS_W, msW('ac ahm pln erp'));
        mark(a, MS_B, ['aem-ms-erp'], 'aes-on');
      }, wait: 3800 },
      { line: ms.at('mob'), say: 'Mechanics work from <b>electronic task cards</b> on a tablet, and sign each step when it is done.', run: function (a) {
        a.text('aem-ms-side', hd('Mechanic tablet') + li('Steps, drawings and warnings on screen; signatures are logged with time and person.'));
        paint(a, MS_ALL, msB('ac ahm me pln erp mob') + ' aem-ms-side');
        wires(a, MS_W, msW('ac ahm pln erp mob'));
        mark(a, MS_B, ['aem-ms-mob'], 'aes-on');
      }, wait: 3600 },
      { line: ms.at('rec'), say: 'Every sign-off lands in the <b>technical records</b>, the legal history of the aircraft. The authority can audit them at any time.', run: function (a) {
        a.text('aem-ms-side', hd('Technical records') + li('Records must be complete, readable and kept for years.') +
          li('They also decide an aircraft\'s value when it is sold or returned from lease.'));
        paint(a, MS_ALL, msB('ac ahm me pln erp mob rec aud') + ' aem-ms-side');
        wires(a, MS_W, msW('ac ahm pln erp mob rec aud'));
        mark(a, MS_B, ['aem-ms-rec'], 'aes-on');
      }, wait: 4000 },
      { line: ms.at('ana'), say: '<b>Analytics</b> collects data from across the fleet to find parts that fail too often and tasks that could be changed.', run: function (a) {
        a.text('aem-ms-side', hd('Analytics') + li('Reliability reports feed back into the <b>maintenance programme</b>.'));
        paint(a, MS_ALL, msB(MS_FULL) + ' aem-ms-side');
        wires(a, MS_W, MS_W.join(' '));
        mark(a, MS_B, ['aem-ms-ana'], 'aes-on');
      }, wait: 3600 },
      { line: ms.at('h2', 'dr', 'tat', 'aog'), say: f('Three KPIs this month: dispatch reliability <b>{0}%</b>, a C-check {1} days late, and <b>{2} AOG hours</b> (aircraft on ground).', MS_DR, MS_TOVER, MS_AOGT), run: function (a) {
        a.text('aem-ms-side', hd('KPIs') + li('Dispatch reliability: flights that leave without a technical delay.') +
          li('TAT: turnaround time of a check. AOG: an aircraft that cannot fly.'));
        paint(a, MS_ALL, msB(MS_FULL) + ' ' + MS_K.join(' ') + ' aem-ms-side');
        wires(a, MS_W, MS_W.join(' '));
        mark(a, MS_B, [], 'aes-on');
      }, wait: 4200 },
      { line: ms.at('jp'), say: 'The takeaway: the M&amp;E system is the core, and the <b>records</b> it keeps are as important as the work itself.', run: function (a) {
        a.text('aem-ms-side', hd('In Japanese') + li(jp('整備記録', 'seibi kiroku', 'maintenance records')) + li(jp('定時出発率', 'teiji shuppatsu ritsu', 'on-time departure rate')));
        paint(a, MS_ALL, msB(MS_FULL) + ' ' + MS_K.join(' ') + ' aem-ms-side aem-ms-moral');
        wires(a, MS_W, MS_W.join(' '));
        mark(a, MS_B, ['aem-ms-me', 'aem-ms-rec'], 'aes-on');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'aero-digital-thread': {
      facts: [['PLM', 'Product lifecycle management: the system of record for the approved design.'],
        ['eBOM / mBOM', 'Engineering bill of materials (as designed) and manufacturing bill of materials (as built, by station).'],
        ['MES', 'Manufacturing execution system: digital work instructions and sign-offs on the shop floor.'],
        ['Effectivity', 'The aircraft serial numbers (MSNs) a design change applies to.'],
        ['Configuration management', 'Keeping the as-designed, as-built and as-maintained views in step.']],
      pitfalls: ['Changing a part in PLM without the change reaching ERP and MES: the line builds the old revision.',
        'Treating the mBOM as a copy of the eBOM: they are arranged differently on purpose.',
        'Forgetting retrofits for aircraft already built before the change.'],
      uses: ['Digital thread projects that link PLM, ERP and MES data.', 'Delivering complete as-built records with each aircraft.',
        'Impact analysis: which aircraft and stock a change touches.'],
      interview: [{ q: 'What is the difference between an eBOM and an mBOM?', a: 'The eBOM shows the product as engineers designed it. The mBOM shows how the factory builds it: grouped by station and order of work, with kits and consumables added.' },
        { q: 'What does effectivity mean?', a: 'The range of serial numbers a change applies to. Units before it keep the old configuration or need a retrofit.' }]
    },
    'aero-assembly-line': {
      facts: [['Takt time', 'Available working time divided by the number of units needed.'],
        ['Pulse line', 'A line where all aircraft move to the next station at the same moment.'],
        ['OTD', 'On-time delivery: the share of supplier deliveries that arrive on time (and in full).'],
        ['Travelled work', 'Work not finished at its planned station and done later down the line.'],
        ['First-pass yield', 'The share of units that pass inspection without rework.']],
      pitfalls: ['Raising the rate before supplier OTD can support it.',
        'Hiding travelled work instead of counting it: it is an early warning.',
        'Fixing the symptom at the line instead of the root cause upstream.'],
      uses: ['Daily line meetings around a KPI board.', 'Supplier scorecards that link OTD to the line\'s problems.',
        'Rate-readiness reviews before a ramp-up.'],
      interview: [{ q: 'How do you calculate takt time?', a: 'Available time divided by demand. For 10 aircraft in 20 working days the takt is 2 days per station.' },
        { q: 'Why is travelled work bad?', a: 'It is done out of sequence: access is worse, other work is disturbed, it takes longer and the risk of errors rises.' }]
    },
    'aero-mro-systems': {
      facts: [['M&E system', 'Maintenance and engineering system: programme, due tasks, records.'],
        ['Dispatch reliability', 'Share of departures without a technical delay (often counted over 15 minutes) or cancellation.'],
        ['TAT', 'Turnaround time: how long a check or repair takes.'],
        ['AOG', 'Aircraft on ground: it cannot fly until a fault is fixed.'],
        ['Release certificate', 'The document that shows a part is airworthy and may be fitted.']],
      pitfalls: ['Treating records as admin work: missing records can ground an aircraft or cut its value.',
        'Building analytics before the base data (parts, serials, tasks) is clean.',
        'Rolling out tablets without planning for weak Wi-Fi in hangars.'],
      uses: ['Replacing paper task cards with tablets.', 'Linking health monitoring to parts planning.', 'Fleet reliability programmes.'],
      interview: [{ q: 'What is dispatch reliability?', a: 'The share of scheduled departures that leave without a technical delay or cancellation, e.g. (3,000 − 24) ÷ 3,000 = 99.2%.' },
        { q: 'Why are technical records so important?', a: 'They are the legal proof of airworthiness, are checked by the authority, and decide the aircraft\'s value at sale or lease return.' }]
    }
  });
})();
