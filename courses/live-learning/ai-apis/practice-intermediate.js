/* Building with AI APIs track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lessons in intermediate.js. `client` is a generic stand-in, not a real SDK.
 * All people, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'streaming': {
    quiz: [
      { q: 'Without streaming, the answer appears after 1,600 ms. With streaming, the first delta arrives after 400 ms. What is the total time with streaming?', o: ['400 ms', 'About 1,600 ms', '800 ms', '1,200 ms'], a: 1,
        why: 'The model produces tokens at the same speed either way. Streaming moves the first words to 400 ms; the full answer still takes about 1,600 ms.' },
      { q: 'Where do the stop reason and the token usage arrive in a stream?', o: ['In the first event', 'In every delta', 'In the final end event', 'Only in the request'], a: 2,
        why: 'They are only known when generation finishes, so they come in the last event. Without that event, you have no stop reason and no usage.' },
      { q: 'The stream breaks after 5 of 8 deltas. What should the app do?', o: ['Mark the answer incomplete and retry or offer “try again”', 'Save the 5 deltas as the answer', 'Ignore it; partial answers are fine', 'Raise the temperature and continue'], a: 0,
        why: 'No end event means no stop reason: the text is cut. Never store it as final; retry the whole request or let the user retry.' },
      { q: 'Does streaming change the price of a request?', o: ['Yes, streaming is always cheaper', 'Yes, streaming costs double', 'Only the output tokens become free', 'No, you pay for the same tokens either way'], a: 3,
        why: 'Price depends on input and output tokens, not on how they are delivered. Streaming changes how the wait feels, not the bill.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You get a list of stream events as tuples <code>("delta", text)</code> or <code>("end", stop_reason)</code>. Write <code>collect(events)</code> that returns the full text if an end event arrived, and raises an error if the stream was cut. Test it with a complete and a cut stream.',
      hint: 'Keep a list of parts and a <code>reason = None</code>. Append on "delta", set the reason on "end". After the loop, <code>reason is None</code> means the stream was cut.',
      solution: [
        'def collect(events):',
        '    parts, reason = [], None',
        '    for kind, value in events:',
        '        if kind == "delta":',
        '            parts.append(value)',
        '        elif kind == "end":',
        '            reason = value',
        '    if reason is None:',
        '        raise RuntimeError("stream cut after %d deltas" % len(parts))',
        '    return "".join(parts)',
        '',
        'full = [("delta", "Your refund "), ("delta", "was sent."), ("end", "end")]',
        'cut = [("delta", "Your refund "), ("delta", "was")]',
        'print(collect(full))          # Your refund was sent.',
        'try:',
        '    collect(cut)',
        'except RuntimeError as e:',
        '    print("retry:", e)         # retry: stream cut after 2 deltas'
      ].join('\n'),
      lang: 'python'
    }
  },
  'structured-output': {
    quiz: [
      { q: 'The model returned <code>{"priority": "urgent", "amount_yen": "4,400", …}</code>. The schema allows low, normal or high, and an integer amount. How many validation errors are there?', o: ['0', '1', '2', '3'], a: 2,
        why: '“urgent” is not an allowed priority, and "4,400" is a string, not an integer: 2 errors. The JSON parses fine; the values break the rules.' },
      { q: 'What is the difference between parsing and validating?', o: ['Parsing checks the syntax; validating checks the values against your rules', 'They are the same step', 'Validating checks the syntax; parsing checks the values', 'Parsing is only needed for streaming'], a: 0,
        why: '<code>json.loads</code> only proves the text is JSON. Allowed values, types and required fields need a separate check.' },
      { q: 'Of 1,000 test tickets, 962 were valid first time and 31 were fixed by one retry. What should happen to the other 7?', o: ['Retry them until they pass', 'Save them anyway', 'Send them to a person', 'Delete the tickets'], a: 2,
        why: 'Endless retries waste money and may never succeed. After one repair attempt, a person handles the rest, and you log the rate to improve the prompt.' },
      { q: 'The answer passes the schema: order PK-2291, ¥4,400. What should happen before a refund?', o: ['Nothing: valid means correct', 'Ask the model again to be sure', 'Raise the temperature', 'Check in the billing system that the order and the double charge are real'], a: 3,
        why: 'Valid is not the same as true. The model can invent or misread values; business facts are checked against your own systems.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>validate(d)</code> for this schema: <code>category</code> in billing / bug / account / other, <code>priority</code> in low / normal / high, <code>amount_yen</code> an int. Run it on the lesson’s first answer and print the errors.',
      hint: 'Loop over a dict of rules. A list means “value must be in the list”; a type means <code>isinstance</code>. Collect messages in a list.',
      solution: [
        'import json',
        'SCHEMA = {"category": ["billing", "bug", "account", "other"],',
        '          "priority": ["low", "normal", "high"],',
        '          "amount_yen": int}',
        '',
        'def validate(d):',
        '    errs = []',
        '    for k, rule in SCHEMA.items():',
        '        v = d.get(k)',
        '        if isinstance(rule, list) and v not in rule:',
        '            errs.append(f"{k}: {v!r} not allowed")',
        '        elif isinstance(rule, type) and not isinstance(v, rule):',
        '            errs.append(f"{k}: expected {rule.__name__}")',
        '    return errs',
        '',
        'text = \'{"category": "billing", "priority": "urgent", "amount_yen": "4,400"}\'',
        'print(validate(json.loads(text)))',
        '# ["priority: \'urgent\' not allowed", \'amount_yen: expected int\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'tool-calling': {
    quiz: [
      { q: 'The model returns stop_reason "tool_call" for get_order. Who runs get_order?', o: ['The model provider', 'Your application code', 'The user’s browser', 'Nobody; the model already knows the answer'], a: 1,
        why: 'The model only proposes the call and its arguments. Your code checks it, runs it with the right permissions and sends the result back.' },
      { q: 'In the lesson, step 1 used 620 input tokens and step 2 used 700. Why is the second step larger?', o: ['The model got slower', 'Tools are billed per character', 'It resends the history plus the tool call and its result', 'Temperature was raised'], a: 2,
        why: 'Each loop step is a full call with the whole message list, which now also holds the tool call and the tool result: 620 + 700 = 1,320 input tokens.' },
      { q: 'When should the loop stop?', o: ['When the stop reason is “end”, or when it reaches the step cap', 'After exactly one tool call', 'When the user closes the page', 'Never; agents should run until done'], a: 0,
        why: 'Break on “end”, and cap the loop (5 steps here) so a confused model cannot call tools forever.' },
      { q: 'The model asks to call refund with amount_yen 4400. What is the safest design?', o: ['Run it; the model asked politely', 'Run it if the temperature is 0', 'Remove refund from the tool list and let the model guess', 'Do not auto-run it: validate, check limits and ask a person to approve'], a: 3,
        why: 'Tools that move money or change data need checks and human approval. Read-only tools like get_order can run alone.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Simulate the loop without a real API. <code>fake_model(msgs)</code> returns a tool call the first time and a final answer once a tool result is in the messages. Write the loop with an allow-list and <code>MAX_STEPS = 5</code>, and print the final answer.',
      hint: 'In the loop: call the fake model, append its message, break on "end", otherwise look up the tool in a dict, run it, append a tool message.',
      solution: [
        'import json',
        '',
        'def get_order(order_id):',
        '    return {"status": "shipped", "eta": "2026-12-26"}',
        '',
        'def fake_model(msgs):',
        '    if any(m["role"] == "tool" for m in msgs):',
        '        return {"stop": "end", "text": "Order PK-2291 shipped; arrives 26 Dec."}',
        '    return {"stop": "tool_call", "call": ("get_order", {"order_id": "PK-2291"})}',
        '',
        'RUN = {"get_order": get_order}',
        'MAX_STEPS = 5',
        'msgs = [{"role": "user", "content": "Where is order PK-2291?"}]',
        'for step in range(MAX_STEPS):',
        '    resp = fake_model(msgs)',
        '    msgs.append({"role": "assistant", "content": resp.get("text", "")})',
        '    if resp["stop"] == "end":',
        '        break',
        '    name, args = resp["call"]',
        '    fn = RUN.get(name)',
        '    out = fn(**args) if fn else {"error": "needs approval"}',
        '    msgs.append({"role": "tool", "content": json.dumps(out)})',
        'print(step + 1, "steps:", resp["text"])   # 2 steps: Order PK-2291 shipped; ...'
      ].join('\n'),
      lang: 'python'
    }
  },
  'conversation-state': {
    quiz: [
      { q: 'Why does the model not remember turn 1 when call 2 sends only the new message?', o: ['The model has a short memory of 1 turn', 'The API is stateless: each call sees only what it contains', 'Temperature was too high', 'The session expired'], a: 1,
        why: 'The model keeps nothing between calls. Your code must resend the relevant history every time.' },
      { q: 'System prompt 300 tokens, turn 1 used 120 tokens, the new message is 60. How many input tokens does call 2 send?', o: ['60', '360', '420', '480'], a: 3,
        why: '300 system + 120 earlier + 60 new = 480. Every earlier turn is part of every later call.' },
      { q: 'After keeping the last 2 turns and a 100-token summary, call 6 drops from 1,105 to 755 input tokens. About how much is saved?', o: ['32%', '10%', '50%', '68%'], a: 0,
        why: '(1,105 − 755) ÷ 1,105 ≈ 0.32. The older turns are still represented, but by 100 tokens instead of 450.' },
      { q: 'Where should the chat history be stored?', o: ['In the browser, sent in full every turn', 'Inside the model provider’s memory', 'On your server per session; the browser sends only the session id and new message', 'Nowhere; one turn is enough'], a: 2,
        why: 'If the browser sends the history, a user can edit what the assistant “said”. Keep it server-side with access control and a retention rule.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> With a 300-token system prompt and turns of (user, reply) tokens <code>[(40, 80), (60, 90), (50, 130), (70, 70), (45, 115), (55, 145)]</code>, print the input tokens of each call, the total, and call 6 when only the last 2 turns are kept plus a 100-token summary.',
      hint: 'Input of call k = system + all earlier (user + reply) + user of turn k. For the trimmed call, replace the older turns with 100.',
      solution: [
        'SYS, SUMMARY, KEEP = 300, 100, 2',
        'TURNS = [(40, 80), (60, 90), (50, 130), (70, 70), (45, 115), (55, 145)]',
        'inputs = []',
        'for k, (u, _) in enumerate(TURNS):',
        '    earlier = sum(a + b for a, b in TURNS[:k])',
        '    inputs.append(SYS + earlier + u)',
        'print(inputs, sum(inputs))   # [340, 480, 620, 820, 935, 1105] 4300',
        'last = len(TURNS) - 1',
        'kept = sum(a + b for a, b in TURNS[last - KEEP:last])',
        'trimmed = SYS + SUMMARY + kept + TURNS[last][0]',
        'print(trimmed, round(100 * (inputs[last] - trimmed) / inputs[last]))   # 755 32'
      ].join('\n'),
      lang: 'python'
    }
  }
});
