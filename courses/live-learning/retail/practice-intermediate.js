/* Retail track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pos-systems': {
    quiz: [
      { q: 'When the POS scans a JAN code, where does it get the item’s name and price?', o: ['From the barcode itself', 'From the data warehouse', 'From the supplier by EDI', 'From the item (price) master'], a: 3,
        why: 'The barcode holds only a number. The POS looks it up in the item master, which HQ’s merchandising system maintains.' },
      { q: 'Which system in the sample architecture links baskets to a customer over time (ID-POS)?', o: ['CRM / loyalty', 'ERP / accounting', 'DC / WMS', 'Store back office'], a: 0,
        why: 'The member ID read at the till ties each transaction to a customer in the CRM / loyalty system.' },
      { q: 'How do orders usually travel from HQ to suppliers in a modern chain?', o: ['By phone from each store', 'Through the POS receipt printer', 'As data by EDI', 'Through the data warehouse'], a: 2,
        why: 'EDI (electronic data interchange) sends orders, delivery notes and invoices as data between companies.' },
      { q: 'A wrong price appears at every till in the chain this morning. What is the most likely cause?', o: ['A broken scanner in one store', 'A bad change in the central item/price master', 'A customer used the wrong point card', 'The DC delivered late'], a: 1,
        why: 'One master feeds every till, so a single bad master change shows up everywhere at once. A local fault would hit one store.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A chain wants its web shop to show “in stock at your store”. Using the systems map, list which systems must share data, and what data flows between them.',
      hint: 'Follow one item: where is its stock counted, where are sales recorded, and which system serves the web page?',
      solution: 'POS → store back office: sales decrease store stock in near real time.\nStore back office / MD system: book stock per store and SKU, plus deliveries from the DC.\nE-commerce / OMS: reads store stock (minus a buffer) for the product page and reserves units for pickup orders.\nItem master: the same SKU code and name everywhere, so web and store records match.',
      lang: 'notes'
    }
  },
  'replenishment': {
    quiz: [
      { q: 'Forecast 12 a day, lead time 3 days, safety stock 14. What is the reorder point?', o: ['36', '50', '26', '60'], a: 1,
        why: 'Demand in the lead time (12 × 3 = 36) plus safety stock (14) = 50. 36 is the reorder point with no safety stock.' },
      { q: 'In the spike week, what happened with the reorder point at 36 (no safety stock)?', o: ['Nothing changed', 'Too much stock arrived', 'The shelf was empty on day 5 and 10 sales were lost', 'The order arrived a day early'], a: 2,
        why: 'Stock fell to 3 on day 4 and 0 on day 5 before the order arrived, losing 10 sales. With safety stock the shelf never emptied.' },
      { q: 'What did the safety stock cost in that example?', o: ['Higher average stock: 41.4 units instead of 29.4', 'Nothing at all', 'Two extra orders', 'Lower sales'], a: 0,
        why: 'The buffer raises average stock, which ties up cash and space. That is the trade-off for fewer stockouts.' },
      { q: 'The system says 23 units, but only 19 are on the shelf. What is the main risk?', o: ['The order comes too early', 'The order comes too late, because the system thinks there is more stock', 'Prices will be wrong', 'The supplier will cancel'], a: 1,
        why: 'Phantom stock delays the reorder trigger, so the shelf can run out before the next order arrives.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A drink sells about 20 a day. The supplier delivers 4 days after ordering. You want a safety stock of 2 days of sales. Find the reorder point, and say what changes if the supplier moves to 2-day delivery.',
      hint: 'Reorder point = daily demand × lead time + safety stock. Safety stock here is 2 × daily demand.',
      solution: 'Safety stock = 2 × 20 = 40. Reorder point = 20 × 4 + 40 = 120.\nWith a 2-day lead time: 20 × 2 + 40 = 80. You can hold 40 fewer units on average for the same protection, freeing cash and shelf space.',
      lang: 'notes'
    }
  },
  'store-kpis': {
    quiz: [
      { q: 'Kita store sells ¥360M a year on 400 m². What are its sales per m²?', o: ['¥90,000', '¥620,000', '¥9,000,000', '¥900,000'], a: 3,
        why: '¥360,000,000 ÷ 400 = ¥900,000 per m² per year. Store B, the same size, makes ¥620,000.' },
      { q: '1,200 gift sets were received and 900 sold. What is the sell-through?', o: ['75%', '33%', '25%', '133%'], a: 0,
        why: 'Sell-through = units sold ÷ units received = 900 ÷ 1,200 = 75%. The other 300 must be marked down or returned.' },
      { q: 'Gross margin ¥108M, average stock at cost ¥24M. What is the GMROI?', o: ['10.5', '0.22', '4.5', '3.0'], a: 2,
        why: 'GMROI = gross margin ÷ average stock at cost = 108 ÷ 24 = 4.5. 10.5 is the stock turnover (cost of goods ÷ stock).' },
      { q: 'Sales fall. Which KPI tree split helps you find the cause first?', o: ['Rent × floor area', 'Customers × average basket', 'Margin × markup', 'Shrink × turnover'], a: 1,
        why: 'Sales = customers × average basket. It tells you whether fewer people came or each spent less.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Category A: gross margin ¥12M, average stock ¥3M. Category B: gross margin ¥15M, average stock ¥6M. The manager wants to give B more space “because it makes more margin”. Do you agree?',
      hint: 'Compute the GMROI of each category, and think about what extra space usually needs: more stock.',
      solution: 'GMROI A = 12 ÷ 3 = 4.0; GMROI B = 15 ÷ 6 = 2.5.\nB earns more margin in total, but A earns much more per yen of stock. Before giving B more space, check B’s sales per m² and sell-through; growing A (or cutting slow stock in B) may earn more for the same cash.',
      lang: 'notes'
    }
  }
});
