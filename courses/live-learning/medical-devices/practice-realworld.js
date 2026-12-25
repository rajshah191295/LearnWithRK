/* Medical Devices track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples; Japan facts are structural, as of 2026.
 * General education, not regulatory or legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'md-japan': {
    quiz: [
      { q: 'In Japan, which body reviews device applications and offers consultations before filing?',
        o: ['PMDA', 'The Bank of Japan', 'A hospital ethics committee', 'The Japan Patent Office'], a: 0,
        why: 'PMDA reviews applications, runs consultations and monitors safety. MHLW sets policy and grants approvals.' },
      { q: 'A US maker without a Japanese office wants to sell a Class II device in Japan. What does it need?',
        o: ['Only its US clearance', 'A Japanese marketing authorization holder to take responsibility', 'A licence from each prefecture’s hospitals', 'Nothing, Class II needs no review'], a: 1,
        why: 'A licensed Japanese MAH (its own subsidiary or a partner) files the right route and handles safety duties. A US clearance does not carry over.' },
      { q: 'Which route does a Class I device take in Japan?',
        o: ['Approval (承認) after PMDA review', 'Certification (認証) by a registered body', 'Notification (届出)', 'No route; Class I devices are not regulated'], a: 2,
        why: 'Class I uses notification. Class II and some III with a certification standard use certification; the rest need approval.' },
      { q: 'A device has its own reimbursement price of ¥40,000. After two example cuts of 3%, what is it?',
        o: ['¥34,000', '¥38,800', '¥37,600', '¥37,636'], a: 3,
        why: '¥40,000 × 0.97 = ¥38,800, then × 0.97 = ¥37,636. Price revisions shape the Japanese business case.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An overseas client asks for a one-page Japan entry plan for its Class III infusion device. List six points you would cover.',
      hint: 'Who is responsible in Japan, which route, quality, consultations, price and the local partners.',
      solution: '• Choose the MAH: set up a subsidiary or partner with a licensed Japanese company (Type 1 licence for Class III). • Confirm the class and route with PMDA in an early consultation (certification if a standard applies, otherwise approval). • Plan the QMS ordinance inspection for the product group, building on ISO 13485. • Prepare Japanese labelling, instructions and the safety reporting process. • Model reimbursement: own price or inside the procedure fee, and expected revisions. • Pick dealers for delivery, training and first-line service.',
      lang: 'notes'
    }
  },
  'md-eqms-case': {
    quiz: [
      { q: 'Kumo handled 1,100 complaints a year with 9% of reportability decisions late. How many late decisions is that?',
        o: ['9', '99', '11', '110'], a: 1,
        why: '1,100 × 9% = 99 a year. After the project, 1% means 11 a year.' },
      { q: 'Where did the team put most of its validation test scripts?',
        o: ['Reportability logic, where an error could miss a report', 'Screen colours and layout', 'Login page wording', 'Equal numbers for every function'], a: 0,
        why: 'Risk-based validation: 40 of 78 scripts covered reportability, only 3 screen layout.' },
      { q: 'Why did the team migrate three years of closed complaints and not only open ones?',
        o: ['Because the eQMS cannot start empty', 'Because closed complaints must be re-opened', 'Because trending and investigations need the history', 'Because regulators require exactly three years'], a: 2,
        why: 'Complaint history is needed to spot trends and compare new events with old ones.' },
      { q: 'What does an audit trail record?',
        o: ['Only the final value of each field', 'The vendor’s test results', 'The number of users logged in', 'Who created or changed data, when and why'], a: 3,
        why: 'An audit trail lets inspectors reconstruct every change to a quality record.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are starting the discovery phase of an eQMS complaint project. Write five questions you would ask in the first workshop, and who should attend.',
      hint: 'Think sources of complaints, decisions and deadlines, integrations, data and success measures.',
      solution: 'Attendees: QA (complaint owners), RA (reporting), service, IT, and a site lead. Questions: • Where do complaints arrive today (calls, email, service, sales) and in what format? • How is reportability decided, by whom, and how are deadlines tracked? • Which data must come from CRM and ERP (customer, lot, serial)? • How many open and historical records exist, and in which tools? • Which numbers will prove success (closure time, late decisions, audit findings)?',
      lang: 'notes'
    }
  },
  'md-incident': {
    quiz: [
      { q: 'A hospital reports one pump freeze with no harm. What is the right first step?',
        o: ['Wait for a second report before logging it', 'Log it as a complaint, secure the pump and logs, and search for similar events', 'Recall all pumps at once', 'Ask the hospital to stop reporting until the fix is ready'], a: 1,
        why: 'Every report is a complaint. Securing evidence and searching for a pattern tells you whether it is one unit or many.' },
      { q: 'Lab tests show firmware 4.2 freezes when memory is full. After how many hours of running?',
        o: ['24 hours', '48 hours', '90 hours', '72 hours'], a: 3,
        why: 'Memory climbs 40%, 62%, 84%, 100% at 0, 24, 48 and 72 hours. That is why the interim step restarts pumps every 48 hours.' },
      { q: 'By week 2, 65% of the 4,300 affected pumps were updated. About how many units is that?',
        o: ['2,795', '1,290', '3,870', '4,300'], a: 0,
        why: '2,795 ÷ 4,300 = 65%. Progress was 30%, 65%, 90% and 100% by week 4.' },
      { q: 'Why did Kumo issue a notice on day 5 before the root cause was fully documented?',
        o: ['Because notices are cheaper than fixes', 'Because regulators ban waiting', 'Because the risk was serious and an interim step could protect patients now', 'Because the hospitals asked for no further updates'], a: 2,
        why: 'Acting early with an interim measure protects patients; the notice can be updated when the investigation ends.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the key content of a one-page field safety notice to hospitals about the IP-3 freeze, in plain words a busy nurse can act on.',
      hint: 'What is the problem, which units, what to do now, what happens next, and who to contact.',
      solution: '• Subject: IP-3 infusion pump, firmware 4.2 – may freeze after 72 hours of continuous running. • Which units: pumps showing version 4.2 on the start screen (serial list attached). • What to do now: restart each pump at least every 48 hours of running; keep a backup pump for critical drugs; report any freeze. • What happens next: our engineers will install firmware 4.3 on site in the coming weeks; we will confirm each unit. • Contact: 24-hour service number and email. Thank you and apology; no action needed for other versions.',
      lang: 'notes'
    }
  }
});
