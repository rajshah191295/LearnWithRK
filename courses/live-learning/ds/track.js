/* Data Structures track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations, Intermediate, Advanced and Real world. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Linear structures',
      rows: [
        ['Array', 'Contiguous, same-size slots: index <b>O(1)</b>; insert / delete in the middle O(n) (shifts)'],
        ['ArrayList', 'Growable array: append amortized O(1); grows by about 1.5× when full'],
        ['Stack (LIFO)', '<code>push</code> / <code>pop</code> / <code>peek</code> at the top, O(1); use <code>ArrayDeque</code>'],
        ['Queue (FIFO)', '<code>offer</code> at the rear, <code>poll</code> from the front, O(1); use <code>ArrayDeque</code>'],
        ['Linked list', 'Nodes joined by <code>next</code>: reach the i-th O(n); insert after a held node O(1)'],
        ['Skip list', 'Sorted linked list with express lanes: search / insert O(log n) expected']
      ]
    },
    {
      h: 'Trees',
      rows: [
        ['BST', 'Left &lt; node &lt; right; search / insert O(h): O(log n) balanced, O(n) if it degenerates'],
        ['In-order walk', 'Visits a BST’s keys in sorted order'],
        ['Binary heap', 'Complete tree in an array; kids of i at <code>2i+1</code>, <code>2i+2</code>; peek O(1), add / poll O(log n)'],
        ['AVL tree', 'Balance factor h(left) − h(right) in −1..1; one single or double rotation per insert'],
        ['Trie', 'One node per letter; insert / find O(word length); shared prefixes stored once']
      ]
    },
    {
      h: 'Hashing & sets',
      rows: [
        ['Hash map', '<code>hash(key) % buckets</code> → bucket; get / put ≈ O(1); no order'],
        ['Collisions', 'Several keys in one bucket; Java chains them (and turns long chains into trees)'],
        ['Load factor', 'Java resizes at 0.75 full, doubling the bucket array'],
        ['Bloom filter', 'Bit array + k hashes: “definitely not” or “maybe”; about 10 bits per item for 1% false positives'],
        ['Union-Find', '<code>find</code> the root, <code>union</code> two roots; with path compression + union by size ≈ O(1)']
      ]
    },
    {
      h: 'Graphs',
      rows: [
        ['Adjacency matrix', 'V × V cells; edge check O(1); memory O(V²): good for dense graphs'],
        ['Adjacency list', 'One neighbour list per vertex; memory O(V + E): good for sparse graphs'],
        ['Undirected edge', 'Stored in both directions'],
        ['Weighted edge', 'Store the weight in the cell or as a (vertex, weight) pair']
      ]
    },
    {
      h: 'Real world',
      rows: [
        ['Undo / redo', 'Two stacks; undo moves an edit to redo; a new edit clears redo; cap with <code>removeLast()</code>'],
        ['Intervals', '<code>TreeMap&lt;start, end&gt;</code>; check only <code>floorEntry</code> and <code>ceilingEntry</code>: O(log n)'],
        ['Half-open', '[start, end): meetings that only touch do not overlap'],
        ['Several indexes', 'One object, many structures (by id, by priority, by time): fast reads, slower writes'],
        ['Bytes per value', '<code>int</code> 4 B · <code>Integer</code> box ≈ 16 B · <code>ArrayList&lt;Integer&gt;</code> ≈ 20 B · <code>LinkedList&lt;Integer&gt;</code> ≈ 40 B'],
        ['Sorted array', 'Binary search in ⌈log₂ n⌉ steps with no extra memory: 24 steps for 10 million']
      ]
    },
    {
      h: 'Which Java class?',
      rows: [
        ['Index by position', '<code>ArrayList</code>, or <code>int[]</code> for many numbers'],
        ['LIFO / FIFO', '<code>ArrayDeque</code> (not <code>Stack</code> or <code>LinkedList</code>)'],
        ['Look up by key', '<code>HashMap</code> / <code>HashSet</code>'],
        ['Sorted keys, ranges, floor / ceiling', '<code>TreeMap</code> / <code>TreeSet</code>'],
        ['Always take the smallest', '<code>PriorityQueue</code>'],
        ['How to choose', 'List the operations, count how often each runs, add up the cost, check the memory']
      ]
    }
  ],
  project: {
    title: 'Build an in-memory task tracker',
    intro: 'Put the whole track to work in one small Java program. The tracker stores tasks and answers four questions fast: find a task by id, show the most urgent task, list the tasks due in a date range, and undo the last change. Each question gets the structure that is fast for it. The starter code compiles with only the Java standard library.',
    steps: [
      '<b>Model.</b> A <code>Task</code> has an <code>id</code>, a <code>title</code>, a <code>priority</code> (1 = highest) and a <code>due</code> day (an <code>int</code>, for example 20260115).',
      '<b>Find by id.</b> Keep a <code>HashMap&lt;Integer, Task&gt; byId</code>. <code>find(id)</code> should be one lookup.',
      '<b>Most urgent.</b> Keep a <code>PriorityQueue&lt;Task&gt;</code> ordered by priority, then by due day. <code>next()</code> uses <code>peek()</code>.',
      '<b>Due in a range.</b> Keep a <code>TreeMap&lt;Integer, List&lt;Task&gt;&gt;</code> from due day to tasks. <code>dueBetween(from, to)</code> uses <code>subMap</code>.',
      '<b>Add and remove.</b> <code>add(task)</code> and <code>remove(id)</code> must update all three structures. Remove an empty list from the TreeMap.',
      '<b>Undo.</b> Push each change on an <code>ArrayDeque</code> as an object that knows how to revert itself. <code>undo()</code> pops and reverts. Cap the history at 50 with <code>removeLast()</code>.',
      '<b>Test.</b> Add 10 tasks, remove one, undo, and check that <code>find</code>, <code>next</code> and <code>dueBetween</code> all agree after every step.',
      '<b>Measure.</b> Add 1,000,000 random tasks and time 10,000 calls of each query. Then replace the TreeMap with a scan of all tasks and compare the range-query time.'
    ],
    starter: [
      'import java.util.*;',
      '',
      'record Task(int id, String title, int priority, int due) {}',
      '',
      'class Tracker {',
      '    final Map<Integer, Task> byId = new HashMap<>();',
      '    final PriorityQueue<Task> urgent = new PriorityQueue<>(',
      '        Comparator.comparingInt(Task::priority)',
      '                  .thenComparingInt(Task::due));',
      '    final TreeMap<Integer, List<Task>> byDue = new TreeMap<>();',
      '    final Deque<Runnable> undo = new ArrayDeque<>();',
      '',
      '    void add(Task t) {',
      '        byId.put(t.id(), t);',
      '        urgent.add(t);',
      '        byDue.computeIfAbsent(t.due(), d -> new ArrayList<>()).add(t);',
      '        undo.push(() -> removeQuietly(t.id()));',
      '        // TODO: cap the undo history at 50',
      '    }',
      '    void remove(int id) {',
      '        // TODO: remove from all three; push an undo that adds it back',
      '    }',
      '    void removeQuietly(int id) {',
      '        // TODO: remove from all three without recording undo',
      '    }',
      '    Task find(int id) { return byId.get(id); }',
      '    Task next() { return urgent.peek(); }',
      '    List<Task> dueBetween(int from, int to) {',
      '        List<Task> out = new ArrayList<>();',
      '        byDue.subMap(from, true, to, true).values().forEach(out::addAll);',
      '        return out;',
      '    }',
      '    void undo() {',
      '        if (!undo.isEmpty()) undo.pop().run();',
      '    }',
      '',
      '    public static void main(String[] args) {',
      '        Tracker tr = new Tracker();',
      '        tr.add(new Task(1, "Write spec", 2, 20260110));',
      '        tr.add(new Task(2, "Fix login bug", 1, 20260112));',
      '        tr.add(new Task(3, "Plan demo", 3, 20260120));',
      '        System.out.println(tr.next().title());      // Fix login bug',
      '        System.out.println(tr.dueBetween(20260101, 20260115).size()); // 2',
      '    }',
      '}'
    ].join('\n'),
    lang: 'java',
    stretch: [
      '<b>Change a priority.</b> Add <code>reprioritise(id, p)</code>. Records are immutable, so remove the old task and add a new one; check that the heap order stays correct.',
      '<b>Redo.</b> Add a second stack so <code>redo()</code> works, and clear it on every new change, as in the undo/redo lesson.',
      '<b>Conflicts.</b> Give tasks a start and end time and refuse to add one that overlaps another task of the same person, using <code>floorEntry</code> and <code>ceilingEntry</code>.',
      '<b>Memory.</b> Estimate the bytes per task for the three indexes, then measure with a heap dump for 1,000,000 tasks.'
    ]
  }
};
