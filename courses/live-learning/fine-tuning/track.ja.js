/* Fine-Tuning track — cheat sheet (all 12 lessons) + mini project (rendered by renderResource in player.js).
 * Written by builder B. Prices and companies in the lessons are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'プロンプト、RAG、ファインチューニングのどれ？',
      rows: [
        ['プロンプト', '入力だけを変える：最も手早く試せて学習も不要だが、長いプロンプトは呼び出しのたびに料金がかかる'],
        ['RAG', '質問時に文書を取得する：変化する事実や出典が必要な事実に'],
        ['ファインチューニング', '多くの例で重みを変える：安定した形式、文体、トーン、ラベル付けのタスクに'],
        ['試す順番', 'プロンプト → プロンプト + 例 → RAG（事実が足りない）→ ファインチューニング（振る舞いがまだ違う）'],
        ['経験則', '<b>振る舞い</b>はファインチューニングし、<b>事実</b>は検索や参照で取得する']
      ]
    },
    {
      h: '学習データ',
      rows: [
        ['形式', 'チャット形式の <b>JSONL</b>：1 行に 1 例、system / user / assistant のメッセージのリスト'],
        ['クリーニング', '空の行と重複行（正規化したテキストで判定）を削除し、個人データをマスクし、古い事実を除く'],
        ['分割', '重複排除の<b>後で</b> 10〜20% を検証用に取り分ける。データが時間とともに届くなら日付で分割する'],
        ['量より質', 'きれいで一貫した例が数百〜数千件あれば、ノイズの多い大量の例に勝る']
      ]
    },
    {
      h: '教師ありファインチューニング（SFT）',
      rows: [
        ['SFT', '（プロンプト、理想的な回答）のペアで、通常の次トークン損失を使って学習する'],
        ['損失マスク', 'プロンプトのトークンは重み 0。回答のトークンだけを学習する'],
        ['交差エントロピー', '<code>−log p(right token)</code>：確信を持って正しければ 0、正しいトークンの確率が低ければ大きい'],
        ['Teacher Forcing', '各位置で、モデルには自分の予測ではなく正しい直前のトークンが与えられる']
      ]
    },
    {
      h: 'LoRA、QLoRA とメモリ',
      rows: [
        ['LoRA', 'ベースを凍結し、選んだ層の横で小さな行列 B·A を学習する。行列あたりのパラメータ数 = <code>r × (d_in + d_out)</code>'],
        ['アダプター', 'メモリにはベースを 1 つ、アダプターは多数（顧客やタスクごと）。または提供用に <code>W + B·A</code> を統合する'],
        ['フル FT のメモリ', 'パラメータあたり約 16 B（重み 2 + 勾配 2 + fp32 コピー 4 + Adam 8）+ 活性化：7B → 約 112 GB + 活性化'],
        ['LoRA のメモリ', '凍結したベースはパラメータあたり 2 B + アダプターのパラメータごとに 16 B + 活性化：7B → 約 18 GB'],
        ['QLoRA', '凍結したベースを 4 ビット（パラメータあたり 0.5 B）で保持し、アダプターは 16 ビット：7B → 約 8 GB。ステップごとに少し遅くなる'],
        ['メモリ不足のとき', '勾配チェックポイント、マイクロバッチの縮小 + 勾配累積、系列の短縮']
      ]
    },
    {
      h: 'ハイパーパラメータ、過学習、忘却',
      rows: [
        ['手順', '<code>steps per epoch = examples ÷ batch size</code>。ファインチューニングでは 1〜3 エポックが多い'],
        ['学習率', 'ウォームアップしてから減衰させる。大まかな出発点：LoRA は約 1e-4〜2e-4、フルファインチューニングは約 1e-5'],
        ['過学習', '学習損失が下がる一方で検証損失が上がる：早めに止める、エポック数を減らす'],
        ['忘却', '狭いタスクのファインチューニングは汎用スキルを損なう：汎用データを混ぜる、LR を下げる、LoRA を使う']
      ]
    },
    {
      h: 'ファインチューニングの評価',
      rows: [
        ['ベースライン', '素のベースではなく、<b>最良のプロンプトを付けた</b>（さらに RAG も使った）ベースモデルに勝つ'],
        ['リークチェック', '正規化後に学習項目と一致する評価項目を除き、クリーンなセットだけで採点する'],
        ['ペアで見る', '同じ項目を両方のモデルで評価：勝ちと負けを数え、負けを読む'],
        ['回帰テストスイート', '固定の汎用スキル（形式、安全性、推論）と、許容される最大の低下幅'],
        ['ゲート', 'クリーンなタスクでの勝利<b>かつ</b>リリースを止める後退なし → リリース。そうでなければ再学習し、同じゲートを再実行する']
      ]
    },
    {
      h: '合成データ',
      rows: [
        ['教師', 'より強力なモデルが、少数の実際のシードから候補を書く'],
        ['フィルタ', '有効な形式 + ラベル → ほぼ重複 → 長さ → 2 回目のラベル付けとの一致（約 40% 以上が除かれる想定）'],
        ['バランス', 'よくあるラベルには上限を設け、少ないラベルにはシードを書く'],
        ['チェック', 'ランダムなサンプルを人がスポットチェックし、品質ゲート（例：≥ 90%）と照らす'],
        ['決してない', '合成した項目を評価セットに入れる。教師を記録し、出力を学習に使うことが規約で認められているか確認する']
      ]
    },
    {
      h: '本番運用',
      rows: [
        ['分類器', '時系列での分割、クラスごとの再現率、信頼度のしきい値 → 確信のない項目は人へ、定期的な再学習'],
        ['ブランドの語り口', 'スタイルガイド → 自動チェック + ブラインド選好テスト。価格などの事実は参照から取得する'],
        ['リクエストあたりのコスト', '<code>(in_tokens × in_price + out_tokens × out_price) / 1e6</code>'],
        ['損益分岐点', '<code>fixed monthly cost ÷ (cost per request saved)</code>：これを下回るならプロンプトを続ける'],
        ['隠れたコスト', 'ラベル付け、再学習ごとの評価、ベースモデル廃止時の再チューニング、自前 GPU のオンコール対応']
      ]
    }
  ],
  project: {
    title: '小さな分類器ヘッドをファインチューニングして、プロンプトに勝つ',
    intro: 'このトラックの内容をノートパソコンで実践します。凍結したテキスト埋め込みの上に小さな分類器の<b>ヘッド</b>を学習させ（凍結したモデルにアダプターを付けるのと同じ考え方です）、ホールドアウトの例で、プロンプトだけのベースラインと比べます。スターターコードは Python と numpy だけを使います。<code>embed()</code> はハッシュによる代用のエンコーダー、<code>prompt_only()</code> はプロンプトを付けた LLM の代用なので、オフラインで動きます。後で本物の埋め込みモデルと本物のプロンプトに差し替えてください。',
    steps: [
      '<b>スターターを実行する。</b>18 件のサポートチケットで softmax ヘッドを学習し、ホールドアウトの 6 件のチケットについて、ヘッドとプロンプトだけのベースラインの正解率を表示します。',
      '<b>データを増やす。</b>ラベルごとに、自分の言葉でチケットを 20 件ずつ追加します。正規化したキーで重複を除き、学習に一切使わないホールドアウトのテストセットを残します。',
      '<b>リークを確認する。</b>小文字化と空白の正規化をした後で、どのテスト用チケットも学習用チケットと一致しないことを確かめます。',
      '<b>調整する。</b>学習率を 3 通り、エポック数を 3 通り試します。検証用の分割を残し、テストの正解率ではなく検証の正解率で設定を選びます。',
      '<b>エラーを読む。</b>両方のモデルについて混同表（正解ラベル × 予測ラベル）を表示し、すべての誤りを読みます。',
      '<b>しきい値を加える。</b>softmax の信頼度がしきい値を下回る予測は “human” に回します。自動で振り分けた割合と、その正解率を報告します。',
      '<b>判断する。</b>どの方法をリリースするか、しきい値はいくつか、リリース後に何を監視するかを 3 行で書きます。'
    ],
    starter: [
      'import zlib',
      'import numpy as np',
      '',
      'LABELS = ["billing", "shipping", "account"]',
      'DATA = [',
      '    ("I was charged twice this month", 0),',
      '    ("refund the extra payment please", 0),',
      '    ("my invoice has the wrong amount", 0),',
      '    ("why is my card billed again", 0),',
      '    ("please send a copy of my receipt", 0),',
      '    ("the price on my bill is too high", 0),',
      '    ("where is my parcel", 1),',
      '    ("the courier has not arrived yet", 1),',
      '    ("package says delivered, not here", 1),',
      '    ("change the delivery address", 1),',
      '    ("tracking number does not work", 1),',
      '    ("the box arrived late and damaged", 1),',
      '    ("I cannot log in to my profile", 2),',
      '    ("reset my password please", 2),',
      '    ("how do I change my email address", 2),',
      '    ("my login code never arrives", 2),',
      '    ("delete my profile and data", 2),',
      '    ("two step sign in keeps failing", 2),',
      ']',
      'TEST = [',
      '    ("I got billed twice for one order", 0),',
      '    ("money taken from my card again", 0),',
      '    ("parcel still not delivered", 1),',
      '    ("courier left the package outside", 1),',
      '    ("forgot my password", 2),',
      '    ("cannot sign in after the update", 2),',
      ']',
      'D = 64',
      '',
      'def embed(text):          # stand-in encoder',
      '    v = np.zeros(D)',
      '    for w in text.lower().split():',
      '        h = zlib.crc32(w.encode())',
      '        v[h % D] += 1.0',
      '    n = np.linalg.norm(v)',
      '    return v / n if n else v',
      '',
      'def prompt_only(text):    # stand-in "LLM"',
      '    t = text.lower()',
      '    if "bill" in t or "charge" in t:',
      '        return 0',
      '    if "parcel" in t or "deliver" in t:',
      '        return 1',
      '    return 2',
      '',
      'def softmax(z):',
      '    z = z - z.max(axis=1, keepdims=True)',
      '    e = np.exp(z)',
      '    return e / e.sum(axis=1, keepdims=True)',
      '',
      'def train_head(X, y, lr=0.5, epochs=200):',
      '    W = np.zeros((D, len(LABELS)))',
      '    b = np.zeros(len(LABELS))',
      '    Y = np.eye(len(LABELS))[y]',
      '    for _ in range(epochs):',
      '        P = softmax(X @ W + b)',
      '        G = (P - Y) / len(X)',
      '        W -= lr * X.T @ G',
      '        b -= lr * G.sum(axis=0)',
      '    return W, b',
      '',
      'def accuracy(pred, y):',
      '    hits = np.array(pred) == y',
      '    return float(hits.mean())',
      '',
      'X = np.array([embed(t) for t, _ in DATA])',
      'y = np.array([l for _, l in DATA])',
      'Xt = np.array([embed(t) for t, _ in TEST])',
      'yt = np.array([l for _, l in TEST])',
      '',
      'W, b = train_head(X, y)',
      'head = list((Xt @ W + b).argmax(axis=1))',
      'base = [prompt_only(t) for t, _ in TEST]',
      'print("prompt-only:", accuracy(base, yt))',
      'print("tuned head: ", accuracy(head, yt))'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>合成データ：</b>ラベルごとにシードを 5 件書き、言い換えを生成し（手作業またはテンプレートで）、ほぼ重複を除いて、テストの正解率が変わるか確かめます。',
      '<b>忘却のチェック：</b>後から 4 つ目のラベルを加えてそれだけでファインチューニングし、最初の 3 つのラベルの正解率がどう変わるか測ります。その後、古いデータを混ぜ直します。',
      '<b>コスト表：</b>両方の方法について、リクエストあたりの価格を仮定し、月の損益分岐ボリュームを計算します。',
      '<b>本物の埋め込み：</b><code>embed()</code> を文埋め込みモデルに置き換えて比べます。'
    ]
  }
};
