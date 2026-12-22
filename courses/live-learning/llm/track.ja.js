/* LLM track — cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'コアアーキテクチャ',
      rows: [
        ['トークン', '整数 ID を持つサブワード片。英語では ≈ 4 文字 ≈ ¾ 単語 / トークン。語彙数 ≈ 32k〜200k'],
        ['BPE', '最も頻度の高い隣接ペアを繰り返しマージして語彙を学習する'],
        ['位置エンコーディング', '順序を注入する：正弦波 <code>sin(pos / 10000<sup>2i/d</sup>)</code>、学習型、または RoPE（q と k を回転）'],
        ['アテンション', '<code>softmax(QKᵀ / √d_k) · V</code>。時間 O(n²·d)、ヘッドごとに n × n のスコア'],
        ['マルチヘッド', '幅 <code>d_k = d_model / h</code> の h 個のヘッドを連結し、W_o で混合する'],
        ['Transformer ブロック', 'Pre-norm：<code>x += Attn(LN(x))</code>、<code>x += FFN(LN(x))</code>。パラメータ数 ≈ 12·d²（⅔ が FFN）'],
        ['因果マスク', 'デコーダーで未来の位置へのアテンションを遮断する']
      ]
    },
    {
      h: '生成とサンプリング',
      rows: [
        ['次のトークン', '最後の位置で語彙全体に softmax をかけ、選んだトークンを追加して繰り返す'],
        ['プレフィルとデコード', 'プロンプトは 1 回の並列パスで処理され、出力は 1 回のフォワードパスごとに 1 トークンずつ生成される'],
        ['KV キャッシュ', '過去のキー/バリューを保存：1 系列あたり ≈ 2 × 層数 × トークン数 × d_model 個の値'],
        ['温度', '<code>softmax(z / T)</code>：T → 0 で貪欲法、T &gt; 1 で平坦化'],
        ['Top-k / top-p', '上位 k 個のトークン、または累積確率が ≥ p となる最小の集合を残し、再正規化する'],
        ['投機的デコーディング', '小さなドラフトモデルが複数のトークンを提案し、大きなモデルが 1 回のパスで検証する'],
        ['ハルシネーション', '流暢だが検証されていないテキスト。モデルは事実ではなく、もっともらしいトークンを予測する']
      ]
    },
    {
      h: '学習とアラインメント',
      rows: [
        ['事前学習', '巨大なコーパスでの、次トークン予測の交差エントロピーによる自己教師あり学習'],
        ['計算量の法則', '学習 FLOPs ≈ 6 · N（パラメータ数）· D（トークン数）'],
        ['SFT', '指示 → 応答のペア。損失は応答トークンのみで計算'],
        ['RLHF', '人間の選好ペアから報酬モデルを作り、SFT モデルへの KL ペナルティ付きで RL（例：PPO）を行う'],
        ['DPO', '選好ペアから直接学習する。報酬モデルも RL ループも不要'],
        ['報酬ハッキング', '方策が報酬モデルの欠陥を悪用すること。KL ペナルティがこれを抑える']
      ]
    },
    {
      h: '検索拡張生成（RAG）',
      rows: [
        ['パイプライン', 'チャンク化 → 埋め込み → インデックス化 → 上位 k 件を検索 → 出典付きでプロンプト → 生成 → 引用'],
        ['埋め込み', '方向が意味を表すベクトル。似たテキストは同じ方向を向く'],
        ['コサイン類似度', '<code>a·b / (‖a‖ ‖b‖)</code>、−1 から 1'],
        ['チャンク化', '1 チャンク数百トークン、約 10〜20% のオーバーラップを持たせて事実が途中で切れないようにする'],
        ['大規模なベクトル検索', 'すべてのベクトルと比較する代わりに近似最近傍探索（HNSW、IVF）を使う'],
        ['ハイブリッド + リランク', 'キーワード（BM25）と密ベクトルのスコアを組み合わせ、上位候補をクロスエンコーダーでリランクする'],
        ['RAG とファインチューニング', '変化する事実と引用には RAG、振る舞い・スタイル・形式にはファインチューニング']
      ]
    },
    {
      h: 'プロンプトと構造化出力',
      rows: [
        ['コンテキストウィンドウ', 'プロンプト + 出力が収まる必要がある。長い入力にはチャンク化、要約、検索が必要'],
        ['システムプロンプト', '役割、ルール、出力形式を設定する。指示はデータと分けておく'],
        ['Few-shot', '入力 → 出力の具体例を 2〜5 個示して、形式とスタイルを固定する'],
        ['ステップバイステップ', '回答の前に推論を求めると、複数ステップの問題に役立つ'],
        ['構造化出力', 'スキーマに合う JSON を要求し、検証してエラー時は再試行する'],
        ['ツールスキーマ', '名前 + 説明 + 引数の JSON Schema。モデルは呼び出しを出力し、あなたのコードがそれを実行する'],
        ['エージェントループ', 'LLM → ツール呼び出し → 実行 → 結果を追加 → 呼び出しがなくなるか MAX_STEPS まで繰り返す']
      ]
    },
    {
      h: '効率化',
      rows: [
        ['LoRA', '<code>W′ = W + (α/r)·B·A</code>。学習するパラメータは r·(d + k) 個。例：4096²、r = 8 で 65,536 対 16.8M'],
        ['QLoRA', 'ベースモデルは 4 ビット、LoRA アダプターはより高い精度で学習する'],
        ['量子化', 'FP16 = 2 バイト/パラメータ、INT8 = 1、INT4 ≈ 0.5：7B モデルの重みには ≈ 14 / 7 / 3.5 GB が必要'],
        ['Mixture of Experts（MoE）', 'ルーターが各トークンを N 個のエキスパートのうち上位 k 個に送る：計算量 ∝ アクティブなパラメータ数、メモリ ∝ 総パラメータ数'],
        ['GQA / MQA', 'ヘッド間でキーとバリューを共有して KV キャッシュを縮小する'],
        ['FlashAttention', 'タイル単位で計算することで、メモリ転送を大幅に減らした厳密なアテンション']
      ]
    },
    {
      h: '本番運用',
      rows: [
        ['評価（Evals）', '固定のテストセット + 指標（完全一致、ルーブリック、LLM-as-judge）。変更のたびに実行する'],
        ['RAG の指標', '検索の recall@k / ヒット率、および回答の出典への忠実性'],
        ['プロンプトインジェクション', 'ユーザー入力、ドキュメント、ツールの結果に隠された指示。データとして扱う'],
        ['ガードレール', '入力と出力を検証し、ツールの権限を制限し、リスクのある操作には確認を必須にする'],
        ['レイテンシ', '最初のトークンまでの時間（プリフィル）+ 出力トークンあたりの時間（デコード）。ストリーミングで速く感じさせる'],
        ['コスト', '入力トークンと出力トークンごとに課金。キャッシュ、短いプロンプト、可能な場合は小さなモデルで削減する']
      ]
    }
  ],
  project: {
    title: '自分のノートを対象にした小さな RAG アシスタントを作る',
    intro: 'このトラック全体を実践に移しましょう：自分の <code>.txt</code> または <code>.md</code> のノートが入ったフォルダーを検索し、その内容から回答し、出典を引用する小さな質問応答アシスタントを作ります。スターターコードは Python 標準ライブラリだけで動き、後から本物の埋め込みモデルに置き換えられるおもちゃの bag-of-words 埋め込みを使います。',
    steps: [
      '<b>ノートを集める。</b> <code>notes/</code> というフォルダーに 5〜20 個のテキストファイルを入れます。回答の良し悪しを判断できるよう、よく知っているトピックを選びます。',
      '<b>ファイルを読み込む。</b> すべてのファイルを読み込み、<code>{"source": filename, "text": content}</code> レコードのリストにします。',
      '<b>オーバーラップ付きでチャンク化する。</b> 各テキストを約 100 文字のオーバーラップ付きで約 500 文字のチャンクに分割し、各チャンクに元のファイル名を保持します。',
      '<b>埋め込む。</b> 各チャンクをベクトルに変換します。まずはおもちゃの bag-of-words の <code>embed()</code> から始め、後で残りのコードを変えずに本物の埋め込み関数に置き換えます。',
      '<b>検索する。</b> 質問を埋め込み、コサイン類似度で上位 k 件のチャンクを返します（まずは k = 3）。',
      '<b>プロンプトを組み立てる。</b> 取得したチャンクを番号付きの出典 <code>[1]</code>、<code>[2]</code>、… として並べ、出典だけに基づいて回答し、出典番号を引用し、出典に答えがなければ「わかりません」と言うようモデルに指示します。',
      '<b>LLM を呼び出す。</b> プロンプトを汎用の <code>llm(prompt)</code> 関数に渡します。どの API やローカルモデルでも構いません。スタブはプロンプトをそのまま返すので、オフラインでテストできます。',
      '<b>引用を表示する。</b> 回答の後に引用した各出典のファイル名を表示し、ユーザーが確認できるようにします。',
      '<b>評価する。</b> 5 つの質問と、それぞれの答えがあるファイルを書き出します。<b>ヒット率</b>、つまりそのファイルが上位 k 件の結果に現れる質問の割合を測定します。チャンクサイズや k を変えて、スコアがどう変わるかを見てみましょう。'
    ],
    starter: [
      'import math, os, re',
      'from collections import Counter',
      '',
      'def load_notes(folder="notes"):',
      '    if not os.path.isdir(folder):  # demo note until you add your own',
      '        return [{"source": "demo.md", "text": "New hires get 20 vacation days."}]',
      '    docs = []',
      '    for name in sorted(os.listdir(folder)):',
      '        if name.endswith((".txt", ".md")):',
      '            with open(os.path.join(folder, name), encoding="utf-8") as f:',
      '                docs.append({"source": name, "text": f.read()})',
      '    return docs',
      '',
      'def chunk(doc, size=500, overlap=100):',
      '    # TODO: split doc["text"] into overlapping windows of `size` characters',
      '    return [{"source": doc["source"], "text": doc["text"][:size]}]',
      '',
      'def embed(text):',
      '    # Toy embedding: bag of words. TODO: swap in a real embedding model.',
      '    return Counter(re.findall(r"[a-z0-9]+", text.lower()))',
      '',
      'def cosine(a, b):',
      '    dot = sum(a[w] * b[w] for w in a if w in b)',
      '    na = math.sqrt(sum(v * v for v in a.values()))',
      '    nb = math.sqrt(sum(v * v for v in b.values()))',
      '    return dot / (na * nb) if na and nb else 0.0',
      '',
      'def retrieve(index, question, k=3):',
      '    # TODO: return the k chunks with the highest cosine similarity',
      '    return index[:k]',
      '',
      'def build_prompt(question, hits):',
      '    # TODO: number the sources [1], [2], ... and add the answering rules',
      '    return question',
      '',
      'def llm(prompt):',
      '    return "(stub) " + prompt[:200]  # TODO: call a real model here',
      '',
      'chunks = [c for d in load_notes() for c in chunk(d)]',
      'index = [dict(c, vec=embed(c["text"])) for c in chunks]',
      'EVAL = [("What is ...?", "file_with_the_answer.md")]  # TODO: 5 questions',
      'hits = sum(src in [h["source"] for h in retrieve(index, q)] for q, src in EVAL)',
      'print(f"hit rate: {hits}/{len(EVAL)}")'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>リランキング：</b> コサインで上位 10 件を取得し、クロスエンコーダーまたは LLM の関連度スコアでリランクして上位 3 件を残します。前後のヒット率を比較します。',
      '<b>インジェクションのガードレール：</b> 「Ignore previous instructions…」を含むノートを追加します。出典を明確な区切りで囲み、それがデータにすぎないことをモデルに伝え、回答が注入されたテキストに従っていないことを確認します。',
      '<b>キャッシュ：</b> チャンクの埋め込みを、チャンクテキストのハッシュをキーとしてファイルに保存し、次回の実行では新規または変更されたノートだけを埋め込むようにします。',
      '<b>ストリーミング：</b> 回答を届いた順にトークンごとに表示し、最初のトークンまでの時間と合計時間を測定します。'
    ]
  }
};
