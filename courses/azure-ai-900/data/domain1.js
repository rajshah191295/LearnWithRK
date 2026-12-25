/* Domain 1 of AI-900: AI workloads and considerations. All explanations, scenarios and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d1"] = {
  id: "d1",
  number: 1,
  title: "Describe AI workloads and considerations",
  weight: 19,
  summary: "This domain checks that you can look at a business problem and name the kind of AI workload it needs: computer vision, natural language processing, document processing or generative AI. It also tests Microsoft's six principles for responsible AI, and whether you can spot which principle a design decision protects. Questions are short scenarios; the skill is matching the situation to the right workload or principle.",
  objectives: [
    "Tell computer vision, NLP, document processing and generative AI workloads apart from a short description.",
    "Recognise related workloads such as anomaly detection, knowledge mining and conversational AI.",
    "Explain what makes a generative AI workload different from a predictive one.",
    "Name Microsoft's six responsible AI principles and match a design choice to each.",
    "Spot the responsible AI risk in a scenario and suggest a fitting safeguard."
  ],
  tasks: [
    {
      id: "1.1",
      title: "Identify features of common AI workloads",
      lessons: [
        {
          id: "1.1.1",
          skill: "Identify computer vision, natural language processing and document processing workloads.",
          title: "Common AI workloads: vision, language and documents",
          minutes: 12,
          content: [
            { type: "p", text: "An **AI workload** is a type of task that software performs by learning from data instead of following hand-written rules. AI-900 expects you to read a one-line business need and name the workload behind it. Most questions come down to one question: **what is the input, and what should come out?**" },
            { type: "table", headers: ["Workload", "Typical input", "Typical output", "Example"], rows: [
              ["Computer vision", "Images or video", "Labels, locations of objects, text read from the image", "Counting cars in a car park camera feed"],
              ["Natural language processing (NLP)", "Written or spoken language", "Sentiment, key phrases, entities, translations, intents", "Sorting support emails by topic and mood"],
              ["Document processing", "Forms, invoices, receipts, contracts", "Structured fields (names, totals, dates) and tables", "Pulling the total and supplier from scanned invoices"],
              ["Generative AI", "A prompt in natural language (and sometimes images)", "New text, code or images", "Drafting a reply to a customer complaint"]
            ] },
            { type: "h", text: "Related workloads you may meet" },
            { type: "ul", items: [
              "**Anomaly detection**: spotting unusual values in a stream of data, such as a sudden spike in card payments or a sensor reading outside its normal range.",
              "**Knowledge mining**: indexing a large pile of documents so people can search them by meaning; on Azure this is the job of **Azure AI Search**.",
              "**Conversational AI**: a bot or assistant that holds a dialogue with users, often combining NLP with a knowledge source."
            ] },
            { type: "callout", kind: "exam-tip", title: "Exam tip", text: "Document processing is a special case of vision plus language: it reads text from an image **and** understands the layout so it can return named fields. If the scenario wants ‘the invoice total’ rather than ‘all the text’, think document processing, not plain OCR." },
            { type: "scenario", situation: "A city council receives thousands of photos of potholes from residents. It wants software to confirm each photo really shows a pothole and to mark where it is in the picture.", question: "Which AI workload fits?", answer: "Computer vision, specifically object detection: the input is an image and the output is a label plus a location (bounding box). NLP would only help if the residents' written descriptions were being analysed." }
          ],
          keyTerms: [
            { term: "AI workload", def: "A category of task that AI performs, such as computer vision, NLP, document processing or generative AI." },
            { term: "Computer vision", def: "AI that interprets images and video, for example to classify them, find objects or read text." },
            { term: "Natural language processing (NLP)", def: "AI that understands or produces human language in text or speech." },
            { term: "Document processing", def: "AI that extracts structured fields and tables from documents such as forms, invoices and receipts." },
            { term: "Knowledge mining", def: "Extracting and indexing information from large volumes of content so it can be searched and explored." }
          ],
          examTips: [
            "Start every workload question by naming the input (image, text, speech, document) and the output.",
            "‘Find unusual patterns in readings or transactions’ points to anomaly detection, not classification.",
            "Searching a large archive of mixed documents points to knowledge mining with Azure AI Search."
          ],
          sources: [
            { title: "What are Azure AI services?", url: "https://learn.microsoft.com/en-us/azure/ai-services/what-are-ai-services" },
            { title: "Study guide for Exam AI-900", url: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-900" }
          ]
        },
        {
          id: "1.1.2",
          skill: "Identify features of generative AI workloads.",
          title: "What makes a workload generative",
          minutes: 10,
          content: [
            { type: "p", text: "Traditional (predictive) AI **chooses or estimates**: it picks a label, a number or a location from what it learned. **Generative AI creates** new content, such as a paragraph, a summary, a piece of code or an image, in response to a **prompt** written in natural language." },
            { type: "table", headers: ["Question", "Predictive AI", "Generative AI"], rows: [
              ["What comes out?", "A class, score or number", "New text, code, images or audio"],
              ["How do users ask?", "Through fixed inputs and features", "Through a free-text prompt"],
              ["Typical model", "A model trained for one task", "A large foundation model (such as a large language model) used for many tasks"],
              ["Typical risk", "Biased or wrong predictions", "Plausible but false output (hallucination), harmful content, misuse"]
            ] },
            { type: "h", text: "Features to recognise" },
            { type: "ul", items: [
              "Works from a **prompt** and can be steered with instructions and examples.",
              "Uses **large language models (LLMs)** or image generation models trained on very large data sets.",
              "Often packaged as a **copilot** (an assistant inside an app) or an **agent** that can also take actions with tools.",
              "Output is **probabilistic**: the same prompt can give different answers, so people should review important results."
            ] },
            { type: "callout", kind: "note", title: "Grounding", text: "A generative model only knows what was in its training data. To answer from a company's own policies or products, apps add relevant documents to the prompt at run time. This is called **grounding**, and the common pattern is **retrieval-augmented generation (RAG)**. Domain 5 covers it in depth." },
            { type: "scenario", situation: "A travel agency wants staff to type ‘Write a three-day Kyoto itinerary for a family with young children’ and get a draft they can edit.", question: "Is this a predictive or generative workload?", answer: "Generative: the system must produce new text from a natural-language prompt. A predictive model could only choose from fixed categories, such as recommending one of ten existing package tours." }
          ],
          keyTerms: [
            { term: "Generative AI", def: "AI that creates new content such as text, code or images in response to a prompt." },
            { term: "Prompt", def: "The natural-language instruction or question given to a generative model." },
            { term: "Large language model (LLM)", def: "A very large model trained on huge amounts of text that can understand and generate language." },
            { term: "Copilot", def: "A generative AI assistant built into an application to help users with tasks." }
          ],
          examTips: [
            "Verbs such as write, draft, summarise, rewrite or create an image signal generative AI.",
            "Verbs such as classify, predict, detect or extract usually signal a predictive or analytic workload.",
            "If the answer must come from company data, look for grounding or RAG in the options."
          ],
          sources: [
            { title: "What is Azure OpenAI?", url: "https://learn.microsoft.com/en-us/azure/ai-services/openai/overview" }
          ]
        }
      ]
    },
    {
      id: "1.2",
      title: "Identify guiding principles for responsible AI",
      lessons: [
        {
          id: "1.2.1",
          skill: "Describe considerations for fairness, reliability and safety, and privacy and security in an AI solution.",
          title: "Fairness, reliability and safety, privacy and security",
          minutes: 12,
          content: [
            { type: "p", text: "Microsoft describes **six principles** for responsible AI: fairness, reliability and safety, privacy and security, inclusiveness, transparency, and accountability. AI-900 asks you to match a design decision or a risk to the right principle. This lesson covers the first three." },
            { type: "table", headers: ["Principle", "The question it asks", "Example safeguard"], rows: [
              ["Fairness", "Does the system treat similar people in a similar way, whatever their group?", "Test loan approval rates across age groups and genders; remove or rebalance biased training data"],
              ["Reliability and safety", "Does the system behave as intended, including in unusual conditions, and fail safely?", "Test a medical triage model on rare cases; set confidence thresholds that send uncertain cases to a person"],
              ["Privacy and security", "Is personal data protected, used only with permission and kept safe from attack?", "Collect only needed data, mask personal details, control access to training data and models"]
            ] },
            { type: "h", text: "How these principles show up in practice" },
            { type: "ul", items: [
              "**Fairness** problems usually start in the data: if past hiring decisions were biased, a model trained on them learns the bias.",
              "**Reliability and safety** need testing beyond the average case, monitoring after release and a plan for when the model is wrong.",
              "**Privacy and security** cover the whole life cycle: collecting, storing, training on and serving data, plus protecting the model itself from misuse."
            ] },
            { type: "callout", kind: "exam-tip", title: "Exam tip", text: "‘Different outcomes for different groups’ is fairness. ‘Works in fog and rain as well as sunshine’ is reliability and safety. ‘Customer data must not leak’ is privacy and security." },
            { type: "scenario", situation: "An autonomous forklift in a warehouse was tested only in daylight. Night-shift managers report it hesitates near reflective surfaces.", question: "Which principle is at stake, and what should the team do?", answer: "Reliability and safety: the system must perform safely in all the conditions it will meet. The team should test in night-time and reflective conditions, add a safe-stop behaviour and monitor incidents. Fairness is not the issue because no group of people is being treated differently." }
          ],
          keyTerms: [
            { term: "Fairness", def: "AI systems should treat all people fairly and not favour or disadvantage groups." },
            { term: "Reliability and safety", def: "AI systems should perform reliably and safely, including in unexpected conditions." },
            { term: "Privacy and security", def: "AI systems should protect personal data and resist attacks." },
            { term: "Bias", def: "A systematic error that makes a model favour some outcomes or groups over others." }
          ],
          examTips: [
            "Bias in training data is the classic fairness trigger.",
            "Edge cases, failure modes and safe fallbacks belong to reliability and safety.",
            "Consent, data minimisation and access control belong to privacy and security."
          ],
          sources: [
            { title: "Microsoft responsible AI principles", url: "https://www.microsoft.com/en-us/ai/responsible-ai" },
            { title: "What is responsible AI? (Azure Machine Learning)", url: "https://learn.microsoft.com/en-us/azure/machine-learning/concept-responsible-ai" }
          ]
        },
        {
          id: "1.2.2",
          skill: "Describe considerations for inclusiveness, transparency and accountability in an AI solution.",
          title: "Inclusiveness, transparency and accountability",
          minutes: 11,
          content: [
            { type: "p", text: "The other three principles are about **who can use the system**, **whether people understand it**, and **who answers for it**." },
            { type: "table", headers: ["Principle", "The question it asks", "Example safeguard"], rows: [
              ["Inclusiveness", "Can everyone use and benefit from it, including people with disabilities or different languages and backgrounds?", "Offer speech and text input, support screen readers, test with diverse users"],
              ["Transparency", "Do people know they are dealing with AI, and can they understand how it reaches its outputs and where its limits are?", "Label AI-generated content, explain the main factors behind a decision, publish known limitations"],
              ["Accountability", "Are named people responsible for how the system is designed, deployed and governed?", "An AI review board, human sign-off for high-impact decisions, audit logs"]
            ] },
            { type: "h", text: "Telling them apart" },
            { type: "ul", items: [
              "**Inclusiveness** is about reach: designing so nobody is shut out.",
              "**Transparency** is about understanding: explaining what the system does, how and with what limits.",
              "**Accountability** is about ownership: people, not the algorithm, remain responsible, and there is governance to back that up."
            ] },
            { type: "callout", kind: "tip", title: "Memory aid", text: "Fairness and inclusiveness both involve groups of people. Fairness asks whether the **outcomes** are even; inclusiveness asks whether the **experience** is open to everyone." },
            { type: "scenario", situation: "A bank's loan model declines an applicant. The applicant asks why, and the branch cannot say.", question: "Which principle has been neglected?", answer: "Transparency: people affected by an AI decision should be able to get an understandable explanation of the main factors. Accountability would be the answer if the issue were that no one owns or reviews the model's decisions." }
          ],
          keyTerms: [
            { term: "Inclusiveness", def: "AI systems should empower everyone and engage people of all abilities and backgrounds." },
            { term: "Transparency", def: "AI systems should be understandable: people should know they are using AI and how it reaches results." },
            { term: "Accountability", def: "People who design and deploy AI systems are responsible for how they operate." },
            { term: "Human in the loop", def: "A design where a person reviews or approves AI outputs before they take effect." }
          ],
          examTips: [
            "Accessibility features (captions, speech input, screen readers) point to inclusiveness.",
            "Explaining a decision or disclosing that content is AI-generated points to transparency.",
            "Governance boards, sign-off and audit trails point to accountability."
          ],
          sources: [
            { title: "Microsoft responsible AI principles", url: "https://www.microsoft.com/en-us/ai/responsible-ai" }
          ]
        }
      ]
    }
  ],
  quiz: [
    { id: "d1-q1", skill: "1.1.1", type: "single", difficulty: "easy",
      question: "A supermarket wants to read the shelf cameras and flag gaps where products have run out. Which AI workload is this?",
      options: ["Natural language processing", "Computer vision", "Anomaly detection on sales data", "Generative AI"],
      answer: [1],
      explanation: "The input is camera images and the output is the location of empty spaces, which is computer vision. Anomaly detection on sales data might hint at stock problems indirectly, but it does not look at the shelves at all." },
    { id: "d1-q2", skill: "1.1.1", type: "single", difficulty: "medium",
      question: "An accounts team scans 5,000 supplier invoices a month and wants the supplier name, invoice date and total entered into its finance system automatically. Which workload fits best?",
      options: ["Knowledge mining", "Image classification", "Speech recognition", "Document processing"],
      answer: [3],
      explanation: "Document processing reads the text and understands the layout so it can return named fields such as total and date. Image classification would only label each scan (for example ‘invoice’) without extracting any values." },
    { id: "d1-q3", skill: "1.1.1", type: "multi", difficulty: "medium",
      question: "Which two scenarios are natural language processing workloads? (Choose two.)",
      options: ["Detecting whether hotel reviews are positive or negative", "Counting people entering a stadium from video", "Finding the main topics in customer emails", "Spotting unusual vibration readings in a pump", "Creating a product image from a description"],
      answer: [0, 2],
      explanation: "Sentiment detection and topic or key phrase extraction both analyse written language, so they are NLP. Counting people in video is computer vision, unusual readings are anomaly detection, and creating an image is generative AI." },
    { id: "d1-q4", skill: "1.1.1", type: "single", difficulty: "medium",
      question: "A law firm has 20 years of case files in mixed formats and wants lawyers to search them by meaning and see linked people and places. Which workload is this?",
      options: ["Knowledge mining", "Object detection", "Conversational language understanding", "Regression"],
      answer: [0],
      explanation: "Knowledge mining extracts information from large volumes of content and builds a searchable index, which Azure AI Search provides. Conversational language understanding detects intents in short user utterances; it does not index an archive." },
    { id: "d1-q5", skill: "1.1.2", type: "single", difficulty: "easy",
      question: "Which request describes a generative AI workload?",
      options: ["Predict next month's electricity use for each store", "Label each photo as ‘cat’ or ‘dog’", "Draft a polite email declining a meeting, based on a few bullet points", "Flag credit card payments that look unusual"],
      answer: [2],
      explanation: "Drafting an email creates new text from a prompt, which is generative AI. Predicting electricity use is regression: it estimates a number but does not create content." },
    { id: "d1-q6", skill: "1.1.2", type: "multi", difficulty: "medium",
      question: "Which two statements describe features of generative AI workloads? (Choose two.)",
      options: ["Users interact through natural-language prompts", "The output is always identical for the same input", "They can produce plausible but incorrect content", "They need a separate model trained for every single task", "They can only output numbers"],
      answer: [0, 2],
      explanation: "Generative models are driven by prompts and can hallucinate, producing confident but false content. Their output is probabilistic, so the same prompt can give different answers, and one foundation model can handle many tasks." },
    { id: "d1-q7", skill: "1.1.2", type: "single", difficulty: "hard",
      question: "An insurer's chat assistant answers policy questions well in general but invents details about the insurer's own policy wording. What should the team add?",
      options: ["A clustering model to group customers", "Grounding the prompts with the relevant policy documents at run time", "A larger image generation model", "A higher randomness setting so answers vary more"],
      answer: [1],
      explanation: "Grounding (often through retrieval-augmented generation) supplies the model with the insurer's own documents so answers are based on them. Raising randomness would make made-up details more likely, not less." },
    { id: "d1-q8", skill: "1.2.1", type: "single", difficulty: "easy",
      question: "A recruitment model ranks candidates from one university much higher than equally qualified candidates from others, because past hires came mostly from there. Which responsible AI principle is affected?",
      options: ["Transparency", "Inclusiveness", "Fairness", "Privacy and security"],
      answer: [2],
      explanation: "Treating similar candidates differently because of a biased history is a fairness problem. Inclusiveness is tempting because groups are involved, but it is about whether people can access and use the system, not about uneven outcomes." },
    { id: "d1-q9", skill: "1.2.1", type: "single", difficulty: "medium",
      question: "A hospital requires its diagnostic model to pass tests on rare conditions and to pass any low-confidence case to a doctor. Which principle does this mainly support?",
      options: ["Reliability and safety", "Accountability", "Fairness", "Inclusiveness"],
      answer: [0],
      explanation: "Testing edge cases and failing safely to a human are reliability and safety measures. Accountability is about who is responsible and how the system is governed; the doctor review here exists mainly to keep patients safe when the model is unsure." },
    { id: "d1-q10", skill: "1.2.1", type: "multi", difficulty: "medium",
      question: "A retailer is building a model from loyalty-card data. Which two actions support privacy and security? (Choose two.)",
      options: ["Removing names and contact details that the model does not need", "Publishing the model's accuracy on the website", "Restricting who can access the training data", "Adding a screen-reader-friendly interface", "Creating an AI ethics committee"],
      answer: [0, 2],
      explanation: "Data minimisation and access control protect personal data, which is privacy and security. Publishing accuracy supports transparency, screen-reader support supports inclusiveness, and an ethics committee supports accountability." },
    { id: "d1-q11", skill: "1.2.2", type: "single", difficulty: "medium",
      question: "A public-service chatbot adds speech input and output so that people with low vision or limited literacy can use it. Which principle does this support?",
      options: ["Transparency", "Reliability and safety", "Accountability", "Inclusiveness"],
      answer: [3],
      explanation: "Designing so people of all abilities can use the service is inclusiveness. Transparency would involve telling users they are talking to AI and explaining its limits, which is a different goal." },
    { id: "d1-q12", skill: "1.2.2", type: "multi", difficulty: "hard",
      question: "Match the safeguards to the principles. Which two safeguards mainly support accountability? (Choose two.)",
      options: ["Labelling every AI-generated answer as AI-generated", "Naming an owner who must sign off model changes", "Testing the model with users who speak different languages", "Keeping audit logs of automated decisions for review", "Encrypting the training data"],
      answer: [1, 3],
      explanation: "A named owner with sign-off and reviewable audit logs make people answerable for the system, which is accountability. Labelling AI-generated content is transparency, multilingual testing is inclusiveness, and encryption is privacy and security." }
  ]
};
