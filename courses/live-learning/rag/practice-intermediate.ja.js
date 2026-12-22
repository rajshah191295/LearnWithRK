/* RAG & Knowledge Systems track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hybrid-search': {
    quiz: [
      { q: 'ユーザーがエラーコード <code>E42</code> を検索します。該当する記事を 1 位に並べる可能性が最も高い検索器はどれですか？',
        o: ['ベクトル検索。埋め込みはコードを理解するから', 'キーワード検索（BM25）。珍しいトークンに完全一致するから', 'どちらでもない。コードは検索できないから', 'インデックスが大きいほう'], a: 1,
        why: 'E42 のような珍しい完全一致のトークンは、BM25 で高い idf を得ます。埋め込みはそうしたトークンをぼかすので、完全一致の記事がベクトルの順位では沈むことがあります。' },
      { q: 'BM25 で、語 <b>e42</b> が語 <b>sync</b> よりも多くスコアを加えるのはなぜですか？',
        o: ['短いから', 'クエリの最初に現れるから', '出現する文書が少なく、idf が高いから', 'BM25 はコードに固定のボーナスを与えるから'], a: 2,
        why: 'idf は、コレクション全体でその語が珍しいほど大きくなります。「sync」のようなありふれた語は文書を区別する力が弱いため、重みが小さくなります。' },
      { q: 'RRF（k = 60）で、ある文書がキーワードのリストで #1、ベクトルのリストで #3 です。融合スコアはいくつですか？',
        o: ['1/61 + 1/63', '1/1 + 1/3', '(1 + 3) / 60', '1/60 × 1/60'], a: 0,
        why: 'RRF は各リストについて 1 / (k + rank) を加算します: 1/(60+1) + 1/(60+3) ≈ 0.0323。' },
      { q: 'キーワードとベクトルの結果を組み合わせるのに RRF がよく使われるのはなぜですか？',
        o: ['埋め込みで使える唯一の手法だから', 'BM25 スコアを 0 から 1 の間に収めるから', '常に返す文書が少なくなるから', '順位だけを使うので、異なる 2 つのスコア尺度を調整する必要がないから'], a: 3,
        why: 'BM25 スコアには上限がなく、コサインスコアは 0–1 です。RRF は生スコアを無視するので、最初は重みも調整も不要です。' }
    ],
    tryit: {
      task: '順位付けされた文書 ID のリストのリストを受け取り、融合スコアの高い順に文書 ID を返す <code>rrf(rankings, k=60)</code> を書きましょう。キーワード <code>["D1", "D4", "D2", "D6"]</code> とベクトル <code>["D5", "D2", "D1", "D4"]</code> でテストすると、上位 3 件は D1、D2、D4 になるはずです。',
      hint: '<code>enumerate(ranking, start=1)</code> で各リストをループし、その文書の辞書エントリに <code>1 / (k + rank)</code> を加算します。最後にキーを値で並べ替えます。',
      solution: [
        'def rrf(rankings, k=60):',
        '    fused = {}',
        '    for ranking in rankings:',
        '        for rank, doc in enumerate(ranking, start=1):',
        '            fused[doc] = fused.get(doc, 0) + 1 / (k + rank)',
        '    return sorted(fused, key=fused.get, reverse=True)',
        '',
        'kw = ["D1", "D4", "D2", "D6"]',
        'vec = ["D5", "D2", "D1", "D4"]',
        'print(rrf([kw, vec]))   # [\'D1\', \'D2\', \'D4\', \'D5\', \'D6\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'reranking': {
    quiz: [
      { q: '<b>クロスエンコーダー</b>はバイエンコーダーと何が違いますか？',
        o: ['クエリと 1 つの文書を一緒に読み、関連度スコアを出力する', '文書を事前に埋め込み、検索を高速にする', '文書をチャンクに分割する', 'クエリをキーワードに変換する'], a: 0,
        why: 'バイエンコーダーはクエリと文書を別々に埋め込みます。クロスエンコーダーは両方を同時に見るので、文書が本当にクエリに答えているかを判断できます。' },
      { q: 'クロスエンコーダーは (query, doc) のペアごとに 30 ms かかります。6 件の候補をリランキングするのにかかる時間は？',
        o: ['30 ms', '5 ms', '180 ms', '25 分'], a: 2,
        why: '候補 1 件につき 1 回の呼び出しなので、6 × 30 ms = 180 ms です。50,000 件すべてに行うと 25 分かかるため、短いリストにだけ使います。' },
      { q: 'ステージ 1 で 20 件の候補を検索しましたが、正しい文書は含まれていません。リランカーにできることは？',
        o: ['それを #1 に移動する', '何もできない。リランカーは受け取った候補を並べ替えることしかできない', '自分でインデックスを再検索する', 'その類似度スコアを上げる'], a: 1,
        why: 'リランキングで改善されるのは順位であって、再現率ではありません。ステージ 1 が文書を見逃しているなら、まず検索を改善しましょう（ハイブリッド検索、候補数の増加、より良いチャンク）。' },
      { q: 'リランキング後に 20 件すべてではなく上位 3–8 件のチャンクだけを残すのはなぜですか？',
        o: ['LLM は 8 件を超えるチャンクを読めないから', 'リランキングされたチャンクは大きいから', '規則で決まっているから', '短くよく整理されたコンテキストは、最良の根拠を先頭に置き、ノイズとコストを抑えるから'], a: 3,
        why: '関連の薄いチャンクを追加するとトークンを消費し、モデルの注意をそらすことがあります。どの数件が最も重要かは、リランカーがすでに教えてくれています。' }
    ],
    tryit: {
      task: '各文書を <code>score(q, doc)</code> でスコア付けし、高い順に上位 <code>keep</code> 件の文書を返す <code>rerank(q, docs, score, keep=3)</code> を書きましょう。スターターにある偽のスコア関数を使うと、Dog Friday（犬の同伴）に関する 2 つの文書が先頭に返るはずです。',
      hint: '<code>(score, doc)</code> のペアのリストを作り、<code>reverse=True</code> で並べ替えて、先頭 <code>keep</code> 個のペアの文書部分を返します。',
      solution: [
        'FAKE = {"Friday team lunch schedule": 0.08,',
        '        "Pets at work: dogs allowed on Fridays": 0.96,',
        '        "Office access and badge rules": 0.35,',
        '        "Dog Friday: sign-up form and rules": 0.88}',
        '',
        'def score(q, doc):          # stand-in cross-encoder',
        '    return FAKE[doc]',
        '',
        'def rerank(q, docs, score, keep=3):',
        '    pairs = sorted(((score(q, d), d) for d in docs), reverse=True)',
        '    return [d for s, d in pairs[:keep]]',
        '',
        'print(rerank("Dog at work on Fridays?", list(FAKE), score))',
        '# [\'Pets at work: dogs allowed on Fridays\', \'Dog Friday: sign-up form and rules\', \'Office access and badge rules\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'query-rewriting': {
    quiz: [
      { q: '<b>HyDE</b> は何を使って検索しますか？',
        o: ['ユーザーが入力したそのままの言葉', 'LLM が書いた短い偽の回答の埋め込み', 'クエリのキーワードだけ', '前のユーザーのクエリ'], a: 1,
        why: 'Hypothetical Document Embeddings（仮説的文書埋め込み）: LLM が回答らしい文章を書き、そのテキストを埋め込んで検索に使います。' },
      { q: '偽の回答のほうが、質問そのものよりも良い文書を見つけることが多いのはなぜですか？',
        o: ['回答は言葉遣いや文体が文書に似ているので、埋め込みが文書の近くに位置するから', '偽の回答は常に正しいから', '長いので、より多くのキーワードに一致するから', '埋め込みモデルは回答にしか使えないから'], a: 0,
        why: '質問と文書は書き方が異なります。回答の形をしたテキストは、埋め込み空間でそのギャップを埋めます。' },
      { q: 'マルチクエリ検索では、異なるクエリの結果をどう統合しますか？',
        o: ['最初のクエリの結果だけを残す', '最も長いリストを採用する', 'リストを統合する（例: 投票を数える、RRF を使う）', 'クエリの埋め込みを平均する'], a: 2,
        why: '言い回しごとに見つかる文書は少しずつ異なります。リストを融合すると、複数のクエリが一致して見つけた文書が評価され、カバー範囲も広がります。' },
      { q: 'HyDE の主なリスクは何ですか？',
        o: ['より大きなインデックスが必要になる', '短い質問を扱えない', '引用が削除される', '偽の回答には作り話の事実が含まれうるので、決して回答として表示してはならない'], a: 3,
        why: '仮説的な回答は検索のための探りにすぎません。最終回答は、それを使って見つけた実際の文書から作る必要があります。' }
    ],
    tryit: {
      task: 'すべてのクエリに対して <code>search(q)</code> を実行し、各文書がいくつの結果リストに現れるかを数え、票数の多い上位 <code>k</code> 件の文書を返す <code>multi_query(queries, search, k=3)</code> を書きましょう。解答にある偽の <code>search</code> でテストすると、答えは <code>["C", "A", "B"]</code> になるはずです。',
      hint: '辞書 <code>votes</code> を用意し、ヒットごとに <code>votes[d] = votes.get(d, 0) + 1</code> を実行します。Python の <code>sorted</code> は安定ソートなので、同票の文書は最初に見つかった順を保ちます。',
      solution: [
        'RESULTS = {"session timeout length": ["A", "B", "C"],',
        '           "stay signed in option": ["C", "B", "A"],',
        '           "signed out after password change": ["C", "G", "H"]}',
        '',
        'def search(q):              # stand-in retriever',
        '    return RESULTS[q]',
        '',
        'def multi_query(queries, search, k=3):',
        '    votes = {}',
        '    for q in queries:',
        '        for d in search(q):',
        '            votes[d] = votes.get(d, 0) + 1',
        '    return sorted(votes, key=votes.get, reverse=True)[:k]',
        '',
        'print(multi_query(list(RESULTS), search))   # [\'C\', \'A\', \'B\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'grounded-answers': {
    quiz: [
      { q: 'プロンプト内の情報源に番号（<code>[1]</code>、<code>[2]</code>、…）を振るのはなぜですか？',
        o: ['プロンプトが短くなるから', 'モデルがそれを引用でき、アプリが各主張を情報源にリンクできるから', 'モデルは番号付きのテキストしか読まないから', '情報源が日付順に並ぶから'], a: 1,
        why: '番号があれば、モデルは簡単に引用でき、ユーザーやチェッカーはすべての主張を検証できます。' },
      { q: '下書きには「未使用分は現金で支払われます [2]」とありますが、情報源 [2] には最大 5 日まで繰り越せるとしか書かれていません。どうすべきですか？',
        o: ['残す。引用が付いているから', '引用を [1] に変更する', '情報源が裏付けていないので、その主張を削除するかフラグを付ける', 'ユーザーに確認を依頼する'], a: 2,
        why: '引用は証拠ではありません。各主張を引用元の情報源と照合し、裏付けのないものは削除します。' },
      { q: '最高の検索スコアは 0.31 で、しきい値は 0.50 です。ボットはどうすべきですか？',
        o: ['ハンドブックに答えが見つからないと伝える', 'モデルの一般知識から回答する', 'それでも 0.31 のチャンクを使う', 'この質問だけしきい値を下げる'], a: 0,
        why: 'しきい値を下回る情報源は、おそらく無関係です。正直な「わかりません」は、自信満々の推測に勝ります。' },
      { q: '完全一致以外で、引用された情報源が主張を裏付けているかを確かめる最適な方法はどれですか？',
        o: ['両方の単語数を数える', '引用番号が存在するかを確認する', '自信がありそうならモデルを信用する', 'その箇所が主張を裏付けているかをジャッジモデル（または含意モデル）に尋ねる'], a: 3,
        why: '完全一致が使えるのは数値や決まったフレーズだけです。ジャッジや含意によるチェックなら、言い換えられた主張にも対応できます。' }
    ],
    tryit: {
      task: '<code>check(claims, sources)</code> を書きましょう。各主張は <code>text</code>、<code>cite</code>（情報源の番号）、<code>fact</code>（重要なフレーズ）を持つ辞書です。<code>fact</code> が引用先の情報源に含まれる場合だけ主張を残します。残した主張のテキストを、<code>"New staff get 20 vacation days a year. [1]"</code> のように引用付きで返します。',
      hint: '<code>sources.get(c["cite"], "")</code> を使えば存在しない情報源への引用は単に失敗するので、そのうえで <code>c["fact"] in ...</code> を判定します。',
      solution: [
        'sources = {1: "New staff get 20 vacation days per year.",',
        '           2: "Up to 5 unused days carry over to next year."}',
        'claims = [',
        '    {"text": "New staff get 20 vacation days a year.", "cite": 1, "fact": "20 vacation days"},',
        '    {"text": "Up to 5 unused days carry over.", "cite": 2, "fact": "5 unused days carry over"},',
        '    {"text": "Unused days are paid out in cash.", "cite": 2, "fact": "paid out"},',
        ']',
        '',
        'def check(claims, sources):',
        '    kept = []',
        '    for c in claims:',
        '        if c["fact"] in sources.get(c["cite"], ""):',
        '            kept.append(f\'{c["text"]} [{c["cite"]}]\')',
        '    return kept',
        '',
        'for line in check(claims, sources):',
        '    print(line)            # 2 lines; the cash claim is dropped'
      ].join('\n'),
      lang: 'python'
    }
  }
});
