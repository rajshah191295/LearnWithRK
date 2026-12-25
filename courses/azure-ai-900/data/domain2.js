/* Domain 2 of AI-900: fundamental principles of machine learning on Azure. Our own writing throughout. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
  id: "d2",
  number: 2,
  title: "Describe fundamental principles of machine learning on Azure",
  weight: 19,
  summary: "This domain covers the core ideas of machine learning: regression, classification and clustering, deep learning and the Transformer architecture, features and labels, and how training and validation data are used. It then turns to Azure Machine Learning: automated machine learning, the data and compute it uses, and how models are registered and deployed. You will not write code, but you must pick the right technique, metric or Azure capability for a scenario.",
  objectives: [
    "Choose between regression, classification and clustering for a business problem.",
    "Describe deep learning and the main ideas of the Transformer architecture.",
    "Identify features and labels, and explain training, validation and test data.",
    "Read common evaluation metrics for regression and classification models.",
    "Describe automated machine learning, compute, data assets, the model registry and endpoints in Azure Machine Learning."
  ],
  tasks: [
    {
      id: "2.1",
      title: "Identify common machine learning techniques",
      lessons: [
        {
          id: "2.1.1",
          skill: "Identify regression, classification and clustering machine learning scenarios.",
          title: "Regression, classification and clustering",
          minutes: 12,
          content: [
            { type: "p", text: "**Machine learning** finds patterns in data and uses them to make predictions about new data. Three techniques cover most AI-900 questions. Two are **supervised** (the training data includes the known answer, called the label) and one is **unsupervised** (there is no label; the model finds structure on its own)." },
            { type: "table", headers: ["Technique", "Learning type", "Predicts", "Example"], rows: [
              ["Regression", "Supervised", "A number on a continuous scale", "The selling price of a house; tomorrow's ice-cream sales"],
              ["Binary classification", "Supervised", "One of two classes", "Will this customer cancel: yes or no?"],
              ["Multiclass classification", "Supervised", "One of several classes", "Is this support ticket about billing, delivery or returns?"],
              ["Clustering", "Unsupervised", "Groups of similar items, with no labels given", "Grouping shoppers into segments by buying habits"]
            ] },
            { type: "h", text: "Quick decision path" },
            { type: "ol", items: [
              "Is there a known answer in the historical data? If **no**, it is clustering.",
              "If yes, is the answer a **number** you could average? Then it is regression.",
              "If the answer is a **category**, it is classification: binary for two classes, multiclass for more."
            ] },
            { type: "callout", kind: "warning", title: "Trap", text: "A model that outputs a probability (for example ‘0.83 chance of fraud’) is still **classification**, because that probability is used to choose a class. Do not confuse it with regression just because a number appears." },
            { type: "scenario", situation: "A gym chain has membership data but no idea how its members naturally group. Marketing wants to discover segments it can target with different offers.", question: "Which technique should the data team use?", answer: "Clustering, because there are no existing labels for the segments; the model groups members by similarity. Classification would need examples already tagged with the segment names." }
          ],
          keyTerms: [
            { term: "Supervised learning", def: "Training with data that includes the known answer (label) for each example." },
            { term: "Unsupervised learning", def: "Training with data that has no labels, to find structure such as clusters." },
            { term: "Regression", def: "Supervised learning that predicts a numeric value." },
            { term: "Classification", def: "Supervised learning that predicts which category an item belongs to." },
            { term: "Clustering", def: "Unsupervised learning that groups similar items together." }
          ],
          examTips: [
            "How much, how many or what price means regression.",
            "Which category, yes/no or true/false means classification.",
            "Discover groups or segments with no predefined labels means clustering."
          ],
          sources: [
            { title: "What is Azure Machine Learning?", url: "https://learn.microsoft.com/en-us/azure/machine-learning/overview-what-is-azure-machine-learning" }
          ]
        },
        {
          id: "2.1.2",
          skill: "Identify features of deep learning techniques and of the Transformer architecture.",
          title: "Deep learning and the Transformer architecture",
          minutes: 13,
          content: [
            { type: "p", text: "**Deep learning** is machine learning that uses **artificial neural networks** with many layers. Each layer turns its input into a slightly more useful representation, and training adjusts the network's **weights** so the final output gets closer to the right answer. Deep learning powers modern vision, speech and language models." },
            { type: "ul", items: [
              "Works well on **unstructured data** such as images, audio and text, where hand-picking features is hard.",
              "Needs **a lot of data and compute** (often GPUs) to train.",
              "Image models have often used **convolutional neural networks (CNNs)**, which learn visual patterns such as edges and shapes."
            ] },
            { type: "h", text: "The Transformer architecture" },
            { type: "table", headers: ["Idea", "What it means"], rows: [
              ["Tokens", "Text is split into small pieces (words or parts of words) that the model processes."],
              ["Embeddings", "Each token is turned into a list of numbers (a vector) so that tokens with similar meanings end up close together."],
              ["Attention", "For each token, the model weighs how much every other token in the input matters to its meaning, for example linking ‘it’ to the right noun."],
              ["Encoder and decoder", "Encoders build a representation of the input (useful for understanding tasks); decoders generate output one token at a time (used by GPT-style models)."]
            ] },
            { type: "callout", kind: "exam-tip", title: "Exam tip", text: "If a question asks which architecture underpins today's large language models, the answer is the **Transformer**, and its key mechanism is **attention**. Transformers process the tokens of a sequence in parallel rather than strictly one after another." },
            { type: "scenario", situation: "A student asks why a language model can tell that ‘bank’ means a river edge in one sentence and a financial institution in another.", question: "Which Transformer feature explains this?", answer: "Attention: the model looks at the surrounding tokens (‘river’, ‘fishing’ versus ‘loan’, ‘account’) and weights them when building the meaning of ‘bank’. Tokenisation alone only splits the text into pieces; it does not resolve meaning." }
          ],
          keyTerms: [
            { term: "Deep learning", def: "Machine learning that uses neural networks with many layers." },
            { term: "Neural network", def: "A model made of connected layers of simple units whose weights are learned in training." },
            { term: "Transformer", def: "A neural network architecture based on attention; the basis of modern large language models." },
            { term: "Attention", def: "A mechanism that lets a model weigh how relevant each token is to every other token." },
            { term: "Embedding", def: "A vector of numbers that represents the meaning of a token, text or image." }
          ],
          examTips: [
            "Deep learning = many-layered neural networks, big data, big compute.",
            "Tokens, embeddings and attention are the three Transformer terms to know.",
            "GPT models are decoder-based Transformers that generate text token by token."
          ],
          sources: [
            { title: "Deep learning vs. machine learning in Azure Machine Learning", url: "https://learn.microsoft.com/en-us/azure/machine-learning/concept-deep-learning-vs-machine-learning" }
          ]
        }
      ]
    },
    {
      id: "2.2",
      title: "Describe core machine learning concepts",
      lessons: [
        {
          id: "2.2.1",
          skill: "Identify features and labels in a dataset, and describe how training and validation datasets are used.",
          title: "Features, labels and data splits",
          minutes: 11,
          content: [
            { type: "p", text: "In supervised learning each row of data is one example. The **features** are the inputs the model uses, and the **label** is the value it learns to predict. Getting these right is the first step of every machine learning project." },
            { type: "table", headers: ["Scenario", "Features (inputs)", "Label (what to predict)"], rows: [
              ["Predict a used car's price", "Age, mileage, make, engine size", "Price"],
              ["Predict whether a patient misses an appointment", "Booking lead time, previous no-shows, distance", "Missed: yes or no"],
              ["Predict the species of a flower", "Petal length, petal width, sepal length", "Species"]
            ] },
            { type: "h", text: "Why data is split" },
            { type: "ul", items: [
              "**Training data** is what the algorithm learns from.",
              "**Validation data** is held back to compare models and tune settings without touching the training rows.",
              "A separate **test** set may be kept for a final, unbiased check before release.",
              "If a model scores very well on training data but badly on validation data, it has **overfitted**: it memorised the training rows instead of learning general patterns."
            ] },
            { type: "callout", kind: "tip", title: "Remember", text: "Clustering has features but **no label**. If a question asks for the label in a clustering scenario, the answer is that there isn't one." },
            { type: "scenario", situation: "A data scientist reports 99% accuracy for a churn model, measured on the same rows it was trained on.", question: "What is wrong with this claim?", answer: "It was measured on training data, so it says nothing about how the model handles new customers. Accuracy should be measured on held-back validation or test data; a big gap would reveal overfitting." }
          ],
          keyTerms: [
            { term: "Feature", def: "An input value used by a model to make a prediction." },
            { term: "Label", def: "The known answer a supervised model learns to predict." },
            { term: "Training dataset", def: "The data used to fit the model." },
            { term: "Validation dataset", def: "Held-back data used to evaluate and compare models during development." },
            { term: "Overfitting", def: "When a model learns the training data too closely and performs poorly on new data." }
          ],
          examTips: [
            "The label is the thing you want to predict; everything used to predict it is a feature.",
            "Evaluating on held-back data is how you detect overfitting.",
            "An ID column such as a customer number is usually neither a useful feature nor the label."
          ],
          sources: [
            { title: "Set up training, validation and test data in automated ML", url: "https://learn.microsoft.com/en-us/azure/machine-learning/how-to-configure-cross-validation-data-splits" }
          ]
        },
        {
          id: "2.2.2",
          skill: "Describe how machine learning models are evaluated with common metrics.",
          title: "Evaluating models",
          minutes: 12,
          content: [
            { type: "p", text: "After training, you compare the model's predictions on validation data with the true labels. Different techniques use **different metrics**, and AI-900 expects you to recognise the common ones." },
            { type: "table", headers: ["Technique", "Metric", "Plain meaning"], rows: [
              ["Regression", "Mean absolute error (MAE)", "Average size of the errors; lower is better"],
              ["Regression", "Root mean squared error (RMSE)", "Like MAE but punishes large errors more; lower is better"],
              ["Regression", "Coefficient of determination (R²)", "How much of the variation the model explains; closer to 1 is better"],
              ["Classification", "Accuracy", "Share of all predictions that were correct"],
              ["Classification", "Precision", "Of the items predicted positive, how many really were"],
              ["Classification", "Recall", "Of the real positives, how many the model found"],
              ["Classification", "F1 score", "A balance of precision and recall"]
            ] },
            { type: "h", text: "The confusion matrix" },
            { type: "p", text: "A **confusion matrix** counts true positives, false positives, true negatives and false negatives. Precision and recall are calculated from it. Clustering has no labels, so it is judged by how compact and well separated the clusters are." },
            { type: "callout", kind: "warning", title: "Accuracy can mislead", text: "If only 1% of transactions are fraud, a model that always says ‘not fraud’ is 99% accurate and useless. For rare but important cases, look at **recall** (did we catch them?) and **precision** (were our alerts right?)." },
            { type: "scenario", situation: "A cancer screening model must miss as few real cases as possible, even if that means more patients are sent for extra checks.", question: "Which metric matters most?", answer: "Recall, because it measures how many real positive cases the model finds. Precision would matter more if false alarms were the main cost." }
          ],
          keyTerms: [
            { term: "Mean absolute error (MAE)", def: "The average absolute difference between predicted and actual values." },
            { term: "R² (coefficient of determination)", def: "How much of the variance in the label a regression model explains." },
            { term: "Precision", def: "The proportion of positive predictions that were correct." },
            { term: "Recall", def: "The proportion of actual positives that the model correctly identified." },
            { term: "Confusion matrix", def: "A table of correct and incorrect predictions for each class." }
          ],
          examTips: [
            "MAE, RMSE and R² belong to regression; accuracy, precision, recall and F1 belong to classification.",
            "‘Don't miss any’ means recall; ‘don't raise false alarms’ means precision.",
            "A confusion matrix only makes sense for classification."
          ],
          sources: [
            { title: "Evaluate automated ML experiment results", url: "https://learn.microsoft.com/en-us/azure/machine-learning/how-to-understand-automated-ml" }
          ]
        }
      ]
    },
    {
      id: "2.3",
      title: "Describe Azure Machine Learning capabilities",
      lessons: [
        {
          id: "2.3.1",
          skill: "Describe capabilities of automated machine learning.",
          title: "Automated machine learning and no-code options",
          minutes: 11,
          content: [
            { type: "p", text: "**Azure Machine Learning** is Azure's platform for building, training, deploying and managing machine learning models. Its **automated machine learning (automated ML or AutoML)** feature tries many algorithms and settings for you and ranks the resulting models by a metric you choose." },
            { type: "ul", items: [
              "You choose the **task type**: classification, regression or time-series forecasting (vision and NLP tasks are also supported).",
              "You point it at your **data** and name the **target column** (the label).",
              "You choose the **primary metric** used to rank models, such as accuracy or AUC for classification, or a normalised error measure for regression.",
              "It handles feature preparation and algorithm selection, then shows a leaderboard of trained models with explanations of which features mattered."
            ] },
            { type: "h", text: "Ways to build models in Azure Machine Learning" },
            { type: "table", headers: ["Option", "Best for"], rows: [
              ["Automated ML", "Getting a strong model fast with little ML expertise"],
              ["Designer", "Building a training pipeline visually by dragging and connecting components"],
              ["Notebooks and the Python SDK or CLI", "Data scientists who want full control in code"]
            ] },
            { type: "callout", kind: "exam-tip", title: "Exam tip", text: "If the scenario says ‘a business analyst with no data science background wants to find the best model’, the answer is **automated ML**. If it says ‘drag-and-drop pipeline’, the answer is the **designer**." },
            { type: "scenario", situation: "A small energy company wants to forecast daily demand for the next 30 days from three years of history but has no data scientists.", question: "Which Azure Machine Learning capability should it start with?", answer: "Automated ML with the time-series forecasting task type: it tries suitable algorithms and ranks them automatically. Writing custom code in notebooks needs skills the team does not have." }
          ],
          keyTerms: [
            { term: "Azure Machine Learning", def: "Azure's cloud platform for building, training, deploying and managing ML models." },
            { term: "Automated machine learning (AutoML)", def: "A feature that automatically tries algorithms and settings and ranks the resulting models." },
            { term: "Primary metric", def: "The metric automated ML uses to rank and choose the best model." },
            { term: "Designer", def: "A visual, drag-and-drop tool in Azure Machine Learning for building ML pipelines." }
          ],
          examTips: [
            "Automated ML supports classification, regression and forecasting, among others.",
            "The target column in automated ML is the label.",
            "Automated ML still needs you to provide data and choose the task type and metric."
          ],
          sources: [
            { title: "What is automated machine learning (AutoML)?", url: "https://learn.microsoft.com/en-us/azure/machine-learning/concept-automated-ml" }
          ]
        },
        {
          id: "2.3.2",
          skill: "Describe data and compute services for machine learning, and model management and deployment capabilities in Azure Machine Learning.",
          title: "Data, compute, model management and deployment",
          minutes: 13,
          content: [
            { type: "p", text: "Everything in Azure Machine Learning lives in a **workspace**, the top-level resource that holds your data connections, compute, experiments, models and endpoints. Knowing what each part does lets you answer ‘which capability’ questions." },
            { type: "table", headers: ["Capability", "What it does"], rows: [
              ["Datastores", "Secure connections to storage such as Azure Blob Storage or Azure Data Lake Storage"],
              ["Data assets", "Named, versioned references to data used for training"],
              ["Compute instance", "A personal cloud workstation for a data scientist, for notebooks and development"],
              ["Compute cluster", "A pool of virtual machines that scales out for training jobs and scales down when idle"],
              ["Model registry", "A store of trained models with versions, so you can track and reuse them"],
              ["Online (real-time) endpoints", "Serve predictions instantly, one request at a time, for apps"],
              ["Batch endpoints", "Score large amounts of data in the background on a schedule"]
            ] },
            { type: "h", text: "Managing models responsibly" },
            { type: "ul", items: [
              "Jobs record metrics and outputs so runs can be compared and repeated; Azure Machine Learning works with **MLflow** for tracking.",
              "The **Responsible AI dashboard** helps you look at errors, fairness and feature importance before deploying.",
              "Deployed models should be **monitored**, because data drifts over time and accuracy can fall."
            ] },
            { type: "callout", kind: "tip", title: "Real-time or batch?", text: "A website that must price a quote while the customer waits needs a **real-time endpoint**. Scoring every customer once a night for a marketing list fits a **batch endpoint**." },
            { type: "scenario", situation: "A data science team trains several versions of a demand model each month and needs to know which version is live and roll back if needed.", question: "Which Azure Machine Learning capability helps most?", answer: "The model registry, which stores versioned models with their details so the team can track and redeploy a specific version. A compute cluster runs training but does not keep track of model versions." }
          ],
          keyTerms: [
            { term: "Workspace", def: "The top-level Azure Machine Learning resource that holds all ML assets." },
            { term: "Compute cluster", def: "Scalable, managed virtual machines for running training jobs." },
            { term: "Model registry", def: "A versioned store for trained models." },
            { term: "Endpoint", def: "A URL where a deployed model receives data and returns predictions, in real time or in batches." }
          ],
          examTips: [
            "Compute instance = one person's development machine; compute cluster = scalable training.",
            "Instant predictions for an app = real-time (online) endpoint; large scheduled jobs = batch endpoint.",
            "Versioning and tracking models points to the model registry."
          ],
          sources: [
            { title: "What is an Azure Machine Learning workspace?", url: "https://learn.microsoft.com/en-us/azure/machine-learning/concept-workspace" },
            { title: "Endpoints for inference", url: "https://learn.microsoft.com/en-us/azure/machine-learning/concept-endpoints" }
          ]
        }
      ]
    }
  ],
  quiz: [
    { id: "d2-q1", skill: "2.1.1", type: "single", difficulty: "easy",
      question: "A ride-hailing company wants to predict how many minutes each trip will take. Which technique fits?",
      options: ["Classification", "Clustering", "Regression", "Object detection"],
      answer: [2],
      explanation: "Trip duration is a number on a continuous scale, so this is regression. Classification would only fit if the trips were sorted into categories such as ‘short’ or ‘long’." },
    { id: "d2-q2", skill: "2.1.1", type: "single", difficulty: "medium",
      question: "A bank has transaction history with each past transaction marked as ‘fraud’ or ‘genuine’. It wants to score new transactions. Which technique is this?",
      options: ["Binary classification", "Clustering", "Regression", "Multiclass classification"],
      answer: [0],
      explanation: "There are labelled examples and two possible classes, so this is binary classification. Clustering is tempting for fraud, but it is used when no labels exist." },
    { id: "d2-q3", skill: "2.1.1", type: "multi", difficulty: "medium",
      question: "Which two scenarios are supervised learning? (Choose two.)",
      options: ["Grouping news articles by similarity with no categories given", "Predicting a flat's rent from its size and location", "Discovering customer segments in purchase data", "Sorting emails into ‘sales’, ‘support’ or ‘spam’ using labelled examples", "Finding natural groupings of genes"],
      answer: [1, 3],
      explanation: "Predicting rent (regression) and sorting emails into known categories (classification) both learn from labelled data. The other three find groups without labels, which is clustering and therefore unsupervised." },
    { id: "d2-q4", skill: "2.1.2", type: "single", difficulty: "medium",
      question: "Which mechanism lets a Transformer model weigh the importance of other words in a sentence when interpreting each word?",
      options: ["Clustering", "Attention", "Regression", "Data labelling"],
      answer: [1],
      explanation: "Attention scores how relevant each token is to every other token, which is how Transformers capture context. Clustering groups similar items and plays no part in how a Transformer reads a sentence." },
    { id: "d2-q5", skill: "2.1.2", type: "multi", difficulty: "hard",
      question: "Which two statements about deep learning are true? (Choose two.)",
      options: ["It uses neural networks with many layers", "It works only with structured tables of numbers", "It usually needs large amounts of data and compute", "It cannot be used for images", "It never needs training data"],
      answer: [0, 2],
      explanation: "Deep learning stacks many neural network layers and usually needs lots of data and compute such as GPUs. It is especially strong on unstructured data like images, audio and text, so the ‘structured only’ and ‘not for images’ options are wrong." },
    { id: "d2-q6", skill: "2.1.2", type: "single", difficulty: "easy",
      question: "In a language model, what is an embedding?",
      options: ["A rule written by a developer", "A label for a training row", "A type of compute cluster", "A vector of numbers that represents the meaning of a token or text"],
      answer: [3],
      explanation: "Embeddings turn tokens or text into vectors so that similar meanings sit close together. A label is the known answer in supervised learning, which is a different idea." },
    { id: "d2-q7", skill: "2.2.1", type: "single", difficulty: "easy",
      question: "A dataset has columns for square metres, number of bedrooms, postcode and sale price. The goal is to predict sale price. What is sale price?",
      options: ["The label", "A feature", "The validation set", "A cluster"],
      answer: [0],
      explanation: "The value you want to predict is the label. Square metres, bedrooms and postcode are features, the inputs used to make the prediction." },
    { id: "d2-q8", skill: "2.2.1", type: "single", difficulty: "medium",
      question: "A model scores 98% on its training data but 71% on held-back validation data. What is the most likely cause?",
      options: ["Underused compute", "The model has overfitted the training data", "The label column is missing", "The validation data is too large"],
      answer: [1],
      explanation: "A big gap between training and validation scores is the classic sign of overfitting: the model memorised the training rows. A missing label would stop supervised training entirely rather than produce this gap." },
    { id: "d2-q9", skill: "2.2.2", type: "single", difficulty: "medium",
      question: "Which metric would you use to evaluate a regression model that predicts delivery costs?",
      options: ["Recall", "Precision", "Root mean squared error (RMSE)", "Confusion matrix"],
      answer: [2],
      explanation: "RMSE measures the size of numeric prediction errors, so it suits regression. Recall, precision and the confusion matrix all count correct and incorrect class predictions, which only apply to classification." },
    { id: "d2-q10", skill: "2.2.2", type: "single", difficulty: "hard",
      question: "A spam filter must avoid sending genuine emails to the junk folder, even if some spam gets through. Which metric should the team focus on?",
      options: ["Recall for the spam class", "Precision for the spam class", "R²", "Mean absolute error"],
      answer: [1],
      explanation: "High precision for the spam class means that when the filter says ‘spam’ it is usually right, so few genuine emails are misfiled. Recall would focus on catching every spam message, accepting more false alarms." },
    { id: "d2-q11", skill: "2.3.1", type: "single", difficulty: "easy",
      question: "A marketing analyst with no coding skills wants Azure to try many algorithms on a customer dataset and recommend the best classification model. What should they use?",
      options: ["A compute instance with notebooks", "Batch endpoints", "The model registry", "Automated machine learning in Azure Machine Learning"],
      answer: [3],
      explanation: "Automated ML tries many algorithms and settings and ranks the models by a chosen metric, with no code needed. Notebooks on a compute instance are for people who write code." },
    { id: "d2-q12", skill: "2.3.2", type: "multi", difficulty: "medium",
      question: "A team needs to run large training jobs that scale out, and then serve predictions instantly to a web app. Which two Azure Machine Learning capabilities should it use? (Choose two.)",
      options: ["A compute cluster", "A batch endpoint", "A real-time (online) endpoint", "The designer only", "A single compute instance"],
      answer: [0, 2],
      explanation: "Compute clusters scale out for training, and real-time endpoints return predictions immediately to an app. A batch endpoint suits large background scoring jobs rather than instant responses, and a compute instance is one person's development machine." },
    { id: "d2-q13", skill: "2.3.2", type: "single", difficulty: "medium",
      question: "An insurer scores its whole customer base once a week to decide who receives a renewal offer. How should the model be deployed?",
      options: ["To a batch endpoint", "To a real-time endpoint", "To the designer canvas", "To a compute instance"],
      answer: [0],
      explanation: "Large, scheduled scoring jobs suit a batch endpoint. A real-time endpoint is built for one request at a time with an instant answer, which this weekly job does not need." }
  ]
};
