/* Japanese Grammar Visualized track: "Check yourself" quizzes and Try-it tasks for the Foundations lessons.
 * Every sentence and question is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gv-sentence-blocks': {
    quiz: [
      { q: 'Where does the verb usually go in a Japanese sentence?', o: ['First, before the subject', 'Right after the subject', 'At the end', 'Anywhere, it is free'], a: 2,
        why: 'Noun blocks can move, but the verb (or です) closes the sentence: 私はパンを食べます.' },
      { q: '犬を猫が追いかけた。 Who did the chasing?', o: ['The cat', 'The dog', 'Both of them', 'It is unclear without context'], a: 0,
        why: 'が marks the subject (猫), を the object (犬). The order only shifts emphasis; the tags decide the roles.' },
      { q: 'Your friend asks 「朝ご飯は？」. Which reply sounds most natural?', o: ['私は私はパンを食べました。', '私はパンを食べました。', 'パンを食べました。', 'パン食べました私は。'], a: 2,
        why: 'The speaker is obvious, so 私は is dropped. 私はパンを食べました is correct but sounds stiff in a casual reply.' },
      { q: 'How do you turn 明日は休みです into a question?', o: ['Move 休み to the front', 'Add か at the end', 'Put か after 明日', 'Change です to だ'], a: 1,
        why: 'A question just adds か after the verb or です: 明日は休みですか. The word order does not change.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write three short sentences about your morning, each with at least two tagged blocks (for example time + place + object + verb). Then rewrite one of them with a different block order that keeps the meaning.',
      hint: 'Use で for the place of an action and を for the object. Keep the verb last in every version.',
      solution: '毎朝、家でコーヒーを飲みます。 / 八時に駅で電車に乗ります。 / 会社でメールを読みます。 — Reordered: 家で、毎朝コーヒーを飲みます。 (Every morning I drink coffee at home. / At eight I get on the train at the station. / I read emails at the office.)',
      lang: 'notes'
    }
  },
  'gv-wa-ga': {
    quiz: [
      { q: '「だれ＿＿このケーキを作りましたか。」 What fills the gap?', o: ['は', 'が', 'を', 'に'], a: 1,
        why: 'A question word is new information, so it takes が, never は: だれが作りましたか.' },
      { q: 'What does 象は鼻が長い mean?', o: ['The elephant’s nose is long (as for elephants, the nose is long)', 'The elephant is longer than its nose', 'Long noses belong to elephants only', 'The nose likes elephants'], a: 0,
        why: '象は sets the topic; 鼻が is the subject of 長い. This X は Y が pattern is very common.' },
      { q: 'In a story: 「昔、小さな村におじいさん＿＿住んでいました。」 Which particle introduces the new character?', o: ['は', 'を', 'で', 'が'], a: 3,
        why: 'Something new enters a story with が. Once introduced, it continues with は: おじいさんは毎日山へ行きました.' },
      { q: 'Which phrase means “the cake I made”?', o: ['私は作ったケーキ', '私が作ったケーキ', '私を作ったケーキ', '私に作ったケーキ'], a: 1,
        why: 'Inside a clause that describes a noun, the doer takes が (or の), not は.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A colleague asks 「だれが会議の資料を作りましたか。」. You made it. Answer, then add one sentence about the meeting room using the X は Y が pattern.',
      hint: 'The answer to a だれ question keeps が. For the second sentence, try 会議室は … が … (as for the meeting room, something is …).',
      solution: '私が作りました。会議室はプロジェクターが新しいです。 — I made it. The meeting room has a new projector (as for the meeting room, the projector is new).',
      lang: 'notes'
    }
  },
  'gv-place-particles': {
    quiz: [
      { q: '「公園＿＿子どもたちが遊んでいます。」 Which particle?', o: ['に', 'を', 'で', 'へ'], a: 2,
        why: 'Playing is an action, so the place takes で. 公園に would be for existence: 公園に子どもがいます.' },
      { q: 'Which sentence means “I leave home at eight”?', o: ['八時に家を出ます。', '八時に家で出ます。', '八時を家に出ます。', '八時で家へ出ます。'], a: 0,
        why: 'With 出る (leave), the place you leave takes を; clock time takes に.' },
      { q: '「この橋＿＿渡ると、駅があります。」 Which particle?', o: ['で', 'に', 'から', 'を'], a: 3,
        why: 'With movement verbs like 渡る (cross), を marks the route passed through.' },
      { q: 'How is the particle へ pronounced?', o: ['he', 'e', 'we', 'ho'], a: 1,
        why: 'As a particle, へ is read e: 駅へ (eki e). As a normal kana inside words it is still he (へや).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Explain the way from your home to a nearby shop in three sentences. Use から … まで, one を for a route, and one で for something you do on the way.',
      hint: 'Picture the arrows: start flag から, end flag まで, the street or park you pass with を, and a stop where you do something with で.',
      solution: '家からスーパーまで歩いて十分です。公園を通って、大きい道を渡ります。途中のパン屋でパンを買います。 — It is ten minutes on foot from home to the supermarket. I go through the park and cross the big road. I buy bread at the bakery on the way.',
      lang: 'notes'
    }
  }
});
