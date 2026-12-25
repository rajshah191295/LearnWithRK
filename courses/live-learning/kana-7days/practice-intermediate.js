/* Hiragana & Katakana in 7 Days track: "Check yourself" quizzes and Try-it tasks for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. Every word is original. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'kana-dakuten': {
    quiz: [
      { q: 'What sound does ぱ make?', o: ['ba', 'pa', 'ha', 'fa'], a: 1,
        why: 'The small circle (handakuten) turns the h row into p: は → ぱ (pa). Two dots would give ば (ba).' },
      { q: 'What does かぎ mean?', o: ['Persimmon', 'Key', 'Wind', 'Fire'], a: 1,
        why: 'かぎ (kagi) is a key. Without the dots, かき (kaki) is a persimmon.' },
      { q: 'Which kana is the usual way to write zu?', o: ['づ', 'ぞ', 'ず', 'じ'], a: 2,
        why: 'ず is the normal zu. づ also sounds zu but appears only in a few words such as つづく.' },
      { q: 'Which row does NOT take dakuten?', o: ['k row', 's row', 'h row', 'm row'], a: 3,
        why: 'Only the k, s, t and h rows take the two dots (g, z, d, b). The m row has no marked form.' }
    ],
    tryit: {
      task: '<b>Read the marks.</b> Read <b>でんき, ぶた, ぺこぺこ, じかん</b> aloud and write the romaji. Then name the plain kana each marked kana comes from.',
      hint: 'Check the top right corner of each kana: two dots or a circle?',
      solution: 'でんき = denki (electricity), で from て. ぶた = buta (pig), ぶ from ふ. ぺこぺこ = pekopeko (starving), ぺ from へ. じかん = jikan (time), じ from し.',
      lang: 'notes'
    }
  },
  'kana-yoon': {
    quiz: [
      { q: 'How is しゃ written in Hepburn romaji?', o: ['shya', 'sya', 'sha', 'shiya'], a: 2,
        why: 'し is already shi, so し + small ゃ is sha. The same goes for ちゃ cha and じゃ ja.' },
      { q: 'What is the difference between びょういん and びよういん?', o: ['Hospital / beauty salon', 'There is no difference', 'Beauty salon / hospital', 'Doctor / nurse'], a: 0,
        why: 'Small ょ: びょういん (byōin, 4 beats) is a hospital. Big よ: びよういん (biyōin, 5 beats) is a beauty salon.' },
      { q: 'How many beats does きょう (today) have?', o: ['Three', 'One', 'Four', 'Two'], a: 3,
        why: 'きょ is one beat and the long vowel う adds one: きょ・う, two beats.' },
      { q: 'Which kana can combine with a small ゃ?', o: ['か', 'き', 'く', 'け'], a: 1,
        why: 'Only i-column kana (き, し, ち, に, ひ, み, り and their marked forms) combine with small ゃ ゅ ょ.' }
    ],
    tryit: {
      task: '<b>Read the combos.</b> Read <b>おちゃ, しゅみ, りょこう, ぎゅうにゅう</b> aloud. Write the romaji and the number of beats.',
      hint: 'A kana plus a small ゃ ゅ ょ is one beat. Long vowels add a beat.',
      solution: 'おちゃ = ocha (tea), 2 beats. しゅみ = shumi (hobby), 2 beats. りょこう = ryokō (trip), 3 beats: りょ・こ・う. ぎゅうにゅう = gyūnyū (milk), 4 beats: ぎゅ・う・にゅ・う.',
      lang: 'notes'
    }
  },
  'kana-long-tsu': {
    quiz: [
      { q: 'What does きって mean?', o: ['Come (please)', 'Postage stamp', 'Cut', 'Wear'], a: 1,
        why: 'The small っ adds a silent beat: きって (kitte) is a stamp. Without it, きて (kite) means “come (please)”.' },
      { q: 'How is the long e in せんせい usually spelt in hiragana?', o: ['With え', 'With ー', 'With い', 'With ゃ'], a: 2,
        why: 'Long e is usually written えい: せんせい (sensei). A few words use ええ, such as おねえさん.' },
      { q: 'How do you write a long vowel in a katakana word like coffee?', o: ['コーヒー', 'コオヒイ', 'コヒ', 'コッヒ'], a: 0,
        why: 'Katakana uses the long mark ー for every long vowel: コーヒー (kōhī).' },
      { q: 'How is まっちゃ written in Hepburn romaji?', o: ['maccha', 'matsucha', 'macha', 'matcha'], a: 3,
        why: 'A small っ before ch is written t: matcha.' }
    ],
    tryit: {
      task: '<b>Count the timing.</b> Write the romaji and count the beats: <b>がっこう, おばあさん, ざっし, とうきょう</b>.',
      hint: 'A small っ is a silent beat; a long vowel is an extra beat; a combo like きょ is one beat.',
      solution: 'がっこう = gakkō (school), 4 beats. おばあさん = obāsan (grandmother), 5 beats. ざっし = zasshi (magazine), 3 beats. とうきょう = Tōkyō, 4 beats.',
      lang: 'notes'
    }
  },
  'kana-lookalikes': {
    quiz: [
      { q: 'Which detail tells ぬ from め?', o: ['ぬ has a small loop at the end', 'め has an extra dot', 'ぬ has three strokes', 'め is written in katakana'], a: 0,
        why: 'Both have two strokes and the same body; only ぬ ends in a small loop.' },
      { q: 'Which kana has two lines across at the top of its right part?', o: ['は', 'け', 'ほ', 'に'], a: 2,
        why: 'ほ is は with one more line on top, so it has four strokes against three.' },
      { q: 'How does the second stroke of れ end?', o: ['In a loop', 'Curving back round', 'In a dot', 'Kicking out to the right'], a: 3,
        why: 'ね ends in a loop, わ curves back round, and れ kicks out to the right.' },
      { q: 'What is the best way to review look-alikes?', o: ['In chart order only', 'Side by side, hard pairs first', 'Once a month', 'Only in romaji'], a: 1,
        why: 'Comparing them side by side shows the one detail that differs; reviewing in chart order teaches position, not shape.' }
    ],
    tryit: {
      task: '<b>Make your own hooks.</b> Pick three look-alike pairs you find hardest. For each, write the one detail that differs and a hook word for each kana.',
      hint: 'Use words you already know, such as さかな / ちず or いぬ / あめ.',
      solution: 'Example: さ / ち: curve bulges left / right; さかな, ちず. ぬ / め: end loop / no loop; いぬ, あめ. る / ろ: loop / open; よる, いろ.',
      lang: 'notes'
    }
  }
});
