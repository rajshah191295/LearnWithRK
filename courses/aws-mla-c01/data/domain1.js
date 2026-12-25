/* Domain 1: Data Preparation for Machine Learning (ML) (28%). All explanations, scenarios and questions
   are our own writing (CONTRIBUTING.md).
   Content blocks: p, h, ul, ol, table, callout, scenario. **bold** works inside text. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d1"] = {
  "id": "d1",
  "number": 1,
  "title": "Data Preparation for Machine Learning (ML)",
  "weight": 28,
  "summary": "The largest domain on the exam. It tests whether you can get data into AWS in the right format and store, move it from batch and streaming sources, clean and transform it, and turn it into useful features. It also checks that you can prove the data is good enough to train on: measuring quality and pre-training bias, protecting sensitive fields, and building fair train, validation and test sets. Expect scenarios that ask for the option with the LEAST operational overhead or the lowest latency.",
  "objectives": [
    "Choose a data format and storage service for an ML workload by access pattern, size and cost.",
    "Design batch and streaming ingestion with Kinesis, Amazon Data Firehose, Apache Flink, MSK, Glue and DataSync, and pick a SageMaker training input mode.",
    "Clean, scale and transform data with Glue, Glue DataBrew, SageMaker Data Wrangler, EMR or Lambda.",
    "Engineer and encode features and share them through SageMaker Feature Store.",
    "Validate data quality and measure pre-training bias with Glue Data Quality and SageMaker Clarify, and fix class imbalance.",
    "Protect PII and PHI, label data with SageMaker Ground Truth and split datasets without leakage."
  ],
  "tasks": [
    {
      "id": "1.1",
      "title": "Ingest and store data for machine learning",
      "lessons": [
        {
          "id": "1.1.1",
          "skill": "Choose a data format and an AWS storage service that fit how an ML workload reads its data.",
          "title": "Data formats and storage for ML",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "Before any model is trained, two quiet decisions shape cost and speed: the **file format** the data is written in and the **storage service** it lives on. Exam questions usually hide the answer in the access pattern: does the job read a few columns of a huge table, stream whole records in order, or read millions of small files many times?" },
            { "type": "table", "headers": ["Format", "Layout", "Best for", "Watch out"], "rows": [
              ["CSV", "Row, text", "Simple tabular data, many built-in algorithms", "No schema, large on disk, slow to scan"],
              ["JSON / JSON Lines", "Row, text, nested", "Semi-structured events and API logs", "Verbose; parse cost at scale"],
              ["Apache Parquet", "Columnar, compressed", "Analytics that read a few columns (Athena, Spark, Glue)", "Not ideal for row-by-row streaming writes"],
              ["Apache ORC", "Columnar, compressed", "Hive and Spark analytics, similar to Parquet", "Less common outside the Hadoop world"],
              ["Apache Avro", "Row, binary, schema travels with data", "Streaming and Kafka pipelines with schema evolution", "Slower than columnar for column scans"],
              ["RecordIO-protobuf", "Row, binary records", "SageMaker built-in algorithms, especially with Pipe mode", "Needs conversion; not human readable"]
            ] },
            { "type": "h", "text": "Where to keep training data" },
            { "type": "ul", "items": [
              "**Amazon S3** is the default data lake: cheap, durable, unlimited, and every SageMaker training input mode can read it. Use storage classes and lifecycle rules to cut cost for old raw data.",
              "**Amazon FSx for Lustre** is a high-performance parallel file system that can link to an S3 bucket. Choose it when many GPU instances read the same large dataset repeatedly and S3 throughput or startup time is the bottleneck.",
              "**Amazon EFS** is a shared NFS file system. Choose it when the data already lives there or when notebooks and training jobs must share the same files.",
              "**Amazon EBS** volumes are what File mode downloads into on the training instance; they are not a shared store."
            ] },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "\"Queries read only a few columns\" or \"reduce Athena scan cost\" points to **Parquet or ORC**, partitioned by a column such as date. \"Schema changes over time in a Kafka stream\" points to **Avro**." },
            { "type": "scenario", "situation": "A vision team trains on 40 TB of images with a cluster of 16 GPU instances. Each epoch re-reads every image, and the GPUs sit idle while data trickles in from S3.", "question": "What storage change helps most with the least code change?", "answer": "Create an **FSx for Lustre** file system linked to the S3 bucket and point the training job at it. Lustre serves the data with very high parallel throughput to all instances, and the training script still reads ordinary files." }
          ],
          "keyTerms": [
            { "term": "Columnar format", "def": "A layout (Parquet, ORC) that stores each column together, so queries read only the columns they need." },
            { "term": "Avro", "def": "A compact row-based binary format that carries its schema and supports schema evolution." },
            { "term": "RecordIO-protobuf", "def": "A binary record format many SageMaker built-in algorithms read efficiently, often in Pipe mode." },
            { "term": "FSx for Lustre", "def": "A managed high-throughput parallel file system that can lazy-load from and export to S3." },
            { "term": "Partitioning", "def": "Splitting data into S3 prefixes by a key (such as date) so queries can skip whole folders." }
          ],
          "examTips": [
            "Analytics on a few columns of large tables → Parquet or ORC plus partitioning.",
            "Repeated high-throughput reads by many training instances → FSx for Lustre linked to S3.",
            "Data already on a shared NFS file system → train directly from EFS rather than copying it."
          ],
          "sources": [
            { "title": "Amazon SageMaker AI Developer Guide: Common data formats for training", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/cdf-training.html" },
            { "title": "Amazon SageMaker AI Developer Guide: Access training data", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/model-access-training-data.html" }
          ]
        },
        {
          "id": "1.1.2",
          "skill": "Ingest batch and streaming data with the right AWS service and feed it to SageMaker with a suitable input mode.",
          "title": "Ingesting batch and streaming data",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "Data reaches an ML platform in two shapes: **batch** (files, database exports, nightly loads) and **streaming** (clicks, sensor readings, transactions arriving every second). AWS has a service for each step, and the exam rewards picking the **most managed** one that meets the latency need." },
            { "type": "table", "headers": ["Service", "What it does", "Pick it when"], "rows": [
              ["Amazon Kinesis Data Streams", "Durable, ordered stream split into shards; you write the consumers", "Custom real-time consumers, replay, sub-second latency"],
              ["Amazon Data Firehose", "Fully managed delivery to S3, Redshift, OpenSearch and others; buffers, can transform with Lambda and convert JSON to Parquet or ORC", "Land streaming data in S3 with no code to run"],
              ["Amazon Managed Service for Apache Flink", "Managed Apache Flink for stateful stream processing", "Windowed aggregates or real-time features on a stream"],
              ["Amazon MSK", "Managed Apache Kafka", "The company already uses Kafka APIs and tools"],
              ["AWS Glue (ETL jobs, crawlers)", "Serverless Spark ETL and a Data Catalog", "Scheduled batch transforms and cataloguing data in S3"],
              ["AWS DataSync", "Managed online transfer from NFS, SMB, HDFS or other clouds", "Move large on-premises file stores to S3, EFS or FSx"]
            ] },
            { "type": "h", "text": "Getting data into a SageMaker training job" },
            { "type": "ul", "items": [
              "**File mode** (default) downloads the whole dataset to the instance volume before training starts. Simple, but slow to start for large data and needs enough disk.",
              "**FastFile mode** exposes S3 objects as files and streams them on demand, so training starts almost at once with no code change. A good default for large datasets read sequentially.",
              "**Pipe mode** streams data from S3 through a named pipe. Fast, but the code (or built-in algorithm) must read a stream, typically RecordIO-protobuf.",
              "**FSx for Lustre or EFS** as a file system data source suits repeated reads or data that already lives there.",
              "**SageMaker Data Wrangler** (inside SageMaker Canvas) imports from S3, Athena, Redshift, Snowflake and more for interactive preparation."
            ] },
            { "type": "h", "text": "Troubleshooting capacity" },
            { "type": "ul", "items": [
              "A Kinesis shard accepts about **1 MB/s or 1,000 records/s** of writes. `ProvisionedThroughputExceededException` means you need more shards, a better spread of partition keys, or **on-demand capacity mode**.",
              "A **hot shard** comes from a low-cardinality partition key; use a key with many distinct values.",
              "Several consumers competing for read throughput → **enhanced fan-out** gives each consumer its own 2 MB/s per shard.",
              "Firehose delivers in **buffers** (size or time), so it is near-real-time, not instant."
            ] },
            { "type": "scenario", "situation": "A retailer wants raw clickstream events stored in S3 as Parquet for weekly model retraining. The team has no time to run servers or write consumer code, and a few minutes of delay is fine.", "question": "Which ingestion path fits?", "answer": "Send events to **Amazon Data Firehose** with **record format conversion** to Parquet (using a schema in the Glue Data Catalog) and S3 as the destination. Kinesis Data Streams alone would still need a consumer to write files, and Flink is more than the job needs." }
          ],
          "keyTerms": [
            { "term": "Shard", "def": "The unit of capacity in Kinesis Data Streams, with fixed write and read limits." },
            { "term": "Enhanced fan-out", "def": "A Kinesis feature that gives each registered consumer dedicated read throughput per shard." },
            { "term": "FastFile mode", "def": "A SageMaker input mode that streams S3 objects through a file-system interface, so training starts quickly." },
            { "term": "Pipe mode", "def": "A SageMaker input mode that streams data from S3 to the container through a named pipe." },
            { "term": "Buffering hints", "def": "Firehose size and interval settings that decide when a batch is delivered." }
          ],
          "examTips": [
            "\"No code, land the stream in S3\" → Amazon Data Firehose; \"custom consumers or replay\" → Kinesis Data Streams.",
            "\"Training takes too long to start because of dataset download\" → FastFile or Pipe mode, or FSx for Lustre.",
            "Throttling on a Kinesis stream → add shards, use on-demand mode, or fix the partition key.",
            "On-premises NFS to S3 on a schedule → AWS DataSync."
          ],
          "sources": [
            { "title": "Amazon Kinesis Data Streams Developer Guide: What is Kinesis Data Streams?", "url": "https://docs.aws.amazon.com/streams/latest/dev/introduction.html" },
            { "title": "Amazon Data Firehose Developer Guide: What is Amazon Data Firehose?", "url": "https://docs.aws.amazon.com/firehose/latest/dev/what-is-this-service.html" },
            { "title": "Amazon SageMaker AI Developer Guide: Access training data", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/model-access-training-data.html" }
          ]
        }
      ]
    },
    {
      "id": "1.2",
      "title": "Transform data and perform feature engineering",
      "lessons": [
        {
          "id": "1.2.1",
          "skill": "Clean and transform raw data by handling missing values, outliers, duplicates and scale with the right AWS tool.",
          "title": "Cleaning and transforming data",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Most of a real ML project is spent making data usable. Models are only as good as their inputs, so the exam checks that you know **which cleaning step fixes which problem** and **which AWS tool** suits the team doing the work." },
            { "type": "table", "headers": ["Problem", "Common fixes", "Notes"], "rows": [
              ["Missing values", "Drop rows or columns, impute mean/median/mode, model-based imputation, add an is-missing flag", "Median resists outliers; dropping can throw away signal"],
              ["Outliers", "Cap (winsorize) at percentiles, log transform, remove clear errors", "Check whether the outlier is the very thing you want to detect, as in fraud"],
              ["Duplicates", "Deduplicate on a business key", "Duplicates across train and test inflate scores"],
              ["Different scales", "Min-max normalization to [0,1], standardization (z-score), robust scaling", "Matters for distance and gradient methods, not for tree models"],
              ["Inconsistent values", "Trim, fix case, map synonyms, parse dates and units", "Often the cheapest big win"]
            ] },
            { "type": "callout", "kind": "warning", "title": "Data leakage", "text": "Fit scalers, imputers and encoders on the **training set only**, then apply the same fitted values to validation and test data. Computing a mean over the full dataset leaks test information into training." },
            { "type": "h", "text": "Picking the tool" },
            { "type": "table", "headers": ["Tool", "Style", "Good for"], "rows": [
              ["AWS Glue DataBrew", "Visual, no code, 250+ built-in transforms, data profiling", "Analysts cleaning data in S3 or databases on a schedule"],
              ["SageMaker Data Wrangler (in SageMaker Canvas)", "Visual flow with many transforms, quick model insights, export to a pipeline or Feature Store", "Data scientists preparing training data inside SageMaker"],
              ["AWS Glue ETL", "Serverless Spark or Python shell jobs", "Repeatable, large-scale batch transforms"],
              ["Amazon EMR", "Managed Spark, Hive and more on clusters you size", "Very large or custom big-data processing"],
              ["AWS Lambda", "Small event-driven functions", "Light per-record transforms, such as on S3 upload or in Firehose"]
            ] },
            { "type": "ol", "items": [
              "Profile the data first (counts, nulls, distributions).",
              "Fix types and obvious errors, then remove duplicates.",
              "Split into train, validation and test before fitting any statistics.",
              "Impute, cap outliers and scale using training statistics.",
              "Save the steps as a reusable job or recipe so inference data gets the same treatment."
            ] },
            { "type": "scenario", "situation": "A marketing analyst with no Python skills must clean a weekly customer file in S3: trim spaces, fill missing ages with the median and remove duplicate customers, then save the result for the data science team.", "question": "Which service needs the least effort?", "answer": "**AWS Glue DataBrew**: build a recipe visually once and schedule it as a job against each new file. Glue ETL or EMR would need code, and Lambda is not suited to whole-file cleaning by a non-programmer." }
          ],
          "keyTerms": [
            { "term": "Imputation", "def": "Filling missing values with an estimate such as the median or a model prediction." },
            { "term": "Standardization", "def": "Rescaling a feature to mean 0 and standard deviation 1 (z-score)." },
            { "term": "Normalization (min-max)", "def": "Rescaling a feature into a fixed range, usually 0 to 1." },
            { "term": "Winsorizing", "def": "Capping extreme values at chosen percentiles instead of removing them." },
            { "term": "DataBrew recipe", "def": "A saved, reusable list of DataBrew transformation steps." }
          ],
          "examTips": [
            "\"No code\" or \"business analyst\" → Glue DataBrew (or Canvas); \"inside SageMaker Studio, export to a pipeline\" → Data Wrangler.",
            "Tree models (XGBoost, random forest) do not need feature scaling; k-NN, k-means, linear models and neural networks do.",
            "Any answer that computes statistics on the whole dataset before splitting is a leakage trap."
          ],
          "sources": [
            { "title": "AWS Glue DataBrew Developer Guide: What is AWS Glue DataBrew?", "url": "https://docs.aws.amazon.com/databrew/latest/dg/what-is.html" },
            { "title": "Amazon SageMaker AI Developer Guide: Prepare data with Data Wrangler", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/data-wrangler.html" }
          ]
        },
        {
          "id": "1.2.2",
          "skill": "Create and encode features and store them in SageMaker Feature Store for training and low-latency inference.",
          "title": "Feature engineering, encoding and Feature Store",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "Feature engineering turns cleaned columns into **signals a model can learn from**. Most algorithms need numbers, so categories and text must be encoded, and skewed or combined values often need reshaping." },
            { "type": "table", "headers": ["Technique", "Use it for", "Example"], "rows": [
              ["One-hot encoding", "Nominal categories with few values", "colour → is_red, is_blue, is_green"],
              ["Label / ordinal encoding", "Categories with a real order (or tree models)", "size S, M, L → 1, 2, 3"],
              ["Target or hashing encoding", "High-cardinality categories where one-hot explodes", "50,000 product IDs"],
              ["Binning", "Turning a number into ranges", "age → 18-29, 30-44, 45+"],
              ["Log transform", "Right-skewed values", "income, order value, page views"],
              ["Feature splitting", "Pulling parts out of one field", "timestamp → hour, weekday; email → domain"],
              ["Tokenization", "Breaking text into words or subwords for NLP", "\"fast delivery\" → [fast, delivery]"]
            ] },
            { "type": "callout", "kind": "note", "title": "Ordinal trap", "text": "Label encoding **nominal** categories (city A=1, B=2, C=3) invents a fake order for linear and distance-based models. Use one-hot for those unless the model is tree based." },
            { "type": "h", "text": "Amazon SageMaker Feature Store" },
            { "type": "ul", "items": [
              "A **feature group** is a table of features with a **record identifier** and an **event time** feature.",
              "The **online store** keeps the latest value per record for **millisecond reads** at inference time (GetRecord, BatchGetRecord).",
              "The **offline store** keeps full history in S3 (Parquet) and registers it in the Glue Data Catalog, so you can query it with Athena to build training sets.",
              "Event times let you build **point-in-time correct** training data, so a training row never sees feature values from its own future.",
              "Sharing one definition of each feature across teams keeps training and inference consistent and avoids **training-serving skew**."
            ] },
            { "type": "scenario", "situation": "A payments company computes a customer's 30-day spend in a nightly job. Data scientists use it for training, and the fraud endpoint must look it up within 10 ms per transaction.", "question": "How should the feature be stored?", "answer": "Ingest it into a **Feature Store feature group with both online and offline stores enabled**. The endpoint reads the latest value from the online store; training queries the offline store history with Athena. One pipeline feeds both, so values match." }
          ],
          "keyTerms": [
            { "term": "One-hot encoding", "def": "Representing each category as its own 0/1 column." },
            { "term": "Feature group", "def": "A Feature Store table of related features keyed by a record identifier and event time." },
            { "term": "Online store", "def": "The low-latency part of Feature Store that holds the latest feature values." },
            { "term": "Offline store", "def": "The S3-based historical part of Feature Store, used to build training datasets." },
            { "term": "Training-serving skew", "def": "A mismatch between how features are computed for training and for inference." }
          ],
          "examTips": [
            "\"Low-latency feature lookup at inference\" → Feature Store online store; \"historical features for training\" → offline store.",
            "High-cardinality category plus one-hot → too many sparse columns; look for hashing, target encoding or embeddings.",
            "Skewed positive numbers (prices, counts) → log transform."
          ],
          "sources": [
            { "title": "Amazon SageMaker AI Developer Guide: Create, store, and share features with Feature Store", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store.html" },
            { "title": "Amazon SageMaker AI Developer Guide: Prepare data with Data Wrangler", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/data-wrangler.html" }
          ]
        }
      ]
    },
    {
      "id": "1.3",
      "title": "Ensure data integrity and prepare data for modeling",
      "lessons": [
        {
          "id": "1.3.1",
          "skill": "Validate data quality, measure pre-training bias and correct class imbalance before training.",
          "title": "Data quality and pre-training bias",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "A model trained on broken or skewed data will be confidently wrong. Before training, check two things: is the data **correct and complete** (quality), and does it **represent groups fairly** (bias)? AWS gives you a managed tool for each." },
            { "type": "h", "text": "Data quality checks" },
            { "type": "ul", "items": [
              "**AWS Glue Data Quality** runs rules written in **Data Quality Definition Language (DQDL)**, such as `Completeness \"age\" > 0.95`, `IsUnique \"order_id\"` or `ColumnValues \"country\" in [...]`. It can recommend rules from a sample and can stop a Glue job when rules fail.",
              "**AWS Glue DataBrew profile jobs** report per-column statistics: missing values, distinct counts, distributions and correlations.",
              "**SageMaker Data Wrangler** has a Data Quality and Insights report with warnings about duplicates, target leakage and skew."
            ] },
            { "type": "h", "text": "Pre-training bias with SageMaker Clarify" },
            { "type": "p", "text": "Clarify compares a **facet** (a sensitive attribute such as gender or age group) against the label, before any model exists." },
            { "type": "table", "headers": ["Metric", "Asks", "Example signal"], "rows": [
              ["Class Imbalance (CI)", "Is one facet group much smaller than the other?", "Only 8% of rows are applicants over 60"],
              ["Difference in Proportions of Labels (DPL)", "Do groups get the positive label at different rates?", "70% approvals for group A vs 40% for group B"],
              ["KL / JS divergence", "How different are the label distributions per facet?", "Outcome distributions drift apart by region"],
              ["Conditional Demographic Disparity in Labels (CDDL)", "Does the disparity remain within subgroups?", "Gap persists after grouping by income band"]
            ] },
            { "type": "h", "text": "Fixing class imbalance" },
            { "type": "ul", "items": [
              "**Random oversampling** of the minority class or **undersampling** of the majority class.",
              "**SMOTE** creates synthetic minority examples between neighbours instead of copying rows.",
              "**Synthetic data** or augmentation for rare cases, carefully checked for realism.",
              "**Class weights** (for example `scale_pos_weight` in XGBoost) so mistakes on the rare class cost more.",
              "Judge results with precision, recall, F1 or PR AUC, not plain accuracy."
            ] },
            { "type": "scenario", "situation": "A loan dataset has 2% defaults. A first model scores 98% accuracy but catches almost no defaulters. The team also needs a nightly check that `loan_id` is unique and `income` is at least 97% complete before training starts.", "question": "What should they do?", "answer": "Add a **Glue Data Quality** ruleset in DQDL (IsUnique and Completeness) to the nightly Glue job so bad data stops the pipeline. Then rebalance training data with **SMOTE or class weights** and evaluate with recall and F1 instead of accuracy." }
          ],
          "keyTerms": [
            { "term": "DQDL", "def": "Data Quality Definition Language, the rule syntax used by AWS Glue Data Quality." },
            { "term": "Facet", "def": "In SageMaker Clarify, the attribute (such as age group) checked for bias." },
            { "term": "Class Imbalance (CI)", "def": "A Clarify pre-training metric comparing how many samples each facet group has." },
            { "term": "DPL", "def": "Difference in Proportions of Labels: the gap in positive-outcome rates between facet groups." },
            { "term": "SMOTE", "def": "Synthetic Minority Over-sampling Technique, which creates new minority samples by interpolating between neighbours." }
          ],
          "examTips": [
            "Bias in the dataset before training → Clarify pre-training metrics; bias in predictions → Clarify post-training metrics (Domain 2).",
            "Rule-based checks that gate a Glue pipeline → Glue Data Quality with DQDL.",
            "High accuracy on a rare-event problem is a red flag for class imbalance."
          ],
          "sources": [
            { "title": "Amazon SageMaker AI Developer Guide: Pre-training data bias", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/clarify-detect-data-bias.html" },
            { "title": "AWS Glue User Guide: AWS Glue Data Quality", "url": "https://docs.aws.amazon.com/glue/latest/dg/glue-data-quality.html" }
          ]
        },
        {
          "id": "1.3.2",
          "skill": "Protect sensitive data, label it, and split and load datasets for training without leakage.",
          "title": "Protecting data and preparing datasets",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "The last step before training is making the data **safe to use** and **fair to evaluate on**. Sensitive fields must be found and protected, labels must be trustworthy, and the split into train, validation and test sets must reflect how the model will be used." },
            { "type": "h", "text": "Finding and protecting sensitive data" },
            { "type": "table", "headers": ["Need", "Service or technique"], "rows": [
              ["Discover PII across many S3 buckets", "Amazon Macie (automated sensitive data discovery)"],
              ["Detect or redact PII inside free text", "Amazon Comprehend PII detection (Comprehend Medical for PHI)"],
              ["Hide values but keep joins working", "Tokenization or consistent hashing of identifiers"],
              ["Remove identity entirely", "Anonymization: drop, generalise or aggregate fields"],
              ["Encrypt data at rest", "SSE-KMS on S3, KMS keys for EBS, EFS, FSx and SageMaker outputs"],
              ["Keep data in one country", "Store and process only in approved Regions (data residency), enforced with policies"]
            ] },
            { "type": "callout", "kind": "warning", "title": "Masking is not encryption", "text": "Encryption protects data from people without the key, but anyone allowed to decrypt still sees the PII. If the model does not need a field like a name or phone number, **remove or tokenize it** before training." },
            { "type": "h", "text": "Labeling with SageMaker Ground Truth" },
            { "type": "ul", "items": [
              "Built-in task types for image, text, video and 3D point cloud labeling, plus custom templates.",
              "Workforces: **private** (your employees), **vendor** (AWS Marketplace) or **Amazon Mechanical Turk** (public; never for sensitive data).",
              "**Automated data labeling** uses active learning to label easy items with a model and send hard ones to people, cutting cost.",
              "**Ground Truth Plus** is a managed service where AWS provides an expert labeling workforce."
            ] },
            { "type": "h", "text": "Splitting and loading" },
            { "type": "ol", "items": [
              "**Shuffle** rows before a random split, unless the data is a time series.",
              "Use a typical split such as 70/15/15 for train, validation and test.",
              "Use a **stratified split** so rare classes appear in every set in the same proportion.",
              "For time series, split **by time**: train on the past, test on the future.",
              "Keep all rows of one entity (customer, patient) in the same set to avoid leakage.",
              "Apply **augmentation** (flips, crops, noise) to the training set only.",
              "Write each split to its own S3 prefix (or EFS / FSx path) and pass them as separate training channels."
            ] },
            { "type": "scenario", "situation": "A hospital wants to train a readmission model on discharge notes stored in S3. The notes contain patient names and phone numbers, and the hospital's labeling team must tag each note as high or low risk.", "question": "How should the data be prepared?", "answer": "Use **Comprehend Medical** (or Comprehend PII detection) to find and redact identifiers in the notes, keep the data encrypted with **KMS**, and label it in **Ground Truth with a private workforce** of hospital staff. Mechanical Turk would expose PHI to the public." }
          ],
          "keyTerms": [
            { "term": "Amazon Macie", "def": "A service that uses ML and pattern matching to discover sensitive data such as PII in S3." },
            { "term": "Tokenization (privacy)", "def": "Replacing a sensitive value with a non-sensitive token that can still be joined on." },
            { "term": "Stratified split", "def": "A split that keeps class proportions the same in each subset." },
            { "term": "Ground Truth private workforce", "def": "A labeling team made of your own people, for sensitive or specialist data." },
            { "term": "Data augmentation", "def": "Creating modified copies of training examples to increase variety." }
          ],
          "examTips": [
            "\"Find PII in S3 buckets\" → Macie; \"find PII in text fields or documents\" → Comprehend.",
            "Sensitive data + labeling → Ground Truth private workforce, never Mechanical Turk.",
            "Time-ordered data → split by time; random shuffling leaks the future into training."
          ],
          "sources": [
            { "title": "Amazon Macie User Guide: What is Amazon Macie?", "url": "https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html" },
            { "title": "Amazon Comprehend Developer Guide: Detecting PII entities", "url": "https://docs.aws.amazon.com/comprehend/latest/dg/pii.html" },
            { "title": "Amazon SageMaker AI Developer Guide: Training data labeling using humans", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/data-label.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d1-q1", "skill": "1.1.1", "type": "single", "difficulty": "easy",
      "question": "A data science team stores 5 TB of sales history in S3 as CSV. Their Amazon Athena queries for feature exploration read only 6 of 120 columns, and scan costs are high. Which change reduces cost the most?",
      "options": ["Compress the CSV files with gzip", "Convert the data to JSON Lines", "Convert the data to Apache Parquet partitioned by date", "Move the files to S3 Glacier Instant Retrieval"],
      "answer": [2],
      "explanation": "Parquet is columnar, so Athena reads only the 6 columns it needs, and date partitions let it skip whole prefixes. Gzip helps a little, but Athena must still read every column of every compressed row, so the scan stays far larger."
    },
    {
      "id": "d1-q2", "skill": "1.1.2", "type": "single", "difficulty": "medium",
      "question": "An IoT producer writes sensor readings to an Amazon Kinesis Data Streams stream in provisioned mode with 4 shards. Writes now fail with ProvisionedThroughputExceededException during peaks, even though overall traffic is only slightly above 4 MB/s. Every record uses the factory ID as the partition key, and there are 3 factories. What is the BEST fix?",
      "options": ["Turn on enhanced fan-out for the consumers", "Increase the stream's data retention period", "Replace the stream with Amazon Data Firehose delivering to S3", "Use a high-cardinality partition key such as the device ID and scale the stream's capacity"],
      "answer": [3],
      "explanation": "With only 3 distinct keys, records land on at most 3 shards, creating hot shards that hit the 1 MB/s write limit; a high-cardinality key spreads load and adding capacity (or on-demand mode) covers the peak. Enhanced fan-out improves read throughput for consumers and does nothing for write throttling."
    },
    {
      "id": "d1-q3", "skill": "1.1.2", "type": "multi", "difficulty": "medium",
      "question": "A SageMaker training job on a 2 TB image dataset in S3 spends 40 minutes downloading data before the first epoch. The training script reads ordinary files and the team does not want to rewrite it. Which actions reduce the startup delay? (Choose two.)",
      "options": ["Increase the size of the instance's EBS volume", "Switch the input channel to FastFile mode", "Switch the input channel to Pipe mode and keep the script unchanged", "Copy the data to a larger S3 bucket in the same Region", "Use an FSx for Lustre file system linked to the S3 bucket as the data source"],
      "answer": [1, 4],
      "explanation": "FastFile mode streams S3 objects behind a file interface so training starts at once, and FSx for Lustre serves files directly at high throughput; both work with a script that reads files. Pipe mode also avoids the download, but the code must read from a named pipe, so it fails the no-rewrite requirement; a bigger EBS volume does not speed up the copy."
    },
    {
      "id": "d1-q4", "skill": "1.2.1", "type": "single", "difficulty": "easy",
      "question": "A business analyst who does not write code must clean a CSV file that arrives in S3 every Monday: remove duplicate rows, fill missing values with the column median, and standardise date formats. The cleaned file must be produced automatically each week. Which solution needs the LEAST effort?",
      "options": ["Build a recipe in AWS Glue DataBrew and run it as a scheduled job", "Write an AWS Glue PySpark ETL job and schedule it with a trigger", "Launch an Amazon EMR cluster and run a Spark script weekly", "Write an AWS Lambda function triggered by the S3 upload"],
      "answer": [0],
      "explanation": "DataBrew lets the analyst build the cleaning steps visually as a recipe and schedule a job to apply it to each new file with no code. A Glue PySpark job would also work, but it needs someone to write and maintain Spark code, which the analyst cannot do."
    },
    {
      "id": "d1-q5", "skill": "1.2.1", "type": "single", "difficulty": "hard",
      "question": "An engineer standardizes all numeric features using the mean and standard deviation of the full dataset, then splits it into training and test sets. The model's test score is noticeably better than its score on live traffic. What is the MOST likely cause, and how should it be fixed?",
      "options": ["The features should have been min-max normalized instead of standardized", "Test-set statistics leaked into training; fit the scaler on the training set only and reuse it for test and live data", "The test set is too large; move more rows into training", "Standardization removes outliers; switch to a log transform"],
      "answer": [1],
      "explanation": "Computing the scaling statistics on the whole dataset lets information from the test rows shape the training features, which flatters the test score. Switching to min-max scaling would leak in exactly the same way if it were also fitted on all the data, so the fix is where the scaler is fitted, not which scaler."
    },
    {
      "id": "d1-q6", "skill": "1.2.2", "type": "single", "difficulty": "medium",
      "question": "A recommendation endpoint must look up each user's latest engagement features in under 10 ms, and data scientists must build training sets from those same features as they were at past points in time. Which approach meets both needs with the LEAST custom code?",
      "options": ["Store features in Amazon RDS and export nightly snapshots to S3", "Write features to S3 as Parquet and query them with Athena at inference time", "Use a SageMaker Feature Store feature group with the online and offline stores enabled", "Cache features in the endpoint container's memory and rebuild them at each deployment"],
      "answer": [2],
      "explanation": "The online store serves the latest values in milliseconds, and the offline store keeps time-stamped history in S3 for point-in-time training queries, both fed by one ingestion path. Athena on S3 is fine for training sets but far too slow for a per-request lookup under 10 ms."
    },
    {
      "id": "d1-q7", "skill": "1.2.2", "type": "multi", "difficulty": "medium",
      "question": "A team is preparing features for a linear model. The data includes a product_category column with 8 unordered values and a customer_income column that is heavily right-skewed. Which transformations are appropriate? (Choose two.)",
      "options": ["One-hot encode product_category", "Label encode product_category as integers 1 to 8", "Drop customer_income because it is skewed", "Apply a log transform to customer_income", "Tokenize customer_income into words"],
      "answer": [0, 3],
      "explanation": "One-hot encoding represents unordered categories without implying an order, and a log transform compresses a right-skewed numeric feature so a linear model can use it. Label encoding is tempting because it is compact, but it tells a linear model that category 8 is eight times category 1, which is meaningless here."
    },
    {
      "id": "d1-q8", "skill": "1.3.1", "type": "single", "difficulty": "medium",
      "question": "A nightly AWS Glue ETL job prepares training data. The team wants the job to fail automatically when order_id is not unique or when more than 5% of the amount values are missing, with as little custom code as possible. What should they use?",
      "options": ["A SageMaker Clarify pre-training bias job", "An Amazon CloudWatch alarm on the Glue job duration", "A Lambda function that scans the output and deletes bad files", "An AWS Glue Data Quality ruleset written in DQDL and evaluated in the job"],
      "answer": [3],
      "explanation": "Glue Data Quality evaluates DQDL rules such as IsUnique and Completeness inside the Glue job and can stop it when rules fail, with no custom code. Clarify measures bias between groups, not uniqueness or completeness, so it cannot enforce these rules."
    },
    {
      "id": "d1-q9", "skill": "1.3.1", "type": "single", "difficulty": "hard",
      "question": "Before training a hiring model, a team runs SageMaker Clarify with gender as the facet. Both genders have roughly the same number of applicants, but 45% of one group were labeled hired compared with 20% of the other. Which pre-training metric directly reports this gap?",
      "options": ["Class Imbalance (CI)", "Difference in Proportions of Labels (DPL)", "Disparate impact of predictions after training", "Recall difference"],
      "answer": [1],
      "explanation": "DPL measures the difference in positive-label rates between facet groups, which is exactly the 45% versus 20% gap. CI is the tempting choice, but it compares how many samples each group has, and the groups here are about the same size; the other two options need a trained model's predictions."
    },
    {
      "id": "d1-q10", "skill": "1.3.1", "type": "multi", "difficulty": "hard",
      "question": "A fraud dataset has 0.5% positive cases. A gradient-boosted model reaches 99.5% accuracy but finds almost no fraud. Which actions should the team take to improve detection of the minority class? (Choose two.)",
      "options": ["Undersample the fraud cases to match the legitimate cases", "Keep accuracy as the main metric and train for more rounds", "Oversample the fraud cases with SMOTE in the training set only", "Remove all features that correlate with fraud", "Increase the weight of the positive class, for example with XGBoost scale_pos_weight"],
      "answer": [2, 4],
      "explanation": "SMOTE on the training data and a higher positive-class weight both make the model pay attention to the rare class; the team should then judge results by recall, precision or PR AUC. Undersampling the fraud cases moves the wrong way, and more rounds while optimising accuracy will keep rewarding the model for predicting not fraud."
    },
    {
      "id": "d1-q11", "skill": "1.3.2", "type": "single", "difficulty": "medium",
      "question": "Before a new ML project starts, a compliance officer needs to know which of the company's 300 S3 buckets contain personal data such as passport numbers and credit card numbers, with ongoing monitoring and minimal setup. Which service should be used?",
      "options": ["Amazon Macie", "Amazon Comprehend PII detection", "AWS Glue DataBrew profile jobs", "Amazon Inspector"],
      "answer": [0],
      "explanation": "Macie is built to discover and report sensitive data across S3 buckets at scale, with automated discovery across the account. Comprehend detects PII in text you send to it, so it would need a custom pipeline to read 300 buckets, and Inspector scans workloads for vulnerabilities, not data."
    },
    {
      "id": "d1-q12", "skill": "1.3.2", "type": "multi", "difficulty": "medium",
      "question": "A team is splitting data for two models: a churn classifier where only 3% of customers churn, and a daily demand forecast built on three years of sales. Which splitting practices should they use? (Choose two.)",
      "options": ["Shuffle the sales data randomly before splitting it", "Use a stratified split for the churn data so each set keeps about 3% churners", "Apply data augmentation to the test sets so they are larger", "Split the sales data by time, training on earlier dates and testing on the most recent", "Put duplicate copies of churners in both the training and test sets"],
      "answer": [1, 3],
      "explanation": "Stratification keeps the rare churn class equally represented in every subset, and a time-based split mirrors how a forecast is used on future dates. Random shuffling is right for most tabular data but leaks future information into a forecasting model's training set, and augmentation or shared duplicates in the test set make the evaluation unreliable."
    }
  ]
};
