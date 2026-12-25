/* Domain 7: 科目B (algorithms, programming in the pseudo-language, security scenarios). Our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d7"] = {
 "id": "d7",
 "number": 7,
 "title": "科目B: Algorithms, Programming and Security Scenarios",
 "weight": 33,
 "summary": "科目B is the second part of the exam: 20 questions in 100 minutes, about 5 minutes each. Sixteen questions give you a short program in IPA's pseudo-language (擬似言語) and ask you to trace it, predict its output or fill in a missing line; four questions describe an information security situation at a company and ask for the best action. Nothing here needs a real programming language: what it needs is the habit of tracing code carefully on paper, line by line, with a trace table (トレース表). This domain teaches the notation, the classic algorithms the questions are built on, and a method for the security scenarios.",
 "objectives": [
  "Read every construct of the pseudo-language: declarations, assignment, if/elseif, while, for, arrays indexed from 1, functions and procedures.",
  "Trace loops and nested loops with a trace table and count how many times a line runs.",
  "Trace and complete linear search, binary search, bubble, selection and insertion sort.",
  "Follow recursion, stacks, queues and array-based linked lists through several steps.",
  "Choose the best response in a security scenario using least privilege, the incident-response order and data-handling rules."
 ],
 "tasks": [
  {
   "id": "7.1",
   "title": "Read and trace programs written in the pseudo-language",
   "lessons": [
    {
     "id": "7.1.1",
     "skill": "Read the pseudo-language notation and predict what a short function returns.",
     "title": "Reading the Pseudo-Language (擬似言語の読み方)",
     "minutes": 16,
     "content": [
      {
       "type": "p",
       "text": "In 科目B every programming question uses the same **pseudo-language (擬似言語)** that IPA publishes with the exam guidelines, so you never need Java, Python or C. The real exam writes it with Japanese wording (for example a loop reads `i を 1 から n まで 1 ずつ増やす`); this course uses the same structure with English keywords, so the skill carries over directly. Read the official notation sheet once before the exam: it is short and it is shown again on screen during the test."
      },
      {
       "type": "h",
       "text": "The notation at a glance"
      },
      {
       "type": "table",
       "headers": [
        "Construct",
        "Our style",
        "What to watch"
       ],
       "rows": [
        [
         "Function / procedure header",
         "`○ function name(integer: n) → integer` / `○ procedure name(...)`",
         "A function returns a value; a procedure does not. ○ marks the header (宣言)."
        ],
        [
         "Declaration (変数宣言)",
         "`integer: x ← 0`, `integer array: data ← {3, 1, 2}`",
         "Variables may start with a value. **Arrays start at index 1**, not 0."
        ],
        [
         "Assignment (代入)",
         "`x ← x + 1`",
         "← copies the value on the right into the variable on the left."
        ],
        [
         "Selection (選択処理)",
         "`if (...)` / `elseif (...)` / `else` / `endif`",
         "Only the first true branch runs."
        ],
        [
         "Loops (繰返し処理)",
         "`while (...)` … `endwhile`; `do` … `while (...)`; `for (i from 1 to n step 1)` … `endfor`",
         "`while` tests first (may run zero times); `do … while` runs at least once."
        ],
        [
         "Operators",
         "`+ − × ÷ mod`, `= ≠ < ≤ > ≥`, `and or not`",
         "Integer ÷ integer truncates (17 ÷ 5 = 3); `mod` is the remainder (17 mod 5 = 2)."
        ]
       ]
      },
      {
       "type": "h",
       "text": "A first function"
      },
      {
       "type": "table",
       "headers": [
        "Line",
        "Pseudo-language (擬似言語)"
       ],
       "rows": [
        [
         "1",
         "`○ function maxOf(integer array: data) → integer`"
        ],
        [
         "2",
         "`  integer: best ← data[1]`"
        ],
        [
         "3",
         "`  integer: i`"
        ],
        [
         "4",
         "`  for (i from 2 to length(data) step 1)`"
        ],
        [
         "5",
         "`    if (data[i] > best)`"
        ],
        [
         "6",
         "`      best ← data[i]`"
        ],
        [
         "7",
         "`    endif`"
        ],
        [
         "8",
         "`  endfor`"
        ],
        [
         "9",
         "`  return best`"
        ]
       ]
      },
      {
       "type": "p",
       "text": "Called as `maxOf({4, 9, 2, 9, 7})`, `best` starts at 4, becomes 9 at i = 2, and stays 9 because the test is `>` and not `≥`: the second 9 does not replace the first. The function returns **9**. If the question asked for the position of the maximum, that `>` versus `≥` choice would decide whether you get 2 or 4, which is exactly the kind of detail 科目B tests."
      },
      {
       "type": "callout",
       "kind": "exam-tip",
       "title": "Read the header first",
       "text": "Before tracing, note the parameter types, the return type and whether arrays are passed in. Then note the loop bounds: `from 2 to length(data)` means the loop body runs length − 1 times. Off-by-one boundaries are the most common trap."
      },
      {
       "type": "scenario",
       "situation": "A question shows a loop `for (i from 1 to length(a) step 1)` that reads `a[i + 1]` inside the body.",
       "question": "What is wrong, and how would a fill-in-the-blank question expect you to fix it?",
       "answer": "On the last pass i = length(a), so `a[i + 1]` is outside the array. The usual fix is to stop one earlier: `for (i from 1 to length(a) − 1 step 1)`. When an option makes an index leave the range 1 … length, it is almost always wrong."
      }
     ],
     "keyTerms": [
      {
       "term": "Pseudo-language (擬似言語)",
       "def": "IPA's language-neutral notation for algorithms, used in every 科目B programming question."
      },
      {
       "term": "Assignment (代入) ←",
       "def": "Copies the value of the right-hand expression into the variable on the left."
      },
      {
       "term": "Function vs procedure",
       "def": "A function returns a value with `return`; a procedure only performs steps (or changes arrays passed to it)."
      },
      {
       "term": "Array index from 1",
       "def": "The first element is data[1] and the last is data[length(data)]."
      },
      {
       "term": "Integer division (÷) and mod",
       "def": "For integers, ÷ drops the fraction and mod gives the remainder: 17 ÷ 5 = 3, 17 mod 5 = 2."
      },
      {
       "term": "Pre-test vs post-test loop",
       "def": "`while` checks before each pass and may run zero times; `do … while` checks after and runs at least once."
      }
     ],
     "examTips": [
      "Budget about 5 minutes per 科目B question; skip and flag a long trace rather than sinking 15 minutes into it.",
      "Watch `>` versus `≥` in comparisons: it decides which of two equal values wins.",
      "Arrays start at 1. An option that touches index 0 or length + 1 is a red flag.",
      "Check the official pseudo-language sheet on the IPA site before exam day so the Japanese wording feels familiar."
     ],
     "sources": [
      {
       "title": "IPA: exam syllabus and sample questions (試験要綱・シラバス)",
       "url": "https://www.ipa.go.jp/shiken/syllabus/index.html"
      },
      {
       "title": "IPA: Fundamental Information Technology Engineer Examination (基本情報技術者試験)",
       "url": "https://www.ipa.go.jp/shiken/kubun/fe.html"
      }
     ]
    },
    {
     "id": "7.1.2",
     "skill": "Trace loops and nested loops with a trace table and count how many times a statement runs.",
     "title": "Tracing Loops and Arrays with Trace Tables (トレース表)",
     "minutes": 16,
     "content": [
      {
       "type": "p",
       "text": "A **trace table (トレース表)** is a grid with one column per variable and one row per step. Writing it down feels slow, but in 科目B it is faster than re-reading the code three times, and it catches the off-by-one mistakes that the wrong options are built from."
      },
      {
       "type": "table",
       "headers": [
        "Line",
        "Pseudo-language (擬似言語)"
       ],
       "rows": [
        [
         "1",
         "`○ function digitSum(integer: x) → integer`"
        ],
        [
         "2",
         "`  integer: s ← 0`"
        ],
        [
         "3",
         "`  while (x > 0)`"
        ],
        [
         "4",
         "`    s ← s + (x mod 10)`"
        ],
        [
         "5",
         "`    x ← x ÷ 10`"
        ],
        [
         "6",
         "`  endwhile`"
        ],
        [
         "7",
         "`  return s`"
        ]
       ]
      },
      {
       "type": "table",
       "headers": [
        "Pass",
        "x mod 10",
        "s after line 4",
        "x after line 5"
       ],
       "rows": [
        [
         "start",
         "–",
         "0",
         "4072"
        ],
        [
         "1",
         "2",
         "2",
         "407"
        ],
        [
         "2",
         "7",
         "9",
         "40"
        ],
        [
         "3",
         "0",
         "9",
         "4"
        ],
        [
         "4",
         "4",
         "13",
         "0"
        ]
       ]
      },
      {
       "type": "p",
       "text": "`digitSum(4072)` returns **13**. The loop stops when x becomes 0, so it runs once per digit: four passes. Notice that the 0 digit still costs a pass; an option of 3 passes is the classic trap."
      },
      {
       "type": "h",
       "text": "Counting how often a line runs"
      },
      {
       "type": "ul",
       "items": [
        "A single loop `for (i from 1 to n step 1)` runs its body **n** times.",
        "Two independent nested loops over 1 … n run the inner body **n × n** times.",
        "If the inner loop is `for (j from i + 1 to n step 1)`, the inner body runs (n − 1) + (n − 2) + … + 1 = **n(n − 1) ÷ 2** times; with `from i to n` it is **n(n + 1) ÷ 2**.",
        "Try a tiny case (n = 3) by hand and check which formula matches before you choose."
       ]
      },
      {
       "type": "callout",
       "kind": "example",
       "title": "Worked count",
       "text": "For a = {3, 7, 5, 5, 7} and a nested loop `for i from 1 to n − 1`, `for j from i + 1 to n` that counts pairs with a[i] + a[j] = 10, the comparison runs 5 × 4 ÷ 2 = 10 times and finds 3 pairs: (a[1], a[2]), (a[1], a[5]) and (a[3], a[4])."
      },
      {
       "type": "scenario",
       "situation": "A 科目B question asks for the value printed after a loop that updates two variables at once, and four options differ only by one step.",
       "question": "What is the safest way to answer within the time budget?",
       "answer": "Build a short trace table with a row per pass, and record the variables after every assignment, in program order. Stop as soon as the loop condition fails and read the value off the last row. Options that differ by one step usually match a trace that ran one pass too many or too few."
      }
     ],
     "keyTerms": [
      {
       "term": "Trace table (トレース表)",
       "def": "A table of variable values after each step, used to follow a program by hand."
      },
      {
       "term": "Loop condition",
       "def": "The test that decides whether another pass runs; trace it before each pass of a while loop."
      },
      {
       "term": "Off-by-one error",
       "def": "A loop or index that runs one step too many or too few; the most common 科目B trap."
      },
      {
       "term": "Nested loop count",
       "def": "How many times the inner body runs: n × n for independent loops, n(n − 1) ÷ 2 for j from i + 1 to n."
      },
      {
       "term": "Loop invariant",
       "def": "A statement that is true before and after every pass, such as 's holds the sum of the digits removed so far'."
      }
     ],
     "examTips": [
      "Write the trace table in the order assignments happen, not the order variables were declared.",
      "When a question asks 'how many times is line N executed', test n = 3 by hand and match the formula.",
      "Remember that a `while` loop with a false condition at the start runs zero times."
     ],
     "sources": [
      {
       "title": "IPA: exam syllabus and sample questions (試験要綱・シラバス)",
       "url": "https://www.ipa.go.jp/shiken/syllabus/index.html"
      },
      {
       "title": "IPA: Fundamental Information Technology Engineer Examination (基本情報技術者試験)",
       "url": "https://www.ipa.go.jp/shiken/kubun/fe.html"
      }
     ]
    }
   ]
  },
  {
   "id": "7.2",
   "title": "Trace and complete classic algorithms",
   "lessons": [
    {
     "id": "7.2.1",
     "skill": "Trace and complete search and sort algorithms written in the pseudo-language.",
     "title": "Sorting and Searching in the Pseudo-Language",
     "minutes": 18,
     "content": [
      {
       "type": "p",
       "text": "Many 科目B programs are versions of a handful of classic algorithms. If you recognise **binary search (2分探索)** or **bubble sort (バブルソート)** in the first three lines, you already know what the missing line must do, and the trace becomes a check rather than a discovery."
      },
      {
       "type": "table",
       "headers": [
        "Line",
        "Pseudo-language (擬似言語)"
       ],
       "rows": [
        [
         "1",
         "`○ function binSearch(integer array: data, integer: target) → integer`"
        ],
        [
         "2",
         "`  integer: low ← 1`"
        ],
        [
         "3",
         "`  integer: high ← length(data)`"
        ],
        [
         "4",
         "`  integer: mid`"
        ],
        [
         "5",
         "`  while (low ≤ high)`"
        ],
        [
         "6",
         "`    mid ← (low + high) ÷ 2`"
        ],
        [
         "7",
         "`    if (data[mid] = target)`"
        ],
        [
         "8",
         "`      return mid`"
        ],
        [
         "9",
         "`    elseif (data[mid] < target)`"
        ],
        [
         "10",
         "`      low ← mid + 1`"
        ],
        [
         "11",
         "`    else`"
        ],
        [
         "12",
         "`      high ← mid − 1`"
        ],
        [
         "13",
         "`    endif`"
        ],
        [
         "14",
         "`  endwhile`"
        ],
        [
         "15",
         "`  return −1`"
        ]
       ]
      },
      {
       "type": "table",
       "headers": [
        "Step",
        "low",
        "high",
        "mid",
        "data[mid]",
        "Decision"
       ],
       "rows": [
        [
         "1",
         "1",
         "8",
         "4",
         "12",
         "12 < 23, so low ← 5"
        ],
        [
         "2",
         "5",
         "8",
         "6",
         "23",
         "found: return 6"
        ]
       ]
      },
      {
       "type": "p",
       "text": "With data = {2, 5, 8, 12, 16, 23, 38, 41} and target 23, the search needs only two probes. Binary search requires **sorted data** and halves the range each time, so a list of 1,000 items needs at most about 10 probes (2¹⁰ = 1,024)."
      },
      {
       "type": "h",
       "text": "Bubble sort and counting swaps"
      },
      {
       "type": "table",
       "headers": [
        "Line",
        "Pseudo-language (擬似言語)"
       ],
       "rows": [
        [
         "1",
         "`○ procedure bubbleSort(integer array: data)`"
        ],
        [
         "2",
         "`  integer: i, j, tmp`"
        ],
        [
         "3",
         "`  for (i from length(data) down to 2 step 1)`"
        ],
        [
         "4",
         "`    for (j from 1 to i − 1 step 1)`"
        ],
        [
         "5",
         "`      if (data[j] > data[j + 1])`"
        ],
        [
         "6",
         "`        tmp ← data[j]`"
        ],
        [
         "7",
         "`        data[j] ← data[j + 1]`"
        ],
        [
         "8",
         "`        data[j + 1] ← tmp`"
        ],
        [
         "9",
         "`      endif`"
        ],
        [
         "10",
         "`    endfor`"
        ],
        [
         "11",
         "`  endfor`"
        ]
       ]
      },
      {
       "type": "p",
       "text": "For {5, 3, 8, 1} the passes give {3, 5, 1, 8}, then {3, 1, 5, 8}, then {1, 3, 5, 8}: 4 swaps in total. A shortcut: bubble sort makes exactly one swap per **inversion** (a pair that is out of order), and {5, 3, 8, 1} has four inversions: (5,3), (5,1), (3,1), (8,1)."
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "The three-line swap",
       "text": "A swap needs a temporary variable: `tmp ← data[j]`, `data[j] ← data[j + 1]`, `data[j + 1] ← tmp`. An option that writes `data[j] ← data[j + 1]` first and then `data[j + 1] ← data[j]` copies one value twice and loses the other."
      },
      {
       "type": "scenario",
       "situation": "A fill-in-the-blank question shows insertion sort with the inner loop condition missing: `while (j ≥ 1 and [a])`, shifting larger elements right.",
       "question": "Which condition sorts in ascending order and keeps equal elements in their original order?",
       "answer": "`data[j] > key`. It shifts only strictly larger elements, so equal values are not jumped over (a stable sort). `data[j] ≥ key` still sorts but breaks stability, and `data[j] < key` sorts in descending order."
      }
     ],
     "keyTerms": [
      {
       "term": "Linear search (線形探索)",
       "def": "Checks elements one by one; up to n comparisons; works on unsorted data."
      },
      {
       "term": "Binary search (2分探索)",
       "def": "Halves a sorted range each probe; at most about log₂ n probes."
      },
      {
       "term": "Bubble sort (バブルソート)",
       "def": "Repeatedly swaps adjacent out-of-order pairs; the largest value bubbles to the end each pass; O(n²)."
      },
      {
       "term": "Selection sort (選択ソート)",
       "def": "Finds the minimum of the unsorted part and swaps it to the front each pass; O(n²)."
      },
      {
       "term": "Insertion sort (挿入ソート)",
       "def": "Inserts each element into the sorted part on its left; fast on nearly sorted data."
      },
      {
       "term": "Inversion",
       "def": "A pair of positions i < j with data[i] > data[j]; bubble sort swaps once per inversion."
      },
      {
       "term": "Stable sort (安定ソート)",
       "def": "A sort that keeps equal keys in their original relative order."
      }
     ],
     "examTips": [
      "Identify the algorithm from its skeleton before tracing; the blank usually completes the textbook step.",
      "For binary search, write low, high and mid in a table; compute mid with truncating division.",
      "Count bubble sort swaps by counting inversions instead of simulating every pass."
     ],
     "sources": [
      {
       "title": "IPA: exam syllabus and sample questions (試験要綱・シラバス)",
       "url": "https://www.ipa.go.jp/shiken/syllabus/index.html"
      },
      {
       "title": "IPA: Fundamental Information Technology Engineer Examination (基本情報技術者試験)",
       "url": "https://www.ipa.go.jp/shiken/kubun/fe.html"
      }
     ]
    },
    {
     "id": "7.2.2",
     "skill": "Follow recursion, stacks, queues and array-based linked lists through several steps.",
     "title": "Recursion, Stacks, Queues and Linked Lists in the Pseudo-Language",
     "minutes": 18,
     "content": [
      {
       "type": "p",
       "text": "The second family of 科目B programs works on structures rather than plain arrays: **recursion (再帰)**, **stacks (スタック, LIFO)**, **queues (キュー, FIFO)** and **linked lists (連結リスト)** stored in parallel arrays. Each one has a fixed pattern you can trace mechanically."
      },
      {
       "type": "table",
       "headers": [
        "Line",
        "Pseudo-language (擬似言語)"
       ],
       "rows": [
        [
         "1",
         "`○ function power(integer: b, integer: e) → integer`"
        ],
        [
         "2",
         "`  if (e = 0)`"
        ],
        [
         "3",
         "`    return 1`"
        ],
        [
         "4",
         "`  elseif (e mod 2 = 0)`"
        ],
        [
         "5",
         "`    integer: h ← power(b, e ÷ 2)`"
        ],
        [
         "6",
         "`    return h × h`"
        ],
        [
         "7",
         "`  else`"
        ],
        [
         "8",
         "`    return b × power(b, e − 1)`"
        ],
        [
         "9",
         "`  endif`"
        ]
       ]
      },
      {
       "type": "table",
       "headers": [
        "Call",
        "Branch taken",
        "Returns"
       ],
       "rows": [
        [
         "power(2, 10)",
         "even: h ← power(2, 5)",
         "32 × 32 = 1024"
        ],
        [
         "power(2, 5)",
         "odd: 2 × power(2, 4)",
         "2 × 16 = 32"
        ],
        [
         "power(2, 4)",
         "even: h ← power(2, 2)",
         "4 × 4 = 16"
        ],
        [
         "power(2, 2)",
         "even: h ← power(2, 1)",
         "2 × 2 = 4"
        ],
        [
         "power(2, 1)",
         "odd: 2 × power(2, 0)",
         "2"
        ],
        [
         "power(2, 0)",
         "base case",
         "1"
        ]
       ]
      },
      {
       "type": "p",
       "text": "Trace recursion as a stack of calls: write each call on a new line going down, then fill in return values going back up. Here `power(2, 10)` makes **6 calls** in total and returns 1024. Always find the **base case (終了条件)** first; a recursive call that never reaches it is the bug in many fill-in questions."
      },
      {
       "type": "h",
       "text": "A linked list in two arrays"
      },
      {
       "type": "table",
       "headers": [
        "Index",
        "value",
        "next"
       ],
       "rows": [
        [
         "1",
         "D",
         "0"
        ],
        [
         "2",
         "A",
         "4"
        ],
        [
         "3",
         "C",
         "1"
        ],
        [
         "4",
         "B",
         "3"
        ]
       ]
      },
      {
       "type": "p",
       "text": "With `head ← 2`, the list reads A (2) → B (4) → C (3) → D (1) → end, because next = 0 means 'no next element'. To delete C you change one pointer: `next[4] ← next[3]`, so B now points to D. To insert a new element X after A stored at index 5: `next[5] ← next[2]` first, then `next[2] ← 5`. Doing those two in the other order loses the rest of the list."
      },
      {
       "type": "callout",
       "kind": "definition",
       "title": "Stack and queue in one line each",
       "text": "A **stack** adds and removes at the same end (push, pop: last in, first out). A **queue** adds at the back and removes at the front (enqueue, dequeue: first in, first out). A circular queue (リングバッファ) wraps its index with `mod` so the array is reused."
      },
      {
       "type": "scenario",
       "situation": "Values are processed with push 1, push 2, pop, push 3, push 4, pop, pop, push 5.",
       "question": "In what order are values popped, and what is left on the stack?",
       "answer": "Popped: 2, then 4, then 3. Left on the stack: 1 at the bottom and 5 on top. A queue doing the same operations would remove 1, 2 and 3 instead."
      }
     ],
     "keyTerms": [
      {
       "term": "Recursion (再帰)",
       "def": "A function that calls itself on a smaller input until it reaches a base case."
      },
      {
       "term": "Base case (終了条件)",
       "def": "The input for which a recursive function returns without calling itself."
      },
      {
       "term": "Stack (スタック)",
       "def": "Last in, first out; push adds to the top, pop removes from the top."
      },
      {
       "term": "Queue (キュー)",
       "def": "First in, first out; enqueue adds at the back, dequeue removes from the front."
      },
      {
       "term": "Linked list (連結リスト)",
       "def": "Elements joined by pointers; in the pseudo-language usually a value array plus a next array, with 0 meaning the end."
      },
      {
       "term": "Circular queue (リングバッファ)",
       "def": "A queue in a fixed array whose indexes wrap around with mod."
      }
     ],
     "examTips": [
      "For recursion, draw the call tree; the number of calls is the number of nodes.",
      "When inserting into a linked list, set the new element's next pointer before redirecting the old one.",
      "Check whether a question's structure is LIFO or FIFO before tracing a sequence of operations."
     ],
     "sources": [
      {
       "title": "IPA: exam syllabus and sample questions (試験要綱・シラバス)",
       "url": "https://www.ipa.go.jp/shiken/syllabus/index.html"
      },
      {
       "title": "IPA: Fundamental Information Technology Engineer Examination (基本情報技術者試験)",
       "url": "https://www.ipa.go.jp/shiken/kubun/fe.html"
      }
     ]
    }
   ]
  },
  {
   "id": "7.3",
   "title": "Judge information security scenarios",
   "lessons": [
    {
     "id": "7.3.1",
     "skill": "Choose the best action in a company information security scenario (incident response, access control, data handling).",
     "title": "Information Security Scenarios (情報セキュリティ)",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "Four of the 20 科目B questions are short case studies: a company, a few people, a system and an event (a lost laptop, a suspicious email, an audit finding). You choose the **most appropriate** action or measure. Unlike 科目A, the question rewards judgement: several options may sound reasonable, but only one fits the organisation's rules and the order in which things should happen."
      },
      {
       "type": "h",
       "text": "Principles that decide most answers"
      },
      {
       "type": "table",
       "headers": [
        "Principle",
        "What it means in a scenario"
       ],
       "rows": [
        [
         "Least privilege (最小権限)",
         "Give each person only the access their task needs, for only as long as they need it; use individual, not shared, accounts."
        ],
        [
         "Report first (報告・連絡)",
         "A staff member who finds an incident reports it at once to the security team or CSIRT through the agreed channel, rather than fixing it alone or waiting."
        ],
        [
         "Incident order",
         "Detect and report → contain (for example isolate the PC from the network but keep it powered on for evidence) → eradicate → recover → review and prevent."
        ],
        [
         "Confidentiality, integrity, availability (CIA)",
         "Match the measure to the property at risk: encryption for confidentiality, hashes and signatures for integrity, backups and redundancy for availability."
        ],
        [
         "Defence in depth (多層防御)",
         "Combine measures (MFA, patching, logging, training) instead of relying on one control."
        ]
       ]
      },
      {
       "type": "ol",
       "items": [
        "Identify the asset and who owns it.",
        "Identify the threat and which CIA property it affects.",
        "Check what the company's own rules in the scenario say: they override general habits.",
        "Prefer the option that stops harm now and preserves evidence; reject options that hide the incident or destroy logs."
       ]
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "Classic wrong answers",
       "text": "Sending a password-protected ZIP and then the password in a second email (often called PPAP) to the same address; reformatting an infected PC before reporting; sharing one administrator account 'for convenience'; contacting affected customers yourself before the incident team has assessed the case."
      },
      {
       "type": "scenario",
       "situation": "A sales employee leaves a company laptop holding a customer list on a train. The disk is encrypted and the laptop is locked with a PIN.",
       "question": "What should the employee do first?",
       "answer": "Report the loss immediately to the security team or CSIRT according to the incident procedure. The team can disable the account and certificates, try remote lock or wipe, judge whether the encryption makes a data breach unlikely and decide whether notification to the Personal Information Protection Commission is required. Waiting to see if the laptop turns up loses time; buying a replacement or telling customers directly skips the assessment."
      }
     ],
     "keyTerms": [
      {
       "term": "CSIRT",
       "def": "Computer Security Incident Response Team: the group that receives incident reports and coordinates the response."
      },
      {
       "term": "Least privilege (最小権限の原則)",
       "def": "Granting only the minimum access needed for a task, for the minimum time."
      },
      {
       "term": "Containment (封じ込め)",
       "def": "Limiting the spread of an incident, for example by disconnecting an infected PC from the network."
      },
      {
       "term": "Evidence preservation (証拠保全)",
       "def": "Keeping logs, memory and disks unchanged so the cause can be analysed."
      },
      {
       "term": "Multi-factor authentication (多要素認証)",
       "def": "Combining two or more of knowledge, possession and inherence factors at login."
      },
      {
       "term": "Information security policy (情報セキュリティポリシー)",
       "def": "The organisation's rules on handling information; in a scenario it decides which action is correct."
      }
     ],
     "examTips": [
      "Read the company's rules in the scenario text first; the right answer applies them.",
      "Prefer report → contain → recover; options that skip reporting are almost always wrong.",
      "Disconnect from the network but do not power off or wipe a suspected malware-infected PC before the team says so."
     ],
     "sources": [
      {
       "title": "IPA: 10 Major Security Threats (情報セキュリティ10大脅威)",
       "url": "https://www.ipa.go.jp/security/10threats/index.html"
      },
      {
       "title": "IPA: Fundamental Information Technology Engineer Examination (基本情報技術者試験)",
       "url": "https://www.ipa.go.jp/shiken/kubun/fe.html"
      }
     ]
    }
   ]
  }
 ],
 "quiz": [
  {
   "id": "d7-q1",
   "skill": "7.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "The function below is called with a = {3, 4, 0, 9, 12, 7}. What does it return?\n`○ function f(integer array: a) → integer`\n`  integer: k ← 0`\n`  integer: i`\n`  for (i from 1 to length(a) step 1)`\n`    if (a[i] mod 3 = 0 and a[i] ≠ 0)`\n`      k ← k + a[i]`\n`    endif`\n`  endfor`\n`  return k`",
   "options": [
    "24",
    "3",
    "4",
    "31"
   ],
   "answer": [
    0
   ],
   "explanation": "The function adds the non-zero multiples of 3: 3 + 9 + 12 = 24. The answer 3 is the number of such elements, which is what the function would return if line 6 were `k ← k + 1`; 0 is excluded by the `a[i] ≠ 0` test."
  },
  {
   "id": "d7-q2",
   "skill": "7.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "After `x ← 17` and `y ← 5`, the statement `z ← x ÷ y × y + x mod y` runs, where ÷ on integers truncates. What is z?",
   "options": [
    "15",
    "2",
    "20",
    "17"
   ],
   "answer": [
    3
   ],
   "explanation": "x ÷ y = 3 (truncated), 3 × 5 = 15 and 17 mod 5 = 2, so z = 15 + 2 = 17. This identity always gives back x. Choosing 15 forgets the remainder term; 20 comes from rounding 3.4 up to 4."
  },
  {
   "id": "d7-q3",
   "skill": "7.1.2",
   "type": "single",
   "difficulty": "medium",
   "question": "What does `g(1230)` return?\n`○ function g(integer: x) → integer`\n`  integer: r ← 0`\n`  while (x > 0)`\n`    r ← r × 10 + (x mod 10)`\n`    x ← x ÷ 10`\n`  endwhile`\n`  return r`",
   "options": [
    "3210",
    "123",
    "321",
    "32"
   ],
   "answer": [
    2
   ],
   "explanation": "Trace: (r, x) = (0, 123), (3, 12), (32, 1), (321, 0). The first pass adds the digit 0, which makes r = 0, so the leading zero disappears and the result is 321. 3210 would need the trailing 0 to survive at the front, which an integer cannot hold."
  },
  {
   "id": "d7-q4",
   "skill": "7.1.2",
   "type": "single",
   "difficulty": "medium",
   "question": "In the code below n = 6. How many times does line 4 run?\n`for (i from 1 to n step 1)`\n`  for (j from i to n step 1)`\n`    // body`\n`    count ← count + 1`\n`  endfor`\n`endfor`",
   "options": [
    "15",
    "21",
    "36",
    "30"
   ],
   "answer": [
    1
   ],
   "explanation": "The inner loop runs n − i + 1 times: 6 + 5 + 4 + 3 + 2 + 1 = 21 = n(n + 1) ÷ 2. The tempting 15 is n(n − 1) ÷ 2, which applies when j starts at i + 1; 36 would be two independent loops."
  },
  {
   "id": "d7-q5",
   "skill": "7.1.2",
   "type": "single",
   "difficulty": "medium",
   "question": "The function should return the number of runs of equal neighbouring values; for example {1, 1, 2, 2, 2, 1} has 3 runs. Which expression fills [a]?\n`○ function countRuns(integer array: a) → integer`\n`  integer: runs ← 1`\n`  integer: i`\n`  for (i from 2 to length(a) step 1)`\n`    if ([a])`\n`      runs ← runs + 1`\n`    endif`\n`  endfor`\n`  return runs`",
   "options": [
    "a[i] = a[i − 1]",
    "a[i] > a[i − 1]",
    "a[i] ≠ a[i − 1]",
    "a[i] ≠ a[1]"
   ],
   "answer": [
    2
   ],
   "explanation": "A new run starts each time a value differs from the one before it, so the test is a[i] ≠ a[i − 1]; for the example this fires at i = 3 and i = 6, giving 1 + 2 = 3. `a[i] > a[i − 1]` misses runs that start with a smaller value (the final 1), and `a[i] = a[i − 1]` counts repeats instead of changes."
  },
  {
   "id": "d7-q6",
   "skill": "7.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A binary search (low ← 1, high ← length, mid ← (low + high) ÷ 2 truncated; low ← mid + 1 or high ← mid − 1) looks for 9 in {3, 6, 9, 14, 20, 27, 31, 40, 52}. Which values does mid take, in order?",
   "options": [
    "5, 3",
    "4, 2, 3",
    "5, 7, 3",
    "5, 2, 3"
   ],
   "answer": [
    3
   ],
   "explanation": "Step 1: (1 + 9) ÷ 2 = 5, data[5] = 20 > 9, so high = 4. Step 2: (1 + 4) ÷ 2 = 2, data[2] = 6 < 9, so low = 3. Step 3: (3 + 4) ÷ 2 = 3, data[3] = 9: found. Starting with 4 would require rounding the midpoint differently."
  },
  {
   "id": "d7-q7",
   "skill": "7.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "The bubble sort that swaps adjacent elements when data[j] > data[j + 1] sorts {6, 2, 5, 4, 1} into ascending order. How many swaps does it make in total?",
   "options": [
    "6",
    "8",
    "10",
    "7"
   ],
   "answer": [
    1
   ],
   "explanation": "Each swap removes exactly one inversion. The inversions are 6 with 2, 5, 4, 1 (4); 2 with 1 (1); 5 with 4, 1 (2); 4 with 1 (1): 8 in total. 10 is the number of comparisons in the worst case for 5 elements, not the swaps for this input."
  },
  {
   "id": "d7-q8",
   "skill": "7.2.1",
   "type": "multi",
   "difficulty": "medium",
   "question": "Which two statements about binary search on an array are correct? (Select TWO.)",
   "options": [
    "It is faster than linear search on every input.",
    "The array must be sorted on the search key.",
    "It runs in O(n) time.",
    "For 1,000 elements it needs at most about 10 probes.",
    "It is a good choice for a linked list without random access."
   ],
   "answer": [
    1,
    3
   ],
   "explanation": "Binary search needs sorted data, and each probe halves the range, so 1,000 elements need at most 10 probes (2¹⁰ = 1,024): O(log n). It is not faster on every input: if the target is the first element, linear search finds it in one comparison. Without random access to the middle element (a linked list), its advantage disappears."
  },
  {
   "id": "d7-q9",
   "skill": "7.2.2",
   "type": "single",
   "difficulty": "hard",
   "question": "How many times is h called in total, including the first call, when `h(5)` is evaluated?\n`○ function h(integer: n) → integer`\n`  if (n ≤ 1)`\n`    return n`\n`  endif`\n`  return h(n − 1) + h(n − 2)`",
   "options": [
    "5",
    "9",
    "15",
    "8"
   ],
   "answer": [
    2
   ],
   "explanation": "Let c(n) be the calls for h(n): c(0) = c(1) = 1 and c(n) = 1 + c(n − 1) + c(n − 2). So c(2) = 3, c(3) = 5, c(4) = 9, c(5) = 15. The value returned is h(5) = 5, which is the tempting wrong answer: the question asks for calls, not the result."
  },
  {
   "id": "d7-q10",
   "skill": "7.2.2",
   "type": "single",
   "difficulty": "easy",
   "question": "A stack starts empty. The operations are push 1, push 2, pop, push 3, push 4, pop, pop, push 5. In what order are values removed by pop?",
   "options": [
    "2, 4, 3",
    "2, 3, 4",
    "4, 3, 2",
    "1, 2, 3"
   ],
   "answer": [
    0
   ],
   "explanation": "Pop removes the most recently pushed value: after push 1, push 2 the pop returns 2; after push 3, push 4 the pops return 4 then 3. The stack ends holding 1 and 5. '1, 2, 3' is what a queue (FIFO) would remove."
  },
  {
   "id": "d7-q11",
   "skill": "7.2.2",
   "type": "single",
   "difficulty": "hard",
   "question": "A list is stored as value = {\"P\", \"Q\", \"R\", \"S\", \"T\"}, next = {3, 0, 5, 2, 4} with head = 1, where next = 0 marks the end. Which single assignment removes \"T\" from the list and keeps the other elements in order?",
   "options": [
    "next[5] ← 3",
    "next[4] ← 3",
    "head ← 5",
    "next[3] ← 4"
   ],
   "answer": [
    3
   ],
   "explanation": "The list reads P(1) → R(3) → T(5) → S(4) → Q(2). T's predecessor is R at index 3, so R must point to T's successor: next[3] ← next[5] = 4, giving P → R → S → Q. Changing next[5] alters only T's own pointer, which is no longer reachable after the fix anyway."
  },
  {
   "id": "d7-q12",
   "skill": "7.3.1",
   "type": "single",
   "difficulty": "easy",
   "question": "At a design firm, an employee loses a company laptop on a train. The disk is encrypted and the laptop is locked. The security policy says that any loss of equipment must be reported to the CSIRT. What should the employee do first?",
   "options": [
    "Report the loss to the CSIRT immediately",
    "Wait until the next day in case the railway company finds it",
    "Buy a replacement and restore the data from backup",
    "Email the customers on the customer list to warn them"
   ],
   "answer": [
    0
   ],
   "explanation": "The policy, and good practice, require immediate reporting so the CSIRT can revoke credentials, try remote lock or wipe and judge whether notification is needed. Encryption lowers the risk but does not remove the duty to report. Contacting customers directly skips the team's assessment and may spread inaccurate information."
  },
  {
   "id": "d7-q13",
   "skill": "7.3.1",
   "type": "multi",
   "difficulty": "medium",
   "question": "A small company shares project files with an outsourcing partner through a cloud storage folder. An internal audit finds that the folder is shared as 'anyone with the link can view'. Which two measures best fix the problem? (Select TWO.)",
   "options": [
    "Make the share link longer so it is harder to guess",
    "Share the folder only with the partner's named accounts, protected by multi-factor authentication",
    "Send the files as password-protected ZIP files, with the password in a second email",
    "Set an expiry on the partner's access and remove it when the contract ends, with a periodic access review",
    "Give the partner an administrator account on the company's cloud tenant"
   ],
   "answer": [
    1,
    3
   ],
   "explanation": "Restricting access to named, MFA-protected accounts and limiting it in time apply least privilege and make access auditable. A longer link is still a bearer secret anyone can forward. A ZIP password sent to the same mailbox protects little, and an administrator account gives far more access than the task needs."
  },
  {
   "id": "d7-q14",
   "skill": "7.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A logistics company hires a contractor for two months to build monthly reports from one sales table in the production database. Which way of granting access best follows the principle of least privilege?",
   "options": [
    "Let the contractor use the shared database administrator account",
    "Copy the entire database to the contractor's own laptop each month",
    "Create an individual account with read and write permission on the whole database",
    "Create an individual account with read-only permission on that one table, set to expire after two months"
   ],
   "answer": [
    3
   ],
   "explanation": "An individual, read-only, single-table account that expires matches the task exactly and leaves an audit trail. A shared administrator account gives full control and hides who did what; write permission or a full copy grants far more than reporting needs and widens the damage of any mistake or leak."
  }
 ]
};
