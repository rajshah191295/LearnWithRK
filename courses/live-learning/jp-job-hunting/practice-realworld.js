/* Japanese Job Hunting track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Numbers match the lesson data. Law and visa points are general education: check the official source.
 * All sentences are original; people and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'jjh-channels': {
    quiz: [
      { q: 'Who usually pays a 転職エージェント in Japan?',
        o: ['The job seeker, a monthly fee', 'The job seeker, a share of the first salary', 'The hiring company, a success fee', 'The government'], a: 2,
        why: 'The hiring company pays the agent when a candidate it introduced is hired. The service is free for you.' },
      { q: 'Anna sent 20 applications on job sites and got 3 interviews. What is the interview rate?',
        o: ['15%', '20%', '3%', '30%'], a: 0,
        why: '3 ÷ 20 = 0.15, so 15%. Agents gave her 4 of 8 (50%).' },
      { q: 'What is スカウト on a job platform?',
        o: ['A test before the interview', 'Companies or agents message you first, based on your profile', 'A friend referral', 'An online interview tool'], a: 1,
        why: 'With スカウト (scouting) you post a profile and companies or agents contact you. A clear profile works like a 職務要約.' },
      { q: 'Why compare channels by interviews instead of applications?',
        o: ['Applications are secret', 'Interviews are cheaper', 'Companies ask for it', 'Many applications with no interviews means the channel or documents are not working'], a: 3,
        why: 'Interviews show which channel (and which documents) actually move you forward. Sending more is not progress by itself.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Build a five-column tracker for your own search (company, channel, stage, date, next action) and fill three fictional rows that use three different channels.',
      hint: 'Stages follow the map: 応募 → 書類選考 → 一次 → 最終 → 内定. The next action always has a date.',
      solution: 'Example: 株式会社ミドリ工房 | エージェント | 一次面接 | 2/10 | 2/12 までに逆質問を3つ準備 · 株式会社ソラ製作所 | 求人サイト | 書類選考 | 2/3 | 2/17 に結果を確認 · 株式会社ツバメ技研 | リファラル | 最終面接 | 2/20 | 2/18 に志望動機を見直す.',
      lang: 'notes'
    }
  },
  'jjh-offer': {
    quiz: [
      { q: '月給35万円（固定残業代5万円・20時間分を含む）. What is the base pay?',
        o: ['350,000 yen', '400,000 yen', '300,000 yen', '330,000 yen'], a: 2,
        why: '350,000 − 50,000 = 300,000 yen. The fixed overtime pay is inside the 月給, not on top.' },
      { q: 'You worked 28 hours of overtime under that contract. What about the hours above 20?',
        o: ['They must be paid on top', 'They are covered by the fixed overtime pay', 'They become paid leave', 'They are unpaid during probation'], a: 0,
        why: 'Fixed overtime pay covers the hours it names. The extra 8 hours must be paid on top (education only: check the official source).' },
      { q: 'The bonus is 4 months of 基本給 (300,000 yen). How much is it?',
        o: ['1,400,000 yen', '1,200,000 yen', '300,000 yen', '1,000,000 yen'], a: 1,
        why: '4 × 300,000 = 1,200,000 yen. 1,400,000 would use the 月給 including fixed overtime pay.' },
      { q: 'What is the best way to ask about unclear terms?',
        o: ['Do not ask: it looks rude', 'Ask a friend at another company', 'Ask by phone only', 'Ask politely by email, so the answer is in writing'], a: 3,
        why: 'Polite written questions are normal before you accept. A written answer avoids misunderstandings later.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An offer says 月給32万円（固定残業代4万円・25時間分を含む）, 賞与 年2回 基本給の計3か月分. Work out the base pay, the bonus and the 年収, and write one polite question in Japanese.',
      hint: 'Base pay = 月給 − 固定残業代. Bonus uses the base pay. 年収 = 月給 × 12 + 賞与.',
      solution: 'Base 320,000 − 40,000 = 280,000 yen. Bonus 3 × 280,000 = 840,000 yen. 年収 = 320,000 × 12 + 840,000 = 4,680,000 yen. Question: 「固定残業時間の25時間を超えた分は、別途お支払いいただけるという理解でよろしいでしょうか。」',
      lang: 'notes'
    }
  },
  'jjh-resign': {
    quiz: [
      { q: 'Who should hear about your resignation first?',
        o: ['Your closest colleague', 'Your direct boss, in person', 'HR by email', 'Your clients'], a: 1,
        why: 'Tell your direct boss first, face to face. Colleagues and clients hear later, in the order your boss agrees.' },
      { q: 'What is the difference between 退職願 and 退職届?',
        o: ['退職願 is a request that can be discussed; 退職届 is a final notice', 'They are the same', '退職願 is for part-timers only', '退職届 is sent by the company'], a: 0,
        why: '願 = request, 届 = notification. Ask HR which one (or which form) your company uses.' },
      { q: 'For a job with no fixed term, how much notice does the Civil Code require at minimum?',
        o: ['3 months', '1 month', '1 week', '2 weeks'], a: 3,
        why: 'Two weeks under the Civil Code; company rules often ask for one month, and following them keeps good relations (education only: check the official source).' },
      { q: 'Anna’s handover takes 3 weeks and she has 2 weeks of paid leave. Her notice starts in W1. When is her last day of employment?',
        o: ['End of W4', 'End of W3', 'End of W6', 'End of W8'], a: 2,
        why: 'Handover W2–W4, paid leave W5–W6, so employment ends at the end of W6: 6 weeks after her notice.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your new job starts on 1 June. Your company rules ask for one month’s notice, the handover needs 3 weeks, and you have 5 days of paid leave. Plan the dates, and write what you say to your boss to start the talk.',
      hint: 'Work backwards from 1 June: last day of employment, paid leave, handover, notice date.',
      solution: 'Last day of employment 31 May. Paid leave 25–31 May (5 working days). Handover about 4–24 May. Notice on or before 30 April (one month before 31 May), better about 20 April. Opening line: 「お忙しいところ恐れ入ります。ご相談したいことがあるのですが、少しお時間をいただけますでしょうか。」',
      lang: 'notes'
    }
  },
  'jjh-visa': {
    quiz: [
      { q: 'Ravi changes from one backend engineer job to another. What must he do within 14 days?',
        o: ['Apply for a new status', 'Report the change of employer to the Immigration Services Agency', 'Leave Japan and re-enter', 'Nothing'], a: 1,
        why: 'A report of the change of employer (所属機関に関する届出) is due within 14 days. Same kind of work usually keeps the same status.' },
      { q: 'What is a 就労資格証明書?',
        o: ['A required work permit for every job change', 'A tax certificate', 'An optional certificate that the new job fits your status', 'A university diploma'], a: 2,
        why: 'It is optional. It confirms the new job fits your status, which can make the next renewal smoother.' },
      { q: 'Ravi joins on 1 April. By when must he report?',
        o: ['15 April', '30 April', '1 May', '31 March'], a: 0,
        why: '1 April + 14 days = 15 April.' },
      { q: 'Why keep the gap between jobs short?',
        o: ['Long gaps lower your pay forever', 'The new company forbids gaps', 'Gaps cancel your residence card at once', '3 months or more without the work of your status, with no good reason, can put the status at risk'], a: 3,
        why: 'A long period without the activity of your status can be a reason to cancel it. Plan to leave and join with little or no gap (check the official source).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You hold 技術・人文知識・国際業務 and get an offer for a similar job. Your status expires in 8 months. Write a five-item checklist with dates for the change.',
      hint: 'Think: fit of the new job, last day and first day, the 14-day report, the optional certificate, and the renewal.',
      solution: '1 Confirm with the new company that the job is the same kind of work. 2 Set last day 30 Sep and first day 1 Oct (no gap). 3 Report the change by 15 Oct. 4 Consider a 就労資格証明書 after joining. 5 Ask the new HR which documents they will give for the renewal, and apply before the expiry date. Check the Immigration Services Agency site for current rules.',
      lang: 'notes'
    }
  }
});
