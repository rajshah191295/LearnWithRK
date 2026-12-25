/* History of Computing & AI track: Intermediate lessons (level 'mid'):
 * logic in switches (relay → tube → transistor → chip), the stored program and its cycle, Moore's law.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by fixed keys (notes() below).
 * Every step paints its full end state, so a jump or deep link lands on the same picture as playback.
 * Every number on stage is computed from the fixed data at the top of each lesson and checked (throws on drift).
 * Every class and id starts with hcx (shared CSS in core.css, extras in intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hcx-moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var words = function (s) { return s.split(/\s+/).filter(Boolean); };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, shown) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (shown.trim()) a.show(words(shown));
  };
  var wires = function (a, all, shown) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, shown, c) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var plain = { marker: 'none' };

  var S = [];

  /* ======================= 4. Logic in Switches: Relays to Transistors ======================= */
  var sN = notes('switches-logic', [
    ['t', '# 1937: Claude Shannon’s insight'],
    ['s1', '- True/false logic can be built from on/off switches'],
    ['s2', '- Two switches in series = AND; in parallel = OR'],
    ['b0', ''],
    ['h1', '# The switch got faster and smaller'],
    ['e1', '- Relay: a magnet moves metal contacts (Harvard Mark I, 1944)'],
    ['e2', '- Vacuum tube: no moving parts, but hot and fragile (ENIAC, 1945)'],
    ['e3', '- Transistor: Bell Labs, 1947, solid and tiny'],
    ['e4', '- Integrated circuit: many transistors on one chip (1958–59)'],
    ['b1', ''],
    ['h2', '# Gates build arithmetic'],
    ['g1', '- XOR gives the sum digit, AND gives the carry: a half adder'],
    ['g2', '- 1 + 1 = 10 in binary; chain adders for bigger numbers'],
    ['b2', ''],
    ['h3', '# Takeaway'],
    ['k1', '- Same logic, better switch: faster, cheaper, smaller each time']
  ]);
  var AND = function (x, y) { return x & y; }, OR = function (x, y) { return x | y; }, XOR = function (x, y) { return x ^ y; };
  var G_IN = [[0, 0], [0, 1], [1, 0], [1, 1]];
  var G_AND = G_IN.map(function (p) { return AND(p[0], p[1]); }), G_OR = G_IN.map(function (p) { return OR(p[0], p[1]); });
  var G_HA = G_IN.map(function (p) { return [AND(p[0], p[1]), XOR(p[0], p[1])]; });   /* [carry, sum] */
  G_IN.forEach(function (p, k) { if (G_HA[k][0] * 2 + G_HA[k][1] !== p[0] + p[1]) throw new Error('switches-logic: half adder wrong'); });
  if (G_AND.join('') !== '0001' || G_OR.join('') !== '0111') throw new Error('switches-logic: data drifted');
  var G_ERA = [['Relay', '1930s–40s', 'a magnet pulls metal contacts', 'gray'], ['Vacuum tube', '1940s–50s', 'ENIAC: about 18,000 tubes', 'amber'],
    ['Transistor', '1947', 'solid, small, cool', 'blue'], ['Chip (IC)', '1958–59', 'many transistors at once', 'green']];
  var G_LOG = [Math.log(18000) / Math.LN10, 10];          /* ENIAC tubes vs a chip with billions (~10^10) of transistors */
  if (G_LOG[0] < 4.2 || G_LOG[0] > 4.3) throw new Error('switches-logic: scale drifted');
  /* a knife switch: two contacts and a lever (open = lifted) */
  var sw = function (id, x, y, name) {
    return I(id, x, y, '<i class="hcx-ct hcx-ct0"></i><i class="hcx-ct hcx-ct1"></i><i class="hcx-lever"></i><b>' + name + '</b>', { w: 60, h: 44, cls: 'hcx-sw hidden' });
  };
  var lamp = function (id, x, y) { return I(id, x, y, '', { w: 44, h: 44, cls: 'hcx-lamp hidden' }); };
  var bat = function (id, x, y) { return I(id, x, y, '<b>+ −</b><small>battery</small>', { w: 70, h: 50, cls: 'hcx-box amber hcx-c hidden' }); };
  var G_SW = ['M 100 81 L 146 81', 'M 194 81 L 236 81', 'M 284 81 L 320 81', 'M 342 103 L 342 150 L 65 150 L 65 106'];
  var G_PW = ['M 490 81 L 520 81 L 520 50 L 556 50', 'M 520 81 L 520 116 L 556 116', 'M 604 50 L 640 50 L 640 81 L 680 81', 'M 604 116 L 640 116 L 640 81',
    'M 702 103 L 702 166 L 455 166 L 455 106'];
  var G_HW = ['M 110 85 L 180 85 L 180 75 L 290 75', 'M 180 85 L 180 185 L 290 185', 'M 110 195 L 220 195 L 220 95 L 290 95', 'M 220 195 L 220 205 L 290 205',
    'M 400 85 L 530 85', 'M 400 195 L 530 195'];
  var GSW = ids('hcx-d-sw', G_SW.length), GPW = ids('hcx-d-pw', G_PW.length), GHW = ids('hcx-d-hw', G_HW.length);
  var G_SER = 'hcx-d-st0 hcx-d-b0 hcx-d-sa hcx-d-sb hcx-d-l0';
  var G_PAR = 'hcx-d-st1 hcx-d-b1 hcx-d-pa hcx-d-pb hcx-d-l1';
  var G_HAD = 'hcx-d-ha hcx-d-hb hcx-d-xor hcx-d-and hcx-d-sum hcx-d-car';
  var G_ALL = words(G_SER + ' ' + G_PAR + ' ' + G_HAD).concat(['hcx-d-tt', 'hcx-d-sh', 'hcx-d-sc0', 'hcx-d-sc1', 'hcx-d-sct', 'hcx-d-htt', 'hcx-d-one',
    'hcx-d-chain', 'hcx-d-moral'], ids('hcx-d-era', 4));
  var G_WIRES = GSW.concat(GPW, GHW);
  /* switch states: [A, B] for series and parallel; rows filled in the truth table */
  var gState = function (a, ser, par, andN, orN) {
    [['hcx-d-sa', ser[0]], ['hcx-d-sb', ser[1]], ['hcx-d-pa', par[0]], ['hcx-d-pb', par[1]]].forEach(function (p) {
      if (p[1]) a.add(p[0], 'hcx-closed'); else a.rm(p[0], 'hcx-closed');
    });
    var litS = AND(ser[0], ser[1]), litP = OR(par[0], par[1]);
    if (litS) a.add('hcx-d-l0', 'hcx-lit'); else a.rm('hcx-d-l0', 'hcx-lit');
    if (litP) a.add('hcx-d-l1', 'hcx-lit'); else a.rm('hcx-d-l1', 'hcx-lit');
    mark(a, GSW, litS ? GSW.join(' ') : '', 'hcx-amber');
    /* parallel: the live branch(es) and the shared wires glow */
    var pOn = [];
    if (litP) pOn.push('hcx-d-pw4');
    if (par[0]) pOn.push('hcx-d-pw0', 'hcx-d-pw2');
    if (par[1]) pOn.push('hcx-d-pw1', 'hcx-d-pw3');
    mark(a, GPW, pOn.join(' '), 'hcx-amber');
    G_IN.forEach(function (p, k) {
      a.text('hcx-d-and' + k, k < andN ? String(G_AND[k]) : '?');
      a.text('hcx-d-or' + k, k < orN ? String(G_OR[k]) : '?');
    });
  };
  var gRows = function (andN) { return G_IN.map(function (p, k) { return 'hcx-d-r' + k; }).slice(0, andN).join(' '); };
  var gPaint = function (a, shown, w, ser, par, andN, orN, hot) {
    paint(a, G_ALL, shown);
    wires(a, G_WIRES, w);
    gState(a, ser, par, andN, orN);
    mark(a, ids('hcx-d-r', 4), hot || '', 'hcx-on');
  };
  var G_SERW = GSW.join(' '), G_PARW = GPW.join(' '), G_HAW = GHW.join(' ');
  S.push({
    level: 'mid', id: 'switches-logic', title: 'Logic in Switches: Relays to Transistors', pillar: 'Hardware', file: 'switches.md',
    tag: 'Every computer is built from <b>switches</b> wired into logic; history is the story of a better switch.',
    code: sN.code,
    html:
      svg(G_SW.map(function (d, k) { return wire('hcx-d-sw' + k, d, plain); }).join('') +
        G_PW.map(function (d, k) { return wire('hcx-d-pw' + k, d, plain); }).join('') +
        G_HW.map(function (d, k) { return wire('hcx-d-hw' + k, d, k >= 4 ? {} : plain); }).join('')) +
      I('hcx-d-st0', 20, 8, 'Series: lamp on only if A AND B', { w: 360, cls: 'hcx-cap hcx-c hidden' }) +
      I('hcx-d-st1', 410, 8, 'Parallel: lamp on if A OR B', { w: 370, cls: 'hcx-cap hcx-c hidden' }) +
      bat('hcx-d-b0', 30, 56) + sw('hcx-d-sa', 140, 65, 'A') + sw('hcx-d-sb', 230, 65, 'B') + lamp('hcx-d-l0', 320, 59) +
      bat('hcx-d-b1', 420, 56) + sw('hcx-d-pa', 550, 34, 'A') + sw('hcx-d-pb', 550, 100, 'B') + lamp('hcx-d-l1', 680, 59) +
      I('hcx-d-tt', 20, 190, '<div class="hd">Truth table</div><div class="hcx-row"><span>A · B</span><b>AND · OR</b></div>' + G_IN.map(function (p, k) {
        return '<div class="hcx-row" id="hcx-d-r' + k + '"><span>' + p[0] + ' · ' + p[1] + '</span><b><i id="hcx-d-and' + k + '">?</i> · <i id="hcx-d-or' + k + '">?</i></b></div>';
      }).join(''), { w: 360, cls: 'hcx-box blue hidden' }) +
      I('hcx-d-sh', 410, 190, '<div class="hd">Claude Shannon, 1937</div><small>his master’s thesis showed that relay circuits can carry out Boolean algebra, so circuits could be designed with maths instead of trial and error</small>', { w: 370, cls: 'hcx-box purple hidden' }) +
      G_ERA.map(function (e, k) {
        return I('hcx-d-era' + k, 20 + k * 192, 30, '<div class="hd">' + e[0] + '</div><b>' + e[1] + '</b><small>' + e[2] + '</small>', { w: 176, cls: 'hcx-box ' + e[3] + ' hidden' });
      }).join('') +
      I('hcx-d-sct', 20, 196, 'How many switches? (bar length = number of digits)', { w: 760, cls: 'hcx-cap hidden' }) +
      I('hcx-d-sc0', 20, 226, '<i class="hcx-hbar amber" style="width:' + Math.round(G_LOG[0] / 10 * 560) + 'px"></i><span class="hcx-lbl">ENIAC (1945): about 18,000 tubes, a whole room</span>', { w: 760, cls: 'hcx-bars hidden' }) +
      I('hcx-d-sc1', 20, 290, '<i class="hcx-hbar green" style="width:560px"></i><span class="hcx-lbl">One phone chip today: billions of transistors</span>', { w: 760, cls: 'hcx-bars hidden' }) +
      I('hcx-d-ha', 40, 60, '<b>A = 1</b>', { w: 70, h: 50, cls: 'hcx-box blue hcx-c hidden' }) +
      I('hcx-d-hb', 40, 170, '<b>B = 1</b>', { w: 70, h: 50, cls: 'hcx-box blue hcx-c hidden' }) +
      I('hcx-d-xor', 290, 60, '<b>XOR</b><small>one or the other</small>', { w: 110, h: 50, cls: 'hcx-box purple hcx-c hidden' }) +
      I('hcx-d-and', 290, 170, '<b>AND</b><small>both</small>', { w: 110, h: 50, cls: 'hcx-box purple hcx-c hidden' }) +
      I('hcx-d-sum', 530, 60, f('<b>Sum = {0}</b>', G_HA[3][1]), { w: 110, h: 50, cls: 'hcx-box green hcx-c hidden' }) +
      I('hcx-d-car', 530, 170, f('<b>Carry = {0}</b>', G_HA[3][0]), { w: 110, h: 50, cls: 'hcx-box red hcx-c hidden' }) +
      I('hcx-d-one', 290, 250, f('1 + 1 = <b>{0}{1}</b> in binary', G_HA[3][0], G_HA[3][1]), { w: 350, cls: 'hcx-tag green hidden' }) +
      I('hcx-d-htt', 660, 40, '<div class="hd">Half adder</div><div class="hcx-row"><span>A B</span><b>C S</b></div>' + G_IN.map(function (p, k) {
        return '<div class="hcx-row"><span>' + p[0] + ' ' + p[1] + '</span><b>' + G_HA[k][0] + ' ' + G_HA[k][1] + '</b></div>';
      }).join(''), { w: 126, cls: 'hcx-box green hidden' }) +
      I('hcx-d-chain', 290, 300, 'Chain adders, passing each carry on: that is how a chip adds 64-bit numbers', { w: 490, cls: 'hcx-tag amber hidden' }) +
      moral('hcx-d-moral', 'Same logic, better switch: faster, cheaper, smaller each time'),
    steps: [
      { line: sN.at('t', 's1', 's2'), say: 'In <b>1937</b> Claude Shannon showed that true/false logic can be built from on/off switches. Two switches in a row, both open: no current flows, the lamp stays off.', run: function (a) {
        gPaint(a, G_SER + ' hcx-d-tt hcx-d-sh', G_SERW, [0, 0], [0, 0], 1, 0, 'hcx-d-r0');
      }, wait: 4200 },
      { line: sN.at('s2'), say: 'Close A only, or B only: the path is still broken, so the lamp stays off. AND is 0.', run: function (a) {
        gPaint(a, G_SER + ' hcx-d-tt hcx-d-sh', G_SERW, [1, 0], [0, 0], 3, 0, 'hcx-d-r2');
      }, wait: 3600 },
      { line: sN.at('s2'), say: 'Close both: current flows and the lamp lights. Switches in <b>series</b> compute AND: 1 only when both inputs are 1.', run: function (a) {
        gPaint(a, G_SER + ' hcx-d-tt hcx-d-sh', G_SERW, [1, 1], [0, 0], 4, 0, 'hcx-d-r3');
        a.flash('hcx-d-l0');
      }, wait: 3800 },
      { line: sN.at('s2'), say: 'Side by side, in <b>parallel</b>, either switch is enough: that is OR. With AND, OR and NOT you can build any logic at all.', run: function (a) {
        gPaint(a, G_SER + ' ' + G_PAR + ' hcx-d-tt', G_SERW + ' ' + G_PARW, [1, 1], [1, 0], 4, 4, 'hcx-d-r2');
        a.flash('hcx-d-l1');
      }, wait: 4200 },
      { line: sN.at('h1', 'e1', 'e2'), say: 'The logic never changed; the switch did. <b>Relays</b> click with moving metal. <b>Vacuum tubes</b> switch thousands of times faster, but run hot and burn out.', run: function (a) {
        gPaint(a, 'hcx-d-era0 hcx-d-era1', '', [0, 0], [0, 0], 0, 0);
      }, wait: 4000 },
      { line: sN.at('e3', 'e4'), say: 'In <b>1947</b> Bell Labs made the transistor: a solid switch with no glass and no heat-up. In 1958–59 Kilby and Noyce put many on one <b>chip</b>.', run: function (a) {
        gPaint(a, 'hcx-d-era0 hcx-d-era1 hcx-d-era2 hcx-d-era3', '', [0, 0], [0, 0], 0, 0);
        a.flash('hcx-d-era2 hcx-d-era3');
      }, wait: 4000 },
      { line: sN.at('e2', 'e4'), say: 'The scale is hard to picture, so count digits. ENIAC filled a room with about 18,000 tubes. One phone chip now holds <b>billions</b> of transistors.', run: function (a) {
        gPaint(a, 'hcx-d-era0 hcx-d-era1 hcx-d-era2 hcx-d-era3 hcx-d-sct hcx-d-sc0 hcx-d-sc1', '', [0, 0], [0, 0], 0, 0);
      }, wait: 4200 },
      { line: sN.at('h2', 'g1'), say: 'Gates do arithmetic. Feed A = 1 and B = 1 into a <b>XOR</b> gate and an <b>AND</b> gate: XOR gives the sum digit 0, AND gives the carry 1.', run: function (a) {
        gPaint(a, G_HAD + ' hcx-d-one', G_HAW, [0, 0], [0, 0], 0, 0);
        mark(a, GHW, G_HAW, 'hcx-amber');
      }, wait: 4200 },
      { line: sN.at('g1', 'g2'), say: 'That pair is a <b>half adder</b>. Chain adders and pass each carry along, the same carry as on Pascal’s wheels, and a chip adds 64-bit numbers.', run: function (a) {
        gPaint(a, G_HAD + ' hcx-d-one hcx-d-htt hcx-d-chain', G_HAW, [0, 0], [0, 0], 0, 0);
        mark(a, GHW, G_HAW, 'hcx-amber');
      }, wait: 4200 },
      { line: sN.at('h3', 'k1'), say: 'Shannon’s logic is the same in a relay, a tube or a transistor. Each new switch made computers <b>faster, cheaper and smaller</b>.', run: function (a) {
        gPaint(a, G_HAD + ' hcx-d-one hcx-d-htt hcx-d-chain hcx-d-moral', G_HAW, [0, 0], [0, 0], 0, 0);
        mark(a, GHW, G_HAW, 'hcx-amber');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Stored Programs and the Fetch–Execute Cycle ======================= */
  var pN = notes('stored-program', [
    ['t', '# ENIAC (1945): fast, but set up by hand'],
    ['a1', '- A new problem meant days of moving cables and switches'],
    ['b0', ''],
    ['h1', '# The stored-program idea'],
    ['s1', '- Keep the program in memory, next to the data'],
    ['s2', '- Set out in the 1945 EDVAC report (von Neumann’s draft)'],
    ['s3', '- First run: the Manchester Baby, June 1948'],
    ['b1', ''],
    ['h2', '# The cycle, again and again'],
    ['c1', '- Fetch: read the instruction the program counter points to'],
    ['c2', '- Decode: work out what it means'],
    ['c3', '- Execute: do it, and move the counter on'],
    ['b2', ''],
    ['h3', '# A program is data'],
    ['d1', '- Change a program by writing memory, not by rewiring'],
    ['d2', '- Programs can make programs: compilers, operating systems'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['k1', '- Software became something you load, not something you wire']
  ]);
  var P_MEM = ['LOAD 7', 'ADD 8', 'STORE 9', 'HALT', 0, 0, 0, 20, 22, 0];
  var pRun = function (mem0) {
    var mem = mem0.slice(), pc = 0, acc = 0, out = [{ pc: 0, ir: '—', acc: 0, mem: mem.slice(), at: -1 }];
    for (var g = 0; g < 20; g++) {
      var ir = mem[pc], op = String(ir).split(' ')[0], arg = +String(ir).split(' ')[1];
      if (op === 'HALT') { out.push({ pc: pc, ir: ir, acc: acc, mem: mem.slice(), at: pc, halt: true }); break; }
      if (op === 'LOAD') acc = mem[arg];
      else if (op === 'ADD') acc += mem[arg];
      else if (op === 'SUB') acc -= mem[arg];
      else if (op === 'STORE') mem[arg] = acc;
      else throw new Error('stored-program: bad op ' + op);
      pc += 1;
      out.push({ pc: pc, ir: ir, acc: acc, mem: mem.slice(), at: arg });
    }
    return out;
  };
  var P_RUN = pRun(P_MEM);
  var P_MEM2 = P_MEM.slice(); P_MEM2[1] = 'SUB 8';
  var P_RUN2 = pRun(P_MEM2);
  var P_END = P_RUN[P_RUN.length - 1], P_END2 = P_RUN2[P_RUN2.length - 1];
  if (P_RUN.length !== 5 || P_END.mem[9] !== 42 || P_END2.mem[9] !== -2 || !P_END.halt) throw new Error('stored-program: data drifted');
  var P_ROW = ids('hcx-e-m', 10);
  var P_ALL = ['hcx-e-plug', 'hcx-e-pc', 'hcx-e-mem', 'hcx-e-cpu', 'hcx-e-cy0', 'hcx-e-cy1', 'hcx-e-cy2', 'hcx-e-res', 'hcx-e-load', 'hcx-e-res2',
    'hcx-e-made', 'hcx-e-hist', 'hcx-e-moral'];
  var P_PLUG = ['M 25 15 C 60 90 120 20 175 81', 'M 75 48 C 120 140 250 40 275 114', 'M 125 114 C 200 20 300 140 375 15', 'M 225 15 C 260 80 330 90 375 81'];
  var pMem = function (a, snap, edited) {
    snap.mem.forEach(function (v, k) { a.text('hcx-e-v' + k, String(v)); });
    mark(a, P_ROW, edited ? 'hcx-e-m1' : '', 'hcx-new');
  };
  var pPaint = function (a, shown, snap, phase, hot) {
    paint(a, P_ALL, shown);
    pMem(a, snap, shown.indexOf('hcx-e-load') >= 0);
    a.text('hcx-e-rpc', String(snap.pc)); a.text('hcx-e-rir', String(snap.ir)); a.text('hcx-e-racc', String(snap.acc));
    mark(a, ['hcx-e-cy0', 'hcx-e-cy1', 'hcx-e-cy2'], phase >= 0 ? 'hcx-e-cy' + phase : '', 'hcx-on');
    mark(a, P_ROW, hot || '', 'hcx-on');
  };
  var P_MEMS = 'hcx-e-mem hcx-e-cpu hcx-e-cy0 hcx-e-cy1 hcx-e-cy2';
  S.push({
    level: 'mid', id: 'stored-program', title: 'Stored Programs and the Fetch–Execute Cycle', pillar: 'Architecture', file: 'stored-program.md',
    tag: 'Putting the <b>program in memory</b>, next to the data, turned a calculator into a general computer.',
    code: pN.code,
    html:
      I('hcx-e-plug', 300, 30, '<div class="hd">Plugboard</div><svg class="hcx-plugsvg" viewBox="0 0 400 130" aria-hidden="true">' +
        range(32).map(function (k) { return '<circle cx="' + (25 + (k % 8) * 50) + '" cy="' + (15 + Math.floor(k / 8) * 33) + '" r="6"/>'; }).join('') +
        P_PLUG.map(function (d, k) { return '<path class="hcx-cable hcx-cb' + k + '" d="' + d + '"/>'; }).join('') + '</svg>', { w: 420, cls: 'hcx-box gray hidden' }) +
      I('hcx-e-pc', 300, 220, '<div class="hd">ENIAC, 1945</div><small>very fast for its day, but each new problem meant rewiring cables and setting switches by hand, which could take days</small>', { w: 420, cls: 'hcx-box amber hidden' }) +
      I('hcx-e-mem', 20, 14, '<div class="hd">Memory</div>' + P_MEM.map(function (v, k) {
        return '<div class="hcx-row ' + (k < 4 ? 'purple' : 'blue') + '" id="hcx-e-m' + k + '"><span>' + k + '</span><b id="hcx-e-v' + k + '">' + v + '</b></div>';
      }).join('') + '<small>purple = program · blue = data</small>', { w: 220, cls: 'hcx-box gray hidden' }) +
      I('hcx-e-cpu', 300, 14, '<div class="hd">Processor</div>' +
        '<div class="hcx-row"><span>program counter</span><b id="hcx-e-rpc">0</b></div>' +
        '<div class="hcx-row"><span>instruction</span><b id="hcx-e-rir">—</b></div>' +
        '<div class="hcx-row"><span>accumulator</span><b id="hcx-e-racc">0</b></div>', { w: 260, cls: 'hcx-box red hidden' }) +
      I('hcx-e-cy0', 300, 160, 'Fetch', { w: 80, cls: 'hcx-tag blue hidden' }) +
      I('hcx-e-cy1', 390, 160, 'Decode', { w: 80, cls: 'hcx-tag purple hidden' }) +
      I('hcx-e-cy2', 480, 160, 'Execute', { w: 80, cls: 'hcx-tag green hidden' }) +
      I('hcx-e-hist', 580, 14, '<div class="hd">Where it came from</div><small>1945: EDVAC report<br>1948: Manchester Baby runs the first stored program<br>1949: EDSAC in Cambridge does regular work</small>', { w: 200, cls: 'hcx-box purple hidden' }) +
      I('hcx-e-res', 300, 210, f('20 + 22 = <b>{0}</b>, stored at address 9', P_END.mem[9]), { w: 260, cls: 'hcx-tag green hidden' }) +
      I('hcx-e-load', 300, 260, 'A loader writes <b>SUB 8</b> into cell 1', { w: 260, cls: 'hcx-tag amber hidden' }) +
      I('hcx-e-res2', 300, 306, f('Run again: 20 − 22 = <b>{0}</b>. No cable moved.', P_END2.mem[9]), { w: 260, cls: 'hcx-tag blue hidden' }) +
      I('hcx-e-made', 580, 210, '<div class="hd">Programs that handle programs</div><small>loaders · assemblers · compilers (1950s) · operating systems · app stores and updates</small>', { w: 200, cls: 'hcx-box green hidden' }) +
      moral('hcx-e-moral', 'Software became something you load, not something you wire'),
    steps: [
      { line: pN.at('t', 'a1'), say: '<b>ENIAC</b> (1945) was electronic and fast, but it was programmed with cables and switches. A new problem could mean days of rewiring.', run: function (a) {
        pPaint(a, 'hcx-e-plug hcx-e-pc', P_RUN[0], -1);
      }, wait: 4000 },
      { line: pN.at('h1', 's1', 's2', 's3'), say: 'The fix: keep the <b>program in memory</b> as numbers, right next to the data. The 1945 EDVAC report set it out; the Manchester Baby first ran it in June 1948.', run: function (a) {
        pPaint(a, P_MEMS + ' hcx-e-hist', P_RUN[0], -1);
      }, wait: 4400 },
      { line: pN.at('h2', 'c1', 'c2'), say: 'The processor repeats one cycle. <b>Fetch</b>: read the cell the program counter points to (0). <b>Decode</b>: “LOAD 7” means copy cell 7 into the accumulator.', run: function (a) {
        pPaint(a, P_MEMS + ' hcx-e-hist', { pc: 0, ir: P_MEM[0], acc: 0, mem: P_MEM }, 1, 'hcx-e-m0');
        a.send('hcx-e-m0', 'hcx-e-cpu', 'LOAD 7');
      }, wait: 4200 },
      { line: pN.at('c3'), say: f('<b>Execute</b>: the accumulator now holds {0}, and the counter moves on to 1.', P_RUN[1].acc), run: function (a) {
        pPaint(a, P_MEMS + ' hcx-e-hist', P_RUN[1], 2, 'hcx-e-m7');
      }, wait: 3600 },
      { line: pN.at('c1', 'c2', 'c3'), say: f('Next cycle: fetch “ADD 8”, add cell 8. The accumulator is <b>{0}</b>.', P_RUN[2].acc), run: function (a) {
        pPaint(a, P_MEMS + ' hcx-e-hist', P_RUN[2], 2, 'hcx-e-m1 hcx-e-m8');
      }, wait: 3600 },
      { line: pN.at('c3'), say: f('“STORE 9” writes the accumulator back into memory: cell 9 is now {0}.', P_RUN[3].mem[9]), run: function (a) {
        pPaint(a, P_MEMS + ' hcx-e-hist', P_RUN[3], 2, 'hcx-e-m2 hcx-e-m9');
      }, wait: 3600 },
      { line: pN.at('c1'), say: '“HALT”: the cycle stops. Four instructions, each fetched from the same memory that holds the numbers.', run: function (a) {
        pPaint(a, P_MEMS + ' hcx-e-hist hcx-e-res', P_END, 0, 'hcx-e-m3');
      }, wait: 3600 },
      { line: pN.at('h3', 'd1'), say: 'Because the program is just data, another program can <b>rewrite</b> it. Put SUB 8 in cell 1, run again, and the answer changes. Nobody touched a cable.', run: function (a) {
        pPaint(a, P_MEMS + ' hcx-e-res hcx-e-load hcx-e-res2', P_END2, 0, 'hcx-e-m9');
      }, wait: 4400 },
      { line: pN.at('d2'), say: 'Programs that read and write programs came next: loaders, assemblers, then <b>compilers</b> in the 1950s, and later operating systems and app updates.', run: function (a) {
        pPaint(a, P_MEMS + ' hcx-e-res hcx-e-load hcx-e-res2 hcx-e-made', P_END2, -1, '');
      }, wait: 4200 },
      { line: pN.at('h4', 'k1'), say: 'This is why one phone can be a camera, a map and a bank: the hardware stays, and the <b>software is loaded</b>.', run: function (a) {
        pPaint(a, P_MEMS + ' hcx-e-res hcx-e-load hcx-e-res2 hcx-e-made hcx-e-moral', P_END2, -1, '');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Chips, Moore's Law and a Japanese Calculator ======================= */
  var mN = notes('moores-law', [
    ['t', '# 1971: the Intel 4004'],
    ['a1', '- One of the first microprocessors: a whole CPU on one chip'],
    ['a2', '- Ordered by Busicom, a Japanese calculator maker'],
    ['a3', '- Masatoshi Shima of Busicom helped design it'],
    ['a4', '- About 2,300 transistors'],
    ['b0', ''],
    ['h1', '# Moore’s law'],
    ['m1', '- 1965: Gordon Moore saw chip parts doubling each year'],
    ['m2', '- 1975: he revised it to about every two years'],
    ['m3', '- An observation about industry, not a law of nature'],
    ['b1', ''],
    ['h2', '# Doubling adds up'],
    ['d1', '- 2,300 doubled 25 times ≈ 77 billion (50 years)'],
    ['d2', '- Real chips in the 2020s: tens of billions'],
    ['b2', ''],
    ['h3', '# The heat wall'],
    ['w1', '- Mid-2000s: clock speeds stopped rising (about 3–4 GHz)'],
    ['w2', '- So chips added more cores instead'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['k1', '- Steady doubling made yesterday’s impossible cheap']
  ]);
  var M_T0 = 2300, M_Y0 = 1971, M_YEARS = [1971, 1981, 1991, 2001, 2011, 2021];
  var M_V = M_YEARS.map(function (y) { return M_T0 * Math.pow(2, (y - M_Y0) / 2); });
  if (M_V[5] !== 77175193600 || M_V[1] !== 73600 || M_V[2] !== 2355200) throw new Error('moores-law: data drifted');
  /* log chart: x 1971..2021 -> 104..509 ; y log10 3..11 -> 370..170 */
  var mx = function (y) { return 104 + (y - 1971) * 8.1; };
  var my = function (v) { return 370 - (Math.log(v) / Math.LN10 - 3) * 25; };
  var M_LBL = ['about 2,300', '73,600', '2.4 million', '75 million', '2.4 billion', '77 billion'];
  var M_LV = [2300, 73600, 2.4e6, 75e6, 2.4e9, 77e9];      /* the values the labels show */
  M_V.forEach(function (v, k) { if (Math.abs(M_LV[k] - v) / v > 0.05) throw new Error('moores-law: label ' + k + ' drifted'); });
  var M_DOUBLE = [1, 2, 4, 8, 16, 32];
  var M_PT = ids('hcx-f-p', 6), M_PL = ids('hcx-f-q', 6), M_DB = ids('hcx-f-d', 6);
  var M_GRID = [3, 5, 7, 9, 11], M_GL = ['1 thousand', '100 thousand', '10 million', '1 billion', '100 billion'];
  var M_CHART = ['hcx-f-frame', 'hcx-f-ct'].concat(ids('hcx-f-g', 5), ids('hcx-f-x', 6));
  var M_ALL = ['hcx-f-bus', 'hcx-f-4004', 'hcx-f-shima', 'hcx-f-band', 'hcx-f-clk', 'hcx-f-cf', 'hcx-f-cores', 'hcx-f-dt', 'hcx-f-moral'].concat(M_CHART, M_PT, M_PL, M_DB);
  var M_CLK = 'M 594 378 L 660 336 L 716 284 L 778 284';
  var mPaint = function (a, shown, nPts, w) {
    var s = shown;
    if (nPts > 0) s += ' ' + M_CHART.join(' ') + ' ' + M_PT.slice(0, nPts).join(' ') + ' ' + M_PL.slice(0, nPts).join(' ');
    paint(a, M_ALL, s);
    wires(a, ['hcx-f-line', 'hcx-f-cw'], w || '');
  };
  S.push({
    level: 'mid', id: 'moores-law', title: 'Chips, Moore’s Law and a Japanese Calculator', pillar: 'Scale', file: 'moore.md',
    tag: 'A chip ordered for a <b>Japanese calculator</b> started fifty years of doubling.',
    code: mN.code,
    html:
      svg(wire('hcx-f-line', 'M ' + mx(1971) + ' ' + my(M_V[0]).toFixed(1) + ' L ' + mx(2021) + ' ' + my(M_V[5]).toFixed(1), { cls: 'dashed hcx-blue', marker: 'none' }) +
        wire('hcx-f-cw', M_CLK, { cls: 'hcx-thick hcx-red', marker: 'none' })) +
      I('hcx-f-bus', 20, 14, '<div class="hd">Busicom, Japan (1969)</div><small>wanted a set of custom chips for a new printing calculator</small>', { w: 240, cls: 'hcx-box amber hidden' }) +
      I('hcx-f-4004', 280, 14, '<div class="hd">Intel 4004 (1971)</div><small>a 4-bit CPU on one chip instead of many: one general part, set by its program</small>', { w: 240, cls: 'hcx-box blue hidden' }) +
      I('hcx-f-shima', 20, 110, 'Design: Federico Faggin, Masatoshi Shima, Ted Hoff, Stan Mazor', { w: 500, cls: 'hcx-tag gray hidden' }) +
      I('hcx-f-frame', 104, 170, '', { w: 410, h: 200, cls: 'hcx-frame hidden' }) +
      I('hcx-f-ct', 104, 150, 'Transistors per chip (log scale: each line is ×100)', { w: 440, cls: 'hcx-cap hidden' }) +
      M_GRID.map(function (g, k) {
        return I('hcx-f-g' + k, 104, Math.round(370 - (g - 3) * 25), '<span class="hcx-gl">' + M_GL[k] + '</span>', { w: 410, cls: 'hcx-grid hidden' });
      }).join('') +
      M_YEARS.map(function (y, k) { return I('hcx-f-x' + k, mx(y) - 20, 374, String(y), { w: 40, cls: 'hcx-lab hidden' }); }).join('') +
      M_V.map(function (v, k) {
        return I('hcx-f-p' + k, Math.round(mx(M_YEARS[k]) - 7), Math.round(my(v) - 7), '', { cls: 'hcx-dot ' + (k === 0 ? 'amber' : 'blue') + ' hidden' }) +
          (k === 0 ? I('hcx-f-q' + k, Math.round(mx(M_YEARS[k]) + 12), Math.round(my(v) - 22), M_LBL[k], { w: 100, cls: 'hcx-num hidden' }) :
            I('hcx-f-q' + k, Math.round(mx(M_YEARS[k]) - 104), Math.round(my(v) - 28), M_LBL[k], { w: 100, cls: 'hcx-num hcx-r hidden' }));
      }).join('') +
      I('hcx-f-band', mx(2016), my(1e11), '<span>real chips</span>', { w: 70, h: Math.round(my(1e10) - my(1e11)), cls: 'hcx-band hidden' }) +
      I('hcx-f-dt', 570, 150, 'Doubling every two years', { w: 210, cls: 'hcx-cap hcx-c hidden' }) +
      M_DOUBLE.map(function (d, k) {
        return I('hcx-f-d' + k, 576 + k * 34, 370 - d * 6, '<span>×' + d + '</span>', { w: 26, h: d * 6, cls: 'hcx-vbar blue hcx-db hidden' });
      }).join('') +
      I('hcx-f-cf', 590, 260, '<span class="hcx-cl0">1971</span><span class="hcx-cl1">2005</span><span class="hcx-cl2">now</span>', { w: 190, h: 124, cls: 'hcx-frame hcx-cfr hidden' }) +
      I('hcx-f-clk', 570, 150, '<div class="hd">Clock speed</div><small>4004: 740 kHz → mid-2000s: about 3–4 GHz, then flat (heat)</small>', { w: 210, cls: 'hcx-box red hidden' }) +
      I('hcx-f-cores', 20, 14, '<div class="hd">So: more cores, not faster ones</div><div class="hcx-cores">' + [1, 2, 4, 8].map(function (n) {
        return '<span class="hcx-chip">' + range(n).map(function () { return '<i></i>'; }).join('') + '<b>' + n + '</b></span>';
      }).join('') + '</div>', { w: 500, cls: 'hcx-box green hidden' }) +
      moral('hcx-f-moral', 'Steady doubling made yesterday’s impossible cheap'),
    steps: [
      { line: mN.at('t', 'a1', 'a2'), say: 'In 1969 <b>Busicom</b>, a Japanese calculator maker, asked Intel for custom chips. Intel proposed one general chip run by a program instead: the <b>4004</b>, sold from 1971.', run: function (a) {
        mPaint(a, 'hcx-f-bus hcx-f-4004', 0);
      }, wait: 4400 },
      { line: mN.at('a3', 'a4'), say: 'Busicom engineer <b>Masatoshi Shima</b> worked on the design with Intel’s team. The chip had about <b>2,300</b> transistors.', run: function (a) {
        mPaint(a, 'hcx-f-bus hcx-f-4004 hcx-f-shima', 1);
      }, wait: 3800 },
      { line: mN.at('h1', 'm1', 'm2'), say: 'Gordon Moore had noticed that chip parts kept <b>doubling</b>; in 1975 he settled on about every two years. Six doublings already make ×32.', run: function (a) {
        mPaint(a, 'hcx-f-bus hcx-f-4004 hcx-f-shima hcx-f-dt ' + M_DB.join(' '), 1);
      }, wait: 4200 },
      { line: mN.at('d1'), say: f('On a log scale steady doubling is a straight line. 1981: {0}. 1991: {1}.', M_LBL[1], M_LBL[2]), run: function (a) {
        mPaint(a, 'hcx-f-bus hcx-f-4004 hcx-f-shima hcx-f-dt ' + M_DB.join(' '), 3, 'hcx-f-line');
      }, wait: 4000 },
      { line: mN.at('d1'), say: f('Keep going to 2021: 25 doublings turn 2,300 into about <b>{0}</b>.', M_LBL[5]), run: function (a) {
        mPaint(a, 'hcx-f-bus hcx-f-4004 hcx-f-shima hcx-f-dt ' + M_DB.join(' '), 6, 'hcx-f-line');
        a.flash('hcx-f-p5');
      }, wait: 4000 },
      { line: mN.at('d2', 'm3'), say: 'Real chips of the 2020s hold <b>tens of billions</b>, close to the line. Moore’s law was an industry target, kept alive by huge effort, not a law of nature.', run: function (a) {
        mPaint(a, 'hcx-f-bus hcx-f-4004 hcx-f-shima hcx-f-band hcx-f-dt ' + M_DB.join(' '), 6, 'hcx-f-line');
      }, wait: 4400 },
      { line: mN.at('h3', 'w1'), say: 'One thing stopped: <b>clock speed</b>. In the mid-2000s faster clocks made chips too hot, and speeds flattened at about 3–4 GHz.', run: function (a) {
        mPaint(a, 'hcx-f-bus hcx-f-4004 hcx-f-shima hcx-f-band hcx-f-clk hcx-f-cf', 6, 'hcx-f-line hcx-f-cw');
      }, wait: 4200 },
      { line: mN.at('w2'), say: 'Chip makers spent the extra transistors on <b>more cores</b>. Software then had to split work into parallel parts to go faster.', run: function (a) {
        mPaint(a, 'hcx-f-cores hcx-f-band hcx-f-clk hcx-f-cf', 6, 'hcx-f-line hcx-f-cw');
      }, wait: 4000 },
      { line: mN.at('h4', 'k1'), say: 'Fifty years of doubling turned a calculator chip into phones, cloud servers and the GPUs that train AI.', run: function (a) {
        mPaint(a, 'hcx-f-cores hcx-f-band hcx-f-clk hcx-f-cf hcx-f-moral', 6, 'hcx-f-line hcx-f-cw');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'switches-logic': {
      facts: [['Boolean algebra', 'Logic with true/false values and AND, OR, NOT; George Boole, 1854'],
        ['Shannon (1937)', 'Master’s thesis linking switching circuits and Boolean algebra'],
        ['Transistor (1947)', 'Bardeen, Brattain and Shockley at Bell Labs; Nobel Prize in Physics 1956'],
        ['Integrated circuit', 'Jack Kilby (Texas Instruments, 1958) and Robert Noyce (Fairchild, 1959)'],
        ['Half adder', 'XOR for the sum bit, AND for the carry bit']],
      pitfalls: ['Thinking computers need decimal hardware: binary won because a switch has two reliable states.',
        'Forgetting NOT: AND and OR alone cannot build every function; NAND alone can.'],
      uses: ['Every CPU instruction is built from gates like these; chip designers write them in languages such as Verilog.',
        'Relay and switch logic still runs factory control (ladder logic in PLCs).'],
      interview: [{ q: 'Why are NAND gates called universal?', a: 'Any Boolean function can be built from NAND gates alone: NOT is NAND with both inputs tied, and AND/OR follow from it.' }]
    },
    'stored-program': {
      facts: [['Stored-program computer', 'Instructions and data share the same memory'],
        ['von Neumann architecture', 'Processor + memory + input/output, with one path between processor and memory'],
        ['Manchester Baby', 'Ran the first stored program on 21 June 1948'],
        ['Fetch–decode–execute', 'The basic cycle every processor repeats']],
      pitfalls: ['Crediting the idea to one person: Eckert, Mauchly, Turing and others worked on it too; the EDVAC draft carried von Neumann’s name.',
        'Thinking ENIAC was a stored-program machine from the start: it was set up by wiring (it was later modified).'],
      uses: ['The “von Neumann bottleneck” (memory slower than the processor) explains caches and why AI chips put memory close to compute.',
        'Code is data: it is how compilers, JIT engines and malware all work.'],
      interview: [{ q: 'What does the program counter do?', a: 'It holds the address of the next instruction. Fetch reads that address; normally it then moves on by one, and jumps change it to branch or loop.' }]
    },
    'moores-law': {
      facts: [['Moore’s law', 'Transistors per chip double about every two years (Moore, 1965; revised 1975)'],
        ['Intel 4004 (1971)', 'An early single-chip CPU, about 2,300 transistors, made for Busicom’s calculator'],
        ['Dennard scaling', 'Smaller transistors used to use less power each; this broke down in the mid-2000s'],
        ['Multicore', 'Several processor cores on one chip; the answer to the heat wall']],
      pitfalls: ['Reading Moore’s law as speed doubling: it is about transistor count; clock speed stopped rising long ago.',
        'Assuming it holds forever: the pace has slowed, and cost per transistor no longer falls as it did.'],
      uses: ['Planning: compute that is costly today often becomes cheap within a few years, which shapes product roadmaps.',
        'Japan’s chip push today (for example new advanced fabs) aims to rebuild a place in this race.'],
      interview: [{ q: 'Why did clock speeds stop rising while transistor counts kept growing?', a: 'Power and heat. Once transistors stopped getting more efficient as they shrank, a faster clock meant a chip too hot to cool, so the extra transistors went into more cores and caches.' }]
    }
  });
})();
