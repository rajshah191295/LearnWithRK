/* Travel & Airlines track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ta-japan-market': {
    quiz: [
      { q: 'Which are Japan’s two full-service airline groups?',
        o: ['Peach and Zipair', 'JAL and ANA', 'Haneda and Narita', 'JR East and JR Central'], a: 1,
        why: 'JAL (oneworld) and ANA (Star Alliance). Peach and Zipair are low-cost carriers; Haneda and Narita are airports.' },
      { q: 'What does the “4-hour wall” describe?',
        o: ['The maximum flight time in Japan', 'A crew duty rule', 'Rail takes most travellers when the train trip is under about 4 hours', 'The time before departure when check-in closes'], a: 2,
        why: 'It is a rule of thumb for competition between the Shinkansen and air.' },
      { q: 'What is the Japanese government’s inbound visitor target for 2030?',
        o: ['60 million a year', '36.9 million a year', '31.9 million a year', '100 million a year'], a: 0,
        why: '36.9 million was the 2024 record and 31.9 million the 2019 figure; the 2030 target is 60 million.' },
      { q: 'Which period is a domestic travel peak in Japan?',
        o: ['Early February', 'The rainy season in June', 'Mid-November', 'Golden Week'], a: 3,
        why: 'New Year, Golden Week and Obon are the big domestic peaks.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are planning the test strategy for a Japanese airline’s new booking site. Write four points that come from the Japan market.',
      hint: 'Think of peaks, languages, rail competition and client expectations.',
      solution: '1) Load-test for the day holiday fares open and for New Year, Golden Week and Obon. 2) Test every language the visitor market needs (Japanese, English, Chinese, Korean and more), including names and payment methods. 3) Test trips that combine flights with rail or hotels if the site sells them. 4) Agree detailed test specifications and evidence with the client up front.',
      lang: 'notes'
    }
  },
  'ta-ndc-case': {
    quiz: [
      { q: 'Why did Kumo Travel want an NDC connection?',
        o: ['To stop using any GDS', 'To avoid paying taxes', 'Hoshi Air sold its bundles and best fares only through NDC', 'To run its own airline'], a: 2,
        why: 'The goal was access to the airline’s NDC content; the GDS stayed for other airlines.' },
      { q: '24,000 NDC bookings earn ¥450 more each, and 8% need manual servicing at ¥2,500. What is the yearly net benefit?',
        o: ['¥6.0 M', '¥10.8 M', '¥4.8 M', '¥8.4 M'], a: 0,
        why: '24,000 × 450 = ¥10.8 M; 1,920 × 2,500 = ¥4.8 M; net ¥6.0 M.' },
      { q: 'What was missing from the MVP?',
        o: ['Shopping', 'Payment', 'Pricing', 'Servicing: changes, refunds and schedule changes'], a: 3,
        why: 'The MVP covered shop, price, order and pay. After-sale servicing was done by hand.' },
      { q: 'After automating servicing (build total ¥21 M, net ¥9.6 M a year), what is the payback?',
        o: ['3.0 years', 'About 2.2 years', '1.0 year', '5.0 years'], a: 1,
        why: '21 ÷ 9.6 ≈ 2.2 years, faster than the 3.0 years before the fix.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Another agency asks you to scope its NDC project. Write the five work items you would put in phase 1, and say why.',
      hint: 'Remember what surprised Kumo Travel.',
      solution: '1) Shopping and pricing. 2) Order and payment. 3) Servicing: voluntary changes and refunds through the order API. 4) Schedule-change messages that update orders and alert agents. 5) Mid-office and accounting for orders, plus reports. Servicing is in phase 1 because manual servicing cost decided the business case last time.',
      lang: 'notes'
    }
  },
  'ta-typhoon-day': {
    quiz: [
      { q: 'Why did Hoshi Air cancel flights the evening before the typhoon?',
        o: ['To save fuel', 'Airports require 24 hours’ notice', 'To keep aircraft and crew positioned for recovery and passengers away from crowded terminals', 'To sell more tickets'], a: 2,
        why: 'An early, planned decision keeps the recovery under control and lets passengers change plans calmly.' },
      { q: '42 flights with 150 passengers each are cancelled. How many passengers must be re-accommodated?',
        o: ['6,300', '4,968', '3,888', '7,560'], a: 0,
        why: '42 × 150 = 6,300.' },
      { q: 'Later flights had 3,888 free seats and 6 extra flights added 1,080. How many passengers were left to refund or move to a later date?',
        o: ['1,080', '900', '432', '1,332'], a: 3,
        why: '6,300 − 4,968 = 1,332: 900 took a refund and 432 chose a later date.' },
      { q: 'What is a blameless review?',
        o: ['A review that finds the person at fault', 'A review of systems and decisions to improve, without blaming individuals', 'A legal investigation', 'A customer survey'], a: 1,
        why: 'Blameless reviews focus on what to change, so people share what really happened.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Draft the first app message to passengers on a cancelled flight the evening before a typhoon (3–4 sentences).',
      hint: 'Say what happened, what the passenger can do now, and that fees are waived.',
      solution: 'Your flight ZZ 103 tomorrow at 13:00 has been cancelled because of the typhoon. We have held a seat for you on ZZ 9103 at 07:30 the next morning: tap to accept, or pick another flight. You can also change to a later date or get a full refund with no fee. We are sorry for the trouble and will keep you updated here.',
      lang: 'notes'
    }
  }
});
