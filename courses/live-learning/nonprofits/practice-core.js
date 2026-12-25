/* Non-profits & NGOs track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons (Komorebi Kids Network). People, organisations and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'funding-mix': {
    quiz: [
      { q: 'Komorebi’s income is ¥60M and the city contract pays ¥15M. What share comes from that one payer?',
        o: ['15%', '25%', '40%', '4%'], a: 1,
        why: '¥15M ÷ ¥60M = 25%. A quarter of income from one payer is a concentration risk: one decision could close a programme.' },
      { q: 'Which income source is usually the most flexible to spend?',
        o: ['A foundation grant for the tutoring project', 'The city meals contract', 'General donations from many people', 'A grant for next year’s scholarships'], a: 2,
        why: 'General donations can normally be used for anything in the mission. Grants and contracts are tied to a project, a service or a time.' },
      { q: 'What makes a contract different from a grant?',
        o: ['A contract pays for delivering a defined service, and the payer sets the rules', 'A contract never needs a report', 'A grant can only come from a city', 'There is no difference in practice'], a: 0,
        why: 'Under a contract the organisation is paid to deliver a service (volumes, quality, reports set by the payer). A grant supports a project the organisation proposed.' },
      { q: 'Komorebi wants to reduce concentration risk. Which plan helps most?',
        o: ['Win a second, bigger contract from the same city', 'Spend reserves on a larger office', 'Stop membership fees to look more generous', 'Grow monthly donors and earned income so no payer is above about 15%'], a: 3,
        why: 'Spreading income over several sources means no single decision can threaten the whole organisation. More from the same payer makes the risk worse.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new board member says: “Our income grew from ¥50M to ¥60M, so we are healthier.” Using Komorebi’s funding mix, write 3–4 sentences on what else the board should look at.',
      hint: 'Think about where the growth came from, how flexible the money is, and how much depends on one payer.',
      solution: 'Total income alone does not show health. The board should look at the mix: if the extra ¥10M came from one contract, concentration risk went up (the city already gives 25%). It should check how much is unrestricted and can pay core costs, and how steady each source is year to year. A healthy mix has several sources and none so big that losing it would close a programme.',
      lang: 'notes'
    }
  },
  'restricted-funds': {
    quiz: [
      { q: 'Komorebi’s restricted income is ¥34M and unrestricted is ¥26M. Can the tutoring grant pay the office rent?',
        o: ['Yes, money is money', 'Only if the board votes for it', 'No: it is tied to tutoring costs by the grant agreement', 'Yes, if the rent is paid late'], a: 2,
        why: 'Restricted money must be used for the purpose the giver set. Rent is a core cost, so it must come from unrestricted funds or an agreed overhead share.' },
      { q: 'Core costs are ¥24M and funders allow ¥3M of overhead. How much must unrestricted money cover?',
        o: ['¥21M', '¥24M', '¥27M', '¥3M'], a: 0,
        why: '¥24M − ¥3M = ¥21M. That leaves only ¥5M of the ¥26M unrestricted income as surplus.' },
      { q: 'Reserves are ¥18M and spending is ¥4.5M a month. How many months of reserves is that?',
        o: ['3 months', '6 months', '4.5 months', '4 months'], a: 3,
        why: '¥18M ÷ ¥4.5M = 4 months. Restricted money carried to next year does not count as free reserves.' },
      { q: 'Why does every transaction get a fund code?',
        o: ['To make the tax office happy', 'To show each donor and funder how their money was spent', 'So the bank can charge lower fees', 'Fund codes are only needed for cash gifts'], a: 1,
        why: 'Fund accounting lets the organisation prove restricted money went to its purpose. Spending it on the wrong thing can mean paying it back.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A foundation offers Komorebi a ¥10M grant for a new project but allows no overhead. Write a short reply (3–4 sentences) to the foundation.',
      hint: 'A new project uses rent, finance staff and IT too. Who pays for that share?',
      solution: 'Thank the foundation and say you would like to accept. Explain that the project will use shared costs (office, finance, IT, management), so a ¥10M project really costs more. Ask for full cost recovery, for example a 10–15% share for core costs, or some unrestricted support alongside it. Offer to show the budget so the share is clear and fair.',
      lang: 'notes'
    }
  },
  'theory-of-change': {
    quiz: [
      { q: '120 children attend tutoring twice a week for 38 weeks. What is this number of sessions?',
        o: ['An outcome', 'An output', 'An impact', 'An input'], a: 1,
        why: '9,120 sessions is something the programme delivered and can count: an output. An outcome is a change in the children, like better maths scores.' },
      { q: 'Where should you start when designing a programme?',
        o: ['From the long-term change you want, then work backwards', 'From the activity your staff enjoy most', 'From the size of the grant available', 'From the number of volunteers'], a: 0,
        why: 'Design backwards from the impact and outcomes; deliver forwards. Starting from a favourite activity often leads to arrows that do not really connect.' },
      { q: 'What is an assumption in a theory of change?',
        o: ['A number from last year’s report', 'The budget for each activity', 'A goal the funder sets', 'Something that must be true for one step to lead to the next'], a: 3,
        why: 'For example: “children come regularly”. If it is false, nothing after that arrow happens, so you test it early.' },
      { q: 'The budget is ¥15M for 120 children. What is the cost per child per year?',
        o: ['¥12,500', '¥1,250,000', '¥125,000', '¥150,000'], a: 2,
        why: '¥15,000,000 ÷ 120 = ¥125,000 per child.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Draw a simple theory of change for a food bank that wants fewer families to skip meals. Write one line each for inputs, activities, outputs, outcomes and impact, and name one assumption.',
      hint: 'Start from the right: what long-term change? Then what must change for families, what you deliver, what you do and what you need.',
      solution: 'Impact: fewer families in the area go hungry. Outcomes: families skip fewer meals and spend less of their income on emergencies. Outputs: 300 food parcels a week, 150 families referred to advice services. Activities: collect surplus food, pack parcels, run a weekly pickup and advice desk. Inputs: warehouse, van, 2 staff, 50 volunteers, food donations. Assumption: families in need know about the service and can reach the pickup point.',
      lang: 'notes'
    }
  }
});
