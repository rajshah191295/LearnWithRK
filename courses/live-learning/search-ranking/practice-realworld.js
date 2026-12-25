/* Search & Ranking track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons (realworld.js).
 * Numbers match the lessons. All companies, products and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ab-test-search': {
    quiz: [
      { q: 'Why split an A/B test by user rather than by single search?', o: ['It needs fewer servers', 'So each person always sees the same ranker and the comparison does not blur', 'Because searches cannot be counted', 'To make the test shorter'], a: 1,
        why: 'If one person sees both rankers, their behaviour mixes the two and the difference shrinks or becomes hard to read.' },
      { q: 'A planned 50/50 test ends with 52% of users in A and 48% in B. What should you suspect first?', o: ['Ranker A is better', 'A bug in assignment or logging (sample ratio mismatch)', 'Normal randomness at any size', 'Ranker B is slower'], a: 1,
        why: 'With large samples, a split this far from plan is almost never chance. Find the cause before trusting any metric.' },
      { q: 'CTR is 31.0% in A and 32.0% in B with 40,000 searches each, giving z ≈ 3.04. What does that tell you?', o: ['The lift is very unlikely to be noise at the 5% level', 'The lift is exactly 3.04 points', 'B is 3 times better', 'The test failed'], a: 0,
        why: '|z| > 1.96 is significant at the 5% level (two-sided). It says nothing about whether the lift is worth any cost in guardrails.' },
      { q: 'B wins on CTR but p95 latency rose from 140 to 185 ms against a 200 ms budget. What is a sensible decision?', o: ['Reject B because latency rose', 'Ship B, keep a holdback, and fix the latency before it eats the gain', 'Ignore latency entirely', 'Restart the test with a new metric'], a: 1,
        why: 'The guardrail is still within budget, so B can ship, but the margin is thin and needs work.' }
    ],
    tryit: {
      task: 'Write <code>z_test(c_a, n_a, c_b, n_b)</code> for two proportions. Check the lesson (12,400 / 40,000 vs 12,800 / 40,000 → 3.04), then try 4,000 users per arm with the same rates. Is the result still significant?',
      hint: 'Pooled p = (c_a + c_b) / (n_a + n_b); se = √(p(1 − p)(1/n_a + 1/n_b)); z = (p_b − p_a) / se.',
      solution: [
        'import math',
        'def z_test(c_a, n_a, c_b, n_b):',
        '    p_a, p_b = c_a / n_a, c_b / n_b',
        '    p = (c_a + c_b) / (n_a + n_b)',
        '    se = math.sqrt(p * (1 - p) * (1 / n_a + 1 / n_b))',
        '    return (p_b - p_a) / se',
        'print(round(z_test(12_400, 40_000, 12_800, 40_000), 2))   # 3.04',
        'print(round(z_test(1_240, 4_000, 1_280, 4_000), 2))       # 0.96, not significant',
        '# ten times fewer users: the same +1 point can no longer be told apart from noise'
      ].join('\n'),
      lang: 'python'
    }
  },
  'zero-results-incident': {
    quiz: [
      { q: 'Zero-result rate jumps from 3% to 11% right after a deploy. What is the best first action?', o: ['Write the postmortem', 'Roll back to the last good release, then investigate', 'Patch the analyser live in production', 'Wait a day to see if it recovers'], a: 1,
        why: 'Mitigate first. A rollback stops the damage in minutes; the root cause can be found calmly afterwards.' },
      { q: 'What was the root cause in the lesson?', o: ['The index was deleted', 'The query analyser lost its NFKC normaliser, so half-width and full-width queries no longer matched indexed terms', 'Too many users searched at once', 'The synonym list grew too large'], a: 1,
        why: 'Index-time text was normalised and query-time text was not, so ｽﾆｰｶｰ never met スニーカー.' },
      { q: 'Why did the alert wait for two intervals above 6% before paging?', o: ['To hide the incident', 'To avoid paging on a single noisy blip', 'Because alerts are slow', 'It is a legal requirement'], a: 1,
        why: 'Pages that fire on noise train people to ignore them. A short persistence window keeps alerts trustworthy.' },
      { q: 'Which action best prevents this kind of bug from shipping again?', o: ['Asking reviewers to be more careful', 'A CI check that runs golden queries (including full-width forms) and compares index-time and query-time analysis', 'Deploying only on Fridays', 'Removing the alert'], a: 1,
        why: 'An automatic test catches the bug before deploy. “Be careful” is not a control.' }
    ],
    tryit: {
      task: 'Write <code>parity_problems(samples, index_an, query_an)</code> that returns every sample text whose index-time and query-time tokens differ. Test it with an index analyser that applies NFKC and a broken query analyser that does not.',
      hint: 'unicodedata.normalize("NFKC", s) folds half-width katakana and full-width letters. Compare the two token lists for each sample.',
      solution: [
        'import unicodedata',
        'def index_an(s):',
        '    return unicodedata.normalize("NFKC", s).lower().split()',
        'def query_an_broken(s):',
        '    return s.lower().split()',
        'def parity_problems(samples, a, b):',
        '    return [s for s in samples if a(s) != b(s)]',
        'samples = ["スニーカー", "ｽﾆｰｶｰ", "Ｔシャツ", "rain jacket", "ﾘｭｯｸ"]',
        'print(parity_problems(samples, index_an, query_an_broken))',
        '# [\'ｽﾆｰｶｰ\', \'Ｔシャツ\', \'ﾘｭｯｸ\']  -> fail the build'
      ].join('\n'),
      lang: 'python'
    }
  },
  'click-bias': {
    quiz: [
      { q: 'An item at rank 2 has CTR 0.18 and the examination propensity at rank 2 is 0.6. What is its debiased CTR?', o: ['0.108', '0.18', '0.30', '0.78'], a: 2,
        why: '0.18 ÷ 0.6 = 0.30: once seen, it is as attractive as the item at rank 1.' },
      { q: 'How can you estimate the examination propensity of each rank?', o: ['Ask users in a survey', 'Randomly swap results between ranks for a small share of traffic and compare clicks on the same item', 'Use the BM25 score', 'Count impressions only'], a: 1,
        why: 'Randomisation separates the effect of the position from the effect of the item.' },
      { q: 'Why cap inverse propensity weights?', o: ['To make training faster', 'So a few clicks at rarely seen ranks do not dominate training with huge weights', 'Because weights must be integers', 'To hide position bias'], a: 1,
        why: 'Tiny propensities give huge weights and high variance. Capping trades a little bias for much more stable training.' },
      { q: 'What is the feedback loop risk when a ranker learns only from its own clicks?', o: ['It gets slower', 'Items it never shows never get clicks, so old winners stay on top', 'It forgets the BM25 scores', 'Clicks stop being logged'], a: 1,
        why: 'Keep a little randomised exploration so new and lower-ranked items can collect feedback.' }
    ],
    tryit: {
      task: 'Given clicks and impressions per (item, rank) and the propensities 1.0, 0.6, 0.4, 0.3, compute each item’s debiased CTR across all ranks it appeared at, weighting clicks by 1 ÷ propensity with a cap of 10. Which item is really best?',
      hint: 'Debiased CTR ≈ Σ clicks × w(rank) ÷ Σ impressions, where w = min(1 / prop, cap).',
      solution: [
        'PROP = {1: 1.0, 2: 0.6, 3: 0.4, 4: 0.3}',
        'LOG = [("navy", 1, 10_000, 3_000), ("light", 2, 10_000, 1_800),',
        '       ("storm", 3, 2_000, 300), ("storm", 4, 1_000, 110)]',
        'def w(rank, cap=10.0):',
        '    return min(1 / PROP[rank], cap)',
        'num, den = {}, {}',
        'for item, rank, imp, clicks in LOG:',
        '    num[item] = num.get(item, 0) + clicks * w(rank)',
        '    den[item] = den.get(item, 0) + imp',
        'for item in num:',
        '    print(item, round(num[item] / den[item], 3))',
        '# navy 0.3   light 0.3   storm 0.372  -> the storm jacket deserves a higher rank'
      ].join('\n'),
      lang: 'python'
    }
  }
});
