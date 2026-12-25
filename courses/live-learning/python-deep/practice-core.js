/* Python Deep Dive track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'py-iter-protocol': {
    quiz: [
      { q: 'What does a for loop call on the object you loop over, before anything else?', o: ['next()', 'len()', 'iter()', '__getitem__(0)'], a: 2,
        why: 'The loop first calls iter() to get an iterator, then calls next() on that iterator again and again.' },
      { q: 'How does a for loop know it has reached the end?', o: ['next() raises StopIteration', 'next() returns None', 'It compares the index with len()', 'The iterator returns False'], a: 0,
        why: 'StopIteration is the normal end signal. The loop catches it and stops quietly; None is a perfectly valid item.' },
      { q: '<code>it = iter([3, 1, 4])</code>, then <code>list(it)</code> twice. What is the second result?', o: ['[3, 1, 4]', '[]', '[4]', 'StopIteration is raised'], a: 1,
        why: 'An iterator walks the data once. The first list() used it up, so the second gets nothing. Looping over the list itself would start fresh.' },
      { q: 'Which of these is an iterator, not just an iterable?', o: ['A list', 'A string', 'A range object', 'An open file object'], a: 3,
        why: 'A file object is its own iterator: it keeps a read position, so a second loop continues where the first stopped. Lists, strings and ranges hand out a new iterator each time.' }
    ],
    tryit: {
      task: '<b>Build your own iterable.</b> Write a class <code>Countdown(n)</code> that works in a for loop and yields n, n−1, … 1. Then show that you can loop over the same Countdown object twice.',
      hint: 'Make __iter__ return a new iterator each time. The easiest way: write __iter__ as a generator method that uses yield.',
      solution: [
        'class Countdown:',
        '    def __init__(self, n: int):',
        '        self.n = n',
        '',
        '    def __iter__(self):',
        '        k = self.n',
        '        while k > 0:',
        '            yield k',
        '            k -= 1',
        '',
        'c = Countdown(3)',
        'print(list(c))  # [3, 2, 1]',
        'print(list(c))  # [3, 2, 1] again'
      ].join('\n'),
      lang: 'python'
    }
  },

  'py-generators': {
    quiz: [
      { q: 'What happens when you call a function that contains <code>yield</code>?', o: ['It runs to the first yield and stops', 'It runs completely and returns a list', 'It returns a generator object and runs no code yet', 'It raises StopIteration'], a: 2,
        why: 'The body only starts running when the generator is asked for its first value with next() or a loop.' },
      { q: 'In the lesson, first(2, errors(read_lines(...))) printed 2 errors from a 6-line log. How many lines were read?', o: ['6', '4', '2', '3'], a: 1,
        why: 'Lines are read only on demand. The second ERROR was line 4, and after that first() returned, so lines 5 and 6 were never read.' },
      { q: 'Which line creates values lazily?', o: ['[x * 2 for x in data]', '{x * 2 for x in data}', 'list(map(double, data))', '(x * 2 for x in data)'], a: 3,
        why: 'Round brackets make a generator expression. The others build a full list or set immediately.' },
      { q: 'When is a list better than a generator?', o: ['When you need the data several times or need len()', 'When the data does not fit in memory', 'When you may stop after the first match', 'When reading a large log file'], a: 0,
        why: 'A generator runs once and has no length. If you need to reuse, index or count the data and it fits in memory, a list is simpler.' }
    ],
    tryit: {
      task: '<b>Stream a CSV.</b> Given lines like <code>"2025-04-01,store-12,3400"</code>, write a generator pipeline that yields only sales of 3,000 yen or more and prints the total of the first 3 matches without building a list.',
      hint: 'One generator splits and converts each line, a generator expression filters, and itertools.islice takes the first 3. sum() can consume a generator directly.',
      solution: [
        'from itertools import islice',
        '',
        'LINES = ["2025-04-01,store-12,3400",',
        '         "2025-04-01,store-07,1200",',
        '         "2025-04-02,store-12,5100",',
        '         "2025-04-02,store-03,3000",',
        '         "2025-04-03,store-07,9900"]',
        '',
        'def parse(lines):',
        '    for line in lines:',
        '        day, store, yen = line.split(",")',
        '        yield day, store, int(yen)',
        '',
        'big = (r for r in parse(LINES) if r[2] >= 3000)',
        'print(sum(r[2] for r in islice(big, 3)))  # 11500'
      ].join('\n'),
      lang: 'python'
    }
  },

  'py-type-hints': {
    quiz: [
      { q: 'What does CPython do with a wrong type passed to a hinted function?', o: ['Raises TypeError at the call', 'Nothing special: it runs until an operation fails', 'Converts the value to the hinted type', 'Refuses to compile the file'], a: 1,
        why: 'Hints are not enforced at runtime. A type checker such as mypy or pyright finds the mistake before running.' },
      { q: '<code>table.get(sku)</code> on a <code>dict[str, int]</code> has which type?', o: ['int', 'str', 'int | None', 'Any'], a: 2,
        why: 'dict.get returns None when the key is missing, so the checker types it as int | None and asks you to handle None.' },
      { q: 'Which code lets the checker accept <code>tax_included(p)</code> when p is <code>int | None</code>?', o: ['if p is not None: tax_included(p)', 'tax_included(p or None)', 'p: int = p', 'tax_included(str(p))'], a: 0,
        why: 'The is not None check narrows p to int inside the if block.' },
      { q: 'With rate = 0.10, what does <code>tax_included(2400)</code> return?', o: ['2400', '2640.0', '2604', '2640'], a: 3,
        why: 'round(2400 × 1.10) = 2640, an int because round() with one argument returns an int.' }
    ],
    tryit: {
      task: '<b>Add hints and fix the bug.</b> <code>def discount(price, coupon): return price - COUPONS.get(coupon)</code> crashes for unknown coupons. Add type hints, make the None case explicit, and return the price unchanged for an unknown coupon.',
      hint: 'COUPONS is dict[str, int], so .get() gives int | None. Check for None (or use .get(coupon, 0)).',
      solution: [
        'COUPONS: dict[str, int] = {"SPRING": 500}',
        '',
        'def discount(price: int, coupon: str) -> int:',
        '    off = COUPONS.get(coupon)   # int | None',
        '    if off is None:',
        '        return price',
        '    return max(0, price - off)',
        '',
        'print(discount(3000, "SPRING"))  # 2500',
        'print(discount(3000, "NOPE"))    # 3000'
      ].join('\n'),
      lang: 'python'
    }
  }
});
