/* Education & EdTech track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'edu-systems-map': {
    quiz: [
      { q: 'Which system is the official record of which students are enrolled in which class?',
        o: ['The LMS', 'The data warehouse', 'The SIS (student information system)', 'The practice tool'], a: 2,
        why: 'The SIS is the system of record for enrolment, classes and guardians. Other systems receive rosters from it.' },
      { q: 'A teacher adds a practice tool inside the LMS, and students open it with one click, already signed in. Which standard does this describe?',
        o: ['LTI (Learning Tools Interoperability)', 'OneRoster', 'xAPI', 'SAML'], a: 0,
        why: 'LTI launches a tool from the LMS and passes who the user is, their role and their course. LTI Advantage can also send scores back to the gradebook.' },
      { q: 'Why does a data warehouse need the same student ID in every system?',
        o: ['To make logins faster', 'To lower licence costs', 'So that students can choose their own ID', 'So that records from the SIS, LMS and tools can be joined for one student'], a: 3,
        why: 'Joining data is only possible when each system refers to the same student in the same way. Agree on the ID before building dashboards.' },
      { q: 'Students say "my class is missing" in the LMS after changing class. What is the most likely cause?',
        o: ['The student forgot the password', 'The roster sync from the SIS failed or has not run', 'The gradebook is full', 'The LTI tool is offline'], a: 1,
        why: 'Class membership comes from the SIS through the roster sync. If the sync fails or is late, the LMS still shows the old class.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A city board of education asks you to compare two practice apps. Write five yes/no integration questions you would put in the request for proposal, and say why each matters to teachers.',
      hint: 'Follow the arrows of the systems map: rosters, sign-on, launch, scores, events, and what happens at the end of the contract.',
      solution: '1. Can it import rosters from our SIS (OneRoster or a scheduled CSV)? No manual class set-up. 2. Does it support single sign-on with our accounts? Young students should not manage extra passwords. 3. Can teachers launch it from the LMS (LTI)? It fits their daily workflow. 4. Does it send scores back to the LMS gradebook? No copying grades by hand. 5. Can we export learning events and will all data be deleted when the contract ends? Reporting and privacy.',
      lang: 'notes'
    }
  },
  'item-analysis': {
    quiz: [
      { q: '26 of 40 students answer an item correctly. What is its difficulty index p?',
        o: ['0.26', '0.65', '0.40', '1.54'], a: 1,
        why: 'p = correct ÷ students = 26 ÷ 40 = 0.65. A higher p means an easier item.' },
      { q: 'In the top 10 students, 9 got an item right; in the bottom 10, 3 did. What is D?',
        o: ['0.3', '1.2', '0.6', '0.9'], a: 2,
        why: 'D = 9/10 − 3/10 = 0.6, a strongly discriminating item (0.3 or more is good).' },
      { q: 'An item has a negative D. What is the first thing to check?',
        o: ['The answer key and whether a second option is also correct', 'Whether the item is too long', 'Whether students had enough time for the whole test', 'Whether the item is in the right order'], a: 0,
        why: 'Negative D means stronger students did worse than weaker ones. That usually points to a wrong key, a second defensible option or confusing wording.' },
      { q: 'Q3 has p = 0.45 and D = 0.6. What should the teacher do?',
        o: ['Delete it because it is hard', 'Give everyone the mark for it', 'Rewrite all the options', 'Keep it, and re-teach the topic many students missed'], a: 3,
        why: 'The item is hard but fair: it separates strong from weak students well. The low p points to a learning gap, so re-teaching is the right response.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A 30-student class took a quiz. Item 7: 12 students correct overall; top 8 students: 7 correct; bottom 8: 1 correct. Item 9: 27 correct overall; top 8: 8 correct; bottom 8: 7 correct. Compute p and D for both items and decide what to do with each.',
      hint: 'p = correct ÷ 30. D = top share − bottom share, with groups of 8.',
      solution: 'Item 7: p = 12 ÷ 30 = 0.40; D = 7/8 − 1/8 = 0.75. Hard but excellent: keep it and re-teach the topic. Item 9: p = 27 ÷ 30 = 0.90; D = 8/8 − 7/8 = 0.125. Very easy and barely separates students: fine as a warm-up, but it tells the teacher little; make it harder or replace it if the quiz is meant to diagnose.',
      lang: 'notes'
    }
  },
  'edtech-kpis': {
    quiz: [
      { q: '6,000 students are licensed and 3,300 did real learning this week. What is the weekly active rate?',
        o: ['85%', '64%', '33%', '55%'], a: 3,
        why: '3,300 ÷ 6,000 = 55%. Define "active" as real learning, such as finishing a lesson or quiz, not just opening the app.' },
      { q: 'Hikari classes improved 12 points; similar classes without the product improved 7. What is the fair claim?',
        o: ['The product raised scores by 12 points', 'About 5 points more improvement than similar classes, with care about cause', 'The product made no difference', 'The comparison classes did better'], a: 1,
        why: 'Students improve anyway over a year, so compare with a similar group: 12 − 7 = 5 points. Even then, teacher choice can bias the result, so claim cause carefully.' },
      { q: 'Start ARR ¥60M, lost ¥4.8M, expansion ¥9M. What is net revenue retention?',
        o: ['107%', '92%', '115%', '100%'], a: 0,
        why: '(60 − 4.8 + 9) ÷ 60 = 64.2 ÷ 60 = 107%. Above 100% means existing customers grow even after losses.' },
      { q: 'Why is teacher adoption often watched first in school EdTech?',
        o: ['Teachers pay for the licence', 'It is the easiest number to collect', 'Students mostly use what teachers assign, so it drives later KPIs', 'It replaces learning-gain measures'], a: 2,
        why: 'In schools, usage follows assignments. Low teacher adoption shows up later as low weekly activity, low completion and weak renewal.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Design a one-page quarterly report for a school customer. List six KPIs in chain order, write the formula for each, and add one sentence on how you would avoid misleading the customer.',
      hint: 'Follow the chain from the lesson: teachers, students, work done, learning, renewal. Pair engagement with outcomes.',
      solution: '1. Activation = students who logged in ÷ licensed. 2. Teacher adoption = teachers assigning work weekly ÷ licensed teachers. 3. Weekly active = students doing a lesson or quiz this week ÷ licensed. 4. Completion = assigned units finished ÷ assigned. 5. Learning gain vs a comparison group = (post − pre) − (comparison post − pre). 6. For our side: renewal and NRR. Honesty: show results per school and class, define each KPI, and never report a usage rise without the matching outcome numbers.',
      lang: 'notes'
    }
  }
});
