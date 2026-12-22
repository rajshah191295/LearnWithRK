/* Negotiation track — Foundations lessons (level 'core'): BATNA, reservation point & ZOPA; interests vs positions;
 * preparing to negotiate.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: core.css (every class and id prefixed ng1-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var li = function (html, cls) { return '<div class="ng1-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('negotiation core ' + name + ': note line not found: ' + arguments[k]);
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="ng1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ng1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="ng1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ng1-eye" cx="27" cy="18.5" r="1.8"/><circle class="ng1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ng1-mo ng1-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ng1-mo ng1-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ng1-mo ng1-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'ng1-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'ng1-hap ng1-sad'); if (m) a.add(id, 'ng1-' + m); };

  /* a value marker on a number line: label on top, a line down to the axis */
  var mk = function (id, cls) { return I(id, 0, 0, '', { w: 150, cls: 'ng1-mk ' + cls + ' hidden' }); };
  var place = function (a, id, x, top, axisY, label) {
    a.text(id, '<span>' + label + '</span>');
    a.move(id, Math.round(x - 75), top);
    a.css(id, 'height', (axisY - top) + 'px');
  };
  /* an axis with ticks every `step` from lo to hi; x0..x1 in stage px */
  var axis = function (id, lo, hi, step, x0, x1, y) {
    var w = x1 - x0, t = '';
    for (var v = lo; v <= hi; v += step) t += '<i style="left:' + Math.round((v - lo) / (hi - lo) * w) + 'px"><b>' + fmt(v) + '</b></i>';
    return I(id, x0, y, t, { w: w, cls: 'ng1-axis hidden' });
  };

  var S = [];

  /* ======================= 1. BATNA, reservation point & ZOPA ======================= */
  var NB_LO = 6000, NB_HI = 11000, NB_X0 = 70, NB_X1 = 730, NB_AX = 300, NB_RS = 206, NB_RB = 236;
  var nbX = function (v) { return NB_X0 + (v - NB_LO) / (NB_HI - NB_LO) * (NB_X1 - NB_X0); };
  /* what each side can do if there is no deal: [label, value] */
  var NB_SELL = [['trade-in offer', 7000], ['sell to a neighbour', 6200]];
  var NB_SELL2 = NB_SELL.concat([['second offer', 7600]]);
  var NB_BUY = [['same car at a dealer', 9500], ['a newer model', 12500]];
  var NB_BUY3 = NB_BUY.concat([['a cheaper car', 6800]]);
  var bestHi = function (o) { return Math.max.apply(null, o.map(function (r) { return r[1]; })); };   /* seller: best = highest */
  var bestLo = function (o) { return Math.min.apply(null, o.map(function (r) { return r[1]; })); };   /* buyer: best = cheapest */
  var NB_MIN = bestHi(NB_SELL), NB_MAX = bestLo(NB_BUY), NB_MIN2 = bestHi(NB_SELL2), NB_MAX3 = bestLo(NB_BUY3);
  var NB_ST = 9000, NB_BT = 7800, NB_DEAL = 8400;
  var NB_Z = NB_MAX - NB_MIN, NB_SS = NB_DEAL - NB_MIN, NB_BS = NB_MAX - NB_DEAL;
  if (NB_MIN !== 7000 || NB_MAX !== 9500 || NB_Z !== 2500 || NB_SS + NB_BS !== NB_Z || NB_SS !== 1400 || NB_BS !== 1100 ||
    NB_MIN2 !== 7600 || NB_MAX - NB_MIN2 !== 1900 || NB_MAX3 !== 6800 || NB_MIN - NB_MAX3 !== 200 ||
    !(NB_DEAL > NB_MIN && NB_DEAL < NB_MAX && NB_ST > NB_MIN && NB_BT < NB_MAX)) throw new Error('negotiation-basics: data');

  var nbCode = [
    '# Three key ideas',
    'BATNA: your best option if there is no deal',
    '- Best Alternative To a Negotiated Agreement',
    'Reservation point: your walk-away number',
    '- Set it from your BATNA, in advance',
    'Target: an ambitious but realistic goal',
    'ZOPA: Zone Of Possible Agreement',
    '- Seller’s minimum up to buyer’s maximum',
    '- No overlap → no deal is the right answer',
    '',
    '# Example: a used car',
    'Sam’s BATNA: trade-in ' + fmt(NB_MIN) + ' → min ' + fmt(NB_MIN),
    'Lena’s BATNA: same car ' + fmt(NB_MAX) + ' → max ' + fmt(NB_MAX),
    'ZOPA: ' + fmt(NB_MIN) + ' – ' + fmt(NB_MAX) + ' (' + fmt(NB_Z) + ' wide)',
    'Deal at ' + fmt(NB_DEAL) + ': Sam +' + fmt(NB_SS) + ', Lena +' + fmt(NB_BS),
    '',
    '# Use it',
    '- Improve your BATNA before you talk',
    '- Estimate their BATNA; keep yours private',
    '- Never accept a deal worse than your BATNA'
  ];
  var nbAt = finder('negotiation-basics', nbCode);
  var NB_ALL = ['ng1-b-top', 'ng1-b-sam', 'ng1-b-lena', 'ng1-b-sc', 'ng1-b-lc', 'ng1-b-ax', 'ng1-b-smin', 'ng1-b-bmax',
    'ng1-b-stg', 'ng1-b-btg', 'ng1-b-band', 'ng1-b-deal', 'ng1-b-ss', 'ng1-b-bs', 'ng1-b-gap', 'ng1-b-moral'];
  var NB_BASE = 'ng1-b-top ng1-b-sam ng1-b-lena ng1-b-ax';
  /* option list card; best option marked as the BATNA */
  var nbOpts = function (who, opts, best, extra) {
    return '<div class="hd">If no deal, ' + who + ' can…</div>' + opts.map(function (o) {
      var b = o[1] === best;
      return li(o[0] + ' · <b>' + fmt(o[1]) + '</b>' + (b ? ' ✓ BATNA' : ''), b ? 'ng1-yes' : '');
    }).join('') + (extra || '');
  };
  /* markers + ZOPA band for a seller minimum and a buyer maximum */
  var nbMarks = function (a, smin, bmax) {
    place(a, 'ng1-b-smin', nbX(smin), NB_RS, NB_AX, 'Sam min ' + fmt(smin));
    place(a, 'ng1-b-bmax', nbX(bmax), NB_RB, NB_AX, 'Lena max ' + fmt(bmax));
    var ok = bmax >= smin;
    /* when there is no overlap, Lena's label hangs to the left of her line so it does not cross Sam's */
    if (ok) a.rm('ng1-b-bmax', 'ng1-r'); else a.add('ng1-b-bmax', 'ng1-r');
    var lo = Math.min(smin, bmax), hi = Math.max(smin, bmax);
    a.move('ng1-b-band', Math.round(nbX(lo)), 266);
    a.css('ng1-b-band', 'width', Math.round(nbX(hi) - nbX(lo)) + 'px');
    tone(a, 'ng1-b-band', ok ? 'amber' : 'red');
    a.text('ng1-b-band', ok ? '<span>ZOPA · ' + fmt(hi - lo) + '</span>' : '');
  };
  var nbTargets = function (a) {
    place(a, 'ng1-b-stg', nbX(NB_ST), NB_RS, NB_AX, 'Sam target ' + fmt(NB_ST));
    place(a, 'ng1-b-btg', nbX(NB_BT), NB_RB, NB_AX, 'Lena target ' + fmt(NB_BT));
  };
  var nbStrip = function (a, html) { a.text('ng1-b-top', html); };
  var nbFaces = function (a, s, l) { mood(a, 'ng1-b-sam', s); mood(a, 'ng1-b-lena', l); };
  var NB_INTRO = 'Sam sells his used car · Lena wants to buy one';
  S.push({
    level: 'core', id: 'negotiation-basics', title: 'BATNA, Reservation Point & ZOPA', pillar: 'Basics', file: 'batna-zopa.md',
    tag: 'Know your <b>walk-away</b> before you start, and look for the <b>zone</b> where a deal is possible.',
    code: nbCode.join('\n'),
    html: I('ng1-b-top', 118, 14, '', { w: 562, cls: 'ng1-strip purple hidden' }) +
      fig('ng1-b-sam', 40, 64, 'Sam', 'seller', 'blue') +
      fig('ng1-b-lena', 696, 64, 'Lena', 'buyer', 'green') +
      I('ng1-b-sc', 118, 58, '', { w: 262, cls: 'card blue hidden' }) +
      I('ng1-b-lc', 418, 58, '', { w: 262, cls: 'card green hidden' }) +
      axis('ng1-b-ax', NB_LO, NB_HI, 1000, NB_X0, NB_X1, NB_AX) +
      I('ng1-b-band', 0, 266, '', { h: 34, cls: 'ng1-band amber hidden' }) +
      mk('ng1-b-smin', 'blue') + mk('ng1-b-bmax', 'green') +
      mk('ng1-b-stg', 'blue ng1-dash') + mk('ng1-b-btg', 'green ng1-dash') +
      I('ng1-b-deal', Math.round(nbX(NB_DEAL)) - 55, 330, 'deal · ' + fmt(NB_DEAL), { w: 110, cls: 'ng1-pin purple hidden' }) +
      I('ng1-b-ss', Math.round(nbX(NB_MIN)), 362, 'Sam +' + fmt(NB_SS), { w: Math.round(nbX(NB_DEAL) - nbX(NB_MIN)), cls: 'ng1-sur blue hidden' }) +
      I('ng1-b-bs', Math.round(nbX(NB_DEAL)), 362, 'Lena +' + fmt(NB_BS), { w: Math.round(nbX(NB_MAX) - nbX(NB_DEAL)), cls: 'ng1-sur green hidden' }) +
      I('ng1-b-gap', Math.round((nbX(NB_MAX3) + nbX(NB_MIN)) / 2) - 40, 334, 'gap ' + fmt(NB_MIN - NB_MAX3) + ' → no ZOPA', { w: 200, cls: 'ng1-tag red hidden' }) +
      moral('ng1-b-moral', 'Know your walk-away before you start — and never go below it'),
    steps: [
      { line: nbAt('BATNA:', '- Best Alternative'), say: 'Before talking, Sam asks: what will I do <b>if there is no deal</b>? His best option is his <b>BATNA</b>.', run: function (a) {
        nbStrip(a, NB_INTRO);
        a.text('ng1-b-sc', nbOpts('Sam', NB_SELL, NB_MIN));
        nbFaces(a, null, null);
        paint(a, NB_ALL, NB_BASE + ' ng1-b-sc');
      }, wait: 3800 },
      { line: nbAt('Reservation point', '- Set it from'), say: 'His BATNA sets his <b>reservation point</b>: Sam will not sell for less than <b>' + fmt(NB_MIN) + '</b>.', run: function (a) {
        nbStrip(a, NB_INTRO);
        a.text('ng1-b-sc', nbOpts('Sam', NB_SELL, NB_MIN, li('→ walk-away: below <b>' + fmt(NB_MIN) + '</b>', 'ng1-key')));
        nbMarks(a, NB_MIN, NB_MAX); nbFaces(a, null, null);
        paint(a, NB_ALL, NB_BASE + ' ng1-b-sc ng1-b-smin');
        a.flash('ng1-b-smin');
      }, wait: 3600 },
      { line: nbAt('Lena’s BATNA'), say: 'Lena does the same: the same model at a dealer costs ' + fmt(NB_MAX) + ', so she will pay <b>at most ' + fmt(NB_MAX) + '</b>.', run: function (a) {
        nbStrip(a, NB_INTRO);
        a.text('ng1-b-sc', nbOpts('Sam', NB_SELL, NB_MIN, li('→ walk-away: below <b>' + fmt(NB_MIN) + '</b>', 'ng1-key')));
        a.text('ng1-b-lc', nbOpts('Lena', NB_BUY, NB_MAX, li('→ walk-away: above <b>' + fmt(NB_MAX) + '</b>', 'ng1-key')));
        nbMarks(a, NB_MIN, NB_MAX); nbFaces(a, null, null);
        paint(a, NB_ALL, NB_BASE + ' ng1-b-sc ng1-b-lc ng1-b-smin ng1-b-bmax');
        a.flash('ng1-b-bmax');
      }, wait: 3800 },
      { line: nbAt('Target:'), say: 'A <b>target</b> is different: the ambitious but realistic result each hopes for. Sam aims for ' + fmt(NB_ST) + ', Lena for ' + fmt(NB_BT) + '.', run: function (a) {
        nbStrip(a, 'Target = what you aim for · reservation point = where you stop');
        nbMarks(a, NB_MIN, NB_MAX); nbTargets(a); nbFaces(a, null, null);
        paint(a, NB_ALL, NB_BASE + ' ng1-b-sc ng1-b-lc ng1-b-smin ng1-b-bmax ng1-b-stg ng1-b-btg');
      }, wait: 3800 },
      { line: nbAt('ZOPA: Zone', '- Seller’s minimum', 'ZOPA: ' + fmt(NB_MIN)), say: 'Between Sam’s minimum and Lena’s maximum lies the <b>ZOPA</b>: any price in it beats both BATNAs.', run: function (a) {
        nbStrip(a, 'Any price from ' + fmt(NB_MIN) + ' to ' + fmt(NB_MAX) + ' is better for <b>both</b> than walking away');
        nbMarks(a, NB_MIN, NB_MAX); nbFaces(a, null, null);
        paint(a, NB_ALL, NB_BASE + ' ng1-b-sc ng1-b-lc ng1-b-smin ng1-b-bmax ng1-b-band');
        a.flash('ng1-b-band');
      }, wait: 3800 },
      { line: nbAt('Deal at'), say: 'They agree on <b>' + fmt(NB_DEAL) + '</b>. Each side gains compared with its BATNA: Sam +' + fmt(NB_SS) + ', Lena +' + fmt(NB_BS) + '.', run: function (a) {
        nbStrip(a, 'The ZOPA (' + fmt(NB_Z) + ') is shared: ' + fmt(NB_SS) + ' to Sam + ' + fmt(NB_BS) + ' to Lena');
        nbMarks(a, NB_MIN, NB_MAX); nbFaces(a, 'hap', 'hap');
        paint(a, NB_ALL, NB_BASE + ' ng1-b-sc ng1-b-lc ng1-b-smin ng1-b-bmax ng1-b-band ng1-b-deal ng1-b-ss ng1-b-bs');
        a.flash('ng1-b-deal');
      }, wait: 4000 },
      { line: nbAt('- Improve your BATNA'), say: 'Before talking, Sam gets a second offer of ' + fmt(NB_MIN2) + '. A <b>better BATNA</b> lifts his floor and lets him push with confidence.', run: function (a) {
        nbStrip(a, 'Better BATNA → higher floor → the ZOPA shrinks to ' + fmt(NB_MAX - NB_MIN2));
        a.text('ng1-b-sc', nbOpts('Sam', NB_SELL2, NB_MIN2));
        a.text('ng1-b-lc', nbOpts('Lena', NB_BUY, NB_MAX));
        nbMarks(a, NB_MIN2, NB_MAX); nbFaces(a, 'hap', null);
        paint(a, NB_ALL, NB_BASE + ' ng1-b-sc ng1-b-lc ng1-b-smin ng1-b-bmax ng1-b-band');
        a.flash('ng1-b-smin');
      }, wait: 4000 },
      { line: nbAt('- No overlap'), say: 'Now suppose Lena finds a cheaper car for ' + fmt(NB_MAX3) + '. Her maximum falls <b>below</b> Sam’s minimum: no ZOPA, so <b>no deal</b> is the right result.', run: function (a) {
        nbStrip(a, 'No overlap → walking away is a <b>good</b> outcome here');
        a.text('ng1-b-sc', nbOpts('Sam', NB_SELL, NB_MIN));
        a.text('ng1-b-lc', nbOpts('Lena', NB_BUY3, NB_MAX3));
        nbMarks(a, NB_MIN, NB_MAX3); nbFaces(a, null, null);
        paint(a, NB_ALL, NB_BASE + ' ng1-b-sc ng1-b-lc ng1-b-smin ng1-b-bmax ng1-b-band ng1-b-gap');
        a.flash('ng1-b-gap');
      }, wait: 4200 },
      { line: nbAt('- Estimate their BATNA', '- Never accept'), say: 'So: improve your BATNA, <b>estimate theirs</b>, keep your walk-away private — and never accept a deal worse than your BATNA.', run: function (a) {
        nbStrip(a, NB_INTRO);
        a.text('ng1-b-sc', '<div class="hd">Do</div>' + li('Improve your BATNA first') + li('Estimate their BATNA too') + li('Fix your walk-away in advance'));
        a.text('ng1-b-lc', '<div class="hd">Avoid</div>' + li('Accepting less than your BATNA', 'ng1-no') + li('Revealing your walk-away early', 'ng1-no') + li('Fearing “no deal” with no ZOPA', 'ng1-no'));
        nbMarks(a, NB_MIN, NB_MAX); nbFaces(a, 'hap', 'hap');
        paint(a, NB_ALL, NB_BASE + ' ng1-b-sc ng1-b-lc ng1-b-smin ng1-b-bmax ng1-b-band ng1-b-deal ng1-b-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Interests vs positions ======================= */
  var IP_LOW = 20000, IP_HIGH = 25000, IP_HOURS = 50, IP_RATE = 500, IP_SMALL = 40, IP_P2 = 5000;
  var IP_SPLIT = (IP_LOW + IP_HIGH) / 2;
  if (IP_HOURS * IP_RATE !== IP_HIGH || IP_SMALL * IP_RATE !== IP_LOW || IP_LOW + IP_P2 !== IP_HIGH || IP_SPLIT !== 22500) throw new Error('interests-positions: money data');
  /* interests below the waterline: [category, text] — Hana (client) then Leo (designer) */
  var IP_H = [['money', 'budget: ' + fmt(IP_LOW) + ' this quarter'], ['time', 'site live by 1 March'], ['risk', 'a designer she can trust']];
  var IP_L = [['money', 'fair pay: ' + IP_HOURS + ' h × ' + IP_RATE], ['security', 'steady work next quarter'], ['credit', 'a piece for his portfolio']];
  /* option scores: which of the six interests (Hana 0-2, Leo 0-2) each option meets */
  var IP_OPTS = [
    ['Split the difference: ' + fmt(IP_SPLIT), [0, 1, 0, 0, 0, 0]],
    ['Smaller site: ' + IP_SMALL + ' h for ' + fmt(IP_LOW), [1, 1, 0, 1, 0, 0]],
    ['Phase 1 now ' + fmt(IP_LOW) + ' · phase 2 next quarter ' + fmt(IP_P2) + ' · portfolio credit', [1, 1, 1, 1, 1, 1]]
  ];
  var ipScore = IP_OPTS.map(function (o) { return o[1].reduce(function (s, v) { return s + v; }, 0); });
  if (ipScore.join() !== '1,3,6') throw new Error('interests-positions: option scores');
  var IP_BEST = ipScore.indexOf(Math.max.apply(null, ipScore));
  /* matching interests (Hana k ↔ Leo k): drawn as wires below the water */
  var IP_TY = [190, 236, 282], IP_TH = 40;
  var IP_MATCH = [[0, 1], [2, 1]];

  var ipCode = [
    '# Positions vs interests (Fisher & Ury)',
    'Position: WHAT someone says they want',
    'Interest: WHY they want it',
    '- Needs, worries, hopes, constraints',
    '- Positions clash; interests often fit',
    '',
    '# Uncover interests',
    '- Ask “why?” and “why not?” — gently',
    '- “Help me understand what matters most”',
    '- Listen, then summarise what you heard',
    '- Share your own interests too',
    '',
    '# Common kinds of interest',
    '- Money, time, risk, security, recognition',
    '',
    '# Build options',
    '- Invent first, judge later',
    '- Look for things cheap for one, valuable to other',
    '- Test: does it meet both sides’ key interests?',
    '',
    '# Use objective criteria',
    '- Market rates, past deals, expert data'
  ];
  var ipAt = finder('interests-positions', ipCode);
  var IP_DEEP = '<svg class="ng1-ice" viewBox="0 0 800 450" aria-hidden="true">' +
    '<rect class="ng1-sea" x="20" y="176" width="760" height="212" rx="14"/>' +
    '<polygon class="ng1-mass" points="146,176 280,176 318,206 338,262 326,318 296,372 228,384 156,372 104,330 92,262 108,206"/>' +
    '<polygon class="ng1-mass" points="654,176 520,176 482,206 462,262 474,318 504,372 572,384 644,372 696,330 708,262 692,206"/></svg>';
  var IP_ICE = '<svg class="ng1-ice" viewBox="0 0 800 450" aria-hidden="true">' +
    '<polygon class="ng1-tip" points="146,176 170,150 192,122 208,134 226,112 252,150 280,176"/>' +
    '<polygon class="ng1-tip" points="654,176 630,150 608,122 592,134 574,112 548,150 520,176"/>' +
    '<path class="ng1-wl" d="M20 176 H780"/></svg>';
  var ipTag = function (c, t) { return '<em>' + c + '</em>' + t; };
  var ipTable = function (judged, best) {
    var cell = function (v) { return '<i class="' + (judged ? (v ? 'ng1-ok' : 'ng1-x') : '') + '">' + (judged ? (v ? '✓' : '✗') : '?') + '</i>'; };
    return '<div class="hd">' + (judged ? 'Test each option against all six interests' : 'Invent options first — no judging yet') + '</div>' +
      '<div class="ng1-tr ng1-th"><span>option</span><span class="ng1-g">Hana</span><span class="ng1-g">Leo</span><span>meets</span></div>' +
      IP_OPTS.map(function (o, k) {
        return '<div class="ng1-tr' + (judged && k === best ? ' ng1-best' : '') + '"><span>' + o[0] + '</span>' +
          '<span class="ng1-g">' + o[1].slice(0, 3).map(cell).join('') + '</span>' +
          '<span class="ng1-g">' + o[1].slice(3).map(cell).join('') + '</span>' +
          '<b>' + (judged ? ipScore[k] + ' / 6' : '—') + '</b></div>';
      }).join('') +
      '<div class="ng1-leg">Hana: budget · launch · trust  |  Leo: fair pay · steady work · credit</div>';
  };
  var IP_ALL = ['ng1-i-deep', 'ng1-i-ice', 'ng1-i-hana', 'ng1-i-leo', 'ng1-i-p0', 'ng1-i-p1', 'ng1-i-gap', 'ng1-i-la', 'ng1-i-lb', 'ng1-i-q',
    'ng1-i-tbl', 'ng1-i-crit', 'ng1-i-moral', 'ng1-i-wires'].concat(ids('ng1-i-a', 3), ids('ng1-i-b', 3));
  var IP_TOP = 'ng1-i-ice ng1-i-hana ng1-i-leo ng1-i-p0 ng1-i-p1';
  var IP_UNDER = IP_TOP + ' ng1-i-deep ng1-i-la ng1-i-lb ' + ids('ng1-i-a', 3).join(' ') + ' ' + ids('ng1-i-b', 3).join(' ');
  /* fill the interest tags: shown = how many of Hana's / Leo's are revealed (others show "?") */
  var ipTags = function (a, nh, nl, hot) {
    IP_H.forEach(function (t, k) { a.text('ng1-i-a' + k, k < nh ? ipTag(t[0], t[1]) : '?'); tone(a, 'ng1-i-a' + k, k < nh ? 'purple' : 'gray'); });
    IP_L.forEach(function (t, k) { a.text('ng1-i-b' + k, k < nl ? ipTag(t[0], t[1]) : '?'); tone(a, 'ng1-i-b' + k, k < nl ? 'blue' : 'gray'); });
    a.rm(ids('ng1-i-a', 3).concat(ids('ng1-i-b', 3)), 'ng1-hot');
    if (hot) a.add(hot, 'ng1-hot');
  };
  var ipWires = function (a, on) { IP_MATCH.forEach(function (m, k) { if (on) a.draw('ng1-i-w' + k); else a.rm('ng1-i-w' + k, 'drawn'); }); };
  var ipFaces = function (a, h, l) { mood(a, 'ng1-i-hana', h); mood(a, 'ng1-i-leo', l); };
  S.push({
    level: 'core', id: 'interests-positions', title: 'Interests vs Positions', pillar: 'Basics', file: 'interests.md',
    tag: 'A position is <b>what</b> people ask for; an interest is <b>why</b>. Deals are built on the why.',
    code: ipCode.join('\n'),
    html: I('ng1-i-deep', 0, 0, IP_DEEP, { w: 800, h: 450, cls: 'ng1-icebox hidden' }) +
      I('ng1-i-ice', 0, 0, IP_ICE, { w: 800, h: 450, cls: 'ng1-icebox hidden' }) +
      svg(IP_MATCH.map(function (m, k) {
        var y1 = IP_TY[m[0]] + IP_TH / 2, y2 = IP_TY[m[1]] + IP_TH / 2;
        return wire('ng1-i-w' + k, 'M 330 ' + y1 + ' C 400 ' + y1 + ' 400 ' + y2 + ' 470 ' + y2, { cls: 'ng1-match', marker: 'none' });
      }).join('')).replace('class="wires"', 'id="ng1-i-wires" class="wires hidden"') +
      fig('ng1-i-hana', 36, 62, 'Hana', 'client · ShopCo', 'purple') +
      fig('ng1-i-leo', 700, 62, 'Leo', 'designer', 'blue') +
      I('ng1-i-p0', 120, 72, '“My limit is <b>' + fmt(IP_LOW) + '</b>.”', { w: 190, cls: 'ng1-pos purple hidden' }) +
      I('ng1-i-p1', 490, 72, '“I need <b>' + fmt(IP_HIGH) + '</b>.”', { w: 190, cls: 'ng1-pos blue hidden' }) +
      I('ng1-i-gap', 322, 86, '', { w: 156, cls: 'ng1-tag red hidden' }) +
      I('ng1-i-la', 330, 146, '▲ positions', { w: 140, cls: 'ng1-lab hidden' }) +
      I('ng1-i-lb', 330, 186, '▼ interests', { w: 140, cls: 'ng1-lab hidden' }) +
      IP_TY.map(function (y, k) {
        return I('ng1-i-a' + k, 100, y, '', { w: 230, h: IP_TH, cls: 'ng1-int gray hidden' }) +
          I('ng1-i-b' + k, 470, y, '', { w: 230, h: IP_TH, cls: 'ng1-int gray hidden' });
      }).join('') +
      I('ng1-i-q', 110, 338, '', { w: 580, cls: 'ng1-quote hidden' }) +
      I('ng1-i-tbl', 128, 56, '', { w: 544, cls: 'card gray ng1-tbl hidden' }) +
      I('ng1-i-crit', 128, 306, '', { w: 544, cls: 'ng1-tag green hidden' }) +
      moral('ng1-i-moral', 'Ask why — interests can fit together even when positions clash'),
    steps: [
      { line: ipAt('Position:'), say: 'Hana needs a new website; Leo designs it. Their <b>positions</b>: “my limit is ' + fmt(IP_LOW) + '” and “I need ' + fmt(IP_HIGH) + '”.', run: function (a) {
        a.text('ng1-i-gap', fmt(IP_HIGH - IP_LOW) + ' apart');
        ipTags(a, 0, 0); ipWires(a, false); ipFaces(a, null, null);
        paint(a, IP_ALL, IP_TOP + ' ng1-i-gap');
      }, wait: 3600 },
      { line: ipAt('- Positions clash'), say: 'Arguing over positions leads to a tug-of-war, or a lazy <b>split</b> at ' + fmt(IP_SPLIT) + ' that leaves both unhappy.', run: function (a) {
        a.text('ng1-i-gap', 'split: ' + fmt(IP_SPLIT) + '?');
        ipTags(a, 0, 0); ipWires(a, false); ipFaces(a, 'sad', 'sad');
        paint(a, IP_ALL, IP_TOP + ' ng1-i-gap');
        a.flash('ng1-i-gap', 'shake');
      }, wait: 3600 },
      { line: ipAt('Interest:', '- Needs, worries'), say: 'Positions are the tip of the iceberg. Below the water are <b>interests</b>: the needs and worries behind each demand.', run: function (a) {
        ipTags(a, 0, 0); ipWires(a, false); ipFaces(a, null, null);
        paint(a, IP_ALL, IP_UNDER);
      }, wait: 3600 },
      { line: ipAt('- Ask “why?”', '- “Help me understand'), say: 'Leo asks instead of arguing: <b>“Help me understand what matters most to you here?”</b>', run: function (a) {
        a.text('ng1-i-q', '<b>Leo:</b> “Help me understand — what matters most to you in this project?”');
        ipTags(a, 3, 0, ids('ng1-i-a', 3)); ipWires(a, false); ipFaces(a, null, null);
        paint(a, IP_ALL, IP_UNDER + ' ng1-i-q');
      }, wait: 3800 },
      { line: ipAt('- Listen, then summarise'), say: 'He <b>summarises</b> what he heard, so Hana feels understood — and can correct him.', run: function (a) {
        a.text('ng1-i-q', '<b>Leo:</b> “So: a fixed budget this quarter, live by 1 March, and someone you can rely on. Right?”');
        ipTags(a, 3, 0); ipWires(a, false); ipFaces(a, 'hap', null);
        paint(a, IP_ALL, IP_UNDER + ' ng1-i-q');
      }, wait: 4000 },
      { line: ipAt('- Share your own'), say: 'Then he <b>shares his own interests</b>: fair pay for the hours, steady work, and a portfolio piece.', run: function (a) {
        a.text('ng1-i-q', '<b>Leo:</b> “For me: fair pay for about ' + IP_HOURS + ' hours, steady work, and something I can show.”');
        ipTags(a, 3, 3, ids('ng1-i-b', 3)); ipWires(a, false); ipFaces(a, 'hap', null);
        paint(a, IP_ALL, IP_UNDER + ' ng1-i-q');
      }, wait: 4000 },
      { line: ipAt('- Money, time'), say: 'Now the interests can <b>fit</b>: Hana’s budget is tight <b>this</b> quarter, Leo wants work <b>next</b> quarter — and she wants someone she can keep.', run: function (a) {
        a.text('ng1-i-q', 'Different timing + a wish to keep working together → room for a deal');
        ipTags(a, 3, 3, 'ng1-i-a0 ng1-i-a2 ng1-i-b1'); ipFaces(a, 'hap', 'hap');
        paint(a, IP_ALL, IP_UNDER + ' ng1-i-q ng1-i-wires');
        ipWires(a, true);
      }, wait: 4200 },
      { line: ipAt('- Invent first', '- Look for things'), say: 'Together they <b>invent options</b> first, without judging. Credit in a portfolio costs Hana nothing but is worth a lot to Leo.', run: function (a) {
        a.text('ng1-i-tbl', ipTable(false, -1));
        ipWires(a, false); ipFaces(a, 'hap', 'hap');
        paint(a, IP_ALL, 'ng1-i-hana ng1-i-leo ng1-i-tbl');
      }, wait: 4000 },
      { line: ipAt('- Test:'), say: 'Then they <b>test</b> each option against all six interests. The split meets ' + ipScore[0] + '; the phased deal meets <b>' + ipScore[IP_BEST] + ' of 6</b>.', run: function (a) {
        a.text('ng1-i-tbl', ipTable(true, IP_BEST));
        ipWires(a, false); ipFaces(a, 'hap', 'hap');
        paint(a, IP_ALL, 'ng1-i-hana ng1-i-leo ng1-i-tbl');
        a.flash('ng1-i-tbl');
      }, wait: 4200 },
      { line: ipAt('# Use objective criteria', '- Market rates'), say: 'Is ' + fmt(IP_HIGH) + ' fair? Check an <b>objective standard</b>: ' + IP_HOURS + ' hours at the usual market rate of ' + IP_RATE + ' per hour.', run: function (a) {
        a.text('ng1-i-tbl', ipTable(true, IP_BEST));
        a.text('ng1-i-crit', 'Market rate ' + IP_RATE + '/h × ' + IP_HOURS + ' h = ' + fmt(IP_HOURS * IP_RATE) + ' — a fair total, paid in two phases');
        ipWires(a, false); ipFaces(a, 'hap', 'hap');
        paint(a, IP_ALL, 'ng1-i-hana ng1-i-leo ng1-i-tbl ng1-i-crit ng1-i-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Preparing to negotiate ======================= */
  var PR_NOW = 40000, PR_ASK = 48000, PR_TARGET = 42000, PR_RIVAL = 44000, PR_SWITCH = 3000;
  var PR_WALK = PR_RIVAL + PR_SWITCH, PR_RISE = Math.round((PR_ASK - PR_NOW) / PR_NOW * 100);
  if (PR_WALK !== 47000 || PR_RISE !== 20 || !(PR_NOW < PR_TARGET && PR_TARGET < PR_WALK && PR_WALK < PR_ASK)) throw new Error('preparation: price data');
  /* issues: [name, our weight, their weight (our guess)] — each column sums to 100 */
  var PR_ISS = [['price per year', 40, 30], ['contract length', 5, 35], ['support hours', 30, 10], ['payment terms', 15, 15], ['training', 10, 10]];
  var prSum = function (c) { return PR_ISS.reduce(function (s, r) { return s + r[c]; }, 0); };
  var PR_GIVE = [], PR_GET = [];
  PR_ISS.forEach(function (r, k) { if (r[2] - r[1] >= 20) PR_GIVE.push(k); if (r[1] - r[2] >= 20) PR_GET.push(k); });
  if (prSum(1) !== 100 || prSum(2) !== 100 || PR_GIVE.join() !== '1' || PR_GET.join() !== '2') throw new Error('preparation: issue data');
  var PR_LO = 38000, PR_HI = 50000, PR_X0 = 300, PR_X1 = 740, PR_AX = 250, PR_RU = 150, PR_RT = 192;
  var prX = function (v) { return PR_X0 + (v - PR_LO) / (PR_HI - PR_LO) * (PR_X1 - PR_X0); };
  var PR_SECS = ['Know yourself', 'Know them', 'Map the issues', 'Plan your moves', 'Logistics'];

  var prCode = [
    '# 1. Know yourself',
    '- Goal: keep the tool, within budget',
    '- Target: ' + fmt(PR_TARGET) + ' per year',
    '- BATNA: rival ' + fmt(PR_RIVAL) + ' + ' + fmt(PR_SWITCH) + ' to switch',
    '- Walk-away: ' + fmt(PR_WALK) + ' per year',
    '',
    '# 2. Know them',
    '- Their interests: steady revenue, long deals',
    '- Their BATNA: lose a 6-year customer',
    '',
    '# 3. Map the issues',
    '- List every issue, not just price',
    '- Rank them: cheap to give, valuable to get?',
    '',
    '# 4. Plan your moves',
    '- Opening: keep ' + fmt(PR_NOW),
    '- Trades: longer contract ↔ lower price',
    '- Questions to ask them',
    '',
    '# 5. Logistics & relationship',
    '- Who decides? When? Call or in person?',
    '- Rehearse with a colleague'
  ];
  var prAt = finder('preparation', prCode);
  var prList = function (done, now) {
    return '<div class="hd">Prep sheet</div>' + PR_SECS.map(function (s, k) {
      var st = k < done ? 'ng1-done' : k === now ? 'ng1-now' : '';
      return '<div class="ng1-ck ' + st + '"><i>' + (k < done ? '✓' : k + 1) + '</i>' + s + '</div>';
    }).join('') + '<div class="ng1-cnt">' + done + ' / ' + PR_SECS.length + ' ready</div>';
  };
  var prBars = function () {
    return '<div class="hd">How much each issue matters (of 100)</div>' +
      '<div class="ng1-key2"><i class="blue"></i>us <i class="amber"></i>them (our guess)</div>' +
      PR_ISS.map(function (r, k) {
        var tg = PR_GIVE.indexOf(k) >= 0 ? '<em class="amber">give</em>' : PR_GET.indexOf(k) >= 0 ? '<em class="blue">get</em>' : '';
        return '<div class="ng1-bar"><span>' + r[0] + '</span><span class="ng1-bb">' +
          '<i class="blue" style="width:' + r[1] * 4 + 'px"><b>' + r[1] + '</b></i>' +
          '<i class="amber" style="width:' + r[2] * 4 + 'px"><b>' + r[2] + '</b></i></span>' + tg + '</div>';
      }).join('');
  };
  var PR_ALL = ['ng1-p-list', 'ng1-p-nora', 'ng1-p-top', 'ng1-p-mail', 'ng1-p-ax', 'ng1-p-tg', 'ng1-p-wa', 'ng1-p-cur', 'ng1-p-ask',
    'ng1-p-goal', 'ng1-p-bat', 'ng1-p-det', 'ng1-p-sum', 'ng1-p-moral'];
  var PR_BASE = 'ng1-p-list ng1-p-nora ng1-p-top';
  var PR_LINE = 'ng1-p-ax ng1-p-tg ng1-p-cur ng1-p-ask';
  var prMarks = function (a) {
    place(a, 'ng1-p-tg', prX(PR_TARGET), PR_RU, PR_AX, 'target ' + fmt(PR_TARGET));
    place(a, 'ng1-p-wa', prX(PR_WALK), PR_RU, PR_AX, 'walk-away ' + fmt(PR_WALK));
    place(a, 'ng1-p-cur', prX(PR_NOW), PR_RT, PR_AX, 'today ' + fmt(PR_NOW));
    place(a, 'ng1-p-ask', prX(PR_ASK), PR_RT, PR_AX, 'their ask ' + fmt(PR_ASK));
  };
  var prState = function (a, done, now, m) { a.text('ng1-p-list', prList(done, now)); mood(a, 'ng1-p-nora', m || null); };
  var prDet = function (a, t, html) { a.text('ng1-p-det', html); tone(a, 'ng1-p-det', t); };
  S.push({
    level: 'core', id: 'preparation', title: 'Preparing to Negotiate', pillar: 'Preparation', file: 'prep-sheet.md',
    tag: 'Most of a negotiation is won <b>before</b> it starts: one page on you, them, the issues and your plan.',
    code: prCode.join('\n'),
    html: I('ng1-p-list', 24, 16, '', { w: 226, cls: 'card purple ng1-list hidden' }) +
      fig('ng1-p-nora', 105, 300, 'Nora', 'office manager · ShopCo', 'purple') +
      I('ng1-p-top', 272, 14, 'CloudDesk renewal: they ask <b>' + fmt(PR_ASK) + '</b>/year (+' + PR_RISE + '%)', { w: 420, cls: 'ng1-strip amber hidden' }) +
      I('ng1-p-mail', 272, 70, '<div class="hd">From: CloudDesk · Subject: your renewal</div>' +
        '<div class="ng1-p">Your licence renews next month. The new price is <b>' + fmt(PR_ASK) + '</b> per year (today: ' + fmt(PR_NOW) + '). Please confirm by the 30th.</div>', { w: 478, cls: 'card amber hidden' }) +
      axis('ng1-p-ax', PR_LO, PR_HI, 2000, PR_X0, PR_X1, PR_AX) +
      mk('ng1-p-tg', 'blue') + mk('ng1-p-wa', 'red') + mk('ng1-p-cur', 'gray ng1-dash') + mk('ng1-p-ask', 'amber ng1-l') +
      I('ng1-p-goal', 272, 290, '', { w: 478, cls: 'card blue hidden' }) +
      I('ng1-p-bat', 272, 290, '', { w: 478, cls: 'card red hidden' }) +
      I('ng1-p-det', 272, 64, '', { w: 478, cls: 'card gray hidden' }) +
      I('ng1-p-sum', 272, 330, 'target ' + fmt(PR_TARGET) + ' · walk-away ' + fmt(PR_WALK) + ' · their ask ' + fmt(PR_ASK), { w: 478, cls: 'ng1-tag blue hidden' }) +
      moral('ng1-p-moral', 'Prepare on one page: you, them, the issues, your plan'),
    steps: [
      { line: prAt('# 1. Know yourself', '- Goal:'), say: 'Nora gets a renewal email: the price jumps ' + PR_RISE + '%. Before replying, she starts a <b>prep sheet</b> — first, her own goal.', run: function (a) {
        prState(a, 0, 0);
        a.text('ng1-p-goal', '<div class="hd">Goal</div><div class="ng1-p">Keep the tool the team likes, stay within budget, and get better support.</div>');
        paint(a, PR_ALL, PR_BASE + ' ng1-p-mail ng1-p-goal');
      }, wait: 3800 },
      { line: prAt('- Target:'), say: 'She sets an ambitious but realistic <b>target</b>: ' + fmt(PR_TARGET) + ' — a small rise from today’s ' + fmt(PR_NOW) + ', far from their ' + fmt(PR_ASK) + '.', run: function (a) {
        prState(a, 0, 0); prMarks(a);
        paint(a, PR_ALL, PR_BASE + ' ng1-p-goal ' + PR_LINE);
        a.flash('ng1-p-tg');
      }, wait: 3800 },
      { line: prAt('- BATNA:', '- Walk-away:'), say: 'Her <b>BATNA</b>: a rival quote of ' + fmt(PR_RIVAL) + ' plus ' + fmt(PR_SWITCH) + ' to switch. So her <b>walk-away</b> is ' + fmt(PR_WALK) + '.', run: function (a) {
        prState(a, 0, 0); prMarks(a);
        a.text('ng1-p-bat', '<div class="hd">BATNA → walk-away</div>' +
          '<div class="ng1-sum"><span>HelpBox quote <b>' + fmt(PR_RIVAL) + '</b></span><span>+ moving & training <b>' + fmt(PR_SWITCH) + '</b></span><span>= <b>' + fmt(PR_WALK) + '</b></span></div>');
        paint(a, PR_ALL, PR_BASE + ' ng1-p-bat ng1-p-wa ' + PR_LINE);
        a.flash('ng1-p-wa');
      }, wait: 4000 },
      { line: prAt('# 2. Know them', '- Their interests', '- Their BATNA'), say: 'Next, <b>their side</b>: what does CloudDesk want, and what happens to them if she leaves?', run: function (a) {
        prState(a, 1, 1);
        prDet(a, 'amber', '<div class="hd">CloudDesk · their side (our best guess)</div>' +
          li('<b>Interests:</b> steady, predictable revenue; longer contracts; a happy reference customer') +
          li('<b>Pressure:</b> sales targets at the end of the quarter') +
          li('<b>Their BATNA:</b> lose a 6-year customer and find a new one — slow and costly'));
        paint(a, PR_ALL, PR_BASE + ' ng1-p-sum ng1-p-det');
      }, wait: 4000 },
      { line: prAt('- List every issue'), say: 'Price is not the only issue. Nora <b>lists everything</b> that could be part of the deal.', run: function (a) {
        prState(a, 2, 2);
        prDet(a, 'gray', '<div class="hd">Issues on the table</div><div class="ng1-chips">' +
          PR_ISS.map(function (r) { return '<span class="chip blue">' + r[0] + '</span>'; }).join('') + '</div>' +
          '<div class="ng1-p">More issues = more ways to trade. One issue = a tug-of-war.</div>');
        paint(a, PR_ALL, PR_BASE + ' ng1-p-sum ng1-p-det');
      }, wait: 3800 },
      { line: prAt('- Rank them'), say: 'She <b>ranks</b> them for both sides. A long contract matters little to her but a lot to them — something to <b>give</b>. Support hours: something to <b>get</b>.', run: function (a) {
        prState(a, 2, 2);
        prDet(a, 'gray', prBars());
        paint(a, PR_ALL, PR_BASE + ' ng1-p-sum ng1-p-det');
      }, wait: 4400 },
      { line: prAt('# 4. Plan', '- Opening:', '- Trades:'), say: 'Now the <b>plan</b>: open by asking to keep ' + fmt(PR_NOW) + ', and offer a longer contract in return for price and support.', run: function (a) {
        prState(a, 3, 3);
        prDet(a, 'blue', '<div class="hd">Plan</div>' +
          li('<b>Opening:</b> “Can we keep ' + fmt(PR_NOW) + ' if we renew?”') +
          li('<b>Trade:</b> 3-year contract ↔ ' + fmt(PR_TARGET) + ' and 24/7 support') +
          li('<b>Limit:</b> above ' + fmt(PR_WALK) + ' → switch to HelpBox', 'ng1-no'));
        paint(a, PR_ALL, PR_BASE + ' ng1-p-sum ng1-p-det');
      }, wait: 4200 },
      { line: prAt('- Questions to ask'), say: 'She writes <b>questions</b> to learn more — the answers may change her plan.', run: function (a) {
        prState(a, 3, 3);
        prDet(a, 'blue', '<div class="hd">Questions to ask them</div>' +
          li('“What is behind the ' + PR_RISE + '% increase?”') +
          li('“What would a 3-year contract be worth to you?”') +
          li('“What options do you have for customers like us?”'));
        paint(a, PR_ALL, PR_BASE + ' ng1-p-sum ng1-p-det');
      }, wait: 4000 },
      { line: prAt('- Who decides', '- Rehearse'), say: 'Last, <b>logistics</b>: who decides, when, and how — then a quick <b>rehearsal</b> with a colleague. The sheet is ready.', run: function (a) {
        prState(a, PR_SECS.length, -1, 'hap');
        prDet(a, 'green', '<div class="hd">Logistics & relationship</div>' +
          li('Decider: their account manager + her own boss') +
          li('When: a video call before the 30th, not by email') +
          li('Rehearse: a colleague plays CloudDesk for 15 minutes', 'ng1-yes'));
        paint(a, PR_ALL, PR_BASE + ' ng1-p-sum ng1-p-det ng1-p-moral');
        a.flash('ng1-p-list');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'negotiation-basics': {
      facts: [
        ['BATNA', 'Best Alternative To a Negotiated Agreement — the term comes from Fisher & Ury’s “Getting to Yes” (1981)'],
        ['Reservation point', 'the worst deal you would still accept; also called the walk-away point or bottom line'],
        ['Target (aspiration)', 'the best result you can realistically justify; research suggests people with clear, ambitious targets often do better'],
        ['ZOPA', 'the range where both sides do better than their BATNA; it exists only if the buyer’s maximum is at or above the seller’s minimum'],
        ['Surplus', 'how much better the deal is than your BATNA; the ZOPA is the total surplus to be shared']
      ],
      pitfalls: [
        'Starting to talk before you know your BATNA — you then can’t tell a good offer from a bad one.',
        'Confusing your target with your walk-away point.',
        'Overestimating your BATNA (“I could easily get more elsewhere”) without checking.',
        'Revealing your walk-away number early: the other side may anchor right on it.',
        'Feeling you must reach a deal: when there is no ZOPA, walking away is the success.'
      ],
      uses: [
        'Buying or selling a car, a flat or second-hand equipment.',
        'A job offer: your BATNA might be your current job or another offer.',
        'Choosing a vendor: a second quote is a better BATNA than “we have no choice”.'
      ],
      interview: [
        { q: 'What is the difference between a BATNA and a reservation point?', a: 'The BATNA is what you will actually do if there is no deal (e.g. accept another offer). The reservation point is the number that follows from it: the worst deal you would still accept.' },
        { q: 'How can you strengthen your position before a negotiation?', a: 'Improve your BATNA: get competing offers, develop alternatives, reduce your dependence on this deal. Also research the other side’s likely BATNA.' }
      ]
    },

    'interests-positions': {
      facts: [
        ['Position', 'a stated demand: a number, a condition, “yes” or “no”'],
        ['Interest', 'the need, worry or goal behind the demand; usually there are several for each position'],
        ['Principled negotiation', 'Fisher & Ury: separate people from the problem, focus on interests, invent options for mutual gain, use objective criteria'],
        ['The orange story', 'two people split an orange in half — one wanted the juice, the other the peel; asking why would have given each all they needed'],
        ['Objective criteria', 'market prices, precedent, expert opinion or a fair procedure; they make agreement feel fair, not forced']
      ],
      pitfalls: [
        'Splitting the difference too early — it feels fair but often leaves value on the table.',
        'Asking “why?” in a way that sounds like an accusation; try “help me understand…”.',
        'Assuming you already know the other side’s interests.',
        'Hiding all your own interests — then they can’t help you meet them.'
      ],
      uses: [
        'Two teams want the same budget or the same meeting room.',
        'A client asks for a lower price — maybe the real need is cash flow, and phased payment works.',
        'At home: deciding on a holiday by first asking what each person wants from it.'
      ],
      interview: [
        { q: 'A client says “your price is too high”. How do you explore interests?', a: 'Ask what the price is compared with, what budget or timing limits they have, and what matters most in the result. Then look for options such as phasing, scope changes or payment terms.' },
        { q: 'Why can focusing on interests create better deals?', a: 'Because sides often value things differently. Behind opposed positions there are often shared or different-but-compatible interests that allow trades both sides prefer to a split.' }
      ]
    },

    'preparation': {
      facts: [
        ['Preparation', 'many negotiation teachers say most of the result is decided by the quality of preparation'],
        ['One-page plan', 'goal, target, BATNA, walk-away; their interests and BATNA; issues ranked; opening, trades, questions; logistics'],
        ['Issue ranking', 'giving points (e.g. out of 100) to each issue shows which ones you can trade cheaply'],
        ['Their BATNA', 'estimate it — it shows how much they need this deal and how far they may move'],
        ['Rehearsal', 'role-playing with a colleague exposes weak arguments and helps you stay calm']
      ],
      pitfalls: [
        'Preparing only your own numbers and nothing about the other side.',
        'Treating price as the only issue.',
        'Deciding your walk-away in the middle of the talk, under pressure.',
        'Forgetting who actually has authority to decide on their side.'
      ],
      uses: [
        'Contract renewals with a software or service vendor.',
        'Asking for a raise or a new role (see the Real world lessons).',
        'Agreeing scope and deadlines with another team.'
      ],
      interview: [
        { q: 'You have 30 minutes before a supplier call. What do you prepare?', a: 'Your target and walk-away (from your BATNA), the issues besides price and how much each matters to both sides, an opening, one or two trades, and three questions to ask.' },
        { q: 'Why list more issues than price?', a: 'With several issues you can trade things that are cheap for you but valuable for them, which creates value instead of a pure tug-of-war over one number.' }
      ]
    }
  });
})();
