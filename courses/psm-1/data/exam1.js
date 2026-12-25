/* Practice exam 1 for PSM I. All questions are our own writing (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];
window.COURSE_DATA.exams.push({
  "id": "exam1",
  "title": "Practice Exam 1",
  "durationMinutes": 45,
  "description": "60 questions in 45 minutes, the same pace as the real exam (80 in 60). Domain mix follows our study weights.",
  "questions": [
    {
      "id": "e1-q01",
      "domain": 1,
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A new Scrum Team at Cedar Market, a retail chain, asks what Scrum's empirical approach is built on. Which answer is correct?",
      "options": [
        "Planning, execution and control",
        "Prediction, measurement and reporting",
        "Transparency, inspection and adaptation",
        "Commitment, focus and openness"
      ],
      "answer": [
        2
      ],
      "explanation": "Scrum is founded on empiricism, and empiricism rests on three pillars: transparency, inspection and adaptation. Commitment, focus and openness are three of the five Scrum values, not the pillars, and planning-execution-control describes a predictive, plan-driven approach."
    },
    {
      "id": "e1-q02",
      "domain": 2,
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "At Harbor Lane Bank, the head of lending, the compliance lead and the marketing director each want to set the priorities in the Product Backlog for a new savings app. Who has the final say on the ordering?",
      "options": [
        "A steering committee of the three stakeholders, voting each Sprint",
        "The Product Owner, who listens to their input but is the one person accountable for the order",
        "The Developers, because they will do the work",
        "The Scrum Master, acting as a neutral referee"
      ],
      "answer": [
        1
      ],
      "explanation": "The Product Owner is one person, not a committee, and is accountable for ordering the Product Backlog to maximize value. Stakeholders can and should influence the Product Owner, but a voting committee would split that accountability and slow decisions down."
    },
    {
      "id": "e1-q03",
      "domain": 3,
      "skill": "3.2.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "The Developers at SwiftRoute Logistics want to change how they run their Daily Scrum. Which statements are true? (Choose two.)",
      "options": [
        "They may use any structure and techniques, as long as the event inspects progress toward the Sprint Goal and produces an actionable plan for the next day of work",
        "Every Developer must answer the three questions: what I did yesterday, what I will do today, and what blocks me",
        "The Scrum Master must run the event and record each person's status",
        "It is time-boxed to 15 minutes, whatever the Sprint length",
        "It can move to the end of the day only if the Product Owner approves"
      ],
      "answer": [
        0,
        3
      ],
      "explanation": "The Daily Scrum is a 15-minute event for the Developers, and they can choose any structure that keeps it focused on progress toward the Sprint Goal and ends with an actionable plan. The 2020 Scrum Guide no longer requires the three questions, the Scrum Master only makes sure the event takes place, and the Developers - not the Product Owner - decide its time and place."
    },
    {
      "id": "e1-q04",
      "domain": 4,
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A Scrum Team at Meadowcare Clinics is new to Scrum. Which statement best describes Product Backlog refinement?",
      "options": [
        "A formal Scrum event held in the middle of each Sprint, time-boxed to 10% of capacity",
        "An activity that only the Product Owner performs",
        "A phase that must be finished before the first Sprint starts",
        "An ongoing activity of breaking down items and adding detail such as description, order and size"
      ],
      "answer": [
        3
      ],
      "explanation": "Refinement is an ongoing activity in which Product Backlog items are broken down and given more detail, such as a description, order and size. It is not a Scrum event, it is not a one-off phase, and the Developers who will do the work are responsible for the sizing, so it is not the Product Owner's job alone."
    },
    {
      "id": "e1-q05",
      "domain": 1,
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "True or false: A Developer at Harbor Lane Bank tells the team that a feature shown at the last Sprint Review has a security flaw, even though it is embarrassing. This shows the Scrum value of courage.",
      "options": [
        "True, because courage means doing the right thing and working on tough problems, even when it is uncomfortable",
        "True, but only if the Scrum Master asked them to raise it",
        "False, because raising quality problems is the Scrum Master's job",
        "False: this is openness only, and courage applies to stakeholders"
      ],
      "answer": [
        0
      ],
      "explanation": "Scrum Team members need the courage to do the right thing and to work on tough problems, and admitting a flaw in your own work is a clear example. It also shows openness, but that does not cancel out courage, and the values apply to everyone on the team rather than to one accountability."
    },
    {
      "id": "e1-q06",
      "domain": 6,
      "skill": "6.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "At SwiftRoute Logistics, the project office asks the new Scrum Master to assign tasks to each Developer every morning and to report individual utilization weekly. What should the Scrum Master do?",
      "options": [
        "Assign the tasks, because the project office is an important stakeholder",
        "Assign the tasks but report only team-level numbers",
        "Explain that the Developers manage their own work, and help the project office see progress through empirical means such as the Increment and the Sprint Review",
        "Refuse and escalate the request to human resources"
      ],
      "answer": [
        2
      ],
      "explanation": "The Scrum Master is a true leader who serves, and part of serving the organization is helping it understand Scrum and an empirical way of seeing progress. Assigning tasks, even with lighter reporting, takes away the Developers' self-management, and simply refusing does nothing to help the project office."
    },
    {
      "id": "e1-q07",
      "domain": 5,
      "skill": "5.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Cedar Market has an organization-wide Definition of Done that requires a security scan and an accessibility check. A new Scrum Team wants to add automated performance tests to its own Definition of Done. What is correct?",
      "options": [
        "They cannot change it, because the organizational Definition of Done is fixed",
        "They may add the criteria, because the organizational Definition of Done is a minimum that teams can build on",
        "They must first get approval from the company's QA department",
        "Only the Product Owner may change the Definition of Done"
      ],
      "answer": [
        1
      ],
      "explanation": "When the Definition of Done is part of the organization's standards, every Scrum Team must follow it as a minimum, and a team is free to add stricter criteria. The Definition of Done belongs to the Scrum Team, not to an outside QA department, and it is not something the Product Owner changes alone."
    },
    {
      "id": "e1-q08",
      "domain": 2,
      "skill": "2.1.1",
      "type": "multi",
      "difficulty": "easy",
      "question": "According to the Scrum Guide, which characteristics describe a Scrum Team? (Choose three.)",
      "options": [
        "It includes a separate testing sub-team",
        "It is cross-functional",
        "It is self-managing",
        "It has a team lead who assigns the work",
        "It is typically 10 or fewer people"
      ],
      "answer": [
        1,
        2,
        4
      ],
      "explanation": "A Scrum Team is small (typically 10 or fewer people), cross-functional and self-managing, deciding internally who does what, when and how. Scrum has no sub-teams or hierarchies inside the Scrum Team, so a separate testing group or a lead who hands out work does not fit."
    },
    {
      "id": "e1-q09",
      "domain": 3,
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "hard",
      "question": "Midway through a Sprint at Meadowcare Clinics, the Developers find that the patient-intake form will take much longer than they forecast. The Sprint Goal can still be met if some lower-value items are dropped. What should happen?",
      "options": [
        "The Developers work with the Product Owner to renegotiate the Sprint Backlog scope while keeping the Sprint Goal",
        "The Sprint is extended by a week so that all items can be finished",
        "The Definition of Done is relaxed for this Sprint so that everything fits",
        "The Product Owner cancels the Sprint and starts a new one"
      ],
      "answer": [
        0
      ],
      "explanation": "During the Sprint, scope may be clarified and renegotiated with the Product Owner as more is learned, as long as no change puts the Sprint Goal at risk. Sprints have a fixed length, quality does not decrease, and cancellation only makes sense when the Sprint Goal itself becomes obsolete, which is not the case here."
    },
    {
      "id": "e1-q10",
      "domain": 4,
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "At Harbor Lane Bank, a manager asks who owns the Scrum Team's Sprint Backlog. What is the correct answer?",
      "options": [
        "The Product Owner",
        "The Scrum Master",
        "The Scrum Team and its stakeholders, equally",
        "The Developers"
      ],
      "answer": [
        3
      ],
      "explanation": "The Sprint Backlog is a plan by and for the Developers: it holds the Sprint Goal, the selected Product Backlog items and the plan for delivering them. The Product Owner owns the Product Backlog, not the Sprint Backlog, and the Scrum Master does not own any artifact."
    },
    {
      "id": "e1-q11",
      "domain": 1,
      "skill": "1.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "SwiftRoute's leadership asks for a fixed-scope, 18-month plan for a new route-optimization product whose requirements are still very uncertain. Why does Scrum favor an iterative, incremental approach here?",
      "options": [
        "Because iterative work removes the need for any long-term goal",
        "Because in complex work more is unknown than known, so delivering small Increments and inspecting the results controls risk and improves predictability",
        "Because Scrum forbids any plan longer than one Sprint",
        "Because incremental delivery is always cheaper than a single release"
      ],
      "answer": [
        1
      ],
      "explanation": "Scrum uses an iterative, incremental approach to optimize predictability and control risk, which matters most when much of the work is unknown. Scrum still has a long-term Product Goal and does not forbid forecasts; it simply keeps them grounded in what has actually been learned and delivered."
    },
    {
      "id": "e1-q12",
      "domain": 7,
      "skill": "7.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Cedar Market grows from one to four Scrum Teams, all working on its online store. What should remain single for the product?",
      "options": [
        "Nothing; each team should have its own Product Owner and Product Backlog",
        "Only the Definition of Done; each team keeps its own backlog",
        "One Product Backlog, one Product Owner and one Product Goal",
        "One Scrum Master, who must serve all four teams"
      ],
      "answer": [
        2
      ],
      "explanation": "When several Scrum Teams work on the same product, they share one Product Goal, one Product Backlog and one Product Owner, and they also share the same Definition of Done. Splitting the backlog per team hides dependencies and weakens the single view of value, while the Scrum Guide does not require one Scrum Master for all teams."
    },
    {
      "id": "e1-q13",
      "domain": 3,
      "skill": "3.1.2",
      "type": "multi",
      "difficulty": "easy",
      "question": "Which topics does Sprint Planning address? (Choose three.)",
      "options": [
        "Why is this Sprint valuable?",
        "Whose performance will be appraised this Sprint?",
        "What can be Done this Sprint?",
        "How will the chosen work get done?",
        "Which stakeholders must approve the Increment before release?"
      ],
      "answer": [
        0,
        2,
        3
      ],
      "explanation": "Sprint Planning covers three topics: why the Sprint is valuable (leading to the Sprint Goal), what can be Done, and how the chosen work will get done. Performance appraisals are not part of Scrum events, and Scrum has no stakeholder approval gate for releasing an Increment."
    },
    {
      "id": "e1-q14",
      "domain": 2,
      "skill": "2.2.3",
      "type": "single",
      "difficulty": "medium",
      "question": "True or false: At Meadowcare Clinics, the Scrum Master is accountable for the team delivering every Product Backlog item forecast for the Sprint.",
      "options": [
        "True, because the Scrum Master manages delivery for the team",
        "True, but only when the Product Owner is absent",
        "False: the Scrum Master is accountable for the team's effectiveness, the Developers own their plan, and a forecast is not a guarantee",
        "False, because the Product Owner is accountable for delivering every item"
      ],
      "answer": [
        2
      ],
      "explanation": "The Scrum Master is accountable for the Scrum Team's effectiveness and for establishing Scrum, not for delivering a list of items. The selected items are a forecast made by the Developers, who own the Sprint Backlog, and moving the blame to the Product Owner is just as wrong."
    },
    {
      "id": "e1-q15",
      "domain": 6,
      "skill": "6.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "At Cedar Market, two Developers keep debating the checkout architecture during the Daily Scrum, and the event regularly runs to 35 minutes. What is the Scrum Master's best facilitating move?",
      "options": [
        "Decide the architecture to end the debate",
        "Cancel the Daily Scrum until the two agree",
        "Ask the Product Owner to rule on the architecture",
        "Help the Developers notice how the overrun hurts the event's purpose, so they can agree to continue detailed discussions right after the Daily Scrum"
      ],
      "answer": [
        3
      ],
      "explanation": "A facilitating Scrum Master helps the Developers keep the event within its 15-minute time-box and focused on its purpose, and detailed technical talks often happen right after the Daily Scrum. Making the technical decision, whether done by the Scrum Master or the Product Owner, takes it away from the Developers, who decide how to turn work into an Increment."
    },
    {
      "id": "e1-q16",
      "domain": 1,
      "skill": "1.2.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which changes were introduced in the 2020 Scrum Guide? (Choose two.)",
      "options": [
        "It introduced the Development Team as a separate team within the Scrum Team",
        "It added the Product Goal as the commitment for the Product Backlog",
        "It made the three Daily Scrum questions mandatory",
        "It introduced a Sprint 0 for setting up the team",
        "It replaced \"self-organizing\" with \"self-managing\""
      ],
      "answer": [
        1,
        4
      ],
      "explanation": "The 2020 Guide added the Product Goal as the commitment for the Product Backlog and describes Scrum Teams as self-managing instead of self-organizing. It actually removed the separate Development Team in favor of one Scrum Team with Developers, dropped the three questions as a requirement, and has never defined a Sprint 0."
    },
    {
      "id": "e1-q17",
      "domain": 4,
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "hard",
      "question": "Halfway through the work, Harbor Lane Bank's Product Owner realizes that the Product Goal \"launch mobile mortgage pre-approval\" is no longer viable because a regulation has changed. What can happen?",
      "options": [
        "The Product Goal can be abandoned and a new one set, because the Scrum Team works toward one Product Goal at a time",
        "The team must keep the old Product Goal until it is fulfilled, because it is a commitment",
        "A second Product Goal is added so that both can run in parallel",
        "Nothing can change until the next planned release date"
      ],
      "answer": [
        0
      ],
      "explanation": "The Product Goal is the long-term objective for the Scrum Team, and the team must either fulfil or abandon one Product Goal before taking on the next. Being a commitment does not mean pursuing a goal that has lost its value, and running two Product Goals at once would split focus."
    },
    {
      "id": "e1-q18",
      "domain": 5,
      "skill": "5.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "At the end of a Sprint at SwiftRoute Logistics, one item is coded but not yet tested, so it does not meet the Definition of Done. What should happen to it?",
      "options": [
        "Show it at the Sprint Review as 90% complete",
        "Release it anyway with the known gap noted",
        "Leave it out of the Increment and return it to the Product Backlog for future consideration",
        "Extend the Sprint until it has been tested"
      ],
      "answer": [
        2
      ],
      "explanation": "Work that does not meet the Definition of Done cannot be released or even presented at the Sprint Review; it goes back to the Product Backlog for the Product Owner to consider. Showing partial work as \"90% complete\" damages transparency, and the Sprint length is fixed."
    },
    {
      "id": "e1-q19",
      "domain": 3,
      "skill": "3.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "At Meadowcare Clinics, the head of nursing wants the Sprint Review to be a formal sign-off: nothing should be released until she approves it there. Which view is correct?",
      "options": [
        "She is right: the Sprint Review is the formal approval point for releases",
        "The Sprint Review is a working session where the Scrum Team and stakeholders inspect the outcome and adapt the Product Backlog; it is not a gate to releasing value",
        "The Sprint Review is only for the Scrum Team; stakeholders join the Sprint Retrospective instead",
        "The Sprint Review should be replaced by a written status report to her"
      ],
      "answer": [
        1
      ],
      "explanation": "The Sprint Review is a working session in which the Scrum Team and stakeholders inspect the Increment and decide on next steps, and the Product Backlog may be adjusted as a result. The Scrum Guide says it should never be treated as a gate to releasing value; the Product Owner, guided by the Definition of Done, can release whenever it makes sense."
    },
    {
      "id": "e1-q20",
      "domain": 2,
      "skill": "2.2.1",
      "type": "multi",
      "difficulty": "easy",
      "question": "Which are accountabilities of the Developers in a Scrum Team? (Choose three.)",
      "options": [
        "Creating a plan for the Sprint, the Sprint Backlog",
        "Ordering the Product Backlog",
        "Instilling quality by adhering to the Definition of Done",
        "Adapting their plan each day toward the Sprint Goal",
        "Making sure stakeholders attend the Sprint Review"
      ],
      "answer": [
        0,
        2,
        3
      ],
      "explanation": "Developers create the Sprint Backlog, instil quality through the Definition of Done, adapt their plan daily toward the Sprint Goal and hold each other accountable as professionals. Ordering the Product Backlog is the Product Owner's accountability, and inviting stakeholders is the Product Owner's or the Scrum Team's concern, not a Developer accountability in the Guide."
    },
    {
      "id": "e1-q21",
      "domain": 1,
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "True or false: At Cedar Market, even when the artifacts are not transparent, inspection still leads to good decisions as long as it happens often enough.",
      "options": [
        "True, because frequent inspection makes up for poor transparency",
        "True, but only when the Scrum Master leads the inspection",
        "False, because inspection should be rare so it does not disrupt the work",
        "False: inspection without transparency is misleading and wasteful, so decisions based on it carry risk"
      ],
      "answer": [
        3
      ],
      "explanation": "Transparency enables inspection: when artifacts are hard to see or understand, inspecting them more often only repeats the same misleading picture. Scrum asks for frequent, diligent inspection, but it depends on transparency, and who leads it does not fix the underlying problem."
    },
    {
      "id": "e1-q22",
      "domain": 6,
      "skill": "6.2.1",
      "type": "single",
      "difficulty": "hard",
      "question": "At Harbor Lane Bank, the Developers wait several days each Sprint for test environments from a separate infrastructure department. They have tried and cannot solve this on their own. What is the Scrum Master's best action?",
      "options": [
        "Work with the organization to remove the impediment, for example by helping managers and the infrastructure department see the cost of the delay and find a way to give the team what it needs",
        "Build the test environments personally every Sprint",
        "Tell the Developers to skip testing until the environments arrive",
        "Lengthen the Sprints so that the waiting time fits inside them"
      ],
      "answer": [
        0
      ],
      "explanation": "The Scrum Master causes the removal of impediments to the Scrum Team's progress, and an impediment that crosses department boundaries calls for working with the wider organization. Building the environments personally hides the problem and creates dependence, skipping tests lowers quality, and longer Sprints only mask the delay."
    },
    {
      "id": "e1-q23",
      "domain": 4,
      "skill": "4.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Stakeholders at SwiftRoute Logistics want to know whether a release forecast is on track. The Scrum Team uses burn-up charts. Which statement is correct?",
      "options": [
        "Burn-up charts are mandatory in Scrum",
        "A burn-up chart removes the need for a Sprint Review",
        "Practices like burn-ups may help, but they do not replace empiricism: only what has already happened can be used for forward-looking decisions",
        "Forecasts must always be given in hours of effort"
      ],
      "answer": [
        2
      ],
      "explanation": "Burn-downs, burn-ups and cumulative flows can be useful for forecasting, but the Scrum Guide notes they do not replace empiricism, because in complex work what will happen is unknown. Scrum does not require any particular chart or unit, and charts never replace the inspection that happens at the Sprint Review."
    },
    {
      "id": "e1-q24",
      "domain": 3,
      "skill": "3.2.3",
      "type": "single",
      "difficulty": "easy",
      "question": "What is the purpose of the Sprint Retrospective for a Scrum Team at Meadowcare Clinics?",
      "options": [
        "To demonstrate the Increment to stakeholders",
        "To reorder the Product Backlog for the next release",
        "To find out who was responsible for missed items",
        "To plan ways to increase quality and effectiveness"
      ],
      "answer": [
        3
      ],
      "explanation": "The Sprint Retrospective exists to plan ways to increase quality and effectiveness, looking at how the last Sprint went. Showing the Increment and adapting the Product Backlog belong to the Sprint Review, and searching for someone to blame works against the respect and openness the event needs."
    },
    {
      "id": "e1-q25",
      "domain": 2,
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "hard",
      "question": "Cedar Market's Product Owner is overloaded and asks a Developer to write and refine several Product Backlog items. Is this allowed?",
      "options": [
        "Yes; the Product Owner may have others do this work, but remains accountable for it",
        "No; only the Product Owner may touch the Product Backlog",
        "Yes, and the accountability moves to that Developer",
        "No; Developers are never allowed to edit Product Backlog items"
      ],
      "answer": [
        0
      ],
      "explanation": "The Product Owner may do the Product Backlog work or delegate it to others, but in either case the Product Owner remains accountable. Delegating the work does not transfer the accountability, and nothing in Scrum stops Developers from helping with backlog items."
    },
    {
      "id": "e1-q26",
      "domain": 1,
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "At Meadowcare Clinics, the Developers treat a junior colleague's ideas as seriously as a senior colleague's, seeing each person as capable and independent. Which Scrum value does this show most clearly?",
      "options": [
        "Commitment",
        "Respect",
        "Focus",
        "Courage"
      ],
      "answer": [
        1
      ],
      "explanation": "Respect means team members respect each other as capable, independent people, and are respected as such by the people they work with. Commitment, focus and courage are also Scrum values, but none of them describes how people regard one another as directly as respect does."
    },
    {
      "id": "e1-q27",
      "domain": 5,
      "skill": "5.1.3",
      "type": "single",
      "difficulty": "medium",
      "question": "True or false: A Scrum Team at SwiftRoute Logistics may release an Increment to customers on day 4 of a two-week Sprint, before the Sprint Review.",
      "options": [
        "False, because releases happen only after approval at the Sprint Review",
        "True, because an Increment may be delivered before the end of the Sprint, and the Sprint Review is not a gate to releasing value",
        "True, but only with the Scrum Master's sign-off",
        "False: only one Increment can be created per Sprint"
      ],
      "answer": [
        1
      ],
      "explanation": "An Increment that meets the Definition of Done may be delivered to stakeholders before the end of the Sprint, and the Sprint Review should never be treated as a gate to releasing value. Several Increments can be created in one Sprint, and Scrum Masters do not hold a release approval."
    },
    {
      "id": "e1-q28",
      "domain": 3,
      "skill": "3.1.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "The Developers at Harbor Lane Bank propose a \"hardening Sprint\" every fourth Sprint, which would produce no Done Increment and only fix defects. Which statements are true? (Choose two.)",
      "options": [
        "Every Sprint should produce at least one useful Increment that meets the Definition of Done",
        "The 2020 Scrum Guide recommends hardening Sprints for regulated industries",
        "Needing a hardening Sprint suggests the Definition of Done or the team's practices are not producing releasable quality, which is worth inspecting in a Sprint Retrospective",
        "Defects may never be placed in the Product Backlog",
        "A hardening Sprint may last longer than one month"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Each Sprint is a container for creating at least one useful, Done Increment, so a Sprint designed to deliver nothing usable goes against the framework. The need for one is a signal worth inspecting, often pointing to a weak Definition of Done; the Guide has no special Sprint types, defects can live in the Product Backlog, and no Sprint exceeds one month."
    },
    {
      "id": "e1-q29",
      "domain": 4,
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "At Cedar Market, who is responsible for sizing Product Backlog items?",
      "options": [
        "The Product Owner, because they own the Product Backlog",
        "The Developers who will do the work, while the Product Owner may help them understand items and trade-offs",
        "The Scrum Master, to keep estimates consistent across teams",
        "Enterprise architects outside the Scrum Team"
      ],
      "answer": [
        1
      ],
      "explanation": "The Developers who will be doing the work are responsible for the sizing, and the Product Owner may influence them by helping them understand and select trade-offs. The Product Owner owns the order, not the size, and people outside the team cannot size work they will not do."
    },
    {
      "id": "e1-q30",
      "domain": 6,
      "skill": "6.1.2",
      "type": "multi",
      "difficulty": "hard",
      "question": "The Scrum Master at Meadowcare Clinics is helping a new Product Owner who is unsure how to express a Product Goal. Which stances are appropriate? (Choose two.)",
      "options": [
        "Teaching: explaining what a Product Goal is and how it relates to the Product Backlog",
        "Writing the Product Goal for the Product Owner so the team can get started",
        "Taking over the Product Backlog ordering until the Product Owner is ready",
        "Coaching: asking questions that help the Product Owner draw out the long-term objective from their own knowledge of patients and stakeholders",
        "Asking management to replace the Product Owner"
      ],
      "answer": [
        0,
        3
      ],
      "explanation": "The Scrum Master serves the Product Owner by helping with techniques for defining the Product Goal, and teaching and coaching are both fitting stances here. Writing the goal or ordering the backlog for them takes over the Product Owner's accountability, and asking for a replacement skips the support a new Product Owner needs."
    },
    {
      "id": "e1-q31",
      "domain": 7,
      "skill": "7.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "SwiftRoute Logistics now has six Scrum Teams working on one product and uses Nexus. Who is accountable for making sure a Done Integrated Increment is produced at least once every Sprint?",
      "options": [
        "Each team's Scrum Master, separately for their own team",
        "The Product Owner alone",
        "A separate QA department that integrates the work after the Sprint",
        "The Nexus Integration Team"
      ],
      "answer": [
        3
      ],
      "explanation": "In Nexus, the Nexus Integration Team is accountable for ensuring that a Done Integrated Increment is produced at least once every Sprint. The Scrum Teams still do the integration work, but leaving it to each team separately or to a QA group after the Sprint would hide integration problems until too late."
    },
    {
      "id": "e1-q32",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "At Harbor Lane Bank, who is accountable for creating a valuable, useful Increment every Sprint?",
      "options": [
        "The entire Scrum Team",
        "Only the Developers",
        "Only the Product Owner",
        "The Scrum Master"
      ],
      "answer": [
        0
      ],
      "explanation": "The whole Scrum Team is accountable for creating a valuable, useful Increment every Sprint, with the Developers, Product Owner and Scrum Master each contributing through their own accountabilities. Pinning it on one accountability misses that Scrum defines a single team with a shared outcome."
    },
    {
      "id": "e1-q33",
      "domain": 3,
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "hard",
      "question": "At Cedar Market's Sprint Planning, the Product Owner brings ten items. The Developers say they can realistically finish six, but the Product Owner insists on all ten. What is correct?",
      "options": [
        "The Product Owner decides how many items are selected, because they maximize value",
        "The Scrum Master decides as a neutral party",
        "The Developers select how many items to include, working with the Product Owner on which items best support the Sprint Goal",
        "They compromise on eight items to keep everyone happy"
      ],
      "answer": [
        2
      ],
      "explanation": "Through discussion with the Product Owner, the Developers select items from the Product Backlog for the Sprint, because they know their past performance, capacity and Definition of Done best. The Product Owner influences which items matter most, but forcing in more work than can be Done harms quality and transparency, and a mechanical compromise ignores the evidence."
    },
    {
      "id": "e1-q34",
      "domain": 1,
      "skill": "1.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Which practice at Meadowcare Clinics best reflects the lean thinking that Scrum draws on?",
      "options": [
        "Reducing waste by focusing on the essentials and getting fast feedback on small Increments",
        "Keeping every Developer 100% utilized at all times",
        "Writing complete specifications before any coding to avoid rework",
        "Batching all features into one big annual release"
      ],
      "answer": [
        0
      ],
      "explanation": "Lean thinking reduces waste and focuses on the essentials, which in Scrum shows up as small Increments and frequent feedback. Maximizing individual utilization, big up-front specifications and large release batches all tend to create waiting, rework and delayed learning, which lean thinking tries to remove."
    },
    {
      "id": "e1-q35",
      "domain": 4,
      "skill": "4.2.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "Mid-Sprint at SwiftRoute Logistics, the Developers learn that an extra piece of work is needed to reach the Sprint Goal. Which statements are true? (Choose two.)",
      "options": [
        "They must wait until the next Sprint Planning to add it",
        "The Sprint Backlog is updated throughout the Sprint as more is learned",
        "The Sprint Goal stays fixed, while the work needed to reach it can change",
        "The Product Owner must approve each task the Developers add",
        "The Sprint must be cancelled because the plan has changed"
      ],
      "answer": [
        1,
        2
      ],
      "explanation": "The Sprint Backlog is a highly visible, real-time picture of the Developers' work and is updated throughout the Sprint as they learn more, while the Sprint Goal remains the fixed commitment. The Developers own their plan, so they do not need task-by-task approval, and a changed plan is not a reason to cancel the Sprint."
    },
    {
      "id": "e1-q36",
      "domain": 5,
      "skill": "5.1.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "At Cedar Market, three Scrum Teams work on the same e-commerce product. Which statements about the Definition of Done are true? (Choose two.)",
      "options": [
        "The teams must mutually define and comply with the same Definition of Done",
        "Each team should keep its own Definition of Done to suit its style",
        "Work that does not meet the Definition of Done is not part of the Increment",
        "The Definition of Done is owned by the company's QA department",
        "The Definition of Done may be relaxed near a release date"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "When multiple Scrum Teams work together on a product, they must mutually define and comply with the same Definition of Done, and only work that meets it becomes part of the Increment. Separate definitions would make the combined Increment unreliable, and relaxing the standard under deadline pressure destroys the transparency it exists to provide."
    },
    {
      "id": "e1-q37",
      "domain": 6,
      "skill": "6.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "At Harbor Lane Bank, two Developers keep clashing over code review comments, and it is starting to hurt the team's collaboration. What is the Scrum Master's best first step?",
      "options": [
        "Report both Developers to their line manager",
        "Facilitate a conversation where both can share their views and agree on working agreements, so the team builds its own ability to resolve conflict",
        "Move them into separate sub-teams so they no longer review each other's code",
        "Do nothing, because self-managing teams must solve every issue alone"
      ],
      "answer": [
        1
      ],
      "explanation": "The Scrum Master supports self-management by helping the team handle conflict constructively, often by facilitating a conversation and helping it reach shared working agreements. Escalating to line management skips the team's own ability to resolve the issue, sub-teams do not exist in Scrum, and staying silent leaves an impediment in place."
    },
    {
      "id": "e1-q38",
      "domain": 3,
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "True or false: The Product Owner at Meadowcare Clinics must attend every Daily Scrum to answer the Developers' questions.",
      "options": [
        "True, because the Product Owner is a member of the Scrum Team",
        "True, but only during the first Sprint",
        "False: the Daily Scrum is for the Developers, and the Product Owner takes part as a Developer only when actively working on Sprint Backlog items",
        "False, because the Product Owner is never allowed to attend"
      ],
      "answer": [
        2
      ],
      "explanation": "The Daily Scrum is an event for the Developers; the Product Owner or Scrum Master participates as a Developer only if they are actively working on items in the Sprint Backlog. Being on the Scrum Team does not make attendance mandatory, but there is also no rule banning the Product Owner from being there."
    },
    {
      "id": "e1-q39",
      "domain": 2,
      "skill": "2.2.3",
      "type": "multi",
      "difficulty": "medium",
      "question": "In which ways does a Scrum Master serve the organization? (Choose three.)",
      "options": [
        "Leading, training and coaching the organization in its Scrum adoption",
        "Approving the budget for each Sprint",
        "Acting as the project manager who reports status upward",
        "Helping employees and stakeholders understand and enact an empirical approach for complex work",
        "Removing barriers between stakeholders and Scrum Teams"
      ],
      "answer": [
        0,
        3,
        4
      ],
      "explanation": "The Scrum Master serves the organization by leading, training and coaching its Scrum adoption, helping people understand an empirical approach, and removing barriers between stakeholders and Scrum Teams. Approving budgets and acting as a status-reporting project manager are not part of the accountability and pull the Scrum Master away from serving."
    },
    {
      "id": "e1-q40",
      "domain": 1,
      "skill": "1.2.2",
      "type": "single",
      "difficulty": "easy",
      "question": "A manager at SwiftRoute Logistics complains that the Scrum Guide does not explain how to write user stories or how to estimate. Why is that?",
      "options": [
        "The Guide is unfinished, and later versions will add these practices",
        "Scrum forbids user stories and estimation",
        "These details are kept in a separate certification manual",
        "Scrum is purposely incomplete: it defines only the parts needed to implement Scrum theory, and teams add practices within it"
      ],
      "answer": [
        3
      ],
      "explanation": "Scrum is a lightweight framework that is purposely incomplete, defining only what is needed to implement Scrum theory and leaving room for the team's own practices. User stories and estimation techniques are optional practices that can be used within Scrum; they are neither banned nor missing by accident."
    },
    {
      "id": "e1-q41",
      "domain": 4,
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "True or false: At Cedar Market, the Product Goal sits in the Product Backlog, and the rest of the Product Backlog emerges to define what will fulfil it.",
      "options": [
        "False, because the Product Goal belongs in the Sprint Backlog",
        "True, because the Product Goal is the commitment for the Product Backlog, and the backlog emerges to define \"what\" will fulfil it",
        "True, but only once the Product Owner has fixed the full scope in advance",
        "False: the Product Goal is the commitment for the Increment"
      ],
      "answer": [
        1
      ],
      "explanation": "The Product Goal is the commitment for the Product Backlog: it is in the Product Backlog, and the rest of the backlog emerges to define what will fulfil it. The Sprint Goal is the commitment for the Sprint Backlog and the Definition of Done is the commitment for the Increment, and emergence means scope is not fixed up front."
    },
    {
      "id": "e1-q42",
      "domain": 3,
      "skill": "3.2.2",
      "type": "single",
      "difficulty": "easy",
      "question": "Harbor Lane Bank's Scrum Teams run one-month Sprints. Which time-boxes apply to their Sprint Review and Sprint Retrospective?",
      "options": [
        "Sprint Review up to 2 hours; Sprint Retrospective up to 4 hours",
        "Sprint Review up to 8 hours; Sprint Retrospective up to 3 hours",
        "Sprint Review up to 4 hours; Sprint Retrospective up to 3 hours",
        "Sprint Review up to 4 hours; Sprint Retrospective up to 1.5 hours"
      ],
      "answer": [
        2
      ],
      "explanation": "For a one-month Sprint, the Sprint Review is time-boxed to a maximum of four hours and the Sprint Retrospective to a maximum of three hours; shorter Sprints usually have shorter events. Eight hours is the limit for Sprint Planning, not the Sprint Review."
    },
    {
      "id": "e1-q43",
      "domain": 2,
      "skill": "2.2.2",
      "type": "multi",
      "difficulty": "hard",
      "question": "Meadowcare Clinics' chief medical officer asks a Developer directly to add a new report to the current Sprint. Which statements are true? (Choose two.)",
      "options": [
        "The Developer should direct the request to the Product Owner, who decides what goes into the Product Backlog and in what order",
        "The Developer should add the report because the chief medical officer is senior",
        "For the Product Owner to succeed, the whole organization must respect their decisions, which are visible in the content and ordering of the Product Backlog",
        "The Scrum Master should add the report to the Sprint Backlog directly",
        "The chief medical officer may change the Sprint Goal at any time"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Those who want to change the Product Backlog do so by trying to convince the Product Owner, and the organization must respect the Product Owner's decisions for the role to work. Seniority does not bypass this, the Scrum Master does not manage the Sprint Backlog, and the Sprint Goal is not changed by stakeholders mid-Sprint."
    },
    {
      "id": "e1-q44",
      "domain": 6,
      "skill": "6.1.1",
      "type": "single",
      "difficulty": "hard",
      "question": "True or false: At SwiftRoute Logistics, servant leadership means the Scrum Master should do whatever any team member asks, including writing their code when they fall behind.",
      "options": [
        "True, because serving means fulfilling every request",
        "True, but only near the end of a Sprint",
        "False, because a Scrum Master is forbidden from ever writing code",
        "False: serving means helping the team become effective and self-managing, which can mean not doing the work for them so that dependence does not grow"
      ],
      "answer": [
        3
      ],
      "explanation": "The Scrum Master is a true leader who serves the Scrum Team by helping it become effective and self-managing, not by doing whatever is asked. Rescuing the team by writing its code can hide a planning or skills problem and build dependence, although the Scrum Guide does not strictly forbid a Scrum Master from also doing development work."
    },
    {
      "id": "e1-q45",
      "domain": 1,
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "hard",
      "question": "At Harbor Lane Bank's Sprint Review, usage data shows the new loan calculator is used far less than expected. Which response best demonstrates adaptation?",
      "options": [
        "Record the data in a report for next year's planning cycle",
        "Continue with the planned roadmap, because the Product Goal is a commitment",
        "Adjust the Product Backlog as soon as possible, for example by reordering items to explore why usage is low",
        "Wait for three more Sprints of data before considering any change"
      ],
      "answer": [
        2
      ],
      "explanation": "When inspection shows that something has drifted outside acceptable limits, adjustments should be made as soon as possible, and the Sprint Review is designed to adapt the Product Backlog. Saving the insight for an annual cycle or waiting several Sprints slows learning, and a Product Goal does not lock in a specific roadmap."
    },
    {
      "id": "e1-q46",
      "domain": 5,
      "skill": "5.1.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "A Scrum Team at Cedar Market has built up technical debt in its checkout code. Which statements are true? (Choose two.)",
      "options": [
        "Technical debt is only the Product Owner's problem",
        "Making the debt transparent, for example as Product Backlog items, helps the Product Owner and team make informed decisions",
        "Lowering quality is acceptable when it helps meet a Sprint Goal",
        "Quality does not decrease during the Sprint, and a strong Definition of Done helps prevent new debt",
        "Technical debt should be hidden from stakeholders to protect the team"
      ],
      "answer": [
        1,
        3
      ],
      "explanation": "Transparency lets the Scrum Team and Product Owner weigh technical debt against new features, and the Scrum Guide is clear that quality does not decrease during a Sprint. Debt is a whole-team concern, and trading quality for a Sprint Goal or hiding debt from stakeholders makes future work slower and less predictable."
    },
    {
      "id": "e1-q47",
      "domain": 3,
      "skill": "3.2.3",
      "type": "multi",
      "difficulty": "medium",
      "question": "During the Sprint Retrospective at Meadowcare Clinics, which topics may the Scrum Team inspect? (Choose three.)",
      "options": [
        "Individuals and their interactions",
        "A detailed plan for the next three releases",
        "Processes and tools",
        "Individual performance ratings for HR",
        "The Definition of Done"
      ],
      "answer": [
        0,
        2,
        4
      ],
      "explanation": "The Scrum Team inspects how the last Sprint went with regard to individuals, interactions, processes, tools and its Definition of Done, and identifies the most helpful changes. Detailed release planning is not the purpose of the event, and performance ratings for HR would undermine the openness it relies on."
    },
    {
      "id": "e1-q48",
      "domain": 4,
      "skill": "4.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A director at SwiftRoute Logistics wants the Scrum Team to promise a firm delivery date nine months away for a large set of features. What is the best response?",
      "options": [
        "Offer a forecast based on what has actually been delivered so far, and update it each Sprint as more is learned",
        "Commit to the date and plan to add people later if needed",
        "Refuse to give any forecast, because Scrum forbids them",
        "Accept the date and lower quality later if needed to meet it"
      ],
      "answer": [
        0
      ],
      "explanation": "Scrum supports forecasting, but forward-looking decisions should rest on what has already happened, and forecasts are revisited as new information arrives. Refusing all forecasts is not required by Scrum, while promising a fixed date regardless of evidence often leads to lowered quality or late surprises."
    },
    {
      "id": "e1-q49",
      "domain": 2,
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "At Harbor Lane Bank, one Developer keeps skipping the code review step that the team agreed to in its Definition of Done. Who should address this first?",
      "options": [
        "The line manager, through the annual performance review",
        "The Product Owner, because they own the Product Backlog",
        "The Scrum Master, by enforcing the rule",
        "The other Developers, who hold each other accountable as professionals"
      ],
      "answer": [
        3
      ],
      "explanation": "Developers are accountable for holding each other accountable as professionals and for instilling quality by adhering to the Definition of Done. The Scrum Master can coach the team if it struggles, but enforcing rules or escalating to a line manager first undermines the team's self-management."
    },
    {
      "id": "e1-q50",
      "domain": 1,
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A Scrum Team at SwiftRoute Logistics agreed on a Sprint Goal, but halfway through the Sprint several members are pulled onto unrelated tasks by other managers. Which Scrum value is most at risk?",
      "options": [
        "Courage",
        "Focus",
        "Openness",
        "Respect"
      ],
      "answer": [
        1
      ],
      "explanation": "Focus means the Scrum Team's primary attention is on the work of the Sprint so it can make the best possible progress toward its goals, and constant pulls onto unrelated tasks break that. Respect may also suffer, but the most direct threat is to the team's focus on the Sprint Goal."
    },
    {
      "id": "e1-q51",
      "domain": 7,
      "skill": "7.1.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which statements describe Nexus? (Choose two.)",
      "options": [
        "It typically applies to roughly three to nine Scrum Teams working on a single product",
        "Each Scrum Team keeps its own separate Product Backlog",
        "It removes the need for each team's Sprint Retrospective",
        "It adds a Nexus Integration Team and focuses on producing an Integrated Increment",
        "It requires a separate Product Owner for every team"
      ],
      "answer": [
        0,
        3
      ],
      "explanation": "Nexus is a framework for roughly three to nine Scrum Teams working from a single Product Backlog toward one Integrated Increment, and it adds the Nexus Integration Team to manage integration. There is still one Product Owner and one Product Backlog, and each team keeps its own Retrospective alongside the Nexus Sprint Retrospective."
    },
    {
      "id": "e1-q52",
      "domain": 3,
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "True or false: At Cedar Market, only the Product Owner has the authority to cancel a Sprint, and this may happen if the Sprint Goal becomes obsolete.",
      "options": [
        "False, because the Scrum Master can cancel a Sprint when the team is struggling",
        "True, because only the Product Owner can cancel a Sprint, and it may be done when the Sprint Goal becomes obsolete",
        "True, but only with formal approval from the stakeholders",
        "False: a Sprint can never be cancelled once it has started"
      ],
      "answer": [
        1
      ],
      "explanation": "A Sprint could be cancelled if the Sprint Goal becomes obsolete, and only the Product Owner has the authority to do so. A struggling team is a reason to inspect and adapt, not for the Scrum Master to cancel, and stakeholder approval is not required."
    },
    {
      "id": "e1-q53",
      "domain": 4,
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "At Harbor Lane Bank, when is a Product Backlog item usually considered ready for selection in Sprint Planning?",
      "options": [
        "When it can be Done by the Scrum Team within one Sprint",
        "When business analysts have signed off a full specification",
        "When every task in it has an hour estimate",
        "When it has been in the Product Backlog for at least one Sprint"
      ],
      "answer": [
        0
      ],
      "explanation": "Items that can be Done by the Scrum Team within one Sprint are deemed ready for selection, and refinement helps bring the top items to that level. Signed specifications, hour estimates per task and waiting time are not criteria in the Scrum Guide and can add waste."
    },
    {
      "id": "e1-q54",
      "domain": 6,
      "skill": "6.2.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "Meadowcare Clinics is adopting Scrum across several departments, and many middle managers feel unsure of their place. Which Scrum Master actions help? (Choose three.)",
      "options": [
        "Telling the managers they no longer have any role",
        "Helping managers see how they can support self-managing teams, for example by removing organizational impediments",
        "Planning and advising Scrum implementations within the organization",
        "Asking managers to assign tasks to Developers so they feel included",
        "Helping stakeholders learn an empirical approach through transparency and Sprint Reviews"
      ],
      "answer": [
        1,
        2,
        4
      ],
      "explanation": "Part of the Scrum Master's service to the organization is planning and advising Scrum implementations, helping people understand an empirical approach and removing barriers between stakeholders and Scrum Teams; showing managers a supportive role fits all of this. Telling managers they have no role creates resistance, and handing them task assignment undermines the Developers' self-management."
    },
    {
      "id": "e1-q55",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A Scrum Team at SwiftRoute Logistics has grown to 14 people, and coordination is slowing it down. What should the team consider?",
      "options": [
        "Splitting into a front-end sub-team and a back-end sub-team under one team lead",
        "Keeping the team as it is, because team size does not matter in Scrum",
        "Reorganizing into multiple cohesive Scrum Teams focused on the same product, sharing the same Product Goal, Product Backlog and Product Owner",
        "Appointing a second Product Owner for the extra people"
      ],
      "answer": [
        2
      ],
      "explanation": "The Scrum Guide notes that teams that grow too large should consider reorganizing into multiple cohesive Scrum Teams, each focused on the same product and sharing one Product Goal, Product Backlog and Product Owner. Sub-teams with a lead create a hierarchy inside the team, and a second Product Owner would split the single accountability for value."
    },
    {
      "id": "e1-q56",
      "domain": 1,
      "skill": "1.2.2",
      "type": "single",
      "difficulty": "easy",
      "question": "A new executive at Meadowcare Clinics asks for a one-sentence description of Scrum. Which is most accurate?",
      "options": [
        "A lightweight framework that helps people, teams and organizations generate value through adaptive solutions for complex problems",
        "A complete methodology that prescribes every practice a team must follow",
        "A phased project management process with sign-offs between phases",
        "A set of software engineering practices for writing better code"
      ],
      "answer": [
        0
      ],
      "explanation": "The Scrum Guide describes Scrum as a lightweight framework that helps people, teams and organizations generate value through adaptive solutions for complex problems. It is deliberately not a complete methodology or a phase-gate process, and it is not limited to software engineering practices."
    },
    {
      "id": "e1-q57",
      "domain": 1,
      "skill": "1.1.2",
      "type": "single",
      "difficulty": "hard",
      "question": "True or false: At Harbor Lane Bank, incremental delivery means the first release must contain every planned feature in a basic form.",
      "options": [
        "True, because each Increment must touch every planned feature",
        "True, but only for products in regulated industries",
        "False: incremental delivery builds usable value in small pieces, each Increment adding to the previous ones, ordered by value and learning",
        "False, because Scrum releases only once, at the end of the product"
      ],
      "answer": [
        2
      ],
      "explanation": "Each Increment is additive to all prior Increments and must be usable, and the Product Owner orders the work by value and what the team needs to learn. Nothing requires spreading a thin layer across every planned feature, and Scrum encourages frequent releases rather than one at the end."
    },
    {
      "id": "e1-q58",
      "domain": 5,
      "skill": "5.1.3",
      "type": "single",
      "difficulty": "medium",
      "question": "During one Sprint, a Scrum Team at Cedar Market created and released three Increments to customers. What is presented at the Sprint Review?",
      "options": [
        "Nothing, because the work has already been released",
        "Only the last Increment, because it replaces the earlier ones",
        "Only items that were not released yet",
        "The sum of the Increments, so the Scrum Team and stakeholders can inspect the outcome and decide what to do next"
      ],
      "answer": [
        3
      ],
      "explanation": "Multiple Increments may be created within a Sprint, and their sum is presented at the Sprint Review to support empiricism. Releasing early does not remove the need to inspect the outcome with stakeholders, and each Increment adds to the earlier ones rather than replacing them."
    },
    {
      "id": "e1-q59",
      "domain": 2,
      "skill": "2.2.3",
      "type": "single",
      "difficulty": "easy",
      "question": "At SwiftRoute Logistics, who is accountable for establishing Scrum as defined in the Scrum Guide?",
      "options": [
        "The Scrum Master",
        "The Product Owner",
        "The most senior Developer",
        "The project management office"
      ],
      "answer": [
        0
      ],
      "explanation": "The Scrum Master is accountable for establishing Scrum as defined in the Scrum Guide, by helping everyone understand Scrum theory and practice within the team and the organization. The Product Owner's accountability is maximizing value, and seniority or a project office has no such accountability in Scrum."
    },
    {
      "id": "e1-q60",
      "domain": 4,
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "hard",
      "question": "At Harbor Lane Bank, the Sprint Goal is \"let customers freeze a lost card in the app.\" Midway, the Product Owner wants to switch to a fraud-alert feature because a competitor launched one. The card-freeze goal is still valuable. What is correct?",
      "options": [
        "The Product Owner changes the Sprint Goal, and the Developers adjust their plan",
        "The Sprint Goal stays fixed; the Product Owner adds the fraud-alert work to the Product Backlog and can order it for an upcoming Sprint",
        "The Developers deliver both goals by working overtime",
        "The Scrum Master decides which goal the team should pursue"
      ],
      "answer": [
        1
      ],
      "explanation": "The Sprint Goal is the commitment for the Sprint Backlog and should not be changed in a way that endangers it while it is still valuable. New ideas go into the Product Backlog for the Product Owner to order; cancellation is only an option if the goal became obsolete, and overtime or a Scrum Master ruling are not how Scrum handles this."
    }
  ]
});
