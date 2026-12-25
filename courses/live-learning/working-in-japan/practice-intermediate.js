/* Working in Japan as an Engineer track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lesson data in intermediate.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'wij-horenso': {
    quiz: [
      { q: 'Which part of hō-ren-sō means asking before you decide?', o: ['報告 (report)', '連絡 (inform)', '相談 (consult)', '根回し (nemawashi)'], a: 2,
        why: '相談 is consulting. 報告 reports progress and 連絡 shares facts; nemawashi is a separate practice before meetings.' },
      { q: 'Yuki finds a 3-day slip on day 2 of a 10-day task. How many days are left to adjust if she tells the team that day?', o: ['8', '10', '3', '0'], a: 0,
        why: '10 − 2 = 8 days to change the plan. Told on day 10, there would be none.' },
      { q: 'What is the main goal of nemawashi?', o: ['To skip the meeting entirely', 'To let the meeting confirm a decision nobody is surprised by', 'To find who is to blame', 'To get the ringi stamps faster'], a: 1,
        why: 'Talking to each key person first puts their concerns into the plan, so the meeting confirms it quickly.' },
      { q: 'A ringi waits 1, 2, 3 and 2 working days at four approvers. How long is the approval?', o: ['4 days', '6 days', '3 days', '8 days'], a: 3,
        why: '1 + 2 + 3 + 2 = 8 working days. After that, work moves fast because everyone has agreed.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You want to switch your team’s CI tool. Plan the nemawashi: who you talk to, in what order, and what each person probably needs.',
      hint: 'Start with the people most affected and your leader; end with whoever approves the cost.',
      solution: '# Model answer\n1. Team leader: 相談 first; agree the goal and who to involve.\n2. Teammates: what breaks, how long the switch takes.\n3. Infra / security: access, secrets, rollback plan.\n4. QA: test time during the switch.\n5. Manager (budget): cost and the saving.\nThen the meeting confirms the plan; a ringi covers the cost if needed.',
      lang: 'notes'
    }
  },
  'wij-company-types': {
    quiz: [
      { q: 'What does a typical SIer do?', o: ['Builds and runs systems for client companies', 'Sells only its own app to consumers', 'Hires engineers out as freelancers only', 'Works only for foreign governments'], a: 0,
        why: 'A system integrator builds and runs systems for clients such as banks, insurers and manufacturers.' },
      { q: 'The client pays ¥1,200,000 per engineer-month; the 3rd tier receives ¥700,000. What share stayed in the layers above?', o: ['about 58%', 'about 42%', 'about 25%', 'about 70%'], a: 1,
        why: '1,200,000 − 700,000 = 500,000, and 500,000 ÷ 1,200,000 ≈ 42%.' },
      { q: 'What is SES (客先常駐)?', o: ['A type of stock option', 'A government IT exam', 'Engineers employed by one company and placed at a client’s office', 'A meeting held before a ringi'], a: 2,
        why: 'In SES the engineer’s employer places them at the client. Ask who manages you and how long the placement lasts.' },
      { q: 'Which is a fair, typical trade-off of a foreign firm’s Japan office?', o: ['Lower pay but life-long job security', 'Japanese-only work and slow releases', 'No performance reviews at all', 'Often higher pay and English, but less job stability'], a: 3,
        why: 'Foreign firms often pay more and work in English, but can cut teams quickly. It varies by company.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A recruiter offers you a role at “Mori Soft, working on an insurance system”. Write four questions that show where you would sit in the chain and what your days would look like.',
      hint: 'Ask about the end client, the tier, the place of work and who makes the design decisions.',
      solution: '# Model answer\n1. Who is the end client, and is Mori Soft the prime or a subcontractor (which tier)?\n2. Where will I work: Mori Soft’s office or the client’s site (SES)?\n3. Who writes the requirements and design, and can I take part?\n4. How long is the project, and what comes after it?',
      lang: 'notes'
    }
  },
  'wij-hours-leave': {
    quiz: [
      { q: 'What must be in place before a company may ask for any overtime?', o: ['A 36 agreement (36協定) filed with the labour office', 'A ringi signed by the president', 'The employee’s JLPT certificate', 'A bonus plan'], a: 0,
        why: 'Without a 36 agreement between the company and the employees, filed with the labour office, no overtime is allowed.' },
      { q: 'Kenta’s overtime is 8, 12, 10 and 9 hours in four weeks. Compared with the normal 45-hour monthly cap, he is:', o: ['6 hours over', 'exactly at the cap', '15 hours under', '6 hours under'], a: 3,
        why: '8 + 12 + 10 + 9 = 39 hours, 6 under the 45-hour cap.' },
      { q: 'With an hourly base of ¥2,400 and the minimum 25% premium, what is one overtime hour worth?', o: ['¥2,400', '¥3,600', '¥3,000', '¥2,640'], a: 2,
        why: '2,400 × 1.25 = 3,000. Beyond 60 hours a month the premium rises to 50%.' },
      { q: 'How many paid leave days does a full-time employee get after 6 months (with 80% attendance)?', o: ['5', '10', '14', '20'], a: 1,
        why: '10 days, rising with each year of service to 20. The employer must make sure at least 5 are taken each year.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> It is October. You have 12 days of leave and have taken 1. Plan your leave for the rest of the year and say what the company must do.',
      hint: 'Remember the 5-day rule and the busy holiday periods.',
      solution: '# Model answer\n- The company must make sure I take at least 5 days this year: 4 more.\n- Book 2 days next to the New Year holidays early (offices close, travel is busy).\n- 2 more days in November when the project is quieter.\n- Keep the rest; unused days carry over for one more year.\n- Agree the dates with my manager now and record them.',
      lang: 'notes'
    }
  }
});
