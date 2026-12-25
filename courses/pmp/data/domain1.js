/* Domain 1: People (42%, 2021 PMP Examination Content Outline). All explanations, scenarios and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d1"] = {
  "id": "d1",
  "number": 1,
  "title": "People",
  "weight": 42,
  "summary": "The people side of leading projects: building and leading a team, resolving conflict, engaging stakeholders, negotiating, removing blockers and developing team members. Questions are situational and mix predictive, agile and hybrid settings. The best answer is usually the one where the project manager acts as a servant leader: talks to the people involved first, uses the team's own agreements, and escalates only what is truly outside the team's control.",
  "objectives": [
    "Choose a leadership style that fits the team's maturity and the project approach.",
    "Build a team with a charter, ground rules and clear roles, and guide it through the stages of team development.",
    "Resolve conflict with the right technique, and engage stakeholders according to their power, interest and current attitude.",
    "Negotiate agreements and build a shared understanding of the vision and of 'done'.",
    "Support team performance with feedback, training, mentoring and emotional intelligence, including on virtual teams."
  ],
  "tasks": [
    {
      "id": "1.1",
      "title": "Lead, build and empower the team",
      "lessons": [
        {
          "id": "1.1.1",
          "skill": "Choose a leadership style that fits the team and approach, and act as a servant leader.",
          "title": "Servant leadership and leadership styles",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "On the PMP exam the project manager is a **leader first and a controller second**. In agile settings the role is often described as **servant leadership**: you serve the team so the team can deliver, instead of directing every task. In predictive settings you still plan and track, but the same mindset applies: listen, support, remove obstacles and protect the team's focus." },
            { "type": "h", "text": "What a servant leader does" },
            { "type": "ul", "items": [
              "**Shields the team** from interruptions and outside pressure, such as managers who go straight to developers with new work.",
              "**Removes impediments** the team cannot remove itself.",
              "**Coaches** rather than commands: asks questions that help the team find its own answer.",
              "**Shares information** openly and builds trust and psychological safety."
            ] },
            { "type": "table", "headers": ["Style", "When it fits"], "rows": [
              ["Directing / autocratic", "Crisis or safety issue, or a brand-new team that needs clear direction"],
              ["Coaching", "Willing team members who are still building skills"],
              ["Supporting / participative", "Capable people who need encouragement and involvement in decisions"],
              ["Delegating / laissez-faire", "An experienced, self-organising team"],
              ["Transformational", "Change efforts that need vision and inspiration"]
            ] },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "**Situational leadership** means the style follows the team's maturity. If the question describes a new, unsure team, a directive or coaching answer can be right; for a mature agile team, the answer that lets the team decide is usually best." },
            { "type": "scenario", "situation": "A senior manager keeps asking two developers on your agile team to fix urgent requests from her department, and the team misses its iteration goal.", "question": "What should the project manager do?", "answer": "Act as a servant leader: speak with the manager, explain the impact, and route her requests through the **product owner** so they are prioritised in the backlog. Telling the developers to refuse, or simply absorbing the work, does not fix the cause." }
          ],
          "keyTerms": [
            { "term": "Servant leadership", "def": "A leadership approach that puts the team's needs first: removing obstacles, coaching and shielding the team so it can deliver." },
            { "term": "Situational leadership", "def": "Adapting the leadership style to the competence and commitment of the people being led." },
            { "term": "Psychological safety", "def": "A shared belief that team members can speak up, admit mistakes or disagree without punishment." }
          ],
          "examTips": [
            "Prefer answers where the PM talks with people and supports the team over answers that blame, order or escalate at once.",
            "\"Protect the team from distraction\" is a classic servant-leader move."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline (People domain)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" },
            { "title": "Manifesto for Agile Software Development", "url": "https://agilemanifesto.org/" }
          ]
        },
        {
          "id": "1.1.2",
          "skill": "Build a team with a charter, ground rules and clear roles, and guide it through the stages of development.",
          "title": "Building a high-performing team",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "A team does not become high-performing by being named. The project manager **assesses the skills needed**, recruits or requests people, sets up shared agreements, and helps the team move through its natural stages of development." },
            { "type": "table", "headers": ["Tuckman stage", "What you see", "What the PM does"], "rows": [
              ["Forming", "Polite, unsure, waiting for direction", "Explain goals and roles; build the team charter"],
              ["Storming", "Disagreement about work and approach", "Facilitate, coach, use ground rules to handle conflict"],
              ["Norming", "Agreed ways of working, growing trust", "Step back; support and reinforce norms"],
              ["Performing", "Self-directed, efficient work", "Delegate; remove impediments"],
              ["Adjourning", "Work finishes, people move on", "Recognise contributions; capture lessons learned"]
            ] },
            { "type": "h", "text": "Team charter and ground rules" },
            { "type": "ul", "items": [
              "A **team charter** records shared values, working agreements, decision-making rules, communication norms and how conflict is handled.",
              "**Ground rules** (also called working agreements) are best written **by the team**, so they own them. The PM facilitates and helps enforce them.",
              "When someone breaks a ground rule, the first step is a **private conversation** that refers back to the agreement.",
              "A **RACI chart** (responsible, accountable, consulted, informed) clarifies roles; only one person should be accountable for each item."
            ] },
            { "type": "callout", "kind": "note", "title": "Colocated or distributed", "text": "Colocation (a team room or 'war room') speeds up communication through osmotic learning. For distributed teams, agree core hours, tools and response times in the team charter." },
            { "type": "scenario", "situation": "A new hybrid team is arguing about how code reviews and design decisions should be made, and two members have stopped attending meetings.", "question": "Which stage is the team in, and what should the PM do?", "answer": "The team is **storming**. The PM should facilitate a session where the team agrees working agreements for reviews and decisions and adds them to the team charter, then coach members to use them." }
          ],
          "keyTerms": [
            { "term": "Team charter", "def": "A document the team creates that sets its values, working agreements, decision rules and communication norms." },
            { "term": "Ground rules", "def": "Expectations of acceptable behaviour agreed by the team." },
            { "term": "RACI chart", "def": "A responsibility assignment matrix showing who is Responsible, Accountable, Consulted and Informed for each activity." },
            { "term": "Tuckman ladder", "def": "A model of team development: forming, storming, norming, performing, adjourning." }
          ],
          "examTips": [
            "New team or unclear ways of working → create or revisit the team charter.",
            "A new member joining can send a team back to forming or storming."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" },
            { "title": "PMI: PMBOK Guide and standards", "url": "https://www.pmi.org/standards/pmbok" }
          ]
        },
        {
          "id": "1.1.3",
          "skill": "Empower team members and stakeholders with clear decision rights, delegation and group decision techniques.",
          "title": "Empowering team members and stakeholders",
          "minutes": 12,
          "content": [
            { "type": "p", "text": "Empowered teams decide **how** to do their work. The project manager makes the boundaries clear (budget, scope, quality, compliance) and then lets the people closest to the work make decisions inside those boundaries." },
            { "type": "ul", "items": [
              "**Self-organising teams** choose who does which task and how; they commit to the iteration goal together.",
              "**Delegation** works when authority matches responsibility. Agree in advance which decisions the team makes, which need consultation, and which the PM or sponsor keeps.",
              "**Organise around strengths**: let people take tasks that fit their skills, and pair them to spread knowledge.",
              "Recognise and reward team results, not only individual heroics."
            ] },
            { "type": "table", "headers": ["Group decision technique", "How it works"], "rows": [
              ["Fist of five", "Each person shows 0–5 fingers; low scores are discussed before moving on"],
              ["Roman voting", "Thumbs up, sideways or down for a quick check"],
              ["Dot voting", "People place a set number of dots on options to prioritise"],
              ["Consensus / unanimity", "Discuss until everyone can support the decision"],
              ["Majority, plurality, autocratic", "Most votes, largest block, or one person decides"]
            ] },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "If a team member asks the PM to decide how to split technical tasks on an agile team, the better answer returns the decision to the team, with the PM facilitating." },
            { "type": "scenario", "situation": "Your team estimates work, but a functional manager overrides the estimates without discussion. Morale is dropping.", "question": "What should you do?", "answer": "Meet the functional manager, explain that estimates come from the people doing the work, and agree decision rights (for example, the manager can challenge scope but not change the team's estimates). Record the agreement in the team charter or governance documents." }
          ],
          "keyTerms": [
            { "term": "Self-organising team", "def": "A team that decides for itself how to accomplish its work, without being directed task by task." },
            { "term": "Fist of five", "def": "A quick technique to measure support for a decision on a 0–5 scale." },
            { "term": "Decision rights", "def": "An agreed split of which decisions belong to the team, the PM, the product owner or the sponsor." }
          ],
          "examTips": [
            "Empowerment does not mean no boundaries: clear constraints and goals come first.",
            "The people who do the work estimate the work."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" },
            { "title": "The Scrum Guide", "url": "https://scrumguides.org/scrum-guide.html" }
          ]
        }
      ]
    },
    {
      "id": "1.2",
      "title": "Manage conflict, collaborate with stakeholders and build shared understanding",
      "lessons": [
        {
          "id": "1.2.1",
          "skill": "Analyse the source of a conflict and choose the right resolution technique.",
          "title": "Managing conflict",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "Conflict is normal and can even be healthy when it is about ideas. The project manager's job is to **find the root cause early**, keep it about the work rather than the person, and pick a technique that fits the situation. Most project conflict comes from **schedules, priorities and resources**, then technical opinions, procedures, cost and personalities." },
            { "type": "table", "headers": ["Technique", "What happens", "Use it when"], "rows": [
              ["Collaborate / problem solve", "Explore views openly to reach a win-win solution", "Time allows and the relationship matters; usually the best answer"],
              ["Compromise / reconcile", "Each side gives up something", "Both sides have equal power and a quick, workable deal is needed"],
              ["Smooth / accommodate", "Stress agreement, play down differences", "Keeping harmony matters more than the issue, or to calm things first"],
              ["Force / direct", "One view is imposed", "Emergency, safety or legal issue; no time to discuss"],
              ["Withdraw / avoid", "Step back or postpone", "Emotions are high and a cooling-off period helps, or the issue is trivial"]
            ] },
            { "type": "ol", "items": [
              "Read the situation: is it about the work, or about people?",
              "Talk to the people involved, **privately first** if it is personal.",
              "Refer to the team charter and ground rules.",
              "Facilitate a joint conversation focused on interests and facts.",
              "Escalate only if the team cannot resolve it or it is beyond your authority."
            ] },
            { "type": "callout", "kind": "warning", "title": "Common trap", "text": "Escalating to the sponsor or functional manager as a first step is almost always wrong. So is ignoring the conflict and hoping it goes away." },
            { "type": "scenario", "situation": "Two senior engineers disagree strongly about which database to use. The discussion in the stand-up gets heated.", "question": "What should the project manager do?", "answer": "Move the discussion out of the stand-up and facilitate a **problem-solving** session with both engineers, using agreed criteria (performance, cost, team skills) to evaluate the options together." }
          ],
          "keyTerms": [
            { "term": "Collaborate / problem solve", "def": "A conflict technique that combines multiple viewpoints to reach consensus and commitment." },
            { "term": "Compromise", "def": "A technique where each party gives up something to reach a partly satisfying solution." },
            { "term": "Force / direct", "def": "Imposing one viewpoint at the expense of others; a win-lose approach." }
          ],
          "examTips": [
            "First steps: talk to those involved and use the ground rules. Escalation comes later.",
            "Collaboration is usually best; forcing fits emergencies only."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline (Task: Manage conflict)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" }
          ]
        },
        {
          "id": "1.2.2",
          "skill": "Identify and analyse stakeholders and plan engagement that moves them toward the desired level.",
          "title": "Collaborating with stakeholders",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "A stakeholder is anyone who affects or is affected by the project. Identify them **early and continuously**, analyse their power, interest and attitude, and plan how to engage each one. Missed stakeholders are a common source of late requirements and resistance." },
            { "type": "ul", "items": [
              "The **stakeholder register** lists each stakeholder with their role, expectations, influence and classification.",
              "The **power/interest grid**: manage closely (high/high), keep satisfied (high power, low interest), keep informed (low power, high interest), monitor (low/low).",
              "The **salience model** adds urgency and legitimacy to power.",
              "In agile, the **product owner** represents stakeholder needs in the backlog, and **reviews/demos** give stakeholders a regular way to give feedback."
            ] },
            { "type": "table", "headers": ["Engagement level", "Meaning"], "rows": [
              ["Unaware", "Does not know about the project or its impact"],
              ["Resistant", "Aware but opposed to the project or change"],
              ["Neutral", "Aware but neither supportive nor resistant"],
              ["Supportive", "Aware and in favour"],
              ["Leading", "Aware and actively helping the project succeed"]
            ] },
            { "type": "callout", "kind": "tip", "title": "Stakeholder engagement assessment matrix", "text": "Mark each stakeholder's **current (C)** and **desired (D)** level. The gap tells you where to spend engagement effort." },
            { "type": "scenario", "situation": "Midway through a project, you learn that the regional compliance office was never consulted and is unhappy with the planned data flows.", "question": "What should you do first?", "answer": "Add the office to the **stakeholder register**, meet them to understand their requirements and concerns, and then assess the impact on scope through the change process. Continuing without them risks rework later." }
          ],
          "keyTerms": [
            { "term": "Stakeholder register", "def": "A project document with identification, assessment and classification information about stakeholders." },
            { "term": "Power/interest grid", "def": "A tool that groups stakeholders by their authority and their concern about project outcomes." },
            { "term": "Stakeholder engagement assessment matrix", "def": "A matrix comparing current and desired stakeholder engagement levels." }
          ],
          "examTips": [
            "A newly found stakeholder → update the register and engage them; do not ignore them.",
            "Resistant stakeholders need conversation to understand their concerns, not more status reports."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" },
            { "title": "PMI: PMBOK Guide and standards", "url": "https://www.pmi.org/standards/pmbok" }
          ]
        },
        {
          "id": "1.2.3",
          "skill": "Negotiate project agreements and build shared understanding, acting within the PMI Code of Ethics.",
          "title": "Negotiation, shared understanding and ethics",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "Project managers negotiate all the time: for resources, scope, dates, contract terms and priorities. Good negotiation aims for **win-win**, looks at interests rather than positions, and keeps the relationship intact. Agreements only work if everyone **understands the same thing**, so building shared understanding is part of the job." },
            { "type": "ul", "items": [
              "Prepare: know your goals, limits and your **BATNA** (best alternative to a negotiated agreement).",
              "Separate people from the problem; look for options that meet both sides' interests.",
              "Confirm the agreement in writing and check that both sides read it the same way.",
              "Use a **project vision** statement, a product box exercise, or a shared **definition of done** to align expectations."
            ] },
            { "type": "h", "text": "PMI Code of Ethics and Professional Conduct" },
            { "type": "table", "headers": ["Value", "Example on the exam"], "rows": [
              ["Responsibility", "Own your mistakes; report unethical behaviour; only accept work you are qualified for"],
              ["Respect", "Listen to others' views; negotiate in good faith; respect cultural differences"],
              ["Fairness", "Disclose conflicts of interest; do not favour friends in procurement"],
              ["Honesty", "Report the true status, even when it is bad news"]
            ] },
            { "type": "callout", "kind": "warning", "title": "Ethics questions", "text": "If an option hides information, inflates progress, accepts a valuable gift from a bidder or breaks a local law, it is wrong, however convenient it looks." },
            { "type": "scenario", "situation": "A vendor bidding on your project offers you free tickets to a major sports event during the evaluation period.", "question": "What should you do?", "answer": "Decline the gift and follow the organisation's policy, disclosing the offer if required. Accepting would create a **conflict of interest** and break the fairness value." }
          ],
          "keyTerms": [
            { "term": "BATNA", "def": "Best alternative to a negotiated agreement: what you will do if the negotiation fails." },
            { "term": "Conflict of interest", "def": "A situation where personal interests could influence, or appear to influence, professional decisions." },
            { "term": "Project vision", "def": "A short statement of the purpose and desired outcome of the project that aligns everyone." }
          ],
          "examTips": [
            "Win-win and collaboration beat hard bargaining in PMP answers.",
            "Honest status reporting is always the expected behaviour."
          ],
          "sources": [
            { "title": "PMI Code of Ethics and Professional Conduct", "url": "https://www.pmi.org/about/ethics/code" },
            { "title": "PMI: PMP Examination Content Outline", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" }
          ]
        }
      ]
    },
    {
      "id": "1.3",
      "title": "Support performance, remove impediments and develop people",
      "lessons": [
        {
          "id": "1.3.1",
          "skill": "Support team performance with feedback, recognition, training, coaching and mentoring.",
          "title": "Team performance, training and mentoring",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "Supporting team performance means knowing how the team is doing, giving useful feedback, and closing skill gaps. The PMP view is **development over blame**: when someone struggles, find out why and help." },
            { "type": "ul", "items": [
              "Agree **performance measures** with the team (for example, defects, cycle time, meeting the iteration goal).",
              "**Velocity** is a planning tool for the team. Never use it to compare teams or judge individuals.",
              "Give **timely, specific, private** feedback on problems and **public** recognition for good work.",
              "Plan **training** for gaps found in a skills assessment: classes, pairing, job shadowing, e-learning."
            ] },
            { "type": "table", "headers": ["Approach", "Focus"], "rows": [
              ["Coaching", "Improving performance on current work, often short term, by asking questions"],
              ["Mentoring", "Longer-term growth and career development from a more experienced person"],
              ["Training", "Building specific skills or knowledge through planned instruction"]
            ] },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "A team member is underperforming? First **talk privately** to understand the cause (skills, workload, personal issues). Replacing or reporting them is not the first step." },
            { "type": "scenario", "situation": "A new tester keeps missing defects that the rest of the team would catch. Other team members are frustrated.", "question": "What should the PM do?", "answer": "Speak with the tester privately, identify the skill gap, and arrange support such as pairing with an experienced tester and targeted training. Track progress and recognise improvement." }
          ],
          "keyTerms": [
            { "term": "Coaching", "def": "Helping someone improve their own performance by guiding and asking questions." },
            { "term": "Mentoring", "def": "A longer-term relationship where an experienced person supports someone's growth." },
            { "term": "Velocity", "def": "The amount of work a team completes per iteration, used to forecast future iterations." }
          ],
          "examTips": [
            "Training needs → add them to the resource plan and schedule; budget for them.",
            "Praise in public, correct in private."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" }
          ]
        },
        {
          "id": "1.3.2",
          "skill": "Find and remove impediments, and support virtual and distributed teams.",
          "title": "Removing impediments and supporting virtual teams",
          "minutes": 12,
          "content": [
            { "type": "p", "text": "An **impediment** is anything that slows or blocks the team: a missing approval, a broken test environment, an unavailable expert, or unclear requirements. A key servant-leader duty is to make impediments visible and get them removed quickly." },
            { "type": "ol", "items": [
              "**Surface** impediments: daily stand-ups, Kanban board blockers, retrospectives.",
              "**Prioritise** them by impact on delivery.",
              "**Act**: remove it yourself, help the team remove it, or escalate if it is outside your authority.",
              "**Follow up** and keep the impediment or issue log current."
            ] },
            { "type": "h", "text": "Virtual teams" },
            { "type": "ul", "items": [
              "Agree communication norms in the team charter: core overlapping hours, channels, response times.",
              "Use **collaboration tools** (shared boards, video, chat, shared documents) and keep cameras-on meetings short.",
              "Rotate meeting times fairly across time zones.",
              "Invest in relationship building: virtual kickoff, informal check-ins, occasional face-to-face meetings."
            ] },
            { "type": "callout", "kind": "note", "title": "Stand-up purpose", "text": "The daily stand-up is for the team to coordinate and raise blockers, not a status report to the PM. Solve blockers after the stand-up with the people involved." },
            { "type": "scenario", "situation": "Team members in two countries say they learn about decisions late because the other site decides in local meetings.", "question": "What should the PM do?", "answer": "Facilitate a team agreement on where decisions are made and recorded (for example, a shared channel and decision log), set overlapping core hours, and add these norms to the team charter." }
          ],
          "keyTerms": [
            { "term": "Impediment", "def": "An obstacle that prevents the team from making progress." },
            { "term": "Virtual team", "def": "A group with a shared goal whose members work from different locations and mostly communicate electronically." },
            { "term": "Information radiator", "def": "A visible display (physical or digital) that shows the team's progress and blockers to everyone." }
          ],
          "examTips": [
            "Blocker raised in a stand-up → PM works on it right after the meeting.",
            "Virtual team problems are usually fixed with agreed norms and better tools, not by forcing colocation."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" },
            { "title": "The Scrum Guide (Daily Scrum)", "url": "https://scrumguides.org/scrum-guide.html" }
          ]
        },
        {
          "id": "1.3.3",
          "skill": "Use emotional intelligence and motivation theory to improve team performance.",
          "title": "Emotional intelligence and motivation",
          "minutes": 12,
          "content": [
            { "type": "p", "text": "**Emotional intelligence (EI)** is the ability to recognise and manage your own emotions and to understand and influence the emotions of others. Project managers with high EI read the room, stay calm under pressure and build trust." },
            { "type": "table", "headers": ["EI area", "Looks like"], "rows": [
              ["Self-awareness", "Knowing your moods, strengths and triggers"],
              ["Self-management", "Staying calm, thinking before reacting"],
              ["Social awareness", "Empathy; noticing how others feel"],
              ["Relationship management", "Influencing, resolving conflict, building rapport"]
            ] },
            { "type": "h", "text": "Motivation theories you may meet" },
            { "type": "ul", "items": [
              "**Maslow**: needs build from physiological and safety to belonging, esteem and self-actualisation.",
              "**Herzberg**: hygiene factors (pay, conditions) prevent dissatisfaction; motivators (achievement, recognition, growth) create satisfaction.",
              "**McGregor Theory X / Y**: X assumes people avoid work and need control; Y assumes people are self-motivated. Agile leadership leans on Theory Y.",
              "**Intrinsic motivation**: autonomy, mastery and purpose drive knowledge workers more than bonuses."
            ] },
            { "type": "callout", "kind": "tip", "title": "Active listening", "text": "Listen fully, paraphrase what you heard, and ask clarifying questions before answering. Many 'what should you do first' questions reward listening first." },
            { "type": "scenario", "situation": "A usually reliable team member snaps at a colleague in a meeting and then goes quiet.", "question": "What is the best response?", "answer": "Use EI: speak privately with the team member, show empathy, listen to understand what is going on, and agree on support. Reprimanding in public would damage trust." }
          ],
          "keyTerms": [
            { "term": "Emotional intelligence", "def": "The ability to identify, assess and manage the emotions of oneself and others." },
            { "term": "Hygiene factors", "def": "In Herzberg's theory, factors like pay and working conditions whose absence causes dissatisfaction." },
            { "term": "Theory Y", "def": "McGregor's view that people are self-motivated and seek responsibility." }
          ],
          "examTips": [
            "Raising pay is a hygiene factor; it rarely fixes a motivation problem by itself.",
            "Empathy and private conversation beat public correction."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline (Task 14: emotional intelligence)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d1-q1", "skill": "1.1.1", "type": "single", "difficulty": "easy",
      "question": "A department head regularly walks up to members of an agile team and asks for small urgent changes. The team keeps missing its iteration commitments. What should the project manager do?",
      "options": ["Tell team members to ignore the department head's requests", "Ask the sponsor to formally reprimand the department head", "Explain the impact to the department head and route the requests through the product owner and backlog", "Extend the iteration so the extra work fits"],
      "answer": [2],
      "explanation": "A servant leader shields the team and directs new work to the product owner, who prioritises it in the backlog. Telling the team to ignore a senior stakeholder damages the relationship, and extending iterations hides the real problem."
    },
    {
      "id": "d1-q2", "skill": "1.1.2", "type": "single", "difficulty": "medium",
      "question": "A newly formed team argues often about how work should be split and who approves designs. Two members have started skipping meetings. What should the project manager do first?",
      "options": ["Replace the two members who skip meetings", "Facilitate a session where the team agrees working agreements and decision rules for its team charter", "Assign every task personally until the arguments stop", "Report the situation to the functional managers"],
      "answer": [1],
      "explanation": "The team is storming. Letting the team build its own working agreements gives it shared rules to resolve the disagreements. Replacing people or taking over all task assignment treats the symptom and lowers ownership."
    },
    {
      "id": "d1-q3", "skill": "1.1.3", "type": "single", "difficulty": "medium",
      "question": "On a Scrum team, a developer asks the project manager to decide which developer should take each task in the sprint backlog. What is the best response?",
      "options": ["Assign the tasks based on each developer's seniority", "Ask the product owner to assign the tasks", "Assign the tasks this sprint and hand the job back next sprint", "Encourage the developers to decide together how to share the work, and facilitate if needed"],
      "answer": [3],
      "explanation": "Self-organising developers decide how to do their work, including who takes which task. The product owner owns what is built and its order, not task assignment, so asking them is also wrong."
    },
    {
      "id": "d1-q4", "skill": "1.2.1", "type": "single", "difficulty": "easy",
      "question": "A safety inspector finds that a crew is about to work without fall protection, and the crew leader argues that the deadline matters more. What conflict technique should the project manager use?",
      "options": ["Force / direct", "Compromise", "Withdraw", "Smooth"],
      "answer": [0],
      "explanation": "Safety issues leave no room for debate, so a directing approach is appropriate: work stops until protection is in place. Compromise would mean accepting some risk to life, which is never acceptable."
    },
    {
      "id": "d1-q5", "skill": "1.2.1", "type": "single", "difficulty": "medium",
      "question": "Two analysts disagree about the data model, and their argument has become personal. Each has complained to the project manager about the other. What should the project manager do first?",
      "options": ["Escalate the matter to the analysts' functional manager", "Pick the data model the project manager prefers", "Meet each analyst privately to understand the issue, then bring them together to solve it using agreed criteria", "Move one analyst to another project"],
      "answer": [2],
      "explanation": "Start by understanding both sides privately, then facilitate collaboration on the technical question. Escalation comes only when the PM and team cannot resolve it, and imposing a choice ignores the personal side of the conflict."
    },
    {
      "id": "d1-q6", "skill": "1.2.2", "type": "single", "difficulty": "medium",
      "question": "During execution, the project manager discovers that the logistics department, which will use the new system daily, was never identified as a stakeholder. What should the project manager do first?",
      "options": ["Submit a change request to add logistics features", "Add the department to the stakeholder register and meet them to understand their needs", "Continue as planned and train them at go-live", "Ask the sponsor whether logistics really matters"],
      "answer": [1],
      "explanation": "A missed stakeholder must be identified, analysed and engaged. Their needs may later lead to a change request, but raising one before knowing their needs is premature, and ignoring them risks rejection at go-live."
    },
    {
      "id": "d1-q7", "skill": "1.2.2", "type": "multi", "difficulty": "medium",
      "question": "A regional director has high power over the project but little interest in its details. Which actions fit this stakeholder? (Choose two.)",
      "options": ["Keep the director satisfied with concise updates on the outcomes they care about", "Invite the director to every daily stand-up", "Ignore the director until a decision is needed", "Watch for signs that the director's interest is rising and adjust engagement", "Send the director the full detailed task list each week"],
      "answer": [0, 3],
      "explanation": "High-power, low-interest stakeholders should be kept satisfied without overloading them, and their position should be monitored because interest can change. Daily stand-ups and detailed task lists overload them, and ignoring them risks a surprise veto."
    },
    {
      "id": "d1-q8", "skill": "1.2.3", "type": "single", "difficulty": "easy",
      "question": "The sponsor asks the project manager to show the project as green in the monthly report, although two milestones have slipped. What should the project manager do?",
      "options": ["Report green this month and catch up next month", "Report amber as a compromise", "Leave the milestones out of the report", "Report the true status with a recovery plan"],
      "answer": [3],
      "explanation": "The PMI Code of Ethics requires honesty: report the real status and offer a plan to recover. Amber as a compromise is still misleading, and leaving out facts is dishonest by omission."
    },
    {
      "id": "d1-q9", "skill": "1.2.3", "type": "multi", "difficulty": "medium",
      "question": "The project manager is preparing to negotiate the release of a scarce specialist with a functional manager. Which actions will most help reach a lasting agreement? (Choose two.)",
      "options": ["Identify both sides' interests and look for options that meet them", "Start with an extreme demand to leave room to concede", "Know the project's best alternative if no agreement is reached", "Ask the sponsor to order the functional manager to agree", "Avoid writing anything down so the deal stays flexible"],
      "answer": [0, 2],
      "explanation": "Interest-based negotiation and knowing your BATNA lead to win-win agreements. Extreme opening demands and using the sponsor to force the outcome harm the relationship, and unwritten deals cause misunderstandings."
    },
    {
      "id": "d1-q10", "skill": "1.3.1", "type": "single", "difficulty": "medium",
      "question": "A team member's work quality has dropped sharply over the last three weeks. What should the project manager do first?",
      "options": ["Talk privately with the team member to understand what has changed", "Ask the functional manager to start a performance review", "Reassign their tasks to stronger team members", "Raise the issue at the next retrospective"],
      "answer": [0],
      "explanation": "A private conversation finds the cause, which could be skills, workload or a personal matter. Starting formal reviews or raising it in a team meeting skips understanding and can embarrass the person."
    },
    {
      "id": "d1-q11", "skill": "1.3.1", "type": "single", "difficulty": "hard",
      "question": "A PMO director wants to rank the organisation's five agile teams by their velocity to decide bonuses. What should the project manager advise?",
      "options": ["Support the ranking because velocity is objective", "Normalise velocity across teams first, then rank", "Explain that velocity is a team-specific planning measure and suggest outcome measures such as value delivered and quality instead", "Ask teams to double their story point estimates"],
      "answer": [2],
      "explanation": "Story points are relative to each team, so comparing velocity across teams is meaningless and encourages point inflation. Normalising points sounds fair but still turns a planning tool into a target."
    },
    {
      "id": "d1-q12", "skill": "1.3.2", "type": "single", "difficulty": "easy",
      "question": "In the daily stand-up, a developer says she has been waiting four days for access to the test environment. What should the project manager do?",
      "options": ["Add the item to the risk register", "Work on getting the access right after the stand-up, escalating if needed", "Ask her to work on something else until access arrives", "Raise it at the next retrospective"],
      "answer": [1],
      "explanation": "This is an impediment that is already blocking work, so the servant leader acts on it at once. It is an issue, not a risk, and waiting for the retrospective leaves the team blocked."
    },
    {
      "id": "d1-q13", "skill": "1.3.2", "type": "multi", "difficulty": "medium",
      "question": "A team is spread across three time zones and members complain they miss decisions. Which actions should the project manager take? (Choose two.)",
      "options": ["Agree overlapping core hours and a shared channel for decisions in the team charter", "Require everyone to relocate to the head office", "Keep a visible decision log that all sites can read", "Hold all meetings at the head office's preferred time", "Stop recording meetings to encourage attendance"],
      "answer": [0, 2],
      "explanation": "Agreed norms and a shared decision log fix the information gap for distributed teams. Forcing relocation or always favouring one site's time zone is unfair and harms engagement."
    },
    {
      "id": "d1-q14", "skill": "1.3.3", "type": "single", "difficulty": "medium",
      "question": "A highly skilled developer says she is bored and thinking of leaving, although her pay was recently raised. According to Herzberg's theory, what is most likely to help?",
      "options": ["Another pay raise", "Better office equipment", "A stricter attendance policy", "More challenging work and growth opportunities"],
      "answer": [3],
      "explanation": "Pay and equipment are hygiene factors: they prevent dissatisfaction but do not create motivation. Motivators such as achievement, responsibility and growth address boredom."
    }
  ]
};
