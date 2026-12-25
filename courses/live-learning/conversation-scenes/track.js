/* Japanese Conversation Scenes track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Every sentence is original. Shops, people and prices are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Openers that get help',
      rows: [
        ['すみません', 'Excuse me: calls staff, starts any question'],
        ['〜たいんですが', 'I’d like to ~ (soft): 予約をお願いしたいんですが'],
        ['〜はありますか', 'Do you have ~? 黒いのはありますか'],
        ['〜てもいいですか', 'May I ~? 試着してもいいですか'],
        ['〜てもらえますか', 'Could you ~ for me? 荷物を預かってもらえますか'],
        ['もう一度ゆっくりお願いします', 'Once more, slowly, please']
      ]
    },
    {
      h: 'Restaurants and shops',
      rows: [
        ['何名様ですか → 二人です', 'How many? → Two (一人 hitori, 二人 futari, 三人 sannin)'],
        ['〜を一つください', 'One ~, please (一つ 二つ 三つ 四つ)'],
        ['〜にします', 'I’ll have ~ (after choosing)'],
        ['お会計お願いします', 'The bill, please; pay at the レジ'],
        ['これ・それ・あれ・どれ', 'Near me · near you · over there · which'],
        ['はい、お願いします / いいえ、大丈夫です', 'Yes, please / No, thank you']
      ]
    },
    {
      h: 'Station and travel',
      rows: [
        ['〜行きは何番線ですか', 'Which platform for trains bound for ~?'],
        ['この電車は〜に止まりますか', 'Does this train stop at ~?'],
        ['各駅停車 · 快速 · 急行 · 特急', 'Every stop → fewer stops (特急 often extra fee)'],
        ['指定席 / 自由席', 'Reserved / unreserved seat'],
        ['窓側 / 通路側', 'Window / aisle'],
        ['予約している〜です', 'I have a booking under ~ (hotel, restaurant)']
      ]
    },
    {
      h: 'Clinic and city office',
      rows: [
        ['〜が痛いです', '~ hurts: 頭 · のど · おなか · 歯'],
        ['熱があります / せきが出ます', 'I have a fever / a cough'],
        ['昨日から', 'Since yesterday: time word + から'],
        ['保険証 · 問診票 · 処方箋', 'Insurance card · questionnaire · prescription'],
        ['転入届 · 住民票', 'Moving-in notice (within 14 days) · certificate of residence'],
        ['番号札 · 窓口', 'Number ticket · service counter']
      ]
    },
    {
      h: 'Problems, money and emergencies',
      rows: [
        ['〜んですが', 'Explains a problem and invites help'],
        ['交換 / 返品', 'Exchange / return for a refund'],
        ['領収書 · 宛名', 'Formal receipt · the name it is made out to'],
        ['敷金 / 礼金', 'Deposit (mostly returned) / key money (not returned)'],
        ['110 / 119', 'Police / fire and ambulance (火事ですか、救急ですか)'],
        ['財布をなくしました', 'I lost my wallet: go to a 交番']
      ]
    },
    {
      h: 'Working the register',
      rows: [
        ['〇〇円でございます', 'That is ~ yen (not 〜になります)'],
        ['〇〇円お預かりします', 'I take ~ yen (no extra から)'],
        ['〇〇円のお返しです', 'Here is your change'],
        ['お待たせいたしました', 'Sorry to keep you waiting'],
        ['少々お待ちください。確認いたします', 'One moment, I’ll check']
      ]
    }
  ],
  project: {
    title: 'Your Survival Phrase Cards for One Week in a New City',
    intro: 'You have just moved to a fictional city, Sakura City, for a new job. Build a set of phrase cards that gets you through your first week: the city office, a station, a shop, a clinic and a dinner with your new team.',
    steps: [
      '<b>Plan the week.</b> List five scenes in order: register your move, commute to the office, buy household items, see a doctor for a cold, book a team dinner.',
      '<b>Write the key line for each scene.</b> One opener per scene, using 〜たいんですが or 〜はありますか, with romaji and English.',
      '<b>Add the two questions you expect to hear.</b> For each scene, write what staff will probably ask (e.g. 保険証はお持ちですか) and your answer.',
      '<b>Add the numbers.</b> One card must include money: a dinner for five at 4,500円 a head plus 1,500円 drinks. Work out the total and say it in Japanese.',
      '<b>Add a repair line.</b> On every card, write how you ask again or ask for the meaning of a word.',
      '<b>Practise out loud.</b> Read each card as a short role-play, swapping roles with a friend or recording yourself.'
    ],
    starter: [
      '# Card 1 · City office',
      'Opener: 転入の手続きをしたいんですが。',
      'They ask: 在留カードをお持ちですか。 → はい、こちらです。',
      'Repair: もう一度ゆっくりお願いします。',
      '',
      '# Card 2 · Station',
      'Opener: ___',
      'They ask: ___',
      'Repair: ___',
      '',
      '# Card 5 · Team dinner (money)',
      '5 people × (4,500 + 1,500) = ___ 円'
    ].join('\n'),
    done: [
      'Five cards, one per scene, each with an opener, two expected questions with answers, and a repair line.',
      'Every Japanese line has romaji and an English meaning.',
      'The dinner card shows the correct total: 5 × 6,000 = 30,000円.',
      'Every request uses です・ます or a soft ending such as 〜んですが.',
      'You can read each card aloud without looking at the English.'
    ],
    stretch: [
      'Add a sixth card for a phone call: book the team dinner by phone and include the repeat-back.',
      'Add a card for an emergency: what you would say on a 119 call, with a landmark near your home.',
      'Rewrite one card from the staff side, as if you were working the register.'
    ]
  }
};
