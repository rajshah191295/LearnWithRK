/* Python & FastAPI track — Intermediate (level 'mid'): request validation and errors, dependencies,
 * database access with sessions, response models and status codes.
 * Reuses the helpers from core.js (window.TFASTAPI: build, ln/lns, tone, moral) and the shared CSS in core.css.
 * Every step paints its full end state; numbers come from the fixed data below and a check throws if they drift.
 * Every class and id starts with tfastapi-. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TFASTAPI;
  var S = [];
  var cell = function (w, t, c, id) {
    return '<span class="tfastapi-c' + (c ? ' ' + c : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + t + '</span>';
  };
  var chip = function (id, t) { return '<b class="tfastapi-mid-chip" id="' + id + '">' + (t || '–') + '</b>'; };

  /* ======================= 1. Request validation and errors ======================= */
  /* field, rule, sent value, ok? */
  var VE = [
    ['book_id', 'gt=0', '7', true],
    ['stars', 'ge=1, le=5', '6', false],
    ['text', 'min_length=10', '"Great!"', false],
    ['reviewer', 'pattern ^[a-z0-9_]{3,20}$', '"aoi_k"', true]
  ];
  var VE_BAD = VE.filter(function (r) { return !r[3]; }).length;
  if (VE_BAD !== 2 || 'Great!'.length !== 6) throw new Error('validation-errors: data');
  var veCode = [
    'from typing import Annotated',
    'from fastapi import FastAPI, HTTPException, Query, Request',
    'from fastapi.responses import JSONResponse',
    'from pydantic import BaseModel, Field',
    '',
    'class Review(BaseModel):',
    '    book_id: int = Field(gt=0)',
    '    stars: int = Field(ge=1, le=5)',
    '    text: str = Field(min_length=10, max_length=500)',
    '    reviewer: str = Field(pattern=r"^[a-z0-9_]{3,20}$")',
    '',
    'app = FastAPI()',
    '',
    '@app.get("/reviews")',
    'def list_reviews(',
    '        limit: Annotated[int, Query(ge=1, le=100)] = 20):',
    '    return REVIEWS[:limit]',
    '',
    'class OutOfStock(Exception):',
    '    def __init__(self, book_id: int):',
    '        self.book_id = book_id',
    '',
    '@app.exception_handler(OutOfStock)',
    'async def out_of_stock(request: Request, exc: OutOfStock):',
    '    return JSONResponse(status_code=409, content={',
    '        "error": "out_of_stock", "book_id": exc.book_id})',
    '',
    '@app.post("/reviews", status_code=201)',
    'def add_review(review: Review):',
    '    if review.book_id not in BOOKS:',
    '        raise HTTPException(status_code=404, detail="Book not found")',
    '    if STOCK[review.book_id] == 0:',
    '        raise OutOfStock(review.book_id)',
    '    return save(review)'
  ].join('\n');
  var VW = [80, 190, 90];
  var veItems = [
    ['body', 20, 16, 230, 124, 'tfastapi-json blue', '<span class="d">POST /reviews</span>\n{<span class="k">"book_id"</span>: <span class="n">7</span>,\n <span class="k">"stars"</span>: <span class="n">6</span>,\n <span class="k">"text"</span>: <span class="s">"Great!"</span>,\n <span class="k">"reviewer"</span>: <span class="s">"aoi_k"</span>}'],
    ['rh', 270, 16, 510, 22, 'tfastapi-row tfastapi-head', cell(VW[0], 'フィールド') + cell(VW[1], 'ルール') + cell(VW[2], '送信値') + cell(90, '結果')]
  ];
  VE.forEach(function (r, k) {
    veItems.push(['r' + k, 270, 42 + k * 36, 510, 32, 'tfastapi-row gray', cell(VW[0], r[0], 'm') + cell(VW[1], r[1], 'm') + cell(VW[2], r[2], 'm') + chip('tfastapi-ve-c' + k)]);
  });
  veItems.push(
    ['res', 20, 196, 480, 150, 'tfastapi-json red', '<span id="tfastapi-ve-rest">–</span>'],
    ['st', 520, 196, 120, 34, 'tfastapi-st red', '<span id="tfastapi-ve-stt">422</span>'],
    ['note', 520, 240, 260, 106, 'tfastapi-note amber', '<span id="tfastapi-ve-nt">–</span>'],
    K.moral('moral', '形のエラーは 422 が自動で返る。意味のエラーはあなたが分かりやすく投げる')
  );
  var veMark = function (a, n) {
    VE.forEach(function (r, k) {
      var done = k < n;
      a.text('tfastapi-ve-c' + k, done ? (r[3] ? 'OK' : 'エラー') : '–');
      K.tone(a, 'tfastapi-ve-c' + k + ' tfastapi-ve-r' + k, done ? (r[3] ? 'green' : 'red') : 'gray');
    });
  };
  var ERR2 = '{<span class="k">"detail"</span>: [\n {<span class="k">"type"</span>: <span class="e">"less_than_equal"</span>, <span class="k">"loc"</span>: [<span class="s">"body"</span>, <span class="s">"stars"</span>],\n  <span class="k">"msg"</span>: <span class="s">"Input should be less than or equal to 5"</span>},\n {<span class="k">"type"</span>: <span class="e">"string_too_short"</span>, <span class="k">"loc"</span>: [<span class="s">"body"</span>, <span class="s">"text"</span>],\n  <span class="k">"msg"</span>: <span class="s">"String should have at least 10 characters"</span>}\n]}';
  var ve = K.build('tfastapi-ve-', veItems, [], [
    { line: K.lns(veCode, 'class Review', 'book_id: int = Field', 'stars: int', 'text: str', 'reviewer: str'), show: 'body rh r0 r1 r2 r3',
      say: '型だけでは「int である」としか言えません。<code>Field(...)</code> は<b>制約</b>を加えます: 正の ID、星 1〜5、10〜500 文字の本文、パターンに合うレビュアー名。',
      fx: function (a) { veMark(a, 0); } },
    { line: K.lns(veCode, 'book_id: int = Field(gt=0)'), show: 'body rh r0 r1 r2 r3',
      say: 'Pydantic は各フィールドをルールと照らし合わせます。<code>book_id</code> の 7 は 0 より大きいので <b>OK</b>。',
      fx: function (a) { veMark(a, 1); } },
    { line: K.lns(veCode, 'stars: int = Field(ge=1, le=5)'), show: 'body rh r0 r1 r2 r3',
      say: '<code>stars</code> は 6 ですが、ルールは <code>le=5</code>（5 以下）なので <b>エラー</b>。型は正しくても、値が違いました。',
      fx: function (a) { veMark(a, 2); } },
    { line: K.lns(veCode, 'text: str = Field(min_length=10'), show: 'body rh r0 r1 r2 r3',
      say: '<code>"Great!"</code> は 6 文字しかなく、<code>min_length=10</code> を下回るので <b>エラー</b>。レビュアー名はパターンに合っているので OK です。',
      fx: function (a) { veMark(a, 4); } },
    { line: K.lns(veCode, 'def add_review(review: Review)'), show: 'body rh r0 r1 r2 r3 res st note',
      say: 'Pydantic は最初の問題で止まりません。<b>422</b> は<b>全 ' + VE_BAD + ' 件のエラー</b>を、それぞれの <code>loc</code> 付きで返します。クライアントは悪いフィールドを一度に全部示せます。',
      fx: function (a, $) {
        veMark(a, 4); a.text('tfastapi-ve-rest', ERR2); a.text('tfastapi-ve-stt', '422'); K.tone(a, $('st res'), 'red');
        a.text('tfastapi-ve-nt', '関数は<b>実行されていません</b>。フォームは <code>loc</code> を使って、そのフィールドの横に「星は 5 つまで」と表示できます。'); K.tone(a, $('note'), 'amber');
      } },
    { line: K.lns(veCode, 'def list_reviews(', 'limit: Annotated[int, Query(ge=1, le=100)]'), show: 'res st note',
      say: 'クエリやパスのパラメーターも <code>Annotated[int, Query(ge=1, le=100)]</code> で同じルールを持てます。<code>?limit=500</code> はテーブルの半分を読み込む前に拒否されます。',
      fx: function (a, $) {
        a.text('tfastapi-ve-rest', '<span class="d">GET /reviews?limit=500</span>\n{<span class="k">"detail"</span>: [{\n  <span class="k">"type"</span>: <span class="e">"less_than_equal"</span>,\n  <span class="k">"loc"</span>: [<span class="s">"query"</span>, <span class="s">"limit"</span>],\n  <span class="k">"msg"</span>: <span class="s">"Input should be less than or equal to 100"</span>}]}');
        a.text('tfastapi-ve-stt', '422'); K.tone(a, $('st res'), 'red');
        a.text('tfastapi-ve-nt', 'ページサイズの上限が、不注意なクライアント 1 つからデータベースを守ります。'); K.tone(a, $('note'), 'blue');
      } },
    { line: K.lns(veCode, 'if review.book_id not in BOOKS', 'raise HTTPException'), show: 'res st note',
      say: '本 99 へのレビューは<b>形</b>は正しいのに、本が存在しません。これは<b>意味</b>のエラーなので、あなたのコードが <code>HTTPException(404)</code> を投げます。',
      fx: function (a, $) {
        a.text('tfastapi-ve-rest', '<span class="d">POST /reviews  {"book_id": 99, ...valid}</span>\n\n{<span class="k">"detail"</span>: <span class="s">"Book not found"</span>}');
        a.text('tfastapi-ve-stt', '404'); K.tone(a, $('st res'), 'amber');
        a.text('tfastapi-ve-nt', '検証が見るのはデータの<b>形</b>です。どの本が存在するかという<b>事実</b>を知っているのは、あなたのコードだけです。'); K.tone(a, $('note'), 'amber');
      } },
    { line: K.lns(veCode, 'class OutOfStock', '@app.exception_handler', 'return JSONResponse', '"error": "out_of_stock"', 'raise OutOfStock'), show: 'res st note',
      say: '独自のエラー型には<b>例外ハンドラー</b>を登録します。奥のコードは <code>OutOfStock</code> を投げ、1 つのハンドラーがそれを一貫した <b>409</b> の JSON 応答に変えます。',
      fx: function (a, $) {
        a.text('tfastapi-ve-rest', '<span class="d">POST /reviews  {"book_id": 8, ...}  在庫 = 0</span>\n\n{<span class="k">"error"</span>: <span class="s">"out_of_stock"</span>,\n <span class="k">"book_id"</span>: <span class="n">8</span>}');
        a.text('tfastapi-ve-stt', '409'); K.tone(a, $('st res'), 'purple');
        a.text('tfastapi-ve-nt', 'サービスは普通の Python の例外を投げ、HTTP への対応付けは<b>1 か所</b>にまとまります。'); K.tone(a, $('note'), 'purple');
      } },
    { line: K.lns(veCode, '@app.post("/reviews", status_code=201)', 'return save(review)'), show: 'body rh r0 r1 r2 r3 st note moral',
      say: '本文を直す（星 5、もっと長い本文）と、すべてのルールを通過します。レビューは保存され、API は <b>201 Created</b> を返します。',
      fx: function (a, $) {
        VE.forEach(function (r, k) { a.text('tfastapi-ve-c' + k, 'OK'); K.tone(a, 'tfastapi-ve-c' + k + ' tfastapi-ve-r' + k, 'green'); });
        a.text('tfastapi-ve-stt', '201'); K.tone(a, $('st'), 'green');
        a.text('tfastapi-ve-nt', '422 = 形が不正（自動） · 404 / 409 = 意味が不正（あなたが投げる） · 201 = 作成済み'); K.tone(a, $('note'), 'green');
      } }
  ]);
  S.push({
    level: 'mid', id: 'validation-errors', title: 'リクエストの検証とエラー', pillar: '検証', file: 'reviews.py',
    tag: '<b>Field</b> と <b>Query</b> の制約は不正な入力を詳しい 422 で拒否します。<b>HTTPException</b> と例外ハンドラーは、あなたのコードにしか分からないエラーを伝えます。',
    code: veCode, html: ve.html, steps: ve.steps
  });

  /* ======================= 2. Dependencies with Depends ======================= */
  var DP_PAGE = 3, DP_SIZE = 20;
  var DP_OFFSET = (DP_PAGE - 1) * DP_SIZE;
  if (DP_OFFSET !== 40) throw new Error('dependencies: data');
  var dpCode = [
    'from typing import Annotated',
    'from fastapi import Depends, FastAPI, Header, HTTPException',
    'from sqlalchemy.orm import Session',
    '',
    'def paging(page: int = 1, size: int = 20) -> dict:',
    '    return {"offset": (page - 1) * size, "limit": size}',
    '',
    'def get_db():',
    '    db = SessionLocal()',
    '    try:',
    '        yield db',
    '    finally:',
    '        db.close()',
    '',
    'DB = Annotated[Session, Depends(get_db)]',
    '',
    'def current_shop(x_shop_id: Annotated[str, Header()], db: DB):',
    '    shop = db.get(Shop, x_shop_id)',
    '    if shop is None:',
    '        raise HTTPException(status_code=401, detail="Unknown shop")',
    '    return shop',
    '',
    'Paging = Annotated[dict, Depends(paging)]',
    'CurrentShop = Annotated[Shop, Depends(current_shop)]',
    '',
    'app = FastAPI()',
    '',
    '@app.get("/orders")',
    'def list_orders(p: Paging, db: DB, shop: CurrentShop):',
    '    return orders_for(db, shop, p["offset"], p["limit"])',
    '',
    '# tests: app.dependency_overrides[get_db] = fake_db'
  ].join('\n');
  var dp = K.build('tfastapi-dp-', [
    ['req', 20, 16, 360, 64, 'tfastapi-box blue', '<span class="tfastapi-h">GET /orders?page=3&amp;size=20</span><code>X-Shop-Id: kyoto-02</code>'],
    ['dup', 400, 16, 380, 64, 'tfastapi-note red', '依存関係がないと、どのエンドポイントもページ分け、セッション、店舗のチェックを繰り返します。'],
    ['pg', 20, 110, 220, 70, 'tfastapi-srv purple', 'paging()<small id="tfastapi-dp-pgt">page、size をクエリから</small>'],
    ['db', 290, 110, 220, 70, 'tfastapi-srv amber', 'get_db()<small id="tfastapi-dp-dbt">セッションを 1 つ yield</small>'],
    ['sh', 560, 110, 220, 70, 'tfastapi-srv blue', 'current_shop()<small id="tfastapi-dp-sht">ヘッダー + db → Shop</small>'],
    ['ep', 240, 232, 320, 60, 'tfastapi-srv green', 'list_orders(p, db, shop)<small id="tfastapi-dp-ept">準備済みの値を受け取る</small>'],
    ['tl', 20, 306, 760, 80, 'tfastapi-note gray', '<span id="tfastapi-dp-tlt">–</span>'],
    K.moral('moral', '必要なものは依存関係として一度だけ書く。解決、共有、後片付けは FastAPI が行う')
  ], [
    ['w0', 'M130 180 L300 230'],
    ['w1', 'M400 180 L400 228'],
    ['w2', 'M670 180 L500 230'],
    ['w3', 'M510 145 L556 145'],
    ['w4', 'M400 72 L400 106', 'dashed']
  ], [
    { line: K.lns(dpCode, '@app.get("/orders")', 'def list_orders'), show: 'req dup',
      say: 'PaperKite には 20 のエンドポイントがあり、どれもページ分け、データベースのセッション、呼び出し元の店舗が必要です。そのコードを全関数にコピーすると、バグも増えていきます。' },
    { line: K.lns(dpCode, 'def paging', 'return {"offset"', 'Paging = Annotated'), show: 'req pg', w: 'w0',
      say: '<b>依存関係</b>は普通の関数です。<code>p: Paging</code> と宣言すると、FastAPI は先に <code>paging()</code> を呼び、その引数もリクエストから読みます。',
      fx: function (a, $) { a.text('tfastapi-dp-pgt', 'page、size をクエリから'); } },
    { line: K.lns(dpCode, 'return {"offset"'), show: 'req pg', w: 'w0',
      say: 'ページ ' + DP_PAGE + '、サイズ ' + DP_SIZE + ' becomes <b>offset ' + DP_OFFSET + '</b>、limit ' + DP_SIZE + 'になります。エンドポイントは dict を受け取るだけで、計算は 1 か所にまとまります。',
      fx: function (a, $) { a.text('tfastapi-dp-pgt', 'offset ' + DP_OFFSET + '、limit ' + DP_SIZE); a.flash($('pg')); } },
    { line: K.lns(dpCode, 'def get_db', 'yield db', 'finally:', 'db.close()'), show: 'req pg db', w: 'w0 w1',
      say: '<code>get_db</code> は <b>yield</b> を使います。yield の前のコードがセッションを開き、その値が注入され、エンドポイントの終了後に <code>finally</code> の部分がセッションを閉じます。エラーのときもです。',
      fx: function (a, $) { a.text('tfastapi-dp-dbt', 'セッションを 1 つ yield'); } },
    { line: K.lns(dpCode, 'def current_shop', 'shop = db.get', 'return shop'), show: 'req pg db sh', w: 'w0 w1 w2 w3',
      say: '依存関係は<b>自分の依存関係</b>を持てます。<code>current_shop</code> は <code>X-Shop-Id</code> ヘッダーを読み、店舗を探すために <code>get_db</code> のセッションを使います。',
      fx: function (a, $) { a.text('tfastapi-dp-sht', 'ヘッダー + db → Shop'); } },
    { line: K.lns(dpCode, 'def list_orders', 'def current_shop'), show: 'req pg db sh ep', w: 'w0 w1 w2 w3',
      say: '<code>get_db</code> は <code>current_shop</code> とエンドポイントの 2 か所で必要ですが、実行は<b>リクエストごとに 1 回</b>です。どちらも同じセッションを受け取ります（依存関係のキャッシュ）。',
      fx: function (a, $) { a.text('tfastapi-dp-dbt', '1 回だけ実行、2 か所で共有'); a.text('tfastapi-dp-ept', '準備済みの値を受け取る'); K.tone(a, $('ep'), 'green'); a.flash($('db')); } },
    { line: K.lns(dpCode, 'def list_orders', 'return orders_for'), show: 'req pg db sh ep tl', w: 'w0 w1 w2 w3',
      say: 'リクエストの順序: 依存関係のグラフを解決し、エンドポイントを実行し、応答を送り、その後で <code>yield</code> の後のコードで片付けます。',
      fx: function (a, $) {
        a.text('tfastapi-dp-tlt', '① paging() → ② get_db() がセッションを開く → ③ current_shop() → ④ list_orders() → ⑤ レスポンス → ⑥ <code>db.close()</code>');
        K.tone(a, $('tl'), 'blue'); a.text('tfastapi-dp-ept', '準備済みの値を受け取る'); K.tone(a, $('ep'), 'green');
      } },
    { line: K.lns(dpCode, 'if shop is None', 'raise HTTPException(status_code=401'), show: 'req pg db sh ep tl', w: 'w0 w1 w2 w3',
      say: '知らない店舗 ID だと <code>current_shop</code> が <b>401</b> を投げます。エンドポイントは実行されないので、チェックを忘れるエンドポイントはありません。セッションはそれでも閉じられます。',
      fx: function (a, $) {
        a.text('tfastapi-dp-sht', '401 Unknown shop を投げる'); a.text('tfastapi-dp-ept', '呼ばれない'); K.tone(a, $('ep'), 'gray');
        a.text('tfastapi-dp-tlt', '① paging() → ② get_db() → ③ current_shop() が <b>401 を投げる</b> → エンドポイントは飛ばす → ⑥ <code>db.close()</code> は実行される');
        K.tone(a, $('tl'), 'red');
      } },
    { line: K.lns(dpCode, '# tests: app.dependency_overrides', 'DB = Annotated', 'CurrentShop = Annotated'), show: 'req pg db sh ep tl moral', w: 'w0 w1 w2 w3',
      say: '<code>DB</code> や <code>CurrentShop</code> のような <code>Annotated</code> の別名で、再利用は 1 語で済みます。テストでは <code>dependency_overrides</code> が <code>get_db</code> をフェイクに差し替えます。',
      fx: function (a, $) {
        a.text('tfastapi-dp-sht', 'ヘッダー + db → Shop'); a.text('tfastapi-dp-ept', '準備済みの値を受け取る'); K.tone(a, $('ep'), 'green');
        a.text('tfastapi-dp-tlt', '再利用: <code>def any_endpoint(db: DB, shop: CurrentShop)</code> · テスト: <code>app.dependency_overrides[get_db] = fake_db</code>');
        K.tone(a, $('tl'), 'green');
      } }
  ]);
  S.push({
    level: 'mid', id: 'dependencies', title: 'Depends による依存関係', pillar: '設計', file: 'deps.py',
    tag: '<b>Depends</b> を使えば、共通で必要なもの（ページ分け、DB セッション、今の店舗）を一度だけ書けます。FastAPI が<b>グラフ</b>を作り、リクエストごとに各部品を 1 回実行し、<b>yield</b> の後で片付けます。',
    code: dpCode, html: dp.html, steps: dp.steps
  });

  /* ======================= 3. Database access with sessions ======================= */
  var DB_ROWS = [[7, 'Tea at Midnight', 4], [8, 'Quiet Servers', 0], [9, 'Paper Cranes', 12]];
  var DB_MIN = 1, DB_ADD = 5, DB_ID = 8;
  var DB_HIT = DB_ROWS.filter(function (r) { return r[2] >= DB_MIN; }).map(function (r) { return r[0]; });
  var DB_NEW = DB_ROWS[1][2] + DB_ADD;
  var DB_POOL = 5, DB_OVER = 10;
  if (DB_HIT.join() !== '7,9' || DB_NEW !== 5 || DB_POOL + DB_OVER !== 15 || DB_ROWS[1][0] !== DB_ID) throw new Error('database-access: data');
  var dbCode = [
    'from typing import Annotated',
    'from fastapi import Depends, FastAPI, HTTPException',
    'from sqlalchemy import String, create_engine, select',
    'from sqlalchemy.orm import (DeclarativeBase, Mapped,',
    '                            Session, mapped_column)',
    '',
    'engine = create_engine("sqlite:///./paperkite.db",',
    '    connect_args={"check_same_thread": False})',
    '',
    'class Base(DeclarativeBase):',
    '    pass',
    '',
    'class Book(Base):',
    '    __tablename__ = "books"',
    '    id: Mapped[int] = mapped_column(primary_key=True)',
    '    title: Mapped[str] = mapped_column(String(200))',
    '    stock: Mapped[int] = mapped_column(default=0)',
    '',
    'Base.metadata.create_all(engine)   # dev only; use Alembic',
    '',
    'def get_session():',
    '    with Session(engine) as session:',
    '        yield session',
    '',
    'SessionDep = Annotated[Session, Depends(get_session)]',
    'app = FastAPI()',
    '',
    '@app.get("/books")',
    'def list_books(session: SessionDep, min_stock: int = 0):',
    '    stmt = (select(Book).where(Book.stock >= min_stock)',
    '            .order_by(Book.id))',
    '    return [{"id": b.id, "title": b.title, "stock": b.stock}',
    '            for b in session.scalars(stmt)]',
    '',
    '@app.post("/books/{book_id}/restock")',
    'def restock(book_id: int, qty: int, session: SessionDep):',
    '    book = session.get(Book, book_id)',
    '    if book is None:',
    '        raise HTTPException(status_code=404, detail="Book not found")',
    '    book.stock += qty',
    '    session.commit()',
    '    session.refresh(book)',
    '    return {"id": book.id, "stock": book.stock}'
  ].join('\n');
  var DBW = [34, 140, 50];
  var dbItems = [
    ['eng', 20, 16, 200, 64, 'tfastapi-srv purple', 'engine<small>アプリに 1 つ · プールを持つ</small>'],
    ['pool', 20, 92, 200, 112, 'tfastapi-box purple', '<span class="tfastapi-h">接続プール</span><span class="tfastapi-db-slots" id="tfastapi-db-slots"></span><small id="tfastapi-db-pt">空いている接続を再利用</small>'],
    ['ses', 250, 16, 230, 64, 'tfastapi-srv amber', '<span id="tfastapi-db-sest">Session</span><small id="tfastapi-db-sess">リクエストごとに 1 つ</small>'],
    ['sql', 250, 92, 230, 110, 'tfastapi-json gray', '<span id="tfastapi-db-sqlt">–</span>'],
    ['th', 510, 16, 270, 22, 'tfastapi-row tfastapi-head', cell(DBW[0], 'id') + cell(DBW[1], 'title') + cell(DBW[2], 'stock', 'r')]
  ];
  DB_ROWS.forEach(function (r, k) {
    dbItems.push(['t' + k, 510, 42 + k * 36, 270, 32, 'tfastapi-row gray', cell(DBW[0], String(r[0]), 'm') + cell(DBW[1], r[1]) + cell(DBW[2], String(r[2]), 'r m', 'tfastapi-db-s' + k)]);
  });
  dbItems.push(
    ['res', 510, 160, 270, 100, 'tfastapi-json green', '<span id="tfastapi-db-rest">–</span>'],
    ['req', 20, 216, 460, 40, 'tfastapi-req blue', '<span class="m" id="tfastapi-db-m">GET</span><span id="tfastapi-db-rq">/books?min_stock=1</span>'],
    ['note', 20, 272, 760, 70, 'tfastapi-note amber', '<span id="tfastapi-db-nt">–</span>'],
    K.moral('moral', 'engine はアプリに 1 つ、セッションはリクエストごとに 1 つ、commit は意図して、必ず閉じる')
  );
  var dbSlots = function (a, used, waiting) {
    var h = '';
    for (var k = 0; k < DB_POOL + DB_OVER; k++) h += '<i class="' + (k < used ? (k < DB_POOL ? 'u' : 'o') : (k < DB_POOL ? '' : 'x')) + '"></i>';
    a.text('tfastapi-db-slots', h + (waiting ? '<em>+' + waiting + ' waiting</em>' : ''));
  };
  var dbRows = function (a, hit, stock) {
    DB_ROWS.forEach(function (r, k) {
      K.tone(a, 'tfastapi-db-t' + k, hit.indexOf(r[0]) >= 0 ? 'green' : 'gray');
      a.text('tfastapi-db-s' + k, String(k === 1 ? stock : r[2]));
    });
  };
  var db = K.build('tfastapi-db-', dbItems, [], [
    { line: K.lns(dbCode, 'engine = create_engine', 'check_same_thread'), show: 'eng pool',
      say: '<b>engine</b> はデータベースの URL を知っていて、開いた接続の<b>プール</b>を持ちます。起動時に一度だけ作りましょう。リクエストごとに接続を開くのは遅いからです。',
      fx: function (a) { dbSlots(a, 0, 0); a.text('tfastapi-db-pt', '空いている接続を再利用'); } },
    { line: K.lns(dbCode, 'class Book(Base)', '__tablename__', 'id: Mapped[int]', 'title: Mapped[str]', 'stock: Mapped[int]', 'create_all'), show: 'eng pool th t0 t1 t2',
      say: '<b>ORM モデル</b>は Python のクラスをテーブルに対応させます: <code>Book</code> ↔ <code>books</code>。<code>create_all</code> はデモなら十分ですが、実際のプロジェクトでは <b>Alembic</b> のマイグレーションでテーブルを変更します。',
      fx: function (a) { dbSlots(a, 0, 0); dbRows(a, [], 0); } },
    { line: K.lns(dbCode, 'def get_session', 'with Session(engine)', 'yield session', 'SessionDep'), show: 'eng pool ses th t0 t1 t2',
      say: '<b>Session</b> は作業の単位です。yield の依存関係がリクエストごとに専用のセッションを渡し、<code>with</code> ブロックが最後に閉じます。',
      fx: function (a) { dbSlots(a, 0, 0); dbRows(a, [], 0); a.text('tfastapi-db-sest', 'Session'); a.text('tfastapi-db-sess', 'リクエストごとに 1 つ'); } },
    { line: K.lns(dbCode, '@app.get("/books")', 'def list_books'), show: 'eng pool ses th t0 t1 t2 req',
      say: '<code>GET /books?min_stock=1</code> が届きます。最初のクエリのときに、セッションはプールから<b>接続を借ります</b>。',
      fx: function (a, $) { dbSlots(a, 1, 0); dbRows(a, [], 0); a.text('tfastapi-db-m', 'GET'); a.text('tfastapi-db-rq', '/books?min_stock=1'); a.text('tfastapi-db-pt', 'このリクエストが 1 本借用中'); if (!a.instant) a.send($('pool'), $('ses'), 'conn'); } },
    { line: K.lns(dbCode, 'stmt = (select(Book)', '.order_by(Book.id)', 'session.scalars(stmt)'), show: 'eng pool ses sql th t0 t1 t2 req',
      say: '<code>select(Book).where(...)</code> は<b>バインドパラメーター</b>付きの SQL になり、文字列を貼り付けることはないので SQL インジェクションに安全です。本 7 と 9 が一致します。',
      fx: function (a) {
        dbSlots(a, 1, 0); dbRows(a, DB_HIT, 0);
        a.text('tfastapi-db-sqlt', 'SELECT id, title, stock\nFROM books\nWHERE stock &gt;= ?\nORDER BY id\n<span class="d">-- params: (1,)</span>');
      } },
    { line: K.lns(dbCode, 'return [{"id": b.id', 'for b in session.scalars'), show: 'eng pool ses sql th t0 t1 t2 req res',
      say: '行は ' + DB_HIT.length + ' 個の JSON オブジェクトになります。リクエストが終わるとセッションが閉じ、接続は次のリクエストのために<b>プールへ戻ります</b>。',
      fx: function (a) {
        dbSlots(a, 0, 0); dbRows(a, DB_HIT, 0); a.text('tfastapi-db-pt', 'プールへ返却済み');
        a.text('tfastapi-db-rest', '[{<span class="k">"id"</span>: <span class="n">7</span>, <span class="k">"stock"</span>: <span class="n">4</span>, ...},\n {<span class="k">"id"</span>: <span class="n">9</span>, <span class="k">"stock"</span>: <span class="n">12</span>, ...}]');
      } },
    { line: K.lns(dbCode, 'def restock', 'book = session.get', 'book.stock += qty'), show: 'eng pool ses sql th t0 t1 t2 req',
      say: '<code>POST /books/8/restock?qty=5</code>: <code>session.get</code> が行を読み込みます。<code>book.stock</code> を変えても、セッションの中で<b>変更あり</b>の印が付くだけで、まだ何も保存されません。',
      fx: function (a, $) {
        dbSlots(a, 1, 0); dbRows(a, [DB_ID], 0); a.text('tfastapi-db-m', 'POST'); a.text('tfastapi-db-rq', '/books/8/restock?qty=5');
        a.text('tfastapi-db-sest', 'Session · 変更 1 件'); a.text('tfastapi-db-sess', '在庫 0 → 5、未保存'); a.text('tfastapi-db-pt', 'このリクエストが 1 本借用中');
        a.text('tfastapi-db-sqlt', 'SELECT ... FROM books\nWHERE id = ?\n<span class="d">-- params: (8,)</span>');
      } },
    { line: K.lns(dbCode, 'session.commit()', 'session.refresh(book)', 'return {"id": book.id'), show: 'eng pool ses sql th t0 t1 t2 req res',
      say: '<code>commit()</code> は UPDATE を送ってトランザクションを終え、<code>refresh()</code> は行を読み直します。在庫は <b>' + DB_NEW + '</b> になりました。commit を忘れると、閉じるときに変更はロールバックされます。',
      fx: function (a) {
        dbSlots(a, 1, 0); dbRows(a, [DB_ID], DB_NEW); a.text('tfastapi-db-sest', 'Session'); a.text('tfastapi-db-sess', 'コミット済み');
        a.text('tfastapi-db-sqlt', 'UPDATE books SET stock = ?\nWHERE id = ?\n<span class="d">-- params: (5, 8)</span>\nCOMMIT');
        a.text('tfastapi-db-rest', '{<span class="k">"id"</span>: <span class="n">8</span>, <span class="k">"stock"</span>: <span class="n">' + DB_NEW + '</span>}');
      } },
    { line: K.lns(dbCode, 'engine = create_engine'), show: 'eng pool ses th t0 t1 t2 note moral',
      say: '負荷がかかると、処理中のリクエストはそれぞれ接続を 1 本持ちます。既定のキュープールで使えるのは <b>' + DB_POOL + ' + ' + DB_OVER + ' オーバーフロー = ' + (DB_POOL + DB_OVER) + '</b> 本まで。16 本目のリクエストは待ち、プールのタイムアウト（既定 30 秒）で諦めます。',
      fx: function (a) {
        dbSlots(a, DB_POOL + DB_OVER, 1); dbRows(a, [], DB_NEW); a.text('tfastapi-db-pt', '全 ' + (DB_POOL + DB_OVER) + ' 本使用中'); a.text('tfastapi-db-sest', 'Session'); a.text('tfastapi-db-sess', 'リクエストごとに 1 つ');
        a.text('tfastapi-db-nt', 'プールの大きさは<b>データベース</b>が受け止められる数に、アプリのプロセス数を掛けて考えます。4 ワーカー × 15 = 60 本の接続になりえます。');
      } }
  ]);
  if (4 * (DB_POOL + DB_OVER) !== 60) throw new Error('database-access: pool maths');
  S.push({
    level: 'mid', id: 'database-access', title: 'セッションによるデータベースアクセス', pillar: 'データ', file: 'db.py',
    tag: '接続プールを持つ <b>engine</b>、yield の依存関係による<b>リクエストごとのセッション</b>、安全な <b>select()</b> クエリ、そして変更ごとの明示的な <b>commit</b>。',
    code: dbCode, html: db.html, steps: db.steps
  });

  /* ======================= 4. Response models and status codes ======================= */
  var RM_ROW = [['id', '42', 1], ['name', '"Aoi Kimura"', 1], ['email', '"aoi@example.com"', 1], ['password_hash', '"$2b$12$…"', 0], ['is_admin', 'false', 0]];
  var RM_OUT = RM_ROW.filter(function (f) { return f[2]; }).length;
  if (RM_OUT !== 3 || RM_ROW.length - RM_OUT !== 2) throw new Error('response-models: data');
  /* code, name, who sends it */
  var RM_CODES = [['200', 'OK', 'あなた（既定）', 'green'], ['201', 'Created', 'あなた（作成時）', 'green'], ['204', 'No Content', 'あなた（削除時）', 'green'],
    ['401', 'Unauthorized', '認証の依存関係', 'amber'], ['404', 'Not Found', 'あなた / ルートなし', 'amber'], ['409', 'Conflict', 'あなた（重複時）', 'amber'],
    ['422', 'Unprocessable Content', 'FastAPI', 'red'], ['500', 'Internal Server Error', 'バグ', 'red']];
  if (RM_CODES.length !== 8) throw new Error('response-models: codes');
  var rmCode = [
    'from fastapi import FastAPI, HTTPException, status',
    'from pydantic import BaseModel, ConfigDict',
    '',
    'class MemberIn(BaseModel):',
    '    name: str',
    '    email: str',
    '    password: str',
    '',
    'class MemberOut(BaseModel):',
    '    model_config = ConfigDict(from_attributes=True)',
    '    id: int',
    '    name: str',
    '    email: str',
    '',
    'app = FastAPI()',
    '',
    '@app.post("/members", response_model=MemberOut,',
    '          status_code=status.HTTP_201_CREATED)',
    'def create_member(data: MemberIn):',
    '    if email_taken(data.email):',
    '        raise HTTPException(status.HTTP_409_CONFLICT,',
    '                            "Email already registered")',
    '    return save_member(data)  # ORM row with password_hash',
    '',
    '@app.get("/members/{member_id}")',
    'def get_member(member_id: int) -> MemberOut:',
    '    ...',
    '',
    '@app.delete("/members/{member_id}",',
    '            status_code=status.HTTP_204_NO_CONTENT)',
    'def delete_member(member_id: int) -> None:',
    '    remove_member(member_id)'
  ].join('\n');
  var rmItems = [
    ['in', 20, 16, 230, 112, 'tfastapi-json blue', '<span class="d">POST /members</span>\n{<span class="k">"name"</span>: <span class="s">"Aoi Kimura"</span>,\n <span class="k">"email"</span>: <span class="s">"aoi@example.com"</span>,\n <span class="k">"password"</span>: <span class="s">"••••••••"</span>}'],
    ['rowh', 270, 16, 250, 22, 'tfastapi-row tfastapi-head', cell(220, '返されたオブジェクト（ORM の行）')]
  ];
  RM_ROW.forEach(function (f, k) {
    rmItems.push(['f' + k, 270, 42 + k * 34, 250, 30, 'tfastapi-row gray', cell(96, f[0], 'm') + cell(124, f[1], 'm')]);
  });
  rmItems.push(
    ['flt', 540, 16, 240, 60, 'tfastapi-srv purple', 'response_model = MemberOut<small>id、name、email だけが通る</small>'],
    ['out', 540, 90, 240, 110, 'tfastapi-json green', '<span class="d" id="tfastapi-rm-outh">201 Created</span>\n{<span class="k">"id"</span>: <span class="n">42</span>,\n <span class="k">"name"</span>: <span class="s">"Aoi Kimura"</span>,\n <span class="k">"email"</span>: <span class="s">"aoi@example.com"</span>}'],
    ['st', 540, 210, 240, 34, 'tfastapi-st green', '<span id="tfastapi-rm-stt">201 Created</span>'],
    ['note', 20, 222, 500, 60, 'tfastapi-note amber', '<span id="tfastapi-rm-nt">–</span>'],
    ['ch', 20, 16, 760, 22, 'tfastapi-row tfastapi-head', cell(60, 'コード') + cell(220, '意味') + cell(200, '誰が送るか')]
  );
  RM_CODES.forEach(function (c, k) {
    rmItems.push(['c' + k, 20 + (k % 2) * 385, 44 + Math.floor(k / 2) * 40, 375, 34, 'tfastapi-row ' + c[3],
      '<span class="tfastapi-ad-m">' + c[0] + '</span>' + cell(160, c[1]) + cell(140, c[2], 'm')]);
  });
  rmItems.push(K.moral('moral', 'In と Out のモデルを分け、事実を伝えるステータスコードを選ぶ'));
  var rmFields = function (a, n) {
    RM_ROW.forEach(function (f, k) { K.tone(a, 'tfastapi-rm-f' + k, k < n ? (f[2] ? 'green' : 'red') : 'gray'); });
  };
  var rmAllCodes = 'ch c0 c1 c2 c3 c4 c5 c6 c7';
  var rm = K.build('tfastapi-rm-', rmItems, [], [
    { line: K.lns(rmCode, 'class MemberIn', 'password: str'), show: 'in',
      say: '新しい会員が名前、メールアドレス、<b>パスワード</b>で登録します。<code>MemberIn</code> はクライアントが送ってよいものを表します。' },
    { line: K.lns(rmCode, 'return save_member(data)'), show: 'in rowh f0 f1 f2 f3 f4',
      say: '関数はデータベース層が返したものをそのまま返します。<code>password_hash</code> と <code>is_admin</code> を含む ORM の行です。これをそのまま送ると<b>秘密が漏れます</b>。',
      fx: function (a) { rmFields(a, 0); } },
    { line: K.lns(rmCode, 'class MemberOut', 'id: int', 'response_model=MemberOut'), show: 'in rowh f0 f1 f2 f3 f4 flt',
      say: '<code>response_model=MemberOut</code> は出口の<b>フィルター</b>です。関数が何を返しても、モデルにないフィールドは落とされます。',
      fx: function (a) { rmFields(a, 5); } },
    { line: K.lns(rmCode, 'class MemberOut', 'name: str'), show: 'in rowh f0 f1 f2 f3 f4 flt out',
      say: RM_OUT + ' 個のフィールドが通り、 ' + (RM_ROW.length - RM_OUT) + ' 個は削除されます。パスワードのハッシュと管理者フラグは決して送信されず、ドキュメントにもこの <b>Out</b> のスキーマがそのまま載ります。',
      fx: function (a) { rmFields(a, 5); a.text('tfastapi-rm-outh', '201 Created'); } },
    { line: K.lns(rmCode, 'from_attributes=True'), show: 'in rowh f0 f1 f2 f3 f4 flt out note',
      say: '<code>from_attributes=True</code> で、Pydantic は dict のキーだけでなくオブジェクトの<b>属性</b>（<code>row.name</code>）も読めます。これで ORM の行を入力に使えます。',
      fx: function (a, $) { rmFields(a, 5); a.text('tfastapi-rm-nt', 'v2: <code>ConfigDict(from_attributes=True)</code> · v1 での名前は <code>orm_mode = True</code>'); K.tone(a, $('note'), 'blue'); } },
    { line: K.lns(rmCode, 'status_code=status.HTTP_201_CREATED'), show: 'in rowh f0 f1 f2 f3 f4 flt out st note',
      say: '何かを作成したら、既定の 200 ではなく <b>201 Created</b> を返すべきです。デコレーターで指定すれば、ドキュメントにも載ります。',
      fx: function (a, $) { rmFields(a, 5); a.text('tfastapi-rm-stt', '201 Created'); K.tone(a, $('st out'), 'green'); a.text('tfastapi-rm-outh', '201 Created');
        a.text('tfastapi-rm-nt', '<code>fastapi.status</code> の名前を使いましょう。<code>HTTP_201_CREATED</code> のほうが、ただの 201 より読みやすいです。'); K.tone(a, $('note'), 'green'); } },
    { line: K.lns(rmCode, 'if email_taken', 'HTTP_409_CONFLICT', '"Email already registered"'), show: 'in st note',
      say: '同じメールアドレスでもう一度登録するのは、正しいリクエストだが既存データとぶつかる、という状況です: <b>409 Conflict</b>。クライアントは「このメールアドレスは登録済みです」と表示できます。',
      fx: function (a, $) { a.text('tfastapi-rm-stt', '409 Conflict'); K.tone(a, $('st'), 'amber');
        a.text('tfastapi-rm-nt', '<code>{"detail": "Email already registered"}</code> · 400 でも 500 でもなく、本当に起きたことを伝える'); K.tone(a, $('note'), 'amber'); } },
    { line: K.lns(rmCode, '@app.delete', 'HTTP_204_NO_CONTENT', 'def delete_member'), show: 'in st note',
      say: '削除に成功したら <b>204 No Content</b> を返します。本文のまったくない成功です。戻り値の型 <code>-&gt; None</code> もそれに合っています。',
      fx: function (a, $) { a.text('tfastapi-rm-stt', '204 No Content'); K.tone(a, $('st'), 'green');
        a.text('tfastapi-rm-nt', '戻り値の型 <code>-&gt; MemberOut</code> は、<code>get_member</code> のように <code>response_model=MemberOut</code> と同じ働きをします。'); K.tone(a, $('note'), 'blue'); } },
    { line: K.lns(rmCode, 'from fastapi import FastAPI, HTTPException, status'), show: rmAllCodes + ' moral',
      say: 'よく使うコードの簡単な地図です。2xx: うまくいった。4xx: クライアントが何かを直す必要がある。5xx: サーバーが失敗した、直すべきバグです。' }
  ]);
  S.push({
    level: 'mid', id: 'response-models', title: 'レスポンスモデルとステータスコード', pillar: '契約', file: 'members.py',
    tag: '<b>レスポンスモデル</b>は API から出ていくものをフィルターし（パスワードのハッシュは出さない）、正しい<b>ステータスコード</b>は何が起きたかをクライアントに伝えます: 201、204、404、409、422。',
    code: rmCode, html: rm.html, steps: rm.steps
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'validation-errors': {
      facts: [
        ['Field(...)', '本文フィールドの制約: gt、ge、lt、le、min_length、max_length、pattern'],
        ['Annotated[int, Query(...)]', 'クエリ、パス、ヘッダーのパラメーターにも同じ制約'],
        ['422 の detail', 'エラーのリスト。それぞれ type、loc、msg、input を持つ'],
        ['exception_handler', '独自の例外クラスを 1 つの HTTP レスポンスの形に対応させる']
      ],
      pitfalls: [
        '本文に <code>{"error": ...}</code> を入れて 200 を返すこと。クライアントも監視も成功したと思ってしまいます。',
        '業務チェック（本は存在するか）をモデルに入れること。そこではデータベースにアクセスする必要があります。',
        '内部の例外メッセージをそのままクライアントに返すこと。テーブル名やパスが漏れることがあります。'
      ],
      uses: [
        '<code>loc</code> を使って、悪いフィールドを 1 つずつ強調する会員登録やレビューのフォーム。',
        'データベースを守るため、ページサイズや文字列の長さに上限を設ける。',
        '全サービスで 1 つのエラー形式。フロントエンドのエラー解析も 1 つで済む。'
      ],
      interview: [
        { q: 'FastAPI が 422 を返すのはいつで、自分で 400 や 404 を返すべきなのはいつ？', a: '422 は、リクエストが宣言した型や制約に合わないときに自動で返ります。存在しないレコード（404）や競合（409）のように、データやルールによるエラーはあなたのコードが投げます。' },
        { q: 'Pydantic が最初のエラーだけでなく全部を報告するのはなぜ？', a: 'クライアントが 1 回のやり取りで全部を直せるようにするためです。エラーにはそれぞれ、リクエスト内の場所が付いています。' }
      ]
    },
    'dependencies': {
      facts: [
        ['Depends(fn)', 'FastAPI がリクエストごとに fn を呼び、その戻り値を注入する'],
        ['yield の依存関係', 'yield の前が準備、後が片付け。エンドポイントが例外を投げても実行される'],
        ['キャッシュ', '1 つのリクエストで 2 回使われた同じ依存関係は 1 回だけ実行（use_cache=True）'],
        ['dependency_overrides', '依存関係を差し替えるための app 上の dict。主にテスト用']
      ],
      pitfalls: [
        '全エンドポイントが使う依存関係で遅い処理をすること。全リクエストがその代償を払います。',
        'yield の依存関係で例外を捕まえて投げ直さないこと。エラーが隠れます。',
        'engine や HTTP クライアントを、起動時に一度ではなく、依存関係の中でリクエストごとに作ること。'
      ],
      uses: [
        'データベースのセッション、現在のユーザー、テナントや店舗、ページ分けと並べ替え。',
        '<code>dependencies=[...]</code> でルーター全体に付ける権限チェック。',
        'テストで本物のサービスをフェイクに差し替える。'
      ],
      interview: [
        { q: 'FastAPI の依存性注入とは？', a: 'エンドポイントは必要なものを Depends で宣言し、FastAPI がリクエストごとにグラフを解決して結果を渡し、yield の後の片付けコードを実行します。' },
        { q: 'データベースが必要なエンドポイントをどうテストする？', a: 'セッションの依存関係をオーバーライドします: app.dependency_overrides[get_db] = テスト用セッションかフェイクを yield する関数。' }
      ]
    },
    'database-access': {
      facts: [
        ['Engine', 'アプリに 1 つ。URL と接続プールを持つ'],
        ['Session', '作業の単位。読み込んだオブジェクトと変更を commit まで追跡する'],
        ['select()', 'SQLAlchemy 2.0 のクエリの書き方。パラメーターは貼り付けずバインドする'],
        ['QueuePool の既定値', 'pool_size=5, max_overflow=10, pool_timeout=30 s']
      ],
      pitfalls: [
        '1 つのセッションを複数のリクエストやスレッドで共有すること。セッションはスレッドセーフではありません。',
        '<code>commit()</code> を忘れ、変更が黙ってロールバックされること。',
        'N+1 クエリ: 一覧を読み込み、関連する行を項目ごとに 1 回ずつ問い合わせること。JOIN か eager loading を使います。'
      ],
      uses: [
        'カタログ、注文、会員の CRUD エンドポイント。',
        '1 つのトランザクションの中で不可分に行うべき在庫の更新。',
        '慎重にページ分けした読み取り専用のレポート用エンドポイント。'
      ],
      interview: [
        { q: 'なぜリクエストごとにセッションを 1 つにする？', a: 'リクエストごとの作業単位とトランザクションを分離でき、並行処理でも安全で、yield の依存関係で片付け（close、rollback）が予測しやすくなるからです。' },
        { q: '接続プールの大きさはどう決める？', a: 'データベースの接続上限を、アプリのプロセス数（ワーカー × レプリカ）で割って決めます。管理作業やバッチ用の余裕も残します。' }
      ]
    },
    'response-models': {
      facts: [
        ['response_model', '出力を検証してフィルターし、ドキュメントのレスポンススキーマにもなる'],
        ['戻り値の型', '現在の FastAPI では <code>-&gt; MemberOut</code> が response_model と同じ働きをする'],
        ['from_attributes', 'オブジェクトの属性（ORM の行）からデータを読む。v1 の名前は orm_mode'],
        ['201 / 204', 'リソースを作成した / 本文のない成功']
      ],
      pitfalls: [
        '入力と出力に 1 つのモデルを使うこと。クライアントが <code>is_admin</code> を設定したり、ハッシュを見たりできてしまいます。',
        '成功はすべて 200 を返すこと。クライアントは作成と更新の違いが分からなくなります。',
        'クライアントのミスに 500 を使うこと。5xx は「こちらのバグ」を意味し、当番の呼び出しにもつながります。'
      ],
      uses: [
        '内部フィールドを決して出してはいけない会員、注文、決済の API。',
        '安定して文書化された出力の契約が大事な公開 API。',
        'ゲートウェイ、再試行、ダッシュボードが正しく動くための一貫したステータスコード。'
      ],
      interview: [
        { q: 'レスポンスにパスワードのハッシュが出ないようにするには？', a: 'そのフィールドを持たない出力モデルを宣言します（response_model か戻り値の型）。関数が何を返しても、FastAPI はそれを通してフィルターします。' },
        { q: '401、403、404 の違いは？', a: '401: 認証されていない（資格情報がない、または不正）。403: 認証済みだが許可されていない。404: リソースが存在しない（存在を隠すために使うこともある）。' }
      ]
    }
  });
})();
