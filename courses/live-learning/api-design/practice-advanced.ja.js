/* API Design track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons (advanced.js).
 * Fern Market, Kumo Pay, Hoshi Logistics and all names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'versioning-deprecation': {
    quiz: [
      { q: '既存のクライアントにとって破壊的な変更はどれですか？', o: ['任意のレスポンスフィールドを追加する', '新しいエンドポイントを追加する', 'これまで任意だったリクエストフィールドを必須にする', '任意のクエリパラメーターを追加する'], a: 2,
        why: '古いクライアントはそのフィールドを送らないので、リクエストが失敗し始めます。他は追加的な変更です。' },
      { q: 'Sunset ヘッダーはクライアントに何を伝えますか？', o: ['そのリソースが応答しなくなる可能性のある日付', 'サーバーのタイムゾーン', 'リソースが作成された日時', 'レスポンスをキャッシュする期間'], a: 0,
        why: 'Sunset（RFC 8594）は HTTP 日付を持ちます。Deprecation（RFC 9745）は、いつからそのリソースが非推奨かを示します。' },
      { q: 'v1 の呼び出しが 2% まで減りました。v1 を停止する前に何をすべきですか？', o: ['何もしない。2% はノイズ', '予告なしに停止する', 'クライアントが気づくよう v1 を遅くする', 'API キーで残りのクライアントを特定し、告知した日付より前に連絡する'], a: 3,
        why: 'キーごとの利用データにより、「2%」が移行を支援できる具体的なパートナー名に変わります。' },
      { q: 'ステータスの列挙型に値 "on_hold" を追加するのは安全ですか？', o: ['常に安全', '新しい値が増えうることを契約でクライアントに伝えていた場合のみ', '決して許されない', 'PATCH リクエストの場合のみ'], a: 1,
        why: '厳密な switch 文を持つクライアントは、未知の値でクラッシュするかもしれません。値が追加されうることを契約に書いておきましょう。' }
    ],
    tryit: {
      task: 'Fern Market は <code>GET /orders</code> の <code>customer_name</code> を <code>customerName</code> に名前変更しなければなりません。誰も壊さないように計画してください: いつ何をリリースし、古いレスポンスにはどのヘッダーを付けますか？',
      hint: '拡張・移行・縮小の流れと、非推奨に関する 2 つのヘッダー、そしてガイドへのリンクを考えましょう。',
      solution: [
        '# 1 expand (v1, additive): send both fields',
        '#   "customer_name": "Aoi", "customerName": "Aoi"',
        '# 2 announce: docs + changelog + email',
        '#   responses carry:',
        'Deprecation: @1772323200',
        'Sunset: Tue, 30 Jun 2026 23:59:59 GMT',
        'Link: <https://fern.example/guide>; rel="deprecation"',
        '# 3 migrate: track reads per API key',
        '# 4 contract: remove customer_name only after',
        '#   the sunset date and usage near zero',
        '#   (or keep it and remove it in v2)'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'idempotency-keys': {
    quiz: [
      { q: 'クライアントはいつ新しい Idempotency-Key を作るべきですか？', o: ['リトライを含む HTTP 試行ごとに', '論理的な操作ごとに 1 回作り、そのリトライで再利用する', 'アプリのインストールごとに 1 回', '1 日に 1 回'], a: 1,
        why: 'リトライは同じキーを送る必要があります。そうしないとサーバーはリトライだと認識できません。' },
      { q: '既知のキーと同じボディでリトライが届きました。サーバーはどうしますか？', o: ['もう一度課金する', '409 を返す', '副作用を繰り返さず、保存したレスポンスを再送する', '500 を返す'], a: 2,
        why: '保存したレスポンスをそのまま返すので、クライアントは確かな結果を受け取り、顧客の支払いは 1 回で済みます。' },
      { q: '同じキーで異なる金額が届きました。正しい対応はどれですか？', o: ['クライアントエラーとして拒否する（IETF ドラフトでは 422）', '新しい金額で課金する', '黙って古いレスポンスを再送する', 'キーを削除する'], a: 0,
        why: '別のリクエストにキーを再利用するのはバグです。はっきりエラーにすれば誤課金を防げます。' },
      { q: 'サーバーがロックなしで先に課金し、後からキーを保存するとどうなりますか？', o: ['何も起きない。順序は関係ない', 'キーが早く期限切れになる', 'クライアントがレスポンスを読めない', '並行する 2 つのリトライが、どちらかがキーを保存する前に両方とも課金しうる'], a: 3,
        why: 'キーの保存（またはロック）と処理を 1 つの単位で行うか、最初の呼び出しの処理中は 409 を返します。' }
    ],
    tryit: {
      task: 'Idempotency-Key に対応した <code>POST /payments</code> のサーバー側擬似コードを書いてください。新しいキー、再送、ボディ不一致、処理中の各ケースを扱います。',
      hint: 'キーごとに、ボディのフィンガープリント、状態（running または done）、保存したレスポンスを記録します。',
      solution: [
        'async function createPayment(req) {',
        '  const key = req.header("Idempotency-Key");',
        '  const fp = sha256(req.rawBody);',
        '  const rec = await keys.insertIfAbsent(key, { fp, state: "running" });',
        '  if (rec.existed) {',
        '    if (rec.fp !== fp) return problem(422, "key reused with another body");',
        '    if (rec.state === "running") return problem(409, "still processing");',
        '    return rec.response;                 // replay',
        '  }',
        '  const res = await charge(req.body);   // the side effect, once',
        '  await keys.update(key, { state: "done", response: res, ttlHours: 24 });',
        '  return res;',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'rate-limits': {
    quiz: [
      { q: 'バケットは 10 トークンを保持し、毎秒 2 トークン補充されます。満タンのバケットに 12 件のリクエストが同時に来ました。何件通りますか？', o: ['12', '2', '10', '0'], a: 2,
        why: 'リクエストは 1 件につき 1 トークンを消費します。容量 10 なのでバースト 10 件まで通り、残り 2 件は 429 になります。' },
      { q: '長期的には、そのクライアントは毎秒何件のリクエストを処理してもらえますか？', o: ['2', '10', '12', '無制限'], a: 0,
        why: 'バーストの後は補充速度が上限になります。毎秒 2 件です。' },
      { q: 'クライアントに制限超過を伝えるレスポンスはどれですか？', o: ['503 Service Unavailable', '401 Unauthorized', '400 Bad Request', 'Retry-After 付きの 429 Too Many Requests'], a: 3,
        why: '429 はリクエスト自体は正しいが頻度が高すぎることを示し、Retry-After はいつ再試行すればよいかを示します。' },
      { q: '指数バックオフにランダムなジッターを加えるのはなぜですか？', o: ['リクエストを小さくするため', '同時に失敗した多数のクライアントが、同じ瞬間にリトライしないようにするため', 'セキュリティチェックを通すため', 'HTTP で必須だから'], a: 1,
        why: 'ジッターがないと、数千のクライアントが 1 s、2 s、4 s で一斉にリトライし、再びサーバーを過負荷にします。' }
    ],
    tryit: {
      task: '429 と 503 でリトライするクライアント用ヘルパー <code>callWithRetry(fn)</code> を書いてください。Retry-After があればそれに従い、なければジッター付きで 1, 2, 4, 8 s とバックオフし、その後あきらめます。',
      hint: '試行をループし、Retry-After ヘッダー（秒）を読み、待ち時間にランダムで 0–50% を加えます。',
      solution: [
        'async function callWithRetry(fn, max = 4) {',
        '  for (let attempt = 0; ; attempt++) {',
        '    const res = await fn();',
        '    if (res.status !== 429 && res.status !== 503) return res;',
        '    if (attempt === max) return res;          // give up',
        '    const ra = Number(res.headers.get("Retry-After"));',
        '    const base = ra > 0 ? ra : 2 ** attempt;    // 1, 2, 4, 8',
        '    const wait = base * (1 + Math.random() * 0.5);',
        '    await new Promise(r => setTimeout(r, wait * 1000));',
        '  }',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'webhooks': {
    quiz: [
      { q: '受信側は何に対して署名を検証しますか？', o: ['パースして整形し直した後の JSON', 'イベント ID だけ', 'タイムスタンプと生のボディに対する、共有シークレットを使った HMAC', '送信元の IP アドレスだけ'], a: 2,
        why: 'MAC は受信したバイト列そのものに対して計算する必要があります。シリアライズし直した JSON は異なる場合があります。' },
      { q: '同じイベント ID が 2 回届きました。なぜですか？受信側はどうすべきですか？', o: ['リトライにより少なくとも 1 回の配信になるため。処理をスキップして 2xx を返す', '送信側が壊れている。500 を返す', '攻撃である。送信元をブロックする', '念のため 2 回処理する'], a: 0,
        why: '最初の応答が失われると送信側はリトライします。イベント ID で重複を除きます。' },
      { q: '受信側がすぐに応答し、処理は後で行うべきなのはなぜですか？', o: ['HTTP が長いレスポンスを禁止しているから', 'メモリを節約するため', '遅い応答はタイムアウトし、タイムアウトはリトライと重複を招くから', '送信側がイベントをまとめて送れるようにするため'], a: 2,
        why: 'イベントをキューに入れて 2xx を返し、時間のかかる処理はワーカーに任せます。' },
      { q: 'order.shipped が order.paid より先に届きました。堅牢な対応はどれですか？', o: ['order.shipped を拒否する', 'イベントは常に順番どおりだと仮定する', '注文を削除する', 'タイムスタンプを使うか、API から現在の注文状態を取得する'], a: 3,
        why: 'Webhook の順序は保証されません。現在の状態を読めば、古いイベントに基づいて動くことを避けられます。' }
    ],
    tryit: {
      task: 'ヘッダー <code>Fern-Signature: t=&lt;unix&gt;,v1=&lt;hex&gt;</code> を持つ Webhook の署名検証を書いてください。<code>t + "." + rawBody</code> に対する HMAC-SHA256、定数時間比較、許容誤差 5 分とします。',
      hint: 'Node の crypto モジュールには createHmac と timingSafeEqual があります。同じ長さのバッファーを比較します。',
      solution: [
        'const crypto = require("crypto");',
        'function verify(header, rawBody, secret, nowSec) {',
        '  const parts = Object.fromEntries(header.split(",").map(p => p.split("=")));',
        '  const t = Number(parts.t);',
        '  if (!t || Math.abs(nowSec - t) > 300) return false;   // too old',
        '  const mac = crypto.createHmac("sha256", secret)',
        '    .update(t + "." + rawBody).digest("hex");',
        '  const a = Buffer.from(mac), b = Buffer.from(parts.v1 || "");',
        '  return a.length === b.length && crypto.timingSafeEqual(a, b);',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'rest-graphql-grpc': {
    quiz: [
      { q: 'モバイル画面で 3 つのリソースの一部が必要です。設計上 1 回の往復で済むスタイルはどれですか？', o: ['3 つのエンドポイントを持つ REST', 'GraphQL', 'Webhook', 'ポーリング'], a: 1,
        why: 'GraphQL のクエリなら、注文とその顧客、商品名を 1 回のリクエストで取得できます。' },
      { q: 'リストを解決するときに GraphQL サーバーでよく起きる問題は何ですか？', o: ['N+1 問題：項目ごとに 1 クエリ', 'JSON を返せない', 'フィールドごとに URL が必要', '認証が使えない'], a: 0,
        why: '素朴なリゾルバーは関連項目を 1 つずつ読み込みます。バッチ処理（DataLoader 方式）で解決します。' },
      { q: '内部サービス間で gRPC がよく使われるのはなぜですか？', o: ['ブラウザーがネイティブ対応しているから', '人が読める形式だから', 'XML を使うから', 'HTTP/2 上のコンパクトなバイナリ protobuf、型付きの契約、ストリーミング'], a: 3,
        why: '内部呼び出しでは速度と型が重視されます。ブラウザーには gRPC-Web かゲートウェイが必要です。' },
      { q: '標準の HTTP キャッシュと CDN を最も活かせるスタイルはどれですか？', o: ['gRPC', 'POST で送る GraphQL', 'リソース URL への GET を使う REST', 'どれも同じ'], a: 2,
        why: '安定した URL へのキャッシュ可能な GET は、どのキャッシュや CDN でもそのまま機能します。' }
    ],
    tryit: {
      task: 'Fern Market には、公開パートナー API、画面が頻繁に変わる自社モバイルアプリ、在庫サービスを毎秒 3,000 回呼ぶ注文サービスがあります。それぞれにスタイルを選び、理由を 1 つ挙げてください。',
      hint: '呼び出し元は誰か、キャッシュが重要か、必要なデータがどれくらいの頻度で変わるかを考えましょう。',
      solution: [
        '# partner API      -> REST: simple, cacheable, every tool',
        '#                     and language can call it',
        '# mobile app       -> GraphQL (or a BFF): screens pick',
        '#                     fields, fewer round trips',
        '# order -> stock   -> gRPC: fast binary calls, typed',
        '#                     .proto contract, deadlines'
      ].join('\n'),
      lang: 'yaml'
    }
  }
});
