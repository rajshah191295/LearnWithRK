/* AI Coding Assistants track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'coding-agent-loop': {
    quiz: [
      { q: 'コーディングエージェントは、何かを編集する前に<b>最初に</b>何をしますか？',
        o: ['テストスイート全体を 2 回実行する', 'タスクに関係するファイルを読む', 'ファイルを一から書き直す', 'コードレビューを依頼する'], a: 1,
        why: 'コンテキストが必要だからです。変更するコードと、それを確認するテストです。関連するファイルだけを読めば、コンテキストを小さく保てます。' },
      { q: 'ラウンド 1 で、ちょうど 100 の注文に対してテストが <code>expected 90.0, got 100</code> を示しました。ループで次に何が起こりますか？',
        o: ['4 件中 3 件のテストが通ったので、エージェントは成功を報告する', 'エージェントは失敗したテストを削除する', 'エラーがコンテキストに入り、エージェントが小さな修正を書く', 'ループが空のコンテキストからやり直す'], a: 2,
        why: 'エラーメッセージは正確なフィードバックです。エージェントはそれを読み、<code>&gt;</code> を <code>&gt;=</code> にすべきだと気づいて、再び編集します。' },
      { q: 'タスクが<b>完了</b>したと判断するのは誰ですか？',
        o: ['通過したチェック（テスト、ビルド、型）', '自信を持ったときのモデル', '変更した行数', '常に最初のラウンド'], a: 0,
        why: 'モデルは自信満々に間違えることがあります。外部のチェックこそが証拠であり、それが通ったときにループは終わります。' },
      { q: 'ループに <code>max_rounds</code> の上限を設けるのはなぜですか？',
        o: ['簡単なタスクで速く動くように', 'モデルは 4 回しか編集できないから', 'テストは 4 回実行すると動かなくなるから', '解けないタスクが、ループし続けてコストを増やす代わりに、停止して人に戻るように'], a: 3,
        why: 'エージェントの手に負えないタスクや、判断が必要なタスクもあります。上限があればコストが抑えられ、エラーがあなたに戻されます。' }
    ],
    tryit: {
      task: 'ループをシミュレーションしましょう。<code>agent_loop(attempts, max_rounds=4)</code> を書きます。<code>attempts</code> は候補関数（モデルが各ラウンドで書くもの）のリストです。各ラウンドで次の候補にテストを実行し、すべてのテストが通れば <code>("done", round)</code> を、通らなければ最後に <code>("stuck", max_rounds)</code> を返します。テスト：<code>total(60) == 60</code>、<code>total(150) == 135</code>、<code>total(100) == 90</code>。最初の候補に <code>&gt; 100</code>、2 番目に <code>&gt;= 100</code> を使うと、結果は <code>("done", 2)</code> になるはずです。',
      hint: 'テストは <code>(input, expected)</code> のペアのリストにしておきます。<code>all(fn(x) == want for x, want in TESTS)</code> が真ならそのラウンドは合格です。float の思わぬ誤差を避けるには <code>round(t * 0.9, 2)</code> を使います。',
      solution: [
        'TESTS = [(60, 60), (150, 135), (100, 90)]',
        '',
        'def try1(t):',
        '    return round(t * 0.9, 2) if t > 100 else t     # bug: > instead of >=',
        '',
        'def try2(t):',
        '    return round(t * 0.9, 2) if t >= 100 else t',
        '',
        'def agent_loop(attempts, max_rounds=4):',
        '    for n in range(min(max_rounds, len(attempts))):',
        '        fn = attempts[n]                              # "edit"',
        '        failed = [x for x, want in TESTS if fn(x) != want]   # "run tests"',
        '        if not failed:',
        '            return ("done", n + 1)',
        '        print("round", n + 1, "failed for", failed)   # "read errors"',
        '    return ("stuck", max_rounds)',
        '',
        'print(agent_loop([try1, try2]))   # round 1 failed for [100] -> (\'done\', 2)',
        'print(agent_loop([try1] * 6))     # (\'stuck\', 4)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'project-instructions': {
    quiz: [
      { q: 'エージェントが、あなたの <code>make test</code> ではなく <code>pytest</code> を実行し続けます。最適な対処はどれですか？',
        o: ['チャットのたびに「make test を使って」と繰り返す', 'プロジェクト指示ファイルに 1 行追加する', 'Makefile の名前を変える', 'より大きなモデルを使う'], a: 1,
        why: 'このファイルは毎回のセッションで読み込まれるので、ルールを一度書けば、エージェントは毎回それに従います。' },
      { q: '<code>payments/refund.py</code> で作業しています。ルールファイルはルートと <code>payments/</code> にあります。どれが読み込まれますか？',
        o: ['ルートのファイルだけ', 'payments のファイルだけ', 'どちらでもない：エージェントに伝える必要がある', '両方：まずルートのファイル、次にコードに近い payments のファイル'], a: 3,
        why: '階層化されたファイルにより、チームは全体のルールを共有しつつ、フォルダーごとに独自のローカルなルールを追加できます。' },
      { q: '誰かが 5,000 トークンの wiki をルールファイルに貼り付けました。主な問題は何ですか？',
        o: ['すべてのリクエストでコストがかかり、必要なコードファイルをコンテキストの予算から押し出す', 'エージェントが読むのを拒否する', 'Markdown はそれほど多くのテキストを保持できない', 'テストが遅くなる'], a: 0,
        why: '予算が 8,000 トークンなら、5,000 トークンのルールファイルでは、エージェントが読むべきコードのための余地がほとんど残りません。' },
      { q: 'プロジェクト指示ファイルに<b>決して</b>入れてはいけないものはどれですか？',
        o: ['テストを実行するコマンド', '編集してはいけないフォルダー', '決済サービスの API キー', '「金額は Decimal、float は使わない」というルール'], a: 2,
        why: 'このファイルは git に置かれ、すべてのプロンプトにコピーされます。シークレットはシークレットストアに置き、モデルが見るテキストには決して入れません。' }
    ],
    tryit: {
      task: '<code>load_rules(path, rules)</code> を書きます。<code>rules</code> はフォルダーのパスをルールのテキストに対応付けます（<code>""</code> はリポジトリのルート）。ルートと、ファイルのすべての親フォルダーのルールテキストを、ルートから順に返します。次に、すべてが収まるかどうかを返す <code>fits(rules_tokens, files_tokens, budget=8000, system=600, task=50)</code> を書きます。確認：<code>load_rules("payments/refund.py", ...)</code> は 2 つのルールテキストを返し、<code>fits(450, 3200)</code> は True、<code>fits(5150, 3200)</code> は False です。',
      hint: 'フォルダーのリストを 1 段ずつ作ります。<code>""</code>、次に <code>"payments"</code>、さらに深いパスなら <code>"payments/stripe"</code> です。パスを <code>"/"</code> で分割し、<code>[:-1]</code> でファイル名を除きます。',
      solution: [
        'def load_rules(path, rules):',
        '    folders, cur = [""], ""',
        '    for part in path.split("/")[:-1]:',
        '        cur = f"{cur}/{part}" if cur else part',
        '        folders.append(cur)',
        '    return [rules[f] for f in folders if f in rules]',
        '',
        'def fits(rules_tokens, files_tokens, budget=8000, system=600, task=50):',
        '    return system + rules_tokens + files_tokens + task <= budget',
        '',
        'RULES = {"": "- Run tests with: make test",',
        '         "payments": "- Tests use FakeGateway"}',
        'print(load_rules("payments/refund.py", RULES))   # both, root first',
        'print(load_rules("cart.py", RULES))              # root only',
        'print(fits(450, 3200), fits(5150, 3200))         # True False'
      ].join('\n'),
      lang: 'python'
    }
  },

  'refactoring-with-ai': {
    quiz: [
      { q: 'リファクタリングの間、何を同じに保つ必要がありますか？',
        o: ['振る舞い：同じ入力に対して同じ出力', '関数の数', '変数名', 'ファイルの長さ'], a: 0,
        why: 'リファクタリングは構造（名前、関数、ファイル）を変えますが、コードの動作は決して変えません。' },
      { q: 'レガシーコードを変更する前に「ゴールデン」出力を記録するのはなぜですか？',
        o: ['コードを速く動かすため', 'AI が新しいコードにそれをコピーできるように', '振る舞いが変われば、比較の失敗として表に出るように', 'Python ではゴールデンファイルが必須だから'], a: 2,
        why: 'これらの特性テストは、変わったケースも含めて今の振る舞いを固定するので、結果を変えるステップはすぐに捕まります。' },
      { q: 'AI による書き直しは 140 行の diff で、6 件中 2 件のゴールデンケースが失敗します。次の一手として最適なのはどれですか？',
        o: ['140 行すべてからバグを探す', '新しいコードに合わせてゴールデンの値を更新する', 'マージして後で直す', '捨てて小さな手順でやり直し、各手順をゴールデンケースで確認する'], a: 3,
        why: '小さな手順なら、失敗が数行を指し示します。ゴールデンの値を変えると、本当の振る舞いの変化を隠してしまいます。' },
      { q: '小さなステップでゴールデンケースが 1 件失敗しました。そのステップをどうしますか？',
        o: ['リバートし、より厳しい指示でもう一度頼む', '小さいので、そのままコミットする', '失敗したケースを削除する', '通るまでテストを何度も実行する'], a: 0,
        why: '赤ならリバートすることで、すべてのコミットが緑のまま保たれます。そのうえで、同じステップを「コードを移動するだけで、ほかは何も変えないで」ともう一度頼みます。' }
    ],
    tryit: {
      task: '2 つの関数の結果が食い違う入力のリストを返す <code>check_step(old_fn, new_fn, inputs)</code> を書きます。それを <code>price(subtotal)</code> 関数（50 未満は送料 5、100 以上は 10% 引き）と、<code>&gt;=</code> を <code>&gt;</code> に変えてしまった「リファクタリング後」の版に使います。入力が <code>[20, 45, 99, 100, 150, 0]</code> なら <code>[100]</code> を報告するはずです。',
      hint: '両方の結果を小数点以下 2 桁に丸めてから <code>!=</code> で比較します。出力ではなく入力を返せば、どのケースを見ればよいかがわかります。',
      solution: [
        'def price(sub):',
        '    ship = 5 if sub < 50 else 0',
        '    disc = sub * 0.1 if sub >= 100 else 0',
        '    return round(sub + ship - disc, 2)',
        '',
        'def price_refactored(sub):            # the AI "tidied" >= into >',
        '    def shipping(s): return 5 if s < 50 else 0',
        '    def discount(s): return s * 0.1 if s > 100 else 0',
        '    return round(sub + shipping(sub) - discount(sub), 2)',
        '',
        'def check_step(old_fn, new_fn, inputs):',
        '    return [x for x in inputs if old_fn(x) != new_fn(x)]',
        '',
        'print(check_step(price, price_refactored, [20, 45, 99, 100, 150, 0]))  # [100]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'debugging-with-ai': {
    quiz: [
      { q: '「合計がときどき間違っている」のようなあいまいなバグ報告に対して、最初の一手として最適なのはどれですか？',
        o: ['AI にチェックアウトのバグを直させる', 'それを再現する、失敗する小さなテストを書く', 'チェックアウトのモジュールを書き直す', '直近 10 件のコミットをロールバックする'], a: 1,
        why: '再現テストは、あいまいな報告を、あなたにとっても AI にとっても正確で繰り返し確認できる目標に変えます。' },
      { q: 'AI に最も役立つエビデンスを与えるプロンプトはどれですか？',
        o: ['「チェックアウトが壊れています。直してください。」', '「コードをもっと良くして。」', '失敗したテストの出力、対応するログ行、関連するコード', 'ファイル名だけ'], a: 2,
        why: '具体的な出力とログがあれば、モデルは推測ではなく、原因について推論できます。' },
      { q: 'c0 は正常、c8 は不良なので、c1–c7 が容疑です。この場合、bisect に必要なテスト実行は何回ですか？',
        o: ['3', '7', '8', '1'], a: 0,
        why: '実行のたびに容疑が半分になります：c4 をテスト（正常）、c6（不良）、c5（不良）→ c5 が最初の不良コミットです。' },
      { q: '修正が通った後、再現テストはどうすべきですか？',
        o: ['バグは直ったので削除する', 'スキップ扱いにする', 'コメントに移す', '回帰テストとしてスイートに残す'], a: 3,
        why: '後の変更でバグが戻っても、顧客が見つける前に、テストがすぐに失敗します。' }
    ],
    tryit: {
      task: '<code>0 … n-1</code> と番号の付いたコミットに対する <code>bisect(n, is_bad)</code> を書きます。コミット 0 は正常、コミット <code>n-1</code> は不良とわかっています。<code>is_bad</code> の呼び出し回数を数え、<code>(first_bad, runs)</code> を返します。<code>n = 9</code> でコミット 5 にバグが入った場合で試すと、<code>(5, 3)</code> を返すはずです。次に <code>n = 1025</code>、バグが 700 の場合を試し、実行回数がいかに少ないかを確かめましょう。',
      hint: '<code>lo</code>（正常）と <code>hi</code>（不良）を保持します。<code>hi - lo &gt; 1</code> の間、<code>mid = (lo + hi) // 2</code> をテストし、<code>hi</code> か <code>lo</code> をそこへ移します。',
      solution: [
        'def bisect(n, is_bad):',
        '    lo, hi, runs = 0, n - 1, 0          # lo good, hi bad',
        '    while hi - lo > 1:',
        '        mid = (lo + hi) // 2',
        '        runs += 1',
        '        if is_bad(mid):',
        '            hi = mid',
        '        else:',
        '            lo = mid',
        '    return hi, runs',
        '',
        'print(bisect(9, lambda c: c >= 5))       # (5, 3)',
        'print(bisect(1025, lambda c: c >= 700))  # (700, 10)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
