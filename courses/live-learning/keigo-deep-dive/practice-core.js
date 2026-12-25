/* Keigo Deep Dive track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * All sentences are original; names and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'kdd-uchi-soto': {
    quiz: [
      { q: 'A client asks for your department head, Mr Mori. Which reply is right?',
        o: ['森部長は外出していらっしゃいます。', '森さんは外出しています。', '森はただいま外出しております。', '森部長様は外出中です。'], a: 2,
        why: 'To a client your boss is on <b>your side</b> (ウチ): bare name, no title after it, humble おります.' },
      { q: 'You are talking to a <b>colleague</b> about the same Mr Mori. Which is natural?',
        o: ['森部長はもうお帰りになりました。', '森はもう帰りました。', '森はもう帰っております。', '森部長様はもう帰られました。'], a: 0,
        why: 'Inside the office your boss is above you, so he gets his title and a sonkeigo verb. The line moves with the listener.' },
      { q: 'Which word means “your company” in an <b>email</b>?',
        o: ['弊社', '御社', '当社', '貴社'], a: 3,
        why: '貴社 is the written form; 御社 is spoken. 弊社 and 当社 both mean “our company”.' },
      { q: 'Which is the best way to name your own boss to a client?',
        o: ['森部長', '部長の森', '森部長様', '森さん'], a: 1,
        why: 'Title first, then the bare family name: 部長の森. A title after the name (森部長) raises him.' }
    ],
    tryit: {
      task: '<b>What would you say?</b> A client, Ms Saeki of Kawase Foods, phones. Your department head Mr Mori is in a meeting. Write (1) how you tell her he is in a meeting and (2) how you offer that he will call back. Use the right words for your side.',
      hint: 'Mori is on your side: no title after the name, no さん, and humble verbs (おります, いたします). Start with the client greeting.',
      solution: [
        '# Model answer',
        'いつもお世話になっております。',
        '1. 森はただいま会議中でございます。',
        '   (Mori wa tadaima kaigichū de gozaimasu.)',
        '2. 終わり次第、森から折り返しお電話いたしましょうか。',
        '   (owari shidai, Mori kara orikaeshi',
        '    o-denwa itashimashō ka.)',
        '',
        '# Why',
        '- 森: bare name, because he is on my side',
        '- でございます / いたします: humble for my side'
      ].join('\n'),
      lang: 'notes',
      checks: [
        { has: '森は', msg: 'Name your boss with the bare name: 森は…' },
        { not: '森部長は', msg: 'To a client, no title after your boss’s name.' },
        { not: '森さん', msg: 'No さん for your own boss when talking to a client.' },
        { has: /折り返し/, msg: 'Offer a call-back with 折り返し.' }
      ]
    }
  },
  'kdd-politeness-ladder': {
    quiz: [
      { q: 'Why is 見てください too direct for a client?',
        o: ['It is casual speech', 'It uses a humble verb', 'It is still an instruction, not a request', 'It is only for writing'], a: 2,
        why: 'ください is polite, but it tells. The rungs above it <b>ask</b>, so the client can choose.' },
      { q: 'Which is the softest way to ask a client to check a document by email?',
        o: ['資料をご確認いただけますと幸いです。', '資料を確認してください。', '資料を見ていただけますか。', '資料を確認してもらえますか。'], a: 0,
        why: '〜と幸いです is a wish, not a question: the top rung, common in email.' },
      { q: 'What lifts 見ていただけますか to ご確認いただけますでしょうか?',
        o: ['A past tense', 'A casual ending', 'Removing いただく', 'A kanji noun with ご, and でしょうか'], a: 3,
        why: 'ご + kanji noun (ご確認) is more formal, and でしょうか softens the question.' },
      { q: 'You ask a teammate to pass a pen with ペンを取っていただけますと幸いです. How does it sound?',
        o: ['Perfect', 'Cold or sarcastic: the rung is too high', 'Too casual', 'Grammatically wrong'], a: 1,
        why: 'The top rung for a tiny favour sounds cold or like a joke. ペン、取ってもらえますか is natural.' }
    ],
    tryit: {
      task: '<b>Climb the ladder.</b> Rewrite 「明日までに見積書を送ってください。」 three times: (1) to a teammate in chat, (2) to your boss face to face, (3) to a client by email.',
      hint: 'Teammate: もらえますか. Boss: お + stem + いただけますか. Client email: お送りいただけますと幸いです.',
      solution: [
        '# Model answer',
        '1. 明日までに見積書、送ってもらえますか。 (teammate)',
        '2. 明日までに見積書をお送りいただけますか。 (boss)',
        '3. 明日までに見積書をお送りいただけますと幸いです。 (client email)',
        '',
        '# Why',
        '- 1 asks, casual polite',
        '- 2 humble receiving verb いただく',
        '- 3 a wish (〜と幸いです), the softest rung'
      ].join('\n'),
      lang: 'notes',
      checks: [
        { has: 'もらえますか', msg: 'Line 1 (teammate): use もらえますか.' },
        { has: 'いただけますか', msg: 'Line 2 (boss): use いただけますか.' },
        { has: '幸いです', msg: 'Line 3 (client email): end with 〜と幸いです.' }
      ]
    }
  },
  'kdd-office-phrases': {
    quiz: [
      { q: 'Your boss asks you to send a report by 5 pm. What is the safest reply?',
        o: ['了解です。', 'わかった。', '承知しました。', 'ご苦労様です。'], a: 2,
        why: '承知しました is the humble “understood”. Many people hear 了解です as too casual toward seniors.' },
      { q: 'How should a client email start?',
        o: ['いつもお世話になっております。', 'お疲れ様です。', 'お先に失礼します。', 'ご苦労様です。'], a: 0,
        why: 'お世話になっております is the standard first line to anyone outside your company. お疲れ様です is for colleagues.' },
      { q: 'You leave while your team is still working. What do you say?',
        o: ['お疲れ様でした。', 'お世話になりました。', '失礼いたしました。', 'お先に失礼します。'], a: 3,
        why: 'お先に失礼します = I am leaving before you. The others reply お疲れ様でした.' },
      { q: 'Which phrase is widely felt as said <b>downward</b>, so avoid it toward seniors?',
        o: ['お疲れ様でした', 'ご苦労様でした', '承知しました', '失礼いたします'], a: 1,
        why: 'ご苦労様 is widely felt as top-down. Use お疲れ様でした toward seniors.' }
    ],
    tryit: {
      task: '<b>Match the moment.</b> Write the set phrase for each: (1) you pass a colleague in the corridor at 3 pm, (2) you open a call with a client, (3) your boss gives you a task, (4) you leave the office before others.',
      hint: 'One fixed block for each moment: お疲れ様です, お世話になっております, 承知しました, お先に失礼します.',
      solution: [
        '# Model answer',
        '1. お疲れ様です。',
        '2. いつもお世話になっております。',
        '3. 承知しました。',
        '4. お先に失礼します。'
      ].join('\n'),
      lang: 'notes',
      checks: [
        { has: 'お疲れ様です', msg: '(1) Greet a colleague with お疲れ様です.' },
        { has: 'お世話になっております', msg: '(2) Open a client call with お世話になっております.' },
        { has: '承知しました', msg: '(3) Accept a task with 承知しました.' },
        { has: 'お先に失礼します', msg: '(4) Leave with お先に失礼します.' }
      ]
    }
  }
});
