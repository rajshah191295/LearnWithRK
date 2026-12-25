/* Compilers & How Code Runs track: cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The pipeline',
      rows: [
        ['Lexer (scanner)', 'Characters → tokens: kind, text, position. Drops spaces and comments'],
        ['Parser', 'Tokens → tree (AST) that follows the grammar'],
        ['Checker / resolver', 'Is the tree meaningful? Names defined, types fit, (depth, slot) for each name'],
        ['Compiler (code generator)', 'Tree → instructions: bytecode or machine code'],
        ['VM / CPU', 'Runs the instructions; a VM is a fetch–decode–execute loop'],
        ['Front end / back end', 'Understand the code / make it run']
      ]
    },
    {
      h: 'Lexing and parsing',
      rows: [
        ['Maximal munch', 'Take the longest match: <code>&gt;=</code> and <code>//</code> are one token each'],
        ['Keywords', 'Match a NAME first, then look the text up in a keyword set'],
        ['Recursive descent', 'One function per grammar rule; rules call each other'],
        ['Precedence', 'Lower-precedence rules call higher ones; tighter operators end up deeper'],
        ['Left recursion', '<code>expr := expr + term</code> loops forever; write <code>term (+ term)*</code>'],
        ['Associativity', '<code>8 - 3 - 2</code> = (8 − 3) − 2: build the tree left to right in the loop']
      ]
    },
    {
      h: 'Running code',
      rows: [
        ['Tree-walking interpreter', 'Recursive <code>evaluate(node, env)</code>; children first. Simple, slower'],
        ['Environment', 'Names → values; a chain of scopes for nested functions'],
        ['Bytecode', 'Post-order walk: operands, then operator. Constants and names in tables'],
        ['Stack VM', 'PUSH, PUSH, ADD; loops and <code>if</code> are jumps'],
        ['Register VM', '<code>ADD r1 r2 r3</code>: fewer instructions, bigger ones'],
        ['CPython', 'Source → AST → bytecode (<code>dis</code> shows it) → eval loop; .pyc caches bytecode']
      ]
    },
    {
      h: 'Making it fast',
      rows: [
        ['Constant folding', '<code>60 * 60 * 24</code> → <code>86400</code> at compile time'],
        ['Propagation', 'Replace a variable known to be constant by its value'],
        ['Dead code elimination', 'Drop unreachable branches and stores nobody reads'],
        ['Safety rule', 'Only change what you can prove has no observable effect'],
        ['JIT', 'Interpret first, count calls, compile hot code; break-even = compile cost ÷ time saved per call'],
        ['Deoptimization', 'A failed guard sends execution back to a safer tier; results stay correct']
      ]
    },
    {
      h: 'Building languages at work',
      rows: [
        ['DSL', 'A small language for one job (rules, filters, formulas). Never <code>eval</code> user text'],
        ['Golden tests', 'Fixed inputs with known outputs, run on every rule or compiler change'],
        ['Compile once', 'Parse and compile when the input changes, not on every request; cache by a hash of the text'],
        ['Safe publish', 'Build the new version fully, then swap one reference; on failure keep the old one'],
        ['Diagnostics', 'Where (line:col), what was expected and found, how to fix, stable code; recover and report all'],
        ['Japanese input', 'NFKC on code outside quotes (full-width → ASCII); count display width for carets']
      ]
    }
  ],
  project: {
    title: 'Build Calc: a Tiny Language with Its Own VM',
    intro: 'You will build a complete, small language: variables, arithmetic with brackets and <code>print</code>. It goes through every stage of the track: lexer, parser, checker, bytecode compiler and stack VM. Standard library only, about 150 lines.',
    steps: [
      '<b>Lexer.</b> Finish <code>lex()</code>: NUMBER, NAME, OP (<code>+ - * / ( ) =</code>), NEWLINE, END. Keep the line and column of every token and raise a clear error for any other character.',
      '<b>Parser.</b> Write recursive-descent functions for <code>stmt := NAME "=" expr | "print" expr</code>, <code>expr</code>, <code>term</code> and <code>factor</code>. Build tuples such as <code>("bin", "+", left, right)</code>.',
      '<b>Checker.</b> Walk the program once and report any name that is used before it is assigned, with its line, before anything runs.',
      '<b>Compiler.</b> Emit PUSH, LOAD, STORE, ADD, SUB, MUL, DIV (integer division) and PRINT with a post-order walk. Put constants and names in tables.',
      '<b>VM.</b> Write the fetch–decode–execute loop with a stack and a pc. Count the instructions executed.',
      '<b>Fold constants.</b> Add a pass that turns <code>PUSH a, PUSH b, op</code> into one PUSH, and print the instruction count before and after.',
      '<b>Diagnostics.</b> Make every error look like <code>calc:3:9: unknown name \'rat\'</code> with a caret line, and keep going after a bad line to report all of them.'
    ],
    starter: [
      'import re',
      '',
      'SRC = """',
      'rate = 8',
      'price = 1200',
      'tax = price * rate / 100',
      'print price + tax',
      'print (2 + 3) * 4',
      '"""',
      '',
      'TOKEN = re.compile(r"(?P<NUMBER>\\d+)|(?P<NAME>[A-Za-z_]\\w*)|(?P<OP>[-+*/()=])"',
      '                   r"|(?P<NEWLINE>\\n)|(?P<SKIP>[ \\t]+)|(?P<ERROR>.)")',
      '',
      'def lex(src):',
      '    line, line_start = 1, 0',
      '    for m in TOKEN.finditer(src):',
      '        kind, text, col = m.lastgroup, m.group(), m.start() - line_start',
      '        # TODO: skip SKIP, raise on ERROR with line and col,',
      '        #       count lines on NEWLINE, yield (kind, text, line, col)',
      '        ...',
      '    yield ("END", "", line, 0)',
      '',
      'def parse(tokens):',
      '    """TODO: return a list of statements:',
      '       ("set", name, expr) or ("print", expr)"""',
      '',
      'def check(program):',
      '    """TODO: raise on names used before they are set"""',
      '',
      'def compile_program(program):',
      '    """TODO: return (code, consts, names)"""',
      '',
      'def run(code, consts, names):',
      '    """TODO: stack VM; return the number of instructions executed"""',
      '',
      'if __name__ == "__main__":',
      '    program = parse(list(lex(SRC)))',
      '    check(program)',
      '    print("executed", run(*compile_program(program)))',
      '    # expected output: 1296, then 20, then the instruction count'
    ].join('\n'),
    done: [
      'Running the starter program prints 1296 and 20.',
      'An unknown character such as <code>$</code> gives an error with the right line and column.',
      'Using a name before it is set is reported by the checker, before the VM starts.',
      '<code>print (2 + 3) * 4</code> compiles to PUSH, PUSH, ADD, PUSH, MUL, PRINT (before folding).',
      'After constant folding, the same line is PUSH 20, PRINT, and the instruction count goes down.',
      'A file with three broken lines reports all three errors in one run.'
    ],
    stretch: [
      'Add comparison operators and <code>while</code> loops with JUMP and JUMP_IF_FALSE, then run the 0 + 1 + 2 + 3 loop from the lesson.',
      'Accept full-width digits and operators by normalizing code with NFKC, while error columns still point at the original text.',
      'Add a tiny profiler: count how many times each opcode runs and print the top three.'
    ]
  }
};
