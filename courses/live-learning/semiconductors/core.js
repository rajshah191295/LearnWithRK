/* Semiconductors & Electronics track — Foundations (level 'core'): the five business models, the flow from
 * design to board, and why yield rules cost (dies per wafer × yield, checked below).
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by EXACT text with
 * SEMI.finder (it throws if a line is missing), so notes and steps cannot drift apart, also in Japanese.
 * Steps build on each other; a jump replays them with a.instant, so a deep link lands on the same picture.
 * window.SEMI holds small helpers shared by every level file of this track (classes smc-*, CSS in core.css).
 * People, companies and figures are fictional examples (Kitsune Logic, Hoshi Foundry, Minami Test & Pack and
 * Aozora Devices are not real companies); prices are example prices. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';

  /* a tiny deterministic random generator, so every wafer picture is the same on every visit */
  var lcg = function (seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

  var SEMI = window.SEMI = {
    TONES: TONES,
    /* at('full line', 'full line') -> index (or indexes) of the note lines with exactly that text */
    finder: function (lines, name) {
      return function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = lines.indexOf(arguments[k]);
          if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      };
    },
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    moral: function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, id) { return '<div class="smc-li' + (id ? ' hidden" id="' + id : '') + '">' + html + '</div>'; },
    field: function (label, value, id) {
      return '<div class="field' + (id ? ' hidden" id="' + id : '') + '"><i>' + label + '</i><b>' + value + '</b></div>';
    },
    /* a bar row: label, track with a fill (#id-f), value (#id-v) */
    bar: function (id, label, t, lw) {
      return '<div class="smc-brow" id="' + id + '"' + (lw ? ' style="--lw:' + lw + 'px"' : '') + '><span>' + label + '</span>' +
        '<div class="smc-btr"><i class="smc-bf ' + (t || 'blue') + '" id="' + id + '-f"></i></div><b id="' + id + '-v"></b></div>';
    },
    pct: function (v, max) { return (Math.round(v / max * 1000) / 10) + '%'; },
    num: function (n) { return n.toLocaleString('en-US'); },
    usd: function (n, dp) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: dp || 0, maximumFractionDigits: dp || 0 }); },
    chips: function (list) {
      return '<div class="smc-chips">' + list.map(function (c) { return '<span class="chip ' + c[1] + '">' + c[0] + '</span>'; }).join('') + '</div>';
    },
    /* a wafer as SVG: full dies (smc-df), partial edge dies (smc-de), bad dies (smc-db), defect dots (smc-dt).
       o.dots: random defects (dies under a dot turn bad); o.bad(nx, ny, rnd): a pattern (nx, ny in -1..1).
       Wrapper classes show the stages: smc-w-done (dies printed), smc-w-edge, smc-w-def, smc-w-probe.
       Returns { svg, gross, bad }; the picture is an illustration, not the real die count of a lesson. */
    wafer: function (size, cell, o) {
      o = o || {};
      var c = size / 2, r = size / 2 - 3, rnd = lcg(o.seed || 7), m = Math.ceil(r / cell);
      var pts = [];
      for (var d = 0; d < (o.dots || 0); d++) {
        var x, y;
        do { x = (rnd() * 2 - 1) * r; y = (rnd() * 2 - 1) * r; } while (x * x + y * y > (r - 6) * (r - 6));
        pts.push([c + x, c + y]);
      }
      var rects = '', gross = 0, bad = 0;
      for (var i = -m; i < m; i++) {
        for (var j = -m; j < m; j++) {
          var x0 = c + i * cell, y0 = c + j * cell, inside = 0;
          [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (p) {
            var dx = x0 + p[0] * cell - c, dy = y0 + p[1] * cell - c;
            if (dx * dx + dy * dy <= r * r) inside++;
          });
          if (!inside) continue;
          var cls = inside === 4 ? 'smc-df' : 'smc-de';
          if (inside === 4) {
            gross++;
            var nx = (x0 + cell / 2 - c) / r, ny = (y0 + cell / 2 - c) / r;
            var hit = pts.some(function (p) { return p[0] >= x0 && p[0] < x0 + cell && p[1] >= y0 && p[1] < y0 + cell; });
            if (hit || (o.bad && o.bad(nx, ny, rnd))) { cls += ' smc-db'; bad++; }
          }
          rects += '<rect class="' + cls + '" x="' + (x0 + 1) + '" y="' + (y0 + 1) + '" width="' + (cell - 2) + '" height="' + (cell - 2) + '" rx="1.5"/>';
        }
      }
      var dots = pts.map(function (p) { return '<circle class="smc-dt" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.2"/>'; }).join('');
      var s = '<svg class="smc-wafer" viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" aria-hidden="true">' +
        '<defs><clipPath id="' + (o.clip || 'smc-clip') + '"><circle cx="' + c + '" cy="' + c + '" r="' + r + '"/></clipPath></defs>' +
        '<circle class="smc-wc" cx="' + c + '" cy="' + c + '" r="' + r + '"/>' +
        '<g clip-path="url(#' + (o.clip || 'smc-clip') + ')">' + rects + '</g>' + dots +
        '<circle class="smc-notch" cx="' + c + '" cy="' + (size - 3) + '" r="5"/></svg>';
      return { svg: s, gross: gross, bad: bad };
    }
  };
  var tone = SEMI.tone, moral = SEMI.moral, hd = SEMI.hd, li = SEMI.li, field = SEMI.field, usd = SEMI.usd;

  var S = [];

  /* ======================= 1. Who Makes a Chip: Five Business Models ======================= */
  var bmL = [
    '# Who Makes a Chip',
    'Kitsune Logic sells a camera chip but owns no factory',
    '',
    '# Five business models',
    '- Fabless: designs and sells chips, no fab (Kitsune Logic)',
    '- EDA / IP vendors: sell design software and licensed blocks',
    '- Foundry: makes wafers for others (Hoshi Foundry)',
    '- OSAT: tests and packages the chips (Minami Test & Pack)',
    '- IDM: does it all in-house (Aozora Devices)',
    '',
    '# Where the money goes (one chip sold for $20, example)',
    '- Wafer from the foundry: $6',
    '- Test and packaging: $2',
    '- EDA and IP royalties: $1',
    '- Kitsune keeps a gross margin of $11 (55%)',
    '',
    '# Why split the chain?',
    '- A leading-edge fab costs tens of billions of dollars',
    '- Fabless firms put their money into design instead',
    '- IDMs control their own process: common in memory, power and analog'
  ];
  var bmAt = SEMI.finder(bmL, 'semi-business-models');
  var PRICE = 20, WAFER = 6, TESTPK = 2, ROY = 1, KEEP = PRICE - WAFER - TESTPK - ROY;
  if (KEEP !== 11 || Math.round(KEEP / PRICE * 100) !== 55) throw new Error('semi-business-models: data drifted');
  var BM = [
    ['EDA / IP', 'Tools and licensed blocks', 'purple'],
    ['Fabless', 'Kitsune Logic · design', 'blue'],
    ['Foundry', 'Hoshi Foundry · wafers', 'green'],
    ['OSAT', 'Minami Test &amp; Pack', 'amber'],
    ['Customer', 'Camera maker', 'gray']
  ];
  var BMX = function (k) { return 10 + k * 158; };
  var bmNodes = BM.map(function (b, k) {
    return I('smc1-bm-n' + k, BMX(k), 34, '<b>' + b[0] + '</b><small>' + b[1] + '</small>', { w: 140, h: 70, cls: 'card smc-node ' + b[2] + ' hidden' });
  }).join('');
  var bmWires = svg([0, 1, 2, 3].map(function (k) {
    return wire('smc1-bm-w' + k, 'M' + (BMX(k) + 142) + ' 69 L' + (BMX(k + 1) - 2) + ' 69', {});
  }).join(''));
  var MONEY = [['smc-k1', 'Wafer (foundry)', WAFER], ['smc-k2', 'Test + package (OSAT)', TESTPK], ['smc-k3', 'EDA + IP royalties', ROY], ['smc-k4', 'Kitsune gross margin', KEEP]];
  S.push({
    level: 'core', id: 'semi-business-models', title: 'Who Makes a Chip: Five Business Models', pillar: 'Business', file: 'business-models.md',
    tag: 'One chip passes through several companies: <b>fabless</b> designers, <b>foundries</b>, <b>OSATs</b>, tool vendors, or one <b>IDM</b> that does it all.',
    code: bmL.join('\n'),
    html:
      bmWires + bmNodes +
      I('smc1-bm-idm', BMX(1), 124, hd('IDM · Aozora Devices') + '<div class="smc-txt">Design, fab, test and packaging inside one company. Common for memory, power chips and analog.</div>',
        { w: 456, cls: 'card red hidden' }) +
      I('smc1-bm-money', 20, 130, hd('One KL-7 chip sold for $20 (example)') +
        '<div class="smc-stack">' + MONEY.map(function (m, k) { return '<i class="' + m[0] + '" id="smc1-bm-s' + k + '"></i>'; }).join('') + '</div>' +
        MONEY.map(function (m, k) {
          return '<div class="field hidden" id="smc1-bm-r' + k + '"><i><span class="smc-key ' + m[0] + '"></span>' + m[1] + '</i><b>' + usd(m[2]) + '</b></div>';
        }).join(''),
        { w: 430, cls: 'card gray hidden' }) +
      I('smc1-bm-why', 470, 130, hd('Why split the chain?') +
        li('A leading-edge fab costs <b>tens of billions</b> of dollars.') +
        li('Fabless firms spend on <b>design</b> instead.') +
        li('IDMs keep <b>process control</b>: memory, power, analog.'),
        { w: 310, cls: 'card purple hidden' }) +
      moral('smc1-bm-moral', 'Know who designs, who makes, who packs, and who keeps the margin'),
    steps: [
      { line: bmAt('# Who Makes a Chip', 'Kitsune Logic sells a camera chip but owns no factory'),
        say: 'Kitsune Logic, a fictional chip company, sells an image chip to <b>camera makers</b>. Yet it owns no factory at all.',
        run: function (a) { a.show('smc1-bm-n1 smc1-bm-n4'); }, wait: 3400 },
      { line: bmAt('# Five business models', '- Fabless: designs and sells chips, no fab (Kitsune Logic)'),
        say: 'That makes Kitsune <b>fabless</b>: it designs the chip, sells it and supports customers, but pays others to make it.',
        run: function (a) { a.flash('smc1-bm-n1'); a.add('smc1-bm-n1', 'smc-on'); }, wait: 3600 },
      { line: bmAt('- EDA / IP vendors: sell design software and licensed blocks'),
        say: 'Design needs <b>EDA</b> software (electronic design automation) and licensed <b>IP</b> blocks, such as a processor core, bought from vendors.',
        run: function (a) { a.rm('smc1-bm-n1', 'smc-on'); a.show('smc1-bm-n0'); a.draw('smc1-bm-w0'); a.send('smc1-bm-n0', 'smc1-bm-n1', 'Tools'); }, wait: 3800 },
      { line: bmAt('- Foundry: makes wafers for others (Hoshi Foundry)'),
        say: 'The finished layout goes to a <b>foundry</b>, Hoshi Foundry, which makes wafers for many customers on the same production lines.',
        run: function (a) { a.show('smc1-bm-n2'); a.draw('smc1-bm-w1'); a.send('smc1-bm-n1', 'smc1-bm-n2', 'Layout'); }, wait: 3800 },
      { line: bmAt('- OSAT: tests and packages the chips (Minami Test & Pack)'),
        say: 'An <b>OSAT</b> (outsourced semiconductor assembly and test) cuts the wafers, packages the chips and tests them before they ship.',
        run: function (a) {
          a.show('smc1-bm-n3'); a.draw('smc1-bm-w2 smc1-bm-w3'); a.send('smc1-bm-n2', 'smc1-bm-n3', 'Wafers');
          a.later(800, function () { a.send('smc1-bm-n3', 'smc1-bm-n4', 'Chips', 'ok'); });
        }, wait: 4000 },
      { line: bmAt('- IDM: does it all in-house (Aozora Devices)'),
        say: 'An <b>IDM</b> (integrated device manufacturer) such as Aozora Devices does design, fab, test and packaging itself. Memory and power chips often work this way.',
        run: function (a) { a.show('smc1-bm-idm'); }, wait: 4000 },
      { line: bmAt('# Where the money goes (one chip sold for $20, example)', '- Wafer from the foundry: $6', '- Test and packaging: $2', '- EDA and IP royalties: $1', '- Kitsune keeps a gross margin of $11 (55%)'),
        say: 'Follow one <b>$20</b> chip: $6 pays for its share of the wafer, $2 for test and packaging, $1 for royalties. Kitsune keeps <b>$11</b>, a 55% gross margin, to pay for design.',
        run: function (a) {
          a.hide('smc1-bm-idm'); a.show('smc1-bm-money');
          MONEY.forEach(function (m, k) {
            a.later(250 * k, function () { a.show('smc1-bm-r' + k); a.css('smc1-bm-s' + k, 'width', (m[2] / PRICE * 100) + '%'); });
          });
        }, wait: 4600 },
      { line: bmAt('# Why split the chain?', '- A leading-edge fab costs tens of billions of dollars', '- Fabless firms put their money into design instead', '- IDMs control their own process: common in memory, power and analog'),
        say: 'Why split the work? A leading-edge fab costs <b>tens of billions of dollars</b>. Sharing one fab across many designers spreads that cost.',
        run: function (a) { a.show('smc1-bm-why'); }, wait: 4000 },
      { say: 'Know who <b>designs</b>, who <b>makes</b>, who <b>packs</b>, and who keeps the margin.',
        run: function (a) { a.show('smc1-bm-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 2. From Design to Board ======================= */
  var flL = [
    '# From Design to Board',
    'One chip, Kitsune’s KL-7 image processor, from idea to product',
    '',
    '# 1. Design (about 18 months, example)',
    '- Spec → RTL code → verification → physical layout',
    '- Output: a layout file and a set of photomasks',
    '',
    '# 2. Wafer fab · front-end (often 2–4 months)',
    '- Build transistors and wiring on a 300 mm silicon wafer',
    '- Hundreds of steps: deposit, pattern, etch, repeat per layer',
    '',
    '# 3. Wafer test (probe)',
    '- Every die is tested on the wafer; bad dies are marked',
    '',
    '# 4. Back-end: packaging and final test',
    '- Dice the wafer, mount good dies, connect, mold',
    '- Test again, then ship on reels or in trays',
    '',
    '# 5. Board and product (EMS)',
    '- An EMS company solders the chip onto a board',
    '- The board goes into the customer’s camera',
    '',
    '# Key terms',
    '- die, wafer, front-end, back-end, probe, package, EMS'
  ];
  var flAt = SEMI.finder(flL, 'semi-flow');
  var STN = [['Design', 'blue'], ['Wafer fab', 'green'], ['Wafer test', 'amber'], ['Back-end', 'purple'], ['Board · EMS', 'gray']];
  var FLW = SEMI.wafer(220, 22, { seed: 11, bad: function (nx, ny, rnd) { return rnd() < 0.1; }, clip: 'smc1-fl-clip' });
  if (FLW.gross !== 52 || FLW.bad !== 6) throw new Error('semi-flow: wafer picture drifted');
  var stnNodes = STN.map(function (s, k) {
    return I('smc1-fl-s' + k, BMX(k), 22, '<small>' + (k + 1) + '</small><b>' + s[0] + '</b>', { w: 140, cls: 'card smc-stn ' + s[1] + ' hidden' });
  }).join('');
  var stnWires = svg([0, 1, 2, 3].map(function (k) {
    return wire('smc1-fl-w' + k, 'M' + (BMX(k) + 142) + ' 48 L' + (BMX(k + 1) - 2) + ' 48', {});
  }).join(''));
  /* a stylised layout: coloured polygons on a die */
  var LAY = '<svg viewBox="0 0 200 200" width="200" height="200" aria-hidden="true">' +
    '<rect class="smc-lay-bg" x="2" y="2" width="196" height="196" rx="6"/>' +
    [[20, 20, 70, 60, 'b'], [110, 20, 70, 30, 'g'], [110, 60, 70, 30, 'g'], [20, 100, 160, 22, 'p'], [20, 132, 50, 48, 'a'], [80, 132, 100, 48, 'b']].map(function (r) {
      return '<rect class="smc-lay-' + r[4] + '" x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" rx="3"/>';
    }).join('') +
    [30, 50, 70].map(function (x) { return '<path class="smc-lay-ln" d="M' + x + ' 82 L' + x + ' 100"/>'; }).join('') +
    '<path class="smc-lay-ln" d="M145 50 L145 60 M145 90 L145 100 M45 122 L45 132 M130 122 L130 132"/></svg>';
  S.push({
    level: 'core', id: 'semi-flow', title: 'From Design to Board', pillar: 'Value chain', file: 'design-to-board.md',
    tag: 'A chip is <b>designed</b>, built on a wafer in the <b>front-end</b>, cut and packaged in the <b>back-end</b>, then soldered onto a board.',
    code: flL.join('\n'),
    html:
      stnWires + stnNodes +
      I('smc1-fl-lay', 110, 140, LAY, { w: 200, h: 200, cls: 'hidden' }) +
      I('smc1-fl-mask', 300, 160, '<i></i><i></i><i></i><span>Masks</span>', { w: 110, h: 140, cls: 'smc-masks hidden' }) +
      I('smc1-fl-waf', 100, 130, FLW.svg, { w: 220, h: 220, cls: 'smc-wf hidden' }) +
      I('smc1-fl-pkg', 130, 150, '<div class="smc-pkg"><i></i></div><span class="chip green smc-pass hidden" id="smc1-fl-pass">PASS</span>', { w: 160, h: 200, cls: 'hidden' }) +
      I('smc1-fl-brd', 40, 140, '<div class="smc-board"><i class="smc-bp"></i><i class="smc-c1"></i><i class="smc-c2"></i><i class="smc-c3"></i><i class="smc-c4"></i><span>Camera board</span></div>', { w: 340, h: 200, cls: 'hidden' }) +
      I('smc1-fl-card', 440, 130, '', { w: 340, cls: 'card gray smc-detail hidden' }) +
      moral('smc1-fl-moral', 'Design → front-end → probe → back-end → board'),
    steps: [
      { line: flAt('# From Design to Board', 'One chip, Kitsune’s KL-7 image processor, from idea to product'),
        say: 'Let us follow one chip, Kitsune’s <b>KL-7</b> image processor, through five stages from idea to a finished camera.',
        run: function (a) {
          STN.forEach(function (s, k) { a.later(150 * k, function () { a.show('smc1-fl-s' + k); }); });
          a.later(700, function () { a.draw('smc1-fl-w0 smc1-fl-w1 smc1-fl-w2 smc1-fl-w3'); });
        }, wait: 3400 },
      { line: flAt('# 1. Design (about 18 months, example)', '- Spec → RTL code → verification → physical layout'),
        say: 'Engineers write the chip as <b>RTL</b> code, verify it in simulation for months, then turn it into a <b>physical layout</b>: the shapes of every layer.',
        run: function (a) {
          a.add('smc1-fl-s0', 'smc-on'); a.show('smc1-fl-lay smc1-fl-card'); tone(a, 'smc1-fl-card', 'blue');
          a.text('smc1-fl-card', hd('1 · Design') + li('Spec → RTL → verification → layout') + li('Most of the cost of a new chip is <b>people and EDA tools</b>.'));
        }, wait: 4000 },
      { line: flAt('- Output: a layout file and a set of photomasks'),
        say: 'The layout becomes a set of <b>photomasks</b>, one per patterned layer. They work like stencils for printing the circuit.',
        run: function (a) {
          a.show('smc1-fl-mask');
          a.text('smc1-fl-card', hd('1 · Design') + li('Spec → RTL → verification → layout') + li('Output: <b>layout file</b> + <b>photomask set</b>'));
        }, wait: 3600 },
      { line: flAt('# 2. Wafer fab · front-end (often 2–4 months)', '- Build transistors and wiring on a 300 mm silicon wafer'),
        say: 'In the <b>front-end</b>, the fab builds transistors and wiring on a <b>300 mm</b> silicon wafer. One wafer carries hundreds of copies of the chip.',
        run: function (a) {
          a.rm('smc1-fl-s0', 'smc-on'); a.add('smc1-fl-s1', 'smc-on'); a.hide('smc1-fl-lay smc1-fl-mask'); a.show('smc1-fl-waf');
          tone(a, 'smc1-fl-card', 'green');
          a.text('smc1-fl-card', hd('2 · Wafer fab (front-end)') + li('300 mm silicon wafer') + li('Cycle time: often <b>2–4 months</b>'));
        }, wait: 4000 },
      { line: flAt('- Hundreds of steps: deposit, pattern, etch, repeat per layer'),
        say: 'Hundreds of steps lay down films, print patterns and etch them, <b>layer after layer</b>. Each copy of the chip on the wafer is a <b>die</b>.',
        run: function (a) {
          a.add('smc1-fl-waf', 'smc-w-done');
          a.text('smc1-fl-card', hd('2 · Wafer fab (front-end)') + li('300 mm silicon wafer') + li('Deposit → pattern → etch → <b>repeat</b>') + li('Result: a grid of <b>dies</b>'));
        }, wait: 4000 },
      { line: flAt('# 3. Wafer test (probe)', '- Every die is tested on the wafer; bad dies are marked'),
        say: 'At <b>wafer test</b>, a probe card touches every die. Failing dies are <b>marked</b>, so nobody pays to package them.',
        run: function (a) {
          a.rm('smc1-fl-s1', 'smc-on'); a.add('smc1-fl-s2', 'smc-on'); a.add('smc1-fl-waf', 'smc-w-probe');
          tone(a, 'smc1-fl-card', 'amber');
          a.text('smc1-fl-card', hd('3 · Wafer test (probe)') + field('Dies on this wafer', FLW.gross) + field('Marked bad', FLW.bad));
        }, wait: 4200 },
      { line: flAt('# 4. Back-end: packaging and final test', '- Dice the wafer, mount good dies, connect, mold'),
        say: 'The <b>back-end</b> saws the wafer into dies, mounts each good die in a <b>package</b>, connects it to the pins and seals it in plastic.',
        run: function (a) {
          a.rm('smc1-fl-s2', 'smc-on'); a.add('smc1-fl-s3', 'smc-on'); a.hide('smc1-fl-waf'); a.show('smc1-fl-pkg');
          tone(a, 'smc1-fl-card', 'purple');
          a.text('smc1-fl-card', hd('4 · Back-end') + li('Dice → mount → connect → mold') + li('Often done by an <b>OSAT</b>'));
        }, wait: 4000 },
      { line: flAt('- Test again, then ship on reels or in trays'),
        say: 'Each packaged chip is tested <b>again</b>, because packaging can break good dies. Passing chips ship on reels or in trays.',
        run: function (a) {
          a.show('smc1-fl-pass');
          a.text('smc1-fl-card', hd('4 · Back-end') + li('Dice → mount → connect → mold') + li('Final test → <b>reels or trays</b>'));
        }, wait: 3800 },
      { line: flAt('# 5. Board and product (EMS)', '- An EMS company solders the chip onto a board', '- The board goes into the customer’s camera'),
        say: 'An <b>EMS</b> company (electronics manufacturing services) solders the chip onto a circuit board with other parts. The board goes into the camera.',
        run: function (a) {
          a.rm('smc1-fl-s3', 'smc-on'); a.add('smc1-fl-s4', 'smc-on'); a.hide('smc1-fl-pkg'); a.show('smc1-fl-brd');
          tone(a, 'smc1-fl-card', 'gray');
          a.text('smc1-fl-card', hd('5 · Board (EMS)') + li('Chip + memory + parts on one board') + li('Board → <b>camera</b>'));
        }, wait: 4000 },
      { line: flAt('# Key terms', '- die, wafer, front-end, back-end, probe, package, EMS'),
        say: 'Key terms: <b>wafer</b> and <b>die</b>, <b>front-end</b> (fab) and <b>back-end</b> (packaging), <b>probe</b>, <b>package</b> and <b>EMS</b>.',
        run: function (a) {
          a.rm('smc1-fl-s4', 'smc-on');
          a.text('smc1-fl-card', hd('Key terms') + SEMI.chips([['Wafer', 'green'], ['Die', 'green'], ['Front-end', 'green'], ['Probe', 'amber'], ['Back-end', 'purple'], ['Package', 'purple'], ['EMS', 'gray']]));
          a.show('smc1-fl-moral');
        }, wait: 3800 }
    ]
  });

  /* ======================= 3. Yield Rules Cost ======================= */
  var yrL = [
    '# Yield Rules Cost',
    'Hoshi Foundry charges $10,000 per 300 mm wafer (example)',
    '',
    '# Step 1 · Dies per wafer',
    '- KL-7 die: 10 × 10 mm = 100 mm²',
    '- DPW ≈ π·r²/S − π·d/√(2·S)',
    '- = 706.9 − 66.6 → 640 gross dies',
    '',
    '# Step 2 · Yield',
    '- Defect density D0 = 0.1 per cm²',
    '- Poisson model: Y = e^(−D0·A) = e^(−0.1) = 90.5%',
    '- 640 × 90.5% → 579 good dies',
    '',
    '# Step 3 · Cost per good die',
    '- $10,000 ÷ 579 = $17.27',
    '- If D0 rises to 0.5: 388 good dies → $25.77',
    '',
    '# Big dies hurt twice',
    '- 400 mm² die: 143 gross, 67.0% yield → 95 good',
    '- $10,000 ÷ 95 = $105.26 per good die',
    '- 4× the area, about 6× the cost'
  ];
  var yrAt = SEMI.finder(yrL, 'semi-yield-cost');
  /* the worked example, computed here and checked: d = wafer diameter (mm), s = die area (mm²), d0 per cm² */
  var WPRICE = 10000, DIAM = 300;
  var dpwParts = function (s) { return [Math.PI * Math.pow(DIAM / 2, 2) / s, Math.PI * DIAM / Math.sqrt(2 * s)]; };
  var dpw = function (s) { var p = dpwParts(s); return Math.floor(p[0] - p[1]); };
  var yieldOf = function (s, d0) { return Math.exp(-d0 * s / 100); };
  var good = function (s, d0) { return Math.floor(dpw(s) * yieldOf(s, d0)); };
  var cpd = function (s, d0) { return Math.round(WPRICE / good(s, d0) * 100) / 100; };
  var P100 = dpwParts(100);
  var Y_A = yieldOf(100, 0.1), Y_C = yieldOf(400, 0.1);
  var CASES = [[100, 0.1], [100, 0.5], [400, 0.1]].map(function (c) { return { s: c[0], d0: c[1], gross: dpw(c[0]), good: good(c[0], c[1]), cost: cpd(c[0], c[1]) }; });
  if (P100[0].toFixed(1) !== '706.9' || P100[1].toFixed(1) !== '66.6' || CASES[0].gross !== 640 || (Y_A * 100).toFixed(1) !== '90.5' ||
      CASES[0].good !== 579 || CASES[0].cost !== 17.27 || CASES[1].good !== 388 || CASES[1].cost !== 25.77 ||
      CASES[2].gross !== 143 || (Y_C * 100).toFixed(1) !== '67.0' || CASES[2].good !== 95 || CASES[2].cost !== 105.26 ||
      Math.round(CASES[2].cost / CASES[0].cost) !== 6) throw new Error('semi-yield-cost: data drifted');
  var YW = SEMI.wafer(250, 25, { seed: 5, dots: 9, clip: 'smc1-yr-clip' });
  var CMAX = CASES[2].cost;
  var CLAB = ['100 mm² · D0 0.1', '100 mm² · D0 0.5', '400 mm² · D0 0.1'];
  S.push({
    level: 'core', id: 'semi-yield-cost', title: 'Yield Rules Cost', pillar: 'Economics', file: 'yield-cost.md',
    tag: 'Cost per chip = wafer price ÷ <b>good dies</b>. Dies per wafer and <b>yield</b> decide the denominator.',
    code: yrL.join('\n'),
    html:
      I('smc1-yr-waf', 30, 40, YW.svg, { w: 250, h: 250, cls: 'smc-wf hidden' }) +
      I('smc1-yr-wl', 30, 300, '', { w: 250, cls: 'smc-cap smc-center hidden' }) +
      I('smc1-yr-calc', 310, 24, hd('KL-7 on one 300 mm wafer') +
        field('Wafer price (example)', usd(WPRICE)) +
        field('Die size', '10 × 10 mm = 100 mm²', 'smc1-yr-f1') +
        field('Gross dies (706.9 − 66.6)', CASES[0].gross, 'smc1-yr-f2') +
        field('Yield at D0 = 0.1 / cm²', (Y_A * 100).toFixed(1) + '%', 'smc1-yr-f3') +
        field('Good dies', CASES[0].good, 'smc1-yr-f4') +
        field('Cost per good die', usd(CASES[0].cost, 2), 'smc1-yr-f5'),
        { w: 470, cls: 'card blue hidden' }) +
      I('smc1-yr-cmp', 310, 262, hd('Cost per good die') +
        CASES.map(function (c, k) { return '<div class="hidden" id="smc1-yr-c' + k + '">' + SEMI.bar('smc1-yr-b' + k, CLAB[k], ['green', 'amber', 'red'][k], 140) + '</div>'; }).join(''),
        { w: 470, cls: 'card gray hidden' }) +
      moral('smc1-yr-moral', 'Fewer defects and smaller dies make cheaper chips'),
    steps: [
      { line: yrAt('# Yield Rules Cost', 'Hoshi Foundry charges $10,000 per 300 mm wafer (example)'),
        say: 'Hoshi Foundry charges Kitsune about <b>$10,000</b> per processed 300 mm wafer (an example price). What does one chip cost?',
        run: function (a) { a.show('smc1-yr-waf smc1-yr-calc'); }, wait: 3400 },
      { line: yrAt('# Step 1 · Dies per wafer', '- KL-7 die: 10 × 10 mm = 100 mm²'),
        say: 'The KL-7 die is <b>10 × 10 mm</b>, so its area S is 100 mm². The fab prints a grid of them across the wafer.',
        run: function (a) { a.add('smc1-yr-waf', 'smc-w-done'); a.show('smc1-yr-f1'); }, wait: 3600 },
      { line: yrAt('- DPW ≈ π·r²/S − π·d/√(2·S)', '- = 706.9 − 66.6 → 640 gross dies'),
        say: 'Wafer area ÷ die area gives 706.9, but square dies do not fit at the round edge. The second term removes that <b>edge loss</b>: <b>640</b> gross dies.',
        run: function (a) {
          a.add('smc1-yr-waf', 'smc-w-edge'); a.show('smc1-yr-f2 smc1-yr-wl');
          a.text('smc1-yr-wl', 'Grey: partial dies lost at the edge');
        }, wait: 4400 },
      { line: yrAt('# Step 2 · Yield', '- Defect density D0 = 0.1 per cm²'),
        say: 'Tiny <b>defects</b> land at random: particles, scratches, pattern faults. Hoshi’s defect density D0 is <b>0.1 per cm²</b>.',
        run: function (a) { a.add('smc1-yr-waf', 'smc-w-def'); a.text('smc1-yr-wl', 'Red dots: random killer defects'); }, wait: 3800 },
      { line: yrAt('- Poisson model: Y = e^(−D0·A) = e^(−0.1) = 90.5%'),
        say: 'A die survives only if <b>no</b> defect lands on it. With area A = 1 cm², the simple Poisson model gives Y = e^(−0.1) = <b>90.5%</b>.',
        run: function (a) { a.add('smc1-yr-waf', 'smc-w-probe'); a.show('smc1-yr-f3'); a.text('smc1-yr-wl', 'A die with a defect fails'); }, wait: 4200 },
      { line: yrAt('- 640 × 90.5% → 579 good dies', '# Step 3 · Cost per good die', '- $10,000 ÷ 579 = $17.27'),
        say: '640 × 90.5% leaves <b>579</b> good dies. The wafer cost is shared only by good dies: $10,000 ÷ 579 = <b>$17.27</b> each.',
        run: function (a) { a.show('smc1-yr-f4 smc1-yr-f5'); a.flash('smc1-yr-f5'); }, wait: 4200 },
      { line: yrAt('- If D0 rises to 0.5: 388 good dies → $25.77'),
        say: 'If the process is dirtier, D0 = 0.5, only <b>388</b> dies are good and each costs <b>$25.77</b>. Same wafer, 49% more per chip.',
        run: function (a) {
          a.show('smc1-yr-cmp smc1-yr-c0 smc1-yr-c1');
          [0, 1].forEach(function (k) { a.css('smc1-yr-b' + k + '-f', 'width', SEMI.pct(CASES[k].cost, CMAX)); a.text('smc1-yr-b' + k + '-v', usd(CASES[k].cost, 2)); });
        }, wait: 4200 },
      { line: yrAt('# Big dies hurt twice', '- 400 mm² die: 143 gross, 67.0% yield → 95 good', '- $10,000 ÷ 95 = $105.26 per good die', '- 4× the area, about 6× the cost'),
        say: 'A 400 mm² die hurts twice: only <b>143</b> fit, and each catches more defects, so yield falls to 67%. 95 good dies cost <b>$105.26</b> each: about 6× for 4× the area.',
        run: function (a) {
          a.show('smc1-yr-c2'); a.css('smc1-yr-b2-f', 'width', '100%'); a.text('smc1-yr-b2-v', usd(CASES[2].cost, 2));
        }, wait: 4800 },
      { say: 'Fewer defects and <b>smaller dies</b> make cheaper chips. That is why fabs fight for every point of yield.',
        run: function (a) { a.show('smc1-yr-moral'); }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'semi-business-models': {
      facts: [
        ['Fabless', 'Designs and sells chips; buys wafers from a foundry'],
        ['Foundry', 'Makes wafers to other companies’ designs; the pure-play model sells no chips of its own'],
        ['OSAT', 'Outsourced semiconductor assembly and test: dicing, packaging, final test'],
        ['IDM', 'Integrated device manufacturer: designs and makes its own chips'],
        ['EDA / IP', 'Design software, and licensed circuit blocks such as processor cores or interfaces']
      ],
      pitfalls: [
        'Calling every chip company a “manufacturer”: a fabless firm makes nothing physical.',
        'Thinking IDMs are old-fashioned: memory, power and analog chips depend on process know-how kept in-house.',
        'Forgetting that a foundry customer still carries the inventory risk of the chips it orders.'
      ],
      uses: [
        'Reading a chip company’s annual report: gross margin, capex and wafer purchases depend on its model.',
        'Mapping suppliers for a buyer of chips: who could be hit by a fab outage?',
        'Scoping IT work: a fab needs MES and equipment integration; a fabless firm needs design and supply-chain systems.'
      ],
      interview: [
        { q: 'Why can a fabless company have a higher gross margin than a foundry?', a: 'It sells design value and owns no fab, so its cost of goods is mostly purchased wafers and packaging. The foundry carries the huge fixed cost of the fab in its cost of goods.' },
        { q: 'When would a company stay an IDM?', a: 'When the process itself is the advantage, such as memory, power or analog chips, or when it needs tight control of quality and supply.' }
      ]
    },
    'semi-flow': {
      facts: [
        ['Wafer', 'A thin disc of very pure silicon; 300 mm for most new fabs, 200 mm for many mature ones'],
        ['Die', 'One copy of the chip on the wafer'],
        ['Front-end', 'Wafer fabrication: making transistors and wiring'],
        ['Back-end', 'Dicing, packaging and final test'],
        ['Probe test', 'Electrical test of each die on the wafer, before it is cut'],
        ['EMS', 'Electronics manufacturing services: building boards and products for brand owners']
      ],
      pitfalls: [
        'Using “front-end” in the web-development sense in a fab meeting: there it means wafer fabrication.',
        'Assuming a design is done at tape-out: the first silicon often needs fixes and a new mask set.',
        'Ignoring packaging: modern chips can fail or gain speed in the package as much as on the die.'
      ],
      uses: [
        'Estimating lead time for a new chip order: fab, test and packaging time add up to months.',
        'Tracing a field failure back through package lot, wafer lot and fab steps.',
        'Explaining to a car maker why a chip ordered today may not arrive for months.'
      ],
      interview: [
        { q: 'What is the difference between wafer test and final test?', a: 'Wafer (probe) test checks each die before cutting, so bad dies are not packaged. Final test checks the packaged part, because packaging can damage or change it.' },
        { q: 'What does an EMS company do in the chain?', a: 'It assembles boards and products for brand owners: it buys or receives chips and other parts, solders them onto boards and tests the result.' }
      ]
    },
    'semi-yield-cost': {
      facts: [
        ['Gross dies per wafer', 'Approx. π·r²/S − π·d/√(2·S); d = wafer diameter, S = die area'],
        ['Defect density (D0)', 'Killer defects per cm²; a key measure of a process’s maturity'],
        ['Poisson yield', 'Y = e^(−D0·A); simple and pessimistic for large dies'],
        ['Other models', 'Murphy and negative binomial models assume defects cluster, giving higher yield for big dies'],
        ['Cost per good die', 'Wafer cost ÷ good dies; add test and packaging for the cost per chip']
      ],
      pitfalls: [
        'Dividing wafer cost by gross dies instead of good dies.',
        'Mixing mm² and cm² in e^(−D0·A): D0 is usually per cm².',
        'Treating yield as fixed: it climbs as a new process matures, and the cost per chip falls with it.'
      ],
      uses: [
        'Quoting a price for a new chip and choosing its die size.',
        'Deciding to split a big design into chiplets.',
        'Showing management what one point of yield is worth in money.'
      ],
      interview: [
        { q: 'Why does doubling the die area more than double the cost per good die?', a: 'Fewer dies fit on the wafer (with more edge loss), and each die is more likely to catch a defect, so yield falls too. Both effects multiply.' },
        { q: 'A wafer costs $10,000 and gives 579 good dies. What is the cost per good die?', a: '$10,000 ÷ 579 ≈ $17.27, before test and packaging.' }
      ]
    }
  });
})();
