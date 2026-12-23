/* Managing People track — "Check yourself" quizzes and "Try it" tasks for the Real world lessons
 * (realworld.js). All companies and people are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pp-underperformer': {
    quiz: [
      { q: 'Omar resolved about 30 tickets a week in weeks 1–3 and about 17 in weeks 4–6. Roughly how big is the drop?', o: ['About 13%', 'About 42%', 'About 57%', 'About 30%'], a: 1,
        why: 'Weeks 4–6 (19, 17, 16) average 17.3, so the fall is (30 − 17.3) / 30 ≈ 0.42, about 42%. Comparing several weeks, not one day, makes the fact hard to argue with.' },
      { q: 'Which question best tells apart “can’t”, “won’t” and “blocked”?', o: ['“Why are you being so lazy lately?”', '“Do you still want this job?”', '“Can you just try harder for a month?”', '“Your numbers went from about 30 to 17 a week. What changed for you?”'], a: 3,
        why: 'A fact plus an open question lets the person explain the cause. Labels and yes/no questions make people defend themselves, so you never hear about skill gaps or obstacles.' },
      { q: 'The diagnosis is “moved to billing and never trained”. What is the right first fix?', o: ['Training and pairing, with a clear target and weekly check-ins', 'A formal warning with HR', 'Move Omar to another team at once', 'Wait a quarter and see'], a: 0,
        why: 'The cause is a skill gap the company created, so the fix is support: training, pairing and a number to aim for. A formal process only comes if real support does not work.' },
      { q: 'The team median is 30 and the target is 85% of it, rounded up. What is the target?', o: ['24', '25', '26', '30'], a: 2,
        why: '0.85 × 30 = 25.5, rounded up to 26 a week. A clear number lets both people see when the plan has worked.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> At Fernleaf (fictional), Priya is a designer who used to deliver about 8 screens a week. For the last 5 weeks it has been 8, 7, 4, 4, 3. The team median is 8. In your 1:1 Priya says: “Since the new design tool came in, I spend hours fixing exported files.” Diagnose the cause, write a 6-week support plan with a target (85% of the median, rounded up), and say what you will do in week 6 in each case.',
      hint: 'Is it can’t, won’t or blocked? Here the tool is an obstacle, and maybe a skill gap too. Target = 0.85 × 8, rounded up. Then plan two outcomes: on track and no progress.',
      solution: [
        '# Facts',
        'Weeks 1–2: 8, 7 → about 7.5 a week',
        'Weeks 3–5: 4, 4, 3 → about 3.7 a week (≈ −51%)',
        '',
        '# Diagnosis',
        'Blocked: the new tool’s export breaks files',
        'Maybe can’t: nobody trained the team on the tool',
        'Not won’t: Priya raised it and wants it fixed',
        '',
        '# Support plan (6 weeks)',
        'Target: 0.85 × 8 = 6.8 → 7 screens a week by week 6',
        '- Report the export bug; get a fix or a workaround',
        '- 2 h tool training + pairing with an expert user',
        '- Check-in every Friday, 15 min: count screens, list blockers',
        '',
        '# Week 6',
        'On track (≥ 7): close the plan and say so clearly',
        'No progress: look again at the cause first;',
        '  if support was real and nothing changed, involve HR'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'pp-team-reorg': {
    quiz: [
      { q: 'Who should hear about a reorg <b>first</b>?', o: ['The whole team at once, so it is fair', 'The people whose role or manager changes, in private 1:1s', 'The people with the least change, to test the message', 'Whoever asks about the rumour first'], a: 1,
        why: 'The most affected people should never learn about their own change in a group. Tell them first, in private, then small groups, then everyone.' },
      { q: 'Three 1:1s of 30 min, two huddles of 20 min and a team meeting of 30 min start at 9:00 without breaks. When is everyone told?', o: ['11:40', '11:10', '12:00', '10:30'], a: 0,
        why: '3 × 30 + 2 × 20 + 30 = 160 minutes. 9:00 + 2 h 40 min = 11:40.' },
      { q: 'Why tell everyone on <b>one day</b> instead of over a week?', o: ['It saves the manager time', 'It is required by law', 'People like long meetings', 'So nobody hears about their own change as a rumour first'], a: 3,
        why: 'News travels fast. If the talks are spread out, the first people talk and the rest hear a second-hand version.' },
      { q: 'The seating plan for the new squads is not decided yet. What should the FAQ say?', o: ['Nothing, so people do not worry', 'A guess, to look prepared', '“Not decided yet; we will tell you by Friday.”', '“Ask your squad lead.”'], a: 2,
        why: 'Be honest about what is open and say when it will be decided. People fill silence with guesses that are usually worse.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> At Tallis Health (fictional) you manage 8 people. Two support teams merge into one. Impact: Ruth loses her team-lead role (she becomes a senior specialist); Sam and Lee get a new manager (you); 3 people move to a new shift pattern; 2 people see no real change. Plan the day: who hears what, in which order, how long each talk takes, when everyone knows (start 10:00), and what you will do in the following week.',
      hint: 'Group people by impact. High impact: private 1:1s first. Then small groups, then everyone, then something in writing. Add up the minutes.',
      solution: [
        '# Impact map',
        'High: Ruth (role), Sam and Lee (new manager) → 3',
        'Medium: 3 people with a new shift pattern',
        'Low: 2 people, same work',
        '',
        '# The day (start 10:00)',
        '10:00 1:1 Ruth, 30 min (first: biggest change)',
        '10:30 1:1 Sam, 20 min · 10:50 1:1 Lee, 20 min',
        '11:10 Shift huddle with the 3, 20 min',
        '11:30 Team meeting, all 8, 30 min',
        'Total 120 min → everyone knows by 12:00',
        '14:00 Written FAQ: decided / still open',
        '',
        '# In every talk',
        'Why first → what changes for you → what is open',
        'Let people react; listen, do not argue',
        '',
        '# Next week',
        '- A 1:1 with all 8, not only the upset ones',
        '- Ruth: agree what “senior specialist” means in practice'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'pp-first-90-days': {
    quiz: [
      { q: 'Using skill and will on the main task, which approach fits Ravi, who is <b>new and very keen</b>?', o: ['Directing', 'Delegating', 'Supporting', 'Coaching'], a: 0,
        why: 'Low skill and high will: show the how, step by step. Ravi is keen, so the gap is skill, not motivation.' },
      { q: 'Theo applied for the manager job Nadia got. What is the best move in week 1?', o: ['Wait until Theo is over it', 'Ask HR to talk to Theo', 'Meet Theo first, name it honestly, and offer real scope', 'Treat Theo exactly like everyone else and never mention it'], a: 2,
        why: 'Avoiding it turns disappointment into distance. Talk early, acknowledge it, and give real scope that uses Theo’s strengths.' },
      { q: 'The plan needs 6.5 h a week and Nadia has 6 h. Which fix keeps every person supported?', o: ['Cancel the 1:1s of the experts', 'Ask Lina, the expert, to mentor Ravi, the new hire', 'Work evenings', 'Skip the coaching for Jonas'], a: 1,
        why: 'Mentoring frees 0.5 h of Nadia’s time and gives Lina a stretch. Cancelling 1:1s or coaching saves time by dropping support.' },
      { q: 'At the week-13 review Jonas has grown from Coaching (1.5 h) to Supporting (1 h). The total was 6 h. What is it now?', o: ['6.5 h', '6 h', '5 h', '5.5 h'], a: 3,
        why: 'Jonas needs 0.5 h less: 6 − 0.5 = 5.5 h. Review the map often; people move, and so should your approach.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You take over a team of five at Ostra Bank (fictional) and have <b>5 hours</b> a week for people time. Skill / will (0–100) on each person’s main task: Ada 30 / 80, Ben 45 / 30, Cleo 80 / 40, Dev 90 / 90, Eva 25 / 75. Use the lesson’s rule (skill &lt; 50 and will ≥ 50 → Directing 2 h; skill &lt; 50, will &lt; 50 → Coaching 1.5 h; skill ≥ 50, will &lt; 50 → Supporting 1 h; both ≥ 50 → Delegating 0.5 h). Add up the hours, and if it does not fit, fix it without dropping anyone’s support.',
      hint: 'Ada and Eva are both new and keen. Two Directing people cost 4 h on their own. Who could help them?',
      solution: [
        '# Map',
        'Ada 30/80 → Directing 2 h',
        'Ben 45/30 → Coaching 1.5 h',
        'Cleo 80/40 → Supporting 1 h',
        'Dev 90/90 → Delegating 0.5 h',
        'Eva 25/75 → Directing 2 h',
        'Total: 7 h a week · available 5 h → 2 h over',
        '',
        '# Fix without dropping support',
        '- Teach Ada and Eva together (same new skills): 3 h instead of 4 h',
        '- Dev mentors both, 1 h a week: your share drops to 2 h',
        '  New total: 2 + 1.5 + 1 + 0.5 = 5 h ✓',
        '- Dev gets a stretch (mentoring), not just more work',
        '',
        '# Review',
        'Every 4 weeks: move people on the map, update the hours'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'pp-cross-team-conflict': {
    quiz: [
      { q: 'Your team keeps waiting on another team. What is the best <b>first</b> step?', o: ['Escalate to your director with a list of delays', 'Tell your team to build the API themselves', 'Post the waiting times in the company chat', 'Talk privately with the other team’s manager'], a: 3,
        why: 'Manager to manager, in private, before anyone escalates. Escalating first makes the other manager feel ambushed and turns a shared problem into a fight.' },
      { q: 'Platform receives 31 asks a quarter and has room for 20. What is its load?', o: ['65%', '155%', '120%', '51%'], a: 1,
        why: 'Load = demand ÷ capacity = 31 / 20 = 1.55, or 155%. Above 100% the queue grows whatever people do, so blaming individuals misses the point.' },
      { q: 'Which pair are <b>interests</b> rather than positions?', o: ['“Ship it Friday!” and “Not this sprint!”', '“Hire more people” and “Use our tool”', '“We need predictable dates” and “We need fewer urgent interruptions”', '“Escalate it” and “Ignore it”'], a: 2,
        why: 'Positions are demands. Interests are the needs behind them, and two interests can often be met at the same time.' },
      { q: 'Option B adds 5 to Platform’s room (20 → 25) and option C removes 6 low-value asks (31 → 25). What is the load with B + C?', o: ['100%', '124%', '80%', '155%'], a: 0,
        why: '25 asks ÷ 25 room = 100%. Neither option alone gets there: B alone is 31 / 25 = 124%, C alone is 25 / 20 = 125%.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> At Quill Media (fictional) your Content team needs legal reviews. Last quarter Legal got 40 review requests from 3 teams and had room for 25. Your team’s 10 requests waited 4, 15, 9, 20, 7, 12, 18, 6, 11 and 3 days. Your writers now joke in chat that “Legal is where articles go to die”. Plan what you do: the first conversation, the shared facts (load and median wait), two options with numbers, and how you will tell both teams.',
      hint: 'Load = asks ÷ room. Sort the 10 waits to find the median (the average of the 5th and 6th values). Options can raise room or lower demand.',
      solution: [
        '# 1. First conversation',
        'Private talk with the Legal manager before any escalation:',
        '“We share a problem. Can we look at the numbers together?”',
        '',
        '# 2. Shared facts',
        'Load: 40 / 25 = 160%',
        'Waits sorted: 3 4 6 7 9 11 12 15 18 20',
        'Median: (9 + 11) / 2 = 10 days',
        '',
        '# 3. Interests',
        'Content: predictable publish dates',
        'Legal: fewer rushed, last-minute reviews',
        '',
        '# 4. Options with numbers',
        'A. A checklist so low-risk articles skip review: 40 → 30 asks',
        'B. Book a weekly review slot (5 more reviews): room 25 → 30',
        'A + B: 30 / 30 = 100% → try for one quarter',
        '',
        '# 5. Tell both teams together',
        'Joint message from both managers; stop the jokes in chat',
        'Measure: median wait next quarter (goal: under 5 days)'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
