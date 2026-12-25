/* Industry Regulations Overview track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * People, companies and figures are fictional examples. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-regulation': {
    quiz: [
      { q: 'In the lesson, KumoCart’s data takes four hops. What does each hop mean for the team?',
        o: ['Only the database hop matters, because that is where data is stored', 'Each hop is a place where a rule applies and may need a feature', 'Hops only matter if data leaves Japan', 'Rules apply only to the sign-up form, where data is collected'], a: 1,
        why: 'Collecting, storing, analysing and sharing each bring their own rules: purpose, security, deletion and contracts.' },
      { q: 'Which pair is correct?',
        o: ['PCI DSS is an EU law; GDPR is a card standard', 'ISO 27001 is a Japanese law; APPI is a framework you choose', 'GDPR is a law; PCI DSS is an industry standard accepted by contract', 'HIPAA is a voluntary certificate; SOC 2 is a US law'], a: 2,
        why: 'GDPR (EU), APPI (Japan) and HIPAA (US health) are laws. PCI DSS binds through card contracts. ISO 27001 and SOC 2 are frameworks you choose to prove trust.' },
      { q: 'In the lesson’s example figures, how many times more does the missed rule cost after launch than in design?',
        o: ['4 times', '5 times', '10 times', '20 times'], a: 3,
        why: '1 person-day in design against 20 after launch: 20 times. The exact figures vary, but late fixes always cost more.' },
      { q: 'What does “privacy by design” mean?',
        o: ['Plan data protection into the system from the start', 'Hire a lawyer to review the finished product', 'Add a privacy policy page before launch', 'Encrypt everything and skip the other rules'], a: 0,
        why: 'Protection is part of the design and the backlog, not a patch or a page added at the end.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team is adding a “refer a friend” feature: a customer types a friend’s name and email, and KumoCart sends the friend a coupon through MailHop. List each hop the friend’s data takes, and one rule-driven requirement for each hop.',
      hint: 'Follow the data: who enters it, where it is stored, who sends the email, how long it is kept. The friend never signed up.',
      solution: '# Model answer\n- Form: say why we ask for the friend’s email; use it only for this one invite\n- Database: store it protected, with limited access\n- MailHop: share under a processor contract; one email only, no marketing list\n- Retention: delete the friend’s email if they do not sign up within a set time (e.g. 30 days)\n- Check with the privacy team: the friend has not agreed to anything',
      lang: 'notes'
    }
  },

  'personal-data': {
    quiz: [
      { q: 'Which field from record #1042 is a direct identifier?',
        o: ['Order total ¥8,400', 'Device ID a9f3-77c1', 'Email yui@example.jp', 'Postcode 150-0001'], a: 2,
        why: 'An email address points to one person on its own. The others identify only together with other data.' },
      { q: 'KumoCart replaces names with IDs like user_7f3a and keeps the key in a vault. What is the result?',
        o: ['Anonymous data, outside the law', 'Pseudonymised data, still personal data', 'Special category data', 'Public data that anyone may use'], a: 1,
        why: 'The key can re-link the ID to the person, so it is still personal data, even if safer to use.' },
      { q: 'Which is special (sensitive) data under both GDPR and APPI?',
        o: ['A home address', 'A purchase history', 'A phone number', 'A medical condition such as an allergy'], a: 3,
        why: 'Health data is a GDPR special category and APPI special care-required info. Addresses and orders are personal data, but not special.' },
      { q: 'KumoCart decides to send newsletters and MailHop sends them on its orders. Who is the controller?',
        o: ['KumoCart', 'MailHop', 'Both equally, always', 'The customer'], a: 0,
        why: 'The controller decides why and how data is used. MailHop acts on instructions, so it is a processor.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A support ticket table has: ticket_id, customer_email, ip_address, created_at, category, free_text, agent_name. Tag each column as direct, indirect, special risk or not personal, and say what you would change.',
      hint: 'Free text is where people type anything, including health details. Agents are people too.',
      solution: '# Model answer\n- customer_email: direct\n- agent_name: direct (staff are people too)\n- ip_address, ticket_id, created_at: indirect (linked to a person)\n- category: indirect when linked to the ticket\n- free_text: special risk: customers may write health or other sensitive details\n- Change: warn in the form, mask or limit access to free_text, set a retention period',
      lang: 'notes'
    }
  },

  'consent': {
    quiz: [
      { q: 'Which design gives valid consent for marketing emails?',
        o: ['A pre-ticked box the person can untick', 'An unticked box the person ticks, with a plain description', '“By using this site you agree to marketing”', 'One box for terms of service and marketing together'], a: 1,
        why: 'Consent needs a clear action by the person, for a specific purpose, in plain words. Pre-ticked, implied or bundled consent is not valid.' },
      { q: 'What should KumoCart record as proof of consent?',
        o: ['Only a yes/no flag', 'The customer’s password', 'Who, when, which text version they saw, and how', 'Nothing: consent cannot be proved'], a: 2,
        why: 'The controller must be able to show the person consented. Who, when, what they saw and how makes that possible.' },
      { q: 'Does KumoCart need consent to use the shipping address to deliver an order?',
        o: ['Yes, always, for every use of data', 'No: it is needed to perform the contract', 'Only if the customer lives in the EU', 'Only for addresses outside Japan'], a: 1,
        why: 'Delivering the order needs the address, so contract is the basis. Consent fits only when people can really say no.' },
      { q: 'Yui withdraws consent for offers. What must happen?',
        o: ['Stop that use everywhere, including at the email vendor', 'Keep sending until the current campaign ends', 'Ask Yui to send a signed letter', 'Delete the whole customer account'], a: 0,
        why: 'Withdrawal must be as easy as giving consent, and the use stops in every system, vendors included. The account itself stays.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Marketing wants one checkbox at sign-up: “I agree to the Terms, to receive offers, and to share my data with partners.” It is pre-ticked to “get more sign-ups”. Redesign the screen and the data you store.',
      hint: 'How many purposes are in that one box? Which of them is needed for the service at all?',
      solution: '# Model answer\n- Terms: accept to use the service (no marketing in it)\n- Box 1 (unticked): “Email me offers about once a week”\n- Box 2 (unticked): “Share my purchases with these partner brands: …”\n- Equal buttons, plain words, link to change choices in Settings\n- Store: user ID, each choice, timestamp (UTC), text version, channel\n- Withdrawal: one click in Settings, pushed to MailHop and partners',
      lang: 'notes'
    }
  },

  'data-subject-rights': {
    quiz: [
      { q: 'Under GDPR, how long does KumoCart have to answer Yui’s access request?',
        o: ['7 days', 'Without undue delay, within one month (extendable in set cases)', '90 days, always', 'There is no deadline'], a: 1,
        why: 'One month is the rule; it can be extended by two more months for complex or many requests, telling the person why.' },
      { q: 'What is the first step when a request arrives?',
        o: ['Delete everything at once', 'Email all the data to the address in the request', 'Check that the requester really is the person', 'Ask for a copy of their passport in every case'], a: 2,
        why: 'Verify identity so data does not go to the wrong person, but ask only for what you need: not always a passport.' },
      { q: 'Yui asks for erasure. KumoCart deletes data in its database. What is still missing?',
        o: ['Vendors, CRM and other copies such as backups', 'Nothing: the database is enough', 'A new consent form', 'A report to the police'], a: 0,
        why: 'Deletion must reach every system and processor. Backups usually expire on their normal cycle and must not be restored without re-deleting.' },
      { q: 'Why may KumoCart keep Yui’s invoices after an erasure request?',
        o: ['Because invoices are not personal data', 'Because the customer cannot ask for invoices', 'Because invoices are anonymous', 'Because a law, such as tax law, requires keeping them'], a: 3,
        why: 'Erasure has limits when a legal obligation requires keeping data. Tell the person what was kept and why.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You get your first access request by email. KumoCart has data in an app database, a CRM, MailHop, a data warehouse and backups. Write the steps and the timeline you would follow.',
      hint: 'Start the clock on the day it arrives. Who checks identity? How do you find data in five places?',
      solution: '# Model answer\n- Day 0: log the request, set the due date (one month)\n- Day 1–5: verify identity with data we already hold\n- Day 5–15: search every system by customer ID\n- Day 15–22: build the copy: data, purposes, recipients, retention\n- Before the due date: send securely; log what was sent\n- Afterwards: write a “find my data” script for next time',
      lang: 'notes'
    }
  }
});
