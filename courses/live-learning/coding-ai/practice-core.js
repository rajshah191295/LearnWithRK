/* AI Coding Assistants track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'how-coding-ai-works': {
    quiz: [
      { q: 'What can the model inside a coding assistant actually see?', o: ['Your whole repository, always', 'Only what is in its context window: rules, your request, and the files and tool results added to it', 'Everything on your computer', 'Only the file that is open in your editor, nothing else'], a: 1,
        why: 'The model has no hidden view of your project. Files reach it only when a tool reads them into the context.' },
      { q: 'In the lesson, the window holds 4,000 tokens and 2,500 are used. Why is db.py (2,600 tokens) skipped?', o: ['db.py is not a Python file', 'The search tool did not find it', '2,500 + 2,600 = 5,100, which is more than 4,000', 'The model refused to read databases'], a: 2,
        why: 'Adding it would overflow the window, so <code>add()</code> returns “window full” and the file is not read.' },
      { q: 'The assistant changes pricing.py and breaks ui.py, a file it never read. What is the most likely reason?', o: ['The model was lazy', 'ui.py was never in the context, so the model did not know it depended on pricing.py', 'ui.py is too short', 'Tools cannot read files that end in .py'], a: 1,
        why: 'Unread files are invisible. Point the assistant at callers and related tests, or let its search tool find them.' },
      { q: 'Who runs the search and read-file tools?', o: ['The model runs them inside itself', 'Your teammate', 'The assistant program: the model asks for a call and the program runs it and adds the result to the context', 'Nobody, the results are made up'], a: 2,
        why: 'Like any agent: the model asks for a tool call, the surrounding program executes it and feeds the output back.' }
    ],
    tryit: {
      task: 'Change <code>add()</code> so a file that does not fit is <b>trimmed</b> to the space left (with “(cut)” added to its name) instead of skipped. With the same calls as the lesson, how many tokens of db.py get in, and how full is the window at the end?',
      hint: 'Space left = WINDOW − used. If the file is bigger than that, append <code>(name + " (cut)", space_left)</code>. Sum the tokens at the end.',
      solution: [
        'FILES = {"cart.py": 900, "pricing.py": 700,',
        '         "tests/test_pricing.py": 500, "README.md": 1200,',
        '         "db.py": 2600, "ui.py": 3100}',
        'WINDOW = 4000',
        'context = []',
        '',
        'def add(name, tokens):',
        '    used = sum(t for _, t in context)',
        '    left = WINDOW - used',
        '    if tokens > left:',
        '        context.append((name + " (cut)", left))',
        '        return f"trimmed {name} to {left}"',
        '    context.append((name, tokens))',
        '',
        'add("system rules", 300)',
        'add("task", 100)',
        'for f in ["pricing.py", "tests/test_pricing.py", "cart.py"]:',
        '    add(f, FILES[f])',
        'print(add("db.py", FILES["db.py"]))       # trimmed db.py to 1500',
        'print(sum(t for _, t in context), "/", WINDOW)   # 4000 / 4000',
        '# Note: a cut file can hide the part you needed. Reading the',
        '# right section (one function) is usually better than trimming.'
      ].join('\n'),
      lang: 'python'
    }
  },

  'prompting-for-code': {
    quiz: [
      { q: 'Which three parts make the spec prompt in the lesson?', o: ['Greeting, request, thanks', 'Goal, examples, constraints', 'Language, framework, editor', 'Title, author, date'], a: 1,
        why: 'The goal says what it is for, examples pin down tricky cases, constraints set the limits.' },
      { q: 'How many of the 4 tests did the code from “write slugify” pass?', o: ['0', '1', '3', '4'], a: 1,
        why: 'Only "Hello World" worked. Extra spaces, symbols and the long title all broke the simple guess.' },
      { q: 'The 4th test (a long title) was not in the examples. Why did the second code still pass it?', o: ['Luck', 'The model saw the test file', 'The constraint “max 20 chars, no “-” at the end” covered it', 'Long titles are always cut by Python'], a: 2,
        why: 'Constraints cover cases the examples do not show. That is why both are worth writing down.' },
      { q: 'The AI’s code is wrong. What is usually the best next step?', o: ['Send the same prompt again', 'Find what was missing or ambiguous (a case, a rule, context) and add it', 'Switch to a longer greeting', 'Ask it to “try harder”'], a: 1,
        why: 'A retry with the same prompt gets the same guess. Close the gap that caused the guess.' }
    ],
    tryit: {
      task: 'Write a spec prompt (goal, examples, constraints) for <code>parse_price(text) -> float</code> that turns strings like <code>"$1,299.50"</code> into numbers. Then write a function that meets it and check it against your own examples.',
      hint: 'Think about the tricky cases first: thousands separators, no cents, extra spaces, invalid text. Put each one in the examples. Decide in the constraints what happens on bad input.',
      solution: [
        'SPEC = """Write parse_price(text) -> float for shop price labels.',
        'Examples:',
        '  "$1,299.50"  -> 1299.5',
        '  " $5 "       -> 5.0',
        '  "$0.99"      -> 0.99',
        '  "free"       -> ValueError',
        'Constraints: standard library only; only "$" prices;',
        '  raise ValueError on anything else."""',
        '',
        'def parse_price(text):',
        '    t = text.strip()',
        '    if not t.startswith("$"):',
        '        raise ValueError(f"not a price: {text!r}")',
        '    return float(t[1:].replace(",", ""))',
        '',
        'EXAMPLES = [("$1,299.50", 1299.5), (" $5 ", 5.0), ("$0.99", 0.99)]',
        'for text, want in EXAMPLES:',
        '    assert parse_price(text) == want, text',
        'try:',
        '    parse_price("free")',
        'except ValueError:',
        '    print("all examples pass")'
      ].join('\n'),
      lang: 'python'
    }
  },

  'verify-ai-code': {
    quiz: [
      { q: 'What was wrong with <code>statistics.average(vals)</code>?', o: ['It is slow', 'The function does not exist — a made-up API. The real one is statistics.mean', 'It rounds wrongly', 'It needs an import from numpy'], a: 1,
        why: 'Models can write names that sound right. <code>hasattr(statistics, "average")</code> is False.' },
      { q: 'Which input exposed the edge-case bug?', o: ['[12.5, 20, 7.5]', '[9.99]', '[] — no orders', 'A list of 1,000 orders'], a: 2,
        why: 'The mean of an empty list raises StatisticsError. The fix was a guard that returns 0.0.' },
      { q: 'What does (12.5 + 20 + 7.5) / 3 round to, as in the lesson?', o: ['13.3', '13.33', '13.34', '40.0'], a: 1,
        why: '40 / 3 = 13.333…, rounded to 2 places = 13.33.' },
      { q: 'Which review habit is the best fit for AI-written code?', o: ['Merge if it compiles', 'Trust the comments the AI wrote', 'Read every line, check unfamiliar APIs exist, run it, and try the edge cases', 'Only review code longer than 100 lines'], a: 2,
        why: 'Code that looks right can still call fake APIs or miss edges. You own what you merge.' }
    ],
    tryit: {
      task: 'An assistant wrote this: <code>def first_word(s): return s.split()[0].capitalise()</code>. Find the made-up API and the edge case, fix both, and add asserts for a normal input, extra spaces and an empty string.',
      hint: 'Check the method with <code>hasattr(str, "capitalise")</code>. What does <code>"".split()</code> return, and what happens when you take <code>[0]</code> of it?',
      solution: [
        'print(hasattr(str, "capitalise"))   # False: made-up (British spelling)',
        'print(hasattr(str, "capitalize"))   # True: the real method',
        '',
        'def first_word(s):',
        '    words = s.split()',
        '    if not words:                  # edge case: "" or "   "',
        '        return ""',
        '    return words[0].capitalize()',
        '',
        'assert first_word("hello world") == "Hello"',
        'assert first_word("   spaced   out ") == "Spaced"',
        'assert first_word("") == ""',
        'assert first_word("   ") == ""',
        'print("all checks pass")'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tests-first': {
    quiz: [
      { q: 'In tests-first with AI, who writes the tests, and when?', o: ['The AI, after the code', 'You, before asking for any code', 'Nobody, tests are optional', 'The AI, at the same time as the code'], a: 1,
        why: 'Your tests are the spec and the judge. If the AI writes both, they can share the same mistake.' },
      { q: 'Attempt 1 used <code>total &gt; 50</code>. Which test failed?', o: ['fee(20, "JP") == 5', 'fee(50, "JP") == 0', 'fee(20, "US") == 15', 'fee(80, "US") == 0'], a: 1,
        why: 'At exactly 50, &gt; is False, so it returned 5. The rule needs ≥ — a classic boundary bug.' },
      { q: 'The AI “fixes” a failing test by changing its expected value. What should happen?', o: ['Accept it, the tests are green', 'Reject it: tests change only when the requirement changes, and that is a human decision', 'Delete the test', 'Ask the AI to change more tests'], a: 1,
        why: 'Passing by editing the tests proves nothing. The lock in the runner catches this.' },
      { q: 'What is the best thing to send back to the AI after a failed run?', o: ['“It’s broken”', 'The exact failing case: input, expected and actual value (and the error)', 'The whole repository', 'Nothing, just retry'], a: 1,
        why: 'A failing test is a precise bug report: “fee(50, "JP"): want 0, got 5”.' }
    ],
    tryit: {
      task: 'Write tests first for <code>grade(score)</code>: 90+ is "A", 75–89 is "B", below 75 is "C", and anything outside 0–100 raises ValueError. Include the boundaries. Then write <code>grade</code> so every test passes.',
      hint: 'Boundary values catch most bugs: test 100, 90, 89, 75, 74, 0, and also -1 and 101. Write them as a list of (score, want) pairs.',
      solution: [
        'TESTS = [(100, "A"), (90, "A"), (89, "B"), (75, "B"),',
        '         (74, "C"), (0, "C")]',
        'BAD = [-1, 101]',
        '',
        'def grade(score):          # written after the tests',
        '    if not 0 <= score <= 100:',
        '        raise ValueError(score)',
        '    if score >= 90: return "A"',
        '    if score >= 75: return "B"',
        '    return "C"',
        '',
        'for score, want in TESTS:',
        '    assert grade(score) == want, (score, grade(score))',
        'for score in BAD:',
        '    try:',
        '        grade(score)',
        '        raise AssertionError(f"{score} should fail")',
        '    except ValueError:',
        '        pass',
        'print(f"{len(TESTS) + len(BAD)}/{len(TESTS) + len(BAD)} pass")   # 8/8 pass'
      ].join('\n'),
      lang: 'python'
    }
  }
});
