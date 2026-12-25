/* Japanese Grammar Visualized track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. Every example is original; grammar rules are general knowledge.
 * Companies and people are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Particles: the role tags',
      rows: [
        ['は (wa)', 'Topic, “as for …”; known information; contrast: 肉は食べるが、魚は食べない'],
        ['が (ga)', 'Subject; new information; answers だれ / 何; doer inside a describing clause'],
        ['を (o)', 'Object (本を読む) · route (橋を渡る) · place left (家を出る)'],
        ['に (ni)', 'Arrival point (駅に行く) · where something is (公園にいる) · clock time (七時に)'],
        ['で (de)', 'Place of an action (公園で走る) · means (バスで)'],
        ['へ (e) · から · まで', 'Direction (北へ) · from · until; までに = by (a deadline)']
      ]
    },
    {
      h: 'Verb forms',
      rows: [
        ['Group 1 rows', 'a + ない (書かない) · i + ます (書きます) · u (書く) · e + ば / る (書けば, 書ける) · o + う (書こう)'],
        ['う-verbs', 'Use わ on the a-row: 買う → 買わない'],
        ['Group 2 · Group 3', 'Drop る: 食べない, 食べます · する: しない, します · 来る: こない, きます, くれば, こよう'],
        ['て form (G1)', 'うつる → って · むぶぬ → んで · く → いて · ぐ → いで · す → して · 行く → 行って'],
        ['た form', 'Same change as て with た: 飲んだ, 書いた, 話した'],
        ['〜ている', 'Action verb = in progress (読んでいる) · change verb = result (開いている) · まだ〜ていない = not yet']
      ]
    },
    {
      h: 'Conditionals',
      rows: [
        ['と', 'Automatic, every time: ボタンを押すと、ドアが開く · no request after it'],
        ['ば', 'Only if (the requirement): 急げば間に合う · 安ければ · 雨なら(ば)'],
        ['たら', 'Once A has happened: 着いたら電話して · the safe all-rounder'],
        ['なら', 'Given what you said: 京都に行くなら、早く予約して · B can come first'],
        ['〜ても', 'Even if: the result does not change'],
        ['〜場合は · 〜場合のみ', 'Formal “in the case that” · “only in the case that” (specs, manuals)']
      ]
    },
    {
      h: 'Giving, voice and requests',
      rows: [
        ['あげる · くれる · もらう', 'Away from my circle · into my circle · I receive (に / から)'],
        ['Polite twins', 'さしあげる · くださる · いただく'],
        ['Causative', 'G1 a-row + せる (書かせる) · G2 + させる · make or let someone do'],
        ['Passive', 'G1 a-row + れる (読まれる) · G2 + られる · doer takes に · suffering passive: 雨に降られた'],
        ['Request ladder', '見て → 見てください → 見てもらえますか → 見ていただけますか → 見ていただけないでしょうか'],
        ['Must · need not', '〜なければならない = must · 〜てはいけない = must not · 〜なくてもよい = need not']
      ]
    },
    {
      h: 'Picture it first',
      rows: [
        ['Blocks', 'Find the verb at the end, then read each tag back to the start'],
        ['Map', 'Point に · direction へ · stage で · route or exit を'],
        ['Timeline', 'Bar = lasting (まで, ている) · dot = one action (までに, に)'],
        ['Arrows', 'Draw who gives, pushes or is hit: the verb form follows the arrow'],
        ['Gate', 'A condition you must meet (ば, 場合は); a cut line = ても']
      ]
    }
  ],
  project: {
    title: 'Build a Visual Grammar Card Deck',
    intro: 'Make your own deck of eight grammar cards, each with a simple picture (blocks, map, timeline, gate or arrows) and two original example sentences. Drawing the idea yourself is the fastest way to stop translating word by word.',
    steps: [
      '<b>Pick eight points.</b> Choose two particles, two verb forms, two conditionals and two work phrases from this track.',
      '<b>Choose a picture type for each.</b> Blocks for particles, a timeline for 〜ている and まで / までに, a gate or arrow for conditionals, people arrows for giving and voice.',
      '<b>Draw it.</b> On paper or in a slide, sketch the picture with as few words as possible.',
      '<b>Write two sentences.</b> One from daily life, one from work. Add the kana reading and an English meaning.',
      '<b>Add a trap.</b> On the back, write one wrong sentence (✗) next to the right one (✓) and say why in one line.',
      '<b>Test yourself.</b> Cover the sentences, look only at the picture, and say a new sentence aloud.'
    ],
    starter: 'Card template\n------------------------------\nPoint:      までに\nPicture:    timeline, a window that closes on Friday, one dot inside it\nDaily life: 日曜日までに部屋を片付ける。 (にちようびまでにへやをかたづける) I will tidy my room by Sunday.\nWork:       金曜日の17時までにお送りします。 I will send it by 5 p.m. on Friday.\nTrap:       ✗ 金曜日まで送ります → ✓ 金曜日までに送ります (sending happens once)',
    done: [
      'Eight cards, each with a picture and no long English explanation',
      'Every card has one daily-life and one work sentence with reading and meaning',
      'Every card has a ✗ / ✓ trap with a one-line reason',
      'You can say a new sentence for each card from the picture alone'
    ],
    stretch: [
      'Add a ninth card for a point you still mix up, and show it to a Japanese speaker for feedback.',
      'Turn two cards into a 60-second animation in slides: one block or arrow moving per click.',
      'Rewrite one Japanese work email using at least four points from your deck.'
    ]
  }
};
