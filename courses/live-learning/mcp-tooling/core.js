/* MCP & Agent Tooling track: Foundations lessons (level 'core').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (K.paint shows exactly the listed items and draws exactly the listed
 * wires), so jumping lands on the same picture as playback. Every class and id starts with tmcptooling-
 * (CSS: core.css holds the shared pieces used by all four levels).
 * People, companies and figures are fictional examples. Code runs with the Python standard library only;
 * real MCP servers and clients usually use an official MCP SDK, which handles the protocol details. */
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

  /* ======================= 1. Why agents need tools ======================= */
  var WT_ORDER = 4471, WT_ETA = 2;
  var WT_APPS = ['Chat assistant', 'Code editor', 'CRM bot', 'HR bot'];
  var WT_SYS = ['Orders DB', 'Wiki', 'Tickets', 'Calendar', 'File share'];
  var WT_PAIRS = WT_APPS.length * WT_SYS.length, WT_HUB = WT_APPS.length + WT_SYS.length;
  if (WT_PAIRS !== 20 || WT_HUB !== 9) throw new Error('why-tools: data drifted');
  var WA_Y = function (i) { return 40 + i * 70; }, WS_Y = function (j) { return 20 + j * 62; };
  var wtD = [], wtH = [];
  WT_APPS.forEach(function (_, i) { WT_SYS.forEach(function (_, j) { wtD.push([i, j]); }); });
  var WT = kit('tmcptooling-c-wt-',
    'user model app tools db call res ans cnt loop n gl hub moral ' + seq('a', 4).join(' ') + ' ' + seq('s', 5).join(' '),
    seq('d', WT_PAIRS).join(' ') + ' ' + seq('h', WT_HUB).join(' '));
  var wtCnt = function (a, m, t) { WT.text(a, 'cm', String(m)); WT.text(a, 'ct', String(t)); };
  var WT_ALLD = seq('d', WT_PAIRS).join(' '), WT_ALLH = seq('h', WT_HUB).join(' ');
  var WT_LOOP = 'user model app tools db cnt n';

  S.push({
    level: 'core', id: 'why-tools', title: 'Why Agents Need Tools', pillar: 'Basics', file: 'agent_loop.py',
    tag: 'A model on its own can only answer from what it learned. <b>Tools</b> let it look things up and act, and a shared protocol (<b>MCP</b>) lets every app reuse the same tools.',
    code: [
      '# Sakura Systems support bot · stand-in llm()',
      'ORDERS = {4471: {"status": "shipped",',
      '                 "eta_days": 2}}',
      'def get_order(order_id):',
      '    return ORDERS[order_id]',
      'TOOLS = {"get_order": get_order}',
      'def llm(history):          # stand-in for a model',
      '    if history[-1]["role"] == "user":',
      '        return {"tool": "get_order",',
      '                "args": {"order_id": 4471}}',
      '    return {"text": "Shipped: arrives in 2 days."}',
      'history = [{"role": "user",',
      '            "content": "Where is order 4471?"}]',
      'model_calls = tool_calls = 0',
      'while True:',
      '    out = llm(history); model_calls += 1',
      '    if "text" in out:',
      '        print(out["text"]); break',
      '    result = TOOLS[out["tool"]](**out["args"])',
      '    history.append({"role": "tool", "content": result})',
      '    tool_calls += 1',
      'print(model_calls, tool_calls)   # 2 1',
      'APPS, SYSTEMS = 4, 5',
      'print(APPS * SYSTEMS)   # 20 custom integrations',
      'print(APPS + SYSTEMS)   # 9 with one shared protocol'
    ].join('\n'),
    html: svg(
      wtD.map(function (p, k) { return WT.W('d' + k, 'M 210 ' + (WA_Y(p[0]) + 22) + ' L 590 ' + (WS_Y(p[1]) + 20), { cls: 'tmcptooling-thin', marker: 'none' }); }).join('') +
      WT_APPS.map(function (_, i) { return WT.W('h' + i, 'M 210 ' + (WA_Y(i) + 22) + ' L 330 167', { marker: 'none' }); }).join('') +
      WT_SYS.map(function (_, j) { return WT.W('h' + (WT_APPS.length + j), 'M 470 167 L 590 ' + (WS_Y(j) + 20), { marker: 'none' }); }).join('')) +
      WT.I('user', 20, 16, '<small>Mika · customer</small>“Where is order ' + WT_ORDER + '?”', { w: 330, cls: 'tmcptooling-bub blue hidden' }) +
      WT.I('cnt', 560, 22, 'model calls <b id="' + WT.id('cm') + '">0</b> · tool calls <b id="' + WT.id('ct') + '">0</b>', { w: 220, cls: 'tmcptooling-cnt purple hidden' }) +
      WT.I('model', 20, 96, '<div class="hd">Model</div><div class="tmcptooling-sm">Knows a lot, but only up to its training data.</div>', { w: 220, h: 104, cls: 'card purple hidden' }) +
      WT.I('app', 290, 96, '<div class="hd">Your app</div><div class="tmcptooling-sm">Sends the question and the tool list to the model, and runs the tools it asks for.</div>', { w: 220, h: 104, cls: 'card blue hidden' }) +
      WT.I('db', 560, 96, '<div class="hd">Orders system</div><div class="field"><i>order</i><b>' + WT_ORDER + '</b></div><div class="field"><i>status</i><b>shipped</b></div>', { w: 220, h: 104, cls: 'card green hidden' }) +
      WT.I('tools', 290, 214, '<div class="hd">Tools offered</div><div class="tmcptooling-mono">get_order(order_id)</div><div class="tmcptooling-sm"><i>Look up one order by its number.</i></div>', { w: 220, cls: 'card gray hidden' }) +
      WT.I('call', 20, 214, '<i>tool call</i>\n{"tool": "<b>get_order</b>",\n "args": {"order_id": ' + WT_ORDER + '}}', { w: 240, cls: 'tmcptooling-msg blue hidden' }) +
      WT.I('res', 560, 214, '<i>result</i>\n{"status": "shipped",\n "eta_days": ' + WT_ETA + '}', { w: 220, cls: 'tmcptooling-msg green hidden' }) +
      WT.I('loop', 20, 214, '<div class="row"><span class="chip">think</span><span class="chip">→ call a tool</span><span class="chip">→ read the result</span><span class="chip">→ repeat</span></div>', { w: 250, cls: 'hidden' }) +
      WT.I('ans', 20, 300, '<span id="' + WT.id('anst') + '"></span>', { w: 470, cls: 'tmcptooling-bub hidden' }) +
      noteHtml(WT, 'n', 520, 300, 260) +
      WT_APPS.map(function (n, i) { return WT.I('a' + i, 40, WA_Y(i), n, { w: 170, h: 44, cls: 'card blue tmcptooling-c-sys hidden' }); }).join('') +
      WT_SYS.map(function (n, j) { return WT.I('s' + j, 590, WS_Y(j), n, { w: 170, h: 40, cls: 'card green tmcptooling-c-sys hidden' }); }).join('') +
      WT.I('hub', 330, 135, '<div class="hd center">MCP</div><div class="tmcptooling-sm">one shared protocol</div>', { w: 140, h: 64, cls: 'card purple tmcptooling-c-hub hidden' }) +
      WT.I('gl', 40, 336, '<span id="' + WT.id('glt') + '"></span>', { w: 720, cls: 'tmcptooling-note hidden' }) +
      moralHtml(WT, 'Tools turn a guessing model into a working one; MCP makes the tools reusable'),
    steps: [
      { line: [11, 12], say: 'Mika asks the support bot where her order is. The <b>model</b> behind the bot has read a lot, but it has never seen Sakura Systems’ orders.', run: function (a) {
        WT.paint(a, 'user model cnt'); wtCnt(a, 0, 0);
      }, wait: 3200 },
      { line: [6, 10], say: 'Without tools the model can only produce likely-sounding text. It <b>guesses</b>, and a confident guess about a real order is worse than no answer.', run: function (a) {
        WT.paint(a, 'user model cnt ans n'); wtCnt(a, 0, 0);
        WT.tone(a, 'ans', 'red'); WT.text(a, 'anst', 'Bot: “It has probably arrived by now.” <b>A guess</b>, not a fact.');
        WT.note(a, 'n', 'red', 'A model alone cannot look anything up. It fills the gap with what sounds right.');
      }, wait: 3400 },
      { line: [1, 2, 3, 4, 5], say: 'So the app offers the model a <b>tool</b>: a name, a description and its inputs. The code behind it runs in the app, not in the model.', run: function (a) {
        WT.paint(a, WT_LOOP); wtCnt(a, 0, 0);
        WT.note(a, 'n', 'blue', 'A <b>tool</b> = name + description + input parameters + code that <b>your app</b> runs. The model never touches the orders system itself.');
      }, wait: 3600 },
      { line: [7, 8, 9, 15], say: 'Now the model answers with a <b>tool call</b> instead of text: which tool, and with which arguments.', run: function (a) {
        WT.paint(a, WT_LOOP + ' call'); wtCnt(a, 1, 0);
        WT.send(a, 'model', 'app', 'get_order');
        WT.note(a, 'n', 'blue', 'The model only <b>asks</b>. It returns structured data the app can check before doing anything.');
      }, wait: 3200 },
      { line: [18], say: 'The app runs <code>get_order(' + WT_ORDER + ')</code> against the real orders system and gets real data back.', run: function (a) {
        WT.paint(a, WT_LOOP + ' call res'); wtCnt(a, 1, 1);
        WT.send(a, 'app', 'db', 'order_id ' + WT_ORDER);
        a.later(800, function () { WT.send(a, 'db', 'app', 'shipped', 'ok'); });
        WT.note(a, 'n', 'green', 'The tool returns facts: status <b>shipped</b>, arriving in <b>' + WT_ETA + ' days</b>.');
      }, wait: 3200 },
      { line: [19, 15, 16, 17, 10], say: 'The result goes back into the conversation and the model is called <b>again</b>. This time it answers from facts.', run: function (a) {
        WT.paint(a, WT_LOOP + ' call res ans'); wtCnt(a, 2, 1);
        WT.send(a, 'app', 'model', 'result', 'ok');
        WT.tone(a, 'ans', 'green'); WT.text(a, 'anst', 'Bot: “Shipped: it arrives in ' + WT_ETA + ' days.” Based on the tool result.');
        WT.note(a, 'n', 'green', '<b>2</b> model calls and <b>1</b> tool call answered one question.');
      }, wait: 3400 },
      { line: [14, 15, 16, 17, 18, 19, 20], say: 'This is the <b>agent loop</b>: think, call a tool, read the result, repeat until there is an answer. The app decides whether each call really runs.', run: function (a) {
        WT.paint(a, WT_LOOP + ' loop ans'); wtCnt(a, 2, 1);
        WT.tone(a, 'ans', 'green'); WT.text(a, 'anst', 'Bot: “Shipped: it arrives in ' + WT_ETA + ' days.” Based on the tool result.');
        WT.note(a, 'n', 'amber', 'Because the app runs every call, the app is where checks, limits and approvals live.');
      }, wait: 3600 },
      { line: [22, 23], say: 'Now scale it up. Four AI apps each want five company systems. Without a standard, every pair needs its own glue code.', run: function (a) {
        WT.paint(a, 'gl ' + seq('a', 4).join(' ') + ' ' + seq('s', 5).join(' '), WT_ALLD);
        WT.text(a, 'glt', WT_APPS.length + ' apps × ' + WT_SYS.length + ' systems = <b>' + WT_PAIRS + '</b> custom integrations, each built and fixed separately.');
      }, wait: 3600 },
      { line: [24], say: 'With one shared protocol, each app speaks <b>MCP</b> once and each system gets one MCP server. That is the problem MCP solves.', run: function (a) {
        WT.paint(a, 'gl hub moral ' + seq('a', 4).join(' ') + ' ' + seq('s', 5).join(' '), WT_ALLH);
        WT.text(a, 'glt', WT_APPS.length + ' + ' + WT_SYS.length + ' = <b>' + WT_HUB + '</b> pieces: every app can use every system through the same protocol.');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Hosts, clients and servers ======================= */
  var AR_S = [['orders', ['get_order', 'list_returns']], ['wiki', ['search_wiki', 'read_page', 'list_spaces']]];
  var AR_N = AR_S.reduce(function (t, s) { return t + s[1].length; }, 0);
  if (AR_N !== 5 || AR_S[1][1][0] !== 'search_wiki') throw new Error('mcp-architecture: data drifted');
  var AR = kit('tmcptooling-c-ar-', 'host model cat c1 c2 s1 s2 msg n moral', 'w1 w2');
  var AR_BASE = 'host model cat s1 s2 c1 c2';
  var arMsg = function (a, t, html) { AR.tone(a, 'msg', t); AR.text(a, 'msg', html); };
  var arCat = function (a, full) {
    AR.text(a, 'catt', full ? AR_S.map(function (s) { return s[1].join('<br>'); }).join('<br>') : '<i>empty until the servers are asked</i>');
  };
  var arReset = function (a) { AR.glow(a, 'c1 c2 s1 s2', false); };

  S.push({
    level: 'core', id: 'mcp-architecture', title: 'Hosts, Clients and Servers', pillar: 'Architecture', file: 'handshake.py',
    tag: 'In MCP the <b>host</b> is the AI app, it runs one <b>client</b> per connection, and each <b>server</b> offers capabilities from one system. Every connection starts with an <code>initialize</code> handshake.',
    code: [
      'VERSION = "YYYY-MM-DD"     # MCP versions are dates',
      'init = {"jsonrpc": "2.0", "id": 1,',
      '        "method": "initialize",',
      '        "params": {"protocolVersion": VERSION,',
      '                   "capabilities": {},',
      '                   "clientInfo": {"name": "sakura-desk",',
      '                                  "version": "1.0"}}}',
      'reply = {"jsonrpc": "2.0", "id": 1,',
      '         "result": {"protocolVersion": VERSION,',
      '                    "capabilities": {"tools": {}},',
      '                    "serverInfo": {"name": "orders",',
      '                                   "version": "0.3"}}}',
      'ready = {"jsonrpc": "2.0",',
      '         "method": "notifications/initialized"}',
      'assert reply["id"] == init["id"]   # matched by id',
      'assert "id" not in ready           # no reply expected',
      'SERVERS = {"orders": ["get_order", "list_returns"],',
      '           "wiki": ["search_wiki", "read_page",',
      '                    "list_spaces"]}',
      'catalog = {t: s for s, ts in SERVERS.items()',
      '           for t in ts}',
      'print(len(catalog))            # 5 tools for the model',
      'print(catalog["search_wiki"])  # route to: wiki'
    ].join('\n'),
    html: svg(AR.W('w1', 'M 404 95 L 560 95', { marker: 'none' }) + AR.W('w2', 'M 404 215 L 560 215', { marker: 'none' })) +
      AR.I('host', 20, 10, '<span class="region-l">Host · Sakura Desk (AI app)</span>', { w: 400, h: 294, cls: 'region hidden' }) +
      AR.I('model', 36, 38, '<div class="hd">Model</div><div class="tmcptooling-sm">Chats with the user and picks tools from one list.</div>', { w: 176, h: 96, cls: 'card purple hidden' }) +
      AR.I('cat', 36, 146, '<div class="hd">Tool list</div><div class="tmcptooling-sm tmcptooling-mono" id="' + AR.id('catt') + '"></div>', { w: 176, h: 148, cls: 'card gray hidden' }) +
      AR.I('c1', 236, 50, '<div class="hd">Client 1</div><div class="tmcptooling-sm">One connection, only to <b>orders</b></div>', { w: 168, h: 90, cls: 'card blue hidden' }) +
      AR.I('c2', 236, 170, '<div class="hd">Client 2</div><div class="tmcptooling-sm">One connection, only to <b>wiki</b></div>', { w: 168, h: 90, cls: 'card blue hidden' }) +
      AR.I('s1', 560, 40, '<div class="hd">Server · orders</div><div class="tmcptooling-sm"><i>local process</i></div><div class="tmcptooling-mono">get_order · list_returns</div>', { w: 220, h: 110, cls: 'card green hidden' }) +
      AR.I('s2', 560, 160, '<div class="hd">Server · wiki</div><div class="tmcptooling-sm"><i>remote service</i></div><div class="tmcptooling-mono">search_wiki · read_page · list_spaces</div>', { w: 220, h: 110, cls: 'card green hidden' }) +
      AR.I('msg', 20, 314, '', { w: 470, cls: 'tmcptooling-msg hidden' }) +
      noteHtml(AR, 'n', 510, 314, 270) +
      moralHtml(AR, 'The host owns the model and the user; clients connect; servers offer capabilities'),
    steps: [
      { line: [5, 6], say: 'The <b>host</b> is the AI app people actually use: a chat app, an IDE, a desk assistant. It holds the model and the conversation.', run: function (a) {
        AR.paint(a, 'host model cat n'); arCat(a, false); arReset(a);
        AR.note(a, 'n', 'gray', 'The host decides which servers to connect, what the model sees, and what needs the user’s approval.');
      }, wait: 3400 },
      { line: [16, 17, 18], say: 'An MCP <b>server</b> is a small program that offers capabilities from one system: here the orders database and the team wiki.', run: function (a) {
        AR.paint(a, 'host model cat s1 s2 n'); arCat(a, false); arReset(a);
        AR.note(a, 'n', 'green', 'A server can run on the same machine as the host or as a remote service. It knows nothing about the model.');
      }, wait: 3400 },
      { line: [0], say: 'For each server the host creates one <b>client</b>. A client holds exactly one connection to one server, so servers stay isolated from each other.', run: function (a) {
        AR.paint(a, AR_BASE + ' n', 'w1 w2'); arCat(a, false); arReset(a);
        AR.note(a, 'n', 'blue', 'Host 1 → many clients; client 1 ↔ 1 server. The wiki server cannot see the orders server’s data.');
      }, wait: 3600 },
      { line: [1, 2, 3, 4, 5, 6], say: 'Every connection starts with a handshake. The client sends <code>initialize</code>: its protocol version, its capabilities and who it is.', run: function (a) {
        AR.paint(a, AR_BASE + ' msg n', 'w1 w2'); arCat(a, false); arReset(a); AR.glow(a, 'c1 s1', true);
        AR.send(a, 'c1', 's1', 'initialize');
        arMsg(a, 'blue', '{"jsonrpc": "2.0", "id": 1, "method": "<b>initialize</b>",\n "params": {"protocolVersion": "…", "capabilities": {},\n            "clientInfo": {"name": "sakura-desk", …}}}');
        AR.note(a, 'n', 'blue', 'Messages are <b>JSON-RPC 2.0</b>. A request has an <code>id</code> and a <code>method</code>.');
      }, wait: 3600 },
      { line: [7, 8, 9, 10, 11], say: 'The server answers with the version it will use, the features it offers (here: <b>tools</b>) and its own name.', run: function (a) {
        AR.paint(a, AR_BASE + ' msg n', 'w1 w2'); arCat(a, false); arReset(a); AR.glow(a, 'c1 s1', true);
        AR.send(a, 's1', 'c1', 'result', 'ok');
        arMsg(a, 'green', '{"jsonrpc": "2.0", "id": 1, "<b>result</b>": {\n  "protocolVersion": "…", "capabilities": {"tools": {}},\n  "serverInfo": {"name": "orders", …}}}');
        AR.note(a, 'n', 'green', 'The response repeats <code>"id": 1</code>, so the client knows which request it answers.');
      }, wait: 3600 },
      { line: [12, 13, 15], say: 'Last, the client sends a <b>notification</b> that it is ready. Notifications have no <code>id</code>, so nothing comes back.', run: function (a) {
        AR.paint(a, AR_BASE + ' msg n', 'w1 w2'); arCat(a, false); arReset(a); AR.glow(a, 'c1 s1', true);
        AR.send(a, 'c1', 's1', 'initialized');
        arMsg(a, 'amber', '{"jsonrpc": "2.0",\n "method": "<b>notifications/initialized</b>"}\n<i>no id → no response</i>');
        AR.note(a, 'n', 'amber', 'Version and capabilities are now agreed. Client 2 runs the same handshake with the wiki server.');
      }, wait: 3400 },
      { line: [16, 17, 18, 19, 20, 21], say: 'Each client asks its server <code>tools/list</code>. The host merges the answers into one list for the model: 2 + 3 = <b>' + AR_N + ' tools</b>.', run: function (a) {
        AR.paint(a, AR_BASE + ' msg n', 'w1 w2'); arCat(a, true); arReset(a);
        AR.send(a, 's1', 'c1', '2 tools', 'ok'); AR.send(a, 's2', 'c2', '3 tools', 'ok');
        arMsg(a, 'green', '{"jsonrpc": "2.0", "id": 2, "result": {"tools": [\n  {"name": "search_wiki", "description": "…",\n   "inputSchema": {…}}, …]}}');
        AR.note(a, 'n', 'green', 'The host remembers which server each tool came from.');
      }, wait: 3600 },
      { line: [22], say: 'When the model picks <code>search_wiki</code>, the host routes the call through client 2 to the <b>wiki</b> server.', run: function (a) {
        AR.paint(a, AR_BASE + ' msg n', 'w1 w2'); arCat(a, true); arReset(a); AR.glow(a, 'c2 s2', true);
        AR.send(a, 'model', 'c2', 'search_wiki');
        a.later(800, function () { AR.send(a, 'c2', 's2', 'tools/call'); });
        arMsg(a, 'blue', '{"jsonrpc": "2.0", "id": 7, "method": "<b>tools/call</b>",\n "params": {"name": "search_wiki",\n            "arguments": {"query": "returns policy"}}}');
        AR.note(a, 'n', 'blue', 'The model never connects to a server. It asks, the host routes.');
      }, wait: 3600 },
      { line: [21, 22], say: 'Three roles, one protocol: the host is in charge, clients carry messages, servers do the work in their own system.', run: function (a) {
        AR.paint(a, AR_BASE + ' moral', 'w1 w2'); arCat(a, true); arReset(a);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Tools, resources and prompts ======================= */
  var TP_COL = [
    ['Tools', 'Actions and lookups the model can call', 'create_ticket(title)', 'tools/call', 'model decides', 'blue'],
    ['Resources', 'Data the app can read and attach, by URI', 'policy://returns', 'resources/read', 'app decides', 'green'],
    ['Prompts', 'Ready-made message templates', 'summarize-incident(id)', 'prompts/get', 'user picks', 'purple']
  ];
  var TP_ITEMS = [['Send an invoice', 0], ['Last month’s sales report', 1], ['Weekly stand-up template', 2],
    ['Search flights', 0], ['Database schema', 1], ['Code review checklist', 2]];
  var TP_X = [20, 280, 540];
  var TP_COUNT = [0, 0, 0];
  TP_ITEMS.forEach(function (it) { TP_COUNT[it[1]]++; });
  if (TP_COUNT.join() !== '2,2,2' || TP_ITEMS.length !== 6) throw new Error('tools-resources-prompts: data drifted');
  var TP = kit('tmcptooling-c-tp-', 'k0 k1 k2 r moral ' + seq('i', 6).join(' '));
  var tpRank = TP_ITEMS.map(function (it, k) { return TP_ITEMS.slice(0, k).filter(function (o) { return o[1] === it[1]; }).length; });
  var tpPool = function (a) { TP_ITEMS.forEach(function (it, k) { TP.move(a, 'i' + k, 20 + k * 130, 336); a.css(TP.id('i' + k), 'width', '122px'); TP.tone(a, 'i' + k, 'gray'); }); };
  var tpSort = function (a) { TP_ITEMS.forEach(function (it, k) { TP.move(a, 'i' + k, TP_X[it[1]] + 10, 200 + tpRank[k] * 50); a.css(TP.id('i' + k), 'width', '220px'); TP.tone(a, 'i' + k, TP_COL[it[1]][5]); }); };
  /* which parts of each column are visible: 'd' desc+example, 'm' method, 'c' control pill */
  var tpParts = function (a, cols, parts) {
    [0, 1, 2].forEach(function (c) {
      var on = cols.indexOf(c) >= 0;
      ['d', 'm', 'c'].forEach(function (p) {
        var id = TP.id('k' + c + p);
        if (on && parts.indexOf(p) >= 0) a.show(id); else a.hide(id);
      });
      TP.glow(a, 'k' + c, false);
    });
  };

  S.push({
    level: 'core', id: 'tools-resources-prompts', title: 'Tools, Resources and Prompts', pillar: 'Primitives', file: 'primitives.py',
    tag: 'An MCP server offers three kinds of things: <b>tools</b> the model calls, <b>resources</b> the app reads, and <b>prompts</b> the user picks. The difference is <b>who is in control</b>.',
    code: [
      '# Hoshi Logistics help-desk server (simplified:',
      '# real results wrap these in content/contents/messages)',
      'TOOLS = {"create_ticket": "Open a support ticket."}',
      'RESOURCES = {"policy://returns":',
      '             "Returns are accepted within 30 days."}',
      'PROMPTS = {"summarize-incident":',
      '           "Summarize incident {id} for the team."}',
      'CONTROL = {"tools": "model", "resources": "app",',
      '           "prompts": "user"}',
      'def handle(method, p):',
      '    if method == "tools/call":',
      '        return f"opened: {p[\'arguments\'][\'title\']}"',
      '    if method == "resources/read":',
      '        return RESOURCES[p["uri"]]',
      '    if method == "prompts/get":',
      '        t = PROMPTS[p["name"]].format(**p["arguments"])',
      '        return [{"role": "user", "content": t}]',
      'print(handle("tools/call", {"name": "create_ticket",',
      '      "arguments": {"title": "Late box"}}))',
      'print(handle("resources/read", {"uri": "policy://returns"}))',
      'print(handle("prompts/get", {"name": "summarize-incident",',
      '      "arguments": {"id": "INC-7"}}))',
      'SORT = [("Send an invoice", "tools"),',
      '        ("Sales report", "resources"),',
      '        ("Stand-up template", "prompts")]',
      'for item, kind in SORT:',
      '    print(item, "->", kind, "/", CONTROL[kind])'
    ].join('\n'),
    html: TP_COL.map(function (c, k) {
      return TP.I('k' + k, TP_X[k], 14, '<div class="hd">' + c[0] + '</div>' +
        '<div id="' + TP.id('k' + k + 'd') + '" class="hidden"><div class="tmcptooling-sm">' + c[1] + '</div><div class="tmcptooling-mono">' + c[2] + '</div></div>' +
        '<div id="' + TP.id('k' + k + 'm') + '" class="hidden"><span class="chip">' + c[3] + '</span></div>' +
        '<div id="' + TP.id('k' + k + 'c') + '" class="hidden"><span class="tmcptooling-c-pill">' + c[4] + '</span></div>',
        { w: 240, h: 306, cls: 'card tmcptooling-c-col ' + c[5] + ' hidden' });
    }).join('') +
      TP_ITEMS.map(function (it, k) { return TP.I('i' + k, 20 + k * 130, 336, it[0], { w: 122, cls: 'tmcptooling-c-it gray hidden' }); }).join('') +
      TP.I('r', 20, 336, '<b>Act or compute?</b> Tool. <b>Data to read?</b> Resource. <b>A workflow a person starts?</b> Prompt.', { w: 760, cls: 'tmcptooling-note amber hidden' }) +
      moralHtml(TP, 'Same server, three primitives: the model calls, the app reads, the user picks'),
    steps: [
      { line: [2, 3, 4, 5, 6], say: 'An MCP server can offer three kinds of things. They look similar on the wire, but they are meant for <b>different hands</b>.', run: function (a) {
        TP.paint(a, 'k0 k1 k2'); tpParts(a, [], ''); tpPool(a);
      }, wait: 3000 },
      { line: [2, 10, 11, 17, 18], say: '<b>Tools</b> are actions and lookups: create a ticket, search, calculate. The <b>model</b> decides when to call one, with <code>tools/call</code>.', run: function (a) {
        TP.paint(a, 'k0 k1 k2'); tpParts(a, [0], 'dm'); tpPool(a); TP.glow(a, 'k0', true);
      }, wait: 3400 },
      { line: [3, 4, 12, 13, 19], say: '<b>Resources</b> are data with a URI: a policy page, a file, a table schema. The <b>app</b> (or the user through the app) chooses what to attach, with <code>resources/read</code>.', run: function (a) {
        TP.paint(a, 'k0 k1 k2'); tpParts(a, [0, 1], 'dm'); tpPool(a); TP.glow(a, 'k1', true);
      }, wait: 3600 },
      { line: [5, 6, 14, 15, 16, 20, 21], say: '<b>Prompts</b> are reusable templates, often shown as slash commands. The <b>user</b> picks one; <code>prompts/get</code> fills in the arguments and returns messages.', run: function (a) {
        TP.paint(a, 'k0 k1 k2'); tpParts(a, [0, 1, 2], 'dm'); tpPool(a); TP.glow(a, 'k2', true);
      }, wait: 3600 },
      { line: [7, 8], say: 'The real difference is <b>control</b>: tools are model-controlled, resources application-controlled, prompts user-controlled.', run: function (a) {
        TP.paint(a, 'k0 k1 k2'); tpParts(a, [0, 1, 2], 'dmc'); tpPool(a);
      }, wait: 3400 },
      { line: [22, 23, 24], say: 'Here are six things a team wants to offer. Where does each one belong?', run: function (a) {
        TP.paint(a, 'k0 k1 k2 ' + seq('i', 6).join(' ')); tpParts(a, [0, 1, 2], 'dmc'); tpPool(a);
      }, wait: 3000 },
      { line: [25, 26], say: 'Sending an invoice and searching flights are <b>actions</b>: tools. A report and a schema are <b>data</b>: resources. A stand-up template and a review checklist are <b>workflows people start</b>: prompts.', run: function (a) {
        TP.paint(a, 'k0 k1 k2 ' + seq('i', 6).join(' ')); tpParts(a, [0, 1, 2], 'dmc'); tpSort(a);
      }, wait: 4200 },
      { line: [9, 10, 12, 14], say: 'A quick rule of thumb when you design a server:', run: function (a) {
        TP.paint(a, 'k0 k1 k2 r ' + seq('i', 6).join(' ')); tpParts(a, [0, 1, 2], 'dmc'); tpSort(a);
      }, wait: 3600 },
      { line: [7, 8], say: 'Pick the primitive by who should be in control, not by what is easiest to code.', run: function (a) {
        TP.paint(a, 'k0 k1 k2 moral ' + seq('i', 6).join(' ')); tpParts(a, [0, 1, 2], 'dmc'); tpSort(a);
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-tools': {
      facts: [
        ['Tool', 'A named function the model may ask to run: name, description, input schema, and code the app executes'],
        ['Tool call', 'Structured output from the model (tool name + arguments) instead of plain text'],
        ['Agent loop', 'Call the model, run any tool it asks for, add the result, call the model again, until it answers'],
        ['N × M problem', 'Every app wiring every system by hand; a shared protocol turns it into N + M'],
        ['MCP', 'Model Context Protocol: an open protocol for connecting AI apps to tools and data']
      ],
      pitfalls: [
        'Thinking the model runs the tool. It only asks; your app runs it, so your app must check it.',
        'Letting the loop run forever. Cap the number of steps and tool calls.',
        'Trusting a fluent answer that used no tool for live data: check whether a tool was actually called.'
      ],
      uses: [
        'Support bots that look up orders, tickets and accounts instead of guessing.',
        'Coding assistants that read files, run tests and search docs through the same tools in different editors.'
      ],
      interview: [
        { q: 'Why does an agent need tools at all?', a: 'A model only knows its training data and cannot act. Tools give it fresh data and the ability to do things, while the app keeps control of what actually runs.' },
        { q: 'What problem does a standard like MCP solve?', a: 'Without it, every app needs custom code for every system (N × M). With one protocol, each app implements a client once and each system offers one server (N + M).' }
      ]
    },
    'mcp-architecture': {
      facts: [
        ['Host', 'The AI application (chat app, IDE, assistant); owns the model, the user and the security decisions'],
        ['Client', 'A connector inside the host; one client keeps one connection to one server'],
        ['Server', 'A program that offers tools, resources or prompts from one system; local or remote'],
        ['JSON-RPC 2.0', 'Message format: requests (with id), responses (same id), notifications (no id)'],
        ['initialize', 'First request: protocol version, capabilities and client info; then notifications/initialized']
      ],
      pitfalls: [
        'Assuming servers can talk to each other or see the whole conversation; they only see what their client sends.',
        'Skipping capability checks: only use features both sides declared in the handshake.',
        'Mixing up a notification and a request: a notification never gets a response.'
      ],
      uses: [
        'One desk assistant connected to an orders server, a wiki server and a calendar server at once.',
        'An IDE that starts a local file-system server and also connects to a remote issue-tracker server.'
      ],
      interview: [
        { q: 'What is the difference between an MCP host and an MCP client?', a: 'The host is the whole AI app the user sees. Inside it, the host creates one client per server connection; each client handles the protocol with exactly one server.' },
        { q: 'What happens during initialization?', a: 'The client sends initialize with its protocol version, capabilities and info; the server replies with the version it will use, its capabilities and info; the client then sends notifications/initialized. After that, normal requests like tools/list can flow.' }
      ]
    },
    'tools-resources-prompts': {
      facts: [
        ['Tools', 'Model-controlled actions and lookups; tools/list and tools/call'],
        ['Resources', 'Application-controlled data identified by a URI; resources/list and resources/read; templates for families of URIs'],
        ['Prompts', 'User-controlled templates with arguments; prompts/list and prompts/get return messages'],
        ['Control', 'Who decides to use it: the model, the app, or the user']
      ],
      pitfalls: [
        'Making everything a tool. Read-only reference data the user chooses is often better as a resource.',
        'Hiding a dangerous action inside a "read" resource; anything with side effects should be a tool that can need approval.',
        'Writing prompts the user never sees in the UI; prompts are meant to be picked by people.'
      ],
      uses: [
        'A resource for each policy document, a tool to open tickets, a prompt for the weekly incident summary.',
        'A database server that exposes table schemas as resources and a read-only query as a tool.'
      ],
      interview: [
        { q: 'When would you expose something as a resource instead of a tool?', a: 'When it is data to read rather than an action, and the app or user should decide when to include it, such as a file or a schema. Tools are for things the model decides to do.' },
        { q: 'Who controls MCP prompts?', a: 'The user. Prompts are templates surfaced in the host UI, for example as slash commands; the user picks one and the server returns the filled-in messages.' }
      ]
    }
  });
})();
