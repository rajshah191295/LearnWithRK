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
  var FS_ROWS = ['initialize', 'tools/list', 'tools/call', 'anything else', 'no id (notification)'];
  if (FS_STOCK['KT-100'] !== 42 || Object.keys(FS_STOCK).length !== 2 || FS_ROWS.length !== 5) throw new Error('first-mcp-server: data drifted');
  var FS = kit('tmcptooling-m-fs-', 'req srv resp reg n cmp moral', 'w1 w2');
  var FS_BASE = 'req srv resp reg n';
  /* one exchange: request html, active row, response html + tone */
  var fsX = function (a, req, row, resp, t) {
    FS.text(a, 'reqt', req); FS.text(a, 'respt', resp); FS.tone(a, 'resp', t);
    FS_ROWS.forEach(function (_, k) { FS.glow(a, 'r' + k, k === row); FS.tone(a, 'r' + k, k === row ? t : 'gray'); });
  };

  S.push({
    level: 'mid', id: 'first-mcp-server', title: 'Writing a Small MCP Server', pillar: 'Server', file: 'server.py',
    tag: 'An MCP server is a <b>dispatcher</b>: it reads JSON-RPC requests, runs the matching method and sends back a <b>result</b> or an <b>error</b>. A failing tool is reported with <code>isError</code>, a bad request with a JSON-RPC error.',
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
      FS.I('req', 20, 30, '<div class="tmcptooling-lbl">request in</div><div class="tmcptooling-msg blue" id="' + FS.id('reqt') + '"></div>', { w: 250, cls: 'hidden' }) +
      FS.I('srv', 300, 16, '<div class="hd">stock server</div>' + FS_ROWS.map(function (r, k) {
        return '<div class="tmcptooling-row gray" id="' + FS.id('r' + k) + '" style="margin-top:5px"><span class="g tmcptooling-mono">' + r + '</span></div>';
      }).join(''), { w: 200, cls: 'card purple hidden' }) +
      FS.I('resp', 530, 30, '<div class="tmcptooling-lbl">response out</div><div class="tmcptooling-msg" id="' + FS.id('respt') + '"></div>', { w: 250, cls: 'hidden' }) +
      FS.I('reg', 300, 262, '<div class="hd">TOOLS</div><div class="tmcptooling-mono">check_stock(sku)</div><div class="tmcptooling-sm"><i>“Units in stock for one product code.”</i></div>', { w: 200, cls: 'card blue hidden' }) +
      noteHtml(FS, 'n', 530, 262, 250) +
      FS.I('cmp', 20, 262, '<div class="tmcptooling-row amber"><span class="g"><b>Tool failed</b> → <code>result</code> with <code>isError: true</code>. The model reads it and can try again.</span></div>' +
        '<div class="tmcptooling-row red" style="margin-top:6px"><span class="g"><b>Bad request</b> → JSON-RPC <code>error</code> (code + message). The call itself was wrong.</span></div>', { w: 250, cls: 'hidden' }) +
      moralHtml(FS, 'A server is a dispatcher: methods in, results or errors out'),
    steps: [
      { line: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], say: 'Start with the tool itself: a plain function. A tiny decorator puts it in the <code>TOOLS</code> registry; its name becomes the tool name and its docstring the description.', run: function (a) {
        FS.paint(a, 'reg srv n'); fsX(a, '', -1, '', 'gray');
        FS.note(a, 'n', 'blue', 'SDKs do the same with a decorator. The description you write here is what the <b>model</b> reads.');
      }, wait: 3600 },
      { line: [15, 18, 19, 20, 21, 22, 23, 24], say: 'The client opens with <code>initialize</code>. The server answers with the protocol version, its <b>capabilities</b> (it has tools) and its name.', run: function (a) {
        FS.paint(a, FS_BASE, 'w1 w2');
        fsX(a, '{"id": 1, "method": "<b>initialize</b>", …}', 0, '{"id": 1, "result": {\n "capabilities": {"tools": {}},\n "serverInfo": {"name": "stock"}}}', 'green');
        FS.send(a, 'req', 'srv', 'initialize'); a.later(700, function () { FS.send(a, 'srv', 'resp', 'result', 'ok'); });
        FS.note(a, 'n', 'green', 'This sketch echoes the client’s version. A real server answers with a version it supports.');
      }, wait: 3600 },
      { line: [25, 26, 27, 28, 29], say: '<code>tools/list</code> returns every registered tool with its name, description and <code>inputSchema</code>. This list is what the host shows to the model.', run: function (a) {
        FS.paint(a, FS_BASE, 'w1 w2');
        fsX(a, '{"id": 2, "method": "<b>tools/list</b>"}', 1, '{"id": 2, "result": {"tools": [\n {"name": "check_stock",\n  "description": "Units in…",\n  "inputSchema": {…}}]}}', 'green');
        FS.send(a, 'req', 'srv', 'tools/list'); a.later(700, function () { FS.send(a, 'srv', 'resp', '1 tool', 'ok'); });
        FS.note(a, 'n', 'blue', 'The next lesson fills in the schema properly.');
      }, wait: 3400 },
      { line: [30, 31, 32, 33, 34, 41, 42, 43, 44], say: '<code>tools/call</code> names the tool and passes <b>arguments</b>. The function runs and the answer goes back as <b>content</b>: a list of typed parts, here one text part.', run: function (a) {
        FS.paint(a, FS_BASE, 'w1 w2');
        fsX(a, '{"id": 3, "method": "<b>tools/call</b>",\n "params": {"name": "check_stock",\n  "arguments": {"sku": "KT-100"}}}', 2, '{"id": 3, "result": {"content": [\n {"type": "text",\n  "text": "KT-100: ' + FS_STOCK['KT-100'] + ' units"}]}}', 'green');
        FS.send(a, 'req', 'srv', 'tools/call'); a.later(700, function () { FS.send(a, 'srv', 'resp', FS_STOCK['KT-100'] + ' units', 'ok'); });
        FS.note(a, 'n', 'green', 'Content parts can be text, images or other types. Text is the most common.');
      }, wait: 3600 },
      { line: [10, 11, 35, 36, 37, 38], say: 'Now the model asks about <b>KT-999</b>, which does not exist. The tool fails, so the server still sends a <b>result</b>, marked <code>isError: true</code>.', run: function (a) {
        FS.paint(a, FS_BASE, 'w1 w2');
        fsX(a, '{"id": 4, "method": "<b>tools/call</b>",\n "params": {"name": "check_stock",\n  "arguments": {"sku": "KT-999"}}}', 2, '{"id": 4, "result": {\n "isError": true, "content": [\n {"type": "text",\n  "text": "unknown SKU KT-999"}]}}', 'amber');
        FS.send(a, 'req', 'srv', 'tools/call'); a.later(700, function () { FS.send(a, 'srv', 'resp', 'isError', 'bad'); });
        FS.note(a, 'n', 'amber', 'The error text reaches the model, so it can correct itself: ask for the right code or tell the user.');
      }, wait: 3800 },
      { line: [39, 40], say: 'A method the server does not know is a different problem: the <b>request</b> is wrong. That gets a JSON-RPC <code>error</code> object instead of a result.', run: function (a) {
        FS.paint(a, FS_BASE, 'w1 w2');
        fsX(a, '{"id": 5, "method": "<b>tools/delete</b>"}', 3, '{"id": 5, "error": {\n "code": -32601,\n "message": "Method not found"}}', 'red');
        FS.send(a, 'req', 'srv', 'tools/delete'); a.later(700, function () { FS.send(a, 'srv', 'resp', '-32601', 'bad'); });
        FS.note(a, 'n', 'red', '<code>-32601</code> is the standard JSON-RPC code for “method not found”.');
      }, wait: 3600 },
      { line: [16, 17], say: 'A message <b>without an id</b> is a notification. The server may act on it, but it never sends a response.', run: function (a) {
        FS.paint(a, FS_BASE, 'w1');
        fsX(a, '{"jsonrpc": "2.0",\n "method": "<b>notifications/initialized</b>"}', 4, '<i>(nothing is sent back)</i>', 'gray');
        FS.send(a, 'req', 'srv', 'notification');
        FS.note(a, 'n', 'gray', 'Answering a notification would confuse the client: there is no id to match.');
      }, wait: 3400 },
      { line: [35, 36, 39, 40], say: 'Two kinds of failure, two shapes. Keep them apart: it decides whether the model can recover on its own.', run: function (a) {
        FS.paint(a, 'req srv resp cmp n', 'w1 w2');
        fsX(a, '{"id": 4, … "sku": "KT-999"}', -1, '{"id": 4, "result": {"isError": true, …}}', 'amber');
        FS.note(a, 'n', 'purple', 'Rule: problems <b>inside</b> the tool → <code>isError</code> result. Problems with the <b>message</b> → JSON-RPC error.');
      }, wait: 3800 },
      { line: [15, 16, 19, 25, 30, 39], say: 'That is a whole MCP server in miniature. An SDK adds transports, schemas and edge cases, but the shape stays the same.', run: function (a) {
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
    'range': 'qty must be 1 to 100', 'pattern': 'sku must look like KT-100'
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
    level: 'mid', id: 'input-schemas', title: 'Input Schemas That Catch Mistakes', pillar: 'Schema', file: 'schema.py',
    tag: 'Every tool declares its arguments as a <b>JSON Schema</b> (<code>inputSchema</code>). The model uses it to build calls; the server must still <b>validate</b> every call and answer with an error the model can fix.',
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
        '<div class="tmcptooling-row gray hidden" id="' + IS.id('s0') + '"><span class="tmcptooling-mono" style="width:44px">sku</span><span class="g">string · pattern <code>KT-000</code> · “Product code, e.g. KT-100”</span></div>' +
        '<div class="tmcptooling-row gray hidden" id="' + IS.id('s1') + '" style="margin-top:6px"><span class="tmcptooling-mono" style="width:44px">qty</span><span class="g">integer · ' + IS_MIN + ' to ' + IS_MAX + ' · “Units wanted”</span></div>' +
        '<div class="tmcptooling-row gray hidden" id="' + IS.id('s2') + '" style="margin-top:6px"><span class="g"><b>required:</b> sku, qty · no other fields</span></div>',
        { w: 320, cls: 'card blue hidden' }) +
      IS_CALLS.map(function (c, k) {
        return IS.I('c' + k, 360, 16 + k * 50, '<span class="g tmcptooling-mono">' + c[1] + '</span><span id="' + IS.id('c' + k + 'v') + '" style="width:150px;text-align:right">…</span>', { w: 420, h: 42, cls: 'tmcptooling-row gray hidden' });
      }).join('') +
      IS.I('n', 20, 196, '<span id="' + IS.id('nt') + '"></span>', { w: 320, cls: 'tmcptooling-note hidden' }) +
      IS.I('p0', 360, 272, '<span class="tmcptooling-cnt green">accepted <b id="' + IS.id('acc') + '">0</b></span> · <span class="tmcptooling-cnt red">rejected <b id="' + IS.id('rej') + '">0</b></span>', { w: 420, cls: 'hidden' }) +
      IS.I('err', 20, 300, '<i>tool result</i>\n{"isError": true, "content": [{"type": "text",\n  "text": "qty must be 1 to 100"}]}', { w: 400, cls: 'tmcptooling-msg amber hidden' }) +
      IS.I('fix', 440, 300, '<i>model retries</i>\n{"sku": "KT-100", "qty": 100}  → accepted', { w: 340, cls: 'tmcptooling-msg green hidden' }) +
      moralHtml(IS, 'The schema guides the model; your validation protects the system'),
    steps: [
      { line: [0, 2, 3], say: 'A tool’s <code>inputSchema</code> is a JSON Schema object. It goes out with <code>tools/list</code>, and the model reads it to decide what arguments to send.', run: function (a) {
        IS.paint(a, 'sch n'); a.hide(IS.f('s0 s1 s2')); isRows(a, 0, 0); isCount(a, 0);
        IS.note(a, 'n', 'blue', 'Think of the schema as the tool’s form: field names, types, limits and a description for each field.');
      }, wait: 3400 },
      { line: [4, 5, 6], say: '<code>sku</code> is a string with a <b>pattern</b>, and a <b>description</b> with an example. Descriptions are read by the model, so write them for it.', run: function (a) {
        IS.paint(a, 'sch n'); a.show(IS.id('s0')); a.hide(IS.f('s1 s2')); isRows(a, 0, 0); isCount(a, 0);
        IS.note(a, 'n', 'blue', 'An example value (“e.g. KT-100”) prevents many wrong guesses.');
      }, wait: 3400 },
      { line: [7, 8, 9, 10, 11], say: '<code>qty</code> is an <b>integer</b> from ' + IS_MIN + ' to ' + IS_MAX + '. Both fields are <b>required</b>, and no other fields are allowed.', run: function (a) {
        IS.paint(a, 'sch n'); a.show(IS.f('s0 s1 s2')); isRows(a, 0, 0); isCount(a, 0);
        IS.note(a, 'n', 'blue', 'Limits belong in the schema: the model sees them before it calls.');
      }, wait: 3400 },
      { line: [23, 28, 29], say: 'Here are five calls the model might send. The server checks each one against the schema <b>before</b> running anything. The first one is fine.', run: function (a) {
        IS.paint(a, 'sch n p0'); a.show(IS.f('s0 s1 s2')); isRows(a, 5, 1); isCount(a, 1);
        IS.note(a, 'n', 'green', '<code>{"sku": "KT-100", "qty": 3}</code> passes every check.');
      }, wait: 3200 },
      { line: [13, 14, 24], say: 'The second call forgot <code>qty</code>. A required field is missing, so it is rejected with a clear message.', run: function (a) {
        IS.paint(a, 'sch n p0'); a.show(IS.f('s0 s1 s2')); isRows(a, 5, 2); isCount(a, 2);
        IS.note(a, 'n', 'red', 'Never fill in a guess for a missing required field. Ask for it.');
      }, wait: 3200 },
      { line: [18, 19, 25], say: 'The third sends <code>"three"</code>: a string, not an integer. Models do this more often than you would hope.', run: function (a) {
        IS.paint(a, 'sch n p0'); a.show(IS.f('s0 s1 s2')); isRows(a, 5, 3); isCount(a, 3);
        IS.note(a, 'n', 'red', 'Type checks are cheap and stop errors deep inside your code.');
      }, wait: 3200 },
      { line: [16, 17, 20, 21, 26, 27], say: '<code>qty: 500</code> is over the maximum, and <code>"kettle"</code> does not match the pattern. Result: <b>1</b> accepted, <b>4</b> rejected, nothing bad reached the warehouse.', run: function (a) {
        IS.paint(a, 'sch n p0'); a.show(IS.f('s0 s1 s2')); isRows(a, 5, 5); isCount(a, 5);
        IS.note(a, 'n', 'amber', 'The schema told the model the rules, yet 4 of 5 calls broke one. Hints are not guarantees.');
      }, wait: 3800 },
      { line: [20, 21], say: 'Send the problem back as a tool result with <code>isError: true</code> and a message that says <b>how to fix it</b>. The model reads it and retries.', run: function (a) {
        IS.paint(a, 'sch n p0 err fix'); a.show(IS.f('s0 s1 s2')); isRows(a, 5, 5); isCount(a, 5);
        IS.note(a, 'n', 'green', '“qty must be 1 to 100” works better than “invalid input”: the model knows what to change.');
      }, wait: 3800 },
      { line: [2, 12], say: 'The schema guides the model; your own check protects the system. You need both.', run: function (a) {
        IS.paint(a, 'sch p0 moral'); a.show(IS.f('s0 s1 s2')); isRows(a, 5, 5); isCount(a, 5);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Transports ======================= */
  var TR_ROWS = [
    ['Where it runs', 'child process of the host', 'a remote service'],
    ['Who uses it', 'one user, one host', 'many users and hosts'],
    ['Credentials', 'environment, local user', 'OAuth access tokens'],
    ['Good for', 'files, dev tools, local apps', 'shared company services']
  ];
  if (TR_ROWS.length !== 4) throw new Error('transports: data drifted');
  var TR = kit('tmcptooling-m-tr-', 'l1 l2 h1 p1 log h2 p2 sse auth tbl n moral', 'w1 w2 w3 w4 w5');
  var TR_STDIO = 'l1 h1 p1', TR_HTTP = 'l2 h2 p2';

  S.push({
    level: 'mid', id: 'transports', title: 'Transports: stdio vs HTTP', pillar: 'Transport', file: 'transport.py',
    tag: 'The JSON-RPC messages are the same; only the <b>pipe</b> differs. <b>stdio</b>: the host starts the server as a local process and talks over stdin/stdout. <b>Streamable HTTP</b>: the server is a web service with one endpoint.',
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
      TR.I('l1', 20, 10, '<span class="region-l">stdio · local</span>', { w: 760, h: 170, cls: 'region hidden' }) +
      TR.I('h1', 40, 50, '<div class="hd">Host</div><div class="tmcptooling-sm">IDE on Aiko’s laptop</div>', { w: 150, h: 84, cls: 'card blue hidden' }) +
      TR.I('p1', 330, 40, '<div class="hd">server process</div><div class="tmcptooling-sm">started by the host · <code>python server.py</code></div><div class="tmcptooling-sm"><i>stdin in · stdout out</i></div>', { w: 190, h: 120, cls: 'card green hidden' }) +
      TR.I('log', 590, 60, '<div class="hd">stderr</div><div class="tmcptooling-sm">logs and debug output</div>', { w: 170, h: 72, cls: 'card gray hidden' }) +
      TR.I('l2', 20, 192, '<span class="region-l">Streamable HTTP · remote</span>', { w: 760, h: 170, cls: 'region hidden' }) +
      TR.I('h2', 40, 232, '<div class="hd">Hosts</div><div class="tmcptooling-sm">chat app, IDE, bots: many users</div>', { w: 150, h: 84, cls: 'card blue hidden' }) +
      TR.I('p2', 330, 222, '<div class="hd">POST /mcp</div><div class="tmcptooling-sm">one HTTP endpoint at PaperKite</div><div class="tmcptooling-sm"><i>answers with JSON or an event stream</i></div>', { w: 190, h: 124, cls: 'card purple hidden' }) +
      TR.I('sse', 540, 218, '<div class="tmcptooling-lbl">reply options</div><div class="row"><span class="chip">JSON response</span><span class="chip">SSE stream</span></div>', { w: 230, cls: 'hidden' }) +
      TR.I('auth', 540, 290, '<div class="row"><span class="chip">Mcp-Session-Id</span><span class="chip">Bearer token</span></div>', { w: 230, cls: 'hidden' }) +
      TR.I('tbl', 20, 20, '<div class="tmcptooling-row tmcptooling-head"><span style="width:150px"></span><span class="g">stdio</span><span class="g">Streamable HTTP</span></div>' +
        TR_ROWS.map(function (r) { return '<div class="tmcptooling-row gray" style="margin-top:6px;min-height:44px"><span style="width:150px"><b>' + r[0] + '</b></span><span class="g">' + r[1] + '</span><span class="g">' + r[2] + '</span></div>'; }).join(''),
        { w: 760, cls: 'hidden' }) +
      noteHtml(TR, 'n', 20, 372, 760) +
      moralHtml(TR, 'Same messages, different pipes: stdio for local tools, HTTP for shared services'),
    steps: [
      { line: [0, 15], say: 'MCP separates <b>what</b> is said (JSON-RPC messages) from <b>how</b> it travels (the transport). There are two standard transports.', run: function (a) {
        TR.paint(a, 'l1 l2');
      }, wait: 3000 },
      { line: [5, 24, 25], say: '<b>stdio</b>: the host starts the server as a <b>child process</b> on the same machine, for example <code>python server.py</code>. When the host closes, the server goes too.', run: function (a) {
        TR.paint(a, TR_STDIO + ' l2 n');
        TR.note(a, 'n', 'green', 'No network port, no login screen: the server runs as the same local user as the host.');
      }, wait: 3600 },
      { line: [6, 7, 12, 13, 14], say: 'Messages travel as <b>one JSON object per line</b>: the host writes requests to the server’s stdin, the server writes responses to stdout.', run: function (a) {
        TR.paint(a, TR_STDIO + ' l2 n', 'w1 w2');
        TR.send(a, 'h1', 'p1', 'request'); a.later(800, function () { TR.send(a, 'p1', 'h1', 'response', 'ok'); });
        TR.note(a, 'n', 'green', 'Newline-delimited JSON: so a message must not contain a raw line break.');
      }, wait: 3400 },
      { line: [8, 9], say: 'Logs must go to <b>stderr</b>. A stray <code>print()</code> to stdout is mixed into the protocol stream and breaks the client.', run: function (a) {
        TR.paint(a, TR_STDIO + ' log l2 n', 'w1 w2 w3');
        TR.send(a, 'p1', 'log', 'debug log');
        TR.note(a, 'n', 'red', 'The most common stdio bug: debug output on stdout. The client fails to parse it and the connection drops.');
      }, wait: 3600 },
      { line: [15, 16, 17, 18], say: '<b>Streamable HTTP</b>: the server is a web service with <b>one endpoint</b>. The client sends every message as an HTTP <b>POST</b> to it.', run: function (a) {
        TR.paint(a, 'l1 l2 ' + TR_STDIO + ' log ' + TR_HTTP + ' n', 'w4 w5');
        TR.send(a, 'h2', 'p2', 'POST');
        TR.note(a, 'n', 'purple', 'One server can now serve many users and many hosts at once.');
      }, wait: 3400 },
      { line: [19, 20, 21], say: 'The server can answer a POST with plain <b>JSON</b>, or open a <b>Server-Sent Events</b> stream to send progress and messages before the final result.', run: function (a) {
        TR.paint(a, 'l1 l2 ' + TR_STDIO + ' log ' + TR_HTTP + ' sse n', 'w4 w5');
        TR.send(a, 'p2', 'h2', 'result', 'ok');
        TR.note(a, 'n', 'purple', 'Streamable HTTP replaced an older HTTP + SSE transport that needed two endpoints.');
      }, wait: 3600 },
      { line: [22, 23], say: 'Over HTTP the server can keep a <b>session</b> (an <code>Mcp-Session-Id</code> header from the initialize reply) and must check <b>who</b> is calling: an access token.', run: function (a) {
        TR.paint(a, 'l1 l2 ' + TR_STDIO + ' log ' + TR_HTTP + ' sse auth n', 'w4 w5');
        TR.note(a, 'n', 'amber', 'A remote server is reachable over the network, so it needs real authorization. The advanced level covers it.');
      }, wait: 3600 },
      { line: [0, 15], say: 'Side by side: choose the transport by <b>where the server runs</b> and <b>who uses it</b>.', run: function (a) {
        TR.paint(a, 'tbl');
      }, wait: 4200 },
      { line: [24, 25], say: 'Your tool code does not change: only the loop that reads and writes messages does.', run: function (a) {
        TR.paint(a, 'tbl moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. Testing with an inspector ======================= */
  var IT_CASES = [['lists the tool', true], ['known SKU', true], ['unknown SKU is a tool error', true], ['missing sku is a tool error', true]];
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
    level: 'mid', id: 'inspector-testing', title: 'Testing With an Inspector', pillar: 'Testing', file: 'test_server.py',
    tag: 'Before a model ever sees your server, poke it by hand with the <b>MCP Inspector</b>: list tools, fill the form the schema creates, read the raw JSON. Then turn what you clicked into <b>automated tests</b>.',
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
      IT.I('left', 36, 92, '<div class="hd">Tools</div><div class="tmcptooling-row blue"><span class="g tmcptooling-mono">check_stock</span></div><div class="tmcptooling-sm" style="margin-top:6px"><i>Units in stock for one product code.</i></div>', { w: 190, cls: 'card gray hidden' }) +
      IT.I('form', 244, 92, '<div class="hd">Run tool</div><div class="field"><i>sku (string)</i><b id="' + IT.id('fv') + '">KT-100</b></div><div class="row"><span class="chip green">Run</span></div>', { w: 230, cls: 'card gray hidden' }) +
      IT.I('out', 492, 92, '<div class="tmcptooling-lbl">raw messages</div><div id="' + IT.id('outt') + '"></div>', { w: 272, h: 200, cls: 'tmcptooling-msg hidden' }) +
      IT.I('tests', 20, 56, '<div class="hd">test_server.py</div>' + IT_CASES.map(function (c, k) {
        return '<div class="tmcptooling-row gray" id="' + IT.id('t' + k) + '" style="margin-top:6px"><span class="g">' + c[0] + '</span><span id="' + IT.id('t' + k + 'v') + '" class="tmcptooling-mono" style="width:60px;text-align:right">…</span></div>';
      }).join(''), { w: 420, cls: 'card blue hidden' }) +
      IT.I('sum', 470, 70, '<div class="tmcptooling-num green" id="' + IT.id('pass') + '">0</div><div class="tmcptooling-sm">of ' + IT_CASES.length + ' tests pass</div>', { w: 150, cls: 'hidden' }) +
      IT.I('chk', 470, 150, '<div class="tmcptooling-lbl">before a real host connects</div><div class="tmcptooling-sm">✓ tools list is clean<br>✓ descriptions are clear<br>✓ errors say how to fix<br>✓ nothing else on stdout</div>', { w: 310, cls: 'tmcptooling-note green hidden' }) +
      noteHtml(IT, 'n', 20, 316, 760) +
      moralHtml(IT, 'Click it in the inspector, then pin it down in a test'),
    steps: [
      { line: [0], say: 'The <b>MCP Inspector</b> is an interactive test tool. Give it the command that starts your server and it launches the server and connects as a client.', run: function (a) {
        IT.paint(a, 'cmd win n'); IT.text(a, 'st', 'connecting…'); itTests(a, false);
        IT.note(a, 'n', 'gray', 'It runs locally and opens in your browser. For a remote server you give it the URL instead.');
      }, wait: 3400 },
      { line: [2], say: 'It runs the <b>initialize</b> handshake first, so you see at once whether the server starts and what it declares.', run: function (a) {
        IT.paint(a, 'cmd win out n'); IT.text(a, 'st', 'connected · stock 0.1'); itTests(a, false);
        itOut(a, 'green', '→ initialize\n← serverInfo: stock 0.1\n   capabilities: tools');
        IT.note(a, 'n', 'green', 'If this fails, nothing else will work. Check the command, the working folder and stray stdout output.');
      }, wait: 3400 },
      { line: [3, 4], say: '<b>List tools</b> shows exactly what a model will see: the names, descriptions and input schemas.', run: function (a) {
        IT.paint(a, 'cmd win left out n'); IT.text(a, 'st', 'connected · stock 0.1'); itTests(a, false);
        itOut(a, 'green', '→ tools/list\n← check_stock\n   "Units in stock for one\n    product code."');
        IT.note(a, 'n', 'blue', 'Read it like a model would: is it obvious when to use this tool and what to pass?');
      }, wait: 3400 },
      { line: [9, 10, 16, 17], say: 'The inspector builds a <b>form</b> from the input schema. Enter <code>KT-100</code>, press Run, and the tool answers.', run: function (a) {
        IT.paint(a, 'cmd win left form out n'); IT.text(a, 'st', 'connected · stock 0.1'); itTests(a, false); itForm(a, 'KT-100');
        itOut(a, 'green', '→ tools/call check_stock\n   {"sku": "KT-100"}\n← content: text\n   "KT-100: 42 units"');
        IT.send(a, 'form', 'out', 'Run');
        IT.note(a, 'n', 'green', 'You see the <b>raw</b> request and response: the exact JSON a host would send and receive.');
      }, wait: 3600 },
      { line: [5, 6, 7, 8, 18, 19], say: 'Now try the edge cases a model will hit sooner or later: an unknown code, an empty field.', run: function (a) {
        IT.paint(a, 'cmd win left form out n'); IT.text(a, 'st', 'connected · stock 0.1'); itTests(a, false); itForm(a, 'X');
        itOut(a, 'amber', '→ tools/call check_stock\n   {"sku": "X"}\n← isError: true\n   "unknown SKU"');
        IT.send(a, 'form', 'out', 'Run', 'bad');
        IT.note(a, 'n', 'amber', 'Good: a tool error with a readable message, not a crash or a silent empty answer.');
      }, wait: 3600 },
      { line: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21], say: 'Clicking proves it works <b>today</b>. Turn each check into a test case so it keeps working after every change.', run: function (a) {
        IT.paint(a, 'tests sum n'); itTests(a, false);
        IT.note(a, 'n', 'blue', 'Each case = a message to send + a check on the reply. Call the handler directly: fast and no model needed.');
      }, wait: 3600 },
      { line: [22, 23], say: 'Run them: <b>' + IT_PASS + ' of ' + IT_CASES.length + '</b> pass. Put them in CI so a broken tool never reaches users.', run: function (a) {
        IT.paint(a, 'tests sum n'); itTests(a, true);
        IT.note(a, 'n', 'green', 'Later, add tests that start the server over stdio, so the transport is tested too.');
      }, wait: 3400 },
      { line: [22, 23], say: 'A short checklist before you connect a real host and a real model:', run: function (a) {
        IT.paint(a, 'tests sum chk n'); itTests(a, true);
        IT.note(a, 'n', 'purple', 'Then test with a model too: does it pick the right tool for typical requests? That is the evals lesson in Real world.');
      }, wait: 3800 },
      { line: [0], say: 'Inspect by hand to learn, test in code to keep it working.', run: function (a) {
        IT.paint(a, 'tests sum chk moral'); itTests(a, true);
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'first-mcp-server': {
      facts: [
        ['Dispatcher', 'Read a message, look at method, run the handler, send result or error with the same id'],
        ['tools/list', 'Returns name, description and inputSchema for each tool'],
        ['tools/call', 'Params: name + arguments; result: content parts (text, image, …)'],
        ['isError', 'Tool failed while running; the message goes to the model so it can adjust'],
        ['JSON-RPC error', 'The request was wrong: unknown method (-32601), invalid params (-32602), …']
      ],
      pitfalls: [
        'Raising an exception out of the handler: the client sees a crash instead of a useful message.',
        'Returning a protocol error for a normal tool failure; the model then cannot see what went wrong.',
        'Replying to notifications.'
      ],
      uses: [
        'Wrapping an internal REST API as a handful of focused tools.',
        'Exposing a team script (stock check, deploy status) to every AI app the team uses.'
      ],
      interview: [
        { q: 'When should a tool call return isError instead of a JSON-RPC error?', a: 'When the request was valid but the tool failed while running, e.g. an unknown product code or a timeout downstream. Protocol problems like an unknown method or malformed params get a JSON-RPC error.' },
        { q: 'What does an SDK give you over a hand-written dispatcher?', a: 'Transports, the lifecycle and capability negotiation, schema generation from type hints, validation, and correct error shapes, so you only write the tool functions.' }
      ]
    },
    'input-schemas': {
      facts: [
        ['inputSchema', 'A JSON Schema object describing the tool’s arguments'],
        ['required', 'Fields that must be present'],
        ['type / pattern / minimum / maximum / enum', 'Constraints the model can read and the server can check'],
        ['additionalProperties: false', 'Reject fields the tool does not know'],
        ['description', 'Per-field text the model reads; include units and an example']
      ],
      pitfalls: [
        'Trusting the schema alone; models still send wrong types and out-of-range values.',
        'Error messages like “invalid input” that do not say how to fix the call.',
        'Free-text fields where an enum would do.'
      ],
      uses: [
        'A booking tool with an enum of meeting rooms and a date pattern.',
        'A refund tool with a maximum amount so large refunds need another path.'
      ],
      interview: [
        { q: 'If the tool already publishes an inputSchema, why validate again on the server?', a: 'The schema is guidance for the model, not enforcement. The server receives whatever arrives, from any client, so it must check types, ranges and required fields before acting.' },
        { q: 'What makes a good validation error for an AI client?', a: 'It is returned as a tool result with isError, names the field, and says what a valid value looks like, so the model can retry correctly.' }
      ]
    },
    'transports': {
      facts: [
        ['stdio', 'Host launches the server as a child process; newline-delimited JSON-RPC on stdin/stdout'],
        ['stderr', 'Where a stdio server writes logs; stdout is only for protocol messages'],
        ['Streamable HTTP', 'One HTTP endpoint; client POSTs messages; server replies with JSON or an SSE stream'],
        ['Mcp-Session-Id', 'Optional session header the server can assign at initialization'],
        ['Authorization', 'HTTP servers check access tokens; stdio servers use the local environment']
      ],
      pitfalls: [
        'print() debugging in a stdio server, which corrupts the stream.',
        'Exposing an HTTP server without authentication because it “is only internal”.',
        'Binding a local HTTP server to all network interfaces instead of localhost.'
      ],
      uses: [
        'stdio: a file-system or git server inside a developer’s IDE.',
        'HTTP: a company-wide CRM server used by several AI apps and many staff.'
      ],
      interview: [
        { q: 'How would you choose between stdio and Streamable HTTP?', a: 'stdio when the server runs on the user’s machine for one host (local files, dev tools). Streamable HTTP when it is a shared, remote service for many users, which also means proper authorization and session handling.' },
        { q: 'Why must a stdio server never print debug output to stdout?', a: 'stdout carries the protocol messages. Extra text breaks the client’s parsing; logs belong on stderr.' }
      ]
    },
    'inspector-testing': {
      facts: [
        ['MCP Inspector', 'An interactive tool that connects to a server as a client and shows tools, resources, prompts and raw messages'],
        ['Launch', 'Run it with the command that starts your server (stdio) or point it at a URL (HTTP)'],
        ['Form from schema', 'It builds an input form from each tool’s inputSchema'],
        ['Unit tests', 'Call the handler directly with messages and assert on the replies'],
        ['Edge cases', 'Unknown ids, missing fields, wrong types, empty results, slow downstream systems']
      ],
      pitfalls: [
        'Only testing the happy path by hand and never automating it.',
        'Testing through a model first, so you cannot tell whether a failure is the model or the server.'
      ],
      uses: [
        'Checking a new tool’s description and schema before a release.',
        'Debugging why a host shows no tools: the handshake and list are visible in the inspector.'
      ],
      interview: [
        { q: 'How do you test an MCP server?', a: 'By hand with the inspector to see the handshake, tool list and raw results; then automated tests that send messages to the handler (and over the transport) and assert on results and errors; then model-level checks that the right tools get picked.' },
        { q: 'Why look at the raw JSON and not only the rendered result?', a: 'The raw messages show exactly what a host and model receive, including isError flags, content types and error codes that a friendly UI might hide.' }
      ]
    }
  });
})();
