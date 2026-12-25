/* Microservices & Event-driven Architecture track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'monolith-vs-services': {
    quiz: [
      { q: 'Sakura Market splits its monolith into four services but keeps one shared database that all four read and write. What is the main problem?', o: ['Nothing: sharing a database is the usual way', 'The services are still coupled through the tables: a schema change needs every team', 'It makes the network calls faster', 'Each service now needs four databases'], a: 1,
        why: 'Database per service is what lets a team change its schema and deploy alone. A shared database keeps the coupling and adds the network cost.' },
      { q: 'Checkout makes 3 calls. In one process each takes about 0.01 ms; between services about 2 ms each (example figures). Roughly how long do the calls take as services?', o: ['0.03 ms', '2 ms', '20 ms', '6 ms'], a: 3,
        why: '3 × 2 ms = 6 ms against about 0.03 ms in-process — and every network call can also time out or fail.' },
      { q: 'Which situation is the strongest reason to move to microservices?', o: ['Several teams keep waiting for one shared release and one part has far higher load', 'The code base is written in an old language', 'The team wants to try Kubernetes', 'There are more than 10,000 lines of code'], a: 0,
        why: 'Microservices pay off when teams need to ship independently and parts need to scale differently. Technology wishes and code size alone are weak reasons.' },
      { q: 'What is a modular monolith?', o: ['A monolith with no structure inside', 'Many services that share one deploy pipeline', 'One deployable with strict module boundaries and module-owned data', 'A microservice that has grown too large'], a: 2,
        why: 'It keeps one deploy and in-process calls, but draws boundaries inside, so modules can be split out later if needed.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Four modules have different peak loads (requests/s): orders 900, payments 300, stock 250, mail 50. One copy handles 300 req/s. Print how many copies each module needs as separate services, and how many copies the whole monolith needs (it must scale as one unit for the busiest module).',
      hint: 'Copies = ceil(load / 300) per service. The monolith needs enough copies for the busiest module, and every copy carries all four modules.',
      solution: [
        'import math',
        'LOAD = {"orders": 900, "payments": 300, "stock": 250, "mail": 50}',
        'CAP = 300',
        'per_service = {m: math.ceil(n / CAP) for m, n in LOAD.items()}',
        'print(per_service)                  # {\'orders\': 3, \'payments\': 1, \'stock\': 1, \'mail\': 1}',
        'monolith = max(per_service.values())',
        'print("monolith copies:", monolith)  # 3, each with all four modules'
      ].join('\n'),
      lang: 'python'
    }
  },
  'service-boundaries': {
    quiz: [
      { q: 'With one service per module, all 900 calls per 100 orders cross the network. Grouping by capability leaves 600. Which edge was then turned into an event to reach 300?', o: ['orders → payments', 'stock → shipping', 'cart → stock (300 availability checks)', 'payments → invoices'], a: 2,
        why: 'cart → stock was the hottest crossing at 300 calls. Stock publishes StockChanged and cart keeps a local copy, so 600 − 300 = 300 sync calls remain.' },
      { q: 'What is the best basis for service boundaries?', o: ['Business capabilities whose parts change together', 'One service per database table', 'Technical layers: UI, logic, data', 'The size of each code file'], a: 0,
        why: 'Capabilities (sell, bill, ship) are stable and keep related changes inside one service. Layer or table cuts make every feature touch many services.' },
      { q: '“Product” means name and price to Sales but weight and size to Fulfilment. What does this suggest?', o: ['Sales should own all product data', 'A naming mistake to fix with one shared Product table', 'Products should be a separate microservice used by all', 'Two bounded contexts, each with its own product model'], a: 3,
        why: 'Different meanings for the same word mark different bounded contexts. Each keeps its own model, linked by a product id.' },
      { q: 'Before drawing boundaries in an existing system, what should you look at?', o: ['Only the org chart', 'Measured calls between modules and how often they change together', 'Which language each module uses', 'The number of developers who know each module'], a: 1,
        why: 'Tracing and commit history show real coupling. Boundaries that cut through heavy traffic or joint changes are expensive.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Given calls per 100 orders between modules, compare two groupings and print the crossing calls of each: (A) cart+orders+stock / payments+invoices, (B) cart+orders / payments+invoices / stock. Use <code>CALLS = {("cart","orders"):100, ("cart","stock"):300, ("orders","payments"):100, ("payments","invoices"):100, ("orders","stock"):100}</code>.',
      hint: 'Map each module to its group, then sum the calls whose two ends are in different groups.',
      solution: [
        'CALLS = {("cart", "orders"): 100, ("cart", "stock"): 300,',
        '         ("orders", "payments"): 100, ("payments", "invoices"): 100,',
        '         ("orders", "stock"): 100}',
        'def crossing(group):',
        '    return sum(n for (a, b), n in CALLS.items() if group[a] != group[b])',
        'A = {"cart": 1, "orders": 1, "stock": 1, "payments": 2, "invoices": 2}',
        'B = {"cart": 1, "orders": 1, "stock": 3, "payments": 2, "invoices": 2}',
        'print(crossing(A), crossing(B))   # 100 500'
      ].join('\n'),
      lang: 'python'
    }
  },
  'calls-vs-events': {
    quiz: [
      { q: 'Four services, each up 99.5% of the time, are called in a synchronous chain. About how available is the chain?', o: ['99.5%', '99.0%', '96.0%', '98.0%'], a: 3,
        why: '0.995⁴ ≈ 0.980. Availabilities multiply, so every extra link in the chain lowers it.' },
      { q: 'The chain takes 40 + 120 + 60 + 200 ms. After moving stock and mail to events, the shopper waits for checkout and payments only. How long?', o: ['220 ms', '160 ms', '260 ms', '420 ms'], a: 1,
        why: '40 + 120 = 160 ms instead of 420 ms; stock and mail react to OrderPlaced afterwards.' },
      { q: 'Which call should stay synchronous at checkout?', o: ['Sending the confirmation email', 'Updating the search index', 'Getting the payment result before saying “order confirmed”', 'Adding loyalty points'], a: 2,
        why: 'The shopper needs the payment answer now. The others are side effects that can follow a moment later.' },
      { q: 'Mail is down when OrderPlaced is published. What happens with an event broker?', o: ['The event waits in the broker and mail handles it when it is back', 'The event is lost', 'Checkout fails', 'The broker calls mail until it answers before accepting the event'], a: 0,
        why: 'The broker stores the event, so the publisher is not affected. Mail catches up later — eventual consistency.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A page calls 5 services in a chain, each up 99.9%. Print the chain availability and the expected downtime in hours over 30 days. Then print the same if only 2 of them must stay in the call path.',
      hint: 'Multiply the availabilities (0.999 ** n). Downtime = (1 − availability) × 30 × 24 hours.',
      solution: [
        'UP = 0.999',
        'HOURS = 30 * 24',
        'for n in (5, 2):',
        '    av = UP ** n',
        '    print(n, round(av, 4), round((1 - av) * HOURS, 1), "h")',
        '# 5 0.995 3.6 h',
        '# 2 0.998 1.4 h'
      ].join('\n'),
      lang: 'python'
    }
  }
});
