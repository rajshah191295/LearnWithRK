/* JLPT N1 (original practice) track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. All example sentences are original; this is unofficial practice, not official JLPT material.
 * The test is described only in general terms — check the official JLPT site for current dates, format and scoring. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'About this track',
      rows: [
        ['Unofficial', 'Original practice in the general style of the N1 level — not official material, not past test papers'],
        ['The test, in general terms', 'Language knowledge (vocabulary, grammar) together with reading, and a separate listening part'],
        ['Before you plan', 'Check the official JLPT site for the current dates, format and scoring rules'],
        ['Readings', 'Hard words are glossed in kana: 懸念 けねん · 示唆 しさ · 是正 ぜせい']
      ]
    },
    {
      h: 'Formal written grammar',
      rows: [
        ['である調', 'だ → である · のだ → のである · だろう → であろう; one register per text'],
        ['連用中止形', 'Stem as a comma: 収集し、分析した · 〜ないで → 〜ず(に) · 高くて → 高く、'],
        ['〜べく', 'In order to (with resolve): 原因を究明すべく調査を行う · never before a request'],
        ['〜をもって', 'As of: 本日をもって終了 · by means of: 書面をもって通知'],
        ['〜に即して / 〜いかん', '実態に即して判断する · 結果いかんでは · 理由のいかんを問わず']
      ]
    },
    {
      h: 'Emphasis, extremes & scope',
      rows: [
        ['Even X', '〜すら / ですら (written さえ) · 想像するだに · 微動だにしない'],
        ['Not even one', '一日たりとも + negative · 誰一人として + negative'],
        ['Extremes', '失礼極まりない (na-adj) · 贅沢の極み · 光栄の至り (fixed nouns)'],
        ['Strong feeling', '願ってやまない · 驚きを禁じ得ない'],
        ['Scope', '職人ならではの技 · 県内にとどまらず · 医療のみならず · XはおろかYさえ · AからBに至るまで'],
        ['Series', '〜を皮切りに (the first of many) · 〜を限りに (the last time)']
      ]
    },
    {
      h: 'Concession',
      rows: [
        ['〜ものの', 'A is a fact, B falls short: 資格は取ったものの、生かす機会がない'],
        ['〜とはいえ', 'Granted A, but still: 春とはいえ、朝晩はまだ冷える'],
        ['〜にもかかわらず', 'Despite (objective): 警報が出ていたにもかかわらず…'],
        ['〜といえども / 〜たところで', 'Even an expert: ベテランといえども · even if (no use): 今さら謝ったところで'],
        ['〜ものを', 'Regret or reproach: 相談してくれればよかったものを'],
        ['のに vs these', 'のに is everyday and emotional; the N1 forms are mostly written']
      ]
    },
    {
      h: 'Vocabulary & kanji compounds',
      rows: [
        ['Change words', '促進 ⇔ 抑制 · 緩和 ⇔ 強化 · 拡大 ⇔ 縮小 · 是正 (put right)'],
        ['Collocations', '懸念を抱く · 弊害が生じる · 均衡を保つ · 恩恵を受ける · 是正を図る'],
        ['Near-synonyms', '心配 (everyday) vs 懸念 (formal, future risk) · 適切 vs 妥当'],
        ['Mixed readings', '重箱読み on+kun 本音 · 湯桶読み kun+on 手本'],
        ['Sound changes', '促音化 発表 はっぴょう · 連濁 手紙 てがみ'],
        ['Trap readings', '相殺 そうさい · 遂行 すいこう · 示唆 しさ · 発端 ほったん · 境内 けいだい']
      ]
    },
    {
      h: 'Fine nuance pairs',
      rows: [
        ['Three questions', 'Whose view? Good or bad? Formal or spoken?'],
        ['きらいがある / 傾向がある', 'A bad habit, critical (people) / a neutral trend (data)'],
        ['ずにはいられない / ずにはおかない', 'My own reaction I can’t stop / a thing is bound to make others react'],
        ['だけあって / とあって', 'Result fits the status — praise (さすが…) / special occasion → natural result'],
        ['までもない / には及ばない', 'Too obvious to need it (言うまでもない) / polite: you needn’t trouble yourself'],
        ['にひきかえ / に対して', 'Contrast with the speaker’s judgement / neutral contrast']
      ]
    },
    {
      h: 'Reading',
      rows: [
        ['Order', 'Questions first → read → prove each answer with a line in the text'],
        ['Paragraph roles', '問題提起 → 譲歩 (確かに) → 転換 (しかし・むしろ) → 展開 → 主張 (要するに・べきではないか)'],
        ['Pointer words', 'それ / この / そうした → look just before'],
        ['Distractors', 'The concession · a twisted detail · too strong (必ず, なくなる) · not in the text'],
        ['情報検索', 'List every condition → scan only for them → apply every ※ rule; each wrong option is a skipped rule'],
        ['Speed', 'characters ÷ minutes; practice target in this track: 300 → 450 per minute']
      ]
    },
    {
      h: 'Listening & the study plan',
      rows: [
        ['Integrated listening', 'Grid the options (when · catch) → ○ × ? per speaker → the final decision wins'],
        ['Reversal words', 'と思ったけど · やっぱり · いや · それより — tentative: 〜にしようかな'],
        ['Grammar sets', 'Form items: meaning + connection · ★ items: fix the end, write the full order · passage items: read around the blank'],
        ['16-week plan', '基礎固め 1–4 · 拡充 5–10 · 実戦 11–14 · 仕上げ 15–16'],
        ['Example targets', 'New words 120 → 100 → 60 → 0 a week (1,320) · mocks in weeks 1, 6, 11, 13, 15'],
        ['Every week', 'Most hours to the weakest section · error log (what, why, fix) · 20-minute Sunday review']
      ]
    }
  ],
  project: {
    title: 'A 16-week N1 plan with reading-speed and vocabulary targets',
    intro: 'Build a study plan you will actually follow: measure where you are, set numbers you can check every week, and give the most time to your weakest section. The starter below is a fill-in template; replace every <code>[ ]</code>. The targets in this track are examples, not official numbers — set your own from your week-1 results, and check the official JLPT site for the current test date and format before you fix your weeks.',
    steps: [
      '<b>Measure.</b> Do one timed mock or a timed set of each section (grammar/vocabulary, reading, listening). Write your % per section and name the weakest one.',
      '<b>Reading baseline.</b> Time yourself on one opinion essay. Count the characters (punctuation included) and divide by the minutes: that is your starting characters per minute.',
      '<b>Hours.</b> Decide your hours per week. Split them so the weakest section gets the largest share; check that the split adds up to the total.',
      '<b>Phases.</b> Fill the four phases (基礎固め, 拡充, 実戦, 仕上げ) with what you will do daily in each. No new words in the last two weeks.',
      '<b>Targets.</b> Set new words per week for each phase and add up the total. Set three reading-speed checkpoints (start, middle, end) that rise step by step.',
      '<b>Mocks and the log.</b> Put five mock weeks in your calendar. Create an error log with three columns: what, why, the fix.',
      '<b>Every Sunday.</b> 20 minutes: update the numbers (words, characters per minute, mock %), reread the log, choose three fixes for next week, and adjust the hours if the weakest section changed.'
    ],
    starter: [
      '# 1 Week-1 measurement',
      '語彙・文法 [ ]%  読解 [ ]%  聴解 [ ]%',
      'Weakest: [ ]',
      'Reading: [ ] chars ÷ [ ] min = [ ] 字/分',
      '',
      '# 2 Weekly hours: [ ] h',
      '[weakest] [ ] h · [ ] [ ] h · [ ] [ ] h',
      'review [ ] h   (check: adds up to [ ] h)',
      '',
      '# 3 Phases',
      '1–4   基礎固め: [daily routine]',
      '5–10  拡充: [daily routine]',
      '11–14 実戦: [timed sections + mocks]',
      '15–16 仕上げ: review only, rest',
      '',
      '# 4 Targets',
      'New words/week: [ ] → [ ] → [ ] → 0',
      'Total: 4×[ ] + 6×[ ] + 4×[ ] = [ ]',
      'Reading: w1 [ ] → w8 [ ] → w16 [ ] 字/分',
      'Mock weeks: [ ], [ ], [ ], [ ], [ ]',
      '',
      '# 5 Error log (one line per miss)',
      'what: [ ] | why: [ ] | fix: [ ]',
      '',
      '# 6 Sunday review',
      'words [ ] · 字/分 [ ] · mock % [ ]',
      'Next week’s 3 fixes: [ ] / [ ] / [ ]'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Write your own items:</b> each week, turn three entries from your error log into original practice items (four options, one answer, a reason for each wrong option).',
      '<b>Speed graph:</b> plot your characters-per-minute every Sunday; if it stalls for two weeks, switch to easier texts for volume.',
      '<b>Listening grid drill:</b> with a partner, take turns reading an original four-option script once while the other fills a grid.',
      '<b>Nuance notebook:</b> one minimal pair a day (like きらいがある / 傾向がある), each with a sentence where only one fits.'
    ]
  }
};
