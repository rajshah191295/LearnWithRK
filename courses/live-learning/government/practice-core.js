/* Government & Public Services track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons (Hoshizora City, ¥100M units shown as ¥ billion). People, places and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gov-funding': {
    quiz: [
      { q: 'Hoshizora City takes in ¥32.0 billion. Its own local taxes are ¥12.0 billion. What share of its money comes from its own taxes?',
        o: ['About 12%', '37.5%', '62.5%', '100%: a city lives on its own taxes'], a: 1,
        why: '12.0 ÷ 32.0 = 37.5%. Most of the rest comes from transfers (allocation tax and subsidies), bonds and fees.' },
      { q: 'What does the local allocation tax (地方交付税) do?',
        o: ['It is a tax residents pay directly to the prefecture', 'It funds national pensions', 'The nation passes money to local governments to even out differences in tax base', 'It repays city bonds'], a: 2,
        why: 'Areas with a weak tax base still have to deliver the same core services, so the nation shares tax money to even things out.' },
      { q: 'Japan’s fiscal year for local governments runs…',
        o: ['1 April to 31 March', '1 January to 31 December', '1 October to 30 September', 'Whatever each assembly chooses'], a: 0,
        why: 'Both the nation and local governments use 1 April to 31 March. That is why so many public projects aim to finish by March.' },
      { q: 'A project slips and ¥20 million of this year’s budget is not spent by 31 March. What usually happens?',
        o: ['It rolls over automatically to next year', 'The vendor keeps it as a deposit', 'It is added to the mayor’s reserve for any use', 'It cannot be spent next year without a new approval: each year stands alone'], a: 3,
        why: 'Under the single-year rule, unspent money does not roll over. Multi-year work needs special approval such as 債務負担行為 or a carry-over decision.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A sales manager at a software firm wants to pitch a new system to Hoshizora City in January, to start “this spring”. Write 3–4 sentences of advice using what you learned about public budgets.',
      hint: 'Think about when next year’s budget is requested and voted, and what happens on 1 April.',
      solution: 'January is too late for this spring: the city’s budget for the year starting 1 April was requested in autumn and the assembly votes it in March, so new spending is already fixed. Use January to learn the department’s needs and costs, so they can include the project in the autumn budget request for the following year. If the need is urgent, ask whether it fits an existing budget line or a supplementary budget. Also plan for acceptance and payment before 31 March of the delivery year.',
      lang: 'notes'
    }
  },
  'gov-national-local': {
    quiz: [
      { q: 'Aiko moves house and needs her resident record updated. Which level of government does she deal with?',
        o: ['The national government', 'Her municipality (city, town or village)', 'The prefecture', 'The Digital Agency'], a: 1,
        why: 'The resident register is kept by the municipality. Most everyday services happen at the city counter.' },
      { q: 'How many municipalities does Japan have, counting Tokyo’s special wards?',
        o: ['47', 'About 3,200', '1,741', '23'], a: 2,
        why: '1,718 cities, towns and villages plus 23 special wards = 1,741. 47 is the number of prefectures.' },
      { q: 'Family registers (戸籍) and national elections are handled by municipalities. What kind of work is this?',
        o: ['Work the nation delegates to municipalities by law (法定受託事務)', 'Purely local work the city invented', 'Private outsourcing', 'Prefecture police work'], a: 0,
        why: 'The rules come from the nation; the municipality does the work on its behalf.' },
      { q: 'The nation collects most taxes, but local governments make most final spending. How is the gap filled?',
        o: ['Local governments print money', 'Residents pay a second tax bill', 'The gap is not filled; services are cut', 'Transfers such as the local allocation tax and subsidies'], a: 3,
        why: 'Money flows down from the nation through transfers, which is why national rules and grants shape local systems.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new national child benefit is announced for next year. Your team builds systems for municipalities. List who owns the law, who pays, and who serves families, and say what that means for your work.',
      hint: 'Separate the three questions from the lesson: law, money, counter.',
      solution: 'The nation owns the law and sets the rules; it also pays most of the money through national funds. Municipalities serve families: they check eligibility, pay the benefit and answer questions at the counter. For us that means every municipal client needs the same change by the same date, so we should build it once in the standard or shared product, follow the ministry’s specification closely, and plan support for many cities going live together.',
      lang: 'notes'
    }
  },
  'gov-it-chain': {
    quiz: [
      { q: 'Hoshizora City’s ceiling is ¥180M. Bids: A ¥176M, B ¥168M, C ¥190M. On lowest valid price, who wins?',
        o: ['Vendor A', 'Vendor B', 'Vendor C, because it offers the most', 'Nobody: all bids must be under ¥150M'], a: 1,
        why: 'C is above the ceiling, so it cannot win. Of A and B, B is lower at ¥168M.' },
      { q: 'The winning build costs ¥168M and operation costs ¥30M a year for 5 years. What is the five-year cost?',
        o: ['¥198M', '¥168M', '¥300M', '¥318M'], a: 3,
        why: '168 + 30 × 5 = 318. Operation (150) is about 47% of the total: comparing build prices alone misses half the bill.' },
      { q: 'Why is there often only one bidder when a system is tendered again after five years?',
        o: ['The incumbent knows the system and data best, so others see too much risk', 'The law allows only one bid at renewal', 'The city must keep the same vendor for ten years', 'Renewals are never advertised'], a: 0,
        why: 'Old custom designs and data that only the incumbent understands create lock-in, so rivals stay away.' },
      { q: 'Which change most helps open up the next renewal to other vendors?',
        o: ['A bigger single contract', 'A shorter tender notice', 'Open specifications plus data export and exit rules in the contract', 'Paying the incumbent to write the next specification'], a: 2,
        why: 'If the city owns its data in a usable format and the specification is not tied to one product, other vendors can realistically bid.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshizora City asks you to compare two bids for its tax system: X builds for ¥150M with ¥40M a year to operate; Y builds for ¥175M with ¥28M a year. Which is cheaper over five years, and what else would you check?',
      hint: 'Add five years of operation to each build price, then think beyond price.',
      solution: 'X: 150 + 40 × 5 = ¥350M. Y: 175 + 28 × 5 = ¥315M. Y is ¥35M cheaper over five years even though its build price is higher. I would also check that both meet the specification, what the operation fee covers (law changes, help desk), data export and exit terms, and whether the price is fixed for the full five years.',
      lang: 'notes'
    }
  }
});
