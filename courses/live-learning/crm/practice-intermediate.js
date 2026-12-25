/* CRM & Customer Service track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lesson data in intermediate.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tickets': {
    quiz: [
      { q: 'One site is affected (medium impact) and orders are stuck (high urgency). With the lesson’s matrix, what priority is it?', o: ['P1', 'P3', 'P2', 'P4'], a: 2,
        why: 'Medium impact × high urgency gives P2 in the matrix. P1 would need high impact as well, such as every customer affected.' },
      { q: 'Ben asks Ms. Mori for a log file and waits for her reply. Which status fits?', o: ['Pending', 'Solved', 'Closed', 'New'], a: 0,
        why: 'Pending means waiting for the customer (or a third party). It goes back to Open when she replies.' },
      { q: 'The log shows a firmware bug that only device experts can fix. What happens?', o: ['The ticket is closed and a new one opened', 'Hierarchical escalation to the CEO', 'The ticket waits in Pending until the bug is fixed', 'Functional escalation to tier 2, with Ben’s notes'], a: 3,
        why: 'Functional escalation moves the work to more skilled people. Good notes stop tier 2 from asking the customer the same questions again.' },
      { q: 'What is the difference between Solved and Closed?', o: ['There is none', 'Solved can still be reopened by the customer; Closed is final', 'Closed can be reopened; Solved cannot', 'Solved is for incidents, Closed for requests'], a: 1,
        why: 'After Solved the customer can say “still broken” and reopen it. A few days later (3 in the lesson) it closes for good.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Three tickets arrive at once: (A) the CEO of a small customer cannot print; (B) online ordering is down for all customers; (C) a customer asks to change their invoice address next month. Give each a priority with impact × urgency, and say which team should handle each.',
      hint: 'Score impact by how many people or how much business is hurt, and urgency by how quickly harm grows. A famous requester does not raise impact by itself.',
      solution: '(A) Impact low (one person), urgency medium: P4, service desk tier 1, though you may treat VIPs faster by policy.<br>(B) Impact high (everyone), urgency high (lost orders every minute): P1, tier 1 logs it and escalates at once to the e-commerce team, and a manager is informed.<br>(C) Impact low, urgency low: a service request, P5, routed to billing.',
      lang: 'notes'
    }
  },
  'slas': {
    quiz: [
      { q: 'A P2 ticket arrives Monday 16:00. Target: resolve in 8 business hours, 9:00–18:00. When is it due if nothing pauses the clock?', o: ['Tuesday 00:00', 'Tuesday 15:00', 'Monday 24:00', 'Tuesday 17:00'], a: 1,
        why: 'Monday 16:00–18:00 uses 2 hours; the other 6 run Tuesday 9:00–15:00. Nights do not count.' },
      { q: 'The ticket is pending on the customer for 2 hours on Tuesday. What happens to the due time?', o: ['It stays at 15:00', 'It moves 2 hours earlier', 'It moves 2 hours later, to 17:00', 'The SLA is cancelled'], a: 2,
        why: 'Pending pauses the clock, so the deadline moves later by the paused time: 15:00 + 2 h = 17:00.' },
      { q: '34 of 40 P2 tickets met the target this month. The goal is 90%. What is true?', o: ['Attainment is 85%, below the goal', 'Attainment is 94%, above the goal', 'Attainment is 34%', 'You cannot tell without averages'], a: 0,
        why: '34 ÷ 40 = 85%, five points below the 90% goal. Next, find which step made the misses late.' },
      { q: 'Most late tickets waited on the tier-2 team. What helps most?', o: ['Removing the SLA', 'Setting more tickets to pending', 'Lowering the priority of all tickets', 'An OLA that gives tier 2 its own response target'], a: 3,
        why: 'An operational level agreement sets internal targets so each team’s part fits inside the customer SLA. Gaming pending or priorities only hides the problem.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your SLA for P3 is “resolve in 3 business days”. A P3 ticket arrives Thursday 14:00; business hours are 9:00–18:00 Monday to Friday, and Friday is a public holiday. The customer takes half a day (4.5 h) to send a screenshot. When is it due?',
      hint: 'Turn 3 business days into hours (one day = 9 h), count only business hours, skip the holiday and weekend, then add the paused time.',
      solution: '3 days × 9 h = 27 business hours. Thursday 14:00–18:00 = 4 h (23 left). Friday is a holiday, the weekend does not count. Monday 9 h (14 left), Tuesday 9 h (5 left), Wednesday 9:00 + 5 h = 14:00.<br>Add the 4.5 paused hours: Wednesday 14:00 + 4 h = 18:00, then 0.5 h on Thursday: due <b>Thursday 9:30</b> the next week.',
      lang: 'notes'
    }
  },
  'contact-centre': {
    quiz: [
      { q: 'Talk 300 s, hold 30 s, after-call work 60 s. What is the AHT?', o: ['300 s', '330 s', '360 s', '390 s'], a: 3,
        why: 'AHT = talk + hold + after-call work = 300 + 30 + 60 = 390 seconds. Leaving out the after-call work is a common mistake.' },
      { q: '120 calls an hour at 390 s each. How many hours of agent work arrive each hour?', o: ['13', '6.5', '39', '120'], a: 0,
        why: '120 × 390 s = 46,800 s = 13 hours. To also answer quickly you need more than 13 agents; Erlang C gives about 17 for 80/20.' },
      { q: '96 of 120 calls are answered within 20 seconds. What is the service level?', o: ['96%', '80%', '20%', '76%'], a: 1,
        why: '96 ÷ 120 = 80%, so the centre meets an “80/20” target in this hour.' },
      { q: 'A manager orders agents to cut AHT by a third. What is the likely side effect?', o: ['FCR rises because calls are shorter', 'Nothing changes', 'FCR falls and repeat calls rise', 'Abandonment falls to zero'], a: 2,
        why: 'Rushed calls leave problems unsolved, so customers call again. FCR drops and the total workload can even grow.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A help line gets 90 calls between 9:00 and 10:00, with AHT 4 minutes. 9 callers hang up in the queue, and FCR is 60%. Compute the workload and abandon rate, and name two changes to improve the customer experience.',
      hint: 'Workload = calls × AHT. Abandon rate = abandoned ÷ offered. Think about both the queue and the reasons people call back.',
      solution: 'Workload = 90 × 4 min = 360 min = 6 agent-hours in that hour, so at least 6 agents fully busy and more to answer fast. Abandon rate = 9 ÷ 90 = 10%.<br>Changes: (1) add staff or a callback option at 9:00–10:00, the peak; (2) raise FCR from 60% by studying repeat calls, improving knowledge articles and letting agents fix common issues without a transfer.',
      lang: 'notes'
    }
  },
  'omnichannel': {
    quiz: [
      { q: 'What best describes multichannel support?', o: ['Many channels, each run as a separate silo', 'One channel used by many teams', 'All channels sharing one history', 'Only chat and email'], a: 0,
        why: 'Multichannel means you offer several channels but each has its own tool, team and history. Omnichannel joins them.' },
      { q: 'Aiko chats, emails and then calls. In a siloed setup, how many times does she tell her story?', o: ['Once', 'Twice', 'Three times', 'Never'], a: 2,
        why: 'Each team starts from zero, so she repeats it on every channel: three times. With omnichannel she tells it once.' },
      { q: 'In the sample architecture, what does the agent desktop read?', o: ['Only the phone system', 'The marketing calendar', 'Social media likes', 'The CRM record, orders and the knowledge base'], a: 3,
        why: 'Channels feed routing, routing hands the conversation to the agent desktop, and the desktop shows the CRM history, order and warranty data, and knowledge articles.' },
      { q: 'How should you measure success across channels?', o: ['Fastest reply in each channel', 'Per issue: was it solved, and how many contacts did it take?', 'Number of channels offered', 'Number of social media followers'], a: 1,
        why: 'Customers care whether the issue is solved with little effort. Per-channel speed can look great while the same issue bounces across three channels.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An online shop answers email in one tool, LINE messages in another, and phone calls in a third. Customers complain about repeating themselves. Sketch the target setup (boxes and arrows) and list three steps to get there.',
      hint: 'Start from the customer’s identity. What must be true for three conversations to land on one record?',
      solution: 'Target: Email, LINE, Phone → one service platform (routing, one queue) → agent desktop that shows one timeline per customer, reading the CRM record, orders and the knowledge base.<br>Steps: (1) identify customers in every channel (email address, LINE ID link, phone number) and match them to one CRM record; (2) move all channels into one platform and queue, with the history on the record; (3) one knowledge base for all teams, and measure per issue (solved, contacts per issue) instead of per channel.',
      lang: 'notes'
    }
  }
});
