/* Domain 2: ML Model Development (26%). All explanations, scenarios and questions are our own writing. People, companies and figures are fictional examples. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
  "id": "d2",
  "number": 2,
  "title": "ML Model Development",
  "weight": 26,
  "summary": "This domain covers the core work of building a model: choosing an approach, training it efficiently and checking whether it is any good. Expect scenarios that ask you to pick between a managed AI service, a foundation model, a SageMaker built-in algorithm or custom code, and then to tune, shrink, version and debug the result. Many questions hinge on a trade-off between accuracy, training time, cost and interpretability, so read the qualifier (LEAST effort, MOST cost-effective, FASTEST) carefully.",
  "objectives": [
    "Match a business problem to the right ML task and SageMaker built-in algorithm, or decide that ML is not needed.",
    "Choose between AWS AI services, Amazon Bedrock, SageMaker JumpStart, SageMaker Autopilot and custom training.",
    "Run SageMaker training jobs efficiently with script mode, distributed training, managed Spot training and warm pools.",
    "Tune hyperparameters with SageMaker Automatic Model Tuning and fix overfitting with regularization and ensembles.",
    "Fine-tune, compress and version models with the SageMaker Model Registry.",
    "Evaluate models with the right metrics and debug or explain them with SageMaker Debugger and SageMaker Clarify."
  ],
  "tasks": [
    {
      "id": "2.1",
      "title": "Choose a modeling approach",
      "lessons": [
        {
          "id": "2.1.1",
          "skill": "Frame a business problem as an ML task and pick a suitable SageMaker built-in algorithm, weighing accuracy against interpretability.",
          "title": "Matching problems to algorithms",
          "minutes": 17,
          "content": [
            { "type": "p", "text": "Before choosing an algorithm, name the **ML task**. Is the target a category (**classification**), a number (**regression**), a future value over time (**forecasting**), a group with no labels (**clustering**) or a rare odd event (**anomaly detection**)? The exam often hides the task inside business language: \"will this customer cancel?\" is binary classification; \"how many units next week?\" is forecasting." },
            { "type": "table", "headers": ["Problem", "ML task", "SageMaker built-in algorithm"], "rows": [
              ["Predict churn, fraud yes/no, loan default from tabular data", "Binary classification", "**XGBoost**, Linear Learner, LightGBM, CatBoost"],
              ["Predict a price or a delivery time", "Regression", "XGBoost, **Linear Learner**"],
              ["Group customers with no labels", "Clustering", "**k-means**"],
              ["Spot unusual sensor readings or traffic spikes", "Anomaly detection", "**Random Cut Forest (RCF)**; IP Insights for odd IP usage"],
              ["Demand for thousands of related products over time", "Forecasting", "**DeepAR** (one model across many related series)"],
              ["Classify short texts or learn word embeddings", "NLP", "**BlazingText**"],
              ["Recommend items from sparse user-item clicks", "Recommendation / click prediction", "**Factorization Machines**"],
              ["Reduce hundreds of correlated features", "Dimensionality reduction", "**PCA**"],
              ["Label a whole image / find and box objects", "Computer vision", "**Image Classification** / **Object Detection**; Semantic Segmentation per pixel"],
              ["Find the most similar items", "Similarity / classification", "**k-NN**"]
            ] },
            { "type": "h", "text": "Interpretability is a selection criterion" },
            { "type": "p", "text": "Regulated decisions (credit, insurance, hiring) often need explanations a person can follow. A **linear model or a shallow tree** is easy to explain; a deep neural network usually is not without extra tooling. If a scenario stresses \"must explain each decision to regulators\", prefer a simpler model or add **SageMaker Clarify** SHAP explanations." },
            { "type": "ul", "items": [
              "**Tabular data**: start with gradient-boosted trees (XGBoost, LightGBM, CatBoost). They are strong, fast and handle mixed feature types.",
              "**Images, audio, free text**: deep learning, usually starting from a pre-trained model.",
              "**Very little labelled data**: transfer learning or a managed AI service beats training from scratch.",
              "**Input formats matter**: many built-in algorithms take CSV or **RecordIO-protobuf**; XGBoost also accepts LibSVM and Parquet."
            ] },
            { "type": "callout", "kind": "note", "title": "When ML is not the answer", "text": "If the rule is known and stable (\"flag orders over 10,000 USD\"), a **simple rule or SQL query** is cheaper, faster and fully explainable. ML is worth it when patterns are too complex to write down, change over time, or need to scale beyond human review." },
            { "type": "scenario", "situation": "Kumo Logistics has two years of hourly readings from 4,000 delivery-van engines and no labels saying which readings were faults. The team wants alerts for readings that look unusual.", "question": "Which approach fits best?", "answer": "This is **unsupervised anomaly detection**. Train the SageMaker **Random Cut Forest** algorithm on the readings and alert on high anomaly scores. A classifier such as XGBoost would need labelled fault examples, which the team does not have." }
          ],
          "keyTerms": [
            { "term": "Supervised learning", "def": "Learning from examples that include the correct label or target value." },
            { "term": "Unsupervised learning", "def": "Finding structure (groups, anomalies, components) in data with no labels." },
            { "term": "Random Cut Forest", "def": "A SageMaker built-in algorithm that gives each data point an anomaly score." },
            { "term": "DeepAR", "def": "A SageMaker built-in recurrent neural network for forecasting many related time series with one model." },
            { "term": "Factorization Machines", "def": "A built-in algorithm for sparse, high-dimensional data such as user-item click predictions." },
            { "term": "Interpretability", "def": "How easily a person can understand why a model made a given prediction." }
          ],
          "examTips": [
            "No labels + \"unusual\" → Random Cut Forest. No labels + \"segments\" → k-means.",
            "Many related time series → DeepAR. Sparse user-item matrix → Factorization Machines.",
            "\"Must explain decisions\" pushes you toward simpler models or Clarify SHAP explanations.",
            "If a fixed business rule solves it, ML is the wrong answer."
          ],
          "sources": [
            { "title": "SageMaker Developer Guide: Built-in algorithms and pretrained models", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/algos.html" },
            { "title": "SageMaker Developer Guide: XGBoost algorithm", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/xgboost.html" },
            { "title": "SageMaker Developer Guide: Random Cut Forest algorithm", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/randomcutforest.html" }
          ]
        },
        {
          "id": "2.1.2",
          "skill": "Decide whether to use an AWS AI service, a foundation model on Amazon Bedrock, SageMaker JumpStart, SageMaker Autopilot or a custom model, based on effort, control and cost.",
          "title": "AI services, foundation models and JumpStart",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "The fastest model is the one you do not train. AWS offers a ladder of options, from **fully managed AI services** (call an API) to **foundation models** you prompt or customise, to **AutoML**, to **fully custom training**. Each step up the ladder gives more control and costs more effort." },
            { "type": "table", "headers": ["Need", "Managed AI service", "What it does"], "rows": [
              ["Find objects, faces, unsafe content in images or video", "**Amazon Rekognition**", "Pre-trained vision; Custom Labels for your own classes"],
              ["Sentiment, entities, PII, custom text classes", "**Amazon Comprehend**", "Pre-trained NLP; custom classifiers and entity recognisers"],
              ["Speech to text", "**Amazon Transcribe**", "Batch and streaming transcription, custom vocabularies"],
              ["Translate between languages", "**Amazon Translate**", "Neural translation, custom terminology"],
              ["Pull text, tables and form fields from documents", "**Amazon Textract**", "OCR plus structure (forms, tables, queries)"],
              ["Personalised recommendations", "**Amazon Personalize**", "Recommenders trained on your interaction data"],
              ["Generate or summarise text, chat, embeddings", "**Amazon Bedrock**", "Serverless access to foundation models from several providers"]
            ] },
            { "type": "h", "text": "The SageMaker options" },
            { "type": "ul", "items": [
              "**SageMaker JumpStart**: a hub of pre-trained open and proprietary models and solution templates you can deploy or fine-tune in your own account with a few clicks or SDK calls.",
              "**SageMaker Autopilot** (now surfaced through **SageMaker Canvas**): AutoML for tabular, text, image and time-series data. It explores algorithms and hyperparameters, ranks candidates on a leaderboard and can generate notebooks you can inspect.",
              "**SageMaker Canvas**: a no-code workspace for business analysts to prepare data, build models and get predictions.",
              "**Custom training**: your own code in script mode or your own container when nothing above fits."
            ] },
            { "type": "callout", "kind": "tip", "title": "Build vs buy", "text": "Choose a **managed AI service** when the task is common (OCR, sentiment, translation) and good enough accuracy beats full control. Choose **Bedrock** for generative tasks without managing infrastructure. Choose **JumpStart or custom training** when you need the model weights in your account, a special architecture or fine-grained control over hosting." },
            { "type": "scenario", "situation": "Hanami Insurance receives 20,000 scanned claim forms a day and wants the policy number, claim amount and the table of damaged items stored in a database. The team has no ML engineers.", "question": "What is the lowest-effort solution?", "answer": "Use **Amazon Textract** (forms, tables and queries features) triggered by uploads to S3, and write the results to the database. Training a custom OCR model in SageMaker would need labelled data, ML skills and ongoing maintenance for no clear gain." }
          ],
          "keyTerms": [
            { "term": "Foundation model (FM)", "def": "A large model pre-trained on broad data that can be adapted to many tasks through prompting or fine-tuning." },
            { "term": "Amazon Bedrock", "def": "A fully managed service that gives API access to foundation models, with options to customise them." },
            { "term": "SageMaker JumpStart", "def": "A SageMaker hub of pre-trained models and solutions you can deploy or fine-tune in your account." },
            { "term": "SageMaker Autopilot", "def": "SageMaker's AutoML capability, now used through SageMaker Canvas, that builds and ranks candidate models automatically." },
            { "term": "AI service", "def": "A pre-trained AWS API (Rekognition, Comprehend, Textract and others) that needs no model training." }
          ],
          "examTips": [
            "\"No ML expertise\" or \"LEAST development effort\" → a managed AI service or Canvas/Autopilot.",
            "Generative text or chat with no infrastructure to manage → Amazon Bedrock.",
            "Need an open-source model deployed and fine-tuned in your own VPC → SageMaker JumpStart."
          ],
          "sources": [
            { "title": "Amazon Bedrock User Guide: What is Amazon Bedrock?", "url": "https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html" },
            { "title": "SageMaker Developer Guide: SageMaker JumpStart pretrained models", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/studio-jumpstart.html" },
            { "title": "SageMaker Developer Guide: SageMaker Autopilot", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/autopilot-automate-model-development.html" }
          ]
        }
      ]
    },
    {
      "id": "2.2",
      "title": "Train and refine models",
      "lessons": [
        {
          "id": "2.2.1",
          "skill": "Configure SageMaker training jobs and cut training time and cost with distributed training, managed Spot training and warm pools.",
          "title": "Training jobs and reducing training time",
          "minutes": 17,
          "content": [
            { "type": "p", "text": "A SageMaker **training job** copies your data from S3 (or EFS / FSx for Lustre), starts the instances you asked for, runs your container, writes the **model artifact** (`model.tar.gz`) back to S3 and shuts the instances down. You pay only while the job runs." },
            { "type": "h", "text": "Three ways to bring code" },
            { "type": "table", "headers": ["Option", "You provide", "Use when"], "rows": [
              ["Built-in algorithm", "Data and hyperparameters", "A built-in algorithm fits the problem"],
              ["**Script mode** with a prebuilt framework container", "A training script (PyTorch, TensorFlow, scikit-learn, XGBoost, Hugging Face)", "Most custom work; AWS maintains the container"],
              ["**Bring your own container (BYOC)**", "A Docker image in Amazon ECR", "Unusual dependencies, languages or runtimes"]
            ] },
            { "type": "h", "text": "Core training hyperparameters" },
            { "type": "ul", "items": [
              "**Epochs**: full passes over the training data. Too many can overfit; use **early stopping** when validation loss stops improving.",
              "**Batch size**: examples per gradient update. Larger batches use the GPU better but may need a higher learning rate and can generalise slightly worse.",
              "**Learning rate**: step size. Too high and loss bounces or diverges; too low and training crawls or stalls."
            ] },
            { "type": "h", "text": "Making training faster and cheaper" },
            { "type": "ol", "items": [
              "**Data parallelism**: each GPU holds a full copy of the model and processes a different slice of each batch; gradients are averaged. Use when the model fits on one GPU but the data is large. The SageMaker distributed data parallelism library (SMDDP) speeds up the gradient exchange.",
              "**Model parallelism**: the model itself is split across GPUs (layers, tensors or sharded parameters). Use when the model is too big for one GPU's memory.",
              "**Managed Spot training**: set `use_spot_instances=True`, a `max_wait` at least as long as `max_run`, and a **checkpoint S3 URI**. Savings can reach up to 90%; checkpoints let an interrupted job resume instead of restarting.",
              "**Warm pools**: set `keep_alive_period_in_seconds` so the next job with a matching configuration reuses provisioned instances and skips start-up time, which helps rapid experiments.",
              "**Faster data input**: FastFile or Pipe mode streams data from S3 instead of copying it all first; FSx for Lustre suits very large, repeated reads."
            ] },
            { "type": "callout", "kind": "warning", "title": "Spot without checkpoints", "text": "If a Spot job has no checkpointing and is interrupted, it starts over from the beginning. For long jobs, write checkpoints to `/opt/ml/checkpoints`, which SageMaker syncs to the checkpoint S3 URI." },
            { "type": "scenario", "situation": "Tsuru Labs trains a vision model for 30 hours on one GPU instance each week. Finance wants the bill cut sharply, and a delay of a few hours is acceptable.", "question": "What should the ML engineer change?", "answer": "Enable **managed Spot training** with **checkpointing** to S3 and a `max_wait` longer than `max_run`. Interruptions only cost the time since the last checkpoint, and the job runs on spare capacity at a large discount. Moving to a bigger on-demand instance might be faster but would not cut cost the way Spot does." }
          ],
          "keyTerms": [
            { "term": "Script mode", "def": "Running your own training script inside an AWS-maintained framework container." },
            { "term": "Data parallelism", "def": "Splitting each batch across devices that each hold a full model copy, then averaging gradients." },
            { "term": "Model parallelism", "def": "Splitting one model across several devices because it does not fit in one device's memory." },
            { "term": "Managed Spot training", "def": "SageMaker training on spare EC2 capacity at a discount, with automatic handling of interruptions." },
            { "term": "Checkpoint", "def": "A saved snapshot of model state during training that lets a job resume after interruption." },
            { "term": "Warm pool", "def": "Training instances that SageMaker keeps running for a set time after a job so the next matching job starts faster." }
          ],
          "examTips": [
            "\"Reduce training cost\" + \"can tolerate interruptions\" → managed Spot training with checkpoints.",
            "Model does not fit in GPU memory → model parallelism; data is huge but model fits → data parallelism.",
            "\"Many short experiments, start-up time is the bottleneck\" → SageMaker warm pools."
          ],
          "sources": [
            { "title": "SageMaker Developer Guide: Managed Spot training", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/model-managed-spot-training.html" },
            { "title": "SageMaker Developer Guide: Distributed training in SageMaker", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/distributed-training.html" },
            { "title": "SageMaker Developer Guide: SageMaker managed warm pools", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/train-warm-pools.html" }
          ]
        },
        {
          "id": "2.2.2",
          "skill": "Tune hyperparameters with SageMaker Automatic Model Tuning and prevent overfitting with regularization and ensembles.",
          "title": "Hyperparameter tuning and regularization",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "**Hyperparameters** are settings you choose before training (learning rate, tree depth, dropout rate). **SageMaker Automatic Model Tuning (AMT)** runs many training jobs with different values and keeps the one that best optimises an **objective metric** such as `validation:auc`." },
            { "type": "table", "headers": ["Strategy", "How it searches", "Best for"], "rows": [
              ["**Bayesian**", "Learns from earlier results to choose promising values next", "Default; good results with fewer jobs"],
              ["**Random**", "Picks values at random; jobs can all run in parallel", "High parallelism, quick wide exploration"],
              ["**Hyperband**", "Starts many jobs and stops weak ones early, giving resources to the best", "Iterative training (deep learning) where early epochs predict final quality"],
              ["**Grid**", "Tries every combination of categorical values", "Small, fully categorical search spaces"]
            ] },
            { "type": "ul", "items": [
              "**Warm start** reuses one or more earlier tuning jobs as parents, so a new search does not start from zero (types: identical data and algorithm, or transfer learning).",
              "**Early stopping** in AMT stops training jobs that are unlikely to beat the current best, saving compute.",
              "Use a **logarithmic scale** for ranges that span orders of magnitude, such as learning rate 0.0001–0.1."
            ] },
            { "type": "h", "text": "Overfitting and underfitting" },
            { "type": "table", "headers": ["Symptom", "Diagnosis", "Fixes"], "rows": [
              ["Training error low, validation error high", "**Overfitting** (high variance)", "More data, augmentation, **L1/L2 regularization**, **dropout**, early stopping, simpler model, fewer features"],
              ["Training and validation error both high", "**Underfitting** (high bias)", "More capacity, more or better features, less regularization, train longer"]
            ] },
            { "type": "ul", "items": [
              "**L1 (lasso)** pushes some weights to exactly zero, so it also selects features.",
              "**L2 (ridge) / weight decay** shrinks all weights smoothly toward zero.",
              "**Dropout** randomly switches off neurons during training so the network cannot rely on any single path.",
              "**Ensembles**: **bagging** (for example random forest) trains models on bootstrap samples and averages them to cut variance; **boosting** (XGBoost) trains models in sequence to fix earlier errors and cut bias; **stacking** feeds several models' predictions into a meta-model."
            ] },
            { "type": "scenario", "situation": "A tuning job for a PyTorch model at Mirai Retail runs 100 trials of 50 epochs each. Most trials are clearly poor after 5 epochs, yet they all run to the end.", "question": "How can the team cut tuning cost without losing quality?", "answer": "Switch the strategy to **Hyperband**, or enable **early stopping** on the tuning job, so weak trials stop after a few epochs and resources go to the promising ones. Increasing parallel jobs would finish sooner but would not reduce total compute." }
          ],
          "keyTerms": [
            { "term": "Hyperparameter", "def": "A setting fixed before training that controls how the model learns, such as learning rate or tree depth." },
            { "term": "Automatic Model Tuning", "def": "The SageMaker feature that searches hyperparameter values by running many training jobs against an objective metric." },
            { "term": "Hyperband", "def": "A tuning strategy that stops under-performing jobs early and gives more resources to promising ones." },
            { "term": "Regularization", "def": "Techniques such as L1, L2 and dropout that penalise complexity to reduce overfitting." },
            { "term": "Bagging vs boosting", "def": "Bagging averages independently trained models to reduce variance; boosting trains models in sequence to reduce bias." }
          ],
          "examTips": [
            "Training accuracy far above validation accuracy → overfitting → regularize, add data or stop earlier.",
            "\"Fewest training jobs\" → Bayesian; \"maximum parallelism\" → random; \"stop bad trials early\" → Hyperband.",
            "Re-tuning after small data changes → warm start from the previous tuning job."
          ],
          "sources": [
            { "title": "SageMaker Developer Guide: Automatic model tuning", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/automatic-model-tuning.html" },
            { "title": "SageMaker Developer Guide: How hyperparameter tuning works", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/automatic-model-tuning-how-it-works.html" }
          ]
        },
        {
          "id": "2.2.3",
          "skill": "Fine-tune pre-trained models, reduce model size, keep training reproducible and version models in the SageMaker Model Registry.",
          "title": "Fine-tuning, model size and versioning",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "**Fine-tuning** continues training a pre-trained model on your own, usually smaller, labelled dataset. It needs far less data and compute than training from scratch. On AWS you can fine-tune open models through **SageMaker JumpStart** or your own training script, and supported foundation models through **Amazon Bedrock model customization**." },
            { "type": "table", "headers": ["Bedrock customization", "Data it needs", "Goal"], "rows": [
              ["**Fine-tuning**", "Labelled prompt-response pairs", "Better results on a specific task or style"],
              ["**Continued pre-training**", "Large amounts of unlabelled domain text", "Teach the model a domain's vocabulary and knowledge"],
              ["**Distillation**", "Prompts; a larger teacher model generates responses", "A smaller, faster, cheaper student model for a task"]
            ] },
            { "type": "callout", "kind": "warning", "title": "Catastrophic forgetting", "text": "Fine-tuning hard on a narrow dataset can make a model **forget** general skills it had. Reduce the risk with a low learning rate, few epochs, mixing in some general data, freezing lower layers, or parameter-efficient methods such as **LoRA** that train only small adapter weights." },
            { "type": "h", "text": "Making models smaller and faster" },
            { "type": "ul", "items": [
              "**Quantization**: store weights in fewer bits (FP32 → FP16/INT8). Smaller and faster, usually with a small accuracy loss.",
              "**Pruning**: remove weights or neurons that contribute little.",
              "**Knowledge distillation**: train a small student model to imitate a large teacher model."
            ] },
            { "type": "h", "text": "Reproducibility and the Model Registry" },
            { "type": "p", "text": "To reproduce a model you need the **same code version, data version, container image, hyperparameters and random seed**. SageMaker records much of this in training job metadata and **lineage tracking**; **SageMaker Experiments** (MLflow on SageMaker) records runs and metrics." },
            { "type": "ol", "items": [
              "A **model package group** holds every version of one model (for example `churn-model`).",
              "Each registration creates a new **model package version** with its artifact, container image, metrics and metadata.",
              "Each version has an **approval status**: `PendingManualApproval`, `Approved` or `Rejected`.",
              "A change of approval status emits an **Amazon EventBridge** event that can trigger a CI/CD deployment."
            ] },
            { "type": "scenario", "situation": "Sora Bank fine-tunes a credit-risk model every month. Auditors ask which model version served production in March, what data trained it and who approved it.", "question": "How should the ML engineer organise models to answer this?", "answer": "Register every trained model as a new version in a **SageMaker Model Registry model package group**, attach evaluation metrics, and deploy only versions set to **Approved**. Lineage tracking links each version to its training job and data, and CloudTrail records who changed the approval status. Saving artifacts in S3 folders by date alone would not give approval history or lineage." }
          ],
          "keyTerms": [
            { "term": "Fine-tuning", "def": "Continuing to train a pre-trained model on task-specific data." },
            { "term": "Catastrophic forgetting", "def": "Loss of previously learned general abilities when a model is retrained on a narrow dataset." },
            { "term": "Quantization", "def": "Representing model weights with lower-precision numbers to shrink size and speed up inference." },
            { "term": "Model package group", "def": "A Model Registry collection that holds all versions of one model." },
            { "term": "Approval status", "def": "A Model Registry field (PendingManualApproval, Approved, Rejected) that gates deployment." }
          ],
          "examTips": [
            "\"Track versions, approve before deploy, audit history\" → SageMaker Model Registry.",
            "Unlabelled domain text for a Bedrock model → continued pre-training; labelled pairs → fine-tuning.",
            "Model too slow or too big for the target device → quantize, prune or distill."
          ],
          "sources": [
            { "title": "SageMaker Developer Guide: Model Registration Deployment with Model Registry", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/model-registry.html" },
            { "title": "Amazon Bedrock User Guide: Customize your model", "url": "https://docs.aws.amazon.com/bedrock/latest/userguide/custom-models.html" }
          ]
        }
      ]
    },
    {
      "id": "2.3",
      "title": "Analyze model performance",
      "lessons": [
        {
          "id": "2.3.1",
          "skill": "Choose and interpret evaluation metrics for classification and regression, compare against a baseline and weigh performance against time and cost.",
          "title": "Evaluation metrics and baselines",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "A metric only means something for a given **business cost of errors**. Missing a fraud case (false negative) and blocking a good customer (false positive) cost very different amounts, so the \"best\" model depends on which error hurts more." },
            { "type": "table", "headers": ["", "Predicted positive", "Predicted negative"], "rows": [
              ["**Actual positive**", "True positive (TP)", "False negative (FN)"],
              ["**Actual negative**", "False positive (FP)", "True negative (TN)"]
            ] },
            { "type": "table", "headers": ["Metric", "Formula", "Use when"], "rows": [
              ["**Accuracy**", "(TP + TN) / all", "Classes are balanced and errors cost about the same"],
              ["**Precision**", "TP / (TP + FP)", "False positives are expensive (spam filter deleting real mail)"],
              ["**Recall** (sensitivity)", "TP / (TP + FN)", "False negatives are expensive (missed fraud, missed disease)"],
              ["**F1 score**", "Harmonic mean of precision and recall", "Imbalanced classes and you need one balanced number"],
              ["**AUC-ROC**", "Area under true-positive rate vs false-positive rate curve", "Comparing models across all thresholds"],
              ["**RMSE**", "Square root of mean squared error", "Regression where large errors should weigh heavily"],
              ["**MAE**", "Mean absolute error", "Regression with outliers you do not want to dominate"],
              ["**R²**", "Share of variance the model explains", "How much better than predicting the mean"]
            ] },
            { "type": "callout", "kind": "warning", "title": "The accuracy trap", "text": "With 1% fraud, a model that always says \"not fraud\" is **99% accurate** and useless. For imbalanced data use **recall, precision, F1, or the precision-recall curve**, not accuracy." },
            { "type": "ul", "items": [
              "**Baselines** first: compare against a simple rule, the majority class, last week's value or the current production model. A complex model that barely beats a baseline may not be worth its cost.",
              "**Threshold tuning** moves the trade-off: lowering the threshold raises recall and lowers precision.",
              "**Trade-offs**: a 0.5% accuracy gain may not justify 10× training cost or double the inference latency."
            ] },
            { "type": "scenario", "situation": "A clinic's screening model flags patients for a follow-up test. Missing a sick patient is serious; an extra follow-up test is cheap.", "question": "Which metric should drive model selection and threshold choice?", "answer": "Maximise **recall**, so that as few sick patients as possible are missed, while keeping precision acceptable. Accuracy could look high even if the model misses many of the rare sick patients." }
          ],
          "keyTerms": [
            { "term": "Confusion matrix", "def": "A table of true and false positives and negatives for a classifier." },
            { "term": "Precision", "def": "Of the items predicted positive, the share that really are positive." },
            { "term": "Recall", "def": "Of the items that really are positive, the share the model found." },
            { "term": "AUC", "def": "Area under the ROC curve; 0.5 is random guessing and 1.0 is perfect ranking." },
            { "term": "RMSE", "def": "Root mean squared error; a regression metric that penalises large errors heavily." },
            { "term": "Baseline", "def": "A simple reference model or rule that a new model must beat to be worthwhile." }
          ],
          "examTips": [
            "\"Cost of missing a positive is high\" → recall. \"Cost of a false alarm is high\" → precision.",
            "Imbalanced classes → F1 or precision-recall, never plain accuracy.",
            "Regression with outliers you want to downweight → MAE; heavy penalty for big misses → RMSE."
          ],
          "sources": [
            { "title": "SageMaker Developer Guide: Autopilot metrics and validation", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/autopilot-metrics-validation.html" },
            { "title": "Machine Learning Lens: AWS Well-Architected Framework", "url": "https://docs.aws.amazon.com/wellarchitected/latest/machine-learning-lens/machine-learning-lens.html" }
          ]
        },
        {
          "id": "2.3.2",
          "skill": "Diagnose training problems with SageMaker Debugger, explain predictions and measure post-training bias with SageMaker Clarify, and compare models safely with shadow variants.",
          "title": "Debugging and explaining models",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "When a model trains badly or behaves strangely, you need evidence. **SageMaker Debugger** watches tensors and system metrics *during* training; **SageMaker Clarify** explains predictions and measures bias *after* training." },
            { "type": "table", "headers": ["Debugger built-in rule", "What it catches", "Typical fix"], "rows": [
              ["**VanishingGradient**", "Gradients shrink toward zero, so early layers stop learning", "ReLU-family activations, better initialisation, batch normalisation, residual connections"],
              ["**ExplodingTensor**", "Values grow to infinity or NaN", "Lower learning rate, gradient clipping"],
              ["**LossNotDecreasing**", "Loss is flat over many steps", "Check learning rate, data pipeline and labels"],
              ["**Overfit**", "Validation loss rises while training loss falls", "Regularization, early stopping, more data"],
              ["**LowGPUUtilization / CPUBottleneck / IOBottleneck**", "Hardware is idle or starved", "Faster data loading, bigger batches, a different instance type"]
            ] },
            { "type": "p", "text": "Debugger rules can trigger actions such as **stopping the training job** automatically, and they publish status to CloudWatch and EventBridge, so a wasted run does not burn hours of GPU time." },
            { "type": "h", "text": "Explaining with SageMaker Clarify" },
            { "type": "ul", "items": [
              "**SHAP values** (Kernel SHAP) show how much each feature pushed a single prediction up or down, and global importance across the dataset.",
              "**Partial dependence plots (PDPs)** show how the prediction changes as one feature varies.",
              "**Post-training bias metrics** compare predictions across groups, such as difference in positive proportions in predicted labels (DPPL), disparate impact (DI) and recall or accuracy difference.",
              "Clarify runs as a **processing job** and its reports appear in SageMaker Studio; Model Monitor can repeat the checks in production."
            ] },
            { "type": "callout", "kind": "tip", "title": "Compare models on real traffic", "text": "A **shadow test** sends a copy of live inference requests to a new model (the shadow variant) while only the production variant's responses go back to callers. You compare latency, errors and outputs with no risk to users before promoting the new model." },
            { "type": "scenario", "situation": "A deep network at Nami Media shows training loss that barely moves after the first epoch. GPU utilization is also only 20%.", "question": "How should the ML engineer find the cause quickly?", "answer": "Attach SageMaker **Debugger** built-in rules such as **LossNotDecreasing** and **VanishingGradient**, plus system monitoring for GPU and I/O bottlenecks. The rule results point to whether the problem is the model (gradients, learning rate) or the input pipeline starving the GPU. Clarify would not help here because it explains a trained model, not a training run." }
          ],
          "keyTerms": [
            { "term": "SageMaker Debugger", "def": "A SageMaker capability that captures training tensors and system metrics and checks them with rules." },
            { "term": "Vanishing gradient", "def": "Gradients becoming so small that early layers of a deep network stop updating." },
            { "term": "SHAP", "def": "SHapley Additive exPlanations; per-feature contributions to a prediction based on game theory." },
            { "term": "Post-training bias", "def": "Differences in a trained model's predictions or errors across groups such as age or gender." },
            { "term": "Shadow variant", "def": "A model that receives a copy of production requests for comparison, without its responses reaching users." }
          ],
          "examTips": [
            "Problems *during* training (gradients, loss, GPU idle) → Debugger. Explanations or bias of a trained model → Clarify.",
            "\"Which features drove this prediction?\" → Clarify SHAP values.",
            "\"Validate a new model on live traffic with no user impact\" → shadow test."
          ],
          "sources": [
            { "title": "SageMaker Developer Guide: Amazon SageMaker Debugger", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/train-debugger.html" },
            { "title": "SageMaker Developer Guide: Model explainability with Clarify", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/clarify-model-explainability.html" },
            { "title": "SageMaker Developer Guide: Shadow tests", "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/shadow-tests.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d2-q1", "skill": "2.1.1", "type": "single", "difficulty": "easy",
      "question": "A retailer wants to predict next month's sales for each of 12,000 products. Many products have short histories, but similar products follow similar seasonal patterns. Which SageMaker built-in algorithm fits best?",
      "options": ["k-means", "DeepAR", "Random Cut Forest", "Linear Learner trained separately for each product"],
      "answer": [1],
      "explanation": "DeepAR trains one model across many related time series, so products with short histories borrow patterns from similar products. Separate Linear Learner models per product would ignore the shared seasonality and struggle with short histories, while k-means and Random Cut Forest are not forecasting algorithms."
    },
    {
      "id": "d2-q2", "skill": "2.1.2", "type": "single", "difficulty": "easy",
      "question": "A support team wants to detect the sentiment and the product names mentioned in 50,000 customer emails a day. The company has no ML engineers and wants a solution running within a week. What should they use?",
      "options": ["Train a BlazingText model in SageMaker on labelled emails", "Fine-tune an open-source language model from SageMaker JumpStart", "Use SageMaker Autopilot on a hand-labelled sample", "Call Amazon Comprehend for sentiment and entity detection"],
      "answer": [3],
      "explanation": "Amazon Comprehend is a pre-trained NLP service with sentiment and entity detection available through an API, so no training or ML skills are needed. Fine-tuning a JumpStart model could work but needs labelled data, ML skills and hosting, which is far more effort than the scenario allows."
    },
    {
      "id": "d2-q3", "skill": "2.1.1", "type": "multi", "difficulty": "medium",
      "question": "A lender must approve or decline loan applications from 40 tabular features, and regulators require that each decision can be explained to the applicant. Which TWO approaches meet the requirements? (Choose two.)",
      "options": ["Train an XGBoost classifier and generate per-prediction SHAP explanations with SageMaker Clarify", "Train a k-means model and approve applicants in the largest cluster", "Train a deep convolutional neural network and report only its overall accuracy", "Train a logistic regression model with SageMaker Linear Learner and use its coefficients to explain decisions", "Use Random Cut Forest and decline applicants with high anomaly scores"],
      "answer": [0, 3],
      "explanation": "Linear Learner in binary classification mode is a logistic model whose coefficients are directly interpretable, and XGBoost paired with Clarify SHAP values gives a per-decision explanation of feature contributions. A CNN with only an overall accuracy figure explains no individual decision, and k-means or Random Cut Forest are unsupervised and do not learn from past approve/decline outcomes."
    },
    {
      "id": "d2-q4", "skill": "2.2.1", "type": "single", "difficulty": "medium",
      "question": "A PyTorch training job runs for 20 hours on GPU instances every week. The company wants to cut training cost by as much as possible and can accept the job finishing a few hours later. Which change should the ML engineer make?",
      "options": ["Enable managed Spot training with checkpoints saved to Amazon S3 and set max_wait greater than max_run", "Switch to a larger on-demand GPU instance so the job finishes sooner", "Turn on SageMaker warm pools with a keep-alive period of one hour", "Change the input mode from File to Pipe"],
      "answer": [0],
      "explanation": "Managed Spot training uses spare capacity at a large discount, and checkpoints let an interrupted job resume rather than restart; max_wait must be at least max_run to allow for waiting on capacity. Warm pools reduce start-up time between consecutive jobs, which barely matters for one 20-hour weekly job and adds cost for the idle keep-alive period."
    },
    {
      "id": "d2-q5", "skill": "2.2.1", "type": "single", "difficulty": "hard",
      "question": "An ML engineer is training a language model whose parameters and optimizer state need more memory than a single GPU provides. Training data is modest in size. Which approach allows the job to run on SageMaker?",
      "options": ["Use data parallelism with the SageMaker distributed data parallelism library across 8 GPUs", "Increase the batch size so the GPU is used more efficiently", "Use model parallelism to shard the model's parameters and states across several GPUs", "Switch the input mode to FastFile so data streams from Amazon S3"],
      "answer": [2],
      "explanation": "Model parallelism splits the model itself (layers, tensors or sharded parameters and optimizer states) across GPUs, which is the fix when the model does not fit in one device's memory. Data parallelism keeps a full copy of the model on every GPU, so it fails for the same memory reason; a larger batch would use even more memory."
    },
    {
      "id": "d2-q6", "skill": "2.2.2", "type": "multi", "difficulty": "medium",
      "question": "A neural network reaches 98% accuracy on the training set but only 81% on the validation set. Which TWO actions are most likely to close the gap? (Choose two.)",
      "options": ["Add more hidden layers and neurons", "Add dropout layers and L2 regularization", "Remove the validation set and train on all the data", "Train for more epochs with a higher learning rate", "Use early stopping based on validation loss"],
      "answer": [1, 4],
      "explanation": "The large gap between training and validation accuracy is classic overfitting. Dropout and L2 regularization limit how closely the network can memorise the training set, and early stopping halts training before validation loss starts rising. Adding layers or training longer increases capacity and usually makes overfitting worse."
    },
    {
      "id": "d2-q7", "skill": "2.2.2", "type": "single", "difficulty": "medium",
      "question": "A team tunes a deep learning model with SageMaker Automatic Model Tuning. Each trial trains for 40 epochs, and poor configurations are obvious within the first few epochs. The team wants the lowest total compute for the search. Which tuning strategy should they choose?",
      "options": ["Grid search over all hyperparameters", "Random search with maximum parallel jobs", "Bayesian optimization with early stopping turned off", "Hyperband"],
      "answer": [3],
      "explanation": "Hyperband starts many configurations and stops weak ones early, moving resources to the promising trials, which suits iterative training where early epochs predict final quality. Random search with high parallelism finishes sooner in wall-clock time but still runs every trial to completion, so total compute stays high."
    },
    {
      "id": "d2-q8", "skill": "2.2.3", "type": "single", "difficulty": "medium",
      "question": "A company retrains a fraud model monthly. The risk team must review metrics and approve each new version before it reaches production, and an approval should automatically start the deployment pipeline. What should the ML engineer use?",
      "options": ["Store each model.tar.gz in a dated Amazon S3 prefix and email the risk team", "Register each version in a SageMaker Model Registry model package group and trigger deployment from the EventBridge event when its status changes to Approved", "Tag each training job with a version number and deploy the newest job automatically", "Keep model versions in a Git repository and deploy on every commit"],
      "answer": [1],
      "explanation": "The Model Registry stores versions with metrics in a model package group, tracks approval status (PendingManualApproval, Approved, Rejected) and emits an EventBridge event on status change that can start a pipeline. Dated S3 prefixes or tags hold artifacts but give no approval gate or event to drive deployment."
    },
    {
      "id": "d2-q9", "skill": "2.2.3", "type": "multi", "difficulty": "hard",
      "question": "An image classifier must run on a small edge device with limited memory and no GPU. The current model is accurate but too large and too slow. Which TWO techniques reduce model size and latency while keeping most of the accuracy? (Choose two.)",
      "options": ["Quantize weights from 32-bit floating point to 8-bit integers", "Increase the number of training epochs", "Distill the model into a smaller student network trained to imitate it", "Add L1 regularization to the training loss without changing the architecture", "Switch from a convolutional network to a larger transformer model"],
      "answer": [0, 2],
      "explanation": "Quantization stores weights in fewer bits, shrinking the model and speeding up inference on CPUs, and distillation trains a smaller network to reproduce the large model's outputs. More epochs or L1 regularization alone leave the architecture the same size, and a larger transformer would make the problem worse."
    },
    {
      "id": "d2-q10", "skill": "2.3.1", "type": "single", "difficulty": "easy",
      "question": "Only 0.5% of transactions in a dataset are fraudulent. A model labels every transaction as legitimate. Which statement about this model is correct?",
      "options": ["Its precision is high because it never raises a false alarm", "Its AUC is 1.0 because it is consistent", "Its accuracy is 99.5% but its recall for fraud is 0%", "Its F1 score is 99.5% because the classes are imbalanced"],
      "answer": [2],
      "explanation": "Predicting the majority class every time gives 99.5% accuracy but finds none of the fraud cases, so recall for the fraud class is zero. Precision is undefined (no positive predictions), not high, which is why imbalanced problems should be judged with recall, precision or F1 rather than accuracy."
    },
    {
      "id": "d2-q11", "skill": "2.3.1", "type": "single", "difficulty": "hard",
      "question": "Two regression models predict delivery times. Model A has lower MAE, but Model B has lower RMSE. The business says a few very late predictions are much more damaging than many small errors. Which model should be chosen and why?",
      "options": ["Model B, because RMSE squares errors and penalises large misses more heavily", "Model A, because MAE is always the more reliable metric", "Model A, because a lower MAE means fewer large errors", "Model B, because RMSE measures the share of variance explained"],
      "answer": [0],
      "explanation": "RMSE squares each error before averaging, so a model with lower RMSE makes fewer or smaller large misses, which matches the business priority. Lower MAE only says the average absolute error is smaller and can hide a handful of very large errors; the share of variance explained is R², not RMSE."
    },
    {
      "id": "d2-q12", "skill": "2.3.2", "type": "multi", "difficulty": "medium",
      "question": "A credit model is in production. Compliance asks which features drove each decline, and whether approval rates differ between age groups. Which TWO SageMaker Clarify capabilities answer these questions? (Choose two.)",
      "options": ["Debugger VanishingGradient rule results", "SHAP-based feature attributions for individual predictions", "Inference Recommender load tests", "Post-training bias metrics such as difference in positive proportions in predicted labels (DPPL)", "Automatic Model Tuning objective metric reports"],
      "answer": [1, 3],
      "explanation": "Clarify's SHAP attributions show how each feature pushed a specific prediction, and its post-training bias metrics such as DPPL compare predicted approval rates across groups like age bands. The Debugger rule inspects gradients during training and says nothing about why a deployed model declined someone or whether it treats groups differently."
    },
    {
      "id": "d2-q13", "skill": "2.3.2", "type": "single", "difficulty": "hard",
      "question": "A team has a retrained recommendation model and wants to compare its latency, error rate and outputs against the current model using real production requests, without any customer ever receiving the new model's responses. What should they do?",
      "options": ["Create a production variant for the new model and send it 10% of traffic", "Run a batch transform job on last month's requests", "Replace the endpoint and roll back if CloudWatch alarms fire", "Run a SageMaker shadow test with the new model as the shadow variant"],
      "answer": [3],
      "explanation": "A shadow test sends a copy of live requests to the shadow variant while only the production variant's responses reach customers, so real traffic is compared with no user impact. A 10% production variant is an A/B test, which means some customers do receive the new model's responses."
    }
  ]
};
