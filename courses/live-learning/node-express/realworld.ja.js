/* Node.js & Express APIs track — Real world (level 'pro'): hardening an API before launch, a memory-leak
 * incident, graceful shutdown during deploys, and deploying a Node API.
 * The client is Komorebi Books, an online bookshop; the team is Sakura Systems in Tokyo.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses NXL.scene from core.js: every step paints its full end state.
 * Numbers on stage come from the fixed data in each lesson; a check throws if they drift.
 * Every class and id starts with nx-d- (CSS: realworld.css + shared nx- pieces in core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var scene = NXL.scene, note = NXL.note, moral = NXL.moral;
  var S = [];
  var term = function (hd, lines) { return '<div class="hd">' + hd + '</div>' + lines.join('\n'); };
  var fill = function (pfx, n, tone) { var t = {}; for (var k = 0; k < n; k++) t[pfx + k] = tone; return t; };
  var merge = function () { var o = {}; [].forEach.call(arguments, function (a) { for (var k in a) o[k] = a[k]; }); return o; };

  /* ======================= 1. Production hardening ======================= */
  var PH_ISSUES = ['x-powered-by: Express', 'セキュリティヘッダーなし', 'CORS: * (全サイト)', 'ボディサイズ上限なし', 'req.ip = ロードバランサー', 'keep-alive 5 秒 < LB 60 秒', 'npm audit: high 2 件'];
  var PH_FIXES = ['ヘッダー削除', 'helmet()', '許可リスト: オリジン 1 件', '上限 20 kB → 413', "trust proxy 1", 'keepAliveTimeout 65 秒', '修正済み · high 0 件'];
  var PH_KA_OLD = 5000, PH_LB = 60000, PH_KA = 65000, PH_LIMIT_KB = 20;
  if (PH_ISSUES.length !== 7 || PH_FIXES.length !== 7 || !(PH_KA_OLD < PH_LB && PH_KA > PH_LB) || PH_LIMIT_KB * 1024 !== 20480) throw new Error('prod-hardening: data');
  var phRows = {};
  PH_ISSUES.forEach(function (s, k) { phRows['c' + k] = [20, 44 + k * 38, '✗ ' + s, { w: 330, h: 32, cls: 'nx-row', tone: 'red' }]; });
  /* rows 0..n-1 fixed (green, fix text) */
  var phDone = function (n) {
    var x = {}, t = {};
    for (var k = 0; k < n; k++) { x['c' + k] = '✓ ' + PH_FIXES[k]; t['c' + k] = 'green'; }
    return { x: x, t: t };
  };
  var phStep = function (n, o) {
    var d = phDone(n);
    return { l: o.l, s: o.s, on: 'hd c0 c1 c2 c3 c4 c5 c6 ' + (o.on || 'probe note'), g: 'c' + (n - 1), t: merge(d.t, o.t || {}), x: merge(d.x, o.x || {}), wait: o.wait };
  };
  var ph = scene('nx-d-ph-', merge({
    hd: [20, 12, 'Komorebi Books API · 公開前レビュー', { cls: 'label' }]
  }, phRows, {
    probe: [370, 12, '', { w: 410, h: 170, cls: 'nx-term' }],
    note: note(370, 198, 410),
    moral: moral('公開前にチェックリストで堅牢化: ヘッダー、CORS、上限、プロキシ、タイムアウト、依存関係')
  }), {}, [
    { l: [3], s: 'Sakura Systems は来週 Komorebi Books API を公開します。公開前レビューで <b>' + PH_ISSUES.length + ' 件の問題</b>が見つかりました。どれもバグではなく、すべて既定値のままの設定です。',
      on: 'hd c0 c1 c2 c3 c4 c5 c6 probe note', x: { probe: term('curl -i https://api.komorebi.example/books', ['HTTP/1.1 200 OK', '<em>X-Powered-By: Express</em>', '<em>Access-Control-Allow-Origin: *</em>', 'Content-Type: application/json']), note: 'Express の既定値は「すぐ始められること」を優先しており、インターネットでの運用向けではありません。本番では明示的な設定が必要です。' } },
    phStep(1, { l: [4], s: '<b>X-Powered-By: Express</b> は、どの攻撃を試せばよいかを攻撃者に教えてしまいます。削除しましょう。',
      x: { probe: term('レスポンスヘッダー', ['HTTP/1.1 200 OK', '<i>(X-Powered-By なし)</i>']), note: '小さな対策ですが、コストはかかりません。helmet() でも削除されます。' } }),
    phStep(2, { l: [0, 6], s: '<b>helmet()</b> は、安全な既定値の<b>セキュリティヘッダー</b>をまとめて追加します。',
      x: { probe: term('レスポンスヘッダー', ['<b>Strict-Transport-Security</b>: max-age=…', '<b>Content-Security-Policy</b>: default-src \'self\'…', '<b>X-Content-Type-Options</b>: nosniff', '<b>X-Frame-Options</b>: SAMEORIGIN', '<b>Referrer-Policy</b>: no-referrer']), note: 'ブラウザに対して、HTTPS のみを使うこと、コンテンツタイプを推測しないこと、サイトをフレームに埋め込まないことを指示します。' } }),
    phStep(3, { l: [1, 7, 8, 9, 10], s: '<b>CORS: *</b> では、どの Web サイトのスクリプトでも訪問者のブラウザから API を呼び出せてしまいます。ショップ自身のオリジンだけを許可しましょう。',
      x: { probe: term('Origin: https://evil.example', ['<em>(Access-Control-Allow-Origin なし)</em>', '<i>ブラウザがスクリプトによる応答の読み取りをブロック</i>', '', 'Origin: https://shop.komorebi.example', '<b>Access-Control-Allow-Origin: https://shop…</b>']), note: '認証情報 (Cookie) を使う場合、仕様上そもそも <code>*</code> は使えません。CORS はブラウザのルールであり、認証ではありません。' } }),
    phStep(4, { l: [11], s: '<b>ボディ上限</b>を設けると、1 つのクライアントが 50 MB の JSON ボディを送りつけてサーバーに解析させることを防げます。上限を超えると <b>413</b> を返します。',
      x: { probe: term('POST /orders · 50 MB のボディ', ['<em>413 Payload Too Large</em>', '<i>パース前に拒否</i>']), note: 'express.json() の既定値は 100 kB です。実際のペイロードに必要な最小サイズを、必要ならルートごとに設定しましょう。' } }),
    phStep(5, { l: [5], s: 'ロードバランサーの背後では、すべてのリクエストがロードバランサーの IP から来たように見えます。<b>trust proxy</b> を設定すると、X-Forwarded-For から実際のクライアント IP を読み取ります。',
      x: { probe: term('req.ip', ['変更前: <em>10.0.0.12</em>  (ロードバランサー)', '変更後: <b>203.0.113.40</b> (訪問者)']), note: 'レート制限やログは req.ip に依存します。実際にあるプロキシの段数だけを信頼しないと、クライアントがヘッダーを偽装できてしまいます。' } }),
    phStep(6, { l: [13, 14, 15], s: 'Node はアイドル状態の keep-alive ソケットを <b>' + PH_KA_OLD / 1000 + ' 秒</b>で閉じますが、ロードバランサーは <b>' + PH_LB / 1000 + ' 秒</b>まで再利用します。そのため閉じたソケットに送信してしまうことがあり、ランダムに <b>502</b> が発生します。Node 側をもっと長く待たせましょう。',
      x: { probe: term('タイムアウト', ['keepAliveTimeout  ' + PH_KA_OLD / 1000 + ' s → <b>' + PH_KA / 1000 + ' s</b>  (&gt; LB ' + PH_LB / 1000 + ' s)', 'requestTimeout  300 s → <b>30 s</b>', '<i>遅い・止まったクライアントを切断</i>']), note: 'keep-alive 接続では、サーバー側がクライアント側より長く接続を保つ必要があります。そうすれば、先に閉じるのは常にロードバランサーになります。' } }),
    phStep(7, { l: [16], s: '最後に<b>依存関係</b>です。npm audit で重大度 high の勧告が 2 件見つかりました。修正し、新たな勧告があれば CI が失敗するようにします。',
      x: { probe: term('$ npm audit --omit=dev --audit-level=high', ['<b>found 0 vulnerabilities</b>']), note: '出荷するコードの大半は他人が書いたものです。ロックファイル、自動更新の PR、audit のステップで常に修正済みの状態を保ちます。' } }),
    phStep(7, { l: [3, 6, 7, 11, 13], s: '地味で小さな設定が 7 つ。合わせれば、公開日までによくある穴をふさげます。',
      on: 'moral' })
  ]);
  S.push({
    level: 'pro', id: 'prod-hardening', title: 'API を公開前に堅牢化する', pillar: 'セキュリティ', file: 'app.js',
    tag: 'Express の既定値は始めやすさ重視です。公開前に<b>セキュリティヘッダー</b>、<b>CORS 許可リスト</b>、<b>ボディ上限</b>、<b>trust proxy</b>、<b>タイムアウト</b>を設定し、<b>依存関係</b>を最新の修正済み状態に保ちましょう。',
    code: [
      "const helmet = require('helmet');",
      "const cors = require('cors');",
      '',
      'const app = express();',
      "app.disable('x-powered-by');                 // do not advertise the stack",
      "app.set('trust proxy', 1);                   // one load balancer in front",
      'app.use(helmet());                           // security headers',
      'app.use(cors({',
      "  origin: ['https://shop.komorebi.example'], // allow-list, not '*'",
      '  credentials: true,',
      '}));',
      "app.use(express.json({ limit: '20kb' }));    // bigger bodies → 413",
      '',
      'const server = app.listen(config.port);',
      'server.requestTimeout = 30_000;              // whole request within 30 s',
      'server.keepAliveTimeout = 65_000;            // longer than the LB idle timeout (60 s)',
      '// CI: npm ci && npm audit --omit=dev --audit-level=high'
    ].join('\n'),
    html: ph.html,
    steps: ph.steps
  });

  /* ======================= 2. A memory-leak incident ======================= */
  var ML_BASE = 300, ML_DAY = 120, ML_LIMIT = 1024, ML_FIXED = 340;   /* MB */
  var ML_DAYS = []; for (var d = 0; d <= 7; d++) ML_DAYS.push(ML_BASE + ML_DAY * d);
  var ML_OOM = ML_DAYS.filter(function (m) { return m < ML_LIMIT; }).length;        /* first day over the limit */
  var ML_REQ = 10000, ML_NEW = 9240;                                   /* requests per hour, new Map keys per hour */
  if (ML_OOM !== 7 || ML_DAYS[6] !== 1020 || ML_DAYS[7] <= ML_LIMIT || (ML_NEW / ML_REQ).toFixed(3) !== '0.924') throw new Error('memory-leak: data');
  var ML_X = function (k) { return 30 + k * 62; };
  var mlCols = {};
  ML_DAYS.forEach(function (m, k) {
    var h = Math.round(150 * Math.min(m, ML_LIMIT) / ML_LIMIT);
    mlCols['d' + k] = [ML_X(k), 190 - h, '<small>' + Math.min(m, ML_LIMIT) + '</small>', { w: 48, h: h, cls: 'nx-d-col', tone: m >= ML_LIMIT ? 'red' : 'amber' }];
  });
  var mlAll = Object.keys(mlCols).join(' ');
  var ML_FH = Math.round(150 * ML_FIXED / ML_LIMIT);
  ML_DAYS.forEach(function (m, k) { mlCols['a' + k] = [ML_X(k), 190 - ML_FH, '<small>' + ML_FIXED + '</small>', { w: 48, h: ML_FH, cls: 'nx-d-col', tone: 'green' }]; });
  var mlAfter = ML_DAYS.map(function (m, k) { return 'a' + k; }).join(' ');
  var ML_SNAP = term('ヒープスナップショット B と A の比較 · 1 時間差', ['constructor        Δ count     Δ size', '<em>Map (priceCache)   +' + ML_NEW.toLocaleString('en-US') + '    +41 MB</em>', 'string             +' + ML_NEW.toLocaleString('en-US') + '    +2 MB', '<i>Array              +12         +0.1 MB</i>']);
  var ML_KEYS = term('priceCache のキー', ['/books/42/price?utm_source=mail&amp;r=8f1c', '/books/42/price?utm_source=mail&amp;r=a07d', '/books/42/price?utm_source=ad&amp;r=33b9', '/books/42/price?r=c51e', '<u>… ' + ML_NEW.toLocaleString('en-US') + ' 個の新しいキー / 時間</u>']);
  var ml = scene('nx-d-ml-', merge({
    lim: [20, 38, 'コンテナ上限 ' + ML_LIMIT + ' MB', { w: 520, h: 4, cls: 'nx-d-limit' }],
    ax: [30, 196, '0 → 7 日目 · メモリ (MB)', { cls: 'label' }]
  }, mlCols, {
    oom: [430, 12, 'OOMKilled · 再起動', { cls: 'nx-tag red' }],
    side: [560, 50, '', { w: 220, h: 140, cls: 'nx-term' }],
    big: [20, 14, ML_SNAP, { w: 520, h: 120, cls: 'nx-term' }],
    keys: [20, 144, ML_KEYS, { w: 520, h: 110, cls: 'nx-term' }],
    note: note(20, 266, 760),
    moral: moral('メモリが増える一方なら、何かが永久に保持されている: 見つけて、上限を設け、増加の傾きでアラートを')
  }), {}, [
    { l: [1, 2, 3, 4, 5], s: 'Komorebi の API は毎週再起動しています。メモリは毎日約 <b>' + ML_DAY + ' MB</b> ずつ増え、<b>' + ML_OOM + '</b> 日目に ' + ML_LIMIT + ' MB の上限に達して<b>強制終了</b>されます。',
      on: 'lim ax oom side note ' + mlAll, x: { side: term('症状', ['再起動: 毎週', '終了理由: <em>OOMKilled</em>', 'ユーザー: <em>502</em> が多発', 'トラフィック: 一定']), note: 'トラフィックは横ばいなのに、メモリは毎日増えています。これは負荷ではなく<b>リーク</b>の特徴です。' }, t: { note: 'red' } },
    { l: [9], s: '「2 GB 割り当てればいい」では、クラッシュが 14 日目に延びるだけです。まずは計測: <b>process.memoryUsage()</b> を毎分記録します。',
      on: 'lim ax side note ' + mlAll, x: { side: term('memoryUsage() · MB', ['rss        <em>↑ 120/日</em>', 'heapUsed   <em>↑ 115/日</em>', 'external   flat', 'arrayBuffers 横ばい']), note: '<b>heapUsed</b> が rss と一緒に増えているので、JavaScript のオブジェクトが保持され続けています。リークはネイティブメモリではなく、自分たちのコードにあります。' }, t: { note: 'amber' } },
    { l: [10], s: '1 時間あけて <b>ヒープスナップショット</b>を 2 つ取り、比較します。増えていたのは <b>Map (priceCache)</b> だけで、増加数は ' + ML_NEW.toLocaleString('en-US') + ' エントリでした。',
      on: 'big note', g: 'big', x: { note: '<code>--heapsnapshot-signal=SIGUSR2</code> を使うと、稼働中のプロセスのスナップショットを取れます。2 つを Chrome DevTools の「Comparison」ビューで開きましょう。スナップショット取得中はプロセスが止まるので、1 つのインスタンスだけで取ります。' }, t: { note: 'purple' } },
    { l: [1, 3, 4], s: 'キャッシュのキーはクエリ文字列を含む<b>URL 全体</b>です。トラッキング用パラメーターのせいで、ほぼすべてのリクエストが<b>新しいキー</b>になります。',
      on: 'big keys note', g: 'keys', x: { note: ML_NEW.toLocaleString('en-US') + ' 個の新しいキー / ' + ML_REQ.toLocaleString('en-US') + ' 件のリクエスト/時間: ' + (100 * ML_NEW / ML_REQ).toFixed(1) + '% がユニークです。削除は一切されません。' }, t: { note: 'red' } },
    { l: [1], s: 'JavaScript のリークとは、まだ<b>到達可能</b>なメモリのことです。モジュールレベルの Map がすべてのエントリを保持しているので、ガベージコレクターはどれも解放できません。',
      on: 'keys note', x: { note: 'ほかの典型的なリーク: リクエストごとに追加されるイベントリスナー、クリアされないタイマー、切り詰められない「最近の項目」用の配列、グローバルに保存されたクロージャ。' }, t: { note: 'amber' } },
    { l: [13, 14, 15, 16, 17, 18, 19, 20], s: '原因を両方とも直します。キーは<b>書籍 ID</b> だけにし、最大 5,000 エントリ、10 分の <b>TTL</b> を持つ <b>LRU キャッシュ</b>を使います。',
      on: 'keys note', x: { keys: term('prices (LRU)', ['key "42"  → ¥1,980  <i>ttl 10 分</i>', 'key "57"  → ¥2,640', '<b>最大 5,000 エントリ</b>: 古いものから削除']), note: 'サイズ上限も有効期限もないキャッシュは、トラフィックを待っているリークです。' }, t: { note: 'green' } },
    { l: [14], s: '修正後、メモリは起動時に上がったあと <b>約 ' + ML_FIXED + ' MB で横ばい</b>になります。毎週の再起動はなくなりました。',
      on: 'lim ax side note ' + mlAfter, t: { note: 'green' }, x: merge({}, { side: term('デプロイ後', ['rss: <b>横ばい ~' + ML_FIXED + ' MB</b>', '再起動: なし', '502 多発: なし']), note: '数日は様子を見ましょう。より遅い 2 つ目のリークが 1 つ目の陰に隠れていることがあります。' }) },
    { l: [9], s: '非難しない<b>ポストモーテム</b>: 上限だけでなくメモリの<b>増加の傾き</b>でアラートを出す、リリース前に長時間の<b>ソークテスト</b>を行う、新しいキャッシュには必ず上限があるかレビューする。',
      on: 'side note', x: { side: term('対策', ['1 アラート: rss +50 MB/日', '2 ソークテスト: 24 時間', '3 レビュー: キャッシュに上限', '4 手順書: ヒープスナップショット']), note: '各アクションには担当者と期日があります。目標は、次のリークを本番ではなくステージングで見つけることです。' }, t: { note: 'purple' } },
    { l: [3, 14], s: '横ばいの線は健全、右肩上がりの線はリーク。',
      on: 'lim ax side moral ' + mlAfter, x: merge({}, { side: term('デプロイ後', ['rss: <b>横ばい ~' + ML_FIXED + ' MB</b>', '再起動: なし', '502 多発: なし']) }), wait: 4000 }
  ]);
  S.push({
    level: 'pro', id: 'memory-leak', title: 'インシデント: メモリリーク', pillar: 'インシデント', file: 'prices.js',
    tag: 'トラフィックが横ばいなのに増え続けるメモリは<b>リーク</b>です。ヒープを計測し、<b>スナップショット</b>を比較して、永久に保持されているものを見つけ、<b>上限</b>を設けて増加の傾きでアラートを出しましょう。',
    code: [
      '// before: a "cache" that never forgets',
      'const priceCache = new Map();',
      "app.get('/books/:id/price', async (req, res) => {",
      '  const key = req.originalUrl;              // includes ?utm=… → endless keys',
      '  if (!priceCache.has(key)) priceCache.set(key, await pricing.get(req.params.id));',
      '  res.json(priceCache.get(key));',
      '});',
      '',
      '// investigate',
      'setInterval(() => log.info(process.memoryUsage()), 60_000).unref();',
      '// node --heapsnapshot-signal=SIGUSR2 server.js   then: kill -USR2 <pid>',
      '',
      '// after: bounded, keyed by what matters',
      "const { LRUCache } = require('lru-cache');",
      'const prices = new LRUCache({ max: 5000, ttl: 10 * 60_000 });',
      "app.get('/books/:id/price', async (req, res) => {",
      '  const key = req.params.id;',
      '  let p = prices.get(key);',
      '  if (p === undefined) { p = await pricing.get(key); prices.set(key, p); }',
      '  res.json(p);',
      '});'
    ].join('\n'),
    html: ml.html,
    steps: ml.steps
  });

  /* ======================= 3. Graceful shutdown ======================= */
  var GS_LEFT = [120, 400, 900, 1800, 60];         /* ms each in-flight request still needs at SIGTERM */
  var GS_PODS = 8, GS_DEADLINE = 25000, GS_GRACE = 30000, GS_DB = 50;
  var GS_END = Math.max.apply(null, GS_LEFT);
  if (GS_PODS * GS_LEFT.length !== 40 || GS_END !== 1800 || GS_END + GS_DB !== 1850 || !(GS_END < GS_DEADLINE && GS_DEADLINE < GS_GRACE)) throw new Error('graceful-shutdown: data');
  var GS_PX = 0.3;                                  /* px per ms: 2,000 ms = 600 px */
  var gsRows = {};
  GS_LEFT.forEach(function (ms, k) {
    gsRows['r' + k] = [140, 60 + k * 34, '<span class="nx-a-seg" style="left:0;width:' + Math.round(ms * GS_PX) + 'px"></span>', { w: 620, h: 28, cls: 'nx-d-lane', tone: 'blue' }];
    gsRows['n' + k] = [20, 64 + k * 34, 'リクエスト ' + (k + 1) + ' · ' + ms + ' ms', { cls: 'label' }];
  });
  var gsAll = Object.keys(gsRows).join(' ');
  var gsTone = function (tn) { return fill('r', GS_LEFT.length, tn); };
  var gsDone = function (upTo) { var t = {}; GS_LEFT.forEach(function (ms, k) { t['r' + k] = ms <= upTo ? 'green' : 'blue'; }); return t; };
  var gs = scene('nx-d-gs-', merge({
    sig: [136, 34, '0 ms で SIGTERM', { cls: 'nx-tag red' }],
    sl: [138, 56, '', { w: 3, h: 170, cls: 'nx-d-vline' }],
    end: [140 + Math.round(GS_END * GS_PX) - 2, 56, '', { w: 3, h: 170, cls: 'nx-d-vline green' }],
    endl: [140 + Math.round(GS_END * GS_PX) - 60, 230, 'exit 0: ' + (GS_END + GS_DB) + ' ms', { cls: 'nx-tag green' }],
    hd: [20, 12, '1 つの Pod · プラットフォームが「停止」と言った時点の処理中リクエスト', { cls: 'label' }]
  }, gsRows, {
    st: [20, 262, '', { w: 360, h: 120, cls: 'nx-term' }],
    note: note(400, 262, 380),
    moral: moral('SIGTERM を受けたら: 新しい仕事を止め、手元の仕事を終え、きれいに閉じ、期限を守る')
  }), {}, [
    { l: [6], s: 'Komorebi ではデプロイのたびに約 <b>' + GS_PODS * GS_LEFT.length + ' 件のリクエストが失敗</b>しています。ローリングデプロイ中、プラットフォームは古い Pod それぞれに <b>SIGTERM</b> を送ります。',
      on: 'hd sig sl st note ' + gsAll, x: { st: term('デプロイごと', [GS_PODS + ' Pod × ' + GS_LEFT.length + ' 件処理中', '= <em>' + GS_PODS * GS_LEFT.length + ' 件のリクエストが失敗</em>']), note: 'SIGTERM ハンドラーがないと、Node はすぐに終了します。処理中のリクエストはすべて切断され、クライアントには接続リセットや 502 が返ります。' }, t: { note: 'red' } },
    { l: [6], s: 'ハンドラーがないと、プロセスは 0 ms で終了します。この Pod のリクエスト <b>' + GS_LEFT.length + '</b> 件がすべて失敗します。',
      on: 'hd sig sl st note ' + gsAll, t: merge(gsTone('red'), { note: 'red' }), x: { st: term('この Pod', ['処理中: ' + GS_LEFT.length, '完了:  0', '<em>失敗:    ' + GS_LEFT.length + '</em>']), note: 'その中には決済もありました。ユーザーには注文が通ったかどうかわかりません。' } },
    { l: [3, 4, 7], s: '手順 1: Pod を<b>準備未完了 (not ready)</b> にします。readiness プローブが <b>503</b> を返すので、ロードバランサーはこの Pod に新しいリクエストを送らなくなります。',
      on: 'hd sig sl st note ' + gsAll, t: { note: 'purple' }, x: { st: term('GET /ready', ['<em>503</em>  シャットダウン中', '<i>新しいリクエスト → 他の Pod</i>']), note: 'ロードバランサーから Pod が外れるまで少し時間がかかるため、閉じる前に数秒待つ (preStop での sleep) チームも多くあります。' } },
    { l: [8], s: '手順 2: <b>server.close()</b> で新しい接続の受け付けを止めますが、すでに実行中のリクエストはそのまま続きます。',
      on: 'hd sig sl st note ' + gsAll, t: merge(gsDone(GS_LEFT[0]), { note: 'blue' }), x: { st: term('server.close()', ['待ち受け: なし', '処理中: ' + (GS_LEFT.length - 1), '完了:  1']), note: 'close() のコールバックは、最後の接続が終わったときにだけ実行されます。' } },
    { l: [8], s: 'リクエストは 60、120、400、900 ms の時点で順に完了します。最も遅いものは <b>' + GS_END + ' ms</b> かかります。',
      on: 'hd sig sl st note ' + gsAll, t: merge(gsDone(900), { note: 'blue' }), x: { st: term('ドレイン中', ['処理中: 1', '完了:  ' + (GS_LEFT.length - 1)]), note: '新しいリクエストは来ず、実行中のものも切られません。これが「ドレイン」です。' } },
    { l: [12], s: '手順 3: アイドル状態の <b>keep-alive</b> ソケットがあると close() が待ち続けるので、それらを閉じます。Node 19 以降では server.close() が自動で行います。',
      on: 'hd sig sl st note ' + gsAll, t: merge(gsDone(900), { note: 'amber' }), x: { st: term('接続', ['使用中: 1', 'アイドル keep-alive: <b>クローズ済み</b>']), note: '古い Node では、<code>server.closeIdleConnections()</code> (Node 18.2 以降) を自分で呼び出します。' } },
    { l: [9, 10], s: 'SIGTERM から ' + GS_END + ' ms で最後のリクエストが終わります。手順 4: <b>データベースプール</b>を閉じてログを書き出し、<b>exit 0</b> で終了します。終了時刻は ' + (GS_END + GS_DB) + ' ms で応答できます。',
      on: 'hd sig sl end endl st note ' + gsAll, t: merge(gsDone(GS_END), { note: 'green' }), x: { st: term('この Pod', ['処理中: ' + GS_LEFT.length, '<b>完了:  ' + GS_LEFT.length + '</b>', '失敗:    0']), note: 'プールを閉じると、データベースはタイムアウトを待たずにセッションをきれいに終了できます。' } },
    { l: [13], s: '手順 5: <b>期限</b>を設けます。リクエストが止まったままでも、 ' + GS_DEADLINE / 1000 + ' 秒で必ず終了します。プラットフォームの <b>' + GS_GRACE / 1000 + ' 秒</b>の猶予期間が終わって SIGKILL される前に終了するためです。',
      on: 'hd sig sl end endl st note ' + gsAll, t: merge(gsDone(GS_END), { note: 'amber' }), x: { st: term('タイムライン', ['0 秒    SIGTERM', GS_END / 1000 + ' 秒  ドレイン完了、exit 0', GS_DEADLINE / 1000 + ' 秒   強制 exit 1 (止まった場合)', GS_GRACE / 1000 + ' 秒   プラットフォームが SIGKILL']), note: '30 秒は Kubernetes の既定値です。<code>.unref()</code> を付けると、期限用のタイマーがプロセスを生かし続けることはありません。' } },
    { l: [6, 7, 8, 9, 10], s: '結果: デプロイあたりの<b>失敗リクエストは 0 件</b>。もう 1 つの落とし穴: Node を直接起動 (<b>CMD ["node", …]</b>) して、シグナルが確実に届くようにします。',
      on: 'hd sig sl end endl st note ' + gsAll, t: merge(gsDone(GS_END), { note: 'green' }), x: { st: term('デプロイごと', ['変更前: <em>' + GS_PODS * GS_LEFT.length + ' 件失敗</em>', '変更後: <b>失敗 0 件</b>']), note: '<code>npm start</code> やシェルスクリプトのようなラッパーは SIGTERM を握りつぶすことがあります。node をメインプロセスとして実行するか、<code>docker run --init</code> などの init を使いましょう。' } },
    { l: [6, 8, 13], s: '準備未完了にして、閉じて、ドレインして、後片付けして、終了。期限付きで。',
      on: 'hd sig sl end endl moral ' + gsAll, t: gsDone(GS_END), wait: 4000 }
  ]);
  S.push({
    level: 'pro', id: 'graceful-shutdown', title: 'グレースフルシャットダウン', pillar: '信頼性', file: 'shutdown.js',
    tag: 'プラットフォームが <b>SIGTERM</b> を送ってきたら、新しい仕事の受け付けを止め、<b>処理中</b>のリクエストを最後まで終わらせ、接続とプールを閉じて、<b>強制終了の期限</b>より前に終了します。',
    code: [
      'const server = app.listen(config.port);',
      'let shuttingDown = false;',
      '',
      "app.get('/ready', (req, res) =>               // readiness probe",
      '  res.status(shuttingDown ? 503 : 200).end());',
      '',
      "process.on('SIGTERM', () => {",
      '  shuttingDown = true;                        // 1. fail readiness: no new traffic',
      '  server.close(async () => {                  // 2. stop accepting, wait for in-flight',
      '    await db.end();                           // 4. close pools, flush logs',
      '    process.exit(0);',
      '  });',
      '  server.closeIdleConnections();              // 3. idle keep-alive (automatic in Node 19+)',
      '  setTimeout(() => process.exit(1), 25_000).unref();  // 5. deadline < 30 s grace',
      '});'
    ].join('\n'),
    html: gs.html,
    steps: gs.steps
  });

  /* ======================= 4. Deploying a Node API ======================= */
  var DP_PODS = 4, DP_FULL = 1100, DP_SLIM = 240, DP_ERR = 4, DP_MAX_ERR = 1;     /* example sizes in MB, error % */
  var DP_OLD = '7f3e9c1', DP_NEW = 'a1b2c3d';
  if (DP_PODS !== 4 || Math.round(100 * (1 - DP_SLIM / DP_FULL)) !== 78 || !(DP_ERR > DP_MAX_ERR) || DP_OLD === DP_NEW) throw new Error('deploying: data');
  var dpFlow = ['コミット', 'CI · テスト', 'イメージ作成', 'ステージング', '本番'];
  var dpItems = {};
  dpFlow.forEach(function (s, k) { dpItems['f' + k] = [20 + k * 154, 14, s, { w: 140, h: 44, cls: 'nx-box', tone: 'gray' }]; });
  for (var p = 0; p < DP_PODS; p++) dpItems['p' + p] = [20 + p * 130, 236, 'Pod ' + (p + 1) + '<small>' + DP_OLD + '</small>', { w: 118, h: 56, cls: 'nx-box', tone: 'blue' }];
  var dpPods = function (nNew, tone) {
    var x = {}, t = {};
    for (var k = 0; k < DP_PODS; k++) {
      var isNew = k < nNew;
      x['p' + k] = 'Pod ' + (k + 1) + '<small>' + (isNew ? DP_NEW : DP_OLD) + '</small>';
      t['p' + k] = isNew ? (tone || 'green') : 'blue';
    }
    return { x: x, t: t };
  };
  var dpAll = 'f0 f1 f2 f3 f4';
  var dpPodIds = 'p0 p1 p2 p3';
  var dpStep = function (o, nNew, tone) {
    var d = dpPods(nNew, tone);
    return { l: o.l, s: o.s, on: o.on, g: o.g, t: merge(d.t, o.t || {}), x: merge(d.x, o.x || {}), wait: o.wait, p: o.p };
  };
  var dp = scene('nx-d-dp-', merge(dpItems, {
    img: [20, 80, '', { w: 450, h: 130, cls: 'nx-term' }],
    note: note(490, 80, 290),
    pl: [560, 236, '', { w: 220, h: 56, cls: 'nx-box', tone: 'gray' }],
    moral: moral('小さなイメージを 1 回だけビルドし、環境で設定し、段階的にロールアウトし、直前のイメージをすぐ使えるようにしておく')
  }), {}, [
    dpStep({ l: [0], s: 'Sakura Systems のリリースでは、1 つのコミットが <b>CI</b>、<b>イメージのビルド</b>、<b>ステージング</b>、<b>本番</b>を順に通ります。',
      on: dpAll + ' note ' + dpPodIds, t: { f0: 'blue', f1: 'blue', f2: 'blue', f3: 'blue', f4: 'blue' }, p: [['f0', 'f4', DP_NEW]], x: { note: 'どのステップも自動で、どのステップでもリリースを止められます。' } }, 0),
    dpStep({ l: [0, 1, 2, 3, 4], s: '<b>ビルドは 1 回だけ。</b>イメージにはコミット (<b>' + DP_NEW + '</b>) のタグを付けます。ステージングと本番は<b>同じイメージ</b>を実行し、違うのは環境だけです。',
      on: dpAll + ' img note ' + dpPodIds, g: 'f2', t: { f2: 'green' }, x: { img: term('イメージ', ['registry/komorebi-api:<b>' + DP_NEW + '</b>', '<i>package-lock.json から npm ci --omit=dev</i>', '<i>設定: プラットフォームの環境変数</i>']), note: '本番用にビルドし直すと、誰もテストしていないコードを出荷することになります。' } }, 0),
    dpStep({ l: [6, 7, 8, 9, 10, 11, 12], s: 'イメージは<b>小さく安全に</b>: slim なベースイメージを使い、開発用の依存関係は入れず、root ではなく <b>USER node</b> で実行します。',
      on: dpAll + ' img note ' + dpPodIds, g: 'f2', t: { f2: 'green', note: 'green' }, x: { img: term('イメージサイズ · 例', ['node:24 + 全依存関係   <em>' + DP_FULL.toLocaleString('en-US') + ' MB</em>', 'node:24-slim、本番依存のみ <b>' + DP_SLIM + ' MB</b>  (−' + Math.round(100 * (1 - DP_SLIM / DP_FULL)) + '%)', '.dockerignore: node_modules .env .git']), note: 'イメージが小さいほど pull が速く、既知の脆弱性を持つパッケージも少なくなります。.env は決してイメージにコピーしないでください。' } }, 0),
    dpStep({ l: [15], s: '<b>node</b> を直接起動します。そうすれば SIGTERM がラッパープロセスではなく、グレースフルシャットダウンのコードに届きます。',
      on: dpAll + ' img note ' + dpPodIds, t: { note: 'amber' }, x: { img: term('CMD', ['<b>["node", "src/server.js"]</b>  シグナルが Node に届く', '<em>npm start</em> / sh -c …       シグナルを握りつぶすことがある']), note: 'イメージ内で NODE_ENV=production を設定しているので、ライブラリは本番向けの動作になります。' } }, 0),
    dpStep({ l: [15], s: '<b>コンテナ 1 つにプロセス 1 つ</b>とし、レプリカを増やしてスケールします。プラットフォームがクラッシュした Pod を再起動し、トラフィックを分散します。',
      on: dpAll + ' note pl ' + dpPodIds, g: 'p0 p1 p2 p3', t: { note: 'purple' }, x: { pl: 'ロードバランサー<small>' + DP_PODS + ' レプリカ · ヘルスプローブ</small>', note: '昔の cluster モジュールは、これを 1 台のマシンの中で行っていました。コンテナとオーケストレーターなら、複数のマシンにまたがってより上手に行えます。' } }, 0),
    dpStep({ l: [14], s: '<b>ローリングデプロイ</b>: Pod を 1 つずつ ' + DP_NEW + 'に入れ替えます。各 Pod は <b>readiness</b> プローブに合格して初めてトラフィックを受け取ります。',
      on: dpAll + ' note pl ' + dpPodIds, g: 'p0 p1', t: { f4: 'amber', note: 'blue' }, x: { pl: 'ロードバランサー<small>2 / ' + DP_PODS + ' 台: ' + DP_NEW + '</small>', note: '新しい Pod が準備できるにつれて古い Pod がグレースフルに停止するので、処理能力が落ちることはありません。' } }, 2),
    dpStep({ l: [14], s: 'ロールアウト中は数値を監視します。新しい Pod は <b>' + DP_ERR + '% のエラー</b>を出しており、ゲートの ' + DP_MAX_ERR + '% を超えています。<b>停止</b>します。',
      on: dpAll + ' note pl ' + dpPodIds, g: 'p0 p1', t: { f4: 'red', note: 'red' }, x: { pl: 'エラー率<small>' + DP_NEW + ': ' + DP_ERR + '% · ' + DP_OLD + ': 0.2%</small>', note: 'エラー率とレイテンシーの自動ゲートが、テストで見逃した問題を捕まえます。' } }, 2, 'red'),
    dpStep({ l: [0, 1], s: '<b>ロールバック</b>: レジストリに残っている前のイメージ ' + DP_OLD + 'を再デプロイします。数時間ではなく数分で済みます。',
      on: dpAll + ' note pl ' + dpPodIds, t: { f4: 'green', note: 'green' }, x: { pl: 'ロードバランサー<small>' + DP_PODS + ' / ' + DP_PODS + ' 台: ' + DP_OLD + '</small>', note: 'ロールバックできるのは、データベースの変更に後方互換性がある場合だけです。列の追加を先に行い、古い列の削除は後のリリースで行います。' } }, 0),
    dpStep({ l: [0, 7, 15], s: 'リリースのチェックリスト: テストと audit が成功、イメージのビルドは 1 回、マイグレーションに互換性あり、エラーとレイテンシーのゲート、ロールバックの準備。',
      on: dpAll + ' note pl moral ' + dpPodIds, t: { f0: 'green', f1: 'green', f2: 'green', f3: 'green', f4: 'green' }, x: { pl: 'ロードバランサー<small>' + DP_PODS + ' レプリカ · ヘルスプローブ</small>' }, wait: 4200 }, 0)
  ]);
  S.push({
    level: 'pro', id: 'deploying', title: 'Node API をデプロイする', pillar: 'デリバリー', file: 'Dockerfile', lang: 'dockerfile',
    tag: 'ロックファイルから<b>小さなイメージを 1 つ</b>ビルドし、root 以外のユーザーで <b>node を直接</b>実行し、<b>レプリカ</b>でスケールし、ヘルスチェックを通しながら段階的にロールアウトし、<b>ロールバック</b>用に直前のイメージを残しておきます。',
    code: [
      '# build stage: install production deps from the lockfile',
      'FROM node:24-slim AS deps',
      'WORKDIR /app',
      'COPY package.json package-lock.json ./',
      'RUN npm ci --omit=dev',
      '',
      '# runtime stage: small, no build tools, not root',
      'FROM node:24-slim',
      'ENV NODE_ENV=production',
      'WORKDIR /app',
      'COPY --from=deps /app/node_modules ./node_modules',
      'COPY src ./src',
      'USER node',
      'EXPOSE 8080',
      '# probes: GET /live and GET /ready, set in the platform',
      'CMD ["node", "src/server.js"]'
    ].join('\n'),
    html: dp.html,
    steps: dp.steps
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'prod-hardening': {
      facts: [
        ['helmet', 'セキュリティヘッダー (HSTS、CSP、X-Content-Type-Options、X-Frame-Options、Referrer-Policy…) を設定するミドルウェア'],
        ['CORS', 'ブラウザのルール: オリジン A のページがオリジン B の応答を読めるのは、B が A を許可している場合だけ'],
        ['trust proxy', '前段にあるプロキシの数を Express に伝え、req.ip と req.protocol を X-Forwarded-* ヘッダーから取得させる'],
        ['サーバーのタイムアウト', 'Node の既定値: requestTimeout 300 秒、headersTimeout 60 秒、keepAliveTimeout 5 秒'],
        ['413 Payload Too Large', 'ボディが上限を超えたときにボディパーサーが返す応答']
      ],
      pitfalls: [
        '本番でオプションなしの <code>cors()</code>: すべてのオリジンが許可される。',
        'プロキシが 1 つしかないのに <code>trust proxy: true</code>: クライアントが IP を偽装できる。',
        'ロードバランサーのアイドルタイムアウトが Node の keepAliveTimeout より長い: 断続的な 502。',
        'CORS を API 自体のセキュリティとして扱う。curl やサーバーは CORS を無視する。'
      ],
      uses: [
        '新しいサービスごとにレビューする公開前チェックリスト。',
        '日本では、公開前に第三者の脆弱性診断を依頼する顧客が多く、堅牢化したベースラインがあれば指摘事項が減ります。',
        '重大度 high の npm 勧告があると失敗する CI ステップ。'
      ],
      interview: [
        { q: 'helmet は何をするもので、それだけで十分ですか？', a: 'ブラウザをより安全に動かす HTTP レスポンスヘッダーを設定します (HTTPS のみ、MIME スニッフィング禁止、フレーム埋め込みの制限、コンテンツセキュリティポリシー)。これは防御の 1 層にすぎず、入力バリデーション、認証、レート制限、修正済みの依存関係も必要です。' },
        { q: 'keepAliveTimeout が短いと、なぜロードバランサーの背後で 502 が起きるのですか？', a: 'ロードバランサーがまだ開いていると思っているアイドル接続を Node が閉じると、ロードバランサーがその接続でリクエストを送ってリセットを受け、502 として報告します。Node の keep-alive タイムアウトをロードバランサーのアイドルタイムアウトより長くしましょう。' },
        { q: '1 つの Web アプリが使う API では、CORS をどう設定すべきですか？', a: 'そのアプリのオリジン (または短いリスト) だけを許可し、必要なメソッドとヘッダーだけに絞り、認証情報は Cookie を使う場合だけ許可します。任意のオリジンをそのまま返したり、認証情報と * を組み合わせたりしてはいけません。' }
      ]
    },
    'memory-leak': {
      facts: [
        ['rss', 'プロセスが保持しているメモリの合計 (ヒープ、コード、スタック、ネイティブバッファー)'],
        ['heapUsed', 'V8 ヒープ上の JavaScript オブジェクトが使っているメモリ'],
        ['ヒープスナップショット', 'すべてのオブジェクトと参照元のダンプ。2 つを比較すると何が増えたかがわかる'],
        ['--heapsnapshot-signal', '指定したシグナルを受けたときにスナップショットを書き出す。コードからは <code>v8.writeHeapSnapshot()</code> で同じことができる'],
        ['--max-old-space-size', 'V8 の old space の上限を MB で設定する。上げてもリークが遅れるだけで、直りはしない']
      ],
      pitfalls: [
        'ユーザー入力をキーにした、上限のない Map やオブジェクトの「キャッシュ」。',
        'リクエストごとにイベントリスナーやインターバルを追加し、削除しない。',
        'リークを見つけずに、定期的な再起動でごまかす。',
        '忙しい本番インスタンスでヒープスナップショットを取る: 処理が止まり、追加のメモリも必要になる。'
      ],
      uses: [
        'インスタンスごとの rss と heapUsed のダッシュボードと、1 日あたりの増加量に対するアラート。',
        '大きなリリース前の 24 時間ソークテスト。',
        'メモリに保持するものすべてに、最大サイズと TTL 付きの LRU キャッシュ (lru-cache) を使う。'
      ],
      interview: [
        { q: 'Node のサービスでメモリリークはどう見つけますか？', a: 'トラフィックが一定なのにメモリが増えていることを確認し、heapUsed が増えているかを調べ、時間をあけてヒープスナップショットを 2 つ取って比較し、増えたオブジェクトの保持チェーン (retainer) をたどって、それを保持しているコードを突き止めます。' },
        { q: 'ガベージコレクションのある言語でもメモリリークは起きますか？', a: 'はい。コレクターが解放するのは到達不能なオブジェクトだけです。グローバルな Map、リスナー、クロージャなどからまだ参照されているものは、永久に残ります。' },
        { q: 'メモリ上のキャッシュを安全にするものは何ですか？', a: '削除ポリシー (LRU など) 付きの最大サイズ、有効期限、そして際限なく増えないキーです。それが難しければ Redis などの外部キャッシュを使います。' }
      ]
    },
    'graceful-shutdown': {
      facts: [
        ['SIGTERM', 'プラットフォームが最初に送る穏やかな停止シグナル。猶予期間の後には SIGKILL が来て、これは捕捉できない'],
        ['猶予期間', 'Kubernetes の既定の <code>terminationGracePeriodSeconds</code> は 30 秒'],
        ['server.close()', '接続の受け付けを止める。すべての接続が終わるとコールバックが実行される。Node 19 以降はアイドル接続も閉じる'],
        ['Readiness プローブ', 'このインスタンスにトラフィックを送るかをプラットフォームに伝える。liveness は再起動すべきかを伝える'],
        ['PID 1', 'コンテナではメインプロセスがシグナルを受け取る。シェルや npm はシグナルを転送しないことがある']
      ],
      pitfalls: [
        'SIGTERM ハンドラーがなく、デプロイのたびに処理中のリクエストが切断される。',
        'ハンドラー内ですぐに process.exit() を呼ぶ。',
        '期限がなく、止まったリクエストのせいで SIGKILL までシャットダウンが遅れる。',
        'コンテナ内で <code>npm start</code> でアプリを起動し、SIGTERM が Node に届かない。'
      ],
      uses: [
        'エラーゼロのローリングデプロイと、オートスケーリングでのスケールイン。',
        '終了前にキューのジョブを完了させるか、キューに戻す。',
        'http-terminator などのライブラリや、プラットフォーム自体の preStop フック。'
      ],
      interview: [
        { q: 'Node の HTTP サーバーは SIGTERM を受けたら何をすべきですか？', a: 'readiness を失敗にして新しいトラフィックが来ないようにし、server.close() で接続の受け付けを止め、処理中のリクエストを終わらせ、アイドルな keep-alive 接続を閉じ、データベースプールを閉じてログを書き出し、exit 0 で終了します。猶予期間より短い強制終了の期限も設けます。' },
        { q: 'readiness プローブと liveness プローブはなぜ別なのですか？', a: 'readiness はトラフィックを制御します。ドレイン中やウォームアップ中のインスタンスは生きていますが、リクエストを受けるべきではありません。liveness は再起動を制御します。再起動すべきなのは止まってしまったプロセスだけです。' },
        { q: 'Docker で SIGTERM がアプリに届かないことがあるのはなぜですか？', a: 'シェルや npm が PID 1 だと、シグナルを転送しないことがあります。exec 形式の CMD ["node", "server.js"] を使うか、tini などの init プロセス (docker run --init) を使います。' }
      ]
    },
    'deploying': {
      facts: [
        ['マルチステージビルド', 'あるステージでインストールやビルドを行い、必要なものだけを小さな実行用ステージにコピーする'],
        ['npm ci --omit=dev', 'ロックファイルどおりに、devDependencies を除いて正確にインストールする'],
        ['イミュータブルタグ', 'イメージにはコミット SHA のタグを付ける。同じタグで別のコードを再デプロイしない'],
        ['ローリングデプロイ', 'readiness を条件に、インスタンスを数個ずつ入れ替える。blue/green はすべてのトラフィックを一度に切り替える'],
        ['Node LTS', '本番では Active LTS または Maintenance LTS のライン (偶数のメジャーバージョン) を使う']
      ],
      pitfalls: [
        '1 つのビルドを昇格させずに、環境ごとにイメージをビルドし直す。',
        'root で実行する、または .env や .git フォルダーをイメージにコピーする。',
        'オーケストレーターがすでにスケールしているコンテナの中で、cluster モジュールや PM2 を使う。',
        '前のバージョンでは動かないデータベースマイグレーション。ロールバックできなくなる。'
      ],
      uses: [
        'ヘルスプローブ付きのコンテナプラットフォーム (Kubernetes、Cloud Run、ECS、App Service)。',
        'カナリアリリース: トラフィックの 5% を新バージョンに流し、エラー率を比較する。',
        'フィーチャーフラグで、コードのデプロイと機能のリリースを切り離す。'
      ],
      interview: [
        { q: 'Node API 用の本番 Docker イメージはどうビルドしますか？', a: '公式の slim な Node LTS イメージでマルチステージビルドを行い、ロックファイルから npm ci --omit=dev でインストールし、アプリのコードだけをコピーし、NODE_ENV=production を設定し、root 以外の node ユーザーで実行し、node を直接起動します。' },
        { q: 'cluster モジュールではなく、なぜコンテナ 1 つにプロセス 1 つなのですか？', a: 'オーケストレーターがすでにコンテナの再起動、スケール、負荷分散を行っています。コンテナ 1 つにプロセス 1 つにすると、リソース制限、ヘルスチェック、ログ、シグナルの扱いがシンプルになります。' },
        { q: 'ロールバックを安全にするものは何ですか？', a: '前のイメージが独自のタグでまだ利用でき、設定に後方互換性があり、データベースの変更が expand-then-contract (拡張してから縮小) に従っているので、古いバージョンでも新しいスキーマで動くことです。' }
      ]
    }
  });
})();
