/* Hiragana & Katakana in 7 Days track: "Check yourself" quizzes and Try-it tasks for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. Every word is original or a common loanword. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'kata-basics': {
    quiz: [
      { q: 'Which katakana sounds the same as あ?', o: ['マ', 'ア', 'ヤ', 'オ'], a: 1,
        why: 'ア is a. Katakana and hiragana share all their sounds; only the shapes differ.' },
      { q: 'Which katakana looks most like its hiragana partner?', o: ['ヘ / へ', 'ソ / そ', 'ネ / ね', 'ア / あ'], a: 0,
        why: 'ヘ and へ are almost identical. か/カ, き/キ, り/リ, も/モ and せ/セ are also close.' },
      { q: 'Where does katakana come from?', o: ['The Latin alphabet', 'Rounded hiragana', 'Fragments of kanji', 'Chinese pinyin'], a: 2,
        why: 'Each katakana grew from part of a kanji, which is why the shapes are short and straight.' },
      { q: 'Which of these is NOT a usual use of katakana?', o: ['Loanwords', 'Foreign names', 'Sound effects', 'Verb endings'], a: 3,
        why: 'Verb endings such as ます are written in hiragana. Katakana is for loanwords, foreign names, sound effects and emphasis.' }
    ],
    tryit: {
      task: '<b>Read these katakana words.</b> Write the romaji and guess the English: <b>テニス, ホテル, ナイフ, カメラ</b>.',
      hint: 'Every kana here is from today’s rows (or マ and ラ from the chart). Read slowly and say it aloud.',
      solution: 'テニス = tenisu (tennis), ホテル = hoteru (hotel), ナイフ = naifu (knife), カメラ = kamera (camera).',
      lang: 'notes'
    }
  },
  'kata-traps': {
    quiz: [
      { q: 'Which katakana has its two short strokes on top and the long stroke coming down?', o: ['シ', 'ツ', 'ン', 'ミ'], a: 1,
        why: 'ツ (tsu): strokes on top, line falls from the top right. シ (shi) has them stacked on the left with the line rising.' },
      { q: 'Which one is n?', o: ['ソ', 'ン', 'リ', 'ノ'], a: 1,
        why: 'ン: dot on the left, line rising. ソ (so) has the dot on top and the line coming down.' },
      { q: 'Which katakana is フ plus a short left side?', o: ['ウ', 'ラ', 'ワ', 'ヲ'], a: 2,
        why: 'ワ (wa) = フ with a left side. Add a tick on top and you get ウ (u).' },
      { q: 'What is the difference between ス and ヌ?', o: ['ヌ has an extra dot', 'They are the same', 'ス is two strokes and ヌ is three', 'ヌ’s second stroke cuts across the first'], a: 3,
        why: 'Both have two strokes; in ヌ the second stroke cuts across the first, in ス it is a short kick at the bottom.' }
    ],
    tryit: {
      task: '<b>Trap reading.</b> Read <b>シャツ, ソース, ツアー, ワイン</b> aloud. Write the romaji and the English.',
      hint: 'Ask for each trap: where are the short strokes, and which way does the long line go?',
      solution: 'シャツ = shatsu (shirt), ソース = sōsu (sauce), ツアー = tsuā (tour), ワイン = wain (wine).',
      lang: 'notes'
    }
  },
  'kata-loanwords': {
    quiz: [
      { q: 'How is “test” written in katakana?', o: ['テスト', 'テスツ', 'テースト', 'テスッ'], a: 0,
        why: 'Each consonant gets a vowel: te-su-to. After t and d the added vowel is usually o.' },
      { q: 'What does スマホ come from?', o: ['Smart home', 'Smartphone', 'Small phone', 'Smart watch'], a: 1,
        why: 'スマホ is a clipped form of スマートフォン (sumātofon, smartphone).' },
      { q: 'Which combo writes the sound “ti” as in party?', o: ['チ', 'テイ', 'ティ', 'ツィ'], a: 2,
        why: 'テ + small ィ makes ティ (ti): パーティー. チ is chi.' },
      { q: 'Why does ベッド (bed) have a small ッ?', o: ['To show a long vowel', 'It is a spelling mistake', 'To mark a foreign name', 'For the short, sharp vowel before d'], a: 3,
        why: 'A short, sharp English vowel before a consonant often brings a small ッ: beddo, kappu (cup).' }
    ],
    tryit: {
      task: '<b>Write it in katakana.</b> Turn these English words into katakana: <b>pizza, team, desk, coffee</b>. Then check them against the model answer.',
      hint: 'Add a vowel after every consonant, use ー for long sounds, and ッ before a short sharp vowel.',
      solution: 'pizza = ピザ (piza), team = チーム (chīmu), desk = デスク (desuku), coffee = コーヒー (kōhī).',
      lang: 'notes'
    }
  }
});
