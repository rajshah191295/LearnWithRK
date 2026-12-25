/* JLPT N5 (original) track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * All questions and dialogues are original practice, not JLPT items. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n5-shopping': {
    quiz: [
      { q: 'The clerk is holding a cup. You want to ask its price. What do you say?', o: ['これは いくらですか。', 'あれは いくらですか。', 'それは いくらですか。', 'どれは いくらですか。'], a: 2,
        why: 'The cup is near the listener (the clerk), so it is それ.' },
      { q: 'How do you say “that bag over there, please”?', o: ['あの かばんを ください。', 'あれ かばんを ください。', 'あの かばんで ください。', 'その かばんが ください。'], a: 0,
        why: 'Before a noun, use あの; the thing you want takes を before ください.' },
      { q: 'Two notebooks at 180円 and a pen at 150円. The clerk says ぜんぶで…?', o: ['330円', '480円', '510円', '540円'], a: 2,
        why: '2 × 180 + 150 = 510円: ごひゃくじゅうえん.' },
      { q: 'The clerk asks ふくろは いりますか. You don’t need one. Best answer?', o: ['はい、いります。', 'いいえ、だいじょうぶです。', 'ふくろを ください。', 'いらっしゃいませ。'], a: 1,
        why: 'いいえ、だいじょうぶです is a soft, polite “no, thank you”.' }
    ],
    tryit: {
      task: '<b>Buy a gift.</b> At a fictional shop, write the customer’s lines: ask the price of a cup the clerk is holding (1,200円), buy it, refuse a bag, and ask to pay by card.',
      hint: 'The cup is near the clerk → それ. Then それを ください, いいえ、だいじょうぶです and カードで いいですか.',
      solution: 'すみません、それは いくらですか。 — 1,200円です。\nじゃ、それを ください。\n(ふくろは いりますか。) いいえ、だいじょうぶです。\nカードで いいですか。',
      lang: 'notes'
    }
  },
  'n5-directions': {
    quiz: [
      { q: 'What does まっすぐ いってください mean?', o: ['Please turn left.', 'Please go straight on.', 'Please wait here.', 'Please go back.'], a: 1,
        why: 'まっすぐ = straight; いってください = please go.' },
      { q: 'How do you say “Turn left at the corner”?', o: ['かどを ひだりに まがってください。', 'かどで みぎに まがってください。', 'かどを ひだりを まがってください。', 'ひだりの かどに います。'], a: 0,
        why: 'The corner you pass takes を, the direction takes に: かどを ひだりに まがってください.' },
      { q: 'You are told あるいて 10ぷんぐらいです. What does it mean?', o: ['It is 10 minutes by bus.', 'It closes in 10 minutes.', 'It is about 10 minutes on foot.', 'Walk for 10 metres.'], a: 2,
        why: 'あるいて = on foot (walking), ぐらい = about.' },
      { q: 'Why repeat みぎですね after the directions?', o: ['It is rude not to.', 'To end the talk.', 'To ask a new question.', 'To check you understood the key word.'], a: 3,
        why: '〜ですね asks for confirmation; repeating the key word is a normal, polite check.' }
    ],
    tryit: {
      task: '<b>Give directions.</b> A visitor asks you where the library (としょかん) is. It is straight on, then left at the second corner (ふたつめの かど), in front of the park. Write your answer.',
      hint: 'Use まっすぐ いってください, 〜を ひだりに まがってください and 〜の まえです.',
      solution: 'としょかんですか。この みちを まっすぐ いってください。ふたつめの かどを ひだりに まがってください。こうえんの まえです。',
      lang: 'notes'
    }
  },
  'n5-restaurant': {
    quiz: [
      { q: 'The waiter asks なんめいさまですか. You are three. You answer…', o: ['みっつです。', 'さんにんです。', 'さんまいです。', 'さんぼんです。'], a: 1,
        why: 'People take the 人 counter: ひとり, ふたり, さんにん.' },
      { q: 'Which phrase do you say BEFORE eating?', o: ['ごちそうさまでした', 'おかいけい', 'いただきます', 'いらっしゃいませ'], a: 2,
        why: 'いただきます before the meal; ごちそうさまでした after it.' },
      { q: 'Curry 850円 and ramen 750円. What is the bill?', o: ['1,500円', '1,550円', '1,650円', '1,600円'], a: 3,
        why: '850 + 750 = 1,600円: せんろっぴゃくえん.' },
      { q: 'How do you order “one salad and two coffees”?', o: ['サラダを ひとつと コーヒーを ふたつ おねがいします。', 'サラダが ひとりと コーヒーが ふたり です。', 'サラダと コーヒーを みっつ います。', 'サラダを いちまい コーヒーを にほん ください。'], a: 0,
        why: 'Item を + number (つ counter) + おねがいします, joining items with と.' }
    ],
    tryit: {
      task: '<b>Dinner for two.</b> Write the guest’s lines from the door to leaving: number of people, an order of two dishes from the lesson menu, water, the bill, and thanks.',
      hint: 'ふたりです → 〜を ひとつと 〜を ひとつ おねがいします → みずを ください → おかいけい おねがいします → ごちそうさまでした.',
      solution: 'ふたりです。\nすみません。サラダを ひとつと カレーを ひとつ おねがいします。\nみずを ください。\n(いただきます。)\nすみません、おかいけい おねがいします。 (400 + 850 = 1,250円)\nごちそうさまでした。',
      lang: 'notes'
    }
  },
  'n5-work-intro': {
    quiz: [
      { q: 'Which line is the humble way to give your name at work?', o: ['〜さんです。', '〜と もうします。', '〜と いいますか。', '〜が います。'], a: 1,
        why: '〜と もうします is the humble “my name is …”. Never put さん on your own name.' },
      { q: 'Your manager says こちらは キムさんです. What does こちら mean here?', o: ['this person (polite)', 'this way', 'here', 'this company'], a: 0,
        why: 'こちら politely points at a person when introducing them.' },
      { q: 'What is a good modest line to add?', o: ['にほんごは じょうずです。', 'にほんごは ぜんぜん だめです！', 'にほんごは まだ すこしです。', 'にほんごは かんたんです。'], a: 2,
        why: 'まだ すこしです (“still only a little”) is modest without sounding negative.' },
      { q: 'How should you handle a business card you receive?', o: ['Put it straight in your pocket.', 'Take it with one hand and fold it.', 'Write notes on it during the meeting.', 'Take it with both hands, read it, and keep it on the table.'], a: 3,
        why: 'Cards are treated with care: both hands, read it, keep it in view during the meeting.' }
    ],
    tryit: {
      task: '<b>Your first morning.</b> Write your own six-part self-introduction for a new team in Japan (greeting, name, from, job, modest line, closing), then one answer to しゅみは なんですか.',
      hint: 'はじめまして → 〜と もうします → 〜から きました → 〜の しごとを しています → にほんごは まだ すこしです → どうぞ よろしく おねがいします.',
      solution: 'はじめまして。\nアレックス・チェンと もうします。\nシンガポールから きました。\nデータの しごとを しています。\nにほんごは まだ すこしです。\nどうぞ よろしく おねがいします。\n(しゅみは なんですか。) — りょうりです。 (Cooking.)',
      lang: 'notes'
    }
  }
});
