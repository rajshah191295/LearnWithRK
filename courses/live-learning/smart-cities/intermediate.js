/* Smart Cities track: Intermediate lessons (level 'mid').
 * The urban data platform (sample architecture), interoperability and data spaces, a smart waste use case with
 * route numbers, and measuring outcomes with a control area.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their lines by key with N.at('key').
 * Every step paints its full end state (paint/wires/mark), so a deep link or a jump lands on the same picture.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, cities, companies and figures are fictional examples; prices are example prices.
 * CSS: intermediate.css (ids smc2-); the shared kit (smc-) is in core.css. */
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
  var li = function (html, cls) { return '<div class="smc-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral smc-moral hidden' }); };
  var side = function (id) { return I(id, 508, 16, '', { w: 274, cls: 'card gray smc-side hidden' }); };
  var box = function (id, x, y, w, h, html, t) { return I(id, x, y, html, { w: w, h: h, cls: 'smc-box ' + (t || 'gray') + ' hidden' }); };
  var tag = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: 'smc-tag ' + (t || 'gray') + ' hidden' }); };
  var bt = function (b, s) { return '<b>' + b + '</b>' + (s ? '<small>' + s + '</small>' : ''); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('smart-cities ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var sideSet = function (a, id, title, lines) { a.text(id, hd(title) + lines.map(function (l) { return li(l); }).join('')); };

  var S = [];

  /* ======================= 5. The urban data platform ======================= */
  /* Aokawa (fictional): devices, a message every 15 minutes, bytes per message, share offline on a day */
  var DP = { dev: 1200, perDay: 96, bytes: 200, offPct: 4 };
  var DP_MSG = DP.dev * DP.perDay, DP_MB = DP_MSG * DP.bytes / 1e6, DP_GB = DP_MB * 365 / 1000, DP_OFF = DP.dev * DP.offPct / 100;
  if (DP_MSG !== 115200 || DP_MB !== 23.04 || DP_GB.toFixed(1) !== '8.4' || DP_OFF !== 48) throw new Error('sc-data-platform: data');
  var dp = notes('sc-data-platform', [
    ['h1', '# Urban data platform (都市OS)'],
    ['l1', 'Devices: river level, bins, lights, bus GPS, air'],
    ['l2', 'Networks: LPWA, mobile, fibre, via gateways'],
    ['l3', 'Data hub: ingest → store → catalog → APIs'],
    ['l4', 'Services: apps, dashboards, open data, other systems'],
    ['b1', ''],
    ['h2', '# Aokawa (fictional) · sizing'],
    ['s1', f('{0} devices × {1} messages a day = {2}', num(DP.dev), DP.perDay, num(DP_MSG))],
    ['s2', f('× {0} bytes ≈ {1} MB a day, {2} GB a year', DP.bytes, DP_MB.toFixed(0), DP_GB.toFixed(1))],
    ['b2', ''],
    ['h3', '# Inside the hub'],
    ['i1', 'Time series + asset register (what, where, who owns)'],
    ['i2', 'Catalog: open / shared / restricted'],
    ['i3', 'APIs with keys, quotas and logs'],
    ['b3', ''],
    ['h4', '# Run it'],
    ['o1', f('Device health: {0}% offline today = {1} devices', DP.offPct, DP_OFF)],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Build the hub once; every new service reuses it']
  ]);
  var DP_DEV = [['River level', 'blue'], ['Waste bins', 'green'], ['Streetlights', 'amber'], ['Bus GPS', 'purple'], ['Air quality', 'gray']];
  var DP_NET = [['LPWA', 'small, battery'], ['Mobile', 'GPS, video'], ['Fibre', 'fixed sites']];
  var DP_HUB = [['Ingest', 'check, convert'], ['Store', 'time series, assets'], ['Catalog & access', 'who may see what'], ['APIs', 'keys, quotas, logs']];
  var DP_SVC = [['Resident app', 'blue'], ['Ops dashboard', 'amber'], ['Open data', 'green'], ['Other systems', 'purple']];
  var DP_D = ids('smc2-dp-d', 5), DP_N = ids('smc2-dp-n', 3), DP_H = ids('smc2-dp-h', 4), DP_S = ids('smc2-dp-s', 4);
  var DP_W1 = ids('smc2-dp-wa', 5), DP_W2 = ids('smc2-dp-wb', 3), DP_W3 = ids('smc2-dp-wc', 4), DP_WH = ids('smc2-dp-wh', 3);
  var DP_WALL = DP_W1.concat(DP_W2, DP_W3, DP_WH);
  var DP_ALL = DP_D.concat(DP_N, DP_H, DP_S, ['smc2-dp-hub', 'smc2-dp-k', 'smc2-dp-tiers', 'smc2-dp-off', 'smc2-dp-side', 'smc2-dp-moral']);
  var DP_DY = function (k) { return 52 + k * 62; }, DP_NY = function (k) { return 80 + k * 96; }, DP_HY = function (k) { return 54 + k * 74; };
  var dpWires = '';
  DP_D.forEach(function (id, k) { var y = DP_DY(k) + 22, ny = DP_NY(k < 2 ? 0 : k < 4 ? (k === 3 ? 1 : 0) : 2) + 25; dpWires += wire('smc2-dp-wa' + k, 'M 112 ' + y + ' L 140 ' + ny, { cls: 'smc-thin' }); });
  DP_N.forEach(function (id, k) { dpWires += wire('smc2-dp-wb' + k, 'M 226 ' + (DP_NY(k) + 25) + ' L 252 ' + (DP_HY(0) + 26), { cls: 'smc-thin' }); });
  DP_H.slice(0, 3).forEach(function (id, k) { dpWires += wire('smc2-dp-wh' + k, 'M 320 ' + (DP_HY(k) + 52) + ' L 320 ' + (DP_HY(k + 1) - 2), {}); });
  DP_S.forEach(function (id, k) { dpWires += wire('smc2-dp-wc' + k, 'M 388 ' + (DP_HY(3) + 26) + ' L 408 ' + (DP_HY(k) + 26), { cls: 'smc-thin smc-blue' }); });
  var DP_BASE = DP_D.concat(DP_N).join(' ');
  S.push({
    level: 'mid', id: 'sc-data-platform', title: 'The Urban Data Platform', pillar: 'Systems', file: 'data-platform.md',
    tag: 'Sensors send data over networks into one <b>data hub</b>; every service reads it through <b>APIs</b>, not through its own wires.',
    code: dp.code,
    html: svg(dpWires) +
      DP_DEV.map(function (r, k) { return box('smc2-dp-d' + k, 10, DP_DY(k), 102, 44, '<b>' + r[0] + '</b>', r[1]); }).join('') +
      DP_NET.map(function (r, k) { return box('smc2-dp-n' + k, 140, DP_NY(k), 86, 50, bt(r[0], r[1]), 'blue'); }).join('') +
      I('smc2-dp-hub', 244, 26, '<span class="region-l">Data hub</span>', { w: 152, h: 330, cls: 'region hidden' }) +
      DP_HUB.map(function (r, k) { return box('smc2-dp-h' + k, 254, DP_HY(k), 132, 52, bt(r[0], r[1]), 'green'); }).join('') +
      DP_SVC.map(function (r, k) { return box('smc2-dp-s' + k, 408, DP_HY(k), 88, 52, '<b>' + r[0] + '</b>', r[1]); }).join('') +
      tag('smc2-dp-k', 10, 364, 486, f('{0} messages a day · about {1} MB a day', num(DP_MSG), DP_MB.toFixed(0)), 'green') +
      tag('smc2-dp-tiers', 10, 364, 486, 'Open: anyone · Shared: partners under contract · Restricted: named staff', 'purple') +
      tag('smc2-dp-off', 10, 364, 486, f('{0} of {1} devices silent today: send a repair ticket', DP_OFF, num(DP.dev)), 'red') +
      side('smc2-dp-side') +
      moral('smc2-dp-moral', 'Build the hub once; every new service reuses it'),
    steps: [
      { line: dp.at('h1', 'l1'), say: 'At the bottom are <b>devices</b>: river level gauges, bin fill sensors, streetlight controllers, bus GPS, air sensors.', run: function (a) {
        sideSet(a, 'smc2-dp-side', 'Devices', ['Each measures one thing and sends small messages.', 'Most run on batteries for years, so they send rarely.', 'Each needs an owner who fixes it.']);
        paint(a, DP_ALL, DP_D.join(' ') + ' smc2-dp-side'); wires(a, DP_WALL, '');
      }, wait: 3600 },
      { line: dp.at('l2'), say: 'Devices reach the city over <b>networks</b>: low-power wide-area (LPWA) for small battery sensors, mobile for GPS and video, fibre for fixed sites.', run: function (a) {
        sideSet(a, 'smc2-dp-side', 'Pick the network by the data', ['<b>LPWA</b>: tiny messages, years of battery, low fee.', '<b>Mobile (LTE/5G)</b>: more data, needs power.', '<b>Fibre</b>: cameras, signals, big sites.']);
        paint(a, DP_ALL, DP_BASE + ' smc2-dp-side'); wires(a, DP_WALL, DP_W1.join(' '));
      }, wait: 4000 },
      { line: dp.at('l3', 'h2', 's1', 's2'), say: f('Everything lands in one <b>data hub</b>. <b>Ingest</b> checks and converts {0} messages a day, only about {1} MB.', num(DP_MSG), DP_MB.toFixed(0)), run: function (a) {
        sideSet(a, 'smc2-dp-side', 'Ingest', ['Checks each message: known device? sensible value?', 'Converts vendor formats into one model.', 'Sensor data is small; video is the exception.']);
        paint(a, DP_ALL, DP_BASE + ' smc2-dp-hub smc2-dp-h0 smc2-dp-k smc2-dp-side'); wires(a, DP_WALL, DP_W1.concat(DP_W2).join(' '));
        a.send('smc2-dp-n0', 'smc2-dp-h0', 'msg');
      }, wait: 4000 },
      { line: dp.at('h3', 'i1'), say: '<b>Store</b> keeps time series (readings over time) and an <b>asset register</b>: what each device is, where it is, and who owns it.', run: function (a) {
        sideSet(a, 'smc2-dp-side', 'Store', ['Time series: value + time + device.', 'Asset register: location, owner, install date, battery.', 'A 3D city model (such as Japan\'s PLATEAU open data) can give the map.']);
        paint(a, DP_ALL, DP_BASE + ' smc2-dp-hub smc2-dp-h0 smc2-dp-h1 smc2-dp-side'); wires(a, DP_WALL, DP_W1.concat(DP_W2).join(' ') + ' smc2-dp-wh0');
      }, wait: 4000 },
      { line: dp.at('i2'), say: 'The <b>catalog</b> lists every dataset and its access level: open to anyone, shared with partners, or restricted.', run: function (a) {
        sideSet(a, 'smc2-dp-side', 'Catalog & access', ['People find data by searching the catalog.', 'Each dataset has an owner and an access level.', 'Personal data is never "open".']);
        paint(a, DP_ALL, DP_BASE + ' smc2-dp-hub smc2-dp-h0 smc2-dp-h1 smc2-dp-h2 smc2-dp-tiers smc2-dp-side');
        wires(a, DP_WALL, DP_W1.concat(DP_W2).join(' ') + ' smc2-dp-wh0 smc2-dp-wh1');
      }, wait: 4000 },
      { line: dp.at('i3', 'l4'), say: 'Services read data only through <b>APIs</b>: each app has a key, a quota and a log of what it read.', run: function (a) {
        sideSet(a, 'smc2-dp-side', 'APIs', ['One documented way in, for the city and partners.', 'Keys say who is calling; logs show what they took.', 'A new app needs no new wiring to devices.']);
        paint(a, DP_ALL, DP_BASE + ' smc2-dp-hub ' + DP_H.join(' ') + ' smc2-dp-s0 smc2-dp-s1 smc2-dp-side');
        wires(a, DP_WALL, DP_W1.concat(DP_W2, DP_WH).join(' ') + ' smc2-dp-wc0 smc2-dp-wc1');
        a.send('smc2-dp-h3', 'smc2-dp-s0', 'API');
      }, wait: 4000 },
      { line: dp.at('l4'), say: 'The same APIs feed <b>open data</b> for anyone and <b>other city systems</b>, such as road repairs and disaster management.', run: function (a) {
        sideSet(a, 'smc2-dp-side', 'One source, many uses', ['Open data lets local firms and students build services.', 'Other departments stop keeping their own copies.', 'This is why the hub is worth building.']);
        paint(a, DP_ALL, DP_BASE + ' smc2-dp-hub ' + DP_H.join(' ') + ' ' + DP_S.join(' ') + ' smc2-dp-side');
        wires(a, DP_WALL, DP_WALL.join(' '));
      }, wait: 3800 },
      { line: dp.at('h4', 'o1'), say: f('Running it is daily work: <b>{0}</b> of {1} devices went silent today. The platform raises repair tickets.', DP_OFF, num(DP.dev)), run: function (a) {
        sideSet(a, 'smc2-dp-side', 'Operations', ['Watch device health: battery, last message, odd values.', 'A dead sensor that nobody notices is worse than none.', 'Budget staff and spare devices every year.']);
        paint(a, DP_ALL, DP_BASE + ' smc2-dp-hub ' + DP_H.join(' ') + ' ' + DP_S.join(' ') + ' smc2-dp-off smc2-dp-side');
        wires(a, DP_WALL, DP_WALL.join(' '));
        tone(a, 'smc2-dp-d4', 'red'); a.flash('smc2-dp-d4 smc2-dp-off');
      }, wait: 4000 },
      { line: dp.at('h5', 't1'), say: 'Takeaway: build the hub once. Every new service then reuses the same data, security and APIs.', run: function (a) {
        sideSet(a, 'smc2-dp-side', 'The pattern', ['Devices → networks → hub → services.', 'One data model, one catalog, one API gateway.', 'Many vendors can plug in.']);
        paint(a, DP_ALL, DP_BASE + ' smc2-dp-hub ' + DP_H.join(' ') + ' ' + DP_S.join(' ') + ' smc2-dp-side smc2-dp-moral');
        wires(a, DP_WALL, DP_WALL.join(' '));
      }, wait: 4000 }
    ]
  });
  /* only the operations step paints the air sensor red */
  S[S.length - 1].steps.forEach(function (st, k) {
    if (k === 7) return;
    var run = st.run;
    st.run = function (a) { tone(a, 'smc2-dp-d4', 'gray'); run(a); };
  });

  /* ======================= 6. Data spaces and open APIs ======================= */
  var IO_SYS = [['Streetlights', 'vendor A'], ['Waste bins', 'vendor B'], ['Bus GPS', 'bus company'], ['River level', 'vendor C'], ['Parking', 'vendor D']];
  var IO_SVC = [['Resident app', 'blue'], ['Ops dashboard', 'amber'], ['Open data', 'green'], ['Disaster system', 'red']];
  var p2p = function (s, v) { return s * v; }, hub = function (s, v) { return s + v; };
  if (p2p(4, 3) !== 12 || hub(4, 3) !== 7 || p2p(5, 4) !== 20 || hub(5, 4) !== 9) throw new Error('sc-interop: data');
  var io = notes('sc-interop', [
    ['h1', '# Silos'],
    ['s1', 'Each vendor: own format, own API, own app'],
    ['s2', f('{0} systems × {1} services = {2} custom links', 4, 3, p2p(4, 3))],
    ['b1', ''],
    ['h2', '# A common data model + open API'],
    ['m1', 'One shape for each thing (parking spot, bin)'],
    ['m2', 'Open standard example: NGSI-LD (ETSI)'],
    ['m3', f('{0} + {1} = {2} adapters', 4, 3, hub(4, 3))],
    ['m4', f('Add one of each: {0} vs {1}', p2p(5, 4), hub(5, 4))],
    ['b2', ''],
    ['h3', '# Data spaces'],
    ['d1', 'Share across organisations; owner keeps control'],
    ['d2', 'Connector + catalog + usage policy'],
    ['d3', 'Policy: purpose, who, how long, no resale'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Standard models and open APIs beat custom links']
  ]);
  var IO_SY = function (k) { return 30 + k * 66; }, IO_VY = function (k) { return 50 + k * 80; };
  var IO_S = ids('smc2-io-s', 5), IO_V = ids('smc2-io-v', 4);
  var IO_P = [], IO_H = [], ioW = '';
  range(5).forEach(function (s) {
    range(4).forEach(function (v) {
      var id = 'smc2-io-p' + s + v;
      IO_P.push(id);
      ioW += wire(id, 'M 132 ' + (IO_SY(s) + 25) + ' L 354 ' + (IO_VY(v) + 25), { cls: 'smc-thin smc-red', marker: 'none' });
    });
    IO_H.push('smc2-io-hs' + s);
    ioW += wire('smc2-io-hs' + s, 'M 132 ' + (IO_SY(s) + 25) + ' L 196 ' + 190, { cls: 'smc-thin smc-green', marker: 'none' });
  });
  range(4).forEach(function (v) { IO_H.push('smc2-io-hv' + v); ioW += wire('smc2-io-hv' + v, 'M 300 190 L 354 ' + (IO_VY(v) + 25), { cls: 'smc-thin smc-green' }); });
  ioW += wire('smc2-io-dw0', 'M 148 120 L 340 120', { cls: 'smc-blue' }) + wire('smc2-io-dw1', 'M 340 150 L 148 150', { cls: 'smc-amber dashed', marker: 'none' });
  var IO_DW = ['smc2-io-dw0', 'smc2-io-dw1'];
  var IO_WALL = IO_P.concat(IO_H, IO_DW);
  var p2pIds = function (ns, nv) { return IO_P.filter(function (id) { var s = +id.charAt(9), v = +id.charAt(10); return s < ns && v < nv; }); };
  var hubIds = function (ns, nv) { return IO_H.filter(function (id) { var k = +id.charAt(10); return id.charAt(9) === 's' ? k < ns : k < nv; }); };
  if (p2pIds(4, 3).length !== 12 || hubIds(4, 3).length !== 7 || p2pIds(5, 4).length !== 20 || hubIds(5, 4).length !== 9) throw new Error('sc-interop: wires');
  var IO_ALL = IO_S.concat(IO_V, ['smc2-io-hub', 'smc2-io-cnt', 'smc2-io-fmt', 'smc2-io-oa', 'smc2-io-ob', 'smc2-io-ca', 'smc2-io-cb', 'smc2-io-pol', 'smc2-io-cat',
    'smc2-io-side', 'smc2-io-moral']);
  var ioSet = function (ns, nv) { return IO_S.slice(0, ns).concat(IO_V.slice(0, nv)).join(' '); };
  S.push({
    level: 'mid', id: 'sc-interop', title: 'Data Spaces and Open APIs', pillar: 'Systems', file: 'interop.md',
    tag: 'Custom links grow as <b>systems × services</b>; a common data model and open API grow as <b>systems + services</b>.',
    code: io.code,
    html: svg(ioW) +
      IO_SYS.map(function (r, k) { return box('smc2-io-s' + k, 10, IO_SY(k), 122, 50, bt(r[0], r[1]), 'gray'); }).join('') +
      IO_SVC.map(function (r, k) { return box('smc2-io-v' + k, 356, IO_VY(k), 136, 50, '<b>' + r[0] + '</b>', r[1]); }).join('') +
      box('smc2-io-hub', 198, 150, 102, 80, bt('Common model + open API', 'one shape per thing'), 'green') +
      tag('smc2-io-cnt', 140, 362, 220, '', 'red') +
      I('smc2-io-fmt', 140, 250, '<div class="smc-tbl"><table><tr><th>Vendor</th><th>Field for "bin full"</th></tr><tr><td>B</td><td>fill_pct: 82</td></tr>' +
        '<tr><td>E</td><td>level: "HIGH"</td></tr><tr><td>F</td><td>distance_mm: 140</td></tr></table></div>', { w: 210, cls: 'card gray hidden' }) +
      box('smc2-io-oa', 10, 90, 136, 90, bt('Bus company', 'owns live bus positions'), 'purple') +
      box('smc2-io-ob', 342, 90, 150, 90, bt('City', 'wants them for the resident app'), 'blue') +
      tag('smc2-io-ca', 10, 186, 136, 'Connector', 'green') +
      tag('smc2-io-cb', 342, 186, 150, 'Connector', 'green') +
      I('smc2-io-pol', 120, 236, hd('Usage policy') + '<div class="smc-li">Purpose: resident app only</div><div class="smc-li">No resale, no other use</div>' +
        '<div class="smc-li">Keep 30 days, then delete</div>', { w: 260, cls: 'card amber smc-card hidden' }) +
      tag('smc2-io-cat', 120, 30, 260, 'Catalog: what exists, on what terms', 'gray') +
      side('smc2-io-side') +
      moral('smc2-io-moral', 'Standard models and open APIs beat custom links'),
    steps: [
      { line: io.at('h1', 's1'), say: 'Aokawa bought four systems from four suppliers. Each has its <b>own format, API and app</b>: a silo.', run: function (a) {
        sideSet(a, 'smc2-io-side', 'Silos', ['Each vendor sells a complete stack: devices to app.', 'Staff log in to four dashboards.', 'Data cannot be combined.']);
        paint(a, IO_ALL, ioSet(4, 0) + ' smc2-io-side'); wires(a, IO_WALL, '');
      }, wait: 3600 },
      { line: io.at('s1'), say: 'Even "bin is full" is written three different ways. Every consumer must learn every format.', run: function (a) {
        sideSet(a, 'smc2-io-side', 'Same fact, three shapes', ['A percentage, a word, a distance in millimetres.', 'Each needs its own converter.', 'Units and meanings get mixed up.']);
        paint(a, IO_ALL, ioSet(4, 0) + ' smc2-io-fmt smc2-io-side'); wires(a, IO_WALL, '');
      }, wait: 3800 },
      { line: io.at('s2'), say: f('Three services need the data. Connecting each system to each service takes <b>{0}</b> custom links.', p2p(4, 3)), run: function (a) {
        a.text('smc2-io-cnt', f('{0} custom links', p2p(4, 3))); tone(a, 'smc2-io-cnt', 'red');
        sideSet(a, 'smc2-io-side', 'Point to point', ['Each link is built, tested and paid for.', 'Each breaks when either side changes.', 'Cost grows as systems × services.']);
        paint(a, IO_ALL, ioSet(4, 3) + ' smc2-io-cnt smc2-io-side'); wires(a, IO_WALL, p2pIds(4, 3).join(' '));
      }, wait: 3800 },
      { line: io.at('h2', 'm1', 'm2'), say: 'Instead, agree <b>one shape for each thing</b>: a common data model, served through one open API. NGSI-LD is one open standard for this.', run: function (a) {
        sideSet(a, 'smc2-io-side', 'Common data model', ['A bin has the same fields in every system.', 'Open standards: NGSI-LD (ETSI) and shared "smart data models".', 'Many Japanese city platforms follow this idea.']);
        paint(a, IO_ALL, ioSet(4, 3) + ' smc2-io-hub smc2-io-side'); wires(a, IO_WALL, '');
      }, wait: 4000 },
      { line: io.at('m3'), say: f('Each system needs one adapter in, each service one connection out: <b>{0}</b> instead of {1}.', hub(4, 3), p2p(4, 3)), run: function (a) {
        a.text('smc2-io-cnt', f('{0} adapters, not {1}', hub(4, 3), p2p(4, 3))); tone(a, 'smc2-io-cnt', 'green');
        sideSet(a, 'smc2-io-side', 'Hub and spoke', ['Cost grows as systems + services.', 'A vendor change touches one adapter.', 'Write the model and API into every tender.']);
        paint(a, IO_ALL, ioSet(4, 3) + ' smc2-io-hub smc2-io-cnt smc2-io-side'); wires(a, IO_WALL, hubIds(4, 3).join(' '));
      }, wait: 3800 },
      { line: io.at('m4'), say: f('Add one system and one service: custom links jump to <b>{0}</b>; the shared model needs only <b>{1}</b>.', p2p(5, 4), hub(5, 4)), run: function (a) {
        a.text('smc2-io-cnt', f('{0} adapters, not {1}', hub(5, 4), p2p(5, 4))); tone(a, 'smc2-io-cnt', 'green');
        sideSet(a, 'smc2-io-side', 'It gets better with growth', [f('Point to point: {0} × {1} = {2}', 5, 4, p2p(5, 4)), f('Shared model: {0} + {1} = {2}', 5, 4, hub(5, 4)), 'The gap widens with every new system.']);
        paint(a, IO_ALL, ioSet(5, 4) + ' smc2-io-hub smc2-io-cnt smc2-io-side'); wires(a, IO_WALL, hubIds(5, 4).join(' '));
        a.flash('smc2-io-s4 smc2-io-v3');
      }, wait: 4000 },
      { line: io.at('h3', 'd1'), say: 'Some data belongs to others. The bus company will share live positions, but wants to <b>keep control</b> of how they are used.', run: function (a) {
        sideSet(a, 'smc2-io-side', 'Data spaces', ['Data stays with its owner until a request is approved.', 'Sharing follows rules both sides agreed.', 'Useful for companies that fear losing their data.']);
        paint(a, IO_ALL, 'smc2-io-oa smc2-io-ob smc2-io-side'); wires(a, IO_WALL, '');
      }, wait: 3800 },
      { line: io.at('d2', 'd3'), say: 'Each side runs a <b>connector</b>. A catalog says what exists; a <b>usage policy</b> travels with the data: purpose, period, no resale.', run: function (a) {
        sideSet(a, 'smc2-io-side', 'How it works', ['The city finds the dataset in the catalog.', 'Connectors exchange data only under the policy.', 'Every exchange is logged for both sides.']);
        paint(a, IO_ALL, 'smc2-io-oa smc2-io-ob smc2-io-ca smc2-io-cb smc2-io-pol smc2-io-cat smc2-io-side'); wires(a, IO_WALL, IO_DW.join(' '));
        a.send('smc2-io-ca', 'smc2-io-cb', 'data + policy');
      }, wait: 4200 },
      { line: io.at('h4', 't1'), say: 'Takeaway: agree common models and open APIs inside the city, and data-space rules with outside partners.', run: function (a) {
        a.text('smc2-io-cnt', f('{0} adapters, not {1}', hub(5, 4), p2p(5, 4))); tone(a, 'smc2-io-cnt', 'green');
        sideSet(a, 'smc2-io-side', 'In every tender', ['Use the city\'s data model.', 'Publish an open, documented API.', 'Data can be exported at any time.']);
        paint(a, IO_ALL, ioSet(5, 4) + ' smc2-io-hub smc2-io-cnt smc2-io-side smc2-io-moral'); wires(a, IO_WALL, hubIds(5, 4).join(' '));
      }, wait: 4000 }
    ]
  });

  /* ======================= 7. Smart waste: collect only what is needed ======================= */
  /* 12 public bins in a park district (1 px = 10 m), today's fill % and daily fill rate %; depot */
  var WB = [[90, 70], [200, 60], [320, 80], [430, 70], [70, 170], [180, 160], [300, 180], [420, 170], [100, 280], [220, 270], [330, 290], [440, 280]];
  var WF = [35, 82, 40, 20, 70, 90, 30, 78, 15, 55, 88, 25];
  var WR = [10, 20, 12, 5, 25, 15, 8, 10, 5, 12, 18, 6];
  var WD = [250, 350], W_FULL = 75, W_SOON = 90;
  var W_A = range(12).filter(function (k) { return WF[k] >= W_FULL; });
  var W_B = range(12).filter(function (k) { return WF[k] < W_FULL && WF[k] + WR[k] >= W_SOON; });
  var W_SEL = W_A.concat(W_B);
  /* nearest-neighbour route from the depot and back; returns [order, length in px] */
  var route = function (set) {
    var cur = WD, left = set.slice(), ord = [], d = 0;
    while (left.length) {
      var bi = 0, bd = 1e9;
      left.forEach(function (k, i) { var dd = Math.hypot(WB[k][0] - cur[0], WB[k][1] - cur[1]); if (dd < bd) { bd = dd; bi = i; } });
      d += bd; cur = WB[left[bi]]; ord.push(left[bi]); left.splice(bi, 1);
    }
    return [ord, Math.round(d + Math.hypot(cur[0] - WD[0], cur[1] - WD[1]))];
  };
  var W_RA = route(range(12)), W_RB = route(W_SEL);
  var W_KA = W_RA[1] / 100, W_KB = W_RB[1] / 100, W_CUT = Math.round(100 * (1 - W_KB / W_KA));
  var W_AVG = Math.round(sum(WF) / 12);
  if (W_A.join() !== '1,5,7,10' || W_B.join() !== '4' || W_RA[1] !== 1448 || W_RB[1] !== 1017 || W_CUT !== 30 || W_AVG !== 52) throw new Error('sc-waste-routes: data');
  var wPath = function (ord) { return 'M ' + WD[0] + ' ' + WD[1] + ord.map(function (k) { return ' L ' + WB[k][0] + ' ' + WB[k][1]; }).join('') + ' L ' + WD[0] + ' ' + WD[1]; };
  var wr = notes('sc-waste-routes', [
    ['h1', '# Smart waste · park district (fictional)'],
    ['a1', '12 public bins, emptied every day on a fixed route'],
    ['a2', f('Today\'s average fill: {0}%', W_AVG)],
    ['b1', ''],
    ['h2', '# Fill sensors'],
    ['s1', 'An ultrasonic sensor reports fill % every hour'],
    ['s2', f('Rule 1: collect if fill ≥ {0}%', W_FULL)],
    ['s3', f('Rule 2: collect if fill + daily rate ≥ {0}%', W_SOON)],
    ['b2', ''],
    ['h3', '# Today\'s route'],
    ['r1', f('Fixed: 12 bins · {0} km', W_KA.toFixed(1))],
    ['r2', f('Sensor-based: {0} bins · {1} km (−{2}%)', W_SEL.length, W_KB.toFixed(1), W_CUT)],
    ['b3', ''],
    ['h4', '# Watch out'],
    ['w1', 'Sensors fail: fall back to the fixed route'],
    ['w2', 'Measure overflows and complaints, not only km'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Collect what is full, not what is scheduled']
  ]);
  var W_DOT = ids('smc2-wr-b', 12);
  var W_ALL = W_DOT.concat(['smc2-wr-map', 'smc2-wr-dep', 'smc2-wr-ka', 'smc2-wr-kb', 'smc2-wr-fail', 'smc2-wr-side', 'smc2-wr-moral']);
  var W_WIRES = ['smc2-wr-ra', 'smc2-wr-rb'];
  /* paint every bin: mode 0 plain, 1 show fill, 2 rule 1, 3 rules 1+2 */
  var wDots = function (a, mode) {
    W_DOT.forEach(function (id, k) {
      a.text(id, mode ? WF[k] + '%' : '');
      var t = 'gray';
      if (mode === 1) t = WF[k] >= W_FULL ? 'red' : WF[k] >= 50 ? 'amber' : 'green';
      if (mode >= 2) t = W_A.indexOf(k) >= 0 ? 'red' : (mode === 3 && W_B.indexOf(k) >= 0) ? 'amber' : 'gray';
      tone(a, id, t);
      if (mode >= 2 && t === 'gray') a.add(id, 'smc-dim'); else a.rm(id, 'smc-dim');
    });
  };
  S.push({
    level: 'mid', id: 'sc-waste-routes', title: 'Smart Waste: Collect What Is Full', pillar: 'Use cases', file: 'waste-routes.md',
    tag: 'Fill sensors turn a fixed daily round into a <b>route built each morning</b> from the bins that need it.',
    code: wr.code,
    html: svg(wire('smc2-wr-ra', wPath(W_RA[0]), { cls: 'smc-thin dashed', marker: 'none' }) + wire('smc2-wr-rb', wPath(W_RB[0]), { cls: 'smc-green', marker: 'none' })) +
      I('smc2-wr-map', 30, 26, '<span class="region-l">Park district</span>', { w: 460, h: 300, cls: 'region hidden' }) +
      WB.map(function (p, k) { return I('smc2-wr-b' + k, p[0] - 19, p[1] - 19, '', { w: 38, h: 38, cls: 'smc-dot gray hidden' }); }).join('') +
      I('smc2-wr-dep', WD[0] - 50, WD[1] - 16, 'Depot', { w: 100, h: 32, cls: 'smc-box purple hidden' }) +
      tag('smc2-wr-ka', 10, 336, 170, f('Fixed: 12 bins · {0} km', W_KA.toFixed(1)), 'gray') +
      tag('smc2-wr-kb', 320, 336, 176, f('Today: {0} bins · {1} km', W_SEL.length, W_KB.toFixed(1)), 'green') +
      I('smc2-wr-fail', 300, 24, 'Sensor silent? Treat the bin as due.', { w: 196, h: 44, cls: 'smc-alert hidden' }) +
      side('smc2-wr-side') +
      moral('smc2-wr-moral', 'Collect what is full, not what is scheduled'),
    steps: [
      { line: wr.at('h1', 'a1'), say: 'A park district has <b>12 public bins</b>. A truck empties every one of them every day on a fixed round.', run: function (a) {
        wDots(a, 0);
        sideSet(a, 'smc2-wr-side', 'The fixed round', ['Same route, same time, every day.', 'Easy to plan, but blind to what is in the bins.', 'Busy bins overflow on event days anyway.']);
        paint(a, W_ALL, W_DOT.join(' ') + ' smc2-wr-map smc2-wr-dep smc2-wr-side'); wires(a, W_WIRES, '');
      }, wait: 3600 },
      { line: wr.at('r1'), say: f('The fixed round visits all 12 bins: <b>{0} km</b> a day.', W_KA.toFixed(1)), run: function (a) {
        wDots(a, 0);
        sideSet(a, 'smc2-wr-side', 'Cost of the round', ['Driver time, fuel, truck wear, emissions.', 'Distance and stops drive most of the cost.']);
        paint(a, W_ALL, W_DOT.join(' ') + ' smc2-wr-map smc2-wr-dep smc2-wr-ka smc2-wr-side'); wires(a, W_WIRES, 'smc2-wr-ra');
      }, wait: 3600 },
      { line: wr.at('h2', 's1', 'a2'), say: f('Fill sensors show what is really inside. Today the average bin is only <b>{0}%</b> full.', W_AVG), run: function (a) {
        wDots(a, 1);
        sideSet(a, 'smc2-wr-side', 'Fill sensors', ['An ultrasonic sensor in the lid measures the distance to the rubbish.', 'It reports fill % over LPWA every hour.', 'Batteries last years.']);
        paint(a, W_ALL, W_DOT.join(' ') + ' smc2-wr-map smc2-wr-dep smc2-wr-ka smc2-wr-side'); wires(a, W_WIRES, 'smc2-wr-ra');
      }, wait: 3800 },
      { line: wr.at('s2'), say: f('Rule 1: collect bins at <b>{0}%</b> or more. That is {1} bins today.', W_FULL, W_A.length), run: function (a) {
        wDots(a, 2);
        sideSet(a, 'smc2-wr-side', 'Rule 1: full now', [f('Fill ≥ {0}% → on today\'s list.', W_FULL), 'Simple, but it misses bins that will overflow tonight.']);
        paint(a, W_ALL, W_DOT.join(' ') + ' smc2-wr-map smc2-wr-dep smc2-wr-side'); wires(a, W_WIRES, '');
      }, wait: 3600 },
      { line: wr.at('s3'), say: f('Rule 2 looks ahead: fill plus its usual daily rise. The {0}% bin rises {1}% a day, so it joins the list.', WF[W_B[0]], WR[W_B[0]]), run: function (a) {
        wDots(a, 3);
        sideSet(a, 'smc2-wr-side', 'Rule 2: full soon', [f('{0}% + {1}% = {2}% ≥ {3}%', WF[W_B[0]], WR[W_B[0]], WF[W_B[0]] + WR[W_B[0]], W_SOON), 'The daily rate comes from past readings.', 'A simple forecast; events and weather can be added.']);
        paint(a, W_ALL, W_DOT.join(' ') + ' smc2-wr-map smc2-wr-dep smc2-wr-side'); wires(a, W_WIRES, '');
        a.flash('smc2-wr-b' + W_B[0]);
      }, wait: 4000 },
      { line: wr.at('h3', 'r2'), say: f('The route is rebuilt each morning through those {0} bins: <b>{1} km</b> instead of {2}, about {3}% shorter.', W_SEL.length, W_KB.toFixed(1), W_KA.toFixed(1), W_CUT), run: function (a) {
        wDots(a, 3);
        sideSet(a, 'smc2-wr-side', 'Route of the day', ['Nearest-next-bin ordering, starting at the depot.', 'Fewer stops matter as much as fewer km.', 'Drivers get the list on a tablet.']);
        paint(a, W_ALL, W_DOT.join(' ') + ' smc2-wr-map smc2-wr-dep smc2-wr-ka smc2-wr-kb smc2-wr-side'); wires(a, W_WIRES, 'smc2-wr-rb');
      }, wait: 4000 },
      { line: wr.at('r1', 'r2'), say: 'Distance is not everything: the truck still drives through the district. Fewer stops also save driver time.', run: function (a) {
        wDots(a, 3);
        sideSet(a, 'smc2-wr-side', 'Honest numbers', [f('Bins visited: 12 → {0}', W_SEL.length), f('Distance: −{0}%', W_CUT), 'Time saved can go to busier areas, or to fewer trucks.']);
        paint(a, W_ALL, W_DOT.join(' ') + ' smc2-wr-map smc2-wr-dep smc2-wr-ka smc2-wr-kb smc2-wr-side'); wires(a, W_WIRES, 'smc2-wr-ra smc2-wr-rb');
      }, wait: 3800 },
      { line: wr.at('h4', 'w1', 'w2'), say: 'If a sensor goes silent, treat the bin as <b>due</b>. And track overflows and complaints, not only kilometres.', run: function (a) {
        wDots(a, 3);
        sideSet(a, 'smc2-wr-side', 'Fail safe', ['Missing data must not mean "empty".', 'Check a sample of bins by eye each week.', 'Outcome KPIs: overflows, complaints, cost per tonne.']);
        paint(a, W_ALL, W_DOT.join(' ') + ' smc2-wr-map smc2-wr-dep smc2-wr-fail smc2-wr-kb smc2-wr-side'); wires(a, W_WIRES, 'smc2-wr-rb');
      }, wait: 4000 },
      { line: wr.at('h5', 't1'), say: 'Takeaway: collect what is full, not what is scheduled, and keep a safe fallback.', run: function (a) {
        wDots(a, 3);
        sideSet(a, 'smc2-wr-side', 'The pattern', ['Sense → decide with simple rules → plan the route.', 'The same pattern fits grit bins, parking and street cleaning.']);
        paint(a, W_ALL, W_DOT.join(' ') + ' smc2-wr-map smc2-wr-dep smc2-wr-ka smc2-wr-kb smc2-wr-side smc2-wr-moral'); wires(a, W_WIRES, 'smc2-wr-rb');
      }, wait: 4000 }
    ]
  });

  /* ======================= 8. Measuring outcomes ======================= */
  /* injury crashes near schools, 12 months before and after: pilot district, comparison district */
  var MO = { pB: 48, pA: 36, cB: 50, cA: 45 };
  var MO_NAIVE = Math.round(100 * (MO.pA - MO.pB) / MO.pB), MO_CTRL = Math.round(100 * (MO.cA - MO.cB) / MO.cB), MO_NET = MO_NAIVE - MO_CTRL;
  var MO_EXP = MO.pB * MO.cA / MO.cB, MO_SAVED = MO_EXP - MO.pA;
  if (MO_NAIVE !== -25 || MO_CTRL !== -10 || MO_NET !== -15 || MO_EXP.toFixed(1) !== '43.2' || MO_SAVED.toFixed(1) !== '7.2') throw new Error('sc-outcomes: data');
  var mo = notes('sc-outcomes', [
    ['h1', '# Output → outcome → impact'],
    ['o1', 'Output: 40 smart crossings installed'],
    ['o2', 'Outcome: drivers slow down near schools'],
    ['o3', 'Impact: fewer children hurt'],
    ['b1', ''],
    ['h2', '# KPI with a baseline'],
    ['k1', 'Injury crashes near schools, per 12 months'],
    ['k2', f('Pilot district: {0} → {1} ({2}%)', MO.pB, MO.pA, MO_NAIVE)],
    ['b2', ''],
    ['h3', '# Compare with a similar district'],
    ['c1', f('Comparison district: {0} → {1} ({2}%)', MO.cB, MO.cA, MO_CTRL)],
    ['c2', f('Effect ≈ {0}% − ({1}%) = {2} points', MO_NAIVE, MO_CTRL, MO_NET)],
    ['c3', f('Expected without pilot: {0} · actual {1}', MO_EXP.toFixed(1), MO.pA)],
    ['b3', ''],
    ['h4', '# Report'],
    ['r1', 'Leading KPI (speed) + lagging KPI (crashes)'],
    ['r2', 'Publish method, data and cost per outcome'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Count outcomes, against a baseline and a comparison']
  ]);
  var MO_PX = 4, MO_BASE = 330;
  var MO_BARS = [['smc2-mo-pb', MO.pB, 60, 'gray', 'Pilot · before'], ['smc2-mo-pa', MO.pA, 140, 'green', 'Pilot · after'],
    ['smc2-mo-cb', MO.cB, 270, 'gray', 'Comparison · before'], ['smc2-mo-ca', MO.cA, 350, 'blue', 'Comparison · after']];
  var MO_L = ids('smc2-mo-l', 3);
  var MO_B = MO_BARS.map(function (r) { return r[0]; }), MO_BL = MO_BARS.map(function (r) { return r[0] + 'l'; });
  var MO_ALL = MO_L.concat(MO_B, MO_BL, ['smc2-mo-axis', 'smc2-mo-exp', 'smc2-mo-naive', 'smc2-mo-net', 'smc2-mo-noise', 'smc2-mo-side', 'smc2-mo-moral']);
  var moBar = function (r) {
    return I(r[0], r[2], MO_BASE - r[1] * MO_PX, '<span>' + r[1] + '</span>', { w: 70, h: r[1] * MO_PX, cls: 'smc-bar smc-vbar ' + r[3] + ' hidden' }) +
      I(r[0] + 'l', r[2] - 15, MO_BASE + 6, r[4], { w: 100, cls: 'smc-cap smc-c hidden' });
  };
  var MO_P = 'smc2-mo-axis smc2-mo-pb smc2-mo-pbl smc2-mo-pa smc2-mo-pal', MO_C = ' smc2-mo-cb smc2-mo-cbl smc2-mo-ca smc2-mo-cal';
  S.push({
    level: 'mid', id: 'sc-outcomes', title: 'Measuring Outcomes', pillar: 'KPIs', file: 'outcomes.md',
    tag: 'Count <b>outcomes</b>, not installations, and compare with a <b>baseline</b> and a similar area that got nothing.',
    code: mo.code,
    html:
      box('smc2-mo-l0', 20, 30, 150, 70, bt('Output', '40 smart crossings installed'), 'gray') +
      box('smc2-mo-l1', 180, 30, 150, 70, bt('Outcome', 'drivers slow down near schools'), 'amber') +
      box('smc2-mo-l2', 340, 30, 150, 70, bt('Impact', 'fewer children hurt'), 'green') +
      I('smc2-mo-axis', 40, MO_BASE, '', { w: 410, h: 2, cls: 'smc-axis hidden' }) +
      MO_BARS.map(moBar).join('') +
      I('smc2-mo-exp', 140, Math.round(MO_BASE - MO_EXP * MO_PX), f('expected {0}', MO_EXP.toFixed(1)), { w: 70, cls: 'smc-exp hidden' }) +
      tag('smc2-mo-naive', 20, 112, 220, f('Claim: crashes {0}%', MO_NAIVE), 'amber') +
      tag('smc2-mo-net', 250, 112, 240, f('Effect ≈ {0} points · about {1} crashes', MO_NET, MO_SAVED.toFixed(0)), 'green') +
      I('smc2-mo-noise', 20, 112, 'Crashes are rare and noisy: use 2–3 years and a leading KPI such as speed.', { w: 470, h: 44, cls: 'smc-alert hidden' }) +
      side('smc2-mo-side') +
      moral('smc2-mo-moral', 'Count outcomes, against a baseline and a comparison'),
    steps: [
      { line: mo.at('h1', 'o1'), say: 'Aokawa installed <b>40 smart crossings</b> near schools. That is an <b>output</b>: what we did, not what changed.', run: function (a) {
        sideSet(a, 'smc2-mo-side', 'Output', ['Easy to count and to put in a press release.', 'Says nothing about whether life improved.']);
        paint(a, MO_ALL, 'smc2-mo-l0 smc2-mo-side');
      }, wait: 3600 },
      { line: mo.at('o2', 'o3'), say: 'The <b>outcome</b> is a change in behaviour: drivers slow down. The <b>impact</b> is what residents care about: fewer children hurt.', run: function (a) {
        sideSet(a, 'smc2-mo-side', 'A results chain', ['Output → outcome → impact.', 'Each link is a claim to check.', 'Pick KPIs at the outcome and impact level.']);
        paint(a, MO_ALL, MO_L.join(' ') + ' smc2-mo-side');
      }, wait: 3800 },
      { line: mo.at('h2', 'k1', 'k2'), say: f('KPI: injury crashes near schools. 12 months before: <b>{0}</b>. 12 months after: <b>{1}</b>.', MO.pB, MO.pA), run: function (a) {
        sideSet(a, 'smc2-mo-side', 'Baseline first', ['Measure before you start, the same way you will after.', 'Same months of the year, same definitions.', 'No baseline, no result.']);
        paint(a, MO_ALL, MO_L.join(' ') + ' ' + MO_P + ' smc2-mo-side');
      }, wait: 3800 },
      { line: mo.at('k2'), say: f('The press release says crashes fell <b>{0}%</b>. But did the crossings cause all of that?', Math.abs(MO_NAIVE)), run: function (a) {
        sideSet(a, 'smc2-mo-side', 'Before-after is not enough', ['A new law, weather, fuel prices or less traffic can lower crashes everywhere.', 'Before-after mixes the project with everything else.']);
        paint(a, MO_ALL, MO_P + ' smc2-mo-naive smc2-mo-side');
      }, wait: 3800 },
      { line: mo.at('h3', 'c1'), say: f('A similar district without the crossings also improved: {0} → {1}, <b>{2}%</b>.', MO.cB, MO.cA, MO_CTRL), run: function (a) {
        sideSet(a, 'smc2-mo-side', 'A comparison area', ['Similar size, roads and traffic, but no project.', 'Shows what would have happened anyway.', 'Choose it before you look at the results.']);
        paint(a, MO_ALL, MO_P + MO_C + ' smc2-mo-naive smc2-mo-side');
      }, wait: 3800 },
      { line: mo.at('c2', 'c3'), say: f('Without the pilot we would expect about {0} crashes. The effect is about <b>{1} points</b>, roughly {2} crashes avoided.', MO_EXP.toFixed(1), MO_NET, MO_SAVED.toFixed(0)), run: function (a) {
        sideSet(a, 'smc2-mo-side', 'Difference in differences', [f('{0}% − ({1}%) = {2} points', MO_NAIVE, MO_CTRL, MO_NET), f('Expected: {0} × {1} ÷ {2} = {3}', MO.pB, MO.cA, MO.cB, MO_EXP.toFixed(1)), 'Smaller than the claim, and much more believable.']);
        paint(a, MO_ALL, MO_P + MO_C + ' smc2-mo-exp smc2-mo-naive smc2-mo-net smc2-mo-side');
      }, wait: 4200 },
      { line: mo.at('r1'), say: 'Crashes are rare, so a year is noisy. Add a <b>leading KPI</b> that moves first, such as average speed near schools.', run: function (a) {
        sideSet(a, 'smc2-mo-side', 'Leading and lagging', ['<b>Leading</b>: speed, near misses. Moves in weeks.', '<b>Lagging</b>: crashes, injuries. Needs years.', 'Use both, and say how sure you are.']);
        paint(a, MO_ALL, MO_P + MO_C + ' smc2-mo-exp smc2-mo-noise smc2-mo-side');
      }, wait: 4000 },
      { line: mo.at('h4', 'r2'), say: 'Report openly: method, data, comparison area and <b>cost per outcome</b>. Japan\'s government calls this evidence-based policy making (EBPM).', run: function (a) {
        sideSet(a, 'smc2-mo-side', 'Reporting', ['Publish the KPI, the method and the raw numbers.', 'Cost per outcome lets councils compare projects.', 'Add residents\' views from a short survey.']);
        paint(a, MO_ALL, MO_L.join(' ') + ' ' + MO_P + MO_C + ' smc2-mo-side');
      }, wait: 4000 },
      { line: mo.at('h5', 't1'), say: 'Takeaway: count outcomes, set a baseline, and compare with an area that got nothing.', run: function (a) {
        sideSet(a, 'smc2-mo-side', 'Checklist', ['Outcome KPI defined before launch.', 'Baseline and comparison area.', 'Leading and lagging KPIs, published.']);
        paint(a, MO_ALL, MO_P + MO_C + ' smc2-mo-exp smc2-mo-net smc2-mo-side smc2-mo-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sc-data-platform': {
      facts: [['Urban data platform (都市OS)', 'The shared hub that collects, stores and serves city data through APIs'], ['LPWA', 'Low-power wide-area network for small, infrequent sensor messages'],
        ['Asset register', 'The list of every device: type, place, owner, install date, battery'], ['Data catalog', 'A searchable list of datasets with owners and access levels']],
      pitfalls: ['Each department buying its own platform.', 'No asset register: nobody knows which sensors are dead.', 'Opening data that can identify people.'],
      uses: ['Bus positions, river levels and bin fill read by several apps through one API.', 'Open data portals that local firms and students build on.'],
      interview: [{ q: 'Sketch a city data platform in one minute.', a: 'Devices send over LPWA, mobile or fibre to gateways; the hub ingests and validates, stores time series and an asset register, lists datasets in a catalog with access levels, and serves everything through an API gateway with keys and logs to apps, dashboards, open data and other city systems.' }]
    },
    'sc-interop': {
      facts: [['Interoperability', 'Systems from different suppliers can exchange and understand data'], ['Common data model', 'An agreed shape for each kind of thing'],
        ['NGSI-LD', 'An open API and information model standard from ETSI, used by many city platforms'], ['Data space', 'A way to share data across organisations where the owner sets the usage rules']],
      pitfalls: ['Accepting a vendor\'s private format "for now".', 'An "open API" with no public documentation.', 'Sharing partner data with no written usage policy.'],
      uses: ['Tender clauses that require the city data model and an open API.', 'A bus company sharing live positions for the city app only, under a usage policy.'],
      interview: [{ q: 'Why do custom integrations get out of hand?', a: 'They grow as systems × services: 5 systems and 4 services need 20 links, each built and maintained. A common model with one API needs about 9 adapters, and changing a vendor touches only one.' }]
    },
    'sc-waste-routes': {
      facts: [['Fill sensor', 'Measures the distance to the rubbish to estimate fill %'], ['Threshold rule', 'Collect when fill is at or above a set level'],
        ['Look-ahead rule', 'Collect if fill plus the usual daily rise passes a level'], ['Dynamic routing', 'Building the route each day from the bins that need a visit']],
      pitfalls: ['Treating a silent sensor as an empty bin.', 'Reporting km saved but not overflows and complaints.', 'Ignoring events and weather that change fill rates.'],
      uses: ['Public bins in parks, stations and tourist areas.', 'The same pattern for grit bins, recycling points and street cleaning.'],
      interview: [{ q: 'A vendor promises 60% fewer collection km. What do you check?', a: 'The baseline route, how many bins were really skipped, overflow and complaint rates before and after, what happens when sensors fail, and whether saved time cut costs or was just moved elsewhere.' }]
    },
    'sc-outcomes': {
      facts: [['Output / outcome / impact', 'What we did / what changed in behaviour / what residents care about'], ['Baseline', 'The KPI measured before the project, the same way'],
        ['Comparison area', 'A similar area without the project, showing what would have happened anyway'], ['EBPM', 'Evidence-based policy making, promoted by Japan\'s government']],
      pitfalls: ['Reporting devices installed as success.', 'Before-after numbers with no comparison.', 'Choosing the comparison area after seeing the results.'],
      uses: ['Pilot reports to the city council with cost per outcome.', 'Grant reports that show results, not just spending.'],
      interview: [{ q: 'Crashes fell 25% in the pilot area. Is the project a success?', a: 'Maybe. Compare with a similar area: if it fell 10% there, the effect is about 15 points. Check that the period is long enough, that the KPI was defined in advance, and look at a leading indicator such as speed.' }]
    }
  });
})();
