/* Japanese for Daily Life in Japan track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * All sentences are original; people, places and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dlj-first-weeks': {
    quiz: [
      { q: 'Priya moved into her flat on day 3. By when must she file the <b>転入届</b> (moving-in notice)?',
        o: ['Within 14 days of arriving in Japan', 'Within 14 days of moving in, so by day 17', 'Within 30 days of moving in', 'Any time before her first salary'], a: 1,
        why: 'The limit counts from the day you move in, not from landing: day 3 + 14 = day 17. She went on day 10, with 7 days to spare.' },
      { q: 'Why do most people open a bank account <b>after</b> the city hall visit?',
        o: ['Banks are closed in the first two weeks', 'City hall gives you the bank card', 'Banks usually want the registered address on your card', 'Salary must be paid in cash first'], a: 2,
        why: 'City hall writes the address on the residence card and creates the 住民票. Banks check that address, so city hall comes first.' },
      { q: 'What arrives by mail after you register your address?',
        o: ['Your 12-digit My Number', 'Your residence card, always', 'Your passport', 'Your bank PIN'], a: 0,
        why: 'The My Number is sent to your registered address. The residence card is usually given at major airports; it is mailed only if you entered elsewhere.' },
      { q: 'Your employer does not enroll you in health insurance. What do you do?',
        o: ['Nothing: insurance is optional', 'Buy travel insurance only', 'Wait until you are sick, then join', 'Join National Health Insurance at city hall'], a: 3,
        why: 'Everyone living in Japan must be insured. Without an employer plan, you join 国民健康保険 at city hall, usually on the same visit.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your friend Lucas lands at Narita on 1 March and moves into a share house on 4 March. Write his checklist for the first three weeks: the order of steps, the deadline for city hall, and what to bring to each step.',
      hint: 'Start from what each step needs: which step needs the card, which needs the address, which needs a bank account?',
      solution: [
        '# Lucas: first three weeks',
        '1 Mar  Airport: get the residence card',
        '4 Mar  Move in: now he has an address',
        'by 18 Mar  City hall: 転入届',
        '   bring: residence card + passport',
        '   same visit: 住民票, insurance, pension',
        '   (My Number arrives later by mail)',
        'next  Bank: card with address, phone no.',
        'next  Phone: card + bank account / credit card',
        '- Check the city office site for details'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'dlj-residence-card': {
    quiz: [
      { q: 'The card says 在留期間（満了日）3年 (2029年11月20日). From about when can you usually apply to renew?',
        o: ['Only after 20 November 2029', 'From about 20 August 2029', 'From 20 November 2028', 'Only in the last week'], a: 1,
        why: 'You can usually apply from about 3 months before expiry: 20 August 2029. After expiry is too late.' },
      { q: 'Which line tells an employer what work you may do?',
        o: ['住居地', '国籍・地域', '就労制限の有無', 'カード番号'], a: 2,
        why: '就労制限の有無 (work limits: yes or no) says which work the status allows. The back may add a 資格外活動許可.' },
      { q: 'Your card was issued at the airport. The address line is blank. What happens?',
        o: ['City hall writes your address on the back when you register', 'You write it yourself in pen', 'You must get a new card', 'The bank prints it'], a: 0,
        why: 'When you file the 転入届, the city hall clerk writes the address in the 住居地記載欄 on the back. Never write on it yourself.' },
      { q: 'A student’s card says 就労不可 on the front. What does that mean?',
        o: ['Work is allowed without limits', 'Only full-time work is allowed', 'Work is allowed after one year', 'No work, unless permission for other activity is given'], a: 3,
        why: '就労不可 means no work. A student may work part-time only with 資格外活動許可, shown on the back, within its hour limit.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new colleague shows you her card: status 技術・人文知識・国際業務, expiry 2027年6月30日, address line blank. Write three short notes for her: what the blank address means, when to start the renewal, and what she must carry.',
      hint: 'Think about who writes the address, the 3-month window, and the carry rule.',
      solution: [
        '# Notes for my colleague',
        '1. Blank address: register at city hall',
        '   within 14 days of moving in; they',
        '   write it on the back.',
        '2. Renewal: you can usually apply from',
        '   about 30 March 2027 (3 months before).',
        '3. Carry the card at all times.',
        '- Check the Immigration Services Agency site'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'dlj-city-hall': {
    quiz: [
      { q: 'How do you start politely at the counter when you want to file a moving-in notice?',
        o: ['転入届をください。', '転入届を出したいんですが。', '転入届を出せ。', '転入届はどこ？'], a: 1,
        why: '〜たいんですが states what you came for and softly invites help. ください sounds like asking for the form itself; the others are rude or abrupt.' },
      { q: 'The clerk says 「こちらにご記入ください。」 What should you do?',
        o: ['Wait in the queue again', 'Show your passport', 'Fill in the form here', 'Pay the fee'], a: 2,
        why: 'ご記入ください means “please fill in”. こちらに means “here”.' },
      { q: 'You want two copies of your residence record. Which is right?',
        o: ['住民票の写しを2通お願いします。', '住民票の写しを2枚人お願いします。', '住民票を2個ください。', '住民票の写しを2本お願いします。'], a: 0,
        why: '通 (tsū) counts documents. 個 is for small objects and 本 for long thin things, so they sound odd here.' },
      { q: 'Priya’s ticket is 043 and the board shows 041. What does that mean?',
        o: ['She missed her turn', 'Her number is next', 'She should take a new ticket', '041 is being served; 042 comes before her'], a: 3,
        why: 'The board shows the number being served now. 042 is called next, then 043. Numbers go up in order, so she keeps her ticket and listens.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> At window 3 the clerk asks 「前の住所はどちらですか。」 and you did not understand. Write the three things you say: ask to hear it again, ask what a word means, then answer that you came from abroad (国外, India).',
      hint: 'Use もう一度お願いします, 「〜」は何ですか, and a simple です sentence.',
      solution: [
        '# What I say',
        'すみません、もう一度お願いします。',
        '(sumimasen, mō ichido onegai shimasu)',
        '「前の住所」は何ですか。',
        '(“mae no jūsho” wa nan desu ka)',
        'インドです。国外から来ました。',
        '(Indo desu. kokugai kara kimashita)'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
