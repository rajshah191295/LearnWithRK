/* Node.js & Express APIs track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'prod-hardening': {
    quiz: [
      { q: 'ロードバランサーはアイドル接続を 60 秒保持し、Node の keepAliveTimeout は既定の 5 秒です。何が起こり得ますか？', o: ['何も起きない: 両者は無関係', 'Node がすでに閉じたソケットをロードバランサーが再利用し、ときどき 502 になる', 'すべてのリクエストが遅くなる', 'ロードバランサーが起動しなくなる'], a: 1,
        why: 'Node が先に閉じ、ロードバランサーがその切れたソケットに送信して 502 を報告します。Node の keep-alive タイムアウトをロードバランサーより長くしましょう。' },
      { q: 'この API は https://shop.komorebi.example からだけ Cookie 付きで使われます。合う CORS 設定はどれですか？', o: ['credentials 付きの origin: "*"', 'CORS ミドルウェアを一切使わない', 'origin: ["https://shop.komorebi.example"], credentials: true', 'リクエストが送ってきた Origin をそのまま返す'], a: 2,
        why: 'ショップのオリジンだけを許可します。"*" は credentials と組み合わせられず、任意のオリジンを返すとどのサイトでも通ってしまいます。' },
      { q: 'trust proxy がない場合、ロードバランサーの背後で req.ip には何が表示されますか？', o: ['ロードバランサーのアドレス', '訪問者のアドレス', '常に 127.0.0.1', 'undefined'], a: 0,
        why: 'TCP 接続はロードバランサーから来ます。trust proxy を設定すると、Express は X-Forwarded-For からクライアントのアドレスを読み取ります。' },
      { q: 'express.json({ limit: \'20kb\' }) を使う API に、クライアントが 50 MB の JSON ボディを POST しました。何が返りますか？', o: ['201', '400', '500', '413 Payload Too Large'], a: 3,
        why: 'パーサーは上限を超えるボディを解析する前に拒否し、413 を返します。' }
    ],
    tryit: {
      task: '<b>この構成をレビューしてください。</b>ある API は <code>app.use(cors())</code>、<code>app.use(express.json({ limit: \'50mb\' }))</code> を使い、helmet はなく、ロードバランサー 1 台の背後で <code>app.set(\'trust proxy\', true)</code> を設定し、アイドル 60 秒のロードバランサーの背後でサーバーのタイムアウトは既定値のままです。堅牢化した版を書き、変更ごとにコメントを 1 つ付けてください。',
      hint: '変更は 6 つ: CORS 許可リスト、小さいボディ上限、helmet、trust proxy 1、60 秒より長い keepAliveTimeout、そして requestTimeout。7 つ目として CI に npm audit を追加します。',
      solution: [
        "app.use(helmet());                                   // security headers",
        "app.use(cors({ origin: ['https://app.example.jp'] })); // only our front end",
        "app.use(express.json({ limit: '100kb' }));          // real payloads are small",
        "app.set('trust proxy', 1);                           // exactly one proxy hop",
        '',
        'const server = app.listen(port);',
        'server.keepAliveTimeout = 65_000;   // longer than the LB idle timeout (60 s)',
        'server.requestTimeout = 30_000;     // cut off slow or stuck clients',
        '// CI: npm ci && npm audit --omit=dev --audit-level=high'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'memory-leak': {
    quiz: [
      { q: 'トラフィックは横ばいなのに、メモリが 300 MB から毎日約 120 MB 増え、上限は 1,024 MB です。最も可能性の高い原因は？', o: ['ユーザー増加による通常の増加', 'リーク: 何かが永久に保持されている', 'ガベージコレクターが無効になっている', 'コンテナの上限が高すぎる'], a: 1,
        why: 'トラフィックが横ばいなのに着実に増えるのは、オブジェクトが到達可能なまま残っているからです。メモリを増やしてもクラッシュが遅れるだけです (ここでは約 7 日目)。' },
      { q: '2 つの時点の間でどのオブジェクトが増えたかを示すツールは？', o: ['npm audit', '2 つのヒープスナップショットの比較', 'process.uptime()', 'アクセスログ'], a: 1,
        why: '比較ビューでは、コンストラクターごとに追加数とサイズが表示されます。例: Map (priceCache) +9,240 エントリ。' },
      { q: 'priceCache はなぜ際限なく増えたのですか？', o: ['キーが URL 全体だったため、トラッキング用パラメーターでほぼすべてのリクエストが新しいキーになり、しかも何も削除されなかった', '価格データが大きすぎた', 'Map が頻繁にガベージコレクションされすぎた', 'キャッシュが Redis に保存されていた'], a: 0,
        why: '上限のないキーに削除なしが加われば、リークになります。キーは書籍 ID にし、キャッシュに上限を設けましょう。' },
      { q: '修正後のキャッシュを安全にしているものは？', o: ['より大きなコンテナ', '毎晩の再起動', 'すべてのキーをログに出す', '最大エントリ数と TTL'], a: 3,
        why: '最大 5,000 エントリ、10 分の TTL を持つ LRU キャッシュは、上限を超えて増えることがありません。' }
    ],
    tryit: {
      task: '<b>リークを見つけてください。</b>このミドルウェアは 1 回だけ追加されています: <code>app.use((req, res, next) => { process.on(\'warning\', w => log(req.id, w)); next(); })</code>。メモリが増える理由と、しばらくすると Node が何を出力するかを説明し、修正版を書いてください。',
      hint: 'リクエストのたびに長寿命のオブジェクトにリスナーが追加され、リスナーのクロージャが req を生かし続けます。1 つのエミッターで同じイベントのリスナーが 10 個を超えると、Node は警告を出します。',
      solution: [
        '// Leak: each request adds a new listener to the global process object.',
        '// The closure keeps req (and everything it references) reachable forever.',
        '// Node prints MaxListenersExceededWarning after 10 listeners.',
        '',
        '// Fix: register once, outside the request path,',
        '// and read the request id from AsyncLocalStorage if needed.',
        "process.on('warning', (w) => {",
        '  log(als.getStore()?.id ?? null, w);',
        '});'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'graceful-shutdown': {
    quiz: [
      { q: 'SIGTERM ハンドラーがない場合、Pod を停止すると処理中の 5 件のリクエストはどうなりますか？', o: ['通常どおり完了する', '別の Pod に移る', '切断され、クライアントにエラーが返る', '再起動までキューに入る'], a: 2,
        why: 'SIGTERM が処理されないと、Node はすぐに終了します。8 Pod × 5 リクエストで、デプロイのたびに約 40 件のリクエストが失敗していました。' },
      { q: '/ready が 503 を返すようにすると、何が起きますか？', o: ['Pod が再起動する', 'ロードバランサーがこの Pod に新しいリクエストを送らなくなる', 'データベースが閉じられる', '処理中のリクエストが速くなる'], a: 1,
        why: 'readiness はトラフィックを制御します。ドレイン中の Pod は生きていますが、新しい仕事を受けるべきではありません。' },
      { q: 'なぜ 25 秒の期限付きで終了するのですか？', o: ['Node の既定値だから', 'プラットフォームの 30 秒の猶予期間が終わって SIGKILL される前に、自分たちの手で終了するため', 'リクエストを速く処理するため', 'server.close() に必要だから'], a: 1,
        why: '止まったリクエストのせいで、SIGKILL まで Pod が残り続けるべきではありません。期限があれば、先にログを残してきれいに終了できます。' },
      { q: 'コンテナは CMD ["npm", "start"] で起動します。シャットダウン時に何が問題になり得ますか？', o: ['npm が SIGTERM を転送せず、Node のハンドラーが実行されないことがある', 'npm が NODE_ENV を無視する', '何も起きない', 'npm がアプリを再起動する'], a: 0,
        why: 'node をメインプロセスとして直接実行する (exec 形式の CMD) か、tini などの init プロセスを使います。' }
    ],
    tryit: {
      task: '<b>シャットダウン用モジュールを書いてください。</b><code>graceful(server, { onClose, timeoutMs })</code> をエクスポートし、SIGTERM または SIGINT を受けたら 1 回だけ次を行います: /ready ルートが読めるフラグを立て、<code>server.close()</code> を呼び、<code>onClose()</code> を await し、exit 0 で終了します。先に <code>timeoutMs</code> が経過したら exit 1 で終了します。',
      hint: '二重実行は boolean で防ぎます。server.close を Promise で包みます。期限用のタイマーには .unref() を使います。',
      solution: [
        'function graceful(server, { onClose = async () => {}, timeoutMs = 25_000 } = {}) {',
        '  const state = { shuttingDown: false };',
        '  const stop = async (signal) => {',
        '    if (state.shuttingDown) return;',
        '    state.shuttingDown = true;',
        '    console.log(`${signal}: draining`);',
        '    setTimeout(() => process.exit(1), timeoutMs).unref();',
        '    await new Promise((resolve) => server.close(resolve));',
        '    await onClose();',
        '    process.exit(0);',
        '  };',
        "  process.on('SIGTERM', stop);",
        "  process.on('SIGINT', stop);",
        '  return state;',
        '}',
        '',
        'const state = graceful(server, { onClose: () => db.end() });',
        "app.get('/ready', (req, res) => res.sendStatus(state.shuttingDown ? 503 : 200));"
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'deploying': {
    quiz: [
      { q: 'なぜイメージを 1 回だけビルドし、同じイメージをステージングから本番へ昇格させるのですか？', o: ['ディスク容量を節約できる', 'テストしたコードとまったく同じものが本番で動く', 'レジストリは 1 回しかビルドを許可しない', 'Docker の要件だから'], a: 1,
        why: 'ビルドし直すと、依存関係やコードが変わってしまうことがあります。コミットのタグを付けた 1 つのイメージを昇格させ、変えるのは環境だけにします。' },
      { q: 'コンテナを root 以外のユーザーで実行させる行はどれですか？', o: ['ENV NODE_ENV=production', 'EXPOSE 8080', 'USER node', 'WORKDIR /app'], a: 2,
        why: '公式の Node イメージには node というユーザーが含まれています。root 以外で実行すれば、アプリが侵害されたときの被害を抑えられます。' },
      { q: 'ローリングデプロイ中、新しい Pod のエラー率が 4% で、ゲートは 1% です。正しい対応は？', o: ['ロールアウトを最後まで行い、後で直す', '止めて、前のイメージタグにロールバックする', 'レプリカを増やす', '古い Pod を再起動する'], a: 1,
        why: 'ゲートは、悪いリリースを早めに止めるためにあります。前のイメージはまだレジストリにあるので、ロールバックは数分で済みます。' },
      { q: 'コンテナプラットフォームで、Node API は複数の CPU コアをどう使うべきですか？', o: ['レプリカを増やし、コンテナ 1 つにプロセス 1 つにする', '各コンテナ内で必ず cluster モジュールを使う', 'すべてのリクエストでワーカースレッドを使う', '取得できない'], a: 0,
        why: 'オーケストレーターがすでにコンテナのスケール、再起動、負荷分散を行っています。それぞれプロセス 1 つにすると、シグナル、制限、ヘルスチェックがシンプルになります。' }
    ],
    tryit: {
      task: '<b>.dockerignore とリリースのチェックリストを書いてください。</b>イメージに入れてはいけないものを挙げ、「本番へロールアウトしてよい」状態を確認する項目を 5 つ書いてください。',
      hint: '秘密情報、イメージ内でビルドし直すもの、ノート PC でしか役に立たないものを考えましょう。チェックリストは、テスト、イメージ、マイグレーション、ゲート、ロールバックです。',
      solution: [
        '# .dockerignore',
        'node_modules',
        '.env',
        '.env.*',
        '.git',
        'coverage',
        '*.log',
        '',
        '# Release checklist',
        '# 1. CI green: tests, lint, npm audit (no high)',
        '# 2. One image, tagged with the commit SHA, already passed staging',
        '# 3. DB migrations backward compatible (expand first, contract later)',
        '# 4. Gates: error rate < 1%, p95 latency within target during rollout',
        '# 5. Rollback: previous tag known, one command to redeploy it'
      ].join('\n'),
      lang: 'dockerfile'
    }
  }
});
