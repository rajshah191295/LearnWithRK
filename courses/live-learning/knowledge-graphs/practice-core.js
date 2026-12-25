/* Graph ML & Knowledge Graphs track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. All data is fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'graph-basics': {
    quiz: [
      { q: 'An undirected graph has 7 edges. What is the sum of all node degrees?', o: ['7', '14', '49', 'It depends on the number of nodes'], a: 1,
        why: 'Every edge has two ends and adds 1 to the degree of each, so the sum of degrees is always 2 × edges = 14.' },
      { q: 'A social app has 2 million users and each has about 150 connections. Which storage fits best?', o: ['A dense 2,000,000 × 2,000,000 matrix', 'One table row per possible pair of users', 'An adjacency list or sparse matrix', 'A single string of all names'], a: 2,
        why: 'The matrix would have 4 × 10¹² cells, almost all 0. A list stores only the real edges, about 150 per user.' },
      { q: 'In an undirected graph, what is true of its adjacency matrix?', o: ['It is symmetric: cell (u, v) equals cell (v, u)', 'Every row sums to 1', 'The diagonal is always 1', 'It has more rows than columns'], a: 0,
        why: 'An undirected edge goes both ways, so it is written in row u, column v and in row v, column u.' },
      { q: '“Ben reports to Aiko.” How should this edge be stored?', o: ['Undirected, because they work together', 'Directed, from Ben to Aiko', 'As two separate nodes with no edge', 'As a weight on Ben’s node'], a: 1,
        why: 'Reporting lines have a direction. Storing it undirected would lose who reports to whom; in-degree then counts direct reports.' }
    ],
    tryit: {
      task: '<b>Check a data load.</b> A nightly job loads team links for Kumo Logistics as pairs. Build the adjacency list, print each person’s degree, and check that the sum of degrees equals 2 × edges. Then find the person with the highest degree.',
      hint: 'Use a dict of lists. For every pair (u, v) append v to u’s list and u to v’s list. max() with a key function finds the top node.',
      solution: [
        'edges = [("Aiko", "Ben"), ("Aiko", "Chen"), ("Ben", "Chen"),',
        '         ("Chen", "Dana"), ("Dana", "Emi"), ("Chen", "Emi")]',
        'adj = {}',
        'for u, v in edges:',
        '    adj.setdefault(u, []).append(v)',
        '    adj.setdefault(v, []).append(u)',
        'degree = {p: len(n) for p, n in adj.items()}',
        'print(degree)',
        'assert sum(degree.values()) == 2 * len(edges)   # 12',
        'top = max(degree, key=degree.get)',
        'print(top, degree[top])                          # Chen 4'
      ].join('\n'),
      lang: 'python'
    }
  },
  'kg-triples': {
    quiz: [
      { q: 'In the triple (Matcha, suppliedBy, UjiLeafCo), what is “suppliedBy”?', o: ['The subject', 'The object', 'The predicate: the label of the edge', 'A class'], a: 2,
        why: 'A triple is subject – predicate – object. The predicate names the relationship and becomes the label of the directed edge.' },
      { q: 'Why does using the same identifier for “Matcha” in two triples matter?', o: ['It saves disk space only', 'Both facts meet at one node, so a path can run through them', 'It makes the graph undirected', 'It turns Matcha into a class'], a: 1,
        why: 'Shared identifiers are what connect facts. With two different spellings you would get two unconnected nodes and the multi-hop question would fail.' },
      { q: 'The graph holds (MatchaBar isA Snack) and (Snack subClassOf Product). What can be inferred?', o: ['MatchaBar isA Product', 'Product isA MatchaBar', 'Snack isA MatchaBar', 'Nothing without more data'], a: 0,
        why: 'Members of a subclass are members of its parent class. The inferred triple should be marked as derived, not stated.' },
      { q: 'You need to store the grams of each ingredient on the “contains” relationship. Which model makes this most direct?', o: ['A plain list of strings', 'A property graph, with a property on the edge', 'An adjacency matrix of 0s and 1s', 'A CSV of node names'], a: 1,
        why: 'Property graphs allow key–value data on edges. In RDF the same detail needs extra triples or a statement-level pattern.' }
    ],
    tryit: {
      task: '<b>Answer an allergy question.</b> Using the triples below, print every product that contains an ingredient with <code>allergen</code> = “soy”, following contains → hasAllergen. Then add the inference rule so that products of class Snack are also listed as Product.',
      hint: 'Write <code>objects(s, p)</code> that returns all objects for a subject and predicate. Loop over the contains triples and check the ingredient’s hasAllergen objects.',
      solution: [
        'T = [("MisoChips", "contains", "Miso"), ("Miso", "hasAllergen", "soy"),',
        '     ("MatchaBar", "contains", "Matcha"), ("YuzuGummy", "contains", "SoyLecithin"),',
        '     ("SoyLecithin", "hasAllergen", "soy"), ("MisoChips", "isA", "Snack"),',
        '     ("Snack", "subClassOf", "Product")]',
        'def objects(s, p):',
        '    return [o for s2, p2, o in T if s2 == s and p2 == p]',
        'soy = {s for s, p, o in T if p == "contains" and "soy" in objects(o, "hasAllergen")}',
        'print(sorted(soy))          # [\'MisoChips\', \'YuzuGummy\']',
        'for s, p, o in list(T):',
        '    if p == "isA":',
        '        for parent in objects(o, "subClassOf"):',
        '            T.append((s, "isA", parent))',
        'print(objects("MisoChips", "isA"))   # [\'Snack\', \'Product\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'entity-resolution': {
    quiz: [
      { q: 'Why normalise records before comparing them?', o: ['To make the file smaller', 'So that the same value written differently (case, order, dashes) compares as equal', 'To remove duplicates automatically', 'Because graphs require lower-case text'], a: 1,
        why: '“Tanaka, Sora” and “Sora Tanaka”, or “06-0000-1111” and “0600001111”, are the same value in different forms. Normalising first lets simple comparisons work.' },
      { q: 'You have 10,000 records. About how many pairs does an all-pairs comparison need?', o: ['10,000', 'About 50 million', '100 million exactly', 'About 1 million'], a: 1,
        why: 'n(n−1)/2 = 10,000 × 9,999 / 2 ≈ 50 million. Blocking reduces this to pairs that share a key.' },
      { q: 'Two records are both “Sora Tanaka” but have different cities and phone numbers. With the lesson’s scoring (phone +0.6, same name +0.4, merge at 0.8), what happens?', o: ['They merge with score 1.0', 'They merge with score 0.8', 'They stay separate with score 0.4', 'They cannot be scored'], a: 2,
        why: 'Only the name matches, so the score is 0.4, below the 0.8 threshold. A common name alone is weak evidence.' },
      { q: 'Why keep links from a merged entity back to its source records?', o: ['So a wrong merge can be split again and every fact traced to its source', 'Because graphs cannot store merged data', 'To make queries faster', 'It is only needed for backups'], a: 0,
        why: 'Provenance lets you audit where a value came from and undo a bad merge without reloading all data.' }
    ],
    tryit: {
      task: '<b>Find duplicate suppliers.</b> Normalise the supplier names (lower case, remove “co.”, “ltd” and punctuation), block on the postcode, and print the pairs whose normalised names match inside a block.',
      hint: 'Build a dict from postcode to record indexes. Inside each block compare every pair i &lt; j with the normalised name.',
      solution: [
        'import re',
        'recs = [("Uji Leaf Co.", "611-0000"), ("UJI LEAF LTD", "611-0000"),',
        '        ("Kita Paper", "060-0000"), ("Uji Leaf", "600-0000")]',
        'def norm(n):',
        '    n = re.sub(r"[^a-z ]", "", n.lower())',
        '    return " ".join(w for w in n.split() if w not in ("co", "ltd"))',
        'blocks = {}',
        'for i, (_, pc) in enumerate(recs):',
        '    blocks.setdefault(pc, []).append(i)',
        'for b in blocks.values():',
        '    for x in range(len(b)):',
        '        for y in range(x + 1, len(b)):',
        '            i, j = b[x], b[y]',
        '            if norm(recs[i][0]) == norm(recs[j][0]):',
        '                print(i, j)      # 0 1 (record 3 is in another block)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
