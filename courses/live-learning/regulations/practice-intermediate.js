/* Industry Regulations Overview track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * People, companies and figures are fictional examples. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gdpr-essentials': {
    quiz: [
      { q: 'KumoCart is based only in Tokyo and ships orders to customers in Berlin. Does GDPR apply to that processing?',
        o: ['No: only EU companies must follow GDPR', 'Only if KumoCart opens an EU office', 'Yes: it offers goods to people in the EU', 'Only for customers who are EU citizens living in Japan'], a: 2,
        why: 'GDPR reaches organisations outside the EU that offer goods or services to, or monitor, people in the EU.' },
      { q: 'Which lawful basis fits keeping invoices for the tax office?',
        o: ['Consent', 'Legal obligation', 'Legitimate interests', 'Vital interests'], a: 1,
        why: 'A law requires the invoices to be kept, so the basis is legal obligation. Consent would make no sense: the customer cannot refuse it.' },
      { q: 'For a group with €800M worldwide turnover, what is the upper-tier GDPR fine cap?',
        o: ['€20M', '€8M', '€80M', '€32M'], a: 3,
        why: '4% of €800M is €32M, which is higher than €20M, and the cap is whichever is higher.' },
      { q: 'Which principle says “collect only what you need for the purpose”?',
        o: ['Data minimisation', 'Accuracy', 'Accountability', 'Integrity and confidentiality'], a: 0,
        why: 'Data minimisation: adequate, relevant and limited to what is necessary. Fewer fields also mean less to protect and delete.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> KumoCart plans four new uses of customer data: (1) send delivery updates by SMS, (2) build a fraud score from order patterns, (3) send birthday coupons, (4) share order history with a research university. Pick a likely lawful basis for each and one thing to check.',
      hint: 'Ask for each: is it needed for the order? Is there a law? Could the customer reasonably say no? Is it high risk?',
      solution: '# Model answer\n- SMS delivery updates: contract; check people know the number is used for this\n- Fraud score: legitimate interests; do a balancing test, maybe a DPIA\n- Birthday coupons: consent; unticked box, easy opt-out\n- Research sharing: likely consent or another basis; ask legal, consider anonymising first\n- All: add each to the records of processing',
      lang: 'notes'
    }
  },

  'appi-essentials': {
    quiz: [
      { q: 'Who enforces Japan’s APPI?',
        o: ['The Japan Fair Trade Commission', 'The Ministry of Justice courts only', 'Each prefecture separately', 'The Personal Information Protection Commission (PPC)'], a: 3,
        why: 'The PPC (個人情報保護委員会) is the regulator: it receives breach reports, issues guidelines and can give orders.' },
      { q: 'KumoCart gives addresses to SokuBin only to deliver its own orders. Under APPI this is…',
        o: ['Outsourcing (委託): not a third party, but KumoCart must supervise SokuBin', 'Third-party provision that always needs consent', 'Joint use that must be announced in a newspaper', 'Not allowed at all'], a: 0,
        why: 'Handing data to a contractor to do your own work is outsourcing. The contractor is not a third party, and you must supervise it.' },
      { q: 'A breach exposes 1,240 customers’ records. Why must KumoCart report it to the PPC?',
        o: ['Every breach of any size must always be reported', 'It affects more than 1,000 people', 'Because the records were in English', 'Only because the customers asked'], a: 1,
        why: 'More than 1,000 people is one of the conditions for a mandatory report (others include special care-required data, risk of financial damage and possible wrongful purpose).' },
      { q: 'What must KumoCart do before obtaining a customer’s medical history?',
        o: ['Nothing, if it is in the privacy policy', 'Tell the PPC', 'Get the person’s consent', 'Encrypt it, which replaces consent'], a: 2,
        why: 'Medical history is special care-required information (要配慮個人情報). In general, obtaining it needs prior consent.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> KumoCart wants to (a) use a US email service to send receipts, (b) share purchase lists with a partner brand for its own ads, (c) start asking for allergies for food gifts. For each, write the APPI point to check.',
      hint: 'Is the partner doing KumoCart’s work, or its own? Is the data special care-required? Is anyone abroad?',
      solution: '# Model answer\n- (a) US email service: outsourcing abroad; check the foreign transfer rules (consent with country info, or an equivalent system at the vendor), and supervise it\n- (b) Partner brand: third-party provision for its own use; get prior consent\n- (c) Allergies: health-related, likely special care-required; get consent before collecting, update the purpose of use\n- All: update the published purpose of use and the vendor register',
      lang: 'notes'
    }
  },

  'hipaa-essentials': {
    quiz: [
      { q: 'CloudChart stores patient records for Hoshi Clinic US. What does HIPAA require before data moves?',
        o: ['A business associate agreement (BAA)', 'A patient vote', 'Nothing: cloud vendors are exempt', 'A PCI DSS report'], a: 0,
        why: 'A vendor handling PHI for a covered entity is a business associate. A BAA sets out how it must protect the data.' },
      { q: 'Which of these is PHI at the clinic?',
        o: ['The clinic’s average wait time', 'The number of beds', 'A patient ID with an appointment date', 'The clinic’s opening hours'], a: 2,
        why: 'Health-related information linked to an identifier is PHI. Aggregate figures with no identifiers are not.' },
      { q: 'A stolen laptop exposes 620 patients in one state. Who must be told?',
        o: ['Only the patients, within a year', 'The patients, HHS and prominent local media', 'Only the clinic’s insurer', 'Nobody, if the laptop is found later'], a: 1,
        why: 'People must hear no later than 60 days after discovery; with 500 or more in a state or jurisdiction, HHS and the media must be told as well.' },
      { q: 'StepJoy is a consumer step-counter app with no ties to clinics or health plans. Is it usually under HIPAA?',
        o: ['Yes, all health data is under HIPAA', 'Yes, if it has more than 500 users', 'Only on weekends', 'Usually not, though other laws may apply'], a: 3,
        why: 'HIPAA covers covered entities and their business associates. A direct-to-consumer app is usually outside it, but consumer protection and state laws can still apply.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshi Clinic US wants a chatbot vendor to answer patient questions using appointment data. List what you would check under HIPAA before launch.',
      hint: 'Think: role of the vendor, the contract, which data the bot really needs, and the three safeguard types.',
      solution: '# Model answer\n- Vendor role: business associate; sign a BAA first\n- Minimum necessary: only appointment times, no diagnoses\n- Technical: access control, encryption, audit logs of what the bot reads\n- Administrative: risk analysis update, staff training\n- Breach plan covers the vendor; it must tell the clinic quickly',
      lang: 'notes'
    }
  },

  'pci-dss-essentials': {
    quiz: [
      { q: 'What is PCI DSS?',
        o: ['A Japanese law on card payments', 'An EU regulation for banks', 'An industry standard enforced through card contracts', 'A voluntary ISO certificate'], a: 2,
        why: 'It comes from the PCI Security Standards Council and binds merchants and service providers through their contracts with acquirers and card brands.' },
      { q: 'How should KumoCart show the card 4000 1234 5678 9010 on a receipt at most?',
        o: ['4000 12** **** 9010', '4000 1234 5678 9010', '4000 1234 5678 ****', 'The full number, plus the CVV'], a: 0,
        why: 'At most the first six (BIN) and last four digits may be shown; less is better.' },
      { q: 'Which data must never be stored after authorization?',
        o: ['The cardholder name', 'The card verification code (CVV2)', 'The last four digits', 'The order number'], a: 1,
        why: 'Sensitive authentication data, including the CVV2 and PIN, must not be stored after authorization, even encrypted.' },
      { q: 'Which change shrinks KumoCart’s PCI DSS scope the most?',
        o: ['Encrypting the server’s hard disk', 'Adding a privacy policy', 'Logging every card number for audits', 'A hosted payment field so card data goes straight to PayRiver'], a: 3,
        why: 'If card data never reaches KumoCart’s servers, most of them leave the cardholder data environment. Logging card numbers would do the opposite.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A support agent pastes a customer’s full card number into a ticket “to help with a refund”. The ticket tool, its search index and nightly exports now hold it. What do you do now and next?',
      hint: 'Contain, clean every copy, then stop it happening again. Who else must know?',
      solution: '# Model answer\n- Now: redact the number in the ticket, the search index and the exports\n- Check logs and backups for other copies; record what you did\n- Tell the security lead; follow the incident plan and your payment provider’s rules\n- Next: a mask rule that blocks card-like numbers in tickets\n- Refunds by token in the PayRiver console, never by card number\n- Train the support team',
      lang: 'notes'
    }
  }
});
