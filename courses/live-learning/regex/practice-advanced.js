/* Regular Expressions track: "Check yourself" quizzes and "Try it" tasks for the Advanced (adv) lessons.
 * Numbers match the lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lookaround': {
    quiz: [
      { q: 'In <code>\'Pay $40 now, $125 later, 300 pts\'</code>, what does <code>re.findall(r\'(?&lt;=\\$)\\d+\', t)</code> return?',
        o: ['<code>[\'$40\', \'$125\']</code>', '<code>[\'40\', \'125\', \'300\']</code>', '<code>[\'40\', \'125\']</code>', '<code>[\'300\']</code>'], a: 2,
        why: 'The lookbehind requires a $ before the digits but does not include it in the match.' },
      { q: 'Why does <code>(?&lt;!\\$)\\b\\d+</code> need the <code>\\b</code>?',
        o: ['Without it, the pattern would still match 25 inside $125', 'Lookbehinds only work next to \\b', 'It makes the pattern faster', 'It stops the match at the end of the number'], a: 0,
        why: 'At the 2 of 125, the character before is 1, not $, so the negative lookbehind passes. \\b forbids starting in the middle of a number.' },
      { q: 'Which pattern requires at least one digit somewhere in the string, checked from the start?',
        o: ['<code>^\\d</code>', '<code>^(?=.*\\d)</code>', '<code>^(?!\\d)</code>', '<code>\\d$</code>'], a: 1,
        why: 'The lookahead scans ahead from the start for any digit, without moving the engine. <code>^\\d</code> only checks the first character.' },
      { q: 'Which lookbehind does Python\'s built-in re reject?',
        o: ['<code>(?&lt;=\\$)</code>', '<code>(?&lt;=USD )</code>', '<code>(?&lt;!-)</code>', '<code>(?&lt;=\\$\\s*)</code>'], a: 3,
        why: 'Python\'s re needs lookbehinds of a fixed width. \\s* can be any length, so compiling raises an error.' }
    ],
    tryit: {
      task: 'An invoice line says <code>Total: 4800 JPY, tax 480 JPY, ref 2026</code>. Extract only the amounts followed by <code> JPY</code>, without the currency in the result.',
      hint: 'Match the digits and add a lookahead for a space and JPY.',
      solution: [
        'import re',
        '',
        "line = 'Total: 4800 JPY, tax 480 JPY, ref 2026'",
        "print(re.findall(r'\\d+(?= JPY)', line))",
        "# ['4800', '480']"
      ].join('\n'),
      lang: 'python'
    }
  },

  'catastrophic-backtracking': {
    quiz: [
      { q: 'How many ways can <code>(a+)+</code> split <code>aaaa</code> into groups?',
        o: ['4', '6', '8', '16'], a: 2,
        why: 'n a\'s can be split in 2<sup>n-1</sup> ways; for 4 that is 8, the chips in the lesson.' },
      { q: 'When is <code>^(a+)+$</code> slow?',
        o: ['On input that almost matches but fails at the end, such as many a\'s and a !', 'On any input that matches', 'On empty input', 'Only when the re.I flag is set'], a: 0,
        why: 'A success returns at the first working split. The near miss forces the engine to try every split before it can say no.' },
      { q: 'Which rewrite of <code>^(a+)+$</code> matches the same strings without the blow-up?',
        o: ['<code>^(a*)*$</code>', '<code>^a+$</code>', '<code>^(a|aa)+$</code>', '<code>^(a+)+?$</code>'], a: 1,
        why: 'Every string of one or more a\'s fits both, but ^a+$ has only one way to match. The other options keep overlapping choices.' },
      { q: 'Your app lets users type their own search patterns. What is the safest choice?',
        o: ['Python\'s re with a lazy quantifier', 'Running the pattern twice', 'Adding re.VERBOSE', 'An engine with a linear-time guarantee, such as RE2, plus input limits'], a: 3,
        why: 'User patterns can contain any nesting. RE2-style engines do not backtrack, so their running time grows linearly with the input.' }
    ],
    tryit: {
      task: 'A teammate wrote <code>^(\\w+\\s?)+$</code> to check that a field contains words separated by single spaces. A long input ending in <code>!</code> freezes the API. Rewrite it so each character can be matched in only one way.',
      hint: 'Make the space required between words: one word, then any number of “space + word” pairs.',
      solution: [
        'import re',
        '',
        "SAFE = re.compile(r'^\\w+(?: \\w+)*$')",
        '',
        "print(bool(SAFE.match('tokyo osaka kobe')))   # True",
        "print(bool(SAFE.match('a' * 50 + '!')))        # False, at once"
      ].join('\n'),
      lang: 'python'
    }
  },

  'sub-split-flags': {
    quiz: [
      { q: 'What does <code>re.sub(r\'(\\d{2})/(\\d{2})/(\\d{4})\', r\'\\3-\\1-\\2\', \'12/25/2026\')</code> return?',
        o: ['<code>\'2026-25-12\'</code>', '<code>\'12-25-2026\'</code>', '<code>\'2026-12-25\'</code>', '<code>\'25-12-2026\'</code>'], a: 2,
        why: 'Group 3 is the year, group 1 the month, group 2 the day, so \\3-\\1-\\2 gives year-month-day.' },
      { q: 'What does <code>re.split(r\'[,;]\\s*\', \'tea, rice;miso;  nori\')</code> return?',
        o: ['<code>[\'tea\', \'rice\', \'miso\', \'nori\']</code>', '<code>[\'tea\', \' rice\', \'miso\', \'  nori\']</code>', '<code>[\'tea, rice\', \'miso\', \'nori\']</code>', '<code>[\'tea\', \',\', \'rice\', \';\', \'miso\', \';\', \'nori\']</code>'], a: 0,
        why: 'The separator pattern takes the spaces after each comma or semicolon too. Separators appear in the list only if the pattern has a capturing group.' },
      { q: 'What is wrong with <code>re.sub(p, r, s, re.IGNORECASE)</code>?',
        o: ['Nothing, it ignores case', 'IGNORECASE does not exist', 're.sub cannot take flags', 'The fourth positional argument is count, so the flag is used as a count'], a: 3,
        why: 'The signature is re.sub(pattern, repl, string, count=0, flags=0). Pass flags=re.IGNORECASE by name.' },
      { q: 'What does <code>re.VERBOSE</code> change?',
        o: ['It prints debug output', 'Whitespace in the pattern is ignored and # starts a comment', 'Matching becomes case-insensitive', 'The dot also matches newlines'], a: 1,
        why: 'VERBOSE lets you lay out a long pattern over several lines with comments. Use \\s or [ ] when you need a real space.' }
    ],
    tryit: {
      task: 'Before logs leave a server, e-mail addresses must be masked: keep the first letter and the domain, as in <code>a***@example.jp</code>. Write <code>mask(text)</code> with re.sub and a function as the replacement.',
      hint: 'Capture the first character, the rest of the local part and the @domain in groups. The function builds the new text from m[1] and m[3].',
      solution: [
        'import re',
        '',
        "EMAIL = re.compile(r'([\\w.+-])([\\w.+-]*)(@[\\w-]+(?:\\.[\\w-]+)+)')",
        '',
        'def mask(text):',
        "    return EMAIL.sub(lambda m: m[1] + '***' + m[3], text)",
        '',
        "print(mask('login ok: aoi.tanaka@example.jp'))",
        "# login ok: a***@example.jp"
      ].join('\n'),
      lang: 'python'
    }
  }
});
