/* Japanese Culture track — "Check yourself" quizzes and "What would you do?" scenarios for the Real world lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'meishi-meetings': {
    quiz: [
      {
        q: 'How do you hand over your <b>meishi</b> (business card)?',
        o: [
          'With one hand, text facing you so you can check it',
          'With both hands, text facing the other person',
          'Slide it across the table at the end of the meeting',
          'Put it on top of their card so they can compare'
        ],
        a: 1,
        why: 'Both hands and text facing them, so they can read it straight away. Many people also hold their card a little lower than the other person’s.'
      },
      {
        q: 'What should you do with the cards you receive <b>during</b> the meeting?',
        o: [
          'Put them in your pocket right away',
          'Write the meeting date on them so you remember',
          'Lay them on the table in seat order, the most senior card on your card case',
          'Hand them to your assistant'
        ],
        a: 2,
        why: 'Keeping them on the table in seat order helps you use the right names. Writing on a card or pocketing it at once can look disrespectful.'
      },
      {
        q: 'You are visiting a client. Where is the <b>kamiza</b> (上座) usually?',
        o: [
          'The seat nearest the door — for the visitors',
          'The seat farthest from the door — for guests and seniors',
          'Any seat; Japanese meetings have no seating order',
          'The seat at the whiteboard — for whoever presents'
        ],
        a: 1,
        why: 'Kamiza is the seat of honour, usually farthest from the entrance. As a guest, wait for the host to show you where to sit.'
      },
      {
        q: 'You introduce your boss, Ms. Kim, to the client. What do you say?',
        o: [
          '“Kochira wa buchō no Kim-san desu.”',
          '“Kochira wa buchō no Kim desu.”',
          '“Kim-sama desu.”',
          '“Kim-chan desu.”'
        ],
        a: 1,
        why: 'To people outside your company (soto), you do not add -san to your own colleagues (uchi), even your boss.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You arrive at Sakura Systems for a first meeting with your manager. Two people from Sakura come into the room: Mr. Tanaka (section manager) and Ms. Yamada. Describe the card exchange and the first words, step by step.',
      hint: 'Think about order (who goes first), how you hold the card, what you say, and what you do with the cards you receive.',
      solution: [
        '# Model answer',
        '1. Stand up when they come in. Wait for your manager.',
        '2. Seniors first: my manager and Mr. Tanaka exchange cards.',
        '3. Then me: card from my card case, both hands,',
        '   text facing Mr. Tanaka, a little lower than his card.',
        '   “はじめまして。ブルーブリッジのアレックスと申します。”',
        '   (hajimemashite. Burūburijji no Arekkusu to mōshimasu.)',
        '   “よろしくお願いいたします。” + a small bow',
        '4. Receive his card with both hands: “頂戴いたします。”',
        '   Read his name and title.',
        '5. Same with Ms. Yamada.',
        '6. Sit where the host shows me (kamiza, far from the door).',
        '7. Cards on the table in seat order, Mr. Tanaka’s on my case.',
        '8. At the end: cards into my case, stand, bow,',
        '   “本日はありがとうございました。”'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'horenso-nemawashi': {
    quiz: [
      {
        q: 'What do the three parts of <b>ho-ren-so</b> (報連相) stand for?',
        o: [
          'Honesty, respect, silence',
          'Report, inform, consult',
          'Hire, review, promote',
          'Hello, thanks, goodbye'
        ],
        a: 1,
        why: 'Houkoku (report), renraku (inform) and soudan (consult): the basic habit of keeping your team and boss up to date.'
      },
      {
        q: 'You find a problem that may delay your task by a week. With ho-ren-so in mind, what do you do?',
        o: [
          'Fix it quietly and mention it only if you are late',
          'Wait for the weekly meeting to raise it in front of everyone',
          'Tell your boss now, with the cause and options, and consult on what to do',
          'Ask a colleague to tell the boss for you'
        ],
        a: 2,
        why: 'Bad news early is the core of houkoku. Bringing options turns it into a soudan, so the boss can help decide.'
      },
      {
        q: 'What is <b>nemawashi</b> (根回し)?',
        o: [
          'A formal vote at the start of the meeting',
          'Talking to each stakeholder informally, one by one, before the decision meeting',
          'Writing the meeting minutes',
          'A team-building lunch'
        ],
        a: 1,
        why: 'The word comes from gardening — preparing the roots before moving a tree. Concerns are heard and the plan adjusted before the meeting.'
      },
      {
        q: 'Why does a meeting in a Japanese company often feel like it just <b>confirms</b> a decision?',
        o: [
          'Because nobody is allowed to speak',
          'Because the decision was largely agreed beforehand through nemawashi and ringi',
          'Because meetings are only for managers',
          'Because decisions are made by lottery'
        ],
        a: 1,
        why: 'Most discussion happens before the meeting. The meeting makes the agreement official and shares it.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You want your client team to switch to a new project tool. The decision meeting is in two weeks; Sales, IT and Finance will attend. Plan your approach.',
      hint: 'Who should hear about it before the meeting? What will each person worry about? How will you keep your own boss informed?',
      solution: [
        '# Model answer',
        '1. Soudan with my boss first: idea, cost, who must agree.',
        '2. Nemawashi, one by one (this week):',
        '   - Sales: will it slow down client work?',
        '   - IT: security and set-up effort',
        '   - Finance: cost and contract',
        '   Listen, note concerns, adjust the plan.',
        '3. Houkoku to my boss after each talk (short updates).',
        '4. Write the proposal / ringi-sho with the changes,',
        '   costs, risks and a trial plan.',
        '5. Send material a few days before the meeting.',
        '6. In the meeting: summarise, thank each team,',
        '   confirm the decision and next steps.',
        '7. Follow-up email with the decision (renraku).'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'email-phone': {
    quiz: [
      {
        q: 'Which is the usual <b>opening line</b> of a business email to a client?',
        o: [
          'もしもし (moshi moshi)',
          'いつもお世話になっております (itsumo osewa ni natte orimasu)',
          'おやすみなさい (oyasumi nasai)',
          'いただきます (itadakimasu)'
        ],
        a: 1,
        why: 'It is a set phrase used with people outside your company, roughly “thank you for your continued support”.'
      },
      {
        q: 'How do you usually address Mr. Tanaka at a client company in an email?',
        o: ['田中くん (Tanaka-kun)', '田中様 (Tanaka-sama)', '田中 (Tanaka)', '田中ちゃん (Tanaka-chan)'],
        a: 1,
        why: '様 sama is the standard, formal honorific in business writing.'
      },
      {
        q: 'Your office phone rings. How do you answer?',
        o: [
          '“Moshi moshi?”',
          '“Hai, Burūburijji de gozaimasu.” (Hello, Bluebridge speaking.)',
          '“Dare desu ka?” (Who is it?)',
          'Wait for the caller to speak first'
        ],
        a: 1,
        why: 'At work, answer with the company name. Moshi moshi is for private calls and sounds too casual here.'
      },
      {
        q: 'A client asks for your manager, Sato, who is out. Which sentence is correct?',
        o: [
          '佐藤さんは席を外していらっしゃいます。',
          '佐藤は席を外しております。',
          '佐藤様は席を外しております。',
          '佐藤くんはいません。'
        ],
        a: 1,
        why: 'Talking to someone outside the company, you refer to your own colleague without -san and use humble language (おります).'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> After a meeting, you need to send Ms. Suzuki at Sakura Systems the meeting slides and ask her to check them by Friday. Write the email using the standard frame (Japanese lines with an English gloss is fine).',
      hint: 'Recipient with 様, opening line, who you are, purpose first, a clear date with the weekday, closing, signature.',
      solution: [
        '件名: 打ち合わせ資料の送付',
        '',
        '株式会社サクラシステムズ',
        '鈴木様',
        '',
        'いつもお世話になっております。',
        'ブルーブリッジのアレックスです。',
        '',
        '本日はお時間をいただき、ありがとうございました。',
        '打ち合わせ資料をお送りします。',
        '金曜日までにご確認いただけますと幸いです。',
        '',
        'よろしくお願いいたします。',
        '',
        '――――――',
        'Alex Morgan(アレックス・モーガン)',
        'Bluebridge Ltd. 営業部',
        '(Thank you for your time today. Here are the slides —',
        ' could you check them by Friday?)'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'working-with-japanese-teams': {
    quiz: [
      {
        q: 'You ask “Any objections?” and the room is silent. What is the safest reading?',
        o: [
          'Everyone fully agrees',
          'Silence does not necessarily mean agreement — follow up with people',
          'They did not understand English at all',
          'The meeting is over and the decision is final'
        ],
        a: 1,
        why: 'People may be unsure or reluctant to disagree in front of the group. Ask by name, follow up 1:1, and confirm in writing.'
      },
      {
        q: 'The client says “<b>kentou shimasu</b>” (検討します) about your proposal. What does it often mean?',
        o: [
          'A definite yes',
          'They want a discount',
          'Often a polite “no” or “not now” — sometimes a real “we will think about it”',
          'They will sign tomorrow'
        ],
        a: 2,
        why: 'It can be genuine, but it is often a soft refusal. Ask what they need to decide and when you can follow up.'
      },
      {
        q: 'Why can decisions take longer in many Japanese teams?',
        o: [
          'People are not interested in the project',
          'Many people must agree first (consensus, nemawashi), but execution is then often fast',
          'Managers are always on holiday',
          'Decisions are only made at year end'
        ],
        a: 1,
        why: 'Time spent agreeing up front often means less rework and smoother execution later.'
      },
      {
        q: 'Your team invites you to a <b>nomikai</b> (after-work drinks), but you don’t drink alcohol. What is a good approach?',
        o: [
          'Never go — it is only for drinkers',
          'Go and drink anyway to fit in',
          'Join when you can and order a soft drink; it is fine to decline politely sometimes',
          'Ask them to cancel it'
        ],
        a: 2,
        why: 'Nomikai are usually optional and valued for informal talk. Soft drinks are normal; a polite refusal is accepted.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You proposed moving a release one week earlier. Your Japanese client said “ちょっと難しいですね… 検討します” and the meeting ended. A week later there is no reply. What do you do next?',
      hint: 'Read the soft “no”, avoid pushing in public, find out what is behind it, and offer options.',
      solution: [
        '# Model answer',
        '1. Read it as a probable “no” for now — not a yes.',
        '2. Don’t push in a group meeting.',
        '3. Ask my contact 1:1 (call or short email):',
        '   “What would make an earlier release possible?”',
        '   “Is there a part we could release first?”',
        '4. Offer options: partial release, more testing help,',
        '   or keep the original date.',
        '5. Short, polite email to follow up:',
        '   「先日のご提案の件、何かご懸念点があれば',
        '   お聞かせいただけますと幸いです。」',
        '   (If you have any concerns about the proposal,',
        '    I would be glad to hear them.)',
        '6. Accept the answer and confirm the plan in writing.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
