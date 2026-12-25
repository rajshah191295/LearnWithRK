/* Semiconductors & Electronics track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples.
 * Rules are general education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'semi-supply-risk': {
    quiz: [
      { q: 'Car buyers order 10% more, yet the chip maker sees orders up 60%. What is this called?', o: ['The bullwhip effect', 'Little’s law', 'Yield loss', 'Moore’s law'], a: 0,
        why: 'Each tier adds safety stock and orders more than it sells, so swings grow up the chain.' },
      { q: 'A new chip order needs 12 weeks in the fab, 4 for test and packaging and 2 to ship. What is the lead time?', o: ['12 weeks', '14 weeks', '18 weeks', '16 weeks'], a: 2,
        why: '12 + 4 + 2 = 18 weeks, before any queue if the foundry is full.' },
      { q: 'A risk has likelihood 3 and impact 5. What is its score?', o: ['8', '15', '2', '35'], a: 1,
        why: 'Score = likelihood × impact = 3 × 5 = 15.' },
      { q: 'Which action lowers single-foundry risk the most?', o: ['Ordering more often', 'Asking the foundry to work faster', 'Switching to a bigger die', 'Qualifying a second fab'], a: 3,
        why: 'A qualified second source removes the single point of failure; in the lesson the score fell from 15 to 6.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A car-parts maker buys one microcontroller from a single fab. Build a short risk register with three risks, score each (likelihood × impact, 1–5), and suggest one mitigation for the top risk.',
      hint: 'Think about the fab, the package and materials, natural disasters and the end of life of the part.',
      solution: '1. Single fab for the part: 3 × 5 = 15.\n2. Earthquake or fire at the fab: 2 × 5 = 10.\n3. End-of-life notice: 3 × 3 = 9.\nTop risk mitigation: qualify a second fab or a pin-compatible part, and hold buffer stock until it is ready; share forecasts and sign a long-term agreement.',
      lang: 'notes'
    }
  },
  'semi-rules': {
    quiz: [
      { q: 'Which is NOT one of the four export-screening questions in the lesson?', o: ['What is the item?', 'Where is it going?', 'How much profit will it make?', 'Who will receive it?'], a: 2,
        why: 'The four questions are item, destination, recipient and end use. Profit does not change whether a licence is needed.' },
      { q: 'An order is for a common chip, but the buyer is on a denied-party list. What happens?', o: ['Stop: do not ship', 'Ship, because the chip is common', 'Ship half the order', 'Ship and report later'], a: 0,
        why: 'A listed buyer stops the order whatever the item, as with Order B in the lesson.' },
      { q: 'What does RoHS deal with?', o: ['Export licences', 'Car safety tests', 'Data protection', 'Hazardous substances such as lead in electronics'], a: 3,
        why: 'RoHS is the EU’s restriction of hazardous substances in electrical and electronic equipment.' },
      { q: 'A car chip’s fab moves one step to a new tool type. What must the supplier do first?', o: ['Nothing, if yield is the same', 'Send a product change notice so customers can assess it', 'Raise the price', 'Re-design the chip'], a: 1,
        why: 'Qualified car parts are frozen: changes need a PCN, and customers may need to requalify.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your company adds a web shop for chip samples. Describe the compliance checks the order flow should run before anything ships.',
      hint: 'Use the four questions, and think about when screening must be repeated.',
      solution: '1. Classify every product in the catalogue and store its control status.\n2. Check the destination country for each order.\n3. Screen the buyer and the ship-to address against denied-party lists, at every order, not just at sign-up.\n4. Ask about end use for controlled items; hold the order for a licence when needed.\n5. Keep records, and route unclear cases to the compliance team. (General education, not legal advice.)',
      lang: 'notes'
    }
  },
  'semi-ai-fab': {
    quiz: [
      { q: 'A model flags 110 images; 90 are real killer defects. What is its precision?', o: ['90.0%', '81.8%', '11.0%', '100%'], a: 1,
        why: 'Precision = true positives ÷ flagged = 90 ÷ 110 ≈ 81.8%.' },
      { q: 'There are 100 real killer defects and the model catches 90. What is its recall?', o: ['90.0%', '81.8%', '10.0%', '110%'], a: 0,
        why: 'Recall = true positives ÷ all real positives = 90 ÷ 100 = 90%.' },
      { q: 'You lower the model’s threshold. What usually happens?', o: ['Precision and recall both rise', 'Nothing changes', 'Both fall', 'Recall rises and precision falls'], a: 3,
        why: 'More images are flagged: more real defects are caught (recall up) but there are more false alarms (precision down).' },
      { q: 'What is virtual metrology?', o: ['Measuring wafers in a simulator only', 'A 3D model of the fab', 'Predicting a measurement from tool sensor data', 'Checking photomasks with AI'], a: 2,
        why: 'It predicts values such as film thickness from sensor data, so fewer wafers need a physical measurement.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A vendor says its defect classifier is “97% accurate”. Write three questions you would ask before using it in the fab.',
      hint: 'Think about unbalanced classes, test data and what happens after a process change.',
      solution: '1. What are precision and recall for killer defects, not overall accuracy? (With 90% nuisance images, flagging nothing is already 90% accurate.)\n2. Was it tested on images from our tools that it never saw in training?\n3. How do we monitor and retrain it after a process or tool change, and who reviews low-confidence images?',
      lang: 'notes'
    }
  }
});
