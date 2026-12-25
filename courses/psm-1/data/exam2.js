/* Practice exam 2 for PSM I. All questions are our own writing (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];
window.COURSE_DATA.exams.push({
  "id": "exam2",
  "title": "Practice Exam 2",
  "durationMinutes": 45,
  "description": "60 questions in 45 minutes, the same pace as the real exam (80 in 60). Domain mix follows our study weights. Slightly harder than Practice Exam 1, with more 'best answer' judgement calls.",
  "questions": [
    {
      "id": "e2-q01", "domain": 3, "skill": "3.1.1", "type": "single", "difficulty": "medium",
      "question": "Halfway through a Sprint at Lanternfly Games, the publisher asks for an extra trailer build feature. Adding it now would put the Sprint Goal at risk. What should happen?",
      "options": [
        "The Developers add the work and extend the Sprint by a few days to fit it in",
        "The Scrum Master decides whether the request is important enough to add",
        "The request goes to the Product Owner, who can order it in the Product Backlog for a future Sprint; no changes that endanger the Sprint Goal are made during the Sprint",
        "The Developers quietly swap out an item of similar size so the publisher is satisfied"
      ],
      "answer": [2],
      "explanation": "During the Sprint, no changes are made that would endanger the Sprint Goal, and the Product Owner manages new requests through the Product Backlog. Extending the Sprint breaks its fixed length, and swapping work quietly hides a change that threatens the goal and removes transparency."
    },
    {
      "id": "e2-q02", "domain": 1, "skill": "1.1.1", "type": "single", "difficulty": "easy",
      "question": "A team at a city permit office puts all of its work, blockers and progress on a board that everyone, including stakeholders, can see. Which pillar of empiricism does this MOST directly support?",
      "options": ["Transparency", "Adaptation", "Inspection", "Self-management"],
      "answer": [0],
      "explanation": "Making work and progress visible to those doing and receiving the work is transparency. Transparency enables inspection, and inspection enables adaptation, but the visible board itself is the transparency part; self-management is a team trait, not a pillar."
    },
    {
      "id": "e2-q03", "domain": 2, "skill": "2.2.2", "type": "multi", "difficulty": "medium",
      "question": "The Product Owner of an online university's course platform asks which Product Backlog activities they are accountable for. (Choose two.)",
      "options": [
        "Estimating the size of Product Backlog items on behalf of the Developers",
        "Ordering Product Backlog items",
        "Deciding how many items the Developers take into the Sprint",
        "Assigning Sprint Backlog tasks to individual Developers",
        "Developing and explicitly communicating the Product Goal"
      ],
      "answer": [1, 4],
      "explanation": "The Product Owner is accountable for effective Product Backlog management, which includes developing and communicating the Product Goal and ordering Product Backlog items. Sizing is done by the Developers who will do the work, the Developers decide how much they can take into a Sprint, and they also decide who does what."
    },
    {
      "id": "e2-q04", "domain": 4, "skill": "4.2.1", "type": "single", "difficulty": "hard",
      "question": "Mid-Sprint, the firmware team at a tractor manufacturer finds that one selected item is far more complex than expected. The Sprint Goal can still be reached if some scope is dropped. What is the BEST course of action?",
      "options": [
        "Rewrite the Sprint Goal so it matches what can be finished",
        "Keep every item and work overtime so the forecast is met",
        "Ask the Product Owner to cancel the Sprint and plan again",
        "The Developers work with the Product Owner to renegotiate the scope of the Sprint Backlog while keeping the Sprint Goal"
      ],
      "answer": [3],
      "explanation": "The Sprint Goal is the commitment for the Sprint Backlog and stays fixed; when work turns out differently than expected, the Developers collaborate with the Product Owner to adjust scope. Changing the goal removes the focus it gives, overtime puts quality and sustainability at risk, and cancelling is meant for when the Sprint Goal becomes obsolete, which it has not."
    },
    {
      "id": "e2-q05", "domain": 6, "skill": "6.1.1", "type": "single", "difficulty": "medium",
      "question": "True or false: As a true leader who serves, the Scrum Master should step in and assign work when Developers are slow to pick up Sprint Backlog items.",
      "options": [
        "True, because the Scrum Master is accountable for the Scrum Team's effectiveness",
        "True, but only for teams that are new to Scrum",
        "False, because Developers are self-managing and decide who does what; the Scrum Master coaches them toward self-management instead",
        "False, because the Product Owner is the one who assigns work"
      ],
      "answer": [2],
      "explanation": "Developers decide internally who does what, when and how, and the Scrum Master serves them by coaching self-management rather than directing. Being accountable for effectiveness does not turn the Scrum Master into a task manager, and the Product Owner does not assign work either."
    },
    {
      "id": "e2-q06", "domain": 1, "skill": "1.2.1", "type": "single", "difficulty": "medium",
      "question": "At the Daily Scrum, a Developer at a regional broadcaster says that a change they merged yesterday broke the subtitle pipeline, and asks for help fixing it. Which Scrum values does this BEST show?",
      "options": ["Focus and commitment", "Openness and courage", "Respect and focus", "Commitment and respect"],
      "answer": [1],
      "explanation": "Admitting a mistake to the team is openness about the work and its challenges, and it takes courage to raise it. Commitment and focus matter too, but the striking behaviour here is being open and brave about a problem rather than hiding it."
    },
    {
      "id": "e2-q07", "domain": 5, "skill": "5.1.1", "type": "single", "difficulty": "hard",
      "question": "An electronics manufacturer's organizational Definition of Done requires automated regression tests. Two Scrum Teams build the same factory-monitoring product, and each wants to add different extra criteria. What is the BEST approach?",
      "options": [
        "Each team keeps its own Definition of Done, as long as both meet the organizational standard",
        "The teams drop the organizational standard and write a fresh Definition of Done together",
        "The Product Owner decides the Definition of Done for both teams",
        "The two teams agree on one shared Definition of Done for the product, at least as strict as the organizational standard and stricter if they agree"
      ],
      "answer": [3],
      "explanation": "When several Scrum Teams work on one product, they must mutually define and follow the same Definition of Done, and an organizational standard is the minimum. Separate definitions would make the integrated Increment's quality unclear, and the Definition of Done is not set by the Product Owner alone."
    },
    {
      "id": "e2-q08", "domain": 2, "skill": "2.1.1", "type": "single", "difficulty": "medium",
      "question": "A state education agency forms a Scrum Team of 14 people and splits it into a 'front-end sub-team' and a 'testing sub-team', each with a lead. What is the BEST advice?",
      "options": [
        "Keep the sub-teams but have both leads report to the Scrum Master",
        "Consider reorganizing into multiple cohesive Scrum Teams, each cross-functional, sharing the same Product Goal, Product Backlog and Product Owner",
        "Keep one team of 14 but remove the leads",
        "Turn the testing sub-team into a separate team that tests the other team's work"
      ],
      "answer": [1],
      "explanation": "A Scrum Team has no sub-teams or hierarchies, and when it grows too large it should consider splitting into several cohesive, cross-functional Scrum Teams focused on the same product. A separate testing team breaks cross-functionality and creates hand-offs, and simply removing leads leaves a team that is larger than is usually effective."
    },
    {
      "id": "e2-q09", "domain": 3, "skill": "3.2.1", "type": "multi", "difficulty": "medium",
      "question": "A games studio's new Scrum Master is setting up the Daily Scrum. Which statements are correct? (Choose two.)",
      "options": [
        "The Scrum Master must run it and keep it to 15 minutes",
        "It is the only time in the day when Developers may change their plan",
        "It is a 15-minute event for the Developers of the Scrum Team",
        "Each attendee must answer the same three questions",
        "The Developers can use any structure and techniques, as long as it focuses on progress toward the Sprint Goal and produces an actionable plan"
      ],
      "answer": [2, 4],
      "explanation": "The Daily Scrum is a 15-minute event for the Developers, who may choose its structure as long as it inspects progress toward the Sprint Goal. The Scrum Master ensures it happens but does not have to run it, the three questions are no longer required, and Developers can adapt their plan at any time during the day."
    },
    {
      "id": "e2-q10", "domain": 4, "skill": "4.1.1", "type": "single", "difficulty": "medium",
      "question": "During refinement for a public library app, a stakeholder asks who should give the size estimates for Product Backlog items. What is the correct answer?",
      "options": [
        "The Developers who will be doing the work, with the Product Owner helping them understand the items and trade-offs",
        "The Product Owner, because they are accountable for the Product Backlog",
        "The Scrum Master, to keep estimates consistent across Sprints",
        "The stakeholders who requested the items"
      ],
      "answer": [0],
      "explanation": "The Developers who will do the work are responsible for sizing; the Product Owner may influence them by helping them understand and select trade-offs. The Product Owner is accountable for the Product Backlog, but that does not include estimating work they will not do."
    },
    {
      "id": "e2-q11", "domain": 1, "skill": "1.1.2", "type": "single", "difficulty": "easy",
      "question": "True or false: Scrum uses an iterative, incremental approach to improve predictability and control risk.",
      "options": [
        "True, because frequent Increments and inspections let the team learn early and reduce risk",
        "True, but only when the requirements are fully known up front",
        "False, because Scrum aims at speed, not predictability",
        "False: in Scrum, predictability comes from detailed up-front planning"
      ],
      "answer": [0],
      "explanation": "Scrum works in short cycles so that the team inspects real results often, which improves predictability and limits risk. It is designed for complex work where requirements are not fully known, and it relies on empiricism rather than detailed up-front plans."
    },
    {
      "id": "e2-q12", "domain": 7, "skill": "7.1.1", "type": "multi", "difficulty": "hard",
      "question": "A streaming media company has four Scrum Teams building one video player product. Which statements must be true? (Choose three.)",
      "options": [
        "Each team has its own Product Owner, coordinated by a chief Product Owner",
        "All teams work from one Product Backlog",
        "Each team defines its own Product Goal",
        "All teams share the same Definition of Done for the product",
        "All teams work toward the same Product Goal"
      ],
      "answer": [1, 3, 4],
      "explanation": "Multiple Scrum Teams on the same product share one Product Backlog, one Product Owner, one Product Goal and one Definition of Done. Several Product Owners or several Product Goals for the same product would break the single source of ordering and the shared direction that Scrum relies on."
    },
    {
      "id": "e2-q13", "domain": 2, "skill": "2.2.3", "type": "single", "difficulty": "hard",
      "question": "A school district's IT director asks the Scrum Master for a weekly report of each Developer's individual velocity. What is the BEST response?",
      "options": [
        "Produce the report, since the Scrum Master serves the organization",
        "Ask the Product Owner to produce the report instead",
        "Refuse and give no further explanation, since Scrum does not track individuals",
        "Explore what the director really needs to know, explain how individual metrics can undermine team accountability and self-management, and offer better sources such as the Sprint Review and the Increment"
      ],
      "answer": [3],
      "explanation": "Serving the organization means helping it understand and work with empiricism, not simply supplying any requested data. The Scrum Team is accountable as a whole, so individual velocity harms collaboration; a flat refusal without helping the director find useful information is not serving them either."
    },
    {
      "id": "e2-q14", "domain": 3, "skill": "3.1.2", "type": "single", "difficulty": "medium",
      "question": "The Product Owner of a national tax portal comes to Sprint Planning with a draft Sprint Goal already written. Who finalizes the Sprint Goal?",
      "options": [
        "The Product Owner alone, before the event starts",
        "The whole Scrum Team, collaborating during Sprint Planning; the Product Owner proposes how the product could increase its value",
        "The Developers alone, after they select the items",
        "The Scrum Master, as facilitator of Sprint Planning"
      ],
      "answer": [1],
      "explanation": "The Product Owner brings a proposal, but the whole Scrum Team collaborates to define the Sprint Goal, and it must be finalized before the end of Sprint Planning. A draft is welcome, but treating it as already decided skips the collaboration the event exists for."
    },
    {
      "id": "e2-q15", "domain": 6, "skill": "6.2.1", "type": "single", "difficulty": "hard",
      "question": "Developers at an automotive parts plant need access to a plant test environment controlled by another department, which takes weeks to grant. They have tried to solve it themselves without success. What should the Scrum Master do?",
      "options": [
        "Tell the Developers that, as a self-managing team, impediments are theirs to solve",
        "Ask the Product Owner to remove every item that needs the environment",
        "Make the Sprints longer so the lead time fits inside one Sprint",
        "Work with the other department and its management to change how access is granted, keeping the team informed"
      ],
      "answer": [3],
      "explanation": "Causing the removal of impediments to the team's progress is part of the Scrum Master's service, especially when the cause lies outside the team's control. Self-management does not mean leaving the team stuck once they have tried, and longer Sprints or dropping valuable work only hide the problem."
    },
    {
      "id": "e2-q16", "domain": 1, "skill": "1.2.2", "type": "multi", "difficulty": "medium",
      "question": "A university course coordinator is updating a Scrum module to match the 2020 Scrum Guide. Which changes did the 2020 version bring? (Choose three.)",
      "options": [
        "Made the three Daily Scrum questions mandatory",
        "Introduced the Product Goal",
        "Added a required 'Sprint Zero' before the first Sprint",
        "Used 'self-managing' instead of 'self-organizing'",
        "Removed the separate Development Team, so there is one Scrum Team of Product Owner, Scrum Master and Developers"
      ],
      "answer": [1, 3, 4],
      "explanation": "The 2020 Guide added the Product Goal, described the team as self-managing, and removed the idea of a team within a team by speaking of Developers in one Scrum Team. It actually removed the three Daily Scrum questions as a requirement, and Scrum has never included a Sprint Zero."
    },
    {
      "id": "e2-q17", "domain": 4, "skill": "4.1.2", "type": "single", "difficulty": "medium",
      "question": "A rival release changes the market, and the Product Owner at a mobile games studio sees that the current Product Goal no longer makes sense. What can the Product Owner do?",
      "options": [
        "Abandon the current Product Goal and set a new one; the Scrum Team works toward one Product Goal at a time",
        "Nothing; the Product Goal is a commitment and must be fulfilled before it can change",
        "Add a second Product Goal and run both in parallel",
        "Wait for the Sprint Retrospective to propose a change"
      ],
      "answer": [0],
      "explanation": "A Product Goal must be fulfilled or abandoned before the team takes on the next one, so abandoning it when it no longer makes sense is allowed. Being a commitment means it gives focus, not that it can never change, and running two Product Goals at once is not how Scrum works."
    },
    {
      "id": "e2-q18", "domain": 2, "skill": "2.2.1", "type": "single", "difficulty": "medium",
      "question": "True or false: At a newspaper's digital team, the quality of each Increment is the job of the one dedicated tester, who approves work against the Definition of Done.",
      "options": [
        "True, because someone must be clearly accountable for quality",
        "True, but only when the organization requires a formal QA sign-off",
        "False, because quality is the Product Owner's accountability",
        "False, because all Developers are accountable for instilling quality by following the Definition of Done; Scrum has no tester title"
      ],
      "answer": [3],
      "explanation": "The Developers as a group are accountable for instilling quality by adhering to the Definition of Done, and Scrum recognizes no special titles within the team. Quality is not handed to a single tester or to the Product Owner; the Product Owner focuses on value."
    },
    {
      "id": "e2-q19", "domain": 5, "skill": "5.1.2", "type": "single", "difficulty": "medium",
      "question": "At the end of a Sprint at a vehicle licensing agency, one item is coded but its security review, required by the Definition of Done, is not finished. What should happen to it?",
      "options": [
        "Show it at the Sprint Review as 90% done",
        "Release it and finish the review next Sprint",
        "It goes back to the Product Backlog for future consideration; it is not part of the Increment",
        "Extend the Sprint by a day to finish it"
      ],
      "answer": [2],
      "explanation": "Work that does not meet the Definition of Done cannot be released or presented at the Sprint Review; it returns to the Product Backlog. Showing partial work gives stakeholders a false picture, and the Sprint is never extended."
    },
    {
      "id": "e2-q20", "domain": 3, "skill": "3.2.2", "type": "single", "difficulty": "hard",
      "question": "At a media company, the head of product wants the Sprint Review to become the formal sign-off gate before any Increment can be released. What is the BEST response from the Scrum Master?",
      "options": [
        "Agree, because a formal gate gives stakeholders control over releases",
        "Explain that the Sprint Review should never be a gate to releasing value; Increments that meet the Definition of Done can be released earlier, and the Review is a working session to inspect the outcome and adapt the Product Backlog",
        "Move the sign-off to the Sprint Retrospective instead",
        "Have the Scrum Master approve each release so the decision stays neutral"
      ],
      "answer": [1],
      "explanation": "Increments can be delivered to stakeholders before the end of the Sprint, and the Sprint Review is not a release gate. The Retrospective is about how the team works, and making the Scrum Master an approver confuses accountabilities."
    },
    {
      "id": "e2-q21", "domain": 1, "skill": "1.1.1", "type": "multi", "difficulty": "hard",
      "question": "At an industrial pump maker, which situations show a lack of transparency that makes inspection unreliable? (Choose two.)",
      "options": [
        "The Scrum Master updates the burn-down chart only on Fridays, while the Developers discuss their real progress privately",
        "The Product Backlog is visible to stakeholders and ordered by the Product Owner",
        "The Developers change their plan after the Daily Scrum",
        "Items are reported as Done although the integration tests required by the Definition of Done were skipped",
        "Stakeholders inspect the working Increment at the Sprint Review"
      ],
      "answer": [0, 3],
      "explanation": "Inspection without transparency is misleading: a chart that does not reflect real progress and 'Done' items that do not meet the Definition of Done both give people a false picture. A visible Product Backlog, adapting the plan and inspecting the Increment with stakeholders are signs of healthy empiricism."
    },
    {
      "id": "e2-q22", "domain": 4, "skill": "4.2.2", "type": "single", "difficulty": "hard",
      "question": "An electronics plant manager wants a guaranteed release date taken from the team's burn-up chart projection. What should the Scrum Team do?",
      "options": [
        "Commit to the projected date, since the chart is based on real data",
        "Refuse to give any forecast, because Scrum does not allow forecasting",
        "Add a 30% buffer to the projected date and commit to that",
        "Share the projection as a forecast that will be inspected again every Sprint, explaining that such practices do not replace empiricism and the date may move as the team learns"
      ],
      "answer": [3],
      "explanation": "Burn-ups and similar practices can help forecast, but in complex work only what has already happened can be used for forward-looking decisions, so forecasts are updated as the team learns. Committing to a fixed date, even with a buffer, treats a forecast as a promise, while refusing any forecast ignores a useful tool."
    },
    {
      "id": "e2-q23", "domain": 6, "skill": "6.1.2", "type": "single", "difficulty": "medium",
      "question": "The Developers at an online university keep asking the Scrum Master how to split large items. Instead of telling them, the Scrum Master asks open questions that help them find their own approach. Which stance is this?",
      "options": ["Teaching", "Mentoring", "Coaching", "Directing"],
      "answer": [2],
      "explanation": "Asking questions that help people discover their own answers is coaching. Teaching would explain a technique directly, mentoring shares personal experience, and directing is not a Scrum Master stance."
    },
    {
      "id": "e2-q24", "domain": 2, "skill": "2.2.2", "type": "single", "difficulty": "easy",
      "question": "At a ministry, three department heads want to act jointly as the Product Owner of a new citizen portal. What is correct?",
      "options": [
        "That is fine if they decide by majority vote",
        "They should take turns as Product Owner, one per Sprint",
        "The Scrum Master should chair the committee",
        "The Product Owner is one person, not a committee; the department heads can influence the Product Backlog by convincing that person"
      ],
      "answer": [3],
      "explanation": "The Product Owner is one person, who may represent the needs of many stakeholders. A committee or rotation blurs accountability for value and makes decisions slow and unclear."
    },
    {
      "id": "e2-q25", "domain": 3, "skill": "3.2.3", "type": "single", "difficulty": "medium",
      "question": "True or false: The most helpful improvements found in a Sprint Retrospective may be added to the Sprint Backlog for the next Sprint.",
      "options": [
        "True, because the team should address the most helpful changes as soon as possible, and they may even go into the next Sprint Backlog",
        "True, but only if the Product Owner approves each improvement",
        "False, because improvements can only go into the Product Backlog",
        "False: the Retrospective only identifies issues; acting on them is management's job"
      ],
      "answer": [0],
      "explanation": "The Scrum Team picks the most impactful improvements and addresses them quickly; they may be added to the Sprint Backlog for the next Sprint. Improvement is owned by the Scrum Team, not handed to management or held up for separate approval."
    },
    {
      "id": "e2-q26", "domain": 1, "skill": "1.2.1", "type": "single", "difficulty": "hard",
      "question": "At a regional transport authority, team members avoid raising concerns at the Sprint Retrospective because their department manager always attends. What is the MOST likely issue, and the best action?",
      "options": [
        "The team lacks commitment; ask the Product Owner to set stricter goals",
        "Openness and courage depend on trust; the Scrum Master explores with the team and the manager how the manager's presence affects safety, for example agreeing that the Retrospective is for the Scrum Team",
        "Respect means including management, so the manager should facilitate the Retrospective",
        "The Scrum values are optional, so focus on running the events correctly"
      ],
      "answer": [1],
      "explanation": "Openness and courage grow only where people feel safe and trust each other; the Retrospective is an event for the Scrum Team. Stricter goals or a manager facilitating would likely make people speak up even less, and the values are central to making Scrum work, not optional."
    },
    {
      "id": "e2-q27", "domain": 4, "skill": "4.1.1", "type": "multi", "difficulty": "medium",
      "question": "Which statements about Product Backlog refinement are correct? (Choose two.)",
      "options": [
        "It is an ongoing activity that breaks items down and adds detail such as description, order and size",
        "It is a formal Scrum event timeboxed to 10% of the Sprint",
        "Only the Product Owner may refine items",
        "The whole Product Backlog must be refined before the first Sprint",
        "Items that can be Done by the Scrum Team within one Sprint are seen as ready for selection at Sprint Planning"
      ],
      "answer": [0, 4],
      "explanation": "Refinement is an ongoing activity, not an event, that adds detail and makes items small enough to be Done in a Sprint. The Developers take part in it, it has no fixed timebox in the Guide, and refining everything up front would waste effort on items that may change."
    },
    {
      "id": "e2-q28", "domain": 2, "skill": "2.1.1", "type": "multi", "difficulty": "hard",
      "question": "A broadcaster's managers ask what makes a Scrum Team according to the 2020 Scrum Guide. (Choose three.)",
      "options": [
        "It is cross-functional: its members have all the skills needed to create value each Sprint",
        "It contains a Development Team sub-group led by a technical lead",
        "It is self-managing: its members decide internally who does what, when and how",
        "The Scrum Master allocates the work within the team",
        "The whole Scrum Team is accountable for creating a valuable, useful Increment every Sprint"
      ],
      "answer": [0, 2, 4],
      "explanation": "A Scrum Team is cross-functional, self-managing and accountable as a whole for a valuable, useful Increment every Sprint. It has no sub-teams or hierarchies, and the Scrum Master does not allocate work."
    },
    {
      "id": "e2-q29", "domain": 5, "skill": "5.1.3", "type": "single", "difficulty": "medium",
      "question": "A streaming service team creates Increments that meet the Definition of Done on day 3 and day 7 of a two-week Sprint. The Product Owner wants to release each one right away. Is that allowed?",
      "options": [
        "No, they must wait until after the Sprint Review",
        "Only if the Scrum Master approves the release",
        "Yes; an Increment can be delivered as soon as it meets the Definition of Done, and the Sprint Review still inspects the work as a whole",
        "Only in the last Sprint before a planned release"
      ],
      "answer": [2],
      "explanation": "Several Increments may be created in a Sprint, and they can be delivered to stakeholders before the Sprint ends. The Sprint Review is not a gate for release, and release decisions do not need the Scrum Master's approval."
    },
    {
      "id": "e2-q30", "domain": 3, "skill": "3.1.1", "type": "single", "difficulty": "hard",
      "question": "Halfway through a Sprint, new legislation makes the Sprint Goal of a government benefits team obsolete. What is the MOST appropriate action?",
      "options": [
        "The Scrum Master cancels the Sprint, since they are accountable for Scrum",
        "The Product Owner may cancel the Sprint, because the Sprint Goal has become obsolete",
        "The Developers finish the Sprint anyway, since the Sprint is a fixed container",
        "The Product Owner replaces the Sprint Goal with the new legislation work and keeps the Sprint running"
      ],
      "answer": [1],
      "explanation": "A Sprint can be cancelled if its goal becomes obsolete, and only the Product Owner has the authority to do so. Changing the Sprint Goal mid-Sprint is tempting but not how Scrum works; the team cancels and plans a new Sprint with a new goal instead of finishing work that no longer matters."
    },
    {
      "id": "e2-q31", "domain": 1, "skill": "1.1.2", "type": "single", "difficulty": "medium",
      "question": "A team at a furniture factory spends two days every Sprint producing status documents that nobody reads. Which idea behind Scrum is MOST relevant?",
      "options": [
        "Self-management",
        "Timeboxing",
        "Respect",
        "Lean thinking, which reduces waste and focuses on the essentials"
      ],
      "answer": [3],
      "explanation": "Scrum is founded on empiricism and lean thinking, and lean thinking is about cutting waste and keeping the essentials. Unread documents are waste; the other options are real Scrum ideas but do not address waste directly."
    },
    {
      "id": "e2-q32", "domain": 6, "skill": "6.2.1", "type": "multi", "difficulty": "medium",
      "question": "An education ministry asks how its Scrum Masters serve the wider organization. (Choose two.)",
      "options": [
        "Approving the release plan for each product",
        "Leading, training and coaching the organization in its Scrum adoption",
        "Writing performance reviews for Developers",
        "Planning and advising Scrum implementations within the organization",
        "Acting as the go-between for all stakeholder communication with the Developers"
      ],
      "answer": [1, 3],
      "explanation": "The Scrum Master serves the organization by leading, training and coaching its Scrum adoption and by planning and advising implementations. Approving releases and writing performance reviews are not Scrum Master accountabilities, and acting as a go-between creates barriers instead of removing them."
    },
    {
      "id": "e2-q33", "domain": 4, "skill": "4.2.1", "type": "single", "difficulty": "medium",
      "question": "True or false: At a public broadcaster, the Sprint Backlog belongs to the Product Owner, who can add items to it during the Sprint.",
      "options": [
        "True, because the Product Owner maximizes value",
        "True, but only to replace items of equal size",
        "False, because the Sprint Backlog is a plan by and for the Developers; the Product Owner can negotiate scope with them but does not own it",
        "False: nobody can change the Sprint Backlog during the Sprint"
      ],
      "answer": [2],
      "explanation": "The Sprint Backlog is a plan by and for the Developers, and they update it during the Sprint as they learn more. The Product Owner can renegotiate scope with them, so saying nobody can change it is also wrong."
    },
    {
      "id": "e2-q34", "domain": 2, "skill": "2.2.3", "type": "single", "difficulty": "medium",
      "question": "A game company's HR department asks what the Scrum Master is accountable for. What is the correct answer?",
      "options": [
        "Establishing Scrum as defined in the Scrum Guide, and the Scrum Team's effectiveness",
        "Delivering the Increment on time",
        "Maximizing the value of the product",
        "Making sure Developers meet their estimates"
      ],
      "answer": [0],
      "explanation": "The Scrum Master is accountable for establishing Scrum and for the Scrum Team's effectiveness. Maximizing value is the Product Owner's accountability, and delivery and estimates are owned by the team, not managed by the Scrum Master."
    },
    {
      "id": "e2-q35", "domain": 3, "skill": "3.1.2", "type": "multi", "difficulty": "hard",
      "question": "An e-learning provider runs two-week Sprints. Which statements about its Sprint Planning are correct? (Choose three.)",
      "options": [
        "The Product Owner makes sure attendees are prepared to discuss the most important Product Backlog items and how they relate to the Product Goal",
        "The Developers select how many items from the Product Backlog to include in the Sprint",
        "Every selected item must be broken into tasks of one day or less before the Sprint can start",
        "The Scrum Team may invite other people to Sprint Planning to give advice",
        "The timebox is eight hours whatever the Sprint length"
      ],
      "answer": [0, 1, 3],
      "explanation": "The Product Owner prepares attendees, the Developers select how much to take on, and others may be invited to advise. Developers often decompose the first days of work, but there is no rule that every item be fully broken down before the Sprint starts, and eight hours is the maximum for a one-month Sprint, usually shorter for shorter Sprints."
    },
    {
      "id": "e2-q36", "domain": 7, "skill": "7.1.2", "type": "single", "difficulty": "medium",
      "question": "A national broadcaster uses Nexus with six Scrum Teams. What is the Nexus Integration Team accountable for?",
      "options": [
        "Doing all integration work so the Scrum Teams can focus on features",
        "Managing the Scrum Teams and their Developers",
        "Ensuring that a done Integrated Increment is produced at least once every Sprint, while the Scrum Teams do the integration work",
        "Replacing the Sprint Review with a separate Nexus demo"
      ],
      "answer": [2],
      "explanation": "The Nexus Integration Team is accountable for making sure a done Integrated Increment is produced at least once every Sprint; the Scrum Teams themselves do the work. Doing all integration for them would create a hand-off, and the Nexus Integration Team does not manage the teams."
    },
    {
      "id": "e2-q37", "domain": 1, "skill": "1.2.2", "type": "single", "difficulty": "easy",
      "question": "A school principal reads that Scrum is 'purposefully incomplete'. What does that mean?",
      "options": [
        "Scrum is unfinished and will be completed in a future version",
        "Scrum defines only the parts needed to put its theory into practice, leaving room for teams' own practices, techniques and methods",
        "Teams can skip any event they dislike and still call it Scrum",
        "Scrum applies only to software projects"
      ],
      "answer": [1],
      "explanation": "Scrum is a lightweight framework that defines only what is needed to implement its theory, and people's collective intelligence fills in the rest. That is different from skipping parts: the events, accountabilities and artifacts are all needed for it to be Scrum."
    },
    {
      "id": "e2-q38", "domain": 4, "skill": "4.1.2", "type": "single", "difficulty": "hard",
      "question": "The Product Owner at a smart-meter manufacturer wants three Product Goals, one for each customer segment, with the team working on all three at once. What is the BEST response?",
      "options": [
        "Keep one Product Goal active at a time; fulfil or abandon it before taking on the next, so either choose the most valuable segment first or frame one goal that covers what matters now",
        "Fine, as long as each Product Goal has its own section of the Product Backlog",
        "Let each Developer focus on a different Product Goal",
        "Ask the steering committee to set the Product Goals, since they come from stakeholders"
      ],
      "answer": [0],
      "explanation": "The Scrum Team focuses on one Product Goal at a time, and the Product Backlog emerges to define what will fulfil it. Splitting the team across several goals destroys focus, and developing the Product Goal is the Product Owner's accountability, not a committee's."
    },
    {
      "id": "e2-q39", "domain": 2, "skill": "2.2.1", "type": "single", "difficulty": "medium",
      "question": "At a city water utility, who is accountable for creating the plan for the Sprint, the Sprint Backlog?",
      "options": [
        "The Product Owner",
        "The Scrum Master",
        "The Developers",
        "The whole Scrum Team, with the Product Owner deciding the final tasks"
      ],
      "answer": [2],
      "explanation": "The Developers are accountable for creating the plan for the Sprint. The Product Owner helps decide what is most valuable, but the Developers decide how the work will be done."
    },
    {
      "id": "e2-q40", "domain": 5, "skill": "5.1.1", "type": "multi", "difficulty": "medium",
      "question": "A national exam board is introducing Scrum. Which statements about the Definition of Done are correct? (Choose two.)",
      "options": [
        "If the Definition of Done is part of the organization's standards, all Scrum Teams must follow it as a minimum",
        "The Product Owner may waive the Definition of Done for urgent items",
        "The Definition of Done is created at each Sprint Review",
        "Work that does not meet the Definition of Done can be released if stakeholders accept it",
        "If it is not an organizational standard, the Scrum Team must create a Definition of Done suitable for the product"
      ],
      "answer": [0, 4],
      "explanation": "An organizational Definition of Done is the minimum for every Scrum Team; without one, the Scrum Team must create its own. Waiving it or releasing work that does not meet it means there is no Increment, and it is not recreated at each Sprint Review."
    },
    {
      "id": "e2-q41", "domain": 3, "skill": "3.2.1", "type": "single", "difficulty": "hard",
      "question": "At a games studio, the Product Owner, who does not work on Sprint Backlog items, attends every Daily Scrum and asks each Developer for a status update. The event now runs for 30 minutes. What should the Scrum Master do?",
      "options": [
        "Ban the Product Owner from the room",
        "Let the Product Owner run the event, since they own the Product Backlog",
        "Extend the timebox to 30 minutes, since everyone attends",
        "Coach the Developers that the Daily Scrum is their event for inspecting progress toward the Sprint Goal, and help the Product Owner find better ways to stay informed"
      ],
      "answer": [3],
      "explanation": "The Daily Scrum is a 15-minute event for the Developers to inspect progress toward the Sprint Goal, not a status meeting for the Product Owner. Banning someone is not coaching, and the timebox and ownership of the event should not change to suit the Product Owner."
    },
    {
      "id": "e2-q42", "domain": 1, "skill": "1.1.1", "type": "single", "difficulty": "hard",
      "question": "True or false: A metro rail team notices mid-Sprint that its deployment process is producing unacceptable results. It should adjust as soon as possible rather than wait for the Sprint Retrospective.",
      "options": [
        "False, because process changes must wait for the Retrospective to protect the Sprint",
        "True, but only if the Product Owner agrees to the change",
        "True, because when a process or product goes outside acceptable limits, the adjustment should be made as soon as possible to limit further deviation",
        "False: adaptation is the Scrum Master's decision alone"
      ],
      "answer": [2],
      "explanation": "Empiricism expects adjustment as soon as possible once inspection shows something unacceptable. The Retrospective is a formal opportunity to improve, not the only one, and a self-managing team does not need the Product Owner's or Scrum Master's permission to fix its own process."
    },
    {
      "id": "e2-q43", "domain": 6, "skill": "6.1.1", "type": "single", "difficulty": "easy",
      "question": "A college IT department asks how the Scrum Guide describes the Scrum Master. Which description is correct?",
      "options": [
        "A project manager for the Scrum Team",
        "The line manager of the Developers",
        "A secretary who books rooms and takes notes for the events",
        "A true leader who serves the Scrum Team and the larger organization"
      ],
      "answer": [3],
      "explanation": "The Scrum Master is a true leader who serves the Scrum Team and the larger organization. They do not manage the team's work or people like a project or line manager, and their job is much more than admin."
    },
    {
      "id": "e2-q44", "domain": 2, "skill": "2.2.2", "type": "single", "difficulty": "hard",
      "question": "A senior editor at a news app goes straight to the Developers and tells them to build a new feature this Sprint, bypassing the Product Owner. The Developers are unsure what to do. What is the BEST action?",
      "options": [
        "Build it, since the editor is senior",
        "Add it to the Sprint Backlog if there is spare capacity",
        "Direct the editor to the Product Owner; the organization must respect the Product Owner's decisions, and anyone who wants to change the Product Backlog does so by convincing the Product Owner",
        "Ask the Scrum Master to decide whether the feature is more important"
      ],
      "answer": [2],
      "explanation": "For the Product Owner to succeed, the whole organization must respect their decisions, and changes to the Product Backlog go through them. Seniority does not change that, and the Scrum Master does not decide priorities; quietly adding work also hides the decision from the Product Owner."
    },
    {
      "id": "e2-q45", "domain": 4, "skill": "4.2.2", "type": "multi", "difficulty": "medium",
      "question": "A regional government's Scrum Teams want to track progress toward their goals. Which practices are suitable? (Choose two.)",
      "options": [
        "Burn-down or burn-up charts",
        "A Gantt chart baseline that must never change",
        "Cumulative flow diagrams",
        "Reports of each Developer's utilization",
        "Earned Value reporting, which Scrum requires"
      ],
      "answer": [0, 2],
      "explanation": "Burn-downs, burn-ups and cumulative flow diagrams are examples of practices that can help forecast progress, though they do not replace empiricism. A frozen baseline contradicts adaptation, individual utilization undermines team accountability, and Scrum does not require any particular reporting method."
    },
    {
      "id": "e2-q46", "domain": 3, "skill": "3.2.2", "type": "multi", "difficulty": "medium",
      "question": "A city museum's digital team is preparing its first Sprint Review. Which statements are correct? (Choose two.)",
      "options": [
        "Its main purpose is a formal slide demo followed by sign-off",
        "Only the Product Owner and stakeholders attend",
        "The Scrum Team presents the results of its work to key stakeholders, and progress toward the Product Goal is discussed",
        "It is timeboxed to a maximum of two hours for a one-month Sprint",
        "The Product Backlog may be adjusted to meet new opportunities"
      ],
      "answer": [2, 4],
      "explanation": "The Sprint Review is a working session where the Scrum Team and stakeholders inspect the outcome, discuss progress toward the Product Goal and adjust the Product Backlog. It should not be limited to a presentation, the whole Scrum Team takes part, and its timebox is up to four hours for a one-month Sprint."
    },
    {
      "id": "e2-q47", "domain": 1, "skill": "1.2.1", "type": "multi", "difficulty": "medium",
      "question": "Which behaviours on a game studio's Scrum Team reflect the Scrum values? (Choose three.)",
      "options": [
        "A Developer hides a known defect so the Sprint Review goes smoothly",
        "The team concentrates on the work of the Sprint to make the best possible progress toward its goals",
        "Team members avoid challenging a decision they think is wrong, to keep the peace",
        "Team members respect each other as capable, independent people",
        "The Scrum Team commits to achieving its goals and to supporting each other"
      ],
      "answer": [1, 3, 4],
      "explanation": "Concentrating on the Sprint's work is focus, treating each other as capable people is respect, and committing to goals and each other is commitment. Hiding defects goes against openness, and staying silent on a wrong decision lacks courage."
    },
    {
      "id": "e2-q48", "domain": 2, "skill": "2.2.3", "type": "single", "difficulty": "easy",
      "question": "True or false: At a regional newspaper, the Scrum Master is accountable for the Scrum Team's effectiveness.",
      "options": [
        "True, because the Scrum Master enables the team to improve its practices within the Scrum framework",
        "True, but only for the Developers, not the Product Owner",
        "False, because the Product Owner is accountable for the team's effectiveness",
        "False: effectiveness is the line manager's job"
      ],
      "answer": [0],
      "explanation": "The Scrum Master is accountable for the Scrum Team's effectiveness, which they achieve by helping the whole team improve within the framework. That service covers the Product Owner as well as the Developers, and the Product Owner's accountability is value, not team effectiveness."
    },
    {
      "id": "e2-q49", "domain": 5, "skill": "5.1.2", "type": "single", "difficulty": "hard",
      "question": "For three Sprints, a team at a public pensions agency has 'temporarily' skipped the performance tests in its Definition of Done. Production slowdowns are now appearing. What is the BEST course of action?",
      "options": [
        "Officially lower the Definition of Done so that future work meets it",
        "Make the technical debt transparent, go back to following the Definition of Done, and work with the Product Owner to add the undone work to the Product Backlog so it is ordered against new features",
        "Hire a separate team to fix the debt while this team keeps adding features",
        "Plan a hardening Sprint at the end of the release to catch up on testing"
      ],
      "answer": [1],
      "explanation": "Work that skipped the Definition of Done was never really Done, so the team should make that transparent, restore its quality standard and let the Product Owner order the undone work. Lowering the bar hides the problem, a separate clean-up team splits accountability, and a hardening Sprint delays quality instead of building it into every Increment."
    },
    {
      "id": "e2-q50", "domain": 3, "skill": "3.2.3", "type": "single", "difficulty": "easy",
      "question": "A college team asks about the Sprint Retrospective. Which statement is correct?",
      "options": [
        "It is held at the start of the next Sprint and lasts one hour",
        "It is optional for mature teams",
        "It concludes the Sprint and is timeboxed to a maximum of three hours for a one-month Sprint",
        "It lasts four hours, comes before the Sprint Review and includes stakeholders"
      ],
      "answer": [2],
      "explanation": "The Sprint Retrospective is the last event of the Sprint, with a maximum of three hours for a one-month Sprint. It is not optional, and it is a Scrum Team event that comes after the Sprint Review."
    },
    {
      "id": "e2-q51", "domain": 6, "skill": "6.1.2", "type": "multi", "difficulty": "hard",
      "question": "Developers at a machine-tool maker are in an escalating conflict over coding standards. Which actions by the Scrum Master are appropriate? (Choose two.)",
      "options": [
        "Decide the standard to end the conflict quickly",
        "Facilitate a session where the Developers bring the disagreement into the open and reach their own agreement, for example in a working agreement or the Definition of Done",
        "Escalate it to HR straight away",
        "Ask the Product Owner to choose the standard",
        "Coach individuals so they can work through the conflict themselves before stepping in further"
      ],
      "answer": [1, 4],
      "explanation": "Facilitating and coaching help self-managing Developers resolve the conflict and own the result. Deciding for them, or having the Product Owner decide, takes away their ownership of how they work, and going to HR first skips the chance for the team to grow."
    },
    {
      "id": "e2-q52", "domain": 4, "skill": "4.1.1", "type": "single", "difficulty": "easy",
      "question": "The Product Owner of a city council app asks the Developers to write some Product Backlog items for them. Who remains accountable for the Product Backlog?",
      "options": [
        "The Product Owner",
        "The Developers who wrote the items",
        "The Scrum Master",
        "The stakeholders"
      ],
      "answer": [0],
      "explanation": "The Product Owner may have others do Product Backlog work, but the Product Owner remains accountable. Delegating the writing of items does not move that accountability to the Developers."
    },
    {
      "id": "e2-q53", "domain": 1, "skill": "1.1.2", "type": "single", "difficulty": "hard",
      "question": "True or false: A games studio building a large multiplayer mode should aim to deliver it over several Sprints and only produce a usable Increment at the very end.",
      "options": [
        "False: Scrum forbids any feature that spans more than one Sprint",
        "True, because large features need more than one Sprint",
        "True, but only when the Definition of Done allows partial work",
        "False, because each Sprint should produce at least one useful, Done Increment; the large feature is sliced so value and feedback come early"
      ],
      "answer": [3],
      "explanation": "Scrum's iterative, incremental approach means each Sprint delivers at least one usable Increment, so large features are sliced into valuable pieces. A big goal can take many Sprints, so 'forbids' is wrong, but waiting until the end for anything usable throws away early feedback."
    },
    {
      "id": "e2-q54", "domain": 2, "skill": "2.1.1", "type": "single", "difficulty": "easy",
      "question": "A university research software group asks how big a Scrum Team should be. What does the Scrum Guide say?",
      "options": [
        "Exactly seven, plus or minus two",
        "Typically 10 or fewer people",
        "At least 12, so all skills are covered",
        "There is no guidance on size"
      ],
      "answer": [1],
      "explanation": "The Scrum Team is small enough to stay nimble and large enough to do meaningful work, typically 10 or fewer people. The 'seven plus or minus two' wording came from older versions of the Guide."
    },
    {
      "id": "e2-q55", "domain": 7, "skill": "7.1.2", "type": "multi", "difficulty": "medium",
      "question": "A games publisher is considering Nexus. Which statements about Nexus are correct? (Choose two.)",
      "options": [
        "A Nexus is typically three to nine Scrum Teams working on a single product",
        "Each Scrum Team in a Nexus keeps its own Product Backlog",
        "Nexus adds a Nexus Integration Team and events such as Nexus Sprint Planning and the Nexus Daily Scrum",
        "Nexus removes the individual teams' Sprint Retrospectives",
        "The Nexus Integration Team replaces the Product Owner"
      ],
      "answer": [0, 2],
      "explanation": "A Nexus is a group of about three to nine Scrum Teams on one product, and it adds a Nexus Integration Team and Nexus events. There is still a single Product Backlog and a single Product Owner, and each team keeps its own Scrum events."
    },
    {
      "id": "e2-q56", "domain": 3, "skill": "3.1.1", "type": "single", "difficulty": "easy",
      "question": "A TV production company is choosing its Sprint length. What does the Scrum Guide allow?",
      "options": [
        "Exactly two weeks",
        "Up to six weeks for complex work",
        "Whatever length stakeholders choose for each Sprint",
        "One month or less, with a consistent length"
      ],
      "answer": [3],
      "explanation": "Sprints are fixed-length events of one month or less. Longer Sprints let the Sprint Goal go stale and increase risk, and the length is not reset for each Sprint by stakeholders."
    },
    {
      "id": "e2-q57", "domain": 1, "skill": "1.2.2", "type": "single", "difficulty": "medium",
      "question": "A broadcaster's teams use Sprints and Daily Scrums but skip Retrospectives and have no Product Owner, calling it 'our version of Scrum'. Which statement is MOST accurate?",
      "options": [
        "It is Scrum, because the framework is purposefully incomplete and teams can drop parts",
        "It is Scrum as long as the teams work in Sprints",
        "Scrum exists only in its entirety; using some parts may help, but the result is not Scrum",
        "Retrospectives are optional when the team has no problems"
      ],
      "answer": [2],
      "explanation": "The Scrum framework is immutable: implementing only parts of it is possible, but the result is not Scrum. 'Purposefully incomplete' means teams add their own practices around Scrum, not that they can remove its events or accountabilities."
    },
    {
      "id": "e2-q58", "domain": 6, "skill": "6.2.1", "type": "single", "difficulty": "medium",
      "question": "Managers at a government agency say they want Scrum, but they still expect a fixed-scope annual plan with detailed dates. What should the Scrum Master do?",
      "options": [
        "Use Scrum inside the teams and ignore the managers",
        "Help the managers understand empirical product development, and remove barriers between stakeholders and Scrum Teams, for example by inviting them to Sprint Reviews and exploring adaptive planning",
        "Turn the annual plan into a fixed Sprint Backlog covering 12 months",
        "Tell the managers that Scrum is incompatible and stop the adoption"
      ],
      "answer": [1],
      "explanation": "Leading organizational adoption includes helping people understand an empirical approach for complex work and removing barriers between stakeholders and teams. Ignoring the managers or giving up does not help, and a 12-month Sprint Backlog breaks both the Sprint length and empiricism."
    },
    {
      "id": "e2-q59", "domain": 5, "skill": "5.1.3", "type": "single", "difficulty": "hard",
      "question": "True or false: On an online exam platform, the moment a Product Backlog item meets the Definition of Done, an Increment is born.",
      "options": [
        "True, because meeting the Definition of Done is what turns work into an Increment, whether or not the Sprint has ended",
        "True, but it only counts once the Product Owner accepts it at the Sprint Review",
        "False, because an Increment exists only at the end of the Sprint",
        "False: an Increment is born only when it is released to users"
      ],
      "answer": [0],
      "explanation": "An Increment is born as soon as a Product Backlog item meets the Definition of Done; no separate acceptance or Sprint end is needed. Release is a separate business decision, so an Increment can exist before it reaches users."
    },
    {
      "id": "e2-q60", "domain": 4, "skill": "4.2.1", "type": "multi", "difficulty": "medium",
      "question": "A packaging plant's Developers are writing their first Sprint Backlog. What does it consist of? (Choose three.)",
      "options": [
        "The Definition of Done",
        "The Sprint Goal (why)",
        "The Product Backlog items selected for the Sprint (what)",
        "The Product Goal",
        "An actionable plan for delivering the Increment (how)"
      ],
      "answer": [1, 2, 4],
      "explanation": "The Sprint Backlog is made up of the Sprint Goal, the selected Product Backlog items and an actionable plan for delivering the Increment. The Definition of Done is the commitment for the Increment, and the Product Goal is the commitment for the Product Backlog."
    }
  ]
});
