/* JLPT N4 (original) track: "Check yourself" quizzes and Try-it tasks for the Foundations lessons.
 * Unofficial practice: every sentence and question is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n4-plain-forms': {
    quiz: [
      { q: 'What is the plain negative (ない form) of 帰る (kaeru, go home)?', o: ['帰ない', '帰らない', '帰れない', '帰りない'], a: 1,
        why: '帰る looks like Group 2 but is Group 1, so る → ら + ない: 帰らない. 帰れない is the potential negative (“can’t go home”).' },
      { q: 'Which た form is correct?', o: ['行く → 行いた', '話す → 話いた', '飲む → 飲んだ', '待つ → 待んだ'], a: 2,
        why: 'む, ぶ and ぬ become んだ: 飲んだ. 行く is the exception (行った), す becomes した (話した) and つ becomes った (待った).' },
      { q: '「今日は時間が＿＿。」 (I don’t have time today, casual) — what fills the gap?', o: ['あらない', 'ないない', 'ありない', 'ない'], a: 3,
        why: 'The plain negative of ある is simply ない: 時間がない.' },
      { q: 'What is the past negative of 来る (kuru, come)?', o: ['来なかった (こなかった)', '来ないた (こないた)', '来なかった (きなかった)', '来ませんだった'], a: 0,
        why: '来る → 来ない (こない) → ない becomes なかった: 来なかった, read こなかった.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your friend texts 「週末、何した？」. Write a three-line casual reply using a <b>た form</b>, a <b>なかった</b> form and a <b>dictionary form</b> (a plan for next weekend).',
      hint: 'Pick one thing you did (た), one thing you planned but did not do (なかった) and one plan (dictionary form). Keep every verb plain.',
      solution: '土曜日は友だちと買い物に行った。日曜日は勉強するつもりだったけど、しなかった。来週は図書館で勉強する。 — Saturday I went shopping with a friend. I meant to study on Sunday but didn’t. Next week I’ll study at the library.',
      lang: 'notes'
    }
  },
  'n4-casual-polite': {
    quiz: [
      { q: 'You ask a close friend if they are free tomorrow. Which is most natural?', o: ['明日、ひまですか。', '明日、ひまだ？', '明日、ひま？', '明日、ひまだか？'], a: 2,
        why: 'Casual questions drop か and, after nouns and な-adjectives, drop だ too: ひま？' },
      { q: 'What is the casual form of 行きませんでした?', o: ['行かなかった', '行かない', '行かなかったです', '行きなかった'], a: 0,
        why: 'ませんでした (polite past negative) ↔ なかった (plain past negative): 行かなかった.' },
      { q: 'Which sentence is correct polite Japanese?', o: ['明日は雨が降りますと思います。', '明日は雨が降ると思います。', '明日は雨が降るだと思います。', '明日は雨が降るですと思います。'], a: 1,
        why: 'The part before と思います stays plain; politeness is shown only at the end: 降ると思います.' },
      { q: 'Who would you normally speak to in casual style?', o: ['A customer in your shop', 'Your manager at a meeting', 'A stranger asking for directions', 'Your younger brother'], a: 3,
        why: 'Casual style is for friends, family and younger people. Customers, managers and strangers get polite style.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the same short message twice: once to a friend and once to your team leader. The message: you can’t come to Friday’s dinner because you have work, and you’d like to go next time.',
      hint: 'Keep the content the same. Change only the endings: plain forms for the friend, です・ます for the leader.',
      solution: 'Friend: 金曜日の食事、行けない。仕事があるから。また今度行きたい！ / Leader: 金曜日の食事ですが、仕事があるので行けません。また今度、ぜひ行きたいです。',
      lang: 'notes'
    }
  },
  'n4-potential': {
    quiz: [
      { q: 'What is the potential form of 話す (hanasu, speak)?', o: ['話られる', '話せる', '話させる', '話しられる'], a: 1,
        why: 'Group 1: the last u-sound moves to the e-sound and adds る: す → せ + る = 話せる. 話させる is causative.' },
      { q: '「納豆が＿＿か。」 (Can you eat natto?) — which form fits?', o: ['食べれます', '食べさせます', '食べます', '食べられます'], a: 3,
        why: 'Group 2 potential is る → られる: 食べられます. 食べれます is the casual ら抜き form, not the test answer.' },
      { q: 'What is the potential form of 来る?', o: ['来られる (こられる)', '来れる (きれる)', '来られる (きられる)', 'できる'], a: 0,
        why: '来る → 来られる, read こられる. できる is the potential of する.' },
      { q: 'Which sentence uses the standard particle?', o: ['私は日本語を話せる人を探しています。', '私はピアノが弾けます。', '私はピアノに弾けます。', '私はピアノで弾けます。'], a: 1,
        why: 'With the potential form the object usually takes が: ピアノが弾けます. を is heard but が is the standard choice; に and で are wrong here.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are filling in a part-time job form. Write three lines about what you <b>can</b> and <b>can’t</b> do: one Group 1 verb, one Group 2 verb and one する verb.',
      hint: 'Use 〜が + potential form. Check that each verb uses its group’s rule: e-sound + る, られる, できる.',
      solution: '日本語が少し話せます。朝早く起きられます。でも、車の運転はできません。 — I can speak a little Japanese. I can get up early. But I can’t drive.',
      lang: 'notes'
    }
  },
  'n4-experience': {
    quiz: [
      { q: 'How do you say “I have never been to Okinawa”?', o: ['沖縄に行くことがありません。', '沖縄に行ったことがありません。', '沖縄に行かなかったことがあります。', '沖縄に行ったことがあります。'], a: 1,
        why: 'Experience uses the た form + ことがない / ありません: 行ったことがありません. 行くことがありません means “I never (usually) go”.' },
      { q: 'Which sentence is <b>unnatural</b>?', o: ['富士山に登ったことがあります。', '先週、映画を見ました。', '昨日、ラーメンを食べたことがあります。', '日本の着物を着たことがありません。'], a: 2,
        why: '昨日 is a set time, so use the plain past: 昨日、ラーメンを食べました。' },
      { q: 'What does 「朝ご飯を食べないことがある」 mean?', o: ['I sometimes skip breakfast.', 'I have never eaten breakfast.', 'I have skipped breakfast once.', 'I don’t eat breakfast any more.'], a: 0,
        why: 'Dictionary / ない form + ことがある means “sometimes”. Only the た form + ことがある means experience.' },
      { q: 'Your colleague asks 「すき焼きを食べたことがありますか。」 You have eaten it many times. Which reply fits best?', o: ['はい、食べることがあります。', 'いいえ、まだです。', 'はい、何度もあります。', 'はい、一度もありません。'], a: 2,
        why: 'Answer with あります and a count: 何度もあります. 一度も goes with a negative.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> At a team lunch, write three questions you could ask a new colleague with 〜たことがありますか, and your own short answer to each.',
      hint: 'Choose things worth telling: places, foods, events. Answer with あります / ありません plus 一度, 何度も or まだ.',
      solution: '①京都に行ったことがありますか。— はい、二回あります。 ②お好み焼きを作ったことがありますか。— いいえ、まだありません。 ③日本の祭りを見たことがありますか。— はい、何度もあります。',
      lang: 'notes'
    }
  }
});
