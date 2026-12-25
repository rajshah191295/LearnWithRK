/* IT Services & System Integration track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lesson data in core.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'its-revenue-lines': {
    quiz: [
      { q: 'What does an IT services firm like Sakura Systems mainly sell?', o: ['Its own software product', 'Its engineers’ time and know-how', 'Hardware it manufactures', 'Advertising on its websites'], a: 1,
        why: 'Services firms have no product of their own: revenue comes from people working on clients’ systems. Resale of hardware exists but is a small, thin-margin line.' },
      { q: 'Sakura’s revenue is ¥10,000M, of which maintenance & ops is ¥3,000M and outsourcing ¥1,000M. What share is recurring?', o: ['30%', '46%', '40%', '10%'], a: 2,
        why: 'Recurring lines are maintenance & ops and outsourcing: 3,000 + 1,000 = 4,000 of 10,000 = 40%. SI and consulting are one-off projects.' },
      { q: 'Which line adds the least gross profit per yen of revenue?', o: ['Resale of licences and hardware', 'Consulting', 'Maintenance & operations', 'System integration'], a: 0,
        why: 'Resale has an 8% margin in the lesson: most of the price goes to the maker. Consulting (40%) and maintenance (30%) earn far more per yen.' },
      { q: 'Revenue grows, but gross margin falls from 26% to 22%. Which change best explains it?', o: ['More consulting work', 'Higher maintenance renewals', 'Fewer resale deals', 'A big low-margin outsourcing and resale deal'], a: 3,
        why: 'Adding low-margin revenue grows the total while pulling the average margin down. More consulting or maintenance would lift it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sakura’s CEO wants to grow profit by ¥200M next year. Using the lesson’s margins (consulting 40%, SI 25%, maintenance 30%, outsourcing 20%, resale 8%), how much extra revenue would each line need? Which would you push, and why?',
      hint: 'Extra revenue needed = ¥200M ÷ margin. Then think about which line is realistic to grow and what it does to recurring revenue.',
      solution: 'Consulting: 200 ÷ 0.40 = ¥500M; SI: ¥800M; maintenance: ¥667M; outsourcing: ¥1,000M; resale: ¥2,500M. Resale is unrealistic. I would push maintenance (recurring, good margin, follows every SI project) plus some consulting, which also feeds future SI work. SI alone needs a lot more revenue and carries overrun risk.',
      lang: 'notes'
    }
  },
  'its-tm-fixed': {
    quiz: [
      { q: 'Under <b>time & materials</b>, the work takes 26 person-months instead of 20. Who pays for the extra 6?', o: ['The vendor', 'The client', 'Both equally by law', 'Nobody: the price was fixed'], a: 1,
        why: 'T&M bills the effort actually used, so the client pays ¥26M instead of ¥20M. The vendor keeps its usual 30% margin.' },
      { q: 'The fixed price is ¥23M and each person-month costs Sakura ¥700,000. At about what effort does the project stop making money?', o: ['23 person-months', '26 person-months', '30 person-months', '32.9 person-months'], a: 3,
        why: 'Break-even = 23,000,000 ÷ 700,000 ≈ 32.9 person-months. At 30 the margin is already only 8.7%.' },
      { q: 'Why does the fixed price (¥23M) exceed the T&M estimate (¥20M)?', o: ['The vendor adds a risk buffer because it carries the overrun risk', 'Fixed-price contracts carry a legal tax', 'The client asked for more features', 'T&M rates are always discounted by 15%'], a: 0,
        why: 'Taking the cost risk is worth something: the 15% buffer pays for estimate errors and known risks. On plan it gives a higher margin (39% vs 30%).' },
      { q: 'Requirements are still unclear and likely to change. Which model fits best?', o: ['A fixed price with a 5% buffer', 'A fixed price for the whole project, signed now', 'T&M (or capped T&M) until the scope is clear', 'No contract until the system is built'], a: 2,
        why: 'Fixing a price for unknown scope means guessing; either the client overpays or the vendor loses. Pay by effort first, then fix the price when the scope is stable.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client offers a fixed price of ¥21M for work you estimate at 20 person-months (your cost ¥700,000 each). Your past projects overran by 10–25%. Do you accept? Show the margin at 20, 22 and 25 person-months.',
      hint: 'Cost = person-months × ¥0.7M; margin = (21 − cost) ÷ 21. Then think about what you can change: scope, buffer, contract type.',
      solution: 'Costs: 20 → ¥14M (margin 33%); 22 → ¥15.4M (27%); 25 → ¥17.5M (17%). It stays profitable even at a 25% overrun, so it can be accepted, but only with a clear scope, a change-request clause, and acceptance criteria written down. If the scope is vague, propose 準委任/T&M for requirements first.',
      lang: 'notes'
    }
  },
  'its-ukeoi-junin': {
    quiz: [
      { q: 'Under a <b>請負</b> contract, what does the vendor promise?', o: ['To work a set number of hours', 'To complete a finished result', 'To lend staff who follow the client’s orders', 'Only to give advice'], a: 1,
        why: '請負 is a contract for a result: the vendor is paid when the client accepts (検収) the deliverable. Hours worked do not matter to the price.' },
      { q: 'A client’s manager gives vendor engineers daily tasks directly under a 準委任 contract. What is this?', o: ['Normal agile practice', 'Worker dispatch (派遣), which is fine', '偽装請負 (disguised contracting)', 'A change request'], a: 2,
        why: 'Under 請負 and 準委任 the vendor’s own leader directs its staff. Direct instruction by the client is only allowed under a proper dispatch contract; otherwise it is disguised contracting.' },
      { q: 'Which pairing is most common in Japanese SI projects?', o: ['Requirements under 準委任, design–build–test under 請負', 'Requirements under 請負, build under 派遣', 'Everything under 派遣', 'Maintenance under 請負 paid once at the end'], a: 0,
        why: 'When the result is still unclear (requirements), a quasi-mandate fits; once it is defined, a 請負 contract for design, build and test makes sense.' },
      { q: 'A delivered 請負 system does not match the contract. What can the client claim under 契約不適合責任?', o: ['Nothing after acceptance', 'Only an apology', 'Free staff for a year', 'Repair, a price reduction or damages'], a: 3,
        why: 'The 2020 Civil Code reform replaced 瑕疵担保責任 with 契約不適合責任: the client may ask for repair, a price cut, damages or, in some cases, cancellation.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You lead a 5-person Sakura team working on site at Midori Bank under 準委任. A bank manager starts messaging your engineers directly with tasks and deadlines. Write the short note you send to the manager, and one change you make to how the team works.',
      hint: 'Be polite and practical: the goal is to keep the work flowing through the right channel, not to refuse it.',
      solution: 'Note: “Thank you for the requests. Under our contract I assign the team’s work, so please send requests to me (or the shared request list); I will agree priority and timing with you the same day.” Change: a shared request list and a short daily meeting between the manager and me; engineers forward any direct request to me.',
      lang: 'notes'
    }
  },
  'its-value-chain': {
    quiz: [
      { q: 'In which order does a typical SI deal run?', o: ['Contract → RFP → proposal → acceptance → delivery', 'RFP → proposal → contract → delivery → acceptance → invoice', 'Proposal → invoice → contract → delivery', 'Delivery → RFP → contract → invoice'], a: 1,
        why: 'The client asks (RFP), vendors propose, one is contracted, it delivers, the client accepts (検収), and the invoice follows.' },
      { q: 'Sakura won 3 of its 10 proposals last year. What is its win rate?', o: ['3%', '7%', '30%', '70%'], a: 2,
        why: '3 ÷ 10 = 30%. The cost of the 7 lost proposals has to be covered by the margin of the 3 won.' },
      { q: 'A 6-month project costs ¥3M a month and is paid ¥24M only after acceptance. What is the largest cash gap?', o: ['¥3,000,000', '¥6,000,000', '¥24,000,000', '¥18,000,000'], a: 3,
        why: 'Six months of cost (6 × ¥3M = ¥18M) are paid before any money comes in. With three ¥8M milestones the gap drops to ¥6M.' },
      { q: 'Why do milestone payments help a vendor?', o: ['They reduce the cash it must fund before being paid', 'They raise the total price', 'They remove the need for acceptance', 'They turn 請負 into 派遣'], a: 0,
        why: 'Total profit is unchanged, but cash arrives earlier, so the firm needs less working capital. Each milestone still needs an accepted deliverable.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A 4-month 請負 project costs ¥5M a month; the price is ¥26M. The client offers one payment, the month after acceptance. Draw the cumulative cash per month and propose a better payment plan.',
      hint: 'Costs fall in months 1–4; payment arrives in month 5. Then split the price into two or three milestones tied to deliverables.',
      solution: 'One payment: −5, −10, −15, −20, then +6 in month 5: a ¥20M gap. Proposal: ¥10M on accepted basic design (end of month 1, paid month 2), ¥8M on accepted build (month 3, paid month 4), ¥8M on final acceptance (paid month 5). Cash: −5, 0, −5, −2, +6: largest gap ¥5M, same profit.',
      lang: 'notes'
    }
  }
});
