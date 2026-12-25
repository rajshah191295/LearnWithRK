/* Serverless on AWS track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lambda-run': {
    quiz: [
      { q: 'Python の Lambda 関数では、データベースのクライアントをどこで作るべきですか？', o: ['ハンドラーの中。呼び出しごとに新しいクライアントを得るため', 'ハンドラーの外。環境ごとに一度だけ動く初期化コードの中', 'ハンドラーが呼ぶ別の Lambda 関数の中', '/tmp の中。アカウント内のすべての関数で共有するため'], a: 1,
        why: '初期化コードは実行環境ごとに一度だけ動き、ウォームな呼び出しで再利用されます。ハンドラー内でクライアントを作ると、毎回準備をやり直すことになります。' },
      { q: '2 つのリクエストが同時に届き、空いている環境がありません。Lambda はどうしますか？', o: ['最初のリクエストが終わるまで 2 つ目を待たせる', '同じ環境で 2 つのスレッドとして両方を実行する', '2 つ目をエラーで拒否する', '2 つ目の実行環境を作り、同時実行数が増える'], a: 3,
        why: '各環境は一度に 1 リクエストを処理するので、Lambda は同時実行の上限まで環境を増やしてスケールアウトします。' },
      { q: 'メモリ 0.5 GB の関数が 1 回 120 ms で、月に 1,000,000 回実行されます。何 GB 秒になりますか？', o: ['60,000', '120,000', '600', '6,000'], a: 0,
        why: '0.5 GB × 0.12 秒 × 1,000,000 = 60,000 GB 秒。$0.0000166667 で約 $1.00 のコンピュート、加えてリクエスト分が $0.20 です。' },
      { q: '関数内のグローバルなカウンターが、ユーザーによって違う値を示します。なぜですか？', o: ['Python のグローバル変数は毎回リセットされるから', 'Lambda がグローバル変数を暗号化するから', 'ユーザーごとに別の実行環境に当たることがあり、それぞれが独自のメモリを持つから', 'カウンターはデフォルトで DynamoDB に保存されるから'], a: 2,
        why: 'グローバル変数は環境ごとに存在します。複数の環境が並行して動き、いつでも削除されうるので、本当の状態はデータベースに置きます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>Hoshi Books の検索関数は 1 GB を使い、平均 300 ms です。月に 2,000,000 回呼ばれます。月額コストを返す短い Python 関数を書き（例の価格：GB 秒あたり $0.0000166667、100 万リクエストあたり $0.20）、次に 512 MB・320 ms でも試してください。',
      hint: 'GB 秒 = メモリ（GB）× 1 回の秒数 × 回数。リクエスト料金は別に足します。',
      solution: 'def lambda_cost(mem_gb, ms, calls):\n    gb_s = mem_gb * ms / 1000 * calls\n    return gb_s * 0.0000166667 + calls / 1e6 * 0.20\n\nprint(round(lambda_cost(1.0, 300, 2_000_000), 2))   # 10.4\nprint(round(lambda_cost(0.5, 320, 2_000_000), 2))   # 5.73',
      lang: 'python'
    }
  },
  'api-gateway': {
    quiz: [
      { q: '有効なトークンのないリクエストが、JWT オーソライザー付きの HTTP API に届きました。何が起きますか？', o: ['関数が実行され、自分でトークンを確認する必要がある', 'ゲートウェイが 401 を返し、関数は呼び出されない', 'ゲートウェイが 429 を返す', 'トークンが届くまでリクエストがキューで待つ'], a: 1,
        why: 'オーソライザーはゲートウェイで動きます。未認証の呼び出しは Lambda が動く前に 401 で拒否されるので、関数の実行時間はかかりません。' },
      { q: 'ハンドラーで data = event["body"]["qty"] と書いたら失敗しました。最も考えられる理由は？', o: ['ルートキーが間違っている', 'Lambda がセキュリティのためにボディを取り除く', 'qty は整数のヘッダーでなければならない', 'body は JSON 文字列なので、先に json.loads でパースする必要がある'], a: 3,
        why: 'プロキシ統合では body はテキストで届きます。フィールドを読む前に json.loads でパースしましょう。' },
      { q: 'バースト上限 100 のとき、同じ瞬間に 130 リクエストが届きました。何件が 429 になりますか？', o: ['30', '0', '100', '130'], a: 0,
        why: 'スロットリングは 100 件を通し、残り 30 件を Lambda に届く前に 429 Too Many Requests で拒否します。' },
      { q: 'レポートの作成に 4 分かかります。良い API 設計はどれですか？', o: ['API Gateway のタイムアウトを 15 分に上げる', 'うまくいくまでクライアントにリトライさせる', 'ジョブ ID 付きで 202 を返し、処理はバックグラウンドで行い、クライアントにはポーリングか通知で知らせる', 'レポートを 30 秒ずつ 8 つのリクエストに分ける'], a: 2,
        why: 'API Gateway はデフォルトで約 30 秒しか待ちません。ジョブをすばやく受け付け、非同期（キューやワークフロー）で実行しましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b><code>POST /orders</code> のハンドラーを書いてください。<code>qty</code> が無いか 1 未満なら 400、<code>book</code> が空なら 400、それ以外は JWT のクレームから取ったユーザー ID 付きで 201 を返します。サンプルのイベント dict でテストしましょう。',
      hint: 'body を json.loads でパースし、フィールドを順に確認し、常に statusCode、headers、JSON 文字列の body を返します。',
      solution: 'import json\n\ndef respond(code, data):\n    return {"statusCode": code, "headers": {"content-type": "application/json"},\n            "body": json.dumps(data)}\n\ndef handler(event, context=None):\n    data = json.loads(event.get("body") or "{}")\n    if data.get("qty", 0) < 1:\n        return respond(400, {"error": "qty"})\n    if not data.get("book"):\n        return respond(400, {"error": "book"})\n    user = event["requestContext"]["authorizer"]["jwt"]["claims"]["sub"]\n    return respond(201, {"user": user, "book": data["book"], "qty": data["qty"]})\n\nev = {"body": json.dumps({"book": "B-77", "qty": 2}),\n      "requestContext": {"authorizer": {"jwt": {"claims": {"sub": "u-381"}}}}}\nprint(handler(ev)["statusCode"])   # 201',
      lang: 'python'
    }
  },
  'dynamodb-keys': {
    quiz: [
      { q: 'パーティションキーは何を決めますか？', o: ['グループ内の項目の順序', '項目が持つべき属性', '項目の保存先。同じ値の項目はまとめて置かれる', '項目を保持する期間'], a: 2,
        why: 'DynamoDB はパーティションキーをハッシュして項目を配置します。その後、ソートキーがグループ内の項目を並べます。' },
      { q: 'ある顧客の 12 月の注文が必要です。項目は PK = CUST#id、SK = ORDER#yyyy-mm-dd です。合う呼び出しは？', o: ['PK = CUST#id かつ SK begins_with ORDER#2026-12 の Query', '日付でフィルターする Scan', 'PK = CUST#id の GetItem', 'SK だけの Query'], a: 0,
        why: 'Query は 1 つのパーティションを読み、ソートキーで絞り込みます。SK が ISO 形式の日付で始まるので、接頭辞が日付の範囲のように働きます。' },
      { q: 'フィルター付きの Scan が 7 項目のテーブルから 1 項目を返しました。何項目分の読み取り料金がかかりますか？', o: ['1', '0。フィルターは無料', '2', '7'], a: 3,
        why: 'Scan はすべての項目を読んでからフィルターするので、7 件すべてに料金がかかります。大きなテーブルでは遅く高価です。' },
      { q: 'アプリに「全顧客の ¥4,000 を超える注文すべて」が必要ですが、メインのキーでは答えられません。通常の答えは？', o: ['毎回 Scan を実行する', 'この質問に合うキーを持つグローバルセカンダリインデックスを追加する', '2 つ目のテーブルを作り、手作業でデータをコピーする', 'すべての項目の PK を同じにする'], a: 1,
        why: 'GSI は同じ項目に別のキーを与え、DynamoDB が同期を保ちます。これで新しいアクセスパターンも Query で済みます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>Hoshi Books では「ある本のレビューすべて（新しい順）」と「ID で 1 件のレビュー」も必要です。同じテーブルのレビュー項目の PK と SK を設計し、dict のリストから 1 つ目の質問に答える小さな Python の <code>query()</code> を書いてください。',
      hint: '本を PK に、時間で並べられるものを SK に入れます。新しい順には逆順で並べます。',
      solution: 'ITEMS = [\n  {"PK": "BOOK#B-77", "SK": "REVIEW#2026-12-01#r1", "stars": 5},\n  {"PK": "BOOK#B-77", "SK": "REVIEW#2026-12-09#r2", "stars": 4},\n  {"PK": "BOOK#B-90", "SK": "REVIEW#2026-12-05#r3", "stars": 3},\n]\n\ndef query(pk, prefix, newest_first=False):\n    hits = [i for i in ITEMS if i["PK"] == pk and i["SK"].startswith(prefix)]\n    return sorted(hits, key=lambda i: i["SK"], reverse=newest_first)\n\nfor r in query("BOOK#B-77", "REVIEW#", newest_first=True):\n    print(r["SK"], r["stars"])\n# One review by id: GetItem needs the full SK, so keep the date in the review id or add a GSI on review id.',
      lang: 'python'
    }
  }
});
