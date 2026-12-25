/* Japanese Through Stories track: Intermediate lessons (level 'mid'): three original N3 stories about
 * inference (ようだ・らしい), favours (くれる・あげる・もらう) and tracking who does what (passive, causative).
 * Uses the story engine window.TGR from core.js (loaded first). Stories give kana and English; romaji only for words.
 * Every story, sentence and question is original, written for this track. Unofficial practice; not JLPT material.
 * People are fictional. CSS: core.css (shared) + intermediate.css (every class and id starts with tgradedread-). */
(function () {
  'use strict';
  var T = window.TGR;
  if (!T) throw new Error('graded-readers intermediate: core.js must load first');
  var lesson = T.lesson, fail = T.fail;
  var S = [];

  /* ======================= 1. The neighbours' cat (N3) ======================= */
  var CAT = [
    ['最近、となりの家の猫が毎晩うちのベランダに来る。', 'さいきん、となりのいえのねこがまいばんうちのベランダにくる。', '', 'Lately, the neighbours’ cat comes to our balcony every night.'],
    ['朝になると、ベランダのごみ袋が少し破られている。', 'あさになると、ベランダのごみぶくろがすこしやぶられている。', '', 'When morning comes, the rubbish bag on the balcony has been torn a little.'],
    ['どうやら、猫は食べ物を探しているようだ。', 'どうやら、ねこはたべものをさがしているようだ。', '', 'It seems the cat is looking for food.'],
    ['大家さんの話によると、となりの人は先月入院したらしい。', 'おおやさんのはなしによると、となりのひとはせんげつにゅういんしたらしい。', '', 'According to the landlord, the neighbour went into hospital last month.'],
    ['それで猫は、えさをくれる人を探していたのかもしれない。', 'それでねこは、えさをくれるひとをさがしていたのかもしれない。', '', 'So perhaps the cat had been looking for someone to feed it.'],
    ['その夜、私はベランダに小さな皿を置いておいた。', 'そのよる、わたしはベランダにちいさなさらをおいておいた。', '', 'That night, I left a small dish out on the balcony.']
  ];
  if (CAT.length !== 6) fail('gr-n3-neighbor-cat', 'story length');
  S.push(lesson({
    level: 'mid', key: 'm1', id: 'gr-n3-neighbor-cat', title: 'The Neighbours’ Cat (N3)', pillar: 'N3 story', stitle: 'となりの猫', wide: true, win: 5,
    tag: 'An N3 mini mystery. The narrator never says anything for certain: <b>ようだ</b>, <b>らしい</b> and <b>かもしれない</b> tell you how sure they are and where the idea came from.',
    moral: 'ようだ = my guess from what I see · らしい = what I heard · かもしれない = maybe',
    story: CAT,
    notes: [
      '# Reading notes',
      '- 〜と (after a dictionary form) = whenever, when',
      '- 破られている = has been torn (a passive result)',
      '- どうやら 〜ようだ = it seems (from what I see)',
      '- 〜によると 〜らしい = according to …, apparently (heard)',
      '- 〜のかもしれない = perhaps that is why',
      '- 置いておいた = left it out (ready for later)',
      '',
      '# Inference words',
      'ようだ / みたい: my own guess from clues',
      'らしい / そうだ: information from someone else',
      'かもしれない: one possibility, low certainty'
    ],
    steps: [
      { at: [1, 2, '- 〜と (after a dictionary form) = whenever, when', '- 破られている = has been torn (a passive result)'], head: ['手がかり', 'てがかり', 'tegakari', 'the clues'],
        say: 'The story opens with two clues: the cat visits <b>every night</b>, and each morning the bag <b>has been torn</b>. 〜られている describes the state left behind.',
        v: 'page', d: { upto: 2, on: 2, words: [['毎晩', 'まいばん', 'maiban', 'every night'], ['朝になると', 'あさになると', 'asa ni naru to', 'when morning comes'], ['破られている', 'やぶられている', 'yaburarete iru', 'has been torn']] } },
      { at: [3, '- どうやら 〜ようだ = it seems (from what I see)'], head: ['見て推量する', 'みてすいりょうする', 'mite suiryō suru', 'guessing from what you see'],
        say: '<b>どうやら 〜ようだ</b>: the narrator joins the clues into a guess. ようだ means “it looks that way <b>to me</b>”, based on what they saw.',
        v: 'page', d: { upto: 3, on: 3, words: [['どうやら', '', 'dōyara', 'apparently, it seems'], ['探している', 'さがしている', 'sagashite iru', 'is looking for'], ['ようだ', '', 'yō da', 'it seems (my guess)']] } },
      { at: [4, '- 〜によると 〜らしい = according to …, apparently (heard)'], head: ['聞いた情報', 'きいたじょうほう', 'kiita jōhō', 'information heard'],
        say: 'Now a new kind of evidence: something the landlord <b>said</b>. 〜によると … <b>らしい</b> marks second-hand information.',
        v: 'page', d: { upto: 4, on: 4, words: [['大家さん', 'おおやさん', 'ōya-san', 'landlord'], ['によると', '', 'ni yoru to', 'according to'], ['入院した', 'にゅういんした', 'nyūin shita', 'went into hospital']] } },
      { at: ['# Inference words', 'ようだ / みたい: my own guess from clues', 'らしい / そうだ: information from someone else', 'かもしれない: one possibility, low certainty'], head: ['どこから来た情報か', 'どこからきたじょうほうか', 'doko kara kita jōhō ka', 'where the idea comes from'],
        say: 'Each ending answers a question for the reader: <b>where</b> did this idea come from, and <b>how sure</b> is the narrator?',
        v: 'rows', d: { cols: ['ending', 'source', 'in the story'], ct: ['blue', 'gray', 'gray'], w: '170px 1fr 1fr', rows: [
          [['ようだ', 'yō da'], 'my own guess from clues', 'the torn bag → looking for food'],
          [['みたい', 'mitai'], 'the same, in casual speech', 'えさを探してるみたい'],
          [['らしい', 'rashii'], 'something I heard or read', 'the landlord’s news'],
          [['かもしれない', 'ka mo shirenai'], 'one possibility, not sure', 'the narrator’s theory']] } },
      { at: [5, '- 〜のかもしれない = perhaps that is why'], head: ['推理をまとめる', 'すいりをまとめる', 'suiri o matomeru', 'putting it together'],
        say: '<b>それで</b> (that is why) joins the two pieces of evidence. 〜<b>のかもしれない</b> offers an explanation, but carefully: “perhaps”.',
        v: 'page', d: { upto: 5, on: 5, words: [['それで', '', 'sorede', 'so, that is why'], ['えさをくれる人', 'えさをくれるひと', 'esa o kureru hito', 'someone who feeds it'], ['かもしれない', '', 'ka mo shirenai', 'might, perhaps']] } },
      { at: ['ようだ / みたい: my own guess from clues', 'らしい / そうだ: information from someone else', 'かもしれない: one possibility, low certainty'], head: ['確かさのものさし', 'たしかさのものさし', 'tashikasa no monosashi', 'a scale of certainty'],
        say: 'Put the endings on a scale. From “maybe” to “I am sure”, the ending tells you how much to trust each sentence.',
        v: 'scale', d: { lo: 'maybe', hi: 'sure', on: 1, marks: [
          [9, 'かもしれない', 'maybe, one possibility', 'blue'], [37, 'ようだ・らしい', 'it seems / I hear', 'green'],
          [68, 'はずだ', 'should be (by logic)', 'amber'], [91, 'に違いない', 'must be (strong)', 'red']],
          note: 'The narrator never goes past <b>ようだ</b>: the story stays a gentle guess.' } },
      { at: [6, '- 置いておいた = left it out (ready for later)'], head: ['行動で終わる', 'こうどうでおわる', 'kōdō de owaru', 'ending with an action'],
        say: 'The ending is an action, not an explanation: a small dish <b>left out</b> (置いておいた). The reader understands what the narrator decided.',
        v: 'page', d: { upto: 6, on: 6, words: [['その夜', 'そのよる', 'sono yoru', 'that night'], ['小さな皿', 'ちいさなさら', 'chiisana sara', 'a small dish'], ['置いておいた', 'おいておいた', 'oite oita', 'left it out (ready)']] } },
      { at: [4, 5], head: ['内容チェック', 'ないようチェック', 'naiyō chekku', 'comprehension check'],
        say: 'Combine the two kinds of evidence: what the narrator saw and what the landlord said.',
        v: 'ask', d: { q: ['猫がベランダに来るのはなぜだと考えられるか。', 'ねこがベランダにくるのはなぜだとかんがえられるか。', '', 'Why does the cat probably come to the balcony?'],
          o: [['ベランダが暖かいから', '', '', 'Because the balcony is warm'], ['私の猫と遊びたいから', '', '', 'Because it wants to play with my cat'],
            ['飼い主が入院して、えさがもらえないから', '', '', 'Because its owner is in hospital and nobody feeds it'], ['大家さんに追い出されたから', '', '', 'Because the landlord chased it out']], a: 2, ev: 5 } }
    ]
  }));

  /* ======================= 2. A letter from Grandma (N3) ======================= */
  var LET = [
    ['春になって、祖母から手紙が届いた。', 'はるになって、そぼからてがみがとどいた。', '', 'Spring came, and a letter arrived from my grandmother.'],
    ['「元気にしていますか。こちらは桜が咲き始めました。」', '「げんきにしていますか。こちらはさくらがさきはじめました。」', '', '“Are you keeping well? Here the cherry blossoms have started to bloom.”'],
    ['「先週、となりの田中さんが庭の草を取ってくれました。」', '「せんしゅう、となりのたなかさんがにわのくさをとってくれました。」', '', '“Last week, Mr Tanaka next door weeded the garden for me.”'],
    ['「お礼に、田中さんにおはぎを作ってあげました。」', '「おれいに、たなかさんにおはぎをつくってあげました。」', '', '“To thank him, I made him some ohagi.”'],
    ['「夏休みには、また顔を見せてくださいね。」', '「なつやすみには、またかおをみせてくださいね。」', '', '“Please come and see me again in the summer holidays.”'],
    ['私はすぐに返事を書いて、母に出してもらった。', 'わたしはすぐにへんじをかいて、ははにだしてもらった。', '', 'I wrote a reply straight away and had my mother post it.']
  ];
  var ME = ['me', 'the narrator', 'blue'], GRAN = ['Grandma', 'the letter writer', 'purple'], TANAKA = ['Mr Tanaka', 'the neighbour', 'green'], MOM = ['Mum', 'the narrator’s mother', 'amber'];
  S.push(lesson({
    level: 'mid', key: 'm2', id: 'gr-n3-letter', title: 'A Letter from Grandma (N3)', pillar: 'N3 story', stitle: '祖母からの手紙', wide: true, win: 5,
    tag: 'A letter inside a story. Follow the favours with <b>〜てくれる</b>, <b>〜てあげる</b> and <b>〜てもらう</b>: the verb shows who helped whom, even with no names.',
    moral: 'くれる = toward me · あげる = away from me · もらう = I receive (often: I asked)',
    story: LET,
    notes: [
      '# Reading notes',
      '- Narration is plain (届いた); the letter inside 「 」 is polite',
      '- 咲き始めました = have started to bloom (verb stem + 始める)',
      '- 〜てくれました: someone did it for me (or my family)',
      '- 〜てあげました: I did it for someone else',
      '- 顔を見せてください = come and see me (lit. show me your face)',
      '- 〜てもらった: I had someone do it for me',
      '',
      '# Favours: the arrow',
      'くれる: toward the speaker’s side',
      'あげる: away from the speaker’s side',
      'もらう: the speaker receives (from に / から)'
    ],
    steps: [
      { at: [1, 2, '- Narration is plain (届いた); the letter inside 「 」 is polite'], head: ['二つの声', 'ふたつのこえ', 'futatsu no koe', 'two voices'],
        say: 'Two voices: the narrator speaks plainly (<b>届いた</b>), and the letter in 「 」 is polite (<b>咲き始めました</b>). The style tells you who is “speaking”.',
        v: 'page', d: { upto: 2, on: 2, words: [['届いた', 'とどいた', 'todoita', 'arrived'], ['元気にしていますか', 'げんきにしていますか', 'genki ni shite imasu ka', 'are you keeping well?'], ['咲き始めました', 'さきはじめました', 'sakihajimemashita', 'have started to bloom']] } },
      { at: [3, '- 〜てくれました: someone did it for me (or my family)'], head: ['〜てくれる', '', 'te kureru', 'someone does it for me'],
        say: 'Mr Tanaka pulled the weeds, and <b>てくれました</b> shows the favour came <b>toward</b> Grandma, the speaker. It also sounds grateful.',
        v: 'page', d: { upto: 3, on: 3, words: [['庭の草を取る', 'にわのくさをとる', 'niwa no kusa o toru', 'weed the garden'], ['取ってくれました', 'とってくれました', 'totte kuremashita', 'did it for me']] } },
      { at: ['くれる: toward the speaker’s side'], head: ['くれる · こちらへ', '', 'kureru · kochira e', 'kureru: toward me'],
        say: 'Draw the arrow. The favour moves from Mr Tanaka <b>to</b> Grandma, the person writing. That direction is always <b>くれる</b>.',
        v: 'give', d: { people: [TANAKA, GRAN], from: 0, to: 1, verb: ['取ってくれた', 'toward the speaker'],
          s: ['田中さんが庭の草を取ってくれました。', 'たなかさんがにわのくさをとってくれました。', '', 'Mr Tanaka weeded the garden for me.'] } },
      { at: [4, '- 〜てあげました: I did it for someone else', 'あげる: away from the speaker’s side'], head: ['〜てあげる', '', 'te ageru', 'I do it for someone'],
        say: 'Grandma thanks him with ohagi: <b>作ってあげました</b>. Now the favour goes <b>away</b> from the speaker, so the verb is あげる.',
        v: 'give', d: { people: [TANAKA, GRAN], from: 1, to: 0, verb: ['作ってあげた', 'away from the speaker'],
          s: ['田中さんにおはぎを作ってあげました。', 'たなかさんにおはぎをつくってあげました。', '', 'I made him some ohagi.'],
          note: 'To someone senior, 〜てあげる can sound pushy. Here it is fine: Grandma is telling family.' } },
      { at: [5, '- 顔を見せてください = come and see me (lit. show me your face)'], head: ['手紙の結び', 'てがみのむすび', 'tegami no musubi', 'how the letter ends'],
        say: 'The letter closes with a wish. <b>顔を見せてください</b> literally means “show me your face”: a warm way to say “come and visit”.',
        v: 'page', d: { upto: 5, on: 5, words: [['夏休み', 'なつやすみ', 'natsuyasumi', 'summer holidays'], ['顔を見せて', 'かおをみせて', 'kao o misete', 'come and see me'], ['ね', '', 'ne', 'soft “won’t you?”']] } },
      { at: [6, '- 〜てもらった: I had someone do it for me', 'もらう: the speaker receives (from に / から)'], head: ['〜てもらう', '', 'te morau', 'I have someone do it'],
        say: 'Back in the narrator’s voice: <b>母に出してもらった</b>. The narrator receives the favour, and もらう suggests they <b>asked</b> Mum to post it.',
        v: 'give', d: { people: [ME, MOM], from: 1, to: 0, verb: ['出してもらった', 'I receive'],
          s: ['母に出してもらった。', 'ははにだしてもらった。', '', 'I had my mother post it.'],
          note: 'With もらう the <b>doer</b> takes に: 母<b>に</b>. The narrator is the subject.' } },
      { at: ['# Favours: the arrow', 'くれる: toward the speaker’s side', 'あげる: away from the speaker’s side', 'もらう: the speaker receives (from に / から)'], head: ['三つの動詞', 'みっつのどうし', 'mittsu no dōshi', 'three verbs, three arrows'],
        say: 'Three verbs, three arrows. Because Japanese drops names, these verbs are often the only clue to <b>who did what for whom</b>.',
        v: 'rows', d: { cols: ['verb', 'direction', 'in the story'], ct: ['amber', 'gray', 'gray'], w: '200px 1fr 1fr', rows: [
          [['〜てくれる', 'te kureru'], 'someone → me (my side)', 'Mr Tanaka → Grandma'],
          [['〜てあげる', 'te ageru'], 'me → someone', 'Grandma → Mr Tanaka'],
          [['〜てもらう', 'te morau'], 'I receive (often I asked)', 'Mum → the narrator']] } },
      { at: [6], head: ['内容チェック', 'ないようチェック', 'naiyō chekku', 'comprehension check'],
        say: 'Careful: the narrator wrote the reply, but who took it to the post? The verb ending answers it.',
        v: 'ask', d: { q: ['返事を出したのはだれか。', 'へんじをだしたのはだれか。', '', 'Who posted the reply?'],
          o: [['私', 'わたし', '', 'The narrator'], ['祖母', 'そぼ', '', 'Grandma'], ['田中さん', '', '', 'Mr Tanaka'], ['母', 'はは', '', 'The narrator’s mother']], a: 3, ev: 6 } }
    ]
  }));

  /* ======================= 3. The last train (N3) ======================= */
  var TRAIN = [
    ['会議が長引いて、駅に着いたのは十二時前だった。', 'かいぎがながびいて、えきについたのはじゅうにじまえだった。', '', 'The meeting ran long, and it was just before midnight when I reached the station.'],
    ['走ったが、目の前でドアが閉まってしまった。', 'はしったが、めのまえでドアがしまってしまった。', '', 'I ran, but the doors closed right in front of me.'],
    ['しかも、雨に降られて、スーツもぬれてしまった。', 'しかも、あめにふられて、スーツもぬれてしまった。', '', 'On top of that, I got caught in the rain, and my suit got wet too.'],
    ['タクシー乗り場には長い列ができていた。', 'タクシーのりばにはながいれつができていた。', '', 'A long queue had formed at the taxi rank.'],
    ['仕方なく妻に電話すると、「迎えに行くよ」と言ってくれた。', 'しかたなくつまにでんわすると、「むかえにいくよ」といってくれた。', '', 'With no other choice I called my wife, and she said, “I’ll come and get you.”'],
    ['次の日、部長は私たちを遅くまで残らせたことを謝った。', 'つぎのひ、ぶちょうはわたしたちをおそくまでのこらせたことをあやまった。', '', 'The next day, the department head apologised for making us stay so late.']
  ];
  S.push(lesson({
    level: 'mid', key: 'm3', id: 'gr-n3-last-train', title: 'The Last Train (N3)', pillar: 'N3 story', stitle: '終電', wide: true, win: 5,
    tag: 'A bad night told with no “I” at all. Track the hidden subject through <b>〜てしまった</b>, the suffering passive <b>雨に降られて</b> and the causative <b>残らせた</b>.',
    moral: 'No subject? Assume the narrator, then let passive and causative endings show who acted on whom',
    story: TRAIN,
    notes: [
      '# Reading notes',
      '- No 私 in line 1: the narrator is the hidden subject',
      '- 〜のは X だった = it was X when … (focus on X)',
      '- 〜てしまった = it happened (and I regret it)',
      '- 雨に降られて = got rained on (suffering passive)',
      '- 「…」と言ってくれた: the wife said it, kindly',
      '- 残らせた = made (us) stay (causative)',
      '',
      '# Who did what?',
      'passive: X に V-られる = X did it, I was affected',
      'causative: X を V-させる = I made / let X do it'
    ],
    steps: [
      { at: [1, '- No 私 in line 1: the narrator is the hidden subject', '- 〜のは X だった = it was X when … (focus on X)'], head: ['見えない主語', 'みえないしゅご', 'mienai shugo', 'the hidden subject'],
        say: 'Who reached the station? The text never says 私. When a first-person story drops the subject, it is usually <b>the narrator</b>.',
        v: 'chain', d: { parts: [['会議が長引いて', 'cause: the meeting ran long', 'gray'], ['（私が）駅に着いたのは', '(I) reached the station: topic', 'blue'], ['十二時前だった', 'focus: just before 12', 'amber']],
          s: TRAIN[0], note: '〜<b>のは</b> X <b>だった</b> puts the spotlight on X: the time.' } },
      { at: [2, '- 〜てしまった = it happened (and I regret it)'], head: ['〜てしまった', '', 'te shimatta', 'it happened, sadly'],
        say: '<b>閉まってしまった</b>: the doors closed, and てしまった adds the feeling, “too late, what a pity”. The reader hears the narrator sigh.',
        v: 'page', d: { upto: 2, on: 2, words: [['目の前で', 'めのまえで', 'me no mae de', 'right in front of me'], ['閉まってしまった', 'しまってしまった', 'shimatte shimatta', 'closed (sadly)']] } },
      { at: [3, '- 雨に降られて = got rained on (suffering passive)'], head: ['迷惑の受け身', 'めいわくのうけみ', 'meiwaku no ukemi', 'the suffering passive'],
        say: '<b>しかも</b> = on top of that. 雨<b>に降られて</b> is a passive of an intransitive verb: the rain fell, and the narrator <b>suffered</b> it.',
        v: 'page', d: { upto: 3, on: 3, words: [['しかも', '', 'shikamo', 'on top of that'], ['雨に降られて', 'あめにふられて', 'ame ni furarete', 'got rained on'], ['ぬれてしまった', '', 'nurete shimatta', 'got wet (sadly)']] } },
      { at: ['passive: X に V-られる = X did it, I was affected'], head: ['能動と受け身', 'のうどうとうけみ', 'nōdō to ukemi', 'plain fact vs suffering'],
        say: 'Same event, two views. <b>雨が降った</b> is a weather report. <b>雨に降られた</b> puts the narrator in the scene as the one who got wet.',
        v: 'flow', d: { fh: 'a fact', from: ['雨が降った。', 'あめがふった。', 'ame ga futta.', 'It rained.'], via: ['が → に · 降る → 降られる', 'passive'],
          th: 'I was affected', to: ['雨に降られた。', 'あめにふられた。', 'ame ni furareta.', 'I got caught in the rain.'], t: 'red' } },
      { at: [4, 5, '- 「…」と言ってくれた: the wife said it, kindly'], head: ['助けが来る', 'たすけがくる', 'tasuke ga kuru', 'help arrives'],
        say: 'Who said 「迎えに行くよ」? The wife: he called her, she answered. <b>言ってくれた</b> shows the narrator is grateful.',
        v: 'page', d: { upto: 5, on: 5, words: [['タクシー乗り場', 'タクシーのりば', 'takushī noriba', 'taxi rank'], ['仕方なく', 'しかたなく', 'shikata naku', 'with no choice'], ['迎えに行く', 'むかえにいく', 'mukae ni iku', 'go to pick up']] } },
      { at: [6, '- 残らせた = made (us) stay (causative)', 'causative: X を V-させる = I made / let X do it'], head: ['使役', 'しえき', 'shieki', 'the causative'],
        say: '<b>残らせた</b> = made someone stay. The department head is the causer, 私たち<b>を</b> are the ones made to stay, and he apologises for it.',
        v: 'give', d: { people: [['department head', 'the causer', 'purple'], ['us', 'made to stay', 'blue']], from: 0, to: 1, verb: ['残らせた', 'made … stay'],
          s: ['部長は私たちを遅くまで残らせた。', 'ぶちょうはわたしたちをおそくまでのこらせた。', '', 'The department head made us stay late.'] } },
      { at: ['# Who did what?', 'passive: X に V-られる = X did it, I was affected', 'causative: X を V-させる = I made / let X do it'], head: ['だれが何をした？', 'だれがなにをした？', 'dare ga nani o shita?', 'who did what?'],
        say: 'Check the whole night in one table. Each ending fixes <b>who acted</b> and <b>who was affected</b>, even with names missing.',
        v: 'rows', d: { cols: ['verb', 'who acted', 'who was affected'], ct: ['amber', 'green', 'red'], w: '210px 1fr 1fr', rows: [
          [['閉まってしまった', 'shimatte shimatta'], 'the doors', 'the narrator (missed it)'],
          [['雨に降られて', 'ame ni furarete'], 'the rain', 'the narrator (got wet)'],
          [['言ってくれた', 'itte kureta'], 'the wife', 'the narrator (helped)'],
          [['残らせた', 'nokoraseta'], 'the department head', 'the team (stayed late)']] } },
      { at: [6], head: ['内容チェック', 'ないようチェック', 'naiyō chekku', 'comprehension check'],
        say: 'The causative tells you who decided the late meeting, and who apologised.',
        v: 'ask', d: { q: ['会議で遅くまで残らせたのはだれか。', 'かいぎでおそくまでのこらせたのはだれか。', '', 'Who made people stay late at the meeting?'],
          o: [['妻', 'つま', '', 'The wife'], ['部長', 'ぶちょう', '', 'The department head'], ['タクシーの運転手', 'タクシーのうんてんしゅ', '', 'The taxi driver'], ['私', 'わたし', '', 'The narrator']], a: 1, ev: 6 } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gr-n3-neighbor-cat': {
      facts: [['ようだ / みたい', 'A guess from what the speaker sees or senses; みたい is the casual form'],
        ['らしい', 'Hearsay, or a guess based on outside information; N + らしい can also mean “typical of”'],
        ['そうだ (after a plain form)', 'Pure hearsay: 入院したそうだ = I heard they went into hospital'],
        ['かもしれない', 'One possibility among others: low certainty']],
      pitfalls: ['Reading らしい as the speaker’s own opinion. It usually signals information from someone else.',
        'Treating every sentence as fact. In a mystery, the ending tells you which lines are only guesses.'],
      uses: ['News and reports: 〜によると 〜らしい / そうだ separates sources from facts.',
        'Work email: 〜ようです softens a judgement, e.g. 原因はネットワークのようです.'],
      interview: [{ q: 'What is the difference between 雨が降るようだ and 雨が降るらしい?', a: 'ようだ is my own guess from what I see, such as dark clouds. らしい leans on outside information, such as the weather forecast or what someone told me.' }]
    },
    'gr-n3-letter': {
      facts: [['〜てくれる', 'Someone does something for me or my in-group; sounds grateful'],
        ['〜てあげる', 'I (or my side) do something for someone else'],
        ['〜てもらう', 'I receive a favour; the doer takes に; often implies I asked'],
        ['Polite letters', 'Letters to family can be polite and warm at once: です・ます with ね and よ']],
      pitfalls: ['Using 〜てくれる for a favour going away from you: 私が田中さんに作ってくれた is wrong; use あげた.',
        'Saying 〜てあげます directly to a superior: it can sound like you are doing them a big favour. Use お〜します instead.'],
      uses: ['Thank-you notes and messages: 手伝ってくれてありがとう.',
        'Asking for help at work: 確認してもらえますか / 確認していただけますか.'],
      interview: [{ q: 'In 母に出してもらった, who posted the letter, and how do you know?', a: 'The mother posted it. With もらう the subject is the receiver (the narrator), and the doer is marked by に: 母に.' }]
    },
    'gr-n3-last-train': {
      facts: [['Dropped subject', 'In first-person stories a missing subject is usually the narrator'],
        ['〜てしまう', 'Completion, often with regret or surprise; casual 〜ちゃう'],
        ['Suffering passive (迷惑の受身)', 'Passive of an event that affected someone badly: 雨に降られる, 隣の人に騒がれる'],
        ['Causative (使役)', 'V-させる: make or let someone do; the person made to act takes を or に']],
      pitfalls: ['Reading 雨に降られた as “the rain was fallen”. It means the speaker was caught in the rain.',
        'Mixing up passive and causative: 残らせた (made someone stay) vs 残された (was left behind / made to stay, from my side).'],
      uses: ['Following office stories and dramas, where who-did-what is shown by verb endings, not names.',
        'Apologies at work: 長い時間お待たせしてすみません uses the causative of 待つ: “I made you wait.”'],
      interview: [{ q: 'Why does Japanese have a passive for intransitive verbs like 降る?', a: 'To show that an event affected someone, usually unpleasantly. 雨に降られた tells the listener the speaker was inconvenienced, which a plain 雨が降った does not.' }]
    }
  });
})();
