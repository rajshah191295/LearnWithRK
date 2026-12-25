/* Compilers & How Code Runs track: Intermediate lessons (level 'mid').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls draw(a, k), which paints the full picture of step k, so jumping lands on the same picture as
 * playback. Every class and id starts with tcompilers- (shared CSS in core.css, extras in intermediate.css).
 * Numbers on stage are computed below; a check throws if they drift. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var flat = function (list) { return [].concat.apply([], list.map(function (x) { return [].concat(x); })); };
  var paint = function (a, all, on) {
    on = flat(on);
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var wires = function (a, all, on) {
    on = flat(on);
    all.forEach(function (id) { if (on.indexOf(id) >= 0) { a.rm(id, 'hidden'); a.add(id, 'drawn'); } else a.rm(id, 'drawn'); });
  };
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* the statement tree "total = price * qty - 60", placed at (cx, cy); n = [key, label, dx, dy, tone, wide] */
  var STMT = [['set', 'total =', 0, 0, 'red', 1], ['sub', '−', 0, 70, 'purple'], ['mul', '*', -70, 140, 'purple'], ['c60', '60', 70, 140, 'green'],
    ['price', 'price', -120, 210, 'blue', 1], ['qty', 'qty', -20, 210, 'blue', 1]];
  var STMT_E = [['set', 'sub'], ['sub', 'mul'], ['sub', 'c60'], ['mul', 'price'], ['mul', 'qty']];
  var POST = ['price', 'qty', 'mul', 'c60', 'sub', 'set'];       /* children first: post-order */
  var stmtTree = function (p, cx, cy) {
    var at = {};
    STMT.forEach(function (n) { at[n[0]] = n; });
    var hw = function (n) { return n[5] ? 35 : 23; };
    return {
      nodes: STMT.map(function (n) { return p + n[0]; }),
      edges: STMT_E.map(function (e) { return p + e[0] + '-' + e[1]; }),
      html: STMT.map(function (n) {
        var x = cx + n[2], y = cy + n[3];
        return I(p + n[0], x - hw(n), y - 23, '<span id="' + p + n[0] + 't">' + n[1] + '</span>', { cls: 'tcompilers-node ' + (n[5] ? 'tcompilers-wide ' : '') + n[4] + ' hidden' }) +
          I(p + n[0] + 'v', x + hw(n) - 4, y - 36, '–', { cls: 'tcompilers-val hidden' }) +
          I(p + n[0] + 'o', x - hw(n) - 12, y + 8, String(POST.indexOf(n[0]) + 1), { cls: 'tcompilers-ord hidden' });
      }).join(''),
      wires: STMT_E.map(function (e) {
        var f = at[e[0]], t = at[e[1]];
        return wire(p + e[0] + '-' + e[1], 'M ' + (cx + f[2]) + ' ' + (cy + f[3] + 23) + ' L ' + (cx + t[2]) + ' ' + (cy + t[3] - 23), { cls: 'tcompilers-edge', marker: 'none' });
      }).join('')
    };
  };

  var S = [];

  /* ======================= 4. A tree-walking interpreter ======================= */
  var TW_PRICE = 120, TW_QTY = 3, TW_OFF = 60;
  var TW_MUL = TW_PRICE * TW_QTY, TW_TOTAL = TW_MUL - TW_OFF;
  var TW_VAL = { price: TW_PRICE, qty: TW_QTY, mul: TW_MUL, c60: TW_OFF, sub: TW_TOTAL };
  if (TW_MUL !== 360 || TW_TOTAL !== 300 || POST.length !== 6) throw new Error('tree-walk: data');
  var TWT = stmtTree('tcompilers-tw-', 450, 112);
  var twSt = range(3).map(function (i) { return 'tcompilers-tw-s' + i; });
  var twEnv = ['price', 'qty', 'total'].map(function (v) { return 'tcompilers-tw-e' + v; });
  var TW_ALL = flat([twSt, 'tcompilers-tw-sl', TWT.nodes, TWT.nodes.map(function (id) { return id + 'v'; }), TWT.nodes.map(function (id) { return id + 'o'; }),
    'tcompilers-tw-env', twEnv, 'tcompilers-tw-n', 'tcompilers-tw-moral']);
  /* per step: statement, env rows, tree visited up to (count of POST), notes */
  var TW_ST = [
    { st: -1, env: 0, tree: false },
    { st: 0, env: 1, tree: false, n: ['blue', '<code>("set", "price", ("num", 120))</code>: a one-leaf tree. Its value goes straight into the environment.'] },
    { st: 1, env: 2, tree: false },
    { st: 2, env: 2, tree: true, ord: true, done: 0, n: ['purple', 'The numbers show the visiting order. A node can only be computed after <b>both children</b>.'] },
    { st: 2, env: 2, tree: true, ord: true, done: 1 },
    { st: 2, env: 2, tree: true, ord: true, done: 3 },
    { st: 2, env: 2, tree: true, ord: true, done: 5 },
    { st: 2, env: 3, tree: true, ord: true, done: 6 },
    { st: 2, env: 2, tree: true, ord: false, done: 3, bad: true, n: ['red', '<code>tax</code> is not in the environment: <b>NameError</b>, but only when this line runs. A program can carry this bug until the day the line executes.'] },
    { st: 2, env: 3, tree: true, ord: true, done: 6, moral: true, n: ['amber', 'One line, <b>6 node visits</b>, each one a Python function call, on every run. Simple to write; slow in a hot loop.'] }
  ];
  var twDraw = function (a, k) {
    var s = TW_ST[k], P = 'tcompilers-tw-';
    var on = [twSt, P + 'sl', P + 'env', twEnv.slice(0, s.env)];
    if (s.tree) {
      on.push(TWT.nodes);
      if (s.ord) on.push(TWT.nodes.map(function (id) { return id + 'o'; }));
      POST.slice(0, s.done).forEach(function (key) { if (key !== 'set') on.push(P + key + 'v'); });
      if (s.bad) on.push(P + 'c60v');
    }
    if (s.n) on.push(P + 'n');
    if (s.moral) on.push(P + 'moral');
    paint(a, TW_ALL, on);
    wires(a, TWT.edges, s.tree ? TWT.edges : []);
    twSt.forEach(function (id, i) { a.rm(id, 'tcompilers-on'); if (i === s.st) a.add(id, 'tcompilers-on'); });
    Object.keys(TW_VAL).forEach(function (key) { a.text(P + key + 'v', '= ' + TW_VAL[key]); tone(a, P + key + 'v', null); });
    a.text(P + 'c60t', s.bad ? 'tax' : '60'); tone(a, P + 'c60', s.bad ? 'red' : 'green');
    if (s.bad) { a.text(P + 'c60v', '?'); tone(a, P + 'c60v', 'red'); }
    TWT.nodes.forEach(function (id) { a.rm(id, 'glow'); });
    if (s.tree && s.done > 0 && s.done < 6 && !s.bad) a.add(P + POST[s.done - 1], 'glow');
    a.text(P + 'etotalv', String(TW_TOTAL));
    twEnv.forEach(function (id) { a.rm(id, 'glow'); });
    if (k === 1 || k === 2 || k === 7) a.add(twEnv[s.env - 1], 'glow');
    if (s.n) { tone(a, P + 'n', s.n[0]); a.text(P + 'nt', s.n[1]); }
  };
  S.push({
    level: 'mid', id: 'tree-walk', title: 'A Tree-Walking Interpreter', pillar: 'Run time', file: 'interp.py',
    tag: 'The simplest way to run a tree: one recursive <code>evaluate</code> function. It computes the <b>children first</b>, keeps variables in an <b>environment</b>, and finds some errors only when a line runs.',
    code: [
      'import operator',
      'def evaluate(node, env):',
      '    kind = node[0]',
      '    if kind == "num":',
      '        return node[1]',
      '    if kind == "name":',
      '        return env[node[1]]          # KeyError -> "name not defined"',
      '    if kind == "bin":',
      '        _, op, left, right = node',
      '        a = evaluate(left, env)      # children first',
      '        b = evaluate(right, env)',
      '        return OPS[op](a, b)',
      '    if kind == "set":',
      '        env[node[1]] = evaluate(node[2], env)',
      '',
      'OPS = {"+": operator.add, "-": operator.sub, "*": operator.mul}',
      'program = parse("price = 120\\nqty = 3\\ntotal = price * qty - 60")',
      'env = {}',
      'for stmt in program:',
      '    evaluate(stmt, env)',
      'print(env["total"])   # 300'
    ].join('\n'),
    html: svg(TWT.wires) +
      I('tcompilers-tw-sl', 20, 26, 'Program: 3 statements', { cls: 'tcompilers-cap hidden' }) +
      ['price = 120', 'qty = 3', 'total = price * qty - 60'].map(function (t, i) {
        return I(twSt[i], 20, 48 + i * 40, '<i>' + (i + 1) + '</i>' + t, { w: 250, h: 32, cls: 'tcompilers-ins gray hidden' });
      }).join('') +
      TWT.html +
      I('tcompilers-tw-env', 612, 40, '<div class="hd">environment</div>' +
        ['price', 'qty', 'total'].map(function (v) {
          return '<div class="tcompilers-kv tcompilers-envrow hidden" id="tcompilers-tw-e' + v + '"><i>' + v + '</i><b id="tcompilers-tw-e' + v + 'v">' + { price: TW_PRICE, qty: TW_QTY, total: TW_TOTAL }[v] + '</b></div>';
        }).join(''), { w: 170, h: 150, cls: 'tcompilers-box amber hidden' }) +
      I('tcompilers-tw-n', 20, 190, '<span id="tcompilers-tw-nt">–</span>', { w: 250, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-tw-moral', 'Walk the tree children first; values flow up to the root'),
    steps: [
      { line: [16, 17], say: 'The parser hands over a <b>list of statement trees</b>. The interpreter starts with an empty <b>environment</b>: a dict from names to values.', run: function (a) { twDraw(a, 0); }, wait: 3400 },
      { line: [3, 4, 12, 13], say: 'Statement 1 is an assignment. Evaluate the right side (<b>' + TW_PRICE + '</b>), then store it under <code>price</code>.', run: function (a) { twDraw(a, 1); }, wait: 3200 },
      { line: [12, 13, 18, 19], say: 'Statement 2 does the same: <code>qty</code> = <b>' + TW_QTY + '</b>.', run: function (a) { twDraw(a, 2); }, wait: 2800 },
      { line: [7, 8, 9, 10], say: 'Statement 3 has a real tree. <code>evaluate</code> calls itself on the <b>children first</b>, so it visits the nodes bottom-up, left to right.', run: function (a) { twDraw(a, 3); }, wait: 3600 },
      { line: [5, 6], say: 'A <code>name</code> node looks its value up in the environment: <code>price</code> → <b>' + TW_PRICE + '</b>.', run: function (a) { twDraw(a, 4); }, wait: 3200 },
      { line: [9, 10, 11], say: '<code>qty</code> → <b>' + TW_QTY + '</b>. Both children of <code>*</code> are ready, so it returns ' + TW_PRICE + ' × ' + TW_QTY + ' = <b>' + TW_MUL + '</b>.', run: function (a) { twDraw(a, 5); }, wait: 3400 },
      { line: [3, 4, 11], say: 'The number node gives <b>' + TW_OFF + '</b>, and <code>−</code> returns ' + TW_MUL + ' − ' + TW_OFF + ' = <b>' + TW_TOTAL + '</b>.', run: function (a) { twDraw(a, 6); }, wait: 3200 },
      { line: [12, 13, 20], say: 'The root stores the result: <code>total</code> = <b>' + TW_TOTAL + '</b>. The program is done.', run: function (a) { twDraw(a, 7); }, wait: 3000 },
      { line: [5, 6], say: 'If the source said <code>tax</code> instead of 60, nothing would complain until <code>evaluate</code> reached that node <b>at run time</b>.', run: function (a) { twDraw(a, 8); }, wait: 3800 },
      { line: [1, 9, 10], say: 'Tree-walkers are great for small languages, config files and prototypes. For speed, compile the tree to bytecode instead.', run: function (a) { twDraw(a, 9); }, wait: 3400 }
    ]
  });

  /* ======================= 5. Scopes and symbol tables ======================= */
  /* a tiny resolver, the same as the Python one, run here to prove the stage numbers */
  var resolver = function () {
    var scopes = [{}];
    var n = function (o) { return Object.keys(o).length; };
    return {
      enter: function () { scopes.push({}); }, leave: function () { scopes.pop(); },
      declare: function (x) { var s = scopes[scopes.length - 1]; if (!(x in s)) s[x] = n(s); },
      resolve: function (x) { for (var d = 0; d < scopes.length; d++) { var s = scopes[scopes.length - 1 - d]; if (x in s) return [d, s[x]]; } return null; }
    };
  };
  var SC = resolver();
  ['rate', 'fee', 'total'].forEach(SC.declare);
  SC.enter(); SC.declare('amount'); SC.declare('rate');
  var SC_RATE = SC.resolve('rate');
  SC.leave(); SC.enter(); SC.declare('amount');
  var SC_FEE = SC.resolve('fee'), SC_BONUS = SC.resolve('bonus');
  if (SC_RATE.join() !== '0,1' || SC_FEE.join() !== '1,1' || SC_BONUS !== null) throw new Error('scopes: data');
  var SC_SRC = ['rate = 10', 'def fee(amount):', '  rate = 5', '  return amount * rate // 100', 'def total(amount):', '  return amount + fee(amount) + bonus'];
  var scL = range(6).map(function (i) { return 'tcompilers-sc-l' + i; });
  var SC_ALL = flat([scL, 'tcompilers-sc-sl', 'tcompilers-sc-g', 'tcompilers-sc-f', 'tcompilers-sc-t', 'tcompilers-sc-fr', 'tcompilers-sc-n', 'tcompilers-sc-moral']);
  var scChips = ['tcompilers-sc-grate', 'tcompilers-sc-gfee', 'tcompilers-sc-gtotal', 'tcompilers-sc-famount', 'tcompilers-sc-frate', 'tcompilers-sc-tamount'];
  var SC_W = ['tcompilers-sc-w0', 'tcompilers-sc-w1', 'tcompilers-sc-w2'];
  var SC_ST = [
    { line: -1, sc: [] },
    { line: 0, sc: ['g'] },
    { line: 2, sc: ['g', 'f'], hot: ['tcompilers-sc-frate'] },
    { line: 3, sc: ['g', 'f'], hot: ['tcompilers-sc-frate'], w: [0], n: ['green', '<code>rate</code> on line 4 → <b>depth ' + SC_RATE[0] + ', slot ' + SC_RATE[1] + '</b>: the local one (5). The global <code>rate</code> is hidden here.'] },
    { line: 4, sc: ['g', 'f', 't'], dimF: true },
    { line: 5, sc: ['g', 'f', 't'], dimF: true, hot: ['tcompilers-sc-gfee'], w: [1], n: ['blue', '<code>fee</code> is not local to <code>total</code>. One scope out: <b>depth ' + SC_FEE[0] + ', slot ' + SC_FEE[1] + '</b> in the global scope.'] },
    { line: 5, sc: ['g', 'f', 't'], dimF: true, bad: true, w: [2], n: ['red', '<code>bonus</code>: not in <code>total</code>, not in global. <b>Error: undefined name \'bonus\' (line 6)</b>, reported before anything runs.'] },
    { line: 3, sc: ['g', 'f'], fr: true, n: ['purple', 'A call to <code>fee</code> gets a small array: slot 0 = <code>amount</code>, slot 1 = <code>rate</code>. Reading slot 1 is an index, not a dict lookup.'] },
    { line: 5, sc: ['g', 'f', 't'], dimF: true, n: ['amber', 'Python itself reports <code>bonus</code> only when line 6 runs. Java, Go and Rust reject it at <b>compile time</b>.'] },
    { line: -1, sc: ['g', 'f', 't'], moral: true }
  ];
  var scDraw = function (a, k) {
    var s = SC_ST[k], P = 'tcompilers-sc-';
    var on = [scL, P + 'sl', s.sc.map(function (x) { return P + x; })];
    if (s.fr) on.push(P + 'fr');
    if (s.n) on.push(P + 'n');
    if (s.moral) on.push(P + 'moral');
    paint(a, SC_ALL, on);
    wires(a, SC_W, (s.w || []).map(function (i) { return SC_W[i]; }));
    scL.forEach(function (id, i) { a.rm(id, 'tcompilers-on'); if (i === s.line) a.add(id, 'tcompilers-on'); });
    scChips.forEach(function (id) { a.rm(id, 'glow'); });
    (s.hot || []).forEach(function (id) { a.add(id, 'glow'); });
    a.rm(P + 'f', 'dim'); if (s.dimF) a.add(P + 'f', 'dim');
    tone(a, P + 'l5', s.bad ? 'red' : 'gray');
    if (s.n) { tone(a, P + 'n', s.n[0]); a.text(P + 'nt', s.n[1]); }
  };
  var chip = function (id, name, slot, t) { return '<span class="tcompilers-slot ' + t + '" id="' + id + '"><b>' + name + '</b><i>slot ' + slot + '</i></span>'; };
  S.push({
    level: 'mid', id: 'scopes', title: 'Scopes and Symbol Tables', pillar: 'Meaning', file: 'resolve.py',
    tag: 'A <b>resolver</b> walks the tree with a <b>stack of scopes</b> and decides, once, what every name refers to. Names become <b>(depth, slot)</b> pairs, and undefined names are caught before the program runs.',
    code: [
      'class Resolver:',
      '    def __init__(self):',
      '        self.scopes = [{}]                  # start with the global scope',
      '    def enter(self):',
      '        self.scopes.append({})',
      '    def leave(self):',
      '        self.scopes.pop()',
      '    def declare(self, name):',
      '        scope = self.scopes[-1]',
      '        scope.setdefault(name, len(scope))  # next free slot',
      '    def resolve(self, name):',
      '        for depth, scope in enumerate(reversed(self.scopes)):',
      '            if name in scope:',
      '                return depth, scope[name]   # 0 = innermost',
      '        raise NameError(f"undefined name {name!r}")',
      '',
      'r = Resolver()',
      'for name in ("rate", "fee", "total"):',
      '    r.declare(name)',
      'r.enter(); r.declare("amount"); r.declare("rate")',
      'print(r.resolve("rate"))     # (0, 1)  local rate',
      'r.leave(); r.enter(); r.declare("amount")',
      'print(r.resolve("fee"))      # (1, 1)  global fee',
      'r.resolve("bonus")           # NameError before running'
    ].join('\n'),
    html: svg(
      wire('tcompilers-sc-w0', 'M 332 158 C 350 158, 350 222, 362 222', { cls: 'tcompilers-edge' }) +
      wire('tcompilers-sc-w1', 'M 680 160 C 680 130, 520 130, 505 106', { cls: 'tcompilers-edge' }) +
      wire('tcompilers-sc-w2', 'M 690 160 C 760 120, 760 80, 740 64', { cls: 'tcompilers-edge dashed' })) +
      I('tcompilers-sc-sl', 20, 20, 'Source being resolved', { cls: 'tcompilers-cap hidden' }) +
      SC_SRC.map(function (t, i) {
        return I(scL[i], 20, 42 + i * 34, '<i>' + (i + 1) + '</i>' + t.replace(/ /g, '&nbsp;'), { w: 310, h: 28, cls: 'tcompilers-ins gray hidden' });
      }).join('') +
      I('tcompilers-sc-g', 360, 20, '<div class="hd">global scope</div><div class="tcompilers-slots">' + chip('tcompilers-sc-grate', 'rate', 0, 'blue') + chip('tcompilers-sc-gfee', 'fee', 1, 'blue') + chip('tcompilers-sc-gtotal', 'total', 2, 'blue') + '</div>', { w: 420, h: 96, cls: 'tcompilers-box blue hidden' }) +
      I('tcompilers-sc-f', 360, 160, '<div class="hd">fee( ) scope</div><div class="tcompilers-slots">' + chip('tcompilers-sc-famount', 'amount', 0, 'green') + chip('tcompilers-sc-frate', 'rate', 1, 'green') + '</div>', { w: 200, h: 120, cls: 'tcompilers-box green hidden' }) +
      I('tcompilers-sc-t', 580, 160, '<div class="hd">total( ) scope</div><div class="tcompilers-slots">' + chip('tcompilers-sc-tamount', 'amount', 0, 'purple') + '</div>', { w: 200, h: 120, cls: 'tcompilers-box purple hidden' }) +
      I('tcompilers-sc-fr', 580, 160, '<div class="hd">fee frame</div><div class="tcompilers-frame"><span><i>0</i>amount</span><span><i>1</i>rate = 5</span></div>', { w: 200, h: 120, cls: 'tcompilers-box amber hidden' }) +
      I('tcompilers-sc-n', 20, 292, '<span id="tcompilers-sc-nt">–</span>', { w: 760, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-sc-moral', 'Resolve each name once: walk out through the scopes to (depth, slot)'),
    steps: [
      { line: [16], say: 'Two variables are called <code>rate</code>, and <code>bonus</code> is never defined. Before anything runs, a <b>resolver</b> works out what every name means.', run: function (a) { scDraw(a, 0); }, wait: 3600 },
      { line: [1, 2, 7, 8, 9, 17, 18], say: 'The resolver keeps a <b>stack of scopes</b>. The global scope declares <code>rate</code>, <code>fee</code> and <code>total</code>, each with a <b>slot number</b>.', run: function (a) { scDraw(a, 1); }, wait: 3600 },
      { line: [3, 4, 19], say: 'Entering <code>fee</code> pushes a new scope. <code>amount</code> gets slot 0; the local <code>rate</code> gets slot 1 and <b>shadows</b> the global one.', run: function (a) { scDraw(a, 2); }, wait: 3800 },
      { line: [10, 11, 12, 13, 20], say: 'To resolve a name, search from the <b>innermost</b> scope outwards. <code>rate</code> is found at once, in <code>fee</code>’s own scope.', run: function (a) { scDraw(a, 3); }, wait: 3800 },
      { line: [5, 6, 21], say: 'Leaving <code>fee</code> pops its scope. Entering <code>total</code> pushes a fresh one with its own <code>amount</code>, slot 0.', run: function (a) { scDraw(a, 4); }, wait: 3400 },
      { line: [11, 12, 13, 22], say: '<code>fee</code> is not declared in <code>total</code>, so the search moves one scope out and finds it in the global scope.', run: function (a) { scDraw(a, 5); }, wait: 3600 },
      { line: [14, 23], say: '<code>bonus</code> is in no scope at all. The resolver reports it <b>with its line</b>, before a single instruction runs.', run: function (a) { scDraw(a, 6); }, wait: 3800 },
      { line: [9], say: 'Slots pay off at run time: locals live in an array, read <b>by index</b>. CPython does the same; its <code>LOAD_FAST</code> instruction reads a local by index.', run: function (a) { scDraw(a, 7); }, wait: 4000 },
      { line: [14], say: 'When the check happens is a language choice. A resolver like this one moves the error from run time to <b>before</b> run time.', run: function (a) { scDraw(a, 8); }, wait: 3600 },
      { line: [10, 11, 12, 13], say: 'Scopes, shadowing and “undefined name” errors all come from this one small search.', run: function (a) { scDraw(a, 9); }, wait: 3000 }
    ]
  });

  /* ======================= 6. Compiling to bytecode ======================= */
  var BC = { price: ['LOAD', 'price'], qty: ['LOAD', 'qty'], mul: ['MUL', ''], c60: ['PUSH', '60'], sub: ['SUB', ''], set: ['STORE', 'total'] };
  var BC_LIST = POST.map(function (key) { return BC[key]; });
  var BC_OP = { LOAD: 1, PUSH: 2, MUL: 3, SUB: 4, STORE: 5 }, BC_NAMES = ['price', 'qty', 'total'], BC_CONST = [60];
  var BC_BYTES = flat(BC_LIST.map(function (ins) {
    var arg = ins[0] === 'PUSH' ? BC_CONST.indexOf(+ins[1]) : ins[1] ? BC_NAMES.indexOf(ins[1]) : 0;
    return [BC_OP[ins[0]], arg];
  }));
  /* run the list on a stack to prove it matches the tree-walker, and keep the stack after each instruction */
  var BC_STACKS = (function () {
    var st = [], env = { price: TW_PRICE, qty: TW_QTY }, out = [];
    BC_LIST.forEach(function (ins) {
      var b, c;
      if (ins[0] === 'LOAD') st.push(env[ins[1]]);
      else if (ins[0] === 'PUSH') st.push(+ins[1]);
      else if (ins[0] === 'MUL') { c = st.pop(); b = st.pop(); st.push(b * c); }
      else if (ins[0] === 'SUB') { c = st.pop(); b = st.pop(); st.push(b - c); }
      else if (ins[0] === 'STORE') env[ins[1]] = st.pop();
      out.push(st.slice());
    });
    out.env = env;
    return out;
  })();
  if (BC_BYTES.join() !== '1,0,1,1,3,0,2,0,4,0,5,2' || BC_STACKS.env.total !== TW_TOTAL || BC_STACKS[3].join() !== '360,60') throw new Error('bytecode: data');
  var BCT = stmtTree('tcompilers-bc-', 190, 96);
  var bcIns = range(6).map(function (i) { return 'tcompilers-bc-i' + i; });
  var bcStk = range(6).map(function (i) { return 'tcompilers-bc-k' + i; });
  var BC_ALL = flat([BCT.nodes, BCT.nodes.map(function (id) { return id + 'o'; }), 'tcompilers-bc-il', bcIns, 'tcompilers-bc-sl', bcStk, 'tcompilers-bc-tab', 'tcompilers-bc-bytes', 'tcompilers-bc-n', 'tcompilers-bc-moral']);
  var BC_NOTE = [
    ['gray', 'The VM wants a flat list it can step through with a counter. No recursion, no tree.'],
    ['blue', 'A leaf that is a name becomes <code>LOAD price</code>: push its value on the stack.'],
    ['blue', 'The second child: <code>LOAD qty</code>.'],
    ['purple', 'Both operands will be on the stack, so <code>*</code> becomes a plain <code>MUL</code>: <b>children first, operator last</b>.'],
    ['green', 'A constant leaf becomes <code>PUSH 60</code>.'],
    ['purple', 'Then <code>SUB</code> for the <code>−</code> node.'],
    ['red', 'The root stores the result: <code>STORE total</code>. Six instructions, in post-order.'],
    ['amber', 'The stack after each instruction. The order the compiler chose is exactly what a stack machine needs (reverse Polish notation).'],
    ['amber', 'Names and constants go into tables; each instruction is an <b>opcode byte + an index byte</b>. 6 instructions → <b>' + BC_BYTES.length + ' bytes</b>.'],
    ['purple', 'CPython does this for every module. Recent versions show <code>LOAD_NAME</code>, <code>BINARY_OP</code> and <code>STORE_NAME</code> for this line; names vary between versions.']
  ];
  var bcDraw = function (a, k) {
    var P = 'tcompilers-bc-', n = Math.min(k, 6);
    var on = [BCT.nodes, P + 'il', bcIns.slice(0, n), P + 'n'];
    if (k >= 1 && k <= 6) on.push(POST.slice(0, n).map(function (key) { return P + key + 'o'; }));
    if (k === 7) on.push(P + 'sl', bcStk);
    if (k >= 8) on.push(P + 'tab', P + 'bytes');
    if (k === 9) on.push(P + 'moral');
    paint(a, BC_ALL, on);
    wires(a, BCT.edges, BCT.edges);
    BCT.nodes.forEach(function (id) { a.rm(id, 'glow'); });
    if (k >= 1 && k <= 6) a.add(P + POST[k - 1], 'glow');
    bcIns.forEach(function (id, i) { a.rm(id, 'tcompilers-on'); if (k >= 1 && k <= 6 && i === k - 1) a.add(id, 'tcompilers-on'); });
    tone(a, P + 'n', BC_NOTE[k][0]); a.text(P + 'nt', BC_NOTE[k][1]);
  };
  S.push({
    level: 'mid', id: 'bytecode', title: 'Compiling to Bytecode', pillar: 'Back end', file: 'emit.py',
    tag: 'The compiler walks the tree <b>children first</b> and writes one small instruction per node. The result is a flat list a stack machine can run with a simple loop, and it packs into a few bytes.',
    code: [
      'OPCODE = {"+": "ADD", "-": "SUB", "*": "MUL"}',
      '',
      'def emit(node, out):',
      '    kind = node[0]',
      '    if kind == "num":',
      '        out.append(("PUSH", node[1]))',
      '    elif kind == "name":',
      '        out.append(("LOAD", node[1]))',
      '    elif kind == "bin":',
      '        _, op, left, right = node',
      '        emit(left, out)               # left value on the stack',
      '        emit(right, out)              # then the right value',
      '        out.append((OPCODE[op], None))  # then combine them',
      '    elif kind == "set":',
      '        emit(node[2], out)',
      '        out.append(("STORE", node[1]))',
      '',
      'out = []',
      'emit(parse_stmt("total = price * qty - 60"), out)',
      '# LOAD price, LOAD qty, MUL, PUSH 60, SUB, STORE total',
      '',
      'import dis',
      'dis.dis(compile("total = price * qty - 60", "<demo>", "exec"))'
    ].join('\n'),
    html: svg(BCT.wires) +
      BCT.html +
      I('tcompilers-bc-il', 380, 20, 'Instructions out', { cls: 'tcompilers-cap hidden' }) +
      BC_LIST.map(function (ins, i) {
        return I(bcIns[i], 380, 42 + i * 34, '<i>' + i + '</i>' + ins[0] + (ins[1] ? ' <em>' + ins[1] + '</em>' : ''), { w: 170, h: 28, cls: 'tcompilers-ins ' + { LOAD: 'blue', PUSH: 'green', MUL: 'purple', SUB: 'purple', STORE: 'red' }[ins[0]] + ' hidden' });
      }).join('') +
      I('tcompilers-bc-sl', 572, 20, 'Stack after it', { cls: 'tcompilers-cap hidden' }) +
      BC_STACKS.map(function (st, i) {
        return I(bcStk[i], 572, 42 + i * 34, '[' + st.join(', ') + ']', { w: 140, h: 28, cls: 'tcompilers-ins amber hidden' });
      }).join('') +
      I('tcompilers-bc-tab', 572, 42, '<div class="hd">tables</div><div class="tcompilers-kv"><i>names</i><b>price qty total</b></div><div class="tcompilers-kv"><i>consts</i><b>60</b></div><div class="tcompilers-kv"><i>opcodes</i><b>LOAD=1 PUSH=2 …</b></div>', { w: 210, cls: 'tcompilers-box gray hidden' }) +
      I('tcompilers-bc-bytes', 380, 252, '<span class="tcompilers-cap">bytes</span> <code>' + BC_BYTES.join(' ') + '</code>', { w: 400, cls: 'tcompilers-box green hidden' }) +
      I('tcompilers-bc-n', 20, 330, '<span id="tcompilers-bc-nt">–</span>', { w: 760, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-bc-moral', 'Post-order walk of the tree = instructions for a stack machine'),
    steps: [
      { line: [2, 18], say: 'A tree is easy to build but slow to walk. The compiler flattens it into a <b>list of small instructions</b> for a stack machine.', run: function (a) { bcDraw(a, 0); }, wait: 3400 },
      { line: [6, 7, 10], say: 'Like the interpreter, it starts with the deepest left leaf. Instead of computing, it <b>writes</b> an instruction: <code>LOAD price</code>.', run: function (a) { bcDraw(a, 1); }, wait: 3400 },
      { line: [6, 7, 11], say: 'The right leaf: <code>LOAD qty</code>.', run: function (a) { bcDraw(a, 2); }, wait: 2600 },
      { line: [8, 9, 12], say: 'After both children comes the operator: <code>MUL</code>. When it runs, its two inputs will already be on the stack.', run: function (a) { bcDraw(a, 3); }, wait: 3400 },
      { line: [4, 5], say: 'The constant becomes <code>PUSH 60</code>.', run: function (a) { bcDraw(a, 4); }, wait: 2600 },
      { line: [12], say: 'Then <code>SUB</code> for the minus node.', run: function (a) { bcDraw(a, 5); }, wait: 2600 },
      { line: [13, 14, 15, 19], say: 'Last, the root: <code>STORE total</code>. The tree became <b>6 instructions</b>.', run: function (a) { bcDraw(a, 6); }, wait: 3000 },
      { line: [19], say: 'Trace the stack: 120, then 120 and 3, then 360, then 360 and 60, then 300, then empty. The value ends up in <code>total</code>.', run: function (a) { bcDraw(a, 7); }, wait: 4000 },
      { line: [0, 19], say: 'To store it, names and constants go into tables, and each instruction becomes two bytes: an opcode and an index. CPython uses two-byte units too.', run: function (a) { bcDraw(a, 8); }, wait: 4000 },
      { line: [21, 22], say: 'Run <code>dis.dis</code> on the same line to see the real thing. The shape is the same: load, load, operate, load, operate, store.', run: function (a) { bcDraw(a, 9); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tree-walk': {
      facts: [['Tree-walking interpreter', 'Runs the AST directly with a recursive evaluate function'], ['Environment', 'A map from names to current values'],
        ['Post-order', 'Visit children before their parent'], ['Run-time error', 'An error found only when the faulty line actually runs']],
      pitfalls: ['Re-parsing source on every call instead of keeping the tree.',
        'Using Python’s own recursion for deep trees: very deep nesting hits the recursion limit (<code>RecursionError</code>).',
        'Letting a <code>KeyError</code> escape as the user-facing message instead of “name \'tax\' is not defined (line 3)”.'],
      uses: ['Small rule engines, formula fields and template languages.', 'Teaching languages and quick prototypes of a new language.',
        'Early versions of several real interpreters were tree-walkers before moving to bytecode for speed.'],
      interview: [{ q: 'Why are tree-walking interpreters usually slower than bytecode VMs?', a: 'Each node visit is a function call with type checks and pointer chasing through scattered memory. Bytecode is a compact array the VM steps through in a tight loop.' },
        { q: 'Where do variables live in a tree-walker?', a: 'In an environment: a dictionary (or chain of dictionaries for nested scopes) from names to values, passed into evaluate.' }]
    },
    'scopes': {
      facts: [['Scope', 'The region of code where a name is visible'], ['Symbol table', 'The table of declared names in one scope (here: name → slot)'],
        ['Shadowing', 'An inner declaration hides an outer one with the same name'], ['Lexical scope', 'Visibility follows the nesting of the source text, not the call order']],
      pitfalls: ['Resolving names at run time by searching dictionaries on every access: correct but slow.',
        'Forgetting that a closure keeps a reference to an outer variable, so the outer scope must live on after the function returns.',
        'Surprise shadowing: a local with the same name as a global makes the global invisible in that function. In Python, assigning to a name anywhere in a function makes it local for the whole function.'],
      uses: ['IDE features: “go to definition”, rename symbol and unused-variable warnings all use a resolver.', 'Linters that catch undefined names before tests run (for example pyflakes).',
        'Compilers turning locals into register or stack slots.'],
      interview: [{ q: 'What does “lexical scope” mean?', a: 'A name refers to the declaration found by looking outward through the nested blocks of the source code, regardless of who called the function.' },
        { q: 'Why does Python raise UnboundLocalError for <code>x += 1</code> inside a function when a global x exists?', a: 'Because x is assigned in the function, the compiler treats it as local everywhere in that function, so reading it before the assignment fails. Use <code>global x</code> or pass it in.' }]
    },
    'bytecode': {
      facts: [['Bytecode', 'A compact instruction list for a virtual machine'], ['Opcode', 'The number that says which instruction it is'],
        ['Operand', 'The argument, often an index into a names or constants table'], ['Stack machine', 'Instructions take inputs from and push results onto a stack'],
        ['.pyc', 'CPython’s cached bytecode file in __pycache__']],
      pitfalls: ['Treating CPython bytecode as stable: it changes between versions, and .pyc files are tied to one version.',
        'Emitting the operator before its operands: a stack machine needs both inputs pushed first.',
        'Copying large constants into every instruction instead of storing them once in a constants table.'],
      uses: ['Python, Java (JVM), C# (.NET IL), Lua and WebAssembly all use a bytecode-like format.', 'Debuggers and coverage tools map bytecode offsets back to source lines.',
        'Reading <code>dis</code> output to understand what a line of Python really costs.'],
      interview: [{ q: 'Why compile to bytecode instead of walking the AST?', a: 'Bytecode is flat and compact, so the VM loop runs it with fewer calls and better cache use. It can also be cached on disk and optimized once.' },
        { q: 'In what order does a stack-machine compiler emit a binary operation?', a: 'Left operand code, right operand code, then the operator: a post-order walk of the tree.' }]
    }
  });
})();
