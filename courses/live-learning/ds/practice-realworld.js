/* Data Structures track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons
 * in realworld.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dst-undo-redo': {
    quiz: [
      { q: 'What does <code>undo()</code> do with the edit it pops?', o: ['Deletes it for good', 'Reverts it and pushes it on the redo stack', 'Applies it again', 'Moves it to the bottom of the undo stack'], a: 1,
        why: 'Undo reverts the edit and keeps it on the redo stack, so <code>redo()</code> can apply it again.' },
      { q: 'Why does <code>perform()</code> call <code>redo.clear()</code>?', o: ['To save memory only', 'Because a stack cannot hold more than one kind of edit', 'The redo edits were made for the old text; after a new edit they no longer fit', 'So that undo becomes O(1)'], a: 2,
        why: 'A new edit starts a new branch of history. Re-applying old redo edits to the new text can corrupt it, which was Inkpad’s bug #212.' },
      { q: 'The undo stack holds type “Hi”, type “ there”, bold (bold on top). The user presses undo, undo, redo. What is on the redo stack now?', o: ['Nothing', 'type “ there” only', 'bold, then type “ there” on top', 'bold only'], a: 3,
        why: 'Two undos put bold and then “ there” on redo. The redo pops “ there” back to undo, so only bold is left.' },
      { q: 'The undo stack is an <code>ArrayDeque</code> used with <code>push()</code>. Which call drops the <b>oldest</b> edit when the cap is passed?', o: ['<code>pop()</code>', '<code>removeFirst()</code>', '<code>removeLast()</code>', '<code>clear()</code>'], a: 2,
        why: '<code>push()</code> adds at the front, so the newest edit is first and the oldest is last. <code>pop()</code> and <code>removeFirst()</code> would drop the newest.' }
    ],
    tryit: {
      task: 'Build a small <code>History</code> for a plain text where every edit appends a string: <code>type(s)</code>, <code>undo()</code>, <code>redo()</code> and <code>text()</code>. A new <code>type</code> clears redo, and history is capped at 100 edits.',
      hint: 'Keep the text in a <code>StringBuilder</code>. Undo of an append is <code>setLength(length - s.length())</code>. Use two <code>ArrayDeque&lt;String&gt;</code> stacks.',
      solution: [
        'import java.util.ArrayDeque;',
        'import java.util.Deque;',
        '',
        'class History {',
        '    static final int LIMIT = 100;',
        '    final StringBuilder doc = new StringBuilder();',
        '    final Deque<String> undo = new ArrayDeque<>();',
        '    final Deque<String> redo = new ArrayDeque<>();',
        '',
        '    void type(String s) {',
        '        doc.append(s);',
        '        undo.push(s);',
        '        redo.clear();',
        '        if (undo.size() > LIMIT) undo.removeLast();',
        '    }',
        '    void undo() {',
        '        if (undo.isEmpty()) return;',
        '        String s = undo.pop();',
        '        doc.setLength(doc.length() - s.length());',
        '        redo.push(s);',
        '    }',
        '    void redo() {',
        '        if (redo.isEmpty()) return;',
        '        String s = redo.pop();',
        '        doc.append(s);',
        '        undo.push(s);',
        '    }',
        '    String text() { return doc.toString(); }',
        '}',
        '// type("Hi"); type(" there"); undo(); text() -> "Hi"',
        '// redo(); text() -> "Hi there"'
      ].join('\n'),
      lang: 'java'
    }
  },

  'dst-booking-intervals': {
    quiz: [
      { q: 'Bookings are half-open, [start, end). Can 10:00–11:00 and 11:00–12:00 both be booked in the same room?', o: ['Yes: the first ends exactly when the second starts', 'No: they share the minute 11:00', 'Only if they are booked by the same person', 'Only with a 5-minute gap'], a: 0,
        why: 'In [start, end) the end minute is not included, so touching meetings do not overlap.' },
      { q: 'What does <code>booked.floorEntry(start)</code> return?', o: ['The first booking of the day', 'The booking with the smallest end time', 'The entry with the greatest key ≤ start', 'The entry with the smallest key ≥ start'], a: 2,
        why: 'Floor is the closest key at or below. The closest key at or above is <code>ceilingEntry</code>.' },
      { q: 'Maple has 13:00–14:00 and 15:00–16:30. Which check rejects a request for 14:30–15:30?', o: ['The floor check: 13:00–14:00 runs into it', 'The ceiling check: 15:00 starts before 15:30', 'Both checks', 'Neither: it is booked'], a: 1,
        why: 'The previous booking ends at 14:00, before 14:30, so it is fine. The next one starts at 15:00, before the request ends.' },
      { q: 'Why is it enough to check only the two neighbours of the new start?', o: ['TreeMap only allows two lookups per call', 'Requests are always shorter than one hour', 'Most rooms have few bookings', 'Stored bookings are sorted and never overlap, so anything further away cannot reach the request'], a: 3,
        why: 'Everything before the floor entry ends before it starts, and everything after the ceiling entry starts after it. Only the neighbours can touch the new interval.' }
    ],
    tryit: {
      task: 'Write <code>Integer firstFree(TreeMap&lt;Integer, Integer&gt; booked, int length, int open, int close)</code> that returns the earliest start minute where a meeting of <code>length</code> minutes fits between <code>open</code> and <code>close</code>, or <code>null</code>.',
      hint: 'Walk the bookings in order and keep <code>t</code>, the end of the busy time so far. If the gap from <code>t</code> to the next start is at least <code>length</code>, return <code>t</code>.',
      solution: [
        'Integer firstFree(TreeMap<Integer, Integer> booked,',
        '                  int length, int open, int close) {',
        '    int t = open;',
        '    for (var b : booked.entrySet()) {   // sorted by start',
        '        if (b.getKey() - t >= length) return t;',
        '        t = Math.max(t, b.getValue());',
        '    }',
        '    return close - t >= length ? t : null;',
        '}',
        '// Maple: 9:00-10:00, 10:30-12:00, 13:00-14:00, ...',
        '// firstFree(maple, 30, 540, 1080) -> 600 (10:00)',
        '// firstFree(maple, 60, 540, 1080) -> 720 (12:00)'
      ].join('\n'),
      lang: 'java'
    }
  },

  'dst-choosing': {
    quiz: [
      { q: 'Which structure finds a parcel by tracking ID in about 1 step?', o: ['ArrayList', 'HashMap keyed by ID', 'PriorityQueue by due time', 'TreeMap by due time'], a: 1,
        why: 'A HashMap hashes the key straight to a bucket. The others are ordered by something else, so they would scan.' },
      { q: 'Why is <code>byDue.peek()</code> only 1 step?', o: ['The heap keeps the earliest due parcel at the root, index 0', 'The queue is sorted from start to end', 'peek() removes the parcel', 'The JVM caches the last answer'], a: 0,
        why: 'A heap only promises that the root is the minimum. Reading it is O(1); removing it (<code>poll</code>) is O(log n).' },
      { q: 'What is the price of keeping three indexes over the same parcels?', o: ['Reads become O(log n)', 'Parcels must be copied three times', 'Every add, change and remove must update all three, and each index uses memory', 'There is no price'], a: 2,
        why: 'The indexes hold references to the same objects, but each write now costs 1 + 17 + 17 = 35 steps and must keep all three in step.' },
      { q: 'A log receives 50,000 new events a second and is read once a night, from start to end. What fits best?', o: ['An ArrayList: O(1) append and one scan at night', 'HashMap + PriorityQueue + TreeMap', 'A TreeMap keyed by time', 'A PriorityQueue'], a: 0,
        why: 'The workload is almost all writes and one full read. Extra indexes would slow every write and help nothing.' }
    ],
    tryit: {
      task: 'Write <code>pick(names, cost, perSec)</code> that returns the structure with the lowest total steps per second, where <code>cost[i][j]</code> is the steps of operation <code>i</code> on structure <code>j</code> and <code>perSec[i]</code> is how often operation <code>i</code> runs.',
      hint: 'For each structure (column) sum <code>perSec[i] * cost[i][j]</code> over all operations, and keep the smallest. Use <code>long</code>: the totals pass 2 billion.',
      solution: [
        'static String pick(String[] names, long[][] cost, long[] perSec) {',
        '    int best = 0;',
        '    long bestTotal = Long.MAX_VALUE;',
        '    for (int j = 0; j < names.length; j++) {',
        '        long total = 0;',
        '        for (int i = 0; i < perSec.length; i++)',
        '            total += perSec[i] * cost[i][j];',
        '        if (total < bestTotal) { bestTotal = total; best = j; }',
        '    }',
        '    return names[best] + " " + bestTotal;',
        '}',
        '// rows: find, urgent, range, add · n = 100,000',
        '// names  = {"ArrayList", "HashMap", "PriorityQueue", "TreeMap"}',
        '// cost   = {{50000, 1, 50000, 50000}, {100000, 100000, 1, 17},',
        '//           {100000, 100000, 100000, 67}, {1, 1, 17, 17}}',
        '// perSec = {3000, 1500, 500, 100}',
        '// -> "TreeMap 150060700"'
      ].join('\n'),
      lang: 'java'
    }
  },

  'dst-memory-speed': {
    quiz: [
      { q: 'On a 64-bit JVM with compressed references, about how many bytes does one value in an <code>ArrayList&lt;Integer&gt;</code> take?', o: ['4 B', '8 B', '20 B', '40 B'], a: 2,
        why: 'A 4-byte reference in the backing array plus a 16-byte <code>Integer</code> box. 40 B is the LinkedList figure.' },
      { q: 'Why does scanning an <code>int[]</code> beat scanning a <code>LinkedList&lt;Integer&gt;</code> of the same values?', o: ['int comparisons are cheaper than Integer comparisons', 'The values sit side by side: one 64-byte cache line brings 16 of them', 'LinkedList scans backwards', 'Arrays are scanned in parallel by the JVM'], a: 1,
        why: 'Contiguous data uses every byte the CPU loads and is easy to prefetch. The list chases pointers to nodes and boxes spread around the heap.' },
      { q: 'About how many steps does a binary search over 10,000,000 sorted values take?', o: ['10', '24', '1,000', '5,000,000'], a: 1,
        why: '⌈log₂ 10,000,000⌉ = 24: each step halves the range.' },
      { q: 'Why did Metrix not use a <code>HashSet&lt;Integer&gt;</code> for <code>seen(id)</code>?', o: ['Hash lookups are slower than binary search', 'HashSet cannot store int values at all', 'It needs about 547 MB, far above the 128 MB pod limit', 'HashSet keeps duplicates'], a: 2,
        why: 'Nodes, boxes and the table cost about 48 B per value plus the table. The sorted array gives 24-step lookups in the 40 MB it already uses.' }
    ],
    tryit: {
      task: 'Write <code>int[] prepare(int[] raw)</code> that returns the IDs sorted with duplicates removed, and <code>boolean seen(int[] sorted, int id)</code> that uses binary search.',
      hint: 'Sort, then walk once and copy each value that differs from the last one kept. For 10 million IDs, sort <code>raw</code> in place instead of cloning it, so you never hold two copies.',
      solution: [
        'import java.util.Arrays;',
        '',
        'static int[] prepare(int[] raw) {',
        '    int[] a = raw.clone();       // or sort raw in place',
        '    Arrays.sort(a);',
        '    int k = 0;',
        '    for (int i = 0; i < a.length; i++)',
        '        if (k == 0 || a[i] != a[k - 1]) a[k++] = a[i];',
        '    return Arrays.copyOf(a, k);',
        '}',
        'static boolean seen(int[] sorted, int id) {',
        '    return Arrays.binarySearch(sorted, id) >= 0;',
        '}',
        '// prepare(new int[]{7, 3, 7, 1}) -> [1, 3, 7]',
        '// seen([1, 3, 7], 3) -> true; seen([1, 3, 7], 4) -> false'
      ].join('\n'),
      lang: 'java'
    }
  }
});
