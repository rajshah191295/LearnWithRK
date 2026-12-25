/* Digital Health & Telemedicine track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. General education, not medical or legal advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Online consultation', 'オンライン診療 onrain shinryō · a doctor diagnoses or treats by video'],
        ['Online medication guidance', 'オンライン服薬指導 · a pharmacist explains medicines by video'],
        ['Electronic prescription', '電子処方箋 denshi shohōsen · a prescription issued as data in a central service'],
        ['Remote patient monitoring', '遠隔モニタリング · home readings reviewed by a care team'],
        ['Personal health record (PHR)', 'PHR · the patient’s own collection of health data'],
        ['Software as a medical device', 'プログラム医療機器 · software with a medical purpose'],
        ['Digital therapeutics', 'デジタル治療 / 治療用アプリ · software that treats, with evidence'],
        ['Special care-required personal information', '要配慮個人情報 · sensitive data such as health, under APPI'],
        ['National fee schedule', '診療報酬 shinryō hōshū · what covered care pays, revised every two years'],
        ['Health insurance society', '健康保険組合 kenkō hoken kumiai · employer insurer that also funds prevention']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like)',
      rows: [
        ['LTV vs CAC', 'price × months stayed vs cost to win one paying user · LTV well above CAC, often 3× or more'],
        ['Activation', 'finished onboarding ÷ downloads · high, and rising after onboarding changes'],
        ['Retention (day N)', 'active on day N ÷ started · a curve that flattens, not one that falls to zero'],
        ['Visits held', 'held online visits ÷ booked · above 90%; know every cause of failure'],
        ['No-show rate', 'missed ÷ booked visits · lower online than in person'],
        ['Actionable alerts', 'alerts needing action ÷ all alerts · high enough that staff trust them'],
        ['Data adherence', 'readings received ÷ expected · high; follow up on silent patients'],
        ['Sensitivity / precision', 'caught ÷ true cases · right flags ÷ all flags · few misses, a workload staff can handle']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['EHR / electronic medical record', 'the clinic’s record of each patient · notes, diagnoses, orders, summaries'],
        ['Booking and video platform', 'slots, reminders, virtual waiting room, the call · visit status, times'],
        ['e-Prescription service', 'central store of prescriptions and dispensing records · drugs, doses, days'],
        ['Pharmacy system', 'dispensing, stock, guidance records · what was actually given'],
        ['RPM platform and rules engine', 'device readings, per-patient thresholds, alerts · time, device ID, value'],
        ['Patient app / PHR', 'the patient’s view: diary, readings, results · consent settings'],
        ['Identity and consent service', 'logins, roles, consent choices · access log for every record opened'],
        ['Analytics warehouse', 'pseudonymised data for KPIs and research · cohorts, outcomes']
      ]
    },
    {
      h: 'Rules to check (general education)',
      rows: [
        ['Medical practice', 'the doctor decides if online care suits the patient; plan the switch to in person'],
        ['Medical devices', 'intended use decides; a new claim can make software a regulated device'],
        ['Health data', 'consent, minimum data, role-based access, logs, breach reporting'],
        ['Japan', 'national guideline for online consultations · APPI · security guidelines for medical information'],
        ['Abroad', 'EU GDPR special category · US HIPAA for providers, insurers and partners · ask an expert']
      ]
    },
    {
      h: 'Japan market notes',
      rows: [
        ['Ageing', 'about 3 in 10 people are 65 or older · design for older users and families'],
        ['Insurance', 'public insurance for everyone · patients usually pay 10–30% at the counter'],
        ['Building blocks', 'My Number card as insurance card · e-prescriptions since 2023 · online pharmacists'],
        ['Payers', 'fee schedule for covered care · insurance societies for prevention · some apps covered']
      ]
    }
  ],
  project: {
    title: 'Plan an Online Follow-up Service for a Fictional Clinic',
    intro: 'You advise “Asahi Clinic” (fictional), one internal-medicine clinic that wants online follow-ups for stable patients. Using the figures below, you will size the need, design the visit chain, set KPIs, check the rules and plan a pilot, the way a digital health consultant would.',
    steps: [
      '<b>Size the need.</b> How many chronic patients live far away, and what monthly target for online follow-ups is realistic?',
      '<b>Design the chain.</b> List each step from booking to medicine at home, with its owner and a fallback if it fails.',
      '<b>Check the money.</b> Compute the yearly software cost and how many online visits a month cover it at the given margin.',
      '<b>Set the KPIs.</b> Pick four: visits held, no-shows, patient time saved, and one safety measure. Give a target for each.',
      '<b>Check the rules.</b> For each feature (booking, video, chat, sharing results with family), answer practice, device and data.',
      '<b>Plan the pilot.</b> Who joins, for how long, what is measured, and the go/no-go rule.'
    ],
    starter: [
      '# Asahi Clinic (fictional)',
      '3 doctors · 2,400 chronic patients visit every month',
      '25% live more than 30 minutes away',
      'In-person no-shows: 12%',
      'Video platform: ¥60,000 a month',
      'Clinic margin per online follow-up after costs: ¥1,500',
      'Patient time per visit: 110 minutes in person, 25 online',
      'Features planned: booking, video visit, chat after the visit, share results with a family member'
    ].join('\n'),
    lang: 'notes',
    done: [
      'Far-away patients = 600, with a stated target (e.g. 300 online follow-ups a month) and the reason.',
      'Software cost = ¥720,000 a year; break-even = ¥60,000 ÷ ¥1,500 = 40 online visits a month.',
      'A visit chain of at least six steps, each with an owner and a fallback.',
      'Four KPIs with targets, including patient time saved (85 minutes a visit) and one safety measure.',
      'A feature table answering practice, device and data, with consent for family sharing.',
      'A pilot plan with length, participants, measures and a go/no-go rule.'
    ],
    stretch: [
      'Add a remote-monitoring option for 50 heart-failure patients and estimate the nurse hours it needs.',
      'Write the outage fallback for the clinic: who calls patients, and who cannot wait.',
      'Write the plan’s summary in Japanese for the clinic director (オンライン診療, 電子処方箋 where they fit).'
    ]
  }
};
