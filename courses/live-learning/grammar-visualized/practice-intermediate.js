/* Japanese Grammar Visualized track: "Check yourself" quizzes and Try-it tasks for the Intermediate lessons.
 * Every sentence and question is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gv-vowel-rows': {
    quiz: [
      { q: 'What is the ない form of 待つ (matsu, wait)?', o: ['待ちない', '待てない', '待たない', '待とない'], a: 2,
        why: 'Move つ to the a-row (た) and add ない: 待たない. 待てない is the potential negative (cannot wait).' },
      { q: 'Which row carries ます in a Group 1 verb?', o: ['the i-row: 飲みます', 'the a-row: 飲まます', 'the e-row: 飲めます', 'the u-row: 飲むます'], a: 0,
        why: 'The i-row + ます: 飲みます, 書きます, 話します. 飲めます means “can drink”.' },
      { q: 'What is the ない form of 買う (kau, buy)?', o: ['買あない', '買かない', '買えない', '買わない'], a: 3,
        why: 'Verbs ending in う use わ on the a-row: 買わない. 買えない is “cannot buy”.' },
      { q: 'What is the volitional (let’s) form of 来る?', o: ['きよう', 'くろう', 'こよう', 'こう'], a: 2,
        why: '来る is irregular: 来よう, read こよう. Compare 来ない (こない), 来ます (きます), 来れば (くれば).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Take the Group 1 verb 読む (yomu, read) and write its five forms: ない, ます, dictionary, ば and volitional. Then use two of them in sentences.',
      hint: '読む lives in the ま column: ま み む め も. Add ない, ます, nothing, ば and う.',
      solution: '読まない · 読みます · 読む · 読めば · 読もう. 時間があれば、この本を読もう。 / 私は漫画を読まない。 — If I have time, let’s read this book. / I don’t read manga.',
      lang: 'notes'
    }
  },
  'gv-te-form': {
    quiz: [
      { q: 'What is the て form of 泳ぐ (oyogu, swim)?', o: ['泳いて', '泳って', '泳んで', '泳いで'], a: 3,
        why: 'ぐ becomes いで, the voiced partner of く → いて.' },
      { q: 'Which て form is correct?', o: ['行く → 行って', '行く → 行いて', '話す → 話いて', '遊ぶ → 遊って'], a: 0,
        why: '行く is the one exception: 行って. 話す → 話して, 遊ぶ → 遊んで.' },
      { q: '起きて、シャワーを浴びて、出かけた。 When did the getting up happen?', o: ['Now', 'In the past', 'In the future', 'It is unclear'], a: 1,
        why: 'The tense sits on the last verb (出かけた, past) and covers the whole chain.' },
      { q: 'If the て form of 読む is 読んで, what is its plain past?', o: ['読んた', '読みた', '読んだ', '読った'], a: 2,
        why: 'The た form uses the same sound change: んで → んだ.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short message to a new colleague explaining three steps to book a meeting room, linked with て forms and ending with 〜てください.',
      hint: 'Choose three verbs (open the page, choose a room, press the button) and put the first two in the て form.',
      solution: '予約ページを開いて、空いている部屋を選んで、「予約」ボタンを押してください。 — Open the booking page, choose a free room, and press the “Book” button.',
      lang: 'notes'
    }
  },
  'gv-teiru': {
    quiz: [
      { q: 'What does 窓が開いている mean?', o: ['Someone is opening the window right now', 'The window will open soon', 'The window is open', 'The window was never opened'], a: 2,
        why: '開く is a change verb, so ている shows the resulting state: it is open.' },
      { q: 'How do you say “I haven’t eaten yet”?', o: ['まだ食べない。', 'まだ食べていない。', 'もう食べていない。', 'まだ食べなかった。'], a: 1,
        why: 'Not yet = まだ + 〜ていない. まだ食べない sounds like “I won’t eat yet”.' },
      { q: 'Which means “I don’t know”?', o: ['知っていない', '知らない', '知りない', '知ってない'], a: 1,
        why: 'The positive is 知っている, but the negative is the plain 知らない (polite: 知りません).' },
      { q: '兄は結婚しています。 What does it say?', o: ['My brother is married', 'My brother is getting married now', 'My brother will get married', 'My brother was married once'], a: 0,
        why: '結婚する is a change verb: ている shows the state after the wedding.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your manager messages 「今、何をしていますか。」. Reply with one action in progress, one result state, and one thing you have not done yet.',
      hint: 'Use an action verb + ている, a change verb + ている (for example 終わっている), and まだ 〜ていません.',
      solution: '今、お客様への提案資料を作っています。デザインはもう終わっています。でも、数字の確認はまだしていません。 — I am making the proposal for the client now. The design is already finished. But I haven’t checked the numbers yet.',
      lang: 'notes'
    }
  }
});
