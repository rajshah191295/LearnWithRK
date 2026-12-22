/* RAG & Knowledge Systems track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-rag': {
    quiz: [
      { q: 'RAG の 3 つのステップを順番に並べると？', o: ['学習、テスト、デプロイ', '生成、検索、確認の順', '関連するテキストを検索し、プロンプトに追加してから回答を生成する', 'モデルを埋め込み、プロンプトをインデックス化し、回答をファインチューニングする'], a: 2,
        why: '検索 → 拡張 → 生成。モデルはプロンプトに置かれたテキストをもとに答えます。' },
      { q: 'モデルだけに聞いたとき「Maybe 15 days?」と答えたのはなぜですか？', o: ['質問が長すぎた', 'ShopCo の非公開ハンドブックを見たことがないので推測した', 'temperature が高すぎた', 'RAG がオンになっていた'], a: 1,
        why: 'モデルが知っているのは学習データだけです。非公開の事実や最新の事実は含まれていないので、もっともらしい推測で穴を埋めます。' },
      { q: '休暇の規定が 20 日から 22 日に変わりました。RAG で回答を更新する方法は？', o: ['モデルを再学習する', '文書を編集する（そして再インデックスする）', 'すべてのプロンプトに手作業で「22」を追加する', 'どうすることもできない'], a: 1,
        why: '知識は文書の中にあります。文書を変更すれば、次の検索で新しい事実が取り出されます。' },
      { q: 'レッスンで、doc 0 と doc 3 だけがプロンプトに入れられたのはなぜですか？', o: ['いちばん短かったから', '検索スコアが最も高かったから（top k = 2）', 'モデルが要求したから', 'いちばん最近追加されたから'], a: 1,
        why: '検索はすべての文書をスコア付けし、上位 k 件を残します。doc 0 は質問と 5 語、doc 3 は 2 語を共有していました。' }
    ],
    tryit: {
      task: 'RAG パイプラインを正直にしましょう。<code>retrieve()</code> に <code>min_score</code> を追加し、共通する単語が 2 語未満の文書を除外します。何も残らなければ、<code>rag()</code> はモデルを呼ばずに <code>"I don\'t know"</code> を返す必要があります。「How many vacation days do new staff get?」と「Where is the car park?」でテストしてください。',
      hint: '<code>(score, i)</code> のペアを保持し、<code>if s >= min_score</code> で絞り込んでからソートします。<code>rag()</code> では、プロンプトを作る前に <code>if not hits</code> を確認します。',
      solution: [
        'import re',
        'DOCS = ["Vacation: new staff get 20 days a year.",',
        '        "Office: open 9 am to 6 pm on weekdays.",',
        '        "Laptops: ask IT for one on day one.",',
        '        "Vacation days roll over, up to 5 days."]',
        'words = lambda t: set(re.findall(r"[a-z0-9]+", t.lower()))',
        '',
        'def llm(prompt):                       # stand-in model',
        '    return "Per " + prompt.splitlines()[1]',
        '',
        'def retrieve(question, k=2, min_score=2):',
        '    q = words(question)',
        '    scored = [(len(q & words(d)), i) for i, d in enumerate(DOCS)]',
        '    kept = [(s, i) for s, i in scored if s >= min_score]',
        '    return [i for s, i in sorted(kept, reverse=True)[:k]]',
        '',
        'def rag(question):',
        '    hits = retrieve(question)',
        '    if not hits:',
        '        return "I don\'t know"         # nothing relevant found',
        '    context = "\\n".join(f"[doc {i}] {DOCS[i]}" for i in hits)',
        '    return llm(f"Context:\\n{context}\\nQuestion: {question}")',
        '',
        'print(rag("How many vacation days do new staff get?"))',
        '# Per [doc 0] Vacation: new staff get 20 days a year.',
        'print(rag("Where is the car park?"))   # I don\'t know'
      ].join('\n'),
      lang: 'python'
    }
  },

  'chunking': {
    quiz: [
      { q: '18 語、サイズ 8、オーバーラップなしのとき、<code>chunk()</code> はいくつのチャンクを作りますか？', o: ['2', '3', '4', '18'], a: 1,
        why: 'チャンクは 0、8、16 語目から始まります：8 + 8 + 2 語 = 3 チャンク。' },
      { q: '固定サイズのチャンク分割で「30 days」という誤った回答になったのはなぜですか？', o: ['モデルが数字を読めない', '区切りが返金の文を分断したため、最も一致したチャンクには返品の期間が入っていた', 'チャンクが小さすぎて埋め込めなかった', 'オーバーラップが大きすぎた'], a: 1,
        why: '「Refunds reach」がチャンク 0 の末尾になり、「your card in 5 days」がチャンク 1 の先頭になりました。最も一致したのはチャンク 0 で、そこにある数字は 30 だけでした。' },
      { q: 'サイズ 8、オーバーラップ 2 のとき、新しいチャンクは何語ずつ前に進みますか？', o: ['2', '6', '8', '10'], a: 1,
        why: '<code>step = size - overlap = 8 - 2 = 6</code> なので、チャンクは 0、6、12 語目から始まります。' },
      { q: 'オーバーラップの主なコストは何ですか？', o: ['回答が間違うようになる', '保存するテキストが増え、ほぼ重複したチャンクが返されることがある', 'モデルのファインチューニングが必要になる', 'チャンクが見出しを失う'], a: 1,
        why: 'レッスンでは 18 語ではなく 22 語が保存されました。大規模になると、ベクトルもストレージも増え、重複したヒットも出てきます。' }
    ],
    tryit: {
      task: '<code>chunk_by_sentence(text, max_words=12)</code> を書いてください。テキストを文に分割し、合計が <code>max_words</code> 以下に収まる間は隣り合う文を 1 つのチャンクに<b>結合</b>します。文を途中で切ってはいけません。各チャンクを語数と一緒に表示します。',
      hint: '<code>". "</code> で分割し、句点を付け直します。文を入れる <code>current</code> リストを持ち、次の文を足すと上限を超えるなら、チャンクを閉じて新しいチャンクを始めます。',
      solution: [
        'def chunk_by_sentence(text, max_words=12):',
        '    sentences = [s.strip().rstrip(".") + "." for s in text.split(". ") if s.strip()]',
        '    chunks, current = [], []',
        '    for s in sentences:',
        '        size = sum(len(c.split()) for c in current)',
        '        if current and size + len(s.split()) > max_words:',
        '            chunks.append(" ".join(current))   # close the chunk',
        '            current = []',
        '        current.append(s)',
        '    if current:',
        '        chunks.append(" ".join(current))',
        '    return chunks',
        '',
        'text = ("Returns are free within 30 days. "',
        '        "Refunds reach your card in 5 days. "',
        '        "Gift cards cannot be refunded.")',
        'for c in chunk_by_sentence(text):',
        '    print(len(c.split()), c)',
        '# 6 + 7 = 13 words would pass 12, so:',
        '# 6 Returns are free within 30 days.',
        '# 12 Refunds reach your card in 5 days. Gift cards cannot be refunded.'
      ].join('\n'),
      lang: 'python'
    }
  },

  'embeddings-search': {
    quiz: [
      { q: '埋め込みとは何ですか？', o: ['文書を圧縮したコピー', 'テキストの意味を表す数値のリスト', 'キーワードインデックス', 'モデルの回答'], a: 1,
        why: '埋め込みモデルはテキストをベクトルに対応づけます。意味が似たテキストは、似た方向を向くベクトルになります。' },
      { q: 'キーワード検索が「Laptop bags for sale」を選んだのはなぜですか？', o: ['コサインスコアが最も高かった', 'クエリと単語（「laptop」）を共有する唯一の文書だった', 'いちばん新しい文書だった', 'いちばん短い文書だった'], a: 1,
        why: 'キーワード検索は意味ではなく、単語の完全一致で照合します。「Computer won’t power up?」は「laptop will not turn on」と共通の単語が 1 つもありません。' },
      { q: 'q = [0.8, 0.1, 0.1, 0] と d0 = [0.9, 0.1, 0, 0] のコサイン類似度はおよそ…', o: ['0.73', '0.85', '0.99', '1.62'], a: 2,
        why: '内積 0.73、長さ 0.81 と 0.91：0.73 / (0.81 × 0.91) ≈ 0.99。' },
      { q: 'ピザの質問の最高スコアは 0.13 でした。システムはどうすべきですか？', o: ['それでも旅行の文書から答える', '良い一致なし（最小スコア未満）として扱い、わからないと答える', 'スコアを 0.5 に引き上げる', '代わりにキーワード検索を使い、どれかのヒットから答える'], a: 1,
        why: '最近傍探索は常に「最良」の文書を返します。最小スコアがあれば、弱い一致が自信ありげな誤答になるのを防げます。' }
    ],
    tryit: {
      task: '<code>top_k(query_vec, docs, k=2, min_score=0.5)</code> を書いてください。最大 k 個の <code>(score, text)</code> ペアを良い順に返し、スコアが <code>min_score</code> 以上のものだけを残します。最初にすべてのベクトルを長さ 1 に正規化し、コサインを単純な内積にします。レッスンの laptop と pizza のベクトルでテストしてください。',
      hint: '単位ベクトルは <code>[x / length for x in v]</code> です。正規化すれば <code>cosine(a, b) == sum(x * y for x, y in zip(a, b))</code> になります。',
      solution: [
        'import math',
        '',
        'def unit(v):',
        '    n = math.hypot(*v)',
        '    return [x / n for x in v]',
        '',
        'DOCS = {"Computer won\'t power up?": [.9, .1, 0, 0],',
        '        "Refunds take 5 days":      [.1, .9, .1, 0],',
        '        "Book trips in the portal": [0, .2, .9, 0],',
        '        "Laptop bags for sale":     [.5, .4, .1, 0]}',
        'UNIT = {t: unit(v) for t, v in DOCS.items()}     # normalise once',
        '',
        'def top_k(query_vec, k=2, min_score=0.5):',
        '    q = unit(query_vec)',
        '    scored = [(sum(a * b for a, b in zip(q, v)), t)',
        '              for t, v in UNIT.items()]',
        '    good = [(round(s, 2), t) for s, t in scored if s >= min_score]',
        '    return sorted(good, reverse=True)[:k]',
        '',
        'print(top_k([.8, .1, .1, 0]))',
        '# [(0.99, "Computer won\'t power up?"), (0.85, "Laptop bags for sale")]',
        'print(top_k([0, .1, .1, .9]))   # [] - no good match'
      ].join('\n'),
      lang: 'python'
    }
  },

  'vector-index': {
    quiz: [
      { q: '16 個のベクトルに対して 1 つのクエリを総当たりで探索すると、距離計算は何回必要ですか？', o: ['3', '4', '8', '16'], a: 3,
        why: '総当たりはクエリを保存済みのすべてのベクトルと比較します。計算は 16 回で、結果は正確です。' },
      { q: '4 個のベクトルを持つクラスタが 4 つあり、nprobe = 1 のとき、クラスタインデックスの計算は何回ですか？', o: ['4', '8', '12', '16'], a: 1,
        why: '中心との比較に 4 回、最も近いクラスタの中で 4 回、合計 8 回です。' },
      { q: 'nprobe = 1 のとき recall@3 が 2/3 にとどまったのはなぜですか？', o: ['インデックスの作り方が間違っていた', '本当の最近傍ベクトルがクラスタ B にあり、そこは探索されなかった', '距離が丸められていた', 'k was too small'], a: 1,
        why: 'クラスタの境界付近では、真の近傍が、中心が最も近くないクラスタに属することがあります。クラスタ A だけを探索したので見逃しました。' },
      { q: 'nprobe を上げるとどうなりますか？', o: ['速くなり、再現率は下がる', '遅くなり、再現率は上がる', '変化なし', 'インデックスの再構築が必要になる'], a: 1,
        why: '探索するクラスタが増えると、計算は増えますが見逃す近傍は減ります。nprobe は速度 ↔ 再現率を調整するダイヤルです。' }
    ],
    tryit: {
      task: '再現率をきちんと測りましょう。ランダムな 2 次元の点を 2,000 個、ランダムなクエリを 50 個生成します（<code>random.seed(1)</code> を使用）。20 個のランダムな「中心」のうち最も近いものに各点を割り当てて、点を 20 個のクラスタにまとめます。nprobe = 1、2、4 のそれぞれについて、総当たりに対する平均 recall@5 と、距離計算の平均回数を表示してください。',
      hint: '20 個の中心は <code>random.sample(points, 20)</code> で選びます。<code>clusters = {c: [points...]}</code> は一度だけ作ります。1 つのクエリの再現率は <code>len(set(found) & set(exact)) / 5</code> です。',
      solution: [
        'import random',
        'from math import dist',
        'random.seed(1)',
        'pts = [(random.random(), random.random()) for _ in range(2000)]',
        'queries = [(random.random(), random.random()) for _ in range(50)]',
        'centres = random.sample(pts, 20)',
        'clusters = {c: [] for c in range(20)}',
        'for p in pts:                         # build the index once',
        '    c = min(range(20), key=lambda c: dist(p, centres[c]))',
        '    clusters[c].append(p)',
        '',
        'def search(q, k=5, nprobe=1):',
        '    near = sorted(range(20), key=lambda c: dist(q, centres[c]))[:nprobe]',
        '    cand = [p for c in near for p in clusters[c]]',
        '    return sorted(cand, key=lambda p: dist(q, p))[:k], 20 + len(cand)',
        '',
        'for nprobe in (1, 2, 4):',
        '    rec, calcs = 0, 0',
        '    for q in queries:',
        '        exact = sorted(pts, key=lambda p: dist(q, p))[:5]',
        '        found, n = search(q, nprobe=nprobe)',
        '        rec += len(set(found) & set(exact)) / 5',
        '        calcs += n',
        '    print(nprobe, round(rec / 50, 2), calcs // 50, "vs", len(pts))'
      ].join('\n'),
      lang: 'python'
    }
  }
});
