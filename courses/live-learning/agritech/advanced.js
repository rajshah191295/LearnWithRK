/* Agriculture & AgriTech track: Advanced lessons (level 'adv'): precision farming with variable-rate fertiliser,
 * AI pest and disease detection judged by precision, recall and cost, and pesticide rules with lot traceability.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies, products, prices and figures are fictional examples. CSS: core.css + advanced.css (prefix agr-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + Math.round(Math.abs(n)).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="agr-li' + (c ? ' agr-' + c : '') + '">' + h + '</div>'; };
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
    var id = function (k) { return 'agr-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral agr-moral hidden' }); },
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
  var tbl = function (head, rows) {
    return '<table class="agr-m-tbl"><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  };
  var S = [];

  /* ======================= 1. Precision farming: variable-rate fertiliser ======================= */
  var N1 = notes('ag-precision', [
    ['h', '# See the field in zones'],
    ['img', 'Drone or satellite image, split into a grid of zones'],
    ['ndvi', 'NDVI = (NIR − Red) ÷ (NIR + Red); higher = more green leaf'],
    ['cls', 'Group the zones: low, medium, high vigour'],
    ['b1', ''],
    ['h2', '# From map to machine'],
    ['uni', 'Uniform: the same rate everywhere'],
    ['vr', 'Variable rate (VR): a rate per zone, the prescription map'],
    ['mach', 'The spreader reads the map and its GNSS position'],
    ['b2', ''],
    ['h3', '# Does it pay?'],
    ['save', 'Fertiliser saved − service cost'],
    ['yld', '+ value of any yield gain'],
    ['truth', 'Check the cause on the ground before you change the rate']
  ]);
  /* Hoshi Farm (fictional): 10 ha of wheat in 40 zones of 0.25 ha */
  var V_COLS = 8, V_ZHA = 0.25;
  var V_NDVI = [
    0.72, 0.75, 0.71, 0.66, 0.62, 0.58, 0.60, 0.64,
    0.74, 0.78, 0.70, 0.63, 0.57, 0.52, 0.56, 0.61,
    0.71, 0.73, 0.68, 0.60, 0.50, 0.44, 0.48, 0.59,
    0.70, 0.72, 0.65, 0.58, 0.53, 0.47, 0.51, 0.62,
    0.76, 0.73, 0.69, 0.63, 0.59, 0.54, 0.64, 0.67];
  var V_LO = 0.55, V_HI = 0.70, V_RATE = [130, 115, 90], V_UNI = 120, V_NPRICE = 200, V_SVC = 1500;
  var V_YBASE = 6000, V_YGAIN = 0.02, V_WPRICE = 40;
  var vCls = function (v) { return v < V_LO ? 0 : v < V_HI ? 1 : 2; };
  var V_CNT = [0, 0, 0]; V_NDVI.forEach(function (v) { V_CNT[vCls(v)]++; });
  var V_HA = V_NDVI.length * V_ZHA;
  var V_UKG = V_UNI * V_HA, V_VKG = sum(V_NDVI.map(function (v) { return V_RATE[vCls(v)] * V_ZHA; }));
  var V_SAVEKG = V_UKG - V_VKG, V_SAVE = V_SAVEKG * V_NPRICE, V_COST = V_SVC * V_HA;
  var V_GAINKG = V_YBASE * V_HA * V_YGAIN, V_GAIN = V_GAINKG * V_WPRICE, V_NET = V_SAVE + V_GAIN - V_COST;
  var V_NIR = 0.50, V_RED = 0.08, V_EX = (V_NIR - V_RED) / (V_NIR + V_RED);
  if (V_NDVI.length !== 40 || V_HA !== 10 || V_CNT.join() !== '8,20,12' || V_UKG !== 1200 || V_VKG !== 1105 || V_SAVE !== 19000 ||
    V_COST !== 15000 || V_GAINKG !== 1200 || V_GAIN !== 48000 || V_NET !== 52000 || V_EX.toFixed(2) !== '0.72') throw new Error('ag-precision: data drifted');
  var V_CELL = 40, V_GAP = 4, V_X0 = 20, V_Y0 = 70, V_TRUTH = 21;
  var kv = kit('vra');
  var V_TONE = ['amber', 'green', 'green'], V_K = ['40%', '22%', '55%'];
  var vGrid = function (mode) {
    return V_NDVI.map(function (v, k) {
      var c = vCls(v), x = (k % V_COLS) * (V_CELL + V_GAP), y = Math.floor(k / V_COLS) * (V_CELL + V_GAP);
      var tone = mode === 'img' || mode === 'uni' ? 'gray' : V_TONE[c], kk = mode === 'img' ? '18%' : mode === 'uni' ? '30%' : V_K[c];
      var txt = mode === 'ndvi' ? v.toFixed(2) : mode === 'uni' ? String(V_UNI) : mode === 'vr' ? String(V_RATE[c]) : '';
      return '<span class="agr-cell agr-a-cell ' + tone + (mode === 'truth' && k === V_TRUTH ? ' agr-a-ring' : '') + '" style="left:' + x + 'px;top:' + y + 'px;--k:' + kk + '">' + txt + '</span>';
    }).join('');
  };
  var V_GW = V_COLS * (V_CELL + V_GAP) - V_GAP, V_GH = 5 * (V_CELL + V_GAP) - V_GAP;
  var V_CARD = {
    ndvi: hd('NDVI: a greenness index') + li('Healthy leaves reflect much <b>near-infrared</b> (NIR) and absorb <b>red</b> light.') +
      li('Example zone: NIR ' + V_NIR.toFixed(2) + ', Red ' + V_RED.toFixed(2) + ' → (0.50 − 0.08) ÷ (0.50 + 0.08) = <b>' + V_EX.toFixed(2) + '</b>'),
    cls: hd('Three vigour classes') + li('🟠 Low (below ' + V_LO.toFixed(2) + '): <b>' + V_CNT[0] + ' zones</b>') +
      li('🟢 Medium: <b>' + V_CNT[1] + ' zones</b>') + li('🌳 High (' + V_HI.toFixed(2) + ' or more): <b>' + V_CNT[2] + ' zones</b>'),
    uni: hd('Uniform plan') + li('<b>' + V_UNI + ' kg N / ha</b> on every zone') + li('Total: ' + V_UNI + ' × ' + V_HA + ' ha = <b>' + num(V_UKG) + ' kg N</b>'),
    vr: hd('Prescription map (VR)') + li('Low ' + V_RATE[0] + ' · medium ' + V_RATE[1] + ' · high ' + V_RATE[2] + ' kg N / ha') +
      li('Total: <b>' + num(V_VKG) + ' kg N</b>, ' + V_SAVEKG + ' kg less than uniform'),
    mach: hd('Map to machine') + li('The file goes to the tractor terminal; implements talk over <b>ISOBUS</b>.') +
      li('As <b>GNSS</b> puts the spreader in a new zone, the rate changes on its own.'),
    save: hd('Fertiliser saved vs service cost') + li(V_SAVEKG + ' kg × ' + yen(V_NPRICE) + ' / kg = <b>' + yen(V_SAVE) + '</b> saved') +
      li('Mapping service: ' + yen(V_SVC) + ' / ha × ' + V_HA + ' ha = <b>' + yen(V_COST) + '</b>', 'bad'),
    yld: hd('Add the yield effect') + li('+2% on ' + num(V_YBASE * V_HA) + ' kg = ' + num(V_GAINKG) + ' kg × ' + yen(V_WPRICE) + ' = <b>' + yen(V_GAIN) + '</b>') +
      li('Net: ' + yen(V_SAVE) + ' + ' + yen(V_GAIN) + ' − ' + yen(V_COST) + ' = <b>' + yen(V_NET) + '</b> a year', 'ok'),
    truth: hd('Ground truth first') + li('This low zone may be <b>waterlogged</b>, not short of nitrogen.') +
      li('More fertiliser will not fix wet soil: <b>walk the zone</b> and dig before you change the rate.', 'bad')
  };
  var V_TONEC = { ndvi: 'green', cls: 'green', uni: 'gray', vr: 'blue', mach: 'blue', save: 'amber', yld: 'green', truth: 'red' };
  var vStep = function (a, mode, card, extra) {
    kv.paint(a, 'ttl grid' + (card ? ' card' : '') + (extra ? ' ' + extra : ''));
    a.text(kv.id('grid'), vGrid(mode));
    if (card) { a.text(kv.id('card'), V_CARD[card]); kv.tone(a, 'card', V_TONEC[card]); }
  };
  S.push({
    level: 'adv', id: 'ag-precision', title: 'Precision Farming: Variable-Rate Fertiliser', pillar: 'Digital', file: 'precision.md',
    tag: 'An <b>NDVI map</b> splits a field into zones, a <b>prescription map</b> sets a rate per zone, and the business case rests on <b>yield, not only savings</b>.',
    code: N1.code,
    html:
      kv.box('ttl', V_X0, 40, 'Hoshi Farm · 10 ha of wheat · 40 zones of 0.25 ha', { w: 370, cls: 'agr-cap' }) +
      kv.box('grid', V_X0, V_Y0, vGrid('img'), { w: V_GW, h: V_GH, cls: 'agr-a-grid' }) +
      kv.box('card', 400, 70, V_CARD.ndvi, { w: 380, cls: 'card green agr-card' }) +
      kv.box('trac', V_X0 + V_GW - 34, V_Y0 + V_GH + 10, '🚜', { w: 34, cls: 'agr-a-trac' }) +
      kv.box('file', V_X0, V_Y0 + V_GH + 14, '📄 prescription file → terminal', { w: 260, cls: 'agr-tag blue' }) +
      kv.box('tot', 400, 300, 'Uniform <b>' + num(V_UKG) + ' kg</b> → VR <b>' + num(V_VKG) + ' kg</b> N', { w: 380, cls: 'agr-tag green' }) +
      kv.moral('Map the field, ground-truth the zones, then let the machine vary the rate'),
    steps: [
      { line: N1.at('h', 'img'), say: 'A drone flies over Hoshi Farm\'s 10 ha of wheat. The image is split into a grid of <b>40 zones</b> of 0.25 ha each.', run: function (a) {
        vStep(a, 'img', null);
      }, wait: 3600 },
      { line: N1.at('ndvi'), say: '<b>NDVI</b> compares near-infrared and red light. Green, healthy leaves score high; thin or stressed crop scores low.', run: function (a) {
        vStep(a, 'ndvi', 'ndvi');
      }, wait: 4200 },
      { line: N1.at('cls'), say: 'Group the zones: <b>' + V_CNT[0] + ' low</b>, ' + V_CNT[1] + ' medium and ' + V_CNT[2] + ' high vigour. The weak patch sits on the right side of the field.', run: function (a) {
        vStep(a, 'ndvi', 'cls');
      }, wait: 4000 },
      { line: N1.at('h2', 'uni'), say: 'The old way is a <b>uniform rate</b>: ' + V_UNI + ' kg of nitrogen per ha everywhere, <b>' + num(V_UKG) + ' kg</b> in total.', run: function (a) {
        vStep(a, 'uni', 'uni');
      }, wait: 3800 },
      { line: N1.at('vr'), say: 'A <b>prescription map</b> gives each class its own rate. Here the agronomist feeds the weak zones more and the strong zones less: <b>' + num(V_VKG) + ' kg</b>.', run: function (a) {
        vStep(a, 'vr', 'vr', 'tot');
      }, wait: 4200 },
      { line: N1.at('mach'), say: 'The map goes to the tractor as a file. The spreader knows its <b>GNSS position</b> and changes the rate as it enters each zone.', run: function (a) {
        vStep(a, 'vr', 'mach', 'trac file'); a.move(kv.id('trac'), V_X0 + V_GW - 34, V_Y0 + V_GH + 10);
      }, wait: 4000 },
      { line: N1.at('h3', 'save'), say: 'Does it pay? ' + V_SAVEKG + ' kg saved is worth <b>' + yen(V_SAVE) + '</b>, while the mapping service costs ' + yen(V_COST) + '. Savings alone barely cover it.', run: function (a) {
        vStep(a, 'vr', 'save', 'tot');
      }, wait: 4200 },
      { line: N1.at('yld'), say: 'The real gain is <b>yield</b>: a 2% lift is worth ' + yen(V_GAIN) + ', so the net is <b>' + yen(V_NET) + '</b> a year on this field.', run: function (a) {
        vStep(a, 'vr', 'yld', 'tot');
      }, wait: 4200 },
      { line: N1.at('truth'), say: 'One warning: a low NDVI shows <b>that</b> a zone is weak, not <b>why</b>. If it is waterlogged, more nitrogen is wasted.', run: function (a) {
        vStep(a, 'truth', 'truth');
      }, wait: 4200 },
      { line: N1.at('h3', 'truth'), say: 'Precision farming works when the map, the <b>agronomist\'s check</b> on the ground and the machine all agree.', run: function (a) {
        vStep(a, 'vr', 'yld', 'tot moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. AI pest and disease detection ======================= */
  var N2 = notes('ag-ai-pests', [
    ['h', '# An image model flags sick leaves'],
    ['data', '1,000 leaf photos from scouts\' phones; 100 really sick'],
    ['th', 'The model gives a score; above the threshold = flagged'],
    ['b1', ''],
    ['h2', '# Count the four outcomes'],
    ['cm', 'Confusion matrix: sick or healthy × flagged or not'],
    ['prec', 'Precision = true flags ÷ all flags'],
    ['rec', 'Recall = true flags ÷ all sick leaves'],
    ['cost', 'Cost = missed × cost of a miss + false alarms × cost of a check'],
    ['b2', ''],
    ['h3', '# Run it safely'],
    ['low', 'A lower threshold: more checks, fewer misses'],
    ['hitl', 'A person confirms before anyone sprays'],
    ['drift', 'New region or variety: measure again, retrain']
  ]);
  /* 1,000 photos, 100 sick; each dot = 10 photos. [TP, FN, FP, TN] per threshold. Fictional costs. */
  var A_N = 1000, A_SICK = 100, A_MISS = 30000, A_CHECK = 2000, A_MIN = 5;
  var A_T = { hi: { t: '0.5', m: [80, 20, 60, 840] }, lo: { t: '0.3', m: [90, 10, 150, 750] } };
  var aMet = function (m) { return { p: 100 * m[0] / (m[0] + m[2]), r: 100 * m[0] / (m[0] + m[1]), c: m[1] * A_MISS + m[2] * A_CHECK, f: m[0] + m[2] }; };
  var A_HI = aMet(A_T.hi.m), A_LO = aMet(A_T.lo.m), A_HOURS = A_LO.f * A_MIN / 60;
  var A_SICKDOT = [3, 17, 24, 38, 45, 52, 66, 71, 83, 95];
  var A_FN = { hi: [45, 95], lo: [95] };
  var A_FP = { hi: [8, 30, 57, 61, 77, 88], lo: [8, 30, 57, 61, 77, 88, 12, 27, 34, 49, 54, 69, 80, 91, 99] };
  if (sum(A_T.hi.m) !== A_N || sum(A_T.lo.m) !== A_N || A_T.hi.m[0] + A_T.hi.m[1] !== A_SICK || A_T.lo.m[0] + A_T.lo.m[1] !== A_SICK ||
    A_HI.p.toFixed(1) !== '57.1' || A_HI.r !== 80 || A_HI.c !== 720000 || A_LO.p.toFixed(1) !== '37.5' || A_LO.r !== 90 || A_LO.c !== 600000 ||
    A_HOURS !== 20 || A_FN.hi.length * 10 !== A_T.hi.m[1] || A_FN.lo.length * 10 !== A_T.lo.m[1] || A_FP.hi.length * 10 !== A_T.hi.m[2] ||
    A_FP.lo.length * 10 !== A_T.lo.m[2] || A_SICKDOT.length * 10 !== A_SICK) throw new Error('ag-ai-pests: data drifted');
  var ka = kit('pst');
  var aDots = function (mode) {
    var h = '';
    for (var k = 0; k < 100; k++) {
      var sick = A_SICKDOT.indexOf(k) >= 0, flag = false;
      if (mode === 'hi' || mode === 'lo') flag = sick ? A_FN[mode].indexOf(k) < 0 : A_FP[mode].indexOf(k) >= 0;
      h += '<span class="agr-a-dot' + (sick && mode !== 'none' ? ' agr-a-sick' : '') + (flag ? ' agr-a-flag' : '') + '"></span>';
    }
    return h;
  };
  var aMatrix = function (key) {
    var m = A_T[key].m;
    return hd('Threshold ' + A_T[key].t + ' · 1,000 photos') + tbl(['', 'Flagged', 'Not flagged'], [
      ['<b>Sick</b>', '✅ ' + m[0], '❌ <b>' + m[1] + '</b> missed'],
      ['<b>Healthy</b>', '⚠️ ' + m[2] + ' false alarms', m[3]]
    ]);
  };
  var aMetric = function (key, show) {
    var x = key === 'hi' ? A_HI : A_LO, m = A_T[key].m;
    return hd('How good is it?') + (show > 0 ? li('Precision ' + m[0] + ' ÷ ' + x.f + ' = <b>' + x.p.toFixed(1) + '%</b>') : '') +
      (show > 1 ? li('Recall ' + m[0] + ' ÷ ' + A_SICK + ' = <b>' + Math.round(x.r) + '%</b>') : '');
  };
  var aCost = hd('Cost of mistakes (per 1,000 photos)') + tbl(['Threshold', 'Missed × ' + yen(A_MISS), 'False alarms × ' + yen(A_CHECK), 'Total'], [
    ['0.5', A_T.hi.m[1] + ' → ' + yen(A_T.hi.m[1] * A_MISS), A_T.hi.m[2] + ' → ' + yen(A_T.hi.m[2] * A_CHECK), '<b>' + yen(A_HI.c) + '</b>'],
    ['0.3', A_T.lo.m[1] + ' → ' + yen(A_T.lo.m[1] * A_MISS), A_T.lo.m[2] + ' → ' + yen(A_T.lo.m[2] * A_CHECK), '<b>' + yen(A_LO.c) + '</b>']
  ]);
  var aHitl = hd('A person stays in the loop') + li('Each flagged photo goes to a scout\'s queue: ' + A_LO.f + ' checks × ' + A_MIN + ' min = <b>' + A_HOURS + ' hours</b>.') +
    li('The model <b>never</b> orders a spray on its own; the scout confirms in the field.', 'ok');
  var aDrift = hd('Drift: a new region') + li('Trained on one region\'s variety; in a new region a sample check shows recall <b>falling from 90% to 70%</b>.') +
    li('Fix: check a sample every month, collect <b>local photos</b>, retrain.', 'bad');
  var A_LEG = 'leg1 leg2';
  S.push({
    level: 'adv', id: 'ag-ai-pests', title: 'AI Pest Detection: Precision, Recall, Cost', pillar: 'AI', file: 'ai-pests.md',
    tag: 'An image model is judged by <b>precision and recall</b>, and the threshold is set by the <b>cost of a miss</b> versus the cost of a false alarm.',
    code: N2.code,
    html:
      ka.box('ttl', 20, 24, '1,000 leaf photos · 1 dot = 10 photos', { w: 270, cls: 'agr-cap' }) +
      ka.box('dots', 20, 56, aDots('none'), { w: 260, h: 260, cls: 'agr-a-dots' }) +
      ka.box('leg1', 20, 326, '⭕ red ring = really sick', { w: 260, cls: 'agr-tag red' }) +
      ka.box('leg2', 20, 360, '🟧 filled = flagged by the model', { w: 260, cls: 'agr-tag amber' }) +
      ka.box('mx', 300, 56, aMatrix('hi'), { w: 270, cls: 'card blue agr-card' }) +
      ka.box('met', 584, 56, aMetric('hi', 2), { w: 196, cls: 'card purple agr-card' }) +
      ka.box('cost', 300, 222, aCost, { w: 480, cls: 'card amber agr-card' }) +
      ka.box('hitl', 300, 222, aHitl, { w: 480, cls: 'card green agr-card' }) +
      ka.box('drift', 300, 222, aDrift, { w: 480, cls: 'card red agr-card' }) +
      ka.moral('Set the threshold by what a miss costs, and keep a person in the loop'),
    steps: [
      { line: N2.at('h', 'data'), say: 'Scouts photograph leaves with their phones. Of <b>1,000 photos</b>, 100 show a real disease (red rings).', run: function (a) {
        ka.paint(a, 'ttl dots leg1'); a.text(ka.id('dots'), aDots('sick'));
      }, wait: 3800 },
      { line: N2.at('th'), say: 'The model gives each photo a score from 0 to 1. At a <b>threshold of 0.5</b> it flags ' + A_HI.f + ' photos (filled).', run: function (a) {
        ka.paint(a, 'ttl dots ' + A_LEG); a.text(ka.id('dots'), aDots('hi'));
      }, wait: 4000 },
      { line: N2.at('h2', 'cm'), say: 'A <b>confusion matrix</b> counts the four outcomes: ' + A_T.hi.m[0] + ' sick leaves caught, ' + A_T.hi.m[1] + ' missed, ' + A_T.hi.m[2] + ' false alarms.', run: function (a) {
        ka.paint(a, 'ttl dots mx ' + A_LEG); a.text(ka.id('dots'), aDots('hi')); a.text(ka.id('mx'), aMatrix('hi'));
      }, wait: 4200 },
      { line: N2.at('prec'), say: '<b>Precision</b>: of all flags, how many are really sick? ' + A_T.hi.m[0] + ' ÷ ' + A_HI.f + ' = <b>' + A_HI.p.toFixed(1) + '%</b>.', run: function (a) {
        ka.paint(a, 'ttl dots mx met ' + A_LEG); a.text(ka.id('dots'), aDots('hi')); a.text(ka.id('mx'), aMatrix('hi')); a.text(ka.id('met'), aMetric('hi', 1));
      }, wait: 4000 },
      { line: N2.at('rec'), say: '<b>Recall</b>: of all sick leaves, how many did it catch? <b>' + A_HI.r + '%</b>, so ' + A_T.hi.m[1] + ' infections slip through and can spread.', run: function (a) {
        ka.paint(a, 'ttl dots mx met ' + A_LEG); a.text(ka.id('dots'), aDots('hi')); a.text(ka.id('mx'), aMatrix('hi')); a.text(ka.id('met'), aMetric('hi', 2));
      }, wait: 4000 },
      { line: N2.at('cost'), say: 'Put a price on mistakes: a missed infection costs about ' + yen(A_MISS) + ', a false alarm a ' + yen(A_CHECK) + ' check. At 0.5 the total is <b>' + yen(A_HI.c) + '</b>.', run: function (a) {
        ka.paint(a, 'ttl dots mx met cost ' + A_LEG); a.text(ka.id('dots'), aDots('hi')); a.text(ka.id('mx'), aMatrix('hi')); a.text(ka.id('met'), aMetric('hi', 2));
      }, wait: 4400 },
      { line: N2.at('h3', 'low'), say: 'Lower the threshold to <b>0.3</b>: recall rises to ' + A_LO.r + '%, precision drops to ' + A_LO.p.toFixed(1) + '%, and the cost falls to <b>' + yen(A_LO.c) + '</b>.', run: function (a) {
        ka.paint(a, 'ttl dots mx met cost ' + A_LEG); a.text(ka.id('dots'), aDots('lo')); a.text(ka.id('mx'), aMatrix('lo')); a.text(ka.id('met'), aMetric('lo', 2));
      }, wait: 4600 },
      { line: N2.at('hitl'), say: 'More flags means more checking: <b>' + A_HOURS + ' hours</b> of scout time. A person confirms each case before anyone <b>sprays</b>.', run: function (a) {
        ka.paint(a, 'ttl dots mx met hitl ' + A_LEG); a.text(ka.id('dots'), aDots('lo')); a.text(ka.id('mx'), aMatrix('lo')); a.text(ka.id('met'), aMetric('lo', 2));
      }, wait: 4200 },
      { line: N2.at('drift'), say: 'Models <b>drift</b>. In a new region with another variety, recall falls. Check a sample every month and retrain with local photos.', run: function (a) {
        ka.paint(a, 'ttl dots mx met drift ' + A_LEG); a.text(ka.id('dots'), aDots('lo')); a.text(ka.id('mx'), aMatrix('lo')); a.text(ka.id('met'), aMetric('lo', 2));
      }, wait: 4200 },
      { line: N2.at('h3', 'hitl'), say: 'Choose the threshold from the <b>cost of each mistake</b>, not from accuracy alone, and keep a person in the loop.', run: function (a) {
        ka.paint(a, 'ttl dots mx met cost moral ' + A_LEG); a.text(ka.id('dots'), aDots('lo')); a.text(ka.id('mx'), aMatrix('lo')); a.text(ka.id('met'), aMetric('lo', 2));
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Pesticide rules and traceability ======================= */
  var N3 = notes('ag-traceability', [
    ['h', '# Rules every grower follows'],
    ['reg', 'Use only registered pesticides, at the label rate'],
    ['phi', 'Pre-harvest interval (PHI): last spray at least N days before harvest'],
    ['mrl', 'Residue limits (MRLs): Japan\'s positive list system, since 2006'],
    ['def', 'No limit set for a crop and chemical? A default 0.01 ppm applies'],
    ['b1', ''],
    ['h2', '# Traceability: one step back, one step forward'],
    ['lot', 'Each packed lot keeps its fields, dates and spray records'],
    ['back', 'Back: which fields went into the lot?'],
    ['fwd', 'Forward: which buyers received it?'],
    ['b2', ''],
    ['h3', '# Prevent the next one'],
    ['gap', 'GAP audits (e.g. JGAP, GLOBALG.A.P.) check these records'],
    ['tk', 'Good lot records make a recall small']
  ]);
  /* Packhouse of the fictional Kawabe co-op, spinach. Lots in kg; Product Z is fictional, with a fictional limit. */
  var T_LOT = [['L1', 1500, [0], [0, 1]], ['L2', 1200, [1, 2], [1, 2]], ['L3', 1300, [3], [3]]];
  var T_TOT = sum(T_LOT.map(function (l) { return l[1]; })), T_BAD = 1;
  var T_RES = 0.8, T_LIM = 0.5, T_PHI = 7, T_DAYS = 3;
  var T_PCT = Math.round(100 * T_LOT[T_BAD][1] / T_TOT);
  if (T_TOT !== 4000 || T_PCT !== 30 || !(T_RES > T_LIM) || !(T_DAYS < T_PHI)) throw new Error('ag-traceability: data drifted');
  var kt = kit('trc');
  var T_FY = [44, 112, 180, 248], T_LY = [64, 146, 228], T_BY = [44, 112, 180, 248];
  var T_FN = ['Field 1 · Ono', 'Field 2 · Ito', 'Field 3 · Ueda', 'Field 4 · Mori'];
  var T_BN = ['Supermarket A', 'Supermarket B', 'Restaurant chain', 'Food processor'];
  var tHtml = T_FN.map(function (n, k) { return kt.box('f' + k, 20, T_FY[k], '<b>' + n + '</b>', { w: 150, h: 52, cls: 'agr-node green' }); }).join('') +
    T_LOT.map(function (l, k) { return kt.box('l' + k, 316, T_LY[k], '<b>Lot ' + l[0] + '</b><small>' + num(l[1]) + ' kg</small>', { w: 150, h: 60, cls: 'agr-node blue' }); }).join('') +
    T_BN.map(function (n, k) { return kt.box('b' + k, 612, T_BY[k], '<b>' + n + '</b>', { w: 168, h: 52, cls: 'agr-node amber' }); }).join('');
  var tW = [], tWire = '';
  T_LOT.forEach(function (l, k) {
    l[2].forEach(function (f) { var w = 'fl' + f + k; tW.push(w); tWire += kt.wire(w, 'M 170 ' + (T_FY[f] + 26) + ' L 312 ' + (T_LY[k] + 30), {}); });
    l[3].forEach(function (b) { var w = 'lb' + k + b; tW.push(w); tWire += kt.wire(w, 'M 466 ' + (T_LY[k] + 30) + ' L 608 ' + (T_BY[b] + 26), {}); });
  });
  var T_WALL = tW.join(' '), T_NODES = 'f0 f1 f2 f3 l0 l1 l2 b0 b1 b2 b3';
  var T_CARD = {
    lot: hd('Lot codes') + li('Every box carries a <b>lot code</b>; the packhouse keeps which fields went into each lot and where it went.'),
    reg: hd('Before spraying') + li('Use only <b>registered</b> products for that crop, at the label rate and number of uses.') +
      li('Respect the <b>pre-harvest interval</b>: Product Z needs ' + T_PHI + ' days between the last spray and harvest.'),
    mrl: hd('Residue limits') + li('Japan\'s <b>positive list system</b> (2006) sets maximum residue limits per crop and chemical.') +
      li('Where no limit is set, a default of <b>0.01 ppm</b> applies.'),
    test: hd('🧪 Test result: Lot L2') + li('Product Z on spinach: <b>' + T_RES + ' ppm</b>, limit ' + T_LIM + ' ppm (fictional figures).', 'bad'),
    back: hd('One step back') + li('L2 came from <b>Field 2 and Field 3</b>.') +
      li('Field 3\'s log: last spray only <b>' + T_DAYS + ' days</b> before harvest; PHI is ' + T_PHI + '.', 'bad'),
    fwd: hd('One step forward') + li('L2 went to <b>Supermarket B</b> and the <b>restaurant chain</b>. Call them now.'),
    size: hd('Size of the recall') + li('With lot codes: <b>' + num(T_LOT[T_BAD][1]) + ' kg</b> (' + T_PCT + '% of the day).', 'ok') +
      li('Without lot codes: all <b>' + num(T_TOT) + ' kg</b> from every field and buyer.', 'bad'),
    gap: hd('Fix the cause') + li('The co-op app now <b>blocks a harvest booking</b> until the PHI has passed.') +
      li('<b>GAP</b> audits (e.g. JGAP, GLOBALG.A.P.) check spray logs and lot records.', 'ok')
  };
  var T_TONE = { lot: 'blue', reg: 'green', mrl: 'purple', test: 'red', back: 'red', fwd: 'amber', size: 'green', gap: 'green' };
  var tStep = function (a, card, on, wires, extra) {
    kt.paint(a, T_NODES + (card ? ' card' : '') + (extra ? ' ' + extra : ''));
    kt.wires(a, wires);
    if (card) { a.text(kt.id('card'), T_CARD[card]); kt.tone(a, 'card', T_TONE[card]); }
    kt.mark(a, T_NODES, on, 'agr-on');
    kt.mark(a, T_NODES, on ? T_NODES.split(' ').filter(function (n) { return on.split(' ').indexOf(n) < 0; }).join(' ') : '', 'agr-dim');
    kt.tone(a, 'l1', card === 'test' || card === 'back' || card === 'fwd' || card === 'size' ? 'red' : 'blue');
  };
  var T_BACKW = 'fl11 fl21', T_FWDW = 'lb11 lb12';
  S.push({
    level: 'adv', id: 'ag-traceability', title: 'Pesticide Rules and Traceability', pillar: 'Regulation', file: 'traceability.md',
    tag: 'Growers follow <b>label rates, pre-harvest intervals and residue limits</b>; lot records let a problem be traced <b>one step back and one step forward</b>, so a recall stays small.',
    code: N3.code,
    html: svg(tWire) + tHtml +
      kt.box('hf', 20, 18, 'Fields', { w: 150, cls: 'agr-cap agr-c' }) +
      kt.box('hl', 316, 18, 'Packhouse lots', { w: 150, cls: 'agr-cap agr-c' }) +
      kt.box('hb', 612, 18, 'Buyers', { w: 168, cls: 'agr-cap agr-c' }) +
      kt.box('card', 20, 308, T_CARD.lot, { w: 760, cls: 'card blue agr-card' }) +
      kt.moral('Records and lot codes turn a crisis into a small, fast recall', 330),
    steps: [
      { line: N3.at('lot'), say: 'Spinach from four fields is packed into <b>lots</b> at the co-op packhouse, and each lot goes to its buyers. Every box carries a <b>lot code</b>.', run: function (a) {
        tStep(a, 'lot', '', T_WALL, 'hf hl hb');
      }, wait: 4000 },
      { line: N3.at('h', 'reg', 'phi'), say: 'Before spraying, growers must use <b>registered</b> products at the label rate and respect the <b>pre-harvest interval</b>.', run: function (a) {
        tStep(a, 'reg', 'f0 f1 f2 f3', T_WALL, 'hf hl hb');
      }, wait: 4000 },
      { line: N3.at('mrl', 'def'), say: 'Japan\'s <b>positive list system</b> sets residue limits; where none is set, a strict default of <b>0.01 ppm</b> applies.', run: function (a) {
        tStep(a, 'mrl', '', T_WALL, 'hf hl hb');
      }, wait: 4200 },
      { line: N3.at('h2'), say: 'A routine test finds <b>' + T_RES + ' ppm</b> of Product Z in Lot L2, above its limit of ' + T_LIM + ' ppm. The lot must not be sold.', run: function (a) {
        tStep(a, 'test', 'l1', T_WALL, 'hf hl hb'); a.flash(kt.id('l1'));
      }, wait: 4200 },
      { line: N3.at('back'), say: '<b>One step back</b>: L2 came from Fields 2 and 3. Field 3\'s spray log shows the last spray only <b>' + T_DAYS + ' days</b> before harvest.', run: function (a) {
        tStep(a, 'back', 'f1 f2 l1', T_BACKW, 'hf hl hb');
      }, wait: 4400 },
      { line: N3.at('fwd'), say: '<b>One step forward</b>: L2 went to Supermarket B and the restaurant chain. Only they need a call.', run: function (a) {
        tStep(a, 'fwd', 'f1 f2 l1 b1 b2', T_BACKW + ' ' + T_FWDW, 'hf hl hb');
      }, wait: 4000 },
      { line: N3.at('fwd'), say: 'Thanks to lot codes, the recall is <b>' + num(T_LOT[T_BAD][1]) + ' kg</b>, ' + T_PCT + '% of the day. Without them, all ' + num(T_TOT) + ' kg would come back.', run: function (a) {
        tStep(a, 'size', 'l1 b1 b2', T_BACKW + ' ' + T_FWDW, 'hf hl hb');
      }, wait: 4200 },
      { line: N3.at('h3', 'gap'), say: 'Then fix the cause: the co-op app <b>blocks harvest bookings</b> until the PHI has passed, and <b>GAP</b> audits check the records.', run: function (a) {
        tStep(a, 'gap', 'f2', T_WALL, 'hf hl hb');
      }, wait: 4200 },
      { line: N3.at('tk'), say: 'Food safety rests on <b>rules plus records</b>: they stop most problems, and keep the rest small.', run: function (a) {
        tStep(a, null, '', T_WALL, 'hf hl hb moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ag-precision': {
      facts: [
        ['NDVI', 'Normalised difference vegetation index: (NIR − Red) ÷ (NIR + Red), from −1 to 1; dense green crop scores high'],
        ['Management zone', 'A part of a field that behaves alike and gets one rate'],
        ['Prescription map', 'A file with a rate per zone that a machine follows'],
        ['Variable-rate application (VRA)', 'Changing the rate of seed, fertiliser or spray as the machine moves'],
        ['Ground truthing', 'Checking in the field what an image suggests, e.g. by walking, sampling or soil tests']
      ],
      pitfalls: [
        'Treating low NDVI as "needs more fertiliser": the cause may be water, pests, soil or a missed strip.',
        'Building the business case on fertiliser savings only; the gain usually comes from yield and quality.',
        'Using one image: NDVI changes with growth stage, cloud and time of day.'
      ],
      uses: [
        'Variable-rate top-dressing of rice or wheat from drone images.',
        'Variable-rate seeding: more seed where soil is good, less where it is poor.',
        'Spot spraying of weeds instead of the whole field.'
      ],
      interview: [
        { q: 'A farmer asks if variable-rate fertiliser will pay. How do you answer?', a: 'Add up input saved, value of yield or quality gained and any environmental benefit, then subtract the mapping, equipment and time costs. Test it first on part of the field against a uniform strip, so the yield effect is measured, not assumed.' },
        { q: 'What can make a low-NDVI zone misleading?', a: 'NDVI only shows less green leaf. Causes include waterlogging, drought, disease, pests, soil compaction or a planting gap. Each needs a different action, so the zone must be checked on the ground first.' }
      ]
    },
    'ag-ai-pests': {
      facts: [
        ['Confusion matrix', 'A table of true positives, false negatives, false positives and true negatives'],
        ['Precision', 'True positives ÷ everything flagged: how trustworthy a flag is'],
        ['Recall', 'True positives ÷ all real cases: how many cases are caught'],
        ['Threshold', 'The score above which the model flags a case; moving it trades precision for recall'],
        ['Data drift', 'Real data changing from the training data (new region, variety, camera, season), so performance falls']
      ],
      pitfalls: [
        'Quoting accuracy on unbalanced data: a model that flags nothing is 90% accurate when 10% are sick.',
        'Choosing the threshold without asking what a miss and a false alarm cost the farm.',
        'Letting a model trigger spraying with no human check and no field confirmation.'
      ],
      uses: [
        'A phone app that flags likely disease from a leaf photo and asks for a scout\'s check.',
        'Camera traps that count insects so the grower sprays only when a pest passes a threshold.',
        'Drone images screened for patches of disease or weeds before a field visit.'
      ],
      interview: [
        { q: 'Your pest model has 95% accuracy. Is it good?', a: 'Not necessarily. If only 5% of leaves are sick, a model that never flags is 95% accurate. Look at precision and recall on the sick class and at the cost of misses versus false alarms.' },
        { q: 'How would you choose the threshold for a disease alert?', a: 'Price both mistakes with the grower: what a missed infection costs and what a false alarm costs. Compute the total cost at several thresholds on a test set, choose the lowest, and confirm the extra checking work is affordable.' }
      ]
    },
    'ag-traceability': {
      facts: [
        ['Registered pesticide (登録農薬)', 'A product approved for use in Japan on named crops, with a label rate, number of uses and timing'],
        ['Pre-harvest interval (PHI)', 'The minimum days between the last application and harvest'],
        ['MRL', 'Maximum residue limit: the highest residue legally allowed in a food'],
        ['Positive list system (ポジティブリスト制度)', 'Japan\'s rule since 2006: residues above set limits are banned; a default 0.01 ppm covers chemicals with no limit'],
        ['Traceability', 'Records that link each lot to its sources (one step back) and buyers (one step forward)']
      ],
      pitfalls: [
        'Mixing produce from many fields into one big lot, so any problem becomes a big recall.',
        'Keeping spray logs on paper that is not checked before harvest.',
        'Forgetting spray drift: a neighbour\'s crop can get residues it has no limit for.'
      ],
      uses: [
        'A co-op packhouse labelling every box with a lot code linked to fields and harvest dates.',
        'A supermarket asking suppliers for GAP certification and spray records.',
        'An FMIS that warns when a harvest is planned inside the pre-harvest interval.'
      ],
      interview: [
        { q: 'A residue test fails on one lot. What do you do in the first hours?', a: 'Stop the lot from shipping, trace one step back to its fields and spray records, and one step forward to every buyer who received it. Inform those buyers and the authorities as the rules require, then find and fix the cause.' },
        { q: 'Why does lot size matter for food safety?', a: 'The lot is the unit you recall. Small lots tied to few fields keep a recall small and the cause easy to find; one big mixed lot forces you to recall everything.' }
      ]
    }
  });
})();
