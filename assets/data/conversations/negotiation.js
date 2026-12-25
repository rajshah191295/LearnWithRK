/* Conversation practice: negotiating an earlier release date (business Japanese).
 * People, companies and figures are fictional examples. Original dialogue written for Learn With RK. */
(window.RK_CONV = window.RK_CONV || []).push({
  id: 'negotiation', order: 6, level: 'Business', kind: 'business', you: 'rina',
  title: { en: 'Negotiating an earlier release', ja: 'リリースの前倒しを交渉する' },
  setting: {
    en: 'Mori-san at Aoba Trading asks you to release the app two weeks early for the same price. Find an option that works for both sides.',
    ja: '青葉物産の森さんから、同じ費用でアプリのリリースを2週間早めてほしいと頼まれました。双方にとってよい案を探しましょう。'
  },
  start: 'n1',
  nodes: {
    n1: {
      who: 'mori', ja: '実{じつ}は社内{しゃない}の事情{じじょう}で、リリースを2週間{にしゅうかん}早{はや}めていただきたいんです。費用{ひよう}は今{いま}のままでお願{ねが}いできませんか。',
      ro: 'Jitsu wa shanai no jijō de, ririisu o ni-shūkan hayamete itadakitai n desu. Hiyō wa ima no mama de onegai dekimasen ka.',
      en: 'Actually, for internal reasons, we’d like you to bring the release forward by two weeks. Could you keep the cost the same?',
      choices: [
        { g: 'good', next: 'n2', ja: 'ご事情{じじょう}、承知{しょうち}いたしました。できる限{かぎ}りご希望{きぼう}に沿{そ}いたいと考{かんが}えております。少{すこ}し詳{くわ}しく伺{うかが}ってもよろしいでしょうか。',
          ro: 'Go-jijō, shōchi itashimashita. Dekiru kagiri go-kibō ni soitai to kangaete orimasu. Sukoshi kuwashiku ukagatte mo yoroshii deshō ka.',
          en: 'I understand your situation. We’d like to meet your wishes as far as we can. May I ask a little more about it?',
          why: { en: 'Acknowledge, show goodwill, and ask before answering. A yes or no on the spot gives away your room to negotiate.',
                 ja: '受け止めて、前向きな姿勢を見せ、答える前に質問しています。その場で「はい」「いいえ」を言うと、交渉の余地がなくなります。' } },
        { g: 'ok', next: 'n2', ja: 'はい、大丈夫{だいじょうぶ}です。頑張{がんば}ります。',
          ro: 'Hai, daijōbu desu. Ganbarimasu.', en: 'Yes, that’s fine. We’ll do our best.',
          why: { en: 'Agreeing on the spot to less time for the same money can put quality and the team at risk. 頑張ります is not a plan.',
                 ja: '同じ費用で期間を短くすることにその場で同意すると、品質やチームに負担がかかります。「頑張ります」は計画ではありません。' } },
        { g: 'rude', next: 'r1', ja: '無理{むり}です。契約{けいやく}どおりにしてください。',
          ro: 'Muri desu. Keiyaku dōri ni shite kudasai.', en: 'That’s impossible. Please stick to the contract.',
          why: { en: 'You may be right, but a flat 無理です ends the talk and damages the relationship. Look for options first.',
                 ja: '正しいかもしれませんが、「無理です」と言い切ると話が終わり、関係も悪くなります。まず選択肢を探しましょう。' } }
      ]
    },
    r1: { who: 'mori', ja: 'そうですか…。何{なに}か方法{ほうほう}はありませんか。',
          ro: 'Sō desu ka… Nanika hōhō wa arimasen ka.', en: 'I see… Is there no way at all?', next: 'n2' },
    n2: {
      who: 'mori', ja: '来月{らいげつ}の展示会{てんじかい}で、在庫{ざいこ}確認{かくにん}の画面{がめん}をお客様{きゃくさま}に見{み}せたいんです。',
      ro: 'Raigetsu no tenjikai de, zaiko kakunin no gamen o okyakusama ni misetai n desu.', en: 'We want to show the stock-check screen to customers at next month’s trade show.',
      choices: [
        { g: 'good', next: 'n3', ja: 'なるほど、展示会{てんじかい}でお見{み}せになりたいのは在庫{ざいこ}確認{かくにん}の画面{がめん}ですね。でしたら、その機能{きのう}を先{さき}にリリースして、残{のこ}りは予定{よてい}どおりにするのはいかがでしょうか。',
          ro: 'Naruhodo, tenjikai de omise ni naritai no wa zaiko kakunin no gamen desu ne. Deshitara, sono kinō o saki ni ririisu shite, nokori wa yotei dōri ni suru no wa ikaga deshō ka.',
          en: 'I see: what you want to show at the trade show is the stock-check screen. In that case, how about releasing that feature first and keeping the rest on the original schedule?',
          why: { en: 'Repeat their real need, then offer an option that meets it without changing everything: a win-win proposal.',
                 ja: '相手の本当のニーズを繰り返してから、全体を変えずにそれを満たす案を出しています。双方にとってよい提案です。' } },
        { g: 'ok', next: 'r2', ja: 'では、テストを減{へ}らせば間{ま}に合{あ}うと思{おも}います。',
          ro: 'Dewa, tesuto o heraseba ma ni au to omoimasu.', en: 'Then I think we can make it if we cut down on testing.',
          why: { en: 'Polite, but cutting tests to save time hides a risk from the client. Show them the trade-off instead.',
                 ja: '丁寧ですが、時間のためにテストを減らすと、取引先にリスクを隠すことになります。代わりにトレードオフを示しましょう。' } },
        { g: 'rude', next: 'r3', ja: '展示会{てんじかい}は、そちらのご都合{つごう}ですよね。',
          ro: 'Tenjikai wa, sochira no go-tsugō desu yo ne.', en: 'The trade show is your own business, isn’t it?',
          why: { en: 'Even if it’s true, saying it blames the client. Keep the focus on what can be done.',
                 ja: '事実だとしても、口に出すと相手を責めることになります。何ができるかに話を向けましょう。' } }
      ]
    },
    r2: {
      who: 'mori', ja: 'テストを減{へ}らすのは困{こま}ります。品質{ひんしつ}が一番{いちばん}大事{だいじ}なので。',
      ro: 'Tesuto o herasu no wa komarimasu. Hinshitsu ga ichiban daiji na node.', en: 'Cutting tests would be a problem. Quality matters most to us.',
      choices: [
        { g: 'good', next: 'n3', ja: 'おっしゃるとおりです。では、在庫{ざいこ}確認{かくにん}の画面{がめん}だけを先{さき}にリリースして、残{のこ}りは予定{よてい}どおりにするのはいかがでしょうか。',
          ro: 'Ossharu tōri desu. Dewa, zaiko kakunin no gamen dake o saki ni ririisu shite, nokori wa yotei dōri ni suru no wa ikaga deshō ka.',
          en: 'You’re quite right. Then how about releasing only the stock-check screen first, and keeping the rest on schedule?',
          why: { en: 'Agree with their concern (おっしゃるとおりです), then offer a better option that protects quality.',
                 ja: '「おっしゃるとおりです」と相手の心配に同意してから、品質を守れるよりよい案を出しています。' } },
        { g: 'ok', next: 'end3', ja: 'では、社内{しゃない}で検討{けんとう}して、改{あらた}めてご連絡{れんらく}します。',
          ro: 'Dewa, shanai de kentō shite, aratamete go-renraku shimasu.', en: 'Then we’ll discuss it internally and get back to you.',
          why: { en: 'Polite and safe, but you leave without an option on the table. The client still has no answer.',
                 ja: '丁寧で無難ですが、案を出さないまま終わっています。相手はまだ答えをもらえていません。' } }
      ]
    },
    r3: {
      who: 'mori', ja: '…そうおっしゃられても困{こま}ります。',
      ro: '…Sō osshararete mo komarimasu.', en: '…Putting it that way doesn’t help us.',
      choices: [
        { g: 'good', next: 'n3', ja: '失礼{しつれい}いたしました。在庫{ざいこ}確認{かくにん}の画面{がめん}だけを先{さき}にリリースする形{かたち}でしたら、ご希望{きぼう}に沿{そ}えるかと存{ぞん}じます。',
          ro: 'Shitsurei itashimashita. Zaiko kakunin no gamen dake o saki ni ririisu suru katachi deshitara, go-kibō ni soeru ka to zonjimasu.',
          en: 'I do apologise. If we release only the stock-check screen first, I believe we can meet your wishes.',
          why: { en: 'Apologise, then go straight to a useful proposal. 〜かと存じます is a humble, careful way to say “I think”.',
                 ja: '謝ってから、すぐに役に立つ提案に移っています。「〜かと存じます」は「思います」の謙譲語で、控えめな言い方です。' } },
        { g: 'ok', next: 'end3', ja: '申{もう}し訳{わけ}ありません。社内{しゃない}で検討{けんとう}します。',
          ro: 'Mōshiwake arimasen. Shanai de kentō shimasu.', en: 'I’m sorry. We’ll discuss it internally.',
          why: { en: 'The apology helps, but with no proposal the negotiation stalls.',
                 ja: 'お詫びはよいですが、提案がないので交渉が止まってしまいます。' } }
      ]
    },
    n3: {
      who: 'mori', ja: '先{さき}に一部{いちぶ}だけ、ですか。それなら助{たす}かります。費用{ひよう}は変{か}わりますか。',
      ro: 'Saki ni ichibu dake, desu ka. Sore nara tasukarimasu. Hiyō wa kawarimasu ka.', en: 'Just one part first? That would help. Does the cost change?',
      choices: [
        { g: 'good', next: 'n4', ja: '作業{さぎょう}の順番{じゅんばん}を入{い}れ替{か}えるだけですので、全体{ぜんたい}の費用{ひよう}は変{か}わりません。ただ、そのためにデザインの確定{かくてい}を今週{こんしゅう}中{じゅう}にお願{ねが}いできますでしょうか。',
          ro: 'Sagyō no junban o irekaeru dake desu node, zentai no hiyō wa kawarimasen. Tada, sono tame ni dezain no kakutei o konshū-jū ni onegai dekimasu deshō ka.',
          en: 'We’re only changing the order of the work, so the total cost stays the same. However, to make it work, could we ask you to sign off the design this week?',
          why: { en: 'Give something (no extra cost) and ask for something back (an early design sign-off): a fair condition, politely put with ただ and 〜できますでしょうか.',
                 ja: '一つ譲り（追加費用なし）、一つお願いしています（デザインの早めの確定）。「ただ」「〜できますでしょうか」で丁寧に伝えた、公平な条件です。' } },
        { g: 'ok', next: 'n4', ja: '費用{ひよう}は変{か}わりません。何{なん}とかします。',
          ro: 'Hiyō wa kawarimasen. Nan to ka shimasu.', en: 'The cost doesn’t change. We’ll manage somehow.',
          why: { en: 'Polite, but 何とかします hides what you need from the client. Without their quick decisions, the plan may fail.',
                 ja: '丁寧ですが、「何とかします」では、こちらが必要としていることが相手に伝わりません。相手の早い決定がないと、計画が崩れるかもしれません。' } },
        { g: 'rude', next: 'r4', ja: '特急{とっきゅう}料金{りょうきん}として、費用{ひよう}を倍{ばい}にさせていただきます。',
          ro: 'Tokkyū ryōkin to shite, hiyō o bai ni sasete itadakimasu.', en: 'We’ll be doubling the cost as an express fee.',
          why: { en: 'Polite grammar can’t hide a one-sided demand, especially when the change only reorders the work. Base any price change on real extra effort, and explain it.',
                 ja: '丁寧な文法でも、一方的な要求は隠せません。特に作業の順番を変えるだけならなおさらです。金額を変えるなら、実際に増える作業に基づいて説明しましょう。' } }
      ]
    },
    r4: { who: 'mori', ja: '倍{ばい}ですか…。それは社内{しゃない}で通{とお}りません。',
          ro: 'Bai desu ka… Sore wa shanai de tōrimasen.', en: 'Double…? That would never be approved internally.', next: 'end2' },
    n4: {
      who: 'mori', ja: 'わかりました。デザインは金曜日{きんようび}までに確定{かくてい}します。',
      ro: 'Wakarimashita. Dezain wa kin’yōbi made ni kakutei shimasu.', en: 'Understood. We’ll sign off the design by Friday.',
      choices: [
        { g: 'good', next: 'end1', ja: 'ありがとうございます。では、本日{ほんじつ}の合意{ごうい}内容{ないよう}をまとめて、本日{ほんじつ}中{じゅう}にメールでお送{おく}りします。',
          ro: 'Arigatō gozaimasu. Dewa, honjitsu no gōi naiyō o matomete, honjitsu-jū ni mēru de ookuri shimasu.',
          en: 'Thank you. I’ll sum up what we agreed today and email it to you before the end of the day.',
          why: { en: 'Always confirm a negotiated agreement in writing, and quickly. It protects both sides.',
                 ja: '交渉で決まったことは、必ず早めに書面で確認しましょう。双方を守ることになります。' } },
        { g: 'casual', next: 'end1', ja: 'よかったです！じゃあ、そういうことで。',
          ro: 'Yokatta desu! Jā, sō iu koto de.', en: 'Great! So, that’s settled, then.',
          why: { en: 'じゃあ、そういうことで is too casual to close a business agreement, and nothing is confirmed in writing.',
                 ja: '「じゃあ、そういうことで」は商談の締めにはくだけすぎで、書面での確認もありません。' } },
        { g: 'ok', next: 'end1', ja: 'はい。',
          ro: 'Hai.', en: 'Yes.',
          why: { en: 'Too short to close a negotiation. Thank them and confirm the next step.',
                 ja: '交渉の締めくくりとしては短すぎます。お礼を言い、次の手順を確認しましょう。' } }
      ]
    },
    end1: { who: 'mori', end: true, ja: 'よろしくお願{ねが}いします。柔軟{じゅうなん}にご対応{たいおう}いただき、ありがとうございます。',
            ro: 'Yoroshiku onegai shimasu. Jūnan ni go-taiō itadaki, arigatō gozaimasu.', en: 'Thank you. We appreciate your flexibility.' },
    end2: { who: 'mori', end: true, ja: '今回{こんかい}は、元{もと}のスケジュールのままでお願{ねが}いします。',
            ro: 'Konkai wa, moto no sukejūru no mama de onegai shimasu.', en: 'This time, let’s keep the original schedule.' },
    end3: { who: 'mori', end: true, ja: 'わかりました。展示会{てんじかい}まで時間{じかん}がないので、早{はや}めにお返事{へんじ}をお願{ねが}いします。',
            ro: 'Wakarimashita. Tenjikai made jikan ga nai node, hayame ni o-henji o onegai shimasu.', en: 'Understood. There isn’t much time before the trade show, so please reply soon.' }
  }
});
