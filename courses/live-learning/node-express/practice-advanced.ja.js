/* Node.js & Express APIs track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'jwt-sessions': {
    quiz: [
      { q: '秘密鍵を知らない人が JWT のペイロードをデコードしました。そんなことは可能ですか？', o: ['いいえ、ペイロードは暗号化されている', 'はい: base64url でエンコードされているだけで、署名は改ざんがないことを証明するだけ', 'RS256 のトークンの場合だけ', '有効期限が切れた後だけ'], a: 1,
        why: '署名付き JWT は誰でも読めます。ペイロードに秘密情報や不要な個人データを入れてはいけません。' },
      { q: 'ユーザーがアカウント停止になりました。追加の作業なしで次のリクエストが失敗するのはどちらの方式ですか？', o: ['サーバー側セッション: セッションのエントリを削除する', '有効期限 15 分の JWT', '有効期限 30 日の JWT', 'どちらも同じ'], a: 0,
        why: 'セッションデータはサーバー上にあるので、削除すれば即座に反映されます。JWT は、拒否リストを追加しない限り exp まで有効なままです。' },
      { q: '攻撃者がペイロードの role を "staff" から "admin" に変えました。jwt.verify では何が起こりますか？', o: ['新しいロールが受け入れられる', 'トークンが更新される', '署名が一致しなくなり、verify が例外を投げ、API は 401 を返す', 'exp だけがチェックされる'], a: 2,
        why: '署名はヘッダーとペイロードの両方をカバーしています。どんな変更でも署名は壊れ、秘密鍵がなければ攻撃者は新しい有効な署名を作れません。' },
      { q: 'セッション Cookie の httpOnly フラグは何をしますか？', o: ['HTTPS ではなく HTTP でのみ送信する', 'ページの JavaScript から Cookie を読めなくする', 'タブを閉じると期限切れにする', 'Cookie の値を暗号化する'], a: 1,
        why: 'httpOnly は、注入されたスクリプトから ID を守ります。Secure は HTTPS に限定し、SameSite はクロスサイト送信を制限します。' }
    ],
    tryit: {
      task: '<b>手でデコードする。</b>Node の組み込み機能だけを使って、検証<b>せずに</b>ヘッダーとペイロードのオブジェクトを返す <code>decodeJwt(token)</code> と、<code>isExpired(payload, nowSec)</code> を書いてください。そのうえで、decodeJwt を認証の判断に使ってはいけない理由をコメント1つで説明してください。',
      hint: '“.” で分割し、<code>Buffer.from(part, \'base64url\').toString()</code> してから JSON.parse します。exp は秒単位、Date.now() はミリ秒単位です。',
      solution: [
        'function decodeJwt(token) {',
        "  const [h, p] = token.split('.');",
        "  const read = (s) => JSON.parse(Buffer.from(s, 'base64url').toString('utf8'));",
        '  return { header: read(h), payload: read(p) };',
        '}',
        'function isExpired(payload, nowSec = Math.floor(Date.now() / 1000)) {',
        '  return typeof payload.exp !== \'number\' || payload.exp <= nowSec;',
        '}',
        '// decodeJwt does NOT check the signature: anyone can forge',
        '// a payload. Only jwt.verify (with the key and a pinned',
        '// algorithm) may decide who the user is.'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'rate-limiting': {
    quiz: [
      { q: 'トークンバケットの容量は 5 個で、毎秒 1 個補充されます。t = 0 に6件のリクエストが届きました。200 を受け取るのは何件ですか？', o: ['6', '1', '5', '0'], a: 2,
        why: '満タンのバケットで5件分をまかなえます。6件目はバケットが空なので、Retry-After 付きの 429 を受け取ります。' },
      { q: '3つの API インスタンスが、それぞれメモリ上でウィンドウあたり 5 件の制限を持っています。1つのクライアントは、ウィンドウあたり何件通せますか？', o: ['5', '15', '3', '無制限'], a: 1,
        why: '各インスタンスが別々に数えるので、実際の制限は 3 × 5 = 15 になります。Redis などの共有ストアで解決できます。' },
      { q: 'クライアントが制限を超えたことを伝えるステータスコードとヘッダーはどれですか？', o: ['403 と Location', '503 と Cache-Control', '429 と Retry-After', '400 と Allow'], a: 2,
        why: '429 Too Many Requests が標準のステータスで、Retry-After が何秒待つべきかを伝えます。' },
      { q: '1分あたり 5 件の固定ウィンドウで、なぜ2秒間に 10 件通ってしまうことがあるのですか？', o: ['時計のずれのため', 'あるウィンドウの終わりに5件、次のウィンドウの始めに5件送れるため', '429 もリクエストとして数えられるため', 'ウィンドウが設計上重なっているため'], a: 1,
        why: 'カウンターは境界でリセットされます。スライディングウィンドウやトークンバケットなら、この境界をならせます。' }
    ],
    tryit: {
      task: '<b>トークンバケットを作る。</b><code>makeLimiter({ capacity, perSecond })</code> を書いてください。返すミドルウェアは、<code>x-api-key</code>（または req.ip）ごとにバケットを1つ持ち、空のときは <code>Retry-After</code> ヘッダー付きの <b>429</b> を返し、それ以外は next() を呼びます。この演習ではメモリ上で構いません。',
      hint: 'キーごとに <code>{ tokens, last }</code> を保存します。リクエストのたびに <code>(now − last) × perSecond</code> 個のトークンを足し、容量を上限にします。Retry-After は、トークンが1個戻るまでの秒数を切り上げた値です。',
      solution: [
        'function makeLimiter({ capacity, perSecond }) {',
        '  const buckets = new Map();',
        '  return (req, res, next) => {',
        "    const key = req.get('x-api-key') ?? req.ip;",
        '    const now = Date.now() / 1000;',
        '    const b = buckets.get(key) ?? { tokens: capacity, last: now };',
        '    b.tokens = Math.min(capacity, b.tokens + (now - b.last) * perSecond);',
        '    b.last = now;',
        '    buckets.set(key, b);',
        '    if (b.tokens < 1) {',
        "      res.set('Retry-After', String(Math.ceil((1 - b.tokens) / perSecond)));",
        "      return res.status(429).json({ error: 'too many requests' });",
        '    }',
        '    b.tokens -= 1;',
        '    next();',
        '  };',
        '}',
        "app.use('/api', makeLimiter({ capacity: 5, perSecond: 1 }));",
        '// note: one Map per process; use Redis when you run several instances'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'request-logging': {
    quiz: [
      { q: '3つのリクエストが同時にログを出します。そのうち1つの行だけを取り出すには何が必要ですか？', o: ['もっと長いメッセージ', 'すべての行のリクエスト ID フィールド', 'debug レベルでのログ出力', '3つのファイルへの書き込み'], a: 1,
        why: 'すべての行に reqId があれば（子ロガー経由）、入り混じったログから1つのリクエストの経緯を絞り込めます。' },
      { q: 'chargeCard() はコードの奥深くで動き、req オブジェクトを持っていません。どうやってリクエストのロガーを得るのでしょうか？', o: ['リクエストごとに設定するグローバル変数', 'AsyncLocalStorage: 最初のミドルウェアで設定したストアが、await を通してリクエストについていく', 'process.env', '取得できない'], a: 1,
        why: 'グローバル変数は同時リクエストに上書きされてしまいます。AsyncLocalStorage は非同期チェーンごとに別のコンテキストを保持します。' },
      { q: '呼び出し元が X-Request-Id: b7c0… を送ってきました。API はどうすべきですか？', o: ['再利用し、レスポンスで返し、下流のサービスにも転送する', '無視して新しい ID を作る', 'リクエストを拒否する', 'エラー時だけログに出す'], a: 0,
        why: 'ID を再利用して転送すれば、1回の検索でサービスをまたいでリクエストを追えます。' },
      { q: 'ログに出す前にマスクすべきフィールドはどれですか？', o: ['HTTP ステータス', '所要時間（ms）', 'Authorization ヘッダー', 'ルートのパス'], a: 2,
        why: 'ログはコピーされて長く保存されるので、ログ内のトークンやパスワードはセキュリティ上の漏えいになります。' }
    ],
    tryit: {
      task: '<b>ライブラリなしでリクエスト ID を付ける。</b><code>x-request-id</code> または <code>crypto.randomUUID()</code> から <code>req.id</code> を設定し、ヘッダーとして返し、<code>AsyncLocalStorage</code> に保持するミドルウェアと、ID を含む JSON 1行を出力する <code>log(level, msg, fields)</code> 関数を書いてください。',
      hint: 'ミドルウェアで <code>als.run({ id }, next)</code>、log() で <code>als.getStore()?.id</code> を使います。行は JSON.stringify で作ります。',
      solution: [
        "const { AsyncLocalStorage } = require('node:async_hooks');",
        "const { randomUUID } = require('node:crypto');",
        'const als = new AsyncLocalStorage();',
        '',
        'function requestId(req, res, next) {',
        "  const id = req.get('x-request-id') ?? randomUUID();",
        '  req.id = id;',
        "  res.set('x-request-id', id);",
        '  als.run({ id }, next);',
        '}',
        '',
        'function log(level, msg, fields = {}) {',
        '  const reqId = als.getStore()?.id;',
        '  console.log(JSON.stringify({ time: new Date().toISOString(), level, msg, reqId, ...fields }));',
        '}',
        '',
        'app.use(requestId);',
        "app.get('/menu', (req, res) => { log('info', 'menu read'); res.json([]); });"
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'streams-workers': {
    quiz: [
      { q: '上限 1,024 MB のコンテナで、3人のユーザーが同時に readFile で 800 MB のファイルをエクスポートします。何が起こりますか？', o: ['遅いが、動く', '約 2,400 MB が必要になり、コンテナはメモリ不足で強制終了される', 'Node が自動でストリームにする', '3件目のリクエストだけが穏やかに失敗する'], a: 1,
        why: 'readFile はリクエストごとにファイル全体をバッファリングします。3 × 800 MB は上限を超え、そのインスタンス上のすべてが落ちます。' },
      { q: 'pipeline() が、素の .pipe() ではしないことは何ですか？', o: ['データを圧縮する', 'エラーを処理し、1つが失敗するかクライアントが切断するとすべてのストリームを破棄する', '読み込みが速くなる', 'ストリームを Buffer に変換する'], a: 1,
        why: 'pipeline はエラー処理と後始末を組み込み、Promise 版なら await できます。' },
      { q: '300 ms の画像リサイズがメインスレッドで実行中です。2 ms の GET が 50 ms の時点で届きました。おおよそどれくらいかかりますか？', o: ['2 ms', '50 ms', '約 250 ms', 'ちょうど 300 ms'], a: 2,
        why: '300 ms でリサイズが終わるのを待ってから実行されます: 約 300 + 2 − 50 = 252 ms。' },
      { q: 'ワーカースレッドに任せるべき処理はどれですか？', o: ['データベースのクエリ', 'fs.promises でのファイル読み込み', '別の HTTP API の呼び出し', '画像のリサイズや大きなデータのハッシュ計算'], a: 3,
        why: 'ワーカーが役立つのは CPU バウンドな処理です。I/O はすでにノンブロッキングなので、ワーカーに移すとオーバーヘッドが増えるだけです。' }
    ],
    tryit: {
      task: '<b>CSV エクスポートをストリームで流す。</b>非同期イテレーター <code>db.rows()</code> の行を、ヘッダー行付きの CSV としてストリームする <code>GET /export</code> を、<code>Readable.from</code> と <code>pipeline</code> を使って書いてください。行数がいくつでもメモリが一定になるようにします。',
      hint: 'ヘッダーを yield し、続けて行ごとに CSV を1行ずつ yield する非同期ジェネレーターを書き、<code>await pipeline(Readable.from(gen()), res)</code> します。',
      solution: [
        "const { Readable } = require('node:stream');",
        "const { pipeline } = require('node:stream/promises');",
        '',
        "const esc = (v) => '\"' + String(v).replaceAll('\"', '\"\"') + '\"';",
        '',
        'async function* csv(rows) {',
        "  yield 'id,item,qty\\n';",
        '  for await (const r of rows) {',
        "    yield [r.id, esc(r.item), r.qty].join(',') + '\\n';",
        '  }',
        '}',
        '',
        "app.get('/export', async (req, res) => {",
        "  res.type('text/csv');",
        "  res.attachment('orders.csv');",
        '  await pipeline(Readable.from(csv(db.rows())), res);',
        '});'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
