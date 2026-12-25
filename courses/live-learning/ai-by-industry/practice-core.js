/* AI Use Cases by Industry track — "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'five-types': {
    quiz: [
      { q: 'A hotel wants to know how many rooms will be booked on each night next month. Which type is this?',
        o: ['Detect', 'Predict', 'Recommend', 'Generate'], a: 1,
        why: 'The output is a number about the future, so it is Predict. Detect would flag unusual bookings; Recommend would rank rooms for one guest.' },
      { q: 'In the lesson, one card payment of <b>¥96k</b> stood out from a usual <b>¥3k</b>. What kind of output does Detect give?',
        o: ['A forecast of next month’s payments', 'A ranked list of payments', 'A flag on the case that does not fit', 'A new payment written by the model'], a: 2,
        why: 'Detect marks the unusual case (a flag) so a person or a system can act on it.' },
      { q: 'Which use case is most clearly <b>Automate</b>?',
        o: ['Drafting a reply that an agent edits and sends', 'Showing five products a shopper may like',
          'Estimating which customers may cancel next month', 'Reading supplier invoices, matching them to orders and paying them'], a: 3,
        why: 'Automate finishes a task end to end. The others give a draft, a list or a prediction that a person still acts on.' },
      { q: 'Why does an Automate use case usually need more guardrails than a Predict one?',
        o: ['Because the system acts by itself, so mistakes reach customers or money directly', 'Because automation always uses a larger model',
          'Because forecasts never contain errors', 'Because automation cannot be measured'], a: 0,
        why: 'With a forecast a person still decides. An automation acts on its own, so it needs limits, logs, monitoring and a way to stop it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A city bus company lists five ideas: (1) estimate passengers per route next week, (2) spot buses whose engine sounds abnormal, (3) suggest the best route to a rider in the app, (4) write the monthly service report, (5) rebuild the timetable automatically when a bus breaks down. Label each with its type and say which one needs the most human checking before go-live.',
      hint: 'For each idea ask what the output is: a number, a flag, a ranked list, new text, or a finished task.',
      solution: '1 Predict (a number about the future). 2 Detect (a flag on an unusual engine). 3 Recommend (ranked routes for one rider). 4 Generate (a draft report a person checks). 5 Automate (the system changes the timetable itself). Idea 5 needs the most checking: it acts without a person, so it needs limits (for example only small changes), alerts to a dispatcher and an easy way to undo.',
      lang: 'notes'
    }
  },
  'problem-to-type': {
    quiz: [
      { q: 'What should you ask first when someone says “we want AI for this”?',
        o: ['Which model or vendor should we use?', 'What output would solve the problem?', 'How large is the training data?', 'Can we build a chatbot?'], a: 1,
        why: 'The output (a number, a flag, a list, a draft or a finished task) tells you the type. Tools come later.' },
      { q: 'Midori Retail wants to “give 10% off orders over ¥5,000”. What is the best approach?',
        o: ['Train a model on past orders', 'Use a recommender to pick who gets the discount', 'Write it as a simple rule', 'Generate a discount for each order'], a: 2,
        why: 'The rule is known and fixed, so a one-line rule is cheaper, clearer and easier to test than AI.' },
      { q: 'In the lesson, how many of the six requests needed AI?',
        o: ['5', '6', '4', '3'], a: 0,
        why: 'Five requests mapped to an AI type; the discount was a plain rule.' },
      { q: 'Which pair shows a <b>chained</b> use case?',
        o: ['Forecast demand, then show the forecast in a report', 'Detect a possible fraud, then automatically hold the payment',
          'Write product texts, then translate them by hand', 'Recommend products, then count the clicks'], a: 1,
        why: 'The Detect flag feeds an Automate step that acts on it. Without the second step the flag saves no money.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An HR team sends four requests: (a) “Which new hires are likely to leave within a year?” (b) “Answer staff questions about the leave policy.” (c) “Pay a ¥10,000 bonus to anyone with 10 years of service.” (d) “Flag expense claims that look unusual.” Give each a type, or say “no AI”, and name the output in a few words.',
      hint: 'Look for the requests whose rule you could write down today.',
      solution: '(a) Predict: a risk score for each new hire. (b) Generate: a drafted answer based on the policy document, with a link to the source. (c) No AI: a rule on service years. (d) Detect: a flag on each unusual claim, which could later feed an Automate step that holds payment until checked.',
      lang: 'notes'
    }
  },
  'where-it-fits': {
    quiz: [
      { q: 'In the lesson’s fit table, which type had the highest total?',
        o: ['Detect (13)', 'Automate (12)', 'Recommend (8)', 'Predict (14)'], a: 3,
        why: 'Predict scored 14 of 15: every industry forecasts something, and most already keep the history it needs.' },
      { q: 'Why does Recommend score low in manufacturing in the lesson?',
        o: ['Factories have no data', 'There are few situations where a person picks from many options', 'Recommenders are illegal in factories', 'Recommenders only work with text'], a: 1,
        why: 'Recommend pays off where people choose from many items, as in shops and financial products. A factory floor has few such choices.' },
      { q: 'A team proposes an AI dashboard that “gives insights” but changes no decision. Which problem does it have?',
        o: ['It moves none of the value levers', 'It uses the wrong model type', 'It needs more data', 'It is too risky'], a: 0,
        why: 'A use case must grow revenue, cut cost or lower risk. Insights that change no decision move none of these.' },
      { q: 'Which data does a <b>Detect</b> use case most need?',
        o: ['A product catalogue', 'Only a list of normal cases', 'Normal cases plus known bad cases', 'Well-written documents'], a: 2,
        why: 'To learn what “wrong” looks like and to test it, you need many normal cases and some labelled bad ones.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Pick an industry not in the lesson (for example hotels, education or farming). Rate the five types 1–3 for it, name one use case for each type rated 3, and say which value lever it moves.',
      hint: 'Think about where the money is made and lost in that industry, and which data it already keeps.',
      solution: 'Example, hotels: Predict 3 (room demand for pricing → revenue), Recommend 2 (room upgrades), Generate 2 (guest replies), Detect 1 (payment fraud), Automate 2 (check-in). Predict is the best first use case: booking history already exists and the result is easy to measure against real bookings.',
      lang: 'notes'
    }
  }
});
