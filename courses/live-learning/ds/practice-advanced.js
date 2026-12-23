/* Data Structures track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons
 * (heap, avl, trie). Keys are the existing lesson ids in advanced.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'heap': {
    quiz: [
      { q: 'A min-heap is stored in an array. Where are the children of the node at index <code>i</code>?', o: ['At <code>i + 1</code> and <code>i + 2</code>', 'At <code>2i</code> and <code>2i + 1</code>', 'At <code>2i + 1</code> and <code>2i + 2</code>', 'At <code>(i - 1) / 2</code>'], a: 2,
        why: 'With the root at index 0, the kids of <code>i</code> are <code>2i + 1</code> and <code>2i + 2</code>, and the parent is <code>(i - 1) / 2</code>. No pointers are needed.' },
      { q: 'In the lesson, <code>insert(2)</code> goes into the heap [3, 5, 8, 9, 6, 10, 12]. How many swaps does sift-up make?', o: ['1', '2', '3', '7'], a: 2,
        why: 'The new 2 swaps with 9, then 5, then 3, and reaches the root: 3 swaps. Sift-up never makes more swaps than the height of the tree.' },
      { q: 'What does <code>extractMin()</code> move into the root after it takes the minimum?', o: ['The smaller child of the root', 'The last element of the array', 'The largest element', 'Nothing: the root slot stays empty'], a: 1,
        why: 'Moving the last element keeps the tree complete (no gap). Sift-down then fixes the order.' },
      { q: 'During sift-down, why does the moving value swap with its <b>smaller</b> child?', o: ['It makes the code shorter', 'Swapping with the larger child would make the tree unbalanced', 'The smaller child is always on the left', 'So the new parent is ≤ both of its children'], a: 3,
        why: 'If you lift the larger child, it becomes the parent of the smaller one and breaks the heap rule. Lifting the smaller child keeps parent ≤ both kids.' }
    ],
    tryit: {
      task: 'Write <code>boolean isMinHeap(int[] a, int n)</code> that returns true when the first <code>n</code> values of <code>a</code> form a valid min-heap (every parent ≤ its children).',
      hint: 'Every index <code>i ≥ 1</code> has exactly one parent, <code>(i - 1) / 2</code>. Compare each value with its parent once.',
      solution: [
        'boolean isMinHeap(int[] a, int n) {',
        '    for (int i = 1; i < n; i++)',
        '        if (a[(i - 1) / 2] > a[i]) return false;',
        '    return true;',
        '}',
        '// isMinHeap(new int[]{2, 3, 8, 5, 6, 10, 12, 9}, 8) -> true',
        '// isMinHeap(new int[]{3, 2, 8}, 3)                -> false'
      ].join('\n'),
      lang: 'java'
    }
  },

  'avl': {
    quiz: [
      { q: 'What is the balance factor of an AVL node, and which values are allowed?', o: ['h(left) − h(right), from −1 to 1', 'Number of children, from 0 to 2', 'h(left) + h(right), at most 2', 'Depth of the node, at most log n'], a: 0,
        why: 'The lesson’s <code>bf()</code> returns <code>h(n.left) - h(n.right)</code>. Any value outside −1..1 triggers a rotation.' },
      { q: 'You insert 10, 20, 30 in that order. Which fix does AVL apply?', o: ['rotateRight(10)', 'rotateLeft(10)', 'rotateLeft(20) then rotateRight(10)', 'No fix: the tree is balanced'], a: 1,
        why: 'Node 10 gets bf −2 with a straight right-right chain, so one left rotation lifts 20 to the root.' },
      { q: 'Node 30 has bf +2 and its left child 25 has bf −1 (a zig-zag). What does <code>rebalance()</code> do?', o: ['rotateRight(30) only', 'rotateLeft(30) then rotateRight(25)', 'rotateLeft(25) then rotateRight(30)', 'Rebuilds the subtree from scratch'], a: 2,
        why: 'The L-R case first straightens the zig-zag with <code>rotateLeft(25)</code>, then <code>rotateRight(30)</code> lifts 27.' },
      { q: 'What stays the same after any rotation?', o: ['The in-order (sorted) sequence of the keys', 'The root of the whole tree', 'The height of every node', 'The number of leaves'], a: 0,
        why: 'Rotations only re-link a few pointers in O(1). The left-to-right order of keys is unchanged, so it is still a valid BST.' }
    ],
    tryit: {
      task: 'The lesson shows <code>rotateLeft</code>. Write its mirror, <code>Node rotateRight(Node y)</code>, and keep the heights correct.',
      hint: 'Swap every <code>left</code> and <code>right</code> in <code>rotateLeft</code>. Update the heights bottom-up: the node that moved down first.',
      solution: [
        'Node rotateRight(Node y) {',
        '    Node x = y.left;',
        '    y.left = x.right;    // x\'s right subtree moves under y',
        '    x.right = y;',
        '    update(y);           // y is now below x',
        '    update(x);',
        '    return x;            // new root of this subtree',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'trie': {
    quiz: [
      { q: 'How long does <code>find(prefix)</code> take in a trie?', o: ['O(number of stored words)', 'O(log n) in the number of words', 'O(1) always', 'O(length of the prefix)'], a: 3,
        why: 'It follows one link per letter. The number of stored words does not matter.' },
      { q: 'The trie already holds “cat”. How many new nodes does <code>insert("car")</code> create?', o: ['0', '1', '2', '3'], a: 1,
        why: '“car” shares c-a with “cat”, so only the node for r is new.' },
      { q: 'After <code>insert("card")</code>, why does node r keep its <code>end</code> flag?', o: ['Leaves always have the flag', 'The flag is only removed by delete, and “car” is still a word', 'The flag marks the longest word', 'It does not: the flag moves to d'], a: 1,
        why: '<code>end</code> means “a word ends here”, not “this is a leaf”. Both car and card are stored.' },
      { q: 'What happens on <code>find("cow")</code> in the lesson’s trie?', o: ['It returns the node for c', 'It returns all words starting with c', 'It returns null at the second letter, because c has no o link', 'It scans every word'], a: 2,
        why: 'Node c has links for a only. The search stops early with <code>null</code> after 2 letters.' }
    ],
    tryit: {
      task: 'Write <code>int countWords(TrieNode n)</code> that counts how many words are stored at or below node <code>n</code>. Then <code>countWords(find("ca"))</code> gives the number of autocomplete matches.',
      hint: 'Recurse: a node counts 1 if <code>end</code> is true, plus the counts of all non-null children in <code>next</code>.',
      solution: [
        'int countWords(TrieNode n) {',
        '    if (n == null) return 0;',
        '    int c = n.end ? 1 : 0;',
        '    for (TrieNode k : n.next)',
        '        c += countWords(k);',
        '    return c;',
        '}',
        '// after cat, car, card, dog:',
        '// countWords(find("ca")) -> 3',
        '// countWords(root)       -> 4'
      ].join('\n'),
      lang: 'java'
    }
  }
});
