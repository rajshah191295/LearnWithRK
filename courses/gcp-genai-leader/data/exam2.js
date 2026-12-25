/* Practice exam 2. All-new questions, our own writing. Domain mix follows ~30/35/20/15. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];
window.COURSE_DATA.exams.push({
  "id": "exam2",
  "title": "Practice Exam 2",
  "durationMinutes": 90,
  "description": "45 new scenario questions in 90 minutes, weighted like the exam guide: Fundamentals ~30%, Offerings ~35%, Improving output ~20%, Business strategy ~15%.",
  "questions": [
    {
      "id": "e2-01",
      "domain": 2,
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A manufacturer wants to train a model to spot defects in photos of its own parts. It has labeled images but no ML engineers. Which option fits BEST?",
      "options": [
        "Grounding with Google Search",
        "AutoML on Agent Platform",
        "Prompt chaining",
        "The Gemini consumer app"
      ],
      "answer": [
        1
      ],
      "explanation": "AutoML trains a custom image model from labeled data with little or no code. Search grounding adds web facts, the consumer app doesn't train models, and prompt chaining is a prompting technique."
    },
    {
      "id": "e2-02",
      "domain": 1,
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "Which statement correctly describes a large language model (LLM)?",
      "options": [
        "A rules engine written by experts",
        "A database of customer records",
        "A chip designed for AI",
        "A foundation model trained on large amounts of text to understand and generate language"
      ],
      "answer": [
        3
      ],
      "explanation": "An LLM is a language-focused foundation model trained on vast text. It is not a rules engine, a database or hardware."
    },
    {
      "id": "e2-03",
      "domain": 3,
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A user asks a model 'Translate this sentence into French' with no examples. Which technique is this?",
      "options": [
        "Few-shot",
        "One-shot",
        "Zero-shot",
        "Chain-of-thought"
      ],
      "answer": [
        2
      ],
      "explanation": "No examples means zero-shot. One-shot has one example, few-shot several, and chain-of-thought asks for step-by-step reasoning."
    },
    {
      "id": "e2-04",
      "domain": 2,
      "skill": "2.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A retailer's leadership wants to know the most common complaints across 100,000 chat conversations last quarter and how sentiment changed. Which capability fits?",
      "options": [
        "Agent Assist",
        "Conversational Insights",
        "Veo",
        "Conversational Agents"
      ],
      "answer": [
        1
      ],
      "explanation": "Conversational Insights analyses conversations at scale for topics and sentiment. Agent Assist helps during live interactions, Conversational Agents serve customers, and Veo makes video."
    },
    {
      "id": "e2-05",
      "domain": 1,
      "skill": "1.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A mobile-app maker wants a small model that runs directly on users' phones, even offline. Which Google model family is designed with this kind of deployment in mind?",
      "options": [
        "Gemma",
        "Imagen",
        "Veo",
        "Customer Engagement Suite"
      ],
      "answer": [
        0
      ],
      "explanation": "Gemma models are lightweight and open, suitable for self-hosting and on-device use. Veo and Imagen are generation models served in the cloud, and the Customer Engagement Suite is a contact-center product."
    },
    {
      "id": "e2-06",
      "domain": 4,
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A company's first gen AI goal is to reduce the time staff spend searching for answers across many internal systems. It wants results within weeks. Which is the BEST first move?",
      "options": [
        "Train its own foundation model",
        "Buy a TPU cluster",
        "Adopt a managed offering such as Gemini Enterprise connected to its systems",
        "Wait until the technology matures"
      ],
      "answer": [
        2
      ],
      "explanation": "A managed enterprise search and agent offering meets the need quickly. Training a foundation model or buying hardware is slow and costly, and waiting forgoes value."
    },
    {
      "id": "e2-07",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A CISO asks how Google Cloud gives customers control over data used with gen AI. Which answer is BEST?",
      "options": [
        "Enterprise controls for security, privacy and governance, with commitments that customer data isn't used to train Google's models without permission",
        "Customer data is shared publicly to improve models",
        "Customers cannot choose where data is stored",
        "There are no access controls for AI services"
      ],
      "answer": [
        0
      ],
      "explanation": "Google Cloud's enterprise approach includes security, privacy and governance controls and data-use commitments. The other statements are false."
    },
    {
      "id": "e2-08",
      "domain": 3,
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A model performs well on common customer requests but fails on rare ones, such as refunds for discontinued products. What limitation is this, and what helps?",
      "options": [
        "Bias; raise temperature",
        "Knowledge cutoff; use Imagen",
        "Latency; use a larger model",
        "Edge cases; test with rare scenarios and route them to humans or fallback rules"
      ],
      "answer": [
        3
      ],
      "explanation": "Rare inputs the model handles poorly are edge cases; testing them and adding human or rule-based fallbacks is the remedy. The other pairings don't match."
    },
    {
      "id": "e2-09",
      "domain": 1,
      "skill": "1.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A bank wants to find unusual transaction patterns, but it has no labels saying which past transactions were suspicious. Which approach fits?",
      "options": [
        "Supervised learning",
        "Unsupervised learning (anomaly detection)",
        "Few-shot prompting",
        "Reinforcement learning"
      ],
      "answer": [
        1
      ],
      "explanation": "Without labels, unsupervised methods find unusual patterns. Supervised learning needs labels, reinforcement needs rewards, and few-shot prompting is a prompting technique."
    },
    {
      "id": "e2-10",
      "domain": 2,
      "skill": "2.5.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A support agent bot must analyse photos customers upload to identify whether a product is damaged. Which pre-built API is the most direct tool?",
      "options": [
        "Natural Language API",
        "Translation API",
        "Speech-to-Text API",
        "Cloud Vision API"
      ],
      "answer": [
        3
      ],
      "explanation": "Cloud Vision analyses images. Natural Language works on text, Speech-to-Text on audio, and Translation on language conversion."
    },
    {
      "id": "e2-11",
      "domain": 1,
      "skill": "1.1.4",
      "type": "single",
      "difficulty": "medium",
      "question": "An e-commerce company wants each visitor to see product descriptions and offers tailored to their interests. Which gen AI use case is this?",
      "options": [
        "Data poisoning",
        "Video generation",
        "Personalized user experience",
        "Model deployment"
      ],
      "answer": [
        2
      ],
      "explanation": "Tailoring content per user is the personalized user experience use case. The others are not use cases of this kind."
    },
    {
      "id": "e2-12",
      "domain": 2,
      "skill": "2.2.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which TWO are typical uses of Gemini for Google Workspace? (Choose two.)",
      "options": [
        "Drafting a reply in Gmail",
        "Training a custom image classifier",
        "Summarising a meeting in Google Meet",
        "Routing calls between contact-center queues",
        "Managing TPU quotas"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Drafting in Gmail and summarising in Meet are core Workspace features. Classifier training is AutoML, call routing is CCaaS, and TPU quotas are infrastructure."
    },
    {
      "id": "e2-13",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "What does 'grounding' mean for an LLM?",
      "options": [
        "Lowering the model's power use",
        "Connecting the model's output to verifiable sources of information",
        "Running the model on-premises",
        "Training the model from scratch"
      ],
      "answer": [
        1
      ],
      "explanation": "Grounding links outputs to trusted sources so answers are based on facts. It is not about power, location or training from scratch."
    },
    {
      "id": "e2-14",
      "domain": 1,
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A team wants to evaluate an AI that categorises support tickets. Why do they need labeled data for evaluation?",
      "options": [
        "Labels give the correct answers to compare the model's outputs against",
        "Labels are required to encrypt data",
        "Labels make the model faster",
        "Labels remove the need for prompts"
      ],
      "answer": [
        0
      ],
      "explanation": "Evaluation compares model outputs with known correct answers, which labels provide. Labels don't affect speed, encryption or prompting."
    },
    {
      "id": "e2-15",
      "domain": 2,
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A sports website wants its AI assistant to answer questions about last night's match results. Which grounding option should be added?",
      "options": [
        "Fine-tuning on last year's data",
        "AutoML",
        "Grounding with Google Search",
        "Lower temperature only"
      ],
      "answer": [
        2
      ],
      "explanation": "Grounding with Google Search brings in current public information. Old data, AutoML and temperature don't provide fresh facts."
    },
    {
      "id": "e2-16",
      "domain": 4,
      "skill": "4.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "An AI system that screens rental applications has no named owner, and nobody can say who approves changes or handles complaints. Which responsible AI principle is MOST lacking?",
      "options": [
        "Accountability",
        "Creativity",
        "Latency",
        "Modality"
      ],
      "answer": [
        0
      ],
      "explanation": "Clear human ownership of outcomes, approvals and complaints is accountability. The others are not responsible AI principles."
    },
    {
      "id": "e2-17",
      "domain": 2,
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A developer team needs full control over how documents are chunked, embedded, retrieved and ranked for a specialised legal search. Which Google Cloud option fits BEST?",
      "options": [
        "Prebuilt RAG with Agent Search only",
        "Conversational Insights",
        "Gemini app",
        "RAG APIs (building blocks for custom pipelines)"
      ],
      "answer": [
        3
      ],
      "explanation": "RAG APIs give developers building blocks for custom retrieval pipelines and more control. Prebuilt RAG is faster but less customisable; the other options aren't RAG tools."
    },
    {
      "id": "e2-18",
      "domain": 3,
      "skill": "3.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "What does top-p (nucleus sampling) control?",
      "options": [
        "The maximum input size",
        "The set of likely next tokens the model samples from, based on cumulative probability",
        "Who can access the model",
        "The number of examples in the prompt"
      ],
      "answer": [
        1
      ],
      "explanation": "Top-p limits sampling to the smallest set of tokens whose probabilities reach p, shaping diversity. It doesn't set input size, access or examples."
    },
    {
      "id": "e2-19",
      "domain": 1,
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A software system that reasons about a goal, plans steps and calls other systems to complete a task belongs to which layer?",
      "options": [
        "Infrastructure",
        "Models",
        "Data",
        "Agents"
      ],
      "answer": [
        3
      ],
      "explanation": "Reasoning, planning and using tools define the agent layer. Infrastructure is compute, models are the foundation models, and 'data' is not one of the five layers."
    },
    {
      "id": "e2-20",
      "domain": 2,
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "What is the key difference between Gemini for Google Workspace and Gemini Enterprise?",
      "options": [
        "Gemini Enterprise is a chip",
        "They are the same product",
        "Workspace adds AI inside Google's productivity apps; Gemini Enterprise provides company-wide search and agents across many connected systems",
        "Workspace is only for developers"
      ],
      "answer": [
        2
      ],
      "explanation": "Workspace focuses on help within its apps; Gemini Enterprise spans company data sources with agents and governance. The other statements are false."
    },
    {
      "id": "e2-21",
      "domain": 3,
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Which practice lets a team roll back quickly if a new prompt causes worse answers?",
      "options": [
        "Raising temperature",
        "Versioning prompts, models and settings",
        "Deleting logs",
        "Removing the evaluation set"
      ],
      "answer": [
        1
      ],
      "explanation": "Versioning records what produced each result so teams can compare and roll back. The other actions remove the ability to diagnose problems."
    },
    {
      "id": "e2-22",
      "domain": 1,
      "skill": "1.1.3",
      "type": "multi",
      "difficulty": "medium",
      "question": "A company is choosing a foundation model for a multilingual voice assistant used across three continents. Which TWO factors are MOST important? (Choose two.)",
      "options": [
        "Modality support for audio and text",
        "The model's logo colour",
        "Availability and reliability in the regions where it will run",
        "Whether it can generate video",
        "The number of model versions released last year"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "A voice assistant needs audio and text modality, and a global service needs regional availability and reliability. Logos, video generation and release counts don't matter here."
    },
    {
      "id": "e2-23",
      "domain": 2,
      "skill": "2.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Why does Google design its own TPUs?",
      "options": [
        "To provide efficient, high-performance acceleration for machine learning training and inference",
        "To run spreadsheets faster",
        "To replace networking",
        "To store files"
      ],
      "answer": [
        0
      ],
      "explanation": "TPUs are custom accelerators optimised for ML workloads. They aren't for spreadsheets, networking or storage."
    },
    {
      "id": "e2-24",
      "domain": 4,
      "skill": "4.2.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "A company is deploying an agent that can read emails and act in its CRM. Which TWO measures align with SAIF principles? (Choose two.)",
      "options": [
        "Extend existing security foundations, such as least-privilege access, to the agent",
        "Give the agent administrator access to everything for convenience",
        "Include the agent in threat detection and incident response monitoring",
        "Disable logging to protect privacy",
        "Skip testing because the model is from a trusted provider"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "SAIF calls for extending strong security foundations to AI and bringing AI into detection and response. Broad admin rights, no logging and no testing contradict it."
    },
    {
      "id": "e2-25",
      "domain": 2,
      "skill": "2.5.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A team wants to host a small API that its agent calls to check stock levels, without managing servers. Which Google Cloud service fits?",
      "options": [
        "Conversational Insights",
        "Imagen",
        "Cloud Run",
        "Gems"
      ],
      "answer": [
        2
      ],
      "explanation": "Cloud Run runs containerised services (and functions) serverlessly, ideal for tool endpoints. The others are models or end-user features."
    },
    {
      "id": "e2-26",
      "domain": 1,
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A model accepts a photo of a broken appliance plus a typed question and replies with repair steps. What kind of model is this?",
      "options": [
        "A multimodal foundation model",
        "A rules engine",
        "A clustering model",
        "A text-only classifier"
      ],
      "answer": [
        0
      ],
      "explanation": "Handling image and text input together is multimodal. Rules engines, clustering and text-only classifiers can't do this."
    },
    {
      "id": "e2-27",
      "domain": 3,
      "skill": "3.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A model often gets multi-step pricing calculations wrong when it answers directly. Which technique is MOST likely to improve accuracy?",
      "options": [
        "Remove the instructions",
        "Raise temperature",
        "Shorten the max output tokens",
        "Ask it to reason step by step (chain-of-thought)"
      ],
      "answer": [
        3
      ],
      "explanation": "Chain-of-thought makes intermediate steps explicit, which improves multi-step reasoning. Higher temperature adds randomness, shorter outputs may cut reasoning, and removing instructions hurts."
    },
    {
      "id": "e2-28",
      "domain": 2,
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Which tool is Google's open-source framework for building AI agents?",
      "options": [
        "Security Command Center",
        "Agent Development Kit (ADK)",
        "Speech-to-Text",
        "Google Cloud API Library"
      ],
      "answer": [
        1
      ],
      "explanation": "The Agent Development Kit is Google's open-source agent framework. The others are a security platform, an AI API and an API catalog."
    },
    {
      "id": "e2-29",
      "domain": 1,
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Training data for a delivery-time model includes only summer months. Predictions in winter are poor. Which data quality characteristic was lacking?",
      "options": [
        "Labeling speed",
        "Format",
        "Cost",
        "Completeness"
      ],
      "answer": [
        3
      ],
      "explanation": "Missing an important part of the situations the model must handle is a completeness problem. Format, cost and labeling speed don't explain the seasonal gap."
    },
    {
      "id": "e2-30",
      "domain": 4,
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Which KPI BEST shows customer-experience impact from a new AI virtual agent?",
      "options": [
        "Number of GPUs used",
        "Number of prompt templates written",
        "Customer satisfaction (CSAT) and resolution rate compared with before",
        "Size of the training dataset"
      ],
      "answer": [
        2
      ],
      "explanation": "CSAT and resolution rate against a baseline measure customer-experience impact. The other measures are technical inputs."
    },
    {
      "id": "e2-31",
      "domain": 2,
      "skill": "2.3.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which TWO are part of Google's Customer Engagement Suite? (Choose two.)",
      "options": [
        "Agent Assist",
        "Gemma",
        "Conversational Agents",
        "AI Hypercomputer",
        "Imagen"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Agent Assist and Conversational Agents are in the Customer Engagement Suite, along with Conversational Insights and CCaaS. Gemma and Imagen are models; AI Hypercomputer is infrastructure."
    },
    {
      "id": "e2-32",
      "domain": 3,
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Which is the recommended FIRST step when a model's answers are vague and badly formatted?",
      "options": [
        "Fine-tune the model",
        "Improve the prompt with clearer instructions, context and examples",
        "Buy more compute",
        "Switch off safety settings"
      ],
      "answer": [
        1
      ],
      "explanation": "Prompt engineering is the cheapest, fastest lever and should be tried first. Fine-tuning comes later if needed; compute and safety settings don't fix vague prompts."
    },
    {
      "id": "e2-33",
      "domain": 1,
      "skill": "1.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A training department wants to create short instructional video clips from text prompts. Which model family should it explore?",
      "options": [
        "Veo",
        "Gemma",
        "AutoML",
        "Natural Language API"
      ],
      "answer": [
        0
      ],
      "explanation": "Veo is Google's video generation family. Gemma is a language model family, AutoML trains custom models, and Natural Language analyses text."
    },
    {
      "id": "e2-34",
      "domain": 2,
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "Which statement BEST describes the Gemini app?",
      "options": [
        "A contact center platform",
        "A security dashboard",
        "Google's conversational AI assistant for writing, research and analysis",
        "A chip"
      ],
      "answer": [
        2
      ],
      "explanation": "The Gemini app is Google's AI assistant. The other options describe different products."
    },
    {
      "id": "e2-35",
      "domain": 4,
      "skill": "4.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Before sending support transcripts to a model for summarisation, a company wants to automatically find and mask credit card numbers. Which Google Cloud service helps?",
      "options": [
        "Sensitive Data Protection",
        "Veo",
        "Model Garden",
        "Cloud Vision API"
      ],
      "answer": [
        0
      ],
      "explanation": "Sensitive Data Protection discovers, classifies and de-identifies sensitive data such as card numbers. The others don't de-identify text."
    },
    {
      "id": "e2-36",
      "domain": 1,
      "skill": "1.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A model is trained and tested, and now the team exposes it through an endpoint so the mobile app can request predictions. Which lifecycle stage is this?",
      "options": [
        "Data ingestion",
        "Data preparation",
        "Model training",
        "Model deployment"
      ],
      "answer": [
        3
      ],
      "explanation": "Making the model available to applications is deployment. Ingestion and preparation handle data; training builds the model."
    },
    {
      "id": "e2-37",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "An HR assistant must answer only from the company's current employee handbook. Which grounding source and offering fit?",
      "options": [
        "World data with Google Search",
        "First-party data with prebuilt RAG such as Agent Search",
        "Third-party data with Imagen",
        "No grounding; rely on the model's training"
      ],
      "answer": [
        1
      ],
      "explanation": "The handbook is first-party enterprise data; prebuilt RAG with Agent Search grounds answers in it. Web search, Imagen and relying on training don't ensure handbook-based answers."
    },
    {
      "id": "e2-38",
      "domain": 2,
      "skill": "2.5.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A product team wants to find and enable the Google Cloud APIs their agents will call. Where do they look?",
      "options": [
        "Conversational Insights",
        "Gems",
        "Veo",
        "Google Cloud API Library"
      ],
      "answer": [
        3
      ],
      "explanation": "The API Library is the catalog for discovering and enabling Google Cloud APIs. The others aren't API catalogs."
    },
    {
      "id": "e2-39",
      "domain": 1,
      "skill": "1.1.4",
      "type": "single",
      "difficulty": "hard",
      "question": "Which proposal is the WEAKEST fit for generative AI?",
      "options": [
        "Drafting first versions of job descriptions",
        "Summarising long research reports",
        "Calculating exact statutory tax withholding for payroll",
        "Answering employee questions from policy documents"
      ],
      "answer": [
        2
      ],
      "explanation": "Exact, auditable calculations are better done by deterministic systems. Drafting, summarising and document Q&A play to gen AI's strengths."
    },
    {
      "id": "e2-40",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Which of the following lists the five qualities the exam guide uses to describe an enterprise-ready AI platform?",
      "options": [
        "Cheap, fast, open, simple, free",
        "Responsible, secure, private, reliable, scalable",
        "Creative, random, large, new, multimodal",
        "Local, offline, manual, fixed, closed"
      ],
      "answer": [
        1
      ],
      "explanation": "The guide describes enterprise readiness as responsible, secure, private, reliable and scalable. The other lists aren't the guide's terms."
    },
    {
      "id": "e2-41",
      "domain": 3,
      "skill": "3.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Costs are rising because the assistant writes very long answers when short ones would do. Which setting helps MOST directly?",
      "options": [
        "Reduce maximum output tokens (and ask for concise answers)",
        "Increase temperature",
        "Raise top-p",
        "Loosen safety settings"
      ],
      "answer": [
        0
      ],
      "explanation": "Limiting output tokens and asking for concise answers cuts length and cost. Temperature and top-p affect randomness, and safety settings affect content filtering."
    },
    {
      "id": "e2-42",
      "domain": 1,
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Gemini Enterprise and the Gemini app are examples of which layer of the gen AI landscape?",
      "options": [
        "Infrastructure",
        "Models only",
        "Applications",
        "Hardware"
      ],
      "answer": [
        2
      ],
      "explanation": "End-user products sit in the application layer. Infrastructure and hardware are compute; models are what these products are built on."
    },
    {
      "id": "e2-43",
      "domain": 2,
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A team wants to experiment with prompts, compare models and tune them inside Google Cloud's console with enterprise controls. Which tool fits?",
      "options": [
        "Agent Studio",
        "Conversational Agents",
        "Gemini for Google Workspace",
        "Cloud Storage"
      ],
      "answer": [
        0
      ],
      "explanation": "Agent Studio (formerly Vertex AI Studio) is the console workspace for prompting, comparing and tuning models on Agent Platform. The others serve different purposes."
    },
    {
      "id": "e2-44",
      "domain": 4,
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A hospital wants AI to draft radiology report summaries. Requirements: high accuracy, patient data protection and clinician sign-off. Which approach BEST balances business requirements and constraints?",
      "options": [
        "A public consumer chatbot with no review",
        "Fully automate and remove clinicians from the process",
        "Wait for a perfect model with zero errors",
        "A governed Google Cloud solution grounded on approved data, with IAM controls and human-in-the-loop clinician review"
      ],
      "answer": [
        3
      ],
      "explanation": "A governed, grounded solution with access controls and clinician review meets accuracy, privacy and accountability needs. The other options ignore risk or deliver no value."
    },
    {
      "id": "e2-45",
      "domain": 3,
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Which item is the BEST example of a gen AI quality KPI to monitor in production?",
      "options": [
        "Office floor space",
        "Groundedness of answers (share supported by sources)",
        "Number of meetings held",
        "Brand of laptop used"
      ],
      "answer": [
        1
      ],
      "explanation": "Groundedness measures answer quality and hallucination risk. The other items are unrelated to model performance."
    }
  ]
});
