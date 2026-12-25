/* Presentation Skills track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'client-pitch': {
    quiz: [
      { q: 'What should the first content slide of a client pitch show?', o: ['Your company history and client logos', 'The client’s situation in their own words', 'Your price list', 'The project team’s photos'], a: 1,
        why: 'Starting with their problem, quoted from discovery, shows you listened and lets them correct you early.' },
      { q: '20 stores each save 1.5 hours a day for 300 days, at ¥1,500 an hour. What is the yearly value?', o: ['¥13.5M', '¥9.0M', '¥4.5M', '¥45.0M'], a: 0,
        why: '20 × 1.5 × 300 = 9,000 hours; 9,000 × ¥1,500 = ¥13.5M a year.' },
      { q: 'Why show three options with one recommendation?', o: ['To make the deck longer', 'Because clients always choose the cheapest', 'It turns yes/no into “which one?” and makes trade-offs visible', 'To avoid giving advice'], a: 2,
        why: 'Options show what more or less would cost; your recommendation guides the choice without forcing it.' },
      { q: 'Which is the best <b>next step</b> to end a pitch?', o: ['“We look forward to hearing from you.”', '“Let us know if you have questions.”', '“Sign the full contract today.”', '“A 2-store pilot for 6 weeks, decision on 30 June, owners on both sides.”'], a: 3,
        why: 'A small, dated step with owners is easy to agree to and keeps momentum.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You will pitch a new booking system to a chain of 12 dental clinics. The owner cares about cost, the clinic managers about staff time, and the IT contractor about data security. Plan the pitch: opening, time plan for 40 minutes, value math (receptionists save 1 hour a day per clinic, 250 days, ¥1,800 an hour), options, how you answer each concern, a risk and the next step.',
      hint: 'Work out the value first: clinics × hours × days × rate. Leave about half the time for discussion.',
      solution: 'Opening: “Your receptionists spend about an hour a day on phone bookings” (from discovery), then check it.\nTime plan: 5 min their situation, 10 min approach and proof, 5 min options, 20 min discussion.\nValue: 12 × 1 × 250 = 3,000 hours × ¥1,800 = ¥5.4M a year.\nOptions: A online booking only; B booking plus reminders (recommended); C B plus patient app.\nConcerns: owner → payback; managers → a demo of the reception screen; IT → where data is stored and the security certificate, in the appendix.\nRisk: busy spring season → go live in June.\nNext step: 2-clinic pilot for 4 weeks, decision date and owners on both sides.',
      lang: 'notes'
    }
  },
  'japan-presenting': {
    quiz: [
      { q: 'What is <b>nemawashi</b>?', o: ['Talking to key people one to one before the formal meeting', 'The formal approval document', 'Exchanging business cards', 'A slide template'], a: 0,
        why: 'Nemawashi builds agreement in advance, so changes happen in private and the meeting has no surprises.' },
      { q: 'In many Japanese companies, what is a <b>ringi</b>?', o: ['An after-work dinner', 'A written proposal approved by managers up the chain', 'A type of handout', 'A business card holder'], a: 1,
        why: 'The ringi circulates a proposal for approval, each manager adding a stamp or e-approval. Plan time for it.' },
      { q: 'Nobody asks questions after your presentation to a Japanese client. What is the best reading?', o: ['They all agree', 'They have rejected the idea', 'Silence means nothing; move on', 'It is unclear: follow up one to one and offer written answers'], a: 3,
        why: 'Questions are often raised later, through your counterpart or by email. Check rather than assume.' },
      { q: 'A Japanese client’s finance team wants the cost split across two fiscal years. Their fiscal year starts in April. When does phase 2 start?', o: ['January', 'October', 'April', 'Right away'], a: 2,
        why: 'Moving phase 2 to April puts its cost in the next fiscal year, as many Japanese companies’ years run April to March.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You will propose a new analytics tool to a Japanese manufacturing client. Your counterpart is a section chief (課長); the decision needs the IT manager, the plant manager and a director. Write a 4-week plan: whom you meet and in what order, what materials you send and when, how you run the meeting, and how you handle the ringi.',
      hint: 'Ask your counterpart to map the decision chain first. What would each person want to hear before the meeting?',
      solution: 'Week 1: with the section chief, map the decision chain and concerns; nemawashi with the IT manager (security, integration).\nWeek 2: nemawashi with the plant manager (downtime, training), adjust the plan; the section chief briefs the director informally.\nWeek 3: send a detailed Japanese handout 3–5 days before the meeting; slides conclusion first (PREP).\nMeeting: card exchange with new attendees, no new surprises, invite questions, then follow up through the section chief and answer in writing.\nWeek 4 on: support the section chief in drafting the ringi; plan 2+ weeks for approvals before any start date.',
      lang: 'notes'
    }
  },
  'when-it-goes-wrong': {
    quiz: [
      { q: 'What is the best backup for a live demo?', o: ['A recorded video of the demo working', 'A longer slide deck', 'Asking the audience to imagine it', 'Rebooting until it works'], a: 0,
        why: 'A recording shows the product working even if the live system fails, and keeps the talk on time.' },
      { q: 'The projector fails. What do you say?', o: ['A long apology and the story of what went wrong', 'Nothing; fix it silently for five minutes', 'One calm line, then switch to your backup', 'Ask the audience to come back later'], a: 2,
        why: 'Naming it briefly and switching keeps the room with you. Long apologies make a small problem feel big.' },
      { q: 'Ken lost 40 s, 20 s and 0 s to three problems. How much in total?', o: ['40 s', '20 s', '2 minutes', '60 s'], a: 3,
        why: '40 + 20 + 0 = 60 s, because each failure had a prepared backup.' },
      { q: 'A client says in public: “Your last release broke our reports!” It is partly true. What do you do?', o: ['Agree with what is true, correct what is not, offer a follow-up', 'Deny it firmly', 'Ignore it and go on', 'Blame another team'], a: 0,
        why: 'Acknowledging the true part builds trust, facts correct the rest, and a follow-up moves the detail out of the session.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You present at a partner’s conference next week: 25 minutes with a live demo, on their equipment, with internet you cannot test. List the risks, the backup for each, the one-liner you would use for two of them, and your after-talk checklist.',
      hint: 'Think: equipment, network, demo, time, questions. What can you carry in your pocket?',
      solution: 'Risks and backups: their laptop or projector → PDF on USB and in the cloud, own adapter; no internet → offline copy of the deck, phone hotspot; demo fails → recorded video; slot cut → one-slide version; hostile question → agree/correct/follow-up.\nOne-liners: “Small hitch with the screen, let’s continue from the PDF.” “The live system is slow, so here is a recording of the same flow.”\nAfter: send promised follow-ups within a day, note what failed, update the checklist.',
      lang: 'notes'
    }
  }
});
