/* Python Deep Dive track: Foundations lessons (level 'core'): the iterator protocol, generators, type hints.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state through one draw(a, k) per lesson, so jumping lands on the same
 * picture as playback. Every class and id starts with tpythondeep- (CSS: core.css holds the shared pieces).
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpythondeep-';
  var TONES = 'gray blue green red amber purple';
  /* one kit per lesson: el() records every id, paint() shows exactly the listed ones */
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

  /* ======================= 1. The iterator protocol ======================= */
  (function () {
    var L = kit('it-');
    var NUMS = [3, 1, 4];
    var CX = function (k) { return 40 + k * 64; };
    var PTR = [CX(0), CX(0), CX(1), CX(3), CX(3)];
    if (NUMS.length !== 3 || NUMS.join() !== '3,1,4' || CX(3) !== 232) throw new Error('py-iter-protocol: data');
    var html = svg(
      L.wire('w0', 'M 455 72 L 455 104') + L.wire('w1', 'M 455 152 L 455 184') +
      L.wire('w2', 'M 360 208 C 320 208 320 128 360 128') + L.wire('w3', 'M 550 128 L 588 128')) +
      L.box('lbl', 20, 12, 'nums = [3, 1, 4] · <b>an iterable</b>', { cls: 'label' }) +
      NUMS.map(function (v, k) { return L.box('c' + k, CX(k), 40, String(v), { w: 52, h: 52, cls: 'tpythondeep-cell blue' }); }).join('') +
      L.box('ptr', CX(0), 98, '▲<br>next', { w: 52, cls: 'tpythondeep-ptr amber' }) +
      L.box('itc', 20, 150, '<div class="hd">it = iter(nums)</div><div class="tpythondeep-small">A list_iterator: it only remembers <b>where it is</b>.</div>' +
        '<div class="field"><i>next index</i><b id="' + L.id('pos') + '">0</b></div>', { w: 270, cls: 'card amber tpythondeep-card' }) +
      L.box('out', 20, 272, '<span>next(it)</span><span id="' + L.id('outv') + '">3</span>', { w: 270, h: 40, cls: 'tpythondeep-row green' }) +
      L.box('ftt', 360, 12, 'What <b>for n in nums:</b> really does', { cls: 'label' }) +
      L.box('f0', 360, 40, 'it = iter(nums)', { w: 190, h: 32, cls: 'tpythondeep-row blue tpythondeep-flow' }) +
      L.box('f1', 360, 106, 'n = next(it)', { w: 190, h: 44, cls: 'tpythondeep-row amber tpythondeep-flow' }) +
      L.box('f2', 360, 186, 'loop body: print(n)', { w: 190, h: 44, cls: 'tpythondeep-row green tpythondeep-flow' }) +
      L.box('f3', 592, 106, 'StopIteration<br>→ leave the loop', { w: 190, h: 44, cls: 'tpythondeep-row red tpythondeep-flow tpythondeep-wrap' }) +
      L.box('ex0', 360, 262, '<span>list(it)</span><span>[]  used up</span>', { w: 420, h: 38, cls: 'tpythondeep-row red' }) +
      L.box('ex1', 360, 308, '<span>list(nums)</span><span>[3, 1, 4]  new iterator</span>', { w: 420, h: 38, cls: 'tpythondeep-row green' }) +
      L.box('ib', 360, 258, '<div class="hd">Also iterables</div><div class="tpythondeep-chips">' +
        '<span class="chip blue">str → characters</span><span class="chip purple">dict → keys</span>' +
        '<span class="chip green">file → lines</span><span class="chip amber">range → numbers</span></div>', { w: 420, cls: 'card gray tpythondeep-card' }) +
      L.box('moral', 0, 395, '<span>A for loop is just iter() once, then next() until StopIteration</span>', { w: 800, cls: 'moral' });

    var draw = function (a, k) {
      var on = 'lbl c0 c1 c2';
      if (k >= 1) on += ' itc ptr';
      if (k >= 2) on += ' out';
      if (k >= 5) on += ' ftt f0 f1 f2 f3 w0 w1 w2 w3';
      if (k === 6) on += ' ex0 ex1';
      if (k >= 7) on += ' ib';
      if (k >= 8) on += ' moral';
      L.paint(a, on);
      var used = k >= 4 ? 3 : k === 3 ? 3 : k === 2 ? 1 : 0;
      NUMS.forEach(function (v, i) { L.tone(a, 'c' + i, i < used ? 'gray' : 'blue'); L.cls(a, 'c' + i, 'dim', i < used); });
      a.move(L.id('ptr'), PTR[Math.min(k, 4)], 98);
      L.tone(a, 'ptr', k >= 4 ? 'red' : 'amber');
      a.text(L.id('pos'), String(used));
      a.text(L.id('outv'), k === 2 ? '→ 3' : k === 3 ? '→ 1, then → 4' : 'StopIteration');
      L.tone(a, 'out', k >= 4 ? 'red' : 'green');
      L.cls(a, 'f1', 'glow', k === 5);
    };

    S.push({
      level: 'core', id: 'py-iter-protocol', title: 'Iterators and the for Loop', pillar: 'Iteration', file: 'loop.py',
      tag: 'Every <b>for</b> loop calls <b>iter()</b> once and then <b>next()</b> until <b>StopIteration</b>. Knowing this explains why some objects can be looped twice and others only once.',
      code: [
        'nums = [3, 1, 4]',
        'it = iter(nums)        # list -> iterator',
        'next(it)               # 3',
        'next(it)               # 1',
        'next(it)               # 4',
        'next(it)               # StopIteration',
        '',
        '# what `for n in nums: print(n)` does',
        'it = iter(nums)',
        'while True:',
        '    try:',
        '        n = next(it)',
        '    except StopIteration:',
        '        break',
        '    print(n)',
        '',
        'list(it)               # [] used up',
        'list(nums)             # [3, 1, 4] again'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0], 'A list is an <b>iterable</b>: something that can hand out an iterator. The list itself does not know “where you are”.', 3200],
        [[1], '<b>iter(nums)</b> asks the list for an <b>iterator</b>: a small object whose only job is to remember the next position.', 3400],
        [[2], 'Each <b>next(it)</b> returns one value and moves the position on. The first call gives <b>3</b>.', 3200],
        [[3, 4], 'Two more calls give <b>1</b> and then <b>4</b>. The iterator now points past the end.', 3200],
        [[5], 'One more <b>next()</b> raises <b>StopIteration</b>. That exception is the normal “no more items” signal, not a bug.', 3600],
        [[7, 8, 9, 10, 11, 12, 13, 14], 'A <b>for</b> loop is exactly this: call <b>iter()</b> once, call <b>next()</b> again and again, and leave quietly on <b>StopIteration</b>.', 4000],
        [[16, 17], 'An iterator is <b>used up</b> after one pass: <b>list(it)</b> is now empty. The list still works, because every loop over it asks for a <b>new</b> iterator.', 4000],
        [[0, 1], 'Strings, dicts, files and <b>range</b> are iterables too. Anything with <b>__iter__</b> works in a for loop, in <b>list()</b>, <b>sum()</b> and <b>zip()</b>.', 3600],
        [[8, 11, 12], 'Remember the two roles: the <b>iterable</b> makes iterators, the <b>iterator</b> walks once.', 3600]
      ])
    });
  })();

  /* ======================= 2. Generators: lazy pipelines ======================= */
  (function () {
    var L = kit('gen-');
    var LOG = ['01:00 INFO start', '01:02 ERROR db timeout', '01:03 INFO retry ok', '01:07 ERROR disk 91%', '01:09 INFO job done', '01:12 ERROR cache miss'];
    var IS_ERR = LOG.map(function (l) { return l.indexOf(' ERROR ') >= 0; });
    var N = 2;
    /* lines read before first(2) stops: up to and including the 2nd error */
    var READ = (function () { var hits = 0; for (var i = 0; i < LOG.length; i++) { if (IS_ERR[i]) hits++; if (hits === N) return i + 1; } return LOG.length; })();
    var LIST_MB = 8, GEN_KB = 1;
    if (READ !== 4 || IS_ERR.join() !== 'false,true,false,true,false,true') throw new Error('py-generators: data');
    /* per step: lines read so far, lines printed so far */
    var RD = [0, 1, 2, 4, 4, 4, 4, 4, 4], PR = [0, 0, 1, 2, 2, 2, 2, 2, 2];
    var html = svg(L.wire('w0', 'M 410 96 L 410 136') + L.wire('w1', 'M 410 196 L 410 236') + L.wire('w2', 'M 512 266 C 540 266 540 70 560 70')) +
      L.box('ftl', 20, 12, 'app.log', { cls: 'label' }) +
      LOG.map(function (l, i) { return L.box('l' + i, 20, 40 + i * 44, l, { w: 250, h: 36, cls: 'tpythondeep-row gray' }); }).join('') +
      L.box('s0', 310, 40, '<div class="hd">read_lines()</div><div class="tpythondeep-k" id="' + L.id('v0') + '">–</div>', { w: 200, cls: 'card blue tpythondeep-card' }) +
      L.box('s1', 310, 140, '<div class="hd">errors()</div><div class="tpythondeep-k" id="' + L.id('v1') + '">–</div>', { w: 200, cls: 'card amber tpythondeep-card' }) +
      L.box('s2', 310, 240, '<div class="hd">first(2, …)</div><div class="tpythondeep-k" id="' + L.id('v2') + '">–</div>', { w: 200, cls: 'card purple tpythondeep-card' }) +
      L.box('ptl', 560, 12, 'printed', { cls: 'label' }) +
      L.box('p0', 560, 40, '01:02 ERROR db timeout', { w: 220, h: 36, cls: 'tpythondeep-row green' }) +
      L.box('p1', 560, 84, '01:07 ERROR disk 91%', { w: 220, h: 36, cls: 'tpythondeep-row green' }) +
      L.box('cnt', 560, 134, '<span>lines read</span><span id="' + L.id('cntv') + '">0 of 6</span>', { w: 220, h: 36, cls: 'tpythondeep-row blue' }) +
      L.box('mem', 560, 180, '<div class="hd">1,000,000 doubled numbers</div>' +
        '<div class="tpythondeep-bars"><b>list</b><em>≈ ' + LIST_MB + ' MB</em></div><div class="tpythondeep-track"><i id="' + L.id('mb0') + '"></i></div>' +
        '<div class="tpythondeep-bars" style="margin-top:8px"><b>generator</b><em>&lt; ' + GEN_KB + ' KB</em></div><div class="tpythondeep-track green"><i id="' + L.id('mb1') + '"></i></div>', { w: 220, cls: 'card gray tpythondeep-card' }) +
      L.box('nt', 310, 330, '–', { w: 470, cls: 'tpythondeep-note blue' }) +
      L.box('moral', 0, 395, '<span>Generators make values on demand: nothing is read that nobody asks for</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: 'Calling a generator function runs <b>no code</b>. It returns a paused generator object.',
      4: 'After 2 items <b>first()</b> returns. Lines 5 and 6 are <b>never read</b>.',
      5: 'Each generator is <b>paused at its yield</b>, with its local variables kept.',
      6: 'A list stores every value at once; a generator stores only its current state.',
      7: 'Generators run <b>once</b>. <code>itertools.islice(hits, 2)</code> does the job of first().'
    };
    var draw = function (a, k) {
      var on = 'ftl s0 s1 s2 w0 w1 w2 ptl cnt l0 l1 l2 l3 l4 l5';
      if (PR[k] >= 1) on += ' p0';
      if (PR[k] >= 2) on += ' p1';
      if (k === 6) on += ' mem';
      if (NOTE[k]) on += ' nt';
      if (k >= 8) on += ' moral';
      L.paint(a, on);
      LOG.forEach(function (l, i) {
        var read = i < RD[k];
        L.tone(a, 'l' + i, read && IS_ERR[i] ? 'green' : 'gray');
        L.cls(a, 'l' + i, 'dim', (read && !IS_ERR[i]) || (k >= 4 && i >= READ));
        L.cls(a, 'l' + i, 'glow', read && i === RD[k] - 1 && k >= 1 && k <= 3);
      });
      a.text(L.id('cntv'), RD[k] + ' of ' + LOG.length);
      var paused = 'paused at yield';
      var v = k === 0 ? ['not started', 'not started', 'not started'] :
        k === 1 ? ['yield “01:00 INFO…”', 'skip: no ERROR', 'waiting'] :
        k === 2 ? ['yield “01:02 ERROR…”', 'yield it on', 'yield #1'] :
        k === 3 ? ['yield “01:07 ERROR…”', 'yield it on', 'yield #2'] :
        k === 4 ? [paused, paused, 'return (done)'] : [paused, paused, 'return (done)'];
      a.text(L.id('v0'), v[0]); a.text(L.id('v1'), v[1]); a.text(L.id('v2'), v[2]);
      a.css(L.id('mb0'), 'width', k === 6 ? '100%' : '0%');
      a.css(L.id('mb1'), 'width', k === 6 ? '1.5%' : '0%');
      if (NOTE[k]) a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 4 ? 'amber' : k === 7 ? 'purple' : 'blue');
    };
    S.push({
      level: 'core', id: 'py-generators', title: 'Generators: Lazy Pipelines', pillar: 'Iteration', file: 'logs.py',
      tag: 'A function with <b>yield</b> becomes a generator: it hands out one value, <b>pauses</b>, and continues only when asked. Chained generators read a big file without loading it.',
      code: [
        'def read_lines(path):',
        '    with open(path) as f:',
        '        for line in f:',
        '            yield line.rstrip("\\n")',
        '',
        'def errors(lines):',
        '    for line in lines:',
        '        if " ERROR " in line:',
        '            yield line',
        '',
        'def first(n, items):',
        '    for i, x in enumerate(items):',
        '        yield x',
        '        if i + 1 == n:',
        '            return',
        '',
        'lines = read_lines("app.log")  # lazy',
        'hits = errors(lines)           # lazy',
        'for e in first(2, hits):       # pulls',
        '    print(e)',
        '',
        'big = [x * 2 for x in range(1_000_000)]',
        'lazy = (x * 2 for x in range(1_000_000))'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[16, 17], 'Calling <b>read_lines()</b> and <b>errors()</b> runs none of their code yet. Each returns a <b>generator object</b>, paused before its first line.', 3800],
        [[18, 0, 1, 2, 3, 6, 7], 'The for loop asks <b>first()</b> for a value, which asks <b>errors()</b>, which asks <b>read_lines()</b>. Line 1 is INFO, so errors() drops it and asks again.', 4200],
        [[3, 8, 12, 19], 'Line 2 has <b>ERROR</b>. It travels up through each <b>yield</b> and is printed. Only one line is in memory at a time.', 3800],
        [[3, 7, 8, 12, 19], 'Line 3 is dropped, line 4 is the second ERROR and is printed. So far <b>4 lines</b> have been read.', 3600],
        [[13, 14], 'After 2 items, <b>first()</b> returns, the loop ends, and lines 5 and 6 are <b>never read</b>. Laziness saved the work.', 3800],
        [[3, 8, 12], 'Between calls each generator is <b>paused at its yield</b>, keeping its local variables. That is how it can continue where it stopped.', 3800],
        [[21, 22], 'The square brackets build a list of one million numbers at once (about <b>8 MB</b> of pointers alone). The round brackets make a <b>generator expression</b> that holds only its state.', 4200],
        [[16, 17, 18], 'A generator runs <b>once</b>: loop over hits again and you get nothing. The <b>itertools</b> module (islice, chain, groupby) has ready-made pieces for pipelines.', 3800],
        [[0, 5, 10], 'Small generators, chained: readable, memory-friendly, and they stop as soon as you have enough.', 3600]
      ])
    });
  })();

  /* ======================= 3. Type hints and a type checker ======================= */
  (function () {
    var L = kit('th-');
    var RATE = 0.10, PRICE = 1200;
    var WITH_TAX = Math.round(PRICE * (1 + RATE));
    if (WITH_TAX !== 1320 || Math.round(2400 * (1 + RATE)) !== 2640) throw new Error('py-type-hints: data');
    var ROWS = [
      ['tax_included(1200)', '1320'],
      ['tax_included("1200")', 'mypy error'],
      ['p = find_price("cup-9", PRICES)', 'None'],
      ['tax_included(p)', 'mypy error'],
      ['if p is not None: tax_included(p)', 'ok'],
    ];
    var TL = [['edit', 'seconds', 'green'], ['mypy in CI', 'minutes', 'green'], ['tests', 'hours', 'amber'], ['production', 'an incident', 'red']];
    var html =
      L.box('sig', 20, 14, 'def tax_included(<b>price: int</b>, <b>rate: float = 0.10</b>) <b>-&gt; int</b>', { w: 490, cls: 'tpythondeep-code blue' }) +
      ROWS.map(function (r, i) { return L.box('r' + i, 20, 64 + i * 46, '<span>' + r[0] + '</span><span>' + r[1] + '</span>', { w: 490, h: 38, cls: 'tpythondeep-row gray' }); }).join('') +
      L.box('nt', 525, 34, '–', { w: 260, cls: 'tpythondeep-note blue' }) +
      L.box('ann', 525, 200, '<i>&gt;&gt;&gt; tax_included.__annotations__</i>\n{\'price\': &lt;class \'int\'&gt;,\n \'rate\': &lt;class \'float\'&gt;,\n \'return\': &lt;class \'int\'&gt;}', { w: 260, cls: 'tpythondeep-code purple' }) +
      TL.map(function (t, i) {
        return L.box('t' + i, 20 + i * 192, 304, '<div class="hd">' + t[0] + '</div><div class="tpythondeep-small">found in ' + t[1] + '</div>', { w: 180, cls: 'card ' + t[2] + ' tpythondeep-card' });
      }).join('') +
      L.box('moral', 0, 395, '<span>Hints cost nothing at runtime and let a checker find bugs before users do</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: 'Hints say what goes <b>in</b> and what comes <b>out</b>. Editors and checkers such as mypy or pyright read them.',
      1: '<code>round(1200 × 1.10)</code> = <b>1320</b>. Types match, so the checker is quiet.',
      2: 'mypy: <code>Argument 1 to "tax_included" has incompatible type "str"; expected "int"</code>. Without the checker this is a <b>TypeError</b> only when the line runs.',
      3: '<code>dict.get()</code> gives <b>None</b> for a missing key, so the honest return type is <code>int | None</code>.',
      4: 'mypy: <code>incompatible type "int | None"; expected "int"</code>. The checker makes you handle the missing case.',
      5: 'After <code>if p is not None</code> the checker <b>narrows</b> p to int. The bug is gone.',
      6: 'Python itself <b>does not check</b> hints when it runs. They are stored as plain data.',
      7: 'The later a type bug is found, the more it costs. Run the checker in the editor and in CI.'
    };
    var draw = function (a, k) {
      var on = 'sig nt';
      for (var i = 0; i < ROWS.length; i++) if (k >= i + 1) on += ' r' + i;
      if (k === 6) on += ' ann';
      if (k >= 7) on += ' t0 t1 t2 t3';
      if (k >= 8) on += ' moral';
      if (k >= 8) on = on.replace(' nt', '');
      L.paint(a, on);
      var tones = ['green', 'red', 'amber', 'red', 'green'];
      ROWS.forEach(function (r, i) { L.tone(a, 'r' + i, k >= i + 1 ? tones[i] : 'gray'); L.cls(a, 'r' + i, 'glow', k === i + 1); });
      L.cls(a, 'sig', 'glow', k === 0);
      if (NOTE[k]) a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 2 || k === 4 ? 'red' : k === 5 || k === 1 ? 'green' : k === 6 ? 'purple' : 'blue');
    };
    S.push({
      level: 'core', id: 'py-type-hints', title: 'Type Hints and a Type Checker', pillar: 'Typing', file: 'prices.py',
      tag: '<b>Type hints</b> describe what a function takes and returns. Python ignores them at runtime, but a <b>type checker</b> uses them to catch bugs before the code runs.',
      code: [
        'def tax_included(price: int,',
        '                 rate: float = 0.10) -> int:',
        '    return round(price * (1 + rate))',
        '',
        'def find_price(sku: str,',
        '               table: dict[str, int]',
        '               ) -> int | None:',
        '    return table.get(sku)',
        '',
        'PRICES = {"tea-500": 1200, "mug-01": 2400}',
        'tax_included(1200)        # 1320',
        'tax_included("1200")      # mypy error',
        'p = find_price("cup-9", PRICES)',
        'tax_included(p)           # mypy error',
        'if p is not None:',
        '    tax_included(p)       # ok: int',
        '',
        '# Python does not enforce hints:',
        'print(tax_included.__annotations__)'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0, 1], 'A <b>type hint</b> follows a colon after a parameter, and <b>-&gt; type</b> gives the return type. Here: an int price, a float rate, an int back.', 3800],
        [[2, 9, 10], 'Called with an int, everything lines up: <b>1,200</b> yen with 10% tax gives <b>1,320</b>.', 3200],
        [[11], 'Passing the <b>string</b> "1200" is a bug. A checker such as <b>mypy</b> flags it while you type; plain Python would crash only when that line runs.', 4000],
        [[4, 5, 6, 7, 12], '<b>find_price</b> returns <b>int | None</b>: dict.get() gives None when the SKU is missing, and "cup-9" is not in the table.', 3800],
        [[13], 'Passing p straight on is flagged: it <b>might be None</b>. This is the most common real bug that type checking finds.', 3600],
        [[14, 15], 'Check first. After <b>if p is not None</b>, the checker <b>narrows</b> p to int, and the call is safe.', 3400],
        [[17, 18], 'At runtime the hints are just data in <b>__annotations__</b>. Python does not stop a wrong type; the checker is a separate step.', 3800],
        [[11, 13], 'Bugs caught in the editor cost seconds; the same bug in production costs an incident. Put the checker in <b>CI</b> so every change is checked.', 3800],
        [[0, 1, 4, 5, 6], 'Hint the boundaries, run a checker, handle None: cheap habits that prevent expensive bugs.', 3600]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'py-iter-protocol': {
      facts: [['Iterable', 'An object with __iter__ that returns a new iterator (list, str, dict, file, range)'],
        ['Iterator', 'An object with __next__ (and __iter__ returning itself) that walks the data once'],
        ['StopIteration', 'The exception next() raises when there are no more items; for loops catch it for you'],
        ['next(it, default)', 'Returns default instead of raising StopIteration when the iterator is empty']],
      pitfalls: ['Looping twice over the same iterator (a file, a generator, map()) and getting nothing the second time.',
        'Changing a list while looping over it: items get skipped. Loop over a copy or build a new list.',
        'Calling next() without a default on something that may be empty, so StopIteration escapes.'],
      uses: ['Reading files line by line without loading the whole file.',
        'Writing your own class that works in for loops by adding __iter__.',
        'Understanding why zip(), map() and filter() return one-pass iterators.'],
      interview: [{ q: 'What is the difference between an iterable and an iterator?', a: 'An iterable can produce iterators (it has __iter__), and you can loop over it many times. An iterator has __next__, keeps a position and can be walked only once; a for loop calls iter() on the iterable, then next() until StopIteration.' }]
    },
    'py-generators': {
      facts: [['yield', 'Hands a value to the caller and pauses the function until the next next()'],
        ['Generator expression', '(x * 2 for x in data): like a list comprehension, but lazy'],
        ['yield from', 'Passes on every value of another iterable or generator'],
        ['itertools', 'Standard module of lazy building blocks: islice, chain, groupby, batched (3.12+)']],
      pitfalls: ['Expecting a generator to run when called: nothing happens until you loop over it.',
        'Reusing an exhausted generator and silently getting no values.',
        'Wrapping a generator in list() “to check it”, which loads everything and uses it up.'],
      uses: ['Processing big log or CSV files with steady, small memory.',
        'Streaming rows from a database or an API page by page.',
        'Building readable data pipelines from small, testable steps.'],
      interview: [{ q: 'When would you return a list instead of a generator?', a: 'When the caller needs the data more than once, needs len() or indexing, or the data is small. Use a generator for large or endless data, or when the caller may stop early.' }]
    },
    'py-type-hints': {
      facts: [['Annotation', 'name: type for parameters and variables, -> type for the return value'],
        ['int | None', 'Union written with | (Python 3.10+); Optional[int] means the same'],
        ['Narrowing', 'After a check (is not None, isinstance) the checker knows the narrower type'],
        ['mypy / pyright', 'Static type checkers that read hints without running the program']],
      pitfalls: ['Believing hints are enforced at runtime: Python runs wrong types until an operation fails.',
        'Using Any everywhere, which switches checking off for those values.',
        'Annotating a mutable default as list but sharing one list between calls.'],
      uses: ['Catching None bugs and wrong arguments in CI before review.',
        'Better editor completion and safer refactoring in large codebases.',
        'Documenting APIs so new team members understand data shapes quickly.'],
      interview: [{ q: 'Do type hints make Python faster or safer at runtime?', a: 'Not by themselves: CPython ignores them when running. They make code safer by letting tools like mypy or pyright find mistakes before running, and they document intent. Some libraries such as pydantic read them to validate data at runtime.' }]
    }
  });
})();
