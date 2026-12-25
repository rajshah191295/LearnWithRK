/* Coding Interview Patterns track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ci-two-pointers': {
    quiz: [
      { q: 'In the sorted list [2, 4, 7, 9, 11, 15, 18, 21] with target 26, lo points at 2 and hi at 21 (sum 23). What happens next?', o: ['hi moves left, because 21 is the largest', 'lo moves right, because 2 cannot reach 26 with any element', 'Both pointers move inwards', 'The search stops: no pair exists'], a: 1,
        why: '23 is too small. Even the largest element only gives 23 with 2, so 2 can never be part of a pair that sums to 26. Moving lo right is the only way to make the sum bigger.' },
      { q: 'Why must the list be sorted for this two-pointer method?', o: ['So that Python can index it faster', 'So that duplicates are removed', 'So that moving a pointer changes the sum in a known direction', 'So that the answer is always in the middle'], a: 2,
        why: 'Sorting is what makes "too small → move lo right" and "too big → move hi left" safe. On an unsorted list, moving a pointer could make the sum go either way.' },
      { q: 'What is the time and extra memory of two pointers on an already sorted list of n items?', o: ['O(n) time, O(1) memory', 'O(n log n) time, O(1) memory', 'O(n²) time, O(1) memory', 'O(n) time, O(n) memory'], a: 0,
        why: 'Each step moves one pointer inwards, so there are at most n − 1 steps, and only two indexes are stored. If you must sort first, add O(n log n).' },
      { q: 'You also need the original positions of the pair in an unsorted list. Which approach fits best?', o: ['Sort, then two pointers, then report the sorted positions', 'Two pointers directly on the unsorted list', 'Binary search for each element in the unsorted list', 'A hash map from value to original index'], a: 3,
        why: 'Sorting scrambles the positions, and binary search needs sorted data. A hash map keeps original indexes and finds the partner in O(1) on average.' }
    ],
    tryit: {
      task: '<b>Try it.</b> Train departure times (in minutes) are sorted: [5, 12, 20, 26, 33, 41, 50]. Write <code>count_pairs(times, gap)</code> that counts pairs whose difference is <b>at most 15</b> minutes, using two pointers moving in the <b>same direction</b>. The answer for gap = 15 is 10.',
      hint: 'Move a right pointer through the list. For each right, move left forward while times[right] − times[left] &gt; gap. Every index from left to right − 1 then pairs with right.',
      solution: [
        'def count_pairs(times, gap):',
        '    left, count = 0, 0',
        '    for right in range(len(times)):',
        '        while times[right] - times[left] > gap:',
        '            left += 1',
        '        count += right - left      # pairs (left..right-1, right)',
        '    return count',
        '',
        'print(count_pairs([5, 12, 20, 26, 33, 41, 50], 15))   # 10'
      ].join('\n'),
      lang: 'python'
    }
  },
  'ci-sliding-window': {
    quiz: [
      { q: 'For sign-ups [2, 1, 5, 2, 3, 2, 7, 1] and target 9, what is the shortest run of consecutive hours with a total of at least 9?', o: ['1', '3', '2', '4'], a: 2,
        why: 'The run 2 + 7 (hours 5 and 6) is exactly 9 with length 2. No single hour reaches 9 on its own, so 2 is the shortest.' },
      { q: 'Why is the grow-and-shrink loop O(n) even though it has a while loop inside a for loop?', o: ['The while loop runs at most once per step', 'The left edge only moves forward, so it moves at most n times in total', 'Python optimises nested loops automatically', 'The window size is fixed'], a: 1,
        why: 'Across the whole run, left goes from 0 to at most n and never back. All inner iterations together add up to at most n.' },
      { q: 'The values can be negative. What goes wrong with this sliding window?', o: ['Nothing, it still works', 'It becomes O(n²) but stays correct', 'Python raises an error for negative numbers', 'Shrinking may raise the total, so the rule "shrink while total ≥ target" is no longer safe'], a: 3,
        why: 'With negatives, dropping an element can increase the total, so the window logic misses answers. Use prefix sums (often with a monotonic deque) instead.' },
      { q: 'Which question is NOT a natural sliding-window problem?', o: ['The longest substring with no repeated character', 'The best 7-day average of daily sales', 'The two products whose prices are furthest apart anywhere in the list', 'The shortest stretch of a log containing every error code'], a: 2,
        why: 'Furthest apart anywhere is just max − min, not a contiguous run. The other three ask about contiguous ranges, the clue for a window.' }
    ],
    tryit: {
      task: '<b>Try it.</b> Write <code>longest_unique(s)</code> that returns the length of the longest substring with <b>no repeated characters</b>. For "tokyotower" the answer is 5 ("tower").',
      hint: 'Keep a dict of the last index where each character was seen. When the new character was seen inside the window, move left to one past that index.',
      solution: [
        'def longest_unique(s):',
        '    last, left, best = {}, 0, 0',
        '    for right, ch in enumerate(s):',
        '        if ch in last and last[ch] >= left:',
        '            left = last[ch] + 1          # jump past the repeat',
        '        last[ch] = right',
        '        best = max(best, right - left + 1)',
        '    return best',
        '',
        'print(longest_unique("tokyotower"))   # 5  ("tower")'
      ].join('\n'),
      lang: 'python'
    }
  },
  'ci-hash-map': {
    quiz: [
      { q: 'Walking [8, 3, 11, 6, 4, 9] with target 15, at which index is the pair found?', o: ['Index 4 (the 4), pairing with index 2', 'Index 3 (the 6), pairing with the 9', 'Index 5 (the 9), pairing with index 3', 'Index 2 (the 11), pairing with the 4'], a: 0,
        why: 'The 9 comes after the 6, so at index 3 it has not been seen yet. At index 4, x = 4 needs 11, which was stored at index 2.' },
      { q: 'Why store each value in the dictionary only AFTER checking for its partner?', o: ['It is faster', 'Python dictionaries cannot be updated before a lookup', 'So an element is never paired with itself', 'So the dictionary stays sorted'], a: 2,
        why: 'With target 16 and a single 8, storing first would find 8 in the dictionary and pair it with itself. Check first, then store.' },
      { q: 'What is the average time of "x in my_set" for a Python set, and of "x in my_list" for a list?', o: ['O(1) for both', 'O(1) for the set, O(n) for the list', 'O(log n) for both', 'O(n) for the set, O(1) for the list'], a: 1,
        why: 'Sets and dicts are hash tables: O(1) on average. A list must be scanned from the start: O(n).' },
      { q: 'What do you give up when you use a hash map instead of two loops?', o: ['Correctness on duplicates', 'The ability to return indexes', 'Nothing at all', 'Extra memory: O(n) for the dictionary'], a: 3,
        why: 'The classic trade: O(n) extra memory buys O(n) time instead of O(n²). Duplicates and indexes work fine if you check before storing.' }
    ],
    tryit: {
      task: '<b>Try it.</b> A fictional shop logs order IDs: ["A7", "B2", "C9", "B2", "D4", "A7", "B2"]. Write <code>first_repeat(ids)</code> that returns the <b>first ID seen for a second time</b> (here "B2"), in one pass.',
      hint: 'Keep a set of IDs seen so far. The first ID that is already in the set is the answer.',
      solution: [
        'def first_repeat(ids):',
        '    seen = set()',
        '    for x in ids:',
        '        if x in seen:          # O(1) on average',
        '            return x',
        '        seen.add(x)',
        '    return None',
        '',
        'print(first_repeat(["A7", "B2", "C9", "B2", "D4", "A7", "B2"]))   # B2'
      ].join('\n'),
      lang: 'python'
    }
  }
});
