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
    level: 'core', id: 'go-first-program', title: 'はじめての Go プログラム', pillar: '基本', file: 'main.go',
    tag: 'Go のプログラムは <b>func main</b> を持つ <b>package main</b> です。ツールチェーンはそれを<b>1 つのファイル</b>にコンパイルし、ビルド対象の環境ならどこでも実行できます。',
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
      K.box('tgolang-c1-std', 20, 16, 250, '<div class="tgolang-hd">標準ライブラリ</div>' +
        C1.code.std.map(function (s, i) { return '<span class="tgolang-ln" id="tgolang-c1-s' + i + '" style="display:inline-block">' + esc(s) + '</span>'; }).join(' '), 'purple') +
      K.box('tgolang-c1-mod', 290, 16, 230, '<div class="tgolang-hd">go.mod</div>' + K.code(C1.code.mod), 'gray') +
      K.box('tgolang-c1-file', 20, 136, 252, '<div class="tgolang-hd">main.go</div>' + K.lines('tgolang-c1-f', C1.code.file), 'blue') +
      K.chip('tgolang-c1-var', 20, 268, esc(C1.code.name) + ' <span class="tgolang-type">' + C1.code.nameT + '</span>', 'green') +
      K.box('tgolang-c1-cmp', 296, 150, 204, '<div class="tgolang-hd">Go ツールチェーン</div><div class="tgolang-code" id="tgolang-c1-cmpc"></div>' +
        '<div class="tgolang-sub">コンパイル + リンク</div>', 'amber') +
      K.box('tgolang-c1-bin', 530, 136, 250, '<div class="tgolang-hd">' + C1.code.bin + '</div><div class="tgolang-sub">自己完結した 1 ファイル。実行に Go のインストールは不要。</div>', 'green') +
      K.term('tgolang-c1-term', 560, 252, 220) +
      K.box('tgolang-c1-srv', 300, 290, 200, '<div class="tgolang-hd">Linux サーバー</div>' + K.code(C1.code.srv), 'gray') +
      K.moral('tgolang-c1-moral', 'package main 1 つ、func main 1 つ、バイナリ 1 つ'),
    steps: K.steps(R1, [
      [[1], 'Go のファイルは必ず <b>package</b> 行で始まります。<b>package main</b> は「ライブラリではなくプログラムを作る」という意味です。', 3400, 'tgolang-c1-file'],
      [[3], '<b>import</b> は他のパッケージを取り込みます。<b>fmt</b> (format) は充実した<b>標準ライブラリ</b>の一部なので、表示に追加ダウンロードは要りません。', 3800, 'tgolang-c1-std'],
      [[5, 8], 'プログラムは package main の <b>func main</b> から始まります。main が戻るとプログラムは終わります。', 3400],
      [[6, 7], '<b>:=</b> は変数を宣言して値を入れます。Go は "Aiko" を見て name を <b>string</b> 型にします。', 3400, 'tgolang-c1-var'],
      [[10], '<b>go mod init</b> は <b>go.mod</b> を作ります。import で使うモジュール名と、コードが前提とする Go のバージョンが入ります。', 3800, 'tgolang-c1-mod'],
      [[11], '<b>go run .</b> は一時ファイルにコンパイルしてすぐ実行します。コードを書いている間に便利です。', 3400, 'tgolang-c1-term'],
      [[12], '<b>go build</b> は機械語にコンパイルし、実行ファイルを 1 つ書き出します。ここでは <b>hello</b> です。', 3400, 'tgolang-c1-bin'],
      [[13], 'そのファイルを同じ OS と CPU のサーバーにコピーすれば実行できます。インタープリターもランタイムのインストールも不要です。', 3600, 'tgolang-c1-srv'],
      [[1, 5], 'Go は始まりがシンプルです。<b>package main</b> が 1 つ、<b>func main</b> が 1 つ、出荷するのはバイナリ 1 つです。', 3400]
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
    level: 'core', id: 'go-types-zero', title: '変数、型、ゼロ値', pillar: '型', file: 'cart.go',
    tag: 'Go の変数はどれも<b>固定の型</b>を 1 つ持ち、<b>ゼロ値</b>から始まります。だから「undefined」も暗黙の変換もありません。',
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
        '<div class="tgolang-sub">:= が型を推論</div>', 'green') +
      K.box('tgolang-c2-tx', 600, 16, 180, '<div class="tgolang-hd">const taxPct</div><div class="tgolang-big">' + C2.code.tax + '</div>' +
        '<div class="tgolang-sub">コンパイル時に決まる</div>', 'purple') +
      K.box('tgolang-c2-calc', 410, 128, 370, '<div class="tgolang-hd">total <span class="tgolang-type">int</span></div>' + K.code(C2.code.calc), 'amber') +
      K.term('tgolang-c2-term', 410, 212, 370) +
      K.box('tgolang-c2-avg', 20, 212, 370, K.code(C2.code.avg) + '<div class="tgolang-sub">→ <b>' + C2.code.avgV + '</b> <span class="tgolang-type">float64</span> 明示的に書く。自動変換はない</div>', 'blue') +
      K.err('tgolang-c2-err', 20, 298, 760) +
      K.moral('tgolang-c2-moral', '変数ごとに固定の型 1 つ、安全なゼロ値から始まる'),
    steps: K.steps(R2, [
      [[1, 2, 3, 4], '<b>var</b> 宣言は名前と<b>型</b>を与えます。値がなければ Go は<b>ゼロ値</b>を入れます: 0、""、false。', 3800],
      [[6, 7], '代入で変わるのは値だけで、型は変わりません。count は常に int、label は常に string です。', 3400, 'tgolang-c2-v0v tgolang-c2-v1v'],
      [[8], '<b>:=</b> は宣言と推論を一度に行います。1200 には小数点がないので price は <b>int</b> です。:= は関数の中でしか使えません。', 3800, 'tgolang-c2-pr'],
      [[9], '<b>const</b> はコンパイル時に決まります。taxPct のような型なし定数は、数が入る場所ならどこにでも合います。', 3400, 'tgolang-c2-tx'],
      [[10, 11], '円の金額は整数のままにします: 1200 × 3 × 110 / 100 = <b>3960</b>。整数の計算なら丸めの驚きがありません。', 3800, 'tgolang-c2-calc'],
      [[12, 13], '<b>fmt.Println</b> は値の間に空白を入れて表示します: <b>Tea set 3960</b>。', 3200, 'tgolang-c2-term'],
      [[15, 16], 'Go が数値の型を勝手に変換することはありません。<b>float64(…)</b> は自分で書きます。平均は <b>1320</b> です。', 3600, 'tgolang-c2-avg'],
      [[17, 18], '型を混ぜると実行時の驚きではなく<b>コンパイルエラー</b>になります。宣言して使わないローカル変数も同じです。', 3800, 'tgolang-c2-err'],
      [[1, 8], 'どの値にも固定の型が 1 つあり、どの変数も安全な<b>ゼロ値</b>から始まります。', 3200]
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
    level: 'core', id: 'go-slices-maps', title: 'スライスとマップ', pillar: 'コレクション', file: 'stock.go',
    tag: '<b>スライス</b>は配列をのぞく窓で、コピーして伸びます。<b>マップ</b>はキーで値を引きます。どちらも日常的な Go です。',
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
      K.label('tgolang-c3-gc', 460, 56, '古い配列: ガベージコレクターが解放') +
      K.label('tgolang-c3-lb', 200, 112, C3.code.arrB) + cellsB +
      K.box('tgolang-c3-top', 20, 200, 152, '<div class="tgolang-hd">top</div>' + K.field('tgolang-c3-t0', 'ptr', '→ B[1]') +
        K.field('tgolang-c3-t1', 'len', '2') + K.field('tgolang-c3-t2', 'cap', String(D3_TOPCAP)), 'amber') +
      K.box('tgolang-c3-map', 420, 200, 360, '<div class="tgolang-hd">' + esc(C3.code.mapHd) + '</div>' +
        C3.code.keys.map(function (r, i) { return K.field('tgolang-c3-m' + i, esc(r[0]), r[1]); }).join(''), 'purple') +
      K.chip('tgolang-c3-look', 200, 310, esc(C3.code.look), 'amber') +
      K.note('tgolang-c3-rnd', 190, 300, 215, 'マップに対する <b>range</b> はキーをランダムな順で回ります。', 'amber') +
      K.moral('tgolang-c3-moral', 'スライスは配列を共有しコピーで伸びる。マップは comma-ok で確認する'),
    steps: K.steps(R3, [
      [[1], '<b>スライス</b>は<b>配列</b>の上に載った小さなヘッダー (ポインター、長さ、容量) です。make([]int, 0, 4) は 4 つ分の場所を確保します。', 3800],
      [[2, 3, 4], '<b>append</b> は空いた場所に書き込みます。注文が 3 件なので len は <b>3</b>、cap は <b>4</b> のままです。', 3400, 'tgolang-c3-hd1v'],
      [[6], 'もう 1 件でちょうど収まります: len <b>4</b>、cap <b>4</b>。配列は満杯です。', 3200, 'tgolang-c3-a3'],
      [[7], '次の append には空きがないので、Go は<b>大きな配列</b>を作り (小さなスライスなら約 2 倍)、値をコピーして、スライスをそちらに向けます。', 4200],
      [[9], 'orders[1:3] は<b>同じ配列</b>の上の新しいヘッダーです: [80 200]、len 2、cap 7。何もコピーされません。', 3800, 'tgolang-c3-top'],
      [[10], 'だから top[0] = 85 と書くと <b>orders[1]</b> も変わります。独立したスライスが必要なら copy か slices.Clone を使います。', 4000, 'tgolang-c3-b1'],
      [[12, 13], '<b>マップ</b>はキー → 値の組を保存し、キーで素早く引けます。ここでは商品名 → 在庫数です。', 3400, 'tgolang-c3-map'],
      [[14], 'ないキーは<b>ゼロ値</b>を返します。2 つ目の結果 <b>ok</b> で、「ない」と本当の 0 を区別します。', 3800, 'tgolang-c3-look'],
      [[15, 16, 17, 18, 19], '代入で追加、<b>delete</b> で削除、<b>range</b> でループ。マップの順序はわざとランダムなので、決して当てにしないこと。', 3800],
      [[1, 12], 'スライスは配列を共有しコピーで伸びる。マップは <b>comma-ok</b> で確認します。', 3200]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'go-first-program': {
      facts: [['package main', '実行ファイルを作る。他のパッケージ名ならライブラリ'], ['go.mod', 'モジュールパス、Go のバージョン、依存関係'],
        ['go run / go build', '今すぐコンパイルして実行 / ファイルにコンパイル'], ['gofmt', '唯一の標準コード書式。エディターが保存時に実行'],
        ['GOOS / GOARCH', 'クロスコンパイル (例: GOOS=linux GOARCH=arm64 go build)']],
      pitfalls: ['使わない import は警告ではなくコンパイルエラーです。消すか、エディター (goimports) に任せます。',
        '開き波かっこを次の行に書くとビルドが壊れます。Go は行末にセミコロンを補うので、{ は同じ行に置きます。',
        'Mac でビルドしたバイナリは、linux 向けにクロスコンパイルしない限り Linux サーバーでは動きません。'],
      uses: ['1 ファイルで配布するコマンドラインツール (クラウドや DevOps のツールの多くが Go 製)。',
        'コンテナ内でミリ秒単位で起動する小さな Web サービスや API。'],
      interview: [{ q: 'Go のサービスのデプロイが、インタープリター型言語より簡単なことが多いのはなぜ?', a: 'go build はランタイムと依存関係を含んだ実行ファイルを 1 つ作ります。コピーするのは 1 ファイル (または小さなコンテナイメージ) だけで、サーバーにインタープリターやパッケージを入れる必要がありません。' },
        { q: 'Go のパッケージを実行ファイルにする条件は?', a: '名前が main で、引数も戻り値もない func main を持つこと。実行はそこから始まります。' }]
    },
    'go-types-zero': {
      facts: [['ゼロ値', 'int 0 · float64 0 · string "" · bool false · ポインター、スライス、マップ、chan、func、interface は nil'],
        ['var x T', '型を指定して宣言。パッケージレベルでも使える'], [':=', '宣言と推論。関数の中だけ'],
        ['型変換', 'T(v)。必ず明示的に書く: float64(n)、int(f)'], ['const', 'コンパイル時の値。型なし定数は文脈に合わせる']],
      pitfalls: ['if や for のブロック内で := を使うと、外側の変数を隠す (シャドーイングする) 新しい変数ができます。',
        'int(f) はゼロ方向に切り捨てます: int(2.9) は 2。四捨五入したいなら先に math.Round を使います。',
        'お金に浮動小数点を使うと誤差が出ます (0.1 + 0.2 はちょうど 0.3 ではない)。円は整数で持ちます。'],
      uses: ['ゼロ値のおかげで、構造体はコンストラクターなしで使えます。ゼロ値の bytes.Buffer や sync.Mutex はそのまま使えます。',
        '明示的な変換で、単位の間違いがコードレビューで見えるようになります (time.Duration と int など)。'],
      interview: [{ q: '宣言だけして代入していない string には Go で何が入っている?', a: 'ゼロ値、つまり空文字列 "" です。Go に undefined はなく、どの型にもゼロ値があります。' },
        { q: '1200 + 0.5 は定数式として通るのに、price が int で rate が float64 のとき price + rate が失敗するのはなぜ?', a: '型なし定数はコンパイル時に文脈に合わせて変換されます。型付きの変数は暗黙に変換されないので、int + float64 は型の不一致エラーです。' }]
    },
    'go-slices-maps': {
      facts: [['スライスヘッダー', 'ポインター + len + cap (3 ワード)'], ['append', 'スライスを返す。必ず代入し直す'],
        ['s[i:j]', '同じ配列の上の新しいヘッダー、len は j-i'], ['v, ok := m[k]', 'キーがないと ok は false'],
        ['nil map', '読むのは問題なし、書くと panic。make かリテラルで作る']],
      pitfalls: ['1 つの配列に 2 つのスライス: 片方への append が、もう片方が見ているデータを上書きすることがあります。スライスを外に渡すときは Clone します。',
        '複数のゴルーチンから同時にマップへ書くと、プログラムが落ちます (fatal error: concurrent map writes)。',
        'マップを表示して文字列比較するテストは、反復順がランダムなのでたまに失敗します。'],
      uses: ['サイズが分かっているなら make([]T, 0, n) で、伸長とコピーの繰り返しを避けられます。',
        'map[string]struct{} が定番の集合型、map[string]int は数え上げに使います。'],
      interview: [{ q: 'スライスに append したら、そこから切り出した別のスライスまで変わった。なぜ?', a: '両方のヘッダーが同じ裏の配列を指しているからです。容量が残っている間、append はその場に書くので、もう一方にも見えます。再確保の後は共有しなくなります。' },
        { q: 'Go のマップで、ないキーと保存された 0 をどう区別する?', a: '2 値形式を使います: v, ok := m[key]。キーがなければ ok は false です。' }]
    }
  });
})();
