/* Recommender Systems track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js).
 * Hanamori Market and its shoppers are fictional; all people, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rs-what': {
    quiz: [
      { q: 'With weights view ×1, click ×2, cart ×4, Aiko viewed yuzu 6 times, clicked it once and added it to her cart once. What is its score?', o: ['8', '9', '12', '13'], a: 2,
        why: '6×1 + 1×2 + 1×4 = 12. Matcha scored 13 (5 + 4 + 4), so yuzu is second on her shelf.' },
      { q: 'What is the output of a recommender for one user?', o: ['A ranked list of items, of which the top k are shown', 'The single best item in the shop', 'A list of other users who are similar', 'A table of all signals the user produced'], a: 0,
        why: 'Signals go in; out comes a score per item, sorted, cut at k. Similar users or signals can be inputs, but the product is the ranked shelf.' },
      { q: 'Why does a cart add get a bigger weight than a view?', o: ['Cart adds are rarer, so they must be boosted to count at all', 'Views are not stored by most shops', 'It is a stronger sign of intent: people view by accident but rarely add to cart by accident', 'Bigger weights make the scores easier to sort'], a: 2,
        why: 'Weights express how much each action tells you about interest. Rarity alone is not the reason; a rare action that means little should still get a small weight.' },
      { q: 'Aiko and Ben get different shelves from the same code. Why?', o: ['The code uses a random seed per user', 'Their signals differ, so their scores and ranking differ', 'Ben has more items in the catalogue', 'The shop shows Ben older items'], a: 1,
        why: 'The function <code>shelf()</code> is the same; only the input signals change. That is what makes a recommender personal.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hanamori adds a fourth signal, <b>wishlist</b> (weight 3). Extend <code>score()</code> and print Chen’s top-3 shelf from these signals <code>(views, clicks, carts, wishlists)</code>: matcha (2, 0, 0, 1), soba (5, 1, 0, 0), mochi (1, 0, 1, 1), miso (3, 2, 0, 0), sencha (0, 0, 0, 2).',
      hint: 'Make <code>W</code> a 4-tuple <code>(1, 2, 4, 3)</code>; <code>zip()</code> then pairs four counts with four weights. Sort the dict keys by score, highest first, and slice <code>[:3]</code>.',
      solution: [
        'W = (1, 2, 4, 3)  # view, click, cart, wishlist',
        'CHEN = {"matcha": (2, 0, 0, 1), "soba": (5, 1, 0, 0),',
        '        "mochi": (1, 0, 1, 1), "miso": (3, 2, 0, 0),',
        '        "sencha": (0, 0, 0, 2)}',
        'def score(sig):',
        '    return sum(n * w for n, w in zip(sig, W))',
        's = {i: score(v) for i, v in CHEN.items()}',
        'print(sorted(s, key=s.get, reverse=True)[:3])',
        '# mochi 8, soba 7, miso 7 -> [\'mochi\', \'soba\', \'miso\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-matrix': {
    quiz: [
      { q: 'Six shoppers × eight items, and 17 ratings. How sparse is the matrix?', o: ['17%', '35.4%', '64.6%', '83%'], a: 2,
        why: '6 × 8 = 48 cells; 17 are filled (35.4%), so 1 − 17/48 = 64.6% are blank. Sparsity counts the blanks.' },
      { q: 'Aiko never rated mochi. How should a model treat that cell?', o: ['As 0 stars: she did not like it', 'As unknown: she may simply never have seen it', 'As the average rating of mochi', 'As 5 stars, to encourage discovery'], a: 1,
        why: 'A blank means “no information”. Writing 0 tells the model she disliked mochi. Filling with an average is a modelling choice, not the meaning of the blank.' },
      { q: 'The real shop has 50,000 users, 12,000 items and 900,000 ratings. Roughly how many ratings does an average user give?', o: ['18', '75', '180', '1,800'], a: 0,
        why: '900,000 ÷ 50,000 = 18 ratings per user, out of 12,000 items — which is why 99.85% of the matrix is blank.' },
      { q: 'Which of these is an implicit signal?', o: ['A 4-star rating', 'A thumbs-down', 'A written review saying “too sweet”', 'Watching a cooking video to the end'], a: 3,
        why: 'Implicit signals are observed behaviour (views, orders, watch time). Ratings, thumbs and reviews are explicit: the user states an opinion.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new shopper, Gen, rated <code>{"soba": 5, "miso": 4, "mochi": 2}</code>. Add Gen to <code>R</code> and print the new sparsity and the items that still have only one rating.',
      hint: 'There are now 7 users, so 7 × 8 = 56 cells. Count filled cells with <code>sum(len(r) for r in R.values())</code>; count per item with <code>sum(i in r for r in R.values())</code>.',
      solution: [
        'ITEMS = ["matcha", "sencha", "mochi", "yuzu",',
        '         "miso", "crackers", "soba", "umeboshi"]',
        'R = {"Aiko": {"matcha": 5, "sencha": 4, "yuzu": 5},',
        '     "Ben": {"miso": 4, "crackers": 4, "soba": 5},',
        '     "Chen": {"matcha": 5, "mochi": 3, "soba": 4},',
        '     "Dai": {"matcha": 4, "yuzu": 4, "umeboshi": 2},',
        '     "Emi": {"matcha": 5, "sencha": 5, "soba": 4},',
        '     "Fumi": {"matcha": 4, "miso": 3}}',
        'R["Gen"] = {"soba": 5, "miso": 4, "mochi": 2}',
        'cells = len(R) * len(ITEMS)              # 56',
        'filled = sum(len(r) for r in R.values())  # 20',
        'print(f"sparsity {1 - filled / cells:.1%}")  # 64.3%',
        'per = {i: sum(i in r for r in R.values()) for i in ITEMS}',
        'print([i for i, n in per.items() if n == 1])',
        '# [\'crackers\', \'umeboshi\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-popularity': {
    quiz: [
      { q: 'The ranking is matcha, soba, yuzu, sencha, miso… Aiko already bought matcha, sencha and yuzu. What is her filtered top 3?', o: ['matcha, soba, yuzu', 'soba, miso, mochi', 'soba, sencha, miso', 'mochi, crackers, umeboshi'], a: 1,
        why: 'Walk down the ranked list and skip what she owns: matcha ✗, soba ✓, yuzu ✗, sencha ✗, miso ✓, mochi ✓.' },
      { q: 'Four of six shoppers found their next purchase in the top 3. What is the hit rate @3?', o: ['4%', '50%', '58%', '67%'], a: 3,
        why: '4 ÷ 6 = 0.67. The 58% is what three random picks would be expected to hit in this tiny 8-item shop.' },
      { q: 'A new deep-learning model scores a hit rate @3 of 61% on the same test. What should the team conclude?', o: ['Ship it: deep learning is more personal', 'It is worse than sorting by order count, so do not ship it yet', 'The test must be wrong because popularity is not personal', 'Hit rate cannot compare different kinds of model'], a: 1,
        why: '61% is below the 67% baseline. A model that loses to “most ordered” costs more and serves users worse. That is exactly why you measure the baseline first.' },
      { q: 'Why is popularity a good choice for a brand-new visitor with no history?', o: ['It needs no information about that user', 'It is always more accurate than personal models', 'It recommends the newest items', 'It uses the visitor’s location'], a: 0,
        why: 'With no history there is nothing to personalise. Popular items are a safe guess for anyone, which is why popularity is the standard cold-start fallback.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Count orders from a raw event log instead of a ready-made list, then build Fumi’s top-3 shelf (she already bought matcha and miso). Log: matcha ×4, soba ×3, yuzu ×2, miso ×2, sencha ×1, crackers ×1.',
      hint: '<code>collections.Counter</code> counts a list in one line, and <code>most_common()</code> returns the items sorted by count. Then skip what Fumi has seen and keep 3.',
      solution: [
        'from collections import Counter',
        'LOG = ["matcha"] * 4 + ["soba"] * 3 + ["yuzu"] * 2 \\',
        '    + ["miso"] * 2 + ["sencha", "crackers"]',
        'counts = Counter(LOG)',
        'ranked = [item for item, _ in counts.most_common()]',
        'SEEN = {"matcha", "miso"}',
        'shelf = [i for i in ranked if i not in SEEN][:3]',
        'print(shelf)   # [\'soba\', \'yuzu\', \'sencha\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-content': {
    quiz: [
      { q: 'Aiko liked matcha [1, 0, 0, 0, 1] and yuzu [0, 1, 0, 0, 1]. What is her profile?', o: ['[1, 1, 0, 0, 2]', '[0.5, 0.5, 0, 0, 1]', '[1, 1, 0, 0, 1]', '[0.5, 0.5, 0, 0, 0.5]'], a: 1,
        why: 'The profile is the average of the liked vectors, tag by tag: (1+0)/2, (0+1)/2, 0, 0, (1+1)/2. The sum [1, 1, 0, 0, 2] points the same way but is not the average.' },
      { q: 'Cosine similarity between Aiko’s profile and miso [0, 0, 1, 0, 0] is 0. What does that mean?', o: ['Miso is the least popular item', 'Miso was rated 0 stars', 'Miso shares no tag with what she liked', 'The calculation failed'], a: 2,
        why: 'The dot product is 0 because no tag overlaps, so the angle is 90°. It says nothing about popularity or ratings.' },
      { q: 'A new tea, hojicha, arrives with zero orders. Which method can put it on Aiko’s shelf today?', o: ['Popularity, because new items get a boost', 'Neither: new items need a week of data', 'Both equally', 'Content-based, because it only needs the item’s tags'], a: 3,
        why: 'Hojicha’s tags [1, 0, 0, 0, 1] give it a cosine of 0.866 right away. Popularity would rank it last with 0 orders.' },
      { q: 'Aiko’s shelf is always gifts and teas, never anything salty. What is this called?', o: ['Over-specialisation, or a filter bubble', 'The cold-start problem', 'Popularity bias', 'Sparsity'], a: 0,
        why: 'Content-based filtering only recommends things similar to past likes. Cold start is about missing data, popularity bias about the head dominating.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Ben liked miso and soba (both [0, 0, 1, 0, 0]) and crackers [0, 0, 1, 0, 1]. Build his profile and rank matcha, mochi, yuzu and umeboshi by cosine similarity.',
      hint: 'Average the three liked vectors tag by tag, then reuse the <code>cos()</code> function from the lesson. Round to 3 decimals so ties are easy to see.',
      solution: [
        'from math import sqrt',
        'FEAT = {"matcha": [1, 0, 0, 0, 1], "mochi": [0, 1, 0, 0, 1],',
        '        "yuzu": [0, 1, 0, 0, 1], "umeboshi": [0, 0, 1, 1, 1]}',
        'LIKED = [[0, 0, 1, 0, 0], [0, 0, 1, 0, 0], [0, 0, 1, 0, 1]]',
        'profile = [sum(v[k] for v in LIKED) / len(LIKED) for k in range(5)]',
        'def cos(a, b):',
        '    dot = sum(x * y for x, y in zip(a, b))',
        '    na = sqrt(sum(x * x for x in a))',
        '    nb = sqrt(sum(y * y for y in b))',
        '    return dot / (na * nb) if na and nb else 0.0',
        's = {i: round(cos(profile, v), 3) for i, v in FEAT.items()}',
        'print(sorted(s.items(), key=lambda kv: -kv[1]))',
        '# umeboshi 0.73, then matcha / mochi / yuzu 0.224'
      ].join('\n'),
      lang: 'python'
    }
  }
});
