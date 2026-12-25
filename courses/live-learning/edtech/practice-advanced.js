/* Education & EdTech track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'student-data-privacy': {
    quiz: [
      { q: 'Which tier of student data needs the strongest protection?',
        o: ['Directory data such as name and class', 'Sensitive data such as health and special support needs', 'Learning records such as quiz scores', 'All tiers need exactly the same protection'], a: 1,
        why: 'Sensitive data can cause serious harm if exposed, so it needs the fewest people with access, encryption and access logs. The other tiers still need protection, but less.' },
      { q: 'A school has 20 classes of 30 students. A teacher account limited to one class is stolen. How many student records are exposed?',
        o: ['600', '20', '300', '30'], a: 3,
        why: 'Role-based access limits the teacher to their own class of 30. A whole-school account would expose all 600, 20 times more.' },
      { q: 'A US-based online learning service is aimed at children under 13. Which US law requires verifiable parental consent before it collects their data?',
        o: ['COPPA', 'FERPA', 'GDPR', 'APPI'], a: 0,
        why: 'COPPA covers online services directed to children under 13. FERPA covers education records held by schools that receive federal education funds.' },
      { q: 'What should a vendor contract with a board of education say about student data when the contract ends?',
        o: ['The vendor may keep it for product research', 'Nothing: it is the school\'s job', 'It is deleted within a fixed period, with proof', 'It moves to the vendor\'s advertising partners'], a: 2,
        why: 'Data should be used only to provide the service and deleted (or returned) on a fixed schedule after the contract ends, with confirmation for the school.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your juku practice app wants to add a field for "learning difficulties" so it can adjust lessons. Write the questions you would answer before building it, and the controls you would add if you go ahead.',
      hint: 'Which tier is this data? Start with "do we need it at all?", then purpose, consent, access, retention and breach.',
      solution: 'It is sensitive data. Questions: do we really need a label, or can we adapt from answers alone? What exact purpose? Who consents (guardians), and can they refuse without losing the service? Which laws apply where we sell? Controls if we go ahead: optional field with clear guardian consent; visible only to the student\'s own tutor; encrypted and access-logged; never used for marketing; deleted when the student leaves or on request; included in the breach plan.',
      lang: 'notes'
    }
  },
  'adaptive-learning': {
    quiz: [
      { q: 'The mastery rule is "4 of the last 5 correct". A learner\'s last five answers are ✓ ✗ ✓ ✓ ✓. Is the skill mastered?',
        o: ['No, every answer must be correct', 'Yes, 4 of 5 meets the rule', 'No, the first answer was wrong', 'Only if the teacher agrees'], a: 1,
        why: 'Four correct in the window of five meets the 80% rule. One wrong answer is allowed.' },
      { q: 'Aoi keeps failing percentages. What does a good adaptive system do next?',
        o: ['Give more percentage questions until she passes', 'Move her to a new topic', 'Check the prerequisite skills (such as ratios) and teach the gap', 'Lower the mastery rule for her'], a: 2,
        why: 'The gap is often one level below. Diagnose prerequisites, teach the missing skill, then return to the goal.' },
      { q: 'Why does the system schedule reviews after 1, 3, 7 and 14 days?',
        o: ['Growing gaps between reviews slow forgetting', 'To fill the calendar', 'Because tests happen on those days', 'To reduce server load'], a: 0,
        why: 'Spaced review revisits a skill at growing intervals, which helps memory last longer than cramming.' },
      { q: 'Which is the biggest risk if practice items are tagged to the wrong skills?',
        o: ['Items become too easy', 'Teachers see too much data', 'The app gets slower', 'Learners are sent down the wrong path'], a: 3,
        why: 'The path is chosen from answers on tagged items. A wrong tag makes the system diagnose the wrong gap.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sketch a small skill map (4–5 skills) for a topic you know, such as Japanese verb forms or basic algebra. Mark the prerequisites, write a mastery rule, and describe what happens when a learner fails the top skill twice.',
      hint: 'Draw arrows from each prerequisite to the skill that needs it. Then follow the arrows backwards from the top skill.',
      solution: 'Example (algebra): Integers → Order of operations → Simplifying expressions → Solving one-step equations → Solving two-step equations. Rule: 4 of last 5 correct. If a learner fails two-step equations twice, run a short check on one-step equations and simplifying; teach whichever is below mastery; return to two-step equations; after three loops without progress, alert the teacher.',
      lang: 'notes'
    }
  },
  'genai-in-education': {
    quiz: [
      { q: 'In the Midori Juku pilot, the AI gave the same score as the teacher on 124 of 200 essays. What share is that?',
        o: ['92%', '38%', '62%', '124%'], a: 2,
        why: '124 ÷ 200 = 62%. Within one point was 184 of 200 = 92%, which is why the AI score is used only as a draft.' },
      { q: 'Which guardrail comes before the request reaches the model?',
        o: ['Teacher review of the final grade', 'Removing student names and personal details from the prompt', 'Counting full answers in a chat sample', 'Logging the output'], a: 1,
        why: 'Stripping personal data protects privacy before anything is sent. Teacher review and output checks come after the model.' },
      { q: 'The hint tutor gave the full answer in 30 of 1,000 chats, then 6 of 1,000 after new rules. What is the new rate?',
        o: ['0.6%', '6%', '3.0%', '0.3%'], a: 0,
        why: '6 ÷ 1,000 = 0.6%, down from 3.0%. Measuring on the same kind of sample shows whether the change worked.' },
      { q: 'Why is a fixed evaluation set useful when the AI model is updated?',
        o: ['It makes the new model faster', 'It removes the need for teachers', 'It hides the old results', 'It shows whether the update made results better or worse on the same cases'], a: 3,
        why: 'Re-running the same labelled cases compares versions fairly and catches regressions before students see them.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A high school wants to let students use an AI chatbot for homework help. Write a one-page plan: three allowed uses, three rules, the guardrails, and how you will measure whether it helps after one term.',
      hint: 'Use the lesson\'s pipeline (before the model, after the model, people) and pick numbers you can count.',
      solution: 'Allowed: hints on a problem after a first attempt; practice questions; feedback on a draft. Rules: never paste personal details; final work is your own and may be checked orally; say when AI helped. Guardrails: personal-data filter, tutor instructions to give hints not answers, output check for full solutions, teacher review of anything graded, logs. Measure: monthly sample of 200 chats labelled for full answers and errors (targets under 1% and under 3%); student survey; compare test gains with last year\'s classes; teacher time saved.',
      lang: 'notes'
    }
  }
});
