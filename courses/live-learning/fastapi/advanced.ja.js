/* Python & FastAPI track — Advanced (level 'adv'): async vs sync endpoints, background tasks,
 * OAuth2 password flow with JWT, testing with TestClient and pytest.
 * Reuses the helpers from core.js (window.TFASTAPI) and the shared CSS in core.css.
 * Every step paints its full end state; timings come from the fixed data below and a check throws if they drift.
 * Secrets are placeholders read from the environment; no real keys. Every class and id starts with tfastapi-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TFASTAPI;
  var S = [];
  var cell = function (w, t, c, id) {
    return '<span class="tfastapi-c' + (c ? ' ' + c : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + t + '</span>';
  };

  /* ======================= 1. Async vs sync endpoints ======================= */
  var AS_CPU = 10, AS_IO = 300, AS_N = 3, AS_X0 = 130, AS_PX = 0.6;
  /* per scenario, per request: [cpu start, cpu end, wait end] in ms */
  var AS_SETS = {
    a: [0, 1, 2].map(function (k) { var s = k * AS_CPU; return [s, s + AS_CPU, s + AS_CPU + AS_IO]; }),
    t: [0, 1, 2].map(function () { return [0, AS_CPU, AS_CPU + AS_IO]; }),
    x: [0, 1, 2].map(function (k) { var s = k * (AS_CPU + AS_IO); return [s, s + AS_CPU, s + AS_CPU + AS_IO]; })
  };
  if (AS_SETS.a[2][2] !== 330 || AS_SETS.t[2][2] !== 310 || AS_SETS.x[2][2] !== 930 || AS_X0 + 930 * AS_PX > 700) throw new Error('async-sync: data');
  var asCode = [
    'import httpx, requests',
    'from fastapi import FastAPI',
    '',
    'app = FastAPI()',
    'client = httpx.AsyncClient(timeout=5)   # one shared client',
    'URL = "https://supplier.example/price/"',
    '',
    '@app.get("/price/{isbn}")          # A: async def + await',
    'async def price_async(isbn: str):',
    '    r = await client.get(URL + isbn)   # loop is free while waiting',
    '    return r.json()',
    '',
    '@app.get("/price-sync/{isbn}")     # B: plain def',
    'def price_sync(isbn: str):',
    '    r = requests.get(URL + isbn, timeout=5)  # runs in a thread',
    '    return r.json()',
    '',
    '@app.get("/price-bad/{isbn}")      # C: blocking call in async def',
    'async def price_bad(isbn: str):',
    '    r = requests.get(URL + isbn, timeout=5)  # freezes the loop!',
    '    return r.json()',
    '',
    '# plain def endpoints run in a threadpool (AnyIO: 40 threads by default)'
  ].join('\n');
  var asX = function (ms) { return Math.round(AS_X0 + ms * AS_PX); };
  var asItems = [
    ['loop', 20, 14, 300, 62, 'tfastapi-srv blue', '<span id="tfastapi-as-loopt">イベントループ · 1 スレッド</span><small id="tfastapi-as-loops">await でのみタスクを切り替え</small>'],
    ['scen', 340, 14, 440, 62, 'tfastapi-box gray', '<span id="tfastapi-as-scent">–</span>']
  ];
  ['A', 'B', 'C'].forEach(function (n, k) {
    asItems.push(['l' + k, 20, 90 + k * 44, 100, 30, 'tfastapi-box gray tfastapi-center tfastapi-lbl', 'リクエスト ' + n]);
  });
  [0, 300, 600, 900].forEach(function (ms, k) {
    asItems.push(['ax' + k, asX(ms) - 20, 222, 60, 18, 'tfastapi-as-tick', ms + ' ms']);
  });
  Object.keys(AS_SETS).forEach(function (key) {
    AS_SETS[key].forEach(function (r, k) {
      var y = 90 + k * 44, bad = key === 'x';
      asItems.push([key + 'c' + k, asX(r[0]), y, Math.max(6, asX(r[1]) - asX(r[0])), 30, 'tfastapi-bar ' + (bad ? 'red' : 'blue'), '']);
      asItems.push([key + 'w' + k, asX(r[1]), y, asX(r[2]) - asX(r[1]), 30, 'tfastapi-bar ' + (bad ? 'red' : 'wait gray'), bad ? 'ブロック 300 ms' : 'I/O 待ち']);
      asItems.push([key + 'd' + k, asX(r[2]) + 6, y + 6, 70, 18, 'tfastapi-as-done', r[2] + ' ms']);
    });
  });
  asItems.push(
    ['note', 20, 252, 760, 128, 'tfastapi-note amber', '<span id="tfastapi-as-nt">–</span>'],
    K.moral('moral', 'async def には await できるライブラリだけ。ブロックするライブラリは通常の def へ')
  );
  var asSet = function (key, rows) {
    var out = [];
    for (var k = 0; k < (rows || AS_N); k++) out.push(key + 'c' + k, key + 'w' + k, key + 'd' + k);
    return out.join(' ');
  };
  var asBase = 'loop scen l0 l1 l2 ax0 ax1 ax2 ax3 ';
  var asLoop = function (a, $, t, s, tn) { a.text('tfastapi-as-loopt', t); a.text('tfastapi-as-loops', s); K.tone(a, $('loop'), tn); };
  var as = K.build('tfastapi-as-', asItems, [], [
    { line: K.lns(asCode, 'from fastapi import FastAPI', 'app = FastAPI()'), show: asBase,
      say: 'Uvicorn はアプリを<b>イベントループ</b>で動かします。1 つのスレッドが多くのリクエストを切り替えながら処理します。切り替えられるのは、今のリクエストが <code>await</code> に達したときだけです。',
      fx: function (a, $) { asLoop(a, $, 'イベントループ · 1 スレッド', 'await でのみタスクを切り替え', 'blue'); a.text('tfastapi-as-scent', '3 つのリクエストが同時に届きます。それぞれ ' + AS_CPU + ' ms の Python 処理と、 ' + AS_IO + ' ms かかる仕入先 API の呼び出しが必要です。'); } },
    { line: K.lns(asCode, 'async def price_async', 'r = await client.get'), show: asBase + asSet('a', 1),
      say: 'リクエスト A は ' + AS_CPU + ' ms コードを実行し、HTTP 呼び出しを <code>await</code> します。待っている ' + AS_IO + ' ms の間、ループは<b>空いて</b>いて、ほかの仕事ができます。',
      fx: function (a, $) { asLoop(a, $, 'イベントループ · A の待ち中は空き', 'A は await で待機中', 'green'); a.text('tfastapi-as-scent', '<b>A: async def + await</b>（httpx.AsyncClient）'); } },
    { line: K.lns(asCode, 'r = await client.get', 'client = httpx.AsyncClient'), show: asBase + asSet('a'),
      say: 'そのため B と C は A の待ち時間中に始まります。3 つの待ちが<b>重なり</b>、最後の応答が返るのは <b>' + AS_SETS.a[2][2] + ' ms</b> です（930 ms ではありません）。',
      fx: function (a, $) { asLoop(a, $, 'イベントループ · 3 つの待ちが重なる', '1 スレッドで 3 リクエスト', 'green'); a.text('tfastapi-as-scent', '<b>A: async def + await</b> → すべて完了 ' + AS_SETS.a[2][2] + ' ms'); } },
    { line: K.lns(asCode, 'def price_sync', 'r = requests.get(URL + isbn, timeout=5)  # runs in a thread'), show: asBase + asSet('t'),
      say: '<b>通常の def</b> のエンドポイントは<b>スレッドプール</b>に送られます。<code>requests</code> がブロックするのはそのスレッドだけで、ループではありません。3 つの呼び出しは重なり、完了は ' + AS_SETS.t[2][2] + ' ms です。',
      fx: function (a, $) { asLoop(a, $, 'イベントループ · 空き', 'def エンドポイントはワーカースレッドで実行', 'green'); a.text('tfastapi-as-scent', '<b>B: 通常の def</b>＋ブロックするライブラリ → スレッド → ' + AS_SETS.t[2][2] + ' ms'); } },
    { line: K.lns(asCode, '# plain def endpoints run in a threadpool'), show: asBase + asSet('t') + ' note',
      say: 'スレッドには上限があり、既定は <b>40</b> 本です。遅い <code>def</code> エンドポイントへの 41 本目のリクエストは、スレッドが空くまで待ちます。多くのアプリでは問題ありませんが、高負荷時は知っておきましょう。',
      fx: function (a, $) {
        asLoop(a, $, 'イベントループ · 空き', 'def エンドポイントはワーカースレッドで実行', 'green'); a.text('tfastapi-as-scent', '<b>B: 通常の def</b> → スレッドプールの大きさが上限');
        a.text('tfastapi-as-nt', 'async def + await: 1 スレッドで数千の待ちリクエストを、ごく少ないメモリで扱えます。<br>通常の def: ブロックするライブラリでも簡単で安全。同時実行はスレッドプールの大きさまで。');
        K.tone(a, $('note'), 'blue');
      } },
    { line: K.lns(asCode, 'async def price_bad', 'freezes the loop!'), show: asBase + asSet('x'),
      say: 'ここが落とし穴です。<b>async def</b> の中で <code>requests.get</code> を呼ぶと、await しないので ' + AS_IO + ' ms の間ループを握ったままになります。B は A を、C は B を待ち、合計 <b>' + AS_SETS.x[2][2] + ' ms</b> です。',
      fx: function (a, $) { asLoop(a, $, 'イベントループ · 停止中', 'ほかは何も動けない', 'red'); a.text('tfastapi-as-scent', '<b>C: async def の中のブロッキング呼び出し</b> → 1 つずつ → ' + AS_SETS.x[2][2] + ' ms'); } },
    { line: K.lns(asCode, 'freezes the loop!'), show: asBase + asSet('x') + ' note',
      say: 'さらに悪いことに、そのワーカー上の<b>すべての</b>リクエストが待たされます。1 ms のヘルスチェックもです。だから 1 つのブロッキング呼び出しで、サービス全体が落ちたように見えるのです。',
      fx: function (a, $) {
        asLoop(a, $, 'イベントループ · 停止中', 'ほかは何も動けない', 'red'); a.text('tfastapi-as-scent', '<b>C: async def の中のブロッキング呼び出し</b> → 1 つずつ → ' + AS_SETS.x[2][2] + ' ms');
        a.text('tfastapi-as-nt', 'ブロッキング呼び出しの例: <code>time.sleep</code>、<code>requests</code>、同期 DB ドライバー（psycopg2、pymysql）、大きなファイルの読み込み、重い CPU ループ。<br>それが async def の中で動いている間、/health も /docs も、そのワーカーのほかのリクエストもすべて待ちます。');
        K.tone(a, $('note'), 'red');
      } },
    { line: K.lns(asCode, 'async def price_async', 'def price_sync'), show: 'loop note moral',
      say: 'ルールは単純です。<b>await できる</b>ライブラリ（httpx、asyncpg、async SQLAlchemy）があるなら <code>async def</code>。<b>ブロックする</b>ものしかないなら通常の <code>def</code>。迷ったら <code>def</code> が安全です。',
      fx: function (a, $) {
        asLoop(a, $, 'エンドポイントごとに選ぶ', '1 つのアプリで両方を混ぜてよい', 'purple');
        a.text('tfastapi-as-nt', '<b>async def</b> → 中では <code>await</code> できる I/O だけ（httpx.AsyncClient、asyncpg、aiofiles）<br><b>def</b> → ブロックするライブラリ（requests、psycopg2、boto3）<br><b>重い CPU 処理</b>（画像の縮小、ML）→ イベントループではなく、プロセスプールか別のワーカーサービスへ');
        K.tone(a, $('note'), 'green');
      } }
  ]);
  S.push({
    level: 'adv', id: 'async-sync', title: 'async と sync のエンドポイント', pillar: '並行処理', file: 'prices.py',
    tag: '<b>async def</b> は 1 つのイベントループを共有し、<code>await</code> で待ちを重ねます。<b>def</b> はスレッドプールで動きます。async def の中のブロッキング呼び出しは、すべてのリクエストを<b>止めます</b>。',
    code: asCode, html: as.html, steps: as.steps
  });

  /* ======================= 2. Background tasks ======================= */
  var BG_SAVE = 40, BG_MAIL = 800;
  var BG_INLINE = BG_SAVE + BG_MAIL;
  if (BG_INLINE !== 840 || BG_INLINE / BG_SAVE !== 21) throw new Error('background-tasks: data');
  var BG_X0 = 150, BG_PX = 0.6;
  var bgX = function (ms) { return Math.round(BG_X0 + ms * BG_PX); };
  var bgCode = [
    'import logging',
    'from fastapi import BackgroundTasks, FastAPI',
    '',
    'app = FastAPI()',
    'log = logging.getLogger("paperkite")',
    '',
    'def send_receipt(email: str, order_id: int) -> None:',
    '    try:',
    '        smtp_send(email, f"Thanks for order {order_id}")  # ~800 ms',
    '    except Exception:',
    '        log.exception("receipt failed for order %s", order_id)',
    '',
    '@app.post("/orders", status_code=201)',
    'def create_order(order: OrderIn, tasks: BackgroundTasks):',
    '    order_id = save_order(order)                      # ~40 ms',
    '    tasks.add_task(send_receipt, order.email, order_id)',
    '    return {"order_id": order_id}',
    '',
    '# must not be lost, or heavy? use a queue: Celery, RQ, arq'
  ].join('\n');
  var bgItems = [
    ['h0', 20, 16, 760, 22, 'tfastapi-row tfastapi-head', cell(110, '方式') + cell(600, 'タイムライン（ms）')],
    ['l0', 20, 46, 120, 30, 'tfastapi-box gray tfastapi-center tfastapi-lbl', '同期送信'],
    ['i0', bgX(0), 46, bgX(BG_SAVE) - bgX(0), 30, 'tfastapi-bar blue', ''],
    ['i1', bgX(BG_SAVE), 46, bgX(BG_INLINE) - bgX(BG_SAVE), 30, 'tfastapi-bar amber', 'メール送信 ' + BG_MAIL + ' ms'],
    ['i2', bgX(BG_INLINE) + 6, 52, 80, 18, 'tfastapi-as-done', '→ ' + BG_INLINE + ' ms'],
    ['l1', 20, 90, 120, 30, 'tfastapi-box gray tfastapi-center tfastapi-lbl', 'バックグラウンド'],
    ['b0', bgX(0), 90, bgX(BG_SAVE) - bgX(0), 30, 'tfastapi-bar blue', ''],
    ['b1', bgX(BG_SAVE) + 6, 96, 70, 18, 'tfastapi-as-done', '→ ' + BG_SAVE + ' ms'],
    ['b2', bgX(BG_SAVE), 128, bgX(BG_INLINE) - bgX(BG_SAVE), 26, 'tfastapi-bar wait amber', 'メール送信（レスポンスの後）'],
    ['fn', 20, 176, 240, 62, 'tfastapi-srv blue', 'create_order()<small id="tfastapi-bg-fns">注文を保存: 40 ms</small>'],
    ['q', 280, 176, 240, 62, 'tfastapi-srv amber', 'tasks list<small id="tfastapi-bg-qs">empty</small>'],
    ['cl', 540, 176, 240, 62, 'tfastapi-srv gray', 'client<small id="tfastapi-bg-cls">waiting</small>'],
    ['note', 20, 252, 760, 128, 'tfastapi-note amber', '<span id="tfastapi-bg-nt">–</span>'],
    K.moral('moral', 'レスポンス後の小さく失ってもよい仕事はバックグラウンドタスクへ、それ以外はキューへ')
  ];
  var bgSet = function (a, $, f, q, c, ct) {
    a.text('tfastapi-bg-fns', f); a.text('tfastapi-bg-qs', q); a.text('tfastapi-bg-cls', c); K.tone(a, $('cl'), ct);
  };
  var bg = K.build('tfastapi-bg-', bgItems, [['w0', 'M260 207 L276 207'], ['w1', 'M520 207 L536 207']], [
    { line: K.lns(bgCode, 'order_id = save_order', 'smtp_send'), show: 'h0 l0 i0 i1 i2',
      say: '注文の保存は ' + BG_SAVE + ' ms、受領メールの送信は ' + BG_MAIL + ' ms かかります。同じ処理の中で送ると、お客様がスピナーを見て待つ時間は <b>' + BG_INLINE + ' ms</b> です。' },
    { line: K.lns(bgCode, 'def create_order(order: OrderIn, tasks: BackgroundTasks)'), show: 'h0 l0 i0 i1 i2 fn q cl', w: 'w0 w1',
      say: '型が <code>BackgroundTasks</code> の引数を追加します。FastAPI は<b>このレスポンス</b>専用のタスクリストを注入します。',
      fx: function (a, $) { bgSet(a, $, '注文を保存: 40 ms', '空', '待機中', 'gray'); } },
    { line: K.lns(bgCode, 'tasks.add_task(send_receipt'), show: 'h0 l0 i0 i1 i2 fn q cl', w: 'w0 w1',
      say: '<code>add_task(send_receipt, email, order_id)</code> は関数と引数を<b>記録する</b>だけです。まだ何も送られません。',
      fx: function (a, $) { bgSet(a, $, '注文 1043 を保存', 'send_receipt(…, 1043)', '待機中', 'gray'); a.flash($('q')); } },
    { line: K.lns(bgCode, 'return {"order_id": order_id}'), show: 'h0 l0 i0 i1 i2 l1 b0 b1 fn q cl', w: 'w0 w1',
      say: '関数が戻ると <b>201 レスポンスが返ります</b>。かかった時間は ' + BG_SAVE + ' ms です。お客様にはすぐ「注文完了」と表示されます。',
      fx: function (a, $) { bgSet(a, $, '戻り済み', 'send_receipt(…, 1043)', '40 ms で 201', 'green'); if (!a.instant) a.send($('fn'), $('cl'), '201', 'ok'); } },
    { line: K.lns(bgCode, 'def send_receipt', 'smtp_send'), show: 'h0 l0 i0 i1 i2 l1 b0 b1 b2 fn q cl', w: 'w0 w1',
      say: '<b>その後で</b>タスクが同じプロセスの中で実行されます。通常の <code>def</code> のタスクはスレッドプールへ。メールは今も ' + BG_MAIL + ' ms かかりますが、もう誰も待っていません。ユーザーにとっては ' + (BG_INLINE / BG_SAVE) + '倍速くなりました。',
      fx: function (a, $) { bgSet(a, $, '戻り済み', 'running: send_receipt', '完了、閲覧を続行', 'green'); } },
    { line: K.lns(bgCode, 'except Exception:', 'log.exception'), show: 'h0 l0 i0 i1 i2 l1 b0 b1 b2 fn q cl note', w: 'w0 w1',
      say: 'レスポンスはもう送られているので、失敗したタスクは<b>クライアントに伝えられません</b>。タスクの中でエラーを捕まえてログに残さないと、届かなかったメールに誰も気づきません。',
      fx: function (a, $) {
        bgSet(a, $, '戻り済み', '失敗 → ログに記録', '201 は受信済み', 'green');
        a.text('tfastapi-bg-nt', 'クライアントから見ると、バックグラウンドタスクは<b>投げっぱなし</b>です。失敗は注文 ID と一緒にログに残し、ログの件数でアラートを出しましょう。');
        K.tone(a, $('note'), 'amber');
      } },
    { line: K.lns(bgCode, 'tasks.add_task(send_receipt'), show: 'fn q cl note', w: 'w0 w1',
      say: 'タスクリストは 1 つのワーカーの<b>メモリ上</b>にあります。その ' + BG_MAIL + ' ms の間にデプロイ、クラッシュ、メモリ不足による強制終了が起きると、タスクは消え、再試行もされません。',
      fx: function (a, $) {
        bgSet(a, $, '戻り済み', '消失: ワーカー再起動', 'メールは届かない', 'red');
        a.text('tfastapi-bg-nt', '永続化されません。保存も再試行も、未処理の一覧もありません。重い処理は、同じワーカー上の API から CPU とスレッドも奪います。');
        K.tone(a, $('note'), 'red');
      } },
    { line: K.lns(bgCode, '# must not be lost'), show: 'note moral',
      say: '選ぶ基準は「失ったときのコスト」です。小さく失ってもよいなら <b>BackgroundTasks</b>。必ず実行したい、遅い、再試行が要るなら、別ワーカーを持つ<b>タスクキュー</b>です。',
      fx: function (a, $) {
        a.text('tfastapi-bg-nt', '<b>BackgroundTasks</b>: ログ 1 行、キャッシュ更新、なくても困らない「ありがとう」メール。<br><b>キュー</b>（Celery、RQ、arq と Redis や RabbitMQ）: 支払い後の処理、請求書、PDF や動画の処理、再試行が要るものすべて。<br>目安: 失うとサポート問い合わせになるなら、キューへ。');
        K.tone(a, $('note'), 'green');
      } }
  ]);
  S.push({
    level: 'adv', id: 'background-tasks', title: 'バックグラウンドタスク', pillar: '並行処理', file: 'orders.py',
    tag: '<b>BackgroundTasks</b> はレスポンスを送った<b>後に</b>小さな仕事を実行するので、ユーザーは待ちません。メモリ上にあるだけなので、失ってはいけない仕事は本物の<b>キュー</b>へ送ります。',
    code: bgCode, html: bg.html, steps: bg.steps
  });

  /* ======================= 3. OAuth2 password flow and JWT ======================= */
  var JW_IAT = 1798761600, JW_MIN = 30;
  var JW_EXP = JW_IAT + JW_MIN * 60;
  var JW_H = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9';
  var JW_P = 'eyJzdWIiOiJhb2kiLCJpYXQiOjE3OTg3NjE2MDAsImV4cCI6MTc5ODc2MzQwMH0';
  var JW_P2 = 'eyJzdWIiOiJhZG1pbiIsImlhdCI6MTc5ODc2MTYwMCwiZXhwIjoxNzk4NzYzNDAwfQ';
  if (JW_EXP !== 1798763400 || JW_H.length !== 36) throw new Error('oauth2-jwt: data');
  var jwCode = [
    'import os',
    'from datetime import datetime, timedelta, timezone',
    'from typing import Annotated',
    'import jwt                                  # PyJWT',
    'from fastapi import Depends, FastAPI, HTTPException, status',
    'from fastapi.security import (OAuth2PasswordBearer,',
    '                              OAuth2PasswordRequestForm)',
    'from pwdlib import PasswordHash',
    '',
    'SECRET_KEY = os.environ["JWT_SECRET"]       # never in the code',
    'ALGORITHM = "HS256"',
    'hasher = PasswordHash.recommended()         # Argon2',
    'oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")',
    'app = FastAPI()',
    'UNAUTH = dict(status_code=status.HTTP_401_UNAUTHORIZED,',
    '              headers={"WWW-Authenticate": "Bearer"})',
    '',
    '@app.post("/token")',
    'def login(form: Annotated[OAuth2PasswordRequestForm, Depends()]):',
    '    user = USERS.get(form.username)',
    '    if not user or not hasher.verify(form.password, user.hashed):',
    '        raise HTTPException(detail="Wrong username or password", **UNAUTH)',
    '    now = datetime.now(timezone.utc)',
    '    claims = {"sub": user.name, "iat": now,',
    '              "exp": now + timedelta(minutes=30)}',
    '    token = jwt.encode(claims, SECRET_KEY, algorithm=ALGORITHM)',
    '    return {"access_token": token, "token_type": "bearer"}',
    '',
    'def current_user(token: Annotated[str, Depends(oauth2_scheme)]):',
    '    try:',
    '        claims = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])',
    '    except jwt.InvalidTokenError:   # bad signature, expired, malformed',
    '        raise HTTPException(detail="Invalid token", **UNAUTH)',
    '    return USERS[claims["sub"]]',
    '',
    '@app.get("/me")',
    'def me(user: Annotated[User, Depends(current_user)]):',
    '    return {"name": user.name}'
  ].join('\n');
  var jw = K.build('tfastapi-jw-', [
    ['cl', 20, 16, 150, 60, 'tfastapi-srv gray', 'クライアントアプリ<small>PaperKite Web</small>'],
    ['tok', 330, 16, 150, 60, 'tfastapi-srv purple', 'POST /token<small>ログイン</small>'],
    ['me', 630, 16, 150, 60, 'tfastapi-srv blue', 'GET /me<small id="tfastapi-jw-mes">保護されている</small>'],
    ['form', 20, 96, 300, 88, 'tfastapi-json gray', '<span class="d">フォームデータ（JSON ではない）</span>\nusername=aoi\npassword=••••••••'],
    ['chk', 340, 96, 440, 100, 'tfastapi-box purple', '<span class="tfastapi-h">検証</span><code>hasher.verify(password, user.hashed)</code><small>データベースには Argon2 のハッシュだけを保存します。パスワードそのものは保存もログ出力もしません。</small>'],
    ['parts', 20, 96, 760, 110, 'tfastapi-box amber', '<span class="tfastapi-h">access_token = header . payload . signature</span><span class="tfastapi-jw-t"><i class="h">' + JW_H + '</i>.<i class="p" id="tfastapi-jw-pl">' + JW_P + '</i>.<i class="s">k3QfZ…signed-with-JWT_SECRET</i></span>'],
    ['dec', 20, 218, 370, 112, 'tfastapi-json amber', '<span class="d">base64url デコード: 誰でも読めます</span>\n{<span class="k">"alg"</span>: <span class="s">"HS256"</span>, <span class="k">"typ"</span>: <span class="s">"JWT"</span>}\n{<span class="k">"sub"</span>: <span class="s" id="tfastapi-jw-sub">"aoi"</span>, <span class="k">"iat"</span>: <span class="n">' + JW_IAT + '</span>,\n <span class="k">"exp"</span>: <span class="n">' + JW_EXP + '</span>}'],
    ['hdr', 410, 218, 370, 46, 'tfastapi-req blue', '<span class="m">GET</span>/me · Authorization: Bearer eyJhbGci…'],
    ['res', 410, 270, 370, 60, 'tfastapi-box green', '<span id="tfastapi-jw-rest">–</span>'],
    ['note', 20, 340, 760, 50, 'tfastapi-note amber', '<span id="tfastapi-jw-nt">–</span>'],
    K.moral('moral', 'パスワードはハッシュ化、トークンは短命で署名、毎回検証し、ペイロードだけを信じない')
  ], [
    ['w0', 'M170 46 L326 46'],
    ['w1', 'M480 46 L626 46']
  ], [
    { line: K.lns(jwCode, '@app.post("/token")', 'def login(form'), show: 'cl tok form', w: 'w0',
      say: 'Aoi さんがログインします。OAuth2 の<b>パスワードフロー</b>では、クライアントが <code>username</code> と <code>password</code> を<b>フォームデータ</b>として <code>/token</code> に送ります。<code>OAuth2PasswordRequestForm</code> がそれを読み取ります。',
      fx: function (a, $) { if (!a.instant) a.send($('cl'), $('tok'), 'ユーザー名 + パスワード'); } },
    { line: K.lns(jwCode, 'hasher = PasswordHash', 'if not user or not hasher.verify', 'Wrong username or password'), show: 'cl tok form chk', w: 'w0',
      say: 'サーバーはパスワードを保存済みの<b>ハッシュ</b>（pwdlib による Argon2）と比べます。ユーザー違いでもパスワード違いでも同じ <b>401</b> を返すので、攻撃者はどちらが違ったのか分かりません。' },
    { line: K.lns(jwCode, 'claims = {"sub"', '"exp": now + timedelta', 'token = jwt.encode', 'SECRET_KEY = os.environ'), show: 'cl tok me parts', w: 'w0',
      say: 'ログイン成功。サーバーは<b>クレーム</b>（誰か: <code>sub</code>、発行時刻: <code>iat</code>、有効期限: <code>exp</code> は ' + JW_MIN + ' 分後）を作り、環境変数から読んだ秘密鍵で<b>署名</b>します。',
      fx: function (a) { a.text('tfastapi-jw-pl', JW_P); } },
    { line: K.lns(jwCode, 'token = jwt.encode', 'ALGORITHM = "HS256"'), show: 'cl tok me parts dec', w: 'w0',
      say: 'JWT は 3 つの base64url の部分からできています。真ん中をデコードするとクレームが見えます。<b>署名されているだけで、暗号化はされていません</b>。秘密や個人情報は入れないでください。',
      fx: function (a) { a.text('tfastapi-jw-pl', JW_P); a.text('tfastapi-jw-sub', '"aoi"'); } },
    { line: K.lns(jwCode, 'oauth2_scheme = OAuth2PasswordBearer', 'def current_user'), show: 'cl tok me parts hdr', w: 'w0 w1',
      say: '以降のリクエストでは、クライアントは毎回 <code>Authorization: Bearer &lt;token&gt;</code> を送ります。<code>OAuth2PasswordBearer</code> がトークンを取り出し、ヘッダーがなければ 401 を返します。',
      fx: function (a, $) { a.text('tfastapi-jw-mes', '保護されている'); K.tone(a, $('me'), 'blue'); if (!a.instant) a.send($('cl'), $('me'), 'Bearer …'); } },
    { line: K.lns(jwCode, 'claims = jwt.decode', 'return USERS[claims["sub"]]', 'def me(user'), show: 'cl tok me parts hdr res', w: 'w0 w1',
      say: '<code>current_user</code> は<b>署名</b>と<b>有効期限</b>を確認し、<code>sub</code> のユーザーを読み込みます。<code>/me</code> は <b>200</b> で Aoi さんの名前を返します。',
      fx: function (a, $) { a.text('tfastapi-jw-mes', '200 · {"name": "aoi"}'); K.tone(a, $('me res'), 'green'); a.text('tfastapi-jw-rest', '<b>200</b> · <code>{"name": "aoi"}</code>'); } },
    { line: K.lns(jwCode, 'except jwt.InvalidTokenError', 'raise HTTPException(detail="Invalid token"'), show: 'cl tok me parts dec hdr res', w: 'w0 w1',
      say: '攻撃者がペイロードを <code>"sub": "admin"</code> に書き換えます。秘密鍵がなければ署名し直せないので、署名チェックで失敗し <b>401 Invalid token</b> になります。',
      fx: function (a, $) {
        a.text('tfastapi-jw-pl', JW_P2); a.text('tfastapi-jw-sub', '"admin"');
        a.text('tfastapi-jw-mes', '401 · 無効なトークン'); K.tone(a, $('me res'), 'red');
        a.text('tfastapi-jw-rest', '<b>401</b> · 署名が不正 · <code>WWW-Authenticate: Bearer</code>');
      } },
    { line: K.lns(jwCode, '"exp": now + timedelta(minutes=30)', 'except jwt.InvalidTokenError'), show: 'cl tok me parts hdr res note', w: 'w0 w1',
      say: '発行から ' + JW_MIN + ' 分が過ぎると <code>exp</code> を超え、同じトークンも拒否されます。有効期間が短いほど、盗まれたトークンの被害は小さくなります。',
      fx: function (a, $) {
        a.text('tfastapi-jw-pl', JW_P); a.text('tfastapi-jw-mes', '401 · 期限切れ'); K.tone(a, $('me res'), 'amber');
        a.text('tfastapi-jw-rest', '<b>401</b> · トークンの有効期限: ' + JW_EXP + ' (iat + ' + JW_MIN * 60 + ' s)');
        a.text('tfastapi-jw-nt', 'JWT はそれだけではサーバー側で「ログアウト」できません。アクセストークンは短くし、取り消しが必要ならリフレッシュトークンや拒否リストを使います。');
        K.tone(a, $('note'), 'amber');
      } },
    { line: K.lns(jwCode, 'SECRET_KEY = os.environ'), show: 'cl tok me note moral', w: 'w0 w1',
      say: 'チェックリスト: HTTPS のみ、秘密鍵はシークレットストアから（Git には置かない）、パスワードは平文でなくハッシュ、<code>exp</code> は短く、ログイン失敗はどれも同じ 401 メッセージ。',
      fx: function (a, $) {
        a.text('tfastapi-jw-mes', '保護されている'); K.tone(a, $('me'), 'blue');
        a.text('tfastapi-jw-nt', '<code>JWT_SECRET</code> が漏れたらローテーションします。その鍵で署名されたトークンはすべて偽造できるからです。サービスが多いなら、自前のログインより ID プロバイダー（OIDC）も検討しましょう。');
        K.tone(a, $('note'), 'green');
      } }
  ]);
  S.push({
    level: 'adv', id: 'oauth2-jwt', title: '認証: OAuth2 パスワードフローと JWT', pillar: 'セキュリティ', file: 'auth.py',
    tag: '<b>/token</b> で一度ログインして<b>署名付き JWT</b> を受け取り、<b>Bearer</b> ヘッダーで送ります。依存関係が毎回、署名と有効期限を検証します。',
    code: jwCode, html: jw.html, steps: jw.steps
  });

  /* ======================= 4. Testing with TestClient and pytest ======================= */
  /* test name, expected status, ms */
  var TS = [['test_read_book', 200, 41], ['test_bad_id_is_422', 422, 28], ['test_missing_book_is_404', 404, 25], ['test_me_needs_token', 401, 22], ['test_me_with_user', 200, 34]];
  var TS_MS = TS.reduce(function (s, t) { return s + t[2]; }, 0);
  if (TS.length !== 5 || TS_MS !== 150) throw new Error('testing: data');
  var tsCode = [
    '# tests/test_api.py',
    'import pytest',
    'from fastapi.testclient import TestClient',
    'from app.main import app, get_db, current_user, User',
    '',
    'def fake_db():',
    '    yield FakeSession(books={7: "Tea at Midnight"})',
    '',
    '@pytest.fixture',
    'def client():',
    '    app.dependency_overrides[get_db] = fake_db',
    '    yield TestClient(app)',
    '    app.dependency_overrides.clear()',
    '',
    'def test_read_book(client):',
    '    r = client.get("/books/7")',
    '    assert r.status_code == 200',
    '    assert r.json()["title"] == "Tea at Midnight"',
    '',
    'def test_bad_id_is_422(client):',
    '    r = client.get("/books/abc")',
    '    assert r.status_code == 422',
    '    assert r.json()["detail"][0]["loc"] == ["path", "book_id"]',
    '',
    'def test_missing_book_is_404(client):',
    '    assert client.get("/books/99").status_code == 404',
    '',
    'def test_me_needs_token(client):',
    '    assert client.get("/me").status_code == 401',
    '',
    'def test_me_with_user(client):',
    '    app.dependency_overrides[current_user] = lambda: User(name="aoi")',
    '    assert client.get("/me").json() == {"name": "aoi"}',
    '',
    '# $ pytest -q'
  ].join('\n');
  var tsItems = [
    ['tc', 20, 16, 200, 62, 'tfastapi-srv purple', 'TestClient(app)<small>アプリをプロセス内で呼ぶ</small>'],
    ['app', 300, 16, 200, 62, 'tfastapi-srv blue', 'app<small>本物のルートと検証</small>'],
    ['db', 580, 16, 200, 62, 'tfastapi-srv amber', '<span id="tfastapi-ts-dbt">get_db</span><small id="tfastapi-ts-dbs">real database</small>'],
    ['th', 20, 96, 760, 22, 'tfastapi-row tfastapi-head', cell(300, 'テスト') + cell(120, '期待値') + cell(120, '結果') + cell(120, '時間', 'r')]
  ];
  TS.forEach(function (t, k) {
    tsItems.push(['t' + k, 20, 122 + k * 36, 760, 32, 'tfastapi-row gray', cell(300, t[0], 'm') + cell(120, String(t[1]), 'm') +
      cell(120, '–', 'm', 'tfastapi-ts-r' + k) + cell(120, t[2] + ' ms', 'r m')]);
  });
  tsItems.push(
    ['sum', 20, 310, 400, 54, 'tfastapi-json green', '<span id="tfastapi-ts-sumt">–</span>'],
    ['note', 440, 310, 340, 76, 'tfastapi-note amber', '<span id="tfastapi-ts-nt">–</span>'],
    K.moral('moral', '契約をテストする: 正常系、422、404、401 を、オーバーライドで差し込んだフェイクで')
  );
  var tsRun = function (a, n, fail) {
    TS.forEach(function (t, k) {
      var r = k < n ? (fail === k ? 'FAILED' : '成功') : '–';
      a.text('tfastapi-ts-r' + k, r);
      K.tone(a, 'tfastapi-ts-t' + k, k < n ? (fail === k ? 'red' : 'green') : 'gray');
    });
  };
  var tsAll = 'tc app db th t0 t1 t2 t3 t4';
  var ts = K.build('tfastapi-ts-', tsItems, [['w0', 'M220 47 L296 47'], ['w1', 'M500 47 L576 47']], [
    { line: K.lns(tsCode, 'from fastapi.testclient import TestClient'), show: 'tc app', w: 'w0',
      say: '<code>TestClient</code> はアプリを<b>プロセス内</b>で呼びます。サーバーもポートもネットワークも要りません。それでもリクエストは本物のルーティング、検証、依存関係を通ります。',
      fx: function (a) { tsRun(a, 0); } },
    { line: K.lns(tsCode, 'def fake_db', '@pytest.fixture', 'app.dependency_overrides[get_db] = fake_db', 'app.dependency_overrides.clear()'), show: 'tc app db', w: 'w0 w1',
      say: 'pytest の<b>フィクスチャ</b>が <code>dependency_overrides</code> でフェイクのデータベースを差し込み、各テストの後で外します。だからテストは速く、互いに影響しません。',
      fx: function (a, $) { tsRun(a, 0); a.text('tfastapi-ts-dbt', 'fake_db'); a.text('tfastapi-ts-dbs', 'メモリ上: 本 7'); K.tone(a, $('db'), 'green'); } },
    { line: K.lns(tsCode, 'def test_read_book', 'r = client.get("/books/7")', 'assert r.status_code == 200', 'assert r.json()["title"]'), show: tsAll, w: 'w0 w1',
      say: '正常系: <code>/books/7</code> に GET し、ステータスコードと JSON の両方を <b>assert</b> します。ステータスだけでは、間違った本文を見逃します。',
      fx: function (a, $) { tsRun(a, 1); a.text('tfastapi-ts-dbt', 'fake_db'); a.text('tfastapi-ts-dbs', 'メモリ上: 本 7'); K.tone(a, $('db'), 'green'); if (!a.instant) a.send($('tc'), $('app'), 'GET /books/7'); } },
    { line: K.lns(tsCode, 'def test_bad_id_is_422', 'assert r.json()["detail"][0]["loc"]', 'def test_missing_book_is_404'), show: tsAll, w: 'w0 w1',
      say: '<b>異常系</b>もテストします。<code>abc</code> は <code>book_id</code> を指す 422、99 は 404 でなければなりません。クライアントは 200 と同じくらい、これらに頼っています。',
      fx: function (a) { tsRun(a, 3); } },
    { line: K.lns(tsCode, 'def test_me_needs_token', 'status_code == 401'), show: tsAll, w: 'w0 w1',
      say: 'トークンなしの保護されたエンドポイントは <b>401</b> を返すべきです。このテスト 1 つで、誰かがうっかり認証の依存関係を外す事故を防げます。',
      fx: function (a) { tsRun(a, 4); } },
    { line: K.lns(tsCode, 'def test_me_with_user', 'app.dependency_overrides[current_user]', 'assert client.get("/me").json()'), show: tsAll, w: 'w0 w1',
      say: 'ログイン済みユーザーに見えるものをテストするには、<code>current_user</code> を固定ユーザーで<b>オーバーライド</b>します。本物の JWT は不要で、JWT のコードには別のテストがあります。',
      fx: function (a) { tsRun(a, 5); } },
    { line: K.lns(tsCode, '# $ pytest -q'), show: tsAll + ' sum', w: 'w0 w1',
      say: '<code>pytest -q</code> で全部を実行: <b>' + TS.length + ' 件成功</b>、所要時間は約 ' + TS_MS + ' ms。保存のたび、そして CI でプッシュのたびに回せる速さです。',
      fx: function (a, $) { tsRun(a, 5); a.text('tfastapi-ts-sumt', '$ pytest -q\n.....  <span class="s">' + TS.length + ' passed</span> in 0.' + TS_MS + 's'); K.tone(a, $('sum'), 'green'); } },
    { line: K.lns(tsCode, 'def test_missing_book_is_404', 'status_code == 404'), show: tsAll + ' sum note', w: 'w0 w1',
      say: '同僚が 404 のチェックを消しました。KeyError が 500 になり、<code>test_missing_book_is_404</code> が <b>CI で失敗</b>します。変更がお客様に届く前に止まります。',
      fx: function (a, $) {
        tsRun(a, 5, 2); a.text('tfastapi-ts-r2', 'FAILED: 500'); a.text('tfastapi-ts-sumt', '$ pytest -q\n..F..  <span class="e">1 failed</span>, <span class="s">4 passed</span>');
        K.tone(a, $('sum'), 'red'); a.text('tfastapi-ts-nt', '<code>assert 500 == 404</code> · テスト名が破られた約束を教えてくれます。'); K.tone(a, $('note'), 'red');
      } },
    { line: K.lns(tsCode, '@pytest.fixture', 'def client():'), show: tsAll + ' note moral', w: 'w0 w1',
      say: '構成: フェイクを使う速い TestClient のテストをたくさん、コンテナの<b>本物のデータベース</b>を使うテストを少し、テスト自体が async である必要があるときは <code>httpx.AsyncClient</code> と <code>ASGITransport</code>。',
      fx: function (a, $) {
        tsRun(a, 5); a.text('tfastapi-ts-nt', '多く: TestClient + オーバーライド · いくつか: Docker の本物の DB · 少し: デプロイ済みステージへの E2E');
        K.tone(a, $('note'), 'green');
      } }
  ]);
  S.push({
    level: 'adv', id: 'testing', title: 'TestClient と pytest でテスト', pillar: '品質', file: 'test_api.py',
    tag: '<b>TestClient</b> はアプリをプロセス内で呼び、<b>dependency_overrides</b> でフェイクに差し替え、テストは 200、422、404、401 という契約全体を確かめます。',
    code: tsCode, html: ts.html, steps: ts.steps
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'async-sync': {
      facts: [
        ['イベントループ', 'async タスクを実行し、await のたびに切り替える 1 つのスレッド'],
        ['async def エンドポイント', 'ループ上で動く。await するのはノンブロッキング I/O だけ'],
        ['def エンドポイント', 'スレッドプールで動く（AnyIO、既定 40 スレッド）'],
        ['run_in_threadpool / asyncio.to_thread', 'async コードから、1 つのブロッキング呼び出しをループの外へ出す']
      ],
      pitfalls: [
        'async def の中で <code>requests</code>、<code>time.sleep</code>、同期 DB ドライバーを呼ぶこと。',
        '「速いから」とすべてを async にして、中でブロックするライブラリを使うこと。',
        'CPU の重い処理（画像の縮小、ML 推論）をループや小さなスレッドプールで動かすこと。'
      ],
      uses: [
        'ほかの多くの API を同時に呼ぶゲートウェイや集約サービス。',
        'アイドル接続が多い WebSocket やストリーミングレスポンス。',
        '同期 ORM を使う単純な CRUD を、通常の def エンドポイントで書く。'
      ],
      interview: [
        { q: 'FastAPI のエンドポイントを async def にすべきなのはいつ？', a: '中の遅い処理がすべて await できるとき（async の HTTP クライアント、async の DB ドライバー）。ブロックするライブラリを使うなら通常の def にして、FastAPI にスレッドで実行させます。' },
        { q: '1 つのブロッキング呼び出しで、なぜ全リクエストが遅くなるの？', a: 'async def の中では唯一のイベントループのスレッドを握るので、それが戻るまで、そのワーカーのほかのタスクは動けないからです。' }
      ]
    },
    'background-tasks': {
      facts: [
        ['BackgroundTasks', 'リクエストごとに注入。タスクはレスポンス送信後に実行'],
        ['add_task(fn, *args)', '呼び出しを記録。同期関数はスレッドプール、async 関数はループで実行'],
        ['永続性', 'なし: 1 ワーカーのメモリ上、再試行なし'],
        ['タスクキュー', 'Celery、RQ、arq: ブローカーと別ワーカー、再試行あり']
      ],
      pitfalls: [
        '失ってはいけない仕事（支払い、請求書）を BackgroundTasks に入れること。',
        '同じワーカーの API を遅くする重い CPU タスク。',
        '静かな失敗: タスクの中にログがない。'
      ],
      uses: [
        '確認メールや Webhook 通知の送信。',
        '監査イベントや分析イベントの書き込み。',
        '更新後のキャッシュのウォームアップ。'
      ],
      interview: [
        { q: 'BackgroundTasks と Celery はどう使い分ける？', a: 'リクエストに紐づく、小さく速く失ってもよい仕事は BackgroundTasks。遅い、再起動を越えて残す必要がある、再試行が要る、別にスケールさせたい仕事は Celery のようなキュー。' },
        { q: 'バックグラウンドタスクで HTTP レスポンスを変えられる？', a: 'いいえ。レスポンスが送られた後に動くので、エラーはタスクの中でログに残すか処理します。' }
      ]
    },
    'oauth2-jwt': {
      facts: [
        ['OAuth2PasswordBearer', 'Authorization ヘッダーから Bearer トークンを読む。tokenUrl はドキュメント用'],
        ['OAuth2PasswordRequestForm', 'フォームデータからユーザー名とパスワードを読む'],
        ['JWT', 'header.payload.signature、base64url。署名されているが暗号化はされていない'],
        ['sub / iat / exp', '主体（誰か）、発行時刻、有効期限（1970 年からの秒数）']
      ],
      pitfalls: [
        '署名用の秘密鍵をリポジトリにハードコードすること。',
        '取り消す手段のない長寿命トークン。',
        '「ユーザーが存在しない」と「パスワードが違う」でエラーメッセージを変えること。攻撃者を助けます。',
        '誰でもデコードできるペイロードに機密データを入れること。'
      ],
      uses: [
        '自社 API と通信するモバイルアプリやシングルページアプリ。',
        '短命の署名付きトークンによるサービス間通信。',
        'Swagger UI の Authorize ボタン。tokenUrl を使ってログインします。'
      ],
      interview: [
        { q: 'JWT は暗号化されている？', a: 'ふつうはされていません。JWS は署名されているだけで、ペイロードは誰でも読めますが、鍵がなければ誰も書き換えられません。JWE を使うか、機密データを入れないようにします。' },
        { q: 'FastAPI は JWT でエンドポイントをどう守る？', a: 'OAuth2PasswordBearer の依存関係がトークンを取り出し、current_user の依存関係がデコードと検証（署名、exp）をしてユーザーを読み込みます。だめなら 401 を投げます。' }
      ]
    },
    'testing': {
      facts: [
        ['TestClient', 'Starlette のテストクライアント。httpx ベースで ASGI アプリをプロセス内で呼ぶ'],
        ['dependency_overrides', 'テストで get_db や current_user などの依存関係を差し替える'],
        ['pytest フィクスチャ', 'テストで共有する準備と後片付け（yield 形式）'],
        ['httpx.AsyncClient + ASGITransport', 'ほかの処理も await する async テスト向け']
      ],
      pitfalls: [
        'オーバーライドを消し忘れ、あるテストのフェイクが次のテストに漏れること。',
        '本文を見ずにステータスコードだけを assert すること。',
        '正常系だけをテストすること。401、404、422 も契約の一部です。'
      ],
      uses: [
        'プルリクエストごとの CI チェック。',
        '修正したバグごとの回帰テスト。',
        'モバイルアプリのために API を安定させる契約テスト。'
      ],
      interview: [
        { q: '本物のデータベースなしでエンドポイントをテストするには？', a: 'app.dependency_overrides でセッションの依存関係をフェイクかインメモリのデータベースに差し替え、TestClient でエンドポイントを呼びます。' },
        { q: '保護されたエンドポイントでは何をテストする？', a: 'トークンなし → 401、無効または期限切れのトークン → 401、正しいユーザー → 正しいデータで 200、ロールがあるなら権限のないユーザー → 403。' }
      ]
    }
  });
})();
