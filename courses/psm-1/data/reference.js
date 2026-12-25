/* PSM I course facts, study roadmap and reference pages. Our own writing; the Scrum Guide (CC BY-SA 4.0)
   is cited and linked, not copied. examInfo facts checked 2026-12 against the official Scrum.org page. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "PSM I",
  "name": "Professional Scrum Master I (Scrum.org)",
  "level": "Fundamental: the first of three Scrum.org Scrum Master levels (PSM I, PSM II, PSM III)",
  "status": "Current; based on the 2020 Scrum Guide (checked 2026-12)",
  "questions": "80 questions: multiple choice (one answer), multiple answer and true/false",
  "duration": "60 minutes",
  "durationNote": "That is 45 seconds per question, so speed matters. Our practice exams keep the same pace: 60 questions in 45 minutes.",
  "scoring": "Pass mark 85% (68 of 80 correct). The result is shown when you submit.",
  "passingScore": 865,
  "price": "Check the official page (it has long been listed at about 200 USD per attempt)",
  "languages": "English; check the official page for other languages",
  "delivery": "Online, unproctored, using a password bought from Scrum.org; open-book is allowed but time is tight",
  "validity": "Lifetime; no renewal fee",
  "retake": "Each attempt needs a new password; check the official page for current rules",
  "officialUrl": "https://www.scrum.org/assessments/professional-scrum-master-i-certification",
  "domains": [
    {
      "n": 1,
      "title": "Scrum Theory, Empiricism and Values",
      "weight": 20
    },
    {
      "n": 2,
      "title": "The Scrum Team and its Accountabilities",
      "weight": 18
    },
    {
      "n": 3,
      "title": "Scrum Events",
      "weight": 18
    },
    {
      "n": 4,
      "title": "Artifacts and Commitments",
      "weight": 16
    },
    {
      "n": 5,
      "title": "Done, Increments and Quality",
      "weight": 10
    },
    {
      "n": 6,
      "title": "The Scrum Master as Servant Leader and Coach",
      "weight": 12
    },
    {
      "n": 7,
      "title": "Scaling Scrum Basics",
      "weight": 6
    }
  ],
  "audience": "Scrum Masters, team leads, agile coaches, Product Owners and anyone who wants to prove a solid understanding of Scrum as the Scrum Guide defines it.",
  "notes": [
    "This is an independent study guide. It is not affiliated with, sponsored by or endorsed by Scrum.org. PSM and Professional Scrum Master are trademarks of Scrum.org.",
    "Scrum.org lists focus areas for PSM I but publishes no weights. The domain weights in this course are our own study weights, chosen to reflect how often each topic tends to matter. They are not official.",
    "The exam is based on the Scrum Guide. The Scrum Guide by Ken Schwaber and Jeff Sutherland is licensed under CC BY-SA 4.0; this course explains it in our own words and links to the original at scrumguides.org.",
    "All questions here are our own. We do not use the Scrum Open assessment or any exam dumps; practise on Scrum Open yourself as well.",
    "Prices, languages and retake rules change. Check the official page before you buy a password."
  ],
  "sources": [
    {
      "title": "Professional Scrum Master I certification (Scrum.org), checked 2026-12",
      "url": "https://www.scrum.org/assessments/professional-scrum-master-i-certification"
    },
    {
      "title": "The 2020 Scrum Guide (scrumguides.org)",
      "url": "https://scrumguides.org/scrum-guide.html"
    },
    {
      "title": "Scrum Open assessment (Scrum.org)",
      "url": "https://www.scrum.org/open-assessments/scrum-open"
    }
  ],
  "examsIntro": "Two timed practice exams, 60 questions in 45 minutes each: the same 45-second pace as the real 80-question, 60-minute exam. The domain mix follows our study weights. The app shows a score on a 100–1,000 scale; the pass line is set at 865, which equals the real exam's 85%. Aim for 90% or more before you sit the real exam.",
  "servicesTitle": "Scrum at a glance: events, artifacts and accountabilities"
};
/* Roadmap: auto = task:<ids> / quiz:<domain> / exam:<id> / quizany:weak */
window.COURSE_DATA.roadmap = [
  {
    "n": 1,
    "label": "Week",
    "title": "Domain 1 · Theory, empiricism and values (20%)",
    "hours": "4 h",
    "items": [
      {
        "id": "r1a",
        "t": "Read the Scrum Guide once, end to end",
        "link": "#reference"
      },
      {
        "id": "r1b",
        "t": "Lessons 1.1 and 1.2",
        "link": "#learn-d1",
        "auto": "task:1.1,1.2"
      },
      {
        "id": "r1c",
        "t": "Score 80%+ on the Domain 1 quiz",
        "link": "#quiz-d1",
        "auto": "quiz:d1"
      }
    ]
  },
  {
    "n": 2,
    "label": "Week",
    "title": "Domain 2 · The Scrum Team (18%)",
    "hours": "4 h",
    "items": [
      {
        "id": "r2a",
        "t": "Lessons 2.1 and 2.2",
        "link": "#learn-d2",
        "auto": "task:2.1,2.2"
      },
      {
        "id": "r2b",
        "t": "Score 80%+ on the Domain 2 quiz",
        "link": "#quiz-d2",
        "auto": "quiz:d2"
      }
    ]
  },
  {
    "n": 3,
    "label": "Week",
    "title": "Domain 3 · Scrum events (18%)",
    "hours": "4–5 h",
    "items": [
      {
        "id": "r3a",
        "t": "Lessons 3.1 and 3.2",
        "link": "#learn-d3",
        "auto": "task:3.1,3.2"
      },
      {
        "id": "r3b",
        "t": "Learn every timebox by heart",
        "link": "#reference"
      },
      {
        "id": "r3c",
        "t": "Score 80%+ on the Domain 3 quiz",
        "link": "#quiz-d3",
        "auto": "quiz:d3"
      }
    ]
  },
  {
    "n": 4,
    "label": "Week",
    "title": "Domains 4 and 5 · Artifacts, Done and quality (26%)",
    "hours": "5 h",
    "items": [
      {
        "id": "r4a",
        "t": "Lessons 4.1 and 4.2",
        "link": "#learn-d4",
        "auto": "task:4.1,4.2"
      },
      {
        "id": "r4b",
        "t": "Lessons 5.1",
        "link": "#learn-d5",
        "auto": "task:5.1"
      },
      {
        "id": "r4c",
        "t": "Score 80%+ on the Domain 4 quiz",
        "link": "#quiz-d4",
        "auto": "quiz:d4"
      },
      {
        "id": "r4d",
        "t": "Score 80%+ on the Domain 5 quiz",
        "link": "#quiz-d5",
        "auto": "quiz:d5"
      }
    ]
  },
  {
    "n": 5,
    "label": "Week",
    "title": "Domains 6 and 7 · Servant leadership and scaling (18%)",
    "hours": "4 h",
    "items": [
      {
        "id": "r5a",
        "t": "Lessons 6.1 and 6.2",
        "link": "#learn-d6",
        "auto": "task:6.1,6.2"
      },
      {
        "id": "r5b",
        "t": "Lessons 7.1",
        "link": "#learn-d7",
        "auto": "task:7.1"
      },
      {
        "id": "r5c",
        "t": "Score 80%+ on the Domain 6 quiz",
        "link": "#quiz-d6",
        "auto": "quiz:d6"
      },
      {
        "id": "r5d",
        "t": "Score 80%+ on the Domain 7 quiz",
        "link": "#quiz-d7",
        "auto": "quiz:d7"
      }
    ]
  },
  {
    "n": 6,
    "label": "Week",
    "title": "Practice exams and review",
    "hours": "4–5 h",
    "items": [
      {
        "id": "r6a",
        "t": "Run all flashcards once",
        "link": "#flashcards"
      },
      {
        "id": "r6b",
        "t": "Sit Practice Exam 1 (timed, no notes)",
        "link": "#exams",
        "auto": "exam:exam1"
      },
      {
        "id": "r6c",
        "t": "Take a weak-skills quiz on your misses",
        "link": "#review",
        "auto": "quizany:weak"
      },
      {
        "id": "r6d",
        "t": "Sit Practice Exam 2 and aim for 90%+",
        "link": "#exams",
        "auto": "exam:exam2"
      },
      {
        "id": "r6e",
        "t": "Pass the free Scrum Open assessment several times with 100%",
        "link": "#reference"
      }
    ]
  }
];
window.COURSE_DATA.resources = [
  {
    "category": "Official exam",
    "title": "Professional Scrum Master I certification (Scrum.org)",
    "url": "https://www.scrum.org/assessments/professional-scrum-master-i-certification",
    "why": "Format, price, pass mark and the focus areas. Check it before buying a password."
  },
  {
    "category": "Official exam",
    "title": "Scrum Open assessment (Scrum.org)",
    "url": "https://www.scrum.org/open-assessments/scrum-open",
    "why": "Free practice from Scrum.org in the real exam's style. Aim for 100% several times in a row."
  },
  {
    "category": "Scrum Guide",
    "title": "The 2020 Scrum Guide (English)",
    "url": "https://scrumguides.org/scrum-guide.html",
    "why": "The source of almost every exam question. Read it several times."
  },
  {
    "category": "Scrum Guide",
    "title": "The 2020 Scrum Guide (Japanese PDF)",
    "url": "https://scrumguides.org/docs/scrumguide/v2020/2020-Scrum-Guide-Japanese.pdf",
    "why": "The official Japanese translation; useful for checking terms, but the exam is in English."
  },
  {
    "category": "Scrum Guide",
    "title": "Scrum Guide revision history",
    "url": "https://scrumguides.org/revisions.html",
    "why": "What changed in 2020, so you can spot outdated advice."
  },
  {
    "category": "Scrum.org learning",
    "title": "Suggested reading for PSM I (Scrum.org)",
    "url": "https://www.scrum.org/resources/suggested-reading-professional-scrum-master",
    "why": "Scrum.org's own reading list for the exam."
  },
  {
    "category": "Scrum.org learning",
    "title": "Scrum Glossary (Scrum.org)",
    "url": "https://www.scrum.org/resources/scrum-glossary",
    "why": "Short definitions of Scrum terms."
  },
  {
    "category": "Scaling",
    "title": "The Nexus Guide (Scrum.org)",
    "url": "https://www.scrum.org/resources/online-nexus-guide",
    "why": "The basics of scaling Scrum with Nexus."
  }
];
window.COURSE_DATA.services = [
  {
    "name": "The Sprint",
    "what": "Container for all other events; fixed length of one month or less.",
    "businessUse": "Turns ideas into a Done Increment and limits risk to one Sprint.",
    "pricing": "≤ 1 month",
    "chooseWhen": "Always: a new Sprint starts right after the previous one ends.",
    "examAngle": "Only the Product Owner can cancel it; no changes that endanger the Sprint Goal; quality does not decrease.",
    "sources": [
      {
        "title": "The 2020 Scrum Guide (scrumguides.org)",
        "url": "https://scrumguides.org/scrum-guide.html"
      }
    ]
  },
  {
    "name": "Sprint Planning",
    "what": "Starts the Sprint; the whole Scrum Team answers why, what and how.",
    "businessUse": "Produces the Sprint Backlog, including the Sprint Goal.",
    "pricing": "≤ 8 h for a 1-month Sprint",
    "chooseWhen": "At the start of every Sprint.",
    "examAngle": "Developers select items and own the plan; the Sprint Goal is crafted by the whole team.",
    "sources": [
      {
        "title": "The 2020 Scrum Guide (scrumguides.org)",
        "url": "https://scrumguides.org/scrum-guide.html"
      }
    ]
  },
  {
    "name": "Daily Scrum",
    "what": "Developers inspect progress toward the Sprint Goal and adapt the plan.",
    "businessUse": "Keeps the plan current and surfaces impediments early.",
    "pricing": "15 min",
    "chooseWhen": "Every working day, same time and place.",
    "examAngle": "For Developers; any format; not a status report; PO/SM join as Developers only if working on Sprint Backlog items.",
    "sources": [
      {
        "title": "The 2020 Scrum Guide (scrumguides.org)",
        "url": "https://scrumguides.org/scrum-guide.html"
      }
    ]
  },
  {
    "name": "Sprint Review",
    "what": "Scrum Team and stakeholders inspect the outcome and decide what to do next.",
    "businessUse": "Adapts the Product Backlog based on the Increment and market changes.",
    "pricing": "≤ 4 h for a 1-month Sprint",
    "chooseWhen": "Near the end of every Sprint, before the Retrospective.",
    "examAngle": "A working session, not a demo or a release gate; only Done work is shown.",
    "sources": [
      {
        "title": "The 2020 Scrum Guide (scrumguides.org)",
        "url": "https://scrumguides.org/scrum-guide.html"
      }
    ]
  },
  {
    "name": "Sprint Retrospective",
    "what": "Scrum Team plans ways to increase quality and effectiveness.",
    "businessUse": "Improves people, interactions, processes, tools and the Definition of Done.",
    "pricing": "≤ 3 h for a 1-month Sprint",
    "chooseWhen": "Last event of every Sprint.",
    "examAngle": "Improvements may be added to the next Sprint Backlog.",
    "sources": [
      {
        "title": "The 2020 Scrum Guide (scrumguides.org)",
        "url": "https://scrumguides.org/scrum-guide.html"
      }
    ]
  },
  {
    "name": "Product Backlog",
    "what": "Emergent, ordered list of what is needed to improve the product.",
    "businessUse": "Single source of work for the Scrum Team.",
    "pricing": "Commitment: Product Goal",
    "chooseWhen": "Refined continually; ordered by the Product Owner.",
    "examAngle": "One per product, even with many teams; Developers size items.",
    "sources": [
      {
        "title": "The 2020 Scrum Guide (scrumguides.org)",
        "url": "https://scrumguides.org/scrum-guide.html"
      }
    ]
  },
  {
    "name": "Sprint Backlog",
    "what": "Sprint Goal + selected items + the Developers' plan.",
    "businessUse": "Real-time picture of the Sprint work.",
    "pricing": "Commitment: Sprint Goal",
    "chooseWhen": "Created at Sprint Planning; updated throughout the Sprint.",
    "examAngle": "Owned by the Developers; scope can be renegotiated with the PO, the goal stays fixed.",
    "sources": [
      {
        "title": "The 2020 Scrum Guide (scrumguides.org)",
        "url": "https://scrumguides.org/scrum-guide.html"
      }
    ]
  },
  {
    "name": "Increment",
    "what": "A usable, verified step toward the Product Goal.",
    "businessUse": "Delivers value and makes progress transparent.",
    "pricing": "Commitment: Definition of Done",
    "chooseWhen": "Born when an item meets the Definition of Done; several per Sprint are fine.",
    "examAngle": "Undone work goes back to the Product Backlog; release can happen before the Sprint Review.",
    "sources": [
      {
        "title": "The 2020 Scrum Guide (scrumguides.org)",
        "url": "https://scrumguides.org/scrum-guide.html"
      }
    ]
  },
  {
    "name": "Accountabilities",
    "what": "Developers, Product Owner, Scrum Master: one Scrum Team, no sub-teams.",
    "businessUse": "Clear ownership: plan and quality (Developers), value (PO), effectiveness and Scrum (SM).",
    "pricing": "Typically ≤ 10 people",
    "chooseWhen": "Every Scrum Team.",
    "examAngle": "The whole Scrum Team is accountable for a valuable, useful Increment every Sprint.",
    "sources": [
      {
        "title": "The 2020 Scrum Guide (scrumguides.org)",
        "url": "https://scrumguides.org/scrum-guide.html"
      }
    ]
  }
];
window.COURSE_DATA.glossary = [
  {
    "term": "Empiricism",
    "def": "Making decisions based on what is observed, not on detailed prediction.",
    "domain": 1
  },
  {
    "term": "Lean thinking",
    "def": "Reducing waste and focusing on the essentials.",
    "domain": 1
  },
  {
    "term": "Transparency",
    "def": "The work and the process are visible to those doing and receiving it.",
    "domain": 1
  },
  {
    "term": "Inspection",
    "def": "Frequent checking of artifacts and progress to detect problems.",
    "domain": 1
  },
  {
    "term": "Adaptation",
    "def": "Adjusting as soon as possible when something is off track.",
    "domain": 1
  },
  {
    "term": "Scrum values",
    "def": "Commitment, Focus, Openness, Respect and Courage.",
    "domain": 1
  },
  {
    "term": "Openness",
    "def": "Being open about the work and its challenges.",
    "domain": 1
  },
  {
    "term": "Focus",
    "def": "Concentrating on the work of the Sprint and its goals.",
    "domain": 1
  },
  {
    "term": "Respect",
    "def": "Treating each other as capable, independent people.",
    "domain": 1
  },
  {
    "term": "Framework",
    "def": "A minimal, purposely incomplete structure that teams fill with their own practices.",
    "domain": 1
  },
  {
    "term": "Scrum Team",
    "def": "One Product Owner, one Scrum Master and Developers; typically 10 or fewer.",
    "domain": 2
  },
  {
    "term": "Self-managing",
    "def": "The team decides who does what, when and how.",
    "domain": 2
  },
  {
    "term": "Cross-functional",
    "def": "Having all skills needed to create value each Sprint.",
    "domain": 2
  },
  {
    "term": "Developers",
    "def": "Scrum Team members who create any aspect of a usable Increment.",
    "domain": 2
  },
  {
    "term": "Product Owner",
    "def": "The one person accountable for maximizing product value.",
    "domain": 2
  },
  {
    "term": "Scrum Master",
    "def": "Accountable for establishing Scrum and the team's effectiveness.",
    "domain": 2
  },
  {
    "term": "Stakeholder",
    "def": "Someone outside the Scrum Team with an interest in the product.",
    "domain": 2
  },
  {
    "term": "Sprint",
    "def": "A fixed-length event of one month or less containing all other events.",
    "domain": 3
  },
  {
    "term": "Timebox",
    "def": "The maximum duration of an event.",
    "domain": 3
  },
  {
    "term": "Sprint Planning",
    "def": "Starts the Sprint; produces the Sprint Backlog.",
    "domain": 3
  },
  {
    "term": "Daily Scrum",
    "def": "15-minute event for Developers to inspect progress and adapt the plan.",
    "domain": 3
  },
  {
    "term": "Sprint Review",
    "def": "Working session with stakeholders to inspect the outcome and adapt the Product Backlog.",
    "domain": 3
  },
  {
    "term": "Sprint Retrospective",
    "def": "The last event of the Sprint; plans improvements to quality and effectiveness.",
    "domain": 3
  },
  {
    "term": "Product Backlog",
    "def": "Emergent, ordered list of what is needed to improve the product.",
    "domain": 4
  },
  {
    "term": "Product Goal",
    "def": "Long-term objective; commitment for the Product Backlog.",
    "domain": 4
  },
  {
    "term": "Sprint Backlog",
    "def": "Sprint Goal, selected items and the Developers' plan.",
    "domain": 4
  },
  {
    "term": "Sprint Goal",
    "def": "Single objective for the Sprint; commitment for the Sprint Backlog.",
    "domain": 4
  },
  {
    "term": "Refinement",
    "def": "Ongoing breaking down and detailing of Product Backlog items.",
    "domain": 4
  },
  {
    "term": "Velocity",
    "def": "Optional measure of work a team finishes per Sprint; not in the Scrum Guide.",
    "domain": 4
  },
  {
    "term": "Increment",
    "def": "A usable, verified step toward the Product Goal.",
    "domain": 5
  },
  {
    "term": "Definition of Done",
    "def": "Formal description of the quality an Increment must meet; commitment for the Increment.",
    "domain": 5
  },
  {
    "term": "Technical debt",
    "def": "Future cost of shortcuts taken now.",
    "domain": 5
  },
  {
    "term": "Servant leadership",
    "def": "Leading by serving the team and building its capability.",
    "domain": 6
  },
  {
    "term": "Impediment",
    "def": "A blocker the team cannot easily resolve itself.",
    "domain": 6
  },
  {
    "term": "Facilitation",
    "def": "Guiding a group process toward its goal while staying neutral on content.",
    "domain": 6
  },
  {
    "term": "Coaching",
    "def": "Helping people find their own answers through questions.",
    "domain": 6
  },
  {
    "term": "Nexus",
    "def": "Scrum.org framework for about 3–9 Scrum Teams on one product.",
    "domain": 7
  },
  {
    "term": "Integrated Increment",
    "def": "The combined, Done work of all teams in a Nexus.",
    "domain": 7
  }
];
