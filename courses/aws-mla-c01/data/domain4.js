/* Domain 4: ML Solution Monitoring, Maintenance, and Security (24%). All explanations, scenarios and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d4"] = {
  "id": "d4",
  "number": 4,
  "title": "ML Solution Monitoring, Maintenance, and Security",
  "weight": 24,
  "summary": "A model in production keeps changing in value as the world changes. This domain tests whether you can detect drift and quality loss, test new models safely against live traffic, watch and tune the infrastructure and its cost, and lock down data, models and endpoints. Questions often ask for the solution with the least operational overhead that still meets a security or compliance rule.",
  "objectives": [
    "Set up SageMaker Model Monitor for data quality, model quality, bias drift and feature attribution drift.",
    "Compare models on live traffic with A/B tests and shadow tests, and add human review with Amazon A2I.",
    "Use CloudWatch, CloudTrail, X-Ray and EventBridge to observe and troubleshoot ML infrastructure.",
    "Reduce ML cost with right-sizing, Spot, Savings Plans, tagging and budgets.",
    "Apply least-privilege IAM to SageMaker roles, users and data.",
    "Isolate and encrypt ML workloads with VPCs, PrivateLink, network isolation and AWS KMS."
  ],
  "tasks": [
    {
      "id": "4.1",
      "title": "Monitor model inference",
      "lessons": [
        {
          "id": "4.1.1",
          "skill": "Detect data, model, bias and feature attribution drift with SageMaker Model Monitor, baselines and data capture.",
          "title": "Drift and SageMaker Model Monitor",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "A model is trained on yesterday's data. When live inputs or the relationship between inputs and outcomes change — **drift** — accuracy falls silently. **SageMaker Model Monitor** compares live traffic with a **baseline** on a schedule and reports violations." },
            { "type": "table", "headers": ["Monitor type", "What it compares", "Needs"], "rows": [
              ["Data quality", "Statistics and schema of live inputs vs the training baseline (missing values, types, distributions)", "Data capture + baseline from training data"],
              ["Model quality", "Live predictions vs actual outcomes (accuracy, RMSE, F1…)", "Data capture + **ground truth labels** merged later"],
              ["Bias drift", "Post-training bias metrics on live data (via SageMaker Clarify)", "Data capture + bias config"],
              ["Feature attribution drift", "Change in feature importance (SHAP values) vs the baseline", "Data capture + Clarify explainability config"]
            ] },
            { "type": "ol", "items": [
              "Enable **data capture** on the endpoint (a sampling percentage of requests and responses to S3).",
              "Run a **baselining job** on the training dataset to produce statistics and constraints.",
              "Create a **monitoring schedule** (for example hourly).",
              "Violations are written to S3 and emitted as **CloudWatch metrics**; alarms can start retraining through EventBridge."
            ] },
            { "type": "callout", "kind": "tip", "title": "Model quality needs labels", "text": "Only model quality monitoring needs the real outcome. If labels arrive weeks later (loan defaults), data quality monitoring gives the **earliest warning** because it needs no labels." },
            { "type": "scenario", "situation": "A demand model's error rose after a competitor launched, but the team only noticed a month later. Actual sales arrive one day after each prediction.", "question": "What should they set up?", "answer": "Enable data capture, upload the daily actuals as **ground truth**, and schedule a **model quality monitor** with a CloudWatch alarm on the error metric. Add a **data quality monitor** to catch input shifts even sooner." }
          ],
          "keyTerms": [
            { "term": "Data drift", "def": "A change in the distribution of input features compared with the training data." },
            { "term": "Concept drift", "def": "A change in the relationship between inputs and the target, so the same inputs mean a different outcome." },
            { "term": "Data capture", "def": "An endpoint setting that saves a sample of requests and responses to S3." },
            { "term": "Baseline", "def": "Statistics and constraints computed from training data that live data is compared against." },
            { "term": "Ground truth", "def": "The actual observed outcome, used to measure live model quality." }
          ],
          "examTips": [
            "No labels available → data quality monitor; labels available → model quality monitor.",
            "Feature importance changing → feature attribution drift (Clarify + Model Monitor).",
            "Monitor results go to CloudWatch; automate retraining from a CloudWatch alarm or EventBridge."
          ],
          "sources": [
            { "title": "Data and model quality monitoring with Amazon SageMaker Model Monitor", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor.html" },
            { "title": "Capture data from real-time endpoints", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor-data-capture-endpoint.html" }
          ]
        },
        {
          "id": "4.1.2",
          "skill": "Compare models on live traffic with A/B and shadow tests, and add human review of low-confidence predictions with Amazon A2I.",
          "title": "Testing in production and human review",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "Offline metrics do not guarantee live results. SageMaker lets you try a new model against **real traffic** in two ways that differ in one key point: **who sees the new model's answers**." },
            { "type": "table", "headers": ["Method", "How", "Customers see new model?"], "rows": [
              ["A/B test", "Two or more **production variants** with traffic weights (e.g. 90/10), or target a variant per request", "Yes, for their share of traffic"],
              ["Shadow test", "A **shadow variant** gets a copy of requests; only the production variant replies", "No"]
            ] },
            { "type": "ul", "items": [
              "Variant weights can be changed at any time with `UpdateEndpointWeightsAndCapacities`, without redeploying.",
              "Compare variants with per-variant CloudWatch metrics (latency, errors) and business metrics.",
              "**Amazon Augmented AI (A2I)** sends predictions below a confidence threshold to a **human review workflow** (your staff, vendors or Amazon Mechanical Turk). The reviewed labels can feed retraining.",
              "Retraining triggers: a schedule, a drift alarm, a drop in a business KPI, or enough newly labelled data."
            ] },
            { "type": "callout", "kind": "warning", "title": "Shadow ≠ zero cost", "text": "A shadow variant runs on its own instances and processes every copied request, so you pay for both fleets during the test." },
            { "type": "scenario", "situation": "An invoice-extraction model is right 97% of the time, but errors in low-confidence fields are costly for the finance team.", "question": "How can they keep automation but catch risky predictions?", "answer": "Use **Amazon A2I** with a human loop triggered when the confidence score is below a threshold. Reviewers correct those fields, and the corrections become new training data." }
          ],
          "keyTerms": [
            { "term": "A/B testing", "def": "Splitting live traffic between model versions to compare their real results." },
            { "term": "Shadow test", "def": "Sending a copy of production requests to a new model whose responses are logged but not returned." },
            { "term": "Amazon A2I", "def": "Amazon Augmented AI: managed human review workflows for ML predictions." },
            { "term": "Human loop", "def": "One A2I review task created when a prediction meets the activation condition." }
          ],
          "examTips": [
            "\"Validate with production traffic without affecting users\" = shadow test.",
            "\"Gradually send 10% of users to the new model and compare conversions\" = A/B test with variant weights.",
            "\"Low-confidence predictions reviewed by people\" = Amazon A2I."
          ],
          "sources": [
            { "title": "Shadow tests (Amazon SageMaker AI)", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/shadow-tests.html" },
            { "title": "Test models in production with production variants", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/model-ab-testing.html" },
            { "title": "Amazon Augmented AI", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-use-augmented-ai-a2i-human-review-loops.html" }
          ]
        }
      ]
    },
    {
      "id": "4.2",
      "title": "Monitor and optimize infrastructure and costs",
      "lessons": [
        {
          "id": "4.2.1",
          "skill": "Observe and troubleshoot ML infrastructure with CloudWatch metrics, logs and alarms, CloudTrail, X-Ray and EventBridge.",
          "title": "Observability for ML infrastructure",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "When an endpoint is slow or a job fails, you need to know **where**: in the model, in the container, in the network or in the caller. SageMaker publishes metrics and logs to **Amazon CloudWatch** automatically." },
            { "type": "table", "headers": ["Signal", "Where", "Tells you"], "rows": [
              ["ModelLatency", "CloudWatch (AWS/SageMaker)", "Time spent inside your model container"],
              ["OverheadLatency", "CloudWatch (AWS/SageMaker)", "Time SageMaker adds around the container (routing, auth)"],
              ["Invocation4XXErrors / 5XXErrors", "CloudWatch", "Bad requests vs model or container failures"],
              ["CPU, GPU, memory, disk utilisation", "CloudWatch (/aws/sagemaker/Endpoints)", "Whether instances are over- or under-sized"],
              ["Container and training logs", "CloudWatch Logs", "Stack traces, your own print statements"],
              ["API calls", "AWS CloudTrail", "Who created, updated or deleted endpoints, models and jobs"]
            ] },
            { "type": "ul", "items": [
              "**CloudWatch Logs Insights** queries logs across many log streams quickly.",
              "**CloudWatch alarms** notify through SNS or drive auto scaling and rollback.",
              "**AWS X-Ray** traces a request across API Gateway, Lambda and other services to find the slow hop.",
              "**EventBridge** receives SageMaker state changes (training job failed, endpoint in service) for automation."
            ] },
            { "type": "callout", "kind": "tip", "title": "Split the latency", "text": "High **ModelLatency** means the model or instance is the bottleneck (optimise or scale). High **OverheadLatency** with normal ModelLatency points outside the model, such as large payloads." },
            { "type": "scenario", "situation": "An endpoint was deleted on Friday night and nobody admits to it.", "question": "Where does the engineer look?", "answer": "**AWS CloudTrail** event history for the `DeleteEndpoint` API call, which shows the identity, time and source IP." }
          ],
          "keyTerms": [
            { "term": "ModelLatency", "def": "CloudWatch metric for the time a model container takes to answer a request." },
            { "term": "OverheadLatency", "def": "CloudWatch metric for the time SageMaker adds outside the container." },
            { "term": "AWS CloudTrail", "def": "A record of API calls made in an AWS account, for audit and troubleshooting." },
            { "term": "CloudWatch Logs Insights", "def": "An interactive query tool for CloudWatch Logs." },
            { "term": "AWS X-Ray", "def": "A service that traces requests through distributed applications." }
          ],
          "examTips": [
            "\"Who changed it?\" = CloudTrail. \"How is it performing?\" = CloudWatch.",
            "5XX errors point at the model or container; 4XX errors point at the request.",
            "React to a failed training job automatically = EventBridge rule on the SageMaker state change."
          ],
          "sources": [
            { "title": "Amazon SageMaker AI metrics in Amazon CloudWatch", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/monitoring-cloudwatch.html" },
            { "title": "Logging Amazon SageMaker AI API calls using AWS CloudTrail", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/logging-using-cloudtrail.html" }
          ]
        },
        {
          "id": "4.2.2",
          "skill": "Track and reduce ML spending with cost tools, tagging, right-sizing, Spot, Savings Plans and scale-to-zero options.",
          "title": "Cost optimization for ML",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "ML bills grow from three places: **idle endpoints and notebooks**, **oversized instances**, and **long training runs**. AWS gives tools to see the spend and options to cut it." },
            { "type": "table", "headers": ["Tool", "Use it to"], "rows": [
              ["AWS Cost Explorer", "See and forecast spend by service, account or tag"],
              ["AWS Budgets", "Alert (or act) when spend or usage passes a threshold"],
              ["Cost allocation tags", "Split SageMaker cost by team, project or model"],
              ["AWS Trusted Advisor / Compute Optimizer", "Find idle or oversized resources"],
              ["SageMaker Inference Recommender", "Pick the cheapest instance that meets latency"]
            ] },
            { "type": "h", "text": "Ways to pay less" },
            { "type": "ul", "items": [
              "**Managed Spot training** saves up to about 90% on training; use **checkpoints** so interrupted jobs resume.",
              "**SageMaker Savings Plans** give lower prices for a 1- or 3-year spend commitment on steady usage (endpoints, notebooks, training).",
              "**Right-size** from utilisation metrics; a GPU at 10% use is a red flag.",
              "**Serverless or asynchronous inference** stops paying when idle; **batch transform** only pays while the job runs.",
              "Turn off idle Studio apps and notebook instances (lifecycle configurations can auto-stop them)."
            ] },
            { "type": "callout", "kind": "note", "title": "Tags must be activated", "text": "Tags only appear in Cost Explorer after you **activate them as cost allocation tags** in the Billing console." },
            { "type": "scenario", "situation": "Finance asks for monthly ML spend per product team, and an alert when any team passes its budget.", "question": "What do you set up?", "answer": "Tag SageMaker resources with a `team` tag, activate it as a **cost allocation tag**, report in **Cost Explorer**, and create one **AWS Budget** per team filtered on the tag." }
          ],
          "keyTerms": [
            { "term": "Managed Spot training", "def": "SageMaker training on spare EC2 capacity at a discount, with checkpointing for interruptions." },
            { "term": "SageMaker Savings Plans", "def": "A pricing model that lowers SageMaker prices in exchange for a 1- or 3-year usage commitment." },
            { "term": "Cost allocation tag", "def": "A resource tag activated in billing so costs can be grouped by it." },
            { "term": "AWS Budgets", "def": "A service that alerts when actual or forecast cost or usage exceeds a set amount." }
          ],
          "examTips": [
            "\"Cut training cost, job can tolerate interruption\" = managed Spot training with checkpoints.",
            "\"Steady 24/7 endpoint usage, lower cost\" = SageMaker Savings Plans.",
            "\"Cost per team or project\" = cost allocation tags + Cost Explorer or Budgets."
          ],
          "sources": [
            { "title": "Managed Spot training in Amazon SageMaker AI", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/model-managed-spot-training.html" },
            { "title": "Amazon SageMaker AI pricing", "url": "https://aws.amazon.com/sagemaker/pricing/" },
            { "title": "Using AWS cost allocation tags", "url": "https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html" }
          ]
        }
      ]
    },
    {
      "id": "4.3",
      "title": "Secure AWS resources",
      "lessons": [
        {
          "id": "4.3.1",
          "skill": "Apply least privilege to SageMaker execution roles, users and data with IAM policies, resource policies and SageMaker Role Manager.",
          "title": "IAM and access control for ML",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "Every SageMaker job, endpoint and notebook runs with an **execution role** that SageMaker assumes. The role decides what the job can read and write — so it should allow **only** the buckets, keys and services that job needs." },
            { "type": "table", "headers": ["Control", "Purpose"], "rows": [
              ["Execution role", "Permissions for SageMaker jobs and endpoints (S3 data, ECR images, CloudWatch logs, KMS keys)"],
              ["Identity policies for people", "What data scientists can do in SageMaker (create jobs, pass which roles)"],
              ["`iam:PassRole`", "Lets a user hand a role to SageMaker; restrict it to approved roles"],
              ["S3 bucket policy / KMS key policy", "Resource-side control over who can read training data or decrypt it"],
              ["SageMaker Role Manager", "Builds least-privilege personas and roles for ML activities"],
              ["Studio domain and user profiles", "Separate settings and execution roles per user or team"]
            ] },
            { "type": "ul", "items": [
              "Use **condition keys** such as `sagemaker:VpcSubnets` or `sagemaker:VolumeKmsKey` to force users to launch jobs only inside a VPC or with encryption.",
              "Use separate roles for training and for hosting; an endpoint seldom needs write access to the training bucket.",
              "Give people access to Studio through **IAM Identity Center** rather than shared IAM users."
            ] },
            { "type": "callout", "kind": "warning", "title": "Avoid AmazonSageMakerFullAccess in production", "text": "The broad managed policy is handy for learning, but exam answers about least privilege prefer **scoped custom policies** naming specific buckets and actions." },
            { "type": "scenario", "situation": "Data scientists must only start training jobs that run inside the company VPC and encrypt their volumes.", "question": "How do you enforce this?", "answer": "Add IAM policy conditions on `sagemaker:CreateTrainingJob` requiring `sagemaker:VpcSubnets` and `sagemaker:VolumeKmsKey` values; requests without them are denied." }
          ],
          "keyTerms": [
            { "term": "Execution role", "def": "The IAM role SageMaker assumes to run a job, endpoint or notebook on your behalf." },
            { "term": "iam:PassRole", "def": "Permission that allows passing an IAM role to an AWS service." },
            { "term": "SageMaker Role Manager", "def": "A tool that creates least-privilege roles from ML personas and activities." },
            { "term": "Condition key", "def": "A policy element that allows or denies a request based on its attributes." }
          ],
          "examTips": [
            "\"Least privilege for a training job\" = an execution role scoped to its input and output S3 prefixes.",
            "\"Force all jobs into a VPC or to use KMS\" = IAM condition keys on the SageMaker create APIs.",
            "Cross-account model or data access = resource policies plus role assumption."
          ],
          "sources": [
            { "title": "How to use SageMaker AI execution roles", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/sagemaker-roles.html" },
            { "title": "Amazon SageMaker Role Manager", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/role-manager.html" }
          ]
        },
        {
          "id": "4.3.2",
          "skill": "Isolate and encrypt ML workloads with VPC mode, interface endpoints, network isolation, inter-container encryption and AWS KMS, and audit them.",
          "title": "Network isolation, encryption and audit",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Regulated ML workloads must keep data off the public internet and encrypted everywhere. SageMaker offers controls at the **network**, **container** and **storage** levels." },
            { "type": "table", "headers": ["Control", "What it does"], "rows": [
              ["VPC mode (VpcConfig)", "Training jobs and endpoints get network interfaces in your private subnets"],
              ["Interface VPC endpoints (PrivateLink)", "Call the SageMaker API and runtime privately; S3 through a gateway endpoint"],
              ["Network isolation", "The container has **no outbound network access** at all, not even to S3 (SageMaker moves data in and out for it)"],
              ["Inter-container traffic encryption", "Encrypts traffic between nodes in distributed training"],
              ["AWS KMS keys", "Encrypt training volumes, output artifacts in S3, endpoint storage and Feature Store"],
              ["AWS CloudTrail", "Audits who called which SageMaker API"]
            ] },
            { "type": "ul", "items": [
              "Private subnets with no NAT gateway plus VPC endpoints for S3, ECR, CloudWatch and SageMaker keep all traffic inside AWS.",
              "Use **customer managed KMS keys** when you need control over key rotation and key policies, or must be able to revoke access.",
              "Secure the pipeline too: store secrets in **AWS Secrets Manager**, scan container images in **Amazon ECR**, and limit who can approve models."
            ] },
            { "type": "callout", "kind": "tip", "title": "Isolation vs VPC", "text": "VPC mode controls **where** traffic goes. **Network isolation** stops the container from making **any** outbound call — the answer when you must stop untrusted third-party code from sending data out." },
            { "type": "scenario", "situation": "A bank trains a vendor's algorithm container on customer data and must guarantee the container cannot send data anywhere.", "question": "Which setting fits?", "answer": "Enable **network isolation** on the training job (`EnableNetworkIsolation`). SageMaker still loads the input from S3 and saves the model, but the container itself has no network access." }
          ],
          "keyTerms": [
            { "term": "Network isolation", "def": "A SageMaker setting that blocks all outbound network calls from a training or inference container." },
            { "term": "Interface VPC endpoint", "def": "An AWS PrivateLink endpoint that reaches an AWS service privately from a VPC." },
            { "term": "Inter-container traffic encryption", "def": "Encryption of data exchanged between instances in distributed training." },
            { "term": "Customer managed key", "def": "A KMS key you create and control, including its policy and rotation." }
          ],
          "examTips": [
            "\"No internet access, call SageMaker privately\" = VPC interface endpoints (PrivateLink).",
            "\"Untrusted container must not exfiltrate data\" = network isolation.",
            "\"Encrypt data between training nodes\" = inter-container traffic encryption."
          ],
          "sources": [
            { "title": "Give SageMaker AI training jobs access to resources in your Amazon VPC", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/train-vpc.html" },
            { "title": "Run training and inference containers in internet-free mode", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/mkt-algo-model-internet-free.html" },
            { "title": "Data protection in Amazon SageMaker AI", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/data-protection.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d4-q1", "skill": "4.1.1", "type": "single", "difficulty": "easy",
      "question": "A credit-risk model's real outcomes (defaults) are only known 12 months after each prediction. The team wants the earliest possible warning that the model may be degrading. Which Model Monitor type should they set up first?",
      "options": ["Model quality monitoring", "Data quality monitoring", "Bias drift monitoring with ground truth", "A monthly manual accuracy review"],
      "answer": [1],
      "explanation": "Data quality monitoring compares live inputs with the training baseline and needs no labels, so it flags shifts immediately. Model quality monitoring needs ground truth, which here arrives a year late."
    },
    {
      "id": "d4-q2", "skill": "4.1.1", "type": "multi", "difficulty": "medium",
      "question": "Which steps are needed to run SageMaker Model Monitor data quality checks on a real-time endpoint? (Choose two.)",
      "options": ["Enable data capture on the endpoint", "Enable network isolation on the endpoint", "Run a baselining job on the training dataset and create a monitoring schedule", "Deploy a shadow variant", "Attach Amazon A2I to the endpoint"],
      "answer": [0, 2],
      "explanation": "Model Monitor needs captured requests to analyse and a baseline with a schedule to compare them against. Shadow variants and A2I are for testing and human review, and network isolation is a security setting unrelated to monitoring."
    },
    {
      "id": "d4-q3", "skill": "4.1.1", "type": "single", "difficulty": "hard",
      "question": "A churn model's accuracy is stable, but the compliance team notices that the features driving predictions have shifted from usage metrics to customer age. Which monitor detects this kind of change?",
      "options": ["Data quality monitor", "Model quality monitor", "Endpoint invocation metrics", "Feature attribution drift monitor"],
      "answer": [3],
      "explanation": "Feature attribution drift monitoring uses SageMaker Clarify SHAP values to detect when feature importance changes against the baseline. A model quality monitor tracks accuracy, which in this case has not moved."
    },
    {
      "id": "d4-q4", "skill": "4.1.2", "type": "single", "difficulty": "medium",
      "question": "A team wants to check a new recommendation model's latency and outputs on real production requests before any customer receives its recommendations. What should they use?",
      "options": ["A SageMaker shadow test with the new model as the shadow variant", "An A/B test with 5% of traffic", "Batch transform on last week's data", "Canary deployment with auto-rollback"],
      "answer": [0],
      "explanation": "In a shadow test, the new model receives copies of live requests but only the production model's responses are returned, so customers are unaffected. An A/B test or canary would serve the new model's answers to real customers."
    },
    {
      "id": "d4-q5", "skill": "4.1.2", "type": "single", "difficulty": "easy",
      "question": "A document-processing model is accurate overall, but the business wants a person to check any prediction with confidence below 80%. Which service provides this with least custom code?",
      "options": ["Amazon SageMaker Ground Truth labeling jobs run weekly", "Amazon Augmented AI (A2I) human loops", "AWS Step Functions with an email step", "Amazon Comprehend custom classification"],
      "answer": [1],
      "explanation": "A2I creates human review loops when a prediction meets a condition such as low confidence and manages the reviewer workflow. Ground Truth labels datasets in batches for training; it is not a per-prediction review loop in production."
    },
    {
      "id": "d4-q6", "skill": "4.2.1", "type": "single", "difficulty": "medium",
      "question": "An endpoint's total response time has doubled. CloudWatch shows ModelLatency unchanged while OverheadLatency has risen sharply. Where should the engineer look first?",
      "options": ["The model's algorithm and hyperparameters", "GPU utilisation of the model container", "Request payload size and the path outside the container", "The training data quality"],
      "answer": [2],
      "explanation": "OverheadLatency measures time SageMaker spends outside the container, so a rise with flat ModelLatency points to things like larger payloads rather than the model itself. Tuning the model would not help because its own processing time has not changed."
    },
    {
      "id": "d4-q7", "skill": "4.2.1", "type": "single", "difficulty": "easy",
      "question": "A security auditor wants to know which IAM identity updated a production endpoint configuration last Tuesday. Which service provides this?",
      "options": ["Amazon CloudWatch metrics", "SageMaker Model Monitor", "AWS X-Ray", "AWS CloudTrail"],
      "answer": [3],
      "explanation": "CloudTrail records API calls such as UpdateEndpoint with the caller's identity and time. CloudWatch metrics show performance numbers but not who made a change."
    },
    {
      "id": "d4-q8", "skill": "4.2.2", "type": "multi", "difficulty": "medium",
      "question": "A team wants to lower the cost of long, interruptible deep learning training jobs and a set of real-time endpoints that run at a steady level 24/7. Which actions fit? (Choose two.)",
      "options": ["Use managed Spot training with checkpointing for the training jobs", "Move the endpoints to larger instances", "Buy a SageMaker Savings Plan for the steady endpoint usage", "Turn on data capture at 100%", "Run training on notebook instances instead of training jobs"],
      "answer": [0, 2],
      "explanation": "Spot training discounts interruptible training and checkpoints let jobs resume, while a Savings Plan lowers the price of steady, predictable usage. Larger instances and full data capture add cost, and notebook instances keep billing while idle."
    },
    {
      "id": "d4-q9", "skill": "4.2.2", "type": "single", "difficulty": "medium",
      "question": "Finance wants SageMaker spend broken down by project in Cost Explorer. The engineers have added a project tag to every resource, but nothing appears. What is missing?",
      "options": ["Activating the project tag as a cost allocation tag in the Billing console", "Enabling CloudTrail data events", "Creating an AWS Budget for each project", "Moving each project to its own Region"],
      "answer": [0],
      "explanation": "User-defined tags show up in cost reports only after they are activated as cost allocation tags. Budgets can alert on spend but do not make the tag appear in Cost Explorer."
    },
    {
      "id": "d4-q10", "skill": "4.3.1", "type": "single", "difficulty": "medium",
      "question": "A company must ensure data scientists can only create training jobs that run inside approved VPC subnets. Which control enforces this?",
      "options": ["A CloudWatch alarm on training jobs without a VPC", "An IAM policy with a condition on the sagemaker:VpcSubnets key for CreateTrainingJob", "Enabling inter-container traffic encryption", "A tag on every training job"],
      "answer": [1],
      "explanation": "IAM condition keys like sagemaker:VpcSubnets deny the create request unless it names approved subnets, so non-compliant jobs never start. An alarm would only report a violation after the job is already running."
    },
    {
      "id": "d4-q11", "skill": "4.3.2", "type": "single", "difficulty": "hard",
      "question": "A healthcare company runs a third-party algorithm container from AWS Marketplace on patient data. Policy states the container must not be able to make any outbound network call. What should the ML engineer configure?",
      "options": ["Place the training job in a private subnet with a NAT gateway", "Encrypt the output with a customer managed KMS key", "Enable network isolation for the training job", "Add an S3 bucket policy that denies public access"],
      "answer": [2],
      "explanation": "Network isolation removes all outbound network access from the container while SageMaker still handles input and output data. A private subnet with a NAT gateway still allows outbound internet traffic, so it fails the policy."
    },
    {
      "id": "d4-q12", "skill": "4.3.2", "type": "multi", "difficulty": "hard",
      "question": "A SageMaker endpoint runs in private subnets with no internet gateway or NAT. Applications in the same VPC must invoke it privately, and training jobs in the VPC must read data from Amazon S3. Which should be created? (Choose two.)",
      "options": ["An interface VPC endpoint for the SageMaker Runtime API", "A public IP on each endpoint instance", "An S3 gateway VPC endpoint", "An internet gateway with restrictive security groups", "A CloudFront distribution in front of the endpoint"],
      "answer": [0, 2],
      "explanation": "An interface endpoint (PrivateLink) for SageMaker Runtime lets in-VPC callers invoke the endpoint privately, and an S3 gateway endpoint gives private access to training data. Internet gateways and public IPs break the requirement to stay off the internet."
    }
  ]
};
