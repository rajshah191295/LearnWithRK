/* Kanji Builder track: "Check yourself" quizzes and Try-it tasks for the Advanced lessons.
 * Every question and example is original, written for this track. Names and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'kb-compounds': {
    quiz: [
      { q: 'Which pattern is 登山 (mountain climbing)?', o: ['Similar meanings', 'Opposites', 'Action + object', 'Describer + thing'], a: 2,
        why: '登 (climb) + 山 (mountain): the action comes first, then what it acts on.' },
      { q: 'A sign says 無料. What does it mean?', o: ['Free of charge', 'No entry', 'Closed', 'Expensive'], a: 0,
        why: '無 (without) + 料 (fee): no charge. A negative-first compound.' },
      { q: 'How is 学校 read?', o: ['がくこう', 'がっこう', 'まなびこう', 'がくこ'], a: 1,
        why: 'がく + こう: the く turns into a small っ where the kanji meet.' },
      { q: 'Which compound joins two opposites?', o: ['森林', '青空', '読書', '売買'], a: 3,
        why: '売 (sell) + 買 (buy) = trading. 森林 is similar meanings, 青空 describer + thing, 読書 action + object.' }
    ],
    tryit: {
      task: '<b>Guess from the parts.</b> Name the pattern and guess the meaning: <b>未定</b>, <b>開店</b>, <b>大雨</b>, <b>前後</b>.',
      hint: 'Five patterns: similar, opposite, describer + thing, action + object, negative first.',
      solution: '未定: negative first, not yet decided (undecided). 開店: action + object, opening a shop. 大雨: describer + thing, heavy rain. 前後: opposites, front and back, or “around” a number.',
      lang: 'notes'
    }
  },
  'kb-lookalikes': {
    quiz: [
      { q: 'Which kanji means “end” (as in 週末, weekend)?', o: ['未', '末', '本', '木'], a: 1,
        why: '末 has the long top line: the line reaches the far ends. 未 (short top line) means not yet.' },
      { q: 'A dot at the top right of 大 makes…', o: ['太 (thick)', '天 (sky)', '夫 (husband)', '犬 (dog)'], a: 3,
        why: 'The dot at the top right is the dog’s ear: 犬. A dot inside at the bottom makes 太.' },
      { q: 'Which kanji goes on a door marked “entrance”?', o: ['入口', '人口', '出口', '八口'], a: 0,
        why: '入口 (いりぐち) is entrance. 人口 (じんこう) means population.' },
      { q: 'What is the best way to stop mixing up a look-alike pair?', o: ['Copy each kanji 30 times', 'Study them on different days', 'Put them side by side, name the one difference, hook it', 'Only learn one of them'], a: 2,
        why: 'Name the single difference out loud, give it a hook, and learn each inside a word.' }
    ],
    tryit: {
      task: '<b>Spot the slip.</b> A colleague’s email says 「週未の会議は土曜日です。人口でお待ちしています。」 Find the two wrong kanji and fix them.',
      hint: 'One is the end of the week; one is a place you go in through.',
      solution: '週未 → 週末 (end of the week needs 末, long top line). 人口 → 入口 (an entrance needs 入). Fixed: 週末の会議は土曜日です。入口でお待ちしています。',
      lang: 'notes'
    }
  },
  'kb-review': {
    quiz: [
      { q: 'With gaps of 1, 3, 7, 14 and 30 days, on which days after learning do the reviews fall?', o: ['1, 3, 7, 14, 30', '1, 4, 11, 25, 55', '1, 2, 3, 4, 5', '7, 14, 21, 28, 35'], a: 1,
        why: 'Add the gaps up: 1, 1+3 = 4, 4+7 = 11, 11+14 = 25, 25+30 = 55.' },
      { q: 'You learn 10 new kanji a day, each reviewed 5 times. About how many reviews a day once it settles?', o: ['10', '25', '100', '50'], a: 3,
        why: '10 new a day × 5 reviews each = about 50 reviews a day, if you pass them.' },
      { q: 'You miss a review. What does the lesson suggest?', o: ['Go back to a 1-day gap and climb again', 'Delete the card', 'Wait 30 days', 'Mark it as passed anyway'], a: 0,
        why: 'A miss restarts the climb: 1, 3, 7, 14 days.' },
      { q: 'Which review builds memory best?', o: ['Re-reading your list', 'Looking at the kanji and thinking “I know that”', 'Seeing the meaning and writing the kanji from memory, then checking', 'Copying the kanji'], a: 2,
        why: 'Recall (producing it from memory) is harder than recognising, and that effort builds the memory.' }
    ],
    tryit: {
      task: '<b>Plan a schedule.</b> Mika learns 鳴 on Monday (day 0). Using gaps of 1, 3, 7 and 14 days, list her first four review days. She misses the day-4 review: when does it come back, and when after that?',
      hint: 'Add the gaps to get the days. After a miss, restart with a 1-day gap, then 3, 7, 14.',
      solution: 'Reviews on days 1, 4, 11 and 25. After missing day 4: day 5 (gap 1), then day 8 (gap 3), day 15 (gap 7) and day 29 (gap 14).',
      lang: 'notes'
    }
  }
});
