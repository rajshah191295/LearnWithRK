/* Japanese Pronunciation & Pitch Accent track: "Check yourself" quizzes and Try-it tasks for the Foundations lessons.
 * Every example is original. Pitch follows Tokyo-based standard Japanese. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pa-mora': {
    quiz: [
      { q: 'How many morae are in とうきょう (Tokyo)?', o: ['2', '3', '4', '5'], a: 2,
        why: 'と・う・きょ・う: four beats. The small ょ joins き, and each う is a long-vowel beat. English hears 2 syllables.' },
      { q: 'Which word has exactly three morae?', o: ['にほん (Japan)', 'きょう (today)', 'がっこう (school)', 'しんぶん (newspaper)'], a: 0,
        why: 'に・ほ・ん = 3. きょう is 2 (small ょ adds no beat), がっこう and しんぶん are 4.' },
      { q: 'What does the small ゃ in きゃ do to the beat count?', o: ['Adds one beat', 'Adds half a beat', 'Nothing: きゃ is one mora', 'Makes the vowel long'], a: 2,
        why: 'Small ゃ ゅ ょ join the kana before them: きゃ is a single mora. A big や would be a beat of its own.' },
      { q: 'Haiku lines count 5-7-5 of which unit?', o: ['English syllables', 'Kanji', 'Words', 'Morae'], a: 3,
        why: 'Japanese poetry counts morae, so ん, っ and long vowels each count as one.' }
    ],
    tryit: {
      task: '<b>Count the beats.</b> Write each word split into morae and give the total: <b>せんせい</b> (teacher), <b>きって</b> (stamp), <b>りょこう</b> (trip), <b>コーヒー</b> (coffee).',
      hint: 'Every kana is a beat, and so are ん, っ, ー and long vowels. Small ゃ ゅ ょ add nothing.',
      solution: 'せ・ん・せ・い = 4 · き・っ・て = 3 · りょ・こ・う = 3 · コ・ー・ヒ・ー = 4',
      lang: 'notes'
    }
  },
  'pa-special-morae': {
    quiz: [
      { q: 'You want a postage stamp. Which word do you say?', o: ['きて', 'きって', 'きいて', 'きいって'], a: 1,
        why: '切手 (stamp) is き・っ・て with a silent beat. きて means “come (please)” and きいて means “listen”.' },
      { q: 'How is せんせい usually said in normal speech?', o: ['se-n-se-e, with a long e', 'sen-say, like English “say”', 'se-n-se, three beats', 'sen-sei with stress on sei'], a: 0,
        why: 'えい is usually said as a long ee, two beats: se-n-se-e. The beat count stays four.' },
      { q: 'What is the difference between びょういん and びよういん?', o: ['Only pitch', 'Hospital vs hair salon, one beat apart', 'Polite vs casual', 'None; they are spelling variants'], a: 1,
        why: 'びょういん (病院, hospital) has 4 morae; びよういん (美容院, hair salon) has 5 because よ is big.' },
      { q: 'A sign reads 禁煙 (きんえん). How many morae, and what does it mean?', o: ['3, commemoration', '3, no smoking', '4, commemoration', '4, no smoking'], a: 3,
        why: 'き・ん・え・ん = 4, “no smoking”. きねん (3 morae) is 記念, commemoration. ん keeps its own beat before a vowel.' }
    ],
    tryit: {
      task: '<b>Fix the message.</b> A colleague writes in romaji: “Ashita <b>biyoin</b> ni ikimasu. <b>Kite</b> o kaimasu.” She means she is going to the hospital and will buy stamps. Rewrite both words correctly in kana and romaji.',
      hint: 'One word needs a small ょ and a long vowel; the other needs a silent beat.',
      solution: '病院 びょういん (byōin) · 切手 きって (kitte): 明日びょういんに行きます。きってを買います。',
      lang: 'notes'
    }
  },
  'pa-pitch-basics': {
    quiz: [
      { q: 'What marks the accent in a Japanese word?', o: ['A louder syllable', 'A longer syllable', 'The point where the pitch falls from high to low', 'The first mora, always'], a: 2,
        why: 'Japanese uses pitch, not stress. The accent is the fall from high to low; loudness and length stay even.' },
      { q: 'Which pattern is 箸が (chopsticks + が)?', o: ['H L L', 'L H L', 'L H H', 'H H L'], a: 0,
        why: '箸 [1] is high on は, then low: HA-shi-ga. 橋が is L H L and 端が is L H H.' },
      { q: 'Why practise 橋 and 端 with a particle like が?', o: ['Particles are always high', 'Alone they both sound low-high; only the particle shows whether the pitch falls', 'Particles change the meaning', 'Dictionaries require it'], a: 1,
        why: '橋 falls after its last mora, so が is low; 端 never falls, so が stays high. Without が they sound the same.' },
      { q: 'In Tokyo speech, how do the first two morae of a word relate?', o: ['They are always both high', 'They are always both low', 'They are always the same', 'They differ: low-high, or high-low for accent [1]'], a: 3,
        why: 'Mora 1 and mora 2 differ in Tokyo pitch: most words rise (L-H); words accented on mora 1 fall (H-L).' }
    ],
    tryit: {
      task: '<b>Draw it.</b> Write the H/L pattern, with が, for 雨 (rain, [1]), 飴 (candy, [0]) and 男 (man, [3]).',
      hint: '[0]: low then high, particle high. [1]: high then low. [n] = last mora: high to the end, particle low.',
      solution: '雨が H L L · 飴が L H H · 男が L H H L',
      lang: 'notes'
    }
  }
});
