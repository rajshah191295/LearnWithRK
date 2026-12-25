/* Serverless on AWS track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lambda-run': {
    quiz: [
      { q: 'Where should you create a database client in a Python Lambda function?', o: ['Inside the handler, so each call gets a fresh client', 'Outside the handler, in the init code that runs once per environment', 'In a separate Lambda function that the handler calls', 'In /tmp, so it is shared by every function in the account'], a: 1,
        why: 'Init code runs once per execution environment and is reused by warm calls. Creating the client in the handler repeats the setup on every request.' },
      { q: 'Two requests arrive at the same moment and no environment is free. What does Lambda do?', o: ['Queues the second request until the first finishes', 'Runs both in the same environment on two threads', 'Rejects the second with an error', 'Creates a second execution environment, adding to concurrency'], a: 3,
        why: 'Each environment handles one request at a time, so Lambda scales out by creating more environments, up to the concurrency limit.' },
      { q: 'A function with 0.5 GB memory runs 120 ms per call, 1,000,000 times a month. How many GB-seconds is that?', o: ['60,000', '120,000', '600', '6,000'], a: 0,
        why: '0.5 GB × 0.12 s × 1,000,000 = 60,000 GB-seconds. At $0.0000166667 that is about $1.00 of compute, plus $0.20 for the requests.' },
      { q: 'A global counter in the function shows different values for different users. Why?', o: ['Python globals are reset on every call', 'Lambda encrypts global variables', 'Each user may hit a different execution environment, each with its own memory', 'The counter is stored in DynamoDB by default'], a: 2,
        why: 'Globals live per environment. Several environments run in parallel and can be removed at any time, so real state belongs in a database.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshi Books’ lookup function uses 1 GB and averages 300 ms. They get 2,000,000 calls a month. Write a short Python function that returns the monthly cost (example prices: $0.0000166667 per GB-second, $0.20 per million requests), then try 512 MB at 320 ms.',
      hint: 'GB-seconds = memory in GB × seconds per call × calls. Add the request charge separately.',
      solution: 'def lambda_cost(mem_gb, ms, calls):\n    gb_s = mem_gb * ms / 1000 * calls\n    return gb_s * 0.0000166667 + calls / 1e6 * 0.20\n\nprint(round(lambda_cost(1.0, 300, 2_000_000), 2))   # 10.4\nprint(round(lambda_cost(0.5, 320, 2_000_000), 2))   # 5.73',
      lang: 'python'
    }
  },
  'api-gateway': {
    quiz: [
      { q: 'A request without a valid token hits an HTTP API with a JWT authorizer. What happens?', o: ['The function runs and must check the token itself', 'The gateway returns 401 and the function is not invoked', 'The gateway returns 429', 'The request is queued until a token arrives'], a: 1,
        why: 'The authorizer runs at the gateway. Unauthenticated calls are rejected with 401 before Lambda runs, so they cost no function time.' },
      { q: 'Your handler does data = event["body"]["qty"] and fails. What is the most likely reason?', o: ['The route key is wrong', 'Lambda strips the body for security', 'qty must be an integer header', 'body is a JSON string and must be parsed with json.loads first'], a: 3,
        why: 'With proxy integration, body arrives as text. Parse it with json.loads before reading fields.' },
      { q: 'With a burst limit of 100, 130 requests arrive in the same instant. How many get 429?', o: ['30', '0', '100', '130'], a: 0,
        why: 'The throttle lets 100 through and rejects the remaining 30 with 429 Too Many Requests, before they reach Lambda.' },
      { q: 'A report takes 4 minutes to build. What is a good API design?', o: ['Raise the API Gateway timeout to 15 minutes', 'Make the client retry until it works', 'Return 202 with a job id, do the work in the background, let the client poll or be notified', 'Split the report into 8 requests of 30 seconds each'], a: 2,
        why: 'API Gateway waits only about 30 seconds by default. Accept the job quickly and run it asynchronously (queue or workflow).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a handler for <code>POST /orders</code> that returns 400 if <code>qty</code> is missing or below 1, 400 if <code>book</code> is empty, and otherwise 201 with the user id from the JWT claims. Test it with a sample event dict.',
      hint: 'Parse the body with json.loads, check fields in order, and always return statusCode, headers and a JSON string body.',
      solution: 'import json\n\ndef respond(code, data):\n    return {"statusCode": code, "headers": {"content-type": "application/json"},\n            "body": json.dumps(data)}\n\ndef handler(event, context=None):\n    data = json.loads(event.get("body") or "{}")\n    if data.get("qty", 0) < 1:\n        return respond(400, {"error": "qty"})\n    if not data.get("book"):\n        return respond(400, {"error": "book"})\n    user = event["requestContext"]["authorizer"]["jwt"]["claims"]["sub"]\n    return respond(201, {"user": user, "book": data["book"], "qty": data["qty"]})\n\nev = {"body": json.dumps({"book": "B-77", "qty": 2}),\n      "requestContext": {"authorizer": {"jwt": {"claims": {"sub": "u-381"}}}}}\nprint(handler(ev)["statusCode"])   # 201',
      lang: 'python'
    }
  },
  'dynamodb-keys': {
    quiz: [
      { q: 'What does the partition key decide?', o: ['The order of items inside a group', 'Which attributes an item must have', 'Where the item is stored; items with the same value are grouped together', 'How long the item is kept'], a: 2,
        why: 'DynamoDB hashes the partition key to place the item. The sort key then orders items inside that group.' },
      { q: 'You need one customer’s December orders. Items use PK = CUST#id and SK = ORDER#yyyy-mm-dd. Which call fits?', o: ['Query with PK = CUST#id and SK begins_with ORDER#2026-12', 'Scan with a filter on the date', 'GetItem with PK = CUST#id', 'Query on SK only'], a: 0,
        why: 'Query reads one partition and narrows by sort key. Because the SK starts with an ISO date, a prefix works like a date range.' },
      { q: 'A Scan with a filter returns 1 item from a table of 7. How many items do you pay to read?', o: ['1', '0, filters are free', '2', '7'], a: 3,
        why: 'Scan reads every item and filters afterwards, so you pay for all 7. On a large table this is slow and costly.' },
      { q: 'The app needs "all orders over ¥4,000 across all customers", which the main key cannot answer. What is the usual answer?', o: ['Run a Scan every time', 'Add a global secondary index with a key that fits this question', 'Create a second table and copy data by hand', 'Make every item’s PK the same'], a: 1,
        why: 'A GSI gives the same items another key, kept in sync by DynamoDB, so the new access pattern can be a Query.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshi Books also needs "all reviews of a book, newest first" and "one review by id". Design PK and SK for review items in the same table and write a small Python <code>query()</code> that answers the first question from a list of dicts.',
      hint: 'Put the book in the PK and something sortable by time in the SK. Sort in reverse for newest first.',
      solution: 'ITEMS = [\n  {"PK": "BOOK#B-77", "SK": "REVIEW#2026-12-01#r1", "stars": 5},\n  {"PK": "BOOK#B-77", "SK": "REVIEW#2026-12-09#r2", "stars": 4},\n  {"PK": "BOOK#B-90", "SK": "REVIEW#2026-12-05#r3", "stars": 3},\n]\n\ndef query(pk, prefix, newest_first=False):\n    hits = [i for i in ITEMS if i["PK"] == pk and i["SK"].startswith(prefix)]\n    return sorted(hits, key=lambda i: i["SK"], reverse=newest_first)\n\nfor r in query("BOOK#B-77", "REVIEW#", newest_first=True):\n    print(r["SK"], r["stars"])\n# One review by id: GetItem needs the full SK, so keep the date in the review id or add a GSI on review id.',
      lang: 'python'
    }
  }
});
