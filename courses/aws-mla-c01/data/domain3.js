/* Domain 3: Deployment and Orchestration of ML Workflows (22%). All explanations, scenarios and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
  "id": "d3",
  "number": 3,
  "title": "Deployment and Orchestration of ML Workflows",
  "weight": 22,
  "summary": "This domain tests whether you can put a trained model in front of its callers and keep the path from code to production automated. Expect scenarios that ask you to pick the right SageMaker inference option, size the compute, script the resources as code, scale endpoints, and build pipelines that retrain, register and deploy models safely. The best answer usually meets the latency and cost need with the least operational work.",
  "objectives": [
    "Choose between real-time, serverless, asynchronous and batch inference from latency, payload and traffic needs.",
    "Pick instance types, accelerators and containers for training and inference.",
    "Describe SageMaker resources with CloudFormation, the AWS CDK or the SageMaker Python SDK.",
    "Configure auto scaling for SageMaker endpoints with the right metric and limits.",
    "Orchestrate ML workflows with SageMaker Pipelines, Step Functions, Amazon MWAA and EventBridge.",
    "Build CI/CD for models with safe deployment strategies and automatic rollback."
  ],
  "tasks": [
    {
      "id": "3.1",
      "title": "Select deployment infrastructure based on existing architecture and requirements",
      "lessons": [
        {
          "id": "3.1.1",
          "skill": "Choose the SageMaker inference option that fits latency, payload size, traffic pattern and cost.",
          "title": "Choosing an inference option",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "SageMaker offers four ways to serve predictions. The exam gives you clues — **how fast** the answer is needed, **how big** the request is, **how steady** the traffic is — and you match them to the option." },
            { "type": "table", "headers": ["Option", "Best for", "Limits and behaviour"], "rows": [
              ["Real-time endpoint", "Steady traffic that needs answers in milliseconds", "Instances run all the time; payload up to 25 MB; auto scaling on instances"],
              ["Serverless inference", "Spiky or rare traffic that can accept cold starts", "Scales to zero; memory 1–6 GB; no GPUs; pay per request duration"],
              ["Asynchronous inference", "Large payloads (up to 1 GB) or long processing (up to 1 hour)", "Requests queued, results written to Amazon S3, SNS notification; can scale to zero"],
              ["Batch transform", "Scoring a whole dataset with no live caller", "Runs a job on S3 data and stops; no endpoint to keep running"]
            ] },
            { "type": "h", "text": "Hosting many models" },
            { "type": "ul", "items": [
              "**Multi-model endpoint (MME):** many models that share one container type are loaded from S3 on demand into the same instances. Good for thousands of small, rarely used models (one per customer).",
              "**Multi-container endpoint:** up to 15 different containers on one endpoint, called directly or as a serial **inference pipeline** (for example preprocessing then the model).",
              "**Inference components:** deploy several models on one endpoint, each with its own CPU/GPU/memory share and its own scaling, including scaling a component to zero copies.",
              "**Edge:** **SageMaker Neo** compiles a model for a target device or chip so it runs faster with a smaller runtime."
            ] },
            { "type": "callout", "kind": "tip", "title": "Read the payload size", "text": "A 300 MB image or a 20-minute job rules out real-time and serverless. If a caller still needs a reply later, the answer is **asynchronous inference**; if nobody is waiting, it is **batch transform**." },
            { "type": "scenario", "situation": "An insurer scores 2 million claims every night from files in S3. Nobody waits for individual results, and the team wants to pay nothing during the day.", "question": "Which option fits?", "answer": "**Batch transform.** It reads the input from S3, writes predictions back to S3, and the instances stop when the job ends. A real-time endpoint would bill all day for idle instances." },
            { "type": "scenario", "situation": "A SaaS company trains one small churn model per customer — 4,000 models, most called a few times a day, all built with the same XGBoost container.", "question": "How should they host the models cheaply?", "answer": "A **multi-model endpoint**. Models are loaded from S3 when first called and cached, so a few instances serve all 4,000 models instead of 4,000 endpoints." }
          ],
          "keyTerms": [
            { "term": "Real-time inference", "def": "A persistent SageMaker endpoint that answers HTTPS requests with low latency." },
            { "term": "Serverless inference", "def": "An endpoint option that scales compute to zero and bills per request; cold starts are possible." },
            { "term": "Asynchronous inference", "def": "An endpoint that queues requests, writes results to S3 and suits large payloads or long processing." },
            { "term": "Batch transform", "def": "A job that scores a whole dataset in S3 and then shuts down." },
            { "term": "Multi-model endpoint", "def": "One endpoint that serves many models from the same container, loading them from S3 on demand." },
            { "term": "SageMaker Neo", "def": "A compiler that optimises a trained model for a specific cloud instance or edge device." }
          ],
          "examTips": [
            "\"Intermittent traffic, minimise cost, cold starts acceptable\" points to serverless inference.",
            "\"Payloads up to 1 GB\" or \"processing takes several minutes\" points to asynchronous inference.",
            "\"Thousands of similar models\" points to a multi-model endpoint; \"different frameworks on one endpoint\" points to multi-container."
          ],
          "sources": [
            { "title": "Deploy models for inference (Amazon SageMaker AI)", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/deploy-model.html" },
            { "title": "Asynchronous inference", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/async-inference.html" },
            { "title": "Multi-model endpoints", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/multi-model-endpoints.html" }
          ]
        },
        {
          "id": "3.1.2",
          "skill": "Pick compute, accelerators and containers for training and inference, and know when to use SageMaker or another AWS compute service.",
          "title": "Compute and containers for training and inference",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Matching the work to the hardware is a cost and speed decision. **Deep learning** training and large-model inference want accelerators; **tree models and classic ML** usually run well and cheaply on CPUs." },
            { "type": "table", "headers": ["Hardware", "Typical use", "Example instance families"], "rows": [
              ["General-purpose / compute CPU", "XGBoost, linear models, preprocessing, light inference", "ml.m5, ml.m6i, ml.c5, ml.c6i"],
              ["NVIDIA GPU", "Deep learning training and GPU inference", "ml.g5, ml.g6, ml.p4d, ml.p5"],
              ["AWS Trainium", "Lower-cost deep learning training", "ml.trn1, ml.trn2"],
              ["AWS Inferentia", "Lower-cost, high-throughput deep learning inference", "ml.inf2"]
            ] },
            { "type": "h", "text": "Containers" },
            { "type": "ul", "items": [
              "**Built-in algorithms and prebuilt framework containers** (PyTorch, TensorFlow, XGBoost, scikit-learn, Hugging Face) need no Dockerfile — bring a script (**script mode**).",
              "**Extend a prebuilt container** when you only need extra libraries.",
              "**Bring your own container (BYOC)** when the runtime is unusual; push the image to **Amazon ECR** and follow SageMaker's training/serving contract (port 8080, `/invocations` and `/ping` for inference).",
              "**SageMaker Inference Recommender** load-tests a model on several instance types and reports latency, throughput and cost per inference."
            ] },
            { "type": "h", "text": "SageMaker or something else?" },
            { "type": "table", "headers": ["Choose", "When"], "rows": [
              ["SageMaker endpoints", "Managed hosting, auto scaling, Model Monitor and deployment guardrails with little ops work"],
              ["Amazon EKS / ECS", "The company already runs Kubernetes or containers and wants one platform for apps and models"],
              ["AWS Lambda", "Very small models, light traffic, simple CPU inference inside an event-driven app"]
            ] },
            { "type": "callout", "kind": "note", "title": "Inferentia needs compilation", "text": "Models for Inferentia and Trainium are compiled with the **AWS Neuron SDK**. If a question mentions cutting inference cost for a transformer model at high throughput, Inferentia (ml.inf2) is a strong answer." },
            { "type": "scenario", "situation": "A team has a PyTorch image model and does not know which instance to use for its endpoint. They need p95 latency under 100 ms at the lowest cost.", "question": "What is the quickest way to decide?", "answer": "Run a **SageMaker Inference Recommender** job. It benchmarks the model on candidate instances and returns latency and cost figures, so the team picks the cheapest instance that meets the target." }
          ],
          "keyTerms": [
            { "term": "AWS Inferentia", "def": "AWS-designed chip for low-cost, high-throughput deep learning inference (ml.inf2)." },
            { "term": "AWS Trainium", "def": "AWS-designed chip for cost-efficient deep learning training (ml.trn1, ml.trn2)." },
            { "term": "Script mode", "def": "Running your own training script inside a prebuilt SageMaker framework container." },
            { "term": "BYOC", "def": "Bring your own container: a custom Docker image in Amazon ECR that follows SageMaker's container contract." },
            { "term": "Inference Recommender", "def": "A SageMaker feature that load-tests a model across instance types and recommends one." }
          ],
          "examTips": [
            "XGBoost and other tree models: CPU instances are usually the cost-effective answer.",
            "\"Least effort to use a standard framework\" means a prebuilt container with script mode, not BYOC.",
            "\"Which instance meets the latency target at lowest cost\" points to Inference Recommender."
          ],
          "sources": [
            { "title": "Amazon SageMaker Inference Recommender", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/inference-recommender.html" },
            { "title": "Docker containers for training and deploying models", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/docker-containers.html" }
          ]
        }
      ]
    },
    {
      "id": "3.2",
      "title": "Create and script infrastructure based on existing architecture and requirements",
      "lessons": [
        {
          "id": "3.2.1",
          "skill": "Define SageMaker models, endpoint configurations and endpoints as code with CloudFormation, the AWS CDK or the SageMaker Python SDK.",
          "title": "Infrastructure as code for ML",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "A SageMaker endpoint is built from three resources, and IaC templates create them in order: a **Model** (container image + model artifact in S3 + execution role), an **EndpointConfig** (production variants: instance type, count, weights) and the **Endpoint** itself." },
            { "type": "table", "headers": ["Tool", "Strength", "Typical use"], "rows": [
              ["AWS CloudFormation", "Declarative YAML/JSON, stacks, change sets, drift detection", "Repeatable environments, reviewed by platform teams"],
              ["AWS CDK", "Real programming languages that synthesise CloudFormation", "Developers who want loops, classes and reusable constructs"],
              ["SageMaker Python SDK", "`estimator.fit()`, `model.deploy()` in a notebook or pipeline", "Data scientists and pipeline steps; less suited to long-lived infra"]
            ] },
            { "type": "ul", "items": [
              "Put the endpoint in a **VPC** by giving the Model `VpcConfig` (subnets and security groups) so it can reach private resources.",
              "Changing an endpoint means creating a **new EndpointConfig** and updating the endpoint to point at it; SageMaker swaps without downtime.",
              "**Parameters** (instance type, model data URL) let one template serve dev, test and prod accounts.",
              "Training jobs and processing jobs are **on-demand**: they start, run and stop. Endpoints and notebooks are **long-running** and keep billing — tear them down in dev stacks."
            ] },
            { "type": "callout", "kind": "tip", "title": "Infra changes go through the template", "text": "If someone changes an endpoint by hand, CloudFormation **drift detection** shows it. The exam prefers fixing the template and redeploying over manual console edits." },
            { "type": "scenario", "situation": "A team must create identical inference stacks in dev, staging and production accounts, with only instance type and count differing.", "question": "What approach keeps them identical with least effort?", "answer": "One **CloudFormation (or CDK) template** with parameters for instance type and count, deployed to each account — for example through a pipeline or **StackSets**. Manual console setup would drift between accounts." }
          ],
          "keyTerms": [
            { "term": "Endpoint configuration", "def": "SageMaker resource listing the production variants (model, instance type, count, weight) for an endpoint." },
            { "term": "Production variant", "def": "One model-plus-instance setup behind an endpoint; several variants can split traffic." },
            { "term": "AWS CDK", "def": "A framework to define cloud infrastructure in code (Python, TypeScript and more) that generates CloudFormation." },
            { "term": "Drift detection", "def": "A CloudFormation feature that finds resources changed outside the stack." }
          ],
          "examTips": [
            "Model → EndpointConfig → Endpoint is the order of creation in every IaC answer.",
            "Updating an endpoint = new EndpointConfig + UpdateEndpoint, not editing the old config.",
            "\"Same stack in many accounts or Regions\" points to CloudFormation StackSets."
          ],
          "sources": [
            { "title": "AWS::SageMaker::Endpoint (CloudFormation reference)", "url": "https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/aws-resource-sagemaker-endpoint.html" },
            { "title": "What is the AWS CDK?", "url": "https://docs.aws.amazon.com/cdk/v2/guide/home.html" }
          ]
        },
        {
          "id": "3.2.2",
          "skill": "Configure auto scaling for SageMaker endpoints with a suitable metric, capacity limits and cooldowns.",
          "title": "Auto scaling endpoints",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "SageMaker endpoints scale through **Application Auto Scaling**. You register the variant as a scalable target with a **minimum and maximum instance count**, then attach a policy." },
            { "type": "table", "headers": ["Policy", "How it works", "Use it when"], "rows": [
              ["Target tracking", "Keeps a metric near a target, e.g. `SageMakerVariantInvocationsPerInstance` = 500", "Most cases; the recommended default"],
              ["Step scaling", "Adds or removes set amounts when a CloudWatch alarm crosses thresholds", "You need different reactions to small and large spikes"],
              ["Scheduled scaling", "Changes capacity at set times", "Traffic is predictable (business hours, a nightly campaign)"]
            ] },
            { "type": "ul", "items": [
              "Find the right target by **load testing**: the invocations per instance an instance handles before latency breaks the SLA, minus a safety margin.",
              "**Scale-out cooldown** short (react fast), **scale-in cooldown** longer (avoid flapping).",
              "GPU models may scale better on **GPU utilisation** or a custom metric than on invocations.",
              "Real-time variants keep at least one instance. **Asynchronous endpoints** and **inference components** can scale to **zero**; serverless endpoints scale to zero by design."
            ] },
            { "type": "callout", "kind": "warning", "title": "New instances take minutes", "text": "Launching an instance and loading a model is not instant. For a known 9:00 spike, add **scheduled scaling** before it; target tracking alone reacts after latency has already risen." },
            { "type": "scenario", "situation": "An endpoint's latency spikes every weekday at 09:00 when staff log in, then target tracking catches up 10 minutes later.", "question": "What should the engineer add?", "answer": "A **scheduled scaling** action that raises the minimum capacity shortly before 09:00 and lowers it in the evening, keeping target tracking for unexpected changes." }
          ],
          "keyTerms": [
            { "term": "Application Auto Scaling", "def": "The AWS service that scales SageMaker variants and other non-EC2 resources." },
            { "term": "SageMakerVariantInvocationsPerInstance", "def": "Predefined metric: average requests per minute per instance of a variant." },
            { "term": "Target tracking", "def": "A scaling policy that adjusts capacity to keep a metric at a target value." },
            { "term": "Cooldown", "def": "Wait time after a scaling activity before another one starts." }
          ],
          "examTips": [
            "Default answer for endpoint scaling: target tracking on invocations per instance.",
            "Predictable daily peaks: scheduled scaling.",
            "\"Scale to zero when idle\" with large payloads: asynchronous inference with min capacity 0."
          ],
          "sources": [
            { "title": "Automatic scaling of Amazon SageMaker AI models", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/endpoint-auto-scaling.html" },
            { "title": "Target tracking scaling policies for Application Auto Scaling", "url": "https://docs.aws.amazon.com/autoscaling/application/userguide/application-auto-scaling-target-tracking.html" }
          ]
        }
      ]
    },
    {
      "id": "3.3",
      "title": "Use automated orchestration tools to set up continuous integration and continuous delivery (CI/CD) pipelines",
      "lessons": [
        {
          "id": "3.3.1",
          "skill": "Orchestrate ML workflows with SageMaker Pipelines, AWS Step Functions, Amazon MWAA and EventBridge triggers.",
          "title": "Orchestrating ML workflows",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "An ML workflow is a chain: process data → train → evaluate → register → deploy. **SageMaker Pipelines** is the purpose-built orchestrator for it; other tools fit when the workflow is wider than ML." },
            { "type": "table", "headers": ["Tool", "Choose it when"], "rows": [
              ["SageMaker Pipelines", "The steps are mostly SageMaker jobs and you want lineage, caching and Model Registry integration with no servers"],
              ["AWS Step Functions", "The workflow mixes many AWS services (Lambda, Glue, SageMaker, approvals) as a visual state machine"],
              ["Amazon MWAA", "The data team already writes Apache Airflow DAGs and wants a managed Airflow"],
              ["Amazon EventBridge", "Something should start the workflow: a schedule, a new S3 object, a Model Monitor alarm"]
            ] },
            { "type": "h", "text": "Pipeline building blocks" },
            { "type": "ul", "items": [
              "**Steps:** Processing, Training, Tuning, Transform, Model/RegisterModel, **Condition**, Lambda, Callback, Fail, and more.",
              "**Parameters** let one definition run with different inputs (data location, instance type, accuracy threshold).",
              "**Condition step** branches: register the model only if, say, AUC ≥ 0.85; otherwise stop with a Fail step.",
              "**Step caching** skips a step whose inputs have not changed, saving time and money on reruns.",
              "**Lineage tracking** records which data, code and parameters produced each model."
            ] },
            { "type": "callout", "kind": "tip", "title": "Event-driven retraining", "text": "A common design: new data lands in S3 → **EventBridge** rule → starts a **SageMaker pipeline** → the model is registered as *PendingManualApproval*." },
            { "type": "scenario", "situation": "A team retrains weekly. Most weeks the preprocessing input is unchanged, yet the 40-minute processing step reruns every time.", "question": "What reduces the run time with least change?", "answer": "Turn on **step caching** for the processing step. When its inputs and parameters match a previous successful run, Pipelines reuses the earlier output." }
          ],
          "keyTerms": [
            { "term": "SageMaker Pipelines", "def": "A serverless orchestrator for ML workflows defined as a DAG of SageMaker steps." },
            { "term": "Condition step", "def": "A pipeline step that branches on a value, such as an evaluation metric." },
            { "term": "Step caching", "def": "Reusing a previous step's result when its inputs have not changed." },
            { "term": "Amazon MWAA", "def": "Amazon Managed Workflows for Apache Airflow." },
            { "term": "Amazon EventBridge", "def": "A serverless event bus and scheduler that triggers targets from events or schedules." }
          ],
          "examTips": [
            "\"Only register the model if accuracy beats a threshold\" = Condition step.",
            "\"Existing Airflow DAGs\" = Amazon MWAA; \"least operational overhead for SageMaker steps\" = SageMaker Pipelines.",
            "Trigger on schedule or S3 event = EventBridge."
          ],
          "sources": [
            { "title": "Pipelines (Amazon SageMaker AI)", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/pipelines.html" },
            { "title": "What is Amazon Managed Workflows for Apache Airflow?", "url": "https://docs.aws.amazon.com/mwaa/latest/userguide/what-is-mwaa.html" }
          ]
        },
        {
          "id": "3.3.2",
          "skill": "Build CI/CD for ML with CodePipeline and CodeBuild, and release models with blue/green, canary or linear traffic shifting and automatic rollback.",
          "title": "CI/CD for ML and deployment strategies",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "MLOps CI/CD has two loops: **code changes** (training or inference code in Git) and **model changes** (a newly approved model version in the Model Registry). Both should reach production through automated tests and a safe rollout." },
            { "type": "ul", "items": [
              "**Source:** a Git repository such as GitHub or GitLab connected through **AWS CodeConnections** (CodeCommit is closed to new customers).",
              "**AWS CodeBuild** runs unit tests, builds containers and pushes images to ECR.",
              "**AWS CodePipeline** links stages: source → build → deploy to staging → manual approval → deploy to production.",
              "**SageMaker Projects** provide MLOps templates that create the repositories, pipelines and Model Registry wiring for you.",
              "An **EventBridge** rule on a Model Registry status change to *Approved* can start the deployment pipeline."
            ] },
            { "type": "h", "text": "Deployment guardrails on SageMaker endpoints" },
            { "type": "table", "headers": ["Strategy", "Traffic shift", "Use when"], "rows": [
              ["Blue/green all at once", "100% to the new fleet after a baking period", "Simple and fast, with rollback during baking"],
              ["Canary", "A small slice (e.g. 10%), bake, then the rest", "You want to limit blast radius first"],
              ["Linear", "Equal steps (e.g. 20% every 10 minutes)", "Gradual, measured rollout"],
              ["Rolling", "Batches of instances replaced in place", "Large fleets where doubling capacity is costly"]
            ] },
            { "type": "callout", "kind": "tip", "title": "Automatic rollback", "text": "Attach **CloudWatch alarms** (error rate, latency) to the deployment config. If an alarm fires during baking, SageMaker sends traffic back to the old (blue) fleet automatically." },
            { "type": "scenario", "situation": "A bank must release a new fraud model without risking all traffic, and roll back with no human action if 5xx errors rise.", "question": "Which setup fits?", "answer": "Update the endpoint with **deployment guardrails** using **canary** traffic shifting (for example 10% first) and **auto-rollback** tied to a CloudWatch alarm on invocation errors." }
          ],
          "keyTerms": [
            { "term": "AWS CodePipeline", "def": "A managed continuous delivery service that models release stages." },
            { "term": "AWS CodeBuild", "def": "A managed build service that runs tests and builds artifacts or container images." },
            { "term": "Deployment guardrails", "def": "SageMaker endpoint update options for blue/green (all-at-once, canary, linear) or rolling deployments with auto-rollback." },
            { "term": "Canary deployment", "def": "Sending a small share of traffic to the new version before shifting the rest." },
            { "term": "SageMaker Projects", "def": "MLOps templates that provision CI/CD resources for model building and deployment." }
          ],
          "examTips": [
            "\"Roll back automatically if errors increase\" = deployment guardrails with CloudWatch alarms.",
            "\"Deploy when a model is approved in the registry\" = EventBridge on the Model Registry status change starting the deployment pipeline.",
            "Canary vs linear: canary is one small step then all; linear is several equal steps."
          ],
          "sources": [
            { "title": "Deployment guardrails for updating models in production", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/deployment-guardrails.html" },
            { "title": "MLOps automation with SageMaker Projects", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/sagemaker-projects.html" },
            { "title": "What is AWS CodePipeline?", "url": "https://docs.aws.amazon.com/codepipeline/latest/userguide/welcome.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d3-q1", "skill": "3.1.1", "type": "single", "difficulty": "easy",
      "question": "A retailer's product-tagging model is called only a few hundred times a day, at unpredictable times. A cold start of a few seconds is acceptable, and the team wants to pay nothing when there are no requests. Which deployment option fits best?",
      "options": ["A real-time endpoint on one ml.m5.large instance", "A batch transform job every hour", "Serverless inference", "A multi-container endpoint"],
      "answer": [2],
      "explanation": "Serverless inference scales to zero and bills only for request processing time, which suits rare, spiky traffic that tolerates cold starts. A real-time endpoint keeps at least one instance running and billing even when idle."
    },
    {
      "id": "d3-q2", "skill": "3.1.1", "type": "single", "difficulty": "medium",
      "question": "A medical imaging app sends scans of 400 MB each for analysis that takes about 8 minutes. The caller can be notified when the result is ready. Which option should the ML engineer choose?",
      "options": ["Real-time inference with a larger instance", "Asynchronous inference with an SNS notification", "Serverless inference with 6 GB of memory", "AWS Lambda with the model in a layer"],
      "answer": [1],
      "explanation": "Asynchronous inference accepts payloads up to 1 GB and processing up to an hour, writes the result to S3 and can notify through SNS. Real-time inference is limited to small payloads and short timeouts, so a bigger instance does not fix the payload limit."
    },
    {
      "id": "d3-q3", "skill": "3.1.2", "type": "single", "difficulty": "medium",
      "question": "A team serves a transformer model at very high request volume and wants to lower the cost per inference without changing frameworks. They can compile the model with the AWS Neuron SDK. Which instance family is the best fit?",
      "options": ["ml.p5", "ml.c6i", "ml.r6i", "ml.inf2"],
      "answer": [3],
      "explanation": "Inf2 instances use AWS Inferentia2 chips built for high-throughput, low-cost deep learning inference with models compiled by the Neuron SDK. P5 instances are powerful GPUs aimed at training large models and would cost far more per inference."
    },
    {
      "id": "d3-q4", "skill": "3.1.2", "type": "single", "difficulty": "easy",
      "question": "A data scientist trains a scikit-learn model and needs a few extra Python libraries in the training environment. What needs the least effort?",
      "options": ["Use the prebuilt SageMaker scikit-learn container in script mode with a requirements.txt", "Write a Dockerfile from scratch and push it to Amazon ECR", "Train on an EC2 instance and copy the model to S3", "Package the training code as an AWS Lambda function"],
      "answer": [0],
      "explanation": "The prebuilt scikit-learn container runs your script and installs libraries listed in requirements.txt, so no image needs to be built. A custom container from scratch works but adds build, security patching and contract work that the scenario does not need."
    },
    {
      "id": "d3-q5", "skill": "3.2.1", "type": "single", "difficulty": "medium",
      "question": "An engineer needs to change the instance type of a live SageMaker endpoint defined in CloudFormation, with no downtime. What is the correct approach?",
      "options": ["Edit the instance type inside the existing endpoint configuration", "Delete the endpoint and create a new one with the new instance type", "Define a new endpoint configuration with the new instance type and update the endpoint to use it", "Change the instance type on the SageMaker Model resource"],
      "answer": [2],
      "explanation": "Endpoint configurations cannot be changed in place; you create a new one and point the endpoint at it, and SageMaker switches traffic without downtime. Deleting and recreating the endpoint would cause an outage."
    },
    {
      "id": "d3-q6", "skill": "3.2.1", "type": "multi", "difficulty": "medium",
      "question": "Which resources must exist before a SageMaker real-time endpoint can be created with CloudFormation? (Choose two.)",
      "options": ["An AWS::SageMaker::Model that names the container image, model artifact and execution role", "An AWS::SageMaker::NotebookInstance", "An AWS::SageMaker::EndpointConfig with at least one production variant", "An Amazon Kinesis data stream for requests", "An AWS::SageMaker::Pipeline"],
      "answer": [0, 2],
      "explanation": "An endpoint is built from a model and an endpoint configuration that places that model on instances. Notebooks and pipelines are useful for development and automation but are not required to host an endpoint, and requests arrive over HTTPS, not through Kinesis."
    },
    {
      "id": "d3-q7", "skill": "3.2.2", "type": "single", "difficulty": "medium",
      "question": "A real-time endpoint handles about 600 requests per minute per instance before p95 latency breaks the SLA. Traffic varies through the day with no fixed pattern. Which scaling configuration is most appropriate?",
      "options": ["Scheduled scaling that doubles capacity at noon", "Target tracking on SageMakerVariantInvocationsPerInstance with a target of about 450", "Step scaling on CPU utilisation above 95%", "A fixed fleet sized for the highest peak ever seen"],
      "answer": [1],
      "explanation": "Target tracking on invocations per instance, set below the measured breaking point to leave headroom, adapts to unpredictable traffic. Scheduled scaling only suits predictable patterns, and a fixed peak-sized fleet wastes money most of the day."
    },
    {
      "id": "d3-q8", "skill": "3.2.2", "type": "multi", "difficulty": "hard",
      "question": "A team wants an inference setup that costs nothing when there are no requests for hours, while keeping the ability to process large requests. Which configurations can scale to zero instances? (Choose two.)",
      "options": ["A real-time endpoint variant with minimum capacity 0", "An asynchronous inference endpoint with an auto scaling minimum capacity of 0", "A multi-model endpoint on two instances", "A serverless inference endpoint", "A real-time endpoint behind Amazon API Gateway caching"],
      "answer": [1, 3],
      "explanation": "Asynchronous endpoints can be scaled down to zero instances and queue requests until capacity returns, and serverless endpoints scale to zero by design. A classic real-time variant needs at least one instance, and caching in front of it does not stop the instances from billing."
    },
    {
      "id": "d3-q9", "skill": "3.3.1", "type": "single", "difficulty": "easy",
      "question": "A pipeline must register a newly trained model only if its validation F1 score is at least 0.8; otherwise the run should stop. Which SageMaker Pipelines feature does this?",
      "options": ["A Condition step that checks the metric from the evaluation step", "Step caching on the training step", "A Callback step that waits for an SQS message", "Pipeline parallelism settings"],
      "answer": [0],
      "explanation": "A Condition step reads the evaluation output and branches to the register step or a Fail step. Step caching only reuses earlier results and makes no decisions about quality."
    },
    {
      "id": "d3-q10", "skill": "3.3.1", "type": "single", "difficulty": "medium",
      "question": "A data engineering team already runs dozens of Apache Airflow DAGs on self-managed servers and wants to add SageMaker training to them while cutting server maintenance. What should they use?",
      "options": ["Rewrite every DAG as a SageMaker pipeline", "AWS Step Functions Express Workflows", "Amazon Managed Workflows for Apache Airflow (MWAA) with the SageMaker operators", "Cron jobs on an EC2 instance"],
      "answer": [2],
      "explanation": "MWAA runs their existing Airflow DAGs as a managed service, and Airflow's SageMaker operators can start training jobs. Rewriting everything as SageMaker pipelines is possible but discards working DAGs and adds effort the scenario wants to avoid."
    },
    {
      "id": "d3-q11", "skill": "3.3.2", "type": "multi", "difficulty": "hard",
      "question": "A company wants every newly approved model version in the SageMaker Model Registry to be deployed to a staging endpoint automatically, tested, and promoted to production after a manual approval. Which components fit this design? (Choose two.)",
      "options": ["An Amazon EventBridge rule on the model package state change that starts the release pipeline", "Amazon Macie scanning the model artifact", "AWS CodePipeline with deploy-to-staging, test, manual approval and deploy-to-production stages", "A SageMaker notebook polling the registry every minute", "AWS DataSync copying the model to production"],
      "answer": [0, 2],
      "explanation": "EventBridge reacts to the approval event without polling, and CodePipeline models the staged release with a manual approval action. A polling notebook is fragile and wasteful, and Macie and DataSync do not deploy models."
    },
    {
      "id": "d3-q12", "skill": "3.3.2", "type": "single", "difficulty": "hard",
      "question": "A team updates a production endpoint and wants 10% of traffic on the new model for 15 minutes, then the remaining 90%, with automatic rollback if the error-rate alarm fires. Which deployment configuration matches?",
      "options": ["Linear traffic shifting in 10% steps every 15 minutes", "Blue/green deployment with canary traffic shifting and auto-rollback on the CloudWatch alarm", "A rolling update with one instance per batch and no alarms", "An A/B test with two production variants at fixed weights"],
      "answer": [1],
      "explanation": "Canary shifting sends one small slice first, bakes it, then moves the rest, and deployment guardrails roll back when the alarm fires. Linear shifting would move traffic in ten equal steps, which is a different rollout from the one described."
    }
  ]
};
