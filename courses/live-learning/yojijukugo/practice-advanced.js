/* Idioms & Yojijukugo track: "Check yourself" quizzes and Try-it tasks for the Advanced lessons.
 * Every question, sentence and model answer is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'yj-nuance': {
    quiz: [
      { q: 'A colleague says 「彼女は八方美人だ。」 What is she saying?', o: ['She is beautiful from every angle', 'She tries to please everyone and has no clear position', 'She is very fair to everyone', 'She is very flexible'], a: 1,
        why: '八方美人 is a criticism of a people-pleaser, even though it contains 美人 (beauty).' },
      { q: 'Which idiom is clear praise and safe in a performance review?', o: ['臨機応変', '優柔不断', '我田引水', '八方美人'], a: 0,
        why: '臨機応変 (adapting flexibly) is praise. The other three criticise.' },
      { q: 'A manager starts with 「単刀直入に言うと…」. What should you expect?', o: ['A long, polite introduction', 'A joke', 'A direct, possibly blunt message', 'A compliment only'], a: 2,
        why: '単刀直入に言うと signals that the speaker will get straight to the point.' },
      { q: 'How would you describe an indecisive client politely?', o: ['優柔不断な方ですね。', '八方美人な方ですね。', '我田引水な方ですね。', '慎重な方ですね。'], a: 3,
        why: 'Describe the good side of the trait: 慎重 (careful). Criticism idioms about a client are risky.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are writing feedback for a team member, Yuta Sato, who adapts well in emergencies but takes too long to decide. Write two polite sentences: one with a praise idiom, and one that describes the weakness <b>without</b> a criticism idiom.',
      hint: 'Use 臨機応変 for the praise. For the weakness, describe the behaviour and a next step instead of saying 優柔不断.',
      solution: '佐藤さんは、障害対応で臨機応変に動いてくれて、とても助かりました。今後は、判断にかかる時間を少し短くできると、さらに良くなると思います。 — Yuta adapted flexibly during the outage, which helped a lot. Going forward, deciding a little faster would make his work even better.',
      lang: 'notes'
    }
  },
  'yj-slips': {
    quiz: [
      { q: 'Which spelling is correct?', o: ['絶対絶命', '絶体絶命', '絶対絶明', '絶体絶明'], a: 1,
        why: 'The idiom uses 体 (body): 絶体絶命. 絶対 is a common word, so people type it by habit.' },
      { q: 'Which spelling of “a very narrow escape” is correct?', o: ['危機一発', '危機一八', '危機一髪', '危期一髪'], a: 2,
        why: '髪 (a hair): danger a hair’s breadth away. 一発 (one shot) is the common slip.' },
      { q: 'Why is 五里夢中 wrong?', o: ['The idiom is about fog (霧), not dreams (夢)', '五 should be 午', '里 should be 理', 'It is actually correct'], a: 0,
        why: '五里霧中 means being lost in a fog five ri wide. 夢中 (absorbed) is a different word with the same sound.' },
      { q: 'What is the safest choice in a formal report when you mean “to clear my name”?', o: ['汚名挽回', '名誉返上', '汚名名誉', '汚名返上'], a: 3,
        why: '汚名返上 (clear your name) or 名誉挽回 (win back honour). 汚名挽回 is often flagged as a mix of the two.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Proofread this line from a colleague’s slide and correct every idiom slip: 「前回は絶対絶命でしたが、危機一発で間に合いました。今は五里夢中ではありません。」',
      hint: 'Check one kanji in each idiom: 対 or 体? 発 or 髪? 夢 or 霧?',
      solution: '前回は絶体絶命でしたが、危機一髪で間に合いました。今は五里霧中ではありません。 — Three fixes: 対 → 体, 発 → 髪, 夢 → 霧. Last time we were in a desperate spot but made it by a hair; now we are no longer lost.',
      lang: 'notes'
    }
  },
  'yj-proverbs': {
    quiz: [
      { q: 'Which four-kanji idiom carries the same idea as 七転び八起き?', o: ['七転八起', '十中八九', '四苦八苦', '一長一短'], a: 0,
        why: '七転八起 is the four-kanji form: fall seven times, get up eight.' },
      { q: 'Your junior wants to skip testing to finish faster. Which proverb fits your advice?', o: ['猿も木から落ちる', '雨降って地固まる', '急がば回れ', '塵も積もれば山となる'], a: 2,
        why: '急がば回れ: if you are in a hurry, take the safe, longer road. Skipping tests usually costs more time later.' },
      { q: 'When is 雨降って地固まる most natural?', o: ['In the middle of a heated argument', 'Before a project starts', 'When it is raining', 'After a conflict has been resolved and the team is closer'], a: 3,
        why: 'It means things settle stronger after trouble, so it fits once the conflict is over.' },
      { q: 'Why is 「部長、猿も木から落ちるですね」 risky?', o: ['It has a grammar mistake only', 'It compares your manager to a monkey', 'The proverb means “you are lazy”', 'Proverbs are never used at work'], a: 1,
        why: 'The meaning (even experts slip) is kind, but the picture compares the senior to a monkey. Say the idea in plain words instead.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A friend is discouraged because their Japanese is improving slowly. Write a short, warm message (two or three sentences) using <b>石の上にも三年</b> or <b>塵も積もれば山となる</b>, plus one plain-language sentence of encouragement.',
      hint: 'Pick the proverb that matches “small daily effort adds up” or “keep going and it pays off”, then add something concrete they can do.',
      solution: '毎日十分でも、塵も積もれば山となるよ。石の上にも三年、続けていれば必ず上手になる。今日は好きな歌の歌詞を一つ読んでみたら？ — Even ten minutes a day adds up. Keep going and you will definitely improve. Why not read the lyrics of one favourite song today?',
      lang: 'notes'
    }
  }
});
