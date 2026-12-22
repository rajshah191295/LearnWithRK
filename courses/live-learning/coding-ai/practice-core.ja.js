/* AI Coding Assistants track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'how-coding-ai-works': {
    quiz: [
      { q: 'コーディングアシスタントの中のモデルに、実際に見えているのは何ですか？', o: ['常にリポジトリ全体', 'コンテキストウィンドウの中身だけ：ルール、あなたの依頼、そこに追加されたファイルとツールの結果', 'コンピュータ上のすべて', 'エディタで開いているファイルだけで、他は何も見えない'], a: 1,
        why: 'モデルがプロジェクトを裏で見ることはできません。ファイルがモデルに届くのは、ツールがコンテキストに読み込んだときだけです。' },
      { q: 'レッスンでは、ウィンドウの容量は 4,000 トークンで、2,500 が使用済みです。db.py（2,600 トークン）がスキップされるのはなぜですか？', o: ['db.py が Python ファイルではないから', '検索ツールが見つけられなかったから', '2,500 + 2,600 = 5,100 で、4,000 を超えるから', 'モデルがデータベースの読み込みを拒否したから'], a: 2,
        why: '追加するとウィンドウからあふれるので、<code>add()</code> は「window full」を返し、ファイルは読み込まれません。' },
      { q: 'アシスタントが pricing.py を変更し、一度も読んでいない ui.py を壊しました。最も考えられる理由はどれですか？', o: ['モデルが手を抜いた', 'ui.py が一度もコンテキストに入っておらず、pricing.py に依存していることをモデルが知らなかった', 'ui.py が短すぎる', 'ツールは .py で終わるファイルを読めない'], a: 1,
        why: '読まれていないファイルは見えません。呼び出し元や関連するテストをアシスタントに示すか、検索ツールで見つけさせましょう。' },
      { q: '検索ツールやファイル読み込みツールを実行するのは誰ですか？', o: ['モデルが自分の内部で実行する', 'チームメイト', 'アシスタントのプログラム：モデルが呼び出しを要求し、プログラムがそれを実行して結果をコンテキストに追加する', '誰も実行しない。結果はでっち上げ'], a: 2,
        why: '他のエージェントと同じです。モデルがツール呼び出しを要求し、周囲のプログラムがそれを実行して出力を返します。' }
    ],
    tryit: {
      task: '<code>add()</code> を変更し、入りきらないファイルをスキップする代わりに、残りの容量に合わせて<b>切り詰める</b>ようにしてください（名前に「(cut)」を付けます）。レッスンと同じ呼び出しで、db.py は何トークン入り、最後にウィンドウはどれだけ埋まりますか？',
      hint: '残りの容量 = WINDOW − used。ファイルがそれより大きければ、<code>(name + " (cut)", space_left)</code> を追加します。最後にトークンを合計します。',
      solution: [
        'FILES = {"cart.py": 900, "pricing.py": 700,',
        '         "tests/test_pricing.py": 500, "README.md": 1200,',
        '         "db.py": 2600, "ui.py": 3100}',
        'WINDOW = 4000',
        'context = []',
        '',
        'def add(name, tokens):',
        '    used = sum(t for _, t in context)',
        '    left = WINDOW - used',
        '    if tokens > left:',
        '        context.append((name + " (cut)", left))',
        '        return f"trimmed {name} to {left}"',
        '    context.append((name, tokens))',
        '',
        'add("system rules", 300)',
        'add("task", 100)',
        'for f in ["pricing.py", "tests/test_pricing.py", "cart.py"]:',
        '    add(f, FILES[f])',
        'print(add("db.py", FILES["db.py"]))       # trimmed db.py to 1500',
        'print(sum(t for _, t in context), "/", WINDOW)   # 4000 / 4000',
        '# Note: a cut file can hide the part you needed. Reading the',
        '# right section (one function) is usually better than trimming.'
      ].join('\n'),
      lang: 'python'
    }
  },

  'prompting-for-code': {
    quiz: [
      { q: 'レッスンの仕様プロンプトを構成する 3 つの要素はどれですか？', o: ['あいさつ、依頼、お礼', '目的、例、制約', '言語、フレームワーク、エディタ', 'タイトル、作成者、日付'], a: 1,
        why: '目的は何のためかを伝え、例は難しいケースを確定させ、制約は限界を決めます。' },
      { q: '「write slugify」から生まれたコードは、4 つのテストのうちいくつに合格しましたか？', o: ['0', '1', '3', '4'], a: 1,
        why: 'うまくいったのは "Hello World" だけです。余分な空白、記号、長いタイトルは、どれも単純な推測を破りました。' },
      { q: '4 つ目のテスト（長いタイトル）は例に入っていませんでした。それでも 2 つ目のコードが合格したのはなぜですか？', o: ['運が良かった', 'モデルがテストファイルを見た', '「最大 20 文字、末尾に「-」なし」という制約がカバーしていた', 'Python が長いタイトルを必ず切り詰める'], a: 2,
        why: '制約は、例が示さないケースをカバーします。だからこそ、両方を書く価値があります。' },
      { q: 'AI のコードが間違っています。通常、次に取るべき最善の手はどれですか？', o: ['同じプロンプトをもう一度送る', '足りなかった点や曖昧だった点（ケース、ルール、コンテキスト）を見つけて追加する', 'あいさつを長くする', '「もっと頑張って」と頼む'], a: 1,
        why: '同じプロンプトで再試行しても、同じ推測が返ってきます。推測を生んだ穴をふさぎましょう。' }
    ],
    tryit: {
      task: '<code>"$1,299.50"</code> のような文字列を数値に変換する <code>parse_price(text) -> float</code> の仕様プロンプト（目的、例、制約）を書いてください。次に、それを満たす関数を書き、自分の例で確認してください。',
      hint: 'まず難しいケースを考えます：桁区切りのカンマ、セントなし、余分な空白、無効なテキスト。それぞれを例に入れます。不正な入力のときにどうするかは制約で決めます。',
      solution: [
        'SPEC = """Write parse_price(text) -> float for shop price labels.',
        'Examples:',
        '  "$1,299.50"  -> 1299.5',
        '  " $5 "       -> 5.0',
        '  "$0.99"      -> 0.99',
        '  "free"       -> ValueError',
        'Constraints: standard library only; only "$" prices;',
        '  raise ValueError on anything else."""',
        '',
        'def parse_price(text):',
        '    t = text.strip()',
        '    if not t.startswith("$"):',
        '        raise ValueError(f"not a price: {text!r}")',
        '    return float(t[1:].replace(",", ""))',
        '',
        'EXAMPLES = [("$1,299.50", 1299.5), (" $5 ", 5.0), ("$0.99", 0.99)]',
        'for text, want in EXAMPLES:',
        '    assert parse_price(text) == want, text',
        'try:',
        '    parse_price("free")',
        'except ValueError:',
        '    print("all examples pass")'
      ].join('\n'),
      lang: 'python'
    }
  },

  'verify-ai-code': {
    quiz: [
      { q: '<code>statistics.average(vals)</code> の何が問題でしたか？', o: ['遅い', 'その関数は存在しない。存在しない API で、本物は statistics.mean', '丸め方が間違っている', 'numpy からのインポートが必要'], a: 1,
        why: 'モデルは、もっともらしく聞こえる名前を書くことがあります。<code>hasattr(statistics, "average")</code> は False です。' },
      { q: 'エッジケースのバグを明らかにした入力はどれですか？', o: ['[12.5, 20, 7.5]', '[9.99]', '[] — 注文なし', '1,000 件の注文のリスト'], a: 2,
        why: '空のリストの平均は StatisticsError になります。修正は、0.0 を返すガードでした。' },
      { q: 'レッスンと同じように丸めると、(12.5 + 20 + 7.5) / 3 はいくつになりますか？', o: ['13.3', '13.33', '13.34', '40.0'], a: 1,
        why: '40 / 3 = 13.333…、小数第 2 位までに丸めると 13.33 です。' },
      { q: 'AI が書いたコードに最も適したレビューの習慣はどれですか？', o: ['コンパイルが通ればマージする', 'AI が書いたコメントを信じる', 'すべての行を読み、見慣れない API が存在するか確かめ、実行し、エッジケースを試す', '100 行を超えるコードだけレビューする'], a: 2,
        why: '正しく見えるコードでも、存在しない API を呼んだり、エッジケースを見落としたりします。マージしたものの責任はあなたにあります。' }
    ],
    tryit: {
      task: 'アシスタントがこれを書きました：<code>def first_word(s): return s.split()[0].capitalise()</code>。存在しない API とエッジケースを見つけて両方を直し、通常の入力、余分な空白、空文字列に対する assert を追加してください。',
      hint: '<code>hasattr(str, "capitalise")</code> でメソッドを確認します。<code>"".split()</code> は何を返し、その <code>[0]</code> を取ると何が起きるでしょうか？',
      solution: [
        'print(hasattr(str, "capitalise"))   # False: made-up (British spelling)',
        'print(hasattr(str, "capitalize"))   # True: the real method',
        '',
        'def first_word(s):',
        '    words = s.split()',
        '    if not words:                  # edge case: "" or "   "',
        '        return ""',
        '    return words[0].capitalize()',
        '',
        'assert first_word("hello world") == "Hello"',
        'assert first_word("   spaced   out ") == "Spaced"',
        'assert first_word("") == ""',
        'assert first_word("   ") == ""',
        'print("all checks pass")'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tests-first': {
    quiz: [
      { q: 'AI とのテストファーストでは、誰がいつテストを書きますか？', o: ['AI が、コードの後で', 'あなたが、コードを頼む前に', '誰も書かない。テストは任意', 'AI が、コードと同時に'], a: 1,
        why: 'あなたのテストが仕様であり審判です。AI が両方を書くと、両方に同じ間違いが入りえます。' },
      { q: '試行 1 では <code>total &gt; 50</code> を使いました。失敗したテストはどれですか？', o: ['fee(20, "JP") == 5', 'fee(50, "JP") == 0', 'fee(20, "US") == 15', 'fee(80, "US") == 0'], a: 1,
        why: 'ちょうど 50 のとき &gt; は False なので、5 を返しました。ルールでは ≥ が必要です。典型的な境界のバグです。' },
      { q: 'AI が、失敗するテストの期待値を変えて「修正」しました。どうすべきですか？', o: ['受け入れる。テストはグリーンだから', '却下する：テストを変えるのは要件が変わったときだけで、それは人が判断すること', 'テストを削除する', 'AI にもっとテストを変えるよう頼む'], a: 1,
        why: 'テストを編集して合格させても、何の証明にもなりません。テストランナーのロックがこれを検出します。' },
      { q: '実行が失敗した後、AI に返すものとして最適なのはどれですか？', o: ['「壊れています」', '正確な失敗ケース：入力、期待値、実際の値（とエラー）', 'リポジトリ全体', '何も返さず、再試行するだけ'], a: 1,
        why: '失敗したテストは正確なバグレポートです：「fee(50, "JP"): want 0, got 5」。' }
    ],
    tryit: {
      task: '<code>grade(score)</code> のテストを先に書いてください：90 以上は "A"、75–89 は "B"、75 未満は "C"、0–100 の範囲外は ValueError を送出します。境界値も含めてください。次に、すべてのテストが通るように <code>grade</code> を書いてください。',
      hint: 'ほとんどのバグは境界値で見つかります：100、90、89、75、74、0、さらに -1 と 101 をテストします。(score, want) のペアのリストとして書きましょう。',
      solution: [
        'TESTS = [(100, "A"), (90, "A"), (89, "B"), (75, "B"),',
        '         (74, "C"), (0, "C")]',
        'BAD = [-1, 101]',
        '',
        'def grade(score):          # written after the tests',
        '    if not 0 <= score <= 100:',
        '        raise ValueError(score)',
        '    if score >= 90: return "A"',
        '    if score >= 75: return "B"',
        '    return "C"',
        '',
        'for score, want in TESTS:',
        '    assert grade(score) == want, (score, grade(score))',
        'for score in BAD:',
        '    try:',
        '        grade(score)',
        '        raise AssertionError(f"{score} should fail")',
        '    except ValueError:',
        '        pass',
        'print(f"{len(TESTS) + len(BAD)}/{len(TESTS) + len(BAD)} pass")   # 8/8 pass'
      ].join('\n'),
      lang: 'python'
    }
  }
});
