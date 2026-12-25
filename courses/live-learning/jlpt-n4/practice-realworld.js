/* JLPT N4 (original) track: "Check yourself" quizzes and Try-it tasks for the Real world lessons.
 * Unofficial practice: every sentence, dialogue and question is original. People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n4-phone-calls': {
    quiz: [
      { q: 'You answer the office phone at Sakura Systems. What do you say first?', o: ['もしもし、さくらシステムですか。', 'はい、さくらシステムでございます。', 'さくらシステムの者です。', 'はい、もしもし。'], a: 1,
        why: 'At work, answer with the company name: はい、さくらシステムでございます. もしもし is for personal calls.' },
      { q: 'A client asks for your colleague Ms Kimura, who is in a meeting. Which reply is right?', o: ['木村さんは会議中です。', '木村様は会議中でございます。', '木村は今、会議中です。', '木村さんはいません。'], a: 2,
        why: 'To outsiders, your own colleagues lose さん (and never get 様): 木村は今、会議中です.' },
      { q: 'What does 少々お待ちください mean?', o: ['One moment, please.', 'Please call again later.', 'She is away from her desk.', 'Thank you for calling.'], a: 0,
        why: '少々 = a little, お待ちください = please wait: “one moment, please”.' },
      { q: 'You want to ask the receptionist to tell Mr Ito that you called. Which is most natural?', o: ['伊藤さんに電話したと伝えてあげてください。', '伊藤さんに電話をくださいと伝えますか。', '伊藤さんに電話したと伝えるかもしれません。', '伊藤さんに、リーから電話があったと伝えていただけますか。'], a: 3,
        why: 'Plain form + と + 伝えていただけますか is the polite message request.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You work at Sakura Systems. Mr Ueda from a client company calls for your manager, Ms Mori, who is out until 4:00. Write the six lines you would say, from answering to closing.',
      hint: 'Answer with the company name; hold; explain she is away (no さん); say when she will be back; offer to take a message; close with 失礼いたします or 失礼します.',
      solution: '①はい、さくらシステムでございます。②上田様ですね。少々お待ちください。③申し訳ありません。森は今、席を外しております。④四時ごろ戻ると思います。⑤何か伝えましょうか。⑥かしこまりました。失礼いたします。',
      lang: 'notes'
    }
  },
  'n4-making-plans': {
    quiz: [
      { q: 'How do you invite your section chief to lunch?', o: ['一緒に昼ご飯を食べない？', '一緒に昼ご飯を食べよう。', '一緒に昼ご飯を食べませんか。', '一緒に昼ご飯を食べてください。'], a: 2,
        why: 'A senior gets the polite invitation 〜ませんか. 食べてください is an instruction, not an invitation.' },
      { q: 'A colleague asks 「水曜日はどうですか。」 You are busy on Wednesday. What is the most natural reply?', o: ['水曜日はちょっと…。木曜日なら大丈夫です。', '水曜日はだめです。', 'いいえ、水曜日はどうですか。', '水曜日に行けません。'], a: 0,
        why: 'Soften the no with ちょっと… and offer another day with なら.' },
      { q: '「六時＿＿駅の東口＿＿会いましょう。」 Which particles fit?', o: ['で / に', 'に / で', 'に / に', 'で / で'], a: 1,
        why: 'Time takes に (六時に); the place where an event happens takes で (東口で).' },
      { q: 'In a group chat, what does 了解！ mean?', o: ['Sorry!', 'See you!', 'Thank you!', 'Got it!'], a: 3,
        why: '了解 (りょうかい) means “understood / got it”. It is casual; to a senior, use 承知しました or わかりました.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Plan a team dinner. Write a short polite message to your senior asking which day suits them (Thursday or Friday), and a short casual message to a peer confirming the final time and place.',
      hint: 'Senior: 〜と〜、どちらが都合がいいですか. Peer: じゃあ、〜時に〜で！',
      solution: 'To the senior: 来週、チームで食事に行きませんか。木曜日と金曜日、どちらが都合がいいですか。 / To the peer: 金曜日に決まったよ！七時に駅の西口で。遅れたら連絡してね。',
      lang: 'notes'
    }
  },
  'n4-notices': {
    quiz: [
      { q: 'A sign on a door says 「使用中」. What does it mean?', o: ['Out of order', 'In use / occupied', 'Please use this', 'Closed for cleaning'], a: 1,
        why: '使用 = use, 中 = in the middle of: the room is occupied now.' },
      { q: 'What does 「工事のため、この道は通れません。」 tell you?', o: ['Construction is finished; the road is open.', 'You can pass only during construction.', 'Because of construction, you can’t go along this road.', 'The road will be built next year.'], a: 2,
        why: 'N + のため gives the reason; 通れません is the negative potential: cannot pass.' },
      { q: 'A notice says 「金曜日までに申し込んでください。」 When is the last moment to apply?', o: ['By Friday', 'From Friday', 'Only on Friday', 'After Friday'], a: 0,
        why: 'までに sets a deadline: do it by Friday at the latest. まで alone would mean “until”.' },
      { q: 'Which line tells you NOT to do something?', o: ['ゴミは分けて出してください。', '名前を書いてください。', '使ったら元に戻してください。', 'ここに自転車を止めないでください。'], a: 3,
        why: '〜ないでください = please don’t: don’t park bicycles here.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short notice (4–5 lines) for your office: the meeting room on the 3rd floor can’t be used next Monday 1:00–3:00 because of cleaning; please use the room on the 5th floor; from the General Affairs department.',
      hint: 'Title 【お知らせ】; 日時; reason with N + のため; 使えません; what to do with 〜てください; who it is from.',
      solution: '【お知らせ】\n日時：来週の月曜日 1時〜3時\n掃除のため、3階の会議室は使えません。\n5階の会議室を使ってください。\n総務部',
      lang: 'notes'
    }
  },
  'n4-work-requests': {
    quiz: [
      { q: 'Which request is the most polite?', o: ['資料を送ってください。', '資料を送ってくれませんか。', '資料を送っていただけませんか。', '資料を送ってもらえる？'], a: 2,
        why: '〜ていただけませんか is the most polite of these. 〜てください is an instruction; 〜てもらえる？ is casual.' },
      { q: 'You want to leave work early today. What do you ask?', o: ['今日は早く帰ってもいいですか。', '今日は早く帰ってあげましょうか。', '今日は早く帰ってくださいませんか。', '今日は早く帰ってもらえませんか。'], a: 0,
        why: 'Asking permission = 〜てもいいですか. The other options ask someone else to go home.' },
      { q: 'Your senior is carrying many boxes. What is the best offer?', o: ['手伝ってあげましょうか。', '手伝ってくれませんか。', '手伝ってもいいですか。', '手伝いましょうか。'], a: 3,
        why: '手伝いましょうか is a simple, polite offer. 〜てあげましょうか can sound like you are doing a big favour to a superior. (手伝ってもいいですか is possible but less natural.)' },
      { q: 'A colleague asks you to finish a report today, but you can’t. Which reply is best?', o: ['いいえ、できません。', 'すみません、今日はちょっと難しいです。明日の朝まででもいいですか。', 'できないと思いません。', 'はい、わかりました。でも、しません。'], a: 1,
        why: 'Apologise, soften with ちょっと難しい, and offer an alternative.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You need your senior, Ms Kudo, to check your slides before tomorrow’s meeting. Write the conversation opener, the request, and a polite thank-you (3–4 lines).',
      hint: 'Cushion (お忙しいところすみません) → check time (今、よろしいですか) → request (〜ていただけませんか) → thanks.',
      solution: '工藤さん、お忙しいところすみません。今、よろしいですか。明日の会議のスライド、見ていただけませんか。ありがとうございます。助かります。',
      lang: 'notes'
    }
  }
});
