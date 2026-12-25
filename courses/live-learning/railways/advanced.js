/* Transportation & Railways track: Advanced lessons (level 'adv'): rules, safety management and a risk register,
 * signalling and capacity (fixed block vs CBTC), and predictive maintenance with train data.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by fixed keys (notes().at), so the Japanese
 * copy stays aligned. Every step paints its full end state (kit().paint), so a deep link matches playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples; Japan rules are stated in general terms, as of 2026.
 * CSS: advanced.css (shared classes in core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var bn = function (n) { return '¥' + n + 'bn'; };
  var pct = function (a, b) { return Math.round(100 * a / b); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="trailways-li">' + h + '</div>'; };
  /* notes panel: rows are [key, text]; at('key', ...) -> 0-indexed line numbers, found by fixed key (survives translation) */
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
  /* one lesson's stage kit: every id is trailways-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'trailways-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral trailways-moral hidden' }); },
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

  /* ======================= 1. Rules, safety and risk ======================= */
  var N1 = notes('rw-rules', [
    ['h', '# Who sets the rules (Japan)'],
    ['mlit', 'MLIT licenses railway operators under the Railway Business Act (鉄道事業法)'],
    ['fare', 'Fares: MLIT approves an upper limit; fares under it are set by notification'],
    ['sms', 'Safety management (運輸安全マネジメント): top management owns safety, MLIT reviews it'],
    ['jtsb', 'JTSB (運輸安全委員会) investigates serious accidents to prevent repeats, not to blame'],
    ['b1', ''],
    ['h2', '# Risk register'],
    ['matrix', 'Score = likelihood (1–5) × impact (1–5)'],
    ['top', 'Top risks: platform falls 16, level-crossing crashes 15'],
    ['ctrl', 'Controls: platform doors, fewer level crossings, quake sensors, network separation'],
    ['resid', 'Total score 65 → 31 after controls; review every year']
  ]);
  /* [label, likelihood, impact, likelihood after, impact after, control] */
  var K_R = [['Platform fall', 4, 4, 2, 4, 'Platform doors'], ['Level-crossing crash', 3, 5, 1, 5, 'Remove crossings, obstacle detection'],
    ['Earthquake', 2, 5, 2, 3, 'Quake sensors cut power, stronger viaducts'], ['Cyber attack', 3, 4, 2, 3, 'Network separation, monitoring'],
    ['Signal failure', 4, 3, 3, 2, 'Duplicate equipment, spare parts']];
  var K_B = K_R.map(function (r) { return r[1] * r[2]; }), K_A = K_R.map(function (r) { return r[3] * r[4]; });
  var K_UP = 250, K_FARE = 230;                    /* example approved upper limit and charged fare, ¥ */
  if (sum(K_B) !== 65 || sum(K_A) !== 31 || K_B[0] !== 16 || K_B[1] !== 15 || K_FARE > K_UP) throw new Error('rw-rules: data drifted');
  var kk = kit('rules');
  var MX = 70, MY = 50, MC = 56;
  var kCell = function (L, I2) { return [MX + (L - 1) * MC + MC / 2, MY + (5 - I2) * MC + MC / 2]; };
  var kGrid = '';
  for (var gi = 1; gi <= 5; gi++) for (var gl = 1; gl <= 5; gl++) {
    var sc = gi * gl;
    kGrid += kk.box('m' + gl + gi, MX + (gl - 1) * MC, MY + (5 - gi) * MC, '', { w: MC - 2, h: MC - 2, cls: 'trailways-cell ' + (sc >= 15 ? 'red' : sc >= 8 ? 'amber' : 'green') });
  }
  var K_GRID = []; for (gi = 1; gi <= 5; gi++) for (gl = 1; gl <= 5; gl++) K_GRID.push('m' + gl + gi);
  K_GRID = K_GRID.join(' ') + ' ax1 ax2';
  var K_DOTS = K_R.map(function (r, k) { return 'd' + k; }).join(' ');
  var kDots = function (a, after) {
    K_R.forEach(function (r, k) {
      var p = after ? kCell(r[3], r[4]) : kCell(r[1], r[2]);
      var off = [[-12, -12], [12, 12], [-12, 12], [12, -12], [0, 0]][k];
      a.move(kk.id('d' + k), p[0] - 12 + off[0], p[1] - 12 + off[1]);
    });
  };
  var kList = function (after) {
    return K_R.map(function (r, k) {
      return '<div class="field"><i>' + (k + 1) + ' ' + r[0] + '</i><b>' + (after ? K_B[k] + ' → ' + K_A[k] : K_B[k]) + '</b></div>';
    }).join('');
  };
  var K_REG = 'mlit op';
  S.push({
    level: 'adv', id: 'rw-rules', title: 'Rules, Safety and Risk', pillar: 'Regulation', file: 'rules.md',
    tag: 'A railway runs under a <b>licence</b>, approved <b>fare limits</b> and its own <b>safety management</b>; a risk register shows where to spend on safety.',
    code: N1.code,
    html: svg(kk.wire('w0', 'M 250 92 L 318 92', {}) + kk.wire('w1', 'M 552 92 L 482 92', {})) +
      kk.box('mlit', 40, 40, '<span class="trailways-ico">🏛️</span><b>MLIT</b><small>licences · standards · fares</small>', { w: 210, h: 104, cls: 'trailways-node blue' }) +
      kk.box('op', 320, 40, '<span class="trailways-ico">🚆</span><b>Hoshino Railway</b><small>runs safely, reports incidents</small>', { w: 160, h: 104, cls: 'trailways-node green' }) +
      kk.box('jtsb', 552, 40, '<span class="trailways-ico">🔍</span><b>JTSB</b><small>independent accident investigation</small>', { w: 210, h: 104, cls: 'trailways-node purple' }) +
      kk.box('c1', 40, 180, hd('Licence') + li('Opening a line, its route and its technical standards all need MLIT approval.'), { w: 360, cls: 'card blue trailways-card' }) +
      kk.box('c2', 40, 180, hd('Upper-limit fare approval (上限認可)') + '<div class="field"><i>Approved upper limit</i><b>¥' + K_UP + '</b></div><div class="field"><i>Fare charged (notified)</i><b>¥' + K_FARE + '</b></div>', { w: 400, cls: 'card amber trailways-card' }) +
      kk.box('c3', 40, 180, hd('Safety management') + li('The president and board own safety, not only the safety office.') + li('Report near misses, fix causes, check that fixes work.'), { w: 420, cls: 'card green trailways-card' }) +
      kk.box('c4', 340, 180, hd('Accident investigation') + li('Finds causes and recommends changes; it does not decide blame or punishment.'), { w: 420, cls: 'card purple trailways-card' }) +
      kGrid +
      kk.box('ax1', MX, MY + 5 * MC + 4, 'Likelihood →', { w: 5 * MC, cls: 'trailways-ax trailways-c' }) +
      kk.box('ax2', 4, MY + 2 * MC, 'Impact ↑', { w: 60, cls: 'trailways-ax' }) +
      K_R.map(function (r, k) { var p = kCell(r[1], r[2]); return kk.box('d' + k, p[0] - 12, p[1] - 12, k + 1, { w: 24, h: 24, cls: 'trailways-x' }); }).join('') +
      kk.box('l1', 400, 50, hd('Risk scores') + kList(false), { w: 370, cls: 'card gray trailways-card' }) +
      kk.box('l2', 400, 50, hd('After controls') + kList(true) + '<div class="field"><i>Total</i><b>' + sum(K_B) + ' → ' + sum(K_A) + '</b></div>', { w: 370, cls: 'card green trailways-card' }) +
      kk.box('ct', 400, 50, hd('Controls') + K_R.map(function (r, k) { return li('<b>' + (k + 1) + '</b> ' + r[5]); }).join(''), { w: 370, cls: 'card blue trailways-card' }) +
      kk.moral('Rules set the floor; a risk register decides where safety money goes'),
    steps: [
      { line: N1.at('h', 'mlit'), say: 'In Japan, the <b>Ministry of Land, Infrastructure, Transport and Tourism</b> (MLIT) licenses railway operators under the <b>Railway Business Act</b>.', run: function (a) {
        kk.paint(a, K_REG + ' c1'); kk.wires(a, 'w0'); kDots(a, false);
      }, wait: 4000 },
      { line: N1.at('fare'), say: 'Fares use <b>upper-limit approval</b>: MLIT approves a ceiling, and the railway sets its actual fares below it by notification.', run: function (a) {
        kk.paint(a, K_REG + ' c2'); kk.wires(a, 'w0'); kDots(a, false);
      }, wait: 4000 },
      { line: N1.at('sms'), say: 'Since 2006, <b>transport safety management</b> makes top management responsible for safety. MLIT reviews how the system works in practice.', run: function (a) {
        kk.paint(a, K_REG + ' c3'); kk.wires(a, 'w0'); kDots(a, false);
      }, wait: 4200 },
      { line: N1.at('jtsb'), say: 'The <b>Japan Transport Safety Board</b> investigates serious accidents and incidents. Its job is to find causes and prevent repeats, not to assign blame.', run: function (a) {
        kk.paint(a, K_REG + ' jtsb c4'); kk.wires(a, 'w0 w1'); kDots(a, false);
      }, wait: 4200 },
      { line: N1.at('h2', 'matrix'), say: 'Inside the company, a <b>risk register</b> scores each risk: likelihood × impact, each from 1 to 5. Here are five of Hoshino’s risks.', run: function (a) {
        kk.paint(a, K_GRID + ' ' + K_DOTS + ' l1'); kk.wires(a, ''); kDots(a, false);
      }, wait: 4200 },
      { line: N1.at('top'), say: 'The top two are <b>platform falls</b> (' + K_B[0] + ') and <b>level-crossing crashes</b> (' + K_B[1] + '). They get money and attention first.', run: function (a) {
        kk.paint(a, K_GRID + ' ' + K_DOTS + ' l1'); kk.wires(a, ''); kDots(a, false); a.flash(kk.id('d0')); a.flash(kk.id('d1'));
      }, wait: 4000 },
      { line: N1.at('ctrl'), say: 'Controls move each risk: <b>platform doors</b> stop falls, removing crossings cuts crashes, and quake sensors cut power to trains when shaking starts.', run: function (a) {
        kk.paint(a, K_GRID + ' ' + K_DOTS + ' ct'); kk.wires(a, ''); kDots(a, true);
      }, wait: 4400 },
      { line: N1.at('resid'), say: 'The total score falls from <b>' + sum(K_B) + '</b> to <b>' + sum(K_A) + '</b>, but never to zero. <b>Cyber</b> risk grows as signalling and ticketing go online, so the register is reviewed every year.', run: function (a) {
        kk.paint(a, K_GRID + ' ' + K_DOTS + ' l2'); kk.wires(a, ''); kDots(a, true);
      }, wait: 4400 },
      { line: N1.at('mlit', 'sms', 'resid'), say: 'Law sets the minimum; the safety system and the risk register decide what the railway does <b>beyond</b> it.', run: function (a) {
        kk.paint(a, K_GRID + ' ' + K_DOTS + ' l2 moral'); kk.wires(a, ''); kDots(a, true);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Signals and capacity ======================= */
  var N2 = notes('rw-signal', [
    ['h', '# Fixed blocks'],
    ['block', 'The track is cut into blocks; only one train may be in a block'],
    ['aspect', 'Behind a train: red, then yellow, then green'],
    ['gap', 'The train behind keeps at least two clear blocks'],
    ['fix', 'Gap 3 × 400 m + 200 m train = 1,400 m ÷ 20 m/s = 70 s; + stop 40 s + margin 10 s = 120 s'],
    ['ats', 'ATS / ATC: brakes the train automatically at a red signal or over the speed limit'],
    ['b1', ''],
    ['h2', '# Moving block (CBTC)'],
    ['cbtc', 'Trains report their position by radio; the safe gap moves with the train'],
    ['mov', 'Gap 250 m braking + 150 m margin + 200 m train = 600 m = 30 s; + 40 + 10 = 80 s'],
    ['dwell', 'Now the 40 s stop is half the headway: doors and platforms set capacity']
  ]);
  var G_BLK = 400, G_TRAIN = 200, G_V = 20, G_DWELL = 40, G_MARG = 10, G_BRAKE = 250, G_SAFE = 150;
  var G_FIX = (3 * G_BLK + G_TRAIN) / G_V + G_DWELL + G_MARG, G_MOV = (G_BRAKE + G_SAFE + G_TRAIN) / G_V + G_DWELL + G_MARG;
  if (G_FIX !== 120 || G_MOV !== 80 || 3600 / G_FIX !== 30 || 3600 / G_MOV !== 45 || G_DWELL * 2 !== G_MOV) throw new Error('rw-signal: data drifted');
  var kg = kit('sig');
  var G_PX = 0.3, GX0 = 40, GY = 160;                     /* px per metre; 400 m block = 120 px */
  var gBlocks = [0, 1, 2, 3, 4, 5].map(function (k) {
    return kg.box('b' + k, GX0 + k * G_BLK * G_PX, GY, 'B' + (k + 1), { w: G_BLK * G_PX - 4, h: 26, cls: 'trailways-gb gray' }) +
      kg.box('s' + k, GX0 + k * G_BLK * G_PX - 9, GY - 42, '', { w: 18, h: 18, cls: 'trailways-dot trailways-sig green' });
  }).join('');
  var G_BLKS = 'b0 b1 b2 b3 b4 b5', G_SIGS = 's0 s1 s2 s3 s4 s5';
  var gAspects = function (a, occ) {                        /* occ = index of A's block, or -1 for all green */
    for (var k = 0; k < 6; k++) {
      kg.tone(a, 's' + k, occ < 0 ? 'green' : k === occ ? 'red' : k === occ - 1 ? 'amber' : 'green');
      kg.tone(a, 'b' + k, occ >= 0 && k === occ ? 'red' : 'gray');
    }
  };
  var G_AX = 560, G_BFIX = 180, G_BMOV = G_AX - (G_BRAKE + G_SAFE) * G_PX - G_TRAIN * G_PX;
  S.push({
    level: 'adv', id: 'rw-signal', title: 'Signals and Capacity: From Fixed Blocks to CBTC', pillar: 'Digital', file: 'signal.md',
    tag: 'Signalling decides how close trains may run. Radio-based <b>moving block</b> shortens the gap, until <b>station stops</b> become the limit.',
    code: N2.code,
    html: kg.box('rail', GX0 - 10, GY + 32, '', { w: 740, h: 6, cls: 'trailways-rail' }) +
      gBlocks +
      kg.box('ta', G_AX, GY + 6, 'A', { w: G_TRAIN * G_PX, h: 16, cls: 'trailways-tok blue' }) +
      kg.box('tb', G_BFIX, GY + 6, 'B', { w: G_TRAIN * G_PX, h: 16, cls: 'trailways-tok amber' }) +
      kg.box('gap', GX0 + 2 * G_BLK * G_PX, GY + 46, '← 2 clear blocks →', { w: 2 * G_BLK * G_PX, cls: 'trailways-ax trailways-c' }) +
      kg.box('gap2', G_BMOV + G_TRAIN * G_PX, GY + 46, '← 400 m →', { w: (G_BRAKE + G_SAFE) * G_PX, cls: 'trailways-ax trailways-c' }) +
      kg.box('radio', 330, 30, '<span class="trailways-ico">📡</span><b>Train control computer</b>', { w: 200, h: 58, cls: 'trailways-node purple' }) +
      kg.box('brk', 120, 96, 'Auto brake!', { w: 120, cls: 'trailways-tag red' }) +
      kg.box('c1', 40, 236, hd('Fixed block headway') + '<div class="field"><i>Gap (3 blocks + train)</i><b>' + num(3 * G_BLK + G_TRAIN) + ' m · ' + (3 * G_BLK + G_TRAIN) / G_V + ' s</b></div><div class="field"><i>+ stop + margin</i><b>' + (G_DWELL + G_MARG) + ' s</b></div><div class="field"><i>Headway</i><b>' + G_FIX + ' s = ' + 3600 / G_FIX + ' trains/h</b></div>', { w: 380, cls: 'card gray trailways-card' }) +
      kg.box('c2', 440, 236, hd('Train protection') + li('<b>ATS</b> stops a train that passes a red signal.') + li('<b>ATC</b> also holds speed under the limit for each block.'), { w: 320, cls: 'card red trailways-card' }) +
      kg.box('c3', 400, 236, hd('Moving block headway') + '<div class="field"><i>Braking + margin + train</i><b>' + (G_BRAKE + G_SAFE + G_TRAIN) + ' m · ' + (G_BRAKE + G_SAFE + G_TRAIN) / G_V + ' s</b></div><div class="field"><i>+ stop + margin</i><b>' + (G_DWELL + G_MARG) + ' s</b></div><div class="field"><i>Headway</i><b>' + G_MOV + ' s = ' + 3600 / G_MOV + ' trains/h</b></div>', { w: 360, cls: 'card green trailways-card' }) +
      kg.box('c4', 40, 236, hd('Now the stop is the limit') + '<div class="field"><i>Station stop</i><b>' + G_DWELL + ' of ' + G_MOV + ' s</b></div>' + li('Wide doors, platform doors and staff who guide crowds keep stops short.'), { w: 340, cls: 'card amber trailways-card' }) +
      kg.moral('Signals set the gap; station stops set the final limit'),
    steps: [
      { line: N2.at('h', 'block'), say: 'Classic signalling cuts the line into <b>blocks</b>, each with a signal at its entry. Only one train may be inside a block at a time.', run: function (a) {
        kg.paint(a, 'rail ' + G_BLKS + ' ' + G_SIGS); gAspects(a, -1);
      }, wait: 3800 },
      { line: N2.at('aspect'), say: 'Train A is in block 5. The signal into block 5 shows <b>red</b>, the one before it <b>yellow</b> (be ready to stop), and the others <b>green</b>.', run: function (a) {
        kg.paint(a, 'rail ' + G_BLKS + ' ' + G_SIGS + ' ta'); gAspects(a, 4);
      }, wait: 4000 },
      { line: N2.at('gap'), say: 'Train B behind must keep <b>two clear blocks</b> between itself and A, so it can always stop before a red signal.', run: function (a) {
        kg.paint(a, 'rail ' + G_BLKS + ' ' + G_SIGS + ' ta tb gap'); gAspects(a, 4); a.move(kg.id('tb'), G_BFIX, GY + 6);
      }, wait: 3800 },
      { line: N2.at('fix'), say: 'With 400 m blocks, that gap takes 70 s at 20 m/s. Add a 40 s station stop and a margin: a train every <b>' + G_FIX + ' s</b>, or <b>' + 3600 / G_FIX + ' an hour</b>.', run: function (a) {
        kg.paint(a, 'rail ' + G_BLKS + ' ' + G_SIGS + ' ta tb gap c1'); gAspects(a, 4); a.move(kg.id('tb'), G_BFIX, GY + 6);
      }, wait: 4400 },
      { line: N2.at('ats'), say: 'If a driver misses a red signal, <b>ATS</b> or <b>ATC</b> brakes the train automatically. Japanese railways use such systems widely.', run: function (a) {
        kg.paint(a, 'rail ' + G_BLKS + ' ' + G_SIGS + ' ta tb brk c1 c2'); gAspects(a, 4); a.move(kg.id('tb'), G_BFIX, GY + 6); a.flash(kg.id('brk'));
      }, wait: 4200 },
      { line: N2.at('h2', 'cbtc'), say: 'With <b>moving block</b> (CBTC), trains report their exact position by radio. The safe gap is no longer whole blocks: it moves with the train ahead.', run: function (a) {
        kg.paint(a, 'rail ta tb radio'); gAspects(a, -1); a.move(kg.id('tb'), G_BFIX, GY + 6);
        a.send(kg.id('ta'), kg.id('radio'), 'pos'); a.later(700, function () { a.send(kg.id('radio'), kg.id('tb'), 'limit'); });
      }, wait: 4200 },
      { line: N2.at('mov'), say: 'B may now close up to braking distance plus a margin. The headway drops to <b>' + G_MOV + ' s</b>: <b>' + 3600 / G_MOV + ' trains an hour</b> on the same track.', run: function (a) {
        kg.paint(a, 'rail ta tb radio gap2 c3'); gAspects(a, -1); a.move(kg.id('tb'), G_BMOV, GY + 6);
      }, wait: 4400 },
      { line: N2.at('dwell'), say: 'Look at the sum again: the <b>' + G_DWELL + ' s stop</b> is now half the headway. Doors, platforms and crowd flow decide the real capacity.', run: function (a) {
        kg.paint(a, 'rail ta tb radio gap2 c3 c4'); gAspects(a, -1); a.move(kg.id('tb'), G_BMOV, GY + 6);
      }, wait: 4200 },
      { line: N2.at('fix', 'mov', 'dwell'), say: 'Radio-based control is already used on some Japanese lines. It adds capacity, but only together with <b>shorter station stops</b>.', run: function (a) {
        kg.paint(a, 'rail ta tb radio gap2 c1 c3 moral'); gAspects(a, -1); a.move(kg.id('tb'), G_BMOV, GY + 6);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Predictive maintenance ======================= */
  var N3 = notes('rw-predict', [
    ['h', '# Three ways to maintain'],
    ['rtf', 'Run to failure: fix it when it breaks (delays, angry riders)'],
    ['tbm', 'Time-based: replace on a fixed schedule (good parts replaced too)'],
    ['cbm', 'Condition-based: measure and fix what is wearing out'],
    ['b1', ''],
    ['h2', '# Door 12, car 3: opening time per week'],
    ['trend', 'Normal 3.0 s, slowly rising'],
    ['alert', 'Alert at 3.4 s (week 18): fixed in a planned night slot'],
    ['pipe', 'Train logger → upload at depot → data platform → model → work order'],
    ['b2', ''],
    ['h3', '# Is it worth it? (example, ¥m a year)'],
    ['cost', 'Time-based 32 → condition-based 17.5'],
    ['model', '20 alerts, 15 real: precision 75%; caught 15 of 17 faults: recall 88%']
  ]);
  var P_WK = [3.00, 3.01, 3.00, 3.02, 3.03, 3.02, 3.04, 3.05, 3.07, 3.08, 3.10, 3.13, 3.16, 3.20, 3.25, 3.31, 3.38, 3.46, 3.55, 3.66];
  var P_TH = 3.4, P_ALERT = -1;
  for (var w = 0; w < P_WK.length; w++) if (P_WK[w] >= P_TH) { P_ALERT = w; break; }
  var P_DOORS = 400, P_UNIT = 0.05, P_FAIL = 1;              /* doors, ¥m per overhaul, ¥m per in-service failure */
  var P_T = [P_DOORS * P_UNIT, 12 * P_FAIL, 0], P_C = [150 * P_UNIT, 4 * P_FAIL, 6];
  var P_AL = 20, P_TP = 15, P_REAL = 17;
  var P_PREC = pct(P_TP, P_AL), P_REC = pct(P_TP, P_REAL);
  if (P_ALERT !== 17 || sum(P_T) !== 32 || sum(P_C) !== 17.5 || P_PREC !== 75 || P_REC !== 88) throw new Error('rw-predict: data drifted');
  var kq = kit('pdm');
  var QX = 60, QY = 70, QW = 380, QH = 250, QMIN = 2.9, QMAX = 3.8;
  var qX = function (k) { return Math.round(QX + 10 + k * (QW - 20) / (P_WK.length - 1)); };
  var qY = function (v) { return Math.round(QY + QH - (v - QMIN) / (QMAX - QMIN) * QH); };
  var qPts = P_WK.map(function (v, k) {
    return kq.box('p' + k, qX(k) - 5, qY(v) - 5, '', { w: 10, h: 10, cls: 'trailways-dot ' + (k >= P_ALERT ? 'red' : 'blue') });
  }).join('');
  var Q_P1 = P_WK.slice(0, 12).map(function (v, k) { return 'p' + k; }).join(' ');
  var Q_PA = P_WK.map(function (v, k) { return 'p' + k; }).join(' ');
  var Q_PTA = P_WK.slice(0, P_ALERT + 1).map(function (v, k) { return 'p' + k; }).join(' ');
  var Q_CH = 'grid yl xl';
  var qBar = function (k, y, parts, label) {
    var x = 40, out = kq.box(k + 'l', 40, y - 22, label + ' <b>¥' + sum(parts) + 'm</b>', { w: 400, cls: 'trailways-cap' });
    [['Overhauls', 'blue'], ['Failures', 'red'], ['Sensors + platform', 'purple']].forEach(function (n, i) {
      if (!parts[i]) return;
      var wpx = Math.round(parts[i] * 12);
      out += kq.box(k + i, x, y, wpx >= 70 ? n[0] + '<br>' + parts[i] : parts[i], { w: wpx, h: 44, cls: 'trailways-seg ' + n[1] });
      x += wpx;
    });
    return out;
  };
  var Q_PIPE = [['log', '🚃', 'Train logger'], ['up', '📶', 'Upload at depot'], ['plat', '🗄️', 'Data platform'], ['mdl', '🤖', 'Model'], ['wo', '🛠️', 'Work order']];
  S.push({
    level: 'adv', id: 'rw-predict', title: 'Predictive Maintenance with Train Data', pillar: 'AI & data', file: 'predict.md',
    tag: 'Sensors on trains show parts <b>wearing out</b> before they fail, so crews fix them at night instead of in the morning peak.',
    code: N3.code,
    html: svg(Q_PIPE.slice(1).map(function (n, k) { return kq.wire('pw' + k, 'M ' + (162 + k * 152) + ' 84 L ' + (180 + k * 152) + ' 84', {}); }).join('')) +
      kq.box('s1', 40, 60, hd('Run to failure') + li('Cheap until a door jams at 08:00 and the whole line is late.'), { w: 230, cls: 'card red trailways-card' }) +
      kq.box('s2', 285, 60, hd('Time-based') + li('Overhaul every door every year, worn or not.'), { w: 230, cls: 'card amber trailways-card' }) +
      kq.box('s3', 530, 60, hd('Condition-based') + li('Measure every door, fix the ones that are wearing out.'), { w: 230, cls: 'card green trailways-card' }) +
      kq.box('grid', QX, QY, '', { w: QW, h: QH, cls: 'trailways-grid' }) +
      kq.box('yl', QX, QY - 26, 'Door 12 opening time (s), weekly average', { w: QW, cls: 'trailways-cap' }) +
      kq.box('xl', QX, QY + QH + 6, 'week 1 → week ' + P_WK.length, { w: QW, cls: 'trailways-ax trailways-c' }) +
      kq.box('th', QX, qY(P_TH), '', { w: QW, cls: 'trailways-line red' }) +
      kq.box('tht', QX + 6, qY(P_TH) - 22, 'Alert ' + P_TH + ' s', { w: 110, cls: 'trailways-cap' }) +
      qPts +
      kq.box('fix', qX(P_ALERT) - 150, qY(P_TH) - 50, 'Fixed at night', { w: 130, cls: 'trailways-tag green' }) +
      kq.box('k1', 470, 70, hd('Normal wear') + '<div class="field"><i>New door</i><b>' + P_WK[0].toFixed(2) + ' s</b></div><div class="field"><i>Week 12</i><b>' + P_WK[11].toFixed(2) + ' s</b></div>', { w: 300, cls: 'card blue trailways-card' }) +
      kq.box('k2', 470, 70, hd('Alert') + '<div class="field"><i>Week ' + (P_ALERT + 1) + '</i><b>' + P_WK[P_ALERT].toFixed(2) + ' s</b></div>' + li('A work order books the repair for that night, before the door fails in service.'), { w: 300, cls: 'card red trailways-card' }) +
      Q_PIPE.map(function (n, k) { return kq.box(n[0], 30 + k * 152, 50, '<span class="trailways-ico">' + n[1] + '</span><b>' + n[2] + '</b>', { w: 132, h: 68, cls: 'trailways-node ' + (k === 3 ? 'purple' : 'blue') }); }).join('') +
      kq.box('geo', 30, 150, hd('Same idea on the track') + li('Sensors on ordinary trains measure the track every day, instead of a few times a year with an inspection car.'), { w: 740, cls: 'card gray trailways-card' }) +
      qBar('bt', 200, P_T, 'Time-based') + qBar('bc', 300, P_C, 'Condition-based') +
      kq.box('m1', 470, 150, hd('Model quality') + '<div class="field"><i>Precision ' + P_TP + ' ÷ ' + P_AL + '</i><b>' + P_PREC + '%</b></div><div class="field"><i>Recall ' + P_TP + ' ÷ ' + P_REAL + '</i><b>' + P_REC + '%</b></div>' + li('False alarms waste crews; missed faults reach passengers.'), { w: 300, cls: 'card purple trailways-card' }) +
      kq.moral('Measure the wear, fix it at night, keep the peak running'),
    steps: [
      { line: N3.at('h', 'rtf'), say: 'The simplest strategy is <b>run to failure</b>. It looks cheap, until a door jams in the morning peak and every train behind it is late.', run: function (a) {
        kq.paint(a, 's1'); kq.wires(a, '');
      }, wait: 3800 },
      { line: N3.at('tbm'), say: '<b>Time-based</b> maintenance replaces parts on a fixed schedule. Fewer failures, but many good parts are replaced too early.', run: function (a) {
        kq.paint(a, 's1 s2'); kq.wires(a, '');
      }, wait: 3800 },
      { line: N3.at('cbm'), say: '<b>Condition-based</b> (predictive) maintenance measures each part and fixes the ones that are actually wearing out.', run: function (a) {
        kq.paint(a, 's1 s2 s3'); kq.wires(a, ''); a.flash(kq.id('s3'));
      }, wait: 3800 },
      { line: N3.at('h2', 'trend'), say: 'A logger on the train records how long <b>door 12</b> takes to open, every time. Week by week the average stays near ' + P_WK[0].toFixed(1) + ' s, then starts to rise.', run: function (a) {
        kq.paint(a, Q_CH + ' ' + Q_P1 + ' k1'); kq.wires(a, '');
      }, wait: 4200 },
      { line: N3.at('alert'), say: 'In week <b>' + (P_ALERT + 1) + '</b> it crosses the <b>' + P_TH + ' s</b> alert line. The repair is booked for that night, before the door fails in service.', run: function (a) {
        kq.paint(a, Q_CH + ' th tht ' + Q_PTA + ' k2 fix'); kq.wires(a, ''); a.flash(kq.id('p' + P_ALERT));
      }, wait: 4400 },
      { line: N3.at('pipe'), say: 'Behind it sits a <b>data pipeline</b>: train loggers upload at the depot, a platform stores the data, a model scores each part and raises a <b>work order</b>.', run: function (a) {
        kq.paint(a, Q_PIPE.map(function (n) { return n[0]; }).join(' ') + ' geo'); kq.wires(a, 'pw0 pw1 pw2 pw3');
        a.send(kq.id('log'), kq.id('plat'), 'data'); a.later(800, function () { a.send(kq.id('mdl'), kq.id('wo'), 'order'); });
      }, wait: 4400 },
      { line: N3.at('h3', 'cost'), say: 'For ' + P_DOORS + ' doors (example figures): time-based costs <b>¥' + sum(P_T) + 'm</b> a year; condition-based, with sensors and a platform, <b>¥' + sum(P_C) + 'm</b>.', run: function (a) {
        kq.paint(a, Q_PIPE.map(function (n) { return n[0]; }).join(' ') + ' btl bt0 bt1 bcl bc0 bc1 bc2'); kq.wires(a, 'pw0 pw1 pw2 pw3');
      }, wait: 4400 },
      { line: N3.at('model'), say: 'Judge the model on two numbers: <b>precision</b> (' + P_PREC + '% of alerts were real) and <b>recall</b> (' + P_REC + '% of real faults were caught).', run: function (a) {
        kq.paint(a, Q_PIPE.map(function (n) { return n[0]; }).join(' ') + ' btl bt0 bt1 bcl bc0 bc1 bc2 m1'); kq.wires(a, 'pw0 pw1 pw2 pw3');
      }, wait: 4400 },
      { line: N3.at('cbm', 'alert', 'cost'), say: 'Predictive maintenance turns surprise failures into <b>planned night work</b>, and that protects the morning peak.', run: function (a) {
        kq.paint(a, Q_CH + ' th tht ' + Q_PA + ' fix moral'); kq.wires(a, '');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rw-rules': {
      facts: [
        ['MLIT (国土交通省)', 'The national ministry that licenses railways, sets technical standards and approves fare limits.'],
        ['Railway Business Act (鉄道事業法)', 'The main Japanese law for railway businesses: licences, fares and operations.'],
        ['Upper-limit approval (上限認可)', 'MLIT approves a fare ceiling; fares below it are set by notification.'],
        ['Transport safety management (運輸安全マネジメント)', 'Since 2006: top management is responsible for a working safety system, reviewed by MLIT.'],
        ['JTSB (運輸安全委員会)', 'Independent board that investigates serious accidents and incidents to prevent repeats.']
      ],
      pitfalls: [
        'Treating compliance as the goal: meeting the minimum rules does not mean the main risks are controlled.',
        'Scoring risks once and forgetting them: likelihood changes as systems, staff and climate change.',
        'Blaming individuals after an incident instead of fixing the system that let it happen.'
      ],
      uses: [
        'Safety teams keep a risk register and report the top risks to the board.',
        'Investment plans rank platform doors, crossing removal and quake measures by risk reduced per yen.',
        'Consultants help operators prepare fare revision applications with cost data.'
      ],
      interview: [
        { q: 'How are railway fares controlled in Japan?', a: 'MLIT approves an upper limit based on cost; the operator then sets actual fares at or below it by notification.' },
        { q: 'Likelihood 4, impact 4, and a control cuts likelihood to 2. What is the new score?', a: '2 × 4 = 8, down from 16. The impact stays the same because the consequence of a fall is unchanged.' }
      ]
    },
    'rw-signal': {
      facts: [
        ['Fixed block', 'Track split into sections with signals; one train per block.'],
        ['Signal aspects', 'Red = stop, yellow = be ready to stop, green = proceed (simplified).'],
        ['ATS / ATC', 'Automatic train protection: brakes at a red signal (ATS) or keeps speed under the limit (ATC).'],
        ['CBTC / moving block', 'Radio-based control; the safe gap follows the train ahead instead of fixed blocks.'],
        ['Headway', 'Minimum time between trains; 3600 ÷ headway in seconds = trains per hour.']
      ],
      pitfalls: [
        'Expecting new signalling alone to add capacity while station stops stay long.',
        'Ignoring the turnback at the end of the line, which can cap capacity like a station stop does.',
        'Underestimating migration risk: switching signalling on a live line takes years of night work.'
      ],
      uses: [
        'Metro and suburban operators upgrade signalling to run more trains an hour.',
        'Planners check that platforms, turnbacks and power can handle the shorter headway.',
        'Safety cases show that the new system stops trains in every failure scenario.'
      ],
      interview: [
        { q: 'Headway 90 s. How many trains an hour?', a: '3600 ÷ 90 = 40 trains an hour.' },
        { q: 'Why does moving block increase capacity?', a: 'The gap between trains is set by real braking distance and position, not by whole fixed blocks, so trains can run closer safely.' }
      ]
    },
    'rw-predict': {
      facts: [
        ['Time-based maintenance (TBM)', 'Work on a fixed schedule of time or distance, whatever the condition.'],
        ['Condition-based maintenance (CBM)', 'Work triggered by measured condition, such as wear or vibration.'],
        ['Precision', 'Share of alerts that are real faults; low precision wastes crews.'],
        ['Recall', 'Share of real faults caught; low recall lets failures reach passengers.'],
        ['Work order', 'The maintenance system record that books a repair, staff and parts.']
      ],
      pitfalls: [
        'Building a model without a way to act on it: alerts must reach the maintenance system as work orders.',
        'Moving away from time-based rules without checking what the safety rules require.',
        'Training on too few failures: rare faults give the model little to learn from.'
      ],
      uses: [
        'Door, brake and air-conditioning data from in-service trains.',
        'Track geometry measured by sensors on ordinary trains.',
        'Wayside detectors that spot hot axles or flat wheels as trains pass.'
      ],
      interview: [
        { q: 'A model raised 40 alerts; 30 were real. There were 36 real faults. Precision and recall?', a: 'Precision 30 ÷ 40 = 75%; recall 30 ÷ 36 ≈ 83%.' },
        { q: 'What do you need besides a good model?', a: 'Clean data from the trains, a link to the maintenance system, crews and night slots to do the work, and agreement on the safety rules.' }
      ]
    }
  });
})();
