/* How Human Behaviour Works — Intermediate lessons (level 'mid'):
 * choice architecture, the framing effect, how anchoring works, and the sunk cost trap.
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: intermediate.css (dbh-m-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var check = function (ok, msg) { if (!ok) throw new Error('behavior/intermediate: ' + msg); };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* pre('ca')('x y') -> 'dbh-m-ca-x dbh-m-ca-y' (ids only, never display text) */
  var pre = function (p) {
    return function (s) { return String(s).trim().split(/\s+/).map(function (k) { return 'dbh-m-' + p + '-' + k; }).join(' '); };
  };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* a vertical bar that grows up from a baseline */
  var vbar = function (id, x, base, w, cls) { return I(id, x, base, '', { w: w, h: 0, cls: 'dbh-m-vbar ' + (cls || 'blue') + ' hidden' }); };
  var grow = function (a, id, x, base, h) { a.show(id); a.css(id, 'height', h + 'px'); a.move(id, x, base - h); };
  /* a horizontal meter row: track + value */
  var hbar = function (id) {
    return '<div class="dbh-m-hb"><span class="dbh-m-tr"><i id="' + id + '-v" style="width:0%"></i></span><b id="' + id + '-n">–</b></div>';
  };
  var setH = function (a, id, pct, label) { a.css(id + '-v', 'width', pct + '%'); a.set(id + '-n', label); };
  var FIG = '<svg viewBox="0 0 30 46" aria-hidden="true"><circle cx="15" cy="9" r="8"/><path d="M2 46 V33 a13 13 0 0 1 26 0 V46 Z"/></svg>';
  var person = function (id, x, y, w, cls) { return I(id, x, y, FIG, { w: w, h: Math.round(w * 46 / 30), cls: 'dbh-m-p ' + (cls || 'gray') }); };

  var S = [];

  /* ======================= 1. Choice architecture ======================= */
  var ca = pre('ca');
  var caCode = [
    '# Choice architecture (Thaler & Sunstein, 2008)',
    '- Every choice is shown in some way',
    '- There is no neutral design',
    '',
    '# Tool 1: the default',
    '- Opt-in: act to join → 40% join',
    '- Opt-out: act to leave → 90% stay in',
    '(Madrian & Shea 2001: 37% → 86% in one US firm)',
    '',
    '# Tool 2: order and position',
    '- First and eye-level items get picked more',
    '- Fruit moved first: 18% → 34% of picks',
    '',
    '# Tool 3: friction',
    '- Each extra step loses people (here 20%)',
    '- 5 steps: 1,000 → 328;  1 step: 1,000 → 800',
    '',
    '# Tool 4: fewer, clearer options',
    '- 24 jams: 3% bought;  6 jams: 30% bought',
    '(Iyengar & Lepper 2000; later studies mixed)',
    '',
    '# Nudge or sludge?',
    '- Nudge: the good option is easy, and you are free to refuse',
    '- Sludge: friction that works against the person',
    '- Test: would you explain the design in public?'
  ];
  var caAt = finder(caCode, 'choice-architecture');
  var STAFF = 1000, DOT = 50, NDOT = STAFF / DOT;           /* 20 dots, each = 50 staff */
  var RATE = { optin: 0.40, optout: 0.90 };
  var JOIN = { i: Math.round(STAFF * RATE.optin), o: Math.round(STAFF * RATE.optout) };
  check(NDOT === 20 && JOIN.i === 400 && JOIN.o === 900, 'defaults');
  var POS = [34, 26, 22, 18];                                /* share of picks by counter position (illustrative) */
  var FOOD = [['🍎', 'fruit'], ['🥗', 'salad'], ['🍟', 'chips'], ['🍰', 'cake']];
  var BEFORE = [3, 2, 1, 0];                                 /* slot of each food before; after: food k sits in slot k */
  var FRUIT = { was: POS[BEFORE[0]], now: POS[0] };
  check(POS[0] + POS[1] + POS[2] + POS[3] === 100 && FRUIT.was === 18 && FRUIT.now === 34, 'order');
  var KEEP = 0.8, NSTEP = 5;
  var FUN = [STAFF];
  for (var fk = 1; fk <= NSTEP; fk++) FUN.push(Math.round(STAFF * Math.pow(KEEP, fk)));
  var ONE = Math.round(STAFF * KEEP);
  check(FUN.join() === '1000,800,640,512,410,328' && ONE === 800, 'friction');
  var JAM = { many: 24, few: 6, buyMany: 3, buyFew: 30 };
  var caSlotX = function (k) { return 46 + k * 106; };
  var CA_BASE = 296, CA_PX = 3.6, CA_FH = 70;
  var caFunX = function (k) { return 150 + k * 52; };
  var CA_TABS = ['Default', 'Order', 'Friction', 'Fewer options'];
  var CA_SUM = [
    ['Default', fmt(JOIN.i) + ' → ' + fmt(JOIN.o) + ' in the plan'],
    ['Order', 'fruit ' + FRUIT.was + '% → ' + FRUIT.now + '% of picks'],
    ['Friction', fmt(FUN[NSTEP]) + ' → ' + fmt(ONE) + ' finish'],
    ['Fewer options', JAM.buyMany + '% → ' + JAM.buyFew + '% buy']
  ];
  var caDots = function (r) {
    return range(NDOT).map(function (k) {
      return I(ca('d' + r + '-' + k), 262 + (k % 10) * 20, (r ? 212 : 104) + Math.floor(k / 10) * 22, '', { w: 16, h: 16, cls: 'dbh-m-dot hidden' });
    }).join('');
  };
  var caDotIds = function (r) { return range(NDOT).map(function (k) { return ca('d' + r + '-' + k); }).join(' '); };
  var caFill = function (a, r, n) {
    range(NDOT).forEach(function (k) { if (k < n) a.add(ca('d' + r + '-' + k), 'dbh-m-in'); else a.rm(ca('d' + r + '-' + k), 'dbh-m-in'); });
  };
  var caJars = function (id, n, cols, x0, y0, gap) {
    return range(n).map(function (k) {
      return I(ca(id + k), x0 + (k % cols) * gap, y0 + Math.floor(k / cols) * gap, '', { w: 18, h: 22, cls: 'dbh-m-jar ' + ['red', 'amber', 'purple', 'green', 'blue'][k % 5] + ' hidden' });
    }).join('');
  };
  var G = [
    ca('intro'),
    ca('fa fb ra rb src1') + ' ' + caDotIds(0) + ' ' + caDotIds(1),
    ca('oh ocap') + ' ' + range(4).map(function (k) { return ca('pl' + k + ' b' + k + ' bl' + k + ' f' + k); }).join(' '),
    ca('fh f5l f1l fcap') + ' ' + range(NSTEP + 1).map(function (k) { return ca('u' + k + ' un' + k); }).join(' ') + ' ' + ca('w0 wn0 w1 wn1'),
    ca('jh jl0 jl1 jr0 jr1 jsrc') + ' ' + range(JAM.many).map(function (k) { return ca('jm' + k); }).join(' ') + ' ' +
      range(JAM.few).map(function (k) { return ca('jf' + k); }).join(' '),
    ca('nud slu q0 q1')
  ];
  var caGroup = function (a, g) { G.forEach(function (ids, k) { if (k !== g) a.hide(ids); }); };
  var caTab = function (a, k) {
    range(4).forEach(function (j) { tone(a, ca('t' + j), j === k ? 'blue' : 'gray'); if (j === k) a.add(ca('t' + j), 'dbh-m-on'); else a.rm(ca('t' + j), 'dbh-m-on'); });
  };
  var caSum = function (a, n) { range(4).forEach(function (k) { if (k < n) a.show(ca('s' + k)); else a.hide(ca('s' + k)); }); };

  S.push({
    level: 'mid', id: 'choice-architecture', title: 'Choice Architecture: Defaults, Order & Friction', pillar: 'Decisions', file: 'choice-architecture.md',
    tag: 'How a choice is <b>laid out</b> (the default, the order, the number of steps) changes what people choose.',
    code: caCode.join('\n'),
    html:
      CA_TABS.map(function (t, k) { return I(ca('t' + k), 20 + k * 116, 48, t, { w: 108, cls: 'dbh-m-tab gray hidden' }); }).join('') +
      I(ca('panel'), 20, 88, '', { w: 460, h: 298, cls: 'region' }) +
      /* intro */
      I(ca('intro'), 40, 116, '<div class="hd">There is no neutral design</div>' +
        '<p class="dbh-m-p2">Every form, menu and shelf has a first option, a default and some steps.</p>' +
        '<p class="dbh-m-p2">Someone chose them: the <b>choice architect</b>. Often that is you.</p>' +
        '<div class="row"><span class="chip">📋 forms</span><span class="chip">🍽 menus</span><span class="chip">🛒 shelves</span><span class="chip">📱 apps</span></div>',
        { w: 420, cls: 'card purple hidden' }) +
      /* tool 1: default */
      I(ca('fa'), 36, 104, '<span class="dbh-m-cb"></span><b>Join the savings plan</b><small>opt-in · tick to join</small>', { w: 210, cls: 'dbh-m-form gray hidden' }) +
      I(ca('fb'), 36, 212, '<span class="dbh-m-cb dbh-m-ck">✓</span><b>Joined the savings plan</b><small>opt-out · untick to leave</small>', { w: 210, cls: 'dbh-m-form green hidden' }) +
      caDots(0) + caDots(1) +
      I(ca('ra'), 262, 152, '–', { w: 200, cls: 'dbh-m-txt hidden' }) +
      I(ca('rb'), 262, 260, '–', { w: 200, cls: 'dbh-m-txt hidden' }) +
      I(ca('src1'), 36, 304, 'one dot = ' + DOT + ' of Kestrel’s ' + fmt(STAFF) + ' staff<br>real study: Madrian &amp; Shea 2001, 37% → 86%', { w: 420, cls: 'dbh-m-cap hidden' }) +
      /* tool 2: order */
      I(ca('oh'), 36, 100, '<b>Canteen counter</b> · share of picks by position', { w: 420, cls: 'dbh-m-txt hidden' }) +
      range(4).map(function (k) {
        return I(ca('pl' + k), caSlotX(k), 126, ['1st · eye level', '2nd', '3rd', '4th'][k], { w: 90, cls: 'dbh-m-txt dbh-m-c hidden' }) +
          vbar(ca('b' + k), caSlotX(k) + 20, CA_BASE, 50, 'blue') +
          I(ca('bl' + k), caSlotX(k), CA_BASE - Math.round(POS[k] * CA_PX) - 22, POS[k] + '%', { w: 90, cls: 'dbh-m-txt dbh-m-c dbh-m-strong hidden' });
      }).join('') +
      FOOD.map(function (f, k) {
        return I(ca('f' + k), caSlotX(BEFORE[k]), CA_BASE + 8, f[0] + ' ' + f[1], { w: 90, h: 32, cls: 'dbh-m-food ' + (k ? 'gray' : 'green') + ' hidden' });
      }).join('') +
      I(ca('ocap'), 36, 348, '(illustrative shares; the position, not the food, sets the share)', { w: 420, cls: 'dbh-m-cap hidden' }) +
      /* tool 3: friction */
      I(ca('fh'), 36, 100, '<b>Sign-up form</b> · 80% go on at each step (illustrative)', { w: 420, cls: 'dbh-m-txt hidden' }) +
      I(ca('f5l'), 36, 186, '5-step form', { w: 100, cls: 'dbh-m-txt dbh-m-strong hidden' }) +
      I(ca('f1l'), 36, 304, '1-click form', { w: 100, cls: 'dbh-m-txt dbh-m-strong hidden' }) +
      FUN.map(function (n, k) {
        return vbar(ca('u' + k), caFunX(k), 222, 36, k === NSTEP ? 'red' : 'amber') +
          I(ca('un' + k), caFunX(k) - 8, 226, fmt(n), { w: 52, cls: 'dbh-m-txt dbh-m-c hidden' });
      }).join('') +
      [STAFF, ONE].map(function (n, k) {
        return vbar(ca('w' + k), caFunX(k), 340, 36, k ? 'green' : 'amber') +
          I(ca('wn' + k), caFunX(k) - 8, 344, fmt(n), { w: 52, cls: 'dbh-m-txt dbh-m-c hidden' });
      }).join('') +
      I(ca('fcap'), 262, 300, 'same people, far fewer steps', { w: 200, cls: 'dbh-m-cap hidden' }) +
      /* tool 4: fewer options */
      I(ca('jh'), 36, 100, '<b>Tasting stand</b> · of shoppers who stopped, how many bought?', { w: 430, cls: 'dbh-m-txt hidden' }) +
      caJars('jm', JAM.many, 6, 48, 134, 30) + caJars('jf', JAM.few, 3, 300, 148, 40) +
      I(ca('jl0'), 36, 262, JAM.many + ' jams', { w: 190, cls: 'dbh-m-txt dbh-m-c hidden' }) +
      I(ca('jl1'), 262, 262, JAM.few + ' jams', { w: 190, cls: 'dbh-m-txt dbh-m-c hidden' }) +
      I(ca('jr0'), 36, 282, JAM.buyMany + '% bought', { w: 190, cls: 'dbh-m-big red hidden' }) +
      I(ca('jr1'), 262, 282, JAM.buyFew + '% bought', { w: 190, cls: 'dbh-m-big green hidden' }) +
      I(ca('jsrc'), 36, 340, 'Iyengar &amp; Lepper 2000; later studies found mixed results', { w: 420, cls: 'dbh-m-cap hidden' }) +
      /* nudge vs sludge */
      I(ca('nud'), 36, 104, '<div class="hd">Nudge ✓</div><p class="dbh-m-p2">Auto-enrolled, and you can leave in 1 click</p>' +
        '<p class="dbh-m-p2">Fruit first, and the cake is still sold</p><p class="dbh-m-p2">A short form with a clear default</p>', { w: 206, cls: 'card green hidden' }) +
      I(ca('slu'), 258, 104, '<div class="hd">Sludge ✗</div><p class="dbh-m-p2">Free trial, but you can only cancel by phone</p>' +
        '<p class="dbh-m-p2">The opt-out is hidden on page 4</p><p class="dbh-m-p2">A refund needs six forms</p>', { w: 206, cls: 'card red hidden' }) +
      I(ca('q0'), 36, 300, '❓ Would you explain this design in public?', { w: 428, cls: 'dbh-m-q hidden' }) +
      I(ca('q1'), 36, 340, '❓ Is the other choice still easy to make?', { w: 428, cls: 'dbh-m-q hidden' }) +
      /* summary card */
      I(ca('sum'), 500, 88, '<div class="hd">Choice architect’s toolkit</div>' +
        CA_SUM.map(function (s, k) { return '<div class="dbh-m-kv hidden" id="' + ca('s' + k) + '"><i>' + s[0] + '</i><b>' + s[1] + '</b></div>'; }).join(''),
        { w: 280, cls: 'card blue hidden' }) +
      moral(ca('moral'), 'Someone always designs the choice: make the good option the easy one'),
    steps: [
      { line: caAt('# Choice architecture', '- Every choice', '- There is no neutral'), say: 'Every choice is shown <b>somehow</b>: something comes first, something is ticked, some steps are needed. There is no neutral design.', run: function (a) {
        a.show(ca('t0 t1 t2 t3 sum intro')); caTab(a, -1); caSum(a, 0); caGroup(a, 0);
      }, wait: 3400 },
      { line: caAt('# Tool 1', '- Opt-in'), say: 'Tool 1, the <b>default</b>. Kestrel asks its ' + fmt(STAFF) + ' staff to <b>tick a box</b> to join a savings plan. Only ' + fmt(JOIN.i) + ' do.', run: function (a) {
        caGroup(a, 1); a.hide(ca('intro')); caTab(a, 0); caSum(a, 0);
        a.show(ca('fa ra') + ' ' + caDotIds(0)); a.hide(ca('fb rb src1') + ' ' + caDotIds(1));
        caFill(a, 0, 0);
        range(JOIN.i / DOT).forEach(function (k) { a.later(200 + k * 120, function () { a.add(ca('d0-' + k), 'dbh-m-in'); }); });
        a.set(ca('ra'), '<b>' + fmt(JOIN.i) + '</b> of ' + fmt(STAFF) + ' join');
      }, wait: 3200 },
      { line: caAt('- Opt-out', '(Madrian'), say: 'Same plan, but now staff are <b>in unless they untick</b>. ' + fmt(JOIN.o) + ' stay in. Nobody was forced: the default did the work.', run: function (a) {
        caGroup(a, 1); a.hide(ca('intro')); caTab(a, 0);
        a.show(ca('fa ra fb rb src1') + ' ' + caDotIds(0) + ' ' + caDotIds(1));
        caFill(a, 0, JOIN.i / DOT); caFill(a, 1, 0);
        a.set(ca('ra'), '<b>' + fmt(JOIN.i) + '</b> of ' + fmt(STAFF) + ' join');
        range(JOIN.o / DOT).forEach(function (k) { a.later(200 + k * 80, function () { a.add(ca('d1-' + k), 'dbh-m-in'); }); });
        a.set(ca('rb'), '<b>' + fmt(JOIN.o) + '</b> of ' + fmt(STAFF) + ' stay in');
        a.later(1400, function () { caSum(a, 1); a.flash(ca('s0')); });
      }, wait: 3600 },
      { line: caAt('# Tool 2', '- First and eye-level', '- Fruit moved'), say: 'Tool 2, <b>order</b>. On the canteen counter the first, eye-level slot gets ' + POS[0] + '% of picks. Move the fruit there: ' + FRUIT.was + '% → ' + FRUIT.now + '%.', run: function (a) {
        caGroup(a, 2); caTab(a, 1); caSum(a, 1);
        a.show(ca('oh ocap'));
        range(4).forEach(function (k) {
          a.show(ca('pl' + k + ' bl' + k + ' f' + k)); grow(a, ca('b' + k), caSlotX(k) + 20, CA_BASE, Math.round(POS[k] * CA_PX));
          a.move(ca('f' + k), caSlotX(BEFORE[k]), CA_BASE + 8);
        });
        a.later(1100, function () {
          range(4).forEach(function (k) { a.move(ca('f' + k), caSlotX(k), CA_BASE + 8); });
          a.add(ca('f0'), 'glow'); caSum(a, 2); a.flash(ca('s1'));
        });
      }, wait: 3800 },
      { line: caAt('# Tool 3', '- Each extra step'), say: 'Tool 3, <b>friction</b>. A 5-step form loses 20% at every step: ' + fmt(STAFF) + ' start, only <b>' + fmt(FUN[NSTEP]) + '</b> finish.', run: function (a) {
        caGroup(a, 3); a.rm(ca('f0'), 'glow'); caTab(a, 2); caSum(a, 2);
        a.show(ca('fh f5l'));
        FUN.forEach(function (n, k) {
          a.later(k * 260, function () { grow(a, ca('u' + k), caFunX(k), 222, Math.round(n / STAFF * CA_FH)); a.show(ca('un' + k)); });
        });
      }, wait: 3600 },
      { line: caAt('- 5 steps:'), say: 'Make it <b>one click</b> and ' + fmt(ONE) + ' finish. The people did not change; the number of steps did.', run: function (a) {
        caGroup(a, 3); caTab(a, 2);
        a.show(ca('fh f5l f1l fcap'));
        FUN.forEach(function (n, k) { grow(a, ca('u' + k), caFunX(k), 222, Math.round(n / STAFF * CA_FH)); a.show(ca('un' + k)); });
        [STAFF, ONE].forEach(function (n, k) {
          a.later(200 + k * 300, function () { grow(a, ca('w' + k), caFunX(k), 340, Math.round(n / STAFF * CA_FH)); a.show(ca('wn' + k)); });
        });
        a.later(900, function () { caSum(a, 3); a.flash(ca('s2')); });
      }, wait: 3400 },
      { line: caAt('# Tool 4', '- 24 jams', '(Iyengar'), say: 'Tool 4, <b>fewer, clearer options</b>. With ' + JAM.many + ' jams on show, ' + JAM.buyMany + '% bought; with ' + JAM.few + ', ' + JAM.buyFew + '% did. Too much choice can stop people choosing.', run: function (a) {
        caGroup(a, 4); caTab(a, 3); caSum(a, 3);
        a.show(ca('jh jl0 jl1 jsrc'));
        range(JAM.many).forEach(function (k) { a.later(k * 30, function () { a.show(ca('jm' + k)); }); });
        range(JAM.few).forEach(function (k) { a.later(300 + k * 80, function () { a.show(ca('jf' + k)); }); });
        a.later(1000, function () { a.show(ca('jr0 jr1')); caSum(a, 4); a.flash(ca('s3')); });
      }, wait: 3800 },
      { line: caAt('# Nudge or sludge', '- Nudge:', '- Sludge:'), say: 'The same tools can help or harm. A <b>nudge</b> makes the good option easy and leaves you free. <b>Sludge</b> adds friction against you.', run: function (a) {
        caGroup(a, 5); caTab(a, -1); caSum(a, 4);
        a.show(ca('nud')); a.later(500, function () { a.show(ca('slu')); });
      }, wait: 3600 },
      { line: caAt('- Test:'), say: 'A simple test: would you <b>explain this design in public</b>? And is the other choice still easy to make?', run: function (a) {
        caGroup(a, 5); caTab(a, -1); caSum(a, 4);
        a.show(ca('nud slu q0'));
        a.later(500, function () { a.show(ca('q1')); });
        a.later(1000, function () { a.show(ca('moral')); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. The framing effect ======================= */
  var fr = pre('fr');
  var frCode = [
    '# The framing effect (Tversky & Kahneman, 1981)',
    '600 people at risk. Choose a programme.',
    '',
    '# Gain frame (lives saved)',
    'A: 200 saved for sure            → 72% chose A',
    'B: 1/3 all 600 saved, 2/3 none   → 28%',
    '',
    '# Loss frame (lives lost)',
    'C: 400 die for sure              → 22%',
    'D: 1/3 nobody dies, 2/3 all die  → 78% chose D',
    '',
    '# Same facts, opposite choices',
    'A = C and B = D: 200 saved on average',
    'Gains → we play safe; losses → we gamble',
    '',
    '# Two more kinds of frame',
    '- Attribute: “95% fat-free” vs “5% fat”',
    '- Goal: “save $350 a year” vs “lose $350 a year”',
    '(attribute and goal results here are illustrative)',
    '',
    '# Defend yourself',
    '- Flip it: say it the other way too',
    '- Give both counts: 200 saved, 400 die',
    '- Ask: compared with what?'
  ];
  var frAt = finder(frCode, 'framing-effect');
  var N = 600, SURE = 200, P = 1 / 3;
  var EV = { A: SURE, B: Math.round(P * N), C: N - (N - SURE), D: Math.round(P * N) };
  var DIE = N - SURE;
  var PICK = { A: 72, B: 28, C: 22, D: 78 };                 /* Tversky & Kahneman (1981) */
  check(EV.A === 200 && EV.B === 200 && EV.C === 200 && EV.D === 200 && DIE === 400, 'expected values');
  check(PICK.A + PICK.B === 100 && PICK.C + PICK.D === 100, 'pick shares');
  var ATTR = { free: 95, fat: 5, rFree: 7.4, rFat: 5.1 };    /* ratings out of 10, illustrative */
  var GOAL = { usd: 350, gain: 41, loss: 57 };               /* % who insulate, illustrative */
  check(ATTR.free + ATTR.fat === 100, 'attribute');
  var frOpt = function (id, letter, text) {
    return '<div class="dbh-m-opt" id="' + fr(id) + '"><div class="dbh-m-ot">' + (letter ? '<b>' + letter + '</b>' : '') + '<span>' + text + '</span></div>' + hbar(fr(id)) + '</div>';
  };
  var frRows = ['gA', 'gB', 'lC', 'lD'];

  S.push({
    level: 'mid', id: 'framing-effect', title: 'The Framing Effect: Same Facts, Different Choice', pillar: 'Decisions', file: 'framing.md',
    tag: 'Describe the same facts as <b>gains</b> or as <b>losses</b> and people choose differently. Learn to flip the frame.',
    code: frCode.join('\n'),
    html:
      I(fr('ban'), 20, 48, '🦠 A new disease is expected to kill <b>' + N + '</b> people. Two programmes are proposed.', { w: 760, cls: 'dbh-m-ban hidden' }) +
      I(fr('g'), 20, 98, '<div class="hd">Frame 1 · lives saved</div>' +
        frOpt('gA', 'A', SURE + ' people will be saved') + frOpt('gB', 'B', '1/3 chance all ' + N + ' saved, 2/3 none'), { w: 362, cls: 'card green hidden' }) +
      I(fr('l'), 418, 98, '<div class="hd">Frame 2 · lives lost</div>' +
        frOpt('lC', 'C', DIE + ' people will die') + frOpt('lD', 'D', '1/3 nobody dies, 2/3 all ' + N + ' die'), { w: 362, cls: 'card red hidden' }) +
      I(fr('e0'), 385, 148, '=', { w: 30, h: 30, cls: 'dbh-m-eq hidden' }) +
      I(fr('e1'), 385, 212, '=', { w: 30, h: 30, cls: 'dbh-m-eq hidden' }) +
      I(fr('ev'), 20, 286, '<div class="hd">Expected lives saved</div><div class="row">' +
        '<span class="chip blue">A: ' + EV.A + '</span><span class="chip blue">B: 1/3 × ' + N + ' = ' + EV.B + '</span>' +
        '<span class="chip blue">C: ' + N + ' − ' + DIE + ' = ' + EV.C + '</span><span class="chip blue">D: 1/3 × ' + N + ' = ' + EV.D + '</span></div>',
        { w: 760, cls: 'card blue hidden' }) +
      I(fr('why'), 20, 286, '<div class="hd">Why: the frame moves the reference point</div><div class="row">' +
        '<span class="chip green">“saved” → feels like gains → play safe (A)</span>' +
        '<span class="chip red">“die” → feels like losses → gamble (D)</span></div>', { w: 760, cls: 'card purple hidden' }) +
      I(fr('at'), 20, 98, '<div class="hd">Attribute frame · Rivo yoghurt</div>' +
        frOpt('a0', '', '“' + ATTR.free + '% fat-free”') + frOpt('a1', '', '“' + ATTR.fat + '% fat”') +
        '<div class="dbh-m-cap">how healthy? rating out of 10 (illustrative)</div>', { w: 362, cls: 'card amber hidden' }) +
      I(fr('go'), 418, 98, '<div class="hd">Goal frame · insulation letter</div>' +
        frOpt('o0', '', '“Insulate and save $' + GOAL.usd + ' a year”') + frOpt('o1', '', '“Skip it and lose $' + GOAL.usd + ' a year”') +
        '<div class="dbh-m-cap">share who insulate (illustrative)</div>', { w: 362, cls: 'card purple hidden' }) +
      I(fr('flip'), 20, 98, '<div class="hd">Flip every frame before you choose</div>' +
        '<div class="dbh-m-flip"><span class="chip green">' + SURE + ' of ' + N + ' saved</span><i>⇄</i><span class="chip red">' + DIE + ' of ' + N + ' die</span></div>' +
        '<div class="dbh-m-flip"><span class="chip green">' + ATTR.free + '% fat-free</span><i>⇄</i><span class="chip red">' + ATTR.fat + '% fat</span></div>' +
        '<div class="dbh-m-flip"><span class="chip green">save $' + GOAL.usd + ' a year</span><i>⇄</i><span class="chip red">lose $' + GOAL.usd + ' a year</span></div>',
        { w: 760, cls: 'card blue hidden' }) +
      I(fr('def'), 20, 296, '<div class="hd">Defend yourself</div><div class="row">' +
        '<span class="chip green">✓ flip it</span><span class="chip green">✓ give both counts</span><span class="chip green">✓ ask: compared with what?</span></div>',
        { w: 760, cls: 'card green hidden' }) +
      moral(fr('moral'), 'Same facts, new frame, new choice: always say it the other way too'),
    steps: [
      { line: frAt('# The framing effect', '600 people at risk'), say: 'A classic experiment: a disease is expected to kill <b>' + N + '</b> people. You must pick one of two programmes.', run: function (a) {
        a.show(fr('ban')); a.flash(fr('ban'));
      }, wait: 3000 },
      { line: frAt('# Gain frame', 'A: 200 saved', 'B: 1/3 all'), say: 'Told in <b>lives saved</b>: A saves ' + SURE + ' for sure; B is a gamble. <b>' + PICK.A + '%</b> chose the sure thing, A.', run: function (a) {
        a.show(fr('ban g'));
        a.later(500, function () { setH(a, fr('gA'), PICK.A, PICK.A + '%'); setH(a, fr('gB'), PICK.B, PICK.B + '%'); a.add(fr('gA'), 'dbh-m-win'); });
      }, wait: 3600 },
      { line: frAt('# Loss frame', 'C: 400 die', 'D: 1/3 nobody'), say: 'Told in <b>lives lost</b>: C means ' + DIE + ' die for sure; D is a gamble. Now <b>' + PICK.D + '%</b> chose the gamble, D.', run: function (a) {
        a.show(fr('ban g l'));
        setH(a, fr('gA'), PICK.A, PICK.A + '%'); setH(a, fr('gB'), PICK.B, PICK.B + '%'); a.add(fr('gA'), 'dbh-m-win');
        a.later(500, function () { setH(a, fr('lC'), PICK.C, PICK.C + '%'); setH(a, fr('lD'), PICK.D, PICK.D + '%'); a.add(fr('lD'), 'dbh-m-win'); });
      }, wait: 3600 },
      { line: frAt('# Same facts', 'A = C and B = D'), say: 'But A and C are the <b>same outcome</b>, and so are B and D. Every option saves ' + EV.A + ' people on average.', run: function (a) {
        a.show(fr('ban g l'));
        a.later(300, function () { a.show(fr('e0')); }); a.later(700, function () { a.show(fr('e1')); });
        a.later(1100, function () { a.show(fr('ev')); });
      }, wait: 3600 },
      { line: frAt('Gains → we play safe'), say: 'Why? “Saved” makes outcomes feel like <b>gains</b>, and with gains we play safe. “Die” makes them feel like <b>losses</b>, and to avoid a sure loss we gamble.', run: function (a) {
        a.show(fr('ban g l e0 e1')); a.hide(fr('ev')); a.show(fr('why'));
      }, wait: 4000 },
      { line: frAt('# Two more kinds', '- Attribute:'), say: '<b>Attribute framing</b>: the same yoghurt labelled “' + ATTR.free + '% fat-free” is rated healthier than “' + ATTR.fat + '% fat”.', run: function (a) {
        a.hide(fr('g l e0 e1 ev why')); a.set(fr('ban'), 'Two more kinds of frame: how a thing is <b>described</b>, and what a choice <b>gains or loses</b>');
        a.show(fr('ban at'));
        a.later(400, function () { setH(a, fr('a0'), ATTR.rFree * 10, ATTR.rFree.toFixed(1)); setH(a, fr('a1'), ATTR.rFat * 10, ATTR.rFat.toFixed(1)); });
      }, wait: 3600 },
      { line: frAt('- Goal:', '(attribute and goal'), say: '<b>Goal framing</b>: “lose $' + GOAL.usd + ' a year” moved more people to insulate than “save $' + GOAL.usd + '”. Same money, but the loss feels bigger.', run: function (a) {
        a.hide(fr('g l e0 e1 ev why')); a.show(fr('ban at go'));
        setH(a, fr('a0'), ATTR.rFree * 10, ATTR.rFree.toFixed(1)); setH(a, fr('a1'), ATTR.rFat * 10, ATTR.rFat.toFixed(1));
        a.later(400, function () { setH(a, fr('o0'), GOAL.gain, GOAL.gain + '%'); setH(a, fr('o1'), GOAL.loss, GOAL.loss + '%'); });
      }, wait: 3800 },
      { line: frAt('# Defend yourself', '- Flip it', '- Give both counts', '- Ask: compared'), say: 'Defend yourself: <b>flip</b> every frame, give <b>both counts</b>, and ask “compared with what?”', run: function (a) {
        a.hide(fr('g l e0 e1 ev why at go')); a.set(fr('ban'), 'Defence: say it both ways <b>before</b> you choose');
        a.show(fr('ban flip')); a.later(600, function () { a.show(fr('def')); });
      }, wait: 3600 },
      { say: 'A frame is not a lie, but it is a <b>choice</b>. When you write for others, give both sides so they can judge.', run: function (a) {
        a.hide(fr('g l e0 e1 ev why at go')); a.show(fr('ban flip def moral'));
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Anchoring: how it works ======================= */
  var an = pre('an');
  var anCode = [
    '# Anchoring: how it works',
    'Hikari Volt e-bike, 2 years old',
    'Plausible value: about $600–$900',
    '',
    '# Anchor and adjust',
    '- Ana sees “$1,600” → steps down $100 at a time',
    '- Stops at the first plausible value: $900',
    '- Ben sees “$200” → steps up → stops at $600',
    '- Same bike, $300 apart: adjustment stops too soon',
    '(Epley & Gilovich 2006)',
    '',
    '# Selective accessibility',
    '- The anchor brings matching reasons to mind',
    '- High: “barely used”; low: “old battery”',
    '(Strack & Mussweiler 1997)',
    '',
    '# First offers anchor deals',
    '- Opens $1,200, counter $700 → settle $950',
    '- Opens $900, counter $700 → settle $800',
    '(simple midpoint model; Galinsky & Mussweiler 2001)',
    '',
    '# Defences',
    '- Write your own estimate first',
    '- Consider the opposite: why could it be wrong?',
    '- Re-anchor with evidence, not a small step'
  ];
  var anAt = finder(anCode, 'anchoring');
  var LO = 600, HI = 900, STEP = 100, HIGH = 1600, LOW = 200;
  var adjust = function (v) {                                /* step toward the range; stop at the first plausible value */
    var out = [];
    while (v > HI) { v -= STEP; out.push(v); }
    while (v < LO) { v += STEP; out.push(v); }
    return out;
  };
  var TA = adjust(HIGH), TB = adjust(LOW);
  var FA = TA[TA.length - 1], FB = TB[TB.length - 1];
  check(TA.length === 7 && TB.length === 4 && FA === 900 && FB === 600 && FA - FB === 300, 'adjustment');
  var NEG = [{ open: 1200, counter: 700 }, { open: 900, counter: 700 }];
  NEG.forEach(function (d) { d.settle = (d.open + d.counter) / 2; });
  check(NEG[0].settle === 950 && NEG[1].settle === 800, 'negotiation');
  var xv = function (v) { return Math.round(60 + v * 0.38); }; /* $0..$1,800 → x 60..744 */
  var AXY = 170;
  var anTicks = range(7).map(function (k) { return k * 300; });
  var anMk = function (a, id, who, v) { a.move(an(id), xv(v) - 48, id === 'ma' ? 194 : 228); a.set(an(id), who + ': <b>$' + fmt(v) + '</b>'); };

  S.push({
    level: 'mid', id: 'anchoring', title: 'Anchoring: How the First Number Pulls', pillar: 'Thinking', file: 'anchoring.md',
    tag: 'We start from the first number we see and <b>adjust too little</b>, so the anchor drags our estimate with it.',
    code: anCode.join('\n'),
    html: svg(
      '<path class="dbh-m-axis" d="M 60 ' + AXY + ' L 780 ' + AXY + '"/>' +
      anTicks.map(function (v) { return '<path class="dbh-m-axis" d="M ' + xv(v) + ' ' + (AXY - 5) + ' L ' + xv(v) + ' ' + (AXY + 5) + '"/>'; }).join('')) +
      anTicks.map(function (v, k) { return I(an('tk' + k), xv(v) - 30, AXY + 8, '$' + fmt(v), { w: 60, cls: 'dbh-m-txt dbh-m-c dbh-m-tick' }); }).join('') +
      I(an('bike'), 20, 48, '🚲 <b>Hikari Volt e-bike</b> · 2 years old · what is it worth?', { w: 460, cls: 'dbh-m-ban' }) +
      I(an('band'), xv(LO), 128, '', { w: xv(HI) - xv(LO), h: AXY - 128, cls: 'dbh-m-band hidden' }) +
      I(an('bl'), xv(LO) - 30, 106, 'plausible: $' + LO + '–$' + HI, { w: xv(HI) - xv(LO) + 60, cls: 'dbh-m-txt dbh-m-c dbh-m-strong hidden' }) +
      I(an('pa'), xv(HIGH) - 8, AXY - 8, '', { w: 16, h: 16, cls: 'dbh-m-pin amber hidden' }) +
      I(an('pal'), xv(HIGH) - 60, 132, 'listed: $' + fmt(HIGH), { w: 120, cls: 'dbh-m-flag amber hidden' }) +
      I(an('pb'), xv(LOW) - 8, AXY - 8, '', { w: 16, h: 16, cls: 'dbh-m-pin amber hidden' }) +
      I(an('pbl'), xv(LOW) - 60, 132, 'listed: $' + LOW, { w: 120, cls: 'dbh-m-flag amber hidden' }) +
      TA.map(function (v, k) { return I(an('ta' + k), xv(v) - 4, AXY - 4, '', { w: 8, h: 8, cls: 'dbh-m-trail blue hidden' }); }).join('') +
      TB.map(function (v, k) { return I(an('tb' + k), xv(v) - 4, AXY - 4, '', { w: 8, h: 8, cls: 'dbh-m-trail purple hidden' }); }).join('') +
      I(an('ma'), xv(HIGH) - 48, 194, 'Ana', { w: 96, cls: 'dbh-m-mk blue hidden' }) +
      I(an('mb'), xv(LOW) - 48, 228, 'Ben', { w: 96, cls: 'dbh-m-mk purple hidden' }) +
      I(an('gap'), 20, 268, '<div class="hd">Same bike, $' + (FA - FB) + ' apart</div>' +
        '<p class="dbh-m-p2">Ana stopped at the <b>top</b> of the plausible range, Ben at the <b>bottom</b>.</p>' +
        '<p class="dbh-m-p2">Adjustment stops at the first value that feels OK.</p>', { w: 370, cls: 'card amber hidden' }) +
      I(an('acc'), 410, 268, '<div class="hd">Selective accessibility</div>' +
        '<div class="row"><span class="chip blue">Ana: barely used</span><span class="chip blue">top brand</span></div>' +
        '<div class="row"><span class="chip purple">Ben: old battery</span><span class="chip purple">scratched frame</span></div>', { w: 370, cls: 'card purple hidden' }) +
      I(an('neg'), 20, 268, '<div class="hd">First offers anchor the deal (simple midpoint model)</div>' +
        NEG.map(function (d, k) {
          return '<div class="dbh-m-deal" id="' + an('n' + k) + '"><span class="chip amber">seller opens $' + fmt(d.open) + '</span><i>→</i>' +
            '<span class="chip blue">buyer counters $' + d.counter + '</span><i>→</i><span class="chip ' + (k ? 'green' : 'red') + '">settle $' + d.settle + '</span></div>';
        }).join(''), { w: 760, cls: 'card gray hidden' }) +
      I(an('def'), 20, 268, '<div class="hd">Defences</div><div class="row">' +
        '<span class="chip green">✓ write your own estimate first</span><span class="chip green">✓ consider the opposite</span>' +
        '<span class="chip green">✓ re-anchor with evidence</span></div>', { w: 760, cls: 'card green hidden' }) +
      moral(an('moral'), 'The first number is a magnet: set your own anchor before you see theirs'),
    steps: [
      { line: anAt('# Anchoring:', 'Hikari Volt', 'Plausible value'), say: 'How much is this used e-bike worth? Most people who know bikes would say somewhere around <b>$' + LO + '–$' + HI + '</b>.', run: function (a) {
        a.show(an('band bl')); a.flash(an('band'));
      }, wait: 3200 },
      { line: anAt('- Ana sees'), say: 'Ana first sees a listing for <b>$' + fmt(HIGH) + '</b>. She starts from there and steps down <b>$' + STEP + '</b> at a time.', run: function (a) {
        a.show(an('band bl pa pal ma')); anMk(a, 'ma', 'Ana', HIGH); a.flash(an('pal'));
      }, wait: 3200 },
      { line: anAt('- Stops at the first'), say: 'She stops at the first value that seems plausible: <b>$' + FA + '</b>, the top edge of the range.', run: function (a) {
        a.show(an('band bl pa pal ma'));
        TA.forEach(function (v, k) { a.later(150 + k * 260, function () { a.show(an('ta' + k)); anMk(a, 'ma', 'Ana', v); }); });
      }, wait: 3600 },
      { line: anAt('- Ben sees'), say: 'Ben first sees <b>$' + LOW + '</b>. He steps up and stops at the bottom edge: <b>$' + FB + '</b>.', run: function (a) {
        a.show(an('band bl pa pal ma pb pbl mb') + ' ' + TA.map(function (v, k) { return an('ta' + k); }).join(' ')); anMk(a, 'ma', 'Ana', FA); anMk(a, 'mb', 'Ben', LOW);
        TB.forEach(function (v, k) { a.later(300 + k * 300, function () { a.show(an('tb' + k)); anMk(a, 'mb', 'Ben', v); }); });
      }, wait: 3600 },
      { line: anAt('- Same bike', '(Epley'), say: 'Same bike, <b>$' + (FA - FB) + ' apart</b>. Both adjusted, but not enough: each stopped at the edge nearest their anchor.', run: function (a) {
        a.show(an('gap')); a.add(an('ma mb'), 'glow');
      }, wait: 3400 },
      { line: anAt('# Selective accessibility', '- The anchor brings', '- High:'), say: 'The anchor also changes <b>what comes to mind</b>. A high price brings up reasons it is good; a low one brings up its flaws.', run: function (a) {
        a.rm(an('ma mb'), 'glow'); a.show(an('gap acc'));
      }, wait: 3600 },
      { line: anAt('# First offers', '- Opens $1,200', '- Opens $900'), say: 'In a deal, the <b>first offer</b> is the anchor. Same buyer, same counter, but opening at $' + fmt(NEG[0].open) + ' settles $' + (NEG[0].settle - NEG[1].settle) + ' higher.', run: function (a) {
        a.hide(an('gap acc')); a.show(an('neg'));
      }, wait: 3800 },
      { line: anAt('# Defences', '- Write your own', '- Consider the opposite', '- Re-anchor'), say: 'Defences: write <b>your own estimate first</b>, list reasons the anchor could be wrong, and answer with an evidence-based number, not a small step.', run: function (a) {
        a.hide(an('gap acc neg')); a.show(an('def'));
      }, wait: 3800 },
      { say: 'You cannot unsee a number, but you can <b>set your own</b> before you look.', run: function (a) {
        a.hide(an('gap acc neg')); a.show(an('def moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. The sunk cost trap ======================= */
  var sc = pre('sc');
  var scCode = [
    '# The sunk cost trap',
    'Sunk cost: money, time or effort already spent',
    'that you cannot get back, whatever you do next',
    '',
    '# Kestrel’s Orbit app',
    '- Spent so far: $80k (2/3 of the plan)',
    '- To finish: $40k more → worth $30k',
    '- Option: Beacon app, $40k → worth $70k',
    '- “We’ve spent $80k, we can’t stop now!”',
    '',
    '# Look only forward',
    '- The $80k is gone in both futures',
    '- Continue: 30 − 40 = −$10k',
    '- Switch:   70 − 40 = +$30k',
    '(with the $80k: −90 vs −50, the same gap)',
    '',
    '# Why we fall for it',
    '- Loss aversion: writing off feels like losing',
    '- Self-justification: “I chose this”',
    '- Waste aversion and the “nearly done” feeling',
    '',
    '# Fixes',
    '- Ask: starting today, would we fund it?',
    '- Set stop rules before you start',
    '- Past spend is information, not a reason'
  ];
  var scAt = finder(scCode, 'sunk-cost');
  var SPENT = 80, NEED = 40, OVAL = 30, BCOST = 40, BVAL = 70;
  var DONE = Math.round(100 * SPENT / (SPENT + NEED));
  var NET = { c: OVAL - NEED, s: BVAL - BCOST };
  var ALL = { c: -SPENT + NET.c, s: -SPENT + NET.s };
  check(DONE === 67 && NET.c === -10 && NET.s === 30 && ALL.c === -90 && ALL.s === -50 && NET.s - NET.c === ALL.s - ALL.c, 'sunk numbers');
  var k$ = function (n) { return (n < 0 ? '−' : '') + '$' + Math.abs(n) + 'k'; };
  var sg$ = function (n) { return (n > 0 ? '+' : '') + k$(n); };
  var BAR = { x: 40, w: 420 };
  var SPW = Math.round(BAR.w * SPENT / (SPENT + NEED));
  var NOWX = BAR.x + SPW;
  var scCell = function (r, c) { return '<span class="dbh-m-cell" id="' + sc('c' + r + c) + '">–</span>'; };
  var SC_WHY = ['loss aversion', 'self-justification', 'waste aversion', '“nearly done”'];
  var SC_FIX = ['starting today?', 'stop rules up front', 'fresh eyes', 'past spend = information'];

  S.push({
    level: 'mid', id: 'sunk-cost', title: 'The Sunk Cost Trap', pillar: 'Decisions', file: 'sunk-cost.md',
    tag: 'Money already spent is gone whatever you choose, so good decisions compare only the <b>futures</b>.',
    code: scCode.join('\n'),
    html: I(sc('proj'), 20, 48, '<div class="hd">Orbit app · Kestrel Logistics</div>', { w: 460, h: 128, cls: 'card gray' }) +
      svg(wire(sc('now'), 'M ' + NOWX + ' 84 L ' + NOWX + ' 130', { marker: 'none', cls: 'dbh-m-now' })) +
      I(sc('track'), BAR.x, 92, '', { w: BAR.w, h: 30, cls: 'dbh-m-btrack' }) +
      I(sc('sp'), BAR.x, 92, '<span>$' + SPENT + 'k spent</span>', { w: 0, h: 30, cls: 'dbh-m-spent' }) +
      I(sc('rem'), NOWX, 92, '<span>$' + NEED + 'k to go</span>', { w: BAR.w - SPW, h: 30, cls: 'dbh-m-rem hidden' }) +
      I(sc('nl'), NOWX + 6, 124, 'now', { w: 60, cls: 'dbh-m-txt dbh-m-strong hidden' }) +
      I(sc('pct'), 40, 150, '–', { w: 260, cls: 'dbh-m-txt' }) +
      I(sc('say'), 500, 48, '“We’ve spent $' + SPENT + 'k. We can’t stop now!”', { w: 280, cls: 'dbh-m-bub red hidden' }) +
      range(3).map(function (k) { return person(sc('p' + k), 590 + k * 36, 112, 26, 'gray'); }).join('') +
      I(sc('tbl'), 20, 190, '<div class="dbh-m-tbl">' +
        '<span class="dbh-m-th">option</span><span class="dbh-m-th">already spent</span><span class="dbh-m-th">future cost</span><span class="dbh-m-th">future value</span><span class="dbh-m-th">future net</span>' +
        '<span class="dbh-m-rh" id="' + sc('r0') + '">Continue Orbit</span>' + scCell(0, 0) + scCell(0, 1) + scCell(0, 2) + scCell(0, 3) +
        '<span class="dbh-m-rh" id="' + sc('r1') + '">Switch to Beacon</span>' + scCell(1, 0) + scCell(1, 1) + scCell(1, 2) + scCell(1, 3) +
        '</div>', { w: 760, cls: 'card blue' }) +
      I(sc('note'), 20, 318, 'Counting the $' + SPENT + 'k anyway: ' + k$(ALL.c) + ' vs ' + k$(ALL.s) + '. The gap is still $' + (NET.s - NET.c) + 'k.', { w: 760, cls: 'dbh-m-txt dbh-m-c hidden' }) +
      I(sc('why'), 20, 346, '<span class="chip red">why:</span>' + SC_WHY.map(function (t, k) { return '<span class="chip amber hidden" id="' + sc('w' + k) + '">' + t + '</span>'; }).join(''),
        { w: 760, cls: 'dbh-m-chips hidden' }) +
      I(sc('fix'), 20, 346, '<span class="chip green">fix:</span>' + SC_FIX.map(function (t, k) { return '<span class="chip green hidden" id="' + sc('x' + k) + '">' + t + '</span>'; }).join(''),
        { w: 760, cls: 'dbh-m-chips hidden' }) +
      moral(sc('moral'), 'Spent is spent: choose the future with the best future'),
    steps: [
      { line: scAt('# The sunk cost trap', 'Sunk cost:', 'that you cannot', '- Spent so far'), say: 'A <b>sunk cost</b> is spent and gone, whatever you do next. Kestrel has spent <b>$' + SPENT + 'k</b> on its Orbit app: ' + DONE + '% of the plan.', run: function (a) {
        a.css(sc('sp'), 'width', SPW + 'px'); a.set(sc('pct'), '<b>' + DONE + '%</b> of the plan done');
      }, wait: 3400 },
      { line: scAt('- To finish'), say: 'New facts: finishing needs <b>$' + NEED + 'k</b> more, and market research says Orbit will only be worth <b>$' + OVAL + 'k</b>.', run: function (a) {
        a.css(sc('sp'), 'width', SPW + 'px'); a.show(sc('rem'));
        a.set(sc('pct'), '<b>' + DONE + '%</b> done · worth only <b>$' + OVAL + 'k</b> when finished');
        a.later(500, function () { a.set(sc('c01'), k$(NEED)); a.set(sc('c02'), k$(OVAL)); });
      }, wait: 3400 },
      { line: scAt('- Option: Beacon'), say: 'The same team could build <b>Beacon</b> instead: $' + BCOST + 'k to build, worth about <b>$' + BVAL + 'k</b>.', run: function (a) {
        a.css(sc('sp'), 'width', SPW + 'px'); a.show(sc('rem'));
        a.text(sc('c01'), k$(NEED)); a.text(sc('c02'), k$(OVAL));
        a.later(300, function () { a.set(sc('c11'), k$(BCOST)); a.set(sc('c12'), k$(BVAL)); });
      }, wait: 3200 },
      { line: scAt('- “We’ve spent'), say: 'The team’s gut says: “We’ve spent $' + SPENT + 'k. We <b>can’t stop now</b>!” The money already spent is pulling the decision.', run: function (a) {
        a.show(sc('say')); tone(a, sc('p0 p1 p2'), 'red'); a.flash(sc('say'), 'shake');
        a.set(sc('c00'), k$(SPENT)); a.add(sc('c00'), 'dbh-m-hot');
      }, wait: 3400 },
      { line: scAt('# Look only forward', '- The $80k is gone'), say: 'Draw a line at <b>now</b>. Whether they continue or switch, the $' + SPENT + 'k is <b>already gone</b>. It sits in both rows, so it cannot tell them apart.', run: function (a) {
        a.draw(sc('now')); a.show(sc('nl')); a.add(sc('sp'), 'dbh-m-gone'); a.rm(sc('c00'), 'dbh-m-hot');
        a.text(sc('c00'), k$(SPENT)); a.set(sc('c10'), k$(SPENT));
        a.later(600, function () { a.add(sc('c00 c10'), 'dbh-m-x'); });
      }, wait: 3800 },
      { line: scAt('- Continue:', '- Switch:', '(with the $80k'), say: 'Compare only the futures: continue gives <b>' + sg$(NET.c) + '</b>, switch gives <b>' + sg$(NET.s) + '</b>. Even counting the $' + SPENT + 'k, the gap is the same.', run: function (a) {
        a.add(sc('c00 c10'), 'dbh-m-x');
        a.set(sc('c03'), sg$(NET.c)); tone(a, sc('c03'), 'red');
        a.later(400, function () { a.set(sc('c13'), sg$(NET.s)); tone(a, sc('c13'), 'green'); a.add(sc('r1'), 'dbh-m-best'); });
        a.later(900, function () { a.show(sc('note')); });
      }, wait: 4000 },
      { line: scAt('# Why we fall', '- Loss aversion', '- Self-justification', '- Waste aversion'), say: 'Why is stopping so hard? Writing off feels like a <b>loss</b>, we want to <b>justify</b> our past choice, we hate <b>waste</b>, and “nearly done” feels close.', run: function (a) {
        a.hide(sc('fix')); a.show(sc('why'));
        range(4).forEach(function (k) { a.later(k * 280, function () { a.show(sc('w' + k)); }); });
      }, wait: 3800 },
      { line: scAt('# Fixes', '- Ask: starting today', '- Set stop rules', '- Past spend'), say: 'Fixes: ask “<b>starting today</b>, would we fund this?”, set <b>stop rules</b> before you start, and bring in fresh eyes. Past spend is information, not a reason.', run: function (a) {
        a.hide(sc('why')); a.show(sc('fix'));
        range(4).forEach(function (k) { a.later(k * 280, function () { a.show(sc('x' + k)); }); });
      }, wait: 4000 },
      { say: 'Kestrel asks the starting-today question and <b>switches to Beacon</b>. The $' + SPENT + 'k was gone either way.', run: function (a) {
        a.hide(sc('why')); a.show(sc('fix') + ' ' + range(4).map(function (k) { return sc('x' + k); }).join(' '));
        tone(a, sc('say'), 'green'); a.set(sc('say'), '“Starting today, we’d fund Beacon.”'); tone(a, sc('p0 p1 p2'), 'green');
        a.later(600, function () { a.show(sc('moral')); });
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'choice-architecture': {
      facts: [
        ['Coined by', 'Richard Thaler and Cass Sunstein, <i>Nudge</i> (2008); Thaler later won the 2017 Nobel prize in economics for his work in behavioural economics'],
        ['Defaults', 'the strongest single tool: people stay with the default because of effort, the hint that it is “recommended”, and loss aversion'],
        ['Pensions', 'Madrian &amp; Shea (2001): automatic enrolment at one US firm raised plan joining of new staff from about 37% to 86%'],
        ['Order effects', 'first items on lists and ballots, and items at eye level or near the till, are chosen more often'],
        ['EAST', 'a UK Behavioural Insights Team checklist: make it Easy, Attractive, Social and Timely']
      ],
      pitfalls: [
        'Thinking you can avoid influencing people by “not designing”: the layout you leave is still a design.',
        'Using sludge (hidden opt-outs, long cancel flows) and calling it a nudge.',
        'Expecting every nudge to work everywhere: effects in replications are often smaller than in the first study.',
        'Setting a default that suits the organisation, not the person (for example a pricey add-on pre-ticked).'
      ],
      uses: [
        'HR: auto-enrol people in pensions or training, with an easy opt-out.',
        'Product design: put the most useful option first and make it the default.',
        'Forms: cut every step and field that is not needed.',
        'Personal life: change your own defaults (water on the desk, phone out of the bedroom).'
      ],
      interview: [
        { q: 'Is a default manipulation?', a: 'Not by itself. Some default is unavoidable. It is a fair nudge when it serves the person, is easy to change, and you would be happy to explain it in public.' },
        { q: 'Why do defaults work so well?', a: 'Changing takes effort, the default looks like a recommendation, and moving away from it can feel like giving something up.' }
      ]
    },
    'framing-effect': {
      facts: [
        ['Classic study', 'Tversky &amp; Kahneman (1981), the “Asian disease” problem: 72% chose the sure option in the “saved” frame, 78% chose the gamble in the “die” frame'],
        ['Three kinds', 'Levin, Schneider &amp; Gaeth (1998): risky-choice framing, attribute framing and goal framing'],
        ['Link to prospect theory', 'gains make people risk-averse, losses make them risk-seeking; the frame decides which one we feel'],
        ['Experts too', 'doctors and managers show framing effects in studies, though training and numbers reduce them'],
        ['Natural frequencies', 'saying “200 of 600 saved, 400 of 600 die” shows both sides and weakens the effect']
      ],
      pitfalls: [
        'Treating framing as lying: both frames are true, but each draws the eye to one side.',
        'Reporting only percentages that flatter you (“95% uptime”) and never the other side (“18 days down a year”).',
        'Assuming the loss frame always wins: for goal framing it often helps, but results vary with topic and audience.',
        'Comparing options described in different frames, for example one in “saved” and one in “die”.'
      ],
      uses: [
        'Decisions: restate every option in the same frame before you compare.',
        'Writing reports: show both counts (“3 of 20 failed, 17 passed”).',
        'Health and safety messages: test which frame helps people act, then use it honestly.',
        'Negotiation: notice when the other side frames your concession as a gain for you.'
      ],
      interview: [
        { q: 'What is the difference between attribute and risky-choice framing?', a: 'Attribute framing describes one feature positively or negatively (“95% fat-free” vs “5% fat”). Risky-choice framing describes options with risk as gains or losses, which shifts how much risk people take.' },
        { q: 'How do you protect a decision from framing?', a: 'Rewrite each option both ways, use counts for both outcomes, and ask what the reference point is: compared with what?' }
      ]
    },
    'anchoring': {
      facts: [
        ['Anchor and adjust', 'Tversky &amp; Kahneman (1974): we start from a value and adjust, usually too little'],
        ['Why adjustment stops', 'Epley &amp; Gilovich (2006): people stop at the first value that seems plausible, so they end near the edge of the range'],
        ['Selective accessibility', 'Strack &amp; Mussweiler (1997): testing the anchor brings matching facts to mind, which then shape the estimate'],
        ['First offers', 'Galinsky &amp; Mussweiler (2001): in negotiations the first offer strongly predicts the final price'],
        ['Precise anchors', 'Janiszewski &amp; Uy (2008): a precise number such as $4,988 pulls more than a round $5,000']
      ],
      pitfalls: [
        'Thinking you are immune because you know about anchoring: experts such as estate agents and judges also show it.',
        'Answering a first offer with a small step away from it, which accepts their anchor.',
        'Reading a past estimate or last year’s budget before making your own.',
        'Believing an obviously silly anchor cannot matter: random numbers still pull estimates.'
      ],
      uses: [
        'Estimation: each person writes an estimate before the group talks (as in planning poker).',
        'Negotiation: prepare your own evidence-based number and, where it fits, open first.',
        'Hiring and pay: decide the salary band before you hear what the candidate earns now.',
        'Shopping: ignore the “was” price; ask what it is worth to you.'
      ],
      interview: [
        { q: 'Why is the adjustment from an anchor too small?', a: 'People move away from the anchor until they reach a value that seems plausible, then stop. That point is the edge of the range nearest the anchor, not its middle.' },
        { q: 'Should you make the first offer?', a: 'Often yes, if you know the value well: it sets the anchor. If you know little, ask questions first so your opening is not a wild guess.' }
      ]
    },
    'sunk-cost': {
      facts: [
        ['Definition', 'a cost that has already been paid and cannot be recovered, whatever you decide next'],
        ['Escalation of commitment', 'Staw (1976): people who made the first decision put more money into a failing course than people who did not'],
        ['Theatre tickets', 'Arkes &amp; Blumer (1985): people who paid full price for season tickets went to more plays than those given a discount'],
        ['Concorde fallacy', 'a nickname from the UK–France jet that kept getting funding long after its economics looked poor'],
        ['Not always a fallacy', 'real future costs of stopping (fees, broken promises, reputation) belong in the forward-looking comparison']
      ],
      pitfalls: [
        'Saying “we are 90% done” when the remaining 10% keeps growing.',
        'Letting the person who started a project be the only one who decides if it continues.',
        'Ignoring real exit costs: they are future costs and must be counted.',
        'Treating stopping as failure, so people hide bad news to avoid it.'
      ],
      uses: [
        'Project reviews: at each gate, ask “starting today, would we fund this?”',
        'Set kill criteria in advance (for example stop if cost passes $X or users stay below Y).',
        'Personal life: leave the boring film or the bad course; the ticket is paid either way.',
        'Investing: judge a share by its future, not by the price you paid.'
      ],
      interview: [
        { q: 'How would you decide whether to cancel a late, over-budget project?', a: 'Ignore money already spent. Compare the remaining cost and expected value of finishing with the best other use of the same people and money, including real exit costs.' },
        { q: 'How can a team make stopping easier?', a: 'Agree stop rules up front, use fresh reviewers, and celebrate a good stop so people report problems early.' }
      ]
    }
  });
})();
