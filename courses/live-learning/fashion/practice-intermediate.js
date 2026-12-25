/* Fashion & Apparel track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' fixed data (fictional companies and figures). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'size-curve': {
    quiz: [
      { q: 'A size curve says M is 34% of sales. How many M units go into a buy of 1,000?', o: ['200', '220', '340', '400'], a: 2,
        why: '1,000 × 34% = 340. Equal stacks would give 200 and leave M short.' },
      { q: 'What is a broken size run?', o: ['A size label printed wrongly', 'A style whose core sizes have sold out, so the leftover edge sizes sell slowly', 'A pre-pack with a missing unit', 'A size that the factory stopped making'], a: 1,
        why: 'Shoppers who wear M find only XS and XL, so the style looks sold out and needs a markdown.' },
      { q: 'Why should a size curve be built from weeks when every size was in stock?', o: ['Those weeks have higher prices', 'Stock-outs hide demand, so popular sizes look smaller than they are', 'It makes the file smaller', 'Suppliers ask for it'], a: 1,
        why: 'When a size is out of stock its sales stop but its demand does not. The curve would under-buy that size again.' },
      { q: 'A pre-pack has the ratio 1-2-3-2-1. How many units are in one pack?', o: ['5', '6', '8', '9'], a: 3,
        why: '1 + 2 + 3 + 2 + 1 = 9 units: one carton, one scan for the store.' }
    ],
    tryit: {
      task: '<b>Split a buy.</b> You buy 2,400 units of a shirt. Last season’s size curve (from weeks with full stock) was S 15%, M 35%, L 30%, XL 20%. Work out units per size, and say how you would treat a small city store that sells more S and M.',
      hint: 'Multiply the total by each share, and check the four numbers add up to 2,400.',
      solution: 'S 360, M 840, L 720, XL 480 (total 2,400).\nFor the city store, use a separate curve for its store cluster (for example S 25%, M 40%, L 25%, XL 10%) when allocating, or send packs with more S and M. Keep watching sell-through by size and adjust next season.',
      lang: 'notes'
    }
  },
  'open-to-buy': {
    quiz: [
      { q: 'A line received 10,000 units and has sold 4,100. What is its sell-through?', o: ['4.1%', '41%', '59%', '410%'], a: 1,
        why: 'Sell-through = sold ÷ received = 4,100 ÷ 10,000 = 41%.' },
      { q: 'Stock is 5,900 units and this week’s sales were 1,100. What are the weeks of cover?', o: ['About 5.4', 'About 1.9', 'About 0.2', 'About 11'], a: 0,
        why: 'Weeks of cover = stock ÷ weekly sales = 5,900 ÷ 1,100 ≈ 5.4 weeks at today’s rate.' },
      { q: 'Planned sales 4,000, planned end stock 6,000, opening stock 7,000, on order 2,000. What is the open-to-buy?', o: ['3,000', '−1,000', '2,000', '1,000'], a: 3,
        why: 'OTB = 4,000 + 6,000 − 7,000 − 2,000 = 1,000 units still free to buy.' },
      { q: 'OTB for next month comes out below zero. What does it mean?', o: ['The buyer can order more', 'Too much is already owned or on order for the plan: delay, cancel or mark down', 'Sales are running hot', 'The data is wrong'], a: 1,
        why: 'A negative OTB means stock plus orders exceed what the plan needs. React before the stock arrives.' }
    ],
    tryit: {
      task: '<b>Run the Monday meeting.</b> Week 6 of an 8-week line: received 6,000, sold 3,000, this week’s sales 400. Work out sell-through and weeks of cover. Is a markdown or a chase more likely, and why?',
      hint: 'Stock = received − sold. Compare the weeks of cover with the weeks of season left.',
      solution: 'Sell-through = 3,000 ÷ 6,000 = 50%. Stock = 3,000; cover = 3,000 ÷ 400 = 7.5 weeks, but only 2 weeks of season are left. The line has far too much stock, so a markdown is likely, not a chase. Check which colours and sizes are slow before cutting every SKU.',
      lang: 'notes'
    }
  },
  'fashion-systems': {
    quiz: [
      { q: 'What is a SKU in fashion?', o: ['A style in all its colours', 'One style in one colour and one size', 'A carton of mixed sizes', 'One store’s whole range'], a: 1,
        why: 'Style × colour × size = SKU. It is the unit that is planned, bought, counted and sold.' },
      { q: '300 styles × 4 colours × 5 sizes. How many SKUs?', o: ['1,200', '1,500', '6,000', '60,000'], a: 2,
        why: '300 × 4 × 5 = 6,000 SKUs. Across 800 stores that is 4,800,000 stock positions.' },
      { q: 'Which system usually holds tech packs and bills of materials?', o: ['PLM', 'POS', 'WMS', 'OMS'], a: 0,
        why: 'PLM (product lifecycle management) is where styles are designed, specified and costed.' },
      { q: 'What does the data platform add to the loop?', o: ['It prints labels', 'It replaces the ERP', 'It ships online orders', 'It brings sales and stock back to planning for the weekly reforecast'], a: 3,
        why: 'Sales flow back each night, so planners can chase, hold or mark down by SKU and store.' }
    ],
    tryit: {
      task: '<b>Find the data owner.</b> A retailer’s reports never match: PLM calls a colour “Navy”, the ERP “NVY” and the POS “09”. Propose who should own the colour master and how the other systems should get it.',
      hint: 'Where is the colour first created? Think “one source, many copies”.',
      solution: 'PLM should own style and colour, because they are created there during design. Publish the item master (style, colour code and name, sizes, JAN codes) from one place to ERP, planning, WMS and POS through an integration, and forbid local edits. Map old codes once and keep the mapping table for history.',
      lang: 'notes'
    }
  }
});
