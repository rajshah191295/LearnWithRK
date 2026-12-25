/* MCP & Agent Tooling track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-tools': {
    quiz: [
      { q: 'In the agent loop, who actually runs <code>get_order(4471)</code>?', o: ['The model, inside its own weights', 'The app (host), after the model asks for it', 'The customer’s browser', 'The orders database decides by itself'], a: 1,
        why: 'The model only returns a tool call (name + arguments). The app runs the code, which is why the app is where checks and approvals belong.' },
      { q: 'Answering “Where is order 4471?” took how many model calls and tool calls in the lesson?', o: ['1 model call, 1 tool call', '2 model calls, 2 tool calls', '1 model call, 0 tool calls', '2 model calls, 1 tool call'], a: 3,
        why: 'Call 1: the model asks for get_order. The app runs it once. Call 2: the model reads the result and answers.' },
      { q: 'Four AI apps need five company systems. How many integrations without a standard, and how many pieces with MCP?', o: ['20 and 9', '9 and 20', '20 and 20', '5 and 4'], a: 0,
        why: 'Without a standard every pair needs glue code: 4 × 5 = 20. With one protocol each app has one client side and each system one server: 4 + 5 = 9.' },
      { q: 'Why is a model without tools risky for a question about a live order?', o: ['It refuses to answer anything', 'It is too slow', 'It may produce a confident guess that sounds like a fact', 'It always says “I don’t know”'], a: 2,
        why: 'Models fill gaps with likely text. For live data that is a guess dressed as an answer; a tool call gives a grounded result.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Extend the lesson’s loop: add a second tool <code>get_eta(order_id)</code> and a stand-in <code>llm()</code> that first calls <code>get_order</code>, then <code>get_eta</code>, then answers. Stop the loop after <b>5</b> model calls at most, and print how many tool calls ran.',
      hint: 'Let llm() look at how many tool results are already in the history to decide the next step. Use a for loop with range(5) instead of while True.',
      solution: [
        'ORDERS = {4471: {"status": "shipped"}}',
        'ETA = {4471: 2}',
        'TOOLS = {"get_order": lambda order_id: ORDERS[order_id],',
        '         "get_eta": lambda order_id: ETA[order_id]}',
        'def llm(history):',
        '    done = sum(1 for m in history if m["role"] == "tool")',
        '    if done == 0:',
        '        return {"tool": "get_order", "args": {"order_id": 4471}}',
        '    if done == 1:',
        '        return {"tool": "get_eta", "args": {"order_id": 4471}}',
        '    return {"text": f"Shipped, {history[-1][\'content\']} days."}',
        'history = [{"role": "user", "content": "Where is 4471?"}]',
        'tool_calls = 0',
        'for _ in range(5):                 # hard cap on model calls',
        '    out = llm(history)',
        '    if "text" in out:',
        '        print(out["text"]); break',
        '    result = TOOLS[out["tool"]](**out["args"])',
        '    history.append({"role": "tool", "content": result})',
        '    tool_calls += 1',
        'print(tool_calls)                  # 2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'mcp-architecture': {
    quiz: [
      { q: 'A desk assistant connects to an orders server and a wiki server. How many MCP clients does the host create?', o: ['One client shared by both', 'Two: one per server connection', 'None: the model connects directly', 'Three: one per tool'], a: 1,
        why: 'Each client keeps exactly one connection to one server (1:1), so the host creates one client per server.' },
      { q: 'Which message has no <code>id</code> and gets no response?', o: ['initialize', 'tools/list', 'notifications/initialized', 'tools/call'], a: 2,
        why: 'Notifications are one-way. Requests carry an id, and the response repeats that id.' },
      { q: 'What does the server’s reply to <code>initialize</code> contain?', o: ['The full conversation so far', 'The user’s password', 'A list of the other servers', 'The protocol version it will use, its capabilities and server info'], a: 3,
        why: 'The handshake agrees on a version and tells each side which features the other supports. Servers never see other servers.' },
      { q: 'The orders server offers 2 tools and the wiki server 3. How many tools can the model choose from, and who routes a call to the right server?', o: ['5; the host routes it through the matching client', '3; the model connects to the server itself', '2; each server routes for the others', '5; the wiki server forwards calls to the orders server'], a: 0,
        why: 'The host merges both tool lists (2 + 3 = 5) and remembers which server each tool came from.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a function <code>route(tool_name)</code> that builds a catalog from <code>{"orders": [...], "wiki": [...], "calendar": [...]}</code> and returns the server name. It must raise an error if two servers offer a tool with the <b>same name</b>.',
      hint: 'Build the dictionary tool → server in a loop and check whether the key already exists before you add it.',
      solution: [
        'SERVERS = {"orders": ["get_order", "list_returns"],',
        '           "wiki": ["search_wiki", "read_page"],',
        '           "calendar": ["list_events", "search"]}',
        'catalog = {}',
        'for server, tools in SERVERS.items():',
        '    for t in tools:',
        '        if t in catalog:',
        '            raise ValueError(f"{t} offered by {catalog[t]} and {server}")',
        '        catalog[t] = server',
        'def route(tool_name):',
        '    return catalog[tool_name]',
        'print(len(catalog), route("read_page"))   # 6 wiki'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tools-resources-prompts': {
    quiz: [
      { q: 'Who controls when an MCP <b>resource</b> is used?', o: ['The model, by calling it', 'The server, by pushing it', 'The application (often on the user’s choice)', 'Nobody: resources are always attached'], a: 2,
        why: 'Resources are application-controlled: the host decides (often by letting the user pick) which data to attach. Tools are model-controlled; prompts are user-controlled.' },
      { q: 'A team wants the assistant to <b>send an invoice</b>. Which primitive fits?', o: ['A tool', 'A resource', 'A prompt', 'A notification'], a: 0,
        why: 'Sending an invoice is an action with side effects, so it is a tool, and a good candidate for user approval.' },
      { q: 'Which method returns a filled-in template as messages?', o: ['tools/call', 'resources/read', 'tools/list', 'prompts/get'], a: 3,
        why: 'prompts/get takes the prompt name and its arguments and returns messages ready to send to the model.' },
      { q: 'Last month’s sales report, stored as a file, should be offered as…', o: ['A tool, so the model can decide to delete it', 'A resource with a URI the app can read and attach', 'A prompt, so the user types it', 'Nothing: models already know it'], a: 1,
        why: 'It is data to read, identified by a URI, so a resource. In the lesson’s sort: 2 tools, 2 resources, 2 prompts.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sort these into tools, resources or prompts and print how many of each: “refund an order”, “product catalogue CSV”, “monthly report outline”, “translate a text”, “HR policy page”, “bug report template”.',
      hint: 'Ask: does it act or compute (tool)? Is it data to read (resource)? Is it a workflow a person starts (prompt)?',
      solution: [
        'ITEMS = {',
        '    "refund an order": "tool",',
        '    "product catalogue CSV": "resource",',
        '    "monthly report outline": "prompt",',
        '    "translate a text": "tool",',
        '    "HR policy page": "resource",',
        '    "bug report template": "prompt",',
        '}',
        'from collections import Counter',
        'print(Counter(ITEMS.values()))',
        '# Counter({\'tool\': 2, \'resource\': 2, \'prompt\': 2})'
      ].join('\n'),
      lang: 'python'
    }
  }
});
