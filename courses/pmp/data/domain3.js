/* Domain 3: Business Environment (8%, 2021 PMP Examination Content Outline). All explanations, scenarios and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
  "id": "d3",
  "number": 3,
  "title": "Business Environment",
  "weight": 8,
  "summary": "The smallest domain, but it links the project to the organisation around it. It tests whether you keep the project compliant, make sure it delivers the benefits and value it was approved for, react to changes outside the project such as new regulations or market shifts, and help the organisation accept the change the project brings.",
  "objectives": [
    "Identify compliance requirements, build them into the work and confirm them before release.",
    "Connect deliverables to the business case and benefits, and measure value during and after the project.",
    "Assess external changes and adjust scope, backlog or plans through the right process.",
    "Support organisational change by assessing readiness, communicating the reason and addressing resistance."
  ],
  "tasks": [
    {
      "id": "3.1",
      "title": "Manage compliance and deliver benefits and value",
      "lessons": [
        {
          "id": "3.1.1",
          "skill": "Identify, plan and confirm the compliance requirements of a project.",
          "title": "Planning and managing compliance",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "Projects must comply with laws, regulations, industry standards and internal policies: data protection, safety, accessibility, financial controls, environmental rules and more. Non-compliance can mean fines, stopped work or harm to people, so compliance is **built into the work from the start**." },
            { "type": "ol", "items": [
              "**Identify** requirements early with legal, compliance and security experts.",
              "**Classify** them (for example legal, contractual, safety, data privacy) and assess the risk of not complying.",
              "**Build them in**: add them to requirements, acceptance criteria and the **definition of done**.",
              "**Confirm** compliance with audits, tests and sign-off before release.",
              "**Monitor** for changes in the rules during the project."
            ] },
            { "type": "table", "headers": ["Area", "Example"], "rows": [
              ["Data privacy", "Personal data handling, consent, retention"],
              ["Safety", "Site safety plans, protective equipment, permits"],
              ["Financial", "Audit trails and segregation of duties"],
              ["Accessibility", "Digital products usable by people with disabilities"]
            ] },
            { "type": "callout", "kind": "warning", "title": "Never trade compliance for speed", "text": "An option that skips a required approval or audit to hit a date is wrong. Raise the schedule impact instead." },
            { "type": "scenario", "situation": "Two weeks before go-live, the team finds the system stores customer IDs in a way that breaks the company's data protection policy.", "question": "What should the project manager do?", "answer": "Stop the release of the non-compliant feature, involve the compliance officer, assess options to fix it, and communicate the impact on the date to stakeholders. Releasing anyway and fixing later is not acceptable." }
          ],
          "keyTerms": [
            { "term": "Compliance", "def": "Meeting the laws, regulations, standards and policies that apply to the project and its product." },
            { "term": "Compliance audit", "def": "An independent check that the project and its deliverables meet the required rules." },
            { "term": "Regulatory requirement", "def": "A requirement imposed by law or a regulator rather than by the customer." }
          ],
          "examTips": [
            "Compliance requirements belong in acceptance criteria and the definition of done.",
            "When in doubt, involve the organisation's legal or compliance experts."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline (Business Environment Task 1)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" }
          ]
        },
        {
          "id": "3.1.2",
          "skill": "Link the project to its business case and benefits, and measure value during and after delivery.",
          "title": "Evaluating and delivering benefits and value",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "Projects exist to create **value**. Outputs (a new system) are not the goal; the **benefits** they enable (lower costs, more sales, safer work) are. The project manager keeps the work aligned with the business case and helps make benefits measurable." },
            { "type": "ul", "items": [
              "The **business case** justifies the project: problem or opportunity, options, costs, benefits and risks.",
              "The **benefits management plan** defines each benefit, how and when it is measured, and its **benefit owner**.",
              "Many benefits appear **after** the project ends; operations or the benefit owner tracks them.",
              "Agile delivers value early through incremental releases and measures it with outcome metrics or **OKRs**."
            ] },
            { "type": "table", "headers": ["Measure", "Meaning", "Preferred"], "rows": [
              ["Return on investment (ROI)", "Net benefit ÷ cost", "Higher"],
              ["Net present value (NPV)", "Today's value of future cash flows minus investment", "Higher; positive is good"],
              ["Payback period", "Time to recover the investment", "Shorter"],
              ["Internal rate of return (IRR)", "Discount rate at which NPV is zero", "Higher"]
            ] },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "If the business case no longer holds (benefits have vanished or costs exploded), the PM should raise it with the sponsor so the organisation can decide whether to continue, change or stop the project." },
            { "type": "scenario", "situation": "Halfway through, a competitor launches a free product that makes your project's expected revenue unlikely.", "question": "What should the project manager do?", "answer": "Assess the impact on the **business case** and bring the analysis to the sponsor and governance body for a decision. Continuing silently or cancelling on your own are both wrong." }
          ],
          "keyTerms": [
            { "term": "Business case", "def": "A documented economic justification for a project, used to decide whether it is worth the investment." },
            { "term": "Benefits management plan", "def": "A document describing how and when the benefits of the project will be delivered and measured." },
            { "term": "Net present value (NPV)", "def": "The present value of future cash inflows minus the present value of costs." }
          ],
          "examTips": [
            "Choose the project with the higher NPV; the number of years is already included in NPV.",
            "Benefits are often realised after closure: plan who will measure them."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline (Business Environment Task 2)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" },
            { "title": "PMI: PMBOK Guide and standards (value delivery system)", "url": "https://www.pmi.org/standards/pmbok" }
          ]
        }
      ]
    },
    {
      "id": "3.2",
      "title": "Respond to external change and support organisational change",
      "lessons": [
        {
          "id": "3.2.1",
          "skill": "Scan for external changes, assess their impact and adjust the project through the right process.",
          "title": "Responding to external business environment changes",
          "minutes": 12,
          "content": [
            { "type": "p", "text": "Projects live in a changing world: new laws, market shifts, new technology, mergers, supply problems or a pandemic. The project manager **scans the environment**, assesses impacts early and adapts the plan or backlog in a controlled way." },
            { "type": "table", "headers": ["PESTLE factor", "Example"], "rows": [
              ["Political", "Change of government priorities or trade policy"],
              ["Economic", "Inflation, exchange rates, interest rates"],
              ["Social", "Customer expectations, demographics"],
              ["Technological", "New platform, end of support for a product"],
              ["Legal", "New regulation or court ruling"],
              ["Environmental", "Climate rules, extreme weather"]
            ] },
            { "type": "ul", "items": [
              "Assess the **impact** on scope, schedule, cost, risk and benefits.",
              "Predictive: raise a **change request**. Agile: the product owner **reorders the backlog**.",
              "Update the risk register and keep stakeholders informed."
            ] },
            { "type": "callout", "kind": "note", "title": "Keep watching", "text": "Make environment scanning part of regular risk reviews, so external changes are found as risks before they become issues." },
            { "type": "scenario", "situation": "A new accessibility law will apply to your public website from next year, three months after your planned launch.", "question": "What should you do?", "answer": "Assess what the law requires and the gap in the current design, then work with the product owner or CCB to add the requirements to the backlog or scope. It is cheaper to build them in now than to retrofit later." }
          ],
          "keyTerms": [
            { "term": "PESTLE", "def": "A checklist of external factors: political, economic, social, technological, legal and environmental." },
            { "term": "Environment scanning", "def": "Regularly watching outside conditions for changes that could affect the project." },
            { "term": "Impact assessment", "def": "Analysis of how a change affects scope, schedule, cost, quality, risk and benefits." }
          ],
          "examTips": [
            "External change → assess impact first, then change control or backlog reprioritisation.",
            "A new regulation is not optional: plan to comply."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline (Business Environment Task 3)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" }
          ]
        },
        {
          "id": "3.2.2",
          "skill": "Assess organisational culture and readiness, and help people adopt the change the project brings.",
          "title": "Supporting organisational change",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "A project's output only creates value when people **use** it. Organisational change management helps people move from the current way of working to the new one. The PM works with sponsors, managers and change specialists to prepare the organisation." },
            { "type": "ul", "items": [
              "**Assess culture and readiness**: how change is usually received, who is affected and how much.",
              "**Communicate the why**: people accept change more easily when they understand the reason and the benefit to them.",
              "**Involve** the people affected early, for example as pilot users or change champions.",
              "**Train and support** users before and after go-live; reinforce the new way of working."
            ] },
            { "type": "table", "headers": ["Common model", "Idea in brief"], "rows": [
              ["ADKAR", "Awareness, desire, knowledge, ability, reinforcement for each person"],
              ["Kotter's steps", "Create urgency, build a coalition, share the vision, remove barriers, win early, anchor the change"],
              ["Satir change model", "Performance dips during chaos before people integrate the new way"]
            ] },
            { "type": "callout", "kind": "tip", "title": "Resistance", "text": "Treat resistance as information. Listen to understand the concern; often it reveals a real problem with the solution or the rollout plan." },
            { "type": "scenario", "situation": "A new scheduling system is live, but many nurses keep using paper rosters and say the system 'slows them down'.", "question": "What should the project manager do?", "answer": "Meet the nurses and their managers to understand the specific problems, fix usability issues where possible, provide targeted training and floor support, and work with leaders to reinforce the change. Forcing use without listening will deepen resistance." }
          ],
          "keyTerms": [
            { "term": "Organisational change management", "def": "A structured approach to help people and organisations move to a new way of working." },
            { "term": "Change readiness", "def": "How prepared an organisation and its people are to accept and adopt a change." },
            { "term": "Change champion", "def": "A respected person in the affected group who promotes and supports the change." }
          ],
          "examTips": [
            "Adoption problems → understand the cause, then train, support and reinforce.",
            "Organisational culture affects which approach will work."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline (Business Environment Task 4)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d3-q1", "skill": "3.1.1", "type": "single", "difficulty": "easy",
      "question": "A sprint is about to end, and a story is functionally complete but has not yet passed the required security compliance check. What is the status of the story?",
      "options": ["Done, because the functionality works", "Done, with the check moved to the next sprint", "Done if the product owner accepts the risk", "Not done, because compliance checks are part of the definition of done"],
      "answer": [3],
      "explanation": "If compliance checks are part of the definition of done, the story is not done until they pass. Moving the check to later sprints creates hidden compliance debt."
    },
    {
      "id": "d3-q2", "skill": "3.1.1", "type": "single", "difficulty": "medium",
      "question": "A sponsor asks the project manager to skip a required environmental inspection so the plant can open on schedule. What should the project manager do?",
      "options": ["Skip the inspection and schedule it after opening", "Explain that the inspection is mandatory and present the schedule impact and options", "Ask the team to vote on it", "Arrange the inspection quietly at night without telling the sponsor"],
      "answer": [1],
      "explanation": "Regulatory requirements cannot be waived for schedule reasons; the PM keeps the project compliant and presents options for the date. Skipping the inspection could lead to fines or closure."
    },
    {
      "id": "d3-q3", "skill": "3.1.2", "type": "single", "difficulty": "medium",
      "question": "Project A has an NPV of $120,000 over five years. Project B has an NPV of $95,000 over three years. Which should be chosen on financial grounds?",
      "options": ["Project A, because it has the higher NPV", "Project B, because it is shorter", "Project B, because its NPV per year is higher", "Neither; NPV cannot compare projects"],
      "answer": [0],
      "explanation": "NPV already accounts for the time value of money, so the higher NPV wins and the number of years is not used again. Dividing NPV by years double-counts time."
    },
    {
      "id": "d3-q4", "skill": "3.1.2", "type": "single", "difficulty": "medium",
      "question": "The benefits of a new customer portal, such as fewer support calls, are expected to appear six months after the project closes. Who should usually track them?",
      "options": ["The project team, which stays assigned for six months", "Nobody, because the project is closed", "The benefit owner named in the benefits management plan", "The procurement manager"],
      "answer": [2],
      "explanation": "The benefits management plan names a benefit owner, often in operations, who measures benefits after closure. Keeping the project team assigned is costly and not their role."
    },
    {
      "id": "d3-q5", "skill": "3.1.2", "type": "multi", "difficulty": "hard",
      "question": "Midway through a project, market research shows the expected benefits have fallen sharply. Which actions are appropriate? (Choose two.)",
      "options": ["Update the analysis of the business case", "Cancel the project on the project manager's own authority", "Present the findings to the sponsor and governance body for a decision", "Keep quiet to protect the team's jobs", "Speed up delivery to finish before anyone notices"],
      "answer": [0, 2],
      "explanation": "The PM reassesses the business case and brings it to the decision makers. Cancelling is the sponsor's or governance body's decision, and hiding the information breaks the honesty value."
    },
    {
      "id": "d3-q6", "skill": "3.2.1", "type": "single", "difficulty": "medium",
      "question": "On an agile project, a new law will require a consent step in the sign-up flow from next quarter. What should happen first?",
      "options": ["The developers add the step immediately in the current sprint", "The product owner, with the team, assesses the impact and orders the work in the product backlog", "The project manager files a claim against the regulator", "The team ignores it until the law takes effect"],
      "answer": [1],
      "explanation": "External changes are assessed and added to the backlog by the product owner, who orders them by value and urgency. Changing the current sprint ad hoc disrupts the sprint goal when the deadline allows normal planning."
    },
    {
      "id": "d3-q7", "skill": "3.2.1", "type": "single", "difficulty": "easy",
      "question": "A sharp rise in steel prices threatens the budget of a predictive construction project. What should the project manager do first?",
      "options": ["Use the management reserve without asking", "Stop the project", "Switch to cheaper steel without telling the client", "Assess the impact on cost, schedule and risk, and follow the change control process if baselines are affected"],
      "answer": [3],
      "explanation": "Impact assessment comes first, then formal change control if baselines change. Using management reserve needs management approval, and changing materials secretly breaks the contract and ethics."
    },
    {
      "id": "d3-q8", "skill": "3.2.2", "type": "single", "difficulty": "medium",
      "question": "Users of a new warehouse system keep returning to their old spreadsheets. What should the project manager do first?",
      "options": ["Disable access to the spreadsheets immediately", "Ask managers to discipline users who do not use the system", "Meet the users to understand why they are not using the system", "Declare the project complete because the system is live"],
      "answer": [2],
      "explanation": "Understanding the cause of resistance comes first; it may reveal usability gaps or training needs. Removing the old tools or disciplining users without listening usually increases resistance."
    },
    {
      "id": "d3-q9", "skill": "3.2.2", "type": "multi", "difficulty": "medium",
      "question": "A project will change how 600 call centre staff handle customer complaints. Which actions support the organisational change? (Choose two.)",
      "options": ["Explain clearly why the change is happening and what it means for staff", "Keep the change secret until go-live to avoid rumours", "Recruit respected staff as change champions and pilot users", "Train only the managers and let them pass it on informally", "Measure success only by whether the software was installed"],
      "answer": [0, 2],
      "explanation": "Communicating the reason and involving respected staff build understanding and acceptance. Secrecy breeds resistance, and installation alone does not show that people adopted the new way of working."
    },
    {
      "id": "d3-q10", "skill": "3.2.2", "type": "single", "difficulty": "hard",
      "question": "An organisation with a strongly hierarchical, risk-averse culture wants to adopt agile for a new programme. What should the project manager recommend?",
      "options": ["Start with a pilot team, coaching and leadership support, and expand as results show", "Switch every team to agile next Monday", "Avoid agile entirely because the culture is hierarchical", "Adopt agile terms but keep all existing approval steps unchanged"],
      "answer": [0],
      "explanation": "A pilot with coaching and leadership support respects the current culture while building evidence for the change. A sudden switch overwhelms people, and renaming without real change only creates confusion."
    }
  ]
};
