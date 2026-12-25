/* API Design track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js).
 * Fern Market and all names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'problem-details': {
    quiz: [
      { q: 'RFC 9457 のエラーボディを示すメディアタイプはどれですか？', o: ['application/json+error', 'application/problem+json', 'text/problem', 'application/vnd.error'], a: 1,
        why: 'application/problem+json は、ボディが標準メンバー type、title、status、detail、instance を持つことをクライアントに伝えます。' },
      { q: 'クライアントは商品が在庫切れのときに専用画面を表示したいと考えています。コードは何をチェックすべきですか？', o: ['title のテキスト「Not enough stock」', 'detail の文', 'type の URI', 'ボディの長さ'], a: 2,
        why: 'type は問題の種類を表す安定した識別子です。title と detail は人向けで、変更されたり翻訳されたりすることがあります。' },
      { q: '注文フォームに不正なフィールドが 3 つあります。最も役立つレスポンスはどれですか？', o: ['3 つのフィールドすべてを示す errors リストを含む、1 つの problem オブジェクト', '3 つの別々のレスポンス', 'スタックトレース付きの 500', '最初のエラーだけ返し、次の試行で次のエラーを返す'], a: 0,
        why: 'フィールドごとに pointer を持つ errors のような拡張があれば、フォームはすべてを一度にマークできます。' },
      { q: 'detail には何を入れるべきですか？', o: ['失敗した SQL クエリ', 'サーバーのホスト名', '完全なスタックトレース', 'このケースのわかりやすい説明と次にすべきこと'], a: 3,
        why: 'detail はユーザーに表示されます。内部の詳細はサーバーログに記録し、instance やトレース ID で紐づけます。' }
    ],
    tryit: {
      task: '顧客が昨日期限切れになったクーポンを使おうとしました。Fern Market 向けに完全なエラーレスポンス（ステータス行、コンテンツタイプ、RFC 9457 のボディ）を書いてください。',
      hint: 'まずステータスを選び（リクエストの形式は正しいがルールに反しているか？）、次に type、title、status、detail、instance を埋めます。',
      solution: [
        'HTTP/1.1 422 Unprocessable Content',
        'Content-Type: application/problem+json',
        '',
        '{',
        '  "type": "https://fern.example/probs/coupon-expired",',
        '  "title": "Coupon has expired",',
        '  "status": 422,',
        '  "detail": "SPRING26 ended on 2026-03-31. Remove it to continue.",',
        '  "instance": "/errors/b81d2e",',
        '  "errors": [{ "pointer": "#/couponCode",',
        '               "detail": "expired" }]',
        '}'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'pagination': {
    quiz: [
      { q: '1 ページ目（offset 0、limit 3）は o10, o9, o8 を返しました。その後 o11 が先頭に追加されました。offset 3 は何を返しますか？', o: ['o7, o6, o5', 'o8, o7, o6', 'o11, o10, o9', 'o9, o8, o7'], a: 1,
        why: 'すべての行が 1 つずつ下にずれたので、位置 3 は今や o8 になり、ユーザーはそれをすでに見ています。' },
      { q: '大きな offset よりカーソルが速いのはなぜですか？', o: ['カーソルはブラウザーにキャッシュされるから', 'カーソルは返すフィールドが少ないから', 'データベースが手前の行をすべて読んで読み飛ばすのではなく、インデックスで目的の行に直接移動するから', 'カーソルはソートを省略するから'], a: 2,
        why: 'offset 100,000 では、データベースは 100,000 行をたどって捨てることになります。キーセットのクエリは最後の行の直後から始まります。' },
      { q: 'カーソル方式のページネーションを使う API は何でソートすべきですか？', o: ['(createdAt, id) のような一意で安定したキー', 'createdAt だけ', 'ランダムな値', 'データベースが最初に返すもの'], a: 0,
        why: 'タイブレーカーがないと、ソート値が等しい行がページ間で入れ替わり、重複や抜けが生じます。' },
      { q: 'offset 方式のページングが今でも適しているのはどんなときですか？', o: ['無限スクロールのフィード', '数百万行にわたる同期ジョブ', 'Webhook', 'ユーザーがページ番号と総数を求める、小さく安定した管理画面の表'], a: 3,
        why: 'offset なら「12 ページ中 7 ページ目」と表示でき、データが小さくめったに変わらない場合に使いやすいです。' }
    ],
    tryit: {
      task: 'カーソル方式で <code>GET /orders?limit=2</code> の 1 ページ目のレスポンスを書いてください。注文は新しい順に o5, o4, o3 です。data、nextCursor、next リンクを含めます。',
      hint: 'カーソルは「o4 の後」を意味しますが、クライアントは中身を解釈しない不透明な値として扱う必要があります。next リンクがあればクライアントは URL を組み立てずに済みます。',
      solution: [
        '{',
        '  "data": [',
        '    { "id": "o5", "createdAt": "2026-03-04T10:02:00Z" },',
        '    { "id": "o4", "createdAt": "2026-03-04T09:58:00Z" }',
        '  ],',
        '  "nextCursor": "eyJpZCI6Im80In0",',
        '  "links": {',
        '    "next": "/orders?limit=2&cursor=eyJpZCI6Im80In0"',
        '  }',
        '}',
        '// eyJpZCI6Im80In0 = base64 of {"id":"o4"} (opaque to clients)'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'filtering-sorting': {
    quiz: [
      { q: 'sort=-total,id はどういう意味ですか？', o: ['total の昇順、次に id の降順', 'total の降順、タイブレーカーとして id の昇順', 'total を除いて id でソート', 'total から id を引いた値でソート'], a: 1,
        why: 'マイナスは降順を示します。2 つ目のキーが同値を解消するので、順序が完全に決まります。' },
      { q: 'クライアントが ?colour=red を送りましたが、colour はサポートされていないフィルターです。最良の対応は？', o: ['無視してすべての注文を返す', '500 を返す', '使用できるフィルターを列挙した problem ボディ付きで 400 を返す', '空のリストを返す'], a: 2,
        why: '黙って無視すると、タイプミスが一致したように見えてしまいます。明確な 400 なら開発者を修正へ導けます。' },
      { q: 'ソートやフィルターに使えるフィールドを許可リストにするのはなぜですか？', o: ['それぞれにインデックスとテストが必要で、任意のフィールドを許すと遅いクエリを招くから', 'HTTP がクエリパラメーターの数を制限しているから', 'JSON は 10 個を超えるフィールドを持てないから', 'OpenAPI で必須だから'], a: 0,
        why: 'インデックスのない列でフィルターするとテーブル全体をスキャンしかねません。高速に返せるものだけをサポートしましょう。' },
      { q: '2026 年 3 月 1 日（UTC）以降に作成された注文を求める最も明確な方法はどれですか？', o: ['?date=1/3', '?after=March', '?created=>2026', '?createdAfter=2026-03-01T00:00:00Z'], a: 3,
        why: '名前付きの範囲パラメーターと ISO 8601 のタイムスタンプなら曖昧さがありません。境界値を含むかどうかもドキュメントに書きましょう。' }
    ],
    tryit: {
      task: '「大阪の店舗の発送済みまたは配達済みの注文、新しい順、1 ページ 20 件」のクエリを設計してください。そのうえで、API が許可リストに入れるべきフィールドを挙げてください。',
      hint: 'フィールド名のフィルター、複数値のカンマ区切りリスト、タイブレーカー付きのソート、limit を使います。',
      solution: [
        'GET /orders?status=shipped,delivered',
        '    &storeRegion=osaka',
        '    &sort=-createdAt,id',
        '    &limit=20',
        '',
        '# allow-list (indexed):',
        '#   filters: status, storeRegion, createdAfter',
        '#   sorts:   createdAt, total (always + id)'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'openapi-contracts': {
    quiz: [
      { q: 'OpenAPI ファイルで、Order のような再利用可能なスキーマはどこに置きますか？', o: ['info', 'servers', 'components/schemas', 'tags'], a: 2,
        why: 'components には再利用可能なスキーマ、レスポンス、パラメーターを置き、各オペレーションは $ref でそれらを参照します。' },
      { q: 'コントラクトファーストとはどういう意味ですか？', o: ['実装の前に仕様を書いて合意し、双方がそれに沿って開発する', 'リリース後にコードから契約を生成する', '設計の前に法的な契約書に署名する', 'クライアントだけが仕様を書く'], a: 0,
        why: '先に仕様に合意すれば、モック、ドキュメント、クライアント開発を早く始められ、設計もレビューしやすくなります。' },
      { q: 'リリース前にフィールド名の変更を検出できた CI チェックはどれですか？', o: ['スペルチェッカー', '新しい OpenAPI ファイルとリリース済みのファイルの破壊的変更の差分チェック', '負荷テスト', 'コードカバレッジ'], a: 1,
        why: '仕様の差分チェックは、削除や名前変更されたフィールド、新たな必須入力、型の変更を破壊的変更として検出します。' },
      { q: 'operationId は何に使われますか？', o: ['HTTP ステータス', 'サーバーのポート', 'API のバージョン', 'オペレーションごとの一意な名前で、生成される関数名やドキュメント内のリンクに使われる'], a: 3,
        why: 'ジェネレーターは getOrder を client.getOrder() に変換します。ID は一意で読みやすく保ちましょう。' }
    ],
    tryit: {
      task: '<code>POST /orders</code> の OpenAPI 3.1 フラグメントを書いてください。<code>customerId</code>（文字列、必須）と <code>items</code>（配列、1 件以上）を持つ JSON ボディ、およびレスポンス 201（Order）と 422（problem）を含めます。',
      hint: 'スキーマ付きの requestBody、必須フィールド、minItems、そして共有の components を $ref で参照する 2 つのレスポンスが必要です。',
      solution: [
        'paths:',
        '  /orders:',
        '    post:',
        '      operationId: createOrder',
        '      requestBody:',
        '        required: true',
        '        content:',
        '          application/json:',
        '            schema:',
        '              type: object',
        '              required: [customerId, items]',
        '              properties:',
        '                customerId: { type: string }',
        '                items:',
        '                  type: array',
        '                  minItems: 1',
        '                  items: { $ref: "#/components/schemas/Line" }',
        '      responses:',
        '        "201":',
        '          description: Created',
        '          content:',
        '            application/json:',
        '              schema: { $ref: "#/components/schemas/Order" }',
        '        "422":',
        '          $ref: "#/components/responses/Problem"'
      ].join('\n'),
      lang: 'yaml'
    }
  }
});
