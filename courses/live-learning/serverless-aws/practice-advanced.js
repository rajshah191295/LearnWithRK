/* Serverless on AWS track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'step-functions': {
    quiz: [
      { q: 'A Retry has IntervalSeconds 2, MaxAttempts 3, BackoffRate 2. What are the waits before each retry?', o: ['2 s, 2 s, 2 s', '2 s, 4 s, 8 s', '2 s, 4 s, 6 s', '1 s, 2 s, 4 s'], a: 1,
        why: 'Each wait is the previous one × BackoffRate: 2, 4, 8 seconds, 14 seconds in total.' },
      { q: 'The card is declined (a final error). What should the workflow do?', o: ['Retry 10 times with backoff', 'Ignore it and ship the order', 'Wait one day and try again', 'Catch it and run a compensating step, such as releasing the reserved stock'], a: 3,
        why: 'Retrying a final error wastes time. Catch it, undo the earlier steps (saga), and end in a Fail state with a clear error.' },
      { q: 'What is a saga?', o: ['A business transaction split into steps, each with a compensating action if a later step fails', 'A single database transaction across services', 'A Lambda function that runs for a long time', 'A type of SQS queue'], a: 0,
        why: 'Sagas replace one distributed transaction with local steps plus undo steps, which is how serverless flows stay consistent.' },
      { q: 'You process 50,000 short checks per minute, each under 2 seconds. Which workflow type usually fits?', o: ['Standard, because it keeps a year of history', 'No workflow, use a cron job', 'Express, billed per run and duration, made for high-volume short flows', 'Standard with a Wait state'], a: 2,
        why: 'Express workflows suit high-volume flows up to 5 minutes; Standard suits long-running, auditable flows like orders.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add a booking step to the order flow: <code>BookCourier</code> after ChargeCard. If it fails for good, the customer must be refunded <b>and</b> the stock released. Write the YAML states (Task names and Catch/Next only).',
      hint: 'Compensations run in reverse order: undo the most recent successful step first.',
      solution: '  ChargeCard:\n    Type: Task\n    Resource: arn:aws:states:::lambda:invoke\n    Catch:\n      - ErrorEquals: [States.ALL]\n        Next: ReleaseStock\n    Next: BookCourier\n  BookCourier:\n    Type: Task\n    Resource: arn:aws:states:::lambda:invoke\n    Retry:\n      - ErrorEquals: [CourierBusy]\n        IntervalSeconds: 5\n        MaxAttempts: 2\n        BackoffRate: 2\n    Catch:\n      - ErrorEquals: [States.ALL]\n        Next: RefundCard\n    Next: ShipOrder\n  RefundCard:\n    Type: Task\n    Resource: arn:aws:states:::lambda:invoke\n    Next: ReleaseStock\n  ReleaseStock:\n    Type: Task\n    Resource: arn:aws:states:::lambda:invoke\n    Next: OrderFailed',
      lang: 'yaml'
    }
  },
  'idempotency': {
    quiz: [
      { q: 'A charge succeeds but the function times out before confirming, and the queue retries. Without protection, what does the customer pay for a ¥4,800 order?', o: ['¥4,800', '¥0', '¥9,600', '¥2,400'], a: 2,
        why: 'The retry runs the charge again, so the customer is charged twice: ¥9,600.' },
      { q: 'Which value makes a good idempotency key?', o: ['A random UUID made inside the handler', 'The order id or a key sent by the caller, the same on every retry', 'The current timestamp', 'The Lambda request id'], a: 1,
        why: 'The key must stay the same across retries. A UUID, timestamp or request id changes on every attempt.' },
      { q: 'Why use a conditional write instead of "read the key, then write it if absent"?', o: ['It is cheaper per item', 'It skips encryption', 'It works without a table', 'The check and the write happen atomically, so two concurrent runs cannot both succeed'], a: 3,
        why: 'Read-then-write has a race: both runs can read "absent". The condition is evaluated together with the write on the server.' },
      { q: 'How do you stop the idempotency table from growing forever?', o: ['Store an expiry time in a TTL attribute so DynamoDB deletes old keys', 'Delete the table every night', 'Use a Scan to remove items', 'Keep keys in Lambda memory instead'], a: 0,
        why: 'DynamoDB TTL deletes expired items in the background at no extra cost. 24 hours covers normal retry windows.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A partner sends webhooks with an <code>Idempotency-Key</code> header and retries until it gets a 200. Write a Python handler (with a dict standing in for the table) that sends a welcome email only once per key and returns the same response on repeats.',
      hint: 'Store the key before the side effect with a put-if-absent; on a repeat, return the stored response.',
      solution: 'TABLE, SENT = {}, []\n\ndef put_if_absent(key, item):\n    if key in TABLE:\n        return False\n    TABLE[key] = item\n    return True\n\ndef handler(event):\n    key = "HOOK#" + event["headers"]["Idempotency-Key"]\n    if not put_if_absent(key, {"status": "IN_PROGRESS"}):\n        return TABLE[key].get("response", {"statusCode": 409})\n    SENT.append(event["email"])                      # the side effect\n    TABLE[key] = {"status": "DONE", "response": {"statusCode": 200}}\n    return TABLE[key]["response"]\n\ne = {"headers": {"Idempotency-Key": "k-55"}, "email": "aoi@example.com"}\nprint(handler(e), handler(e), len(SENT))   # 200 twice, then 1 charge',
      lang: 'python'
    }
  },
  'concurrency': {
    quiz: [
      { q: 'A function averages 0.25 s and gets 5,000 requests per second. How many concurrent executions are needed?', o: ['1,250', '5,000', '20,000', '250'], a: 0,
        why: 'Concurrency = requests per second × duration = 5,000 × 0.25 = 1,250, above the default 1,000 per Region.' },
      { q: 'You set reserved concurrency of 100 on checkout, with an account limit of 1,000. What is true?', o: ['Checkout can use up to 1,000', 'Checkout is guaranteed 100 and capped at 100; other functions share 900', 'Every function gets 100', 'Checkout gets 100 warm environments at all times'], a: 1,
        why: 'Reserved concurrency is both a floor and a ceiling. It does not pre-warm environments; that is provisioned concurrency.' },
      { q: 'What is provisioned concurrency for?', o: ['Raising the account limit', 'Capping a noisy function', 'Retrying failed events', 'Keeping environments initialised so calls avoid cold starts, billed while it is on'], a: 3,
        why: 'It removes cold starts for that many environments, so schedule it for peak windows to control cost.' },
      { q: 'Lambda can handle the peak, but the database cannot. What helps most?', o: ['More memory for the function', 'A bigger account limit', 'A queue between the API and the writers, with capped worker concurrency', 'Removing retries everywhere'], a: 2,
        why: 'A queue absorbs the spike and lets workers write at a pace the database can take. Scaling Lambda further would only overload it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A campaign is forecast at 3,200 rps for 20 minutes; the function takes 0.4 s; the account limit is 1,000 and other functions use about 150 at that time. Write a short Python check that prints the needed concurrency, whether it fits, and how much to ask for with a 2× safety margin.',
      hint: 'Need = rps × duration. Compare need + others with the limit. Ask for 2 × (need + others).',
      solution: 'rps, dur, limit, others = 3200, 0.4, 1000, 150\nneed = rps * dur                      # 1280\nprint(need, need + others <= limit)   # 1280.0 False\nprint(int(2 * (need + others)))       # ask for 2860, or buffer writes in SQS',
      lang: 'python'
    }
  }
});
