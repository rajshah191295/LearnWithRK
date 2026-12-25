/* Vector Databases track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons.
 * Numbers come from the lessons; prices are example prices. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'choosing-a-store': {
    quiz: [
      { q: 'pgvector で<b>コサイン距離</b>の順に並べる演算子はどれですか？', o: ['<code>&lt;-&gt;</code>', '<code>&lt;#&gt;</code>', '<code>&lt;=&gt;</code>', '<code>@@</code>'], a: 2,
        why: '<code>&lt;=&gt;</code> はコサイン距離、<code>&lt;-&gt;</code> は L2 距離、<code>&lt;#&gt;</code> は負の内積です。<code>@@</code> は Postgres の全文検索の照合です。' },
      { q: 'Hikari Support の評価は pgvector 48、専用ストア 31 でした。スケールの重みを 2 から 5 に上げると 57 対 46。何がわかりますか？', o: ['判断は頑健：スケールがずっと重要でも結論は変わらない', 'スコアが間違っている', '専用ストアに切り替えるべき', '重みは関係ない'], a: 0,
        why: '感度分析では不確かな重みを変えて、勝者が変わるかを見ます。今回は変わりませんでした。' },
      { q: 'Postgres の横に別のベクトルデータベースを置くと、見えにくい継続コストは何ですか？', o: ['ベクトルの精度が下がる', 'SQL が動かなくなる', 'メタデータを保存できない', '同期の維持：挿入・更新・削除をすべて両方のシステムに届ける必要がある'], a: 3,
        why: 'ストアが 2 つになると同期の仕組みが必要になり、守り、監視し、バックアップするシステムも 1 つ増えます。' },
      { q: '判断記録に見直しの条件（「20M ベクトル超」など）を書くのはなぜですか？', o: ['文書を長くするため', '感覚ではなく、合意した事実に基づいて選択を見直すため', 'pgvector は 20M ベクトルを超えられないから', 'データベースのベンダーを満足させるため'], a: 1,
        why: '条件は事前に合意した例としてのしきい値です。将来の議論を測定に変えます。' }
    ],
    tryit: {
      task: '重み付き合計 2 つと勝者を返す <code>decide(criteria)</code> を書いてください。次に「scale to 50M vectors」の重みを 1 から 10 まで変え、専用ストアが勝つ最初の重み（あれば）を表示します。',
      hint: '各選択肢の合計 = Σ 重み × スコア。dict をコピーし、重みを 1 つ変えて計算し直します。',
      solution: [
        'CR = {"ops": (3, 5, 2), "joins": (3, 5, 2), "scale": (2, 3, 5),',
        '      "features": (1, 2, 5), "skills": (2, 5, 2)}',
        'def decide(c):',
        '    pg = sum(w * a for w, a, _ in c.values())',
        '    dd = sum(w * b for w, _, b in c.values())',
        '    return pg, dd, "pgvector" if pg >= dd else "dedicated"',
        'print(decide(CR))              # (48, 31, \'pgvector\')',
        'for w in range(1, 11):',
        '    c = dict(CR, scale=(w, 3, 5))',
        '    if decide(c)[2] == "dedicated":',
        '        print("flips at", w); break',
        'else:',
        '    print("never flips up to 10")   # gap shrinks 2 per step: still 1 at 10'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sizing-cost': {
    quiz: [
      { q: '1,024 個の float32 からなるベクトル 20,000,000 本は、オーバーヘッド前で何 GB ですか？', o: ['20.48 GB', '40.96 GB', '81.92 GB', '163.84 GB'], a: 2,
        why: '20M × 1,024 × 4 バイト = 81,920,000,000 バイト = 81.92 GB。' },
      { q: 'オーバーヘッド ×1.5、レプリカ 2 つで合計 245.76 GB です。1 ノードで 48 GB 使えるとき、何ノード必要ですか？', o: ['5', '6', '7', '10'], a: 1,
        why: '245.76 ÷ 48 = 5.12。0.12 ノードは買えないので、切り上げて 6。' },
      { q: 'float32 から float16 にすると RAM はどうなりますか？', o: ['半分になる', '4 分の 1 になる', '変わらない', '2 倍になる'], a: 0,
        why: 'float16 は 1 つの数に 4 バイトではなく 2 バイトを使います。レッスンでは 245.76 GB → 122.88 GB、6 ノード → 3。' },
      { q: 'PQ が最安（月 $381）で recall 0.95、float16 は $1,095 で recall 0.98。目標は 0.95 です。まず float16 を推奨したのはなぜですか？', o: ['PQ は実在しないから', 'float16 の方が常に安いから', 'recall は関係ないから', 'PQ は目標ぎりぎりなので、PQ を試す間は float16 で安全の余裕を残すため'], a: 3,
        why: 'しきい値ぎりぎりの選択には変動の余地がありません。安い方は切り替える前にコピーで試しましょう。' }
    ],
    tryit: {
      task: 'RAM（GB）とノード数を返す <code>plan(n, d, bytes_per_num, overhead, replicas, node_gb)</code> を書いてください。768 次元のベクトル 8,000,000 本を、float32 と float16、オーバーヘッド ×1.5、レプリカ 2 つ、48 GB ノードで見積もります。',
      hint: 'RAM = n × d × バイト数 × オーバーヘッド × レプリカ数 ÷ 1e9、ノード数 = ceil(RAM ÷ node_gb)。',
      solution: [
        'import math',
        'def plan(n, d, b, overhead=1.5, replicas=2, node_gb=48):',
        '    ram = n * d * b * overhead * replicas / 1e9',
        '    return round(ram, 2), math.ceil(ram / node_gb)',
        'print(plan(8_000_000, 768, 4))   # (73.73, 2)',
        'print(plan(8_000_000, 768, 2))   # (36.86, 1)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'stale-embeddings': {
    quiz: [
      { q: 'クエリのモデルが embed-v1 から embed-v2 に変わったのに、エラーが出なかったのはなぜですか？', o: ['エラーが無効になっていた', 'データベースがベクトルを変換した', 'デプロイが黙って失敗した', 'どちらのモデルも 768 個の数を返すので、すべての処理がまだ有効だった'], a: 3,
        why: '大きさは同じでも意味が違います。クエリとインデックスが同じモデルから来たかを確かめる仕組みがありませんでした。' },
      { q: '10:00 にデプロイ、13:40 にチケット急増、14:05 にロールバック。影響はどのくらい続きましたか？', o: ['3 時間 40 分', '25 分', '4 時間 05 分', '14 時間 05 分'], a: 2,
        why: '10:00 → 14:05 は 245 分 = 4 時間 05 分。検知だけで 3 時間 40 分かかりました。' },
      { q: 'すべての文書を新しいモデルに移す安全な方法は？', o: ['新しいモデルで新しいインデックスを作り、テストしてからエイリアスを切り替える', '稼働中のインデックスを上書きしながらその場で再埋め込みする', '新しい文書だけを新しいモデルで埋め込む', '両方のモデルを混ぜてベクトルを平均する'], a: 0,
        why: '並行インデックスなら古い方が応答を続け、ゴールデンセットで試せて（今回は 0.94）、1 手順でロールバックできます。' },
      { q: 'この障害を数分で捉えられた監視はどれですか？', o: ['CPU 使用率の通知', 'デプロイのたびのゴールデンセット recall 確認', 'ディスク容量の通知', 'エラー率の通知'], a: 1,
        why: '唯一の兆候は品質でした。既知のクエリを流すカナリアなら、recall が 0.92 から 0.11 に落ちるのを示せたはずです。' }
    ],
    tryit: {
      task: 'ガードを書いてください：<code>Index</code> は <code>model</code> を持ち、<code>search(index, query_model)</code> は両者が違えばエラーを出します。次に <code>reembed_minutes(docs, per_sec)</code> を書き、毎秒 800 件で 2,400,000 件の文書の場合を表示します。',
      hint: '検索前に 2 つのモデル ID を比べます。分 = docs ÷ per_sec ÷ 60。',
      solution: [
        'class Index:',
        '    def __init__(self, name, model):',
        '        self.name, self.model = name, model',
        'def search(index, query_model):',
        '    if query_model != index.model:',
        '        raise ValueError(f"{query_model} query on {index.model} index")',
        '    return f"searching {index.name}"',
        'docs_v1 = Index("docs_v1", "embed-v1")',
        'print(search(docs_v1, "embed-v1"))',
        'try:',
        '    search(docs_v1, "embed-v2")',
        'except ValueError as e:',
        '    print("blocked:", e)',
        'def reembed_minutes(docs, per_sec):',
        '    return docs / per_sec / 60',
        'print(reembed_minutes(2_400_000, 800))   # 50.0'
      ].join('\n'),
      lang: 'python'
    }
  },

  'multi-tenancy': {
    quiz: [
      { q: '検索 API はテナント ID をどこから取るべきですか？', o: ['リクエスト本文のフィールド', '認証済みの署名付きトークン', 'クエリ文字列のパラメーター', 'クエリの最初の単語'], a: 1,
        why: 'リクエストの中身は呼び出し側が変えられます。相手が誰かを証明するのは署名付きトークンです。' },
      { q: '新しいエンドポイントが共有インデックスでテナント条件を付け忘れました。正しい直し方は？', o: ['そのエンドポイントにだけ条件を足す', '大きいサーバーに移す', 'k を 1 に下げる', 'サーバー側の 1 つの層で条件を強制し、テナントのないクエリを拒否し、CI でテストする'], a: 3,
        why: '1 つのエンドポイントを直しても次が無防備です。強制する層とテストがあれば、条件を忘れることはできなくなります。' },
      { q: 'Hikari Support には小さなテナントが 1,180、大きなテナントが 20 あります。最適な構成は？', o: ['1,200 個の別々のインデックス', '全員で 1 つの共有インデックス、条件なし', '小さなテナントは条件を強制した共有インデックス、大きなテナントは専用インデックス', 'リージョンごとに 1 つのインデックス'], a: 2,
        why: '段階分けなら多数の小さなテナントのコストを抑え、騒がしい隣人になりうる重いテナントを隔離できます。' },
      { q: 'テナントが退会して削除を求めました。共有インデックスがテナント専用インデックスより大変なのはなぜですか？', o: ['条件で削除してから圧縮して墓石を消す必要がある。専用インデックスなら丸ごと消すだけ', '大変ではない', '共有インデックスは削除できない', '他のテナントをすべて再埋め込みする必要がある'], a: 0,
        why: '共有インデックスの削除は圧縮まで墓石を残します。専用インデックスを消せば一度にすべて消えます。' }
    ],
    tryit: {
      task: '<code>(id, tenant)</code> の行のリストに対する <code>search(docs, token, k)</code> を書いてください。テナントは <code>token</code> からだけ取り、テナントがなければ拒否し、そのテナントの最初の k 行を返します。テナント A のトークンでテナント B の行が返らないことを確かめるチェックも加えます。',
      hint: 'トークンにテナントがなければ <code>PermissionError</code> を出します。テナントをまたぐテストには <code>assert</code> を使います。',
      solution: [
        'DOCS = [("A-12", "A"), ("B-31", "B"), ("A-40", "A"),',
        '        ("C-08", "C"), ("A-07", "A")]',
        'def search(docs, token, k=3):',
        '    tenant = token.get("tenant")',
        '    if not tenant:',
        '        raise PermissionError("no tenant in token")',
        '    return [d for d in docs if d[1] == tenant][:k]',
        'res = search(DOCS, {"tenant": "A"})',
        'assert all(t == "A" for _, t in res), "cross-tenant leak!"',
        'print(res)   # A-12, A-40, A-07',
        'try:',
        '    search(DOCS, {})',
        'except PermissionError as e:',
        '    print("refused:", e)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
