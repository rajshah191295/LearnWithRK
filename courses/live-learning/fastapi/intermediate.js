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
    ['rh', 270, 16, 510, 22, 'tfastapi-row tfastapi-head', cell(VW[0], 'field') + cell(VW[1], 'rule') + cell(VW[2], 'sent') + cell(90, 'result')]
  ];
  VE.forEach(function (r, k) {
    veItems.push(['r' + k, 270, 42 + k * 36, 510, 32, 'tfastapi-row gray', cell(VW[0], r[0], 'm') + cell(VW[1], r[1], 'm') + cell(VW[2], r[2], 'm') + chip('tfastapi-ve-c' + k)]);
  });
  veItems.push(
    ['res', 20, 196, 480, 150, 'tfastapi-json red', '<span id="tfastapi-ve-rest">–</span>'],
    ['st', 520, 196, 120, 34, 'tfastapi-st red', '<span id="tfastapi-ve-stt">422</span>'],
    ['note', 520, 240, 260, 106, 'tfastapi-note amber', '<span id="tfastapi-ve-nt">–</span>'],
    K.moral('moral', 'Shape errors get a 422 for free; meaning errors are yours to raise clearly')
  );
  var veMark = function (a, n) {
    VE.forEach(function (r, k) {
      var done = k < n;
      a.text('tfastapi-ve-c' + k, done ? (r[3] ? 'ok' : 'error') : '–');
      K.tone(a, 'tfastapi-ve-c' + k + ' tfastapi-ve-r' + k, done ? (r[3] ? 'green' : 'red') : 'gray');
    });
  };
  var ERR2 = '{<span class="k">"detail"</span>: [\n {<span class="k">"type"</span>: <span class="e">"less_than_equal"</span>, <span class="k">"loc"</span>: [<span class="s">"body"</span>, <span class="s">"stars"</span>],\n  <span class="k">"msg"</span>: <span class="s">"Input should be less than or equal to 5"</span>},\n {<span class="k">"type"</span>: <span class="e">"string_too_short"</span>, <span class="k">"loc"</span>: [<span class="s">"body"</span>, <span class="s">"text"</span>],\n  <span class="k">"msg"</span>: <span class="s">"String should have at least 10 characters"</span>}\n]}';
  var ve = K.build('tfastapi-ve-', veItems, [], [
    { line: K.lns(veCode, 'class Review', 'book_id: int = Field', 'stars: int', 'text: str', 'reviewer: str'), show: 'body rh r0 r1 r2 r3',
      say: 'Types alone say “an int”. <code>Field(...)</code> adds <b>constraints</b>: a positive id, 1 to 5 stars, a text of 10 to 500 characters, a reviewer name that matches a pattern.',
      fx: function (a) { veMark(a, 0); } },
    { line: K.lns(veCode, 'book_id: int = Field(gt=0)'), show: 'body rh r0 r1 r2 r3',
      say: 'Pydantic checks each field against its rules. <code>book_id</code> 7 is greater than 0: <b>ok</b>.',
      fx: function (a) { veMark(a, 1); } },
    { line: K.lns(veCode, 'stars: int = Field(ge=1, le=5)'), show: 'body rh r0 r1 r2 r3',
      say: '<code>stars</code> is 6, but the rule is <code>le=5</code> (less than or equal to 5): <b>error</b>. The type was right; the value was not.',
      fx: function (a) { veMark(a, 2); } },
    { line: K.lns(veCode, 'text: str = Field(min_length=10'), show: 'body rh r0 r1 r2 r3',
      say: '<code>"Great!"</code> has only 6 characters, below <code>min_length=10</code>: <b>error</b>. The reviewer name matches its pattern: ok.',
      fx: function (a) { veMark(a, 4); } },
    { line: K.lns(veCode, 'def add_review(review: Review)'), show: 'body rh r0 r1 r2 r3 res st note',
      say: 'Pydantic does not stop at the first problem: the <b>422</b> lists <b>all ' + VE_BAD + ' errors</b>, each with its <code>loc</code>, so the client can mark every bad field at once.',
      fx: function (a, $) {
        veMark(a, 4); a.text('tfastapi-ve-rest', ERR2); a.text('tfastapi-ve-stt', '422'); K.tone(a, $('st res'), 'red');
        a.text('tfastapi-ve-nt', 'Your function did <b>not run</b>. A form can show “at most 5 stars” next to the field, using <code>loc</code>.'); K.tone(a, $('note'), 'amber');
      } },
    { line: K.lns(veCode, 'def list_reviews(', 'limit: Annotated[int, Query(ge=1, le=100)]'), show: 'res st note',
      say: 'Query and path parameters take the same rules through <code>Annotated[int, Query(ge=1, le=100)]</code>. <code>?limit=500</code> is refused before it can load half the table.',
      fx: function (a, $) {
        a.text('tfastapi-ve-rest', '<span class="d">GET /reviews?limit=500</span>\n{<span class="k">"detail"</span>: [{\n  <span class="k">"type"</span>: <span class="e">"less_than_equal"</span>,\n  <span class="k">"loc"</span>: [<span class="s">"query"</span>, <span class="s">"limit"</span>],\n  <span class="k">"msg"</span>: <span class="s">"Input should be less than or equal to 100"</span>}]}');
        a.text('tfastapi-ve-stt', '422'); K.tone(a, $('st res'), 'red');
        a.text('tfastapi-ve-nt', 'A maximum page size protects the database from one careless client.'); K.tone(a, $('note'), 'blue');
      } },
    { line: K.lns(veCode, 'if review.book_id not in BOOKS', 'raise HTTPException'), show: 'res st note',
      say: 'A review for book 99 has a valid <b>shape</b>, but the book does not exist. That is a <b>meaning</b> error, so your code raises <code>HTTPException(404)</code>.',
      fx: function (a, $) {
        a.text('tfastapi-ve-rest', '<span class="d">POST /reviews  {"book_id": 99, ...valid}</span>\n\n{<span class="k">"detail"</span>: <span class="s">"Book not found"</span>}');
        a.text('tfastapi-ve-stt', '404'); K.tone(a, $('st res'), 'amber');
        a.text('tfastapi-ve-nt', 'Validation checks the <b>form</b> of data. Only your code knows the <b>facts</b>: which books exist.'); K.tone(a, $('note'), 'amber');
      } },
    { line: K.lns(veCode, 'class OutOfStock', '@app.exception_handler', 'return JSONResponse', '"error": "out_of_stock"', 'raise OutOfStock'), show: 'res st note',
      say: 'For your own error types, register an <b>exception handler</b>. Deep code raises <code>OutOfStock</code>; one handler turns it into a consistent <b>409</b> JSON answer.',
      fx: function (a, $) {
        a.text('tfastapi-ve-rest', '<span class="d">POST /reviews  {"book_id": 8, ...}  stock = 0</span>\n\n{<span class="k">"error"</span>: <span class="s">"out_of_stock"</span>,\n <span class="k">"book_id"</span>: <span class="n">8</span>}');
        a.text('tfastapi-ve-stt', '409'); K.tone(a, $('st res'), 'purple');
        a.text('tfastapi-ve-nt', 'Services raise plain Python exceptions; the HTTP mapping lives in <b>one place</b>.'); K.tone(a, $('note'), 'purple');
      } },
    { line: K.lns(veCode, '@app.post("/reviews", status_code=201)', 'return save(review)'), show: 'body rh r0 r1 r2 r3 st note moral',
      say: 'Fix the body (5 stars, a longer text) and every rule passes: the review is saved and the API answers <b>201 Created</b>.',
      fx: function (a, $) {
        VE.forEach(function (r, k) { a.text('tfastapi-ve-c' + k, 'ok'); K.tone(a, 'tfastapi-ve-c' + k + ' tfastapi-ve-r' + k, 'green'); });
        a.text('tfastapi-ve-stt', '201'); K.tone(a, $('st'), 'green');
        a.text('tfastapi-ve-nt', '422 = bad shape (automatic) · 404 / 409 = bad meaning (yours) · 201 = created'); K.tone(a, $('note'), 'green');
      } }
  ]);
  S.push({
    level: 'mid', id: 'validation-errors', title: 'Request Validation and Errors', pillar: 'Validation', file: 'reviews.py',
    tag: '<b>Field</b> and <b>Query</b> constraints reject bad input with a detailed 422; <b>HTTPException</b> and exception handlers report the errors only your code can see.',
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
    ['dup', 400, 16, 380, 64, 'tfastapi-note red', 'Without dependencies: every endpoint repeats paging, session and shop checks.'],
    ['pg', 20, 110, 220, 70, 'tfastapi-srv purple', 'paging()<small id="tfastapi-dp-pgt">page, size from the query</small>'],
    ['db', 290, 110, 220, 70, 'tfastapi-srv amber', 'get_db()<small id="tfastapi-dp-dbt">yield one session</small>'],
    ['sh', 560, 110, 220, 70, 'tfastapi-srv blue', 'current_shop()<small id="tfastapi-dp-sht">header + db → Shop</small>'],
    ['ep', 240, 232, 320, 60, 'tfastapi-srv green', 'list_orders(p, db, shop)<small id="tfastapi-dp-ept">receives ready values</small>'],
    ['tl', 20, 306, 760, 80, 'tfastapi-note gray', '<span id="tfastapi-dp-tlt">–</span>'],
    K.moral('moral', 'Write a need once as a dependency; FastAPI resolves, shares and cleans it up')
  ], [
    ['w0', 'M130 180 L300 230'],
    ['w1', 'M400 180 L400 228'],
    ['w2', 'M670 180 L500 230'],
    ['w3', 'M510 145 L556 145'],
    ['w4', 'M400 72 L400 106', 'dashed']
  ], [
    { line: K.lns(dpCode, '@app.get("/orders")', 'def list_orders'), show: 'req dup',
      say: 'PaperKite has twenty endpoints, and each needs paging, a database session and the calling shop. Copying that code into every function is how bugs multiply.' },
    { line: K.lns(dpCode, 'def paging', 'return {"offset"', 'Paging = Annotated'), show: 'req pg', w: 'w0',
      say: 'A <b>dependency</b> is a plain function. Declare <code>p: Paging</code> and FastAPI calls <code>paging()</code> first, reading its own parameters from the request.',
      fx: function (a, $) { a.text('tfastapi-dp-pgt', 'page, size from the query'); } },
    { line: K.lns(dpCode, 'return {"offset"'), show: 'req pg', w: 'w0',
      say: 'Page ' + DP_PAGE + ', size ' + DP_SIZE + ' becomes <b>offset ' + DP_OFFSET + '</b>, limit ' + DP_SIZE + '. The endpoint just receives the dict; the maths lives in one place.',
      fx: function (a, $) { a.text('tfastapi-dp-pgt', 'offset ' + DP_OFFSET + ', limit ' + DP_SIZE); a.flash($('pg')); } },
    { line: K.lns(dpCode, 'def get_db', 'yield db', 'finally:', 'db.close()'), show: 'req pg db', w: 'w0 w1',
      say: '<code>get_db</code> uses <b>yield</b>: the code before yield opens a session, the value is injected, and the <code>finally</code> part closes it after the endpoint is done, even after an error.',
      fx: function (a, $) { a.text('tfastapi-dp-dbt', 'yield one session'); } },
    { line: K.lns(dpCode, 'def current_shop', 'shop = db.get', 'return shop'), show: 'req pg db sh', w: 'w0 w1 w2 w3',
      say: 'Dependencies can have <b>their own dependencies</b>. <code>current_shop</code> reads the <code>X-Shop-Id</code> header and needs a session from <code>get_db</code> to look the shop up.',
      fx: function (a, $) { a.text('tfastapi-dp-sht', 'header + db → Shop'); } },
    { line: K.lns(dpCode, 'def list_orders', 'def current_shop'), show: 'req pg db sh ep', w: 'w0 w1 w2 w3',
      say: '<code>get_db</code> is needed twice, by <code>current_shop</code> and by the endpoint, but runs <b>once per request</b>: both get the same session (dependency caching).',
      fx: function (a, $) { a.text('tfastapi-dp-dbt', 'called once, shared ×2'); a.text('tfastapi-dp-ept', 'receives ready values'); K.tone(a, $('ep'), 'green'); a.flash($('db')); } },
    { line: K.lns(dpCode, 'def list_orders', 'return orders_for'), show: 'req pg db sh ep tl', w: 'w0 w1 w2 w3',
      say: 'The order of a request: solve the dependency graph, run the endpoint, send the answer, then run the code after <code>yield</code> to clean up.',
      fx: function (a, $) {
        a.text('tfastapi-dp-tlt', '① paging() → ② get_db() opens a session → ③ current_shop() → ④ list_orders() → ⑤ response → ⑥ <code>db.close()</code>');
        K.tone(a, $('tl'), 'blue'); a.text('tfastapi-dp-ept', 'receives ready values'); K.tone(a, $('ep'), 'green');
      } },
    { line: K.lns(dpCode, 'if shop is None', 'raise HTTPException(status_code=401'), show: 'req pg db sh ep tl', w: 'w0 w1 w2 w3',
      say: 'An unknown shop id makes <code>current_shop</code> raise <b>401</b>. The endpoint never runs, so no endpoint can forget the check; the session is still closed.',
      fx: function (a, $) {
        a.text('tfastapi-dp-sht', 'raises 401 Unknown shop'); a.text('tfastapi-dp-ept', 'never called'); K.tone(a, $('ep'), 'gray');
        a.text('tfastapi-dp-tlt', '① paging() → ② get_db() → ③ current_shop() <b>raises 401</b> → endpoint skipped → ⑥ <code>db.close()</code> still runs');
        K.tone(a, $('tl'), 'red');
      } },
    { line: K.lns(dpCode, '# tests: app.dependency_overrides', 'DB = Annotated', 'CurrentShop = Annotated'), show: 'req pg db sh ep tl moral', w: 'w0 w1 w2 w3',
      say: '<code>Annotated</code> aliases like <code>DB</code> and <code>CurrentShop</code> make reuse one word long. In tests, <code>dependency_overrides</code> swaps <code>get_db</code> for a fake.',
      fx: function (a, $) {
        a.text('tfastapi-dp-sht', 'header + db → Shop'); a.text('tfastapi-dp-ept', 'receives ready values'); K.tone(a, $('ep'), 'green');
        a.text('tfastapi-dp-tlt', 'Reuse: <code>def any_endpoint(db: DB, shop: CurrentShop)</code> · Test: <code>app.dependency_overrides[get_db] = fake_db</code>');
        K.tone(a, $('tl'), 'green');
      } }
  ]);
  S.push({
    level: 'mid', id: 'dependencies', title: 'Dependencies with Depends', pillar: 'Design', file: 'deps.py',
    tag: 'With <b>Depends</b> you write shared needs once (paging, a DB session, the current shop). FastAPI builds the <b>graph</b>, runs each piece once per request and cleans up after <b>yield</b>.',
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
    ['eng', 20, 16, 200, 64, 'tfastapi-srv purple', 'engine<small>one per app · owns the pool</small>'],
    ['pool', 20, 92, 200, 112, 'tfastapi-box purple', '<span class="tfastapi-h">connection pool</span><span class="tfastapi-db-slots" id="tfastapi-db-slots"></span><small id="tfastapi-db-pt">idle connections, reused</small>'],
    ['ses', 250, 16, 230, 64, 'tfastapi-srv amber', '<span id="tfastapi-db-sest">Session</span><small id="tfastapi-db-sess">one per request</small>'],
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
    K.moral('moral', 'One engine per app, one session per request, commit on purpose, always close')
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
      say: 'The <b>engine</b> knows the database URL and keeps a <b>pool</b> of open connections. Create it once at startup; opening a connection per request is slow.',
      fx: function (a) { dbSlots(a, 0, 0); a.text('tfastapi-db-pt', 'idle connections, reused'); } },
    { line: K.lns(dbCode, 'class Book(Base)', '__tablename__', 'id: Mapped[int]', 'title: Mapped[str]', 'stock: Mapped[int]', 'create_all'), show: 'eng pool th t0 t1 t2',
      say: 'An <b>ORM model</b> maps a Python class to a table: <code>Book</code> ↔ <code>books</code>. <code>create_all</code> is fine for a demo; real projects change tables with <b>Alembic</b> migrations.',
      fx: function (a) { dbSlots(a, 0, 0); dbRows(a, [], 0); } },
    { line: K.lns(dbCode, 'def get_session', 'with Session(engine)', 'yield session', 'SessionDep'), show: 'eng pool ses th t0 t1 t2',
      say: 'A <b>Session</b> is a unit of work. The yield dependency gives each request its own session and the <code>with</code> block closes it at the end.',
      fx: function (a) { dbSlots(a, 0, 0); dbRows(a, [], 0); a.text('tfastapi-db-sest', 'Session'); a.text('tfastapi-db-sess', 'one per request'); } },
    { line: K.lns(dbCode, '@app.get("/books")', 'def list_books'), show: 'eng pool ses th t0 t1 t2 req',
      say: '<code>GET /books?min_stock=1</code> arrives. On its first query the session <b>borrows a connection</b> from the pool.',
      fx: function (a, $) { dbSlots(a, 1, 0); dbRows(a, [], 0); a.text('tfastapi-db-m', 'GET'); a.text('tfastapi-db-rq', '/books?min_stock=1'); a.text('tfastapi-db-pt', '1 borrowed by this request'); if (!a.instant) a.send($('pool'), $('ses'), 'conn'); } },
    { line: K.lns(dbCode, 'stmt = (select(Book)', '.order_by(Book.id)', 'session.scalars(stmt)'), show: 'eng pool ses sql th t0 t1 t2 req',
      say: '<code>select(Book).where(...)</code> is turned into SQL with a <b>bound parameter</b>, never string-pasted, so it is safe from SQL injection. Books 7 and 9 match.',
      fx: function (a) {
        dbSlots(a, 1, 0); dbRows(a, DB_HIT, 0);
        a.text('tfastapi-db-sqlt', 'SELECT id, title, stock\nFROM books\nWHERE stock &gt;= ?\nORDER BY id\n<span class="d">-- params: (1,)</span>');
      } },
    { line: K.lns(dbCode, 'return [{"id": b.id', 'for b in session.scalars'), show: 'eng pool ses sql th t0 t1 t2 req res',
      say: 'The rows become ' + DB_HIT.length + ' JSON objects. When the request ends the session closes and the connection goes <b>back to the pool</b> for the next request.',
      fx: function (a) {
        dbSlots(a, 0, 0); dbRows(a, DB_HIT, 0); a.text('tfastapi-db-pt', 'returned to the pool');
        a.text('tfastapi-db-rest', '[{<span class="k">"id"</span>: <span class="n">7</span>, <span class="k">"stock"</span>: <span class="n">4</span>, ...},\n {<span class="k">"id"</span>: <span class="n">9</span>, <span class="k">"stock"</span>: <span class="n">12</span>, ...}]');
      } },
    { line: K.lns(dbCode, 'def restock', 'book = session.get', 'book.stock += qty'), show: 'eng pool ses sql th t0 t1 t2 req',
      say: '<code>POST /books/8/restock?qty=5</code>: <code>session.get</code> loads the row, and changing <code>book.stock</code> only marks it <b>dirty</b> inside the session. Nothing is saved yet.',
      fx: function (a, $) {
        dbSlots(a, 1, 0); dbRows(a, [DB_ID], 0); a.text('tfastapi-db-m', 'POST'); a.text('tfastapi-db-rq', '/books/8/restock?qty=5');
        a.text('tfastapi-db-sest', 'Session · 1 dirty'); a.text('tfastapi-db-sess', 'stock 0 → 5, not saved'); a.text('tfastapi-db-pt', '1 borrowed by this request');
        a.text('tfastapi-db-sqlt', 'SELECT ... FROM books\nWHERE id = ?\n<span class="d">-- params: (8,)</span>');
      } },
    { line: K.lns(dbCode, 'session.commit()', 'session.refresh(book)', 'return {"id": book.id'), show: 'eng pool ses sql th t0 t1 t2 req res',
      say: '<code>commit()</code> sends the UPDATE and ends the transaction; <code>refresh()</code> reloads the row. Stock is now <b>' + DB_NEW + '</b>. Forget the commit and the change is rolled back on close.',
      fx: function (a) {
        dbSlots(a, 1, 0); dbRows(a, [DB_ID], DB_NEW); a.text('tfastapi-db-sest', 'Session'); a.text('tfastapi-db-sess', 'committed');
        a.text('tfastapi-db-sqlt', 'UPDATE books SET stock = ?\nWHERE id = ?\n<span class="d">-- params: (5, 8)</span>\nCOMMIT');
        a.text('tfastapi-db-rest', '{<span class="k">"id"</span>: <span class="n">8</span>, <span class="k">"stock"</span>: <span class="n">' + DB_NEW + '</span>}');
      } },
    { line: K.lns(dbCode, 'engine = create_engine'), show: 'eng pool ses th t0 t1 t2 note moral',
      say: 'Under load each in-flight request holds a connection. A default queue pool allows <b>' + DB_POOL + ' + ' + DB_OVER + ' overflow = ' + (DB_POOL + DB_OVER) + '</b>; request 16 waits, and gives up after the pool timeout (30 s by default).',
      fx: function (a) {
        dbSlots(a, DB_POOL + DB_OVER, 1); dbRows(a, [], DB_NEW); a.text('tfastapi-db-pt', 'all ' + (DB_POOL + DB_OVER) + ' in use'); a.text('tfastapi-db-sest', 'Session'); a.text('tfastapi-db-sess', 'one per request');
        a.text('tfastapi-db-nt', 'Size the pool to what the <b>database</b> can take, times the number of app processes. 4 workers × 15 = 60 possible connections.');
      } }
  ]);
  if (4 * (DB_POOL + DB_OVER) !== 60) throw new Error('database-access: pool maths');
  S.push({
    level: 'mid', id: 'database-access', title: 'Database Access with Sessions', pillar: 'Data', file: 'db.py',
    tag: 'An <b>engine</b> with a connection pool, a <b>session per request</b> from a yield dependency, safe <b>select()</b> queries, and an explicit <b>commit</b> for every change.',
    code: dbCode, html: db.html, steps: db.steps
  });

  /* ======================= 4. Response models and status codes ======================= */
  var RM_ROW = [['id', '42', 1], ['name', '"Aoi Kimura"', 1], ['email', '"aoi@example.com"', 1], ['password_hash', '"$2b$12$…"', 0], ['is_admin', 'false', 0]];
  var RM_OUT = RM_ROW.filter(function (f) { return f[2]; }).length;
  if (RM_OUT !== 3 || RM_ROW.length - RM_OUT !== 2) throw new Error('response-models: data');
  /* code, name, who sends it */
  var RM_CODES = [['200', 'OK', 'you (default)', 'green'], ['201', 'Created', 'you, on create', 'green'], ['204', 'No Content', 'you, on delete', 'green'],
    ['401', 'Unauthorized', 'auth dependency', 'amber'], ['404', 'Not Found', 'you / no route', 'amber'], ['409', 'Conflict', 'you, duplicates', 'amber'],
    ['422', 'Unprocessable Content', 'FastAPI', 'red'], ['500', 'Internal Server Error', 'a bug', 'red']];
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
    ['rowh', 270, 16, 250, 22, 'tfastapi-row tfastapi-head', cell(220, 'returned object (ORM row)')]
  ];
  RM_ROW.forEach(function (f, k) {
    rmItems.push(['f' + k, 270, 42 + k * 34, 250, 30, 'tfastapi-row gray', cell(96, f[0], 'm') + cell(124, f[1], 'm')]);
  });
  rmItems.push(
    ['flt', 540, 16, 240, 60, 'tfastapi-srv purple', 'response_model = MemberOut<small>only id, name, email pass</small>'],
    ['out', 540, 90, 240, 110, 'tfastapi-json green', '<span class="d" id="tfastapi-rm-outh">201 Created</span>\n{<span class="k">"id"</span>: <span class="n">42</span>,\n <span class="k">"name"</span>: <span class="s">"Aoi Kimura"</span>,\n <span class="k">"email"</span>: <span class="s">"aoi@example.com"</span>}'],
    ['st', 540, 210, 240, 34, 'tfastapi-st green', '<span id="tfastapi-rm-stt">201 Created</span>'],
    ['note', 20, 222, 500, 60, 'tfastapi-note amber', '<span id="tfastapi-rm-nt">–</span>'],
    ['ch', 20, 16, 760, 22, 'tfastapi-row tfastapi-head', cell(60, 'code') + cell(220, 'meaning') + cell(200, 'who sends it')]
  );
  RM_CODES.forEach(function (c, k) {
    rmItems.push(['c' + k, 20 + (k % 2) * 385, 44 + Math.floor(k / 2) * 40, 375, 34, 'tfastapi-row ' + c[3],
      '<span class="tfastapi-ad-m">' + c[0] + '</span>' + cell(160, c[1]) + cell(140, c[2], 'm')]);
  });
  rmItems.push(K.moral('moral', 'Separate In and Out models, and pick the status code that tells the truth'));
  var rmFields = function (a, n) {
    RM_ROW.forEach(function (f, k) { K.tone(a, 'tfastapi-rm-f' + k, k < n ? (f[2] ? 'green' : 'red') : 'gray'); });
  };
  var rmAllCodes = 'ch c0 c1 c2 c3 c4 c5 c6 c7';
  var rm = K.build('tfastapi-rm-', rmItems, [], [
    { line: K.lns(rmCode, 'class MemberIn', 'password: str'), show: 'in',
      say: 'A new member signs up with a name, an email and a <b>password</b>. <code>MemberIn</code> describes what the client may send.' },
    { line: K.lns(rmCode, 'return save_member(data)'), show: 'in rowh f0 f1 f2 f3 f4',
      say: 'The function returns what the database layer gave back: an ORM row with <code>password_hash</code> and <code>is_admin</code>. Sending that as-is would <b>leak secrets</b>.',
      fx: function (a) { rmFields(a, 0); } },
    { line: K.lns(rmCode, 'class MemberOut', 'id: int', 'response_model=MemberOut'), show: 'in rowh f0 f1 f2 f3 f4 flt',
      say: '<code>response_model=MemberOut</code> is a <b>filter</b> on the way out. Fields that are not in the model are dropped, whatever the function returned.',
      fx: function (a) { rmFields(a, 5); } },
    { line: K.lns(rmCode, 'class MemberOut', 'name: str'), show: 'in rowh f0 f1 f2 f3 f4 flt out',
      say: RM_OUT + ' fields pass, ' + (RM_ROW.length - RM_OUT) + ' are removed. The password hash and the admin flag never reach the wire, and the docs show exactly this <b>Out</b> schema.',
      fx: function (a) { rmFields(a, 5); a.text('tfastapi-rm-outh', '201 Created'); } },
    { line: K.lns(rmCode, 'from_attributes=True'), show: 'in rowh f0 f1 f2 f3 f4 flt out note',
      say: '<code>from_attributes=True</code> lets Pydantic read <b>attributes</b> of an object (<code>row.name</code>), not only dict keys. That is what makes ORM rows work as input.',
      fx: function (a, $) { rmFields(a, 5); a.text('tfastapi-rm-nt', 'v2: <code>ConfigDict(from_attributes=True)</code> · v1 called it <code>orm_mode = True</code>'); K.tone(a, $('note'), 'blue'); } },
    { line: K.lns(rmCode, 'status_code=status.HTTP_201_CREATED'), show: 'in rowh f0 f1 f2 f3 f4 flt out st note',
      say: 'Creating something should answer <b>201 Created</b>, not the default 200. Set it on the decorator; the docs list it too.',
      fx: function (a, $) { rmFields(a, 5); a.text('tfastapi-rm-stt', '201 Created'); K.tone(a, $('st out'), 'green'); a.text('tfastapi-rm-outh', '201 Created');
        a.text('tfastapi-rm-nt', 'Use the names in <code>fastapi.status</code>: <code>HTTP_201_CREATED</code> reads better than a bare 201.'); K.tone(a, $('note'), 'green'); } },
    { line: K.lns(rmCode, 'if email_taken', 'HTTP_409_CONFLICT', '"Email already registered"'), show: 'in st note',
      say: 'The same email again is a valid request that clashes with existing data: <b>409 Conflict</b>. The client can say “this email is already registered”.',
      fx: function (a, $) { a.text('tfastapi-rm-stt', '409 Conflict'); K.tone(a, $('st'), 'amber');
        a.text('tfastapi-rm-nt', '<code>{"detail": "Email already registered"}</code> · not 400, not 500: say what really happened'); K.tone(a, $('note'), 'amber'); } },
    { line: K.lns(rmCode, '@app.delete', 'HTTP_204_NO_CONTENT', 'def delete_member'), show: 'in st note',
      say: 'A successful delete answers <b>204 No Content</b>: success with no body at all. The return type <code>-&gt; None</code> matches that.',
      fx: function (a, $) { a.text('tfastapi-rm-stt', '204 No Content'); K.tone(a, $('st'), 'green');
        a.text('tfastapi-rm-nt', '<code>-&gt; MemberOut</code> as a return type works like <code>response_model=MemberOut</code>, as in <code>get_member</code>.'); K.tone(a, $('note'), 'blue'); } },
    { line: K.lns(rmCode, 'from fastapi import FastAPI, HTTPException, status'), show: rmAllCodes + ' moral',
      say: 'A short map of the codes you will use most. 2xx: it worked. 4xx: the client must change something. 5xx: the server failed, and that is a bug to fix.' }
  ]);
  S.push({
    level: 'mid', id: 'response-models', title: 'Response Models and Status Codes', pillar: 'Contracts', file: 'members.py',
    tag: 'A <b>response model</b> filters what leaves your API (no password hashes), and the right <b>status code</b> tells clients what happened: 201, 204, 404, 409, 422.',
    code: rmCode, html: rm.html, steps: rm.steps
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'validation-errors': {
      facts: [
        ['Field(...)', 'Constraints on body fields: gt, ge, lt, le, min_length, max_length, pattern'],
        ['Annotated[int, Query(...)]', 'The same constraints for query, path and header parameters'],
        ['422 detail', 'A list of errors, each with type, loc, msg and input'],
        ['exception_handler', 'Maps your own exception class to one HTTP response shape']
      ],
      pitfalls: [
        'Returning 200 with <code>{"error": ...}</code> in the body: clients and monitoring then think it worked.',
        'Putting business checks (does the book exist?) into the model, where they need database access.',
        'Echoing raw internal exception text to clients, which can leak table names or paths.'
      ],
      uses: [
        'Sign-up and review forms that highlight each bad field using <code>loc</code>.',
        'Capping page sizes and string lengths to protect the database.',
        'One error format across all services, so the frontend has one error parser.'
      ],
      interview: [
        { q: 'When does FastAPI return 422 and when should you return 400 or 404 yourself?', a: '422 is automatic when the request does not match the declared types and constraints. Errors that depend on data or rules, such as a missing record (404) or a conflict (409), are raised by your code.' },
        { q: 'Why does Pydantic report all errors instead of the first?', a: 'So the client can fix everything in one round trip; each error has its own location in the request.' }
      ]
    },
    'dependencies': {
      facts: [
        ['Depends(fn)', 'FastAPI calls fn for the request and injects its return value'],
        ['yield dependency', 'Setup before yield, cleanup after; runs even when the endpoint raises'],
        ['Caching', 'The same dependency used twice in one request runs once (use_cache=True)'],
        ['dependency_overrides', 'A dict on the app to replace dependencies, mainly in tests']
      ],
      pitfalls: [
        'Doing slow work in a dependency used by every endpoint, so every request pays for it.',
        'Catching the exception in a yield dependency and not re-raising it, which hides errors.',
        'Creating the engine or HTTP client inside a dependency per request instead of once at startup.'
      ],
      uses: [
        'Database sessions, the current user, tenant or shop, paging and sorting.',
        'Permission checks attached to a whole router with <code>dependencies=[...]</code>.',
        'Swapping real services for fakes in tests.'
      ],
      interview: [
        { q: 'What is dependency injection in FastAPI?', a: 'Endpoints declare what they need with Depends; FastAPI resolves the graph per request, passes the results in, and runs cleanup code after yield.' },
        { q: 'How do you test an endpoint that needs a database?', a: 'Override the session dependency: app.dependency_overrides[get_db] = a function that yields a test session or fake.' }
      ]
    },
    'database-access': {
      facts: [
        ['Engine', 'One per app; holds the URL and the connection pool'],
        ['Session', 'A unit of work: tracks loaded objects and changes until commit'],
        ['select()', 'SQLAlchemy 2.0 query style; parameters are bound, not pasted'],
        ['QueuePool defaults', 'pool_size=5, max_overflow=10, pool_timeout=30 s']
      ],
      pitfalls: [
        'Sharing one session across requests or threads: sessions are not thread-safe.',
        'Forgetting <code>commit()</code>, so changes silently roll back.',
        'N+1 queries: loading a list, then one query per item for related rows; use joins or eager loading.'
      ],
      uses: [
        'CRUD endpoints for catalogues, orders and members.',
        'Stock updates that must be atomic inside one transaction.',
        'Read-only reporting endpoints with careful paging.'
      ],
      interview: [
        { q: 'Why one session per request?', a: 'It isolates each request’s unit of work and transaction, is safe with concurrency, and makes cleanup (close, rollback) predictable through a yield dependency.' },
        { q: 'How do you size a connection pool?', a: 'From the database’s connection limit divided by the number of app processes (workers × replicas), leaving headroom for admin and batch jobs.' }
      ]
    },
    'response-models': {
      facts: [
        ['response_model', 'Validates and filters the output; drives the response schema in docs'],
        ['Return type', '<code>-&gt; MemberOut</code> does the same as response_model in current FastAPI'],
        ['from_attributes', 'Read data from object attributes (ORM rows); v1 name orm_mode'],
        ['201 / 204', 'Created a resource / success with no body']
      ],
      pitfalls: [
        'One model for input and output, so clients can set <code>is_admin</code> or see hashes.',
        'Returning 200 for every success: clients lose the difference between created and updated.',
        'Using 500 for client mistakes; 5xx should mean “our bug”, and they page the on-call team.'
      ],
      uses: [
        'Member, order and payment APIs that must never expose internal fields.',
        'Public APIs where a stable, documented output contract matters.',
        'Consistent status codes so gateways, retries and dashboards behave well.'
      ],
      interview: [
        { q: 'How do you stop a password hash from appearing in a response?', a: 'Declare an output model without that field (response_model or return type). FastAPI filters the returned object through it, whatever the function returned.' },
        { q: 'What is the difference between 401, 403 and 404?', a: '401: not authenticated (no or bad credentials). 403: authenticated but not allowed. 404: the resource does not exist (sometimes also used to hide existence).' }
      ]
    }
  });
})();
