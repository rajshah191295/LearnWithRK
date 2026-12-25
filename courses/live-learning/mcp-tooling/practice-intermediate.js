/* MCP & Agent Tooling track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'first-mcp-server': {
    quiz: [
      { q: '<code>check_stock</code> is called with <code>"KT-999"</code>, a code that does not exist. What should the server send back?', o: ['A JSON-RPC error -32601 “Method not found”', 'A result with <code>isError: true</code> and a message like “unknown SKU KT-999”', 'Nothing at all', 'An empty successful result'], a: 1,
        why: 'The request was valid; the tool failed while running. Reporting it as a result with isError lets the model read the message and recover.' },
      { q: 'A client sends <code>tools/delete</code>, which the server does not support. What is the right reply?', o: ['A result with isError: true', 'Close the connection', 'A JSON-RPC error with code -32601', 'A notification'], a: 2,
        why: 'An unknown method is a protocol problem, so it gets a JSON-RPC error object; -32601 is the standard “method not found” code.' },
      { q: 'A message arrives without an <code>id</code>. What does the server do?', o: ['Treat it as a notification: act if needed, never reply', 'Reply with id 0', 'Reply with an error because the id is missing', 'Ignore every later message'], a: 0,
        why: 'Messages without an id are notifications. Responses are matched by id, so there is nothing to reply to.' },
      { q: 'In the lesson, what becomes the tool’s <b>description</b> that the model reads?', o: ['The file name', 'The SKU list', 'The JSON-RPC id', 'The function’s docstring'], a: 3,
        why: 'The decorator registers the function; tools/list sends its docstring as the description. Write it for the model: what the tool does and when to use it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add a second tool <code>list_low_stock(limit)</code> to the lesson’s server that returns every SKU with fewer than <code>limit</code> units. Then call it through <code>handle()</code> with <code>limit = 5</code> and print the text.',
      hint: 'Decorate a new function with @tool; no change to handle() is needed. Build the message like the lesson’s last print, with name "list_low_stock".',
      solution: [
        'STOCK = {"KT-100": 42, "KT-200": 0, "KT-300": 3}',
        'TOOLS = {}',
        'def tool(fn):',
        '    TOOLS[fn.__name__] = fn',
        '    return fn',
        '@tool',
        'def list_low_stock(limit):',
        '    """SKUs with fewer than `limit` units."""',
        '    low = [s for s, n in STOCK.items() if n < limit]',
        '    return ", ".join(low) or "none"',
        'def handle(msg):',
        '    p = msg["params"]',
        '    text = TOOLS[p["name"]](**p["arguments"])',
        '    return {"jsonrpc": "2.0", "id": msg["id"],',
        '            "result": {"content": [',
        '                {"type": "text", "text": text}]}}',
        'r = handle({"jsonrpc": "2.0", "id": 9, "method": "tools/call",',
        '            "params": {"name": "list_low_stock",',
        '                       "arguments": {"limit": 5}}})',
        'print(r["result"]["content"][0]["text"])   # KT-200, KT-300'
      ].join('\n'),
      lang: 'python'
    }
  },

  'input-schemas': {
    quiz: [
      { q: 'Of the five calls in the lesson, how many were accepted?', o: ['5', '4', '1', '0'], a: 2,
        why: 'Only {"sku": "KT-100", "qty": 3} passed. The others had a missing field, a wrong type, a value over the maximum and a bad pattern.' },
      { q: 'The tool publishes <code>"maximum": 100</code> for qty. Why still check it on the server?', o: ['Because the schema is guidance; any client can send any value', 'Because JSON Schema has no maximum', 'Because the inspector requires it', 'It is not needed'], a: 0,
        why: 'The model reads the schema but can still send 500, and other clients may not read it at all. The server is the last line of defence.' },
      { q: 'Which error text helps a model fix its call best?', o: ['“invalid input”', '“error 400”', '“something went wrong”', '“qty must be 1 to 100”'], a: 3,
        why: 'It names the field and the valid range, so the model knows exactly what to change on the retry.' },
      { q: 'What does <code>"additionalProperties": false</code> do?', o: ['Makes every field optional', 'Rejects fields the schema does not list', 'Allows any type', 'Hides the tool from the model'], a: 1,
        why: 'It stops unknown fields slipping through, e.g. a model inventing "force": true.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a schema and checker for <code>book_room(room, hours)</code>: room is one of <code>"Fuji"</code>, <code>"Kyoto"</code>, <code>"Nara"</code> (an <b>enum</b>), hours is an integer from 1 to 4. Test it on three calls and print the messages.',
      hint: 'Use "enum": [...] in the schema and check membership with in. Return the first problem found, or "accepted".',
      solution: [
        'SCHEMA = {"type": "object", "properties": {',
        '    "room": {"type": "string", "enum": ["Fuji", "Kyoto", "Nara"]},',
        '    "hours": {"type": "integer", "minimum": 1, "maximum": 4}},',
        '  "required": ["room", "hours"]}',
        'def check(a):',
        '    for k in SCHEMA["required"]:',
        '        if k not in a: return f"missing {k}"',
        '    rooms = SCHEMA["properties"]["room"]["enum"]',
        '    if a["room"] not in rooms:',
        '        return "room must be one of " + ", ".join(rooms)',
        '    if type(a["hours"]) is not int or not 1 <= a["hours"] <= 4:',
        '        return "hours must be an integer from 1 to 4"',
        '    return "accepted"',
        'for c in [{"room": "Fuji", "hours": 2},',
        '          {"room": "Osaka", "hours": 2},',
        '          {"room": "Nara", "hours": 6}]:',
        '    print(check(c))'
      ].join('\n'),
      lang: 'python'
    }
  },

  'transports': {
    quiz: [
      { q: 'Aiko’s IDE starts <code>python server.py</code> and talks to it over stdin and stdout. Which transport is this?', o: ['stdio', 'Streamable HTTP', 'WebSocket', 'gRPC'], a: 0,
        why: 'With stdio the host launches the server as a child process and exchanges newline-delimited JSON-RPC messages over its standard streams.' },
      { q: 'A stdio server prints debug text with a plain <code>print()</code>. What happens?', o: ['Nothing, the host ignores it', 'It goes into the protocol stream on stdout and can break the client', 'It is written to stderr automatically', 'The server switches to HTTP'], a: 1,
        why: 'stdout carries only protocol messages. Logs belong on stderr.' },
      { q: 'With Streamable HTTP, how does the client send messages?', o: ['It opens a new endpoint for every tool', 'It writes to the server’s stdin', 'It POSTs JSON-RPC messages to one endpoint', 'It emails them'], a: 2,
        why: 'Streamable HTTP uses a single endpoint. The server replies with JSON or opens an SSE stream for longer work.' },
      { q: 'Which server is the best fit for Streamable HTTP?', o: ['A file-system server inside one developer’s IDE', 'A one-off script on a laptop', 'A tool that only the local user runs', 'A company CRM server used by many staff from several AI apps'], a: 3,
        why: 'A shared, remote service for many users fits HTTP, together with proper authorization. Local, single-user tools fit stdio.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a stdio loop that reads JSON lines from a list (instead of sys.stdin), skips notifications, answers requests with <code>{"result": {}}</code> and writes every log line to <b>stderr</b>. Print how many responses were written to stdout.',
      hint: 'json.loads each line; "id" not in msg means notification. print(..., file=sys.stderr) for logs, sys.stdout.write for replies.',
      solution: [
        'import json, sys',
        'LINES = [',
        '  \'{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}}\',',
        '  \'{"jsonrpc": "2.0", "method": "notifications/initialized"}\',',
        '  \'{"jsonrpc": "2.0", "id": 2, "method": "tools/list"}\']',
        'sent = 0',
        'for line in LINES:',
        '    msg = json.loads(line)',
        '    print("got", msg["method"], file=sys.stderr)',
        '    if "id" not in msg:',
        '        continue',
        '    reply = {"jsonrpc": "2.0", "id": msg["id"], "result": {}}',
        '    sys.stdout.write(json.dumps(reply) + "\\n")',
        '    sent += 1',
        'print("responses:", sent, file=sys.stderr)   # 2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'inspector-testing': {
    quiz: [
      { q: 'What does the MCP Inspector do when you give it <code>python server.py</code>?', o: ['Rewrites your server in another language', 'Starts the server and connects to it as a client', 'Deploys it to the cloud', 'Trains a model on it'], a: 1,
        why: 'It launches the server (stdio) or connects to a URL (HTTP), runs the handshake and lets you list and call tools by hand.' },
      { q: 'Where does the inspector’s input form for a tool come from?', o: ['The tool’s inputSchema', 'The server’s log file', 'The model', 'A config file you write by hand'], a: 0,
        why: 'It reads the JSON Schema from tools/list and builds fields for each property.' },
      { q: 'Why turn your inspector checks into automated tests?', o: ['Tests replace the need for descriptions', 'The inspector cannot show errors', 'So they run after every change, for example in CI', 'Models require tests to connect'], a: 2,
        why: 'Clicking proves it works once. Tests keep the 4 cases passing as the code changes.' },
      { q: 'The inspector shows the host can connect but the tool list is empty. Where do you look first?', o: ['The model’s temperature', 'The user’s browser', 'The network firewall of another company', 'The server’s tools/list handler and its tool registration'], a: 3,
        why: 'The handshake works, so the transport is fine; the list is built by tools/list from the registered tools.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add two test cases to the lesson’s suite: a <b>negative</b> <code>qty</code> must be a tool error, and an unknown method must be rejected. Write a small <code>handle()</code> that passes all of them and print the pass count.',
      hint: 'Return {"error": {...}} for an unknown method and {"isError": True, ...} for a bad qty. Each case is (name, message, check).',
      solution: [
        'def handle(m):',
        '    if m["method"] != "tools/call":',
        '        return {"error": {"code": -32601, "message": "Method not found"}}',
        '    q = m["params"]["arguments"].get("qty", 0)',
        '    if not isinstance(q, int) or q < 1:',
        '        return {"isError": True, "content": [{"type": "text",',
        '                "text": "qty must be a positive integer"}]}',
        '    return {"content": [{"type": "text", "text": f"reserved {q}"}]}',
        'call = lambda a: {"method": "tools/call", "params": {"arguments": a}}',
        'CASES = [',
        '  ("good qty", call({"qty": 2}), lambda r: "isError" not in r),',
        '  ("negative qty", call({"qty": -1}), lambda r: r.get("isError")),',
        '  ("unknown method", {"method": "tools/delete"},',
        '   lambda r: r["error"]["code"] == -32601)]',
        'passed = sum(bool(ok(handle(m))) for _, m, ok in CASES)',
        'print(f"{passed}/{len(CASES)} passed")   # 3/3'
      ].join('\n'),
      lang: 'python'
    }
  }
});
