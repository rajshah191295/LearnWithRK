/* Clean Code & Refactoring track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lessons (Hoshi Bento is a fictional company). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'naming': {
    quiz: [
      { q: 'Which name best replaces <code>calc(d, f)</code> for a function that returns an order’s total in yen?', o: ['<code>calculate(d, f)</code>', '<code>order_total_yen(lines, is_delivery)</code>', '<code>do_order(data, flag)</code>', '<code>ot(l, b)</code>'], a: 1,
        why: 'It names the result and its unit, and both parameters say what they hold. <code>calculate</code> and <code>do_order</code> only repeat that some work happens.' },
      { q: 'How should a boolean that says whether an order is delivered be named?', o: ['<code>delivery</code>', '<code>delivery_flag</code>', '<code>not_pickup</code>', '<code>is_delivery</code>'], a: 3,
        why: 'A yes/no question reads naturally in <code>if is_delivery:</code>. <code>delivery</code> could be an object, and negatives like <code>not_pickup</code> make conditions harder to read.' },
      { q: 'A variable is used only inside a 2-line loop. What length should its name be?', o: ['Short is fine, such as <code>i</code>', 'At least three words', 'It must include its type, like <code>int_counter</code>', 'The same as the module name'], a: 0,
        why: 'Name length should follow scope. A tiny scope is read at a glance; a name used across files needs to say everything.' },
      { q: 'The team’s code has <code>fetch_order</code>, <code>get_customer</code> and <code>retrieve_menu</code>, all doing the same kind of lookup. What is the problem?', o: ['They are too short', 'Three words for one idea make readers think they behave differently', 'Verbs should never start a function name', 'Nothing: variety helps readers'], a: 1,
        why: 'Pick one word per concept and keep it. Different words suggest different behaviour (a network call, a cache…), which misleads the reader.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rename everything in <code>def p(a, b): return a * (1 - b / 100)</code>, where <code>a</code> is a price in yen and <code>b</code> a discount in percent. Keep the behaviour.',
      hint: 'Name the result, put units in the names, and check the output is unchanged for one example.',
      solution: 'def discounted_price_yen(price_yen, discount_percent):\n    return price_yen * (1 - discount_percent / 100)\n\nprint(discounted_price_yen(2180, 10))  # 1962.0',
      lang: 'python'
    }
  },
  'small-functions': {
    quiz: [
      { q: 'How many jobs did <code>process_order</code> do before the split?', o: ['One', 'Two', 'Four', 'Fourteen'], a: 2,
        why: 'Check the input, add up, format the receipt and save it: four jobs, which the “and” test exposed with three “and”s.' },
      { q: 'What is the “and” test?', o: ['If the description of a function needs “and”, it probably does more than one job', 'A test that every <code>and</code> operator has brackets', 'A rule that functions must have two parameters', 'A unit test that runs two functions together'], a: 0,
        why: 'Describing the function in one sentence reveals extra jobs: each “and” usually marks another responsibility.' },
      { q: 'After the split, what does the top-level <code>process_order</code> read like?', o: ['A loop over every line of the file', 'A list of comments', 'A configuration file', 'A table of contents: four named steps'], a: 3,
        why: 'It calls <code>check_order</code>, <code>order_total_yen</code>, <code>format_receipt</code> and <code>save_receipt</code>, one level of detail, top to bottom.' },
      { q: 'Which split would make the code <b>worse</b>?', o: ['Extracting <code>format_receipt</code>', 'Splitting into <code>part1()</code>, <code>part2()</code>, <code>part3()</code> at random line numbers', 'Moving the file write into <code>save_receipt</code>', 'Keeping <code>process_order</code> as the entry point'], a: 1,
        why: 'Small functions help only when each has a real job and a meaningful name. Arbitrary parts make readers jump around for nothing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> This function validates a quantity and computes a price in one go. Split it into two well-named functions and a short top-level function.<br><code>def buy(q, p):<br>&nbsp;&nbsp;if q &lt;= 0 or q &gt; 20: raise ValueError("bad qty")<br>&nbsp;&nbsp;return q * p</code>',
      hint: 'One function checks, one computes; the top function calls them in order.',
      solution: 'MAX_BOXES = 20\n\ndef check_quantity(quantity):\n    if quantity <= 0 or quantity > MAX_BOXES:\n        raise ValueError("bad quantity")\n\ndef line_total_yen(quantity, unit_price_yen):\n    return quantity * unit_price_yen\n\ndef buy(quantity, unit_price_yen):\n    check_quantity(quantity)\n    return line_total_yen(quantity, unit_price_yen)\n\nprint(buy(2, 680))  # 1360',
      lang: 'python'
    }
  },
  'comments': {
    quiz: [
      { q: 'The comment said the cutoff was 10:00 while the code used 10:30. What kind of comment is that?', o: ['A why comment', 'A docstring', 'A stale (out-of-date) comment', 'A TODO'], a: 2,
        why: 'The code was changed and tested in 2025; the comment was not. Comments are not executed, so they drift and can lie.' },
      { q: 'Which comment earns its place?', o: ['<code># add 1 to i</code> above <code>i += 1</code>', '<code># the kitchen starts the lunch run at 10:45</code> above the cutoff constant', '<code># check time</code> above <code>def chk()</code>', '<code># old version, do not delete</code> above commented-out code'], a: 1,
        why: 'It explains <b>why</b> the cutoff is 10:30, which the code cannot say. The others repeat code, excuse a bad name, or keep dead code that version control already stores.' },
      { q: 'What should you try <b>before</b> writing a comment that explains what code does?', o: ['A better name, a named constant or a small function', 'A longer comment', 'Moving the comment to the end of the line', 'Deleting the code'], a: 0,
        why: 'If code can say it, the explanation cannot drift. Comments are for what code cannot express.' },
      { q: 'What makes a TODO comment useful?', o: ['Capital letters', 'Being at the top of the file', 'An exclamation mark', 'An owner and a date, like <code>TODO(Mira, 2027-01)</code>'], a: 3,
        why: 'A TODO without an owner or date tends to live forever. With them, someone is responsible and stale TODOs are easy to spot.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Remove the need for both comments by changing the code itself:<br><code># 65 is the senior age<br>def f(y):  # y = birth year<br>&nbsp;&nbsp;return 2026 - y &gt;= 65</code>',
      hint: 'A named constant, a clear function name, a parameter name, and pass the current year in.',
      solution: 'SENIOR_AGE = 65\n\ndef is_senior(birth_year, current_year):\n    return current_year - birth_year >= SENIOR_AGE\n\nprint(is_senior(1958, 2026))  # True',
      lang: 'python'
    }
  },
  'magic-numbers': {
    quiz: [
      { q: 'Order A has a subtotal of ¥2,180. With 8% tax rounded down and a ¥300 fee below ¥3,000, what is the total?', o: ['¥2,480', '¥2,354', '¥2,654', '¥2,655'], a: 2,
        why: 'Tax is int(2,180 × 0.08) = 174; 2,180 + 174 + 300 = ¥2,654.' },
      { q: 'A search for <code>3000</code> found four places. Why is that dangerous?', o: ['One of them was a timeout in milliseconds, not the free-delivery rule', 'Searching is slow', 'Python cannot store 3000', 'There should have been exactly two'], a: 0,
        why: 'A bare number hides its meaning. Change all four and the timeout breaks; miss one and prices disagree. A named constant avoids both.' },
      { q: 'Which name is best for a 300-yen delivery fee?', o: ['<code>THREE_HUNDRED</code>', '<code>FEE</code>', '<code>fee300</code>', '<code>DELIVERY_FEE_YEN</code>'], a: 3,
        why: 'It names the meaning and the unit. <code>THREE_HUNDRED</code> names the value, which is useless when the fee changes.' },
      { q: 'Why let a formatter such as Black or Ruff format the code?', o: ['It makes the code run faster', 'Reviews can focus on logic instead of spaces and style debates', 'It removes the need for tests', 'PEP 8 forbids manual formatting'], a: 1,
        why: 'Automatic formatting keeps one style everywhere and small diffs, so people discuss behaviour, not layout.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Replace the magic numbers with named constants (with units) and keep the result the same: <code>def late_fee(m): return 0 if m &lt;= 15 else 200</code> (minutes late, fee in yen).',
      hint: 'Two constants: a grace period in minutes and a fee in yen.',
      solution: 'GRACE_PERIOD_MIN = 15\nLATE_FEE_YEN = 200\n\ndef late_fee_yen(minutes_late):\n    if minutes_late <= GRACE_PERIOD_MIN:\n        return 0\n    return LATE_FEE_YEN\n\nprint(late_fee_yen(10), late_fee_yen(20))  # 0 200',
      lang: 'python'
    }
  }
});
