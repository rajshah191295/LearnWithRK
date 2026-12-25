/* Japanese Onomatopoeia track: "Check yourself" quizzes and Try-it tasks for the Foundations lessons.
 * Every sentence and question is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'onm-three-families': {
    quiz: [
      { q: 'Which word copies a real sound?', o: ['にこにこ', 'ぐったり', 'トントン', 'わくわく'], a: 2,
        why: 'トントン is a knock or a tap: a real sound, so it is 擬音語. にこにこ (a smile) and ぐったり (worn out) make no sound; わくわく is a feeling.' },
      { q: 'きらきら describes…', o: ['a sound you hear', 'how something looks', 'a feeling inside you', 'an animal’s voice'], a: 1,
        why: 'きらきら is a sparkle: something you see, with no sound. That makes it 擬態語.' },
      { q: 'What is 擬声語 (giseigo)?', o: ['Words for feelings', 'Words for textures', 'Words for weather', 'Voices of people and animals, such as ワンワン'], a: 3,
        why: '擬声語 is the small group of sound words for voices: ワンワン (a dog), ニャー (a cat), オギャー (a baby).' },
      { q: 'A friend writes ドキドキ in katakana. Is that a mistake?', o: ['No: katakana for sounds and hiragana for states is only a habit', 'Yes: feelings must be in hiragana', 'Yes: only sound words use katakana', 'No, but only manga may do it'], a: 0,
        why: 'The script choice is a habit, not a rule. Manga, ads and chat often use katakana for punch.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sort these six words into sound, look and feeling, and write one short sentence with any two of them: ザーザー, いらいら, ぴかぴか, ワンワン, にこにこ, わくわく.',
      hint: 'Ask of each word: can you hear it? If not, can you see it? If not, it is a feeling.',
      solution: 'Sound (擬音語): ザーザー, ワンワン. Look (擬態語): ぴかぴか, にこにこ. Feeling (擬情語): いらいら, わくわく.\nExample: 外は雨がザーザー降っているけど、明日の旅行がわくわくする。 (It is pouring outside, but I am excited about tomorrow’s trip.)',
      lang: 'notes'
    }
  },
  'onm-word-shapes': {
    quiz: [
      { q: 'Which shape usually means “again and again” or “keeps going”?', o: ['ABっ (ころっ)', 'ABAB (ころころ)', 'ABり (ころり)', 'ABん (ころん)'], a: 1,
        why: 'Doubling the root, ABAB, adds repetition or continuation: the ball keeps rolling.' },
      { q: '大事な約束を＿＿と忘れていた。 Which word fits “clean forgot, all of a sudden”?', o: ['ころころ', 'ころり', 'ころっ', 'ころん'], a: 2,
        why: 'ABっ is sudden and quick: ころっと忘れる is the common phrase.' },
      { q: 'Which word has the AっBり shape?', o: ['ぐっすり', 'ぴかぴか', 'ころん', 'ドン'], a: 0,
        why: 'ぐっすり = ぐ + っ + す + り. AっBり words describe a strong, settled manner: ぐっすり眠る, “sleep deeply”.' },
      { q: 'ころり and ころっ both happen once. What is the difference?', o: ['There is none', 'ころり is louder', 'ころっ is slower', 'ころり is slow and soft; ころっ is sudden and quick'], a: 3,
        why: 'The small っ cuts the sound off, so ころっ is sudden. ABり stretches out: slow, soft, then still.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The root ぴか means light. Write a sentence for <b>ぴかぴか</b> (shiny) and one for <b>ぴかっ</b> (a sudden flash), and say how the shape changes the picture.',
      hint: 'ぴかぴか is a state that lasts (a clean floor, new shoes). ぴかっ is one moment (lightning, a camera flash). ABっ words take と.',
      solution: '床をみがいて、ぴかぴかになった。 (I polished the floor until it shone.)\n空がぴかっと光った。 (The sky flashed.)\nぴかぴか is a lasting shine (ABAB, continuing); ぴかっ is one sudden flash (ABっ, quick, with と).',
      lang: 'notes'
    }
  },
  'onm-voiced': {
    quiz: [
      { q: 'The midsummer sun is harsh and glaring. Which word?', o: ['きらきら', 'ぎらぎら', 'さらさら', 'ころころ'], a: 1,
        why: 'Voiced ぎらぎら is a harsh, strong glare. きらきら is a soft, pleasant twinkle, like stars.' },
      { q: 'What do the two dots ゛ usually add to an onomatopoeia?', o: ['A feeling of weight, size or roughness', 'A happier feeling', 'Past tense', 'Politeness'], a: 0,
        why: 'Voiced sounds feel heavier to Japanese ears: ごろごろ is bigger than ころころ, ざらざら rougher than さらさら.' },
      { q: 'Which pair is “light tap” → “loud banging”?', o: ['ぽたぽた → ぼたぼた', 'さらさら → ざらざら', 'ころころ → ごろごろ', 'とんとん → どんどん'], a: 3,
        why: 'とんとん is a light tap on a shoulder or door; どんどん is someone pounding on the door.' },
      { q: '休みの日は家でごろごろする。 What does ごろごろ mean here?', o: ['Thunder rumbles', 'A heavy rock rolls', 'Lazing around', 'Working hard'], a: 2,
        why: 'Meanings grow beyond the sound: 家でごろごろする is lying around at home doing nothing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Describe two surfaces with a plain and a voiced word: your hair after washing it, and an old concrete wall. Then explain the choice in one line.',
      hint: 'One pair from the lesson is about smooth versus rough. Use の or した before a noun, or だ at the end.',
      solution: '洗った髪はさらさらだ。 (My washed hair is silky.)\n古いコンクリートの壁はざらざらしている。 (The old concrete wall is rough.)\nPlain さらさら is smooth and light; voiced ざらざら adds roughness.',
      lang: 'notes'
    }
  }
});
