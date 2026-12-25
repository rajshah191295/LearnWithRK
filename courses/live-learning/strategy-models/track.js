/* Strategy & Business Models track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 13 lessons. People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Strategy basics',
      rows: [
        ['Strategy', 'A set of linked choices about where to play and how to win; saying no is part of it'],
        ['Choice cascade', 'Aspiration → where to play → how to win → capabilities → systems (Lafley & Martin)'],
        ['Real-choice test', 'Could a sensible rival choose the opposite? If not, it is a wish, not a choice'],
        ['Kernel', 'Diagnosis + guiding policy + coherent actions (Rumelt)'],
        ['Bad strategy', 'Slogans, goals and buzzwords with no diagnosis and no choices']
      ]
    },
    {
      h: 'Business models',
      rows: [
        ['Business model canvas', 'Nine blocks: customers, value, channels, relationships, revenue, resources, activities, partners, costs'],
        ['Start on the right', 'Customer and value first; the left side exists to deliver them'],
        ['Revenue models', 'One-time sale, subscription, advertising, freemium, usage-based, commission, licensing'],
        ['Platform', 'Connects two groups and takes a share; possible matches = side A × side B'],
        ['Cold start', 'Subsidise the harder side and start in one small area'],
        ['Take rate', 'Share of each transaction the platform keeps (15% of ¥4,000 = ¥600)']
      ]
    },
    {
      h: 'Numbers that matter',
      rows: [
        ['Contribution margin', 'Price − variable cost per unit (¥900 − ¥540 = ¥360)'],
        ['Break-even volume', 'Fixed costs ÷ contribution (¥2.88M ÷ ¥360 = 8,000)'],
        ['LTV (simple)', 'Monthly margin ÷ monthly churn (¥4,000 ÷ 0.025 = ¥160,000)'],
        ['CAC', 'Sales and marketing spend ÷ new customers (¥30M ÷ 600 = ¥50,000)'],
        ['LTV ÷ CAC', 'About 3 is a common rule of thumb; below 1 loses money on each customer'],
        ['Price-rise limit', 'Customers you can lose = 1 − old margin ÷ new margin (1 − 4,000 ÷ 4,500 ≈ 11.1%)']
      ]
    },
    {
      h: 'Analysis tools',
      rows: [
        ['Five forces', 'Rivalry, new entrants, substitutes, buyer power, supplier power (Porter)'],
        ['Generic strategies', 'Cost leadership, differentiation, or focus on a niche; avoid being stuck in the middle'],
        ['SWOT', 'Strengths and weaknesses inside; opportunities and threats outside'],
        ['TOWS', 'Pair the boxes into SO, ST, WO and WT actions, then rank by impact × ease'],
        ['VRIO', 'Valuable, rare, hard to copy, organised: only all four give a lasting edge'],
        ['Moats', 'Network effects, switching costs, scale, brand, patents and licences']
      ]
    },
    {
      h: 'Working in Japan',
      rows: [
        ['Nemawashi (根回し)', 'Talk to key people one by one before the decision meeting'],
        ['Ringi (稟議)', 'A written proposal approved by several managers in turn'],
        ['SIer', 'System integrator; many large firms buy software through one'],
        ['PoC', 'A pilot before a full contract; plan for a long buying cycle'],
        ['Price-revision notice', 'A formal letter (価格改定のお知らせ) with the new price, the reason and the start date'],
        ['Tax and invoice rules', 'Qualified Invoice System since October 2023: check the official source (National Tax Agency)']
      ]
    }
  ],
  project: {
    title: 'A Strategy Pack for a Small Business',
    intro: 'Pick a real small business you know (a café, a gym, a local shop, an app) or invent one, and write a strategy pack for it. You use every tool from the track and end with one page a manager could approve.',
    steps: [
      '<b>Canvas.</b> Fill in the nine blocks of the business model canvas, starting with customers and value.',
      '<b>Unit economics.</b> Write the price, variable costs and fixed costs; work out the contribution margin and break-even volume.',
      '<b>Industry.</b> Score the five forces 1–5 with one piece of evidence each, and find a segment where they are weaker.',
      '<b>Position.</b> Place the business and three rivals on a price–value map and name its generic strategy.',
      '<b>Advantage.</b> Run VRIO on four resources and mark the one lasting edge (or admit there is none yet).',
      '<b>Actions.</b> Write a SWOT, pair it into four TOWS actions and rank them by impact × ease.',
      '<b>One page.</b> Write the kernel: a diagnosis, a guiding policy and three coherent actions, with one number that sizes the prize.'
    ],
    starter: '# Strategy pack: [business name]\n\n## 1. Canvas\n- Customers:\n- Value:\n- Channels:\n- Relationships:\n- Revenue:\n- Resources:\n- Activities:\n- Partners:\n- Costs:\n\n## 2. Unit economics\n- Price:            Variable cost:          Contribution:\n- Fixed costs a month:          Break-even:\n\n## 3. Five forces (1-5 + evidence)\n- Rivalry:\n- New entrants:\n- Substitutes:\n- Buyers:\n- Suppliers:\n\n## 4. Position and VRIO\n\n## 5. SWOT -> TOWS (ranked)\n\n## 6. One page\n- Diagnosis:\n- Guiding policy:\n- Actions: 1)  2)  3)\n- Size of the prize:',
    done: [
      'All nine canvas blocks are filled, and the customer and the payer are named',
      'Break-even is calculated from fixed costs ÷ contribution, and the numbers add up',
      'Each of the five forces has a score and one piece of evidence',
      'The VRIO table shows the gate where each resource stops',
      'The one page has a diagnosis backed by a number, one guiding policy and three actions that support it'
    ],
    stretch: [
      'Model a 10% price cut and a 10% price rise: what volume change keeps profit the same in each case?',
      'If the business has subscribers, estimate LTV, CAC and payback, and name the biggest lever.',
      'Prepare the nemawashi: list who must agree before the meeting and what each person cares about.'
    ]
  }
};
