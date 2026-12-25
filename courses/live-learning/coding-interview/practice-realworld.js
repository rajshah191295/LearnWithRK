/* Coding Interview Patterns track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ci-spot-pattern': {
    quiz: [
      { q: '"Find the longest stretch of the log where no user ID repeats." Which pattern should you try first?', o: ['Heap', 'BFS', 'Sliding window with a set or dict', 'Binary search on the answer'], a: 2,
        why: '"Longest stretch" is a contiguous run, and "no repeats" is a condition you can keep with a set while growing and shrinking the window.' },
      { q: '"What is the fewest number of moves for a knight to reach a square?" Which pattern fits?', o: ['BFS: every move costs the same', 'Dynamic programming over the rows', 'A min-heap of size k', 'Two pointers'], a: 0,
        why: 'Each move is one step of equal cost, and the question asks for the fewest: shortest path in an unweighted graph, which is BFS.' },
      { q: 'The limits say n ≤ 200,000. Which complexity should you aim for?', o: ['O(2ⁿ)', 'O(n²)', 'O(n³)', 'O(n log n) or better'], a: 3,
        why: 'n² would be 40 billion steps. O(n log n) is about 3.5 million steps for n = 200,000, which is comfortable.' },
      { q: 'No clue word fits the prompt. What is a good next move?', o: ['Pick the most common pattern and start coding', 'Describe a brute force and its cost, then look for repeated work to remove', 'Ask the interviewer which pattern to use', 'Stay silent until you see the trick'], a: 1,
        why: 'A brute force is a correct baseline and shows your thinking. Repeated lookups suggest a hash map; repeated sub-problems suggest DP; an order to exploit suggests sorting.' }
    ],
    tryit: {
      task: '<b>Try it.</b> Write <code>target(n)</code> that returns the complexity to aim for from the input size, using the limits from the lesson: n ≤ 20 → "O(2^n)", n ≤ 3,000 → "O(n^2)", n ≤ 1,000,000 → "O(n log n)", otherwise "O(log n)". Check it with n = 15, 2,000, 200,000 and 10¹².',
      hint: 'Test the smallest limit first and return as soon as one matches.',
      solution: [
        'def target(n):',
        '    if n <= 20:',
        '        return "O(2^n)"          # every subset is fine',
        '    if n <= 3_000:',
        '        return "O(n^2)"          # nested loops are fine',
        '    if n <= 1_000_000:',
        '        return "O(n log n)"      # sort, hash map, window',
        '    return "O(log n)"            # binary search or a formula',
        '',
        'for n in [15, 2_000, 200_000, 10**12]:',
        '    print(n, target(n))',
        '# 15 O(2^n) | 2000 O(n^2) | 200000 O(n log n) | 1000000000000 O(log n)'
      ].join('\n'),
      lang: 'python'
    }
  },
  'ci-interview-flow': {
    quiz: [
      { q: 'What should a candidate do first after hearing the problem?', o: ['Start coding the optimal solution', 'Write the test cases', 'Ask clarifying questions and agree on an example', 'Explain the time complexity'], a: 2,
        why: 'Clarifying the input, edge cases and expected output prevents solving the wrong problem, which is the most expensive mistake in an interview.' },
      { q: 'Why mention a brute-force solution before optimising?', o: ['It gives a correct baseline and its cost, which you then improve', 'Interviewers require it to be fully coded', 'It is always the final answer', 'It saves time on testing'], a: 0,
        why: 'A stated brute force shows you can solve the problem at all, and its cost tells you what to improve. You usually do not need to code it.' },
      { q: 'For merging meeting slots, which test case catches the bug of writing out[-1][1] = end instead of max(out[-1][1], end)?', o: ['An empty list', 'Two slots that do not overlap', 'A single slot', 'A slot inside another, such as 0–100 and 10–20'], a: 3,
        why: 'With 0–100 then 10–20, the buggy line would shrink the group to 0–20. Nested slots are exactly what max() protects against.' },
      { q: 'You are stuck for a few minutes. What is the best move?', o: ['Keep thinking silently until the idea comes', 'Say what you have tried and where you are stuck, and ask for a hint', 'Change to a different programming language', 'Start again from the beginning without explaining'], a: 1,
        why: 'Interviewers assess how you think and communicate. Saying where you are stuck lets them guide you, and a used hint costs less than silence.' }
    ],
    tryit: {
      task: '<b>Try it.</b> Write the <b>test step</b> for <code>merge(slots)</code> from the lesson: at least five <code>assert</code> lines covering an empty list, one slot, a nested slot, touching slots, slots that do not overlap, and the lesson’s example.',
      hint: 'Think of inputs that break naive code: nested slots break a missing max(), touching slots break "&lt;" instead of "&lt;=", unsorted input breaks a missing sort.',
      solution: [
        'def merge(slots):',
        '    out = []',
        '    for start, end in sorted(slots):',
        '        if out and start <= out[-1][1]:',
        '            out[-1][1] = max(out[-1][1], end)',
        '        else:',
        '            out.append([start, end])',
        '    return [tuple(s) for s in out]',
        '',
        'assert merge([]) == []',
        'assert merge([(5, 8)]) == [(5, 8)]',
        'assert merge([(0, 100), (10, 20)]) == [(0, 100)]          # nested',
        'assert merge([(30, 60), (60, 90)]) == [(30, 90)]          # touching',
        'assert merge([(10, 20), (30, 40)]) == [(10, 20), (30, 40)]  # apart',
        'assert merge([(60, 90), (0, 30), (90, 100), (20, 50)]) == [(0, 50), (60, 100)]',
        'print("all tests pass")'
      ].join('\n'),
      lang: 'python'
    }
  },
  'ci-rate-limiter': {
    quiz: [
      { q: 'Limit 3 per 10 s; accepted requests at 1, 2 and 4 s. A request arrives at 9 s. What happens?', o: ['Accepted, because 9 is a new second', 'Accepted, after the request at 1 s expires', 'Rejected with 429: three requests are already inside (−1, 9]', 'The log is cleared and it is accepted'], a: 2,
        why: 'Nothing has expired yet: the oldest request (1 s) only leaves the window at 11 s. Three are inside, so the limit is reached.' },
      { q: 'Why use collections.deque for the log instead of a list?', o: ['deque sorts the timestamps automatically', 'popleft() on a deque is O(1); list.pop(0) is O(n)', 'A deque uses no memory', 'Lists cannot store floats'], a: 1,
        why: 'Expired timestamps leave from the front. A deque removes from the front in O(1); a list must shift every remaining item.' },
      { q: 'Why was the old limiter slow during the on-sale?', o: ['It counted recent requests by scanning the user’s whole history on every call', 'It used HTTP 429', 'It stored timestamps as integers', 'It used too little memory'], a: 0,
        why: 'Work per call grew with the history size, so the busiest users made every call slower. The deque version does O(1) amortised work.' },
      { q: 'What is the known weakness of a fixed-window counter (reset every 10 s)?', o: ['It cannot reject any request', 'It needs a deque per user', 'It is slower than the sliding log', 'It can let up to twice the limit through around a window boundary'], a: 3,
        why: '3 requests just before the reset and 3 just after all pass: 6 within a fraction of a second, with a limit of 3 per 10 s.' }
    ],
    tryit: {
      task: '<b>Try it.</b> Show the boundary problem. Write <code>fixed_window(times)</code> (count per 10-second block) and <code>sliding_log(times)</code> (the lesson’s deque), both with a limit of 3. For the burst [9.7, 9.8, 9.9, 10.1, 10.2, 10.3], the fixed window accepts 6 and the sliding log accepts 3.',
      hint: 'For the fixed window, the block number is int(t // 10). Keep a dict of counts per block.',
      solution: [
        'from collections import deque',
        'LIMIT, WINDOW = 3, 10',
        '',
        'def fixed_window(times):',
        '    counts, ok = {}, 0',
        '    for t in times:',
        '        w = int(t // WINDOW)             # which 10-second block',
        '        if counts.get(w, 0) < LIMIT:',
        '            counts[w] = counts.get(w, 0) + 1',
        '            ok += 1',
        '    return ok',
        '',
        'def sliding_log(times):',
        '    log, ok = deque(), 0',
        '    for t in times:',
        '        while log and log[0] <= t - WINDOW:',
        '            log.popleft()',
        '        if len(log) < LIMIT:',
        '            log.append(t)',
        '            ok += 1',
        '    return ok',
        '',
        'burst = [9.7, 9.8, 9.9, 10.1, 10.2, 10.3]',
        'print(fixed_window(burst), sliding_log(burst))   # 6 3'
      ].join('\n'),
      lang: 'python'
    }
  }
});
