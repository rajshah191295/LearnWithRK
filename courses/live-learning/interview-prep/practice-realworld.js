/* Interview Prep track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lesson data. People and companies are fictional; salaries are example figures. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'prep-plan': {
    quiz: [
      { q: 'Aya plans 10 hours a week for 4 weeks. How many hours go to coding in total (6 + 5 + 4 + 2)?',
        o: ['15', '17', '20', '40'], a: 1,
        why: '6 + 5 + 4 + 2 = 17 hours of the 40 in total.' },
      { q: 'Why does week 4 shift to mostly mock interviews?',
        o: ['Mocks are easier', 'To practise under real conditions and avoid cramming new topics', 'Coding no longer matters', 'Mocks count toward the score'], a: 1,
        why: 'The last week is for rehearsal and review, so you arrive rested and used to the format.' },
      { q: 'In the mistake log, when does a missed problem come back?',
        o: ['Only the next day', 'After 1, 3 and 7 days', 'Never: move on', 'Every day for two weeks'], a: 1,
        why: 'Growing gaps between retries help you remember the idea, not just the answer.' },
      { q: 'What is the best use of the evening before the interview?',
        o: ['Learn a brand-new topic', 'Solve problems until late', 'Check camera, microphone or route, then rest', 'Rewrite your CV'], a: 2,
        why: 'Logistics and sleep help more than one last problem.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have 3 weeks and 8 hours a week before a loop with two coding rounds, one system design and one behavioural round. Write a week-by-week plan with hours.',
      hint: 'Make each week add up to 8; move hours toward mocks at the end.',
      solution: 'Week 1: coding 5, behavioural 2 (story bank), system design 1 = 8\nWeek 2: coding 4, system design 3, mock 1 = 8\nWeek 3: coding 2, system design 2, behavioural 1, mocks 3 = 8\nTotal 24 h. Keep a mistake log and retry missed problems after 1, 3 and 7 days.',
      lang: 'notes',
      checks: [
        { has: /week\s*1|1 週目/i, msg: 'Plan week 1.' },
        { has: /week\s*3|3 週目/i, msg: 'Plan up to week 3.' },
        { has: /mock|模擬/i, msg: 'Include mock interviews.' },
        { has: /\b8\b|24/, msg: 'Check the hours add up (8 a week, 24 total).' }
      ]
    }
  },
  'japan-interviews': {
    quiz: [
      { q: 'What is a <b>内定 (naitei)</b>?',
        o: ['A rejection letter', 'An informal job offer', 'An aptitude test', 'A type of résumé'], a: 1,
        why: 'It is an informal offer, often given months before an April start for new graduates.' },
      { q: 'Which document is the main pitch for a <b>mid-career</b> applicant?',
        o: ['職務経歴書 (detailed work history)', 'エントリーシート', 'A university transcript only', 'A cover photo'], a: 0,
        why: 'The 履歴書 is a standard-format résumé; the 職務経歴書 shows your projects, roles and results.' },
      { q: 'Who usually pays a recruitment agent (転職エージェント) in Japan?',
        o: ['The job seeker', 'The hiring company', 'The government', 'Nobody'], a: 1,
        why: 'The employer pays the agent’s fee when a hire is made, so the service is free for the candidate.' },
      { q: 'What is <b>逆質問</b>?',
        o: ['A trick question', 'Your questions for the interviewer at the end', 'A group discussion', 'A written test'], a: 1,
        why: '“Do you have any questions?”: prepare real questions that show research and interest.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are applying mid-career to a fictional Japanese firm, Hikari Systems. Prepare a short 自己紹介 (in English or Japanese) and two 逆質問.',
      hint: 'Name, current role, one result with a number, why this company; then two questions about the team or the work.',
      solution: '自己紹介: “I am Alex Tan, a backend engineer with five years at a payments company. Last year I led a migration that cut API errors by 40%. I would like to bring that experience to Hikari Systems’ logistics platform.”\n逆質問 1: What does success look like in this role after six months?\n逆質問 2: How does the team review designs and share knowledge?',
      lang: 'notes',
      checks: [
        { has: /\d/, msg: 'Include one result with a number.' },
        { has: /Hikari/i, msg: 'Say why this company.' },
        { has: /\?[\s\S]*\?/, msg: 'Write two questions.' }
      ]
    }
  },
  'offers-negotiation': {
    quiz: [
      { q: 'Sora pays ¥450,000 a month plus a 4-month bonus. What is the yearly total?',
        o: ['¥5,400,000', '¥6,300,000', '¥7,200,000', '¥7,680,000'], a: 2,
        why: '450,000 × 12 = 5,400,000; bonus 450,000 × 4 = 1,800,000; total ¥7,200,000.' },
      { q: 'Kestrel shows ¥9.58M a year. Why is the fixed part also worth comparing?',
        o: ['Bonus targets and stock values are not guaranteed', 'Stock is always worth more later', 'Fixed pay is taxed less', 'It is not worth comparing'], a: 0,
        why: 'Base is ¥7.8M vs ¥5.4M; the bonus depends on results and stock moves with the share price.' },
      { q: 'Sora raises the monthly pay to ¥480,000. Why does the total rise to ¥7.68M?',
        o: ['A signing bonus was added', 'The bonus is counted in months, so it rises with monthly pay', 'Overtime was removed', 'Stock was added'], a: 1,
        why: '480,000 × 12 = 5,760,000 and 480,000 × 4 = 1,920,000; together ¥7,680,000.' },
      { q: 'What is a good negotiation approach?',
        o: ['Many small demands at once', 'Thank them, show interest, make one clear ask with data, then listen', 'Threaten to leave', 'Accept and ask later'], a: 1,
        why: 'One justified ask keeps the tone positive and makes it easy to say yes.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You prefer Sora but Kestrel pays more. Write the short message or script you would use to ask Sora for a higher offer.',
      hint: 'Thanks, enthusiasm, one specific ask, a reason (data or another offer), and a clear next step.',
      solution: '“Thank you for the offer; I am excited about the team and the logistics work. I have another offer with a higher base salary, and market data for this role is around ¥5.8M–6.0M base. Would you be able to raise the monthly salary to ¥480,000? If so, I am ready to accept this week.”',
      lang: 'notes',
      checks: [
        { has: /thank|ありがとう|感謝/i, msg: 'Start by thanking them.' },
        { has: /¥|yen|\d/i, msg: 'Make a specific ask with a number.' },
        { has: /offer|market|data|オファー|市場|データ/i, msg: 'Give a reason: market data or another offer.' }
      ]
    }
  }
});
