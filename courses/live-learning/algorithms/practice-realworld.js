/* Algorithms track — "Check yourself" quizzes and "Try it" tasks for the Real-world lessons (realworld.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hash-dedupe': {
    quiz: [
      {
        q: 'In the lesson, <code>dedupeSlow()</code> handles the 6 scans <code>[41, 17, 41, 88, 17, 63]</code>. How many compares does <code>out.contains()</code> make in total?',
        o: ['6', '9', '15', '36'],
        a: 1,
        why: 'Each call walks <code>out</code> until it finds the id or reaches the end: 0 + 1 + 1 + 2 + 2 + 3 = 9.'
      },
      {
        q: 'The nightly job took about 19 minutes for 1.5 M scans and about 75 minutes for 3 M scans. What does that tell you?',
        o: [
          'The database got slower in December',
          'Doubling n roughly quadruples the time, which points to an O(n²) algorithm',
          'The job is O(n log n), because the time grew a little more than 2×',
          'Nothing: run times are random'
        ],
        a: 1,
        why: 'For O(n²) work, 2× the input gives (2)² = 4× the time. 19 → 75 minutes is that pattern, and the nested <code>contains()</code> scan is the cause.'
      },
      {
        q: 'With <code>hash(id) = id % 8</code>, both 41 and 17 land in bucket 1. What does the hash set do?',
        o: [
          'It throws an exception because two keys collide',
          'It overwrites 41 with 17',
          'It keeps both in a short chain in bucket 1 and compares only within that bucket',
          'It moves 17 to the next empty array in memory and forgets the bucket'
        ],
        a: 2,
        why: 'A collision is normal. The bucket holds a small chain of keys; a lookup hashes to the bucket and compares only the few keys inside it.'
      },
      {
        q: 'What is the main price of switching the dedupe from a list scan to a <code>HashSet</code>?',
        o: [
          'The output order becomes random',
          'Extra memory for the set — about 150 MB for 3 M ids in the lesson',
          'Some duplicates are no longer found',
          'The job becomes O(n²) for small inputs'
        ],
        a: 1,
        why: 'The set stores every distinct id, so time drops from O(n²) to O(n) but memory grows by O(n). <code>out</code> is still a list, so the order is kept.'
      }
    ],
    tryit: {
      task: 'Parcelo also wants to know <b>which</b> parcels were scanned more than once. Write <code>List&lt;Integer&gt; repeated(int[] scans)</code> that returns each repeated id once, in the order its <b>second</b> scan appears. For <code>[41, 17, 41, 88, 17, 63, 41]</code> it should return <code>[41, 17]</code>. Use O(n) time.',
      hint: 'Use two sets: <code>seen</code> for ids met at least once, and <code>reported</code> for ids already added to the answer. <code>seen.add(id)</code> returns false when the id was there before.',
      solution: [
        'List<Integer> repeated(int[] scans) {',
        '    Set<Integer> seen = new HashSet<>();',
        '    Set<Integer> reported = new HashSet<>();',
        '    List<Integer> out = new ArrayList<>();',
        '    for (int id : scans) {',
        '        if (!seen.add(id) && reported.add(id))',
        '            out.add(id);   // second scan, first report',
        '    }',
        '    return out;   // [41, 17]',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'top-k-heap': {
    quiz: [
      {
        q: 'Why does the lesson use a <b>min</b>-heap to find the k <b>largest</b> play counts?',
        o: [
          'Java has no max-heap',
          'The root is the smallest of the current top k, so one compare decides whether a new value gets in',
          'A min-heap sorts the values as they arrive',
          'A min-heap uses less memory than a max-heap'
        ],
        a: 1,
        why: 'The root is the weakest member of the top k. A new value only belongs if it beats that root; then you poll the root and add the new value in O(log k).'
      },
      {
        q: 'After 12, 45, 7, 31 and 58 are processed with k = 3, what does <code>heap.peek()</code> return?',
        o: ['7', '12', '31', '58'],
        a: 2,
        why: 'The heap holds the top 3 so far — 31, 45 and 58 — and peek returns the smallest of them, 31.'
      },
      {
        q: 'Play count 22 arrives when the root is 31. What work does the heap do?',
        o: [
          'One compare with <code>peek()</code>, then nothing',
          'It adds 22 and then polls the smallest',
          'It re-sorts all three values',
          'It replaces the largest value, 58'
        ],
        a: 0,
        why: '22 is not greater than 31, so the <code>else if</code> is false and the heap is untouched. Most values in a long stream are rejected this cheaply.'
      },
      {
        q: 'For n = 50,000,000 plays and k = 100, roughly how does the heap compare with sorting everything?',
        o: [
          'Both are about 1.28 billion steps',
          'Heap: about 0.33 billion steps at most and 100 items in memory; sort: about 1.28 billion steps and 50 M items',
          'The heap is slower because each add costs O(log n)',
          'Sorting needs less memory because it works in place'
        ],
        a: 1,
        why: 'n log₂ k ≈ 50 M × 6.6 ≈ 0.33 billion, against n log₂ n ≈ 50 M × 25.6 ≈ 1.28 billion — and the heap holds only k items.'
      }
    ],
    tryit: {
      task: 'Tunebox wants the 3 <b>least</b>-played songs (to suggest hidden gems). Change <code>topK</code> into <code>bottomK(int[] plays, int k)</code> that returns the k smallest counts in <b>ascending</b> order. For <code>[12, 45, 7, 31, 58, 22, 40, 9]</code> and k = 3 it should return <code>[7, 9, 12]</code>.',
      hint: 'Flip everything: keep a <b>max</b>-heap of size k (<code>new PriorityQueue&lt;&gt;(Collections.reverseOrder())</code>). A new value gets in only if it is <b>smaller</b> than <code>peek()</code>.',
      solution: [
        'List<Integer> bottomK(int[] plays, int k) {',
        '    var heap = new PriorityQueue<Integer>(',
        '        Collections.reverseOrder());   // max-heap',
        '    for (int p : plays) {',
        '        if (heap.size() < k) heap.add(p);',
        '        else if (p < heap.peek()) {',
        '            heap.poll();   // drop the largest',
        '            heap.add(p);',
        '        }',
        '    }',
        '    var out = new ArrayList<>(heap);',
        '    Collections.sort(out);   // [7, 9, 12]',
        '    return out;',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'lru-cache': {
    quiz: [
      {
        q: 'The cache holds A, C, B (most recent first) when D is requested. Which page is evicted?',
        o: ['A, the oldest page ever loaded', 'C', 'B, the least recently used page', 'D is not cached because the cache is full'],
        a: 2,
        why: 'LRU evicts the page whose last use is oldest. A was just used and C before it, so B is at the least-recent end.'
      },
      {
        q: 'What does <code>super(16, 0.75f, true)</code> change in the lesson’s <code>LinkedHashMap</code>?',
        o: [
          'It limits the map to 16 entries',
          'It orders entries by last access instead of by insertion, so <code>get()</code> marks a page as recent',
          'It makes the map thread-safe',
          'It sorts the keys alphabetically'
        ],
        a: 1,
        why: 'The third argument, <code>accessOrder = true</code>, moves an entry to the recent end on every get or put. The 16 and 0.75 are just the starting capacity and load factor.'
      },
      {
        q: 'With capacity 3, the 8 requests gave 3 hits. Using 2 ms per hit and 80 ms per miss, what is the average time per request?',
        o: ['41 ms', '50.75 ms', '80 ms', '30 ms'],
        a: 1,
        why: '(3 × 2 + 5 × 80) / 8 = (6 + 400) / 8 = 50.75 ms. Capacity 4 gets 4 hits: (8 + 320) / 8 = 41 ms.'
      },
      {
        q: 'Why are both <code>get</code> and <code>put</code> O(1) in an LRU cache?',
        o: [
          'Because the cache is small',
          'A hash map finds the entry, and a doubly linked list moves or removes it without searching',
          'The entries are kept in a sorted array',
          'Java caches the result of every call'
        ],
        a: 1,
        why: 'The hash map gives direct access to the list node; unlinking a node and relinking it at the front, or dropping the tail, are constant-time pointer changes.'
      }
    ],
    tryit: {
      task: 'Before buying memory, replay a request log. Write <code>double hitRate(String[] log, int cap)</code> that simulates an LRU cache of size <code>cap</code> and returns hits / requests. For <code>{"A","B","A","C","A","D","B","A"}</code> it should return 0.375 for cap = 3 and 0.5 for cap = 4.',
      hint: 'Reuse the lesson’s <code>LinkedHashMap</code> subclass with <code>accessOrder = true</code>. A request is a hit if <code>containsKey</code> is true; either way, call <code>get</code> (to mark it recent) or <code>put</code>.',
      solution: [
        'double hitRate(String[] log, int cap) {',
        '    var cache = new LinkedHashMap<String, Boolean>(16, 0.75f, true) {',
        '        protected boolean removeEldestEntry(Map.Entry<String, Boolean> e) {',
        '            return size() > cap;',
        '        }',
        '    };',
        '    int hits = 0;',
        '    for (String id : log) {',
        '        if (cache.containsKey(id)) { hits++; cache.get(id); }',
        '        else cache.put(id, true);',
        '    }',
        '    return (double) hits / log.length;',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'trie-autocomplete': {
    quiz: [
      {
        q: 'The 6 names car, card, care, cat, dog, dot have 20 letters in total. Why does the trie need only 10 nodes?',
        o: [
          'The trie drops vowels',
          'Names that start the same share the nodes for that start, like c → a for car, card, care and cat',
          'Each node stores a whole word',
          'Duplicate names are removed'
        ],
        a: 1,
        why: 'A path from the root spells a prefix, and every shared prefix is stored once. Only the letters where names branch apart need new nodes.'
      },
      {
        q: 'How many node lookups does <code>suggest()</code> make to reach the node for the prefix “car”?',
        o: ['1', '3 — one per letter of the prefix', '6 — one per name', '14'],
        a: 1,
        why: 'The loop does one <code>kids.get(ch)</code> per letter. The cost depends on the prefix length, not on how many names exist.'
      },
      {
        q: 'Why is “car” returned as a suggestion even though its node has children (d and e)?',
        o: [
          'Every node with children is a word',
          'Its node is marked <code>word = true</code> when “car” is inserted',
          'Because it is the shortest name',
          'collect() always returns the prefix itself'
        ],
        a: 1,
        why: '<code>insert()</code> sets <code>n.word = true</code> at the last letter of each name. <code>collect()</code> reports every marked node below the prefix, including the prefix node itself.'
      },
      {
        q: 'The user types “cx”. What happens?',
        o: [
          'The trie scans all names that start with c',
          '<code>kids.get(\'x\')</code> on the c node returns null, so <code>suggest()</code> returns an empty list after 2 lookups',
          'It suggests car, card, care and cat',
          'It throws a NullPointerException'
        ],
        a: 1,
        why: 'The c node exists, but it has no x child. The <code>if (n == null) return List.of();</code> line stops the search immediately.'
      }
    ],
    tryit: {
      task: 'Write the missing <code>collect(Node n, String prefix, List&lt;String&gt; out)</code> from the lesson: add every name at or below <code>n</code>, in alphabetical order. Then cap it: stop once <code>out</code> holds 5 names, so a one-letter prefix stays fast.',
      hint: 'Depth-first: if <code>n.word</code>, add <code>prefix</code>. Then visit the children in sorted key order, passing <code>prefix + ch</code>. Check the size limit before doing any work.',
      solution: [
        'static final int LIMIT = 5;',
        '',
        'void collect(Node n, String prefix, List<String> out) {',
        '    if (out.size() >= LIMIT) return;',
        '    if (n.word) out.add(prefix);',
        '    for (char ch : new TreeSet<>(n.kids.keySet())) {',
        '        collect(n.kids.get(ch), prefix + ch, out);',
        '        if (out.size() >= LIMIT) return;',
        '    }',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  }
});
