/* Japanese Email & Chat Writing track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * All sentences are original. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'jec-request-email': {
    quiz: [
      { q: 'Why is 資料を送ってください risky in a client email?', o: [
          'It is grammatically wrong',
          'It is an instruction form, so it reads like an order',
          'It is too long',
          'It uses humble language for the client'], a: 1,
        why: '〜てください is polite grammar but tells the reader what to do. Ask instead: お送りいただけますでしょうか.' },
      { q: 'Which ending is the softest in writing?', o: ['していただけますか', 'してください', 'していただけますでしょうか', 'していただけますと幸いです'], a: 3,
        why: '〜いただけますと幸いです (“I would be grateful if…”) is the softest of the four in the lesson.' },
      { q: 'Which deadline line is clearest?', o: ['なるべく早く', '1月15日（金）までに', '来週中くらいに', 'お時間のある時に'], a: 1,
        why: 'A date with the weekday. “As soon as possible” means something different to every reader.' },
      { q: 'What is お忙しいところ恐れ入りますが in a request?', o: ['The reason', 'The deadline', 'A cushion phrase', 'The closing'], a: 2,
        why: 'A cushion (クッション言葉) that admits you are taking the reader’s time before you ask.' }
    ],
    tryit: {
      task: '<b>Write the request.</b> Ask 中村様 (a client) to send their signed contract by Wednesday, January 20, 2027, because your legal team checks contracts on Thursday. Write the body lines only, with all four parts.',
      hint: 'Reason (〜ため), cushion (お手数ですが), deadline with the weekday, soft ask (いただけますと幸いです).',
      solution: '弊社法務部の確認が木曜日に行われるため、\nお手数ですが、1月20日（水）までに\nご署名済みの契約書をお送りいただけますと幸いです。',
      lang: 'notes'
    }
  },
  'jec-replies': {
    quiz: [
      { q: 'A client sends a file. Which line confirms you received it?', o: ['承知いたしました。', '確かに受領いたしました。', 'かしこまりました。', 'お疲れ様です。'], a: 1,
        why: '受領 = receipt. 承知 means you understood and will do something.' },
      { q: 'Which “OK” fits a reply to a client best?', o: ['了解です。', 'オッケーです。', '承知しました。', 'わかった。'], a: 2,
        why: '承知しました (or 承知いたしました) is the safe choice for clients and seniors. 了解です is common among peers.' },
      { q: 'You need two days to check a client’s request. What do you send today?', o: [
          'Nothing until you have the full answer',
          'A short reply: thanks, received, and when you will answer',
          'A new email with a new subject line',
          'A chat message to their manager'], a: 1,
        why: 'Reply the same day even if short: 確認のうえ、〇日までにご連絡いたします.' },
      { q: 'A mail asks three questions. How do you make your answers easy to follow?', o: [
          'Quote each question with “>” and answer under it',
          'Quote the whole mail at the top',
          'Answer only the most important one',
          'Change the subject to list the questions'], a: 0,
        why: 'Quote just the line you answer, then reply under it. Keep “Re:” and the thread.' }
    ],
    tryit: {
      task: '<b>Reply to this.</b> 小林様 writes: 「来週の打ち合わせを2月3日（水）10時からでお願いできますでしょうか。また、見積書を添付いたしました。」 You can attend, and you need a day to check the quote. Write the reply body.',
      hint: 'Thanks + your name; 承知 for the date; 受領 for the quote; 確認のうえ + when.',
      solution: 'ご連絡ありがとうございます。クモワークスのマーティンです。\n\n2月3日（水）10時から、承知いたしました。\n見積書も確かに受領いたしました。\n内容を確認のうえ、明日中にご連絡いたします。\n\nよろしくお願いいたします。',
      lang: 'notes'
    }
  },
  'jec-subject-lines': {
    quiz: [
      { q: 'Which subject line is most useful?', o: ['お願い', '先日の件', '【ご確認】見積書（1/22まで）', '無題'], a: 2,
        why: 'Action tag + topic + date: the reader knows what you need and by when before opening.' },
      { q: 'What does the tag 【共有】 tell the reader?', o: ['It is urgent', 'Please reply today', 'It is for information; no action needed', 'It is an apology'], a: 2,
        why: '【共有】 means “sharing”: for your information.' },
      { q: 'What does ご査収ください ask?', o: ['Delete the attachment', 'Check and accept the attached document', 'Forward the mail', 'Reply in chat'], a: 1,
        why: 'A formal phrase used with documents such as quotes and invoices.' },
      { q: 'Why have many companies moved away from PPAP (zip + password in a second mail)?', o: [
          'Zip files are too large for email',
          'The password usually travels by the same channel, and scanners often cannot check encrypted zips',
          'It is against Japanese law',
          'Clients cannot open zip files'], a: 1,
        why: 'It adds little protection and can hide malware from scanning. Access-controlled share links are a common replacement. Always follow your company’s security policy.' }
    ],
    tryit: {
      task: '<b>Rewrite the subjects.</b> Make these useful: (1) お願い (you need an invoice re-issued) (2) 資料 (sharing the minutes of the February 4 meeting, no action) (3) 至急 (asking a client to approve a design by Friday, February 5).',
      hint: 'Tag in 【】 + topic + (date).',
      solution: '(1) 【ご依頼】請求書の再発行について\n(2) 【共有】2/4 定例会議の議事録\n(3) 【ご確認】デザイン案のご承認のお願い（2/5まで）',
      lang: 'notes'
    }
  },
  'jec-chat-basics': {
    quiz: [
      { q: 'In the lesson, how long did the reader wait between “お疲れ様です” and the real question?', o: ['2 minutes', '15 minutes', '39 minutes', '41 minutes'], a: 2,
        why: 'The first post was at 10:02 and the question at 10:41: 39 minutes before the reader knew what was needed.' },
      { q: 'What is the better habit?', o: [
          'Post the greeting first and wait for a reply',
          'Put the greeting, the ask and the deadline in one post',
          'Send the request as a direct call',
          'Post each sentence as a separate message'], a: 1,
        why: 'One complete post lets the reader answer the moment they read it.' },
      { q: 'When is @channel appropriate?', o: ['To ask who has a stapler', 'For team-wide news such as a maintenance window', 'To thank one colleague', 'To reply in a thread'], a: 1,
        why: '@channel notifies everyone. Save it for news that really concerns the whole channel.' },
      { q: 'A colleague answers your question in the main channel instead of the thread. What is the problem?', o: [
          'Nothing: both are the same',
          'The channel gets noisy and the answer is separated from the question',
          'Threads cannot be read by managers',
          'The message is deleted after a day'], a: 1,
        why: 'Replies in the thread keep the question and the answer together and the channel readable.' }
    ],
    tryit: {
      task: '<b>Fix the chat.</b> Rewrite as one good post to your senior, 佐藤さん: 「お疲れ様です」「今いいですか」「明日の会議の件なんですが」「議事録の作成をお願いしたくて」 The minutes are needed by Friday noon.',
      hint: 'Mention + greeting + the ask + the deadline, in one post, です・ます.',
      solution: '@佐藤さん お疲れ様です。\n明日の会議の議事録作成をお願いできますか？\n金曜日の12時までにいただけると助かります。',
      lang: 'notes'
    }
  }
});
