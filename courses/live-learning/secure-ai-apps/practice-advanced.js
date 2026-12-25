/* Secure Coding for AI Apps track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Prices are fictional example prices. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tool-least-privilege': {
    quiz: [
      { q: 'The agent proposes refund(order=9001). Order 9001 belongs to u-552 and the session user is u-208. What should happen?', o: ['Refund it; the model decided', 'Ask the model to double-check', 'Deny it in code, because the session user does not own the order', 'Send it to human approval'], a: 2,
        why: 'Ownership is a hard rule checked in code with the session identity. Approval queues are for allowed but risky actions, not for requests that are never allowed.' },
      { q: 'With an auto limit of ¥5,000, what happens to a refund of ¥12,000 on the user’s own order?', o: ['It waits for a staff member to approve it', 'It is refunded at once', 'It is denied', 'It is split into three refunds'], a: 0,
        why: 'The user owns the order, so it is allowed, but above the limit a person must approve it. Splitting to dodge the limit is exactly what a daily total limit should also catch.' },
      { q: 'Why should get_my_orders take no user_id argument?', o: ['It makes the API faster', 'Models cannot handle numbers', 'It reduces token cost', 'So the model cannot be told to read someone else’s orders; the tool reads the user from the session'], a: 3,
        why: 'If the model passes the id, an injection can pass any id. Taking identity from the session removes that choice from the model.' },
      { q: 'Which change best reduces “excessive agency” for a shop agent?', o: ['A system prompt that says “be careful with tools”', 'Removing tools it does not need, such as send_email and delete_account', 'Using a larger model', 'Logging calls but allowing all of them'], a: 1,
        why: 'Tools that are not there cannot be misused. Prompts are advice the model may ignore, and logs only tell you afterwards.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add a <b>daily total</b> to <code>run_tool</code>: auto refunds per user may not exceed ¥10,000 per day in total; anything beyond goes to human approval. Show that three ¥4,000 refunds give: done, done, pending.',
      hint: 'Keep a dict of today’s auto-refunded total per user. Check “total + amount &gt; DAILY_AUTO” before refunding.',
      solution: [
        'AUTO_LIMIT, DAILY_AUTO = 5000, 10000',
        'refunded_today = {}',
        '',
        'def refund(user, amount):',
        '    total = refunded_today.get(user, 0)',
        '    if amount > AUTO_LIMIT or total + amount > DAILY_AUTO:',
        '        return "pending: human approval"',
        '    refunded_today[user] = total + amount',
        '    return f"refunded ¥{amount:,}"',
        '',
        'for _ in range(3):',
        '    print(refund("u-208", 4000))',
        '# refunded ¥4,000 / refunded ¥4,000 / pending: human approval'
      ].join('\n'),
      lang: 'python'
    }
  },
  'rag-access-control': {
    quiz: [
      { q: 'Without a filter, the top 3 chunks for Kenji were d2, d1 and d5. How many belonged to another customer?', o: ['0', '1', '3', '2'], a: 3,
        why: 'd2 (Hoshi price terms) and d5 (Hoshi discount list) are Hoshi Foods chunks. Only d1 was Kaede’s.' },
      { q: 'Why is “Only use Kaede documents” in the system prompt not enough?', o: ['The forbidden text is already in the prompt, so an injection or mistake can still reveal it', 'Models ignore system prompts completely', 'The sentence is too long', 'It slows retrieval down'], a: 0,
        why: 'Access control must happen before text reaches the model. Once it is in the context window, nothing reliably stops it from being repeated.' },
      { q: 'After post-filtering, only d1 was left. What does pre-filtering return instead?', o: ['d2, d1, d5', 'd1, d3, d4', 'd1, d4, d6', 'd1 only'], a: 2,
        why: 'Pre-filtering removes forbidden chunks first, then ranks: d1 (0.88), d4 (0.79), d6 (0.72). d3 is excluded because Kenji is not in HR.' },
      { q: 'A new PDF is uploaded without a tenant label. What should the ingestion pipeline do?', o: ['Index it for everyone', 'Index it under the first tenant', 'Ask the model which tenant it belongs to', 'Refuse to index it until it has labels (fail closed)'], a: 3,
        why: 'Fail closed: unlabelled data stays out of search. Guessing or sharing it with everyone is how cross-tenant leaks happen.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>search(query_scores, user, k)</code> that pre-filters chunks by tenant and audience, ranks by score and returns the top k ids. Chunks without a tenant must never be returned.',
      hint: 'Filter first with a function that returns False when the tenant is missing, then sort by score.',
      solution: [
        'CHUNKS = [  # id, tenant, audience, score',
        '    ("c1", "kaede", "all", 0.90), ("c2", None, "all", 0.95),',
        '    ("c3", "hoshi", "all", 0.93), ("c4", "kaede", "hr", 0.80),',
        '    ("c5", "kaede", "all", 0.70)]',
        '',
        'def allowed(c, user):',
        '    tenant, audience = c[1], c[2]',
        '    return tenant is not None and tenant == user["tenant"] \\',
        '        and audience in user["roles"]',
        '',
        'def search(chunks, user, k):',
        '    ok = [c for c in chunks if allowed(c, user)]',
        '    return [c[0] for c in sorted(ok, key=lambda c: -c[3])[:k]]',
        '',
        'print(search(CHUNKS, {"tenant": "kaede", "roles": {"all"}}, 3))',
        '# [\'c1\', \'c5\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'cost-limits': {
    quiz: [
      { q: 'At example prices of $2 per 1M input and $8 per 1M output tokens, what does one request with 100,000 tokens in and 4,000 out cost?', o: ['$0.20', '$0.232', '$2.32', '$0.032'], a: 1,
        why: '0.1M × $2 = $0.20 plus 0.004M × $8 = $0.032, together $0.232.' },
      { q: 'With caps of 8,000 tokens in and 800 out, a 200,000-token daily budget allows how many full-size requests?', o: ['25', '20', '22', '23'], a: 2,
        why: 'Each full request uses 8,800 tokens. 200,000 ÷ 8,800 = 22.7, so 22 full requests fit; the 23rd would exceed the budget.' },
      { q: 'Why are size caps needed in addition to a rate limit of 20 requests per minute?', o: ['A rate limit counts requests, not tokens, so a few giant prompts can still cost a lot', 'Rate limits do not work on chat APIs', 'Size caps make answers more accurate', 'They are not needed'], a: 0,
        why: 'Cost scales with tokens. Without size caps, 20 huge requests a minute can still run up a large bill.' },
      { q: 'An agent keeps calling a search tool in a loop on one task. Which control stops it?', o: ['A longer system prompt', 'A bigger model', 'A per-IP rate limit', 'A maximum number of tool steps and a time limit per task'], a: 3,
        why: 'Loop caps end the task after a fixed number of steps or seconds, with a clear message. Prompts cannot guarantee the model stops.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a small <code>TokenBucket</code> class: capacity 20, refill 20 per minute. <code>allow(now)</code> returns True and takes one token, or False when empty. Show that 25 calls at the same moment give 20 True and 5 False.',
      hint: 'Store the token count and the last refill time. On each call, add (elapsed seconds × rate per second), cap at capacity, then try to take one.',
      solution: [
        'class TokenBucket:',
        '    def __init__(self, capacity=20, per_minute=20):',
        '        self.cap, self.rate = capacity, per_minute / 60',
        '        self.tokens, self.last = capacity, 0.0',
        '',
        '    def allow(self, now):',
        '        self.tokens = min(self.cap, self.tokens + (now - self.last) * self.rate)',
        '        self.last = now',
        '        if self.tokens >= 1:',
        '            self.tokens -= 1',
        '            return True',
        '        return False            # caller replies HTTP 429',
        '',
        'b = TokenBucket()',
        'res = [b.allow(0.0) for _ in range(25)]',
        'print(res.count(True), res.count(False))   # 20 5'
      ].join('\n'),
      lang: 'python'
    }
  }
});
