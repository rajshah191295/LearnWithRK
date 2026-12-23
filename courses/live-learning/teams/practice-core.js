/* Managing Teams track — "Check yourself" quizzes and "Try it" tasks for the Foundations (core) lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tuckman-stages': {
    quiz: [
      {
        q: 'In the lesson, performance <b>dips</b> after forming. Which stage is that?',
        o: ['Norming', 'Storming', 'Adjourning', 'Performing'],
        a: 1,
        why: 'Storming is when real opinions surface and people clash over roles, ideas and power. It is normal, and the curve climbs again once the team agrees its norms.'
      },
      {
        q: 'Which leadership style fits a team in the <b>performing</b> stage?',
        o: ['Direct: set goals, roles and rules', 'Coach: surface the conflict', 'Support: let the team own its norms', 'Delegate: remove blockers, then step back'],
        a: 3,
        why: 'A performing team has trust and flow. The leader hands over decisions and clears blockers. The style arc runs direct → coach → support → delegate.'
      },
      {
        q: 'Which stage was added later, by Tuckman and Jensen in 1977?',
        o: ['Adjourning', 'Norming', 'Forming', 'Reforming'],
        a: 0,
        why: 'Adjourning is the wrap-up stage: the work ends, the team celebrates, captures lessons and parts. It was added twelve years after the original four.'
      },
      {
        q: 'A performing team gets two new members and a new goal. What does the model suggest?',
        o: ['Nothing changes: performing is permanent', 'The team skips straight to adjourning', 'The team may go back a stage, so the leader becomes more hands-on again', 'The leader should replace the new members'],
        a: 2,
        why: 'The lesson’s last note: change can send a team back a stage. The leader moves back toward coaching or directing until the team settles again.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You lead a new five-person team at Brightwave. In week three, two senior engineers argue in every design review and the others have gone quiet. Name the stage and write three things you will do this week.',
      hint: 'Which stage has friction over roles and ideas? Which leadership style fits it? How do you keep the conflict about the work, not the people?',
      solution: '# Model answer\n- Stage: storming. This is normal, not a failure\n- Style: coach, not command\n- 1. Talk to each engineer 1:1: what worries them about the design?\n- 2. Agree how design decisions are made (who decides, by when)\n- 3. In reviews, invite the quiet three first; keep debate on the idea\n- Write the new norms down together, so the team owns them\n- Expect a dip; check again in two weeks',
      lang: 'notes'
    }
  },
  'psychological-safety': {
    quiz: [
      {
        q: 'How does Amy Edmondson define psychological safety?',
        o: ['Everyone on the team is friendly and never disagrees', 'Nobody can be fired for a mistake', 'A shared belief that the team is safe for interpersonal risk-taking', 'The manager protects the team from outside pressure'],
        a: 2,
        why: 'It is a <b>shared belief</b> about the team: people can speak up, admit mistakes and ask questions without fear of being punished or embarrassed. It is not the same as always agreeing.'
      },
      {
        q: 'In Team A, the teammate stays silent about their mistake. What happens next in the lesson?',
        o: ['The problem quietly grows until it is costly', 'The lead finds and fixes it the same day', 'The mistake fixes itself', 'The team votes on who caused it'],
        a: 0,
        why: 'Blame makes speaking up feel risky, so the mistake stays hidden and grows. In Team B, the same mistake is reported at once and fixed the same day.'
      },
      {
        q: 'What did Google’s Project Aristotle report as the top factor in team effectiveness?',
        o: ['Having the most senior engineers', 'Team size', 'Working in the same office', 'Psychological safety'],
        a: 3,
        why: 'The study of 180+ teams reported psychological safety first, then dependability, structure and clarity, meaning, and impact.'
      },
      {
        q: 'A teammate brings bad news: a key test failed before the release. Which response builds safety?',
        o: ['“Why didn’t you catch this earlier?”', '“Thanks for raising it now — what do we know so far?”', 'Say nothing and fix it yourself tonight', '“Let’s talk about this in your review.”'],
        a: 1,
        why: 'Edmondson’s fourth leader habit: <b>respond appreciatively</b> to bad news. Thank the person, then get curious. Blame teaches people to hide the next problem.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> At Northgate Labs, nobody asks questions in team meetings, and problems surface only at the end of each sprint. You are the team lead. Write a plan for your next two weeks using Edmondson’s four leader habits.',
      hint: 'Go through the four habits in the notes: frame the work, admit fallibility, ask questions, respond appreciatively. What could you do in the next meeting for each?',
      solution: '# Model answer\n- Frame as learning: “This sprint has unknowns; we will\n  find problems early, that is the point”\n- Admit fallibility: share a mistake you made last month\n  and what you learned\n- Ask questions: “What worries you about this plan?”;\n  go round the table, start with the newest person\n- Respond appreciatively: thank the first person who\n  raises a problem, in public, before fixing it\n- Check: do problems come up earlier next sprint?',
      lang: 'notes'
    }
  },
  'raci': {
    quiz: [
      {
        q: 'What is the difference between <b>Consulted</b> and <b>Informed</b>?',
        o: ['There is none; both get an email', 'Consulted people approve the work; Informed people do it', 'Informed people are asked first; Consulted people are told after', 'Consulted is two-way and happens before; Informed is one-way and happens after'],
        a: 3,
        why: 'C people are asked for input <b>before</b> the decision (a conversation). I people are told the result <b>after</b> (a one-way update).'
      },
      {
        q: 'The “Set launch date” row had no A. What went wrong?',
        o: ['Too many people did the work', 'Nobody had the final say, so the date kept slipping', 'Support was not told', 'The sponsor did all the work alone'],
        a: 1,
        why: 'Without an Accountable person, nobody makes the call and work stalls. The fix was to make the Sponsor accountable, with the PM still Responsible.'
      },
      {
        q: 'How many people should be <b>Accountable</b> for one task?',
        o: ['As many as needed', 'At least two, for backup', 'Exactly one', 'None; the team owns everything'],
        a: 2,
        why: 'Rule of thumb 1: exactly one A per task. Two owners means nobody really owns it.'
      },
      {
        q: 'The FAQ row had four Cs. What was the fix?',
        o: ['Consult one person and inform the rest', 'Make all four people Accountable', 'Remove the R', 'Add more Cs so nobody feels left out'],
        a: 0,
        why: 'Too many Cs turn a task into decision by committee. Consult the one person you really need (Dev) and just inform Design and Marketing.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> Your team at Fernhill Foods is moving its website to a new host. Tasks: choose the host, move the data, update the DNS, tell customers. People: Head of IT, Tech lead, Developer, Marketing, Support. Write a RACI and check every row.',
      hint: 'For each task: who does it (R), who owns the outcome (exactly one A), who must be asked first (few Cs), who only needs to know (Is). Then run the rules of thumb.',
      solution: '# Model answer (one good version)\nChoose the host:  A Head of IT · R Tech lead · C Developer · I Support\nMove the data:    A Tech lead · R Developer · I Support\nUpdate the DNS:   A Tech lead · R Developer · I Marketing, Support\nTell customers:   A Marketing · R Support · C Tech lead\n# Row checks\n- Every row has exactly one A ✓\n- Every row has at least one R ✓\n- Cs are few; Is are cheap ✓',
      lang: 'notes'
    }
  },
  'communication-channels': {
    quiz: [
      {
        q: 'How many communication channels does a team of <b>8</b> people have?',
        o: ['28', '16', '56', '64'],
        a: 0,
        why: 'n(n−1)/2 = 8 × 7 ÷ 2 = 28. Each pair of people is one channel.'
      },
      {
        q: 'Going from 3 to 15 people, how much do the channels grow?',
        o: ['5 times', '15 times', '35 times', '105 times'],
        a: 2,
        why: '3 people have 3 channels; 15 people have 105. That is 35×, while the people grew only 5×.'
      },
      {
        q: 'What does Brooks’s law say?',
        o: ['Small teams are always faster', 'Adding people to a late software project makes it later', 'Every team needs a written update', 'Teams should never be larger than 10'],
        a: 1,
        why: 'Fred Brooks (1975): newcomers need ramp-up time, and each one adds channels. Both slow a late project down further.'
      },
      {
        q: 'The lesson splits 15 people into 3 teams of 5, with leads linked. How many channels is that?',
        o: ['105', '45', '15', '33'],
        a: 3,
        why: 'Inside each team: 5 × 4 ÷ 2 = 10, so 3 × 10 = 30. Between the three leads: 3. Total 33 instead of 105.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> Riverstone’s product group has 12 people in one team, and the weekly meeting takes two hours. Work out the channels today, then propose a split into smaller teams and work out the new total.',
      hint: 'Use n(n−1)/2. Try 3 teams of 4 or 2 teams of 6. Add the channels between team leads.',
      solution: '# Model answer\nToday: 12 × 11 ÷ 2 = 66 channels\n# Option: 3 teams of 4\nInside: 3 × (4 × 3 ÷ 2) = 3 × 6 = 18\nBetween 3 leads: 3 × 2 ÷ 2 = 3\nTotal: 21 channels (about a third of 66)\n# Also\n- Leads act as the interface between teams\n- Replace the 2-hour meeting with written updates\n  plus a short leads sync',
      lang: 'notes'
    }
  },
  'scrum': {
    quiz: [
      {
        q: 'Who orders the product backlog?',
        o: ['The Scrum Master', 'The Product Owner', 'The Developers, by vote', 'The most senior stakeholder'],
        a: 1,
        why: 'The Product Owner maximises value and keeps one product backlog ordered by value.'
      },
      {
        q: 'On day 5, Cart is blocked. Who clears the way in the lesson?',
        o: ['The Scrum Master', 'The Product Owner', 'A stakeholder', 'Nobody until the retrospective'],
        a: 0,
        why: 'The Scrum Master coaches the team and removes blockers, so the Developers can keep moving toward the sprint goal.'
      },
      {
        q: 'What makes work count as part of the <b>Increment</b>?',
        o: ['It was demoed to a stakeholder', 'It was estimated in planning', 'The Product Owner liked it', 'It is done and usable — it meets the Definition of Done'],
        a: 3,
        why: 'The Increment is done, usable work. The Definition of Done is the shared bar every item must meet.'
      },
      {
        q: 'What is the difference between the <b>sprint review</b> and the <b>retrospective</b>?',
        o: ['They are the same meeting', 'The review is for the Scrum Master; the retro is for stakeholders', 'The review inspects the product with stakeholders; the retro improves how the team works', 'The review happens daily; the retro once a year'],
        a: 2,
        why: 'Review: stakeholders try the increment, and feedback goes into the backlog. Retrospective: the team improves its own way of working before the next sprint.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> Plan one two-week sprint for a team building a booking app at Larkfield Clinics. Write the sprint goal, the three items you pull in, and one example each of what happens in the Daily Scrum, the review and the retrospective.',
      hint: 'A sprint goal is one outcome, not a task list. Pull only the top items. Remember: Daily Scrum = 15 minutes, inspect and adapt; review = stakeholders; retro = how we work.',
      solution: '# Model answer\nSprint goal: patients can book a first appointment online\nItems: sign-in · choose a time slot · confirmation email\nDaily Scrum (15 min): “Slots API is blocked on test data —\n  Ana pairs with Ben today”\nIncrement: all three items meet the Definition of Done\nReview: clinic staff try booking; they ask for SMS reminders\n  → new backlog item\nRetro: keep pairing; try smaller items next sprint',
      lang: 'notes'
    }
  },
  'decision-making': {
    quiz: [
      {
        q: 'Which decision style is fastest but gives the least buy-in?',
        o: ['Consensus', 'Consent', 'Autocratic', 'Consultative'],
        a: 2,
        why: 'Autocratic: the leader decides alone. It is quick, but the team had no voice, so buy-in is low.'
      },
      {
        q: 'What is the difference between <b>consensus</b> and <b>consent</b>?',
        o: ['There is none', 'Consensus is faster', 'Consent needs a vote of the whole company', 'Consensus needs everyone to agree; consent goes ahead unless someone has a strong objection'],
        a: 3,
        why: 'Under consensus, one holdout can stall the decision. Consent asks “is it good enough and safe to try?” — only a strong objection stops it.'
      },
      {
        q: 'In a DACI chart, how many <b>Approvers</b> should a decision have?',
        o: ['One', 'Two', 'Everyone in the room', 'None; the Driver decides'],
        a: 0,
        why: 'One Approver makes the call. The Driver runs the process, Contributors give input and Informed people are told the result.'
      },
      {
        q: 'Lee preferred Tool B, but the team chose Tool A. What does “disagree and commit” mean for Lee?',
        o: ['Keep arguing until Tool B wins', 'Back Tool A fully, after saying they would have picked B', 'Use Tool B quietly on their own work', 'Ask a manager to overrule the decision'],
        a: 1,
        why: 'Lee states the disagreement openly, then commits to the decision: “I’d pick B, but I’m all in on A.” No quiet sabotage.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> Your team at Pinecrest Media must choose a new on-call rota before next month. Pick a decision style, fill in a DACI, and write the decision record you would post afterwards.',
      hint: 'How much buy-in does an on-call rota need? Who is closest to the work? One Approver only. The record says what, why, who approved and when to revisit.',
      solution: '# Model answer\nStyle: consultative or consent — everyone is affected,\n  so buy-in matters; one clear deadline\n# DACI\nDriver: Jo (runs the options and the meeting)\nApprover: Kim, engineering lead (one person)\nContributors: everyone on the rota\nInformed: support team, product manager\n# Decision record · 12 Apr\nWhat: weekly rotation, Mon–Mon, max 1 week in 5\nWhy: spreads load fairly; fits team size\nApproved by: Kim · revisit after 3 months',
      lang: 'notes'
    }
  }
});
