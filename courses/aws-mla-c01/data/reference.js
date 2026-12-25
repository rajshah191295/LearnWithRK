/* Course facts, study roadmap and reference pages. examInfo facts change: say where they come from and
   when they were checked (in `sources`). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "MLA-C01",
  "name": "AWS Certified Machine Learning Engineer – Associate",
  "level": "Associate",
  "status": "Current exam version MLA-C01 (checked 2026-12)",
  "questions": "65 questions: 50 scored and 15 unscored. Multiple choice, multiple response, ordering, matching and case study questions.",
  "duration": "130 minutes",
  "durationNote": "Candidates whose first language is not English can request an extra 30 minutes (ESL accommodation) before booking — check the official page.",
  "scoring": "Pass/fail. Scaled score from 100 to 1,000; the passing score is 720. Compensatory scoring: you need to pass the exam overall, not each domain. Unanswered questions count as wrong; there is no penalty for guessing.",
  "passingScore": 720,
  "price": "150 USD (plus tax). Local-currency prices are on the AWS exam pricing page — check the official page.",
  "languages": "English, Japanese, Korean and Simplified Chinese — check the official page for the current list.",
  "delivery": "Pearson VUE testing centre or online proctored exam.",
  "validity": "3 years. Recertify by passing the current version of the exam — check the official page.",
  "retake": "If you fail, wait 14 days before retaking; each attempt is paid in full — check the official policy page.",
  "officialUrl": "https://aws.amazon.com/certification/certified-machine-learning-engineer-associate/",
  "domains": [
    { "n": 1, "title": "Data Preparation for Machine Learning (ML)", "weight": 28 },
    { "n": 2, "title": "ML Model Development", "weight": 26 },
    { "n": 3, "title": "Deployment and Orchestration of ML Workflows", "weight": 22 },
    { "n": 4, "title": "ML Solution Monitoring, Maintenance, and Security", "weight": 24 }
  ],
  "audience": "People who build, deploy and operate ML workloads on AWS, such as ML engineers, MLOps engineers, data engineers and data scientists. AWS suggests at least one year of experience with Amazon SageMaker AI and other AWS services for ML engineering.",
  "notes": [
    "This is an independent study guide. It is not affiliated with, endorsed by or sponsored by Amazon Web Services (AWS). AWS and the exam names are trademarks of Amazon.com, Inc. or its affiliates.",
    "Domain weights (28/26/22/24), question count, 130-minute duration and the 720 pass mark come from the MLA-C01 exam guide.",
    "Price, languages, the ESL extra time and the retake wait change from time to time: confirm them on the official pages before booking.",
    "The real exam also uses ordering, matching and case study items. The practice exams here use single and multiple-response questions that test the same skills.",
    "Practice exams here have 50 questions in 130 minutes, so they are a little gentler on time than the real 65-question exam. Practise pacing at about 2 minutes per question."
  ],
  "sources": [
    { "title": "AWS Certified Machine Learning Engineer – Associate: official exam page", "url": "https://aws.amazon.com/certification/certified-machine-learning-engineer-associate/" },
    { "title": "AWS Certified Machine Learning Engineer – Associate (MLA-C01) Exam Guide", "url": "https://docs.aws.amazon.com/aws-certification/latest/machine-learning-engineer-associate-01/machine-learning-engineer-associate-01.html" },
    { "title": "AWS Certification policies", "url": "https://aws.amazon.com/certification/policies/" },
    { "title": "AWS Certification: Recertification", "url": "https://aws.amazon.com/certification/recertification/" }
  ],
  "examsIntro": "Two timed practice exams of 50 original questions each in 130 minutes, weighted like the real exam (28/26/22/24). Exam 2 is harder. The real exam also has ordering, matching and case study items; here they are written as single and multiple-response questions that test the same skills. Your scaled score is estimated from your percentage; aim for 80% or more on both before you book the real exam.",
  "servicesTitle": "Key services cheat sheet"
};
/* Study plan shown on the Roadmap page. `auto` ticks an item by itself:
   task:<id>[,<id>] = all lessons of those tasks read · quiz:<domain> = 80%+ on that domain quiz ·
   exam:<examId> = that practice exam sat · examall:<id>,<id> · quizany:weak = any weak-skills quiz. */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "Week", title: "Domain 1 · Data Preparation for ML (28%)", hours: "6–7 h", items: [
    { id: "r1a", t: "Read the exam facts and book a target date about 6 weeks out", link: "#reference" },
    { id: "r1b", t: "Task 1.1 lessons: data formats, storage and ingestion", link: "#learn-d1", auto: "task:1.1" },
    { id: "r1c", t: "Tasks 1.2 and 1.3 lessons: transformation, features, quality, bias and data protection", link: "#learn-d1", auto: "task:1.2,1.3" },
    { id: "r1d", t: "Score 80%+ on the Domain 1 quiz", link: "#quiz-d1", auto: "quiz:d1" }] },
  { n: 2, label: "Week", title: "Domain 2 · ML Model Development (26%)", hours: "6–7 h", items: [
    { id: "r2a", t: "Task 2.1 lessons: algorithms, AI services and foundation models", link: "#learn-d2", auto: "task:2.1" },
    { id: "r2b", t: "Task 2.2 lessons: training, tuning, fine-tuning and the Model Registry", link: "#learn-d2", auto: "task:2.2" },
    { id: "r2c", t: "Task 2.3 lessons: metrics, Debugger and Clarify", link: "#learn-d2", auto: "task:2.3" },
    { id: "r2d", t: "Score 80%+ on the Domain 2 quiz", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 3, label: "Week", title: "Domain 3 · Deployment and Orchestration (22%)", hours: "5–6 h", items: [
    { id: "r3a", t: "Tasks 3.1 and 3.2 lessons: inference options, compute, IaC and auto scaling", link: "#learn-d3", auto: "task:3.1,3.2" },
    { id: "r3b", t: "Task 3.3 lessons: SageMaker Pipelines and CI/CD", link: "#learn-d3", auto: "task:3.3" },
    { id: "r3c", t: "Score 80%+ on the Domain 3 quiz", link: "#quiz-d3", auto: "quiz:d3" }] },
  { n: 4, label: "Week", title: "Domain 4 · Monitoring, Maintenance and Security (24%)", hours: "5–6 h", items: [
    { id: "r4a", t: "Tasks 4.1 and 4.2 lessons: Model Monitor, testing in production, observability and cost", link: "#learn-d4", auto: "task:4.1,4.2" },
    { id: "r4b", t: "Task 4.3 lessons: IAM, network isolation and encryption", link: "#learn-d4", auto: "task:4.3" },
    { id: "r4c", t: "Score 80%+ on the Domain 4 quiz", link: "#quiz-d4", auto: "quiz:d4" }] },
  { n: 5, label: "Week", title: "Practice exam 1 and weak skills", hours: "5 h", items: [
    { id: "r5a", t: "Sit Practice Exam 1 (timed, no notes)", link: "#exams", auto: "exam:exam1" },
    { id: "r5b", t: "Review every wrong answer and reread its lesson", link: "#exams" },
    { id: "r5c", t: "Take a weak-skills quiz", link: "#weak", auto: "quizany:weak" },
    { id: "r5d", t: "Run all flashcards once", link: "#flashcards" }] },
  { n: 6, label: "Week", title: "Practice exam 2 and final review", hours: "5 h", items: [
    { id: "r6a", t: "Sit Practice Exam 2 (timed, no notes)", link: "#exams", auto: "exam:exam2" },
    { id: "r6b", t: "Score 80%+ on both practice exams", link: "#exams", auto: "examall:exam1,exam2" },
    { id: "r6c", t: "Read the services cheat sheet and glossary once more", link: "#reference" },
    { id: "r6d", t: "Confirm your booking, ID and test setup", link: "#reference" }] }
];
window.COURSE_DATA.resources = [
  { "category": "Official exam", "title": "MLA-C01 official exam page", "url": "https://aws.amazon.com/certification/certified-machine-learning-engineer-associate/", "why": "Booking, price, languages and the latest exam news." },
  { "category": "Official exam", "title": "MLA-C01 Exam Guide", "url": "https://docs.aws.amazon.com/aws-certification/latest/machine-learning-engineer-associate-01/machine-learning-engineer-associate-01.html", "why": "The official domains, task statements, in-scope services and scoring rules." },
  { "category": "Official exam", "title": "AWS Certification policies", "url": "https://aws.amazon.com/certification/policies/", "why": "Retakes, accommodations, rescheduling and conduct rules." },
  { "category": "Skill Builder", "title": "AWS Skill Builder", "url": "https://skillbuilder.aws/", "why": "Official exam prep plans, practice question sets and labs." },
  { "category": "Documentation", "title": "Amazon SageMaker AI Developer Guide", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/whatis.html", "why": "The main service of the exam: data prep, training, tuning, hosting, Pipelines and Model Monitor." },
  { "category": "Documentation", "title": "Machine Learning Lens – AWS Well-Architected", "url": "https://docs.aws.amazon.com/wellarchitected/latest/machine-learning-lens/machine-learning-lens.html", "why": "Best practices for the whole ML lifecycle, matching the exam's design trade-offs." },
  { "category": "Documentation", "title": "AWS Glue Developer Guide", "url": "https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html", "why": "ETL, Data Catalog, DataBrew and Data Quality for Domain 1." },
  { "category": "Documentation", "title": "Amazon Bedrock User Guide", "url": "https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html", "why": "Foundation models and customisation options that appear in model-selection questions." }
];
window.COURSE_DATA.services = [
  { "name": "Amazon SageMaker AI", "what": "The managed platform to prepare data, train, tune, deploy and monitor ML models.", "businessUse": "One place for the whole ML lifecycle with little infrastructure work.", "pricing": "Pay per instance-second for notebooks, processing, training and hosting; serverless inference per request duration.", "chooseWhen": "You build, train or host your own models.", "examAngle": "Most questions centre on SageMaker features; know which feature solves which step.", "sources": [{ "title": "SageMaker AI Developer Guide", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/whatis.html" }] },
  { "name": "SageMaker Data Wrangler", "what": "Visual data import, insights reports and transforms, exportable to processing jobs and pipelines.", "businessUse": "Speed up data preparation for data scientists.", "pricing": "Per instance hour while in use.", "chooseWhen": "Interactive preparation inside SageMaker.", "examAngle": "Quick data quality report and visual transforms → Data Wrangler.", "sources": [{ "title": "Data Wrangler", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/data-wrangler.html" }] },
  { "name": "SageMaker Feature Store", "what": "Central store of ML features with online (low latency) and offline (history) stores.", "businessUse": "Reuse features and avoid training-serving skew.", "pricing": "Per read/write and storage.", "chooseWhen": "Same features for training and real-time inference.", "examAngle": "Online store for inference, offline store for training and point-in-time queries.", "sources": [{ "title": "Feature Store", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store.html" }] },
  { "name": "SageMaker Clarify", "what": "Bias detection and explainability (SHAP) before training, after training and in production.", "businessUse": "Fairness and explainability for regulators and users.", "pricing": "Charged for the processing instances it runs on.", "chooseWhen": "Bias metrics or feature attributions are needed.", "examAngle": "Pre-training bias (CI, DPL), post-training bias, SHAP; with Model Monitor for drift.", "sources": [{ "title": "SageMaker Clarify", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/clarify-configure-processing-jobs.html" }] },
  { "name": "SageMaker Ground Truth", "what": "Managed data labelling with private, vendor or public workforces and automated labelling.", "businessUse": "Create labelled training data.", "pricing": "Per labelled object plus workforce cost.", "chooseWhen": "You need labels for training data.", "examAngle": "Labelling datasets → Ground Truth; reviewing live predictions → A2I.", "sources": [{ "title": "Ground Truth", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/sms.html" }] },
  { "name": "SageMaker Automatic Model Tuning", "what": "Runs many training jobs to find the best hyperparameters (Bayesian, random, Hyperband, grid).", "businessUse": "Better models with less manual trial and error.", "pricing": "Pay for the training jobs it launches.", "chooseWhen": "Hyperparameters need optimising.", "examAngle": "Hyperband stops weak trials early; warm start reuses earlier tuning.", "sources": [{ "title": "Automatic model tuning", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/automatic-model-tuning.html" }] },
  { "name": "SageMaker Debugger", "what": "Captures tensors and system metrics during training and applies rules.", "businessUse": "Find training problems early and save compute.", "pricing": "Built-in rules are free; you pay for any extra instances.", "chooseWhen": "Training loss or gradients misbehave.", "examAngle": "Vanishing gradients, overfitting, loss not decreasing → Debugger rules with stop actions.", "sources": [{ "title": "SageMaker Debugger", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/train-debugger.html" }] },
  { "name": "SageMaker Model Registry", "what": "Catalog of model versions with metrics, lineage and approval status.", "businessUse": "Governed promotion of models to production.", "pricing": "No extra charge.", "chooseWhen": "You need versioning and approvals.", "examAngle": "Approval status change → EventBridge → deployment pipeline.", "sources": [{ "title": "Model Registry", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/model-registry.html" }] },
  { "name": "SageMaker Pipelines", "what": "Serverless ML workflow orchestration with steps, conditions, caching and lineage.", "businessUse": "Repeatable, automated retraining.", "pricing": "No charge for the orchestrator; pay for the jobs run.", "chooseWhen": "Workflows made mostly of SageMaker steps.", "examAngle": "Condition step for quality gates; caching to skip unchanged steps.", "sources": [{ "title": "Pipelines", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/pipelines.html" }] },
  { "name": "SageMaker Model Monitor", "what": "Scheduled checks of live endpoint data for data quality, model quality, bias drift and feature attribution drift.", "businessUse": "Catch silent model decay.", "pricing": "Charged for the monitoring job instances.", "chooseWhen": "Any production model.", "examAngle": "Needs data capture and a baseline; model quality also needs ground truth.", "sources": [{ "title": "Model Monitor", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor.html" }] },
  { "name": "SageMaker JumpStart", "what": "Hub of pre-trained and foundation models to deploy and fine-tune on SageMaker.", "businessUse": "Start from a proven model instead of training from scratch.", "pricing": "Pay for the SageMaker instances used.", "chooseWhen": "You want a pre-trained model under your own control.", "examAngle": "Fine-tune or deploy open models in your VPC → JumpStart; serverless API → Bedrock.", "sources": [{ "title": "SageMaker JumpStart", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/studio-jumpstart.html" }] },
  { "name": "Amazon Bedrock", "what": "Serverless API access to foundation models with customisation, knowledge bases, agents and guardrails.", "businessUse": "Generative AI features without hosting models.", "pricing": "Per input/output token, or provisioned throughput.", "chooseWhen": "Generative AI with no infrastructure.", "examAngle": "Least operational effort for foundation models → Bedrock.", "sources": [{ "title": "Bedrock User Guide", "url": "https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html" }] },
  { "name": "AWS Glue (ETL, DataBrew, Data Quality)", "what": "Serverless Spark ETL, Data Catalog, no-code DataBrew recipes and DQDL data quality rules.", "businessUse": "Prepare and validate data at scale.", "pricing": "Per DPU-hour; DataBrew per node-hour.", "chooseWhen": "Batch data preparation and quality checks.", "examAngle": "No-code → DataBrew; data quality rules → Glue Data Quality.", "sources": [{ "title": "AWS Glue Developer Guide", "url": "https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html" }] },
  { "name": "Amazon Kinesis Data Streams and Amazon Data Firehose", "what": "Real-time streams with replay (Data Streams) and managed delivery to S3 and other stores (Firehose).", "businessUse": "Ingest events for features and training data.", "pricing": "Data Streams per shard or on-demand throughput; Firehose per GB ingested.", "chooseWhen": "Streaming data.", "examAngle": "Multiple consumers and replay → Data Streams; deliver to S3 with format conversion → Firehose.", "sources": [{ "title": "Kinesis Data Streams", "url": "https://docs.aws.amazon.com/streams/latest/dev/introduction.html" }] },
  { "name": "Amazon Managed Service for Apache Flink", "what": "Managed stateful stream processing.", "businessUse": "Real-time aggregations and streaming features.", "pricing": "Per Kinesis Processing Unit hour.", "chooseWhen": "Windowed or stateful processing of streams.", "examAngle": "Rolling-window features in real time → Flink.", "sources": [{ "title": "Managed Service for Apache Flink", "url": "https://docs.aws.amazon.com/managed-flink/latest/java/what-is.html" }] },
  { "name": "Amazon S3, EFS and FSx for Lustre", "what": "Object storage (S3), shared elastic NFS (EFS) and high-throughput parallel file system (FSx for Lustre).", "businessUse": "Store datasets and feed training jobs.", "pricing": "Per GB-month; FSx also per throughput capacity.", "chooseWhen": "S3 by default; FSx for Lustre for fast distributed training; EFS for shared files.", "examAngle": "GPUs starving for data → FSx for Lustre linked to S3.", "sources": [{ "title": "Amazon FSx for Lustre", "url": "https://docs.aws.amazon.com/fsx/latest/LustreGuide/what-is.html" }] },
  { "name": "Amazon EventBridge and AWS Step Functions", "what": "Event bus and scheduler (EventBridge); visual state-machine workflows across services (Step Functions).", "businessUse": "Trigger and coordinate ML workflows.", "pricing": "EventBridge per event; Step Functions per state transition.", "chooseWhen": "Event-driven retraining or cross-service orchestration.", "examAngle": "New data or approval event → EventBridge; many services in one workflow → Step Functions.", "sources": [{ "title": "Step Functions Developer Guide", "url": "https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html" }] },
  { "name": "AWS CodePipeline and AWS CodeBuild", "what": "Continuous delivery pipelines and managed builds.", "businessUse": "Automated test and release of ML code and models.", "pricing": "CodePipeline per pipeline or action minute; CodeBuild per build minute.", "chooseWhen": "CI/CD for training and inference code.", "examAngle": "GitHub via CodeConnections → CodeBuild tests → manual approval → deploy.", "sources": [{ "title": "CodePipeline User Guide", "url": "https://docs.aws.amazon.com/codepipeline/latest/userguide/welcome.html" }] },
  { "name": "Amazon CloudWatch and AWS CloudTrail", "what": "Metrics, logs and alarms (CloudWatch); API audit history (CloudTrail).", "businessUse": "Observe and audit ML systems.", "pricing": "CloudWatch per metric, log GB and alarm; CloudTrail management events free for one trail.", "chooseWhen": "Always.", "examAngle": "Performance → CloudWatch; who changed what → CloudTrail.", "sources": [{ "title": "SageMaker metrics in CloudWatch", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/monitoring-cloudwatch.html" }] },
  { "name": "AWS KMS, IAM and Amazon VPC", "what": "Encryption keys, access control and private networking for ML resources.", "businessUse": "Protect training data, models and endpoints.", "pricing": "IAM and VPC free (endpoints charged); KMS per key and request.", "chooseWhen": "Every production workload.", "examAngle": "Least-privilege execution roles, network isolation, interface endpoints, customer managed keys.", "sources": [{ "title": "Security in SageMaker AI", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/security.html" }] },
  { "name": "Amazon Augmented AI (A2I)", "what": "Human review workflows for ML predictions.", "businessUse": "People check low-confidence or sensitive predictions.", "pricing": "Per reviewed object plus workforce cost.", "chooseWhen": "Predictions need human checks in production.", "examAngle": "Low confidence → human loop.", "sources": [{ "title": "Amazon A2I", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-use-augmented-ai-a2i-human-review-loops.html" }] },
  { "name": "Amazon AI services (Comprehend, Rekognition, Textract, Transcribe, Translate, Personalize)", "what": "Pre-trained APIs for text, images, documents, speech, translation and recommendations.", "businessUse": "Add AI features with no model training.", "pricing": "Per request, page, minute or character.", "chooseWhen": "A standard task fits a managed API.", "examAngle": "Least ML expertise or effort → managed AI service before custom models.", "sources": [{ "title": "AWS Machine Learning services", "url": "https://aws.amazon.com/ai/services/" }] }
];
window.COURSE_DATA.glossary = [
  { "term": "Feature engineering", "def": "Creating, transforming or selecting input variables to help a model learn.", "domain": 1 },
  { "term": "One-hot encoding", "def": "Turning a category into separate 0/1 columns, one per value.", "domain": 1 },
  { "term": "Normalization", "def": "Rescaling values to a fixed range such as 0 to 1.", "domain": 1 },
  { "term": "Standardization", "def": "Rescaling values to mean 0 and standard deviation 1.", "domain": 1 },
  { "term": "Imputation", "def": "Filling in missing values with an estimate such as the median.", "domain": 1 },
  { "term": "Class imbalance", "def": "When one label is far more common than another in the training data.", "domain": 1 },
  { "term": "SMOTE", "def": "Synthetic Minority Oversampling Technique: creates new minority examples by interpolating between neighbours.", "domain": 1 },
  { "term": "Data leakage", "def": "Information in training that would not be available at prediction time, which inflates scores.", "domain": 1 },
  { "term": "Stratified split", "def": "A data split that keeps the label ratio the same in each part.", "domain": 1 },
  { "term": "Apache Parquet", "def": "A columnar, compressed file format that speeds up analytics and training reads.", "domain": 1 },
  { "term": "RecordIO-protobuf", "def": "A binary format many SageMaker built-in algorithms read efficiently, especially in Pipe mode.", "domain": 1 },
  { "term": "Pipe / FastFile mode", "def": "SageMaker input modes that stream data from S3 instead of copying it all before training.", "domain": 1 },
  { "term": "Training-serving skew", "def": "Differences between features used in training and those served at inference.", "domain": 1 },
  { "term": "Hyperparameter", "def": "A setting chosen before training, such as learning rate or tree depth.", "domain": 2 },
  { "term": "Epoch", "def": "One full pass of the training data through the model.", "domain": 2 },
  { "term": "Overfitting", "def": "A model learns the training data too closely and performs poorly on new data.", "domain": 2 },
  { "term": "Underfitting", "def": "A model is too simple to capture the pattern, so it does poorly even on training data.", "domain": 2 },
  { "term": "Regularization", "def": "Techniques such as L1, L2 and dropout that limit model complexity to reduce overfitting.", "domain": 2 },
  { "term": "Early stopping", "def": "Ending training when validation performance stops improving.", "domain": 2 },
  { "term": "Precision", "def": "Of the items predicted positive, the share that really are positive.", "domain": 2 },
  { "term": "Recall", "def": "Of the actual positives, the share the model found.", "domain": 2 },
  { "term": "F1 score", "def": "The harmonic mean of precision and recall.", "domain": 2 },
  { "term": "AUC-ROC", "def": "Area under the ROC curve: ranking quality across all thresholds.", "domain": 2 },
  { "term": "RMSE", "def": "Root mean squared error: a regression metric that punishes large errors.", "domain": 2 },
  { "term": "SHAP", "def": "SHapley Additive exPlanations: how much each feature contributed to a prediction.", "domain": 2 },
  { "term": "Fine-tuning", "def": "Further training a pre-trained model on task-specific data.", "domain": 2 },
  { "term": "Quantization", "def": "Storing model weights in lower precision to shrink size and speed up inference.", "domain": 2 },
  { "term": "Real-time endpoint", "def": "A persistent SageMaker HTTPS endpoint for low-latency predictions.", "domain": 3 },
  { "term": "Batch transform", "def": "A SageMaker job that scores a whole dataset and then stops.", "domain": 3 },
  { "term": "Asynchronous inference", "def": "Queued inference for large payloads or long processing, with results in S3.", "domain": 3 },
  { "term": "Multi-model endpoint", "def": "One endpoint serving many models from a shared container, loaded on demand.", "domain": 3 },
  { "term": "Production variant", "def": "A model and instance configuration behind an endpoint that receives a share of traffic.", "domain": 3 },
  { "term": "Canary deployment", "def": "Shifting a small share of traffic to a new version before the rest.", "domain": 3 },
  { "term": "Blue/green deployment", "def": "Running the new version on a separate fleet and switching traffic to it, with a fast way back.", "domain": 3 },
  { "term": "MLOps", "def": "Practices that automate and govern building, deploying and operating ML models.", "domain": 3 },
  { "term": "Data drift", "def": "Live input data differs in distribution from the training data.", "domain": 4 },
  { "term": "Concept drift", "def": "The relationship between inputs and the target changes over time.", "domain": 4 },
  { "term": "Ground truth", "def": "The real outcome used to measure live model quality.", "domain": 4 },
  { "term": "Shadow test", "def": "Running a new model on copies of live requests without returning its answers.", "domain": 4 },
  { "term": "Execution role", "def": "The IAM role SageMaker assumes to run a job, endpoint or notebook.", "domain": 4 },
  { "term": "Network isolation", "def": "A SageMaker setting that blocks all outbound network access from a container.", "domain": 4 },
  { "term": "Interface VPC endpoint", "def": "A PrivateLink endpoint that reaches an AWS service privately from a VPC.", "domain": 4 },
  { "term": "Managed Spot training", "def": "SageMaker training on discounted spare capacity, with checkpoints to survive interruptions.", "domain": 4 }
];
