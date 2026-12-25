/* JLPT N2 (original) track — "Check yourself" quizzes and Try-it tasks for the Foundations lessons.
 * Unofficial practice: every sentence and question is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n2-dearu': {
    quiz: [
      { q: 'Which is the correct である-style version of 「この町は静かでした。」?', o: ['この町は静かである。', 'この町は静かであった。', 'この町は静かだった。', 'この町は静かであります。'], a: 1,
        why: 'でした after a noun or な-adjective becomes であった. 静かだった is plain but not the である style; であります is a polite speech style.' },
      { q: 'Which sentence is <b>wrong</b> in a である-style report?', o: ['費用は高い。', '利用者が増えている。', '費用が高いである。', '問題は時間である。'], a: 2,
        why: 'である never follows an い-adjective. Write 費用が高い.' },
      { q: 'An essay ends with 「〜ではないでしょうか。」 while the rest is in である style. What should it be?', o: ['〜ではないだろうか。', '〜ではないですか。', '〜じゃないか。', '〜ではありませんか。'], a: 0,
        why: 'The soft claim in plain written style is 〜ではないだろうか. The others are polite or casual speech.' },
      { q: 'Where would である style be <b>out of place</b>?', o: ['A university report', 'An opinion column', 'An email to a client', 'A research summary'], a: 2,
        why: 'Anything addressed to a person — emails, letters — stays in です・ます. である is for texts written to no one in particular.' }
    ],
    tryit: {
      task: '<b>Rewrite in である style.</b> 「オンライン会議は便利です。でも、雑談が少ないので、新人は質問しにくいでしょう。これは大きな課題です。」',
      hint: 'Change every ending, and replace the spoken connector でも. After an い-adjective (しにくい), でしょう becomes だろう.',
      solution: 'オンライン会議は便利である。しかし、雑談が少ないため、新人は質問しにくいだろう。これは大きな課題である。\n(ので → ため is also a common written choice.)',
      lang: 'notes'
    }
  },
  'n2-contrast': {
    quiz: [
      { q: '「何度も確認した＿＿、ミスが見つかった。」 — the writer is surprised and a little critical. Which fits best?', o: ['ものの', 'にもかかわらず', 'ために', 'うえで'], a: 1,
        why: 'B (a mistake was found) goes against what A (checking many times) would lead you to expect, with a critical tone → にもかかわらず.' },
      { q: 'Which sentence is <b>unnatural</b>?', o: ['資格は取ったものの、まだ使う機会がない。', '雨にもかかわらず、大勢の人が来た。', '難しいものの、ぜひ挑戦してください。', '安いものの、品質はあまりよくない。'], a: 2,
        why: 'ものの (and にもかかわらず) cannot be followed by a request. Use 難しいかもしれませんが、ぜひ挑戦してください。' },
      { q: 'How does 「不便」 (a な-adjective) connect to ものの?', o: ['不便ものの', '不便のものの', '不便なものの', '不便だものの'], a: 2,
        why: 'な-adjectives keep な before ものの: 不便なものの (or 不便であるものの).' },
      { q: 'Which word carries the speaker’s own <b>disappointment</b>, and suits speech?', o: ['のに', 'にもかかわらず', 'ものの', 'ため'], a: 0,
        why: 'のに expresses personal feeling (せっかく作ったのに…). にもかかわらず and ものの are more neutral and written.' }
    ],
    tryit: {
      task: '<b>Join each pair with にもかかわらず or ものの.</b> ① 平日だ / 会場は満員だった。 ② 新しい制度を作った / 利用者はまだ少ない。 ③ 熱がある / 彼は会議に出た。',
      hint: 'Ask: is B a surprise against A (にもかかわらず), or is A admitted and then limited (ものの)? Nouns take である before ものの.',
      solution: '① 平日にもかかわらず、会場は満員だった。\n② 新しい制度を作ったものの、利用者はまだ少ない。\n③ 熱があるにもかかわらず、彼は会議に出た。',
      lang: 'notes'
    }
  },
  'n2-uede': {
    quiz: [
      { q: '「契約書をよく読んだ＿＿、サインしてください。」 Which meaning does うえで have here?', o: ['in terms of', 'when doing', 'after doing (as a needed step)', 'in addition to'], a: 2,
        why: 'V-た + うえで = do A first, carefully, then B.' },
      { q: 'Choose the right form: 「日本で生活する＿＿、ゴミの出し方は大切だ。」', o: ['したうえで', 'するうえで', 'してうえで', 'のうえで'], a: 1,
        why: 'A general situation (“when living in Japan”) takes the dictionary form: 生活するうえで.' },
      { q: 'What does 「計算の上では、利益が出るはずだ。」 mean?', o: ['After calculating, there will be a profit.', 'On paper (by the numbers), there should be a profit.', 'When calculating, profit is important.', 'In addition to the calculation, there is a profit.'], a: 1,
        why: 'N の上では = in terms of N, on N: on paper, by the numbers.' },
      { q: 'Which sounds natural for everyday order, with no special care needed?', o: ['手を洗ったうえで、ご飯を食べた。', '手を洗ってから、ご飯を食べた。', '手を洗ううえで、ご飯を食べた。', '手を洗うの上で、ご飯を食べた。'], a: 1,
        why: 'Plain order of events uses てから; うえで makes A sound like a formal, required step.' }
    ],
    tryit: {
      task: '<b>A client asks for an answer on the spot.</b> Write one polite sentence that says you will reply after discussing it inside your company, using 〜たうえで.',
      hint: 'Discuss inside the company = 社内で検討する. Reply humbly = ご連絡いたします / お返事いたします.',
      solution: '社内で検討したうえで、改めてご連絡いたします。\n(Also good: 上司と相談したうえで、お返事いたします。)',
      lang: 'notes'
    }
  },
  'n2-nominal': {
    quiz: [
      { q: '「駅で彼が来る＿＿を待っていた。」 Which fits?', o: ['こと', 'の', 'もの', 'さ'], a: 1,
        why: '待つ waits for a concrete event, so it takes の (like 見る, 聞く, 手伝う).' },
      { q: '「私の目標は、毎日日本語の新聞を読む＿＿だ。」', o: ['の', 'こと', 'もの', 'み'], a: 1,
        why: 'Before だ / です in a definition (“my goal is …”) use こと.' },
      { q: 'Which noun means “a strong point, an advantage”?', o: ['強さ', '強み', '強化', '強気'], a: 1,
        why: '強み is the felt quality “strength as an asset”; 強さ is the measurable degree of strength; 強化 means strengthening.' },
      { q: 'Which is the best written-style version of 「人口が減っているので、町の店が閉まっている。」?', o: ['人口の減少により、町の店の閉店が相次いでいる。', '人口が減っているから、店が閉まってるのだ。', '人口が減るのことで、店が閉まる。', '人口が減少的で、店が閉まった。'], a: 0,
        why: 'Written style turns clauses into kango nouns: 減っている → 減少, 閉まる → 閉店, and joins with により.' }
    ],
    tryit: {
      task: '<b>Compress into nouns.</b> Rewrite 「新しい駅ができたので、駅の周りに住む人が増えた。」 as a short written-style sentence.',
      hint: 'できた → 開業 (opening), 増えた → 増加. Join with により or に伴い.',
      solution: '新駅の開業により、駅周辺の人口が増加した。\n(Also good: 新駅の開業に伴い、駅周辺の住民が増えた。)',
      lang: 'notes'
    }
  }
});
