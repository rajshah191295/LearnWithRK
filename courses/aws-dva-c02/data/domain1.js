/* Domain 1: Development with AWS Services (32%). All explanations, scenarios and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d1"] = {
  "id": "d1",
  "number": 1,
  "title": "Development with AWS Services",
  "weight": 32,
  "summary": "The largest domain on the exam. It tests whether you can write application code that uses AWS services well: decoupling components with queues, topics and event buses, calling AWS APIs safely from the SDK, exposing functionality through API Gateway and building on AWS Lambda. It also covers choosing and using data stores, especially DynamoDB key design, capacity maths and operations, plus S3 and caching patterns. Expect code-level scenarios where the right answer is the one that is reliable, scalable and needs the least custom code.",
  "objectives": [
    "Decouple components with SQS, SNS, EventBridge and Step Functions, and pick the right one for a scenario.",
    "Call AWS APIs from code using the credential provider chain, retries with backoff, pagination and idempotency.",
    "Build REST, HTTP and WebSocket APIs with API Gateway and diagnose common integration errors.",
    "Configure Lambda functions for memory, timeout, storage, networking and fast starts.",
    "Choose between synchronous, asynchronous and poll-based Lambda invocation and handle failures and concurrency.",
    "Design DynamoDB tables and indexes that avoid hot partitions, and calculate read and write capacity.",
    "Use DynamoDB Query, conditional writes, transactions, batch operations, TTL, Streams and DAX correctly.",
    "Use S3 presigned URLs, multipart upload and event notifications, and apply caching strategies with ElastiCache."
  ],
  "tasks": [
    {
      "id": "1.1",
      "title": "Write code for applications that run on AWS",
      "lessons": [
        {
          "id": "1.1.1",
          "skill": "Decouple application components with SQS, SNS, EventBridge and Step Functions and choose the right messaging pattern.",
          "title": "Event-driven architecture and messaging",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Tightly coupled code calls the next component directly and waits. **Loosely coupled** code hands work to a queue, topic or event bus and moves on, so each part can scale, fail and be deployed on its own. Most DVA-C02 messaging questions come down to one choice: **queue** (one consumer group pulls work), **topic** (push a copy to many subscribers), **event bus** (route events by content to many targets) or **workflow** (coordinate steps with state)." },
            { "type": "table", "headers": ["Service", "Model", "Reach for it when"], "rows": [
              ["Amazon SQS", "Pull-based queue; consumers poll", "You need to buffer work, absorb spikes or retry failed processing"],
              ["Amazon SNS", "Push-based pub/sub topic", "One message must go to many subscribers at once (fan-out)"],
              ["Amazon EventBridge", "Event bus with content-based rules", "You route events from AWS services, SaaS apps or your own code to many targets, or run schedules"],
              ["AWS Step Functions", "State machine workflow", "Several steps need ordering, branching, retries, waits or human approval"]
            ] },
            { "type": "h", "text": "Amazon SQS essentials" },
            { "type": "ul", "items": [
              "**Standard queues** give nearly unlimited throughput, at-least-once delivery and best-effort ordering, so consumers must be **idempotent**.",
              "**FIFO queues** keep strict order within a **message group ID** and remove duplicates using a **deduplication ID** (or content-based deduplication) inside a 5-minute window.",
              "**Visibility timeout** (default 30 seconds, up to 12 hours) hides a received message from other consumers; set it longer than your processing time or the message is processed twice. Extend it in code with ChangeMessageVisibility.",
              "**Long polling** (ReceiveMessageWaitTimeSeconds up to 20 seconds) cuts empty responses and cost compared with short polling.",
              "A **dead-letter queue (DLQ)** catches messages that fail more than maxReceiveCount times so one bad message does not block processing. A FIFO queue needs a FIFO DLQ."
            ] },
            { "type": "h", "text": "SNS, EventBridge and Step Functions" },
            { "type": "ul", "items": [
              "**SNS fan-out**: publish once to a topic subscribed by several SQS queues, Lambda functions or HTTPS endpoints. **Subscription filter policies** let each subscriber receive only the messages it cares about.",
              "**EventBridge rules** match event patterns (source, detail-type, fields in detail) and send to targets such as Lambda, SQS or Step Functions. Use custom event buses for your own events and **EventBridge Scheduler** or scheduled rules for cron-style jobs.",
              "**Step Functions Standard** workflows run up to one year with exactly-once step execution and full history; **Express** workflows run up to five minutes at very high volume and lower cost.",
              "Step Functions states support **Retry** (with interval, backoff rate and max attempts) and **Catch** (route to a fallback state), so you do not write retry loops yourself."
            ] },
            { "type": "callout", "kind": "tip", "title": "Synchronous or asynchronous?", "text": "If the caller needs the answer right now (a user waiting for a price), call synchronously. If the work can finish later (resize an image, send an email), put it on a queue or bus and return immediately. Exam answers that add a queue between a fast producer and a slow consumer are usually right." },
            { "type": "scenario", "situation": "An order service publishes each new order. The billing, shipping and analytics teams each need every order, and shipping only wants orders where country is US. Each team must be able to process at its own pace.", "question": "What design fits with the least custom code?", "answer": "Publish to an **SNS topic** with one **SQS queue per team** subscribed (fan-out). Add a **filter policy** on the shipping subscription for country US. Each queue buffers messages so every team consumes at its own pace and retries independently." }
          ],
          "keyTerms": [
            { "term": "Visibility timeout", "def": "The period during which a received SQS message is hidden from other consumers while it is being processed." },
            { "term": "Message group ID", "def": "The FIFO queue attribute that defines which messages must be processed in strict order." },
            { "term": "Dead-letter queue", "def": "A queue that receives messages that could not be processed successfully after a set number of attempts." },
            { "term": "Fan-out", "def": "Sending one published message to many subscribers, typically SNS to several SQS queues." },
            { "term": "Filter policy", "def": "A JSON policy on an SNS subscription that delivers only messages whose attributes or body match." },
            { "term": "Express workflow", "def": "A Step Functions workflow type for short (up to five minutes), high-volume event processing." }
          ],
          "examTips": [
            "Duplicate processing in SQS usually means the visibility timeout is shorter than the processing time.",
            "Strict ordering plus no duplicates points to a FIFO queue; ordering per customer means use the customer ID as the message group ID.",
            "Many empty ReceiveMessage responses and high cost point to enabling long polling.",
            "Routing events by content from many sources, or reacting to AWS service events, points to EventBridge.",
            "Multi-step processes with retries, branching and waits point to Step Functions rather than chained Lambda calls."
          ],
          "sources": [
            { "title": "Amazon SQS Developer Guide", "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" },
            { "title": "What is Amazon EventBridge?", "url": "https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html" },
            { "title": "What is AWS Step Functions?", "url": "https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html" }
          ]
        },
        {
          "id": "1.1.2",
          "skill": "Call AWS services from application code securely and resiliently with the AWS SDK.",
          "title": "Calling AWS from code with the SDK",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "Every AWS SDK signs requests with credentials it finds through the **default credential provider chain**. The secure pattern is simple: **never hard-code access keys**. Let the SDK pick up temporary credentials from the role attached to the compute that runs your code." },
            { "type": "table", "headers": ["Where the code runs", "Where credentials come from"], "rows": [
              ["Developer laptop", "Shared config and credentials files, a named profile or IAM Identity Center sign-in"],
              ["Amazon EC2", "The instance profile (IAM role) through the instance metadata service"],
              ["AWS Lambda", "The function's execution role, exposed as environment variables by the runtime"],
              ["Amazon ECS task", "The task role through the container credentials endpoint"],
              ["CI or another account", "STS AssumeRole or web identity federation for temporary credentials"]
            ] },
            { "type": "h", "text": "Handling errors and throttling" },
            { "type": "ul", "items": [
              "Retry **throttling and transient errors** (ThrottlingException, ProvisionedThroughputExceededException, HTTP 429, 500, 503) with **exponential backoff and jitter**. The SDKs already do this; tune the retry mode (standard or adaptive) and max attempts instead of writing your own loop.",
              "Do not retry **client errors** such as AccessDeniedException or ValidationException; fix the request or permissions.",
              "Use **idempotency tokens** (for example ClientToken or ClientRequestToken) on create-style calls so a retried request does not create a second resource.",
              "List calls return pages. Use **paginators** or loop on NextToken (or LastEvaluatedKey in DynamoDB) until no token is returned.",
              "Use **waiters** (for example waiting until a table exists or an object is present) instead of polling in a custom sleep loop."
            ] },
            { "type": "h", "text": "Design for the cloud" },
            { "type": "ol", "items": [
              "Keep the app **stateless**: store sessions and files in DynamoDB, ElastiCache or S3, not on local disk, so any instance can serve any request.",
              "Read configuration such as Region, table names and endpoints from **environment variables or Parameter Store**, not from code.",
              "Create SDK clients once and reuse them; set the **Region** explicitly so calls go to the right endpoint."
            ] },
            { "type": "callout", "kind": "warning", "title": "Keys in code are always wrong", "text": "An answer that stores an access key and secret in source code, a config file in the repo or an AMI is never the best choice. Prefer roles; if a secret is truly needed, fetch it from Secrets Manager at runtime." },
            { "type": "scenario", "situation": "A batch job on EC2 writes thousands of items to DynamoDB at night and sometimes fails with ProvisionedThroughputExceededException. The developer wrapped calls in a loop that retries immediately.", "question": "What should the developer change?", "answer": "Remove the tight retry loop and rely on the SDK's **exponential backoff with jitter** (raise max attempts or use adaptive retry mode). Immediate retries add load and keep the table throttled. If throttling persists, raise capacity or switch the table to on-demand." }
          ],
          "keyTerms": [
            { "term": "Credential provider chain", "def": "The ordered list of places an SDK searches for credentials, ending with the role of the compute environment." },
            { "term": "Exponential backoff", "def": "Waiting progressively longer between retries, usually with random jitter to spread out clients." },
            { "term": "Idempotency token", "def": "A unique value sent with a request so that repeating it has no extra effect." },
            { "term": "Paginator", "def": "An SDK helper that automatically follows next-page tokens across a large result set." },
            { "term": "Waiter", "def": "An SDK helper that polls until a resource reaches a desired state or times out." }
          ],
          "examTips": [
            "Throttling or 5xx errors: retry with exponential backoff and jitter; 4xx permission or validation errors: do not retry.",
            "Missing results from a list or query call usually means the code ignored the pagination token.",
            "Credentials on EC2, Lambda or ECS always come from a role; an answer with embedded access keys is a trap.",
            "Duplicate resources after network retries point to using an idempotency or client token."
          ],
          "sources": [
            { "title": "AWS SDKs and Tools: retry behavior", "url": "https://docs.aws.amazon.com/sdkref/latest/guide/feature-retry-behavior.html" },
            { "title": "AWS SDKs and Tools: standardized credential providers", "url": "https://docs.aws.amazon.com/sdkref/latest/guide/standardized-credentials.html" }
          ]
        },
        {
          "id": "1.1.3",
          "skill": "Build, configure and troubleshoot APIs with Amazon API Gateway in front of Lambda and other backends.",
          "title": "Building APIs with Amazon API Gateway",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "Amazon API Gateway is the managed front door for your backends. It handles routing, authorization, throttling and stages, so your Lambda functions or services only handle business logic. Know the **three API types** and the **two integration styles** cold." },
            { "type": "table", "headers": ["API type", "Strengths", "Typical use"], "rows": [
              ["REST API", "Most features: API keys and usage plans, caching, request validation, mapping templates, AWS WAF, canary releases", "Public or partner APIs needing full control"],
              ["HTTP API", "Lower cost and latency, built-in JWT authorizers, simple CORS", "Simple Lambda or HTTP proxies"],
              ["WebSocket API", "Persistent two-way connections with $connect, $disconnect and custom routes", "Chat, live dashboards, notifications"]
            ] },
            { "type": "h", "text": "Integrations, stages and deployment" },
            { "type": "ul", "items": [
              "**Lambda proxy integration** passes the whole request to Lambda; the function must return an object with statusCode, headers and body. A malformed response gives the client a **502 Bad Gateway**.",
              "**Non-proxy (custom) integration** uses **mapping templates** (Velocity) to reshape requests and responses, so the backend can keep its own format.",
              "Changes to a REST API are not live until you **deploy** it to a **stage** (dev, test, prod). Each stage has its own settings, logs and URL.",
              "**Stage variables** act like environment variables for a stage, for example pointing prod at a Lambda alias named prod and dev at the alias named dev.",
              "**Usage plans and API keys** set per-client throttling and quotas; API keys identify clients but are not a security control on their own."
            ] },
            { "type": "h", "text": "Common errors and limits" },
            { "type": "table", "headers": ["Symptom", "Likely cause"], "rows": [
              ["Browser blocks the response with a CORS error","CORS not enabled or OPTIONS preflight missing headers such as Access-Control-Allow-Origin"],
              ["429 Too Many Requests", "Stage, method or usage plan throttling limit exceeded"],
              ["502 Bad Gateway", "Lambda proxy response in the wrong format, or the function threw an error"],
              ["504 Gateway Timeout", "Integration took longer than the integration timeout (29 seconds by default)"]
            ] },
            { "type": "callout", "kind": "tip", "title": "Caching", "text": "REST APIs can cache responses per stage (TTL default 300 seconds, up to 3600). Clients can bypass the cache with a Cache-Control: max-age=0 header, so require authorization for cache invalidation." },
            { "type": "scenario", "situation": "A developer adds a new resource and method to a REST API in the console and tests it successfully in the console test pane, but calls to the prod URL return 403 Missing Authentication Token for that path.", "question": "What is the most likely fix?", "answer": "**Deploy the API to the prod stage.** Console changes are saved to the API definition but are not live on a stage until a deployment is created; the unknown path returns a 403 until then." }
          ],
          "keyTerms": [
            { "term": "Lambda proxy integration", "def": "An integration that sends the full HTTP request to Lambda and expects a response with statusCode, headers and body." },
            { "term": "Mapping template", "def": "A Velocity script that transforms requests or responses in a non-proxy integration." },
            { "term": "Stage", "def": "A named, deployed snapshot of an API with its own URL and settings." },
            { "term": "Stage variable", "def": "A name-value pair on a stage used to change behavior such as which Lambda alias is called." },
            { "term": "Usage plan", "def": "A REST API feature that applies throttling and quotas to clients identified by API keys." }
          ],
          "examTips": [
            "502 means the backend replied badly (often a wrong proxy response shape); 504 means it replied too slowly.",
            "Changes not visible on the live URL: the API was not redeployed to the stage.",
            "Per-customer request limits and quotas point to usage plans with API keys on a REST API.",
            "Lowest cost simple Lambda proxy with JWT auth points to an HTTP API; caching, request validation or WAF points to a REST API."
          ],
          "sources": [
            { "title": "What is Amazon API Gateway?", "url": "https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html" },
            { "title": "Choose between REST APIs and HTTP APIs", "url": "https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-vs-rest.html" }
          ]
        }
      ]
    },
    {
      "id": "1.2",
      "title": "Write code for AWS Lambda",
      "lessons": [
        {
          "id": "1.2.1",
          "skill": "Configure a Lambda function's code structure, resources, networking and start-up behavior.",
          "title": "Lambda execution model and configuration",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "A Lambda function runs your **handler** inside an **execution environment**. The first request creates the environment and runs your initialization code (a **cold start**); later requests reuse the warm environment. Code placed **outside the handler** runs once per environment, so that is where you create SDK clients and database connections." },
            { "type": "table", "headers": ["Setting", "Range or limit", "Notes"], "rows": [
              ["Memory", "128 MB to 10,240 MB", "CPU and network scale with memory, so more memory can make code faster and sometimes cheaper"],
              ["Timeout", "Up to 900 seconds (15 minutes)", "Longer jobs belong in Step Functions, ECS or AWS Batch"],
              ["Ephemeral storage (/tmp)", "512 MB to 10,240 MB", "Scratch space that may persist between warm invocations but is never guaranteed"],
              ["Environment variables", "4 KB total", "Encrypted at rest with KMS; keep secrets in Secrets Manager instead"],
              ["Deployment package", "50 MB zipped direct upload, 250 MB unzipped with layers; 10 GB container image", "Use S3 for larger zip uploads, or a container image"],
              ["Layers", "Up to 5 per function", "Share libraries and runtimes across functions"]
            ] },
            { "type": "h", "text": "Permissions and networking" },
            { "type": "ul", "items": [
              "The **execution role** defines what the function can call (for example DynamoDB, S3, CloudWatch Logs). The **resource-based policy** defines who can invoke the function.",
              "Attaching a function to a **VPC** lets it reach private resources such as RDS. Lambda uses Hyperplane **ENIs** in your subnets, and the role needs permissions to manage them (AWSLambdaVPCAccessExecutionRole).",
              "A VPC-attached function has **no internet access** by default, even in a public subnet. Add a **NAT gateway** route from private subnets, or use **VPC endpoints** to reach AWS services privately."
            ] },
            { "type": "h", "text": "Reducing cold starts" },
            { "type": "ol", "items": [
              "Keep packages small and initialize only what you need.",
              "Use **SnapStart** (Java, Python and .NET runtimes) to restore from a cached snapshot of the initialized environment.",
              "Use **provisioned concurrency** for predictable low latency at a fixed cost.",
              "Raise memory to give initialization more CPU."
            ] },
            { "type": "callout", "kind": "warning", "title": "Do not keep state in the environment", "text": "Global variables and /tmp can survive between invocations of the same environment, which is great for caching connections, but different requests may land on different environments. Never rely on them for user data." },
            { "type": "scenario", "situation": "A Lambda function opens a new connection to a database on every invocation and takes 900 ms, most of it connecting. Under load the database runs out of connections.", "question": "What should the developer do first?", "answer": "Move connection creation **outside the handler** so warm invocations reuse it, and put **RDS Proxy** in front of the database to pool connections across many concurrent environments." }
          ],
          "keyTerms": [
            { "term": "Handler", "def": "The function in your code that Lambda calls for each event." },
            { "term": "Cold start", "def": "The extra latency when Lambda creates a new execution environment and runs initialization code." },
            { "term": "Execution role", "def": "The IAM role a Lambda function assumes to call other AWS services." },
            { "term": "Lambda layer", "def": "A zip archive of libraries or other content that can be shared across functions." },
            { "term": "SnapStart", "def": "A feature that snapshots an initialized execution environment and restores it to cut start-up time." }
          ],
          "examTips": [
            "Slow CPU-bound function: increase memory, because CPU is allocated in proportion to memory.",
            "Function in a VPC cannot call a public API: add a NAT gateway (or a VPC endpoint for AWS services).",
            "Work longer than 15 minutes does not fit Lambda; split it or use Step Functions or containers.",
            "Reuse SDK clients and connections by initializing them outside the handler."
          ],
          "sources": [
            { "title": "Lambda quotas", "url": "https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html" },
            { "title": "Best practices for working with AWS Lambda functions", "url": "https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html" }
          ]
        },
        {
          "id": "1.2.2",
          "skill": "Choose the right Lambda invocation model, handle failures for each and manage concurrency.",
          "title": "Lambda invocation, event sources and concurrency",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "How Lambda is invoked decides **who retries** and **where failures go**. There are three models, and many exam questions are really asking which one applies." },
            { "type": "table", "headers": ["Model", "Examples", "Error handling"], "rows": [
              ["Synchronous", "API Gateway, ALB, function URLs, SDK Invoke with RequestResponse", "Caller gets the error and decides whether to retry"],
              ["Asynchronous", "S3 events, SNS, EventBridge, SDK Invoke with Event", "Lambda queues the event and retries twice by default; then sends it to an on-failure destination or DLQ"],
              ["Event source mapping (poll-based)", "SQS, Kinesis Data Streams, DynamoDB Streams, Amazon MSK", "Lambda polls and retries the batch; behavior depends on the source"]
            ] },
            { "type": "h", "text": "Failures by source" },
            { "type": "ul", "items": [
              "For async invocations, configure **destinations** (on success and on failure to SQS, SNS, Lambda or EventBridge). Destinations include the error and context, so they are preferred over a plain DLQ. Tune maximum retry attempts (0 to 2) and maximum event age.",
              "For **SQS**, a failed batch becomes visible again after the visibility timeout; set a DLQ on the source queue. Return **ReportBatchItemFailures** (partial batch response) so only the failed messages are retried.",
              "For **Kinesis and DynamoDB Streams**, a failed batch blocks its shard until it succeeds or expires. Use **BisectBatchOnFunctionError**, a maximum retry count, maximum record age and an on-failure destination to move past poison records."
            ] },
            { "type": "h", "text": "Concurrency" },
            { "type": "ul", "items": [
              "Concurrency is the number of requests running at the same time. The default account quota is 1,000 per Region (can be raised).",
              "**Reserved concurrency** guarantees a function a share of the pool and also caps it; setting it to 0 stops all invocations.",
              "**Provisioned concurrency** keeps environments initialized to remove cold starts; it is set on a version or alias and costs extra.",
              "When limits are hit, synchronous callers get **429 TooManyRequestsException**; async events are retried automatically for up to six hours."
            ] },
            { "type": "callout", "kind": "tip", "title": "Function URLs", "text": "A **Lambda function URL** gives a function its own HTTPS endpoint with auth type AWS_IAM or NONE, plus CORS settings. Use it for simple webhooks; choose API Gateway when you need usage plans, request validation or custom authorizers." },
            { "type": "scenario", "situation": "A function processes SQS batches of 10 messages. When one message is malformed the whole batch fails, and the nine good messages are processed again and again.", "question": "How should the developer fix this with minimal code?", "answer": "Enable **ReportBatchItemFailures** on the event source mapping and return the IDs of only the failed messages in batchItemFailures. Configure a **DLQ** with a maxReceiveCount on the queue so the malformed message is moved aside after a few attempts." }
          ],
          "keyTerms": [
            { "term": "Event source mapping", "def": "A Lambda resource that polls a stream or queue and invokes the function with batches of records." },
            { "term": "Lambda destination", "def": "A target that receives the result of an asynchronous invocation on success or failure." },
            { "term": "Partial batch response", "def": "Returning only the failed item IDs so Lambda retries just those records (ReportBatchItemFailures)." },
            { "term": "Reserved concurrency", "def": "A concurrency limit that both guarantees and caps how many instances of a function can run." },
            { "term": "Provisioned concurrency", "def": "Pre-initialized execution environments that respond without cold starts." },
            { "term": "Function URL", "def": "A dedicated HTTPS endpoint for a single Lambda function." }
          ],
          "examTips": [
            "Async invocation failures with full context: use on-failure destinations rather than a DLQ.",
            "One bad record blocking a Kinesis shard: bisect batch, max retries and an on-failure destination.",
            "One function starving others of concurrency: set reserved concurrency on it; cold-start latency: provisioned concurrency.",
            "429 TooManyRequestsException from Invoke means concurrency throttling."
          ],
          "sources": [
            { "title": "Understanding Lambda function invocation methods", "url": "https://docs.aws.amazon.com/lambda/latest/dg/lambda-invocation.html" },
            { "title": "Understanding Lambda function scaling (concurrency)", "url": "https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html" },
            { "title": "Using Lambda with Amazon SQS", "url": "https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html" }
          ]
        }
      ]
    },
    {
      "id": "1.3",
      "title": "Use data stores in application development",
      "lessons": [
        {
          "id": "1.3.1",
          "skill": "Design DynamoDB keys, indexes and capacity to fit an application's access patterns.",
          "title": "DynamoDB data modeling",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Amazon DynamoDB is a key-value and document database that delivers single-digit millisecond performance at any scale, but only if you design around your **access patterns**. Every item is found by its **primary key**: a **partition key** alone, or a partition key plus a **sort key**." },
            { "type": "h", "text": "Choosing keys" },
            { "type": "ul", "items": [
              "The partition key is hashed to pick a physical partition. Use a **high-cardinality** value (user ID, order ID) so traffic spreads evenly.",
              "A low-cardinality key (status, date, country) creates **hot partitions** that throttle even when the table has spare capacity. Add a random or calculated suffix (write sharding) if you must spread one hot value.",
              "A **sort key** groups related items under one partition key and supports range queries such as begins_with or between (for example all orders for a customer in March).",
              "Maximum item size is **400 KB**. Store large objects in S3 and keep the S3 key in the item."
            ] },
            { "type": "table", "headers": ["", "Local secondary index (LSI)", "Global secondary index (GSI)"], "rows": [
              ["Keys", "Same partition key, different sort key", "Any partition key and optional sort key"],
              ["When created", "Only when the table is created", "Any time"],
              ["Consistency", "Strongly or eventually consistent reads", "Eventually consistent reads only"],
              ["Capacity", "Shares the table's capacity", "Has its own capacity; GSI throttling can throttle table writes"],
              ["Limit", "5 per table; 10 GB per partition key value", "20 per table by default"]
            ] },
            { "type": "h", "text": "Capacity maths" },
            { "type": "ul", "items": [
              "**1 RCU** = one strongly consistent read per second of up to 4 KB, or **two eventually consistent** reads of up to 4 KB. Transactional reads cost 2 RCUs per 4 KB.",
              "**1 WCU** = one write per second of up to 1 KB. Transactional writes cost 2 WCUs per 1 KB.",
              "Round item size up first: a 6 KB item needs 2 RCUs per strongly consistent read and 6 WCUs per write.",
              "**On-demand** mode needs no capacity planning and suits spiky or unknown traffic; **provisioned** mode with auto scaling is cheaper for steady, predictable traffic."
            ] },
            { "type": "callout", "kind": "tip", "title": "Worked example", "text": "An app reads 50 items per second, each 10 KB, with eventual consistency. 10 KB rounds up to 12 KB, which is 3 units of 4 KB. Strongly consistent would need 50 x 3 = 150 RCUs; eventually consistent halves it to **75 RCUs**." },
            { "type": "scenario", "situation": "A game stores scores with partition key gameId. Almost all traffic goes to one popular game and writes are throttled although the table's total WCU is far from used.", "question": "What is the cause and fix?", "answer": "A **hot partition**: one partition key value receives most of the traffic. Spread writes by adding a suffix to the key (for example gameId#1 to gameId#10) and aggregate when reading, or redesign the key around a higher-cardinality value such as playerId." }
          ],
          "keyTerms": [
            { "term": "Partition key", "def": "The attribute DynamoDB hashes to decide which partition stores an item." },
            { "term": "Sort key", "def": "The second part of a composite primary key that orders items sharing a partition key." },
            { "term": "Hot partition", "def": "A partition that receives a disproportionate share of traffic and gets throttled." },
            { "term": "GSI", "def": "A global secondary index with its own keys and capacity, queryable with eventual consistency." },
            { "term": "LSI", "def": "A local secondary index with the table's partition key and another sort key, created with the table." },
            { "term": "RCU and WCU", "def": "Read and write capacity units: 4 KB strongly consistent read per second and 1 KB write per second." }
          ],
          "examTips": [
            "Need strongly consistent reads on an alternate sort key: LSI, and only if defined at table creation.",
            "Need to query by a completely different attribute after launch: add a GSI.",
            "Throttling with unused table capacity: suspect a hot partition key or an under-provisioned GSI.",
            "In capacity questions, round item size up to 4 KB (reads) or 1 KB (writes) before multiplying."
          ],
          "sources": [
            { "title": "Best practices for designing and using partition keys effectively", "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html" },
            { "title": "Improving data access with secondary indexes", "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/SecondaryIndexes.html" }
          ]
        },
        {
          "id": "1.3.2",
          "skill": "Read and write DynamoDB data efficiently and safely using the right API operations and features.",
          "title": "DynamoDB operations",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Knowing which DynamoDB API to call is half of the data questions on the exam. The rule of thumb: **Query when you know the partition key, avoid Scan on hot paths**, and use conditions, transactions and streams instead of building your own locking or polling." },
            { "type": "table", "headers": ["Operation", "What it does", "Watch out for"], "rows": [
              ["GetItem", "Reads one item by full primary key", "Eventually consistent unless ConsistentRead is true"],
              ["Query", "Reads items with one partition key, optional sort key condition", "Returns up to 1 MB per call; page with LastEvaluatedKey"],
              ["Scan", "Reads every item in the table or index", "Consumes capacity for all data read; parallel scan splits it into segments"],
              ["BatchGetItem / BatchWriteItem", "Up to 100 reads or 25 puts and deletes per call", "Retry anything returned in UnprocessedKeys or UnprocessedItems with backoff"],
              ["TransactWriteItems", "All-or-nothing writes across up to 100 items and tables", "Costs twice the capacity of normal writes"]
            ] },
            { "type": "h", "text": "Expressions and consistency" },
            { "type": "ul", "items": [
              "A **projection expression** returns only chosen attributes; it reduces data sent but not capacity consumed.",
              "A **filter expression** is applied after items are read, so it also does **not** reduce consumed capacity. Better key design reduces cost.",
              "**Strongly consistent reads** return the latest committed write but cost twice as much and are not available on GSIs.",
              "A **condition expression** makes a write succeed only if a test passes, for example attribute_not_exists(pk) to prevent overwriting."
            ] },
            { "type": "h", "text": "Concurrency and change tracking" },
            { "type": "ol", "items": [
              "**Optimistic locking**: store a version number, and update with a condition that the version still equals the value you read. A ConditionalCheckFailedException means someone else changed it first.",
              "**Atomic counters**: use UpdateItem with SET views = views + :inc (or ADD) so concurrent increments are not lost.",
              "**TTL**: set an epoch-seconds attribute and DynamoDB deletes expired items in the background at no write cost; deletion can be delayed, so filter expired items in reads if exactness matters.",
              "**DynamoDB Streams** record item changes for 24 hours with a view type of KEYS_ONLY, NEW_IMAGE, OLD_IMAGE or NEW_AND_OLD_IMAGES, and can trigger Lambda.",
              "**DAX** is an in-memory cache in front of DynamoDB that gives microsecond reads for eventually consistent read-heavy workloads with little code change."
            ] },
            { "type": "callout", "kind": "warning", "title": "Filters do not save money", "text": "If an answer suggests a Scan with a filter expression to find a few items in a large table, look for an option that adds a GSI and uses Query instead." },
            { "type": "scenario", "situation": "Two support agents can edit the same ticket. Sometimes one agent's update silently overwrites the other's changes.", "question": "How can the developer prevent lost updates without a separate lock table?", "answer": "Use **optimistic locking**: add a version attribute, include ConditionExpression version = :expected on each update and increment it in the same request. The second writer gets ConditionalCheckFailedException and must reload the ticket before trying again." }
          ],
          "keyTerms": [
            { "term": "Query", "def": "An operation that reads items sharing one partition key, optionally narrowed by the sort key." },
            { "term": "Filter expression", "def": "A condition applied after items are read that removes them from the result but not from consumed capacity." },
            { "term": "Condition expression", "def": "A test that must be true for a write to succeed." },
            { "term": "Optimistic locking", "def": "Preventing lost updates by writing only if a version attribute is unchanged since it was read." },
            { "term": "DynamoDB Streams", "def": "A time-ordered log of item-level changes kept for 24 hours." },
            { "term": "DAX", "def": "DynamoDB Accelerator, a managed write-through in-memory cache for DynamoDB." }
          ],
          "examTips": [
            "Frequent Scan with a filter on a large table is the wrong answer; design a key or GSI and Query.",
            "Lost concurrent updates: conditional writes with a version attribute (optimistic locking).",
            "Batch call that seems to drop items: the code ignored UnprocessedItems or UnprocessedKeys.",
            "React to item changes, for example to send an email on insert: DynamoDB Streams plus Lambda.",
            "Microsecond reads with minimal code change: DAX; it does not serve strongly consistent reads from cache."
          ],
          "sources": [
            { "title": "Querying tables in DynamoDB", "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Query.html" },
            { "title": "Change data capture for DynamoDB Streams", "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.html" },
            { "title": "Using time to live (TTL) in DynamoDB", "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/TTL.html" }
          ]
        },
        {
          "id": "1.3.3",
          "skill": "Use Amazon S3, caching and relational stores correctly from application code and pick the right store.",
          "title": "Amazon S3, caching and other data stores for applications",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "Applications rarely use one store. A typical serverless app keeps **objects in S3**, **items in DynamoDB**, hot data in a **cache** and sometimes relational data in **RDS or Aurora**. The developer exam focuses on how code uses each one safely and efficiently." },
            { "type": "h", "text": "Amazon S3 from code" },
            { "type": "ul", "items": [
              "**Presigned URLs** let a client upload or download one object without AWS credentials. The URL carries the permissions of the identity that signed it and expires after a set time, so the backend never streams the file itself.",
              "**Multipart upload** splits large files into parts uploaded in parallel and retried individually. It is recommended above about 100 MB and required above 5 GB (the single PUT limit). Add a lifecycle rule to abort incomplete multipart uploads.",
              "**S3 event notifications** send object-created or object-removed events to Lambda, SQS, SNS or EventBridge for processing pipelines.",
              "S3 offers **strong read-after-write consistency** for all PUTs, overwrites, deletes and list operations, so a read right after a write sees the new data."
            ] },
            { "type": "h", "text": "Caching" },
            { "type": "table", "headers": ["Strategy", "How it works", "Trade-off"], "rows": [
              ["Lazy loading (cache-aside)", "Read the cache; on a miss read the database and fill the cache", "Only requested data is cached, but misses are slow and data can be stale"],
              ["Write-through", "Write to the database and the cache together", "Cache is always fresh, but holds data that may never be read"],
              ["TTL", "Expire keys after a set time", "Limits staleness and memory use; combine with either strategy"]
            ] },
            { "type": "ul", "items": [
              "**ElastiCache for Valkey or Redis OSS** supports replication, Multi-AZ failover, persistence, sorted sets and pub/sub (leaderboards, sessions).",
              "**ElastiCache for Memcached** is simple, multithreaded and easy to scale out, but has no replication or persistence.",
              "**RDS Proxy** pools and shares database connections, so many Lambda environments do not exhaust a relational database's connection limit; it also speeds failover and can use Secrets Manager credentials.",
              "Other stores: **OpenSearch Service** for full-text search, **Aurora** for relational workloads needing high throughput, **Neptune** for graphs, **Timestream** for time series."
            ] },
            { "type": "callout", "kind": "tip", "title": "Uploads from browsers and phones", "text": "When users upload large files from a client app, the efficient answer is a presigned URL (or presigned POST) straight to S3, not sending the file through API Gateway and Lambda, which have payload limits." },
            { "type": "scenario", "situation": "A mobile app lets users upload videos up to 2 GB. Uploads currently go through API Gateway to a Lambda function and fail for large files.", "question": "What should the developer change?", "answer": "Have the backend return an **S3 presigned URL** (with multipart upload for large files) so the app uploads directly to S3. Use an **S3 event notification** to trigger processing after the upload completes." }
          ],
          "keyTerms": [
            { "term": "Presigned URL", "def": "A time-limited URL that grants the holder the signer's permission for one S3 operation on one object." },
            { "term": "Multipart upload", "def": "Uploading an object in independent parts that S3 assembles into one object." },
            { "term": "Lazy loading", "def": "A caching strategy that fills the cache only when a requested item is missing." },
            { "term": "Write-through", "def": "A caching strategy that updates the cache whenever the database is written." },
            { "term": "RDS Proxy", "def": "A managed proxy that pools database connections for RDS and Aurora." }
          ],
          "examTips": [
            "Give a user temporary access to a private object without AWS credentials: presigned URL.",
            "Large or unreliable uploads: multipart upload; objects over 5 GB require it.",
            "Stale cache data is the weakness of lazy loading; add a TTL or write-through.",
            "Lambda exhausting database connections: RDS Proxy.",
            "Sessions, leaderboards or replication needed: ElastiCache for Valkey or Redis OSS, not Memcached."
          ],
          "sources": [
            { "title": "Sharing objects with presigned URLs", "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/ShareObjectPreSignedURL.html" },
            { "title": "Uploading and copying objects using multipart upload", "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html" },
            { "title": "Amazon RDS Proxy", "url": "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d1-q1", "skill": "1.1.1", "type": "single", "difficulty": "easy",
      "question": "A developer's worker reads messages from an SQS standard queue and takes about 90 seconds to process each one. The queue uses the default settings, and the team notices many messages are processed twice. What should the developer do?",
      "options": [
        "Switch the queue to a FIFO queue with content-based deduplication",
        "Enable long polling with a 20-second wait time",
        "Increase the queue's visibility timeout above the processing time",
        "Reduce the message retention period to one minute"
      ],
      "answer": [2],
      "explanation": "The default visibility timeout is 30 seconds, so a message reappears and another consumer picks it up before the first one finishes. Raising the visibility timeout above the 90-second processing time (or extending it in code) fixes the duplicates. Moving to FIFO only removes duplicate sends within five minutes and would not stop a message from becoming visible again mid-processing."
    },
    {
      "id": "d1-q2", "skill": "1.1.1", "type": "multi", "difficulty": "medium",
      "question": "An ecommerce company publishes an event each time an order is placed. The fraud service must receive every order, and the loyalty service only wants orders above 100 USD. Each service must be able to fall behind during spikes without losing orders. Which actions meet these needs with the least custom code? (Choose two.)",
      "options": [
        "Have the order service call each downstream service's HTTP endpoint directly",
        "Publish orders to an SNS topic with an SQS queue subscribed for each service",
        "Use a single SQS queue that both services poll",
        "Add a subscription filter policy on the loyalty service's subscription",
        "Write a Lambda function that copies messages between two queues"
      ],
      "answer": [1, 3],
      "explanation": "SNS fan-out to one SQS queue per service gives each consumer its own buffered copy of every message, so either can fall behind without losing data. A filter policy on the loyalty subscription delivers only matching orders without code in the consumer. A single shared queue would split messages between services instead of copying them, and direct HTTP calls couple the services tightly."
    },
    {
      "id": "d1-q3", "skill": "1.1.2", "type": "single", "difficulty": "easy",
      "question": "A developer is writing a Python application that will run on Amazon EC2 and upload reports to an S3 bucket. What is the MOST secure way to provide AWS credentials to the application?",
      "options": [
        "Store an IAM user's access key in environment variables set in the instance user data",
        "Save the access key in a configuration file committed with the source code",
        "Store the access key in the AMI's shared credentials file",
        "Attach an IAM role to the instance through an instance profile and let the SDK use it"
      ],
      "answer": [3],
      "explanation": "An instance profile delivers automatically rotated temporary credentials, and the SDK's default credential provider chain finds them with no code changes. Every other option relies on long-lived access keys that can leak through user data, source control or images, which violates AWS best practice."
    },
    {
      "id": "d1-q4", "skill": "1.1.2", "type": "single", "difficulty": "medium",
      "question": "A reporting tool calls a list API on an AWS service and always shows exactly the same number of items, even though the account clearly contains many more resources. No errors are returned. What is the most likely cause?",
      "options": [
        "The code does not follow the pagination token returned in the response",
        "The IAM policy allows only some of the resources to be listed",
        "The SDK is throttling requests and dropping the extra results",
        "The application is calling an endpoint in the wrong Region"
      ],
      "answer": [0],
      "explanation": "List APIs return results in pages and include a token such as NextToken when more data exists; code that reads only the first response always sees the same fixed-size page. Using an SDK paginator or looping until no token is returned fixes it. Throttling would surface as errors or retries, not as silently truncated but successful results."
    },
    {
      "id": "d1-q5", "skill": "1.1.3", "type": "single", "difficulty": "medium",
      "question": "A developer connects an API Gateway REST API to a Lambda function using Lambda proxy integration. The function runs successfully according to its logs, but clients receive a 502 Bad Gateway error. What is the most likely cause?",
      "options": [
        "The function ran longer than the integration timeout",
        "The function returned a value that is not in the required proxy response format",
        "The API has not been deployed to a stage",
        "The usage plan's request quota has been exceeded"
      ],
      "answer": [1],
      "explanation": "With proxy integration, API Gateway expects an object containing statusCode, headers and a string body; anything else is treated as a malformed response and becomes a 502. A timeout would return 504, and an exceeded usage plan would return 429, so neither matches a function that completes normally."
    },
    {
      "id": "d1-q6", "skill": "1.1.3", "type": "multi", "difficulty": "hard",
      "question": "A company exposes a REST API in API Gateway with dev and prod stages that both call the same Lambda function. The team wants each stage to call a different version of the function and wants to limit each partner to 1,000 requests per day. Which actions should the developer take? (Choose two.)",
      "options": [
        "Create Lambda aliases and reference them through a stage variable in the integration ARN",
        "Create a separate API Gateway account for each stage",
        "Enable API caching on the prod stage",
        "Configure the function's reserved concurrency to 1,000",
        "Create a usage plan with a daily quota and issue an API key to each partner"
      ],
      "answer": [0, 4],
      "explanation": "Stage variables let one API definition call a different Lambda alias (and therefore version) per stage, such as dev and prod aliases. Usage plans with API keys apply per-client throttling and quotas such as 1,000 requests per day. Reserved concurrency limits simultaneous executions, not daily requests per partner, and caching does not enforce limits."
    },
    {
      "id": "d1-q7", "skill": "1.2.1", "type": "single", "difficulty": "medium",
      "question": "A Lambda function attached to private subnets in a VPC reads from an RDS database successfully, but its calls to a third-party payment API on the internet time out. What should the developer do?",
      "options": [
        "Move the function to a public subnet so it receives a public IP address",
        "Increase the function's timeout to 15 minutes",
        "Route the private subnets' internet traffic through a NAT gateway in a public subnet",
        "Attach an internet gateway directly to the function's security group"
      ],
      "answer": [2],
      "explanation": "VPC-attached Lambda functions get only private IP addresses on their network interfaces, so they need a NAT gateway route to reach the internet. Placing the function in a public subnet does not help because Lambda does not assign public IPs, and a longer timeout only makes the failure slower."
    },
    {
      "id": "d1-q8", "skill": "1.2.2", "type": "multi", "difficulty": "hard",
      "question": "A Lambda function consumes a Kinesis data stream. A single malformed record causes the function to fail, and processing for that shard stops while the function keeps retrying the same batch. Which configuration changes will let processing continue while keeping the bad record for analysis? (Choose two.)",
      "options": [
        "Increase the function's memory to 10,240 MB",
        "Switch the function to asynchronous invocation",
        "Enable bisect batch on function error and set a maximum retry attempts value",
        "Configure an on-failure destination on the event source mapping",
        "Set the function's reserved concurrency to 0"
      ],
      "answer": [2, 3],
      "explanation": "Bisecting splits a failing batch to isolate the poison record, and a maximum retry count stops endless retries so the shard can move on. An on-failure destination (SQS or SNS) on the event source mapping records details of the discarded batch for later analysis. Reserved concurrency of 0 would stop all processing, and stream sources cannot be changed to asynchronous invocation."
    },
    {
      "id": "d1-q9", "skill": "1.2.2", "type": "single", "difficulty": "medium",
      "question": "Several Lambda functions share one account. During a sale, an image-processing function scales up so much that the checkout function's synchronous calls start failing with TooManyRequestsException. How should the developer protect the checkout function?",
      "options": [
        "Enable SnapStart on the checkout function",
        "Increase the checkout function's timeout",
        "Add a dead-letter queue to the checkout function",
        "Configure reserved concurrency on the checkout function"
      ],
      "answer": [3],
      "explanation": "Reserved concurrency sets aside part of the Regional concurrency pool for the checkout function so other functions cannot consume it. The 429 TooManyRequestsException is concurrency throttling, which SnapStart and timeouts do not address, and a DLQ applies only to asynchronous invocations, not synchronous checkout calls."
    },
    {
      "id": "d1-q10", "skill": "1.3.1", "type": "single", "difficulty": "hard",
      "question": "An application performs 80 strongly consistent reads per second on a DynamoDB table using provisioned capacity. Each item is 9 KB. How many read capacity units does the table need for these reads?",
      "options": [
        "120",
        "240",
        "180",
        "360"
      ],
      "answer": [1],
      "explanation": "Each strongly consistent read uses 1 RCU per 4 KB, rounded up, so a 9 KB item needs 3 RCUs (12 KB). 80 reads per second times 3 RCUs is 240 RCUs. The tempting 120 is the eventually consistent figure, which halves the cost."
    },
    {
      "id": "d1-q11", "skill": "1.3.2", "type": "multi", "difficulty": "medium",
      "question": "A developer is building a voting feature on DynamoDB. Many users vote at once on the same poll item, and each vote must increment a counter without losing any increments. Separately, a user must be blocked from registering the same username twice. Which techniques should the developer use? (Choose two.)",
      "options": [
        "Use UpdateItem with an update expression that adds 1 to the counter attribute",
        "Read the item with GetItem, add 1 in code and write it back with PutItem",
        "Use PutItem with a condition expression of attribute_not_exists on the key",
        "Run a Scan with a filter expression before each insert to check for the username",
        "Enable DynamoDB Streams with NEW_AND_OLD_IMAGES"
      ],
      "answer": [0, 2],
      "explanation": "An UpdateItem with SET counter = counter + :one (or ADD) is an atomic counter, so concurrent votes are never lost. A conditional PutItem with attribute_not_exists fails if the username key already exists, which blocks duplicates in one safe call. A read-modify-write loses updates under concurrency, and a Scan check is slow, costly and still has a race."
    },
    {
      "id": "d1-q12", "skill": "1.3.3", "type": "single", "difficulty": "easy",
      "question": "A web application lets signed-in users download their private invoices stored in an S3 bucket. The bucket must stay private and users have no AWS credentials. What should the backend do?",
      "options": [
        "Generate a short-lived presigned URL for the invoice object and return it to the user",
        "Make the invoice objects public and give users the object URLs",
        "Create an IAM user for each customer and share the access keys",
        "Enable S3 Transfer Acceleration on the bucket"
      ],
      "answer": [0],
      "explanation": "A presigned URL grants time-limited access to one object using the backend's permissions, so the bucket stays private and the user needs no AWS credentials. Making objects public exposes every invoice, and IAM users per customer create unmanageable long-term keys; Transfer Acceleration only speeds transfers and grants no access."
    }
  ]
};
