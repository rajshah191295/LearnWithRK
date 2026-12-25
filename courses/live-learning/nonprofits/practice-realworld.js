/* Non-profits & NGOs track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lessons. People, organisations, towns and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'crm-migration': {
    quiz: [
      { q: 'The audit finds 12,000 rows and 2,400 duplicates. How many unique people remain?',
        o: ['14,400', '9,600', '12,000', '8,000'], a: 1,
        why: '12,000 − 2,400 = 9,600 people, each with one record in the CRM.' },
      { q: '1,600 people have no record of consent to email. What should the project do with them?',
        o: ['Email them once to ask', 'Delete them', 'Keep them, flag them, and send no emails until they agree', 'Move them to a private spreadsheet'], a: 2,
        why: 'Keep the record (gifts still matter for receipts and accounts), but do not email without consent.' },
      { q: 'The sheets total ¥41.8M of gifts; accounting says ¥41.2M. What did the check find?',
        o: ['¥0.6M of gifts counted twice', 'A fraud of ¥41.2M', 'Accounting is always wrong', 'Nothing; the gap is normal'], a: 0,
        why: 'The same gifts appeared in two sheets. After removing ¥0.6M of duplicates, CRM and accounting match.' },
      { q: 'Why make the old spreadsheets read-only at go-live?',
        o: ['To save disk space', 'To stop staff from learning the CRM', 'Because the law requires it', 'So there is one source of truth and nobody keeps a private copy'], a: 3,
        why: 'If staff can still edit the sheets, data splits again within weeks.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have one hour in week 1 with Hikari Food Bank’s director. Write five discovery questions you would ask.',
      hint: 'Ask about problems, processes, data, people and what success looks like.',
      solution: '1) What goes wrong today, and what does it cost you (time, donors, trust)? 2) Walk me through what happens from a gift arriving to the thank-you being sent. 3) Where does donor, volunteer and partner data live, and who updates it? 4) How do you record consent for email and post? 5) In six months, what would tell you this project worked, and what is that number today?',
      lang: 'notes'
    }
  },
  'japan-nonprofits': {
    quiz: [
      { q: 'Who approves (認証) an NPO法人 and receives its yearly reports?',
        o: ['The national tax agency', 'The prefecture or designated city', 'The local chamber of commerce', 'No one; it needs only registration'], a: 1,
        why: 'The competent authority (所轄庁) for an NPO法人 is the prefecture or the designated city.' },
      { q: 'Which form can be set up by registration alone, with no approval?',
        o: ['公益財団法人', '認定NPO法人', '一般社団法人', '社会福祉法人'], a: 2,
        why: 'General incorporated associations and foundations are founded by registration. Public-interest status needs a separate approval.' },
      { q: 'Why might an NPO法人 aim to become a 認定NPO法人?',
        o: ['So donors can claim a tax benefit for their gifts', 'To stop filing yearly reports', 'To pay its board members', 'To become a company'], a: 0,
        why: 'Certification shows public support and good management, and gifts to it carry a tax benefit for donors.' },
      { q: 'Sakura Study Club needs to sign a lease and a city contract. What is the main reason to take a legal form?',
        o: ['To pay less rent', 'To avoid all reporting', 'To get volunteers', 'To sign contracts in the organisation’s own name, not a volunteer’s'], a: 3,
        why: 'A legal form gives the group legal personality, so contracts, bank accounts and liabilities sit with the organisation.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An overseas foundation wants to fund a Japanese non-profit and asks how to check it. Write a 4–5 point checklist.',
      hint: 'Think about legal form, public documents, governance and results.',
      solution: '1) Check its legal form and status (for example NPO法人, 認定NPO法人 or 公益財団法人) and its competent authority. 2) Read its public yearly reports and accounts for the last few years. 3) Look at the board, conflicts of interest and who signs off the accounts. 4) Ask for results: outputs, outcomes and how they are measured. 5) Ask how it protects personal data and handles safeguarding, then agree reporting in writing.',
      lang: 'notes'
    }
  },
  'emergency-appeal': {
    quiz: [
      { q: 'The appeal needed ¥30M and raised ¥45M. How much is above the need?',
        o: ['¥15M', '¥45M', '¥75M', '¥30M'], a: 0,
        why: '¥45M − ¥30M = ¥15M. What may happen to it depends on the wording of the appeal.' },
      { q: 'Why did Komorebi choose Wording B (“if we raise more than needed, we will use it for other emergencies”)?',
        o: ['It raises more money', 'So the surplus can be used without asking every donor again', 'The law requires those exact words', 'To avoid reporting back'], a: 1,
        why: 'Money given to a specific appeal is tied to it. A surplus clause, stated up front, lets donors know and lets the charity keep its promise.' },
      { q: 'The donation form slows down under TV traffic. What is the best quick fix?',
        o: ['Ask donors to come back next week', 'Turn off the website', 'Switch to the payment provider’s hosted page and refund double payments', 'Take card numbers by email'], a: 2,
        why: 'A hosted page is built for peaks and keeps card data off your servers. Never collect card numbers by email.' },
      { q: '7,200 of 9,000 gifts came from first-time donors. What should happen next?',
        o: ['Nothing; disaster donors never give again', 'Add them all to monthly giving automatically', 'Sell the list to another charity', 'Thank them fast, report back at day 30 and invite them gently to stay'], a: 3,
        why: 'Most disaster donors give once unless someone welcomes them. A thank-you and a report back build the trust for a second gift.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short appeal text (3–4 sentences) for a fictional earthquake response, with a target and a surplus rule.',
      hint: 'Say what happened, what the money pays for, the target, and what happens if you raise more.',
      solution: 'An earthquake has damaged homes in Kawanoe (fictional), and our team there is helping 80 families with food, water and safe places for children to play and study. We need ¥20M for the next three months. Every gift goes to this response; if we raise more than we need, we will use the rest for long-term recovery in Kawanoe or for other emergencies. We will report back on how every yen was used.',
      lang: 'notes'
    }
  }
});
