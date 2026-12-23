/* Data Structures track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'array': {
    quiz: [
      { q: 'An <code>int</code> array starts at address 1000 and each int takes 4 bytes. Where is <code>arr[3]</code>?',
        o: ['1003', '1012', '1016', '1004'], a: 1,
        why: 'Address = start + index × size = 1000 + 3 × 4 = 1012. This direct calculation is why access by index is O(1).' },
      { q: 'In the lesson, inserting 5 at index 2 of [7, 3, 9, 4, 6] needed how many shifts?',
        o: ['1', '2', '3', '5'], a: 2,
        why: 'The elements at indexes 4, 3 and 2 (6, 4, 9) each move one slot right, starting from the end: 3 shifts.' },
      { q: 'Why does the shifting loop run from the <b>end</b> (<code>i = size</code>) down to the insert point?',
        o: ['It is faster for the CPU cache', 'Going left to right would overwrite values before they are copied', 'Java requires loops to count down', 'To keep the size variable correct'], a: 1,
        why: 'Copying <code>arr[i] = arr[i - 1]</code> from the right end keeps every value safe. From the left, arr[3] would be overwritten by arr[2] before arr[3] was moved.' },
      { q: 'Which operation is O(1) on an array?',
        o: ['Insert at index 0', 'Read <code>arr[i]</code>', 'Remove from the middle', 'Find a value in an unsorted array'], a: 1,
        why: 'Reading by index is one address calculation. Inserting or removing at the front or middle shifts up to n elements, and an unsorted search checks every element.' }
    ],
    tryit: {
      task: 'Write <code>int remove(int[] arr, int size, int idx)</code> that deletes the element at <code>idx</code> by shifting the later elements left, and returns the new size. For [7, 3, 5, 9, 4, 6] (size 6), <code>remove(arr, 6, 2)</code> should leave 7 3 9 4 6 and return 5.',
      hint: 'This is the insert loop in reverse: go left to right, copying <code>arr[i] = arr[i + 1]</code> from <code>idx</code> up to <code>size - 2</code>.',
      solution: [
        'int remove(int[] arr, int size, int idx) {',
        '    for (int i = idx; i < size - 1; i++)',
        '        arr[i] = arr[i + 1];          // shift left',
        '    return size - 1;                  // O(n) shifts',
        '}',
        '',
        'int[] arr = {7, 3, 5, 9, 4, 6, 0};',
        'int size = remove(arr, 6, 2);',
        '// arr[0..size) = 7 3 9 4 6, size = 5'
      ].join('\n'),
      lang: 'java'
    }
  },

  'stack': {
    quiz: [
      { q: 'After <code>push("A")</code>, <code>push("B")</code>, <code>push("C")</code>, what does <code>pop()</code> return?',
        o: ['A', 'B', 'C', 'null'], a: 2,
        why: 'A stack is LIFO: the last item pushed (C) is the first one out.' },
      { q: 'What is the difference between <code>peek()</code> and <code>pop()</code>?',
        o: ['peek() removes the bottom item', 'peek() reads the top item and leaves it; pop() reads and removes it', 'They are the same', 'pop() only works after peek()'], a: 1,
        why: 'In the lesson, peek() returned C and C stayed on the stack. pop() then returned C and removed it.' },
      { q: 'Which task naturally uses a stack?',
        o: ['Serving customers in arrival order', 'Undo in a text editor', 'Sending print jobs in order', 'Round-robin scheduling'], a: 1,
        why: 'Undo reverses the most recent action first, which is exactly LIFO. The other tasks are first-come, first-served, which is a queue.' },
      { q: 'Why does the lesson use <code>ArrayDeque</code> instead of the old <code>Stack</code> class?',
        o: ['ArrayDeque is sorted', 'ArrayDeque is the recommended, faster stack in modern Java; Stack is an old synchronised class', 'Stack cannot hold Strings', 'ArrayDeque allows null values'], a: 1,
        why: '<code>java.util.Stack</code> extends Vector and locks on every call. The Java docs recommend <code>Deque</code> (for example ArrayDeque) for stacks.' }
    ],
    tryit: {
      task: 'Write <code>boolean balanced(String s)</code> that checks whether the brackets ( ) [ ] { } in <code>s</code> are correctly matched. <code>"{[()]}"</code> → true, <code>"([)]"</code> → false, <code>"(("</code> → false.',
      hint: 'Push every opening bracket. On a closing bracket, the stack must not be empty and <code>pop()</code> must return the matching opener. At the end, the stack must be empty.',
      solution: [
        'boolean balanced(String s) {',
        '    Deque<Character> st = new ArrayDeque<>();',
        '    for (char c : s.toCharArray()) {',
        '        if ("([{".indexOf(c) >= 0) st.push(c);',
        '        else if (")]}".indexOf(c) >= 0) {',
        '            if (st.isEmpty()) return false;',
        '            char open = st.pop();',
        '            if ("([{".indexOf(open) != ")]}".indexOf(c)) return false;',
        '        }',
        '    }',
        '    return st.isEmpty();',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'queue': {
    quiz: [
      { q: 'After <code>offer("A")</code>, <code>offer("B")</code>, <code>offer("C")</code>, what does <code>poll()</code> return?',
        o: ['A', 'B', 'C', 'null'], a: 0,
        why: 'A queue is FIFO: A arrived first, so A leaves first.' },
      { q: 'In the lesson, D is offered after A has left. Where does D go?',
        o: ['To the front, because there is space', 'To the rear, behind C', 'Into A’s old slot', 'Between B and C'], a: 1,
        why: 'New items always join at the rear. The order B, C, D is kept, so the next poll() returns B.' },
      { q: 'Which pair of <code>Queue</code> methods returns a special value instead of throwing when it fails?',
        o: ['add() and remove()', 'offer() and poll()', 'push() and pop()', 'put() and get()'], a: 1,
        why: '<code>offer</code> returns false when a bounded queue is full, and <code>poll</code> returns null when the queue is empty. <code>add</code> and <code>remove</code> throw instead.' },
      { q: 'Which task naturally uses a queue?',
        o: ['Checking matched brackets', 'Reversing a word', 'Breadth-first search, visiting nodes in the order they were found', 'Undo history'], a: 2,
        why: 'BFS must process nodes in the order they are discovered, which is FIFO. The other three need LIFO, which is a stack.' }
    ],
    tryit: {
      task: 'Simulate a printer queue. Jobs "a.pdf", "b.pdf" and "c.pdf" arrive, then the printer prints one job, then "d.pdf" arrives, then it prints until the queue is empty. Print each job as it is printed. Expected order: a.pdf, b.pdf, c.pdf, d.pdf.',
      hint: 'Use <code>Queue&lt;String&gt; q = new ArrayDeque&lt;&gt;()</code>. Print with <code>q.poll()</code>, and loop <code>while (!q.isEmpty())</code> at the end.',
      solution: [
        'Queue<String> q = new ArrayDeque<>();',
        'q.offer("a.pdf"); q.offer("b.pdf"); q.offer("c.pdf");',
        'System.out.println(q.poll());      // a.pdf',
        'q.offer("d.pdf");',
        'while (!q.isEmpty())',
        '    System.out.println(q.poll());  // b.pdf, c.pdf, d.pdf'
      ].join('\n'),
      lang: 'java'
    }
  },

  'linked-list': {
    quiz: [
      { q: 'Why is reading the 3rd element of a linked list O(n) and not O(1)?',
        o: ['Nodes are sorted', 'Nodes can be anywhere in memory, so you must follow next pointers from head', 'Java checks every value first', 'The list stores its size at the end'], a: 1,
        why: 'There is no address formula like an array’s. The only way to reach a node is to walk the chain one hop at a time.' },
      { q: 'To insert node n after node p, which order of pointer changes is correct?',
        o: ['p.next = n; then n.next = p.next;', 'n.next = p.next; then p.next = n;', 'n.next = p; then p.next = n;', 'Either order works'], a: 1,
        why: 'Set the new node’s next first. If you change p.next first, the link to the rest of the list (node 5 in the lesson) is lost.' },
      { q: 'In the lesson, inserting 7 after 8 needed how many existing elements to move in memory?',
        o: ['0', '1', '2', 'All of them'], a: 0,
        why: 'Only two pointers change. No node moves, which is the big advantage over an array insert.' },
      { q: 'What does the walk <code>while (cur != null) cur = cur.next;</code> do on the list 3 → 8 → 5?',
        o: ['Stops at 5', 'Visits every node and ends with cur == null', 'Loops forever', 'Skips every other node'], a: 1,
        why: 'Each step moves to the next node. After 5, <code>cur.next</code> is null, so cur becomes null and the loop ends.' }
    ],
    tryit: {
      task: 'Using the lesson’s <code>Node</code> class, write <code>Node reverse(Node head)</code> that reverses the list in place and returns the new head. 3 → 8 → 7 → 5 should become 5 → 7 → 8 → 3.',
      hint: 'Keep three pointers: <code>prev</code> (starts null), <code>cur</code> (starts at head) and <code>next</code>. In each step, save cur.next, point cur.next at prev, then move prev and cur one step forward.',
      solution: [
        'Node reverse(Node head) {',
        '    Node prev = null, cur = head;',
        '    while (cur != null) {',
        '        Node next = cur.next;   // save the rest',
        '        cur.next = prev;        // turn the arrow round',
        '        prev = cur;',
        '        cur = next;',
        '    }',
        '    return prev;                // the old tail',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'bst': {
    quiz: [
      { q: 'Inserting 50, 30, 70, 20, 40, 60 in that order: where does 40 end up?',
        o: ['Left child of 50', 'Right child of 30', 'Left child of 70', 'Right child of 20'], a: 1,
        why: '40 &lt; 50 goes left to 30; 40 &gt; 30 goes right. The right child of 30 is empty, so 40 goes there.' },
      { q: 'How many comparisons did <code>has(40)</code> need in the lesson’s tree?',
        o: ['1', '2', '3', '6'], a: 2,
        why: '40 vs 50 (go left), 40 vs 30 (go right), 40 vs 40 (found): 3 comparisons. Nodes 70, 20 and 60 are never visited.' },
      { q: 'What happens if you insert 10, 20, 30, 40, 50 in that order into an empty BST?',
        o: ['A perfectly balanced tree', 'A tree that is one long chain to the right, so search becomes O(n)', 'An error, because keys must be random', 'The root changes to 30 automatically'], a: 1,
        why: 'Each key is larger than all before it, so it always goes right. A plain BST never rebalances; AVL and red-black trees fix this.' },
      { q: 'Which traversal of a BST returns the keys in sorted order?',
        o: ['Pre-order (node, left, right)', 'Level order', 'In-order (left, node, right)', 'Post-order (left, right, node)'], a: 2,
        why: 'Everything in the left subtree is smaller and everything in the right is larger, so left → node → right visits keys from smallest to largest.' }
    ],
    tryit: {
      task: 'Using the lesson’s <code>Node</code> (with <code>val</code>, <code>left</code>, <code>right</code>), write <code>int min(Node r)</code> that returns the smallest key, and <code>int height(Node r)</code> that returns the number of levels (empty tree = 0). For the lesson’s tree: min = 20, height = 3.',
      hint: 'The smallest key is the leftmost node: keep going left until <code>left == null</code>. Height is 1 + the larger height of the two subtrees.',
      solution: [
        'int min(Node r) {',
        '    while (r.left != null) r = r.left;',
        '    return r.val;                       // 20',
        '}',
        'int height(Node r) {',
        '    if (r == null) return 0;',
        '    return 1 + Math.max(height(r.left), height(r.right));   // 3',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'hash-map': {
    quiz: [
      { q: 'In the lesson, <code>"cat".hashCode()</code> is 98262 and there are 8 buckets. Which bucket does "cat" go to?',
        o: ['2', '6', '8', '98'], a: 1,
        why: '98262 % 8 = 6 (98262 = 8 × 12282 + 6). The map jumps straight to bucket 6.' },
      { q: '"dog" and "owl" both land in bucket 4. What does the map do?',
        o: ['Overwrites dog with owl', 'Throws an exception', 'Keeps both in a small chain in bucket 4', 'Moves owl to bucket 5'], a: 2,
        why: 'This is a collision. Java’s HashMap keeps both entries in that bucket (a linked list, or a small tree if the chain gets long).' },
      { q: 'How does <code>get("owl")</code> find the right entry inside bucket 4?',
        o: ['It returns the first entry in the bucket', 'It compares the keys along the chain with equals() until one matches', 'It compares the values', 'It rehashes the whole map'], a: 1,
        why: 'The hash only picks the bucket. Inside, the map compares keys: dog ✗, owl ✓, and returns 9.' },
      { q: 'Why is HashMap lookup “O(1) on average” and not always O(1)?',
        o: ['Because hashCode() is slow', 'Because many keys in one bucket mean a longer walk along the chain', 'Because the map is sorted', 'Because Java checks every bucket'], a: 1,
        why: 'With a good hash and resizing, chains stay very short. If many keys collide, the walk along one chain grows.' }
    ],
    tryit: {
      task: 'Write <code>Map&lt;String, Integer&gt; countWords(String[] words)</code> that counts how often each word appears. For {"cat", "dog", "cat", "owl", "cat"} it should give cat=3, dog=1, owl=1.',
      hint: 'For each word, read the current count with <code>getOrDefault(w, 0)</code> and put back count + 1. Or use <code>merge(w, 1, Integer::sum)</code>.',
      solution: [
        'Map<String, Integer> countWords(String[] words) {',
        '    Map<String, Integer> m = new HashMap<>();',
        '    for (String w : words)',
        '        m.put(w, m.getOrDefault(w, 0) + 1);   // O(1) each',
        '    return m;',
        '}',
        '',
        'countWords(new String[] {"cat", "dog", "cat", "owl", "cat"});',
        '// {cat=3, dog=1, owl=1}'
      ].join('\n'),
      lang: 'java'
    }
  }
});
