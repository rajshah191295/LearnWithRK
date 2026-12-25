/* Graph ML & Knowledge Graphs track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. All data is fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'graph-queries': {
    quiz: [
      { q: 'In Cypher, what does <code>(p:Person)-[:WORKS_ON]->(pr:Project)</code> describe?', o: ['A table join on two columns', 'A pattern: a Person node with an outgoing WORKS_ON relationship to a Project node', 'Two unrelated nodes', 'An undirected edge between any two nodes'], a: 1,
        why: 'Round brackets are nodes (with a variable and a label), square brackets inside the arrow are the relationship type, and the arrow gives the direction.' },
      { q: 'Why does the engine start from the node named Aiko?', o: ['Because it is first in the file', 'It is the most selective part, found quickly through an index', 'Patterns must always start on the left', 'Aiko has the most edges'], a: 1,
        why: 'A good plan starts from as few nodes as possible and expands from there. An index on name finds the anchor without scanning.' },
      { q: 'Without <code>WHERE p &lt;&gt; q</code>, what extra row would the lesson’s first query return?', o: ['Dana, Beacon', 'Chen, Beacon', 'Aiko, Atlas', 'No extra row'], a: 2,
        why: 'Aiko also works on Atlas, so walking back from Atlas reaches Aiko herself. The filter removes her.' },
      { q: 'Dana knows Python. Why is she not in the final result?', o: ['She is filtered out by the KNOWS check', 'Her name is not indexed', 'Cypher skips the last node', 'She does not work on a project shared with Aiko, so she is never reached'], a: 3,
        why: 'Dana works only on Beacon. The pattern starts from Aiko’s projects, so Dana is never visited at all.' }
    ],
    tryit: {
      task: '<b>Find reviewers.</b> Orbit Labs wants a code reviewer for Ben: someone who shares a project with him, is not Ben, and knows SQL. Using the dicts below, write the match by hand (anchor, expand, filter) and print each reviewer with the shared project.',
      hint: 'Start from works_on["Ben"]. For every project, find the other people on it, then keep those whose knows list contains "SQL".',
      solution: [
        'works_on = {"Aiko": ["Atlas"], "Ben": ["Atlas", "Comet"],',
        '            "Chen": ["Atlas", "Beacon"], "Dana": ["Beacon", "Comet"]}',
        'knows = {"Aiko": ["Python"], "Ben": ["SQL"],',
        '         "Chen": ["Python", "SQL"], "Dana": ["SQL"]}',
        'for pr in works_on["Ben"]:',
        '    for p, projects in works_on.items():',
        '        if p != "Ben" and pr in projects and "SQL" in knows[p]:',
        '            print(p, pr)        # Chen Atlas, Dana Comet'
      ].join('\n'),
      lang: 'python'
    }
  },
  'shortest-paths': {
    quiz: [
      { q: 'Which algorithm finds the route with the fewest hops in an unweighted graph?', o: ['Depth-first search', 'Breadth-first search', 'PageRank', 'Sorting the edges'], a: 1,
        why: 'BFS explores in rings: every node at distance 1 before any at distance 2, so the first time it reaches a node is by the fewest hops.' },
      { q: 'In the lesson, BFS found Depot → Kita → Higashi → Airport. Why is it not the fastest route?', o: ['BFS made a mistake', 'BFS counts edges, not minutes; a 4-hop route takes 8 minutes instead of 9', 'The graph is directed', 'Airport is not reachable'], a: 1,
        why: 'Fewest edges and lowest total cost are different goals. With weights you need Dijkstra (or similar).' },
      { q: 'During Dijkstra, Kita’s best-known time drops from 4 to 3 after Minami is settled. What is this step called?', o: ['Relaxing an edge', 'Backtracking', 'Pruning', 'Damping'], a: 0,
        why: 'Relaxing checks whether going through the settled node gives a cheaper route, and if so, lowers the stored value.' },
      { q: 'A route network has some edges with negative costs (rebates). Which algorithm is safe?', o: ['Dijkstra', 'BFS', 'Bellman–Ford', 'Any of them'], a: 2,
        why: 'Dijkstra settles nodes for good and can miss a later cheaper route through a negative edge. Bellman–Ford handles negative weights and detects negative cycles.' }
    ],
    tryit: {
      task: '<b>Plan a delivery.</b> Using the graph of warehouses below (minutes per road), run Dijkstra from “A” and print the minutes to every node. Then also return the path to “E” by remembering each node’s previous stop.',
      hint: 'Keep dist and prev dicts. When you relax an edge u → v, set prev[v] = u. Walk prev back from E and reverse the list.',
      solution: [
        'import heapq',
        'G = {"A": {"B": 2, "C": 5}, "B": {"A": 2, "C": 1, "D": 4},',
        '     "C": {"A": 5, "B": 1, "E": 6}, "D": {"B": 4, "E": 1},',
        '     "E": {"C": 6, "D": 1}}',
        'dist, prev, pq = {"A": 0}, {}, [(0, "A")]',
        'while pq:',
        '    d, u = heapq.heappop(pq)',
        '    if d > dist[u]: continue',
        '    for v, w in G[u].items():',
        '        if d + w < dist.get(v, 1e9):',
        '            dist[v], prev[v] = d + w, u',
        '            heapq.heappush(pq, (d + w, v))',
        'print(dist)            # A 0, B 2, C 3, D 6, E 7',
        'path, n = [], "E"',
        'while n != "A": path.append(n); n = prev[n]',
        'print(["A"] + path[::-1])   # [\'A\', \'B\', \'D\', \'E\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'pagerank': {
    quiz: [
      { q: 'With damping d = 0.85 and 5 pages, how much does every page get from the random jump in each round?', o: ['0.85', '0.17', '0.03', '0.15'], a: 2,
        why: '(1 − d) ÷ N = 0.15 ÷ 5 = 0.03. The other 85% of the score flows along links.' },
      { q: 'Home links to Docs and Blog. Home’s score is 0.20. Before damping, how much does Docs receive from Home?', o: ['0.20', '0.10', '0.05', '0.40'], a: 1,
        why: 'A page splits its score evenly over its outgoing links: 0.20 ÷ 2 = 0.10 each to Docs and Blog.' },
      { q: 'API and Blog each have one incoming link, but API has a much higher PageRank. Why?', o: ['API has more outgoing links', 'API’s link comes from a high-scoring page that links nowhere else', 'Blog is newer', 'PageRank ignores incoming links'], a: 1,
        why: 'Docs is the top page and gives its whole share to API. Blog’s link comes from Home, which splits its share in two.' },
      { q: 'Which measure would best find a supplier that connects two otherwise separate parts of a supply network?', o: ['In-degree', 'PageRank', 'Betweenness centrality', 'Node count'], a: 2,
        why: 'Betweenness counts how often a node lies on shortest paths between others, so bridges between groups score high even with few links.' }
    ],
    tryit: {
      task: '<b>Rank suppliers.</b> In the supply graph below an edge u → v means “u buys from v”. Compute PageRank with d = 0.85 for 50 rounds and print the suppliers from most to least important. Check that the scores add up to 1.',
      hint: 'Start every node at 1/N. Each round, give every node (1 − d)/N, then add d × score(u)/out-degree(u) along each edge u → v.',
      solution: [
        'buys = {"Hanami": ["Uji", "Kita"], "Sakura": ["Kita"],',
        '        "Kita": ["Ore"], "Uji": ["Ore"], "Ore": ["Kita"]}',
        'N, d = len(buys), 0.85',
        'pr = {n: 1 / N for n in buys}',
        'for _ in range(50):',
        '    new = {n: (1 - d) / N for n in buys}',
        '    for u, outs in buys.items():',
        '        for v in outs:',
        '            new[v] += d * pr[u] / len(outs)',
        '    pr = new',
        'for n in sorted(pr, key=pr.get, reverse=True):',
        '    print(n, round(pr[n], 3))    # Kita and Ore lead',
        'assert abs(sum(pr.values()) - 1) < 1e-9'
      ].join('\n'),
      lang: 'python'
    }
  }
});
