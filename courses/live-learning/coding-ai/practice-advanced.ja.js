/* AI Coding Assistants track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'plan-big-changes': {
    quiz: [
      { q: '大きな変更で、コーディングエージェントに最初に頼むべきものは何ですか？', o: ['1 回の実行ですべてのコード', 'コードはまだ書かない、小さなステップに分けた文書の計画', 'リポジトリ内の全ファイルの一覧', '新しいブランチ名'], a: 1,
        why: '計画は読むのも直すのも安上がりです。ファイルを変更する前に、各ステップの順序とサイズが分かります。' },
      { q: '計画のステップは 80、60、140、170、50 行です。1 つのステップが壊れた場合、危険にさらされる作業は最大でどれだけですか？', o: ['500 行', '170 行', '50 行', '100 行'], a: 1,
        why: '各ステップはそれぞれのコミットなので、壊れたステップだけを取り消せます。最大のステップは 170 行で、500 行の巨大な差分の約 34% です。' },
      { q: 'expand → migrate → contract の「contract」フェーズでは何をしますか？', o: ['古い型の横に新しい型を追加する', '呼び出し元を新しいコードに移す', '何も使わなくなった古いコードを削除する', 'クライアントと契約を結ぶ'], a: 2,
        why: 'expand で新しいものを追加し、migrate で呼び出し元を移し、contract で古いものを削除します。どのステップの後もアプリは動きます。' },
      { q: '5 つ中 4 つ目のステップがテストに失敗しました。次の一手として最適なものはどれですか？', o: ['ステップ 1–4 を取り消して最初からやり直す', 'とりあえずコミットし、後で直す', 'ステップ 4 だけを取り消し、失敗した出力をエージェントに渡してやり直させる', 'ステップ 4 を飛ばしてステップ 5 を実行する'], a: 2,
        why: 'それ以前のステップはすでにグリーンでコミット済みです。テストの出力をコンテキストとして、壊れたステップだけをやり直します。' }
    ],
    tryit: {
      task: '<code>check_plan(plan, max_diff)</code> を書きましょう。<code>plan</code> は <code>(step, lines)</code> のリストです。大きすぎてさらに分割が必要なステップの名前を返します。<code>check_plan([("a", 80), ("b", 260), ("c", 170)], 200)</code> → <code>["b"]</code> を確認しましょう。',
      hint: 'plan に対するリスト内包表記で、<code>lines &gt; max_diff</code> のときに <code>step</code> を残します。',
      solution: [
        'def check_plan(plan, max_diff):',
        '    return [step for step, lines in plan if lines > max_diff]',
        '',
        'print(check_plan([("a", 80), ("b", 260), ("c", 170)], 200))   # [\'b\']',
        'plan = [("add Money", 80), ("adapter", 60), ("cart", 140), ("checkout", 170), ("cleanup", 50)]',
        'print(check_plan(plan, 200))                                   # [] all good',
        'print(sum(l for _, l in plan), max(l for _, l in plan))          # 500 170'
      ].join('\n'),
      lang: 'python'
    }
  },

  'parallel-agents': {
    quiz: [
      { q: 'なぜ並列エージェントごとに専用のワークツリーを与えるのですか？', o: ['モデルが賢くなるから', '各エージェントが専用のフォルダとブランチを持つので、互いのファイルを上書きしないから', 'ワークツリーはテストを省略するから', 'エージェントからコードを隠すから'], a: 1,
        why: '1 つのフォルダにいるエージェントは、同じファイルを同時に編集してしまいます。ワークツリーは専用のブランチ上にある別のフォルダで、同じ git 履歴を共有します。' },
      { q: '3 つのタスクにそれぞれ 12 分、8 分、15 分かかります。並列に実行し、競合の解決に 5 分かかります。合計でどれだけかかりますか？', o: ['35 分', '40 分', '20 分', '15 分'], a: 2,
        why: '並列なら最も遅いタスク（15）を待ってから解決（5）するので、20 分です。順番に実行すると 12 + 8 + 15 = 35 分になります。' },
      { q: 'ブランチ A は cart.py の 40–44 行目を、ブランチ B は cart.py の 38–52 行目を編集します。両方をマージすると何が起こりますか？', o: ['何も起きず、git がマージする', '行の範囲が重なっているので、マージ競合になる', 'ブランチ B が削除される', 'テストが省略される'], a: 1,
        why: '両方のブランチが同じファイルの同じ行を変更しているので、git はどちらかを選べず、人に競合の解決を求めます。' },
      { q: '3 つのエージェントのブランチをマージする最も安全な方法はどれですか？', o: ['すべて一度にマージしてからテストする', '1 つずつマージし、マージのたびに main で全テストを実行する', '最も大きいものだけをマージする', 'それぞれを main に強制プッシュする'], a: 1,
        why: '1 つずつマージして毎回テストすれば、どのマージが何を壊したのかが正確に分かり、次のブランチを main から更新することもできます。' }
    ],
    tryit: {
      task: '<code>conflicts(branches)</code> を書きましょう。<code>branches</code> はブランチ名を <code>{file: (start, end)}</code> に対応付けます。順番にマージし、すでにマージされたものと行が重なるブランチの名前を返します。レッスンの 3 つのブランチで確認すると → <code>["rename-total"]</code> になります。',
      hint: '2 つの範囲は <code>a[0] &lt;= b[1] and b[0] &lt;= a[1]</code> のとき重なります。辞書 <code>file → list of merged ranges</code> を保持しましょう。',
      solution: [
        'def overlap(a, b):',
        '    return a[0] <= b[1] and b[0] <= a[1]',
        '',
        'def conflicts(branches):',
        '    on_main, bad = {}, []',
        '    for br, edits in branches.items():',
        '        if any(overlap(r, m) for f, r in edits.items() for m in on_main.get(f, [])):',
        '            bad.append(br)',
        '        for f, r in edits.items():',
        '            on_main.setdefault(f, []).append(r)',
        '    return bad',
        '',
        'print(conflicts({',
        '    "csv-export":   {"export.py": (1, 60)},',
        '    "fix-dates":    {"dates.py": (10, 18), "cart.py": (40, 44)},',
        '    "rename-total": {"cart.py": (38, 52), "checkout.py": (20, 25)},',
        '}))   # [\'rename-total\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'guardrails-permissions': {
    quiz: [
      { q: 'ある操作が deny ルールと allow ルールの両方に一致します。どうなりますか？', o: ['許可される', 'deny が最初にチェックされるので、拒否される', 'エージェントがランダムにどちらかを選ぶ', '2 回実行される'], a: 1,
        why: 'deny ルールが最初にチェックされるので、広い allow ルールにも一致するからといって、危険な操作がすり抜けることはありません。' },
      { q: 'ある操作がどのルールにも一致しません。デフォルトはどうすべきですか？', o: ['黙って許可する', '拒否してエージェントを永久に止める', '人に確認する', '本番環境で実行する'], a: 2,
        why: 'ルールのリストは決して完全ではありません。デフォルトを「確認」にしておけば、未知の操作は黙って実行されず、人のところに届きます。' },
      { q: 'サンドボックスは、権限ルールに加えて何をもたらしますか？', o: ['テストの高速化', '環境全体の制限 — 例えばプロジェクトフォルダのみ、ネットワークなし — により、ルールが漏れていても外には届かない', 'より分かりやすいエラーメッセージ', 'より多くのトークン'], a: 1,
        why: 'ルールは操作ごとに判断します。サンドボックスはどの操作でも触れられる範囲に上限を設けるので、ルールが欠けているときに守ってくれます。' },
      { q: 'なぜ整形とテストを、モデルに頼むのではなく post-edit の<b>フック</b>で実行するのですか？', o: ['フックのほうがトークンが安いから', 'フックはコードなので毎回実行されるが、モデルは指示を忘れることがあるから', 'モデルはテストを実行できないから', 'フックは差分を小さくするから'], a: 1,
        why: 'フックはモデルが覚えておくものではなくツールが強制するものなので、どの長いセッションでも同じように機能します。' }
    ],
    tryit: {
      task: 'deny → ask → allow の順にチェックする 3 つのルールリストを持ち、何も一致しなければ「ask」を返す <code>decide(action)</code> を書きましょう。<code>fnmatch</code> を使います。<code>"edit:src/cart.py"</code> → allow、<code>"edit:.env"</code> → deny、<code>"run:pip install x"</code> → ask、<code>"run:make docs"</code> → ask を確認しましょう。',
      hint: '<code>from fnmatch import fnmatch</code> の後、<code>(("deny", DENY), ("ask", ASK), ("allow", ALLOW))</code> をループし、ルールが一致した最初の判定を返します。',
      solution: [
        'from fnmatch import fnmatch',
        '',
        'DENY  = ["edit:.env", "run:rm -rf*", "net:*"]',
        'ASK   = ["run:pip install*", "run:git push*"]',
        'ALLOW = ["read:src/*", "edit:src/*", "run:pytest*"]',
        '',
        'def decide(action):',
        '    for verdict, rules in (("deny", DENY), ("ask", ASK), ("allow", ALLOW)):',
        '        if any(fnmatch(action, r) for r in rules):',
        '            return verdict',
        '    return "ask"',
        '',
        'for a in ["edit:src/cart.py", "edit:.env", "run:pip install x", "run:make docs"]:',
        '    print(a, "->", decide(a))   # allow, deny, ask, ask'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ai-code-review': {
    quiz: [
      { q: 'AI レビュアーの正しい役割はどれですか？', o: ['プルリクエストを承認してマージする', '問題がありそうな箇所を指摘する素早い最初のチェック。判断は人が行う', 'テストを置き換える', 'PR 全体を書き直す'], a: 1,
        why: 'AI は問題を指摘して時間を節約します。各指摘を判断し、変更を承認するのは引き続き人です。' },
      { q: 'AI が 6 件の指摘を出し、そのうち 4 件が本物です。信頼度 0.5 のフィルター後は 4 件が表示され、4 件とも本物です。何が変わりましたか？', o: ['AI がより多くのバグを見つけた', '本物の指摘の割合が 67% から 100% になった', 'コードが短くなった', '何も変わっていない'], a: 1,
        why: 'フィルターが誤った指摘を 2 件取り除きました：6 件中 4 件（67%）が 4 件中 4 件（100%）になりました。ノイズが減れば、人は指摘を読み続けます。' },
      { q: 'AI レビュアーが最も見逃しやすい問題はどれですか？', o: ['ユーザー入力から組み立てた SQL', 'None チェックの欠落', '与えられていない製品仕様のビジネスルール', '未使用の変数'], a: 2,
        why: 'AI はコンテキストにあることしか知りません。仕様や設計のルールは、人が確認するか、AI に与える必要があります。' },
      { q: 'なぜ各指摘に重大度と信頼度を付けるようレビュアーに求めるのですか？', o: ['出力を長くするため', '指摘をフィルターしたり並べ替えたりでき、最も深刻なものから読めるようにするため', 'モデルの実行に必要だから', 'コードの行数を数えるため'], a: 1,
        why: '構造化された指摘なら、ノイズを隠し、重大度で並べ替え、何が受け入れられたかを時系列で追跡できます。' }
    ],
    tryit: {
      task: '<code>min_conf</code> 未満の指摘を除外し、残りを重大度（high、med、low）で並べ替える <code>triage(findings, min_conf)</code> を書きましょう。次に、前後の本物の指摘の割合を計算します。レッスンのデータでは <code>67%</code> → <code>100%</code> になるはずです。',
      hint: '並べ替えのキーには <code>SEVERITY = {"high": 0, "med": 1, "low": 2}</code> を使います。割合は <code>sum(f["real"] for f in fs) / len(fs)</code> です。',
      solution: [
        'SEVERITY = {"high": 0, "med": 1, "low": 2}',
        '',
        'def triage(findings, min_conf):',
        '    shown = [f for f in findings if f["conf"] >= min_conf]',
        '    return sorted(shown, key=lambda f: SEVERITY[f["sev"]])',
        '',
        'def share_real(fs):',
        '    return round(100 * sum(f["real"] for f in fs) / len(fs))',
        '',
        'F = [dict(sev="high", conf=.92, real=True), dict(sev="high", conf=.81, real=True),',
        '     dict(sev="med", conf=.74, real=True),  dict(sev="low", conf=.55, real=True),',
        '     dict(sev="med", conf=.38, real=False), dict(sev="low", conf=.30, real=False)]',
        'print(share_real(F), share_real(triage(F, 0.5)))   # 67 100'
      ].join('\n'),
      lang: 'python'
    }
  }
});
