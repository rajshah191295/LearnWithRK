/* Recommender Systems track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Core ideas',
      rows: [
        ['User–item matrix', 'Rows are users, columns are items, cells are ratings or interactions; most cells are empty (sparse).'],
        ['Popularity baseline', 'Recommend the most-interacted items the user has not seen yet; the same list for everyone.'],
        ['Content-based', 'Score items by similarity between item features and a profile built from the user’s liked items.'],
        ['Collaborative filtering', 'Use other users’ behaviour: similar users (user kNN) or co-consumed items (item kNN).'],
        ['Matrix factorisation', 'Learn a short vector per user and per item so their dot product predicts the score.']
      ]
    },
    {
      h: 'Similarity and scoring',
      rows: [
        ['Cosine similarity', 'a·b / (|a| |b|); 1 = same direction, 0 = nothing in common.'],
        ['Mean-centring', 'Subtract each user’s average rating first, so strict and generous raters compare fairly.'],
        ['kNN prediction', 'Weighted average of the k most similar neighbours’ ratings, weights = similarities.'],
        ['MF prediction', 'r̂ = p_u · q_i, trained by SGD on known cells with L2 regularisation.']
      ]
    },
    {
      h: 'Implicit feedback',
      rows: [
        ['Implicit signal', 'Views, clicks, carts, purchases: plentiful, but no explicit “dislike”.'],
        ['Unobserved ≠ negative', 'A missing click may mean “never saw it”, not “does not want it”.'],
        ['Confidence', 'c = 1 + α · count: repeated actions count as stronger evidence.'],
        ['Negative sampling', 'Treat a few random unseen items as negatives for training.']
      ]
    },
    {
      h: 'Ranking metrics',
      rows: [
        ['Precision@k', 'Hits in the top k ÷ k.'],
        ['Recall@k', 'Hits in the top k ÷ all relevant items of the user.'],
        ['AP / MAP', 'Average of precision at each hit position; MAP = mean of AP over users.'],
        ['NDCG@k', 'DCG = Σ rel / log2(pos + 1), divided by the best possible DCG; rewards hits near the top.'],
        ['Coverage / diversity', 'Share of the catalogue ever recommended; how different the items in one list are.']
      ]
    },
    {
      h: 'Production systems',
      rows: [
        ['Two-tower retrieval', 'User and item encoders map into one embedding space; ANN search finds candidates fast.'],
        ['Rank → re-rank', 'A heavier model scores a few hundred candidates; rules and diversity shape the final list.'],
        ['Cold start', 'New users: popular by segment, onboarding. New items: content features, exploration slots.'],
        ['MMR', 'Pick next item by λ · relevance − (1 − λ) · max similarity to items already picked.']
      ]
    },
    {
      h: 'Evaluation in the real world',
      rows: [
        ['Offline vs online', 'Logged data reflects the old model’s exposure; only an A/B test shows the real effect.'],
        ['A/B test', 'Random user split, one primary metric, guardrails, fixed duration in full weeks, no peeking.'],
        ['Feedback loop', 'Shown items get clicks, become “popular”, get shown more; the long tail starves.'],
        ['Fixes', 'Exploration, inverse-propensity weighting, popularity penalty, diversity constraints.']
      ]
    }
  ],
  project: {
    title: 'A Small Shop Recommender, End to End',
    intro: 'Build a recommender for a fictional online shop from a purchase log: a popularity baseline, an item-to-item model, and an honest offline evaluation. You will see whether personalisation really beats “just show the best sellers”.',
    steps: [
      '<b>Load the log.</b> Turn the (user, item) purchase pairs into a dict of sets: user → items bought.',
      '<b>Split.</b> For each user with 3 or more purchases, hold out the last item as the test item; train on the rest.',
      '<b>Popularity baseline.</b> Count purchases per item in the training data and recommend the top 3 items the user has not bought.',
      '<b>Item-to-item.</b> Build item–item cosine similarity from co-purchases; score each unseen item by summing its similarity to the user’s items.',
      '<b>Evaluate.</b> Compute hit rate@3 and recall@3 over test users for both models.',
      '<b>Look closer.</b> Count how many different items each model recommends in total (catalogue coverage).',
      '<b>Write it up.</b> Three lines: which model wins, by how much, and what you would A/B test next.'
    ],
    starter: [
      '# Hanamori Market (fictional) · purchase log, in time order',
      'from collections import Counter, defaultdict',
      'from math import sqrt',
      '',
      'LOG = [("aiko", "matcha"), ("aiko", "sencha"), ("aiko", "mochi"),',
      '       ("ben", "soba"), ("ben", "dashi"), ("ben", "nori"),',
      '       ("chen", "matcha"), ("chen", "mochi"), ("chen", "sencha"),',
      '       ("dai", "soba"), ("dai", "nori"), ("dai", "dashi"),',
      '       ("emi", "matcha"), ("emi", "sencha"), ("emi", "hojicha"),',
      '       ("fumi", "soba"), ("fumi", "miso"), ("fumi", "dashi")]',
      '',
      'bought = defaultdict(list)',
      'for u, i in LOG:',
      '    bought[u].append(i)',
      'train = {u: set(items[:-1]) for u, items in bought.items()}',
      'test = {u: items[-1] for u, items in bought.items()}',
      '',
      'def popular(user, k=3):',
      '    counts = Counter(i for items in train.values() for i in items)',
      '    return [i for i, _ in counts.most_common() if i not in train[user]][:k]',
      '',
      'def item_to_item(user, k=3):',
      '    ...  # TODO: co-purchase cosine similarity, then score unseen items',
      '',
      'hits = sum(test[u] in popular(u) for u in test)',
      'print("popularity hit rate@3:", round(hits / len(test), 2))'
    ].join('\n'),
    done: [
      'Both models return 3 items per user and never an item the user already bought in training.',
      'You print hit rate@3 and recall@3 for both models on the same held-out items.',
      'You print catalogue coverage (distinct items recommended) for both models.',
      'Your write-up says which model wins and names one A/B test metric and one guardrail.'
    ],
    stretch: [
      'Add matrix factorisation (2 latent factors, SGD) and compare it with the other two.',
      'Re-rank the item-to-item list with MMR (λ = 0.7) and measure how coverage and hit rate change.',
      'Handle a brand-new user by falling back to the popularity list, and a brand-new item by content tags.'
    ]
  }
};
