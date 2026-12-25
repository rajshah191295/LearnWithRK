/* Coding Interview Patterns track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ci-dp-coins': {
    quiz: [
      { q: 'With coins 1, 4 and 5, how many coins does "largest coin first" (greedy) use for 8, and what is the true minimum?', o: ['Greedy 2, minimum 2', 'Greedy 3, minimum 2', 'Greedy 4, minimum 3', 'Greedy 4, minimum 2'], a: 3,
        why: 'Greedy picks 5 and then three 1s: 4 coins. 4 + 4 uses only 2. One counterexample is enough to rule greedy out.' },
      { q: 'In the fewest-coins table, what does dp[a] mean?', o: ['The fewest coins that make amount a', 'The number of different ways to make a', 'The largest coin that fits into a', 'Whether a can be made at all, as True or False'], a: 0,
        why: 'Defining the state precisely is the first DP step. Counting ways or feasibility are related but different problems with different tables.' },
      { q: 'Why must the table be filled in increasing order of amount?', o: ['Python lists can only grow at the end', 'Larger amounts are more important', 'dp[a] reads dp[a − c], which must already be final', 'To use less memory'], a: 2,
        why: 'Each cell depends on smaller amounts. Filling upwards guarantees those answers are ready when needed.' },
      { q: 'What is the time complexity of the bottom-up fewest-coins DP?', o: ['O(2^amount)', 'O(amount × number of coins)', 'O(amount²)', 'O(number of coins)'], a: 1,
        why: 'For each of the amount values we try each coin once: amount × coins checks, here 8 × 3 = 24.' }
    ],
    tryit: {
      task: '<b>Try it.</b> How many different ways can you pay <b>500 yen</b> using only 10, 50 and 100 yen coins (order does not matter)? Write <code>count_ways(coins, amount)</code>. The answer is 36.',
      hint: 'ways[0] = 1. Loop over the coins in the outer loop and the amounts in the inner loop, adding ways[a − c] to ways[a]. Coins outside means each combination is counted once, not once per order.',
      solution: [
        'def count_ways(coins, amount):',
        '    ways = [1] + [0] * amount        # one way to make 0: no coins',
        '    for c in coins:                  # coins outside: combinations, not orders',
        '        for a in range(c, amount + 1):',
        '            ways[a] += ways[a - c]',
        '    return ways[amount]',
        '',
        'print(count_ways([10, 50, 100], 500))   # 36'
      ].join('\n'),
      lang: 'python'
    }
  },
  'ci-dp-grid': {
    quiz: [
      { q: 'The robot moves only right or down. What is the rule for the number of ways to reach an open square?', o: ['ways = above + left', 'ways = above × left', 'ways = max(above, left) + 1', 'ways = above + left + 1'], a: 0,
        why: 'The last move into the square came either from above or from the left, and those two sets of routes do not overlap, so you add them.' },
      { q: 'What value does a blocked square get in the table?', o: ['1', 'The value of the square above', '0', 'Infinity'], a: 2,
        why: 'No route can pass through a blocked square, so it contributes 0 to its neighbours below and to the right.' },
      { q: 'How many right/down routes does an open 4 × 5 grid have?', o: ['20', '12', '70', '35'], a: 3,
        why: 'Any route has 3 downs and 4 rights, 7 moves in total. Choosing which 3 are downs gives C(7, 3) = 35.' },
      { q: 'How can you reduce the memory of this DP from O(R × C)?', o: ['Use recursion without a cache', 'Keep only one row of length C and update it left to right', 'Store the grid as a string', 'It cannot be reduced'], a: 1,
        why: 'Each row only reads the row above (already in the list) and the square to its left (just updated), so a single row is enough.' }
    ],
    tryit: {
      task: '<b>Try it.</b> Each square of a fictional parking garage has a cost in yen ×100 to cross: [[1, 3, 1, 2], [1, 5, 1, 3], [4, 2, 1, 1], [2, 1, 6, 1]]. Moving only right or down from top-left to bottom-right, write <code>min_cost(grid)</code>. The answer is 9.',
      hint: 'Same table shape as counting paths, but the rule is cost of this square + min(best from above, best from the left). Use infinity for neighbours outside the grid.',
      solution: [
        'COST = [[1, 3, 1, 2],',
        '        [1, 5, 1, 3],',
        '        [4, 2, 1, 1],',
        '        [2, 1, 6, 1]]',
        '',
        'def min_cost(grid):',
        '    R, C = len(grid), len(grid[0])',
        '    best = [[0] * C for _ in range(R)]',
        '    for r in range(R):',
        '        for c in range(C):',
        '            if r == 0 and c == 0:',
        '                best[r][c] = grid[0][0]',
        '            else:',
        '                up = best[r - 1][c] if r > 0 else float("inf")',
        '                left = best[r][c - 1] if c > 0 else float("inf")',
        '                best[r][c] = grid[r][c] + min(up, left)',
        '    return best[R - 1][C - 1]',
        '',
        'print(min_cost(COST))   # 9'
      ].join('\n'),
      lang: 'python'
    }
  },
  'ci-binary-answer': {
    quiz: [
      { q: 'Parcels [3, 8, 2, 6, 5, 4, 7] must ship in order within 3 days. What range does the smallest capacity lie in?', o: ['1 to 35', '3 to 8', '8 to 35', '13 to 21'], a: 2,
        why: 'The truck must carry the heaviest parcel (8), and a capacity equal to the total (35) always works in one day.' },
      { q: 'What property makes binary search on the answer valid?', o: ['The parcels are sorted', 'If a capacity works, every bigger capacity also works', 'The number of days is even', 'The weights are all different'], a: 1,
        why: 'The yes/no check must switch only once (monotonic). The parcels themselves do not need to be sorted.' },
      { q: 'mid = 11 needs 4 days, but only 3 are allowed. What is the next step?', o: ['hi = 11', 'hi = mid − 1', 'Stop: 11 is the answer', 'lo = 12'], a: 3,
        why: '11 fails, and so does everything smaller, so the answer is at least 12: lo = mid + 1.' },
      { q: 'The total weight is 1,000,000,000 kg. About how many checks does the binary search need?', o: ['About 30', 'About 1,000', 'About 1,000,000', 'About 1,000,000,000'], a: 0,
        why: 'Each check halves the range: 2³⁰ is about 1.07 billion, so around 30 checks are enough.' }
    ],
    tryit: {
      task: '<b>Try it.</b> A fictional print shop has jobs of [30, 11, 23, 4, 20] pages and must finish within <b>6 hours</b>. The printer works on one job at a time and moves to the next job only at the start of an hour, so a job of p pages takes ceil(p ÷ speed) hours. Write <code>min_speed(jobs, H)</code>. The answer is 23 pages per hour.',
      hint: 'Search speeds from 1 to max(jobs). The check sums math.ceil(p / speed) over all jobs and compares it with H.',
      solution: [
        'import math',
        '',
        'def hours(jobs, speed):',
        '    return sum(math.ceil(p / speed) for p in jobs)',
        '',
        'def min_speed(jobs, H):',
        '    lo, hi = 1, max(jobs)',
        '    while lo < hi:',
        '        mid = (lo + hi) // 2',
        '        if hours(jobs, mid) <= H:',
        '            hi = mid',
        '        else:',
        '            lo = mid + 1',
        '    return lo',
        '',
        'print(min_speed([30, 11, 23, 4, 20], 6))   # 23'
      ].join('\n'),
      lang: 'python'
    }
  }
});
