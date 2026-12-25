/* Kanji Builder track: "Check yourself" quizzes and Try-it tasks for the Real-world lessons.
 * Every question, email and situation is original, written for this track. Companies and people are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'kb-signs': {
    quiz: [
      { q: 'A café door shows 準備中. What does it mean?', o: ['Open now', 'Getting ready, not open yet', 'Closed for good', 'Push the door'], a: 1,
        why: '準備中 (じゅんびちゅう) means preparing: not open yet. 営業中 means open.' },
      { q: 'Your colleague writes 「南口の改札で」. Where do you meet?', o: ['At the ticket gate of the south exit', 'At the north exit', 'On the platform', 'At the transfer gate'], a: 0,
        why: '南口 = south exit, 改札 = ticket gate.' },
      { q: 'Which sign marks the emergency exit?', o: ['入口', '乗り換え', '禁煙', '非常口'], a: 3,
        why: '非常口 (ひじょうぐち): 非常 (emergency) + 口 (opening). It is shown on green signs.' },
      { q: 'A door says 引. What do you do?', o: ['Push it', 'Slide it left', 'Pull it', 'Wait for staff'], a: 2,
        why: '引 (ひく) means pull. 押 (おす), with the hand part 扌, means push.' }
    ],
    tryit: {
      task: '<b>Find your way.</b> Kenta messages Priya: 「東口の改札を出て、右に行ってください。」 What should she look for, and what does she do after that?',
      hint: 'Two sign words: a direction + exit, and the ticket gate. 出て = go out; 右 = right.',
      solution: 'Find the signs for 東口 (east exit), go out through that 改札 (ticket gate), then turn right (右).',
      lang: 'notes'
    }
  },
  'kb-work-email': {
    quiz: [
      { q: 'What does 件名 mean in an email?', o: ['Sender', 'Attachment', 'Subject line', 'Signature'], a: 2,
        why: '件名 (けんめい) is the subject line.' },
      { q: 'Which address line is correct when writing to Ms Yamakawa at Soranowa?', o: ['株式会社ソラノワ 営業部 山川様', '株式会社ソラノワ 御中 山川様', '株式会社ソラノワ様 山川御中', '山川御中'], a: 0,
        why: 'To a person, use 様 after the name. 御中 is for a company or department, never together with 様.' },
      { q: 'The email says 納期は3月14日です. What is March 14?', o: ['The meeting date', 'The invoice date', 'The delivery date', 'The day the email was sent'], a: 2,
        why: '納期 (のうき) is the delivery date.' },
      { q: 'Which word means “invoice”?', o: ['見積書', '資料', '担当', '請求書'], a: 3,
        why: '請求書 (せいきゅうしょ) is an invoice. 見積書 (みつもりしょ) is a quotation.' }
    ],
    tryit: {
      task: '<b>Pull out the action.</b> Read: 「件名：会議資料の送付。山川様、明日の会議の資料を添付いたします。締切は金曜日です。ご確認のほど、よろしくお願いいたします。」 Write who it is for, what to do and by when.',
      hint: 'Look for 様 (who), 資料 and 添付 (what), and 締切 (by when).',
      solution: 'Who: Ms or Mr Yamakawa. What: open and check the attached documents for tomorrow’s meeting. By when: the deadline (締切) is Friday.',
      lang: 'notes'
    }
  },
  'kb-plan': {
    quiz: [
      { q: 'How many kanji are on the 常用漢字 list (2010 revision)?', o: ['1,006', '2,136', '3,000', '50,000'], a: 1,
        why: 'The everyday-use list has 2,136 kanji since the 2010 revision.' },
      { q: 'At 15 new kanji a day, 5 days a week, about how long to cover 2,136?', o: ['About 10 weeks', 'About 1 year', 'About 29 weeks', 'About 43 weeks'], a: 2,
        why: '15 × 5 = 75 a week; 2,136 ÷ 75 = 28.5, so about 29 weeks.' },
      { q: 'Which order did Leo choose?', o: ['Daily life first, then work, then the rest', 'Stroke count order', 'Rarest first', 'Alphabetical by romaji'], a: 0,
        why: 'Kanji he sees this week come first: signs and daily life, then his job, then the rest.' },
      { q: 'What does the JLPT publish about kanji?', o: ['An official list for each level', 'A list of 2,136 kanji', 'Only the N1 list', 'No official kanji list: check the official site'], a: 3,
        why: 'The JLPT has no official kanji list. Check the official JLPT website for what it tests.' }
    ],
    tryit: {
      task: '<b>Your own plan.</b> You can study 20 minutes on weekdays only. Choose a pace for new kanji, work out the weeks to reach 2,136, and name 4 kanji words from <b>your</b> job to move to the front.',
      hint: 'weeks = 2,136 ÷ (new a day × 5). Remember the settled review load ≈ new a day × 5.',
      solution: 'Example: 10 new a day × 5 days = 50 a week; 2,136 ÷ 50 = 42.7, so about 43 weeks, with about 50 reviews a day. Job words for a tester: 不具合 (defect), 仕様 (specification), 対応 (handling), 修正 (fix).',
      lang: 'notes'
    }
  }
});
