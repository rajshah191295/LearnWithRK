/* Experimentation & A/B Testing track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Design before data',
      rows: [
        ['Hypothesis', 'What you saw · what you change · what you expect · how you measure it'],
        ['Primary metric', 'The one number that decides, chosen before the test'],
        ['Guardrails', 'Must not get worse: profit, speed, errors, opt-outs; any one can veto'],
        ['Decision rule', 'Written first, e.g. “ship if primary ≥ +2% and no guardrail < −0.5%”'],
        ['Control group', 'Randomised, running at the same time as treatment']
      ]
    },
    {
      h: 'Assignment',
      rows: [
        ['Bucket', 'hash(salt + ":" + id) % 100 → ranges map to arms; stable, no lookup'],
        ['Salt', 'New per experiment, so tests do not stack on the same users'],
        ['Randomisation unit', 'User (default), device, session, page view or cluster'],
        ['Unit of analysis', 'Compute statistics over the unit you randomised'],
        ['Interference', 'Shared supply or networks → switchback (time slots) or geo / cluster tests']
      ]
    },
    {
      h: 'Reading a result',
      rows: [
        ['Standard error (proportions)', '√(pA(1−pA)/nA + pB(1−pB)/nB)'],
        ['z', 'Gap ÷ standard error'],
        ['p-value', 'Chance of a gap this big or bigger if the change did nothing'],
        ['95% interval', 'Gap ± 1.96 × SE; report it with every result'],
        ['Practical bar', 'The lift that pays for the change; compare the interval with it']
      ]
    },
    {
      h: 'Planning',
      rows: [
        ['MDE', 'Smallest effect worth detecting, set by the business'],
        ['n per arm', '(z₀.₉₇₅ + z₀.₈₀)² × (p1(1−p1) + p2(1−p2)) ÷ (p2 − p1)²'],
        ['Half the MDE', 'About four times the users'],
        ['Run time', 'Users needed ÷ daily eligible traffic, rounded up to whole weeks'],
        ['CUPED', 'Y − θ(X − mean X) with pre-test X; removes about ρ² of the variance']
      ]
    },
    {
      h: 'Traps',
      rows: [
        ['Peeking', 'Stopping at the first p < 0.05 inflates false positives (20 looks ≈ 25%)'],
        ['SRM', 'Split differs from plan (χ² p < 0.001): do not read the metrics'],
        ['Many metrics', '20 metrics → 64% chance of a false win; Bonferroni or Benjamini–Hochberg'],
        ['Novelty / primacy', 'Early lifts fade, early dips recover; look at lift by week of exposure'],
        ['Winner’s curse', 'Shipped estimates are inflated; use a long-term holdout to plan']
      ]
    }
  ],
  project: {
    title: 'Build an Experiment Readout Tool',
    intro: 'Write a small Python tool that takes an experiment’s raw counts and produces the readout a team needs before deciding: health checks first, then the result with an interval, then a decision from a rule written in advance. You will use it on three example tests, one of which is broken.',
    steps: [
      '<b>Plan.</b> Write <code>n_per_arm(base, mde)</code> and print the users and whole weeks needed for each test at its daily traffic.',
      '<b>Check health.</b> Write <code>srm_p(a, b, share_a)</code>. If p &lt; 0.001, print “SRM: do not read” and stop for that test.',
      '<b>Read the primary metric.</b> For conversion, print the gap in points, relative lift, p-value and 95% interval.',
      '<b>Check guardrails.</b> For each guardrail, print its change and whether it breaks its limit.',
      '<b>Decide.</b> Apply the decision table: interval vs zero and vs the practical bar, plus guardrail vetoes. Print one of ship / ship small / no evidence yet / kill.',
      '<b>Correct.</b> If a test reports several secondary metrics, mark which survive Benjamini–Hochberg.',
      '<b>Write the memo.</b> Print a five-line memo per test: decision, evidence, risks, monitoring, next step.'
    ],
    starter: [
      '# Experiment readout tool · standard library only · fictional data',
      'from statistics import NormalDist',
      'Z = NormalDist()',
      '',
      'TESTS = {',
      '    "free-delivery": {"plan": 0.5, "a": (40_000, 2_000), "b": (40_150, 2_130),',
      '                      "bar": 0.03, "guard": {"profit_per_visitor": (-0.018, -0.005)}},',
      '    "new-search":    {"plan": 0.5, "a": (50_000, 2_500), "b": (48_600, 2_620),',
      '                      "bar": 0.02, "guard": {}},',
      '    "photo-reviews": {"plan": 0.5, "a": (30_000, 1_500), "b": (30_100, 1_560),',
      '                      "bar": 0.01, "guard": {"p95_load_ms": (12, 50)}},',
      '}',
      '# each arm: (users, conversions) · guard: name -> (observed change, limit)',
      '',
      'def srm_p(a, b, share_a=0.5):',
      '    ...',
      '',
      'def readout(name, t):',
      '    ...',
      '',
      'for name, t in TESTS.items():',
      '    readout(name, t)'
    ].join('\n'),
    done: [
      'The “new-search” test is flagged as SRM and its metrics are not shown',
      'Each healthy test prints the gap, relative lift, p-value and 95% interval',
      'A test whose primary passes but a guardrail breaks is not shipped',
      'The decision uses the interval against both zero and the practical bar',
      'Every test ends with a five-line memo'
    ],
    stretch: [
      'Add CUPED: accept a pre-period mean and correlation per arm and show the narrower interval',
      'Add a sequential mode: show how many daily looks the plan allows and the stricter threshold per look',
      'Export all readouts to one Markdown file for the weekly review'
    ]
  }
};
