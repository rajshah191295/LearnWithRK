/* Serverless on AWS track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'event-sources': {
    quiz: [
      { q: 'An API Gateway call to Lambda fails. Who retries it?', o: ['Lambda, twice by default', 'The SQS queue', 'Nobody unless the caller (client) retries', 'EventBridge'], a: 2,
        why: 'API Gateway invokes Lambda synchronously. The error goes back to the caller, and Lambda does not retry sync calls.' },
      { q: 'An S3 upload triggers a function that fails every time. With default settings, how many times does it run in total?', o: ['3 (1 try + 2 retries)', '1', '5', 'Until the event is 14 days old'], a: 0,
        why: 'Async invocations are retried twice by default, so three attempts in total, then the event goes to an on-failure destination if one is set.' },
      { q: 'Which sources use an event source mapping (Lambda polls for you)?', o: ['API Gateway and function URLs', 'S3 and SNS', 'CloudFront and Route 53', 'SQS, Kinesis and DynamoDB Streams'], a: 3,
        why: 'For queues and streams, Lambda runs a poller that reads records and invokes the function with batches.' },
      { q: 'Why must handlers for async and polling sources be safe to run twice?', o: ['Lambda always runs every event twice', 'These sources deliver at least once, so the same event can arrive again after a retry', 'Python functions are always run twice', 'It is only needed for FIFO queues'], a: 1,
        why: 'Retries and at-least-once delivery mean duplicates can happen. Idempotent handlers make them harmless.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshi Books has three triggers: a "place order" API, a "cover image uploaded" S3 event, and a nightly report. For each, write in a few lines: sync, async or polling; who retries; and where failed events should go.',
      hint: 'Ask for each one: does a person wait for the answer? Can it be retried safely? Where will you look when it fails?',
      solution: '# Model answer\n# Place order API  -> sync. The app retries on 5xx with backoff; return clear 4xx for bad input.\n# Cover uploaded   -> async (or S3 -> SQS -> Lambda). Lambda retries 2x; on-failure destination = SQS DLQ + alarm.\n# Nightly report   -> EventBridge schedule (async) starting a Step Functions workflow; Retry/Catch in the workflow,\n#                     failure alert to the team channel.',
      lang: 'python'
    }
  },
  'sqs-batch': {
    quiz: [
      { q: 'A batch of 10 SQS messages has 1 bad message and the handler raises an exception. What happens without partial batch responses?', o: ['Only the bad message returns to the queue', 'The bad message is deleted', 'All 10 messages become visible again and are processed again', 'Lambda moves the batch to the DLQ at once'], a: 2,
        why: 'Raising fails the whole batch, so all 10 come back. The 9 good ones would run again, which can mean double charges.' },
      { q: 'What should the handler return so only m7 is retried?', o: ['{"batchItemFailures": [{"itemIdentifier": "<m7 messageId>"}]}', '{"statusCode": 500}', 'None', '{"retry": ["m7"]}'], a: 0,
        why: 'With ReportBatchItemFailures enabled, return batchItemFailures listing only the failed messageIds. The others are deleted.' },
      { q: 'The function timeout is 30 s. What visibility timeout does AWS recommend for the queue as a starting point?', o: ['30 s', '15 s', '60 s', 'At least 180 s (6 × the function timeout)'], a: 3,
        why: 'Six times the function timeout leaves room for retries by the poller, so a message is not handed out again while still being processed.' },
      { q: 'What does maxReceiveCount = 3 on the redrive policy do?', o: ['Limits the batch size to 3', 'After 3 receives without deletion, SQS moves the message to the dead-letter queue', 'Runs 3 functions in parallel', 'Keeps messages for 3 days'], a: 1,
        why: 'It caps how often a poison message is retried, then parks it in the DLQ for inspection and redrive.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a worker handler for an SQS batch where each body is <code>{"order": id, "amount": n}</code>. Amounts above 50,000 must fail (fraud check). Return the right <code>batchItemFailures</code>, and test it with three records.',
      hint: 'Loop over event["Records"], wrap each one in try/except, and collect messageId of the failures only.',
      solution: 'import json\n\ndef process(order):\n    if order["amount"] > 50_000:\n        raise ValueError("fraud check")\n\ndef handler(event, context=None):\n    failures = []\n    for r in event["Records"]:\n        try:\n            process(json.loads(r["body"]))\n        except Exception:\n            failures.append({"itemIdentifier": r["messageId"]})\n    return {"batchItemFailures": failures}\n\nev = {"Records": [\n  {"messageId": "a1", "body": json.dumps({"order": 1, "amount": 3200})},\n  {"messageId": "a2", "body": json.dumps({"order": 2, "amount": 80000})},\n  {"messageId": "a3", "body": json.dumps({"order": 3, "amount": 1800})}]}\nprint(handler(ev))   # {\'batchItemFailures\': [{\'itemIdentifier\': \'a2\'}]}',
      lang: 'python'
    }
  },
  'sam-template': {
    quiz: [
      { q: 'What does the Transform: AWS::Serverless-2016-10-31 line do?', o: ['It installs the AWS CLI', 'It converts Python code to YAML', 'It tells CloudFormation to expand SAM resource types into standard resources', 'It sets the Region'], a: 2,
        why: 'SAM is a CloudFormation transform: short AWS::Serverless::* types are expanded into full resources at deploy time.' },
      { q: 'Why use !Ref OrdersTable in the function’s environment variables?', o: ['It passes the real, generated table name, so code is not hard-coded per environment', 'It makes the table public', 'It copies the table data into the function', 'It is required for every property'], a: 0,
        why: 'The physical name differs per stack. !Ref passes it at deploy time, so the same template works in dev, staging and production.' },
      { q: 'What does the DynamoDBReadPolicy policy template give the function?', o: ['Full admin access to DynamoDB', 'Read and write on all tables', 'Access to the AWS console', 'Read-only access to the named table'], a: 3,
        why: 'Policy templates are ready-made least-privilege policies. This one allows read actions on the one table you name.' },
      { q: 'Which resource does the HttpApi event add that is easy to forget when writing CloudFormation by hand?', o: ['A VPC', 'A Lambda permission that lets API Gateway invoke the function', 'An S3 bucket', 'A NAT gateway'], a: 1,
        why: 'Without an AWS::Lambda::Permission, API Gateway cannot call the function. SAM creates it for you.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Extend the template: add a <code>CreateOrderFunction</code> for <code>POST /orders</code> that may <b>write</b> to OrdersTable, with a 15-second timeout. Write the YAML block.',
      hint: 'Copy GetOrderFunction, change the handler, the event and the policy template (there is a CRUD policy), and override Timeout.',
      solution: '  CreateOrderFunction:\n    Type: AWS::Serverless::Function\n    Properties:\n      Handler: app.create_order\n      CodeUri: src/\n      Timeout: 15\n      Environment:\n        Variables:\n          TABLE: !Ref OrdersTable\n      Policies:\n        - DynamoDBCrudPolicy:\n            TableName: !Ref OrdersTable\n      Events:\n        CreateOrder:\n          Type: HttpApi\n          Properties:\n            Path: /orders\n            Method: post',
      lang: 'yaml'
    }
  }
});
