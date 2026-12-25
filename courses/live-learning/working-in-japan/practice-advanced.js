/* Working in Japan as an Engineer track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Numbers match the lesson data in advanced.js. People, companies and figures are fictional examples.
 * General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'wij-job-change': {
    quiz: [
      { q: 'Under the Civil Code, when can an open-ended employment contract end after the employee gives notice?', o: ['After 3 months', 'After 1 month', 'After 2 weeks', 'Only at the end of the fiscal year'], a: 2,
        why: 'Two weeks after notice. Company rules often ask for one month, and following them helps you leave on good terms.' },
      { q: 'Priya’s last day is day 30 and she starts the new job on day 41. By when must she tell Immigration the old contract ended?', o: ['Day 44', 'Day 55', 'Day 31', 'Day 90'], a: 0,
        why: 'Within 14 days of the contract ending: 30 + 14 = day 44. The report for the new contract is due by day 55.' },
      { q: 'What is the most important check before signing a new offer?', o: ['That the office is near a station', 'That the new duties fit her status of residence', 'That the team uses English', 'That the bonus is paid in June'], a: 1,
        why: 'If the duties do not fit the status, the job is a problem whatever the pay. A Certificate of Authorized Employment can confirm it.' },
      { q: 'During a gap between jobs, which is true?', o: ['Company health insurance continues automatically for a year', 'Resident tax stops until the next job', 'No action is needed for gaps under 3 months', 'She should join National Health Insurance and Pension at city hall'], a: 3,
        why: 'Without company insurance she joins National Health Insurance and the National Pension; resident tax may become a bill she pays herself.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You will give notice on 1 June, your company asks for one month, and the new job starts on 15 July. Write your checklist with dates.',
      hint: 'Four offices: old employer, city hall, Immigration, new employer. Two 14-day reports.',
      solution: '# Model answer\n- Before 1 June: confirm the new duties fit my status; get them in writing.\n- 1 June: written notice; plan handover and remaining leave.\n- 30 June: last day; return the health insurance card.\n- By 14 July: Immigration report, contract ended (online is fine).\n- 1–14 July: join National Health Insurance + Pension at city hall; resident tax bill if any.\n- 15 July: start; give the new employer my pension and My Number details.\n- By 29 July: Immigration report, new contract.',
      lang: 'notes'
    }
  },
  'wij-compare-offers': {
    quiz: [
      { q: 'Offer A: ¥7.65M total for 2,040 hours. What is the pay per hour?', o: ['¥3,500', '¥3,750', '¥3,850', '¥4,000'], a: 1,
        why: '7,650,000 ÷ 2,040 = 3,750.' },
      { q: 'Offer B: ¥8.4M including 45 hours of fixed overtime a month; the team works about 40 hours of overtime. Why does B pay less per hour than its headline suggests?', o: ['Tax is higher at foreign firms', 'Its bonus is guaranteed', 'The overtime is already inside the number, spread over 2,400 hours', 'Foreign firms pay in dollars'], a: 2,
        why: 'Fixed overtime is inside the ¥8.4M, and more hours (2,400) dilute it to ¥3,500 an hour without bonus.' },
      { q: 'B’s target bonus is 10% but not guaranteed. How should Lena treat it?', o: ['As a range: ¥3,500 to ¥3,850 an hour', 'As always paid in full', 'As worthless', 'As part of the base pay'], a: 0,
        why: 'A performance bonus is a risk: show it as a range, and compare that with A’s near-certain pay.' },
      { q: 'Which counter-offer is most likely to work in Japan?', o: ['A phone call saying the pay is too low', 'Asking for the highest possible number with no reason', 'Accepting, then asking again after joining', 'A polite email: thanks, one number, one reason'], a: 3,
        why: 'Written, polite and specific works best. Pay grade tables may still limit how far a Japanese company can move.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Offer C: 月給 ¥500,000 including 30 hours of fixed overtime, bonus 2 months (paid every year), and you expect 30 hours of overtime a month. Work out 年収 and pay per hour (1,920 scheduled hours a year).',
      hint: 'The overtime you expect is inside the fixed hours, so nothing extra is paid. Add the hours to 1,920.',
      solution: '# Model answer\n年収 = 500,000 × 12 + 500,000 × 2 = 7,000,000\nHours = 1,920 + 30 × 12 = 2,280\nPer hour = 7,000,000 ÷ 2,280 ≈ ¥3,070\n(Assumes the bonus is 2 months of the monthly pay; ask how it is calculated.)',
      lang: 'notes'
    }
  },
  'wij-business-japanese': {
    quiz: [
      { q: 'Which greeting fits an email to a client outside your company?', o: ['お疲れ様です', 'いつもお世話になっております', 'おはよう', 'ただいま'], a: 1,
        why: 'お世話になっております is the standard greeting to people outside. お疲れ様です is for colleagues.' },
      { q: 'Where should the request and deadline go in a work email body?', o: ['First, before the details', 'At the very end', 'Only in the subject line', 'In an attachment'], a: 0,
        why: 'Point first: what you ask and by when. Background comes after, if needed.' },
      { q: 'Which form is humble (謙譲語) for “to say”?', o: ['おっしゃる', '言います', '申す', '言う'], a: 2,
        why: '申す lowers yourself. おっしゃる raises the other person (尊敬語), and 言います is simply polite (丁寧語).' },
      { q: 'Which phrase closes almost every work email and chat message?', o: ['さようなら', 'お先に失礼します', 'ありがとうございました', 'よろしくお願いいたします'], a: 3,
        why: 'よろしくお願いいたします is the standard closing; 何卒 makes it more formal.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short email to your team leader, 佐藤さん, asking for a code review of the payment feature by Thursday. Use the five blocks.',
      hint: 'Name, greeting, who you are, the point first, closing.',
      solution: '# Model answer\n佐藤さん\nお疲れ様です。\n開発部のアルンです。\n決済機能のコードレビューをお願いできますか。木曜までだと助かります。\nよろしくお願いいたします。',
      lang: 'notes'
    }
  }
});
