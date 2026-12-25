/* Compilers & How Code Runs track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'source-to-run': {
    quiz: [
      { q: '<code>x = 2 + 3 * 4</code> を NAME、OP、NUMBER… のような列に変えるのはどの段階ですか？',
        o: ['構文解析器', '字句解析器', '仮想マシン', '検査器'], a: 1,
        why: '字句解析器（スキャナ、トークナイザとも呼びます）が文字をトークンにまとめます。その次に構文解析器が、トークンから木を作ります。' },
      { q: 'レッスンでは、<code>x = 2 + 3 * 4</code> のバイトコードが <code>ADD</code> より先に <code>MUL</code> を実行します。なぜですか？',
        o: ['MUL 命令は常に速い', 'VM が命令を種類で並べ替える', '木の中で <code>*</code> は <code>+</code> の下にあり、子は親より先に計算される', '字句解析器が <code>*</code> を先に読んだ'], a: 2,
        why: 'コンパイラは木を子から先にたどります。<code>*</code> は <code>+</code> の子なので、その命令が先に来て、ADD が動くときには結果（12）がそろっています。' },
      { q: 'CPython について正しいのはどれですか？',
        o: ['ソースをバイトコードにコンパイルし、それを VM が実行する', 'ソースのテキストを 1 文字ずつ直接実行する', '常に事前に機械語へコンパイルする', '短いスクリプトでは構文解析を省く'], a: 0,
        why: 'CPython は AST へ構文解析し、それをバイトコードにコンパイルし、VM のループでバイトコードを実行します。バイトコードは <code>dis</code> モジュールで見られます。' },
      { q: '同僚が「検査器が、プログラムを動かす前に未定義の名前を見つけた」と言います。パイプラインのどちらの半分が見つけましたか？',
        o: ['バックエンド', 'VM', 'CPU', 'フロントエンド'], a: 3,
        why: '字句解析器、構文解析器、検査器がフロントエンドです。そこで問題を捕まえれば、実行時まで届きません。' }
    ],
    tryit: {
      task: '<b>段階を自分の目で見よう。</b>Python で <code>total = price * qty - 60</code> の木とバイトコードを表示しましょう。掛け算をしているのはどの命令ですか？',
      hint: '<code>ast.parse</code> と <code>ast.dump(..., indent=2)</code> を使い、次に <code>dis.dis(compile(src, "&lt;demo&gt;", "exec"))</code> を使います。',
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
      { q: '<code>area = width * 25 // 2</code> から、レッスンの字句解析器はトークンをいくつ作りますか（END は数えない）？',
        o: ['7', '8', '9', '22'], a: 0,
        why: 'area、=、width、*、25、//、2 の 7 トークンです。空白は飛ばされ、<code>25</code> は 1 つの NUMBER、<code>//</code> は 1 つの OP です。' },
      { q: 'OP の規則が <code>/</code> より先に <code>//</code> を並べているのはなぜ？',
        o: ['正規表現を短くするため', 'Python では <code>/</code> が使えないから', '長い演算子が先に試されて勝つように（最長一致）', 'コメントを飛ばすため'], a: 2,
        why: '正規表現の選択肢は左から順に試されます。<code>/</code> が先にあると、<code>//</code> は常に 2 つの <code>/</code> トークンとして解析されます。' },
      { q: 'その行で、トークン <code>25</code> の列はいくつですか？',
        o: ['13', '14', '16', '15'], a: 3,
        why: '0 から数えます：area（0–3）、空白、=（5）、空白、width（7–11）、空白、*（13）、空白、そして 25 は 15 から始まります。' },
      { q: '<code>iffy</code> がキーワード <code>if</code> と <code>fy</code> に読まれないようにする設計はどれですか？',
        o: ['まず NAME 全体に一致させ、そのテキストがキーワードかどうかを調べる', 'キーワードの規則を NAME より前に置く', '言語からキーワードをなくす', '右から左へ字句解析する'], a: 0,
        why: '最長一致で <code>iffy</code> を 1 つの NAME として取り、キーワードの集合でテキストを調べます。キーワードになるのは、ちょうど <code>if</code> のときだけです。' }
    ],
    tryit: {
      task: '<b>字句解析器を拡張しよう。</b>比較演算子 <code>&gt;=</code>、<code>&lt;=</code>、<code>==</code>、<code>&gt;</code>、<code>&lt;</code> を OP の規則に加え、<code>if</code> と <code>while</code> をキーワードにします。<code>if count &gt;= 10</code> で試しましょう。',
      hint: '2 文字の演算子を 1 文字の演算子より前に置きます。NAME に一致したら <code>KEYWORDS</code> の集合を調べ、種類を変えます。',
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
      { q: '<code>2 + 3 * 4</code> の構文木で、根になるのはどのノードですか？',
        o: ['<code>*</code>', '<code>+</code>', '<code>2</code>', '<code>4</code>'], a: 1,
        why: '優先順位がいちばん低い演算子が上に来ます。<code>*</code> は強く結びつくので深い位置、つまり <code>+</code> の右の子になります。' },
      { q: 'レッスンの構文解析器で、<code>(2 + 3) * 4</code> はいくつになりますか？',
        o: ['14', '24', '20', '9'], a: 2,
        why: '括弧があると factor がもう一度 expr を呼ぶので、<code>2 + 3 = 5</code> が <code>*</code> の左の子になります：5 × 4 = 20。' },
      { q: '再帰下降のために <code>expr := expr "+" term</code> を書き換えなければならないのはなぜ？',
        o: ['遅すぎるから', '2 + 3 の答えが変わるから', 'Python には再帰がないから', '<code>parse_expr</code> がトークンを読まずに、まず自分自身を永遠に呼んでしまうから'], a: 3,
        why: 'これが左再帰です。ループである <code>term ("+" term)*</code> に書き換えます。これで左から右へのまとまりも得られます。' },
      { q: '<code>parse_expr</code> のループでは、<code>8 - 3 - 2</code> はどうまとまりますか？',
        o: ['(8 − 3) − 2 = 3', '8 − (3 − 2) = 7', '構文エラーになる', '(8 − 2) − 3 = 3'], a: 0,
        why: 'ループが 1 周するたびに、それまでの木を左の子として包みます。まず (8 − 3)、次に ((8 − 3) − 2)。これが左結合で、数学で期待される形です。' }
    ],
    tryit: {
      task: '<b>単項マイナスを加えよう。</b><code>-3 * 2</code> と <code>-(1 + 2)</code> が動くように <code>parse_factor</code> を変えます。<code>("neg", node)</code> のタプルを返しましょう。',
      hint: 'トークンが <code>-</code> なら、もう 1 つ factor を解析して包みます。factor の中でするので、<code>-3 * 2</code> は (−3) × 2 という意味になります。',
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
