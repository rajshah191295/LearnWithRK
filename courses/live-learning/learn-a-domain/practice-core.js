/* How to Learn a New Domain Fast track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons (Hoshi Foods, Café Mori). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-domain-knowledge': {
    quiz: [
      {
        q: 'Ken’s invoice code passed every test, yet the November invoice was wrong. What was the real cause?',
        o: [
          'A rounding error in the yen totals',
          'The tests did not cover enough cases',
          'A business rule was missing: invoices close on the 20th, not at month end',
          'The database returned deliveries in the wrong order'
        ],
        a: 2,
        why: 'The code did exactly what Ken understood. The missing piece was the closing date (締め日). More tests written from the same understanding would pass too.'
      },
      {
        q: 'Café Mori had deliveries on Nov 18 (¥120,000), Nov 21 (¥80,000) and Nov 28 (¥50,000). With a closing date of the 20th, what is on the invoice that closes Nov 20?',
        o: ['¥120,000', '¥250,000', '¥200,000', '¥130,000'],
        a: 0,
        why: 'Only Nov 18 falls on or before the 20th. Nov 21 and Nov 28 (¥130,000) go on the invoice that closes Dec 20.'
      },
      {
        q: 'Why does a wrong business rule cost more when it is found after go-live?',
        o: [
          'Because production servers are more expensive',
          'Because more work is built on it: data, invoices and trust must be fixed, not just code',
          'Because the client always charges a penalty',
          'It does not: a fix is the same few lines at any time'
        ],
        a: 1,
        why: 'Late fixes touch everything built on the wrong rule: stored data, documents already sent and the client’s confidence. A question in week one costs minutes.'
      },
      {
        q: 'Which question best shows domain knowledge at the start of the invoice ticket?',
        o: [
          'Which framework should we use for the PDF?',
          'Can we skip the tests to save time?',
          'Should the total use a comma or a dot?',
          'When do you close the month, and what if that day is a holiday?'
        ],
        a: 3,
        why: 'It asks for the business rule that decides the right answer. The other questions are about tools or format, which matter only after the rule is right.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You get the ticket “Show each customer’s unpaid balance on the dashboard.” Before coding, write five questions you would ask Hoshi Foods to find the business rules behind it.',
      hint: 'Think about when an amount becomes “unpaid”, the dates that matter, partial payments and who uses the number.',
      solution: '1) From which date is an invoice unpaid: the closing date, the send date or the due date (end of next month)? 2) Do deliveries after the last closing date count yet? 3) How are partial payments and credit notes shown? 4) Is the balance per customer or per store of a chain? 5) Who uses this number, and for what decision (collection calls, credit limits)?',
      lang: 'notes'
    }
  },
  'five-questions': {
    quiz: [
      {
        q: 'Which list is the five questions from the lesson?',
        o: [
          'Who pays, for what, how money flows, key processes, key numbers',
          'Who, what, when, where, why',
          'Budget, scope, schedule, quality, risk',
          'Users, screens, APIs, database, servers'
        ],
        a: 0,
        why: 'The five questions describe the business itself. The project-management list and the system list come later and depend on these answers.'
      },
      {
        q: 'Hoshi Foods has sales of ¥4,800M a year and a gross margin of 15%. What is its gross profit?',
        o: ['¥480M', '¥4,080M', '¥720M', '¥150M'],
        a: 2,
        why: '¥4,800M × 15% = ¥720M. ¥4,080M is what goes to the makers (85%), not what Hoshi keeps.'
      },
      {
        q: 'Why is “For what?” not simply “food”?',
        o: [
          'Because food is not a product',
          'Because customers really pay for a service: next-morning delivery in small lots',
          'Because the makers set the price',
          'Because the canvas only allows numbers'
        ],
        a: 1,
        why: 'Customers could buy food elsewhere. They pay Hoshi for speed and small lots, so features that protect next-morning delivery carry the most value.'
      },
      {
        q: 'Aya does not know the payment terms of the makers yet. What should go on the canvas?',
        o: [
          'Leave the cell empty so nobody notices',
          'The most common terms in the industry, written as fact',
          'Nothing until the whole canvas is perfect',
          'An open question: “When does Hoshi pay the makers?”'
        ],
        a: 3,
        why: 'Unknowns are written as questions, not guesses. A visible question gets answered in the review; a guess written as fact spreads.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Pick a business you know well (a café, a gym, a delivery app). Fill the five questions on one page, with at least two key numbers (you may use example figures).',
      hint: 'Start from the person who pays; then trace the goods or service one way and the money the other way.',
      solution: 'Example, a neighbourhood gym: 1) Who pays? About 800 members, plus a few companies for staff plans. 2) For what? Access near home, early opening, classes. 3) Money: monthly direct debit at the start of the month; the gym pays rent, staff and equipment leases. 4) Processes: sign-up → billing → check-in → classes → renewals/cancellations. 5) Numbers (example): ¥8,000 a month per member, 3% of members leave each month. Open question: how many members actually visit each week?',
      lang: 'notes'
    }
  },
  'glossary-building': {
    quiz: [
      {
        q: 'To the warehouse, “delivery” means the truck leaves; to Sales, it means the customer receives the goods. What is this?',
        o: ['A synonym', 'A homonym: one word, two meanings', 'A translation error', 'An acronym'],
        a: 1,
        why: 'One word used for two different things is a homonym. Fix it by splitting it into two terms: 出荷 (shipment) and 納品 (delivery).'
      },
      {
        q: '“PO”, “order” and 受注 all mean the same thing at Hoshi Foods. What should the glossary do?',
        o: [
          'Pick one preferred term and list the others as synonyms',
          'Add three separate rows',
          'Delete the Japanese word',
          'Let each team keep its own word'
        ],
        a: 0,
        why: 'Synonyms are fine to know, but the team should write and code with one preferred term. The others stay as “also known as” so people can still find it.'
      },
      {
        q: 'Goods ship on Nov 20 and arrive on Nov 21. Hoshi bills on the 納品 (delivery) date and closes on the 20th. Which invoice is it on?',
        o: [
          'The invoice that closes Nov 20',
          'Both invoices, half each',
          'The invoice that closes Dec 20',
          'Neither: it needs a manual invoice'
        ],
        a: 2,
        why: 'The 納品 date is Nov 21, after the closing date of the 20th, so it goes on the next invoice, which closes Dec 20. Using the shipment date would put it one month too early.'
      },
      {
        q: 'Which glossary entry is most useful?',
        o: [
          '締め日: closing date',
          '締め日: see billing',
          '締め日 (closing date): a date related to invoices',
          '締め日 (shimebi) · closing date · last day of a billing period, the 20th · owner: Accounting · v1.0'
        ],
        a: 3,
        why: 'A good entry has the term, the English, a plain meaning with an example, and an owner who can answer questions. A bare translation hides the rule (the 20th).'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> In meetings you heard: “返品”, “return”, “RMA”, “赤伝” and “credit”. Draft glossary rows for them: preferred term, synonyms, meaning, owner, and one question for the client.',
      hint: 'Some of these name the goods coming back, others name the money going back. Check for synonyms and a hidden homonym.',
      solution: 'Row 1 · 返品 (henpin) · return · goods sent back by a customer · also: return, RMA · owner: Warehouse. Row 2 · 赤伝 (akaden) · credit slip · a minus entry that reduces what the customer owes · also: credit · owner: Accounting. Question for the client: does every return create a credit slip, and on which invoice does it appear (the closing date of the return or of the original sale)?',
      lang: 'notes'
    }
  }
});
