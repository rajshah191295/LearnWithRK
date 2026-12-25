/* CRM & Customer Service track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lesson data in advanced.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'single-customer-view': {
    quiz: [
      { q: 'Why standardise data before matching?', o: ['To make the database smaller', 'So that “Yuki.Mori@Hoshi.example” and “yuki.mori@hoshi.example” compare as equal', 'Because the law requires lower case', 'To hide personal data'], a: 1,
        why: 'Exact matching fails on small differences in case, spacing, phone format or company suffixes. Standardising first lets simple rules find real duplicates.' },
      { q: 'Ken Sato and Kenji Sato at Kumo Tools score 0.78. Auto-merge is ≥ 0.90, review is 0.70–0.90. What happens?', o: ['They are merged automatically', 'They are ignored', 'A data steward reviews the pair', 'Both records are deleted'], a: 2,
        why: '0.78 falls in the review band. A person checked and found two different people, which shows why uncertain pairs should not merge automatically.' },
      { q: 'What does a survivorship rule decide?', o: ['Which source wins for each field in the golden record', 'Which customers survive a churn review', 'How long data is kept', 'Who may log in to the CRM'], a: 0,
        why: 'Survivorship picks the best value per field, for example the legal name from billing and the newest email.' },
      { q: 'Why keep the source IDs (CRM-17, WEB-902 …) on the golden record?', o: ['They are needed for the NPS survey', 'They make the record look complete', 'Japanese law requires four IDs', 'So each system can still find and update its own record'], a: 3,
        why: 'The cross-reference links every system to the golden record, so updates flow both ways and merges can be traced or undone.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You merge two customer lists: an event list (name, company, email) and an online-shop list (name in kanji, kana reading, email, phone). Propose standardisation steps, two match rules with how sure each is, and one survivorship rule.',
      hint: 'Which field is shared by both lists and reliable? What is only in one list? What can differ in how Japanese company names are written?',
      solution: 'Standardise: lower-case and trim emails; phone to digits only; remove company suffixes (株式会社, K.K., Co., Ltd.); convert full-width letters and digits to half-width; keep the kana reading.<br>Rules: (1) exact email match → auto-merge; (2) same company + similar name reading (score ≥ 0.70) but different email → review by a person.<br>Survivorship: phone and kana from the shop list (customers typed them themselves), the newest email from whichever list was updated last.',
      lang: 'notes'
    }
  },
  'marketing-automation': {
    quiz: [
      { q: '1,200 contacts, 900 opted in. Who may receive the nurture emails?', o: ['All 1,200', 'Only the 900 who opted in (and fit the segment)', 'Only the 300 who did not opt in', 'Anyone with a company email'], a: 1,
        why: 'Marketing email goes only to people who agreed. Japan’s rules on marketing email require prior opt-in in most cases, and every email needs an easy unsubscribe.' },
      { q: 'Ken scores 15 + 6 + 10 + 20. The MQL threshold is 50. What is he after the webinar?', o: ['51 points, an MQL', '41 points, not yet an MQL', '50 points, a deal', '20 points, an SQL'], a: 0,
        why: '15 + 6 + 10 + 20 = 51, which crosses the threshold of 50, so he becomes a marketing-qualified lead and sales gets a task.' },
      { q: 'What turns an MQL into an SQL?', o: ['A higher score', 'Opening one more email', 'Sales confirming a real need and project', 'Unsubscribing'], a: 2,
        why: 'MQL means marketing thinks he is ready; SQL means sales talked to him and confirmed a real opportunity.' },
      { q: 'Which measure best shows whether the program works?', o: ['Email open rate', 'Number of emails sent', 'Number of segments', 'Meetings and deals from the segment'], a: 3,
        why: 'Opens are easy to count but weakly linked to revenue and less reliable now that mail apps hide them. Meetings and deals show business value.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Design a simple 3-step journey for people who start a free trial of a project-management app, and a lead score that tells sales when to call.',
      hint: 'Pick a trigger, two or three timed messages with one branch, and points for both fit (company size, role) and behaviour (actions in the trial).',
      solution: 'Trigger: trial started (and opted in).<br>Day 0: welcome with “create your first project”. Day 3: if a project exists, invite teammates tips; if not, a 2-minute setup video. Day 7: offer a 20-minute call.<br>Score: +10 company 50+ staff, +10 manager role, +15 invited 3+ teammates, +20 used it on 5 days, +25 visited pricing, −30 personal email domain. Threshold 50 → task for sales to call within 1 business day; review monthly how many become deals.',
      lang: 'notes'
    }
  },
  'csat-nps-churn': {
    quiz: [
      { q: '164 of 200 answers are 4 or 5. What is CSAT?', o: ['64%', '82%', '100%', '18%'], a: 1,
        why: 'CSAT = 4s and 5s ÷ all answers = 164 ÷ 200 = 82%.' },
      { q: '45 promoters, 35 passives, 20 detractors out of 100. What is NPS?', o: ['+25', '+45', '+80', '−25'], a: 0,
        why: 'NPS = % promoters − % detractors = 45 − 20 = +25. Passives count in the total but not in the formula.' },
      { q: '400 customers at the start of the year, 48 left. What is churn?', o: ['48%', '88%', '8%', '12%'], a: 3,
        why: 'Churn = lost ÷ at start = 48 ÷ 400 = 12%, so retention is 88%.' },
      { q: '30% of detractors left but only 2% of promoters. What should the team do first?', o: ['Stop the NPS survey', 'Send all promoters a discount', 'Call detractors back soon and fix their issues', 'Lower the CSAT target'], a: 2,
        why: 'Detractors are much more likely to leave, so closing the loop with them quickly is the biggest lever.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A SaaS company has 250 customers at the start of the quarter and loses 10. Its NPS survey got 80 answers: 32 promoters, 28 passives, 20 detractors. Compute churn and NPS, and propose a simple health score with three signals.',
      hint: 'Churn = lost ÷ at start. NPS uses percentages of all answers. For the health score, choose signals you can see before a customer leaves.',
      solution: 'Churn = 10 ÷ 250 = 4% for the quarter (retention 96%).<br>NPS = 32/80 − 20/80 = 40% − 25% = +15.<br>Health score (0–100): usage trend (logins or key actions vs last month, 40 points), support load (open or repeat tickets, 30 points), latest survey answer (NPS or CSAT, 30 points). Accounts under 50 get a call from customer success within a week.',
      lang: 'notes'
    }
  },
  'ai-in-service': {
    quiz: [
      { q: 'The bot closes 400 of 1,000 chats, but 40 of those customers come back within 7 days. What is real containment?', o: ['40%', '44%', '36%', '4%'], a: 2,
        why: '400 − 40 = 360 really solved, and 360 ÷ 1,000 = 36%. Counting every closed chat overstates what the bot does.' },
      { q: 'The router’s confidence for a message is 0.55; the threshold is 0.7. What should happen?', o: ['A person sorts the message', 'The bot answers anyway', 'The message is deleted', 'It goes to the most junior agent'], a: 0,
        why: 'Below the threshold the model is unsure, so a person classifies it. That avoids confident wrong routing.' },
      { q: 'AI call summaries cut after-call work from 60 s to 20 s. AHT was 390 s. What is it now?', o: ['370 s', '330 s', '310 s', '350 s'], a: 3,
        why: 'AHT = talk + hold + after-call work, so it falls by 40 s: 390 − 40 = 350 s.' },
      { q: 'Which control best reduces made-up answers from a chatbot?', o: ['A friendlier tone', 'Answer only from approved articles, cite them, and hand off when no source is found', 'Longer answers', 'Turning off the hand-off button'], a: 1,
        why: 'Grounding in approved sources with an “I don’t know” path cuts hallucinations; weekly human review catches what slips through.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your manager wants a chatbot on the website next month “to cut contact volume by half”. Write a short plan: which questions to start with, how it hands off, what you measure, and two risks with controls.',
      hint: 'Look at the top reasons customers contact you today. Which are simple and have a clear, approved answer?',
      solution: 'Start: the top 3 simple intents with clear answers (order status, password reset, opening hours), answered from approved knowledge articles with links.<br>Hand-off: a visible “talk to a person” option at any time; automatic hand-off when no source is found or the customer is unhappy, passing the transcript and an AI summary.<br>Measure: true containment (no repeat contact within 7 days), bot CSAT, hand-off rate, time to reach a person.<br>Risks: wrong answers → grounded answers only, weekly review of a sample; personal data → mask card numbers and phones, use an approved vendor under a data-processing contract. Set a realistic target, e.g. 20–30% of those intents first, not half of all contacts.',
      lang: 'notes'
    }
  }
});
