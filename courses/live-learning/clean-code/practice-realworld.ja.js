/* Clean Code & Refactoring track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Numbers match the lessons (Hoshi Bento, its data and the incident are fictional). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'legacy-module': {
    quiz: [
      { q: 'billing.py の整理で、最初のコミットは何でしたか？', o: ['変数の名前を変える', '記録した 18 件の注文を特性テストとして固定する', 'グローバル変数を取り除く', 'run() を一から書き直す'], a: 1,
        why: 'テストがなければ、その後のどの一歩も当て推量です。まず実際の注文を固定することで、各ステップを確かめられるようになります。' },
      { q: '「関数の抽出」の後、最も長い関数は何行でしたか？', o: ['212 行', '24 行', '204 行', '58 行'], a: 3,
        why: '明細、割引、税、送料を抽出して 204 行から 58 行に。後で I/O を分けて 24 行になりました。' },
      { q: 'グローバル変数を取り除くと、なぜテストが簡単になったのですか？', o: ['ケースの間で隠れた状態をリセットする必要がなくなった', 'グローバル変数は遅い', 'Python 3 はグローバル変数を禁止している', 'ファイルの数が減った'], a: 0,
        why: '設定を引数で渡せば、各呼び出しは引数だけに依存するので、ケースどうしが漏れ合いません。' },
      { q: 'この整理でのミラの目標は何でしたか？', o: ['テストカバレッジ 100% にする', '請求処理を新しい言語で書き直す', '特急プランの前に、請求処理を安全に変更できるようにする', 'コメントをすべて消す'], a: 2,
        why: '具体的な目標があればリファクタリングは焦点が定まり、説明もしやすくなります。特急プランはその後 1 日で済みました。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> このレガシー関数はグローバル変数を使っています。¥1,000 と ¥2,500 の注文で振る舞いを固定し、税率をデフォルト付きの引数で受け取るようにリファクタリングしてください。<br><code>RATE = 0.08<br>def tax(x): return int(x * RATE)</code>',
      hint: 'まず出力（80 と 200）を記録し、既存の呼び出し側が動き続けるようにシグネチャを変えます。',
      solution: 'TAX_RATE_TAKEOUT = 0.08\n\ndef tax(amount_yen, rate=TAX_RATE_TAKEOUT):\n    return int(amount_yen * rate)\n\nPINNED = [(1000, 80), (2500, 200)]  # recorded before the change\nfor amount, expected in PINNED:\n    assert tax(amount) == expected\nprint("still green")',
      lang: 'python'
    }
  },
  'refactor-incident': {
    quiz: [
      { q: 'PR #212 は何を変えましたか？', o: ['税率を 8% から 10% に', '税の関数の <code>int()</code> を <code>round()</code> に', '送料', '請求書のレイアウト'], a: 1,
        why: '切り捨てが四捨五入（最近接への丸め）になったので、端数が .5 以上の税はすべて ¥1 上がりました。' },
      { q: '¥2,310 の請求書では、古いコードと新しいコードの税はそれぞれいくらですか？', o: ['¥184 と ¥184', '¥185 と ¥184', '¥184 と ¥185', '¥185 と ¥185'], a: 2,
        why: '2,310 × 0.08 = 184.8：<code>int()</code> は 184、<code>round()</code> は 185 になります。' },
      { q: '固定した 18 ケースが、なぜそれを見つけられなかったのですか？', o: ['どれも税の端数が .5 未満で、両方のバージョンが一致していた', '実行されなかった', '削除されていた', '別の税率を使っていた'], a: 0,
        why: 'テストは実際の注文を対象にしていましたが、2 つのルールが食い違う境目は含んでいませんでした。境界値のテストとシャドー実行があれば見つかっていたはずです。' },
      { q: 'Python 3 で <code>round(2.5)</code> はいくつですか？', o: ['3', '2.5', 'エラー', '2'], a: 3,
        why: 'Python はちょうど半分を偶数に丸めます（銀行家の丸め）。お金には、丸め方を明示した <code>Decimal</code> を使います。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> シャドー比較を書いてください：¥1 から ¥5,000 までのすべての金額で <code>int(a * 0.08)</code> と <code>round(a * 0.08)</code> を比べ、違うものがいくつあるかを出力します。',
      hint: '<code>range(1, 5001)</code> をループし、食い違いを数えます。本当のリファクタリングなら 0 になるはずです。',
      solution: 'def old_tax(a):\n    return int(a * 0.08)\n\ndef new_tax(a):\n    return round(a * 0.08)\n\ndiffs = [a for a in range(1, 5001) if old_tax(a) != new_tax(a)]\nprint(len(diffs), "of 5000 amounts differ")\nprint(diffs[:3])  # the first ones, e.g. 7 (0.56 -> 0 vs 1)',
      lang: 'python'
    }
  },
  'code-review': {
    quiz: [
      { q: 'チームのデータでは、1,400 行の PR は 100 行あたり何分レビューされましたか？', o: ['約 1.1 分', '12.5', '4.0', '15'], a: 0,
        why: '15 分 ÷ 1,400 行 × 100 ≈ 1.1。大きな PR は流し読みされるので、PR は小さく保ちます。' },
      { q: '良いエチケットに沿ったコメントはどれですか？', o: ['「これは間違っています。」', '「なぜこんな書き方をするのですか？」', '「[blocking] fee_yen() は ‘eco’ のとき None を返します。プランごとにテストを追加できますか？」', '「dict を使って。」'], a: 2,
        why: 'コードについて述べ、理由を示し、命令ではなく質問し、深刻度のラベルを付けています。' },
      { q: '<code>[nit]</code> ラベルは作成者に何を伝えますか？', o: ['マージ前に必ず直す必要がある', 'レビュアーに自信がない', 'PR は却下された', '小さなことで、対応は任意'], a: 3,
        why: '深刻度ラベルは優先度をはっきりさせます。blocking は必ず変更、suggestion は話し合い、nit は任意です。' },
      { q: '直接的な批判がきつく感じられるチームでは、ブロッキングの問題をどう書くべきですか？', o: ['衝突を避けるため書かない', '丁寧な質問として書き、それでも <code>[blocking]</code> のラベルを付ける', '大文字で書く', 'PR ではなく、個人チャットだけで伝える'], a: 1,
        why: '柔らかい口調で構いませんが、ラベルがあれば重要度が伝わり、任意のメモと誤解されません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 次のレビューコメントを、具体的で、思いやりがあり、ラベル付きのものに書き直してください：「bad name」「this is slow」「why no tests??」。(label, text) の組として保存し、出力します。',
      hint: '対象を正確に示し、理由か質問を添え、blocking・suggestion・nit のどれかを選びます。',
      solution: 'COMMENTS = [\n    ("suggestion", "Could `d` be `order_lines`? I had to read the loop to know what it holds."),\n    ("suggestion", "This loops over all orders for each customer (n*m). Would a dict by customer help?"),\n    ("blocking", "The new fee rule has no test yet. Could we add one for 2,999 and 3,000 yen?"),\n]\nfor label, text in COMMENTS:\n    print(f"[{label}] {text}")',
      lang: 'python'
    }
  },
  'when-not': {
    quiz: [
      { q: 'billing.py のホットスポットスコア（48 コミット × 複雑度 38）はいくつですか？', o: ['86', '1,824', '572', '420'], a: 1,
        why: '48 × 38 = 1,824 で 6 ファイル中最高なので、スプリントはここに使います。' },
      { q: 'legacy_fax.py は最も複雑なファイルなのに、なぜそのままにするのですか？', o: ['短すぎるから', 'コミットが最も多いから', '6 か月で 1 回しか変わらず動いているので、リファクタリングしても得るものが少なくリスクが増える', 'FAX のコードはリファクタリングできないから'], a: 2,
        why: 'リファクタリングは将来の変更で元が取れます。めったに変わらないコードでは見返りが小さいです。' },
      { q: 'リファクタリングを延期する理由として<b>良くない</b>ものはどれですか？', o: ['コードが醜く、チームが嫌っている', 'そのモジュールは次の四半期に置き換えられる', 'リリースフリーズ中である', 'テストがなく、追加する時間もない'], a: 0,
        why: '醜さだけでは、リファクタリングする理由にも待つ理由にもなりません。大事なのは変更がどこで起きるかです。' },
      { q: 'ストラングラーフィグ・パターンとは何ですか？', o: ['古いコードを 1 回のリリースで消す', 'すべてを並行して書き直し、一晩で切り替える', '古いコードへの変更をすべて凍結する', '安定したインターフェースの裏で、古いシステムを少しずつ置き換える'], a: 3,
        why: '部品を移す間は新旧が並んで動くので、一気に書き直すよりずっとリスクが小さくなります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 次のファイルを変更頻度 × 複雑度で順位付けし、<code>REPLACED_SOON</code> にあるものは除外してください：<code>{"a.py": (30, 20), "b.py": (2, 50), "c.py": (25, 30)}</code>、<code>REPLACED_SOON = {"c.py"}</code>。最初にリファクタリングするファイルを出力します。',
      hint: '絞り込んでから、積の降順で並べます。',
      solution: 'FILES = {"a.py": (30, 20), "b.py": (2, 50), "c.py": (25, 30)}\nREPLACED_SOON = {"c.py"}\n\ncandidates = {f: c * x for f, (c, x) in FILES.items() if f not in REPLACED_SOON}\nranked = sorted(candidates, key=candidates.get, reverse=True)\nprint(ranked[0], candidates[ranked[0]])  # a.py 600',
      lang: 'python'
    }
  }
});
