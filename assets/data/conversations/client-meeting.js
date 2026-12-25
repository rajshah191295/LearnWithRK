/* Conversation practice: first requirements meeting with a client (business Japanese).
 * People, companies and figures are fictional examples. Original dialogue written for Learn With RK. */
(window.RK_CONV = window.RK_CONV || []).push({
  id: 'client-meeting', order: 5, level: 'Business', kind: 'business', you: 'rina',
  title: { en: 'First meeting with a client', ja: '取引先との初回打ち合わせ' },
  setting: {
    en: 'Kick-off meeting at Aoba Trading for a new stock-check app. Tanaka-san leads; you introduce yourself and clarify what Mori-san needs.',
    ja: '青葉物産で、新しい在庫確認アプリのキックオフ会議です。進行は田中さん。あなたは自己紹介をして、森さんの要望を確認します。'
  },
  start: 'n1',
  nodes: {
    n1: {
      who: 'tanaka', ja: 'では、本日{ほんじつ}の打{う}ち合{あ}わせを始{はじ}めます。リナさん、自己{じこ}紹介{しょうかい}をお願{ねが}いします。',
      ro: 'Dewa, honjitsu no uchiawase o hajimemasu. Rina-san, jiko shōkai o onegai shimasu.', en: 'Let’s begin today’s meeting. Rina, please introduce yourself.',
      choices: [
        { g: 'good', next: 'n2', ja: 'サクラシステムズのリナと申{もう}します。今回{こんかい}、アプリの開発{かいはつ}を担当{たんとう}いたします。どうぞよろしくお願{ねが}いいたします。',
          ro: 'Sakura Shisutemuzu no Rina to mōshimasu. Konkai, apuri no kaihatsu o tantō itashimasu. Dōzo yoroshiku onegai itashimasu.',
          en: 'My name is Rina, from Sakura Systems. I will be in charge of developing the app. I look forward to working with you.',
          why: { en: '〜と申します and 担当いたします are humble forms for clients. Saying your role tells them what to ask you about.',
                 ja: '「〜と申します」「担当いたします」は取引先に使う謙譲語です。役割を伝えると、相手は何をあなたに聞けばよいかわかります。' } },
        { g: 'casual', next: 'n2', ja: 'リナです。アプリ作{つく}ってます。よろしくです。',
          ro: 'Rina desu. Apuri tsukutte masu. Yoroshiku desu.', en: 'I’m Rina. I make apps. Nice to meet ya.',
          why: { en: 'よろしくです and 作ってます are casual shortcuts. A client meeting calls for humble keigo.',
                 ja: '「よろしくです」「作ってます」はくだけた省略形です。取引先との会議では謙譲語を使いましょう。' } },
        { g: 'rude', next: 'n2', ja: '私{わたし}のことは資料{しりょう}に書{か}いてありますので、省略{しょうりゃく}します。',
          ro: 'Watashi no koto wa shiryō ni kaite arimasu node, shōryaku shimasu.', en: 'My details are in the handout, so I’ll skip it.',
          why: { en: 'Skipping the introduction your lead asked for looks dismissive. A first meeting is about building trust.',
                 ja: 'リーダーに頼まれた自己紹介を省くと、相手を軽く見ているように見えます。初回の打ち合わせは信頼づくりの場です。' } }
      ]
    },
    n2: {
      who: 'mori', ja: 'よろしくお願{ねが}いします。今回{こんかい}のアプリでは、社員{しゃいん}が外{そと}からでも在庫{ざいこ}を確認{かくにん}できるようにしたいんです。',
      ro: 'Yoroshiku onegai shimasu. Konkai no apuri de wa, shain ga soto kara demo zaiko o kakunin dekiru yō ni shitai n desu.',
      en: 'Pleased to meet you. With this app, we want staff to be able to check stock even when they’re out of the office.',
      choices: [
        { g: 'good', next: 'n3', ja: '承知{しょうち}いたしました。一点{いってん}確認{かくにん}させてください。在庫{ざいこ}の数{かず}をご覧{らん}になるだけでしょうか。それとも、注文{ちゅうもん}までお考{かんが}えでしょうか。',
          ro: 'Shōchi itashimashita. Itten kakunin sasete kudasai. Zaiko no kazu o goran ni naru dake deshō ka. Soretomo, chūmon made o-kangae deshō ka.',
          en: 'Understood. Let me check one point: is it only viewing stock levels, or are you also thinking of ordering?',
          why: { en: 'A clear either/or question pins down the scope early. ご覧になる and お考えでしょうか are respectful forms for the client’s actions.',
                 ja: '「AかBか」の質問で、早めに範囲をはっきりさせています。「ご覧になる」「お考えでしょうか」は相手の行動に使う尊敬語です。' } },
        { g: 'ok', next: 'n3', ja: 'はい、わかりました。簡単{かんたん}です。',
          ro: 'Hai, wakarimashita. Kantan desu.', en: 'Yes, got it. That’s easy.',
          why: { en: 'Calling it easy before you know the details sets expectations you may not meet, and misses the chance to ask about scope.',
                 ja: '詳しいことがわかる前に「簡単です」と言うと、守れないかもしれない期待をさせます。範囲を確認する機会も逃しています。' } },
        { g: 'rude', next: 'r1', ja: '外{そと}から見{み}るのは、セキュリティ的{てき}に無理{むり}です。',
          ro: 'Soto kara miru no wa, sekyuriti-teki ni muri desu.', en: 'Viewing from outside is impossible, security-wise.',
          why: { en: 'Flatly rejecting the client’s main goal on the spot is rude, and probably not even true. Raise concerns as questions: セキュリティ面で確認させていただきたい点があります.',
                 ja: '相手の一番の目的をその場で否定するのは失礼で、おそらく事実でもありません。懸念は「セキュリティ面で確認させていただきたい点があります」のように質問の形で伝えましょう。' } }
      ]
    },
    r1: { who: 'tanaka', ja: 'リナさん、まずはご要望{ようぼう}を伺{うかが}いましょう。セキュリティは後{あと}で一緒{いっしょ}に検討{けんとう}します。',
          ro: 'Rina-san, mazu wa go-yōbō o ukagaimashō. Sekyuriti wa ato de issho ni kentō shimasu.', en: 'Rina, let’s hear what they need first. We’ll look at security together later.', next: 'n3' },
    n3: {
      who: 'mori', ja: 'まずは見{み}るだけで十分{じゅうぶん}です。注文{ちゅうもん}は来年度{らいねんど}以降{いこう}に考{かんが}えています。',
      ro: 'Mazu wa miru dake de jūbun desu. Chūmon wa rainendo ikō ni kangaete imasu.', en: 'Viewing alone is enough to begin with. We’re thinking about ordering from next financial year.',
      choices: [
        { g: 'good', next: 'n4', ja: 'ありがとうございます。では、第一{だいいち}段階{だんかい}は在庫{ざいこ}確認{かくにん}の機能{きのう}に絞{しぼ}って進{すす}めます。ご利用{りよう}になる社員{しゃいん}の方{かた}は何名{なんめい}ほどでしょうか。',
          ro: 'Arigatō gozaimasu. Dewa, dai-ichi dankai wa zaiko kakunin no kinō ni shibotte susumemasu. Go-riyō ni naru shain no kata wa nanmei hodo deshō ka.',
          en: 'Thank you. Then for the first phase we’ll focus on the stock-check feature. About how many staff will be using it?',
          why: { en: 'Sum up the decision, then ask the next key question (the number of users drives the design). ご利用になる, 方 and 何名 are respectful.',
                 ja: '決まったことをまとめてから、次の大事な質問をしています（利用者数は設計に影響します）。「ご利用になる」「方」「何名」は丁寧な言い方です。' } },
        { g: 'casual', next: 'n4', ja: '了解{りょうかい}です。何人{なんにん}くらい使{つか}います？',
          ro: 'Ryōkai desu. Nannin kurai tsukaimasu?', en: 'Roger. How many people’ll use it?',
          why: { en: '了解です and the clipped question are too casual for a client. Use 承知しました and 何名ほどでしょうか.',
                 ja: '「了解です」や短く切った質問は、取引先にはくだけすぎです。「承知しました」「何名ほどでしょうか」を使いましょう。' } },
        { g: 'ok', next: 'n4', ja: 'はい。',
          ro: 'Hai.', en: 'Yes.',
          why: { en: 'A bare はい leaves the client unsure whether you understood. Sum up what you heard (〜ということですね) to confirm.',
                 ja: '「はい」だけでは、理解したかどうか相手が不安になります。「〜ということですね」と、聞いた内容をまとめて確認しましょう。' } }
      ]
    },
    n4: {
      who: 'mori', ja: '200名{にひゃくめい}ほどです。それで、費用{ひよう}はどれくらいになりそうですか。',
      ro: 'Nihyaku-mei hodo desu. Sore de, hiyō wa dore kurai ni narisō desu ka.', en: 'About 200. So, roughly how much would it cost?',
      choices: [
        { g: 'good', next: 'end1', ja: '本日{ほんじつ}伺{うかが}った内容{ないよう}をもとに社内{しゃない}で検討{けんとう}いたしまして、来週{らいしゅう}金曜日{きんようび}までにお見積{みつ}もりをお送{おく}りします。',
          ro: 'Honjitsu ukagatta naiyō o moto ni shanai de kentō itashimashite, raishū kin’yōbi made ni o-mitsumori o ookuri shimasu.',
          en: 'We’ll discuss it internally based on what we heard today and send you a quote by Friday next week.',
          why: { en: 'Don’t guess a price in the room. Promise a quote with a date: precise and polite.',
                 ja: 'その場で金額を推測せず、期限つきで見積もりを約束しています。正確で丁寧な答え方です。' } },
        { g: 'ok', next: 'end1', ja: 'たぶん300万円{さんびゃくまんえん}くらいだと思{おも}います。',
          ro: 'Tabun sanbyaku-man en kurai da to omoimasu.', en: 'I think probably about 3 million yen.',
          why: { en: 'Polite in form, but a number said in a meeting is remembered as a promise. Without your lead’s check, a guess can cause trouble later.',
                 ja: '言い方は丁寧ですが、会議で出た金額は約束として覚えられます。リーダーの確認なしの推測は、後で問題になりかねません。' } },
        { g: 'rude', next: 'r2', ja: 'それは営業{えいぎょう}に聞{き}いてください。私{わたし}は開発{かいはつ}なので。',
          ro: 'Sore wa eigyō ni kiite kudasai. Watashi wa kaihatsu na node.', en: 'Please ask sales about that. I’m a developer.',
          why: { en: 'Pushing the client elsewhere sounds like “not my job”. Even when pricing isn’t your area, take the question and promise an answer.',
                 ja: '相手をほかの人に回すと「自分の仕事ではない」と聞こえます。金額が担当外でも、質問を受け止めて回答を約束しましょう。' } }
      ]
    },
    r2: { who: 'tanaka', ja: '失礼{しつれい}いたしました。費用{ひよう}につきましては、私{わたくし}どもで検討{けんとう}して、来週{らいしゅう}ご連絡{れんらく}いたします。',
          ro: 'Shitsurei itashimashita. Hiyō ni tsukimashite wa, watakushi-domo de kentō shite, raishū go-renraku itashimasu.', en: 'I do apologise. Regarding the cost, we will look into it and contact you next week.', next: 'end1' },
    end1: { who: 'mori', end: true, ja: 'わかりました。本日{ほんじつ}はありがとうございました。今後{こんご}ともよろしくお願{ねが}いします。',
            ro: 'Wakarimashita. Honjitsu wa arigatō gozaimashita. Kongo tomo yoroshiku onegai shimasu.', en: 'Understood. Thank you for today. We look forward to working with you.' }
  }
});
