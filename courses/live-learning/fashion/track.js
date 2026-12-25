/* Fashion & Apparel track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Domain-track outline: JP/EN glossary, KPI table, systems & data, plus price ladder, Japan trade terms and the season. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['SKU', '単品 (SKU) · one style in one colour and one size'],
        ['Range plan', '品揃え計画 · styles, price points and depth for a season'],
        ['Markdown', '値下げ · a permanent price cut to clear stock'],
        ['Sell-through', '消化率 · units sold ÷ units received'],
        ['Lead time', 'リードタイム · time from order to goods in the warehouse'],
        ['Chase (re-order)', '追加発注 · in-season repeat order of a best-seller'],
        ['Size curve', 'サイズ構成比 · share of units each size sells'],
        ['Lucky bag', '福袋 · sealed bag of mixed items sold around New Year']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like)',
      rows: [
        ['Sell-through', 'sold ÷ received · on or above the plan curve for the week'],
        ['Full-price sell-through', 'sold at full price ÷ received · the higher, the better the buy'],
        ['Weeks of cover', 'stock ÷ weekly sales · close to the weeks of season left'],
        ['Open-to-buy', 'planned sales + planned end stock − opening stock − on order · some kept free for chases'],
        ['IMU and realised margin', '(ticket − cost) ÷ ticket, before and after markdowns · a small gap between them'],
        ['GMROI', 'gross margin ÷ average stock at cost · higher means stock earns its keep'],
        ['Return rate', 'items returned ÷ items shipped · falling, with fit returns tracked on their own']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['PLM', 'designs, tech packs, bills of materials, costing · creates style and colour records'],
        ['Merchandise planning', 'range plan, OTB, size curves · budgets by category, month and store cluster'],
        ['ERP + supplier portal', 'purchase orders, invoices, ASNs · supplier dates and costs'],
        ['WMS + allocation', 'warehouse stock, picking, store deliveries · uses size curves and packs'],
        ['POS + OMS', 'store and online sales, returns, store stock · JAN codes and RFID serials'],
        ['Data platform', 'nightly sales and stock · weekly reforecast, markdown and chase decisions']
      ]
    },
    {
      h: 'The price ladder',
      rows: [
        ['FOB', 'factory price: fabric + trims + sewing + factory margin, loaded on the ship'],
        ['Landed cost', 'FOB + freight + insurance + import duty + handling'],
        ['Wholesale', 'what the brand charges the store'],
        ['Ticket', 'what the customer sees; often several times FOB to pay for risk']
      ]
    },
    {
      h: 'Japan trade terms',
      rows: [
        ['買取 kaitori', 'outright purchase: the store owns the stock and the markdown risk'],
        ['委託 itaku', 'consignment: the brand owns the goods until sold and takes back the rest'],
        ['消化仕入 shōka shiire', 'sale-based buying: the store buys at the moment of sale; the brand holds the risk'],
        ['歩率 buritsu', 'the share of sales the store keeps'],
        ['締め日 shimebi', 'the closing day when sales and invoices are matched'],
        ['52週MD', 'weekly merchandising plan used by many Japanese retailers']
      ]
    }
  ],
  project: {
    title: 'Plan one category for a season',
    intro: 'Build a one-page season plan for a single category at a fictional brand, from the range plan to the clearance rules. It is the plan a merchandiser presents before the buy, and it uses every level of this track.',
    steps: [
      '<b>Pick a category and a model.</b> For example women’s knitwear at a fictional SPA with 50 stores. Write one line on how it makes money.',
      '<b>Range plan.</b> Number of styles, colours and price points. Count the SKUs (styles × colours × sizes).',
      '<b>Cost one style.</b> FOB, landed cost and ticket price. Work out the IMU.',
      '<b>Split the buy.</b> Total units, then a size curve and a pre-pack ratio. Check the sizes add up.',
      '<b>Budget and reserve.</b> Plan monthly sales and end stock, and work out the open-to-buy. Hold part of it open for chases.',
      '<b>Weekly KPIs.</b> Choose the targets for sell-through and weeks of cover at weeks 4 and 8.',
      '<b>Markdown and clearance rules.</b> When to cut, how far, and what goes to outlet, lucky bags or carry-over.',
      '<b>Risks and data.</b> Name two supply-chain risks, the label checks for Japan, and which system owns each piece of data.'
    ],
    starter: 'A one-page plan (spreadsheet or document): category · model · range plan and SKU count · one costed style · size split · OTB with reserve · KPI targets · markdown rules · risks and data owners',
    done: [
      'The SKU count and the size split add up, and the numbers are checked by a formula.',
      'One style is costed from FOB to ticket with its IMU.',
      'The OTB uses the formula and keeps part of the budget open for chases.',
      'Sell-through and weeks-of-cover targets are set for two weeks of the season.',
      'Markdown rules say when, how far, and where leftovers go.',
      'Each data item has an owning system, and two supply-chain risks have an action.'
    ],
    stretch: [
      'Add a second store cluster with its own size curve and compare the split.',
      'Model two markdown paths for week 10 and show which brings in more cash.',
      'Write the plan for a brand that sells through Japanese department stores under shōka shiire, and show what changes.'
    ]
  }
};
