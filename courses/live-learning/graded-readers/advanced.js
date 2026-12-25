/* Japanese Through Stories track: Advanced lessons (level 'adv'): an N2 short story, an N1 literary story and
 * an N1 essay. Skills: written grammar (ものの, わけではない, ばかりか, とあって, をよそに, ずにはいられない),
 * parsing long noun-modifying clauses, foreshadowing, and finding an essay's main claim.
 * Uses the story engine window.TGR from core.js (loaded first). Stories give kana and English.
 * Every story, essay and question is original, written for this track. Unofficial practice; not JLPT material.
 * People and places are fictional. CSS: core.css (shared) + advanced.css (every class and id starts with tgradedread-). */
(function () {
  'use strict';
  var T = window.TGR;
  if (!T) throw new Error('graded-readers advanced: core.js must load first');
  var lesson = T.lesson, fail = T.fail;
  var S = [];

  /* ======================= 1. The lighthouse keeper (N2) ======================= */
  var LH = [
    ['島の灯台が無人になると決まったのは、去年の秋のことだった。', 'しまのとうだいがむじんになるときまったのは、きょねんのあきのことだった。', '', 'It was last autumn that the island’s lighthouse was set to become unmanned.'],
    ['灯台守の正夫は、反対したわけではない。', 'とうだいもりのまさおは、はんたいしたわけではない。', '', 'Masao, the lighthouse keeper, did not exactly oppose it.'],
    ['機械の方が正確だと分かってはいるものの、毎晩の点検をやめられずにいた。', 'きかいのほうがせいかくだとわかってはいるものの、まいばんのてんけんをやめられずにいた。', '', 'Although he knew the machines were more accurate, he could not bring himself to stop his nightly checks.'],
    ['最後の夜、嵐が来た。', 'さいごのよる、あらしがきた。', '', 'On the last night, a storm came.'],
    ['停電で自動の灯が消えたばかりか、予備の電源も動かなかった。', 'ていでんでじどうのひがきえたばかりか、よびのでんげんもうごかなかった。', '', 'Not only did the automatic light go out in the power cut, but the backup power failed as well.'],
    ['正夫は古いランプに火をともし、朝まで窓辺に立ち続けた。', 'まさおはふるいランプにひをともし、あさまでまどべにたちつづけた。', '', 'Masao lit the old lamp and stood by the window until morning.'],
    ['港に戻った漁船を数えるうちに、空が白んできた。', 'みなとにもどったぎょせんをかぞえるうちに、そらがしらんできた。', '', 'As he counted the fishing boats that had made it back to port, the sky began to grow light.']
  ];
  if (LH.length !== 7) fail('gr-n2-lighthouse', 'story length');
  S.push(lesson({
    level: 'adv', key: 'a1', id: 'gr-n2-lighthouse', title: 'The Lighthouse Keeper (N2)', pillar: 'N2 story', stitle: '灯台守', wide: true, win: 5,
    tag: 'An N2 short story about the last night of a lighthouse keeper. Read the written-style grammar (<b>わけではない</b>, <b>ものの</b>, <b>ばかりか</b>) and spot the <b>foreshadowing</b> that makes the ending land.',
    moral: 'Written grammar carries the feeling; a habit shown early (伏線) pays off at the turn',
    story: LH,
    notes: [
      '# Reading notes',
      '- 〜のは X のことだった = it was X that … (cleft, focus on X)',
      '- 〜わけではない = it is not that … (partial denial)',
      '- 〜ものの = although (written, a little formal)',
      '- 〜ずにいた = kept not doing, could not bring oneself to',
      '- A ばかりか B も = not only A but also B',
      '- 〜うちに = while … (and a change happens)',
      '- 白んでくる = (the sky) grows pale at dawn',
      '',
      '# Foreshadowing (伏線)',
      'Line 3: the habit he cannot quit',
      'Line 6: the habit saves the night'
    ],
    steps: [
      { at: [1, '- 〜のは X のことだった = it was X that … (cleft, focus on X)'], head: ['書き出し', 'かきだし', 'kakidashi', 'the opening line'],
        say: 'The first line already hides the conflict: the lighthouse will run <b>without people</b>. 〜のは … のことだった puts the focus on when it was decided.',
        v: 'page', d: { upto: 1, on: 1, words: [['灯台', 'とうだい', 'tōdai', 'lighthouse'], ['無人になる', 'むじんになる', 'mujin ni naru', 'become unmanned'], ['決まった', 'きまった', 'kimatta', 'was decided']] } },
      { at: [2, '- 〜わけではない = it is not that … (partial denial)'], head: ['〜わけではない', '', 'wake de wa nai', 'not exactly'],
        say: '<b>反対したわけではない</b>: not that he opposed it. The narrator denies the simple reading and invites us to look for a more mixed feeling.',
        v: 'page', d: { upto: 2, on: 2, words: [['灯台守', 'とうだいもり', 'tōdaimori', 'lighthouse keeper'], ['反対した', 'はんたいした', 'hantai shita', 'opposed'], ['わけではない', '', 'wake de wa nai', 'it is not that …']] } },
      { at: [3, '- 〜ものの = although (written, a little formal)', '- 〜ずにいた = kept not doing, could not bring oneself to'], head: ['長い文を切る', 'ながいぶんをきる', 'nagai bun o kiru', 'cutting a long sentence'],
        say: 'Cut the long line at its joints. Head knowledge (<b>分かってはいるものの</b>) against habit (<b>やめられずにいた</b>): that tension is the whole character.',
        v: 'chain', d: { parts: [['機械の方が正確だと', 'machines are more accurate', 'gray'], ['分かってはいるものの', 'although he knows', 'blue'], ['毎晩の点検を', 'his nightly checks', 'gray'], ['やめられずにいた', 'could not stop', 'red']],
          s: LH[2], note: 'ものの = although; ずにいた = kept on not doing.' } },
      { at: [4, 5, '- A ばかりか B も = not only A but also B'], head: ['転 · 嵐の夜', 'てん · あらしのよる', 'ten · arashi no yoru', 'the turn: a stormy night'],
        say: 'A four-word line, <b>最後の夜、嵐が来た</b>, starts the turn. Then ばかりか stacks the trouble: the light failed, <b>and even</b> the backup.',
        v: 'page', d: { upto: 5, on: 5, words: [['嵐', 'あらし', 'arashi', 'storm'], ['停電', 'ていでん', 'teiden', 'power cut'], ['ばかりか', '', 'bakari ka', 'not only … but'], ['予備の電源', 'よびのでんげん', 'yobi no dengen', 'backup power']] } },
      { at: [6], head: ['見せて語る', 'みせてかたる', 'misete kataru', 'showing, not telling'],
        say: 'No one says “he saved the boats”. We see him light the old lamp and <b>stand until morning</b>. The action tells us what he feels.',
        v: 'page', d: { upto: 6, on: 6, words: [['火をともす', 'ひをともす', 'hi o tomosu', 'light (a lamp)'], ['窓辺', 'まどべ', 'madobe', 'by the window'], ['立ち続けた', 'たちつづけた', 'tachitsuzuketa', 'kept standing']] } },
      { at: ['# Foreshadowing (伏線)', 'Line 3: the habit he cannot quit', 'Line 6: the habit saves the night'], head: ['伏線と回収', 'ふくせんとかいしゅう', 'fukusen to kaishū', 'set-up and pay-off'],
        say: 'Line 3 looked like a small character note. At the turn it becomes the point: the habit he could not quit is what <b>saves the night</b>.',
        v: 'arc', d: { pts: [['起', 'unmanned from tomorrow', 'lines 1–2'], ['承', 'the habit (伏線)', 'line 3'], ['転', 'storm, power fails', 'lines 4–5'], ['結', 'the old lamp, dawn', 'lines 6–7']],
          note: 'When a story spends a line on a habit or an object, expect it to <b>return</b>.' } },
      { at: [7, '- 〜うちに = while … (and a change happens)', '- 白んでくる = (the sky) grows pale at dawn'], head: ['余韻', 'よいん', 'yoin', 'the lingering end'],
        say: '〜<b>うちに</b>: while he counts the boats, dawn comes. The story stops on an image, not a moral. Japanese stories often end with this kind of <b>afterglow</b>.',
        v: 'page', d: { upto: 7, on: 7, words: [['漁船', 'ぎょせん', 'gyosen', 'fishing boat'], ['数えるうちに', 'かぞえるうちに', 'kazoeru uchi ni', 'while counting'], ['白んできた', 'しらんできた', 'shirande kita', 'grew light']] } },
      { at: [5, 6], head: ['内容チェック', 'ないようチェック', 'naiyō chekku', 'comprehension check'],
        say: 'Two lines hold the answer: what failed, and what Masao did about it.',
        v: 'ask', d: { q: ['嵐の夜、灯台の光はどうなったか。', 'あらしのよる、とうだいのひかりはどうなったか。', '', 'What happened to the lighthouse light on the night of the storm?'],
          o: [['予備の電源で自動の灯がついた', '', '', 'The backup power kept the automatic light on'], ['灯台は一晩中暗いままだった', '', '', 'The lighthouse stayed dark all night'],
            ['自動の灯が消え、正夫が古いランプをともした', '', '', 'The automatic light went out and Masao lit the old lamp'], ['正夫が新しい機械を直した', '', '', 'Masao repaired the new machines']], a: 2, ev: 6 } }
    ]
  }));

  /* ======================= 2. The clockmaker's apprentice (N1) ======================= */
  var CL = [
    ['創業百年を迎えるとあって、老舗の時計店には朝から客が絶えなかった。', 'そうぎょうひゃくねんをむかえるとあって、しにせのとけいてんにはあさからきゃくがたえなかった。', '', 'With the shop turning a hundred, the old clock shop had a steady stream of customers from the morning on.'],
    ['弟子の葵は、店のにぎわいをよそに、奥の作業台で一台の懐中時計と向き合っていた。', 'でしのあおいは、みせのにぎわいをよそに、おくのさぎょうだいでいちだいのかいちゅうどけいとむきあっていた。', '', 'Ignoring the bustle of the shop, the apprentice Aoi sat at the workbench in the back, focused on a single pocket watch.'],
    ['それは、師匠が若い頃に初めて修理したという、先代から受け継がれてきた時計だった。', 'それは、ししょうがわかいころにはじめてしゅうりしたという、せんだいからうけつがれてきたとけいだった。', '', 'It was a watch passed down from the previous owner, the very one her master was said to have repaired first as a young man.'],
    ['止まったままの針を見ていると、葵はその時計がたどってきた年月を思わずにはいられなかった。', 'とまったままのはりをみていると、あおいはそのとけいがたどってきたねんげつをおもわずにはいられなかった。', '', 'Looking at the hands, still stopped, Aoi could not help thinking of all the years the watch had been through.'],
    ['夕方、小さな音とともに、秒針が再び動き出した。', 'ゆうがた、ちいさなおととともに、びょうしんがふたたびうごきだした。', '', 'In the evening, with a tiny sound, the second hand began to move again.'],
    ['師匠は何も言わず、一度だけうなずいた。', 'ししょうはなにもいわず、いちどだけうなずいた。', '', 'Her master said nothing and nodded just once.'],
    ['その一度のうなずきは、どんな褒め言葉にもまして、葵の胸に響いた。', 'そのいちどのうなずきは、どんなほめことばにもまして、あおいのむねにひびいた。', '', 'That single nod moved Aoi more than any words of praise could have.']
  ];
  S.push(lesson({
    level: 'adv', key: 'a2', id: 'gr-n1-clockmaker', title: 'The Clockmaker’s Apprentice (N1)', pillar: 'N1 story', stitle: '時計職人の弟子', wide: true, win: 4,
    tag: 'An N1 literary story with long, layered sentences. Learn to find the <b>head noun</b> of a long modifier, and read N1 patterns such as <b>とあって</b>, <b>をよそに</b>, <b>ずにはいられない</b> and <b>にもまして</b>.',
    moral: 'In a long N1 sentence, find the last noun first: everything before it describes it',
    story: CL,
    notes: [
      '# Reading notes',
      '- 〜とあって = because it is a special occasion (written)',
      '- 〜をよそに = paying no attention to, despite',
      '- 〜という = said to be, that is (hearsay inside a modifier)',
      '- 〜ずにはいられない = cannot help doing',
      '- 〜とともに = together with, at the same moment as',
      '- 〜にもまして = even more than',
      '',
      '# Long modifiers',
      'Japanese puts the description BEFORE the noun',
      'Find the head noun at the end, then read the description back'
    ],
    steps: [
      { at: [1, '- 〜とあって = because it is a special occasion (written)'], head: ['〜とあって', '', 'to atte', 'because it is such an occasion'],
        say: '<b>創業百年を迎えるとあって</b>: because the shop turns a hundred. とあって gives a special reason that explains an unusual scene: customers all day.',
        v: 'page', d: { upto: 1, on: 1, words: [['創業百年', 'そうぎょうひゃくねん', 'sōgyō hyakunen', 'a hundred years in business'], ['老舗', 'しにせ', 'shinise', 'long-established shop'], ['客が絶えない', 'きゃくがたえない', 'kyaku ga taenai', 'customers never stop coming']] } },
      { at: [2, '- 〜をよそに = paying no attention to, despite'], head: ['〜をよそに', '', 'o yoso ni', 'paying no attention to'],
        say: 'Front of the shop: crowds. Back room: one apprentice and one watch. <b>をよそに</b> sets the two scenes side by side and tells us Aoi ignores the noise.',
        v: 'page', d: { upto: 2, on: 2, words: [['弟子', 'でし', 'deshi', 'apprentice'], ['にぎわいをよそに', 'にぎわいをよそに', 'nigiwai o yoso ni', 'ignoring the bustle'], ['向き合っていた', 'むきあっていた', 'mukiatte ita', 'was facing, focused on']] } },
      { at: ['# Long modifiers', 'Japanese puts the description BEFORE the noun', 'Find the head noun at the end, then read the description back', 3], head: ['連体修飾を読む', 'れんたいしゅうしょくをよむ', 'rentai shūshoku o yomu', 'reading a long modifier'],
        say: 'Line 3 has two long descriptions before one noun. Jump to the end: <b>時計</b>. Then read back: a watch passed down, and the first one the master repaired.',
        v: 'chain', d: { parts: [['師匠が若い頃に初めて修理したという', 'description 1: first repaired by the master', 'blue'], ['先代から受け継がれてきた', 'description 2: handed down', 'green'], ['時計', 'HEAD NOUN', 'amber']],
          s: CL[2], note: 'という adds “so it is said”: Aoi knows this story only from others.' } },
      { at: [4, '- 〜ずにはいられない = cannot help doing'], head: ['〜ずにはいられない', '', 'zu ni wa irarenai', 'cannot help doing'],
        say: 'Stopped hands make Aoi think of the years the watch has lived. <b>思わずにはいられなかった</b>: she could not help it. A feeling shown through grammar.',
        v: 'page', d: { upto: 4, on: 4, words: [['止まったままの針', 'とまったままのはり', 'tomatta mama no hari', 'hands still stopped'], ['たどってきた年月', 'たどってきたねんげつ', 'tadotte kita nengetsu', 'the years it has been through'], ['思わずにはいられない', 'おもわずにはいられない', 'omowazu ni wa irarenai', 'cannot help thinking']] } },
      { at: [5, '- 〜とともに = together with, at the same moment as'], head: ['転 · 時計が動く', 'てん · とけいがうごく', 'ten · tokei ga ugoku', 'the turn: it runs again'],
        say: 'The turn is tiny: <b>小さな音とともに</b>, with a small sound, the second hand moves. 動き<b>出す</b> = suddenly start.',
        v: 'page', d: { upto: 5, on: 5, words: [['とともに', '', 'to tomo ni', 'along with'], ['秒針', 'びょうしん', 'byōshin', 'second hand'], ['動き出した', 'うごきだした', 'ugokidashita', 'started to move']] } },
      { at: [6, 7, '- 〜にもまして = even more than'], head: ['〜にもまして', '', 'ni mo mashite', 'even more than'],
        say: 'The master says nothing, just <b>one nod</b>. にもまして says that silent nod meant more than any praise. The feeling lives in the gesture.',
        v: 'page', d: { upto: 7, on: 7, words: [['うなずいた', '', 'unazuita', 'nodded'], ['褒め言葉', 'ほめことば', 'homekotoba', 'words of praise'], ['胸に響いた', 'むねにひびいた', 'mune ni hibiita', 'touched her heart']] } },
      { at: ['- 〜とあって = because it is a special occasion (written)', '- 〜をよそに = paying no attention to, despite', '- 〜ずにはいられない = cannot help doing', '- 〜にもまして = even more than'], head: ['N1の書き言葉', '', 'N1 no kakikotoba', 'N1 written patterns'],
        say: 'Four N1 patterns, each doing a job in the story: a <b>reason</b>, a <b>contrast</b>, a <b>feeling</b> and a <b>comparison</b>.',
        v: 'rows', d: { cols: ['pattern', 'job', 'in the story'], ct: ['purple', 'gray', 'gray'], w: '210px 1fr 1fr', rows: [
          [['〜とあって', 'to atte'], 'special reason → unusual scene', 'a hundred years → crowds'],
          [['〜をよそに', 'o yoso ni'], 'ignoring something around you', 'the bustle → Aoi works on'],
          [['〜ずにはいられない', 'zu ni wa irarenai'], 'a feeling you cannot hold back', 'thinking of the watch’s years'],
          [['〜にもまして', 'ni mo mashite'], 'even more than (something big)', 'the nod > any praise']] } },
      { at: [7], head: ['内容チェック', 'ないようチェック', 'naiyō chekku', 'comprehension check'],
        say: 'N1 questions often ask about a feeling the text never names. Find the line that shows it.',
        v: 'ask', d: { q: ['師匠のうなずきについて、正しいものはどれか。', 'ししょうのうなずきについて、ただしいものはどれか。', '', 'Which statement about the master’s nod is correct?'],
          o: [['葵は、言葉で褒めてほしかったと思った', '', '', 'Aoi wished he had praised her in words'], ['どんな褒め言葉よりも、葵の心に深く残った', '', '', 'It stayed with Aoi more deeply than any praise'],
            ['客へのあいさつだった', '', '', 'It was a greeting to a customer'], ['時計がまだ直っていないという意味だった', '', '', 'It meant the watch was not fixed yet']], a: 1, ev: 7 } }
    ]
  }));

  /* ======================= 3. An essay on rain (N1) ======================= */
  var RAIN = [
    ['雨の日を嫌う人は多い。', 'あめのひをきらうひとはおおい。', '', 'Many people dislike rainy days.'],
    ['予定は崩れ、電車は混み、靴はぬれる。', 'よていはくずれ、でんしゃはこみ、くつはぬれる。', '', 'Plans fall apart, trains get crowded, shoes get wet.'],
    ['しかし、雨は私たちから何かを奪うばかりではない。', 'しかし、あめはわたしたちからなにかをうばうばかりではない。', '', 'Yet rain does not only take things away from us.'],
    ['外出をあきらめた午後にこそ、ふだん読めずにいた本を開く余裕が生まれる。', 'がいしゅつをあきらめたごごにこそ、ふだんよめずにいたほんをひらくよゆうがうまれる。', '', 'It is precisely on an afternoon when we give up going out that we find time to open the book we never got round to.'],
    ['雨音は、立ち止まって考えるための時間を与えてくれる。', 'あまおとは、たちどまってかんがえるためのじかんをあたえてくれる。', '', 'The sound of rain gives us time to stop and think.'],
    ['雨の日とは、忙しい毎日に置かれた小さな休符にほかならない。', 'あめのひとは、いそがしいまいにちにおかれたちいさなきゅうふにほかならない。', '', 'A rainy day is nothing other than a small rest placed in our busy lives.'],
    ['そう考えれば、傘を開くのも少し楽しくなるのではないだろうか。', 'そうかんがえれば、かさをひらくのもすこしたのしくなるのではないだろうか。', '', 'Seen that way, might opening an umbrella not become a little more enjoyable?']
  ];
  S.push(lesson({
    level: 'adv', key: 'a3', id: 'gr-n1-rain-essay', title: 'An Essay on Rain (N1)', pillar: 'N1 essay', stitle: '雨の日の効用', wide: true, win: 5,
    tag: 'A short N1 essay (随筆). Essays move from a common view to the writer’s own claim: find the <b>しかし</b>, read the evidence, and weigh endings like <b>にほかならない</b> and <b>ではないだろうか</b>.',
    moral: 'In an essay, the claim comes after しかし; the sentence ending shows how strongly it is made',
    story: RAIN,
    notes: [
      '# Reading notes',
      '- 崩れ、混み: the verb stem joins clauses in written style',
      '- 〜ばかりではない = not only, not just',
      '- 〜にこそ = precisely (at) … (strong focus)',
      '- 〜にほかならない = is nothing other than (strong claim)',
      '- 〜のではないだろうか = might it not be …? (soft claim)',
      '',
      '# Essay shape',
      'common view → しかし → evidence → claim → soft close'
    ],
    steps: [
      { at: [1, 2, '- 崩れ、混み: the verb stem joins clauses in written style'], head: ['一般論から始める', 'いっぱんろんからはじめる', 'ippanron kara hajimeru', 'starting from the common view'],
        say: 'The essay opens with what <b>most people</b> think. Line 2 lists the complaints with bare verb stems (<b>崩れ、混み</b>), the written cousin of the て form.',
        v: 'page', d: { upto: 2, on: 2, words: [['嫌う', 'きらう', 'kirau', 'dislike'], ['予定が崩れる', 'よていがくずれる', 'yotei ga kuzureru', 'plans fall apart'], ['混み', 'こみ', 'komi', '(gets) crowded, and']] } },
      { at: [3, '- 〜ばかりではない = not only, not just'], head: ['しかし · 転換', 'しかし · てんかん', 'shikashi · tenkan', 'しかし: the switch'],
        say: '<b>しかし</b> is the hinge. What follows is the writer’s own view: rain does <b>not only</b> take things away. Read this line twice.',
        v: 'page', d: { upto: 3, on: 3, words: [['しかし', '', 'shikashi', 'however'], ['奪う', 'うばう', 'ubau', 'take away'], ['ばかりではない', '', 'bakari de wa nai', 'not only']] } },
      { at: [4, 5, '- 〜にこそ = precisely (at) … (strong focus)'], head: ['根拠', 'こんきょ', 'konkyo', 'the evidence'],
        say: 'Two pieces of evidence: the free afternoon for a book (<b>にこそ</b> = precisely then), and the sound of rain that lets us stop and think.',
        v: 'page', d: { upto: 5, on: 4, words: [['外出', 'がいしゅつ', 'gaishutsu', 'going out'], ['午後にこそ', 'ごごにこそ', 'gogo ni koso', 'precisely in the afternoon'], ['余裕が生まれる', 'よゆうがうまれる', 'yoyū ga umareru', 'room (time) appears']] } },
      { at: [6, '- 〜にほかならない = is nothing other than (strong claim)'], head: ['主張', 'しゅちょう', 'shuchō', 'the claim'],
        say: 'Here is the claim, and it is the strongest line: a rainy day <b>is nothing other than</b> a rest (休符, a musical rest) in a busy life.',
        v: 'page', d: { upto: 6, on: 6, words: [['休符', 'きゅうふ', 'kyūfu', 'a rest (in music)'], ['にほかならない', '', 'ni hoka naranai', 'is nothing other than']],
          note: 'A metaphor plus a strong ending usually marks the <b>main point</b>.' } },
      { at: [7, '- 〜のではないだろうか = might it not be …? (soft claim)'], head: ['やわらかい結び', 'やわらかいむすび', 'yawarakai musubi', 'a soft close'],
        say: 'The close steps back: <b>〜のではないだろうか</b>. It sounds like a question, but it is the writer gently inviting you to agree.',
        v: 'page', d: { upto: 7, on: 7, words: [['そう考えれば', 'そうかんがえれば', 'sō kangaereba', 'seen that way'], ['のではないだろうか', '', 'no de wa nai darō ka', 'might it not be …?']] } },
      { at: ['# Essay shape', 'common view → しかし → evidence → claim → soft close'], head: ['随筆の形', 'ずいひつのかたち', 'zuihitsu no katachi', 'the shape of an essay'],
        say: 'The shape of most short essays: <b>common view</b>, then しかし, then evidence, then the claim. If time is short, read after しかし first.',
        v: 'arc', d: { pts: [['一', 'common view', 'lines 1–2'], ['二', 'しかし: switch', 'line 3'], ['三', 'evidence → claim', 'lines 4–6'], ['四', 'soft close', 'line 7']] } },
      { at: ['- 〜にほかならない = is nothing other than (strong claim)', '- 〜のではないだろうか = might it not be …? (soft claim)'], head: ['主張の強さ', 'しゅちょうのつよさ', 'shuchō no tsuyosa', 'how strong is the claim?'],
        say: 'Writers choose an ending for each claim. Learn to feel the difference between a <b>soft suggestion</b> and a <b>firm statement</b>.',
        v: 'scale', d: { lo: 'soft', hi: 'firm', on: 3, marks: [
          [9, 'かもしれない', 'it may be', 'blue'], [37, 'ではないだろうか', 'might it not be?', 'green'],
          [65, 'と言える', 'it can be said', 'amber'], [91, 'にほかならない', 'is nothing but', 'red']],
          note: 'This essay uses both ends: firm for the claim, soft for the close.' } },
      { at: [6], head: ['内容チェック', 'ないようチェック', 'naiyō chekku', 'comprehension check'],
        say: 'What does the writer most want to say? Look for the strongest ending after しかし.',
        v: 'ask', d: { q: ['筆者が最も言いたいことはどれか。', 'ひっしゃがもっともいいたいことはどれか。', '', 'What does the writer most want to say?'],
          o: [['雨の日は外出しないほうがいい', '', '', 'It is better not to go out on rainy days'], ['雨の日は、忙しい生活の中の小さな休みである', '', '', 'A rainy day is a small rest in a busy life'],
            ['雨の日は電車が混むので困る', '', '', 'Rainy days are a problem because trains are crowded'], ['傘はもっと楽しいデザインにするべきだ', '', '', 'Umbrellas should have more fun designs']], a: 1, ev: 6 } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gr-n2-lighthouse': {
      facts: [['〜わけではない', 'Partial denial: “it is not (exactly) that …”'],
        ['〜ものの', 'Although; written and slightly formal, similar to けれども'],
        ['A ばかりか B も', 'Not only A but also B; often for things getting worse'],
        ['伏線 (fukusen)', 'Foreshadowing: a detail planted early that matters later; 回収 = paying it off']],
      pitfalls: ['Reading 反対したわけではない as “he agreed”. It only denies the simple reading; the feeling is mixed.',
        'Skipping short lines. In literary stories a very short line (最後の夜、嵐が来た。) often marks the turn.'],
      uses: ['N2 reading sections and Japanese short fiction both reward spotting the turn and the set-up.',
        'Book clubs and teaching: asking “where was this set up?” is a quick way to discuss a story.'],
      interview: [{ q: 'What is foreshadowing, and where is it in this story?', a: 'A detail planted early that matters later. Line 3 shows Masao cannot stop his nightly checks; at the turn, that habit is why he is ready to light the old lamp when the power fails.' }]
    },
    'gr-n1-clockmaker': {
      facts: [['連体修飾 (noun modifier)', 'A clause placed before a noun to describe it; it can be very long'],
        ['〜とあって', 'Because of a special situation; describes a natural result (crowds, excitement)'],
        ['〜をよそに', 'Ignoring something around you, usually worry or noise'],
        ['〜にもまして', 'Even more than; often with 何にもまして (more than anything)']],
      pitfalls: ['Reading a long sentence left to right as separate facts. Find the head noun first, then attach each description to it.',
        'Taking という as “say” every time. Inside a modifier it often means “said to be” or simply links a description.'],
      uses: ['Novels, newspapers and official documents all build long noun phrases, so this skill pays off everywhere.',
        'Contracts and reports: 〜に関する、〜を対象とした chains before a noun follow the same rule.'],
      interview: [{ q: 'How do you parse a sentence like 師匠が若い頃に初めて修理したという、先代から受け継がれてきた時計?', a: 'Find the head noun at the end, 時計. Then attach each description to it: a watch handed down from the previous owner, and said to be the first one the master repaired when young.' }]
    },
    'gr-n1-rain-essay': {
      facts: [['随筆 (zuihitsu)', 'A personal essay: everyday topics, the writer’s view, a reflective tone'],
        ['しかし', 'The usual hinge between the common view and the writer’s own claim'],
        ['〜にほかならない', 'Is nothing other than: a firm, formal claim'],
        ['〜のではないだろうか', 'A soft claim that invites agreement; common at the end of essays']],
      pitfalls: ['Choosing the common view in line 1 as the main idea. The claim comes after しかし.',
        'Reading ではないだろうか as real doubt. It is a polite way of stating the writer’s opinion.'],
      uses: ['N1 and N2 reading questions often ask for 筆者の主張 (the writer’s main claim).',
        'Opinion columns and blog posts follow the same shape, so you can skim them quickly.'],
      interview: [{ q: 'How do you find the main claim in a Japanese essay quickly?', a: 'Look for the hinge, usually しかし or だが, then read on for the strongest ending, such as にほかならない, のである or べきだ. The last paragraph often repeats it more softly.' }]
    }
  });
})();
