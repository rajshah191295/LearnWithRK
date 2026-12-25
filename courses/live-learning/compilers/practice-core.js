/* Compilers & How Code Runs track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'source-to-run': {
    quiz: [
      { q: 'Which stage turns <code>x = 2 + 3 * 4</code> into a list like NAME, OP, NUMBER…?',
        o: ['The parser', 'The lexer', 'The virtual machine', 'The checker'], a: 1,
        why: 'The lexer (also called scanner or tokenizer) groups characters into tokens. The parser comes next and builds a tree from those tokens.' },
      { q: 'In the lesson, the bytecode for <code>x = 2 + 3 * 4</code> runs <code>MUL</code> before <code>ADD</code>. Why?',
        o: ['MUL instructions are always faster', 'The VM sorts instructions by type', 'In the tree, <code>*</code> is below <code>+</code>, and children are computed before their parent', 'The lexer read <code>*</code> first'], a: 2,
        why: 'The compiler walks the tree children first. <code>*</code> is a child of <code>+</code>, so its instruction comes first and its result (12) is ready when ADD runs.' },
      { q: 'Which statement about CPython is true?',
        o: ['It compiles source to bytecode, then its VM runs the bytecode', 'It runs the source text directly, character by character', 'It always compiles to machine code ahead of time', 'It skips parsing for short scripts'], a: 0,
        why: 'CPython parses to an AST, compiles that to bytecode and runs the bytecode in its VM loop. You can see the bytecode with the <code>dis</code> module.' },
      { q: 'A teammate says: “Our checker found an undefined name before the program ran.” Which half of the pipeline found it?',
        o: ['The back end', 'The VM', 'The CPU', 'The front end'], a: 3,
        why: 'Lexer, parser and checker form the front end. Catching problems there means they never reach run time.' }
    ],
    tryit: {
      task: '<b>See the stages yourself.</b> In Python, print the tree and the bytecode for <code>total = price * qty - 60</code>. Which instruction does the multiplication?',
      hint: 'Use <code>ast.parse</code> with <code>ast.dump(..., indent=2)</code>, then <code>dis.dis(compile(src, "&lt;demo&gt;", "exec"))</code>.',
      solution: [
        'import ast, dis',
        '',
        'src = "total = price * qty - 60"',
        'print(ast.dump(ast.parse(src), indent=2))   # Assign -> BinOp(Sub) -> BinOp(Mult)',
        'dis.dis(compile(src, "<demo>", "exec"))',
        '# Look for the binary operation with "*" (its name differs between Python versions),',
        '# right after the two LOAD_NAME lines for price and qty.'
      ].join('\n'),
      lang: 'python'
    }
  },

  'lexing': {
    quiz: [
      { q: 'How many tokens (not counting END) does the lesson’s lexer make from <code>area = width * 25 // 2</code>?',
        o: ['7', '8', '9', '22'], a: 0,
        why: 'area, =, width, *, 25, //, 2: seven tokens. Spaces are skipped, <code>25</code> is one NUMBER and <code>//</code> is one OP.' },
      { q: 'Why does the OP rule list <code>//</code> before <code>/</code>?',
        o: ['To make the regex shorter', 'Because <code>/</code> is not allowed in Python', 'So the longer operator is tried first and wins (maximal munch)', 'So that comments are skipped'], a: 2,
        why: 'Regex alternation tries options left to right. If <code>/</code> came first, <code>//</code> would always lex as two <code>/</code> tokens.' },
      { q: 'What is the column of the token <code>25</code> in that line?',
        o: ['13', '14', '16', '15'], a: 3,
        why: 'Count from 0: area(0–3), space, =(5), space, width(7–11), space, *(13), space, then 25 starts at 15.' },
      { q: 'Which design keeps <code>iffy</code> from being read as the keyword <code>if</code> plus <code>fy</code>?',
        o: ['Match the whole NAME first, then check whether its text is a keyword', 'Put the keyword rule before NAME', 'Remove keywords from the language', 'Lex from right to left'], a: 0,
        why: 'Match <code>iffy</code> as one NAME by maximal munch, then look the text up in a keyword set. Only an exact <code>if</code> becomes a keyword.' }
    ],
    tryit: {
      task: '<b>Extend the lexer.</b> Add comparison operators <code>&gt;=</code>, <code>&lt;=</code>, <code>==</code>, <code>&gt;</code>, <code>&lt;</code> to the OP rule and make <code>if</code> and <code>while</code> keywords. Test it on <code>if count &gt;= 10</code>.',
      hint: 'Put the two-character operators before the one-character ones. After matching NAME, check a <code>KEYWORDS</code> set and change the kind.',
      solution: [
        'import re',
        'KEYWORDS = {"if", "while"}',
        'SPEC = [("NUMBER", r"\\d+"), ("NAME", r"[A-Za-z_]\\w*"),',
        '        ("OP", r">=|<=|==|//|[<>=+\\-*/()]"), ("SKIP", r"\\s+"), ("ERROR", r".")]',
        'MASTER = re.compile("|".join(f"(?P<{k}>{p})" for k, p in SPEC))',
        '',
        'def lex(src):',
        '    for m in MASTER.finditer(src):',
        '        kind, text = m.lastgroup, m.group()',
        '        if kind == "SKIP":',
        '            continue',
        '        if kind == "ERROR":',
        '            raise SyntaxError(f"bad char {text!r} at col {m.start()}")',
        '        if kind == "NAME" and text in KEYWORDS:',
        '            kind = "KEYWORD"',
        '        yield kind, text, m.start()',
        '',
        'print(list(lex("if count >= 10")))',
        '# [(\'KEYWORD\', \'if\', 0), (\'NAME\', \'count\', 3), (\'OP\', \'>=\', 9), (\'NUMBER\', \'10\', 12)]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'parsing': {
    quiz: [
      { q: 'In the parse tree of <code>2 + 3 * 4</code>, which node is the root?',
        o: ['<code>*</code>', '<code>+</code>', '<code>2</code>', '<code>4</code>'], a: 1,
        why: 'The lowest-precedence operator ends up at the top. <code>*</code> binds tighter, so it sits deeper, as the right child of <code>+</code>.' },
      { q: 'What does <code>(2 + 3) * 4</code> evaluate to with the lesson’s parser?',
        o: ['14', '24', '20', '9'], a: 2,
        why: 'The brackets make factor call expr again, so <code>2 + 3 = 5</code> becomes the left child of <code>*</code>: 5 × 4 = 20.' },
      { q: 'Why must <code>expr := expr "+" term</code> be rewritten for recursive descent?',
        o: ['It is too slow', 'It changes the answer of 2 + 3', 'Python has no recursion', '<code>parse_expr</code> would call itself first, forever, without reading a token'], a: 3,
        why: 'That is left recursion. Rewrite it as <code>term ("+" term)*</code>, a loop, which also gives left-to-right grouping.' },
      { q: 'With the loop in <code>parse_expr</code>, how is <code>8 - 3 - 2</code> grouped?',
        o: ['(8 − 3) − 2 = 3', '8 − (3 − 2) = 7', 'It is a syntax error', '(8 − 2) − 3 = 3'], a: 0,
        why: 'Each loop turn wraps the tree built so far as the left child: first (8 − 3), then ((8 − 3) − 2). That is left associativity, which is what maths expects.' }
    ],
    tryit: {
      task: '<b>Add unary minus.</b> Change <code>parse_factor</code> so <code>-3 * 2</code> and <code>-(1 + 2)</code> work. Return a <code>("neg", node)</code> tuple.',
      hint: 'If the token is <code>-</code>, parse another factor and wrap it. Do it in factor, so <code>-3 * 2</code> means (−3) × 2.',
      solution: [
        'def parse_factor(ts):',
        '    tok = ts.next()',
        '    if tok == "-":',
        '        return ("neg", parse_factor(ts))     # binds tighter than * and /',
        '    if tok == "(":',
        '        node = parse_expr(ts)',
        '        ts.expect(")")',
        '        return node',
        '    if not tok.isdigit():',
        '        raise SyntaxError(f"expected a number, got {tok!r}")',
        '    return int(tok)',
        '',
        '# parse("-3 * 2")    -> ("*", ("neg", 3), 2)          # -6',
        '# parse("-(1 + 2)")  -> ("neg", ("+", 1, 2))          # -3'
      ].join('\n'),
      lang: 'python'
    }
  }
});
