/* Compilers & How Code Runs track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'stack-vm': {
    quiz: [
      { q: 'What value does <code>s</code> hold when the lesson’s program halts?',
        o: ['4', '10', '3', '6'], a: 3,
        why: 'The loop adds i = 0, 1, 2, 3 before <code>4 &lt; 4</code> is false: 0 + 1 + 2 + 3 = 6.' },
      { q: 'Which instruction makes the code loop?',
        o: ['<code>JUMP 4</code> at the end of the body, which sends pc back to the test', '<code>LT</code>', '<code>STORE i</code>', '<code>HALT</code>'], a: 0,
        why: 'A loop in bytecode is a backward jump. <code>JUMP_IF_FALSE 17</code> is the forward jump that leaves it.' },
      { q: 'The loop body ran 4 times, yet the VM executed 61 instructions. Where does that count come from?',
        o: ['The VM repeats every instruction twice', '4 setup + 4 rounds × 13 (test 4 + body 9) + final test 4 + HALT 1', 'Python adds hidden instructions', '61 is the number of bytes'], a: 1,
        why: '4 + 4 × 13 + 4 + 1 = 61. Each round runs the 4-instruction test and the 9-instruction body (including the jump back).' },
      { q: 'What is the main advantage of a register VM over a stack VM?',
        o: ['It needs no compiler', 'It uses no memory', 'Fewer instructions for the same work, so less dispatch overhead', 'Its bytecode is always smaller'], a: 2,
        why: '<code>ADD r1 r2 r3</code> replaces LOAD, LOAD, ADD, STORE. Each instruction is bigger, but there are fewer of them to fetch and decode.' }
    ],
    tryit: {
      task: '<b>Count the dispatches.</b> Add an instruction counter to <code>run</code> and confirm the lesson’s program executes 61 instructions. Then change the loop limit from 4 to 10: how many now?',
      hint: 'Increase a counter each time round the <code>while True</code> loop. Work out the formula: 4 + n × 13 + 4 + 1.',
      solution: [
        'def run(code):',
        '    stack, env, pc, count = [], {}, 0, 0',
        '    while True:',
        '        op, *arg = code[pc]',
        '        pc += 1; count += 1',
        '        if op == "PUSH": stack.append(arg[0])',
        '        elif op == "LOAD": stack.append(env[arg[0]])',
        '        elif op == "STORE": env[arg[0]] = stack.pop()',
        '        elif op in ("ADD", "LT"):',
        '            b, a = stack.pop(), stack.pop()',
        '            stack.append(a + b if op == "ADD" else a < b)',
        '        elif op == "JUMP": pc = arg[0]',
        '        elif op == "JUMP_IF_FALSE":',
        '            if not stack.pop(): pc = arg[0]',
        '        elif op == "HALT": return env, count',
        '',
        'def program(n):',
        '    return [("PUSH", 0), ("STORE", "i"), ("PUSH", 0), ("STORE", "s"),',
        '            ("LOAD", "i"), ("PUSH", n), ("LT",), ("JUMP_IF_FALSE", 17),',
        '            ("LOAD", "s"), ("LOAD", "i"), ("ADD",), ("STORE", "s"),',
        '            ("LOAD", "i"), ("PUSH", 1), ("ADD",), ("STORE", "i"),',
        '            ("JUMP", 4), ("HALT",)]',
        '',
        'print(run(program(4)))    # ({\'i\': 4, \'s\': 6}, 61)',
        'print(run(program(10)))   # ({\'i\': 10, \'s\': 45}, 139)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'optimize': {
    quiz: [
      { q: 'Which pass turns <code>PUSH 2, PUSH 50, MUL</code> into <code>PUSH 100</code>?',
        o: ['Dead store elimination', 'Constant propagation', 'Constant folding', 'Inlining'], a: 2,
        why: 'Folding computes an operation whose inputs are all constants at compile time.' },
      { q: 'After all four passes, how many instructions does <code>late_fee</code> have?',
        o: ['4', '6', '11', '13'], a: 0,
        why: '13 → 11 (folding) → 11 (propagation rewrites, no removals) → 6 (dead branch) → 4 (dead store): LOAD days, PUSH 100, MUL, RETURN.' },
      { q: 'Why may an optimizer <b>not</b> delete <code>log("late fee")</code> just because its result is unused?',
        o: ['Strings cannot be optimized', 'Calls are always fast', 'The call might have side effects, such as writing to a log file', 'Python forbids it'], a: 2,
        why: 'Removing code is only safe when nothing observable changes. Here it was removed only because the branch could never run.' },
      { q: 'Why does <code>optimize</code> repeat the passes in a loop?',
        o: ['To make compiling slower on purpose', 'One pass can create new chances for another, so it runs until nothing changes', 'Each pass works only on one instruction', 'To check for syntax errors'], a: 1,
        why: 'Folding made <code>rate</code> a known constant, which let propagation and then dead-store removal work. Running to a fixed point catches such chains.' }
    ],
    tryit: {
      task: '<b>Write a dead-branch pass.</b> Given instructions with absolute jump targets, remove <code>PUSH False, JUMP_IF_FALSE t</code> pairs together with the unreachable code up to <code>t</code>. Keep it simple: assume no other jump lands inside the removed block.',
      hint: 'Walk the list with an index. When you see the pattern, skip straight to index t. Remember to renumber jump targets afterwards (or use labels).',
      solution: [
        'def drop_dead_branches(code):',
        '    out, i = [], 0',
        '    while i < len(code):',
        '        op, arg = code[i]',
        '        nxt = code[i + 1] if i + 1 < len(code) else (None, None)',
        '        if op == "PUSH" and arg is False and nxt[0] == "JUMP_IF_FALSE":',
        '            i = nxt[1]                 # always jumps: skip the dead block',
        '            continue',
        '        out.append((op, arg))',
        '        i += 1',
        '    return out   # (a real pass would also renumber later jump targets)',
        '',
        'code = [("PUSH", False), ("JUMP_IF_FALSE", 5), ("PUSH", "x"),',
        '        ("CALL", "log"), ("POP", None), ("LOAD", "days"), ("RETURN", None)]',
        'print(drop_dead_branches(code))   # [(\'LOAD\', \'days\'), (\'RETURN\', None)]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'jit-tiers': {
    quiz: [
      { q: 'With the lesson’s numbers (40 ns interpreted, 4 ns compiled, 360 µs to compile after 1,000 calls), where is break-even?',
        o: ['1,000 calls', '9,000 calls', '10,000 calls', '11,000 calls'], a: 3,
        why: '1,000 calls run interpreted; then 360,000 ns ÷ 36 ns saved per call = 10,000 more calls to repay the compile. 1,000 + 10,000 = 11,000.' },
      { q: 'Why was the JIT slower for a run of 5,000 calls?',
        o: ['The compile cost (360 µs) was larger than the time the fast calls saved', 'Machine code is slower than bytecode', 'The guard failed every time', 'The counter overflowed'], a: 0,
        why: 'Only 4,000 calls used the machine code, saving 4,000 × 36 ns = 144 µs, less than the 360 µs spent compiling.' },
      { q: 'What happens when a guard in specialised machine code fails?',
        o: ['The program crashes', 'The function returns a wrong result', 'The engine deoptimizes and continues the call in a less optimized tier', 'The engine restarts the whole program'], a: 2,
        why: 'Deoptimization keeps the answer correct; only speed is lost. The engine may later recompile with the new type information.' },
      { q: 'A benchmark times only the first 100 calls of a function in a JIT engine. What does it mostly measure?',
        o: ['Steady-state compiled speed', 'Warm-up: interpreter speed before the function is hot', 'Garbage collection only', 'Disk speed'], a: 1,
        why: 'Hot code gets compiled after many calls. Good benchmarks run a warm-up phase first and then measure.' }
    ],
    tryit: {
      task: '<b>Model the break-even.</b> Using <code>total_ns</code> from the lesson, find the smallest number of calls where the JIT is faster than the interpreter, by searching instead of by formula.',
      hint: 'Loop over call counts (or binary-search) and compare <code>total_ns(n)</code> with <code>total_ns(n, jit=False)</code>.',
      solution: [
        'INTERP_NS, JIT_NS, COMPILE_NS, HOT = 40, 4, 360_000, 1_000',
        '',
        'def total_ns(calls, jit=True):',
        '    if not jit or calls <= HOT:',
        '        return calls * INTERP_NS',
        '    return HOT * INTERP_NS + COMPILE_NS + (calls - HOT) * JIT_NS',
        '',
        'lo, hi = 1, 10_000_000',
        'while lo < hi:                         # first n where the JIT is strictly faster',
        '    mid = (lo + hi) // 2',
        '    if total_ns(mid) < total_ns(mid, jit=False):',
        '        hi = mid',
        '    else:',
        '        lo = mid + 1',
        'print(lo)   # 11001: equal at 11,000, faster from the next call on'
      ].join('\n'),
      lang: 'python'
    }
  }
});
