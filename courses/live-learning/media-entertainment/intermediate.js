/* Media & Entertainment track: Intermediate lessons (level 'mid').
 * Core processes, systems, data and KPIs: release windows and the rights system, a sample streaming
 * architecture, and subscriber KPIs (adds, churn, CAC, payback, LTV).
 * The right-hand panel is a NOTES panel; steps find their lines by fixed key with N.at('key').
 * Every step paints its full end state; every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. People, companies and figures are fictional examples.
 * CSS: core.css (shared kit classes mde-) and intermediate.css (this level's ids mdi-). */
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
  var li = function (html) { return '<div class="mde-li">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral mde-moral hidden' }); };
  var side = function (id) { return I(id, 506, 30, '', { w: 274, cls: 'card gray mde-side hidden' }); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('media-entertainment ' + name + ': notes key not found: ' + arguments[k]);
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
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  /* one step: o = { k: [notes keys], say, h: side heading, li: [side lines], on: 'ids', w: 'wire ids', pre(a), fx(a), wait } */
  var scene = function (N, ALL, WALL, sid) {
    return function (o) {
      return {
        line: N.at.apply(null, o.k), say: o.say, wait: o.wait || 3800,
        run: function (a) {
          if (o.pre) o.pre(a);
          a.text(sid, hd(o.h) + o.li.map(li).join(''));
          paint(a, ALL, sid + ' ' + (o.on || ''));
          if (WALL.length) wires(a, WALL, o.w || '');
          if (o.fx) o.fx(a);
        }
      };
    };
  };

  var S = [];

  /* ======================= 1. Release windows and rights avails ======================= */
  /* Kumo Pictures (fictional) film "Harbor Lights". [window, start week, length weeks, ¥ million to the rights owner, tone] */
  var WN = [['Cinema', 0, 10, 600, 'red'], ['Rent / buy (TVOD)', 12, 40, 240, 'amber'], ['Subscription (SVOD)', 26, 52, 500, 'blue'],
    ['Free TV', 78, 52, 150, 'green'], ['Library deals', 130, 26, 60, 'gray']];
  var WN_BOX = 1200, WN_SHARE = 50;                 /* box office ¥m, share that returns to the distributor % */
  var WN_TOT = sum(WN.map(function (r) { return r[3]; }));
  if (WN_BOX * WN_SHARE / 100 !== WN[0][3] || WN_TOT !== 1550 || WN[2][1] + WN[2][2] !== WN[3][1]) throw new Error('me-windows: data');
  /* avails grid: territories × media; code s = sold, o = open, h = holdback */
  var AV_T = ['Japan', 'Asia', 'North America', 'Europe'];
  var AV_M = ['Cinema', 'TVOD', 'SVOD', 'Free TV'];
  var AV = [['s', 's', 's', 'o'], ['s', 'o', 's', 'h'], ['o', 'o', 'o', 'o'], ['s', 'o', 'o', 'o']];
  var AV_LAB = { s: 'Sold', o: 'Open', h: 'Holdback', x: 'Conflict', n: 'New deal' };
  var AV_CLS = { s: 'mde-mid', o: 'mde-ok', h: 'mde-no', x: 'mde-no', n: 'mde-ok' };
  var avOpen = function () { var n = 0; AV.forEach(function (r) { r.forEach(function (c) { if (c === 'o') n++; }); }); return n; };
  if (avOpen() !== 9 || AV[1][2] !== 's' || AV[2][2] !== 'o') throw new Error('me-windows: avails');
  var wn = notes('me-windows', [
    ['h1', '# Harbor Lights · release windows'],
    ['w1', f('Cinema: box office ¥{0}m × {1}% = ¥{2}m', num(WN_BOX), WN_SHARE, WN[0][3])],
    ['w2', f('Rent / buy from week {0}: ¥{1}m', WN[1][1], WN[1][3])],
    ['w3', f('SVOD exclusive, weeks {0}–{1}: ¥{2}m', WN[2][1], WN[2][1] + WN[2][2], WN[2][3])],
    ['w4', f('Free TV ¥{0}m · library ¥{1}m', WN[3][3], WN[4][3])],
    ['tot', f('Total to the rights owner: ¥{0}m', num(WN_TOT))],
    ['b1', ''],
    ['h2', '# Rights avails'],
    ['r1', 'A deal = title × territory × media × dates × exclusivity'],
    ['r2', 'Holdback: a right that may not start yet'],
    ['r3', 'Check every request against signed deals'],
    ['b2', ''],
    ['take', '→ Windows earn the most from each audience in turn']
  ]);
  var WN_X = 112, WN_PX = 300 / 156;               /* timeline: 3 years = 156 weeks */
  var WN_L = ids('mdi-wn-l', 5), WN_B = ids('mdi-wn-b', 5), WN_V = ids('mdi-wn-v', 5), WN_TK = ids('mdi-wn-t', 4);
  var WN_TICK = ['Release', '1 year', '2 years', '3 years'];
  var avTable = function (req) {
    var rows = AV.map(function (r, t) {
      return '<tr><td>' + AV_T[t] + '</td>' + r.map(function (c, m) {
        var code = req && req[0] === t && req[1] === m ? req[2] : c;
        return '<td class="' + AV_CLS[code] + '">' + AV_LAB[code] + '</td>';
      }).join('') + '</tr>';
    }).join('');
    return '<table><tr><th>Territory</th>' + AV_M.map(function (m) { return '<th>' + m + '</th>'; }).join('') + '</tr>' + rows + '</table>';
  };
  var WN_ALL = WN_L.concat(WN_B, WN_V, WN_TK, ['mdi-wn-ax', 'mdi-wn-tot', 'mdi-wn-av', 'mdi-wn-req', 'mdi-wn-side', 'mdi-wn-moral']);
  var wnRows = function (n) { return WN_L.slice(0, n).concat(WN_B.slice(0, n), WN_V.slice(0, n)).join(' '); };
  var WN_AXIS = 'mdi-wn-ax ' + WN_TK.join(' ');
  var wnStep = scene(wn, WN_ALL, [], 'mdi-wn-side');
  S.push({
    level: 'mid', id: 'me-windows', title: 'Release Windows and Rights Avails', pillar: 'Rights', file: 'windows.md',
    tag: 'A film is sold to each audience <b>in turn</b>: cinema, rental, subscription, free TV. A rights system tracks <b>who may show what, where and when</b>.',
    code: wn.code,
    html:
      I('mdi-wn-ax', WN_X, 196, '', { w: 300, h: 2, cls: 'mde-axis hidden' }) +
      WN_TICK.map(function (t, k) { return I('mdi-wn-t' + k, WN_X + k * 100 - 30, 200, t, { w: 60, cls: 'mde-tick hidden' }); }).join('') +
      WN.map(function (r, k) {
        var y = 14 + k * 36;
        return I('mdi-wn-l' + k, 0, y, r[0], { w: WN_X - 6, h: 28, cls: 'mde-blab hidden' }) +
          I('mdi-wn-b' + k, WN_X + Math.round(r[1] * WN_PX), y, '', { w: Math.max(14, Math.round(r[2] * WN_PX)), h: 28, cls: 'mde-blk ' + r[4] + ' hidden' }) +
          I('mdi-wn-v' + k, 420, y + 4, '¥' + r[3] + 'm', { w: 70, cls: 'mde-tick hidden' });
      }).join('') +
      I('mdi-wn-tot', 0, 222, f('Total ¥{0}m from one film, sold in five windows', num(WN_TOT)), { w: 490, cls: 'mde-tag purple hidden' }) +
      I('mdi-wn-av', 0, 262, '', { w: 490, cls: 'mde-tbl hidden' }) +
      I('mdi-wn-req', 0, 222, '', { w: 490, cls: 'mde-tag amber hidden' }) +
      side('mdi-wn-side') +
      moral('mdi-wn-moral', 'Sell to each audience in turn, and never sell the same right twice'),
    steps: [
      wnStep({ k: ['h1', 'w1'], say: f('Kumo Pictures releases <b>Harbor Lights</b> in cinemas first. Box office ¥{0}m; about {1}% returns to the distributor: <b>¥{2}m</b>.', num(WN_BOX), WN_SHARE, WN[0][3]),
        h: 'Window 1: cinema', li: ['A <b>window</b> is a period when one way of watching is available.', 'Cinemas keep part of each ticket; the rest goes back up the chain.'],
        on: WN_AXIS + ' ' + wnRows(1), fx: function (a) { a.flash('mdi-wn-b0'); }, wait: 3800 }),
      wnStep({ k: ['w2'], say: f('From week {0}, viewers can <b>rent or buy</b> the film online at a premium price: ¥{1}m.', WN[1][1], WN[1][3]),
        h: 'Window 2: rent or buy', li: ['Fans who missed the cinema pay per title.', 'The gap after cinema protects ticket sales.'],
        on: WN_AXIS + ' ' + wnRows(2), fx: function (a) { a.flash('mdi-wn-b1'); } }),
      wnStep({ k: ['w3'], say: f('At week {0} a streaming service pays <b>¥{1}m</b> for an <b>exclusive</b> year: nobody else may stream it in that territory.', WN[2][1], WN[2][3]),
        h: 'Window 3: SVOD licence', li: ['Exclusivity raises the price: the platform gets a reason to subscribe.', 'The licence names territory, start and end dates.'],
        on: WN_AXIS + ' ' + wnRows(3), fx: function (a) { a.flash('mdi-wn-b2'); } }),
      wnStep({ k: ['w4', 'tot'], say: f('When the exclusive year ends, <b>free TV</b> (¥{0}m) and later <b>library deals</b> (¥{1}m) follow. Total: <b>¥{2}m</b>.', WN[3][3], WN[4][3], num(WN_TOT)),
        h: 'Windows 4 and 5', li: ['Free TV reaches the widest audience at the lowest price per viewer.', 'Library deals are often non-exclusive and run for years.'],
        on: WN_AXIS + ' ' + wnRows(5) + ' mdi-wn-tot', fx: function (a) { a.flash('mdi-wn-tot'); } }),
      wnStep({ k: ['tot', 'take'], say: 'Why this order? Each window charges the people who will <b>pay the most first</b>, then moves to cheaper, wider audiences.',
        h: 'Why windows exist', li: ['Economists call it <b>price discrimination</b> over time.', 'Streaming has shortened windows, and some films skip cinema entirely.'],
        on: WN_AXIS + ' ' + wnRows(5) + ' mdi-wn-tot', wait: 4000 }),
      wnStep({ k: ['h2', 'r1'], say: 'Every window is a contract. The <b>rights system</b> stores each deal and shows the <b>avails</b>: rights still open to sell.',
        h: 'Avails grid', li: [f('Harbor Lights: {0} of 16 cells are still open.', avOpen()), 'One deal record: <b>title × territory × media × dates × exclusivity</b>.'],
        on: WN_AXIS + ' ' + wnRows(5) + ' mdi-wn-tot mdi-wn-av', pre: function (a) { a.text('mdi-wn-av', avTable(null)); }, wait: 4000 }),
      wnStep({ k: ['r2'], say: 'In Asia, free TV is on <b>holdback</b>: the streaming deal there forbids it until the exclusive year ends.',
        h: 'Holdback', li: ['A <b>holdback</b> keeps a right closed for a time, even though nobody has bought it.', 'It protects the value of the earlier, more expensive window.'],
        on: WN_AXIS + ' ' + wnRows(5) + ' mdi-wn-tot mdi-wn-av', pre: function (a) { a.text('mdi-wn-av', avTable(null)); }, fx: function (a) { a.flash('mdi-wn-av'); } }),
      wnStep({ k: ['r3'], say: 'A new buyer asks for <b>Asia · SVOD · exclusive</b>. The rights system flags a <b>conflict</b>: that right is already sold.',
        h: 'Conflict check', li: ['Selling the same exclusive right twice means a breach of contract.', 'Spreadsheets miss these; a rights system checks every request.'],
        on: WN_AXIS + ' ' + wnRows(5) + ' mdi-wn-av mdi-wn-req', pre: function (a) { a.text('mdi-wn-av', avTable([1, 2, 'x'])); a.text('mdi-wn-req', 'Request: Asia · SVOD · weeks 26–78 · exclusive → <b>conflict</b>'); }, fx: function (a) { a.flash('mdi-wn-req'); } }),
      wnStep({ k: ['r3', 'take'], say: 'Sales offers <b>North America · SVOD</b> instead, which is open. The deal is signed and the grid updates.',
        h: 'Takeaway', li: ['Windows decide <b>when</b> each audience pays.', 'Avails decide <b>what you can still sell</b>, and stop double sales.'],
        on: WN_AXIS + ' ' + wnRows(5) + ' mdi-wn-av mdi-wn-req mdi-wn-moral', pre: function (a) { a.text('mdi-wn-av', avTable([2, 2, 'n'])); a.text('mdi-wn-req', 'Offer: North America · SVOD · weeks 26–78 → <b>signed</b>'); }, wait: 4000 })
    ]
  });

  /* ======================= 2. The streaming stack ======================= */
  /* boxes: [id suffix, title, small, x, y, tone] */
  var SS = [['cms', 'Catalogue & rights', 'metadata, avails', 0, 10, 'purple'], ['ing', 'Ingest & QC', 'master files', 124, 10, 'gray'],
    ['enc', 'Transcode', 'ABR ladder', 248, 10, 'blue'], ['drm', 'Package & DRM', 'HLS / DASH, keys', 372, 10, 'blue'],
    ['ply', 'Player app', 'TV, phone, web', 0, 102, 'green'], ['cdn', 'CDN', 'edge caches', 124, 102, 'green'],
    ['org', 'Origin', 'stores segments', 248, 102, 'blue'], ['bil', 'Billing', 'plans, entitlement', 372, 102, 'amber'],
    ['evt', 'Event stream', 'play, pause, stop', 0, 194, 'gray'], ['dwh', 'Data warehouse', 'every view', 124, 194, 'purple'],
    ['rec', 'Recommendations', 'personal rows', 248, 194, 'red'], ['kpi', 'KPI dashboards', 'churn, hours', 372, 194, 'amber']];
  var SS_W = 112, SS_H = 62;
  /* wires: [id suffix, from x, from y, to x, to y] centre-edge coordinates */
  var ssB = function (k) { return SS[k]; };
  var SS_WIRE = [['w0', 112, 41, 124, 41], ['w1', 236, 41, 248, 41], ['w2', 360, 41, 372, 41], ['w3', 428, 72, 304, 102],
    ['w4', 248, 133, 236, 133], ['w5', 124, 133, 112, 133], ['w6', 372, 133, 360, 133], ['w7', 56, 164, 56, 194],
    ['w8', 112, 225, 124, 225], ['w9', 236, 225, 248, 225], ['w10', 360, 225, 372, 225]];
  /* ABR ladder: [rendition, kbps] */
  var LAD = [['1080p', 6000], ['720p', 3500], ['540p', 2000], ['360p', 1000], ['240p', 400]];
  var LAD_KBPS = sum(LAD.map(function (r) { return r[1]; }));
  var LAD_MB = LAD_KBPS * 3600 / 8 / 1000;          /* MB stored per hour of content */
  var SS_VIEW = 200000, SS_AVG = 4, SS_HIT = 95, SS_BEAT = 10;   /* peak viewers, average Mbps, cache hit %, heartbeat every s */
  var SS_EDGE = SS_VIEW * SS_AVG / 1000, SS_ORG = SS_EDGE * (100 - SS_HIT) / 100, SS_EPS = SS_VIEW / SS_BEAT;
  if (LAD_KBPS !== 12900 || LAD_MB !== 5805 || SS_EDGE !== 800 || SS_ORG !== 40 || SS_EPS !== 20000 || ssB(0)[0] !== 'cms') throw new Error('me-streaming-stack: data');
  var ss = notes('me-streaming-stack', [
    ['h1', '# Inside a streaming service'],
    ['c1', 'Catalogue: titles, artwork, avails per country'],
    ['c2', 'Ingest: the studio delivers a master; QC checks it'],
    ['c3', f('Transcode: {0} renditions, {1} MB per hour', LAD.length, num(LAD_MB))],
    ['c4', 'Package into segments; DRM encrypts them'],
    ['b1', ''],
    ['h2', '# Delivery'],
    ['d1', f('Peak {0} viewers × {1} Mbps = {2} Gbps', num(SS_VIEW), SS_AVG, SS_EDGE)],
    ['d2', f('CDN cache hit {0}% → origin serves {1} Gbps', SS_HIT, SS_ORG)],
    ['d3', 'Player switches bitrate as the network changes'],
    ['d4', 'Billing grants the entitlement; DRM checks it'],
    ['b2', ''],
    ['h3', '# Data'],
    ['e1', f('Heartbeat every {0} s → {1} events per second', SS_BEAT, num(SS_EPS))],
    ['e2', 'Warehouse → recommendations and KPIs']
  ]);
  var SS_ID = SS.map(function (r) { return 'mdi-ss-' + r[0]; });
  var SS_WID = SS_WIRE.map(function (r) { return 'mdi-ss-' + r[0]; });
  var SS_ALL = SS_ID.concat(['mdi-ss-info', 'mdi-ss-side', 'mdi-ss-moral']);
  var ladTable = function () {
    return '<table><tr><th>Rendition</th><th class="n">kbps</th><th class="n">MB per hour</th></tr>' +
      LAD.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="n">' + num(r[1]) + '</td><td class="n">' + num(r[1] * 3600 / 8 / 1000) + '</td></tr>'; }).join('') +
      '<tr class="mde-hl"><td>All</td><td class="n">' + num(LAD_KBPS) + '</td><td class="n">' + num(LAD_MB) + '</td></tr></table>';
  };
  /* show boxes up to n (by index list) and mark the active one */
  var ssOn = function (list) { return list.map(function (k) { return SS_ID[k]; }).join(' '); };
  var ssW = function (list) { return list.map(function (k) { return SS_WID[k]; }).join(' '); };
  var ssStep = scene(ss, SS_ALL, SS_WID, 'mdi-ss-side');
  var ssAct = function (a, k) { mark(a, SS_ID, k < 0 ? '' : SS_ID[k], 'mde-on'); };
  var ssInfo = function (a, html, t) { a.text('mdi-ss-info', html); tone(a, 'mdi-ss-info', t || 'blue'); };
  var SS_SUP = [0, 1, 2, 3], SS_DEL = [0, 1, 2, 3, 4, 5, 6], SS_BIZ = [0, 1, 2, 3, 4, 5, 6, 7], SS_EV = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], SS_FULL = range(12);
  S.push({
    level: 'mid', id: 'me-streaming-stack', title: 'Inside a Streaming Service: The Systems', pillar: 'Systems', file: 'streaming-stack.md',
    tag: 'A sample architecture: content flows <b>from a master file to a player</b>, and viewing data flows <b>back into recommendations and KPIs</b>.',
    code: ss.code,
    html:
      svg(SS_WIRE.map(function (r) { return wire('mdi-ss-' + r[0], 'M ' + r[1] + ' ' + r[2] + ' L ' + r[3] + ' ' + r[4], {}); }).join('')) +
      SS.map(function (r) { return I('mdi-ss-' + r[0], r[3], r[4], '<b>' + r[1] + '</b><small>' + r[2] + '</small>', { w: SS_W, h: SS_H, cls: 'mde-box ' + r[5] + ' hidden' }); }).join('') +
      I('mdi-ss-info', 0, 276, '', { w: 484, cls: 'mde-tbl mdi-ss-info blue hidden' }) +
      side('mdi-ss-side') +
      moral('mdi-ss-moral', 'Content flows out to screens; data flows back to decisions'),
    steps: [
      ssStep({ k: ['h1', 'c1'], say: 'Start with the <b>catalogue</b>: every title with its metadata, artwork and, from the rights system, the countries where it may be shown.',
        h: 'Catalogue (CMS)', li: ['A title missing from the avails must not appear in that country.', 'Good metadata (genre, cast, mood) feeds search and recommendations.'],
        on: ssOn([0]), pre: function (a) { ssAct(a, 0); }, wait: 3800 }),
      ssStep({ k: ['c2'], say: 'The studio delivers a high-quality <b>master</b> with audio tracks and subtitles. <b>QC</b> (quality control) checks it before anything else happens.',
        h: 'Ingest and QC', li: ['Checks: picture faults, audio sync, missing subtitles, wrong length.', 'A rejected master goes back to the supplier.'],
        on: ssOn([0, 1]), w: ssW([0]), pre: function (a) { ssAct(a, 1); } }),
      ssStep({ k: ['c3'], say: f('<b>Transcoding</b> makes {0} copies at different quality levels, the <b>ABR ladder</b>. One hour of content needs {1} MB in total.', LAD.length, num(LAD_MB)),
        h: 'ABR ladder', li: ['<b>ABR</b> = adaptive bitrate: the player picks the copy the network can carry.', 'More rungs means smoother playback but more storage and work.'],
        on: ssOn([0, 1, 2]) + ' mdi-ss-info', w: ssW([0, 1]), pre: function (a) { ssAct(a, 2); ssInfo(a, ladTable(), 'blue'); } }),
      ssStep({ k: ['c4', 'd4'], say: 'Each copy is cut into short <b>segments</b> (HLS or DASH format) and encrypted with <b>DRM</b>. Only an entitled player gets the key.',
        h: 'Packaging and DRM', li: ['Common DRM systems: Widevine, FairPlay and PlayReady.', 'The licence server asks billing: does this account have the right plan?'],
        on: ssOn(SS_SUP), w: ssW([0, 1, 2]), pre: function (a) { ssAct(a, 3); } }),
      ssStep({ k: ['h2', 'd1', 'd2'], say: f('At peak, {0} viewers × {1} Mbps = <b>{2} Gbps</b>. The <b>CDN</b> caches segments near viewers; with {3}% hits, the origin serves only {4} Gbps.', num(SS_VIEW), SS_AVG, SS_EDGE, SS_HIT, SS_ORG),
        h: 'Origin and CDN', li: ['<b>CDN</b> = content delivery network: servers close to viewers.', '<b>Cache hit ratio</b> is a key cost KPI: misses go back to the origin.'],
        on: ssOn(SS_DEL) + ' mdi-ss-info', w: ssW([0, 1, 2, 3, 4]), pre: function (a) { ssAct(a, 5); ssInfo(a, f('Edge traffic <b>{0} Gbps</b> · cache hit {1}% · origin <b>{2} Gbps</b>', SS_EDGE, SS_HIT, SS_ORG), 'green'); } }),
      ssStep({ k: ['d3'], say: 'The <b>player</b> measures the network every few seconds and switches rung: down when the train enters a tunnel, back up when it leaves.',
        h: 'Player', li: ['Viewers notice <b>rebuffering</b> far more than a small drop in quality.', 'Startup time and rebuffering ratio are quality KPIs.'],
        on: ssOn(SS_DEL), w: ssW([0, 1, 2, 3, 4, 5]), pre: function (a) { ssAct(a, 4); }, fx: function (a) { a.send('mdi-ss-cdn', 'mdi-ss-ply', '720p'); } }),
      ssStep({ k: ['d4'], say: '<b>Billing</b> (subscription management) holds plans, payments and trials, and tells the DRM licence server what each account may watch.',
        h: 'Billing and entitlement', li: ['A failed card payment should not cut a viewer off mid-episode: there is a grace period.', 'Plans, prices and trials differ by country.'],
        on: ssOn(SS_BIZ), w: ssW([0, 1, 2, 3, 4, 5, 6]), pre: function (a) { ssAct(a, 7); } }),
      ssStep({ k: ['h3', 'e1'], say: f('Every player sends <b>events</b>: play, pause, seek, stop, plus a heartbeat every {0} s. At peak that is <b>{1} events a second</b>.', SS_BEAT, num(SS_EPS)),
        h: 'Event stream', li: ['Events land in a <b>data warehouse</b> with the title, device and account.', 'Hours watched and completion rates come from these events.'],
        on: ssOn(SS_EV), w: ssW([0, 1, 2, 3, 4, 5, 6, 7, 8]), pre: function (a) { ssAct(a, 9); }, fx: function (a) { a.send('mdi-ss-evt', 'mdi-ss-dwh', 'play'); } }),
      ssStep({ k: ['e2'], say: 'The warehouse feeds <b>recommendations</b> (what to show each viewer) and <b>KPI dashboards</b> (churn, hours, cost per stream).',
        h: 'Takeaway', li: ['Supply chain: catalogue → ingest → transcode → package → CDN → player.', 'Data loop: events → warehouse → recommendations and KPIs.'],
        on: ssOn(SS_FULL) + ' mdi-ss-moral', w: SS_WID.join(' '), pre: function (a) { ssAct(a, -1); }, wait: 4000 })
    ]
  });

  /* ======================= 3. Subscriber KPIs ======================= */
  /* Lumen Stream (fictional), one month */
  var KP_START = 500000, KP_ADDS = 60000, KP_CHURN = 30000, KP_ARPU = 1200, KP_MKT = 540, KP_MARGIN = 50;   /* marketing ¥m, contribution % */
  var KP_END = KP_START + KP_ADDS - KP_CHURN, KP_NET = KP_ADDS - KP_CHURN;
  var KP_RATE = KP_CHURN * 100 / KP_START;                          /* % */
  var KP_REV = (KP_START + KP_END) / 2 * KP_ARPU / 1e6;            /* ¥m */
  var KP_CAC = KP_MKT * 1e6 / KP_ADDS;
  var KP_CONTRIB = KP_ARPU * KP_MARGIN / 100;
  var KP_PAY = KP_CAC / KP_CONTRIB;
  var kpLtv = function (rate) { return Math.round(KP_CONTRIB * 100 / rate); };
  var KP_LOW = [15, 3], KP_BETTER = 4;                             /* churn % of light and regular viewers; target churn % */
  if (KP_END !== 530000 || KP_NET !== 30000 || KP_RATE !== 6 || KP_REV !== 618 || KP_CAC !== 9000 || KP_PAY !== 15 ||
    kpLtv(KP_RATE) !== 10000 || kpLtv(KP_BETTER) !== 15000) throw new Error('me-kpi-funnel: data');
  var kp = notes('me-kpi-funnel', [
    ['h1', '# Lumen Stream · one month'],
    ['s1', f('Start {0} + gross adds {1} − churned {2}', num(KP_START), num(KP_ADDS), num(KP_CHURN))],
    ['s2', f('End {0} · net adds {1}', num(KP_END), num(KP_NET))],
    ['s3', f('Churn rate = churned ÷ start = {0}%', KP_RATE)],
    ['s4', f('Revenue = average subscribers × ARPU = ¥{0}m', KP_REV)],
    ['b1', ''],
    ['h2', '# Unit economics'],
    ['u1', f('CAC = marketing ÷ gross adds = ¥{0}', num(KP_CAC))],
    ['u2', f('Contribution = ARPU × {0}% = ¥{1} a month', KP_MARGIN, KP_CONTRIB)],
    ['u3', f('Payback = CAC ÷ contribution = {0} months', KP_PAY)],
    ['u4', f('LTV = contribution ÷ churn = ¥{0}', num(kpLtv(KP_RATE)))],
    ['b2', ''],
    ['h3', '# Engagement'],
    ['e1', f('Light viewers churn {0}% · regular {1}%', KP_LOW[0], KP_LOW[1])],
    ['take', '→ Net adds hide churn: read every KPI together']
  ]);
  var KP_X = 120, KP_PX = 340 / 560000;
  var kpX = function (v) { return KP_X + Math.round(v * KP_PX); };
  var KP_ROWS = [['Start', 0, KP_START, 'blue'], ['Gross adds', KP_START, KP_START + KP_ADDS, 'green'], ['Churned', KP_END, KP_START + KP_ADDS, 'red'], ['End', 0, KP_END, 'blue']];
  var KP_L = ids('mdi-kp-l', 4), KP_B = ids('mdi-kp-b', 4), KP_T = ids('mdi-kp-k', 4);
  var KP_ALL = KP_L.concat(KP_B, KP_T, ['mdi-kp-rev', 'mdi-kp-seg', 'mdi-kp-side', 'mdi-kp-moral']);
  var KP_VAL = [num(KP_START), '+' + num(KP_ADDS), '−' + num(KP_CHURN), num(KP_END)];
  var kpRows = function (n) { return KP_L.slice(0, n).concat(KP_B.slice(0, n)).join(' '); };
  /* tiles: [label, value, note]; st 0..3 how many are known; churn value can be the target */
  var kpTiles = function (a, st, target) {
    var r = target ? KP_BETTER : KP_RATE;
    var T = [['Churn', r + '%', target ? 'target' : 'monthly'], ['CAC', '¥' + num(KP_CAC), 'per new subscriber'],
      ['Payback', KP_PAY + ' mo', 'CAC ÷ contribution'], ['LTV ÷ CAC', (kpLtv(r) / KP_CAC).toFixed(1) + '×', '¥' + num(kpLtv(r)) + ' LTV']];
    T.forEach(function (t, k) { a.text('mdi-kp-k' + k, '<small>' + t[0] + '</small><b>' + (k < st ? t[1] : '?') + '</b><i>' + (k < st ? t[2] : '') + '</i>'); });
    tone(a, 'mdi-kp-k3', st > 3 ? (target ? 'amber' : 'red') : 'gray');
  };
  var KP_TILES = KP_T.join(' ');
  var kpStep = scene(kp, KP_ALL, [], 'mdi-kp-side');
  S.push({
    level: 'mid', id: 'me-kpi-funnel', title: 'Subscriber KPIs: Adds, Churn and Payback', pillar: 'KPIs', file: 'kpis.md',
    tag: 'A subscriber business is a <b>bucket with a leak</b>: gross adds pour in, churn drains out. <b>CAC, payback and LTV</b> say if growth pays.',
    code: kp.code,
    html:
      KP_ROWS.map(function (r, k) {
        var y = 12 + k * 38;
        return I('mdi-kp-l' + k, 0, y, r[0], { w: KP_X - 8, h: 30, cls: 'mde-blab hidden' }) +
          I('mdi-kp-b' + k, kpX(r[1]), y, '<span>' + KP_VAL[k] + '</span>', { w: kpX(r[2]) - kpX(r[1]), h: 30, cls: 'mde-bar ' + r[3] + ' hidden' });
      }).join('') +
      I('mdi-kp-rev', 0, 170, f('Revenue ≈ ({0} + {1}) ÷ 2 × ¥{2} = <b>¥{3}m</b>', num(KP_START), num(KP_END), num(KP_ARPU), KP_REV), { w: 486, cls: 'mde-tag blue hidden' }) +
      KP_T.map(function (id, k) { return I(id, k * 122, 218, '', { w: 114, cls: 'mde-kpi gray hidden' }); }).join('') +
      I('mdi-kp-seg', 0, 330, '', { w: 486, cls: 'mde-tag amber hidden' }) +
      side('mdi-kp-side') +
      moral('mdi-kp-moral', 'Growth only pays when users stay longer than the payback period'),
    steps: [
      kpStep({ k: ['h1', 's1'], say: f('Lumen Stream starts the month with <b>{0}</b> subscribers.', num(KP_START)),
        h: 'The subscriber base', li: ['Count paying subscribers; report free trials separately.', 'Every KPI here is measured monthly.'],
        on: kpRows(1), pre: function (a) { kpTiles(a, 0); }, wait: 3400 }),
      kpStep({ k: ['s1', 's2'], say: f('<b>{0}</b> sign up (gross adds) and <b>{1}</b> cancel (churn). The month ends at {2}: <b>net adds {3}</b>.', num(KP_ADDS), num(KP_CHURN), num(KP_END), num(KP_NET)),
        h: 'Gross adds vs net adds', li: ['Net adds = gross adds − churned.', 'A big launch can hide a growing leak: always show both.'],
        on: kpRows(4), pre: function (a) { kpTiles(a, 0); }, fx: function (a) { a.flash('mdi-kp-b2'); } }),
      kpStep({ k: ['s3'], say: f('<b>Churn rate</b> = churned ÷ start = {0} ÷ {1} = <b>{2}%</b> a month. At that rate the average subscriber stays about 17 months.', num(KP_CHURN), num(KP_START), KP_RATE),
        h: 'Churn rate', li: ['Average lifetime ≈ 1 ÷ churn = 1 ÷ 6% ≈ 16.7 months.', '<b>Voluntary</b> churn (cancels) differs from <b>involuntary</b> churn (failed payments).'],
        on: kpRows(4) + ' ' + KP_TILES, pre: function (a) { kpTiles(a, 1); } }),
      kpStep({ k: ['s4'], say: f('Revenue uses the <b>average</b> base: ({0} + {1}) ÷ 2 × ¥{2} ARPU = <b>¥{3}m</b>.', num(KP_START), num(KP_END), num(KP_ARPU), KP_REV),
        h: 'Revenue', li: ['ARPU moves with price rises, plan mix and discounts.', 'Annual plans paid up front are recognised month by month.'],
        on: kpRows(4) + ' mdi-kp-rev ' + KP_TILES, pre: function (a) { kpTiles(a, 1); } }),
      kpStep({ k: ['h2', 'u1'], say: f('Marketing cost ¥{0}m to win {1} sign-ups: <b>CAC</b> (customer acquisition cost) = <b>¥{2}</b> each.', KP_MKT, num(KP_ADDS), num(KP_CAC)),
        h: 'CAC', li: ['Include ads, free-trial cost and partner fees.', 'CAC rises when you chase harder-to-win viewers.'],
        on: kpRows(4) + ' mdi-kp-rev ' + KP_TILES, pre: function (a) { kpTiles(a, 2); } }),
      kpStep({ k: ['u2', 'u3'], say: f('After content and delivery costs, each subscriber leaves ¥{0} a month. <b>Payback</b> = ¥{1} ÷ ¥{0} = <b>{2} months</b>.', KP_CONTRIB, num(KP_CAC), KP_PAY),
        h: 'Payback period', li: [f('Contribution = ARPU × {0}% = ¥{1}.', KP_MARGIN, KP_CONTRIB), 'A subscriber who leaves before month 15 lost money.'],
        on: kpRows(4) + ' mdi-kp-rev ' + KP_TILES, pre: function (a) { kpTiles(a, 3); } }),
      kpStep({ k: ['u4'], say: f('<b>LTV</b> = ¥{0} ÷ {1}% = ¥{2}, only <b>{3}×</b> CAC. Growth here barely pays for itself.', KP_CONTRIB, KP_RATE, num(kpLtv(KP_RATE)), (kpLtv(KP_RATE) / KP_CAC).toFixed(1)),
        h: 'LTV vs CAC', li: ['LTV = lifetime value: contribution over the average lifetime.', 'Many teams aim for LTV of about 3× CAC or more.'],
        on: kpRows(4) + ' mdi-kp-rev ' + KP_TILES, pre: function (a) { kpTiles(a, 4); }, fx: function (a) { a.flash('mdi-kp-k3'); } }),
      kpStep({ k: ['h3', 'e1'], say: f('The data shows where to act: <b>light viewers</b> churn {0}% a month, regular viewers only {1}%. Engagement predicts churn.', KP_LOW[0], KP_LOW[1]),
        h: 'Engagement', li: [f('Cutting churn to {0}% lifts LTV to ¥{1}: {2}× CAC.', KP_BETTER, num(kpLtv(KP_BETTER)), (kpLtv(KP_BETTER) / KP_CAC).toFixed(1)), 'Levers: better recommendations, new episodes weekly, annual plans.'],
        on: kpRows(4) + ' mdi-kp-rev mdi-kp-seg ' + KP_TILES, pre: function (a) { kpTiles(a, 4, true); a.text('mdi-kp-seg', f('Light viewers churn <b>{0}%</b> · regular viewers <b>{1}%</b>', KP_LOW[0], KP_LOW[1])); } }),
      kpStep({ k: ['take'], say: 'Read the KPIs <b>together</b>: net adds, churn, ARPU, CAC, payback and LTV. Any one alone can mislead.',
        h: 'Takeaway', li: ['Bucket: gross adds in, churn out.', 'Unit economics: CAC paid back by contribution, before the user leaves.'],
        on: kpRows(4) + ' mdi-kp-rev mdi-kp-seg mdi-kp-moral ' + KP_TILES, pre: function (a) { kpTiles(a, 4, true); a.text('mdi-kp-seg', f('Light viewers churn <b>{0}%</b> · regular viewers <b>{1}%</b>', KP_LOW[0], KP_LOW[1])); }, wait: 4000 })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'me-windows': {
      facts: [['Window', 'A period when a title is available in one way (cinema, rental, subscription, free TV)'], ['Exclusivity', 'Only one licensee may use the right in that territory and period'],
        ['Holdback', 'A right that must stay closed for a time to protect another window'], ['Avails', 'The rights still open to sell, by territory, media and date'],
        ['Rights management system', 'Stores every deal and checks new requests for conflicts']],
      pitfalls: ['Tracking deals in spreadsheets and selling the same exclusive right twice.',
        'Forgetting holdbacks and launching on free TV while a paid window is still running.',
        'Ignoring language and subtitle rights, which can be licensed separately.'],
      uses: ['Planning the release of a film or series across countries.', 'Answering "can we stream this title in Taiwan next month?" in minutes, not days.'],
      interview: [{ q: 'Why have release windows become shorter?', a: 'Streaming services want new titles quickly, marketing is cheaper when windows are close together, and piracy grows when a title is unavailable for a long time. The trade-off is less money from the earlier, premium windows.' }]
    },
    'me-streaming-stack': {
      facts: [['Mezzanine / master', 'The high-quality source file a studio delivers'], ['ABR ladder', 'The set of renditions at different bitrates'],
        ['HLS / DASH', 'Common formats that cut video into short segments for adaptive streaming'], ['DRM', 'Digital rights management: encryption plus a licence server'],
        ['Cache hit ratio', 'Share of requests a CDN answers without going back to the origin']],
      pitfalls: ['One ladder for all content: animation and live sport need different bitrates.',
        'Letting the catalogue show titles outside their avails.',
        'Tracking only sign-ups and ignoring playback quality, which drives churn.'],
      uses: ['Drawing the target architecture for a new streaming launch.', 'Finding where delivery cost comes from (CDN traffic, storage, transcoding).'],
      interview: [{ q: 'A viewer complains a show keeps buffering. Where do you look?', a: 'Player metrics first (startup time, rebuffering, chosen bitrate), then the CDN (cache hit ratio, errors in that region), then the origin and the ladder. Compare with other viewers on the same network and device to narrow it down.' }]
    },
    'me-kpi-funnel': {
      facts: [['Gross adds', 'New subscribers in the period'], ['Net adds', 'Gross adds minus churned subscribers'],
        ['CAC', 'Customer acquisition cost: marketing ÷ gross adds'], ['Payback period', 'Months of contribution needed to earn back CAC'],
        ['LTV', 'Lifetime value: contribution ÷ churn rate']],
      pitfalls: ['Reporting net adds only, so rising churn stays hidden behind big launches.',
        'Counting free trials as paying subscribers.',
        'Comparing LTV with CAC using revenue instead of contribution.'],
      uses: ['A monthly board dashboard for a streaming or app business.', 'Deciding how much marketing budget is safe to spend.'],
      interview: [{ q: 'Net adds are up but revenue is flat. What could explain it?', a: 'ARPU may be falling: more users on cheaper or ad tiers, discounts, or growth in lower-price countries. Check plan mix, promotions and churn by tier, not just the subscriber count.' }]
    }
  });
})();
