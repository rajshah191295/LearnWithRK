/* Business Japanese & Keigo track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. All example sentences are original; companies and people are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The three kinds of keigo',
      rows: [
        ['尊敬語 sonkeigo', 'Raises THEIR actions (client, boss): いらっしゃる, おっしゃる, ご覧になる, 召し上がる, お待ちになる'],
        ['謙譲語 kenjōgo', 'Lowers YOUR (and your side’s) actions: 伺う・参る, 申す, 拝見する, いただく, お待ちする'],
        ['丁寧語 teineigo', 'Polite to the listener: です・ます; でございます, ございます in formal speech'],
        ['Formula', 'Theirs: お + stem + になる (お待ちになる) · Mine: お/ご + stem + する (ご説明する)'],
        ['First question', 'Whose action is it? Which side is the person on? Then use one honorific only'],
        ['When unsure', 'Clear です/ます beats broken keigo']
      ]
    },
    {
      h: 'Introductions & phone calls',
      rows: [
        ['自己紹介', 'はじめまして → 〇〇と申します → 〜を担当いたします → よろしくお願いいたします (about 30 seconds, bow at start and end)'],
        ['To a client', 'Company first: 〇〇の〇〇と申します · introduce your side first: こちらは部長の中村です (no -san)'],
        ['Answering', 'はい、〇〇でございます (within 3 rings; later: お待たせいたしました)'],
        ['Colleague is out', '中村はただいま席を外しております / 会議中でございます — no -san for your side'],
        ['Next step', '折り返しお電話いたしましょうか · ご伝言を承ります · 復唱いたします'],
        ['Calling', 'お忙しいところ恐れ入ります。今、お時間よろしいでしょうか']
      ]
    },
    {
      h: 'Business email',
      rows: [
        ['Subject', 'Topic + action (+ date), e.g. 【ご相談】納期変更のお願い'],
        ['Opening', '初めてご連絡いたします · いつもお世話になっております · ご無沙汰しております · (inside) お疲れ様です'],
        ['Purpose first', '〜の件でご連絡いたしました'],
        ['Asks & files', '〜を添付いたしましたので、ご査収ください · 〇月〇日(〇)までにご返信いただけますと幸いです'],
        ['Closing', 'ご不明な点がございましたら、お知らせください · よろしくお願いいたします'],
        ['Layout', 'Short lines, blank line between blocks, dates with the weekday, reply within one business day']
      ]
    },
    {
      h: 'Requests, refusals & cushion words',
      rows: [
        ['Request ladder', '確認してください → 確認していただけますか → ご確認いただけないでしょうか → ご確認いただけますと幸いです (writing)'],
        ['Cushions: requests', '恐れ入りますが · お手数ですが · お忙しいところ恐縮ですが'],
        ['Cushions: questions', '失礼ですが · 差し支えなければ'],
        ['Cushions: “no”', 'あいにく · せっかくですが · (disagreeing, rarely) お言葉ですが'],
        ['Refusing in 4 parts', 'Apology → short reason → soft no (〜は難しい状況です) → alternative (〜でしたら、いかがでしょうか)'],
        ['Rule', 'One cushion + one soft ending; stacking three sounds stiff']
      ]
    },
    {
      h: 'Meetings',
      rows: [
        ['Opening', 'それでは、時間になりましたので始めます · 本日の議題は三点です'],
        ['Asking for views', '〜について、いかがでしょうか · 〇〇様のご意見を伺えますか'],
        ['Disagreeing softly', '確かにそうですね。ただ、〜が気になります (✗ 違います)'],
        ['Checking', '恐れ入りますが、もう一度お願いできますか · 〜ということでよろしいでしょうか'],
        ['Closing', '本日の決定事項を確認させてください · send the minutes (議事録) the same day']
      ]
    },
    {
      h: 'Apologies & responsibility',
      rows: [
        ['Ladder', 'すみません < 失礼しました < 申し訳ありません < 申し訳ございません < 大変申し訳ございません < 深くお詫び申し上げます (written)'],
        ['Five parts', 'Apologise → facts → cause (owned) → fix with a time → prevention'],
        ['Own it', '✓ 私の確認不足です · ✗ システムが自動で作成したもので…'],
        ['For the trouble', 'ご迷惑をおかけし、大変申し訳ございません — fine before the cause is known'],
        ['Written report', '経緯 · 原因 · 対応 · 再発防止策']
      ]
    },
    {
      h: 'Common keigo mistakes',
      rows: [
        ['Double keigo', '✗ おっしゃられる / ご覧になられる → ✓ おっしゃる / ご覧になる'],
        ['Own side to outsiders', '✗ 田中部長がおっしゃっていました → ✓ 部長の田中が申しておりました'],
        ['Humble verb for them', '✗ 受付で伺ってください → ✓ お尋ねください · ✗ いただいてください → ✓ 召し上がってください'],
        ['Set phrases', 'To seniors: お疲れ様です (not ご苦労様です) · to clients: 承知しました (safer than 了解しました)'],
        ['Shop-counter keigo', '✗ 資料になります / よろしかったでしょうか → ✓ 資料でございます / よろしいでしょうか'],
        ['させていただく', 'For real permission only (早退させていただけますか); otherwise ご説明いたします']
      ]
    },
    {
      h: 'Real-world cases',
      rows: [
        ['Client visit', 'Reception 5–10 min early → greeting → short small talk → 早速ですが → ご不明な点はございませんか → next step with a date → 失礼いたします → thank-you email the same day'],
        ['Complaint', 'Listen (さようでございますか) → ご迷惑をおかけし… → repeat the facts → no excuses → promise a time → call back early with the fix → put it in writing'],
        ['Moving a deadline', 'Own boss first → call the client early → 大変申し上げにくいのですが → reason as facts → new date → an option → confirm by email'],
        ['Dates', 'Always with the weekday: 3月19日(金)']
      ]
    }
  ],
  project: {
    title: 'Write and rehearse an email + phone script for a real work situation',
    intro: 'Pick one real (or realistic) situation from your work — asking a client for something, declining a request, apologising for a mistake or moving a deadline — and prepare the full Japanese communication for it: a phone script and the follow-up email. Use a fictional client name if you will share it. The starter below is a fill-in template; replace every <code>[ ]</code>. General practice material — check company-specific rules with your team.',
    steps: [
      '<b>Pick the situation.</b> Write one line in English: who, what you need or must tell them, by when. Decide the weight: is it a request, a “no”, an apology, or bad news?',
      '<b>Check your keigo.</b> List the 3–5 verbs you will need (言う, 行く, 見る, 送る, 確認する…). For each, write the form for their action (尊敬語) and for yours (謙譲語). Run the three checks: whose action, which side, only once.',
      '<b>Phone script.</b> Opening (お世話になっております / 今、お時間よろしいでしょうか) → one cushion → the point → reason as facts → what you propose, with dates and weekdays → an option → thanks. Keep each sentence short.',
      '<b>Prepare for their answer.</b> Write two likely replies (yes, or a soft no like 検討します) and what you will say to each.',
      '<b>Email.</b> Subject with 【 】 + topic + action; recipient with 様; opening; purpose in the first lines; details; a cushion + a soft ask; closing; signature. Repeat every date with its weekday.',
      '<b>Rehearse.</b> Read the phone script out loud three times, then record yourself once. Check speed, bows (even on the phone your voice changes), and that you repeat numbers back.',
      '<b>Review.</b> Ask a Japanese-speaking colleague to read the email, or reread it after a day against the keigo-mistakes list.'
    ],
    starter: [
      '# 1 Situation',
      'Who: [company] [name]様 · What: [ ] · By: [date + weekday]',
      'Type: request / refusal / apology / bad news',
      '',
      '# 2 Keigo check',
      '[verb] → theirs: [sonkeigo] · mine: [kenjōgo]',
      '[verb] → theirs: [sonkeigo] · mine: [kenjōgo]',
      '',
      '# 3 Phone script',
      'お世話になっております。[my company]の[my name]です。',
      '[ ]の件で、今お時間よろしいでしょうか。',
      '[cushion]、[the point]。',
      '[reason as facts]。',
      'つきましては、[proposal]ていただくことは可能でしょうか。',
      'もしくは、[option]という形でも対応可能です。',
      'ありがとうございます。よろしくお願いいたします。',
      '',
      '# 4 Their replies',
      'Yes → 承知しました。[ ]',
      '検討します → [when could we talk again?]',
      '',
      '# 5 Email',
      '件名:【[ご相談/ご確認/お詫び]】[topic]',
      '[company] [name]様',
      'いつもお世話になっております。[my company]の[my name]です。',
      '[purpose in one line]',
      '[details · dates with weekdays]',
      '[cushion]、[soft ask]いただけますと幸いです。',
      'よろしくお願いいたします。',
      '[signature]'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Role-play both sides:</b> with a partner, swap roles and have the “client” give a soft no; practise asking what would make it possible.',
      '<b>Two versions:</b> rewrite your email once for your own manager (inside: お疲れ様です, lighter keigo) and once for the client.',
      '<b>Apology drill:</b> take one past small mistake and write the five-part apology for it in under five lines.',
      '<b>Speed:</b> time your 30-second self-introduction and your phone opening; aim for calm, not fast.'
    ]
  }
};
