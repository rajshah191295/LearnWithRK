/* Japanese Listening Practice track: "Check yourself" quizzes and Try-it tasks for the Foundations lessons.
 * Every sentence and question is original, written for this track. Not JLPT material. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'three-passes': {
    quiz: [
      { q: 'What is your only job on the first pass of a new recording?', o: ['Write every word you hear', 'Catch a few anchor words and get the gist', 'Read the script while you listen', 'Look up every unknown word'], a: 1,
        why: 'Pass 1 is for the gist: where, who, what. Anchor words like いらっしゃいませ or 持ち帰り are enough. Details come in Pass 2, the script in Pass 3.' },
      { q: 'At the bakery, melon buns cost 250 yen and coffee 350 yen. The customer orders two buns and one coffee and pays with 1,000 yen. What change does she get?', o: ['250 yen', '100 yen', '150 yen', '350 yen'], a: 2,
        why: '250 × 2 + 350 = 850 yen, and 1,000 − 850 = 150 yen: 百五十円のお返しです.' },
      { q: 'The clerk asks 「店内でお召し上がりですか」. What is she asking?', o: ['Whether you will eat here', 'Whether you want a bag', 'Whether you have a point card', 'Whether you want it heated'], a: 0,
        why: '店内 is “inside the shop”, and お召し上がり is the polite word for eating or drinking. The answer here was 持ち帰りで (to take away).' },
      { q: 'Your numbers from Pass 2 do not add up. What is the best next step?', o: ['Ignore it; numbers are a small detail', 'Read the script at once', 'Give up on the recording', 'Listen again just for the numbers, then check the sum'], a: 3,
        why: 'A sum that does not work means one number was misheard. Play it once more with that single job before you open the script.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Pick any short Japanese clip (30–60 seconds: a shop scene, a vlog, a podcast intro). Do the three passes and write: (1) the gist in one line, (2) a memo of every number and name, (3) a list of the words you only noticed in the script.',
      hint: 'Do not pause in Pass 1. In Pass 2 pause as often as you like, but only write numbers, names and items. Keep the word list to the 3–5 most useful words.',
      solution: 'Example: (1) Gist: a customer orders lunch to take away. (2) Memo: 2 × お弁当, お茶 × 1, 1,280円, paid 1,500円, change 220円. (3) New words: 温めますか (shall I heat it?), お箸 (chopsticks), レシート (receipt).',
      lang: 'notes'
    }
  },
  'speed-shortcuts': {
    quiz: [
      { q: 'A friend says 「今テレビ見てる」. What is the full form of 見てる?', o: ['見ている', '見ておく', '見てしまう', '見てあげる'], a: 0,
        why: 'In 〜ている the い drops in speech: 見ている → 見てる. 〜ておく becomes 〜とく and 〜てしまう becomes 〜ちゃう.' },
      { q: 'You hear 「宿題、忘れちゃった」. What does the speaker mean?', o: ['I will forget the homework', 'I forgot the homework (oops)', 'I must not forget the homework', 'I left the homework on purpose'], a: 1,
        why: '〜ちゃう is the short form of 〜てしまう: the action is done, often with regret. 忘れてしまった → 忘れちゃった.' },
      { q: 'What is the full form of 「もう行かなきゃ」?', o: ['もう行かない', 'もう行ってしまう', 'もう行かなければならない', 'もう行っておく'], a: 2,
        why: 'なきゃ is the short form of なければ (ならない): “I have to go now”.' },
      { q: 'In the lesson, 何をしているのですか (11 beats) became 何してるんですか (9 beats) spoken at 8 beats a second. How long does the short version take?', o: ['About 2.2 seconds', 'About 1.4 seconds', 'About 0.9 seconds', 'About 1.1 seconds'], a: 3,
        why: '9 beats ÷ 8 beats a second ≈ 1.1 seconds, half the 2.2 seconds of the full form at a slow 5 beats a second.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write five polite sentences of your own, one for each short form (〜ている, 〜なければ, 〜てしまう, 〜ておく, 〜のです). Then write the casual version you would really hear from a friend, and read both aloud: slowly, then fast.',
      hint: 'Change only the grammar ending and drop particles like を where it sounds natural. Keep the meaning the same.',
      solution: '例: 今、音楽を聞いています → 今、音楽聞いてる / 明日早く起きなければなりません → 明日早く起きなきゃ / 傘を忘れてしまいました → 傘忘れちゃった / 飲み物を買っておきます → 飲み物買っとくね / どうしたのですか → どうしたんですか',
      lang: 'notes'
    }
  },
  'numbers-times': {
    quiz: [
      { q: 'How is 4時 (four o’clock) read?', o: ['しじ', 'よんじ', 'よじ', 'よっじ'], a: 2,
        why: 'Times use the fixed reading よじ. Likewise 7時 is しちじ and 9時 is くじ.' },
      { q: 'You hear 「ようかの午後はいかがですか」. Which date is it?', o: ['The 8th', 'The 4th', 'The 10th', 'The 14th'], a: 0,
        why: 'ようか (long vowel) is the 8th. The 4th is よっか, with a short stop, and the 14th is じゅうよっか.' },
      { q: 'The speaker says 「では、三時に…あ、すみません、四時半でもいいですか」. What time should you write?', o: ['3:00', '4:30', '3:30', 'Both 3:00 and 4:30'], a: 1,
        why: 'The speaker corrected the time halfway. The last number said, 四時半, is the one that counts.' },
      { q: 'A price is read いちまんにせんはっぴゃくえん. What is it in digits?', o: ['1,280 yen', '12,080 yen', '120,800 yen', '12,800 yen'], a: 3,
        why: '一万 (10,000) + 二千 (2,000) + 八百 (800) = 12,800 yen. Japanese counts in units of 万 (10,000).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write six short sentences with numbers (two times, two dates, two prices over 10,000 yen). Read each aloud, record yourself, and a day later play the recording and write only the digits. Did you get all six?',
      hint: 'Include at least one of the tricky ones: 4時, 7時, 9時, よっか / ようか, a price with 300, 600 or 800.',
      solution: '例: 会議は七時半からです (7:30) / 九時に駅で会いましょう (9:00) / 締め切りは四日です (4日) / 八日はお休みです (8日) / このカメラは三万八千円です (38,000円) / 家賃は六万三百円です (60,300円)',
      lang: 'notes'
    }
  }
});
