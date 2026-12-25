/* Python Deep Dive track: Intermediate lessons (level 'mid'): dataclasses, decorators and context managers, packaging.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state through one draw(a, k) per lesson, so jumping lands on the same
 * picture as playback. Every class and id starts with tpythondeep- (shared pieces in core.css, extras in intermediate.css).
 * All people, companies, packages and figures are fictional examples. */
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

  /* ======================= 4. Dataclasses ======================= */
  (function () {
    var L = kit('dc-');
    var ITEMS = [['tea-500', 1200, 2], ['mug-01', 2400, 1]];
    var TOTAL = ITEMS.reduce(function (s, i) { return s + i[1] * i[2]; }, 0);
    if (TOTAL !== 4800) throw new Error('py-dataclasses: data');
    var GEN = [['__init__(sku, price, qty=1)', 'blue'], ['__repr__  Item(sku=…, …)', 'purple'], ['__eq__  compare fields', 'green'], ['frozen: __hash__, no setting', 'amber']];
    var html = svg(L.wire('w0', 'M 250 80 L 286 40') + L.wire('w1', 'M 250 80 L 286 84') + L.wire('w2', 'M 250 80 L 286 128') + L.wire('w3', 'M 250 80 L 286 172')) +
      L.box('cls', 20, 14, '<div class="hd">@dataclass(frozen=True)</div><div class="tpythondeep-k">class Item:</div>' +
        '<div class="field"><i>sku</i><b>str</b></div><div class="field"><i>price</i><b>int</b></div><div class="field"><i>qty</i><b>int = 1</b></div>', { w: 228, cls: 'card blue tpythondeep-card' }) +
      GEN.map(function (g, i) { return L.box('g' + i, 290, 22 + i * 44, g[0], { w: 236, h: 36, cls: 'tpythondeep-row ' + g[1] }); }).join('') +
      L.box('gi', 546, 14, '<i># generated, roughly:</i>\ndef __init__(self, sku,\n             price, qty=1):\n    self.sku = sku\n    self.price = price\n    self.qty = qty', { w: 234, cls: 'tpythondeep-code blue' }) +
      L.box('ord', 20, 214, '<div class="hd">o = Order("A-1001")</div>' +
        '<div class="field" id="' + L.id('i0') + '"><i>tea-500</i><b>1200 × 2</b></div>' +
        '<div class="field" id="' + L.id('i1') + '"><i>mug-01</i><b>2400 × 1</b></div>' +
        '<div class="field"><i>o.total</i><b id="' + L.id('tot') + '">0</b></div>', { w: 270, cls: 'card green tpythondeep-card' }) +
      L.box('rep', 310, 214, '<span>repr(o.items[0])</span><span>Item(sku=\'tea-500\', price=1200, qty=2)</span>', { w: 470, h: 38, cls: 'tpythondeep-row purple' }) +
      L.box('eq', 310, 260, '<span>Item("mug-01", 2400) == Item("mug-01", 2400)</span><span>True</span>', { w: 470, h: 38, cls: 'tpythondeep-row green' }) +
      L.box('fz', 310, 306, '<span>o.items[0].price = 0</span><span>FrozenInstanceError</span>', { w: 470, h: 38, cls: 'tpythondeep-row red' }) +
      L.box('m0', 310, 214, '<div class="hd">Plain class: def __init__(self, items=[])</div><div class="tpythondeep-small">The default list is made <b>once</b>, so every Order shares it: o1.items is o2.items → True.</div>', { w: 470, cls: 'card red tpythondeep-card' }) +
      L.box('m1', 310, 296, '<div class="hd">field(default_factory=list)</div><div class="tpythondeep-small">A <b>new</b> list for each Order. A dataclass refuses <code>= []</code> with a ValueError.</div>', { w: 470, cls: 'card green tpythondeep-card' }) +
      L.box('moral', 0, 395, '<span>Declare the fields; let @dataclass write the boring methods correctly</span>', { w: 800, cls: 'moral' });
    var draw = function (a, k) {
      var on = 'cls';
      if (k >= 1) on += ' g0 g1 g2 g3 w0 w1 w2 w3';
      if (k >= 2) on += ' gi';
      if (k >= 3) on += ' ord';
      if (k >= 4 && k <= 6) on += ' rep';
      if (k >= 5 && k <= 6) on += ' eq';
      if (k === 6) on += ' fz';
      if (k === 7) on += ' m0 m1';
      if (k >= 8) on += ' rep eq fz moral';
      L.paint(a, on);
      L.cls(a, 'g0', 'glow', k === 2); L.cls(a, 'g1', 'glow', k === 4); L.cls(a, 'g2', 'glow', k === 5); L.cls(a, 'g3', 'glow', k === 6);
      a.text(L.id('tot'), k >= 3 ? String(TOTAL) : '0');
      L.cls(a, 'cls', 'glow', k === 0);
    };
    S.push({
      level: 'mid', id: 'py-dataclasses', title: 'Dataclasses: Less Boilerplate', pillar: 'Data model', file: 'order.py',
      tag: '<b>@dataclass</b> reads the annotated fields of a class and writes <b>__init__</b>, <b>__repr__</b> and <b>__eq__</b> for you. <b>frozen=True</b> makes values safe to share.',
      code: [
        'from dataclasses import dataclass, field',
        '',
        '@dataclass(frozen=True)',
        'class Item:',
        '    sku: str',
        '    price: int        # yen',
        '    qty: int = 1',
        '',
        '@dataclass',
        'class Order:',
        '    order_id: str',
        '    items: list[Item] = field(',
        '        default_factory=list)',
        '',
        '    @property',
        '    def total(self) -> int:',
        '        return sum(i.price * i.qty',
        '                   for i in self.items)',
        '',
        'o = Order("A-1001")',
        'o.items.append(Item("tea-500", 1200, 2))',
        'o.items.append(Item("mug-01", 2400))',
        'print(o.total)                # 4800',
        'Item("mug-01", 2400) == Item("mug-01", 2400)',
        '# True: compared field by field',
        'o.items[0].price = 0  # FrozenInstanceError',
        '# items: list[Item] = []  -> ValueError'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[2, 3, 4, 5, 6], 'A class that only holds data still needs an <b>__init__</b>, a readable <b>repr</b> and <b>equality</b>. With <b>@dataclass</b> you just list the fields with their types.', 3800],
        [[2], 'The decorator reads those annotated fields and <b>generates</b> the methods. frozen=True adds hashing and blocks changes.', 3600],
        [[3, 4, 5, 6], 'The generated <b>__init__</b> takes the fields in order and keeps the default: qty is 1 unless you pass it.', 3400],
        [[19, 20, 21, 22, 14, 15, 16, 17], 'An Order collects Items. The <b>total</b> property computes 1,200 × 2 + 2,400 × 1 = <b>4,800</b> yen from the fields, so it can never be out of date.', 4000],
        [[20], 'The generated <b>repr</b> shows every field. Logs and the debugger become readable for free.', 3200],
        [[23, 24], 'The generated <b>__eq__</b> compares field by field, so two Items with the same values are <b>equal</b>, even though they are different objects.', 3600],
        [[2, 25], 'Because Item is <b>frozen</b>, changing a price raises <b>FrozenInstanceError</b>. Frozen values can also be dict keys and set members.', 3800],
        [[11, 12, 26], 'A classic bug: a <b>mutable default</b> such as [] is created once and shared by every object. <b>default_factory=list</b> builds a fresh list each time.', 4200],
        [[0, 8, 9], 'Fields in, correct methods out, and fewer places for bugs to hide.', 3400]
      ])
    });
  })();

  /* ======================= 5. Decorators and context managers ======================= */
  (function () {
    var L = kit('dec-');
    var TRY_MS = [100, 100, 80];
    var TOTAL_MS = TRY_MS.reduce(function (s, v) { return s + v; }, 0);
    if (TOTAL_MS !== 280 || TRY_MS.length !== 3) throw new Error('py-decorators-ctx: data');
    var html = svg(L.wire('w1', 'M 320 168 L 336 168')) +
      L.box('wrp', 20, 30, '<div class="region-l">inner() · added by @retry(times=3)</div>', { w: 300, h: 180, cls: 'region' }) +
      L.box('fn', 60, 78, '<div class="hd">fetch(url)</div><div class="tpythondeep-small">your original function</div>', { w: 220, cls: 'card blue tpythondeep-card' }) +
      L.box('lp', 36, 150, '<span>for n in 1..3</span><span id="' + L.id('lpv') + '">–</span>', { w: 268, h: 36, cls: 'tpythondeep-row amber' }) +
      TRY_MS.map(function (ms, i) {
        var ok = i === 2;
        return L.box('t' + i, 20, 226 + i * 44, '<span>attempt ' + (i + 1) + ' · ' + ms + ' ms</span><span>' + (ok ? '200 OK' : 'ConnectionError') + '</span>', { w: 300, h: 36, cls: 'tpythondeep-row ' + (ok ? 'green' : 'red') });
      }).join('') +
      L.box('nm', 340, 24, '<span>fetch.__name__</span><span id="' + L.id('nmv') + '">\'fetch\'</span>', { w: 430, h: 38, cls: 'tpythondeep-row purple' }) +
      L.box('wt', 340, 72, 'with timer("sync"):', { cls: 'label' }) +
      L.box('k0', 340, 92, '<span>enter: code before yield</span><span>t0 = perf_counter()</span>', { w: 440, h: 38, cls: 'tpythondeep-row blue' }) +
      L.box('k1', 340, 138, '<span>body: at the yield</span><span id="' + L.id('k1v') + '">fetch(…)</span>', { w: 440, h: 38, cls: 'tpythondeep-row green' }) +
      L.box('k2', 340, 184, '<span>exit: finally block</span><span>print time</span>', { w: 440, h: 38, cls: 'tpythondeep-row amber' }) +
      L.box('res', 340, 234, '<span>output</span><span>sync: ' + TOTAL_MS + ' ms</span>', { w: 440, h: 38, cls: 'tpythondeep-row gray' }) +
      L.box('nt', 340, 288, '–', { w: 440, cls: 'tpythondeep-note blue' }) +
      L.box('moral', 0, 395, '<span>Decorators wrap a call; context managers wrap a block. Both keep the extra logic in one place</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: '<code>@retry(times=3)</code> above a def is short for <code>fetch = retry(3)(fetch)</code>: the name now points to the wrapper.',
      1: 'The caller does not know about the retry. inner() catches <b>ConnectionError</b> and loops.',
      2: 'Attempt 3 succeeds, so inner() <b>returns</b> its value straight away.',
      3: 'If attempt 3 had failed too, the bare <code>raise</code> re-raises the last error. Never hide failures.',
      4: 'Without <code>functools.wraps</code> the name would be <b>\'inner\'</b> and the docstring lost: confusing logs and tools.',
      5: 'The <code>with</code> statement runs the code <b>before yield</b> when the block starts.',
      6: 'The body runs at the yield; the <b>finally</b> part runs when the block ends: 100 + 100 + 80 = <b>280 ms</b>.',
      7: 'If the body raises, the finally part <b>still runs</b>, then the error carries on. Files, locks and DB sessions close the same way.'
    };
    var draw = function (a, k) {
      var on = 'wrp fn';
      if (k >= 1) on += ' lp t0';
      if (k >= 2) on += ' t1 t2';
      if (k >= 4) on += ' nm';
      if (k >= 5) on += ' wt k0 w1';
      if (k >= 6) on += ' k1 k2 res';
      if (NOTE[k]) on += ' nt';
      if (k >= 8) on += ' moral';
      L.paint(a, on);
      a.text(L.id('lpv'), k === 1 ? 'n = 1 → retry' : k >= 2 ? 'n = 3 → return' : '–');
      a.text(L.id('nmv'), k === 4 ? '\'fetch\' (with wraps)' : '\'fetch\'');
      a.text(L.id('k1v'), k === 7 ? 'raises an error' : 'fetch(…)');
      L.tone(a, 'k1', k === 7 ? 'red' : 'green');
      L.cls(a, 'k0', 'glow', k === 5); L.cls(a, 'k2', 'glow', k === 6 || k === 7);
      L.cls(a, 't2', 'glow', k === 2 || k === 3);
      L.cls(a, 'fn', 'glow', k === 0);
      if (NOTE[k]) a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 3 || k === 7 ? 'red' : k === 2 || k === 6 ? 'green' : k === 4 ? 'purple' : 'blue');
    };
    S.push({
      level: 'mid', id: 'py-decorators-ctx', title: 'Decorators and Context Managers', pillar: 'Patterns', file: 'retry.py',
      tag: 'A <b>decorator</b> wraps a function to add behaviour such as retries; a <b>context manager</b> wraps a block so set-up and clean-up always happen.',
      code: [
        'import functools, time',
        'from contextlib import contextmanager',
        '',
        'def retry(times: int):',
        '    def wrap(fn):',
        '        @functools.wraps(fn)',
        '        def inner(*a, **kw):',
        '            for n in range(1, times + 1):',
        '                try:',
        '                    return fn(*a, **kw)',
        '                except ConnectionError:',
        '                    if n == times:',
        '                        raise',
        '        return inner',
        '    return wrap',
        '',
        '@retry(times=3)  # fetch = retry(3)(fetch)',
        'def fetch(url: str) -> str: ...',
        '',
        '@contextmanager',
        'def timer(label: str):',
        '    t0 = time.perf_counter()',
        '    try:',
        '        yield',
        '    finally:',
        '        dt = time.perf_counter() - t0',
        '        print(f"{label}: {dt*1000:.0f} ms")',
        '',
        'with timer("sync"):',
        '    fetch("https://api.example.com/stock")'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[16, 17], 'The <b>@</b> line runs once, when the function is defined. It replaces <b>fetch</b> with whatever <b>retry(3)</b> returns: a wrapper around the original.', 3800],
        [[6, 7, 8, 9, 10], 'A call now enters <b>inner()</b> first. Attempt 1 raises <b>ConnectionError</b>; inner() catches it and tries again.', 3600],
        [[7, 9], 'Attempt 2 fails too, attempt 3 answers <b>200 OK</b>, and inner() returns the result. The caller just sees a value.', 3600],
        [[11, 12], 'If the last attempt fails, the bare <b>raise</b> passes the error on. A retry should delay failure, never hide it.', 3600],
        [[5], '<b>functools.wraps</b> copies the name, docstring and signature details onto the wrapper, so logs and tools still say <b>fetch</b>.', 3600],
        [[19, 20, 21, 28], 'Now a <b>context manager</b>. Entering the <b>with</b> block runs timer() up to its <b>yield</b>: the clock starts.', 3600],
        [[22, 23, 24, 25, 26, 29], 'The block body runs at the yield. When it ends, the <b>finally</b> part prints the time: <b>280 ms</b> for the three attempts.', 3800],
        [[24, 25, 26], 'If the body raises, <b>finally</b> still runs. That is why files, locks and database sessions use with: clean-up cannot be skipped.', 4000],
        [[3, 19], 'Write the cross-cutting logic once, then apply it with one line: @retry or with timer().', 3400]
      ])
    });
  })();

  /* ======================= 6. Packaging with pyproject.toml ======================= */
  (function () {
    var L = kit('pk-');
    var VER = [1, 4, 0];
    var bump = function (v, part) { return part === 0 ? [v[0] + 1, 0, 0] : part === 1 ? [v[0], v[1] + 1, 0] : [v[0], v[1], v[2] + 1]; };
    var vs = function (v) { return v.join('.'); };
    if (vs(bump(VER, 2)) !== '1.4.1' || vs(bump(VER, 1)) !== '1.5.0' || vs(bump(VER, 0)) !== '2.0.0') throw new Error('py-packaging: data');
    var WHL = ['kanjikit', '1.4.0', 'py3', 'none', 'any'];
    if (WHL.join('-') + '.whl' !== 'kanjikit-1.4.0-py3-none-any.whl') throw new Error('py-packaging: wheel');
    var html =
      L.box('tree', 20, 14, '<i># src layout</i>\nkanjikit/\n  pyproject.toml\n  src/kanjikit/\n    __init__.py\n    cli.py\n  tests/\n    test_cli.py', { w: 220, cls: 'tpythondeep-code gray' }) +
      L.box('venv', 20, 214, '<div class="hd">.venv/ · this project only</div>' +
        '<div class="field"><i>httpx</i><b>&gt;=0.27,&lt;1</b></div><div class="field" id="' + L.id('ed') + '"><i>kanjikit</i><b>editable → src/</b></div>', { w: 220, cls: 'card green tpythondeep-card' }) +
      L.box('p0', 260, 14, '<div class="hd">[build-system]</div><div class="tpythondeep-small">Which tool builds the package: here <b>hatchling</b>.</div>', { w: 260, cls: 'card blue tpythondeep-card' }) +
      L.box('p1', 260, 100, '<div class="hd">[project]</div><div class="tpythondeep-small">Name, version 1.4.0, Python ≥ 3.10, dependencies.</div>', { w: 260, cls: 'card purple tpythondeep-card' }) +
      L.box('p2', 260, 188, '<div class="hd">[project.scripts]</div><div class="tpythondeep-small">A <b>kanjikit</b> command that calls cli.main().</div>', { w: 260, cls: 'card amber tpythondeep-card' }) +
      L.box('d0', 540, 14, '<div class="hd">Library: ranges</div><div class="tpythondeep-small">httpx&gt;=0.27,&lt;1 lets users combine it with other packages.</div>', { w: 240, cls: 'card blue tpythondeep-card' }) +
      L.box('d1', 540, 110, '<div class="hd">Application: a lock file</div><div class="tpythondeep-small">Exact versions (and hashes) of every package, so each deploy installs the same set.</div>', { w: 240, cls: 'card green tpythondeep-card' }) +
      L.box('whl', 540, 14, '<div class="hd">python -m build → dist/</div>' +
        '<div class="tpythondeep-chips">' + WHL.map(function (p, i) { return '<span class="chip ' + ['blue', 'purple', 'green', 'amber', 'gray'][i] + '">' + p + '</span>'; }).join('') + '</div>' +
        '<div class="tpythondeep-small">name · version · Python tag · ABI · platform → a pure-Python <b>wheel</b> (.whl), ready to install. Plus an <b>sdist</b>: kanjikit-1.4.0.tar.gz.</div>', { w: 240, cls: 'card gray tpythondeep-card' }) +
      L.box('ver', 260, 276, '<span class="tpythondeep-k">1.4.0 →</span> <span class="chip green">1.4.1 fix</span> <span class="chip amber">1.5.0 feature</span> <span class="chip red">2.0.0 breaking</span>', { w: 520, cls: 'tpythondeep-chips' }) +
      L.box('nt', 260, 322, '–', { w: 520, cls: 'tpythondeep-note blue' }) +
      L.box('moral', 0, 395, '<span>One pyproject.toml describes the package; a venv and a lock file make installs repeatable</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: 'With <b>src/</b>, tests import the <b>installed</b> package, not a folder that happens to be nearby.',
      1: '<code>python -m venv .venv</code>: each project gets its own packages, so two projects never fight over versions.',
      2: 'pip reads [build-system] to fetch the build backend. Others: setuptools, flit-core, pdm-backend.',
      3: 'The [project] table is the standard metadata format (PEP 621), understood by every modern tool.',
      4: 'Libraries declare ranges; applications also commit a lock file (for example uv.lock, or a requirements file with hashes).',
      5: 'Installing creates a <b>kanjikit</b> command on PATH that calls <code>kanjikit.cli:main</code>.',
      6: '<code>pip install -e .</code> installs in <b>editable</b> mode: edits in src/ work at once, no reinstall.',
      7: 'Upload both files to a package index; pip prefers the wheel because nothing needs building.',
      8: 'Semantic versioning: patch for fixes, minor for new features, major when old code may break.'
    };
    var draw = function (a, k) {
      var on = 'tree';
      if (k >= 1) on += ' venv';
      if (k >= 2) on += ' p0';
      if (k >= 3) on += ' p1';
      if (k === 4) on += ' d0 d1';
      if (k >= 5) on += ' p2';
      if (k >= 7) on += ' whl';
      if (k >= 8) on += ' ver';
      if (NOTE[k]) on += ' nt';
      if (k >= 9) on += ' moral';
      L.paint(a, on);
      L.cls(a, 'ed', 'dim', k < 6);
      L.cls(a, 'tree', 'glow', k === 0); L.cls(a, 'venv', 'glow', k === 1 || k === 6);
      L.cls(a, 'p0', 'glow', k === 2); L.cls(a, 'p1', 'glow', k === 3 || k === 4); L.cls(a, 'p2', 'glow', k === 5);
      if (NOTE[k]) a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 4 ? 'green' : k === 8 ? 'amber' : 'blue');
    };
    S.push({
      level: 'mid', id: 'py-packaging', title: 'Packaging with pyproject.toml', pillar: 'Packaging', file: 'pyproject.toml',
      tag: 'A modern Python package is described by one <b>pyproject.toml</b>: how to build it, its metadata and dependencies. A <b>virtual environment</b> keeps each project’s packages apart.',
      code: [
        '# kanjikit/ (src layout)',
        '#   pyproject.toml',
        '#   src/kanjikit/__init__.py',
        '#   src/kanjikit/cli.py',
        '#   tests/test_cli.py',
        '[build-system]',
        'requires = ["hatchling"]',
        'build-backend = "hatchling.build"',
        '',
        '[project]',
        'name = "kanjikit"',
        'version = "1.4.0"',
        'requires-python = ">=3.10"',
        'dependencies = ["httpx>=0.27,<1"]',
        '',
        '[project.scripts]',
        'kanjikit = "kanjikit.cli:main"',
        '',
        '# python -m venv .venv',
        '# pip install -e .    # editable, for dev',
        '# python -m build     # sdist + wheel',
        '# -> dist/kanjikit-1.4.0-py3-none-any.whl',
        '# -> dist/kanjikit-1.4.0.tar.gz'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0, 1, 2, 3, 4], 'Start with the layout. In the <b>src layout</b> the code lives in src/kanjikit/, so tests must import the installed package, just like users do.', 3800],
        [[18], 'Create a <b>virtual environment</b> per project. Packages go into .venv/, not into the system Python shared by everything.', 3600],
        [[5, 6, 7], '<b>[build-system]</b> names the build backend. pip installs it in a clean, temporary environment and asks it to build the package.', 3800],
        [[9, 10, 11, 12, 13], '<b>[project]</b> holds the metadata: name, version, the oldest supported Python, and the runtime <b>dependencies</b>.', 3600],
        [[13], 'A <b>library</b> gives ranges so it fits into many projects. An <b>application</b> also keeps a lock file with exact versions, so every deploy is identical.', 4000],
        [[15, 16], '<b>[project.scripts]</b> turns a function into a command. After install, typing <b>kanjikit</b> runs cli.main().', 3400],
        [[19], 'During development, <b>pip install -e .</b> links the venv to src/. Edit a file and the change is live.', 3400],
        [[20, 21, 22], '<b>python -m build</b> makes two files: a <b>wheel</b> (ready to install, here pure Python for any platform) and an <b>sdist</b> (the source).', 4000],
        [[11], 'Bump the version on every release. <b>Semantic versioning</b> tells users how risky an upgrade is.', 3400],
        [[5, 9, 15], 'Describe it once in pyproject.toml, isolate it in a venv, pin it for deploys.', 3400]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'py-dataclasses': {
      facts: [['@dataclass', 'Generates __init__, __repr__ and __eq__ from annotated class fields'],
        ['frozen=True', 'Instances cannot be changed after creation and become hashable'],
        ['field(default_factory=…)', 'Calls the factory for each new object: the safe way to default to a list or dict'],
        ['slots=True', 'Python 3.10+: uses __slots__, so objects take less memory and reject unknown attributes']],
      pitfalls: ['A mutable default ([] or {}) shared between objects; dataclasses refuse it, plain classes do not.',
        'Expecting type checks at runtime: @dataclass does not validate that price really is an int.',
        'Freezing an object that holds a list: the list inside can still be changed.'],
      uses: ['Value objects such as Money, Item or Address in business code.',
        'Config objects and results passed between layers instead of loose dicts.',
        'Test data that compares cleanly with ==.'],
      interview: [{ q: 'When would you choose pydantic over a dataclass?', a: 'When data comes from outside (JSON, forms, env vars) and must be validated and converted at runtime. A dataclass is lighter and part of the standard library, ideal for trusted in-process data.' }]
    },
    'py-decorators-ctx': {
      facts: [['Decorator', 'A callable that takes a function and returns a replacement: @d on top means f = d(f)'],
        ['functools.wraps', 'Copies __name__, __doc__ and related attributes from the original to the wrapper'],
        ['Context manager', 'An object with __enter__ and __exit__, used by the with statement'],
        ['@contextmanager', 'Builds a context manager from a generator: code before yield = enter, finally = exit']],
      pitfalls: ['Forgetting functools.wraps, so every decorated function shows up as "inner" in logs and docs.',
        'Retrying errors that will never succeed (bad input) or retrying non-idempotent calls such as payments.',
        'Writing a @contextmanager without try/finally, so clean-up is skipped when the body raises.'],
      uses: ['Retries, timing, caching (functools.cache) and permission checks as decorators.',
        'Opening files, database transactions and locks with with.',
        'Temporarily changing settings in tests and restoring them afterwards.'],
      interview: [{ q: 'Why does a retry decorator need care with POST requests?', a: 'A POST may have succeeded on the server even if the client saw a timeout, so retrying can create duplicates (two orders, two payments). Retry only idempotent calls, or send an idempotency key the server uses to detect repeats.' }]
    },
    'py-packaging': {
      facts: [['pyproject.toml', 'The standard config file: [build-system], [project] metadata and tool settings'],
        ['Wheel', 'A built, ready-to-install archive (.whl); its name says which Python and platform it fits'],
        ['sdist', 'Source distribution (.tar.gz); the installer must build it first'],
        ['Virtual environment', 'A folder with its own site-packages so each project has its own versions']],
      pitfalls: ['Installing packages into the system Python and breaking OS tools or other projects.',
        'Pinning exact versions inside a library, which makes it impossible to install next to other packages.',
        'Deploying an application without a lock file, so a new release of a dependency arrives untested.'],
      uses: ['Sharing internal tools across teams through a private package index.',
        'Shipping a command-line tool with [project.scripts].',
        'Reproducible CI and Docker builds from a lock file.'],
      interview: [{ q: 'What is the difference between dependencies in pyproject.toml and a lock file?', a: 'pyproject.toml states what the project needs, usually as compatible ranges. A lock file records the exact versions (often with hashes) that were resolved and tested, so every install of the application gets the same set.' }]
    }
  });
})();
