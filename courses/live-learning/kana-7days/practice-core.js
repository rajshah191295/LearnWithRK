/* Hiragana & Katakana in 7 Days track: "Check yourself" quizzes and Try-it tasks for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. Every word is original. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'kana-two-scripts': {
    quiz: [
      { q: 'In 私はコーヒーを飲みます, which part is written in katakana?', o: ['私', 'は and を', 'コーヒー', 'みます'], a: 2,
        why: 'コーヒー (kōhī, coffee) is a loanword, so it is katakana. 私 and 飲 are kanji; は, を and みます are hiragana.' },
      { q: 'How many beats (morae) does さくら have?', o: ['Two', 'Three', 'Five', 'Six'], a: 1,
        why: 'Each kana is one beat: さ・く・ら. Counting letters in the romaji (sakura) would give the wrong answer.' },
      { q: 'Which statement about hiragana and katakana is true?', o: ['They share the same sounds in the same chart', 'Katakana has more sounds than hiragana', 'Katakana is only used for names', 'Hiragana is only used by children'], a: 0,
        why: 'Both scripts cover the same 46 basic sounds in the same gojūon chart; only the shapes and the jobs differ.' },
      { q: 'What does one column of the chart, such as か き く け こ, share?', o: ['The same vowel', 'The same number of strokes', 'The same consonant', 'The same meaning'], a: 2,
        why: 'か き く け こ all start with k and run through the five vowels a i u e o. That is a row (行, gyō) of the chart.' }
    ],
    tryit: {
      task: '<b>Sort the scripts.</b> Look at this sentence: <b>私はテレビを見ます</b> (I watch TV). List each part as hiragana, katakana or kanji, and count the beats in テレビ.',
      hint: 'Rounded shapes are hiragana, angular ones katakana, and complex characters with a meaning are kanji.',
      solution: 'Kanji: 私, 見. Hiragana: は, を, ます. Katakana: テレビ (a loanword from television). テレビ has three beats: テ・レ・ビ.',
      lang: 'notes'
    }
  },
  'kana-day1-aks': {
    quiz: [
      { q: 'How is し written in Hepburn romaji?', o: ['si', 'shi', 'chi', 'ci'], a: 1,
        why: 's + i is pronounced shi, and Hepburn romaji (used on signs and passports) writes it that way.' },
      { q: 'Which word means “face”?', o: ['あさ', 'いえ', 'すし', 'かお'], a: 3,
        why: 'かお (kao) is face. あさ is morning, いえ is house and すし is sushi.' },
      { q: 'How many strokes does あ have?', o: ['One', 'Two', 'Three', 'Four'], a: 2,
        why: 'あ: a short line across, a long line down, then one stroke that loops round to the right.' },
      { q: 'Which pair is the easiest to mix up on day 1?', o: ['き and さ', 'あ and く', 'し and こ', 'う and け'], a: 0,
        why: 'き and さ share the same shape at the bottom; き has two lines across and さ has only one.' }
    ],
    tryit: {
      task: '<b>Read and write.</b> Read these words aloud and write their romaji: <b>あき, いけ, うそ, せかい</b>. Then write すし in hiragana from memory, in stroke order.',
      hint: 'Every kana here is from the a, k and s rows. Remember that し is shi.',
      solution: 'あき = aki (autumn), いけ = ike (pond), うそ = uso (a lie), せかい = sekai (world). すし: す is two strokes (line across, then the down stroke with a loop), し is one stroke.',
      lang: 'notes'
    }
  },
  'kana-day2-tnh': {
    quiz: [
      { q: 'In これは ほんです, how is は read?', o: ['ha', 'ba', 'wa', 'he'], a: 2,
        why: 'As the topic particle, は is read wa. Inside words such as はな (hana) it keeps ha.' },
      { q: 'Which kana is read tsu?', o: ['つ', 'ち', 'す', 'ぬ'], a: 0,
        why: 'つ is tsu. ち is chi, す is su and ぬ is nu.' },
      { q: 'What does ねこ mean?', o: ['Dog', 'Person', 'Summer', 'Cat'], a: 3,
        why: 'ねこ (neko) is cat. Dog is いぬ, person is ひと and summer is なつ.' },
      { q: 'How many strokes does ふ have?', o: ['One', 'Two', 'Four', 'Three'], a: 2,
        why: 'ふ has four strokes: a small top stroke, the curving middle, then a mark on each side.' }
    ],
    tryit: {
      task: '<b>Spot the particles.</b> Read <b>わたしは うちへ かえります</b> (I am going home) aloud and write the romaji. Which two kana are not read the usual way?',
      hint: 'Look for the topic particle and the direction particle.',
      solution: 'watashi wa uchi e kaerimasu. は is read wa (topic particle) and へ is read e (direction particle).',
      lang: 'notes'
    }
  },
  'kana-day2-mn': {
    quiz: [
      { q: 'How many beats does みかん have?', o: ['Two', 'Three', 'Four', 'One'], a: 1,
        why: 'み・か・ん: ん is a full beat even though it has no vowel.' },
      { q: 'Which sentence is spelt correctly?', o: ['みずお のむ', 'みずを のむ', 'みずわ のむ', 'みずよ のむ'], a: 1,
        why: 'The object particle is written を (read o): みずを のむ, drink water.' },
      { q: 'How many kana are in the y row?', o: ['Five', 'Two', 'Four', 'Three'], a: 3,
        why: 'Only や, ゆ and よ. The y row has no yi or ye in modern kana.' },
      { q: 'How is the Japanese r sound made?', o: ['A long rolled r', 'An English r with rounded lips', 'One light tap of the tongue', 'A silent letter'], a: 2,
        why: 'The tongue taps once behind the top teeth: between r, l and d, with no rolling.' }
    ],
    tryit: {
      task: '<b>Count and read.</b> Read <b>よる, めがね, ほんや, わたし</b> aloud. Write the romaji and the number of beats for each.',
      hint: 'Count one beat per kana, and give ん its own beat. め・が・ね has a marked kana (が): you meet those on day 3, but it is just ka with a g sound.',
      solution: 'よる = yoru (night), 2 beats. めがね = megane (glasses), 3 beats. ほんや = hon-ya (bookshop), 3 beats: ほ・ん・や. わたし = watashi (I), 3 beats.',
      lang: 'notes'
    }
  }
});
