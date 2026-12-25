/* JLPT N5 (original) track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * All questions are original practice, not JLPT items. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n5-te-form': {
    quiz: [
      { q: 'What is the て-form of のむ (drink)?', o: ['のみて', 'のって', 'のいて', 'のんで'], a: 3,
        why: 'む, ぶ and ぬ become んで: のむ → のんで.' },
      { q: 'What is the て-form of いく (go)?', o: ['いって', 'いいて', 'いきて', 'いんで'], a: 0,
        why: 'いく is the exception among く-verbs: いって, not いいて.' },
      { q: 'Which sentence is a polite request: “Please open the window”?', o: ['まどを あけます。', 'まどを あけてください。', 'まどを あけたいです。', 'まどを あけました。'], a: 1,
        why: 'て-form + ください makes a polite request. あける is a る-verb: あけて.' },
      { q: 'In あさ おきて、ごはんを たべました, when did the getting up happen?', o: ['Now', 'Tomorrow', 'In the past, like the eating', 'It is unclear'], a: 2,
        why: 'Only the last verb shows tense; たべました is past, so the whole chain is past.' }
    ],
    tryit: {
      task: '<b>Give instructions.</b> A new colleague is visiting your office. Write three polite requests: wait here, write your name, and take (とる) this card.',
      hint: 'まつ → まって, かく → かいて, とる (う-verb ending in る) → とって. Add ください.',
      solution: 'ここで まってください。 (Please wait here.)\nここに なまえを かいてください。 (Please write your name here.)\nこの カードを とってください。 (Please take this card.)',
      lang: 'notes'
    }
  },
  'n5-tai': {
    quiz: [
      { q: 'How do you say “I want to eat sushi”?', o: ['すしを たべたいます。', 'すしが たべたいです。', 'すしを たべたです。', 'すしが ほしいます。'], a: 1,
        why: 'ます stem たべ + たい + です. The object can take が or を.' },
      { q: 'What is “I didn’t want to go”?', o: ['いきたくなかったです', 'いきたいじゃありませんでした', 'いきたかったです', 'いきませんでしたい'], a: 0,
        why: 'たい bends like an い-adjective: たい → たくなかった + です.' },
      { q: 'How do you say “I want a new bag” (a thing)?', o: ['あたらしい かばんを たいです。', 'あたらしい かばんが したいです。', 'あたらしい かばんが ほしいです。', 'あたらしい かばんを ほしいます。'], a: 2,
        why: 'For a thing, use N が ほしいです. たい attaches to verbs.' },
      { q: 'Who should you NOT ask 〜たいですか (“do you want to …?”)?', o: ['A close friend', 'A classmate', 'A younger sibling', 'Your company president'], a: 3,
        why: 'Asking a superior about their wishes with たい sounds too direct; use it with friends.' }
    ],
    tryit: {
      task: '<b>Holiday plans.</b> Write three sentences: a place you want to go, something you want to eat there, and something you do not want to do.',
      hint: 'Use へ/に いきたいです, を/が たべたいです, and 〜たくないです.',
      solution: 'ほっかいどうへ いきたいです。 (I want to go to Hokkaido.)\nおいしい ラーメンが たべたいです。 (I want to eat good ramen.)\nホテルで しごとを したくないです。 (I don’t want to work at the hotel.)',
      lang: 'notes'
    }
  },
  'n5-exist': {
    quiz: [
      { q: 'こうえんに こどもが（　）。 “There are children in the park.”', o: ['あります', 'です', 'います', 'いきます'], a: 2,
        why: 'Children are people, so the existence verb is います.' },
      { q: 'Which particle marks the place where something exists?', o: ['で', 'に', 'を', 'へ'], a: 1,
        why: 'Existence takes に: へやに あります. で is for the place of an action.' },
      { q: 'How do you say “The key is under the bag”?', o: ['かぎは かばんの したに あります。', 'かぎは かばん したに います。', 'かぎが かばんで あります。', 'かぎは かばんの うえに います。'], a: 0,
        why: 'Thing は place に あります; positions join with の: かばんの した. A key is a thing → あります.' },
      { q: 'What does つくえの となりに いすが あります mean?', o: ['There is a chair on the desk.', 'There is a chair behind the desk.', 'There is a desk next to the chair.', 'There is a chair next to the desk.'], a: 3,
        why: 'The marked place is つくえの となり, “next to the desk”; the thing that exists is いす (chair).' }
    ],
    tryit: {
      task: '<b>Describe a room.</b> Write four sentences about your room: one thing on the desk, one thing under the bed (ベッド), a person or pet in the room, and something that is not there.',
      hint: 'Place に N が あります/います; position words with の; ありません/いません for what is missing.',
      solution: 'つくえの うえに パソコンが あります。\nベッドの したに はこが あります。\nへやに ねこが います。\nへやに テレビは ありません。',
      lang: 'notes'
    }
  },
  'n5-kanji': {
    quiz: [
      { q: 'How is 一日 read when it means “the 1st of the month”?', o: ['いちにち', 'ついたち', 'ひとひ', 'いちび'], a: 1,
        why: 'The 1st of a month is ついたち. いちにち means “one day” (a duration).' },
      { q: 'Which day is 水曜日?', o: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], a: 2,
        why: '月 Monday, 火 Tuesday, 水 Wednesday (すいようび), 木 Thursday.' },
      { q: 'How is 三人 read?', o: ['さんにん', 'みっひと', 'さんじん', 'みつにん'], a: 0,
        why: 'Counting people uses the on reading ニン: さんにん. 一人 and 二人 are special: ひとり, ふたり.' },
      { q: 'A price tag says 八千円. How much is it?', o: ['800 yen', '80,000 yen', '8,000 yen', '18,000 yen'], a: 2,
        why: '八 = 8, 千 = 1,000, 円 = yen: 8,000 yen, read はっせんえん.' }
    ],
    tryit: {
      task: '<b>Read a notice.</b> Read this original club notice and answer when and how much: 「日本語クラブ：十月三日（土）十時から。会費：五百円。先生と学生、だれでもどうぞ。」',
      hint: '十月 = October, 三日 = the 3rd (みっか), 土 = Saturday, 十時 = 10 o’clock, 五百円 = 500 yen.',
      solution: 'When: Saturday 3 October (じゅうがつ みっか), from 10:00 (じゅうじ).\nFee: 500 yen (ごひゃくえん).\nWho: teachers and students, anyone is welcome.',
      lang: 'notes'
    }
  }
});
