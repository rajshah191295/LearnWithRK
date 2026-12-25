/* Clean Code & Refactoring track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Hoshi Bento and its figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Readable code',
      rows: [
        ['Intention-revealing name', 'Says what a value means or what a function returns, with its unit: <code>order_total_yen</code>'],
        ['Boolean names', 'Yes/no questions: <code>is_paid</code>, <code>has_coupon</code>'],
        ['One function, one job', 'If you need “and” to describe it, split it'],
        ['Named constant', '<code>FREE_DELIVERY_MIN_YEN = 3000</code> instead of a bare 3000'],
        ['Comments', 'Say <b>why</b>; let names and functions say what'],
        ['Formatting', 'PEP 8 plus an automatic formatter (Black, Ruff), so style is never debated']
      ]
    },
    {
      h: 'Code smells',
      rows: [
        ['Long function', 'Many lines and several jobs → Extract Function'],
        ['Duplicated code', 'Same rule in several places → extract once, call everywhere'],
        ['Long parameter list', 'Many arguments → parameter object or pass the whole object'],
        ['Feature envy', 'Uses another object’s data → Move Method to that object'],
        ['Flag argument', '<code>f(x, True)</code> → two well-named functions'],
        ['Type switch repeated', 'Same if/elif on a type in many places → polymorphism or a dict']
      ]
    },
    {
      h: 'Refactorings',
      rows: [
        ['Rename', 'The cheapest, safest improvement; let the editor do it'],
        ['Extract Variable', 'Name a puzzling expression'],
        ['Extract Function', 'Pick a block → find inputs/outputs → name it → replace → run tests'],
        ['Guard clause', 'Handle a bad case early and return; keep the happy path flat'],
        ['Replace Conditional with Polymorphism', 'One class per type with the same methods'],
        ['Functional core, imperative shell', 'Pure logic in the middle, I/O at the edges']
      ]
    },
    {
      h: 'Working safely',
      rows: [
        ['Refactoring', 'Change structure, keep behaviour, even to the last yen'],
        ['Characterization tests', 'Pin what the code does today before changing it'],
        ['Small steps', 'Change, run tests, commit; revert a red step instead of debugging it'],
        ['Two hats', 'A commit either refactors or changes behaviour, never both'],
        ['Dependency injection', 'Pass clocks, clients and files in; tests pass fakes'],
        ['Seam', 'A place to swap behaviour without editing it, e.g. a parameter with a default'],
        ['Shadow comparison', 'Run old and new code on real past data; a pure refactor gives 0 differences']
      ]
    },
    {
      h: 'Team and trade-offs',
      rows: [
        ['Small PRs', 'Reviewers read small diffs carefully and skim big ones'],
        ['Review labels', '[blocking] must change · [suggestion] author decides · [nit] optional · [praise]'],
        ['Kind and clear', 'Comment on code, give reasons, ask questions; keep the severity label'],
        ['Hotspot', 'Churn × complexity: refactor where code changes often'],
        ['When to wait', 'About to be replaced, rarely touched, release freeze, no tests and no time'],
        ['Boy-scout rule', 'Leave each file a little cleaner; refactor right before the feature that needs it']
      ]
    }
  ],
  project: {
    title: 'Rescue the Receipt Script',
    intro: 'Hoshi Bento’s receipt script works, but nobody dares to change it. Make it safe to change in small, green steps, then add a new rule: a 5% discount on orders of 10 boxes or more.',
    steps: [
      '<b>Pin the behaviour.</b> Run the starter on the three sample orders and write characterization tests that assert today’s output exactly, odd results included.',
      '<b>Rename.</b> Give every variable and the function intention-revealing names with units. Run the tests.',
      '<b>Name the numbers.</b> Replace 0.08, 3000, 300 and 20 with named constants. Run the tests.',
      '<b>Extract functions.</b> Pull out the subtotal, tax, fee and receipt text into small functions; use guard clauses for invalid orders. Run the tests after each one.',
      '<b>Separate I/O.</b> Make a pure <code>build_receipt(order)</code> that returns text, and a thin <code>main()</code> that prints. Pass any clock or output function in.',
      '<b>Change behaviour, separately.</b> Now add the 10-box discount in its own step, with new tests for 9, 10 and 11 boxes.',
      '<b>Review yourself.</b> Read the full diff as a reviewer would and write a short PR description: why, what, how tested.'
    ],
    starter: [
      '# Hoshi Bento receipt script (2019). Works. Nobody knows why.',
      'def r(o):',
      '    t = 0',
      '    n = 0',
      '    for x in o["l"]:',
      '        t = t + x[1] * x[2]',
      '        n = n + x[2]',
      '    if n > 20:',
      '        return "ERROR"',
      '    else:',
      '        if n == 0:',
      '            return "ERROR"',
      '        else:',
      '            tx = int(t * 0.08)',
      '            if t >= 3000:',
      '                f = 0',
      '            else:',
      '                f = 300',
      '            return o["id"] + ": " + str(t + tx + f) + " yen"',
      '',
      'ORDERS = [',
      '    {"id": "A-17", "l": [("karaage", 680, 2), ("salmon", 820, 1)]},',
      '    {"id": "B-02", "l": [("deluxe", 1200, 3)]},',
      '    {"id": "C-09", "l": []},',
      ']',
      'for o in ORDERS:',
      '    print(r(o))',
      '# A-17: 2654 yen',
      '# B-02: 3888 yen',
      '# C-09 -> ERROR'
    ].join('\n'),
    done: [
      'Characterization tests for the three sample orders pass before and after every step',
      'No single-letter names outside short loops; every number has a named constant',
      'No function is longer than about 10 lines, and nesting is at most one level deep',
      '<code>build_receipt</code> does no printing or file access and has its own unit tests',
      'The 10-box discount arrived in a separate commit with tests for 9, 10 and 11 boxes',
      'A short PR description explains why, what changed and how it was tested'
    ],
    stretch: [
      'Represent money with <code>Decimal</code> and write down the rounding rule in a docstring.',
      'Replace the two error strings with exceptions and decide, with a test, what the caller shows.',
      'Add a delivery plan (standard, express) with one class per plan, without editing <code>build_receipt</code> when a plan is added.',
      'Write a shadow comparison that runs the 2019 version and yours on 1,000 random orders and reports any difference.'
    ]
  }
};
