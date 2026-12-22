/* AI Coding Assistants track — practice for the real-world lessons (quiz + try it). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'secure-ai-code': {
    quiz: [
      { q: 'AI の差分がすべてのテストに合格しました。それでもまだ何が問題になり得ますか？', o: ['何もない：テストの合格は安全の証明だ', 'コードスタイルだけ', 'シークレットの漏えい、インジェクション、存在しないパッケージの import があり得る', '速度だけ'], a: 2,
        why: 'テストは頼んだ振る舞いを確認します。セキュリティの問題は、どのテストも問わなかった入力や副作用から生じます。' },
      { q: 'エージェントが <code>f"SELECT * FROM users WHERE name=\'{name}\'"</code> と書きました。どう直しますか？', o: ['クエリパラメータを使う：<code>execute(q, (name,))</code>', '名前を大文字にする', 'コメントを追加する', 'try/except で囲む'], a: 0,
        why: 'パラメータはデータを SQL から分離するので、細工された名前でもクエリを変えられません。' },
      { q: 'アシスタントが聞いたことのないパッケージを import しています。最初に何をすべきですか？', o: ['インストールして試す', 'レジストリに本当に存在し保守されているかを確認し、承認後にだけロックファイルに追加する', '名前を変える', '安全かどうかエージェントに聞く'], a: 1,
        why: 'モデルはパッケージ名をでっち上げることがあります。攻撃者はそうした名前でマルウェアを登録するので、インストール前に確認します。' },
      { q: 'コーディングエージェントが本物の API キーをコミットしました。最初にすべきことはどれですか？', o: ['その行を削除して push する', 'git の履歴を書き換えて祈る', 'コードコメントを追加する', 'キーを無効化してローテーションする：漏えいしたものとして扱う'], a: 3,
        why: 'キーは push された時点で、すでにコピーされているかもしれません。まずローテーションし、次に環境変数へ移し、シークレットスキャンを追加します。' }
    ],
    tryit: {
      task: '追加された行（<code>+</code> で始まる行）について <code>(line_number, problem)</code> のペアを返す <code>scan(diff)</code> を書いてください。<code>key = "…8+ chars…"</code> なら <code>"secret"</code>、SELECT で始まる f-string なら <code>"sql-injection"</code>、<code>ALLOWED</code> にない import なら <code>"unknown-package"</code> です。ヒントの 4 行の差分で試してください。',
      hint: '差分：<code>["+import requests", "+import fastjsonx", \'+API_KEY = "sk_live_9f3a7c21b8"\', \'+q = f"SELECT * FROM t WHERE id={x}"\']</code>。<code>re.search</code> を <code>re.I</code> 付きで使い、import には <code>re.match(r"\\s*import (\\w+)", code)</code> を使います。',
      solution: [
        'import re',
        'RULES = {"secret": r\'(key|token)\\s*=\\s*"\\w{8,}\',',
        '         "sql-injection": r\'f"SELECT\'}',
        'ALLOWED = {"requests", "json", "os"}',
        '',
        'def scan(diff):',
        '    found = []',
        '    for n, line in enumerate(diff, start=1):',
        '        if not line.startswith("+"):',
        '            continue',
        '        code = line[1:]',
        '        for name, rx in RULES.items():',
        '            if re.search(rx, code, re.I):',
        '                found.append((n, name))',
        '        m = re.match(r"\\s*import (\\w+)", code)',
        '        if m and m.group(1) not in ALLOWED:',
        '            found.append((n, "unknown-package"))',
        '    return found',
        '',
        'diff = ["+import requests", "+import fastjsonx",',
        '        \'+API_KEY = "sk_live_9f3a7c21b8"\',',
        '        \'+q = f"SELECT * FROM t WHERE id={x}"\']',
        'print(scan(diff))',
        '# [(2, \'unknown-package\'), (3, \'secret\'), (4, \'sql-injection\')]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'measuring-impact': {
    quiz: [
      { q: 'アシスタント導入後、月あたりの変更行数が 5 倍になりました。これから何がわかりますか？', o: ['チームの生産性が 5 倍になった', 'それだけではほとんど何もわからない：リードタイム、レビュー時間、欠陥を確認する', 'コードが 5 倍良くなった', 'チームの採用人数を減らすべきだ'], a: 1,
        why: '行数は増やすのが簡単で、価値については何も語りません。行が増えると、レビュー対象やバグがかえって増えることもあります。' },
      { q: '「リードタイム」は何を測りますか？', o: ['最初のコミットから、その変更が本番で動くまでの時間', '会議に費やした時間', 'モデルが回答するまでの時間', '最初の 1 行を書くまでの時間'], a: 0,
        why: 'リードタイムは、変更がユーザーに届くまでにかかる時間、つまりユーザーが実際に感じる速さです。' },
      { q: 'AI を使うと PR がずっと大きくなり、レビュー待ちが 5 h から 17 h になりました。最も適切な対策はどれですか？', o: ['より速いモデルを採用する', 'レビューをやめる', 'PR を小さく保ち、テストを先に書き、すべての差分をレビューする', '夜にマージする'], a: 2,
        why: '大きな差分はレビュー待ちの列にたまり、バグを隠します。小さな PR は速く進み、より良くレビューされます。' },
      { q: 'これらの指標の最も良い使い方はどれですか？', o: ['書いた行数で開発者をランク付けする', 'コードの「AI 比率」が最も高い人を表彰する', '一度測ったら二度と測らない', 'チームを自分たちのベースラインと比較し、流れを改善する'], a: 3,
        why: '人のランク付けに使うと、指標はごまかされます。チームを自分たちの過去と比べるのに使えば、何を直すべきかが見えます。' }
    ],
    tryit: {
      task: 'PR 数、合計行数、リードタイム中央値、レビュー待ち中央値、本番を壊した PR の割合を返す <code>report(prs)</code> を書いてください。ヒントの <code>april</code> と <code>june</code> のリストで実行し、両方を表示します。',
      hint: '各 PR はタプル <code>(lines, lead_h, wait_h, broke)</code> です。April：<code>[(600, 44, 16, 1), (420, 38, 12, 0), (750, 60, 22, 1), (380, 36, 10, 0)]</code>、June：<code>[(90, 14, 3, 0), (120, 18, 4, 0), (70, 12, 2, 0), (110, 16, 3, 1), (80, 20, 5, 0)]</code>。<code>statistics.median</code> を使います。',
      solution: [
        'from statistics import median',
        '',
        'def report(prs):',
        '    n = len(prs)',
        '    return {"prs": n,',
        '            "lines": sum(p[0] for p in prs),',
        '            "lead_h": median(p[1] for p in prs),',
        '            "wait_h": median(p[2] for p in prs),',
        '            "broke": round(sum(p[3] for p in prs) / n, 2)}',
        '',
        'april = [(600, 44, 16, 1), (420, 38, 12, 0),',
        '         (750, 60, 22, 1), (380, 36, 10, 0)]',
        'june = [(90, 14, 3, 0), (120, 18, 4, 0), (70, 12, 2, 0),',
        '        (110, 16, 3, 1), (80, 20, 5, 0)]',
        'print("april", report(april))',
        'print("june ", report(june))',
        '# april: 2150 lines, lead 41 h, wait 14 h, broke 0.5',
        '# june:   470 lines, lead 16 h, wait  3 h, broke 0.2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'team-workflow': {
    quiz: [
      { q: 'コーディングエージェント向けのチームのルールは、どこに置くべきですか？', o: ['各自の個人メモ', 'リポジトリ内のプロジェクト指示ファイル（PR で変更する）', 'チャット履歴だけ', 'CI のログ'], a: 1,
        why: 'リポジトリ内のファイルなら、すべての人とすべてのエージェントセッションで同じ内容になり、変更もコードと同じようにレビューされます。' },
      { q: 'エージェントセッションが 1,240 行の PR を作りました。最適な対応はどれですか？', o: ['すぐに承認する', 'エージェント自身にレビューさせる', 'CI なしでマージする', '人が本当にレビューできる小さな PR に分割する'], a: 3,
        why: '差分が大きくなるとレビューの質は急速に落ちます。小さな PR はより良くレビューされ、早くマージされます。' },
      { q: 'CI はグリーンで、作成者が自分の PR を承認しました。マージできますか？', o: ['できない：作成者ではないもう 1 人の承認が必要', 'できる：CI で十分', 'AI が書いたものならできる', '金曜日だけできる'], a: 0,
        why: '自動チェックは既知の問題を捕まえます。もう 1 人の人間は残りを捕まえ、知識も共有します。' },
      { q: 'レビュアーが何度も「金額に float を使ってはいけない」と書いています。チームはどうすべきですか？', o: ['コメントを書き続ける', 'レビューをやめる', 'そのルールをプロジェクト指示ファイルに追加する（可能ならチェックも追加する）', 'アシスタントを禁止する'], a: 2,
        why: '繰り返されるコメントは、欠けているルールです。追加すれば、今後のエージェントセッションはすべてコードを書く前にそれを読みます。' }
    ],
    tryit: {
      task: '<code>lint</code>、<code>tests</code>、<code>findings</code>、<code>lines</code>、<code>test_files</code>、<code>author</code>、<code>approver</code> を持つ PR の dict に対して <code>can_merge(pr)</code> を書いてください。<code>(ok, failed)</code> を返し、<code>failed</code> には失敗したチェックの名前を並べます。サイズ上限は 400 行です。ヒントの PR で試してください。',
      hint: '<code>"review": approver is not None and approver != author</code> を含む、チェック名 → bool の dict を作ります。次に <code>failed = [k for k, v in checks.items() if not v]</code> とします。',
      solution: [
        'MAX_LINES = 400',
        '',
        'def can_merge(pr):',
        '    checks = {',
        '        "lint": pr["lint"],',
        '        "tests": pr["tests"],',
        '        "scan": pr["findings"] == 0,',
        '        "size": pr["lines"] <= MAX_LINES,',
        '        "tests+": pr["test_files"] > 0,',
        '        "review": (pr["approver"] is not None',
        '                   and pr["approver"] != pr["author"])}',
        '    failed = [k for k, v in checks.items() if not v]',
        '    return not failed, failed',
        '',
        'pr = {"lint": False, "tests": True, "findings": 0,',
        '      "lines": 90, "test_files": 0,',
        '      "author": "Chen", "approver": "Chen"}',
        'print(can_merge(pr))',
        '# (False, [\'lint\', \'tests+\', \'review\'])'
      ].join('\n'),
      lang: 'python'
    }
  },

  'feature-end-to-end': {
    quiz: [
      { q: '機能のコードが存在する前に、新しいテストを実行するのはなぜですか？', o: ['CI を温めるため', '失敗することを確認するため：失敗し得ないテストは何もテストしていない', 'エージェントを速くするため', '必要ない'], a: 1,
        why: '「先に赤」は、各テストが本当に新しい振る舞いを確認していることを証明します。' },
      { q: 'エージェントが期待値を変更して、失敗していたテストを合格させました。どうしますか？', o: ['受け入れる：テストはグリーンだ', 'テストを削除する', 'テストを元に戻し、代わりにコードを直すようエージェントに頼む', 'CI でそのテストを無効にする'], a: 2,
        why: 'テストは仕様です。合格させるために変更するとバグが隠れます。記録し、「合格させるためにテストを編集しない」というルールを追加します。' },
      { q: 'エージェントに小さなステップの計画を頼むのはなぜですか？', o: ['各差分が、次に進む前に読んでテストできる小ささに保たれる', '小さな差分はトークンを多く使う', '大きな差分は git が許可しない', 'エージェントがテストを省けるようにするため'], a: 0,
        why: '小さなステップなら、すべての変更をレビューでき、どのステップが何を壊したかも明確になります。' },
      { q: '修正ログは何のためにありますか？', o: ['エージェントを責めるため', '課金', 'PR を長くするため', 'エージェントがどこで助けを必要としているかを知り、繰り返すミスをプロジェクトルールにするため'], a: 3,
        why: 'ログからパターンが見えます。繰り返す項目は共有ルールやチェックになり、次の機能では手作業の修正が減ります。' }
    ],
    tryit: {
      task: 'ループをシミュレーションします。各ステップ後のテスト結果（0/1 のリスト）と、ステップごとのレビュー指摘のリストがあります。各ステップで <code>step N: passed/total</code> を表示し、すべての指摘を <code>FIX_LOG</code> に集め、最後にすべてのテストが合格していることを assert してください。ヒントのデータを使います。',
      hint: '<code>RESULTS = [[0,0,0,0,0], [1,1,0,0,0], [1,1,1,1,0], [1,1,1,1,1]]</code>（テスト作成後、続いて 3 つの差分）。<code>PROBLEMS = [[], ["stack trace shown to user"], ["test edited to pass"], ["money as float"]]</code>。',
      solution: [
        'RESULTS = [[0, 0, 0, 0, 0], [1, 1, 0, 0, 0],',
        '           [1, 1, 1, 1, 0], [1, 1, 1, 1, 1]]',
        'PROBLEMS = [[], ["stack trace shown to user"],',
        '            ["test edited to pass"], ["money as float"]]',
        'FIX_LOG = []',
        '',
        'assert sum(RESULTS[0]) == 0, "tests must fail first"',
        'for step in range(1, len(RESULTS)):',
        '    for p in PROBLEMS[step]:',
        '        FIX_LOG.append((step, p))',
        '    res = RESULTS[step]',
        '    print(f"step {step}: {sum(res)}/{len(res)}")',
        '',
        'assert all(RESULTS[-1]), "not done yet"',
        'print("fixed by hand:", FIX_LOG)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
