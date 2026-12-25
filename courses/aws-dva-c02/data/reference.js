/* Course facts, study roadmap and reference pages. examInfo facts change: say where they come from and
   when they were checked (in `sources`). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "DVA-C02",
  "name": "AWS Certified Developer – Associate",
  "level": "Associate",
  "status": "Current exam version DVA-C02 (checked 2026-12)",
  "questions": "65 questions: 50 scored and 15 unscored. Multiple choice (one correct answer of four) and multiple response (two or more correct answers of five or more).",
  "duration": "130 minutes",
  "durationNote": "Candidates whose first language is not English can request an extra 30 minutes (ESL accommodation) before booking — check the official page.",
  "scoring": "Pass/fail. Scaled score from 100 to 1,000; the passing score is 720. Compensatory scoring: you need to pass the exam overall, not each domain. Unanswered questions count as wrong; there is no penalty for guessing.",
  "passingScore": 720,
  "price": "150 USD (plus tax). Local-currency prices are on the AWS exam pricing page — check the official page.",
  "languages": "English, Japanese, Korean, Simplified Chinese and several other languages — check the official page for the current list.",
  "delivery": "Pearson VUE testing centre or online proctored exam.",
  "validity": "3 years. Recertify by passing the current version of the exam (or a higher-level AWS certification) — check the official page.",
  "retake": "If you fail, wait 14 days before retaking; each attempt is paid in full — check the official policy page.",
  "officialUrl": "https://aws.amazon.com/certification/certified-developer-associate/",
  "domains": [
    { "n": 1, "title": "Development with AWS Services", "weight": 32 },
    { "n": 2, "title": "Security", "weight": 26 },
    { "n": 3, "title": "Deployment", "weight": 24 },
    { "n": 4, "title": "Troubleshooting and Optimization", "weight": 18 }
  ],
  "audience": "Developers who build, deploy and debug cloud applications on AWS. AWS recommends at least one year of hands-on experience developing and maintaining applications with AWS services.",
  "notes": [
    "This is an independent study guide. It is not affiliated with, endorsed by or sponsored by Amazon Web Services (AWS). AWS and the exam names are trademarks of Amazon.com, Inc. or its affiliates.",
    "Domain weights (32/26/24/18), question count, 130-minute duration and the 720 pass mark come from the DVA-C02 exam guide.",
    "Price, languages, the ESL extra time and the retake wait change from time to time: confirm them on the official pages before booking.",
    "Practice exams here have 50 questions in 130 minutes, so they are a little gentler on time than the real 65-question exam. Practise pacing at about 2 minutes per question."
  ],
  "sources": [
    { "title": "AWS Certified Developer – Associate: official exam page", "url": "https://aws.amazon.com/certification/certified-developer-associate/" },
    { "title": "AWS Certified Developer – Associate (DVA-C02) Exam Guide", "url": "https://docs.aws.amazon.com/aws-certification/latest/developer-associate-02/developer-associate-02.html" },
    { "title": "AWS Certification policies", "url": "https://aws.amazon.com/certification/policies/" },
    { "title": "AWS Certification: Recertification", "url": "https://aws.amazon.com/certification/recertification/" }
  ],
  "examsIntro": "Two timed practice exams of 50 original scenario questions each in 130 minutes, weighted like the real exam (32/26/24/18). Exam 2 is harder, with more multi-service and edge-case scenarios. Your scaled score is estimated from your percentage; aim for 80% or more on both before you book the real exam.",
  "servicesTitle": "Key services cheat sheet"
};
/* Study plan shown on the Roadmap page. `auto` ticks an item by itself:
   task:<id>[,<id>] = all lessons of those tasks read · quiz:<domain> = 80%+ on that domain quiz ·
   exam:<examId> = that practice exam sat · examall:<id>,<id> · quizany:weak = any weak-skills quiz. */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "Week", title: "Domain 1 · Development with AWS Services, part 1 (32%)", hours: "6–7 h", items: [
    { id: "r1a", t: "Read the exam facts and book a target date about 6 weeks out", link: "#reference" },
    { id: "r1b", t: "Task 1.1 lessons: messaging, the SDK and API Gateway", link: "#learn-d1", auto: "task:1.1" },
    { id: "r1c", t: "Task 1.2 lessons: Lambda configuration, invocation and concurrency", link: "#learn-d1", auto: "task:1.2" },
    { id: "r1d", t: "Build a small Lambda + API Gateway + SQS app in a sandbox account", link: "#learn-d1" }] },
  { n: 2, label: "Week", title: "Domain 1 · Data stores (32%)", hours: "5–6 h", items: [
    { id: "r2a", t: "Task 1.3 lessons: DynamoDB modelling and operations, S3 and caching", link: "#learn-d1", auto: "task:1.3" },
    { id: "r2b", t: "Practise RCU and WCU maths until it is automatic", link: "#learn-d1" },
    { id: "r2c", t: "Score 80%+ on the Domain 1 quiz", link: "#quiz-d1", auto: "quiz:d1" }] },
  { n: 3, label: "Week", title: "Domain 2 · Security (26%)", hours: "5–6 h", items: [
    { id: "r3a", t: "Task 2.1 lessons: IAM for code, Cognito and API authorizers", link: "#learn-d2", auto: "task:2.1" },
    { id: "r3b", t: "Tasks 2.2 and 2.3 lessons: KMS, encryption and secrets", link: "#learn-d2", auto: "task:2.2,2.3" },
    { id: "r3c", t: "Score 80%+ on the Domain 2 quiz", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 4, label: "Week", title: "Domain 3 · Deployment (24%)", hours: "5–6 h", items: [
    { id: "r4a", t: "Tasks 3.1 and 3.2 lessons: SAM, CloudFormation, configuration and testing", link: "#learn-d3", auto: "task:3.1,3.2" },
    { id: "r4b", t: "Tasks 3.3 and 3.4 lessons: deployment strategies, CI/CD, Elastic Beanstalk and containers", link: "#learn-d3", auto: "task:3.3,3.4" },
    { id: "r4c", t: "Score 80%+ on the Domain 3 quiz", link: "#quiz-d3", auto: "quiz:d3" }] },
  { n: 5, label: "Week", title: "Domain 4 · Troubleshooting and Optimization (18%) and Practice Exam 1", hours: "6 h", items: [
    { id: "r5a", t: "Tasks 4.1–4.3 lessons: logs, metrics, X-Ray and tuning", link: "#learn-d4", auto: "task:4.1,4.2,4.3" },
    { id: "r5b", t: "Score 80%+ on the Domain 4 quiz", link: "#quiz-d4", auto: "quiz:d4" },
    { id: "r5c", t: "Sit Practice Exam 1 (timed, no notes)", link: "#exams", auto: "exam:exam1" },
    { id: "r5d", t: "Take a weak-skills quiz", link: "#weak", auto: "quizany:weak" }] },
  { n: 6, label: "Week", title: "Practice Exam 2 and final review", hours: "5 h", items: [
    { id: "r6a", t: "Sit Practice Exam 2 (timed, no notes)", link: "#exams", auto: "exam:exam2" },
    { id: "r6b", t: "Score 80%+ on both practice exams", link: "#exams", auto: "examall:exam1,exam2" },
    { id: "r6c", t: "Run all flashcards once and reread the services cheat sheet", link: "#flashcards" },
    { id: "r6d", t: "Confirm your booking, ID and test setup", link: "#reference" }] }
];
window.COURSE_DATA.resources = [
  { "category": "Official exam", "title": "DVA-C02 official exam page", "url": "https://aws.amazon.com/certification/certified-developer-associate/", "why": "Booking, price, languages and the latest exam news." },
  { "category": "Official exam", "title": "DVA-C02 Exam Guide", "url": "https://docs.aws.amazon.com/aws-certification/latest/developer-associate-02/developer-associate-02.html", "why": "The official domains, task statements, in-scope services and scoring rules." },
  { "category": "Official exam", "title": "AWS Certification policies", "url": "https://aws.amazon.com/certification/policies/", "why": "Retakes, accommodations, rescheduling and conduct rules." },
  { "category": "Skill Builder", "title": "AWS Skill Builder", "url": "https://skillbuilder.aws/", "why": "Official exam prep plans, practice question sets and hands-on labs." },
  { "category": "Developer docs", "title": "AWS Lambda Developer Guide", "url": "https://docs.aws.amazon.com/lambda/latest/dg/welcome.html", "why": "Invocation models, concurrency, event sources and limits." },
  { "category": "Developer docs", "title": "Amazon DynamoDB Developer Guide", "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html", "why": "Keys, indexes, capacity, consistency, transactions and streams." },
  { "category": "Developer docs", "title": "AWS SAM Developer Guide", "url": "https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/what-is-sam.html", "why": "Templates, the SAM CLI, local testing and gradual deployments." },
  { "category": "Developer docs", "title": "AWS X-Ray Developer Guide", "url": "https://docs.aws.amazon.com/xray/latest/devguide/aws-xray.html", "why": "Tracing concepts: segments, annotations, sampling and the service map." },
  { "category": "Architecture", "title": "Serverless Applications Lens (Well-Architected)", "url": "https://docs.aws.amazon.com/wellarchitected/latest/serverless-applications-lens/welcome.html", "why": "Best practices for the serverless patterns the exam favours." }
];
window.COURSE_DATA.services = [
  { "name": "AWS Lambda", "what": "Runs your code in response to events without managing servers; up to 15 minutes per invocation and 128 MB–10,240 MB of memory.", "businessUse": "APIs, event processing, glue code between services, scheduled jobs.", "pricing": "Per request plus per GB-second of duration; provisioned concurrency billed separately.", "chooseWhen": "Short, event-driven work with spiky or unpredictable traffic.", "examAngle": "Invocation types and retries, reserved vs provisioned concurrency, layers, environment variables, memory tuning, destinations and partial batch responses.", "sources": [{ "title": "AWS Lambda Developer Guide", "url": "https://docs.aws.amazon.com/lambda/latest/dg/welcome.html" }] },
  { "name": "Amazon API Gateway", "what": "Managed front door for REST, HTTP and WebSocket APIs.", "businessUse": "Expose Lambda functions and backends as secure, throttled APIs.", "pricing": "Per million API calls plus data transfer; optional cache billed per hour.", "chooseWhen": "You need an API with auth, throttling, stages and integrations.", "examAngle": "Proxy vs non-proxy integration, stages and stage variables, authorizers, CORS, 502/504 errors, caching and usage plans.", "sources": [{ "title": "Amazon API Gateway Developer Guide", "url": "https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html" }] },
  { "name": "Amazon DynamoDB", "what": "Serverless key-value and document database with single-digit-millisecond latency.", "businessUse": "Session stores, carts, user profiles, high-scale app data.", "pricing": "On-demand per request, or provisioned RCU/WCU; storage per GB.", "chooseWhen": "Known access patterns at any scale with no servers to manage.", "examAngle": "Partition key design, LSI vs GSI, Query vs Scan, RCU/WCU maths, conditional writes, transactions, TTL, Streams and DAX.", "sources": [{ "title": "Amazon DynamoDB Developer Guide", "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html" }] },
  { "name": "Amazon SQS", "what": "Fully managed message queue (standard and FIFO).", "businessUse": "Decouple producers from consumers and buffer bursts of work.", "pricing": "Per million requests; the first million each month is free.", "chooseWhen": "Work can be processed asynchronously by one consumer group.", "examAngle": "Visibility timeout, long polling, dead-letter queues, FIFO ordering with message group IDs and deduplication, Lambda batch failures.", "sources": [{ "title": "Amazon SQS Developer Guide", "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" }] },
  { "name": "Amazon SNS and Amazon EventBridge", "what": "SNS: pub/sub fan-out to many subscribers. EventBridge: event bus with content-based rules, schedules and SaaS sources.", "businessUse": "Notify many systems of one event; route events between services and accounts.", "pricing": "Per million publishes or events, plus deliveries.", "chooseWhen": "SNS for simple high-throughput fan-out; EventBridge for rich routing rules and schedules.", "examAngle": "SNS + SQS fan-out, SNS filter policies, EventBridge rules and targets, scheduled invocations.", "sources": [{ "title": "Amazon EventBridge User Guide", "url": "https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html" }] },
  { "name": "AWS Step Functions", "what": "Serverless workflow orchestration with state machines.", "businessUse": "Multi-step processes with retries, branching and human approval.", "pricing": "Standard: per state transition. Express: per request and duration.", "chooseWhen": "You need visible, retryable orchestration instead of Lambda calling Lambda.", "examAngle": "Standard vs Express workflows, Retry and Catch, wait for callback.", "sources": [{ "title": "AWS Step Functions Developer Guide", "url": "https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html" }] },
  { "name": "Amazon Cognito", "what": "User pools for sign-up and sign-in (JWT tokens); identity pools for temporary AWS credentials.", "businessUse": "Customer login for web and mobile apps, social and enterprise federation.", "pricing": "Per monthly active user, with a free tier.", "chooseWhen": "Your app needs end-user identities without building auth yourself.", "examAngle": "User pool vs identity pool, Cognito authorizer on API Gateway, tokens, guest access.", "sources": [{ "title": "Amazon Cognito Developer Guide", "url": "https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html" }] },
  { "name": "AWS KMS", "what": "Managed encryption keys and cryptographic operations.", "businessUse": "Encrypt data at rest across AWS services and in your own code.", "pricing": "Per customer managed key per month plus per API request.", "chooseWhen": "You need control over keys, key policies, rotation and audit.", "examAngle": "Envelope encryption with GenerateDataKey, the 4 KB direct-encrypt limit, key policies and grants, request quotas, S3 Bucket Keys.", "sources": [{ "title": "AWS KMS Developer Guide", "url": "https://docs.aws.amazon.com/kms/latest/developerguide/overview.html" }] },
  { "name": "AWS Secrets Manager and Parameter Store", "what": "Secrets Manager stores and rotates secrets; Systems Manager Parameter Store holds configuration and SecureString values.", "businessUse": "Keep passwords, API keys and config out of code.", "pricing": "Secrets Manager per secret per month plus API calls; Parameter Store standard parameters are free.", "chooseWhen": "Secrets Manager for automatic rotation; Parameter Store for config and simple secrets.", "examAngle": "Automatic rotation, SecureString with KMS, caching secrets in Lambda, never in environment variables in plain text.", "sources": [{ "title": "AWS Secrets Manager User Guide", "url": "https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html" }] },
  { "name": "AWS SAM and AWS CloudFormation", "what": "Infrastructure as code: CloudFormation templates, with SAM as a serverless shorthand and CLI.", "businessUse": "Repeatable, reviewable deployments of whole applications.", "pricing": "No extra charge; you pay for the resources created.", "chooseWhen": "Always, for anything beyond a quick experiment.", "examAngle": "Transform line, sam build/package/deploy, sam local, change sets, intrinsic functions, DeploymentPreference for gradual Lambda deploys.", "sources": [{ "title": "AWS SAM Developer Guide", "url": "https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/what-is-sam.html" }] },
  { "name": "AWS CodePipeline, CodeBuild and CodeDeploy", "what": "Managed CI/CD: pipeline orchestration, build and test, and deployment to EC2, Lambda and ECS.", "businessUse": "Automated, gated releases from source to production.", "pricing": "CodePipeline per pipeline or action minute; CodeBuild per build minute; CodeDeploy free for EC2/Lambda/ECS.", "chooseWhen": "You want AWS-native CI/CD with approvals and automatic rollback.", "examAngle": "buildspec.yml phases, appspec.yml hooks and their order, canary and linear Lambda deployments, manual approvals, rollback on alarm.", "sources": [{ "title": "AWS CodeDeploy User Guide", "url": "https://docs.aws.amazon.com/codedeploy/latest/userguide/welcome.html" }] },
  { "name": "AWS Elastic Beanstalk", "what": "Managed platform that deploys and runs web apps and workers on EC2.", "businessUse": "Run a traditional web app without building the infrastructure yourself.", "pricing": "No extra charge; you pay for the EC2, load balancer and other resources.", "chooseWhen": "A standard web stack where you want deployment policies handled for you.", "examAngle": "All at once, rolling, rolling with additional batch, immutable and traffic splitting; CNAME swap for blue/green; .ebextensions.", "sources": [{ "title": "AWS Elastic Beanstalk Developer Guide", "url": "https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/Welcome.html" }] },
  { "name": "Amazon CloudWatch", "what": "Logs, metrics, alarms, dashboards and Logs Insights queries.", "businessUse": "See what your application is doing and get alerted when it misbehaves.", "pricing": "Per GB of logs ingested and stored, per custom metric, per alarm and per query.", "chooseWhen": "Always: it is the default observability tool on AWS.", "examAngle": "Logs Insights queries, metric filters, custom metrics and EMF, alarms with SNS, high-resolution metrics.", "sources": [{ "title": "Amazon CloudWatch User Guide", "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html" }] },
  { "name": "AWS X-Ray", "what": "Distributed tracing across services with a service map.", "businessUse": "Find which hop of a request is slow or failing.", "pricing": "Per trace recorded and retrieved, with a free tier.", "chooseWhen": "A request crosses several services and you need to see where time goes.", "examAngle": "Segments and subsegments, annotations (indexed) vs metadata, sampling rules, active tracing, daemon or ADOT collector.", "sources": [{ "title": "AWS X-Ray Developer Guide", "url": "https://docs.aws.amazon.com/xray/latest/devguide/aws-xray.html" }] },
  { "name": "Amazon ElastiCache", "what": "Managed in-memory caching with Valkey, Redis OSS or Memcached.", "businessUse": "Cut database load and latency for hot data and sessions.", "pricing": "Per node hour, or serverless per GB stored and per request unit.", "chooseWhen": "Read-heavy data that tolerates a short TTL, or shared session state.", "examAngle": "Lazy loading vs write-through, TTLs, Redis/Valkey vs Memcached features.", "sources": [{ "title": "Amazon ElastiCache User Guide", "url": "https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html" }] }
];
window.COURSE_DATA.glossary = [
  { "term": "Event source mapping", "def": "A Lambda resource that polls a stream or queue (SQS, Kinesis, DynamoDB Streams) and invokes the function with batches of records.", "domain": 1 },
  { "term": "Asynchronous invocation", "def": "Lambda queues the event and returns at once; it retries failed attempts twice and can send results to destinations.", "domain": 1 },
  { "term": "Reserved concurrency", "def": "The maximum number of concurrent instances set aside for one function; it also caps that function.", "domain": 1 },
  { "term": "Provisioned concurrency", "def": "Pre-initialized Lambda execution environments that remove cold starts for a set number of requests.", "domain": 1 },
  { "term": "Cold start", "def": "The extra latency when Lambda creates a new execution environment and runs initialization code.", "domain": 1 },
  { "term": "Lambda layer", "def": "A .zip archive of libraries or runtime code shared by several functions.", "domain": 1 },
  { "term": "Visibility timeout", "def": "How long an SQS message stays hidden after a consumer receives it, before it can be received again.", "domain": 1 },
  { "term": "Dead-letter queue (DLQ)", "def": "A queue that receives messages that could not be processed after a set number of attempts.", "domain": 1 },
  { "term": "Long polling", "def": "An SQS receive call that waits up to 20 seconds for messages, cutting empty responses and cost.", "domain": 1 },
  { "term": "Exponential backoff with jitter", "def": "Retrying with growing, randomized waits so throttled clients do not retry in lockstep.", "domain": 1 },
  { "term": "Idempotency", "def": "Processing the same request more than once has the same effect as processing it once.", "domain": 1 },
  { "term": "Partition key", "def": "The DynamoDB attribute whose hash decides which partition stores an item; choose high cardinality.", "domain": 1 },
  { "term": "Global secondary index (GSI)", "def": "A DynamoDB index with a different partition key, added at any time, eventually consistent only.", "domain": 1 },
  { "term": "Local secondary index (LSI)", "def": "A DynamoDB index with the same partition key and a different sort key, created with the table.", "domain": 1 },
  { "term": "Read capacity unit (RCU)", "def": "One strongly consistent read per second of up to 4 KB, or two eventually consistent reads.", "domain": 1 },
  { "term": "Write capacity unit (WCU)", "def": "One write per second of an item up to 1 KB.", "domain": 1 },
  { "term": "Conditional write", "def": "A DynamoDB write that succeeds only if a condition holds; used for optimistic locking.", "domain": 1 },
  { "term": "Presigned URL", "def": "A time-limited URL that lets someone upload or download one S3 object without AWS credentials.", "domain": 1 },
  { "term": "Lazy loading", "def": "A caching strategy that fills the cache only on a miss; data can go stale until the TTL expires.", "domain": 1 },
  { "term": "Write-through", "def": "A caching strategy that updates the cache every time the database is written.", "domain": 1 },
  { "term": "Execution role", "def": "The IAM role a Lambda function assumes to call other AWS services.", "domain": 2 },
  { "term": "Resource-based policy", "def": "A policy attached to a resource (S3 bucket, Lambda function, KMS key) that says who may use it.", "domain": 2 },
  { "term": "AssumeRole", "def": "The STS API that returns temporary credentials for an IAM role, also across accounts.", "domain": 2 },
  { "term": "User pool", "def": "A Cognito user directory that signs users in and issues JWT tokens.", "domain": 2 },
  { "term": "Identity pool", "def": "Cognito federated identities that exchange a login (or guest access) for temporary AWS credentials.", "domain": 2 },
  { "term": "Lambda authorizer", "def": "A Lambda function that API Gateway calls to allow or deny a request, returning an IAM policy.", "domain": 2 },
  { "term": "Envelope encryption", "def": "Encrypting data with a data key and then encrypting that data key with a KMS key.", "domain": 2 },
  { "term": "GenerateDataKey", "def": "The KMS API that returns a plaintext data key and the same key encrypted under a KMS key.", "domain": 2 },
  { "term": "SSE-KMS", "def": "S3 server-side encryption with AWS KMS keys, giving key policies and an audit trail.", "domain": 2 },
  { "term": "SecureString", "def": "A Parameter Store parameter type whose value is encrypted with KMS.", "domain": 2 },
  { "term": "Secret rotation", "def": "Changing a secret on a schedule; Secrets Manager does it automatically with a Lambda function.", "domain": 2 },
  { "term": "AWS SAM", "def": "The AWS Serverless Application Model: a CloudFormation extension and CLI for serverless apps.", "domain": 3 },
  { "term": "Change set", "def": "A preview of the changes CloudFormation will make to a stack before you run them.", "domain": 3 },
  { "term": "buildspec.yml", "def": "The CodeBuild file that lists build phases, commands, environment variables and artifacts.", "domain": 3 },
  { "term": "appspec.yml", "def": "The CodeDeploy file that maps files and lifecycle event hooks for a deployment.", "domain": 3 },
  { "term": "Lambda alias", "def": "A named pointer to a Lambda version that can split traffic between two versions.", "domain": 3 },
  { "term": "Canary deployment", "def": "Shifting a small share of traffic to the new version first, then the rest after a wait.", "domain": 3 },
  { "term": "Linear deployment", "def": "Shifting traffic to the new version in equal steps at equal intervals.", "domain": 3 },
  { "term": "Immutable deployment", "def": "Deploying onto brand-new instances and swapping them in only when healthy.", "domain": 3 },
  { "term": "AWS AppConfig", "def": "A capability of Systems Manager for validated, gradual deployment of configuration and feature flags.", "domain": 3 },
  { "term": "CloudWatch Logs Insights", "def": "An interactive query language for searching and aggregating CloudWatch log data.", "domain": 4 },
  { "term": "Metric filter", "def": "A pattern that turns matching log events into a CloudWatch metric.", "domain": 4 },
  { "term": "Embedded Metric Format (EMF)", "def": "A JSON log structure that CloudWatch turns into custom metrics automatically.", "domain": 4 },
  { "term": "Segment", "def": "The X-Ray record of the work one service did for a request; subsegments break it down further.", "domain": 4 },
  { "term": "Annotation", "def": "An indexed key-value pair on an X-Ray trace that you can filter on; metadata is not indexed.", "domain": 4 },
  { "term": "Sampling rule", "def": "An X-Ray setting that decides what share of requests are traced.", "domain": 4 },
  { "term": "AWS CloudTrail", "def": "The record of API calls made in an account: who called what, when and from where.", "domain": 4 }
];
