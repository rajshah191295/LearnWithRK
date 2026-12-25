/* Compilers & How Code Runs track: Foundations lessons (level 'core').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls draw(a, k), which paints the full picture of step k (shows exactly the listed items, sets every
 * text and tone), so jumping lands on the same picture as playback. Every class and id starts with tcompilers-
 * (CSS: core.css holds the shared pieces). Numbers on stage are computed below; a check throws if they drift. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var flat = function (list) { return [].concat.apply([], list.map(function (x) { return [].concat(x); })); };
  /* show exactly `on` among `all` */
  var paint = function (a, all, on) {
    on = flat(on);
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  /* draw exactly `on` among the wires `all` */
  var wires = function (a, all, on) {
    on = flat(on);
    all.forEach(function (id) { if (on.indexOf(id) >= 0) { a.rm(id, 'hidden'); a.add(id, 'drawn'); } else a.rm(id, 'drawn'); });
  };
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* tree helpers: n = [key, label, cx, cy, tone]; edges = [parentKey, childKey] */
  var tree = function (p, nodes, edges) {
    var at = {};
    nodes.forEach(function (n) { at[n[0]] = n; });
    return {
      nodes: nodes.map(function (n) { return p + n[0]; }),
      vals: nodes.map(function (n) { return p + n[0] + 'v'; }),
      edges: edges.map(function (e) { return p + e[0] + '-' + e[1]; }),
      html: nodes.map(function (n) {
        return I(p + n[0], n[2] - 23, n[3] - 23, n[1], { cls: 'tcompilers-node ' + (n[4] || 'gray') + ' hidden' }) +
          I(p + n[0] + 'v', n[2] + 20, n[3] - 34, '–', { cls: 'tcompilers-val hidden' });
      }).join(''),
      wires: edges.map(function (e) {
        var f = at[e[0]], t = at[e[1]];
        return wire(p + e[0] + '-' + e[1], 'M ' + f[2] + ' ' + (f[3] + 23) + ' L ' + t[2] + ' ' + (t[3] - 23), { cls: 'tcompilers-edge', marker: 'none' });
      }).join('')
    };
  };

  var S = [];

  /* ======================= 1. From text to running code ======================= */
  var PL_SRC = 'x = 2 + 3 * 4';
  var PL_TOK = PL_SRC.split(' ');
  var PL_RES = 2 + 3 * 4;
  var PL_BC = ['PUSH 2', 'PUSH 3', 'PUSH 4', 'MUL', 'ADD', 'STORE x'];
  /* run the bytecode on a tiny stack machine to be sure it gives the same answer */
  var plRun = (function () {
    var st = [], env = {};
    PL_BC.forEach(function (ins) {
      var p = ins.split(' '), b, c;
      if (p[0] === 'PUSH') st.push(+p[1]);
      else if (p[0] === 'MUL') { c = st.pop(); b = st.pop(); st.push(b * c); }
      else if (p[0] === 'ADD') { c = st.pop(); b = st.pop(); st.push(b + c); }
      else if (p[0] === 'STORE') env[p[1]] = st.pop();
    });
    return env.x;
  })();
  if (PL_SRC.length !== 13 || PL_TOK.length !== 7 || PL_RES !== 14 || plRun !== 14) throw new Error('pipeline: data');
  var PL_STG = [['ソース', 'テキスト'], ['字句解析器', 'トークン'], ['構文解析器', '木'], ['検査器', '意味'], ['コンパイラ', 'バイトコード'], ['VM', '結果']];
  var plStg = range(6).map(function (i) { return 'tcompilers-pl-s' + i; });
  var plArr = range(5).map(function (i) { return 'tcompilers-pl-a' + i; });
  var plTok = range(7).map(function (i) { return 'tcompilers-pl-t' + i; });
  var plBc = range(6).map(function (i) { return 'tcompilers-pl-b' + i; });
  var PLT = tree('tcompilers-pl-n', [
    ['as', '=', 400, 140, 'purple'], ['x', 'x', 330, 205, 'blue'], ['add', '+', 470, 205, 'purple'],
    ['2', '2', 420, 270, 'green'], ['mul', '*', 520, 270, 'purple'], ['3', '3', 475, 330, 'green'], ['4', '4', 565, 330, 'green']
  ], [['as', 'x'], ['as', 'add'], ['add', '2'], ['add', 'mul'], ['mul', '3'], ['mul', '4']]);
  var PL_ALL = flat([plStg, 'tcompilers-pl-lb', 'tcompilers-pl-src', plTok, PLT.nodes, 'tcompilers-pl-chk', plBc, 'tcompilers-pl-res',
    'tcompilers-pl-fe', 'tcompilers-pl-be', 'tcompilers-pl-aot', 'tcompilers-pl-vm', 'tcompilers-pl-py', 'tcompilers-pl-moral']);
  var plDraw = function (a, k) {
    var lbl = ['今：13 文字のテキスト', '今：7 個のトークン', '今：木', '今：検査済みの木', '今：6 個の命令',
      '今：実行中', '1 本のパイプラインの 2 つの半分', '各段階はいつ動く？', 'CPython の内側', 'CPython の内側'][k];
    var on = [plStg, 'tcompilers-pl-lb'];
    if (k === 0) on.push('tcompilers-pl-src');
    if (k === 1) on.push(plTok);
    if (k === 2 || k === 3) on.push(PLT.nodes);
    if (k === 3) on.push('tcompilers-pl-chk');
    if (k === 4 || k === 5) on.push(plBc);
    if (k === 5) on.push('tcompilers-pl-res');
    if (k === 6) on.push('tcompilers-pl-fe tcompilers-pl-be'.split(' '));
    if (k === 7) on.push('tcompilers-pl-aot tcompilers-pl-vm'.split(' '));
    if (k >= 8) on.push('tcompilers-pl-py');
    if (k === 9) on.push('tcompilers-pl-moral');
    paint(a, PL_ALL, on);
    wires(a, plArr.concat(PLT.edges), [plArr, k === 2 || k === 3 ? PLT.edges : []]);
    a.text('tcompilers-pl-lb', lbl);
    plStg.forEach(function (id, i) {
      a.rm(id, 'glow dim');
      if (k <= 5 && i === k) a.add(id, 'glow');
      if (k <= 5 && i > k) a.add(id, 'dim');
    });
    plBc.forEach(function (id) { a.rm(id, 'tcompilers-on'); });
    if (k === 5) a.add(plBc[5], 'tcompilers-on');
  };
  S.push({
    level: 'core', id: 'source-to-run', title: 'テキストから動くコードへ', pillar: '全体像', file: 'pipeline.py',
    tag: 'どの言語も<b>テキスト</b>を<b>トークン</b>、<b>木</b>、<b>命令</b>へと変え、最後に<b>結果</b>を出します。言語の違いの多くは、各段階がいつ動くかです。',
    code: [
      '# The journey of one line of source code',
      'src = "x = 2 + 3 * 4"            # 13 characters',
      'tokens = lex(src)                # x  =  2  +  3  *  4',
      'tree = parse(tokens)             # x = (2 + (3 * 4))',
      'check(tree)                      # names and types make sense',
      'code = compile_to_bytecode(tree)',
      '#  PUSH 2  PUSH 3  PUSH 4  MUL  ADD  STORE x',
      'vm = VM()',
      'vm.run(code)                     # fetch, decode, execute',
      'print(vm.env["x"])               # 14',
      '',
      '# CPython runs the same stages for you:',
      'import ast, dis',
      'print(ast.dump(ast.parse(src)))  # the tree',
      'dis.dis(compile(src, "<demo>", "exec"))  # the bytecode'
    ].join('\n'),
    html: svg(range(5).map(function (i) {
      var x = 12 + i * 130 + 112;
      return wire('tcompilers-pl-a' + i, 'M ' + (x + 2) + ' 53 L ' + (x + 16) + ' 53');
    }).join('') + PLT.wires) +
      PL_STG.map(function (s, i) {
        return I('tcompilers-pl-s' + i, 12 + i * 130, 24, s[0] + '<small>' + s[1] + '</small>', { w: 112, h: 58, cls: 'tcompilers-stg ' + ['gray', 'blue', 'purple', 'amber', 'green', 'red'][i] + ' hidden' });
      }).join('') +
      I('tcompilers-pl-lb', 20, 104, '–', { cls: 'tcompilers-cap hidden' }) +
      I('tcompilers-pl-src', 250, 190, '"' + PL_SRC + '"', { w: 300, cls: 'tcompilers-mono tcompilers-box gray hidden', style: 'text-align:center;font-size:22px' }) +
      PL_TOK.map(function (t, i) {
        var kind = /\d/.test(t) ? 'NUMBER' : /\w/.test(t) ? 'NAME' : 'OP';
        return I('tcompilers-pl-t' + i, 141 + i * 74, 180, '<i>' + kind + '</i><b>' + t + '</b>', { w: 64, h: 56, cls: 'tcompilers-tok ' + { NUMBER: 'green', NAME: 'blue', OP: 'purple' }[kind] + ' hidden' });
      }).join('') +
      PLT.html +
      I('tcompilers-pl-chk', 596, 150, '<div class="hd">検査</div>✓ <code>x</code> は定義される名前<br>✓ <code>2</code>、<code>3</code>、<code>4</code> は数<br>✓ <code>+</code> と <code>*</code> は数を 2 つずつ受け取る', { w: 190, cls: 'tcompilers-box amber hidden' }) +
      PL_BC.map(function (b, i) {
        return I('tcompilers-pl-b' + i, 200, 130 + i * 34, '<i>' + i + '</i>' + b, { w: 190, h: 28, cls: 'tcompilers-ins green hidden' });
      }).join('') +
      I('tcompilers-pl-res', 450, 190, '<div class="hd">実行後の変数</div><div class="tcompilers-kv"><i>x</i><b>' + plRun + '</b></div>', { w: 220, cls: 'tcompilers-box red hidden' }) +
      I('tcompilers-pl-fe', 12, 92, '<b>フロントエンド</b>：コードを理解する（字句解析器、構文解析器、検査器）', { w: 372, cls: 'tcompilers-note blue hidden' }) +
      I('tcompilers-pl-be', 402, 92, '<b>バックエンド</b>：動かす（コンパイラ、VM）。たとえば LLVM は、Clang、Rust、Swift が共有する 1 つのバックエンドです。', { w: 386, cls: 'tcompilers-note green hidden' }) +
      I('tcompilers-pl-aot', 30, 140, '<div class="hd">事前コンパイル</div>C、Rust、Go：実行前にソース → <b>機械語</b>。そのコードを CPU が直接実行するので、VM はいりません。', { w: 350, cls: 'tcompilers-box blue hidden' }) +
      I('tcompilers-pl-vm', 420, 140, '<div class="hd">バイトコード + VM</div>Python、Java：ソース → <b>バイトコード</b>。それを仮想マシンが実行します。Java の VM は、よく使うコードを実行中に機械語へコンパイルもします。', { w: 350, cls: 'tcompilers-box green hidden' }) +
      I('tcompilers-pl-py', 120, 150, '<div class="hd">ast.dump（短縮）</div><code>Assign(x, BinOp(2, Add, BinOp(3, Mult, 4)))</code><br><br><b>dis.dis</b> は CPython が実際に実行するバイトコードを表示します。命令名は Python のバージョンで変わるので、例として読んでください。', { w: 560, cls: 'tcompilers-box purple hidden' }) +
      moral('tcompilers-pl-moral', 'テキスト → トークン → 木 → 命令 → 結果'),
    steps: [
      { line: [1], say: 'プログラムは<b>ただのテキスト</b>から始まります。コンピュータにとって <code>x = 2 + 3 * 4</code> は 13 文字にすぎず、「足す」という意味はまだどこにもありません。', run: function (a) { plDraw(a, 0); }, wait: 3400 },
      { line: [2], say: '<b>字句解析器</b>が文字を<b>トークン</b>（名前、演算子、数）にまとめます。空白は捨てられるので、13 文字が 7 個のトークンになります。', run: function (a) { plDraw(a, 1); }, wait: 3400 },
      { line: [3], say: '<b>構文解析器</b>がトークンを、文法に従う<b>木</b>に組み立てます。<code>*</code> は <code>+</code> より下にあるので、先に計算されます。', run: function (a) { plDraw(a, 2); }, wait: 3600 },
      { line: [4], say: '<b>検査器</b>は木が意味をなすかを確かめます。名前は定義されているか、型は合っているか。ここで見つかったエラーは実行時まで届きません。', run: function (a) { plDraw(a, 3); }, wait: 3600 },
      { line: [5, 6], say: '<b>コンパイラ</b>が木を、機械向けの単純な<b>命令</b>に平らにします。数をプッシュし、掛けて、足して、結果を保存します。', run: function (a) { plDraw(a, 4); }, wait: 3600 },
      { line: [7, 8, 9], say: '<b>仮想マシン</b>がスタックを使って命令を 1 つずつ実行します。最後に <code>x</code> は <b>' + plRun + '</b>.', run: function (a) { plDraw(a, 5); }, wait: 3400 },
      { line: [2, 3, 4, 5, 8], say: '字句解析器、構文解析器、検査器が<b>フロントエンド</b>で、コードを理解します。コンパイラと VM が<b>バックエンド</b>で、コードを動かします。', run: function (a) { plDraw(a, 6); }, wait: 3800 },
      { line: [5, 8], say: '言語の違いは、各段階が<b>いつ</b>動くかです。C、Rust、Go は<b>事前に</b>機械語へコンパイルします。Python と Java は<b>バイトコード</b>にコンパイルし、VM で実行します。', run: function (a) { plDraw(a, 7); }, wait: 4000 },
      { line: [11, 12, 13, 14], say: 'CPython がこれをする様子は見られます。<code>ast.dump</code> は木を、<code>dis.dis</code> は実際に実行するバイトコードを表示します。', run: function (a) { plDraw(a, 8); }, wait: 3600 },
      { line: [1, 2, 3, 4, 5, 8], say: 'この後のレッスンでは、このパイプラインの箱を 1 つずつ拡大していきます。', run: function (a) { plDraw(a, 9); }, wait: 3000 }
    ]
  });

  /* ======================= 2. Lexing ======================= */
  var LX_SRC = 'area = width * 25 // 2';
  var LX_BAD = 'area = width * 25 $/ 2';
  var LX_RULES = [['NUMBER', /^\d+/], ['NAME', /^[A-Za-z_]\w*/], ['OP', /^(\/\/|[=+\-*\/()])/], ['SKIP', /^[ \t]+/]];
  var lex = function (src) {
    var out = [], col = 0;
    while (col < src.length) {
      var rest = src.slice(col), hit = null;
      for (var r = 0; r < LX_RULES.length && !hit; r++) { var m = LX_RULES[r][1].exec(rest); if (m) hit = [LX_RULES[r][0], m[0]]; }
      if (!hit) return { tokens: out, error: col };
      if (hit[0] !== 'SKIP') out.push([hit[0], hit[1], col]);
      col += hit[1].length;
    }
    out.push(['END', '', src.length]);
    return { tokens: out, error: -1 };
  };
  var LX = lex(LX_SRC).tokens, LX_ERR = lex(LX_BAD).error;
  if (LX_SRC.length !== 22 || LX.length !== 8 || LX.map(function (t) { return t[0]; }).join() !== 'NAME,OP,NAME,OP,NUMBER,OP,NUMBER,END' ||
    LX.map(function (t) { return t[2]; }).join() !== '0,5,7,13,15,18,21,22' || LX_ERR !== 18) throw new Error('lexing: data');
  var LX_TONE = { NAME: 'blue', OP: 'purple', NUMBER: 'green', END: 'gray' };
  var lxCh = range(22).map(function (i) { return 'tcompilers-lx-c' + i; });
  var lxTk = range(8).map(function (i) { return 'tcompilers-lx-t' + i; });
  var LX_ALL = flat([lxCh, 'tcompilers-lx-cur', 'tcompilers-lx-hl', 'tcompilers-lx-tl', lxTk, 'tcompilers-lx-rules', 'tcompilers-lx-n', 'tcompilers-lx-moral']);
  /* per step: tokens shown, notes */
  var LX_N = [0, 0, 1, 2, 4, 5, 6, 8, 5, 8];
  var LX_NOTE = [null, null,
    ['blue', '文字は <code>NAME</code> に一致し続けるので、字句解析器は 4 文字すべてを読みます。<b>area</b> で 1 トークンです。'],
    ['gray', '空白は <code>SKIP</code> に一致し、一致した後で捨てられます。トークンを区切るだけです。'],
    ['blue', '各トークンは<b>テキスト</b>と<b>列</b>を持ちます。後の段階はこの列を使ってエラーの場所を示します。'],
    ['green', '<b>最長一致</b>：規則はできるだけ多くの文字を取ります。<code>25</code> は 2 と 5 ではなく 1 つの数です。'],
    ['purple', 'OP の規則では <code>//</code> が <code>/</code> より<b>前</b>にあるので、長い一致が勝ち、切り捨て除算のトークン 1 つになります。'],
    ['gray', '<b>END</b> トークンは入力の終わりを構文解析器に伝えます。22 文字 → 7 トークン + END です。'],
    ['red', '<code>$</code> に一致する規則はありません：<b>SyntaxError: bad char \'$\' at col ' + LX_ERR + '</b>。位置はスキャンのついでに手に入ります。'],
    ['green', '構文解析器が見るのは文字や空白ではなく、この整ったトークン列だけです。']];
  var lxDraw = function (a, k) {
    var bad = k === 8, n = LX_N[k], upto = n ? (n >= LX.length ? 22 : LX[n - 1][2] + LX[n - 1][1].length) : 0;
    var on = [lxCh, 'tcompilers-lx-hl', 'tcompilers-lx-tl', lxTk.slice(0, n)];
    if (k < 7 || bad) on.push('tcompilers-lx-cur');
    if (k >= 1 && k <= 6) on.push('tcompilers-lx-rules');
    if (LX_NOTE[k]) on.push('tcompilers-lx-n');
    if (k === 9) on.push('tcompilers-lx-moral');
    paint(a, LX_ALL, on);
    var src = bad ? LX_BAD : LX_SRC;
    lxCh.forEach(function (id, i) {
      a.text(id + 't', src[i] === ' ' ? '·' : src[i]);
      a.rm(id, 'tcompilers-used'); tone(a, id, null);
      if (bad && i === LX_ERR) tone(a, id, 'red');
      else if (i < upto && !bad) a.add(id, 'tcompilers-used');
    });
    if (!bad && n > 0 && n <= 7) { var t = LX[n - 1]; for (var c = t[2]; c < t[2] + t[1].length; c++) { a.rm(lxCh[c], 'tcompilers-used'); tone(a, lxCh[c], LX_TONE[t[0]]); } }
    var cur = bad ? LX_ERR : Math.min(upto, 21);
    a.move('tcompilers-lx-cur', 70 + cur * 30, 106);
    a.text('tcompilers-lx-hl', bad ? '打ち間違いのある入力' : '入力：22 文字');
    if (LX_NOTE[k]) { tone(a, 'tcompilers-lx-n', LX_NOTE[k][0]); a.text('tcompilers-lx-nt', LX_NOTE[k][1]); }
    lxTk.forEach(function (id, i) { a.rm(id, 'glow'); if (i === n - 1 && k < 7) a.add(id, 'glow'); });
  };
  S.push({
    level: 'core', id: 'lexing', title: '字句解析：文字をトークンに', pillar: 'フロントエンド',
    file: 'lexer.py',
    tag: '<b>字句解析器</b>はテキストを左から右へ一度だけたどり、<b>トークン</b>（種類、テキスト、位置）に切り分けます。空白を捨て、不正な文字を最初に見つける場所でもあります。',
    code: [
      'import re',
      'TOKEN_SPEC = [',
      '    ("NUMBER", r"\\d+"),',
      '    ("NAME",   r"[A-Za-z_]\\w*"),',
      '    ("OP",     r"//|[=+\\-*/()]"),   # longest first',
      '    ("SKIP",   r"[ \\t]+"),',
      '    ("ERROR",  r"."),',
      ']',
      'MASTER = re.compile("|".join(f"(?P<{k}>{p})" for k, p in TOKEN_SPEC))',
      'def lex(src):',
      '    for m in MASTER.finditer(src):',
      '        kind = m.lastgroup',
      '        if kind == "SKIP":',
      '            continue',
      '        if kind == "ERROR":',
      '            raise SyntaxError(f"bad char {m.group()!r} at col {m.start()}")',
      '        yield (kind, m.group(), m.start())',
      '    yield ("END", "", len(src))',
      '',
      'print(list(lex("area = width * 25 // 2")))'
    ].join('\n'),
    html: svg() +
      I('tcompilers-lx-hl', 70, 30, '–', { cls: 'tcompilers-cap hidden' }) +
      lxCh.map(function (id, i) {
        return I(id, 70 + i * 30, 56, '<span id="' + id + 't">' + (LX_SRC[i] === ' ' ? '·' : LX_SRC[i]) + '</span><small>' + i + '</small>', { cls: 'tcompilers-ch' + (LX_SRC[i] === ' ' ? ' tcompilers-sp' : '') + ' hidden' });
      }).join('') +
      I('tcompilers-lx-cur', 70, 106, '', { cls: 'tcompilers-cursor hidden' }) +
      I('tcompilers-lx-tl', 56, 126, '出てくるトークン', { cls: 'tcompilers-cap hidden' }) +
      LX.map(function (t, i) {
        return I(lxTk[i], 56 + i * 86, 146, '<i>' + t[0] + '</i><b>' + (t[1] || '∎') + '</b><small>列 ' + t[2] + '</small>', { w: 78, h: 64, cls: 'tcompilers-tok ' + LX_TONE[t[0]] + ' hidden' });
      }).join('') +
      I('tcompilers-lx-rules', 40, 236, '<div class="hd">規則（上から順に試す）</div>' +
        '<div class="tcompilers-kv green"><b>NUMBER</b><i>1 桁以上の数字</i></div>' +
        '<div class="tcompilers-kv blue"><b>NAME</b><i>英字か _、続いて英数字</i></div>' +
        '<div class="tcompilers-kv purple"><b>OP</b><i>まず //、次に = + - * / ( )</i></div>' +
        '<div class="tcompilers-kv gray"><b>SKIP</b><i>空白とタブ</i></div>', { w: 340, cls: 'tcompilers-box gray hidden' }) +
      I('tcompilers-lx-n', 410, 250, '<span id="tcompilers-lx-nt">–</span>', { w: 360, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-lx-moral', '文字の流れがトークンの流れになる'),
    steps: [
      { line: [19], say: '字句解析器が受け取るのは <b>22 文字</b>だけです。仕事は、左から右へたどって意味のある断片に切り分けることです。', run: function (a) { lxDraw(a, 0); }, wait: 3200 },
      { line: [1, 2, 3, 4, 5, 6, 7, 8], say: '<b>トークンの種類</b>ごとに小さなパターンがあります。ここでは種類ごとに正規表現が 1 つあり、上から順に試します。どの規則にも一致しないテキストはエラーです。', run: function (a) { lxDraw(a, 1); }, wait: 3600 },
      { line: [10, 11, 16], say: '列 0 では文字が <b>NAME</b> に一致し、文字が続く限り読み進めます。<code>area</code> が、列の情報付きで 1 トークンになります。', run: function (a) { lxDraw(a, 2); }, wait: 3600 },
      { line: [12, 13], say: '空白は <b>SKIP</b> に一致して捨てられます。<code>=</code> は <b>OP</b> に一致します。', run: function (a) { lxDraw(a, 3); }, wait: 3000 },
      { line: [16], say: '<code>width</code> は NAME、<code>*</code> は OP です。どのトークンも<b>テキスト</b>と<b>列</b>を持ちます。', run: function (a) { lxDraw(a, 4); }, wait: 3200 },
      { line: [2], say: '<code>25</code> は 2 つではなく <b>1 つ</b>の NUMBER トークンです。<code>\\d+</code> はできるだけ多くの数字を取ります。', run: function (a) { lxDraw(a, 5); }, wait: 3200 },
      { line: [4], say: '<code>//</code> は <code>/</code> 2 つとも読めます。規則が <code>//</code> を<b>先に</b>並べているので、長い一致が勝ちます。', run: function (a) { lxDraw(a, 6); }, wait: 3400 },
      { line: [17, 19], say: '最後の <code>2</code>、そして入力がどこで終わるかを構文解析器に伝える <b>END</b> トークンです。', run: function (a) { lxDraw(a, 7); }, wait: 3200 },
      { line: [6, 14, 15], say: '<code>$</code> のようにどの規則にも合わない文字があると、字句解析器はその位置付きで止まります。良いエラーメッセージはここから始まります。', run: function (a) { lxDraw(a, 8); }, wait: 3600 },
      { line: [16, 17], say: '字句解析は単純で速く、一度で終わります。その後の段階はすべてトークンを相手にします。', run: function (a) { lxDraw(a, 9); }, wait: 3000 }
    ]
  });

  /* ======================= 3. Parsing ======================= */
  /* trees as nested arrays: [op, left, right] or a number */
  var evalT = function (t) { return typeof t === 'number' ? t : t[0] === '+' ? evalT(t[1]) + evalT(t[2]) : evalT(t[1]) * evalT(t[2]); };
  var PA_A = ['+', 2, ['*', 3, 4]], PA_B = ['*', ['+', 2, 3], 4];
  var PA_VA = evalT(PA_A), PA_VB = evalT(PA_B), PA_MUL = evalT(PA_A[2]), PA_ADD = evalT(PA_B[1]);
  var PA_BAD = '2 + * 4';
  if (PA_VA !== 14 || PA_VB !== 20 || PA_MUL !== 12 || PA_ADD !== 5 || PA_BAD.indexOf('*') !== 4) throw new Error('parsing: data');
  var paTok = function (p, list, y) {
    return list.map(function (t, i) {
      return I(p + i, 40 + i * 58, y, '<b>' + t + '</b>', { w: 48, h: 40, cls: 'tcompilers-tok ' + (/\d/.test(t) ? 'green' : /[()]/.test(t) ? 'gray' : 'purple') + ' hidden' });
    }).join('');
  };
  var TA = ['2', '+', '3', '*', '4'], TB = ['(', '2', '+', '3', ')', '*', '4'], TC = PA_BAD.split(' ');
  var paA = range(5).map(function (i) { return 'tcompilers-pa-a' + i; });
  var paB = range(7).map(function (i) { return 'tcompilers-pa-b' + i; });
  var paC = range(4).map(function (i) { return 'tcompilers-pa-c' + i; });
  var PTA = tree('tcompilers-pa-x', [['add', '+', 560, 140, 'purple'], ['2', '2', 480, 215, 'green'], ['mul', '*', 640, 215, 'purple'],
    ['3', '3', 595, 290, 'green'], ['4', '4', 685, 290, 'green']], [['add', '2'], ['add', 'mul'], ['mul', '3'], ['mul', '4']]);
  var PTB = tree('tcompilers-pa-y', [['mul', '*', 560, 140, 'purple'], ['add', '+', 480, 215, 'purple'], ['4', '4', 640, 215, 'green'],
    ['2', '2', 435, 290, 'green'], ['3', '3', 525, 290, 'green']], [['mul', 'add'], ['mul', '4'], ['add', '2'], ['add', '3']]);
  var paFr = ['tcompilers-pa-f0', 'tcompilers-pa-f1', 'tcompilers-pa-f2'];
  var PA_ALL = flat([paA, paB, paC, 'tcompilers-pa-cur', 'tcompilers-pa-sl', paFr, 'tcompilers-pa-g', PTA.nodes, PTA.vals, PTB.nodes, PTB.vals, 'tcompilers-pa-amb', 'tcompilers-pa-n', 'tcompilers-pa-moral']);
  /* per step: token row, cursor index, call frames, tree A nodes shown (keys), notes */
  var PA_ST = [
    { row: 'a', cur: -1, fr: 0, ta: [], amb: true },
    { row: 'a', cur: -1, fr: 0, ta: [], g: true, amb: true },
    { row: 'a', cur: 0, fr: 3, ta: ['2'], g: true },
    { row: 'a', cur: 1, fr: 1, ta: ['2'], g: true },
    { row: 'a', cur: 4, fr: 2, ta: ['2', 'mul', '3', '4'], g: true },
    { row: 'a', cur: 5, fr: 0, ta: ['add', '2', 'mul', '3', '4'], g: true },
    { row: 'a', cur: 5, fr: 0, ta: ['add', '2', 'mul', '3', '4'], g: true, va: true, n: ['green', '葉から先に：<b>3 * 4 = ' + PA_MUL + '</b>、次に <b>2 + ' + PA_MUL + ' = ' + PA_VA + '</b>.'] },
    { row: 'b', cur: 7, fr: 0, tb: true, g: true, n: ['purple', '<code>(</code> があると <code>parse_factor</code> は <code>parse_expr</code> に戻ります。今度は先に <b>2 + 3 = ' + PA_ADD + '</b>、次に <b>' + PA_ADD + ' * 4 = ' + PA_VB + '</b>.'] },
    { row: 'c', cur: 2, fr: 3, g: true, n: ['red', '<b>SyntaxError: expected a number, got \'*\'</b>（列 4）。構文解析器は自分が何を期待していたかを正確に知っています。'] },
    { row: 'a', cur: -1, fr: 0, ta: ['add', '2', 'mul', '3', '4'], va: true, g: true, moral: true }
  ];
  var paDraw = function (a, k) {
    var s = PA_ST[k], row = s.row === 'a' ? paA : s.row === 'b' ? paB : paC;
    var on = [row, 'tcompilers-pa-sl', paFr.slice(0, s.fr), s.g ? 'tcompilers-pa-g' : []];
    if (s.cur >= 0 && s.cur < row.length) on.push('tcompilers-pa-cur');
    var taOn = (s.ta || []).map(function (key) { return 'tcompilers-pa-x' + key; });
    on.push(taOn);
    if (s.va) on.push(PTA.vals.filter(function (id) { return /(add|mul)v$/.test(id); }));
    if (s.tb) on.push(PTB.nodes, PTB.vals.filter(function (id) { return /(add|mul)v$/.test(id); }));
    if (s.amb) on.push('tcompilers-pa-amb');
    if (s.n) on.push('tcompilers-pa-n');
    if (s.moral) on.push('tcompilers-pa-moral');
    paint(a, PA_ALL, on);
    var eOn = PTA.edges.filter(function (e) { var p = e.replace('tcompilers-pa-x', '').split('-'); return (s.ta || []).indexOf(p[0]) >= 0 && (s.ta || []).indexOf(p[1]) >= 0; });
    wires(a, PTA.edges.concat(PTB.edges), [eOn, s.tb ? PTB.edges : []]);
    if (s.cur >= 0) a.move('tcompilers-pa-cur', 40 + Math.min(s.cur, row.length - 1) * 58, 82);
    a.text('tcompilers-pa-xaddv', '= ' + PA_VA); a.text('tcompilers-pa-xmulv', '= ' + PA_MUL);
    a.text('tcompilers-pa-ymulv', '= ' + PA_VB); a.text('tcompilers-pa-yaddv', '= ' + PA_ADD);
    paC.forEach(function (id, i) { tone(a, id, i === 2 ? 'red' : /\d/.test(TC[i]) ? 'green' : 'purple'); });
    if (s.n) { tone(a, 'tcompilers-pa-n', s.n[0]); a.text('tcompilers-pa-nt', s.n[1]); }
    paFr.forEach(function (id, i) { a.rm(id, 'glow'); if (i === s.fr - 1) a.add(id, 'glow'); });
  };
  S.push({
    level: 'core', id: 'parsing', title: '構文解析：トークンを木に', pillar: 'フロントエンド', file: 'parser.py',
    tag: '<b>再帰下降構文解析器</b>は、文法規則を 1 つずつ関数にします。演算子の<b>優先順位</b>は、どの規則がどの規則を呼ぶかから自然に決まり、<b>木の深さ</b>として現れます。',
    code: [
      '# expr   := term (("+" | "-") term)*',
      '# term   := factor (("*" | "/") factor)*',
      '# factor := NUMBER | "(" expr ")"',
      'def parse_expr(ts):',
      '    node = parse_term(ts)',
      '    while ts.peek() in ("+", "-"):',
      '        op = ts.next()',
      '        node = (op, node, parse_term(ts))',
      '    return node',
      '',
      'def parse_term(ts):',
      '    node = parse_factor(ts)',
      '    while ts.peek() in ("*", "/"):',
      '        op = ts.next()',
      '        node = (op, node, parse_factor(ts))',
      '    return node',
      '',
      'def parse_factor(ts):',
      '    tok = ts.next()',
      '    if tok == "(":',
      '        node = parse_expr(ts)',
      '        ts.expect(")")',
      '        return node',
      '    if not tok.isdigit():',
      '        raise SyntaxError(f"expected a number, got {tok!r}")',
      '    return int(tok)',
      '',
      '# parse("2 + 3 * 4")   -> ("+", 2, ("*", 3, 4))   # 14',
      '# parse("(2 + 3) * 4") -> ("*", ("+", 2, 3), 4)   # 20'
    ].join('\n'),
    html: svg(PTA.wires + PTB.wires) +
      paTok('tcompilers-pa-a', TA, 36) + paTok('tcompilers-pa-b', TB, 36) + paTok('tcompilers-pa-c', TC, 36) +
      I('tcompilers-pa-cur', 40, 82, '', { w: 48, cls: 'tcompilers-cursor hidden', style: 'width:48px' }) +
      I('tcompilers-pa-sl', 40, 104, '呼び出しスタック（いちばん内側が下）', { cls: 'tcompilers-cap hidden' }) +
      ['parse_expr', 'parse_term', 'parse_factor'].map(function (f, i) {
        return I(paFr[i], 40 + i * 18, 126 + i * 40, f + '()', { w: 200, h: 32, cls: 'tcompilers-ins ' + ['blue', 'purple', 'green'][i] + ' hidden' });
      }).join('') +
      I('tcompilers-pa-g', 40, 256, '<div class="hd">文法：レベルごとに規則 1 つ</div>' +
        '<div class="tcompilers-kv blue"><b>expr</b><i>term、+ か − term …</i></div>' +
        '<div class="tcompilers-kv purple"><b>term</b><i>factor、* か / factor …</i></div>' +
        '<div class="tcompilers-kv green"><b>factor</b><i>数か ( expr )</i></div>', { w: 300, cls: 'tcompilers-box gray hidden' }) +
      PTA.html + PTB.html +
      I('tcompilers-pa-amb', 420, 150, '<div class="hd">どちら？</div><code>(2 + 3) * 4</code> = <b>' + PA_VB + '</b><br><code>2 + (3 * 4)</code> = <b>' + PA_VA + '</b><br><br>同じトークンで意味が 2 つ。文法がどちらかに決めなければなりません。', { w: 300, cls: 'tcompilers-box amber hidden' }) +
      I('tcompilers-pa-n', 400, 320, '<span id="tcompilers-pa-nt">–</span>', { w: 380, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-pa-moral', '文法規則は関数に、優先順位は木の深さになる'),
    steps: [
      { line: [27, 28], say: 'トークンは平らな列です。<code>2 + 3 * 4</code> は <b>(2 + 3) * 4</b> とも <b>2 + (3 * 4)</b> とも読めます。構文解析器は木をちょうど 1 つ作らなければなりません。', run: function (a) { paDraw(a, 0); }, wait: 3600 },
      { line: [0, 1, 2], say: '文法は<b>優先順位のレベルごとに規則が 1 つ</b>あります。+ と − は <code>expr</code>、* と / は <code>term</code>、数と括弧は <code>factor</code> です。', run: function (a) { paDraw(a, 1); }, wait: 3800 },
      { line: [4, 11, 18, 25], say: '各規則は関数です。<code>parse_expr</code> が <code>parse_term</code> を呼び、それが <code>parse_factor</code> を呼び、<b>2</b> を読みます。', run: function (a) { paDraw(a, 2); }, wait: 3600 },
      { line: [5, 6, 12, 15], say: '<code>parse_term</code> に戻ると、次のトークンは <code>*</code> ではなく <code>+</code> なので、term は 2 を返します。<code>parse_expr</code> が <code>+</code> を見て受け取ります。', run: function (a) { paDraw(a, 3); }, wait: 3800 },
      { line: [7, 11, 12, 13, 14], say: '右側のために expr はもう一度 term を呼びます。term は <b>3</b> を読み、<code>*</code> を見て受け取り、<b>4</b> を読み、<code>*</code> のノードを作ります。', run: function (a) { paDraw(a, 4); }, wait: 3800 },
      { line: [7, 8], say: 'expr が両辺を <code>+</code> のノードの下にまとめます。<code>*</code> は<b>深い</b>位置に入りました。深いほど強く結びつき、先に計算されます。', run: function (a) { paDraw(a, 5); }, wait: 3800 },
      { line: [27], say: '葉から上へ評価します：3 * 4 = <b>' + PA_MUL + '</b>、次に 2 + ' + PA_MUL + ' = <b>' + PA_VA + '</b>。答えを決めるのは読む順番ではなく木です。', run: function (a) { paDraw(a, 6); }, wait: 3600 },
      { line: [19, 20, 21, 22, 28], say: '括弧があると最上位の規則に戻ります。今度は <code>+</code> が <code>*</code> の下に入り、結果は <b>' + PA_VB + '</b>.', run: function (a) { paDraw(a, 7); }, wait: 3800 },
      { line: [18, 23, 24], say: '<code>2 + * 4</code> では、factor は数を求めますが <code>*</code> を見つけます。構文解析器は、期待していたものを示す<b>構文エラー</b>で止まります。', run: function (a) { paDraw(a, 8); }, wait: 3800 },
      { line: [3, 10, 17], say: '短い関数 3 つで、どんな長さや深さの算術式も解析できます。', run: function (a) { paDraw(a, 9); }, wait: 3000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'source-to-run': {
      facts: [['フロントエンド', '字句解析器、構文解析器、検査器：テキストを検査済みの木にする'], ['バックエンド', '最適化器とコード生成器：木を実行できるものに変える'],
        ['バイトコード', '実際の CPU ではなく仮想マシン向けのコンパクトな命令'], ['事前コンパイル（AOT）', 'プログラムの実行前に機械語へコンパイルする（C、Rust、Go）'],
        ['インタプリタ', '先に機械語を作らずに、別のプログラムを 1 ステップずつ実行するプログラム']],
      pitfalls: ['「Python はインタプリタ言語だからコンパイラはない」と言ってしまう。CPython はどのモジュールもまずバイトコードにコンパイルし、<code>__pycache__</code> にキャッシュします。',
        '「コンパイル言語」なら必ず速いと思う。実行時にどれだけ仕事（型、メモリ、チェック）があるかは、最初にどの段階が動くかと同じくらい重要です。',
        '段階を省略できると考える。電卓アプリでさえ字句解析と構文解析をしています。段階を飛ばすと、たいていすべてが混ざったバグの多い手書きコードになります。'],
      uses: ['スタックトレースやエラーメッセージを読む：どの段階（構文、名前、型、実行時）で失敗したかがわかれば、どこを見ればよいかがわかります。',
        'ツール選び：リンターやフォーマッターはフロントエンドを、ビルドツールやバンドラはバックエンドを再利用しています。',
        '起動時間の説明：実行時にコンパイルする言語は、起動のたびにそのコストを払います。'],
      interview: [{ q: '<code>python app.py</code> と打ってから最初の行が動くまでに何が起きますか？', a: 'CPython はファイルを読み、字句解析と構文解析で AST にし、AST をバイトコードにコンパイルし（キャッシュ済みの .pyc があれば再利用し）、VM のループがそのバイトコードの実行を始めます。' },
        { q: 'Java はコンパイル言語ですか、インタプリタ言語ですか？', a: '両方です。javac が事前にソースをバイトコードへコンパイルし、JVM がそのバイトコードを解釈実行しつつ、よく使う部分を実行中に機械語へコンパイルします（JIT）。' }]
    },
    'lexing': {
      facts: [['トークン', '種類（NAME、NUMBER、OP…）と、そのテキストと位置'], ['字句（レキシーム）', 'トークンの元になった文字そのもの'],
        ['最長一致', 'いちばん長い一致を取る：<code>&gt;=</code> は <code>&gt;</code> と <code>=</code> ではなく 1 トークン'], ['キーワード', '言語が予約している NAME（<code>if</code>、<code>while</code>）。ふつうは NAME に一致させた後で確認する']],
      pitfalls: ['短い演算子を長い演算子より前に並べる（<code>//</code> より前に <code>/</code>）。長いほうが決して一致しなくなります。',
        '位置を捨ててしまう。行と列がないと、後のエラーメッセージはすべて「どこかがおかしい」になります。',
        'キーワードを NAME より前の専用の正規表現で扱う。<code>iffy</code> が <code>if</code> + <code>fy</code> と解析されます。NAME に一致させてから、キーワードの集合でテキストを調べましょう。'],
      uses: ['エディタのシンタックスハイライトは、ほとんどが字句解析器です。', 'ログ解析や設定ファイルの読み込みも、小さなトークナイザから始まります。',
        'Python 自身の <code>tokenize</code> モジュールを使えば、フォーマッターなどのツールが Python のソースをトークンとして読めます。'],
      interview: [{ q: '字句解析と構文解析を分けるのはなぜ？', a: '文法が小さく保てます（構文解析器が見るのは文字ではなくトークン）。字句解析器は速く単純にでき、段階ごとにわかりやすいエラーが出せます。' },
        { q: '<code>a&lt;=b</code> はどう字句解析しますか？', a: 'NAME a、OP &lt;=、NAME b です。最長一致が勝つように、演算子の規則は <code>&lt;</code> より先に <code>&lt;=</code> を試す必要があります。' }]
    },
    'parsing': {
      facts: [['文法', 'どのトークン列が正しく、どう入れ子になるかを決める規則'], ['再帰下降', '規則ごとに関数 1 つ。規則どうしが呼び合う'],
        ['優先順位', 'どの演算子が強く結びつくか（+ より * が先）'], ['結合性', '同じ優先順位の演算子のまとまり方：8 − 3 − 2 は (8 − 3) − 2'],
        ['AST', '抽象構文木：括弧などの記号を除いた木']],
      pitfalls: ['再帰下降構文解析器で <code>expr := expr + term</code> と書く。関数がまず自分自身を呼び、止まりません（左再帰）。代わりにループを使いましょう。',
        '結合性を間違え、<code>8 - 3 - 2</code> が 3 ではなく 8 − (3 − 2) = 7 になる。',
        '最初のエラーで止まり、メッセージに位置も期待していたものもない。'],
      uses: ['JSON、SQL、テンプレート、設定ファイルの構文解析器。', '業務アプリの中の電卓やルールエンジン。',
        '実用のコンパイラの多く（たとえば Go や Clang）は、良いエラーメッセージを出せるため、手書きの再帰下降構文解析器を使っています。'],
      interview: [{ q: '再帰下降構文解析器は優先順位をどう扱いますか？', a: '優先順位の低い規則が高い規則を呼びます。expr が term を、term が factor を呼びます。優先順位の高い演算子ほど木の深くに入り、先に評価されます。' },
        { q: '左再帰とは何で、なぜ問題なのですか？', a: 'expr := expr + term のように、自分自身で始まる規則です。素朴な再帰下降の関数は自分を永遠に呼び続けます。term の後にループが続く形に書き換えます。' }]
    }
  });
})();
