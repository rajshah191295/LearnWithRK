/* JLPT N5 (original) track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * All questions are original practice, not JLPT items. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n5-hiragana': {
    quiz: [
      { q: 'Which kana is read “fu”?', o: ['ほ', 'ふ', 'へ', 'ぶ'], a: 1,
        why: 'ふ is the う-column kana of the は row. It is a soft sound made with the lips, written fu in romaji.' },
      { q: 'What does dakuten (゛) do to か?', o: ['Makes it ぱ', 'Makes it longer', 'Makes it が (ga)', 'Makes it small'], a: 2,
        why: 'Dakuten voices the sound: k → g, s → z, t → d, h → b. So か becomes が.' },
      { q: 'Which row can take the small circle ゜ (handakuten)?', o: ['The は row', 'The か row', 'The さ row', 'Every row'], a: 0,
        why: 'Only the は row takes ゜: は ひ ふ へ ほ → ぱ ぴ ぷ ぺ ぽ.' },
      { q: 'How is the particle を pronounced in modern Japanese?', o: ['wo, with a strong w', 'wa', 'u', 'o, like お'], a: 3,
        why: 'を is written differently from お but sounds the same: o. It is used almost only as the object particle.' }
    ],
    tryit: {
      task: '<b>Read and write.</b> Read these words aloud and write them in romaji: <b>さかな</b>, <b>ふね</b>, <b>ちず</b>, <b>ぱん</b>. Then write “sushi” and “kaze” (wind) in hiragana.',
      hint: 'Find each kana on the chart: column first (the consonant), then the vowel. Watch for ふ, ち and the marks ゛ and ゜.',
      solution: 'さかな = sakana (fish) · ふね = fune (boat) · ちず = chizu (map) · ぱん = pan (bread).\nsushi = すし · kaze = かぜ (か + ぜ: dakuten on せ).',
      lang: 'notes'
    }
  },
  'n5-katakana': {
    quiz: [
      { q: 'Which katakana is “tsu”?', o: ['シ', 'ソ', 'ツ', 'ン'], a: 2,
        why: 'ツ has its short strokes on top and a long stroke falling down. シ (shi) has them on the left and the stroke rises.' },
      { q: 'What does ー mean in ケーキ?', o: ['The vowel before it is long', 'A pause', 'The word is foreign', 'Nothing; it is decoration'], a: 0,
        why: 'ー is the long-vowel mark in katakana. ケーキ is kēki: three beats, ke-ー-ki.' },
      { q: 'Why does “milk” become ミルク (mi-ru-ku)?', o: ['Katakana has no m sound', 'Japanese beats end in a vowel, and l maps to the ラ row', 'It is an old spelling', 'Because ク is silent'], a: 1,
        why: 'A lone consonant gets a vowel (k → ク ku), and English l is written with the ラ row (ル ru).' },
      { q: 'Which of these is usually written in katakana?', o: ['The particle は', 'The verb たべます', 'The word さくら', 'A foreign name like “Emma”'], a: 3,
        why: 'Foreign names and loanwords are written in katakana. Particles and Japanese verb endings use hiragana.' }
    ],
    tryit: {
      task: '<b>Order at a café.</b> Read these menu items and say what they are: <b>ジュース</b>, <b>サラダ</b>, <b>アイス</b>. Then write your own first name in katakana.',
      hint: 'Sound out each katakana beat; ー or a small ュ changes the sound. For your name, split it into Japanese beats and give lone consonants a vowel.',
      solution: 'ジュース = jūsu (juice) · サラダ = sarada (salad) · アイス = aisu (ice cream).\nNames: e.g. Sam → サム (Samu), Lisa → リサ (Risa), Ben → ベン (Ben).',
      lang: 'notes'
    }
  },
  'n5-sounds': {
    quiz: [
      { q: 'How many beats does きって (stamp) have?', o: ['2', '3', '4', '1'], a: 1,
        why: 'き・っ・て: the small っ is a held beat of its own, so three beats.' },
      { q: 'What is the difference between おばさん and おばあさん?', o: ['Aunt vs grandmother', 'None; both mean aunt', 'Polite vs casual', 'Spoken vs written'], a: 0,
        why: 'The long あ adds a beat and changes the word: おばさん = aunt, おばあさん = grandmother.' },
      { q: 'How is きゃ pronounced?', o: ['ki-ya (two beats)', 'ka (one beat)', 'kiya with a pause', 'kya (one beat)'], a: 3,
        why: 'A small ゃ glides into the kana before it: き + ゃ = kya, one beat.' },
      { q: 'The long o sound in “otōsan” (father) is usually written…', o: ['おとおさん', 'おとーさん', 'おとうさん', 'おとさん'], a: 2,
        why: 'Most long o sounds are written with う: おとうさん. ー is for katakana.' }
    ],
    tryit: {
      task: '<b>Count the beats.</b> Clap and count the beats in: <b>がっこう</b> (school), <b>きょう</b> (today), <b>コーヒー</b> (coffee), <b>しゃしん</b> (photo).',
      hint: 'Small っ and ー are full beats. A small ゃゅょ joins the kana before it and does not add a beat.',
      solution: 'がっこう = が・っ・こ・う (4) · きょう = きょ・う (2) · コーヒー = コ・ー・ヒ・ー (4) · しゃしん = しゃ・し・ん (3).',
      lang: 'notes'
    }
  },
  'n5-desu': {
    quiz: [
      { q: 'How do you say “I am not a teacher”?', o: ['わたしは せんせいです。', 'わたしは せんせいですか。', 'わたしは せんせいじゃありません。', 'わたしを せんせいです。'], a: 2,
        why: 'Replace です with じゃありません (or ではありません) for “is not”.' },
      { q: 'How is は read in わたしは?', o: ['ha', 'wa', 'ba', 'o'], a: 1,
        why: 'As the topic particle, は is written with the ha kana but read wa.' },
      { q: 'Which line should you NOT say about yourself?', o: ['わたしは リナさんです。', 'わたしは リナです。', 'はじめまして。', 'よろしく おねがいします。'], a: 0,
        why: 'さん is a courtesy for other people. Never put it on your own name.' },
      { q: 'How do you turn たなかさんは がくせいです into a question?', o: ['Put か at the start', 'Swap は and です', 'Add か at the end: …がくせいですか。', 'Change です to ます'], a: 2,
        why: 'Japanese keeps the word order and adds か at the end to ask.' }
    ],
    tryit: {
      task: '<b>Your own じこしょうかい.</b> Write a four-to-five line self-introduction for your first day at a Japanese class: greeting, name, where you are from, job or school, closing line.',
      hint: 'Use はじめまして → わたしは〜です → 〜から きました → 〜です → よろしく おねがいします. No さん on your own name.',
      solution: 'はじめまして。\nわたしは サラです。\nカナダから きました。\nだいがくせいです。\nよろしく おねがいします。\n(Hajimemashite. I am Sara. I came from Canada. I am a university student. Nice to meet you.)',
      lang: 'notes'
    }
  }
});
