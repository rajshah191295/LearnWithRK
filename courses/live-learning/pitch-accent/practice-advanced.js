/* Japanese Pronunciation & Pitch Accent track: "Check yourself" quizzes and Try-it tasks for the Advanced lessons.
 * Every example is original. Pitch follows Tokyo-based standard Japanese. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pa-intonation': {
    quiz: [
      { q: 'How do you ask a casual yes/no question with 行く?', o: ['Add か and keep the pitch level', 'Raise the last mora: 行く？', 'Lower the first mora', 'Say it louder'], a: 1,
        why: 'Casual questions drop か and rise on the last mora. The word’s own accent stays.' },
      { q: 'In 雨ですか？ (Is it rain?), what happens to the accent of 雨?', o: ['It disappears because of the rise', 'It moves to か', 'It becomes flat', 'It stays: the pitch falls after あ, then rises at the end'], a: 3,
        why: 'Intonation is added at the end; it does not erase the word accent. 雨 still falls after あ.' },
      { q: 'A colleague gives you an update. You answer そうですか with a falling end. What do they hear?', o: ['“I see”', '“Really? I doubt it”', '“Please repeat”', '“I disagree”'], a: 0,
        why: 'Falling そうですか accepts the information. A sharp rise would sound like surprise or doubt.' },
      { q: 'What can a rise at the end of a statement suggest?', o: ['Politeness', 'Confidence', 'That you are asking or unsure', 'Nothing'], a: 2,
        why: 'A final rise marks a question. On a statement it can make you sound unsure.' }
    ],
    tryit: {
      task: '<b>Two tunes.</b> Write when you would use そうですか↘ and そうですか↗ in a team meeting, with one example situation each.',
      hint: 'One accepts the news; the other shows surprise or asks for confirmation.',
      solution: '↘ (falling): accepting news, e.g. “The release moves to Friday.” – そうですか↘ (I see). ↗ (rising): surprise, e.g. “The client cancelled the contract.” – そうですか↗ (Really?).',
      lang: 'notes'
    }
  },
  'pa-downstep': {
    quiz: [
      { q: 'What is an accent phrase?', o: ['A whole sentence', 'One mora', 'A word plus its particles, with one rise and at most one fall', 'Any two words'], a: 2,
        why: 'Speech is grouped into accent phrases: 屋根の, 青い, 家. Each rises once and falls at most once.' },
      { q: 'What is downstep?', o: ['After a phrase with a fall, the next phrase’s high is lower', 'The final rise of a question', 'Whispering a vowel', 'A pause at a comma'], a: 0,
        why: 'After a fall, the voice cannot return to the old ceiling, so each following high steps down.' },
      { q: 'Why does 赤い車の窓 stay high longer than 青い屋根の家?', o: ['赤い is louder', '赤い and 車 are flat, so nothing lowers the ceiling until 窓', 'It is shorter', 'Downstep only works with kanji'], a: 1,
        why: 'Flat words never fall, so they do not trigger downstep. In 青い屋根の家 every word falls.' },
      { q: 'You want to stress the key word in a sentence. What happens to its pitch?', o: ['It goes lower', 'It loses its accent', 'It is whispered', 'It resets to a high ceiling'], a: 3,
        why: 'Focus resets the ceiling: the stressed phrase starts high again, which makes it stand out.' }
    ],
    tryit: {
      task: '<b>Chunk a sentence.</b> Split 私の名前はアナです into accent phrases with | and say where the pitch falls (私 [0], 名前 [0], アナ is a fictional name you may treat as [1]).',
      hint: 'Flat words can join into one phrase. Look for the first word that falls.',
      solution: 'わたしのなまえは | アナです — one long flat phrase (私の名前は), then アナ falls after ア, so です is low.',
      lang: 'notes'
    }
  },
  'pa-loanwords': {
    quiz: [
      { q: 'How many morae are in ストライク (strike)?', o: ['1', '2', '4', '5'], a: 3,
        why: 'ス・ト・ラ・イ・ク: lone consonants get vowels, so one English syllable becomes five morae.' },
      { q: 'Which vowel is usually added after t and d in loanwords?', o: ['o', 'u', 'i', 'a'], a: 0,
        why: 't and d take o (ト, ド), because tu/du would change the consonant to ツ/ヅ. Most others take u.' },
      { q: 'Why is “bed” written ベッド and not ベド?', o: ['To make it polite', 'A small ッ before a final stop keeps the vowel short and the stop crisp', 'It is a spelling mistake', 'To show accent'], a: 1,
        why: 'A short vowel before a final stop often gets ッ: ベッド, バッグ, カップ. Not always: バス has none.' },
      { q: 'You speak Japanese to a client and mention a product. How should you say its katakana name?', o: ['With English stress, for accuracy', 'Spelled out letter by letter', 'In even Japanese morae', 'Whispered'], a: 2,
        why: 'Inside a Japanese sentence, even morae are easier to catch. English pronunciation is fine in English meetings.' }
    ],
    tryit: {
      task: '<b>Katakana rhythm.</b> Count the morae of テスト (test), メッセージ (message) and データベース (database), and say what turned each English syllable into extra beats.',
      hint: 'Look for added vowels, ッ and ー.',
      solution: 'テ・ス・ト = 3 (added u and o) · メ・ッ・セ・ー・ジ = 5 (ッ and ー) · デ・ー・タ・ベ・ー・ス = 6 (two ー and an added u)',
      lang: 'notes'
    }
  }
});
