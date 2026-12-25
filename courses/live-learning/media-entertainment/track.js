/* Media & Entertainment track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Intellectual property (IP)', '知的財産 chiteki zaisan · the rights in a story, characters, music and artwork'],
        ['Copyright', '著作権 chosakuken · the creator\'s exclusive rights to copy, show and adapt a work'],
        ['Licence', 'ライセンス / 許諾 kyodaku · permission to use a right for a territory, media and period'],
        ['Release window', 'ウィンドウ · a period when a title is available in one way'],
        ['Production committee', '製作委員会 seisaku iinkai · companies that fund a title together'],
        ['Window right', '窓口 madoguchi · a committee member\'s right to run one channel'],
        ['Royalty', 'ロイヤリティ · a percentage of sales paid to the rights owner'],
        ['Subscription video on demand', '定額制動画配信 · SVOD, a monthly fee for a catalogue'],
        ['Piracy', '海賊版 kaizokuban · unauthorised copies'],
        ['Broadcaster', '放送局 hōsōkyoku · a TV or radio station']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like)',
      rows: [
        ['Churn rate', 'cancelled ÷ subscribers at the start · low and falling'],
        ['ARPU', 'revenue ÷ average subscribers · rising without more churn'],
        ['CAC', 'marketing ÷ gross adds · stable as you scale'],
        ['Payback period', 'CAC ÷ monthly contribution · shorter than the average lifetime'],
        ['LTV ÷ CAC', '(contribution ÷ churn) ÷ CAC · many teams aim for about 3× or more'],
        ['Fill rate', 'ad slots sold ÷ slots available · high, without cutting the price'],
        ['Rebuffering ratio', 'time waiting ÷ viewing time · well under 1%'],
        ['Cache hit ratio', 'CDN hits ÷ requests · high (95% or more)']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['Rights management', 'deals and avails · title × territory × media × dates × exclusivity'],
        ['Catalogue / CMS', 'titles and metadata · genre, cast, artwork, languages'],
        ['Transcode + packaging', 'ABR ladder, HLS / DASH segments · renditions and bitrates'],
        ['DRM licence server', 'keys for entitled players · device, account, title'],
        ['CDN', 'edge caches near viewers · traffic, hit ratio, errors by region'],
        ['Billing / subscription management', 'plans, payments, trials · entitlement per account'],
        ['Ad server + SSP', 'sells ad slots · bids, CPM, fill, consent flag'],
        ['Data warehouse', 'player events · hours, completion, churn, recommendations']
      ]
    },
    {
      h: 'Formulas to remember',
      rows: [
        ['Subscription revenue', 'subscribers × price × 12 (a year)'],
        ['Ad revenue', 'impressions × CPM ÷ 1,000'],
        ['Ad revenue per user', 'hours × slots per hour × fill rate × CPM ÷ 1,000'],
        ['Lifetime revenue', 'ARPU ÷ monthly churn'],
        ['Bandwidth', 'viewers × average Mbps (÷ 1,000 for Gbps)'],
        ['Committee profit', 'revenue − window fees − budget, split by stake']
      ]
    },
    {
      h: 'Japan market notes',
      rows: [
        ['Production committees', 'common for anime: shared risk, each member runs a window'],
        ['Overseas rights', 'often held by one committee member; changes may need all members'],
        ['Consensus', '根回し nemawashi: build agreement informally before the meeting'],
        ['Privacy', 'APPI rules apply when partners can link IDs to a person'],
        ['Piracy', 'since 2021, knowingly downloading pirated manga and other works is also illegal']
      ]
    }
  ],
  project: {
    title: 'A Rights and Revenue Plan for a New Anime Series',
    intro: 'You advise a fictional publisher turning a manga into a 12-episode TV anime. Build a one-page plan that shows who funds it, which windows earn what, and the KPIs and risks to watch.',
    steps: [
      '<b>Committee.</b> Choose 4–5 members, their stakes and the window each one runs. Write one line on why each member joins.',
      '<b>Windows.</b> List the release windows (domestic TV and streaming, overseas licences, music, merchandise, discs) with a start month and an expected revenue each.',
      '<b>Waterfall.</b> Take window fees first, recoup the budget, then split the profit by stake. Show what each member earns.',
      '<b>Downside.</b> Repeat the waterfall with revenue at half the plan. Who loses most?',
      '<b>Streaming tier.</b> For the domestic streaming window, estimate subscribers, ARPU and churn, and the lifetime revenue per subscriber.',
      '<b>Risks.</b> Name three risks (piracy, a rights conflict, a launch incident) and the control for each.',
      '<b>Pitch.</b> Write a five-line recommendation for the publisher\'s board.'
    ],
    starter: [
      '# Sky Harbor (fictional) · rights and revenue plan',
      'Budget: ¥___m · episodes: 12',
      '',
      '## Committee',
      '| Member | Stake % | Invests ¥m | Window |',
      '|---|---|---|---|',
      '',
      '## Windows (¥m)',
      '| Window | Starts (month) | Revenue | Fee 20% |',
      '|---|---|---|---|',
      '',
      '## Waterfall',
      'Revenue − fees = pool · pool − budget = profit · profit × stake',
      '',
      '## Downside (half revenue)',
      '',
      '## Risks and controls',
      '-',
      '',
      '## Recommendation'
    ].join('\n'),
    done: [
      'Stakes add up to 100% and every member has a reason to join',
      'The waterfall takes fees first, recoups the budget, then splits profit by stake',
      'A downside case at half revenue is shown next to the base case',
      'At least three risks each have a named control',
      'Every person, company and number is fictional'
    ],
    stretch: [
      'Add an overseas D2C pilot as an option and compare it with licensing over three years.',
      'Add a release-window timeline for a film version of the series.',
      'Write the same plan in Japanese for the committee meeting.'
    ]
  }
};
