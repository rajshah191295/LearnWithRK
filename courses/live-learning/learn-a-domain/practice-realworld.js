/* How to Learn a New Domain Fast track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lessons (realworld.js). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'first-two-weeks-japan': {
    quiz: [
      {
        q: 'Why does Aya send the question sheet (質問票) <b>before</b> the 業務ヒアリング?',
        o: [
          'So the client can answer everything by email and skip the meeting',
          'So people can check with colleagues and bring facts to the session',
          'Because it is required by Japanese law',
          'To show the client how many questions the vendor has'
        ],
        a: 1,
        why: 'People often need to check with others before answering. Sending questions early makes the session far more productive.'
      },
      {
        q: 'Of 42 questions, 30 are answered in the room. 12 are taken back (持ち帰り) and 7 of those are answered later. How many are still open?',
        o: ['12', '7', '5', '0'],
        a: 2,
        why: '12 − 7 = 5. Each open question goes on the Q&A list with an owner and a date.'
      },
      {
        q: 'What is the main purpose of sending the 議事録 the next morning?',
        o: [
          'To get written confirmation of what was said and agreed, while memories are fresh',
          'To fill time between meetings',
          'Because the client cannot remember anything',
          'To replace the 業務フロー図'
        ],
        a: 0,
        why: 'Minutes confirmed in writing are the shared record. Corrections come quickly, and nobody has to rely on memory later.'
      },
      {
        q: 'When should the team show the 業務フロー図 to the client?',
        o: [
          'Only when it is perfect',
          'Never: it is an internal document',
          'At the end of the project, as a deliverable',
          'As an early draft, in a review, so the client can correct it'
        ],
        a: 3,
        why: 'An early review found 9 corrections. Waiting for a “finished” diagram only makes corrections more expensive.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You join a project for a logistics company in Japan next Monday. Write a day-by-day plan for your first two weeks: what you read, when you send questions, which hearings you hold, what you write down, and what you deliver on day 10.',
      hint: 'Follow the pattern: read → kickoff → questions in advance → hearings per department → minutes → draw → review → report. Leave room for taken-back questions.',
      solution: 'Days 1–2: read the proposal, current system documents and sample forms (waybills, invoices); kickoff with goals, contacts and schedule. Day 2: send the 質問票 per department. Days 3–5: 業務ヒアリング with dispatch, warehouse and billing; send 議事録 each next morning. Days 6–7: draw the as-is 業務フロー図 and the 用語集. Day 8: review with the client. Day 9: fix, chase taken-back answers. Day 10: report: flow v1.0, glossary, Q&A list with owners, risks, and the plan for the next hearings.',
      lang: 'notes'
    }
  },
  'misunderstanding-sprint': {
    quiz: [
      {
        q: 'Ueno-san orders 10 cases of tofu with 12 pieces per case at ¥80 a piece. What should the invoice line be?',
        o: ['¥800', '¥960', '¥9,600', '¥12,000'],
        a: 2,
        why: '10 cases × 12 = 120 pieces; 120 × ¥80 = ¥9,600. The system billed ¥800 because it counted pieces.'
      },
      {
        q: 'What was the <b>root cause</b> of the misunderstanding?',
        o: [
          'The developers wrote buggy code',
          'The quantity had no defined unit, and nobody used real orders as examples',
          'Ueno-san entered the order wrongly',
          'The sprint was too short'
        ],
        a: 1,
        why: 'The code did what the team understood. The gap was in the domain: the unit was never defined or tested with real data.'
      },
      {
        q: 'Rework takes 4 people for 10 days at an example rate of ¥60,000 a day. What did the misunderstanding cost?',
        o: ['¥2,400,000', '¥600,000', '¥240,000', '¥4,000,000'],
        a: 0,
        why: '4 × 10 = 40 person-days; 40 × ¥60,000 = ¥2.4M. One question (“10 of what?”) would have taken 5 minutes.'
      },
      {
        q: 'Which acceptance test would have caught the problem?',
        o: [
          '“Quantity accepts numbers from 1 to 999”',
          '“The order screen loads in under 2 seconds”',
          '“Quantity field is required”',
          '“Given 入数 12, ordering 10 cases reserves 120 pieces and bills ¥9,600”'
        ],
        a: 3,
        why: 'A test with the client’s real unit and numbers checks the meaning, not just the format.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A ticket says: “The system shows the delivery time for each order.” Before the sprint starts, list the questions you would ask to avoid a misunderstanding like the cases-vs-pieces one, and write one acceptance test.',
      hint: 'Ask “of what?” and “which one?” for every word: which time, in which time zone, planned or actual, per order or per drop, and what real example looks like.',
      solution: 'Questions: Is it the planned or the actual time? Time of leaving the depot or arriving at the customer? A time window (e.g. 6:00–8:00) or one time? Per order, or per drop when one truck delivers several orders? Who sets it and when can it change? What does a real example from last week look like? Acceptance test: “Given order A-1042 planned for drop 3 on truck 12 with window 06:00–08:00, when the driver marks arrival at 07:12, then the order shows ‘Arrived 07:12 (window 06:00–08:00)’.”',
      lang: 'notes'
    }
  },
  'domain-map-deliverable': {
    quiz: [
      {
        q: 'Which of these does <b>not</b> belong on a one-page domain map?',
        o: [
          'Who pays whom, and for what',
          'Key KPIs with their formulas',
          'Every field of every database table',
          'Open questions with owners'
        ],
        a: 2,
        why: 'The map is an overview that links to details. Full table designs belong in the data design documents.'
      },
      {
        q: 'Why show <b>open questions</b> on the domain map?',
        o: [
          'They show what is not yet known, so nobody builds on a guess',
          'To make the page look full',
          'Because the client asked for a long document',
          'They should be hidden to look professional'
        ],
        a: 0,
        why: 'Visible unknowns get owners and dates. Hidden ones turn into wrong assumptions, like the cases-vs-pieces sprint.'
      },
      {
        q: 'Hoshi Foods has ¥4,800M of sales and a 15% gross margin. What is the gross profit on the map?',
        o: ['¥480M', '¥4,080M', '¥72M', '¥720M'],
        a: 3,
        why: '¥4,800M × 15% = ¥720M a year. Putting the key numbers on the map lets everyone size ideas quickly.'
      },
      {
        q: 'What keeps a domain map useful after the first month?',
        o: [
          'Printing it and putting it on the wall',
          'An owner, a version and updates after each hearing or change request',
          'Writing it in very small font to fit more',
          'Sending it to the client once and never again'
        ],
        a: 1,
        why: 'A living document needs an owner and a versioning habit; using it in onboarding and estimates keeps it honest.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Make a one-page domain map for a business you know (a gym, a café, a school, your own employer). Use seven boxes: actors and money, key processes, systems and data, KPIs, rules and risks, glossary, open questions.',
      hint: 'Start from the five questions: who pays, for what, how money flows, key processes and key numbers. Keep each box to two or three lines and add at least three open questions.',
      solution: 'Example (a gym): Actors and money: members pay a monthly fee and personal-training fees; the gym pays rent, trainers and equipment leases. Key processes: join → pay monthly → check in → book classes → cancel. Systems and data: membership app, payment service, door access, class booking sheet (retyped). KPIs: active members, monthly churn = cancellations ÷ members at start, class fill rate. Rules and risks: personal data, health waivers, failed card payments. Glossary: “active member”, “freeze”, “drop-in”. Open questions: how is a frozen member counted? Who owns the class sheet? What is the cancellation notice period?',
      lang: 'notes'
    }
  }
});
