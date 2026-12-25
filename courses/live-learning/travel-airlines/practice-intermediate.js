/* Travel & Airlines track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ta-pnr-life': {
    quiz: [
      { q: 'A PNR shows the status HK but no ticket number. What is the booking?',
        o: ['Confirmed and paid', 'Flown', 'A reservation that is not yet paid', 'Cancelled'], a: 2,
        why: 'HK means the seat is held. Without a ticket the booking is only a promise and may be cancelled at the ticketing time limit.' },
      { q: 'How many coupons does the e-ticket for a round trip with one flight each way hold?',
        o: ['Two', 'One', 'Four', 'It depends on the price'], a: 0,
        why: 'An e-ticket holds one coupon per flight, so a simple round trip has two.' },
      { q: 'Hanami paid ¥35,000 (two coupons at ¥17,000 and a ¥1,000 seat for the outbound). After the outbound flight, how much is earned revenue?',
        o: ['¥35,000', '¥17,000', '¥34,000', '¥18,000'], a: 3,
        why: 'Revenue is earned when a coupon is flown: ¥17,000 fare + ¥1,000 seat. The return coupon (¥17,000) stays unearned.' },
      { q: 'Which system checks passengers in and records who boarded?',
        o: ['Revenue management', 'The departure control system (DCS)', 'The GDS', 'Revenue accounting'], a: 1,
        why: 'The DCS handles check-in, boarding and load control at the airport.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A traveller changes her return flight to a day later. List the records that must change, in order, so that the PNR, ticket and accounting still agree.',
      hint: 'Think of the itinerary line, inventory, the ticket coupon, any EMD and what revenue accounting sees.',
      solution: '1) Cancel the old return segment in the PNR and release its seat in inventory. 2) Book the new flight (new segment, HK). 3) Reissue (exchange) the ticket so the new coupon matches the new flight, collecting any fare difference or fee. 4) Move or reissue any EMD for the return seat. 5) Revenue accounting now holds the new coupon as unearned until it is flown.',
      lang: 'notes'
    }
  },
  'ta-systems-map': {
    quiz: [
      { q: 'Which three modules make up a passenger service system (PSS) in the lesson?',
        o: ['Reservations, inventory, departure control', 'Loyalty, payments, operations', 'GDS, NDC, website', 'Revenue management, fares, accounting'], a: 0,
        why: 'The PSS core is reservations (PNRs, tickets), inventory (seats per class) and departure control (airport).' },
      { q: 'The airline sees 2,000,000 searches for 4,000 bookings. What does this look-to-book ratio suggest?',
        o: ['Prices are too low', 'The website is broken', 'Searches should often be served from caches', 'The GDS should be switched off'], a: 2,
        why: 'At 500 searches per booking, sending every search to the PSS would be costly, so shopping results are often cached.' },
      { q: 'What does NDC let an airline do that classic GDS selling does not?',
        o: ['Avoid all taxes', 'Build its own rich offers (bundles, seat maps, pictures) for agencies', 'Skip payment checks', 'Fly without a PSS'], a: 1,
        why: 'NDC is an IATA messaging standard that lets the airline send its own offers to agencies through APIs.' },
      { q: 'Where do flown coupons go after the flight?',
        o: ['Back to the GDS', 'To the fare filing system', 'To the departure control system only', 'To revenue accounting and loyalty'], a: 3,
        why: 'Revenue accounting earns the revenue and settles with partners; loyalty credits miles.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The airline moves a flight two hours earlier. Trace which boxes on the systems map must react and what each one does.',
      hint: 'Follow the change from the schedule to inventory, reservations, tickets, passengers, agencies, crew and data.',
      solution: 'Inventory gets the new times; reservations update every PNR on the flight and flag connections that no longer work; tickets may need reissue; passengers are told through the app, and agencies through GDS and NDC messages; operations and crew rosters change; loyalty and accounting are unaffected until the flight is flown; the data platform records the change for reports.',
      lang: 'notes'
    }
  },
  'ta-airline-kpis': {
    quiz: [
      { q: '717 of 834 operated flights arrived within 15 minutes of schedule. What is on-time performance?',
        o: ['85.4%', '86.0%', '99.3%', '83.0%'], a: 1,
        why: 'OTP = on time ÷ operated = 717 ÷ 834 = 86.0%. The 6 cancelled flights are not in this number.' },
      { q: 'Why should OTP be read together with the completion factor?',
        o: ['Cancelling late flights can raise OTP while hurting passengers', 'They always move together', 'Completion factor includes OTP', 'Regulators require it'], a: 0,
        why: 'In the lesson, cancelling 10 late flights lifts OTP to 87.0% while completion falls to 98.1%.' },
      { q: 'Total cost is ¥1,800 M, of which fuel is ¥540 M, over 120 M ASK. What is CASK ex-fuel?',
        o: ['¥15.0', '¥4.5', '¥10.5', '¥12.0'], a: 2,
        why: '(1,800 − 540) ÷ 120 = ¥10.5 per ASK. It shows cost control without fuel price swings.' },
      { q: 'RASK is ¥16.0 and CASK is ¥15.0. What is the operating margin?',
        o: ['1.0%', '15.0%', '93.8%', 'About 6.3%'], a: 3,
        why: 'Margin = (RASK − CASK) ÷ RASK = 1 ÷ 16 = 6.25%, about 6.3%.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Next week load factor rises from 83% to 88%, but RASK falls. Write a short note to the commercial director explaining what probably happened and which KPI to look at next.',
      hint: 'RASK combines load factor and yield.',
      solution: 'If RASK fell while load factor rose, yield must have fallen more than load factor rose: we filled seats with cheaper fares (sales, low classes open too long). Next, check yield by route and booking class and the booking curve, and compare RASK with CASK to see whether the extra passengers paid for themselves.',
      lang: 'notes'
    }
  }
});
