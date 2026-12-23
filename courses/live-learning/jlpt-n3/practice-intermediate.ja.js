/* JLPT N3 (original practice) track — "Check yourself" quizzes and Try-it tasks for the Intermediate lessons.
 * Unofficial practice: every sentence and question is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n3-conditionals': {
    quiz: [
      {
        q: '「この道をまっすぐ行く＿＿、右に郵便局があります。」 (kono michi o massugu iku ___, migi ni yūbinkyoku ga arimasu)：道案内です。',
        o: ['と', 'なら', 'のに', 'ので'],
        a: 0,
        why: '道案内は、いつもそこにあるものを説明します：と（自動的な結果）。'
      },
      {
        q: '友だちが「週末、大阪に行くんだ。」と言いました。助言で返します。どれが合いますか？',
        o: [
          '大阪に行くと、たこ焼きを食べてみて。',
          '大阪に行くなら、たこ焼きを食べてみて。',
          '大阪に行けば、たこ焼きを食べてみて。',
          '大阪に行くので、たこ焼きを食べてみて。'
        ],
        a: 1,
        why: '相手の話題を受けて助言する → なら。と の後に依頼は来ません。'
      },
      {
        q: '高い (takai, expensive) の ば の形はどれですか？',
        o: ['高いば', '高ければ', '高かれば', '高くば'],
        a: 1,
        why: 'い形容詞：い を取って ければ を付ける → 高ければ (takakereba)。'
      },
      {
        q: '「家に帰ったら、荷物が届いていた。」 (ie ni kaettara, nimotsu ga todoite ita) は何を表していますか？',
        o: [
          'If I go home, a parcel will come.',
          'When I got home, I found the parcel had arrived.',
          'I must go home because a parcel is coming.',
          'Whenever I go home, a parcel arrives.'
        ],
        a: 1,
        why: 'たら + 過去の結果は発見を表します：“When I got home, (I found) the parcel had arrived.”'
      }
    ],
    tryit: {
      task: '<b>「もし」を選ぶ。</b> と、ば、たら、なら のどれかで完成させ、理由を述べてください：(1) 春になる＿、桜が咲く。 (2) 仕事が終わっ＿、飲みに行こう。 (3) A:「パソコンを買いたいんです。」 B:「パソコン＿、駅前の店が安いですよ。」 (4) もっと練習す＿、上手になるのに。',
      hint: '自動的・自然 → と。一回の出来事の後の予定や誘い → たら。相手の話題を受ける → なら。仮定の「〜すればいいのに」→ ば。',
      solution: [
        '# 模範解答',
        '1. 春になると、桜が咲く。',
        '   (haru ni naru to, sakura ga saku)',
        '   自然、いつも → と',
        '2. 仕事が終わったら、飲みに行こう。',
        '   (shigoto ga owattara, nomi ni',
        '    ikō) 一回 + 誘い → たら',
        '3. パソコンなら、駅前の店が安いですよ。',
        '   (pasokon nara, ekimae no mise ga',
        '    yasui desu yo) 相手の話題 → なら',
        '4. もっと練習すれば、上手になるのに。',
        '   (motto renshū sureba, jōzu ni',
        '    naru noni) 「〜すればいいのに」→ ば'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n3-passive-causative': {
    quiz: [
      {
        q: '受身を選んでください：「わたしは知らない人に名前を＿＿。」 (watashi wa shiranai hito ni namae o ___) — “A stranger called my name.”',
        o: ['呼ばせた', '呼ばれた', '呼ばされた', '呼んだ'],
        a: 1,
        why: '知らない人が私に対して動作をする → 受身 呼ばれた。呼ばせた だと「私が呼ばせた」の意味になります。'
      },
      {
        q: '「母は弟に野菜を食べさせた。」 (haha wa otōto ni yasai o tabesaseta) で、野菜を食べたのは誰ですか？',
        o: ['母', '弟', '二人とも', '誰も食べていない'],
        a: 1,
        why: '使役：に で示された人が動作をします。母が弟に食べさせた（または食べるのを許した）のです。'
      },
      {
        q: '待つ (matsu, wait) の使役受身の短い形はどれですか？',
        o: ['待たれる', '待たせる', '待たされる', '待てる'],
        a: 2,
        why: '待つ → 待たせる（使役）→ 待たせられる / 短い形 待たされる：“be made to wait”。'
      },
      {
        q: '<b>迷惑の</b>受身はどれですか？',
        o: [
          'この本は多くの人に読まれている。',
          '出かける前に、雨に降られた。',
          '会議は3階で行われます。',
          '先生に名前を覚えられた。'
        ],
        a: 1,
        why: '雨に降られた は自動詞（降る）を使い、話し手が迷惑を受けたことを表します。ほかは中立の受身か直接受身です。'
      }
    ],
    tryit: {
      task: '<b>3 通りに言う。</b> 「店長がアルバイトのケンに倉庫を片付けさせた。」 (the manager made Ken, a part-timer, tidy the storeroom) を、使役受身を使って Ken の側から書き直してください。次に、自分の 1 週間について迷惑の受身の文を 1 つ、〜させてください を使った丁寧な依頼を 1 つ書いてください。',
      hint: '使役受身：Ken は 店長 に … 片付けさせられた。迷惑の受身：自分に何かが起きた（雨、泣いている赤ちゃん、足を踏まれた など）。依頼：V-(さ)せてください。',
      solution: [
        '# 模範解答',
        'ケンは店長に倉庫を片付けさせられた。',
        '(Ken wa tenchō ni sōko o',
        ' katazukesaserareta)',
        '  Ken が行い、店長がさせた。',
        '',
        '電車で隣の人に足を踏まれた。',
        '(densha de tonari no hito ni ashi o',
        ' fumareta) — 足を踏まれた。',
        '',
        'その仕事、わたしにやらせてください。',
        '(sono shigoto, watashi ni yarasete',
        ' kudasai) — 私にやらせてください。'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n3-kanji': {
    quiz: [
      {
        q: '左に 氵 がある知らない漢字を見かけました。最初の推測として最も適切なのはどれですか？',
        o: ['話すことに関係する', '水や液体に関係する', 'コウ と読む', '手に関係する'],
        a: 1,
        why: '氵（さんずい）は水の部首です：海、泳、洗、消 … 読みではなく意味のヒントになります。'
      },
      {
        q: '乗車 (boarding) の <b>音読み</b>はどれですか？',
        o: ['の', 'のり', 'じょう', 'のる'],
        a: 2,
        why: '熟語 乗車 では、乗 は じょう（音読み）と読みます。訓読み の(る) は送り仮名と一緒に現れます。'
      },
      {
        q: '時、持、待 は 寺 という部分を共有しています。よく使う語で ジ と読まないのはどれですか？',
        o: ['時 (時間)', '持 (持参)', '待 (期待)', '3 つともジ'],
        a: 2,
        why: '待 は タイ と読みます（期待 kitai）。音を表す部分はヒントであって、ルールではありません。'
      },
      {
        q: '約 300 字を知っていて、約 650 字を目指しています。週 25 字ずつ新しく覚えるとすると、およそ何週間かかりますか？',
        o: ['7 週間', '14 週間', '26 週間', '35 週間'],
        a: 1,
        why: '650 − 300 = 350、350 ÷ 25 = 14 週間（さらに復習の時間）。'
      }
    ],
    tryit: {
      task: '<b>分解する。</b> 各漢字について意味を表す部分を挙げて話題を推測し、その漢字を使う単語を 1 つ書いてください：湖 · 読 · 拾 · 洗。次に、自分の差を計画してください：今いくつ漢字を知っていて、目標はいくつか、自分の週ごとのペースで何週間かかるか。',
      hint: 'まず左側：氵 = 水、言 = 言葉、扌 = 手。声に出して読める単語を使いましょう。計画は（目標 − 既習）÷ 1 週間の字数。',
      solution: [
        '# 模範解答',
        '湖 = 氵 water → lake',
        '  湖 みずうみ mizuumi (lake)',
        '読 = 言 words → read',
        '  読書 どくしょ dokusho (reading)',
        '拾 = 扌 hand → pick up',
        '  拾う ひろう hirou (pick up)',
        '洗 = 氵 water → wash',
        '  洗濯 せんたく sentaku (laundry)',
        '',
        '# 自分の計画（例）',
        '既習 約 300、目標 約 650',
        '350 ÷ 週 25 = 14 週間'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
