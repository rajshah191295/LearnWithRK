/* Hospitality & Hotels track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' fixed data (fictional hotels). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hotel-money': {
    quiz: [
      { q: 'Hotel Sora Kanda sold 96 of its 120 rooms at an average rate of ¥15,000. What is tonight’s rooms revenue?', o: ['¥1,800,000', '¥1,440,000', '¥1,900,000', '¥360,000'], a: 1,
        why: 'Rooms revenue = rooms sold × average rate = 96 × ¥15,000 = ¥1,440,000. ¥1,800,000 would be all 120 rooms; ¥1,900,000 is total revenue with F&B and other.' },
      { q: 'Why does one more room sold add so much profit?', o: ['Rooms have no costs at all', 'Guests always buy dinner too', 'Most costs are fixed; the extra room only adds cleaning, laundry and amenities', 'Taxes are lower on the last room'], a: 2,
        why: 'Building, staff and loans are paid anyway. The extra room costs about ¥3,000 in the lesson, so a ¥15,000 sale adds about ¥12,000 of profit.' },
      { q: 'Which department usually keeps the highest share of its revenue as profit?', o: ['Food & beverage', 'Spa', 'Parking', 'Rooms'], a: 3,
        why: 'Rooms kept 75% in the lesson; F&B only 30%, because food and kitchen staff cost a lot.' },
      { q: 'What does GOP (gross operating profit) leave out?', o: ['Rent, management fees, loans and taxes', 'Housekeeping wages', 'Food costs', 'Booking commissions'], a: 0,
        why: 'GOP is department profits minus undistributed costs, before rent, fees, loans and taxes. It shows how well the hotel is run, not who owns it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> On a quiet Tuesday, a tour company offers to book 20 rooms at ¥7,000 each at Hotel Sora Kanda (usual rate ¥15,000, cost per occupied room ¥3,000). The hotel expects to sell only 60 of 120 rooms that night. Accept or not? Show the numbers.',
      hint: 'Compare the rate with the cost of one occupied room, and ask whether these guests would replace guests paying more.',
      solution: 'Each room earns ¥7,000 − ¥3,000 = ¥4,000 of profit, so 20 rooms add ¥80,000. With 60 rooms expected empty, the tour does not push out any guest paying ¥15,000. Accept it for this night only, and do not offer the same rate on busy nights, when those rooms could sell for ¥15,000.',
      lang: 'notes'
    }
  },
  'hotel-models': {
    quiz: [
      { q: 'In a franchise, who runs the hotel every day?', o: ['The brand', 'The owner (or an operator the owner hires), using the brand’s name and systems', 'The OTA', 'The local government'], a: 1,
        why: 'The brand gives its name, standards, loyalty club and booking system for a fee; the daily running stays with the owner’s side.' },
      { q: 'GOP falls from ¥250M to ¥150M. Under a lease with a fixed rent of ¥180M, what does the owner receive?', o: ['¥150M', '¥70M', '¥180M', 'Nothing'], a: 2,
        why: 'The rent is fixed: the owner still gets ¥180M. The operator carries the loss: ¥150M − ¥180M = −¥30M.' },
      { q: 'A management contract pays 3% of revenue + 10% of GOP. Revenue is ¥700M and GOP ¥250M. What are the fees?', o: ['¥46M', '¥21M', '¥25M', '¥42M'], a: 0,
        why: '3% × ¥700M = ¥21M, plus 10% × ¥250M = ¥25M, total ¥46M. The owner keeps ¥250M − ¥46M = ¥204M.' },
      { q: 'What does “asset-light” mean for a big hotel brand?', o: ['Hotels with small rooms', 'Selling only online', 'Using fewer staff', 'Earning fees from brands and contracts instead of owning buildings'], a: 3,
        why: 'Asset-light brands earn franchise and management fees and leave the buildings, and the property risk, to owners.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An owner in Osaka asks: franchise (8% of rooms revenue) or management contract (3% of revenue + 10% of GOP)? Next year’s plan: revenue ¥600M, rooms revenue ¥450M, GOP ¥150M. Which leaves the owner more, and what else should the owner consider?',
      hint: 'Work out each fee from the plan, then think about who runs the hotel in each model.',
      solution: 'Franchise fee: 8% × ¥450M = ¥36M, owner keeps ¥114M. Management contract: ¥18M + ¥15M = ¥33M, owner keeps ¥117M. The contract is ¥3M better on these numbers, but under a franchise the owner must run the hotel (hire a team or an operator), while the management company brings its own team. Compare experience, contract length and how easy it is to leave.',
      lang: 'notes'
    }
  },
  'hotel-kpis': {
    quiz: [
      { q: 'Hotel Aoi sold 5,400 of 6,000 room-nights for ¥64.8M. What is its ADR?', o: ['¥10,800', '¥12,000', '¥15,000', '¥9,000'], a: 1,
        why: 'ADR = rooms revenue ÷ rooms sold = ¥64.8M ÷ 5,400 = ¥12,000. ¥10,800 is RevPAR (÷ rooms available).' },
      { q: 'Which number joins occupancy and rate in one figure?', o: ['GOP', 'Occupancy', 'RevPAR', 'Number of rooms'], a: 2,
        why: 'RevPAR = occupancy × ADR = rooms revenue ÷ rooms available.' },
      { q: 'Hotel Beni has lower occupancy than Aoi (75% vs 90%) but higher GOPPAR (¥4,000 vs ¥3,100). Why?', o: ['It sells fewer rooms at a higher rate, so it spends less on cleaning and supplies', 'It has more rooms', 'Its fixed costs are much lower', 'GOPPAR ignores costs'], a: 0,
        why: 'Both have the same fixed costs. Beni earns more revenue from fewer occupied rooms, and each occupied room costs about ¥3,000, so its profit per available room is higher.' },
      { q: 'A RevPAR index of 113 means…', o: ['RevPAR rose 13% this year', 'Occupancy is 113%', 'The hotel has 113 rooms', 'The hotel takes 13% more than its fair share of the market’s RevPAR'], a: 3,
        why: 'RevPAR index = our RevPAR ÷ the competitive set’s RevPAR × 100. 100 is a fair share.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A general manager reports: “We reached 95% occupancy in May, our best ever!” Last May: 85% occupancy, ADR ¥16,000. This May: ADR ¥13,500. The hotel has 150 rooms and May has 31 nights. Was it really the best May?',
      hint: 'Work out RevPAR for both Mays (occupancy × ADR), then think about the costs of the extra occupied rooms.',
      solution: 'Last May RevPAR = 85% × ¥16,000 = ¥13,600. This May = 95% × ¥13,500 = ¥12,825, lower. Rooms revenue fell by (¥13,600 − ¥12,825) × 150 × 31 ≈ ¥3.6M, and about 465 more rooms had to be cleaned and supplied, so GOP fell even more. The hotel was fuller but earned less: report RevPAR and GOPPAR, not occupancy alone.',
      lang: 'notes'
    }
  }
});
