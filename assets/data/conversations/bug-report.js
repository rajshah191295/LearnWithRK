/* Conversation practice: reporting a delay to your manager, 報連相 (JLPT N3).
 * People, companies and figures are fictional examples. Original dialogue written for Learn With RK. */
(window.RK_CONV = window.RK_CONV || []).push({
  id: 'bug-report', order: 3, level: 'N3', kind: 'work', you: 'rina',
  title: { en: 'Reporting a bug delay to your manager (報連相)', ja: 'バグによる遅れを上司に報告する（報連相）' },
  setting: {
    en: 'You found a bug in the login screen fix that was due today. Tanaka-san, your team lead, stops by your desk. Practise 報連相: report, keep informed, consult.',
    ja: '今日が締め切りのログイン画面の修正で、バグが見つかりました。チームリーダーの田中さんが席に来ます。報連相（報告・連絡・相談）を練習しましょう。'
  },
  start: 'n1',
  nodes: {
    n1: {
      who: 'tanaka', ja: 'リナさん、ログイン画面{がめん}の修正{しゅうせい}、どう？今日{きょう}中{じゅう}に終{お}わりそう？',
      ro: 'Rina-san, roguin gamen no shūsei, dō? Kyō-jū ni owarisō?', en: 'Rina, how’s the login screen fix going? Will it be done today?',
      choices: [
        { g: 'good', next: 'n2', ja: '田中{たなか}さん、そのことでご報告{ほうこく}があります。結論{けつろん}から言{い}うと、今日{きょう}中{じゅう}は難{むずか}しいです。',
          ro: 'Tanaka-san, sono koto de go-hōkoku ga arimasu. Ketsuron kara iu to, kyō-jū wa muzukashii desu.',
          en: 'Tanaka-san, I have something to report about that. To start with the conclusion: today will be difficult.',
          why: { en: 'In a report, give the conclusion first (結論から), then the details. 難しいです is the natural, soft way to say “can’t”.',
                 ja: '報告は結論から先に言い、詳しいことは後で話します。「難しいです」は「できない」をやわらかく伝える自然な言い方です。' } },
        { g: 'ok', next: 'n2', ja: 'えっと、実{じつ}は色々{いろいろ}あって、テストもまだで、それで…。',
          ro: 'Etto, jitsu wa iroiro atte, tesuto mo mada de, sore de…', en: 'Um, actually a lot happened, and the tests aren’t done, and so…',
          why: { en: 'Polite enough, but your manager has to wait for the key point. Start with the conclusion, then the reasons.',
                 ja: '失礼ではありませんが、上司は要点が出てくるまで待たなければなりません。結論を先に、理由は後にしましょう。' } },
        { g: 'rude', next: 'r1', ja: 'はい、たぶん大丈夫{だいじょうぶ}です。',
          ro: 'Hai, tabun daijōbu desu.', en: 'Yes, probably fine.',
          why: { en: 'You already know it will be late. Saying 大丈夫 to avoid bad news takes away your manager’s time to adjust. Bad news should travel fastest.',
                 ja: '遅れることはもうわかっています。悪い知らせを避けて「大丈夫」と言うと、上司が対応する時間を奪います。悪い報告ほど早くしましょう。' } }
      ]
    },
    r1: {
      who: 'tanaka', ja: '（夕方{ゆうがた}）リナさん、もう6時{ろくじ}だけど、まだ終{お}わってないよね？どうして早{はや}く言{い}わなかったの？',
      ro: '(Yūgata) Rina-san, mō roku-ji da kedo, mada owatte nai yo ne? Dōshite hayaku iwanakatta no?',
      en: '(Evening) Rina, it’s already six and it isn’t finished, is it? Why didn’t you tell me earlier?',
      choices: [
        { g: 'good', next: 'n2', ja: '申{もう}し訳{わけ}ありません。遅{おく}れるとわかった時点{じてん}で、すぐ報告{ほうこく}すべきでした。',
          ro: 'Mōshiwake arimasen. Okureru to wakatta jiten de, sugu hōkoku su beki deshita.',
          en: 'I’m very sorry. I should have reported it as soon as I knew it would be late.',
          why: { en: 'Own the mistake plainly with 〜すべきでした, without excuses. Then move on to the facts.',
                 ja: '「〜すべきでした」と言い訳せずに自分のミスを認めています。そのあと事実の説明に進めます。' } },
        { g: 'ok', next: 'n2', ja: 'すみません、言{い}いにくくて…。',
          ro: 'Sumimasen, iinikukute…', en: 'Sorry, it was hard to say…',
          why: { en: 'Honest, but it sounds like an excuse. Take responsibility first (申し訳ありません、すぐ報告すべきでした).',
                 ja: '正直ですが、言い訳に聞こえます。まず責任を認めましょう（「申し訳ありません、すぐ報告すべきでした」）。' } }
      ]
    },
    n2: {
      who: 'tanaka', ja: 'そうか。原因{げんいん}は何{なん}だった？',
      ro: 'Sō ka. Gen’in wa nan datta?', en: 'I see. What was the cause?',
      choices: [
        { g: 'good', next: 'n3', ja: '古{ふる}いブラウザで表示{ひょうじ}が崩{くず}れる不具合{ふぐあい}が見{み}つかりました。原因{げんいん}はもう特定{とくてい}できていて、修正{しゅうせい}に半日{はんにち}ほどかかる見込{みこ}みです。',
          ro: 'Furui burauza de hyōji ga kuzureru fuguai ga mitsukarimashita. Gen’in wa mō tokutei dekite ite, shūsei ni hannichi hodo kakaru mikomi desu.',
          en: 'We found a bug where the layout breaks on older browsers. I’ve already pinned down the cause, and the fix should take about half a day.',
          why: { en: 'Facts, status, estimate, in that order. 見込みです gives a forecast without over-promising.',
                 ja: '事実、現状、見通しの順に伝えています。「見込みです」は約束しすぎずに予測を伝える言い方です。' } },
        { g: 'ok', next: 'n3', ja: 'よくわからないんですが、とにかくバグがあります。',
          ro: 'Yoku wakaranai n desu ga, tonikaku bagu ga arimasu.', en: 'I don’t really know, but anyway, there’s a bug.',
          why: { en: 'If you don’t know the cause yet, say what you checked and when you will know. とにかく sounds like giving up.',
                 ja: '原因がまだわからないなら、何を調べたか、いつわかるかを伝えましょう。「とにかく」はあきらめているように聞こえます。' } },
        { g: 'rude', next: 'r2', ja: '木村{きむら}さんのデザインが原因{げんいん}です。私{わたし}のせいではありません。',
          ro: 'Kimura-san no dezain ga gen’in desu. Watashi no sei de wa arimasen.', en: 'Kimura-san’s design is the cause. It isn’t my fault.',
          why: { en: 'Blaming a colleague in a report sounds defensive and hurts the team. Report facts, not fault.',
                 ja: '報告で同僚のせいにすると、言い訳がましく聞こえ、チームの関係も悪くなります。責任ではなく事実を報告しましょう。' } }
      ]
    },
    r2: {
      who: 'tanaka', ja: '誰{だれ}のせいかは今{いま}はいいよ。何{なに}が起{お}きているのか教{おし}えて。',
      ro: 'Dare no sei ka wa ima wa ii yo. Nani ga okite iru no ka oshiete.', en: 'Whose fault it is doesn’t matter now. Tell me what’s happening.',
      choices: [
        { g: 'good', next: 'n3', ja: '失礼{しつれい}しました。古{ふる}いブラウザで表示{ひょうじ}が崩{くず}れる不具合{ふぐあい}です。修正{しゅうせい}には半日{はんにち}ほどかかる見込{みこ}みです。',
          ro: 'Shitsurei shimashita. Furui burauza de hyōji ga kuzureru fuguai desu. Shūsei ni wa hannichi hodo kakaru mikomi desu.',
          en: 'I’m sorry. It’s a bug where the layout breaks on older browsers. The fix should take about half a day.',
          why: { en: 'A brief apology, then just the facts and an estimate. Back on track.',
                 ja: '短く謝ってから、事実と見通しだけを伝えています。軌道修正できました。' } },
        { g: 'ok', next: 'n3', ja: 'まだよくわかりません。',
          ro: 'Mada yoku wakarimasen.', en: 'I don’t really know yet.',
          why: { en: 'Better than blaming, but give what you do know and when you will know more.',
                 ja: '人のせいにするよりはよいですが、わかっていることと、いつ詳しくわかるかを伝えましょう。' } }
      ]
    },
    n3: {
      who: 'tanaka', ja: 'なるほど。じゃあ、いつまでにできる？',
      ro: 'Naruhodo. Jā, itsu made ni dekiru?', en: 'I see. So by when can you finish it?',
      choices: [
        { g: 'good', next: 'n4', ja: '明日{あした}の正午{しょうご}までには終{お}わらせます。もし午前中{ごぜんちゅう}に問題{もんだい}が出{で}たら、すぐご相談{そうだん}します。',
          ro: 'Ashita no shōgo made ni wa owarasemasu. Moshi gozenchū ni mondai ga detara, sugu go-sōdan shimasu.',
          en: 'I’ll have it done by noon tomorrow. If a problem comes up in the morning, I’ll consult you right away.',
          why: { en: 'A clear deadline plus a plan for the risk: 連絡 and 相談 are built in.',
                 ja: 'はっきりした期限と、問題が起きたときの対応を伝えています。連絡と相談がきちんと入っています。' } },
        { g: 'casual', next: 'n4', ja: '明日{あした}にはできると思{おも}うよ。',
          ro: 'Ashita ni wa dekiru to omou yo.', en: 'I reckon I can do it tomorrow.',
          why: { en: 'Plain speech to your manager, and “tomorrow” is vague: give a time.',
                 ja: '上司に普通体で話しています。また「明日」はあいまいなので、時間まで伝えましょう。' } },
        { g: 'rude', next: 'r3', ja: '急{いそ}がせないでください。できたら言{い}います。',
          ro: 'Isogasenaide kudasai. Dekitara iimasu.', en: 'Please don’t rush me. I’ll tell you when it’s done.',
          why: { en: 'Your manager needs a date to plan with the client. Refusing to give one sounds uncooperative.',
                 ja: '上司は取引先との調整のために期限を知る必要があります。期限を言わないと非協力的に聞こえます。' } }
      ]
    },
    r3: {
      who: 'tanaka', ja: 'お客{きゃく}さんに説明{せつめい}しないといけないから、目安{めやす}だけでも教{おし}えて。',
      ro: 'Okyaku-san ni setsumei shinai to ikenai kara, meyasu dake demo oshiete.', en: 'I have to explain it to the client, so just give me a rough idea.',
      choices: [
        { g: 'good', next: 'n4', ja: '失礼{しつれい}しました。明日{あした}の正午{しょうご}までには終{お}わらせます。',
          ro: 'Shitsurei shimashita. Ashita no shōgo made ni wa owarasemasu.', en: 'I’m sorry. I’ll have it done by noon tomorrow.',
          why: { en: 'You apologised and gave a concrete time. That is what the manager needed.',
                 ja: '謝ってから具体的な時間を伝えています。上司が必要としていたのはこれです。' } },
        { g: 'ok', next: 'n4', ja: '明日{あした}中{じゅう}には、たぶん…。',
          ro: 'Ashita-jū ni wa, tabun…', en: 'By the end of tomorrow, probably…',
          why: { en: 'A rough answer, but たぶん makes it hard to plan with. Commit to a time you can keep.',
                 ja: 'おおよその答えですが、「たぶん」では予定が立てにくいです。守れる時間をはっきり言いましょう。' } }
      ]
    },
    n4: {
      who: 'tanaka', ja: 'わかった。お客{きゃく}さんには僕{ぼく}から連絡{れんらく}しておくね。ほかに何{なに}か困{こま}っていることは？',
      ro: 'Wakatta. Okyaku-san ni wa boku kara renraku shite oku ne. Hoka ni nanika komatte iru koto wa?',
      en: 'OK. I’ll let the client know myself. Anything else you’re stuck on?',
      choices: [
        { g: 'good', next: 'end1', ja: '一点{いってん}ご相談{そうだん}があります。古{ふる}いブラウザにどこまで対応{たいおう}するか、決{き}めていただけますか。',
          ro: 'Itten go-sōdan ga arimasu. Furui burauza ni doko made taiō suru ka, kimete itadakemasu ka.',
          en: 'There’s one thing I’d like to consult you on. Could you decide how far we should support older browsers?',
          why: { en: '相談 is part of 報連相: raise a decision that is above your level, clearly and as one point.',
                 ja: '相談も報連相の一部です。自分では決められないことを、一点にしぼってはっきり相談しています。' } },
        { g: 'ok', next: 'end1', ja: 'いえ、大丈夫{だいじょうぶ}です。',
          ro: 'Ie, daijōbu desu.', en: 'No, I’m fine.',
          why: { en: 'Fine if true. But how far to support old browsers is a real decision for the lead: this was the moment to 相談.',
                 ja: '本当にそうなら問題ありません。ただ、古いブラウザへの対応範囲はリーダーが決めることで、相談するよい機会でした。' } },
        { g: 'casual', next: 'end1', ja: '特{とく}にないっす。',
          ro: 'Toku ni nai ssu.', en: 'Nothin’ really.',
          why: { en: '〜っす is very casual slang. Avoid it with your manager.',
                 ja: '「〜っす」はとてもくだけた言い方です。上司には使わないようにしましょう。' } }
      ]
    },
    end1: { who: 'tanaka', end: true, ja: '了解{りょうかい}。報告{ほうこく}ありがとう。じゃあ、明日{あした}もよろしくね。',
            ro: 'Ryōkai. Hōkoku arigatō. Jā, ashita mo yoroshiku ne.', en: 'Got it. Thanks for the report. See you tomorrow, then.' }
  }
});
