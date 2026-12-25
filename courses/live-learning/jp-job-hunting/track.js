/* Japanese Job Hunting track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 14 lessons. All example sentences are original; companies and people are fictional.
 * Law and visa rows are general education: check the official source. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The map and the posting',
      rows: [
        ['新卒 / 中途', 'New-graduate group hiring (start in April) / mid-career hiring for one role, any month'],
        ['Steps', '応募 → 書類選考 → 面接 (一次・二次・最終) → 内定 → 入社'],
        ['必須 / 歓迎', 'Must have / nice to have: meet every 必須 item, then apply'],
        ['正社員 / 契約社員 / 派遣', 'Regular, no end date / fixed-term contract / employed by an agency'],
        ['完全週休2日制', 'Two days off every week (週休2日制 = only in some weeks)'],
        ['万', '10,000: 年収 450万円 = 4,500,000 yen']
      ]
    },
    {
      h: '履歴書 and 学歴・職歴',
      rows: [
        ['日付', '〇年〇月〇日 現在: the day you send or bring it'],
        ['写真', '3 × 4 cm, recent, plain background, business clothes'],
        ['免許・資格', 'Official name + month: 日本語能力試験 N2 合格'],
        ['本人希望記入欄', '貴社の規定に従います。'],
        ['History phrases', '入学 / 卒業 / 入社 / 一身上の都合により退社 / 現在に至る / 以上 (right)'],
        ['和暦', '平成 = 西暦 − 1988 (to 30 Apr 2019) · 令和 = 西暦 − 2018 (from 1 May 2019)']
      ]
    },
    {
      h: '職務経歴書, results and motivation',
      rows: [
        ['Layout', '職務要約 → 職務経歴 (newest first) → スキル → 自己PR, 1–2 A4 pages'],
        ['Each job', 'Period, company, team size, role, 業務内容 bullets, one 【実績】 line'],
        ['実績', '状況 → 課題 → 行動 → 結果 (数字): 40分→25分 = 37.5%削減'],
        ['志望動機', '結論 → 理由 → 経験 → 貢献'],
        ['自己PR', '強み → エピソード → 活かし方'],
        ['貴社 / 御社', '“Your company” in writing / when speaking']
      ]
    },
    {
      h: 'Interviews',
      rows: [
        ['Arrive', '5–10 minutes early; at reception give the time and your name'],
        ['Room', 'Knock 3 times → 失礼いたします → name beside the chair → sit when told'],
        ['Five questions', '自己紹介 (1 min) · 転職理由 (forward) · 志望動機 · 強み・弱み · 逆質問'],
        ['逆質問', 'Never 「特にありません」: ask about the role, team or first 3 months'],
        ['Online', 'Plain wall, light in front, lens at eye level, join 5 minutes early'],
        ['適性検査', 'e.g. SPI: 言語 · 非言語 · 性格; practise the format']
      ]
    },
    {
      h: 'Offer, resignation and visa',
      rows: [
        ['労働条件通知書', 'Written terms: get them before you accept'],
        ['固定残業代', 'Inside the 月給 for set hours; extra hours paid on top'],
        ['年収', '月給 × 12 + 賞与; ask whether the bonus is based on 基本給'],
        ['退職願 / 退職届', 'Request (can be discussed) / final notice; boss first, in person'],
        ['Notice', 'Civil Code: 2 weeks for no fixed term; company rules often 1 month (check the official source)'],
        ['Work visa', 'Same kind of work · report the change within 14 days · short gap (出入国在留管理庁)']
      ]
    },
    {
      h: 'Key phrases',
      rows: [
        ['受付', '本日〇時から面接のお約束をいただいております、〇〇と申します。'],
        ['End of interview', '本日はありがとうございました。'],
        ['Accept', '内定のご連絡をいただき、ありがとうございます。謹んでお受けいたします。'],
        ['Decline', '誠に恐縮ではございますが、内定を辞退させていただきたく、ご連絡いたしました。'],
        ['To your boss', 'ご相談したいことがあるのですが、少しお時間をいただけますでしょうか。'],
        ['Online trouble', '音声が途切れてしまったようです。もう一度お願いできますでしょうか。']
      ]
    }
  ],
  project: {
    title: 'Your Japanese Application Pack',
    intro: 'Build a complete, ready-to-send application for one real or fictional job posting in Japan: the 履歴書, the 職務経歴書, a 志望動機 and your interview answers. By the end you can apply the same day you find a role.',
    steps: [
      '<b>Pick a posting.</b> Choose one 求人票 and list its 必須 and 歓迎 items. Mark which ones you meet.',
      '<b>Fill the 履歴書.</b> Every box, one calendar style, official certificate names, 学歴・職歴 ending with 現在に至る and 以上.',
      '<b>Write the 職務経歴書.</b> A 3–4 line 職務要約, your jobs newest first with team size and role, and one 【実績】 line with a number per job.',
      '<b>Check your numbers.</b> For each 実績, write the before, the after and the rate, and how you measured it.',
      '<b>Write the 志望動機.</b> Four sentences: 結論, 理由 (specific to this company), 経験 (with a number), 貢献.',
      '<b>Prepare the five answers.</b> 自己紹介 (time it: about 1 minute), a forward-looking 転職理由, a weakness with your action, and two 逆質問.',
      '<b>Rehearse.</b> Record a mock online interview: plain wall, light in front, lens at eye level. Watch it once and fix one thing.'
    ],
    starter: '求人票: (company / role)\n必須: … ✓/✗   歓迎: … ✓/✗\n\n履歴書: 日付 / 氏名 / 生年月日（満〇歳） / 学歴・職歴 … 現在に至る / 以上\n職務経歴書:\n  ■ 職務要約: …\n  ■ 〇年〇月〜現在　株式会社…（チーム〇名・役割）\n     ・…\n     【実績】… → …（〇%改善）\n志望動機: 結論 / 理由 / 経験 / 貢献\n面接: 自己紹介 (60s) / 転職理由 / 弱み + 対策 / 逆質問 ×2',
    done: [
      'Every 必須 item of the posting appears in your skills or results',
      'The 履歴書 has no empty box and one calendar style throughout',
      'Each job in the 職務経歴書 has team size, role and one number',
      'The 志望動機 starts with the conclusion and ends with 貢献',
      'Your 自己紹介 takes 50–70 seconds out loud',
      'You have two 逆質問 that are not about pay or days off'
    ],
    stretch: [
      'Make a second version of the 職務経歴書 for a different posting and compare what you reordered.',
      'Write the accept and decline emails and a resignation plan with dates, as if the offer arrived today.',
      'If you hold a work status, add the visa checklist: same kind of work, the 14-day report and the gap plan.'
    ]
  }
};
