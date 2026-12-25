/* Hospitality & Hotels track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' fixed data (fictional hotels). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'overbooking': {
    quiz: [
      { q: 'Over the last 10 Fridays, no-shows were never below 5. The hotel overbooks by 4. How many guests are walked?', o: ['4 a night', '0', '1 a night', '8 in total'], a: 1,
        why: 'Every Friday at least 5 guests did not arrive, so the 4 extra guests always found an empty room.' },
      { q: 'Why did overbooking by 12 lose money even though every room was filled?', o: ['40 walks at ¥30,000 cost more than the margin of 80 extra rooms at ¥12,000', 'The rate fell', 'Rooms cost more to clean', 'The OTA charged more commission'], a: 0,
        why: '80 × ¥12,000 = ¥960,000 gained, 40 × ¥30,000 = ¥1,200,000 lost: −¥240,000.' },
      { q: 'Why is overbooking by the average number of no-shows (8) not the best choice here?', o: ['Averages are never useful', 'The law forbids it', 'On nights with fewer no-shows you walk guests, and a walk costs more than a room earns', 'The RMS cannot handle 8'], a: 2,
        why: 'No-shows vary from 5 to 11. At 8, seven guests were walked in 10 Fridays; 7 gave a higher gain (¥714,000 against ¥666,000).' },
      { q: 'Which is a good control that reduces the need to overbook?', o: ['Hiding the cancellation policy', 'Overbooking more on event nights', 'Walking loyal members first', 'Deposits and cancellation fees shown clearly at booking'], a: 3,
        why: 'Guests who pay a deposit or face a fee cancel earlier or arrive. Policies must be clear when the guest books.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A 200-room hotel had these no-shows on its last 8 Saturdays: 10, 12, 9, 14, 11, 10, 13, 9. Margin per filled room is ¥14,000; a walk costs ¥35,000. Compare overbooking by 9 and by 11. Which would you choose?',
      hint: 'For each level, filled rooms = sum of min(level, no-shows); walks = level × 8 − filled.',
      solution: 'By 9: every Saturday had at least 9 no-shows, so 72 rooms filled, 0 walks: 72 × ¥14,000 = ¥1,008,000. By 11: filled = 10+11+9+11+11+10+11+9 = 82, walks = 88 − 82 = 6: 82 × ¥14,000 − 6 × ¥35,000 = ¥1,148,000 − ¥210,000 = ¥938,000. Choose 9: more profit and no walked guests. Re-check before nights with events or groups.',
      lang: 'notes'
    }
  },
  'hotel-rules': {
    quiz: [
      { q: 'Which law gives the licence for running a hotel or ryokan as a business in Japan?', o: ['The Hotel Business Act (旅館業法)', 'The Private Lodging Business Act', 'The Fire Service Act', 'The personal data law (APPI)'], a: 0,
        why: 'The Hotel Business Act needs a licence from the prefecture or city, through the public health centre. Private homes rented to travellers follow the separate Private Lodging Business Act.' },
      { q: 'A visitor from overseas with no address in Japan checks in. What does the hotel record besides the usual details?', o: ['Their salary', 'Nationality, passport number and a passport copy', 'Their flight number only', 'Nothing more'], a: 1,
        why: 'Foreign visitors without an address in Japan give nationality and passport number, and the hotel keeps a copy of the passport.' },
      { q: 'A guest calls to book and reads out a card number. What is the safest way to handle payment?', o: ['Write it on the booking form', 'Email it to the accountant', 'Send the guest a secure payment link so no one writes the number down', 'Save it in the PMS notes field'], a: 2,
        why: 'Under PCI DSS, card numbers should not sit on paper or in free text. A payment link or the provider’s token keeps the number out of the hotel’s hands.' },
      { q: 'What did the 2023 change to the Hotel Business Act add?', o: ['A cap of 180 nights a year for hotels', 'A national accommodation tax', 'Free Wi-Fi in every room', 'Hotels may refuse guests who keep making unreasonable demands of staff'], a: 3,
        why: 'It lets hotels refuse guests whose repeated unreasonable demands burden staff. The 180-night cap belongs to private lodging (minpaku).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You design a self check-in kiosk for a business hotel in Japan. List the steps the guest goes through, and mark where a rule shapes the step.',
      hint: 'Follow the guest from finding the booking to getting the key and paying. Think register, passport, data and card.',
      solution: '1) Find the booking (QR code or name). 2) Fill in the register: name, address, contact (Hotel Business Act). 3) If the guest has no address in Japan: nationality and passport number, and a passport scan (register rules); the kiosk will not issue a key until done. 4) Show the privacy notice and purpose of use (APPI). 5) Pay by card through the provider’s terminal: the hotel gets a token, never the number (PCI DSS); add accommodation tax if the city has one. 6) Issue the key card. 7) A “call staff” button at every step.',
      lang: 'notes'
    }
  },
  'hotel-ai': {
    quiz: [
      { q: 'What is the best starting point for an AI project in a hotel?', o: ['The newest model on the market', 'A problem staff or guests feel every day, with a baseline', 'Whatever a competitor launched', 'The largest possible scope'], a: 1,
        why: 'Start from the problem and measure it first, so the pilot result can be compared with the baseline.' },
      { q: 'The assistant answers 45% of 3,000 monthly messages, saving 4 minutes each. How many staff hours a month is that?', o: ['90 hours', '200 hours', '45 hours', '120 hours'], a: 0,
        why: '3,000 × 45% = 1,350 answers × 4 minutes = 5,400 minutes = 90 hours.' },
      { q: 'A hand check finds the assistant promised a free late check-out the hotel does not offer. What is the best fix?', o: ['Turn the assistant off for good', 'Apologise only to that guest', 'Add the policy to the knowledge base and test again', 'Ignore it: 3% is low'], a: 2,
        why: 'Fix the source the assistant answers from, then re-test. Promises about prices and services must match policy.' },
      { q: 'Why does face recognition check-in sit in “think twice”?', o: ['It is too cheap', 'Guests never like technology', 'It cannot work in Japan', 'Face data is sensitive personal data and needs a clear purpose, consent and a normal alternative'], a: 3,
        why: 'High privacy risk: purpose, consent, retention and deletion must be clear, and guests who say no use normal check-in.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The general manager of a 150-room hotel asks you for “an AI plan”. Pick two use cases for the first year, and for each one say the problem, the measure of success and one guardrail.',
      hint: 'Use the value / effort-and-risk map: start with quick wins, plan one bigger bet.',
      solution: '1) Messaging assistant. Problem: the same questions every day, desk short of staff. Measure: share of messages answered, staff hours saved, guest rating of replies. Guardrail: hand over complaints, allergies and refunds to a person; check a sample of answers every week. 2) Review analysis. Problem: hundreds of reviews nobody reads in full. Measure: top 3 issues each month and whether they improve after a fix. Guardrail: no personal data in reports; staff read the original review before acting. Later: demand forecasting, with the revenue manager approving every rate.',
      lang: 'notes'
    }
  }
});
