/* Compilers & How Code Runs track: Advanced lessons (level 'adv').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls draw(a, k), which paints the full picture of step k, so jumping lands on the same picture as
 * playback. Every class and id starts with tcompilers- (shared CSS in core.css, extras in advanced.css).
 * Numbers on stage are computed below (the VMs really run); a check throws if they drift.
 * All timings are example numbers for teaching, not measurements of a real engine. */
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
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  var S = [];

  /* ======================= 7. Inside a stack VM ======================= */
  var VM_CODE = [['PUSH', 0], ['STORE', 'i'], ['PUSH', 0], ['STORE', 's'], ['LOAD', 'i'], ['PUSH', 4], ['LT'], ['JUMP_IF_FALSE', 17],
    ['LOAD', 's'], ['LOAD', 'i'], ['ADD'], ['STORE', 's'], ['LOAD', 'i'], ['PUSH', 1], ['ADD'], ['STORE', 'i'], ['JUMP', 4], ['HALT']];
  /* run it and keep a snapshot after every instruction: [pc, stack, env, count] */
  var VM_SNAP = (function () {
    var st = [], env = {}, pc = 0, n = 0, out = [[0, [], {}, 0]], b, c;
    for (;;) {
      var ins = VM_CODE[pc]; pc += 1; n += 1;
      if (ins[0] === 'PUSH') st.push(ins[1]);
      else if (ins[0] === 'LOAD') st.push(env[ins[1]]);
      else if (ins[0] === 'STORE') env[ins[1]] = st.pop();
      else if (ins[0] === 'ADD') { c = st.pop(); b = st.pop(); st.push(b + c); }
      else if (ins[0] === 'LT') { c = st.pop(); b = st.pop(); st.push(b < c); }
      else if (ins[0] === 'JUMP') pc = ins[1];
      else if (ins[0] === 'JUMP_IF_FALSE') { if (!st.pop()) pc = ins[1]; }
      out.push([pc, st.slice(), JSON.parse(JSON.stringify(env)), n]);
      if (ins[0] === 'HALT' || n > 500) break;
    }
    return out;
  })();
  var VM_END = VM_SNAP[VM_SNAP.length - 1];
  var VM_EXIT = VM_SNAP.length - 2;                         /* snapshot right after the last JUMP_IF_FALSE */
  if (VM_END[2].s !== 6 || VM_END[2].i !== 4 || VM_END[3] !== 61 || VM_SNAP[VM_EXIT][0] !== 17 || VM_SNAP[VM_EXIT][3] !== 60 ||
    VM_SNAP[6][1].join() !== '0,4' || VM_SNAP[16][0] !== 16 || VM_SNAP[17][0] !== 4) throw new Error('stack-vm: data');
  var vmRow = range(18).map(function (i) { return 'tcompilers-vm-r' + i; });
  var vmCell = range(3).map(function (i) { return 'tcompilers-vm-k' + i; });
  var VM_W = ['tcompilers-vm-j0', 'tcompilers-vm-j1'];
  var VM_ALL = flat([vmRow, 'tcompilers-vm-pl', 'tcompilers-vm-sl', vmCell, 'tcompilers-vm-reg', 'tcompilers-vm-n', 'tcompilers-vm-moral']);
  var vmY = function (i) { return 20 + i * 20; };
  /* per step: snapshot index, note */
  var VM_ST = [
    [0, 'gray', 'VM が持つのはプログラムカウンタ（<b>pc</b>）、スタック、変数の表だけです。'],
    [4, 'blue', 'ループ 1 回ごとに、pc の位置の命令を<b>フェッチ</b>し、pc に 1 を足し、<b>デコード</b>して<b>実行</b>します。4 回で i = 0、s = 0 になります。'],
    [6, 'blue', 'ループの条件判定です。<code>LOAD i</code> と <code>PUSH 4</code> で、スタックに <b>0</b> と <b>4</b> が積まれます。'],
    [8, 'green', '<code>LT</code> が 2 つを取り出して <b>True</b> を積みます。<code>JUMP_IF_FALSE</code> がそれを取り出します。真なので pc はそのまま 8、つまりループ本体へ進みます。'],
    [16, 'purple', '本体は、すべてスタック経由で s に i を、i に 1 を足します。これで s = 0、i = 1 です。'],
    [17, 'amber', '<code>JUMP 4</code> が pc を 4 に戻します。ループとは<b>後ろ向きのジャンプ</b>にすぎません。'],
    [VM_EXIT, 'green', '3 周後には i = 4 です。<code>4 &lt; 4</code> は False なので、<code>JUMP_IF_FALSE</code> が pc を <b>17</b> に送り、ループを抜けます。'],
    [VM_SNAP.length - 1, 'red', '<code>HALT</code>: s = <b>' + VM_END[2].s + '</b>。ループは 4 回だけでしたが、VM がディスパッチした命令は <b>' + VM_END[3] + ' 個</b>です。'],
    [VM_SNAP.length - 1, 'amber', 'どの命令もフェッチと <code>op</code> による分岐のコストを払います。大きめの命令を少なく使う（スーパー命令）か、レジスタ VM にすると、このオーバーヘッドを減らせます。'],
    [VM_SNAP.length - 1, 'purple', 'CPython と JVM はスタック VM です。Lua（5.0 以降）はレジスタ VM で、<code>ADD r1 r2 r3</code> のようにオペランドを名指しするので、命令数が少なくて済みます。']
  ];
  var vmDraw = function (a, k) {
    var st = VM_ST[k], snap = VM_SNAP[st[0]], stack = snap[1], P = 'tcompilers-vm-';
    var on = [vmRow, P + 'pl', P + 'sl', vmCell.slice(0, stack.length), P + 'reg', P + 'n'];
    if (k === 9) on.push(P + 'moral');
    paint(a, VM_ALL, on);
    wires(a, VM_W, k === 5 ? [VM_W[1]] : k === 6 ? [VM_W[0]] : k >= 3 ? VM_W : []);
    vmRow.forEach(function (id, i) { a.rm(id, 'tcompilers-on'); if (i === snap[0]) a.add(id, 'tcompilers-on'); });
    vmCell.forEach(function (id, i) { a.text(id, i < stack.length ? String(stack[i]).replace('true', 'True').replace('false', 'False') : ''); });
    a.text(P + 'pc', String(snap[0]));
    a.text(P + 'vi', snap[2].i === undefined ? '–' : String(snap[2].i));
    a.text(P + 'vs', snap[2].s === undefined ? '–' : String(snap[2].s));
    a.text(P + 'cnt', String(snap[3]));
    tone(a, P + 'n', st[1]); a.text(P + 'nt', st[2]);
  };
  S.push({
    level: 'adv', id: 'stack-vm', title: 'スタック VM の内側', pillar: '実行時', file: 'vm.py',
    tag: '仮想マシンはループです。プログラムカウンタの位置の命令を<b>フェッチ</b>し、<b>デコード</b>し、スタック上で<b>実行</b>します。ループも <code>if</code> も<b>ジャンプ</b>にすぎません。',
    code: [
      'def run(code):',
      '    stack, env, pc = [], {}, 0',
      '    while True:',
      '        op, *arg = code[pc]           # fetch',
      '        pc += 1',
      '        if op == "PUSH":              # decode + execute',
      '            stack.append(arg[0])',
      '        elif op == "LOAD":',
      '            stack.append(env[arg[0]])',
      '        elif op == "STORE":',
      '            env[arg[0]] = stack.pop()',
      '        elif op in ("ADD", "LT"):',
      '            b, a = stack.pop(), stack.pop()',
      '            stack.append(a + b if op == "ADD" else a < b)',
      '        elif op == "JUMP":',
      '            pc = arg[0]',
      '        elif op == "JUMP_IF_FALSE":',
      '            if not stack.pop():',
      '                pc = arg[0]',
      '        elif op == "HALT":',
      '            return env',
      '',
      '# i = 0; s = 0; while i < 4: s = s + i; i = i + 1',
      'print(run(CODE)["s"])   # 6'
    ].join('\n'),
    html: svg(
      wire('tcompilers-vm-j0', 'M 50 ' + (vmY(7) + 9) + ' C 22 ' + (vmY(7) + 9) + ', 22 ' + (vmY(17) + 9) + ', 46 ' + (vmY(17) + 9), { cls: 'tcompilers-edge' }) +
      wire('tcompilers-vm-j1', 'M 50 ' + (vmY(16) + 9) + ' C 8 ' + (vmY(16) + 9) + ', 8 ' + (vmY(4) + 9) + ', 46 ' + (vmY(4) + 9), { cls: 'tcompilers-edge' })) +
      I('tcompilers-vm-pl', 50, 2, 'バイトコード', { cls: 'tcompilers-cap hidden' }) +
      VM_CODE.map(function (ins, i) {
        var t = { PUSH: 'green', LOAD: 'blue', STORE: 'red', ADD: 'purple', LT: 'purple', JUMP: 'amber', JUMP_IF_FALSE: 'amber', HALT: 'gray' }[ins[0]];
        return I(vmRow[i], 50, vmY(i), '<i>' + i + '</i>' + ins[0] + (ins.length > 1 ? ' <em>' + ins[1] + '</em>' : ''), { w: 200, h: 18, cls: 'tcompilers-ins tcompilers-sm ' + t + ' hidden' });
      }).join('') +
      I('tcompilers-vm-sl', 290, 92, 'スタック（上が先頭 ↑）', { cls: 'tcompilers-cap hidden' }) +
      vmCell.map(function (id, i) { return I(id, 290, 230 - i * 40, '', { w: 90, h: 34, cls: 'tcompilers-cell hidden' }); }).join('') +
      I('tcompilers-vm-reg', 410, 20, '<div class="hd">レジスタ</div>' +
        '<div class="tcompilers-kv"><i>pc</i><b id="tcompilers-vm-pc">0</b></div>' +
        '<div class="tcompilers-kv"><i>i</i><b id="tcompilers-vm-vi">–</b></div>' +
        '<div class="tcompilers-kv"><i>s</i><b id="tcompilers-vm-vs">–</b></div>' +
        '<div class="tcompilers-kv"><i>実行した命令</i><b id="tcompilers-vm-cnt">0</b></div>', { w: 170, cls: 'tcompilers-box amber hidden' }) +
      I('tcompilers-vm-n', 410, 200, '<span id="tcompilers-vm-nt">–</span>', { w: 370, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-vm-moral', 'VM はスタックを使うフェッチ・デコード・実行のループ'),
    steps: [
      { line: [0, 1, 22], say: '<code>while i &lt; 4: s = s + i</code> を 18 個の命令にコンパイルしたものです。VM は pc = 0、空のスタックから始めます。', run: function (a) { vmDraw(a, 0); }, wait: 3400 },
      { line: [2, 3, 4, 5, 6, 9, 10], say: 'どの VM も心臓部は同じ、<b>フェッチ・デコード・実行</b>のループです。最初の 4 命令で <code>i</code> と <code>s</code> を用意します。', run: function (a) { vmDraw(a, 1); }, wait: 3600 },
      { line: [5, 6, 7, 8], say: 'ループの条件判定で <code>i</code> と <code>4</code> を積みます。命令どうしはスタックを通してしかやり取りしません。', run: function (a) { vmDraw(a, 2); }, wait: 3200 },
      { line: [11, 12, 13, 16, 17, 18], say: '<code>LT</code> が True を残し、条件付きジャンプがそれを消費します。True は「ループを続ける」という意味です。', run: function (a) { vmDraw(a, 3); }, wait: 3600 },
      { line: [7, 8, 9, 10, 11, 12, 13], say: '本体はロード、ロード、加算、ストアを 2 回。1 周後、<code>s</code> = 0、<code>i</code> = 1 です。', run: function (a) { vmDraw(a, 4); }, wait: 3400 },
      { line: [14, 15], say: '無条件の <code>JUMP</code> が pc を条件判定へ戻します。この後ろ向きのジャンプこそがループ<b>そのもの</b>です。', run: function (a) { vmDraw(a, 5); }, wait: 3200 },
      { line: [16, 17, 18], say: '4 周すると条件は False になり、条件付きジャンプがループを抜けます。', run: function (a) { vmDraw(a, 6); }, wait: 3400 },
      { line: [19, 20, 23], say: '<code>HALT</code> が変数を返します。s = 0 + 1 + 2 + 3 = <b>' + VM_END[2].s + '</b>。VM のループを <b>' + VM_END[3] + '</b> 回まわりました。', run: function (a) { vmDraw(a, 7); }, wait: 3600 },
      { line: [2, 3, 4, 5], say: 'このループのオーバーヘッドこそインタプリタの主なコストです。足し算ではなくディスパッチに時間がかかります。速い VM はディスパッチを安くするために工夫を重ねています。', run: function (a) { vmDraw(a, 8); }, wait: 3800 },
      { line: [11, 12, 13], say: 'スタック VM はコンパイルしやすく、レジスタ VM は命令数が少なくて済みます。どちらもフェッチ・デコード・実行のループです。', run: function (a) { vmDraw(a, 9); }, wait: 3400 }
    ]
  });

  /* ======================= 8. Optimization passes ======================= */
  /* the original 13 instructions; per pass: rows removed and rows rewritten */
  var OP_CODE = [['PUSH', 2], ['PUSH', 50], ['MUL'], ['STORE', 'rate'], ['LOAD', 'DEBUG'], ['JUMP_IF_FALSE', 9], ['PUSH', '"late fee"'], ['CALL', 'log'], ['POP'],
    ['LOAD', 'days'], ['LOAD', 'rate'], ['MUL'], ['RETURN']];
  var OP_PASS = [
    { gone: [], set: {} },
    { gone: [0, 1], set: { 2: ['PUSH', 100] } },
    { gone: [0, 1], set: { 2: ['PUSH', 100], 4: ['PUSH', 'False'], 10: ['PUSH', 100] } },
    { gone: [0, 1, 4, 5, 6, 7, 8], set: { 2: ['PUSH', 100], 10: ['PUSH', 100] } },
    { gone: [0, 1, 2, 3, 4, 5, 6, 7, 8], set: { 10: ['PUSH', 100] } }
  ];
  /* run the program with some rows removed or rewritten (jumps use the original row numbers) */
  var opRun = function (pass, days) {
    var st = [], env = { days: days, DEBUG: false }, pc = 0, calls = 0, b, c;
    while (pc < OP_CODE.length) {
      if (pass.gone.indexOf(pc) >= 0) { pc += 1; continue; }
      var ins = pass.set[pc] || OP_CODE[pc]; pc += 1;
      if (ins[0] === 'PUSH') st.push(ins[1] === 'False' ? false : ins[1]);
      else if (ins[0] === 'LOAD') st.push(env[ins[1]]);
      else if (ins[0] === 'STORE') env[ins[1]] = st.pop();
      else if (ins[0] === 'MUL') { c = st.pop(); b = st.pop(); st.push(b * c); }
      else if (ins[0] === 'JUMP_IF_FALSE') { if (!st.pop()) pc = ins[1]; }
      else if (ins[0] === 'CALL') { st.pop(); calls += 1; st.push(null); }
      else if (ins[0] === 'POP') st.pop();
      else if (ins[0] === 'RETURN') return st.pop();
    }
    return undefined;
  };
  var OP_LIVE = OP_PASS.map(function (p) { return OP_CODE.length - p.gone.length; });
  var OP_DAYS = 3, OP_R0 = opRun(OP_PASS[0], OP_DAYS), OP_R4 = opRun(OP_PASS[4], OP_DAYS);
  if (OP_LIVE.join() !== '13,11,11,6,4' || OP_R0 !== 300 || OP_R4 !== 300 ||
    OP_PASS.some(function (p) { return opRun(p, 7) !== 700; })) throw new Error('optimize: data');
  var opRow = range(13).map(function (i) { return 'tcompilers-op-r' + i; });
  var opPass = range(4).map(function (i) { return 'tcompilers-op-p' + i; });
  var OP_ALL = flat([opRow, 'tcompilers-op-rl', 'tcompilers-op-src', opPass, 'tcompilers-op-cnt', 'tcompilers-op-test', 'tcompilers-op-n', 'tcompilers-op-moral']);
  var opTxt = function (ins) { return ins[0] + (ins.length > 1 ? ' <em>' + ins[1] + '</em>' : ''); };
  var OP_ST = [
    { p: 0, n: ['gray', 'コンパイラが出したままの <b>13 命令</b>です。正しいのですが、毎回同じ答えになる仕事がたくさん含まれています。'] },
    { p: 1, n: ['green', '<b>定数畳み込み</b>：<code>PUSH 2, PUSH 50, MUL</code> は常に 100 なので、今のうちに計算して <code>PUSH 100</code> 1 つにします。'] },
    { p: 2, n: ['blue', '<b>定数伝播</b>：<code>DEBUG</code> は定数で、<code>rate</code> は一度だけ 100 に設定されます。それらのロードはプッシュに変わります。'] },
    { p: 3, n: ['purple', '<b>到達しない分岐</b>：<code>PUSH False</code> の次の <code>JUMP_IF_FALSE</code> は必ずジャンプします。条件判定もログ呼び出しも決して実行されません。'] },
    { p: 4, n: ['red', '<b>不要なストア</b>：もう誰も <code>rate</code> を読まないので、保存は無駄な仕事です。残りは <b>4 命令</b>です。'] },
    { p: 4, test: true, n: ['green', 'どの最適化にも共通のルールは<b>振る舞いを変えないこと</b>です。どちらの版も ' + OP_R0 + ' を返します：<code>late_fee(' + OP_DAYS + ')</code>.'] },
    { p: 4, n: ['amber', '消してよいのは、不要だと<b>証明</b>できるものだけです。<code>DEBUG</code> が実行時に変わりうるなら、ログ呼び出しは残さなければなりません。呼び出しには副作用があるかもしれません。'] },
    { p: 4, n: ['purple', 'CPython はコンパイル時に <code>60 * 60 * 24</code> のような定数式を畳み込みます。モジュールレベルの <code>DEBUG</code> は単なる変数として扱うので、条件判定は残ります。'] },
    { p: 4, n: ['gray', 'パスにはコンパイル時間がかかります。だから C コンパイラには <code>-O0</code> や <code>-O2</code> のようなレベルがあり、JIT は安いパスから始めます。'] },
    { p: 4, moral: true, n: ['green', '13 → 4 命令。答えは同じで、コンパイル時にわかることに実行時の仕事はいりません。'] }
  ];
  var opDraw = function (a, k) {
    var s = OP_ST[k], pass = OP_PASS[s.p], P = 'tcompilers-op-';
    var on = [opRow, P + 'rl', P + 'src', opPass, P + 'cnt', P + 'n'];
    if (s.test) on.push(P + 'test');
    if (s.moral) on.push(P + 'moral');
    paint(a, OP_ALL, on);
    opRow.forEach(function (id, i) {
      a.rm(id, 'tcompilers-gone tcompilers-on');
      if (pass.gone.indexOf(i) >= 0) a.add(id, 'tcompilers-gone');
      a.text(id + 't', opTxt(pass.set[i] || OP_CODE[i]));
      var prev = OP_PASS[Math.max(0, s.p - 1)];
      if (k === s.p && k > 0 && (pass.set[i] || (pass.gone.indexOf(i) >= 0 && prev.gone.indexOf(i) < 0))) a.add(id, 'tcompilers-on');
    });
    opPass.forEach(function (id, i) { a.rm(id, 'glow dim'); if (i >= s.p) a.add(id, 'dim'); else if (k === i + 1) a.add(id, 'glow'); });
    a.text(P + 'cntv', OP_LIVE[s.p] + ' 命令');
    tone(a, P + 'n', s.n[0]); a.text(P + 'nt', s.n[1]);
  };
  S.push({
    level: 'adv', id: 'optimize', title: '最適化パス', pillar: 'バックエンド', file: 'opt.py',
    tag: '最適化器はコードに小さな<b>パス</b>をかけます。定数を畳み込み、伝播し、決して実行されない分岐と誰も読まないストアを取り除きます。どのパスも<b>振る舞いを変えてはいけません</b>。',
    code: [
      'import operator',
      'FOLD = {"ADD": operator.add, "MUL": operator.mul}',
      '',
      'def fold_constants(code):',
      '    out = []',
      '    for op, arg in code:',
      '        if op in FOLD and len(out) >= 2 and out[-1][0] == out[-2][0] == "PUSH":',
      '            b, a = out.pop()[1], out.pop()[1]',
      '            out.append(("PUSH", FOLD[op](a, b)))     # 2 * 50 -> 100',
      '        else:',
      '            out.append((op, arg))',
      '    return out',
      '',
      'def propagate(code, consts):',
      '    # consts: DEBUG=False, and locals set once to a constant (rate=100)',
      '    return [("PUSH", consts[a]) if op == "LOAD" and a in consts else (op, a)',
      '            for op, a in code]',
      '',
      'def optimize(code, consts):',
      '    while True:                     # repeat until nothing changes',
      '        new = drop_dead_stores(drop_dead_branches(',
      '            propagate(fold_constants(code), consts)))',
      '        if new == code:',
      '            return new',
      '        code = new',
      '',
      '# late_fee: 13 instructions -> 4, same result'
    ].join('\n'),
    html: svg() +
      I('tcompilers-op-rl', 30, 14, 'late_fee のバイトコード', { cls: 'tcompilers-cap hidden' }) +
      OP_CODE.map(function (ins, i) {
        return I(opRow[i], 30, 36 + i * 25, '<i>' + i + '</i><span id="' + opRow[i] + 't">' + opTxt(ins) + '</span>', { w: 220, h: 21, cls: 'tcompilers-ins tcompilers-sm gray hidden' });
      }).join('') +
      I('tcompilers-op-src', 290, 14, '<div class="hd">ソース（小さなおもちゃの言語）</div><pre class="tcompilers-pre">const DEBUG = false\ndef late_fee(days):\n    rate = 2 * 50\n    if DEBUG:\n        log("late fee")\n    return days * rate</pre>', { w: 260, cls: 'tcompilers-box gray hidden' }) +
      ['定数を畳み込む', '定数を伝播する', '到達しない分岐を消す', '不要なストアを消す'].map(function (t, i) {
        return I(opPass[i], 580, 14 + i * 42, (i + 1) + '. ' + t, { w: 200, h: 34, cls: 'tcompilers-ins ' + ['green', 'blue', 'purple', 'red'][i] + ' hidden' });
      }).join('') +
      I('tcompilers-op-cnt', 580, 190, '<span class="tcompilers-cap">現在のサイズ</span><div class="tcompilers-big" id="tcompilers-op-cntv" style="font-size:18px;white-space:nowrap">13 命令</div>', { w: 200, cls: 'tcompilers-box amber hidden' }) +
      I('tcompilers-op-test', 290, 190, '<div class="hd">late_fee(' + OP_DAYS + ')</div><div class="tcompilers-kv"><i>13 命令</i><b>' + OP_R0 + '</b></div><div class="tcompilers-kv"><i>4 命令</i><b>' + OP_R4 + '</b></div>', { w: 260, cls: 'tcompilers-box green hidden' }) +
      I('tcompilers-op-n', 290, 290, '<span id="tcompilers-op-nt">–</span>', { w: 490, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-op-moral', '実行時に変わらないことはコンパイル時に済ませる'),
    steps: [
      { line: [26], say: 'コンパイラは <code>late_fee</code> を忠実に翻訳しました。<b>13 命令</b>です。その一部は呼び出しのたびに同じ計算をしています。', run: function (a) { opDraw(a, 0); }, wait: 3400 },
      { line: [3, 4, 5, 6, 7, 8], say: '<b>パス 1、定数畳み込み</b>：2 つのプッシュの後に演算子が続く部分は、今計算できます。<code>2 * 50</code> は <code>PUSH 100</code> になります。', run: function (a) { opDraw(a, 1); }, wait: 3800 },
      { line: [13, 14, 15, 16], say: '<b>パス 2、伝播</b>：値がわかっている定数のロードは、すべてその値のプッシュになります。', run: function (a) { opDraw(a, 2); }, wait: 3400 },
      { line: [20], say: '<b>パス 3、到達しない分岐</b>：定数で分岐するジャンプは常に同じ方向へ進むので、飛ばされるコードには到達できません。5 命令が消えます。', run: function (a) { opDraw(a, 3); }, wait: 3800 },
      { line: [20], say: '<b>パス 4、不要なストア</b>：<code>rate</code> は書き込まれるだけで、もう読まれません。ストアとそのプッシュを消します。', run: function (a) { opDraw(a, 4); }, wait: 3400 },
      { line: [18, 19, 22, 23], say: '両方の版を実行すると結果は同じです。<code>optimize</code> のループがパスを繰り返すのは、あるパスが別のパスの機会を作ることが多いからです。', run: function (a) { opDraw(a, 5); }, wait: 3800 },
      { line: [14], say: '難しいのは<b>証明</b>です。コンパイラが仕事を消したり並べ替えたりしてよいのは、観測できる結果が何も変わらないと示せるときだけです。', run: function (a) { opDraw(a, 6); }, wait: 3600 },
      { line: [6, 7, 8], say: '実際のコンパイラは毎日これをしています。何を前提にできるかは言語次第で、動的な言語ほど証明できることが少なくなります。', run: function (a) { opDraw(a, 7); }, wait: 3600 },
      { line: [18, 19], say: 'パスが増えるほどコンパイルは遅くなります。どのコンパイラも、コンパイル時間と実行時間のバランスを選んでいます。', run: function (a) { opDraw(a, 8); }, wait: 3400 },
      { line: [26], say: '小さく安全な書き換えを、何も変わらなくなるまで繰り返す。最適化器の仕事の大半はこれです。', run: function (a) { opDraw(a, 9); }, wait: 3000 }
    ]
  });

  /* ======================= 9. JITs and tiers ======================= */
  var JT_INT = 40, JT_JIT = 4, JT_COMP = 360000, JT_HOT = 1000;      /* ns per call, ns per call, ns once, calls */
  var jtTotal = function (calls, jit) { return !jit || calls <= JT_HOT ? calls * JT_INT : JT_HOT * JT_INT + JT_COMP + (calls - JT_HOT) * JT_JIT; };
  var JT_EVEN = JT_HOT + JT_COMP / (JT_INT - JT_JIT);
  var JT_RUNS = [5000, 1000000];
  var JT_T = JT_RUNS.map(function (n) { return [jtTotal(n, false), jtTotal(n, true)]; });
  if (JT_EVEN !== 11000 || jtTotal(JT_EVEN, true) !== jtTotal(JT_EVEN, false) || JT_T[0].join() !== '200000,416000' ||
    JT_T[1].join() !== '40000000,4396000') throw new Error('jit-tiers: data');
  var ms = function (ns) { var v = ns / 1e6; return (v < 1 ? v.toFixed(3) : v.toFixed(1)) + ' ms'; };
  var jtBar = function (id, label, t) {
    return '<div class="tcompilers-brow ' + t + '" id="' + id + '"><span class="tcompilers-bl">' + label + '</span><span class="tcompilers-bar"><i id="' + id + 'b"></i></span><b id="' + id + 'v">–</b></div>';
  };
  var JT_ALL = ['tcompilers-jt-fn', 'tcompilers-jt-t0', 'tcompilers-jt-t1', 'tcompilers-jt-r0', 'tcompilers-jt-r1', 'tcompilers-jt-g', 'tcompilers-jt-n', 'tcompilers-jt-moral'];
  var JT_W = ['tcompilers-jt-up', 'tcompilers-jt-down'];
  var JT_ST = [
    { calls: 250, tier: 0, n: ['gray', 'どの呼び出しもバイトコードのループを通ります。この例では 1 回あたり約 <b>' + JT_INT + ' ns</b> です。'] },
    { calls: JT_HOT, tier: 0, hot: true, w: [0], n: ['amber', '<b>' + comma(JT_HOT) + ' 回呼ばれた</b>時点で、関数は「ホット」になります。エンジンはバックグラウンドで機械語にコンパイルします。かかる仕事は <b>' + (JT_COMP / 1000) + ' µs</b> です。'] },
    { calls: 5000, tier: 1, w: [0], n: ['green', 'ここからの呼び出しは機械語で動きます。1 回あたり約 <b>' + JT_JIT + ' ns</b>、10 倍の速さです。'] },
    { calls: JT_EVEN, tier: 1, w: [0], n: ['blue', 'コンパイルのコストは ' + comma(JT_COMP / (JT_INT - JT_JIT)) + ' 回の速い呼び出しで回収できます。損益分岐点は合計 <b>' + comma(JT_EVEN) + ' 回</b>です。'] },
    { calls: 5000, tier: 1, r: [0], w: [0], n: ['red', '5,000 回だけの短い実行では、JIT を使うと<b>遅く</b>なります： ' + ms(JT_T[0][1]) + ' 対 ' + ms(JT_T[0][0]) + '。コンパイルの元が取れませんでした。'] },
    { calls: 1000000, tier: 1, r: [0, 1], w: [0], n: ['green', '1,000,000 回の長い実行では： ' + ms(JT_T[1][1]) + ' 対 ' + ms(JT_T[1][0]) + '、約 ' + Math.round(JT_T[1][0] / JT_T[1][1]) + '倍の速さです。'] },
    { calls: 1000000, tier: 1, g: 'ok', w: [0], n: ['purple', '機械語は<b>特殊化</b>されています。これまでの呼び出しはすべて <code>int</code> だったので、型チェックを省いて整数演算をします。その前に安い<b>ガード</b>が 1 つあるだけです。'] },
    { calls: 1000001, tier: 0, g: 'bad', w: [1], n: ['red', 'そこへ <code>float</code> が来ます。ガードが失敗し、エンジンは<b>脱最適化</b>してバイトコードに戻ります。後で両方の型向けに再コンパイルすることもあります。'] },
    { calls: 1000001, tier: 0, w: [0, 1], n: ['blue', '実際のエンジンもこの仕組みです。V8（JavaScript）、HotSpot（Java）、PyPy には段階と脱最適化があります。CPython 3.13 には、既定では無効の実験的な JIT が加わりました。'] },
    { calls: 1000001, tier: 0, w: [0, 1], moral: true, n: ['amber', 'まず解釈実行し、計測し、ホットな部分をコンパイルし、戻り道を残しておく。'] }
  ];
  var jtDraw = function (a, k) {
    var s = JT_ST[k], P = 'tcompilers-jt-';
    var on = [P + 'fn', P + 't0', P + 't1', P + 'n'];
    (s.r || []).forEach(function (i) { on.push(P + 'r' + i); });
    if (s.g) on.push(P + 'g');
    if (s.moral) on.push(P + 'moral');
    paint(a, JT_ALL, on);
    wires(a, JT_W, (s.w || []).map(function (i) { return JT_W[i]; }));
    a.text(P + 'calls', comma(s.calls));
    a.rm(P + 't0', 'glow'); a.rm(P + 't1', 'glow'); a.add(P + (s.tier ? 't1' : 't0'), 'glow');
    a.rm(P + 'fn', 'glow'); if (s.hot) a.add(P + 'fn', 'glow');
    JT_RUNS.forEach(function (n, i) {
      var mx = Math.max(JT_T[i][0], JT_T[i][1]);
      a.css(P + 'r' + i + 'ib', 'width', (100 * JT_T[i][0] / mx).toFixed(1) + '%'); a.text(P + 'r' + i + 'iv', ms(JT_T[i][0]));
      a.css(P + 'r' + i + 'jb', 'width', (100 * JT_T[i][1] / mx).toFixed(1) + '%'); a.text(P + 'r' + i + 'jv', ms(JT_T[i][1]));
    });
    tone(a, P + 'g', s.g === 'bad' ? 'red' : 'green');
    a.text(P + 'gt', s.g === 'bad' ? 'ガード：x は int？ <b>2.5 → いいえ</b>、脱最適化' : 'ガード：x は int？ <b>はい</b>、機械語を実行');
    tone(a, P + 'n', s.n[0]); a.text(P + 'nt', s.n[1]);
  };
  S.push({
    level: 'adv', id: 'jit-tiers', title: 'JIT と段階的実行', pillar: '実行時', file: 'tiers.py',
    tag: '<b>JIT</b> はインタプリタで始め、呼び出し回数を数え、<b>ホット</b>なコードだけを機械語にコンパイルします。コンパイルには時間がかかるので元が取れるのは長い実行だけで、特殊化したコードには戻り道、つまり<b>脱最適化</b>が必要です。',
    code: [
      'INTERP_NS, JIT_NS = 40, 4          # cost per call (example numbers)',
      'COMPILE_NS = 360_000               # one-time compile cost',
      'HOT = 1_000                        # calls before we compile',
      '',
      'def total_ns(calls, jit=True):',
      '    if not jit or calls <= HOT:',
      '        return calls * INTERP_NS',
      '    return HOT * INTERP_NS + COMPILE_NS + (calls - HOT) * JIT_NS',
      '',
      'print(HOT + COMPILE_NS // (INTERP_NS - JIT_NS))  # 11000: break-even',
      'print(total_ns(5_000), total_ns(5_000, jit=False))          # 416000 200000',
      'print(total_ns(1_000_000), total_ns(1_000_000, jit=False))  # 4396000 40000000',
      '',
      'def call(fn, x):',
      '    fn.calls += 1',
      '    if fn.machine_code and fn.guard(x):      # e.g. "x is an int"',
      '        return fn.machine_code(x)',
      '    if fn.machine_code:',
      '        fn.machine_code = None               # deoptimize: back to bytecode',
      '    if fn.calls >= HOT and fn.machine_code is None:',
      '        fn.machine_code = jit_compile(fn, seen=type(x))',
      '    return interpret(fn, x)'
    ].join('\n'),
    html: svg(
      wire('tcompilers-jt-up', 'M 135 196 L 135 232', { cls: 'tcompilers-edge' }) +
      wire('tcompilers-jt-down', 'M 250 232 C 290 214, 290 214, 250 196', { cls: 'tcompilers-edge dashed' })) +
      I('tcompilers-jt-fn', 20, 20, '<div class="hd">price_with_tax(x)</div><span class="tcompilers-cap">これまでの呼び出し</span><div class="tcompilers-big" id="tcompilers-jt-calls">0</div>', { w: 230, cls: 'tcompilers-box amber hidden' }) +
      I('tcompilers-jt-t0', 20, 130, '<b>段階 0 · インタプリタ</b><br><small>' + JT_INT + ' ns／回 · すぐ開始</small>', { w: 230, h: 62, cls: 'tcompilers-box gray hidden' }) +
      I('tcompilers-jt-t1', 20, 236, '<b>段階 1 · 機械語</b><br><small>' + JT_JIT + ' ns／回 · コンパイル ' + (JT_COMP / 1000) + ' µs</small>', { w: 230, h: 62, cls: 'tcompilers-box green hidden' }) +
      I('tcompilers-jt-r0', 290, 20, '<div class="hd">5,000 回の呼び出し</div>' + jtBar('tcompilers-jt-r0i', 'インタプリタのみ', 'gray') + jtBar('tcompilers-jt-r0j', 'JIT あり', 'green'), { w: 490, cls: 'tcompilers-box gray hidden' }) +
      I('tcompilers-jt-r1', 290, 118, '<div class="hd">1,000,000 回の呼び出し</div>' + jtBar('tcompilers-jt-r1i', 'インタプリタのみ', 'gray') + jtBar('tcompilers-jt-r1j', 'JIT あり', 'green'), { w: 490, cls: 'tcompilers-box gray hidden' }) +
      I('tcompilers-jt-g', 290, 20, '<span id="tcompilers-jt-gt">–</span>', { w: 490, cls: 'tcompilers-box tcompilers-mono green hidden', style: 'font-size:14px' }) +
      I('tcompilers-jt-n', 290, 230, '<span id="tcompilers-jt-nt">–</span>', { w: 490, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-jt-moral', 'ホットな部分だけをコンパイルし、戻り道を残す'),
    steps: [
      { line: [0, 6], say: 'JIT エンジンはどの関数も<b>インタプリタ</b>で始めます。待ち時間はありませんが、1 回ごとの呼び出しは遅いです。同時に呼び出し回数を<b>数え</b>ます。', run: function (a) { jtDraw(a, 0); }, wait: 3400 },
      { line: [2, 19, 20], say: '回数がしきい値に達すると、関数はホットになり、コンパイルする価値が出ます。ここでは ' + comma(JT_HOT) + ' 回です。', run: function (a) { jtDraw(a, 1); }, wait: 3400 },
      { line: [15, 16], say: '以降の呼び出しは直接<b>機械語</b>に飛びます。この例では 1 回あたり 10 倍の速さです。', run: function (a) { jtDraw(a, 2); }, wait: 3200 },
      { line: [9], say: 'コンパイルはただではありません。損益分岐点は、節約した時間がコンパイル時間と等しくなるところで、<b>' + comma(JT_EVEN) + '</b> 回です。', run: function (a) { jtDraw(a, 3); }, wait: 3600 },
      { line: [4, 5, 6, 7, 10], say: '短い実行では JIT は<b>負けます</b>。起動時間や短いスクリプトで効果が出にくいのはこのためです。', run: function (a) { jtDraw(a, 4); }, wait: 3600 },
      { line: [11], say: '長く動き続けるサービスでは、JIT が大差で<b>勝ちます</b>。棒グラフは同じ仕事にかかる合計時間です。', run: function (a) { jtDraw(a, 5); }, wait: 3600 },
      { line: [15, 20], say: 'JIT が速いのは、引数の型など、これまでに見たものに基づいて<b>推測</b>し、その賭けをガードで確かめるからです。', run: function (a) { jtDraw(a, 6); }, wait: 3800 },
      { line: [17, 18, 21], say: '賭けが外れると、エンジンは機械語を捨ててインタプリタで続けます。答えは正しいままで、変わるのは速さだけです。', run: function (a) { jtDraw(a, 7); }, wait: 3800 },
      { line: [13, 14, 15, 16, 17, 18, 19, 20, 21], say: '実用のエンジンは間にさらに段階を加えますが、考え方は同じです。まず計測し、それからコンパイルします。', run: function (a) { jtDraw(a, 8); }, wait: 3600 },
      { line: [0, 1, 2], say: 'インタプリタで素早く始め、コンパイラで定常状態を速くする。', run: function (a) { jtDraw(a, 9); }, wait: 3000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'stack-vm': {
      facts: [['プログラムカウンタ（pc）', '次に実行する命令の位置'], ['ディスパッチ', '命令を取り出し、その命令を処理するコードへ分岐すること'],
        ['スタック VM', 'オペランドはスタックに置く：PUSH、PUSH、ADD'], ['レジスタ VM', '命令がオペランドを名指しする：ADD r1 r2 r3'],
        ['スーパー命令', 'よく出る命令の並びの仕事を 1 命令でこなすもの']],
      pitfalls: ['命令を挿入・削除した後、ジャンプ先が間違った位置を指してしまう。ラベルを使い、最後にまとめて修正しましょう。',
        'スタックに値を残したままにする（式文の結果など）。スタックはどんどん大きくなります。使わない値はポップしましょう。',
        'スタックのアンダーフローをどこでも確認しない。不正なバイトコードで、エラーではなく VM のクラッシュになります。'],
      uses: ['CPython、JVM、.NET CLR、WebAssembly のエンジンは、どれもこのような VM の設計から出発しています。', '組み込みスクリプト（ゲームのロジック、ルールエンジン）は小さな VM を同梱することがよくあります。',
        'VM レベルのプロファイルを読む：「eval ループの時間」はバイトコードのディスパッチに使った時間です。'],
      interview: [{ q: '<code>while</code> ループはバイトコードでどう表されますか？', a: '条件判定、条件が偽なら本体を飛び越える前向きの条件付きジャンプ、本体、そして条件判定へ戻る無条件ジャンプです。' },
        { q: 'スタック VM とレジスタ VM のトレードオフは？', a: 'スタック VM の命令は小さく単純で、コンパイルしやすいです。レジスタ VM は命令数が少ない（ディスパッチが少ない）ものの、1 命令が大きく、コンパイラがレジスタを割り当てる必要があります。' }]
    },
    'optimize': {
      facts: [['定数畳み込み', '定数式をコンパイル時に計算する'], ['定数伝播', '値がわかっている定数の使用箇所をその値に置き換える'],
        ['デッドコード除去', '決して実行されないコードや、結果が使われないコードを取り除く'], ['のぞき穴最適化', '隣り合う短い命令列を書き換える'],
        ['不動点', '1 周しても何も変わらなくなるまでパスを繰り返す']],
      pitfalls: ['本当は定数でないもの、たとえば他のモジュールが変えられるグローバル変数を畳み込んでしまう。',
        '結果が使われないからといって呼び出しを消してしまう。呼び出しに副作用（ログ、I/O、例外）がある場合があります。',
        '浮動小数点では成り立たない数学の規則を使う：<code>x * 0</code> は常に 0 とは限らず（NaN、−0.0）、<code>(a + b) + c</code> は <code>a + (b + c)</code> と異なることがあります。'],
      uses: ['CPython のコンパイル処理から GCC、Clang、JVM の JIT まで、実用のコンパイラはどれもこれをしています。', 'ビルド設定：デバッグビルドではほとんどのパスを切り、ステップ実行がソースと一致するようにします。',
        'JavaScript のバンドラやミニファイアは不要なコードを取り除きます（ツリーシェイキング）。'],
      interview: [{ q: '定数畳み込みと定数伝播の違いは？', a: '畳み込みは、オペランドがすべて定数の式を計算します（2 * 50 → 100）。伝播は、定数を持つとわかっている変数をその定数に置き換えます。これでさらに畳み込める箇所が増えることがよくあります。' },
        { q: '使われない関数呼び出しを最適化器がいつも消せるとは限らないのはなぜ？', a: '呼び出しには I/O、状態の変更、例外の送出といった副作用があるかもしれないからです。消してよいのは、コンパイラがその関数は純粋だと証明できたときだけです。' }]
    },
    'jit-tiers': {
      facts: [['JIT', 'ジャストインタイム：プログラムの実行中に機械語へコンパイルする'], ['段階的実行', '安い段階で始め、ホットなコードをより強い段階へ移す'],
        ['推測（投機）', 'これまでに見たもの（型、分岐）向けに、ガード付きでコンパイルする'], ['脱最適化', 'ガードが失敗したら、特殊化したコードを離れて安全な段階で再開する'],
        ['ウォームアップ', 'ホットなコードがまだコンパイルされていない期間']],
      pitfalls: ['最初の数回の呼び出しだけを計測する。測っているのはウォームアップで、定常状態ではありません。',
        '1 つのホットな関数にさまざまな型を渡す。エンジンが脱最適化を繰り返し、コードは遅いままです。',
        '短いコマンドラインツールに JIT の効果を期待する。多くの場合、起動時間が支配的です。'],
      uses: ['ブラウザや Node.js の JavaScript（V8）、HotSpot 上の Java と Kotlin、Python の PyPy。', 'サーバーレスや CLI ツールは、ウォームアップを避けるために事前コンパイルを選びます。',
        '性能チューニング：ホットな関数を「単相」（型が 1 つ）に保つと JIT が助かります。'],
      interview: [{ q: 'JIT エンジンが、すべてを先にコンパイルせずインタプリタから始めるのはなぜ？', a: 'ほとんどのコードはめったに実行されません。解釈実行ならすぐに始められ、どのコードがホットでどんな型が来るかを計測できるので、元が取れる部分だけをコンパイルし、特殊化できます。' },
        { q: '脱最適化とは？', a: 'コンパイル済みコードの投機的な前提が外れた（ガードが失敗した）とき、エンジンがそのコードを捨て、同じ呼び出しを最適化の弱い段階で続けることです。結果は正しいままです。' }]
    }
  });
})();
