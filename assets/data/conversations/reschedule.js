/* Conversation practice: rescheduling a client meeting by phone (JLPT N3).
 * People, companies and figures are fictional examples. Original dialogue written for Learn With RK. */
(window.RK_CONV = window.RK_CONV || []).push({
  id: 'reschedule', order: 2, level: 'N3', kind: 'work', you: 'rina',
  title: { en: 'Rescheduling a client meeting', ja: '取引先との打ち合わせの日程を変える' },
  setting: {
    en: 'The test environment for next Tuesday’s demo is running late. Phone Mori-san at the client, Aoba Trading, and ask to move the meeting.',
    ja: '来週火曜日のデモに使うテスト環境の準備が遅れています。取引先の青葉物産の森さんに電話して、打ち合わせの日程の変更をお願いしましょう。'
  },
  start: 'n1',
  nodes: {
    n1: {
      who: 'mori', ja: 'はい、青葉{あおば}物産{ぶっさん}の森{もり}でございます。',
      ro: 'Hai, Aoba Bussan no Mori de gozaimasu.', en: 'Hello, Aoba Trading, Mori speaking.',
      choices: [
        { g: 'good', next: 'n2', ja: 'お世話{せわ}になっております。サクラシステムズのリナです。今{いま}、お時間{じかん}よろしいでしょうか。',
          ro: 'Osewa ni natte orimasu. Sakura Shisutemuzu no Rina desu. Ima, ojikan yoroshii deshō ka.',
          en: 'Thank you for your continued support. This is Rina from Sakura Systems. Do you have a moment now?',
          why: { en: 'A business call opens with お世話になっております, your company and name, then a check that it is a good time.',
                 ja: 'ビジネスの電話は「お世話になっております」、会社名と名前、そして相手の都合の確認から始めます。' } },
        { g: 'casual', next: 'n2', ja: 'もしもし、リナです。森{もり}さん、今{いま}大丈夫{だいじょうぶ}ですか。',
          ro: 'Moshimoshi, Rina desu. Mori-san, ima daijōbu desu ka.', en: 'Hello, it’s Rina. Mori-san, are you OK to talk now?',
          why: { en: 'Fine with a colleague, but with a client give your company name and use the set phrase お世話になっております.',
                 ja: '同僚なら問題ありませんが、取引先には会社名を名乗り、「お世話になっております」という決まった挨拶を使いましょう。' } },
        { g: 'rude', next: 'r1', ja: 'あ、森{もり}さん？来週{らいしゅう}の打{う}ち合{あ}わせの件{けん}なんですけど。',
          ro: 'A, Mori-san? Raishū no uchiawase no ken nan desu kedo.', en: 'Oh, Mori-san? It’s about next week’s meeting.',
          why: { en: 'Straight into business with no greeting and no name: the client may not even know who is calling.',
                 ja: '挨拶も名乗りもなく、いきなり用件に入っています。相手は誰からの電話かもわからないかもしれません。' } }
      ]
    },
    r1: {
      who: 'mori', ja: '…失礼{しつれい}ですが、どちら様{さま}でしょうか。',
      ro: '…Shitsurei desu ga, dochira-sama deshō ka.', en: '…Excuse me, but who is calling, please?',
      choices: [
        { g: 'good', next: 'n2', ja: '大変{たいへん}失礼{しつれい}いたしました。サクラシステムズのリナです。いつもお世話{せわ}になっております。',
          ro: 'Taihen shitsurei itashimashita. Sakura Shisutemuzu no Rina desu. Itsumo osewa ni natte orimasu.',
          en: 'I do apologise. This is Rina from Sakura Systems. Thank you as always for your support.',
          why: { en: '大変失礼いたしました is the humble apology; then the greeting you skipped. A clean recovery.',
                 ja: '「大変失礼いたしました」は謙譲のお詫びです。そのあと、抜かした挨拶をしています。きれいな立て直しです。' } },
        { g: 'casual', next: 'n2', ja: 'あ、すみません、リナです。',
          ro: 'A, sumimasen, Rina desu.', en: 'Oh, sorry, it’s Rina.',
          why: { en: 'Better, but すみません is light for a client and you still haven’t said your company.',
                 ja: 'よくなりましたが、取引先に「すみません」は軽く、会社名もまだ言っていません。' } }
      ]
    },
    n2: {
      who: 'mori', ja: 'ああ、リナさん。いつもお世話{せわ}になっております。どうされましたか。',
      ro: 'Ā, Rina-san. Itsumo osewa ni natte orimasu. Dō saremashita ka.', en: 'Ah, Rina-san. Thank you as always. What can I do for you?',
      choices: [
        { g: 'good', next: 'n3', ja: '申{もう}し訳{わけ}ありません。来週{らいしゅう}火曜日{かようび}の打{う}ち合{あ}わせですが、日程{にってい}を変更{へんこう}させていただけないでしょうか。',
          ro: 'Mōshiwake arimasen. Raishū kayōbi no uchiawase desu ga, nittei o henkō sasete itadakenai deshō ka.',
          en: 'I’m very sorry. About next Tuesday’s meeting: could we possibly change the date?',
          why: { en: 'Apologise first, name the meeting, then ask with 〜させていただけないでしょうか: you are asking permission for a change that troubles them.',
                 ja: 'まず謝り、どの打ち合わせかを示し、「〜させていただけないでしょうか」で頼んでいます。相手に迷惑をかける変更の許可をもらう言い方です。' } },
        { g: 'casual', next: 'n3', ja: '来週{らいしゅう}の火曜日{かようび}、ちょっと無理{むり}になっちゃって…。',
          ro: 'Raishū no kayōbi, chotto muri ni natchatte…', en: 'Next Tuesday kind of became impossible…',
          why: { en: '〜ちゃって is casual speech, and there is neither an apology nor a clear request.',
                 ja: '「〜ちゃって」はくだけた話し方で、お詫びもはっきりしたお願いもありません。' } },
        { g: 'rude', next: 'r2', ja: '火曜日{かようび}の打{う}ち合{あ}わせは中止{ちゅうし}にします。',
          ro: 'Kayōbi no uchiawase wa chūshi ni shimasu.', en: 'We’re cancelling Tuesday’s meeting.',
          why: { en: 'You decided alone and announced it. Moving a client meeting is a request, not a notice, and 中止 (cancel) is not what you mean.',
                 ja: '一人で決めて通知しています。取引先との打ち合わせの変更は「お願い」で、「お知らせ」ではありません。また「中止」は意図と違います。' } }
      ]
    },
    r2: { who: 'mori', ja: 'えっ、中止{ちゅうし}ですか？',
          ro: 'E, chūshi desu ka?', en: 'What, cancelled?', next: 'n3' },
    n3: {
      who: 'mori', ja: '何{なに}かございましたか。',
      ro: 'Nanika gozaimashita ka.', en: 'Has something come up?',
      choices: [
        { g: 'good', next: 'n4', ja: '実{じつ}は、テスト環境{かんきょう}の準備{じゅんび}が遅{おく}れておりまして、火曜日{かようび}までにデモをお見{み}せできそうにないんです。',
          ro: 'Jitsu wa, tesuto kankyō no junbi ga okurete orimashite, kayōbi made ni demo o omise dekisō ni nai n desu.',
          en: 'Actually, preparing the test environment is running late, and it looks like we can’t show you the demo by Tuesday.',
          why: { en: 'A short, honest reason in humble form (おりまして). Clients accept a change more easily when they know why.',
                 ja: '「おりまして」という謙譲の形で、短く正直に理由を伝えています。理由がわかると、相手も変更を受け入れやすくなります。' } },
        { g: 'ok', next: 'n4', ja: 'ちょっと準備{じゅんび}が間{ま}に合{あ}わなくて。すみません。',
          ro: 'Chotto junbi ga ma ni awanakute. Sumimasen.', en: 'The preparation won’t quite make it. Sorry.',
          why: { en: 'Not wrong, but vague and light for a client: すみません is weaker than 申し訳ありません, and ちょっと hides the real reason.',
                 ja: '間違いではありませんが、取引先にはあいまいで軽い言い方です。「すみません」は「申し訳ありません」より弱く、「ちょっと」で本当の理由がぼやけています。' } },
        { g: 'rude', next: 'n4', ja: 'こちらの都合{つごう}です。理由{りゆう}は特{とく}にありません。',
          ro: 'Kochira no tsugō desu. Riyū wa toku ni arimasen.', en: 'It’s on our side. There’s no particular reason.',
          why: { en: 'Telling a client there is no reason suggests their time does not matter.',
                 ja: '取引先に「理由は特にない」と言うと、相手の時間を大切にしていないように聞こえます。' } }
      ]
    },
    n4: {
      who: 'mori', ja: 'そうでしたか。では、いつ頃{ごろ}がよろしいですか。',
      ro: 'Sō deshita ka. Dewa, itsu-goro ga yoroshii desu ka.', en: 'I see. Then when would suit you?',
      choices: [
        { g: 'good', next: 'n5', ja: '来週{らいしゅう}の木曜日{もくようび}か金曜日{きんようび}の午後{ごご}はいかがでしょうか。森{もり}さんのご都合{つごう}に合{あ}わせます。',
          ro: 'Raishū no mokuyōbi ka kin’yōbi no gogo wa ikaga deshō ka. Mori-san no go-tsugō ni awasemasu.',
          en: 'How about Thursday or Friday afternoon next week? We’ll fit around your schedule.',
          why: { en: 'Two concrete options, and the client chooses. いかがでしょうか is the polite way to suggest.',
                 ja: '具体的な候補を二つ出して、相手に選んでもらっています。「いかがでしょうか」は丁寧な提案の言い方です。' } },
        { g: 'ok', next: 'n5', ja: 'いつでもいいですよ。森{もり}さんが決{き}めてください。',
          ro: 'Itsu demo ii desu yo. Mori-san ga kimete kudasai.', en: 'Any time is fine. Please decide.',
          why: { en: 'It sounds flexible, but leaves all the work to the client. You caused the change: propose concrete times.',
                 ja: '柔軟に聞こえますが、手間をすべて相手に任せています。変更を頼んだのはこちらなので、具体的な時間を提案しましょう。' } },
        { g: 'rude', next: 'r3', ja: '木曜日{もくようび}の3時{さんじ}にしてください。',
          ro: 'Mokuyōbi no san-ji ni shite kudasai.', en: 'Make it Thursday at 3.',
          why: { en: 'You caused the change, so you should not dictate the new time. Offer options and ask.',
                 ja: '変更の原因はこちらなので、新しい時間を一方的に決めるのは失礼です。候補を出して尋ねましょう。' } }
      ]
    },
    r3: { who: 'mori', ja: '木曜{もくよう}の3時{さんじ}は、会議{かいぎ}が入{はい}っておりまして…。',
          ro: 'Mokuyō no san-ji wa, kaigi ga haitte orimashite…', en: 'Thursday at 3, I already have a meeting…', next: 'n5' },
    n5: {
      who: 'mori', ja: 'では、金曜日{きんようび}の午後{ごご}2時{にじ}はいかがですか。',
      ro: 'Dewa, kin’yōbi no gogo ni-ji wa ikaga desu ka.', en: 'Then how about Friday at 2 p.m.?',
      choices: [
        { g: 'good', next: 'end1', ja: '金曜日{きんようび}の午後{ごご}2時{にじ}ですね。承知{しょうち}しました。ご迷惑{めいわく}をおかけして申{もう}し訳{わけ}ありません。改{あらた}めてメールでご連絡{れんらく}します。',
          ro: 'Kin’yōbi no gogo ni-ji desu ne. Shōchi shimashita. Go-meiwaku o okake shite mōshiwake arimasen. Aratamete mēru de go-renraku shimasu.',
          en: 'Friday at 2 p.m. Understood. I’m sorry for the trouble. I’ll confirm by email.',
          why: { en: 'Repeat the time to confirm it, apologise once more, and promise a written follow-up: the standard close.',
                 ja: '時間を繰り返して確認し、もう一度お詫びして、メールでの連絡を約束しています。基本の締め方です。' } },
        { g: 'casual', next: 'end1', ja: 'はい、大丈夫{だいじょうぶ}です。じゃあ金曜日{きんようび}で。',
          ro: 'Hai, daijōbu desu. Jā kin’yōbi de.', en: 'Yes, that’s fine. Friday then.',
          why: { en: 'じゃあ〜で is casual. With a client, repeat the exact time and follow up in writing.',
                 ja: '「じゃあ〜で」はくだけた言い方です。取引先には正確な時間を繰り返し、書面でも確認しましょう。' } },
        { g: 'rude', next: 'end2', ja: '了解{りょうかい}です。じゃ、失礼{しつれい}します。',
          ro: 'Ryōkai desu. Ja, shitsurei shimasu.', en: 'Roger. Bye then.',
          why: { en: 'Many people hear 了解です as too casual, even rude, toward clients and seniors: use 承知しました. Hanging up without confirming or apologising also feels abrupt.',
                 ja: '「了解です」は取引先や目上の人には軽すぎる、失礼だと感じる人が多い言葉です。「承知しました」を使いましょう。確認もお詫びもなく電話を切るのも唐突です。' } }
      ]
    },
    end1: { who: 'mori', end: true, ja: 'はい、お待{ま}ちしております。ご連絡{れんらく}ありがとうございました。',
            ro: 'Hai, omachi shite orimasu. Go-renraku arigatō gozaimashita.', en: 'Yes, I’ll look forward to it. Thank you for calling.' },
    end2: { who: 'mori', end: true, ja: '…はい。では、失礼{しつれい}いたします。',
            ro: '…Hai. Dewa, shitsurei itashimasu.', en: '…Yes. Goodbye, then.' }
  }
});
