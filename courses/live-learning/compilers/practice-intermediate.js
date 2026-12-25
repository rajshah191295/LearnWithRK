/* Compilers & How Code Runs track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tree-walk': {
    quiz: [
      { q: 'With <code>price = 120</code> and <code>qty = 3</code>, what does the interpreter store in <code>total</code> for <code>total = price * qty - 60</code>?',
        o: ['360', '300', '-60', '180'], a: 1,
        why: '<code>*</code> is deeper in the tree, so it runs first: 120 × 3 = 360, then 360 − 60 = 300.' },
      { q: 'In which order does <code>evaluate</code> visit the nodes of that tree?',
        o: ['Root first, then left to right', 'Right to left, leaves first', 'price, qty, *, 60, −, then the assignment', 'All number nodes first, then all names'], a: 2,
        why: 'It evaluates children before their parent (post-order): left subtree, right subtree, then the node itself.' },
      { q: 'The source says <code>tax</code> but no line ever sets it. When does this tree-walker report the problem?',
        o: ['When the lexer reads <code>tax</code>', 'When the parser builds the tree', 'Never; it uses 0', 'Only when evaluate reaches that node at run time'], a: 3,
        why: 'Nothing checks names before running, so the dictionary lookup fails only when that line executes.' },
      { q: 'Why is a tree-walker usually slower than a bytecode VM?',
        o: ['Every node visit is a separate function call through scattered objects', 'It cannot do multiplication', 'It must re-lex the source each time', 'Trees use more disk space'], a: 0,
        why: 'Each node costs a call, a type check and pointer chasing. Bytecode is a compact array stepped through by one loop.' }
    ],
    tryit: {
      task: '<b>Add comparisons and <code>if</code>.</b> Extend <code>evaluate</code> with <code>("&lt;", a, b)</code> as a binary operator and an <code>("if", test, then_stmts, else_stmts)</code> node. Run: <code>if total &lt; 500: discount = 0 else: discount = 50</code>.',
      hint: 'Add <code>"&lt;": operator.lt</code> to OPS. For <code>if</code>, evaluate the test, then run only one list of statements.',
      solution: [
        'import operator',
        'OPS = {"+": operator.add, "-": operator.sub, "*": operator.mul, "<": operator.lt}',
        '',
        'def evaluate(node, env):',
        '    kind = node[0]',
        '    if kind == "num":',
        '        return node[1]',
        '    if kind == "name":',
        '        if node[1] not in env:',
        '            raise NameError(f"name {node[1]!r} is not defined")',
        '        return env[node[1]]',
        '    if kind == "bin":',
        '        _, op, left, right = node',
        '        return OPS[op](evaluate(left, env), evaluate(right, env))',
        '    if kind == "set":',
        '        env[node[1]] = evaluate(node[2], env)',
        '    if kind == "if":',
        '        _, test, then_s, else_s = node',
        '        for stmt in (then_s if evaluate(test, env) else else_s):',
        '            evaluate(stmt, env)',
        '',
        'env = {"total": 300}',
        'evaluate(("if", ("bin", "<", ("name", "total"), ("num", 500)),',
        '          [("set", "discount", ("num", 0))],',
        '          [("set", "discount", ("num", 50))]), env)',
        'print(env["discount"])   # 0, because 300 < 500'
      ].join('\n'),
      lang: 'python'
    }
  },

  'scopes': {
    quiz: [
      { q: 'Inside <code>fee</code>, which <code>rate</code> does <code>amount * rate // 100</code> use?',
        o: ['The global rate (10)', 'Both; it adds them', 'The local rate (5), because the innermost scope is searched first', 'Neither; it is an error'], a: 2,
        why: 'The resolver searches from the innermost scope outwards. The local <code>rate</code> shadows the global one inside <code>fee</code>.' },
      { q: 'What does <code>resolve("fee")</code> return inside <code>total</code>?',
        o: ['(0, 1)', '(1, 1): one scope out, slot 1', '(1, 0)', 'A NameError'], a: 1,
        why: '<code>fee</code> is not in <code>total</code>’s scope (depth 0). One level out, the global scope has it in slot 1 (rate is 0, fee is 1, total is 2).' },
      { q: 'Why give each local a slot number?',
        o: ['So names can be longer', 'To sort variables alphabetically', 'Because Python forbids dictionaries', 'So the VM can read a local by array index instead of a name lookup'], a: 3,
        why: 'Indexing an array is cheaper than hashing a name. CPython’s <code>LOAD_FAST</code> reads locals by index in the same way.' },
      { q: 'In plain CPython, when is the undefined name <code>bonus</code> in <code>total</code> reported?',
        o: ['When the line runs, as a NameError', 'When the file is compiled to bytecode', 'When the module is imported, before any call', 'Never'], a: 0,
        why: 'Python resolves globals at run time, so the error appears only when that line executes. Linters (and languages like Java, Go and Rust) catch it earlier.' }
    ],
    tryit: {
      task: '<b>Find unused variables.</b> Extend the <code>Resolver</code> so that, when a scope is left, it reports every name that was declared there but never resolved.',
      hint: 'Keep a set of used names per scope. In <code>resolve</code>, add the name to the set of the scope where it was found. In <code>leave</code>, compare.',
      solution: [
        'class Resolver:',
        '    def __init__(self):',
        '        self.scopes, self.used = [{}], [set()]',
        '    def enter(self):',
        '        self.scopes.append({}); self.used.append(set())',
        '    def leave(self):',
        '        scope, used = self.scopes.pop(), self.used.pop()',
        '        return sorted(set(scope) - used)      # unused names',
        '    def declare(self, name):',
        '        self.scopes[-1].setdefault(name, len(self.scopes[-1]))',
        '    def resolve(self, name):',
        '        for depth in range(len(self.scopes)):',
        '            scope = self.scopes[-1 - depth]',
        '            if name in scope:',
        '                self.used[-1 - depth].add(name)',
        '                return depth, scope[name]',
        '        raise NameError(f"undefined name {name!r}")',
        '',
        'r = Resolver(); r.enter()',
        'for n in ("amount", "rate", "tmp"):',
        '    r.declare(n)',
        'r.resolve("amount"); r.resolve("rate")',
        'print(r.leave())   # [\'tmp\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'bytecode': {
    quiz: [
      { q: 'What does the lesson’s compiler emit for <code>total = price * qty - 60</code>?',
        o: ['MUL, SUB, LOAD price, LOAD qty, PUSH 60, STORE total', 'STORE total, SUB, MUL, LOAD price, LOAD qty, PUSH 60', 'LOAD price, LOAD qty, PUSH 60, MUL, SUB, STORE total', 'LOAD price, LOAD qty, MUL, PUSH 60, SUB, STORE total'], a: 3,
        why: 'Post-order: both operands of <code>*</code>, then MUL; then 60 and SUB; then the store. Option three would compute qty × 60 first.' },
      { q: 'How many bytes do those 6 instructions take with one opcode byte and one operand byte each?',
        o: ['6', '12', '18', '24'], a: 1,
        why: 'Each instruction is two bytes, even when the operand is unused (MUL, SUB). 6 × 2 = 12.' },
      { q: 'Why does <code>PUSH 60</code> store an index (0) instead of the number 60 itself?',
        o: ['Constants are kept once in a table, and instructions refer to them by index', 'Because 60 does not fit in a byte', 'To hide the value from users', 'Indexes are faster to print'], a: 0,
        why: 'A constants table lets any constant (big numbers, strings) be referenced with a small fixed-size operand, and each constant is stored only once.' },
      { q: 'Which statement about CPython bytecode is true?',
        o: ['It is the same in every Python version', 'It is machine code for the CPU', 'It can change between versions, so <code>dis</code> output differs', 'Python does not use bytecode'], a: 2,
        why: 'Instruction names and details change between releases (for example <code>BINARY_OP</code> replaced separate add and multiply instructions in 3.11), and .pyc files are tied to one version.' }
    ],
    tryit: {
      task: '<b>Write the matching VM.</b> Write <code>run(code, env)</code> for the instructions LOAD, PUSH, ADD, SUB, MUL and STORE, then run the six instructions from the lesson with <code>price=120, qty=3</code>.',
      hint: 'Pop the right operand first, then the left one: <code>b = stack.pop(); a = stack.pop()</code>. Order matters for SUB.',
      solution: [
        'import operator',
        'BIN = {"ADD": operator.add, "SUB": operator.sub, "MUL": operator.mul}',
        '',
        'def run(code, env):',
        '    stack = []',
        '    for op, arg in code:',
        '        if op == "PUSH":',
        '            stack.append(arg)',
        '        elif op == "LOAD":',
        '            stack.append(env[arg])',
        '        elif op == "STORE":',
        '            env[arg] = stack.pop()',
        '        else:',
        '            b = stack.pop(); a = stack.pop()',
        '            stack.append(BIN[op](a, b))',
        '    return env',
        '',
        'code = [("LOAD", "price"), ("LOAD", "qty"), ("MUL", None),',
        '        ("PUSH", 60), ("SUB", None), ("STORE", "total")]',
        'print(run(code, {"price": 120, "qty": 3})["total"])   # 300'
      ].join('\n'),
      lang: 'python'
    }
  }
});
