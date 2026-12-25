/* Japanese Grammar Visualized track: "Check yourself" quizzes and Try-it tasks for the Advanced lessons.
 * Every sentence and question is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gv-conditionals': {
    quiz: [
      { q: '「駅に＿＿、電話してください。」 Which fits best?', o: ['着くと', '着いたら', '着けば', '着くなら'], a: 1,
        why: 'A request needs たら here: once you have arrived, call. と cannot carry a request, and なら would mean “if you are going to arrive”.' },
      { q: 'A friend says 「来月、北海道に行くんだ。」. Which reply gives advice on that plan?', o: ['北海道に行くと、寒いよ。', '北海道に行けば、暖かい服がいる。', '北海道に行ったら、雪だった。', '北海道に行くなら、暖かい服を持っていったほうがいいよ。'], a: 3,
        why: 'なら picks up the other person’s plan and gives advice about it.' },
      { q: 'What is the ば form of 安い (cheap)?', o: ['安いば', '安ければ', '安かったば', '安くば'], a: 1,
        why: 'い-adjectives swap い for ければ: 安ければ.' },
      { q: 'Which sentence describes an automatic, every-time result?', o: ['春になると、桜が咲く。', '春になったら、旅行しよう。', '春なら、京都がいい。', '春になれば、試験に合格する。'], a: 0,
        why: 'と is used for natural, automatic results: whenever spring comes, cherries bloom.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write four sentences about a weekend plan, one with each of と, ば, たら and なら, so each conditional shows its own arrow.',
      hint: 'と: something automatic (a door, the weather). ば: a requirement. たら: once something is done. なら: advice on a plan someone mentions.',
      solution: 'このボタンを押すと、チケットが出ます。 / 早く起きれば、朝市に間に合います。 / 着いたら、連絡してね。 / 鎌倉に行くなら、平日がいいよ。 — Press this button and a ticket comes out. / If you get up early, you’ll make the morning market. / Message me when you arrive. / If you are going to Kamakura, weekdays are better.',
      lang: 'notes'
    }
  },
  'gv-giving': {
    quiz: [
      { q: 'Aiko gave me chocolate. Which is correct?', o: ['アイコさんが私にチョコをあげました。', 'アイコさんが私にチョコをくれました。', '私がアイコさんにチョコをくれました。', 'アイコさんにチョコをあげてもらいました。'], a: 1,
        why: 'The gift comes toward me, so the verb is くれる.' },
      { q: 'Ken gave a present to my younger sister. Which verb?', o: ['あげました', 'もらいました', 'くれました', 'さしあげました'], a: 2,
        why: 'My sister is inside my circle, so the gift comes toward my side: くれました.' },
      { q: 'You want to offer help to your manager. Which is best?', o: ['手伝ってあげます。', '手伝ってくれますか。', '手伝ってもらいます。', 'お手伝いしましょうか。'], a: 3,
        why: '〜てあげる toward a senior sounds condescending. Offer with お〜しましょうか.' },
      { q: 'What is the polite (humble) version of もらう?', o: ['いただく', 'くださる', 'さしあげる', 'おる'], a: 0,
        why: 'もらう → いただく (I receive from a senior). くださる is for くれる, さしあげる for あげる.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short thank-you message to a senior colleague, Ms Kimura, who explained a new system to you yesterday and gave you her notes.',
      hint: 'Use 〜ていただく for the explanation and the polite くださる or いただく for the notes. Close with a thank-you phrase.',
      solution: '木村さん、昨日は新しいシステムについて説明していただき、ありがとうございました。メモもくださって、とても助かりました。 — Ms Kimura, thank you for explaining the new system yesterday. The notes you gave me were very helpful.',
      lang: 'notes'
    }
  },
  'gv-passive-causative': {
    quiz: [
      { q: 'What is the causative of 読む?', o: ['読まれる', '読ませる', '読める', '読まされる'], a: 1,
        why: 'Causative = a-row + せる: 読ませる (make / let read). 読まれる is passive, 読める potential.' },
      { q: '私は先生にほめられました。 Who praised whom?', o: ['I praised the teacher', 'The teacher made me praise someone', 'The teacher praised me', 'We praised each other'], a: 2,
        why: 'Passive: the one praised (私) is the topic; the doer (先生) takes に.' },
      { q: '雨に降られた。 What feeling does this passive add?', o: ['Pride', 'That it bothered the speaker', 'That the rain was planned', 'That it rained on someone else'], a: 1,
        why: 'This is the suffering passive: the speaker was caught in the rain and was inconvenienced.' },
      { q: 'How do you politely ask your client if you may check their documents?', o: ['資料を確認させてください。', '資料を確認されますか。', '資料を確認させていただけますか。', '資料を確認させます。'], a: 2,
        why: 'Causative + いただけますか = “may I please …”. 確認させてください is also used but sounds more direct.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Describe a busy day at work in three sentences: one causative (your manager had you do something), one passive (something happened to you), and one 〜させていただく request.',
      hint: 'Causative: 部長は私に〜させた. Passive: 〜に〜られた. Request: 〜させていただけますか.',
      solution: '部長は私に会議の議事録を書かせました。帰りの電車で足を踏まれました。明日は午前中だけ休ませていただけますか。 — The manager had me write the meeting minutes. Someone stepped on my foot on the train home. May I take tomorrow morning off?',
      lang: 'notes'
    }
  }
});
