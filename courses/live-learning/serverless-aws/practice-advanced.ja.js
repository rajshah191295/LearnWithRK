/* Serverless on AWS track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'step-functions': {
    quiz: [
      { q: 'Retry が IntervalSeconds 2、MaxAttempts 3、BackoffRate 2 のとき、各リトライ前の待ち時間は？', o: ['2 s, 2 s, 2 s', '2 s, 4 s, 8 s', '2 s, 4 s, 6 s', '1 s, 2 s, 4 s'], a: 1,
        why: '各待ち時間は前回 × BackoffRate です：2、4、8 秒で、合計 14 秒です。' },
      { q: 'カードが拒否されました（確定エラー）。ワークフローはどうすべきですか？', o: ['バックオフ付きで 10 回リトライする', '無視して注文を出荷する', '1 日待ってから再試行する', 'Catch して、確保した在庫を戻すなどの補償ステップを実行する'], a: 3,
        why: '確定エラーのリトライは時間の無駄です。Catch して前のステップを取り消し（サーガ）、明確なエラーを持つ Fail ステートで終えます。' },
      { q: 'サーガとは何ですか？', o: ['業務トランザクションをステップに分け、後のステップが失敗したら各ステップに補償処理を行う方式', 'サービスをまたぐ 1 つのデータベーストランザクション', '長時間動く Lambda 関数', 'SQS キューの一種'], a: 0,
        why: 'サーガは 1 つの分散トランザクションを、ローカルなステップと取り消しステップで置き換えます。これがサーバーレスのフローの一貫性を保つ方法です。' },
      { q: '1 分間に 5,000 件の短いチェック（各 2 秒未満）を処理します。通常はどのワークフロー種別が合いますか？', o: ['Standard。1 年分の履歴が残るから', 'ワークフローを使わず cron ジョブにする', 'Express。実行回数と時間で課金され、大量の短いフロー向け', 'Wait ステート付きの Standard'], a: 2,
        why: 'Express ワークフローは最長 5 分の大量のフローに、Standard は注文のような長時間で監査可能なフローに向きます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>注文フローに配送予約のステップ <code>BookCourier</code> を ChargeCard の後に追加します。これが確定的に失敗したら、顧客への返金<b>と</b>在庫の解放が必要です。YAML のステートを書いてください（Task 名と Catch/Next だけ）。',
      hint: '補償は逆順に実行します。最後に成功したステップから取り消します。',
      solution: '  ChargeCard:\n    Type: Task\n    Resource: arn:aws:states:::lambda:invoke\n    Catch:\n      - ErrorEquals: [States.ALL]\n        Next: ReleaseStock\n    Next: BookCourier\n  BookCourier:\n    Type: Task\n    Resource: arn:aws:states:::lambda:invoke\n    Retry:\n      - ErrorEquals: [CourierBusy]\n        IntervalSeconds: 5\n        MaxAttempts: 2\n        BackoffRate: 2\n    Catch:\n      - ErrorEquals: [States.ALL]\n        Next: RefundCard\n    Next: ShipOrder\n  RefundCard:\n    Type: Task\n    Resource: arn:aws:states:::lambda:invoke\n    Next: ReleaseStock\n  ReleaseStock:\n    Type: Task\n    Resource: arn:aws:states:::lambda:invoke\n    Next: OrderFailed',
      lang: 'yaml'
    }
  },
  'idempotency': {
    quiz: [
      { q: '請求は成功したが関数が確認前にタイムアウトし、キューがリトライしました。対策がない場合、¥4,800 の注文に顧客はいくら払いますか？', o: ['¥4,800', '¥0', '¥9,600', '¥2,400'], a: 2,
        why: 'リトライで請求がもう一度実行されるので、顧客は 2 回請求されます：¥9,600。' },
      { q: '冪等性キーに向いている値はどれですか？', o: ['ハンドラー内で生成したランダムな UUID', '注文 ID か呼び出し元が送るキー（リトライのたびに同じ）', '現在のタイムスタンプ', 'Lambda のリクエスト ID'], a: 1,
        why: 'キーはリトライをまたいで同じでなければなりません。UUID、タイムスタンプ、リクエスト ID は試行ごとに変わります。' },
      { q: '「キーを読んで、無ければ書く」ではなく条件付き書き込みを使う理由は？', o: ['項目あたりの料金が安いから', '暗号化を省略できるから', 'テーブルなしで動くから', '確認と書き込みがアトミックに行われ、同時に動く 2 つの実行が両方成功することはないから'], a: 3,
        why: '読んでから書く方式には競合があり、両方の実行が「存在しない」と読むことがあります。条件はサーバー上で書き込みと一緒に評価されます。' },
      { q: '冪等性テーブルが永遠に大きくなるのをどう防ぎますか？', o: ['TTL 属性に有効期限を入れ、DynamoDB に古いキーを削除させる', '毎晩テーブルを削除する', 'Scan で項目を削除する', '代わりにキーを Lambda のメモリに置く'], a: 0,
        why: 'DynamoDB TTL は期限切れの項目を追加料金なしでバックグラウンド削除します。24 時間あれば通常のリトライ期間をカバーできます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>パートナーが <code>Idempotency-Key</code> ヘッダー付きの Webhook を送り、200 を受け取るまでリトライします。キーごとに歓迎メールを 1 回だけ送り、繰り返しには同じレスポンスを返す Python のハンドラーを書いてください（テーブルの代わりに dict を使います）。',
      hint: '副作用の前に put-if-absent でキーを保存し、繰り返しのときは保存済みのレスポンスを返します。',
      solution: 'TABLE, SENT = {}, []\n\ndef put_if_absent(key, item):\n    if key in TABLE:\n        return False\n    TABLE[key] = item\n    return True\n\ndef handler(event):\n    key = "HOOK#" + event["headers"]["Idempotency-Key"]\n    if not put_if_absent(key, {"status": "IN_PROGRESS"}):\n        return TABLE[key].get("response", {"statusCode": 409})\n    SENT.append(event["email"])                      # the side effect\n    TABLE[key] = {"status": "DONE", "response": {"statusCode": 200}}\n    return TABLE[key]["response"]\n\ne = {"headers": {"Idempotency-Key": "k-55"}, "email": "aoi@example.com"}\nprint(handler(e), handler(e), len(SENT))   # 200 twice, then 1 charge',
      lang: 'python'
    }
  },
  'concurrency': {
    quiz: [
      { q: '平均 0.25 秒の関数に毎秒 5,000 リクエストが来ます。必要な同時実行数はいくつですか？', o: ['1,250', '5,000', '20,000', '250'], a: 0,
        why: '同時実行数 = 1 秒あたりのリクエスト数 × 処理時間 = 5,000 × 0.25 = 1,250。リージョンあたりデフォルトの 1,000 を超えます。' },
      { q: 'アカウント上限 1,000 のもとで、checkout に予約済み同時実行数 100 を設定しました。正しいのはどれですか？', o: ['checkout は最大 1,000 まで使える', 'checkout は 100 が保証され、上限も 100。他の関数は 900 を共有する', 'すべての関数が 100 ずつ得る', 'checkout は常に 100 の温かい環境を持つ'], a: 1,
        why: '予約済み同時実行数は下限であり上限でもあります。環境を事前に温めるわけではありません。それはプロビジョニングされた同時実行です。' },
      { q: 'プロビジョニングされた同時実行は何のためにありますか？', o: ['アカウント上限を引き上げるため', '騒がしい関数に上限を設けるため', '失敗したイベントをリトライするため', '環境を初期化済みにしておき、呼び出しがコールドスタートを避けられるようにするため（オンの間は課金）'], a: 3,
        why: 'その数の環境のコールドスタートをなくします。コストを抑えるため、ピークの時間帯だけに設定しましょう。' },
      { q: 'Lambda はピークに耐えられますが、データベースは耐えられません。最も効果的なのは？', o: ['関数のメモリを増やす', 'アカウント上限を大きくする', 'API と書き込み処理の間にキューを置き、ワーカーの同時実行数に上限を設ける', 'あらゆるリトライをなくす'], a: 2,
        why: 'キューがスパイクを吸収し、ワーカーはデータベースが耐えられるペースで書き込めます。Lambda をさらにスケールさせても、データベースを過負荷にするだけです。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>キャンペーンで 3,200 rps が 20 分間続くと予測され、関数は 0.4 秒かかります。アカウント上限は 1,000 で、その時間帯に他の関数が約 150 を使います。必要な同時実行数、収まるかどうか、2 倍の安全マージンでいくつ申請すべきかを表示する短い Python のチェックを書いてください。',
      hint: '必要数 = rps × 処理時間。必要数 + 他の関数 を上限と比べます。申請するのは 2 × (必要数 + 他の関数)。',
      solution: 'rps, dur, limit, others = 3200, 0.4, 1000, 150\nneed = rps * dur                      # 1280\nprint(need, need + others <= limit)   # 1280.0 False\nprint(int(2 * (need + others)))       # ask for 2860, or buffer writes in SQS',
      lang: 'python'
    }
  }
});
