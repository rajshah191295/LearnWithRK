/* RAG & Knowledge Systems track — cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'RAG の基本',
      rows: [
        ['RAG', '検索拡張生成：文書から文章を<b>検索</b>してプロンプトに入れ、それをもとに回答を<b>生成</b>する'],
        ['理由', 'モデルは非公開の文書や最近の文書を知らない。RAG は質問時にそれらを加え、確認できる出典も付ける'],
        ['パイプライン', '取り込み：解析 → チャンク化 → 埋め込み → インデックス化。クエリ：質問を埋め込み → 検索 →（リランク）→ チャンク付きのプロンプト → 回答'],
        ['プロンプトの形', '<code>SYSTEM + "Answer only from these sources:" + chunks + question</code>']
      ]
    },
    {
      h: 'チャンク化',
      rows: [
        ['チャンク', '文書の小さな断片で、単独で埋め込まれ検索されるもの（多くは 200–800 トークン）'],
        ['サイズのトレードオフ', '小さすぎると事実が文脈を失う。大きすぎるとノイズの多い一致とプロンプトのトークンの無駄が生じる'],
        ['重なる時間', '隣り合うチャンク間で少しテキストを重複させ、境界で切れた事実もどこかで丸ごと現れるようにする'],
        ['構造を考慮した分割', '見出し、段落、リスト項目で分割し、見出しをすべてのチャンクに含める']
      ]
    },
    {
      h: '埋め込みとベクトルインデックス',
      rows: [
        ['埋め込み', '意味を捉えた数値のベクトル。似たテキストは近いベクトルになる'],
        ['コサイン類似度', '<code>dot(a, b) / (|a| · |b|)</code>：1 = 同じ向き、0 = 無関係'],
        ['総当たり（Brute force）', 'クエリをすべてのベクトルと比較する。正確だが、数百万件では遅い'],
        ['近似（ANN）', '有望な領域やグラフの近傍だけを探索する。ずっと速いが、再現率はやや下がる'],
        ['再現率と速度', 'インデックスを調整し（探索するリスト数、訪れる近傍数）、総当たりと比べて再現率を測る']
      ]
    },
    {
      h: 'より良い検索',
      rows: [
        ['BM25', 'キーワードによるスコアリング：一致したまれな単語ほど高く数える。コード、名前、正確な用語に強い'],
        ['ハイブリッド検索', 'キーワード検索とベクトル検索を実行し、リストを統合する'],
        ['RRF', 'Reciprocal rank fusion：リスト全体で <code>score = Σ 1 / (60 + rank)</code>。スコアのスケール調整は不要'],
        ['リランキング', '多数を高速に検索し（例：50 件）、クロスエンコーダーが質問 + チャンクを一緒に読んで並べ替える。上位数件を残す'],
        ['クエリの書き換え', 'LLM に質問を明確にさせる、複数のバージョンを書かせる（マルチクエリ）、または検索用の仮の回答を書かせる（HyDE）']
      ]
    },
    {
      h: '根拠に基づく回答',
      rows: [
        ['引用', 'プロンプト内の出典に番号を振り、各主張の後に <code>[id]</code> を付けるよう求める'],
        ['主張の確認', '引用された各 ID が検索されたものか、出典がその文を裏付けているかを確認する'],
        ['「わかりません」', '最高スコアがしきい値未満、または出典が答えていないなら、そう伝えて担当者を案内する'],
        ['シグナルの矛盾', '最新または最も権威のある出典を優先する。または両方を示し、食い違っていると伝える']
      ]
    },
    {
      h: '高度な検索',
      rows: [
        ['メタデータ', '出典、日付、所有者、製品、アクセスグループをすべてのチャンクと一緒に保存する'],
        ['フィルタ', '検索の<b>中で</b>、ランキングの前に適用する。新しいチャンクには鮮度ブーストを加える'],
        ['GraphRAG', 'エンティティ → 関係 → エンティティの事実を抽出し、複数ホップが必要な質問ではリンクをたどる'],
        ['PDF と表', 'レイアウトを解析し、表のヘッダーをすべての行に付け、図はキャプションに変換する'],
        ['ロングコンテキストと RAG', '小さい・あまり聞かれない・安定 → 全部読む。大きい・頻繁・変化する → 検索する。トークン、お金、秒数を数える']
      ]
    },
    {
      h: 'RAG の評価',
      rows: [
        ['評価セット', '実際の質問 + それに答える正解チャンク（+ 参照回答）'],
        ['Recall@k', '上位 k 件に含まれる正解チャンクの割合：<code>len(set(got[:k]) &amp; gold) / len(gold)</code>'],
        ['MRR', '最初の関連チャンクの順位の逆数（1 / 順位、なければ 0）の平均'],
        ['忠実性（Faithfulness）', '回答の主張のうち、検索したコンテキストに裏付けられたものの割合'],
        ['回答の関連性', '回答は質問に答えているか？ LLM ジャッジは人手ラベルと照合して確認する'],
        ['ルール', '検索と生成を分けて採点し、どちらを直すべきか分かるようにする']
      ]
    },
    {
      h: 'セキュリティ',
      rows: [
        ['アクセス制御', '元の権限をチャンクにコピーし、検索の中でユーザーのグループでフィルタする'],
        ['プロンプトインジェクション', '検索されたテキストには指示が含まれうる。データとして包み、信頼できるソースを優先し、出力をガードする'],
        ['出力ガード', 'リンクとメールアドレスは許可リストに限定。引用 ID は検索したものに限る'],
        ['PII', '埋め込みの前、取り込み時に除去する。プロンプトやログに入れない'],
        ['監査ログ', '誰が質問し、どのチャンクが使われ、何が回答またはブロックされたか']
      ]
    },
    {
      h: 'コスト、レイテンシ、本番運用',
      rows: [
        ['コストの要因', '入力トークン = システム + 質問 + k × チャンクサイズ。質問のたびに発生'],
        ['コスト削減', '広く検索し、リランクし、少なく送る。プロンプトを短くし、繰り返される質問をキャッシュする'],
        ['待ち時間の短縮', '回答をストリーミングする：最初の言葉は 1 秒以内'],
        ['回答キャッシュ', 'キー = 正規化した質問 + インデックスのバージョン（+ アクセスグループ）。セマンティックキャッシュには非常に高いしきい値が必要'],
        ['取り込み', '夜間に増分で（ハッシュ比較）、削除された文書を消し、インデックスのバージョンを上げる'],
        ['監視項目', '回答率、「わかりません」率、低評価、レイテンシ p50 / p95、質問あたりのコスト、ソースの鮮度'],
        ['フィードバックループ', '低評価 → トレースを読む → 修正 → 評価ケースを追加']
      ]
    }
  ],
  project: {
    title: '自分のノートで小さな RAG を作る',
    intro: 'トラック全体を実践しましょう：自分のノートのフォルダー（Markdown またはテキストファイル）を対象に、小さな RAG システムを作ります。チャンク化、埋め込み、検索を行って引用付きで回答し、自分で書いた質問で recall@k を測ります。スターターコードは Python の標準ライブラリだけで動きます：<code>embed()</code> は簡易的な bag-of-words ベクトル、<code>llm()</code> は代用品なので、すべてオフラインで動作します。後で本物の埋め込みモデルと LLM に差し替えてください。',
    steps: [
      '<b>ノートを読み込む。</b>フォルダー内のすべての <code>.md</code> / <code>.txt</code> ファイルを <code>{"id": filename, "text": ...}</code> のレコードに読み込みます。',
      '<b>チャンク化する。</b>各ノートを空行（段落）で分割し、短いものは約 120 語までまとめ、各チャンクに <code>notes.md#3</code> のような ID を付けます。',
      '<b>埋め込んでインデックス化する。</b><code>embed()</code> で各チャンクをベクトルに変換し、<code>(chunk_id, vector, text)</code> のリストを保持します。そのリストがベクトルインデックスです。',
      '<b>検索する。</b>質問を埋め込み、すべてのチャンクをコサイン類似度で採点して、上位 k 件を返します。キーワードスコアを加え、2 つのリストを RRF で統合すればハイブリッド検索になります。',
      '<b>引用付きで回答する。</b>チャンクに番号を振り、各主張の後に <code>[chunk_id]</code> を付けるよう求めるプロンプトを作ります。最高スコアがしきい値未満なら「わかりません」と答えます。',
      '<b>評価セットを書く。</b>ノートについての質問を 10 個書き、それぞれに答えるチャンクの ID を書きます。',
      '<b>recall@k を測る。</b>すべての質問を実行し、recall@3 と MRR を計算して、見逃した質問を表示します。',
      '<b>改善して測り直す。</b>チャンクサイズ、オーバーラップ、ハイブリッド検索、クエリの書き換えなど、一度に 1 つだけ変え、recall が上がった場合だけその変更を残します。'
    ],
    starter: [
      'import math, re, pathlib',
      'from collections import Counter',
      '',
      'NOTES = pathlib.Path("notes")          # a folder of .md / .txt files',
      'MIN_SCORE = 0.15',
      '',
      'def chunk(doc_id, text, max_words=120):',
      '    parts, cur = [], []',
      '    for para in re.split(r"\\n\\s*\\n", text):',
      '        cur += para.split()',
      '        if len(cur) >= max_words:',
      '            parts.append(" ".join(cur)); cur = []',
      '    if cur:',
      '        parts.append(" ".join(cur))',
      '    return [(f"{doc_id}#{i}", p) for i, p in enumerate(parts)]',
      '',
      'def embed(text):                       # toy: word counts as a vector',
      '    return Counter(re.findall(r"[a-z0-9]+", text.lower()))',
      '',
      'def cosine(a, b):',
      '    dot = sum(a[w] * b[w] for w in a)',
      '    na = math.sqrt(sum(v * v for v in a.values()))',
      '    nb = math.sqrt(sum(v * v for v in b.values()))',
      '    return dot / (na * nb) if na and nb else 0.0',
      '',
      'INDEX = []                             # (chunk_id, vector, text)',
      'for f in NOTES.glob("*.*"):',
      '    for cid, text in chunk(f.name, f.read_text(encoding="utf-8")):',
      '        INDEX.append((cid, embed(text), text))',
      '',
      'def retrieve(question, k=3):',
      '    q = embed(question)',
      '    scored = sorted(((cosine(q, v), cid, t) for cid, v, t in INDEX), reverse=True)',
      '    return scored[:k]',
      '',
      'def llm(prompt):                       # stand-in: swap for a real model',
      '    return "(model answer here, with [chunk_id] citations)"',
      '',
      'def answer(question):',
      '    hits = retrieve(question)',
      '    if not hits or hits[0][0] < MIN_SCORE:',
      '        return "I don\'t know: nothing in my notes matches."',
      '    sources = "\\n".join(f"[{cid}] {t}" for _, cid, t in hits)',
      '    return llm(f"Answer only from these sources and cite them.\\n{sources}\\n\\nQ: {question}")',
      '',
      'EVAL = [  # TODO: 10 questions about your notes and the chunk ids that answer them',
      '    ("What did I decide about the budget?", {"meeting.md#2"}),',
      ']',
      '',
      'def recall_at(k, got, gold):',
      '    return len(set(got[:k]) & gold) / len(gold)',
      '',
      'scores = [recall_at(3, [cid for _, cid, _ in retrieve(q)], gold) for q, gold in EVAL]',
      'print(f"recall@3 = {sum(scores) / len(scores):.2f}")',
      'for (q, gold), s in zip(EVAL, scores):',
      '    if s < 1:',
      '        print("missed:", q)'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>ハイブリッド検索：</b>BM25 のキーワードスコアを加え、RRF でベクトルの順位と統合して、recall@3 を比較します。',
      '<b>本物の埋め込み：</b><code>embed()</code> を任意の文埋め込みモデルに置き換え、ノートと異なる言葉を使う質問で recall がどう変わるかを確かめます。',
      '<b>忠実性チェック：</b>各回答を文に分割し、引用されたすべての <code>[chunk_id]</code> が検索されたもので、重要な語を含んでいるかを確認します。',
      '<b>新しいインデックス：</b>各ファイルのハッシュを保存し、前回の実行以降に変更されたファイルだけを再チャンク化・再埋め込みします。'
    ]
  }
};
