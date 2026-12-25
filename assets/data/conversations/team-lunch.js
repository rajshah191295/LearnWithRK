/* Conversation practice: small talk at a team lunch (JLPT N3).
 * People, companies and figures are fictional examples. Original dialogue written for Learn With RK. */
(window.RK_CONV = window.RK_CONV || []).push({
  id: 'team-lunch', order: 4, level: 'N3', kind: 'daily', you: 'rina',
  title: { en: 'Small talk at a team lunch', ja: 'チームのランチで雑談する' },
  setting: {
    en: 'Lunch at a set-meal place near the office with Tanaka-san and Kimura-san. Keep the conversation going: answer, add a little, ask back.',
    ja: 'オフィスの近くの定食屋で、田中さん、木村さんとランチ。答える、少し付け加える、聞き返す、で会話を続けましょう。'
  },
  start: 'n1',
  nodes: {
    n1: {
      who: 'kimura', ja: 'リナさん、日本{にほん}に来{き}てどれくらいになるんだっけ？',
      ro: 'Rina-san, Nihon ni kite dore kurai ni naru n dakke?', en: 'Rina, how long have you been in Japan now? I forget.',
      choices: [
        { g: 'good', next: 'n2', ja: 'もうすぐ1年{いちねん}になります。あっという間{ま}でした。',
          ro: 'Mō sugu ichi-nen ni narimasu. Atto iu ma deshita.', en: 'It’ll be a year soon. It went by in a flash.',
          why: { en: 'An answer plus a small comment gives the others something to respond to. です/ます is right with seniors, even at lunch.',
                 ja: '答えに一言を足すと、相手が話を続けやすくなります。ランチでも先輩には「です・ます」が合っています。' } },
        { g: 'ok', next: 'n2', ja: '1年{いちねん}です。',
          ro: 'Ichi-nen desu.', en: 'One year.',
          why: { en: 'Correct, but it closes the topic. Add a comment or a question back to keep the talk going.',
                 ja: '正しい答えですが、話がそこで終わってしまいます。一言付け加えるか、聞き返して会話を続けましょう。' } },
        { g: 'rude', next: 'r1', ja: 'それ、前{まえ}にも言{い}いましたよね。',
          ro: 'Sore, mae ni mo iimashita yo ne.', en: 'I told you that before, didn’t I?',
          why: { en: 'Pointing out that they forgot embarrasses them. 〜んだっけ already shows they know they asked before: just answer.',
                 ja: '相手が忘れたことを指摘すると、恥をかかせてしまいます。「〜んだっけ」で、前に聞いたことは相手もわかっています。普通に答えましょう。' } }
      ]
    },
    r1: { who: 'kimura', ja: 'あ、ごめんごめん…。',
          ro: 'A, gomen gomen…', en: 'Oh, sorry, sorry…', next: 'n2' },
    n2: {
      who: 'tanaka', ja: '日本{にほん}の生活{せいかつ}には、もう慣{な}れた？',
      ro: 'Nihon no seikatsu ni wa, mō nareta?', en: 'Are you used to life in Japan by now?',
      choices: [
        { g: 'good', next: 'r2', ja: 'だいぶ慣{な}れました。でも、満員{まんいん}電車{でんしゃ}だけはまだ苦手{にがて}です。田中{たなか}さんは毎朝{まいあさ}電車{でんしゃ}ですか。',
          ro: 'Daibu naremashita. Demo, man’in densha dake wa mada nigate desu. Tanaka-san wa maiasa densha desu ka.',
          en: 'I’ve got quite used to it. But I’m still not good with packed trains. Do you take the train every morning, Tanaka-san?',
          why: { en: 'A light, honest detail plus a question back: the classic small-talk pattern.',
                 ja: '軽くて正直な一言に、相手への質問を足しています。雑談の基本の形です。' } },
        { g: 'casual', next: 'n3', ja: 'うん、慣{な}れた慣{な}れた。超{ちょう}楽{らく}だよ。',
          ro: 'Un, nareta nareta. Chō raku da yo.', en: 'Yeah, totally used to it. Super easy.',
          why: { en: '超 and plain speech are for friends like Mai, not for your team lead.',
                 ja: '「超」や普通体は、マイのような友達向けです。チームリーダーには使いません。' } },
        { g: 'rude', next: 'n3', ja: '日本{にほん}は不便{ふべん}なことが多{おお}すぎます。インドのほうがずっといいです。',
          ro: 'Nihon wa fuben na koto ga ōsugimasu. Indo no hō ga zutto ii desu.', en: 'Japan has far too many inconvenient things. India is much better.',
          why: { en: 'Honest opinions are fine, but a blunt comparison at a team lunch can sound like criticism of the people you are with. Soften it (〜がちょっと大変です).',
                 ja: '正直な意見は悪くありませんが、ランチの席での遠慮のない比較は、一緒にいる人への批判に聞こえることがあります。「〜がちょっと大変です」のようにやわらげましょう。' } }
      ]
    },
    r2: { who: 'tanaka', ja: 'うん、僕{ぼく}も毎朝{まいあさ}乗{の}ってるよ。あれは何年{なんねん}たっても慣{な}れないよね。',
          ro: 'Un, boku mo maiasa notteru yo. Are wa nan-nen tatte mo narenai yo ne.', en: 'Yes, I ride it every morning too. You never get used to that, however many years it’s been.', next: 'n3' },
    n3: {
      who: 'kimura', ja: '週末{しゅうまつ}は何{なに}してるの？',
      ro: 'Shūmatsu wa nani shiteru no?', en: 'What do you do at weekends?',
      choices: [
        { g: 'good', next: 'n4', ja: '最近{さいきん}は、シェアハウスの友達{ともだち}と近所{きんじょ}のカフェを回{まわ}っています。木村{きむら}さん、おすすめのお店{みせ}はありますか。',
          ro: 'Saikin wa, shea hausu no tomodachi to kinjo no kafe o mawatte imasu. Kimura-san, osusume no omise wa arimasu ka.',
          en: 'Lately I’ve been trying the cafés near me with a friend from my share house. Kimura-san, do you know any good places?',
          why: { en: 'Specific and friendly, and asking for a recommendation brings the other person in.',
                 ja: '具体的で親しみがあり、おすすめを聞くことで相手も会話に入りやすくなります。' } },
        { g: 'ok', next: 'n4', ja: '特{とく}に何{なに}もしていません。',
          ro: 'Toku ni nani mo shite imasen.', en: 'Nothing in particular.',
          why: { en: 'Polite, but it shuts the topic. Even a small thing (家でゆっくりしています) keeps the talk going.',
                 ja: '丁寧ですが、話題が終わってしまいます。「家でゆっくりしています」のような小さなことでも、会話は続きます。' } },
        { g: 'rude', next: 'n4', ja: 'それはプライベートなので…。',
          ro: 'Sore wa puraibēto na node…', en: 'That’s private, so…',
          why: { en: 'Weekend plans are a normal, friendly lunch topic in Japan, and refusing sounds cold. If you’d rather not share, give a light, general answer.',
                 ja: '週末の過ごし方は、日本ではランチのごく普通の話題です。断ると冷たく聞こえます。話したくないときは、軽くおおまかに答えましょう。' } }
      ]
    },
    n4: {
      who: 'tanaka', ja: 'あ、そろそろ戻{もど}らないと。午後{ごご}の会議{かいぎ}、1時{いちじ}からだよね。',
      ro: 'A, sorosoro modoranai to. Gogo no kaigi, ichi-ji kara da yo ne.', en: 'Oh, we should head back. The afternoon meeting starts at 1, right?',
      choices: [
        { g: 'good', next: 'end1', ja: 'はい、1時{いちじ}からです。お話{はなし}できて楽{たの}しかったです。また誘{さそ}ってください。',
          ro: 'Hai, ichi-ji kara desu. Ohanashi dekite tanoshikatta desu. Mata sasotte kudasai.', en: 'Yes, from 1. I enjoyed talking with you. Please invite me again.',
          why: { en: 'Confirms the fact and closes warmly. また誘ってください shows you would like to join again.',
                 ja: '事実を確認し、温かく締めくくっています。「また誘ってください」で、また参加したい気持ちが伝わります。' } },
        { g: 'casual', next: 'end1', ja: 'そうそう。じゃ、行{い}こっか。',
          ro: 'Sō sō. Ja, ikokka.', en: 'Yep. Let’s go, then.',
          why: { en: 'Friendly, but plain speech: fine with Mai, too casual with your team lead.',
                 ja: '親しみはありますが普通体です。マイならよいですが、チームリーダーにはくだけすぎです。' } },
        { g: 'rude', next: 'end1', ja: 'あ、私{わたし}、先{さき}に戻{もど}ります。',
          ro: 'A, watashi, saki ni modorimasu.', en: 'Oh, I’ll go back first.',
          why: { en: 'Leaving the group on your own at the end of a team lunch, with no word about the time together, feels abrupt. Walk back together, or say お先に失礼します with a reason.',
                 ja: 'チームのランチの最後に、何も言わずに一人で先に戻るのは唐突です。一緒に戻るか、理由を言って「お先に失礼します」と言いましょう。' } }
      ]
    },
    end1: { who: 'kimura', end: true, ja: 'うん、また行{い}こうね。今度{こんど}おすすめのカフェも教{おし}えるよ。',
            ro: 'Un, mata ikō ne. Kondo osusume no kafe mo oshieru yo.', en: 'Yes, let’s go again. I’ll tell you a good café next time, too.' }
  }
});
