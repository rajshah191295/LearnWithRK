/* Travel & Airlines track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ta-unit-math': {
    quiz: [
      { q: 'A 180-seat aircraft flies 820 km with 153 paying passengers. What is the load factor?',
        o: ['82.0%', '85.0%', '88.2%', '75.0%'], a: 1,
        why: 'Load factor = RPK ÷ ASK = (153 × 820) ÷ (180 × 820) = 153 ÷ 180 = 85.0%. The distance cancels out on a single flight.' },
      { q: 'Which number spreads revenue over every seat-kilometre, sold or empty?',
        o: ['Yield', 'Load factor', 'CASK', 'RASK'], a: 3,
        why: 'RASK = revenue ÷ ASK. Yield divides by RPK (only sold seat-km), and CASK is cost, not revenue.' },
      { q: 'CASK is ¥15 and yield is ¥20. What is the break-even load factor?',
        o: ['75%', '133%', '57%', '85%'], a: 0,
        why: 'Break-even load factor = CASK ÷ yield = 15 ÷ 20 = 75%. Below that share of seats sold, the flight loses money.' },
      { q: 'An airline cuts fares by 10% and fills the same number of seats. What happens to the break-even load factor?',
        o: ['It stays the same', 'It falls', 'It rises', 'It becomes zero'], a: 2,
        why: 'Yield falls by 10%, so CASK ÷ yield rises (75% → 83.3% in the lesson). More seats must be sold just to cover cost.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new route has 150 seats, flies 1,000 km, costs ¥14 per ASK and expects a yield of ¥20 per RPK. Work out the break-even load factor and the profit if 120 passengers fly.',
      hint: 'ASK = seats × km. Break-even LF = CASK ÷ yield. Profit = revenue − cost, where revenue = RPK × yield.',
      solution: 'ASK = 150 × 1,000 = 150,000, so cost = 150,000 × ¥14 = ¥2,100,000. Break-even LF = 14 ÷ 20 = 70% (105 passengers). With 120 passengers: RPK = 120,000, revenue = ¥2,400,000, profit = ¥300,000 (load factor 80%).',
      lang: 'notes'
    }
  },
  'ta-ticket-split': {
    quiz: [
      { q: 'A traveller pays ¥40,000 including ¥6,000 of taxes and airport charges. Who keeps the ¥6,000?',
        o: ['The airline', 'Airports and governments', 'The OTA', 'The GDS'], a: 1,
        why: 'Taxes and airport charges are only collected by the airline and passed on. They are never airline revenue.' },
      { q: 'Who usually pays the GDS booking fee?',
        o: ['The airline', 'The traveller', 'The airport', 'The card acquirer'], a: 0,
        why: 'The airline pays the GDS a fee per booking or segment for distributing its flights to agencies.' },
      { q: 'In the lesson, why does the same ticket leave the airline ¥2,000 more when sold on its own website?',
        o: ['Taxes are lower online', 'The card fee disappears', 'There is no GDS fee and no OTA commission', 'The base fare is higher'], a: 2,
        why: 'A direct sale skips the ¥800 GDS fee and the ¥1,200 commission. Taxes and the card fee still apply.' },
      { q: 'A card fee of 2% is charged on a ¥40,000 ticket. Why is it ¥800 and not 2% of the base fare?',
        o: ['It is a fixed fee', 'It is charged on the airline’s net revenue', 'Card fees apply only to taxes', 'It is charged on the whole price, taxes included'], a: 3,
        why: 'The acquirer charges on the full amount paid, ¥40,000 × 2% = ¥800, even though the taxes are not airline money.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A ¥50,000 ticket has ¥8,000 of taxes, a ¥900 GDS fee, a ¥1,500 agency commission and a 2% card fee. How much does the airline keep, and how much more would it keep if sold direct?',
      hint: 'Subtract every cut from the price. The card fee is 2% of the whole ¥50,000.',
      solution: 'Card fee = ¥1,000. Net = 50,000 − 8,000 − 900 − 1,500 − 1,000 = ¥38,600 (77.2%). Direct: 50,000 − 8,000 − 1,000 = ¥41,000, so ¥2,400 more. Net revenue still has to cover fuel, crew, aircraft and airport costs.',
      lang: 'notes'
    }
  },
  'ta-fare-classes': {
    quiz: [
      { q: 'What is a booking class (RBD)?',
        o: ['A physical cabin such as business or economy', 'A seat row number', 'A one-letter code tied to a price and rules within a cabin', 'A frequent flyer tier'], a: 2,
        why: 'Many booking classes (Y, B, M, K, Q...) share one cabin. Each has its own price, rules and availability.' },
      { q: 'With 66 seats sold, class limits Y150 B130 M100 K70 Q40 show as Y9 B9 M9 K4 Q0. Why is K only 4?',
        o: ['K’s limit is 70 and 66 seats are already sold', 'K has 4 rows', 'The airline sells 4 K seats a day', 'Four passengers cancelled'], a: 0,
        why: 'Availability = limit − seats sold = 70 − 66 = 4. Q (limit 40) is closed. Displays cap at 9.' },
      { q: 'Why is a Y fare much more expensive than a Q fare for the same seat?',
        o: ['Y seats are bigger', 'Y includes meals', 'Y is sold only in Japan', 'Y is refundable and changeable and stays open until late'], a: 3,
        why: 'The price difference buys flexibility and late availability, which business travellers value.' },
      { q: 'An hour ago the cheapest fare was ¥17,000; now it is ¥24,000. What most likely happened?',
        o: ['Taxes went up', 'The K class sold out or was closed, so M is now the cheapest open class', 'The flight changed aircraft', 'The website has a bug'], a: 1,
        why: 'Shoppers see the cheapest open class. When K closes, the lowest price jumps to M.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A friend asks why the passenger next to her paid half her fare for the same seat. Explain it in three sentences, using booking classes, rules and timing.',
      hint: 'Mention that one cabin is sold as several classes, that cheaper classes have stricter rules, and that they close as the flight fills.',
      solution: 'The airline sells the same cabin through several booking classes, each with its own price. Cheaper classes have strict rules (no refund, no changes, buy early) and only a limited number of seats. Your neighbour probably booked early in a cheap class; when those seats sold, only more expensive, more flexible classes were left.',
      lang: 'notes'
    }
  }
});
