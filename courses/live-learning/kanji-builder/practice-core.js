/* Kanji Builder track: "Check yourself" quizzes and Try-it tasks for the Foundations lessons.
 * Every question, hook and example is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'kb-parts': {
    quiz: [
      { q: 'Which two parts build 休 (rest)?', o: ['日 + 月', '木 + 木', '亻 (person) + 木 (tree)', '口 + 木'], a: 2,
        why: '亻 is the side form of 人 (person). A person next to a tree gives 休, rest.' },
      { q: '森 (forest) has 12 strokes. How many parts do you need to remember?', o: ['12', '3', '6', '4'], a: 1,
        why: '森 is 木 three times: 3 parts of 4 strokes each. Counting parts, not strokes, is what makes it easy.' },
      { q: 'Which part is the side form of 水 (water)?', o: ['氵', '亻', '扌', '忄'], a: 0,
        why: '氵 is water on the left side (海, 池, 泳). 亻 is person, 扌 is hand and 忄 is heart.' },
      { q: 'Which kanji does NOT contain 木?', o: ['村', '机', '校', '明'], a: 3,
        why: '明 is 日 + 月. 村 (village), 机 (desk) and 校 (school) all have 木 on the left.' }
    ],
    tryit: {
      task: '<b>Split it.</b> For each kanji write its parts and one short scene: <b>林</b>, <b>明</b>, <b>体</b> (body: 亻 + 本).',
      hint: 'Use parts you met in the lesson: 木, 日, 月, 亻. 本 means book or origin; it is 木 with a line at the root.',
      solution: '林 = 木 + 木: two trees, a small wood. 明 = 日 + 月: sun and moon together, bright. 体 = 亻 + 本: a person standing tall like a tree trunk, the body.',
      lang: 'notes'
    }
  },
  'kb-radicals': {
    quiz: [
      { q: 'What is a radical (部首)?', o: ['The first stroke of a kanji', 'The part a dictionary files a kanji under', 'The kun reading', 'Any kanji with more than 10 strokes'], a: 1,
        why: 'The radical is the part used to file a kanji in a dictionary. It often hints at the meaning.' },
      { q: 'In 花 (flower), where is the radical 艹?', o: ['へん (left)', 'あし (bottom)', 'かまえ (around)', 'かんむり (top)'], a: 3,
        why: '艹 (くさかんむり, plants) sits on top like a crown: かんむり.' },
      { q: 'You see an unknown kanji with 氵 on the left. What is the best first guess?', o: ['It has to do with water', 'It has to do with speech', 'It has to do with fire', 'It is a person’s name'], a: 0,
        why: '氵 (さんずい) is the water radical: 海, 池, 泳, 洗. It is a first guess; check the word.' },
      { q: 'Which statement is true?', o: ['The radical always gives the exact meaning', '問 is filed under 門', '問 is filed under 口, even though it contains 門', 'Every kanji has two radicals'], a: 2,
        why: 'Dictionaries file 問 (question) under 口 (mouth). The radical is a hint, not a rule.' }
    ],
    tryit: {
      task: '<b>Sort by radical.</b> Put these eight kanji into three families and name each radical: 池 話 茶 泳 語 薬 洗 読.',
      hint: 'Look at the left side or the top. Water, words, plants.',
      solution: '氵 water (さんずい): 池 泳 洗 · 言 words (ごんべん): 話 語 読 · 艹 plants (くさかんむり): 茶 薬.',
      lang: 'notes'
    }
  },
  'kb-strokes': {
    quiz: [
      { q: 'In 十, which stroke comes first?', o: ['The vertical line', 'The across line', 'Either, it does not matter', 'Both at once'], a: 1,
        why: 'Across before down: the horizontal line of 十 is written first.' },
      { q: 'When do you write the bottom line of 口?', o: ['First', 'Second', 'Last, to close the box', 'Before the left side'], a: 2,
        why: 'Outside, inside, then close: the frame first and the bottom line last.' },
      { q: 'In 中, the long vertical line is written…', o: ['last', 'first', 'second', 'after the left side only'], a: 0,
        why: 'A line that runs through the whole kanji goes last, after the box.' },
      { q: 'Which is right?', o: ['右 and 左 both start with ノ', '右 starts with 一, 左 with ノ', 'Both start with 一', '右 starts with ノ, 左 starts with 一'], a: 3,
        why: 'The classic pair: 右 (right) starts with the short ノ; 左 (left) starts with the across line.' }
    ],
    tryit: {
      task: '<b>Count and order.</b> Using the five rules, write the stroke order of <b>日</b> in words and give its stroke count. Then do the same for <b>田</b> (rice field).',
      hint: 'Both are boxes: frame first, inside next, close the bottom last. 田 has a cross inside.',
      solution: '日: left side, top-and-right turn, middle line, bottom line: 4 strokes. 田: left side, top-and-right turn, middle across line, middle down line, bottom line: 5 strokes.',
      lang: 'notes'
    }
  }
});
