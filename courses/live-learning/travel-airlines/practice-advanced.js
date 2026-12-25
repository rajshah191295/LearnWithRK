/* Travel & Airlines track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ta-irops': {
    quiz: [
      { q: 'Minimum turn is 35 minutes and the schedule gives 40. The first flight is 60 minutes late. How late does the second flight leave?',
        o: ['60 minutes', '25 minutes', '55 minutes', '35 minutes'], a: 2,
        why: 'The turn absorbs only its 5-minute buffer, so the delay rolls on: 60 − 5 = 55 minutes.' },
      { q: 'What is a knock-on (reactionary) delay?',
        o: ['A delay caused by an earlier late flight of the same aircraft or crew', 'A delay caused by air traffic control only', 'A delay under 15 minutes', 'A delay on the first flight of the day'], a: 0,
        why: 'Knock-on delay comes from earlier delays in the rotation, not from a new cause.' },
      { q: 'Why did flight 4 become impossible with the original crew?',
        o: ['The aircraft needed maintenance', 'The airport closed', 'There were no passengers', 'It would land at 16:35, after the crew’s 16:30 duty limit'], a: 3,
        why: 'Crew duty limits are legal limits; a crew that would exceed them cannot operate the flight.' },
      { q: 'Swapping to a spare aircraft cut delay minutes from 210 to what?',
        o: ['0', '115', '60', '165'], a: 1,
        why: 'Flights 1 and 2 stay late (60 + 55 = 115); flights 3 and 4 run on time on the spare.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> No spare aircraft is available. Compare two options for the lesson’s rotation: (a) operate all four flights late with a reserve crew for flights 3–4, or (b) cancel flights 3–4. List what each costs.',
      hint: 'Think about passengers affected, delay minutes, crew, hotels, rebooking and the next day.',
      solution: '(a) All 645 passengers arrive; 210 delay minutes; a reserve crew is used; some connections are missed. (b) 335 passengers on flights 3–4 must be rebooked or refunded; the aircraft is back on time for the next day; crew limits are safe. Most airlines choose based on rebooking capacity, missed connections and the next day’s plan.',
      lang: 'notes'
    }
  },
  'ta-overbooking': {
    quiz: [
      { q: 'With a 94% show-up rate and exactly 180 bookings for 180 seats, about how many passengers show up?',
        o: ['180', '174', '169', '160'], a: 2,
        why: '180 × 0.94 ≈ 169, so about 11 seats fly empty on average.' },
      { q: 'In the lesson, which booking limit has the lowest expected cost?',
        o: ['190', '180', '196', '184'], a: 0,
        why: '190 balances empty seats (2.1 × ¥16,400) and denied boarding (0.69 × ¥40,000): ¥61,920 per flight.' },
      { q: 'What should the gate do first when a flight is oversold?',
        o: ['Deny the last passenger who booked', 'Cancel the flight', 'Upgrade everyone', 'Ask for volunteers with an offer'], a: 3,
        why: 'Volunteers first: most oversales end with someone taking an offer, and EU rules also require asking for volunteers first.' },
      { q: 'If the cost of denying a passenger rises from ¥40,000 to ¥80,000, what happens to the best limit?',
        o: ['It rises to 192', 'It falls to 188', 'It stays at 190', 'It falls to 180'], a: 1,
        why: 'Denials are now more costly, so the airline accepts fewer extra bookings: the minimum moves to 188.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your airline starts flying from Japan to an EU city. Write four points for the gate staff handbook on handling an oversold flight there.',
      hint: 'Cover volunteers, who is denied, compensation and care, and records.',
      solution: '1) Ask for volunteers first, with a clear offer. 2) If still oversold, deny boarding by a fair, written priority rule (protect families, people with reduced mobility, tight connections). 3) In the EU, pay the fixed compensation set by law and offer the required choice of refund or rerouting, plus meals and a hotel if needed. 4) Record every case for reports and for tuning the overbooking model.',
      lang: 'notes'
    }
  },
  'ta-ai-offers': {
    quiz: [
      { q: 'What does an NDC offer contain that a classic filed fare does not?',
        o: ['Taxes', 'A booking class letter', 'A bundle built for this request, such as bag and seat with pictures', 'A route'], a: 2,
        why: 'Offers are built per request and can bundle extras with rich content. Filed fares are set in advance and shown the same to everyone.' },
      { q: 'What is the aim of IATA’s ONE Order?',
        o: ['One order record instead of PNR, e-ticket and EMDs', 'One price for every passenger', 'One GDS for all airlines', 'One airline per alliance'], a: 0,
        why: 'ONE Order aims to replace the separate PNR, e-ticket and EMD records with one order.' },
      { q: 'An A/B test shows revenue per 10,000 visitors of ¥4,770,000 (control) and ¥5,296,500 (AI ranking). What is the uplift?',
        o: ['5.3%', '10.0%', '52.7%', '11.0%'], a: 3,
        why: '5,296,500 ÷ 4,770,000 − 1 = 11.0%. Without the control group you could not know.' },
      { q: 'Which is a sound guardrail for AI pricing?',
        o: ['Show a low base price and add fees at the end', 'Never price on sensitive personal data, and follow privacy law', 'Retrain only once a year whatever happens', 'Let the model approve maintenance releases'], a: 1,
        why: 'Fair, transparent pricing within privacy law (APPI, GDPR) builds trust; safety sign-off stays with certified people.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Marketing wants to show higher prices to visitors on expensive phones. Write a short reply with your recommendation.',
      hint: 'Think of fairness, trust, law, and a better alternative that still raises revenue.',
      solution: 'I recommend we do not. Pricing on device signals looks unfair, risks bad press and may raise privacy questions. Instead, test better bundles and ranking (for example Standard first for long trips) against a control group, keep the total price transparent, and measure revenue per visitor and complaints together.',
      lang: 'notes'
    }
  }
});
