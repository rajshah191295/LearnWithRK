/* English for Japanese Speakers track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * All sentences are original; names and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'be-katakana': {
    quiz: [
      { q: 'You live in a normal flat in a shared building. What do you say to a colleague in London?', o: ['I live in a mansion.', 'I live in a flat near the station.', 'I live in a mansion room.', 'I live in a condominium house.'], a: 1,
        why: 'In English a <b>mansion</b> is a very large, expensive house. A home in a shared building is a <b>flat</b> (UK) or an <b>apartment</b> (US).' },
      { q: 'A customer is angry about a late delivery. How do you report it?', o: ['We got a claim from the customer.', 'The customer made a claim call.', 'The customer is claiming.', 'We got a complaint from the customer.'], a: 3,
        why: 'An unhappy customer makes a <b>complaint</b>. A <b>claim</b> is saying something is true, or asking for money, e.g. from insurance.' },
      { q: 'Which katakana word is also normal English with the same meaning?', o: ['スケジュール (schedule)', 'スキルアップ (skill up)', 'コンセント (consent)', 'アポ (apo)'], a: 0,
        why: '<b>Schedule</b> is real English. “Skill up” is not an English phrase, <b>consent</b> means permission, and “apo” is a Japan-only short form of appointment.' },
      { q: 'You are not sure if a katakana word is real English. What is the safest move?', o: ['Use it and add “in Japanese English” after it.', 'Spell it slowly in katakana sounds.', 'Describe the idea in plain words.', 'Avoid the topic.'], a: 2,
        why: 'A plain description (“I want to improve my English skills”) is always understood. Spelling a wasei-eigo word slowly does not make it English.' }
    ],
    tryit: {
      task: '<b>Fix the katakana English.</b> Rewrite these lines for an overseas teammate: (1) “I will take an apo with the client.” (2) “My note PC is broken, so I need a new one.” (3) “This year I want to skill up.” (4) “Our office had a reform last month.”',
      hint: 'Find the word that only exists in Japan. Replace it with the full English word, or describe what you mean.',
      solution: [
        '# Model answer',
        '1. I will make an appointment with the client.',
        '2. My laptop is broken, so I need a new one.',
        '3. This year I want to improve my skills.',
        '   (or: learn new skills / get better at …)',
        '4. Our office was renovated last month.',
        '   (reform = change a law or system)'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'be-sounds': {
    quiz: [
      { q: 'How many beats (syllables) does the English word <b>desk</b> have?', o: ['Three: de-su-ku', 'Two: des-ku', 'One: desk', 'Four: de-e-su-ku'], a: 2,
        why: '<b>desk</b> is one syllable. デスク has three morae because Japanese adds the vowel u after s and k.' },
      { q: 'In the lesson, five words had 22 katakana beats. How many English beats did they have?', o: ['7', '10', '15', '22'], a: 0,
        why: 'desk, strike, test (1 each) + deadline, schedule (2 each) = <b>7</b>. The 10 is the number of added vowels.' },
      { q: 'Which syllable is stressed in <b>develop</b>?', o: ['DE-vel-op', 'de-VEL-op', 'de-vel-OP', 'All three the same'], a: 1,
        why: 'English stresses one syllable per word: de-<b>VEL</b>-op. Saying all syllables with the same weight makes the word harder to recognise.' },
      { q: 'You must give a server name with an L and an R on a call. What works best?', o: ['Say it louder.', 'Say it in katakana.', 'Skip it and hope they find it.', 'Spell it with code words (L as in Lima) and paste it in the chat.'], a: 3,
        why: 'Code words and a written copy remove the r/l problem completely. Volume does not fix a sound the listener cannot tell apart.' }
    ],
    tryit: {
      task: '<b>Count and mark.</b> For each word, write the katakana form, count the katakana beats and the English syllables, and mark the stressed syllable: <b>meeting</b>, <b>release</b>, <b>project</b> (the noun), <b>update</b> (the noun).',
      hint: 'A katakana beat is one kana (small ッ and ー count too). An English syllable has one vowel sound. Nouns of two syllables often stress the first one.',
      solution: [
        '# Model answer',
        'meeting  ミーティング 5 beats · 2 syllables · MEET-ing',
        'release  リリース     4 beats · 2 syllables · re-LEASE',
        'project  プロジェクト 5 beats · 2 syllables · PROJ-ect (noun)',
        'update   アップデート 6 beats · 2 syllables · UP-date (noun)',
        '',
        'English always has fewer beats: drop the added vowels.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'be-polite': {
    quiz: [
      { q: 'Which request is the safe default with a client?', o: ['Send me the file.', 'Please send me the file.', 'Could you send me the file by Friday?', 'You must send me the file.'], a: 2,
        why: '<b>Could you …?</b> is a polite question, and the date makes it clear. “Please” + a command is still an instruction.' },
      { q: 'You ask, “Would you mind checking this today?” Your colleague says, “Not at all.” What does that mean?', o: ['No, I won’t do it.', 'Yes, I’ll do it.', 'I don’t understand.', 'Maybe later.'], a: 1,
        why: '<b>Mind</b> means “object to”. “Not at all” = “I don’t object”, so <b>yes</b>, they will do it.' },
      { q: 'Which form is correct after <b>Would you mind</b>?', o: ['Would you mind to send it?', 'Would you mind send it?', 'Would you mind sent it?', 'Would you mind sending it?'], a: 3,
        why: '<b>mind</b> takes the -ing form: Would you mind <b>sending</b> it?' },
      { q: 'You end an email with a request. Which line fits best for よろしくお願いします?', o: ['Thanks in advance.', 'Please be kind to me.', 'I humbly request.', 'Please treat me well.'], a: 0,
        why: 'There is no word-for-word match. After a request, <b>Thanks in advance</b> or <b>Thank you for your help</b> do the job.' }
    ],
    tryit: {
      task: '<b>Make it polite.</b> Rewrite each message for the person named: (1) To your manager: “Review my PR.” (2) To a client: “Send the test data.” (3) To a teammate in another team, a big favour: “Help me with the demo on Saturday.” (4) Leaving the office: お疲れ様です.',
      hint: 'Pick Can / Could / Would you mind by the listener and the size of the ask. Add a reason or a date. For お疲れ様です, think about what you really mean when you leave.',
      solution: [
        '# Model answer',
        '1. Could you review my pull request today?',
        '   It blocks the release.',
        '2. Could you send us the test data by Thursday?',
        '3. Would you mind helping me with the demo',
        '   on Saturday? I know it’s your day off.',
        '4. Thanks for today. See you tomorrow!'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
