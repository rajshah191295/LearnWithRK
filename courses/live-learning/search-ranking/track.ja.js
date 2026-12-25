/* Search & Ranking track: cheat sheet + mini project (rendered by renderResource in player.js).
 * All products and figures are fictional examples for teaching. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'インデックスと解析',
      rows: [
        ['転置インデックス', '語 → 文書 ID の昇順のポスティングリスト (フレーズ用に位置も)'],
        ['文書頻度', 'ポスティングリストの長さ: その語を含む文書の数'],
        ['アナライザー', '正規化 (NFKC) → 小文字化 → 分割 → フィルター / 語幹処理。インデックスとクエリで同じ処理'],
        ['日本語のテキスト', '空白なし: 形態素解析器 (MeCab、Sudachi、Kuromoji) と文字バイグラムを併用'],
        ['AND / OR / フレーズ', 'ポスティングリストの共通部分 / 和集合 / 隣り合う位置の確認']
      ]
    },
    {
      h: 'スコアリング',
      rows: [
        ['TF-IDF', 'Σ tf × ln(N / df): 珍しい語ほど重いが、生の tf は詰め込みに弱い'],
        ['BM25 の idf', 'ln(1 + (N − df + 0.5) / (df + 0.5))。負にならない'],
        ['BM25 の tf の部分', 'tf · (k1 + 1) / (tf + k1 · (1 − b + b · |D| / avgdl))。既定値 k1 = 1.2, b = 0.75'],
        ['フィールドブースト', '商品名、ブランド、カテゴリーに説明より大きな重みを付ける。例: title^3'],
        ['スコアは相対的', 'BM25 のスコアは 1 つのクエリ内で結果を順位付けするもの。クエリ間で比べない']
      ]
    },
    {
      h: '関連度を測る',
      rows: [
        ['評価セット', 'グレード付きの結果を持つクエリ群。評価の前に複数のランカーの結果をプールする'],
        ['Precision@k / Recall@k', '上位 k 件中の関連あり ÷ k / 上位 k 件中の関連あり ÷ 関連ありの総数'],
        ['MRR', '最初の関連ありの結果の 1 ÷ 順位の平均。「正解が 1 つ」のクエリ向け'],
        ['nDCG@k', 'Σ (2^grade − 1) / log₂(rank + 1) を理想の順の DCG で割る。0〜1'],
        ['調整のループ', 'つまみを 1 つ変える → 評価済みクエリで測る → 指標が支持するものだけ残す']
      ]
    },
    {
      h: '意味検索とハイブリッド検索',
      rows: [
        ['埋め込み', 'テキストのベクトル。意味が近い → 方向が近い'],
        ['コサイン類似度', 'a · b ÷ (|a| × |b|)。1 = 同じ方向'],
        ['ANN (HNSW)', '高速な近似最近傍。少しの再現率と引き換えに速さを得る'],
        ['RRF', 'リスト全体で Σ 1 ÷ (k + rank)、k = 60。順位で統合し、スコアの尺度合わせは不要'],
        ['再ランキングのカスケード', '安価な検索 (1,000) → LTR モデル (100) → クロスエンコーダー (10)']
      ]
    },
    {
      h: '本番での検索の運用',
      rows: [
        ['A/B テスト', 'ユーザー単位で分ける。サンプル比率を確かめる。指標と期間は事前に決める'],
        ['有意性', '2 標本の比率の z 検定: |z| > 1.96 ≈ 5% 水準で有意 (両側)'],
        ['ガードレール', 'p95 レイテンシ、ゼロ件率、エラー、売上は悪化してはいけない'],
        ['ゼロ件率', '安価で早い健康のサイン。アラートを設定し、失敗したクエリを見る'],
        ['クリックのバイアス', '閲覧傾向スコアでクリックを補正 (1 ÷ p、上限付き)。探索も少し残す']
      ]
    }
  ],
  project: {
    title: '測れる小さな商品検索エンジン',
    intro: 'Python の標準ライブラリだけで、架空のお店の小さな検索エンジンを作ります: アナライザー、転置インデックス、BM25 のランキング。次に評価セットで nDCG を測り、ある調整が本当に効くことを証明します。',
    steps: [
      '<b>解析。</b> <code>analyse(text)</code> を書く: NFKC、小文字化、英数字以外で分割、末尾の「s」を取る小さなステマー。',
      '<b>インデックス。</b> <code>index[term] = {doc_id: tf}</code> を作り、各文書のフィールド (title、desc) ごとの長さを保存する。',
      '<b>順位付け。</b> k1 = 1.2、b = 0.75 でフィールドごとの BM25 を実装し、<code>w_title × title + desc</code> でフィールドをまとめる。',
      '<b>評価。</b> スターターの <code>JUDGED</code> のグレード (0〜3) を使い、<code>ndcg_at(ranking, grades, k)</code> を書く。',
      '<b>測定。</b> 商品名の重み 1, 2, 3, 5 について、評価済みの全クエリでの nDCG@5 の平均を表示する。最良の平坦な範囲から 1 つ選ぶ。',
      '<b>守り。</b> <code>golden_queries()</code> のチェックを加える: 評価済みのクエリはどれも少なくとも 1 件を返し、全角の入力は通常の入力と同じ 1 位の結果を返すこと。'
    ],
    starter: [
      'import math, re, unicodedata',
      '',
      'DOCS = {  # fictional catalogue: id -> (title, description)',
      '    1: ("Waterproof rain jacket", "Light jacket with taped seams for city rain"),',
      '    2: ("Trail shell", "Waterproof, breathable shell for trail running in wet weather"),',
      '    3: ("Packable jacket", "Folds into its own pocket; water-resistant finish"),',
      '    4: ("Jacket hanger", "Wide wooden hanger for coats and jackets"),',
      '    5: ("Trail running shoes", "Grippy shoes for muddy trails"),',
      '    6: ("Waterproof trail shoes", "Membrane keeps feet dry on wet trails"),',
      '    7: ("Wool socks", "Warm socks for hiking and running"),',
      '}',
      'JUDGED = {  # query -> {doc_id: grade 0-3}; unlisted docs count as 0',
      '    "waterproof jacket": {1: 3, 2: 2, 3: 2, 4: 0},',
      '    "trail shoes": {5: 3, 6: 3, 7: 1},',
      '    "waterproof shoes": {6: 3, 5: 1},',
      '}',
      '',
      'def analyse(text):',
      '    raise NotImplementedError  # step 1',
      '',
      'def search(query, w_title=1.0, k=5):',
      '    raise NotImplementedError  # steps 2-3: return a list of doc ids',
      '',
      'def ndcg_at(ranking, grades, k=5):',
      '    raise NotImplementedError  # step 4',
      '',
      'if __name__ == "__main__":',
      '    for w in (1, 2, 3, 5):',
      '        scores = [ndcg_at(search(q, w), g) for q, g in JUDGED.items()]',
      '        print(w, round(sum(scores) / len(scores), 3))'
    ].join('\n'),
    done: [
      '<code>analyse("ＷＡＴＥＲＰＲＯＯＦ Jackets!")</code> が <code>analyse("waterproof jacket")</code> と同じトークンを返す。',
      '少なくとも 1 つの商品名の重みで、<code>search("waterproof jacket")</code> が文書 1、2、3 をハンガーより上に返す。',
      '商品名の重み 1, 2, 3, 5 での nDCG@5 の平均が表示され、どれをなぜ選んだか説明できる。',
      'ゴールデンクエリのチェックが通り、クエリ側から NFKC を外すと失敗する。'
    ],
    stretch: [
      '位置付きインデックスを加え、<code>"trail shoes"</code> のような引用符付きのフレーズクエリに対応する。',
      '各文書とクエリに 2 次元の簡易ベクトルを加え、BM25 とベクトルの結果を RRF (k = 60) で統合して nDCG を比べる。',
      '評価済みクエリを 10 件追加して調整用と検証用に分け、選んだ重みが検証用セットでも勝つか確かめる。'
    ]
  }
};
