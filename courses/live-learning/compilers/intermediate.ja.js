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
    { st: 0, env: 1, tree: false, n: ['blue', '<code>("set", "price", ("num", 120))</code>：葉が 1 つだけの木です。その値はそのまま環境に入ります。'] },
    { st: 1, env: 2, tree: false },
    { st: 2, env: 2, tree: true, ord: true, done: 0, n: ['purple', '数字は訪問の順番です。ノードは<b>子が両方</b>そろってからでないと計算できません。'] },
    { st: 2, env: 2, tree: true, ord: true, done: 1 },
    { st: 2, env: 2, tree: true, ord: true, done: 3 },
    { st: 2, env: 2, tree: true, ord: true, done: 5 },
    { st: 2, env: 3, tree: true, ord: true, done: 6 },
    { st: 2, env: 2, tree: true, ord: false, done: 3, bad: true, n: ['red', '<code>tax</code> は環境にありません。<b>NameError</b> ですが、この行が実行されたときに初めて出ます。その行が動く日まで、プログラムはこのバグを抱えたままになりえます。'] },
    { st: 2, env: 3, tree: true, ord: true, done: 6, moral: true, n: ['amber', '1 行で <b>6 回のノード訪問</b>、それぞれが Python の関数呼び出しで、実行のたびに発生します。書くのは簡単ですが、ホットなループでは遅いです。'] }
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
    level: 'mid', id: 'tree-walk', title: '木をたどるインタプリタ', pillar: '実行時', file: 'interp.py',
    tag: '木を実行するいちばん簡単な方法は、再帰する <code>evaluate</code> 関数 1 つです。<b>子を先に</b>計算し、変数を<b>環境</b>に持ち、一部のエラーは行が実行されたときに初めて見つかります。',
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
      I('tcompilers-tw-sl', 20, 26, 'プログラム：3 つの文', { cls: 'tcompilers-cap hidden' }) +
      ['price = 120', 'qty = 3', 'total = price * qty - 60'].map(function (t, i) {
        return I(twSt[i], 20, 48 + i * 40, '<i>' + (i + 1) + '</i>' + t, { w: 250, h: 32, cls: 'tcompilers-ins gray hidden' });
      }).join('') +
      TWT.html +
      I('tcompilers-tw-env', 612, 40, '<div class="hd">環境</div>' +
        ['price', 'qty', 'total'].map(function (v) {
          return '<div class="tcompilers-kv tcompilers-envrow hidden" id="tcompilers-tw-e' + v + '"><i>' + v + '</i><b id="tcompilers-tw-e' + v + 'v">' + { price: TW_PRICE, qty: TW_QTY, total: TW_TOTAL }[v] + '</b></div>';
        }).join(''), { w: 170, h: 150, cls: 'tcompilers-box amber hidden' }) +
      I('tcompilers-tw-n', 20, 190, '<span id="tcompilers-tw-nt">–</span>', { w: 250, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-tw-moral', '子を先にたどり、値は根へ流れ上がる'),
    steps: [
      { line: [16, 17], say: '構文解析器が<b>文の木のリスト</b>を渡します。インタプリタは空の<b>環境</b>、つまり名前から値への辞書で始めます。', run: function (a) { twDraw(a, 0); }, wait: 3400 },
      { line: [3, 4, 12, 13], say: '文 1 は代入です。右辺を評価し（<b>' + TW_PRICE + '</b>）、それを <code>price</code> の名前で保存します。', run: function (a) { twDraw(a, 1); }, wait: 3200 },
      { line: [12, 13, 18, 19], say: '文 2 も同じです：<code>qty</code> = <b>' + TW_QTY + '</b>.', run: function (a) { twDraw(a, 2); }, wait: 2800 },
      { line: [7, 8, 9, 10], say: '文 3 は本物の木です。<code>evaluate</code> は<b>子を先に</b>自分自身で評価するので、ノードを下から上へ、左から右へ訪れます。', run: function (a) { twDraw(a, 3); }, wait: 3600 },
      { line: [5, 6], say: '<code>name</code> ノードは環境から値を探します：<code>price</code> → <b>' + TW_PRICE + '</b>.', run: function (a) { twDraw(a, 4); }, wait: 3200 },
      { line: [9, 10, 11], say: '<code>qty</code> → <b>' + TW_QTY + '</b>。<code>*</code> の子が両方そろったので、返す値は ' + TW_PRICE + ' × ' + TW_QTY + ' = <b>' + TW_MUL + '</b>.', run: function (a) { twDraw(a, 5); }, wait: 3400 },
      { line: [3, 4, 11], say: '数のノードは <b>' + TW_OFF + '</b> を返し、<code>−</code> は次を返します： ' + TW_MUL + ' − ' + TW_OFF + ' = <b>' + TW_TOTAL + '</b>.', run: function (a) { twDraw(a, 6); }, wait: 3200 },
      { line: [12, 13, 20], say: '根が結果を保存します：<code>total</code> = <b>' + TW_TOTAL + '</b>。プログラムはこれで終わりです。', run: function (a) { twDraw(a, 7); }, wait: 3000 },
      { line: [5, 6], say: 'ソースが 60 ではなく <code>tax</code> だったら、<code>evaluate</code> が<b>実行時に</b>そのノードに着くまで、何も文句を言いません。', run: function (a) { twDraw(a, 8); }, wait: 3800 },
      { line: [1, 9, 10], say: '木をたどる方式は、小さな言語、設定ファイル、試作に最適です。速さが必要なら、木をバイトコードにコンパイルします。', run: function (a) { twDraw(a, 9); }, wait: 3400 }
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
    { line: 3, sc: ['g', 'f'], hot: ['tcompilers-sc-frate'], w: [0], n: ['green', '4 行目の <code>rate</code> → <b>深さ ' + SC_RATE[0] + '、スロット ' + SC_RATE[1] + '</b>：ローカルのほう（5）です。ここではグローバルの <code>rate</code> は隠れています。'] },
    { line: 4, sc: ['g', 'f', 't'], dimF: true },
    { line: 5, sc: ['g', 'f', 't'], dimF: true, hot: ['tcompilers-sc-gfee'], w: [1], n: ['blue', '<code>fee</code> は <code>total</code> のローカルではありません。1 つ外のスコープ：<b>深さ ' + SC_FEE[0] + '、スロット ' + SC_FEE[1] + '</b>、グローバルスコープです。'] },
    { line: 5, sc: ['g', 'f', 't'], dimF: true, bad: true, w: [2], n: ['red', '<code>bonus</code>：<code>total</code> にもグローバルにもありません。<b>Error: undefined name \'bonus\' (line 6)</b>。何かが動く前に報告されます。'] },
    { line: 3, sc: ['g', 'f'], fr: true, n: ['purple', '<code>fee</code> の呼び出しには小さな配列が渡されます：スロット 0 = <code>amount</code>、スロット 1 = <code>rate</code>。スロット 1 の読み出しは辞書の検索ではなく添字アクセスです。'] },
    { line: 5, sc: ['g', 'f', 't'], dimF: true, n: ['amber', 'Python 自身は、6 行目が実行されたときに初めて <code>bonus</code> を報告します。Java、Go、Rust は<b>コンパイル時</b>に拒否します。'] },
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
  var chip = function (id, name, slot, t) { return '<span class="tcompilers-slot ' + t + '" id="' + id + '"><b>' + name + '</b><i>スロット ' + slot + '</i></span>'; };
  S.push({
    level: 'mid', id: 'scopes', title: 'スコープと記号表', pillar: '意味', file: 'resolve.py',
    tag: '<b>リゾルバ</b>は<b>スコープのスタック</b>を持って木をたどり、どの名前が何を指すかを一度だけ決めます。名前は<b>（深さ, スロット）</b>の組になり、未定義の名前はプログラムが動く前に見つかります。',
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
      I('tcompilers-sc-sl', 20, 20, '解決中のソース', { cls: 'tcompilers-cap hidden' }) +
      SC_SRC.map(function (t, i) {
        return I(scL[i], 20, 42 + i * 34, '<i>' + (i + 1) + '</i>' + t.replace(/ /g, '&nbsp;'), { w: 310, h: 28, cls: 'tcompilers-ins gray hidden' });
      }).join('') +
      I('tcompilers-sc-g', 360, 20, '<div class="hd">グローバルスコープ</div><div class="tcompilers-slots">' + chip('tcompilers-sc-grate', 'rate', 0, 'blue') + chip('tcompilers-sc-gfee', 'fee', 1, 'blue') + chip('tcompilers-sc-gtotal', 'total', 2, 'blue') + '</div>', { w: 420, h: 96, cls: 'tcompilers-box blue hidden' }) +
      I('tcompilers-sc-f', 360, 160, '<div class="hd">fee( ) のスコープ</div><div class="tcompilers-slots">' + chip('tcompilers-sc-famount', 'amount', 0, 'green') + chip('tcompilers-sc-frate', 'rate', 1, 'green') + '</div>', { w: 200, h: 120, cls: 'tcompilers-box green hidden' }) +
      I('tcompilers-sc-t', 580, 160, '<div class="hd">total( ) のスコープ</div><div class="tcompilers-slots">' + chip('tcompilers-sc-tamount', 'amount', 0, 'purple') + '</div>', { w: 200, h: 120, cls: 'tcompilers-box purple hidden' }) +
      I('tcompilers-sc-fr', 580, 160, '<div class="hd">fee のフレーム</div><div class="tcompilers-frame"><span><i>0</i>amount</span><span><i>1</i>rate = 5</span></div>', { w: 200, h: 120, cls: 'tcompilers-box amber hidden' }) +
      I('tcompilers-sc-n', 20, 292, '<span id="tcompilers-sc-nt">–</span>', { w: 760, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-sc-moral', '名前は一度だけ解決する：スコープを外へたどって（深さ, スロット）へ'),
    steps: [
      { line: [16], say: '<code>rate</code> という変数が 2 つあり、<code>bonus</code> はどこでも定義されていません。何かが動く前に、<b>リゾルバ</b>がすべての名前の意味を突き止めます。', run: function (a) { scDraw(a, 0); }, wait: 3600 },
      { line: [1, 2, 7, 8, 9, 17, 18], say: 'リゾルバは<b>スコープのスタック</b>を持ちます。グローバルスコープが <code>rate</code>、<code>fee</code>、<code>total</code> を宣言し、それぞれに<b>スロット番号</b>が付きます。', run: function (a) { scDraw(a, 1); }, wait: 3600 },
      { line: [3, 4, 19], say: '<code>fee</code> に入ると新しいスコープを積みます。<code>amount</code> はスロット 0、ローカルの <code>rate</code> はスロット 1 になり、グローバルのものを<b>隠します</b>（シャドーイング）。', run: function (a) { scDraw(a, 2); }, wait: 3800 },
      { line: [10, 11, 12, 13, 20], say: '名前を解決するには、<b>いちばん内側</b>のスコープから外へ探します。<code>rate</code> は <code>fee</code> 自身のスコープですぐ見つかります。', run: function (a) { scDraw(a, 3); }, wait: 3800 },
      { line: [5, 6, 21], say: '<code>fee</code> を出るとそのスコープを取り除きます。<code>total</code> に入ると、自分の <code>amount</code>（スロット 0）を持つ新しいスコープを積みます。', run: function (a) { scDraw(a, 4); }, wait: 3400 },
      { line: [11, 12, 13, 22], say: '<code>fee</code> は <code>total</code> の中では宣言されていないので、探索は 1 つ外のスコープへ進み、グローバルスコープで見つけます。', run: function (a) { scDraw(a, 5); }, wait: 3600 },
      { line: [14, 23], say: '<code>bonus</code> はどのスコープにもありません。リゾルバは命令が 1 つも動く前に、<b>行番号付きで</b>報告します。', run: function (a) { scDraw(a, 6); }, wait: 3800 },
      { line: [9], say: 'スロットは実行時に効きます。ローカル変数は配列に置かれ、<b>添字で</b>読まれます。CPython も同じで、<code>LOAD_FAST</code> 命令はローカル変数を添字で読みます。', run: function (a) { scDraw(a, 7); }, wait: 4000 },
      { line: [14], say: 'いつ検査するかは言語の選択です。このようなリゾルバは、エラーを実行時から実行<b>前</b>へ移します。', run: function (a) { scDraw(a, 8); }, wait: 3600 },
      { line: [10, 11, 12, 13], say: 'スコープも、シャドーイングも、「未定義の名前」エラーも、すべてこの小さな探索から生まれます。', run: function (a) { scDraw(a, 9); }, wait: 3000 }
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
    ['gray', 'VM が欲しいのは、カウンタで順に進める平らなリストです。再帰も木もいりません。'],
    ['blue', '名前の葉は <code>LOAD price</code> になります。その値をスタックに積む命令です。'],
    ['blue', '2 つ目の子：<code>LOAD qty</code>。'],
    ['purple', 'オペランドは両方ともスタックに載るので、<code>*</code> はただの <code>MUL</code> になります。<b>子が先、演算子が最後</b>です。'],
    ['green', '定数の葉は <code>PUSH 60</code> になります。'],
    ['purple', '次に <code>−</code> ノードの <code>SUB</code>。'],
    ['red', '根が結果を保存します：<code>STORE total</code>。後順で 6 命令です。'],
    ['amber', '各命令の後のスタックです。コンパイラが選んだ順番は、スタックマシンが必要とする順番そのもの（逆ポーランド記法）です。'],
    ['amber', '名前と定数は表に入り、各命令は<b>オペコード 1 バイト + 添字 1 バイト</b>になります。6 命令 → <b>' + BC_BYTES.length + ' バイト</b>。'],
    ['purple', 'CPython はすべてのモジュールでこれをしています。最近のバージョンでは、この行に <code>LOAD_NAME</code>、<code>BINARY_OP</code>、<code>STORE_NAME</code> が表示されます。名前はバージョンによって変わります。']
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
    level: 'mid', id: 'bytecode', title: 'バイトコードへのコンパイル', pillar: 'バックエンド', file: 'emit.py',
    tag: 'コンパイラは木を<b>子から先に</b>たどり、ノードごとに小さな命令を 1 つ書きます。結果はスタックマシンが単純なループで実行できる平らなリストで、わずかなバイトに収まります。',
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
      I('tcompilers-bc-il', 380, 20, '出てくる命令', { cls: 'tcompilers-cap hidden' }) +
      BC_LIST.map(function (ins, i) {
        return I(bcIns[i], 380, 42 + i * 34, '<i>' + i + '</i>' + ins[0] + (ins[1] ? ' <em>' + ins[1] + '</em>' : ''), { w: 170, h: 28, cls: 'tcompilers-ins ' + { LOAD: 'blue', PUSH: 'green', MUL: 'purple', SUB: 'purple', STORE: 'red' }[ins[0]] + ' hidden' });
      }).join('') +
      I('tcompilers-bc-sl', 572, 20, '実行後のスタック', { cls: 'tcompilers-cap hidden' }) +
      BC_STACKS.map(function (st, i) {
        return I(bcStk[i], 572, 42 + i * 34, '[' + st.join(', ') + ']', { w: 140, h: 28, cls: 'tcompilers-ins amber hidden' });
      }).join('') +
      I('tcompilers-bc-tab', 572, 42, '<div class="hd">表</div><div class="tcompilers-kv"><i>名前</i><b>price qty total</b></div><div class="tcompilers-kv"><i>定数</i><b>60</b></div><div class="tcompilers-kv"><i>オペコード</i><b>LOAD=1 PUSH=2 …</b></div>', { w: 210, cls: 'tcompilers-box gray hidden' }) +
      I('tcompilers-bc-bytes', 380, 252, '<span class="tcompilers-cap">バイト列</span> <code>' + BC_BYTES.join(' ') + '</code>', { w: 400, cls: 'tcompilers-box green hidden' }) +
      I('tcompilers-bc-n', 20, 330, '<span id="tcompilers-bc-nt">–</span>', { w: 760, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-bc-moral', '木の後順のたどり方 = スタックマシンの命令'),
    steps: [
      { line: [2, 18], say: '木は作りやすい反面、たどるのは遅いです。コンパイラは木を、スタックマシン向けの<b>小さな命令のリスト</b>に平らにします。', run: function (a) { bcDraw(a, 0); }, wait: 3400 },
      { line: [6, 7, 10], say: 'インタプリタと同じく、いちばん深い左の葉から始めます。計算する代わりに命令を<b>書き出します</b>：<code>LOAD price</code>。', run: function (a) { bcDraw(a, 1); }, wait: 3400 },
      { line: [6, 7, 11], say: '右の葉：<code>LOAD qty</code>。', run: function (a) { bcDraw(a, 2); }, wait: 2600 },
      { line: [8, 9, 12], say: '子が 2 つそろった後に演算子：<code>MUL</code>。実行されるときには、2 つの入力はもうスタックに載っています。', run: function (a) { bcDraw(a, 3); }, wait: 3400 },
      { line: [4, 5], say: '定数は <code>PUSH 60</code> になります。', run: function (a) { bcDraw(a, 4); }, wait: 2600 },
      { line: [12], say: '次にマイナスのノードの <code>SUB</code>。', run: function (a) { bcDraw(a, 5); }, wait: 2600 },
      { line: [13, 14, 15, 19], say: '最後に根：<code>STORE total</code>。木は <b>6 命令</b>になりました。', run: function (a) { bcDraw(a, 6); }, wait: 3000 },
      { line: [19], say: 'スタックを追うと：120、次に 120 と 3、次に 360、次に 360 と 60、次に 300、そして空。値は <code>total</code> に入ります。', run: function (a) { bcDraw(a, 7); }, wait: 4000 },
      { line: [0, 19], say: '保存するために、名前と定数は表に入り、各命令はオペコードと添字の 2 バイトになります。CPython も 2 バイト単位を使っています。', run: function (a) { bcDraw(a, 8); }, wait: 4000 },
      { line: [21, 22], say: '同じ行に <code>dis.dis</code> をかけると本物が見られます。形は同じで、ロード、ロード、演算、ロード、演算、ストアです。', run: function (a) { bcDraw(a, 9); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tree-walk': {
      facts: [['木をたどるインタプリタ', '再帰する evaluate 関数で AST を直接実行する'], ['環境', '名前から現在の値への対応'],
        ['後順', '親より先に子を訪れる'], ['実行時エラー', '誤った行が実際に実行されたときに初めて見つかるエラー']],
      pitfalls: ['木を残さずに、呼び出しのたびにソースを構文解析し直す。',
        '深い木に Python 自身の再帰を使う。非常に深い入れ子では再帰の上限（<code>RecursionError</code>）に当たります。',
        '「name \'tax\' is not defined (line 3)」の代わりに、<code>KeyError</code> がそのまま利用者向けのメッセージとして漏れる。'],
      uses: ['小さなルールエンジン、数式フィールド、テンプレート言語。', '教育用の言語や、新しい言語の素早い試作。',
        '実在するインタプリタのいくつかは、初期には木をたどる方式で、速さのために後でバイトコードへ移りました。'],
      interview: [{ q: '木をたどるインタプリタがバイトコード VM より遅いことが多いのはなぜ？', a: 'ノードを訪れるたびに、型チェック付きの関数呼び出しと、散らばったメモリをたどるポインタ追跡が起きます。バイトコードはコンパクトな配列で、VM が引き締まったループで順に進みます。' },
        { q: '木をたどるインタプリタでは、変数はどこにありますか？', a: '環境の中です。名前から値への辞書（入れ子のスコープなら辞書の連鎖）で、evaluate に渡されます。' }]
    },
    'scopes': {
      facts: [['スコープ', '名前が見えるコードの範囲'], ['記号表', '1 つのスコープで宣言された名前の表（ここでは名前 → スロット）'],
        ['シャドーイング', '内側の宣言が、同じ名前の外側の宣言を隠すこと'], ['レキシカルスコープ', '見える範囲は呼び出し順ではなく、ソースの入れ子に従う']],
      pitfalls: ['アクセスのたびに辞書を探して実行時に名前を解決する。正しいけれど遅いです。',
        'クロージャが外側の変数への参照を持ち続けることを忘れる。関数が戻った後も外側のスコープは生き続けなければなりません。',
        '思わぬシャドーイング：グローバルと同じ名前のローカルがあると、その関数ではグローバルが見えなくなります。Python では、関数のどこかで名前に代入すると、その名前は関数全体でローカルになります。'],
      uses: ['IDE の機能：「定義へ移動」、シンボルの名前変更、未使用変数の警告は、どれもリゾルバを使っています。', 'テストを動かす前に未定義の名前を見つけるリンター（たとえば pyflakes）。',
        'ローカル変数をレジスタやスタックのスロットに割り当てるコンパイラ。'],
      interview: [{ q: '「レキシカルスコープ」とはどういう意味ですか？', a: '名前は、誰が関数を呼んだかに関係なく、ソースコードの入れ子のブロックを外へたどって見つかる宣言を指す、という意味です。' },
        { q: 'グローバルの x があるのに、関数内の <code>x += 1</code> で Python が UnboundLocalError を出すのはなぜ？', a: 'x が関数内で代入されているので、コンパイラはその関数全体で x をローカルとして扱い、代入前に読むと失敗するからです。<code>global x</code> を使うか、引数で渡しましょう。' }]
    },
    'bytecode': {
      facts: [['バイトコード', '仮想マシン向けのコンパクトな命令の列'], ['オペコード', 'どの命令かを表す番号'],
        ['オペランド', '引数。名前や定数の表への添字であることが多い'], ['スタックマシン', '命令はスタックから入力を取り、結果をスタックに積む'],
        ['.pyc', '__pycache__ にある CPython のキャッシュ済みバイトコードファイル']],
      pitfalls: ['CPython のバイトコードが安定していると思い込む。バージョン間で変わり、.pyc ファイルは 1 つのバージョンに結びついています。',
        'オペランドより先に演算子を出力する。スタックマシンは 2 つの入力が先に積まれている必要があります。',
        '大きな定数を、定数表に一度だけ置かずに、命令ごとにコピーする。'],
      uses: ['Python、Java（JVM）、C#（.NET IL）、Lua、WebAssembly は、どれもバイトコードのような形式を使っています。', 'デバッガやカバレッジツールは、バイトコードの位置をソースの行に対応させています。',
        '<code>dis</code> の出力を読んで、Python の 1 行が実際にどれだけのコストかを理解する。'],
      interview: [{ q: 'AST をたどらずにバイトコードへコンパイルするのはなぜ？', a: 'バイトコードは平らでコンパクトなので、VM のループが少ない呼び出しと良いキャッシュ効率で実行できます。ディスクにキャッシュでき、最適化も一度で済みます。' },
        { q: 'スタックマシン向けのコンパイラは、二項演算をどの順番で出力しますか？', a: '左オペランドのコード、右オペランドのコード、そして演算子。木の後順のたどり方です。' }]
    }
  });
})();
