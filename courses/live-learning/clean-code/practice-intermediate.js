/* Clean Code & Refactoring track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons (Hoshi Bento is a fictional company). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'code-smells': {
    quiz: [
      { q: 'What is a code smell?', o: ['A bug that crashes the program', 'A syntax error', 'A surface sign that the design may make change harder', 'Code without comments'], a: 2,
        why: 'Smells are hints, not bugs. The code may work perfectly; the smell points at where the next change is likely to hurt.' },
      { q: 'One copy of the fee rule was updated to ¥3,500 and two were not. What did a ¥3,200 order show?', o: ['¥300 on the invoice and ¥0 on the label', '¥0 everywhere', '¥300 everywhere', 'An error'], a: 0,
        why: 'The updated copy (3,500) charges ¥300 for ¥3,200; the old copies (3,000) charge ¥0. That is the cost of duplicated code.' },
      { q: 'With the team limit of 4 parameters, which functions had a long parameter list?', o: ['Only <code>build_invoice</code>', '<code>send_reminder</code> and <code>loyalty_points</code>', 'All five', '<code>print_label</code> (7) and <code>refund_order</code> (5)'], a: 3,
        why: 'Counting from the data: 7 and 5 are above 4. <code>build_invoice</code> is long in lines, not in parameters.' },
      { q: '<code>loyalty_points(customer)</code> reads only <code>customer.joined</code>, <code>customer.orders</code> and <code>customer.tier</code>. Which smell is this?', o: ['Long function', 'Feature envy', 'Duplicated code', 'Magic number'], a: 1,
        why: 'A function that uses another object’s data more than its own wants to live on that object, here Customer.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Given <code>FUNCS = {"a": (64, 3), "b": (18, 2), "c": (22, 7)}</code> (lines, params) and limits 30 lines and 4 params, print the names that smell, with the reason.',
      hint: 'Loop over the dict, compare each number with its limit, and collect reasons.',
      solution: 'FUNCS = {"a": (64, 3), "b": (18, 2), "c": (22, 7)}\nMAX_LINES, MAX_PARAMS = 30, 4\n\nfor name, (lines, params) in FUNCS.items():\n    reasons = []\n    if lines > MAX_LINES:\n        reasons.append("long function")\n    if params > MAX_PARAMS:\n        reasons.append("long parameter list")\n    if reasons:\n        print(name, reasons)\n# a [\'long function\']\n# c [\'long parameter list\']',
      lang: 'python'
    }
  },
  'extract': {
    quiz: [
      { q: 'What does Extract Variable do?', o: ['Moves a block into a new function', 'Gives a complex expression a name, like <code>is_loyal_gold</code>', 'Deletes unused variables', 'Turns a variable into a constant'], a: 1,
        why: 'Naming a sub-expression turns a puzzle into a sentence: <code>if is_loyal_gold and subtotal &gt;= 2000:</code>.' },
      { q: 'Mira’s order: ¥2,180, gold customer for 4 years, 10% discount, ¥300 fee below ¥3,000. What does <code>invoice_total</code> return?', o: ['¥2,480', '¥1,962', '¥2,180', '¥2,262'], a: 3,
        why: '2,180 − 218 = 1,962, which is below 3,000, so + ¥300 = ¥2,262. The refactor did not change it.' },
      { q: 'What is the last of the five moves of Extract Function?', o: ['Run the tests', 'Write a comment', 'Rename the file', 'Merge to main'], a: 0,
        why: 'After replacing the block with a call, run the tests to confirm behaviour did not change, then take the next small step.' },
      { q: 'When should two similar-looking blocks <b>not</b> be merged into one function?', o: ['When there are exactly three copies', 'When they are in the same file', 'When they represent different rules that will change for different reasons', 'When the function would be short'], a: 2,
        why: 'Merging couples them: a change to one rule would silently change the other. Duplication of knowledge matters, not identical-looking text.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Extract a variable and a function from: <code>def ship(o): return 0 if o["sub"] &gt;= 3000 or o["member"] and o["sub"] &gt;= 2000 else 300</code>.',
      hint: 'Name the membership rule as a variable, and move the fee decision into <code>delivery_fee_yen(subtotal, is_member)</code>.',
      solution: 'def delivery_fee_yen(subtotal, is_member):\n    qualifies_for_free = subtotal >= 3000 or (is_member and subtotal >= 2000)\n    return 0 if qualifies_for_free else 300\n\ndef ship(order):\n    return delivery_fee_yen(order["sub"], order["member"])\n\nprint(ship({"sub": 2180, "member": True}), ship({"sub": 2180, "member": False}))  # 0 300',
      lang: 'python'
    }
  },
  'params-envy': {
    quiz: [
      { q: 'Why did the swapped street and city in a <code>print_label</code> call go unnoticed?', o: ['Python checks argument order only for numbers', 'Both are strings, so positional arguments in the wrong order still run', 'The label printer fixed it', 'Tests always catch swapped arguments'], a: 1,
        why: 'Seven positional arguments of similar types are easy to swap. A parameter object with named fields makes it hard.' },
      { q: 'What does “Preserve Whole Object” mean?', o: ['Never delete objects', 'Copy objects before using them', 'Pass the order itself instead of several values taken from it', 'Make every field private'], a: 2,
        why: 'Name, address, phone and boxes all came from the order, so <code>print_label(order)</code> is shorter and survives new fields.' },
      { q: 'What does a call like <code>print_label(order, True)</code> suggest?', o: ['A boolean flag argument: the function does two things', 'Good use of defaults', 'Feature envy', 'A magic number'], a: 0,
        why: 'The reader cannot tell what True means. Two functions, <code>print_label</code> and <code>print_express_label</code>, say it.' },
      { q: 'Where should <code>delivery_fee_yen</code> live, given that it reads only the order’s subtotal and express flag?', o: ['In labels.py', 'In a utils module', 'In the test file', 'On the Order class (Move Method)'], a: 3,
        why: 'Behaviour belongs next to the data it uses. Then the fee rule (¥500 express, ¥300 standard, free from ¥3,000) changes in one class.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Replace <code>def book(name, date, time, people, phone, note)</code> with a parameter object, and call it for Ito, 2026-12-24, 12:00, 3 people.',
      hint: 'A <code>@dataclass</code> with those fields; the function takes one argument.',
      solution: 'from dataclasses import dataclass\n\n@dataclass\nclass Booking:\n    name: str\n    date: str\n    time: str\n    people: int\n    phone: str = ""\n    note: str = ""\n\ndef book(booking):\n    return f"{booking.name} · {booking.date} {booking.time} · {booking.people} people"\n\nprint(book(Booking("Ito", "2026-12-24", "12:00", 3)))',
      lang: 'python'
    }
  },
  'guard-clauses': {
    quiz: [
      { q: 'How deep was the nesting before and after the guard clauses?', o: ['4 levels, then 1', '2 levels, then 1', '14 levels, then 10', '1 level, then 4'], a: 0,
        why: 'Four nested ifs became four flat guards at one level. (14 → 10 is the line count.)' },
      { q: 'What does a guard clause do?', o: ['Wraps the function in try/except', 'Handles an edge case early and returns or raises at once', 'Logs every call', 'Checks types at runtime'], a: 1,
        why: 'It deals with one bad case and leaves, so the rest of the function only handles the normal path.' },
      { q: 'A closed shop gets an empty order. Which message does the refactored <code>check()</code> return?', o: ['"empty order"', '"ok"', 'Both messages', '"shop closed"'], a: 3,
        why: 'The shop check comes first. Guard order is behaviour, so a refactor must keep it.' },
      { q: 'When is a plain if/else better than an early return?', o: ['Never', 'When the function has more than 10 lines', 'When both branches are normal business paths, like pickup vs delivery', 'Whenever there is a boolean'], a: 2,
        why: 'Guard clauses signal “unusual case, leave”. Two equally normal paths read more honestly as if/else.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Flatten this with guard clauses, keeping the same results:<br><code>def can_refund(o):<br>&nbsp;&nbsp;if o["paid"]:<br>&nbsp;&nbsp;&nbsp;&nbsp;if o["days"] &lt;= 7:<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;return "ok"<br>&nbsp;&nbsp;&nbsp;&nbsp;return "too late"<br>&nbsp;&nbsp;return "not paid"</code>',
      hint: 'Invert each condition and return early; keep the order of the checks.',
      solution: 'REFUND_DAYS = 7\n\ndef can_refund(order):\n    if not order["paid"]:\n        return "not paid"\n    if order["days"] > REFUND_DAYS:\n        return "too late"\n    return "ok"\n\nprint(can_refund({"paid": False, "days": 1}), can_refund({"paid": True, "days": 9}), can_refund({"paid": True, "days": 3}))',
      lang: 'python'
    }
  }
});
