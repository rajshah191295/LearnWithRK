/* API Design track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js).
 * Fern Market and all names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'resources-urls': {
    quiz: [
      { q: '注文を 1 件読むリソース指向 API に最も適した URL はどれですか？', o: ['GET /getOrder?id=42', 'GET /orders/42', 'POST /orders/read/42', 'GET /order-read/42'], a: 1,
        why: 'パスは対象（orders コレクションの 1 項目）を表し、メソッドはそれに対して何をするかを表します。' },
      { q: 'Fern Market は支払い済みの注文だけの一覧がほしいと考えています。最良の設計はどれですか？', o: ['新しいリソース /paidOrders', 'ボディなしの POST /orders/search', 'GET /orders?status=paid', 'GET /orders/paid/list'], a: 2,
        why: 'フィルターは同じコレクションに付けるクエリパラメーターです。フィルターごとに新しいパスを作ると URL とドキュメントが増え続けます。' },
      { q: 'レッスンのルール（複数形、小文字、ハイフン）に従ったパスはどれですか？', o: ['/GiftCards', '/gift_card', '/giftCard.json', '/gift-cards'], a: 3,
        why: '複数形の名詞、小文字、単語間はハイフンで、拡張子は付けません。他の選択肢はそれぞれ 1 つのルールに違反しています。' },
      { q: '/orders/{orderId}/items のように、ネストを 1 階層にとどめるのはなぜですか？', o: ['深い URL は長く壊れやすく、クライアントを階層全体に縛りつけるから', 'HTTP がスラッシュ 4 つ以上を禁止しているから', '検索エンジンが深い URL を読めないから', 'ネストした URL はまったくキャッシュできないから'], a: 0,
        why: '階層が 1 つ増えるごとに、クライアントが知るべき ID が 1 つ増え、名前変更で壊れる箇所も 1 つ増えます。独立したライフサイクルを持つものにはトップレベルの URL を与えます。' }
    ],
    tryit: {
      task: 'Fern Market の旧 API には <code>POST /addReview</code>、<code>GET /getReviewsForProduct?p=7</code>、<code>POST /deleteReview?id=3</code>、<code>POST /editReview</code> があります。適切なメソッドを持つリソースとして<b>再設計してください</b>。',
      hint: 'レビューは一覧表示や追加のときは商品に属しますが、各レビューには独自の ID もあります。どのコレクション URL と項目 URL が必要でしょうか？',
      solution: [
        'paths:',
        '  /products/{productId}/reviews:',
        '    get:    list reviews of product 7',
        '    post:   add a review',
        '  /reviews/{reviewId}:',
        '    get:    read one review',
        '    patch:  edit text or stars',
        '    delete: remove it',
        '# old -> new',
        '# POST /addReview        -> POST /products/7/reviews',
        '# GET  /getReviewsFor... -> GET  /products/7/reviews',
        '# POST /deleteReview     -> DELETE /reviews/3',
        '# POST /editReview       -> PATCH  /reviews/3'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'methods-idempotency': {
    quiz: [
      { q: 'タイムアウトのため、クライアントが {"qty": 2} を付けた PUT /carts/7/items/tea を 3 回送りました。その後の数量はいくつですか？', o: ['6', '2', '3', '呼び出しが届く順序による'], a: 1,
        why: 'PUT は値を設定するので、何度繰り返しても同じ状態 qty 2 になります。これが冪等性です。' },
      { q: '最初の DELETE /orders/42 は 204 を返し、リトライは 404 を返しました。それでも DELETE は冪等ですか？', o: ['いいえ。レスポンスが異なる', 'サーバーが 2 回とも 204 を返す場合のみ', 'はい。1 回でも 2 回でもサーバーの状態は同じ', 'いいえ。DELETE は決して冪等ではない'], a: 2,
        why: '冪等性は結果の状態についての性質で、レスポンスコードのことではありません。どちらにしても注文は消えています。' },
      { q: '安全な（サーバー上で何も変更しない）メソッドはどれですか？', o: ['GET', 'PUT', 'DELETE', 'PATCH'], a: 0,
        why: 'GET（および HEAD と OPTIONS）は読み取るだけです。安全なメソッドは常に冪等でもありますが、逆は成り立ちません。' },
      { q: 'POST /orders をやみくもにリトライするのが危険なのはなぜですか？', o: ['POST のボディは 2 回送れないから', '呼び出すたびに新しい注文が作られうるので、リトライで重複する可能性があるから', 'サーバーが 500 を返すから', 'ブラウザーが繰り返しの POST をブロックするから'], a: 1,
        why: 'POST は「新しく作る」という意味です。冪等キーがないと、サーバーはリトライと 2 回目の購入を区別できません。' }
    ],
    tryit: {
      task: '各呼び出しについて、<b>safe</b>（安全）と <b>idempotent</b>（冪等）を yes/no で書いてください：<code>GET /orders</code>、<code>POST /orders</code>、<code>PUT /users/9/address</code>、<code>PATCH /carts/7 {"add": 1}</code>、<code>PATCH /carts/7 {"qty": 3}</code>、<code>DELETE /sessions/abc</code>。',
      hint: 'まず、状態を変更するか？次に、2 回実行したときの最終状態は 1 回実行したときと同じか？を考えます。',
      solution: [
        '# call                         safe  idempotent',
        '# GET /orders                  yes   yes',
        '# POST /orders                 no    no',
        '# PUT /users/9/address         no    yes',
        '# PATCH /carts/7 {"add": 1}    no    no   (adds each time)',
        '# PATCH /carts/7 {"qty": 3}    no    yes  (sets a value)',
        '# DELETE /sessions/abc         no    yes'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'status-codes': {
    quiz: [
      { q: 'リクエストにアクセストークンがまったくありません。どのステータスが適切ですか？', o: ['403 Forbidden', '404 Not Found', '400 Bad Request', '401 Unauthorized'], a: 3,
        why: '401 はサーバーが相手を識別できないことを意味します。403 は身元はわかっているが権限がないユーザー向けです。' },
      { q: 'POST /orders が成功し、注文 43 が作成されました。最適なレスポンスはどれですか？', o: ['空のボディの 200 OK', 'Location: /orders/43 付きの 201 Created', '204 No Content', '/orders/43 への 302 Found'], a: 1,
        why: '201 は新しいものができたことを示し、Location ヘッダーがその場所をクライアントに伝えます。' },
      { q: '数値が期待される箇所にクライアントが {"qty": "two"} を送り、サーバーが 500 でクラッシュしました。何が問題ですか？', o: ['問題ない。不正な入力には 500 が正しい', 'クライアントは 503 を受け取るべきだった', '不正な入力はクライアントエラー。検証して 400（または 422）を返す', 'サーバーは 200 を返し、そのフィールドを無視すべき'], a: 2,
        why: '5xx はクライアントに自分では直せないと伝え、オンコール担当を呼び出してしまいます。検証エラーは明確なメッセージ付きの 4xx にします。' },
      { q: 'Retry-After: 30 付きの 429 Too Many Requests は、クライアントに何を求めていますか？', o: ['約 30 秒待ってからリトライする', '再ログインする', 'リクエストボディを修正する', 'このエンドポイントを二度と呼ばない'], a: 0,
        why: 'リクエスト自体は正しく、頻度が高すぎただけです。指定された秒数待つのが正しい対応です。' }
    ],
    tryit: {
      task: '各ケースのステータスコードを選んでください：(1) 存在しない注文を GET する、(2) 古いバージョン番号で注文を更新する、(3) 店員が管理者専用レポートを呼ぶ、(4) 計画メンテナンスでデータベースが停止中、(5) DELETE が成功した。',
      hint: 'まず系統を決めます。成功したか（2xx）、クライアントの責任か（4xx）、サーバーの責任か（5xx）。その後で具体的なコードを選びます。',
      solution: [
        '# 1  GET /orders/999          -> 404 Not Found',
        '# 2  PUT /orders/42 (old v6)  -> 409 Conflict',
        '# 3  GET /admin/report        -> 403 Forbidden',
        '# 4  any call, maintenance    -> 503 + Retry-After',
        '# 5  DELETE /orders/42        -> 204 No Content'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'request-response-shapes': {
    quiz: [
      { q: 'Fern Market は 1,250 円という価格をどう送るべきですか？', o: ['"price": "1,250円"', '"price": 1250.0', '"price": { "amount": 1250, "currency": "JPY" }', '"price": "1250 JPY"'], a: 2,
        why: '整数の金額と通貨コードの組み合わせは正確で機械可読です。書式付き文字列や浮動小数点数はパースや丸めのバグの原因になります。' },
      { q: '曖昧さのない日付の値はどれですか？', o: ['"03/04/26 9:15"', '"2026-03-04T09:15:00+09:00"', '"4 March, morning"', '1772583300（単位の記載なし）'], a: 1,
        why: 'オフセット付きの ISO 8601 なら日付、時刻、タイムゾーンがわかります。03/04 は国によって違う日を意味します。' },
      { q: '"status": 2 ではなく "status": "paid" を送るのはなぜですか？', o: ['文字列のほうがパースが速いから', 'JSON は小さな数値を扱えないから', '帯域を節約できるから', '読める値は意味が自明で、新しい値も安全に追加できるから'], a: 3,
        why: 'マジックナンバーはすべてのクライアントに対応表が必要です。名前付きの値はログやドキュメントでもわかりやすいです。' },
      { q: 'クライアントが POST /orders のボディに "id" と "createdAt" を含めて送りました。API はどうすべきですか？', o: ['ドキュメントどおりに拒否または無視する。これらはサーバーが管理するフィールド', 'そのまま保存する', '500 を返す', '妥当に見える場合だけ使う'], a: 0,
        why: 'サーバーが管理するフィールドは読み取り専用です。信用すると、クライアントが ID や日付を偽装できてしまいます。' }
    ],
    tryit: {
      task: 'このレスポンスを整理してください：<code>{"UserID": 7, "joined": "1/2/25", "credit": 15.5, "tags": "vip,early", "plan": 3}</code>。credit は 15.50 米ドルで、plan 3 は「pro」を意味します。',
      hint: '命名スタイルの統一、文字列の ID、オフセット付き ISO 日付、最小通貨単位＋通貨コードの金額、本物の配列、名前付きのプラン。',
      solution: [
        '{',
        '  "id": "usr_7",',
        '  "joinedAt": "2025-01-02T00:00:00Z",',
        '  "credit": { "amount": 1550, "currency": "USD" },',
        '  "tags": ["vip", "early"],',
        '  "plan": "pro"',
        '}',
        '// note: "1/2/25" is ambiguous; confirm the day with the data owner'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
