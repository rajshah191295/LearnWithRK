/* Agile Coaching & Scrum Master track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'scrum-framework': {
    quiz: [
      { q: 'Which list names the three <b>accountabilities</b> in Scrum?', o: ['Product Owner, Scrum Master, Developers', 'Project Manager, Tech Lead, Testers', 'Product Owner, Scrum Master, Stakeholders', 'Scrum Master, Architect, Developers'], a: 0,
        why: 'The Scrum Team is one Product Owner, one Scrum Master and the Developers. Stakeholders matter, but they are not part of the Scrum Team.' },
      { q: 'At the end of the Sprint, one item is 90% finished. What happens to it?', o: ['It counts as 90% of its points', 'It is shown in the Review as done, then finished quietly', 'It goes back to the Product Backlog; it is not part of the Increment', 'The Sprint is extended by two days'], a: 2,
        why: 'Only work that meets the Definition of Done is part of the Increment. Unfinished work returns to the Product Backlog to be ordered again; Sprints are never extended.' },
      { q: 'Which commitment belongs to the <b>Sprint Backlog</b>?', o: ['The Product Goal', 'The Definition of Done', 'The release date', 'The Sprint Goal'], a: 3,
        why: 'Product Backlog → Product Goal, Sprint Backlog → Sprint Goal, Increment → Definition of Done.' },
      { q: 'What is the maximum length of a Sprint?', o: ['Two weeks', 'One month', 'Six weeks', 'Whatever the release needs'], a: 1,
        why: 'Sprints are a fixed length of one month or less. Two weeks is common, but it is not a rule.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new manager asks you, the Scrum Master, for a one-minute explanation of Scrum for her leadership team. Write the five or six sentences you would say.',
      hint: 'Cover the loop: backlog and goal, Sprint with its events, a Done Increment, feedback. Name the three accountabilities once.',
      solution: 'Scrum is a light framework for complex work where we learn as we go. One small team works in fixed Sprints of up to a month. The Product Owner orders one Product Backlog toward a Product Goal. Each Sprint starts with planning a Sprint Goal, the Developers inspect progress daily, and they finish a usable Increment that meets the Definition of Done. In the Sprint Review you see it working and give feedback; in the Retrospective the team improves how it works. The Scrum Master makes sure all of this happens and helps remove what slows the team down.',
      lang: 'notes'
    }
  },
  'scrum-master-stances': {
    quiz: [
      { q: 'A team that has never used Scrum asks why there is a Retrospective. Which stance fits best first?', o: ['Coach: ask what they think', 'Teacher: explain its purpose and how it works', 'Impediment remover: cancel it for now', 'Change agent: talk to management'], a: 1,
        why: 'They lack knowledge, so teach first. Coaching works when the answer is already in the person.' },
      { q: 'Two Developers disagree about how to split a story. What does a <b>facilitator</b> do?', o: ['Decides for them to save time', 'Escalates to the Product Owner', 'Gives structure: time-box, list options, help them decide', 'Asks the tech lead to choose'], a: 2,
        why: 'Facilitating means designing the conversation so the people who own the decision can make it well.' },
      { q: 'Which is <b>not</b> a group the Scrum Master serves in the Scrum Guide?', o: ['The Developers', 'The Product Owner', 'The organisation', 'The vendor’s sales team'], a: 3,
        why: 'The Scrum Guide names three: the Scrum Team (Developers), the Product Owner and the organisation.' },
      { q: 'The team could fix a problem itself but keeps asking the Scrum Master to do it. Best response?', o: ['Coach them to solve it themselves', 'Fix it quickly; that is the job', 'Report the team to its manager', 'Ignore the request'], a: 0,
        why: 'Removing problems the team can solve keeps it dependent. Coaching builds self-management.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> In one week you meet: (1) a junior who asks what a Sprint Goal is, (2) a Product Owner who cannot decide between two features, (3) a security review that has blocked releases for two weeks. Name a stance for each and your first action.',
      hint: 'Ask yourself: is knowledge missing, is the answer in them, or is the block outside the team?',
      solution: '(1) Teacher: explain the Sprint Goal with an example from our own last Sprint. (2) Coach: ask what outcome each feature serves, what the users said and what she would regret not doing; she decides. (3) Impediment remover: find the security review owner, show how many releases waited, and propose a small change such as an earlier review slot.',
      lang: 'notes'
    }
  },
  'empiricism': {
    quiz: [
      { q: 'What are the three pillars of empiricism in Scrum?', o: ['Planning, execution, control', 'Transparency, inspection, adaptation', 'Commitment, focus, courage', 'Speed, quality, cost'], a: 1,
        why: 'Commitment, focus and courage are Scrum values. The three pillars are transparency, inspection and adaptation.' },
      { q: 'A wrong assumption costs a team of 5 one day of work each per day. They check every 10 working days. Worst case?', o: ['10 person-days', '5 person-days', '50 person-days', '100 person-days'], a: 2,
        why: '5 people × 10 days = 50 person-days. Checking every 2 days would cut it to 10.' },
      { q: 'A team writes the same problem in every Retrospective and nothing changes. Which pillar is missing?', o: ['Adaptation', 'Transparency', 'Inspection', 'None; this is normal'], a: 0,
        why: 'They inspect (they notice the problem) but never adapt. Inspection without adaptation is wasted.' },
      { q: 'Why does transparency come first?', o: ['It is the easiest', 'Managers ask for it', 'It is the only one the Scrum Master owns', 'You can only inspect and adapt what you can see'], a: 3,
        why: 'Inspection on hidden or wrong information leads to wrong adaptations.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team plans a big new search feature and wants to show it only when it is “complete”, in 8 weeks. Suggest two ways to shorten the feedback loop.',
      hint: 'Who could see something real, and how early? What is the smallest slice?',
      solution: 'Slice it: release a basic search for one product category in the first Sprint and show it in the Sprint Review. Put a rough prototype in front of 3–5 real users within the first week and watch them use it. Both find wrong guesses in days, not after 8 weeks.',
      lang: 'notes'
    }
  }
});
