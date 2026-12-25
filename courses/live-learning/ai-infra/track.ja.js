/* AI Infrastructure track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Hardware numbers and prices are example values for teaching; check your own provider and hardware. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'メモリの計算',
      rows: [
        ['重み', 'パラメータ数 × 重みあたりのバイト数: fp16 = 2、int8 = 1、int4 = 0.5（fp16 の 7B = 14 GB）'],
        ['学習のメモリ', '混合精度と Adam でパラメータあたり約 16 バイト（活性値は別）'],
        ['トークンあたりの KV キャッシュ', '2 × 層数 × KV ヘッド数 × ヘッドサイズ × 1 つの数のバイト数'],
        ['ユーザーあたりの KV キャッシュ', 'トークンあたりのサイズ × コンテキスト長。128 KiB × 8,192 トークン = 1 GiB'],
        ['GPU あたりのユーザー数', '(GPU メモリ − 重み − ランタイム) ÷ ユーザーあたりのキャッシュ。多くの場合これが本当の容量の上限']
      ]
    },
    {
      h: 'レイテンシの指標',
      rows: [
        ['TTFT', '最初のトークンまでの時間: キュー待ち + プレフィル。プロンプト長と負荷で伸びる'],
        ['TPOT', 'デコード中の出力トークンあたりの時間。バッチサイズで伸びる'],
        ['デコードの上限', '1 ユーザーの毎秒トークン数 ≤ メモリ帯域幅 ÷ トークンごとに読む重みのバイト数'],
        ['パーセンタイル', 'p50 = 典型的なユーザー、p95 / p99 = テール。平均を目標にしない'],
        ['SLO とエラーバジェット', '例えば最初のトークンの 95% を 800 ms 以内に。残りの 5% がバジェット']
      ]
    },
    {
      h: 'サービングの技法',
      rows: [
        ['連続バッチ処理', 'デコードの毎ステップでスロットを補充。スループットが上がり、待ち時間は短く'],
        ['ページ化 KV キャッシュ', '会話が伸びるたびに小さなページでキャッシュを割り当てる。使わない長さのためにメモリを確保しない'],
        ['量子化', '重みあたりのビットを減らす: GPU が減り、メモリ転送も減る。品質は自分のテストで測る'],
        ['コンテキストの上限', 'リクエストごとにプロンプトと答えの長さに上限を設け、1 つの機能がキャッシュを埋めないようにする'],
        ['キューを分ける', '非常に長いプロンプトは専用のキューに送り、短いリクエストの TTFT を低く保つ']
      ]
    },
    {
      h: 'スケールアウト',
      rows: [
        ['データ並列', 'GPU（またはグループ）ごとに全体のコピー。容量は増えるが、モデルが入ることが前提'],
        ['テンソル並列', '各層を GPU に分割。層ごとに all-reduce があるので 1 台のサーバー内に収める'],
        ['パイプライン並列', 'GPU ごとに層のまとまり。バブル = (ステージ数 − 1) ÷ (マイクロバッチ数 + ステージ数 − 1)'],
        ['オートスケールの指標', 'キューの長さ、処理中のリクエスト数、KV キャッシュ使用率。CPU 使用率ではない'],
        ['コールドスタート', 'ノード + イメージ + 重みの読み込み + ウォームアップ。数分かかることが多いので、分かっているピークの前にスケールする']
      ]
    },
    {
      h: 'コストと計画',
      rows: [
        ['100 万トークンあたりのコスト', 'GPU の 1 時間の料金 ÷ (毎秒トークン数 × 3,600) × 1,000,000'],
        ['稼働率', '実コスト = フル稼働時のコスト ÷ 支払った時間のうち GPU が忙しい割合'],
        ['損益分岐点', '自前ホスティングの月の固定費 ÷ API のリクエストあたりのコスト'],
        ['リトルの法則', '処理中のリクエスト数 = 到着率 × 1 件あたりの時間'],
        ['容量の連鎖', 'ユーザー → ピーク時の毎秒リクエスト → 処理中 → ÷ GPU あたりのストリーム → + 余裕 → ゾーン']
      ]
    }
  ],
  project: {
    title: 'GPU 容量・コスト計算機',
    intro: 'モデルとトラフィックの予測を GPU の計画に変える、小さなコマンドラインの計算機を作ります: モデルは入るか、GPU 1 枚で何ユーザー扱えるか、ピークに何枚の GPU が必要か、100 万トークンにいくらかかるか。このトラックのすべてのレッスンを、実際の計画会議で使い回せる 1 つのツールにまとめます。',
    steps: [
      '<b>モデルのメモリ。</b> <code>weights_gb(params, bytes_per_weight)</code> と <code>kv_bytes_per_token(layers, kv_heads, head_dim, bytes)</code> を書きます。',
      '<b>GPU あたりのユーザー数。</b> <code>users_per_gpu(gpu_gib, weights_gib, runtime_gib, kv_per_token, context)</code> を書き、重みが入らないときは拒否（エラーを発生）します。',
      '<b>ピーク時の負荷。</b> ピーク時間の割合とリトルの法則を使って <code>in_flight(daily_users, chats, peak_share, seconds)</code> を書きます。',
      '<b>GPU。</b> 組み合わせます: 必要な GPU = ceil(処理中 ÷ GPU あたりのストリーム)。GPU あたりのストリームは、KV キャッシュの上限と負荷試験の上限の小さい方です。その後、余裕を足します。',
      '<b>コスト。</b> <code>cost_per_million(price_per_hour, tokens_per_s, utilisation)</code> と、計画した GPU の月額（730 時間）を追加します。',
      '<b>レポート。</b> 分かりやすい表を 1 つ表示し、レッスンの数字（8K で 60 ユーザー、GPU 16 枚、$3.47）で計算機をテストします。'
    ],
    starter: [
      '"""GPU capacity and cost calculator (standard library only). Example numbers."""',
      'import math',
      '',
      'HOURS_PER_MONTH = 730',
      '',
      'def weights_gb(params, bytes_per_weight):',
      '    return params * bytes_per_weight / 1e9',
      '',
      'def kv_bytes_per_token(layers, kv_heads, head_dim, bytes_per=2):',
      '    return 2 * layers * kv_heads * head_dim * bytes_per',
      '',
      'def users_per_gpu(gpu_gib, weights_gib, runtime_gib, kv_per_token, context):',
      '    free = gpu_gib - weights_gib - runtime_gib',
      '    if free <= 0:',
      '        raise ValueError("model does not fit on this GPU")',
      '    # TODO: divide the free memory by the cache one user needs',
      '    ...',
      '',
      'def in_flight(daily_users, chats, peak_share, seconds):',
      '    # TODO: peak requests per second x seconds per request',
      '    ...',
      '',
      'def cost_per_million(price_per_hour, tokens_per_s, utilisation=1.0):',
      '    return price_per_hour / (tokens_per_s * 3600) * 1_000_000 / utilisation',
      '',
      'if __name__ == "__main__":',
      '    kv = kv_bytes_per_token(32, 8, 128)          # 131072',
      '    print(users_per_gpu(80, 15, 5, kv, 8192))    # expect 60',
      '    print(round(cost_per_million(3.00, 480, 0.5), 2))   # 3.47'
    ].join('\n'),
    done: [
      'users_per_gpu(80, 15, 5, 131072, 8192) が 60 を返し、2,048 トークンでは 240 を返す',
      'in_flight(200000, 3, 0.15, 8) が 200 を返し、GPU あたり 16 ストリーム・余裕 20% の計画で GPU 16 枚になる',
      'cost_per_million(3.00, 480, 0.5) が 3.47 を表示する',
      '入らないモデルは、負の数を返すのではなく分かりやすいエラーを発生させる',
      'レポートが入力と結果を、マネージャーが読める 1 つの表で示す'
    ],
    stretch: [
      '量子化を追加: fp16、int8、int4 を選べるようにし、それぞれの GPU 数とコストを示す。',
      'API か自前ホスティングかのレッスンのように、損益分岐の量を含む API との比較を追加する。',
      '小さな JSON ファイルから入力を読み、いくつものシナリオを並べて比べられるようにする。'
    ]
  }
};
