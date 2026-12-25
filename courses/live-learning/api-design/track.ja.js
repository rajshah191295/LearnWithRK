/* API Design track: cheat sheet + mini project (rendered by renderResource in player.js).
 * All companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'リソースとメソッド',
      rows: [
        ['パス', '複数形の名詞、小文字、ハイフン：<code>/orders/{orderId}/items</code>。ネストは最大 1 階層'],
        ['GET', '読み取り。安全かつ冪等。キャッシュ可能'],
        ['POST', '作成またはプロセスの実行。冪等ではない（Idempotency-Key を付ける）'],
        ['PUT / PATCH', '全体を置換（冪等）/ 一部を変更（値を設定するだけなら冪等）'],
        ['DELETE', '削除。冪等（2 回目の呼び出しは 404 を返すことがある）'],
        ['クエリ文字列', 'コレクションのフィルター、ソート、ページネーション：<code>?status=paid&amp;sort=-createdAt,id</code>']
      ]
    },
    {
      h: 'ステータスコード',
      rows: [
        ['200 / 201 / 204', 'OK（ボディあり）/ 作成済み + Location / 完了（ボディなし）'],
        ['304', 'Not Modified：ETag を使った条件付き GET'],
        ['400 / 422', '不正な形式のリクエスト / 形式は正しいがルール違反'],
        ['401 / 403 / 404', '誰ですか？ / 許可されていない / そのリソースはない'],
        ['409 / 429', '現在の状態と競合 / リクエストが多すぎる（+ Retry-After）'],
        ['500 / 503', 'サーバーのバグ / 過負荷またはメンテナンス中（後でリトライ）']
      ]
    },
    {
      h: '形とエラー',
      rows: [
        ['命名', 'すべてのフィールドで一つのスタイル（camelCase または snake_case）'],
        ['id と列挙型', 'id は不透明な文字列。状態は読みやすい文字列で、今後増えることがある'],
        ['日付と金額', 'オフセット付き ISO 8601。最小単位の整数 + 通貨コード'],
        ['Problem details', 'RFC 9457 <code>application/problem+json</code>：type, title, status, detail, instance'],
        ['フィールドエラー', '不正なフィールドごとに JSON Pointer を持つ拡張リスト']
      ]
    },
    {
      h: 'コレクションと契約',
      rows: [
        ['カーソル方式', '不透明な nextCursor。挿入があっても安定し、どの深さでも速い'],
        ['オフセット方式', 'ページ番号が必要な、小さく安定した一覧には十分'],
        ['安定した並び順', 'ソートは必ず一意なキー（id）で終える'],
        ['許可リスト', 'インデックスのあるフィルターとソートのみ。未知のものは 400'],
        ['OpenAPI', '一つの仕様 → ドキュメント、モック、型付きクライアント、バリデーション、CI のコントラクトテスト']
      ]
    },
    {
      h: '進化と信頼性',
      rows: [
        ['追加的変更', '新しい任意フィールドやエンドポイントはそのまま追加して出せる。クライアントは未知のフィールドを無視する'],
        ['破壊的変更', '名前変更、削除、新しい必須入力、型の変更 → 新しいバージョン'],
        ['Deprecation / Sunset', 'RFC 9745 / RFC 8594 のヘッダーに加え、移行ガイドへのリンクと利用状況の追跡'],
        ['Idempotency-Key', '操作ごとにクライアントが作るキー。サーバーは保存したレスポンスを再送する'],
        ['レート制限', 'キーごとのトークンバケット。429 + Retry-After。クライアントはジッター付きでバックオフ'],
        ['Webhook', '署名付き（HMAC + タイムスタンプ）、リトライあり、at-least-once：イベント id で重複排除']
      ]
    },
    {
      h: 'スタイルの選び方',
      rows: [
        ['REST', '公開 API やパートナー向け API。HTTP キャッシュ。最もシンプルなツール群'],
        ['GraphQL', '画面の多いアプリ。クライアントがフィールドを選ぶ。N+1 とクエリコストに注意'],
        ['gRPC', '社内のサービス間通信。HTTP/2 上の protobuf。ストリーミング'],
        ['レビュー', 'すべてのエンドポイントに同じ短いチェックリストを、コードの前に仕様で']
      ]
    }
  ],
  project: {
    title: 'Fern Market Bookings API を設計する',
    intro: 'Fern Market は、顧客がアプリから店舗の試食会を予約できるようにしたいと考えています。クライアントレビューのときと同じように、まず OpenAPI の契約を書き、コードが存在する前にこのトラックのチェックリストで確認します。',
    steps: [
      '<b>リソース。</b>セッション、予約、顧客をモデル化します。パスを書きましょう：セッションの一覧と取得、予約の作成・取得・キャンセル、顧客の予約一覧。',
      '<b>メソッドとコード。</b>すべての操作に、メソッド、成功コード（200、201 + Location、204）、エラーコード（400/422、401、403、404、セッションが満席のときの 409）を割り当てます。',
      '<b>形。</b>components に <code>Session</code>、<code>Booking</code>、<code>Money</code>、<code>Problem</code> を定義します。文字列の id、+09:00 付きの ISO 8601 時刻、ステータスの列挙型を使います。',
      '<b>コレクション。</b><code>GET /sessions</code> に、フィルター <code>storeId</code> と <code>startsAfter</code>、<code>sort=startsAt,id</code> を使ったカーソル方式ページネーションを追加します。',
      '<b>安全性。</b>予約作成で <code>Idempotency-Key</code> ヘッダーを必須にし、Retry-After 付きの 429 を記述し、スコープ付きの bearer セキュリティスキームを追加します。',
      '<b>イベント。</b><code>booking.cancelled</code> Webhook のペイロードと署名ヘッダーを、文章またはスキーマで記述します。',
      '<b>レビュー。</b>前のレッスンの 9 項目チェックリストを自分のファイルに当てはめ、不合格の箇所を直します。'
    ],
    starter: [
      'openapi: 3.1.0',
      'info:',
      '  title: Fern Market Bookings API',
      '  version: 0.1.0',
      'paths:',
      '  /sessions:',
      '    get:',
      '      operationId: listSessions',
      '      # TODO: limit, cursor, storeId, startsAfter, sort',
      '      responses:',
      '        "200": { description: A page of sessions }',
      '  /bookings:',
      '    post:',
      '      operationId: createBooking',
      '      # TODO: Idempotency-Key header, request body',
      '      responses:',
      '        "201": { description: Booking created }',
      'components:',
      '  schemas:',
      '    Session:',
      '      type: object',
      '      required: [id, startsAt, seatsLeft]',
      '      properties:',
      '        id: { type: string }',
      '        startsAt: { type: string, format: date-time }',
      '        seatsLeft: { type: integer, minimum: 0 }'
    ].join('\n'),
    lang: 'yaml',
    done: [
      'すべてのパスが複数形の名詞で、URL に動詞がない',
      'すべての操作に operationId、成功コード、記述済みのエラーコードがある',
      'すべてのエラーが一つの Problem スキーマ（application/problem+json）を使う',
      'GET /sessions がカーソルと、id で終わる安定したソートでページネーションする',
      'POST /bookings が Idempotency-Key を必須とし、Location ヘッダー付きで 201 を返す',
      '時刻は ISO 8601 の date-time 文字列、金額は amount + currency を使う',
      'ファイルが OpenAPI のバリデーターやリンターをエラーなしで通る'
    ],
    stretch: [
      '自分のファイルからモックサーバーを起動し、curl や小さなスクリプトから呼び出してみましょう。',
      '1 つのエンドポイントについて破壊的変更を含む v2 を書き、v1 が送る Deprecation と Sunset ヘッダーも書きましょう。',
      '仕様から型付きクライアントを生成し、それを使ってセッションの一覧を取得しましょう。'
    ]
  }
};
