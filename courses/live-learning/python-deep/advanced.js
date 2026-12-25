/* Python Deep Dive track: Advanced lessons (level 'adv'): asyncio, profiling, protocols and generics.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state through one draw(a, k) per lesson, so jumping lands on the same
 * picture as playback. Every class and id starts with tpythondeep- (shared pieces in core.css).
 * All timings are fictional example numbers; people and companies are fictional. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpythondeep-';
  var TONES = 'gray blue green red amber purple';
  var kit = function (pre) {
    var all = [];
    var full = function (s) { return s.split(' ').filter(Boolean).map(function (x) { return P + pre + x; }).join(' '); };
    return {
      id: function (s) { return P + pre + s; },
      box: function (id, x, y, html, o) {
        o = o || {}; all.push(P + pre + id);
        return I(P + pre + id, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (id, d) { all.push(P + pre + id); return wire(P + pre + id, d, { cls: 'drawn hidden' }); },
      paint: function (a, shown) {
        var on = full(shown).split(' ').filter(Boolean);
        var off = all.filter(function (x) { return on.indexOf(x) < 0; });
        if (off.length) a.hide(off.join(' '));
        if (on.length) a.show(on.join(' '));
      },
      tone: function (a, s, t) { a.rm(full(s), TONES); if (t) a.add(full(s), t); },
      cls: function (a, s, c, on) { if (on) a.add(full(s), c); else a.rm(full(s), c); }
    };
  };
  var steps = function (draw, list) {
    return list.map(function (s, k) {
      return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { draw(a, k); } };
    });
  };
  var S = [];

  /* ======================= 7. asyncio ======================= */
  (function () {
    var L = kit('as-');
    var SHOPS = ['osaka', 'kobe', 'nara'], DUR = [1.0, 1.5, 0.5], CPU = 2.0;
    var SEQ = DUR.reduce(function (s, d) { return s + d; }, 0), PAR = Math.max.apply(null, DUR);
    var START = [0, DUR[0], DUR[0] + DUR[1]];
    if (SEQ !== 3.0 || PAR !== 1.5 || START.join() !== '0,1,2.5') throw new Error('py-asyncio: data');
    var X0 = 130, PX = 160, LY = [40, 84, 128];
    var X = function (t) { return X0 + t * PX; };
    var html = svg(L.wire('tot', 'M ' + X(SEQ) + ' 30 L ' + X(SEQ) + ' 216') + L.wire('tot2', 'M ' + X(PAR) + ' 30 L ' + X(PAR) + ' 216')) +
      SHOPS.map(function (s, i) { return L.box('n' + i, 20, LY[i] + 6, 'fetch("' + s + '")', { cls: 'label' }); }).join('') +
      SHOPS.map(function (s, i) { return L.box('b' + i, X(0), LY[i], DUR[i].toFixed(1) + ' s', { w: DUR[i] * PX, cls: 'tpythondeep-blk blue' }); }).join('') +
      L.box('ncpu', 20, 178, 'crunch()', { cls: 'label' }) +
      L.box('cpu', X(0), 172, 'CPU 2.0 s', { w: CPU * PX, cls: 'tpythondeep-blk red' }) +
      L.box('ax', X0, 222, [0, 1, 2, 3].map(function (t) { return '<span style="left:' + t * PX + 'px">' + t + ' s</span>'; }).join(''), { w: 3 * PX, h: 20, cls: 'tpythondeep-axis' }) +
      L.box('tl', X(SEQ) + 6, 30, 'total 3.0 s', { cls: 'label' }) +
      L.box('tl2', X(PAR) + 6, 30, 'total 1.5 s', { cls: 'label' }) +
      L.box('loop', 624, 14, '<div class="hd">event loop · one thread</div>' +
        '<div class="tpythondeep-k">running</div><div class="tpythondeep-small"><b id="' + L.id('lr') + '">–</b></div>' +
        '<div class="tpythondeep-k" style="margin-top:6px">waiting</div><div class="tpythondeep-small"><b id="' + L.id('lw') + '">–</b></div>', { w: 156, cls: 'card purple tpythondeep-card' }) +
      L.box('nt', 20, 270, '–', { w: 760, cls: 'tpythondeep-note blue' }) +
      L.box('moral', 0, 395, '<span>await gives the loop a chance to run others: great for waiting, useless for crunching</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: 'Calling an <code>async def</code> function returns a <b>coroutine</b>; nothing runs until it is awaited or scheduled.',
      1: 'One by one: osaka takes 1.0 s while the program just waits.',
      2: 'Sequential awaits add up: 1.0 + 1.5 + 0.5 = <b>3.0 s</b>.',
      3: '<code>asyncio.gather</code> starts all three, so the total is the slowest one: <b>1.5 s</b>, half the time.',
      4: 'At each <code>await</code> a task hands control back; the loop resumes whichever task is ready. No threads needed.',
      5: 'This is <b>concurrency</b> (overlapping waits), not parallel CPU work. It shines for network, disk and database calls.',
      6: 'A CPU-heavy call inside async code never awaits, so the loop is stuck for 2.0 s and every fetch finishes late.',
      7: '<code>run_in_executor</code> with a <b>ProcessPoolExecutor</b> moves the crunch to another process. The fetches finish on time again.',
      8: 'In Python 3.11+, <code>asyncio.TaskGroup</code> and <code>asyncio.timeout()</code> make groups of tasks and deadlines safer.'
    };
    var draw = function (a, k) {
      var on = 'n0 n1 n2 ax loop nt';
      if (k >= 1) on += ' b0';
      if (k >= 2) on += ' b1 b2';
      if (k === 2) on += ' tot tl';
      if (k >= 3 && k !== 6) on += ' tot2 tl2';
      if (k >= 6) on += ' ncpu cpu';
      if (k >= 8) on += ' moral';
      L.paint(a, on);
      var seq = k <= 2;
      SHOPS.forEach(function (s, i) {
        var st = seq ? START[i] : 0;
        var w = k === 6 ? CPU : DUR[i];
        a.move(L.id('b' + i), X(st), LY[i]);
        a.css(L.id('b' + i), 'width', (w * PX) + 'px');
        a.text(L.id('b' + i), k === 6 ? 'done at 2.0 s' : DUR[i].toFixed(1) + ' s');
        L.tone(a, 'b' + i, k === 6 ? 'amber' : 'blue');
      });
      L.tone(a, 'cpu', k >= 7 ? 'purple' : 'red');
      a.text(L.id('cpu'), k >= 7 ? 'other process · 2.0 s' : 'blocks the loop · 2.0 s');
      a.text(L.id('ncpu'), k >= 7 ? 'process pool' : 'crunch()');
      a.text(L.id('lr'), k === 6 ? 'crunch' : k >= 3 ? 'whoever is ready' : k >= 1 ? 'one fetch' : '–');
      a.text(L.id('lw'), k === 6 ? '3 fetches' : k >= 3 ? 'all 3 sleeps' : k >= 1 ? 'nothing else' : '–');
      L.cls(a, 'loop', 'glow', k === 4 || k === 6);
      a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 6 ? 'red' : k === 3 || k === 7 ? 'green' : k === 2 ? 'amber' : 'blue');
    };
    S.push({
      level: 'adv', id: 'py-asyncio', title: 'asyncio: Waiting Without Blocking', pillar: 'Async', file: 'stock.py',
      tag: 'With <b>asyncio</b> one thread juggles many waiting tasks: each <b>await</b> hands control back to the <b>event loop</b>. Overlapping waits turns 3.0 s into 1.5 s; CPU work still needs another process.',
      code: [
        'import asyncio',
        '',
        'async def fetch(shop: str, secs: float):',
        '    await asyncio.sleep(secs)  # network',
        '    return f"{shop}: ok"',
        '',
        'async def one_by_one():',
        '    for shop, s in [("osaka", 1.0),',
        '                    ("kobe", 1.5),',
        '                    ("nara", 0.5)]:',
        '        print(await fetch(shop, s))',
        '    # total 3.0 s',
        '',
        'async def together():',
        '    rs = await asyncio.gather(',
        '        fetch("osaka", 1.0),',
        '        fetch("kobe", 1.5),',
        '        fetch("nara", 0.5))',
        '    print(rs)        # total 1.5 s',
        '',
        'def crunch(n: int) -> int:   # CPU-bound',
        '    return sum(i * i for i in range(n))',
        '',
        'async def bad():',
        '    crunch(50_000_000)   # blocks the loop',
        '',
        'async def good(pool):',
        '    loop = asyncio.get_running_loop()',
        '    return await loop.run_in_executor(',
        '        pool, crunch, 50_000_000)',
        '',
        'asyncio.run(together())'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[2, 3, 4], '<b>async def</b> makes a coroutine function. <b>await asyncio.sleep()</b> stands in for a network call: time passes, but the CPU has nothing to do.', 3800],
        [[6, 7, 10], 'Awaiting the shops <b>one by one</b>: the second request does not even start until the first is finished.', 3400],
        [[7, 8, 9, 10, 11], 'So the times add up to <b>3.0 s</b>, most of it spent waiting on the network.', 3400],
        [[13, 14, 15, 16, 17, 18], '<b>asyncio.gather()</b> starts all three before waiting. The waits overlap, and the total is the slowest call: <b>1.5 s</b>.', 3800],
        [[3, 14], 'How? Each <b>await</b> pauses that task and hands control to the <b>event loop</b>, which resumes whichever task is ready. One thread does it all.', 4000],
        [[3], 'This is <b>concurrency</b>: overlapping waits. It does not make Python compute faster, so it fits I/O-bound work like HTTP, databases and files.', 3800],
        [[20, 21, 23, 24], 'Danger: a <b>CPU-bound</b> function never awaits. While crunch() runs for 2.0 s the loop is frozen, so even the fast fetches finish late.', 4000],
        [[26, 27, 28, 29], 'Move CPU work out of the loop: <b>run_in_executor</b> with a ProcessPoolExecutor runs it in another process, and the fetches finish on time.', 4000],
        [[31], '<b>asyncio.run()</b> starts the loop. Await for waiting, gather for overlap, a process pool for crunching.', 3600]
      ])
    });
  })();

  /* ======================= 8. Profile before you optimise ======================= */
  (function () {
    var L = kit('pf-');
    var ROWS = [['report', 1, 12.40], ['dedupe_slow', 1, 11.60], ['load_csv', 1, 0.52], ['format_rows', 1, 0.26]];
    var OTHER = 0.02, FAST = 0.01, N = 20000;
    var TOTAL = ROWS[0][2];
    var AFTER = Math.round((TOTAL - ROWS[1][2] + FAST) * 100) / 100;
    var CMP_LIST = N * (N - 1) / 2;
    var SAVE_FMT = Math.round(ROWS[3][2] * 0.9 * 1000) / 1000;
    if (Math.abs(ROWS[1][2] + ROWS[2][2] + ROWS[3][2] + OTHER - TOTAL) > 1e-9 || AFTER !== 0.81 || CMP_LIST !== 199990000 ||
      Math.round(100 * ROWS[1][2] / TOTAL) !== 94 || Math.round(TOTAL / AFTER) !== 15 || SAVE_FMT !== 0.234 || Math.round(100 * ROWS[2][2] / TOTAL) !== 4) throw new Error('py-profiling: data');
    var html =
      L.box('hd', 20, 14, '<span>function</span><span>cumtime</span>', { w: 470, h: 26, cls: 'tpythondeep-row gray tpythondeep-k' }) +
      ROWS.map(function (r, i) {
        return L.box('r' + i, 20, 46 + i * 42, '<div class="tpythondeep-bars" style="flex:1"><b id="' + L.id('r' + i + 'n') + '">' + r[0] + '()</b><span class="tpythondeep-track"><i id="' + L.id('r' + i + 'b') + '"></i></span><em id="' + L.id('r' + i + 'v') + '">' + r[2].toFixed(2) + ' s</em></div>', { w: 470, h: 34, cls: 'tpythondeep-row ' + (i === 0 ? 'blue' : 'gray') });
      }).join('') +
      L.box('g', 510, 14, '<div class="hd">The team’s guess</div><div class="tpythondeep-small">“CSV parsing must be slow.” load_csv() is only <b>4%</b>.</div>', { w: 270, cls: 'card amber tpythondeep-card' }) +
      L.box('ls', 20, 230, '<div class="hd">x in list · scans</div><div class="tpythondeep-small">checks items one by one; with 20,000 unique ids:</div><div class="field"><i>comparisons</i><b>199,990,000</b></div>', { w: 370, cls: 'card red tpythondeep-card' }) +
      L.box('st', 410, 230, '<div class="hd">x in set · hash lookup</div><div class="tpythondeep-small">jumps straight to one bucket, on average:</div><div class="field"><i>lookups</i><b>20,000</b></div>', { w: 370, cls: 'card green tpythondeep-card' }) +
      L.box('nt', 510, 120, '–', { w: 270, cls: 'tpythondeep-note blue' }) +
      L.box('moral', 0, 395, '<span>Measure, fix the biggest line, measure again</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: 'report() takes <b>12.40 s</b>. Before changing anything, find out where the time goes.',
      1: '<code>cProfile</code> records every call; <code>pstats</code> sorts them by cumulative time.',
      2: '<b>dedupe_slow()</b> is 11.60 of 12.40 s: <b>94%</b>. That is the only line worth attacking first.',
      3: 'Each <code>x not in seen</code> on a list compares x with every item so far. The work grows with n².',
      4: 'A set hashes x and checks one place, so each lookup costs about the same however big the set is.',
      5: 'Re-measure: 12.40 → <b>0.81 s</b>, about 15× faster, with the same output.',
      6: 'Making format_rows() 10× faster would save only <b>0.234 s</b>. Optimise what the profile shows.',
      7: 'Check small choices with <code>python -m timeit</code>, and test with realistic data sizes, not 10 rows.'
    };
    var draw = function (a, k) {
      var on = 'hd r0 nt';
      if (k >= 1) on += ' r1 r2 r3';
      if (k === 0 || k === 1) on += ' g';
      if (k === 3 || k === 4) on += ' ls';
      if (k === 4) on += ' st';
      if (k >= 8) on += ' moral';
      if (k >= 8) on = on.replace(' nt', '');
      L.paint(a, on);
      var fixed = k >= 5;
      ROWS.forEach(function (r, i) {
        var v = i === 0 && fixed ? AFTER : i === 1 && fixed ? FAST : r[2];
        var max = fixed ? AFTER : TOTAL;
        a.css(L.id('r' + i + 'b'), 'width', (k >= 1 || i === 0 ? Math.max(1, 100 * v / max) : 0) + '%');
        a.text(L.id('r' + i + 'v'), v.toFixed(2) + ' s');
      });
      a.text(L.id('r1n'), fixed ? 'dedupe_fast()' : 'dedupe_slow()');
      L.tone(a, 'r1', k === 2 || k === 3 ? 'red' : fixed ? 'green' : 'gray');
      L.tone(a, 'r3', k === 6 ? 'amber' : 'gray');
      L.tone(a, 'r2', k === 0 || k === 1 ? 'amber' : 'gray');
      L.cls(a, 'r1', 'glow', k === 2 || k === 5);
      L.cls(a, 'r3', 'glow', k === 6);
      if (NOTE[k]) a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 2 || k === 3 ? 'red' : k === 4 || k === 5 ? 'green' : k === 6 ? 'amber' : 'blue');
    };
    S.push({
      level: 'adv', id: 'py-profiling', title: 'Profile Before You Optimise', pillar: 'Performance', file: 'dedupe.py',
      tag: 'Guessing where code is slow is usually wrong. <b>cProfile</b> shows where the time really goes; here one <b>list</b> lookup turned a report quadratic, and a <b>set</b> fixed it.',
      code: [
        'import cProfile, pstats',
        '',
        'def dedupe_slow(ids):',
        '    seen = []            # list: scans',
        '    out = []',
        '    for x in ids:',
        '        if x not in seen:',
        '            seen.append(x)',
        '            out.append(x)',
        '    return out',
        '',
        'def dedupe_fast(ids):',
        '    seen = set()         # hash lookup',
        '    out = []',
        '    for x in ids:',
        '        if x not in seen:',
        '            seen.add(x)',
        '            out.append(x)',
        '    return out',
        '',
        '# same result, keeps order:',
        '# list(dict.fromkeys(ids))',
        '',
        'cProfile.run("report()", "prof.out")',
        'st = pstats.Stats("prof.out")',
        'st.sort_stats("cumulative").print_stats(5)'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[23], 'A nightly report takes <b>12.40 s</b> (example timings). The team is sure CSV parsing is the problem. Do not guess: measure.', 3600],
        [[23, 24, 25], 'Run it under <b>cProfile</b> and sort by <b>cumulative</b> time: the time spent in each function including what it calls.', 3600],
        [[2, 25], 'The answer is clear: <b>dedupe_slow()</b> uses 11.60 s, <b>94%</b> of the run. CSV parsing is only 4%.', 3600],
        [[3, 6], 'Why? <b>x not in seen</b> on a list compares x with each stored item. For 20,000 unique ids that is <b>199,990,000</b> comparisons: n × (n − 1) / 2.', 4200],
        [[12, 15], 'A <b>set</b> finds an item by its hash in about constant time. 20,000 ids means about 20,000 quick lookups.', 3600],
        [[11, 12, 13, 14, 15, 16, 17, 18, 23], 'Swap in dedupe_fast() and <b>measure again</b>: the report drops from 12.40 s to <b>0.81 s</b>, about 15× faster, same output.', 3800],
        [[25], 'Compare: making format_rows() ten times faster would save just <b>0.234 s</b>. The total can only shrink by the part you speed up.', 3800],
        [[20, 21], 'For small choices use <b>timeit</b>; for order-keeping dedupe, <b>dict.fromkeys</b> is a neat one-liner. Always test with realistic sizes.', 3600],
        [[0, 25], 'Profile, fix the top line, re-measure: the whole performance workflow.', 3400]
      ])
    });
  })();

  /* ======================= 9. Protocols and generics ======================= */
  (function () {
    var L = kit('pg-');
    var CLS = [['EmailNotifier', 'send(to, text) → bool', true], ['SmsNotifier', 'send(to, text) → bool', true], ['AuditLog', 'write(text) → None', false]];
    if (CLS.filter(function (c) { return c[2]; }).length !== 2) throw new Error('py-protocols-generics: data');
    var CY = [14, 92, 170];
    var html = svg(CY.map(function (y, i) { return L.wire('w' + i, 'M 232 ' + (y + 34) + ' L 330 ' + (60 + i * 14)); }).join('') +
      L.wire('g0', 'M 196 300 L 266 300') + L.wire('g1', 'M 494 300 L 560 300') + L.wire('g2', 'M 196 346 L 266 346') + L.wire('g3', 'M 494 346 L 560 346')) +
      CLS.map(function (c, i) {
        return L.box('c' + i, 20, CY[i], '<div class="hd">' + c[0] + '</div><div class="tpythondeep-k">' + c[1] + '</div>', { w: 210, cls: 'card gray tpythondeep-card' });
      }).join('') +
      CLS.map(function (c, i) { return L.box('k' + i, 250, CY[i] + 10, c[2] ? '✓ fits' : '✗ no send', { w: 70, cls: 'tpythondeep-ptr ' + (c[2] ? 'green' : 'red') }); }).join('') +
      L.box('pr', 334, 30, '<div class="hd">Notifier (Protocol)</div><div class="field"><i>needs</i><b>send(to, text) → bool</b></div>', { w: 250, cls: 'card purple tpythondeep-card' }) +
      L.box('fn', 604, 30, '<div class="hd">alert(n: Notifier)</div><div class="tpythondeep-small">accepts any object with the right send()</div>', { w: 176, cls: 'card blue tpythondeep-card' }) +
      L.box('nt', 334, 140, '–', { w: 446, cls: 'tpythondeep-note blue' }) +
      L.box('i0', 20, 284, '[3, 1, 4]', { w: 176, h: 34, cls: 'tpythondeep-row blue tpythondeep-flow' }) +
      L.box('f', 270, 284, '<div class="hd">first[T](items: list[T]) → T</div>', { w: 222, cls: 'card purple tpythondeep-card tpythondeep-flow' }) +
      L.box('o0', 564, 284, 'int', { w: 120, h: 34, cls: 'tpythondeep-row blue tpythondeep-flow' }) +
      L.box('i1', 20, 330, '["a", "b"]', { w: 176, h: 34, cls: 'tpythondeep-row green tpythondeep-flow' }) +
      L.box('o1', 564, 330, 'str', { w: 120, h: 34, cls: 'tpythondeep-row green tpythondeep-flow' }) +
      L.box('moral', 0, 395, '<span>Protocols type the shape you need; generics keep the type flowing through</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: 'A <b>Protocol</b> describes a shape: “has send(to, text) returning bool”. It is checked by tools, not at runtime.',
      1: 'EmailNotifier never mentions Notifier, yet it <b>fits</b>: the checker compares methods. This is static duck typing.',
      2: 'SmsNotifier fits too. Add a new channel without touching alert() or any base class.',
      3: 'alert() depends only on the shape, so tests can pass a tiny fake notifier.',
      4: 'mypy: <code>Argument 1 to "alert" has incompatible type "AuditLog"; expected "Notifier"</code>, with a note that send is missing.',
      5: 'An ABC needs explicit inheritance. A Protocol also fits classes from libraries you cannot change.',
      6: 'A <b>generic</b> function has a type parameter T. Pass a list[int] and the checker knows the result is int.',
      7: 'Same function, list[str] in, str out. Returning <b>Any</b> instead would silently switch checking off.'
    };
    var draw = function (a, k) {
      var on = 'pr nt';
      if (k >= 1) on += ' c0 w0 k0';
      if (k >= 2) on += ' c1 w1 k1';
      if (k >= 3) on += ' fn';
      if (k >= 4) on += ' c2 w2 k2';
      if (k >= 6) on += ' f i0 o0 g0 g1';
      if (k >= 7) on += ' i1 o1 g2 g3';
      if (k >= 8) on += ' moral';
      if (k >= 8) on = on.replace(' nt', '');
      L.paint(a, on);
      L.tone(a, 'c0', k >= 1 ? 'green' : 'gray'); L.tone(a, 'c1', k >= 2 ? 'green' : 'gray'); L.tone(a, 'c2', k >= 4 ? 'red' : 'gray');
      L.cls(a, 'c2', 'glow', k === 4); L.cls(a, 'pr', 'glow', k === 0); L.cls(a, 'fn', 'glow', k === 3);
      L.cls(a, 'f', 'glow', k === 6 || k === 7);
      if (NOTE[k]) a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 4 ? 'red' : k === 1 || k === 2 ? 'green' : k >= 6 ? 'purple' : 'blue');
    };
    S.push({
      level: 'adv', id: 'py-protocols-generics', title: 'Protocols and Generics', pillar: 'Typing', file: 'notify.py',
      tag: 'A <b>Protocol</b> types an object by the methods it has, not by its base class. <b>Generics</b> let one function keep the exact type of what passes through it.',
      code: [
        'from typing import Protocol',
        '',
        'class Notifier(Protocol):',
        '    def send(self, to: str,',
        '             text: str) -> bool: ...',
        '',
        'class EmailNotifier:      # no base class',
        '    def send(self, to: str,',
        '             text: str) -> bool:',
        '        return True',
        '',
        'class SmsNotifier:',
        '    def send(self, to: str,',
        '             text: str) -> bool:',
        '        return True',
        '',
        'class AuditLog:',
        '    def write(self, text: str) -> None: ...',
        '',
        'def alert(n: Notifier, to: str) -> bool:',
        '    return n.send(to, "stock low")',
        '',
        'alert(EmailNotifier(), "ops@example.com")',
        'alert(AuditLog(), "ops")   # mypy error',
        '',
        'def first[T](items: list[T]) -> T:  # 3.12+',
        '    return items[0]',
        '',
        'n = first([3, 1, 4])        # int',
        's = first(["a", "b"])       # str',
        '# before 3.12: T = TypeVar("T")'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0, 2, 3, 4], 'A <b>Protocol</b> lists the methods a type must have. Notifier means: “anything with send(to, text) that returns bool”.', 3600],
        [[6, 7, 8, 9], '<b>EmailNotifier</b> does not inherit from Notifier, but its send() matches, so the checker accepts it. This is <b>structural</b> typing.', 3800],
        [[11, 12, 13, 14], '<b>SmsNotifier</b> matches as well. New channels plug in without a shared base class.', 3400],
        [[19, 20, 22], '<b>alert()</b> asks only for the shape it uses. Any matching object works, including a tiny fake in a unit test.', 3600],
        [[16, 17, 23], '<b>AuditLog</b> has write(), not send(). The checker rejects the call before it can fail at runtime.', 3600],
        [[2], 'An <b>abstract base class</b> requires explicit inheritance (nominal typing). Protocols suit code you do not own, such as third-party classes.', 3800],
        [[25, 26, 28], 'Now <b>generics</b>. first[T] says: whatever element type goes in, the same type comes out. With [3, 1, 4], T is int.', 3800],
        [[29], 'With strings, T is str. One function, and the checker still knows exactly what you got back.', 3400],
        [[25, 30], 'The [T] syntax is new in Python 3.12; older code declares <b>T = TypeVar("T")</b>. Same idea, same checks.', 3600]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'py-asyncio': {
      facts: [['Coroutine', 'The object an async def call returns; it runs when awaited or wrapped in a task'],
        ['Event loop', 'Runs tasks on one thread and resumes each when what it awaits is ready'],
        ['gather / TaskGroup', 'Run several awaitables concurrently; TaskGroup (3.11+) cancels the rest if one fails'],
        ['run_in_executor / to_thread', 'Run blocking code in a thread or process pool without freezing the loop']],
      pitfalls: ['Calling blocking libraries (time.sleep, requests, heavy CPU) inside async code and freezing every task.',
        'Forgetting await, so a coroutine is created but never runs (Python warns "was never awaited").',
        'Starting thousands of requests at once and overloading a server; limit them with a Semaphore.'],
      uses: ['Web servers and API clients that wait on many network calls (FastAPI, aiohttp, httpx).',
        'Crawlers and integrations that call several partner APIs at the same time.',
        'Chat bots and websocket services holding many open connections.'],
      interview: [{ q: 'When does asyncio not help?', a: 'For CPU-bound work: a coroutine that computes never awaits, so the loop cannot switch and nothing runs in parallel. Use multiprocessing or a process pool for CPU work, and asyncio for many concurrent waits.' }]
    },
    'py-profiling': {
      facts: [['cProfile', 'Built-in deterministic profiler: counts calls and time per function'],
        ['tottime vs cumtime', 'tottime = time in the function itself; cumtime = including the functions it calls'],
        ['timeit', 'Runs a small snippet many times for a fair micro-benchmark'],
        ['Sampling profiler', 'Tools such as py-spy sample a running process with little overhead, useful in production']],
      pitfalls: ['Optimising the part you suspect instead of the part the profile shows.',
        'Benchmarking with tiny inputs, so quadratic code looks fine until real data arrives.',
        'Changing behaviour while optimising; keep tests green and compare outputs.'],
      uses: ['Finding why a batch job or report got slower as data grew.',
        'Choosing data structures: set or dict for membership, deque for queues.',
        'Proving the gain of a change with before and after numbers in the pull request.'],
      interview: [{ q: 'A function got 100× slower when the input grew 10×. What do you suspect?', a: 'Quadratic behaviour: work growing with n², like membership checks on a list inside a loop or repeated string concatenation. Profile to confirm, then use a set or dict, or build results once with join.' }]
    },
    'py-protocols-generics': {
      facts: [['Protocol', 'typing.Protocol: structural type, matched by methods and attributes, not inheritance'],
        ['@runtime_checkable', 'Allows isinstance() with a Protocol, checking only that the methods exist'],
        ['TypeVar / [T]', 'A type parameter; def f[T](x: T) -> T is the Python 3.12+ syntax'],
        ['Any', 'Switches type checking off for a value; prefer object or a TypeVar']],
      pitfalls: ['Using Any to silence errors, so bugs flow through unchecked.',
        'Expecting a Protocol to be enforced at runtime without @runtime_checkable (and even then only method names are checked).',
        'Writing the 3.12 [T] syntax in a project that still supports older Pythons.'],
      uses: ['Plug-in points (notifiers, storage backends, payment providers) that tests can replace with fakes.',
        'Typed helper libraries: caches, repositories and result wrappers that keep the element type.',
        'Typing third-party objects without changing their classes.'],
      interview: [{ q: 'Protocol or ABC: which would you choose for a plug-in interface?', a: 'A Protocol when implementers should not need to import or inherit from my code, or when existing classes must fit as they are. An ABC when I want shared implementation, runtime registration, or an error at instantiation if a method is missing.' }]
    }
  });
})();
