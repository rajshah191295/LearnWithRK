/* JLPT N2 (original) track — "Check yourself" quizzes and Try-it tasks for the Advanced lessons.
 * Unofficial practice: every headline, sentence and question is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n2-headlines': {
    quiz: [
      { q: 'What does the headline 「南町、来年度から給食費を無料へ」 mean?', o: ['Minami Town made school lunches free last year.', 'Minami Town plans to make school lunches free from next year.', 'Minami Town is asking whether lunches should be free.', 'Minami Town stopped free school lunches.'], a: 1,
        why: '〜へ at the end of a headline marks a plan or direction: “is set to”.' },
      { q: '「大手メーカー、工場閉鎖か」 — how sure is the newspaper?', o: ['It is officially confirmed.', 'It is suspected, not confirmed.', 'It is a question for readers.', 'It already happened years ago.'], a: 1,
        why: '〜か in a headline = possibly, reportedly; the full sentence would say 〜のではないかと見られている.' },
      { q: 'In 「確かにA。しかしB。」, where is the writer’s claim?', o: ['In A', 'In B', 'In both equally', 'In neither'], a: 1,
        why: '確かに concedes a point; しかし turns to the writer’s real view.' },
      { q: 'Which sentence is <b>reported</b>, not the writer’s own opinion?', o: ['もっと議論するべきだ。', '利用者は増えると考えられる。', '費用は約2千万円増える見通しだという。', 'それは投資ではないだろうか。'], a: 2,
        why: '〜という passes on what someone else (here, the city) said.' }
    ],
    tryit: {
      task: '<b>Restore three headlines.</b> Rewrite each as a full sentence: ① 「市立病院、夜間診療を開始」 ② 「人気アイドル、引退か」 ③ 「円安で輸入食品も値上がり」',
      hint: '① 体言止め: add は and the verb した / する. ② か = suspected. ③ も = this too; add のため or により.',
      solution: '① 市立病院は夜間診療を開始した。\n② 人気アイドルが引退するのではないかと見られている。\n③ 円安のため、輸入食品も値上がりしている。',
      lang: 'notes'
    }
  },
  'n2-long-sentences': {
    quiz: [
      { q: 'Where should you look first in a long Japanese sentence?', o: ['The first noun', 'The main verb at the end', 'The longest word', 'The first が'], a: 1,
        why: 'Japanese is verb-final: the predicate at the end tells you what the sentence says.' },
      { q: 'In 「田中さんが作った資料は分かりやすい」, what is 分かりやすい?', o: ['田中さん', '資料', '作った', 'Nothing'], a: 1,
        why: '田中さんが作った is a modifying clause on 資料; its が belongs only to that clause.' },
      { q: 'What does ものの do in a long sentence?', o: ['adds a reason', 'splits it into A (admitted) and B (the real point)', 'marks a question', 'shows the topic'], a: 1,
        why: 'A ものの B = A is true, but B; the weight of the sentence is on B.' },
      { q: 'Which is the skeleton of 「市が三年前に始めた無料バスは、利用者の増加により、来月から路線を増やす予定だ。」?', o: ['市が始めた。', '無料バスは路線を増やす予定だ。', '利用者が増加した。', '三年前に始めた。'], a: 1,
        why: 'Topic 無料バス + main predicate 増やす予定だ; 市が三年前に始めた is a modifier and 利用者の増加により is a reason.' }
    ],
    tryit: {
      task: '<b>Find the skeleton.</b> 「地元の大学と協力して開発された新しい農業ロボットは、人手不足に悩む農家から注目されているものの、価格が高いため、まだ普及していない。」 Write the skeleton and say where the main point is.',
      hint: 'End verb first, then the topic は. Bracket the modifiers before ロボット and 農家. ものの splits the sentence.',
      solution: 'Skeleton: ロボットは、注目されているものの、まだ普及していない。\nMain point (after ものの): it has not spread yet, because it is expensive (価格が高いため).',
      lang: 'notes'
    }
  },
  'n2-kanji-compounds': {
    quiz: [
      { q: 'How is 発見 read?', o: ['はつけん', 'はっけん', 'はっげん', 'ほっけん'], a: 1,
        why: 'はつ + けん: つ becomes the small っ before a k-sound → はっけん.' },
      { q: 'Which word is 湯桶読み (kun + on)?', o: ['台所', '場所', '学校', '安全'], a: 1,
        why: '場 (ば, kun) + 所 (しょ, on). 台所 is the opposite (on + kun); 学校 and 安全 are on + on.' },
      { q: 'What does 未完成 most likely mean?', o: ['never complete', 'not complete yet', 'completely finished', 'not a completion'], a: 1,
        why: '未 = not yet: 未完成 = unfinished, not completed yet.' },
      { q: 'Why is 手紙 read てがみ?', o: ['on + on', 'rendaku: か becomes が', 'the small っ', 'it is 重箱読み'], a: 1,
        why: 'In a native compound the second part’s first sound is often voiced (連濁): て + かみ → てがみ.' }
    ],
    tryit: {
      task: '<b>Decode four words.</b> Guess reading and meaning from the parts: 再開, 無関係, 非常口, 低温.',
      hint: '再 = again, 無 = without, 非常 = emergency, 低 = low. Compounds use on readings.',
      solution: '再開 さいかい = reopening · 無関係 むかんけい = unrelated · 非常口 ひじょうぐち = emergency exit (口 くち → ぐち, rendaku) · 低温 ていおん = low temperature.',
      lang: 'notes'
    }
  }
});
