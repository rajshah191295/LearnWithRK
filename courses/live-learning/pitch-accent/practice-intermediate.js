/* Japanese Pronunciation & Pitch Accent track: "Check yourself" quizzes and Try-it tasks for the Intermediate lessons.
 * Every example is original. Pitch follows Tokyo-based standard Japanese. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pa-four-patterns': {
    quiz: [
      { q: 'What does the accent number [0] mean?', o: ['The first mora is high', 'The word never falls; a following particle stays high', 'The word has no pitch at all', 'The last mora is low'], a: 1,
        why: 'Heiban [0]: low first mora, then high to the end, and the particle stays high. It still has a clear low-high start.' },
      { q: '花 (flower) is [2] and 2 morae long. Which pattern is it?', o: ['heiban', 'atamadaka', 'nakadaka', 'odaka'], a: 3,
        why: 'When the number equals the mora count, the fall comes right after the last mora, onto the particle: odaka.' },
      { q: 'Which is the H/L pattern of 先生が (せんせい [3])?', o: ['L H H L L', 'H L L L L', 'L H H H H', 'L H L L L'], a: 0,
        why: 'Rise after mora 1, high through mora 3, fall after it: せ(L) ん(H) せ(H) い(L) が(L).' },
      { q: '鼻 (nose, [0]) and 花 (flower, [2]) sound the same alone. What tells them apart?', o: ['The first mora', 'The length of な', 'The particle after them: high for 鼻が, low for 花が', 'Nothing: only context'], a: 2,
        why: 'Both words are L H. Only the particle shows the fall: 鼻が stays high, 花が drops.' }
    ],
    tryit: {
      task: '<b>Build a word card.</b> For 日本 (にほん, [2]), 桜 (さくら, [0]) and 猫 (ねこ, [1]) write: morae, pattern name and H/L + が.',
      hint: 'Count the morae first, then compare the number with 0, 1 and the mora count.',
      solution: '日本: 3 morae, nakadaka, L H L L · 桜: 3 morae, heiban, L H H H · 猫: 2 morae, atamadaka, H L L',
      lang: 'notes'
    }
  },
  'pa-verbs-adjectives': {
    quiz: [
      { q: 'Where does every ます form fall?', o: ['After the first mora', 'Never: ます forms are flat', 'On the verb stem', 'Right after ま'], a: 3,
        why: 'Flat or falling verb, the polite ending sets the pitch: 行きま＼す, 食べま＼す.' },
      { q: 'Which verb is flat (heiban)?', o: ['行く', '食べる', '見る', '話す'], a: 0,
        why: '行く [0] never falls. 食べる [2], 見る [1] and 話す [2] all have a fall.' },
      { q: '食べる is a falling verb. Where does 食べない fall?', o: ['After た', 'Just before ない: after べ', 'After な', 'It does not fall'], a: 1,
        why: 'Falling verbs drop just before ない: たべ＼ない. Flat verbs like 行かない stay flat.' },
      { q: '暑い (hot) and 厚い (thick) share the kana あつい. Which is true?', o: ['Both are flat', 'Both fall before い', '暑い falls before い; 厚い is flat', '厚い falls; 暑い is flat'], a: 2,
        why: '暑い [2] drops before い; 厚い [0] stays high. Context usually makes the meaning clear anyway.' }
    ],
    tryit: {
      task: '<b>Polite and plain.</b> For 聞く (flat) and 話す (falling), say where the pitch falls in the dictionary form, the ます form and the ない form.',
      hint: 'Flat stays flat except where ます sets the fall; falling verbs drop before ない.',
      solution: '聞く: no fall · 聞きます: after ま · 聞かない: no fall. 話す: after な (はな＼す) · 話します: after ま · 話さない: after さ (はなさ＼ない).',
      lang: 'notes'
    }
  },
  'pa-devoicing': {
    quiz: [
      { q: 'In which word is the u usually whispered in Tokyo speech?', o: ['すぐ (right away)', 'すき (like)', 'ゆめ (dream)', 'うみ (sea)'], a: 1,
        why: 'In すき the u sits between s and k, both voiceless. In すぐ the g after it is voiced, so the u stays clear.' },
      { q: 'How many morae does です have when its u is whispered?', o: ['1', '1.5', '2', '3'], a: 2,
        why: 'Whispering is not deleting: で・(す) is still two beats, the second one quiet.' },
      { q: 'How is ん in さんぽ (walk) pronounced?', o: ['As m, lips closed', 'As n, tongue tip up', 'As ng', 'It is silent'], a: 0,
        why: 'ん takes the shape of the next sound: before p, b, m the lips close, so it is “sampo”.' },
      { q: 'Which statement about devoicing is right?', o: ['It is required in all regions', 'It removes a mora', 'It only happens in katakana words', 'It is common in Tokyo speech; other regions may whisper less, and both are correct'], a: 3,
        why: 'Devoicing is a strong tendency in Tokyo-based speech; regions such as Kansai devoice less. The beat stays either way.' }
    ],
    tryit: {
      task: '<b>Mark the sounds.</b> In 新聞を読みました, mark (1) how each ん sounds and (2) which vowel is likely whispered.',
      hint: 'Look at the sound right after each ん, and find an i or u between two voiceless consonants.',
      solution: 'しんぶん: first ん before b → m (shimbun); second ん before を (a vowel) → a soft nasal. よみました: the i of し sits between sh and t, both voiceless, so it is usually whispered (yomimash’ta).',
      lang: 'notes'
    }
  }
});
