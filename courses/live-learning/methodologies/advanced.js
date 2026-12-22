/* Software Development Methodologies — Advanced lessons (level 'adv'): Lean & the 7 wastes, scaling agile,
 * hybrid & Water-Scrum-Fall, DevOps & continuous delivery.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`; a missing text throws).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * All numbers come from the fixed data below, with checks that throw if they drift.
 * Companies and people are fictional. CSS: advanced.css (every class and id prefixed sm3-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('methodologies ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    all.forEach(function (k) { if (on.indexOf(k) !== -1) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var pct = function (p, w) { return Math.round(100 * p / w); };

  var S = [];

  /* ======================= 1. Lean & the 7 wastes ======================= */
  var lnCode = [
    '# Lean · from the Toyota Production System',
    'Value = what the customer would pay for',
    'Waste (無駄 muda) = everything else',
    '',
    '# 7 wastes, software version (Poppendieck)',
    '1 Partially done work · 2 Extra features',
    '3 Relearning · 4 Handoffs',
    '5 Delays · 6 Task switching · 7 Defects',
    '',
    '# Value-stream map (VSM)',
    '- Follow one request from idea to customer',
    '- Work time: someone is actively on it',
    '- Wait time: it sits in a queue',
    'Flow efficiency = work time ÷ lead time',
    '',
    '# Improve the flow',
    '- Attack the biggest wait first',
    '- Smaller batches, fewer handoffs',
    '- Build quality in: stop and fix (自働化 jidoka)',
    '- Repeat: 改善 kaizen · continuous improvement'
  ];
  var lnAt = finder(lnCode, 'lean');
  /* [software waste, factory waste, example, tone] */
  var LN_W = [
    ['Partially done work', 'factory: inventory', 'Code merged weeks ago but still not released.', 'amber'],
    ['Extra features', 'factory: overproduction', 'A report screen nobody has opened since launch.', 'amber'],
    ['Relearning', 'factory: extra processing', 'Re-discovering a decision nobody wrote down.', 'purple'],
    ['Handoffs', 'factory: transportation', 'Analyst → developer → tester → ops: knowledge leaks at each step.', 'purple'],
    ['Delays', 'factory: waiting', 'Waiting 5 days for a test environment or a sign-off.', 'red'],
    ['Task switching', 'factory: motion', 'One developer split across four projects.', 'red'],
    ['Defects', 'factory: defects', 'A bug found in production costs far more than one found in review.', 'red']
  ];
  /* value stream for one ShopCo request, in days: [step, work, wait before (now), wait before (after kaizen), fix] */
  var LN_VSM = [
    ['Analyse', 2, 12, 4, 'smaller backlog, limit work in progress'],
    ['Build', 4, 6, 6, ''],
    ['Test', 2, 5, 1, 'testers join the team'],
    ['Release', 1, 9, 1, 'automated deploy, any weekday']
  ];
  var lnSum = function (i) { return LN_VSM.reduce(function (s, r) { return s + r[i]; }, 0); };
  var LN_WORK = lnSum(1), LN_Q0 = lnSum(2), LN_Q1 = lnSum(3);
  var LN_LT0 = LN_WORK + LN_Q0, LN_LT1 = LN_WORK + LN_Q1;
  var LN_FE0 = pct(LN_WORK, LN_LT0), LN_FE1 = pct(LN_WORK, LN_LT1);
  if (LN_W.length !== 7 || LN_WORK !== 9 || LN_LT0 !== 41 || LN_LT1 !== 21 || LN_FE0 !== 22 || LN_FE1 !== 43) throw new Error('lean: data');
  /* the two biggest waits are the ones attacked first */
  var LN_BIG = LN_VSM.map(function (r, k) { return [r[2], k]; }).sort(function (x, y) { return y[0] - x[0]; }).slice(0, 2).map(function (p) { return p[1]; });
  if (LN_BIG.join() !== '0,3') throw new Error('lean: biggest waits');
  /* geometry: [wait triangle][process box] x 4 */
  var LN_TW = 56, LN_BW = 118, LN_X0 = 20, LN_STEP = LN_TW + 10 + LN_BW + 10;
  var lnTx = function (k) { return LN_X0 + k * LN_STEP; };
  var lnBx = function (k) { return lnTx(k) + LN_TW + 10; };
  var LN_HI = 214, LN_LO = 244;
  var lnLadder = (function () {
    var d = 'M ' + (lnTx(0) - 4) + ' ' + LN_HI;
    LN_VSM.forEach(function (r, k) {
      d += ' H ' + (lnTx(k) + LN_TW + 5) + ' V ' + LN_LO + ' H ' + (lnBx(k) + LN_BW + 5) + (k < LN_VSM.length - 1 ? ' V ' + LN_HI : '');
    });
    return d;
  })();
  var TRI = function (k) {
    return '<svg viewBox="0 0 56 48" aria-hidden="true"><polygon points="28,3 53,45 3,45"/><text x="28" y="39">' + (k + 1) + '</text></svg>';
  };
  var lnTot = function (after) {
    var q = after ? LN_Q1 : LN_Q0, lt = after ? LN_LT1 : LN_LT0, fe = after ? LN_FE1 : LN_FE0;
    return '<div class="hd">' + (after ? 'After kaizen · ' : '') + 'lead time <b>' + lt + ' days</b></div>' +
      '<div class="sm3-bar"><i class="sm3-bw" style="width:' + (100 * LN_WORK / lt) + '%"></i><i class="sm3-bq" style="width:' + (100 * q / lt) + '%"></i></div>' +
      '<div class="sm3-li">work <b>' + LN_WORK + ' d</b> + waiting <b>' + q + ' d</b> → flow efficiency <b>' + LN_WORK + ' ÷ ' + lt + ' = ' + fe + '%</b></div>';
  };
  var lnWaits = function (a, after) {
    LN_VSM.forEach(function (r, k) { a.text('sm3-l-wl' + k, 'wait ' + (after ? r[3] : r[2]) + ' d'); });
  };
  var LN_TILES = ids('sm3-l-t', 7);
  var lnLit = function (a, on) {
    a.rm(LN_TILES, 'sm3-on');
    on.forEach(function (k) { a.add('sm3-l-t' + k, 'sm3-on'); });
    a.text('sm3-l-ex', '<div class="hd">At ShopCo this looks like…</div>' + on.map(function (k) {
      return '<div class="sm3-li"><b>' + (k + 1) + ' ' + LN_W[k][0] + ':</b> ' + LN_W[k][2] + '</div>';
    }).join(''));
  };
  var LN_VS = ids('sm3-l-b', 4).concat(ids('sm3-l-r', 4), ids('sm3-l-pl', 4));
  var LN_ALL = ['sm3-l-hd', 'sm3-l-val', 'sm3-l-wst', 'sm3-l-req', 'sm3-l-ex', 'sm3-l-tot', 'sm3-l-moral']
    .concat(LN_TILES, LN_VS, ids('sm3-l-wl', 4));
  var lnVsm = function (a, waits, after) {
    a.text('sm3-l-hd', 'Value-stream map · ShopCo request “gift wrap at checkout”<small>idea → analyse → build → test → release → customer</small>');
    paint(a, LN_ALL, 'sm3-l-hd ' + LN_VS.join(' ') + (waits ? ' ' + ids('sm3-l-wl', 4).join(' ') : '') + (after === undefined ? '' : ' sm3-l-tot'));
    if (waits) { a.draw('sm3-l-lad'); lnWaits(a, after); } else a.rm('sm3-l-lad', 'drawn');
    tone(a, ids('sm3-l-r', 4), 'gray');
  };
  S.push({
    level: 'adv', id: 'lean', title: 'Lean & the 7 Wastes', pillar: 'Lean', file: 'lean.md',
    tag: 'See your process as a <b>value stream</b>: most of a request’s life is waiting, not working.',
    code: lnCode.join('\n'),
    html: svg(wire('sm3-l-lad', lnLadder, { cls: 'sm3-lad green', marker: 'none' })) +
      I('sm3-l-hd', 60, 12, '', { w: 580, cls: 'sm3-strip hidden' }) +
      I('sm3-l-val', 60, 92, '<div class="hd">Value ✓</div><div class="sm3-li">code the customer actually uses</div>' +
        '<div class="sm3-li">fixing what they asked for</div><div class="sm3-li">learning what they really need</div>', { w: 320, cls: 'card green hidden' }) +
      I('sm3-l-wst', 420, 92, '<div class="hd">Waste ✗ (muda)</div><div class="sm3-li">work sitting in queues</div>' +
        '<div class="sm3-li">rework from late bugs</div><div class="sm3-li">features nobody uses</div>', { w: 320, cls: 'card red hidden' }) +
      I('sm3-l-req', 110, 280, 'Lean asks of every step: does the customer get more value from it?', { w: 580, cls: 'sm3-tag blue hidden' }) +
      LN_W.map(function (w, k) {
        var x = k < 4 ? 30 + k * 182 : 121 + (k - 4) * 182, y = k < 4 ? 76 : 164;
        return I('sm3-l-t' + k, x, y, '<b><i>' + (k + 1) + '</i>' + w[0] + '</b><small>' + w[1] + '</small>', { w: 170, h: 76, cls: 'sm3-tile ' + w[3] + ' hidden' });
      }).join('') +
      I('sm3-l-ex', 60, 254, '', { w: 680, cls: 'card gray hidden' }) +
      LN_VSM.map(function (r, k) {
        return I('sm3-l-r' + k, lnTx(k), 118, TRI(k), { w: LN_TW, cls: 'sm3-tri gray hidden' }) +
          I('sm3-l-b' + k, lnBx(k), 108, '<b>' + r[0] + '</b><small>work ' + r[1] + ' d</small>', { w: LN_BW, h: 64, cls: 'sm3-box blue hidden' }) +
          I('sm3-l-wl' + k, lnTx(k) - 12, LN_HI - 24, '', { w: LN_TW + 24, cls: 'sm3-lab sm3-c gray hidden' }) +
          I('sm3-l-pl' + k, lnBx(k), LN_LO + 6, r[1] + ' d', { w: LN_BW, cls: 'sm3-lab sm3-c green hidden' });
      }).join('') +
      I('sm3-l-tot', 60, 284, '', { w: 680, cls: 'card green sm3-tot hidden' }) +
      moral('sm3-l-moral', 'Make the work flow: remove the waiting, not the people'),
    steps: [
      { line: lnAt('# Lean', 'Value =', 'Waste'), say: '<b>Lean</b> comes from the Toyota Production System. It splits all activity into <b>value</b> and <b>waste</b> (muda).', run: function (a) {
        a.text('sm3-l-hd', 'Lean thinking<small>Value is defined by the customer — everything else is waste</small>');
        paint(a, LN_ALL, 'sm3-l-hd sm3-l-val sm3-l-wst sm3-l-req');
        a.rm('sm3-l-lad', 'drawn'); a.rm(LN_TILES, 'sm3-on');
      }, wait: 3600 },
      { line: lnAt('# 7 wastes', '1 Partially'), say: 'The 7 factory wastes have software versions. <b>Partially done work</b> is inventory; <b>extra features</b> are overproduction.', run: function (a) {
        a.text('sm3-l-hd', 'The 7 wastes of software<small>each one maps to a classic factory waste</small>');
        paint(a, LN_ALL, 'sm3-l-hd sm3-l-ex ' + LN_TILES.join(' '));
        a.rm('sm3-l-lad', 'drawn');
        lnLit(a, [0, 1]);
      }, wait: 3800 },
      { line: lnAt('3 Relearning'), say: '<b>Relearning</b> and <b>handoffs</b>: knowledge gets lost, so the same work is done twice.', run: function (a) {
        paint(a, LN_ALL, 'sm3-l-hd sm3-l-ex ' + LN_TILES.join(' '));
        lnLit(a, [2, 3]);
      }, wait: 3600 },
      { line: lnAt('5 Delays'), say: '<b>Delays</b>, <b>task switching</b> and <b>defects</b> — the wastes that hurt flow the most.', run: function (a) {
        paint(a, LN_ALL, 'sm3-l-hd sm3-l-ex ' + LN_TILES.join(' '));
        lnLit(a, [4, 5, 6]);
      }, wait: 3800 },
      { line: lnAt('# Value-stream', '- Follow one', '- Work time'), say: 'A <b>value-stream map</b> follows one request end to end. First, the hands-on <b>work</b> time of each step.', run: function (a) {
        lnVsm(a, false);
      }, wait: 3600 },
      { line: lnAt('- Wait time'), say: 'Now add the <b>waits</b>: the request sits in a queue before every step. The ladder shows wait (high) and work (low).', run: function (a) {
        lnVsm(a, true, undefined);
        LN_VSM.forEach(function (r, k) { a.later(200 + k * 250, function () { a.flash('sm3-l-wl' + k); }); });
      }, wait: 4000 },
      { line: lnAt('Flow efficiency'), say: 'Lead time is <b>' + LN_LT0 + ' days</b>, but only <b>' + LN_WORK + '</b> are work: flow efficiency is just <b>' + LN_FE0 + '%</b>.', run: function (a) {
        lnVsm(a, true, false);
        a.text('sm3-l-tot', lnTot(false)); tone(a, 'sm3-l-tot', 'amber');
      }, wait: 4200 },
      { line: lnAt('- Attack the biggest', '- Smaller batches', '- Build quality'), say: 'Attack the <b>biggest waits</b> first — the backlog queue and the monthly release window — not the people’s speed.', run: function (a) {
        lnVsm(a, true, false);
        tone(a, LN_BIG.map(function (k) { return 'sm3-l-r' + k; }), 'red');
        a.text('sm3-l-tot', '<div class="hd">Kaizen plan · biggest waits first</div>' + LN_VSM.map(function (r, k) {
          return r[4] ? '<div class="sm3-li">wait ' + (k + 1) + ' (' + r[2] + ' d → ' + r[3] + ' d): ' + r[4] + '</div>' : '';
        }).join(''));
        tone(a, 'sm3-l-tot', 'red');
      }, wait: 4200 },
      { line: lnAt('- Repeat'), say: 'Same work, less waiting: lead time drops to <b>' + LN_LT1 + ' days</b> and flow efficiency rises to <b>' + LN_FE1 + '%</b>. Then repeat.', run: function (a) {
        lnVsm(a, true, true);
        a.text('sm3-l-tot', lnTot(true)); tone(a, 'sm3-l-tot', 'green');
        tone(a, ids('sm3-l-r', 4), 'green');
        a.show('sm3-l-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Scaling agile ======================= */
  var scCode = [
    '# Why scaling is hard',
    '- One Scrum team: 10 or fewer people',
    '- More teams → more paths to keep in sync',
    'Paths between n teams = n × (n − 1) ÷ 2',
    '',
    '# Organise around value',
    '- Component teams: UI, API, DB → handoffs',
    '- Feature teams: one team, end to end',
    '- One product backlog, one Product Owner (LeSS)',
    '',
    '# Plan and sync together',
    '- Shared cadence: sprints start together',
    '- Joint planning, e.g. PI Planning (SAFe)',
    '- Program board: features + dependency strings',
    '- Scrum of Scrums: short sync between teams',
    '- One review / system demo of the whole product',
    '',
    '# Reduce before you coordinate',
    '- Remove dependencies first (re-team, decouple)',
    '- Add process only for what remains'
  ];
  var scAt = finder(scCode, 'scaling-agile');
  var paths = function (n) { return n * (n - 1) / 2; };
  if (paths(4) !== 6 || paths(8) !== 28) throw new Error('scaling-agile: paths');
  /* teams: [name, people, tone] */
  var SC_T = [['Checkout', 7, 'blue'], ['Catalogue', 6, 'green'], ['Payments', 7, 'amber'], ['Mobile app', 6, 'purple']];
  var SC_TP = [[90, 84], [530, 84], [90, 246], [530, 246]];
  var SC_TW = 180, SC_TH = 64;
  var scTc = function (k) { return [SC_TP[k][0] + SC_TW / 2, SC_TP[k][1] + SC_TH / 2]; };
  var SC_PAIRS = [];
  range(4).forEach(function (i) { range(4).forEach(function (j) { if (i < j) SC_PAIRS.push([i, j]); }); });
  if (SC_PAIRS.length !== paths(4)) throw new Error('scaling-agile: pairs');
  var ppl = function (n) { return '<span class="sm3-ppl">' + range(n).map(function () { return '<i></i>'; }).join('') + '</span>'; };
  var scTeam = function (t) { return '<b>' + t[0] + '</b><small>' + t[1] + ' people</small>' + ppl(t[1]); };
  /* program board: 4 teams x 4 sprints; cards [key, team, sprint before, sprint after, label] */
  var SC_F = [
    ['gift', 0, 2, 2, 'Gift-wrap UI'],
    ['fee', 2, 3, 1, 'Gift fee API'],
    ['img', 1, 1, 1, 'Wrap images'],
    ['app', 3, 3, 3, 'Gift in app'],
    ['srch', 1, 2, 2, 'Search filters'],
    ['tok', 2, 1, 2, 'Card tokens'],
    ['ord', 0, 4, 4, 'Order history']
  ];
  var scF = {}; SC_F.forEach(function (f, k) { scF[f[0]] = k; });
  /* dependencies [consumer, provider, removable once Checkout owns gift-wrap end to end] */
  var SC_D = [['gift', 'fee', 1], ['gift', 'img', 1], ['app', 'gift', 0], ['app', 'tok', 0], ['ord', 'fee', 1]];
  var scBad = function (col) {
    return SC_D.map(function (d, k) { return SC_F[scF[d[1]]][col] >= SC_F[scF[d[0]]][col] ? k : -1; }).filter(function (k) { return k >= 0; });
  };
  var scClash = function (col) {
    var seen = {};
    return SC_F.some(function (f) { var key = f[1] + ':' + f[col]; if (seen[key]) return true; seen[key] = 1; return false; });
  };
  var SC_BAD = scBad(2);
  var SC_KEEP = SC_D.filter(function (d) { return !d[2]; }).length;
  if (SC_BAD.join() !== '0' || scBad(3).length || scClash(2) || scClash(3) || SC_D.length !== 5 || SC_KEEP !== 2) throw new Error('scaling-agile: board data');
  var SC_BX = 170, SC_BY = 94, SC_CW = 140, SC_RH = 54, SC_FW = 128, SC_FH = 42;
  var scPos = function (k, col) { var f = SC_F[k]; return [SC_BX + (f[col] - 1) * SC_CW + 6, SC_BY + f[1] * SC_RH + 6]; };
  var scWire = function (id, d, col, cls) {
    var p = scPos(scF[d[1]], col), c = scPos(scF[d[0]], col);
    return wire(id, 'M ' + (p[0] + SC_FW / 2) + ' ' + (p[1] + SC_FH / 2) + ' L ' + (c[0] + SC_FW / 2) + ' ' + (c[1] + SC_FH / 2), { cls: cls, marker: 'none' });
  };
  var SC_DW = ids('sm3-s-d', SC_D.length), SC_EW = ids('sm3-s-e', SC_D.length);
  var SC_TWI = ids('sm3-s-tw', SC_PAIRS.length), SC_PW = ids('sm3-s-pw', 4), SC_CWI = ids('sm3-s-cw', 3);
  var SC_WALL = SC_DW.concat(SC_EW, SC_TWI, SC_PW, SC_CWI);
  var SC_BOARD = ['sm3-s-bh', 'sm3-s-grid'].concat(ids('sm3-s-bc', 4), ids('sm3-s-bt', 4), ids('sm3-s-f', SC_F.length));
  var SC_ALL = ['sm3-s-hd', 'sm3-s-one', 'sm3-s-c1', 'sm3-s-cnt', 'sm3-s-feat', 'sm3-s-ft', 'sm3-s-info', 'sm3-s-po', 'sm3-s-sync', 'sm3-s-moral']
    .concat(ids('sm3-s-tm', 4), ids('sm3-s-k', 3), ids('sm3-s-h', 2), ids('sm3-s-q', 4), SC_BOARD);
  var scHd = function (a, t, s) { a.text('sm3-s-hd', t + '<small>' + s + '</small>'); };
  var scBoard = function (a, col, extra, wireOn) {
    SC_F.forEach(function (f, k) { var p = scPos(k, col); a.move('sm3-s-f' + k, p[0], p[1]); });
    a.rm(ids('sm3-s-f', SC_F.length), 'sm3-warn');
    paint(a, SC_ALL, 'sm3-s-hd ' + SC_BOARD.join(' ') + ' ' + extra);
    wires(a, SC_WALL, wireOn);
  };
  S.push({
    level: 'adv', id: 'scaling-agile', title: 'Scaling Agile across Many Teams', pillar: 'Scaling',
    file: 'scaling.md',
    tag: 'Many teams, one product: organise around <b>value</b>, plan together and <b>cut dependencies</b> before adding process.',
    code: scCode.join('\n'),
    html: svg(
      SC_PAIRS.map(function (p, k) {
        var a0 = scTc(p[0]), b0 = scTc(p[1]);
        return wire('sm3-s-tw' + k, 'M ' + a0[0] + ' ' + a0[1] + ' L ' + b0[0] + ' ' + b0[1], { cls: 'sm3-path', marker: 'none' });
      }).join('') +
      wire('sm3-s-cw0', 'M 192 146 L 256 146') + wire('sm3-s-cw1', 'M 392 146 L 416 146') + wire('sm3-s-cw2', 'M 552 146 L 576 146') +
      range(4).map(function (k) { return wire('sm3-s-pw' + k, 'M 272 170 L 466 ' + (96 + k * 64)); }).join('') +
      SC_D.map(function (d, k) { return scWire('sm3-s-d' + k, d, 2, SC_BAD.indexOf(k) >= 0 ? 'sm3-bad' : 'sm3-str'); }).join('') +
      SC_D.map(function (d, k) { return scWire('sm3-s-e' + k, d, 3, 'sm3-str'); }).join('')) +
      I('sm3-s-hd', 60, 12, '', { w: 580, cls: 'sm3-strip hidden' }) +
      I('sm3-s-one', 300, 120, scTeam(SC_T[0]), { w: 200, cls: 'sm3-team blue hidden' }) +
      I('sm3-s-c1', 100, 230, '<span class="chip blue">1 team</span><span class="chip green">1 backlog</span><span class="chip amber">1 Product Owner</span><span class="chip purple">everyone talks daily</span>', { w: 600, cls: 'sm3-row hidden' }) +
      SC_T.map(function (t, k) { return I('sm3-s-tm' + k, SC_TP[k][0], SC_TP[k][1], scTeam(t), { w: SC_TW, h: SC_TH, cls: 'sm3-team ' + t[2] + ' hidden' }); }).join('') +
      I('sm3-s-cnt', 150, 340, '<div class="sm3-cols"><div class="sm3-li">4 teams → <b>' + paths(4) + '</b> paths</div><div class="sm3-li">8 teams → <b>' + paths(8) + '</b> paths</div></div>', { w: 500, cls: 'card gray hidden' }) +
      /* component vs feature teams */
      I('sm3-s-feat', 40, 114, '<b>Feature</b><small>gift wrap</small>', { w: 150, h: 64, cls: 'sm3-team amber hidden' }) +
      ['UI team', 'API team', 'DB team'].map(function (n, k) {
        return I('sm3-s-k' + k, 260 + k * 160, 114, '<b>' + n + '</b><small>own backlog</small>', { w: 130, h: 64, cls: 'sm3-team gray hidden' });
      }).join('') +
      range(2).map(function (k) { return I('sm3-s-h' + k, 336 + k * 160, 190, 'handoff + wait', { w: 136, cls: 'sm3-tag red hidden' }); }).join('') +
      I('sm3-s-ft', 260, 104, '<b>Checkout feature team</b><small>one backlog · ships to customers</small><div class="sm3-row">' +
        ['UI', 'API', 'DB', 'test', 'ops'].map(function (c) { return '<span class="chip blue">' + c + '</span>'; }).join('') + '</div>', { w: 450, cls: 'sm3-team blue hidden' }) +
      I('sm3-s-info', 40, 250, '', { w: 720, cls: 'card gray hidden' }) +
      /* one product owner, one backlog */
      I('sm3-s-po', 40, 84, '<div class="hd">Product Owner · 1 backlog</div>' +
        ['1 · Gift wrap', '2 · Card tokens', '3 · Search filters', '4 · Order history'].map(function (b) { return '<div class="sm3-li">' + b + '</div>'; }).join(''), { w: 230, cls: 'card amber hidden' }) +
      SC_T.map(function (t, k) {
        return I('sm3-s-q' + k, 470, 70 + k * 64, '<b>' + t[0] + '</b><small>feature team · same backlog</small>', { w: 290, h: 52, cls: 'sm3-team ' + t[2] + ' hidden' });
      }).join('') +
      /* program board */
      I('sm3-s-bh', 40, 66, 'PI · 4 sprints', { w: 124, cls: 'sm3-lab hidden' }) +
      range(4).map(function (k) { return I('sm3-s-bc' + k, SC_BX + k * SC_CW, 66, 'Sprint ' + (k + 1), { w: SC_FW + 12, cls: 'sm3-lab sm3-c hidden' }); }).join('') +
      I('sm3-s-grid', SC_BX, SC_BY, '', { w: SC_CW * 4, h: SC_RH * 4, cls: 'region hidden' }) +
      SC_T.map(function (t, k) { return I('sm3-s-bt' + k, 40, SC_BY + k * SC_RH + 6, t[0], { w: 122, h: SC_FH, cls: 'sm3-rl ' + t[2] + ' hidden' }); }).join('') +
      SC_F.map(function (f, k) { var p = scPos(k, 2); return I('sm3-s-f' + k, p[0], p[1], f[4], { w: SC_FW, h: SC_FH, cls: 'sm3-fc ' + SC_T[f[1]][2] + ' hidden' }); }).join('') +
      I('sm3-s-sync', 40, 318, '', { w: 720, cls: 'card gray hidden' }) +
      moral('sm3-s-moral', 'Scale by removing dependencies — not by adding meetings'),
    steps: [
      { line: scAt('# Why scaling', '- One Scrum team'), say: 'One Scrum team works well: <b>10 or fewer</b> people, one backlog, one Product Owner, short daily talks.', run: function (a) {
        scHd(a, 'One team', 'ShopCo Checkout team: small enough to stay in sync by talking');
        paint(a, SC_ALL, 'sm3-s-hd sm3-s-one sm3-s-c1');
        wires(a, SC_WALL, []);
      }, wait: 3400 },
      { line: scAt('- More teams', 'Paths between'), say: 'ShopCo grows to 4 teams. Every pair may need to sync: <b>' + paths(4) + ' paths</b>. At 8 teams it would be <b>' + paths(8) + '</b>.', run: function (a) {
        scHd(a, 'Four teams, one product', 'paths between n teams = n × (n − 1) ÷ 2');
        paint(a, SC_ALL, 'sm3-s-hd sm3-s-cnt ' + ids('sm3-s-tm', 4).join(' '));
        wires(a, SC_WALL, []);
        SC_TWI.forEach(function (w, k) { a.later(150 + k * 160, function () { a.draw(w); }); });
      }, wait: 4000 },
      { line: scAt('- Component teams'), say: '<b>Component teams</b> own a layer. One feature must pass through three teams: two handoffs, three backlogs to align.', run: function (a) {
        scHd(a, 'Component teams', 'each team owns a layer of the system');
        a.text('sm3-s-info', '<div class="sm3-cols"><div class="sm3-li sm3-no">3 teams, 3 backlogs</div><div class="sm3-li sm3-no">2 handoffs + waits</div><div class="sm3-li sm3-no">nobody owns the whole feature</div></div>');
        tone(a, 'sm3-s-info', 'red');
        paint(a, SC_ALL, 'sm3-s-hd sm3-s-feat sm3-s-k0 sm3-s-k1 sm3-s-k2 sm3-s-h0 sm3-s-h1 sm3-s-info');
        wires(a, SC_WALL, SC_CWI);
      }, wait: 4000 },
      { line: scAt('- Feature teams'), say: 'A <b>feature team</b> has every skill it needs and carries the feature end to end — no handoffs.', run: function (a) {
        scHd(a, 'Feature teams', 'each team owns customer features, across all layers');
        a.text('sm3-s-info', '<div class="sm3-cols"><div class="sm3-li sm3-yes">1 team, 1 backlog</div><div class="sm3-li sm3-yes">0 handoffs</div><div class="sm3-li sm3-yes">done = in customers’ hands</div></div>');
        tone(a, 'sm3-s-info', 'green');
        paint(a, SC_ALL, 'sm3-s-hd sm3-s-feat sm3-s-ft sm3-s-info');
        wires(a, SC_WALL, ['sm3-s-cw0']);
      }, wait: 3800 },
      { line: scAt('- One product backlog'), say: 'LeSS keeps it simple: <b>one</b> Product Owner and <b>one</b> product backlog for all the teams.', run: function (a) {
        scHd(a, 'One product, one backlog', 'teams pull the next most valuable item');
        paint(a, SC_ALL, 'sm3-s-hd sm3-s-po ' + ids('sm3-s-q', 4).join(' '));
        wires(a, SC_WALL, SC_PW);
      }, wait: 3800 },
      { line: scAt('# Plan and sync', '- Shared cadence', '- Joint planning'), say: 'Teams share a <b>cadence</b> and plan together. In SAFe this is <b>PI Planning</b>: every team maps the next few sprints on one board.', run: function (a) {
        scHd(a, 'Joint planning · program board', 'all teams, same room (or call), same sprints');
        a.text('sm3-s-sync', '<div class="sm3-cols"><div class="sm3-li">sprints start and end together</div><div class="sm3-li">each team places its features</div><div class="sm3-li">risks named out loud</div></div>');
        tone(a, 'sm3-s-sync', 'gray');
        scBoard(a, 2, 'sm3-s-sync', []);
      }, wait: 4000 },
      { line: scAt('- Program board'), say: 'Strings show <b>dependencies</b>. One is wrong: Gift-wrap UI in sprint 2 needs the fee API planned for sprint 3.', run: function (a) {
        a.text('sm3-s-sync', '<div class="hd">' + SC_D.length + ' dependencies · 1 in the wrong order</div><div class="sm3-li sm3-no">Gift-wrap UI (Sprint 2) needs the Gift fee API (Sprint 3). Found in planning — not in sprint 3.</div>');
        tone(a, 'sm3-s-sync', 'red');
        scBoard(a, 2, 'sm3-s-sync', SC_DW);
        SC_BAD.forEach(function (k) { a.add('sm3-s-f' + scF[SC_D[k][0]] + ' sm3-s-f' + scF[SC_D[k][1]], 'sm3-warn'); });
      }, wait: 4400 },
      { line: scAt('- Scrum of Scrums', '- One review'), say: 'Payments swaps two features, so every string points forward. A short <b>Scrum of Scrums</b> and one <b>system demo</b> keep it that way.', run: function (a) {
        a.text('sm3-s-sync', '<div class="sm3-cols"><div class="sm3-li sm3-yes">fee API → Sprint 1 · card tokens → Sprint 2</div><div class="sm3-li">Scrum of Scrums: 1 person per team, 15 min</div><div class="sm3-li">one system demo per sprint</div></div>');
        tone(a, 'sm3-s-sync', 'green');
        scBoard(a, 3, 'sm3-s-sync', SC_EW);
      }, wait: 4400 },
      { line: scAt('# Reduce before', '- Remove dependencies', '- Add process only'), say: 'Better still: let Checkout own gift wrap end to end. Dependencies drop from <b>' + SC_D.length + '</b> to <b>' + SC_KEEP + '</b> — less to coordinate.', run: function (a) {
        a.text('sm3-s-sync', '<div class="hd">Dependencies ' + SC_D.length + ' → ' + SC_KEEP + '</div><div class="sm3-li">Checkout builds the gift fee and wrap images itself; only the app work still waits on others.</div>');
        tone(a, 'sm3-s-sync', 'green');
        scBoard(a, 3, 'sm3-s-sync sm3-s-moral', SC_D.map(function (d, k) { return d[2] ? '' : 'sm3-s-e' + k; }).filter(Boolean));
      }, wait: 4600 }
    ]
  });

  /* ======================= 3. Hybrid & Water-Scrum-Fall ======================= */
  var hyCode = [
    '# Water-Scrum-Fall',
    'Water: big upfront requirements, plan, budget',
    'Scrum: sprints inside the development team',
    'Fall: long test, approval and release at the end',
    '',
    '# What goes wrong',
    '- Users see nothing until the very end',
    '- Feedback comes too late to change scope',
    '- “Done” but unreleased work piles up',
    '',
    '# A hybrid that works',
    '- Light upfront: vision, risks, budget range',
    '- Release to a pilot group every few sprints',
    '- Stage gates check outcomes, not documents',
    '',
    '# Choose per part, not per company',
    '- Costly to change → plan more upfront',
    '- Uncertain need → iterate and learn',
    '- Many projects mix both, on purpose'
  ];
  var hyAt = finder(hyCode, 'hybrid');
  /* ShopCo loyalty programme, in weeks */
  var HY_SPR = 2, HY_VEL = 5;                    /* sprint length (weeks), stories finished per sprint */
  var HY_A = { water: 8, sprints: 6, fall: 8 };  /* Water-Scrum-Fall */
  var HY_B = { plan: 2, sprints: 10, every: 2 }; /* hybrid: pilot release every 2 sprints */
  var HY_AS = HY_A.water, HY_AE = HY_AS + HY_A.sprints * HY_SPR, HY_AR = HY_AE + HY_A.fall;
  var HY_BE = HY_B.plan + HY_B.sprints * HY_SPR;
  var HY_PIL = range(HY_B.sprints / HY_B.every).map(function (k) { return HY_B.plan + (k + 1) * HY_B.every * HY_SPR; });
  var HY_UNREL = HY_A.sprints * HY_VEL;
  if (HY_AE !== 20 || HY_AR !== 28 || HY_BE !== 22 || HY_PIL.join() !== '6,10,14,18,22' || HY_UNREL !== 30) throw new Error('hybrid: timeline data');
  var HY_X0 = 120, HY_PX = 22.5;
  var hx = function (w) { return HY_X0 + w * HY_PX; };
  if (hx(HY_AR) > 760) throw new Error('hybrid: axis too wide');
  var HY_YA = 94, HY_YB = 226, HY_H = 46;
  /* parts of the project: [name, cost of change 0..1, uncertainty 0..1, approach, tone] */
  var HY_P = [
    ['In-store card readers (hardware)', 0.82, 0.22, 'plan upfront, fixed order dates', 'gray'],
    ['Points & tax rules (audited)', 0.72, 0.62, 'stage gates + sprints', 'purple'],
    ['Points engine API', 0.38, 0.46, 'sprints, steady releases', 'blue'],
    ['Mobile app screens', 0.2, 0.84, 'short sprints, pilot users', 'green']
  ];
  var HY_Q = { x: 50, y: 40, w: 340, h: 330 };
  var hqx = function (c) { return HY_Q.x + 15 + c * (HY_Q.w - 60); };
  var hqy = function (u) { return HY_Q.y + 15 + (1 - u) * (HY_Q.h - 60); };
  /* each part must sit in the quadrant its approach belongs to: 0 iterate, 1 gates, 2 either, 3 plan */
  var HY_QK = [3, 1, 2, 0];
  HY_P.forEach(function (p, k) {
    var q = p[2] >= 0.5 ? (p[1] >= 0.5 ? 1 : 0) : (p[1] >= 0.5 ? 3 : 2);
    if (p[1] < 0 || p[1] > 1 || p[2] < 0 || p[2] > 1 || q !== HY_QK[k]) throw new Error('hybrid: part data');
  });
  var HY_AI = ['sm3-h-wa', 'sm3-h-fa'].concat(ids('sm3-h-a', HY_A.sprints));
  var HY_BI = ['sm3-h-in'].concat(ids('sm3-h-b', HY_B.sprints));
  var HY_AX = ['sm3-h-ra'].concat(ids('sm3-h-x', 8));
  var HY_ALL = ['sm3-h-rb', 'sm3-h-rel', 'sm3-h-inv', 'sm3-h-info', 'sm3-h-g0', 'sm3-h-g1', 'sm3-h-qd', 'sm3-h-side', 'sm3-h-moral']
    .concat(HY_AI, HY_BI, HY_AX, ids('sm3-h-p', HY_PIL.length), ids('sm3-h-d', HY_P.length));
  var hyInfo = function (a, html, t) { a.text('sm3-h-info', html); tone(a, 'sm3-h-info', t); };
  var hySprintsA = function (a, unrel) {
    range(HY_A.sprints).forEach(function (k) { a.text('sm3-h-a' + k, 'S' + (k + 1) + (unrel ? '<small>' + (k + 1) * HY_VEL + '</small>' : '')); });
  };
  S.push({
    level: 'adv', id: 'hybrid', title: 'Hybrid & Water-Scrum-Fall', pillar: 'Hybrid', file: 'hybrid.md',
    tag: 'Sprints in the middle are not enough: get <b>real feedback early</b>, and choose the method <b>per part</b> of the project.',
    code: hyCode.join('\n'),
    html: svg(wire('sm3-h-axl', 'M ' + hx(0) + ' 84 L ' + hx(HY_AR) + ' 84', { marker: 'none' })) +
      range(8).map(function (k) { return I('sm3-h-x' + k, hx(k * 4) - 20, 64, 'w' + k * 4, { w: 40, cls: 'sm3-tick hidden' }); }).join('') +
      I('sm3-h-ra', 10, HY_YA + 6, 'Water-Scrum-Fall<small>' + HY_AR + ' weeks</small>', { w: 102, cls: 'sm3-rlab hidden' }) +
      I('sm3-h-wa', hx(0), HY_YA, 'Water<small>requirements · plan</small>', { w: hx(HY_AS) - hx(0) - 2, h: HY_H, cls: 'sm3-gb gray hidden' }) +
      range(HY_A.sprints).map(function (k) {
        return I('sm3-h-a' + k, hx(HY_AS + k * HY_SPR), HY_YA, 'S' + (k + 1), { w: HY_SPR * HY_PX - 3, h: HY_H, cls: 'sm3-gb sm3-sp blue hidden' });
      }).join('') +
      I('sm3-h-fa', hx(HY_AE), HY_YA, 'Fall<small>test · UAT · release</small>', { w: hx(HY_AR) - hx(HY_AE), h: HY_H, cls: 'sm3-gb gray hidden' }) +
      I('sm3-h-rel', hx(HY_AR) - 200, HY_YA + HY_H + 8, '🚩 first feedback · w' + HY_AR, { w: 200, cls: 'sm3-tag red hidden' }) +
      I('sm3-h-inv', hx(HY_AS), HY_YA + HY_H + 8, 'not released: ' + HY_UNREL + ' stories', { w: HY_A.sprints * HY_SPR * HY_PX - 24, cls: 'sm3-tag amber hidden' }) +
      I('sm3-h-rb', 10, HY_YB + 6, 'Hybrid<small>' + HY_BE + ' weeks</small>', { w: 102, cls: 'sm3-rlab hidden' }) +
      I('sm3-h-in', hx(0), HY_YB, 'Plan', { w: HY_B.plan * HY_PX - 3, h: HY_H, cls: 'sm3-gb purple hidden' }) +
      range(HY_B.sprints).map(function (k) {
        return I('sm3-h-b' + k, hx(HY_B.plan + k * HY_SPR), HY_YB, 'S' + (k + 1), { w: HY_SPR * HY_PX - 3, h: HY_H, cls: 'sm3-gb sm3-sp blue hidden' });
      }).join('') +
      I('sm3-h-g0', hx(HY_B.plan) - 20, HY_YB - 36, '<i></i>G1', { w: 40, cls: 'sm3-gate purple hidden' }) +
      I('sm3-h-g1', hx(HY_BE) - 20, HY_YB - 36, '<i></i>G2', { w: 40, cls: 'sm3-gate purple hidden' }) +
      HY_PIL.map(function (w, k) {
        return I('sm3-h-p' + k, hx(w) - 34, HY_YB + HY_H + 8, (k === 0 ? '🚩 w' + w : 'w' + w), { w: 68, cls: 'sm3-tag green hidden' });
      }).join('') +
      I('sm3-h-info', HY_X0, 312, '', { w: hx(HY_AR) - HY_X0, cls: 'card gray hidden' }) +
      /* choose per part */
      I('sm3-h-qd', HY_Q.x, HY_Q.y, '<span class="sm3-ql green" style="left:10px;top:8px">iterate · agile</span>' +
        '<span class="sm3-ql purple" style="right:10px;top:8px;text-align:right">gates + sprints</span>' +
        '<span class="sm3-ql blue" style="left:10px;bottom:24px">either works</span>' +
        '<span class="sm3-ql gray" style="right:10px;bottom:24px;text-align:right">plan upfront</span>' +
        '<span class="sm3-ax" style="position:absolute;left:0;right:0;bottom:5px;text-align:center">cost of change →</span>' +
        '<span class="sm3-ax sm3-vax">uncertain need →</span>', { w: HY_Q.w, h: HY_Q.h, cls: 'sm3-quad hidden' }) +
      HY_P.map(function (p, k) { return I('sm3-h-d' + k, hqx(p[1]) - 15, hqy(p[2]) - 15, String(k + 1), { cls: 'sm3-dot ' + p[4] + ' hidden' }); }).join('') +
      I('sm3-h-side', 420, 56, '<div class="hd">ShopCo loyalty programme · per part</div>' + HY_P.map(function (p, k) {
        return '<div class="sm3-li ' + p[4] + '"><span class="sm3-n">' + (k + 1) + '</span><b>' + p[0] + '</b><br>→ ' + p[3] + '</div>';
      }).join(''), { w: 350, cls: 'card gray hidden' }) +
      moral('sm3-h-moral', 'Mix methods on purpose — and let real users in early'),
    steps: [
      { line: hyAt('# Water-Scrum-Fall', 'Water:'), say: 'ShopCo’s loyalty programme starts the “usual” way: <b>' + HY_A.water + ' weeks</b> of upfront requirements, plan and budget.', run: function (a) {
        hySprintsA(a, false);
        paint(a, HY_ALL, HY_AX.join(' ') + ' sm3-h-wa');
        a.draw('sm3-h-axl');
      }, wait: 3600 },
      { line: hyAt('Scrum:'), say: 'Then the team runs <b>' + HY_A.sprints + ' two-week sprints</b>. It looks agile — inside the team.', run: function (a) {
        hySprintsA(a, false);
        paint(a, HY_ALL, HY_AX.join(' ') + ' sm3-h-wa ' + ids('sm3-h-a', HY_A.sprints).join(' '));
        a.draw('sm3-h-axl');
      }, wait: 3600 },
      { line: hyAt('Fall:'), say: 'Then the “fall”: <b>' + HY_A.fall + ' weeks</b> of system test, UAT and approval. Release in week <b>' + HY_AR + '</b>.', run: function (a) {
        hySprintsA(a, false);
        paint(a, HY_ALL, HY_AX.join(' ') + ' ' + HY_AI.join(' ') + ' sm3-h-rel');
        a.draw('sm3-h-axl');
      }, wait: 3800 },
      { line: hyAt('- Users see', '- Feedback comes'), say: 'Real users see nothing until week <b>' + HY_AR + '</b>. By then the scope is fixed and the budget is spent.', run: function (a) {
        hySprintsA(a, false);
        hyInfo(a, '<div class="sm3-cols"><div class="sm3-li sm3-no">first user feedback: week ' + HY_AR + '</div><div class="sm3-li sm3-no">no time left to change scope</div></div>', 'red');
        paint(a, HY_ALL, HY_AX.join(' ') + ' ' + HY_AI.join(' ') + ' sm3-h-rel sm3-h-info');
        a.draw('sm3-h-axl');
      }, wait: 3800 },
      { line: hyAt('- “Done” but'), say: 'Each sprint finishes ' + HY_VEL + ' stories, but none reach users: <b>' + HY_UNREL + ' stories</b> of hidden inventory waiting for the fall.', run: function (a) {
        hySprintsA(a, true);
        hyInfo(a, '<div class="sm3-cols"><div class="sm3-li sm3-no">' + HY_UNREL + ' “done” stories, 0 released</div><div class="sm3-li sm3-no">bugs found weeks later</div></div>', 'red');
        paint(a, HY_ALL, HY_AX.join(' ') + ' ' + HY_AI.join(' ') + ' sm3-h-rel sm3-h-inv sm3-h-info');
        a.draw('sm3-h-axl');
      }, wait: 4000 },
      { line: hyAt('# A hybrid', '- Light upfront'), say: 'A better hybrid keeps planning — just <b>lighter</b>: ' + HY_B.plan + ' weeks for vision, risks and a budget range. Then sprints.', run: function (a) {
        hySprintsA(a, false);
        paint(a, HY_ALL, HY_AX.join(' ') + ' ' + HY_AI.join(' ') + ' sm3-h-rel sm3-h-rb ' + HY_BI.join(' '));
        a.draw('sm3-h-axl');
      }, wait: 3800 },
      { line: hyAt('- Release to a pilot'), say: 'Every ' + HY_B.every + ' sprints the work goes to a <b>pilot group</b> of real members. First feedback in week <b>' + HY_PIL[0] + '</b>, not ' + HY_AR + '.', run: function (a) {
        hySprintsA(a, false);
        hyInfo(a, '<div class="sm3-cols"><div class="sm3-li sm3-yes">first feedback: week ' + HY_PIL[0] + '</div><div class="sm3-li sm3-yes">' + HY_PIL.length + ' pilot releases</div><div class="sm3-li sm3-yes">full launch: week ' + HY_BE + '</div></div>', 'green');
        paint(a, HY_ALL, HY_AX.join(' ') + ' ' + HY_AI.join(' ') + ' sm3-h-rel sm3-h-rb sm3-h-info ' + HY_BI.join(' ') + ' ' + ids('sm3-h-p', HY_PIL.length).join(' '));
        a.draw('sm3-h-axl');
        HY_PIL.forEach(function (w, k) { a.later(200 + k * 220, function () { a.flash('sm3-h-p' + k); }); });
      }, wait: 4200 },
      { line: hyAt('- Stage gates'), say: 'Management still gets control: <b>stage gates</b> G1 and G2 — but they check outcomes (pilot results, defects), not page counts.', run: function (a) {
        hySprintsA(a, false);
        hyInfo(a, '<div class="sm3-cols"><div class="sm3-li"><b>G1 (w' + HY_B.plan + '):</b> vision, risks, budget range → go?</div><div class="sm3-li"><b>G2 (w' + HY_BE + '):</b> pilot usage, open defects → launch?</div></div>', 'purple');
        paint(a, HY_ALL, HY_AX.join(' ') + ' ' + HY_AI.join(' ') + ' sm3-h-rel sm3-h-rb sm3-h-info sm3-h-g0 sm3-h-g1 ' + HY_BI.join(' ') + ' ' + ids('sm3-h-p', HY_PIL.length).join(' '));
        a.draw('sm3-h-axl');
      }, wait: 4200 },
      { line: hyAt('# Choose per part', '- Costly to change', '- Uncertain need', '- Many projects'), say: 'Choose <b>per part</b>: card readers are costly to change, so plan them; the app is uncertain, so iterate.', run: function (a) {
        a.rm('sm3-h-axl', 'drawn');
        paint(a, HY_ALL, 'sm3-h-qd sm3-h-side sm3-h-moral ' + ids('sm3-h-d', HY_P.length).join(' '));
      }, wait: 4600 }
    ]
  });

  /* ======================= 4. DevOps & continuous delivery ======================= */
  var dvCode = [
    '# DevOps: build it and run it together',
    '- Dev and Ops share one goal: value, safely',
    '- “You build it, you run it”',
    '- CALMS: Culture, Automation, Lean,',
    '  Measurement, Sharing',
    '',
    '# Continuous Delivery (CD)',
    '- Every change goes through one pipeline',
    '- A failing check stops the line',
    '- Main branch is always releasable',
    '- Small batches: less risk per release',
    'Continuous Deployment = no manual step to prod',
    '',
    '# DORA four keys',
    'Deployment frequency · how often you release',
    'Lead time for changes · commit → production',
    'Change failure rate · % of deploys that fail',
    'Time to restore · how fast you recover',
    '',
    '# Use the numbers well',
    '- Measure the system, never rank people',
    '- Speed and stability improve together'
  ];
  var dvAt = finder(dvCode, 'devops-cd');
  /* ShopCo, one quarter, before and after: same 120 changes */
  var DV_CH = 120;
  var DV = {
    before: { deploys: 3, failed: 1, leadDays: 21, restoreH: 18 },
    after: { deploys: 60, failed: 3, leadDays: 1, restoreH: 1 }
  };
  var dvBatch = function (s) { return DV_CH / DV[s].deploys; };
  var dvCfr = function (s) { return pct(DV[s].failed, DV[s].deploys); };
  if (dvBatch('before') !== 40 || dvBatch('after') !== 2 || dvCfr('before') !== 33 || dvCfr('after') !== 5) throw new Error('devops-cd: data');
  /* four keys: [name, kind, tone, value(before|after)] */
  var DV_K = [
    ['Deployment frequency', 'speed', 'blue', function (s) { return DV[s].deploys + ' / quarter'; }, function (s) { return s === 'before' ? '≈ once a month' : '≈ daily'; }],
    ['Lead time for changes', 'speed', 'blue', function (s) { return DV[s].leadDays + (DV[s].leadDays === 1 ? ' day' : ' days'); }, function () { return 'commit → production'; }],
    ['Change failure rate', 'stability', 'purple', function (s) { return dvCfr(s) + '%'; }, function (s) { return DV[s].failed + ' of ' + DV[s].deploys + ' deploys'; }],
    ['Time to restore', 'stability', 'purple', function (s) { return DV[s].restoreH + ' h'; }, function () { return 'average per incident'; }]
  ];
  var DV_ST = [['Commit', 'git push'], ['Build', 'compile + package'], ['Tests', 'unit + API'], ['Staging', 'deploy + smoke'], ['Production', 'customers']];
  var DV_SX = function (k) { return 40 + k * 150; };
  var DV_SY = 150;
  var FIG = '<svg class="sm3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="sm3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="sm3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="sm3-eye" cx="27" cy="18.5" r="1.8"/><circle class="sm3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="sm3-mo sm3-mo-ok" d="M27 26.5 L37 26.5"/><path class="sm3-mo sm3-mo-hap" d="M26 25 Q32 31 38 25"/></svg>';
  var DV_P = [['Aiko', 'dev', 90, 'blue'], ['Ben', 'dev', 180, 'blue'], ['Chen', 'ops', 560, 'amber'], ['Dana', 'ops', 650, 'amber']];
  var dvKeys = function (a, s) {
    DV_K.forEach(function (k, i) {
      a.text('sm3-d-k' + i, '<em>' + k[1] + '</em><small>' + k[0] + '</small><b class="' + (s === 'after' ? 'sm3-good' : '') + '">' + k[3](s) + '</b><span>' + k[4](s) + '</span>');
    });
  };
  var dvBlocks = function (s, t) {
    var n = DV[s].deploys, b = dvBatch(s), w = s === 'before' ? 200 : 9;
    return '<div class="sm3-blks ' + t + '">' + range(n).map(function () { return '<i style="width:' + w + 'px">' + (s === 'before' ? b : '') + '</i>'; }).join('') + '</div>';
  };
  var DV_PIPE = ids('sm3-d-s', 5);
  var DV_PW = ids('sm3-d-pw', 4);
  var DV_PEOPLE = ids('sm3-d-f', 4);
  var DV_ALL = ['sm3-d-hd', 'sm3-d-wall', 'sm3-d-b0', 'sm3-d-b1', 'sm3-d-goal', 'sm3-d-calms', 'sm3-d-stop', 'sm3-d-info', 'sm3-d-gate', 'sm3-d-bt', 'sm3-d-moral']
    .concat(DV_PIPE, DV_PEOPLE, ids('sm3-d-k', 4));
  var dvHd = function (a, t, s) { a.text('sm3-d-hd', t + '<small>' + s + '</small>'); };
  var dvPipe = function (a, failAt, extra) {
    tone(a, DV_PIPE, 'green');
    a.rm(DV_PIPE, 'sm3-fail');
    if (failAt >= 0) { tone(a, 'sm3-d-s' + failAt, 'red'); a.add('sm3-d-s' + failAt, 'sm3-fail'); tone(a, DV_PIPE.slice(failAt + 1), 'gray'); }
    paint(a, DV_ALL, 'sm3-d-hd ' + DV_PIPE.join(' ') + ' ' + extra);
    wires(a, DV_PW, DV_PW);
  };
  var dvRun = function (a, upto, label, cls) {
    range(upto).forEach(function (k) { a.later(150 + k * 520, function () { a.send('sm3-d-s' + k, 'sm3-d-s' + (k + 1), label, cls); }); });
  };
  S.push({
    level: 'adv', id: 'devops-cd', title: 'DevOps & Continuous Delivery', pillar: 'DevOps', file: 'devops.md',
    tag: 'One team builds <b>and</b> runs the software; small changes flow through one pipeline, and four numbers show how well.',
    code: dvCode.join('\n'),
    html: svg(range(4).map(function (k) {
      return wire('sm3-d-pw' + k, 'M ' + (DV_SX(k) + 122) + ' ' + (DV_SY + 35) + ' L ' + (DV_SX(k + 1) - 2) + ' ' + (DV_SY + 35));
    }).join('')) +
      I('sm3-d-hd', 60, 12, '', { w: 580, cls: 'sm3-strip hidden' }) +
      DV_P.map(function (p, k) { return I('sm3-d-f' + k, p[2], 220, FIG + '<b>' + p[0] + ' · ' + p[1] + '</b>', { w: 58, cls: 'sm3-fig ' + p[3] + ' hidden' }); }).join('') +
      I('sm3-d-wall', 380, 100, '<span>WALL OF CONFUSION</span>', { w: 40, h: 210, cls: 'sm3-wall hidden' }) +
      I('sm3-d-b0', 40, 96, '“Release 4.2 is done — it works on my machine!”<br><small>goal: ship changes fast</small>', { w: 300, cls: 'sm3-bub blue hidden' }) +
      I('sm3-d-b1', 460, 96, '“Another big release on Friday night…”<br><small>goal: keep the system stable</small>', { w: 300, cls: 'sm3-bub amber hidden' }) +
      I('sm3-d-goal', 230, 110, '<div class="hd center">one team · one goal</div><div class="sm3-li" style="text-align:center">deliver value to customers, <b>safely</b></div>', { w: 340, cls: 'card green hidden' }) +
      I('sm3-d-calms', 40, 336, '<span class="chip blue"><b>C</b>ulture</span><span class="chip green"><b>A</b>utomation</span><span class="chip amber"><b>L</b>ean</span><span class="chip purple"><b>M</b>easurement</span><span class="chip gray"><b>S</b>haring</span>', { w: 720, cls: 'sm3-row sm3-calms hidden' }) +
      DV_ST.map(function (s, k) { return I('sm3-d-s' + k, DV_SX(k), DV_SY, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 120, h: 70, cls: 'sm3-st green hidden' }); }).join('') +
      I('sm3-d-stop', 200, 236, '■ stop the line: fix it before anything else', { w: 400, cls: 'sm3-tag red hidden' }) +
      I('sm3-d-gate', DV_SX(4) - 70, DV_SY - 50, '', { w: 160, cls: 'sm3-tag amber hidden' }) +
      I('sm3-d-info', 40, 284, '', { w: 720, cls: 'card gray hidden' }) +
      I('sm3-d-bt', 40, 76, '<div class="hd">Same ' + DV_CH + ' changes in one quarter</div>' +
        '<div class="sm3-li"><b>Before:</b> ' + DV.before.deploys + ' big releases × ' + dvBatch('before') + ' changes — a failure could hide in any of ' + dvBatch('before') + '</div>' + dvBlocks('before', 'red') +
        '<div class="sm3-li" style="margin-top:12px"><b>After:</b> ' + DV.after.deploys + ' small deploys × ' + dvBatch('after') + ' changes — easy to find, easy to undo</div>' + dvBlocks('after', 'green'),
        { w: 720, cls: 'card gray hidden' }) +
      DV_K.map(function (k, i) { return I('sm3-d-k' + i, 30 + i * 188, 76, '', { w: 176, h: 156, cls: 'sm3-key ' + k[2] + ' hidden' }); }).join('') +
      moral('sm3-d-moral', 'Small, frequent, safe changes — measured as a team'),
    steps: [
      { line: dvAt('# DevOps'), say: 'In many companies Dev wants change and Ops wants stability. Work is thrown over a <b>wall of confusion</b>.', run: function (a) {
        dvHd(a, 'Before DevOps', 'two teams, two goals, one big handover');
        a.rm(DV_PEOPLE, 'sm3-hap');
        paint(a, DV_ALL, 'sm3-d-hd sm3-d-wall sm3-d-b0 sm3-d-b1 ' + DV_PEOPLE.join(' '));
        wires(a, DV_PW, []);
        a.later(500, function () { a.send('sm3-d-f1', 'sm3-d-f2', 'release 4.2', 'bad'); });
      }, wait: 3800 },
      { line: dvAt('- Dev and Ops share', '- “You build', '- CALMS', 'Measurement, Sharing'), say: '<b>DevOps</b> removes the wall: one team, one goal, “you build it, you run it”. <b>CALMS</b> names the five parts.', run: function (a) {
        dvHd(a, 'DevOps', 'a way of working, not a job title or a tool');
        a.add(DV_PEOPLE, 'sm3-hap');
        paint(a, DV_ALL, 'sm3-d-hd sm3-d-goal sm3-d-calms ' + DV_PEOPLE.join(' '));
        wires(a, DV_PW, []);
      }, wait: 4000 },
      { line: dvAt('# Continuous Delivery', '- Every change'), say: '<b>Continuous Delivery</b>: every change takes the same automated path from commit to a production-ready build.', run: function (a) {
        dvHd(a, 'One pipeline for every change', 'the same steps, every time, automated');
        a.text('sm3-d-info', '<div class="sm3-cols"><div class="sm3-li">no special “release mode”</div><div class="sm3-li">every step is automated and logged</div><div class="sm3-li">minutes, not weeks</div></div>');
        tone(a, 'sm3-d-info', 'green');
        dvPipe(a, -1, 'sm3-d-info');
        dvRun(a, 4, 'change #117', 'ok');
      }, wait: 4200 },
      { line: dvAt('- A failing check', '- Main branch'), say: 'A test fails: the line <b>stops</b> and the team fixes it first. That keeps the main branch <b>always releasable</b>.', run: function (a) {
        dvHd(a, 'Stop the line', 'like the andon cord in a Toyota factory');
        a.text('sm3-d-info', '<div class="sm3-cols"><div class="sm3-li sm3-no">change #118 breaks a checkout test</div><div class="sm3-li sm3-yes">fixed in 20 minutes, main is green again</div></div>');
        tone(a, 'sm3-d-info', 'red');
        dvPipe(a, 2, 'sm3-d-stop sm3-d-info');
        dvRun(a, 2, 'change #118', 'bad');
      }, wait: 4200 },
      { line: dvAt('- Small batches'), say: 'Same ' + DV_CH + ' changes per quarter: <b>' + DV.before.deploys + '</b> releases of ' + dvBatch('before') + ' changes, or <b>' + DV.after.deploys + '</b> deploys of ' + dvBatch('after') + '. Small batches carry small risk.', run: function (a) {
        dvHd(a, 'Small batches', 'release size is a risk dial');
        paint(a, DV_ALL, 'sm3-d-hd sm3-d-bt');
        wires(a, DV_PW, []);
      }, wait: 4400 },
      { line: dvAt('Continuous Deployment'), say: 'Continuous <b>Delivery</b>: a person presses the button. Continuous <b>Deployment</b>: every green change goes live by itself.', run: function (a) {
        dvHd(a, 'Delivery vs Deployment', 'the only difference is the last step');
        a.text('sm3-d-gate', '✋ button → ✓ auto');
        a.text('sm3-d-info', '<div class="sm3-cols"><div class="sm3-li"><b>Delivery:</b> always ready; a person chooses when</div><div class="sm3-li"><b>Deployment:</b> no manual step; tests decide</div></div>');
        tone(a, 'sm3-d-info', 'amber');
        dvPipe(a, -1, 'sm3-d-gate sm3-d-info');
        dvRun(a, 4, 'change #119', 'ok');
      }, wait: 4400 },
      { line: dvAt('# DORA', 'Deployment frequency', 'Lead time for', 'Change failure', 'Time to restore'), say: 'The <b>DORA four keys</b>: two for speed, two for stability. ShopCo before: monthly releases, 21-day lead time, 1 in 3 releases failing.', run: function (a) {
        dvHd(a, 'DORA four keys · ShopCo before', 'one quarter, the same team');
        dvKeys(a, 'before');
        a.text('sm3-d-info', '<div class="sm3-cols"><div class="sm3-li"><b>speed:</b> how fast value reaches users</div><div class="sm3-li"><b>stability:</b> how often it breaks, how fast it heals</div></div>');
        tone(a, 'sm3-d-info', 'gray');
        paint(a, DV_ALL, 'sm3-d-hd sm3-d-info ' + ids('sm3-d-k', 4).join(' '));
        wires(a, DV_PW, []);
      }, wait: 4600 },
      { line: dvAt('- Speed and stability'), say: 'After a year of CD: deploys up from ' + DV.before.deploys + ' to ' + DV.after.deploys + ', failure rate down from ' + dvCfr('before') + '% to ' + dvCfr('after') + '%. Speed and stability <b>rose together</b>.', run: function (a) {
        dvHd(a, 'DORA four keys · ShopCo after', 'same team, same quarter length');
        dvKeys(a, 'after');
        a.text('sm3-d-info', '<div class="sm3-cols"><div class="sm3-li sm3-yes">faster: ' + DV.before.leadDays + ' days → ' + DV.after.leadDays + ' day lead time</div><div class="sm3-li sm3-yes">safer: ' + DV.before.restoreH + ' h → ' + DV.after.restoreH + ' h to restore</div></div>');
        tone(a, 'sm3-d-info', 'green');
        paint(a, DV_ALL, 'sm3-d-hd sm3-d-info ' + ids('sm3-d-k', 4).join(' '));
        wires(a, DV_PW, []);
        range(4).forEach(function (k) { a.later(150 + k * 200, function () { a.flash('sm3-d-k' + k); }); });
      }, wait: 4600 },
      { line: dvAt('# Use the numbers', '- Measure the system'), say: 'Use the keys to improve the <b>system</b>, never to rank people — or the numbers get gamed.', run: function (a) {
        dvHd(a, 'Use the numbers well', 'trends over months, discussed in retrospectives');
        dvKeys(a, 'after');
        a.text('sm3-d-info', '<div class="sm3-cols"><div class="sm3-li sm3-yes">team trend → “what slows us down?”</div><div class="sm3-li sm3-no">developer league table → gaming</div></div>');
        tone(a, 'sm3-d-info', 'purple');
        paint(a, DV_ALL, 'sm3-d-hd sm3-d-info sm3-d-moral ' + ids('sm3-d-k', 4).join(' '));
        wires(a, DV_PW, []);
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lean': {
      facts: [
        ['Origin', 'the Toyota Production System (Taiichi Ohno); the word “lean” comes from MIT research on car makers in the late 1980s'],
        ['Lean Software Development', 'Mary and Tom Poppendieck (2003) translated the 7 manufacturing wastes into software terms'],
        ['Value-stream map', 'draws every step of one request with its work time and its wait time; most teams find waiting dominates'],
        ['Flow efficiency', 'work time ÷ lead time; values of 15–40% are common, so cutting queues usually beats working faster'],
        ['自働化 jidoka · 改善 kaizen', 'build quality in (stop when something is wrong) and improve in small, continuous steps']
      ],
      pitfalls: [
        'Using “waste” to blame people instead of looking at the process.',
        'Mapping the process from memory instead of following a real request.',
        'Optimising one step (faster coding) while the big wait (release approval) stays.',
        'Cutting learning activities (spikes, user research) as “waste” — they create value.'
      ],
      uses: [
        'Map one recent feature on a whiteboard with the team: steps, work time, wait time.',
        'Pick the single biggest wait and run a 4-week experiment to shrink it.',
        'Track lead time per item each month to see whether changes really help.'
      ],
      interview: [
        { q: 'What is flow efficiency and why does it matter?', a: 'Work time divided by lead time. If it is low, the item is mostly waiting, so removing queues and handoffs speeds delivery more than asking people to work faster.' },
        { q: 'Give two of the 7 software wastes with an example.', a: 'Partially done work — code merged but not released. Handoffs — an analyst writes a spec, a developer re-reads it, a tester re-learns it, and details get lost each time.' }
      ]
    },
    'scaling-agile': {
      facts: [
        ['Scrum Guide 2020', 'a Scrum team is typically 10 or fewer people'],
        ['SAFe', 'Scaled Agile Framework: Agile Release Trains of teams that plan together in PI (Program Increment) Planning, often every 8–12 weeks'],
        ['LeSS', 'Large-Scale Scrum: one Product Owner and one product backlog for up to about eight teams, with feature teams'],
        ['Nexus · Scrum@Scale', 'other frameworks built on Scrum; Nexus adds an integration team for 3–9 Scrum teams'],
        ['Communication paths', 'n × (n − 1) ÷ 2: 4 teams have 6 pairs, 8 teams have 28']
      ],
      pitfalls: [
        'Adopting a big framework before trying to remove dependencies.',
        'Component teams that each finish “their part” while no feature is done.',
        'Many Product Owners with many backlogs and no single priority order.',
        'Scrum of Scrums turning into a long status meeting.'
      ],
      uses: [
        'Draw the dependencies between teams for the next quarter and pick the top 3 to remove.',
        'Align sprint start and end dates across teams before anything else.',
        'Hold one joint review where the whole product is demonstrated, not team slides.'
      ],
      interview: [
        { q: 'Feature teams or component teams?', a: 'Feature teams by default: they deliver customer value end to end with fewer handoffs. Component teams can make sense for a very specialised platform, but then dependencies must be managed explicitly.' },
        { q: 'What happens in PI Planning?', a: 'All teams on a release train plan the next increment together: they place features on sprints, make dependencies visible on a program board, name risks and agree on objectives.' }
      ]
    },
    'hybrid': {
      facts: [
        ['Water-Scrum-Fall', 'a name from a 2011 Forrester analyst report for sprints squeezed between upfront planning and a long release phase'],
        ['Hybrid', 'a deliberate mix: plan-driven where change is costly, iterative where the need is uncertain'],
        ['Stage gates', 'go / no-go decision points; in a good hybrid they review evidence such as pilot results'],
        ['Pilot release', 'a real release to a small group of users, giving feedback long before the full launch'],
        ['Common in', 'projects with hardware, regulators, fixed contracts or many external partners']
      ],
      pitfalls: [
        'Calling it agile because the developers hold daily stand-ups.',
        'Counting “done” stories that no user has ever touched.',
        'Gates that check whether documents exist, not whether the product works.',
        'Forcing one method on every part of a mixed project.'
      ],
      uses: [
        'Mark on the plan when real users first see working software; try to bring it forward.',
        'Split the project into parts and agree the approach for each part with the sponsor.',
        'Turn the final test phase into continuous testing inside each sprint.'
      ],
      interview: [
        { q: 'What is Water-Scrum-Fall and what is its main risk?', a: 'Heavy upfront planning, sprints in the middle, a long test and release phase at the end. The main risk is late feedback: users see the product only at the end, when changing scope is expensive.' },
        { q: 'When would you keep plan-driven parts in an agile project?', a: 'For work that is costly to change or has fixed external dates: hardware orders, regulatory submissions, data migrations with a fixed cut-over, contracts with partners.' }
      ]
    },
    'devops-cd': {
      facts: [
        ['DevOps', 'the name took off around 2009; it joins development and operations into one shared responsibility'],
        ['CALMS', 'Culture, Automation, Lean, Measurement, Sharing'],
        ['Continuous Delivery', 'Jez Humble and David Farley (2010): software is always in a releasable state'],
        ['DORA four keys', 'deployment frequency, lead time for changes, change failure rate, time to restore; recent DORA reports call the last one “failed deployment recovery time”'],
        ['Speed and stability', 'DORA research found that high performers tend to be better at both, not trading one for the other']
      ],
      pitfalls: [
        'Renaming the ops team “DevOps team” and changing nothing else.',
        'Ignoring a red pipeline and stacking more changes on top.',
        'Ranking individual developers by deploy count.',
        'Automating a slow, manual process without simplifying it first.'
      ],
      uses: [
        'Measure the four keys for one service for a month before changing anything.',
        'Agree as a team that a red main branch is everyone’s first priority.',
        'Use feature flags so code can be deployed before a feature is switched on.'
      ],
      interview: [
        { q: 'Continuous Delivery vs Continuous Deployment?', a: 'Both keep every change releasable through an automated pipeline. With Delivery a person decides when to release; with Deployment every change that passes the pipeline goes to production automatically.' },
        { q: 'Why do small batches reduce risk?', a: 'Each release contains few changes, so a failure is easy to find and roll back, and feedback on each change comes quickly.' }
      ]
    }
  });
})();
