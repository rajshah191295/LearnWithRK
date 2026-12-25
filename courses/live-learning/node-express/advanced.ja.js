/* Node.js & Express APIs track — Advanced (level 'adv'): auth with sessions and JWT, rate limiting,
 * structured logs with request ids, streaming and worker threads.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses NXL.scene from core.js: every step paints its full end state.
 * Numbers on stage come from the fixed data in each lesson; a check throws if they drift.
 * Every class and id starts with nx-c- (CSS: advanced.css + shared nx- pieces in core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var scene = NXL.scene, note = NXL.note, moral = NXL.moral;
  var S = [];
  var term = function (hd, lines) { return '<div class="hd">' + hd + '</div>' + lines.join('\n'); };
  var b64url = function (s) { return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };

  /* ======================= 1. Sessions & JWT ======================= */
  var JW_IAT = 1767225600;                      /* 2026-01-01 00:00:00 UTC */
  var JW_TTL = 15 * 60;
  var JW_PAY = { sub: 7, role: 'staff', iat: JW_IAT, exp: JW_IAT + JW_TTL };
  var JW_HDR = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  var JW_P64 = b64url(JSON.stringify(JW_PAY));
  var JW_BAD = b64url(JSON.stringify({ sub: 7, role: 'admin', iat: JW_IAT, exp: JW_IAT + JW_TTL }));
  if (JW_HDR !== 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9' || JW_PAY.exp - JW_PAY.iat !== 900 || JW_P64 === JW_BAD ||
    JSON.parse(atob(JW_P64.replace(/-/g, '+').replace(/_/g, '/'))).role !== 'staff') throw new Error('jwt-sessions: data');
  var jwShort = function (s) { return s.slice(0, 10) + '…'; };
  var jwDec = function (role, bad) {
    return term('ペイロード · 誰でもデコード可能', ['{ "sub": 7,', '  "role": ' + (bad ? '<em>"' + role + '"</em>' : '"' + role + '"') + ',', '  "iat": ' + JW_PAY.iat + ',', '  "exp": ' + JW_PAY.exp + ' }  <i>iat + ' + JW_TTL / 60 + ' 分</i>']);
  };
  var jw = scene('nx-c-jw-', {
    lh: [20, 10, '<b>A · セッション</b>: サーバーが覚えておく', { cls: 'label' }],
    rh: [410, 10, '<b>B · JWT</b>: クライアントが署名付きの証明を持つ', { cls: 'label' }],
    br: [20, 40, 'ブラウザー', { w: 120, h: 50, cls: 'nx-box', tone: 'gray' }],
    sv: [230, 40, 'API', { w: 150, h: 50, cls: 'nx-box', tone: 'blue' }],
    st: [230, 120, 'セッションストア<small>例: Redis</small>', { w: 150, h: 56, cls: 'nx-box', tone: 'purple' }],
    ck: [20, 120, 'cookie sid=k3Jx…Qw', { w: 190, h: 30, cls: 'nx-row', tone: 'amber' }],
    ckf: [20, 156, 'httpOnly · Secure · SameSite', { w: 190, h: 26, cls: 'nx-row', tone: 'gray' }],
    sr: [230, 190, 'k3Jx… → user 7', { w: 150, h: 30, cls: 'nx-row', tone: 'purple' }],
    t0: [410, 40, jwShort(JW_HDR), { w: 110, h: 32, cls: 'nx-row', tone: 'red' }],
    t1: [526, 40, jwShort(JW_P64), { w: 130, h: 32, cls: 'nx-row', tone: 'purple' }],
    t2: [662, 40, 'Hk2v9…', { w: 118, h: 32, cls: 'nx-row', tone: 'blue' }],
    tl: [410, 78, 'header · payload · signature', { cls: 'label' }],
    dec: [410, 102, jwDec('staff'), { w: 370, h: 114, cls: 'nx-term' }],
    ver: [410, 224, 'verify: 署名が一致 ✓', { w: 370, h: 30, cls: 'nx-row', tone: 'green' }],
    note: note(20, 272, 760),
    moral: moral('セッションは失効させやすく、JWT は照会なしでスケールします。どちらも有効期間は短く')
  }, {}, [
    { l: [0, 10], s: 'ログイン後、API は以降のすべてのリクエストでユーザーを識別する必要があります。よく使われる方法は<b>セッション</b>と<b>トークン</b>の2つです。',
      on: 'lh rh br sv note', x: { note: 'HTTP はステートレスなので、各リクエストが送り主を証明しなければなりません。証明は、サーバー上のデータを指す参照か、署名されたデータそのものです。' } },
    { l: [1, 2, 3, 4, 5, 6], s: '<b>セッション</b>: ログイン時に API は長い<b>ランダムな ID</b> を作り、その下に { userId: 7 } を保存して、ID を<b>Cookie</b> で返します。',
      on: 'lh rh br sv st ck ckf sr note', g: 'ck', p: [['sv', 'br', 'Set-Cookie']], x: { note: '<b>httpOnly</b>: ページのスクリプトから読めません。<b>Secure</b>: HTTPS のみ。<b>SameSite</b>: ほとんどのクロスサイトリクエストでは送信されません。' }, t: { note: 'amber' } },
    { l: [4], s: 'リクエストのたびにブラウザが自動で Cookie を送ります。API はストアで ID を引き、<b>ユーザー 7</b> を見つけます。',
      on: 'lh rh br sv st ck ckf sr note', g: 'sr', p: [['br', 'sv', 'sid'], ['sv', 'st', 'get']], x: { note: '代償として、リクエストごとにストアの照会が1回必要で、すべての API インスタンスが同じストアにアクセスできなければなりません。' }, t: { note: 'purple' } },
    { l: [8], s: 'ログアウト、パスワード変更、アカウント停止のときは<b>エントリを削除</b>するだけで、次のリクエストから拒否されます。失効は即時です。',
      on: 'lh rh br sv st ck ckf note', g: 'st', t: { ck: 'red', note: 'green' }, x: { ck: 'sid=k3Jx…Qw → 401', note: '実データがサーバーの外に出ないので、サーバーが主導権を持ち続けます。' } },
    { l: [11, 12], s: '<b>JWT</b>: API は小さな JSON ペイロードに署名します。トークンは <b>header.payload.signature</b> の形で、各部分は base64url でエンコードされています。',
      on: 'lh rh br sv t0 t1 t2 tl note', g: 't0 t1 t2', x: { note: '署名は、ヘッダーとペイロードをサーバーの秘密鍵で HMAC-SHA256 したもの（HS256）か、秘密鍵による RSA/EC 署名です。' } },
    { l: [12], s: 'Base64url は<b>エンコードであって暗号化ではありません</b>。トークンを持つ人は誰でもペイロードを読めるので、入れるのは ID やロールだけにし、秘密情報は決して入れません。',
      on: 'lh rh br sv t0 t1 t2 tl dec note', g: 't1', t: { note: 'amber' }, x: { note: '<b>exp</b> は ' + JW_TTL / 60 + ' 分後（<b>iat</b> が起点）です。時刻は 1970 年からの秒数（Unix 時間）で表します。' } },
    { l: [13, 14, 15], s: '<b>jwt.verify</b> は秘密鍵で署名を再計算し、<b>exp</b> を確認します。ストアの照会は不要なので、どのインスタンスでも検証できます。',
      on: 'lh rh br sv t0 t1 t2 tl dec ver note', g: 'ver', t: { note: 'green' }, x: { note: 'そのため JWT は多数のサービスやモバイルクライアントに向いています。鍵を持つ側なら、共有のセッションストアなしで検証できます。' } },
    { l: [15, 16], s: '誰かがペイロードを <b>role: "admin"</b> に書き換えたとします。署名が一致しなくなるので verify は例外を投げ、API は <b>401</b> を返します。',
      on: 'lh rh br sv t0 t1 t2 tl dec ver note', g: 'ver', t: { t1: 'red', ver: 'red', note: 'red' },
      x: { t1: jwShort(JW_BAD), dec: jwDec('admin', true), ver: 'verify: 署名の不一致 → 401', note: '署名付きとは、改ざんが検出できるということです。検証時にはアルゴリズムも固定し、トークン側に弱い方式を選ばせないようにします。' } },
    { l: [11], s: '落とし穴: 盗まれた JWT は <b>exp</b> まで有効なままです。セッションのように「削除」はできません。',
      on: 'lh rh br sv st t0 t1 t2 tl dec ver note', g: 'dec', t: { note: 'amber' }, x: { note: 'そのため、アクセストークンは短命にし（ここでは ' + JW_TTL / 60 + ' 分）、失効させられるサーバー側の<b>リフレッシュトークン</b>で更新するか、拒否リストを用意します。' } },
    { l: [0, 10], s: '単一ドメインのブラウザアプリならセッションのほうがシンプルで安全です。複数のサービスやブラウザ以外のクライアントなら、短命の JWT を使います。',
      on: 'lh rh br sv st ck ckf sr t0 t1 t2 tl ver moral', wait: 4200 }
  ]);
  S.push({
    level: 'adv', id: 'jwt-sessions', title: '認証: セッション vs JWT', pillar: 'セキュリティ', file: 'auth.js',
    tag: '<b>セッション</b>は、ユーザーデータをサーバー側に置き、ランダムな Cookie の ID で参照します。<b>JWT</b> は、クライアントが持ち運ぶ署名付き（暗号化はされていない）データです。どちらも「このリクエストを送ったのは誰か」に答えます。',
    code: [
      '// A) session: random id in a cookie, data on the server',
      "app.post('/login', async (req, res) => {",
      '  const user = await checkPassword(req.body);',
      "  const sid = crypto.randomBytes(32).toString('base64url');",
      '  await store.set(sid, { userId: user.id }, { ttl: 3600 });',
      "  res.cookie('sid', sid, { httpOnly: true, secure: true, sameSite: 'lax' });",
      '  res.sendStatus(204);',
      '});',
      '// logout or ban: store.del(sid), gone at once',
      '',
      '// B) JWT: signed claims the client carries',
      "const token = jwt.sign({ sub: user.id, role: 'staff' }, SECRET, { expiresIn: '15m' });",
      '// header.payload.signature: base64url, signed, NOT encrypted',
      'function requireAuth(req, res, next) {',
      "  const [, t] = (req.get('authorization') ?? '').split(' ');",
      "  try { req.user = jwt.verify(t, SECRET, { algorithms: ['HS256'] }); next(); }",
      "  catch { res.status(401).json({ error: 'invalid or expired token' }); }",
      '}'
    ].join('\n'),
    html: jw.html,
    steps: jw.steps
  });

  /* ======================= 2. Rate limiting ======================= */
  var RL_CAP = 5, RL_RATE = 1;                                   /* bucket size, tokens per second */
  var RL_T = [0, 0, 0, 0, 0, 0, 0.5, 1, 1.2, 3];                 /* request times in seconds */
  var RL_SIM = (function () {
    var tokens = RL_CAP, last = 0, out = [];
    RL_T.forEach(function (t) {
      tokens = Math.min(RL_CAP, tokens + (t - last) * RL_RATE); last = t;
      var ok = tokens >= 1 - 1e-9;
      if (ok) tokens -= 1;
      out.push([t, ok, Math.round(tokens * 10) / 10]);
    });
    return out;
  })();
  var RL_OK = RL_SIM.filter(function (r) { return r[1]; }).length;
  var RL_INST = 3;
  if (RL_OK !== 7 || RL_SIM.map(function (r) { return r[1] ? 1 : 0; }).join('') !== '1111100101' || RL_SIM[9][2] !== 1 || RL_CAP * RL_INST !== 15) throw new Error('rate-limiting: data');
  var rlLine = function (k) {
    var r = RL_SIM[k];
    return 't=' + r[0].toFixed(1) + 's  GET /search  ' + (r[1] ? '<b>200</b>' : '<em>429</em>') + '  <i>残りトークン ' + r[2].toFixed(1) + '</i>';
  };
  var rlLog = function (from, to) { var out = []; for (var k = from; k < to; k++) out.push(rlLine(k)); return term('アクセスログ · キー = API キー ak_77', out); };
  var rlDots = function (n) { var s = ''; for (var k = 0; k < RL_CAP; k++) s += k < n ? '●' : '○'; return '<span style="font-size:22px;letter-spacing:4px">' + s + '</span>'; };
  var rl = scene('nx-c-rl-', {
    ca: [20, 14, 'アプリ · Aiko<small>2 リクエスト / 分</small>', { w: 170, h: 56, cls: 'nx-box', tone: 'green' }],
    cb: [20, 84, 'スクリプト ak_77<small>50 リクエスト / 秒</small>', { w: 170, h: 56, cls: 'nx-box', tone: 'red' }],
    lim: [230, 46, 'リミッター<small>ミドルウェア</small>', { w: 130, h: 60, cls: 'nx-box', tone: 'purple' }],
    api: [400, 46, 'API', { w: 110, h: 60, cls: 'nx-box', tone: 'blue' }],
    bk: [550, 14, '<div class="hd">トークンバケット</div><small>最大 ' + RL_CAP + ' · 毎秒 +' + RL_RATE + '</small>', { w: 230, h: 126, cls: 'nx-box', tone: 'amber' }],
    tk: [566, 86, rlDots(RL_CAP), { w: 198, h: 40, cls: 'nx-row', tone: 'amber' }],
    w0: [20, 160, 'ウィンドウ 10:00–10:01 · 10:00:59 に 5 件', { w: 370, h: 32, cls: 'nx-row', tone: 'amber' }],
    w1: [20, 198, 'ウィンドウ 10:01–10:02 · 10:01:00 に 5 件', { w: 370, h: 32, cls: 'nx-row', tone: 'amber' }],
    w2: [20, 236, '2 秒間に 10 リクエスト、すべて許可', { w: 370, h: 32, cls: 'nx-row', tone: 'red' }],
    log: [20, 160, rlLog(0, 0), { w: 470, h: 222, cls: 'nx-term' }],
    i0: [230, 150, 'インスタンス 1 · カウント 5', { w: 260, h: 30, cls: 'nx-row', tone: 'blue' }],
    i1: [230, 186, 'インスタンス 2 · カウント 5', { w: 260, h: 30, cls: 'nx-row', tone: 'blue' }],
    i2: [230, 222, 'インスタンス 3 · カウント 5', { w: 260, h: 30, cls: 'nx-row', tone: 'blue' }],
    rd: [20, 186, 'Redis · 共有カウンター 1 つ', { w: 190, h: 30, cls: 'nx-row', tone: 'green' }],
    note: note(510, 160, 270),
    moral: moral('キーごとに共有ストアで制限し、Retry-After 付きの 429 を返し、ログインは厳しく')
  }, {}, [
    { l: [0, 1, 2, 3, 4, 5, 6, 7], s: 'あるスクリプトが1つの API キーで<b>毎秒 50 リクエスト</b>を送ってきます。制限がなければ、他のすべてのユーザーのリクエストまで遅くなります。',
      on: 'ca cb lim api note', g: 'cb', t: { note: 'red' }, x: { note: 'レートリミッターはルートの前に置くミドルウェアです。<b>キー</b>（API キー、ユーザー ID、IP）ごとにリクエストを数えます。' } },
    { l: [1, 2], s: '最も単純なリミッターは<b>固定ウィンドウ</b>です。キーごとに1分間のリクエストを数え、 ' + RL_CAP + '件を超えたら拒否し、1分が終わるとリセットします。',
      on: 'ca cb lim api w0 w1 note', g: 'w0', x: { note: '安価で簡単です。キーとウィンドウごとにカウンターが1つあるだけです。' } },
    { l: [1, 2], s: 'しかしクライアントは、あるウィンドウの終わりに ' + RL_CAP + ' 件、次のウィンドウの始めに ' + RL_CAP + ' 件を送れます。結果は<b>2 秒間に' + 2 * RL_CAP + ' 件のリクエスト</b>になります。',
      on: 'ca cb lim api w0 w1 w2 note', g: 'w2', t: { note: 'amber' }, x: { note: 'スライディングウィンドウやトークンバケットなら、この境界の偏りをならせます。' } },
    { l: [1, 2], s: '<b>トークンバケット</b>は最大 ' + RL_CAP + ' 個のトークンを保持し、毎秒 ' + RL_RATE + ' 個ずつ補充します。リクエストごとに1個を消費し、トークンがなければ処理されません。',
      on: 'ca cb lim api bk tk log note', g: 'bk', x: { tk: rlDots(RL_CAP), note: 'バケットのサイズが短いバーストを許し、補充レートが長期的な平均を決めます。' } },
    { l: [5, 6], s: 't = 0 でスクリプトが6件のリクエストを送ります。5件が5個のトークンを使い、6件目は <b>Retry-After: 1</b> 付きの <b>429 Too Many Requests</b> を受け取ります。',
      on: 'ca cb lim api bk tk log note', g: 'log', t: { tk: 'red', note: 'red' }, p: [['cb', 'lim', '×6']], x: { tk: rlDots(0), log: rlLog(0, 6), note: 'Retry-After は、行儀のよいクライアントに、連打せず何秒待てばよいかを伝えます。' } },
    { l: [1, 2], s: 'トークンは毎秒 ' + RL_RATE + ' 個ずつ戻ります。0.5 秒ではまだ半分しかなく（429）、1.0 秒で1個になり（200）、1.2 秒ではまたゼロです。',
      on: 'ca cb lim api bk tk log note', g: 'tk', t: { note: 'amber' }, x: { tk: rlDots(0), log: rlLog(0, 9), note: 'クライアントは、バケットのレートである毎秒約1リクエストに抑えられます。' } },
    { l: [1, 2], s: '間を置いた t = 3 s には、トークンが2個たまっています。結果は<b>' + RL_OK + ' 件許可 / ' + (RL_T.length - RL_OK) + ' 件制限</b>で、Aiko のアプリは何も気づきません。',
      on: 'ca cb lim api bk tk log note', g: 'ca', t: { note: 'green' }, x: { tk: rlDots(1), log: rlLog(0, 10), note: '静かなクライアントのバケットはいつも満タンです。遅くなるのは大量のリクエストだけです。' } },
    { l: [3, 4], s: '<b>' + RL_INST + ' 台のインスタンス</b>がそれぞれメモリ上で数えると、スクリプトは ' + RL_INST + ' × ' + RL_CAP + ' = <b>' + RL_CAP * RL_INST + '</b> 件のリクエストを通せてしまいます。<b>共有ストア</b>を使いましょう。',
      on: 'ca cb lim api i0 i1 i2 rd note', g: 'rd', t: { note: 'purple' }, x: { note: 'アトミックなインクリメントと有効期限を備えた Redis がよく使われます。そうすれば、どのインスタンスが応答しても制限は同じです。' } },
    { l: [9, 10, 11, 12, 13], s: '<b>キー</b>は慎重に選び、<b>ログインは厳しく</b>します。アカウントごと・IP ごとに15分あたり数回までにすれば、パスワードの推測を遅らせられます。',
      on: 'ca cb lim api note', g: 'lim', t: { note: 'amber' }, x: { note: 'ロードバランサーの背後では、<code>trust proxy</code> を設定して実際のクライアント IP を取得します。オフィスやモバイル回線では IP を共有することがあるので、使えるならユーザーキーや API キーを優先します。' } },
    { l: [0, 9], s: 'リミッターは、1つの騒がしいクライアントから他の全員を守ります。',
      on: 'ca cb lim api bk tk moral', x: { tk: rlDots(1) }, wait: 4000 }
  ]);
  S.push({
    level: 'adv', id: 'rate-limiting', title: 'レート制限', pillar: '保護', file: 'limits.js',
    tag: 'リクエストを<b>キーごと</b>に数え、超過分は <b>429</b> で拒否します。<b>トークンバケット</b>は短いバーストを許しつつ一定のレートを保ち、<b>共有ストア</b>を使えば複数インスタンスでもカウントが正しくなります。',
    code: [
      "const { rateLimit } = require('express-rate-limit');",
      'const api = rateLimit({',
      '  windowMs: 60_000, limit: 300,          // per key per minute',
      "  keyGenerator: (req) => req.get('x-api-key') ?? req.ip,",
      '  store: new RedisStore({ /* shared by every instance */ }),',
      "  standardHeaders: 'draft-8',            // RateLimit headers",
      '});',
      "app.use('/api', api);                    // 429 + Retry-After when over",
      '',
      'const login = rateLimit({',
      '  windowMs: 15 * 60_000, limit: 5,       // 5 tries per 15 min',
      '  skipSuccessfulRequests: true,',
      '});',
      "app.post('/login', login, loginHandler);"
    ].join('\n'),
    html: rl.html,
    steps: rl.steps
  });

  /* ======================= 3. Logs & request ids ======================= */
  /* request id, level, message — the order lines reach the log while three requests run at once */
  var LG_IDS = ['a1f3', 'b7c0', 'c9e2'];
  var LG = [
    [0, 'info', 'POST /orders received'], [1, 'info', 'POST /orders received'], [0, 'info', 'charging card'],
    [2, 'info', 'GET /menu received'], [1, 'info', 'charging card'], [2, 'info', 'done 200 3ms'],
    [0, 'info', 'done 201 120ms'], [1, 'error', 'payment failed: card declined'], [1, 'warn', 'done 402 840ms']
  ];
  var LG_TONE = ['blue', 'amber', 'green'];
  var LG_B = LG.filter(function (l) { return l[0] === 1; });
  if (LG.length !== 9 || LG_B.length !== 4 || LG.filter(function (l) { return l[1] === 'error'; }).length !== 1 || LG_B[3][2].indexOf('402') < 0) throw new Error('request-logging: data');
  var lgCol = function (k) { return '<span style="color:var(--' + LG_TONE[k] + ')">' + LG_IDS[k] + '…</span>'; };
  var lgLvl = function (v) { return v === 'error' ? '<em>error</em>' : v === 'warn' ? '<u>warn </u>' : '<i>info </i>'; };
  var lgPlain = term('console.log', LG.map(function (l) { return l[2]; }));
  var lgJson = function (withId, only) {
    return term(only === undefined ? 'JSON 行' : 'filter reqId = ' + LG_IDS[only] + '…', LG.filter(function (l) { return only === undefined || l[0] === only; }).map(function (l) {
      return '{' + lgLvl(l[1]) + (withId ? ' ' + lgCol(l[0]) : '') + ' "' + l[2] + '" }';
    }));
  };
  var lg = scene('nx-c-lg-', {
    log: [20, 14, lgPlain, { w: 500, h: 236, cls: 'nx-term' }],
    hdr: [540, 14, '<div class="hd">レスポンスヘッダー</div>x-request-id: ' + LG_IDS[1] + '…', { w: 240, h: 62, cls: 'nx-term' }],
    svc: [540, 90, 'orders → payments<small>x-request-id を転送</small>', { w: 240, h: 56, cls: 'nx-box', tone: 'purple' }],
    red: [20, 14, term('マスク済み', ['{ "req": { "headers": {', '    "authorization": <u>"[Redacted]"</u> } },', '  "body": { "password": <u>"[Redacted]"</u> } }']), { w: 500, h: 110, cls: 'nx-term' }],
    lv: [20, 136, term('本番環境のログレベル', ['<i>debug</i>  オフ: 多すぎる上、データを含むことも', '<i>info </i>  リクエストごとに1行: ステータス + ms', '<u>warn </u>  異常だが処理済み（4xx の急増、リトライ）', '<em>error</em>  人の対応が必要: 5xx、決済失敗']), { w: 500, h: 114, cls: 'nx-term' }],
    note: note(20, 266, 760),
    moral: moral('イベントごとに JSON 1行、リクエストごとに ID 1つ、ログに秘密情報は残さない')
  }, {}, [
    { l: [17], s: '3つのリクエストが同時に実行され、<b>console.log</b> の行が入り混じります。決済が失敗しましたが、<b>誰の</b>決済でしょうか？',
      on: 'log note', t: { note: 'red' }, x: { note: '忙しいサーバーでは何百ものリクエストが重なります。プレーンテキストの行では切り分けられません。' } },
    { l: [0, 2], s: '代わりに <b>JSON 行</b>でログを出します。各行はレベル、時刻、フィールドを持つオブジェクトなので、機械で検索や集計ができます。',
      on: 'log note', x: { log: lgJson(false), note: 'pino のようなライブラリは、1行に1つの JSON オブジェクトを高速に書き出します。ログ基盤がそのフィールドをインデックス化します。' } },
    { l: [5, 6, 7], s: '最初のミドルウェアで各リクエストに <b>ID</b> を付けます。呼び出し元の <b>X-Request-Id</b> を再利用するか、<b>crypto.randomUUID()</b> で作り、レスポンスでも返します。',
      on: 'log hdr note', g: 'hdr', x: { log: lgJson(false), note: 'ID を返しておけば、ユーザーやサポート担当者が「注文に失敗しました、ID は b7c0…」と伝えられます。' }, t: { note: 'purple' } },
    { l: [8], s: '<b>子ロガー</b>がすべての行にその ID を刻みます。これで各行がどのリクエストのものか分かります。',
      on: 'log hdr note', g: 'log', x: { log: lgJson(true), note: '先ほどと同じ行に、reqId フィールド（色付き）が加わりました。' }, t: { note: 'green' } },
    { l: [11, 14, 15, 16, 17], s: '<b>chargeCard</b> はコードの奥深くで req オブジェクトなしに動きます。<b>AsyncLocalStorage</b> が、そのリクエストのすべての await を通してロガーを運びます。',
      on: 'log hdr note', x: { log: lgJson(true), note: '<code>als.run(store, next)</code> でコンテキストを開始し、同じリクエストの非同期チェーン内なら後のどこでも <code>als.getStore()</code> がそれを返します。' }, t: { note: 'purple' } },
    { l: [10], s: '<b>reqId = b7c0…</b> で絞り込むと、1つのリクエストの経緯が現れます: 受信、決済処理、<b>拒否</b>、840 ms 後に 402 で完了。',
      on: 'log hdr note', g: 'log', t: { note: 'green' }, x: { log: lgJson(true, 1), note: '完了の行にはステータスと所要時間が入るので、同じログで「何が遅いか」も分かります。' } },
    { l: [6, 7], s: 'ID を下流のすべての呼び出しに渡します。payments も同じ ID でログを出すので、1回の検索でリクエストを<b>サービスをまたいで</b>追えます。',
      on: 'log hdr svc note', g: 'svc', x: { log: lgJson(true, 1), note: 'これが分散トレーシングの考え方で、OpenTelemetry はトレース ID でこれを標準化しています。' }, t: { note: 'purple' } },
    { l: [2], s: 'ログはコピーされ、何か月も保存されます。書き込む前に、トークン、パスワード、個人データを<b>マスク</b>します。',
      on: 'red lv note', g: 'red', t: { note: 'amber' }, x: { note: 'カード番号、トークン、パスワードはログに入れてはいけません。個人データは、プライバシー規定のもと目的に必要な分だけにします。' } },
    { l: [10], s: '<b>レベル</b>は意図して使い分けます。error は誰かが確認すべきもの、warn は傾向を見るもの、info はリクエストごとに1行です。',
      on: 'red lv note', g: 'lv', x: { note: 'アラートは単発の行ではなく、エラー率やレイテンシーで発報します。' } },
    { l: [5, 8, 11], s: '構造化され、タグ付けされ、安全なログなら、「何かが失敗した」が「このリクエストがここで、この理由で失敗した」に変わります。',
      on: 'log hdr svc moral', x: { log: lgJson(true, 1) }, wait: 4000 }
  ]);
  S.push({
    level: 'adv', id: 'request-logging', title: 'ログとリクエスト ID', pillar: 'オブザーバビリティ', file: 'logging.js',
    tag: '<b>構造化された JSON ログ</b>を書き、すべてのリクエストに <b>ID</b> を付け、<b>AsyncLocalStorage</b> で非同期コード全体に運びます。そうすれば1回の検索で、1つのリクエストの全体像が分かります。',
    code: [
      "const pino = require('pino');",
      "const { AsyncLocalStorage } = require('node:async_hooks');",
      "const logger = pino({ redact: ['req.headers.authorization', '*.password'] });",
      'const als = new AsyncLocalStorage();',
      '',
      'app.use((req, res, next) => {',
      "  const id = req.get('x-request-id') ?? crypto.randomUUID();",
      "  res.set('x-request-id', id);",
      '  const log = logger.child({ reqId: id });',
      '  const t0 = performance.now();',
      "  res.on('finish', () => log.info({ status: res.statusCode, ms: Math.round(performance.now() - t0) }, 'done'));",
      '  als.run({ log }, next);',
      '});',
      '',
      '// deep inside any service, no req needed:',
      'const log = () => als.getStore()?.log ?? logger;',
      'async function chargeCard(order) {',
      "  log().info({ orderId: order.id }, 'charging card');",
      '}'
    ].join('\n'),
    html: lg.html,
    steps: lg.steps
  });

  /* ======================= 4. Streams & worker threads ======================= */
  var SW_FILE = 800, SW_LIMIT = 1024, SW_USERS = 3, SW_CHUNK = 64;   /* MB, MB, people, KiB */
  var SW_CPU = 300, SW_LIGHT = 2, SW_ARR = [50, 100, 150];           /* ms */
  var SW_DONE = SW_ARR.map(function (t, k) { return SW_CPU + SW_LIGHT * (k + 1); });
  var SW_LAT = SW_ARR.map(function (t, k) { return SW_DONE[k] - t; });
  if (SW_FILE * SW_USERS !== 2400 || SW_FILE * SW_USERS <= SW_LIMIT || SW_LAT.join() !== '252,204,156' || SW_CHUNK * 1024 !== 65536) throw new Error('streams-workers: data');
  var SW_PX = 1.6;                                                    /* px per ms on the timeline */
  var swSeg = function (from, ms, tone, label) {
    return '<span class="nx-a-seg ' + tone + '" style="left:' + Math.round(from * SW_PX) + 'px;width:' + Math.max(6, Math.round(ms * SW_PX)) + 'px">' + (label || '') + '</span>';
  };
  var swLane = function (segs) { return '<div class="nx-a-tl" style="width:' + Math.round(400 * SW_PX) + 'px">' + segs + '</div>'; };
  var SW_MAIN = swLane(swSeg(0, SW_CPU, 'red', '画像リサイズ · ' + SW_CPU + ' ms') + SW_DONE.map(function (d) { return swSeg(d - SW_LIGHT, SW_LIGHT, 'green'); }).join(''));
  var SW_MAIN_OK = swLane(SW_ARR.map(function (t) { return swSeg(t, SW_LIGHT, 'green'); }).join(''));
  var SW_WORK = swLane(swSeg(0, SW_CPU, 'purple', 'ワーカー: リサイズ · ' + SW_CPU + ' ms'));
  var swMem = function (mb) { return Math.min(100, Math.round(100 * mb / SW_LIMIT)) + '%'; };
  var sw = scene('nx-c-sw-', {
    ml: [20, 14, 'コンテナのメモリ · 上限 ' + SW_LIMIT + ' MB', { cls: 'label' }],
    mem: [20, 38, '<span class="nx-bar" style="height:18px"><i id="nx-c-sw-mb"></i></span>', { w: 500, tone: 'red' }],
    mv: [540, 32, '', { w: 240, h: 30, cls: 'nx-row', tone: 'gray' }],
    fl: [20, 80, 'orders.csv<small>' + SW_FILE + ' MB</small>', { w: 140, h: 56, cls: 'nx-box', tone: 'gray' }],
    buf: [200, 80, 'ファイル全体がメモリ上に', { w: 170, h: 56, cls: 'nx-box', tone: 'red' }],
    ch: [200, 80, SW_CHUNK + ' KiB のチャンク', { w: 170, h: 56, cls: 'nx-box', tone: 'green' }],
    cl: [410, 80, 'クライアントのダウンロード', { w: 140, h: 56, cls: 'nx-box', tone: 'gray' }],
    bp: [200, 146, '一時停止: クライアントが遅い', { w: 350, h: 28, cls: 'nx-row', tone: 'amber' }],
    l0: [20, 190, 'メインスレッド', { cls: 'label' }],
    t0: [120, 184, SW_MAIN, { w: 640 }],
    l1: [20, 232, 'ワーカースレッド', { cls: 'label' }],
    t1: [120, 226, SW_WORK, { w: 640 }],
    ar: [120, 266, SW_ARR.map(function (t, k) { return '<span class="nx-tag amber" style="position:absolute;left:' + Math.round(t * SW_PX - 14) + 'px">GET ' + (k + 1) + '</span>'; }).join(''), { w: 640, h: 26 }],
    lat: [540, 80, '', { w: 240, h: 56, cls: 'nx-box', tone: 'gray' }],
    note: note(20, 306, 760),
    moral: moral('大きなデータはストリームで流し、重い CPU 処理はメインスレッドから逃がす: イベントループを空けておく')
  }, {}, [
    { l: [4, 5, 6], s: 'エクスポート処理は readFile で<b>' + SW_FILE + ' MB</b> の CSV 全体を読み込んでから送信します。リクエスト<b>ごと</b>に、ファイルサイズ分メモリが増えます。',
      on: 'ml mem mv fl buf cl note', g: 'buf', w: { mb: swMem(SW_FILE) }, t: { mv: 'amber', note: 'amber' }, x: { mv: 'エクスポート 1 件 · ' + SW_FILE + ' MB', note: 'readFile は、最初の1バイトを送る前に巨大な Buffer を1つ作ります。' } },
    { l: [6], s: '<b>' + SW_USERS + '</b> 人が同時にエクスポートすると ' + SW_USERS + ' × ' + SW_FILE + ' = <b>' + SW_FILE * SW_USERS + ' MB</b> となり、上限の ' + SW_LIMIT + ' MB を超えます。コンテナは<b>強制終了</b>されます（メモリ不足）。',
      on: 'ml mem mv fl buf cl note', g: 'mem', w: { mb: swMem(SW_FILE * SW_USERS) }, t: { mv: 'red', note: 'red' }, x: { mv: SW_USERS + ' 件のエクスポート · ' + SW_FILE * SW_USERS + ' MB', note: 'そのインスタンス上の全ユーザーがリクエストを失います。エクスポートした3人だけではありません。' } },
    { l: [8, 9, 10, 11], s: '代わりにストリームを使います。<b>pipeline</b> はファイルを<b>' + SW_CHUNK + ' KiB</b> ずつのチャンクでディスクからソケットへ流します。ファイルがどれほど大きくても、メモリは一定のままです。',
      on: 'ml mem mv fl ch cl note', g: 'ch', w: { mb: '2%' }, t: { mv: 'green', mem: 'green', note: 'green' }, p: [['fl', 'ch', SW_CHUNK + ' KiB'], ['ch', 'cl', SW_CHUNK + ' KiB']], x: { mv: SW_USERS + ' 件のエクスポート · 数 MB', note: '最初のバイトがユーザーに届くのも早くなります。ファイル全体の読み込みを待つ必要はありません。' } },
    { l: [11], s: '遅いクライアントは、ディスクの読み込み速度ほど速くデータを受け取れません。<b>バックプレッシャー</b>: ソケットが「いっぱい」と伝えると、pipeline が読み込み側を<b>一時停止</b>します。',
      on: 'ml mem mv fl ch cl bp note', g: 'bp', w: { mb: '2%' }, t: { mv: 'green', mem: 'green', note: 'amber' }, x: { mv: SW_USERS + ' 件のエクスポート · 数 MB', note: 'pipeline は、どれかのストリームが失敗したりクライアントが切断したりすると、すべてのストリームを破棄するので、リソースが漏れません。' } },
    { l: [14, 15], s: '別の問題として、画像のリサイズには<b>' + SW_CPU + ' ms の CPU 時間</b>がかかります。その間、メインスレッドでは他に何も実行されません。',
      on: 'l0 t0 ar lat note', g: 't0', t: { lat: 'red', note: 'red' }, x: { lat: 'GET の遅延<small>' + SW_LAT.join(' · ') + ' ms</small>', note: '軽い GET が3件（通常 ' + SW_LIGHT + ' ms）、 ' + SW_ARR.join(', ') + ' ms に届き、リサイズが終わるまで待たされます。' } },
    { l: [14, 15], s: '本来 ' + SW_LIGHT + ' ms のリクエストが <b>' + SW_LAT[0] + ' ms</b> の遅延になります。負荷がかかるとこの待ち時間が積み重なり、ヘルスチェックがタイムアウトし始めます。',
      on: 'l0 t0 ar lat note', g: 'lat', t: { lat: 'red', note: 'amber' }, x: { lat: 'GET の遅延<small>' + SW_LAT.join(' · ') + ' ms</small>', note: 'イベントループの遅延（<code>perf_hooks.monitorEventLoopDelay</code>）を監視しましょう。まさにこの種のブロッキングが見えます。' } },
    { l: [15, 16, 17, 18], s: 'リサイズは<b>ワーカースレッド</b>で実行します。ワーカーは独自のイベントループを持つので、メインスレッドは引き続き ' + SW_LIGHT + ' ms で応答できます。',
      on: 'l0 t0 l1 t1 ar lat note', g: 't1', t: { lat: 'green', note: 'green' }, x: { t0: SW_MAIN_OK, lat: 'GET の遅延<small>' + SW_LIGHT + ' · ' + SW_LIGHT + ' · ' + SW_LIGHT + ' ms</small>', note: 'ワーカーはメインスレッドとメッセージをやり取りします。向いているのは CPU 処理で、すでにノンブロッキングな I/O には向きません。' } },
    { l: [16], s: 'ワーカーの起動には時間とメモリがかかるので、CPU コア数に合わせた<b>プール</b>を再利用します。数秒以上かかるジョブは<b>キュー</b>と別のワーカーサービスに回します。',
      on: 'l0 t0 l1 t1 ar lat note', t: { lat: 'green', note: 'purple' }, x: { t0: SW_MAIN_OK, lat: 'GET の遅延<small>' + SW_LIGHT + ' · ' + SW_LIGHT + ' · ' + SW_LIGHT + ' ms</small>', note: '<code>os.availableParallelism()</code> で妥当なプールサイズが分かります。piscina などのプールライブラリがキューイングを担当します。' } },
    { l: [9, 11, 16], s: '大きなデータはストリームで。重い CPU 処理は別スレッドへ。どちらにしても、イベントループを空けておきます。',
      on: 'ml mem mv fl ch cl l0 t0 l1 t1 moral', w: { mb: '2%' }, t: { mv: 'green', mem: 'green' }, x: { mv: SW_USERS + ' 件のエクスポート · 数 MB', t0: SW_MAIN_OK }, wait: 4000 }
  ]);
  S.push({
    level: 'adv', id: 'streams-workers', title: 'ストリームとワーカースレッド', pillar: 'パフォーマンス', file: 'heavy.js',
    tag: '大きなデータは小さなチャンクで<b>ストリーム</b>してメモリを一定に保ち、<b>CPU 負荷の高い</b>処理は<b>ワーカースレッド</b>に移して、イベントループが他の全員に応答し続けられるようにします。',
    code: [
      "const { pipeline } = require('node:stream/promises');",
      "const fs = require('node:fs');",
      "const { Worker } = require('node:worker_threads');",
      '',
      '// ✗ loads the whole 800 MB file into memory',
      "app.get('/export-bad', async (req, res) => {",
      "  res.send(await fs.promises.readFile('orders.csv'));",
      '});',
      '// ✓ 64 KiB at a time, pauses when the client is slow',
      "app.get('/export', async (req, res) => {",
      "  res.type('text/csv');",
      "  await pipeline(fs.createReadStream('orders.csv'), res);",
      '});',
      '',
      '// ✗ 300 ms of CPU on the main thread blocks everyone',
      "app.post('/thumbnail', (req, res, next) => {",
      "  const w = new Worker('./resize.js', { workerData: req.body.imageId });",
      "  w.once('message', (out) => res.json(out));   // ✓ done off-thread",
      "  w.once('error', next);",
      '});'
    ].join('\n'),
    html: sw.html,
    steps: sw.steps
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jwt-sessions': {
      facts: [
        ['セッション', 'Cookie に入れた推測不能なランダム ID。ユーザーデータはサーバー側のストアに残る'],
        ['JWT', 'JSON Web Token（RFC 7519）: base64url の header.payload.signature。署名付きだが暗号化はされない'],
        ['HS256 と RS256', 'HS256 は共有の秘密鍵1つで署名し、RS256/ES256 は秘密鍵で署名して公開鍵で検証する'],
        ['クレーム', '<code>sub</code>（誰か）、<code>exp</code>（有効期限）、<code>iat</code>（発行時刻）、<code>aud</code> / <code>iss</code>（誰向けか、誰が発行したか）'],
        ['Cookie のフラグ', '<b>httpOnly</b>（JS からアクセス不可）、<b>Secure</b>（HTTPS のみ）、<b>SameSite</b>（クロスサイト送信を制限）']
      ],
      pitfalls: [
        'JWT のペイロードに個人データや秘密情報を入れる: 誰でもデコードできる。',
        '失効させる手段のない、有効期間の長いアクセストークン。',
        'verify でアルゴリズムを固定しない、または署名なしのトークンを受け入れる。',
        '注入されたスクリプトなら誰でも読める localStorage にトークンを保存する。'
      ],
      uses: [
        'サーバーレンダリングや単一ドメインの Web アプリ: Redis に置く Cookie セッション。',
        'モバイルアプリやサービス間通信: 短命の JWT アクセストークンとリフレッシュトークン。',
        'OpenID Connect によるシングルサインオン: ID プロバイダーが署名付き ID トークンを発行する。'
      ],
      interview: [
        { q: 'セッションと JWT、どう選びますか？', a: 'セッションはシンプルで即座に失効できますが、共有ストアが必要です。JWT は照会なしで検証できるので、多数のサービスやブラウザ以外のクライアントに向いていますが、簡単には失効できないため、短い有効期限とリフレッシュトークンが必要です。' },
        { q: 'JWT は暗号化されていますか？', a: '通常はされていません。署名付き JWT（JWS）は base64url でエンコードされているだけなので、誰でもペイロードを読めます。署名が証明するのは改ざんされていないことだけです。暗号化された JWT（JWE）もありますが、あまり使われません。' },
        { q: 'JWT を使っているとき、ユーザーをどうログアウトさせますか？', a: 'クライアントのトークンを削除し、サーバー側でリフレッシュトークンを失効させ、アクセストークンの短い有効期間に任せます。即時にログアウトさせたいなら、トークン ID を期限切れまで拒否リストに入れておきます。' }
      ]
    },
    'rate-limiting': {
      facts: [
        ['429 Too Many Requests', '制限を超えたクライアントに返すステータス。<code>Retry-After</code>（秒）を付ける'],
        ['固定ウィンドウ', '時間ウィンドウごと・キーごとに数える。シンプルだが、ウィンドウの境界でバーストを許す'],
        ['スライディングウィンドウ', '直前のウィンドウに重みを付けるか、タイムスタンプを保持して、境界でのバーストをなくす'],
        ['トークンバケット', '容量 = 許容するバースト、補充レート = 長期的な平均'],
        ['RateLimit ヘッダー', 'IETF のドラフトが <code>RateLimit</code> / <code>RateLimit-Policy</code> ヘッダーを標準化し、クライアントが残りの枠を確認できるようにしている']
      ],
      pitfalls: [
        '複数インスタンスでメモリ上のカウンターを使う: 実際の制限が N 倍になる。',
        '<code>trust proxy</code> なしでプロキシの背後から IP で制限する: すべてのクライアントがロードバランサーに見える。',
        'すべてに同じ制限をかけ、ログインがメニューの閲覧と同じ枠になる。',
        '明確な 429 ではなく、500 を返したり接続を切ったりする。'
      ],
      uses: [
        '有料プラン向けの API キーごとのクォータ（例: 1分あたり 300 リクエスト）。',
        'ログインやパスワードリセットのルートで、パスワードの推測を遅らせる。',
        '高コストなエンドポイント（検索、エクスポート、AI 呼び出し）を、安価なものより厳しく保護する。'
      ],
      interview: [
        { q: '複数インスタンスで動く API のレート制限はどう実装しますか？', a: 'Redis などの共有ストアにカウンターを置き、ウィンドウごとのアトミックなインクリメントと有効期限、またはトークンバケットのスクリプトを使い、API キーかユーザー ID をキーにします。そうすれば、すべてのインスタンスが同じカウントを参照します。' },
        { q: 'トークンバケットと固定ウィンドウ、どちらにしますか？', a: '固定ウィンドウは最もシンプルですが、ウィンドウの境界でクライアントが2倍送れてしまいます。トークンバケットは決まった量のバーストを許したうえで一定のレートに保つので、クライアントにもサーバーにも滑らかです。' },
        { q: '429 を受け取ったクライアントは何をすべきですか？', a: 'Retry-After の時間だけ待ち、ジッター付きの指数バックオフでリトライし、リクエストのレートを下げます。' }
      ]
    },
    'request-logging': {
      facts: [
        ['構造化ログ', '1行に1つの JSON オブジェクトで、フィールド（level、time、msg、reqId…）を持つ。検索や集計がしやすい'],
        ['リクエスト ID', 'リクエストごとの一意な ID（<code>crypto.randomUUID()</code>）。クライアントに返し、下流にも転送する'],
        ['AsyncLocalStorage', '<code>node:async_hooks</code> のクラス。await やコールバックをまたいでリクエストごとのコンテキストを保持する'],
        ['子ロガー', '<code>logger.child({ reqId })</code> が、書き出すすべての行にフィールドを追加する'],
        ['マスキング', '行を書き込む前に、機密性の高いフィールド（トークン、パスワード）を置き換えること']
      ],
      pitfalls: [
        'リクエストのボディやヘッダーを丸ごとログに出し、トークンや個人データまで含めてしまう。',
        'リクエストやユーザーで絞り込めないプレーンテキストのログ。',
        '本番で debug レベルのログを出し、テラバイト単位のノイズに費用を払う。',
        '呼び出し元の ID を引き継がず、サービスごとに新しいリクエスト ID を作る。'
      ],
      uses: [
        'エラーページに表示された x-request-id を記載したサポート問い合わせ。',
        'リクエストごとの完了行から作る、ステータスコードとレイテンシーのダッシュボード。',
        'サービスをまたいでトレース ID を運ぶ、OpenTelemetry による分散トレーシング。'
      ],
      interview: [
        { q: 'なぜ構造化ログを使うのですか？', a: 'ツールでフィールドを絞り込んだり集計したりできるからです。1つのリクエスト ID のエラーすべて、ルートごとの p95 レイテンシー、1分あたりの 5xx の件数などです。自由形式のテキストでは、壊れやすい正規表現検索に頼ることになります。' },
        { q: 'コードの奥深くで書かれるログに、どうやってリクエスト ID を入れますか？', a: '最初のミドルウェアで、子ロガーまたは ID を AsyncLocalStorage に保存します。そのリクエストの非同期チェーン内のコードなら、req を引き回さなくても読み取れます。' },
        { q: '決してログに出してはいけないものは何ですか？', a: 'パスワード、トークン、API キー、カード番号の全桁、不要な個人データです。ロガーでマスキングを使い、各ログ行に何が含まれるかを見直します。' }
      ]
    },
    'streams-workers': {
      facts: [
        ['ストリーム', 'データを少しずつ処理する仕組み。readable、writable、duplex、transform のストリームがある'],
        ['pipeline()', '<code>node:stream/promises</code> の関数。ストリームをつなぎ、バックプレッシャーを扱い、エラー時にはすべてを破棄する'],
        ['バックプレッシャー', '書き込み側がいっぱいになると <code>write()</code> が false を返し、読み込み側は “drain” まで一時停止する'],
        ['highWaterMark', 'ストリームのバッファサイズ。ファイル読み込みストリームの既定値は 64 KiB'],
        ['worker_threads', '独自のイベントループと V8 インスタンスを持つ本物のスレッド。メインスレッドとはメッセージでやり取りする']
      ],
      pitfalls: [
        '巨大なファイルやクエリ結果を readFile や res.send で扱う。',
        'エラー処理なしで <code>.pipe()</code> を使い、クライアント切断時にファイルハンドルを開いたままにする。',
        'プールを使わず、リクエストごとに新しい Worker を起動する。',
        'すでにノンブロッキングな I/O 処理にワーカーを使い、遅くするだけになる。'
      ],
      uses: [
        'ストレージから直接ストリーム配信する CSV エクスポートやファイルダウンロード。',
        'ワーカープールでの画像リサイズ、PDF 生成、重い JSON パース。',
        '数秒かかるジョブを、別のワーカーが処理するキュー（例: Redis を使う BullMQ）に移す。'
      ],
      interview: [
        { q: '大きなレスポンスを、メモリに読み込まずストリームで流すのはなぜですか？', a: 'リクエストごとのメモリが一定になり、最初のバイトが早く届き、バックプレッシャーで遅いクライアントにも合わせられるからです。全体をバッファリングすると、同時リクエスト数の分だけメモリが増え、プロセスがクラッシュすることもあります。' },
        { q: 'ワーカースレッドが役立つのはどんなときですか？', a: '画像処理、圧縮、暗号処理など、そのままではイベントループをブロックしてしまう CPU バウンドな処理のときです。I/O バウンドな処理には役立ちません。' },
        { q: 'イベントループのブロックはどう検出しますか？', a: 'イベントループの遅延を測定し（perf_hooks.monitorEventLoopDelay や APM ツール）、軽いエンドポイントのレイテンシー上昇に注意し、--cpu-prof やインスペクターでプロファイルして重い関数を見つけます。' }
      ]
    }
  });
})();
