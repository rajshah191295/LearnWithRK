/* Serverless on AWS track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'event-sources': {
    quiz: [
      { q: 'API Gateway から Lambda への呼び出しが失敗しました。誰がリトライしますか？', o: ['Lambda がデフォルトで 2 回', 'SQS キュー', '呼び出し元（クライアント）がリトライしない限り誰も', 'EventBridge'], a: 2,
        why: 'API Gateway は Lambda を同期で呼び出します。エラーは呼び出し元に返り、Lambda は同期呼び出しをリトライしません。' },
      { q: 'S3 アップロードで起動する関数が毎回失敗します。デフォルト設定では合計何回実行されますか？', o: ['3 回（1 回 + リトライ 2 回）', '1', '5', 'イベントが 14 日経つまで'], a: 0,
        why: '非同期呼び出しはデフォルトで 2 回リトライされるので合計 3 回試行し、その後、設定されていればイベントは失敗時の送信先へ送られます。' },
      { q: 'イベントソースマッピング（Lambda が代わりにポーリング）を使うソースはどれですか？', o: ['API Gateway と関数 URL', 'S3 と SNS', 'CloudFront と Route 53', 'SQS、Kinesis、DynamoDB Streams'], a: 3,
        why: 'キューとストリームでは、Lambda がレコードを読むポーラーを動かし、関数をバッチで呼び出します。' },
      { q: '非同期とポーリングのソースのハンドラーが、2 回実行されても安全でなければならないのはなぜですか？', o: ['Lambda は常にすべてのイベントを 2 回実行するから', 'これらのソースは少なくとも 1 回配信するので、リトライ後に同じイベントが再び届くことがあるから', 'Python の関数は常に 2 回実行されるから', 'FIFO キューでだけ必要だから'], a: 1,
        why: 'リトライと少なくとも 1 回の配信により、重複は起こりえます。冪等なハンドラーなら無害になります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>Hoshi Books には 3 つのトリガーがあります：「注文する」API、「表紙画像がアップロードされた」S3 イベント、そして毎晩のレポート。それぞれについて、同期・非同期・ポーリングのどれか、誰がリトライするか、失敗したイベントをどこへ送るかを数行で書いてください。',
      hint: 'それぞれに問いかけましょう：人が答えを待っているか？安全にリトライできるか？失敗したときどこを見るか？',
      solution: '# Model answer\n# Place order API  -> sync. The app retries on 5xx with backoff; return clear 4xx for bad input.\n# Cover uploaded   -> async (or S3 -> SQS -> Lambda). Lambda retries 2x; on-failure destination = SQS DLQ + alarm.\n# Nightly report   -> EventBridge schedule (async) starting a Step Functions workflow; Retry/Catch in the workflow,\n#                     failure alert to the team channel.',
      lang: 'python'
    }
  },
  'sqs-batch': {
    quiz: [
      { q: '10 件の SQS メッセージのバッチに不正なメッセージが 1 件あり、ハンドラーが例外を投げました。部分的なバッチ応答がない場合、何が起きますか？', o: ['不正なメッセージだけがキューに戻る', '不正なメッセージが削除される', '10 件すべてが再び見えるようになり、もう一度処理される', 'Lambda がバッチをすぐに DLQ へ移す'], a: 2,
        why: '例外を投げるとバッチ全体が失敗し、10 件すべてが戻ってきます。正常な 9 件が再実行され、二重請求になりえます。' },
      { q: 'm7 だけをリトライさせるには、ハンドラーは何を返すべきですか？', o: ['{"batchItemFailures": [{"itemIdentifier": "<m7 messageId>"}]}', '{"statusCode": 500}', 'None', '{"retry": ["m7"]}'], a: 0,
        why: 'ReportBatchItemFailures を有効にし、失敗した messageId だけを並べた batchItemFailures を返します。それ以外は削除されます。' },
      { q: '関数のタイムアウトは 30 秒です。出発点として AWS が勧めるキューの可視性タイムアウトは？', o: ['30 s', '15 s', '60 s', '180 秒以上（関数タイムアウトの 6 倍）'], a: 3,
        why: '関数タイムアウトの 6 倍あれば、ポーラーによるリトライの余裕ができ、処理中のメッセージが再び渡されることはありません。' },
      { q: '再ドライブポリシーの maxReceiveCount = 3 は何をしますか？', o: ['バッチサイズを 3 に制限する', '削除されずに 3 回受信されると、SQS がメッセージをデッドレターキューへ移す', '3 つの関数を並列で実行する', 'メッセージを 3 日間保持する'], a: 1,
        why: '毒メッセージのリトライ回数に上限を設け、その後 DLQ に退避して調査と再ドライブを可能にします。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>各ボディが <code>{"order": id, "amount": n}</code> の SQS バッチを処理するワーカーのハンドラーを書いてください。50,000 を超える金額は失敗させます（不正チェック）。正しい <code>batchItemFailures</code> を返し、3 つのレコードでテストしましょう。',
      hint: 'event["Records"] をループし、それぞれを try/except で囲み、失敗したものの messageId だけを集めます。',
      solution: 'import json\n\ndef process(order):\n    if order["amount"] > 50_000:\n        raise ValueError("fraud check")\n\ndef handler(event, context=None):\n    failures = []\n    for r in event["Records"]:\n        try:\n            process(json.loads(r["body"]))\n        except Exception:\n            failures.append({"itemIdentifier": r["messageId"]})\n    return {"batchItemFailures": failures}\n\nev = {"Records": [\n  {"messageId": "a1", "body": json.dumps({"order": 1, "amount": 3200})},\n  {"messageId": "a2", "body": json.dumps({"order": 2, "amount": 80000})},\n  {"messageId": "a3", "body": json.dumps({"order": 3, "amount": 1800})}]}\nprint(handler(ev))   # {\'batchItemFailures\': [{\'itemIdentifier\': \'a2\'}]}',
      lang: 'python'
    }
  },
  'sam-template': {
    quiz: [
      { q: 'Transform: AWS::Serverless-2016-10-31 の行は何をしますか？', o: ['AWS CLI をインストールする', 'Python のコードを YAML に変換する', 'SAM のリソース型を標準リソースに展開するよう CloudFormation に指示する', 'リージョンを設定する'], a: 2,
        why: 'SAM は CloudFormation のトランスフォームです。短い AWS::Serverless::* 型がデプロイ時に完全なリソースへ展開されます。' },
      { q: '関数の環境変数で !Ref OrdersTable を使うのはなぜですか？', o: ['生成された実際のテーブル名を渡すので、環境ごとにコードをハードコードしなくて済む', 'テーブルを公開する', 'テーブルのデータを関数にコピーする', 'すべてのプロパティで必須だから'], a: 0,
        why: '物理名はスタックごとに異なります。!Ref がデプロイ時に渡すので、同じテンプレートが開発・ステージング・本番で動きます。' },
      { q: 'DynamoDBReadPolicy ポリシーテンプレートは関数に何を与えますか？', o: ['DynamoDB の完全な管理者アクセス', 'すべてのテーブルへの読み書き', 'AWS コンソールへのアクセス', '指定したテーブルへの読み取り専用アクセス'], a: 3,
        why: 'ポリシーテンプレートは既製の最小権限ポリシーです。これは指定した 1 つのテーブルへの読み取り操作を許可します。' },
      { q: 'CloudFormation を手で書くと忘れやすい、HttpApi イベントが追加するリソースはどれですか？', o: ['VPC', 'API Gateway が関数を呼び出すことを許可する Lambda の権限', 'S3 バケット', 'NAT ゲートウェイ'], a: 1,
        why: 'AWS::Lambda::Permission がなければ、API Gateway は関数を呼べません。SAM がそれを作ってくれます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>テンプレートを拡張します：<code>POST /orders</code> 用に、OrdersTable へ<b>書き込み</b>ができ、タイムアウト 15 秒の <code>CreateOrderFunction</code> を追加してください。YAML ブロックを書きましょう。',
      hint: 'GetOrderFunction をコピーし、ハンドラー、イベント、ポリシーテンプレート（CRUD 用のポリシーがあります）を変え、Timeout を上書きします。',
      solution: '  CreateOrderFunction:\n    Type: AWS::Serverless::Function\n    Properties:\n      Handler: app.create_order\n      CodeUri: src/\n      Timeout: 15\n      Environment:\n        Variables:\n          TABLE: !Ref OrdersTable\n      Policies:\n        - DynamoDBCrudPolicy:\n            TableName: !Ref OrdersTable\n      Events:\n        CreateOrder:\n          Type: HttpApi\n          Properties:\n            Path: /orders\n            Method: post',
      lang: 'yaml'
    }
  }
});
