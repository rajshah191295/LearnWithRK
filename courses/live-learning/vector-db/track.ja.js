/* Vector Databases track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '基本の考え方',
      rows: [
        ['埋め込み', 'モデルがテキストや画像から作る固定長のベクトル。意味が似ていれば近いベクトル'],
        ['ベクトルデータベース', 'ベクトルを ID とメタデータと一緒に保存し、最も近いものを速く見つける'],
        ['kNN', 'クエリベクトルに最も近い k 個'],
        ['総当たり（flat）', 'すべてのベクトルを採点：正確で recall 100%、コストはクエリごとに N × d'],
        ['同じモデルの規則', 'クエリと文書は同じモデルとバージョンで埋め込む']
      ]
    },
    {
      h: '類似度の指標',
      rows: [
        ['コサイン', '角度だけ。−1 から 1。大きいほど似ている'],
        ['内積', '角度 × 長さ。単位ベクトルではコサインと同じ'],
        ['L2（ユークリッド）', '直線距離。小さいほど似ている'],
        ['正規化', 'v / |v|。するとコサイン、内積、L2 の順位が同じになる（L2² = 2 − 2·cos）'],
        ['pgvector operators', '<code>&lt;-&gt;</code> L2 · <code>&lt;#&gt;</code> 負の内積 · <code>&lt;=&gt;</code> コサイン距離']
      ]
    },
    {
      h: 'インデックスと調整',
      rows: [
        ['IVF', 'k-means のセル。最も近い nprobe 個のセルを探す'],
        ['HNSW', '階層グラフ、貪欲な移動。つまみは M、ef_construction、ef_search'],
        ['Recall@k', '|真の top-k ∩ 返った top-k| ÷ k。総当たりと比べて測る'],
        ['ゴールデンセット', '代表的な固定クエリ。変更のたびに流し直す'],
        ['設定を選ぶ', 'recall の目標とレイテンシーの SLO を満たす最も安い設定']
      ]
    },
    {
      h: '検索の品質',
      rows: [
        ['フィルター付き検索', 'メタデータの絞り込みは検索の後ではなく中で行う'],
        ['選択率', 'とても絞り込みの強い条件 → 小さな部分集合を正確に走査'],
        ['ハイブリッド検索', 'キーワード（BM25）+ ベクトル。RRF で統合：Σ 1 / (60 + rank)'],
        ['リランキング', '広く取り（例：50 件）、クロスエンコーダーで再ランキングし、上位数件を残す']
      ]
    },
    {
      h: 'スケールと運用',
      rows: [
        ['メモリ', 'N × d × バイト数 × インデックスのオーバーヘッド × レプリカ数'],
        ['PQ', '部分 → 1 バイトのセントロイド ID。例：3,072 B → 96 B（32 倍）。候補リストを再スコア'],
        ['シャーディング', 'データを分割。すべてのクエリを分散・集約。最も遅いシャードがレイテンシーを決める'],
        ['レプリカ', 'スループットとフェイルオーバーのためのコピー。遅いリクエストはヘッジする'],
        ['削除', '圧縮までは墓石。削除済みの割合で通知'],
        ['モデルの更新', '新しいインデックスに再埋め込みし、試験し、エイリアスを切り替え、古い方を残す']
      ]
    },
    {
      h: 'マルチテナントのチェックリスト',
      rows: [
        ['テナントの出どころ', '署名付き認証トークンから。リクエスト本文からは決して取らない'],
        ['強制', 'サーバー側の 1 つの層が条件を付ける。テナントなし → 拒否'],
        ['テスト', 'テナント A が決してテナント B を見られないことを確かめる CI テスト'],
        ['配置', '小さなテナントは共有 + 条件。大きい・規制のあるテナントは専用インデックス']
      ]
    }
  ],
  project: {
    title: '小さなベクトル検索エンジンを作る',
    intro: 'Python の標準ライブラリだけで、PaperKite のヘルプセンター向けの小さなベクトル検索エンジンを作ります：代わりの埋め込み、正確な検索、絞り込み、IVF インデックス、recall のレポート。トラックのすべてのトレードオフを 200 行以内で体験できます。',
    steps: [
      '<b>埋め込みと正規化。</b>スターターの <code>embed()</code>（モデルの代わりのハッシュ）を 30 本の短いヘルプ記事に使い、ID、テキスト、言語、単位ベクトルを保存します。',
      '<b>正確な検索。</b>ヒープを使って <code>knn(q, k)</code> を書きます。これが正解データです。',
      '<b>絞り込み。</b><code>where={"lang": "ja"}</code> を加えます。top-k の後絞り込みと、走査中の絞り込みを比べます。',
      '<b>IVF インデックス。</b>セントロイドを 4 つ選び（簡単な k-means を数回）、各ベクトルをリストに振り分け、最も近い <code>nprobe</code> 個のリストを探します。',
      '<b>recall のレポート。</b>10 個のゴールデンクエリについて、nprobe = 1、2、4 での recall@5 と計算した距離の数を表示します。',
      '<b>ハイブリッド。</b>キーワードのスコア（共通する単語の数）を加え、RRF（k = 60）でベクトルの順位と統合します。',
      '<b>更新。</b>墓石による upsert と削除に対応し、リストを作り直す <code>compact()</code> を加えます。'
    ],
    starter: [
      '# Tiny vector search · standard library only',
      'import hashlib, heapq, math',
      '',
      'DIM = 64',
      '',
      'def embed(text):',
      '    """Stand-in for a model: hash word trigrams into DIM buckets."""',
      '    v = [0.0] * DIM',
      '    words = text.lower().split()',
      '    for w in words:',
      '        for i in range(max(1, len(w) - 2)):',
      '            h = int(hashlib.md5(w[i:i + 3].encode()).hexdigest(), 16)',
      '            v[h % DIM] += 1.0',
      '    n = math.sqrt(sum(x * x for x in v)) or 1.0',
      '    return [x / n for x in v]          # unit length',
      '',
      'def dot(a, b):',
      '    return sum(x * y for x, y in zip(a, b))',
      '',
      'DOCS = [  # (id, lang, text)',
      '    (1, "en", "how to get a refund for my order"),',
      '    (2, "en", "reset a forgotten password"),',
      '    (3, "en", "track where my parcel is"),',
      '    (4, "ja", "refund policy for japan customers"),',
      '    (5, "ja", "password reset for japan accounts")]',
      'INDEX = [(i, lang, embed(t)) for i, lang, t in DOCS]',
      '',
      'def knn(q, k=3):',
      '    qv = embed(q)',
      '    return heapq.nlargest(k, ((round(dot(qv, v), 3), i) for i, _, v in INDEX))',
      '',
      'print(knn("money back on an order"))   # TODO: steps 3-7'
    ].join('\n'),
    done: [
      '<code>knn()</code> がすべてのスコアを並べ替えた場合と同じ ID を返す。',
      '一致する文書が k 件あれば、絞り込み検索は常に k 件を返す。',
      'nprobe を 1 → 2 → 4 にすると、recall が上がり作業量も増えることがレポートでわかる。',
      'ハイブリッド検索で、正確なコードを含む記事があいまいな記事より上に来る。',
      '削除と <code>compact()</code> の後、削除した ID は決して現れず、削除済みの数は 0 になる。'
    ],
    stretch: [
      '簡単な HNSW 風のグラフ（1 層、候補リスト付きの貪欲な移動）を加え、IVF と比べる。',
      '8 ビットのスカラー量子化を加え、節約したメモリと失った recall を測る。',
      'インデックスにモデル ID を保存し、別のバージョンの <code>embed()</code> からのクエリを拒否する。',
      'インデックスを 3 つに分割し、分散・集約で結果をまとめる。'
    ]
  }
};
