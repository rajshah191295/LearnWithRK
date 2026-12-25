/* Node.js & Express APIs track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'ランタイム',
      rows: [
        ['イベントループ', 'JS を実行するスレッドは 1 つ。I/O は libuv/OS に任せ、結果が揃うとコールバックが実行される'],
        ['順序', '同期コード → マイクロタスク (Promise) → タイマー / I/O コールバック'],
        ['ブロックしない', 'ハンドラー内で *Sync 呼び出し、巨大な JSON、長いループを使わない。ストリームかワーカースレッドを使う'],
        ['モジュール', '<code>require</code>/<code>module.exports</code> または <code>import</code>/<code>export</code>。モジュールは 1 回だけ実行され、キャッシュされる'],
        ['npm', 'package.json = 必要なもの、package-lock.json = 実際に入ったもの。CI では <code>npm ci</code>']
      ]
    },
    {
      h: 'Express の基本',
      rows: [
        ['アプリ', '<code>const app = express(); app.listen(port)</code>'],
        ['ルート', '<code>app.get(\'/books/:id\', fn)</code>: メソッド + パス。最初に一致したものが使われる'],
        ['入力', '<code>req.params</code>、<code>req.query</code> (文字列)、<code>req.body</code> (express.json() が必要)'],
        ['出力', '<code>res.status(201).json(x)</code>、<code>res.sendStatus(204)</code>。レスポンスは必ず 1 回だけ'],
        ['Router', '<code>express.Router()</code> を <code>app.use(\'/api/books\', router)</code> でマウント']
      ]
    },
    {
      h: 'ミドルウェアとエラー',
      rows: [
        ['ミドルウェア', '<code>(req, res, next)</code>: next()、next(err) を呼ぶか応答を返す。順序がそのまま動作になる'],
        ['バリデーション', '入口で body、params、query をスキーマ検査。全フィールドのエラーを付けて 400'],
        ['エラーハンドラー', '<code>(err, req, res, next)</code> を最後に追加。4xx はメッセージをそのまま、5xx は隠してログに記録'],
        ['非同期', 'Express 5 は reject された Promise を転送する。Express 4 では <code>.catch(next)</code> が必要'],
        ['設定', '環境変数 (文字列!)、<code>node --env-file=.env</code>、起動時に検証し、すぐに失敗させる']
      ]
    },
    {
      h: 'ステータスコード',
      rows: [
        ['200 · 201 · 204', '成功 · 作成済み · 内容なし'],
        ['400 · 401 · 403', '入力が不正 · 未認証 · 権限なし'],
        ['404 · 409 · 413', '見つからない · 競合 · ボディが大きすぎる'],
        ['429', 'リクエスト過多 (Retry-After 付き)'],
        ['500 · 502 · 503', 'サーバーのバグ · 上流の不具合 · 準備未完了 / 過負荷']
      ]
    },
    {
      h: 'セキュリティとスケール',
      rows: [
        ['セッション vs JWT', 'セッション: ランダムな Cookie ID + サーバー側ストア、即時に無効化できる。JWT: 署名付き、中身が読める、短命'],
        ['Cookie', 'httpOnly · Secure · SameSite'],
        ['レート制限', 'キーごと、共有ストア (Redis)、トークンバケット。ログインは厳しく'],
        ['堅牢化', 'helmet、CORS 許可リスト、ボディ上限、trust proxy、keepAliveTimeout &gt; LB のアイドル時間、npm audit'],
        ['ログ', 'JSON Lines、リクエスト ID (AsyncLocalStorage)、秘密情報をマスク、ログレベルは意図して選ぶ']
      ]
    },
    {
      h: '本番での運用',
      rows: [
        ['メモリ', 'rss/heapUsed の増加の傾きを監視。ヒープスナップショットを比較。すべてのキャッシュに上限 (LRU + TTL)'],
        ['シャットダウン', 'SIGTERM → 準備未完了 → server.close() → ドレイン → プールを閉じる → exit 0、期限 &lt; 猶予期間'],
        ['イメージ', 'マルチステージ、node LTS slim、<code>npm ci --omit=dev</code>、USER node、<code>CMD ["node", …]</code>'],
        ['スケール', 'コンテナ 1 つにプロセス 1 つ、レプリカを増やす、readiness + liveness プローブ'],
        ['リリース', 'ビルドは 1 回、コミット SHA でタグ付け、ゲート付きのローリングデプロイ、ロールバック用に前のタグを用意']
      ]
    }
  ],
  project: {
    title: 'Komorebi Reading List API',
    intro: '読書リストのための、小さいながらも本番仕様の REST API を作ります。読みたい本、読んでいる本、読み終えた本を管理します。ルート、ミドルウェア、バリデーション、エラー、設定、認証、レート制限、ログ、グレースフルシャットダウンと、このトラックのすべてのレベルの内容を使います。',
    steps: [
      '<b>開始。</b><code>npm init -y</code>、<code>npm install express</code>、<code>node --watch</code> を使う <code>dev</code> スクリプト、そして <code>GET /health</code>。',
      '<b>設定。</b><code>API_KEY</code> を必須とし、<code>PORT</code> を読み取り (既定値 3000)、すべての問題を列挙した 1 つのエラーを投げる <code>loadConfig(process.env)</code>。',
      '<b>ルート。</b><code>/api/books</code> のルーター: 一覧 (<code>?status=</code> による絞り込みと <code>?limit=</code> 付き)、1 件取得、作成、ステータス更新、削除。データはひとまず Map に保持します。',
      '<b>バリデーション。</b><code>validate(schema)</code> ミドルウェア: title は 1–120 文字、status は <code>want</code>、<code>reading</code>、<code>done</code> のいずれか、未知のフィールドは不可。全フィールドのエラーを付けて 400。',
      '<b>エラー。</b><code>HttpError</code> クラス、未知のルートに対する JSON の 404、そして 5xx の詳細を隠すエラーハンドラーを 1 つ。',
      '<b>認証と制限。</b>書き込み系ルートでは <code>x-api-key</code> ヘッダーを必須にし (なければ 401)、トークンバケット方式のリミッターを追加: バースト 5、キーごとに毎秒 1、Retry-After 付きの 429。',
      '<b>ログ。</b>リクエスト ID のミドルウェア (既存の ID を再利用するか新規作成し、ヘッダーで返す) と、メソッド、パス、ステータス、ms を含むリクエストごとの JSON ログ 1 行。',
      '<b>シャットダウン。</b>SIGTERM を受けたら: <code>/ready</code> が 503 を返し、<code>server.close()</code>、ドレインしたら exit 0、10 秒後には exit 1。'
    ],
    starter: [
      "const express = require('express');",
      "const { randomUUID } = require('node:crypto');",
      '',
      'function loadConfig(env) {',
      '  // TODO: require API_KEY, parse PORT, throw one error listing all problems',
      '  return Object.freeze({ port: Number(env.PORT ?? 3000), apiKey: env.API_KEY });',
      '}',
      '',
      'const config = loadConfig(process.env);',
      'const app = express();',
      'app.use(express.json({ limit: \'10kb\' }));',
      '',
      'const books = new Map();   // id -> { id, title, status }',
      'let nextId = 1;',
      '',
      "app.get('/health', (req, res) => res.json({ ok: true }));",
      '',
      'const router = express.Router();',
      "router.get('/', (req, res) => {",
      '  // TODO: ?status= filter and ?limit=',
      '  res.json([...books.values()]);',
      '});',
      '// TODO: get one, create (201), update status, delete (204)',
      "app.use('/api/books', router);",
      '',
      '// TODO: 404 handler, then error handler (err, req, res, next)',
      '',
      'const server = app.listen(config.port, () => console.log(`on :${config.port}`));',
      '// TODO: graceful shutdown on SIGTERM'
    ].join('\n'),
    lang: 'javascript',
    done: [
      'API_KEY なしで起動すると、足りない設定を示すわかりやすいメッセージを出して終了する。',
      '<code>{ "title": "", "status": "maybe" }</code> を付けた <code>POST /api/books</code> が、フィールドエラー 2 件とともに 400 を返す。',
      '<code>GET /api/books/abc</code> が JSON で 400 か 404 を返し、500 や HTML ページは決して返さない。',
      '正しい x-api-key のない書き込み系ルートは 401 を返し、短時間の 6 件目のリクエストは Retry-After 付きの 429 を返す。',
      'すべてのレスポンスに x-request-id ヘッダーがあり、ログにはリクエストごとに status と ms を含む JSON が 1 行ある。',
      '遅いリクエストの最中に SIGTERM を送っても、そのリクエストが完了してからプロセスが exit 0 で終了する。'
    ],
    stretch: [
      'Map を SQLite か Postgres に置き換え、シャットダウン時にプールを閉じる。',
      '<code>node --test</code> でテストを書き、ランダムなポートでアプリを起動して fetch で呼び出す。',
      'USER node で <code>CMD ["node", "server.js"]</code> を実行するマルチステージ Dockerfile を追加する。',
      '<code>GET /api/books/export.csv</code> を <code>pipeline</code> でストリーミングする。'
    ]
  }
};
