/* Data Structures track — "Go deeper" notes for every lesson (core + advanced). */
window.LL_DEEPER = {
  'array': {
    facts: [
      ['Access by index', '<b>O(1)</b> — address = base + i × element size'],
      ['Search', 'O(n) unsorted · O(log n) sorted (binary search)'],
      ['Insert / delete in middle', '<b>O(n)</b> — later elements must shift'],
      ['Append (<code>ArrayList</code>)', 'Amortized O(1); a full array is copied into one ~1.5× larger'],
      ['Space', 'O(n), one contiguous block — very cache-friendly']
    ],
    pitfalls: [
      'Off-by-one errors: valid indexes are <code>0</code> to <code>length - 1</code>; anything else throws <code>ArrayIndexOutOfBoundsException</code>.',
      'Java arrays have a <b>fixed</b> length; use <code>ArrayList</code> when the size changes.',
      'Calling <code>list.remove(0)</code> or <code>add(0, x)</code> in a loop is O(n²) because every call shifts the rest.',
      '<code>a == b</code> compares references; use <code>Arrays.equals(a, b)</code> to compare contents.'
    ],
    uses: [
      'Image and audio buffers, matrices and numeric code where cache locality matters.',
      'Backing storage for <code>ArrayList</code>, <code>ArrayDeque</code>, binary heaps and hash tables.',
      'Lookup tables indexed by a small integer (e.g. counts per character).'
    ],
    interview: [
      { q: 'Why is array access O(1)?', a: 'Elements are the same size and stored contiguously, so the address of <code>a[i]</code> is computed directly as base + i × size — no traversal.' },
      { q: 'Why is appending to an <code>ArrayList</code> amortized O(1)?', a: 'When full, it grows by a constant factor (~1.5× in Java), so copies happen rarely; the total copy cost over n appends is O(n), i.e. O(1) per append on average.' },
      { q: 'When would you pick a linked list over an array?', a: 'When you do many inserts/removals at positions you already hold a reference to and rarely need random access; otherwise arrays usually win thanks to cache locality.' }
    ]
  },

  'stack': {
    facts: [
      ['push / pop / peek', '<b>O(1)</b>'],
      ['Search', 'O(n)'],
      ['Order', 'LIFO — last in, first out'],
      ['Java choice', '<code>ArrayDeque</code> (the legacy <code>Stack</code> class is synchronized and extends <code>Vector</code>)']
    ],
    pitfalls: [
      'Popping an empty stack: <code>ArrayDeque.pop()</code> throws <code>NoSuchElementException</code>; check <code>isEmpty()</code> or use <code>pollFirst()</code>.',
      'Deep recursion uses the call stack and can throw <code>StackOverflowError</code>; convert to an explicit stack.',
      '<code>ArrayDeque</code> does not accept <code>null</code> elements.'
    ],
    uses: [
      'The program call stack (return addresses and local variables).',
      'Undo history, browser back button.',
      'Parsing: matching brackets, evaluating expressions, iterative DFS.'
    ],
    interview: [
      { q: 'How do you check balanced brackets?', a: 'Push each opening bracket; on a closing bracket, pop and check it matches. The string is balanced if every pop matches and the stack ends empty — O(n).' },
      { q: 'How do you build a queue from two stacks?', a: 'Push to an "in" stack; to dequeue, if the "out" stack is empty, move everything from "in" to "out", then pop "out". Each element moves at most once, so operations are amortized O(1).' },
      { q: 'How do you support <code>getMin()</code> in O(1)?', a: 'Keep a second stack holding the minimum so far at each level; push/pop it together with the main stack.' }
    ]
  },

  'queue': {
    facts: [
      ['offer / poll / peek', '<b>O(1)</b> with <code>ArrayDeque</code> or a linked list'],
      ['Order', 'FIFO — first in, first out'],
      ['Array implementation', 'Circular buffer: front and rear indexes wrap around with <code>% capacity</code>'],
      ['Thread-safe variant', '<code>BlockingQueue</code> (e.g. <code>ArrayBlockingQueue</code>)']
    ],
    pitfalls: [
      '<code>poll()</code>/<code>peek()</code> return <code>null</code> on an empty queue while <code>remove()</code>/<code>element()</code> throw — pick deliberately.',
      'Using <code>ArrayList.remove(0)</code> as a dequeue is O(n) per call.',
      'An unbounded queue between a fast producer and a slow consumer grows until memory runs out; bound it for back-pressure.'
    ],
    uses: [
      'Breadth-first search and level-order tree traversal.',
      'Task and job scheduling, print spoolers, request buffers.',
      'Message queues between services (Kafka, RabbitMQ, SQS).'
    ],
    interview: [
      { q: 'In a circular-array queue, how do you tell full from empty?', a: 'Both can have front == rear, so keep a separate <code>size</code> counter (or leave one slot permanently empty).' },
      { q: 'Why does BFS use a queue?', a: 'FIFO order processes nodes in order of discovery, so every node at distance d is visited before any at distance d+1 — giving shortest paths in unweighted graphs.' }
    ]
  },

  'linked-list': {
    facts: [
      ['Access i-th element', '<b>O(n)</b> — walk from the head'],
      ['Insert / delete at a known node', '<b>O(1)</b> — rewire pointers'],
      ['Insert at head', 'O(1)'],
      ['Space', 'O(n) plus one pointer per node (two if doubly linked)'],
      ['Java <code>LinkedList</code>', 'Doubly linked: O(1) at both ends, <code>get(i)</code> is O(n)']
    ],
    pitfalls: [
      'Rewiring in the wrong order (setting <code>p.next = n</code> before <code>n.next = p.next</code>) loses the rest of the list.',
      'Forgetting the <code>null</code> check at the tail causes <code>NullPointerException</code>.',
      'Calling <code>get(i)</code> inside a loop is O(n²); iterate instead.',
      'Nodes are scattered in memory, so traversal is cache-unfriendly and often slower than an array in practice.'
    ],
    uses: [
      'LRU caches (hash map + doubly linked list), as in <code>LinkedHashMap</code>.',
      'Adjacency lists for graphs and hash-table bucket chains.',
      'Free lists in memory allocators.'
    ],
    interview: [
      { q: 'How do you reverse a singly linked list?', a: 'Walk with three pointers (<code>prev</code>, <code>cur</code>, <code>next</code>), pointing each <code>cur.next</code> back to <code>prev</code> — O(n) time, O(1) space.' },
      { q: 'How do you detect a cycle?', a: 'Floyd’s tortoise and hare: move one pointer 1 step and another 2 steps; they meet if and only if there is a cycle. O(n) time, O(1) space.' },
      { q: 'How do you find the middle node in one pass?', a: 'Advance a slow pointer by 1 and a fast pointer by 2; when fast reaches the end, slow is at the middle.' }
    ]
  },

  'bst': {
    facts: [
      ['Search / insert / delete', '<b>O(h)</b>: O(log n) if balanced, O(n) worst case'],
      ['In-order traversal', 'Visits keys in sorted order, O(n)'],
      ['Min / max', 'Leftmost / rightmost node, O(h)'],
      ['Java', '<code>TreeMap</code>/<code>TreeSet</code> are red-black trees: guaranteed O(log n)']
    ],
    pitfalls: [
      'Inserting already-sorted keys produces a degenerate, list-shaped tree with O(n) operations.',
      'Validating a BST by comparing each node only with its children is wrong; every node must lie within (min, max) bounds inherited from its ancestors.',
      'Deleting a node with two children: replace it with its in-order successor (or predecessor), then delete that node.',
      'Decide up front how duplicates are handled (reject, count, or always go one side).'
    ],
    uses: [
      'Ordered maps and sets with range queries (<code>floorKey</code>, <code>ceilingKey</code>, <code>subMap</code>).',
      'Database and filesystem indexes use the generalized form, B-trees / B+ trees.',
      'Event schedulers and leaderboards that need sorted order plus fast updates.'
    ],
    interview: [
      { q: 'How do you check if a binary tree is a valid BST?', a: 'Recurse with an allowed (low, high) range: the left child gets (low, node.val), the right gets (node.val, high). Alternatively, an in-order traversal must be strictly increasing.' },
      { q: 'How do you find the k-th smallest key?', a: 'Do an in-order traversal and stop at the k-th visited node — O(h + k). Storing subtree sizes makes it O(h).' }
    ]
  },

  'hash-map': {
    facts: [
      ['get / put / remove', '<b>O(1) average</b>; worst case O(n), or O(log n) once Java 8+ turns a long bucket into a tree'],
      ['Resize', 'When size > capacity × load factor (0.75 by default), the table doubles and entries are rehashed — amortized O(1)'],
      ['Bucket index (Java)', '<code>(n - 1) &amp; (h ^ (h &gt;&gt;&gt; 16))</code> with power-of-two capacity'],
      ['Order', '<code>HashMap</code> iteration order is unspecified; use <code>LinkedHashMap</code> or <code>TreeMap</code> for order']
    ],
    pitfalls: [
      'Overriding <code>equals</code> without <code>hashCode</code> (or vice versa) breaks lookups — equal keys must have equal hash codes.',
      'Mutating a key after inserting it changes its hash, so the entry can no longer be found.',
      '<code>HashMap</code> is not thread-safe; use <code>ConcurrentHashMap</code> for concurrent access.',
      'Poor hash functions (or adversarial keys) cluster entries into few buckets and degrade performance.'
    ],
    uses: [
      'Caches, memoization and in-memory indexes.',
      'Counting frequencies and removing duplicates (<code>HashSet</code> is a <code>HashMap</code> underneath).',
      'Symbol tables in compilers; hash joins in databases.'
    ],
    interview: [
      { q: 'How are collisions handled?', a: 'Separate chaining stores colliding entries in a per-bucket list (Java’s approach, switching to a red-black tree beyond 8 entries); open addressing probes for another free slot in the array instead.' },
      { q: 'What is the <code>equals</code>/<code>hashCode</code> contract?', a: 'If <code>a.equals(b)</code> then <code>a.hashCode() == b.hashCode()</code>. The reverse need not hold — unequal keys may collide.' },
      { q: 'Why does Java use a power-of-two capacity?', a: 'The bucket index becomes a cheap bit mask, <code>hash &amp; (n - 1)</code>; Java also XORs in the high bits so they influence the index.' }
    ]
  },

  'heap': {
    facts: [
      ['peek (min)', '<b>O(1)</b> — always <code>a[0]</code>'],
      ['insert / extractMin', '<b>O(log n)</b> — one sift along a root-to-leaf path'],
      ['Build from n items', '<b>O(n)</b> with bottom-up heapify'],
      ['Search for an arbitrary value', 'O(n) — a heap is only partially ordered'],
      ['Java', '<code>PriorityQueue</code> is an array-backed binary min-heap']
    ],
    pitfalls: [
      'Iterating or printing a <code>PriorityQueue</code> does <b>not</b> give sorted order; only repeated <code>poll()</code> does.',
      'Changing an element’s priority while it is in the heap does not re-sift it; remove and re-insert it instead.',
      'The comparator <code>(a, b) -&gt; a - b</code> can overflow; use <code>Integer.compare</code>. For a max-heap use <code>Collections.reverseOrder()</code>.',
      '<code>PriorityQueue.remove(Object)</code> and <code>contains</code> are O(n).'
    ],
    uses: [
      'Dijkstra’s and Prim’s algorithms, A* search.',
      'Schedulers and timers: always run the earliest deadline next.',
      'Top-k of a stream (size-k heap), merging k sorted lists, running median with two heaps.',
      'Heapsort: O(n log n) time, O(1) extra space.'
    ],
    interview: [
      { q: 'Why is building a heap O(n) and not O(n log n)?', a: 'Bottom-up heapify sifts down from the last parent to the root; about half the nodes are leaves (no work) and only a few nodes are near the top, so the total work sums to O(n).' },
      { q: 'How do you find the k largest items in a stream of n?', a: 'Keep a <b>min</b>-heap of size k; for each item larger than the heap’s min, replace the min. That is O(n log k) time and O(k) space.' },
      { q: 'Why store a heap in an array instead of nodes with pointers?', a: 'A heap is a complete tree, so there are no gaps: index math (2i+1, 2i+2, (i-1)/2) replaces pointers, saving memory and improving cache locality.' }
    ]
  },

  'avl': {
    facts: [
      ['Search / insert / delete', '<b>O(log n)</b> worst case'],
      ['Height bound', 'About 1.44 · log₂ n at most'],
      ['Rotation cost', 'O(1) — a constant number of pointer changes'],
      ['Rebalancing work', 'Insert: at most one single or double rotation · Delete: may rotate at every level, O(log n)'],
      ['Extra space', 'A height (or balance factor) per node']
    ],
    pitfalls: [
      'Using a single rotation on a zig-zag (L-R or R-L) case just produces the mirror zig-zag; it needs a double rotation.',
      'Forgetting to update heights after a rotation, or updating the new parent before its child (<code>update(x)</code> must run before <code>update(y)</code>).',
      'Mixing balance-factor sign conventions (left − right vs right − left) between helpers.',
      'After a delete, stopping at the first fix: ancestors further up may still need rebalancing.'
    ],
    uses: [
      'Read-heavy ordered indexes, where stricter balance gives shorter search paths.',
      'Ordered sets/maps in some libraries and in-memory databases.',
      'Foundation for understanding red-black trees (Java <code>TreeMap</code>, Linux scheduler), which balance more loosely.'
    ],
    interview: [
      { q: 'What are the four imbalance cases and their fixes?', a: 'L-L: rotate right. R-R: rotate left. L-R: rotate the left child left, then the node right. R-L: rotate the right child right, then the node left.' },
      { q: 'AVL vs red-black tree?', a: 'AVL is more strictly balanced, so lookups are slightly faster; red-black trees do fewer rotations on insert/delete, so they are often preferred for write-heavy use.' },
      { q: 'Why does a rotation keep the BST property?', a: 'It only moves the middle subtree between the two rotated nodes, and the in-order sequence of all keys is unchanged.' }
    ]
  },

  'trie': {
    facts: [
      ['insert / search / startsWith', '<b>O(L)</b>, L = length of the word or prefix'],
      ['Autocomplete', 'O(L + size of the subtree under the prefix)'],
      ['Space', 'Up to one node per stored character; with a 26-slot array, each node holds 26 references'],
      ['Ordering', 'A depth-first walk in a→z order lists words alphabetically']
    ],
    pitfalls: [
      'Forgetting the <code>end</code> flag: then "car" looks like a word just because "card" was inserted.',
      'Assuming lowercase a–z: <code>ch - \'a\'</code> goes out of bounds for uppercase, digits or Unicode; normalize or use a <code>HashMap</code> of children.',
      'Memory blow-up from mostly-empty 26-slot arrays; compressed (radix) tries or map-based children help.'
    ],
    uses: [
      'Autocomplete / type-ahead and spell checking.',
      'IP routing: longest-prefix match with binary or radix tries.',
      'Word games and grid word search (prune a DFS as soon as no word has that prefix).'
    ],
    interview: [
      { q: 'Trie vs <code>HashSet</code> of words?', a: 'A hash set answers exact lookups in O(L) average but cannot efficiently answer “all words starting with p”; a trie does prefix queries and sorted iteration naturally, at the cost of more memory.' },
      { q: 'How do you delete a word from a trie?', a: 'Walk to its last node and clear <code>end</code>; then, going back up, remove nodes that have no children and are not the end of another word.' }
    ]
  }
};
