/* Compilers & How Code Runs track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Hoshizora Mart and all figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rule-dsl': {
    quiz: [
      { q: 'Why did the team refuse to <code>eval</code> rule text written by merchandisers?',
        o: ['eval is too slow for checkout', 'eval cannot do comparisons', 'eval would run any Python a user types, with the server’s permissions', 'eval only works on numbers'], a: 2,
        why: 'Anything typed into the form would become code on the server. A small DSL can only express what its grammar allows.' },
      { q: 'Cart B: ¥4,800, member, 3 items. Which discount does it get?',
        o: ['5% = ¥240, from rule 2', '10% = ¥480, from rule 1', 'Nothing', '15%, both rules added'], a: 0,
        why: 'Rule 1 needs total ≥ 5000, so it fails. Rule 2 (items ≥ 3) matches: 4,800 × 5 // 100 = 240.' },
      { q: 'Cart D matches both rules. Where should the “best discount wins” policy live?',
        o: ['In each merchandiser’s head', 'In the order rules happen to be saved', 'In the lexer', 'In one function of the engine, written down and tested'], a: 3,
        why: 'A conflict policy is a business decision. Code it once (here <code>max(pcts)</code>) and cover it with a golden cart.' },
      { q: 'A rule says <code>when totl &gt;= 5000</code>. When should the user hear about it?',
        o: ['When the rule is saved, with a “did you mean total?” hint', 'When a customer checks out', 'At the end of the month', 'Never; unknown fields count as 0'], a: 0,
        why: 'The checker knows the allowed fields, so it can reject the typo at save time and suggest the nearest name with difflib.' }
    ],
    tryit: {
      task: '<b>Add a new field safely.</b> The client wants rules like <code>when category == 3: discount 8%</code>. Add <code>category</code> to the language and test it with a golden cart.',
      hint: 'The field list is the language’s safety boundary: add it to <code>FIELDS</code>, make sure <code>==</code> is in <code>OPS</code>, and add a cart that should match and one that should not.',
      solution: [
        'import operator',
        'FIELDS = {"total", "items", "member", "category"}',
        'OPS = {">=": operator.ge, "<": operator.lt, "==": operator.eq}',
        '',
        'def compile_rule(tree):',
        '    tests = [(f, OPS[op] if op else None, v) for f, op, v in tree["tests"]]',
        '    def matches(cart):',
        '        return all(cart[f] if op is None else op(cart[f], v) for f, op, v in tests)',
        '    return matches, tree["pct"]',
        '',
        'rule = compile_rule({"tests": [("category", "==", 3)], "pct": 8})',
        'yes = {"total": 2000, "items": 1, "member": False, "category": 3}',
        'no = dict(yes, category=4)',
        'assert rule[0](yes) and not rule[0](no)',
        'print(yes["total"] * rule[1] // 100)   # 160'
      ].join('\n'),
      lang: 'python'
    }
  },

  'fullwidth-input': {
    quiz: [
      { q: 'Which code point is the full-width digit ５?',
        o: ['U+0035', 'U+3000', 'U+FF15', 'U+FF10'], a: 2,
        why: 'Plain 5 is U+0035. The full-width forms of ASCII sit in U+FF01–U+FF5E; ５ is U+FF15 and ０ is U+FF10. U+3000 is the ideographic space.' },
      { q: 'What does <code>unicodedata.normalize("NFKC", "５０００")</code> return?',
        o: ['"５０００" unchanged', '"5000"', 'An error', '"0005"'], a: 1,
        why: 'NFKC maps compatibility characters such as full-width digits to their plain forms.' },
      { q: 'Why does <code>normalize_code</code> skip text inside quotes?',
        o: ['Quoted text is never Japanese', 'It is faster', 'NFKC cannot read quotes', 'NFKC would change data such as half-width kana product names'], a: 3,
        why: 'NFKC rewrites ﾎﾟｲﾝﾄ to ポイント, ① to 1 and ㈱ to (株). That is fine for code but silently changes the shop’s data.' },
      { q: 'The line is <code>total□&gt;＝…</code> (□ = U+3000). In which display column does ＝ start?',
        o: ['8, because the full-width space takes two columns', '7, the character index', '6', '9'], a: 0,
        why: '“total” is 5 columns, the ideographic space 2 and “&gt;” 1: 5 + 2 + 1 = 8. A caret placed at 7 would point at the wrong character.' }
    ],
    tryit: {
      task: '<b>Build an error message that helps.</b> Write <code>describe_bad_char(ch)</code> that returns a plain message such as <code>"full-width space (U+3000): type a normal space"</code>, using <code>unicodedata.name</code> and NFKC to suggest the fix.',
      hint: '<code>unicodedata.name("５")</code> is <code>"FULLWIDTH DIGIT FIVE"</code>. If NFKC turns the character into plain ASCII, suggest that character.',
      solution: [
        'import unicodedata',
        '',
        'def describe_bad_char(ch):',
        '    code = f"U+{ord(ch):04X}"',
        '    name = unicodedata.name(ch, "unknown character").lower()',
        '    plain = unicodedata.normalize("NFKC", ch)',
        '    if plain == " ":',
        '        return f"{name} ({code}): type a normal space"',
        '    if plain.isascii() and plain != ch:',
        '        return f"{name} ({code}): type {plain!r} instead"',
        '    return f"{name} ({code}) is not allowed here"',
        '',
        'for ch in "\\u3000\\uff15\\uff1d\\u20ac":',
        '    print(describe_bad_char(ch))',
        '# ideographic space (U+3000): type a normal space',
        '# fullwidth digit five (U+FF15): type \'5\' instead',
        '# fullwidth equals sign (U+FF1D): type \'=\' instead',
        '# euro sign (U+20AC) is not allowed here'
      ].join('\n'),
      lang: 'python'
    }
  },

  'parse-cache': {
    quiz: [
      { q: 'With 40 rules at 0.25 ms to compile and 0.002 ms to evaluate, how much of each request went to compiling?',
        o: ['About 50%', 'About 80%', 'About 99%', 'About 10%'], a: 2,
        why: '10 ms of 10.08 ms is compiling: 99.2%. Evaluating all 40 rules took only 0.08 ms.' },
      { q: 'At 900 requests per second and 10.08 ms of CPU each, how many cores are busy?',
        o: ['About 0.9', 'About 9.1', 'About 90', 'About 1.0'], a: 1,
        why: '900 × 10.08 ms = 9,072 ms of CPU per second, about 9.1 cores.' },
      { q: 'Why is the cache keyed by a hash of the rules <b>text</b>?',
        o: ['Hashes are shorter to print', 'It encrypts the rules', 'It sorts the rules', 'Any change to the text gives a new key, so stale compiled rules are never reused'], a: 3,
        why: 'A key that covers the whole input makes invalidation automatic: new text, new key, fresh compile.' },
      { q: 'A newly published rule set fails to compile during the sale. What should happen?',
        o: ['Keep the previous version live and tell the author', 'Stop checkout until it is fixed', 'Skip the broken rules silently', 'Retry compiling on every request'], a: 0,
        why: 'Build the new version completely before swapping. If the build fails, nothing changes for customers, and the author gets the diagnostic.' }
    ],
    tryit: {
      task: '<b>Make the swap safe.</b> Write a <code>RuleStore</code> with <code>publish(text)</code> and <code>current()</code>. <code>publish</code> compiles first and swaps only on success; a failed publish must leave the old rules live.',
      hint: 'Compile into a local variable inside <code>try</code>. Assign to <code>self._live</code> only after the whole list compiled. Return the error to the caller.',
      solution: [
        'class RuleStore:',
        '    def __init__(self, compile_line):',
        '        self._compile = compile_line',
        '        self._live = (None, [])                 # (version text, compiled rules)',
        '',
        '    def publish(self, text):',
        '        try:',
        '            rules = [self._compile(l) for l in text.splitlines() if l.strip()]',
        '        except SyntaxError as e:',
        '            return f"not published, old rules stay live: {e}"',
        '        self._live = (text, rules)              # one reference swap',
        '        return f"published {len(rules)} rules"',
        '',
        '    def current(self):',
        '        return self._live[1]',
        '',
        'def compile_line(line):',
        '    if ":" not in line:',
        '        raise SyntaxError(f"expected \':\' in {line!r}")',
        '    return line',
        '',
        'store = RuleStore(compile_line)',
        'print(store.publish("when items >= 3: discount 5%"))   # published 1 rules',
        'print(store.publish("when member discount 3%"))        # not published, ...',
        'print(store.current())                                 # still the old rule'
      ].join('\n'),
      lang: 'python'
    }
  },

  'diagnostics': {
    quiz: [
      { q: 'Which message is most useful to a merchandiser?',
        o: ['Error: unexpected token', 'rules.txt:2:6 E201 unknown field "itms" (hint: did you mean "items"?)', 'SyntaxError in parse_rule()', 'Rule invalid'], a: 1,
        why: 'It says where (file, line, column), what is wrong, how to fix it, and has a stable code to search for.' },
      { q: 'What does error recovery let the checker do?',
        o: ['Fix the user’s rules automatically', 'Run rules that have errors', 'Report all three errors in one run instead of stopping at the first', 'Hide errors from users'], a: 2,
        why: 'It records the error, skips to a safe point (the next line) and continues, so the user can fix everything at once.' },
      { q: 'Why keep the error code (E102) the same in Japanese and English messages?',
        o: ['Support, users and documentation can search for one code in either language', 'Codes are shorter than messages', 'Japanese cannot show numbers', 'It saves disk space'], a: 0,
        why: 'The text is translated through a catalog, but the code is the stable identifier that links tickets, docs and logs.' },
      { q: 'For <code>when total &gt;= 5000 and: discount 10%</code>, which 1-based column does the diagnostic give for the <code>:</code>?',
        o: ['22', '24', '20', '23'], a: 3,
        why: 'The colon is at index 22 counting from 0, so the 1-based column shown to people is 23.' }
    ],
    tryit: {
      task: '<b>Add “did you mean”.</b> Write <code>unknown_field(name, line, col)</code> that returns a rendered diagnostic, with a hint from <code>difflib.get_close_matches</code> when a field is close enough.',
      hint: 'Use <code>get_close_matches(name, FIELDS, n=1)</code>. Show the column 1-based and add the hint line only if there is a match.',
      solution: [
        'import difflib',
        'FIELDS = ["total", "items", "member"]',
        '',
        'def unknown_field(name, line, col):',
        '    out = [f"rules.txt:{line}:{col + 1}: E201 unknown field {name!r}"]',
        '    near = difflib.get_close_matches(name, FIELDS, n=1)',
        '    if near:',
        '        out.append(f"  hint: did you mean {near[0]!r}?")',
        '    return "\\n".join(out)',
        '',
        'print(unknown_field("itms", 2, 5))',
        '# rules.txt:2:6: E201 unknown field \'itms\'',
        '#   hint: did you mean \'items\'?',
        'print(unknown_field("colour", 3, 5))   # no hint: nothing is close'
      ].join('\n'),
      lang: 'python'
    }
  }
});
