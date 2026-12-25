/* Go track: Foundations lessons (level 'core') + the small stage kit (window.GOL) that every level uses.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k (what is shown,
 * every text, every tone), so a jump or deep link lands on exactly the same picture as playback.
 * Code shown on stage lives under a `code` key, so it stays in English in Japanese.
 * The player has no Go highlighter, so the track uses lang 'javascript' (closest) and, on this page only,
 * swaps in a Go keyword list and the label "Go" (the shared player file is not changed).
 * Every class and id starts with tgolang- (CSS: core.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

  /* Go keywords for the code panel (this page only; lang stays 'javascript' in the lesson data) */
  if (LL.langs && LL.langs.javascript) {
    LL.langs.javascript = {
      label: 'Go',
      re: /(\/\/.*$|\/\*.*?\*\/)|("(?:[^"\\]|\\.)*"|`[^`]*`|'(?:[^'\\]|\\.)')|\b(package|import|func|return|if|else|for|range|switch|case|default|break|continue|go|defer|select|chan|map|struct|interface|type|var|const|nil|true|false|fallthrough|goto)\b|\b(\d+(?:\.\d+)?)\b|\b([A-Z][A-Za-z0-9_]*|string|int|int64|float64|bool|byte|rune|error|any)\b/g,
      cls: ['tc', 'ts', 'tk', 'tn', 'tt']
    };
  }

  var K = window.GOL = {
    I: I, svg: svg, wire: wire, esc: esc, TONES: TONES,
    box: function (id, x, y, w, html, tone) { return I(id, x, y, html, { w: w, cls: 'card ' + (tone || 'gray') + ' hidden' }); },
    chip: function (id, x, y, html, tone) { return I(id, x, y, html, { cls: 'chip ' + (tone || 'gray') + ' hidden' }); },
    note: function (id, x, y, w, html, tone) { return I(id, x, y, html, { w: w, cls: 'tgolang-note ' + (tone || 'amber') + ' hidden' }); },
    label: function (id, x, y, html) { return I(id, x, y, html, { cls: 'label hidden' }); },
    err: function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'tgolang-err hidden' }); },
    term: function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'tgolang-term hidden' }); },
    cell: function (id, x, y, w, h, tone) { return I(id, x, y, '', { w: w, h: h, cls: 'tgolang-cell ' + (tone || 'blue') + ' hidden' }); },
    moral: function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    code: function (s, id, dim) { return '<div class="tgolang-code' + (dim ? ' tgolang-dim' : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + esc(s) + '</div>'; },
    lines: function (pre, arr) { return arr.map(function (s, i) { return '<div class="tgolang-ln" id="' + pre + i + '">' + esc(s) + '</div>'; }).join(''); },
    field: function (id, l, r) { return '<div class="field" id="' + id + '"><i>' + l + '</i><b id="' + id + 'v">' + r + '</b></div>'; },
    on: function (a, ids, cond) {
      String(ids).split(' ').forEach(function (id) {
        if (!id) return;
        var e = a.el(id);
        if (e && e.tagName.toLowerCase() === 'path') { if (cond) a.add(id, 'drawn'); else a.rm(id, 'drawn'); }
        else if (cond) a.show(id); else a.hide(id);
      });
    },
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    cls: function (a, ids, c, cond) { if (cond) a.add(ids, c); else a.rm(ids, c); },
    wtone: function (a, ids, t) { a.rm(ids, 'tgolang-ok tgolang-bad tgolang-blue tgolang-amber'); if (t) a.add(ids, t); },
    err2: function (a, id, msg, ok) { a.text(id + 't', esc(msg)); K.cls(a, id, 'tgolang-okbox', !!ok); },
    tset: function (a, id, msg) { a.text(id + 't', esc(msg)); },
    steps: function (R, rows) {
      return rows.map(function (r, k) {
        return { line: r[0], say: r[1], run: function (a) { R(a, k); if (r[3]) a.flash(r[3]); }, wait: r[2] || 3600 };
      });
    }
  };

  var S = [];

  /* ======================= 1. Your first Go program ======================= */
  var C1 = { code: {
    std: ['fmt', 'os', 'time', 'net/http', 'encoding/json'],
    file: ['package main', 'import "fmt"', 'func main() { … }'],
    name: 'name := "Aiko"', nameT: 'string',
    mod: 'module example.com/hello\ngo 1.24',
    run: '$ go run .', build: '$ go build -o hello .',
    term1: '$ go run .\nHello, Aiko', term2: '$ go build -o hello .\n$ ./hello\nHello, Aiko',
    bin: 'hello', srv: '$ ./hello\nHello, Aiko'
  } };
  var R1 = function (a, k) {
    K.on(a, 'tgolang-c1-file', true);
    [0, 1, 2].forEach(function (i) { K.cls(a, 'tgolang-c1-f' + i, 'tgolang-hot', k === i || (i === 2 && k === 8) || (i === 0 && k === 8)); });
    K.on(a, 'tgolang-c1-std', k >= 1);
    K.cls(a, 'tgolang-c1-s0', 'tgolang-hot', k === 1);
    K.on(a, 'tgolang-c1-var', k >= 3);
    K.on(a, 'tgolang-c1-mod', k >= 4);
    K.on(a, 'tgolang-c1-cmp tgolang-c1-w0 tgolang-c1-term', k >= 5);
    a.text('tgolang-c1-cmpc', esc(k === 5 ? C1.code.run : C1.code.build));
    K.tset(a, 'tgolang-c1-term', k === 5 ? C1.code.term1 : C1.code.term2);
    K.on(a, 'tgolang-c1-bin tgolang-c1-w1', k >= 6);
    K.on(a, 'tgolang-c1-srv tgolang-c1-w2', k >= 7);
    K.on(a, 'tgolang-c1-moral', k >= 8);
  };
  S.push({
    level: 'core', id: 'go-first-program', title: 'Your First Go Program', pillar: 'Basics', file: 'main.go',
    tag: 'A Go program is a <b>package main</b> with a <b>func main</b>. The toolchain compiles it into <b>one file</b> you can run anywhere it was built for.',
    code: [
      '// main.go · Sakura Systems (fictional)',
      'package main',
      '',
      'import "fmt"',
      '',
      'func main() {',
      '    name := "Aiko"',
      '    fmt.Println("Hello,", name)',
      '}',
      '',
      '// $ go mod init example.com/hello',
      '// $ go run .     → Hello, Aiko',
      '// $ go build -o hello .',
      '// $ ./hello      → Hello, Aiko'
    ].join('\n'),
    html: svg(wire('tgolang-c1-w0', 'M 272 196 L 300 196') + wire('tgolang-c1-w1', 'M 500 196 L 528 196') +
        wire('tgolang-c1-w2', 'M 545 236 C 520 262, 460 262, 430 288')) +
      K.box('tgolang-c1-std', 20, 16, 250, '<div class="tgolang-hd">Standard library</div>' +
        C1.code.std.map(function (s, i) { return '<span class="tgolang-ln" id="tgolang-c1-s' + i + '" style="display:inline-block">' + esc(s) + '</span>'; }).join(' '), 'purple') +
      K.box('tgolang-c1-mod', 290, 16, 230, '<div class="tgolang-hd">go.mod</div>' + K.code(C1.code.mod), 'gray') +
      K.box('tgolang-c1-file', 20, 136, 252, '<div class="tgolang-hd">main.go</div>' + K.lines('tgolang-c1-f', C1.code.file), 'blue') +
      K.chip('tgolang-c1-var', 20, 268, esc(C1.code.name) + ' <span class="tgolang-type">' + C1.code.nameT + '</span>', 'green') +
      K.box('tgolang-c1-cmp', 296, 150, 204, '<div class="tgolang-hd">Go toolchain</div><div class="tgolang-code" id="tgolang-c1-cmpc"></div>' +
        '<div class="tgolang-sub">compile + link</div>', 'amber') +
      K.box('tgolang-c1-bin', 530, 136, 250, '<div class="tgolang-hd">' + C1.code.bin + '</div><div class="tgolang-sub">One self-contained file. No Go install needed to run it.</div>', 'green') +
      K.term('tgolang-c1-term', 560, 252, 220) +
      K.box('tgolang-c1-srv', 300, 290, 200, '<div class="tgolang-hd">Linux server</div>' + K.code(C1.code.srv), 'gray') +
      K.moral('tgolang-c1-moral', 'One package main, one func main, one binary'),
    steps: K.steps(R1, [
      [[1], 'Every Go file starts with a <b>package</b> line. <b>package main</b> means "this builds a program", not a library.', 3400, 'tgolang-c1-file'],
      [[3], '<b>import</b> brings in other packages. <b>fmt</b> (format) comes from the large <b>standard library</b>, so printing needs no extra download.', 3800, 'tgolang-c1-std'],
      [[5, 8], 'A program starts at <b>func main</b> in package main. When main returns, the program ends.', 3400],
      [[6, 7], '<b>:=</b> declares a variable and sets it. Go sees "Aiko" and gives name the type <b>string</b>.', 3400, 'tgolang-c1-var'],
      [[10], '<b>go mod init</b> writes <b>go.mod</b>: the module name used in imports, and the Go version the code expects.', 3800, 'tgolang-c1-mod'],
      [[11], '<b>go run .</b> compiles to a temporary file and runs it at once: handy while you write code.', 3400, 'tgolang-c1-term'],
      [[12], '<b>go build</b> compiles to machine code and writes one executable file, here called <b>hello</b>.', 3400, 'tgolang-c1-bin'],
      [[13], 'Copy that file to a server with the same OS and CPU and run it. No interpreter, no runtime to install.', 3600, 'tgolang-c1-srv'],
      [[1, 5], 'Go keeps the start small: one <b>package main</b>, one <b>func main</b>, and a single binary to ship.', 3400]
    ])
  });

  /* ======================= 2. Variables, types and zero values ======================= */
  var D2 = { PRICE: 1200, COUNT: 3, TAX: 10 };
  var D2_TOTAL = D2.PRICE * D2.COUNT * (100 + D2.TAX) / 100, D2_AVG = D2_TOTAL / D2.COUNT;
  if (D2_TOTAL !== 3960 || D2_AVG !== 1320) throw new Error('go-types-zero: data drifted');
  var C2 = { code: {
    vars: [['count', 'int', '0', String(D2.COUNT)], ['label', 'string', '""', '"Tea set"'], ['paid', 'bool', 'false', 'false'], ['rate', 'float64', '0', '0']],
    price: String(D2.PRICE), tax: String(D2.TAX),
    calc: D2.PRICE + ' × ' + D2.COUNT + ' × ' + (100 + D2.TAX) + ' / 100 = ' + D2_TOTAL,
    out: '$ go run .\nTea set ' + D2_TOTAL,
    avg: 'avg := float64(total) / float64(count)', avgV: String(D2_AVG),
    errs: 'total + rate\n  ✗ invalid operation: mismatched types int and float64\ncount = "three"\n  ✗ cannot use "three" (untyped string constant) as int value'
  } };
  var R2 = function (a, k) {
    C2.code.vars.forEach(function (v, i) {
      K.on(a, 'tgolang-c2-v' + i, true);
      var changed = k >= 1 && i < 2;
      a.text('tgolang-c2-v' + i + 'v', esc(changed ? v[3] : v[2]));
      K.tone(a, 'tgolang-c2-v' + i, changed ? 'blue' : 'gray');
    });
    K.on(a, 'tgolang-c2-pr', k >= 2);
    K.on(a, 'tgolang-c2-tx', k >= 3);
    K.on(a, 'tgolang-c2-calc', k >= 4);
    K.on(a, 'tgolang-c2-term', k >= 5);
    K.tset(a, 'tgolang-c2-term', C2.code.out);
    K.on(a, 'tgolang-c2-avg', k >= 6);
    K.on(a, 'tgolang-c2-err', k === 7);
    K.err2(a, 'tgolang-c2-err', C2.code.errs);
    K.on(a, 'tgolang-c2-moral', k >= 8);
  };
  var varBox = function (i, x, y) {
    var v = C2.code.vars[i];
    return K.box('tgolang-c2-v' + i, x, y, 170, '<div class="tgolang-hd">' + v[0] + ' <span class="tgolang-type">' + v[1] + '</span></div>' +
      '<div class="tgolang-big" id="tgolang-c2-v' + i + 'v"></div>', 'gray');
  };
  S.push({
    level: 'core', id: 'go-types-zero', title: 'Variables, Types and Zero Values', pillar: 'Types', file: 'cart.go',
    tag: 'Every Go variable has one <b>fixed type</b> and starts at a <b>zero value</b>, so there is no "undefined" and no silent conversion.',
    code: [
      '// cart.go · PaperKite shop (fictional)',
      'var count int      // 0',
      'var label string   // ""',
      'var paid bool      // false',
      'var rate float64   // 0',
      '',
      'count = 3',
      'label = "Tea set"',
      'price := 1200      // int (inferred)',
      'const taxPct = 10  // untyped const',
      'total := price * count *',
      '    (100 + taxPct) / 100',
      'fmt.Println(label, total)',
      '// Tea set 3960',
      '',
      'avg := float64(total) / float64(count)',
      '// 1320',
      '// total + rate    ✗ mismatched types',
      '// count = "three" ✗ not an int'
    ].join('\n'),
    html: varBox(0, 20, 16) + varBox(1, 205, 16) + varBox(2, 20, 112) + varBox(3, 205, 112) +
      K.box('tgolang-c2-pr', 410, 16, 170, '<div class="tgolang-hd">price <span class="tgolang-type">int</span></div><div class="tgolang-big">' + C2.code.price + '</div>' +
        '<div class="tgolang-sub">type inferred by :=</div>', 'green') +
      K.box('tgolang-c2-tx', 600, 16, 180, '<div class="tgolang-hd">const taxPct</div><div class="tgolang-big">' + C2.code.tax + '</div>' +
        '<div class="tgolang-sub">fixed at compile time</div>', 'purple') +
      K.box('tgolang-c2-calc', 410, 128, 370, '<div class="tgolang-hd">total <span class="tgolang-type">int</span></div>' + K.code(C2.code.calc), 'amber') +
      K.term('tgolang-c2-term', 410, 212, 370) +
      K.box('tgolang-c2-avg', 20, 212, 370, K.code(C2.code.avg) + '<div class="tgolang-sub">→ <b>' + C2.code.avgV + '</b> <span class="tgolang-type">float64</span> written out, never automatic</div>', 'blue') +
      K.err('tgolang-c2-err', 20, 298, 760) +
      K.moral('tgolang-c2-moral', 'One fixed type per variable, a safe zero value to start'),
    steps: K.steps(R2, [
      [[1, 2, 3, 4], 'A <b>var</b> declaration gives a name and a <b>type</b>. With no value, Go sets the <b>zero value</b>: 0, "", false.', 3800],
      [[6, 7], 'Assignment changes the value, never the type: count is always an int, label always a string.', 3400, 'tgolang-c2-v0v tgolang-c2-v1v'],
      [[8], '<b>:=</b> declares and infers in one go: 1200 has no decimal point, so price is an <b>int</b>. := only works inside functions.', 3800, 'tgolang-c2-pr'],
      [[9], 'A <b>const</b> is fixed at compile time. An untyped constant like taxPct fits wherever a number fits.', 3400, 'tgolang-c2-tx'],
      [[10, 11], 'Money in yen stays in integers: 1200 × 3 × 110 / 100 = <b>3960</b>. Integer maths has no rounding surprises.', 3800, 'tgolang-c2-calc'],
      [[12, 13], '<b>fmt.Println</b> prints its values with a space between them: <b>Tea set 3960</b>.', 3200, 'tgolang-c2-term'],
      [[15, 16], 'Go never converts number types for you. You write <b>float64(…)</b> yourself, and the average is <b>1320</b>.', 3600, 'tgolang-c2-avg'],
      [[17, 18], 'Mixing types is a <b>compile error</b>, not a surprise at run time. So is a local variable you declare and never use.', 3800, 'tgolang-c2-err'],
      [[1, 8], 'Every value has one fixed type, and every variable starts at a safe <b>zero value</b>.', 3200]
    ])
  });

  /* ======================= 3. Slices and maps ======================= */
  var D3 = { FIRST: [120, 80, 200], FOURTH: 50, FIFTH: 90, NEWCAP: 8, EDIT: 85 };
  var D3_ALL = D3.FIRST.concat([D3.FOURTH, D3.FIFTH]);
  var D3_TOPCAP = D3.NEWCAP - 1;
  if (D3_ALL.length !== 5 || D3_TOPCAP !== 7 || D3_ALL[1] !== 80) throw new Error('go-slices-maps: data drifted');
  var C3 = { code: {
    look: 'stock["pen"] → 0, false',
    keys: [['"tea"', '12'], ['"cup"', '0'], ['"pen"', '5']],
    mapHd: 'stock map[string]int',
    arrA: 'array A · cap 4', arrB: 'array B · cap 8'
  } };
  var cellX = function (i) { return 200 + i * 62; };
  var R3 = function (a, k) {
    var lenV = k === 0 ? 0 : k === 1 ? 3 : k === 2 ? 4 : 5, capV = k >= 3 ? D3.NEWCAP : 4;
    K.on(a, 'tgolang-c3-hd tgolang-c3-la', true);
    a.text('tgolang-c3-hd0v', k >= 3 ? '→ B[0]' : '→ A[0]');
    a.text('tgolang-c3-hd1v', String(lenV));
    a.text('tgolang-c3-hd2v', String(capV));
    K.on(a, 'tgolang-c3-wa', k < 3);
    K.on(a, 'tgolang-c3-wb', k >= 3);
    for (var i = 0; i < 4; i++) {
      var filled = (k >= 1 && i < 3) || (k >= 2 && i === 3);
      K.on(a, 'tgolang-c3-a' + i, true);
      a.text('tgolang-c3-a' + i, filled ? String(D3_ALL[i]) : '');
      K.cls(a, 'tgolang-c3-a' + i, 'tgolang-full', filled);
      K.cls(a, 'tgolang-c3-a' + i, 'tgolang-dimmed', k >= 3);
    }
    K.cls(a, 'tgolang-c3-la', 'tgolang-dimmed', k >= 3);
    K.on(a, 'tgolang-c3-gc', k >= 3);
    K.on(a, 'tgolang-c3-lb', k >= 3);
    for (var j = 0; j < D3.NEWCAP; j++) {
      K.on(a, 'tgolang-c3-b' + j, k >= 3);
      var v = j < 5 ? (j === 1 && k >= 5 ? D3.EDIT : D3_ALL[j]) : '';
      a.text('tgolang-c3-b' + j, String(v));
      K.cls(a, 'tgolang-c3-b' + j, 'tgolang-full', j < 5);
      K.cls(a, 'tgolang-c3-b' + j, 'tgolang-hot', (k === 4 || k === 5) && (j === 1 || j === 2));
    }
    K.on(a, 'tgolang-c3-top tgolang-c3-wt', k >= 4 && k <= 5);
    K.on(a, 'tgolang-c3-map', k >= 6);
    K.on(a, 'tgolang-c3-m2', k >= 8);
    K.cls(a, 'tgolang-c3-m1', 'tgolang-gone', k >= 8);
    K.on(a, 'tgolang-c3-look', k === 7);
    K.on(a, 'tgolang-c3-rnd', k === 8);
    K.on(a, 'tgolang-c3-moral', k >= 9);
  };
  var cellsA = [0, 1, 2, 3].map(function (i) { return K.cell('tgolang-c3-a' + i, cellX(i), 44, 54, 40); }).join('');
  var cellsB = [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return K.cell('tgolang-c3-b' + i, cellX(i), 134, 54, 40, 'green'); }).join('');
  S.push({
    level: 'core', id: 'go-slices-maps', title: 'Slices and Maps', pillar: 'Collections', file: 'stock.go',
    tag: 'A <b>slice</b> is a window onto an array that grows by copying; a <b>map</b> looks values up by key. Both are everyday Go.',
    code: [
      '// stock.go · slices and maps',
      'orders := make([]int, 0, 4)',
      'orders = append(orders, 120, 80, 200)',
      'fmt.Println(len(orders), cap(orders))',
      '// 3 4',
      '',
      'orders = append(orders, 50) // fits',
      'orders = append(orders, 90) // new array',
      '',
      'top := orders[1:3]   // [80 200]',
      'top[0] = 85          // orders[1] too',
      '',
      'stock := map[string]int{',
      '    "tea": 12, "cup": 0}',
      'n, ok := stock["pen"]  // 0 false',
      'stock["pen"] = 5',
      'delete(stock, "cup")',
      'for item, qty := range stock {',
      '    fmt.Println(item, qty)',
      '}'
    ].join('\n'),
    html: svg(wire('tgolang-c3-wa', 'M 172 64 L 196 64') + wire('tgolang-c3-wb', 'M 172 84 C 186 104, 184 150, 196 154') +
        wire('tgolang-c3-wt', 'M 172 236 C 230 236, 289 214, 289 178', { cls: 'tgolang-amber' })) +
      K.box('tgolang-c3-hd', 20, 16, 152, '<div class="tgolang-hd">orders</div>' + K.field('tgolang-c3-hd0', 'ptr', '') +
        K.field('tgolang-c3-hd1', 'len', '') + K.field('tgolang-c3-hd2', 'cap', ''), 'blue') +
      K.label('tgolang-c3-la', 200, 22, C3.code.arrA) + cellsA +
      K.label('tgolang-c3-gc', 460, 56, 'old array: freed by the garbage collector') +
      K.label('tgolang-c3-lb', 200, 112, C3.code.arrB) + cellsB +
      K.box('tgolang-c3-top', 20, 200, 152, '<div class="tgolang-hd">top</div>' + K.field('tgolang-c3-t0', 'ptr', '→ B[1]') +
        K.field('tgolang-c3-t1', 'len', '2') + K.field('tgolang-c3-t2', 'cap', String(D3_TOPCAP)), 'amber') +
      K.box('tgolang-c3-map', 420, 200, 360, '<div class="tgolang-hd">' + esc(C3.code.mapHd) + '</div>' +
        C3.code.keys.map(function (r, i) { return K.field('tgolang-c3-m' + i, esc(r[0]), r[1]); }).join(''), 'purple') +
      K.chip('tgolang-c3-look', 200, 310, esc(C3.code.look), 'amber') +
      K.note('tgolang-c3-rnd', 190, 300, 215, '<b>range</b> over a map visits keys in a random order.', 'amber') +
      K.moral('tgolang-c3-moral', 'Slices share arrays and grow by copying; maps need the comma-ok check'),
    steps: K.steps(R3, [
      [[1], 'A <b>slice</b> is a small header (pointer, length, capacity) over an <b>array</b>. make([]int, 0, 4) reserves room for 4.', 3800],
      [[2, 3, 4], '<b>append</b> writes into the free room: three orders, so len is <b>3</b> and cap stays <b>4</b>.', 3400, 'tgolang-c3-hd1v'],
      [[6], 'One more fits exactly: len <b>4</b>, cap <b>4</b>. The array is now full.', 3200, 'tgolang-c3-a3'],
      [[7], 'The next append has no room, so Go makes a <b>bigger array</b> (about double for small slices), copies the values and points the slice at it.', 4200],
      [[9], 'orders[1:3] is a new header over the <b>same array</b>: [80 200], len 2, cap 7. Nothing is copied.', 3800, 'tgolang-c3-top'],
      [[10], 'So writing top[0] = 85 also changes <b>orders[1]</b>. Use copy or slices.Clone when you need an independent slice.', 4000, 'tgolang-c3-b1'],
      [[12, 13], 'A <b>map</b> stores key → value pairs with fast lookup by key. Here: item name → units in stock.', 3400, 'tgolang-c3-map'],
      [[14], 'A missing key returns the <b>zero value</b>. The second result, <b>ok</b>, tells "missing" apart from a real 0.', 3800, 'tgolang-c3-look'],
      [[15, 16, 17, 18, 19], 'Assign to add, <b>delete</b> to remove, <b>range</b> to loop. Map order is random on purpose: never rely on it.', 3800],
      [[1, 12], 'Slices share arrays and grow by copying; maps need the <b>comma-ok</b> check.', 3200]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'go-first-program': {
      facts: [['package main', 'Builds an executable; any other package name builds a library'], ['go.mod', 'Module path, Go version and dependencies'],
        ['go run / go build', 'Compile and run now / compile to a file'], ['gofmt', 'The one standard code format; editors run it on save'],
        ['GOOS / GOARCH', 'Cross-compile, e.g. GOOS=linux GOARCH=arm64 go build']],
      pitfalls: ['An unused import is a compile error, not a warning. Remove it or let your editor (goimports) do it.',
        'Opening brace on the next line breaks the build: Go inserts semicolons at line ends, so { must stay on the same line.',
        'A binary built on a Mac does not run on a Linux server unless you cross-compile for linux.'],
      uses: ['Command-line tools shipped as one file (many cloud and DevOps tools are written in Go).',
        'Small web services and APIs that start in milliseconds inside containers.'],
      interview: [{ q: 'Why is deploying a Go service often simpler than deploying an interpreted-language service?', a: 'go build produces a single executable with the runtime and dependencies inside. You copy one file (or a tiny container image); no interpreter or package install on the server.' },
        { q: 'What makes a Go package an executable?', a: 'It is named main and has a func main with no arguments and no return value. Execution starts there.' }]
    },
    'go-types-zero': {
      facts: [['Zero values', 'int 0 · float64 0 · string "" · bool false · pointer, slice, map, chan, func, interface nil'],
        ['var x T', 'Declare with a type; works at package level too'], [':=', 'Declare and infer; only inside functions'],
        ['Conversion', 'T(v), always written out: float64(n), int(f)'], ['const', 'Compile-time value; untyped constants adapt to the context']],
      pitfalls: ['Using := inside an if or for block creates a new variable that hides (shadows) the outer one.',
        'int(f) truncates toward zero: int(2.9) is 2. Round first with math.Round if you need rounding.',
        'Floats for money drift (0.1 + 0.2 is not exactly 0.3). Keep yen in integers.'],
      uses: ['Zero values make structs usable without constructors: a zero bytes.Buffer or sync.Mutex is ready to use.',
        'Explicit conversions make unit mistakes visible in code review (time.Duration vs int).'],
      interview: [{ q: 'What does a declared but unassigned string hold in Go?', a: 'The zero value, the empty string "". Go has no undefined: every type has a zero value.' },
        { q: 'Why does 1200 + 0.5 work as a constant expression but price + rate fails when price is int and rate is float64?', a: 'Untyped constants are converted to fit the context at compile time. Typed variables are never converted implicitly, so int + float64 is a mismatched-types error.' }]
    },
    'go-slices-maps': {
      facts: [['Slice header', 'pointer + len + cap (three words)'], ['append', 'Returns a slice; always assign it back'],
        ['s[i:j]', 'New header over the same array, len j-i'], ['v, ok := m[k]', 'ok is false when the key is missing'],
        ['nil map', 'Reading is fine; writing panics. Create with make or a literal']],
      pitfalls: ['Two slices over one array: append to one can overwrite data the other sees. Clone when you hand a slice out.',
        'Writing to a map from several goroutines at once crashes the program (fatal error: concurrent map writes).',
        'Tests that print a map and compare text fail at random, because iteration order is random.'],
      uses: ['make([]T, 0, n) when you know the size avoids repeated growing and copying.',
        'map[string]struct{} is the usual set type; map[string]int counts things.'],
      interview: [{ q: 'You append to a slice and another slice that was cut from it changes too. Why?', a: 'Both headers point at the same backing array. While there is capacity, append writes in place, so the other slice sees it. After a reallocation they no longer share.' },
        { q: 'How do you tell a missing key from a stored zero in a Go map?', a: 'Use the two-value form: v, ok := m[key]. ok is false when the key is not present.' }]
    }
  });
})();
