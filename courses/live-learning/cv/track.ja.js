/* Computer Vision track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations, Intermediate, Advanced and Real world. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '数値としての画像',
      rows: [
        ['ピクセル', '0〜255 の 3 つの数値 R、G、B（uint8）。グレー画像は 1 チャネル'],
        ['形', 'NumPy / OpenCV は <code>H × W × C</code>、PyTorch のバッチは <code>N × C × H × W</code>'],
        ['メモリ', '<code>H · W · C</code> バイト：1920 × 1080 の RGB フレーム 1 枚 ≈ 6.2 MB'],
        ['グレー', '<code>0.299 R + 0.587 G + 0.114 B</code>。目が緑に最も敏感なので、緑の比重が最も大きい'],
        ['BGR の落とし穴', '<code>cv2.imread</code> は BGR を返す。<code>cv2.cvtColor(img, cv2.COLOR_BGR2RGB)</code> で変換する'],
        ['インデックス作成', '<code>img[row, col]</code> = <code>img[y, x]</code>。ただし OpenCV の点とサイズは <code>(x, y)</code> / <code>(w, h)</code>']
      ]
    },
    {
      h: '古典的 CV と幾何',
      rows: [
        ['畳み込み', '小さなカーネルを画像上でスライドさせ、積を合計する。コストは <code>O(H · W · k²)</code>'],
        ['Sobel', 'Gx = [−1 0 1] で横方向、Gy で縦方向。エッジの強さは <code>√(Gx² + Gy²)</code>'],
        ['Canny', 'ぼかし → Sobel → エッジを細くする（非最大値抑制）→ ヒステリシスしきい値'],
        ['キーポイント', 'ORB：FAST コーナー + 256 ビットのバイナリ記述子。ハミング距離で比較する'],
        ['比率テスト', '<code>d1 &lt; 0.75 · d2</code> のとき（2 番目の候補より明らかに良いとき）だけマッチを残す'],
        ['ホモグラフィー', '3 × 3 行列、自由度 8、4 つ以上のマッチが必要。外れ値を無視するため RANSAC で当てはめる']
      ]
    },
    {
      h: 'ビジョンモデルの学習',
      rows: [
        ['データ拡張', '反転、回転、切り抜き、色のゆらぎ、ノイズをその場で加える。検証では固定のリサイズ + 中央切り抜きを使う'],
        ['転移学習', '事前学習済みの重みから始め、ヘッドを付け替え、まずヘッドを学習し、次に小さな学習率で深い層をファインチューニングする'],
        ['前処理', '入力サイズにリサイズまたはレターボックスし、0〜1 にスケーリングし、学習時の平均・標準偏差で正規化し、N, C, H, W に並べ替える'],
        ['学習時と同じに', 'モデルの学習時と全く同じリサイズと正規化を使う。そうしないと正解率が気付かないうちに下がる']
      ]
    },
    {
      h: '検出とセグメンテーション',
      rows: [
        ['検出の出力', '物体ごとに：ボックス、クラス、信頼度スコア'],
        ['IoU', '<code>area(A ∩ B) / area(A ∪ B)</code>、0 から 1'],
        ['NMS', 'スコアで並べ、残したボックスとの IoU がしきい値（多くは 0.45〜0.7）を超えるボックスを削除する'],
        ['YOLO', 'S × S グリッドを 1 パスで処理：<code>S × S × (B·5 + C)</code> 個の数値。v1 = 7 × 7 × 30 = 1,470'],
        ['適合率 / 再現率', '適合率 = TP / (TP + FP)、再現率 = TP / (TP + FN)。一致にはしきい値以上の IoU が必要'],
        ['mAP', 'クラスごとの適合率–再現率曲線の下の面積を平均したもの。COCO は IoU 0.5〜0.95 で平均する'],
        ['セグメンテーション', 'ピクセルごとのクラス：セマンティック、インスタンス、パノプティック。mIoU や Dice で評価する']
      ]
    },
    {
      h: '現代のモデル',
      rows: [
        ['ViT', '画像を 16 × 16 のパッチに分割：224² → Transformer 向けの 196 トークン（+1 個の [CLS]）'],
        ['アテンションのコスト', 'トークン数に対して <code>O(N²)</code>：パッチサイズを半分にするとトークンは 4 倍、アテンションのコストは約 16 倍'],
        ['CLIP', '画像エンコーダーとテキストエンコーダーを、一致するペアが同じ空間で高いコサイン類似度になるように学習する'],
        ['ゼロショット', '「a photo of a cat」のようなプロンプトをエンコードし、コサイン × logit スケール（≈ 100）を取り、softmax をかける'],
        ['OCR', '二値化し、テキスト行を見つけ、文字を認識する。CTC を使えば、行をグリフに切り分けずにモデルが読める']
      ]
    },
    {
      h: '実践',
      rows: [
        ['コストに基づくしきい値', '<code>missed × cost_miss + false_alarms × cost_alarm</code>。確認の処理能力に収まる最も安いものを選ぶ'],
        ['まれな欠陥', '欠陥が 2% なら「すべて良品」で 98% 正解になる：代わりに見逃し、誤報、金額を報告する'],
        ['カウント', '手で数えた画像で MAE を測る。NMS の IoU は隣接物体の IoU と重複ボックスの IoU の間に置く'],
        ['プライバシー', '顔やナンバープレートの検出器は再現率重視で調整し、ボックスを 10〜30% パディングし、大きなブロックでモザイク化し、保存前にぼかす'],
        ['レイテンシ予算', '前処理 + 推論 + 後処理で 1 フレームあたり <code>1000 / fps</code> ms。約 20% の余裕を残す'],
        ['モデルサイズ', 'パラメーター数 × バイト数：fp32 = 4、fp16 = 2、int8 = 1。int8 には実画像のキャリブレーションセットが必要'],
        ['ターゲット上で測定', '実際のカメラとデバイスで、その照明、解像度、温度のもとで時間を測り、テストする']
      ]
    }
  ],
  project: {
    title: '物体カウンターを作って評価する',
    intro: 'このトラックを実践しましょう：自分で撮った写真の中の単純な物体（硬貨、ペットボトルのキャップ、ねじ、お菓子）を数え、誤差を正直に測定し、実システムのようにパイプラインを調整します。スターターコードは OpenCV と NumPy だけを使い、写真がまだなければ合成のテスト画像を作ります。',
    steps: [
      '<b>データを集める。</b>無地の背景に置いた 3〜25 個の物体を、スマートフォンで 10〜20 枚撮影します。各写真の正しい個数を <code>labels.csv</code> ファイル（<code>filename,count</code>）に書きます。',
      '<b>読み込んで確認する。</b>各写真を <code>cv2.imread</code> で読み込み、表示用に BGR を RGB に変換し、形状とメモリサイズを表示します。',
      '<b>前処理する。</b>長辺が 800 px になるようにリサイズし、グレーに変換し、軽くぼかしてノイズを取り除きます。',
      '<b>セグメンテーションする。</b>大津のしきい値処理で物体を背景から分離し、モルフォロジーのオープニングでマスクを整えます。',
      '<b>数える。</b>連結成分か輪郭を見つけ、最小面積より小さいものを除外します。数えた各物体にボックスと番号を描きます。',
      '<b>評価する。</b>ラベル付きの全写真で平均絶対誤差（MAE）を計算し、最も悪い 3 枚の写真を列挙します。',
      '<b>デバッグする。</b>最も悪い写真を見ます。接している物体が 1 つにまとまっていませんか？ 影が数えられていませんか？ 距離変換 + watershed、または照明の改善で修正し、MAE をもう一度測定します。',
      '<b>判断する。</b>ビジネスルール（例：「5 個未満でアラート」）を決め、ラベル付きのセットで誤ったアラートがいくつ出るかを数えます。',
      '<b>時間を測る。</b>写真 1 枚あたりの時間を測り、パイプラインがどのフレームレートで動けるかを述べます。'
    ],
    starter: [
      'import csv, os, time',
      'import cv2',
      'import numpy as np',
      '',
      'def demo_image(n=7, seed=1):',
      '    """合成写真：暗いテーブルの上に明るい円盤が n 個。"""',
      '    rng = np.random.default_rng(seed)',
      '    img = np.full((480, 640, 3), 40, np.uint8)',
      '    for _ in range(n):',
      '        x, y = rng.integers(60, 580), rng.integers(60, 420)',
      '        cv2.circle(img, (int(x), int(y)), 28, (200, 200, 210), -1)',
      '    return img',
      '',
      'def load_set(folder="photos", labels="labels.csv"):',
      '    if not os.path.exists(labels):',
      '        return [("demo", demo_image(), 7)]',
      '    with open(labels, newline="") as f:',
      '        rows = list(csv.reader(f))[1:]',
      '    return [(n, cv2.imread(os.path.join(folder, n)), int(c)) for n, c in rows]',
      '',
      'def preprocess(img, side=800):',
      '    s = side / max(img.shape[:2])',
      '    img = cv2.resize(img, None, fx=s, fy=s) if s < 1 else img',
      '    grey = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)',
      '    return cv2.GaussianBlur(grey, (5, 5), 0)',
      '',
      'def count(grey, min_area=200):',
      '    # TODO: 大津のしきい値処理、モルフォロジーのオープニング、その後',
      '    # cv2.connectedComponentsWithStats。小さな成分を除外する',
      '    return 0',
      '',
      'data = load_set()',
      'errors, t0 = [], time.perf_counter()',
      'for name, img, true in data:',
      '    pred = count(preprocess(img))',
      '    errors.append(abs(pred - true))',
      '    print(f"{name}: predicted {pred}, true {true}")',
      'ms = (time.perf_counter() - t0) * 1000 / len(data)',
      'print(f"MAE {sum(errors) / len(errors):.2f} · {ms:.1f} ms per photo")'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>接している物体：</b>距離変換と watershed で結合した塊を分割し、前後の MAE を比較します。',
      '<b>学習済み検出器：</b>ラベル付きの写真 50 枚で小さな事前学習済み検出器をファインチューニングし、NMS 後のボックスを数え、棚のカウントのレッスンのように自分のデータで NMS の IoU しきい値を調整します。',
      '<b>コストに基づくしきい値：</b>アラートの見逃しと誤ったアラートにコストを付け、最小面積の設定を掃引し、合計コストで選びます。',
      '<b>エッジで：</b>カウンターをスマートフォンか Raspberry Pi のカメラで動かし、毎秒フレーム数を測り、先に決めた予算に収まるかを確認します。'
    ]
  }
};
