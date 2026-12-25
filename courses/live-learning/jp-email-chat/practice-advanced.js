/* Japanese Email & Chat Writing track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * All sentences are original. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'jec-decline': {
    quiz: [
      { q: 'Why is 前向きに検討いたします a poor way to say no?', o: [
          'It is too rude',
          'It can be read as a real “we will consider it”, so the client keeps waiting',
          'It is grammatically wrong',
          'It is only used in speech'], a: 1,
        why: 'On the lesson’s chart it was warm (70) but unclear (15). A clear, softened no is kinder in the end.' },
      { q: 'Which phrase gives a polite but final no?', o: ['できません。', '見送らせていただきます。', '検討します。', '難しいかもしれません。'], a: 1,
        why: '見送らせていただきます (“we will pass this time”) is polite and leaves no doubt.' },
      { q: 'What is the right order of the four moves?', o: [
          'Reason → no → thanks → alternative',
          'No → reason → alternative → thanks',
          'Thanks → soft no → reason → alternative',
          'Alternative → thanks → reason → no'], a: 2,
        why: 'Thank first, give the answer early, a short true reason, then a way forward.' },
      { q: 'Which line works as the fourth move (代案)?', o: [
          '誠に恐縮ですが、',
          '次期リリース（5月予定）でのご提案は可能です。',
          'ご提案ありがとうございます。',
          'テスト期間の確保が必要なためです。'], a: 1,
        why: 'The alternative offers a way forward. The others are the softener, the thanks and the reason.' }
    ],
    tryit: {
      task: '<b>Write the refusal.</b> 山口様 invites your team to speak at an event on March 10. Your team has a release that week. Decline in four moves and offer to join a later event.',
      hint: 'お誘いいただきありがとうございます → 誠に恐縮ですが…見送らせていただきます → reason → また機会がございましたら…',
      solution: 'このたびはイベントにお誘いいただき、ありがとうございます。\n誠に恐縮ですが、今回は登壇を見送らせていただきます。\n3月10日の週に製品のリリースを控えているためです。\nまた機会がございましたら、ぜひお声がけいただけますと幸いです。',
      lang: 'notes'
    }
  },
  'jec-apology': {
    quiz: [
      { q: 'In the lesson, 12 licences were billed instead of 10, at ¥8,000 each plus 10% tax. How much too much was billed?', o: ['¥16,000', '¥17,600', '¥88,000', '¥105,600'], a: 1,
        why: '2 extra × ¥8,000 = ¥16,000, plus 10% tax = ¥17,600. ¥105,600 was the wrong total, ¥88,000 the right one.' },
      { q: 'What comes first in an apology email?', o: ['The cause', 'The apology, clearly', 'The prevention plan', 'Your excuse'], a: 1,
        why: 'Apologize first. Explaining the cause before apologizing reads as an excuse.' },
      { q: 'Which phrase fits a serious problem for the client?', o: ['失礼いたしました', 'すみません', '深くお詫び申し上げます', 'ごめんなさい'], a: 2,
        why: 'Match the strength. 失礼いたしました is for small slips.' },
      { q: 'Why include 再発防止 (prevention)?', o: [
          'It is required by law',
          'It answers the client’s real question: will this happen again?',
          'It makes the email longer and more polite',
          'It shifts the blame to the system'], a: 1,
        why: 'A concrete change, such as a second reviewer, rebuilds trust.' }
    ],
    tryit: {
      task: '<b>Write the apology.</b> You sent a client the wrong file (last month’s report instead of this month’s). Write the body: apology, fact, cause, fix, prevention, closing apology.',
      hint: 'Keep each block to one line; no blame on a person.',
      solution: '本日お送りした報告書に誤りがございました。誠に申し訳ございません。\n今月分ではなく、先月分のファイルを添付しておりました。\n送付前のファイル名の確認が不十分だったことが原因です。\n正しい今月分の報告書を、本メールに添付いたします。\n今後は送付前に、ファイルの内容を開いて確認いたします。\nご迷惑をおかけし、誠に申し訳ございませんでした。',
      lang: 'notes'
    }
  },
  'jec-follow-up': {
    quiz: [
      { q: 'A mail was sent on Wednesday, February 10, 2027. February 11 is a national holiday. Which day is the third business day after it?', o: ['Saturday, Feb 13', 'Monday, Feb 15', 'Tuesday, Feb 16', 'Wednesday, Feb 17'], a: 2,
        why: 'Feb 11 (holiday) and Feb 13–14 (weekend) do not count: Feb 12 = 1, Feb 15 = 2, Feb 16 = 3.' },
      { q: 'What does その後いかがでしょうか do?', o: [
          'It blames the reader for not replying',
          'It asks for an update without blame',
          'It cancels the request',
          'It sets a new deadline'], a: 1,
        why: '“How is it going?” asks softly. It never says “you did not reply”.' },
      { q: 'Why add もし行き違いでしたら、ご容赦ください?', o: [
          'To show you are angry',
          'In case they already replied: nobody loses face',
          'To ask for a phone call',
          'To end the thread'], a: 1,
        why: 'If the messages crossed, the phrase saves face on both sides.' },
      { q: 'Still no reply after a polite reminder. What is the next step?', o: [
          'Email their manager at once',
          'Post in a public channel',
          'A short phone call or chat message',
          'Send the same mail every morning'], a: 2,
        why: 'Escalate one step at a time. Managers only when there is a real business risk.' }
    ],
    tryit: {
      task: '<b>Write the reminder.</b> On Monday, March 1, 2027 you asked 中島様 to return a signed form by March 3. It is now Thursday, March 4, with no reply. Write the reminder body with a new date of Monday, March 8.',
      hint: 'Same thread; その後いかがでしょうか; もし行き違いでしたら; new date with the weekday.',
      solution: '3月1日（月）にお送りした申込書の件、その後いかがでしょうか。\nもし行き違いでご対応いただいておりましたら、ご容赦ください。\nお手数ですが、3月8日（月）までにご返送いただけますと幸いです。',
      lang: 'notes'
    }
  }
});
