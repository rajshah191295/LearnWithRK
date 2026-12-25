/* Construction & Real Estate track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Companies and figures are fictional examples. General education, not legal or financial advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Owner / client', '発注者 · commissions and pays for the building'],
        ['General contractor', '元請 · ゼネコン · holds the main contract and coordinates every trade'],
        ['Subcontractor', '下請 · specialist trade hired by the GC or another sub'],
        ['Change order', '変更契約 · agreed change to scope, price or dates'],
        ['Building confirmation', '建築確認 · plan check before construction starts'],
        ['Inspection certificate', '検査済証 · issued after the completion inspection'],
        ['Floor area ratio / coverage', '容積率 / 建ぺい率 · total floor area or footprint ÷ site area'],
        ['Tsubo', '坪 · 400/121 m², about 3.31 m²'],
        ['Common charge / deposit', '共益費 / 敷金 · shared-area charge / refundable deposit'],
        ['New seismic standard', '新耐震基準 · buildings confirmed from June 1981 on'],
        ['Net operating income', 'NOI · 純収益 · income after operating costs, before interest and tax'],
        ['Cap rate', 'キャップレート · NOI ÷ price']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['GC margin', '(contract − subcontracts − site costs) ÷ contract · a few percent; protect it'],
        ['CPI', 'EV ÷ AC · 1.0 or above; below about 0.9 needs a recovery plan'],
        ['SPI', 'EV ÷ PV · 1.0 or above; drifts back to 1.0 near the end, so read it early'],
        ['Rework cost', 'rework ÷ site cost · lower is better; track by cause'],
        ['RFI answer time', 'days from question to answer · within the agreed target (e.g. 5 days)'],
        ['Occupancy', 'let area ÷ rentable area · stabilised buildings run high and steady'],
        ['NOI margin', 'NOI ÷ collected income · higher means costs are under control'],
        ['Profit on cost', '(value − total development cost) ÷ cost · must pay for the risk taken']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['BIM authoring', '3D discipline models · elements, types, quantities'],
        ['CDE', 'one source of truth with states · WIP, shared, published, archived'],
        ['Clash detection', 'federated model checks · clashes grouped into issues'],
        ['Scheduling (4D)', 'tasks linked to model elements · planned vs actual progress'],
        ['Cost control (5D, EVM)', 'budgets, commitments, actuals · PV, EV, AC, forecasts'],
        ['Site app', 'issues, checklists, photos, daily reports'],
        ['PM / lease system', 'rent roll, leases, invoices, arrears, key dates'],
        ['CAFM / FM system', 'asset register, maintenance plans, work orders, warranties']
      ]
    },
    {
      h: 'Contract and delivery types',
      rows: [
        ['Design-bid-build', 'owner’s designer finishes, GCs bid · clear price, slower'],
        ['Design-build', 'one firm designs and builds · faster, one responsibility, less competition'],
        ['Lump sum', 'fixed price for a defined scope · contractor carries cost risk'],
        ['Cost-plus', 'actual cost plus a fee · owner carries cost risk'],
        ['Escalation clause', 'price adjusts for listed materials or labour · shares inflation risk']
      ]
    },
    {
      h: 'Formulas to remember',
      rows: [
        ['Earned value', 'SV = EV − PV · CV = EV − AC · EAC ≈ BAC ÷ CPI'],
        ['NOI', 'potential rent − vacancy − operating costs'],
        ['Value', 'NOI ÷ cap rate'],
        ['Expected risk cost', 'probability × impact; sum → contingency'],
        ['Tsubo to m²', 'm² = tsubo × 3.31 · rent per m² = rent per tsubo ÷ 3.31']
      ]
    }
  ],
  project: {
    title: 'A one-page health check for a building project',
    intro: 'You advise Minami Estate (fictional) on a ¥3,000M office it is building and plans to lease. Using the data below, write a one-page health check for its board: cost and schedule, top risks, and what the finished building is worth.',
    steps: [
      '<b>Cost and schedule.</b> From the status data, work out SV, CV, SPI, CPI and an EAC for the construction contract. Say in one line whether it is on budget and on time.',
      '<b>Risk register.</b> Price the four risks (probability × impact), name an owner for each, and add up a contingency. Propose one action for the largest risk and show the expected cost before and after.',
      '<b>Income.</b> Turn the leasing plan into potential rent, collected rent (after vacancy) and NOI.',
      '<b>Value.</b> Value the stabilised building at 4.5%, then at 5.0%. Compare with the total development cost and give the profit on cost in both cases.',
      '<b>Japan check.</b> Convert the listed rent from tsubo to m² and compare it with the market note. List the certificates a future buyer will ask for.',
      '<b>Recommendation.</b> Finish with three actions for the board, each with an owner and a date.'
    ],
    starter: [
      '# Minami Estate office project (all figures fictional, ¥ millions)',
      'Contract BAC 3,000 · month 8 of 16',
      'PV 1,500 · EV 1,350 · AC 1,450',
      '',
      '# Risks (probability, impact)',
      '- Steel price rise: 30%, 90',
      '- Late tenant fit-out decisions: 40%, 50',
      '- Crane accident stops site: 5%, 200',
      '- Interest rate +1 pt on a 2,500 loan for 1 year: 35%, 25',
      '',
      '# Leasing plan',
      '- 2,400 tsubo rentable at ¥20,000 per tsubo per month',
      '- Vacancy 5% · operating costs 120 a year',
      '- Market note: similar offices let at about ¥6,000 per m² per month',
      '',
      '# Development cost',
      '- Land 2,000 · construction 3,000 · soft costs 600'
    ].join('\n'),
    done: [
      'SPI = 0.90 and CPI ≈ 0.93 are calculated, with EAC ≈ ¥3,222M and a one-line verdict.',
      'All four risks have an expected cost, an owner and a total contingency (¥65.75M before actions).',
      'NOI is shown step by step: potential rent ¥576M, collected ¥547.2M, NOI ¥427.2M.',
      'Value at 4.5% (≈ ¥9,493M) and 5.0% (≈ ¥8,544M) are compared with the ¥5,600M cost.',
      'The tsubo rent is converted (≈ ¥6,050 per m²) and compared with the market note.',
      'The page ends with three actions, each with an owner and a date.'
    ],
    stretch: [
      'Add a sensitivity table: value at cap rates from 4.0% to 5.5% and vacancy from 0% to 15%.',
      'Draw the planned value curve and mark PV, EV and AC at month 8.',
      'Write the same page in Japanese for the Japanese board members, keeping the numbers.'
    ]
  }
};
