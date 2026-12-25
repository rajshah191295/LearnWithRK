/* Node.js & Express APIs track — Intermediate (level 'mid'): the middleware chain, request validation,
 * errors in async handlers, environment config.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses NXL.scene from core.js: every step paints its full end state.
 * Numbers on stage come from the fixed data in each lesson; a check throws if they drift.
 * Every class and id starts with nx-b- (CSS: intermediate.css + shared nx- pieces in core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var scene = NXL.scene, note = NXL.note, moral = NXL.moral;
  var S = [];
  var term = function (hd, lines) { return '<div class="hd">' + hd + '</div>' + lines.join('\n'); };

  /* ======================= 1. The middleware chain ======================= */
  /* method, path, status, ms — the access log the timer middleware prints */
  var MC_LOG = [['GET', '/menu', 200, 3], ['GET', '/admin/stats', 401, 1], ['GET', '/admin/stats', 200, 4]];
  var mcLine = function (k) { var r = MC_LOG[k]; return r[0] + ' ' + r[1] + ' ' + (r[2] < 400 ? '<b>' + r[2] + '</b>' : '<em>' + r[2] + '</em>') + ' ' + r[3] + 'ms'; };
  var mcLog = function (n) { var out = []; for (var k = 0; k < n; k++) out.push(mcLine(k)); return term('サーバーログ', out); };
  if (MC_LOG.length !== 3 || MC_LOG[1][2] !== 401 || MC_LOG.filter(function (r) { return r[2] === 200; }).length !== 2) throw new Error('middleware-chain: data');
  var MC_TOK = { cli: [30, 70], m0: [162, 70], m1: [302, 70], m2: [442, 70], h0: [592, 46], h1: [592, 132] };
  var mc = scene('nx-b-mc-', {
    cli: [20, 96, 'クライアント', { w: 110, h: 60, cls: 'nx-box', tone: 'gray' }],
    m0: [150, 96, '① タイマー<small>app.use</small>', { w: 124, h: 60, cls: 'nx-box', tone: 'blue' }],
    m1: [290, 96, '② json<small>app.use</small>', { w: 124, h: 60, cls: 'nx-box', tone: 'blue' }],
    m2: [430, 96, '③ APIキー<small>/admin のみ</small>', { w: 124, h: 60, cls: 'nx-box', tone: 'purple' }],
    h0: [580, 72, 'GET /admin/stats', { w: 200, h: 40, cls: 'nx-box', tone: 'green' }],
    h1: [580, 158, 'GET /menu', { w: 200, h: 40, cls: 'nx-box', tone: 'green' }],
    tok: [30, 70, 'req', { cls: 'nx-tag amber' }],
    stop: [430, 170, '401 · ここで終了', { w: 124, h: 28, cls: 'nx-row', tone: 'red' }],
    hang: [150, 170, 'next() なし · 応答なし', { w: 264, h: 28, cls: 'nx-row', tone: 'red' }],
    log: [20, 222, mcLog(0), { w: 380, h: 140, cls: 'nx-term' }],
    note: note(420, 222, 360),
    moral: moral('ミドルウェアは追加した順に実行され、それぞれ next() を呼ぶか応答を返す必要があります')
  }, {}, [
    { l: [0, 2, 7, 8], s: 'すべてのリクエストは、<b>app.use</b> で追加した順に関数の<b>チェーン</b>を通ります。ルートは最後に置かれます。',
      on: 'cli m0 m1 m2 h0 h1 log note', x: { note: 'ミドルウェアは関数 <code>(req, res, next)</code> です。req と res を読んだり変更したりしてから、<b>next()</b> を呼ぶか応答を返します。' } },
    { l: [2, 3, 4, 5], s: '<b>GET /menu</b> はまず<b>タイマー</b>に入ります。開始時刻を記録し、応答の完了時に通知を受けるよう登録してから、<b>next()</b> を呼びます。',
      on: 'cli m0 m1 m2 h0 h1 tok log note', m: { tok: MC_TOK.m0 }, g: 'm0', p: [['cli', 'm0', 'GET /menu']], x: { note: '計測、ログ、パース、認証、CORS など、横断的な処理はミドルウェアに置きます。' } },
    { l: [7], s: '次は <b>express.json()</b> です。GET にはボディがないので、そのままリクエストを次へ渡します。',
      on: 'cli m0 m1 m2 h0 h1 tok log note', m: { tok: MC_TOK.m1 }, g: 'm1', x: { note: 'パーサーは Content-Type が一致したときだけ動き、それ以外はすぐに next() を呼びます。' } },
    { l: [8], s: '<b>APIキー</b>のチェックは <b>/admin</b> にマウントされているので、/menu はそれを飛ばして直接ルートへ進みます。',
      on: 'cli m0 m1 m2 h0 h1 tok log note', m: { tok: MC_TOK.h1 }, g: 'h1', t: { m2: 'gray' }, x: { note: '<code>app.use(\'/admin\', fn)</code> は /admin で始まるパスでのみ fn を実行します。' } },
    { l: [4, 15], s: 'ルートが <b>200</b> を返します。応答が完了するとタイマーのリスナーが発火し、所要時間付きでログを1行出力します。',
      on: 'cli m0 m1 m2 h0 h1 log note', g: 'm0', t: { h1: 'green', m2: 'gray' }, p: [['h1', 'cli', '200']], x: { log: mcLog(1), note: 'ミドルウェアは、チェーンの残りの<b>前</b>(開始時刻)と<b>後</b>(完了時)の両方で処理ができます。' } },
    { l: [8, 9, 10], s: 'キーなしの <b>GET /admin/stats</b>:チェックが <b>401</b> を返し、next() を呼びません。ルートは実行されません。',
      on: 'cli m0 m1 m2 h0 h1 tok stop log note', m: { tok: MC_TOK.m2 }, g: 'm2', t: { m2: 'red', note: 'red' }, x: { log: mcLog(2), note: '応答を送るとチェーンは<b>終了</b>します。認証、レート制限、バリデーションはこうして早めに拒否します。' } },
    { l: [12, 14], s: '正しい <b>x-api-key</b> ヘッダーがあればチェックは <b>next()</b> を呼び、stats ルートが <b>200</b> を返します。',
      on: 'cli m0 m1 m2 h0 h1 tok log note', m: { tok: MC_TOK.h0 }, g: 'h0', t: { m2: 'green', note: 'green' }, x: { log: mcLog(3), note: '同じチェーンでも結果は異なります。各ミドルウェアが「次へ渡す」か「今すぐ応答する」かを決めます。' } },
    { l: [5], s: '<b>next()</b> を忘れて何も送らないと、リクエストはクライアントが諦めるまで<b>止まったまま</b>になります。エラーとしては何もログに残りません。',
      on: 'cli m0 m1 m2 h0 h1 tok hang log note', m: { tok: MC_TOK.m0 }, g: 'm0', t: { m0: 'red', note: 'red' }, x: { log: mcLog(3), note: 'ミドルウェアのどの経路も、<b>next()</b>、<b>next(err)</b>、または応答で終わる必要があります。' } },
    { l: [7, 14, 15], s: '順序が動作を決めます。<b>express.json()</b> をルートの後ろに移すと、それらのルートでは <b>req.body</b> が undefined になります。',
      on: 'cli m0 m1 h0 h1 log note', m: { m1: [580, 96], h0: [290, 72], h1: [290, 158] }, t: { m1: 'red', note: 'amber' },
      x: { log: mcLog(3), note: '一般的な順序:リクエストIDとログ → セキュリティヘッダー → ボディパーサー → 認証 → ルート → 404 → エラーハンドラー。' } },
    { l: [0, 2, 7, 8, 14], s: '1つの仕事だけを持つ小さな関数を、意図した順序でつないだチェーンです。',
      on: 'cli m0 m1 m2 h0 h1 log moral', x: { log: mcLog(3) }, wait: 4000 }
  ]);
  S.push({
    level: 'mid', id: 'middleware-chain', title: 'ミドルウェアチェーン', pillar: 'ミドルウェア', file: 'app.js',
    tag: 'Express はミドルウェア関数の<b>チェーン</b>です。各関数は順に実行され、<b>next()</b> を呼ぶか、応答でリクエストを<b>終了</b>させます。',
    code: [
      'const app = express();',
      '',
      'app.use((req, res, next) => {            // ① timer',
      '  const t0 = Date.now();',
      "  res.on('finish', () => log(req.method, req.url, res.statusCode, Date.now() - t0));",
      '  next();',
      '});',
      'app.use(express.json());                 // ② body parser',
      "app.use('/admin', (req, res, next) => {  // ③ only for /admin",
      "  if (req.get('x-api-key') !== process.env.ADMIN_KEY) {",
      "    return res.status(401).json({ error: 'missing or wrong key' });",
      '  }',
      '  next();',
      '});',
      "app.get('/admin/stats', (req, res) => res.json({ users: 42 }));",
      "app.get('/menu', (req, res) => res.json(MENU));"
    ].join('\n'),
    html: mc.html,
    steps: mc.steps
  });

  /* ======================= 2. Request validation ======================= */
  var RV_RULES = [
    ['item', function (v) { return typeof v === 'string' && v.length >= 1 && v.length <= 40; }],
    ['qty', function (v) { var n = Number(v); return v !== '' && v !== null && Number.isInteger(n) && n >= 1 && n <= 20; }],
    ['email', function (v) { return typeof v === 'string' && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v); }]
  ];
  var RV_KEYS = RV_RULES.map(function (r) { return r[0]; });
  var rvCheck = function (body) {
    var bad = RV_RULES.filter(function (r) { return !r[1](body[r[0]]); }).map(function (r) { return r[0]; });
    var extra = Object.keys(body).filter(function (k) { return RV_KEYS.indexOf(k) < 0; });
    return { bad: bad, extra: extra, ok: !bad.length && !extra.length };
  };
  var RV_A = { item: 'matcha', qty: '2', email: 'aiko@example.jp' };
  var RV_B = { item: '', qty: 0, email: 'aiko@' };
  var RV_C = { item: 'sencha', qty: 1, email: 'ken@example.jp', price: 1 };
  var RV_RA = rvCheck(RV_A), RV_RB = rvCheck(RV_B), RV_RC = rvCheck(RV_C);
  if (!RV_RA.ok || Number(RV_A.qty) !== 2 || RV_RB.bad.join() !== 'item,qty,email' || RV_RB.extra.length ||
    RV_RC.bad.length || RV_RC.extra.join() !== 'price') throw new Error('request-validation: data');
  var rvBody = function (b) { return term('req.body · 送られたまま', ['{'].concat(Object.keys(b).map(function (k) { return '  ' + k + ': ' + JSON.stringify(b[k]); }), ['}'])); };
  var rvTones = function (r) { var t = {}; RV_KEYS.forEach(function (k, i) { t['s' + i] = r.bad.indexOf(k) < 0 ? 'green' : 'red'; }); t.s3 = r.extra.length ? 'red' : 'green'; return t; };
  var rvAdd = function (o, k, v) { o[k] = v; return o; };
  var RV_OUT_A = term('レスポンス', ['<b>201 Created</b>', 'req.body = { item: "matcha", qty: <b>2</b>, … }']);
  var RV_OUT_B = term('レスポンス', ['<em>400 Bad Request</em>', '{ errors: [', '  { field: "item",  msg: "too short" },', '  { field: "qty",   msg: "must be ≥ 1" },', '  { field: "email", msg: "invalid email" } ] }']);
  var RV_OUT_C = term('レスポンス', ['<em>400 Bad Request</em>', '{ errors: [', '  { field: "price", msg: "unknown field" } ] }']);
  var RV_ON = 'body s0 s1 s2 s3 note';
  var rv = scene('nx-b-rv-', {
    body: [20, 14, rvBody(RV_A), { w: 330, h: 150, cls: 'nx-term' }],
    sl: [370, 14, 'スキーマ: NewOrder', { cls: 'label' }],
    s0: [370, 40, 'item · 文字列、1~40文字', { w: 280, h: 32, cls: 'nx-row', tone: 'gray' }],
    s1: [370, 80, 'qty · 整数 1~20', { w: 280, h: 32, cls: 'nx-row', tone: 'gray' }],
    s2: [370, 120, 'email · 有効なアドレス', { w: 280, h: 32, cls: 'nx-row', tone: 'gray' }],
    s3: [370, 160, '.strict() · 他のフィールドは不可', { w: 280, h: 32, cls: 'nx-row', tone: 'gray' }],
    v: [665, 60, 'validate', { w: 115, h: 44, cls: 'nx-box', tone: 'purple' }],
    hdl: [665, 120, 'createOrder', { w: 115, h: 44, cls: 'nx-box', tone: 'green' }],
    out: [370, 212, RV_OUT_A, { w: 410, h: 150, cls: 'nx-term' }],
    note: note(20, 182, 330),
    moral: moral('入力はすべて入口でチェックし、ハンドラーにはクリーンで型の確かなデータだけを渡します')
  }, {}, [
    { l: [2, 3, 4, 5, 6], s: 'リクエストボディは<b>クライアントが送ったものそのまま</b>です。<b>スキーマ</b>は有効な注文の形を定義します。',
      on: 'body sl s0 s1 s2 s3 note', x: { note: '入力は決して信用しないこと。ブラウザーもスクリプトも攻撃者も、何でも送れます。' } },
    { l: [3, 10], s: '注文A:<b>item</b> は空でない文字列です。合格。',
      on: RV_ON + ' sl', t: { s0: 'green' }, g: 's0', x: { note: '<code>safeParse</code> は例外を投げずにチェックし、クリーンなデータか問題のリストのどちらかを返します。' } },
    { l: [4], s: '<b>qty</b> は文字列「2」として届きました。<b>coerce</b> が数値 2 に変換し、その後の範囲チェックに合格します。',
      on: RV_ON + ' sl', t: { s0: 'green', s1: 'green', note: 'amber' }, g: 's1', x: { note: 'フォーム送信やクエリ文字列は文字列しか運べないので、意図的に型変換してから範囲をチェックします。' } },
    { l: [5, 6, 14, 15, 18], s: 'メールは有効で、余分なフィールドもありません。ミドルウェアは<b>クリーンなデータ</b>に差し替えて <b>next()</b> を呼びます:<b>201</b>。',
      on: RV_ON + ' sl v hdl out', t: rvAdd(rvTones(RV_RA), 'note', 'green'), g: 'hdl', p: [['v', 'hdl', 'next()']], x: { note: 'これで createOrder は、<code>req.body.qty</code> が 1~20 の整数だと信頼できます。' } },
    { l: [10, 11, 12], s: '注文Bは3つのルールに違反しています。応答は <b>400</b> で、<b>すべての</b>問題がフィールドごとに列挙されます。',
      on: RV_ON + ' sl v out', t: rvAdd(rvTones(RV_RB), 'note', 'red'), g: 'v', x: { body: rvBody(RV_B), out: RV_OUT_B, note: '3つのエラーを1回の応答で返せば、クライアントは往復を3回分節約できます。フィールド名と何が問題かを伝えましょう。' } },
    { l: [12], s: 'エラーメッセージは呼び出し側がリクエストを直すためのものです。スタックトレースやデータベースの詳細は決して返しません。',
      on: RV_ON + ' sl v out', t: rvAdd(rvTones(RV_RB), 'note', 'amber'), x: { body: rvBody(RV_B), out: RV_OUT_B, note: '400 =「リクエストが間違っている」。500 だと「サーバーが壊れた」と誤って伝えてしまいます。' } },
    { l: [6], s: '注文Cは <b>price: 1</b> を追加しています。無視するだけでは不十分で、<b>.strict()</b> が未知のフィールドを拒否します。',
      on: RV_ON + ' sl v out', t: rvAdd(rvTones(RV_RC), 'note', 'red'), g: 's3', x: { body: rvBody(RV_C), out: RV_OUT_C, note: '「マスアサインメント」のバグはこうして始まります。ハンドラーがボディ全体をデータベースの行にコピーしてしまうのです。' } },
    { l: [8, 9, 18], s: 'バリデーションはハンドラーの前に置く<b>ミドルウェア</b>なので、すべてのルートが同じルールと同じエラー形式を使えます。',
      on: RV_ON + ' sl v hdl', t: rvAdd(rvTones(RV_RA), 'note', 'purple'), g: 'v', x: { note: '<b>params</b> と <b>query</b> も同じようにチェックします。GET /orders/abc はデータベース由来の 500 ではなく 400 にすべきです。' } },
    { l: [2, 10, 14], s: '形を一度定義し、入口でチェックし、クリーンな値を渡します。',
      on: 'body sl s0 s1 s2 s3 v hdl moral', t: rvTones(RV_RA), wait: 4000 }
  ]);
  S.push({
    level: 'mid', id: 'request-validation', title: 'リクエストのバリデーション', pillar: '入力', file: 'orders.js',
    tag: 'ハンドラーの実行前に <b>body、params、query</b> をスキーマでチェックします。フィールドエラーをすべて付けて <b>400</b> を返し、<b>クリーンで型の確かな</b>データだけを渡します。',
    code: [
      "const { z } = require('zod');",
      '',
      'const NewOrder = z.object({',
      '  item: z.string().min(1).max(40),',
      '  qty: z.coerce.number().int().min(1).max(20),',
      '  email: z.string().email(),',
      '}).strict();                       // unknown fields → error',
      '',
      'function validate(schema) {',
      '  return (req, res, next) => {',
      '    const r = schema.safeParse(req.body);',
      '    if (!r.success) {',
      "      const errors = r.error.issues.map(i => ({ field: i.path.join('.'), msg: i.message }));",
      '      return res.status(400).json({ errors });',
      '    }',
      '    req.body = r.data;              // clean, typed values',
      '    next();',
      '  };',
      '}',
      "app.post('/orders', validate(NewOrder), createOrder);"
    ].join('\n'),
    html: rv.html,
    steps: rv.steps
  });

  /* ======================= 3. Errors in async handlers ======================= */
  /* request, outcome status, what the client sees */
  var AE_CASES = [['GET /users/7', 200], ['GET /users/9', 404], ['GET /users/8', 500]];
  var aeBody = function (st) { return st === 200 ? '{ id: 7, name: "Aiko" }' : st === 404 ? '{ error: "user not found" }' : '{ error: "internal error" }'; };
  if (AE_CASES.map(function (c) { return c[1]; }).join() !== '200,404,500' || aeBody(500).indexOf('ECONN') >= 0) throw new Error('async-errors: data');
  var aeRes = function (k) { var st = AE_CASES[k][1]; return term('クライアントに届く内容', [(st < 400 ? '<b>' + st + '</b>' : '<em>' + st + '</em>') + ' ' + aeBody(st)]); };
  var AE_LOG_500 = term('サーバーログ', ['<em>ERROR</em> connect ECONNREFUSED 10.0.3.7:5432', '<i>    at db.findUser (users.js:14)</i>', '<i>    at async /users/:id</i>']);
  var ae = scene('nx-b-ae-', {
    cli: [20, 60, 'クライアント', { w: 100, h: 56, cls: 'nx-box', tone: 'gray' }],
    mw: [150, 60, 'json · 認証', { w: 140, h: 56, cls: 'nx-box', tone: 'blue' }],
    h: [320, 60, '非同期ハンドラー<small>GET /users/:id</small>', { w: 170, h: 56, cls: 'nx-box', tone: 'blue' }],
    db: [520, 60, 'データベース', { w: 110, h: 56, cls: 'nx-box', tone: 'purple' }],
    nf: [650, 60, '404 ルート', { w: 130, h: 56, cls: 'nx-box', tone: 'gray' }],
    eh: [320, 150, 'エラーハンドラー<small>(err, req, res, next) · 最後</small>', { w: 300, h: 56, cls: 'nx-box', tone: 'red' }],
    hang: [320, 126, 'Promise が reject · 誰も受け取らない', { w: 300, h: 26, cls: 'nx-row', tone: 'red' }],
    res: [20, 232, aeRes(0), { w: 380, h: 60, cls: 'nx-term' }],
    log: [20, 304, term('サーバーログ', ['<i>(静か)</i>']), { w: 380, h: 90, cls: 'nx-term' }],
    note: note(420, 232, 360),
    moral: moral('throw または reject して、ステータスの決定と詳細の秘匿は1つのエラーハンドラーに任せます')
  }, {}, [
    { l: [0, 1, 3], s: '<b>async</b> ハンドラーはデータベースを await します。ユーザー7では resolve され、クライアントは <b>200</b> を受け取ります。',
      on: 'cli mw h db nf res log note', g: 'h', t: { h: 'green' }, p: [['h', 'db', 'findUser(7)']], x: { note: '正常系です。では、その <b>await</b> の中で何か問題が起きたらどうなるでしょう?' } },
    { l: [11, 12, 13, 14, 15, 16], s: '<b>エラーハンドラー</b>は引数が<b>4つ</b>で、<b>最後</b>に追加します。エラーが渡されると、Express はいつでもそこへジャンプします。',
      on: 'cli mw h db nf eh res log note', g: 'eh', x: { note: 'Express はエラーハンドラーを引数の数で見分けます:<code>(err, req, res, next)</code>。引数が3つなら普通のミドルウェアです。' } },
    { l: [2, 6, 7], s: 'ユーザー9は存在しません。ハンドラーは <b>status 404</b> を持つ <b>NotFound を throw</b> します。チェーンの残りはスキップされます。',
      on: 'cli mw h db nf eh res log note', g: 'eh', t: { h: 'amber', nf: 'gray', note: 'amber' }, p: [['h', 'eh', 'NotFound']], x: { res: aeRes(1), note: '<code>status</code> を持つ独自のエラークラスを使えば、ハンドラーは短くなります。throw して、応答の整形は1か所に任せます。' } },
    { l: [12, 14, 15], s: 'ハンドラーは <b>err.status</b> を読み、エラーのメッセージ付きで <b>404</b> を返します。メッセージは自分たちで書いたものなので安全です。',
      on: 'cli mw h db nf eh res log note', g: 'eh', t: { h: 'amber', note: 'green' }, p: [['eh', 'cli', '404']], x: { res: aeRes(1), note: '想定内の「運用上の」エラー(見つからない、無効な入力、競合)には 4xx コードと分かりやすいメッセージを返します。' } },
    { l: [1], s: 'ユーザー8ではデータベースが停止しているため、<b>await が reject</b> されます。<b>Express 5</b> は reject された Promise を捕まえ、エラーハンドラーへ渡します。',
      on: 'cli mw h db nf eh res log note', g: 'db', t: { db: 'red', h: 'red', note: 'red' }, p: [['db', 'h', 'ECONNREFUSED']], x: { res: aeRes(1), note: 'Express 5 では try/catch は不要です。ハンドラーから reject された Promise は <code>next(err)</code> と同じように働きます。' } },
    { l: [12, 13, 14, 15], s: 'エラーに status がなければ <b>500</b> です。完全なスタックは<b>サーバーログ</b>へ送られ、クライアントには「internal error」だけが見えます。',
      on: 'cli mw h db nf eh res log note', g: 'eh log', t: { db: 'red', h: 'red', note: 'green' }, p: [['eh', 'cli', '500']], x: { res: aeRes(2), log: AE_LOG_500, note: 'スタックトレースや IP アドレスは攻撃者の助けになります。自分用にログに残し、クライアントには決して送りません。' } },
    { l: [0, 19], s: '<b>Express 4</b> では同じ reject が捕まえられません。リクエストは<b>止まったまま</b>になり、Node は <b>unhandled rejection</b> を報告します。',
      on: 'cli mw h db hang res log note', g: 'hang', t: { db: 'red', h: 'red', note: 'red' }, x: { res: term('クライアントに届く内容', ['<i>… 待機中 … タイムアウト</i>']), log: term('サーバーログ', ['<em>UnhandledPromiseRejection</em>', '<i>プロセス終了(Node 15+ の既定)</i>']), note: 'Express 4 での対処:async ハンドラーを <code>fn(req, res, next).catch(next)</code> で包むか、Express 5 にアップグレードします。' } },
    { l: [20], s: '<b>setTimeout</b> のコールバック内での throw のように、リクエスト外のエラーはどのハンドラーにも届きません。<b>ログを残して終了</b>し、プロセスマネージャーに再起動させます。',
      on: 'cli mw h db eh res log note', g: 'log', t: { note: 'amber' }, x: { res: aeRes(2), log: term('サーバーログ', ['<em>FATAL</em> unhandledRejection', '<i>exit 1 → プラットフォームが再起動</i>']), note: '原因不明の障害の後、プロセスは壊れた状態かもしれません。だましだまし動かし続けるより、クリーンに再起動するほうが安全です。' } },
    { l: [2, 11, 12], s: '想定内のエラーは status 付きで throw し、想定外のものは 500 にして、すべてを1か所で処理します。',
      on: 'cli mw h db nf eh moral', wait: 4000 }
  ]);
  S.push({
    level: 'mid', id: 'async-errors', title: 'エラーと非同期ハンドラー', pillar: 'エラー', file: 'errors.js',
    tag: 'ハンドラー内で throw や reject をすると、Express はエラーを<b>1つのエラーハンドラー</b>(引数4つ、最後に追加)へ送ります。そこで<b>ステータス</b>を決め、詳細をログに残し、外部には<b>非公開</b>にします。',
    code: [
      "app.get('/users/:id', async (req, res) => {",
      '  const user = await db.findUser(req.params.id);  // may reject',
      "  if (!user) throw new NotFound('user');",
      '  res.json(user);',
      '});',
      '',
      'class NotFound extends Error {',
      "  constructor(what) { super(what + ' not found'); this.status = 404; }",
      '}',
      '',
      '// error handler: four arguments, added LAST',
      'app.use((err, req, res, next) => {',
      '  const status = err.status ?? 500;',
      '  if (status >= 500) logger.error(err);   // full stack, server side only',
      '  res.status(status).json({',
      "    error: status >= 500 ? 'internal error' : err.message,",
      '  });',
      '});',
      '',
      '// Express 4 only: (req, res, next) => fn(req, res, next).catch(next)',
      "process.on('unhandledRejection', (e) => { logger.fatal(e); process.exit(1); });"
    ].join('\n'),
    html: ae.html,
    steps: ae.steps
  });

  /* ======================= 4. Environment config ======================= */
  var EC_REQ = ['DATABASE_URL', 'JWT_SECRET'];
  var EC_ENVS = [
    ['ローカル', { PORT: '3000', DATABASE_URL: 'postgres://localhost/shop', JWT_SECRET: 'dev-only', NODE_ENV: 'development' }],
    ['ステージング', { PORT: '8080', DATABASE_URL: 'postgres://stg-db/shop', NODE_ENV: 'production' }],
    ['本番', { PORT: '8080', DATABASE_URL: 'postgres://prod-db/shop', JWT_SECRET: '(シークレットストアから)', NODE_ENV: 'production' }]
  ];
  var ecMissing = function (env) { return EC_REQ.filter(function (k) { return !env[k]; }); };
  var EC_MISS = EC_ENVS.map(function (e) { return ecMissing(e[1]); });
  if (EC_MISS[0].length || EC_MISS[1].join() !== 'JWT_SECRET' || EC_MISS[2].length || typeof EC_ENVS[0][1].PORT !== 'string' ||
    !isNaN(Number('80a')) || Number(EC_ENVS[1][1].PORT) !== 8080) throw new Error('env-config: data');
  var ecCol = function (k) {
    var e = EC_ENVS[k][1];
    return '<div class="hd">' + EC_ENVS[k][0] + '</div>' + ['PORT', 'DATABASE_URL', 'JWT_SECRET', 'NODE_ENV'].map(function (v) {
      return '<i>' + v + '</i>\n ' + (e[v] ? (v === 'JWT_SECRET' ? '••••••' : e[v]) : '<em>(未設定)</em>');
    }).join('\n');
  };
  var ec = scene('nx-b-ec-', {
    build: [20, 14, 'ビルドは 1 回<small>どこでも同じコード</small>', { w: 760, h: 50, cls: 'nx-box', tone: 'blue' }],
    e0: [20, 84, ecCol(0), { w: 240, h: 192, cls: 'nx-term' }],
    e1: [280, 84, ecCol(1), { w: 240, h: 192, cls: 'nx-term' }],
    e2: [540, 84, ecCol(2), { w: 240, h: 192, cls: 'nx-term' }],
    r0: [20, 284, '起動 ✓', { w: 240, h: 30, cls: 'nx-row', tone: 'green' }],
    r1: [280, 284, 'exit 1: JWT_SECRET がありません', { w: 240, h: 30, cls: 'nx-row', tone: 'red' }],
    r2: [540, 284, '起動 ✓', { w: 240, h: 30, cls: 'nx-row', tone: 'green' }],
    note: note(20, 326, 760),
    moral: moral('設定は環境変数に置き、起動時にすべてチェックして早めに失敗させます')
  }, {}, [
    { l: [6], s: 'アプリは<b>一度だけ</b>ビルドします。ノートPC、ステージング、本番の間で変わるのは<b>設定</b>で、それは<b>環境</b>から来ます。',
      on: 'build e0 e1 e2 note', x: { note: 'これは Twelve-Factor App の「設定」ルールです。デプロイごとに異なる設定はコードの外に置きます。' } },
    { l: [13], s: '<b>process.env</b> の値はすべて<b>文字列</b>です。PORT は 8080 ではなく「8080」なので、使う前に変換します。',
      on: 'build e0 e1 e2 note', g: 'e1', t: { note: 'amber' }, x: { note: '真偽値も同様です。<code>process.env.DEBUG === \'false\'</code> でも、値は空でない truthy な文字列です。' } },
    { l: [0, 1, 2, 3, 5], s: 'ローカルでは値を <b>.env</b> ファイルに置きます。Node 20.6+ なら <b>--env-file=.env</b> で自分で読み込めます。',
      on: 'build e0 e1 e2 note', g: 'e0', x: { note: '<b>.env</b> は .gitignore に入れます。代わりに、名前とダミー値を書いた <b>.env.example</b> をコミットします。' } },
    { l: [6, 8, 15, 16, 17], s: '<b>loadConfig</b> は起動時に環境変数を<b>一度だけ</b>読み、凍結したオブジェクトを返します。アプリの他の部分は process.env ではなく config を使います。',
      on: 'build e0 e1 e2 note', g: 'build', t: { note: 'purple' }, x: { note: '設定の読み込み、変換、チェックを1か所で行います。テストでは偽の env オブジェクトを渡せます。' } },
    { l: [9, 10, 11], s: 'ステージングで <b>JWT_SECRET</b> を設定し忘れました。loadConfig が例外を投げ、プロセスは <b>exit 1</b> で終了し、デプロイはそこで止まります。',
      on: 'build e0 e1 e2 r1 note', g: 'e1 r1', t: { note: 'red' }, x: { note: '起動時に失敗するのは良いことです。旧バージョンは動き続け、エラーには不足している設定名が示されます。' } },
    { l: [9, 10, 11], s: 'チェックがないと、アプリは「正常に」起動し、数時間後の最初のログイン時に分かりにくいエラーで失敗します。',
      on: 'build e0 e1 e2 r0 r1 r2 note', t: { note: 'amber' }, x: { note: '必要なものは最初にすべてチェックします:必須キー、数値の形式、URL の形式、許可された値。' } },
    { l: [13, 14], s: '<b>PORT=80a</b> のような打ち間違いは NaN になります。形式チェックがこれも起動時に捕まえます。',
      on: 'build e0 e1 e2 r0 r1 r2 note', t: { r0: 'red', note: 'red' }, g: 'e0 r0', x: { r0: 'exit 1: PORT は数値である必要があります', note: 'Number(“80a”) は NaN で、<code>Number.isInteger(NaN)</code> は false です。' } },
    { l: [3, 17], s: '本番ではシークレットはプラットフォームの<b>シークレットストア</b>から環境変数として渡され、イメージに焼き込んだファイルからは決して読みません。<b>NODE_ENV=production</b> で本番向けの動作になります。',
      on: 'build e0 e1 e2 r0 r2 note', g: 'e2', t: { note: 'green' }, x: { note: '起動時に設定を表示するときはシークレットを伏せます。JWT_SECRET が<b>設定済み</b>であることだけ示し、値は決して出しません。' } },
    { l: [6, 9, 15], s: '同じビルド、異なる環境、起動時に一度だけチェック。',
      on: 'build e0 e1 e2 r0 r1 r2 moral', wait: 4000 }
  ]);
  S.push({
    level: 'mid', id: 'env-config', title: '環境設定', pillar: '設定', file: 'config.js',
    tag: '設定とシークレットはコードではなく<b>環境変数</b>に置きます。<b>起動時にすべて読み込んでチェック</b>すれば、不正なデプロイは分かりやすいメッセージとともにすぐ失敗します。',
    code: [
      '// .env  (local only, never committed)',
      '// PORT=3000',
      '// DATABASE_URL=postgres://localhost/shop',
      '// JWT_SECRET=dev-only',
      '',
      '// run:  node --env-file=.env server.js   (Node 20.6+)',
      'const config = loadConfig(process.env);',
      '',
      'function loadConfig(env) {',
      "  const missing = ['DATABASE_URL', 'JWT_SECRET'].filter(k => !env[k]);",
      '  if (missing.length) {',
      "    throw new Error('missing config: ' + missing.join(', '));",
      '  }',
      '  const port = Number(env.PORT ?? 3000);',
      "  if (!Number.isInteger(port)) throw new Error('PORT must be a number');",
      '  return Object.freeze({',
      '    port, dbUrl: env.DATABASE_URL, jwtSecret: env.JWT_SECRET,',
      "    isProd: env.NODE_ENV === 'production',",
      '  });',
      '}'
    ].join('\n'),
    html: ec.html,
    steps: ec.steps
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'middleware-chain': {
      facts: [
        ['ミドルウェア', '順に実行される関数 <code>(req, res, next)</code>。next()、next(err) を呼ぶか、応答を返します'],
        ['app.use(path, fn)', 'path(既定は “/”)で始まるパスに対し、すべてのメソッドで fn を実行します'],
        ['ルーターレベル', '1つの <code>express.Router()</code> に追加したミドルウェアは、そのルーターのルートにだけ適用されます'],
        ['res.on(\'finish\')', '応答が OS に渡された後に発火します。ステータスと所要時間のログに使います'],
        ['ルートミドルウェア', '1つのルートに追加する関数:<code>app.post(\'/orders\', auth, validate, handler)</code>']
      ],
      pitfalls: [
        'next() も呼ばず応答も送らない経路があるミドルウェア:リクエストが止まったままになります。',
        'next() を呼んだうえで応答も送ってしまう:「headers already sent」。',
        'ボディパーサー、CORS、認証を、それらを必要とするルートの後に追加してしまう。',
        'すべてのリクエストが負担するグローバルミドルウェアで、重い処理をしてしまう。'
      ],
      uses: [
        '全リクエストのリクエストID、アクセスログ、計測。',
        'ルーターでの認証:<code>adminRouter.use(requireAdmin)</code>。',
        'よく使われるパッケージ:helmet(ヘッダー)、cors、compression、express-rate-limit。'
      ],
      interview: [
        { q: 'Express のミドルウェアとは何ですか?', a: 'リクエスト処理のパイプライン内にあり、req、res、next にアクセスできる関数です。リクエストや応答を変更したり、応答してリクエストを終えたり、次の関数へ制御を渡したりできます。' },
        { q: 'ミドルウェアの順序はなぜ重要ですか?', a: 'Express はミドルウェアを登録順に実行します。ルートの後に登録したパーサーや認証チェックはそのルートでは実行されず、早くに登録したキャッチオールはその後のすべてを隠してしまいます。' },
        { q: 'すべてのリクエストの処理時間を計測するには?', a: '最初のミドルウェアで開始時刻を記録し、応答の finish イベントを監視してメソッド、パス、ステータス、所要時間をログに出し、すぐに next() を呼びます。' }
      ]
    },
    'request-validation': {
      facts: [
        ['スキーマ', '有効なデータ(型、範囲、形式)の定義。ライブラリには zod、joi、ajv(JSON Schema)があります'],
        ['400 Bad Request', 'クライアントが無効なデータを送った。フィールドエラーの一覧を返します'],
        ['422', '整形式の JSON がルールに違反した場合に 422 Unprocessable Content を使う API もあります。どちらかに決めて一貫させましょう'],
        ['型変換(Coercion)', 'チェック前に意図的に “2” を 2 に変換すること。クエリ文字列やフォームは文字列しか運べません'],
        ['許可リスト', 'ボディ全体をコピーせず、既知のフィールドだけを受け付けます(<code>.strict()</code> やフィールドの選択)']
      ],
      pitfalls: [
        'ブラウザーだけでバリデーションする:誰でも API を直接呼び出せます。',
        '最初のエラーだけを返すので、ユーザーは往復ごとに1フィールドずつしか直せない。',
        '<code>req.body</code> をそのままデータベースの行にコピーする(マスアサインメント)。',
        'params と query のバリデーションを忘れ、不正な値がデータベースまで届いて 500 になる。'
      ],
      uses: [
        'すべてのルートで使う共通の <code>validate(schema)</code> ミドルウェア。',
        '同じスキーマから API ドキュメント(OpenAPI)と型を生成する。',
        '文字列の長さや配列のサイズを制限し、過大な入力や悪用を防ぐ。'
      ],
      interview: [
        { q: 'Express API ではバリデーションをどこで行うべきですか?', a: '入口で、ハンドラーの前のミドルウェアとして、body、params、query に対して行います。するとハンドラーは正しいと分かっている型付きデータで処理できます。データベースも最後の砦として独自の制約を適用します。' },
        { q: 'マスアサインメントとは何ですか?', a: 'ハンドラーが受け取ったフィールドをすべてモデルにコピーするため、攻撃者が price や role など設定してはいけないフィールドを設定できてしまうことです。既知のフィールドだけを許可して防ぎます。' },
        { q: 'URL 内の不正な id には 400 と 500 のどちら?', a: '400(形式は正しいが存在しない場合は 404)です。500 はサーバーの失敗を意味します。無効な入力はクライアント側の問題で、データベースに届く前に捕まえるべきです。' }
      ]
    },
    'async-errors': {
      facts: [
        ['エラーハンドラー', '4つの引数 <code>(err, req, res, next)</code> を持つミドルウェア。すべてのルートの後に登録します'],
        ['next(err)', '通常のミドルウェアをすべて飛ばしてエラーハンドラーへ進みます'],
        ['Express 5', 'async ハンドラーでの reject された Promise や throw は、自動的に <code>next(err)</code> に渡されます'],
        ['Express 4', '捕まえられるのは同期の throw だけ。非同期エラーには try/catch + next(err) かラッパーが必要です'],
        ['unhandledRejection', 'Node 15 以降、未処理の Promise の reject は既定でプロセスをクラッシュさせます']
      ],
      pitfalls: [
        '<code>err.stack</code> やデータベースの生のメッセージをクライアントに送る。',
        '引数が3つのエラーハンドラー:Express は普通のミドルウェアとして扱います。',
        'エラーを捕まえて <code>{ ok: false }</code> 付きの 200 を返し、障害を監視から隠してしまう。',
        '原因不明のエラーで壊れた状態になったプロセスを動かし続ける。'
      ],
      uses: [
        'status フィールドを持つ独自のエラークラス(NotFound、Conflict、ValidationError)。',
        '5xx エラーをリクエストID付きでエラートラッカーに送る。',
        '全エンドポイントで一貫した JSON エラー形式。例:RFC 9457 “problem details”。'
      ],
      interview: [
        { q: 'async のルートハンドラーのエラーは、どうやってエラーハンドラーに届きますか?', a: 'Express 5 では、ハンドラーが返した Promise が reject されると自動的に next(err) に渡されます。Express 4 では自分で捕まえて next(err) を呼ぶ必要があり、小さなラッパーを使うことが多いです。' },
        { q: '運用上のエラーとプログラマーのエラーの違いは?', a: '運用上のエラーは想定内の失敗(見つからない、無効な入力、タイムアウト)で、処理して 4xx や 5xx を返します。プログラマーのエラーはバグ(TypeError)で、ログに残して 500 を返し、コードを修正します。' },
        { q: 'Node プロセスはキャッチされない例外で終了すべきですか?', a: 'はい。ログに残し、新しい処理の受け付けを止めて終了し、プロセスマネージャーやオーケストレーターにクリーンなプロセスを再起動させます。原因不明のエラー後の状態は信頼できません。' }
      ]
    },
    'env-config': {
      facts: [
        ['process.env', '環境変数のオブジェクト。値はすべて文字列か undefined です'],
        ['--env-file', '<code>node --env-file=.env app.js</code> で .env ファイルを読み込みます(Node 20.6+)。以前は dotenv パッケージがこれを担っていました'],
        ['Twelve-Factor の設定', 'デプロイごとに変わる設定は、コードから分けて環境変数に保存します'],
        ['NODE_ENV', '本番では慣例的に “production”。Express や多くのライブラリはこの値で動作を変えます'],
        ['シークレットストア', 'シークレットを管理し、実行時に注入するマネージドサービス(クラウドのシークレットマネージャー、Vault)']
      ],
      pitfalls: [
        '.env をコミットしたり、シークレットを Docker イメージに入れたりする。',
        'コードのあちこちで <code>process.env.X</code> を読むため、値の不足が遅れて、原因から離れた場所で発覚する。',
        '<code>"false"</code> や <code>"0"</code> を false として扱う:空でない truthy な文字列です。',
        'シークレットを含む config オブジェクト全体をログに出す。'
      ],
      uses: [
        '一度だけ検証して凍結したオブジェクトをエクスポートする設定モジュール。',
        '1つのビルドで、ローカル、ステージング、本番ごとに異なるデータベース URL とログレベル。',
        'コードを変更せずに環境ごとに有効化するフィーチャーフラグ。'
      ],
      interview: [
        { q: 'なぜ設定をコードの外に置くのですか?', a: '同じテスト済みのビルドをどこでも動かせ、シークレットが git に入らず、設定を変えるのにコード変更や再ビルドが不要になるからです。' },
        { q: '設定が不足しているとき、なぜ起動時に失敗させるのですか?', a: '設定の欠けたデプロイが分かりやすいメッセージとともにすぐ止まり、旧バージョンが動き続けるからです。そうしないと、後でどこかのリクエストで分かりにくいエラーとともに失敗します。' },
        { q: '本番環境ではシークレットをどう扱いますか?', a: 'シークレットストアに保管し、実行時に環境変数かマウントしたファイルとして注入し、ローテーションし、読める人を制限し、決してログに出したりイメージに焼き込んだりしません。' }
      ]
    }
  });
})();
