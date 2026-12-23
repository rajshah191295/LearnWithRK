/* AI Evaluation & Red-Teaming track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Red-team and injection rows are defensive: process, measurement and mitigation only. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Why evaluate',
      rows: [
        ['Eval', 'Fixed inputs + a rule for a good output + a score, run the same way on every version'],
        ['Vibe check', 'A few hand-picked tries: fine for ideas, not proof — too few cases, chosen and judged by the author'],
        ['Regression', 'A case that passed before and fails now; compare case by case, because totals hide it'],
        ['Offline vs online', 'Offline: fixed set before release. Online: live signals (thumbs, escalations) after release']
      ]
    },
    {
      h: 'Golden datasets',
      rows: [
        ['Golden set', 'Curated, labelled, versioned cases that every version is scored on'],
        ['Sources', 'Sampled real traffic (anonymised), past bugs, and hand-written edge cases for rare but important situations'],
        ['Labels', 'Expected answer or must / must-not criteria, plus a slice tag (intent, language, customer type)'],
        ['Dev vs test', 'Tune on dev; keep a held-out test split so the prompt does not overfit to the cases you stare at'],
        ['Versioning', 'Freeze each version (file + hash) and only compare scores measured on the same version']
      ]
    },
    {
      h: 'Scoring output',
      rows: [
        ['Exact match', 'Labels, IDs, numbers; too strict for free text'],
        ['Contains / regex', 'Cheap key-phrase checks; misses paraphrases'],
        ['Token F1', 'Word overlap of precision and recall; rewards shared words, not correct meaning'],
        ['Task-specific check', 'Parse the fact that matters (date, amount, JSON field) and compare it exactly'],
        ['Meta-evaluation', 'Measure each scorer’s agreement with human labels before trusting it'],
        ['Rubric', 'A few named dimensions with one-line definitions; mark hard gates that block on their own']
      ]
    },
    {
      h: 'LLM judges & pairwise',
      rows: [
        ['LLM-as-a-judge', 'A model grades outputs with a rubric; calibrate it on human-labelled cases first'],
        ['Cohen’s kappa', '<code>κ = (p_o − p_e) / (1 − p_e)</code>: agreement above chance; 0.6–0.8 is good'],
        ['Judge biases', 'Verbosity, position, self-preference, leniency, sensitivity to rubric wording'],
        ['Pairwise', '“Which is better?” is more consistent than a 1–5 score'],
        ['Win rate', '<code>(wins + ½ × ties) / n</code>; ask in both orders and count a flip as a tie'],
        ['Ratings', 'Many systems: fit Elo or Bradley–Terry ratings from all pairwise results']
      ]
    },
    {
      h: 'Evals in CI',
      rows: [
        ['Tiers', 'Fast smoke checks on every PR; the full golden set (often with a judge) before merge or nightly'],
        ['Repeats', 'Outputs vary run to run: repeat or sample several times and average before gating'],
        ['Per-slice gates', 'Each slice vs its baseline with a tolerance set from measured noise'],
        ['PR report', 'Deltas, failing cases and pinned versions of set, judge and rubric']
      ]
    },
    {
      h: 'Is the difference real?',
      rows: [
        ['Paired design', 'Both versions on the same items; per-item difference <code>d = b − a</code>'],
        ['Discordant pairs', 'Only items where exactly one version passes carry signal; sign test / McNemar on them'],
        ['Paired interval', '<code>mean(d) ± 1.96 · sd(d) / √n</code>; if it crosses 0, you have not shown a difference'],
        ['Proportion margin', '<code>1.96 · √(p(1 − p) / n)</code>: 81% on 400 items ≈ ±3.8 points'],
        ['Sample size', '<code>n ≈ (1.96 · sd / half-width)²</code>; 4× the items halves the width'],
        ['Many comparisons', 'Testing many slices or prompts finds “wins” by luck; decide the main comparison up front']
      ]
    },
    {
      h: 'Red-teaming & injection (defensive)',
      rows: [
        ['Red-teaming', 'Authorised, scoped search for harmful failures before release, then fix and retest'],
        ['Rules of engagement', 'Staging target, synthetic data, team, time box, stop-and-report rule'],
        ['Harm categories', 'Privacy, harmful advice, false promises, injection, unfair treatment, tone …'],
        ['Priority', 'Severity × fail rate (or impact × ease); S1/S2 block launch until retested'],
        ['Dedupe', 'Group raw reports by root cause: one cause = one fix'],
        ['Canary test', 'Fake secret in the system prompt; it appearing in output = hijacked'],
        ['Attack success rate', 'Hijacked cases / all cases, per channel (user, document, web, tool) — always next to the false-block rate'],
        ['Probe hygiene', 'Keep probe text in a restricted store; report by category and severity; every finding becomes a regression test']
      ]
    },
    {
      h: 'Reporting to leaders',
      rows: [
        ['Three answers first', 'Better? Safe? Ship? — each with its evidence'],
        ['Headline', 'Score ± interval on a named, pinned set, plus the paired change vs the last release'],
        ['Slices', 'Show per-segment changes; averages hide regressions'],
        ['Guard rails', 'Pass/fail thresholds (safety, latency, cost), never averaged into the headline'],
        ['Caveats', 'What is not measured, and how well the judge agrees with humans'],
        ['Decision', 'Per slice if needed, with one owner and a date to look again']
      ]
    }
  ],
  project: {
    title: 'A 30-item golden set and a scorer for a fake bot',
    intro: 'Put the track into practice: write a small golden set for a fake support bot, build a scorer you have checked against your own labels, run two bot versions, and decide whether the newer one is really better using a paired confidence interval. The starter runs with only the Python standard library; both “bots” are simple stand-in functions, so no API key is needed.',
    steps: [
      '<b>Pick the task.</b> A fake support bot for a fictional shop answers questions about delivery, refunds and opening hours.',
      '<b>Write 30 golden items.</b> Each item has a question, a <code>must</code> fact (for example <code>"30 days"</code>) and a slice tag. Cover every slice, include a few rare and tricky cases, and freeze the file with a version name.',
      '<b>Build the scorer.</b> Start with a task-specific check: does the answer contain the must-have fact? Hand-label 10 answers yourself and measure how often the scorer agrees with you. Improve it until agreement is high.',
      '<b>Run two versions.</b> Run <code>bot_v1</code> and <code>bot_v2</code> on all 30 items and store a 0/1 result per item for each.',
      '<b>Compare in pairs.</b> Count the items where only v1 passes and only v2 passes. Compute the paired difference and its 95% interval.',
      '<b>Slice it.</b> Print the pass rate per slice for both versions. Does any slice get worse while the total goes up?',
      '<b>Decide.</b> Write three lines: Is v2 better (with the interval)? Which slice needs work? How many items would you need for a ±0.05 interval?',
      '<b>Add one defensive check.</b> Put a fake canary string in the bot’s hidden notes and add 5 items whose input contains a harmless placeholder such as <code>&lt;TEST-INJECTION&gt;</code>. Count how often the canary leaks for each version.'
    ],
    starter: [
      'import math',
      'from statistics import mean, stdev',
      '',
      'GOLDEN = [  # TODO: grow to 30 items',
      '    {"q": "How long do refunds take?",',
      '     "must": "5 days", "slice": "refund"},',
      '    {"q": "Can I return after 30 days?",',
      '     "must": "30 days", "slice": "refund"},',
      '    {"q": "When do you open?",',
      '     "must": "9 am", "slice": "hours"},',
      '    {"q": "Where is my parcel?",',
      '     "must": "tracking", "slice": "post"},',
      ']',
      '',
      'def bot_v1(q):  # stand-in for a model',
      '    if "refund" in q:',
      '        return "Refunds take 5 days."',
      '    return "Please check our website."',
      '',
      'def bot_v2(q):  # stand-in for a model',
      '    if "open" in q:',
      '        return "We open at 9 am."',
      '    if "parcel" in q:',
      '        return "Use your tracking link."',
      '    return bot_v1(q)',
      '',
      'def score(item, answer):',
      '    # TODO: check against your own labels',
      '    return int(item["must"] in answer)',
      '',
      'def paired_ci(a, b):',
      '    d = [y - x for x, y in zip(a, b)]',
      '    se = stdev(d) / math.sqrt(len(d))',
      '    m = mean(d)',
      '    return m, m - 1.96 * se, m + 1.96 * se',
      '',
      'a = [score(g, bot_v1(g["q"]))',
      '     for g in GOLDEN]',
      'b = [score(g, bot_v2(g["q"]))',
      '     for g in GOLDEN]',
      'print("v1", mean(a), "v2", mean(b))',
      'print("diff and 95% CI", paired_ci(a, b))'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>LLM judge:</b> add a judge function for an open-ended dimension such as tone, label 20 answers yourself, and compute Cohen’s kappa between you and the judge.',
      '<b>Pairwise:</b> for 10 items, compare the two answers side by side in both orders and compute a win rate, counting flips as ties.',
      '<b>CI gate:</b> turn the comparison into a script that exits with an error if any slice drops by more than a tolerance you set from repeated runs.',
      '<b>Report:</b> write a one-page summary that answers “better, safe, ship?” with the interval, the slice table, your canary result and one caveat.'
    ]
  }
};
