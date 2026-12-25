/* Serverless on AWS track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Quotas and prices are example values as of 2026; check the official AWS documentation.
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Lambda の基本',
      rows: [
        ['実行環境', 'コールドスタートで作成され、ウォームな間は再利用され、一度に 1 リクエストを処理'],
        ['初期化コード', '環境ごとに一度だけ動く。SDK クライアントの作成や設定の読み込みはここで'],
        ['上限', 'タイムアウトは最長 15 分 · メモリ 128 MB〜10,240 MB · CPU はメモリに比例'],
        ['課金', 'リクエスト + GB 秒（メモリ × 処理時間、1 ms 単位）。arm64 は GB 秒あたりが安い'],
        ['同時実行数', 'rps × 平均処理時間。デフォルトのアカウント上限はリージョンあたり 1,000（ソフトクォータ）']
      ]
    },
    {
      h: '呼び出し方',
      rows: [
        ['同期', 'API Gateway、関数 URL：呼び出し元が待ち、リトライする'],
        ['非同期', 'S3、SNS、EventBridge：Lambda がキューに入れ、デフォルトで 2 回リトライし、その後送信先へ'],
        ['イベントソースマッピング', 'SQS、Kinesis、DynamoDB Streams：Lambda がポーリングしてバッチで渡す'],
        ['部分的なバッチ応答', '失敗した messageId だけを batchItemFailures で返す'],
        ['DLQ / 失敗時の送信先', '最後のリトライ後にイベントが行く場所。必ずアラームを付ける']
      ]
    },
    {
      h: 'API Gateway',
      rows: [
        ['HTTP API', 'シンプルで安い：JWT オーソライザー、Lambda プロキシ、CORS'],
        ['REST API', '機能が多い：API キー、使用量プラン、検証、キャッシュ、WAF'],
        ['プロキシのレスポンス', '{"statusCode": 201, "headers": {...}, "body": "<JSON string>"}'],
        ['401 / 429 / 502', '有効なトークンなし / スロットリング / 関数からの不正なレスポンス'],
        ['タイムアウト', 'デフォルトで約 30 秒：202 を返し、長いジョブはバックグラウンドで実行']
      ]
    },
    {
      h: 'DynamoDB',
      rows: [
        ['PK と SK', 'パーティションキーが項目をグループ化し、ソートキーが並べて範囲指定を可能にする'],
        ['GetItem / Query / Scan', '完全なキー：1 項目 / SK で 1 パーティション / テーブル全体（避ける）'],
        ['GSI', '新しいアクセスパターンのための、同じ項目への別のキー'],
        ['条件付き書き込み', 'attribute_not_exists(pk) などの ConditionExpression：アトミックな確認と書き込み'],
        ['上限', '項目は最大 400 KB · 1 パーティション ≈ 毎秒 1,000 書き込み、3,000 読み込み']
      ]
    },
    {
      h: 'Step Functions と信頼性',
      rows: [
        ['Retry', 'ErrorEquals、IntervalSeconds、MaxAttempts、BackoffRate（2、4、8 秒 …）'],
        ['Catch', '確定エラーは補償ステップ（サーガ）へ送り、その後 Fail ステートへ'],
        ['Standard / Express', '長く監査可能なフロー / 最長 5 分の大量のフロー'],
        ['冪等性キー', 'リトライのたびに同じ（注文 ID）。副作用の前に保存する'],
        ['ジッター付きバックオフ', 'クライアントが同時にリトライしないよう、ランダムに待つ']
      ]
    },
    {
      h: 'デプロイと運用',
      rows: [
        ['AWS SAM', 'Transform: AWS::Serverless-2016-10-31 · sam build · sam deploy --guided'],
        ['最小権限', 'DynamoDBReadPolicy などのポリシーテンプレート。ポリシーごとに 1 テーブル'],
        ['オブザーバビリティ', 'CloudWatch のログ・メトリクス・アラーム、X-Ray のトレース、構造化 JSON ログ'],
        ['日本', '国内で完結する災害対策には東京 ap-northeast-1 と大阪 ap-northeast-3']
      ]
    }
  ],
  project: {
    title: 'サーバーレスの注文サービスを作る（ローカルでシミュレーション）',
    intro: '架空の Hoshi Books のために、AWS 上で動くのと同じ形で小さな注文サービスの中核を作ります：API ハンドラー、キーを持つ DynamoDB 風のテーブル、部分的な失敗に対応する SQS 風のワーカー、冪等な決済です。すべて代用品を使った素の Python で動くので、SAM でデプロイする前に設計をテストできます。',
    steps: [
      '<b>テーブル。</b><code>get_item</code>、<code>query(pk, prefix)</code>、<code>put_if_absent</code>（既存のキーなら例外）を持つ小さなインメモリのテーブルを書きます。',
      '<b>キー。</b>顧客は <code>CUST#id / PROFILE</code>、注文は <code>CUST#id / ORDER#date#id</code> として保存します。ある顧客の 1 か月分の注文を取るクエリを追加します。',
      '<b>API ハンドラー。</b><code>POST /orders</code> 用の <code>handler(event)</code> を書きます：JSON のボディをパースし、<code>qty</code> と <code>book</code> を検証し、JWT のクレームからユーザーを読み、400 か 202 を返します。',
      '<b>キュー。</b>成功したら、SQS の代わりのリストにメッセージを追加します。注文 ID 付きの 202 をすぐに返します。',
      '<b>ワーカー。</b>最大 10 レコードのバッチを受け取り、各注文に請求し、失敗したものだけを <code>batchItemFailures</code> で返す <code>worker(event)</code> を書きます。',
      '<b>冪等性。</b>請求の前に <code>put_if_absent("PAY#" + order_id)</code> を使い、繰り返されたメッセージで二重請求しないようにします。',
      '<b>コスト。</b>想定トラフィックの月額料金を例の価格で見積もる関数を追加します。',
      '<b>テンプレート。</b>デプロイする SAM の <code>template.yaml</code> を書きます：テーブル、2 つの関数、HTTP API イベント、SQS イベント、最小権限のポリシー。'
    ],
    starter: [
      '# Hoshi Books order service: local simulation (standard library only)',
      'import json',
      '',
      'class ConditionFailed(Exception): pass',
      '',
      'TABLE, QUEUE, CHARGES = {}, [], []',
      '',
      'def put_if_absent(pk, sk, item):',
      '    if (pk, sk) in TABLE:',
      '        raise ConditionFailed((pk, sk))',
      '    TABLE[(pk, sk)] = dict(item, PK=pk, SK=sk)',
      '',
      'def query(pk, prefix=""):',
      '    hits = [v for (p, s), v in TABLE.items() if p == pk and s.startswith(prefix)]',
      '    return sorted(hits, key=lambda v: v["SK"])',
      '',
      'def respond(code, data):',
      '    return {"statusCode": code, "headers": {"content-type": "application/json"},',
      '            "body": json.dumps(data)}',
      '',
      'def api_handler(event, context=None):',
      '    # TODO: parse body, validate, store the order, enqueue, return 202',
      '    return respond(501, {"error": "not built yet"})',
      '',
      'def worker(event, context=None):',
      '    failures = []',
      '    # TODO: for each record: idempotent charge; collect failed messageIds',
      '    return {"batchItemFailures": failures}',
      '',
      'print(api_handler({"body": "{}"})["statusCode"])'
    ].join('\n'),
    done: [
      '正しい注文は 202、不正な注文は明確な error フィールド付きの 400 を返す',
      'query("CUST#u-381", "ORDER#2026-12") がその顧客の 12 月の注文だけを日付順に返す',
      '失敗するレコードが 1 件あるバッチで、itemIdentifier がちょうど 1 つ返る',
      '同じバッチでワーカーを 2 回実行しても、各注文の請求はちょうど 1 回',
      'コスト関数が、あなたのトラフィックの数字で月額の見積もりを表示する',
      'template.yaml がテーブルに !Ref を使い、関数ごとに読み取りまたは CRUD のポリシーを持つ'
    ],
    stretch: [
      '注文フローを、Retry と補償ステップを持つ Step Functions の定義としてモデル化する。',
      '冪等性の項目に TTL の値を加え、期限切れのものを削除する関数を作る。',
      'sam deploy でテスト用アカウントにテンプレートをデプロイし、同じテストを実行する。'
    ]
  }
};
