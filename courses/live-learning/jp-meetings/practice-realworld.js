/* Meetings in Japanese track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * All sentences are original; names, companies and prices are fictional. Numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'client-meeting': {
    quiz: [
      { q: 'Which greeting opens a meeting with a client?',
        o: ['お疲れさまです。', 'いつもお世話になっております。', 'お先に失礼します。', 'ただいま戻りました。'], a: 1,
        why: 'いつもお世話になっております is the standard greeting to clients and partners. お疲れさまです is for colleagues.' },
      { q: 'Setup ¥1,200,000 plus ¥80,000 a month. What first-year total do you say?',
        o: ['¥1,280,000', '¥960,000', '¥2,160,000', '¥2,080,000'], a: 2,
        why: '¥1,200,000 + ¥80,000 × 12 = ¥1,200,000 + ¥960,000 = ¥2,160,000.' },
      { q: 'The client’s IT lead asks a question you cannot answer for sure. What do you say?',
        o: ['確認のうえ、改めてご連絡いたします。', 'たぶん大丈夫だと思います。', 'それは分かりません。', 'あとで調べてください。'], a: 0,
        why: 'Do not guess. Promise to check and reply, then do it quickly.' },
      { q: 'The client says 社内で検討させていただきます. What should you do before leaving?',
        o: ['Ask for a decision today', 'Lower the price at once', 'Say nothing and wait for a call', 'Agree on the next step and a date'], a: 3,
        why: 'Internal review is normal. Never leave without a next step and a date.' }
    ],
    tryit: {
      task: '<b>Script the key lines.</b> You visit Mr Hirano at Minato Logistics to propose a new booking system. Write the Japanese lines for: reception, the opening greeting, starting the proposal, answering a question you need to check, and setting the next step.',
      hint: 'Use humble forms for your own actions (申します, いたします) and the client greeting. End by asking to set the next date.',
      solution: [
        '# Model answer',
        '受付: 星空システムズのアレックスと申します。平野様と14時にお約束をいただいております。',
        '挨拶: いつもお世話になっております。本日はお時間をいただき、ありがとうございます。',
        '提案: それでは、弊社のご提案をご説明いたします。',
        '質疑: ご質問ありがとうございます。確認のうえ、改めてご連絡いたします。',
        '次の一歩: よろしければ、次回の日程を決めさせていただけますか。'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'delay-report': {
    quiz: [
      { q: 'What is the order of the five blocks?',
        o: ['Facts, cause, apology, fix, from now', 'Cause, fix, apology, facts, from now', 'Apology, facts, cause, fix, from now', 'Fix, apology, from now, facts, cause'], a: 2,
        why: 'お詫び → 事実 → 原因 → 対策 → 今後. Apology first keeps the meeting calm; the plan comes after the facts.' },
      { q: '6 of 120 tests failed. What pass rate do you report?',
        o: ['94%', '95%', '96%', '6%'], a: 1,
        why: '(120 − 6) / 120 = 114 / 120 = 95%.' },
      { q: 'What does 再発防止策 mean?',
        o: ['Measures to stop it happening again', 'The new release date', 'A discount for the client', 'An apology letter'], a: 0,
        why: '再発 = happening again, 防止 = prevention, 策 = measures.' },
      { q: 'Which line should you avoid in the meeting?',
        o: ['原因は、データ移行の確認が不十分だったことです。', '進捗は毎日、夕方にご報告いたします。', '修正に3営業日いただきます。', '担当者のミスです。'], a: 3,
        why: 'Never blame a person in front of the client. The team owns the cause.' }
    ],
    tryit: {
      task: '<b>Report an outage.</b> Your company’s booking site for a client was down for 40 minutes this morning. Cause: a certificate expired. Fix: renewed within the hour; from now on, renewal reminders 30 days ahead. Write the five blocks in Japanese.',
      hint: 'Apology once, facts with the number (40 minutes), one cause, the fix plus prevention, and how you will report from now.',
      solution: [
        '# Model answer',
        'お詫び: このたびはご迷惑をおかけし、誠に申し訳ございません。',
        '事実: 本日午前、予約サイトが40分間ご利用いただけない状態でした。',
        '原因: 原因は、証明書の有効期限切れです。',
        '対策: 1時間以内に更新し、今後は30日前に通知が届くようにいたします。',
        '今後: 詳しい報告書を明日までにお送りいたします。'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'minutes-followup': {
    quiz: [
      { q: 'When are the minutes (議事録) of a client meeting usually sent?',
        o: ['The same day', 'At the next meeting', 'Only if the client asks', 'At the end of the month'], a: 0,
        why: 'Same day, while memories match. Late minutes cause disagreements.' },
      { q: 'How do you list attendees?',
        o: ['Your side first, with 様', 'Client side first, with 様; your side without', 'Alphabetical order', 'Only the most senior person on each side'], a: 1,
        why: 'Client first with 様 (sama); your own colleagues with no honorific.' },
      { q: 'Which field do people read most closely?',
        o: ['日時 (date)', '議題 (agenda)', '宿題 (actions with owner and date)', '出席者 (attendees)'], a: 2,
        why: 'Actions tell everyone what happens next, who does it and by when.' },
      { q: 'Which line invites corrections politely?',
        o: ['間違いはないと思います。', 'ご確認ください。', '以上です。', '相違がございましたら、ご指摘いただけますと幸いです。'], a: 3,
        why: 'It asks the client to point out differences, so the minutes become a shared record.' }
    ],
    tryit: {
      task: '<b>Write the minutes email.</b> Today you met Ms Ueda of Minato Logistics about training. Decided: two online sessions in March. Action: you send the training plan by 2/20. Write the subject line, the opening, the five minutes fields and the closing line.',
      hint: 'Subject with 【議事録】, the date and the meeting name. Thank them, one line saying you are sending the minutes, the fields, then invite corrections.',
      solution: [
        '# Model answer',
        '件名: 【議事録】2/13 研修のお打ち合わせ',
        'ミナト物流株式会社　上田様',
        '本日はお忙しいところ、お時間をいただきありがとうございました。本日の議事録をお送りいたします。',
        '日時: 2/13 10:00〜11:00 / 出席者: 上田様 / アレックス',
        '議題: 研修の進め方 / 決定事項: 3月にオンライン研修を2回 / 宿題: アレックス 研修計画 (2/20まで)',
        '内容に相違がございましたら、ご指摘いただけますと幸いです。'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
