/* NLP track — "Check yourself" quizzes and "Try it" tasks for the core (Foundations) lessons in scenes.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'text-preprocessing': {
    quiz: [
      { q: 'パイプラインが最初に <code>s.lower()</code> を呼ぶのはなぜですか？', o: ['句読点を取り除くため', '“Cats”、“cats”、“CATS” を同じ単語として数えるため', 'テキストをトークンに分割するため', '各単語の辞書形を見つけるため'], a: 1,
        why: '小文字化は大文字小文字の違いを 1 つのトークンにまとめます。ただし “US” と “us” のように情報が失われることもあります。' },
      { q: 'PorterStemmer は “studies” を何に変えますか？', o: ['study', 'studies', 'stud', 'studi'], a: 3,
        why: 'ステミングは決まったルールで接尾辞を切り落とすので、“studi” のような実在しない語になることがあります。レンマタイザなら “study” になります。' },
      { q: 'コードが WordNet のレンマタイザに <code>pos="v"</code> を渡すのはなぜですか？', o: ['渡さないとレンマタイザは単語を名詞として扱うので、“running” が “running” のままになるから', 'レンマタイザが速くなるから', 'ストップワードを取り除くから', '句読点を残すから'], a: 0,
        why: 'レンマ化は品詞によって変わります。動詞なら “running” → “run”、名詞ならそのままです。' },
      { q: '感情分析のモデルで、危険なストップワード除去はどれですか？', o: ['“the” を除去する', '“a” を除去する', '“not” を除去する', '“of” を除去する'], a: 2,
        why: '多くのストップワードリストには “not” や “no” が含まれています。それらを落とすと “not good” が “good” になり、意味が反転します。' }
    ],
    tryit: {
      task: 'NLTK を使わずに <code>clean(s)</code> を書いてください：小文字化し、正規表現で句読点を除き、空白で分割して、ストップワード <code>{"the", "were", "she", "a", "is"}</code> を落とします。<code>"The Cats were RUNNING, she studies NLP!!"</code> で実行し、次に <code>"This film is NOT good."</code> を試して、“not” を除去するのがなぜまずいのかを確かめましょう。',
      hint: '<code>re.sub(r"[^\\w\\s]", "", s)</code> は、文字、数字、アンダースコア、空白以外のすべての文字を取り除きます。そのうえで <code>not in stop</code> を使ったリスト内包表記を使います。',
      solution: [
        'import re',
        '',
        'STOP = {"the", "were", "she", "a", "is"}',
        '',
        'def clean(s):',
        '    s = s.lower()',
        '    s = re.sub(r"[^\\w\\s]", "", s)',
        '    return [t for t in s.split() if t not in STOP]',
        '',
        'print(clean("The Cats were RUNNING, she studies NLP!!"))',
        "# ['cats', 'running', 'studies', 'nlp']",
        'print(clean("This film is NOT good."))',
        "# ['this', 'film', 'not', 'good']  'not' は残す！"
      ].join('\n'),
      lang: 'python'
    }
  },

  'tf-idf': {
    quiz: [
      { q: '語彙は <code>[cat, dog, ran, sat, the]</code> です。“the dog sat” の Bag of Words の行はどれですか？', o: ['[1, 1, 0, 1, 0]', '[0, 1, 1, 0, 1]', '[0, 1, 0, 1, 1]', '[1, 0, 0, 1, 1]'], a: 2,
        why: '語彙の単語ごとに順番に 1 つのカウント：cat 0、dog 1、ran 0、sat 1、the 1。文中の語順は失われます。' },
      { q: '文書数 n = 3 で、レッスンの式 idf = ln((1 + n) / (1 + df)) + 1 を使うと、“the”（3 文書すべてに出現）の idf はいくつですか？', o: ['1.00', '0.00', '1.29', '1.69'], a: 0,
        why: 'ln(4/4) + 1 = 0 + 1 = 1.00 で、取りうる最小の値です。+1 があるので、よく使われる単語も完全には消えません。' },
      { q: '“the dog sat” で TF-IDF の重みが最も大きい単語はどれですか？', o: ['the', 'sat', 'すべて同じ', 'dog'], a: 3,
        why: '“dog” は 1 つの文書にしか出てこない（df = 1）ので idf は 1.69 で、“sat”（1.29）や “the”（1.00）より高くなります。' },
      { q: 'TF-IDF がまだ捉えられないものは何ですか？', o: ['文書の中で単語が何回出てくるか', '語順と意味：“dog bites man” と “man bites dog” が同じベクトルになる', 'どの単語が珍しいか', '長さの異なる文書'], a: 1,
        why: 'TF-IDF もやはり Bag of Words です。単語の重み付けは上手ですが、語順、同義語、文脈は無視します。' }
    ],
    tryit: {
      task: 'レッスンの 3 つの文書について、式 <code>idf = ln((1 + n) / (1 + df)) + 1</code> を使い、TF-IDF を手で（scikit-learn なしで）計算してください。語彙のすべての単語の idf と、“the dog sat” の重みを表示します。',
      hint: 'まずソート済みの語彙を作ります。df = その単語を含む文書の数。重み = 文書内のカウント × idf。',
      solution: [
        'import math',
        '',
        'docs = ["the cat sat", "the dog sat", "the cat ran"]',
        'toks = [d.split() for d in docs]',
        'vocab = sorted({w for t in toks for w in t})',
        'n = len(docs)',
        'idf = {}',
        'for w in vocab:',
        '    df = sum(w in t for t in toks)',
        '    idf[w] = math.log((1 + n) / (1 + df)) + 1',
        '',
        'print({w: round(v, 2) for w, v in idf.items()})',
        "# {'cat': 1.29, 'dog': 1.69, 'ran': 1.69,",
        "#  'sat': 1.29, 'the': 1.0}",
        'row = [toks[1].count(w) * idf[w] for w in vocab]',
        'print([round(x, 2) for x in row])',
        '# [0.0, 1.69, 0.0, 1.29, 1.0]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'n-grams': {
    quiz: [
      { q: 'コーパスでは “the” が 4 回、“the cat” が 2 回出てきます。P(cat | the) はいくつですか？', o: ['0.50', '0.25', '0.17', '2.00'], a: 0,
        why: 'P(w2 | w1) = count(w1 w2) / count(w1) = 2 / 4 = 0.50。' },
      { q: '平滑化なしのバイグラムモデルが、文 “… dog sat …” の確率を 0 にするのはなぜですか？', o: ['“dog” が語彙にないから', '“sat” がストップワードだから', 'ペア “dog sat” が学習データに一度も出てこず、因子が 1 つでも 0 なら積全体が 0 になるから', 'バイグラムモデルは文をスコア付けできないから'], a: 2,
        why: '文の確率はバイグラム確率の積なので、未出現のペアが 1 つあるとすべてが 0 になります。これがスパース性の問題です。' },
      { q: '加算 1 スムージングで V = 8 のとき、“dog” が 1 回出てきて “dog sat” が一度も出てこないなら、P(sat | dog) はいくつですか？', o: ['0', '1/9', '1/8', '2/9'], a: 1,
        why: '(0 + 1) / (1 + 8) = 1/9 ≈ 0.11。すべてのペアに確率が少しずつ割り当てられます。' },
      { q: '<code>next_word</code> で、常に最も確率の高い単語を取らずに <code>random.choices(opts, ws)</code> を使うのはなぜですか？', o: ['速いから', '未出現のバイグラムを取り除くから', '出力が常に文法的に正しくなるから', '重みに従ってサンプリングすると多様なテキストになるが、常に最上位の単語を取ると同じループを繰り返すから'], a: 3,
        why: '“the” から貪欲に選ぶと常に “cat” を選ぶので、毎回同じ文になります。重み付きサンプリングは学習した確率に従います。' }
    ],
    tryit: {
      task: '<code>"the cat sat on the mat the cat ran to the dog"</code> でレッスンのバイグラムモデルを作ってください。すべての P(next | "the") を表示し、次にバイグラム確率を掛け合わせる <code>sentence_p(words)</code> を書いて、<code>"the dog sat"</code> について加算 1 スムージングあり・なしで計算しましょう。',
      hint: 'バイグラムには <code>Counter(zip(toks, toks[1:]))</code>、ユニグラムには <code>Counter(toks)</code> を使います。スムージングあり：(count + 1) / (count(w1) + V)。',
      solution: [
        'from collections import Counter',
        '',
        'toks = ("the cat sat on the mat "',
        '        "the cat ran to the dog").split()',
        'bi = Counter(zip(toks, toks[1:]))',
        'uni = Counter(toks)',
        'V = len(uni)                       # 8',
        '',
        'for (a, b), c in bi.items():',
        '    if a == "the":',
        '        print(b, c / uni["the"])   # cat .5, mat .25, dog .25',
        '',
        'def sentence_p(words, smooth=False):',
        '    p = 1.0',
        '    for w1, w2 in zip(words, words[1:]):',
        '        if smooth:',
        '            p *= (bi[w1, w2] + 1) / (uni[w1] + V)',
        '        else:',
        '            p *= bi[w1, w2] / uni[w1]',
        '    return p',
        '',
        's = "the dog sat".split()',
        'print(sentence_p(s))               # 0.0',
        'print(round(sentence_p(s, True), 4))  # 2/12 * 1/9 = 0.0185'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sentiment-analysis': {
    quiz: [
      { q: '“great film, I love it” で、重みは great +2.1、love +1.6、切片は −0.2 です。z はいくつですか？', o: ['3.7', '−3.5', '1.9', '3.5'], a: 3,
        why: 'z = 2.1 + 1.6 − 0.2 = 3.5。ほかの単語の重みはほぼ 0 です。' },
      { q: 'ここでシグモイド 1 / (1 + e<sup>−z</sup>) は何をしますか？', o: ['単語を数える', 'スコア z を 0 から 1 の間の確率に変える', '負の重みを取り除く', '最も重要な単語を選ぶ'], a: 1,
        why: 'z = 3.5 は 0.97（肯定）に、z = −4.1 は 0.02（否定）になります。z = 0 はちょうど 0.5 になります。' },
      { q: '単語単体の特徴量だけだと、“not bad at all” が<b>否定</b>と判定されたのはなぜですか？', o: ['“at” と “all” に大きな負の重みがあるから', '切片が大きすぎるから', '単語単体では “not” −0.4 と “bad” −1.8 は見えてもフレーズは見えないので、z = −2.4 になるから', '短いテキストではシグモイドが壊れるから'], a: 2,
        why: '単語単体の特徴量では、“not” が “bad” を反転させることがわかりません。バイグラム特徴量 “not bad”（+3.1）がこれを直します：z = 0.7 → 0.67。' },
      { q: '<code>ngram_range=(1, 2)</code> は特徴量に何を追加しますか？', o: ['単語単体に加えて、隣り合う単語のペア（バイグラム）', '2 文字の単語だけ', 'すべての単語のコピーを 2 つ', '2 語以下の文'], a: 0,
        why: '“not bad” のようなすべてのバイグラムを独立した特徴量として追加するので、モデルはそのフレーズに重みを学習できます。' }
    ],
    tryit: {
      task: 'レッスンで学習した重みを使って <code>score(text)</code> を手で書いてください：単語（とバイグラム “not bad”）の重みを合計し、切片を足してシグモイドを適用します。レッスンの 3 つのレビューをスコア付けし、次に <code>"not great"</code> を試して結果を説明しましょう。',
      hint: '単語に分割し、さらに <code>zip(ws, ws[1:])</code> でバイグラムを作ります。各特徴量は辞書から <code>.get(f, 0)</code> で引きます。',
      solution: [
        'import math',
        '',
        'W = {"great": 2.1, "love": 1.6, "boring": -1.5,',
        '     "terrible": -2.4, "bad": -1.8, "not": -0.4,',
        '     "not bad": 3.1}',
        'B = -0.2',
        '',
        'def score(text):',
        '    ws = text.lower().replace(",", "").split()',
        '    feats = ws + [a + " " + b for a, b in zip(ws, ws[1:])]',
        '    z = B + sum(W.get(f, 0) for f in feats)',
        '    return round(1 / (1 + math.exp(-z)), 2)',
        '',
        'print(score("great film, I love it"))    # 0.97',
        'print(score("terrible, boring plot"))    # 0.02',
        'print(score("not bad at all"))           # 0.67',
        'print(score("not great"))                # 0.82',
        '# "not great" はバイグラムとして学習されていないので、',
        '# モデルは今でも肯定と読んでしまう。'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ner': {
    quiz: [
      { q: 'BIO タグ付けで、タグ <b>I-PERSON</b> はどういう意味ですか？', o: ['そのトークンは “I” のような代名詞である', 'そのトークンは、前のトークンで始まった PERSON エンティティの続きである', 'そのトークンはどのエンティティにも属さない', 'そのトークンは重要人物である'], a: 1,
        why: 'B- はエンティティの始まり、I- はその内側（続き）、O はどのエンティティの外でもあることを表します。' },
      { q: 'レッスンでは “May” と “2024” はどうタグ付けされていますか？', o: ['B-DATE, I-DATE', 'B-DATE, B-DATE', 'O, B-DATE', 'I-DATE, I-DATE'], a: 0,
        why: '2 つで 1 つの日付なので、最初のトークンが始まりで、2 番目が続きです。' },
      { q: '“Mumbai” に使われている spaCy のラベル <b>GPE</b> は何の略ですか？', o: ['General Personal Entity（一般個人エンティティ）', 'Grammar Part of Expression（表現の文法要素）', 'Global Price Estimate（世界価格の推定）', 'Geo-political entity（地政学的エンティティ）：国、都市、州'], a: 3,
        why: 'GPE は政府を持つ場所、つまり国、都市、州を表します。川のようなその他の場所には LOC を使います。' },
      { q: '<code>doc.ents</code> は何を返しますか？', o: ['すべてのトークンとその BIO タグ', '単語に分割した文', '各 B とそれに続く I タグから作った、ラベル付きのエンティティのスパン全体', 'PERSON エンティティだけ'], a: 2,
        why: 'トークンのループは生の BIO タグを表示します。<code>doc.ents</code> はそれらを（“May 2024”, DATE）のようなスパンにまとめます。' }
    ],
    tryit: {
      task: 'spaCy を使わずに、BIO タグを <code>(text, label)</code> のペアに変換する <code>spans(tokens, tags)</code> を書いてください。<code>["Mira", "Sato", "visited", "Kyoto", "in", "May", "2025"]</code> とタグ <code>["B-PERSON", "I-PERSON", "O", "B-GPE", "O", "B-DATE", "I-DATE"]</code> で試しましょう。',
      hint: 'トークンを順にたどります。<code>B-</code> タグは新しいスパンを始め、同じラベルの <code>I-</code> タグは今のスパンを延ばし、それ以外はスパンを閉じます。',
      solution: [
        'def spans(tokens, tags):',
        '    out, cur, lab = [], [], None',
        '    for tok, tag in zip(tokens, tags):',
        '        if tag.startswith("I-") and lab == tag[2:]:',
        '            cur.append(tok)',
        '            continue',
        '        if cur:',
        '            out.append((" ".join(cur), lab))',
        '        cur, lab = [], None',
        '        if tag.startswith("B-"):',
        '            cur, lab = [tok], tag[2:]',
        '    if cur:',
        '        out.append((" ".join(cur), lab))',
        '    return out',
        '',
        'toks = ["Mira", "Sato", "visited", "Kyoto",',
        '        "in", "May", "2025"]',
        'tags = ["B-PERSON", "I-PERSON", "O", "B-GPE",',
        '        "O", "B-DATE", "I-DATE"]',
        'print(spans(toks, tags))',
        "# [('Mira Sato', 'PERSON'), ('Kyoto', 'GPE'),",
        "#  ('May 2025', 'DATE')]"
      ].join('\n'),
      lang: 'python'
    }
  },

  'seq2seq': {
    quiz: [
      { q: 'このエンコーダ・デコーダにおける<b>コンテキスト</b>ベクトルとは何ですか？', o: ['出力の最初の単語', 'すべての入力トークンのリスト', 'エンコーダの最後の隠れ状態 h：文全体を 1 つのベクトルに押し込めたもの', 'ターゲット言語の語彙'], a: 2,
        why: 'エンコーダの GRU はトークンを 1 つずつ読んで h を受け渡します。最後の h がデコーダの初期状態になります。' },
      { q: 'デコーダは “je” を予測した後、次の入力に何を使いますか？', o: ['次の英単語', '単語なしで、もう一度コンテキストベクトル', 'ランダムな単語', '今予測したばかりの単語 “je”'], a: 3,
        why: '各出力が次の入力としてフィードバックされ（<code>out.append(y)</code> し、ループで <code>y</code> を使う）、&lt;eos&gt; を予測するまで続きます。' },
      { q: 'ループが “étudiant” の後で止まるのはなぜですか？', o: ['デコーダが終了トークン &lt;eos&gt; を予測したから', '出力が入力と同じ長さの 4 語に達したから', 'コンテキストベクトルが尽きたから', 'GRU には 3 ステップしかないから'], a: 0,
        why: '<code>while y != "&lt;eos&gt;"</code> は、モデル自身が &lt;eos&gt; を予測するまで続きます。出力の長さは入力の長さと一致しなくてもかまいません（4 語 → 3 語）。' },
      { q: '<b>アテンション</b>はどんな問題を解決しますか？', o: ['語彙を小さくする', '固定されたコンテキストベクトル 1 つでは長い文のボトルネックになる。アテンションでデコーダの各ステップがすべてのエンコーダ状態を見られる', 'デコーダを不要にする', '出力の単語を並べ替える'], a: 1,
        why: '最後の h だけに頼る代わりに、デコーダの各ステップが h1..h4 の重み付き混合を使います。この考え方が Transformer へと発展しました。' }
    ],
    tryit: {
      task: 'ニューラルネットなしで貪欲なデコードをシミュレートしてください。前の出力単語を予測された次の単語に対応付ける表 <code>NEXT</code> を受け取り、<code>"&lt;sos&gt;"</code> から始めて各予測をフィードバックし、<code>"&lt;eos&gt;"</code> か <code>max_len</code> で止まる <code>decode(table, max_len)</code> を書きます。次に表をループするように壊し、<code>max_len</code> が助けてくれることを確かめましょう。',
      hint: '<code>y = "&lt;sos&gt;"</code> と <code>out</code> リストを保持し、<code>while y != "&lt;eos&gt;" and len(out) &lt; max_len</code> でループします。',
      solution: [
        'NEXT = {"<sos>": "je", "je": "suis",',
        '        "suis": "étudiant", "étudiant": "<eos>"}',
        '',
        'def decode(table, max_len=10):',
        '    y, out = "<sos>", []',
        '    while y != "<eos>" and len(out) < max_len:',
        '        y = table[y]          # "predict" the next word',
        '        out.append(y)         # fed back as input',
        '    return out',
        '',
        'print(decode(NEXT))',
        "# ['je', 'suis', 'étudiant', '<eos>']",
        '',
        'LOOP = dict(NEXT, étudiant="je")',
        'print(decode(LOOP, max_len=6))',
        "# ['je', 'suis', 'étudiant', 'je', 'suis', 'étudiant']"
      ].join('\n'),
      lang: 'python'
    }
  }
});
