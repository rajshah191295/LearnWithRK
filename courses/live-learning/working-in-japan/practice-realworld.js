/* Working in Japan as an Engineer track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons.
 * Numbers match the lesson data in realworld.js. People, companies and figures are fictional examples.
 * Visa rules are simplified for education: check the official source. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'wij-first-90-days': {
    quiz: [
      { q: 'Arun registered his address on day 4. What was the legal limit?', o: ['14 days after moving in', '30 days', '90 days', 'There is none'], a: 0,
        why: 'Address registration is due within 14 days of moving in.' },
      { q: 'Why does Arun read past 議事録 in his first weeks?', o: ['To find mistakes to report', 'To see why decisions were made, so he asks better questions', 'Because it is required by law', 'To prepare for the JLPT'], a: 1,
        why: 'Minutes record past decisions and their reasons; reading them saves the team from repeating old debates.' },
      { q: 'Which first delivery builds trust best?', o: ['A large redesign, delivered late', 'Several half-finished tasks', 'A small task, finished well, with daily reports', 'Waiting until month 3 to start'], a: 2,
        why: 'Small and finished well, with 報告 along the way, shows reliability, which Japanese teams value highly.' },
      { q: 'When is the JLPT held each year?', o: ['Every month', 'Only in April', 'Once, in October', 'In July and December'], a: 3,
        why: 'The JLPT is held twice a year, in July and December (in Japan and many other countries).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You start a new job in Japan next month. Write your own 30-60-90 plan with two items per period in each lane: admin, people, delivery.',
      hint: 'Admin has legal deadlines; people needs early time; delivery starts small.',
      solution: '# Model answer\nDays 1–30: register address (by day 14) and open a bank account · meet each teammate, first 1on1 · set up the dev environment, read docs and 議事録.\nDays 31–60: check the first payslip line by line · join a team lunch, learn who decides what · merge a small task with daily 報告.\nDays 61–90: plan leave and renewal dates · ask for feedback · own a small feature; agree written goals at the probation review.',
      lang: 'notes'
    }
  },
  'wij-incident-report': {
    quiz: [
      { q: 'The incident starts at 10:05 and the service recovers at 10:55. What goes in 発生日時?', o: ['10:05–10:55 (50 min)', '10:12 only', '10:20–10:48', 'Unknown until the cause is found'], a: 0,
        why: 'Record start and end with the duration: 50 minutes. The alert time (10:12) is noted in the timeline.' },
      { q: 'What should the first report (第一報) contain?', o: ['The full root cause analysis', 'Names of the people responsible', 'What happened, what is being done, when the next update comes', 'Nothing until the fix is ready'], a: 2,
        why: 'Fast and short: facts so far, actions, and the time of the next update. The cause can come later.' },
      { q: 'Which is a real 再発防止策 (prevention measure)?', o: ['Tell the engineer to be more careful', 'Require review and a checklist for every config change', 'Restart the server every morning', 'Apologise again next week'], a: 1,
        why: 'Prevention changes the process. “Be careful” relies on people not making mistakes, which is not a measure.' },
      { q: 'In the meeting with the client, what comes first?', o: ['The technical details of the pool', 'Who made the change', 'The invoice for the fix', 'An apology for the impact'], a: 3,
        why: 'Apologise for the impact first, then give facts and the prevention plan, without blaming a person.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A batch job sent 120 duplicate emails to a client’s customers last night (01:00–01:40). Draft the six headings of the incident report with one line each.',
      hint: 'When, impact, cause, quick fix, permanent fix, prevention. Keep asking “why?” for the cause.',
      solution: '# Model answer\n発生日時: 01:00–01:40 (40 min)\n影響範囲: 120 customers got a duplicate email; no data leaked\n原因: the job retried after a timeout without checking what was already sent; no idempotency check\n暫定対応: job stopped at 01:40; duplicates listed for the client\n恒久対策: record each sent email; skip ones already sent on retry\n再発防止策: retry behaviour is part of the design review checklist',
      lang: 'notes'
    }
  },
  'wij-career-paths': {
    quiz: [
      { q: 'What is the usual residence guideline for permanent residence (simplified)?', o: ['3 years in Japan', '10 years in Japan, 5 of them working', '5 years, any status', '20 years'], a: 1,
        why: 'The usual guideline is 10 years of residence, including at least 5 in work or resident status. Shorter routes exist through points.' },
      { q: 'With 80 or more Highly Skilled Professional points, the route is about:', o: ['1 year', '3 years', '5 years', '10 years'], a: 0,
        why: '80+ points for 1 year; 70+ points for 3 years (simplified; check the official rules).' },
      { q: 'Arun’s example points are 75. Swapping JLPT N2 (10) for N1 (15) gives:', o: ['75', '85', '80', '90'], a: 2,
        why: '75 − 10 + 15 = 80, which opens the 1-year route in this example.' },
      { q: 'Besides points, what can sink a permanent residence application?', o: ['Changing teams inside the company', 'Taking all your paid leave', 'Living outside Tokyo', 'Late tax, pension or health insurance payments'], a: 3,
        why: 'Immigration checks that public obligations were met on time; late payments are a common reason for refusal.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a one-page, five-year career plan for an engineer in Japan: the track you choose, two skills per year, and the admin you will keep in order.',
      hint: 'Pick manager or specialist; add Japanese level goals; list renewal dates and payment checks.',
      solution: '# Model answer\nTrack: specialist (architect)\nYear 1–2: cloud design, code review; JLPT N2 → N1\nYear 3: lead a design review; mentor one junior\nYear 4–5: own the architecture of one product; speak at an internal event\nAdmin: renewal dates in the calendar; check points yearly; taxes, pension and insurance always on time; check the official rules before applying for PR.',
      lang: 'notes'
    }
  }
});
