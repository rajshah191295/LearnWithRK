/* Japanese Culture track — "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'uchi-soto': {
    quiz: [
      {
        q: 'What decides whether someone is <b>uchi</b> (inside) or <b>soto</b> (outside)?',
        o: [
          'How long you have known them',
          'A fixed list: family is always uchi, everyone else soto',
          'The situation: who you are talking to and which group you speak for',
          'Their age'
        ],
        a: 2,
        why: 'The line moves. Your team is uchi inside the company; with a client, your whole company, boss included, becomes uchi.'
      },
      {
        q: 'A client calls for your manager, Tanaka-buchou. Which answer fits business Japanese best?',
        o: [
          '田中部長はいらっしゃいません。',
          '田中はただいま席を外しております。',
          '田中さんは今いないよ。',
          '田中部長様は外出されています。'
        ],
        a: 1,
        why: 'To an outsider your boss is uchi: family name only, no title, and a humble form (おります).'
      },
      {
        q: 'Which word do you use for <b>your own</b> company when speaking to a client?',
        o: ['御社 onsha', '貴社 kisha', '弊社 heisha', 'お会社 okaisha'],
        a: 2,
        why: '弊社 (heisha) is humble, for your side. 御社 (spoken) and 貴社 (written) are for the client’s company.'
      },
      {
        q: 'Inside the company, talking to a teammate, how do you usually refer to your manager?',
        o: [
          'With the title, e.g. 田中部長',
          'Family name only, e.g. 田中',
          'By their first name',
          'With humble words, like a client call'
        ],
        a: 0,
        why: 'Inside the company the manager is above you, so the title shows respect. The title drops only when you speak to outsiders.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You work at a Japanese company. A visitor from a partner company arrives and asks you: “Is Section Manager Suzuki (鈴木課長) available?” Suzuki is your own manager and is out at lunch. What do you say, and why?',
      hint: 'Is the visitor uchi or soto? Then: does your manager keep the title? Which verb form, respect or humble?',
      solution: '# Model answer\n- The visitor is soto; Suzuki is uchi\n- Drop the title, use a humble form\n  鈴木はただいま外出しております\n  Suzuki wa tadaima gaishutsu shite orimasu\n  = “Suzuki is out at the moment.”\n- Offer help:\n  戻りましたらご連絡いたします\n  modorimashitara go-renraku itashimasu\n  = “I’ll contact you when Suzuki is back.”',
      lang: 'notes'
    }
  },

  'honne-tatemae': {
    quiz: [
      {
        q: 'What is <b>tatemae</b>?',
        o: [
          'A lie told to gain an advantage',
          'The public face or stance that fits the situation',
          'A person’s private diary',
          'A rule that only applies to managers'
        ],
        a: 1,
        why: 'Tatemae is the stance shown in public. Honne is the true feeling, often shared later in a safer setting.'
      },
      {
        q: 'At the end of a meeting a client says “<b>ちょっと難しいですね</b>” (chotto muzukashii desu ne). What does it most often mean?',
        o: [
          'They need a short break',
          'They want a harder challenge',
          'A polite “no”, or a serious problem',
          'They agree but need a signature'
        ],
        a: 2,
        why: '“That’s a bit difficult” is a common soft refusal. Context decides how strong it is, but it is rarely a yes.'
      },
      {
        q: 'Why is tatemae <b>not</b> usually seen as lying?',
        o: [
          'Because it is always written down',
          'Because both sides usually understand the code, and it protects harmony',
          'Because only foreigners use it',
          'Because it is used only with family'
        ],
        a: 1,
        why: 'It is a shared social code. People read the real meaning from context, so nobody is truly misled.'
      },
      {
        q: 'You get a vague “kentou shimasu” in a group meeting. What is a good next step?',
        o: [
          'Ask loudly for a clear yes or no right away',
          'Assume the deal is closed',
          'Thank them, agree a light follow-up, and talk with your contact one-to-one later',
          'Drop the client immediately'
        ],
        a: 2,
        why: 'Pushing in the room forces someone to lose face. A quiet follow-up gives space for the honne.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You suggested a new weekly report format to your team. Your senior colleague smiles and says “いいですね、前向きに検討しましょう” (ii desu ne, maemuki ni kentou shimashou). Two weeks pass and nothing changes. What do you do?',
      hint: 'Was that a yes? Where is it easier to share honne: in a meeting or one-to-one?',
      solution: '# Model answer\n- Treat it as tatemae: friendly, not a yes\n- Don’t raise it again in a big meeting\n- Ask one-to-one, over coffee:\n  何か気になる点はありますか？\n  nanika ki ni naru ten wa arimasu ka?\n  = “Is anything bothering you about it?”\n- Offer an easy option: a small trial',
      lang: 'notes'
    }
  },

  'reading-the-air': {
    quiz: [
      {
        q: 'What does <b>空気を読む</b> (kuuki wo yomu) mean?',
        o: [
          'To check the weather before a meeting',
          'To sense the mood and what is expected without being told',
          'To read a document aloud',
          'To speak first in a meeting'
        ],
        a: 1,
        why: 'Literally “read the air”: understanding the unspoken mood and expectations of a group.'
      },
      {
        q: 'A listener keeps saying “はい、はい” (hai, hai) while you explain. What does it usually show?',
        o: [
          'Full agreement with your plan',
          'Impatience',
          'That they are listening and following',
          'That they want you to stop'
        ],
        a: 2,
        why: 'Hai here is <b>aizuchi</b>, a listening sound. It shows attention, not agreement.'
      },
      {
        q: 'Which set of signals most likely points to “no”?',
        o: [
          'Detailed questions about price and dates',
          'Long silence, a trailing “sou desu ne…”, and a move to “next time”',
          'Taking notes and asking for the slides',
          'Proposing a follow-up meeting date'
        ],
        a: 1,
        why: 'Several soft signals together, plus no questions or next step, often mean a polite “no”.'
      },
      {
        q: 'After you give your price there is a long silence. What is a good response?',
        o: [
          'Quickly offer a big discount',
          'Repeat the price louder',
          'Let the silence be, then offer an easy option such as a revised proposal',
          'Leave the meeting'
        ],
        a: 2,
        why: 'Silence is often thinking time. Rushing to fill it can weaken your position; an easy way out keeps the relationship.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> In an online call you propose moving the project deadline earlier. Your Japanese counterparts go quiet; one says “そうですね…” and the senior person turns off their camera to “check something”. Then someone asks about lunch plans next week. What is happening, and how do you respond?',
      hint: 'Count the signals. Then think of a way to let them say no without losing face.',
      solution: '# Model answer\n- Signals: silence, trailing “sou desu ne…”,\n  senior says nothing, topic change\n- Together they often mean “not OK”\n- Don’t push for yes now\n- Offer an easy way out:\n  別の案もお送りしましょうか？\n  betsu no an mo o-okuri shimashou ka?\n  = “Shall I send another option too?”\n- Check later with your main contact 1:1',
      lang: 'notes'
    }
  },

  'keigo-in-practice': {
    quiz: [
      {
        q: 'Which level <b>raises</b> the other person by using special forms for their actions?',
        o: ['Casual', 'Teineigo', 'Sonkeigo', 'Kenjougo'],
        a: 2,
        why: 'Sonkeigo (尊敬語) is respectful language for the other person’s actions, e.g. いらっしゃる.'
      },
      {
        q: 'You tell a client “I will go tomorrow.” Which is right?',
        o: ['明日いらっしゃいます。', '明日参ります。', '明日行く。', '明日いらっしゃる。'],
        a: 1,
        why: '参ります (mairimasu) is the humble “go” for your own action. Never use いらっしゃる for yourself.'
      },
      {
        q: 'What is the safest default with an adult you have just met at work?',
        o: ['Casual plain form', 'Teineigo (desu / masu)', 'Only kenjougo', 'Silence'],
        a: 1,
        why: 'Teineigo is always polite. Add sonkeigo and kenjougo for clients, seniors and formal settings.'
      },
      {
        q: 'Speaking to a client about your own boss coming to their office, which fits?',
        o: [
          '田中部長がいらっしゃいます。',
          '田中が参ります。',
          '田中さんが来るよ。',
          '田中様が行かれます。'
        ],
        a: 1,
        why: 'Uchi/soto again: to a client your boss is on your side, so no title and a humble verb (参ります).'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your client, Mori, emails asking whether you will attend tomorrow’s meeting, and whether Mori’s director will need a parking space. Write two short polite sentences: (1) say you will attend, (2) ask if the director will come by car.',
      hint: 'Your action: humble (kenjougo). The director’s action: respect (sonkeigo). “Come” in sonkeigo is いらっしゃる.',
      solution: '# Model answer\n1. 明日の会議に参ります。\n   ashita no kaigi ni mairimasu.\n   = “I will come to tomorrow’s meeting.”\n2. 部長はお車でいらっしゃいますか？\n   buchou wa o-kuruma de irasshaimasu ka?\n   = “Will your director come by car?”\n- Me: humble · them: respect',
      lang: 'notes'
    }
  }
});
