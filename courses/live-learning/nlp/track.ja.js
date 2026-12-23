/* NLP track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations (scenes.js), Intermediate (intermediate.js),
 * Advanced (advanced.js) and Real world (realworld.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'テキストの基本',
      rows: [
        ['パイプライン', '小文字化 → 句読点の除去 → トークン化 → ストップワードの除去 → ステミングまたはレンマ化'],
        ['ステミング', 'ルールで接尾辞を切り落とす。高速だが、実在しない語になることがある（<code>studies</code> → <code>studi</code>）'],
        ['レンマ化', '品詞付きの辞書引き：<code>studies</code> → <code>study</code>'],
        ['ストップワード', '「the」「is」のようなよく使われる語。感情分析では <code>not</code> / <code>no</code> を残す'],
        ['サブワードトークナイザー', 'BPE、WordPiece、SentencePiece は珍しい単語を既知のピースに分割するので、語彙外の単語がなくなる'],
        ['Transformer', '独自のトークナイザーでほぼ生のテキストを受け取る。ステミングやストップワード除去は省く']
      ]
    },
    {
      h: 'テキストの表現',
      rows: [
        ['Bag of Words', '語彙の単語ごとに 1 つのカウント。語順は失われる'],
        ['TF-IDF', '<code>tf × idf</code>。scikit-learn の idf = <code>ln((1 + n) / (1 + df)) + 1</code>'],
        ['疎行列', 'ほとんどの単語はどの文書にも出てこないので、0 以外の値だけを保存する'],
        ['学習データだけで fit する', 'テストデータでベクトライザーを fit すると、語彙と idf がリークする'],
        ['埋め込み', '向きが意味を表す密なベクトル。コサイン <code>a·b / (‖a‖ ‖b‖)</code> で比べる'],
        ['多言語埋め込み', '多くの言語で 1 つの空間を共有するので、日本語のクエリで英語のページを見つけられる']
      ]
    },
    {
      h: '言語モデルと生成',
      rows: [
        ['バイグラムモデル', '<code>P(w2 | w1) = count(w1, w2) / count(w1)</code>'],
        ['加算 1 スムージング', '<code>(count + 1) / (count(w1) + V)</code>：確率が 0 になるものはない'],
        ['パープレキシティ', 'ホールドアウトしたテキストでの <code>exp(mean negative log-likelihood)</code>。低いほど良い'],
        ['Seq2seq', 'エンコーダがソースを読み、デコーダが <code>&lt;eos&gt;</code> までターゲットを 1 トークンずつ書く'],
        ['Teacher Forcing', '学習時、デコーダは自分の推測ではなく、本当の前のトークンを受け取る'],
        ['ビームサーチ', '対数確率の合計で上位 k 個の部分系列を残す。<code>k = 1</code> なら貪欲法'],
        ['BERT (MLM)', 'トークンの 15% をマスクし（80% は [MASK]、10% はランダム、10% はそのまま）、両側から予測する']
      ]
    },
    {
      h: '分類とラベリング',
      rows: [
        ['ロジスティック回帰', '<code>p = σ(w · x + b)</code>。単語や n-gram ごとに読み取れる重みが 1 つ'],
        ['ナイーブベイズ', 'ラプラススムージングを使い、<code>log P(class) + Σ log P(word | class)</code> が最大のクラスを選ぶ'],
        ['バイグラム', '<code>ngram_range=(1, 2)</code> で “not bad” に独自の重みを付けられる'],
        ['NER', 'トークンごとに 1 つのタグを付け、スパンにまとめる：<code>PERSON</code>、<code>ORG</code>、<code>GPE</code>、<code>DATE</code> …'],
        ['BIO タグ', '<b>B</b> はエンティティの始まり、<b>I</b> はその続き、<b>O</b> はエンティティの外'],
        ['Viterbi', '単語ごとの最良タグではなく、最良のタグ系列全体を見つける動的計画法'],
        ['ファインチューニング', '事前学習済みエンコーダの [CLS] ベクトルの上に載せる小さな Linear ヘッド']
      ]
    },
    {
      h: '教師なし',
      rows: [
        ['LDA', '各文書はトピックの混合 θ、各トピックは単語の混合 φ'],
        ['入力', 'TF-IDF ではなく生の単語カウント。トピック数 K を選ぶ'],
        ['出力', '<code>fit_transform</code> → 文書 × トピック（各行の合計は 1）、<code>components_</code> → トピック × 単語'],
        ['命名', 'トピックには番号しかない。人が上位の単語を読んで名前を付ける']
      ]
    },
    {
      h: '評価',
      rows: [
        ['適合率（Precision）', 'フラグを立てた項目のうち、正しかったものの割合：<code>TP / (TP + FP)</code>'],
        ['再現率（Recall）', '実在する項目のうち、見つけたものの割合：<code>TP / (TP + FN)</code>'],
        ['F1', '調和平均 <code>2PR / (P + R)</code>。NER では種類と境界が一致したスパンだけを数える'],
        ['BLEU', '参照訳との n-gram の重なり。簡潔性ペナルティ付き'],
        ['hit@k', '正しい文書が上位 k 件に入っているクエリの割合'],
        ['エラーを読む', '合計はルールのバグを隠す。システムが間違えたもののサンプルを必ず読む']
      ]
    },
    {
      h: '職場で',
      rows: [
        ['信頼度のしきい値', 't を超える項目は自動化し、残りは人に回す。t は合計コストで選ぶ'],
        ['エラーのコスト', 'ミス 1 件と手作業のチェック 1 件にそれぞれ値段を付け、合計を最小にする'],
        ['観点別の感情', '星の平均だけでなく、商品の部分ごと（lid、delivery …）にスコアを付ける'],
        ['アラートのルール', 'アラートを出す前に最低件数（例：苦情 3 件）を求める'],
        ['PII のマスキング', '決まった形式には正規表現、名前や場所には NER。再現率を重視して調整する'],
        ['種類付きプレースホルダー', '<code>[NAME]</code>、<code>[EMAIL]</code> に置き換え、テキストを役立つまま保つ'],
        ['監視', '新しいラベル付きデータで確認し直す：商品、キャンペーン、スラングでテキストは変わる']
      ]
    }
  ],
  project: {
    title: 'サポートチケット仕分けツールを作る',
    intro: 'このトラック全体を 1 つの小さなツールで使います。サポートチケットを読み、確信のあるものは振り分け、残りは人に回し、保存する前に個人データをマスクします。スターターコードは Python の標準ライブラリだけを使うので、どこでも動きます。',
    steps: [
      '<b>チケットを集める。</b>短いチケットを 30〜60 件書くか集め、それぞれにチームのラベル（billing、shipping、tech）を付けます。10 件はテストセットとして取り分け、決して学習に使わないでください。',
      '<b>前処理。</b>小文字化し、句読点を除き、トークンに分割します。“not” のような否定語は残します。',
      '<b>分類器を学習する。</b>チームごとに単語を数え、新しいチケットをナイーブベイズでスコア付けします：対数事前確率に、平滑化した単語の対数確率の合計を足します。',
      '<b>確信度を得る。</b>対数スコアを softmax で確率に変え、最上位の確率を確信度として使います。',
      '<b>測定する。</b>テストセットで正解率と、チームごとの適合率、再現率、F1 を表示します。間違ったチケットはすべて読みます。',
      '<b>しきい値を選ぶ。</b>t = 0.5、0.6、… 0.9 のそれぞれで、自動のチケット数と誤振り分け数を数えます。誤振り分けには 12 分、人のチェックには 1 分を割り当て、最も安い t を選びます。',
      '<b>マスクする。</b>保存する前に、メールと電話番号を <code>[EMAIL]</code> と <code>[PHONE]</code> に置き換えます。出力ファイルに個人情報が残っていないことを確認しましょう。',
      '<b>レポートする。</b>各チームに自動で送られたチケット数、人のキューに回った数、推定されるスタッフ作業時間を表示します。'
    ],
    starter: [
      'import math, re',
      'from collections import Counter',
      '',
      'TRAIN = [("charged twice for my order",',
      '          "billing"),',
      '         ("parcel stuck at the depot",',
      '          "shipping"),',
      '         ("app crashes at checkout",',
      '          "tech")]  # TODO: 30+ tickets',
      'TEST = [("refund has not arrived",',
      '         "billing")]  # TODO: 10 tickets',
      'EMAIL = re.compile(r"[\\w.+-]+@[\\w-]+\\.\\w+")',
      'PHONE = re.compile(r"\\d{3}-\\d{4}-\\d{4}")',
      '',
      'def tokens(text):',
      '    return re.findall(r"[a-z]+",',
      '                      text.lower())',
      '',
      'def train(data):',
      '    words, docs = {}, Counter()',
      '    for text, team in data:',
      '        docs[team] += 1',
      '        c = words.setdefault(team,',
      '                             Counter())',
      '        c.update(tokens(text))',
      '    return words, docs',
      '',
      'def predict(model, text):',
      '    words, docs = model',
      '    vocab = set().union(*words.values())',
      '    logp = {}',
      '    for team, c in words.items():',
      '        lp = math.log(docs[team] /',
      '                      sum(docs.values()))',
      '        # TODO：単語ごとに log((count + 1) /',
      '        #   (total + len(vocab))) を足す',
      '        logp[team] = lp',
      '    # TODO：softmax -> (team, confidence)',
      '    best = max(logp, key=logp.get)',
      '    return best, 1.0',
      '',
      'def redact(text):',
      '    text = EMAIL.sub("[EMAIL]", text)',
      '    return PHONE.sub("[PHONE]", text)',
      '',
      'model = train(TRAIN)',
      'for text, team in TEST:',
      '    pred, conf = predict(model, text)',
      '    print(redact(text), pred, team, conf)',
      '# TODO：正解率、チームごとの F1、しきい値'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>クラスの不均衡：</b>1 つのチームをまれにします（チケットの 5%）。全体の正解率とそのチームの再現率を比べ、クラスの重み付けや例の追加を試しましょう。',
      '<b>観点レポート：</b>billing の各チケットをキーワードリストで観点（返金、請求書、プロモ）ごとにタグ付けし、毎週、観点ごとの苦情を数えます。',
      '<b>名前のマスキング：</b>単純なエンティティ検出器として名の一覧を追加し、20 件のチケットに手作業でラベルを付けて、マスキングの再現率を測ります。',
      '<b>ドリフトのチェック：</b>新商品に関するチケットを 10 件追加します。確信度と正解率がどう変わるかを観察し、いつ再学習するかを決めましょう。'
    ]
  }
};
