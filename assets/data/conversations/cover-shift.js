/* Conversation practice: asking a colleague to cover a shift (JLPT N3).
 * People, companies and figures are fictional examples. Original dialogue written for Learn With RK.
 * Format: see assets/js/conversation.js. Furigana: 漢字{かんじ}. Grades: good / ok / casual / rude. */
(window.RK_CONV = window.RK_CONV || []).push({
  id: 'cover-shift', order: 1, level: 'N3', kind: 'work', you: 'rina',
  title: { en: 'Asking a colleague to cover a shift', ja: '同僚にシフトの交代を頼む' },
  setting: {
    en: 'Friday afternoon at Sakura Systems. Your parents arrive from India on Saturday, but you are on the Saturday release-check rota. Ask Kimura-san, the designer, to swap with you.',
    ja: '金曜日の午後、サクラシステムズ。土曜日にインドから両親が来ますが、あなたは土曜日のリリース確認の当番です。デザイナーの木村さんに交代を頼みましょう。'
  },
  start: 'n1',
  nodes: {
    n1: {
      who: 'kimura', ja: 'あ、リナさん。どうしたの？何{なに}か困{こま}ってる？',
      ro: 'A, Rina-san. Dō shita no? Nanika komatteru?', en: 'Oh, Rina. What’s up? Is something wrong?',
      choices: [
        { g: 'good', next: 'n2', ja: '木村{きむら}さん、今{いま}ちょっといいですか。実{じつ}はお願{ねが}いがあって…。',
          ro: 'Kimura-san, ima chotto ii desu ka. Jitsu wa onegai ga atte…', en: 'Kimura-san, do you have a moment? Actually, I have a favour to ask…',
          why: { en: 'Checking that they have a moment (今ちょっといいですか) and softening with 実は…があって is the natural way to open a favour.',
                 ja: '「今ちょっといいですか」で相手の都合を確かめ、「実は…があって」と前置きするのが、頼みごとの自然な切り出し方です。' } },
        { g: 'casual', next: 'r1', ja: 'ねえ、土曜{どよう}のシフト代{か}わって。',
          ro: 'Nē, doyō no shifuto kawatte.', en: 'Hey, swap my Saturday shift.',
          why: { en: 'ねえ and a bare て-form request are for close friends. To a senior colleague it is too casual, and it skips the lead-in.',
                 ja: '「ねえ」と「〜て」だけの頼み方は親しい友達向けです。先輩の同僚にはくだけすぎで、前置きもありません。' } },
        { g: 'rude', next: 'r2', ja: '土曜{どよう}、木村{きむら}さんが出{で}てください。',
          ro: 'Doyō, Kimura-san ga dete kudasai.', en: 'Please work on Saturday, Kimura-san.',
          why: { en: '〜てください is polite in form, but here it is an instruction. A favour needs a reason and 〜てもらえませんか.',
                 ja: '「〜てください」は形は丁寧ですが、ここでは指示になります。頼みごとには理由と「〜てもらえませんか」が必要です。' } }
      ]
    },
    r1: { who: 'kimura', ja: 'え、急{きゅう}にどうしたの？まあ、話{はなし}は聞{き}くけど。',
          ro: 'E, kyū ni dō shita no? Mā, hanashi wa kiku kedo.', en: 'Huh, where did that come from? Well, I’ll hear you out.', next: 'n2' },
    r2: { who: 'kimura', ja: 'え…どういうこと？何{なに}かあったの？',
          ro: 'E… dō iu koto? Nanika atta no?', en: 'Er… what do you mean? Did something happen?', next: 'n2' },
    n2: {
      who: 'kimura', ja: 'うん、いいよ。何{なに}？',
      ro: 'Un, ii yo. Nani?', en: 'Sure. What is it?',
      choices: [
        { g: 'good', next: 'n3', ja: '実{じつ}は土曜{どよう}に両親{りょうしん}がインドから来{く}るんです。それで、土曜{どよう}のリリース確認{かくにん}の当番{とうばん}を代{か}わっていただけないでしょうか。',
          ro: 'Jitsu wa doyō ni ryōshin ga Indo kara kuru n desu. Sore de, doyō no ririisu kakunin no tōban o kawatte itadakenai deshō ka.',
          en: 'Actually, my parents are coming from India on Saturday. So could you possibly take my turn on the Saturday release check?',
          why: { en: '〜んです explains the reason, and 〜ていただけないでしょうか is a soft, polite request. Reason first, request second is the natural order.',
                 ja: '「〜んです」で事情を説明し、「〜ていただけないでしょうか」でやわらかく丁寧に頼んでいます。理由が先、お願いが後という順番が自然です。' } },
        { g: 'casual', next: 'n3', ja: '土曜{どよう}、親{おや}が来{く}るから無理{むり}なんだよね。代{か}わってくれる？',
          ro: 'Doyō, oya ga kuru kara muri nan da yo ne. Kawatte kureru?', en: 'My folks are coming Saturday, so I can’t. Will you swap?',
          why: { en: 'The content is fine, but 無理なんだよね and 〜てくれる？ are plain speech for friends. With a senior colleague, use です/ます.',
                 ja: '内容は問題ありませんが、「無理なんだよね」「〜てくれる？」は友達向けの話し方です。先輩には「です・ます」を使いましょう。' } },
        { g: 'rude', next: 'r3', ja: '土曜{どよう}は用事{ようじ}があるので、行{い}けません。代{か}わりにお願{ねが}いします。',
          ro: 'Doyō wa yōji ga aru node, ikemasen. Kawari ni onegai shimasu.', en: 'I have plans on Saturday, so I can’t go. Please do it instead.',
          why: { en: 'It announces the decision as fixed and hands the work over without asking. Ask whether they can (〜てもらえませんか) instead of announcing it.',
                 ja: '決まったこととして伝え、相手に聞かずに仕事を渡しています。「〜てもらえませんか」と、できるかどうかを尋ねましょう。' } }
      ]
    },
    r3: { who: 'kimura', ja: '用事{ようじ}って…ちょっと急{きゅう}だね。何{なに}があるの？',
          ro: 'Yōji tte… chotto kyū da ne. Nani ga aru no?', en: 'Plans…? That’s a bit sudden. What’s happening?', next: 'n2b' },
    n2b: {
      who: 'kimura', ja: '理由{りゆう}がわかれば、考{かんが}えるよ。',
      ro: 'Riyū ga wakareba, kangaeru yo.', en: 'If I know the reason, I’ll think about it.',
      choices: [
        { g: 'good', next: 'n3', ja: 'すみません、説明{せつめい}が足{た}りませんでした。土曜{どよう}に両親{りょうしん}がインドから来{く}るんです。代{か}わっていただけないでしょうか。',
          ro: 'Sumimasen, setsumei ga tarimasen deshita. Doyō ni ryōshin ga Indo kara kuru n desu. Kawatte itadakenai deshō ka.',
          en: 'Sorry, I didn’t explain properly. My parents are coming from India on Saturday. Could you possibly swap with me?',
          why: { en: 'A short apology for the abrupt start, then the reason and a soft request: a good recovery.',
                 ja: '急な言い方を短く謝り、理由とやわらかいお願いを続けています。うまい立て直し方です。' } },
        { g: 'ok', next: 'n3', ja: '家族{かぞく}のことです。',
          ro: 'Kazoku no koto desu.', en: 'It’s a family matter.',
          why: { en: 'Polite, and you don’t have to share details. But you still haven’t actually asked: add 代わっていただけませんか.',
                 ja: '丁寧で、詳しく話す必要もありません。ただ、まだお願いをしていません。「代わっていただけませんか」を加えましょう。' } }
      ]
    },
    n3: {
      who: 'kimura', ja: 'そうなんだ。土曜{どよう}は何時{なんじ}から何時{なんじ}まで？',
      ro: 'Sō nan da. Doyō wa nanji kara nanji made?', en: 'I see. On Saturday, from what time to what time?',
      choices: [
        { g: 'good', next: 'n4', ja: '朝{あさ}9時{くじ}から12時{じゅうにじ}までです。手順{てじゅん}はメモにまとめて、金曜日{きんようび}中{じゅう}に共有{きょうゆう}します。',
          ro: 'Asa ku-ji kara jūni-ji made desu. Tejun wa memo ni matomete, kin’yōbi-jū ni kyōyū shimasu.',
          en: 'From 9 to 12 in the morning. I’ll write the steps up in a memo and share it before Friday is over.',
          why: { en: 'Exact hours, plus an offer that makes the favour lighter for them. Reducing the other person’s burden is the natural move.',
                 ja: '時間を正確に伝え、相手の負担を軽くする申し出もしています。相手の手間を減らす気づかいが自然です。' } },
        { g: 'casual', next: 'n4', ja: '9時{くじ}から12時{じゅうにじ}。簡単{かんたん}だから、大丈夫{だいじょうぶ}だよ。',
          ro: 'Ku-ji kara jūni-ji. Kantan dakara, daijōbu da yo.', en: '9 to 12. It’s easy, so you’ll be fine.',
          why: { en: 'Plain speech again, and telling the person doing you a favour that it’s easy can sound like you’re making light of their time.',
                 ja: 'また普通体です。頼んでいる相手に「簡単だから大丈夫」と言うと、相手の時間を軽く見ているように聞こえます。' } },
        { g: 'rude', next: 'r4', ja: '3時間{さんじかん}だけです。すぐ終{お}わりますよ。',
          ro: 'San-jikan dake desu. Sugu owarimasu yo.', en: 'It’s only three hours. It’ll be over in no time.',
          why: { en: 'だけ and すぐ終わりますよ play down the favour. It is for the other person to decide whether it is small.',
                 ja: '「だけ」「すぐ終わりますよ」は頼みごとを小さく見せています。小さいかどうかを決めるのは相手です。' } }
      ]
    },
    r4: { who: 'kimura', ja: '「だけ」って言{い}われると…。まあ、いいけど。',
          ro: '“Dake” tte iwareru to… Mā, ii kedo.', en: 'When you say “only”… Well, fine.', next: 'n4' },
    n4: {
      who: 'kimura', ja: 'わかった、代{か}わるよ。そのかわり、来週{らいしゅう}水曜{すいよう}の当番{とうばん}、お願{ねが}いしてもいい？',
      ro: 'Wakatta, kawaru yo. Sono kawari, raishū suiyō no tōban, onegai shite mo ii?',
      en: 'OK, I’ll take it. In return, could you take my turn next Wednesday?',
      choices: [
        { g: 'good', next: 'end1', ja: 'はい、もちろんです。本当{ほんとう}に助{たす}かります。ありがとうございます。',
          ro: 'Hai, mochiron desu. Hontō ni tasukarimasu. Arigatō gozaimasu.', en: 'Yes, of course. That really helps. Thank you so much.',
          why: { en: '助かります says their help makes a real difference, and accepting the swap at once is the fair answer.',
                 ja: '「助かります」で、相手の助けが本当にありがたいと伝えています。交代の提案にすぐ応じるのが公平な返事です。' } },
        { g: 'casual', next: 'end1', ja: 'オッケー！ありがと！',
          ro: 'Okkē! Arigato!', en: 'OK! Thanks!',
          why: { en: 'Friendly, but too light for a senior colleague who just gave up a Saturday morning for you.',
                 ja: '親しみはありますが、土曜日の朝を譲ってくれた先輩への返事としては軽すぎます。' } },
        { g: 'rude', next: 'end2', ja: '水曜{すいよう}ですか…。うーん、考{かんが}えておきます。',
          ro: 'Suiyō desu ka… Ūn, kangaete okimasu.', en: 'Wednesday…? Hmm, I’ll think about it.',
          why: { en: 'They just agreed to help you. Hesitating over a fair swap sounds ungrateful. If you really can’t, say why and offer another day.',
                 ja: '相手は今引き受けてくれたところです。公平な交代をためらうと恩知らずに聞こえます。本当に無理なら、理由を言って別の日を提案しましょう。' } }
      ]
    },
    end1: { who: 'kimura', end: true, ja: 'どういたしまして。ご両親{りょうしん}とゆっくり過{す}ごしてね。',
            ro: 'Dō itashimashite. Go-ryōshin to yukkuri sugoshite ne.', en: 'You’re welcome. Have a relaxing time with your parents.' },
    end2: { who: 'kimura', end: true, ja: 'えっ…。じゃあ、ほかの人{ひと}にも聞{き}いてみたら？',
            ro: 'E… Jā, hoka no hito ni mo kiite mitara?', en: 'Huh… Well then, maybe ask someone else too?' }
  }
});
