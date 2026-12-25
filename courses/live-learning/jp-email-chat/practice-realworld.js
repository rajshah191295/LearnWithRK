/* Japanese Email & Chat Writing track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons.
 * All sentences are original. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'jec-incident': {
    quiz: [
      { q: 'The shop went down at 09:12 and recovered at 10:41. How long was the outage?', o: ['79 minutes', '89 minutes', '91 minutes', '129 minutes'], a: 1,
        why: '09:12 → 10:12 is 60 minutes, plus 29 minutes to 10:41: 89 minutes.' },
      { q: 'When should the first report (第一報) go to the client?', o: [
          'After the cause is known',
          'After recovery',
          'As soon as possible, even if the cause is still unknown',
          'The next business day'], a: 2,
        why: 'Speed over completeness. “原因を調査中です” is an honest first line.' },
      { q: 'Which line in the first report helps the client plan most?', o: [
          'ご迷惑をおかけし、誠に申し訳ございません。',
          '次回のご報告：10:00までに状況をお知らせいたします。',
          'お世話になっております。',
          'あおぞらフーズ株式会社　EC事業部　各位'], a: 1,
        why: 'The next update time tells the client when they will hear more.' },
      { q: 'What does 暫定対応 mean?', o: ['The permanent fix', 'A temporary fix', 'The incident report', 'Recovery'], a: 1,
        why: '暫定対応 is temporary; 恒久対応 is the permanent fix.' }
    ],
    tryit: {
      task: '<b>Write the first report.</b> At 14:05 your client’s login page started failing for some users. It is 14:20 and the cause is unknown. Write the subject and the body lines: 事象, 影響, 対応, 次回 (next update by 15:00).',
      hint: '【障害】【第一報】 + the service; short labelled lines; an apology at the end.',
      solution: '件名：【障害】【第一報】ログイン画面のエラーについて\n\n発生：本日14:05頃から　一部のお客様がログインできない状態です\n影響：一部のお客様がサービスをご利用いただけません\n対応：原因を調査中です\n次回のご報告：15:00までに状況をお知らせいたします。\n\nご迷惑をおかけし、誠に申し訳ございません。',
      lang: 'notes'
    }
  },
  'jec-scheduling': {
    quiz: [
      { q: 'Japan is UTC+9 and India is UTC+5:30. It is 13:00 in Tokyo. What time is it in Bengaluru?', o: ['08:30', '09:30', '10:00', '16:30'], a: 1,
        why: 'India is 3.5 hours behind Japan: 13:00 − 3:30 = 09:30.' },
      { q: 'Both offices work 9:00–18:00 local time. What is the overlap in Japan time?', o: ['09:00–12:30', '12:30–18:00', '09:00–18:00', '14:30–18:00'], a: 1,
        why: '9:00 in India is 12:30 in Japan, so the shared hours are 12:30–18:00 JST, 5.5 hours.' },
      { q: 'Why was February 23, 2027 removed from the candidates?', o: [
          'It is a Sunday',
          'It is 天皇誕生日, a national holiday in Japan',
          'It is outside the overlap',
          'It is the client’s birthday'], a: 1,
        why: 'The Emperor’s Birthday (February 23) is a national holiday. Always check the Japanese calendar.' },
      { q: 'What should every candidate in the email include?', o: [
          'Only the time',
          'The date, the weekday, the time and the time zone (日本時間)',
          'The India time only',
          'A meeting link for each slot'], a: 1,
        why: 'Date + weekday + time + time zone removes any doubt for both sides.' }
    ],
    tryit: {
      task: '<b>Write the proposal.</b> Propose three one-hour slots to a Tokyo client for the week of March 15, 2027. Your team is in Bengaluru (3.5 hours behind), working 9:00–18:00 local time. Write the candidate lines in Japan time and, for your team, the India times.',
      hint: 'Keep every slot between 12:30 and 18:00 Japan time; add weekdays; Mar 15, 2027 is a Monday.',
      solution: '① 3月15日（月）14:00〜15:00（日本時間）→ India 10:30–11:30\n② 3月16日（火）13:00〜14:00（日本時間）→ India 09:30–10:30\n③ 3月18日（木）15:00〜16:00（日本時間）→ India 11:30–12:30\n※時間はすべて日本時間です。所要時間は1時間程度です。',
      lang: 'notes'
    }
  },
  'jec-ai-draft': {
    quiz: [
      { q: 'The draft says 2月25日（水）. February 25, 2027 is a Thursday. What do you do?', o: [
          'Change the date to February 24',
          'Check the source, then fix the weekday to （木）',
          'Delete the weekday',
          'Leave it: readers will understand'], a: 1,
        why: 'The source says Thursday, so the date is right and the weekday is wrong. Always check against the source.' },
      { q: 'Which line is correct for your own manager, Yamada, in a client email?', o: ['山田部長様もいらっしゃいます', '弊社部長の山田も同席いたします', '山田部長もお越しになります', '山田さんも来ます'], a: 1,
        why: 'Your side gets no honorific and a humble verb (同席いたします).' },
      { q: 'What is wrong with 私はあなたに〜を知らせることを嬉しく思います?', o: [
          'Nothing: it is perfect business Japanese',
          'It is a literal translation of “I am happy to inform you”; Japanese states the purpose plainly',
          'It is too casual',
          'It uses the wrong particle'], a: 1,
        why: 'Use a purpose line such as 〜についてご連絡いたします.' },
      { q: 'Before pasting client details into an AI tool, what should you check?', o: [
          'Nothing, as all tools are private',
          'Whether your company allows that tool for client data',
          'Only whether the tool is free',
          'The client’s birthday'], a: 1,
        why: 'Confidential client data belongs only in tools your company has approved.' }
    ],
    tryit: {
      task: '<b>Review the draft.</b> Fix this machine-translated line set: 「Dear 中島さん」「私はあなたに会議の資料を送ることを嬉しく思います。」「弊社の佐藤課長様が説明します。」「ありがとう。」',
      hint: 'Addressee with company + 様; add the opening; a plain purpose line; humble forms for your side; a business closing.',
      solution: '株式会社みなと電機　中島様\n\nいつもお世話になっております。クモワークスのマーティンです。\n会議の資料をお送りいたします。\n当日は、弊社課長の佐藤よりご説明いたします。\n\nよろしくお願いいたします。',
      lang: 'notes'
    }
  }
});
