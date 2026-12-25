/* Domain 4: Troubleshooting and Optimization (18%). All explanations, scenarios and questions are our own writing.
   Content blocks: p, h, ul, ol, table, callout, scenario. **bold** works inside text. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d4"] = {
  "id": "d4",
  "number": 4,
  "title": "Troubleshooting and Optimization",
  "weight": 18,
  "summary": "This domain tests whether you can find out why an application on AWS is failing or slow, and then make it faster and cheaper. You read logs, metrics and error codes to reach a root cause, and you use CloudTrail and deployment events to see what changed. You instrument code with structured logs, custom metrics, alarms and X-Ray traces so problems are visible before users report them. Finally, you tune Lambda, caching, messaging and data access for performance and cost.",
  "objectives": [
    "Search CloudWatch Logs with Logs Insights and turn log patterns into metrics with metric filters.",
    "Read common error signals (AccessDenied, 4xx vs 5xx, 429, 502, 504, Lambda timeouts, DynamoDB and KMS throttling) and name the likely cause.",
    "Use CloudTrail, CloudFormation stack events and CodeDeploy logs to explain failed calls and failed deployments.",
    "Write structured JSON logs with log levels and correlation ids.",
    "Publish custom metrics with PutMetricData or the Embedded Metric Format and alarm on them.",
    "Choose between static, composite and anomaly detection alarms and route notifications through SNS.",
    "Instrument an application with AWS X-Ray or AWS Distro for OpenTelemetry, using annotations, metadata and sampling rules correctly.",
    "Tune Lambda memory and concurrency for latency and cost.",
    "Pick the right caching layer and reduce wasted calls with long polling, batching and event filtering."
  ],
  "tasks": [
    {
      "id": "4.1",
      "title": "Assist in a root cause analysis",
      "lessons": [
        {
          "id": "4.1.1",
          "skill": "Find the root cause of application errors by reading CloudWatch logs and metrics, error codes, CloudTrail events and deployment logs.",
          "title": "Root cause analysis with logs and metrics",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Root cause analysis starts with **evidence, not guesses**. On AWS the evidence usually lives in three places: **CloudWatch Logs** (what the code printed), **CloudWatch metrics** (how often and how long), and **AWS CloudTrail** (who called which AWS API, and whether it was allowed). The exam often gives you an error message or a symptom and asks which source or fix comes next." },
            { "type": "h", "text": "CloudWatch Logs basics" },
            { "type": "ul", "items": [
              "A **log group** holds the logs of one application or function (Lambda uses /aws/lambda/function-name). Each instance or execution environment writes to its own **log stream** inside the group.",
              "**Retention** is set per log group. The default is **never expire**, so set a retention period to control cost.",
              "Lambda writes a **REPORT** line for every invocation with duration, billed duration, memory size, max memory used and (on a cold start) init duration.",
              "**CloudWatch Logs Insights** queries one or more log groups with a pipe language, for example: fields @timestamp, @message | filter @message like /ERROR/ | stats count(*) by bin(5m).",
              "A **metric filter** turns matching log lines into a CloudWatch metric that you can graph and alarm on. It only counts log events that arrive after it is created; it does not go back in time."
            ] },
            { "type": "table", "headers": ["Signal", "Usual meaning", "First thing to check"], "rows": [
              ["AccessDenied / AccessDeniedException", "The calling role lacks a permission, or a resource policy, SCP or KMS key policy denies it", "The execution role policy and the CloudTrail event (errorCode, userIdentity)"],
              ["HTTP 4xx (400, 403, 404)", "The client sent something wrong or is not allowed", "Request shape, authorizer, API key, path and method"],
              ["HTTP 5xx", "The server side or an integration failed", "Backend logs (Lambda, container) for exceptions"],
              ["429 / TooManyRequestsException / ThrottlingException", "A rate or concurrency limit was hit", "API Gateway throttles and usage plans, Lambda concurrency, service quotas; add retries with backoff"],
              ["502 Bad Gateway from API Gateway", "Lambda proxy integration returned a malformed response (or the function errored)", "That the function returns statusCode, headers and a string body"],
              ["504 Gateway Timeout from API Gateway", "The integration did not answer within the integration timeout (29 seconds by default)", "Slow backend; make the work asynchronous or faster"],
              ["Lambda: Task timed out after N seconds", "The function hit its configured timeout", "Slow downstream calls, missing VPC route (no NAT), too little memory"],
              ["Lambda: out of memory / runtime exited", "Max memory used reached the memory setting", "REPORT line Max Memory Used; raise memory"],
              ["ProvisionedThroughputExceededException", "DynamoDB reads or writes exceeded table, index or partition capacity", "Hot partition key, capacity settings, GSI capacity; SDK retries with backoff"],
              ["KMS ThrottlingException", "Too many KMS requests per second", "Data key caching, S3 Bucket Keys, quota increase"]
            ] },
            { "type": "h", "text": "What changed? CloudTrail and deployment logs" },
            { "type": "ul", "items": [
              "**CloudTrail Event history** keeps 90 days of management events per Region with no setup. Use a **trail** or CloudTrail Lake for longer storage, and enable **data events** (for example S3 object reads or Lambda invokes) when you need them, because they are off by default.",
              "Each event shows **userIdentity**, eventName, sourceIPAddress and, when a call fails, **errorCode** and errorMessage, which makes it the best tool for 'who deleted this' and 'why was this denied'.",
              "**CloudFormation stack events** list every resource status in order. The **first** CREATE_FAILED or UPDATE_FAILED event holds the real reason; later rollback events are a consequence.",
              "**CodeDeploy** shows which lifecycle hook failed in the console. On EC2 the agent writes its own log and per-deployment script output on the instance, so a failing AfterInstall or ValidateService script is debugged there."
            ] },
            { "type": "callout", "kind": "tip", "title": "Follow the first error", "text": "In stack events, deployment logs and application logs, scroll to the **earliest** failure. A rollback or cascade of later errors usually hides the one line that matters." },
            { "type": "scenario", "situation": "A Lambda function behind API Gateway started returning 504 errors after a developer moved it into a VPC so it could reach an RDS database. The function also calls a public third-party API. CloudWatch Logs show 'Task timed out after 30.00 seconds' on every request.", "question": "What is the most likely root cause and fix?", "answer": "A function in a VPC has **no internet access** unless its subnets route through a **NAT gateway**. The call to the public API hangs until the Lambda timeout, and API Gateway gives up at its 29-second integration timeout first, producing the 504. Put the function in private subnets with a route to a NAT gateway (or use VPC endpoints for AWS services), and keep the Lambda timeout and client timeouts sensible." }
          ],
          "keyTerms": [
            { "term": "Log group", "def": "A CloudWatch Logs container for the log streams of one application, with its own retention setting." },
            { "term": "CloudWatch Logs Insights", "def": "An interactive query language and console for searching and aggregating log data across log groups." },
            { "term": "Metric filter", "def": "A pattern on a log group that publishes a CloudWatch metric each time matching log events arrive." },
            { "term": "AWS CloudTrail", "def": "A record of AWS API calls in an account, including the caller, time, parameters and any error code." },
            { "term": "Stack events", "def": "The ordered list of resource status changes for a CloudFormation stack, used to find why a deployment failed." }
          ],
          "examTips": [
            "'Who did it' or 'why was this API call denied' points to CloudTrail; 'what did my code print' points to CloudWatch Logs.",
            "502 from API Gateway with a Lambda proxy integration usually means a malformed response; 504 means a slow backend.",
            "Search or count patterns in existing logs with Logs Insights; alarm on a pattern going forward with a metric filter.",
            "Throttling errors are fixed with retries plus exponential backoff and jitter, then by raising capacity or quotas."
          ],
          "sources": [
            { "title": "Amazon CloudWatch Logs: Analyzing log data with CloudWatch Logs Insights", "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/AnalyzingLogData.html" },
            { "title": "Amazon CloudWatch Logs: Creating metrics from log events using filters", "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/MonitoringLogData.html" },
            { "title": "AWS CloudTrail User Guide", "url": "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html" }
          ]
        }
      ]
    },
    {
      "id": "4.2",
      "title": "Instrument code for observability",
      "lessons": [
        {
          "id": "4.2.1",
          "skill": "Instrument applications with structured logs, custom CloudWatch metrics, alarms and dashboards.",
          "title": "Logging, custom metrics and alarms",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "Observability means you can answer new questions about a running system **without shipping new code**. That needs three things from the developer: **logs** that machines can parse, **metrics** that describe business and technical health, and **alarms** that tell a person when something is wrong." },
            { "type": "h", "text": "Structured logging" },
            { "type": "ul", "items": [
              "Log **JSON objects** instead of free text, so Logs Insights can filter on fields such as level, orderId or durationMs directly.",
              "Use **log levels** (DEBUG, INFO, WARN, ERROR) and set the level from configuration. Lambda also supports **advanced logging controls** with JSON log format and application and system log levels set on the function.",
              "Add a **correlation id** (a request id passed between services in a header or message attribute) to every line, so you can follow one request across functions and queues.",
              "Never log secrets or full personal data; CloudWatch Logs **data protection policies** can mask sensitive values.",
              "**Powertools for AWS Lambda** (Python, TypeScript, Java, .NET) gives ready-made structured logging, metrics in EMF and tracing helpers."
            ] },
            { "type": "table", "headers": ["Way to publish", "How it works", "Good for"], "rows": [
              ["PutMetricData API", "The code calls CloudWatch directly with namespace, metric name, dimensions, value and unit", "Long-running apps on EC2 or containers; batching several values per call"],
              ["Embedded Metric Format (EMF)", "The code prints a JSON log line with an _aws metadata block; CloudWatch extracts the metrics from the log asynchronously", "Lambda and containers: no extra API call or latency, and the log line keeps full detail"],
              ["Metric filter", "A pattern on existing logs creates a metric", "Counting errors or keywords without changing code"],
              ["CloudWatch agent", "Collects OS-level metrics (memory, disk) and logs from EC2 or on-premises servers", "Metrics EC2 does not send by default, such as memory use"]
            ] },
            { "type": "ul", "items": [
              "A **dimension** is a name-value pair (for example Service=checkout) that is part of a metric's identity. Each unique combination is a separate metric, so avoid high-cardinality values like user ids.",
              "**Standard resolution** is one minute; **high-resolution** custom metrics go down to **one second**, and alarms on them can use 10- or 30-second periods.",
              "**Dashboards** put metrics, Logs Insights results and alarms for one service on one screen."
            ] },
            { "type": "ul", "items": [
              "A **metric alarm** compares a metric with a **static threshold** over a number of evaluation periods and moves between OK, ALARM and INSUFFICIENT_DATA.",
              "An **anomaly detection** alarm learns a band of expected values (including daily and weekly patterns) and fires when the metric leaves the band.",
              "A **composite alarm** combines other alarms with AND, OR and NOT, which cuts noise: page someone only when errors are high AND latency is high.",
              "Alarm actions can publish to an **SNS topic** (email, chat, Lambda), run Auto Scaling or EC2 actions, and can be used by CodeDeploy for **automatic rollback**.",
              "**CloudWatch Application Signals** can automatically collect request, error and latency metrics and track **SLOs** for instrumented services."
            ] },
            { "type": "callout", "kind": "warning", "title": "Do not slow the hot path", "text": "Calling PutMetricData synchronously inside every Lambda invocation adds latency and API calls. In Lambda, prefer **EMF** log lines, which CloudWatch turns into metrics after the function returns." },
            { "type": "scenario", "situation": "A team runs an order service on Lambda. Product owners want a graph of orders placed per payment type, and on-call engineers want to be paged only when the error rate is high and the p99 latency is also above target, because either one alone is often a brief blip.", "question": "How should the developer instrument and alert?", "answer": "Emit an **EMF** log line per order with the metric OrdersPlaced and a PaymentType dimension, so CloudWatch creates the metric without extra API calls. Create one alarm for error rate and one for p99 duration, then a **composite alarm** with AND that notifies an **SNS** topic for the pager." }
          ],
          "keyTerms": [
            { "term": "Structured logging", "def": "Writing log entries as key-value data (usually JSON) so tools can filter and aggregate on fields." },
            { "term": "Correlation id", "def": "A unique id passed through every service that handles one request, so its logs can be joined." },
            { "term": "Embedded Metric Format (EMF)", "def": "A JSON log specification that tells CloudWatch to extract custom metrics from log events." },
            { "term": "Dimension", "def": "A name-value pair that is part of a metric's identity and lets you slice it." },
            { "term": "Composite alarm", "def": "An alarm whose state is a rule (AND, OR, NOT) over the states of other alarms." },
            { "term": "Anomaly detection", "def": "A CloudWatch model that learns a metric's expected range and alarms when values fall outside it." }
          ],
          "examTips": [
            "Custom metrics from Lambda with the least latency and code: Embedded Metric Format.",
            "Memory and disk use on EC2 are not default metrics; install the CloudWatch agent.",
            "Reduce alarm noise by combining alarms into a composite alarm.",
            "Need sub-minute metrics? Publish high-resolution (1-second) custom metrics."
          ],
          "sources": [
            { "title": "Amazon CloudWatch: Embedding metrics within logs", "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Embedded_Metric_Format.html" },
            { "title": "Amazon CloudWatch: Publish custom metrics", "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/publishingMetrics.html" },
            { "title": "Amazon CloudWatch: Using Amazon CloudWatch alarms", "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html" }
          ]
        },
        {
          "id": "4.2.2",
          "skill": "Trace requests across services with AWS X-Ray or AWS Distro for OpenTelemetry and use annotations, metadata and sampling correctly.",
          "title": "Distributed tracing with AWS X-Ray",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "Logs tell you what one component did; a **trace** tells you what happened to **one request** as it crossed API Gateway, Lambda, DynamoDB, SQS and other services, and **where the time went**. AWS X-Ray collects traces and draws them as a **trace map** (service map) so slow or failing hops stand out." },
            { "type": "h", "text": "Core concepts" },
            { "type": "table", "headers": ["Concept", "What it is"], "rows": [
              ["Trace", "All the data for one request, joined by a single trace id"],
              ["Segment", "The work done by one service for the request (for example the Lambda function)"],
              ["Subsegment", "A finer piece inside a segment: a downstream AWS SDK call, an HTTP call, or a block of your own code"],
              ["Trace header", "The X-Amzn-Trace-Id header that carries the trace id and sampling decision between services"],
              ["Annotation", "A key-value pair (string, number or boolean) that X-Ray **indexes**, so you can filter traces with it"],
              ["Metadata", "Any key-value data, including objects, stored with the trace but **not indexed** and not searchable"],
              ["Sampling rule", "Decides what share of requests is traced; the default records the first request each second plus 5% of additional requests"]
            ] },
            { "type": "h", "text": "Turning tracing on" },
            { "type": "ol", "items": [
              "Enable **active tracing** on the Lambda function and **X-Ray tracing** on the API Gateway stage. Lambda then runs the tracing agent for you; there is no daemon to install.",
              "Give the execution role permission to send data: **xray:PutTraceSegments** and **xray:PutTelemetryRecords** (the AWSXRayDaemonWriteAccess managed policy holds them).",
              "Instrument the code: wrap AWS SDK clients and HTTP clients so downstream calls appear as subsegments, and add annotations such as customerTier or orderId.",
              "On EC2, ECS or on-premises, run the **X-Ray daemon** (listens on UDP port 2000) or the **AWS Distro for OpenTelemetry (ADOT) collector** / CloudWatch agent to forward trace data."
            ] },
            { "type": "callout", "kind": "note", "title": "OpenTelemetry is the direction", "text": "AWS recommends **OpenTelemetry**, through ADOT or the CloudWatch agent, for new instrumentation, and the classic X-Ray SDKs and daemon are in maintenance mode. The exam still uses X-Ray terms (segments, annotations, sampling), and they map directly to OpenTelemetry spans and attributes." },
            { "type": "ul", "items": [
              "Use **annotations** for anything you want to search on later; put large or nested debug data in **metadata**.",
              "Increase sampling only for the routes you are debugging with a **custom sampling rule** (by service name, URL path or method), rather than tracing 100% of all traffic and paying for it.",
              "The trace map shows each node's latency and error rate; **trace analytics** lets you compare slow and fast traces by annotation."
            ] },
            { "type": "scenario", "situation": "A checkout API has slow responses only for some customers. The function is already traced with X-Ray, and the developer stored each customer's loyalty tier in trace metadata. In the console they cannot filter traces by tier.", "question": "What should they change?", "answer": "Store the tier as an **annotation** instead of metadata. Annotations are indexed and can be used in filter expressions, such as annotation.tier = \"gold\", so the developer can compare latency by tier. Metadata is kept with the trace but cannot be searched." }
          ],
          "keyTerms": [
            { "term": "Segment", "def": "The record of work one service did for a traced request, including timing and errors." },
            { "term": "Subsegment", "def": "A nested timing record inside a segment, such as a call to DynamoDB or an external API." },
            { "term": "Annotation", "def": "An indexed key-value pair on a segment that can be used to filter and group traces." },
            { "term": "Sampling rule", "def": "A rule that sets how many requests X-Ray records, by reservoir per second and a fixed rate." },
            { "term": "AWS Distro for OpenTelemetry (ADOT)", "def": "AWS's supported distribution of OpenTelemetry for collecting traces and metrics and sending them to X-Ray and CloudWatch." }
          ],
          "examTips": [
            "Filter or search traces by a value: annotation. Just attach extra detail: metadata.",
            "Lambda traces missing? Check active tracing and xray:PutTraceSegments on the execution role.",
            "EC2 or on-premises tracing needs the X-Ray daemon or ADOT collector; Lambda does not.",
            "'Find which downstream service adds latency' points to X-Ray subsegments and the trace map."
          ],
          "sources": [
            { "title": "AWS X-Ray Developer Guide: Concepts", "url": "https://docs.aws.amazon.com/xray/latest/devguide/xray-concepts.html" },
            { "title": "AWS Lambda: Visualize Lambda function invocations using AWS X-Ray", "url": "https://docs.aws.amazon.com/lambda/latest/dg/services-xray.html" }
          ]
        }
      ]
    },
    {
      "id": "4.3",
      "title": "Optimize applications by using AWS services and features",
      "lessons": [
        {
          "id": "4.3.1",
          "skill": "Improve application performance and cost by tuning Lambda, adding caching, and reducing wasted calls in messaging and data access.",
          "title": "Performance and cost optimization",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Optimization questions give you a **measured problem** (high latency, throttling, a large bill) and ask for the change that fixes it with the **least effort or cost**. Start from data: CloudWatch metrics, X-Ray traces and Lambda REPORT lines show where the time and money go." },
            { "type": "h", "text": "Tuning AWS Lambda" },
            { "type": "ul", "items": [
              "**Memory** (128 MB to 10,240 MB) also sets **CPU and network share**; at about 1,769 MB a function gets the equivalent of one vCPU. More memory often makes CPU-bound code finish so much faster that the total cost goes **down**.",
              "**AWS Lambda Power Tuning** (an open-source Step Functions state machine) runs a function at several memory sizes and charts speed against cost. **AWS Compute Optimizer** also recommends Lambda memory sizes from real usage.",
              "Create SDK clients and database connections **outside the handler** so warm invocations reuse them; use **RDS Proxy** for relational databases.",
              "**Provisioned concurrency** keeps environments initialized to remove cold-start latency for predictable traffic; **SnapStart** cuts init time for supported runtimes such as Java.",
              "**Reserved concurrency** caps a function so it cannot starve others or overload a downstream database; the Regional **account concurrency quota** can be raised through Service Quotas."
            ] },
            { "type": "table", "headers": ["Cache", "Sits in front of", "Use when"], "rows": [
              ["API Gateway caching (REST APIs)", "The integration, per stage", "Identical GET requests repeat; TTL default 300 seconds, maximum 3,600"],
              ["Amazon CloudFront", "Origins such as S3, ALB or API Gateway", "Content and API responses for users around the world; also reduces origin load"],
              ["Amazon ElastiCache (Valkey, Redis OSS, Memcached)", "Any database or computed result", "Sub-millisecond reads of session data, leaderboards or expensive query results"],
              ["DynamoDB Accelerator (DAX)", "DynamoDB tables", "Read-heavy DynamoDB workloads needing microsecond reads with little code change"],
              ["In-memory in the Lambda environment", "Values reused across warm invocations", "Small config or secrets cached for a short TTL"]
            ] },
            { "type": "h", "text": "Cutting wasted work" },
            { "type": "ul", "items": [
              "**SQS long polling** (WaitTimeSeconds up to 20) returns as soon as a message arrives and stops paying for empty responses; ReceiveMessage can take up to 10 messages per call.",
              "For Lambda with SQS, Kinesis or DynamoDB Streams, a larger **batch size** and a **batching window** mean fewer, fuller invocations. Event source mappings also support **event filtering** so unwanted records never invoke the function.",
              "**SNS subscription filter policies** and **EventBridge rule patterns** send each consumer only the events it needs.",
              "**S3 Transfer Acceleration** speeds long-distance uploads through edge locations; **multipart upload** and **byte-range fetches** parallelize large transfers.",
              "For DynamoDB, use **Query** not Scan, **projection expressions** to return fewer attributes, a well-spread partition key, and **on-demand** capacity for spiky or unknown traffic.",
              "Profile code to find hot methods (for example with a language profiler or Application Signals) before rewriting it."
            ] },
            { "type": "callout", "kind": "tip", "title": "Match the fix to the bottleneck", "text": "Cold starts point to provisioned concurrency or SnapStart; CPU-bound slowness points to more memory; repeated identical reads point to a cache; throttling points to capacity, quotas or backoff. The exam rewards the **smallest change that targets the measured cause**." },
            { "type": "scenario", "situation": "An image-processing Lambda function runs at 512 MB, takes about 9 seconds per image and is CPU-bound. Traffic is steady and the team wants it both faster and no more expensive.", "question": "What should the developer try first?", "answer": "Run **Lambda Power Tuning** (or check Compute Optimizer) across larger memory sizes. Because CPU scales with memory, a larger setting may finish in a fraction of the time, so the cost per invocation stays the same or drops while latency improves. Provisioned concurrency would not help, because the slowness is in the work itself, not in cold starts." }
          ],
          "keyTerms": [
            { "term": "AWS Lambda Power Tuning", "def": "An open-source tool that runs a function at several memory sizes and reports the best speed and cost balance." },
            { "term": "Provisioned concurrency", "def": "Pre-initialized Lambda execution environments that remove cold-start latency, billed while configured." },
            { "term": "Long polling", "def": "An SQS ReceiveMessage mode that waits up to 20 seconds for messages, reducing empty responses and cost." },
            { "term": "DynamoDB Accelerator (DAX)", "def": "A managed in-memory cache for DynamoDB that serves eventually consistent reads in microseconds." },
            { "term": "Event filtering", "def": "Rules on an event source mapping, SNS subscription or EventBridge rule that drop unwanted events before they reach the consumer." }
          ],
          "examTips": [
            "CPU-bound Lambda that is slow: raise memory; more memory can lower total cost.",
            "Cold-start latency on predictable traffic: provisioned concurrency (or SnapStart for supported runtimes).",
            "Many empty SQS receives and a high bill: enable long polling.",
            "Read-heavy DynamoDB with microsecond needs and minimal code change: DAX; general caching across stores: ElastiCache.",
            "Too many Lambda invocations for events the function ignores: add filtering at the source."
          ],
          "sources": [
            { "title": "AWS Lambda: Configure Lambda function memory", "url": "https://docs.aws.amazon.com/lambda/latest/dg/configuration-memory.html" },
            { "title": "Amazon SQS: Short and long polling", "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-short-and-long-polling.html" },
            { "title": "Amazon API Gateway: Cache settings for REST APIs", "url": "https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-caching.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d4-q1", "skill": "4.1.1", "type": "single", "difficulty": "easy",
      "question": "A developer's Lambda function behind an API Gateway REST API with Lambda proxy integration runs without errors in its logs, but every client receives a 502 Bad Gateway. The function returns a plain Python dictionary with keys message and items. What is the most likely cause?",
      "options": ["The API Gateway stage was not redeployed after the last change", "The function's timeout is longer than the API Gateway integration timeout", "The function does not return the response shape the proxy integration expects, with statusCode and a string body", "The execution role is missing permission to write to CloudWatch Logs"],
      "answer": [2],
      "explanation": "With Lambda proxy integration, API Gateway expects an object with statusCode, optional headers and a body string; anything else is treated as a malformed response and returned as 502. A timeout mismatch produces 504, not 502, and missing log permissions would not change what the client receives."
    },
    {
      "id": "d4-q2", "skill": "4.1.1", "type": "single", "difficulty": "medium",
      "question": "Overnight, an S3 bucket used by an application had its bucket policy changed and the app began failing with AccessDenied. The team needs to know which IAM principal made the change and when. Where should the developer look?",
      "options": ["AWS CloudTrail event history, filtering on the PutBucketPolicy event", "CloudWatch Logs Insights on the application's Lambda log group", "S3 server access logs for GetObject requests", "The AWS X-Ray trace map for the application"],
      "answer": [0],
      "explanation": "CloudTrail records management API calls such as PutBucketPolicy, including the caller identity, time and source IP, and event history keeps 90 days with no setup. Application logs and X-Ray show the failing requests, not who changed the policy, and access logs focus on object requests."
    },
    {
      "id": "d4-q3", "skill": "4.1.1", "type": "multi", "difficulty": "medium",
      "question": "A Lambda function writes order records to a DynamoDB table in provisioned mode. During a sales event, the logs show many ProvisionedThroughputExceededException errors, even though the table's total consumed capacity is well below the provisioned amount. Which TWO actions best address the problem? (Choose two.)",
      "options": ["Increase the function's memory so it writes faster", "Change the partition key to a higher-cardinality value so writes spread across partitions", "Enable a DynamoDB Streams trigger on the table", "Make sure the SDK retries throttled writes with exponential backoff and jitter", "Move the table into the same VPC as the function"],
      "answer": [1, 3],
      "explanation": "Throttling while total consumption is low points to a hot partition, which a better-distributed partition key fixes, and retries with backoff absorb short bursts. More memory would send writes even faster and make throttling worse, and Streams or VPC placement do not change write capacity."
    },
    {
      "id": "d4-q4", "skill": "4.1.1", "type": "single", "difficulty": "hard",
      "question": "A CloudFormation stack update ended in UPDATE_ROLLBACK_COMPLETE. The Events tab lists dozens of entries, many of them about resources being rolled back or deleted. What is the quickest way to find the root cause?",
      "options": ["Delete the stack and redeploy with termination protection turned on", "Read the most recent event at the top of the list, which summarizes the rollback", "Run a drift detection operation on the stack", "Find the earliest UPDATE_FAILED event in the update and read its status reason"],
      "answer": [3],
      "explanation": "The first resource that failed carries the real error in its status reason, and everything after it is the rollback reacting to that failure. The latest event only reports that rollback finished, and drift detection compares live resources with the template rather than explaining a failed update."
    },
    {
      "id": "d4-q5", "skill": "4.2.1", "type": "single", "difficulty": "easy",
      "question": "A developer wants a Lambda function to publish a custom metric for each processed payment with the least added latency and without making extra AWS API calls from the function. What should they use?",
      "options": ["Call PutMetricData once per invocation inside the handler", "Write log lines in CloudWatch Embedded Metric Format", "Store counts in a DynamoDB table and graph them in a dashboard", "Turn on X-Ray active tracing for the function"],
      "answer": [1],
      "explanation": "EMF log lines are printed to standard output and CloudWatch extracts the metrics from the logs asynchronously, so the function makes no metric API call. PutMetricData works but adds a synchronous network call per invocation, and X-Ray produces traces, not custom business metrics."
    },
    {
      "id": "d4-q6", "skill": "4.2.1", "type": "multi", "difficulty": "medium",
      "question": "A team runs several microservices on Lambda that call each other through SQS and HTTP. Engineers struggle to follow one customer request through the logs of all the services. Which TWO changes make this easiest? (Choose two.)",
      "options": ["Write logs as structured JSON with consistent field names", "Increase the log retention period on every log group", "Send all services' logs to one log stream", "Lower the log level to DEBUG in production", "Pass a correlation id between services and include it in every log line"],
      "answer": [0, 4],
      "explanation": "A shared correlation id lets one Logs Insights query join the lines of a single request across log groups, and JSON fields make that filter reliable. Longer retention or more verbose logs do not link entries together, and many concurrent environments cannot sensibly share one log stream."
    },
    {
      "id": "d4-q7", "skill": "4.2.1", "type": "single", "difficulty": "medium",
      "question": "The on-call team is paged too often because a 5XXError alarm fires during brief spikes that recover on their own. They only want a page when 5XX errors are high and the p99 latency alarm is also in ALARM. What should the developer configure?",
      "options": ["A metric math expression that adds the two metrics together", "An anomaly detection band on the 5XXError metric", "A composite alarm that uses AND over the two existing alarms, with an SNS action", "A metric filter on the API Gateway access log"],
      "answer": [2],
      "explanation": "A composite alarm combines the states of other alarms with AND, OR and NOT, so it pages only when both conditions are true. Anomaly detection changes how one metric is judged but cannot require a second alarm, and adding the metrics does not express the AND rule."
    },
    {
      "id": "d4-q8", "skill": "4.2.2", "type": "single", "difficulty": "easy",
      "question": "A developer adds an orderStatus value to X-Ray traces so the team can find all traces for failed orders in the console with a filter expression. How should the value be recorded?",
      "options": ["As segment metadata", "As a CloudWatch metric dimension", "As a custom HTTP header on the response", "As a segment annotation"],
      "answer": [3],
      "explanation": "Annotations are indexed by X-Ray, so they can be used in filter expressions and trace analytics. Metadata is stored with the trace but is not indexed, which is exactly why the team would not be able to search on it."
    },
    {
      "id": "d4-q9", "skill": "4.2.2", "type": "multi", "difficulty": "medium",
      "question": "A developer enabled X-Ray in the code of a Lambda function, but no traces appear for it in the console. Which TWO checks are most likely to fix this? (Choose two.)",
      "options": ["Install the X-Ray daemon in a Lambda layer", "Raise the sampling rate to 100% in the default rule", "Turn on active tracing in the function's configuration", "Add the function to a VPC with a NAT gateway", "Allow xray:PutTraceSegments and xray:PutTelemetryRecords in the execution role"],
      "answer": [2, 4],
      "explanation": "Lambda sends trace data only when active tracing is enabled, and the execution role needs permission to write segments and telemetry. Lambda runs the tracing agent itself, so no daemon is needed, and the default sampling rule already records some traces, so sampling alone would not explain zero traces."
    },
    {
      "id": "d4-q10", "skill": "4.2.2", "type": "single", "difficulty": "hard",
      "question": "A high-traffic API is traced with X-Ray using the default sampling rule. The team is debugging an intermittent error on the POST /refunds route and wants more of those requests traced without raising tracing cost for all other routes. What should they do?",
      "options": ["Create a custom sampling rule that matches POST requests to /refunds with a higher fixed rate", "Change the default rule's fixed rate to 100%", "Move refund details from annotations to metadata", "Disable tracing on every route except /refunds in API Gateway"],
      "answer": [0],
      "explanation": "Custom sampling rules can match on service, HTTP method and URL path, and the most specific rule with the higher rate applies only to refunds. Raising the default rate traces all traffic and multiplies cost, and stage-level tracing in API Gateway cannot be switched off per route."
    },
    {
      "id": "d4-q11", "skill": "4.3.1", "type": "single", "difficulty": "medium",
      "question": "A CPU-bound Lambda function configured with 256 MB takes 12 seconds per run. A cost review shows the function is invoked thousands of times per hour with steady traffic. What should the developer do first to reduce duration, ideally without raising cost?",
      "options": ["Configure provisioned concurrency for the function", "Test larger memory settings with Lambda Power Tuning and pick the best speed and cost point", "Increase the function timeout to 15 minutes", "Add reserved concurrency equal to the current peak"],
      "answer": [1],
      "explanation": "Lambda gives CPU in proportion to memory, so a CPU-bound function often runs so much faster at higher memory that the cost per run stays flat or falls, and Power Tuning measures this. Provisioned concurrency only removes cold-start initialization, which is not the bottleneck here, and timeouts or reserved concurrency do not speed up code."
    },
    {
      "id": "d4-q12", "skill": "4.3.1", "type": "multi", "difficulty": "hard",
      "question": "An application reads product details from a DynamoDB table through an API Gateway REST API and Lambda. The same few hundred products are requested millions of times a day, latency must drop, and the data changes only a few times a day. Which TWO changes reduce latency and backend load with the least code change? (Choose two.)",
      "options": ["Enable API Gateway caching on the GET method with a suitable TTL", "Switch the read to a parallel Scan of the table", "Raise the function's reserved concurrency", "Put a DAX cluster in front of the table and use the DAX client in the function", "Use strongly consistent reads for every request"],
      "answer": [0, 3],
      "explanation": "API Gateway caching answers repeated identical GET requests without invoking Lambda at all, and DAX serves hot items from memory with a small client change. A Scan reads far more data than a key lookup, and strongly consistent reads cost more and are not served by DAX's item cache, so both move in the wrong direction."
    }
  ]
};
