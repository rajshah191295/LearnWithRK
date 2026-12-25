/* Smart Cities track: Advanced lessons (level 'adv').
 * Regulation, risk and AI: camera privacy (Japan's APPI, edge counting, small-cell suppression), securing a large
 * device fleet (segmentation, risk scores), an AI flood warning (misses vs false alarms), and a digital twin that
 * tests a signal-timing change before it is built.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their lines by key with N.at('key').
 * Every step paints its full end state (paint/wires), so a deep link or a jump lands on the same picture.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Laws and programmes are described as of 2026, by structure only. General education, not legal advice.
 * People, cities, companies and figures are fictional examples; prices are example prices.
 * CSS: advanced.css (ids smc3-); the shared kit (smc-) is in core.css. */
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
  var sideSet = function (a, id, title, lines) { a.text(id, hd(title) + lines.map(function (l) { return li(l); }).join('')); };

  var S = [];

  /* ======================= 9. Cameras and personal data ======================= */
  /* people counted per zone of Aokawa Station square, 08:00-09:00; cells under PV_MIN are not published */
  var PV_N = [412, 87, 6, 155, 3, 240], PV_MIN = 10, PV_DAYS = 30;
  var PV_ZN = ['A', 'B', 'C', 'D', 'E', 'F'];
  var PV_TOT = sum(PV_N), PV_SUP = PV_N.filter(function (n) { return n < PV_MIN; }).length;
  if (PV_TOT !== 903 || PV_SUP !== 2 || PV_N.length !== PV_ZN.length) throw new Error('sc-privacy: data');
  var pv = notes('sc-privacy', [
    ['h1', '# Station square crowd counts'],
    ['q1', 'Need: how many people, where, when'],
    ['q2', 'Not needed: who they are'],
    ['b1', ''],
    ['h2', '# Two designs'],
    ['o1', f('Cloud video: stream everything, keep {0} days', PV_DAYS)],
    ['o2', 'Edge counting: count on the pole, delete frames'],
    ['b2', ''],
    ['h3', '# Rules (Japan, as of 2026)'],
    ['r1', 'Images that identify a person are personal information (APPI)'],
    ['r2', 'State the purpose · post signs · list the cameras'],
    ['r3', 'A new purpose needs a new decision'],
    ['b3', ''],
    ['h4', '# Publish counts safely'],
    ['s1', f('Cells under {0} shown as "<{0}"', PV_MIN)],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Collect counts, not faces']
  ]);
  var PV_R1 = ['smc3-pv-a0', 'smc3-pv-a1', 'smc3-pv-a2'], PV_R2 = ['smc3-pv-e0', 'smc3-pv-e1', 'smc3-pv-e2'];
  var PV_Z = ids('smc3-pv-z', 6);
  var PV_W = ['smc3-pv-wa0', 'smc3-pv-wa1', 'smc3-pv-we0', 'smc3-pv-we1'];
  var PV_ALL = PV_R1.concat(PV_R2, PV_Z, ['smc3-pv-c1', 'smc3-pv-c2', 'smc3-pv-ct', 'smc3-pv-sign', 'smc3-pv-sup', 'smc3-pv-creep', 'smc3-pv-tot', 'smc3-pv-side', 'smc3-pv-moral']);
  var PV_ROW1 = 'smc3-pv-c1 ' + PV_R1.join(' '), PV_ROW2 = 'smc3-pv-c2 ' + PV_R2.join(' ');
  var PV_CELLS = 'smc3-pv-ct ' + PV_Z.join(' ');
  var pvCells = function (a, safe) {
    PV_N.forEach(function (n, k) {
      var hide = safe && n < PV_MIN;
      a.text('smc3-pv-z' + k, bt(f('Zone {0}', PV_ZN[k]), hide ? f('<{0}', PV_MIN) : num(n)));
      tone(a, 'smc3-pv-z' + k, hide ? 'amber' : 'blue');
    });
  };
  var pvTones = function (a, r1, r2) { tone(a, PV_R1.join(' '), r1); tone(a, PV_R2.join(' '), r2); };
  S.push({
    level: 'adv', id: 'sc-privacy', title: 'Cameras and Personal Data', pillar: 'Privacy', file: 'privacy.md',
    tag: 'Decide the question first. If the city needs <b>how many</b>, not <b>who</b>, count at the camera and never store faces.',
    code: pv.code,
    html: svg(wire('smc3-pv-wa0', 'M 120 64 L 168 64', { cls: 'smc-red' }) + wire('smc3-pv-wa1', 'M 320 64 L 368 64', { cls: 'smc-red' }) +
      wire('smc3-pv-we0', 'M 120 162 L 168 162', { cls: 'smc-green' }) + wire('smc3-pv-we1', 'M 320 162 L 368 162', { cls: 'smc-green' })) +
      I('smc3-pv-c1', 20, 12, 'Design 1 · send video to the cloud', { w: 470, cls: 'smc-cap hidden' }) +
      box('smc3-pv-a0', 20, 36, 100, 56, bt('Camera', 'full video'), 'gray') +
      box('smc3-pv-a1', 170, 36, 150, 56, bt('Cloud store', f('video kept {0} days', PV_DAYS)), 'gray') +
      box('smc3-pv-a2', 370, 36, 120, 56, bt('Viewers', 'staff and vendor'), 'gray') +
      I('smc3-pv-c2', 20, 110, 'Design 2 · count at the edge', { w: 470, cls: 'smc-cap hidden' }) +
      box('smc3-pv-e0', 20, 134, 100, 56, bt('Camera', 'frames stay on the pole'), 'gray') +
      box('smc3-pv-e1', 170, 134, 150, 56, bt('Edge AI box', 'counts, then deletes'), 'gray') +
      box('smc3-pv-e2', 370, 134, 120, 56, bt('Platform', 'counts only'), 'gray') +
      I('smc3-pv-ct', 20, 204, 'People per zone, 08:00–09:00', { w: 470, cls: 'smc-cap hidden' }) +
      PV_Z.map(function (id, k) { return box(id, 20 + k * 79, 226, 72, 58, '', 'blue'); }).join('') +
      tag('smc3-pv-sign', 20, 300, 470, 'Sign at the square: "Cameras count people for crowd safety. No faces are stored. Questions: City IT office."', 'purple') +
      tag('smc3-pv-sup', 20, 300, 470, f('{0} small cells are shown as "<{1}", so no single person can be picked out.', PV_SUP, PV_MIN), 'amber') +
      I('smc3-pv-creep', 20, 300, 'Request: "Search the video for this face." New purpose → new decision, legal basis and public notice.', { w: 470, h: 52, cls: 'smc-alert hidden' }) +
      tag('smc3-pv-tot', 20, 360, 470, f('Total {0} people · no names, no faces, no tracks', PV_TOT), 'green') +
      side('smc3-pv-side') +
      moral('smc3-pv-moral', 'Collect counts, not faces'),
    steps: [
      { line: pv.at('h1', 'q1', 'q2'), say: 'Aokawa wants to know how crowded the station square gets during events. The question is <b>how many, where and when</b>, not who.', run: function (a) {
        pvTones(a, 'gray', 'gray'); pvCells(a, false);
        sideSet(a, 'smc3-pv-side', 'Start with the question', ['Crowd safety at festivals and rush hour.', 'Needs counts per zone, per minute.', 'Does <b>not</b> need names, faces or paths.']);
        paint(a, PV_ALL, PV_CELLS + ' smc3-pv-side'); wires(a, PV_W, '');
      }, wait: 3800 },
      { line: pv.at('h2', 'o1'), say: f('Design 1 streams all video to the cloud and keeps it {0} days. Every face is stored and many people can watch it: <b>high risk</b>.', PV_DAYS), run: function (a) {
        pvTones(a, 'red', 'gray'); pvCells(a, false);
        sideSet(a, 'smc3-pv-side', 'Design 1 risks', ['A leak exposes thousands of identifiable people.', 'Staff and vendor can browse footage.', 'Network and storage cost is high too.']);
        paint(a, PV_ALL, PV_ROW1 + ' smc3-pv-side'); wires(a, PV_W, 'smc3-pv-wa0 smc3-pv-wa1');
        a.flash(PV_R1.join(' '));
      }, wait: 4000 },
      { line: pv.at('o2'), say: 'Design 2 runs the AI <b>on the pole</b>. It counts people in each frame, deletes the frame, and sends only numbers.', run: function (a) {
        pvTones(a, 'red', 'green'); pvCells(a, false);
        sideSet(a, 'smc3-pv-side', 'Privacy by design', ['No video leaves the device.', 'Only counts reach the platform.', 'Less data to protect, and a cheaper network.']);
        paint(a, PV_ALL, PV_ROW1 + ' ' + PV_ROW2 + ' smc3-pv-side'); wires(a, PV_W, PV_W.join(' '));
        a.send('smc3-pv-e1', 'smc3-pv-e2', '412');
      }, wait: 4000 },
      { line: pv.at('h3', 'r1'), say: 'In Japan, camera images that can identify a person are <b>personal information</b> under the APPI. Since 2023 local governments follow the same national rules.', run: function (a) {
        pvTones(a, 'red', 'green'); pvCells(a, false);
        sideSet(a, 'smc3-pv-side', 'APPI basics (as of 2026)', ['Act on the Protection of Personal Information.', 'Specify the purpose and keep to it.', 'Protect the data; limit who can see it.', 'General education, not legal advice.']);
        paint(a, PV_ALL, PV_ROW1 + ' ' + PV_ROW2 + ' smc3-pv-side'); wires(a, PV_W, PV_W.join(' '));
      }, wait: 4200 },
      { line: pv.at('r2'), say: 'Be open about it: a <b>sign</b> at the square, a public list of cameras and their purpose, and a contact for questions.', run: function (a) {
        pvTones(a, 'gray', 'green'); pvCells(a, false);
        sideSet(a, 'smc3-pv-side', 'Transparency', ['Signs where people are filmed.', 'A published camera list: place, purpose, data kept.', 'Explain it to residents before launch, not after.']);
        paint(a, PV_ALL, PV_ROW2 + ' smc3-pv-sign smc3-pv-side'); wires(a, PV_W, 'smc3-pv-we0 smc3-pv-we1');
        a.flash('smc3-pv-sign');
      }, wait: 4000 },
      { line: pv.at('o2', 'q1'), say: f('The platform receives counts per zone. One hour, six zones: <b>{0}</b> people in total, and nothing else.', PV_TOT), run: function (a) {
        pvTones(a, 'gray', 'green'); pvCells(a, false);
        sideSet(a, 'smc3-pv-side', 'What is stored', ['Zone, minute, count.', 'No images, no faces, no IDs.', 'Enough for crowd alerts and event planning.']);
        paint(a, PV_ALL, PV_ROW2 + ' ' + PV_CELLS + ' smc3-pv-tot smc3-pv-side'); wires(a, PV_W, 'smc3-pv-we0 smc3-pv-we1');
      }, wait: 3800 },
      { line: pv.at('h4', 's1'), say: f('Before publishing as open data, hide <b>small cells</b>. Zones with {0} or {1} people are shown as "<{2}", so nobody can be singled out.', PV_N[2], PV_N[4], PV_MIN), run: function (a) {
        pvTones(a, 'gray', 'green'); pvCells(a, true);
        sideSet(a, 'smc3-pv-side', 'Small-cell suppression', ['A count of 1 at 3 a.m. can point to one person.', f('Publish only counts of {0} or more.', PV_MIN), 'Statistics offices use similar rules.']);
        paint(a, PV_ALL, PV_CELLS + ' smc3-pv-sup smc3-pv-tot smc3-pv-side'); wires(a, PV_W, '');
        a.flash('smc3-pv-z2 smc3-pv-z4');
      }, wait: 4200 },
      { line: pv.at('r3'), say: 'Later, someone asks the system to <b>find one face</b>. That is a new purpose: it needs its own decision, legal basis and public notice.', run: function (a) {
        pvTones(a, 'gray', 'green'); pvCells(a, true);
        sideSet(a, 'smc3-pv-side', 'Function creep', ['Systems built for one purpose get asked to do more.', 'Design 2 cannot do it: there is no video to search.', 'Write the purpose into the contract and the policy.']);
        paint(a, PV_ALL, PV_ROW2 + ' ' + PV_CELLS + ' smc3-pv-creep smc3-pv-side'); wires(a, PV_W, 'smc3-pv-we0 smc3-pv-we1');
        a.flash('smc3-pv-creep');
      }, wait: 4200 },
      { line: pv.at('h5', 't1'), say: 'Takeaway: ask what you really need. Counts answer most city questions, and <b>data you never collect cannot leak</b>.', run: function (a) {
        pvTones(a, 'gray', 'green'); pvCells(a, true);
        sideSet(a, 'smc3-pv-side', 'Before any camera', ['What question? Counts or identities?', 'Process at the edge where you can.', 'Purpose, signs, list, retention: written down.']);
        paint(a, PV_ALL, PV_ROW2 + ' ' + PV_CELLS + ' smc3-pv-tot smc3-pv-side smc3-pv-moral'); wires(a, PV_W, 'smc3-pv-we0 smc3-pv-we1');
      }, wait: 4000 }
    ]
  });

  /* ======================= 10. Securing thousands of devices ======================= */
  var CY_FLEET = [['Streetlights', 8000], ['Bin sensors', 2400], ['Cameras', 600], ['River sensors', 120], ['Signals', 80]];
  var CY_N = sum(CY_FLEET.map(function (r) { return r[1]; }));
  /* [risk, likelihood before, impact, likelihood after] on 1-5 scales */
  var CY_RISK = [['Default passwords on cameras', 4, 3, 2], ['Flat network reaches signals', 3, 5, 1], ['Unpatched gateways', 4, 4, 2], ['Vendor remote access always on', 3, 4, 1]];
  var CY_B = CY_RISK.map(function (r) { return r[1] * r[2]; }), CY_A = CY_RISK.map(function (r) { return r[3] * r[2]; });
  var CY_TB = sum(CY_B), CY_TA = sum(CY_A), CY_CUT = Math.round(100 * (CY_TB - CY_TA) / CY_TB);
  if (CY_N !== 11200 || CY_TB !== 55 || CY_TA !== 23 || CY_CUT !== 58) throw new Error('sc-cyber: data');
  var cy = notes('sc-cyber', [
    ['h1', '# Aokawa device fleet'],
    ['f1', f('{0} devices on the city network', num(CY_N))],
    ['f2', 'Live 10–15 years, outdoors, hard to patch'],
    ['b1', ''],
    ['h2', '# One attack path'],
    ['a1', 'Scan → camera with default password'],
    ['a2', 'Flat network → traffic signals'],
    ['b2', ''],
    ['h3', '# Controls'],
    ['c1', 'Segment: zones with firewalls between'],
    ['c2', 'Basics: unique passwords, patches, no unused services'],
    ['c3', 'Vendor access only on request, logged'],
    ['c4', 'Monitor: asset register + unusual traffic alerts'],
    ['b3', ''],
    ['h4', '# Risk score = likelihood × impact'],
    ['s1', f('Total before {0} → after {1} (−{2}%)', CY_TB, CY_TA, CY_CUT)],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Segment, do the basics, buy secure devices']
  ]);
  var CY_D = ids('smc3-cy-d', 5);
  var CY_W = ['smc3-cy-w0', 'smc3-cy-w1', 'smc3-cy-w2'];
  var CY_ALL = CY_D.concat(['smc3-cy-net', 'smc3-cy-flat', 'smc3-cy-za', 'smc3-cy-zb', 'smc3-cy-x', 'smc3-cy-mon', 'smc3-cy-tbl', 'smc3-cy-k0', 'smc3-cy-k1', 'smc3-cy-k2', 'smc3-cy-side', 'smc3-cy-moral']);
  var CY_FL = CY_D.join(' ');
  var cyTable = function (after) {
    var rows = CY_RISK.map(function (r, k) {
      return '<tr><td>' + r[0] + '</td><td class="n">' + f('{0} × {1} = {2}', r[1], r[2], CY_B[k]) + '</td><td class="n">' +
        (after ? f('{0} × {1} = {2}', r[3], r[2], CY_A[k]) : '–') + '</td></tr>';
    }).join('');
    return '<table><tr><th>Risk</th><th class="n">Before</th><th class="n">After</th></tr>' + rows +
      '<tr class="smc-hl"><td>Total</td><td class="n">' + CY_TB + '</td><td class="n">' + (after ? CY_TA : '–') + '</td></tr></table>';
  };
  var cyTones = function (a, cam, sig) {
    tone(a, 'smc3-cy-d0 smc3-cy-d1 smc3-cy-d3', 'blue');
    tone(a, 'smc3-cy-d2', cam); tone(a, 'smc3-cy-d4', sig);
  };
  S.push({
    level: 'adv', id: 'sc-cyber', title: 'Securing Thousands of City Devices', pillar: 'Security', file: 'security.md',
    tag: 'One weak camera on a flat network can reach the traffic signals. <b>Segment</b> the network and get the basics right.',
    code: cy.code,
    html: svg(wire('smc3-cy-w0', 'M 160 45 L 255 45 L 255 120', { cls: 'smc-red' }) +
      wire('smc3-cy-w1', 'M 255 180 L 255 214 L 447 214 L 447 180', { cls: 'smc-red' }) +
      wire('smc3-cy-w2', 'M 255 180 L 255 214 L 380 214', { cls: 'smc-red', marker: 'none' })) +
      box('smc3-cy-net', 20, 20, 140, 50, bt('Internet', 'attackers scan'), 'red') +
      CY_FLEET.map(function (r, k) { return box('smc3-cy-d' + k, 20 + k * 96, 120, 86, 60, bt(r[0], num(r[1])), 'blue'); }).join('') +
      I('smc3-cy-flat', 20, 236, 'One flat device network: everything can reach everything', { w: 470, cls: 'smc-band hidden' }) +
      I('smc3-cy-za', 20, 236, 'Sensor zone', { w: 366, cls: 'smc3-zone hidden' }) +
      I('smc3-cy-zb', 400, 236, 'Signal zone', { w: 90, cls: 'smc3-zone smc3-zsig hidden' }) +
      tag('smc3-cy-x', 290, 270, 200, '✕ Firewall blocks the path', 'green') +
      I('smc3-cy-mon', 20, 310, 'Alert: camera C-0412 is sending data to an unknown address. Isolate it and check.', { w: 470, h: 48, cls: 'smc-alert hidden' }) +
      I('smc3-cy-tbl', 20, 20, '', { w: 470, cls: 'smc-tbl hidden' }) +
      I('smc3-cy-k0', 20, 240, '<small>Risk before</small><b>' + CY_TB + '</b><i>sum of 4 scores</i>', { w: 150, cls: 'smc-kpi red hidden' }) +
      I('smc3-cy-k1', 180, 240, '<small>Risk after</small><b>' + CY_TA + '</b><i>with the controls</i>', { w: 150, cls: 'smc-kpi green hidden' }) +
      I('smc3-cy-k2', 340, 240, '<small>Reduction</small><b>' + f('{0}%', CY_CUT) + '</b><i>not zero: keep watching</i>', { w: 150, cls: 'smc-kpi blue hidden' }) +
      side('smc3-cy-side') +
      moral('smc3-cy-moral', 'Segment, do the basics, buy secure devices'),
    steps: [
      { line: cy.at('h1', 'f1'), say: f('Aokawa now runs <b>{0}</b> connected devices: lights, bin sensors, cameras, river sensors and traffic signals.', num(CY_N)), run: function (a) {
        cyTones(a, 'blue', 'blue');
        sideSet(a, 'smc3-cy-side', 'A large fleet', ['Each device is a small computer.', 'Each one is a possible way in.', 'An asset register lists them all.']);
        paint(a, CY_ALL, CY_FL + ' smc3-cy-side'); wires(a, CY_W, '');
      }, wait: 3800 },
      { line: cy.at('f2'), say: 'City devices are <b>operational technology</b>: they live 10–15 years, sit outdoors where anyone can touch them, and are hard to patch.', run: function (a) {
        cyTones(a, 'blue', 'blue');
        sideSet(a, 'smc3-cy-side', 'Not like office IT', ['Long life, old software.', 'Physical access on the street.', 'A failure can affect safety, not just data.']);
        paint(a, CY_ALL, CY_FL + ' smc3-cy-flat smc3-cy-side'); wires(a, CY_W, '');
      }, wait: 4000 },
      { line: cy.at('h2', 'a1'), say: 'An attacker scans the internet and finds a camera still using its <b>factory password</b>. Logging in takes seconds.', run: function (a) {
        cyTones(a, 'red', 'blue');
        sideSet(a, 'smc3-cy-side', 'Step 1: the way in', ['Default passwords are public in manuals.', 'Search tools list exposed devices.', 'One weak device is enough.']);
        paint(a, CY_ALL, 'smc3-cy-net ' + CY_FL + ' smc3-cy-flat smc3-cy-side'); wires(a, CY_W, 'smc3-cy-w0');
        a.flash('smc3-cy-d2');
      }, wait: 4000 },
      { line: cy.at('a2'), say: 'The network is <b>flat</b>, so from the camera the attacker can reach the signal controllers. A camera hack becomes a road-safety problem.', run: function (a) {
        cyTones(a, 'red', 'red');
        sideSet(a, 'smc3-cy-side', 'Step 2: moving sideways', ['Nothing stops traffic between device types.', 'Signals, the most critical devices, are exposed.', 'This is called lateral movement.']);
        paint(a, CY_ALL, 'smc3-cy-net ' + CY_FL + ' smc3-cy-flat smc3-cy-side'); wires(a, CY_W, 'smc3-cy-w0 smc3-cy-w1');
        a.flash('smc3-cy-d4');
      }, wait: 4200 },
      { line: cy.at('h3', 'c1'), say: '<b>Segment</b> the network: signals get their own zone, and a firewall allows only the flows they need. The path is blocked.', run: function (a) {
        cyTones(a, 'red', 'green');
        sideSet(a, 'smc3-cy-side', 'Segmentation', ['Group devices by risk and purpose.', 'Allow only listed flows between zones.', 'A break-in stays in one zone.']);
        paint(a, CY_ALL, 'smc3-cy-net ' + CY_FL + ' smc3-cy-za smc3-cy-zb smc3-cy-x smc3-cy-side'); wires(a, CY_W, 'smc3-cy-w0 smc3-cy-w2');
        a.flash('smc3-cy-x');
      }, wait: 4200 },
      { line: cy.at('c2', 'c3'), say: 'Then the <b>basics</b>: a unique password per device, a patch schedule, unused services off, and vendor access only when asked for, with logs.', run: function (a) {
        cyTones(a, 'blue', 'green');
        sideSet(a, 'smc3-cy-side', 'Basics that stop most attacks', ['Unique credentials, changed at install.', 'Patch gateways and cameras on a schedule.', 'Remote vendor access: switched on per job.']);
        paint(a, CY_ALL, 'smc3-cy-net ' + CY_FL + ' smc3-cy-za smc3-cy-zb smc3-cy-side'); wires(a, CY_W, '');
      }, wait: 4000 },
      { line: cy.at('c4'), say: 'You cannot protect what you cannot see. With an asset register, the platform can <b>alert</b> when a device talks to an unknown address.', run: function (a) {
        cyTones(a, 'amber', 'green');
        sideSet(a, 'smc3-cy-side', 'Monitoring', ['Know each device\'s normal traffic.', 'Alert on anything new.', 'A runbook says who isolates it, and how fast.']);
        paint(a, CY_ALL, CY_FL + ' smc3-cy-za smc3-cy-zb smc3-cy-mon smc3-cy-side'); wires(a, CY_W, '');
        a.flash('smc3-cy-mon');
      }, wait: 4000 },
      { line: cy.at('h4'), say: f('Score each risk as <b>likelihood × impact</b>, on 1–5 scales. Before the controls the four risks add up to {0}.', CY_TB), run: function (a) {
        a.text('smc3-cy-tbl', cyTable(false));
        sideSet(a, 'smc3-cy-side', 'A simple risk register', ['Likelihood: how easy, how often.', 'Impact: harm to safety, service and trust.', 'Signals score high on impact.']);
        paint(a, CY_ALL, 'smc3-cy-tbl smc3-cy-k0 smc3-cy-side'); wires(a, CY_W, '');
      }, wait: 4000 },
      { line: cy.at('s1'), say: f('The controls mostly cut <b>likelihood</b>; impact stays. Total risk falls from {0} to {1}, about {2}% lower.', CY_TB, CY_TA, CY_CUT), run: function (a) {
        a.text('smc3-cy-tbl', cyTable(true));
        sideSet(a, 'smc3-cy-side', 'Read the table', ['The flat network fell most: 15 → 5.', 'Impact rarely changes; likelihood does.', 'Review the register every quarter.']);
        paint(a, CY_ALL, 'smc3-cy-tbl smc3-cy-k0 smc3-cy-k1 smc3-cy-k2 smc3-cy-side'); wires(a, CY_W, '');
        a.flash('smc3-cy-k1');
      }, wait: 4200 },
      { line: cy.at('h5', 't1'), say: 'Takeaway: segment the network, do the basics, and write security into the <b>tender</b>: no default passwords, a support period, patch promises.', run: function (a) {
        a.text('smc3-cy-tbl', cyTable(true));
        sideSet(a, 'smc3-cy-side', 'Buy secure', ['Support and patches for the device\'s whole life.', 'No shared or default passwords.', 'A way to report and fix weaknesses.']);
        paint(a, CY_ALL, 'smc3-cy-tbl smc3-cy-k0 smc3-cy-k1 smc3-cy-k2 smc3-cy-side smc3-cy-moral'); wires(a, CY_W, '');
      }, wait: 4000 }
    ]
  });
  /* step 9 names the flat-network row (15 -> 5) in its text */
  if (CY_B[1] !== 15 || CY_A[1] !== 5) throw new Error('sc-cyber: table text');

  /* ======================= 11. AI flood warning ======================= */
  /* 60 heavy-rain nights over three seasons, 12 of them the river passed the warning level.
     [hits, misses, false alarms, correct quiet] for two alert thresholds */
  var FL_T = { hi: { p: 70, c: [8, 4, 3, 45] }, lo: { p: 40, c: [11, 1, 10, 38] } };
  var FL_TONIGHT = 55, FL_NIGHTS = 60, FL_EVENTS = 12;
  var flRate = function (c) { return { rec: Math.round(100 * c[0] / (c[0] + c[1])), pre: Math.round(100 * c[0] / (c[0] + c[2])) }; };
  var FL_RH = flRate(FL_T.hi.c), FL_RL = flRate(FL_T.lo.c);
  [FL_T.hi, FL_T.lo].forEach(function (t) { if (sum(t.c) !== FL_NIGHTS || t.c[0] + t.c[1] !== FL_EVENTS) throw new Error('sc-flood-ai: counts'); });
  if (FL_RH.rec !== 67 || FL_RH.pre !== 73 || FL_RL.rec !== 92 || FL_RL.pre !== 52) throw new Error('sc-flood-ai: rates');
  var fl = notes('sc-flood-ai', [
    ['h1', '# Aokawa river warning'],
    ['p1', 'Residents need about 3 hours to evacuate'],
    ['i1', 'Inputs: river levels, rain forecast, soil wetness'],
    ['i2', 'Output: chance of passing the warning level in 3 h'],
    ['b1', ''],
    ['h2', f('# Test on {0} heavy-rain nights ({1} floods)', FL_NIGHTS, FL_EVENTS)],
    ['k1', f('Alert at {0}%: {1} misses · {2} false alarms', FL_T.hi.p, FL_T.hi.c[1], FL_T.hi.c[2])],
    ['k2', f('Alert at {0}%: {1} miss · {2} false alarms', FL_T.lo.p, FL_T.lo.c[1], FL_T.lo.c[2])],
    ['b2', ''],
    ['h3', '# Who decides'],
    ['d1', 'The model advises; officials decide'],
    ['d2', 'Evacuation instructions come from the mayor'],
    ['d3', 'Re-test every season; log each decision'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Set the threshold by the cost of a miss']
  ]);
  var FL_IN = ids('smc3-fl-i', 3), FL_IW = ids('smc3-fl-w', 3), FL_C = ids('smc3-fl-c', 4);
  var FL_CN = ['Hit', 'Miss', 'False alarm', 'Correct quiet'], FL_CT = ['green', 'red', 'amber', 'gray'];
  var FL_GW = 470;
  var FL_ALL = FL_IN.concat(FL_C, ['smc3-fl-model', 'smc3-fl-g', 'smc3-fl-gf', 'smc3-fl-tick', 'smc3-fl-h1', 'smc3-fl-h2', 'smc3-fl-v1', 'smc3-fl-v2',
    'smc3-fl-k0', 'smc3-fl-k1', 'smc3-fl-cmp', 'smc3-fl-hum', 'smc3-fl-side', 'smc3-fl-moral']);
  var FL_GRID = FL_C.concat(['smc3-fl-h1', 'smc3-fl-h2', 'smc3-fl-v1', 'smc3-fl-v2']).join(' ');
  var FL_GAUGE = 'smc3-fl-g smc3-fl-gf smc3-fl-tick';
  var flSet = function (a, t) {   /* t: null (unknown), 'hi' or 'lo' */
    FL_C.forEach(function (id, k) { a.text(id, bt(FL_CN[k], t ? String(FL_T[t].c[k]) : '?')); tone(a, id, t ? FL_CT[k] : 'gray'); });
    var r = t === 'lo' ? FL_RL : FL_RH;
    a.text('smc3-fl-k0', '<small>Floods caught</small><b>' + (t ? f('{0}%', r.rec) : '?') + '</b><i>hits ÷ all floods</i>');
    a.text('smc3-fl-k1', '<small>Alerts that were real</small><b>' + (t ? f('{0}%', r.pre) : '?') + '</b><i>hits ÷ all alerts</i>');
    var p = t === 'lo' ? FL_T.lo.p : FL_T.hi.p;
    a.move('smc3-fl-tick', 20 + Math.round(FL_GW * p / 100) - 50, 140);
    a.text('smc3-fl-tick', f('alert at {0}%', p));
    tone(a, 'smc3-fl-gf', FL_TONIGHT >= p ? 'red' : 'amber');
  };
  S.push({
    level: 'adv', id: 'sc-flood-ai', title: 'AI Flood Warning: Misses vs False Alarms', pillar: 'AI', file: 'flood-ai.md',
    tag: 'A model gives a <b>chance</b>, not an answer. Where you set the alert line trades missed floods against false alarms.',
    code: fl.code,
    html: svg(FL_IW.map(function (id, k) { return wire(id, 'M ' + (95 + k * 160) + ' 64 L ' + (215 + k * 40) + ' 88', { cls: 'smc-blue' }); }).join('')) +
      box('smc3-fl-i0', 20, 12, 150, 52, bt('River levels', '6 sensors upstream'), 'blue') +
      box('smc3-fl-i1', 180, 12, 150, 52, bt('Rain forecast', 'radar, next 3 hours'), 'blue') +
      box('smc3-fl-i2', 340, 12, 150, 52, bt('Soil wetness', 'how much rain soaks in'), 'blue') +
      box('smc3-fl-model', 110, 88, 290, 46, bt('Forecast model', 'chance the river passes the warning level in 3 h'), 'purple') +
      I('smc3-fl-g', 20, 164, f('Tonight: {0}%', FL_TONIGHT), { w: FL_GW, h: 24, cls: 'smc3-gauge hidden' }) +
      I('smc3-fl-gf', 20, 164, '', { w: Math.round(FL_GW * FL_TONIGHT / 100), h: 24, cls: 'smc3-gfill amber hidden' }) +
      I('smc3-fl-tick', 20 + Math.round(FL_GW * FL_T.hi.p / 100) - 50, 140, '', { w: 100, cls: 'smc3-tick hidden' }) +
      I('smc3-fl-h1', 110, 200, 'Flood came', { w: 110, cls: 'smc-cap smc-c hidden' }) +
      I('smc3-fl-h2', 225, 200, 'No flood', { w: 110, cls: 'smc-cap smc-c hidden' }) +
      I('smc3-fl-v1', 20, 240, 'Alert', { w: 84, cls: 'smc-cap smc-r hidden' }) +
      I('smc3-fl-v2', 20, 310, 'No alert', { w: 84, cls: 'smc-cap smc-r hidden' }) +
      FL_C.map(function (id, k) { return box(id, k < 2 ? 110 : 225, k % 2 === 0 ? 220 : 290, 110, 64, '', 'gray'); }).join('') +
      I('smc3-fl-k0', 345, 220, '', { w: 145, cls: 'smc-kpi blue hidden' }) +
      I('smc3-fl-k1', 345, 290, '', { w: 145, cls: 'smc-kpi purple hidden' }) +
      tag('smc3-fl-cmp', 20, 362, 470, f('{0}%: {1} misses, {2} false alarms · {3}%: {4} miss, {5} false alarms', FL_T.hi.p, FL_T.hi.c[1], FL_T.hi.c[2], FL_T.lo.p, FL_T.lo.c[1], FL_T.lo.c[2]), 'gray') +
      tag('smc3-fl-hum', 20, 362, 470, 'Model → duty officer checks → mayor issues the evacuation instruction', 'green') +
      side('smc3-fl-side') +
      moral('smc3-fl-moral', 'Set the threshold by the cost of a miss'),
    steps: [
      { line: fl.at('h1', 'p1'), say: 'The Aokawa river rises fast after heavy rain. Older residents need about <b>3 hours</b> to evacuate, so a warning must come early.', run: function (a) {
        flSet(a, null);
        sideSet(a, 'smc3-fl-side', 'The need', ['Official warnings are vital but cover wide areas.', 'The city wants a local, earlier signal.', 'Goal: 3 hours of notice.']);
        paint(a, FL_ALL, 'smc3-fl-model smc3-fl-side'); wires(a, FL_IW, '');
      }, wait: 3800 },
      { line: fl.at('i1'), say: 'A model learns from past storms. It reads <b>river levels</b> upstream, the <b>rain forecast</b> and how wet the soil already is.', run: function (a) {
        flSet(a, null);
        sideSet(a, 'smc3-fl-side', 'Inputs', ['Upstream levels show water on its way.', 'Forecast rain shows what is coming.', 'Wet soil means more run-off.']);
        paint(a, FL_ALL, FL_IN.join(' ') + ' smc3-fl-model smc3-fl-side'); wires(a, FL_IW, FL_IW.join(' '));
        a.send('smc3-fl-i0', 'smc3-fl-model', 'm'); a.send('smc3-fl-i1', 'smc3-fl-model', 'mm');
      }, wait: 4000 },
      { line: fl.at('i2'), say: f('The output is a <b>chance</b>. Tonight it says {0}%. With the alert line at {1}%, no alert goes out.', FL_TONIGHT, FL_T.hi.p), run: function (a) {
        flSet(a, null);
        sideSet(a, 'smc3-fl-side', 'A probability, not a yes/no', ['Someone must choose the alert line.', 'That choice is a policy decision, not a technical one.']);
        paint(a, FL_ALL, FL_IN.join(' ') + ' smc3-fl-model ' + FL_GAUGE + ' smc3-fl-side'); wires(a, FL_IW, FL_IW.join(' '));
      }, wait: 4000 },
      { line: fl.at('h2'), say: f('Test it on {0} past heavy-rain nights. Each night lands in one of four boxes: <b>hit, miss, false alarm</b> or correct quiet.', FL_NIGHTS), run: function (a) {
        flSet(a, null);
        sideSet(a, 'smc3-fl-side', 'Four outcomes', ['<b>Hit</b>: alert, and the flood came.', '<b>Miss</b>: no alert, but it came.', '<b>False alarm</b>: alert, no flood.', '<b>Correct quiet</b>: neither.']);
        paint(a, FL_ALL, FL_GRID + ' smc3-fl-k0 smc3-fl-k1 smc3-fl-side'); wires(a, FL_IW, '');
      }, wait: 4200 },
      { line: fl.at('k1'), say: f('At a {0}% line the model caught {1} of {2} floods but <b>missed {3}</b>. It raised only {4} false alarms.', FL_T.hi.p, FL_T.hi.c[0], FL_EVENTS, FL_T.hi.c[1], FL_T.hi.c[2]), run: function (a) {
        flSet(a, 'hi');
        sideSet(a, 'smc3-fl-side', f('Alert line {0}%', FL_T.hi.p), [f('Floods caught (recall): {0}%', FL_RH.rec), f('Alerts that were real (precision): {0}%', FL_RH.pre), 'Each miss is a night people were not warned.']);
        paint(a, FL_ALL, FL_GAUGE + ' ' + FL_GRID + ' smc3-fl-k0 smc3-fl-k1 smc3-fl-side'); wires(a, FL_IW, '');
        a.flash('smc3-fl-c1');
      }, wait: 4200 },
      { line: fl.at('k2'), say: f('Lower the line to {0}%: only <b>{1} miss</b>, but false alarms jump to {2}. Tonight\'s {3}% would now trigger an alert.', FL_T.lo.p, FL_T.lo.c[1], FL_T.lo.c[2], FL_TONIGHT), run: function (a) {
        flSet(a, 'lo');
        sideSet(a, 'smc3-fl-side', f('Alert line {0}%', FL_T.lo.p), [f('Floods caught: {0}%', FL_RL.rec), f('Alerts that were real: {0}%', FL_RL.pre), 'Fewer misses, more false alarms.']);
        paint(a, FL_ALL, FL_GAUGE + ' ' + FL_GRID + ' smc3-fl-k0 smc3-fl-k1 smc3-fl-side'); wires(a, FL_IW, '');
        a.flash('smc3-fl-c2 smc3-fl-tick');
      }, wait: 4200 },
      { line: fl.at('k1', 'k2'), say: 'Neither line is free. A miss can cost lives; too many false alarms and people <b>stop listening</b>. Choose with residents and the disaster team.', run: function (a) {
        flSet(a, 'lo');
        sideSet(a, 'smc3-fl-side', 'The trade-off', ['A miss: people at risk.', 'A false alarm: cost, and lost trust.', 'Decide openly, and explain the false alarms to residents.']);
        paint(a, FL_ALL, FL_GRID + ' smc3-fl-k0 smc3-fl-k1 smc3-fl-cmp smc3-fl-side'); wires(a, FL_IW, '');
      }, wait: 4200 },
      { line: fl.at('h3', 'd1', 'd2'), say: 'The model only <b>advises</b>. In Japan the mayor issues evacuation instructions, and official warnings from national agencies still come first.', run: function (a) {
        flSet(a, 'lo');
        sideSet(a, 'smc3-fl-side', 'Human in the loop', ['The duty officer sees the chance and the inputs.', 'They check cameras and official warnings.', 'The decision and its reason are logged.']);
        paint(a, FL_ALL, FL_IN.join(' ') + ' smc3-fl-model ' + FL_GAUGE + ' smc3-fl-hum smc3-fl-side'); wires(a, FL_IW, FL_IW.join(' '));
      }, wait: 4200 },
      { line: fl.at('d3'), say: 'Rivers change: a new levee, a broken sensor, a wetter climate. <b>Re-test every season</b> on new nights, and watch for silent sensors.', run: function (a) {
        flSet(a, 'lo');
        sideSet(a, 'smc3-fl-side', 'Keep it honest', ['Drift: the past stops looking like the present.', 'A missing input must lower trust, not be ignored.', 'Publish how well it did each season.']);
        paint(a, FL_ALL, FL_IN.join(' ') + ' smc3-fl-model ' + FL_GRID + ' smc3-fl-k0 smc3-fl-k1 smc3-fl-side'); wires(a, FL_IW, FL_IW.join(' '));
      }, wait: 4000 },
      { line: fl.at('h4', 't1'), say: 'Takeaway: measure misses and false alarms, set the line by <b>the cost of a miss</b>, and keep a person deciding.', run: function (a) {
        flSet(a, 'lo');
        sideSet(a, 'smc3-fl-side', 'For any city AI', ['Test on real past cases.', 'Show both kinds of error.', 'A named person decides.']);
        paint(a, FL_ALL, FL_GAUGE + ' ' + FL_GRID + ' smc3-fl-k0 smc3-fl-k1 smc3-fl-side smc3-fl-moral'); wires(a, FL_IW, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 12. Digital twin ======================= */
  /* Station Road junction, morning peak: [approach, vehicles per hour, wait now (s), wait with new timing (s)] */
  var DT = [['North', 900, 62, 40], ['South', 850, 58, 38], ['East', 300, 24, 34], ['West', 250, 20, 30]];
  var DT_VEH = sum(DT.map(function (r) { return r[1]; }));
  var DT_CUR = sum(DT.map(function (r) { return r[1] * r[2]; })) / DT_VEH, DT_NEW = sum(DT.map(function (r) { return r[1] * r[3]; })) / DT_VEH;
  var DT_HRS = (DT_CUR - DT_NEW) * DT_VEH / 3600, DT_DAYS = 245, DT_YEAR = DT_HRS * DT_DAYS;
  var DT_MEAS = 49, DT_ERR = Math.round(100 * (DT_CUR - DT_MEAS) / DT_MEAS);
  if (DT_VEH !== 2300 || DT_CUR.toFixed(1) !== '51.0' || DT_NEW.toFixed(1) !== '37.4' || DT_HRS.toFixed(1) !== '8.7' || Math.round(DT_YEAR) !== 2130 || DT_ERR !== 4)
    throw new Error('sc-digital-twin: data');
  var dt = notes('sc-digital-twin', [
    ['h1', '# Digital twin'],
    ['l1', '3D city model: buildings, roads (e.g. PLATEAU)'],
    ['l2', 'Live data: signal timings, vehicle counts'],
    ['l3', 'Simulation: what if we change something?'],
    ['b1', ''],
    ['h2', '# Station Road junction, morning peak'],
    ['c1', f('Calibrate: model {0} s vs measured {1} s ({2}%)', DT_CUR.toFixed(1), DT_MEAS, DT_ERR)],
    ['c2', 'Test a new green split for north–south'],
    ['r1', f('Average wait {0} s → {1} s', DT_CUR.toFixed(1), DT_NEW.toFixed(1))],
    ['r2', f('≈ {0} vehicle-hours saved a year', num(DT_YEAR))],
    ['b2', ''],
    ['h3', '# Check the side effects'],
    ['s1', 'East–west waits rise; walk times stay safe'],
    ['s2', 'Field trial 2 weeks, compare with the model'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Test in the twin, prove on the street']
  ]);
  var DT_L = ids('smc3-dt-l', 3);
  var DT_PX = 3, DT_BASE = 350;
  var DT_BC = ids('smc3-dt-bc', 4), DT_BN = ids('smc3-dt-bn', 4), DT_LB = ids('smc3-dt-lb', 4);
  var DT_ALL = DT_L.concat(DT_BC, DT_BN, DT_LB, ['smc3-dt-axis', 'smc3-dt-lg', 'smc3-dt-cal', 'smc3-dt-a0', 'smc3-dt-a1', 'smc3-dt-yr', 'smc3-dt-se', 'smc3-dt-trial', 'smc3-dt-side', 'smc3-dt-moral']);
  var dtHtml = DT.map(function (r, k) {
    var x = 40 + k * 115;
    return I('smc3-dt-bc' + k, x, DT_BASE - r[2] * DT_PX, '<span>' + r[2] + '</span>', { w: 40, h: r[2] * DT_PX, cls: 'smc-bar smc3-vbar gray hidden' }) +
      I('smc3-dt-bn' + k, x + 44, DT_BASE - r[3] * DT_PX, '<span>' + r[3] + '</span>', { w: 40, h: r[3] * DT_PX, cls: 'smc-bar smc3-vbar ' + (r[3] < r[2] ? 'green' : 'amber') + ' hidden' }) +
      I('smc3-dt-lb' + k, x - 12, DT_BASE + 6, bt(r[0], f('{0}/h', r[1])), { w: 108, cls: 'smc-cap smc-c smc3-lb hidden' });
  }).join('');
  var DT_CH = 'smc3-dt-axis ' + DT_BC.join(' ') + ' ' + DT_LB.join(' ');
  var DT_CHN = DT_CH + ' ' + DT_BN.join(' ') + ' smc3-dt-lg';
  S.push({
    level: 'adv', id: 'sc-digital-twin', title: 'Digital Twins: Test a Change Before You Build It', pillar: 'Digital', file: 'digital-twin.md',
    tag: 'A digital twin is a city model fed with live data. Use it to <b>try a change safely</b>, then prove it on the street.',
    code: dt.code,
    html:
      box('smc3-dt-l0', 20, 20, 470, 50, bt('3D city model', 'buildings, roads, terrain (open models such as PLATEAU)'), 'purple') +
      box('smc3-dt-l1', 20, 80, 470, 50, bt('Live data', 'signal timings, vehicle counts, bus positions'), 'blue') +
      box('smc3-dt-l2', 20, 140, 470, 50, bt('Simulation', 'what happens if we change something?'), 'green') +
      I('smc3-dt-axis', 30, DT_BASE, '', { w: 460, h: 2, cls: 'smc-axis hidden' }) + dtHtml +
      I('smc3-dt-lg', 20, 134, '<i class="smc-sw gray"></i>Wait now (s) <i class="smc-sw green"></i>With new timing (s)', { w: 470, cls: 'smc-cap hidden' }) +
      tag('smc3-dt-cal', 20, 20, 470, f('Calibration: model {0} s · measured {1} s · gap {2}% (target under 10%)', DT_CUR.toFixed(1), DT_MEAS, DT_ERR), 'blue') +
      I('smc3-dt-a0', 20, 62, '<small>Average wait now</small><b>' + f('{0} s', DT_CUR.toFixed(1)) + '</b><i>weighted by traffic</i>', { w: 150, cls: 'smc-kpi gray hidden' }) +
      I('smc3-dt-a1', 180, 62, '<small>With new timing</small><b>' + f('{0} s', DT_NEW.toFixed(1)) + '</b><i>same traffic</i>', { w: 150, cls: 'smc-kpi green hidden' }) +
      I('smc3-dt-yr', 340, 62, '<small>Saved a year</small><b>' + f('{0} h', num(DT_YEAR)) + '</b><i>' + f('{0} h × {1} days', DT_HRS.toFixed(1), DT_DAYS) + '</i>', { w: 150, cls: 'smc-kpi blue hidden' }) +
      I('smc3-dt-se', 20, 20, f('Side effect: east–west waits rise by {0} s. Side-street residents and buses notice.', DT[2][3] - DT[2][2]), { w: 470, h: 46, cls: 'smc-alert hidden' }) +
      tag('smc3-dt-trial', 20, 20, 470, 'Field trial: 2 weeks on the real junction, measured with the same counters', 'purple') +
      side('smc3-dt-side') +
      moral('smc3-dt-moral', 'Test in the twin, prove on the street'),
    steps: [
      { line: dt.at('h1', 'l1', 'l2', 'l3'), say: 'A <b>digital twin</b> is a model of the city joined to live data. Planners use it to ask "what if?" before touching the real streets.', run: function (a) {
        sideSet(a, 'smc3-dt-side', 'Three layers', ['<b>Model</b>: the city\'s shape.', '<b>Live data</b>: what is happening now.', '<b>Simulation</b>: what would happen next.']);
        paint(a, DT_ALL, DT_L.join(' ') + ' smc3-dt-side');
      }, wait: 3800 },
      { line: dt.at('l1'), say: 'In Japan, the land ministry\'s <b>Project PLATEAU</b> publishes open 3D city models for many cities, which twins can build on.', run: function (a) {
        sideSet(a, 'smc3-dt-side', 'Open 3D models', ['Buildings with height and use.', 'Free to use for planning, disaster studies and apps.', 'The city adds its own live data.']);
        paint(a, DT_ALL, DT_L.join(' ') + ' smc3-dt-side');
        a.flash('smc3-dt-l0');
      }, wait: 4000 },
      { line: dt.at('h2'), say: 'Station Road junction jams every morning. North and south wait about a minute; east and west wait little.', run: function (a) {
        sideSet(a, 'smc3-dt-side', 'The question', [f('{0} vehicles an hour at peak.', num(DT_VEH)), 'Could a new signal timing help?', 'Trying it live could cause chaos.']);
        paint(a, DT_ALL, DT_CH + ' smc3-dt-side');
      }, wait: 3800 },
      { line: dt.at('c1'), say: f('First <b>calibrate</b>: the model must reproduce today. It gives {0} s average wait; counters measured {1} s. A {2}% gap is good enough.', DT_CUR.toFixed(1), DT_MEAS, DT_ERR), run: function (a) {
        sideSet(a, 'smc3-dt-side', 'Calibration', ['Compare the model with measured data.', 'If it cannot match today, do not trust its tomorrow.', 'Agree the target gap in advance.']);
        paint(a, DT_ALL, DT_CH + ' smc3-dt-cal smc3-dt-side');
      }, wait: 4200 },
      { line: dt.at('c2'), say: 'Now try the change in the twin: <b>more green time</b> for north–south, a little less for east–west.', run: function (a) {
        sideSet(a, 'smc3-dt-side', 'The scenario', ['Same traffic, new green split.', 'Run it many times with random arrivals.', 'Compare waits per approach.']);
        paint(a, DT_ALL, DT_CHN + ' smc3-dt-side');
        a.flash(DT_BN.join(' '));
      }, wait: 4000 },
      { line: dt.at('r1'), say: f('Weighted by traffic, the average wait falls from <b>{0} s</b> to <b>{1} s</b>, because most cars come from north and south.', DT_CUR.toFixed(1), DT_NEW.toFixed(1)), run: function (a) {
        sideSet(a, 'smc3-dt-side', 'Weighted average', ['Σ (vehicles × wait) ÷ all vehicles.', 'Busy approaches count more.', 'A plain average of four numbers would mislead.']);
        paint(a, DT_ALL, DT_CHN + ' smc3-dt-a0 smc3-dt-a1 smc3-dt-side');
      }, wait: 4200 },
      { line: dt.at('r2'), say: f('That saves about {0} vehicle-hours each peak, roughly <b>{1} hours</b> a year over {2} working days.', DT_HRS.toFixed(1), num(DT_YEAR), DT_DAYS), run: function (a) {
        sideSet(a, 'smc3-dt-side', 'From seconds to hours', [f('({0} − {1}) s × {2} vehicles', DT_CUR.toFixed(1), DT_NEW.toFixed(1), num(DT_VEH)), f('= {0} h per peak', DT_HRS.toFixed(1)), 'Less idling also means less exhaust.']);
        paint(a, DT_ALL, DT_CHN + ' smc3-dt-a0 smc3-dt-a1 smc3-dt-yr smc3-dt-side');
        a.flash('smc3-dt-yr');
      }, wait: 4200 },
      { line: dt.at('h3', 's1'), say: f('But east–west waits <b>rise by {0} s</b>. Side streets, buses on that road and people crossing on foot all need a check.', DT[2][3] - DT[2][2]), run: function (a) {
        sideSet(a, 'smc3-dt-side', 'Who loses?', ['Every change has losers: name them.', 'Walking time must stay at the safe minimum.', 'Talk to the bus operator and residents.']);
        paint(a, DT_ALL, DT_CHN + ' smc3-dt-se smc3-dt-side');
        a.flash('smc3-dt-bn2 smc3-dt-bn3');
      }, wait: 4200 },
      { line: dt.at('s2'), say: 'A twin is a tool, not proof. Run a <b>two-week field trial</b>, measure with the same counters, and compare with what the model said.', run: function (a) {
        sideSet(a, 'smc3-dt-side', 'Close the loop', ['If the street matches the twin, keep the change.', 'If not, learn why and fix the model.', 'Each trial makes the next forecast better.']);
        paint(a, DT_ALL, DT_CHN + ' smc3-dt-trial smc3-dt-side');
      }, wait: 4000 },
      { line: dt.at('h4', 't1'), say: 'Takeaway: calibrate first, test the change in the twin, name who loses, then <b>prove it on the street</b>.', run: function (a) {
        sideSet(a, 'smc3-dt-side', 'Twin checklist', ['Calibrated against real data.', 'Results weighted by people affected.', 'Side effects and a field trial.']);
        paint(a, DT_ALL, DT_CHN + ' smc3-dt-a0 smc3-dt-a1 smc3-dt-yr smc3-dt-side smc3-dt-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sc-privacy': {
      facts: [['APPI', 'Japan\'s Act on the Protection of Personal Information; identifiable camera images count as personal information'], ['Purpose limitation', 'Use data only for the purpose you stated; a new purpose needs a new decision'],
        ['Edge processing', 'Analysing data on the device so raw images never leave it'], ['Small-cell suppression', 'Hiding counts below a threshold before publishing']],
      pitfalls: ['Keeping raw video "in case it is useful later".', 'Publishing exact counts that can point to one person.', 'No signs or camera list, so residents learn about it from the news.'],
      uses: ['Crowd counting at stations and festivals with edge AI.', 'Open data of footfall per zone and hour for shops and planners.'],
      interview: [{ q: 'A department wants cameras to measure park use. How do you design it?', a: 'Start from the question (how many, when, where), count at the edge and delete frames, send only counts, post signs and publish the camera list and purpose, suppress small counts before open data, and require a new decision for any new purpose.' }]
    },
    'sc-cyber': {
      facts: [['OT (operational technology)', 'Devices that control physical things: lights, signals, pumps'], ['Segmentation', 'Splitting a network into zones with only allowed flows between them'],
        ['Lateral movement', 'An attacker moving from one compromised device to others'], ['Risk score', 'Likelihood × impact, each on a simple scale such as 1–5']],
      pitfalls: ['Leaving factory passwords on devices.', 'One flat network for every device type.', 'Vendor remote access that is always on and never logged.'],
      uses: ['Separate zones for traffic signals, cameras and sensors in city networks.', 'Security clauses in device tenders: support period, patching, no default passwords.'],
      interview: [{ q: 'What three things would you do first to secure a city IoT fleet?', a: 'Build an asset register so you know every device, segment the network so critical systems such as signals are isolated, and fix the basics: unique credentials, a patch schedule and controlled vendor access, with monitoring for unusual traffic.' }]
    },
    'sc-flood-ai': {
      facts: [['Recall', 'Share of real events the model caught: hits ÷ (hits + misses)'], ['Precision', 'Share of alerts that were real: hits ÷ (hits + false alarms)'],
        ['Threshold', 'The probability at which an alert is raised'], ['Drift', 'When new conditions make past data a poor guide']],
      pitfalls: ['Reporting accuracy alone: with rare floods, "never alert" looks accurate.', 'Letting the model issue alerts with no person deciding.', 'Not re-testing after a levee, sensor or climate change.'],
      uses: ['Local early-warning dashboards for river and drainage teams.', 'The same trade-off in landslide, heat and snow alerts.'],
      interview: [{ q: 'Why not just maximise accuracy for a flood model?', a: 'Floods are rare, so a model that never alerts is right most nights and useless. You look at misses and false alarms separately, put a cost on each with the disaster team, and pick the threshold that fits; then keep a person deciding and re-test each season.' }]
    },
    'sc-digital-twin': {
      facts: [['Digital twin', 'A model of a real place or system kept up to date with live data'], ['Calibration', 'Tuning the model until it reproduces measured reality'],
        ['Project PLATEAU', 'Open 3D city models led by Japan\'s land ministry (MLIT)'], ['Weighted average', 'An average where busier items count more']],
      pitfalls: ['Trusting a twin that was never checked against real data.', 'Reporting only the winners of a change.', 'Spending on a beautiful 3D model with no decision to support.'],
      uses: ['Signal timing, road works and event traffic plans.', 'Flood and evacuation studies on 3D city models.'],
      interview: [{ q: 'How do you know a city twin is good enough to decide with?', a: 'It must reproduce today\'s measured data within an agreed gap, be tested on a past change it did not see, and its forecasts must be checked against a field trial. If it fails, you fix the model before using it for decisions.' }]
    }
  });
})();
