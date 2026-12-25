/* Building with AI APIs track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js).
 * Prices are fictional example prices per 1M tokens. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'chat-call': {
    quiz: [
      { q: 'Where should “Reply in 3 sentences or fewer” go so that it applies to the whole chat?', o: ['In every user message', 'In the system prompt', 'In max_tokens', 'In the assistant message'], a: 1,
        why: 'The system prompt holds the rules for the whole conversation and is sent on every call. User messages are for user text; max_tokens only caps length in tokens, it does not shape the answer.' },
      { q: 'Call 1 used 42 input and 38 output tokens. The user then asks a 12-token follow-up. About how many input tokens does call 2 use?', o: ['12', '50', '80', '92'], a: 3,
        why: 'The API is stateless, so call 2 resends the first question (42) and the first answer (38) plus the new question (12): 92 tokens.' },
      { q: 'A response comes back with stop_reason "end". What does that tell you?', o: ['The model finished its answer on its own', 'The answer was cut off by max_tokens', 'The model wants to call a tool', 'The call failed'], a: 0,
        why: '"end" means the model completed the answer. "max_tokens" would mean it was cut off, and "tool_call" that it wants your code to run a tool.' },
      { q: 'At example prices of $3 in and $15 out per 1M tokens, what do 10,000 calls of 42 in / 38 out cost?', o: ['$0.70', '$2.40', '$6.96', '$69.60'], a: 2,
        why: '(42 × 3 + 38 × 15) ÷ 1,000,000 = $0.000696 per call; × 10,000 = $6.96. Output tokens cost 5× more here, so they make up most of it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>build_request(system, history, question)</code> for PaperKite’s bot. It returns the dict sent to <code>client.chat</code>: model, system, a <b>new</b> message list (history plus the question as a user turn) and max_tokens 300. The caller’s history list must not change.',
      hint: 'Copy the history with <code>list(history)</code> before you append, so the caller’s list stays the same. Each message is a dict with "role" and "content".',
      solution: [
        'def build_request(system, history, question):',
        '    messages = list(history)',
        '    messages.append({"role": "user", "content": question})',
        '    return {"model": "medium", "system": system,',
        '            "messages": messages, "max_tokens": 300}',
        '',
        'history = [{"role": "user", "content": "How do I reset my password?"},',
        '           {"role": "assistant", "content": "Open Settings -> Security."}]',
        'req = build_request("Reply in 3 sentences or fewer.", history, "And on mobile?")',
        'print(len(req["messages"]), len(history))  # 3 2',
        'print(req["messages"][-1]["role"])         # user'
      ].join('\n'),
      lang: 'python'
    }
  },
  'tokens-context': {
    quiz: [
      { q: 'With the rough rule of about 4 characters per token, how many tokens is the 31-character sentence “Reset your password in Settings”?', o: ['About 5', 'About 7', 'About 31', 'About 124'], a: 1,
        why: '31 ÷ 4 ≈ 7. The real count in the lesson was 6: the rule is close enough to plan, but a token counter gives the true number.' },
      { q: 'Window 8,000. System 300, history 6,400, question 200, max_tokens 1,500. What happens?', o: ['It fits with 1,600 to spare', 'It fits exactly', 'It is 400 over, so you must trim', 'max_tokens does not count'], a: 2,
        why: '300 + 6,400 + 200 + 1,500 = 8,400, which is 400 over the window. Room for the answer counts too, so drop or summarise old turns.' },
      { q: 'An answer ends mid-sentence and stop_reason is "max_tokens". What is the best first fix?', o: ['Raise temperature', 'Raise max_tokens, or ask for a shorter answer', 'Shorten the system prompt', 'Retry the same call'], a: 1,
        why: 'The answer hit the output cap. Give it more room or ask for less. Temperature and retries do not change the cap.' },
      { q: 'You plan costs for a Japanese support bot using an English characters-per-token ratio. What is the risk?', o: ['None: all languages tokenize the same', 'The estimate can be too low, because Japanese often needs more tokens for the same meaning', 'The estimate is always too high', 'Japanese text is not billed'], a: 1,
        why: 'Token ratios differ by language. Japanese often uses more tokens for the same content, so count tokens on real Japanese samples before you set a budget.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>fit(history, system, question, max_out, window)</code> that drops the oldest turns until system + history + question + max_out fits, and returns the kept history. Test it with the lesson’s numbers.',
      hint: 'Work on a copy. Use a while loop: while the total is over the window and history is not empty, pop index 0.',
      solution: [
        'def fit(history, system, question, max_out, window):',
        '    kept = list(history)',
        '    while kept and system + sum(kept) + question + max_out > window:',
        '        kept.pop(0)',
        '    return kept',
        '',
        'h = [800, 900, 700, 1000, 1100, 900, 1000]',
        'kept = fit(h, 300, 200, 1500, 8000)',
        'print(len(h) - len(kept), 300 + sum(kept) + 200 + 1500)  # 1 7600'
      ].join('\n'),
      lang: 'python'
    }
  },
  'temperature': {
    quiz: [
      { q: 'Scores 2.0, 1.5, 1.0, 0.5, 0.0. At temperature 1.0 “Kite” has 43%. What happens to it at temperature 0.2?', o: ['It drops to about 20%', 'It stays at 43%', 'It rises to about 92%', 'All five become 20%'], a: 2,
        why: 'Dividing by a small temperature stretches the gaps between scores, so the top token dominates: about 92% here.' },
      { q: 'Which task suits a temperature near 0?', o: ['Brainstorming ten product names', 'Writing three different email openings', 'Pulling an order number out of a customer email', 'Drafting a fun bot persona'], a: 2,
        why: 'Extraction has one right answer, so variety only adds errors. The other three want options, where a higher temperature helps.' },
      { q: 'What does raising temperature from 0.2 to 1.5 do?', o: ['Makes the model know more facts', 'Flattens the odds, so lower-ranked tokens are picked more often', 'Makes answers shorter', 'Makes calls cheaper'], a: 1,
        why: 'Temperature only reshapes the sampling odds. It does not add knowledge, change length limits or change the price per token.' },
      { q: 'You run a prompt 10 times at temperature 0.2 and get “Kite” 9 times and “Helper” once. Why not 10 out of 10?', o: ['A bug in the API', 'Sampling is still random; “Helper” keeps a small chance (about 8%)', 'The cache was cold', 'max_tokens was too low'], a: 1,
        why: 'Above temperature 0 the model still samples. With “Helper” at about 8%, one hit in ten runs is normal.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>probs(scores, t)</code> (softmax with temperature) and print the share of the top token for t = 0.2, 1.0 and 1.5, using the lesson’s scores.',
      hint: 'Divide each score by t, take math.exp, then divide each value by the sum. Round to 2 decimals.',
      solution: [
        'import math',
        'SCORES = [2.0, 1.5, 1.0, 0.5, 0.0]',
        'def probs(scores, t):',
        '    e = [math.exp(s / t) for s in scores]',
        '    return [x / sum(e) for x in e]',
        'for t in (0.2, 1.0, 1.5):',
        '    print(t, round(probs(SCORES, t)[0], 2))  # 0.92 0.43 0.35'
      ].join('\n'),
      lang: 'python'
    }
  },
  'api-keys': {
    quiz: [
      { q: 'Where should PaperKite’s model API key live?', o: ['In the React app’s config file', 'In the mobile app, obfuscated', 'In an environment variable or secret manager on the backend', 'In the README so the team can find it'], a: 2,
        why: 'Anything shipped to a browser or phone can be extracted, and anything in a repo stays in history. Keep keys on the server and read them at start-up.' },
      { q: 'A key was committed to a public repo and the line was deleted an hour later. What now?', o: ['Nothing, it is deleted', 'Rotate: create a new key, deploy it, revoke the old one, then check usage', 'Make the repo private and keep the key', 'Rename the environment variable'], a: 1,
        why: 'The key is still in git history and may already be copied. Only revoking it stops abuse; check usage afterwards.' },
      { q: 'A leaked key makes 40,000 calls at $0.02 each overnight. With a $50 daily spend limit, what is the night’s spend?', o: ['$800', '$400', '$50', '$0'], a: 2,
        why: 'Uncapped it would be 40,000 × $0.02 = $800. The limit stops spending at $50 and the alert tells you to rotate the key.' },
      { q: 'Why use separate keys for dev, staging and production?', o: ['Providers charge less per key', 'A leak or bug in one environment cannot touch the others, and usage is visible per environment', 'Dev keys run faster', 'It removes the need for rotation'], a: 1,
        why: 'Separate keys limit the damage of a leak and give separate usage numbers. You still rotate each key.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>load_key()</code> that reads <code>MODEL_API_KEY</code> from the environment, stops with a clear message if it is missing, and returns a <b>masked</b> version for logs (first 4 characters + "…" + last 2).',
      hint: 'Use os.environ.get. Never print the full key; build the masked string with slices.',
      solution: [
        'import os',
        '',
        'def load_key():',
        '    key = os.environ.get("MODEL_API_KEY")',
        '    if not key:',
        '        raise SystemExit("MODEL_API_KEY is missing")',
        '    return key, key[:4] + "…" + key[-2:]',
        '',
        'os.environ.setdefault("MODEL_API_KEY", "pk-test-1234abcd")  # demo only',
        'key, masked = load_key()',
        'print("using key", masked)  # using key pk-t…cd'
      ].join('\n'),
      lang: 'python'
    }
  }
});
