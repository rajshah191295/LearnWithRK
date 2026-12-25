/* Japanese Listening Practice track: "Check yourself" quizzes and Try-it tasks for the Intermediate lessons.
 * Every sentence and question is original, written for this track. Not JLPT material. Names and stations are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'announcements': {
    quiz: [
      { q: 'You hear 「まもなく、5番線に、各駅停車、港町行きが参ります」. What does 5番線 tell you?', o: ['The train has five cars', 'The train leaves at 5:00', 'The train arrives at platform 5', 'The train stops at five stations'], a: 2,
        why: '〜番線 is the platform number. Five cars would be 5両, and 5:00 would be 5時.' },
      { q: 'What does 港町行き mean?', o: ['Bound for Minatomachi', 'Coming from Minatomachi', 'Not stopping at Minatomachi', 'Changing trains at Minatomachi'], a: 0,
        why: '〜行き (〜ゆき) means “bound for”. It is the train’s destination.' },
      { q: 'The announcement says 「信号の確認を行っているため、電車が十五分ほど遅れております」. What do you write on your memo?', o: ['Signal check; train cancelled', 'About 15 minutes late; reason: a signal check', 'Train arrives in 15 minutes; on time', 'Platform 15; signal check'], a: 1,
        why: '〜ため gives the reason (a signal check), 十五分ほど is “about 15 minutes”, and 遅れております means “is running late”.' },
      { q: 'Your station is small. Which train is safest to take if you are not sure where it stops?', o: ['特急', '快速', 'Any of them; they all stop everywhere', '各駅停車'], a: 3,
        why: '各駅停車 stops at every station. Rapid and limited express trains skip stations, and a limited express often needs an extra ticket.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write two original announcements for a fictional station: one arrival (platform, train type, destination) and one delay (reason, minutes). Then write the memo a passenger would make from each.',
      hint: 'Use the pattern まもなく、〜番線に、〜、〜行きが参ります and 〜ため、電車が〜分ほど遅れております.',
      solution: 'まもなく、3番線に、各駅停車、かもめ台行きが参ります。→ Memo: platform 3, local train, to Kamomedai, soon. / ただいま、強風のため、電車が二十分ほど遅れております。→ Memo: about 20 minutes late, reason: strong wind.',
      lang: 'notes'
    }
  },
  'phone-message': {
    quiz: [
      { q: 'Speaking to an outside caller, how should reception refer to their colleague Kimura?', o: ['木村', '木村さん', '木村様', '木村先生'], a: 0,
        why: 'To outsiders, your own colleagues are “my side” (ウチ), so you drop honorifics: 木村は席を外しております.' },
      { q: 'The caller says 「打ち合わせを二時から三時半に変更していただきたい」. What is the new time?', o: ['2:00', '2:30', '3:30', '3:00'], a: 2,
        why: 'In 〜から〜に変更, the time after から is the old one and the time before に is the new one: 3:30.' },
      { q: 'What does 「席を外しております」 mean?', o: ['He has left the company', 'He is away from his desk for now', 'He is on holiday this week', 'He does not want to talk'], a: 1,
        why: '席を外す is to step away from one’s seat. It is temporary and polite; for a day off you would hear 本日は休みを取っております.' },
      { q: 'Why does the receptionist say 「復唱いたします」 and repeat the number?', o: ['It is required by law', 'To end the call quickly', 'To practise keigo', 'So the caller can correct any wrong digit at once'], a: 3,
        why: 'Reading back catches mistakes while the caller is still on the line, instead of the next day.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A caller, 「青葉商事の石田です」, asks for your manager 高橋, who is in a meeting. They want 高橋 to call back about Friday’s delivery: 金曜の納品の件. Write the dialogue in Japanese and fill a five-slot message memo.',
      hint: 'Use 申し訳ございません、高橋はただいま会議中でございます, ask for the number with 念のため, read it back with 復唱いたします, and close with 申し伝えます.',
      solution: 'Memo: For: 高橋さん / From: 青葉商事 · 石田様 / Message: 金曜の納品の件、折り返しお願いします / Call back: 06-5550-0179 / Taken by: (your name). Key lines: 高橋はただいま会議中でございます。… 復唱いたします。… 高橋が戻りましたら申し伝えます。',
      lang: 'notes'
    }
  },
  'casual-friends': {
    quiz: [
      { q: 'A friend says 「駅前に新しいカフェができたんだって」. What does んだって add?', o: ['The speaker wants to go', 'The speaker heard it from someone else', 'The speaker doubts it', 'The speaker is asking you'], a: 1,
        why: '〜んだって reports something heard: “I heard a new café opened by the station.”' },
      { q: 'With a rising tone, 「映画、見に行かない？」 is…', o: ['An invitation: want to go see a film?', 'A refusal: I won’t go', 'A question about the past', 'An order: don’t go'], a: 0,
        why: 'A negative question with a rising tone is a casual invitation. With a falling tone, 行かない。 is a plain “I won’t go”.' },
      { q: 'Which word in 「あのー、えっと、日曜なら、まあ、大丈夫」 carries the message?', o: ['あのー', 'えっと', '日曜なら … 大丈夫', 'まあ'], a: 2,
        why: 'あのー, えっと and まあ are fillers. The message is 日曜なら大丈夫: Sunday works.' },
      { q: 'Your friend keeps saying うん and へえ while you talk. What does it mean?', o: ['They agree with everything', 'They want you to stop', 'They are bored', 'They are listening and following you'], a: 3,
        why: 'あいづち like うん, へえ and そうなんだ show that someone is listening. They do not mean “yes, I agree”.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a six-line casual chat between two friends making a plan (a day, a time, a place, an activity). Use at least one 〜んだって, one invitation with 〜ない？, one 〜んじゃない？ and two fillers. Then write the four facts a listener should keep.',
      hint: 'Keep sentences short and drop です/ます. Put the attitude at the end of each line.',
      solution: 'A: ねえ、日曜ひま？ B: うん、午後なら空いてるよ。 A: 公園でフリマがあるんだって。行ってみない？ B: いいね！でも、雨なんじゃない？ A: えっと、まあ、午後は晴れるみたい。二時に公園の入口ね。 B: わかった！ → Facts: Sunday, 2:00, park entrance, flea market.',
      lang: 'notes'
    }
  }
});
