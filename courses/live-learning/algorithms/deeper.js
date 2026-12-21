/* Algorithms track — "Go deeper" notes for every lesson (core + advanced). */
window.LL_DEEPER = {
  'linear-search': {
    facts: [
      ['Best case', '<b>O(1)</b> — target is the first item'],
      ['Average / worst', '<b>O(n)</b> — about n/2 checks on average, n when missing'],
      ['Space', '<b>O(1)</b>'],
      ['Requires', 'Nothing — works on unsorted data and linked lists']
    ],
    pitfalls: [
      'Comparing objects with <code>==</code> instead of <code>equals()</code> in Java checks identity, not value.',
      'Forgetting to return a sentinel (<code>-1</code>) when the target is missing.',
      'Running it repeatedly on the same large data — sort once, or build a <code>HashSet</code>, instead.'
    ],
    uses: [
      'Small or unsorted collections, where sorting would cost more than scanning.',
      '<code>List.indexOf</code>, <code>String.indexOf</code> and <code>contains</code> on lists.',
      'Scanning streams or files that can only be read once, front to back.'
    ],
    interview: [
      { q: 'When is linear search better than binary search?', a: 'When the data is unsorted or tiny, or searched only once: sorting costs O(n log n), more than a single O(n) scan.' },
      { q: 'What is a sentinel linear search?', a: 'You place the target at the end of the array so the loop needs no bounds check, only the equality test; afterwards you check whether the match was the sentinel.' }
    ]
  },

  'binary-search': {
    facts: [
      ['Best case', '<b>O(1)</b> — target is the first middle'],
      ['Average / worst', '<b>O(log n)</b> — about log₂ n + 1 checks'],
      ['Space', '<b>O(1)</b> iterative, O(log n) recursive'],
      ['Requires', 'Sorted data with random (index) access']
    ],
    pitfalls: [
      '<code>(lo + hi) / 2</code> can overflow <code>int</code> for huge arrays — use <code>lo + (hi - lo) / 2</code> or <code>(lo + hi) &gt;&gt;&gt; 1</code>.',
      'Off-by-one loops: mixing <code>lo &lt;= hi</code> with <code>hi = mid</code> can loop forever.',
      'Using it on unsorted data silently returns wrong answers.',
      'With duplicates it finds <i>an</i> index, not necessarily the first one — use a lower-bound variant.'
    ],
    uses: [
      '<code>Arrays.binarySearch</code>, <code>Collections.binarySearch</code>, <code>TreeMap</code> lookups.',
      'Database B-tree indexes search sorted keys the same way, page by page.',
      '<code>git bisect</code> finds the commit that introduced a bug in O(log n) builds.',
      '"Binary search on the answer": smallest capacity, speed or time that satisfies a check.'
    ],
    interview: [
      { q: 'How do you find the first occurrence of a value with duplicates?', a: 'On a match, record <code>mid</code> and keep searching left (<code>hi = mid - 1</code>); the last recorded index is the first occurrence.' },
      { q: 'Why can\'t binary search run efficiently on a linked list?', a: 'Reaching the middle node takes O(n) steps, so the total becomes O(n) and the advantage disappears.' },
      { q: 'What does <code>Arrays.binarySearch</code> return when the key is missing?', a: '<code>-(insertionPoint) - 1</code>, a negative number that also tells you where the key would be inserted.' }
    ]
  },

  'bubble-sort': {
    facts: [
      ['Best case', '<b>O(n)</b> with an early exit when a pass makes no swaps'],
      ['Average / worst', '<b>O(n²)</b> comparisons and swaps'],
      ['Space', '<b>O(1)</b> — in place'],
      ['Stable?', '<b>Yes</b> — only swaps when <code>a[j] &gt; a[j+1]</code>']
    ],
    pitfalls: [
      'Without a <code>swapped</code> flag, even already-sorted input takes O(n²).',
      'Using <code>&gt;=</code> in the comparison swaps equal items and breaks stability.',
      'Inner loop bound: forgetting <code>- i</code> re-scans the already sorted tail.'
    ],
    uses: [
      'Teaching sorting, invariants and loop analysis.',
      'Tiny or nearly-sorted arrays where simplicity matters more than speed.',
      'Detecting whether data is already sorted in one O(n) pass.'
    ],
    interview: [
      { q: 'How do you make bubble sort stop early?', a: 'Track whether any swap happened during a pass; if none did, the array is sorted and you can break out.' },
      { q: 'What is guaranteed after pass i?', a: 'The i largest values are in their final positions at the end of the array, so the next pass can stop i items earlier.' }
    ]
  },

  'merge-sort': {
    facts: [
      ['Best / average / worst', '<b>O(n log n)</b> — always'],
      ['Space', '<b>O(n)</b> extra buffer for merging (arrays)'],
      ['Stable?', '<b>Yes</b> — take from the left half on ties'],
      ['Recursion depth', '<b>O(log n)</b>']
    ],
    pitfalls: [
      'Taking from the right half on ties (<code>&lt;</code> instead of <code>&lt;=</code>) breaks stability.',
      'Allocating a new buffer in every merge call is slow — allocate one temp array up front.',
      'Not recursing on tiny ranges with insertion sort leaves easy speed on the table.'
    ],
    uses: [
      'Java\'s <code>Arrays.sort</code> for objects and <code>Collections.sort</code> use TimSort, a merge-sort hybrid.',
      'External sorting of data larger than memory: sort chunks, then k-way merge them.',
      'Sorting linked lists in O(n log n) with O(1) extra space bottom-up (no random access needed).',
      'Counting inversions in an array during the merge step.'
    ],
    interview: [
      { q: 'Why is merge sort preferred for linked lists?', a: 'Merging lists only relinks nodes, so no extra buffer is needed, and it never needs random access the way quick sort or heap sort do.' },
      { q: 'Derive its running time.', a: 'T(n) = 2T(n/2) + O(n): there are log n levels and each level merges all n items, so O(n log n).' },
      { q: 'Merge sort vs quick sort?', a: 'Merge sort guarantees O(n log n) and is stable but needs O(n) extra memory; quick sort is in place and usually faster in practice but has an O(n²) worst case.' }
    ]
  },

  'recursion': {
    facts: [
      ['factorial(n) time', '<b>O(n)</b> — n calls, O(1) work each'],
      ['Stack space', '<b>O(n)</b> frames for recursion depth n'],
      ['Needs', 'A base case and progress toward it every call'],
      ['Java tail calls', '<b>Not</b> optimised — deep recursion still grows the stack']
    ],
    pitfalls: [
      'A missing or unreachable base case causes <code>StackOverflowError</code>.',
      'Deep recursion (e.g. 100,000 levels) overflows the default thread stack — convert to a loop.',
      '<code>factorial</code> overflows <code>int</code> past 12! and <code>long</code> past 20! — use <code>BigInteger</code>.',
      'Branching recursion that repeats subproblems (naive Fibonacci) becomes exponential.'
    ],
    uses: [
      'Walking trees and nested structures: file systems, JSON, DOM, ASTs.',
      'Divide and conquer: merge sort, quick sort, binary search.',
      'Backtracking: permutations, N-queens, Sudoku solvers.'
    ],
    interview: [
      { q: 'What happens in memory on each recursive call?', a: 'A new stack frame holding parameters, locals and the return address is pushed; it is popped when the call returns.' },
      { q: 'What is tail recursion?', a: 'The recursive call is the last action, so a compiler could reuse the frame; the JVM does not do this, so Java code still uses O(n) stack.' }
    ]
  },

  'bfs': {
    facts: [
      ['Time', '<b>O(V + E)</b> with adjacency lists'],
      ['Space', '<b>O(V)</b> for the queue and the visited set'],
      ['Order', 'Level by level — nearest nodes first'],
      ['Shortest paths', 'Exact for <b>unweighted</b> graphs (fewest edges)']
    ],
    pitfalls: [
      'Marking nodes seen when <i>dequeued</i> instead of when <i>enqueued</i> adds duplicates to the queue.',
      'Forgetting the visited set on graphs with cycles loops forever.',
      'Using BFS for shortest paths on weighted graphs — use Dijkstra instead.',
      'With an adjacency matrix the cost becomes O(V²).'
    ],
    uses: [
      'Shortest paths in grids and mazes, and "degrees of separation" in social graphs.',
      'Web crawlers exploring links level by level.',
      'Garbage collectors (Cheney\'s algorithm) and network broadcast.',
      'Checking if a graph is bipartite by 2-colouring levels.'
    ],
    interview: [
      { q: 'BFS or DFS for the shortest path in an unweighted graph?', a: 'BFS: it reaches every node first through a path with the fewest edges; DFS gives no such guarantee.' },
      { q: 'How do you recover the actual path, not just the distance?', a: 'Store a <code>parent</code> for each node when it is first enqueued, then follow parents back from the target and reverse.' },
      { q: 'What is multi-source BFS?', a: 'Start with several nodes in the queue at distance 0; each node then gets its distance to the nearest source, e.g. "rotting oranges".' }
    ]
  },

  'quick-sort': {
    facts: [
      ['Best / average', '<b>O(n log n)</b> — balanced splits'],
      ['Worst', '<b>O(n²)</b> — pivot is always the min or max'],
      ['Space', '<b>O(log n)</b> stack on average (O(n) worst unless you recurse on the smaller side first)'],
      ['Stable?', '<b>No</b> — long-range swaps reorder equal items'],
      ['In place?', '<b>Yes</b> — partitioning only swaps within the array']
    ],
    pitfalls: [
      'Last-item pivot on sorted or reverse-sorted input gives O(n²); use a random or median-of-three pivot.',
      'Many equal keys make Lomuto degrade to O(n²); use 3-way (Dutch flag) partitioning.',
      'Off-by-one recursion bounds (<code>p</code> vs <code>p - 1</code>) cause infinite recursion or missed items.',
      'Expecting stability — sort by a tie-breaker or use merge sort when order of equals matters.'
    ],
    uses: [
      'Java\'s <code>Arrays.sort</code> for primitives uses Dual-Pivot Quicksort.',
      'C\'s <code>qsort</code> and C++ <code>std::sort</code> (introsort: quick sort that falls back to heap sort).',
      'Quickselect — the same partition step finds the k-th smallest item in O(n) average.'
    ],
    interview: [
      { q: 'How do you avoid the O(n²) worst case?', a: 'Pick the pivot randomly or by median-of-three, and (as introsort does) switch to heap sort if the recursion gets too deep.' },
      { q: 'Lomuto vs Hoare partition?', a: 'Lomuto is simpler and places the pivot at its final index, but Hoare does about three times fewer swaps on average and handles duplicates better.' },
      { q: 'Why is quick sort often faster than merge sort in practice?', a: 'It sorts in place with sequential, cache-friendly scans and no buffer copying, so its constant factors are smaller.' }
    ]
  },

  'dijkstra': {
    facts: [
      ['Time (binary heap)', '<b>O((V + E) log V)</b>'],
      ['Time (array, no heap)', '<b>O(V²)</b> — better for dense graphs'],
      ['Space', '<b>O(V + E)</b> — dist array plus queue entries'],
      ['Requires', 'Non-negative edge weights'],
      ['Strategy', 'Greedy: the closest unsettled node is final']
    ],
    pitfalls: [
      'Negative edges break the greedy guarantee — use Bellman-Ford instead.',
      'Forgetting the stale check (<code>if (d &gt; dist[u]) continue;</code>) re-processes nodes and wastes time.',
      '<code>Integer.MAX_VALUE + w</code> overflows to a negative number — never relax from an unreachable node.',
      'Comparator <code>x[1] - y[1]</code> can overflow for huge distances; prefer <code>Integer.compare</code>.'
    ],
    uses: [
      'GPS and map routing (usually sped up with A* or contraction hierarchies).',
      'Link-state network routing: OSPF and IS-IS compute shortest paths with it.',
      'Game AI path-finding on weighted grids and cheapest-fare searches.'
    ],
    interview: [
      { q: 'Why does Dijkstra fail with negative edges?', a: 'Once a node is polled its distance is treated as final, but a later negative edge could still make it shorter; nothing would go back and fix it.' },
      { q: 'How do you get the actual path?', a: 'Store <code>prev[v] = u</code> whenever you improve <code>dist[v]</code>, then follow <code>prev</code> back from the target and reverse.' },
      { q: 'How does Java handle decrease-key?', a: '<code>PriorityQueue</code> has no decrease-key, so you push a new entry and skip outdated (stale) ones when they are polled — "lazy deletion".' }
    ]
  },

  'dynamic-programming': {
    facts: [
      ['Naive fib(n)', '<b>O(φⁿ) ≈ O(1.618ⁿ)</b> time — 2·fib(n+1) − 1 calls'],
      ['Memoized / tabulated', '<b>O(n)</b> time, <b>O(n)</b> space'],
      ['Two-variable version', '<b>O(n)</b> time, <b>O(1)</b> space'],
      ['Needs', 'Overlapping subproblems + optimal substructure']
    ],
    pitfalls: [
      'Memoizing with a sentinel that can be a real answer (e.g. 0) causes needless recomputation — use a separate "computed" flag or <code>-1</code>.',
      'Top-down memoization still recurses n deep and can overflow the stack for large n.',
      'Filling the table in the wrong order reads cells that are not computed yet.',
      '<code>long</code> overflows past fib(92) — use <code>BigInteger</code> or a modulus.'
    ],
    uses: [
      'Edit distance and LCS: spell-checkers, <code>diff</code>, DNA sequence alignment.',
      '0/1 knapsack and resource allocation; coin change.',
      'Viterbi decoding in speech recognition and Bellman-Ford / Floyd-Warshall shortest paths.'
    ],
    interview: [
      { q: 'Memoization vs tabulation?', a: 'Memoization is top-down recursion with a cache and only solves the subproblems it needs; tabulation is bottom-up, iterative, avoids recursion depth and makes space optimisation easy.' },
      { q: 'How do you recognise a DP problem?', a: 'The answer is built from answers to smaller versions of the same problem, and those smaller problems repeat; a brute-force recursion that revisits the same arguments is the clue.' },
      { q: 'How can fib(n) be computed in O(log n)?', a: 'Raise the matrix [[1,1],[1,0]] to the n-th power with fast exponentiation, or use the fast-doubling identities.' }
    ]
  }
};
