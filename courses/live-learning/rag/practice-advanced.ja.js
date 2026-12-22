/* RAG & Knowledge Systems track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'metadata-filters': {
    quiz: [
      { q: 'EU の顧客が返金について質問し、上位 3 件の結果がすべて US 向けか古いページでした。最初に行う最適な修正はどれですか？', o: ['より大きなモデルを使う', '各チャンクにリージョンのフィールドを保存し、ランキングの前にそれでフィルターする', 'k を 3 から 4 に上げる', '顧客に言い換えてもらう'], a: 1,
        why: 'テキストがほぼ同じだと、類似度ではリージョンを区別できません。インデックス時に保存したメタデータがあれば、該当しないチャンクを検索で除外できます。' },
      { q: '検索の<b>後</b>でフィルターする（事後フィルター）と問題になるのはなぜですか？', o: ['フィルターなしより遅い', '上位 k 件の大半が捨てられ、結果が少なすぎることがある', '埋め込みが変わる', 'リージョンのフィールドを無視する'], a: 1,
        why: '事後フィルターは、フィルターなしで選んだ上位 k 件から項目を取り除きます。k が小さいと、結果が 1 件か 0 件しか残らないことがあります。事前フィルターは許可されたチャンクだけから上位 k 件を選びます。' },
      { q: '鮮度 = 0.5<sup>age / 12</sup>（age は経過月数）。24 か月前に更新されたチャンクの鮮度はいくつですか？', o: ['0.5', '0.25', '0.125', '0'], a: 1,
        why: '24 / 12 = 半減期 2 回分なので、0.5 × 0.5 = 0.25 です。' },
      { q: '古いポリシーページが新しいページに置き換えられたことが<b>分かっています</b>。どうすべきですか？', o: ['鮮度ブーストに任せる', 'インデックス内の古いページを削除またはアーカイブする', '古いページの k を下げる', '何もしない（モデルが気づく）'], a: 1,
        why: '鮮度は判断できないときのための緩やかなヒントです。置き換えが分かっているなら、インデックス時に削除するか印を付け、決して上位に来ないようにします。' }
    ],
    tryit: {
      task: '<code>rank(chunks, region, k=3, half_life=12)</code> を書いてください。<code>region</code> がユーザーのリージョンまたは <code>"ALL"</code> のチャンクを残し、<code>sim</code> で上位 k 件を取り、<code>0.8 * sim + 0.2 * 0.5 ** (age / half_life)</code> で並べ替えます。id のリストを返します。レッスンの 6 つのチャンクとリージョン <code>"EU"</code> では <code>["refund-eu-2026", "refund-eu-2023", "shipping-eu"]</code> が返るはずです。',
      hint: 'まずリスト内包表記でフィルターし、次に <code>sorted(..., key=lambda c: c["sim"], reverse=True)[:k]</code> を使い、最後に <code>score</code> 関数でもう一度並べ替えます。',
      solution: [
        'CHUNKS = [',
        '    {"id": "refund-us",      "region": "US",  "age": 3,  "sim": 0.91},',
        '    {"id": "refund-us-faq",  "region": "US",  "age": 8,  "sim": 0.90},',
        '    {"id": "refund-eu-2023", "region": "EU",  "age": 36, "sim": 0.89},',
        '    {"id": "refund-eu-2026", "region": "EU",  "age": 2,  "sim": 0.86},',
        '    {"id": "shipping-eu",    "region": "EU",  "age": 5,  "sim": 0.52},',
        '    {"id": "warranty",       "region": "ALL", "age": 10, "sim": 0.48},',
        ']',
        '',
        'def rank(chunks, region, k=3, half_life=12):',
        '    pool = [c for c in chunks if c["region"] in (region, "ALL")]',
        '    top = sorted(pool, key=lambda c: c["sim"], reverse=True)[:k]',
        '    def score(c):',
        '        return 0.8 * c["sim"] + 0.2 * 0.5 ** (c["age"] / half_life)',
        '    return [c["id"] for c in sorted(top, key=score, reverse=True)]',
        '',
        'print(rank(CHUNKS, "EU"))',
        '# [\'refund-eu-2026\', \'refund-eu-2023\', \'shipping-eu\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'graph-rag': {
    quiz: [
      { q: '通常のベクトル検索が「Team Atlas のリーダーは Mina Sato です。」を取りこぼしたのはなぜですか？', o: ['チャンクが長すぎた', 'Billing に触れていないので、質問と似ていない', '名前は埋め込めない', 'インデックスが古かった'], a: 1,
        why: 'ベクトル検索は各チャンクを質問と照らしてスコア付けします。2 つ目の事実は Billing に一度も触れていないため、スコアが低く、上位 k 件に入りません。' },
      { q: 'ナレッジグラフにおけるトリプルとは何ですか？', o: ['3 つのチャンクを 1 つにまとめたもの', '主語 → 関係 → 目的語 の形で書いた事実', '3 層のニューラルネットワーク', '文書の 3 つのコピー'], a: 1,
        why: '各事実は 1 本のエッジです。例えば Billing → owned by → Team Atlas。エンティティはノードに、関係はエッジになります。' },
      { q: 'Billing から hops = 2 で始めた場合、到達<b>しない</b>ノードはどれですか？（Billing → Team Atlas → Mina Sato → 東京）', o: ['Team Atlas', 'Mina Sato', 'Refunds', '東京'], a: 3,
        why: 'Team Atlas は 1 ホップ先、Mina Sato と Refunds は 2 ホップ先、東京は 3 ホップ先なので、2 ホップの探索はその手前で止まります。' },
      { q: 'GraphRAG の<b>コミュニティ要約</b>が最も役立つ質問はどれですか？', o: ['「返金期間はどのくらいですか？」', '「すべてのインシデントレポートに共通する主なテーマは何ですか？」', '「2 + 2 はいくつですか？」', '「3 ページ目を書いたのは誰ですか？」'], a: 1,
        why: '全体像を問う質問には、コレクション全体に散らばった情報が必要です。事前に書かれたコミュニティ要約がそれを補います。単一の事実の検索には不要です。' }
    ],
    tryit: {
      task: '<code>walk(triples, start, hops)</code> を書いてください。幅優先の探索で到達した事実を返します。各ホップで、主語が現在のフロンティアにあるトリプルをすべて取り、フロンティアをそれらの目的語に移します。<code>walk(TRIPLES, "Billing", 2)</code> が 4 つの事実を返し、<code>hops=3</code> では Tokyo にも到達することを確認してください。',
      hint: '<code>found</code> と <code>frontier</code> の 2 つのリストを持ちます。各ループで：<code>step = [t for t in triples if t[0] in frontier]</code>。',
      solution: [
        'TRIPLES = [("Billing", "owned by", "Team Atlas"),',
        '           ("Team Atlas", "led by", "Mina Sato"),',
        '           ("Billing", "sends", "Invoices"),',
        '           ("Team Atlas", "owns", "Refunds"),',
        '           ("Mina Sato", "based in", "Tokyo")]',
        '',
        'def walk(triples, start, hops):',
        '    found, frontier = [], [start]',
        '    for _ in range(hops):',
        '        step = [t for t in triples if t[0] in frontier]',
        '        found += step',
        '        frontier = [t[2] for t in step]',
        '    return found',
        '',
        'print(len(walk(TRIPLES, "Billing", 2)))             # 4',
        'print(walk(TRIPLES, "Billing", 3)[-1])              # (\'Mina Sato\', \'based in\', \'Tokyo\')'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tables-pdfs': {
    quiz: [
      { q: '表をプレーンテキストとして抽出し、12 語ごとに区切りました。よく起きる問題は何ですか？', o: ['何も起きない（数値は数値）', '行がヘッダーのないチャンクに入り、モデルが列を区別できない', 'ファイルが大きくなる', '埋め込みが負の値になる'], a: 1,
        why: '「120 140 South 95 80」のようなチャンクには列名がありません。95 と 80 のどちらが Q2 の数値か、モデルは推測するしかありません。' },
      { q: 'RAG 用に表をチャンク分割する良い方法はどれですか？', o: ['1 行につき 1 チャンクにし、各チャンクにヘッダーを繰り返す', '表を捨ててテキストだけを残す', '数値 1 つにつき 1 チャンク', '表を画像に変換する'], a: 0,
        why: 'これで各行のチャンクが単独で意味をなします：「Region: South | Q1: 95 | Q2: 80」。表全体の要約チャンクを 1 つ加えるチームも多くあります。' },
      { q: 'PDF 内のグラフを検索可能にするにはどうしますか？', o: ['できない', 'ビジョンモデルにテキストのキャプションを書かせ、キャプションを埋め込み、画像へのリンクを保持する', 'ファイル名を埋め込む', 'チャンクサイズを大きくする'], a: 1,
        why: 'テキスト検索にはテキストが必要です。キャプションはグラフを言葉で説明し、画像へのリンクがあれば後で表示や再確認ができます。' },
      { q: 'ユーザーが Q2 列の合計を求めています。最も信頼できる方法はどれですか？', o: ['モデルに暗算で足させる', '表を構造化データとして保持し、コードで合計を計算する', 'より多くのチャンクを検索する', '先に数値を丸める'], a: 1,
        why: 'モデルは計算、特に多数の数値の計算でミスをすることがあります。保存した表に対するコードなら正確です：140 + 80 + 75 = 295。' }
    ],
    tryit: {
      task: '<code>table_chunks(table, page)</code> を書いてください。表（1 行目 = ヘッダー）を、ヘッダーを繰り返した 1 行 1 チャンクのテキストに変換します：<code>"Region: South | Q1: 95 | Q2: 80"</code>。<code>(text, page)</code> のペアのリストを返します。その後、同じ表から Q2 の合計をコードで計算してください。',
      hint: '<code>zip(header, row)</code> と <code>" | ".join(...)</code> を使います。合計は <code>sum(row[2] for row in table[1:])</code> です。',
      solution: [
        'TABLE = [["Region", "Q1", "Q2"],',
        '         ["North", 120, 140],',
        '         ["South", 95, 80],',
        '         ["West", 60, 75]]',
        '',
        'def table_chunks(table, page):',
        '    head = table[0]',
        '    out = []',
        '    for row in table[1:]:',
        '        text = " | ".join(f"{h}: {v}" for h, v in zip(head, row))',
        '        out.append((text, page))',
        '    return out',
        '',
        'for c in table_chunks(TABLE, page=3):',
        '    print(c)          # (\'Region: South | Q1: 95 | Q2: 80\', 3) ...',
        'print(sum(row[2] for row in TABLE[1:]))   # 295'
      ].join('\n'),
      lang: 'python'
    }
  },

  'long-context-vs-rag': {
    quiz: [
      { q: '60k トークンの契約書、200k トークンのウィンドウ、質問は合計 10 件。妥当な選択はどれですか？', o: ['RAG（常に）', 'ロングコンテキスト：収まり、これだけ少ない質問なら費用も小さい', 'どちらでもない（契約書を 10 ファイルに分割する）', '契約書でモデルをファインチューニングする'], a: 1,
        why: 'ウィンドウの 30% に収まり、仮の価格で 10 件の質問は約 $1.80 です。モデルはすべての条項を見るので、検索による取りこぼしがありません。' },
      { q: '同じ契約書に 1 日 1,000 件の質問が来ます。ロングコンテキストは質問ごとに 60k トークン、RAG は 3k トークンを送ります。RAG は何倍安いですか？', o: ['2×', '10×', '20×', '同じ'], a: 2,
        why: '60,000 / 3,000 = 20。入力トークンは呼び出しのたびに課金されるため、毎回文書全体を読み直すとすぐに費用がかさみます。' },
      { q: '社内 Wiki が 3.6M トークン、ウィンドウが 200k です。ここから何が言えますか？', o: ['それでも 1 回の呼び出しで送る', '18× 大きすぎるので、先に検索（または要約）する必要がある', 'temperature を下げる', 'より小さな埋め込みを使う'], a: 1,
        why: '3,600,000 / 200,000 = 18。収まらないので、何を送るかを RAG が選びます。' },
      { q: '「lost in the middle」は何について警告していますか？', o: ['インデックス作成中に失われたチャンク', '非常に長いプロンプトの中ほどにある事実は、モデルが見落としやすい', '呼び出し中に落ちたネットワークパケット', '中規模のモデルは性能が劣る'], a: 1,
        why: 'モデルは長い入力の最初と最後を中ほどよりうまく使う傾向があるため、ウィンドウを詰め込みすぎると重要な事実が埋もれることがあります。' }
    ],
    tryit: {
      task: '<code>plan(corpus, questions, window=200_000, k=5, chunk=600)</code> を書いてください。コーパスが収まらないか、質問が 100 件を超える場合は <code>"rag"</code>、それ以外は <code>"long"</code> を返します。次に <code>cost(tokens, questions, price=3 / 1_000_000)</code> を書き、レッスンの 3 つのケースについてプランと費用を表示してください。',
      hint: '質問あたりのトークン数は、RAG では <code>k * chunk</code>、ロングコンテキストではコーパス全体です。費用 = 質問あたりのトークン数 × 質問数 × 価格。',
      solution: [
        'def plan(corpus, questions, window=200_000, k=5, chunk=600):',
        '    if corpus > window or questions > 100:',
        '        return "rag", k * chunk',
        '    return "long", corpus',
        '',
        'def cost(tokens, questions, price=3 / 1_000_000):',
        '    return tokens * questions * price',
        '',
        'for corpus, questions in [(60_000, 10), (60_000, 1_000), (3_600_000, 1_000)]:',
        '    mode, per_q = plan(corpus, questions)',
        '    print(mode, f"${cost(per_q, questions):.2f}")',
        '# long $1.80 · rag $9.00 · rag $9.00'
      ].join('\n'),
      lang: 'python'
    }
  }
});
