/* Data Structures track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'graphs': {
    quiz: [
      { q: 'In the lesson, why does <code>addEdge(0, 1)</code> set both <code>m[0][1]</code> and <code>m[1][0]</code>?',
        o: ['To make the matrix faster to read', 'Because the graph is undirected: a friendship goes both ways', 'Because Java arrays are stored by column', 'To count the edge twice in the memory total'], a: 1,
        why: 'In an undirected graph, A–B is also B–A. Storing both halves keeps the matrix symmetric, so <code>hasEdge(1, 0)</code> also returns true.' },
      { q: 'How many cells does the adjacency matrix need for V = 5 vertices, and how many of them are 1 for E = 5 undirected edges?',
        o: ['25 cells, 10 ones', '25 cells, 5 ones', '10 cells, 5 ones', '15 cells, 10 ones'], a: 0,
        why: 'A matrix always has V × V = 25 cells. Each undirected edge sets two cells, so 5 edges give 10 ones.' },
      { q: 'Which operation is faster on an adjacency <b>list</b> than on a matrix?',
        o: ['Checking whether one given edge exists', 'Listing all neighbours of a vertex with few edges', 'Changing an edge weight in place', 'Finding the number of vertices'], a: 1,
        why: '<code>neighbours(D)</code> walks only D’s 3 entries (O(degree)). The matrix must scan the whole row of V cells.' },
      { q: 'A road map has 1,000,000 junctions and each junction joins about 3 roads. Which storage fits?',
        o: ['Adjacency matrix, because edge checks are O(1)', 'Adjacency list, because the graph is sparse', 'Either: they use the same memory', 'Neither: graphs this large need a hash map of strings'], a: 1,
        why: 'A matrix would need 10¹² cells, almost all 0. An adjacency list needs about V + 2E ≈ 4 million entries.' }
    ],
    tryit: {
      task: 'Write <code>degree(int u)</code> for both stores: one version that counts the ones in row <code>u</code> of the matrix <code>m</code>, and one that uses the adjacency list <code>adj</code>. For the lesson’s graph, both must print 3 for D (vertex 3).',
      hint: 'The matrix version loops over all V columns and adds <code>m[u][v]</code>. The list version is just the size of <code>adj[u]</code>.',
      solution: [
        'int degreeMatrix(int u) {        // O(V)',
        '    int d = 0;',
        '    for (int v = 0; v < V; v++) d += m[u][v];',
        '    return d;',
        '}',
        'int degreeList(int u) {          // O(1)',
        '    return adj[u].size();',
        '}',
        '',
        'System.out.println(degreeMatrix(3));   // 3',
        'System.out.println(degreeList(3));     // 3'
      ].join('\n'),
      lang: 'java'
    }
  },

  'union-find': {
    quiz: [
      { q: 'What does <code>find(x)</code> return?',
        o: ['The number of items in x’s group', 'The root of x’s tree, which names its group', 'x’s direct parent', 'true if x has been joined to anything'], a: 1,
        why: '<code>find</code> follows parent links until <code>parent[x] == x</code>. Two items are in the same group exactly when their roots are equal.' },
      { q: 'In the lesson, <code>union(1, 3)</code> sets <code>parent[2] = 0</code>. Why not <code>parent[3] = 1</code>?',
        o: ['Because union always links the two roots, not the items themselves', 'Because 3 is larger than 1', 'Because 2 was added later', 'Because path compression changed it'], a: 0,
        why: 'Union finds the roots (0 and 2) and links one root under the other. Linking 3 directly to 1 would cut 3 off from 2’s tree.' },
      { q: 'What does path compression do during <code>find(3)</code> on the path 3 → 2 → 0?',
        o: ['Deletes node 2', 'Moves 0 under 3', 'Points 3 straight at the root 0', 'Merges the two groups'], a: 2,
        why: 'The recursive <code>parent[x] = find(parent[x])</code> rewrites every node on the path to point at the root, so the next find(3) is one hop.' },
      { q: 'After the lesson’s unions, <code>find(1) == find(7)</code> is false. What would make it true?',
        o: ['Calling find(7) again', 'Calling union(0, 4) (or any union between the two groups)', 'Setting size[0] = 8', 'Calling find(1) first'], a: 1,
        why: 'The roots are 0 and 4. Only a union between the two groups links those roots. Finds never merge groups.' }
    ],
    tryit: {
      task: 'Use the lesson’s <code>find</code> and <code>union</code> to count connected groups. Start with 6 computers (0–5) and the cables (0,1), (1,2), (3,4). Print the number of groups (expected: 3), then add cable (2,3) and print it again (expected: 2).',
      hint: 'Keep a counter that starts at n and goes down by 1 each time <code>union</code> returns true. Or count the indexes where <code>find(i) == i</code>.',
      solution: [
        'int groups = 6;',
        'int[][] cables = { {0, 1}, {1, 2}, {3, 4} };',
        'for (int[] c : cables)',
        '    if (union(c[0], c[1])) groups--;',
        'System.out.println(groups);     // 3: {0,1,2} {3,4} {5}',
        '',
        'if (union(2, 3)) groups--;',
        'System.out.println(groups);     // 2: {0,1,2,3,4} {5}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'bloom-filter': {
    quiz: [
      { q: '<code>mightContain("fox")</code> returns false. What do we know?',
        o: ['"fox" might have been added', '"fox" was definitely never added', 'The filter is full', 'A hash collision happened'], a: 1,
        why: 'If "fox" had been added, both of its bits would be 1. One of them (bit 15) is 0, so it was never added. A Bloom filter has no false negatives.' },
      { q: '<code>mightContain("yak")</code> returns true, but "yak" was never added. Why?',
        o: ['Its two bits were already set by "dog" and "cat"', 'The hash function is broken', 'The filter stores "yak" by mistake', 'Java’s hashCode is random'], a: 0,
        why: 'Bits 3 and 6 were set by other words. The filter cannot tell who set a bit, so it answers “maybe”: a false positive.' },
      { q: 'Why can you not delete a word by setting its bits back to 0?',
        o: ['Bits can only change once', 'Other words may share those bits, so they would start to look absent', 'Java booleans cannot be set to false', 'It would make the filter larger'], a: 1,
        why: 'Clearing bit 6 for "cat" would also break any other word that uses bit 6, creating false negatives. Counting Bloom filters solve this with small counters.' },
      { q: 'With 6 of the 16 bits set and k = 2, about how often does a word that was never added pass the check?',
        o: ['About 2%', 'About 14%', 'About 38%', 'Never'], a: 1,
        why: 'Each of its 2 slots lands on a set bit with chance 6/16, so both do with chance (6/16)² ≈ 0.14.' }
    ],
    tryit: {
      task: 'Write <code>double fpRate(int setBits, int m, int k)</code> that returns <code>(setBits / m)^k</code>. Check the lesson’s value with <code>fpRate(6, 16, 2)</code> (about 0.14). Then add a third hash and see how the rate changes for the same bits: <code>fpRate(6, 16, 3)</code>.',
      hint: 'Use <code>Math.pow((double) setBits / m, k)</code>. Remember the cast: <code>6 / 16</code> in integer maths is 0.',
      solution: [
        'double fpRate(int setBits, int m, int k) {',
        '    return Math.pow((double) setBits / m, k);',
        '}',
        '',
        'System.out.println(fpRate(6, 16, 2));   // 0.140625',
        'System.out.println(fpRate(6, 16, 3));   // 0.052734375',
        '// careful: a third hash also sets more bits per word,',
        '// so in a real filter setBits would grow too'
      ].join('\n'),
      lang: 'java'
    }
  },

  'skip-list': {
    quiz: [
      { q: 'Where does <code>contains(key)</code> start its search?',
        o: ['At the first node of level 0', 'At the head, on the top level', 'At the middle node', 'At the last node of the top level'], a: 1,
        why: 'It starts at the head on the highest level, moves right while the next key is smaller, and drops one level when it cannot move right.' },
      { q: 'In the lesson, how many nodes did <code>contains(38)</code> visit, compared with walking level 0?',
        o: ['3 instead of 7', '7 instead of 8', '1 instead of 7', '5 instead of 7'], a: 0,
        why: 'The path was 19 (level 2) → 31 (level 1) → 38 (level 0). Walking level 0 from the start passes 3, 7, 12, 19, 25, 31 and then 38: 7 nodes.' },
      { q: 'How is a new node’s height chosen?',
        o: ['It equals the number of nodes divided by 2', 'It is always the top level', 'At random, like flipping a coin until tails', 'By rebalancing the list after each insert'], a: 2,
        why: 'Random heights keep about half the nodes on each level above the one below, with no rebalancing. That gives O(log n) expected search.' },
      { q: 'What does <code>prev[lv]</code> hold during <code>insert(22, 2)</code>?',
        o: ['The new node', 'The last node with a key smaller than 22 on level lv', 'The first node with a key larger than 22', 'The head node only'], a: 1,
        why: 'The search records where it stopped on each level: node 19 on all three levels. The new node is spliced in right after prev[lv].' }
    ],
    tryit: {
      task: 'Using the lesson’s <code>search</code> method, write <code>List&lt;Integer&gt; range(int lo, int hi)</code> that returns every key with lo ≤ key ≤ hi in sorted order. For keys 3 7 12 19 22 25 31 38 44, <code>range(20, 40)</code> should return [22, 25, 31, 38].',
      hint: 'Like <code>contains</code>, <code>search(lo)[0].next[0]</code> is the first node with key ≥ lo. From there, walk level 0 while the key is ≤ hi.',
      solution: [
        'List<Integer> range(int lo, int hi) {',
        '    Node x = search(lo)[0].next[0];   // first key >= lo',
        '    List<Integer> out = new ArrayList<>();',
        '    for (; x != null && x.key <= hi; x = x.next[0])',
        '        out.add(x.key);',
        '    return out;                    // O(log n + results)',
        '}',
        '',
        'System.out.println(range(20, 40));   // [22, 25, 31, 38]'
      ].join('\n'),
      lang: 'java'
    }
  }
});
