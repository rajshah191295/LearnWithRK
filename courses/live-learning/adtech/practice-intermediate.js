/* Advertising & Marketing Tech track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lesson data in intermediate.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rtb-flow': {
    quiz: [
      { q: 'Who does an SSP work for?', o: ['The advertiser', 'The publisher', 'The ad verification company', 'The consent banner'], a: 1,
        why: 'The supply-side platform sells the publisher’s ad space to many buyers. The DSP works for the advertiser.' },
      { q: 'DSP C bids ¥600 CPM but answers at 130 ms. The timeout is 100 ms. What happens?', o: ['It wins, because it bid the most', 'It wins, but pays the second price', 'Its bid is ignored and a lower valid bid wins', 'The auction waits for it'], a: 2,
        why: 'Answers after the timeout do not count. DSP B’s ¥510 is the highest valid bid above the ¥300 floor, so it wins.' },
      { q: 'A ¥510 CPM bid wins one impression. What does that impression cost?', o: ['¥510', '¥5.10', '¥51', '¥0.51'], a: 3,
        why: 'CPM is the price per 1,000 impressions, so one impression costs ¥510 ÷ 1,000 = ¥0.51.' },
      { q: 'When is the impression counted?', o: ['When the ad is shown and the tracking pixel fires', 'When the DSP sends its bid', 'When the SSP builds the bid request', 'When the reader clicks the ad'], a: 0,
        why: 'Bids are only offers. The impression exists once the creative is returned, rendered and counted by the pixel.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A publisher’s slot has a ¥250 CPM floor and a 120 ms timeout. Bids: DSP X ¥240 at 60 ms, DSP Y ¥330 at 90 ms, DSP Z ¥400 at 150 ms. The SSP fee is 25%. Who wins, what does one impression cost, and what does the publisher earn per 1,000 impressions?',
      hint: 'Drop bids that are late or below the floor first, then take the highest left.',
      solution: 'Z is too late (150 ms > 120 ms) and X is under the floor (¥240 < ¥250). <b>Y wins at ¥330 CPM</b> (first price).<br>One impression: ¥330 ÷ 1,000 = <b>¥0.33</b>.<br>SSP fee 25% = ¥82.50 CPM, so the publisher earns <b>¥247.50 CPM</b>.',
      lang: 'notes'
    }
  },
  'campaign-pacing': {
    quiz: [
      { q: 'A ¥3,000,000, 30-day campaign has spent ¥1,560,000 by day 12. What is the pacing?', o: ['52%', '100%', '130%', '78%'], a: 2,
        why: 'Planned to date is ¥3,000,000 ÷ 30 × 12 = ¥1,200,000. ¥1,560,000 ÷ ¥1,200,000 = 130%.' },
      { q: 'At ¥130,000 a day, on which day does the ¥3,000,000 budget run out?', o: ['Day 24', 'Day 30', 'Day 20', 'Day 26'], a: 0,
        why: '¥3,000,000 ÷ ¥130,000 ≈ 23.1, so the money is gone during day 24 and the last days get no ads.' },
      { q: 'What do UTM parameters on an ad link do?', o: ['They make the ad load faster', 'They tell web analytics the source, medium and campaign of each visit', 'They set the bid in the auction', 'They ask the visitor for consent'], a: 1,
        why: 'UTM tags travel with the click, so your own analytics can trace each visit and sale back to the campaign.' },
      { q: 'News sites sell at ¥3,200 per sale, a video app at ¥8,000. The target CPA is ¥5,000. Best first move?', o: ['Raise both budgets', 'Pause news sites', 'Keep the split and wait', 'Move budget from the video app to news sites'], a: 3,
        why: 'Shift money towards the placement that beats the target and away from the one far above it, then keep checking.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A ¥1,800,000 campaign runs for 30 days. On day 10 it has spent only ¥420,000. Work out the pacing, and the new daily budget that would spend the rest evenly. Name one reason it might be underspending.',
      hint: 'Planned to date = budget ÷ days × day number. Then split what is left over the days that remain.',
      solution: 'Planned to date: ¥1,800,000 ÷ 30 × 10 = ¥600,000. Pacing: ¥420,000 ÷ ¥600,000 = <b>70%</b> (underspending).<br>Left: ¥1,380,000 over 20 days = <b>¥69,000 a day</b> (plan was ¥60,000).<br>Possible reasons: bids or floors too low to win auctions, targeting too narrow, creative not approved, or a frequency cap set too tight.',
      lang: 'notes'
    }
  },
  'attribution': {
    quiz: [
      { q: 'Journey: Video → Social → Email → Search → sale. Under last click, which channel gets the credit?', o: ['Video', 'All four equally', 'Search', 'Email'], a: 2,
        why: 'Last click gives all the credit to the final touch before the sale, here search.' },
      { q: 'Under linear attribution, how much of that one sale does each of the four touches get?', o: ['0.25', '1', '0.5', '0.4'], a: 0,
        why: 'Linear splits each sale evenly: 1 ÷ 4 = 0.25 per touch.' },
      { q: 'Why does the choice of model matter so much?', o: ['It changes how many sales happened', 'Budgets follow the credit, so a channel can be cut for the wrong reason', 'It sets the CPM price', 'It decides the consent rate'], a: 1,
        why: 'The sales are the same; only the credit moves. But teams fund what gets credit, so a weak model can cut the channels that start journeys.' },
      { q: 'What does data-driven attribution still NOT prove?', o: ['That a touch happened', 'Which channels were seen', 'How many sales there were', 'That the ad caused the sale'], a: 3,
        why: 'It learns patterns from journeys, which is correlation. Only experiments such as holdouts show what the ads caused.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> 60 sales came from Social → Search, and 40 sales from Video → Social → Search. Fill in the credit per channel under last click, first click and linear. Which channel would a last-click team cut?',
      hint: 'Work journey by journey, then add the channels up. Linear: 2-touch journeys give 0.5 each, 3-touch give 1/3 each.',
      solution: 'Last click: Search 100.<br>First click: Social 60, Video 40.<br>Linear: Social 60×0.5 + 40÷3 ≈ 43.3, Search 30 + 13.3 ≈ 43.3, Video ≈ 13.3.<br>A last-click team would cut <b>video and social</b>, even though they start every journey. Test them with a holdout before cutting.',
      lang: 'notes'
    }
  },
  'martech-stack': {
    quiz: [
      { q: 'The shop, app and CRM hold 250,000 records; the CDP finds 180,000 real people. How many duplicates were merged?', o: ['70,000', '180,000', '250,000', '430,000'], a: 0,
        why: '250,000 records − 180,000 unique people = 70,000 duplicates.' },
      { q: 'What does a CDP mainly do?', o: ['Runs the ad auction', 'Hosts the online shop', 'Joins customer data from many systems into profiles and segments', 'Prints the invoices'], a: 2,
        why: 'A customer data platform unifies records, builds segments and sends them to tools such as email, ads and BI.' },
      { q: '21,600 people got the email and 216 ordered. The holdout bought at 0.5%. How many orders did the email really cause?', o: ['216', '108', '12', '204'], a: 1,
        why: 'Without the email, 0.5% of 21,600 = 108 would have bought anyway. 216 − 108 = 108 incremental orders.' },
      { q: 'What must be in place before uploading a customer list to an ad platform?', o: ['A higher bid', 'A new logo', 'A bigger segment', 'The right consent and notice for that use'], a: 3,
        why: 'Customer lists are personal data. Use them only within the consent and privacy notice you gave, and send them hashed.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A win-back email goes to 40,000 one-time buyers, with a 10% holdout. 1.5% of those emailed order, and 0.6% of the holdout. The average order is ¥5,000. Work out the incremental orders and revenue.',
      hint: 'Holdout = 4,000, emailed = 36,000. Incremental = emailed orders − what the emailed group would have bought at the holdout rate.',
      solution: 'Emailed: 36,000 × 1.5% = 540 orders. At the holdout rate they would have placed 36,000 × 0.6% = 216 anyway.<br>Incremental: 540 − 216 = <b>324 orders</b>, × ¥5,000 = <b>¥1,620,000</b> (not the ¥2,700,000 the raw count suggests).',
      lang: 'notes'
    }
  }
});
