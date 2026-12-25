/* Recommender Systems track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers come from the lessons' fixed data (advanced.js). People, shops and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rs-metrics': {
    quiz: [
      { q: 'Aiko’s top 5 has hits at ranks 1, 3 and 4, and she had 4 relevant items. What is recall@5?', o: ['0.60', '0.75', '0.80', '1.00'], a: 1,
        why: 'Recall@5 = hits ÷ relevant = 3 ÷ 4 = 0.75. 0.60 is precision@5 (3 hits ÷ 5 slots).' },
      { q: 'The same three hits move to ranks 3, 4 and 5. What changes?', o: ['Precision@5 drops', 'Recall@5 drops', 'Average precision drops from 0.60 to 0.36; precision and recall stay the same', 'Nothing: these metrics ignore order'], a: 2,
        why: 'Precision and recall only count hits. AP takes the precision at each hit (1/3, 2/4, 3/5 instead of 1/1, 2/3, 3/4), so it rewards hits near the top.' },
      { q: 'Why is DCG divided by IDCG to get NDCG?', o: ['To make scores comparable across users with different numbers and grades of relevant items', 'To remove the log discount', 'To turn graded relevance into hit / no hit', 'Because DCG can be negative'], a: 0,
        why: 'IDCG is the best DCG possible for that user (6.32 for Aiko). Dividing gives a value from 0 to 1, so a user with many highly relevant items does not dominate the average.' },
      { q: 'The catalogue has 1,200 items and Aiko has 4 relevant ones. A model predicts “not relevant” for every item. Which is true?', o: ['It is a strong baseline because it is 99.67% accurate', 'Its NDCG@5 is 1.0', 'Its precision is 0.9967', 'It is 99.67% accurate with recall 0, so accuracy is the wrong metric for ranking'], a: 3,
        why: 'Relevant items are rare, so accuracy is dominated by easy “no” answers. Ranking metrics look at the top of the list, where the model found nothing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>ndcg_at_k(ranked, grades, k)</code> where <code>grades</code> maps an item to its grade (missing = 0). Check it on the lesson data (expect <code>0.69</code>). Then swap ranks 1 and 2, so yuzu jam comes first: what NDCG@5 do you get, and why is it lower?',
      hint: 'DCG adds <code>grade / log2(rank + 1)</code> with ranks from 1. IDCG is the DCG of the grades sorted from high to low, cut at k.',
      solution: [
        'from math import log2',
        '',
        'def dcg(gs):',
        '    return sum(g / log2(r + 1) for r, g in enumerate(gs, 1))',
        '',
        'def ndcg_at_k(ranked, grades, k):',
        '    got = dcg([grades.get(i, 0) for i in ranked[:k]])',
        '    best = dcg(sorted(grades.values(), reverse=True)[:k])',
        '    return got / best if best else 0.0',
        '',
        'held = {"matcha": 3, "umeboshi": 3, "soba": 2, "senbei": 1}',
        'top = ["matcha", "yuzu jam", "senbei", "soba", "miso"]',
        'print(round(ndcg_at_k(top, held, 5), 2))    # 0.69',
        'swap = ["yuzu jam", "matcha", "senbei", "soba", "miso"]',
        'print(round(ndcg_at_k(swap, held, 5), 2))   # 0.51',
        '# matcha (grade 3) now sits at rank 2: its gain is',
        '# divided by log2(3) = 1.58 instead of 1'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-two-tower': {
    quiz: [
      { q: 'The ranker needs 0.08 ms per item. How long would it take to score all 2,000,000 items for one request?', o: ['160 ms', '1,600 ms', '16,000 ms', '160,000 ms'], a: 3,
        why: '2,000,000 × 0.08 ms = 160,000 ms, almost three minutes. On 500 retrieved candidates it takes 40 ms, which fits the 100 ms budget.' },
      { q: 'The user vector is u = (0.80, 0.60) and yuzu jam’s item vector is (0.30, 0.90). What is the retrieval score?', o: ['0.78', '1.20', '0.54', '0.24'], a: 0,
        why: 'Dot product: 0.80 × 0.30 + 0.60 × 0.90 = 0.24 + 0.54 = 0.78. 0.24 and 0.54 are only the two halves.' },
      { q: 'Which part is usually computed at request time?', o: ['Item vectors for the whole catalogue', 'The ANN index itself', 'The user vector from the user tower', 'The list of out-of-stock items for last month'], a: 2,
        why: 'Items change slowly, so their vectors are built offline and indexed. The user vector depends on the latest session and context, so the user tower runs per request.' },
      { q: 'Good items rarely reach the ranker: retrieval recall@500 is low. What helps most?', o: ['A bigger ranker', 'Better retrieval: improved towers, more candidates, or extra retrieval sources', 'More business rules', 'A smaller latency budget'], a: 1,
        why: 'The ranker can only reorder what retrieval gives it. If the right items are not among the 500 candidates, no ranker can bring them back.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hojicha is back in stock, but a new rule says <b>at most 1 tea</b> per list. Using the lesson’s vectors and ranker, write the pipeline (retrieve top 4 by dot product → rank → apply the rule) and print what Aiko sees.',
      hint: 'Walk the ranked list in order and keep a count per category; skip an item once its category is full.',
      solution: [
        'from math import exp',
        '',
        'items = {"hojicha": (0.90, 0.50), "matcha": (0.70, 0.70),',
        '         "sencha": (0.95, 0.20), "yuzu jam": (0.30, 0.90),',
        '         "senbei": (-0.20, 0.80), "soba": (0.50, -0.40)}',
        'cat = {"hojicha": "tea", "matcha": "tea", "sencha": "tea",',
        '       "yuzu jam": "pantry", "senbei": "snacks", "soba": "noodles"}',
        'ctr = {"hojicha": 1.0, "matcha": 4.0, "sencha": 0.8, "yuzu jam": 3.0}',
        'repeat = {"matcha": 1, "yuzu jam": 1}',
        'u = (0.80, 0.60)',
        '',
        'def score(i):',
        '    return sum(a * b for a, b in zip(u, items[i]))',
        '',
        'def rank(i):',
        '    z = -4 + 2 * score(i) + 0.5 * ctr[i] + repeat.get(i, 0)',
        '    return 1 / (1 + exp(-z))',
        '',
        'cands = sorted(items, key=score, reverse=True)[:4]',
        'ranked = sorted(cands, key=rank, reverse=True)',
        'MAX = {"tea": 1}',
        'seen, shown = {}, []',
        'for i in ranked:',
        '    c = cat[i]',
        '    if seen.get(c, 0) < MAX.get(c, 2):',
        '        shown.append(i)',
        '        seen[c] = seen.get(c, 0) + 1',
        'print(shown)   # [\'matcha\', \'yuzu jam\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-cold-start': {
    quiz: [
      { q: 'The blend uses w = n ÷ (n + 10). What is the collaborative weight after 10 interactions?', o: ['0.10', '0.50', '0.91', '1.00'], a: 1,
        why: '10 ÷ (10 + 10) = 0.50: with n = K, content and collaborative scores count equally.' },
      { q: 'Hojicha has content 0.80 and CF 0.30; kinako warabi has content 0.40 and CF 0.90. What are the blended scores at n = 10?', o: ['Hojicha 0.80, kinako warabi 0.40', 'Hojicha 0.30, kinako warabi 0.90', 'Hojicha 0.55, kinako warabi 0.65', 'Both 0.60'], a: 2,
        why: 'With w = 0.5: hojicha 0.5 × 0.30 + 0.5 × 0.80 = 0.55; kinako warabi 0.5 × 0.90 + 0.5 × 0.40 = 0.65. The two are equal (0.60) only at n ≈ 6.7.' },
      { q: 'Sakura mochi arrived today with no clicks. What is the best first step?', o: ['Wait until it has 100 purchases before showing it', 'Leave it out of the index until next month', 'Rank it last until collaborative data appears', 'Match it to similar items by content and give it some exploration traffic'], a: 3,
        why: 'Without exposure a new item never collects clicks, so it never gets recommended. Content features place it near similar items, and a small exploration share collects real feedback quickly.' },
      { q: 'An exploration slot gets 5% of 40,000 visits a day. How many impressions does a new item collect per day?', o: ['2,000', '200', '20,000', '1,200'], a: 0,
        why: '0.05 × 40,000 = 2,000 impressions. At a 3% CTR that pins the CTR down to about ±0.75 points (95%) after one day.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>blend(content, cf, n, K)</code> and a function that returns the <b>smallest whole n</b> at which kinako warabi beats hojicha (lesson scores). Check K = 10 (expect <code>7</code>), then try K = 20. What does a bigger K mean for a new user?',
      hint: 'Loop n from 0 upward and compare the two blended scores; stop at the first n where the collaborative favourite wins.',
      solution: [
        'def blend(content, cf, n, K):',
        '    w = n / (n + K)',
        '    return w * cf + (1 - w) * content',
        '',
        'def first_flip(a, b, K):',
        '    n = 0',
        '    while blend(*b, n, K) <= blend(*a, n, K):',
        '        n += 1',
        '    return n',
        '',
        'hojicha, kinako = (0.80, 0.30), (0.40, 0.90)',
        'print(first_flip(hojicha, kinako, 10))   # 7',
        'print(first_flip(hojicha, kinako, 20))   # 14',
        '# a bigger K waits for more evidence before the',
        '# collaborative score takes over'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-diversity': {
    quiz: [
      { q: 'With λ = 0.7, rice crackers have relevance 0.72 and similarity 0.05 to the only picked item. What is their MMR score?', o: ['0.49', '0.50', '0.67', '0.36'], a: 0,
        why: '0.7 × 0.72 − 0.3 × 0.05 = 0.504 − 0.015 ≈ 0.49 (0.490 with the unrounded similarity). 0.50 forgets the penalty.' },
      { q: 'What does MMR do with λ = 1?', o: ['Picks the most diverse items only', 'Ranks by relevance only: the plain top k', 'Shuffles the list', 'The same as λ = 0.5'], a: 1,
        why: 'The similarity term is multiplied by (1 − λ) = 0, so only relevance counts. In the lesson that gives the four matcha items.' },
      { q: 'Relevance-only: relevance sum 3.69, ILD 0.05. MMR (λ = 0.7): 3.40 and 0.70. What is the right reading?', o: ['MMR is always better', 'Relevance-only is always better because its relevance is higher', 'MMR gives up about 8% relevance for far more diversity; an online test decides', 'ILD and relevance cannot be compared, so ignore ILD'], a: 2,
        why: 'Both lists are reasonable. Offline numbers show the trade-off; real user behaviour (clicks, purchases, return visits) decides which is better.' },
      { q: 'Why does matcha powder still make the MMR list in round 4?', o: ['MMR bans similar items for 3 rounds only', 'Ties are broken at random', 'λ changes in the last round', 'Its high relevance (0.93) beats the other options, which are also similar to items already picked'], a: 3,
        why: 'MMR does not forbid similar items; it charges them a penalty. In round 4 every remaining item has a high max similarity, so relevance decides.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>mmr(items, sim, lam, k)</code> and run it on the lesson’s 8 candidates with <b>λ = 0.84</b>. Which 4 items are picked, and what is their relevance sum? Compare with λ = 0.7.',
      hint: 'Each round, score every remaining item by <code>lam * rel - (1 - lam) * max(sim to picked, default 0)</code> and move the best one to the list.',
      solution: [
        'from math import sqrt',
        '',
        'items = {"matcha latte": (.95, (1, .3, 0, .1)),',
        '         "matcha powder": (.93, (1, .1, 0, 0)),',
        '         "matcha cookies": (.91, (.9, .5, 0, .1)),',
        '         "matcha pudding": (.90, (.9, .6, 0, 0)),',
        '         "yuzu jam": (.80, (.1, .9, 0, .4)),',
        '         "hojicha": (.78, (.9, 0, .1, .3)),',
        '         "rice crackers": (.72, (0, .1, 1, .2)),',
        '         "soba": (.65, (0, 0, .8, .6))}',
        '',
        'def sim(a, b):',
        '    va, vb = items[a][1], items[b][1]',
        '    dot = sum(x * y for x, y in zip(va, vb))',
        '    n = sqrt(sum(x * x for x in va) * sum(y * y for y in vb))',
        '    return dot / n',
        '',
        'def mmr(items, sim, lam, k=4):',
        '    picked, left = [], list(items)',
        '    while len(picked) < k:',
        '        def gain(i):',
        '            near = max((sim(i, j) for j in picked), default=0)',
        '            return lam * items[i][0] - (1 - lam) * near',
        '        best = max(left, key=gain)',
        '        picked.append(best)',
        '        left.remove(best)',
        '    return picked',
        '',
        'for lam in (0.84, 0.7):',
        '    lst = mmr(items, sim, lam)',
        '    print(lam, lst, round(sum(items[i][0] for i in lst), 2))',
        '# 0.84: latte, powder, yuzu jam, cookies -> 3.59',
        '# 0.7:  latte, rice crackers, yuzu jam, powder -> 3.4'
      ].join('\n'),
      lang: 'python'
    }
  }
});
