/* Practice exam 1. All-new questions, our own writing. Domain mix follows ~30/35/20/15. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];
window.COURSE_DATA.exams.push({
  "id": "exam1",
  "title": "Practice Exam 1",
  "durationMinutes": 90,
  "description": "45 scenario questions in 90 minutes, weighted like the exam guide: Fundamentals ~30%, Offerings ~35%, Improving output ~20%, Business strategy ~15%.",
  "questions": [
    {
      "id": "e1-01",
      "domain": 1,
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A board member asks how generative AI differs from the fraud-scoring model the bank already uses. Which answer is MOST accurate?",
      "options": [
        "Generative AI creates new content such as text or images; the fraud model predicts a score for existing transactions",
        "Generative AI is rule-based; the fraud model learns from data",
        "They are identical; generative AI is a marketing name",
        "Generative AI cannot use machine learning"
      ],
      "answer": [
        0
      ],
      "explanation": "The fraud model is predictive: it scores something that exists. Generative AI creates new content. Generative AI is not rule-based; it is a branch of deep learning, which is part of machine learning."
    },
    {
      "id": "e1-02",
      "domain": 2,
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A project manager repeats the same detailed instructions to the Gemini app every week to turn status notes into a steering-committee update. What should they use?",
      "options": [
        "AutoML",
        "Conversational Insights",
        "Security Command Center",
        "A Gem"
      ],
      "answer": [
        3
      ],
      "explanation": "Gems are custom versions of Gemini saved with your own instructions for a repeated task. AutoML trains models, Conversational Insights analyses contact-center conversations, and Security Command Center is a security tool."
    },
    {
      "id": "e1-03",
      "domain": 3,
      "skill": "3.3.2",
      "type": "single",
      "difficulty": "easy",
      "question": "A compliance team needs the model to give the same answer every time it extracts a clause from a contract. Which setting should be lowered?",
      "options": [
        "Max output tokens",
        "Temperature",
        "Safety settings",
        "Context window"
      ],
      "answer": [
        1
      ],
      "explanation": "Lower temperature makes outputs more deterministic, which suits extraction. Output tokens control length, the context window is a model property, and safety settings control harmful content."
    },
    {
      "id": "e1-04",
      "domain": 1,
      "skill": "1.4.1",
      "type": "single",
      "difficulty": "easy",
      "question": "An advertising agency wants to generate high-quality still images from text descriptions for campaign mock-ups. Which Google model family is built for this?",
      "options": [
        "Veo",
        "Conversational Agents",
        "Gemma",
        "Imagen"
      ],
      "answer": [
        3
      ],
      "explanation": "Imagen is Google's text-to-image family. Veo generates video, Gemma is an open language model family, and Conversational Agents is a contact-center product."
    },
    {
      "id": "e1-05",
      "domain": 2,
      "skill": "2.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A utility company wants customers to report outages and check restoration times by phone, 24/7, without waiting for a human. Which capability fits?",
      "options": [
        "Conversational Insights",
        "Agent Assist",
        "Conversational Agents",
        "Document AI"
      ],
      "answer": [
        2
      ],
      "explanation": "Conversational Agents provide voice and chat self-service for customers. Agent Assist helps human agents, Conversational Insights analyses conversations, and Document AI processes documents."
    },
    {
      "id": "e1-06",
      "domain": 1,
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Which pair correctly gives one structured and one unstructured data example?",
      "options": [
        "Product photos (structured); call recordings (unstructured)",
        "A customer table in BigQuery (structured); scanned contracts (unstructured)",
        "Emails (structured); an inventory table (unstructured)",
        "A sales spreadsheet (unstructured); chat logs (structured)"
      ],
      "answer": [
        1
      ],
      "explanation": "Tables with a fixed schema are structured; scanned contracts have no schema, so they are unstructured. The other options swap the categories."
    },
    {
      "id": "e1-07",
      "domain": 2,
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Developers want to answer questions from 50,000 internal PDFs with citations, as quickly as possible and with minimal engineering. Which option fits BEST?",
      "options": [
        "Prebuilt RAG with Agent Search",
        "Fine-tune Gemini on the PDFs",
        "Build a custom vector pipeline from scratch",
        "Raise the temperature"
      ],
      "answer": [
        0
      ],
      "explanation": "Prebuilt RAG with Agent Search manages ingestion, retrieval and grounded answers with citations, the fastest path. A custom pipeline adds effort, fine-tuning doesn't reliably supply facts or citations, and temperature is unrelated."
    },
    {
      "id": "e1-08",
      "domain": 4,
      "skill": "4.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A bank replaces customer names with random codes before analysis, and keeps a protected lookup table so that fraud investigators can re-link records when needed. Which technique is this?",
      "options": [
        "Anonymization",
        "Prompt chaining",
        "Pseudonymization",
        "Data poisoning"
      ],
      "answer": [
        2
      ],
      "explanation": "Replacing identifiers with codes that can be re-linked via a separately held key is pseudonymization. Anonymization is irreversible; the other options are unrelated."
    },
    {
      "id": "e1-09",
      "domain": 3,
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "An internal assistant sometimes states policy details that do not exist in any company document. What is this limitation called?",
      "options": [
        "Hallucination",
        "Knowledge cutoff",
        "Latency",
        "Drift"
      ],
      "answer": [
        0
      ],
      "explanation": "Confident but unsupported statements are hallucinations. A knowledge cutoff is missing recent knowledge, latency is speed, and drift is change over time."
    },
    {
      "id": "e1-10",
      "domain": 1,
      "skill": "1.1.3",
      "type": "single",
      "difficulty": "medium",
      "question": "A retailer will tag 2 million product reviews a day with a sentiment label. Quality needs are modest. Which model selection factors should dominate?",
      "options": [
        "Image quality and video length",
        "Support for diffusion",
        "The largest possible context window",
        "Cost and latency at high volume"
      ],
      "answer": [
        3
      ],
      "explanation": "A simple, very high-volume task makes cost per request and speed the main factors, which often points to a smaller, faster model. Image, video, diffusion and huge context windows are irrelevant here."
    },
    {
      "id": "e1-11",
      "domain": 2,
      "skill": "2.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Which statement BEST describes AI Hypercomputer?",
      "options": [
        "A no-code chatbot builder",
        "An integrated architecture of AI-optimized hardware, open software and flexible consumption models on Google Cloud",
        "A single GPU model",
        "A responsible AI policy"
      ],
      "answer": [
        1
      ],
      "explanation": "AI Hypercomputer integrates TPUs/GPUs, storage, networking, software and consumption options for AI workloads. It is not a chatbot builder, a single chip or a policy."
    },
    {
      "id": "e1-12",
      "domain": 2,
      "skill": "2.5.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A travel agent bot must turn customer voice messages into text before it can process them. Which pre-built API should be its tool?",
      "options": [
        "Text-to-Speech API",
        "Cloud Vision API",
        "Translation API",
        "Speech-to-Text API"
      ],
      "answer": [
        3
      ],
      "explanation": "Speech-to-Text transcribes audio into text. Text-to-Speech does the reverse, Vision analyses images, and Translation changes language."
    },
    {
      "id": "e1-13",
      "domain": 3,
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A prompt begins: 'You are an experienced customer-retention specialist at a telecom company.' Which technique is being used?",
      "options": [
        "ReAct",
        "Few-shot prompting",
        "Role prompting",
        "Grounding"
      ],
      "answer": [
        2
      ],
      "explanation": "Assigning the model a persona is role prompting. There are no examples (few-shot), no tool actions (ReAct) and no external sources (grounding)."
    },
    {
      "id": "e1-14",
      "domain": 1,
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "In the gen AI landscape, which layer do custom TPUs belong to?",
      "options": [
        "Applications",
        "Infrastructure",
        "Agents",
        "Platforms"
      ],
      "answer": [
        1
      ],
      "explanation": "TPUs are compute hardware, the infrastructure layer. Applications are end-user products, agents act with tools, and platforms provide model access and governance."
    },
    {
      "id": "e1-15",
      "domain": 2,
      "skill": "2.2.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which TWO capabilities are central to Gemini Enterprise? (Choose two.)",
      "options": [
        "Search across company data from connected systems",
        "Custom-designed TPU chips",
        "Using and building AI agents for employees, including no-code agents",
        "Routing phone calls in a contact center",
        "Training image classifiers with AutoML"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Gemini Enterprise centres on multimodal search over company data and agents for employees. TPUs are infrastructure, call routing is CCaaS, and AutoML is on Agent Platform."
    },
    {
      "id": "e1-16",
      "domain": 4,
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Before starting a gen AI pilot to speed up proposal writing, what should the team capture so it can prove impact later?",
      "options": [
        "A baseline of current proposal writing time and win rate",
        "The number of available models",
        "The GPU type",
        "A list of prompt templates"
      ],
      "answer": [
        0
      ],
      "explanation": "A baseline of current performance lets the team compare results after the pilot. Model counts, hardware and templates don't measure business impact."
    },
    {
      "id": "e1-17",
      "domain": 1,
      "skill": "1.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A model learns to recommend warehouse robot routes by receiving a reward each time a delivery is completed faster. Which approach is this?",
      "options": [
        "Supervised learning",
        "Unsupervised learning",
        "Reinforcement learning",
        "Prompt tuning"
      ],
      "answer": [
        2
      ],
      "explanation": "Learning from rewards for actions is reinforcement learning. Supervised needs labels, unsupervised finds patterns without labels, and prompt tuning adapts a foundation model."
    },
    {
      "id": "e1-18",
      "domain": 2,
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A government agency wants citizens to ask natural-language questions on its website and receive answers drawn only from its published guidance pages, with links. Which offering fits?",
      "options": [
        "Agent Search",
        "Gemini for Google Workspace",
        "AI Hypercomputer",
        "Imagen"
      ],
      "answer": [
        0
      ],
      "explanation": "Agent Search provides search and grounded gen AI answers over an organization's own content with citations. Workspace is for employees, Hypercomputer is infrastructure, and Imagen creates images."
    },
    {
      "id": "e1-19",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A financial-research assistant must combine licensed market data from an external provider with the firm's own research notes. Which grounding sources are involved?",
      "options": [
        "World data only",
        "No grounding is involved",
        "Third-party data only",
        "First-party and third-party data"
      ],
      "answer": [
        3
      ],
      "explanation": "The firm's notes are first-party data and the licensed provider feed is third-party data. World data means public information such as web search results."
    },
    {
      "id": "e1-20",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Which example BEST illustrates how Google Cloud democratizes AI development?",
      "options": [
        "Requiring a PhD team to use any model",
        "Offering pre-trained APIs and no-code tools that business teams can use",
        "Selling only on-premises hardware",
        "Limiting access to one model"
      ],
      "answer": [
        1
      ],
      "explanation": "Pre-trained APIs, low-code and no-code tools let non-specialists use AI, which is what democratization means. The other options restrict access."
    },
    {
      "id": "e1-21",
      "domain": 1,
      "skill": "1.1.4",
      "type": "single",
      "difficulty": "easy",
      "question": "An engineering team wants AI to suggest code, write unit tests and explain an old codebase. Which gen AI use-case category is this primarily?",
      "options": [
        "Video generation",
        "Image generation",
        "Data labeling",
        "Code generation"
      ],
      "answer": [
        3
      ],
      "explanation": "Suggesting code, writing tests and explaining code are code generation and understanding. The other categories don't match."
    },
    {
      "id": "e1-22",
      "domain": 4,
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Someone secretly inserts mislabeled examples into a dataset used to tune a model, so the model behaves wrongly later. Which threat is this?",
      "options": [
        "Prompt injection",
        "Hallucination",
        "Data poisoning",
        "Drift"
      ],
      "answer": [
        2
      ],
      "explanation": "Tampering with training data is data poisoning. Prompt injection targets inputs at run time, hallucination has no attacker, and drift is natural change."
    },
    {
      "id": "e1-23",
      "domain": 2,
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A team wants to compare Gemma, Gemini and a partner model side by side, then deploy the chosen one with enterprise controls. Where should they start?",
      "options": [
        "Gemini app",
        "Model Garden on Agent Platform",
        "Conversational Insights",
        "Google Workspace admin console"
      ],
      "answer": [
        1
      ],
      "explanation": "Model Garden catalogs first-party, partner and open models for discovery, testing and deployment. The others are end-user, analytics or admin tools."
    },
    {
      "id": "e1-24",
      "domain": 1,
      "skill": "1.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A company wants a single managed model that can analyse a product video, read its spoken audio and answer questions in text. Which family fits best?",
      "options": [
        "Gemini",
        "Imagen",
        "Veo",
        "AutoML"
      ],
      "answer": [
        0
      ],
      "explanation": "Gemini is natively multimodal and can understand video, audio and text together. Imagen and Veo generate images and videos, and AutoML trains custom models."
    },
    {
      "id": "e1-25",
      "domain": 3,
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "What is the main purpose of keeping a fixed evaluation set of prompts with expected answers?",
      "options": [
        "To reduce storage cost",
        "To train a TPU",
        "To compare quality reliably when models, prompts or settings change",
        "To replace monitoring entirely"
      ],
      "answer": [
        2
      ],
      "explanation": "A fixed evaluation set lets teams measure whether a change improved or harmed quality before rolling it out. It doesn't cut storage, train hardware or replace monitoring."
    },
    {
      "id": "e1-26",
      "domain": 2,
      "skill": "2.5.1",
      "type": "single",
      "difficulty": "medium",
      "question": "In agent design, what is function calling?",
      "options": [
        "The model outputs a structured request for a defined function, which the application then executes",
        "A way to raise model creativity",
        "A billing method",
        "A type of diffusion model"
      ],
      "answer": [
        0
      ],
      "explanation": "With function calling, the model chooses a defined function and arguments; the application runs it and returns the result. It is not a creativity setting, billing method or model type."
    },
    {
      "id": "e1-27",
      "domain": 1,
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A team cannot start its AI project because the data it needs sits in a system only one department can reach, and access requests take months. Which data characteristic is the issue?",
      "options": [
        "Format",
        "Relevance",
        "Completeness",
        "Availability (accessibility)"
      ],
      "answer": [
        3
      ],
      "explanation": "The data exists but can't be reached, an availability/accessibility issue. Format, relevance and completeness describe the data itself."
    },
    {
      "id": "e1-28",
      "domain": 2,
      "skill": "2.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A company wants to move its entire contact center to the cloud, routing calls and chats across channels with AI built in. Which offering fits?",
      "options": [
        "Agent Search",
        "Google Cloud Contact Center as a Service",
        "Gemini app",
        "Model Garden"
      ],
      "answer": [
        1
      ],
      "explanation": "CCaaS is the cloud contact center platform for routing and managing interactions. The others don't run a contact center."
    },
    {
      "id": "e1-29",
      "domain": 3,
      "skill": "3.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "An IT helpdesk agent must check a user's device status in a management system, reason about the result and then reset a password if needed. Which prompting pattern underlies this behaviour?",
      "options": [
        "Zero-shot prompting",
        "One-shot prompting",
        "Role prompting",
        "ReAct"
      ],
      "answer": [
        3
      ],
      "explanation": "ReAct interleaves reasoning with tool actions and observations, the pattern agents use to look things up and act. The other techniques don't involve tools."
    },
    {
      "id": "e1-30",
      "domain": 4,
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A retailer wants a highly differentiated shopping assistant that combines its pricing engine, loyalty data and inventory system in a unique workflow. It has a strong developer team. What approach fits?",
      "options": [
        "Only use the Gemini app",
        "Buy more TPUs and do nothing else",
        "Build a custom agent on Agent Platform",
        "Use Conversational Insights"
      ],
      "answer": [
        2
      ],
      "explanation": "A unique, differentiating workflow across internal systems, with developers available, suits building on Agent Platform. A consumer app can't integrate those systems, hardware alone isn't a solution, and Insights is analytics."
    },
    {
      "id": "e1-31",
      "domain": 1,
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "What does prompt tuning do?",
      "options": [
        "Retrains every parameter of the model from scratch",
        "Learns a small set of prompt parameters from examples to adapt a model efficiently",
        "Changes the hardware a model runs on",
        "Removes personal data from prompts"
      ],
      "answer": [
        1
      ],
      "explanation": "Prompt tuning is a parameter-efficient method that learns a small 'soft prompt' instead of retraining the whole model. It doesn't change hardware or de-identify data."
    },
    {
      "id": "e1-32",
      "domain": 2,
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Employees want AI to summarise long email threads in Gmail and create first drafts of presentations in Slides. Which offering is designed for this?",
      "options": [
        "Gemini for Google Workspace",
        "Agent Assist",
        "Document AI",
        "Cloud Run"
      ],
      "answer": [
        0
      ],
      "explanation": "Gemini for Google Workspace builds AI into Gmail, Slides and other Workspace apps. Agent Assist supports contact-center agents, Document AI extracts document data, and Cloud Run hosts code."
    },
    {
      "id": "e1-33",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A company's product prices change daily. It wants an assistant to always quote current prices. Why is RAG preferred over fine-tuning here?",
      "options": [
        "RAG makes the model larger",
        "Fine-tuning is impossible on Google Cloud",
        "RAG retrieves current data at answer time, so updates don't require retraining",
        "Fine-tuning always increases hallucinations"
      ],
      "answer": [
        2
      ],
      "explanation": "RAG looks up current information when answering, so changing data is handled by updating the source. Fine-tuning bakes knowledge into weights and would need frequent retraining. Fine-tuning is available, RAG doesn't enlarge the model, and fine-tuning doesn't always increase hallucinations."
    },
    {
      "id": "e1-34",
      "domain": 1,
      "skill": "1.1.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which TWO activities belong to the data preparation stage of the ML lifecycle? (Choose two.)",
      "options": [
        "Removing duplicate and inconsistent records",
        "Serving the model behind an endpoint",
        "Labeling examples with the correct category",
        "Monitoring production drift",
        "Retiring an old model version"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Cleaning and labeling data are preparation steps. Serving is deployment, and monitoring and retiring versions belong to model management."
    },
    {
      "id": "e1-35",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "An executive asks why Google can bring new AI capabilities to market quickly. Which strength BEST answers this?",
      "options": [
        "Google's AI-first approach and long investment in AI research",
        "Google only sells hardware",
        "Google Cloud has no partner ecosystem",
        "Google requires on-premises deployment"
      ],
      "answer": [
        0
      ],
      "explanation": "Google's AI-first strategy and research (for example the Transformer architecture) feed directly into products. The other statements are false."
    },
    {
      "id": "e1-36",
      "domain": 4,
      "skill": "4.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A company wants customers to know when they are chatting with an AI rather than a human. Which responsible AI principle does this support?",
      "options": [
        "Data poisoning prevention",
        "Scalability",
        "Latency reduction",
        "Transparency"
      ],
      "answer": [
        3
      ],
      "explanation": "Disclosing AI use is transparency. Scalability and latency are operational, and poisoning prevention is security."
    },
    {
      "id": "e1-37",
      "domain": 2,
      "skill": "2.5.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A regulated insurer wants to prototype a claims assistant with Gemini, but the prototype will use real customer data and must follow the company's Google Cloud IAM and data governance policies. Which tool should the team use?",
      "options": [
        "Google AI Studio with a personal account",
        "Agent Studio on Agent Platform",
        "The Gemini consumer app",
        "Veo"
      ],
      "answer": [
        1
      ],
      "explanation": "When enterprise security, IAM and governance matter, Agent Studio on Google Cloud is the right place. Google AI Studio suits quick prototyping without enterprise requirements; the consumer app and Veo don't fit."
    },
    {
      "id": "e1-38",
      "domain": 3,
      "skill": "3.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A children's education app must strongly avoid generating harmful content. Which setting is MOST directly relevant?",
      "options": [
        "Top-p",
        "Context window",
        "Max output tokens",
        "Safety settings"
      ],
      "answer": [
        3
      ],
      "explanation": "Safety settings set thresholds for blocking harmful content categories. Top-p affects randomness, output tokens affect length, and the context window affects input size."
    },
    {
      "id": "e1-39",
      "domain": 1,
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Which statement about the layers of the gen AI landscape is MOST accurate for business strategy?",
      "options": [
        "Agents sit below infrastructure",
        "Every company must build its own infrastructure",
        "Higher layers (applications) give faster time to value but less control; lower layers give more control but need more effort",
        "The platform layer is only for consumers"
      ],
      "answer": [
        2
      ],
      "explanation": "Buying higher in the stack is faster with less control; building lower gives control at higher effort. Most firms don't build infrastructure, agents sit above platforms, and platforms serve builders."
    },
    {
      "id": "e1-40",
      "domain": 2,
      "skill": "2.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "New contact-center staff struggle to find answers during calls, which lengthens handling time. Which capability gives them real-time suggestions?",
      "options": [
        "Conversational Insights",
        "Agent Assist",
        "Imagen",
        "Gemma"
      ],
      "answer": [
        1
      ],
      "explanation": "Agent Assist provides real-time suggestions and knowledge to human agents. Insights is post-call analytics; Imagen and Gemma are models."
    },
    {
      "id": "e1-41",
      "domain": 3,
      "skill": "3.1.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "A gen AI tool will help doctors draft patient discharge notes. Which TWO practices are MOST appropriate? (Choose two.)",
      "options": [
        "Ground drafts on the patient's actual record",
        "Send drafts to patients without review to save time",
        "Require clinician review and approval (human in the loop)",
        "Raise temperature for more creative notes",
        "Remove all logging"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Grounding on real records reduces hallucinations, and clinician review protects patients. Skipping review, increasing creativity and removing logs increase risk."
    },
    {
      "id": "e1-42",
      "domain": 1,
      "skill": "1.1.3",
      "type": "single",
      "difficulty": "hard",
      "question": "A defense contractor must keep all data and the model inside its own isolated environment and wants full control of the model weights. Which choice fits BEST?",
      "options": [
        "An open model such as Gemma that it hosts itself",
        "A consumer chatbot",
        "Grounding with Google Search",
        "Any model, since security is not a selection factor"
      ],
      "answer": [
        0
      ],
      "explanation": "Security and control requirements point to an open model it can host and fine-tune itself. A consumer chatbot and web grounding send data outside, and security is a key selection factor."
    },
    {
      "id": "e1-43",
      "domain": 2,
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "An operations director wants non-technical staff to create simple agents that gather data from several business systems and draft weekly reports, under central IT governance. Which offering fits?",
      "options": [
        "TPUs",
        "Cloud Vision API",
        "Gemini Enterprise",
        "Google Cloud API Library"
      ],
      "answer": [
        2
      ],
      "explanation": "Gemini Enterprise lets employees use and build agents, including no-code ones, connected to company data and governed centrally. The other options are components, not a workplace agent product."
    },
    {
      "id": "e1-44",
      "domain": 4,
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Which Google Cloud capability is MOST directly used to make sure only the finance team can call a model endpoint that processes salary data?",
      "options": [
        "Identity and Access Management (IAM)",
        "Model Garden",
        "Few-shot prompting",
        "Agent Search"
      ],
      "answer": [
        0
      ],
      "explanation": "IAM controls who can access which resources. Model Garden is a catalog, few-shot is a prompting technique, and Agent Search is a search service."
    },
    {
      "id": "e1-45",
      "domain": 4,
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "After a successful pilot, what is the BEST next step to scale gen AI across the organization?",
      "options": [
        "Roll out everywhere at once with no training",
        "Replace all staff immediately",
        "Stop measuring results",
        "Scale proven use cases with change management, training and continued monitoring"
      ],
      "answer": [
        3
      ],
      "explanation": "Scaling works best for proven use cases supported by training, change management and ongoing measurement. The other options ignore people, risk and evidence."
    }
  ]
});
