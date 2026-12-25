/* Japanese Through Stories track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. Unofficial practice: every example is original; grammar points are general knowledge.
 * The 98% coverage figure is a commonly cited finding from reading research, given as a guide, not a rule. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'How to read a graded story',
      rows: [
        ['Pick the level', 'You should know almost every word; if every line needs a dictionary, go down a level'],
        ['Whole sentences', 'Read to the end before you stop: the verb and the meaning come last'],
        ['Guess first', 'Let the story explain a new word; look it up only when the story stops making sense'],
        ['Keep moving', 'Volume and speed build fluency: many easy pages beat one hard page'],
        ['Stop if bored', 'Pick another story: interest keeps you reading']
      ]
    },
    {
      h: 'Signpost words',
      rows: [
        ['でも · しかし', 'But · however: a turn or the writer’s own view comes next'],
        ['ところが', 'However (unexpected): something goes wrong'],
        ['それで · そこで', 'So, that is why · so (a decision follows)'],
        ['しかも · 〜ばかりか', 'On top of that · not only … but also'],
        ['ある朝 · その夜', 'One morning · that night: the scene moves'],
        ['むしろ', 'Rather, on the contrary: the opposite of what you expect']
      ]
    },
    {
      h: 'Who, how sure, who for',
      rows: [
        ['Dropped subject', 'In a first-person story, assume the narrator'],
        ['ようだ · みたい', 'My own guess from clues (みたい is casual)'],
        ['らしい · そうだ', 'Information heard from someone else (〜によると)'],
        ['かもしれない → はずだ → に違いない', 'Maybe → should be → must be'],
        ['〜てくれる · 〜てあげる · 〜てもらう', 'Toward me · away from me · I receive (doer + に)'],
        ['Passive · causative', '雨に降られた = I was affected · 残らせた = made someone stay']
      ]
    },
    {
      h: 'Written N2–N1 patterns',
      rows: [
        ['〜わけではない', 'It is not (exactly) that …'],
        ['〜ものの', 'Although (written)'],
        ['〜とあって', 'Because it is such a special occasion'],
        ['〜をよそに', 'Paying no attention to'],
        ['〜ずにはいられない', 'Cannot help doing'],
        ['〜にもまして · 〜にほかならない', 'Even more than · is nothing other than']
      ]
    },
    {
      h: 'Story and essay shapes',
      rows: [
        ['起承転結', 'Set-up · development · turn · ending; the 転 holds the key event'],
        ['伏線', 'Foreshadowing: a detail planted early that matters at the turn'],
        ['Showing, not telling', 'Actions and gestures carry the feeling (a nod, a lamp lit)'],
        ['Essay (随筆)', 'Common view → しかし → evidence → claim → soft close'],
        ['Long modifiers', 'Find the head noun at the end, then attach each description to it']
      ]
    },
    {
      h: 'Writing a graded story',
      rows: [
        ['Level control', 'Sentence length, grammar, kanji (with furigana) and vocabulary, all set for one level'],
        ['Coverage', 'Aim for about 98% known words: 150 words → at most 3 new ones'],
        ['Repetition', 'Repeat each key word several times in context'],
        ['Test', 'Give it to two or three real readers and fix what they misread']
      ]
    }
  ],
  project: {
    title: 'Write and test your own graded story',
    intro: 'Write a one-page original Japanese story for a reader one level below your own, then check its level and test it. Writing at a controlled level is one of the fastest ways to see which grammar you really own.',
    steps: [
      '<b>Choose the reader.</b> Pick a level (for example N4) and a reader: a classmate, a new colleague, yourself six months ago.',
      '<b>Plan in 起承転結.</b> One line each for set-up, development, turn and ending. Plant one small detail early that matters at the turn.',
      '<b>Write the first draft.</b> 8–12 sentences, plain or polite style throughout, one idea per sentence, with at least one signpost word (でも, ところが, そこで).',
      '<b>Control the level.</b> Check grammar and kanji against the target level, add furigana above it, and replace or repeat new words.',
      '<b>Count the coverage.</b> Count the words and the words your reader may not know; aim for about 98% known.',
      '<b>Add a check.</b> Write three comprehension questions: one fact, one inference, one about the turn.',
      '<b>Test and revise.</b> Give it to one or two readers, note where they slowed down or misread, and fix those lines.'
    ],
    starter: [
      '# My graded story',
      'Target level: N4 · Reader: a new colleague',
      'Title: ',
      '',
      '## Plan (起承転結)',
      '起: ',
      '承: (plant the detail here) ',
      '転: ',
      '結: ',
      '',
      '## Story (8–12 sentences)',
      '1 ',
      '',
      '## Level check',
      'Words: __ · Unknown for the reader: __ · Coverage: __%',
      'Furigana added for: ',
      '',
      '## Questions',
      'Fact: ',
      'Inference: ',
      'The turn: '
    ].join('\n'),
    done: [
      'The story is original, 8–12 sentences, and in one consistent style',
      'It follows 起承転結, and a detail from the first half matters at the turn',
      'Grammar and kanji fit the target level; furigana is added above it',
      'Coverage is counted and is about 98% or higher',
      'Three comprehension questions (fact, inference, turn) with answers',
      'At least one reader has tried it, and you fixed what they misread'
    ],
    stretch: [
      'Write the same story at a second level (for example N4 and N2) and compare the two versions line by line.',
      'Record yourself reading it aloud at a natural speed for listening practice.',
      'Turn it into a work story for your own job: a real situation, fictional names, and one 報連相 moment.'
    ]
  }
};
