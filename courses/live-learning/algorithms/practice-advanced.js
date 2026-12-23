/* Algorithms track — "Check yourself" quizzes and "Try it" tasks for the Advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'quick-sort': {
    quiz: [
      {
        q: 'In the lesson’s Lomuto <code>partition()</code>, which item becomes the pivot?',
        o: ['The first item, a[lo]', 'The middle item', 'The last item, a[hi]', 'The smallest item in the range'],
        a: 2,
        why: '<code>int pivot = a[hi]</code>: Lomuto takes the last item of the range. For <code>[7, 2, 9, 4, 1, 5]</code> that is 5.'
      },
      {
        q: 'After the first partition of <code>[7, 2, 9, 4, 1, 5]</code>, at which index does the pivot 5 end up?',
        o: ['0', '3', '5', '2'],
        a: 1,
        why: 'Three items (2, 4, 1) are smaller than 5, so they fill indexes 0–2 and the final swap puts 5 at index 3 — its place in the sorted array.'
      },
      {
        q: 'During partition, what does the index <code>i</code> mark?',
        o: [
          'The item currently being compared',
          'The spot where the next item smaller than the pivot goes; everything left of i is smaller than the pivot',
          'The position of the largest item seen so far',
          'The end of the array'
        ],
        a: 1,
        why: 'When <code>a[j] &lt; pivot</code>, it is swapped into a[i] and i moves right. So [lo, i) is the “smaller” zone, and the pivot is finally swapped into a[i].'
      },
      {
        q: 'When does this quick sort degrade to O(n²)?',
        o: [
          'When the array has an even length',
          'When the input is already sorted and the last item is always the pivot, so each split is n − 1 / 0',
          'When the array contains negative numbers',
          'Never — quick sort is always O(n log n)'
        ],
        a: 1,
        why: 'A sorted input makes the last item the largest every time, so one side is empty and the other loses only one item: n levels of O(n) work.'
      }
    ],
    tryit: {
      task: 'Protect the lesson’s quick sort against sorted input. Before calling <code>partition(a, lo, hi)</code>, pick a <b>random</b> index between lo and hi and swap that item into a[hi]. Keep the rest of the code unchanged.',
      hint: 'Use <code>ThreadLocalRandom.current().nextInt(lo, hi + 1)</code> for the index (the upper bound is exclusive), then the existing <code>swap(a, r, hi)</code>.',
      solution: [
        'void quickSort(int[] a, int lo, int hi) {',
        '    if (lo >= hi) return;',
        '    int r = ThreadLocalRandom.current().nextInt(lo, hi + 1);',
        '    swap(a, r, hi);              // random pivot to the end',
        '    int p = partition(a, lo, hi);',
        '    quickSort(a, lo, p - 1);',
        '    quickSort(a, p + 1, hi);',
        '}',
        '// expected O(n log n) on any input, including sorted'
      ].join('\n'),
      lang: 'java'
    }
  },

  'dijkstra': {
    quiz: [
      {
        q: 'After A (distance 0) is settled and its edges relaxed (B = 4, C = 2), which node is polled next?',
        o: ['B, because it was added first', 'C, because it has the smallest distance', 'D', 'F'],
        a: 1,
        why: 'The priority queue always returns the smallest tentative distance. C:2 comes out before B:4.'
      },
      {
        q: 'Why is the queue entry <b>B:4</b> skipped when it is polled?',
        o: [
          'B has no neighbours',
          'It is stale: B already has a shorter distance, 3, so <code>top[1] &gt; dist[u]</code> and the loop continues',
          'Edges of weight 4 are ignored',
          'The queue removes duplicates automatically'
        ],
        a: 1,
        why: 'Java’s <code>PriorityQueue</code> cannot lower a key, so the code adds a new entry (B:3) and skips the old one when it appears.'
      },
      {
        q: 'In the lesson’s graph, what is the shortest path from A to E?',
        o: ['A → C → E = 13', 'A → B → D → E = 12', 'A → C → B → D → E = 11', 'A → C → D → E = 13'],
        a: 2,
        why: '2 (A–C) + 1 (C–B) + 5 (B–D) + 3 (D–E) = 11. The direct C–E edge costs 11 by itself, so it loses.'
      },
      {
        q: 'Why does Dijkstra need edge weights ≥ 0?',
        o: [
          'Because priority queues cannot hold negative numbers',
          'A settled node’s distance is treated as final; a negative edge found later could make it shorter',
          'Negative weights make the graph disconnected',
          'It does not — negative weights work the same way'
        ],
        a: 1,
        why: 'The proof that the closest unsettled node is final relies on paths never getting shorter as they get longer. Use Bellman–Ford when edges can be negative.'
      }
    ],
    tryit: {
      task: 'The lesson’s <code>dijkstra()</code> returns only distances. Add a <code>prev[]</code> array so you can print the route itself, and write <code>List&lt;Integer&gt; path(int[] prev, int target)</code>. For the lesson’s graph the path to E should be A → C → B → D → E.',
      hint: 'Set <code>prev[e.to] = u</code> on the same line where you improve <code>dist[e.to]</code>. To rebuild, follow prev from the target back to −1 and reverse the list.',
      solution: [
        '// inside dijkstra(): int[] prev = new int[g.length]; Arrays.fill(prev, -1);',
        '//   if (nd < dist[e.to]) { dist[e.to] = nd; prev[e.to] = u; pq.add(...); }',
        '',
        'List<Integer> path(int[] prev, int target) {',
        '    List<Integer> p = new ArrayList<>();',
        '    for (int v = target; v != -1; v = prev[v]) p.add(v);',
        '    Collections.reverse(p);',
        '    return p;   // e.g. [A, C, B, D, E]',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'dynamic-programming': {
    quiz: [
      {
        q: 'How many calls does the plain recursive <code>fib(5)</code> make, counting the first one?',
        o: ['5', '9', '15', '32'],
        a: 2,
        why: 'The call tree has 15 nodes: fib(5) once, fib(4) once, fib(3) twice, fib(2) three times, fib(1) five times and fib(0) three times.'
      },
      {
        q: 'In <code>fibMemo()</code>, what happens when f(3) is asked for the second time?',
        o: [
          'It is computed again from f(2) and f(1)',
          '<code>memo[3]</code> is already set, so it returns immediately and its whole subtree is skipped',
          'It returns 0 because memo is reset',
          'It throws a StackOverflowError'
        ],
        a: 1,
        why: 'The line <code>if (memo[n] != 0) return memo[n];</code> answers repeated subproblems in O(1). That is what turns exponential work into O(n).'
      },
      {
        q: 'What are the time and space costs of <code>fibTab(n)</code>, and how can the space be improved?',
        o: [
          'O(2ⁿ) time; nothing can be improved',
          'O(n) time and O(n) space; keep only the last two values for O(1) space',
          'O(n log n) time and O(1) space already',
          'O(n²) time because of the loop inside a loop'
        ],
        a: 1,
        why: 'One loop fills n cells. Each cell reads only dp[i − 1] and dp[i − 2], so two variables are enough.'
      },
      {
        q: 'Which pair of properties tells you a problem fits dynamic programming?',
        o: [
          'Sorted input and a small n',
          'Overlapping subproblems and optimal substructure (the best answer is built from best answers to smaller problems)',
          'Only integer inputs and no recursion',
          'A greedy choice that is always safe'
        ],
        a: 1,
        why: 'Overlap means caching pays off; optimal substructure means the cached sub-answers can be combined. If a greedy choice is always safe, you may not need DP at all.'
      }
    ],
    tryit: {
      task: 'Coins are <code>{1, 4, 5}</code>. A greedy cashier pays 8 as 5 + 1 + 1 + 1 (4 coins), but 4 + 4 needs only 2. Write <code>int minCoins(int[] coins, int amount)</code> with <b>bottom-up DP</b>: <code>dp[x]</code> = fewest coins that make x. Return −1 if the amount cannot be made.',
      hint: '<code>dp[0] = 0</code>; fill the rest with a large value. For each x from 1 to amount, try every coin c ≤ x: <code>dp[x] = min(dp[x], dp[x − c] + 1)</code>.',
      solution: [
        'int minCoins(int[] coins, int amount) {',
        '    int INF = Integer.MAX_VALUE / 2;',
        '    int[] dp = new int[amount + 1];',
        '    Arrays.fill(dp, INF);',
        '    dp[0] = 0;',
        '    for (int x = 1; x <= amount; x++)',
        '        for (int c : coins)',
        '            if (c <= x) dp[x] = Math.min(dp[x], dp[x - c] + 1);',
        '    return dp[amount] >= INF ? -1 : dp[amount];',
        '}',
        '// minCoins(new int[]{1, 4, 5}, 8) == 2'
      ].join('\n'),
      lang: 'java'
    }
  }
});
