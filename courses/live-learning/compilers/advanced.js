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
    [0, 'gray', 'The VM has a program counter (<b>pc</b>), a stack and a table of variables. Nothing else.'],
    [4, 'blue', 'Each turn of the loop: <b>fetch</b> the instruction at pc, add 1 to pc, <b>decode</b> it, <b>execute</b> it. Four turns set i = 0 and s = 0.'],
    [6, 'blue', 'The loop test: <code>LOAD i</code> and <code>PUSH 4</code> leave <b>0</b> and <b>4</b> on the stack.'],
    [8, 'green', '<code>LT</code> pops both and pushes <b>True</b>. <code>JUMP_IF_FALSE</code> pops it; it is true, so pc just moves on to 8: the loop body.'],
    [16, 'purple', 'The body adds i to s and 1 to i, all through the stack. Now s = 0, i = 1.'],
    [17, 'amber', '<code>JUMP 4</code> sets pc back to 4. A loop is nothing more than a <b>backward jump</b>.'],
    [VM_EXIT, 'green', 'Three rounds later i = 4. <code>4 &lt; 4</code> is False, so <code>JUMP_IF_FALSE</code> sends pc to <b>17</b>, past the loop.'],
    [VM_SNAP.length - 1, 'red', '<code>HALT</code>: s = <b>' + VM_END[2].s + '</b>. The loop ran 4 times, but the VM dispatched <b>' + VM_END[3] + ' instructions</b>.'],
    [VM_SNAP.length - 1, 'amber', 'Every instruction pays for a fetch and a branch on <code>op</code>. Fewer, bigger instructions (superinstructions) or a register VM cut that overhead.'],
    [VM_SNAP.length - 1, 'purple', 'CPython and the JVM use stack VMs. Lua (since 5.0) uses a register VM: <code>ADD r1 r2 r3</code> names its operands, so fewer instructions are needed.']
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
    level: 'adv', id: 'stack-vm', title: 'Inside a Stack VM', pillar: 'Run time', file: 'vm.py',
    tag: 'A virtual machine is a loop: <b>fetch</b> the instruction at the program counter, <b>decode</b> it, <b>execute</b> it on a stack. Loops and <code>if</code> are just <b>jumps</b>.',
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
      I('tcompilers-vm-pl', 50, 2, 'Bytecode', { cls: 'tcompilers-cap hidden' }) +
      VM_CODE.map(function (ins, i) {
        var t = { PUSH: 'green', LOAD: 'blue', STORE: 'red', ADD: 'purple', LT: 'purple', JUMP: 'amber', JUMP_IF_FALSE: 'amber', HALT: 'gray' }[ins[0]];
        return I(vmRow[i], 50, vmY(i), '<i>' + i + '</i>' + ins[0] + (ins.length > 1 ? ' <em>' + ins[1] + '</em>' : ''), { w: 200, h: 18, cls: 'tcompilers-ins tcompilers-sm ' + t + ' hidden' });
      }).join('') +
      I('tcompilers-vm-sl', 290, 92, 'Stack (top ↑)', { cls: 'tcompilers-cap hidden' }) +
      vmCell.map(function (id, i) { return I(id, 290, 230 - i * 40, '', { w: 90, h: 34, cls: 'tcompilers-cell hidden' }); }).join('') +
      I('tcompilers-vm-reg', 410, 20, '<div class="hd">registers</div>' +
        '<div class="tcompilers-kv"><i>pc</i><b id="tcompilers-vm-pc">0</b></div>' +
        '<div class="tcompilers-kv"><i>i</i><b id="tcompilers-vm-vi">–</b></div>' +
        '<div class="tcompilers-kv"><i>s</i><b id="tcompilers-vm-vs">–</b></div>' +
        '<div class="tcompilers-kv"><i>executed</i><b id="tcompilers-vm-cnt">0</b></div>', { w: 170, cls: 'tcompilers-box amber hidden' }) +
      I('tcompilers-vm-n', 410, 200, '<span id="tcompilers-vm-nt">–</span>', { w: 370, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-vm-moral', 'A VM is a fetch–decode–execute loop over a stack'),
    steps: [
      { line: [0, 1, 22], say: 'Here is <code>while i &lt; 4: s = s + i</code> compiled to 18 instructions. The VM starts with pc = 0 and an empty stack.', run: function (a) { vmDraw(a, 0); }, wait: 3400 },
      { line: [2, 3, 4, 5, 6, 9, 10], say: 'The heart of every VM: <b>fetch, decode, execute</b>, in a loop. The first four instructions set up <code>i</code> and <code>s</code>.', run: function (a) { vmDraw(a, 1); }, wait: 3600 },
      { line: [5, 6, 7, 8], say: 'The loop test pushes <code>i</code> and <code>4</code>. Instructions communicate only through the stack.', run: function (a) { vmDraw(a, 2); }, wait: 3200 },
      { line: [11, 12, 13, 16, 17, 18], say: '<code>LT</code> leaves True, and the conditional jump consumes it. True means “stay in the loop”.', run: function (a) { vmDraw(a, 3); }, wait: 3600 },
      { line: [7, 8, 9, 10, 11, 12, 13], say: 'The body: load, load, add, store, twice. After one round, <code>s</code> = 0 and <code>i</code> = 1.', run: function (a) { vmDraw(a, 4); }, wait: 3400 },
      { line: [14, 15], say: 'An unconditional <code>JUMP</code> sends pc back to the test. That backward jump <b>is</b> the loop.', run: function (a) { vmDraw(a, 5); }, wait: 3200 },
      { line: [16, 17, 18], say: 'After four rounds the test is False, and the conditional jump leaves the loop.', run: function (a) { vmDraw(a, 6); }, wait: 3400 },
      { line: [19, 20, 23], say: '<code>HALT</code> returns the variables: s = 0 + 1 + 2 + 3 = <b>' + VM_END[2].s + '</b>, after <b>' + VM_END[3] + '</b> trips round the loop.', run: function (a) { vmDraw(a, 7); }, wait: 3600 },
      { line: [2, 3, 4, 5], say: 'That loop overhead is the main cost of an interpreter: dispatching, not adding. Fast VMs work hard on making dispatch cheap.', run: function (a) { vmDraw(a, 8); }, wait: 3800 },
      { line: [11, 12, 13], say: 'Stack VMs are simple to compile for; register VMs use fewer instructions. Both are fetch–decode–execute loops.', run: function (a) { vmDraw(a, 9); }, wait: 3400 }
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
    { p: 0, n: ['gray', 'Straight from the compiler: <b>13 instructions</b>. Correct, but full of work that gives the same answer every time.'] },
    { p: 1, n: ['green', '<b>Constant folding</b>: <code>PUSH 2, PUSH 50, MUL</code> always gives 100, so do it now: one <code>PUSH 100</code>.'] },
    { p: 2, n: ['blue', '<b>Constant propagation</b>: <code>DEBUG</code> is a constant, and <code>rate</code> is set once to 100. Their loads become pushes.'] },
    { p: 3, n: ['purple', '<b>Dead branch</b>: <code>PUSH False</code> then <code>JUMP_IF_FALSE</code> always jumps. The test and the log call can never run.'] },
    { p: 4, n: ['red', '<b>Dead store</b>: nothing reads <code>rate</code> any more, so storing it is wasted work. <b>4 instructions</b> remain.'] },
    { p: 4, test: true, n: ['green', 'The rule of every optimization: <b>same behaviour</b>. Both versions return ' + OP_R0 + ' for <code>late_fee(' + OP_DAYS + ')</code>.'] },
    { p: 4, n: ['amber', 'Only remove what you can <b>prove</b> is dead. If <code>DEBUG</code> could change at run time, the log call must stay. Calls may have side effects.'] },
    { p: 4, n: ['purple', 'CPython folds constant expressions such as <code>60 * 60 * 24</code> when it compiles. A module-level <code>DEBUG</code> is just a variable to it, so the test stays.'] },
    { p: 4, n: ['gray', 'Passes cost compile time. That is why C compilers have levels such as <code>-O0</code> and <code>-O2</code>, and why JITs start with cheap passes.'] },
    { p: 4, moral: true, n: ['green', '13 → 4 instructions, same answer, no work at run time for things known at compile time.'] }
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
    a.text(P + 'cntv', OP_LIVE[s.p] + ' instructions');
    tone(a, P + 'n', s.n[0]); a.text(P + 'nt', s.n[1]);
  };
  S.push({
    level: 'adv', id: 'optimize', title: 'Optimization Passes', pillar: 'Back end', file: 'opt.py',
    tag: 'An optimizer runs small <b>passes</b> over the code: fold constants, propagate them, drop branches that can never run and stores nobody reads. Each pass must keep the <b>same behaviour</b>.',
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
      I('tcompilers-op-rl', 30, 14, 'late_fee bytecode', { cls: 'tcompilers-cap hidden' }) +
      OP_CODE.map(function (ins, i) {
        return I(opRow[i], 30, 36 + i * 25, '<i>' + i + '</i><span id="' + opRow[i] + 't">' + opTxt(ins) + '</span>', { w: 220, h: 21, cls: 'tcompilers-ins tcompilers-sm gray hidden' });
      }).join('') +
      I('tcompilers-op-src', 290, 14, '<div class="hd">source (a small toy language)</div><pre class="tcompilers-pre">const DEBUG = false\ndef late_fee(days):\n    rate = 2 * 50\n    if DEBUG:\n        log("late fee")\n    return days * rate</pre>', { w: 260, cls: 'tcompilers-box gray hidden' }) +
      ['fold constants', 'propagate constants', 'drop dead branches', 'drop dead stores'].map(function (t, i) {
        return I(opPass[i], 580, 14 + i * 42, (i + 1) + '. ' + t, { w: 200, h: 34, cls: 'tcompilers-ins ' + ['green', 'blue', 'purple', 'red'][i] + ' hidden' });
      }).join('') +
      I('tcompilers-op-cnt', 580, 190, '<span class="tcompilers-cap">size now</span><div class="tcompilers-big" id="tcompilers-op-cntv" style="font-size:18px;white-space:nowrap">13 instructions</div>', { w: 200, cls: 'tcompilers-box amber hidden' }) +
      I('tcompilers-op-test', 290, 190, '<div class="hd">late_fee(' + OP_DAYS + ')</div><div class="tcompilers-kv"><i>13 instructions</i><b>' + OP_R0 + '</b></div><div class="tcompilers-kv"><i>4 instructions</i><b>' + OP_R4 + '</b></div>', { w: 260, cls: 'tcompilers-box green hidden' }) +
      I('tcompilers-op-n', 290, 290, '<span id="tcompilers-op-nt">–</span>', { w: 490, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-op-moral', 'Do at compile time what never changes at run time'),
    steps: [
      { line: [26], say: 'The compiler translated <code>late_fee</code> faithfully: <b>13 instructions</b>. Some of them compute the same thing on every call.', run: function (a) { opDraw(a, 0); }, wait: 3400 },
      { line: [3, 4, 5, 6, 7, 8], say: '<b>Pass 1, constant folding</b>: two pushes followed by an operator can be computed now. <code>2 * 50</code> becomes <code>PUSH 100</code>.', run: function (a) { opDraw(a, 1); }, wait: 3800 },
      { line: [13, 14, 15, 16], say: '<b>Pass 2, propagation</b>: every load of a known constant becomes a push of its value.', run: function (a) { opDraw(a, 2); }, wait: 3400 },
      { line: [20], say: '<b>Pass 3, dead branches</b>: a jump on a constant always goes the same way, so the code it skips is unreachable. Five instructions go.', run: function (a) { opDraw(a, 3); }, wait: 3800 },
      { line: [20], say: '<b>Pass 4, dead stores</b>: <code>rate</code> is written but never read now. Drop the store and its push.', run: function (a) { opDraw(a, 4); }, wait: 3400 },
      { line: [18, 19, 22, 23], say: 'Run both versions: the same result. The loop in <code>optimize</code> repeats the passes because one pass often opens a chance for another.', run: function (a) { opDraw(a, 5); }, wait: 3800 },
      { line: [14], say: 'The hard part is <b>proof</b>. A compiler may only remove or reorder work when it can show nothing observable changes.', run: function (a) { opDraw(a, 6); }, wait: 3600 },
      { line: [6, 7, 8], say: 'Real compilers do this every day. What they may assume depends on the language: dynamic languages can prove less.', run: function (a) { opDraw(a, 7); }, wait: 3600 },
      { line: [18, 19], say: 'More passes mean slower compiles. Every compiler picks a balance between compile time and run time.', run: function (a) { opDraw(a, 8); }, wait: 3400 },
      { line: [26], say: 'Small, safe rewrites, repeated until nothing changes: that is most of what an optimizer does.', run: function (a) { opDraw(a, 9); }, wait: 3000 }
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
    { calls: 250, tier: 0, n: ['gray', 'Every call goes through the bytecode loop: about <b>' + JT_INT + ' ns</b> a call in this example.'] },
    { calls: JT_HOT, tier: 0, hot: true, w: [0], n: ['amber', 'At <b>' + comma(JT_HOT) + ' calls</b> the function is “hot”. The engine compiles it to machine code in the background: <b>' + (JT_COMP / 1000) + ' µs</b> of work.'] },
    { calls: 5000, tier: 1, w: [0], n: ['green', 'From now on, calls run the machine code: about <b>' + JT_JIT + ' ns</b> each, 10 times faster.'] },
    { calls: JT_EVEN, tier: 1, w: [0], n: ['blue', 'The compile cost is paid back after ' + comma(JT_COMP / (JT_INT - JT_JIT)) + ' fast calls: break-even at <b>' + comma(JT_EVEN) + ' calls</b> in total.'] },
    { calls: 5000, tier: 1, r: [0], w: [0], n: ['red', 'A short run of 5,000 calls is <b>slower</b> with the JIT: ' + ms(JT_T[0][1]) + ' against ' + ms(JT_T[0][0]) + '. The compile never paid off.'] },
    { calls: 1000000, tier: 1, r: [0, 1], w: [0], n: ['green', 'A long run of 1,000,000 calls: ' + ms(JT_T[1][1]) + ' against ' + ms(JT_T[1][0]) + ', about ' + Math.round(JT_T[1][0] / JT_T[1][1]) + '× faster.'] },
    { calls: 1000000, tier: 1, g: 'ok', w: [0], n: ['purple', 'The machine code is <b>specialised</b>: every call so far passed an <code>int</code>, so it skips type checks and does integer maths, behind one cheap <b>guard</b>.'] },
    { calls: 1000001, tier: 0, g: 'bad', w: [1], n: ['red', 'Then a <code>float</code> arrives. The guard fails, the engine <b>deoptimizes</b>: back to the bytecode, and it may recompile later for both types.'] },
    { calls: 1000001, tier: 0, w: [0, 1], n: ['blue', 'Real engines work like this: V8 (JavaScript), HotSpot (Java) and PyPy have tiers and deoptimization. CPython 3.13 added an experimental JIT that is off by default.'] },
    { calls: 1000001, tier: 0, w: [0, 1], moral: true, n: ['amber', 'Interpret first, measure, compile what is hot, and keep a way back.'] }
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
    a.text(P + 'gt', s.g === 'bad' ? 'guard: x is int? <b>2.5 → no</b>, deoptimize' : 'guard: x is int? <b>yes</b>, run machine code');
    tone(a, P + 'n', s.n[0]); a.text(P + 'nt', s.n[1]);
  };
  S.push({
    level: 'adv', id: 'jit-tiers', title: 'JITs and Tiered Execution', pillar: 'Run time', file: 'tiers.py',
    tag: 'A <b>JIT</b> starts in the interpreter, counts calls, and compiles only the <b>hot</b> code to machine code. Compiling costs time, so it pays off only for long runs, and specialised code needs a way back: <b>deoptimization</b>.',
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
      I('tcompilers-jt-fn', 20, 20, '<div class="hd">price_with_tax(x)</div><span class="tcompilers-cap">calls so far</span><div class="tcompilers-big" id="tcompilers-jt-calls">0</div>', { w: 230, cls: 'tcompilers-box amber hidden' }) +
      I('tcompilers-jt-t0', 20, 130, '<b>Tier 0 · interpreter</b><br><small>' + JT_INT + ' ns per call · starts at once</small>', { w: 230, h: 62, cls: 'tcompilers-box gray hidden' }) +
      I('tcompilers-jt-t1', 20, 236, '<b>Tier 1 · machine code</b><br><small>' + JT_JIT + ' ns per call · ' + (JT_COMP / 1000) + ' µs to compile</small>', { w: 230, h: 62, cls: 'tcompilers-box green hidden' }) +
      I('tcompilers-jt-r0', 290, 20, '<div class="hd">5,000 calls</div>' + jtBar('tcompilers-jt-r0i', 'interpreter only', 'gray') + jtBar('tcompilers-jt-r0j', 'with JIT', 'green'), { w: 490, cls: 'tcompilers-box gray hidden' }) +
      I('tcompilers-jt-r1', 290, 118, '<div class="hd">1,000,000 calls</div>' + jtBar('tcompilers-jt-r1i', 'interpreter only', 'gray') + jtBar('tcompilers-jt-r1j', 'with JIT', 'green'), { w: 490, cls: 'tcompilers-box gray hidden' }) +
      I('tcompilers-jt-g', 290, 20, '<span id="tcompilers-jt-gt">–</span>', { w: 490, cls: 'tcompilers-box tcompilers-mono green hidden', style: 'font-size:14px' }) +
      I('tcompilers-jt-n', 290, 230, '<span id="tcompilers-jt-nt">–</span>', { w: 490, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-jt-moral', 'Compile only what is hot, and keep a way back'),
    steps: [
      { line: [0, 6], say: 'A JIT engine starts every function in the <b>interpreter</b>: no waiting, but each call is slow. It also <b>counts</b> the calls.', run: function (a) { jtDraw(a, 0); }, wait: 3400 },
      { line: [2, 19, 20], say: 'When the count reaches a threshold, the function is hot and worth compiling. Here: ' + comma(JT_HOT) + ' calls.', run: function (a) { jtDraw(a, 1); }, wait: 3400 },
      { line: [15, 16], say: 'Later calls jump straight into the <b>machine code</b>, ten times faster per call in this example.', run: function (a) { jtDraw(a, 2); }, wait: 3200 },
      { line: [9], say: 'Compiling is not free. Break-even is where the time saved equals the compile time: <b>' + comma(JT_EVEN) + '</b> calls.', run: function (a) { jtDraw(a, 3); }, wait: 3600 },
      { line: [4, 5, 6, 7, 10], say: 'For a short run, the JIT <b>loses</b>. This is why start-up time and short scripts often see no benefit.', run: function (a) { jtDraw(a, 4); }, wait: 3600 },
      { line: [11], say: 'For a long-running service, the JIT <b>wins</b> by a wide margin. The bars show total time for the same work.', run: function (a) { jtDraw(a, 5); }, wait: 3600 },
      { line: [15, 20], say: 'JITs get their speed by <b>speculating</b> on what they have seen, such as the types of arguments, and checking that bet with a guard.', run: function (a) { jtDraw(a, 6); }, wait: 3800 },
      { line: [17, 18, 21], say: 'When the bet fails, the engine throws the machine code away and continues in the interpreter. The answer is still correct; only speed changes.', run: function (a) { jtDraw(a, 7); }, wait: 3800 },
      { line: [13, 14, 15, 16, 17, 18, 19, 20, 21], say: 'Production engines add more tiers in between, but the idea is the same: measure first, then compile.', run: function (a) { jtDraw(a, 8); }, wait: 3600 },
      { line: [0, 1, 2], say: 'Fast start from the interpreter, fast steady state from the compiler.', run: function (a) { jtDraw(a, 9); }, wait: 3000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'stack-vm': {
      facts: [['Program counter (pc)', 'Index of the next instruction to run'], ['Dispatch', 'Fetching an instruction and branching to the code for it'],
        ['Stack VM', 'Operands live on a stack: PUSH, PUSH, ADD'], ['Register VM', 'Instructions name their operands: ADD r1 r2 r3'],
        ['Superinstruction', 'One instruction that does the work of a common sequence']],
      pitfalls: ['Jump targets that point at the wrong index after inserting or removing instructions. Use labels and fix them up at the end.',
        'Leaving values on the stack (for example the result of an expression statement): the stack grows and grows. Pop what you do not use.',
        'Checking for stack underflow nowhere: bad bytecode then crashes the VM instead of giving an error.'],
      uses: ['CPython, the JVM, the .NET CLR and WebAssembly engines all start from a VM design like this.', 'Embedded scripting (game logic, rule engines) often ships a small VM.',
        'Reading VM-level profiles: “time in the eval loop” means time spent dispatching bytecode.'],
      interview: [{ q: 'How is a <code>while</code> loop represented in bytecode?', a: 'A test, a conditional jump forward past the body when the test is false, the body, and an unconditional jump back to the test.' },
        { q: 'Stack VM or register VM: what is the trade-off?', a: 'Stack VMs have small, simple instructions and are easy to compile for. Register VMs need fewer instructions (less dispatch) but each is larger and the compiler must allocate registers.' }]
    },
    'optimize': {
      facts: [['Constant folding', 'Compute constant expressions at compile time'], ['Constant propagation', 'Replace uses of a known constant by its value'],
        ['Dead code elimination', 'Remove code that can never run or whose result is never used'], ['Peephole optimization', 'Rewrite short sequences of neighbouring instructions'],
        ['Fixed point', 'Run passes until a full round changes nothing']],
      pitfalls: ['Folding something that is not really constant, such as a global that another module can change.',
        'Removing a call because its result is unused, when the call has side effects (logging, I/O, raising errors).',
        'Applying maths rules that do not hold for floats: <code>x * 0</code> is not always 0 (NaN, −0.0), and <code>(a + b) + c</code> can differ from <code>a + (b + c)</code>.'],
      uses: ['Every production compiler, from CPython’s compile step to GCC, Clang and the JVM’s JIT.', 'Build settings: debug builds turn most passes off so stepping through code matches the source.',
        'Bundlers and minifiers for JavaScript remove dead code (tree shaking).'],
      interview: [{ q: 'What is the difference between constant folding and constant propagation?', a: 'Folding computes an expression whose operands are constants (2 * 50 → 100). Propagation replaces a variable known to hold a constant with that constant, which often makes more folding possible.' },
        { q: 'Why can an optimizer not always remove an unused function call?', a: 'The call may have side effects such as I/O, changing state or raising an exception. It can be removed only if the compiler proves it is pure.' }]
    },
    'jit-tiers': {
      facts: [['JIT', 'Just-in-time: compile to machine code while the program runs'], ['Tiered execution', 'Start in a cheap tier, move hot code to stronger tiers'],
        ['Speculation', 'Compile for what has been seen so far (types, branches) behind guards'], ['Deoptimization', 'Leave specialised code and resume in a safer tier when a guard fails'],
        ['Warm-up', 'The period before hot code has been compiled']],
      pitfalls: ['Benchmarking only the first few calls: you measure warm-up, not steady state.',
        'Passing many different types through one hot function: the engine keeps deoptimizing, and the code stays slow.',
        'Expecting a JIT to help short command-line tools; start-up often dominates.'],
      uses: ['JavaScript in browsers and Node.js (V8), Java and Kotlin on HotSpot, PyPy for Python.', 'Serverless and CLI tools choose ahead-of-time compilation to avoid warm-up.',
        'Performance tuning: keeping hot functions “monomorphic” (one type) helps the JIT.'],
      interview: [{ q: 'Why do JIT engines start in an interpreter instead of compiling everything first?', a: 'Most code runs rarely. Interpreting starts at once and lets the engine measure which code is hot and which types it sees, so it compiles only what pays off and can specialise it.' },
        { q: 'What is deoptimization?', a: 'When a speculative assumption in compiled code turns out false (a guard fails), the engine discards that code and continues the same call in a less optimized tier, keeping the result correct.' }]
    }
  });
})();
