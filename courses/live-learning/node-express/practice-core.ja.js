/* Node.js & Express APIs track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'event-loop': {
    quiz: [
      { q: 'スクリプトが A を出力し、fs.readFile を開始し、50 ms のタイマーを設定し、解決済み Promise の .then（B2）を登録してから B を出力します。B の次に出力されるのは？', o: ['ファイルのコールバック（C）', 'タイマー（D）', 'Promise のコールバック（B2）', 'ファイルが読み終わるまで何も出ない'], a: 2,
        why: '同期コードが終わると、どのタイマーや I/O コールバックよりも先にマイクロタスクキューが実行されるので、B のすぐ後に B2 が来ます。' },
      { q: 'ファイルを読んでいる間、fs.readFile は何をしていますか？', o: ['ディスクが応答するまでスレッドをブロックする', '処理を libuv に渡してすぐに戻る', '新しい Node プロセスを起動する', '空のデータで即座にコールバックを実行する'], a: 1,
        why: 'ファイル処理は libuv のスレッドプールに回されます。JavaScript のスレッドは処理を続け、データの準備ができるとコールバックがキューに入ります。' },
      { q: 'タイマーの期限は 50 ms ですが、while ループがスレッドを 200 ms ふさぎます。タイマーのコールバックはいつ実行されますか？', o: ['50 ms、ループに割り込んで', '200 ms、ループが終わったとき', '実行されない（キャンセルされる）', '250 ms'], a: 1,
        why: 'JavaScript が割り込まれることはありません。タイマーは最小の遅延にすぎず、コールバックはスタックが空になるまで（ここでは 200 ms）待ちます。' },
      { q: 'リクエストハンドラー内でイベントループをブロックするのはどれですか？', o: ['await db.query(…)', 'fs.promises.readFile(…)', '反復回数の多い crypto.pbkdf2Sync(…)', 'setTimeout(fn, 1000)'], a: 2,
        why: '同期の暗号処理は終わるまでメインスレッドで動きます。他の3つは処理を別の場所で開始し、すぐに戻ります。' }
    ],
    tryit: {
      task: '<b>予想してから実行。</b><code>1</code> を出力し、<code>setTimeout(…, 0)</code> で <code>2</code> を予約し、<code>Promise.resolve().then</code> から <code>3</code> を、<code>queueMicrotask</code> から <code>4</code> を出力し、最後に <code>5</code> を出力するスクリプトを書いてください。実行する前に順序を書き出しましょう。',
      hint: 'まず同期の行。次にすべてのマイクロタスクを、登録された順に。タイマーは遅延が 0 ms でも最後です。',
      solution: [
        "console.log('1');",
        "setTimeout(() => console.log('2'), 0);",
        "Promise.resolve().then(() => console.log('3'));",
        "queueMicrotask(() => console.log('4'));",
        "console.log('5');",
        '// prints: 1 5 3 4 2'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'modules-npm': {
    quiz: [
      { q: 'package.json に "express": "^5.1.0" とあります。新規インストールで選ばれうるバージョンは？', o: ['5.0.1', '5.2.0', '6.0.0', '5.1.0 のみ'], a: 1,
        why: 'キャレットは 5.1.0 以上 6.0.0 未満を何でも許可します。5.2.0 は範囲内、5.0.1 は古すぎ、6.0.0 は新しいメジャーです。' },
      { q: 'コミットすべきファイルはどれですか？', o: ['package.json と package-lock.json', 'package.json と node_modules', 'node_modules のみ', 'package-lock.json のみ'], a: 0,
        why: 'マニフェストとロックファイルがインストール内容を正確に表します。node_modules は npm ci でそこから再構築されます。' },
      { q: 'server.js は ./prices を2回 require します。prices.js は何回実行されますか？', o: ['2回', '1回（2回目の require はキャッシュされた exports を返す）', 'withTax が呼ばれるまで0回', 'リクエストごとに1回'], a: 1,
        why: 'Node は解決済みのパスでモジュールをキャッシュします。どちらの require も同じ exports オブジェクトを受け取ります。' },
      { q: 'CI パイプラインで依存関係をインストールするには、どのコマンドを使うべきですか？', o: ['npm install', 'npm update', 'npm ci', 'npm audit fix'], a: 2,
        why: 'npm ci はロックファイルのとおりにインストールし、ずれていれば失敗するので、ビルドが再現可能になります。' }
    ],
    tryit: {
      task: '<b>モジュールを作る。</b><code>withTax(yen, rate = 0.1)</code> と <code>formatYen(n)</code>（例：“¥1,320”）をエクスポートする <code>prices.js</code> を作ってください。<code>server.js</code> で両方を require し、<code>formatYen(withTax(1200))</code> を出力します。',
      hint: '<code>module.exports = { withTax, formatYen }</code> を使います。<code>n.toLocaleString(\'ja-JP\')</code> でカンマが付きます。',
      solution: [
        '// prices.js',
        'function withTax(yen, rate = 0.1) {',
        '  return Math.round(yen * (1 + rate));',
        '}',
        'function formatYen(n) {',
        "  return '¥' + n.toLocaleString('ja-JP');",
        '}',
        'module.exports = { withTax, formatYen };',
        '',
        '// server.js',
        "const { withTax, formatYen } = require('./prices');",
        'console.log(formatYen(withTax(1200)));  // ¥1,320'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'first-server': {
    quiz: [
      { q: 'POST /notes に JSON ボディが届いたのに、req.body が undefined です。最も考えられる原因は？', o: ['ルートは app.get にすべき', 'express.json() がない、またはルートより後に登録されている', 'ポートが間違っている', 'POST では JSON ボディが使えない'], a: 1,
        why: 'req.body を埋めるのは JSON パーサーだけで、それもパーサーより後に追加されたルートに限られます。' },
      { q: '作成の成功に合うステータスコードはどれですか？', o: ['200 OK', '204 No Content', '201 Created', '302 Found'], a: 2,
        why: '201 は新しいリソースが作られたことをクライアントに伝えます。ボディには通常、新しい id 付きでそのリソースを返します。' },
      { q: 'res.json({ ok: true }) は何をしますか？', o: ['ヘッダーを設定するだけ', 'Content-Type を application/json にし、オブジェクトをシリアライズしてレスポンスを終える', 'オブジェクトをターミナルに出力する', 'リクエストボディを解析する'], a: 1,
        why: 'res.json は完全なレスポンスを送ります：ヘッダー、JSON テキスト、そして終了。その後は何も送らないでください。' },
      { q: 'クライアントが GET /nope を要求し、どのルートも一致しません。Express はデフォルトでどうしますか？', o: ['プロセスをクラッシュさせる', 'リクエストを放置する', '404 “Cannot GET /nope” を返す', '500 を返す'], a: 2,
        why: '一致しないリクエストは Express の最終ハンドラーに届き、404 が返ります。より使いやすい API にするには、ルートの後に独自の JSON 404 ハンドラーを追加しましょう。' }
    ],
    tryit: {
      task: '<b>作ってみよう。</b><code>process.env.PORT</code>（デフォルト 3000）で動く Express サーバーを作り、<code>GET /health</code> → <code>{ ok: true }</code> と、受け取った JSON ボディをステータス 201 で返す <code>POST /echo</code> を用意してください。両方を <code>curl</code> でテストします。',
      hint: '最初に <code>express.json()</code> を登録します。<code>res.status(201).json(req.body)</code> を使いましょう。curl では <code>-H "Content-Type: application/json" -d \'{"a":1}\'</code> を送ります。',
      solution: [
        "const express = require('express');",
        'const app = express();',
        'app.use(express.json());',
        '',
        "app.get('/health', (req, res) => res.json({ ok: true }));",
        "app.post('/echo', (req, res) => res.status(201).json(req.body));",
        '',
        'const port = Number(process.env.PORT ?? 3000);',
        'app.listen(port, () => console.log(`on :${port}`));',
        '// curl -X POST localhost:3000/echo -H "Content-Type: application/json" -d \'{"a":1}\''
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'routing': {
    quiz: [
      { q: 'GET /api/books/2 は books.get(\'/:id\') に一致します。req.params.id は何ですか？', o: ['数値の 2', '文字列の "2"', 'undefined', '{ id: 2 }'], a: 1,
        why: 'パスパラメーターは常に文字列です。数値の id と比較する前に Number() で変換しましょう。' },
      { q: 'ルートは /:id、/new の順に追加されています。GET /api/books/new はどうなりますか？', o: ['/new のハンドラーが実行される', 'id "new" で /:id のハンドラーが実行される', '405 を返す', '起動時に例外を投げる'], a: 1,
        why: 'Express はルートが追加された順で最初の一致を使います。固定パスをパターンより前に置きましょう。' },
      { q: 'GET /api/books?limit=2 は、このレッスンの3冊のうち何冊を返しますか？', o: ['3', '1', '0', '2'], a: 3,
        why: 'ハンドラーはクエリの値 "2" を数値に変換し、最初の2冊を切り出します。' },
      { q: '/api/books/:id には GET と DELETE のルートしかありません。PUT /api/books/3 はデフォルトで何を受け取りますか？', o: ['405 Method Not Allowed', '404 Not Found', '204 No Content', '500'], a: 1,
        why: 'Express は 405 を自動では返しません。メソッドとパスが一致しなければ、リクエストは 404 ハンドラーまで素通りします。' }
    ],
    tryit: {
      task: '<b>フィルターを追加する。</b>books ルーターを拡張し、<code>GET /api/books?year=2023</code> がその年の本だけを返し、id が整数でないときは <code>GET /api/books/:id</code> が <b>400</b> を返すようにしてください。',
      hint: '<code>req.query.year</code> があるときだけ絞り込み、Number() で変換します。<code>Number.isInteger(Number(id))</code> で id が使えるかどうかがわかります。',
      solution: [
        "books.get('/', (req, res) => {",
        '  let list = BOOKS;',
        '  if (req.query.year !== undefined) {',
        '    const year = Number(req.query.year);',
        '    list = list.filter(b => b.year === year);',
        '  }',
        '  res.json(list);',
        '});',
        '',
        "books.get('/:id', (req, res) => {",
        '  const id = Number(req.params.id);',
        "  if (!Number.isInteger(id)) return res.status(400).json({ error: 'id must be a whole number' });",
        '  const book = BOOKS.find(b => b.id === id);',
        "  if (!book) return res.status(404).json({ error: 'not found' });",
        '  res.json(book);',
        '});'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
