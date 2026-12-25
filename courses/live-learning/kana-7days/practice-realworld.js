/* Hiragana & Katakana in 7 Days track: "Check yourself" quizzes and Try-it tasks for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Shops, stations, companies and people are fictional; prices are example figures. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'kana-real-signs': {
    quiz: [
      { q: 'You need the exit. Which word do you look for?', o: ['いりぐち', 'のりば', 'でぐち', 'トイレ'], a: 2,
        why: 'でぐち (出口, deguchi) is exit. いりぐち is entrance and のりば is the boarding area.' },
      { q: 'A coffee is 400円 and a cheesecake 520円. What is the total?', o: ['820円', '920円', '1,020円', '900円'], a: 1,
        why: '400 + 520 = 920円.' },
      { q: 'A price tag says 税込. What does it mean?', o: ['Tax is included', 'Tax is added at the till', 'Tax-free for tourists', 'Cash only'], a: 0,
        why: '税込 (zeikomi) means tax is already in the price. 税抜 (zeinuki) means it is added at the till.' },
      { q: 'A café asks ホットですか、アイスですか. What are they asking?', o: ['Here or to take away?', 'Small or large?', 'Cash or card?', 'Hot or iced?'], a: 3,
        why: 'ホット (hotto) is hot and アイス (aisu) is iced.' }
    ],
    tryit: {
      task: '<b>Read a menu.</b> A fictional ramen shop lists: <b>ラーメン 900円, ギョーザ 400円, ライス 200円, ビール 550円</b>. Read each item, give the English, and work out the price of one ラーメン and one ギョーザ.',
      hint: 'Sound each item out slowly; ー is a long vowel.',
      solution: 'ラーメン = rāmen (ramen), ギョーザ = gyōza (dumplings), ライス = raisu (rice), ビール = bīru (beer). One ramen and one gyoza: 900 + 400 = 1,300円.',
      lang: 'notes'
    }
  },
  'kana-typing': {
    quiz: [
      { q: 'What do you type to get こんにちは?', o: ['konichiwa', 'konnichiwa', 'konnnichiha', 'konichiha'], a: 2,
        why: 'ん before a vowel or n needs nn, and the particle は is typed ha: ko-nn-ni-chi-ha.' },
      { q: 'How do you type the small っ in きって?', o: ['Double the next consonant: kitte', 'Type tsu: kitsute', 'Type q', 'Press F7'], a: 0,
        why: 'Doubling the consonant gives っ: k-i-t-t-e → きって. xtu or ltu gives a lone small っ.' },
      { q: 'On a phone flick keyboard, how do you get え from the あ key?', o: ['Tap', 'Flick up', 'Flick down', 'Flick right'], a: 3,
        why: 'Tap = あ, left = い, up = う, right = え, down = お.' },
      { q: 'How do you type the particle を?', o: ['o', 'wo', 'wa', 'xo'], a: 1,
        why: 'を is typed wo. Typing o gives お, which is wrong for the particle.' }
    ],
    tryit: {
      task: '<b>Plan your keystrokes.</b> Write the romaji keys you would type for <b>りょうかいです</b>, <b>きっぷ</b>, <b>コンビニ</b> and <b>ほんを かいます</b>.',
      hint: 'Long vowels are typed as kana (ou), っ is a doubled consonant, ん before n needs nn, を is wo.',
      solution: 'ryoukaidesu · kippu · konnbini, then F7 or pick the katakana · honnwokaimasu. A single n also works before most consonants (konbini), but nn is always safe for ん.',
      lang: 'notes'
    }
  },
  'kana-at-work': {
    quiz: [
      { q: 'How would Emma Clark usually write her name in katakana?', o: ['エマ・クラーク', 'エンマ・クラク', 'エマ・クラルク', 'イマ・カラーク'], a: 0,
        why: 'By sound: e-ma, ku-ra-ー-ku. The long ar takes ー and the dot ・ separates the two names.' },
      { q: 'A form has a field labelled ふりがな. What do you write?', o: ['Your name in English', 'Your reading in hiragana', 'Your reading in katakana', 'Nothing: it is optional'], a: 1,
        why: 'Match the script of the label: ふりがな in hiragana asks for hiragana; フリガナ asks for katakana.' },
      { q: 'Why do Japanese colleagues also fill in a reading field?', o: ['It is only for foreigners', 'For the post office', 'Kanji names can have several readings', 'To show their age'], a: 2,
        why: 'The same kanji can be read in different ways, so the reading removes guesswork, for example when sorting contacts.' },
      { q: 'Your name appears as デビッド on your card and デイビッド in HR. What should you do?', o: ['Leave it', 'Use whichever is shorter', 'Add a third spelling', 'Pick one spelling and fix the other'], a: 3,
        why: 'One spelling everywhere keeps records, email and search consistent.' }
    ],
    tryit: {
      task: '<b>Your own name.</b> Write your name in katakana by sound, split it into beats, and fill in a フリガナ field and a ふりがな field for it. Then write the question you would ask a colleague about their name.',
      hint: 'Add a vowel after each consonant (usually u, or o after t and d), use ー for long sounds and ・ between names.',
      solution: 'Example for a fictional “Ben Taylor”: ベン・テイラー (be-n · te-i-ra-ー). フリガナ: ベン テイラー. ふりがな: べん ていらー. Question: お名前はカタカナでどう書きますか (How do you write your name in katakana?).',
      lang: 'notes'
    }
  }
});
