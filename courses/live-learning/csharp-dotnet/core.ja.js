/* C# & .NET track: Foundations lessons (level 'core') + the small stage kit (window.CSD) every level uses.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k (what is shown,
 * every text, every tone), so a jump or deep link lands on exactly the same picture as playback.
 * Code shown on stage lives under a `code` key, so it stays in English in the Japanese copy.
 * The code panel uses the 'java' highlighter (closest supported C-family language); track.js relabels it "C#".
 * Every class and id starts with tcsharpdotn- (CSS: core.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var P = 'tcsharpdotn-';
  var TONES = 'gray blue green red amber purple';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var pre = function (ids) { return String(ids).split(' ').filter(Boolean).map(function (i) { return P + i; }).join(' '); };
  var K = window.CSD = {
    I: I, svg: svg, esc: esc, pre: pre, P: P,
    box: function (id, x, y, w, html, tone, extra) { return I(P + id, x, y, html, { w: w, cls: 'card ' + (tone || 'gray') + ' hidden' + (extra ? ' ' + extra : '') }); },
    chip: function (id, x, y, html, tone) { return I(P + id, x, y, html, { cls: 'chip ' + (tone || 'gray') + ' hidden' }); },
    note: function (id, x, y, w, html, tone) { return I(P + id, x, y, html, { w: w, cls: P + 'note ' + (tone || 'amber') + ' hidden' }); },
    label: function (id, x, y, html) { return I(P + id, x, y, html, { cls: 'label hidden' }); },
    bar: function (id, x, y, w, h, html, tone) { return I(P + id, x, y, html, { w: w, h: h, cls: P + 'bar ' + (tone || 'gray') + ' hidden' }); },
    cell: function (id, x, y, w, h, html, tone) { return I(P + id, x, y, html, { w: w, h: h, cls: P + 'cell ' + (tone || 'gray') + ' hidden' }); },
    region: function (id, x, y, w, h, title) { return I(P + id, x, y, '<div class="' + P + 'rl">' + title + '</div>', { w: w, h: h, cls: P + 'region hidden', style: 'padding:8px 12px;' }); },
    moral: function (id, text) { return I(P + id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    code: function (s, id, dim) { return '<div class="' + P + 'code' + (dim ? ' ' + P + 'dim' : '') + '"' + (id ? ' id="' + P + id + '"' : '') + '>' + esc(s) + '</div>'; },
    span: function (id) { return '<span id="' + P + id + '"></span>'; },
    field: function (id, l, r) { return '<div class="field" id="' + P + id + '"><i>' + l + '</i><b id="' + P + id + 'v">' + r + '</b></div>'; },
    hd: function (t) { return '<div class="' + P + 'hd">' + t + '</div>'; },
    sub: function (t) { return '<div class="' + P + 'sub">' + t + '</div>'; },
    wire: function (id, d, o) { return LL.wire(P + id, d, o); },
    /* show/hide (boxes) or draw/undraw (svg wires) */
    on: function (a, ids, cond) {
      String(ids).split(' ').forEach(function (id) {
        if (!id) return;
        var e = a.el(P + id);
        if (e && e.tagName.toLowerCase() === 'path') { if (cond) a.add(P + id, 'drawn'); else a.rm(P + id, 'drawn'); }
        else if (cond) a.show(P + id); else a.hide(P + id);
      });
    },
    tone: function (a, ids, t) { a.rm(pre(ids), TONES); if (t) a.add(pre(ids), t); },
    cls: function (a, ids, c, cond) { if (cond) a.add(pre(ids), P + c); else a.rm(pre(ids), P + c); },
    wt: function (a, ids, t) { a.rm(pre(ids), P + 'ok ' + P + 'bad ' + P + 'blue'); if (t) a.add(pre(ids), P + t); },
    txt: function (a, id, html) { a.text(P + id, html); },
    ctxt: function (a, id, s) { a.text(P + id, esc(s)); },
    mv: function (a, id, x, y) { a.move(P + id, x, y); },
    steps: function (R, rows) {
      return rows.map(function (r, k) {
        return { line: r[0], say: r[1], run: function (a) { R(a, k); if (r[3]) a.flash(pre(r[3])); }, wait: r[2] || 3600 };
      });
    }
  };

  var S = [];

  /* ======================= 1. From C# code to a running app ======================= */
  var PR1 = [1200, 800, 450];
  var TOT1 = PR1.reduce(function (s, p) { return s + p; }, 0);
  if (TOT1 !== 2450) throw new Error('dotnet-runtime: data');
  var C1 = { code: {
    src: 'Program.cs', dll: 'OrderTool.dll', out: 'Total: ' + TOT1 + ' yen',
    il: 'ldloc.0    // total\nldloc.2    // p\nadd\nstloc.0    // total = result'
  } };
  var X1 = [12, 172, 332, 492, 652];
  var R1 = function (a, k) {
    var ids = ['l1src', 'l1cmp', 'l1dll', 'l1jit', 'l1mac'];
    var showAt = [0, 1, 2, 4, 5];
    ids.forEach(function (id, i) { K.on(a, id, k >= showAt[i]); K.cls(a, id, 'hot', k === showAt[i] || (i === 2 && k === 3)); });
    K.on(a, 'l1w0', k >= 1); K.on(a, 'l1w1', k >= 2); K.on(a, 'l1w2', k >= 4); K.on(a, 'l1w3', k >= 5);
    K.on(a, 'l1il', k >= 3); K.cls(a, 'l1il', 'hot', k === 3);
    K.on(a, 'l1out', k >= 5);
    K.on(a, 'l1os', k >= 6); K.cls(a, 'l1os', 'hot', k === 6);
    K.on(a, 'l1gc', k >= 7); K.cls(a, 'l1gc', 'hot', k === 7);
    K.on(a, 'l1moral', k >= 8);
  };
  S.push({
    level: 'core', id: 'dotnet-runtime', title: 'C# のコードが動くアプリになるまで', pillar: 'ランタイム', file: 'Program.cs',
    tag: 'C# は <b>IL</b> にコンパイルされ、<b>.NET ランタイム</b>が IL を機械語に変え、メモリも管理してくれます。',
    code: [
      '// Program.cs · Sakura Tea (fictional)',
      '// dotnet new console -n OrderTool',
      'var prices = new[] { 1200, 800, 450 };',
      'int total = 0;',
      'foreach (var p in prices)',
      '{',
      '    total += p;',
      '}',
      'Console.WriteLine($"Total: {total} yen");  // Total: 2450 yen',
      '',
      '// dotnet build  -> bin/Debug/net10.0/OrderTool.dll',
      '// dotnet run    -> Total: 2450 yen'
    ].join('\n'),
    html: svg(K.wire('l1w0', 'M 150 84 L 170 84') + K.wire('l1w1', 'M 310 84 L 330 84') + K.wire('l1w2', 'M 470 84 L 490 84') + K.wire('l1w3', 'M 630 84 L 650 84')) +
      K.box('l1src', X1[0], 40, 136, K.hd(C1.code.src) + K.sub('あなたが書く C# ソース'), 'blue') +
      K.box('l1cmp', X1[1], 40, 136, K.hd('Roslyn') + K.sub('C# コンパイラーが型と構文をチェック'), 'purple') +
      K.box('l1dll', X1[2], 40, 136, K.hd(C1.code.dll) + K.sub('IL コードとメタデータ（アセンブリ）'), 'amber') +
      K.box('l1jit', X1[3], 40, 136, K.hd('CLR + JIT') + K.sub('メソッドが初めて動くときに IL をネイティブコードへ'), 'green') +
      K.box('l1mac', X1[4], 40, 136, K.hd('機械語') + K.sub('この CPU で実行：x64 または Arm64'), 'gray') +
      K.box('l1il', 20, 180, 300, K.hd('total += p の IL（簡略化）') + K.code(C1.code.il), 'amber') +
      K.chip('l1out', 652, 196, esc(C1.code.out), 'green') +
      K.box('l1os', 20, 312, 360, K.hd('1 回のビルドで多くのプラットフォームへ') + K.sub('同じ .dll が、.NET ランタイムが入っていれば Windows、Linux、macOS で動きます。'), 'blue') +
      K.box('l1gc', 420, 250, 360, K.hd('ガベージコレクター') + K.sub('コードは new でオブジェクトを作ります。GC はもう誰も参照していないオブジェクトを見つけ、そのメモリを解放します。'), 'purple') +
      K.moral('l1moral', 'C# は IL になり、ランタイムが JIT コンパイルしてメモリを管理する'),
    steps: K.steps(R1, [
      [[0, 1, 2, 3], '<b>C#</b> は .cs ファイルに書きます。<b>トップレベルステートメント</b>を使えば、小さなプログラムにクラスも Main メソッドもいりません。'],
      [[10], '<b>dotnet build</b> は C# コンパイラーの <b>Roslyn</b> を動かします。型エラーがあれば、何かが動く前にここでビルドが止まります。'],
      [[10], '出力は機械語ではありません。<b>IL</b>（CPU に依存しない命令セット）と、すべての型のメタデータを持つ<b>アセンブリ</b>（.dll）です。'],
      [[6], 'IL は単純なスタック言語です：<b>total</b> を積む、<b>p</b> を積む、<b>add</b>、結果を保存。ILSpy などのツールで見られます。', 3800, 'l1il'],
      [[11], '実行時には <b>CLR</b>（ランタイム）がアセンブリを読み込み、<b>JIT コンパイラー</b>が各メソッドを最初に呼ばれたときネイティブコードに変えます。'],
      [[8], 'ネイティブコードが CPU で動き、<b>Total: 2450 yen</b> と表示します。Console は .NET に付属する<b>基本クラスライブラリ</b>のものです。', 3600, 'l1out'],
      [[10, 11], 'IL は CPU に依存しないので、1 回のビルドが <b>Windows、Linux、macOS</b> で動きます。必要なのはそこに合ったランタイムだけです。'],
      [[2], 'メモリは<b>マネージド</b>です。新しいオブジェクトはヒープに置かれ、コードから届かなくなったものは<b>ガベージコレクター</b>が解放します。'],
      [[0], 'つまり .NET は、型のある言語、マシンに合わせてコードを最適化する JIT、そして free を呼ばずに済む GC を与えてくれます。']
    ])
  });

  /* ======================= 2. Value types and reference types ======================= */
  var V2 = { x: 1, y: 2, nx: 99 };
  var s1 = { X: V2.x, Y: V2.y }, s2 = { X: s1.X, Y: s1.Y }; s2.X = V2.nx;
  var c1 = { X: V2.x, Y: V2.y }, c2 = c1; c2.X = V2.nx;
  if (s1.X !== 1 || c1.X !== 99) throw new Error('value-reference: data');
  var pt = function (x, y) { return 'X = ' + x + ', Y = ' + y; };
  var C2 = { code: {
    ds: 'struct PointS', dc: 'class PointC',
    s1: 'PointS { ' + pt(V2.x, V2.y) + ' }', s2b: 'PointS { ' + pt(V2.nx, V2.y) + ' }',
    obj: pt(V2.x, V2.y), obj2: pt(V2.nx, V2.y),
    o1: 's1.X -> ' + s1.X, o2: 'c1.X -> ' + c1.X,
    n: ['s1', 's2', 'c1', 'c2']
  } };
  var slot = function (i) { return '<div class="' + P + 'code"><b>' + C2.code.n[i] + '</b>&nbsp;&nbsp;<span id="' + P + 'l2v' + i + '"></span></div>'; };
  var R2 = function (a, k) {
    K.on(a, 'l2ds l2dc', k <= 6);
    K.on(a, 'l2ts l2tc', k >= 7);
    K.on(a, 'l2rs l2rh', k >= 1);
    K.on(a, 'l2s0', k >= 1); K.on(a, 'l2s1', k >= 2); K.on(a, 'l2s2', k >= 4); K.on(a, 'l2s3', k >= 5);
    K.ctxt(a, 'l2v0', C2.code.s1);
    K.ctxt(a, 'l2v1', k >= 3 ? C2.code.s2b : C2.code.s1);
    K.txt(a, 'l2v2', '参照 &rarr;'); K.txt(a, 'l2v3', '参照 &rarr;');
    K.tone(a, 'l2s0', k === 3 ? 'green' : 'blue');
    K.tone(a, 'l2s1', k === 3 ? 'amber' : 'blue');
    K.cls(a, 'l2s1', 'hot', k === 2);
    K.on(a, 'l2obj l2w0', k >= 4); K.on(a, 'l2w1', k >= 5);
    K.ctxt(a, 'l2objv', k >= 6 ? C2.code.obj2 : C2.code.obj);
    K.cls(a, 'l2obj', 'hot', k === 6);
    K.on(a, 'l2out', k === 3 || k === 6);
    K.ctxt(a, 'l2out', k === 6 ? C2.code.o2 : C2.code.o1);
    K.tone(a, 'l2out', k === 6 ? 'amber' : 'green');
    K.on(a, 'l2n8', k >= 8);
    K.on(a, 'l2moral', k >= 8);
  };
  S.push({
    level: 'core', id: 'value-reference', title: '値型と参照型', pillar: '型', file: 'Types.cs',
    tag: '<b>struct</b> の代入はデータをコピーし、<b>class</b> の代入は共有される 1 つのオブジェクトへの<b>参照</b>だけをコピーします。',
    code: [
      'struct PointS { public int X; public int Y; }   // value type',
      'class  PointC { public int X; public int Y; }   // reference type',
      '',
      'var s1 = new PointS { X = 1, Y = 2 };',
      'var s2 = s1;               // copies the whole value',
      's2.X = 99;',
      'Console.WriteLine(s1.X);   // 1',
      '',
      'var c1 = new PointC { X = 1, Y = 2 };',
      'var c2 = c1;               // copies the reference only',
      'c2.X = 99;',
      'Console.WriteLine(c1.X);   // 99',
      '',
      '// value types: int, double, decimal, bool, DateTime, enum, struct',
      '// reference types: string, arrays, class, record, List<T>'
    ].join('\n'),
    html: svg(K.wire('l2w0', 'M 362 272 L 516 262') + K.wire('l2w1', 'M 362 327 L 516 282')) +
      K.box('l2ds', 20, 16, 370, K.hd(esc(C2.code.ds)) + K.sub('値型：変数がデータそのものを持つ'), 'blue') +
      K.box('l2dc', 410, 16, 370, K.hd(esc(C2.code.dc)) + K.sub('参照型：変数はオブジェクトへの参照を持つ'), 'purple') +
      K.note('l2ts', 20, 16, 370, '<b>値型</b>：int、double、decimal、bool、DateTime、enum、すべての struct', 'blue') +
      K.note('l2tc', 410, 16, 370, '<b>参照型</b>：string、配列、class、record、List&lt;T&gt;、デリゲート', 'purple') +
      K.region('l2rs', 20, 96, 360, 290, 'ローカル変数') +
      K.region('l2rh', 420, 96, 360, 290, 'マネージドヒープ') +
      [0, 1, 2, 3].map(function (i) { return I(P + 'l2s' + i, 36, 130 + i * 55, slot(i), { w: 326, cls: 'card blue hidden' + ' ' + P + 'row' }); }).join('') +
      K.box('l2obj', 520, 236, 230, K.hd('PointC オブジェクト') + K.code('', 'l2objv'), 'purple') +
      K.chip('l2out', 440, 136, '', 'green') +
      K.note('l2n8', 440, 132, 320, '<b>string</b> は参照型ですが、決して変わらないので値のように感じられます。class の中の struct は、そのオブジェクトと一緒にヒープ上にあります。', 'gray') +
      K.moral('l2moral', 'struct の代入はデータを、class の代入は参照をコピーする'),
    steps: K.steps(R2, [
      [[0, 1], '同じフィールドを持つ 2 つの型：<b>PointS</b> は <b>struct</b>（値型）、<b>PointC</b> は <b>class</b>（参照型）です。'],
      [[3], 'struct の変数はデータを直接持ちます：<b>s1</b> には X = 1 と Y = 2 が入っています。', 3200, 'l2s0'],
      [[4], '<b>s2 = s1</b> はすべてのフィールドをコピーします。s2 は見た目が同じなだけの別の値です。'],
      [[5, 6], '<b>s2.X</b> を 99 に変えても <b>s1</b> はそのままです：s1.X は <b>1</b> のままです。', 3600, 'l2out'],
      [[8], 'class のインスタンスは<b>マネージドヒープ</b>にあります。変数 <b>c1</b> が持つのは、それへの参照だけです。', 3600, 'l2obj'],
      [[9], '<b>c2 = c1</b> はオブジェクトではなく参照をコピーします。これで 2 つの変数が<b>1 つ</b>のオブジェクトを指します。'],
      [[10, 11], '<b>c2</b> を通して変えると <b>c1</b> にも見えます：c1.X は <b>99</b> になりました。よくある驚きです。', 3800, 'l2out'],
      [[13, 14], '数値、bool、decimal、DateTime、enum は<b>値型</b>です。string、配列、class、record、List&lt;T&gt; は<b>参照型</b>です。'],
      [[14], '小さな不変の値には小さな struct を、同一性があるものやフィールドの多いものには class を使いましょう。', 3800]
    ])
  });

  /* ======================= 3. Null safety and records ======================= */
  var C3 = { code: {
    rec: 'record Customer(string Name, string? Email)',
    name: '"Aoi Tanaka"', email: 'aoi@example.jp', nul: 'null',
    warn: 'a.Email.Length\nwarning CS8602: Dereference of a possibly null reference.',
    k: ['a.Email', '?.Length', '-> null', '?? 0', '-> 0'],
    m: ['a.Email', '?? "(no email)"', '-> "(no email)"'],
    eq: 'a == b  ->  True', cls: 'class: a == b  ->  False',
    fN: 'Name', fE: 'Email', tS: 'string', tQ: 'string?'
  } };
  var KX3 = [20, 120, 232, 336, 418], MX3 = [20, 120, 282];
  var R3 = function (a, k) {
    K.on(a, 'l3rec', true);
    K.cls(a, 'l3fe', 'fhot', k === 1);
    K.on(a, 'l3gen', k === 0);
    K.on(a, 'l3a', k >= 2);
    K.cls(a, 'l3ae', 'fbad', k === 3);
    K.on(a, 'l3warn', k === 3);
    [0, 1, 2, 3, 4].forEach(function (i) { K.on(a, 'l3k' + i, k >= 4); });
    K.tone(a, 'l3k4', 'green');
    [0, 1, 2].forEach(function (i) { K.on(a, 'l3m' + i, k >= 5); });
    K.cls(a, 'l3k4', 'hot', k === 4); K.cls(a, 'l3m2', 'hot', k === 5);
    K.on(a, 'l3b', k >= 6); K.on(a, 'l3eq', k >= 6); K.on(a, 'l3ncls', k === 6);
    K.cls(a, 'l3eq', 'hot', k === 6);
    K.on(a, 'l3c', k >= 7); K.on(a, 'l3nwith', k >= 7);
    K.cls(a, 'l3ce', 'fok', k >= 7);
    K.on(a, 'l3moral', k >= 8);
  };
  var card3 = function (id, x, y, w, title, email, tone) {
    return K.box(id, x, y, w, K.hd(title) + K.field(id + 'n', C3.code.fN, esc(C3.code.name)) + K.field(id + 'e', C3.code.fE, esc(email)), tone, P + 'sm');
  };
  S.push({
    level: 'core', id: 'null-records', title: 'null 安全とレコード', pillar: '型', file: 'Customer.cs',
    tag: '<b>string?</b> は値がないかもしれないことを示し、コンパイラーは null によるクラッシュの前に警告し、<b>record</b> は値で比較されます。',
    code: [
      '#nullable enable   // on by default in new projects',
      'public record Customer(string Name, string? Email);',
      '',
      'var a = new Customer("Aoi Tanaka", null);',
      'int len = a.Email.Length;          // warning CS8602',
      'int len2 = a.Email?.Length ?? 0;   // 0',
      'string mail = a.Email ?? "(no email)";',
      '',
      'var b = new Customer("Aoi Tanaka", null);',
      'Console.WriteLine(a == b);         // True: same values',
      '',
      'var c = a with { Email = "aoi@example.jp" };',
      'Console.WriteLine(a.Email is null);  // True: a did not change',
      'Console.WriteLine(c);',
      '// Customer { Name = Aoi Tanaka, Email = aoi@example.jp }'
    ].join('\n'),
    html:
      K.box('l3rec', 20, 16, 380, K.hd(esc(C3.code.rec)) + K.field('l3fn', C3.code.fN, C3.code.tS) + K.field('l3fe', C3.code.fE, esc(C3.code.tQ)) +
        '<div id="' + P + 'l3gen" class="' + P + 'sub hidden">1 行で OK：コンストラクター、プロパティ、Equals、GetHashCode、ToString はコンパイラーが書きます。</div>', 'blue') +
      card3('l3a', 430, 16, 220, 'a', C3.code.nul, 'purple') +
      K.note('l3warn', 20, 186, 520, '<div class="' + P + 'code">' + esc(C3.code.warn).replace('\n', '<br>') + '</div>', 'red') +
      C3.code.k.map(function (t, i) { return K.chip('l3k' + i, KX3[i], 186, esc(t), i === 4 ? 'green' : 'gray'); }).join('') +
      C3.code.m.map(function (t, i) { return K.chip('l3m' + i, MX3[i], 228, esc(t), i === 2 ? 'green' : 'gray'); }).join('') +
      card3('l3b', 430, 262, 165, 'b', C3.code.nul, 'purple') +
      card3('l3c', 605, 262, 185, 'c', C3.code.email, 'green') +
      K.chip('l3eq', 20, 282, esc(C3.code.eq), 'green') +
      K.note('l3ncls', 20, 324, 400, '<b>class</b> ならここでは参照を比べるので、別々の 2 つのオブジェクトは <b>False</b> になります。', 'gray') +
      K.note('l3nwith', 20, 324, 400, '<b>with</b> はコピーを作り、Email だけを変えます。<b>a</b> は元のままです。', 'green') +
      K.moral('l3moral', 'null になりうるものに印を付け、値の等価性は record に任せる'),
    steps: K.steps(R3, [
      [[1], '1 行で宣言した <b>record</b>。コンストラクター、プロパティ、等価性、ToString はコンパイラーが書いてくれます。'],
      [[0, 1], 'null 許容参照型が有効なら、<b>string</b> は「null にならない」、<b>string?</b> は「null かもしれない」という意味です。', 3600, 'l3fe'],
      [[3], '顧客 <b>a</b> にはまだメールがないので、Email は <b>null</b> です。型が string? なので問題ありません。', 3200, 'l3a'],
      [[4], '<b>a.Email.Length</b> を読むと NullReferenceException が発生します。コンパイラーはそれを見抜き、ビルド時に <b>CS8602</b> を警告します。', 3800, 'l3warn'],
      [[5], '<b>?.</b> は例外を投げずに null を返して止まり、<b>??</b> が既定値を与えるので、len2 は <b>0</b> です。', 3800],
      [[6], '同じ <b>??</b> で、値がないときの表示テキストを用意できます。', 3200, 'l3m2'],
      [[8, 9], '同じ値を持つ 2 つのレコードは<b>等しい</b>：a == b は True です。レコードは<b>値で</b>比較されます。', 3600, 'l3eq'],
      [[11, 12, 13, 14], '<b>with</b> 式はレコードをコピーし、一部のプロパティを変えます。レコードは既定で不変なので、a は変わりません。', 3800, 'l3c'],
      [[1], 'コンパイラーの null 警告はバグとして扱い、データには record を使いましょう：DTO、メッセージ、結果など。', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dotnet-runtime': {
      facts: [['IL', '中間言語：.dll の中にある CPU 非依存のコード'], ['CLR', '共通言語ランタイム：アセンブリを読み込み、JIT コンパイルし、GC を動かす'],
        ['JIT', 'ジャストインタイムコンパイラー：メソッドが初めて動くときに IL をネイティブコードに変える'], ['BCL', '基本クラスライブラリ：Console、List&lt;T&gt;、HttpClient など多数'],
        ['LTS', '偶数番号の .NET リリース（8、10）は 3 年間サポートされます。公式のサポートポリシーを確認してください']],
      pitfalls: ['<b>.NET Framework</b>（Windows 専用、4.8.x、新機能なし）と最新の <b>.NET</b>（クロスプラットフォーム、毎年リリース）を混同する。',
        'サーバーにないランタイム向けのビルドを出荷する。TargetFramework を確認するか、自己完結型で発行しましょう。',
        'GC があればメモリリークは起きないと思い込む。static のリストやイベントなどからまだ参照されているオブジェクトは、決して解放されません。'],
      uses: ['ASP.NET Core による Web API やサイト、バックグラウンドワーカー、コマンドラインツール。', 'デスクトップアプリ（WPF、WinForms）、Unity のゲーム、クラウド関数。'],
      interview: [{ q: 'dotnet build からコードが動くまでの間に何が起きる？', a: 'Roslyn が C# をアセンブリ内の IL にコンパイルします。実行時に CLR がそれを読み込み、JIT が各メソッドを最初の呼び出し時にネイティブコードにし、GC がヒープメモリを管理します。' },
        { q: '.NET Framework と .NET の違いは？', a: '.NET Framework は元の Windows 専用ランタイムで、今は 4.8.x で保守段階です。最新の .NET（Core、5 以降）はクロスプラットフォームのオープンソースで、毎年 11 月に新しいリリースが出ます。' }]
    },
    'value-reference': {
      facts: [['値型', 'struct、enum、int、decimal、bool、DateTime：代入でデータがコピーされる'], ['参照型', 'class、record、string、配列：代入で参照がコピーされる'],
        ['ボックス化', '値型をヒープ上のオブジェクトで包むこと。例：int を object 型の変数に入れる'], ['ref / out', 'コピーではなく変数そのものをメソッドに渡す']],
      pitfalls: ['リストやプロパティから取り出した struct を変更する。変わるのはコピーで、元の項目ではありません。', '大きくて変更可能な struct。代入のたびに全フィールドがコピーされ、変更が失われます。',
        '2 つの変数が同じ class インスタンスを指しているのに、独立していると思い込む。'],
      uses: ['Money や Point のような小さな不変の値を readonly struct にする。', '同一性のあるドメインオブジェクト（Order、Customer）を class や record にする。'],
      interview: [{ q: 'class ではなく struct を選ぶのはどんなとき？', a: '座標や金額のように、同一性がなく小さな不変の値で、コピーが安いときです。それ以外は class を使います。' },
        { q: 'string は値型？', a: 'いいえ、参照型です。不変で、== は中身を比べるので、値のように振る舞うことが多いのです。' }]
    },
    'null-records': {
      facts: [['string?', 'null 許容参照：null かもしれず、扱いをコンパイラーがチェックする'], ['?.', 'null 条件演算子：例外の代わりに null を返す'],
        ['??', 'null 合体演算子：左が null なら右を使う'], ['record', '値の等価性、ToString、with 式を持つ型'], ['CS8602', '警告：null の可能性がある参照の逆参照']],
      pitfalls: ['null を扱う代わりに、あちこちで <b>!</b> 演算子を使って警告を黙らせる。', 'null 許容の警告を何か月も警告のまま放置する。多くのチームはエラーにしています。',
        '変更可能なコレクションを持つ record で深い等価性を期待する。中の List は参照で比べられたままです。'],
      uses: ['Web API のリクエスト・レスポンス DTO。', 'サービス間でやり取りするメッセージやイベント、ドメインコードの値オブジェクト。'],
      interview: [{ q: 'null 許容参照型は実行時に何を変える？', a: '何も変えません。コンパイル時の注釈とフロー解析なので警告はしてくれますが、外部から null が来ることはあります。' },
        { q: 'record は class とどう違う？', a: 'record は値で比較し、ToString でプロパティを表示し、with 式に対応します。class は既定で参照で比較します。' }]
    }
  });
})();
