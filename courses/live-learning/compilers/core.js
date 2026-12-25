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
  var PL_STG = [['Source', 'text'], ['Lexer', 'tokens'], ['Parser', 'tree'], ['Checker', 'meaning'], ['Compiler', 'bytecode'], ['VM', 'result']];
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
    var lbl = ['Now: 13 characters of text', 'Now: 7 tokens', 'Now: a tree', 'Now: a checked tree', 'Now: 6 instructions',
      'Now: running', 'Two halves of one pipeline', 'When do the stages run?', 'Inside CPython', 'Inside CPython'][k];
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
    level: 'core', id: 'source-to-run', title: 'From Text to Running Code', pillar: 'Big picture', file: 'pipeline.py',
    tag: 'Every language turns <b>text</b> into <b>tokens</b>, a <b>tree</b>, <b>instructions</b> and finally a <b>result</b>. Languages differ mostly in when each stage runs.',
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
      I('tcompilers-pl-chk', 596, 150, '<div class="hd">checks</div>✓ <code>x</code> is a name being defined<br>✓ <code>2</code>, <code>3</code>, <code>4</code> are numbers<br>✓ <code>+</code> and <code>*</code> get two numbers each', { w: 190, cls: 'tcompilers-box amber hidden' }) +
      PL_BC.map(function (b, i) {
        return I('tcompilers-pl-b' + i, 200, 130 + i * 34, '<i>' + i + '</i>' + b, { w: 190, h: 28, cls: 'tcompilers-ins green hidden' });
      }).join('') +
      I('tcompilers-pl-res', 450, 190, '<div class="hd">variables after the run</div><div class="tcompilers-kv"><i>x</i><b>' + plRun + '</b></div>', { w: 220, cls: 'tcompilers-box red hidden' }) +
      I('tcompilers-pl-fe', 12, 92, '<b>Front end</b>: understand the code (lexer, parser, checker)', { w: 372, cls: 'tcompilers-note blue hidden' }) +
      I('tcompilers-pl-be', 402, 92, '<b>Back end</b>: make it run (compiler, VM). LLVM, for example, is one back end shared by Clang, Rust and Swift.', { w: 386, cls: 'tcompilers-note green hidden' }) +
      I('tcompilers-pl-aot', 30, 140, '<div class="hd">Ahead of time</div>C, Rust, Go: source → <b>machine code</b> before you run it. The CPU runs that code directly; no VM is needed.', { w: 350, cls: 'tcompilers-box blue hidden' }) +
      I('tcompilers-pl-vm', 420, 140, '<div class="hd">Bytecode + VM</div>Python, Java: source → <b>bytecode</b>, which a virtual machine runs. Java’s VM also compiles busy code to machine code while it runs.', { w: 350, cls: 'tcompilers-box green hidden' }) +
      I('tcompilers-pl-py', 120, 150, '<div class="hd">ast.dump (shortened)</div><code>Assign(x, BinOp(2, Add, BinOp(3, Mult, 4)))</code><br><br><b>dis.dis</b> lists the bytecode CPython really runs. Instruction names change between Python versions, so read them as an example.', { w: 560, cls: 'tcompilers-box purple hidden' }) +
      moral('tcompilers-pl-moral', 'Text → tokens → tree → instructions → result'),
    steps: [
      { line: [1], say: 'A program starts as <b>plain text</b>. To the computer, <code>x = 2 + 3 * 4</code> is just 13 characters; nothing in it means “add” yet.', run: function (a) { plDraw(a, 0); }, wait: 3400 },
      { line: [2], say: 'The <b>lexer</b> groups the characters into <b>tokens</b>: names, operators and numbers. Spaces are dropped, so 13 characters become 7 tokens.', run: function (a) { plDraw(a, 1); }, wait: 3400 },
      { line: [3], say: 'The <b>parser</b> arranges the tokens into a <b>tree</b> that follows the grammar. <code>*</code> sits lower than <code>+</code>, so it is worked out first.', run: function (a) { plDraw(a, 2); }, wait: 3600 },
      { line: [4], say: 'The <b>checker</b> asks whether the tree makes sense: are the names defined, do the types fit? Errors caught here never reach run time.', run: function (a) { plDraw(a, 3); }, wait: 3600 },
      { line: [5, 6], say: 'The <b>compiler</b> flattens the tree into simple <b>instructions</b> for a machine: push the numbers, multiply, add, store the result.', run: function (a) { plDraw(a, 4); }, wait: 3600 },
      { line: [7, 8, 9], say: 'The <b>virtual machine</b> runs the instructions one by one, using a stack. At the end, <code>x</code> holds <b>' + plRun + '</b>.', run: function (a) { plDraw(a, 5); }, wait: 3400 },
      { line: [2, 3, 4, 5, 8], say: 'Lexer, parser and checker form the <b>front end</b>: they understand the code. The compiler and the VM form the <b>back end</b>: they make it run.', run: function (a) { plDraw(a, 6); }, wait: 3800 },
      { line: [5, 8], say: 'Languages differ in <b>when</b> the stages run. C, Rust and Go compile to machine code <b>ahead of time</b>. Python and Java compile to <b>bytecode</b> and run it on a VM.', run: function (a) { plDraw(a, 7); }, wait: 4000 },
      { line: [11, 12, 13, 14], say: 'You can watch CPython do this. <code>ast.dump</code> prints the tree, and <code>dis.dis</code> prints the bytecode it really runs.', run: function (a) { plDraw(a, 8); }, wait: 3600 },
      { line: [1, 2, 3, 4, 5, 8], say: 'Every later lesson zooms into one box of this pipeline.', run: function (a) { plDraw(a, 9); }, wait: 3000 }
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
    ['blue', 'Letters keep matching <code>NAME</code>, so the lexer reads all four: <b>area</b>, one token.'],
    ['gray', 'Spaces match <code>SKIP</code>: matched, then thrown away. They only separate tokens.'],
    ['blue', 'Each token keeps its <b>text</b> and its <b>column</b>. Later stages use the column to point at errors.'],
    ['green', '<b>Maximal munch</b>: a rule takes as many characters as it can. <code>25</code> is one number, not 2 and 5.'],
    ['purple', '<code>//</code> is listed <b>before</b> <code>/</code> in the OP rule, so the longer match wins: one floor-division token.'],
    ['gray', 'The <b>END</b> token tells the parser the input is over. 22 characters → 7 tokens + END.'],
    ['red', 'No rule matches <code>$</code>: <b>SyntaxError: bad char \'$\' at col ' + LX_ERR + '</b>. The position comes free with the scan.'],
    ['green', 'The parser never sees characters or spaces, only this clean token list.']];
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
    a.text('tcompilers-lx-hl', bad ? 'Input with a typo' : 'Input: 22 characters');
    if (LX_NOTE[k]) { tone(a, 'tcompilers-lx-n', LX_NOTE[k][0]); a.text('tcompilers-lx-nt', LX_NOTE[k][1]); }
    lxTk.forEach(function (id, i) { a.rm(id, 'glow'); if (i === n - 1 && k < 7) a.add(id, 'glow'); });
  };
  S.push({
    level: 'core', id: 'lexing', title: 'Lexing: Characters into Tokens', pillar: 'Front end',
    file: 'lexer.py',
    tag: 'The <b>lexer</b> walks the text once, left to right, and cuts it into <b>tokens</b>: kind, text and position. It drops spaces and is the first place to catch a bad character.',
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
      I('tcompilers-lx-tl', 56, 126, 'Tokens out', { cls: 'tcompilers-cap hidden' }) +
      LX.map(function (t, i) {
        return I(lxTk[i], 56 + i * 86, 146, '<i>' + t[0] + '</i><b>' + (t[1] || '∎') + '</b><small>col ' + t[2] + '</small>', { w: 78, h: 64, cls: 'tcompilers-tok ' + LX_TONE[t[0]] + ' hidden' });
      }).join('') +
      I('tcompilers-lx-rules', 40, 236, '<div class="hd">Rules, tried in order</div>' +
        '<div class="tcompilers-kv green"><b>NUMBER</b><i>one or more digits</i></div>' +
        '<div class="tcompilers-kv blue"><b>NAME</b><i>letter or _, then letters, digits</i></div>' +
        '<div class="tcompilers-kv purple"><b>OP</b><i>// first, then = + - * / ( )</i></div>' +
        '<div class="tcompilers-kv gray"><b>SKIP</b><i>spaces and tabs</i></div>', { w: 340, cls: 'tcompilers-box gray hidden' }) +
      I('tcompilers-lx-n', 410, 250, '<span id="tcompilers-lx-nt">–</span>', { w: 360, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-lx-moral', 'A stream of characters becomes a stream of tokens'),
    steps: [
      { line: [19], say: 'The lexer receives <b>22 characters</b> and nothing else. Its job: walk from left to right and cut them into meaningful pieces.', run: function (a) { lxDraw(a, 0); }, wait: 3200 },
      { line: [1, 2, 3, 4, 5, 6, 7, 8], say: 'Each <b>token kind</b> is a small pattern, here one regular expression per kind, tried in order. Text that matches no rule is an error.', run: function (a) { lxDraw(a, 1); }, wait: 3600 },
      { line: [10, 11, 16], say: 'At column 0, letters match <b>NAME</b>, and the lexer keeps reading while letters continue. <code>area</code> becomes one token, with its column.', run: function (a) { lxDraw(a, 2); }, wait: 3600 },
      { line: [12, 13], say: 'Spaces match <b>SKIP</b> and are thrown away. <code>=</code> matches <b>OP</b>.', run: function (a) { lxDraw(a, 3); }, wait: 3000 },
      { line: [16], say: '<code>width</code> is a NAME and <code>*</code> is an OP. Every token keeps its <b>text</b> and its <b>column</b>.', run: function (a) { lxDraw(a, 4); }, wait: 3200 },
      { line: [2], say: '<code>25</code> is <b>one</b> NUMBER token, not two: <code>\\d+</code> takes as many digits as it can.', run: function (a) { lxDraw(a, 5); }, wait: 3200 },
      { line: [4], say: '<code>//</code> could be read as two <code>/</code>. The rule lists <code>//</code> <b>first</b>, so the longer match wins.', run: function (a) { lxDraw(a, 6); }, wait: 3400 },
      { line: [17, 19], say: 'The last <code>2</code>, then an <b>END</b> token so the parser knows where the input stops.', run: function (a) { lxDraw(a, 7); }, wait: 3200 },
      { line: [6, 14, 15], say: 'A character that no rule wants, like <code>$</code>, stops the lexer with its position. Good error messages start here.', run: function (a) { lxDraw(a, 8); }, wait: 3600 },
      { line: [16, 17], say: 'Lexing is simple, fast and done once. Everything after it works with tokens.', run: function (a) { lxDraw(a, 9); }, wait: 3000 }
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
    { row: 'a', cur: 5, fr: 0, ta: ['add', '2', 'mul', '3', '4'], g: true, va: true, n: ['green', 'Leaves first: <b>3 * 4 = ' + PA_MUL + '</b>, then <b>2 + ' + PA_MUL + ' = ' + PA_VA + '</b>.'] },
    { row: 'b', cur: 7, fr: 0, tb: true, g: true, n: ['purple', '<code>(</code> sends <code>parse_factor</code> back to <code>parse_expr</code>. Now <b>2 + 3 = ' + PA_ADD + '</b> first, then <b>' + PA_ADD + ' * 4 = ' + PA_VB + '</b>.'] },
    { row: 'c', cur: 2, fr: 3, g: true, n: ['red', '<b>SyntaxError: expected a number, got \'*\'</b> (col 4). The parser knows exactly what it wanted.'] },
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
    level: 'core', id: 'parsing', title: 'Parsing: Tokens into a Tree', pillar: 'Front end', file: 'parser.py',
    tag: 'A <b>recursive-descent parser</b> turns each grammar rule into a function. Operator <b>precedence</b> falls out of which rule calls which, and ends up as <b>depth in the tree</b>.',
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
      I('tcompilers-pa-sl', 40, 104, 'Call stack (innermost at the bottom)', { cls: 'tcompilers-cap hidden' }) +
      ['parse_expr', 'parse_term', 'parse_factor'].map(function (f, i) {
        return I(paFr[i], 40 + i * 18, 126 + i * 40, f + '()', { w: 200, h: 32, cls: 'tcompilers-ins ' + ['blue', 'purple', 'green'][i] + ' hidden' });
      }).join('') +
      I('tcompilers-pa-g', 40, 256, '<div class="hd">Grammar: one rule per level</div>' +
        '<div class="tcompilers-kv blue"><b>expr</b><i>term, + or − term …</i></div>' +
        '<div class="tcompilers-kv purple"><b>term</b><i>factor, * or / factor …</i></div>' +
        '<div class="tcompilers-kv green"><b>factor</b><i>number or ( expr )</i></div>', { w: 300, cls: 'tcompilers-box gray hidden' }) +
      PTA.html + PTB.html +
      I('tcompilers-pa-amb', 420, 150, '<div class="hd">Which one?</div><code>(2 + 3) * 4</code> = <b>' + PA_VB + '</b><br><code>2 + (3 * 4)</code> = <b>' + PA_VA + '</b><br><br>Same tokens, two meanings. The grammar must pick one.', { w: 300, cls: 'tcompilers-box amber hidden' }) +
      I('tcompilers-pa-n', 400, 320, '<span id="tcompilers-pa-nt">–</span>', { w: 380, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-pa-moral', 'Grammar rules become functions; precedence becomes tree depth'),
    steps: [
      { line: [27, 28], say: 'Tokens are a flat list. <code>2 + 3 * 4</code> could mean <b>(2 + 3) * 4</b> or <b>2 + (3 * 4)</b>. The parser must build exactly one tree.', run: function (a) { paDraw(a, 0); }, wait: 3600 },
      { line: [0, 1, 2], say: 'The grammar has <b>one rule per precedence level</b>: <code>expr</code> for + and −, <code>term</code> for * and /, <code>factor</code> for numbers and brackets.', run: function (a) { paDraw(a, 1); }, wait: 3800 },
      { line: [4, 11, 18, 25], say: 'Each rule is a function. <code>parse_expr</code> calls <code>parse_term</code>, which calls <code>parse_factor</code>, which reads <b>2</b>.', run: function (a) { paDraw(a, 2); }, wait: 3600 },
      { line: [5, 6, 12, 15], say: 'Back in <code>parse_term</code>: the next token is <code>+</code>, not <code>*</code>, so term returns 2. <code>parse_expr</code> sees <code>+</code> and takes it.', run: function (a) { paDraw(a, 3); }, wait: 3800 },
      { line: [7, 11, 12, 13, 14], say: 'For the right side, expr calls term again. Term reads <b>3</b>, sees <code>*</code>, takes it, reads <b>4</b> and builds the <code>*</code> node.', run: function (a) { paDraw(a, 4); }, wait: 3800 },
      { line: [7, 8], say: 'Expr joins both sides under a <code>+</code> node. The <code>*</code> ended up <b>deeper</b>: deeper means it binds tighter and is worked out first.', run: function (a) { paDraw(a, 5); }, wait: 3800 },
      { line: [27], say: 'Evaluate from the leaves up: 3 * 4 = <b>' + PA_MUL + '</b>, then 2 + ' + PA_MUL + ' = <b>' + PA_VA + '</b>. The tree, not the reading order, decides the answer.', run: function (a) { paDraw(a, 6); }, wait: 3600 },
      { line: [19, 20, 21, 22, 28], say: 'Brackets go back to the top rule. Now <code>+</code> sits under <code>*</code>, and the result is <b>' + PA_VB + '</b>.', run: function (a) { paDraw(a, 7); }, wait: 3800 },
      { line: [18, 23, 24], say: 'For <code>2 + * 4</code>, factor wants a number but finds <code>*</code>. The parser stops with a <b>syntax error</b> that names what it expected.', run: function (a) { paDraw(a, 8); }, wait: 3800 },
      { line: [3, 10, 17], say: 'Three short functions parse arithmetic of any length and depth.', run: function (a) { paDraw(a, 9); }, wait: 3000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'source-to-run': {
      facts: [['Front end', 'Lexer, parser and checker: turn text into a checked tree'], ['Back end', 'Optimizer and code generator: turn the tree into something that runs'],
        ['Bytecode', 'Compact instructions for a virtual machine, not for a real CPU'], ['Ahead-of-time (AOT)', 'Compile to machine code before the program runs (C, Rust, Go)'],
        ['Interpreter', 'A program that runs another program, step by step, without making machine code first']],
      pitfalls: ['Saying “Python is interpreted, so it has no compiler”. CPython compiles every module to bytecode first; it caches it in <code>__pycache__</code>.',
        'Thinking “compiled” always means fast. How much work happens at run time (types, memory, checks) matters as much as the stage that runs first.',
        'Treating the stages as optional. Even a calculator app lexes and parses; skipping a stage usually means a bug-prone hand-written mix of all of them.'],
      uses: ['Reading stack traces and error messages: knowing which stage failed (syntax, name, type, run time) tells you where to look.',
        'Choosing tools: linters and formatters reuse the front end; build tools and bundlers reuse the back end.',
        'Explaining start-up time: languages that compile at run time pay that cost on every start.'],
      interview: [{ q: 'What happens between typing <code>python app.py</code> and the first line running?', a: 'CPython reads the file, lexes and parses it into an AST, compiles the AST to bytecode (or reuses a cached .pyc), and its VM loop starts running that bytecode.' },
        { q: 'Is Java compiled or interpreted?', a: 'Both: javac compiles source to bytecode ahead of time, and the JVM interprets that bytecode and compiles busy parts to machine code while the program runs (JIT).' }]
    },
    'lexing': {
      facts: [['Token', 'A kind (NAME, NUMBER, OP…) plus its text and position'], ['Lexeme', 'The exact characters a token was made from'],
        ['Maximal munch', 'Take the longest match: <code>&gt;=</code> is one token, not <code>&gt;</code> and <code>=</code>'], ['Keyword', 'A NAME the language reserves (<code>if</code>, <code>while</code>); usually checked after matching NAME']],
      pitfalls: ['Listing a short operator before a long one (<code>/</code> before <code>//</code>), so the long one can never match.',
        'Throwing away positions. Without line and column, every later error message becomes “something is wrong somewhere”.',
        'Handling keywords with their own regex before NAME: <code>iffy</code> would lex as <code>if</code> + <code>fy</code>. Match NAME, then look the text up in a keyword set.'],
      uses: ['Syntax highlighters in editors are mostly lexers.', 'Log parsers and config readers start with a small tokenizer.',
        'Python’s own <code>tokenize</code> module lets tools such as formatters read Python source as tokens.'],
      interview: [{ q: 'Why separate lexing from parsing?', a: 'It keeps the grammar small (the parser sees tokens, not characters), the lexer can be fast and simple, and each stage gives clearer errors.' },
        { q: 'How would you lex <code>a&lt;=b</code>?', a: 'NAME a, OP &lt;=, NAME b: the operator rule must try <code>&lt;=</code> before <code>&lt;</code> so the longest match wins.' }]
    },
    'parsing': {
      facts: [['Grammar', 'Rules that say which token sequences are valid and how they nest'], ['Recursive descent', 'One function per rule; rules call each other'],
        ['Precedence', 'Which operator binds tighter (* before +)'], ['Associativity', 'How equal operators group: 8 − 3 − 2 is (8 − 3) − 2'],
        ['AST', 'Abstract syntax tree: the tree without brackets and other punctuation']],
      pitfalls: ['Writing <code>expr := expr + term</code> in a recursive-descent parser: the function calls itself first and never stops (left recursion). Use a loop instead.',
        'Getting associativity wrong, so <code>8 - 3 - 2</code> becomes 8 − (3 − 2) = 7 instead of 3.',
        'Stopping at the first error with no position or expectation in the message.'],
      uses: ['Parsers for JSON, SQL, templates and config files.', 'Calculators and rule engines inside business apps.',
        'Many production compilers (for example Go’s and Clang’s) use hand-written recursive-descent parsers because they give good error messages.'],
      interview: [{ q: 'How does a recursive-descent parser handle precedence?', a: 'Lower-precedence rules call higher-precedence ones: expr calls term, term calls factor. The higher-precedence operators end up deeper in the tree and are evaluated first.' },
        { q: 'What is left recursion and why is it a problem?', a: 'A rule that starts with itself, like expr := expr + term. A naive recursive-descent function would call itself forever; rewrite it as term followed by a loop.' }]
    }
  });
})();
