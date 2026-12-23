/* Algorithms track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (scenes.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'linear-search': {
    quiz: [
      { q: 'In the lesson, how many checks did it take to find <b>4</b> in <code>{7, 3, 9, 4, 8, 2}</code>?', o: ['1', '6', '3', '4'], a: 3,
        why: 'It compared 7, 3, 9 and then 4 — four checks — and returned index 3.' },
      { q: 'What does <code>linearSearch</code> return when the target is <b>not</b> in the array?', o: ['-1', '0', 'The last index', 'It throws an exception'], a: 0,
        why: 'The loop ends without finding a match, so the method reaches <code>return -1;</code> — a value that cannot be a real index.' },
      { q: 'In the worst case, how many checks does linear search make on n items?', o: ['log n', 'n', 'n / 2', '1'], a: 1,
        why: 'If the target is last or missing, every item is checked once: n checks, O(n).' },
      { q: 'Which is true about linear search?', o: ['It needs the array to be sorted', 'It only works on arrays of numbers', 'It works on unsorted data', 'It is always faster than binary search'], a: 2,
        why: 'It makes no assumptions about order — that is its strength. Binary search is faster but needs sorted data.' }
    ],
    tryit: {
      task: 'Write <code>int lastIndexOf(int[] arr, int t)</code> that returns the index of the <b>last</b> match, or -1. Test it with <code>{4, 1, 4, 2}</code> and t = 4 (expected: 2).',
      hint: 'Run the loop backwards, from <code>arr.length - 1</code> down to 0, and return the first match you meet.',
      solution: [
        'int lastIndexOf(int[] arr, int t) {',
        '    for (int i = arr.length - 1; i >= 0; i--) {',
        '        if (arr[i] == t) return i;',
        '    }',
        '    return -1;',
        '}',
        '',
        'lastIndexOf(new int[] {4, 1, 4, 2}, 4);   // 2'
      ].join('\n'),
      lang: 'java'
    }
  },

  'binary-search': {
    quiz: [
      { q: 'What must be true before you can use binary search?', o: ['The array has no duplicates', 'The array is sorted', 'The array length is a power of 2', 'The target is in the array'], a: 1,
        why: 'Throwing away half only works if everything left of the middle is smaller and everything right is bigger.' },
      { q: 'In the lesson the array has 9 items (indexes 0–8). Which value is checked first?', o: ['2', '72', '16', '23'], a: 2,
        why: 'mid = (0 + 8) / 2 = 4, and <code>a[4]</code> is 16.' },
      { q: 'If <code>a[mid] &lt; t</code>, what does the code do?', o: ['<code>hi = mid - 1</code>', '<code>return mid</code>', '<code>lo = 0</code>', '<code>lo = mid + 1</code>'], a: 3,
        why: 'The target is bigger than the middle, so it can only be to the right. The left half, including mid, is thrown away.' },
      { q: 'About how many checks does binary search need for a sorted array of 1,000,000 items?', o: ['About 20', 'About 1,000', 'About 500,000', 'About 100'], a: 0,
        why: 'Each check halves the range: 2²⁰ ≈ 1,000,000, so about 20 checks. That is O(log n).' }
    ],
    tryit: {
      task: 'Write <code>int lowerBound(int[] a, int t)</code>: the first index whose value is <b>≥ t</b> (or <code>a.length</code> if none). It is the place where t would be inserted. Test with the lesson’s array and t = 20 (expected: 5).',
      hint: 'Use a half-open range <code>lo = 0, hi = a.length</code>. If <code>a[mid] &lt; t</code> move <code>lo = mid + 1</code>, else <code>hi = mid</code>. Stop when <code>lo == hi</code>.',
      solution: [
        'int lowerBound(int[] a, int t) {',
        '    int lo = 0, hi = a.length;',
        '    while (lo < hi) {',
        '        int mid = (lo + hi) / 2;',
        '        if (a[mid] < t) lo = mid + 1;',
        '        else hi = mid;',
        '    }',
        '    return lo;',
        '}',
        '',
        'int[] a = {2, 5, 8, 12, 16, 23, 38, 56, 72};',
        'lowerBound(a, 20);   // 5 (23 is the first value >= 20)'
      ].join('\n'),
      lang: 'java'
    }
  },

  'bubble-sort': {
    quiz: [
      { q: 'After the <b>first</b> pass of bubble sort, what is guaranteed?', o: ['The array is sorted', 'The largest value is at the end', 'The smallest value is at the start', 'Nothing yet'], a: 1,
        why: 'The biggest value wins every comparison, so it is carried all the way to the right — in the lesson, 5 bubbled to the end.' },
      { q: 'Why does the inner loop run <code>j &lt; n - 1 - i</code> instead of <code>j &lt; n - 1</code>?', o: ['To avoid reading past the array', 'To skip the first i items', 'It is a typo; both are the same', 'The last i items are already in their final place'], a: 3,
        why: 'Each pass locks one more value at the end, so later passes can stop earlier.' },
      { q: 'What is the worst-case time of bubble sort?', o: ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'], a: 0,
        why: 'Up to n passes, each with up to n comparisons.' },
      { q: 'How can bubble sort finish in O(n) when the input is already sorted?', o: ['Sort from right to left', 'Use binary search inside', 'Stop when a whole pass makes no swaps', 'Compare items two apart'], a: 2,
        why: 'If a pass makes no swaps, every neighbour pair is in order, so the array is sorted. On sorted input that happens after one pass.' }
    ],
    tryit: {
      task: 'Add an <b>early exit</b> to the lesson’s <code>bubbleSort</code>: stop when a pass makes no swaps. Return the number of passes. Test it with <code>{1, 2, 3, 4, 5}</code> (expected: 1) and <code>{5, 2, 4, 1, 3}</code>.',
      hint: 'Set <code>boolean swapped = false</code> at the start of each pass and <code>true</code> when you swap. After the inner loop, <code>if (!swapped) break;</code>.',
      solution: [
        'int bubbleSort(int[] a) {',
        '    int n = a.length, passes = 0;',
        '    for (int i = 0; i < n - 1; i++) {',
        '        boolean swapped = false;',
        '        passes++;',
        '        for (int j = 0; j < n - 1 - i; j++) {',
        '            if (a[j] > a[j + 1]) {',
        '                int tmp = a[j]; a[j] = a[j + 1]; a[j + 1] = tmp;',
        '                swapped = true;',
        '            }',
        '        }',
        '        if (!swapped) break;     // already sorted',
        '    }',
        '    return passes;',
        '}',
        '// {1, 2, 3, 4, 5} -> 1 pass    {5, 2, 4, 1, 3} -> 4 passes'
      ].join('\n'),
      lang: 'java'
    }
  },

  'merge-sort': {
    quiz: [
      { q: 'What is the base case of <code>mergeSort</code>?', o: ['The array is already sorted', 'mid == 0', 'The two halves are equal', '<code>lo &gt;= hi</code>: one item or none, already sorted'], a: 3,
        why: 'A range with a single item cannot be out of order, so the recursion stops there.' },
      { q: 'How many levels of splitting does the lesson need for 8 items?', o: ['3', '8', '4', '2'], a: 0,
        why: '8 → 4 → 2 → 1: three halvings, which is log₂ 8.' },
      { q: 'When merging two sorted lists, which item goes next into the result?', o: ['Always the next item from the left list', 'The smaller of the two front items', 'The larger of the two front items', 'A random front item'], a: 1,
        why: 'Both lists are sorted, so the smallest remaining item is at one of the two fronts.' },
      { q: 'What are merge sort’s time and extra space?', o: ['O(n²) time, O(1) space', 'O(n log n) time, O(1) space', 'O(n log n) time, O(n) extra space', 'O(n) time, O(n) space'], a: 2,
        why: 'log n levels with O(n) merge work each. The standard merge needs a temporary array of n items.' }
    ],
    tryit: {
      task: 'Write <code>int[] merge(int[] x, int[] y)</code> that merges two <b>sorted</b> arrays into one sorted array. Test with <code>{3, 27, 38, 43}</code> and <code>{9, 10, 15, 82}</code>.',
      hint: 'Keep an index into each array. Copy the smaller front item and move that index on. When one array runs out, copy the rest of the other.',
      solution: [
        'int[] merge(int[] x, int[] y) {',
        '    int[] out = new int[x.length + y.length];',
        '    int i = 0, j = 0, k = 0;',
        '    while (i < x.length && j < y.length)',
        '        out[k++] = (x[i] <= y[j]) ? x[i++] : y[j++];',
        '    while (i < x.length) out[k++] = x[i++];',
        '    while (j < y.length) out[k++] = y[j++];',
        '    return out;',
        '}',
        '// {3, 9, 10, 15, 27, 38, 43, 82}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'recursion': {
    quiz: [
      { q: 'What stops <code>factorial</code> from calling itself forever?', o: ['The base case <code>if (n == 1) return 1;</code>', 'The call stack size', 'The multiplication', 'The <code>int</code> type'], a: 0,
        why: 'Each call makes n smaller, and when n reaches 1 the method returns without calling itself again.' },
      { q: 'What is the largest number of <code>factorial</code> frames on the stack at once for <code>factorial(4)</code>?', o: ['1', '2', '4', '24'], a: 2,
        why: 'factorial(4), (3), (2) and (1) are all waiting at the same time when the base case is reached.' },
      { q: 'What value does <code>factorial(2)</code> hand back to <code>factorial(3)</code>?', o: ['1', '2', '6', '3'], a: 1,
        why: 'factorial(2) computes 2 × factorial(1) = 2 × 1 = 2, then pops and returns 2.' },
      { q: 'What happens in Java if you remove the base case?', o: ['It returns 0', 'It returns 1', 'It loops quietly forever', 'The stack fills up and a <code>StackOverflowError</code> is thrown'], a: 3,
        why: 'Every call adds a frame. Without a base case the frames never pop, and the call stack runs out of space.' }
    ],
    tryit: {
      task: 'Write a recursive <code>long power(long b, int e)</code> that computes b to the power e. First make it O(e). Then make it O(log e) using <code>b^e = (b^(e/2))²</code>. Test <code>power(2, 10)</code> = 1024.',
      hint: 'Base case: <code>e == 0</code> returns 1. For the fast version, compute <code>half = power(b, e / 2)</code> once, then return <code>half * half</code>, times b again if e is odd.',
      solution: [
        'long power(long b, int e) {          // O(e)',
        '    if (e == 0) return 1;             // base case',
        '    return b * power(b, e - 1);',
        '}',
        '',
        'long fastPower(long b, int e) {      // O(log e)',
        '    if (e == 0) return 1;',
        '    long half = fastPower(b, e / 2);',
        '    return (e % 2 == 0) ? half * half : half * half * b;',
        '}',
        '// power(2, 10) == fastPower(2, 10) == 1024'
      ].join('\n'),
      lang: 'java'
    }
  },

  'bfs': {
    quiz: [
      { q: 'Which data structure makes BFS visit nodes level by level?', o: ['A stack', 'A sorted array', 'A queue', 'A hash map'], a: 2,
        why: 'A queue is first in, first out: nodes found earlier (closer to the start) are visited before nodes found later.' },
      { q: 'In what order did the lesson visit the nodes?', o: ['A B C D E F', 'A B D E C F', 'A C F E B D', 'A B E D C F'], a: 0,
        why: 'Level 0: A. Level 1: B, C. Level 2: D, E, F — in the order they joined the queue.' },
      { q: 'Why was E not added to the queue a second time when C was visited?', o: ['E has no neighbours', 'E was already in the <code>seen</code> set', 'C is visited after E', 'The queue was full'], a: 1,
        why: '<code>seen.add(nb)</code> returns false for a node that is already there, so E is not queued again.' },
      { q: 'What does BFS find in an <b>unweighted</b> graph?', o: ['The longest path', 'A topological order', 'The cheapest path with weights', 'The shortest path (fewest edges) from the start'], a: 3,
        why: 'Nodes are reached in order of distance, so the first time you reach a node is by a shortest path. With weights you need Dijkstra.' }
    ],
    tryit: {
      task: 'Change <code>bfs</code> into <code>Map&lt;Node, Integer&gt; distances(Node start)</code> that returns how many edges each node is from the start. In the lesson’s graph, A should be 0, B and C 1, and D, E, F 2.',
      hint: 'Use the map instead of the <code>seen</code> set: a node is seen when it has a distance. A neighbour’s distance is the current node’s distance + 1.',
      solution: [
        'Map<Node, Integer> distances(Node start) {',
        '    Map<Node, Integer> dist = new HashMap<>();',
        '    Queue<Node> q = new LinkedList<>();',
        '    dist.put(start, 0); q.add(start);',
        '    while (!q.isEmpty()) {',
        '        Node n = q.poll();',
        '        for (Node nb : n.neighbors) {',
        '            if (!dist.containsKey(nb)) {',
        '                dist.put(nb, dist.get(n) + 1);',
        '                q.add(nb);',
        '            }',
        '        }',
        '    }',
        '    return dist;',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  }
});
