/* Practice exam 2 for MLA-C01: the official domain weights with all-new questions (our own writing).
   `domain` is the domain number of each question. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];
window.COURSE_DATA.exams.push({
  "id": "exam2",
  "title": "Practice Exam 2",
  "durationMinutes": 130,
  "description": "50 original questions in 130 minutes, a little harder than Exam 1, weighted like the real exam: Domain 1 (28%) 14, Domain 2 (26%) 13, Domain 3 (22%) 11, Domain 4 (24%) 12.",
  "questions": [
    {
      "id": "e2-q1", "domain": 1, "skill": "1.1.2", "type": "single", "difficulty": "medium",
      "question": "A logistics company streams GPS events from 20,000 trucks. Several consumer applications must read the same events independently, replay the last 24 hours after a bug, and keep strict ordering per truck. Which ingestion service fits best?",
      "options": ["Amazon Data Firehose delivering to S3", "Amazon Kinesis Data Streams with the truck ID as the partition key", "Amazon SQS standard queue", "AWS DataSync scheduled every minute"],
      "answer": [1],
      "explanation": "Kinesis Data Streams keeps records for replay, supports many independent consumers and preserves order within a shard chosen by the partition key. Firehose only delivers to destinations and cannot be replayed by several consumers."
    },
    {
      "id": "e2-q2", "domain": 2, "skill": "2.1.1", "type": "single", "difficulty": "medium",
      "question": "An insurer must predict claim fraud from 60 tabular features. Regulators require that the model's decisions can be explained, and the team wants strong accuracy with little feature engineering. Which approach is the best starting point?",
      "options": ["A custom 20-layer neural network", "k-means clustering", "BlazingText text classification", "SageMaker XGBoost with SageMaker Clarify explanations"],
      "answer": [3],
      "explanation": "Gradient-boosted trees perform very well on tabular data, and Clarify can explain each prediction with SHAP values. A deep neural network is harder to explain and rarely beats boosted trees on modest tabular data."
    },
    {
      "id": "e2-q3", "domain": 3, "skill": "3.1.1", "type": "single", "difficulty": "hard",
      "question": "A video platform runs a content-moderation model on uploads of up to 800 MB. Processing takes 3–10 minutes, uploads arrive in bursts with quiet nights, and the uploader is notified when moderation finishes. Which deployment minimises cost while meeting these needs?",
      "options": ["An asynchronous inference endpoint with auto scaling down to zero and SNS success notifications", "A real-time endpoint with a 15-minute timeout", "Serverless inference with maximum memory", "A batch transform job started for each upload"],
      "answer": [0],
      "explanation": "Asynchronous inference handles payloads up to 1 GB and long processing, queues bursts, scales to zero at night and notifies through SNS. Real-time endpoints cannot accept payloads this large or run this long, and starting a batch job per upload adds minutes of start-up each time."
    },
    {
      "id": "e2-q4", "domain": 4, "skill": "4.1.1", "type": "single", "difficulty": "hard",
      "question": "A loan model's accuracy, measured with ground truth, is stable. However, the approval rate gap between two age groups has grown from 2% to 9% over three months. Which monitor would have flagged this automatically?",
      "options": ["A data quality monitor on the age column", "A model quality monitor on accuracy", "A SageMaker Model Monitor bias drift monitor using SageMaker Clarify", "CloudWatch ModelLatency alarms"],
      "answer": [2],
      "explanation": "Bias drift monitoring computes post-training bias metrics, such as differences in positive prediction rates between groups, on live data and alerts on drift. A model quality monitor would miss this because overall accuracy has not changed."
    },
    {
      "id": "e2-q5", "domain": 1, "skill": "1.2.2", "type": "single", "difficulty": "hard",
      "question": "A 'zip_code' feature has 40,000 distinct values and feeds a tree-based model. One-hot encoding creates a huge sparse matrix and slows training. Which approach keeps useful signal with far fewer columns?",
      "options": ["Dropping all rows with rare zip codes", "Target or frequency encoding of the zip code, computed on training data only", "Label encoding sorted alphabetically and then min-max scaling", "One-hot encoding with more memory"],
      "answer": [1],
      "explanation": "Target or frequency encoding turns a high-cardinality category into one numeric column, and computing it on training data only avoids leakage. More memory does not fix the sparsity, and dropping rare rows throws away data."
    },
    {
      "id": "e2-q6", "domain": 2, "skill": "2.2.1", "type": "single", "difficulty": "hard",
      "question": "A PyTorch model is too large to fit in the memory of a single GPU, even with batch size 1. The team wants to train it on SageMaker across several GPU instances. What should they use?",
      "options": ["Pipe input mode", "Data parallel training with a larger batch size", "Managed Spot training on one larger CPU instance", "Model parallel training with the SageMaker model parallelism library"],
      "answer": [3],
      "explanation": "Model parallelism splits the model's layers or tensors across devices, which is needed when one GPU cannot hold the model. Data parallelism copies the whole model to every GPU, so it fails when the model does not fit on one."
    },
    {
      "id": "e2-q7", "domain": 1, "skill": "1.3.1", "type": "single", "difficulty": "medium",
      "question": "A churn dataset has 97% 'stay' and 3% 'churn' records. The trained model predicts 'stay' for everyone and still reports 97% accuracy. Which data-level fix is most appropriate?",
      "options": ["Oversample the minority class, for example with SMOTE, on the training split only", "Add more 'stay' records", "Remove the churn records", "Shuffle the test set"],
      "answer": [0],
      "explanation": "Oversampling the minority class on the training split balances what the model learns without leaking synthetic records into evaluation. Adding more majority records makes the imbalance worse."
    },
    {
      "id": "e2-q8", "domain": 3, "skill": "3.3.2", "type": "single", "difficulty": "hard",
      "question": "A company uses SageMaker Projects. When a data scientist marks a model version as Approved in the Model Registry, the model must deploy to staging, pass integration tests, and wait for a manager's approval before production. What triggers the deployment with least custom code?",
      "options": ["A Lambda function polling the registry every five minutes", "A daily cron on an EC2 instance", "An EventBridge rule on the model package state change starting the project's CodePipeline deploy pipeline", "A manual console deployment by the manager"],
      "answer": [2],
      "explanation": "SageMaker emits model package state changes to EventBridge, and the MLOps template's deploy pipeline (CodePipeline with a manual approval stage) starts from that event. Polling adds code and delay for no benefit."
    },
    {
      "id": "e2-q9", "domain": 4, "skill": "4.3.2", "type": "single", "difficulty": "hard",
      "question": "A distributed training job runs across 8 instances in a VPC on regulated data. Auditors require that data exchanged between training nodes is encrypted. What should the ML engineer enable?",
      "options": ["An S3 gateway endpoint", "Inter-container traffic encryption on the training job", "Network isolation only", "SSE-S3 on the input bucket"],
      "answer": [1],
      "explanation": "Inter-container traffic encryption protects data moving between the nodes of a distributed job. SSE-S3 encrypts data at rest in S3, not traffic between instances, and network isolation blocks outbound calls but does not encrypt node-to-node traffic."
    },
    {
      "id": "e2-q10", "domain": 2, "skill": "2.3.1", "type": "single", "difficulty": "hard",
      "question": "A spam filter is evaluated on a test set. Of 1,000 real spam emails it catches 900, and of 9,000 real good emails it wrongly flags 450. What are its recall and precision?",
      "options": ["Recall 0.67, precision 0.90", "Recall 0.95, precision 0.90", "Recall 0.90, precision 0.95", "Recall 0.90, precision about 0.67"],
      "answer": [3],
      "explanation": "Recall = 900 / 1,000 = 0.90, and precision = 900 / (900 + 450) ≈ 0.67. Swapping them is the common mistake: precision divides by all predicted spam, which includes the 450 false positives."
    },
    {
      "id": "e2-q11", "domain": 1, "skill": "1.1.1", "type": "single", "difficulty": "medium",
      "question": "Several SageMaker Studio users and training jobs need a shared POSIX file system for notebooks and a moderate dataset that changes often. Throughput needs are modest and the team wants elastic, pay-for-use storage. Which option fits?",
      "options": ["Amazon EFS", "Amazon S3 Glacier Deep Archive", "An instance store volume", "Amazon FSx for Lustre with a 1.2 TB minimum"],
      "answer": [0],
      "explanation": "EFS is an elastic, shared NFS file system that grows and shrinks with use, which fits modest shared workloads. FSx for Lustre targets very high-throughput training and is provisioned in fixed capacity blocks, which is more than this need."
    },
    {
      "id": "e2-q12", "domain": 3, "skill": "3.1.2", "type": "single", "difficulty": "medium",
      "question": "A company already runs all its microservices on Amazon EKS with in-house Kubernetes expertise and wants models to share the same deployment, monitoring and scaling tools as other services. Where should the models be hosted?",
      "options": ["On SageMaker serverless inference", "On AWS Lambda", "On Amazon EKS, packaged as containers next to the other services", "On Amazon Lightsail"],
      "answer": [2],
      "explanation": "When an organisation already standardises on Kubernetes, hosting models on EKS reuses existing tooling and skills. SageMaker would be managed, but it would introduce a second platform that the scenario wants to avoid."
    },
    {
      "id": "e2-q13", "domain": 4, "skill": "4.2.2", "type": "single", "difficulty": "medium",
      "question": "A GPU real-time endpoint on ml.g5.12xlarge shows GPU utilisation of 6% and memory use of 15% around the clock while meeting latency targets easily. What should the ML engineer do first?",
      "options": ["Buy a 3-year Savings Plan for ml.g5.12xlarge", "Run Inference Recommender and right-size to a smaller instance", "Add more instances", "Enable data capture at 100%"],
      "answer": [1],
      "explanation": "Very low utilisation means the instance is oversized, so right-sizing, guided by load tests, cuts cost while keeping latency. Committing to a Savings Plan first would lock in the waste."
    },
    {
      "id": "e2-q14", "domain": 1, "skill": "1.3.2", "type": "single", "difficulty": "hard",
      "question": "A team builds a model to predict next month's sales from daily data covering three years. They shuffle all rows and split 80/20 at random, and validation scores look excellent, but production performance is poor. What is the most likely cause and fix?",
      "options": ["Too few epochs; train longer", "The learning rate is too low; double it", "The test set is too large; use 95/5", "Data leakage across time; split by date so validation data is later than training data"],
      "answer": [3],
      "explanation": "Random shuffling lets the model see future days while being validated on the past, which inflates scores. A time-based split mirrors production; training longer would only fit the leaked pattern better."
    },
    {
      "id": "e2-q15", "domain": 2, "skill": "2.2.2", "type": "single", "difficulty": "medium",
      "question": "A team tuned a model last month with 100 trials. New data has arrived and they want to tune again, reusing what was learned to reach a good result with fewer trials. Which SageMaker AMT feature helps?",
      "options": ["Warm start tuning from the previous tuning job", "Running each trial on a larger instance", "Disabling early stopping", "Grid search over a wider range"],
      "answer": [0],
      "explanation": "Warm start uses the results of earlier tuning jobs as a starting point, so the new search converges with fewer trials. A wider grid search does the opposite and runs many more trials."
    },
    {
      "id": "e2-q16", "domain": 3, "skill": "3.2.1", "type": "single", "difficulty": "medium",
      "question": "An auditor finds that the production endpoint's instance count differs from what the CloudFormation template says, because someone changed it in the console. How can the team detect such changes systematically?",
      "options": ["Compare billing reports manually", "Use Amazon Inspector", "Run CloudFormation drift detection on the stack", "Enable SageMaker Debugger"],
      "answer": [2],
      "explanation": "Drift detection compares the live resources with the template and lists differences. Debugger and Inspector look at training tensors and vulnerabilities, not configuration drift."
    },
    {
      "id": "e2-q17", "domain": 4, "skill": "4.1.2", "type": "single", "difficulty": "medium",
      "question": "A retailer's A/B test runs two production variants at 50/50. Early results show variant B is clearly better, and the team wants to send 90% of traffic to B immediately without redeploying. What should they do?",
      "options": ["Create a new endpoint configuration and recreate the endpoint", "Call UpdateEndpointWeightsAndCapacities to change the variant weights", "Start a shadow test", "Delete variant A"],
      "answer": [1],
      "explanation": "Variant weights can be changed on a live endpoint with UpdateEndpointWeightsAndCapacities, with no redeployment. Deleting variant A would stop the comparison and remove the fallback."
    },
    {
      "id": "e2-q18", "domain": 1, "skill": "1.2.1", "type": "single", "difficulty": "medium",
      "question": "A data scientist explores a new dataset in SageMaker Studio, wants a quick data quality and insights report, visual transforms, and then to export the flow as a SageMaker processing job in a pipeline. Which tool fits?",
      "options": ["Amazon QuickSight", "Amazon Kinesis Data Analytics Studio", "AWS Glue crawler", "SageMaker Data Wrangler"],
      "answer": [3],
      "explanation": "Data Wrangler (in SageMaker Canvas and Studio) offers data insights reports, hundreds of built-in transforms and export to processing jobs or pipelines. QuickSight builds dashboards but does not produce ML preparation pipelines."
    },
    {
      "id": "e2-q19", "domain": 2, "skill": "2.1.2", "type": "single", "difficulty": "medium",
      "question": "A startup wants to deploy an open-weight large language model into its own VPC on SageMaker, with full control over the instance type and the option to fine-tune, using a one-click starting point. Which option fits best?",
      "options": ["SageMaker JumpStart", "Amazon Lex", "Amazon Personalize", "Amazon Comprehend"],
      "answer": [0],
      "explanation": "SageMaker JumpStart offers pre-trained and open-weight models that deploy to SageMaker endpoints you control and can be fine-tuned. Comprehend is a managed NLP service with no control over the underlying model or instances."
    },
    {
      "id": "e2-q20", "domain": 3, "skill": "3.3.1", "type": "single", "difficulty": "medium",
      "question": "A SageMaker pipeline has a 2-hour processing step whose inputs rarely change. Re-runs triggered by code changes in the training step keep repeating the processing step. What reduces run time?",
      "options": ["Convert the pipeline to Step Functions", "Use a larger processing instance", "Enable step caching on the processing step", "Remove the processing step"],
      "answer": [2],
      "explanation": "Step caching reuses a step's earlier output when its arguments are unchanged, so only the changed training step reruns. A larger instance speeds up processing but still repeats unnecessary work."
    },
    {
      "id": "e2-q21", "domain": 4, "skill": "4.3.1", "type": "single", "difficulty": "hard",
      "question": "A security team requires every SageMaker training job to encrypt its storage volume with an approved KMS key. Some data scientists forget to set the key. How can this be enforced preventively?",
      "options": ["A CloudWatch dashboard of training jobs", "An IAM policy that denies sagemaker:CreateTrainingJob unless sagemaker:VolumeKmsKey equals the approved key ARN", "A weekly CloudTrail report", "Amazon Macie scanning the volumes"],
      "answer": [1],
      "explanation": "The sagemaker:VolumeKmsKey condition key lets IAM deny any create request that does not use the approved key, so non-compliant jobs never start. Reports and dashboards only detect the problem afterwards."
    },
    {
      "id": "e2-q22", "domain": 1, "skill": "1.1.2", "type": "single", "difficulty": "hard",
      "question": "A team migrates 300 TB of historical training images from an on-premises NFS server to Amazon S3 over a 10 Gbps link and must verify data integrity and schedule incremental copies. Which service fits best?",
      "options": ["Amazon AppFlow", "Amazon Kinesis Data Streams", "Amazon Data Firehose", "AWS DataSync"],
      "answer": [3],
      "explanation": "DataSync transfers files from on-premises storage to S3 with integrity checks, scheduling and incremental runs. Firehose and Kinesis handle streaming records, not bulk file migration."
    },
    {
      "id": "e2-q23", "domain": 2, "skill": "2.2.3", "type": "single", "difficulty": "hard",
      "question": "After fine-tuning a pre-trained language model on a narrow legal dataset, the model performs well on legal text but much worse on general questions it handled before. What is this called, and what reduces it?",
      "options": ["Catastrophic forgetting; use a lower learning rate, parameter-efficient fine-tuning or mix in general data", "Underfitting; train for many more epochs", "Data drift; enable Model Monitor", "Vanishing gradients; add more layers"],
      "answer": [0],
      "explanation": "Catastrophic forgetting happens when fine-tuning overwrites general knowledge; gentler updates, adapters such as LoRA or mixing general data help. Training for more epochs on the narrow data would make the forgetting worse."
    },
    {
      "id": "e2-q24", "domain": 3, "skill": "3.2.2", "type": "single", "difficulty": "hard",
      "question": "An endpoint scales out quickly during spikes but keeps removing and re-adding instances every few minutes when traffic hovers near the target. What should the engineer adjust?",
      "options": ["Switch the metric to disk usage", "Remove the maximum capacity", "Increase the scale-in cooldown period", "Decrease the scale-out cooldown to zero"],
      "answer": [2],
      "explanation": "A longer scale-in cooldown stops the policy from removing capacity too soon after scaling, which prevents flapping. Shortening the scale-out cooldown would make the fleet react even more nervously."
    },
    {
      "id": "e2-q25", "domain": 1, "skill": "1.3.2", "type": "single", "difficulty": "medium",
      "question": "A healthcare dataset must keep a patient identifier so records can be joined, but data scientists must never see the real identifier. Which technique fits?",
      "options": ["Store the identifier in a separate CSV file in the same bucket", "Replace the identifier with a consistent keyed hash or token", "Encrypt the whole bucket with SSE-S3 and give scientists access", "Delete the identifier column"],
      "answer": [1],
      "explanation": "Tokenisation or keyed hashing keeps a consistent join key while hiding the real value. SSE-S3 protects data at rest, but anyone allowed to read the object still sees the real identifier."
    },
    {
      "id": "e2-q26", "domain": 4, "skill": "4.2.1", "type": "single", "difficulty": "hard",
      "question": "Users report slow responses from an application that calls API Gateway, then a Lambda function, then a SageMaker endpoint. CloudWatch shows the endpoint's ModelLatency is normal. Which tool best finds the slow segment?",
      "options": ["SageMaker Model Monitor", "SageMaker Clarify", "AWS Cost Explorer", "AWS X-Ray tracing across API Gateway and Lambda"],
      "answer": [3],
      "explanation": "X-Ray traces each request through API Gateway and Lambda and shows where time is spent, including the call to SageMaker. Model Monitor checks data and model quality, not request latency across services."
    },
    {
      "id": "e2-q27", "domain": 2, "skill": "2.3.2", "type": "single", "difficulty": "medium",
      "question": "During training, the team wants an automatic alert and job stop if the training loss stops decreasing for several steps, to avoid wasting GPU hours. Which feature does this?",
      "options": ["SageMaker Debugger built-in rule LossNotDecreasing with a stop-training action", "SageMaker Model Monitor model quality", "AWS Budgets actions", "CloudTrail Insights"],
      "answer": [0],
      "explanation": "Debugger's built-in rules watch training tensors, and actions can stop the job when a rule such as LossNotDecreasing fires. Budgets actions react to spend, not to the training loss."
    },
    {
      "id": "e2-q28", "domain": 1, "skill": "1.2.2", "type": "single", "difficulty": "medium",
      "question": "A fraud model needs each customer's transaction count over the last 10 minutes at inference time with single-digit-millisecond reads, and the same feature history for training. Which design fits?",
      "options": ["A CSV file loaded into the container at start-up", "An offline-only feature group in S3", "A SageMaker Feature Store feature group with both online and offline stores enabled", "Features recomputed from Athena on each request"],
      "answer": [2],
      "explanation": "The online store serves the latest feature values with low latency, while the offline store keeps history for training. Querying Athena on every request is far too slow for millisecond inference."
    },
    {
      "id": "e2-q29", "domain": 3, "skill": "3.1.1", "type": "single", "difficulty": "medium",
      "question": "A team wants to host three models on one endpoint, each with its own reserved accelerator memory and independent auto scaling, and scale an unused model down to zero copies at night. Which SageMaker feature fits?",
      "options": ["A multi-model endpoint", "Inference components on a real-time endpoint", "Batch transform", "A serial inference pipeline"],
      "answer": [1],
      "explanation": "Inference components let several models share an endpoint with their own resource allocations and scaling policies, including zero copies. A multi-model endpoint loads models dynamically but does not give each model its own reserved resources and scaling."
    },
    {
      "id": "e2-q30", "domain": 4, "skill": "4.1.1", "type": "single", "difficulty": "medium",
      "question": "A Model Monitor data quality job reports a violation for feature 'device_type': a new value 'smart_tv' appears that was not in the baseline. What does this indicate and what is a sensible response?",
      "options": ["Data capture is broken; disable monitoring", "The model's IAM role is wrong; update the policy", "The endpoint is out of memory; add instances", "Input data has drifted from the baseline; investigate and, if the new value is valid, retrain and refresh the baseline"],
      "answer": [3],
      "explanation": "A new categorical value signals data drift that the model never saw in training; valid new data calls for retraining and a new baseline. It says nothing about memory or permissions."
    },
    {
      "id": "e2-q31", "domain": 2, "skill": "2.1.1", "type": "single", "difficulty": "medium",
      "question": "An e-commerce site wants to group its 2 million customers into segments for marketing, without any existing labels. Which approach fits?",
      "options": ["k-means clustering on scaled behavioural features", "XGBoost binary classification", "Linear Learner regression", "DeepAR forecasting"],
      "answer": [0],
      "explanation": "Segmenting without labels is an unsupervised clustering problem, which k-means solves; scaling the features stops large-range features from dominating distances. XGBoost classification needs labelled target classes."
    },
    {
      "id": "e2-q32", "domain": 1, "skill": "1.1.1", "type": "single", "difficulty": "hard",
      "question": "A team trains a SageMaker built-in algorithm on very large image datasets and wants the fastest data loading using Pipe mode with the algorithm's optimised protobuf format. Which format should they convert the data to?",
      "options": ["Plain CSV", "Uncompressed JSON lines", "RecordIO-protobuf", "Excel workbooks"],
      "answer": [2],
      "explanation": "Many SageMaker built-in algorithms read RecordIO-protobuf most efficiently, especially when streaming in Pipe mode. CSV and JSON work for some algorithms but are larger and slower to parse."
    },
    {
      "id": "e2-q33", "domain": 3, "skill": "3.3.2", "type": "single", "difficulty": "medium",
      "question": "A team must update a production endpoint that runs on 40 large GPU instances. Doubling capacity for a full blue/green fleet is too expensive. Which deployment guardrail option fits?",
      "options": ["Deleting and recreating the endpoint", "Rolling deployment that replaces instances in batches", "Canary blue/green with a full green fleet", "All-at-once blue/green"],
      "answer": [1],
      "explanation": "Rolling deployments update the fleet in batches, so only a fraction of extra capacity is needed at any time. Blue/green options provision a full new fleet, which is what the scenario cannot afford."
    },
    {
      "id": "e2-q34", "domain": 4, "skill": "4.3.2", "type": "single", "difficulty": "medium",
      "question": "A training job runs in private subnets with no NAT gateway. It fails because it cannot download its training image or write logs. Which VPC endpoints are needed? ",
      "options": ["Only an internet gateway", "An endpoint for AWS Cost Explorer", "A VPC peering connection to the default VPC", "Interface endpoints for Amazon ECR (api and dkr) and CloudWatch Logs, plus an S3 gateway endpoint"],
      "answer": [3],
      "explanation": "Without internet access, the job needs ECR interface endpoints to pull the image, a Logs endpoint to write logs and an S3 gateway endpoint for image layers and data. An internet gateway would break the private-network design."
    },
    {
      "id": "e2-q35", "domain": 2, "skill": "2.2.1", "type": "single", "difficulty": "medium",
      "question": "A data scientist runs dozens of short experiments in a row, and each SageMaker training job spends about 4 minutes provisioning instances before running for 2 minutes. What reduces the wait between experiments?",
      "options": ["Use SageMaker managed warm pools with a keep-alive period", "Switch to Pipe input mode", "Use managed Spot training", "Increase the number of epochs"],
      "answer": [0],
      "explanation": "Warm pools keep the provisioned infrastructure alive after a job, so the next matching job starts almost immediately. Spot training lowers cost but can add waiting time for capacity."
    },
    {
      "id": "e2-q36", "domain": 1, "skill": "1.3.1", "type": "single", "difficulty": "hard",
      "question": "Before training a hiring model, the team computes Difference in Proportions of Labels (DPL) between two groups and finds the positive label rate is 40% for one group and 15% for the other. What does this tell them?",
      "options": ["The features are on different scales", "The data has missing values", "The training labels are imbalanced between the groups, a pre-training bias that may carry into the model", "The model has already been deployed with bias"],
      "answer": [2],
      "explanation": "DPL is a pre-training bias metric that compares positive outcome rates between facets in the labels themselves. It is measured before any model exists, so it is not a statement about a deployed model."
    },
    {
      "id": "e2-q37", "domain": 4, "skill": "4.2.2", "type": "single", "difficulty": "hard",
      "question": "A research team runs SageMaker training, processing and notebooks at a steady combined spend of about 30 USD per hour, every hour, and expects this for at least a year. Which purchase lowers cost most with no architecture change?",
      "options": ["Moving everything to Spot", "A 1-year SageMaker Savings Plan sized to the steady hourly spend", "EC2 Reserved Instances", "Compute Savings Plans for Lambda"],
      "answer": [1],
      "explanation": "SageMaker Savings Plans apply to SageMaker training, processing, notebooks and hosting across instance types in exchange for an hourly commitment. EC2 Reserved Instances do not apply to SageMaker ML instances."
    },
    {
      "id": "e2-q38", "domain": 3, "skill": "3.2.1", "type": "single", "difficulty": "hard",
      "question": "A company wants the same SageMaker endpoint stack deployed in 12 accounts across 3 Regions from one place, with new accounts in an organizational unit getting it automatically. What should they use?",
      "options": ["AWS Config conformance packs", "Running the SageMaker Python SDK manually in each account", "Copying the stack JSON by email", "CloudFormation StackSets with service-managed permissions targeting the OU"],
      "answer": [3],
      "explanation": "StackSets deploy one template across many accounts and Regions, and with AWS Organizations they can auto-deploy to new accounts in an OU. Running the SDK by hand in 36 places invites drift and mistakes."
    },
    {
      "id": "e2-q39", "domain": 2, "skill": "2.3.1", "type": "single", "difficulty": "medium",
      "question": "Two binary classifiers must be compared across all possible decision thresholds, because the business has not yet chosen a threshold. Which single metric suits this?",
      "options": ["Area under the ROC curve (AUC)", "Mean absolute error", "Precision at threshold 0.9", "Accuracy at threshold 0.5"],
      "answer": [0],
      "explanation": "AUC summarises ranking performance across all thresholds, so it compares models before a threshold is fixed. Accuracy or precision at one threshold depends on a choice the business has not made yet."
    },
    {
      "id": "e2-q40", "domain": 1, "skill": "1.2.1", "type": "single", "difficulty": "easy",
      "question": "A feature 'annual_income' ranges from 0 to 5,000,000 while 'age' ranges from 18 to 90. The team uses k-nearest neighbours. What preparation step matters most?",
      "options": ["One-hot encode the income values", "Remove the age feature", "Standardise or normalise numeric features to a similar scale", "Sort the rows by income"],
      "answer": [2],
      "explanation": "Distance-based algorithms such as KNN are dominated by features with large ranges unless features are scaled. One-hot encoding a continuous value would create a column per amount and make no sense."
    },
    {
      "id": "e2-q41", "domain": 4, "skill": "4.1.2", "type": "single", "difficulty": "hard",
      "question": "A content-classification model sends predictions below 70% confidence to human reviewers through Amazon A2I. The team now wants those reviewed results to improve the model over time. What is the best next step?",
      "options": ["Raise the threshold to 99% so every prediction is reviewed forever", "Store the A2I output in S3 and include it in the next training dataset through the retraining pipeline", "Delete the A2I output after review", "Disable A2I once accuracy reaches 90%"],
      "answer": [1],
      "explanation": "A2I writes reviewed results to S3, and feeding these corrected labels into retraining improves the model on exactly the hard cases. Reviewing everything forever removes the benefit of automation."
    },
    {
      "id": "e2-q42", "domain": 3, "skill": "3.1.2", "type": "single", "difficulty": "hard",
      "question": "A team's inference code needs a system library that is not in any prebuilt SageMaker container, and its web server must follow SageMaker's hosting contract. What must the custom container provide?",
      "options": ["A Jupyter server on port 8888", "A Lambda handler function", "An SSH server on port 22", "A web server on port 8080 answering /invocations and /ping, pushed to Amazon ECR"],
      "answer": [3],
      "explanation": "SageMaker hosting sends health checks to /ping and requests to /invocations on port 8080, and pulls the image from ECR. A Lambda handler is a different runtime model and is not used by SageMaker endpoints."
    },
    {
      "id": "e2-q43", "domain": 1, "skill": "1.1.2", "type": "multi", "difficulty": "hard",
      "question": "A training job's data in S3 has grown to 8 TB. With File mode, the job runs out of disk and spends an hour copying data before training. Which changes address both problems? (Choose two.)",
      "options": ["Increase the number of epochs", "Use Pipe input mode with a streaming-capable algorithm", "Switch to FastFile input mode to stream objects on demand", "Convert the data to uncompressed CSV", "Use a smaller ml.t3 instance"],
      "answer": [1, 2],
      "explanation": "FastFile and Pipe modes both stream data from S3 instead of copying it all to local disk first, which removes the long copy and the disk limit. Uncompressed CSV makes the data even larger."
    },
    {
      "id": "e2-q44", "domain": 2, "skill": "2.2.2", "type": "multi", "difficulty": "hard",
      "question": "A gradient boosting model overfits: training AUC 0.99, validation AUC 0.81. Which hyperparameter changes are likely to reduce overfitting? (Choose three.)",
      "options": ["Decrease max_depth", "Increase L1 or L2 regularisation (alpha or lambda)", "Raise max_depth to 20", "Increase num_round with no early stopping", "Lower subsample below 1.0 to train each tree on a sample of rows"],
      "answer": [0, 1, 4],
      "explanation": "Shallower trees, stronger regularisation and row subsampling all constrain the model and reduce variance. Adding many more rounds without early stopping or deeper trees increases model capacity and makes overfitting worse."
    },
    {
      "id": "e2-q45", "domain": 3, "skill": "3.3.1", "type": "multi", "difficulty": "medium",
      "question": "Which capabilities does SageMaker Pipelines provide out of the box? (Choose two.)",
      "options": ["Managed GPU-backed Jupyter notebooks", "Cost allocation tagging reports", "Lineage tracking of data, code and models produced by each run", "A Condition step that branches on evaluation metrics", "Automatic translation of Airflow DAGs"],
      "answer": [2, 3],
      "explanation": "Pipelines records lineage for each run and offers Condition steps for metric-based branching. Translating Airflow DAGs is not a feature, and notebooks and cost reports belong to other services."
    },
    {
      "id": "e2-q46", "domain": 4, "skill": "4.3.1", "type": "multi", "difficulty": "hard",
      "question": "A company has separate data science teams that must not see each other's Studio work or data. Which controls provide this separation with least effort? (Choose two.)",
      "options": ["AmazonSageMakerFullAccess for everyone", "Separate SageMaker Studio user profiles or domains with team-specific execution roles", "S3 bucket policies or prefixes that only allow each team's role", "One shared IAM user for all scientists", "Disabling CloudTrail"],
      "answer": [1, 2],
      "explanation": "Team-specific profiles with their own execution roles, combined with bucket policies that only allow each team's role, keep work and data apart. A shared IAM user or full access for everyone removes all separation."
    },
    {
      "id": "e2-q47", "domain": 1, "skill": "1.3.2", "type": "multi", "difficulty": "medium",
      "question": "An image classifier has only 2,000 labelled photos, and the team wants to improve generalisation without collecting more data. Which techniques help? (Choose two.)",
      "options": ["Data augmentation such as flips, crops and colour changes on training images", "Transfer learning from a model pre-trained on a large image dataset", "Removing the validation set", "Converting the images to text", "Duplicating the test set into training"],
      "answer": [0, 1],
      "explanation": "Augmentation creates varied training examples and transfer learning reuses features learned on large datasets, both helping small datasets. Putting test images into training leaks evaluation data and gives false scores."
    },
    {
      "id": "e2-q48", "domain": 2, "skill": "2.1.2", "type": "multi", "difficulty": "medium",
      "question": "A company wants to add features quickly with the least ML expertise: converting call recordings to text, then detecting customer sentiment in that text. Which managed AI services fit? (Choose two.)",
      "options": ["Amazon Rekognition", "Amazon Comprehend", "Amazon Forecast", "SageMaker built-in k-means", "Amazon Transcribe"],
      "answer": [1, 4],
      "explanation": "Transcribe converts speech to text and Comprehend detects sentiment in that text, with no model training. Rekognition analyses images and video, and k-means would require building a custom solution."
    },
    {
      "id": "e2-q49", "domain": 4, "skill": "4.2.1", "type": "multi", "difficulty": "medium",
      "question": "An ML engineer must investigate an endpoint whose latency rises every evening. Which data sources are most useful? (Choose two.)",
      "options": ["CloudWatch metrics such as ModelLatency, Invocations and CPU/GPU utilisation for the endpoint", "CloudWatch Logs Insights queries over the endpoint's container logs", "Amazon Macie findings", "AWS Artifact compliance reports", "The AWS Pricing Calculator"],
      "answer": [0, 1],
      "explanation": "Endpoint metrics show whether load or resource saturation lines up with the slowdown, and Logs Insights finds errors or slow operations in container logs. Artifact, Macie and the Pricing Calculator do not show runtime behaviour."
    },
    {
      "id": "e2-q50", "domain": 2, "skill": "2.3.2", "type": "multi", "difficulty": "hard",
      "question": "A team must justify a credit model to auditors: which features matter overall, how the prediction changes as income changes, and whether outcomes differ unfairly between groups after training. Which SageMaker Clarify outputs cover this? (Choose three.)",
      "options": ["Partial dependence plots (PDPs) for income", "Global SHAP feature importance", "Debugger system utilisation reports", "Inference Recommender cost tables", "Post-training bias metrics such as difference in positive proportions in predicted labels"],
      "answer": [0, 1, 4],
      "explanation": "Clarify provides SHAP-based global importance, partial dependence plots and post-training bias metrics. Debugger and Inference Recommender reports measure training resources and hosting cost, not explainability or fairness."
    }
  ]
});
