/* Practice exam 1 for MLA-C01: the official domain weights with all-new questions (our own writing).
   `domain` is the domain number of each question. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];
window.COURSE_DATA.exams.push({
  "id": "exam1",
  "title": "Practice Exam 1",
  "durationMinutes": 130,
  "description": "50 original questions in 130 minutes, weighted like the real exam: Domain 1 (28%) 14, Domain 2 (26%) 13, Domain 3 (22%) 11, Domain 4 (24%) 12.",
  "questions": [
    {
      "id": "e1-q1", "domain": 1, "skill": "1.1.1", "type": "single", "difficulty": "easy",
      "question": "A team stores 5 TB of clickstream data as CSV in Amazon S3. Their Athena queries and training jobs read only 6 of 120 columns, and the scans are slow and costly. What change helps most?",
      "options": ["Compress the CSV files with ZIP", "Convert the data to Apache Parquet partitioned by date", "Move the data to Amazon EBS volumes", "Split the CSV files into 1 KB objects"],
      "answer": [1],
      "explanation": "Parquet is columnar, so queries and jobs read only the columns they need, and partitioning skips whole dates. ZIP compression shrinks files but still forces a full read of every row and column, and tiny objects make scans slower."
    },
    {
      "id": "e1-q2", "domain": 2, "skill": "2.1.1", "type": "single", "difficulty": "easy",
      "question": "A bank needs to flag unusual card transactions as they arrive. It has almost no labelled fraud examples. Which SageMaker built-in algorithm suits this best?",
      "options": ["Linear Learner in binary classification mode", "DeepAR", "Random Cut Forest", "BlazingText"],
      "answer": [2],
      "explanation": "Random Cut Forest is an unsupervised anomaly detection algorithm, so it does not need fraud labels. Linear Learner classification would need a good set of labelled fraud and non-fraud examples, which the bank lacks."
    },
    {
      "id": "e1-q3", "domain": 3, "skill": "3.1.1", "type": "single", "difficulty": "medium",
      "question": "A marketing team scores its full customer list of 30 million rows once a week to plan campaigns. No application calls the model in between. What is the most cost-effective way to produce the scores?",
      "options": ["A real-time endpoint with auto scaling", "Serverless inference called once per customer", "Asynchronous inference with one request per customer", "A SageMaker batch transform job"],
      "answer": [3],
      "explanation": "Batch transform scores a whole dataset in S3 and stops the instances when finished, so nothing bills between runs. Calling an endpoint 30 million times adds request overhead and, for real-time endpoints, idle instance cost all week."
    },
    {
      "id": "e1-q4", "domain": 4, "skill": "4.1.1", "type": "single", "difficulty": "medium",
      "question": "A pricing model was trained on last year's data. After a market change, the distribution of the input feature 'basket size' has shifted strongly. Which tool detects this automatically on the live endpoint?",
      "options": ["SageMaker Model Monitor data quality monitoring", "SageMaker Debugger", "AWS Trusted Advisor", "SageMaker Autopilot"],
      "answer": [0],
      "explanation": "Model Monitor data quality jobs compare captured live inputs with a training baseline and report distribution violations. SageMaker Debugger inspects tensors during training, not live inference traffic."
    },
    {
      "id": "e1-q5", "domain": 1, "skill": "1.2.1", "type": "single", "difficulty": "medium",
      "question": "A dataset has an 'income' column with 3% missing values and a few extreme outliers. A linear model will be trained on it. Which preparation is most suitable?",
      "options": ["Drop the income column entirely", "Impute missing values with the median and cap outliers at a high percentile", "Replace missing values with zero and keep the outliers", "Duplicate rows with missing values"],
      "answer": [1],
      "explanation": "The median is robust to outliers, and capping (winsorising) stops a few extreme values from dominating a linear model. Filling with zero invents very low incomes and distorts the feature, which is the tempting but harmful shortcut."
    },
    {
      "id": "e1-q6", "domain": 2, "skill": "2.2.1", "type": "single", "difficulty": "medium",
      "question": "A deep learning training job runs for 20 hours and can tolerate interruptions. The team wants to cut its cost as much as possible without losing progress when interrupted. What should they do?",
      "options": ["Use a larger GPU instance to finish faster", "Run the job on a SageMaker notebook instance", "Use managed Spot training with checkpoints saved to Amazon S3", "Lower the number of epochs to 1"],
      "answer": [2],
      "explanation": "Managed Spot training uses spare capacity at a large discount, and checkpoints let the job resume after an interruption. A larger instance may finish sooner but at on-demand prices, and cutting epochs harms the model."
    },
    {
      "id": "e1-q7", "domain": 1, "skill": "1.1.2", "type": "single", "difficulty": "medium",
      "question": "IoT sensors send 50,000 small JSON records per second. The team wants them delivered to Amazon S3 as Parquet files every few minutes with no servers to manage. Which service fits?",
      "options": ["Amazon Data Firehose with record format conversion", "AWS DataSync", "Amazon SQS with a cron job on EC2", "AWS Snowball Edge"],
      "answer": [0],
      "explanation": "Amazon Data Firehose buffers streaming records and can convert JSON to Parquet before writing to S3, fully managed. DataSync moves files between storage systems; it does not ingest record streams."
    },
    {
      "id": "e1-q8", "domain": 3, "skill": "3.3.1", "type": "single", "difficulty": "easy",
      "question": "An ML team wants retraining to start automatically whenever a new monthly data file lands in a specific S3 prefix. The retraining workflow is already a SageMaker pipeline. What is the simplest trigger?",
      "options": ["A data scientist starts the pipeline by hand each month", "An EC2 instance that polls the bucket every minute", "AWS Glue crawler schedules", "An Amazon EventBridge rule on the S3 object-created event that starts the pipeline"],
      "answer": [3],
      "explanation": "EventBridge can match S3 object-created events and start a SageMaker pipeline directly as a target. Polling from an EC2 instance works but adds a server to run and pay for."
    },
    {
      "id": "e1-q9", "domain": 4, "skill": "4.3.1", "type": "single", "difficulty": "medium",
      "question": "A training job needs to read from s3://ml-data/churn/ and write to s3://ml-models/churn/. Which execution role setup follows least privilege?",
      "options": ["Attach AmazonSageMakerFullAccess and AmazonS3FullAccess", "A custom policy allowing s3:GetObject on ml-data/churn/* and s3:PutObject on ml-models/churn/*, plus logs and ECR read", "Use the account root credentials in the training script", "A policy allowing s3:* on all buckets in the account"],
      "answer": [1],
      "explanation": "A custom policy scoped to the exact prefixes and actions gives the job only what it needs. Broad managed policies are convenient but let the job read and write every bucket, which breaks least privilege."
    },
    {
      "id": "e1-q10", "domain": 2, "skill": "2.3.1", "type": "single", "difficulty": "medium",
      "question": "A cancer-screening classifier must miss as few true positive cases as possible, even if more healthy patients are sent for extra tests. Which metric should guide model selection?",
      "options": ["Precision", "Accuracy", "Specificity", "Recall"],
      "answer": [3],
      "explanation": "Recall measures the share of actual positives the model catches, so maximising it minimises missed cases. Precision focuses on avoiding false alarms, which the scenario explicitly accepts."
    },
    {
      "id": "e1-q11", "domain": 1, "skill": "1.2.2", "type": "single", "difficulty": "easy",
      "question": "A 'country' feature has 40 unordered values and will feed a linear model. Which encoding is most appropriate?",
      "options": ["One-hot encoding", "Label encoding to integers 1–40", "Min-max scaling", "Log transform"],
      "answer": [0],
      "explanation": "One-hot encoding represents unordered categories without implying an order. Label encoding gives the linear model a false idea that country 40 is 'more' than country 1."
    },
    {
      "id": "e1-q12", "domain": 3, "skill": "3.2.2", "type": "single", "difficulty": "medium",
      "question": "A real-time endpoint must handle traffic that rises and falls unpredictably during the day. Which scaling policy should the ML engineer configure first?",
      "options": ["Scheduled scaling at fixed hours", "Manual changes to instance count", "Step scaling on disk utilisation", "Target tracking on SageMakerVariantInvocationsPerInstance"],
      "answer": [3],
      "explanation": "Target tracking on invocations per instance adjusts capacity automatically to keep load per instance at a chosen level, which fits unpredictable traffic. Scheduled scaling only works for known patterns."
    },
    {
      "id": "e1-q13", "domain": 1, "skill": "1.3.1", "type": "single", "difficulty": "medium",
      "question": "Before training a loan-approval model, the team wants to know whether one gender group is heavily under-represented in the training data. Which tool and metric fit?",
      "options": ["SageMaker Model Monitor model quality, RMSE", "SageMaker Debugger, vanishing gradient rule", "SageMaker Clarify pre-training bias report, class imbalance (CI)", "Amazon Macie, sensitive data discovery"],
      "answer": [2],
      "explanation": "Clarify's pre-training bias report measures dataset bias such as class imbalance between facet groups before any model exists. Macie finds sensitive data in S3 but does not measure representation."
    },
    {
      "id": "e1-q14", "domain": 4, "skill": "4.2.2", "type": "single", "difficulty": "easy",
      "question": "Several data scientists leave SageMaker notebook instances running over weekends. What reduces this waste with least effort?",
      "options": ["Buy a Savings Plan", "Move notebooks to a larger instance", "Disable CloudWatch logging", "Use a lifecycle configuration that stops idle notebooks automatically"],
      "answer": [3],
      "explanation": "An auto-stop lifecycle configuration shuts down notebooks after a period of inactivity, stopping idle charges. A Savings Plan lowers the rate but still pays for idle hours that should not exist."
    },
    {
      "id": "e1-q15", "domain": 2, "skill": "2.2.2", "type": "single", "difficulty": "medium",
      "question": "A model reaches 99% training accuracy but only 78% on validation data. Which change is most likely to help?",
      "options": ["Increase model complexity", "Add regularisation such as dropout or L2 and use early stopping", "Train for more epochs", "Remove the validation set"],
      "answer": [1],
      "explanation": "A big gap between training and validation accuracy means overfitting, which regularisation and early stopping reduce. More epochs or a bigger model usually make overfitting worse."
    },
    {
      "id": "e1-q16", "domain": 1, "skill": "1.3.2", "type": "multi", "difficulty": "medium",
      "question": "A team must remove personally identifiable information (PII) from customer support transcripts in S3 before using them to train a model. Which services help find and handle the PII? (Choose two.)",
      "options": ["Amazon Comprehend PII detection and redaction", "Amazon Macie sensitive data discovery", "Amazon Polly", "AWS Compute Optimizer", "Amazon Rekognition Video"],
      "answer": [0, 1],
      "explanation": "Comprehend can detect and redact PII entities in text, and Macie discovers sensitive data across S3 buckets. Polly turns text into speech and Compute Optimizer sizes compute; neither handles PII."
    },
    {
      "id": "e1-q17", "domain": 3, "skill": "3.1.2", "type": "single", "difficulty": "medium",
      "question": "A team needs to know which instance type gives the lowest cost per inference for its model while keeping p99 latency under 200 ms. What should they use?",
      "options": ["SageMaker Inference Recommender", "AWS Pricing Calculator alone", "SageMaker Clarify", "Amazon CloudWatch Synthetics"],
      "answer": [0],
      "explanation": "Inference Recommender load-tests the model on candidate instance types and reports latency, throughput and cost. The Pricing Calculator gives prices but cannot tell you how the model performs on each instance."
    },
    {
      "id": "e1-q18", "domain": 4, "skill": "4.3.2", "type": "single", "difficulty": "medium",
      "question": "A company's policy forbids SageMaker API traffic from crossing the public internet. Notebooks and applications run in private subnets with no NAT gateway. What allows them to call SageMaker?",
      "options": ["A public IP on each instance", "Interface VPC endpoints (AWS PrivateLink) for the SageMaker API and Runtime", "An internet gateway", "AWS Direct Connect to the internet"],
      "answer": [1],
      "explanation": "Interface VPC endpoints let resources in private subnets reach SageMaker APIs over the AWS network. Public IPs and an internet gateway would send traffic over the internet, breaking the policy."
    },
    {
      "id": "e1-q19", "domain": 2, "skill": "2.1.2", "type": "single", "difficulty": "easy",
      "question": "A company wants to extract printed and handwritten text, tables and form fields from scanned invoices without training a model. Which service fits?",
      "options": ["Amazon Rekognition", "Amazon Comprehend", "Amazon Textract", "Amazon Translate"],
      "answer": [2],
      "explanation": "Textract is a managed service that extracts text, tables and forms from documents. Rekognition detects text in images but does not understand tables and form structure the way Textract does."
    },
    {
      "id": "e1-q20", "domain": 1, "skill": "1.1.1", "type": "single", "difficulty": "hard",
      "question": "A distributed training job on 16 GPU instances reads millions of small image files, and the GPUs sit idle waiting for data. The data is in Amazon S3. Which storage option best removes the bottleneck?",
      "options": ["Copy the data to an Amazon EBS gp3 volume on one instance", "Use Amazon FSx for Lustre linked to the S3 bucket", "Store the images in Amazon DynamoDB", "Use S3 Glacier Instant Retrieval"],
      "answer": [1],
      "explanation": "FSx for Lustre is a high-throughput parallel file system that can link to S3 and feed many training instances quickly. An EBS volume attaches to a single instance and cannot be shared across 16 nodes for this purpose."
    },
    {
      "id": "e1-q21", "domain": 3, "skill": "3.3.2", "type": "single", "difficulty": "medium",
      "question": "A team wants a new model version to receive traffic in five equal steps of 20%, with automatic rollback if latency alarms fire. Which SageMaker deployment option matches?",
      "options": ["Canary traffic shifting", "All-at-once blue/green", "An A/B test with fixed weights", "Linear traffic shifting with deployment guardrails"],
      "answer": [3],
      "explanation": "Linear traffic shifting moves traffic in equal steps with baking periods, and guardrails roll back on CloudWatch alarms. Canary moves one small slice and then all remaining traffic, not five equal steps."
    },
    {
      "id": "e1-q22", "domain": 4, "skill": "4.1.2", "type": "single", "difficulty": "medium",
      "question": "A streaming service wants to send 10% of real users to a new ranking model and compare watch time against the current model. What should the ML engineer configure?",
      "options": ["Two production variants on one endpoint with weights 90 and 10", "A shadow variant", "Batch transform on both models", "Amazon A2I human review"],
      "answer": [0],
      "explanation": "Weighted production variants split live traffic so real users experience each model and business metrics can be compared. A shadow variant never returns its answers to users, so watch time could not be measured."
    },
    {
      "id": "e1-q23", "domain": 2, "skill": "2.2.3", "type": "single", "difficulty": "medium",
      "question": "A team wants every approved model version tracked with its metrics and lineage, and only approved versions deployed to production. Which feature should they use?",
      "options": ["Amazon S3 versioning", "SageMaker Model Registry with model package groups and approval status", "AWS CodeArtifact", "Amazon ECR image tags"],
      "answer": [1],
      "explanation": "The Model Registry stores model versions in groups with metrics, lineage and an approval status that deployment pipelines can check. S3 versioning keeps old files but has no notion of approval or model metadata."
    },
    {
      "id": "e1-q24", "domain": 1, "skill": "1.2.1", "type": "single", "difficulty": "easy",
      "question": "A business analyst with no coding skills needs to clean and normalise a dataset visually and save the steps as a reusable recipe. Which service fits best?",
      "options": ["Amazon EMR with Spark", "AWS Lambda", "AWS Glue DataBrew", "Amazon Kinesis Data Streams"],
      "answer": [2],
      "explanation": "Glue DataBrew is a visual, no-code data preparation tool with 250+ transformations saved as recipes. EMR with Spark is powerful but requires writing code and managing clusters."
    },
    {
      "id": "e1-q25", "domain": 3, "skill": "3.2.1", "type": "single", "difficulty": "medium",
      "question": "A platform team wants to define SageMaker endpoints in TypeScript with loops and reusable components, and still deploy them through CloudFormation. Which tool fits?",
      "options": ["The AWS CLI in shell scripts", "The SageMaker console", "AWS Cloud Development Kit (CDK)", "AWS Systems Manager Run Command"],
      "answer": [2],
      "explanation": "The AWS CDK lets you write infrastructure in languages like TypeScript and synthesises it to CloudFormation. Shell scripts with the CLI are imperative and lack CloudFormation's stack management and drift detection."
    },
    {
      "id": "e1-q26", "domain": 4, "skill": "4.2.1", "type": "single", "difficulty": "medium",
      "question": "A real-time endpoint returns more Invocation5XXErrors after a new container was deployed. Where should the engineer look for the root cause?",
      "options": ["AWS Cost Explorer", "The endpoint's container logs in Amazon CloudWatch Logs", "AWS Trusted Advisor checks", "S3 server access logs for the training bucket"],
      "answer": [1],
      "explanation": "5XX errors come from the model container, and its stack traces and messages are in CloudWatch Logs for the endpoint. Cost Explorer and Trusted Advisor do not show application errors."
    },
    {
      "id": "e1-q27", "domain": 1, "skill": "1.3.2", "type": "single", "difficulty": "medium",
      "question": "A fraud dataset has 1% positive cases. The team splits it into training and test sets at random, and some test sets end up with almost no fraud cases. What should they do?",
      "options": ["Use a stratified split that keeps the fraud ratio in each set", "Use a smaller test set", "Sort the data by date and take the first 80% for testing", "Remove the fraud cases from the test set"],
      "answer": [0],
      "explanation": "Stratified splitting keeps the class ratio the same in every split, so the test set always holds fraud cases to evaluate. A smaller test set makes the problem worse because rare cases become even less likely to appear."
    },
    {
      "id": "e1-q28", "domain": 2, "skill": "2.3.2", "type": "single", "difficulty": "hard",
      "question": "A deep neural network's training loss stops improving after the first few epochs, and the team suspects the gradients in early layers are shrinking toward zero. Which tool can detect this during training?",
      "options": ["SageMaker Clarify bias report", "SageMaker Model Monitor", "SageMaker Debugger with the vanishing gradient rule", "AWS X-Ray"],
      "answer": [2],
      "explanation": "SageMaker Debugger captures tensors during training and its built-in vanishing gradient rule flags gradients that become too small. Model Monitor watches deployed endpoints, not the training process."
    },
    {
      "id": "e1-q29", "domain": 1, "skill": "1.1.2", "type": "single", "difficulty": "hard",
      "question": "A training job reads a 2 TB dataset of large files from S3. The job wastes 40 minutes downloading everything before training starts. The algorithm reads files sequentially. Which input mode change reduces start-up time with least effort?",
      "options": ["Use FastFile mode so files stream from S3 on demand", "Increase the training volume size", "Use more instances in File mode", "Convert the data to JSON"],
      "answer": [0],
      "explanation": "FastFile mode exposes S3 objects as files and streams them when read, so training starts without a full download. More instances in File mode would still copy the data before starting."
    },
    {
      "id": "e1-q30", "domain": 3, "skill": "3.1.1", "type": "single", "difficulty": "hard",
      "question": "A SaaS provider hosts a separate small PyTorch model for each of 2,000 customers. All use the same container, most are called rarely, and a short delay on the first call is acceptable. What hosting design minimises cost?",
      "options": ["2,000 real-time endpoints on ml.t2.medium", "One multi-model endpoint that loads models from S3 on demand", "2,000 serverless endpoints with provisioned concurrency", "A batch transform job per request"],
      "answer": [1],
      "explanation": "A multi-model endpoint serves many models that share a container from a small fleet, loading each from S3 when first called. Separate endpoints, even tiny ones, multiply fixed cost by 2,000."
    },
    {
      "id": "e1-q31", "domain": 4, "skill": "4.3.2", "type": "single", "difficulty": "medium",
      "question": "Compliance requires that the security team can revoke access to model artifacts and training volumes by disabling a key. How should these be encrypted?",
      "options": ["With SSE-S3 managed keys", "They do not need encryption inside AWS", "With a customer managed AWS KMS key specified in the job and endpoint settings", "By zipping the artifacts with a password"],
      "answer": [2],
      "explanation": "A customer managed KMS key gives the company control of the key policy and lets them disable it to cut off access. SSE-S3 encrypts data but uses keys the company cannot disable or audit separately."
    },
    {
      "id": "e1-q32", "domain": 2, "skill": "2.1.1", "type": "single", "difficulty": "medium",
      "question": "A retailer needs to predict daily sales for 5,000 products, each with several years of history and shared seasonal patterns. Which SageMaker built-in algorithm is designed for this?",
      "options": ["k-means", "DeepAR", "Object2Vec", "Principal Component Analysis (PCA)"],
      "answer": [1],
      "explanation": "DeepAR trains one recurrent model across many related time series, learning shared patterns for forecasting. k-means clusters data and does not forecast future values."
    },
    {
      "id": "e1-q33", "domain": 1, "skill": "1.2.2", "type": "single", "difficulty": "medium",
      "question": "Online and batch models both use the same customer features. The team keeps getting differences between features used in training and those served at inference. What helps most?",
      "options": ["Store features in a spreadsheet", "Recompute features separately in each application", "Use larger instances for inference", "Use SageMaker Feature Store with an offline store for training and an online store for inference"],
      "answer": [3],
      "explanation": "Feature Store keeps one definition of each feature, with an offline store for training data and a low-latency online store for inference, which reduces training-serving skew. Recomputing features separately is exactly what causes the mismatch."
    },
    {
      "id": "e1-q34", "domain": 3, "skill": "3.3.2", "type": "multi", "difficulty": "medium",
      "question": "A team wants a CI/CD pipeline that runs unit tests on every commit to the training code in GitHub and builds a new training container image. Which AWS services fit? (Choose two.)",
      "options": ["AWS Glue DataBrew", "AWS CodePipeline with a GitHub source through AWS CodeConnections", "AWS CodeBuild to run tests and build and push the image to Amazon ECR", "Amazon Athena", "Amazon Macie"],
      "answer": [1, 2],
      "explanation": "CodePipeline picks up commits from GitHub through CodeConnections and orchestrates the stages, while CodeBuild runs the tests and builds the image. Macie, DataBrew and Athena are data services, not build tools."
    },
    {
      "id": "e1-q35", "domain": 4, "skill": "4.1.1", "type": "multi", "difficulty": "hard",
      "question": "A team wants to measure the live accuracy of a classification endpoint every day. Actual outcomes become available 24 hours after each prediction. Which steps are required? (Choose two.)",
      "options": ["Turn on CloudTrail data events for S3", "Upload ground truth labels to S3 and schedule a model quality monitoring job", "Enable SageMaker Debugger on the endpoint", "Enable data capture on the endpoint", "Set the endpoint to serverless"],
      "answer": [1, 3],
      "explanation": "Model quality monitoring merges captured predictions with ground truth labels you upload, then computes accuracy on a schedule. Debugger is a training-time tool, and CloudTrail only records API activity."
    },
    {
      "id": "e1-q36", "domain": 2, "skill": "2.2.2", "type": "single", "difficulty": "hard",
      "question": "Hyperparameter tuning for an XGBoost model takes too long because many poor trials run to completion. The team wants the tuner to stop unpromising trials early and use the budget better. Which SageMaker AMT strategy fits?",
      "options": ["Grid search", "Random search", "Hyperband", "Manual tuning"],
      "answer": [2],
      "explanation": "Hyperband allocates resources to promising configurations and stops weak trials early. Grid search tries every combination to completion, which is the slowest choice for this problem."
    },
    {
      "id": "e1-q37", "domain": 1, "skill": "1.3.1", "type": "single", "difficulty": "medium",
      "question": "A daily AWS Glue ETL job should stop and alert when the incoming data has more than 5% null values in the 'customer_id' column. What is the most direct way to add this check?",
      "options": ["AWS Glue Data Quality rules (DQDL) in the job with an action on failure", "Amazon Inspector scans", "A SageMaker Clarify bias report", "Amazon CloudWatch billing alarms"],
      "answer": [0],
      "explanation": "Glue Data Quality lets you write rules such as completeness thresholds in DQDL and act when they fail. Clarify measures bias, not completeness of incoming ETL data."
    },
    {
      "id": "e1-q38", "domain": 3, "skill": "3.1.2", "type": "single", "difficulty": "easy",
      "question": "A gradient-boosted tree model (XGBoost) serves predictions on small tabular payloads. Which instance type is usually the most cost-effective starting point for its endpoint?",
      "options": ["ml.p4d.24xlarge", "ml.g5.12xlarge", "ml.trn1.32xlarge", "ml.c6i.large"],
      "answer": [3],
      "explanation": "XGBoost inference on tabular data is usually CPU-bound and runs well on compute-optimised CPU instances. GPU and Trainium instances are built for deep learning and would cost far more for little gain."
    },
    {
      "id": "e1-q39", "domain": 4, "skill": "4.2.2", "type": "single", "difficulty": "medium",
      "question": "Leadership wants an email alert when the forecast monthly SageMaker spend for the research team is likely to exceed 20,000 USD. Resources are tagged team=research and the tag is activated. What should be set up?",
      "options": ["An AWS Budget filtered on the team tag with a forecast-based alert", "A CloudWatch alarm on CPUUtilization", "AWS Trusted Advisor", "A SageMaker Savings Plan"],
      "answer": [0],
      "explanation": "AWS Budgets can filter by cost allocation tag and alert on forecast spend. A CloudWatch CPU alarm tracks load, not money."
    },
    {
      "id": "e1-q40", "domain": 2, "skill": "2.1.2", "type": "single", "difficulty": "medium",
      "question": "A team wants to build a generative AI assistant using a foundation model through an API, with no infrastructure to manage and the option to customise the model with company data. Which service fits best?",
      "options": ["Amazon Bedrock", "Amazon EC2 with a self-installed model", "Amazon Lex V1", "SageMaker built-in Linear Learner"],
      "answer": [0],
      "explanation": "Amazon Bedrock offers foundation models through a serverless API and supports customisation such as fine-tuning and retrieval with knowledge bases. Hosting a model on EC2 yourself means managing the servers, scaling and patching."
    },
    {
      "id": "e1-q41", "domain": 4, "skill": "4.2.1", "type": "single", "difficulty": "easy",
      "question": "The ML team wants an email whenever any SageMaker training job in the account fails, without writing or running a polling script. What is the simplest solution?",
      "options": ["Check the SageMaker console every morning", "Run a Lambda function every minute that lists training jobs", "An Amazon EventBridge rule on SageMaker training job state change to Failed, targeting an Amazon SNS topic", "Enable SageMaker Model Monitor on the training job"],
      "answer": [2],
      "explanation": "SageMaker sends training job state changes to EventBridge, and a rule matching the Failed status can publish to SNS for email. A polling Lambda works but is the custom script the team wants to avoid, and Model Monitor watches endpoints, not training jobs."
    },
    {
      "id": "e1-q42", "domain": 3, "skill": "3.3.1", "type": "single", "difficulty": "medium",
      "question": "A workflow must run a Glue job, then a SageMaker training job, then call a Lambda function and wait for a human approval through an external ticketing system. It spans many AWS services. Which orchestrator fits best with least custom code?",
      "options": ["A cron job on an EC2 instance", "AWS Step Functions", "Amazon SQS alone", "AWS Batch"],
      "answer": [1],
      "explanation": "Step Functions coordinates many AWS services with native integrations and supports waiting for callbacks such as approvals. SQS can hold messages but does not orchestrate multi-step workflows."
    },
    {
      "id": "e1-q43", "domain": 4, "skill": "4.3.1", "type": "single", "difficulty": "hard",
      "question": "Data scientists must be allowed to create training jobs but must only pass the approved role 'SageMakerTrainingRole' to SageMaker. Which permission should be restricted?",
      "options": ["sagemaker:CreateEndpoint", "s3:GetObject", "iam:PassRole, limited to the approved role ARN", "kms:Decrypt"],
      "answer": [2],
      "explanation": "Users need iam:PassRole to hand a role to SageMaker, so limiting its resource to one role ARN stops them from passing more powerful roles. Restricting CreateEndpoint does nothing about which role a training job uses."
    },
    {
      "id": "e1-q44", "domain": 2, "skill": "2.3.1", "type": "single", "difficulty": "medium",
      "question": "A regression model predicts house prices. The business cares most about large errors, which are very costly. Which metric penalises large errors most?",
      "options": ["Mean absolute error (MAE)", "Accuracy", "F1 score", "Root mean squared error (RMSE)"],
      "answer": [3],
      "explanation": "RMSE squares errors before averaging, so large errors weigh much more. MAE treats every unit of error the same, and accuracy and F1 are classification metrics."
    },
    {
      "id": "e1-q45", "domain": 1, "skill": "1.2.1", "type": "multi", "difficulty": "medium",
      "question": "A team must run large-scale Spark transformations on 50 TB of raw logs to prepare training data. Which services can run Spark for this? (Choose two.)",
      "options": ["AWS Budgets", "Amazon EMR", "AWS Glue ETL jobs", "Amazon Rekognition", "Amazon Polly"],
      "answer": [1, 2],
      "explanation": "Both Amazon EMR and AWS Glue run Apache Spark at scale, with Glue serverless and EMR offering more cluster control. Polly, Budgets and Rekognition do not process data with Spark."
    },
    {
      "id": "e1-q46", "domain": 3, "skill": "3.2.2", "type": "single", "difficulty": "hard",
      "question": "An endpoint receives a sharp traffic jump every weekday at 08:30 when a partner batch system starts. Target tracking reacts, but latency breaches the SLA for several minutes. What is the best improvement?",
      "options": ["Lower the target tracking value to 1 invocation per instance", "Remove auto scaling and run the maximum fleet all day", "Switch to batch transform", "Add a scheduled scaling action that raises minimum capacity before 08:30"],
      "answer": [3],
      "explanation": "Scheduled scaling adds capacity before a known spike, so instances are ready when traffic arrives. Running the maximum fleet all day fixes latency but wastes money for the rest of the day."
    },
    {
      "id": "e1-q47", "domain": 4, "skill": "4.1.2", "type": "single", "difficulty": "hard",
      "question": "A team wants to validate a new fraud model's latency and decisions on 100% of real production requests for a week before switching, without affecting any customer decision. What should they use?",
      "options": ["An A/B test at 50/50", "A canary deployment at 10%", "Offline evaluation on last month's data", "A SageMaker shadow test"],
      "answer": [3],
      "explanation": "A shadow test copies live requests to the new model and logs its responses while only the current model's decisions are returned. A/B and canary rollouts would let the new model decide for real customers."
    },
    {
      "id": "e1-q48", "domain": 2, "skill": "2.2.3", "type": "multi", "difficulty": "hard",
      "question": "A team must deploy a large vision model on a small edge device with limited memory, accepting a small loss in accuracy. Which techniques reduce model size? (Choose two.)",
      "options": ["Quantization to lower-precision weights", "Increasing the number of layers", "Pruning unimportant weights", "Adding dropout at inference", "Training for more epochs"],
      "answer": [0, 2],
      "explanation": "Quantization stores weights in fewer bits and pruning removes weights that contribute little, both shrinking the model. Adding layers or epochs does not reduce size, and dropout is a training technique."
    },
    {
      "id": "e1-q49", "domain": 1, "skill": "1.1.2", "type": "single", "difficulty": "medium",
      "question": "A team must compute rolling 5-minute aggregates over a click stream in real time and write them as features for an online model. Which service is designed for this stateful stream processing?",
      "options": ["Amazon Managed Service for Apache Flink", "Amazon S3 Batch Operations", "AWS Glue crawler", "Amazon Athena"],
      "answer": [0],
      "explanation": "Managed Service for Apache Flink runs stateful stream processing such as windowed aggregations in real time. Athena queries data at rest in S3 and is not built for continuous streaming windows."
    },
    {
      "id": "e1-q50", "domain": 2, "skill": "2.3.2", "type": "single", "difficulty": "medium",
      "question": "A lender must explain to regulators which features drove each individual loan decision made by its model. Which SageMaker capability provides this?",
      "options": ["SageMaker Debugger profiler", "SageMaker Clarify SHAP-based explainability", "SageMaker Model Monitor data quality", "SageMaker Inference Recommender"],
      "answer": [1],
      "explanation": "Clarify computes SHAP values that show how much each feature contributed to a single prediction. The Debugger profiler reports system resource usage during training, not per-prediction explanations."
    }
  ]
});
