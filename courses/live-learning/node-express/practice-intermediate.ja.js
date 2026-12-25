/* Node.js & Express APIs track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'middleware-chain': {
    quiz: [
      { q: '/admin のキーチェックが 401 を返し、next() を呼ばずに戻ります。GET /admin/stats はどうなりますか?', o: ['401 の後もルートは実行される', 'ルートは実行されない:応答でチェーンが終了した', 'Express がチェックを再試行する', 'リクエストが止まったままになる'], a: 1,
        why: '応答を送るとリクエストは終了します。後続のミドルウェアとルートはスキップされ、これがまさに認証が早めに拒否する仕組みです。' },
      { q: 'ミドルウェアが next() を呼び忘れ、何も送りません。クライアントには何が見えますか?', o: ['A 404', 'A 500', '何も見えない:タイムアウトまでリクエストが止まったまま', '空の 200'], a: 2,
        why: 'Express は誰かが応答するのを待ちます。next() も応答もなければ、リクエストはそのまま放置されます。' },
      { q: 'express.json() はどこに置くべきですか?', o: ['すべてのルートの後', 'req.body を読むルートより前', '各ルートハンドラーの中', 'エラーハンドラーの中だけ'], a: 1,
        why: 'ミドルウェアは登録順に実行されるので、パーサーは req.body を必要とするどのルートよりも前に置く必要があります。' },
      { q: 'app.use(\'/admin\', check) が登録されています。check が実行されるリクエストはどれ?', o: ['GET /menu', 'POST /orders', 'GET /admin/stats', 'すべてのリクエスト'], a: 2,
        why: 'app.use にパスを指定すると、ミドルウェアはそのパスで始まるパスに限定されます(HTTP メソッドは問いません)。' }
    ],
    tryit: {
      task: '<b>ミドルウェアを2つ書きましょう。</b>(1) <code>requestTimer</code> はすべてのリクエストについて <code>METHOD url status ms</code> をログに出します。(2) <code>requireJson</code> は Content-Type が JSON でない POST リクエストに <b>415</b> を返します。正しい順序で登録してください。',
      hint: 'タイマーには <code>res.on(\'finish\', …)</code> を使い、すぐに next() を呼びます。<code>req.is(\'application/json\')</code> で Content-Type を確認できます。',
      solution: [
        'function requestTimer(req, res, next) {',
        '  const t0 = performance.now();',
        "  res.on('finish', () => {",
        '    const ms = Math.round(performance.now() - t0);',
        '    console.log(req.method, req.originalUrl, res.statusCode, ms + \'ms\');',
        '  });',
        '  next();',
        '}',
        '',
        'function requireJson(req, res, next) {',
        "  if (req.method === 'POST' && !req.is('application/json')) {",
        "    return res.status(415).json({ error: 'send application/json' });",
        '  }',
        '  next();',
        '}',
        '',
        'app.use(requestTimer);   // first, so it times everything',
        'app.use(requireJson);',
        'app.use(express.json());',
        '// …routes after this'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'request-validation': {
    quiz: [
      { q: '注文Bは item が空、qty が 0、メールが “aiko@” です。API はどう応答すべきですか?', o: ['最初のエラーだけ付けて 400', '500 internal error', '3つのフィールドエラーをすべて列挙して 400', '201 を返し、後でデータを直す'], a: 2,
        why: '無効な入力はクライアント側の問題(4xx)です。フィールドエラーをすべて列挙すれば、クライアントは一度ですべて直せます。' },
      { q: 'qty が文字列 "2" で届きます。z.coerce.number() は何をしますか?', o: ['文字列なので拒否する', '数値 2 に変換し、その後チェックを行う', '"2" のまま残す', '0 に丸める'], a: 1,
        why: '型変換はバリデーションの前に意図的に変換するもので、文字列しか運べないフォームやクエリ文字列に必要です。' },
      { q: '注文Cは余分なフィールド price: 1 を送ります。なぜ拒否するのですか?', o: ['余分なフィールドはサーバーを遅くする', 'JSON では数値が使えない', 'ボディをコピーするハンドラーだと、クライアントが設定してはいけないフィールドを設定できてしまう(マスアサインメント)', 'Express がパースできない'], a: 2,
        why: 'フィールドを許可リスト方式にする(.strict())と、クライアントが price や role などを設定するのを防げます。' },
      { q: 'バリデーションミドルウェアはどこで実行されますか?', o: ['ルート上で、ハンドラーの前', '応答の送信後', 'データベースの中', 'ブラウザーの中だけ'], a: 0,
        why: 'validate(schema) は createOrder の前にあるので、ハンドラーはクリーンなデータしか目にしません。ブラウザーでのチェックはユーザーには便利ですが、それだけでは決して不十分です。' }
    ],
    tryit: {
      task: '<b>今回はライブラリなしです。</b><code>{ name, guests, date }</code> 用の <code>validateBooking(body)</code> を書きましょう:name は1~50文字、guests は 1~8 の整数("3" も受け付ける)、date は <code>YYYY-MM-DD</code> 形式。すべてのエラーを含む <code>{ ok, data, errors }</code> を返し、未知のフィールドは拒否します。',
      hint: '早めに return せず、エラーを配列に集めます。未知のフィールドは <code>Object.keys(body)</code> を許可リストと比較して見つけます。',
      solution: [
        "const ALLOWED = ['name', 'guests', 'date'];",
        'function validateBooking(body) {',
        '  const errors = [];',
        '  for (const k of Object.keys(body)) {',
        "    if (!ALLOWED.includes(k)) errors.push({ field: k, msg: 'unknown field' });",
        '  }',
        '  const name = body.name;',
        "  if (typeof name !== 'string' || name.length < 1 || name.length > 50) errors.push({ field: 'name', msg: '1–50 characters' });",
        '  const guests = Number(body.guests);',
        "  if (!Number.isInteger(guests) || guests < 1 || guests > 8) errors.push({ field: 'guests', msg: 'whole number 1–8' });",
        "  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(body.date ?? '')) errors.push({ field: 'date', msg: 'use YYYY-MM-DD' });",
        '  return errors.length ? { ok: false, errors } : { ok: true, data: { name, guests, date: body.date } };',
        '}',
        "console.log(validateBooking({ name: 'Ken', guests: '3', date: '2026-04-01' }).ok);  // true"
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'async-errors': {
    quiz: [
      { q: 'Express はエラー処理ミドルウェアをどう見分けますか?', o: ['errorHandler という名前である', '引数が4つ (err, req, res, next) ある', '最初に登録されている', 'Promise を返す'], a: 1,
        why: 'Express は関数の引数の数を確認します。引数が4つならエラーハンドラーです。すべてのルートの後に登録しましょう。' },
      { q: 'Express 5 で、async ハンドラーの await db.findUser() が reject されました。どうなりますか?', o: ['リクエストが止まったままになる', 'プロセスがすぐにクラッシュする', 'reject が next(err) に渡され、エラーハンドラーに届く', 'Express が 200 を返す'], a: 2,
        why: 'Express 5 はハンドラーから reject された Promise を自動的に転送します。Express 4 ではラッパーか try/catch が必要でした。' },
      { q: 'データベースが停止しています。クライアントは何を受け取るべきですか?', o: ['“internal error” 付きの 500', '完全なスタックトレース付きの 500', '404 user not found', '{ ok: false } 付きの 200'], a: 0,
        why: '想定外の障害は 500 です。スタックや接続の詳細はサーバーログにだけ残し、クライアントには短く安全なメッセージを返します。' },
      { q: 'setTimeout 内のコールバックが throw しました。どのハンドラーが捕まえますか?', o: ['Express のエラーハンドラー', 'ルートの try/catch', 'どのリクエストハンドラーでもない:リクエストの外なので、キャッチされない例外になる', 'express.json()'], a: 2,
        why: 'throw は後で、Express の外の別のスタックで起きます。process のハンドラーでログに残して終了し、プラットフォームにプロセスを再起動させます。' }
    ],
    tryit: {
      task: '<b>エラー用のツールキットを作りましょう。</b><code>HttpError(status, message)</code> を作成し、async ルートから <code>new HttpError(409, \'email already used\')</code> を throw し、4xx のメッセージはそのまま送り、5xx の詳細は隠すエラーハンドラーを書きます。未知のルート用に JSON の 404 ハンドラーも追加してください。',
      hint: '404 ハンドラーはすべてのルートの後に置く普通のミドルウェア(引数3つ)で、エラーハンドラー(引数4つ)はその後に置きます。',
      solution: [
        'class HttpError extends Error {',
        '  constructor(status, message) { super(message); this.status = status; }',
        '}',
        '',
        "app.post('/users', async (req, res) => {",
        '  if (await users.exists(req.body.email)) {',
        "    throw new HttpError(409, 'email already used');",
        '  }',
        '  res.status(201).json(await users.create(req.body));',
        '});',
        '',
        "app.use((req, res) => res.status(404).json({ error: 'no such route' }));",
        '',
        'app.use((err, req, res, next) => {',
        '  const status = err.status ?? 500;',
        '  if (status >= 500) console.error(err);',
        "  res.status(status).json({ error: status >= 500 ? 'internal error' : err.message });",
        '});'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'env-config': {
    quiz: [
      { q: 'process.env.PORT に 8080 が設定されています。typeof process.env.PORT は?', o: ['"number"', '"string"', '"undefined"', '"object"'], a: 1,
        why: '環境変数は常に文字列です。Number() で変換し、結果をチェックしましょう。' },
      { q: 'ステージングに JWT_SECRET がありません。loadConfig を使うとどうなりますか?', o: ['アプリは起動し、最初のログインで失敗する', 'アプリは空のシークレットを使う', 'loadConfig が起動時に例外を投げ、プロセスは exit 1 で終了し、デプロイが止まる', 'Express がシークレットを生成する'], a: 2,
        why: '早めに失敗:デプロイは分かりやすいメッセージとともに止まり、旧バージョンがトラフィックを処理し続けます。' },
      { q: 'git にコミットすべきファイルはどれ?', o: ['本物のシークレット入りの .env', '名前とダミー値を書いた .env.example', '両方', 'どちらでもない'], a: 1,
        why: '.env は本物の値を持つので git には入れません。.env.example はどの設定があるかを示します。' },
      { q: 'process.env.DEBUG が "false" です。if (process.env.DEBUG) はどうなりますか?', o: ['ブロックをスキップする', 'ブロックを実行する:"false" は空でない truthy な文字列', '例外を投げる', 'NODE_ENV による'], a: 1,
        why: '空でない文字列はすべて truthy です。真偽値は明示的にパースしましょう(例:=== "true")。' }
    ],
    tryit: {
      task: '<b>loadConfig を書きましょう。</b><code>PORT</code>(既定 3000)、<code>DATABASE_URL</code>(必須、<code>postgres://</code> で始まること)、<code>LOG_LEVEL</code>(debug、info、warn、error のいずれか。既定 info)、<code>FEATURE_SEARCH</code>("true" または "false")を読み込みます。問題をすべて集めて一度だけ throw し、凍結したオブジェクトを返してください。',
      hint: '問題をそれぞれ配列に push し、すべてを列挙した Error を1つ throw します。真偽値は完全一致の文字列だけを受け付けます。',
      solution: [
        "const LEVELS = ['debug', 'info', 'warn', 'error'];",
        'function loadConfig(env) {',
        '  const errs = [];',
        '  const port = Number(env.PORT ?? 3000);',
        "  if (!Number.isInteger(port)) errs.push('PORT must be a whole number');",
        "  if (!env.DATABASE_URL?.startsWith('postgres://')) errs.push('DATABASE_URL must be a postgres:// URL');",
        "  const logLevel = env.LOG_LEVEL ?? 'info';",
        "  if (!LEVELS.includes(logLevel)) errs.push('LOG_LEVEL must be one of ' + LEVELS.join(', '));",
        "  const flag = env.FEATURE_SEARCH ?? 'false';",
        "  if (flag !== 'true' && flag !== 'false') errs.push('FEATURE_SEARCH must be true or false');",
        "  if (errs.length) throw new Error('bad config:\\n- ' + errs.join('\\n- '));",
        "  return Object.freeze({ port, dbUrl: env.DATABASE_URL, logLevel, search: flag === 'true' });",
        '}',
        'const config = loadConfig(process.env);'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
