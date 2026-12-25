/* Coding Interview Patterns track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ci-bfs-grid': {
    quiz: [
      { q: 'Why does BFS find the fewest moves on a grid where every move costs the same?', o: ['It always moves towards the goal first', 'It expands cells in order of distance, so the first time it reaches the goal is the shortest', 'It tries every possible path and keeps the best', 'It uses recursion, which explores paths in the right order'], a: 1,
        why: 'The queue releases all cells at distance d before any at d + 1. So when the goal comes out, no shorter route can exist.' },
      { q: 'Which Python structure should hold the BFS queue?', o: ['A list with pop(0)', 'A set', 'collections.deque with popleft()', 'A dict sorted by key'], a: 2,
        why: 'list.pop(0) shifts every remaining item: O(n) per pop. deque.popleft() is O(1). A set has no order at all.' },
      { q: 'When should a cell be marked as visited?', o: ['When it is pushed onto the queue', 'When it is popped from the queue', 'Only when it is the goal', 'After the whole search finishes'], a: 0,
        why: 'Marking on push stops the same cell being queued many times by different neighbours. Marking on pop still finds the right answer but can do much more work.' },
      { q: 'Moves now have different costs (stairs cost 3, flat floor costs 1). What should you use?', o: ['BFS, unchanged', 'DFS with a visited set', 'Two pointers', 'Dijkstra’s algorithm with a priority queue (heap)'], a: 3,
        why: 'BFS counts edges, not costs. With different non-negative costs, Dijkstra always expands the cheapest known node next, using a heap.' }
    ],
    tryit: {
      task: '<b>Try it.</b> A fictional rail map lists which stations connect: Aoba–Hikari, Aoba–Midori, Hikari–Sakura, Hikari–Umi, Midori–Sora, Sakura–Yama, Umi–Yama, Sora–Yama, Yama–Kawa. Write <code>fewest_hops(graph, start, goal)</code>. From Aoba to Kawa the answer is 4.',
      hint: 'Same BFS as on the grid: the neighbours come from the adjacency dict instead of four directions. Store distances in a dict that is also the visited set.',
      solution: [
        'from collections import deque',
        'LINES = {"Aoba": ["Hikari", "Midori"], "Hikari": ["Aoba", "Sakura", "Umi"],',
        '         "Midori": ["Aoba", "Sora"], "Sakura": ["Hikari", "Yama"],',
        '         "Umi": ["Hikari", "Yama"], "Sora": ["Midori", "Yama"],',
        '         "Yama": ["Sakura", "Umi", "Sora", "Kawa"], "Kawa": ["Yama"]}',
        '',
        'def fewest_hops(graph, start, goal):',
        '    dist = {start: 0}',
        '    q = deque([start])',
        '    while q:',
        '        node = q.popleft()',
        '        if node == goal:',
        '            return dist[node]',
        '        for nxt in graph[node]:',
        '            if nxt not in dist:',
        '                dist[nxt] = dist[node] + 1',
        '                q.append(nxt)',
        '    return -1',
        '',
        'print(fewest_hops(LINES, "Aoba", "Kawa"))   # 4'
      ].join('\n'),
      lang: 'python'
    }
  },
  'ci-dfs-islands': {
    quiz: [
      { q: 'In the island-counting scan, when exactly is the counter increased?', o: ['At every land square', 'When the scan meets a land square that is not yet visited', 'Each time a square is popped from the stack', 'When the scan meets water next to land'], a: 1,
        why: 'Each unvisited land square met by the scan starts a new island. The flood then marks the whole island, so its other squares never trigger a count.' },
      { q: 'Replacing the stack (pop from the end) with a queue (pop from the front) changes the search to...', o: ['Binary search', 'Dynamic programming', 'An infinite loop', 'Breadth-first search, with the same island count'], a: 3,
        why: 'The visiting order changes from depth-first to breadth-first, but every island is still flooded completely, so the count is the same.' },
      { q: 'Why might a recursive DFS fail on a 1,000 × 1,000 map that is all land?', o: ['Python’s default recursion limit (about 1,000 calls) is exceeded', 'Recursion cannot visit diagonal squares', 'Recursion is O(n²) for grids', 'Python dictionaries cannot hold a million keys'], a: 0,
        why: 'One huge island can need a call chain far deeper than 1,000. An explicit stack keeps the same logic without using the call stack.' },
      { q: 'What is the time complexity of counting islands on an R × C grid?', o: ['O(R + C)', 'O((R × C)²)', 'O(R × C)', 'O(R × C × log(R × C))'], a: 2,
        why: 'Each square is scanned once and flooded at most once, checking 4 neighbours each time: linear in the number of squares.' }
    ],
    tryit: {
      task: '<b>Try it.</b> A fictional company lists network links between machines: web1–db1, web2–db1, cache1–web2, batch1–queue1, mail1–mail2. There are 9 machines (backup1 has no links). Write <code>count_groups(nodes, links)</code> that counts connected groups. The answer is 4.',
      hint: 'Build an adjacency dict with both directions of each link. Then loop over the nodes: each unvisited node starts a new group, flooded with a stack.',
      solution: [
        'LINKS = [("web1", "db1"), ("web2", "db1"), ("cache1", "web2"),',
        '         ("batch1", "queue1"), ("mail1", "mail2")]',
        'NODES = ["web1", "web2", "db1", "cache1", "batch1", "queue1",',
        '         "mail1", "mail2", "backup1"]',
        '',
        'def count_groups(nodes, links):',
        '    graph = {n: [] for n in nodes}',
        '    for a, b in links:',
        '        graph[a].append(b)',
        '        graph[b].append(a)',
        '    seen, groups = set(), 0',
        '    for n in nodes:',
        '        if n in seen:',
        '            continue',
        '        groups += 1',
        '        stack = [n]',
        '        seen.add(n)',
        '        while stack:',
        '            for nxt in graph[stack.pop()]:',
        '                if nxt not in seen:',
        '                    seen.add(nxt)',
        '                    stack.append(nxt)',
        '    return groups',
        '',
        'print(count_groups(NODES, LINKS))   # 4'
      ].join('\n'),
      lang: 'python'
    }
  },
  'ci-heap-topk': {
    quiz: [
      { q: 'You keep the top 3 scores in a min-heap. The heap holds 42, 63 and 88, and 25 arrives. What happens?', o: ['25 replaces 88', '25 is pushed and the heap grows to 4 items', '25 is ignored, because it does not beat the root, 42', '25 replaces 42 at the root'], a: 2,
        why: 'The root (42) is the weakest of the current top 3. Anything smaller can never enter the top 3, so it is rejected with one comparison.' },
      { q: 'What does Python’s heapq give you by default?', o: ['A max-heap', 'A sorted list that stays sorted', 'A balanced binary search tree', 'A min-heap stored in a plain list'], a: 3,
        why: 'heapq works on a normal list and keeps the smallest item at index 0. For a max-heap, push negated values.' },
      { q: 'What is the time cost of keeping the top k of n streamed items with a size-k heap?', o: ['O(n log k)', 'O(k log n)', 'O(n²)', 'O(n log n) always'], a: 0,
        why: 'Each of the n items costs at most one heap operation on a heap of size k, which is O(log k).' },
      { q: 'You want the 5 smallest delivery times from a huge stream. Which heap do you keep?', o: ['A min-heap of all items', 'A max-heap of size 5 (for example, negated values in heapq)', 'A min-heap of size 5', 'No heap: sort the stream at the end'], a: 1,
        why: 'Mirror of top-k largest: the root of a size-5 max-heap is the largest of the 5 smallest so far, the bar a new item must get under.' }
    ],
    tryit: {
      task: '<b>Try it.</b> Delivery stops (x, y) around a depot at (0, 0): A (3, 4), B (1, 1), C (−2, 2), D (5, 0), E (0, −6), F (−1, −1). Write <code>closest(stops, k)</code> that returns the names of the <b>k = 3</b> nearest stops using a size-k heap. Answer: B, C, F.',
      hint: 'Compare squared distances (x² + y²): no square root is needed to compare. Keep a max-heap of size k by pushing (−distance, name).',
      solution: [
        'import heapq',
        'STOPS = {"A": (3, 4), "B": (1, 1), "C": (-2, 2),',
        '         "D": (5, 0), "E": (0, -6), "F": (-1, -1)}',
        '',
        'def closest(stops, k):',
        '    heap = []                       # max-heap via negative distance',
        '    for name, (x, y) in stops.items():',
        '        d = x * x + y * y',
        '        if len(heap) < k:',
        '            heapq.heappush(heap, (-d, name))',
        '        elif d < -heap[0][0]:',
        '            heapq.heapreplace(heap, (-d, name))',
        '    return sorted(name for _, name in heap)',
        '',
        'print(closest(STOPS, 3))   # [\'B\', \'C\', \'F\']'
      ].join('\n'),
      lang: 'python'
    }
  }
});
