/* Mobility & MaaS track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lessons' fixed data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'maas-models': {
    quiz: [
      { q: 'Which two questions place a mobility business model most clearly?', o: ['Which app store and which payment card it uses', 'Who owns the vehicle and who drives it', 'How old the vehicles are and what colour they are', 'Which city it started in and how many staff it has'], a: 1,
        why: 'Ownership decides who carries the fleet cost, and the driver decides the labour cost and the rules. Together they set how the business earns and what it spends.' },
      { q: 'In the lesson, a ride-hailing platform keeps 25% of a ¥2,000 fare. How much revenue does it book for that trip?', o: ['¥2,000', '¥1,500', '¥500', '¥250'], a: 2,
        why: 'The platform books only its commission: 25% × ¥2,000 = ¥500. The rest belongs to the driver, so treating the full fare as revenue overstates the business.' },
      { q: 'Which mode best fits a 2 km hop from home to the station?', o: ['Bike or scooter sharing', 'Round-trip car sharing', 'A long-distance coach', 'A chartered bus'], a: 0,
        why: 'Micromobility is built for short trips of a few kilometres, often the first or last mile to a station. Cars are slower to park and cost more for such hops.' },
      { q: 'Why do towns often pay part of the cost of an on-demand bus?', o: ['Because the law forbids any fare on such services', 'Because the vans are cheaper than taxis to buy', 'Because ride-hailing apps refuse to serve towns', 'Because rural demand is thin and fares are kept low, so fares cover only part of the cost'], a: 3,
        why: 'Low fares and few riders mean fare revenue cannot cover drivers and vehicles. Towns pay because keeping residents mobile, especially older people, is a public goal.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A start-up wants to launch “the Uber of car sharing”: private owners rent out their own cars by the hour. Place it on the owns / drives map and list two costs it avoids and two risks it takes on.',
      hint: 'Use the lesson’s map: who owns the car, and who drives during the rental? Then think about what the platform no longer has to pay for, and what it can no longer control.',
      solution: 'It is peer-to-peer car sharing: owners bring the cars (not the operator) and the rider drives. Costs avoided: buying or leasing a fleet, and parking spots for it. Risks: uneven car quality and cleanliness, and insurance and damage disputes between owners and renters. It earns a commission per rental, like a ride-hailing platform.',
      lang: 'notes'
    }
  },
  'maas-ride-money': {
    quiz: [
      { q: 'A rider pays ¥2,400 and the take rate is 25%. What is the platform’s net revenue for the trip?', o: ['¥2,400', '¥600', '¥1,800', '¥144'], a: 1,
        why: 'Net revenue is the take: 25% × ¥2,400 = ¥600. ¥1,800 goes to the driver, and ¥144 is the contribution left after per-trip costs.' },
      { q: 'In the lesson, per-trip costs add up to ¥456 against a ¥600 take. What is the contribution per trip?', o: ['¥600', '¥456', '¥1,056', '¥144'], a: 3,
        why: 'Contribution = net revenue − per-trip costs = ¥600 − ¥456 = ¥144, about 6% of the fare. The take is revenue, not profit.' },
      { q: 'During a city launch, rider promotions rise from ¥90 to ¥300 per trip. What happens to the contribution?', o: ['It turns negative: ¥144 − ¥210 = −¥66 per trip', 'It stays at ¥144, because promotions are marketing', 'It doubles, because more riders come', 'It falls to exactly zero'], a: 0,
        why: 'The promotion costs ¥210 more per trip, which is more than the ¥144 contribution, so each trip loses ¥66 until promotions fall back.' },
      { q: 'Why is a driver’s pay better judged per online hour than per trip?', o: ['Because fares are fixed by the hour', 'Because per-trip pay includes the platform fee', 'Because waiting between trips earns nothing, so trips per hour matter', 'Because drivers are paid a salary'], a: 2,
        why: 'In the lesson the driver carries riders only 27 of 60 minutes (45%). Pay per hour shows the real income after idle time and car costs.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A board member says: “Our take rate is 25%, so we make ¥600 on every ¥2,400 ride.” Write a three-line reply that corrects this, using the lesson’s numbers.',
      hint: 'Separate gross bookings, net revenue and contribution, and name the per-trip costs between them.',
      solution: '1) ¥2,400 is gross bookings; ¥600 (25%) is our net revenue, not profit. 2) Each trip also costs us ¥456: card fees ¥84, insurance ¥60, promotions ¥90, driver incentives ¥120, support ¥102. 3) That leaves a contribution of ¥144 per trip (6% of the fare), and it turns negative if launch promotions rise to ¥300.',
      lang: 'notes'
    }
  },
  'maas-levels': {
    quiz: [
      { q: 'A city app shows trains, buses and bike share with times and prices, but riders pay each operator separately. Which MaaS level is it?', o: ['Level 0', 'Level 1', 'Level 2', 'Level 3'], a: 1,
        why: 'Level 1 integrates information only. Level 2 would add one booking and one payment for the whole trip.' },
      { q: 'What does level 2 add on top of level 1?', o: ['Monthly bundles and subscriptions', 'City policy goals that steer prices', 'Booking and payment for the whole trip in one place', 'Open timetable data'], a: 2,
        why: 'Level 2 is booking and payment integration: one account, one payment, and the platform settles with each operator behind the scenes.' },
      { q: 'Aiko’s month costs ¥11,000 pay as you go, and a bundle costs ¥9,800. How much does she save?', o: ['¥1,200', '¥980', '¥2,200', '¥11,000'], a: 0,
        why: '¥11,000 − ¥9,800 = ¥1,200. For the platform, the bundle trades a lower price per trip for steady monthly revenue.' },
      { q: 'Why do most real MaaS services stop at level 1 or 2?', o: ['Because journey planners are hard to build', 'Because riders do not want one app', 'Because level 3 is forbidden by law', 'Because operators must agree on customers, data and revenue sharing, which is harder than the technology'], a: 3,
        why: 'Higher levels need operators to share the customer relationship, live data and revenue, and someone must fund the discounts. The contracts are the hard part.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A regional rail company has a journey planner app (level 1). It asks you what is needed to reach level 2 in one year. List four workstreams.',
      hint: 'Think about what must exist so a rider can book and pay once for a trip that uses a bus and a bike share as well as the train.',
      solution: '1) Booking and ticketing interfaces with the bus and bike-share operators (APIs or a shared ticket). 2) One customer account and a payment provider. 3) Settlement: contracts on fees, refunds and how money is passed on to each operator, with monthly reports. 4) Data and privacy terms: what rider data each operator receives. Start with one corridor and two partners, then add more.',
      lang: 'notes'
    }
  }
});
