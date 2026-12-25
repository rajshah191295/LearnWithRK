/* Supply Chain Management track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Figures in the project are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Supply chain management (SCM)', 'サプライチェーン管理 · plans and runs the flow of goods, data and cash'],
        ['Inventory', '在庫 · stock held as materials, work in progress or finished goods'],
        ['Lead time', 'リードタイム · days from placing an order to receiving it'],
        ['Safety stock', '安全在庫 · extra stock for demand or supply above average'],
        ['Reorder point', '発注点 · stock level that triggers a new order'],
        ['Demand forecast', '需要予測 · expected sales by item and period'],
        ['S&OP / PSI', 'S&OP / 生販在計画 · one monthly plan for sales, supply and finance'],
        ['Procurement', '調達 · buying materials and managing suppliers'],
        ['Distribution centre (DC)', '物流センター · warehouse that stores and ships to customers'],
        ['Bullwhip effect', 'ブルウィップ効果 · order swings grow up the chain'],
        ['Incoterms', 'インコタームズ · ICC rules for trade costs, risk and customs'],
        ['Business continuity plan (BCP)', '事業継続計画 · how critical work goes on in a disruption']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['OTIF', 'orders on time and in full ÷ all orders · good: 95% or more for key customers'],
        ['Forecast accuracy', '1 − Σ|A − F| ÷ ΣA (1 − WMAPE) · good: rising, and better than a naive forecast'],
        ['Forecast bias', '(ΣF − ΣA) ÷ ΣA · good: close to 0%, not always one sign'],
        ['Days of inventory (DIO)', 'inventory ÷ cost of goods × 365 · good: falling while service holds'],
        ['Cash-to-cash cycle', 'DIO + DSO − DPO · good: shorter than peers'],
        ['Fill rate', 'demand served from stock ÷ total demand · good: in line with the service target per segment'],
        ['Supplier OTIF', 'supplier deliveries on time and in full ÷ all deliveries · good: stable and above target'],
        ['Plan adherence', 'output that matched the plan ÷ planned output · good: 90% or more']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['ERP', 'system of record · orders, stock, purchasing, invoices, master data'],
        ['APS', 'planning · forecasts, S&OP, supply plans, MRP'],
        ['WMS', 'warehouse · receiving, putaway, picking, shipping, stock by location'],
        ['TMS', 'transport · carriers, routes, loads, freight cost'],
        ['MES', 'factory · production orders, output, scrap, quality'],
        ['EDI', 'data between companies · orders, ASNs, invoices'],
        ['Control tower', 'visibility · events from all systems, KPIs, alerts, predicted delays'],
        ['Master data', 'shared facts · items, pack sizes, lead times, suppliers, locations']
      ]
    },
    {
      h: 'Formulas to remember',
      rows: [
        ['Reorder point', 'd × L + safety stock'],
        ['Safety stock (simple)', 'z × σ × √L · z = 1.65 for 95% cycle service'],
        ['EOQ', '√(2 × D × S ÷ H)'],
        ['Cash freed', 'cost of goods × days cut ÷ 365'],
        ['Holding cost', 'inventory value × holding rate (often 15–30% a year)'],
        ['Exposure', '(TTR − TTS) × sales a week that depend on the part']
      ]
    },
    {
      h: 'Process map (SCOR)',
      rows: [
        ['Plan', 'balance demand and supply · forecast, S&OP'],
        ['Source', 'buy and manage suppliers · POs, supplier OTIF'],
        ['Make', 'produce · schedules, capacity, quality'],
        ['Deliver', 'orders, warehouse, transport, invoice · OTIF'],
        ['Return', 'take back, repair, resell, recycle'],
        ['Orchestrate (Digital Standard)', 'strategy, rules and data across all processes']
      ]
    }
  ],
  project: {
    title: 'Build a Planning Health Check for One Product Family',
    intro: 'You are a supply chain analyst at a fictional maker, Hoshi Kitchen. Using 12 months of sales, forecast and stock data for one product family (made-up or public sample data), you will measure how well it is planned and recommend three fixes with their value.',
    steps: [
      '<b>Map the chain.</b> Draw the SCOR boxes for the family: suppliers, plant, DC, customers, with lead times.',
      '<b>Measure demand planning.</b> Work out WMAPE and bias per item and for the family, and compare with a naive forecast (FVA).',
      '<b>Set stock rules.</b> For the top 5 items, calculate safety stock and reorder point at 95% cycle service.',
      '<b>Find the cash.</b> Work out today\'s days of inventory and the cash freed if you reach your new rules.',
      '<b>Check risk.</b> For the 3 most important materials, estimate TTR and TTS and the revenue at risk.',
      '<b>Recommend.</b> Write a one-page S&OP-style summary: three fixes, each with cost, value, KPI and owner.'
    ],
    starter: [
      '# Hoshi Kitchen · planning health check',
      '## Chain map',
      '- Supplier → plant → DC → customer, lead times: ...',
      '## Forecast',
      '| Item | WMAPE | Bias | Naive WMAPE | FVA |',
      '## Stock rules (95%)',
      '| Item | d | σ | L | Safety stock | ROP |',
      '## Cash',
      '- Days of inventory today: ... → target: ... → cash freed: ...',
      '## Risk',
      '| Material | TTR | TTS | Gap | Revenue at risk |',
      '## Three fixes',
      '1. ... (cost, value, KPI, owner)'
    ].join('\n'),
    done: [
      'Every item has WMAPE, bias and FVA against a naive forecast',
      'Safety stock and reorder point are shown with their formula for the top 5 items',
      'Cash freed is calculated from cost of goods and days cut',
      'At least one material has a TTR vs TTS check with revenue at risk',
      'Each of the three fixes has a cost, a value, a KPI and an owner'
    ],
    stretch: [
      'Add a 3-month S&OP view with demand, capacity and a gap-closing decision.',
      'Test how safety stock changes if the main supplier\'s lead time is halved.',
      'Sketch a systems map showing where each number in your report comes from.'
    ]
  }
};
