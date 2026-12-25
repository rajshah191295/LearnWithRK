/* Serverless on AWS track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Quotas and prices are example values as of 2026; check the official AWS documentation.
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Lambda basics',
      rows: [
        ['Execution environment', 'Created on a cold start, reused while warm, one request at a time'],
        ['Init code', 'Runs once per environment: create SDK clients and read config here'],
        ['Limits', 'Timeout up to 15 min · memory 128 MB to 10,240 MB · CPU grows with memory'],
        ['Billing', 'Requests + GB-seconds (memory × duration, per 1 ms); arm64 is cheaper per GB-s'],
        ['Concurrency', 'rps × average duration; default account limit 1,000 per Region (soft quota)']
      ]
    },
    {
      h: 'Ways to invoke',
      rows: [
        ['Synchronous', 'API Gateway, function URLs: the caller waits and retries'],
        ['Asynchronous', 'S3, SNS, EventBridge: Lambda queues, retries 2× by default, then a destination'],
        ['Event source mapping', 'SQS, Kinesis, DynamoDB Streams: Lambda polls and sends batches'],
        ['Partial batch response', 'Return batchItemFailures with only the failed messageIds'],
        ['DLQ / on-failure destination', 'Where events go after the last retry; always add an alarm']
      ]
    },
    {
      h: 'API Gateway',
      rows: [
        ['HTTP API', 'Simple, cheaper: JWT authorizers, Lambda proxy, CORS'],
        ['REST API', 'More features: API keys, usage plans, validation, caching, WAF'],
        ['Proxy response', '{"statusCode": 201, "headers": {...}, "body": "<JSON string>"}'],
        ['401 / 429 / 502', 'No valid token / throttled / bad response from the function'],
        ['Timeout', 'About 30 s by default: return 202 and run long jobs in the background']
      ]
    },
    {
      h: 'DynamoDB',
      rows: [
        ['PK and SK', 'Partition key groups items; sort key orders them and allows ranges'],
        ['GetItem / Query / Scan', 'Full key: one item / one partition by SK / the whole table (avoid)'],
        ['GSI', 'Another key on the same items for a new access pattern'],
        ['Conditional write', 'ConditionExpression such as attribute_not_exists(pk): atomic check and write'],
        ['Limits', 'Item up to 400 KB · one partition ≈ 1,000 writes/s and 3,000 reads/s']
      ]
    },
    {
      h: 'Step Functions and reliability',
      rows: [
        ['Retry', 'ErrorEquals, IntervalSeconds, MaxAttempts, BackoffRate (2, 4, 8 s …)'],
        ['Catch', 'Send final errors to a compensating step (saga), then a Fail state'],
        ['Standard / Express', 'Long, auditable flows / high-volume flows up to 5 minutes'],
        ['Idempotency key', 'Same on every retry (order id); store it before the side effect'],
        ['Backoff with jitter', 'Random waits so clients do not retry at the same moment']
      ]
    },
    {
      h: 'Deploy and operate',
      rows: [
        ['AWS SAM', 'Transform: AWS::Serverless-2016-10-31 · sam build · sam deploy --guided'],
        ['Least privilege', 'Policy templates such as DynamoDBReadPolicy, one table per policy'],
        ['Observability', 'CloudWatch logs, metrics and alarms; X-Ray traces; structured JSON logs'],
        ['Japan', 'Tokyo ap-northeast-1 and Osaka ap-northeast-3 for in-country disaster recovery']
      ]
    }
  ],
  project: {
    title: 'Build a Serverless Order Service (simulated locally)',
    intro: 'Build the core of a small order service for the fictional Hoshi Books, the way it would run on AWS: an API handler, a DynamoDB-style table with keys, an SQS-style worker with partial failures and idempotent payments. Everything runs in plain Python with stand-ins, so you can test the design before you deploy it with SAM.',
    steps: [
      '<b>Table.</b> Write a tiny in-memory table with <code>get_item</code>, <code>query(pk, prefix)</code> and <code>put_if_absent</code> (raise on an existing key).',
      '<b>Keys.</b> Store customers as <code>CUST#id / PROFILE</code> and orders as <code>CUST#id / ORDER#date#id</code>. Add a query for one customer’s orders in a month.',
      '<b>API handler.</b> Write <code>handler(event)</code> for <code>POST /orders</code>: parse the JSON body, validate <code>qty</code> and <code>book</code>, read the user from JWT claims, return 400 or 202.',
      '<b>Queue.</b> On success, append a message to a list that stands in for SQS. Return 202 with the order id at once.',
      '<b>Worker.</b> Write <code>worker(event)</code> that takes a batch of up to 10 records, charges each order, and returns <code>batchItemFailures</code> for the failures only.',
      '<b>Idempotency.</b> Use <code>put_if_absent("PAY#" + order_id)</code> before charging, so a repeated message never charges twice.',
      '<b>Cost.</b> Add a function that estimates the monthly bill for your expected traffic with the example prices.',
      '<b>Template.</b> Write the SAM <code>template.yaml</code> you would deploy: the table, two functions, the HTTP API event, the SQS event and least-privilege policies.'
    ],
    starter: [
      '# Hoshi Books order service: local simulation (standard library only)',
      'import json',
      '',
      'class ConditionFailed(Exception): pass',
      '',
      'TABLE, QUEUE, CHARGES = {}, [], []',
      '',
      'def put_if_absent(pk, sk, item):',
      '    if (pk, sk) in TABLE:',
      '        raise ConditionFailed((pk, sk))',
      '    TABLE[(pk, sk)] = dict(item, PK=pk, SK=sk)',
      '',
      'def query(pk, prefix=""):',
      '    hits = [v for (p, s), v in TABLE.items() if p == pk and s.startswith(prefix)]',
      '    return sorted(hits, key=lambda v: v["SK"])',
      '',
      'def respond(code, data):',
      '    return {"statusCode": code, "headers": {"content-type": "application/json"},',
      '            "body": json.dumps(data)}',
      '',
      'def api_handler(event, context=None):',
      '    # TODO: parse body, validate, store the order, enqueue, return 202',
      '    return respond(501, {"error": "not built yet"})',
      '',
      'def worker(event, context=None):',
      '    failures = []',
      '    # TODO: for each record: idempotent charge; collect failed messageIds',
      '    return {"batchItemFailures": failures}',
      '',
      'print(api_handler({"body": "{}"})["statusCode"])'
    ].join('\n'),
    done: [
      'A valid order returns 202, an invalid one 400 with a clear error field',
      'query("CUST#u-381", "ORDER#2026-12") returns only that customer’s December orders, sorted by date',
      'A batch with one failing record returns exactly one itemIdentifier',
      'Running the worker twice on the same batch leaves exactly one charge per order',
      'The cost function prints a monthly estimate for your traffic numbers',
      'template.yaml uses !Ref for the table and a read or CRUD policy per function'
    ],
    stretch: [
      'Model the order flow as a Step Functions definition with Retry and a compensating step.',
      'Add a TTL value to idempotency items and a function that removes expired ones.',
      'Deploy the template with sam deploy to a test account and run the same tests against it.'
    ]
  }
};
