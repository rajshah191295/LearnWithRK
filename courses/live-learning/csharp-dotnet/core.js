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
    level: 'core', id: 'dotnet-runtime', title: 'From C# Code to a Running App', pillar: 'Runtime', file: 'Program.cs',
    tag: 'C# is compiled to <b>IL</b>, and the <b>.NET runtime</b> turns IL into machine code and manages memory for you.',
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
      K.box('l1src', X1[0], 40, 136, K.hd(C1.code.src) + K.sub('C# source that you write'), 'blue') +
      K.box('l1cmp', X1[1], 40, 136, K.hd('Roslyn') + K.sub('The C# compiler checks types and syntax'), 'purple') +
      K.box('l1dll', X1[2], 40, 136, K.hd(C1.code.dll) + K.sub('IL code plus metadata (an assembly)'), 'amber') +
      K.box('l1jit', X1[3], 40, 136, K.hd('CLR + JIT') + K.sub('Compiles IL to native code when a method first runs'), 'green') +
      K.box('l1mac', X1[4], 40, 136, K.hd('Machine code') + K.sub('Runs on this CPU: x64 or Arm64'), 'gray') +
      K.box('l1il', 20, 180, 300, K.hd('IL for total += p (simplified)') + K.code(C1.code.il), 'amber') +
      K.chip('l1out', 652, 196, esc(C1.code.out), 'green') +
      K.box('l1os', 20, 312, 360, K.hd('One build, many platforms') + K.sub('The same .dll runs on Windows, Linux and macOS wherever the .NET runtime is installed.'), 'blue') +
      K.box('l1gc', 420, 250, 360, K.hd('Garbage collector') + K.sub('Your code creates objects with new. The GC finds objects nothing points to any more and frees their memory.'), 'purple') +
      K.moral('l1moral', 'C# compiles to IL; the runtime JIT-compiles it and manages memory'),
    steps: K.steps(R1, [
      [[0, 1, 2, 3], 'You write <b>C#</b> in .cs files. With <b>top-level statements</b> a small program needs no class or Main method.'],
      [[10], '<b>dotnet build</b> runs <b>Roslyn</b>, the C# compiler. Type errors stop the build here, before anything runs.'],
      [[10], 'The output is not machine code. It is an <b>assembly</b> (.dll) holding <b>IL</b>, a CPU-neutral instruction set, plus metadata about every type.'],
      [[6], 'IL is a simple stack language: load <b>total</b>, load <b>p</b>, <b>add</b>, store the result. Tools like ILSpy can show it.', 3800, 'l1il'],
      [[11], 'At run time the <b>CLR</b> (the runtime) loads the assembly, and its <b>JIT compiler</b> turns each method into native code the first time it is called.'],
      [[8], 'Native code runs on the CPU and prints <b>Total: 2450 yen</b>. Console comes from the <b>base class library</b> that ships with .NET.', 3600, 'l1out'],
      [[10, 11], 'Because IL is CPU-neutral, one build runs on <b>Windows, Linux and macOS</b>. You only need the right runtime there.'],
      [[2], 'Memory is <b>managed</b>: new objects go on the heap, and the <b>garbage collector</b> frees the ones your code can no longer reach.'],
      [[0], 'So .NET gives you a typed language, a JIT that tunes code for the machine, and a GC so you never call free.']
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
    K.txt(a, 'l2v2', 'reference &rarr;'); K.txt(a, 'l2v3', 'reference &rarr;');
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
    level: 'core', id: 'value-reference', title: 'Value Types and Reference Types', pillar: 'Types', file: 'Types.cs',
    tag: 'Assigning a <b>struct</b> copies the data; assigning a <b>class</b> copies only a <b>reference</b> to one shared object.',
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
      K.box('l2ds', 20, 16, 370, K.hd(esc(C2.code.ds)) + K.sub('Value type: the variable holds the data itself'), 'blue') +
      K.box('l2dc', 410, 16, 370, K.hd(esc(C2.code.dc)) + K.sub('Reference type: the variable holds a reference to an object'), 'purple') +
      K.note('l2ts', 20, 16, 370, '<b>Value types</b>: int, double, decimal, bool, DateTime, enum, any struct', 'blue') +
      K.note('l2tc', 410, 16, 370, '<b>Reference types</b>: string, arrays, class, record, List&lt;T&gt;, delegates', 'purple') +
      K.region('l2rs', 20, 96, 360, 290, 'Local variables') +
      K.region('l2rh', 420, 96, 360, 290, 'Managed heap') +
      [0, 1, 2, 3].map(function (i) { return I(P + 'l2s' + i, 36, 130 + i * 55, slot(i), { w: 326, cls: 'card blue hidden' + ' ' + P + 'row' }); }).join('') +
      K.box('l2obj', 520, 236, 230, K.hd('PointC object') + K.code('', 'l2objv'), 'purple') +
      K.chip('l2out', 440, 136, '', 'green') +
      K.note('l2n8', 440, 132, 320, '<b>string</b> is a reference type, but it can never change, so it feels like a value. A struct inside a class lives on the heap with that object.', 'gray') +
      K.moral('l2moral', 'A struct assignment copies data; a class assignment copies a reference'),
    steps: K.steps(R2, [
      [[0, 1], 'Two types with the same fields: <b>PointS</b> is a <b>struct</b> (value type) and <b>PointC</b> is a <b>class</b> (reference type).'],
      [[3], 'A struct variable holds its data directly: <b>s1</b> contains X = 1 and Y = 2.', 3200, 'l2s0'],
      [[4], '<b>s2 = s1</b> copies every field. s2 is a separate value that happens to look the same.'],
      [[5, 6], 'Changing <b>s2.X</b> to 99 leaves <b>s1</b> untouched: s1.X is still <b>1</b>.', 3600, 'l2out'],
      [[8], 'A class instance lives on the <b>managed heap</b>. The variable <b>c1</b> holds only a reference to it.', 3600, 'l2obj'],
      [[9], '<b>c2 = c1</b> copies the reference, not the object. Now two variables point at <b>one</b> object.'],
      [[10, 11], 'Change it through <b>c2</b>, and <b>c1</b> sees it too: c1.X is now <b>99</b>. This is the classic surprise.', 3800, 'l2out'],
      [[13, 14], 'Numbers, bool, decimal, DateTime and enums are <b>value types</b>. string, arrays, classes, records and List&lt;T&gt; are <b>reference types</b>.'],
      [[14], 'Use small structs for tiny immutable values; use classes for anything with identity or many fields.', 3800]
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
    level: 'core', id: 'null-records', title: 'Null Safety and Records', pillar: 'Types', file: 'Customer.cs',
    tag: '<b>string?</b> says a value may be missing, the compiler warns before a null crash, and a <b>record</b> compares by value.',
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
        '<div id="' + P + 'l3gen" class="' + P + 'sub hidden">One line: the compiler writes the constructor, properties, Equals, GetHashCode and ToString.</div>', 'blue') +
      card3('l3a', 430, 16, 220, 'a', C3.code.nul, 'purple') +
      K.note('l3warn', 20, 186, 520, '<div class="' + P + 'code">' + esc(C3.code.warn).replace('\n', '<br>') + '</div>', 'red') +
      C3.code.k.map(function (t, i) { return K.chip('l3k' + i, KX3[i], 186, esc(t), i === 4 ? 'green' : 'gray'); }).join('') +
      C3.code.m.map(function (t, i) { return K.chip('l3m' + i, MX3[i], 228, esc(t), i === 2 ? 'green' : 'gray'); }).join('') +
      card3('l3b', 430, 262, 165, 'b', C3.code.nul, 'purple') +
      card3('l3c', 605, 262, 185, 'c', C3.code.email, 'green') +
      K.chip('l3eq', 20, 282, esc(C3.code.eq), 'green') +
      K.note('l3ncls', 20, 324, 400, 'A <b>class</b> would compare references here, so two separate objects give <b>False</b>.', 'gray') +
      K.note('l3nwith', 20, 324, 400, '<b>with</b> makes a copy and changes only Email. <b>a</b> stays exactly as it was.', 'green') +
      K.moral('l3moral', 'Mark what may be null; let records give you value equality'),
    steps: K.steps(R3, [
      [[1], 'A <b>record</b> declared in one line. The compiler writes the constructor, properties, equality and ToString for you.'],
      [[0, 1], 'With nullable reference types on, <b>string</b> means "never null" and <b>string?</b> means "may be null".', 3600, 'l3fe'],
      [[3], 'Customer <b>a</b> has no email yet, so Email is <b>null</b>. That is allowed, because the type is string?.', 3200, 'l3a'],
      [[4], 'Reading <b>a.Email.Length</b> would throw a NullReferenceException. The compiler sees it and warns <b>CS8602</b> at build time.', 3800, 'l3warn'],
      [[5], '<b>?.</b> stops and gives null instead of throwing; <b>??</b> then supplies a default, so len2 is <b>0</b>.', 3800],
      [[6], 'The same <b>??</b> gives a display text when the value is missing.', 3200, 'l3m2'],
      [[8, 9], 'Two records with the same values are <b>equal</b>: a == b is True. Records compare <b>by value</b>.', 3600, 'l3eq'],
      [[11, 12, 13, 14], 'A <b>with</b> expression copies a record and changes some properties. Records are immutable by default, so a is unchanged.', 3800, 'l3c'],
      [[1], 'Treat compiler null warnings as bugs, and use records for data: DTOs, messages and results.', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dotnet-runtime': {
      facts: [['IL', 'Intermediate Language: the CPU-neutral code inside a .dll'], ['CLR', 'Common Language Runtime: loads assemblies, JIT-compiles, runs the GC'],
        ['JIT', 'Just-in-time compiler: turns IL into native code when a method first runs'], ['BCL', 'Base class library: Console, List&lt;T&gt;, HttpClient, and much more'],
        ['LTS', 'Even-numbered .NET releases (8, 10) get three years of support; check the official support policy']],
      pitfalls: ['Confusing <b>.NET Framework</b> (Windows-only, 4.8.x, no new features) with modern <b>.NET</b> (cross-platform, yearly releases).',
        'Shipping a build that targets a runtime the server does not have. Check the TargetFramework or publish self-contained.',
        'Thinking the GC means no memory leaks. Objects still referenced, for example from a static list or an event, are never freed.'],
      uses: ['Web APIs and sites with ASP.NET Core, background workers, and command-line tools.', 'Desktop apps (WPF, WinForms), games with Unity, and cloud functions.'],
      interview: [{ q: 'What happens between dotnet build and your code running?', a: 'Roslyn compiles C# to IL in an assembly. At run time the CLR loads it, the JIT compiles each method to native code on first call, and the GC manages heap memory.' },
        { q: 'What is the difference between .NET Framework and .NET?', a: '.NET Framework is the original Windows-only runtime, now in maintenance at 4.8.x. Modern .NET (Core, 5 and later) is cross-platform, open source and gets a new release every November.' }]
    },
    'value-reference': {
      facts: [['Value type', 'struct, enum, int, decimal, bool, DateTime: assignment copies the data'], ['Reference type', 'class, record, string, arrays: assignment copies a reference'],
        ['Boxing', 'Wrapping a value type in an object on the heap, e.g. putting an int in an object variable'], ['ref / out', 'Pass a variable itself, not a copy, to a method']],
      pitfalls: ['Changing a struct you got from a list or property: you change a copy, not the item.', 'Large mutable structs: every assignment copies all fields, and edits get lost.',
        'Assuming two variables are independent when both point to the same class instance.'],
      uses: ['Small immutable values such as a Money or Point type as a readonly struct.', 'Domain objects with identity (Order, Customer) as classes or records.'],
      interview: [{ q: 'When would you choose a struct over a class?', a: 'For a small, immutable value with no identity, like a coordinate or an amount, where copying is cheap. Otherwise use a class.' },
        { q: 'Is string a value type?', a: 'No, it is a reference type. It is immutable, and == compares content, so it often behaves like a value.' }]
    },
    'null-records': {
      facts: [['string?', 'A nullable reference: may be null, and the compiler checks you handle it'], ['?.', 'Null-conditional: gives null instead of throwing'],
        ['??', 'Null-coalescing: use the right side when the left is null'], ['record', 'A type with value equality, ToString and with-expressions'], ['CS8602', 'Warning: dereference of a possibly null reference']],
      pitfalls: ['Silencing warnings with the <b>!</b> operator everywhere instead of handling null.', 'Leaving nullable warnings as warnings for months; many teams make them errors.',
        'Using a record with mutable collections and expecting deep equality: a List inside is still compared by reference.'],
      uses: ['Request and response DTOs in web APIs.', 'Messages and events passed between services, and value objects in domain code.'],
      interview: [{ q: 'What do nullable reference types change at run time?', a: 'Nothing. They are compile-time annotations and flow analysis; they warn you, but null can still arrive from outside.' },
        { q: 'How is a record different from a class?', a: 'A record compares by value, prints its properties in ToString, and supports with-expressions. A class compares by reference by default.' }]
    }
  });
})();
