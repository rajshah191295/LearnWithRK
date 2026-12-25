/* Manufacturing track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'mfg-value-chain': {
    quiz: [
      { q: 'A bracket sells for ¥1,000. Material is ¥450, labor ¥150 and overhead ¥150. What is the margin per part?',
        o: ['¥550', '¥250', '¥400', '¥850'], a: 1,
        why: '¥1,000 − (¥450 + ¥150 + ¥150) = ¥250, or 25%. ¥550 forgets labor and overhead; ¥850 is the cost, not the margin.' },
      { q: 'Monthly orders fall from 20,000 to 12,000 parts. Why does the margin per part fall too?',
        o: ['The steel price rises when volume falls', 'Workers are paid more per part', 'Fixed overhead is shared by fewer parts', 'The customer pays less per part'], a: 2,
        why: '¥3.0M of fixed overhead ÷ 12,000 = ¥250 per part instead of ¥150, so the margin drops from ¥250 to ¥150.' },
      { q: 'Which cost is usually the largest for a metal parts maker like Minato Seiki?',
        o: ['Material', 'Shipping', 'Office rent', 'IT systems'], a: 0,
        why: 'Material (steel) is ¥450 of every ¥1,000 here; for many parts makers, material is half the cost or more.' },
      { q: 'Why is a scrapped part worse than “one part fewer”?',
        o: ['It is not: scrap only lowers the output count', 'Scrap is paid for by the customer', 'Scrap only matters for food factories', 'Material, machine time and labor were spent and earn nothing'], a: 3,
        why: 'A scrapped part used steel, machine time and labor, and still earns ¥0. It also takes capacity from a good part.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Minato’s sales team wants to win a new order by cutting the bracket price from ¥1,000 to ¥900. Volume would rise from 12,000 to 20,000 parts a month. Material ¥450, labor ¥150, fixed overhead ¥3.0M a month. Is it a good deal? Show the margin before and after.',
      hint: 'Overhead per part = ¥3.0M ÷ volume. Margin = price − material − labor − overhead per part. Compare the total margin per month, not only per part.',
      solution: 'Before: ¥1,000 − 450 − 150 − 250 = ¥150 per part × 12,000 = ¥1.8M a month.\nAfter: ¥900 − 450 − 150 − 150 = ¥150 per part × 20,000 = ¥3.0M a month.\nThe margin per part stays at ¥150, and total margin rises by ¥1.2M a month, so the deal is good if the plant has the capacity, steel cost does not rise and the customer commits to the volume.',
      lang: 'notes'
    }
  },
  'mfg-production-types': {
    quiz: [
      { q: 'A plant makes many different molds, one at a time, on general machines. Which process type is it?',
        o: ['Continuous process', 'Dedicated line', 'Job shop', 'Make-to-stock line'], a: 2,
        why: 'Low volume and high variety with flexible machines is a job shop. A line suits high volume and few variants.' },
      { q: 'With assemble-to-order, which stages happen after the order arrives (in the lesson’s path)?',
        o: ['Only shipping', 'Assembly and shipping', 'Making parts, assembly and shipping', 'Everything from design'], a: 1,
        why: 'Parts are stocked, so only assembly (2 days) and shipping (1 day) remain: 3 days.' },
      { q: 'What is the main risk of make-to-stock?',
        o: ['Unsold or obsolete stock when the forecast is wrong', 'Very long delivery times', 'Too many design changes per order', 'The plant cannot use a line'], a: 0,
        why: 'MTS builds to a forecast. Delivery is fast, but if demand differs the stock may never sell.' },
      { q: 'A customer now needs parts within 3 days, but Minato works make-to-order (7 days). What helps most?',
        o: ['Buy faster trucks', 'Ask the customer to order 7 days earlier, every time, without a plan', 'Switch to engineer-to-order', 'Stock parts and move to assemble-to-order'], a: 3,
        why: 'Moving the decoupling point upstream (stocking parts) removes the make-parts stage from the customer’s wait.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Minato’s customer offers a contract for a new bracket family with 12 variants, small daily call-offs and a 2-day delivery promise. Which strategy (MTS, ATO, MTO) and which process type would you propose, and where would stock sit?',
      hint: 'Start from the promise: which stages fit in 2 days? Then ask which level of the BOM is common to all 12 variants.',
      solution: 'Stock the common parts (plates, arms) and finish to order: an assemble-to-order model with the decoupling point before final weld/assembly. Run the common parts on a line or in batches, and do the variant-specific step in a flexible cell. Keep finished-goods stock only for the few high runners (MTS) if the customer’s forecast is reliable. Plan stocked parts on a forecast and agree on forecast sharing with the customer.',
      lang: 'notes'
    }
  },
  'mfg-bom-routing': {
    quiz: [
      { q: 'One SB-100 needs 2 arms. How many arms does an order for 500 brackets need?',
        o: ['500', '250', '2,000', '1,000'], a: 3,
        why: 'Exploding the BOM: 500 × 2 = 1,000 arms. 2,000 is the number of bolts (4 per bracket).' },
      { q: 'Cut 0.4, press 0.5, weld 0.8, paint 0.3 and inspect 0.2 min per part. Which step limits output?',
        o: ['Weld', 'Cut', 'Paint', 'Inspect'], a: 0,
        why: 'The slowest step is the bottleneck: 0.8 min a part, so 75 parts an hour for the whole line.' },
      { q: 'Lead time is 3,500 minutes, run time 1,100. What is most of the rest?',
        o: ['Machine setup', 'Waiting in queues between steps', 'Inspection', 'Paint drying'], a: 1,
        why: '2,400 minutes, 69% of lead time, is waiting. This is typical: parts spend most of their time waiting, not being worked on.' },
      { q: 'What does a routing tell you that a BOM does not?',
        o: ['Which parts a product contains', 'The supplier’s price', 'The steps, work centers and times to make it', 'The customer’s order quantity'], a: 2,
        why: 'The BOM is what it is made of; the routing is how it is made: operations, work centers, setup and cycle times.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Minato’s manager wants to buy a faster paint booth (0.3 → 0.2 min a part) to “get more brackets out”. Using the routing (cut 0.4, press 0.5, weld 0.8, paint 0.3, inspect 0.2), write a short reply.',
      hint: 'Which step sets the line output? What happens to output if a non-bottleneck step gets faster?',
      solution: 'Output is set by the bottleneck, welding at 0.8 min, so the line makes 75 an hour. A faster paint booth leaves output at 75 an hour; paint already waits for weld. To get more brackets, raise weld capacity (second welding robot, shorter weld cycle, no idle weld time at breaks or changeovers) and cut the 2,400 min of queues to shorten lead time.',
      lang: 'notes'
    }
  }
});
