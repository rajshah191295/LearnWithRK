/* Experimentation & A/B Testing track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'significance-ci': {
    quiz: [
      { q: 'A test gives p = 0.03. What does that mean?', o: ['There is a 97% chance B is better', 'If B changed nothing, a gap this big or bigger would appear about 3% of the time', 'B is 3% better than A', 'The result will repeat 97% of the time'], a: 1,
        why: 'The p-value assumes no effect and asks how surprising the data are. It is not the probability that B is better, nor the size of the effect.' },
      { q: 'The 95% interval for the gap is −0.02 to +1.22 points. Which reading is right?', o: ['B is worse', 'B is better by 1.22 points', 'The data fit anything from no effect to a large win', 'The test is broken'], a: 2,
        why: 'The interval contains zero, so the result is not significant at 5%, but it also contains large wins. It means “not enough evidence yet”, not “no effect”.' },
      { q: 'Same conversion rates, four times the users. What happens to the standard error?', o: ['It stays the same', 'It falls to a quarter', 'It doubles', 'It halves'], a: 3,
        why: 'The standard error shrinks with the square root of n: √4 = 2, so it halves. In the lesson, 0.32 points became 0.16.' },
      { q: 'Why report the interval rather than only “significant / not significant”?', o: ['It shows the likely size of the effect and the doubt', 'It is always narrower than the p-value', 'It avoids the need for a control group', 'It removes the effect of peeking'], a: 0,
        why: 'An interval in the metric’s units lets people judge practical value: a significant but tiny effect may not be worth shipping.' }
    ],
    tryit: {
      task: '<b>Read a result.</b> Control: 12,000 users, 840 orders. Treatment: 12,000 users, 924 orders. Print the gap in points, the standard error, z, the two-sided p-value and the 95% interval. Is it significant at 5%?',
      hint: 'se = sqrt(pA(1−pA)/nA + pB(1−pB)/nB); p = 2 × (1 − NormalDist().cdf(|z|)); interval = gap ± 1.96 × se.',
      solution: [
        'from statistics import NormalDist',
        'na, ca, nb, cb = 12_000, 840, 12_000, 924',
        'pa, pb = ca / na, cb / nb                 # 7.0%, 7.7%',
        'diff = pb - pa',
        'se = (pa * (1 - pa) / na + pb * (1 - pb) / nb) ** 0.5',
        'z = diff / se',
        'p = 2 * (1 - NormalDist().cdf(abs(z)))',
        'lo, hi = diff - 1.96 * se, diff + 1.96 * se',
        'print(f"{diff:+.2%} se={se:.2%} z={z:.2f} p={p:.3f} [{lo:+.2%}, {hi:+.2%}]")',
        '# +0.70% se=0.34% z=2.08 p=0.038 [+0.04%, +1.36%] -> significant'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sample-size-power': {
    quiz: [
      { q: 'What is the MDE?', o: ['The effect the test found', 'The smallest true effect the test is designed to detect', 'The largest effect allowed by guardrails', 'The average effect of past tests'], a: 1,
        why: 'The minimum detectable effect is chosen before the test, from what would matter to the business. It drives the sample size.' },
      { q: 'You halve the MDE from +10% to +5%. Roughly how many users do you need?', o: ['Half as many', 'Twice as many', 'The same', 'About four times as many'], a: 3,
        why: 'n grows with 1 ÷ MDE². In the lesson, 31,231 per arm became 122,121.' },
      { q: 'Power is 80%. What does that mean?', o: ['If the MDE is real, the test detects it 80% of the time', '80% of tests will be significant', 'The false-positive rate is 20%', 'The result is 80% certain'], a: 0,
        why: 'Power is the chance of detecting a real effect of the MDE size. With 80%, one real win in five is missed (β = 20%).' },
      { q: 'The calculation says 15.6 days. What run time do you plan?', o: ['15 days', '16 days', '3 whole weeks', 'Until it is significant'], a: 2,
        why: 'Round up to whole weeks so every weekday and weekend counts equally, with a little margin. Running “until significant” is peeking.' }
    ],
    tryit: {
      task: '<b>Plan a test.</b> Baseline conversion 8%, MDE +5% relative, α 5% two-sided, power 80%. Print users per arm, and the days needed with 6,000 eligible visitors a day across both arms, rounded up to whole weeks.',
      hint: 'n = (z(0.975) + z(0.80))² × (p1(1−p1) + p2(1−p2)) ÷ (p2 − p1)². Total users = 2n.',
      solution: [
        'from statistics import NormalDist',
        'import math',
        'z = NormalDist().inv_cdf',
        'p1 = 0.08',
        'p2 = p1 * 1.05',
        'k = (z(0.975) + z(0.80)) ** 2',
        'n = math.ceil(k * (p1 * (1 - p1) + p2 * (1 - p2)) / (p2 - p1) ** 2)',
        'days = 2 * n / 6_000',
        'weeks = math.ceil(days / 7)',
        'print(n, round(days, 1), weeks)',
        '# 73851 24.6 4'
      ].join('\n'),
      lang: 'python'
    }
  },

  'peeking': {
    quiz: [
      { q: 'An A/A test is checked daily and stopped at the first p < 0.05. What happens to the false-positive rate?', o: ['It stays at 5%', 'It falls below 5%', 'It rises well above 5%', 'It becomes exactly 50%'], a: 2,
        why: 'Each look is another chance for the wandering result to cross the line. With 20 looks the rate is about 25%.' },
      { q: 'Which approach lets you look at a test often without inflating false positives?', o: ['A sequential test with stricter early bounds', 'Looking only on weekdays', 'Using a 90% interval', 'Adding more metrics'], a: 0,
        why: 'Sequential designs (alpha spending, always-valid methods) are built for many looks and keep the total error rate at α.' },
      { q: 'On day 3 a guardrail shows payment errors doubled. What should you do?', o: ['Wait for the planned end date', 'Stop or roll back the test now', 'Ignore it; guardrails are secondary', 'Increase the traffic to get significance'], a: 1,
        why: 'Stopping early for harm is always allowed. The peeking problem is about stopping early to declare a win.' },
      { q: 'Besides false positives, what else goes wrong when you stop at the first “win”?', o: ['The test needs more users', 'Randomisation breaks', 'Guardrails stop working', 'The reported effect tends to be exaggerated'], a: 3,
        why: 'You stop when noise pushed the estimate high, so the effect you report is biased upward.' }
    ],
    tryit: {
      task: '<b>Simulate peeking.</b> Run 2,000 A/A tests of 14 days, 500 users per arm per day, 5% conversion. For each, check after every day whether p < 0.05. Print the share of tests that were “significant” on the last day only, and the share that were significant on <b>any</b> day.',
      hint: 'Use random.random() < 0.05 to simulate conversions; keep running totals; compute a two-proportion z-test each day.',
      solution: [
        'import random',
        'from statistics import NormalDist',
        'def p_value(ca, cb, n):',
        '    pa, pb = ca / n, cb / n',
        '    pool = (ca + cb) / (2 * n)',
        '    se = (2 * pool * (1 - pool) / n) ** 0.5',
        '    z = (pb - pa) / se if se else 0',
        '    return 2 * (1 - NormalDist().cdf(abs(z)))',
        'random.seed(7)',
        'end = anyday = 0',
        'for t in range(2_000):',
        '    ca = cb = n = 0',
        '    hit = False',
        '    for day in range(14):',
        '        n += 500',
        '        ca += sum(random.random() < 0.05 for _ in range(500))',
        '        cb += sum(random.random() < 0.05 for _ in range(500))',
        '        hit = hit or p_value(ca, cb, n) < 0.05',
        '    end += p_value(ca, cb, n) < 0.05',
        '    anyday += hit',
        'print(end / 2_000, anyday / 2_000)   # about 0.05 vs well above it'
      ].join('\n'),
      lang: 'python'
    }
  },

  'aa-srm': {
    quiz: [
      { q: 'You run 100 A/A tests. About how many should look significant at 5%?', o: ['0', 'About 5', 'About 50', 'All of them'], a: 1,
        why: 'With no real difference, a 5% test flags about 5% of comparisons by chance. Many more points to a bug or a wrong variance formula.' },
      { q: 'A 50/50 test shows 50,000 vs 48,600 users (p ≈ 0.00001 for the split). What do you do first?', o: ['Read the metrics; the gap is small', 'Re-weight the arms to 50/50', 'Ship the arm with more users', 'Stop and find what removes users from one arm'], a: 3,
        why: 'That is a sample ratio mismatch. The lost users are not random, so every metric may be biased. Find the cause before reading anything.' },
      { q: 'Which is a likely cause of a sample ratio mismatch?', o: ['The treatment page loads slower, so some users leave before being logged', 'The primary metric is revenue', 'The test ran for three weeks', 'The MDE was too small'], a: 0,
        why: 'Anything that makes logging depend on the arm (slower pages, redirects, crashes, bot filters) changes the counts.' },
      { q: 'A healthy test shows 49,450 vs 49,150 users. The SRM check gives p = 0.34. What does that tell you?', o: ['The test failed', 'Treatment won', 'The split is within normal chance; go on to the metrics', 'The test needs more users'], a: 2,
        why: 'A high p-value for the split means nothing unusual. The check is about trusting the data, not about the result.' }
    ],
    tryit: {
      task: '<b>Write an SRM check.</b> Write <code>srm_p(a, b, share_a=0.5)</code> that returns the chi-square p-value for the observed counts against the planned split. Test it on (50,000, 48,600), on (49,450, 49,150) and on a 20/80 test with (20,600, 79,400).',
      hint: 'Expected counts are total × share. With 1 degree of freedom, p = 2 × (1 − Φ(√χ²)).',
      solution: [
        'from statistics import NormalDist',
        'def srm_p(a, b, share_a=0.5):',
        '    n = a + b',
        '    ea, eb = n * share_a, n * (1 - share_a)',
        '    chi2 = (a - ea) ** 2 / ea + (b - eb) ** 2 / eb',
        '    return 2 * (1 - NormalDist().cdf(chi2 ** 0.5))',
        'print(f"{srm_p(50_000, 48_600):.6f}")        # 0.000008 -> SRM',
        'print(f"{srm_p(49_450, 49_150):.2f}")        # 0.34 -> fine',
        'print(f"{srm_p(20_600, 79_400, 0.2):.6f}")   # 0.000002 -> SRM'
      ].join('\n'),
      lang: 'python'
    }
  }
});
