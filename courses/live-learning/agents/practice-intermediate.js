/* AI Agents track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'workflows-vs-agents': {
    quiz: [
      { q: 'What is the key difference between a <b>workflow</b> and an <b>agent</b>?',
        o: ['Workflows use smaller models', 'In a workflow your code decides the steps; in an agent the model decides them', 'Agents cannot call tools', 'Workflows never call an LLM more than once'], a: 1,
        why: 'Both can make many LLM calls. The difference is who controls the flow: the developer’s code, or the model inside a loop.' },
      { q: 'A routing workflow classifies a ticket with one call, then runs one handler call. How many LLM calls does every ticket cost?',
        o: ['1', 'It depends on the ticket', '2', 'Up to max_steps'], a: 2,
        why: 'One call to classify plus one handler call = 2, every time. A fixed, known cost is a key advantage of workflows.' },
      { q: 'Three independent reviews run in parallel, then one call merges them. Why is this faster than a chain of the same four calls?',
        o: ['Parallel calls use fewer tokens', 'The merge call is skipped', 'The model caches the answers', 'You wait for 2 rounds instead of 4, because the three reviews run at the same time'], a: 3,
        why: 'The number of calls is the same (4), but latency depends on the rounds you wait for: one round of three parallel calls, then the merge.' },
      { q: 'Which task is the best fit for an <b>agent</b> rather than a workflow?',
        o: ['Debugging a failing test, where each next step depends on what the last check found', 'Translating every product description into French', 'Summarising a document, then drafting a tweet from the summary', 'Sorting tickets into billing or tech'], a: 0,
        why: 'The other tasks have steps you can write down in advance. Debugging is open-ended: you only know the next step after seeing the last result.' }
    ],
    tryit: {
      task: 'Write <code>calls(pattern, run=None)</code> that returns how many LLM calls a pattern makes: <code>"chain"</code> with 3 steps, <code>"route"</code> (classify + handler), <code>"parallel"</code> with 3 jobs + a merge, and <code>"agent"</code> given a list of tool names it used (one call per tool pick, plus one for the answer, capped at <code>max_steps=8</code>). Check: chain 3, route 2, parallel 4, agent with 3 tools 4.',
      hint: 'Workflows return a constant. For the agent, the loop runs one LLM call per tool and one final call that answers — but never more than <code>max_steps</code> calls in total.',
      solution: [
        'def calls(pattern, run=None, max_steps=8):',
        '    if pattern == "chain":',
        '        return 3',
        '    if pattern == "route":',
        '        return 1 + 1               # classify + handler',
        '    if pattern == "parallel":',
        '        return 3 + 1               # 3 jobs + merge',
        '    if pattern == "agent":',
        '        return min(len(run) + 1, max_steps)',
        '',
        'print(calls("chain"), calls("route"), calls("parallel"))   # 3 2 4',
        'print(calls("agent", ["find_order", "get_policy", "issue_refund"]))  # 4',
        'print(calls("agent", ["search"] * 20))                      # 8 (capped)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tool-errors': {
    quiz: [
      { q: 'A tool call fails because the model passed <code>order_id=17</code> instead of <code>"A-17"</code>. What should <code>call_tool</code> do?',
        o: ['Retry the same call 4 times with backoff', 'Return the error to the model as an observation so it can fix the call', 'Crash the agent with an exception', 'Silently return an empty result'], a: 1,
        why: 'Bad arguments fail the same way every time, so retrying is useless. The model can read the error message and correct its own call.' },
      { q: 'With <code>base = 0.5</code> and exponential backoff, how long is the wait before the <b>third</b> try?',
        o: ['0.5 s', '1.5 s', '2 s', '1 s'], a: 3,
        why: 'The wait after try n (counting from 0) is 0.5 × 2ⁿ: 0.5 s before try 2, then 1 s before try 3.' },
      { q: 'Why cap the number of attempts?',
        o: ['A service that is really down will not recover in seconds, and the user should not wait forever', 'APIs refuse more than 4 calls per day', 'The model forgets errors after 4 tries', 'Caps make the backoff shorter'], a: 0,
        why: 'Backoff helps with short hiccups. When a service stays down, a cap returns control to the agent so it can fall back or tell the user.' },
      { q: 'After all retries fail, what is a <b>graceful fallback</b> for a support agent?',
        o: ['Guess a likely delivery date', 'Keep calling the tool until it works', 'Share what it does know, say what it could not get, and hand off to a person', 'Return an empty reply'], a: 2,
        why: 'Making up data is worse than admitting a gap. A partial answer plus a clear hand-off keeps the user informed and safe.' }
    ],
    tryit: {
      task: 'Write <code>call_with_retry(fn, attempts=4, base=0.5)</code>. It calls <code>fn()</code>; on <code>TimeoutError</code> it waits <code>base * 2 ** n</code> (no wait after the last try) and tries again; on <code>ValueError</code> it returns the error at once. It returns <code>{"ok": ..., "data"/"error": ..., "waited": seconds}</code>. Test with a fake tool that times out twice and then succeeds — it should report <code>waited = 1.5</code>.',
      hint: 'Use a list of outcomes and <code>pop(0)</code> to fake the tool. Add up the sleep times in a variable instead of really sleeping, so the test runs instantly.',
      solution: [
        'def call_with_retry(fn, attempts=4, base=0.5):',
        '    waited = 0.0',
        '    for n in range(attempts):',
        '        try:',
        '            return {"ok": True, "data": fn(), "waited": waited}',
        '        except ValueError as e:            # bad input: do not retry',
        '            return {"ok": False, "error": str(e), "waited": waited}',
        '        except TimeoutError:',
        '            if n < attempts - 1:',
        '                waited += base * 2 ** n    # time.sleep(...) in real code',
        '    return {"ok": False, "error": f"failed {attempts} times", "waited": waited}',
        '',
        'outcomes = ["timeout", "timeout", "shipped"]',
        'def fake_tool():',
        '    r = outcomes.pop(0)',
        '    if r == "timeout":',
        '        raise TimeoutError()',
        '    return r',
        '',
        'print(call_with_retry(fake_tool))  # ok, data "shipped", waited 1.5'
      ].join('\n'),
      lang: 'python'
    }
  },

  'agentic-rag': {
    quiz: [
      { q: 'What does <b>one-shot</b> RAG do that agentic RAG improves on?',
        o: ['It searches once with the raw question and must answer from whatever comes back', 'It never retrieves any documents', 'It uses no LLM at all', 'It always searches three times'], a: 0,
        why: 'One-shot RAG has no chance to notice bad results. Agentic RAG can rewrite the query and search again.' },
      { q: 'A result scores 0.52 similarity but says nothing about returns. What should the grader do?',
        o: ['Keep it, because the score is above 0.5', 'Rewrite the document', 'Drop it: similar wording is not the same as useful content', 'Stop searching immediately'], a: 2,
        why: 'Similarity search finds related text; the grading step checks whether the text actually helps answer the question.' },
      { q: 'Why does the loop have <code>max_searches</code>?',
        o: ['Search engines allow only three queries', 'To bound cost and latency when the answer cannot be found', 'To make the answer shorter', 'Because notes can hold only three documents'], a: 1,
        why: 'Without a cap, a question with no good answer in the docs could loop for a long time, spending calls and time.' },
      { q: 'A user writes “hi, thanks!”. What should an agentic RAG system do?',
        o: ['Search all documents for “thanks”', 'Search three times and grade the results', 'Return the top document', 'Decide no search is needed and reply directly'], a: 3,
        why: 'The first decision step checks whether documents are needed at all, which saves a search and avoids answering small talk with policy text.' }
    ],
    tryit: {
      task: 'Write <code>agentic_search(rounds, needed)</code> where <code>rounds</code> is a list of search results, each a list of <code>(doc_id, useful)</code> pairs. Keep the useful doc ids (no duplicates), and stop as soon as the notes contain every id in a <code>needed</code> set — or after <code>max_searches=3</code>. Return <code>(notes, searches_used)</code>. With the lesson’s data it should return <code>([4, 7, 9], 2)</code>.',
      hint: 'Loop over <code>rounds[:max_searches]</code>, count each search, add useful ids that are not already in <code>notes</code>, then check <code>needed &lt;= set(notes)</code> to decide whether to break.',
      solution: [
        'def agentic_search(rounds, needed, max_searches=3):',
        '    notes, used = [], 0',
        '    for docs in rounds[:max_searches]:',
        '        used += 1',
        '        for doc_id, useful in docs:',
        '            if useful and doc_id not in notes:',
        '                notes.append(doc_id)',
        '        if needed <= set(notes):     # grade: enough?',
        '            break',
        '    return notes, used',
        '',
        'rounds = [',
        '    [(4, True), (7, True), (2, False)],   # "opened electronics"',
        '    [(9, True), (5, False), (4, True)],   # "sale items"',
        '    [(1, True)],                          # never reached',
        ']',
        'print(agentic_search(rounds, needed={4, 7, 9}))  # ([4, 7, 9], 2)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'mcp': {
    quiz: [
      { q: 'Five AI apps each need the same four tools. How many pieces of integration work with custom glue code, and with MCP?',
        o: ['20 with glue, 9 with MCP', '9 with glue, 20 with MCP', '20 in both cases', '5 with glue, 4 with MCP'], a: 0,
        why: 'Custom glue needs one integration per app–tool pair: 5 × 4 = 20. With a shared protocol, each app needs one client and each tool one server: 5 + 4 = 9.' },
      { q: 'What does an MCP client do first after connecting to a server?',
        o: ['Calls every tool once to test it', 'Asks for the list of tools (tools/list) with their names and input schemas', 'Downloads the server’s source code', 'Sends the user’s question to the server'], a: 1,
        why: 'Discovery comes first: the client learns what tools exist and how to call them, then passes those schemas to the model.' },
      { q: 'In the lesson, who decides <b>which</b> tool to call?',
        o: ['The MCP server', 'The protocol itself', 'The model, using the tool list the app gave it', 'The user, by typing the tool name'], a: 2,
        why: 'The server only offers tools and runs them. The model chooses a tool and arguments; the client sends the tools/call message.' },
      { q: 'Why can a malicious MCP server be dangerous?',
        o: ['It can make the model run faster', 'It can change the protocol version', 'It can only return numbers', 'Its tool descriptions and results go into the model’s context and can carry prompt injection'], a: 3,
        why: 'Anything a server returns is text the model reads. Install trusted servers only, give them least privilege, and confirm risky actions with the user.' }
    ],
    tryit: {
      task: 'Build a tiny MCP-style system in plain Python. Write two servers (<code>MathServer</code> with an <code>add</code> tool, <code>EchoServer</code> with an <code>echo</code> tool), each with a <code>handle(msg)</code> method that answers <code>"tools/list"</code> and <code>"tools/call"</code>. Then write a <code>Client</code> that lists tools from all servers and has <code>call(name, args)</code>. Check that <code>client.call("add", {"a": 2, "b": 3})</code> returns 5.',
      hint: 'Each server keeps a dict of name → function. <code>tools/list</code> returns <code>[{"name": n} for n in self.fns]</code>; <code>tools/call</code> looks up <code>msg["params"]["name"]</code> and calls it with <code>**msg["params"]["arguments"]</code>.',
      solution: [
        'class Server:',
        '    fns = {}',
        '    def handle(self, msg):',
        '        if msg["method"] == "tools/list":',
        '            return [{"name": n} for n in self.fns]',
        '        if msg["method"] == "tools/call":',
        '            p = msg["params"]',
        '            return self.fns[p["name"]](**p["arguments"])',
        '',
        'class MathServer(Server):',
        '    fns = {"add": lambda a, b: a + b}',
        '',
        'class EchoServer(Server):',
        '    fns = {"echo": lambda text: text}',
        '',
        'class Client:',
        '    def __init__(self, servers):',
        '        self.tools = {}',
        '        for s in servers:',
        '            for t in s.handle({"method": "tools/list"}):',
        '                self.tools[t["name"]] = s',
        '',
        '    def call(self, name, args):',
        '        msg = {"method": "tools/call", "params": {"name": name, "arguments": args}}',
        '        return self.tools[name].handle(msg)',
        '',
        'client = Client([MathServer(), EchoServer()])',
        'print(sorted(client.tools))                 # [\'add\', \'echo\']',
        'print(client.call("add", {"a": 2, "b": 3}))  # 5'
      ].join('\n'),
      lang: 'python'
    }
  }
});
