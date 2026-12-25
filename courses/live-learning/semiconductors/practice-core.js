/* Semiconductors & Electronics track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'semi-business-models': {
    quiz: [
      { q: 'Kitsune Logic designs and sells chips but owns no factory. What is its business model?', o: ['Foundry', 'IDM', 'Fabless', 'OSAT'], a: 2,
        why: 'A fabless company designs and sells chips and pays a foundry to make the wafers.' },
      { q: 'What does an OSAT do?', o: ['Cuts, packages and tests chips for other companies', 'Sells design software', 'Makes wafers for other companies', 'Designs processor cores'], a: 0,
        why: 'OSAT means outsourced semiconductor assembly and test: the back-end work done for chip companies.' },
      { q: 'Kitsune sells a chip for $20. The wafer share is $6, test and packaging $2, royalties $1. What gross margin does it keep?', o: ['$14 (70%)', '$9 (45%)', '$12 (60%)', '$11 (55%)'], a: 3,
        why: '$20 − $6 − $2 − $1 = $11, which is 55% of the price. That margin pays for design, sales and profit.' },
      { q: 'Why do many memory and power chip makers stay IDMs?', o: ['Foundries refuse to make memory', 'Their own process know-how is a key advantage', 'Design software is too expensive for them', 'The law requires it'], a: 1,
        why: 'In memory, power and analog chips, the manufacturing process itself is much of the product’s value, so they keep it in-house.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A start-up designs a small sensor chip and plans to sell 2 million a year. Its founder wants to build a factory. Explain which business model you would recommend and list the four kinds of partner it will need.',
      hint: 'Compare the cost of a fab with the start-up’s volume. Then follow the chip from design tools to the customer.',
      solution: 'Recommend fabless: a fab costs far more than 2 million chips a year could ever repay.\nPartners:\n1. EDA and IP vendors: design software and licensed blocks.\n2. A foundry: makes the wafers.\n3. An OSAT: tests and packages the chips.\n4. Distributors or direct sales to device makers (and an EMS company builds their boards).',
      lang: 'notes'
    }
  },
  'semi-flow': {
    quiz: [
      { q: 'In a chip company, what does “front-end” mean?', o: ['The website for customers', 'Wafer fabrication: building transistors and wiring', 'Packaging the chip', 'Sales and marketing'], a: 1,
        why: 'In chip making, the front-end is wafer fabrication. The back-end is dicing, packaging and final test.' },
      { q: 'Why are dies tested on the wafer before packaging?', o: ['So nobody pays to package bad dies', 'Because packaged chips cannot be tested', 'To make the wafer lighter', 'To check the photomasks'], a: 0,
        why: 'Probe test marks failing dies, so only good dies go on to the more costly packaging step.' },
      { q: 'Why is each chip tested again after packaging?', o: ['Customers ask for two reports', 'The wafer test is only a sample', 'Packaging can damage or change a good die', 'To measure the package colour'], a: 2,
        why: 'Sawing, mounting and moulding can break or change a die, so a final test checks the finished part.' },
      { q: 'What does an EMS company do?', o: ['Designs chips', 'Makes photomasks', 'Runs a wafer fab', 'Solders chips and other parts onto boards for brand owners'], a: 3,
        why: 'EMS means electronics manufacturing services: building boards and products, such as the camera board in the lesson.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A camera maker asks why the KL-7 chip it orders today will take months to arrive. Write a short answer that walks through the stages after design.',
      hint: 'Name each stage from the lesson and give a rough time where you can: fab, probe, back-end, shipping.',
      solution: 'After design, each order goes through:\n1. Wafer fab (front-end): hundreds of steps, often 2–4 months.\n2. Wafer test (probe): every die is checked.\n3. Back-end: dicing, packaging and final test, a few more weeks.\n4. Shipping to you or your EMS partner.\nSo a new order can take several months, which is why we ask for forecasts early.',
      lang: 'notes'
    }
  },
  'semi-yield-cost': {
    quiz: [
      { q: 'A $10,000 wafer gives 640 gross dies and 579 good dies. What is the cost per good die?', o: ['$15.63', '$17.27', '$10.00', '$579'], a: 1,
        why: 'Divide by good dies, not gross dies: $10,000 ÷ 579 = $17.27.' },
      { q: 'With the Poisson model and D0 = 0.1 per cm², what is the yield of a 1 cm² die?', o: ['About 99%', 'About 67%', 'About 90.5%', 'About 50%'], a: 2,
        why: 'Y = e^(−D0·A) = e^(−0.1 × 1) ≈ 0.905, so about 90.5%.' },
      { q: 'Why does a 400 mm² die cost about 6× a 100 mm² die, not 4×?', o: ['Big dies need more masks', 'The foundry charges more per wafer', 'Packaging is larger', 'Fewer fit on the wafer and each is more likely to catch a defect'], a: 3,
        why: 'Only 143 big dies fit (more edge loss too), and yield falls from 90.5% to 67%. Both effects multiply.' },
      { q: 'Defect density rises from 0.1 to 0.5 per cm². What happens to the KL-7’s cost per good die?', o: ['It rises from $17.27 to $25.77', 'It stays the same', 'It doubles to $34.54', 'It falls, because the wafer is cheaper'], a: 0,
        why: 'Good dies fall from 579 to 388, so the same $10,000 is shared by fewer chips: $25.77 each.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A 300 mm wafer costs $8,000. Your die is 50 mm² and D0 is 0.2 per cm². Estimate the gross dies, the yield (Poisson) and the cost per good die. Show your working.',
      hint: 'Gross ≈ π·150²/50 − π·300/√(2·50). Yield = e^(−D0·A), with A in cm² (50 mm² = 0.5 cm²).',
      solution: 'Gross dies ≈ 70,686 ÷ 50 − 942.5 ÷ 10 = 1,413.7 − 94.2 → 1,319.\nYield = e^(−0.2 × 0.5) = e^(−0.1) ≈ 90.5%.\nGood dies ≈ 1,319 × 0.905 → 1,193.\nCost per good die ≈ $8,000 ÷ 1,193 ≈ $6.71 (before test and packaging).',
      lang: 'notes'
    }
  }
});
