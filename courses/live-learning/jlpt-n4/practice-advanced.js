/* JLPT N4 (original) track: "Check yourself" quizzes and Try-it tasks for the Advanced lessons.
 * Unofficial practice: every sentence and question is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n4-passive-causative': {
    quiz: [
      { q: 'What is the passive form of 言う (iu, say)?', o: ['言られる', '言わせる', '言われる', '言いられる'], a: 2,
        why: 'Group 1: u → a + れる, and う becomes わ: 言われる. 言わせる is the causative.' },
      { q: '「私は部長＿＿仕事を頼まれた。」 (I was asked by my manager to do a job.) — which particle?', o: ['に', 'が', 'を', 'で'], a: 0,
        why: 'In the passive, the doer takes に: 部長に頼まれた.' },
      { q: 'Which sentence means “The coach made the players run”?', o: ['コーチは選手に走られた。', 'コーチは選手を走らせた。', '選手はコーチを走らせた。', 'コーチは選手に走ってもらった。'], a: 1,
        why: 'Causative: 走る → 走らせる. With a verb that has no object, the person made to act can take を: 選手を走らせた.' },
      { q: 'You want to volunteer for a presentation. What do you say to your leader?', o: ['私に発表させてください。', '私に発表されてください。', '私が発表させます。', '私に発表してもらってください。'], a: 0,
        why: '〜させてください = please let me … : 発表させてください.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short diary entry (4 sentences) about a bad day: use two passives (one a suffering passive), one causative and one 〜させてください.',
      hint: 'Bad things that happened to you → passive. Something your boss made you do → causative. End with what you will ask tomorrow → させてください.',
      solution: '朝、駅で雨に降られた。電車では足を踏まれた。夜、弟に皿を洗わせた。明日は部長に「少し早く帰らせてください」と言おう。 — I got caught in the rain at the station. Someone stepped on my foot on the train. In the evening I made my brother wash the dishes. Tomorrow I’ll ask my manager, “Please let me go home a little early.”',
      lang: 'notes'
    }
  },
  'n4-appearance': {
    quiz: [
      { q: 'You see a colleague yawning at their desk. What do you say?', o: ['眠いらしいですね。', '眠そうですね。', '眠いそうですね。', '眠いようでしたね。'], a: 1,
        why: 'You judge from what you can see → 眠そう (い-adjective: drop い + そう).' },
      { q: 'What does 「明日は電車が止まるそうです。」 mean?', o: ['The trains look like they will stop tomorrow.', 'The trains stopped yesterday.', 'I heard the trains will stop tomorrow.', 'The trains seem about to stop now.'], a: 2,
        why: 'Plain form (止まる) + そうです is hearsay: “I heard …”. The appearance form would be 止まりそう.' },
      { q: 'What is the そう form of いい (looks good)?', o: ['いいそう', 'よいそう', 'いそう', 'よさそう'], a: 3,
        why: 'いい is special: よさそう. ない works the same way: なさそう.' },
      { q: 'Which sentence uses らしい to mean “typical of”?', o: ['今日は夏らしい暑い日だ。', '店は今日休みらしい。', '田中さんは結婚するらしい。', '電車が遅れているらしい。'], a: 0,
        why: 'Noun + らしい can mean “typical of”: 夏らしい = really summer-like. The others report hearsay.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new colleague asks about the office. Write three sentences: one with <b>そう</b> (what you can see), one with <b>ようだ / みたい</b> (a guess from clues) and one with <b>らしい</b> (something you heard).',
      hint: 'Look around: someone looks busy (そう); the meeting room light is on (ようだ); you heard about a new rule (らしい).',
      solution: '今日の部長は忙しそうですね。会議室の電気がついているから、会議をしているようです。来月から金曜日は早く帰れるらしいですよ。',
      lang: 'notes'
    }
  },
  'n4-kanji': {
    quiz: [
      { q: 'How is 電車 (train) read?', o: ['でんくるま', 'でんしゃ', 'いなずましゃ', 'てんしゃ'], a: 1,
        why: 'Compounds usually use on readings: 電 デン + 車 シャ = でんしゃ.' },
      { q: 'Which reading of 食 is used in 食べる?', o: ['ショク (on)', 'しょく (kun)', 'た (kun)', 'ジキ (on)'], a: 2,
        why: 'With okurigana the kun reading is used: た + べる. ショク appears in compounds such as 食事 (しょくじ).' },
      { q: 'In this lesson, which theme does 駅 belong to, and how many kanji does that theme have?', o: ['Things, food & travel · 20', 'Daily actions · 34', 'Work & study · 28', 'Town & directions · 40'], a: 3,
        why: '駅 is in “Town & directions”, the third theme, with 40 kanji (running total 120).' },
      { q: 'Which pair are opposites?', o: ['借・貸', '待・持', '体・休', '右・石'], a: 0,
        why: '借りる (borrow) and 貸す (lend) are opposites. The other pairs are look-alikes, a common source of mistakes.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Pick one theme from the lesson. Write five words that use its kanji, with their readings, and mark which reading (on or kun) each kanji uses.',
      hint: 'Mix compounds (two kanji, usually on) and verbs or adjectives with okurigana (usually kun).',
      solution: 'Town & directions: 東口 ひがしぐち (kun + kun) · 駅前 えきまえ (on + kun) · 図書館 としょかん (on) · 北海道 ほっかいどう (on) · 近い ちかい (kun + okurigana).',
      lang: 'notes'
    }
  }
});
