/* Algorithms track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'big-o': {
    quiz: [
      { q: 'How many steps does the lesson’s <code>logN(64)</code> count?', o: ['6', '32', '64', '8'], a: 0,
        why: 'It halves until it reaches 1: 64 → 32 → 16 → 8 → 4 → 2 → 1. That is 6 halvings, which is log₂ 64.' },
      { q: 'An O(n²) method takes 1 second for 10,000 items. About how long for 20,000 items?', o: ['2 seconds', '1 second and a bit', '4 seconds', '8 seconds'], a: 2,
        why: 'Doubling n multiplies n² by 2² = 4, as the lesson showed when 64 steps became 256.' },
      { q: 'How do you write <code>5n² + 100n + 7</code> in Big-O?', o: ['O(5n²)', 'O(n² + n)', 'O(100n)', 'O(n²)'], a: 3,
        why: 'Drop the constant factor 5 and the slower-growing terms 100n and 7. For large n, the n² term is almost all of the work.' },
      { q: 'A loop over n items calls <code>list.contains(x)</code> on an <code>ArrayList</code> of n items each time. What is the total?', o: ['O(n)', 'O(n²)', 'O(n log n)', 'O(1)'], a: 1,
        why: '<code>ArrayList.contains</code> is a linear search, O(n). Doing it n times multiplies: O(n²). A <code>HashSet</code> would make each lookup O(1) on average.' }
    ],
    tryit: {
      task: 'Write <code>long triangle(int n)</code> that counts the steps of <code>for (i = 0; i &lt; n; i++) for (j = 0; j &lt; i; j++)</code>. Print it for n = 8, 16 and 64. The inner loop is shorter each time — is it still O(n²)?',
      hint: 'Add 1 to a counter in the inner loop. Compare each result with n² / 2.',
      solution: [
        'long triangle(int n) {',
        '    long c = 0;',
        '    for (int i = 0; i < n; i++)',
        '        for (int j = 0; j < i; j++) c++;',
        '    return c;                 // n(n-1)/2',
        '}',
        '',
        'for (int n : new int[] {8, 16, 64})',
        '    System.out.println(n + ": " + triangle(n));',
        '// 8: 28   16: 120   64: 2016',
        '// about n² / 2, and halving is a constant, so still O(n²)'
      ].join('\n'),
      lang: 'java'
    }
  },

  'dfs-topo-sort': {
    quiz: [
      { q: 'In the lesson’s <code>dfs</code>, when is a node added to <code>order</code>?', o: ['As soon as it is marked seen', 'After all of its neighbours have been explored', 'Before its neighbours are explored', 'Only if it has no incoming arrows'], a: 1,
        why: '<code>order.add(n)</code> comes after the loop over neighbours, so a node “finishes” only when everything reachable from it has finished.' },
      { q: 'Which node finished <b>first</b> in the lesson?', o: ['A', 'F', 'D', 'E'], a: 2,
        why: 'DFS went A → B → D. D has no arrows out, so it finished first, before B and A.' },
      { q: 'Why is the finish order <b>reversed</b> at the end?', o: ['To sort the nodes alphabetically', 'Because the outer loop visits nodes backwards', 'To undo the call stack', 'A node finishes after everything that must come after it, so reversed it comes before them'], a: 3,
        why: 'If u → v, then v finishes before u. Reversing puts u ahead of v, which is exactly what the arrow asks for.' },
      { q: 'During DFS you follow an arrow to a node that is still <b>on the call stack</b>. What does that mean?', o: ['The graph has a cycle, so no topological order exists', 'The node should be visited again', 'The graph is disconnected', 'You have found the shortest path'], a: 0,
        why: 'A node on the stack is an ancestor of the current node. An arrow back to it closes a loop, and tasks in a loop cannot all come “before” each other.' }
    ],
    tryit: {
      task: 'Add <b>cycle detection</b> to the lesson’s code. Use three states per node: 0 = new, 1 = on the stack, 2 = finished. Throw an exception when an arrow leads to a node in state 1. Test it with a graph where A → B, B → C and C → A.',
      hint: 'Set the state to 1 when you enter <code>dfs</code> and to 2 just before <code>order.add(n)</code>. Check the neighbour’s state before you recurse.',
      solution: [
        'Map<Character, Integer> state = new HashMap<>();',
        'List<Character> order = new ArrayList<>();',
        '',
        'void dfs(char n) {',
        '    state.put(n, 1);                          // on the stack',
        '    for (char nb : graph.get(n)) {',
        '        int s = state.getOrDefault(nb, 0);',
        '        if (s == 1) throw new IllegalStateException("cycle at " + nb);',
        '        if (s == 0) dfs(nb);',
        '    }',
        '    state.put(n, 2);                          // finished',
        '    order.add(n);',
        '}',
        '// A -> B -> C -> A: dfs(A) enters A, B, C, then sees A in state 1 -> cycle'
      ].join('\n'),
      lang: 'java'
    }
  },

  'two-pointers-window': {
    quiz: [
      { q: 'Why does the lesson shrink the window with <code>while (sum &gt; budget)</code> and not <code>if</code>?', o: ['<code>while</code> is faster than <code>if</code> in Java', 'One step may not be enough — at a[7] the left pointer had to move twice', 'To move the right pointer too', 'Because the budget changes'], a: 1,
        why: 'Adding 5 made the sum 13. Dropping one item gave 9, still over 8, so a second drop was needed.' },
      { q: 'With <code>a = {2, 2, 2, 2}</code> and a budget of 5, what does <code>longestWithin</code> return?', o: ['1', '4', '3', '2'], a: 3,
        why: 'Two items sum to 4, which fits. Three items sum to 6, which does not. So the longest run is 2.' },
      { q: 'Why does this method break if the array can hold <b>negative</b> numbers?', o: ['Java cannot add negative numbers', 'The array would need sorting first', 'Dropping an item might raise the sum, so shrinking no longer always helps', 'The window would never grow'], a: 2,
        why: 'The method relies on “a bigger window never has a smaller sum”. With negatives that is false, and the pointers can miss the best window.' },
      { q: 'At most how many pointer moves does the method make for n items?', o: ['About 2n', 'About n²', 'About n log n', 'Exactly n'], a: 0,
        why: 'Right moves n times and left can move at most n times in total, because it never goes back. In the lesson: 8 + 5 = 13 moves.' }
    ],
    tryit: {
      task: 'Write <code>int maxSumOfK(int[] a, int k)</code>, the best sum of <b>k neighbouring</b> items, using a fixed-size sliding window. Test it with <code>{3, 1, 2, 4, 1, 1, 2, 5}</code> and k = 3.',
      hint: 'Sum the first k items. Then for each next item, add it and subtract the item that leaves the window: <code>sum += a[i] - a[i - k]</code>.',
      solution: [
        'int maxSumOfK(int[] a, int k) {',
        '    int sum = 0;',
        '    for (int i = 0; i < k; i++) sum += a[i];',
        '    int best = sum;',
        '    for (int i = k; i < a.length; i++) {',
        '        sum += a[i] - a[i - k];      // slide by one',
        '        best = Math.max(best, sum);',
        '    }',
        '    return best;',
        '}',
        '// window sums: 6, 7, 7, 6, 4, 8  -> 8 (1 + 2 + 5)'
      ].join('\n'),
      lang: 'java'
    }
  },

  'greedy': {
    quiz: [
      { q: 'Which sort order makes the meeting-room greedy correct?', o: ['Earliest start first', 'Shortest meeting first', 'Earliest end first', 'Latest start first'], a: 2,
        why: 'Ending early leaves the most time for the rest. The lesson showed that earliest start books only 2 meetings instead of 3.' },
      { q: 'After booking A (1–4), why was B (3–5) skipped?', o: ['B starts at 3, before the room is free at 4', 'B is longer than A', 'B ends after D', 'B was not sorted yet'], a: 0,
        why: 'The check is <code>mt[0] &gt;= freeAt</code>. 3 is less than 4, so B would overlap A.' },
      { q: 'With coins {4, 3, 1}, how many coins does “biggest coin first” use for amount 6?', o: ['2', '4', '1', '3'], a: 3,
        why: 'It takes 4, then 1 and 1: three coins. The best answer is 3 + 3, only two coins — greedy is not optimal here.' },
      { q: 'You invent a new greedy rule. What is the best way to trust it?', o: ['Run it once on a large input', 'Prove it (for example with an exchange argument) and test it against brute force on small inputs', 'Check that it is fast', 'Make sure it sorts the input'], a: 1,
        why: 'Greedy rules often look right and are wrong. A proof, plus a brute-force comparison on many small cases, catches the bad ones.' }
    ],
    tryit: {
      task: 'Compare greedy and optimal coin change. Write <code>minCoins(coins, amt)</code> with dynamic programming, then print every amount from 1 to 20 where <code>greedyCoins</code> (from the lesson) uses more coins. Use coins {4, 3, 1}.',
      hint: '<code>best[0] = 0</code>; for each amount v, <code>best[v] = min(best[v - c] + 1)</code> over coins c ≤ v.',
      solution: [
        'int minCoins(int[] coins, int amt) {',
        '    int[] best = new int[amt + 1];',
        '    for (int v = 1; v <= amt; v++) {',
        '        best[v] = Integer.MAX_VALUE;',
        '        for (int c : coins)',
        '            if (c <= v) best[v] = Math.min(best[v], best[v - c] + 1);',
        '    }',
        '    return best[amt];',
        '}',
        '',
        'int[] coins = {4, 3, 1};',
        'for (int v = 1; v <= 20; v++)',
        '    if (greedyCoins(coins, v) > minCoins(coins, v))',
        '        System.out.println(v);     // 6, 10, 14, 18'
      ].join('\n'),
      lang: 'java'
    }
  }
});
