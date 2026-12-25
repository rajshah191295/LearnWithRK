/* Domain 2: Design Resilient Architectures (26%). All explanations, scenarios and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
  "id": "d2",
  "number": 2,
  "title": "Design Resilient Architectures",
  "weight": 26,
  "summary": "This domain tests whether a design keeps working when parts fail or load spikes. You decouple components with queues and events, scale stateless tiers automatically, spread data across Availability Zones and Regions, and pick a disaster recovery strategy that matches the business RTO and RPO.",
  "objectives": [
    "Decouple producers and consumers with SQS, SNS and EventBridge.",
    "Choose serverless and container services that scale without servers to manage.",
    "Build stateless web tiers behind Elastic Load Balancing and Auto Scaling.",
    "Use Multi-AZ, replicas and global data services to survive failures.",
    "Match backup and restore, pilot light, warm standby or active/active to RTO and RPO targets."
  ],
  "tasks": [
    {
      "id": "2.1",
      "title": "Design scalable and loosely coupled architectures",
      "lessons": [
        {
          "id": "2.1.1",
          "skill": "Decouple components with SQS queues, SNS topics and EventBridge events.",
          "title": "Decoupling with queues, topics and events",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "A **loosely coupled** system lets one part slow down or fail without taking the others with it. The usual cure for a tier that drops work during spikes is a **queue in the middle**: producers write messages, consumers read at their own pace." },
            { "type": "table", "headers": ["Service", "Pattern", "Key facts"], "rows": [
              ["Amazon SQS standard", "Queue (one consumer group pulls)", "Nearly unlimited throughput, at-least-once delivery, best-effort order"],
              ["Amazon SQS FIFO", "Ordered queue", "Exactly-once processing, order per message group ID, lower throughput (higher with high-throughput mode)"],
              ["Amazon SNS", "Publish/subscribe push", "One message to many subscribers: SQS, Lambda, HTTP, email, SMS"],
              ["Amazon EventBridge", "Event bus with rules", "Routes events by content to many targets; SaaS and AWS service events; scheduler"],
              ["Amazon MQ", "Managed ActiveMQ / RabbitMQ", "Lift-and-shift for apps using JMS, AMQP, MQTT"]
            ] },
            { "type": "h", "text": "SQS settings you must know" },
            { "type": "ul", "items": [
              "**Visibility timeout**: how long a received message is hidden; set it longer than processing time or messages get processed twice.",
              "**Dead-letter queue (DLQ)**: catches messages that fail `maxReceiveCount` times so they stop blocking the queue.",
              "**Long polling** (`WaitTimeSeconds` up to 20) cuts empty responses and cost.",
              "**Message retention** is up to 14 days; maximum message size is 256 KB (larger payloads go to S3 with a pointer).",
              "Scale consumers with an Auto Scaling policy on **queue depth per instance**."
            ] },
            { "type": "callout", "kind": "tip", "title": "Fan-out", "text": "To send one order event to billing, shipping and analytics independently, publish to an **SNS topic** with **three SQS queues** subscribed. Each consumer gets its own copy and can fail or retry alone." },
            { "type": "scenario", "situation": "An image upload service calls a resize service directly. When uploads spike, the resize servers are overwhelmed and uploads fail.", "question": "How do you make the design resilient?", "answer": "Put an **SQS queue** between upload and resize. Uploads succeed as soon as the message is stored, and an Auto Scaling group of workers drains the queue, scaling on the backlog." }
          ],
          "keyTerms": [
            { "term": "Loose coupling", "def": "Designing components so a failure or slowdown in one does not directly break another." },
            { "term": "Visibility timeout", "def": "The time an SQS message stays hidden after a consumer receives it." },
            { "term": "Dead-letter queue", "def": "A queue that receives messages that could not be processed after several attempts." },
            { "term": "Fan-out", "def": "Sending one message to many subscribers, usually SNS to several SQS queues." },
            { "term": "Message group ID", "def": "The FIFO queue key that keeps messages in order within a group." }
          ],
          "examTips": [
            "\"Must be processed in order, exactly once\" → SQS FIFO.",
            "Duplicate processing → visibility timeout shorter than processing time.",
            "Route events by content to many targets, or react to SaaS events → EventBridge."
          ],
          "sources": [
            { "title": "Amazon SQS Developer Guide", "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" },
            { "title": "Amazon SNS Developer Guide: Fanout to SQS queues", "url": "https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html" },
            { "title": "Amazon EventBridge User Guide", "url": "https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html" }
          ]
        },
        {
          "id": "2.1.2",
          "skill": "Build with serverless and container services: Lambda, API Gateway, Step Functions, ECS, EKS and Fargate.",
          "title": "Serverless and container building blocks",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Managed compute removes servers from your list of things that can break. The exam rewards answers with the **least operational overhead** when they still meet the requirements." },
            { "type": "table", "headers": ["Service", "Best for", "Limits to remember"], "rows": [
              ["AWS Lambda", "Event-driven code, APIs, file processing", "Max 15 minutes per invocation; memory up to 10 GB"],
              ["Amazon API Gateway", "Managed REST, HTTP and WebSocket APIs", "Throttling, caching, auth with Cognito or Lambda authorizers"],
              ["AWS Step Functions", "Orchestrating multi-step workflows with retries", "Standard (long, auditable) vs Express (high-volume, short)"],
              ["Amazon ECS", "Running containers with AWS-native orchestration", "EC2 or Fargate launch types"],
              ["Amazon EKS", "Kubernetes on AWS", "Pick when the team already uses Kubernetes tooling"],
              ["AWS Fargate", "Serverless capacity for ECS/EKS tasks", "No instances to patch or scale"]
            ] },
            { "type": "ul", "items": [
              "Job longer than 15 minutes → not Lambda; use Fargate, AWS Batch or Step Functions orchestrating shorter steps.",
              "Lambda in a VPC reaches private resources; it needs a NAT gateway or VPC endpoints to reach AWS public APIs.",
              "Use Step Functions instead of chaining Lambdas that call each other — it handles state, retries and error branches."
            ] },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "\"Containerised app, team does not want to manage servers\" → **ECS on Fargate**. \"Already standardised on Kubernetes\" → **EKS** (with Fargate or managed node groups)." },
            { "type": "scenario", "situation": "An order workflow must validate payment, reserve stock, and email the customer, with a retry if the stock service is slow and a refund step if it fails.", "question": "Which service coordinates this with the least custom code?", "answer": "**AWS Step Functions** (Standard workflow). It models each step, built-in retries with back-off and a catch branch for the refund, with a visual history of every execution." }
          ],
          "keyTerms": [
            { "term": "AWS Lambda", "def": "Runs code in response to events without servers, billed per request and duration." },
            { "term": "AWS Fargate", "def": "Serverless compute engine for containers on ECS and EKS." },
            { "term": "AWS Step Functions", "def": "A visual workflow service that coordinates steps with state, retries and error handling." },
            { "term": "Amazon API Gateway", "def": "A managed service for creating, securing and throttling APIs." },
            { "term": "Task definition", "def": "The ECS blueprint describing the containers, CPU, memory and IAM role of a task." }
          ],
          "examTips": [
            "Runtime over 15 minutes rules out Lambda.",
            "Workflow with branches, waits and retries → Step Functions.",
            "Least operational overhead for containers → Fargate."
          ],
          "sources": [
            { "title": "AWS Lambda Developer Guide", "url": "https://docs.aws.amazon.com/lambda/latest/dg/welcome.html" },
            { "title": "Amazon ECS Developer Guide: AWS Fargate", "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html" },
            { "title": "AWS Step Functions Developer Guide", "url": "https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html" }
          ]
        },
        {
          "id": "2.1.3",
          "skill": "Scale stateless tiers with Elastic Load Balancing and EC2 Auto Scaling.",
          "title": "Load balancing, Auto Scaling and stateless design",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "A resilient web tier is a group of **identical, stateless instances** across at least two Availability Zones behind a load balancer. If an instance fails its health check, the **Auto Scaling group** replaces it; if load grows, it adds more." },
            { "type": "table", "headers": ["Load balancer", "Layer", "Choose when"], "rows": [
              ["Application Load Balancer", "7 (HTTP/HTTPS)", "Path- or host-based routing, containers, Lambda targets, WAF, Cognito auth"],
              ["Network Load Balancer", "4 (TCP/UDP/TLS)", "Millions of requests per second, ultra-low latency, static IP / Elastic IP per AZ"],
              ["Gateway Load Balancer", "3 (IP)", "Inserting third-party firewalls or inspection appliances"]
            ] },
            { "type": "h", "text": "Keep instances stateless" },
            { "type": "ul", "items": [
              "Store session data in **ElastiCache** or **DynamoDB**, not on the instance; avoid relying on sticky sessions.",
              "Keep uploads in **S3** or shared files in **EFS**.",
              "Bake configuration into a **launch template** so any new instance is identical.",
              "Use **ELB health checks** in the ASG so instances that fail the app check are replaced, not only those that fail EC2 status checks."
            ] },
            { "type": "callout", "kind": "warning", "title": "Single AZ is a single point of failure", "text": "An ASG with min 2 instances in one AZ still goes down with that AZ. Spread subnets across **at least two AZs**." },
            { "type": "scenario", "situation": "Users get logged out whenever the Auto Scaling group scales in, because sessions are stored in instance memory.", "question": "What change fixes this while keeping scaling?", "answer": "Move session state to **Amazon ElastiCache** (or DynamoDB) so any instance can serve any user. Sticky sessions would only hide the problem and break on scale-in." }
          ],
          "keyTerms": [
            { "term": "Auto Scaling group (ASG)", "def": "A set of EC2 instances that is kept at a desired size and scaled by policies." },
            { "term": "Launch template", "def": "The saved configuration (AMI, type, security groups, user data) used to start instances." },
            { "term": "Health check", "def": "A probe the load balancer or ASG uses to decide whether an instance is healthy." },
            { "term": "Stateless", "def": "A server that keeps no user data locally, so any copy can handle any request." },
            { "term": "Cross-zone load balancing", "def": "Spreading traffic evenly across targets in all enabled AZs." }
          ],
          "examTips": [
            "Static IP for whitelisting, TCP/UDP, extreme performance → NLB.",
            "Route /api and /images to different target groups → ALB.",
            "Sessions lost on scale-in → move state to ElastiCache or DynamoDB."
          ],
          "sources": [
            { "title": "Elastic Load Balancing User Guide", "url": "https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html" },
            { "title": "Amazon EC2 Auto Scaling User Guide", "url": "https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html" }
          ]
        }
      ]
    },
    {
      "id": "2.2",
      "title": "Design highly available and/or fault-tolerant architectures",
      "lessons": [
        {
          "id": "2.2.1",
          "skill": "Keep data and traffic available across AZs and Regions with Multi-AZ, replicas, global tables and Route 53.",
          "title": "Multi-AZ, multi-Region and DNS failover",
          "minutes": 18,
          "content": [
            { "type": "p", "text": "**High availability** means a failure causes little or no downtime; **fault tolerance** means users notice nothing. Both start with spreading every tier across **multiple Availability Zones**, and for the strictest needs, across **Regions**." },
            { "type": "table", "headers": ["Feature", "Purpose", "Readable?"], "rows": [
              ["RDS Multi-AZ (instance)", "Synchronous standby in another AZ; automatic failover", "No — standby is not readable"],
              ["RDS Multi-AZ DB cluster", "One writer, two readable standbys in different AZs", "Yes"],
              ["RDS read replica", "Asynchronous copy to scale reads; can be cross-Region and promoted", "Yes"],
              ["Aurora", "Six copies of data across three AZs; up to 15 replicas with fast failover", "Yes"],
              ["Aurora Global Database", "Cross-Region replication, typically under a second; promote a secondary Region in DR", "Yes, in secondary Regions"],
              ["DynamoDB global tables", "Multi-Region, multi-active writes", "Yes, read and write in each Region"],
              ["S3 Cross-Region Replication", "Copies new objects to a bucket in another Region", "Yes"]
            ] },
            { "type": "h", "text": "Route 53 routing policies" },
            { "type": "ul", "items": [
              "**Failover**: active-passive with health checks.",
              "**Latency**: send users to the Region with the lowest latency.",
              "**Weighted**: split traffic by percentage (blue/green, canary).",
              "**Geolocation / geoproximity**: route by user location (content rights, data residency).",
              "**Multivalue answer**: return several healthy IPs."
            ] },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "Multi-AZ is for **availability**; read replicas are for **read scaling**. If a question asks for both, you may need both — or Aurora, which gives both in one service." },
            { "type": "scenario", "situation": "A global app runs in two Regions. If the primary Region fails, traffic must move to the secondary automatically.", "question": "What DNS setup is needed?", "answer": "A **Route 53 failover** record pair with a **health check** on the primary endpoint. When the check fails, Route 53 answers with the secondary record." }
          ],
          "keyTerms": [
            { "term": "Availability Zone", "def": "One or more isolated data centres in a Region with independent power and networking." },
            { "term": "Multi-AZ deployment", "def": "A synchronously replicated standby in another AZ with automatic failover." },
            { "term": "Read replica", "def": "An asynchronously updated copy of a database used to scale reads." },
            { "term": "Aurora Global Database", "def": "An Aurora database spanning Regions with fast storage-level replication." },
            { "term": "Route 53 health check", "def": "A check that decides whether DNS should return a record." }
          ],
          "examTips": [
            "RDS Multi-AZ standby cannot serve reads (instance deployment).",
            "Multi-Region active-active writes → DynamoDB global tables.",
            "Automatic DNS failover → Route 53 failover routing + health checks."
          ],
          "sources": [
            { "title": "Amazon RDS User Guide: Multi-AZ deployments", "url": "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html" },
            { "title": "Amazon Route 53 Developer Guide: Routing policies", "url": "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html" },
            { "title": "Amazon Aurora User Guide: Global databases", "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html" }
          ]
        },
        {
          "id": "2.2.2",
          "skill": "Match a disaster recovery strategy and AWS Backup setup to the RTO and RPO.",
          "title": "Disaster recovery strategies",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "Two numbers drive every DR design. **RPO** (recovery point objective) is how much data you can lose, measured in time. **RTO** (recovery time objective) is how long you can be down. Lower numbers cost more." },
            { "type": "table", "headers": ["Strategy", "What runs in the DR Region", "RTO / RPO", "Cost"], "rows": [
              ["Backup and restore", "Only backups (snapshots, AWS Backup copies)", "Hours / hours", "Lowest"],
              ["Pilot light", "Core data replicated; servers off or not created", "Tens of minutes / minutes", "Low"],
              ["Warm standby", "A scaled-down but working copy of the full stack", "Minutes / seconds", "Medium"],
              ["Multi-site active/active", "Full production in both Regions serving traffic", "Near zero / near zero", "Highest"]
            ] },
            { "type": "ul", "items": [
              "**AWS Backup** centralises backup plans across EBS, RDS, Aurora, DynamoDB, EFS, FSx, S3 and more, with **cross-Region and cross-account copies**.",
              "**AWS Backup Vault Lock** makes backups immutable against deletion, even by admins (ransomware protection).",
              "**AWS Elastic Disaster Recovery** continuously replicates servers (on premises or EC2) so they can launch in AWS within minutes.",
              "Infrastructure as code (**AWS CloudFormation**) lets you rebuild a Region quickly and consistently."
            ] },
            { "type": "callout", "kind": "note", "title": "Pilot light vs warm standby", "text": "In **pilot light** the app servers are not running; you must start and scale them. In **warm standby** they already run at small size and only need scaling up." },
            { "type": "scenario", "situation": "A company can tolerate 4 hours of downtime and 1 hour of data loss for an internal reporting app, and wants the cheapest option.", "question": "Which strategy fits?", "answer": "**Backup and restore** with hourly backups copied to a second Region by AWS Backup. Anything more active would cost more than the RTO/RPO require." }
          ],
          "keyTerms": [
            { "term": "RPO", "def": "Recovery point objective: the maximum acceptable data loss, measured in time." },
            { "term": "RTO", "def": "Recovery time objective: the maximum acceptable downtime." },
            { "term": "Pilot light", "def": "DR strategy with data replicated and minimal core services ready, but app servers off." },
            { "term": "Warm standby", "def": "DR strategy with a scaled-down, fully working copy always running." },
            { "term": "AWS Backup Vault Lock", "def": "A WORM setting that stops backups being deleted or altered." }
          ],
          "examTips": [
            "Read the RTO/RPO numbers first, then choose the cheapest strategy that meets them.",
            "Central, policy-based backups across services and accounts → AWS Backup.",
            "Replicate on-premises servers for fast recovery in AWS → Elastic Disaster Recovery."
          ],
          "sources": [
            { "title": "Disaster Recovery of Workloads on AWS (whitepaper)", "url": "https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-workloads-on-aws.html" },
            { "title": "AWS Backup Developer Guide", "url": "https://docs.aws.amazon.com/aws-backup/latest/devguide/whatisbackup.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d2-q1", "skill": "2.1.1", "type": "single", "difficulty": "easy",
      "question": "An order service sometimes receives 10 times its normal traffic for a few minutes, and orders are lost when the processing tier is overloaded. Which change prevents lost orders with the least redesign?",
      "options": ["Increase the instance size of the processing tier", "Use a larger RDS instance", "Add an Amazon CloudFront distribution", "Place an Amazon SQS queue between the order front end and the processing tier"],
      "answer": [3],
      "explanation": "A queue absorbs the burst and lets workers process at their own pace, so nothing is dropped. A bigger instance only raises the ceiling; a larger spike would still lose orders."
    },
    {
      "id": "d2-q2", "skill": "2.1.1", "type": "single", "difficulty": "medium",
      "question": "Workers sometimes process the same SQS message twice. Each message takes about 90 seconds to process. The queue uses default settings. What is the most likely fix?",
      "options": ["Increase the visibility timeout above the processing time", "Reduce the message retention period", "Switch to an SNS topic", "Enable long polling"],
      "answer": [0],
      "explanation": "The default visibility timeout is 30 seconds, so the message reappears while still being processed and another worker picks it up. Long polling reduces empty receives but does not stop duplicates."
    },
    {
      "id": "d2-q3", "skill": "2.1.1", "type": "multi", "difficulty": "medium",
      "question": "When a new customer signs up, three independent services (welcome email, CRM sync, fraud scoring) must each process the event, and a failure in one must not affect the others. Which TWO components build this? (Choose two.)",
      "options": ["One Amazon SQS queue per service subscribed to the topic", "An Amazon SNS topic for the sign-up event", "A single SQS queue shared by all three services", "An Application Load Balancer", "An Amazon Kinesis Data Firehose stream"],
      "answer": [0, 1],
      "explanation": "SNS-to-SQS fan-out gives each service its own durable copy to process and retry independently. A single shared queue delivers each message to only one consumer, so two services would miss events."
    },
    {
      "id": "d2-q4", "skill": "2.1.2", "type": "single", "difficulty": "medium",
      "question": "A video processing job takes 40 minutes per file and is triggered when a file lands in S3. The team wants no servers to manage. What should run the job?",
      "options": ["Amazon API Gateway", "An Amazon ECS task on AWS Fargate started by an EventBridge rule", "An AWS Lambda function", "An EC2 instance that polls S3 every minute"],
      "answer": [1],
      "explanation": "Fargate runs containers for as long as needed without servers to manage, and EventBridge can start the task on the S3 event. Lambda is tempting but stops at 15 minutes."
    },
    {
      "id": "d2-q5", "skill": "2.1.2", "type": "single", "difficulty": "medium",
      "question": "A loan approval process has eight steps, including a human approval that can take days, retries on a flaky credit-check API, and a compensating step on failure. Which service fits best?",
      "options": ["AWS Step Functions Standard workflow", "AWS Step Functions Express workflow", "Lambda functions calling each other directly", "Amazon SQS FIFO queue"],
      "answer": [0],
      "explanation": "Standard workflows can run for up to a year, support waits for callbacks such as human approval, and have built-in retries and catch branches. Express workflows are limited to five minutes, so a multi-day approval would not fit."
    },
    {
      "id": "d2-q6", "skill": "2.1.3", "type": "single", "difficulty": "easy",
      "question": "A company needs a load balancer for a TCP-based game server that must expose one static IP address per AZ for client allow-lists. Which load balancer should be used?",
      "options": ["Classic Load Balancer", "Gateway Load Balancer", "Network Load Balancer", "Application Load Balancer"],
      "answer": [2],
      "explanation": "The Network Load Balancer works at layer 4 for TCP/UDP and supports a static or Elastic IP per AZ. An ALB handles HTTP/HTTPS only and does not offer static IPs."
    },
    {
      "id": "d2-q7", "skill": "2.1.3", "type": "multi", "difficulty": "medium",
      "question": "A web tier runs in an Auto Scaling group in one AZ and stores user sessions in instance memory. Which TWO changes improve resilience? (Choose two.)",
      "options": ["Use instance store volumes for session files", "Move session data to Amazon ElastiCache", "Extend the Auto Scaling group across at least two Availability Zones", "Use larger instances", "Enable sticky sessions with a long duration"],
      "answer": [1, 2],
      "explanation": "Spreading across AZs removes the single-AZ failure point, and external session storage makes the instances stateless. Sticky sessions keep users on one instance, so they still lose sessions when that instance is replaced."
    },
    {
      "id": "d2-q8", "skill": "2.2.1", "type": "single", "difficulty": "medium",
      "question": "An RDS for PostgreSQL database must survive an AZ failure with automatic failover. Reporting queries also slow down the primary. Which solution addresses both needs?",
      "options": ["Take hourly snapshots", "Enable Multi-AZ (instance deployment) only", "Add a read replica only", "Enable Multi-AZ and add a read replica for reporting"],
      "answer": [3],
      "explanation": "Multi-AZ gives automatic failover, and a read replica offloads reporting. A Multi-AZ instance deployment's standby cannot serve reads, so Multi-AZ alone does not help reporting."
    },
    {
      "id": "d2-q9", "skill": "2.2.1", "type": "single", "difficulty": "hard",
      "question": "A gaming company needs a database where players in North America, Europe and Asia can all write with low latency, and the data stays available if a whole Region fails. Which option is best?",
      "options": ["Amazon DynamoDB global tables", "Amazon RDS with cross-Region read replicas", "Amazon ElastiCache Global Datastore", "Amazon Aurora Global Database"],
      "answer": [0],
      "explanation": "DynamoDB global tables are multi-active: every Region accepts reads and writes. Aurora Global Database has a single writer Region, so writes from other continents would travel to that Region (write forwarding still sends them there)."
    },
    {
      "id": "d2-q10", "skill": "2.2.1", "type": "single", "difficulty": "easy",
      "question": "A company wants to send 10% of users to a new application version and 90% to the current version using DNS. Which Route 53 routing policy fits?",
      "options": ["Failover", "Geolocation", "Latency", "Weighted"],
      "answer": [3],
      "explanation": "Weighted routing splits traffic by the weights you assign to records. Latency routing chooses the fastest Region per user and cannot set percentages."
    },
    {
      "id": "d2-q11", "skill": "2.2.2", "type": "single", "difficulty": "medium",
      "question": "A business-critical app needs an RTO of 10 minutes and an RPO of under 1 minute in another Region, at a lower cost than running full production twice. Which DR strategy fits?",
      "options": ["Pilot light", "Multi-site active/active", "Backup and restore", "Warm standby"],
      "answer": [3],
      "explanation": "Warm standby keeps a scaled-down working stack with continuously replicated data, so you only scale it up, meeting minutes of RTO and seconds of RPO. Pilot light needs servers to be started and configured, which risks missing a 10-minute RTO."
    },
    {
      "id": "d2-q12", "skill": "2.2.2", "type": "multi", "difficulty": "medium",
      "question": "A company wants central, policy-based backups for EBS, RDS and EFS across 20 accounts, with copies in another Region that ransomware cannot delete. Which TWO features should they use? (Choose two.)",
      "options": ["Amazon Data Lifecycle Manager for RDS", "Manual snapshots by a nightly cron job", "S3 Transfer Acceleration", "AWS Backup Vault Lock", "AWS Backup with backup policies through AWS Organizations"],
      "answer": [3, 4],
      "explanation": "AWS Backup applies backup plans across accounts and copies across Regions, and Vault Lock makes recovery points immutable. Cron-driven manual snapshots add operational work and give no protection from deletion."
    }
  ]
};
