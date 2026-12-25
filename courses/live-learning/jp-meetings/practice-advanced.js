/* Meetings in Japanese track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * All sentences are original; names and companies are fictional. Numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'nemawashi': {
    quiz: [
      { q: 'Who do you usually talk to <b>first</b> during 根回し?',
        o: ['The decision maker', 'Your own boss', 'The person most likely to object', 'Everyone at once by email'], a: 1,
        why: 'Your boss first, in a 相談: they advise who to see and in what order, and they will not feel bypassed.' },
      { q: 'In the lesson, finance worried about 20 seats at ¥1,500. What did the monthly cost become with 15 seats?',
        o: ['¥30,000', '¥15,000', '¥22,500', '¥27,000'], a: 2,
        why: '15 × ¥1,500 = ¥22,500 a month, down from 20 × ¥1,500 = ¥30,000.' },
      { q: 'Which describes <b>good</b> 根回し?',
        o: ['Promising each person something different', 'Skipping the meeting once people agree', 'Only talking to people who already support you', 'Giving everyone the same facts and adjusting the plan to real concerns'], a: 3,
        why: 'Open groundwork: same facts, real listening, and the meeting still decides.' },
      { q: 'What is the most likely result of bringing a big proposal to a meeting with no 根回し?',
        o: ['Concerns raised for the first time, and the decision put on hold (保留)', 'A faster decision', 'Automatic approval by the chair', 'A vote by secret ballot'], a: 0,
        why: 'People hear it cold, raise concerns in public, and the safest choice is to wait.' }
    ],
    tryit: {
      task: '<b>Plan your 根回し.</b> You want your team to move from monthly to weekly releases. People involved: your boss (課長), the QA lead (worried about test load), the operations lead (worried about night work), and the director (部長, decides). Write the order you will visit them, one concern and one adjustment for each, and the Japanese line you use to ask the director for time.',
      hint: 'Boss first, people with concerns next, the decision maker last. Each concern should change the plan a little.',
      solution: [
        '# Model answer',
        '1. 課長: 相談. ご相談したいことがあるのですが… Advice on order.',
        '2. QA lead: test load → add automated tests first; start weekly after one month.',
        '3. Ops lead: night work → release in the daytime on Wednesdays.',
        '4. 部長 last: 来週の会議の前に、事前にご説明させていただけますか。',
        'Same facts to everyone; the meeting still decides.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'soft-disagreement': {
    quiz: [
      { q: 'What are the three parts of the soft-disagreement pattern?',
        o: ['Apologise, explain, repeat', 'Accept their view, a cushion word, an alternative', 'Agree, wait, email later', 'Question, answer, vote'], a: 1,
        why: '受け止める (accept), クッション (ただ / 一方で), 代案 (alternative).' },
      { q: 'A client replies 前向きに検討します. What does it <b>often</b> signal?',
        o: ['A firm no', 'They did not understand', 'They are leaning towards yes', 'They want a lower price'], a: 2,
        why: '前向きに (positively) usually signals interest. Still check with a follow-up, as it is not a promise.' },
      { q: 'Which line is level 4 on the dial (soft, with an alternative)?',
        o: ['来月のリリースは無理です。', '来月のリリースは難しいと思います。', 'わかりました。', '確かにそうですね。一方で、再来月という案もあるかと思います。'], a: 3,
        why: 'It accepts the view (確かにそうですね), cushions (一方で) and offers an alternative date.' },
      { q: 'A request would break a safety rule. How should you answer?',
        o: ['Clearly and politely: 申し訳ありませんが、それはできかねます。', '検討します, and hope they forget', 'Say nothing in the meeting', 'Agree, then do not do it'], a: 0,
        why: 'Be clear when it matters. できかねます is polite but leaves no doubt.' }
    ],
    tryit: {
      task: '<b>Push back softly.</b> In a meeting your manager suggests cutting the user testing from two weeks to three days to save time. You think one week is the minimum. Write what you say using the three-part pattern.',
      hint: 'Accept the goal (saving time), cushion with ただ or 一方で, give one reason, then offer one week as the alternative.',
      solution: [
        '# Model answer',
        '受け止める: 時間を短縮したいというのは、よく分かります。',
        'クッション: ただ、3日間ですと、主な不具合を見つけきれないかもしれません。',
        '代案: 一方で、1週間であれば、重要な画面は確認できるかと思います。1週間という案はいかがでしょうか。'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ringi': {
    quiz: [
      { q: 'What is a 稟議書?',
        o: ['The minutes of a meeting', 'An invoice from a vendor', 'A written approval request passed through managers', 'A meeting agenda'], a: 2,
        why: 'The 稟議書 carries subject, amount and purpose from desk to desk until it is approved.' },
      { q: 'In the lesson, how much did the chat tool cost per year?',
        o: ['¥270,000', '¥22,500', '¥180,000', '¥360,000'], a: 0,
        why: '15 seats × ¥1,500 × 12 months = ¥270,000.' },
      { q: 'What does 差し戻し mean?',
        o: ['Approved', 'Sent back to the drafter for changes', 'Rejected for good', 'Put on the agenda'], a: 1,
        why: 'It goes back to the drafter to fix and send again.' },
      { q: 'A client says 持ち帰って検討します. What is a good follow-up question?',
        o: ['今決めていただけませんか。', 'なぜですか。', 'いつ契約しますか。', '社内でのご決裁は、いつ頃になりそうでしょうか。'], a: 3,
        why: 'It respects their process and gives you a realistic timeline.' }
    ],
    tryit: {
      task: '<b>Draft a 稟議書.</b> Your team wants a design tool: 8 seats at ¥2,000 per month each, for one year. Write the four fields (件名, 金額 with the calculation, 目的, 効果) and the route it will take.',
      hint: 'Do the maths: seats × monthly price × 12. Keep each field to one line. The route goes up from you to the person who can approve that amount.',
      solution: [
        '# Model answer',
        '件名: デザインツールの導入',
        '金額: ¥192,000 / 年 (8 × ¥2,000 × 12)',
        '目的: デザインの作業と共有を一つのツールにまとめる',
        '効果: 資料作成の時間を短縮する',
        'Route: 起案 → 課長 → 部長 → 経理部長'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
