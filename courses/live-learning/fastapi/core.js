/* Python & FastAPI track — Foundations (level 'core'): type hints and a first endpoint, path and query
 * parameters, Pydantic request bodies, automatic docs.
 * Stage is 800 x 450 px. Code lines are found by their text (K.ln), so steps never point at a wrong line.
 * Every step paints its full end state: K.build shows exactly the items listed in `show` (and draws exactly
 * the wires listed in `w`), then runs `fx` for texts and tones; a jump replays the same calls.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with tfastapi- (CSS: core.css; the shared pieces there serve all four levels).
 * People, companies and figures are fictional examples (PaperKite is a made-up Tokyo bookshop). */
(function () {
  'use strict';
  var I = LL.item;

  /* ---------- shared helpers for the whole track (intermediate/advanced/realworld.js reuse them) ---------- */
  var K = window.TFASTAPI = window.TFASTAPI || {};
  K.TONES = 'gray blue green red amber purple';
  K.tone = function (a, ids, t) { a.rm(ids, K.TONES); if (t) a.add(ids, t); };
  /* index of the first code line that contains `s` (throws when the code changed) */
  K.ln = function (code, s) {
    var lines = code.split('\n');
    for (var k = 0; k < lines.length; k++) if (lines[k].indexOf(s) >= 0) return k;
    throw new Error('fastapi: no code line with ' + s);
  };
  K.lns = function (code) { return [].slice.call(arguments, 1).map(function (s) { return K.ln(code, s); }); };
  /* items: [key, x, y, w, h, cls, html]; wires: [key, path, cls]; steps: { line, say, show, w, fx, wait } */
  K.build = function (p, items, wires, steps) {
    var full = function (s) { return s ? s.split(' ').filter(Boolean).map(function (k) { return p + k; }) : []; };
    var allI = items.map(function (it) { return p + it[0]; });
    var allW = wires.map(function (w) { return p + w[0]; });
    var html = LL.svg(wires.map(function (w) { return LL.wire(p + w[0], w[1], { cls: w[2] || '' }); }).join('')) +
      items.map(function (it) {
        return I(p + it[0], it[1], it[2], it[6], { w: it[3] || 0, h: it[4] || 0, cls: it[5] + ' hidden' });
      }).join('');
    var out = steps.map(function (s) {
      return {
        line: s.line, say: s.say, wait: s.wait || 3600,
        run: function (a) {
          var on = full(s.show), wo = full(s.w);
          var off = allI.filter(function (id) { return on.indexOf(id) < 0; });
          var woff = allW.filter(function (id) { return wo.indexOf(id) < 0; });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          if (woff.length) a.rm(woff, 'drawn');
          if (wo.length) a.add(wo, 'drawn');
          if (s.fx) s.fx(a, function (k) { return full(k).join(' '); });
        }
      };
    });
    return { html: html, steps: out };
  };
  K.moral = function (key, text, y) { return [key, 0, y || 398, 800, 0, 'moral', '<span>' + text + '</span>']; };

  var S = [];

  /* ======================= 1. Type hints and a first endpoint ======================= */
  var FE_BOOKS = ['Tea at Midnight', 'Quiet Servers', 'Paper Cranes'];
  var FE_PRICE = 1200, FE_RATE = 0.10;
  var FE_TAXED = Math.round(FE_PRICE * (1 + FE_RATE));
  if (FE_TAXED !== 1320 || FE_BOOKS.length !== 3) throw new Error('first-endpoint: data');
  var feCode = [
    '# main.py · PaperKite bookshop API',
    'from fastapi import FastAPI',
    '',
    'BOOKS = ["Tea at Midnight", "Quiet Servers",',
    '         "Paper Cranes"]',
    '',
    'def price_with_tax(price: int,',
    '                   rate: float = 0.10) -> int:',
    '    return round(price * (1 + rate))',
    '',
    'print(price_with_tax.__annotations__)',
    '# {\'price\': int, \'rate\': float, \'return\': int}',
    '',
    'app = FastAPI(title="PaperKite API")',
    '',
    '@app.get("/")',
    'def home() -> dict[str, str]:',
    '    return {"shop": "PaperKite", "status": "open"}',
    '',
    '@app.get("/books/count")',
    'def book_count() -> dict[str, int]:',
    '    return {"books": len(BOOKS)}',
    '',
    '# terminal:  uvicorn main:app --reload',
    '# browser:   http://127.0.0.1:8000/'
  ].join('\n');
  var fe = K.build('tfastapi-fe-', [
    ['hint', 20, 16, 240, 132, 'tfastapi-box purple', '<span class="tfastapi-h">Type hints</span><code>price: int</code><br><code>rate: float = 0.10</code><br><code>-&gt; int</code><small>Labels on the inputs and the result. Python itself does not enforce them.</small>'],
    ['ann', 20, 158, 240, 76, 'tfastapi-json purple', '<span class="d">__annotations__</span>\n{<span class="k">\'price\'</span>: int,\n <span class="k">\'rate\'</span>: float, <span class="k">\'return\'</span>: int}'],
    ['tax', 20, 244, 240, 46, 'tfastapi-box green', 'price_with_tax(' + FE_PRICE + ') → <b>' + FE_TAXED + '</b>'],
    ['app', 290, 16, 200, 64, 'tfastapi-srv purple', 'app = FastAPI()<small>the PaperKite API object</small>'],
    ['rh', 510, 16, 270, 22, 'tfastapi-row tfastapi-head', '<span class="tfastapi-c" style="width:70px">method</span><span class="tfastapi-c" style="width:180px">path → function</span>'],
    ['r0', 510, 42, 270, 32, 'tfastapi-row blue', '<span class="tfastapi-c m" style="width:50px">GET</span><span class="tfastapi-c m" style="width:190px">/ → home()</span>'],
    ['r1', 510, 80, 270, 32, 'tfastapi-row blue', '<span class="tfastapi-c m" style="width:50px">GET</span><span class="tfastapi-c m" style="width:190px">/books/count → book_count()</span>'],
    ['brw', 290, 150, 110, 58, 'tfastapi-srv gray', 'browser<small>client</small>'],
    ['uv', 440, 150, 130, 58, 'tfastapi-srv amber', 'uvicorn<small>ASGI server :8000</small>'],
    ['fn', 610, 150, 170, 58, 'tfastapi-srv blue', '<span id="tfastapi-fe-fnt">home()</span><small>your function</small>'],
    ['req', 290, 226, 220, 32, 'tfastapi-req', '<span class="m">GET</span><span id="tfastapi-fe-path">/</span>'],
    ['res', 290, 268, 300, 90, 'tfastapi-json green', '<span id="tfastapi-fe-rest">–</span>'],
    ['st', 610, 268, 170, 34, 'tfastapi-st green', '<span id="tfastapi-fe-stt">200 OK</span>'],
    ['ct', 610, 310, 170, 34, 'tfastapi-note gray', '<code>application/json</code>'],
    K.moral('moral', 'Type hints describe your data; FastAPI turns them into routes, checks and JSON')
  ], [
    ['w0', 'M400 179 L436 179'],
    ['w1', 'M570 179 L606 179']
  ], [
    { line: K.lns(feCode, 'def price_with_tax', 'rate: float = 0.10', 'return round'), show: 'hint',
      say: 'A <b>type hint</b> labels what a value should be: <code>price: int</code>, <code>rate: float</code>, and <code>-&gt; int</code> for the result. Plain Python runs fine without checking them.' },
    { line: K.lns(feCode, 'print(price_with_tax', "{'price'"), show: 'hint ann',
      say: 'Hints are not comments: Python keeps them as <b>data</b> in <code>__annotations__</code>. Editors, type checkers and FastAPI all read that data.' },
    { line: K.lns(feCode, 'def price_with_tax', 'rate: float = 0.10', 'return round'), show: 'hint ann tax',
      say: 'Called with ' + FE_PRICE + ', the function returns <b>' + FE_TAXED + '</b> (10% consumption tax). The hints told every reader what goes in and what comes out.' },
    { line: K.lns(feCode, 'from fastapi', 'app = FastAPI'), show: 'hint ann tax app',
      say: '<code>app = FastAPI()</code> creates the application object. It will hold every route of the PaperKite API.' },
    { line: K.lns(feCode, '@app.get("/")', 'def home', '"shop"'), show: 'hint ann tax app rh r0',
      say: 'The decorator <code>@app.get("/")</code> <b>registers a route</b>: a GET request to <code>/</code> will call <code>home()</code>.' },
    { line: K.lns(feCode, '@app.get("/books/count")', 'def book_count', 'len(BOOKS)'), show: 'hint ann tax app rh r0 r1',
      say: 'Each decorated function adds one row to the route table. <code>/books/count</code> calls <code>book_count()</code>.' },
    { line: K.lns(feCode, 'uvicorn main:app'), show: 'hint ann tax app rh r0 r1 brw uv fn', w: 'w0 w1',
      say: '<b>Uvicorn</b> is the ASGI server: it listens on port 8000 and hands each HTTP request to <code>app</code>. <code>--reload</code> restarts it when you save code.' },
    { line: K.lns(feCode, '127.0.0.1:8000', '@app.get("/")'), show: 'hint ann tax app rh r0 r1 brw uv fn req', w: 'w0 w1',
      say: 'The browser sends <b>GET /</b>. Uvicorn passes it on, FastAPI matches the route table and calls <code>home()</code>.',
      fx: function (a, $) {
        a.text('tfastapi-fe-path', '/'); a.text('tfastapi-fe-fnt', 'home()');
        K.tone(a, $('req r0'), 'blue'); K.tone(a, $('r1'), 'gray'); a.flash($('r0'));
        if (!a.instant) { a.send($('brw'), $('uv'), 'GET /'); a.later(700, function () { a.send($('uv'), $('fn'), 'GET /'); }); }
      } },
    { line: K.lns(feCode, '"shop"', '-> dict[str, str]'), show: 'hint ann tax app rh r0 r1 brw uv fn req res st ct', w: 'w0 w1',
      say: 'The function returns a plain <b>dict</b>. FastAPI turns it into JSON, sets <code>application/json</code> and answers <b>200 OK</b>.',
      fx: function (a, $) {
        a.text('tfastapi-fe-rest', '{\n  <span class="k">"shop"</span>: <span class="s">"PaperKite"</span>,\n  <span class="k">"status"</span>: <span class="s">"open"</span>\n}');
        a.text('tfastapi-fe-stt', '200 OK'); K.tone(a, $('st res'), 'green');
        if (!a.instant) a.send($('fn'), $('brw'), '200', 'ok');
      } },
    { line: K.lns(feCode, '@app.get("/books/count")', 'len(BOOKS)'), show: 'hint ann tax app rh r0 r1 brw uv fn req res st ct moral', w: 'w0 w1',
      say: 'A path with no route, like <code>/nope</code>, never reaches your code: FastAPI answers <b>404</b> with <code>{"detail": "Not Found"}</code>.',
      fx: function (a, $) {
        a.text('tfastapi-fe-path', '/nope'); a.text('tfastapi-fe-fnt', 'no route');
        K.tone(a, $('r0 r1'), 'gray'); K.tone(a, $('req'), 'red');
        a.text('tfastapi-fe-rest', '{\n  <span class="k">"detail"</span>: <span class="e">"Not Found"</span>\n}');
        a.text('tfastapi-fe-stt', '404 Not Found'); K.tone(a, $('st res'), 'red');
      } }
  ]);
  S.push({
    level: 'core', id: 'first-endpoint', title: 'Type Hints and a First Endpoint', pillar: 'Basics', file: 'main.py',
    tag: 'Type hints are <b>data about your data</b>. FastAPI reads them, so one decorated function becomes a working <b>HTTP endpoint</b> that speaks JSON.',
    code: feCode, html: fe.html, steps: fe.steps
  });

  /* ======================= 2. Path and query parameters ======================= */
  var PQ_BOOKS = { 7: ['Tea at Midnight', 1200], 8: ['Quiet Servers', 2400] };
  var PQ_TAXED = Math.round(PQ_BOOKS[7][1] * 1.1);
  if (PQ_TAXED !== 1320 || Object.keys(PQ_BOOKS).length !== 2) throw new Error('path-query: data');
  var pqCode = [
    'from fastapi import FastAPI, HTTPException',
    '',
    'app = FastAPI()',
    'BOOKS = {7: {"title": "Tea at Midnight", "price": 1200},',
    '         8: {"title": "Quiet Servers", "price": 2400}}',
    '',
    '@app.get("/books/{book_id}")',
    'def read_book(book_id: int, tax: bool = False,',
    '              currency: str = "JPY"):',
    '    if book_id not in BOOKS:',
    '        raise HTTPException(status_code=404, detail="No such book")',
    '    book = BOOKS[book_id]',
    '    price = round(book["price"] * 1.1) if tax else book["price"]',
    '    return {"id": book_id, "title": book["title"],',
    '            "price": price, "currency": currency}',
    '',
    '@app.get("/search")',
    'def search(q: str, limit: int = 10, author: str | None = None):',
    '    return {"q": q, "limit": limit, "author": author}',
    '',
    '# GET /books/7?tax=true   GET /books/abc   GET /search'
  ].join('\n');
  var pqCell = function (w, t, c) { return '<span class="tfastapi-c' + (c ? ' ' + c : '') + '" style="width:' + w + 'px">' + t + '</span>'; };
  var PQW = [92, 74, 92, 92];
  var pq = K.build('tfastapi-pq-', [
    ['url', 20, 16, 470, 40, 'tfastapi-req blue', '<span class="m">GET</span><span id="tfastapi-pq-urlt">/books/7?tax=true</span>'],
    ['tpl', 20, 66, 220, 76, 'tfastapi-box blue', '<span class="tfastapi-h">route template</span><code>/books/{book_id}</code>'],
    ['qs', 260, 66, 230, 76, 'tfastapi-box purple', '<span class="tfastapi-h">query string</span><code>?tax=true</code><small>after the ?, as key=value pairs</small>'],
    ['cv', 20, 152, 470, 50, 'tfastapi-box amber', '<span id="tfastapi-pq-cvt">URL text <code>"7"</code> → hint <code>int</code> → value <b>7</b></span>'],
    ['th', 20, 212, 470, 22, 'tfastapi-row tfastapi-head', pqCell(PQW[0], 'param') + pqCell(PQW[1], 'from') + pqCell(PQW[2], 'raw text') + pqCell(PQW[3], 'value')],
    ['t0', 20, 238, 470, 30, 'tfastapi-row blue', pqCell(PQW[0], 'book_id', 'm') + pqCell(PQW[1], 'path', 'm') + pqCell(PQW[2], '"7"', 'm') + pqCell(PQW[3], '7  (int)', 'm')],
    ['t1', 20, 272, 470, 30, 'tfastapi-row purple', pqCell(PQW[0], 'tax', 'm') + pqCell(PQW[1], 'query', 'm') + pqCell(PQW[2], '"true"', 'm') + pqCell(PQW[3], 'True  (bool)', 'm')],
    ['t2', 20, 306, 470, 30, 'tfastapi-row gray', pqCell(PQW[0], 'currency', 'm') + pqCell(PQW[1], 'default', 'm') + pqCell(PQW[2], '–', 'm') + pqCell(PQW[3], '"JPY"', 'm')],
    ['res', 510, 16, 270, 124, 'tfastapi-json green', '{\n  <span class="k">"id"</span>: <span class="n">7</span>,\n  <span class="k">"title"</span>: <span class="s">"Tea at Midnight"</span>,\n  <span class="k">"price"</span>: <span class="n">' + PQ_TAXED + '</span>,\n  <span class="k">"currency"</span>: <span class="s">"JPY"</span>\n}'],
    ['st', 510, 148, 100, 32, 'tfastapi-st green', '<span id="tfastapi-pq-stt">200</span>'],
    ['err', 510, 190, 270, 150, 'tfastapi-json red', '<span id="tfastapi-pq-errt">–</span>'],
    ['note', 20, 346, 470, 48, 'tfastapi-note amber', '<span id="tfastapi-pq-nt">–</span>'],
    K.moral('moral', 'Path = which thing, query = how you want it; the hints convert and check both')
  ], [], [
    { line: K.lns(pqCode, '# GET /books/7'), show: 'url',
      say: 'A request URL has two parts we care about: the <b>path</b> <code>/books/7</code> names the thing, the <b>query string</b> <code>?tax=true</code> tunes the answer.',
      fx: function (a, $) { a.text('tfastapi-pq-urlt', '/books/7?tax=true'); K.tone(a, $('url'), 'blue'); } },
    { line: K.lns(pqCode, '@app.get("/books/{book_id}")', 'def read_book'), show: 'url tpl qs',
      say: 'The route template <code>/books/{book_id}</code> matches <code>/books/7</code>. The part in braces becomes a <b>path parameter</b> with the same name as the function argument.' },
    { line: K.lns(pqCode, 'def read_book'), show: 'url tpl qs cv',
      say: 'Everything in a URL is <b>text</b>. Because of the hint <code>book_id: int</code>, FastAPI converts <code>"7"</code> into the integer <b>7</b> before your code runs.',
      fx: function (a, $) { a.text('tfastapi-pq-cvt', 'URL text <code>"7"</code> → hint <code>int</code> → value <b>7</b>'); K.tone(a, $('cv'), 'amber'); } },
    { line: K.lns(pqCode, 'def read_book', 'currency: str = "JPY"'), show: 'url tpl qs cv th t0 t1',
      say: 'Function arguments that are <b>not in the path</b> are read from the query string. <code>tax: bool</code> turns <code>"true"</code> into <b>True</b> (it also accepts 1, yes and on).' },
    { line: K.lns(pqCode, 'currency: str = "JPY"'), show: 'url tpl qs cv th t0 t1 t2',
      say: 'A query parameter with a <b>default</b> is optional. The URL has no <code>currency</code>, so the function gets <code>"JPY"</code>.' },
    { line: K.lns(pqCode, 'book = BOOKS', 'price = round', 'return {"id"', '"price": price'), show: 'url th t0 t1 t2 res st',
      say: 'Your code now works with real Python values: 1,200 yen × 1.1 = <b>' + PQ_TAXED + '</b>. The dict goes back as JSON with status <b>200</b>.',
      fx: function (a, $) { a.text('tfastapi-pq-stt', '200'); K.tone(a, $('st'), 'green'); } },
    { line: K.lns(pqCode, 'def read_book'), show: 'url cv st err',
      say: 'Send <code>/books/abc</code> and the conversion fails. FastAPI answers <b>422</b> and says exactly where: <code>["path", "book_id"]</code>. Your function never runs.',
      fx: function (a, $) {
        a.text('tfastapi-pq-urlt', '/books/abc'); K.tone(a, $('url'), 'red');
        a.text('tfastapi-pq-cvt', 'URL text <code>"abc"</code> → hint <code>int</code> → <b>cannot parse</b>'); K.tone(a, $('cv'), 'red');
        a.text('tfastapi-pq-stt', '422'); K.tone(a, $('st'), 'red');
        a.text('tfastapi-pq-errt', '{<span class="k">"detail"</span>: [{\n  <span class="k">"type"</span>: <span class="e">"int_parsing"</span>,\n  <span class="k">"loc"</span>: [<span class="s">"path"</span>, <span class="s">"book_id"</span>],\n  <span class="k">"msg"</span>: <span class="s">"Input should be a\n   valid integer, ..."</span>,\n  <span class="k">"input"</span>: <span class="s">"abc"</span>}]}');
      } },
    { line: K.lns(pqCode, 'def search(q: str'), show: 'url st err note',
      say: 'A query parameter <b>without a default</b> is required. <code>GET /search</code> with no <code>q</code> gets 422 <code>"Field required"</code>. <code>str | None = None</code> makes one truly optional.',
      fx: function (a, $) {
        a.text('tfastapi-pq-urlt', '/search'); K.tone(a, $('url'), 'red');
        a.text('tfastapi-pq-stt', '422'); K.tone(a, $('st'), 'red');
        a.text('tfastapi-pq-errt', '{<span class="k">"detail"</span>: [{\n  <span class="k">"type"</span>: <span class="e">"missing"</span>,\n  <span class="k">"loc"</span>: [<span class="s">"query"</span>, <span class="s">"q"</span>],\n  <span class="k">"msg"</span>: <span class="s">"Field required"</span>}]}');
        a.text('tfastapi-pq-nt', '<code>q: str</code> required · <code>limit: int = 10</code> optional · <code>author: str | None = None</code> optional, may be empty');
        K.tone(a, $('note'), 'amber');
      } },
    { line: K.lns(pqCode, 'if book_id not in BOOKS', 'raise HTTPException'), show: 'url st err note moral',
      say: 'A valid number can still be missing: <code>/books/99</code> is an int, but no such book. Raise <b>HTTPException(404)</b> yourself, or Python’s KeyError becomes a 500.',
      fx: function (a, $) {
        a.text('tfastapi-pq-urlt', '/books/99'); K.tone(a, $('url'), 'amber');
        a.text('tfastapi-pq-stt', '404'); K.tone(a, $('st'), 'amber');
        a.text('tfastapi-pq-errt', '{<span class="k">"detail"</span>: <span class="s">"No such book"</span>}');
        a.text('tfastapi-pq-nt', '422 = the request is malformed · 404 = well-formed, but the thing does not exist');
        K.tone(a, $('note'), 'blue');
      } }
  ]);
  S.push({
    level: 'core', id: 'path-query', title: 'Path and Query Parameters', pillar: 'Requests', file: 'books.py',
    tag: 'The <b>path</b> says which resource, the <b>query string</b> says how. Type hints turn URL text into real Python values, and bad input gets a clear <b>422</b>.',
    code: pqCode, html: pq.html, steps: pq.steps
  });

  /* ======================= 3. Pydantic models for request bodies ======================= */
  var PM_PRICES = { 7: 1200, 8: 2400 };
  var PM_BODY = { book_id: 8, qty: '2' };
  var PM_QTY = parseInt(PM_BODY.qty, 10);
  var PM_TOTAL = PM_QTY * PM_PRICES[PM_BODY.book_id];
  if (PM_TOTAL !== 4800) throw new Error('pydantic-models: data');
  var pmCode = [
    'from fastapi import FastAPI',
    'from pydantic import BaseModel',
    '',
    'PRICES = {7: 1200, 8: 2400}',
    '',
    'class Address(BaseModel):',
    '    city: str',
    '    postcode: str',
    '',
    'class Order(BaseModel):',
    '    book_id: int',
    '    qty: int = 1',
    '    gift: bool = False',
    '    note: str | None = None',
    '    ship_to: Address',
    '',
    'app = FastAPI()',
    '',
    '@app.post("/orders")',
    'def create_order(order: Order):',
    '    total = order.qty * PRICES[order.book_id]',
    '    return {"order": order.model_dump(), "total": total}'
  ].join('\n');
  var pmF = function (name, val, key) {
    return '<span class="tfastapi-pm-f"><code>' + name + '</code><b id="tfastapi-pm-' + key + '">–</b></span>';
  };
  var pm = K.build('tfastapi-pm-', [
    ['body', 20, 16, 250, 150, 'tfastapi-json blue', '<span class="d">POST /orders  body</span>\n{<span class="k">"book_id"</span>: <span class="n">8</span>,\n <span class="k">"qty"</span>: <span class="s">"2"</span>,\n <span class="k">"ship_to"</span>: {\n   <span class="k">"city"</span>: <span class="s">"Osaka"</span>,\n   <span class="k">"postcode"</span>: <span class="s">"530-0001"</span>}}'],
    ['bad', 20, 16, 250, 150, 'tfastapi-json red', '<span class="d">POST /orders  body</span>\n{<span class="k">"book_id"</span>: <span class="n">8</span>,\n <span class="k">"ship_to"</span>: {\n   <span class="k">"postcode"</span>: <span class="s">"530-0001"</span>}}\n\n<span class="d">"city" is missing</span>'],
    ['model', 290, 16, 230, 214, 'tfastapi-box purple', '<span class="tfastapi-h">class Order(BaseModel)</span>' +
      pmF('book_id: int', '', 'v0') + pmF('qty: int = 1', '', 'v1') + pmF('gift: bool = False', '', 'v2') +
      pmF('note: str | None', '', 'v3') + pmF('ship_to: Address', '', 'v4')],
    ['addr', 540, 16, 240, 106, 'tfastapi-box purple', '<span class="tfastapi-h">class Address(BaseModel)</span>' + pmF('city: str', '', 'a0') + pmF('postcode: str', '', 'a1')],
    ['obj', 540, 130, 240, 112, 'tfastapi-box green', '<span class="tfastapi-h">order (a Python object)</span><code>order.qty</code> → 2<br><code>order.ship_to.city</code> → "Osaka"<small>typed attributes your editor can complete</small>'],
    ['calc', 20, 180, 250, 50, 'tfastapi-box amber', 'total = 2 × ' + PM_PRICES[8] + ' = <b>' + PM_TOTAL + '</b>'],
    ['res', 20, 244, 500, 106, 'tfastapi-json green', '{<span class="k">"order"</span>: {<span class="k">"book_id"</span>: <span class="n">8</span>, <span class="k">"qty"</span>: <span class="n">2</span>, <span class="k">"gift"</span>: <span class="n">false</span>,\n           <span class="k">"note"</span>: <span class="n">null</span>,\n           <span class="k">"ship_to"</span>: {<span class="k">"city"</span>: <span class="s">"Osaka"</span>,\n                       <span class="k">"postcode"</span>: <span class="s">"530-0001"</span>}},\n <span class="k">"total"</span>: <span class="n">' + PM_TOTAL + '</span>}'],
    ['err', 290, 244, 490, 106, 'tfastapi-json red', '<span class="d">422 Unprocessable Content</span>\n{<span class="k">"detail"</span>: [{<span class="k">"type"</span>: <span class="e">"missing"</span>,\n  <span class="k">"loc"</span>: [<span class="s">"body"</span>, <span class="s">"ship_to"</span>, <span class="s">"city"</span>],\n  <span class="k">"msg"</span>: <span class="s">"Field required"</span>}]}'],
    K.moral('moral', 'Describe the body once as a model: you get parsing, checks, defaults and docs')
  ], [], (function () {
    var vals = function (a, n) {
      var V = ['8', '"2" → 2', 'False', 'None', 'Address ✓'];
      var T = ['green', 'amber', 'gray', 'gray', 'green'];
      for (var k = 0; k < 5; k++) {
        a.text('tfastapi-pm-v' + k, k < n ? V[k] : '–');
        K.tone(a, 'tfastapi-pm-v' + k, k < n ? T[k] : '');
      }
      a.text('tfastapi-pm-a0', n >= 5 ? '"Osaka"' : '–'); a.text('tfastapi-pm-a1', n >= 5 ? '"530-0001"' : '–');
      K.tone(a, 'tfastapi-pm-a0 tfastapi-pm-a1', n >= 5 ? 'green' : '');
    };
    return [
      { line: K.lns(pmCode, '@app.post("/orders")'), show: 'body',
        say: 'An order arrives as a <b>JSON body</b> in a POST request. Query strings are fine for small filters; structured data travels in the body.',
        fx: function (a) { vals(a, 0); } },
      { line: K.lns(pmCode, 'class Order(BaseModel)', 'book_id: int', 'qty: int = 1', 'gift: bool', 'note: str | None', 'ship_to: Address'), show: 'body model addr',
        say: 'A <b>Pydantic model</b> describes the shape once: field names, types and defaults. <code>Address</code> is a model too, used inside <code>Order</code>.',
        fx: function (a) { vals(a, 0); } },
      { line: K.lns(pmCode, 'def create_order(order: Order)'), show: 'body model addr',
        say: 'Because the argument is hinted as a <b>model</b>, FastAPI reads it from the request body (not from the query string) and validates it field by field.',
        fx: function (a, $) { vals(a, 1); a.flash($('model')); } },
      { line: K.lns(pmCode, 'qty: int = 1'), show: 'body model addr',
        say: '<code>qty</code> came as the string <code>"2"</code>. In its default (lax) mode Pydantic converts a clean numeric string to <b>2</b>; <code>"two"</code> would be an error.',
        fx: function (a) { vals(a, 2); } },
      { line: K.lns(pmCode, 'gift: bool = False', 'note: str | None = None'), show: 'body model addr',
        say: 'Missing fields with a <b>default</b> are filled in: <code>gift</code> becomes False, <code>note</code> becomes None. Fields without a default are required.',
        fx: function (a) { vals(a, 4); } },
      { line: K.lns(pmCode, 'class Address(BaseModel)', 'city: str', 'postcode: str', 'ship_to: Address'), show: 'body model addr',
        say: 'The nested <code>ship_to</code> object is checked against <b>Address</b> the same way. Models compose, so big payloads stay readable.',
        fx: function (a) { vals(a, 5); } },
      { line: K.lns(pmCode, 'total = order.qty'), show: 'body model addr obj calc',
        say: 'Your function receives a real <b>Order object</b> with typed attributes. The total is 2 × ' + PM_PRICES[8] + ' = <b>' + PM_TOTAL + '</b> yen.',
        fx: function (a) { vals(a, 5); } },
      { line: K.lns(pmCode, 'model_dump()'), show: 'model addr obj calc res',
        say: '<code>order.model_dump()</code> turns the object back into a plain dict (Pydantic v2 name; v1 used <code>.dict()</code>). Defaults appear in the response too.',
        fx: function (a) { vals(a, 5); } },
      { line: K.lns(pmCode, 'city: str'), show: 'bad model addr err moral',
        say: 'Leave out <code>ship_to.city</code> and the request stops at the door: <b>422</b>, with the full location <code>["body", "ship_to", "city"]</code>.',
        fx: function (a) {
          vals(a, 5);
          a.text('tfastapi-pm-a0', 'missing'); K.tone(a, 'tfastapi-pm-a0', 'red');
          a.text('tfastapi-pm-v1', '1'); a.text('tfastapi-pm-v4', 'Address ✗'); K.tone(a, 'tfastapi-pm-v4', 'red');
        } }
    ];
  })());
  S.push({
    level: 'core', id: 'pydantic-models', title: 'Pydantic Models for Request Bodies', pillar: 'Data', file: 'orders.py',
    tag: 'A <b>Pydantic model</b> is the contract for a JSON body: it parses, converts, fills defaults and rejects bad data with a precise <b>422</b>.',
    code: pmCode, html: pm.html, steps: pm.steps
  });

  /* ======================= 4. Automatic docs ======================= */
  var AD_OPS = [['GET', '/books', 'books', 'List books'], ['GET', '/books/{book_id}', 'books', 'Get one book'], ['POST', '/orders', 'orders', 'Create an order']];
  var AD_TAGS = ['books', 'orders'];
  var AD_COUNT = AD_TAGS.map(function (t) { return AD_OPS.filter(function (o) { return o[2] === t; }).length; });
  if (AD_COUNT.join() !== '2,1' || AD_OPS.length !== 3) throw new Error('auto-docs: data');
  var adCode = [
    'from fastapi import FastAPI',
    'from pydantic import BaseModel',
    '',
    'app = FastAPI(title="PaperKite API", version="1.2.0",',
    '              description="Books and orders for PaperKite.")',
    '',
    'class Book(BaseModel):',
    '    id: int',
    '    title: str',
    '    price: int',
    '',
    '@app.get("/books", tags=["books"], summary="List books")',
    'def list_books(limit: int = 10) -> list[Book]: ...',
    '',
    '@app.get("/books/{book_id}", tags=["books"], summary="Get one book")',
    'def read_book(book_id: int) -> Book:',
    '    """Return one book by its id. 404 if it does not exist."""',
    '    ...',
    '',
    '@app.post("/orders", tags=["orders"], status_code=201,',
    '          summary="Create an order")',
    'def create_order(order: Order) -> dict: ...',
    '',
    '# /openapi.json  the machine-readable schema',
    '# /docs          Swagger UI: read and try every endpoint',
    '# /redoc         ReDoc: a clean reference page'
  ].join('\n');
  var adOp = function (k) {
    var o = AD_OPS[k], t = o[0] === 'GET' ? 'blue' : 'green';
    return ['op' + k, 300, 0, 480, 34, 'tfastapi-row ' + t, '<span class="tfastapi-ad-m">' + o[0] + '</span><span class="tfastapi-c m" style="width:150px">' + o[1] + '</span><span class="tfastapi-c" style="width:150px">' + o[3] + '</span>'];
  };
  var adItems = [
    ['src', 20, 16, 250, 92, 'tfastapi-box purple', '<span class="tfastapi-h">what you wrote</span>routes · type hints · models · docstrings<small>already a full description of the API</small>'],
    ['oa', 20, 122, 250, 268, 'tfastapi-json blue tfastapi-sm', '<span class="d">GET /openapi.json</span>\n{<span class="k">"openapi"</span>: <span class="s">"3.1.0"</span>,\n <span class="k">"info"</span>: {\n  <span class="k">"title"</span>: <span class="s">"PaperKite API"</span>,\n  <span class="k">"version"</span>: <span class="s">"1.2.0"</span>},\n <span class="k">"paths"</span>: {\n  <span class="k">"/books/{book_id}"</span>: {<span class="k">"get"</span>: {\n   <span class="k">"parameters"</span>: [{\n    <span class="k">"name"</span>: <span class="s">"book_id"</span>,\n    <span class="k">"in"</span>: <span class="s">"path"</span>,\n    <span class="k">"required"</span>: <span class="n">true</span>,\n    <span class="k">"schema"</span>: {<span class="k">"type"</span>:\n      <span class="s">"integer"</span>}}]}}},\n <span class="k">"components"</span>: {<span class="k">"schemas"</span>: {\n  <span class="k">"Book"</span>: {<span class="d">id, title, price</span>}}}}'],

    ['ui', 290, 16, 490, 40, 'tfastapi-box gray', '<span class="tfastapi-h" id="tfastapi-ad-uit">/docs · Swagger UI · PaperKite API 1.2.0</span>'],
    ['g0', 300, 64, 200, 22, 'tfastapi-row tfastapi-head', '<span class="tfastapi-c" style="width:180px">books</span>'],
    ['g1', 300, 172, 200, 22, 'tfastapi-row tfastapi-head', '<span class="tfastapi-c" style="width:180px">orders</span>']
  ];
  var op0 = adOp(0); op0[2] = 90; var op1 = adOp(1); op1[2] = 130; var op2 = adOp(2); op2[2] = 198;
  adItems.push(op0, op1, op2);
  adItems.push(
    ['try', 300, 240, 230, 100, 'tfastapi-box blue', '<span class="tfastapi-h">Try it out</span><code>book_id</code> <b class="tfastapi-ad-in">7</b><br><span class="tfastapi-ad-btn">Execute</span>'],
    ['tres', 550, 240, 230, 100, 'tfastapi-json green', '<span class="d">200 · response body</span>\n{<span class="k">"id"</span>: <span class="n">7</span>,\n <span class="k">"title"</span>: <span class="s">"Tea at Midnight"</span>,\n <span class="k">"price"</span>: <span class="n">1200</span>}'],
    ['redoc', 290, 240, 490, 100, 'tfastapi-box purple', '<span class="tfastapi-h">/redoc · ReDoc</span>The same schema as a three-panel reference: menu, text, and example JSON.<small>Good to share with partners who only read.</small>'],
    ['use', 290, 240, 490, 100, 'tfastapi-note blue', '<span id="tfastapi-ad-uset">–</span>'],
    K.moral('moral', 'Your code is the spec: keep hints, models and summaries good and the docs stay true')
  );
  var ad = K.build('tfastapi-ad-', adItems, [], [
    { line: K.lns(adCode, 'app = FastAPI(title', 'class Book', '@app.get("/books/{book_id}"'), show: 'src',
      say: 'Look at what you already wrote: routes, type hints, models and docstrings. Together they <b>fully describe</b> the API, so FastAPI can generate the docs.' },
    { line: K.lns(adCode, 'app = FastAPI(title', 'description=', '# /openapi.json'), show: 'src oa',
      say: 'FastAPI builds an <b>OpenAPI</b> document (version 3.1 in current releases) and serves it at <code>/openapi.json</code>. Title and version come from <code>FastAPI(...)</code>.' },
    { line: K.lns(adCode, '@app.get("/books/{book_id}"', 'def read_book(book_id: int)'), show: 'src oa',
      say: 'Each route becomes a <b>path</b> entry. <code>book_id: int</code> becomes a required integer parameter <code>"in": "path"</code>, and the <code>Book</code> model becomes a reusable schema.',
      fx: function (a, $) { a.flash($('oa')); } },
    { line: K.lns(adCode, '# /docs'), show: 'src oa ui g0 g1 op0 op1 op2',
      say: 'Open <code>/docs</code>: <b>Swagger UI</b> reads that document and lists every operation, grouped by <b>tags</b>: ' + AD_COUNT[0] + ' under books, ' + AD_COUNT[1] + ' under orders.',
      fx: function (a, $) { a.text('tfastapi-ad-uit', '/docs · Swagger UI · PaperKite API 1.2.0'); K.tone(a, $('ui'), 'gray'); } },
    { line: K.lns(adCode, 'summary="Get one book"', '"""Return one book'), show: 'src oa ui g0 g1 op0 op1 op2',
      say: 'The <code>summary</code> is the one-line label, and the function’s <b>docstring</b> becomes the longer description. Write them for the reader, not for yourself.',
      fx: function (a, $) { a.flash($('op1')); } },
    { line: K.lns(adCode, 'def read_book(book_id: int)'), show: 'src oa ui g0 g1 op0 op1 op2 try',
      say: '<b>Try it out</b> turns the page into a form: type <code>7</code> into <code>book_id</code> and press Execute. It sends a real request to your running API.' },
    { line: K.lns(adCode, '-> Book:'), show: 'src oa ui g0 g1 op0 op1 op2 try tres',
      say: 'The real response appears under the form: status <b>200</b> and the body, shaped by the <code>Book</code> return type. A quick test, with no extra tool.',
      fx: function (a, $) { if (!a.instant) a.send($('try'), $('tres'), '200', 'ok'); } },
    { line: K.lns(adCode, '# /redoc'), show: 'src oa ui g0 g1 op0 op1 op2 redoc',
      say: '<code>/redoc</code> shows the <b>same schema</b> as a clean reference page. Two views, one source of truth.' },
    { line: K.lns(adCode, '# /openapi.json'), show: 'src oa ui g0 g1 op0 op1 op2 use moral',
      say: 'The schema is also <b>input for tools</b>: client code generators, contract tests, API gateways. For a private API you can switch the pages off with <code>docs_url=None</code>.',
      fx: function (a, $) {
        a.text('tfastapi-ad-uset', 'Frontend team: generate a TypeScript client from <code>/openapi.json</code> · QA: run contract tests · Ops: import into an API gateway · Private API: <code>FastAPI(docs_url=None, redoc_url=None)</code>');
      } }
  ]);
  S.push({
    level: 'core', id: 'auto-docs', title: 'Automatic Docs: OpenAPI, /docs and /redoc', pillar: 'Docs', file: 'docs.py',
    tag: 'FastAPI turns your routes, hints and models into an <b>OpenAPI</b> schema, and from it two live doc pages: <b>/docs</b> to try requests and <b>/redoc</b> to read.',
    code: adCode, html: ad.html, steps: ad.steps
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'first-endpoint': {
      facts: [
        ['Type hint', 'An annotation such as <code>price: int</code>; stored in <code>__annotations__</code>, not checked by Python at runtime'],
        ['ASGI', 'The async server interface between servers like Uvicorn and frameworks like FastAPI'],
        ['Path operation', 'FastAPI’s name for one method + path pair, e.g. GET <code>/books/count</code>'],
        ['FastAPI = Starlette + Pydantic', 'Starlette does the web parts (routing, requests), Pydantic does data validation']
      ],
      pitfalls: [
        'Naming the file <code>fastapi.py</code>: your own file shadows the library and the import fails.',
        'Using <code>--reload</code> in production: it is for development only and watches files.',
        'Returning objects FastAPI cannot turn into JSON (open files, custom classes without a model).'
      ],
      uses: [
        'Small internal tools: an HTTP wrapper around a Python script in 20 lines.',
        'Serving an ML model’s prediction function to other teams.',
        'Backends for web and mobile apps where Python is already the team’s language.'
      ],
      interview: [
        { q: 'Does Python enforce type hints at runtime?', a: 'No. Hints are stored as data. Tools such as mypy check them statically, and FastAPI/Pydantic read them at runtime to convert and validate request data.' },
        { q: 'What does Uvicorn do in a FastAPI app?', a: 'It is the ASGI server: it accepts HTTP connections, parses them and calls the FastAPI app object, which routes the request to your function.' }
      ]
    },
    'path-query': {
      facts: [
        ['Path parameter', 'A part of the path in braces, <code>/books/{book_id}</code>; always required'],
        ['Query parameter', 'A function argument not in the path; optional when it has a default'],
        ['422', 'FastAPI’s status for a request that fails validation, with a <code>detail</code> list'],
        ['<code>str | None = None</code>', 'Optional and may be absent (Python 3.10+ union syntax)']
      ],
      pitfalls: [
        'Declaring <code>/books/{book_id}</code> before <code>/books/count</code>: routes match in order, so "count" is tried as a book id and fails.',
        'Putting secrets or personal data in query strings: they end up in logs and browser history.',
        'Forgetting a 404 for a missing id, so a KeyError becomes a 500 Internal Server Error.'
      ],
      uses: [
        'REST resources: <code>/customers/{id}/orders</code>.',
        'Filtering, sorting and paging lists: <code>?status=open&amp;limit=20</code>.',
        'Feature switches for a response format: <code>?tax=true</code>.'
      ],
      interview: [
        { q: 'How does FastAPI decide if an argument is a path or a query parameter?', a: 'If its name appears in the path template it is a path parameter; simple types not in the path are query parameters; Pydantic models are read from the body.' },
        { q: 'What is the difference between 404 and 422 here?', a: '422 means the request itself is invalid (e.g. "abc" for an int). 404 means the request is valid but the resource does not exist.' }
      ]
    },
    'pydantic-models': {
      facts: [
        ['BaseModel', 'Pydantic’s base class; fields are declared with type hints'],
        ['Lax mode', 'Default: safe conversions like <code>"2"</code> → 2 are allowed; strict mode refuses them'],
        ['<code>model_dump()</code>', 'Model → dict (v2). <code>model_validate()</code> does dict → model'],
        ['Nested model', 'A field whose type is another model; validated recursively']
      ],
      pitfalls: [
        'Using a mutable default like <code>tags: list = []</code> carelessly in plain classes; Pydantic copies defaults, but use <code>Field(default_factory=list)</code> to be explicit.',
        'Mixing v1 names (<code>.dict()</code>, <code>parse_obj</code>) with Pydantic v2 code.',
        'Accepting the same model for input and output, which can leak or let clients set internal fields.'
      ],
      uses: [
        'Order, signup and settings forms sent from a web or mobile app.',
        'Webhooks from payment or shipping partners with nested JSON.',
        'Validating JSON read from files or queues, outside FastAPI too.'
      ],
      interview: [
        { q: 'Why use a Pydantic model instead of reading request.json() yourself?', a: 'You get parsing, type conversion, defaults, nested validation, clear 422 errors and the schema in the docs, all from one declaration.' },
        { q: 'What does "lax mode" mean in Pydantic v2?', a: 'Pydantic converts compatible input, such as the string "2" to the int 2. Strict mode can be enabled per field or model to refuse such conversions.' }
      ]
    },
    'auto-docs': {
      facts: [
        ['OpenAPI', 'A standard, language-neutral description of an HTTP API (JSON or YAML)'],
        ['/docs', 'Swagger UI: interactive page with “Try it out”'],
        ['/redoc', 'ReDoc: read-only reference layout'],
        ['tags / summary', 'Group operations and label them in the docs']
      ],
      pitfalls: [
        'Leaving /docs open on an internal admin API that is exposed to the internet.',
        'Returning plain dicts everywhere: the docs then cannot show a response schema.',
        'Thinking docs are tests: “Try it out” is a manual check, not an automated test.'
      ],
      uses: [
        'Handing a frontend or partner team a live, always-current contract.',
        'Generating typed clients (TypeScript, Kotlin, Swift) from <code>/openapi.json</code>.',
        'Importing the schema into an API gateway or a test tool.'
      ],
      interview: [
        { q: 'Where does FastAPI get the information for /docs?', a: 'From the generated OpenAPI schema, which it builds from the routes, parameter type hints, Pydantic models, return types, status codes, tags, summaries and docstrings.' },
        { q: 'How do you hide the docs in production?', a: 'Pass docs_url=None and redoc_url=None (and openapi_url=None to hide the schema too) when creating the FastAPI app, often based on a setting.' }
      ]
    }
  });
})();
