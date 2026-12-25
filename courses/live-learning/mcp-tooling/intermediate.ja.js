/* MCP & Agent Tooling track: Intermediate lessons (level 'mid').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (K.paint), so jumping lands on the same picture as playback.
 * Every class and id starts with tmcptooling- (CSS: intermediate.css + the shared pieces in core.css).
 * People, companies and figures are fictional examples. Code runs with the Python standard library only;
 * real MCP servers usually use an official MCP SDK, which handles the protocol details. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  /* a small kit per lesson: every key is prefixed, paint() shows exactly the listed keys */
  var kit = function (pre, keys, wires) {
    var f = function (k) { return (Array.isArray(k) ? k : String(k).split(' ')).filter(Boolean).map(function (x) { return pre + x; }); };
    var K = {
      id: function (k) { return pre + k; },
      f: f,
      I: function (k, x, y, html, o) { return I(pre + k, x, y, html, o); },
      W: function (k, d, o) { return wire(pre + k, d, o); },
      paint: function (a, shown, drawn) {
        var on = String(shown || '').split(' ').filter(Boolean);
        var off = keys.split(' ').filter(function (k) { return k && on.indexOf(k) < 0; });
        if (off.length) a.hide(f(off));
        if (on.length) a.show(f(on));
        var dw = String(drawn || '').split(' ');
        String(wires || '').split(' ').filter(Boolean).forEach(function (w) {
          if (dw.indexOf(w) < 0) a.rm(pre + w, 'drawn'); else a.add(pre + w, 'drawn');
        });
      },
      tone: function (a, k, t) { a.rm(f(k), TONES); if (t) a.add(f(k), t); },
      glow: function (a, k, on) { if (on) a.add(f(k), 'glow'); else a.rm(f(k), 'glow'); },
      text: function (a, k, html) { a.text(f(k), html); },
      note: function (a, k, t, html) { a.rm(pre + k, TONES); if (t) a.add(pre + k, t); a.text(pre + k + 't', html); },
      send: function (a, from, to, label, cls) { a.send(pre + from, pre + to, label, cls); },
      move: function (a, k, x, y) { a.move(pre + k, x, y); }
    };
    return K;
  };
  var noteHtml = function (K, k, x, y, w) { return K.I(k, x, y, '<span id="' + K.id(k) + 't"></span>', { w: w, cls: 'tmcptooling-note hidden' }); };
  var moralHtml = function (K, text) { return K.I('moral', 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var seq = function (p, n) { var r = []; for (var k = 0; k < n; k++) r.push(p + k); return r; };

  var S = [];

  /* ======================= 1. Writing a small MCP server ======================= */
  var FS_STOCK = { 'KT-100': 42, 'KT-200': 0 };
  var FS_ROWS = ['initialize', 'tools/list', 'tools/call', 'それ以外', 'id なし（通知）'];
  if (FS_STOCK['KT-100'] !== 42 || Object.keys(FS_STOCK).length !== 2 || FS_ROWS.length !== 5) throw new Error('first-mcp-server: data drifted');
  var FS = kit('tmcptooling-m-fs-', 'req srv resp reg n cmp moral', 'w1 w2');
  var FS_BASE = 'req srv resp reg n';
  /* one exchange: request html, active row, response html + tone */
  var fsX = function (a, req, row, resp, t) {
    FS.text(a, 'reqt', req); FS.text(a, 'respt', resp); FS.tone(a, 'resp', t);
    FS_ROWS.forEach(function (_, k) { FS.glow(a, 'r' + k, k === row); FS.tone(a, 'r' + k, k === row ? t : 'gray'); });
  };

  S.push({
    level: 'mid', id: 'first-mcp-server', title: '小さな MCP サーバーを書く', pillar: 'サーバー', file: 'server.py',
    tag: 'MCP サーバーは<b>振り分け役（ディスパッチャー）</b>です。JSON-RPC のリクエストを読み、対応するメソッドを実行し、<b>result</b> か <b>error</b> を返します。ツールの失敗は <code>isError</code> で、間違ったリクエストは JSON-RPC のエラーで伝えます。',
    code: [
      '# PaperKite stock server · stdlib sketch',
      '# (real servers usually use an MCP SDK)',
      'STOCK = {"KT-100": 42, "KT-200": 0}',
      'TOOLS = {}',
      'def tool(fn):                # register a tool',
      '    TOOLS[fn.__name__] = fn',
      '    return fn',
      '@tool',
      'def check_stock(sku):',
      '    """Units in stock for one product code."""',
      '    if sku not in STOCK:',
      '        raise ValueError(f"unknown SKU {sku}")',
      '    return f"{sku}: {STOCK[sku]} units"',
      'def reply(msg, **body):',
      '    return {"jsonrpc": "2.0", "id": msg["id"], **body}',
      'def handle(msg):',
      '    if "id" not in msg:       # notification',
      '        return None',
      '    m, p = msg["method"], msg.get("params", {})',
      '    if m == "initialize":',
      '        return reply(msg, result={',
      '            "protocolVersion": p["protocolVersion"],',
      '            "capabilities": {"tools": {}},',
      '            "serverInfo": {"name": "stock",',
      '                           "version": "0.1"}})',
      '    if m == "tools/list":',
      '        return reply(msg, result={"tools": [',
      '            {"name": n, "description": f.__doc__,',
      '             "inputSchema": {"type": "object"}}',
      '            for n, f in TOOLS.items()]})',
      '    if m == "tools/call" and p["name"] in TOOLS:',
      '        try:',
      '            text = TOOLS[p["name"]](**p["arguments"])',
      '            return reply(msg, result={"content": [',
      '                {"type": "text", "text": text}]})',
      '        except ValueError as e:',
      '            return reply(msg, result={"isError": True,',
      '                "content": [{"type": "text",',
      '                             "text": str(e)}]})',
      '    return reply(msg, error={"code": -32601,',
      '                 "message": "Method not found"})',
      'print(handle({"jsonrpc": "2.0", "id": 3,',
      '    "method": "tools/call", "params": {',
      '    "name": "check_stock",',
      '    "arguments": {"sku": "KT-100"}}}))'
    ].join('\n'),
    html: svg(FS.W('w1', 'M 270 110 L 300 110') + FS.W('w2', 'M 500 110 L 530 110')) +
      FS.I('req', 20, 30, '<div class="tmcptooling-lbl">受信リクエスト</div><div class="tmcptooling-msg blue" id="' + FS.id('reqt') + '"></div>', { w: 250, cls: 'hidden' }) +
      FS.I('srv', 300, 16, '<div class="hd">stock server</div>' + FS_ROWS.map(function (r, k) {
        return '<div class="tmcptooling-row gray" id="' + FS.id('r' + k) + '" style="margin-top:5px"><span class="g tmcptooling-mono">' + r + '</span></div>';
      }).join(''), { w: 200, cls: 'card purple hidden' }) +
      FS.I('resp', 530, 30, '<div class="tmcptooling-lbl">送信レスポンス</div><div class="tmcptooling-msg" id="' + FS.id('respt') + '"></div>', { w: 250, cls: 'hidden' }) +
      FS.I('reg', 300, 262, '<div class="hd">TOOLS</div><div class="tmcptooling-mono">check_stock(sku)</div><div class="tmcptooling-sm"><i>「1 つの商品コードの在庫数」</i></div>', { w: 200, cls: 'card blue hidden' }) +
      noteHtml(FS, 'n', 530, 262, 250) +
      FS.I('cmp', 20, 262, '<div class="tmcptooling-row amber"><span class="g"><b>ツールの失敗</b> → <code>isError: true</code> 付きの <code>result</code>。モデルが読んで再挑戦できます。</span></div>' +
        '<div class="tmcptooling-row red" style="margin-top:6px"><span class="g"><b>不正なリクエスト</b> → JSON-RPC の <code>error</code>（コード + メッセージ）。呼び出し自体が間違い。</span></div>', { w: 250, cls: 'hidden' }) +
      moralHtml(FS, 'サーバーは振り分け役。メソッドが入り、結果かエラーが出る'),
    steps: [
      { line: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], say: 'まずツールそのものから。普通の関数です。小さなデコレーターが <code>TOOLS</code> レジストリに登録し、関数名がツール名に、docstring が説明になります。', run: function (a) {
        FS.paint(a, 'reg srv n'); fsX(a, '', -1, '', 'gray');
        FS.note(a, 'n', 'blue', 'SDK もデコレーターで同じことをします。ここに書く説明を<b>モデル</b>が読みます。');
      }, wait: 3600 },
      { line: [15, 18, 19, 20, 21, 22, 23, 24], say: 'クライアントは <code>initialize</code> で始めます。サーバーはプロトコルのバージョン、<b>機能</b>（ツールがある）、自分の名前を返します。', run: function (a) {
        FS.paint(a, FS_BASE, 'w1 w2');
        fsX(a, '{"id": 1, "method": "<b>initialize</b>", …}', 0, '{"id": 1, "result": {\n "capabilities": {"tools": {}},\n "serverInfo": {"name": "stock"}}}', 'green');
        FS.send(a, 'req', 'srv', 'initialize'); a.later(700, function () { FS.send(a, 'srv', 'resp', 'result', 'ok'); });
        FS.note(a, 'n', 'green', 'このスケッチはクライアントのバージョンをそのまま返します。本物のサーバーは自分が対応するバージョンを返します。');
      }, wait: 3600 },
      { line: [25, 26, 27, 28, 29], say: '<code>tools/list</code> は登録済みの全ツールを、名前、説明、<code>inputSchema</code> とともに返します。このリストをホストがモデルに見せます。', run: function (a) {
        FS.paint(a, FS_BASE, 'w1 w2');
        fsX(a, '{"id": 2, "method": "<b>tools/list</b>"}', 1, '{"id": 2, "result": {"tools": [\n {"name": "check_stock",\n  "description": "Units in…",\n  "inputSchema": {…}}]}}', 'green');
        FS.send(a, 'req', 'srv', 'tools/list'); a.later(700, function () { FS.send(a, 'srv', 'resp', 'ツール 1 個', 'ok'); });
        FS.note(a, 'n', 'blue', 'スキーマは次のレッスンでちゃんと埋めます。');
      }, wait: 3400 },
      { line: [30, 31, 32, 33, 34, 41, 42, 43, 44], say: '<code>tools/call</code> はツール名を指定し、<b>引数</b>を渡します。関数が動き、答えは<b>content</b>（型付きパーツのリスト。ここではテキスト 1 つ）として返ります。', run: function (a) {
        FS.paint(a, FS_BASE, 'w1 w2');
        fsX(a, '{"id": 3, "method": "<b>tools/call</b>",\n "params": {"name": "check_stock",\n  "arguments": {"sku": "KT-100"}}}', 2, '{"id": 3, "result": {"content": [\n {"type": "text",\n  "text": "KT-100: ' + FS_STOCK['KT-100'] + ' units"}]}}', 'green');
        FS.send(a, 'req', 'srv', 'tools/call'); a.later(700, function () { FS.send(a, 'srv', 'resp', FS_STOCK['KT-100'] + ' units', 'ok'); });
        FS.note(a, 'n', 'green', 'content のパーツはテキスト、画像などの型を持てます。最も多いのはテキストです。');
      }, wait: 3600 },
      { line: [10, 11, 35, 36, 37, 38], say: '次にモデルが存在しない <b>KT-999</b> を尋ねます。ツールは失敗しますが、サーバーは <code>isError: true</code> 付きの <b>result</b> を返します。', run: function (a) {
        FS.paint(a, FS_BASE, 'w1 w2');
        fsX(a, '{"id": 4, "method": "<b>tools/call</b>",\n "params": {"name": "check_stock",\n  "arguments": {"sku": "KT-999"}}}', 2, '{"id": 4, "result": {\n "isError": true, "content": [\n {"type": "text",\n  "text": "unknown SKU KT-999"}]}}', 'amber');
        FS.send(a, 'req', 'srv', 'tools/call'); a.later(700, function () { FS.send(a, 'srv', 'resp', 'isError', 'bad'); });
        FS.note(a, 'n', 'amber', 'エラーの文章がモデルに届くので、モデルは自分で直せます。正しいコードを聞くか、ユーザーに伝えます。');
      }, wait: 3800 },
      { line: [39, 40], say: 'サーバーが知らないメソッドは別の問題で、<b>リクエスト</b>が間違っています。これには result ではなく JSON-RPC の <code>error</code> オブジェクトを返します。', run: function (a) {
        FS.paint(a, FS_BASE, 'w1 w2');
        fsX(a, '{"id": 5, "method": "<b>tools/delete</b>"}', 3, '{"id": 5, "error": {\n "code": -32601,\n "message": "Method not found"}}', 'red');
        FS.send(a, 'req', 'srv', 'tools/delete'); a.later(700, function () { FS.send(a, 'srv', 'resp', '-32601', 'bad'); });
        FS.note(a, 'n', 'red', '<code>-32601</code> は「メソッドが見つからない」を表す JSON-RPC の標準コードです。');
      }, wait: 3600 },
      { line: [16, 17], say: '<b>id のない</b>メッセージは通知です。サーバーはそれに基づいて動くことはあっても、応答は決して送りません。', run: function (a) {
        FS.paint(a, FS_BASE, 'w1');
        fsX(a, '{"jsonrpc": "2.0",\n "method": "<b>notifications/initialized</b>"}', 4, '<i>（何も返さない）</i>', 'gray');
        FS.send(a, 'req', 'srv', 'notification');
        FS.note(a, 'n', 'gray', '通知に答えるとクライアントが混乱します。照合する id がないからです。');
      }, wait: 3400 },
      { line: [35, 36, 39, 40], say: '2 種類の失敗には 2 つの形。分けておくことで、モデルが自力で立ち直れるかが決まります。', run: function (a) {
        FS.paint(a, 'req srv resp cmp n', 'w1 w2');
        fsX(a, '{"id": 4, … "sku": "KT-999"}', -1, '{"id": 4, "result": {"isError": true, …}}', 'amber');
        FS.note(a, 'n', 'purple', 'ルール: ツールの<b>中</b>の問題 → <code>isError</code> の結果。<b>メッセージ</b>の問題 → JSON-RPC のエラー。');
      }, wait: 3800 },
      { line: [15, 16, 19, 25, 30, 39], say: 'これで MCP サーバーの縮小版の完成です。SDK はトランスポート、スキーマ、例外的なケースを加えますが、形は変わりません。', run: function (a) {
        FS.paint(a, 'req srv resp reg moral', 'w1 w2');
        fsX(a, '{"id": 3, "method": "<b>tools/call</b>", …}', 2, '{"id": 3, "result": {"content": […]}}', 'green');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Input schemas ======================= */
  var IS_MAX = 100, IS_MIN = 1, IS_RE = /^KT-[0-9]{3}$/;
  var IS_CALLS = [
    [{ sku: 'KT-100', qty: 3 }, '{"sku": "KT-100", "qty": 3}'],
    [{ sku: 'KT-100' }, '{"sku": "KT-100"}'],
    [{ sku: 'KT-100', qty: 'three' }, '{"sku": "KT-100", "qty": "three"}'],
    [{ sku: 'KT-100', qty: 500 }, '{"sku": "KT-100", "qty": 500}'],
    [{ sku: 'kettle', qty: 2 }, '{"sku": "kettle", "qty": 2}']
  ];
  /* the same checks as the Python on the panel; returns an error key or 'ok' */
  var isCheck = function (c) {
    if (!('sku' in c)) return 'miss-sku';
    if (!('qty' in c)) return 'miss-qty';
    if (!IS_RE.test(String(c.sku))) return 'pattern';
    if (typeof c.qty !== 'number' || c.qty % 1 !== 0) return 'type';
    if (c.qty < IS_MIN || c.qty > IS_MAX) return 'range';
    return 'ok';
  };
  var IS_V = IS_CALLS.map(function (c) { return isCheck(c[0]); });
  if (IS_V.join() !== 'ok,miss-qty,type,range,pattern' || IS_V.filter(function (v) { return v === 'ok'; }).length !== 1) throw new Error('input-schemas: data drifted');
  var IS_MSG = {
    'ok': 'accepted', 'miss-qty': 'missing qty', 'type': 'qty must be an integer',
    'range': 'qty は 1 から 100 まで', 'pattern': 'sku は KT-100 の形式で'
  };
  var IS = kit('tmcptooling-m-is-', 'sch p0 n err fix moral ' + seq('c', 5).join(' '));
  /* show call rows 0..n-1 with verdicts for the first v of them */
  var isRows = function (a, n, v) {
    IS_CALLS.forEach(function (c, k) {
      var on = k < n, done = k < v, ok = IS_V[k] === 'ok';
      if (on) a.show(IS.id('c' + k)); else a.hide(IS.id('c' + k));
      IS.tone(a, 'c' + k, done ? (ok ? 'green' : 'red') : 'gray');
      IS.text(a, 'c' + k + 'v', done ? IS_MSG[IS_V[k]] : '…');
    });
  };
  var isCount = function (a, v) {
    var acc = IS_V.slice(0, v).filter(function (x) { return x === 'ok'; }).length;
    IS.text(a, 'acc', String(acc)); IS.text(a, 'rej', String(v - acc));
  };

  S.push({
    level: 'mid', id: 'input-schemas', title: '間違いを捕まえる入力スキーマ', pillar: 'スキーマ', file: 'schema.py',
    tag: 'どのツールも引数を <b>JSON Schema</b>（<code>inputSchema</code>）として宣言します。モデルはそれを使って呼び出しを組み立てますが、サーバーはそれでもすべての呼び出しを<b>検証</b>し、モデルが直せるエラーを返さなければなりません。',
    code: [
      '# check_stock with a JSON Schema for its input',
      'import re',
      'SCHEMA = {"type": "object",',
      '  "properties": {',
      '    "sku": {"type": "string",',
      '            "pattern": "^KT-[0-9]{3}$",',
      '            "description": "Product code, e.g. KT-100"},',
      '    "qty": {"type": "integer",',
      '            "minimum": 1, "maximum": 100,',
      '            "description": "Units wanted"}},',
      '  "required": ["sku", "qty"],',
      '  "additionalProperties": False}',
      'def check(a):',
      '    for k in SCHEMA["required"]:',
      '        if k not in a: return f"missing {k}"',
      '    P = SCHEMA["properties"]',
      '    if not re.match(P["sku"]["pattern"], str(a["sku"])):',
      '        return "sku must look like KT-100"',
      '    if type(a["qty"]) is not int:',
      '        return "qty must be an integer"',
      '    if not 1 <= a["qty"] <= 100:',
      '        return "qty must be 1 to 100"',
      '    return "accepted"',
      'CALLS = [{"sku": "KT-100", "qty": 3},',
      '         {"sku": "KT-100"},',
      '         {"sku": "KT-100", "qty": "three"},',
      '         {"sku": "KT-100", "qty": 500},',
      '         {"sku": "kettle", "qty": 2}]',
      'for c in CALLS:',
      '    print(check(c))      # 1 accepted, 4 errors'
    ].join('\n'),
    html:
      IS.I('sch', 20, 16, '<div class="hd">reserve_stock · inputSchema</div>' +
        '<div class="tmcptooling-row gray hidden" id="' + IS.id('s0') + '"><span class="tmcptooling-mono" style="width:44px">sku</span><span class="g">文字列 · パターン <code>KT-000</code> · 「商品コード。例: KT-100」</span></div>' +
        '<div class="tmcptooling-row gray hidden" id="' + IS.id('s1') + '" style="margin-top:6px"><span class="tmcptooling-mono" style="width:44px">qty</span><span class="g">整数 · ' + IS_MIN + ' から ' + IS_MAX + ' · 「必要な数量」</span></div>' +
        '<div class="tmcptooling-row gray hidden" id="' + IS.id('s2') + '" style="margin-top:6px"><span class="g"><b>必須:</b> sku, qty · 他の項目は不可</span></div>',
        { w: 320, cls: 'card blue hidden' }) +
      IS_CALLS.map(function (c, k) {
        return IS.I('c' + k, 360, 16 + k * 50, '<span class="g tmcptooling-mono">' + c[1] + '</span><span id="' + IS.id('c' + k + 'v') + '" style="width:150px;text-align:right">…</span>', { w: 420, h: 42, cls: 'tmcptooling-row gray hidden' });
      }).join('') +
      IS.I('n', 20, 196, '<span id="' + IS.id('nt') + '"></span>', { w: 320, cls: 'tmcptooling-note hidden' }) +
      IS.I('p0', 360, 272, '<span class="tmcptooling-cnt green">受理 <b id="' + IS.id('acc') + '">0</b></span> · <span class="tmcptooling-cnt red">拒否 <b id="' + IS.id('rej') + '">0</b></span>', { w: 420, cls: 'hidden' }) +
      IS.I('err', 20, 300, '<i>ツール結果</i>\n{"isError": true, "content": [{"type": "text",\n  "text": "qty must be 1 to 100"}]}', { w: 400, cls: 'tmcptooling-msg amber hidden' }) +
      IS.I('fix', 440, 300, '<i>モデルが再試行</i>\n{"sku": "KT-100", "qty": 100}  → 受理', { w: 340, cls: 'tmcptooling-msg green hidden' }) +
      moralHtml(IS, 'スキーマはモデルを導き、検証はシステムを守る'),
    steps: [
      { line: [0, 2, 3], say: 'ツールの <code>inputSchema</code> は JSON Schema のオブジェクトです。<code>tools/list</code> とともに送られ、モデルはそれを読んで送る引数を決めます。', run: function (a) {
        IS.paint(a, 'sch n'); a.hide(IS.f('s0 s1 s2')); isRows(a, 0, 0); isCount(a, 0);
        IS.note(a, 'n', 'blue', 'スキーマはツールの入力フォームだと考えてください。項目名、型、制限、各項目の説明です。');
      }, wait: 3400 },
      { line: [4, 5, 6], say: '<code>sku</code> は<b>パターン</b>付きの文字列で、例を含む<b>説明</b>があります。説明はモデルが読むので、モデルに向けて書きます。', run: function (a) {
        IS.paint(a, 'sch n'); a.show(IS.id('s0')); a.hide(IS.f('s1 s2')); isRows(a, 0, 0); isCount(a, 0);
        IS.note(a, 'n', 'blue', '例の値（「例: KT-100」）があるだけで、多くの間違った推測を防げます。');
      }, wait: 3400 },
      { line: [7, 8, 9, 10, 11], say: '<code>qty</code> は<b>整数</b>で、 ' + IS_MIN + ' から ' + IS_MAX + 'までです。両方の項目が<b>必須</b>で、他の項目は認めません。', run: function (a) {
        IS.paint(a, 'sch n'); a.show(IS.f('s0 s1 s2')); isRows(a, 0, 0); isCount(a, 0);
        IS.note(a, 'n', 'blue', '制限はスキーマに書きます。モデルは呼び出す前にそれを見ます。');
      }, wait: 3400 },
      { line: [23, 28, 29], say: 'モデルが送りそうな呼び出しが 5 つあります。サーバーは何かを実行する<b>前に</b>、それぞれをスキーマと照らし合わせます。1 つ目は問題ありません。', run: function (a) {
        IS.paint(a, 'sch n p0'); a.show(IS.f('s0 s1 s2')); isRows(a, 5, 1); isCount(a, 1);
        IS.note(a, 'n', 'green', '<code>{"sku": "KT-100", "qty": 3}</code> はすべてのチェックに通ります。');
      }, wait: 3200 },
      { line: [13, 14, 24], say: '2 つ目は <code>qty</code> を忘れています。必須項目がないので、分かりやすいメッセージとともに拒否されます。', run: function (a) {
        IS.paint(a, 'sch n p0'); a.show(IS.f('s0 s1 s2')); isRows(a, 5, 2); isCount(a, 2);
        IS.note(a, 'n', 'red', '必須項目が欠けていても、推測で埋めてはいけません。聞きましょう。');
      }, wait: 3200 },
      { line: [18, 19, 25], say: '3 つ目は <code>"three"</code> を送っています。整数ではなく文字列です。モデルは思った以上にこれをやります。', run: function (a) {
        IS.paint(a, 'sch n p0'); a.show(IS.f('s0 s1 s2')); isRows(a, 5, 3); isCount(a, 3);
        IS.note(a, 'n', 'red', '型チェックは安く、コードの奥深くでのエラーを防ぎます。');
      }, wait: 3200 },
      { line: [16, 17, 20, 21, 26, 27], say: '<code>qty: 500</code> は上限を超え、<code>"kettle"</code> はパターンに合いません。結果は受理 <b>1</b>、拒否 <b>4</b>。倉庫には何も悪いものが届きませんでした。', run: function (a) {
        IS.paint(a, 'sch n p0'); a.show(IS.f('s0 s1 s2')); isRows(a, 5, 5); isCount(a, 5);
        IS.note(a, 'n', 'amber', 'スキーマでルールを伝えていたのに、5 回中 4 回がどれかを破りました。ヒントは保証ではありません。');
      }, wait: 3800 },
      { line: [20, 21], say: '問題は <code>isError: true</code> 付きのツール結果として、<b>どう直すか</b>を伝えるメッセージとともに返します。モデルはそれを読んで再試行します。', run: function (a) {
        IS.paint(a, 'sch n p0 err fix'); a.show(IS.f('s0 s1 s2')); isRows(a, 5, 5); isCount(a, 5);
        IS.note(a, 'n', 'green', '「qty は 1 から 100 まで」のほうが「入力が不正です」より効きます。モデルは何を変えればよいか分かります。');
      }, wait: 3800 },
      { line: [2, 12], say: 'スキーマはモデルを導き、自前のチェックはシステムを守ります。両方が必要です。', run: function (a) {
        IS.paint(a, 'sch p0 moral'); a.show(IS.f('s0 s1 s2')); isRows(a, 5, 5); isCount(a, 5);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Transports ======================= */
  var TR_ROWS = [
    ['どこで動くか', 'ホストの子プロセス', 'リモートのサービス'],
    ['誰が使うか', '1 人のユーザー、1 つのホスト', '多くのユーザーとホスト'],
    ['認証情報', '環境変数、ローカルユーザー', 'OAuth アクセストークン'],
    ['向いている用途', 'ファイル、開発ツール、ローカルアプリ', '社内で共有するサービス']
  ];
  if (TR_ROWS.length !== 4) throw new Error('transports: data drifted');
  var TR = kit('tmcptooling-m-tr-', 'l1 l2 h1 p1 log h2 p2 sse auth tbl n moral', 'w1 w2 w3 w4 w5');
  var TR_STDIO = 'l1 h1 p1', TR_HTTP = 'l2 h2 p2';

  S.push({
    level: 'mid', id: 'transports', title: 'トランスポート: stdio と HTTP', pillar: 'トランスポート', file: 'transport.py',
    tag: 'JSON-RPC のメッセージは同じで、違うのは<b>通り道</b>だけです。<b>stdio</b>: ホストがサーバーをローカルのプロセスとして起動し、stdin/stdout でやり取りします。<b>Streamable HTTP</b>: サーバーは 1 つのエンドポイントを持つ Web サービスです。',
    code: [
      '# stdio transport: one JSON message per line',
      'import json, sys',
      'def handle(msg):          # from the last lesson',
      '    return {"jsonrpc": "2.0", "id": msg["id"],',
      '            "result": {}}',
      'def serve_stdio():',
      '    for line in sys.stdin:     # host writes here',
      '        msg = json.loads(line)',
      '        print("got", msg.get("method"),',
      '              file=sys.stderr)  # logs: stderr only',
      '        if "id" not in msg:',
      '            continue            # notification',
      '        out = handle(msg)',
      '        sys.stdout.write(json.dumps(out) + "\\n")',
      '        sys.stdout.flush()',
      '# Streamable HTTP: the same messages, POSTed',
      '# to one endpoint, e.g. https://mcp.paperkite.example/mcp',
      'HTTP_REQUEST = {',
      '  "method": "POST", "path": "/mcp",',
      '  "headers": {',
      '    "Content-Type": "application/json",',
      '    "Accept": "application/json, text/event-stream",',
      '    "Mcp-Session-Id": "<from the initialize reply>",',
      '    "Authorization": "Bearer <access token>"}}',
      'if __name__ == "__main__":',
      '    serve_stdio()'
    ].join('\n'),
    html: svg(TR.W('w1', 'M 190 80 L 330 80') + TR.W('w2', 'M 330 112 L 190 112') + TR.W('w3', 'M 520 96 L 590 96') +
      TR.W('w4', 'M 190 262 L 330 262') + TR.W('w5', 'M 330 294 L 190 294')) +
      TR.I('l1', 20, 10, '<span class="region-l">stdio · ローカル</span>', { w: 760, h: 170, cls: 'region hidden' }) +
      TR.I('h1', 40, 50, '<div class="hd">ホスト</div><div class="tmcptooling-sm">Aiko のノート PC の IDE</div>', { w: 150, h: 84, cls: 'card blue hidden' }) +
      TR.I('p1', 330, 40, '<div class="hd">サーバープロセス</div><div class="tmcptooling-sm">ホストが起動 · <code>python server.py</code></div><div class="tmcptooling-sm"><i>stdin で受信 · stdout で送信</i></div>', { w: 190, h: 120, cls: 'card green hidden' }) +
      TR.I('log', 590, 60, '<div class="hd">stderr</div><div class="tmcptooling-sm">ログとデバッグ出力</div>', { w: 170, h: 72, cls: 'card gray hidden' }) +
      TR.I('l2', 20, 192, '<span class="region-l">Streamable HTTP · リモート</span>', { w: 760, h: 170, cls: 'region hidden' }) +
      TR.I('h2', 40, 232, '<div class="hd">ホスト群</div><div class="tmcptooling-sm">チャットアプリ、IDE、ボット: 多くのユーザー</div>', { w: 150, h: 84, cls: 'card blue hidden' }) +
      TR.I('p2', 330, 222, '<div class="hd">POST /mcp</div><div class="tmcptooling-sm">PaperKite の HTTP エンドポイント 1 つ</div><div class="tmcptooling-sm"><i>JSON かイベントストリームで応答</i></div>', { w: 190, h: 124, cls: 'card purple hidden' }) +
      TR.I('sse', 540, 218, '<div class="tmcptooling-lbl">応答の形</div><div class="row"><span class="chip">JSON レスポンス</span><span class="chip">SSE ストリーム</span></div>', { w: 230, cls: 'hidden' }) +
      TR.I('auth', 540, 290, '<div class="row"><span class="chip">Mcp-Session-Id</span><span class="chip">Bearer トークン</span></div>', { w: 230, cls: 'hidden' }) +
      TR.I('tbl', 20, 20, '<div class="tmcptooling-row tmcptooling-head"><span style="width:150px"></span><span class="g">stdio</span><span class="g">Streamable HTTP</span></div>' +
        TR_ROWS.map(function (r) { return '<div class="tmcptooling-row gray" style="margin-top:6px;min-height:44px"><span style="width:150px"><b>' + r[0] + '</b></span><span class="g">' + r[1] + '</span><span class="g">' + r[2] + '</span></div>'; }).join(''),
        { w: 760, cls: 'hidden' }) +
      noteHtml(TR, 'n', 20, 372, 760) +
      moralHtml(TR, 'メッセージは同じ、通り道が違う。ローカルのツールには stdio、共有サービスには HTTP'),
    steps: [
      { line: [0, 15], say: 'MCP は、<b>何を</b>言うか（JSON-RPC メッセージ）と、<b>どう</b>運ぶか（トランスポート）を分けています。標準のトランスポートは 2 つです。', run: function (a) {
        TR.paint(a, 'l1 l2');
      }, wait: 3000 },
      { line: [5, 24, 25], say: '<b>stdio</b>: ホストがサーバーを同じマシン上の<b>子プロセス</b>として起動します。例えば <code>python server.py</code>。ホストを閉じるとサーバーも終わります。', run: function (a) {
        TR.paint(a, TR_STDIO + ' l2 n');
        TR.note(a, 'n', 'green', 'ネットワークのポートもログイン画面もありません。サーバーはホストと同じローカルユーザーとして動きます。');
      }, wait: 3600 },
      { line: [6, 7, 12, 13, 14], say: 'メッセージは<b>1 行に 1 つの JSON オブジェクト</b>として流れます。ホストはサーバーの stdin にリクエストを書き、サーバーは stdout にレスポンスを書きます。', run: function (a) {
        TR.paint(a, TR_STDIO + ' l2 n', 'w1 w2');
        TR.send(a, 'h1', 'p1', 'request'); a.later(800, function () { TR.send(a, 'p1', 'h1', 'response', 'ok'); });
        TR.note(a, 'n', 'green', '改行区切りの JSON なので、メッセージの中に生の改行を入れてはいけません。');
      }, wait: 3400 },
      { line: [8, 9], say: 'ログは <b>stderr</b> に出します。stdout への不用意な <code>print()</code> はプロトコルの流れに混ざり、クライアントを壊します。', run: function (a) {
        TR.paint(a, TR_STDIO + ' log l2 n', 'w1 w2 w3');
        TR.send(a, 'p1', 'log', 'デバッグログ');
        TR.note(a, 'n', 'red', 'stdio で最も多いバグ: stdout へのデバッグ出力。クライアントが解析に失敗し、接続が切れます。');
      }, wait: 3600 },
      { line: [15, 16, 17, 18], say: '<b>Streamable HTTP</b>: サーバーは<b>エンドポイントが 1 つ</b>の Web サービスです。クライアントはすべてのメッセージを HTTP の <b>POST</b> で送ります。', run: function (a) {
        TR.paint(a, 'l1 l2 ' + TR_STDIO + ' log ' + TR_HTTP + ' n', 'w4 w5');
        TR.send(a, 'h2', 'p2', 'POST');
        TR.note(a, 'n', 'purple', 'これで 1 つのサーバーが、多くのユーザーと多くのホストに同時にサービスできます。');
      }, wait: 3400 },
      { line: [19, 20, 21], say: 'サーバーは POST に普通の <b>JSON</b> で答えることも、<b>Server-Sent Events</b> のストリームを開いて、最終結果の前に進捗やメッセージを送ることもできます。', run: function (a) {
        TR.paint(a, 'l1 l2 ' + TR_STDIO + ' log ' + TR_HTTP + ' sse n', 'w4 w5');
        TR.send(a, 'p2', 'h2', 'result', 'ok');
        TR.note(a, 'n', 'purple', 'Streamable HTTP は、エンドポイントが 2 つ必要だった以前の HTTP + SSE トランスポートを置き換えました。');
      }, wait: 3600 },
      { line: [22, 23], say: 'HTTP ではサーバーが<b>セッション</b>（initialize の応答で渡す <code>Mcp-Session-Id</code> ヘッダー）を保てます。また<b>誰</b>が呼んでいるか、アクセストークンで確認しなければなりません。', run: function (a) {
        TR.paint(a, 'l1 l2 ' + TR_STDIO + ' log ' + TR_HTTP + ' sse auth n', 'w4 w5');
        TR.note(a, 'n', 'amber', 'リモートのサーバーはネットワーク越しに届くので、本格的な認可が必要です。上級レベルで扱います。');
      }, wait: 3600 },
      { line: [0, 15], say: '並べて比べます。トランスポートは<b>サーバーがどこで動くか</b>と<b>誰が使うか</b>で選びます。', run: function (a) {
        TR.paint(a, 'tbl');
      }, wait: 4200 },
      { line: [24, 25], say: 'ツールのコードは変わりません。変わるのはメッセージを読み書きするループだけです。', run: function (a) {
        TR.paint(a, 'tbl moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. Testing with an inspector ======================= */
  var IT_CASES = [['ツールが一覧に出る', true], ['既知の SKU', true], ['未知の SKU はツールエラー', true], ['sku の欠落はツールエラー', true]];
  var IT_PASS = IT_CASES.filter(function (c) { return c[1]; }).length;
  if (IT_PASS !== 4 || IT_CASES.length !== 4) throw new Error('inspector-testing: data drifted');
  var IT = kit('tmcptooling-m-it-', 'win cmd left form out tests sum chk n moral');
  var itOut = function (a, t, html) { IT.tone(a, 'out', t); IT.text(a, 'outt', html); };
  var itForm = function (a, v) { IT.text(a, 'fv', v); };
  var itTests = function (a, run) {
    IT_CASES.forEach(function (c, k) {
      IT.tone(a, 't' + k, run ? 'green' : 'gray');
      IT.text(a, 't' + k + 'v', run ? 'pass' : '…');
    });
    IT.text(a, 'pass', run ? String(IT_PASS) : '0');
  };

  S.push({
    level: 'mid', id: 'inspector-testing', title: 'インスペクターでテストする', pillar: 'テスト', file: 'test_server.py',
    tag: 'モデルがサーバーを見る前に、<b>MCP Inspector</b> で手作業で試します。ツールを一覧し、スキーマから作られたフォームに入力し、生の JSON を読みます。そしてクリックした内容を<b>自動テスト</b>にします。',
    code: [
      '# Automate what you clicked in the inspector',
      'STOCK = {"KT-100": 42}',
      'def handle(m):                 # server under test',
      '    if m["method"] == "tools/list":',
      '        return {"tools": [{"name": "check_stock"}]}',
      '    sku = m["params"]["arguments"].get("sku")',
      '    if sku not in STOCK:',
      '        return {"isError": True, "content": [{',
      '            "type": "text", "text": "unknown SKU"}]}',
      '    return {"content": [{"type": "text",',
      '            "text": f"{sku}: {STOCK[sku]} units"}]}',
      'call = lambda a: {"method": "tools/call",',
      '    "params": {"name": "check_stock", "arguments": a}}',
      'CASES = [',
      '  ("lists the tool", {"method": "tools/list"},',
      '   lambda r: r["tools"][0]["name"] == "check_stock"),',
      '  ("known SKU", call({"sku": "KT-100"}),',
      '   lambda r: "42" in r["content"][0]["text"]),',
      '  ("unknown SKU", call({"sku": "X"}),',
      '   lambda r: r.get("isError") is True),',
      '  ("missing sku", call({}),',
      '   lambda r: r.get("isError") is True)]',
      'passed = sum(ok(handle(m)) for _, m, ok in CASES)',
      'print(f"{passed}/{len(CASES)} passed")   # 4/4'
    ].join('\n'),
    html:
      IT.I('cmd', 20, 10, '<span class="tmcptooling-mono">$ npx @modelcontextprotocol/inspector python server.py</span>', { w: 760, cls: 'tmcptooling-msg gray hidden' }) +
      IT.I('win', 20, 56, '<span class="region-l">MCP Inspector · <span id="' + IT.id('st') + '">connecting…</span></span>', { w: 760, h: 250, cls: 'region hidden' }) +
      IT.I('left', 36, 92, '<div class="hd">ツール</div><div class="tmcptooling-row blue"><span class="g tmcptooling-mono">check_stock</span></div><div class="tmcptooling-sm" style="margin-top:6px"><i>1 つの商品コードの在庫数。</i></div>', { w: 190, cls: 'card gray hidden' }) +
      IT.I('form', 244, 92, '<div class="hd">ツールを実行</div><div class="field"><i>sku（文字列）</i><b id="' + IT.id('fv') + '">KT-100</b></div><div class="row"><span class="chip green">実行</span></div>', { w: 230, cls: 'card gray hidden' }) +
      IT.I('out', 492, 92, '<div class="tmcptooling-lbl">生のメッセージ</div><div id="' + IT.id('outt') + '"></div>', { w: 272, h: 200, cls: 'tmcptooling-msg hidden' }) +
      IT.I('tests', 20, 56, '<div class="hd">test_server.py</div>' + IT_CASES.map(function (c, k) {
        return '<div class="tmcptooling-row gray" id="' + IT.id('t' + k) + '" style="margin-top:6px"><span class="g">' + c[0] + '</span><span id="' + IT.id('t' + k + 'v') + '" class="tmcptooling-mono" style="width:60px;text-align:right">…</span></div>';
      }).join(''), { w: 420, cls: 'card blue hidden' }) +
      IT.I('sum', 470, 70, '<div class="tmcptooling-num green" id="' + IT.id('pass') + '">0</div><div class="tmcptooling-sm">合格 / 全 ' + IT_CASES.length + ' 件</div>', { w: 150, cls: 'hidden' }) +
      IT.I('chk', 470, 150, '<div class="tmcptooling-lbl">本物のホストをつなぐ前に</div><div class="tmcptooling-sm">✓ ツール一覧がきれい<br>✓ 説明が明確<br>✓ エラーが直し方を伝える<br>✓ stdout に余計な出力なし</div>', { w: 310, cls: 'tmcptooling-note green hidden' }) +
      noteHtml(IT, 'n', 20, 316, 760) +
      moralHtml(IT, 'インスペクターでクリックして確かめ、テストで固定する'),
    steps: [
      { line: [0], say: '<b>MCP Inspector</b> は対話的なテストツールです。サーバーを起動するコマンドを渡すと、サーバーを立ち上げてクライアントとして接続します。', run: function (a) {
        IT.paint(a, 'cmd win n'); IT.text(a, 'st', '接続中…'); itTests(a, false);
        IT.note(a, 'n', 'gray', 'ローカルで動き、ブラウザで開きます。リモートのサーバーなら、代わりに URL を渡します。');
      }, wait: 3400 },
      { line: [2], say: 'まず <b>initialize</b> のハンドシェイクを行うので、サーバーが起動するか、何を宣言しているかがすぐ分かります。', run: function (a) {
        IT.paint(a, 'cmd win out n'); IT.text(a, 'st', '接続済み · stock 0.1'); itTests(a, false);
        itOut(a, 'green', '→ initialize\n← serverInfo: stock 0.1\n   capabilities: tools');
        IT.note(a, 'n', 'green', 'ここで失敗すると他も動きません。コマンド、作業フォルダー、stdout への余計な出力を確認します。');
      }, wait: 3400 },
      { line: [3, 4], say: '<b>ツール一覧</b>は、モデルが見るものそのままを表示します。名前、説明、入力スキーマです。', run: function (a) {
        IT.paint(a, 'cmd win left out n'); IT.text(a, 'st', '接続済み · stock 0.1'); itTests(a, false);
        itOut(a, 'green', '→ tools/list\n← check_stock\n   "Units in stock for one\n    product code."');
        IT.note(a, 'n', 'blue', 'モデルの目で読みます。このツールをいつ使い、何を渡せばよいか明らかですか？');
      }, wait: 3400 },
      { line: [9, 10, 16, 17], say: 'インスペクターは入力スキーマから<b>フォーム</b>を作ります。<code>KT-100</code> を入れて実行を押すと、ツールが答えます。', run: function (a) {
        IT.paint(a, 'cmd win left form out n'); IT.text(a, 'st', '接続済み · stock 0.1'); itTests(a, false); itForm(a, 'KT-100');
        itOut(a, 'green', '→ tools/call check_stock\n   {"sku": "KT-100"}\n← content: text\n   "KT-100: 42 units"');
        IT.send(a, 'form', 'out', '実行');
        IT.note(a, 'n', 'green', '<b>生の</b>リクエストとレスポンスが見えます。ホストが送受信する JSON そのものです。');
      }, wait: 3600 },
      { line: [5, 6, 7, 8, 18, 19], say: '次に、モデルが遅かれ早かれ当たる境界のケースを試します。未知のコード、空の項目です。', run: function (a) {
        IT.paint(a, 'cmd win left form out n'); IT.text(a, 'st', '接続済み · stock 0.1'); itTests(a, false); itForm(a, 'X');
        itOut(a, 'amber', '→ tools/call check_stock\n   {"sku": "X"}\n← isError: true\n   "unknown SKU"');
        IT.send(a, 'form', 'out', '実行', 'bad');
        IT.note(a, 'n', 'amber', '良い結果です。クラッシュや黙った空の答えではなく、読めるメッセージ付きのツールエラーです。');
      }, wait: 3600 },
      { line: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21], say: 'クリックで分かるのは<b>今日</b>動くことです。各チェックをテストケースにすれば、変更のたびに動き続けることを確かめられます。', run: function (a) {
        IT.paint(a, 'tests sum n'); itTests(a, false);
        IT.note(a, 'n', 'blue', '1 ケース = 送るメッセージ + 応答へのチェック。ハンドラーを直接呼ぶので速く、モデルも要りません。');
      }, wait: 3600 },
      { line: [22, 23], say: '実行すると <b>' + IT_PASS + ' / ' + IT_CASES.length + '</b> 件が合格。CI に入れて、壊れたツールが利用者に届かないようにします。', run: function (a) {
        IT.paint(a, 'tests sum n'); itTests(a, true);
        IT.note(a, 'n', 'green', '後で stdio 経由でサーバーを起動するテストも足し、トランスポートもテストします。');
      }, wait: 3400 },
      { line: [22, 23], say: '本物のホストと本物のモデルをつなぐ前の短いチェックリスト:', run: function (a) {
        IT.paint(a, 'tests sum chk n'); itTests(a, true);
        IT.note(a, 'n', 'purple', '次はモデルでもテストします。よくある依頼で正しいツールを選ぶか？それは実務レベルの評価のレッスンで扱います。');
      }, wait: 3800 },
      { line: [0], say: '手で調べて学び、コードでテストして動き続けさせる。', run: function (a) {
        IT.paint(a, 'tests sum chk moral'); itTests(a, true);
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'first-mcp-server': {
      facts: [
        ['ディスパッチャー', 'メッセージを読み、method を見て、ハンドラーを実行し、同じ id で結果かエラーを返す'],
        ['tools/list', '各ツールの名前、説明、inputSchema を返す'],
        ['tools/call', 'パラメーター: 名前 + 引数。結果: content のパーツ（テキスト、画像など）'],
        ['isError', 'ツールの実行中の失敗。メッセージはモデルに届き、モデルは調整できる'],
        ['JSON-RPC のエラー', 'リクエストが間違っている: 未知のメソッド (-32601)、不正なパラメーター (-32602) など']
      ],
      pitfalls: [
        'ハンドラーから例外を投げっぱなしにする。クライアントには役立つメッセージではなくクラッシュが見える。',
        '普通のツールの失敗にプロトコルエラーを返す。するとモデルは何が悪かったのか見えない。',
        '通知に返信する。'
      ],
      uses: [
        '社内の REST API を、目的のはっきりした少数のツールとして包む。',
        'チームのスクリプト（在庫確認、デプロイ状況）を、チームが使うすべての AI アプリに公開する。'
      ],
      interview: [
        { q: 'ツール呼び出しが JSON-RPC エラーではなく isError を返すべきなのはいつですか？', a: 'リクエストは正しいが、ツールが実行中に失敗したときです。例えば未知の商品コードや下流のタイムアウト。未知のメソッドや不正なパラメーターのようなプロトコルの問題は JSON-RPC エラーにします。' },
        { q: '手書きのディスパッチャーと比べて、SDK は何をくれますか？', a: 'トランスポート、ライフサイクルと機能のネゴシエーション、型ヒントからのスキーマ生成、検証、正しいエラーの形。だからツールの関数だけを書けばよくなります。' }
      ]
    },
    'input-schemas': {
      facts: [
        ['inputSchema', 'ツールの引数を説明する JSON Schema のオブジェクト'],
        ['required', '必ず存在しなければならない項目'],
        ['type / pattern / minimum / maximum / enum', 'モデルが読めて、サーバーが確認できる制約'],
        ['additionalProperties: false', 'ツールが知らない項目を拒否する'],
        ['description', 'モデルが読む項目ごとの説明。単位と例を含める']
      ],
      pitfalls: [
        'スキーマだけを信じる。モデルは今でも間違った型や範囲外の値を送る。',
        '「入力が不正です」のように、直し方を言わないエラーメッセージ。',
        'enum で足りるところを自由入力の項目にする。'
      ],
      uses: [
        '会議室の enum と日付のパターンを持つ予約ツール。',
        '最大額を持つ返金ツール。大きな返金は別のルートを通す。'
      ],
      interview: [
        { q: 'ツールがすでに inputSchema を公開しているのに、なぜサーバーで再び検証するのですか？', a: 'スキーマはモデルへの案内であって、強制ではありません。サーバーにはどのクライアントからも何でも届くので、動く前に型、範囲、必須項目を確認しなければなりません。' },
        { q: 'AI クライアントにとって良い検証エラーとは？', a: 'isError 付きのツール結果として返され、項目の名前を挙げ、正しい値がどんなものかを伝えるもの。そうすればモデルは正しく再試行できます。' }
      ]
    },
    'transports': {
      facts: [
        ['stdio', 'ホストがサーバーを子プロセスとして起動。stdin/stdout で改行区切りの JSON-RPC'],
        ['stderr', 'stdio サーバーがログを書く場所。stdout はプロトコルのメッセージ専用'],
        ['Streamable HTTP', 'HTTP エンドポイント 1 つ。クライアントがメッセージを POST し、サーバーは JSON か SSE ストリームで応答'],
        ['Mcp-Session-Id', '初期化時にサーバーが割り当てられる、任意のセッションヘッダー'],
        ['認可', 'HTTP サーバーはアクセストークンを確認し、stdio サーバーはローカルの環境を使う']
      ],
      pitfalls: [
        'stdio サーバーでの print() デバッグ。ストリームを壊す。',
        '「社内だけだから」と、認証なしで HTTP サーバーを公開する。',
        'ローカルの HTTP サーバーを localhost ではなく全ネットワークインターフェースにバインドする。'
      ],
      uses: [
        'stdio: 開発者の IDE の中のファイルシステムや git のサーバー。',
        'HTTP: 複数の AI アプリと多くの社員が使う全社の CRM サーバー。'
      ],
      interview: [
        { q: 'stdio と Streamable HTTP をどう選びますか？', a: 'サーバーがユーザーのマシンで 1 つのホストのために動くなら stdio（ローカルファイル、開発ツール）。多くのユーザー向けの共有のリモートサービスなら Streamable HTTP で、その場合はきちんとした認可とセッション管理も必要です。' },
        { q: 'stdio サーバーが stdout にデバッグ出力を決して出してはいけないのはなぜですか？', a: 'stdout はプロトコルのメッセージを運ぶからです。余計な文章はクライアントの解析を壊します。ログは stderr に出します。' }
      ]
    },
    'inspector-testing': {
      facts: [
        ['MCP Inspector', 'クライアントとしてサーバーに接続し、ツール、リソース、プロンプト、生のメッセージを表示する対話的なツール'],
        ['起動', 'サーバーを起動するコマンドで実行する（stdio）か、URL を指定する（HTTP）'],
        ['スキーマからのフォーム', '各ツールの inputSchema から入力フォームを作る'],
        ['ユニットテスト', 'ハンドラーをメッセージで直接呼び、応答を検証する'],
        ['境界のケース', '未知の id、欠けた項目、間違った型、空の結果、遅い下流システム']
      ],
      pitfalls: [
        'うまくいく流れだけを手で試し、自動化しない。',
        '最初からモデル経由でテストし、失敗がモデルのせいかサーバーのせいか分からなくなる。'
      ],
      uses: [
        'リリース前に新しいツールの説明とスキーマを確認する。',
        'ホストにツールが表示されない理由を調べる。ハンドシェイクと一覧はインスペクターで見える。'
      ],
      interview: [
        { q: 'MCP サーバーはどうテストしますか？', a: 'まずインスペクターで手作業し、ハンドシェイク、ツール一覧、生の結果を見ます。次に、ハンドラーに（そしてトランスポート経由で）メッセージを送って結果とエラーを検証する自動テスト。最後に、正しいツールが選ばれるかをモデルのレベルで確認します。' },
        { q: '表示された結果だけでなく、生の JSON を見るのはなぜですか？', a: '生のメッセージは、ホストとモデルが受け取るものを正確に示します。親切な UI が隠しがちな isError フラグ、content の型、エラーコードも含めてです。' }
      ]
    }
  });
})();
