/* Building with AI APIs track: cheat sheet + mini project (rendered by renderResource in player.js).
 * `client` is a generic, provider-neutral stand-in, not a real SDK. Model tiers and prices are fictional
 * example prices per 1M tokens: small $0.25 in / $1.25 out, medium $3 / $15, large $15 / $75.
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The chat call',
      rows: [
        ['Messages', 'A list of turns, each with a <code>role</code> (user / assistant) and <code>content</code>; you send the whole list every time'],
        ['System prompt', 'Standing instructions: role, tone, rules, output format; keep it stable so it can be cached'],
        ['Response', '<code>text</code>, <code>stop_reason</code> (end / max_tokens / tool_call) and <code>usage</code> (input and output tokens)'],
        ['Tokens', 'Word pieces the model reads and writes; you pay per token, in and out, at different prices'],
        ['Context window', 'Input + output must fit; <code>max_tokens</code> caps the output, not the input'],
        ['Temperature', 'Low (0–0.3) for extraction and classification; higher for ideas and wording variety']
      ]
    },
    {
      h: 'Keys and safety',
      rows: [
        ['Where keys live', 'Server-side environment variable or secret store; never in browser code, mobile apps or git'],
        ['Backend proxy', 'The browser calls your server; your server adds the key, checks the user and the limits'],
        ['One key per env', 'Separate dev / staging / prod keys, so a leak is small and easy to revoke'],
        ['Rotation', 'Plan how to swap a key without downtime; revoke at once on any leak'],
        ['Spend limits', 'Set a budget alert and a hard cap on the provider account and per feature']
      ]
    },
    {
      h: 'Patterns',
      rows: [
        ['Streaming', 'Show tokens as they arrive; time-to-first-token is what users feel'],
        ['Structured output', 'Ask for a JSON schema, parse, validate, retry once with the error, then fail safely'],
        ['Tool loop', 'Model asks for a tool → your code runs it → send the result back → repeat until <code>end</code>; always cap the steps'],
        ['Conversation state', 'The API is stateless: store history per session and trim or summarise old turns'],
        ['Retries', 'Retry 429 and 5xx with exponential backoff + jitter, honour <code>retry-after</code>; never retry a 400']
      ]
    },
    {
      h: 'Cost and speed',
      rows: [
        ['Cost per request', '<code>in_tokens × in_price + out_tokens × out_price</code> (prices per 1M tokens)'],
        ['Example', 'medium tier, 2,000 in + 300 out = 2,000 × $3/1M + 300 × $15/1M = $0.0105'],
        ['Latency', '≈ time to first token + output tokens ÷ tokens per second; short answers are fast answers'],
        ['Prompt caching', 'Put the stable prefix first; cached reads cost a fraction of normal input (terms differ by provider)'],
        ['Batching', 'Non-urgent jobs through a batch API: cheaper, results in hours, match results by your own id'],
        ['Model choice', 'Pick the smallest model that passes your eval; route only the hard requests to a bigger one']
      ]
    },
    {
      h: 'Production',
      rows: [
        ['Log every call', 'Request id, feature, model, tokens, latency, cost, outcome; no raw personal data'],
        ['Evals', 'A fixed set of real cases with a pass mark, run before every prompt or model change'],
        ['Fallbacks', 'Timeout → smaller model → canned reply or a human; a feature flag to turn it off'],
        ['Guards', 'Max steps, <code>max_tokens</code>, per-tenant quotas and a daily budget alert'],
        ['Privacy', 'Send less, mask personal data, know the region, retention and training terms in your contract']
      ]
    }
  ],
  project: {
    title: 'A Safe Support-Reply Drafter',
    intro: 'Build a small command-line tool that drafts replies to support tickets for PaperKite, using a fake client so it runs with no account. It returns structured JSON, masks personal data, retries politely, and logs the cost of every call, so it has the bones of a real production feature.',
    steps: [
      '<b>Run the starter.</b> It has a <code>FakeClient</code> that returns a canned JSON answer and token counts, plus three sample tickets.',
      '<b>Mask first.</b> Before any call, replace email addresses and phone numbers with <code>[EMAIL]</code> and <code>[PHONE]</code> using <code>re</code>.',
      '<b>Ask for JSON.</b> Write a system prompt asking for <code>{"category", "priority", "reply"}</code>; parse it and check the keys and allowed values.',
      '<b>Repair once.</b> If parsing or validation fails, send the error back once; if it fails again, return a safe "needs a human" result.',
      '<b>Retry politely.</b> Wrap the call: retry only on <code>RateLimited</code> or <code>ServerError</code>, at most 3 times, with backoff 1 s, 2 s, 4 s plus jitter.',
      '<b>Log the cost.</b> For each call, log ticket id, model, input and output tokens, latency and cost with the example medium prices ($3 / $15 per 1M).',
      '<b>Add a budget guard.</b> Stop and print a warning when the total cost of the run goes over a limit you choose.'
    ],
    starter: [
      'import json, random, re, time   # random, re, time: for your steps',
      '',
      'PRICE = {"medium": (3.00, 15.00)}   # example $ per 1M tokens: in, out',
      '',
      'class RateLimited(Exception): pass',
      'class ServerError(Exception): pass',
      '',
      'class Usage:',
      '    def __init__(self, i, o):',
      '        self.input_tokens, self.output_tokens = i, o',
      '',
      'class Resp:',
      '    def __init__(self, text, i, o):',
      '        self.text, self.stop_reason = text, "end"',
      '        self.usage = Usage(i, o)',
      '',
      'class FakeClient:',
      '    """A generic stand-in for any chat API, not a real SDK."""',
      '    calls = 0',
      '    def chat(self, model, system, messages, temperature=0, max_tokens=300):',
      '        FakeClient.calls += 1',
      '        if FakeClient.calls % 4 == 0:      # every 4th call is rate-limited',
      '            raise RateLimited("429")',
      '        body = {"category": "billing", "priority": "normal",',
      '                "reply": "Thank you. We will check your invoice today."}',
      '        n_in = sum(len(m["content"]) for m in messages) // 4 + len(system) // 4',
      '        return Resp(json.dumps(body), n_in, 40)',
      '',
      'TICKETS = [',
      '    ("T-101", "I was charged twice. Mail me at ken@example.com"),',
      '    ("T-102", "Login fails after the update. Call 03-1234-5678"),',
      '    ("T-103", "How do I export my data to CSV?"),',
      ']',
      '',
      'client = FakeClient()',
      'for tid, text in TICKETS:',
      '    resp = client.chat("medium", "You draft support replies.",',
      '                       [{"role": "user", "content": text}])',
      '    print(tid, resp.text, resp.usage.input_tokens, resp.usage.output_tokens)'
    ].join('\n'),
    done: [
      'No email address or phone number appears in any message sent to the client',
      'Every result has category, priority and reply, or is marked "needs a human"',
      'A RateLimited error is retried at most 3 times with growing waits, and a 400-style error is not retried',
      'Every call prints one log line with tokens, latency and cost in dollars',
      'The run stops with a warning when the budget limit is reached'
    ],
    stretch: [
      'Add a tool <code>lookup_invoice(ticket_id)</code> and a tool-calling loop capped at 4 steps',
      'Keep a small eval set of 10 tickets with expected categories and print the pass rate',
      'Route short "how do I" tickets to a small model and compare the total cost'
    ]
  }
};
