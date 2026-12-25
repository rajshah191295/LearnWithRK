/* Coding Interview Patterns track: cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Clue → pattern to try first',
      rows: [
        ['Sorted input, pair or triple with a target', 'Two pointers from both ends (or binary search for the partner)'],
        ['Contiguous run, substring, "last N minutes"', 'Sliding window: grow on the right, shrink from the left'],
        ['"Have I seen this?", counts, duplicates', 'Hash map or set: O(1) average lookup'],
        ['Fewest steps, equal cost per step', 'BFS with a deque'],
        ['Connected groups, flood fill, cycles', 'DFS with an explicit stack (or BFS)'],
        ['Top k, k largest or closest, merge k lists', 'Heap of size k (heapq)'],
        ['Number of ways, minimum cost, maximum value', 'Dynamic programming: state, rule, base case, order'],
        ['Smallest or largest value that still works', 'Binary search on the answer with a monotonic check']
      ]
    },
    {
      h: 'Input size → complexity to aim for',
      rows: [
        ['n ≤ 20', 'O(2ⁿ): try every subset, backtracking'],
        ['n ≤ 3,000', 'O(n²): nested loops are fine'],
        ['n ≤ 1,000,000', 'O(n log n) or O(n): sort, hash map, window, heap'],
        ['n ≤ 10¹⁸', 'O(log n): binary search or a formula'],
        ['Python speed', 'Plan for roughly 10⁷ simple steps per second']
      ]
    },
    {
      h: 'Python tools',
      rows: [
        ['collections.deque', 'O(1) append and popleft: BFS queues, window logs'],
        ['heapq', 'Min-heap in a list: heappush, heappop, heapreplace, nlargest, nsmallest'],
        ['dict, set, Counter', 'Hash tables: lookups, counting, de-duplication'],
        ['bisect', 'Binary search in a sorted list: bisect_left, bisect_right'],
        ['functools.cache', 'Memoise a recursive function: top-down DP'],
        ['sorted(key=...)', 'O(n log n) sort; sort by start time, by length, by score']
      ]
    },
    {
      h: 'Code shapes to remember',
      rows: [
        ['Two pointers', 'while lo &lt; hi: too small → lo += 1; too big → hi −= 1'],
        ['Variable window', 'for right: add; while condition holds: record, remove left, left += 1'],
        ['BFS', 'dist = {start: 0}; mark on push; popleft() until the goal'],
        ['DFS', 'stack = [start]; seen.add(start); pop, push unseen neighbours'],
        ['Top k largest', 'push until size k; then if x &gt; heap[0]: heapreplace'],
        ['Binary search on the answer', 'while lo &lt; hi: mid works → hi = mid; else lo = mid + 1']
      ]
    },
    {
      h: 'The interview, step by step',
      rows: [
        ['Clarify (≈5 min)', 'Input size and order, duplicates, empty input, exact output'],
        ['Examples (≈5 min)', 'Work one example by hand; agree on the expected output'],
        ['Brute force (≈5 min)', 'State it and its cost; usually do not code it'],
        ['Optimise (≈10 min)', 'Find the repeated work; name the pattern and the new cost'],
        ['Code (≈15 min)', 'Clear names, small helpers, think out loud'],
        ['Test (≈5 min)', 'Run the example, then empty, single, duplicate and extreme cases']
      ]
    }
  ],
  project: {
    title: 'Pattern Gym: a stress-testing practice kit',
    intro: 'Build a small Python kit to practise patterns the way strong candidates do: write a fast solution, a slow but obviously correct one, and let random tests compare them. When they disagree, the kit prints the smallest failing input, so you find your own bugs before an interviewer does.',
    steps: [
      '<b>Write the harness.</b> Complete <code>stress(fast, slow, gen, runs)</code>: generate an input, run both functions, and stop at the first mismatch, printing the input and both outputs.',
      '<b>Pattern 1: two pointers.</b> Add <code>pair_sum_fast</code> (two pointers on a sorted list) and <code>pair_sum_slow</code> (all pairs). Generate sorted lists of 0–12 random numbers.',
      '<b>Pattern 2: sliding window.</b> Add the shortest run with a total of at least a target, fast (window) and slow (all runs). Generate positive numbers only, then try negatives and watch the fast version fail.',
      '<b>Pattern 3: heap.</b> Compare a size-k heap with <code>sorted(xs, reverse=True)[:k]</code>.',
      '<b>Pattern 4: DP.</b> Compare fewest coins by DP with a brute force that tries every combination for small amounts.',
      '<b>Time them.</b> Use <code>time.perf_counter()</code> to time fast and slow on n = 10, 100 and 1,000 and print a small table. Note where the slow version becomes unusable.',
      '<b>Keep a log.</b> For each pattern, write one line in a notes file: "clue → pattern → cost → the bug the stress test found".'
    ],
    starter: [
      'import random',
      'import time',
      '',
      'def stress(fast, slow, gen, runs=500):',
      '    """Compare fast and slow on random inputs; stop at the first mismatch."""',
      '    for i in range(runs):',
      '        args = gen()',
      '        a, b = fast(*args), slow(*args)',
      '        if a != b:',
      '            print("MISMATCH on run", i, "input:", args, "fast:", a, "slow:", b)',
      '            return False',
      '    print("ok:", runs, "random tests passed")',
      '    return True',
      '',
      'def pair_sum_slow(xs, target):',
      '    for i in range(len(xs)):',
      '        for j in range(i + 1, len(xs)):',
      '            if xs[i] + xs[j] == target:',
      '                return True',
      '    return False',
      '',
      'def pair_sum_fast(xs, target):',
      '    lo, hi = 0, len(xs) - 1',
      '    # TODO: two pointers on the sorted list',
      '    return False',
      '',
      'def gen_pair():',
      '    xs = sorted(random.randint(0, 20) for _ in range(random.randint(0, 12)))',
      '    return xs, random.randint(0, 40)',
      '',
      'stress(pair_sum_fast, pair_sum_slow, gen_pair)'
    ].join('\n'),
    done: [
      'stress() reports "ok" for two pointers, sliding window, heap and DP with at least 500 random runs each.',
      'The sliding-window check shows a mismatch when negative numbers are allowed, and your notes explain why.',
      'A timing table shows fast vs slow for n = 10, 100 and 1,000.',
      'Your notes file has one "clue → pattern → cost → bug found" line per pattern.'
    ],
    stretch: [
      'Shrink a failing input automatically: remove one element at a time while the mismatch remains.',
      'Add BFS on random grids, comparing it with a slow search that tries all paths on tiny grids.',
      'Add binary search on the answer and compare it with a linear scan over every candidate value.'
    ]
  }
};
