/* Keigo Deep Dive track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * All dialogues are original; names, companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'kdd-first-visit': {
    quiz: [
      { q: 'At reception, what should you say besides your company and name?',
        o: ['Your age', 'Your job history', 'The time and who you are meeting', 'Nothing else'], a: 2,
        why: '本日14時に佐伯様とお約束をいただいております: the time and the person.' },
      { q: 'What do you say when you receive a business card?',
        o: ['頂戴いたします。', 'どうも。', 'ありがとう。', '拝見しました。'], a: 0,
        why: '頂戴いたします is the humble “I gratefully accept”.' },
      { q: 'How do you introduce your department head to the client?',
        o: ['こちらは森部長でいらっしゃいます。', 'こちらは森さんです。', 'こちらは部長の森様です。', 'こちらは弊社部長の森でございます。'], a: 3,
        why: 'He is on your side: title first, bare name, でございます.' },
      { q: 'Where do guests usually sit in a Japanese meeting room?',
        o: ['Near the door (下座)', 'Far from the door (上座)', 'Anywhere', 'Next to the host'], a: 1,
        why: '上座, far from the door, is for guests. Wait for the host to show you.' }
    ],
    tryit: {
      task: '<b>Open the meeting.</b> You and your department head Mori have just exchanged cards with Ms Saeki. Write (1) your introduction of Mori and (2) a thank-you for her time.',
      hint: 'こちらは弊社部長の森でございます. 本日はお時間をいただき、ありがとうございます.',
      solution: [
        '# Model answer',
        '1. こちらは弊社部長の森でございます。',
        '2. 本日はお時間をいただき、ありがとうございます。'
      ].join('\n'),
      lang: 'notes',
      checks: [
        { has: /部長の森/, msg: 'Introduce him as 部長の森 (title first, bare name).' },
        { not: '森部長', msg: 'No title after his name in front of a client.' },
        { has: 'お時間', msg: 'Thank her for her time (お時間をいただき).' }
      ]
    }
  },
  'kdd-late-delivery': {
    quiz: [
      { q: '1,200 cases were ordered and 1,000 arrived. How many are late?',
        o: ['100', '1,000', '200', '2,200'], a: 2,
        why: '1,200 − 1,000 = 200 cases.' },
      { q: 'What is the first thing to do when you find the delay?',
        o: ['Phone the client', 'Wait for the client to notice', 'Send a short chat message', 'Ask the warehouse to write the email'], a: 0,
        why: 'Bad news goes by phone first, before the client finds out.' },
      { q: 'Which subject tag marks an apology email?',
        o: ['【ご確認】', '【ご案内】', '【ご相談】', '【お詫び】'], a: 3,
        why: '【お詫び】 means apology, so the client opens it first.' },
      { q: 'Which line accepts the client’s point before you explain?',
        o: ['でも、システムのせいです。', 'おっしゃるとおりです。', 'それは仕方ないです。', '知りませんでした。'], a: 1,
        why: 'おっしゃるとおりです = you are quite right. Agree first, then give the facts.' }
    ],
    tryit: {
      task: '<b>Write the apology email.</b> 50 of 300 boxes for Kawase Foods were late because of your warehouse error. They will arrive tomorrow morning. Write the subject and the body: apology, cause, fix, prevention, closing.',
      hint: '件名：【お詫び】… · ご迷惑をおかけし → 原因は弊社… → 残りの50箱は明日午前に… → 今後は… → 重ねてお詫び申し上げます.',
      solution: [
        '# Model answer',
        '件名：【お詫び】納品遅延について',
        'このたびは納品の遅延により、大変ご迷惑をおかけしております。',
        '原因は弊社倉庫の確認ミスです。',
        '残りの50箱は明日午前にお届けいたします。',
        '今後は出荷前の数量確認を二名体制にいたします。',
        '重ねて深くお詫び申し上げます。'
      ].join('\n'),
      lang: 'notes',
      checks: [
        { has: '【お詫び】', msg: 'Start the subject with 【お詫び】.' },
        { has: '迷惑', msg: 'Name the trouble: ご迷惑をおかけし….' },
        { has: '50', msg: 'Say how many boxes (50) are coming.' },
        { has: '今後', msg: 'Add a prevention step (今後は…).' }
      ]
    }
  },
  'kdd-angry-customer': {
    quiz: [
      { q: 'An angry customer starts talking. What do you do first?',
        o: ['Explain the shop’s rules', 'Ask for the order number at once', 'Acknowledge and apologise for the trouble', 'Transfer the call'], a: 2,
        why: 'Listen and acknowledge first (さようでございますか), and apologise for the trouble.' },
      { q: 'What does 着払い mean in a return?',
        o: ['The receiver pays shipping', 'The sender pays shipping', 'Free shipping for everyone', 'Cash on delivery for the product'], a: 0,
        why: '着払い: the receiver (here the shop) pays, so the customer returns it at no cost.' },
      { q: 'You cannot approve compensation. What is the best reply?',
        o: ['できません。', 'わかりません。', '上司の森さんに聞いてください。', '私の一存では決めかねますので、上の者に確認し、本日中にご連絡いたします。'], a: 3,
        why: 'Be honest, say who decides (上の者), and give a time.' },
      { q: 'How do you refer to your manager to a customer?',
        o: ['森部長様', '上の者', '森さん', 'うちのボス'], a: 1,
        why: '上の者 is the humble way to refer to your superior.' }
    ],
    tryit: {
      task: '<b>Handle the call.</b> A customer received a blue bag but ordered black (order B-1180). Write four lines: acknowledge and apologise, confirm the order number, offer the fix (send black today, return blue at your cost), and close with thanks.',
      hint: 'さようでございますか → ご注文番号をお伺いしても… → 本日発送 / 着払いでご返送… → 貴重なご意見をありがとうございます.',
      solution: [
        '# Model answer',
        '1. さようでございますか。ご不便をおかけし、大変申し訳ございません。',
        '2. 恐れ入りますが、ご注文番号をお伺いしてもよろしいでしょうか。',
        '3. 黒を本日発送いたします。お手元の青は着払いでご返送いただけますでしょうか。',
        '4. 貴重なご意見をありがとうございます。'
      ].join('\n'),
      lang: 'notes',
      checks: [
        { has: '申し訳', msg: 'Apologise for the trouble.' },
        { has: '注文番号', msg: 'Confirm the order number.' },
        { has: '着払い', msg: 'Offer the return at your cost (着払い).' },
        { has: /ありがとうございます/, msg: 'Close with thanks.' }
      ]
    }
  }
});
