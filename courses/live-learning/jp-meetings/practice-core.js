/* Meetings in Japanese track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * All sentences are original; names and companies are fictional. Numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'meeting-flow': {
    quiz: [
      { q: 'In the lesson’s 60-minute meeting, which step takes the most time?',
        o: ['報告 (reports), 15 minutes', '決定事項の確認 (decisions), 10 minutes', '議論 (discussion), 25 minutes', '議題確認 (agenda), 2 minutes'], a: 2,
        why: 'Discussion is the biggest block: 25 of 60 minutes, about 42%. Reports are second at 15.' },
      { q: 'What does the chair (司会) usually do right after opening the meeting?',
        o: ['Confirms the agenda (議題)', 'Asks for each person’s report', 'Confirms the decisions', 'Thanks everyone and closes'], a: 0,
        why: 'Open, then the agenda: everyone should know what will be covered before reports start.' },
      { q: 'Which greeting fits the start of an <b>internal</b> team meeting?',
        o: ['いつもお世話になっております。', 'お疲れさまです。', 'はじめまして。', 'お先に失礼します。'], a: 1,
        why: 'お疲れさまです is the everyday greeting between colleagues. いつもお世話になっております is for clients and partners; お先に失礼します is for leaving before others.' },
      { q: 'Why keep the last 15 minutes for decisions and the close?',
        o: ['It is a legal rule for Japanese companies', 'So the note-taker has time to type', 'Because reports always run late', 'So everyone leaves with the same picture of what was decided'], a: 3,
        why: 'Confirming decisions (決定事項) out loud means nobody leaves with a different outcome in mind. It is good practice, not a rule.' }
    ],
    tryit: {
      task: '<b>Plan a 30-minute meeting.</b> You chair a weekly team meeting of 30 minutes. Split the time across the six steps and write one Japanese opening line for each step.',
      hint: 'Keep the same order (open, agenda, report, discuss, decide, close). Give the most time to discussion and keep about a quarter for decisions and the close.',
      solution: [
        '# Model answer (30 min)',
        '1. 開始 (2) お疲れさまです。時間になりましたので、始めます。',
        '2. 議題確認 (1) 本日の議題は二つです。',
        '3. 報告 (7) では、各自の進捗をお願いします。',
        '4. 議論 (12) この件について、ご意見はありますか。',
        '5. 決定事項の確認 (5) では、決まったことを確認します。',
        '6. 締め (3) 本日はありがとうございました。',
        'Total: 2 + 1 + 7 + 12 + 5 + 3 = 30'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'horenso': {
    quiz: [
      { q: 'A client has moved tomorrow’s meeting to 2 p.m. You tell the whole team. Which habit is this?',
        o: ['報告 (report)', '相談 (consult)', '連絡 (inform)', '根回し (groundwork)'], a: 2,
        why: 'Passing a fact to everyone concerned is 連絡. A 報告 goes to the person who gave you the task, about its result or progress.' },
      { q: 'How should a 報告 to your boss start?',
        o: ['With the background, so they understand the context', 'With the conclusion: where things stand', 'With an apology, in case it is bad news', 'With a question about their schedule'], a: 1,
        why: '結論から申し上げますと… The point first, then reasons and details.' },
      { q: 'You found a serious bug but do not have a fix yet. When do you tell your boss?',
        o: ['Now, before you have a fix', 'After you have fixed it, to avoid worrying them', 'At the next weekly meeting', 'Only if they ask about it'], a: 0,
        why: '悪い報告ほど早く: the worse the news, the sooner. Your boss may need to warn others or change plans.' },
      { q: 'Which line is a good way to start a 相談?',
        o: ['ご連絡です。', '以上です。', '結論から申し上げますと、完了しました。', 'ご相談したいことがあるのですが、今よろしいでしょうか。'], a: 3,
        why: 'A 相談 asks for advice and for a moment of their time. Bring your own idea too.' }
    ],
    tryit: {
      task: '<b>Write three messages.</b> You are building a report for your manager, Satō-kachō. (1) You are halfway done. (2) The data source changed its format, which affects two teammates. (3) You are unsure whether to include last year’s figures. Write one Japanese line for each and label it 報告, 連絡 or 相談.',
      hint: 'Progress → 報告 to your boss, conclusion first. A fact that affects others → 連絡 to everyone concerned. A choice you cannot make alone → 相談, with your own idea.',
      solution: [
        '# Model answer',
        '(1) 報告: 佐藤課長、レポートの中間報告です。結論から申し上げますと、半分まで完了しました。',
        '(2) 連絡: ご連絡です。データの形式が変更になりました。林さん、森さんの作業にも影響があります。',
        '(3) 相談: ご相談したいことがあるのですが、昨年の数字も入れたほうがよろしいでしょうか。私は比較のために入れたいと考えています。'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'meeting-phrases': {
    quiz: [
      { q: 'You want to raise a point in a meeting. What do you say first?',
        o: ['一点よろしいでしょうか。', '以上です。', 'お話の途中で失礼します。', '承知しました。'], a: 0,
        why: '一点よろしいでしょうか asks for the floor. お話の途中で失礼します is for cutting in, which is rarer.' },
      { q: 'What does 以上です tell the room?',
        o: ['That you disagree', 'That you have finished speaking', 'That the meeting is over', 'That you want to add something'], a: 1,
        why: 'It closes your turn, so others know they can speak. The chair closes the meeting with different words.' },
      { q: 'A teammate gives a partial answer to the client and you want to add a detail. Which phrase fits best?',
        o: ['賛成です。', 'おっしゃる通りだと思います。', '補足させていただきます。', '森さん、いかがですか。'], a: 2,
        why: '補足させていただきます means “let me add something”. It adds detail without taking over.' },
      { q: 'Which reply both agrees <b>and</b> moves the discussion forward?',
        o: ['はい。', 'そうですね。', 'おっしゃる通りです。', '賛成です。その上で、一つ提案があります。'], a: 3,
        why: 'その上で (building on that) lets you agree and then add your proposal.' }
    ],
    tryit: {
      task: '<b>Script your turn.</b> In a team meeting Mori proposes moving the weekly meeting to Monday. You agree, but want it at 10:00, not 9:00. Write what you say, from asking for the floor to ending your turn.',
      hint: 'Ask for the floor, agree, build on it with その上で, give your reason briefly, and close with 以上です.',
      solution: [
        '# Model answer',
        '一点よろしいでしょうか。',
        '月曜日に移すことには賛成です。',
        'その上で、時間は10時からはいかがでしょうか。',
        '9時は朝のメール対応が多いためです。',
        '以上です。'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
