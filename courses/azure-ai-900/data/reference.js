/* Course facts, study roadmap and reference pages for AI-900. examInfo facts change: sources and check date below. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  code: "AI-900",
  name: "Microsoft Azure AI Fundamentals",
  level: "Fundamentals (entry level; no prerequisites)",
  status: "Retired on 30 June 2026 and replaced by Exam AI-901 for the same certification; this course follows the last AI-900 skills outline (skills measured as of 2 May 2025) (checked 2026-12)",
  questions: "Typically about 40–60 questions; Microsoft does not publish a fixed number. Formats can include multiple choice, multiple response, drag-and-drop and case-style items.",
  duration: "45 minutes (check the official page)",
  durationNote: "Microsoft listed about 45 minutes of exam time for AI-900, with extra time in the appointment for instructions and a survey. Non-native speakers can request 30 extra minutes when the exam is not offered in their language.",
  scoring: "Scaled score from 1 to 1,000; 700 or greater is required to pass.",
  passingScore: 700,
  price: "Was priced by country or region (USD 99 in the United States before retirement); check the official page for AI-901 pricing.",
  languages: "English plus many localised versions (including Japanese); check the official page.",
  delivery: "Pearson VUE test centre or online proctored exam.",
  validity: "Fundamentals certifications do not expire.",
  retake: "Microsoft's standard retake policy applies (24 hours after a first failed attempt for most exams); check the official page.",
  officialUrl: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-900",
  domains: [
    { n: 1, title: "Describe AI workloads and considerations", weight: 19 },
    { n: 2, title: "Describe fundamental principles of machine learning on Azure", weight: 19 },
    { n: 3, title: "Describe features of computer vision workloads on Azure", weight: 19 },
    { n: 4, title: "Describe features of natural language processing (NLP) workloads on Azure", weight: 19 },
    { n: 5, title: "Describe features of generative AI workloads on Azure", weight: 24 }
  ],
  audience: "Anyone, technical or not, who wants to show they understand AI and machine learning concepts and the related Azure services. Data science and software engineering experience are not required; awareness of basic cloud concepts and client-server applications helps.",
  notes: [
    "This is an independent study guide. It is not affiliated with, endorsed by or sponsored by Microsoft. All questions are original and are not taken from the real exam.",
    "AI-900 was retired on 30 June 2026. The Microsoft Certified: Azure AI Fundamentals certification now requires Exam AI-901. The AI-900 concepts in this course remain a sound foundation, but check the AI-901 study guide before booking an exam.",
    "Domain weights: Microsoft publishes ranges (15–20% for domains 1–4 and 20–25% for domain 5). This course uses the midpoints (17.5% and 22.5%) normalised to 100, giving 19/19/19/19/24.",
    "Service names: Microsoft renamed Azure AI Foundry to Microsoft Foundry in late 2025. The AI-900 study guide uses the older names, so this course gives both.",
    "Exam time, price and retake rules were checked against Microsoft's pages in December 2026; where a figure is uncertain the text says ‘check the official page’."
  ],
  sources: [
    { title: "Study guide for Exam AI-900: Microsoft Azure AI Fundamentals", url: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-900" },
    { title: "Microsoft Certified: Azure AI Fundamentals (now requires AI-901)", url: "https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-fundamentals/" },
    { title: "Exam scoring and score reports", url: "https://learn.microsoft.com/en-us/credentials/certifications/exam-scoring-reports" },
    { title: "Exam duration and exam experience", url: "https://learn.microsoft.com/en-us/credentials/support/exam-duration-exam-experience" },
    { title: "Retake policy for Microsoft Certification exams", url: "https://learn.microsoft.com/en-us/credentials/certifications/exam-retake-policy" }
  ],
  examsIntro: "Two timed practice exams, each with 50 original questions in 45 minutes, weighted like the AI-900 skills outline (19/19/19/19/24%). The real exam reports a scaled score from 1 to 1,000 with 700 to pass; here your percentage is converted to the same scale as a rough guide only.",
  servicesTitle: "Azure AI services cheat sheet"
};
/* Study plan shown on the Roadmap page. `auto` ticks an item by itself. */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "Week", title: "Domain 1 · AI workloads and responsible AI (19%)", hours: "3–4 h", items: [
    { id: "r1a", t: "Task 1.1 lessons: common AI workloads", link: "#learn-d1", auto: "task:1.1" },
    { id: "r1b", t: "Task 1.2 lessons: the six responsible AI principles", link: "#learn-d1", auto: "task:1.2" },
    { id: "r1c", t: "Score 80%+ on the Domain 1 quiz", link: "#quiz-d1", auto: "quiz:d1" }] },
  { n: 2, label: "Week", title: "Domain 2 · Machine learning on Azure (19%)", hours: "4–5 h", items: [
    { id: "r2a", t: "Tasks 2.1 and 2.2 lessons: techniques, data and metrics", link: "#learn-d2", auto: "task:2.1,2.2" },
    { id: "r2b", t: "Task 2.3 lessons: Azure Machine Learning", link: "#learn-d2", auto: "task:2.3" },
    { id: "r2c", t: "Score 80%+ on the Domain 2 quiz", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 3, label: "Week", title: "Domains 3 and 4 · Vision and language (19% + 19%)", hours: "5–6 h", items: [
    { id: "r3a", t: "Domain 3 lessons: computer vision", link: "#learn-d3", auto: "task:3.1,3.2" },
    { id: "r3b", t: "Score 80%+ on the Domain 3 quiz", link: "#quiz-d3", auto: "quiz:d3" },
    { id: "r3c", t: "Domain 4 lessons: NLP and speech", link: "#learn-d4", auto: "task:4.1,4.2" },
    { id: "r3d", t: "Score 80%+ on the Domain 4 quiz", link: "#quiz-d4", auto: "quiz:d4" }] },
  { n: 4, label: "Week", title: "Domain 5 · Generative AI (24%)", hours: "4–5 h", items: [
    { id: "r4a", t: "Task 5.1 lessons: how generative AI works and is used responsibly", link: "#learn-d5", auto: "task:5.1" },
    { id: "r4b", t: "Task 5.2 lessons: Foundry, Azure OpenAI and the model catalog", link: "#learn-d5", auto: "task:5.2" },
    { id: "r4c", t: "Score 80%+ on the Domain 5 quiz", link: "#quiz-d5", auto: "quiz:d5" }] },
  { n: 5, label: "Week", title: "Practice exams and review", hours: "4 h", items: [
    { id: "r5a", t: "Run all flashcards once", link: "#flashcards" },
    { id: "r5b", t: "Sit Practice Exam 1 (timed, no notes)", link: "#exams", auto: "exam:exam1" },
    { id: "r5c", t: "Take a weak-skills quiz on your misses", link: "#quiz-weak", auto: "quizany:weak" },
    { id: "r5d", t: "Sit Practice Exam 2 and review every explanation", link: "#exams", auto: "exam:exam2" }] }
];
window.COURSE_DATA.resources = [
  { category: "Official exam", title: "AI-900 study guide (skills measured)", url: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-900", why: "The official skills outline this course follows, with the retirement notice and change log." },
  { category: "Official exam", title: "Microsoft Certified: Azure AI Fundamentals", url: "https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-fundamentals/", why: "The certification page; it now points to Exam AI-901 and its study guide." },
  { category: "Official exam", title: "Exam scoring and score reports", url: "https://learn.microsoft.com/en-us/credentials/certifications/exam-scoring-reports", why: "How the 1–1,000 scale and the 700 pass mark work." },
  { category: "Official docs", title: "Azure Machine Learning documentation", url: "https://learn.microsoft.com/en-us/azure/machine-learning/", why: "Automated ML, compute, model registry and endpoints (Domain 2)." },
  { category: "Official docs", title: "Azure AI Vision documentation", url: "https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/", why: "Image Analysis, OCR and Face (Domain 3)." },
  { category: "Official docs", title: "Azure AI Language documentation", url: "https://learn.microsoft.com/en-us/azure/ai-services/language-service/", why: "Text analysis, CLU and question answering (Domain 4)." },
  { category: "Official docs", title: "Azure AI Speech documentation", url: "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/", why: "Speech to text, text to speech and speech translation (Domain 4)." },
  { category: "Official docs", title: "Azure OpenAI documentation", url: "https://learn.microsoft.com/en-us/azure/ai-services/openai/", why: "Models, deployments, content filtering and data privacy (Domain 5)." },
  { category: "Official docs", title: "Azure AI Foundry documentation", url: "https://learn.microsoft.com/en-us/azure/ai-foundry/", why: "Projects, playgrounds, model catalog, evaluation and agents (Domain 5)." },
  { category: "Responsible AI", title: "Microsoft responsible AI principles", url: "https://www.microsoft.com/en-us/ai/responsible-ai", why: "The six principles tested in Domain 1." }
];
window.COURSE_DATA.services = [
  { name: "Azure Machine Learning", what: "A cloud platform for building, training, deploying and managing machine learning models, including automated ML and the designer.", businessUse: "Custom prediction models such as demand forecasting, churn or risk scoring.", pricing: "Pay for the compute and storage you use; check the Azure pricing page.", chooseWhen: "You need to train your own model on your own data.", examAngle: "Automated ML for no-code model selection; compute instance vs cluster; real-time vs batch endpoints; model registry.", sources: [{ title: "What is Azure Machine Learning?", url: "https://learn.microsoft.com/en-us/azure/machine-learning/overview-what-is-azure-machine-learning" }] },
  { name: "Azure AI Vision", what: "Prebuilt image analysis: captions, tags, objects, people, smart crop and OCR, plus custom image models.", businessUse: "Alt text, photo tagging, reading text in images, counting items.", pricing: "Per transaction; check the Azure pricing page.", chooseWhen: "You need general image understanding or OCR without training.", examAngle: "Captioning vs tags vs object detection vs OCR; custom models for your own categories.", sources: [{ title: "What is Azure AI Vision?", url: "https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview" }] },
  { name: "Azure AI Face", what: "Face detection and attributes; verification and identification under Limited Access.", businessUse: "Blurring faces, photo quality checks, approved identity verification.", pricing: "Per transaction; check the Azure pricing page.", chooseWhen: "The task is specifically about human faces.", examAngle: "Detection vs verification vs identification; Limited Access; emotion, age and gender inference retired.", sources: [{ title: "What is the Azure AI Face service?", url: "https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview-identity" }] },
  { name: "Azure AI Document Intelligence", what: "Extracts text, key-value pairs, tables and fields from documents with prebuilt and custom models (formerly Form Recognizer).", businessUse: "Invoice, receipt and ID processing; form automation.", pricing: "Per page; check the Azure pricing page.", chooseWhen: "You need named fields, not just raw text.", examAngle: "‘Get the total from receipts’ = Document Intelligence, not plain OCR.", sources: [{ title: "What is Azure AI Document Intelligence?", url: "https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/overview" }] },
  { name: "Azure AI Language", what: "Text analysis (sentiment, key phrases, entities, PII, language detection, summarisation) plus CLU, custom question answering and custom classification.", businessUse: "Review analysis, ticket routing, FAQ bots, redacting personal data.", pricing: "Per text record; check the Azure pricing page.", chooseWhen: "The input is written text you want to understand.", examAngle: "Match each feature to its scenario; CLU replaced LUIS; custom question answering replaced QnA Maker.", sources: [{ title: "What is Azure AI Language?", url: "https://learn.microsoft.com/en-us/azure/ai-services/language-service/overview" }] },
  { name: "Azure AI Speech", what: "Speech to text, text to speech, speech translation and speaker recognition.", businessUse: "Captions, call transcription, voice assistants, spoken announcements.", pricing: "Per audio hour or characters; check the Azure pricing page.", chooseWhen: "Audio is the input or the output.", examAngle: "Watch the direction: recognition (audio to text) vs synthesis (text to audio); spoken translation is Speech.", sources: [{ title: "What is the Speech service?", url: "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/overview" }] },
  { name: "Azure AI Translator", what: "Text and document translation between many languages, with custom translator for terminology.", businessUse: "Website and product localisation, translating contracts and manuals.", pricing: "Per character; check the Azure pricing page.", chooseWhen: "Text in, text out in another language.", examAngle: "Document translation keeps formatting; custom translator handles industry terms.", sources: [{ title: "What is Azure AI Translator?", url: "https://learn.microsoft.com/en-us/azure/ai-services/translator/translator-overview" }] },
  { name: "Azure AI Search", what: "Indexing and search, including vector search, over your content (formerly Azure Cognitive Search).", businessUse: "Knowledge mining and the retrieval step of RAG apps.", pricing: "By service tier; check the Azure pricing page.", chooseWhen: "You need to search large volumes of content or ground a generative AI app.", examAngle: "Knowledge mining and RAG retrieval both point to Azure AI Search.", sources: [{ title: "What is Azure AI Search?", url: "https://learn.microsoft.com/en-us/azure/search/search-what-is-azure-search" }] },
  { name: "Azure OpenAI", what: "OpenAI models (chat, reasoning, embedding, image, speech) in Azure with enterprise security and default content filtering.", businessUse: "Copilots, summarisation, drafting, semantic search, image creation.", pricing: "Per token (or per image); check the Azure pricing page.", chooseWhen: "You want OpenAI models with Azure controls.", examAngle: "You call a deployment; pick the model type for the job; customer data is not used to train the foundation models.", sources: [{ title: "What is Azure OpenAI?", url: "https://learn.microsoft.com/en-us/azure/ai-services/openai/overview" }] },
  { name: "Azure AI Foundry (Microsoft Foundry)", what: "Platform for building generative AI apps and agents: projects, model catalog, playgrounds, evaluation and safety tools.", businessUse: "Taking a generative AI idea from prototype to production in one place.", pricing: "Pay for the models and resources you use; check the Azure pricing page.", chooseWhen: "You need to explore models, test prompts, ground, evaluate and deploy.", examAngle: "One place for the generative AI life cycle; model catalog with serverless or managed compute deployment.", sources: [{ title: "What is Azure AI Foundry?", url: "https://learn.microsoft.com/en-us/azure/ai-foundry/what-is-azure-ai-foundry" }] },
  { name: "Azure AI Content Safety", what: "Detects harmful text and images in user and AI-generated content.", businessUse: "Moderating community posts and protecting generative AI apps.", pricing: "Per transaction; check the Azure pricing page.", chooseWhen: "You need to screen content for harm.", examAngle: "Part of the safety-system mitigation layer for generative AI.", sources: [{ title: "What is Azure AI Content Safety?", url: "https://learn.microsoft.com/en-us/azure/ai-services/content-safety/overview" }] }
];
window.COURSE_DATA.glossary = [
  { term: "Artificial intelligence (AI)", def: "Software that performs tasks that normally need human intelligence, such as seeing, understanding language or predicting.", domain: 1 },
  { term: "Machine learning", def: "A way of building AI in which models learn patterns from data instead of following hand-written rules.", domain: 2 },
  { term: "Anomaly detection", def: "Finding data points that differ significantly from the normal pattern.", domain: 1 },
  { term: "Conversational AI", def: "Systems such as bots that hold a dialogue with users in natural language.", domain: 1 },
  { term: "Responsible AI", def: "Designing and using AI in line with principles such as fairness, safety, privacy, inclusiveness, transparency and accountability.", domain: 1 },
  { term: "Model", def: "The result of training: an algorithm plus learned parameters, used to make predictions.", domain: 2 },
  { term: "Training", def: "The process of fitting a model to data.", domain: 2 },
  { term: "Inference", def: "Using a trained model to make predictions or generate output for new input.", domain: 2 },
  { term: "Test dataset", def: "Data kept apart until the end for a final, unbiased check of a model.", domain: 2 },
  { term: "Accuracy", def: "The proportion of all predictions that a classification model got right.", domain: 2 },
  { term: "F1 score", def: "A single metric that balances precision and recall.", domain: 2 },
  { term: "RMSE", def: "Root mean squared error: a regression metric that penalises large errors more than small ones.", domain: 2 },
  { term: "Time-series forecasting", def: "Predicting future values from data recorded over time.", domain: 2 },
  { term: "Data drift", def: "A change over time in the data a model sees, which can reduce its accuracy.", domain: 2 },
  { term: "MLflow", def: "An open-source tool for tracking experiments and models, supported by Azure Machine Learning.", domain: 2 },
  { term: "Convolutional neural network (CNN)", def: "A deep learning model type that learns visual patterns, widely used for images.", domain: 3 },
  { term: "Dense captions", def: "Descriptions generated for several regions within one image.", domain: 3 },
  { term: "Read (OCR)", def: "The Azure AI Vision feature that extracts printed and handwritten text from images and documents.", domain: 3 },
  { term: "Entity linking", def: "Connecting an entity in text to a reference entry to resolve what it refers to.", domain: 4 },
  { term: "Opinion mining", def: "Sentiment analysis tied to specific aspects mentioned in text.", domain: 4 },
  { term: "Language detection", def: "Identifying which language a piece of text is written in.", domain: 4 },
  { term: "Summarisation", def: "Condensing a long text or conversation into its key points.", domain: 4 },
  { term: "Speaker recognition", def: "Verifying or identifying a person from their voice.", domain: 4 },
  { term: "Custom translator", def: "An Azure AI Translator feature for training translations on your own terminology.", domain: 4 },
  { term: "Azure AI Bot Service", def: "An Azure service for building and connecting bots to channels such as web chat and Teams.", domain: 4 },
  { term: "Foundation model", def: "A large model pretrained on broad data that can be adapted to many tasks.", domain: 5 },
  { term: "Completion", def: "The output a generative model produces in response to a prompt.", domain: 5 },
  { term: "Context window", def: "The maximum number of tokens a model can consider at once.", domain: 5 },
  { term: "Prompt injection", def: "Hidden or crafted instructions in input that try to make a model behave against its rules.", domain: 5 },
  { term: "Vector search", def: "Finding items whose embeddings are closest in meaning to a query's embedding.", domain: 5 },
  { term: "Groundedness", def: "How well a generated answer is supported by the source data provided.", domain: 5 },
  { term: "Transparency note", def: "A Microsoft document describing an AI service's capabilities, limitations and responsible use.", domain: 5 },
  { term: "Managed compute", def: "A model deployment on virtual machines dedicated to you, billed for the compute.", domain: 5 },
  { term: "Phi", def: "Microsoft's family of small language models, available in the model catalog.", domain: 5 }
];
