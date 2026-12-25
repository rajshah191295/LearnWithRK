/* Time & Energy Management track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data. People, companies and figures are fictional examples.
 * The Japan lesson is general education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'te-maker-manager': {
    quiz: [
      { q: 'Aiko had 10 h of meetings and 30 h “free”, yet only 6 h of coding. What was the main cause?', o: ['She needed more meetings', 'One meeting sat in every half-day, so no long blocks were left', 'Her laptop was slow', 'She had too few engineers'], a: 1,
        why: 'The total free time was fine, but its shape was broken: 0 of 10 half-days were free.' },
      { q: 'What is the idea of the maker’s and manager’s schedule?', o: ['Makers should never attend meetings', 'Managers should work only in the afternoon', 'Managers work in 1-hour slots; makers need half-days, which one meeting can ruin', 'Everyone should work in 25-minute rounds'], a: 2,
        why: 'Paul Graham’s essay contrasts the two ways of using time. Problems start when the two schedules collide.' },
      { q: 'Aiko moved the same ten meetings into three afternoons and added office hours. Free half-days went from 0 to…', o: ['7 of 10', '10 of 10', '3 of 10', '5 of 10'], a: 0,
        why: 'Manager afternoons on Mon, Tue and Thu leave every morning plus Wed and Fri afternoons: 7 half-days, or 28 h of maker time.' },
      { q: 'What should Aiko do before changing her calendar this way?', o: ['Nothing; it is her calendar', 'Cancel half of the meetings first', 'Ask HR for permission', 'Agree it with her manager and team, and make it visible in the shared calendar'], a: 3,
        why: 'A schedule change affects others. Agreeing it makes it a team norm that people respect.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are a tech lead with 12 hours of meetings spread over the week, and you need at least 4 maker half-days. Redesign the week and say how you will introduce the change to your team.',
      hint: 'Pick your manager afternoons, move the meetings there, add office hours, and plan how you will agree and check it.',
      solution: 'Manager time: Mon, Tue and Thu afternoons (12 h of slots) hold all 12 h of meetings.\nOffice hours: Wed 16–17. That costs the Wed afternoon as a maker block.\nMaker time: all five mornings + Fri afternoon = 6 half-days, more than the 4 I need.\nIntroducing it: explain the problem with my time log, agree the plan with my manager and the team, block it in the shared calendar, keep a phone path for urgent issues.\nCheck: compare my coding hours in the same log after two weeks.',
      lang: 'notes'
    }
  },
  'te-japan-overtime': {
    quiz: [
      { q: 'Under Japan’s rules (as of 2026), what is needed before staff can work overtime?', o: ['Nothing, if the staff member agrees', 'A labour-management agreement, the 36 Agreement', 'A doctor’s note', 'A separate contract for each overtime hour'], a: 1,
        why: 'Overtime beyond the legal working hours needs a 36 Agreement (サブロク協定). This is general education; check the official MHLW source for details.' },
      { q: 'What is the overtime cap in principle?', o: ['100 h a month', '80 h a month and 960 h a year', 'There is no cap', '45 h a month and 360 h a year'], a: 3,
        why: 'The cap in principle is 45 h a month and 360 h a year. A special clause allows more only within hard upper limits.' },
      { q: 'Ken went above 45 h in January, February and March. Why does that worry his manager?', o: ['Above 45 h is allowed in at most 6 months a year, and he has used 3 already', 'Overtime is only allowed in summer', 'It means he must take all his paid leave in April', 'It has no effect at all'], a: 0,
        why: 'Under a special clause, months above 45 h are limited to 6 a year, together with other upper limits.' },
      { q: 'Ken is given 15 days of paid leave a year and has taken 1 by June. What should happen?', o: ['Nothing; leave is optional', 'He must take all 15 days before July', 'He should take at least 4 more this year, as staff given 10+ days must take at least 5', 'His leave is cancelled because of overtime'], a: 2,
        why: 'Staff given 10 or more days of annual leave must take at least 5 days a year. Booking them early makes it easier.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You lead a team of five at a Tokyo IT firm. Overtime has been near 50 h a month for three months and nobody has taken paid leave this year. Write a short action plan for the next quarter. (General education: say where you would check the rules.)',
      hint: 'Cover: measure the causes, fix the biggest ones, track against the limits each month, plan leave, and your own example as the leader.',
      solution: 'Measure: a 2-week audit of where overtime comes from (rework, late meetings, client changes).\nFix: spec review with the client at the start; no meetings after 17:00; change requests batched weekly with an impact estimate.\nTrack: overtime per person every month against the 45 h line, and how many special-clause months are left.\nLeave: each person books at least 5 days now (for example around Obon), shown in the team calendar.\nCulture: I leave on time and say so.\nRules: check the official MHLW pages, our 36 Agreement and company rules, and ask HR when unsure.',
      lang: 'notes'
    }
  },
  'te-launch-crunch': {
    quiz: [
      { q: 'PaperKite needs 600 h of work. Four developers work 40 h a week for 3 weeks. How big is the gap?', o: ['120 h', '60 h', '0 h', '200 h'], a: 0,
        why: '4 × 40 × 3 = 480 h available, so 600 − 480 = 120 h are missing.' },
      { q: 'With 50-hour weeks the team works 600 h, but rework takes 10% of week 2 and 20% of week 3. How much real progress do they make?', o: ['600 h', '480 h', '540 h', '500 h'], a: 2,
        why: 'Each week is 200 h: 200 + 180 + 160 = 540 h. The crunch still misses, and the team is exhausted.' },
      { q: 'In MoSCoW, what does the “W” stand for?', o: ['Wanted', 'Won’t have (this time)', 'Weekly', 'Worth it'], a: 1,
        why: 'Must, Should, Could, Won’t have (this time). Saying what is out is as important as saying what is in.' },
      { q: 'Which launch-week plan is most sustainable?', o: ['Everyone stays late every night until launch', 'Nobody is on call, to protect rest', 'The lead covers every night alone', 'An on-call rota of two per night, then a recovery day and a retro'], a: 3,
        why: 'A rota keeps cover without exhausting everyone, and planned recovery protects the next sprint.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team of 3 has 2 weeks (40 h weeks) before a fixed launch, and 300 h of work left: must-haves 150 h, should-haves 50 h, could-haves 100 h. Make the plan.',
      hint: 'Work out the capacity, plan Must + Should, see how much buffer remains, and decide what moves to the next release.',
      solution: 'Capacity: 3 × 40 × 2 = 240 h. Gap if we try everything: 300 − 240 = 60 h.\nPlan: must 150 h + should 50 h = 200 h, leaving a 40 h buffer.\nCould-haves (100 h) move to the next release; tell the stakeholders now, with the reason.\nNo crunch: normal hours, one short on-call rota for launch night (2 people).\nAfter launch: a recovery day and a retro.',
      lang: 'notes'
    }
  }
});
