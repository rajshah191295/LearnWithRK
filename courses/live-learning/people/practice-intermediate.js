/* Managing People — "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'active-listening': {
    quiz: [
      { q: 'Ana says “It’s fine, just busy” with short answers and a flat voice. What is Leo’s best first move?',
        o: ['Suggest time-blocking straight away', 'Accept “fine” and move to the next topic', 'Tell her she looks stressed', 'Notice the gap and get curious: “Tell me more about busy.”'], a: 3,
        why: 'Words and signals don’t match. Advice now would solve the wrong problem; curiosity finds the real one.' },
      { q: 'Which line is a good <b>reflection</b> of content?',
        o: ['“You should have told me earlier.”', '“Why didn’t you plan better?”', '“So the release and on-call both landed on you this week.”', '“I had the same problem last year.”'], a: 2,
        why: 'A reflection restates what you heard in your own words. It proves you listened and lets the person correct you.' },
      { q: 'Why does Leo name the feeling as a question (“That sounds stressful. Is it?”)?',
        o: ['So Ana can confirm or correct it instead of being told how she feels', 'Because questions are always more polite', 'To avoid any mention of feelings', 'To make the 1:1 shorter'], a: 0,
        why: 'Telling people how they feel invites pushback. A tentative question shows care and keeps them in charge of their own story.' },
      { q: 'In the self-check, Leo’s talk share fell from 82% to 28%. How is talk share calculated in the lesson?',
        o: ['Number of questions Leo asked', 'Leo’s talking seconds ÷ all talking seconds', 'Minutes of the meeting ÷ 30', 'Ana’s words ÷ Leo’s words'], a: 1,
        why: 'Leo talked 135 of 165 seconds before (82%) and 75 of 265 seconds after (28%). Fewer fixes and more questions left room for Ana.' }
    ],
    tryit: {
      task: '<b>Practise the five moves.</b> A report says: “Yeah, the project’s OK. The new client is just… a lot.” Write what you would say for each move: get curious, reflect, name a feeling as a question, one open question (then pause), and summarise and check. End with two actions, each with an owner and a date.',
      hint: 'Do not give advice until the summary has been confirmed. Each line should be one short sentence. The actions come from what you heard, not from your first guess.',
      solution: [
        '1. Curious: “A lot in what way? Tell me more.”',
        '   → “They email me directly at night and change the scope.”',
        '2. Reflect: “So the client contacts you directly, late, with new scope.”',
        '3. Feeling: “That sounds draining. Is it?”',
        '   → “Yes. I don’t know if I’m allowed to say no.”',
        '4. Open question: “What would help most?” … (pause)',
        '   → “A clear rule for scope changes, and you in the loop.”',
        '5. Summarise: “So the real issue is unclear authority on scope.',
        '   Did I get that right?” → “Yes.”',
        'Actions',
        '  ☐ Leo: agree a change process with the client · Tue',
        '  ☐ Mei: forward scope emails to the shared inbox · from today'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'hiring-interviews': {
    quiz: [
      { q: 'Leo wants to hire Ken because “we both love cycling”. Which bias is this mainly?',
        o: ['Similarity bias', 'Recency bias', 'Survivorship bias', 'Anchoring on numbers'], a: 0,
        why: 'Liking people who are like us feels like good judgement but predicts nothing about the job.' },
      { q: 'Which is a <b>past-behaviour</b> interview question?',
        o: ['“What would you do if a project failed?”', '“Tell me about a time you owned a mistake.”', '“Where do you see yourself in five years?”', '“What is your biggest weakness?”'], a: 1,
        why: '“Tell me about a time…” asks for real evidence from the past. Hypothetical questions mostly test how well someone talks.' },
      { q: 'A candidate answers “We fixed it as a team.” What should the interviewer do?',
        o: ['Score it 4: teamwork is good', 'Move on to save time', 'Probe: “What did you do, exactly? What was the result?”', 'Score it 1 immediately'], a: 2,
        why: 'Probing separates the candidate’s own actions from the team’s. Then the answer can be scored against the anchors.' },
      { q: 'Why do all interviewers submit their scores <b>before</b> the debrief?',
        o: ['So HR can average them automatically', 'So the debrief can be skipped', 'Because scores cannot change later', 'So the first or loudest opinion cannot anchor everyone else'], a: 3,
        why: 'Independent scores keep each interviewer’s evidence visible. The debrief then focuses on the biggest gaps, with evidence.' }
    ],
    tryit: {
      task: '<b>Build a scorecard.</b> For a role you know, write four competencies, one past-behaviour question for each, one probe, and an anchored 1–4 scale for one of the competencies. Then describe how the debrief will run.',
      hint: 'Start from what the job really needs, not from a generic list. Anchors describe what a 1, 2, 3 and 4 answer contains, so two interviewers would give the same score.',
      solution: [
        'Role: support team lead',
        'Competencies and questions',
        '  Coaching: “Tell me about someone you helped improve.”',
        '  Prioritising: “Tell me about a week with too many urgent tickets.”',
        '  Customer focus: “Tell me about an angry customer you turned around.”',
        '  Process: “Tell me about a process you changed.”',
        'Probe for each: “What did you do? What changed, by how much?”',
        'Anchors · Coaching',
        '  1 no example · 2 vague (“I mentor people”)',
        '  3 clear example, own actions · 4 + measured result',
        'Debrief: scores in first → discuss the biggest gaps → decide'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'performance-reviews': {
    quiz: [
      { q: 'Leo’s draft rating was based only on a late launch in November. What is this called?',
        o: ['Halo effect', 'Recency bias', 'Similarity bias', 'Calibration'], a: 1,
        why: 'Recency bias gives the last weeks too much weight. An evidence log brings back the whole year.' },
      { q: 'Ana’s four goals scored 100%, 95%, 120% and 70%. Using the lesson’s scale, what rating does the average give?',
        o: ['1 · Below expectations', '2 · Partly meets', '4 · Exceeds', '3 · Meets'], a: 3,
        why: 'The average is 96%, which falls in the 90–109% band: 3 · Meets. One late goal does not define the year.' },
      { q: 'What does a <b>calibration</b> meeting fix?',
        o: ['Lenient and harsh raters, so a rating means the same in every team', 'The goals for next year', 'The salary budget', 'Mistakes in the evidence log dates'], a: 0,
        why: 'Leo rated everyone 4 and Mia rated hard. Comparing evidence side by side moved both towards one standard.' },
      { q: 'What does “no surprises” mean for a review?',
        o: ['The rating is shared a week early by email', 'The manager speaks first so nothing is missed', 'Every issue in the review was already raised when it happened', 'Negative points are left out of the review'], a: 2,
        why: 'The late launch had been discussed in the 14 November 1:1. The review confirms; it does not ambush.' }
    ],
    tryit: {
      task: '<b>Write a fair review.</b> For one fictional team member, write a year of monthly evidence notes (one line each), their goal results, the rating using the 4-band scale from the lesson, and the agenda for the review meeting, including two growth goals.',
      hint: 'Average the goal results and map them to the scale (below 70, 70–89, 90–109, 110+). Check every negative note was raised in a 1:1 at the time. The person’s self-review comes first.',
      solution: [
        'Kenji · evidence log',
        '  Jan ✓ led the API migration · Feb ✓ helped 2 new hires',
        '  Mar ~ missed a review deadline (1:1 on 12 Mar)',
        '  Apr–Sep ✓ steady delivery; praised by support twice',
        '  Oct ✗ outage from a skipped test (1:1 on 9 Oct)',
        '  Nov–Dec ✓ wrote the test checklist himself',
        'Goals: 110%, 90%, 85%, 103% → average 97%',
        'Rating: 90–109% → 3 · Meets',
        'Meeting: Kenji’s self-review → evidence & rating → growth goals',
        '  Growth 1: lead one design review a month',
        '  Growth 2: pair with QA to own the release checklist'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'recognition': {
    quiz: [
      { q: 'Which thank-you is the most <b>specific</b>?',
        o: ['“Great job, everyone!”', '“Thanks for all your hard work this year.”', '“Sam, your load test found the memory leak before launch. That saved us a weekend outage.”', '“You’re a star, Sam.”'], a: 2,
        why: 'It names the person, the action and the impact, so Sam knows exactly what to repeat.' },
      { q: 'Why does the lesson cut the time from act to thanks from 21 days to 2?',
        o: ['The sooner it comes, the clearer the link to the action', 'Because reviews happen every two days', 'So that thanks can be skipped later', 'To make the chart look better'], a: 0,
        why: 'Thanks weeks later loses its link to what was done. Within days, the person connects it to the specific behaviour.' },
      { q: 'In Q1 Ken got 7 of 16 thank-yous and Ana got none. What was the main cause in the lesson?',
        o: ['Ana does not like recognition', 'Ken works harder than everyone', 'There were too few thank-yous overall', 'Ana’s work (on-call, reviews, runbooks) is invisible to the manager'], a: 3,
        why: 'Visible work like launches and demos gets noticed; support work does not. Counting who you thanked reveals the gap.' },
      { q: 'How did the team make recognition fairer in Q2?',
        o: ['Only the manager gives thanks, once a quarter', 'Leo thanked invisible work and peers thanked each other in a kudos channel', 'Everyone gets exactly the same number each week', 'Thanks were replaced with bonuses'], a: 1,
        why: 'Peers see much more daily work than the manager. In Q2, 13 of 30 thanks came from peers and nobody got more than 23%.' }
    ],
    tryit: {
      task: '<b>Audit and act.</b> List the last ten thank-yous you gave (or invent a realistic team). Count them per person, find who is missing and which invisible work they do. Then write two specific thank-you messages (person, action, impact) and say how each person prefers to receive them.',
      hint: 'Look for on-call, code reviews, documentation, onboarding and support. Ask, or remember, whether each person prefers public, private or a new challenge.',
      solution: [
        'Last 10 thank-yous: Rui 5 · Emi 3 · Kai 2 · Noa 0 · Lin 0',
        'Missing: Noa (code reviews) and Lin (onboarding docs)',
        'Message 1 · Noa · private note',
        '  “Noa, your reviews this sprint caught two security bugs',
        '  before release. That protected our customers’ data. Thank you.”',
        'Message 2 · Lin · public, in the team meeting',
        '  “Lin rewrote the onboarding guide; our new hire shipped',
        '  her first change on day 3 instead of week 2.”',
        'Next: set up a #kudos channel; recount next quarter'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
