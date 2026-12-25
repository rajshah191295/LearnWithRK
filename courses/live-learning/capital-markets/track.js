/* Capital Markets & Trading track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 13 lessons. People, companies and figures are fictional examples; Japan facts are structural, as of 2026.
 * General education, not investment or legal advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Primary / secondary market', '発行市場 hakkou shijou / 流通市場 ryuutsuu shijou · new issues vs trading between investors'],
        ['Securities firm', '証券会社 shouken gaisha · broker, market maker, underwriter'],
        ['Exchange', '取引所 torihikijo · runs the order book and matching engine'],
        ['Order book', '板 ita · resting buy and sell orders by price'],
        ['Trade execution', '約定 yakujou · an order is matched and becomes a trade'],
        ['Settlement', '決済 kessai · shares and cash change hands (T+2 in Japan)'],
        ['Matching (post-trade)', '照合 shougou · both sides agree the trade details'],
        ['Erroneous order', '誤発注 gohacchuu · a fat-finger order'],
        ['Daily price limit', '値幅制限 nehaba seigen · stop high ストップ高 / stop low ストップ安'],
        ['Insider dealing', 'インサイダー取引 insaidaa torihiki · trading on non-public news']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like, rough guide)',
      rows: [
        ['STP rate', 'Trades processed with no manual touch ÷ all trades · higher is better; mid-90s % and up is strong'],
        ['Settlement fail rate', 'Trades not settled on the due date ÷ trades due · lower is better; well under 1%'],
        ['Same-day affirmation', 'Trades affirmed on trade date ÷ trades · needed for T+1; aim for 90%+'],
        ['VaR limit use', '1-day VaR ÷ VaR limit · under 100% always; persistent 90%+ needs a review'],
        ['Backtest exceptions', 'Days with loss > VaR ÷ days · close to 1 − confidence (about 5% for 95% VaR)'],
        ['Transaction cost', 'Fees + spread + market impact, in bp of order value · lower is better; compare with a benchmark such as VWAP'],
        ['Alert-to-case rate', 'Surveillance cases opened ÷ alerts · very low means noisy rules; tune, do not ignore']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['OMS / EMS', 'Order management and execution · orders, routing, algos · front office'],
        ['Pre-trade risk gateway', 'Size, price collar, credit and rate checks, kill switch · in the order path'],
        ['Market data platform', 'Level 1 and Level 2 feeds, reference data · prices for trading and risk'],
        ['FIX engine', 'Order and execution messages with clients, brokers and venues · tag=value'],
        ['Risk engine and P&L', 'Positions, VaR, stress tests, daily P&L · middle office'],
        ['Settlement and reconciliation', 'Confirmations, SSIs, CCP and CSD instructions, breaks · back office'],
        ['Surveillance', 'Order, trade and communication data · alerts, cases, reports to the regulator']
      ]
    },
    {
      h: 'Trade lifecycle',
      rows: [
        ['1. Capture', 'Client order into the OMS'],
        ['2. Pre-trade check', 'Credit and risk limits, price and size controls'],
        ['3. Route and match', 'Router picks the venue; the matching engine fills it'],
        ['4. Confirm', 'Execution report, booking, allocation, affirmation'],
        ['5. Clear', 'CCP becomes the counterparty and nets positions (JSCC in Japan)'],
        ['6. Settle', 'Delivery versus payment at the CSD (JASDEC for Japanese shares)']
      ]
    },
    {
      h: 'Japan market facts (as of 2026)',
      rows: [
        ['JPX group', 'TSE (shares), OSE (derivatives), JSCC (clearing), JPX-R (self-regulation)'],
        ['TSE hours', '9:00–11:30 and 12:30–15:30; auctions (itayose) at open and close'],
        ['Trading unit', '100 shares for every listed stock'],
        ['Market segments', 'Prime, Standard, Growth (since April 2022)'],
        ['Settlement', 'Shares T+2, counted in Japanese business days'],
        ['Rule makers', 'FSA and SESC (law: FIEA), JSDA for securities firms, JPX-R for the exchange']
      ]
    }
  ],
  project: {
    title: 'A trading and post-trade health check for a broker',
    intro: 'You are advising Kitsune Securities (fictional), a Tokyo broker, before a meeting with its risk committee. Using one month of figures, build a one-page health check of its trading risk, controls and operations, with three recommendations.',
    steps: [
      '<b>Compute the operations KPIs.</b> From the starter figures, work out the STP rate, the settlement fail rate and the share of breaks from the top two causes.',
      '<b>Compute the market risk.</b> From the desk position and its three worst daily moves (40-day history), work out the 95% one-day VaR, the expected shortfall and the limit use.',
      '<b>Check the controls.</b> Compare the current maximum order size with 5% of average daily volume, and list which pre-trade controls are missing.',
      '<b>Read the surveillance funnel.</b> Work out the alert-to-case rate and say whether the rules look noisy.',
      '<b>Sketch the systems.</b> Draw OMS, risk gateway, exchange, CCP, CSD, risk engine and surveillance, and mark the two weakest points.',
      '<b>Recommend.</b> Write three recommendations with a reason, an owner and a first step each, on one page, in English or Japanese.'
    ],
    starter: [
      '# Kitsune Securities (fictional) · one month',
      'Trades 240,000 · straight-through 225,600 · settlement fails 960',
      'Breaks by cause: SSI 300 · late allocation 180 · price or fee 90 · wrong account 30',
      'Equity desk position ¥4 bn · worst 3 daily moves in 40 days: −3.0%, −2.5%, −2.0% · VaR limit ¥100 m',
      'Max order size 1,000,000 shares · stock\'s average daily volume 400,000 shares',
      'Controls in place: size check, credit check · no price collar, no message-rate limit',
      'Surveillance: 2,000 alerts · 150 cases reviewed'
    ].join('\n'),
    done: [
      'Operations KPIs computed with formulas shown (check: STP 94%, fails 0.4%, top two causes 80% of 600 breaks)',
      'Market risk computed (check: VaR ¥80 m, ES ¥110 m, limit use 80%)',
      'Controls gap named (check: size limit should be about 20,000, not 1,000,000; price collar and rate limit missing)',
      'Alert-to-case rate computed (check: 7.5%) with a one-line reading',
      'A system sketch with the main parts and two marked weak points',
      'Three recommendations, each with a reason, an owner and a first step, on one page'
    ],
    stretch: [
      'Add a stress test: what would a −8% day cost the desk, and how does it compare with the VaR limit?',
      'Plan a kill-switch drill: steps, who takes part, and the target time to cancel all orders.',
      'Translate the page into Japanese using the glossary terms.'
    ]
  }
};
