/* Industry Regulations Overview track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * People, companies and figures are fictional examples. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'iso-27001-isms': {
    quiz: [
      { q: 'In KumoCart’s register, a lost laptop has likelihood 3 and impact 4. Risks scoring 4 or less are accepted. What happens?',
        o: ['Score 7: accept it', 'Score 12: treat it, e.g. with disk encryption', 'Score 12: accept it', 'Score 1: ignore it'], a: 1,
        why: 'Likelihood × impact = 3 × 4 = 12, above the acceptance level of 4, so it must be treated, for example by modifying the risk with a control.' },
      { q: 'How many controls does Annex A of ISO/IEC 27001:2022 list?',
        o: ['114', '14', '93', '35'], a: 2,
        why: '93 controls in four themes: organizational 37, people 8, physical 14, technological 34. (114 was the 2013 edition.)' },
      { q: 'What does the Statement of Applicability show?',
        o: ['The company’s financial results', 'The auditor’s fee', 'The list of staff who passed training', 'For each Annex A control: does it apply, why, and is it in place'], a: 3,
        why: 'The SoA links controls to the risk assessment and records why each is included or excluded and its status.' },
      { q: 'How long is an ISO 27001 certificate valid, and what happens in between?',
        o: ['3 years, with yearly surveillance audits', '1 year, then a full re-audit', 'Forever, once granted', '5 years, with no checks'], a: 0,
        why: 'The cycle is a stage 1 and stage 2 audit, then surveillance audits in years 1 and 2, and recertification in year 3.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add three risks for KumoCart’s new mobile app to the register: give each a likelihood and impact (1–5), a score, and a treatment (modify, avoid, share or retain). Accept only scores of 4 or less.',
      hint: 'Think about phones getting lost, an API being abused, and a third-party SDK collecting more than you expect.',
      solution: '# Model answer\n- Lost phone shows orders: 3 × 3 = 9 → modify: app PIN, short sessions\n- API scraping of prices: 4 × 2 = 8 → modify: rate limits, monitoring\n- Ad SDK collects location: 2 × 4 = 8 → avoid: remove the SDK\n- App store outage: 1 × 3 = 3 → retain: accept\n- Update the SoA for any new control',
      lang: 'notes'
    }
  },

  'soc-2-overview': {
    quiz: [
      { q: 'Which Trust Services Criterion is always part of a SOC 2 report?',
        o: ['Privacy', 'Processing integrity', 'Availability', 'Security'], a: 3,
        why: 'Security (the common criteria) is always included; the other four are added when relevant to the service.' },
      { q: 'What is the main difference between Type I and Type II?',
        o: ['Type II also tests that controls operated over a period', 'Type I is for large companies only', 'Type II is a certificate; Type I is a report', 'Type I covers privacy, Type II covers security'], a: 0,
        why: 'Type I looks at design on one date. Type II tests design and operating effectiveness over a period, such as 6 months.' },
      { q: 'The auditor finds 1 leaver of 25 kept access for 3 days. What happens?',
        o: ['The report is cancelled', 'The exception is described in the report', 'Nothing: small issues are hidden', 'KumoCart loses its ISO certificate'], a: 1,
        why: 'Exceptions are written into the tests-and-results section. Readers judge how serious they are, and management may respond.' },
      { q: 'A customer reads “customers are responsible for managing their own users’ MFA”. What is this?',
        o: ['A bridge letter', 'A management assertion', 'A complementary user entity control (CUEC)', 'A carve-out'], a: 2,
        why: 'CUECs are controls the customer must run for the service’s controls to achieve their goals.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are buying a payroll SaaS. The vendor sends a SOC 2 Type II report. List what you check before you sign.',
      hint: 'Look at the period, the scope, the opinion, the exceptions, the subservice organisations and what they expect from you.',
      solution: '# Model answer\n- Period: recent? If it ended months ago, ask for a bridge letter\n- Scope: covers the payroll product and the criteria we need (security, confidentiality)\n- Opinion: unqualified? Any qualified areas?\n- Exceptions: how serious, and management’s response\n- Subservice orgs (cloud): carved out? Get their reports\n- CUECs: assign owners on our side (e.g. MFA, user reviews)',
      lang: 'notes'
    }
  },

  'data-residency': {
    quiz: [
      { q: 'A law says certain data must stay inside the country. What is this called?',
        o: ['Data residency', 'Data sovereignty', 'Data portability', 'Data localization'], a: 3,
        why: 'Localization is a legal requirement. Residency is where you choose to store data; sovereignty is whose laws apply to it.' },
      { q: 'What legal route lets KumoCart send EU customer data to Japan under GDPR?',
        o: ['The EU adequacy decision for Japan', 'None: it is always forbidden', 'Only explicit consent from each customer', 'PCI DSS certification'], a: 0,
        why: 'The EU recognised Japan as adequate in January 2019 (with Japan recognising the EU in return), so this route is open.' },
      { q: 'A support agent in the US looks at EU records through an admin screen, but no file is copied. Is that a transfer?',
        o: ['No, only file copies count', 'Only if the agent prints the screen', 'Yes, remote access from abroad generally counts', 'Only on weekends'], a: 2,
        why: 'Access from a third country is generally treated as a transfer, so it needs a legal route and access controls.' },
      { q: 'Which design sends the least personal data to KumoCart’s US analytics tool?',
        o: ['Copy both customer databases nightly', 'Send only daily aggregate counts', 'Send hashed emails with each event', 'Send full logs and filter later'], a: 1,
        why: 'Aggregates with no row per person are not personal data. Hashed emails are still personal data.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> KumoCart wants a single global customer database in the US to save costs. Customers are in the EU (41,000) and Japan (126,000). Write a short recommendation.',
      hint: 'Which legal routes would each flow need? What does a regional design avoid? What can stay global?',
      solution: '# Model answer\n- A US-only DB means EU → US and Japan → US transfers for every customer\n- EU → US: DPF-certified host, or clauses + transfer impact check\n- Japan → US: consent with country info, or an equivalent system at the recipient\n- Recommend: regional DBs (EU, Japan), shared code, global analytics on aggregates\n- Limit remote admin access by region; log it\n- Ask the privacy team to confirm',
      lang: 'notes'
    }
  },

  'audit-trails': {
    quiz: [
      { q: 'Which line should never appear in an audit log?',
        o: ['09:15:40Z · sara · export · customer list · denied', 'token=eyJhbGciOi… in plain text', '09:17:31Z · mei · login · admin console', 'user 1042 deleted by svc-batch'], a: 1,
        why: 'Tokens, passwords and card numbers in logs turn the log into a target. Redact them before they are written.' },
      { q: 'Why store times in UTC from a synced clock?',
        o: ['So events from different servers can be put in the right order', 'Because UTC uses less disk', 'Because local time is illegal', 'So logs can be deleted faster'], a: 0,
        why: 'Investigations rebuild timelines across systems. Unsynced or mixed time zones make that unreliable.' },
      { q: 'In a hash chain, someone edits entry 2. What shows the tampering?',
        o: ['Entry 1’s hash changes', 'Nothing changes', 'Entry 3’s stored “previous hash” no longer matches entry 2', 'The log file gets smaller'], a: 2,
        why: 'Each entry stores the previous entry’s hash. Changing entry 2 changes its hash, so the link from entry 3 breaks.' },
      { q: 'How long does PCI DSS ask to keep audit logs?',
        o: ['30 days', '6 months, all offline', '7 years', 'At least 12 months, with 3 months immediately available'], a: 3,
        why: 'Requirement 10 asks for at least a year of audit log history, the latest three months ready for analysis.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Design the audit event for “support agent views a customer’s order history”. List the fields, one thing you must not log, and where the log goes.',
      hint: 'Who, what, which record, when, from where, outcome. Then: what could leak? Who can edit it?',
      solution: '# Model answer\n- Fields: time (UTC), agent ID, action “view_orders”, customer ID, ticket ID, source IP, outcome\n- Do not log: the order contents, payment data, session tokens\n- Ship at once to append-only central storage\n- Support and admins cannot edit or delete it\n- Keep per the retention schedule; alert if logging stops',
      lang: 'notes'
    }
  },

  'retention-deletion': {
    quiz: [
      { q: 'What does a retention schedule record for each kind of data?',
        o: ['How long it is kept, why, and what starts the clock', 'Only the database table name', 'Who last edited it', 'Its file size'], a: 0,
        why: 'Period, reason (purpose or law) and trigger make the schedule usable by deletion jobs and auditors.' },
      { q: 'KumoCart’s backups expire after 35 days. What must happen if an old backup is restored?',
        o: ['Nothing, backups are exempt forever', 'Customers must sign up again', 'Re-apply deletions so removed users do not come back', 'Restore only on weekdays'], a: 2,
        why: 'A restore can bring deleted data back. Re-applying the deletion log (or crypto-shredding) prevents that.' },
      { q: 'What is crypto-shredding?',
        o: ['Shredding paper with customer data', 'Deleting data by destroying the encryption key', 'Encrypting backups twice', 'Hashing every email address'], a: 1,
        why: 'If each user’s data is encrypted with its own key, destroying the key makes every copy unreadable, including backups.' },
      { q: 'One of Ken’s orders is part of a legal dispute. What happens to that record?',
        o: ['Delete it immediately as planned', 'Anonymise it', 'Move it to a personal laptop', 'A legal hold pauses its deletion until the case ends'], a: 3,
        why: 'A legal hold overrides normal deletion for records needed in the dispute; everything else is still deleted on schedule.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a retention schedule for a new KumoCart feature: product reviews with a photo, the reviewer’s name and the order ID. Include deletion triggers and where copies live.',
      hint: 'What starts the clock: account closure, review removal? Where else do photos go: CDN, search index, backups?',
      solution: '# Model answer\n- Review text + name: while published; delete 30 days after removal or account closure\n- Photo: same; purge from the CDN and image cache\n- Order ID link: drop when the review is deleted\n- Search index: re-index on delete\n- Backups: expire in 35 days; re-apply deletions on restore\n- Stats: keep anonymous star counts only',
      lang: 'notes'
    }
  }
});
