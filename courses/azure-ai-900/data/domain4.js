/* Domain 4 of AI-900: natural language processing workloads on Azure. Our own writing throughout. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d4"] = {
  id: "d4",
  number: 4,
  title: "Describe features of natural language processing (NLP) workloads on Azure",
  weight: 19,
  summary: "This domain covers the everyday NLP tasks: key phrase extraction, entity recognition, sentiment analysis, language modelling, speech recognition and synthesis, and translation. It then maps them to Azure AI Language, Azure AI Speech and Azure AI Translator. Most questions describe a text or speech need and ask which feature or service meets it.",
  objectives: [
    "Match key phrase extraction, entity recognition and sentiment analysis to business needs.",
    "Describe language modelling, intents and entities in conversational apps, and question answering.",
    "Explain speech recognition, speech synthesis and translation.",
    "Describe the capabilities of Azure AI Language.",
    "Describe the capabilities of Azure AI Speech and Azure AI Translator."
  ],
  tasks: [
    {
      id: "4.1",
      title: "Identify features of common NLP workload scenarios",
      lessons: [
        {
          id: "4.1.1",
          skill: "Identify features and uses for key phrase extraction, entity recognition and sentiment analysis.",
          title: "Key phrases, entities and sentiment",
          minutes: 12,
          content: [
            { type: "p", text: "Many NLP questions are about **analysing text that already exists**: reviews, emails, tickets, articles. Three classic tasks pull different kinds of meaning out of the same text." },
            { type: "table", headers: ["Task", "What it returns", "Example on ‘The Osaka hotel staff were wonderful, but checkout took 40 minutes.’"], rows: [
              ["Key phrase extraction", "The main talking points", "‘Osaka hotel staff’, ‘checkout’"],
              ["Entity recognition (NER)", "Named things with a category, such as person, location, organisation, date, quantity", "Osaka (location), 40 minutes (quantity / duration)"],
              ["Sentiment analysis", "Positive, negative, neutral or mixed, with confidence scores", "Mixed: positive about staff, negative about checkout"]
            ] },
            { type: "h", text: "Related text analysis features" },
            { type: "ul", items: [
              "**Opinion mining** links sentiment to specific aspects, such as ‘staff’ (positive) and ‘checkout’ (negative).",
              "**PII detection** finds personal information such as phone numbers or email addresses so it can be masked.",
              "**Language detection** works out which language a text is written in.",
              "**Entity linking** connects an entity to a reference entry so ‘Mercury’ the planet is not confused with Mercury the element."
            ] },
            { type: "callout", kind: "exam-tip", title: "Exam tip", text: "‘Main topics’ or ‘talking points’ = key phrases. ‘People, places, dates, organisations’ = entities. ‘How customers feel’ = sentiment." },
            { type: "scenario", situation: "A call centre wants to scan chat transcripts and remove customers' card numbers and phone numbers before storing them for training.", question: "Which feature should it use?", answer: "PII detection, which finds personal information and can return a redacted version of the text. Key phrase extraction finds main topics and would not reliably catch every phone number." }
          ],
          keyTerms: [
            { term: "Key phrase extraction", def: "Finding the main talking points in a text." },
            { term: "Named entity recognition (NER)", def: "Finding named things in text and classifying them, such as people, places and dates." },
            { term: "Sentiment analysis", def: "Judging whether text expresses a positive, negative, neutral or mixed opinion." },
            { term: "PII detection", def: "Finding personally identifiable information in text so it can be protected or removed." }
          ],
          examTips: [
            "Sentiment returns labels with confidence scores, at document and sentence level.",
            "Opinion mining ties sentiment to specific aspects of a product or service.",
            "Masking personal details points to PII detection, not entity recognition in general."
          ],
          sources: [
            { title: "What is Azure AI Language?", url: "https://learn.microsoft.com/en-us/azure/ai-services/language-service/overview" }
          ]
        },
        {
          id: "4.1.2",
          skill: "Identify features and uses for language modeling, including conversational language understanding and question answering.",
          title: "Language modelling and conversational apps",
          minutes: 12,
          content: [
            { type: "p", text: "A **language model** learns how words relate to each other so it can understand or predict text. In AI-900 this idea appears in two ways: training a model to understand what users **want** in a conversational app, and the large language models behind generative AI (Domain 5)." },
            { type: "h", text: "Conversational language understanding" },
            { type: "table", headers: ["Term", "Meaning", "Example"], rows: [
              ["Utterance", "Something a user says or types", "‘Book me a table for four on Friday’"],
              ["Intent", "The goal behind the utterance", "BookTable"],
              ["Entity", "A detail needed to act on the intent", "4 (party size), Friday (date)"]
            ] },
            { type: "p", text: "You train such a model by giving it example utterances for each intent and labelling the entities in them. The app then predicts the intent and entities for new utterances and acts on them, for example by calling a booking system." },
            { type: "ul", items: [
              "**Question answering** returns answers from a knowledge base of question-and-answer pairs, such as an FAQ page, so a bot can answer common questions.",
              "**Summarisation** condenses long documents or conversations into the key points.",
              "Conversational apps often combine understanding (what does the user want?) with question answering (what is the answer?)."
            ] },
            { type: "callout", kind: "tip", title: "Intent vs entity", text: "The intent is the **verb** of the request (what to do); entities are the **details** (who, what, when, how many)." },
            { type: "scenario", situation: "A smart-home app must react to commands such as ‘turn the kitchen lights off’ and ‘set the heating to 21 degrees’.", question: "What should the model identify in each command?", answer: "The intent (TurnOff, SetTemperature) and the entities (kitchen lights; heating, 21 degrees). Sentiment analysis would only say how the user feels, which does not tell the app what to do." }
          ],
          keyTerms: [
            { term: "Language model", def: "A model that learns patterns in language to understand or generate text." },
            { term: "Utterance", def: "A phrase a user says or types to an app." },
            { term: "Intent", def: "The purpose or goal expressed by an utterance." },
            { term: "Entity (in conversational apps)", def: "A specific detail in an utterance that the app needs, such as a date or place." },
            { term: "Question answering", def: "Returning the best answer from a knowledge base of question-and-answer pairs." }
          ],
          examTips: [
            "Commands to act on = conversational language understanding (intents and entities).",
            "Answering FAQs from existing content = question answering.",
            "‘None’ is a useful intent for utterances the app should not act on."
          ],
          sources: [
            { title: "What is conversational language understanding?", url: "https://learn.microsoft.com/en-us/azure/ai-services/language-service/conversational-language-understanding/overview" },
            { title: "What is question answering?", url: "https://learn.microsoft.com/en-us/azure/ai-services/language-service/question-answering/overview" }
          ]
        },
        {
          id: "4.1.3",
          skill: "Identify features and uses for speech recognition and synthesis, and for translation.",
          title: "Speech recognition, speech synthesis and translation",
          minutes: 11,
          content: [
            { type: "p", text: "Speech AI works in two directions. **Speech recognition** (speech to text) turns spoken audio into text. **Speech synthesis** (text to speech) turns text into natural-sounding spoken audio. **Translation** converts text or speech from one language to another." },
            { type: "table", headers: ["Capability", "Input → output", "Example"], rows: [
              ["Speech recognition", "Audio → text", "Live captions for a webinar; transcribing doctor's notes"],
              ["Speech synthesis", "Text → audio", "Reading out bus stops; a voice for a virtual assistant"],
              ["Text translation", "Text in language A → text in language B", "Translating product descriptions"],
              ["Speech translation", "Speech in language A → text or speech in language B", "A live translated conversation at a hotel desk"]
            ] },
            { type: "h", text: "Things that affect quality" },
            { type: "ul", items: [
              "Background noise, accents and specialist vocabulary affect recognition; custom models trained on your own audio or terms can help.",
              "Synthesis voices differ in language, style and gender of voice; neural voices sound most natural.",
              "Translation can be literal or adapted to a domain's terminology with custom training."
            ] },
            { type: "callout", kind: "exam-tip", title: "Exam tip", text: "Captions and transcripts = speech recognition. Reading text aloud = speech synthesis. Do not mix them up: the direction of the conversion is the whole question." },
            { type: "scenario", situation: "A railway wants announcements typed by staff to be spoken in a natural voice on every platform.", question: "Which capability is needed?", answer: "Speech synthesis (text to speech). Speech recognition goes the other way, turning spoken words into text." }
          ],
          keyTerms: [
            { term: "Speech recognition", def: "Converting spoken audio into text (speech to text)." },
            { term: "Speech synthesis", def: "Converting text into spoken audio (text to speech)." },
            { term: "Speech translation", def: "Recognising speech in one language and outputting text or speech in another." },
            { term: "Neural voice", def: "A synthetic voice produced by deep learning that sounds close to human speech." }
          ],
          examTips: [
            "Watch the direction: audio-to-text is recognition, text-to-audio is synthesis.",
            "Live multilingual conversation points to speech translation.",
            "Custom models help with jargon and noisy environments."
          ],
          sources: [
            { title: "What is the Speech service?", url: "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/overview" }
          ]
        }
      ]
    },
    {
      id: "4.2",
      title: "Identify Azure tools and services for NLP workloads",
      lessons: [
        {
          id: "4.2.1",
          skill: "Describe capabilities of the Azure AI Language service.",
          title: "Azure AI Language capabilities",
          minutes: 11,
          content: [
            { type: "p", text: "**Azure AI Language** brings Azure's text-understanding features together in one service. Some features are **prebuilt** and work straight away; others are **customisable**, trained with your own examples." },
            { type: "table", headers: ["Prebuilt features", "Customisable features"], rows: [
              ["Sentiment analysis and opinion mining", "Conversational language understanding (CLU): your own intents and entities"],
              ["Key phrase extraction", "Custom question answering: your own knowledge base"],
              ["Named entity recognition and entity linking", "Custom text classification: your own document categories"],
              ["PII detection", "Custom named entity recognition: your own entity types"],
              ["Language detection and summarisation", ""]
            ] },
            { type: "h", text: "Older names you may still see" },
            { type: "ul", items: [
              "**Language Understanding (LUIS)** has been retired; its role is filled by **conversational language understanding** in Azure AI Language.",
              "**QnA Maker** has been retired; its role is filled by **custom question answering** in Azure AI Language.",
              "Text Analytics features are now part of Azure AI Language."
            ] },
            { type: "callout", kind: "tip", title: "Bots", text: "Azure AI Language provides the understanding. To deliver a bot across channels such as web chat or Microsoft Teams, it is commonly combined with **Azure AI Bot Service**." },
            { type: "scenario", situation: "A software company wants its support bot to answer common questions using the existing FAQ pages and product manuals.", question: "Which Azure AI Language feature fits?", answer: "Custom question answering, which builds a knowledge base from existing FAQ content and returns the best answer. Conversational language understanding detects intents for actions; it does not store answers." }
          ],
          keyTerms: [
            { term: "Azure AI Language", def: "An Azure AI service for understanding and analysing text, with prebuilt and custom features." },
            { term: "Conversational language understanding (CLU)", def: "An Azure AI Language feature for predicting intents and entities in user utterances; the successor to LUIS." },
            { term: "Custom question answering", def: "An Azure AI Language feature that answers questions from a knowledge base you build; the successor to QnA Maker." },
            { term: "Custom text classification", def: "Training a model to sort documents into your own categories." }
          ],
          examTips: [
            "Sentiment, key phrases, entities, PII, language detection and summarisation are all Azure AI Language.",
            "CLU replaced LUIS; custom question answering replaced QnA Maker.",
            "Sorting documents into your own categories = custom text classification."
          ],
          sources: [
            { title: "What is Azure AI Language?", url: "https://learn.microsoft.com/en-us/azure/ai-services/language-service/overview" }
          ]
        },
        {
          id: "4.2.2",
          skill: "Describe capabilities of the Azure AI Speech service and of Azure AI Translator.",
          title: "Azure AI Speech and Azure AI Translator",
          minutes: 11,
          content: [
            { type: "p", text: "**Azure AI Speech** handles spoken language; **Azure AI Translator** handles text translation. Knowing which does what is a reliable source of exam points." },
            { type: "table", headers: ["Service", "Capability", "Use"], rows: [
              ["Azure AI Speech", "Speech to text", "Real-time captions, call transcription, batch transcription of recordings"],
              ["Azure AI Speech", "Text to speech", "Natural neural voices; custom voices with appropriate approval"],
              ["Azure AI Speech", "Speech translation", "Translate spoken audio into text or speech in other languages"],
              ["Azure AI Speech", "Speaker recognition", "Verify or identify who is speaking from their voice"],
              ["Azure AI Translator", "Text translation", "Translate text between many languages in real time"],
              ["Azure AI Translator", "Document translation", "Translate whole documents while keeping their formatting"],
              ["Azure AI Translator", "Custom translator", "Train translation for your industry's terminology"]
            ] },
            { type: "h", text: "How to choose" },
            { type: "ul", items: [
              "If the **input or output is audio**, the answer is Azure AI Speech, including speech translation.",
              "If both sides are **text**, the answer is Azure AI Translator.",
              "Speech Synthesis Markup Language (SSML) lets you fine-tune pronunciation, pauses and speaking style in text to speech."
            ] },
            { type: "callout", kind: "warning", title: "Trap", text: "Translating a **spoken** conversation is Azure AI Speech (speech translation), not Azure AI Translator, even though both translate." },
            { type: "scenario", situation: "A law firm must translate 300 Word contracts into Spanish and keep their layout, headings and tables.", question: "Which service and feature?", answer: "Azure AI Translator's document translation, which translates whole files while preserving formatting. Azure AI Speech is for audio, so it does not fit." }
          ],
          keyTerms: [
            { term: "Azure AI Speech", def: "An Azure AI service for speech to text, text to speech, speech translation and speaker recognition." },
            { term: "Azure AI Translator", def: "An Azure AI service for translating text and documents between languages." },
            { term: "Document translation", def: "Translating whole documents while keeping their structure and formatting." },
            { term: "SSML", def: "Speech Synthesis Markup Language, used to control how text to speech sounds." }
          ],
          examTips: [
            "Audio anywhere in the scenario = Azure AI Speech.",
            "Text in, text out in another language = Azure AI Translator.",
            "Industry terminology in translations = custom translator."
          ],
          sources: [
            { title: "What is the Speech service?", url: "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/overview" },
            { title: "What is Azure AI Translator?", url: "https://learn.microsoft.com/en-us/azure/ai-services/translator/translator-overview" }
          ]
        }
      ]
    }
  ],
  quiz: [
    { id: "d4-q1", skill: "4.1.1", type: "single", difficulty: "easy",
      question: "A restaurant chain wants to know whether online reviews are positive or negative. Which NLP task fits?",
      options: ["Key phrase extraction", "Entity recognition", "Speech synthesis", "Sentiment analysis"],
      answer: [3],
      explanation: "Sentiment analysis judges whether text is positive, negative, neutral or mixed. Key phrase extraction lists the topics people mention but not how they feel about them." },
    { id: "d4-q2", skill: "4.1.1", type: "single", difficulty: "medium",
      question: "A news agency wants to tag each article with the people, organisations and places it mentions. Which task fits?",
      options: ["Named entity recognition", "Sentiment analysis", "Language detection", "Speech recognition"],
      answer: [0],
      explanation: "Named entity recognition finds named things and classifies them as people, organisations, locations and so on. Language detection only identifies which language the article is in." },
    { id: "d4-q3", skill: "4.1.1", type: "multi", difficulty: "medium",
      question: "A product team analyses survey comments. Which two features help it find what customers talk about most and how they feel about each aspect? (Choose two.)",
      options: ["Key phrase extraction", "Speech synthesis", "Opinion mining", "Document translation", "Facial analysis"],
      answer: [0, 2],
      explanation: "Key phrase extraction surfaces the main topics, and opinion mining links sentiment to specific aspects. Speech synthesis, document translation and facial analysis do not analyse what the comments say." },
    { id: "d4-q4", skill: "4.1.2", type: "single", difficulty: "medium",
      question: "In the utterance ‘Move my dentist appointment to next Tuesday’, what is ‘next Tuesday’?",
      options: ["The intent", "An entity", "A key phrase score", "A label for sentiment"],
      answer: [1],
      explanation: "‘Next Tuesday’ is a detail the app needs (a date), which is an entity. The intent is the goal, something like RescheduleAppointment." },
    { id: "d4-q5", skill: "4.1.2", type: "single", difficulty: "easy",
      question: "A university wants a bot that answers common student questions from its existing FAQ pages. Which capability fits best?",
      options: ["Speaker recognition", "Object detection", "Question answering", "Sentiment analysis"],
      answer: [2],
      explanation: "Question answering returns answers from a knowledge base built from existing FAQ content. Sentiment analysis could tell how students feel but cannot answer their questions." },
    { id: "d4-q6", skill: "4.1.2", type: "multi", difficulty: "hard",
      question: "A team is training a conversational language understanding model for a pizza-ordering bot. Which two things must it provide? (Choose two.)",
      options: ["Example utterances for each intent", "Photos of pizzas", "Labelled entities, such as size and topping, in the examples", "Audio recordings of a voice actor", "A translation glossary"],
      answer: [0, 2],
      explanation: "A conversational language understanding model learns from example utterances for each intent with the entities labelled. Photos, voice recordings and glossaries belong to vision, speech and translation work, not to training intents." },
    { id: "d4-q7", skill: "4.1.3", type: "single", difficulty: "easy",
      question: "A conference wants live captions on screen while speakers talk. Which capability is required?",
      options: ["Speech synthesis", "Speech recognition", "Text translation", "Key phrase extraction"],
      answer: [1],
      explanation: "Turning spoken audio into on-screen text is speech recognition. Speech synthesis goes the other way, turning text into audio." },
    { id: "d4-q8", skill: "4.1.3", type: "single", difficulty: "medium",
      question: "A museum audio guide must read exhibit descriptions aloud in a natural voice. Which capability is required?",
      options: ["Speech recognition", "Language detection", "Speech synthesis", "Entity linking"],
      answer: [2],
      explanation: "Reading text aloud is speech synthesis (text to speech). Speech recognition converts audio into text, which is the opposite direction." },
    { id: "d4-q9", skill: "4.2.1", type: "single", difficulty: "medium",
      question: "A company's old chatbot used Language Understanding (LUIS) to detect user intents. Which Azure AI Language feature replaces it?",
      options: ["Custom text classification", "Custom question answering", "Document translation", "Conversational language understanding"],
      answer: [3],
      explanation: "Conversational language understanding is the successor to LUIS for predicting intents and entities. Custom question answering replaced QnA Maker, which answered FAQs rather than detecting intents." },
    { id: "d4-q10", skill: "4.2.1", type: "single", difficulty: "hard",
      question: "An insurer wants to sort incoming claim letters into its own five claim categories using examples it has already sorted. Which feature fits?",
      options: ["Custom text classification in Azure AI Language", "Prebuilt key phrase extraction", "Speech to text", "Azure AI Vision tags"],
      answer: [0],
      explanation: "Custom text classification learns your own categories from labelled examples. Prebuilt key phrase extraction lists topics but does not assign documents to the insurer's categories." },
    { id: "d4-q11", skill: "4.2.2", type: "multi", difficulty: "medium",
      question: "Which two needs are met by Azure AI Speech rather than Azure AI Translator? (Choose two.)",
      options: ["Translating a live spoken conversation between a guest and a receptionist", "Translating a folder of PDF manuals while keeping layout", "Transcribing recorded customer calls", "Translating website text in real time", "Training translations on industry terminology"],
      answer: [0, 2],
      explanation: "Spoken input means Azure AI Speech: speech translation for the live conversation and speech to text for the call recordings. The PDF, website text and terminology needs are text translation tasks for Azure AI Translator." },
    { id: "d4-q12", skill: "4.2.2", type: "single", difficulty: "medium",
      question: "An engineering firm finds that general translations mistranslate its technical terms. What should it use?",
      options: ["Speaker recognition", "Custom translator in Azure AI Translator", "Sentiment analysis", "Text to speech"],
      answer: [1],
      explanation: "Custom translator trains translation on your own terminology and example translations. Text to speech only reads text aloud and does nothing to improve translations." }
  ]
};
