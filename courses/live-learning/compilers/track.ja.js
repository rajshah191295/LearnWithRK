/* Compilers & How Code Runs track: cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'パイプライン',
      rows: [
        ['字句解析器（スキャナ）', '文字 → トークン：種類、テキスト、位置。空白とコメントを捨てる'],
        ['構文解析器', 'トークン → 文法に従う木（AST）'],
        ['検査器／リゾルバ', '木は意味をなすか？名前は定義済みか、型は合うか、各名前の（深さ, スロット）'],
        ['コンパイラ（コード生成器）', '木 → 命令：バイトコードか機械語'],
        ['VM / CPU', '命令を実行する。VM はフェッチ・デコード・実行のループ'],
        ['フロントエンド／バックエンド', 'コードを理解する／動かす']
      ]
    },
    {
      h: '字句解析と構文解析',
      rows: [
        ['最長一致', 'いちばん長い一致を取る：<code>&gt;=</code> も <code>//</code> も 1 トークン'],
        ['キーワード', 'まず NAME に一致させ、キーワードの集合でテキストを調べる'],
        ['再帰下降', '文法規則ごとに関数 1 つ。規則どうしが呼び合う'],
        ['優先順位', '優先順位の低い規則が高い規則を呼ぶ。強く結びつく演算子ほど深くなる'],
        ['左再帰', '<code>expr := expr + term</code> は永遠にループする。<code>term (+ term)*</code> と書く'],
        ['結合性', '<code>8 - 3 - 2</code> = (8 − 3) − 2：ループの中で木を左から右へ組み立てる']
      ]
    },
    {
      h: 'コードを動かす',
      rows: [
        ['木をたどるインタプリタ', '再帰する <code>evaluate(node, env)</code>。子が先。単純だが遅め'],
        ['環境', '名前 → 値。入れ子の関数ではスコープの連鎖'],
        ['バイトコード', '後順のたどり方：オペランド、次に演算子。定数と名前は表に'],
        ['スタック VM', 'PUSH、PUSH、ADD。ループと <code>if</code> はジャンプ'],
        ['レジスタ VM', '<code>ADD r1 r2 r3</code>：命令は少なく、1 つが大きい'],
        ['CPython', 'ソース → AST → バイトコード（<code>dis</code> で見える）→ eval ループ。.pyc がバイトコードをキャッシュ']
      ]
    },
    {
      h: '速くする',
      rows: [
        ['定数畳み込み', '<code>60 * 60 * 24</code> → コンパイル時に <code>86400</code>'],
        ['伝播', '定数だとわかっている変数をその値に置き換える'],
        ['デッドコード除去', '到達しない分岐と誰も読まないストアを消す'],
        ['安全のルール', '観測できる影響がないと証明できるものだけを変える'],
        ['JIT', 'まず解釈実行し、呼び出しを数え、ホットなコードをコンパイル。損益分岐点 = コンパイルのコスト ÷ 1 回あたりの節約時間'],
        ['脱最適化', 'ガードが失敗すると、より安全な段階に戻る。結果は正しいまま']
      ]
    },
    {
      h: '仕事で言語を作る',
      rows: [
        ['DSL', '1 つの仕事のための小さな言語（ルール、フィルタ、数式）。利用者のテキストを決して <code>eval</code> しない'],
        ['ゴールデンテスト', '出力がわかっている固定の入力。ルールやコンパイラを変えるたびに実行'],
        ['コンパイルは一度だけ', 'リクエストのたびではなく、入力が変わったときに構文解析とコンパイル。テキストのハッシュでキャッシュ'],
        ['安全な公開', '新しい版を完全に作ってから参照を 1 つ差し替える。失敗したら古い版を残す'],
        ['診断メッセージ', 'どこで（行:列）、何を期待して何が見つかったか、直し方、安定したコード。回復してすべて報告'],
        ['日本語入力', '引用符の外のコードに NFKC（全角 → ASCII）。キャレットは表示幅で数える']
      ]
    }
  ],
  project: {
    title: 'Calc を作ろう：自前の VM を持つ小さな言語',
    intro: '変数、括弧付きの算術、<code>print</code> を持つ、小さくても完全な言語を作ります。字句解析器、構文解析器、検査器、バイトコードコンパイラ、スタック VM と、このトラックのすべての段階を通ります。標準ライブラリだけで、約 150 行です。',
    steps: [
      '<b>字句解析器。</b><code>lex()</code> を仕上げます：NUMBER、NAME、OP（<code>+ - * / ( ) =</code>）、NEWLINE、END。各トークンの行と列を持ち、それ以外の文字にはわかりやすいエラーを出します。',
      '<b>構文解析器。</b><code>stmt := NAME "=" expr | "print" expr</code>、<code>expr</code>、<code>term</code>、<code>factor</code> の再帰下降の関数を書きます。<code>("bin", "+", left, right)</code> のようなタプルを作ります。',
      '<b>検査器。</b>プログラムを一度たどり、代入より前に使われた名前を、何かが動く前に行番号付きで報告します。',
      '<b>コンパイラ。</b>後順のたどり方で PUSH、LOAD、STORE、ADD、SUB、MUL、DIV（整数除算）、PRINT を出力します。定数と名前は表に入れます。',
      '<b>VM。</b>スタックと pc を使うフェッチ・デコード・実行のループを書きます。実行した命令の数を数えます。',
      '<b>定数を畳み込む。</b><code>PUSH a, PUSH b, op</code> を 1 つの PUSH に変えるパスを加え、前後の命令数を表示します。',
      '<b>診断メッセージ。</b>どのエラーも、キャレットの行付きで <code>calc:3:9: unknown name \'rat\'</code> のような形にし、壊れた行の後も続けて、すべてを報告します。'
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
      'スタータープログラムを実行すると 1296 と 20 が表示される。',
      '<code>$</code> のような未知の文字で、正しい行と列付きのエラーが出る。',
      '設定前に使われた名前を、VM が始まる前に検査器が報告する。',
      '<code>print (2 + 3) * 4</code> が（畳み込み前は）PUSH、PUSH、ADD、PUSH、MUL、PRINT にコンパイルされる。',
      '定数畳み込みの後、同じ行は PUSH 20、PRINT になり、命令数が減る。',
      '壊れた行が 3 つあるファイルで、3 つのエラーすべてが 1 回の実行で報告される。'
    ],
    stretch: [
      '比較演算子と、JUMP と JUMP_IF_FALSE を使う <code>while</code> ループを加え、レッスンの 0 + 1 + 2 + 3 のループを動かす。',
      'NFKC でコードを正規化して全角の数字や演算子を受け付けつつ、エラーの列は元のテキストを指したままにする。',
      '小さなプロファイラを加える：各オペコードが何回実行されたかを数え、上位 3 つを表示する。'
    ]
  }
};
