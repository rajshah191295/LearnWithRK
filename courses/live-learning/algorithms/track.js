/* Algorithms track — cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Searching',
      rows: [
        ['Linear search', 'Check items one by one: <b>O(n)</b>; works on unsorted data and linked lists'],
        ['Binary search', 'Sorted data only: halve the range each step, <b>O(log n)</b> — 1 M items ≈ 20 checks'],
        ['Safe midpoint', '<code>lo + (hi - lo) / 2</code> avoids <code>int</code> overflow'],
        ['Hash lookup', '<code>HashSet</code> / <code>HashMap</code>: <b>O(1)</b> on average; needs correct <code>equals()</code> + <code>hashCode()</code>'],
        ['Trie', 'Prefix lookup in <b>O(prefix length)</b>, no matter how many words are stored']
      ]
    },
    {
      h: 'Sorting',
      rows: [
        ['Bubble sort', 'Swap out-of-order neighbours; <b>O(n²)</b>; only for teaching or tiny inputs'],
        ['Merge sort', 'Split, sort halves, merge: <b>O(n log n)</b> always, O(n) extra memory, stable'],
        ['Quick sort', 'Partition around a pivot: <b>O(n log n)</b> average, <b>O(n²)</b> worst; in place'],
        ['Pivot choice', 'Random or median-of-three pivots avoid the sorted-input worst case'],
        ['In Java', '<code>Arrays.sort(int[])</code> = dual-pivot quick sort; objects use a stable merge sort (TimSort)']
      ]
    },
    {
      h: 'Big-O and techniques',
      rows: [
        ['Big-O', 'Count steps as n grows; keep the fastest-growing term, drop constants'],
        ['Growth order', 'O(1) &lt; O(log n) &lt; O(n) &lt; O(n log n) &lt; O(n²) &lt; O(2ⁿ)'],
        ['Doubling test', 'Double n: same time → O(1); +1 step → O(log n); 2× → O(n); 4× → O(n²)'],
        ['Recursion', 'Base case + smaller call; n nested calls use O(n) stack'],
        ['Two pointers / window', 'Both pointers only move forward, so the scan is <b>O(n)</b>'],
        ['Greedy', 'Take the best-looking choice now; correct only when a greedy choice is provably safe'],
        ['Dynamic programming', 'Overlapping subproblems: memoize (top-down) or fill a table (bottom-up)']
      ]
    },
    {
      h: 'Graphs',
      rows: [
        ['BFS', 'Queue, level by level; shortest path in edges for unweighted graphs; <b>O(V + E)</b>'],
        ['DFS', 'Stack or recursion, go deep first; <b>O(V + E)</b>'],
        ['Topological sort', 'Reverse DFS finish order (or Kahn’s in-degree queue); only for graphs with no cycle'],
        ['Dijkstra', 'Settle the closest node next with a min-heap; <b>O((V + E) log V)</b>; weights ≥ 0'],
        ['Stale entries', 'Skip a polled entry whose distance is larger than the best known one'],
        ['Negative weights', 'Use Bellman–Ford instead of Dijkstra']
      ]
    },
    {
      h: 'Data structures at work',
      rows: [
        ['Dedupe', '<code>seen.add(id)</code> returns false for repeats: <b>O(n)</b> time, O(n) memory'],
        ['Top-k', 'Min-heap of size k; replace the root when a value beats <code>peek()</code>: <b>O(n log k)</b>'],
        ['LRU cache', 'Hash map + linked list: <b>O(1)</b> get/put; <code>LinkedHashMap(cap, .75f, true)</code>'],
        ['Average latency', 'hit rate × hit time + miss rate × miss time'],
        ['Autocomplete', 'Trie walk for the prefix, then collect the words below; cap the results']
      ]
    },
    {
      h: 'Choosing in practice',
      rows: [
        ['“Have I seen it?”', 'Hash set, not <code>list.contains()</code> inside a loop'],
        ['“Best k of many”', 'Heap of size k, not a full sort'],
        ['“Find by prefix”', 'Trie, or a sorted list + binary search for the first match'],
        ['“Shortest route”', 'BFS if every edge costs the same, Dijkstra if costs differ'],
        ['“Same subproblem again”', 'Memoize or tabulate (DP)'],
        ['Measure first', 'Time it at n and 2n before you optimise; small n rarely needs clever code']
      ]
    }
  ],
  project: {
    title: 'Build a tiny product search engine',
    intro: 'Put the whole track to work on one small program: a command-line product search for a fictional shop. It loads a catalog, removes duplicates, answers prefix searches, finds the best sellers, caches popular queries and measures its own speed. The starter code uses only the Java standard library and runs as one file with <code>java Search.java</code>.',
    steps: [
      '<b>Generate a catalog.</b> Create n products with an id, a name and a sales count. Use a fixed <code>Random</code> seed so every run gives the same data, and repeat about 5% of the ids on purpose.',
      '<b>Dedupe.</b> Remove repeated ids with a <code>HashSet</code>, keeping the first copy. Print how many were dropped.',
      '<b>Sort and binary search.</b> Sort the products by name and write a lower-bound binary search that finds the first name ≥ a prefix. Read forward while names still start with the prefix.',
      '<b>Trie.</b> Insert every name into a trie and write <code>suggest(prefix, 5)</code>. Check that it returns the same names as the binary-search version.',
      '<b>Top-k best sellers.</b> Use a min-heap of size k to list the 10 best-selling products. Check the answer against a full sort.',
      '<b>LRU cache.</b> Wrap <code>suggest()</code> in an LRU cache of 100 queries. Replay a list of 10,000 queries where some prefixes are popular, and print the hit rate.',
      '<b>Measure.</b> Time each part for n = 50,000 and n = 100,000. Use the doubling test from the Big-O lesson to tell O(n) from O(n log n) and O(n²).',
      '<b>Break it on purpose.</b> Replace the <code>HashSet</code> dedupe with <code>list.contains()</code> and watch the doubling test show 4× growth.'
    ],
    starter: [
      'import java.util.*;',
      '',
      'public class Search {',
      '    record Product(int id, String name, int sales) {}',
      '',
      '    static List<Product> catalog(int n, long seed) {',
      '        Random r = new Random(seed);',
      '        String[] parts = {"cable", "card", "case", "cat", "lamp", "mug", "pen", "dock"};',
      '        List<Product> out = new ArrayList<>();',
      '        for (int i = 0; i < n; i++) {',
      '            int id = r.nextInt(100) < 5 && i > 0 ? r.nextInt(i) : i;   // ~5% repeats',
      '            String name = parts[r.nextInt(parts.length)] + "-" + id;',
      '            out.add(new Product(id, name, r.nextInt(10_000)));',
      '        }',
      '        return out;',
      '    }',
      '',
      '    static List<Product> dedupe(List<Product> all) {',
      '        // TODO: keep the first product for each id, using a HashSet',
      '        return all;',
      '    }',
      '',
      '    static List<Product> topK(List<Product> all, int k) {',
      '        // TODO: min-heap of size k ordered by sales',
      '        return List.of();',
      '    }',
      '',
      '    // TODO: class Trie { insert(String), suggest(String prefix, int limit) }',
      '    // TODO: class Lru<K, V> extends LinkedHashMap<K, V> { ... }',
      '',
      '    public static void main(String[] args) {',
      '        for (int n : new int[]{50_000, 100_000}) {',
      '            List<Product> raw = catalog(n, 42);',
      '            long t0 = System.nanoTime();',
      '            List<Product> items = dedupe(raw);',
      '            long ms = (System.nanoTime() - t0) / 1_000_000;',
      '            System.out.println("n=" + n + " unique=" + items.size() + " dedupe " + ms + " ms");',
      '            System.out.println("top 3: " + topK(items, 3));',
      '        }',
      '    }',
      '}'
    ].join('\n'),
    lang: 'java',
    stretch: [
      '<b>Ranking:</b> store the 5 best-selling names at each trie node, so a keystroke returns ranked suggestions without walking the subtree.',
      '<b>Fuzzy search:</b> also suggest names one typo away, using the edit-distance DP table, and compare its cost with the plain prefix search.',
      '<b>Delivery routes:</b> add a small map of warehouses and use Dijkstra to pick the warehouse with the shortest delivery time for an order.',
      '<b>Streaming top-k:</b> read sales events one at a time from a file and keep the top 10 up to date without storing every event.'
    ]
  }
};
