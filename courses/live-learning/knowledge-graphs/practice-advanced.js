/* Graph ML & Knowledge Graphs track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. All data is fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'node-embeddings': {
    quiz: [
      { q: 'In DeepWalk, what plays the role of a “sentence”?', o: ['A node’s list of attributes', 'A random walk: a sequence of node ids', 'The adjacency matrix row', 'A cluster of nodes'], a: 1,
        why: 'Walks are fed to skip-gram exactly like sentences of words, so nodes that appear near each other get similar vectors.' },
      { q: 'Vectors a = (0.90, 0.15) and b = (0.85, 0.40) have cosine similarity about 0.96. What does that mean?', o: ['They are almost unrelated', 'They point in nearly the same direction, so the nodes are similar', 'Their lengths are equal', 'One node is the neighbour of the other for sure'], a: 1,
        why: 'Cosine compares direction: 1 means the same direction. High similarity suggests the nodes share neighbourhoods, though not necessarily a direct edge.' },
      { q: 'A new user joins after DeepWalk was trained. What happens?', o: ['The user gets a vector automatically', 'The user gets the average vector', 'There is no vector for the user until the model is retrained', 'The user copies the vector of their first friend'], a: 2,
        why: 'DeepWalk and node2vec are transductive: they only learn vectors for nodes seen during training.' },
      { q: 'What does a larger context window in skip-gram change?', o: ['Nodes further apart in a walk count as related, capturing wider structure', 'The vectors get more dimensions', 'Walks become shorter', 'Edges become directed'], a: 0,
        why: 'With a wider window, nodes several steps apart are treated as context, so the embedding reflects wider communities rather than only close neighbours.' }
    ],
    tryit: {
      task: '<b>Recommend colleagues.</b> Given the 2-D vectors below (from a trained model), write <code>cos(a, b)</code> and print the two people most similar to Aki, best first.',
      hint: 'Cosine = dot product ÷ (length of a × length of b). Skip Aki itself, sort the rest by cosine, take two.',
      solution: [
        'import math',
        'vec = {"Aki": (0.90, 0.15), "Ben": (0.85, 0.40), "Cho": (0.80, 0.05),',
        '       "Dai": (0.70, 0.60), "Gen": (0.35, 0.95), "Hana": (0.05, 0.65)}',
        'def cos(a, b):',
        '    return (a[0] * b[0] + a[1] * b[1]) / (math.hypot(*a) * math.hypot(*b))',
        'others = [p for p in vec if p != "Aki"]',
        'best = sorted(others, key=lambda p: cos(vec["Aki"], vec[p]), reverse=True)',
        'print(best[:2])          # [\'Cho\', \'Ben\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'message-passing': {
    quiz: [
      { q: 'A node has neighbours with values 1.0, 0.0 and 0.5. With mean aggregation, what is the message?', o: ['1.5', '0.75', '0.5', '0.0'], a: 2,
        why: '(1.0 + 0.0 + 0.5) ÷ 3 = 0.5. The mean does not depend on the order of the neighbours.' },
      { q: 'After 2 message-passing layers, which nodes can influence a node’s state?', o: ['Only its direct neighbours', 'Nodes up to 2 hops away', 'Every node in the graph', 'Only nodes with the same label'], a: 1,
        why: 'Each layer passes information one hop. Two layers reach the 2-hop neighbourhood, the receptive field.' },
      { q: 'Why can a GNN score a node it never saw in training, unlike DeepWalk?', o: ['It stores a vector for every possible node', 'It learns shared weights that are applied to any node’s features and neighbours', 'It retrains itself for every query', 'It ignores the graph structure'], a: 1,
        why: 'The learned weights are the same for all nodes, so a new node’s features and neighbours can be run through them. This is called inductive learning.' },
      { q: 'A team stacks 12 GNN layers and the node scores become almost identical. What is happening?', o: ['Overfitting to labels', 'The learning rate is zero', 'The graph is disconnected', 'Over-smoothing: repeated averaging makes node states alike'], a: 3,
        why: 'Each layer mixes neighbours’ states; after many layers every node holds roughly the same blend. Use 2–3 layers, skip connections or extra features.' }
    ],
    tryit: {
      task: '<b>Spread a risk signal.</b> Run two mean-aggregation layers (h ← 0.5 × h + 0.5 × mean of neighbours) on the graph below, starting with 1.0 on the known mule. Print each node’s value after layer 2 and list the nodes above 0.1.',
      hint: 'Compute each new layer from the old values only: build a new dict, then replace h with it.',
      solution: [
        'G = {"M": ["P", "Q"], "P": ["M", "Q", "R"], "Q": ["M", "P"],',
        '     "R": ["P", "S"], "S": ["R"]}',
        'h = {n: 0.0 for n in G}',
        'h["M"] = 1.0',
        'for _ in range(2):',
        '    h = {v: 0.5 * h[v] + 0.5 * sum(h[u] for u in G[v]) / len(G[v]) for v in G}',
        'print({v: round(x, 2) for v, x in h.items()})',
        'print([v for v, x in h.items() if x > 0.1])   # [\'M\', \'P\', \'Q\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'link-prediction': {
    quiz: [
      { q: 'Bo’s friends are {Ann, Cy}; Di’s friends are {Ann, Cy, Ed}. What are their common neighbours and Jaccard score?', o: ['1 and 0.33', '2 and 0.67', '2 and 0.50', '3 and 1.00'], a: 1,
        why: 'Shared friends: Ann and Cy, so 2. All friends of the pair: Ann, Cy, Ed, so Jaccard = 2 ÷ 3 ≈ 0.67.' },
      { q: 'Your model predicts 3 pairs and 2 of them are hidden edges. There were 2 hidden edges. What are precision@3 and recall@3?', o: ['0.67 and 1.0', '1.0 and 0.67', '0.5 and 0.5', '2 and 3'], a: 0,
        why: 'Precision@3 = hits ÷ predictions = 2 ÷ 3. Recall@3 = hits ÷ hidden edges = 2 ÷ 2 = 1.0.' },
      { q: 'Which mistake causes leakage in link prediction?', o: ['Using Jaccard as a tie-break', 'Building node embeddings on the full graph, including the test edges', 'Ranking pairs by score', 'Using fewer than 10 users'], a: 1,
        why: 'If test edges shape the features, the model has effectively seen the answers. Remove them before computing anything.' },
      { q: 'For a live “people you may know” feature, which split best matches real use?', o: ['Train on friendships before a date, test on friendships made after it', 'A random 50/50 split of nodes', 'Test on the training edges', 'Use only the most popular users'], a: 0,
        why: 'In production you predict future edges from past data. A temporal split measures exactly that and avoids hidden leakage.' }
    ],
    tryit: {
      task: '<b>Evaluate a baseline.</b> Hide the test edges, score every non-edge of the training graph by common neighbours, take the top 3, and print precision@3 and recall@3.',
      hint: 'Build neighbour sets from the training edges only. Use itertools.combinations for candidate pairs and skip pairs that are already training edges.',
      solution: [
        'from itertools import combinations',
        'E = {("Ann","Bo"), ("Bo","Cy"), ("Ann","Di"), ("Cy","Di"), ("Di","Ed"),',
        '     ("Cy","Flo"), ("Ed","Flo"), ("Ann","Cy"), ("Bo","Di"), ("Cy","Ed")}',
        'test = {("Bo","Di"), ("Cy","Ed")}',
        'train = E - test',
        'nb = {}',
        'for u, v in train:',
        '    nb.setdefault(u, set()).add(v)',
        '    nb.setdefault(v, set()).add(u)',
        'cands = [p for p in combinations(sorted(nb), 2) if p not in train]',
        'def score(p):',
        '    u, v = p',
        '    return len(nb[u] & nb[v]), len(nb[u] & nb[v]) / len(nb[u] | nb[v])',
        'top = sorted(cands, key=score, reverse=True)[:3]',
        'hits = sum(p in test for p in top)',
        'print(top, round(hits / 3, 2), hits / len(test))   # 0.67 1.0'
      ].join('\n'),
      lang: 'python'
    }
  }
});
