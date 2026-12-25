/* Graph ML & Knowledge Graphs track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. All companies and data are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'graph-rag': {
    quiz: [
      { q: '「Kitaboshi Metals が出荷を止めたら影響を受ける顧客は?」で、単純なベクトル検索が失敗したのはなぜですか?', o: ['ベクトルのインデックスが空だった', '答えは関係3つ分離れていて、仕入先と顧客を結ぶチャンクが1つもなかった', 'ベクトル検索は会社名を読めない', '質問が短すぎた'], a: 1,
        why: '似たテキストは仕入先に触れていますが、顧客は部品と製品を通じてつながっています。そのエッジをたどって初めて見つかります。' },
      { q: '質問を受け取った後の GraphRAG の最初のステップは何ですか?', o: ['質問に出てくるエンティティをノードに結び付ける', 'グラフ全体をモデルに送る', '古い事実を削除する', 'ユーザーに Cypher を書いてもらう'], a: 0,
        why: 'エンティティリンキングが出発点のノードを見つけます。誤ったノードを選ぶと後のすべてのステップも誤るので、確認する価値があります。' },
      { q: '事実を番号付きの項目としてモデルに渡すのはなぜですか?', o: ['番号でプロンプトが短くなる', 'モデルが引用でき、人やコードが各主張をグラフと照合できる', 'モデルはリストしか読めない', 'ユーザーから事実を隠せる'], a: 1,
        why: '引用によって答えを監査できるものにします。送っていない ID を引用した答えをコードで拒否することもできます。' },
      { q: '大手の卸から3ホップたどると200万行が返ってきました。パイプラインはどうすべきですか?', o: ['すべてモデルに送る', 'グラフを止める', 'ホップ数と行数に上限を設け、経路を順位付けか絞り込みし、結果を切り詰めたら伝える', '小さくなるまで再試行する'], a: 2,
        why: 'ハブノードはウォークを爆発的に広げます。上限、順位付け（例えば注文金額順）、そして正直な「結果を省略しました」の注記で、答えを役立つものに保てます。' }
    ],
    tryit: {
      task: '<b>事実のブロックを作る。</b>仕入先から始めて、下のエッジリストで SUPPLIES → USED_IN → ORDERED_BY をたどり、使ったエッジを番号付きの事実として集め、影響を受ける顧客を出力してください。',
      hint: 'ホップごとにフロンティア（現在地）の集合を持ちます。各ホップで、始点がフロンティアにあり関係が一致するエッジを取り、その終点を次のフロンティアにします。',
      solution: [
        'E = [("Kitaboshi", "SUPPLIES", "P-17"), ("Kitaboshi", "SUPPLIES", "P-22"),',
        '     ("P-17", "USED_IN", "Drone X2"), ("P-22", "USED_IN", "Drone X2"),',
        '     ("P-22", "USED_IN", "Arm R5"), ("Drone X2", "ORDERED_BY", "Aozora"),',
        '     ("Drone X2", "ORDERED_BY", "Minato"), ("Arm R5", "ORDERED_BY", "Kawa"),',
        '     ("Sora Steel", "SUPPLIES", "P-30")]',
        'frontier, facts = {"Kitaboshi"}, []',
        'for rel in ("SUPPLIES", "USED_IN", "ORDERED_BY"):',
        '    used = [e for e in E if e[0] in frontier and e[1] == rel]',
        '    facts += used',
        '    frontier = {e[2] for e in used}',
        'for i, (a, r, b) in enumerate(facts, 1):',
        '    print(f"[f{i}] {a} {r} {b}")',
        'print(sorted(frontier))     # [\'Aozora\', \'Kawa\', \'Minato\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'fraud-rings': {
    quiz: [
      { q: 'すべてのアカウントがアカウント単位のルールを通過したのはなぜですか?', o: ['ルールがオフになっていた', '各アカウントは小さく普通に保たれていて、信号は共有しているものにある', 'アカウントが古かった', 'グラフはアカウントのデータを隠す'], a: 1,
        why: 'リングは多くのアカウントに活動を分散させます。共有する端末、電話番号、お金の流れは、アカウントをつないで初めて見えてきます。' },
      { q: '共有 IP アドレスが弱い証拠として扱われるのはなぜですか?', o: ['IP アドレスはグラフに保存できない', 'IP アドレスは毎秒変わる', 'IP アドレスは記録されない', 'オフィス、寮、モバイル回線など、多くの正直な利用者が1つの IP を共有する'], a: 3,
        why: 'IP の共有は多くの場合ネットワークの共有で、操作する人の共有ではありません。端末や電話番号のほうがずっと特定的です。' },
      { q: 'レッスンのスコア（0.4 × 強いリンク + 0.3 × 新規の割合 + 0.3 × チャージバックありの割合）では、強いリンクがあり、4件中4件が新規、4件中1件にチャージバックがあるグループのスコアはいくつですか?', o: ['0.70', '0.775', '0.85', '1.00'], a: 1,
        why: '0.4 × 1 + 0.3 × 1 + 0.3 × 0.25 = 0.4 + 0.3 + 0.075 = 0.775 で、レビューの基準0.6を上回ります。' },
      { q: 'フラグが立ったグループへの最初の対応として妥当なのはどれですか?', o: ['出金を保留し、サブグラフをアナリストに送ってレビューする', 'すべてのアカウントを一度に閉鎖する', '顧客から苦情が来るまで放置する', '同じ IP のアカウントをすべてブロックする'], a: 0,
        why: 'お金を保留すれば、人が証拠を確認する間の損失を抑えられます。自動閉鎖は無実の利用者を傷つけ、学習の信号も得られません。' }
    ],
    tryit: {
      task: '<b>アカウントをグループにまとめる。</b>強い識別子（接頭辞 <code>dv-</code> と <code>ph-</code>）だけで union-find を使い、2件以上のアカウントを持つグループをすべて出力してください。',
      hint: '各アカウントをその識別子ノードと結合し、根ごとにアカウントをまとめます。ip- で始まる識別子は飛ばします。',
      solution: [
        'links = [("a1", "dv-7"), ("a2", "dv-7"), ("a3", "dv-7"), ("a3", "ph-3"),',
        '         ("a4", "ph-3"), ("a4", "dv-9"), ("a5", "dv-9"),',
        '         ("a6", "ip-1"), ("a7", "ip-1"), ("b1", "ph-8"), ("b2", "ph-8")]',
        'parent = {}',
        'def find(x):',
        '    parent.setdefault(x, x)',
        '    while parent[x] != x:',
        '        x = parent[x]',
        '    return x',
        'for acct, ident in links:',
        '    if ident.startswith(("dv-", "ph-")):',
        '        parent[find(acct)] = find(ident)',
        'groups = {}',
        'for acct in sorted({a for a, _ in links}):',
        '    groups.setdefault(find(acct), []).append(acct)',
        'print([g for g in groups.values() if len(g) >= 2])',
        '# [[\'a1\', \'a2\', \'a3\', \'a4\', \'a5\'], [\'b1\', \'b2\']]'
      ].join('\n'),
      lang: 'python'
    }
  },
  'kg-operations': {
    quiz: [
      { q: 'Komorebi Mart の誤った統合の根本原因は何でしたか?', o: ['データベースのクラッシュ', 'フィードが corp_id の名前を変え、照合が黙って名前に切り替わった', '顧客が多すぎた', 'ネットワークが遅かった'], a: 1,
        why: 'ID がないことがエラーとして扱われませんでした。黙って名前の照合に切り替わり、同じ名前の別の会社を統合しました。' },
      { q: 'ショップが数分で推薦を回復できたのはなぜですか?', o: ['グラフを一から作り直した', '読み込みのたびに新しいグラフのバージョンになるので、アプリを直前の正常なバージョンに戻せた', '検索を止めた', '仕入先にデータの再送を頼んだ'], a: 1,
        why: 'バージョン管理された読み込みなら、ロールバックは参照先の切り替えだけです。そのうえで修復は落ち着いて行え、利用者を待たせません。' },
      { q: '過去30夜の統合数の中央値が120で、停止ラインが中央値の3倍のとき、止められる読み込みはどれですか?', o: ['統合300件', '統合350件', '統合360件', '統合400件'], a: 3,
        why: '3 × 120 = 360。チェックは360件を超える読み込みを止めるので、400件はレビューのために保留されます。' },
      { q: '数千件の誤った統合を正確に取り消せるのは何のおかげですか?', o: ['すべての統合の元レコードとルールを記録した統合ログ', '毎日のバックアップだけ', '顧客に尋ねること', 'グラフの削除'], a: 0,
        why: '来歴によって、どのレコードがなぜ結合されたかが正確に分かるので、統合を1件ずつ分けて再実行できます。' }
    ],
    tryit: {
      task: '<b>ガードレールを書く。</b>必須の項目がなければ例外を出す <code>check_feed(rows)</code> と、統合数が履歴の中央値の3倍を超えたら例外を出す <code>check_load(merges, history)</code> を実装し、下のデータで両方を試してください。',
      hint: '欠けた項目には集合の差を、履歴には statistics.median を使います。各呼び出しを try/except で囲んでメッセージを出力します。',
      solution: [
        'import statistics',
        'REQUIRED = {"corp_id", "name", "prefecture"}',
        'def check_feed(rows):',
        '    missing = REQUIRED - set(rows[0])',
        '    if missing:',
        '        raise ValueError(f"feed schema changed: {sorted(missing)}")',
        'def check_load(merges, history):',
        '    limit = 3 * statistics.median(history)',
        '    if merges > limit:',
        '        raise RuntimeError(f"{merges} merges > {limit}: hold the load")',
        'feed = [{"company_id": "C9", "name": "Aoba Tea", "prefecture": "Shizuoka"}]',
        'for test in (lambda: check_feed(feed), lambda: check_load(4800, [110, 120, 130])):',
        '    try:',
        '        test()',
        '    except (ValueError, RuntimeError) as e:',
        '        print("stopped:", e)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
