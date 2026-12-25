/* Domain 1 of the FE course: Basic Theory and Algorithms (基礎理論).
   Everything is our own writing: explanations, scenarios and questions. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d1"] = {
  "id": "d1",
  "number": 1,
  "title": "Basic Theory and Algorithms (基礎理論)",
  "weight": 12,
  "summary": "This domain covers the mathematics every engineer leans on: how numbers and characters are stored in bits, how logic, sets and probability are calculated, and how data structures and algorithms behave. In 科目A it produces short calculation questions (radix conversion, two's complement, probability, information content) and recognition questions about stacks, trees, hashing and sorting. It also lays the foundation for 科目B, where you trace the same structures and algorithms in pseudo-language. Expect to work quickly with pencil and paper: no calculator is allowed in the exam.",
  "objectives": [
    "Convert between binary, octal, decimal and hexadecimal, and read and write two's complement and binary fractions",
    "Identify the kind of numeric error (overflow, cancellation, loss of trailing digits, rounding) a calculation suffers from",
    "Simplify logical expressions with truth tables and De Morgan's laws, and solve set, probability, expected-value and information-content questions",
    "Choose a suitable data structure (array, list, stack, queue, tree, heap, hash table) and trace its operations",
    "Compare searching and sorting algorithms by steps, stability and O-notation complexity"
  ],
  "tasks": [
    {
      "id": "1.1",
      "title": "Represent data in bits and reason with logic, sets and probability",
      "lessons": [
        {
          "id": "1.1.1",
          "skill": "Convert numbers between radixes, represent negative numbers and fractions in binary, and recognise numeric errors and character codes.",
          "title": "Number systems and data representation",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "Computers store everything as bits. The FE exam expects you to move freely between **binary (2進数)**, **octal (8進数)**, **decimal (10進数)** and **hexadecimal (16進数)**, and to know how the same 8 bits can mean very different numbers depending on the representation. Each hexadecimal digit stands for exactly 4 bits and each octal digit for exactly 3 bits, which makes those conversions quick." },
            { "type": "table", "headers": ["Decimal", "Binary", "Octal", "Hex", "How"], "rows": [
              ["45", "101101", "55", "2D", "45 = 32 + 8 + 4 + 1; group bits 0010 1101 → 2D; 101 101 → 55"],
              ["60.5", "111100.1", "74.4", "3C.8", "0.5 = 2^-1; hex .8 = 8 ÷ 16 = 0.5"],
              ["0.625", "0.101", "0.5", "0.A", "0.625 × 2 = 1.25 → 1, 0.25 × 2 = 0.5 → 0, 0.5 × 2 = 1.0 → 1"],
              ["167", "10100111", "247", "A7", "A × 16 + 7 = 160 + 7"]
            ] },
            { "type": "h", "text": "Negative numbers: two's complement (2の補数)" },
            { "type": "p", "text": "Almost all computers store signed integers in **two's complement**: to negate a number, invert every bit and add 1. With n bits the range is −2^(n−1) to 2^(n−1) − 1, so 8 bits hold −128 to 127 and 16 bits hold −32,768 to 32,767. A leading 1 means the value is negative; read the bits as unsigned and subtract 2^n to get its value." },
            { "type": "callout", "kind": "example", "title": "Worked example: −45 in 8 bits", "text": "45 = 00101101. Invert: 11010010. Add 1: 11010011 (hex D3). Check: read unsigned, 11010011 = 211, and 211 − 256 = −45. Shifts are multiplication and division by powers of 2: a **logical shift (論理シフト)** fills with 0s; an **arithmetic shift (算術シフト)** right keeps copying the sign bit, so 11110100 (−12) shifted right by 2 becomes 11111101 (−3)." },
            { "type": "h", "text": "Floating point, errors and character codes" },
            { "type": "ul", "items": [
              "**Floating point (浮動小数点)** stores a sign, an exponent and a mantissa (fraction). Decimal fractions such as 0.1 repeat forever in binary, so they are stored with a **rounding error (丸め誤差)**.",
              "**Overflow (オーバフロー)**: the result is too large for the format (for example 100 + 100 in 8-bit signed).",
              "**Cancellation (桁落ち)**: subtracting two nearly equal values leaves few significant digits.",
              "**Loss of trailing digits (情報落ち)**: adding a very small number to a very large one, where the small one disappears. Add small values first to reduce it.",
              "**Truncation error (打切り誤差)**: stopping an infinite calculation (a series, an iteration) early.",
              "Character codes: ASCII uses 7 bits per character; Shift_JIS uses 1 byte for ASCII and 2 bytes for kanji; **UTF-8** (Unicode) uses 1 byte for ASCII and usually 3 bytes for Japanese characters."
            ] },
            { "type": "scenario", "situation": "A data team sums one million sensor readings of about 0.001 each into a running total that starts at 50,000,000 using single-precision floating point. The final total is still exactly 50,000,000.", "question": "What kind of error happened, and how could they reduce it?", "answer": "Loss of trailing digits (情報落ち): each 0.001 is far below the precision available next to 50,000,000, so every addition is lost. Add the small readings together first (about 1,000) and then add that to the large value, or use a higher-precision type." }
          ],
          "keyTerms": [
            { "term": "Radix (基数)", "def": "The base of a positional number system: 2 for binary, 8 for octal, 10 for decimal, 16 for hexadecimal." },
            { "term": "Two's complement (2の補数)", "def": "Signed-integer representation where a negative number is formed by inverting all bits of its positive value and adding 1; range −2^(n−1) to 2^(n−1) − 1." },
            { "term": "Arithmetic shift (算術シフト)", "def": "A shift that keeps the sign bit, so it multiplies or divides a signed number by a power of 2." },
            { "term": "Floating point (浮動小数点)", "def": "Representation of real numbers as sign, exponent and mantissa, giving a wide range but limited precision." },
            { "term": "Cancellation (桁落ち)", "def": "Loss of significant digits when two nearly equal numbers are subtracted." },
            { "term": "Loss of trailing digits (情報落ち)", "def": "When a very small value is added to a very large one and disappears because of limited precision." },
            { "term": "UTF-8", "def": "A variable-length Unicode encoding: 1 byte for ASCII characters, usually 3 bytes for Japanese characters." }
          ],
          "examTips": [
            "Convert binary to hex in groups of 4 bits from the binary point outwards; pad with zeros at both ends.",
            "For a two's complement pattern with a leading 1, read it as unsigned and subtract 2^n: this is faster than inverting and adding 1.",
            "A decimal fraction is exact in binary only if it is a sum of powers of 1/2 (0.5, 0.25, 0.375, 0.6875…); anything with 1/5 or 1/10 inside repeats.",
            "Learn the four error names as a set: overflow (too big), cancellation (similar values subtracted), loss of trailing digits (big plus tiny), truncation (stopped early)."
          ],
          "sources": [
            { "title": "IPA: Fundamental Information Technology Engineer Examination (基本情報技術者試験)", "url": "https://www.ipa.go.jp/shiken/kubun/fe.html" },
            { "title": "IPA: Examination syllabus (試験要綱・シラバス)", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html" }
          ]
        },
        {
          "id": "1.1.2",
          "skill": "Evaluate logical expressions, count with sets, and calculate probabilities, expected values and information content.",
          "title": "Logic, sets, probability and information theory",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Logic operations (論理演算) are the language of circuits, search conditions and program branches. The basic operations are **AND (論理積)**, **OR (論理和)**, **NOT (否定)** and **XOR (排他的論理和)**, plus their negations NAND and NOR. A truth table lists every combination of inputs and settles any question about equivalence." },
            { "type": "table", "headers": ["A", "B", "A AND B", "A OR B", "A XOR B", "A NAND B", "A NOR B"], "rows": [
              ["0", "0", "0", "0", "0", "1", "1"],
              ["0", "1", "0", "1", "1", "1", "0"],
              ["1", "0", "0", "1", "1", "1", "0"],
              ["1", "1", "1", "1", "0", "0", "0"]
            ] },
            { "type": "callout", "kind": "definition", "title": "De Morgan's laws (ド・モルガンの法則)", "text": "NOT (A AND B) = (NOT A) OR (NOT B), and NOT (A OR B) = (NOT A) AND (NOT B). Negating a combined condition flips AND and OR and negates each part. In a Venn diagram (ベン図), NOT (A OR B) is the area outside both circles." },
            { "type": "h", "text": "Sets and probability" },
            { "type": "ul", "items": [
              "Inclusion–exclusion: |A ∪ B| = |A| + |B| − |A ∩ B|.",
              "Independent events: P(A and B) = P(A) × P(B). Mutually exclusive events: P(A or B) = P(A) + P(B).",
              "Complement: P(at least one) = 1 − P(none). Use it whenever 'at least one' appears.",
              "Without replacement, the second probability changes: 5 good of 9, then 4 good of 8.",
              "**Expected value (期待値)** = Σ (value × probability). Use it to compare options under uncertainty."
            ] },
            { "type": "callout", "kind": "example", "title": "Worked example: survey and expected loss", "text": "Of 100 staff, 60 use chat tool A, 45 use tool B and 20 use both. At least one tool: 60 + 45 − 20 = 85, so 100 − 85 = 15 use neither. Expected value: a major outage (probability 0.05, cost 4,000,000 yen) and a minor one (probability 0.3, cost 200,000 yen) give an expected annual loss of 0.05 × 4,000,000 + 0.3 × 200,000 = 200,000 + 60,000 = 260,000 yen." },
            { "type": "h", "text": "Information content (情報量)" },
            { "type": "p", "text": "An event with probability p carries −log2 p bits of information: a rarer event tells you more. An event with probability 1/8 carries 3 bits. Similarly, to give each of N items a distinct binary code you need the smallest k with 2^k ≥ N: 200 items need 8 bits (2^8 = 256), 1,000 items need 10 bits (2^10 = 1,024)." },
            { "type": "scenario", "situation": "A help-desk tool must show tickets that are NOT (urgent OR assigned to the network team). A developer wrote the filter as `not urgent or not network`.", "question": "Is the filter correct?", "answer": "No. By De Morgan, NOT (urgent OR network) = (NOT urgent) AND (NOT network). The developer's version is NOT (urgent AND network), which also shows urgent tickets for other teams." }
          ],
          "keyTerms": [
            { "term": "Exclusive OR, XOR (排他的論理和)", "def": "True when exactly one of the two inputs is true." },
            { "term": "De Morgan's laws (ド・モルガンの法則)", "def": "NOT (A AND B) = NOT A OR NOT B; NOT (A OR B) = NOT A AND NOT B." },
            { "term": "Venn diagram (ベン図)", "def": "Diagram of sets as overlapping circles, used to picture unions, intersections and complements." },
            { "term": "Inclusion–exclusion", "def": "|A ∪ B| = |A| + |B| − |A ∩ B|, the rule for counting members of either of two sets." },
            { "term": "Expected value (期待値)", "def": "Sum of each possible outcome multiplied by its probability." },
            { "term": "Information content (情報量)", "def": "−log2 p bits for an event of probability p; rarer events carry more information." }
          ],
          "examTips": [
            "If two expressions look different, build a 4-row truth table: it takes 30 seconds and is never wrong.",
            "'At least one' almost always means 1 − P(none).",
            "Watch for 'without replacement' (取り出した後戻さない): the denominator drops by 1 for the second pick.",
            "Bits needed for N distinct codes: smallest k with 2^k ≥ N. Memorise powers of 2 up to 2^16 = 65,536."
          ],
          "sources": [
            { "title": "IPA: Examination syllabus (試験要綱・シラバス)", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html" },
            { "title": "IPA: Fundamental Information Technology Engineer Examination", "url": "https://www.ipa.go.jp/shiken/kubun/fe.html" }
          ]
        }
      ]
    },
    {
      "id": "1.2",
      "title": "Choose data structures and analyse algorithms",
      "lessons": [
        {
          "id": "1.2.1",
          "skill": "Describe and trace arrays, linked lists, stacks, queues, binary trees, heaps and hash tables, and choose the right one for a task.",
          "title": "Data structures",
          "minutes": 17,
          "content": [
            { "type": "p", "text": "A data structure (データ構造) decides how fast each operation is. The exam asks you both to recognise structures from a description and to trace operations on them." },
            { "type": "table", "headers": ["Structure", "Idea", "Strong at", "Weak at"], "rows": [
              ["Array (配列)", "Fixed slots addressed by index", "Access by index in O(1)", "Inserting or deleting in the middle (shifting)"],
              ["Linked list (リスト)", "Each node holds data and a pointer to the next", "Insert or delete by changing pointers", "Finding the k-th element (must walk from the head)"],
              ["Stack (スタック)", "Last in, first out (LIFO): push and pop at the top", "Undo, function calls, evaluating expressions", "Reaching items below the top"],
              ["Queue (キュー)", "First in, first out (FIFO): enqueue at back, dequeue at front", "Job queues, buffers, breadth-first search", "Reaching items in the middle"],
              ["Binary search tree (2分探索木)", "Left subtree < node < right subtree", "Search, insert, delete in O(log n) when balanced", "Degrades to O(n) if keys arrive sorted"],
              ["Heap (ヒープ)", "Complete binary tree; each parent ≤ its children (min-heap)", "Always taking the smallest (priority queue)", "Searching for an arbitrary key"],
              ["Hash table (ハッシュ表)", "Hash function maps a key to a slot", "Lookup in O(1) on average", "Collisions, range queries, ordered output"]
            ] },
            { "type": "h", "text": "Binary trees and their traversals" },
            { "type": "callout", "kind": "example", "title": "Worked example: BST built from 50, 30, 70, 20, 40, 60", "text": "50 is the root; 30 goes left, 70 right; 20 left of 30; 40 right of 30; 60 left of 70. **Preorder** (node, left, right): 50, 30, 20, 40, 70, 60. **Inorder** (left, node, right): 20, 30, 40, 50, 60, 70, which is always sorted for a BST. **Postorder** (left, right, node): 20, 40, 30, 60, 70, 50." },
            { "type": "h", "text": "Heaps in an array, and hashing" },
            { "type": "ul", "items": [
              "A complete binary tree fits in an array indexed from 1: the children of node i are at 2i and 2i + 1, and its parent is at i ÷ 2 (truncated).",
              "Insert into a min-heap: put the new value at the end, then swap it with its parent while it is smaller (sift up). Example: inserting 4 into {3, 8, 5, 12, 9, 7} gives {3, 8, 4, 12, 9, 7, 5}.",
              "A **collision (衝突, シノニム)** happens when two keys hash to the same slot. Open addressing (linear probing) tries the next slot; chaining keeps a list in each slot.",
              "A linked list stored in arrays uses a 'next' array of indexes, with 0 or −1 meaning the end; deleting a node means pointing its predecessor at its successor."
            ] },
            { "type": "scenario", "situation": "A print server must process jobs in the order they arrive, but the browser team also needs a 'Back' button that returns to the most recently visited page.", "question": "Which structure suits each?", "answer": "Print jobs need a queue (FIFO), because the first job submitted should print first. The Back button needs a stack (LIFO), because the most recently pushed page is the one to return to." }
          ],
          "keyTerms": [
            { "term": "Stack (スタック)", "def": "Last-in, first-out structure with push and pop at one end." },
            { "term": "Queue (キュー)", "def": "First-in, first-out structure: items join at the back and leave from the front." },
            { "term": "Linked list (連結リスト)", "def": "Nodes that each hold data and a pointer to the next node, so insertion and deletion only change pointers." },
            { "term": "Binary search tree (2分探索木)", "def": "Binary tree where every left descendant is smaller and every right descendant larger than the node." },
            { "term": "Heap (ヒープ)", "def": "Complete binary tree in which each parent is no larger (min-heap) or no smaller (max-heap) than its children." },
            { "term": "Hash table (ハッシュ表)", "def": "Table where a hash function computes each key's slot directly, giving average O(1) lookup." },
            { "term": "Collision (衝突)", "def": "Two different keys producing the same hash value; resolved by probing or chaining." }
          ],
          "examTips": [
            "Inorder traversal of a BST is always sorted: use that to check your tree.",
            "For stack-output questions, simulate: you can only pop what is on top right now.",
            "Heap array formulas (children 2i and 2i + 1) also appear in 科目B pseudo-language questions.",
            "With linear probing, remember to wrap around from the last slot to slot 0."
          ],
          "sources": [
            { "title": "IPA: Examination syllabus (試験要綱・シラバス)", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html" }
          ]
        },
        {
          "id": "1.2.2",
          "skill": "Compare searching and sorting algorithms by number of steps, stability and O-notation, and predict how running time grows with input size.",
          "title": "Searching, sorting and complexity",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "Complexity (計算量) describes how the work grows as the input size n grows. **O-notation (オーダ記法)** keeps only the dominant term: an algorithm doing 3n² + 5n steps is O(n²). Doubling n doubles an O(n) algorithm's time but quadruples an O(n²) one." },
            { "type": "table", "headers": ["Algorithm", "Average", "Worst", "Stable?", "Notes"], "rows": [
              ["Linear search (線形探索)", "O(n), about (n + 1) ÷ 2 comparisons", "O(n)", "–", "Works on unsorted data"],
              ["Binary search (2分探索)", "O(log n)", "O(log n): about log2 n + 1 comparisons", "–", "Data must be sorted"],
              ["Hash search", "O(1)", "O(n) with many collisions", "–", "Needs a good hash function"],
              ["Bubble sort (バブルソート)", "O(n²)", "O(n²): n(n − 1) ÷ 2 comparisons", "Yes", "Swaps neighbours"],
              ["Selection sort (選択ソート)", "O(n²)", "O(n²)", "No", "Few swaps"],
              ["Insertion sort (挿入ソート)", "O(n²)", "O(n²)", "Yes", "O(n) on nearly sorted data"],
              ["Quick sort (クイックソート)", "O(n log n)", "O(n²)", "No", "Fast in practice; pivot choice matters"],
              ["Merge sort (マージソート)", "O(n log n)", "O(n log n)", "Yes", "Needs O(n) extra memory"],
              ["Heap sort (ヒープソート)", "O(n log n)", "O(n log n)", "No", "In place"]
            ] },
            { "type": "callout", "kind": "example", "title": "Worked example: bubble sort and growth rates", "text": "Bubble sort on {5, 3, 8, 1} (ascending): pass 1 → {3, 5, 1, 8}, pass 2 → {3, 1, 5, 8}, pass 3 → {1, 3, 5, 8}. For n = 10 the comparisons total 9 + 8 + … + 1 = 45. Growth: an O(n²) job taking 2 s for 1,000 records takes 2 × 4² = 32 s for 4,000 records. Binary search over 1,000 sorted records needs at most 10 comparisons (2^10 = 1,024); linear search averages (1,000 + 1) ÷ 2 = 500.5." },
            { "type": "h", "text": "Stability and choosing an algorithm" },
            { "type": "ul", "items": [
              "A **stable sort (安定な整列)** keeps records with equal keys in their original order, which matters when sorting by a second key after a first.",
              "Divide and conquer (分割統治) splits a problem, solves the parts recursively and combines them: quick sort and merge sort both work this way.",
              "Quick sort's worst case appears when the pivot is always the smallest or largest value, for example taking the first element of already-sorted data.",
              "Binary search halves the range each step, so it requires sorted data and random access (an array, not a linked list)."
            ] },
            { "type": "scenario", "situation": "A web shop lists 50,000 products, already sorted by price, and wants to sort them by category while keeping each category in price order.", "question": "What property must the sort have, and which algorithm from the table fits if worst-case speed also matters?", "answer": "It must be stable so products of the same category stay in price order. Merge sort is stable and O(n log n) even in the worst case; quick sort and heap sort are not stable." }
          ],
          "keyTerms": [
            { "term": "O-notation (オーダ記法)", "def": "Describes how running time grows with input size by keeping only the dominant term, e.g. O(n log n)." },
            { "term": "Binary search (2分探索)", "def": "Repeatedly compares with the middle element of a sorted array and halves the range; O(log n)." },
            { "term": "Stable sort (安定な整列)", "def": "A sort that preserves the original order of records whose keys are equal." },
            { "term": "Quick sort (クイックソート)", "def": "Divide-and-conquer sort that partitions around a pivot; average O(n log n), worst O(n²)." },
            { "term": "Merge sort (マージソート)", "def": "Splits the data in half, sorts each half and merges them; O(n log n) always, stable, needs extra memory." },
            { "term": "Divide and conquer (分割統治法)", "def": "Solving a problem by splitting it into smaller subproblems, solving them and combining the results." }
          ],
          "examTips": [
            "Scaling questions: multiply by the growth factor. n grows 4×: O(n) 4×, O(n²) 16×, O(n log n) a little over 4×.",
            "Maximum binary search comparisons = smallest k with 2^k > n (that is, floor(log2 n) + 1).",
            "'Worst case guaranteed O(n log n)' rules out quick sort; 'stable' rules out quick, heap and selection sort.",
            "Insertion sort is the answer when the data is almost sorted already."
          ],
          "sources": [
            { "title": "IPA: Examination syllabus (試験要綱・シラバス)", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html" },
            { "title": "IPA: Fundamental Information Technology Engineer Examination", "url": "https://www.ipa.go.jp/shiken/kubun/fe.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d1-q1", "skill": "1.1.1", "type": "single", "difficulty": "medium",
      "question": "An 8-bit register holds 11110100, a signed value in two's complement (−12). The program performs an arithmetic right shift by 2 bits. What does the register hold afterwards?",
      "options": ["00111101 (61)", "11111101 (−3)", "11010000 (−48)", "01111101 (125)"],
      "answer": [1],
      "explanation": "An arithmetic right shift copies the sign bit into the vacated positions, so 11110100 becomes 11111101, which is 253 − 256 = −3: the same as −12 ÷ 4. 00111101 is the result of a logical shift, which fills with 0s and destroys the sign, and 11010000 is a left shift by 2 (multiplying by 4)."
    },
    {
      "id": "d1-q2", "skill": "1.1.1", "type": "single", "difficulty": "medium",
      "question": "A text file contains 100 ASCII letters and digits and 50 kanji characters, with no line breaks or byte-order mark. How many bytes does it take when saved in UTF-8, assuming each kanji uses the usual length for Japanese characters?",
      "options": ["200", "300", "150", "250"],
      "answer": [3],
      "explanation": "In UTF-8 ASCII characters take 1 byte and common Japanese characters take 3 bytes: 100 × 1 + 50 × 3 = 250 bytes. 200 is the Shift_JIS size (2 bytes per kanji), 300 is UTF-16 (2 bytes for every character), and 150 assumes one byte per character."
    },
    {
      "id": "d1-q3", "skill": "1.1.1", "type": "single", "difficulty": "easy",
      "question": "A scientific program computes x − y where x = 1.234567 and y = 1.234561, both known to 7 significant digits. The result, 0.000006, has only one significant digit left. What is this kind of error called?",
      "options": ["Cancellation (桁落ち)", "Loss of trailing digits (情報落ち)", "Overflow (オーバフロー)", "Truncation error (打切り誤差)"],
      "answer": [0],
      "explanation": "Subtracting two nearly equal values cancels their leading digits, leaving few significant digits: that is cancellation. Loss of trailing digits is the opposite situation, where a tiny number added to a huge one vanishes. Overflow is a result too large for the format, and truncation error comes from stopping an infinite process early."
    },
    {
      "id": "d1-q4", "skill": "1.1.2", "type": "single", "difficulty": "medium",
      "question": "A bank surveyed 200 customers: 120 use its smartphone app, 90 use its web banking site, and 30 use neither. How many customers use both the app and the website?",
      "options": ["10", "30", "40", "50"],
      "answer": [2],
      "explanation": "200 − 30 = 170 customers use at least one channel. By inclusion–exclusion, |app ∩ web| = 120 + 90 − 170 = 40. 10 forgets to remove the 30 non-users (120 + 90 − 200), giving an answer that does not satisfy the totals."
    },
    {
      "id": "d1-q5", "skill": "1.1.2", "type": "multi", "difficulty": "medium",
      "question": "Which two expressions are always equal to NOT (A OR B)? Select TWO.",
      "options": ["(NOT A) AND (NOT B)", "(NOT A) OR (NOT B)", "(NOT A) OR B", "A NOR B", "A NAND B"],
      "answer": [0, 3],
      "explanation": "By De Morgan's law, NOT (A OR B) = (NOT A) AND (NOT B), and NOR is by definition the negation of OR. (NOT A) OR (NOT B) is NOT (A AND B), which is NAND; it is true when exactly one input is true, whereas NOT (A OR B) is then false. (NOT A) OR B is the implication A → B."
    },
    {
      "id": "d1-q6", "skill": "1.1.2", "type": "single", "difficulty": "medium",
      "question": "A logistics company estimates that, each year, its warehouse system has a 5% chance of a major outage costing 4,000,000 yen and a 30% chance of a minor outage costing 200,000 yen (independent of each other). What is the expected annual loss from outages?",
      "options": ["4,200,000 yen", "260,000 yen", "2,100,000 yen", "60,000 yen"],
      "answer": [1],
      "explanation": "Expected value = Σ cost × probability = 0.05 × 4,000,000 + 0.3 × 200,000 = 200,000 + 60,000 = 260,000 yen. 4,200,000 yen simply adds the costs and ignores probability, and 60,000 yen counts only the minor outage. A support contract would be worthwhile on average only if it costs less than about 260,000 yen a year."
    },
    {
      "id": "d1-q7", "skill": "1.1.2", "type": "single", "difficulty": "easy",
      "question": "A factory wants to give each of its 1,000 product types a unique fixed-length binary code. What is the minimum number of bits per code?",
      "options": ["10", "9", "11", "1,000"],
      "answer": [0],
      "explanation": "k bits give 2^k distinct codes, so we need the smallest k with 2^k ≥ 1,000: 2^9 = 512 is too few and 2^10 = 1,024 is enough, so 10 bits. 9 bits would leave 488 product types without a code."
    },
    {
      "id": "d1-q8", "skill": "1.2.1", "type": "single", "difficulty": "medium",
      "question": "The keys 40, 20, 60, 10, 30, 50, 70 are inserted in that order into an empty binary search tree. In what order does a postorder traversal (left subtree, right subtree, then node) visit the keys?",
      "options": ["40, 20, 10, 30, 60, 50, 70", "10, 20, 30, 40, 50, 60, 70", "40, 20, 60, 10, 30, 50, 70", "10, 30, 20, 50, 70, 60, 40"],
      "answer": [3],
      "explanation": "The tree has 40 at the root, 20 and 60 as its children, and 10, 30, 50, 70 as leaves. Postorder visits a node after both its subtrees: 10, 30, 20 (left subtree), 50, 70, 60 (right subtree), then 40. The first option is preorder, the second is inorder (always sorted for a BST), and the third is level order."
    },
    {
      "id": "d1-q9", "skill": "1.2.1", "type": "single", "difficulty": "hard",
      "question": "A priority queue is held as a min-heap in an array indexed from 1 (the children of index i are at 2i and 2i + 1): {3, 8, 5, 12, 9, 7}. The value 4 is inserted using the usual method (add at the end, then sift up). What is the array afterwards?",
      "options": ["{3, 8, 5, 12, 9, 7, 4}", "{4, 8, 3, 12, 9, 7, 5}", "{3, 8, 4, 12, 9, 7, 5}", "{3, 4, 5, 8, 9, 7, 12}"],
      "answer": [2],
      "explanation": "4 goes to index 7, whose parent is index 3 (value 5). 4 < 5, so they swap: index 3 = 4, index 7 = 5. The new parent is index 1 (value 3); 3 < 4, so sifting stops. Leaving 4 at the end breaks the heap rule under 5, and the root 3 is still the smallest, so it must not move."
    },
    {
      "id": "d1-q10", "skill": "1.2.2", "type": "multi", "difficulty": "medium",
      "question": "Which two statements about searching and sorting are correct? Select TWO.",
      "options": [
        "Quick sort's worst-case time complexity is O(n log n)",
        "Binary search can be used only on data that is already sorted",
        "Bubble sort on 10 elements makes 90 comparisons in the worst case",
        "Searching a well-designed hash table takes O(1) time on average",
        "Linear search on sorted data takes O(log n) time on average"
      ],
      "answer": [1, 3],
      "explanation": "Binary search relies on order to discard half the range each step, and hashing computes a key's slot directly, so lookups are O(1) on average. Quick sort degrades to O(n²) with bad pivots. Bubble sort makes n(n − 1) ÷ 2 = 45 comparisons for 10 elements, not 90. Linear search is O(n) whether or not the data is sorted."
    },
    {
      "id": "d1-q11", "skill": "1.2.2", "type": "single", "difficulty": "medium",
      "question": "A nightly report uses an O(n²) algorithm and takes 2 seconds for 1,000 records. Assuming the time grows exactly in proportion to n², about how long will it take for 4,000 records?",
      "options": ["8 seconds", "32 seconds", "16 seconds", "64 seconds"],
      "answer": [1],
      "explanation": "n grows by a factor of 4, so n² grows by 4² = 16: 2 × 16 = 32 seconds. 8 seconds treats the algorithm as linear (O(n)), and 16 seconds forgets to multiply by the original 2 seconds."
    }
  ]
};
