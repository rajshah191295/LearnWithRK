/* Meetings in Japanese track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * All sentences are original; names and companies are fictional. Numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'presenting-update': {
    quiz: [
      { q: 'What does PREP stand for?',
        o: ['Plan, Report, Explain, Propose', 'Point, Reason, Example, Point', 'Problem, Reason, Effect, Plan', 'Point, Result, Estimate, Proposal'], a: 1,
        why: 'Point (結論), Reason (理由), Example (具体例), then the Point again.' },
      { q: 'In the lesson, 30 of 40 screens are done and the plan was 32. What should the first sentence say?',
        o: ['The team worked hard this week', 'There were two spec changes', 'We are at 75%, a little behind plan', 'The release date will not change'], a: 2,
        why: 'Conclusion first: the number and whether you are on track. The spec changes are the reason; the release date is the closing point.' },
      { q: 'Which phrase moves the listeners to the next part of your update?',
        o: ['次に、対策についてです。', '結論から申し上げますと', 'ご質問はありますか。', 'お疲れさまです。'], a: 0,
        why: '次に、〜についてです is a signpost: “next, about ~”.' },
      { q: 'You are 2 screens behind. Why add a countermeasure (対策) to the update?',
        o: ['It is required in every Japanese meeting', 'To make the update longer', 'To avoid giving the number', 'So the listeners hear a plan, not only a problem'], a: 3,
        why: 'A problem with a plan builds trust. A problem alone leaves your manager to find the plan.' }
    ],
    tryit: {
      task: '<b>Give a PREP update.</b> Your translation task: 120 pages, 84 done, the plan was 90 by today. One translator was sick for two days. You will ask a colleague to help with 20 pages, and the deadline stays the same. Write the update in Japanese in PREP order.',
      hint: 'Work out the percentage first (84 / 120). Point: the number and “a little behind”. Reason: one line. Example: done vs plan. Point again: the deadline.',
      solution: [
        '# Model answer (84 / 120 = 70%)',
        'P 結論から申し上げますと、進捗は70%で、予定より少し遅れています。',
        'R 理由は、担当者が2日間休んだためです。',
        'E 具体的には、120ページのうち84ページが完了しました。予定では90ページでした。',
        '  対策として、20ページを同僚に手伝ってもらいます。',
        'P ですので、締め切りに変更はありません。以上です。'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'asking-questions': {
    quiz: [
      { q: 'Your manager says 来週までに. You think it means Friday. What is the best question?',
        o: ['来週ですか。', '「来週まで」というのは、金曜日まででしょうか。', 'いつですか。', 'わかりました。'], a: 1,
        why: 'Quote the word and offer your guess, so they can answer yes or no.' },
      { q: 'What does 〜という理解でよろしいでしょうか do?',
        o: ['Checks your understanding by saying it back', 'Asks them to repeat', 'Disagrees politely', 'Asks for an example'], a: 0,
        why: 'You say the whole task back and ask if your understanding is right.' },
      { q: 'You did not catch an answer in an online meeting. Which line fits?',
        o: ['何ですか。', 'もう一回。', '恐れ入りますが、もう一度お願いできますか。', 'わかりません。'], a: 2,
        why: 'Polite and always acceptable. The others sound abrupt in a work meeting.' },
      { q: 'Which statement about はい is true in many work conversations?',
        o: ['It always means “I agree”', 'It is too casual for meetings', 'It always means “I understand”', 'It often means “I am listening”, not agreement'], a: 3,
        why: 'Listeners say はい to show attention. Check understanding with a question instead of relying on はい.' }
    ],
    tryit: {
      task: '<b>Clarify a request.</b> A client says: 「来月のどこかで、説明会をお願いできますか。」 (“Could you hold a briefing sometime next month?”). Write three questions: pin the date, ask what kind of briefing, and check your understanding.',
      hint: 'Use a cushion first. Pin a word with 「〜」というのは. Ask for an example with 例えば. Say it back with 〜という理解でよろしいでしょうか.',
      solution: [
        '# Model answer',
        'すみません、確認させていただきたいのですが、',
        '1. 「来月のどこか」というのは、ご希望の週はございますか。',
        '2. 説明会は、例えばどのような形でしょうか。オンラインでしょうか。',
        '3. 来月、利用者向けの説明会を1回、という理解でよろしいでしょうか。'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'summarising': {
    quiz: [
      { q: 'In the lesson, 6 points were sorted. How many became action items (宿題)?',
        o: ['1', '2', '3', '6'], a: 2,
        why: '2 decisions, 1 open item and 3 action items: 2 + 1 + 3 = 6.' },
      { q: 'What three things does every action item need?',
        o: ['誰が・何を・いつまでに (who, what, by when)', 'Cost, risk and benefit', 'A slide, a chart and a report', 'The chair’s name, the date and the room'], a: 0,
        why: 'Who, what, by when. An action without an owner and a date usually does not happen.' },
      { q: 'What does 継続検討 mean on the summary board?',
        o: ['Decided', 'Cancelled', 'An action item', 'Still to be discussed'], a: 3,
        why: '継続 = continue, 検討 = consider: it stays open for the next meeting.' },
      { q: 'You give Hayashi an action item. What is the natural reply from Hayashi?',
        o: ['以上です。', '承知しました。', 'お疲れさまです。', 'ご相談です。'], a: 1,
        why: '承知しました means “understood”, and here “I will do it”.' }
    ],
    tryit: {
      task: '<b>Summarise a meeting.</b> Points raised: the trade fair stand will be blue; the budget is still unclear; Mori books the hotel by 3/5; Alex prints 200 brochures by 3/10; the fair is two days, not three. Write the Japanese summary you would say at the end: decisions, open items and action items.',
      hint: 'Signal the summary, count the decisions, name the open item, then each action with who, what and by when. End by checking for differences in understanding.',
      solution: [
        '# Model answer',
        'それでは、ここまでの内容をまとめます。',
        '決まったことは二点です。ブースは青、展示会は二日間です。',
        '予算については、次回、継続して検討します。',
        '宿題は二つです。森さんが3/5までにホテルを予約、アレックスが3/10までにパンフレットを200部印刷します。',
        '以上の内容で、認識に相違はありませんか。'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
