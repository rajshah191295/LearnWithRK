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
    ['hint', 20, 16, 240, 132, 'tfastapi-box purple', '<span class="tfastapi-h">型ヒント</span><code>price: int</code><br><code>rate: float = 0.10</code><br><code>-&gt; int</code><small>入力と結果に付けるラベル。Python 自体は強制しません。</small>'],
    ['ann', 20, 158, 240, 76, 'tfastapi-json purple', '<span class="d">__annotations__</span>\n{<span class="k">\'price\'</span>: int,\n <span class="k">\'rate\'</span>: float, <span class="k">\'return\'</span>: int}'],
    ['tax', 20, 244, 240, 46, 'tfastapi-box green', 'price_with_tax(' + FE_PRICE + ') → <b>' + FE_TAXED + '</b>'],
    ['app', 290, 16, 200, 64, 'tfastapi-srv purple', 'app = FastAPI()<small>PaperKite API のオブジェクト</small>'],
    ['rh', 510, 16, 270, 22, 'tfastapi-row tfastapi-head', '<span class="tfastapi-c" style="width:70px">メソッド</span><span class="tfastapi-c" style="width:180px">パス → 関数</span>'],
    ['r0', 510, 42, 270, 32, 'tfastapi-row blue', '<span class="tfastapi-c m" style="width:50px">GET</span><span class="tfastapi-c m" style="width:190px">/ → home()</span>'],
    ['r1', 510, 80, 270, 32, 'tfastapi-row blue', '<span class="tfastapi-c m" style="width:50px">GET</span><span class="tfastapi-c m" style="width:190px">/books/count → book_count()</span>'],
    ['brw', 290, 150, 110, 58, 'tfastapi-srv gray', 'browser<small>client</small>'],
    ['uv', 440, 150, 130, 58, 'tfastapi-srv amber', 'uvicorn<small>ASGI サーバー :8000</small>'],
    ['fn', 610, 150, 170, 58, 'tfastapi-srv blue', '<span id="tfastapi-fe-fnt">home()</span><small>あなたの関数</small>'],
    ['req', 290, 226, 220, 32, 'tfastapi-req', '<span class="m">GET</span><span id="tfastapi-fe-path">/</span>'],
    ['res', 290, 268, 300, 90, 'tfastapi-json green', '<span id="tfastapi-fe-rest">–</span>'],
    ['st', 610, 268, 170, 34, 'tfastapi-st green', '<span id="tfastapi-fe-stt">200 OK</span>'],
    ['ct', 610, 310, 170, 34, 'tfastapi-note gray', '<code>application/json</code>'],
    K.moral('moral', '型ヒントでデータを説明すれば、FastAPI がルート、チェック、JSON にしてくれる')
  ], [
    ['w0', 'M400 179 L436 179'],
    ['w1', 'M570 179 L606 179']
  ], [
    { line: K.lns(feCode, 'def price_with_tax', 'rate: float = 0.10', 'return round'), show: 'hint',
      say: '<b>型ヒント</b>は値が何であるべきかを示すラベルです。<code>price: int</code>、<code>rate: float</code>、結果には <code>-&gt; int</code>。普通の Python はチェックせずにそのまま動きます。' },
    { line: K.lns(feCode, 'print(price_with_tax', "{'price'"), show: 'hint ann',
      say: 'ヒントはコメントではありません。Python はそれを <code>__annotations__</code> に<b>データ</b>として保持します。エディター、型チェッカー、FastAPI はみなそのデータを読みます。' },
    { line: K.lns(feCode, 'def price_with_tax', 'rate: float = 0.10', 'return round'), show: 'hint ann tax',
      say: '引数 ' + FE_PRICE + '円で呼ぶと、関数は <b>' + FE_TAXED + '</b>（消費税 10%）を返します。ヒントのおかげで、何が入り何が出るかが誰にでも分かります。' },
    { line: K.lns(feCode, 'from fastapi', 'app = FastAPI'), show: 'hint ann tax app',
      say: '<code>app = FastAPI()</code> はアプリケーションオブジェクトを作ります。PaperKite API のすべてのルートをここに持ちます。' },
    { line: K.lns(feCode, '@app.get("/")', 'def home', '"shop"'), show: 'hint ann tax app rh r0',
      say: 'デコレーター <code>@app.get("/")</code> は<b>ルートを登録</b>します。<code>/</code> への GET リクエストで <code>home()</code> が呼ばれます。' },
    { line: K.lns(feCode, '@app.get("/books/count")', 'def book_count', 'len(BOOKS)'), show: 'hint ann tax app rh r0 r1',
      say: 'デコレートした関数ごとに、ルート表に 1 行増えます。<code>/books/count</code> は <code>book_count()</code> を呼びます。' },
    { line: K.lns(feCode, 'uvicorn main:app'), show: 'hint ann tax app rh r0 r1 brw uv fn', w: 'w0 w1',
      say: '<b>Uvicorn</b> は ASGI サーバーです。ポート 8000 で待ち受け、HTTP リクエストを 1 つずつ <code>app</code> に渡します。<code>--reload</code> はコードを保存すると再起動します。' },
    { line: K.lns(feCode, '127.0.0.1:8000', '@app.get("/")'), show: 'hint ann tax app rh r0 r1 brw uv fn req', w: 'w0 w1',
      say: 'ブラウザーが <b>GET /</b> を送ります。Uvicorn がそれを渡し、FastAPI がルート表と照合して <code>home()</code> を呼びます。',
      fx: function (a, $) {
        a.text('tfastapi-fe-path', '/'); a.text('tfastapi-fe-fnt', 'home()');
        K.tone(a, $('req r0'), 'blue'); K.tone(a, $('r1'), 'gray'); a.flash($('r0'));
        if (!a.instant) { a.send($('brw'), $('uv'), 'GET /'); a.later(700, function () { a.send($('uv'), $('fn'), 'GET /'); }); }
      } },
    { line: K.lns(feCode, '"shop"', '-> dict[str, str]'), show: 'hint ann tax app rh r0 r1 brw uv fn req res st ct', w: 'w0 w1',
      say: '関数は普通の <b>dict</b> を返します。FastAPI がそれを JSON にし、<code>application/json</code> を付けて <b>200 OK</b> で応答します。',
      fx: function (a, $) {
        a.text('tfastapi-fe-rest', '{\n  <span class="k">"shop"</span>: <span class="s">"PaperKite"</span>,\n  <span class="k">"status"</span>: <span class="s">"open"</span>\n}');
        a.text('tfastapi-fe-stt', '200 OK'); K.tone(a, $('st res'), 'green');
        if (!a.instant) a.send($('fn'), $('brw'), '200', 'OK');
      } },
    { line: K.lns(feCode, '@app.get("/books/count")', 'len(BOOKS)'), show: 'hint ann tax app rh r0 r1 brw uv fn req res st ct moral', w: 'w0 w1',
      say: '<code>/nope</code> のようにルートのないパスは、あなたのコードに届きません。FastAPI が <b>404</b> と <code>{"detail": "Not Found"}</code> を返します。',
      fx: function (a, $) {
        a.text('tfastapi-fe-path', '/nope'); a.text('tfastapi-fe-fnt', 'ルートなし');
        K.tone(a, $('r0 r1'), 'gray'); K.tone(a, $('req'), 'red');
        a.text('tfastapi-fe-rest', '{\n  <span class="k">"detail"</span>: <span class="e">"Not Found"</span>\n}');
        a.text('tfastapi-fe-stt', '404 Not Found'); K.tone(a, $('st res'), 'red');
      } }
  ]);
  S.push({
    level: 'core', id: 'first-endpoint', title: '型ヒントと最初のエンドポイント', pillar: '基本', file: 'main.py',
    tag: '型ヒントは<b>データについてのデータ</b>です。FastAPI がそれを読むので、デコレートした関数 1 つが JSON を話す<b>HTTP エンドポイント</b>になります。',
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
    ['tpl', 20, 66, 220, 76, 'tfastapi-box blue', '<span class="tfastapi-h">ルートのテンプレート</span><code>/books/{book_id}</code>'],
    ['qs', 260, 66, 230, 76, 'tfastapi-box purple', '<span class="tfastapi-h">クエリ文字列</span><code>?tax=true</code><small>? の後ろに key=value の組で</small>'],
    ['cv', 20, 152, 470, 50, 'tfastapi-box amber', '<span id="tfastapi-pq-cvt">URL の文字列 <code>"7"</code> → ヒント <code>int</code> → 値 <b>7</b></span>'],
    ['th', 20, 212, 470, 22, 'tfastapi-row tfastapi-head', pqCell(PQW[0], 'パラメーター') + pqCell(PQW[1], '取得元') + pqCell(PQW[2], '元の文字列') + pqCell(PQW[3], '値')],
    ['t0', 20, 238, 470, 30, 'tfastapi-row blue', pqCell(PQW[0], 'book_id', 'm') + pqCell(PQW[1], 'path', 'm') + pqCell(PQW[2], '"7"', 'm') + pqCell(PQW[3], '7  (int)', 'm')],
    ['t1', 20, 272, 470, 30, 'tfastapi-row purple', pqCell(PQW[0], 'tax', 'm') + pqCell(PQW[1], 'query', 'm') + pqCell(PQW[2], '"true"', 'm') + pqCell(PQW[3], 'True  (bool)', 'm')],
    ['t2', 20, 306, 470, 30, 'tfastapi-row gray', pqCell(PQW[0], 'currency', 'm') + pqCell(PQW[1], '既定値', 'm') + pqCell(PQW[2], '–', 'm') + pqCell(PQW[3], '"JPY"', 'm')],
    ['res', 510, 16, 270, 124, 'tfastapi-json green', '{\n  <span class="k">"id"</span>: <span class="n">7</span>,\n  <span class="k">"title"</span>: <span class="s">"Tea at Midnight"</span>,\n  <span class="k">"price"</span>: <span class="n">' + PQ_TAXED + '</span>,\n  <span class="k">"currency"</span>: <span class="s">"JPY"</span>\n}'],
    ['st', 510, 148, 100, 32, 'tfastapi-st green', '<span id="tfastapi-pq-stt">200</span>'],
    ['err', 510, 190, 270, 150, 'tfastapi-json red', '<span id="tfastapi-pq-errt">–</span>'],
    ['note', 20, 346, 470, 48, 'tfastapi-note amber', '<span id="tfastapi-pq-nt">–</span>'],
    K.moral('moral', 'パスは「どれ」、クエリは「どう欲しいか」。ヒントが両方を変換してチェックする')
  ], [], [
    { line: K.lns(pqCode, '# GET /books/7'), show: 'url',
      say: 'リクエスト URL には大事な部分が 2 つあります。<b>パス</b> <code>/books/7</code> は対象を示し、<b>クエリ文字列</b> <code>?tax=true</code> は答え方を調整します。',
      fx: function (a, $) { a.text('tfastapi-pq-urlt', '/books/7?tax=true'); K.tone(a, $('url'), 'blue'); } },
    { line: K.lns(pqCode, '@app.get("/books/{book_id}")', 'def read_book'), show: 'url tpl qs',
      say: 'ルートのテンプレート <code>/books/{book_id}</code> は <code>/books/7</code> に一致します。波かっこの部分は、関数の引数と同じ名前の<b>パスパラメーター</b>になります。' },
    { line: K.lns(pqCode, 'def read_book'), show: 'url tpl qs cv',
      say: 'URL の中身はすべて<b>文字列</b>です。ヒント <code>book_id: int</code> があるので、FastAPI はコードが動く前に <code>"7"</code> を整数 <b>7</b> に変換します。',
      fx: function (a, $) { a.text('tfastapi-pq-cvt', 'URL の文字列 <code>"7"</code> → ヒント <code>int</code> → 値 <b>7</b>'); K.tone(a, $('cv'), 'amber'); } },
    { line: K.lns(pqCode, 'def read_book', 'currency: str = "JPY"'), show: 'url tpl qs cv th t0 t1',
      say: '<b>パスにない</b>関数の引数は、クエリ文字列から読まれます。<code>tax: bool</code> は <code>"true"</code> を <b>True</b> にします（1、yes、on も受け付けます）。' },
    { line: K.lns(pqCode, 'currency: str = "JPY"'), show: 'url tpl qs cv th t0 t1 t2',
      say: '<b>デフォルト値</b>のあるクエリパラメーターは省略できます。URL に <code>currency</code> がないので、関数は <code>"JPY"</code> を受け取ります。' },
    { line: K.lns(pqCode, 'book = BOOKS', 'price = round', 'return {"id"', '"price": price'), show: 'url th t0 t1 t2 res st',
      say: 'コードは本物の Python の値で動きます: 1,200 円 × 1.1 = <b>' + PQ_TAXED + '</b> 円。dict は JSON としてステータス <b>200</b> で返ります。',
      fx: function (a, $) { a.text('tfastapi-pq-stt', '200'); K.tone(a, $('st'), 'green'); } },
    { line: K.lns(pqCode, 'def read_book'), show: 'url cv st err',
      say: '<code>/books/abc</code> を送ると変換に失敗します。FastAPI は <b>422</b> を返し、場所を正確に示します: <code>["path", "book_id"]</code>。関数は実行されません。',
      fx: function (a, $) {
        a.text('tfastapi-pq-urlt', '/books/abc'); K.tone(a, $('url'), 'red');
        a.text('tfastapi-pq-cvt', 'URL の文字列 <code>"abc"</code> → ヒント <code>int</code> → <b>変換できない</b>'); K.tone(a, $('cv'), 'red');
        a.text('tfastapi-pq-stt', '422'); K.tone(a, $('st'), 'red');
        a.text('tfastapi-pq-errt', '{<span class="k">"detail"</span>: [{\n  <span class="k">"type"</span>: <span class="e">"int_parsing"</span>,\n  <span class="k">"loc"</span>: [<span class="s">"path"</span>, <span class="s">"book_id"</span>],\n  <span class="k">"msg"</span>: <span class="s">"Input should be a\n   valid integer, ..."</span>,\n  <span class="k">"input"</span>: <span class="s">"abc"</span>}]}');
      } },
    { line: K.lns(pqCode, 'def search(q: str'), show: 'url st err note',
      say: '<b>デフォルト値のない</b>クエリパラメーターは必須です。<code>q</code> のない <code>GET /search</code> は 422 <code>"Field required"</code> になります。<code>str | None = None</code> なら本当に省略可能です。',
      fx: function (a, $) {
        a.text('tfastapi-pq-urlt', '/search'); K.tone(a, $('url'), 'red');
        a.text('tfastapi-pq-stt', '422'); K.tone(a, $('st'), 'red');
        a.text('tfastapi-pq-errt', '{<span class="k">"detail"</span>: [{\n  <span class="k">"type"</span>: <span class="e">"missing"</span>,\n  <span class="k">"loc"</span>: [<span class="s">"query"</span>, <span class="s">"q"</span>],\n  <span class="k">"msg"</span>: <span class="s">"Field required"</span>}]}');
        a.text('tfastapi-pq-nt', '<code>q: str</code> 必須 · <code>limit: int = 10</code> 省略可 · <code>author: str | None = None</code> 省略可、空でもよい');
        K.tone(a, $('note'), 'amber');
      } },
    { line: K.lns(pqCode, 'if book_id not in BOOKS', 'raise HTTPException'), show: 'url st err note moral',
      say: '正しい数でも存在しないことがあります。<code>/books/99</code> は int ですが、そんな本はありません。自分で <b>HTTPException(404)</b> を投げましょう。さもないと Python の KeyError が 500 になります。',
      fx: function (a, $) {
        a.text('tfastapi-pq-urlt', '/books/99'); K.tone(a, $('url'), 'amber');
        a.text('tfastapi-pq-stt', '404'); K.tone(a, $('st'), 'amber');
        a.text('tfastapi-pq-errt', '{<span class="k">"detail"</span>: <span class="s">"No such book"</span>}');
        a.text('tfastapi-pq-nt', '422 = リクエストの形が不正 · 404 = 形は正しいが対象が存在しない');
        K.tone(a, $('note'), 'blue');
      } }
  ]);
  S.push({
    level: 'core', id: 'path-query', title: 'パスパラメーターとクエリパラメーター', pillar: 'リクエスト', file: 'books.py',
    tag: '<b>パス</b>はどのリソースか、<b>クエリ文字列</b>はどうするかを示します。型ヒントが URL の文字列を本物の Python の値に変え、不正な入力には分かりやすい <b>422</b> を返します。',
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
    ['body', 20, 16, 250, 150, 'tfastapi-json blue', '<span class="d">POST /orders  本文</span>\n{<span class="k">"book_id"</span>: <span class="n">8</span>,\n <span class="k">"qty"</span>: <span class="s">"2"</span>,\n <span class="k">"ship_to"</span>: {\n   <span class="k">"city"</span>: <span class="s">"Osaka"</span>,\n   <span class="k">"postcode"</span>: <span class="s">"530-0001"</span>}}'],
    ['bad', 20, 16, 250, 150, 'tfastapi-json red', '<span class="d">POST /orders  本文</span>\n{<span class="k">"book_id"</span>: <span class="n">8</span>,\n <span class="k">"ship_to"</span>: {\n   <span class="k">"postcode"</span>: <span class="s">"530-0001"</span>}}\n\n<span class="d">"city" がない</span>'],
    ['model', 290, 16, 230, 214, 'tfastapi-box purple', '<span class="tfastapi-h">class Order(BaseModel)</span>' +
      pmF('book_id: int', '', 'v0') + pmF('qty: int = 1', '', 'v1') + pmF('gift: bool = False', '', 'v2') +
      pmF('note: str | None', '', 'v3') + pmF('ship_to: Address', '', 'v4')],
    ['addr', 540, 16, 240, 106, 'tfastapi-box purple', '<span class="tfastapi-h">class Address(BaseModel)</span>' + pmF('city: str', '', 'a0') + pmF('postcode: str', '', 'a1')],
    ['obj', 540, 130, 240, 112, 'tfastapi-box green', '<span class="tfastapi-h">order（Python のオブジェクト）</span><code>order.qty</code> → 2<br><code>order.ship_to.city</code> → "Osaka"<small>エディターが補完できる型付きの属性</small>'],
    ['calc', 20, 180, 250, 50, 'tfastapi-box amber', '合計 = 2 × ' + PM_PRICES[8] + ' = <b>' + PM_TOTAL + '</b>'],
    ['res', 20, 244, 500, 106, 'tfastapi-json green', '{<span class="k">"order"</span>: {<span class="k">"book_id"</span>: <span class="n">8</span>, <span class="k">"qty"</span>: <span class="n">2</span>, <span class="k">"gift"</span>: <span class="n">false</span>,\n           <span class="k">"note"</span>: <span class="n">null</span>,\n           <span class="k">"ship_to"</span>: {<span class="k">"city"</span>: <span class="s">"Osaka"</span>,\n                       <span class="k">"postcode"</span>: <span class="s">"530-0001"</span>}},\n <span class="k">"total"</span>: <span class="n">' + PM_TOTAL + '</span>}'],
    ['err', 290, 244, 490, 106, 'tfastapi-json red', '<span class="d">422 Unprocessable Content</span>\n{<span class="k">"detail"</span>: [{<span class="k">"type"</span>: <span class="e">"missing"</span>,\n  <span class="k">"loc"</span>: [<span class="s">"body"</span>, <span class="s">"ship_to"</span>, <span class="s">"city"</span>],\n  <span class="k">"msg"</span>: <span class="s">"Field required"</span>}]}'],
    K.moral('moral', '本文はモデルとして一度だけ書く。解析、チェック、デフォルト値、ドキュメントが手に入る')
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
        say: '注文は POST リクエストの <b>JSON 本文</b>として届きます。小さな絞り込みならクエリ文字列で十分ですが、構造化されたデータは本文で送ります。',
        fx: function (a) { vals(a, 0); } },
      { line: K.lns(pmCode, 'class Order(BaseModel)', 'book_id: int', 'qty: int = 1', 'gift: bool', 'note: str | None', 'ship_to: Address'), show: 'body model addr',
        say: '<b>Pydantic モデル</b>は形を一度だけ書きます: フィールド名、型、デフォルト値。<code>Address</code> もモデルで、<code>Order</code> の中で使われます。',
        fx: function (a) { vals(a, 0); } },
      { line: K.lns(pmCode, 'def create_order(order: Order)'), show: 'body model addr',
        say: '引数のヒントが<b>モデル</b>なので、FastAPI はそれをリクエスト本文から（クエリ文字列からではなく）読み、フィールドごとに検証します。',
        fx: function (a, $) { vals(a, 1); a.flash($('model')); } },
      { line: K.lns(pmCode, 'qty: int = 1'), show: 'body model addr',
        say: '<code>qty</code> は文字列 <code>"2"</code> で届きました。既定の lax モードでは、Pydantic はきれいな数字の文字列を <b>2</b> に変換します。<code>"two"</code> ならエラーです。',
        fx: function (a) { vals(a, 2); } },
      { line: K.lns(pmCode, 'gift: bool = False', 'note: str | None = None'), show: 'body model addr',
        say: '<b>デフォルト値</b>のある欠けたフィールドは補われます: <code>gift</code> は False、<code>note</code> は None。デフォルト値のないフィールドは必須です。',
        fx: function (a) { vals(a, 4); } },
      { line: K.lns(pmCode, 'class Address(BaseModel)', 'city: str', 'postcode: str', 'ship_to: Address'), show: 'body model addr',
        say: '入れ子の <code>ship_to</code> オブジェクトも同じように <b>Address</b> で検証されます。モデルは組み合わせられるので、大きなペイロードも読みやすいままです。',
        fx: function (a) { vals(a, 5); } },
      { line: K.lns(pmCode, 'total = order.qty'), show: 'body model addr obj calc',
        say: '関数は型付きの属性を持つ本物の <b>Order オブジェクト</b>を受け取ります。合計は 2 × ' + PM_PRICES[8] + ' = <b>' + PM_TOTAL + '</b> 円です。',
        fx: function (a) { vals(a, 5); } },
      { line: K.lns(pmCode, 'model_dump()'), show: 'model addr obj calc res',
        say: '<code>order.model_dump()</code> はオブジェクトを普通の dict に戻します（Pydantic v2 の名前。v1 では <code>.dict()</code>）。デフォルト値もレスポンスに入ります。',
        fx: function (a) { vals(a, 5); } },
      { line: K.lns(pmCode, 'city: str'), show: 'bad model addr err moral',
        say: '<code>ship_to.city</code> を抜くと、リクエストは入口で止まります: <b>422</b>、場所は <code>["body", "ship_to", "city"]</code> まで正確に示されます。',
        fx: function (a) {
          vals(a, 5);
          a.text('tfastapi-pm-a0', 'なし'); K.tone(a, 'tfastapi-pm-a0', 'red');
          a.text('tfastapi-pm-v1', '1'); a.text('tfastapi-pm-v4', 'Address ✗'); K.tone(a, 'tfastapi-pm-v4', 'red');
        } }
    ];
  })());
  S.push({
    level: 'core', id: 'pydantic-models', title: 'リクエスト本文の Pydantic モデル', pillar: 'データ', file: 'orders.py',
    tag: '<b>Pydantic モデル</b>は JSON 本文の契約です。解析し、変換し、デフォルト値を補い、不正なデータは正確な <b>422</b> で拒否します。',
    code: pmCode, html: pm.html, steps: pm.steps
  });

  /* ======================= 4. Automatic docs ======================= */
  var AD_OPS = [['GET', '/books', 'books', '本の一覧'], ['GET', '/books/{book_id}', 'books', '本を 1 冊取得'], ['POST', '/orders', 'orders', '注文を作成']];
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
    ['src', 20, 16, 250, 92, 'tfastapi-box purple', '<span class="tfastapi-h">あなたが書いたもの</span>ルート · 型ヒント · モデル · docstring<small>これだけで API の完全な説明になっている</small>'],
    ['oa', 20, 122, 250, 268, 'tfastapi-json blue tfastapi-sm', '<span class="d">GET /openapi.json</span>\n{<span class="k">"openapi"</span>: <span class="s">"3.1.0"</span>,\n <span class="k">"info"</span>: {\n  <span class="k">"title"</span>: <span class="s">"PaperKite API"</span>,\n  <span class="k">"version"</span>: <span class="s">"1.2.0"</span>},\n <span class="k">"paths"</span>: {\n  <span class="k">"/books/{book_id}"</span>: {<span class="k">"get"</span>: {\n   <span class="k">"parameters"</span>: [{\n    <span class="k">"name"</span>: <span class="s">"book_id"</span>,\n    <span class="k">"in"</span>: <span class="s">"path"</span>,\n    <span class="k">"required"</span>: <span class="n">true</span>,\n    <span class="k">"schema"</span>: {<span class="k">"type"</span>:\n      <span class="s">"integer"</span>}}]}}},\n <span class="k">"components"</span>: {<span class="k">"schemas"</span>: {\n  <span class="k">"Book"</span>: {<span class="d">id, title, price</span>}}}}'],

    ['ui', 290, 16, 490, 40, 'tfastapi-box gray', '<span class="tfastapi-h" id="tfastapi-ad-uit">/docs · Swagger UI · PaperKite API 1.2.0</span>'],
    ['g0', 300, 64, 200, 22, 'tfastapi-row tfastapi-head', '<span class="tfastapi-c" style="width:180px">books</span>'],
    ['g1', 300, 172, 200, 22, 'tfastapi-row tfastapi-head', '<span class="tfastapi-c" style="width:180px">orders</span>']
  ];
  var op0 = adOp(0); op0[2] = 90; var op1 = adOp(1); op1[2] = 130; var op2 = adOp(2); op2[2] = 198;
  adItems.push(op0, op1, op2);
  adItems.push(
    ['try', 300, 240, 230, 100, 'tfastapi-box blue', '<span class="tfastapi-h">Try it out</span><code>book_id</code> <b class="tfastapi-ad-in">7</b><br><span class="tfastapi-ad-btn">Execute</span>'],
    ['tres', 550, 240, 230, 100, 'tfastapi-json green', '<span class="d">200 · レスポンス本文</span>\n{<span class="k">"id"</span>: <span class="n">7</span>,\n <span class="k">"title"</span>: <span class="s">"Tea at Midnight"</span>,\n <span class="k">"price"</span>: <span class="n">1200</span>}'],
    ['redoc', 290, 240, 490, 100, 'tfastapi-box purple', '<span class="tfastapi-h">/redoc · ReDoc</span>同じスキーマを 3 列のリファレンスで表示: メニュー、説明、JSON の例。<small>読むだけのパートナーへの共有に向いています。</small>'],
    ['use', 290, 240, 490, 100, 'tfastapi-note blue', '<span id="tfastapi-ad-uset">–</span>'],
    K.moral('moral', 'コードが仕様: ヒント、モデル、サマリーを良く保てば、ドキュメントも正しいまま')
  );
  var ad = K.build('tfastapi-ad-', adItems, [], [
    { line: K.lns(adCode, 'app = FastAPI(title', 'class Book', '@app.get("/books/{book_id}"'), show: 'src',
      say: 'すでに書いたものを見てください: ルート、型ヒント、モデル、docstring。これらで API を<b>完全に説明</b>しているので、FastAPI はドキュメントを生成できます。' },
    { line: K.lns(adCode, 'app = FastAPI(title', 'description=', '# /openapi.json'), show: 'src oa',
      say: 'FastAPI は <b>OpenAPI</b> ドキュメント（現行リリースではバージョン 3.1）を作り、<code>/openapi.json</code> で配信します。タイトルとバージョンは <code>FastAPI(...)</code> から来ます。' },
    { line: K.lns(adCode, '@app.get("/books/{book_id}"', 'def read_book(book_id: int)'), show: 'src oa',
      say: 'ルートはそれぞれ <b>paths</b> の項目になります。<code>book_id: int</code> は <code>"in": "path"</code> の必須の整数パラメーターになり、<code>Book</code> モデルは再利用できるスキーマになります。',
      fx: function (a, $) { a.flash($('oa')); } },
    { line: K.lns(adCode, '# /docs'), show: 'src oa ui g0 g1 op0 op1 op2',
      say: '<code>/docs</code> を開くと、<b>Swagger UI</b> がそのドキュメントを読み、すべての操作を<b>タグ</b>ごとに並べます: ' + AD_COUNT[0] + ' 件が books、 ' + AD_COUNT[1] + ' 件が orders です。',
      fx: function (a, $) { a.text('tfastapi-ad-uit', '/docs · Swagger UI · PaperKite API 1.2.0'); K.tone(a, $('ui'), 'gray'); } },
    { line: K.lns(adCode, 'summary="Get one book"', '"""Return one book'), show: 'src oa ui g0 g1 op0 op1 op2',
      say: '<code>summary</code> は 1 行のラベルで、関数の <b>docstring</b> は長い説明になります。自分のためではなく、読む人のために書きましょう。',
      fx: function (a, $) { a.flash($('op1')); } },
    { line: K.lns(adCode, 'def read_book(book_id: int)'), show: 'src oa ui g0 g1 op0 op1 op2 try',
      say: '<b>Try it out</b> でページがフォームになります。<code>book_id</code> に <code>7</code> を入れて Execute を押すと、動いている API に本物のリクエストが送られます。' },
    { line: K.lns(adCode, '-> Book:'), show: 'src oa ui g0 g1 op0 op1 op2 try tres',
      say: 'フォームの下に本物のレスポンスが出ます: ステータス <b>200</b> と、<code>Book</code> の戻り値の型どおりの本文。ほかのツールなしでできる手早いテストです。',
      fx: function (a, $) { if (!a.instant) a.send($('try'), $('tres'), '200', 'OK'); } },
    { line: K.lns(adCode, '# /redoc'), show: 'src oa ui g0 g1 op0 op1 op2 redoc',
      say: '<code>/redoc</code> は<b>同じスキーマ</b>を見やすいリファレンスページで表示します。見え方は 2 つ、情報源は 1 つです。' },
    { line: K.lns(adCode, '# /openapi.json'), show: 'src oa ui g0 g1 op0 op1 op2 use moral',
      say: 'スキーマは<b>ツールの入力</b>にもなります: クライアントコード生成、契約テスト、API ゲートウェイ。非公開の API なら <code>docs_url=None</code> でページを止められます。',
      fx: function (a, $) {
        a.text('tfastapi-ad-uset', 'フロントエンドチーム: <code>/openapi.json</code> から TypeScript クライアントを生成 · QA: 契約テストを実行 · 運用: API ゲートウェイに取り込み · 非公開 API: <code>FastAPI(docs_url=None, redoc_url=None)</code>');
      } }
  ]);
  S.push({
    level: 'core', id: 'auto-docs', title: '自動ドキュメント: OpenAPI、/docs、/redoc', pillar: 'ドキュメント', file: 'docs.py',
    tag: 'FastAPI はルート、ヒント、モデルを <b>OpenAPI</b> スキーマにし、そこから 2 つのライブなドキュメントページを作ります。リクエストを試す <b>/docs</b> と、読むための <b>/redoc</b> です。',
    code: adCode, html: ad.html, steps: ad.steps
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'first-endpoint': {
      facts: [
        ['型ヒント', '<code>price: int</code> のような注釈。<code>__annotations__</code> に保存され、実行時に Python はチェックしない'],
        ['ASGI', 'Uvicorn のようなサーバーと FastAPI のようなフレームワークをつなぐ非同期サーバーのインターフェース'],
        ['パスオペレーション', 'メソッドとパスの組 1 つを指す FastAPI の用語。例: GET <code>/books/count</code>'],
        ['FastAPI = Starlette + Pydantic', 'Starlette が Web の部分（ルーティング、リクエスト）を、Pydantic がデータ検証を担当']
      ],
      pitfalls: [
        'ファイル名を <code>fastapi.py</code> にすること。自分のファイルがライブラリを隠し、import に失敗します。',
        '本番で <code>--reload</code> を使うこと。開発専用で、ファイルを監視します。',
        'FastAPI が JSON にできないオブジェクトを返すこと（開いたファイル、モデルのない独自クラス）。'
      ],
      uses: [
        '小さな社内ツール: Python スクリプトを 20 行で HTTP 化。',
        'ML モデルの予測関数をほかのチームに提供。',
        'チームの言語がすでに Python である Web やモバイルアプリのバックエンド。'
      ],
      interview: [
        { q: 'Python は実行時に型ヒントを強制する？', a: 'しません。ヒントはデータとして保存されるだけです。mypy などのツールが静的にチェックし、FastAPI や Pydantic が実行時に読んでリクエストのデータを変換・検証します。' },
        { q: 'FastAPI アプリで Uvicorn は何をする？', a: 'ASGI サーバーです。HTTP 接続を受け付けて解析し、FastAPI のアプリオブジェクトを呼びます。アプリがリクエストをあなたの関数に振り分けます。' }
      ]
    },
    'path-query': {
      facts: [
        ['パスパラメーター', 'パスの中の波かっこの部分。<code>/books/{book_id}</code>。常に必須'],
        ['クエリパラメーター', 'パスにない関数の引数。デフォルト値があれば省略可能'],
        ['422', '検証に失敗したリクエストに FastAPI が返すステータス。<code>detail</code> のリスト付き'],
        ['<code>str | None = None</code>', '省略可能で、値がなくてもよい（Python 3.10 以降のユニオン構文）']
      ],
      pitfalls: [
        '<code>/books/{book_id}</code> を <code>/books/count</code> より先に宣言すること。ルートは順に照合されるので、"count" が本の ID として試され、失敗します。',
        'クエリ文字列に秘密や個人情報を入れること。ログやブラウザーの履歴に残ります。',
        '存在しない ID に 404 を返し忘れ、KeyError が 500 Internal Server Error になること。'
      ],
      uses: [
        'REST のリソース: <code>/customers/{id}/orders</code>。',
        '一覧の絞り込み、並べ替え、ページ分け: <code>?status=open&amp;limit=20</code>。',
        'レスポンス形式の切り替え: <code>?tax=true</code>。'
      ],
      interview: [
        { q: 'FastAPI は引数がパスかクエリかをどう決める？', a: '名前がパスのテンプレートにあればパスパラメーター。パスにない単純な型はクエリパラメーター。Pydantic モデルは本文から読みます。' },
        { q: 'ここでの 404 と 422 の違いは？', a: '422 はリクエストそのものが不正（例: int に "abc"）。404 はリクエストは正しいが、リソースが存在しないという意味です。' }
      ]
    },
    'pydantic-models': {
      facts: [
        ['BaseModel', 'Pydantic の基底クラス。フィールドは型ヒントで宣言する'],
        ['lax モード', '既定: <code>"2"</code> → 2 のような安全な変換を許す。strict モードでは拒否する'],
        ['<code>model_dump()</code>', 'モデル → dict（v2）。<code>model_validate()</code> は dict → モデル'],
        ['入れ子のモデル', '型が別のモデルであるフィールド。再帰的に検証される']
      ],
      pitfalls: [
        '普通のクラスで <code>tags: list = []</code> のような変更可能なデフォルト値を不用意に使うこと。Pydantic はデフォルト値をコピーしますが、明示するなら <code>Field(default_factory=list)</code> を使います。',
        'v1 の名前（<code>.dict()</code>、<code>parse_obj</code>）を Pydantic v2 のコードに混ぜること。',
        '入力と出力に同じモデルを使うこと。情報が漏れたり、クライアントが内部フィールドを設定できたりします。'
      ],
      uses: [
        'Web やモバイルアプリから送られる注文、会員登録、設定のフォーム。',
        '入れ子の JSON を送ってくる決済や配送パートナーの Webhook。',
        'FastAPI の外でも、ファイルやキューから読んだ JSON の検証。'
      ],
      interview: [
        { q: 'request.json() を自分で読まずに Pydantic モデルを使うのはなぜ？', a: '1 つの宣言から、解析、型変換、デフォルト値、入れ子の検証、分かりやすい 422 エラー、ドキュメントのスキーマがすべて手に入るからです。' },
        { q: 'Pydantic v2 の「lax モード」とは？', a: '文字列 "2" を int の 2 にするように、互換性のある入力を変換するモードです。フィールドやモデルごとに strict モードを有効にすれば、こうした変換を拒否できます。' }
      ]
    },
    'auto-docs': {
      facts: [
        ['OpenAPI', 'HTTP API を言語に依存せず記述する標準形式（JSON または YAML）'],
        ['/docs', 'Swagger UI:「Try it out」付きの対話型ページ'],
        ['/redoc', 'ReDoc: 読み取り専用のリファレンス表示'],
        ['tags / summary', '操作をグループ分けし、ドキュメントでのラベルを付ける']
      ],
      pitfalls: [
        'インターネットに公開された社内管理 API で /docs を開いたままにすること。',
        'どこでも素の dict を返すこと。ドキュメントにレスポンスのスキーマを表示できません。',
        'ドキュメントをテストだと思うこと。「Try it out」は手動の確認で、自動テストではありません。'
      ],
      uses: [
        'フロントエンドやパートナーのチームに、常に最新の生きた契約を渡す。',
        '<code>/openapi.json</code> から型付きクライアント（TypeScript、Kotlin、Swift）を生成する。',
        'スキーマを API ゲートウェイやテストツールに取り込む。'
      ],
      interview: [
        { q: 'FastAPI は /docs の情報をどこから得る？', a: '生成された OpenAPI スキーマからです。スキーマはルート、パラメーターの型ヒント、Pydantic モデル、戻り値の型、ステータスコード、タグ、サマリー、docstring から作られます。' },
        { q: '本番でドキュメントを隠すには？', a: 'FastAPI アプリを作るときに docs_url=None と redoc_url=None を渡します（スキーマも隠すなら openapi_url=None も）。多くは設定値で切り替えます。' }
      ]
    }
  });
})();
