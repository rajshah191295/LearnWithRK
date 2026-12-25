/* Regular Expressions track: "Check yourself" quizzes and "Try it" tasks for the Intermediate (mid) lessons.
 * Numbers match the lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'anchors-boundaries': {
    quiz: [
      { q: 'In <code>\'cat concat cat. scatter cat\'</code>, how many matches does <code>\\bcat\\b</code> find?',
        o: ['2', '3', '4', '5'], a: 1,
        why: 'Only the three whole words. In concat and scatter, cat touches other letters, so there is no word boundary on at least one side.' },
      { q: 'A log has three lines, and two of them start with ERROR. What does <code>re.findall(r\'^ERROR\', log)</code> return without flags?',
        o: ['Both ERRORs', 'Every ERROR anywhere in the text', 'An error, because ^ needs re.M', 'Only the ERROR at the very start of the text'], a: 3,
        why: 'Without re.M, ^ means the start of the whole string. With re.MULTILINE it also matches after every newline.' },
      { q: 'Which call accepts <code>\'2026\'</code> but rejects <code>\'20261\'</code>?',
        o: ['<code>re.fullmatch(r\'\\d{4}\', s)</code>', '<code>re.search(r\'\\d{4}\', s)</code>', '<code>re.match(r\'\\d{4}\', s)</code>', '<code>re.findall(r\'\\d{4}\', s)</code>'], a: 0,
        why: 'fullmatch needs the pattern to cover the whole string. search and match both find 2026 inside 20261.' },
      { q: 'What makes an anchor “zero-width”?',
        o: ['It matches an empty string only', 'It works only at the start of the text', 'It tests a position and consumes no characters', 'It is ignored by findall'], a: 2,
        why: 'Anchors and boundaries check where the engine is, then the next token starts at the same position. They never appear in the match text.' }
    ],
    tryit: {
      task: 'In a code review you must rename the variable <code>id</code> to <code>user_id</code> in a snippet, without touching <code>idx</code>, <code>valid</code> or <code>id_card</code>. Write the <code>re.sub</code> call.',
      hint: 'Put a word boundary on both sides. Remember that _ is a word character, so id_card has no boundary after id.',
      solution: [
        'import re',
        '',
        "code = 'id = idx + valid(id) or id_card'",
        "print(re.sub(r'\\bid\\b', 'user_id', code))",
        "# user_id = idx + valid(user_id) or id_card"
      ].join('\n'),
      lang: 'python'
    }
  },

  'groups-captures': {
    quiz: [
      { q: 'What does <code>re.findall(r\'(\\d{4})-(\\d{2})-(\\d{2})\', s)</code> return for two dates?',
        o: ['A list of two full date strings', 'A list of two tuples, each with year, month and day', 'One match object', 'A list of six separate numbers in one flat list'], a: 1,
        why: 'With more than one group, findall returns one tuple of group values per match.' },
      { q: 'Why does <code>re.findall(r\'\\w+\\.(png|jpg)\', f)</code> return only <code>[\'png\', \'jpg\']</code>?',
        o: ['Because \\w+ is lazy', 'Because png and jpg are reserved words', 'Because the dot is escaped', 'Because with one capturing group, findall returns that group, not the whole match'], a: 3,
        why: 'Change the group to non-capturing, <code>(?:png|jpg)</code>, or wrap the whole pattern in a group to get the full file names.' },
      { q: 'How do you read a named group <code>(?P&lt;y&gt;\\d{4})</code> from a match <code>m</code>?',
        o: ['<code>m[\'y\']</code> or <code>m.group(\'y\')</code>', '<code>m.y</code>', '<code>m.named(\'y\')</code>', '<code>m.groups()[\'y\']</code>'], a: 0,
        why: 'Match objects support m[\'y\'], m.group(\'y\') and m.groupdict()[\'y\']. groups() returns a tuple, so it cannot be indexed by name.' },
      { q: 'What does <code>\\b(\\w+) \\1\\b</code> find?',
        o: ['Any two words', 'A word followed by a number', 'A word repeated twice in a row, such as “the the”', 'The first word of each line'], a: 2,
        why: '<code>\\1</code> is a backreference: it must match exactly the text group 1 captured.' }
    ],
    tryit: {
      task: 'Version tags in a release log look like <code>v3.12.1</code>. Write a function that returns a dict with <code>major</code>, <code>minor</code> and <code>patch</code> as integers, or <code>None</code> if the text holds no tag.',
      hint: 'Use three named groups for the numbers, escape the dots, then convert the groupdict values with int().',
      solution: [
        'import re',
        '',
        "TAG = re.compile(r'v(?P<major>\\d+)\\.(?P<minor>\\d+)\\.(?P<patch>\\d+)')",
        '',
        'def version(text):',
        '    m = TAG.search(text)',
        '    if not m:',
        '        return None',
        '    return {k: int(v) for k, v in m.groupdict().items()}',
        '',
        "print(version('Released v3.12.1 today'))",
        "# {'major': 3, 'minor': 12, 'patch': 1}"
      ].join('\n'),
      lang: 'python'
    }
  },

  'greedy-lazy': {
    quiz: [
      { q: 'What does <code>re.findall(r\'&lt;.+&gt;\', \'A &lt;b&gt;Sale&lt;/b&gt; or &lt;i&gt;new&lt;/i&gt;!\')</code> return?',
        o: ['Four tags', 'One match from the first &lt; to the last &gt;', 'Two matches, one per pair of tags', 'No match'], a: 1,
        why: 'The greedy .+ runs to the end, then backtracks only until a &gt; follows: the last one in the text.' },
      { q: 'What does the <code>?</code> in <code>.+?</code> do?',
        o: ['Makes the whole group optional', 'Allows zero characters', 'Makes the match case-insensitive', 'Makes the quantifier lazy: as few characters as possible'], a: 3,
        why: 'After a quantifier, ? switches it to lazy. On its own after a token, ? means zero or one.' },
      { q: 'Why is <code>&lt;[^&gt;]+&gt;</code> often better than <code>&lt;.+?&gt;</code>?',
        o: ['It cannot run past a &gt;, so it needs no backtracking and states the rule clearly', 'It also parses nested HTML', 'It is greedy, so it finds more tags', 'It works without the re module'], a: 0,
        why: 'A negated class describes exactly what may appear inside the tag. Both give the same answer here, but the class is clearer and does less work.' },
      { q: 'You need every link from a large set of real web pages. What is the best tool?',
        o: ['A lazy regex such as <code>href="(.*?)"</code>', 'A greedy regex', 'An HTML parser such as html.parser', 'str.split on quotes'], a: 2,
        why: 'Real HTML has nesting, single quotes, odd spacing and comments. A parser handles them; a regex works only on small, known input.' }
    ],
    tryit: {
      task: 'A config line holds several quoted values: <code>name="Aoi" city="Kobe" team="Data"</code>. Write a pattern that returns just the three values, without the quotes.',
      hint: 'Match a quote, capture a run of characters that are not quotes, then the closing quote. findall returns the group.',
      solution: [
        'import re',
        '',
        "line = 'name=\"Aoi\" city=\"Kobe\" team=\"Data\"'",
        "print(re.findall(r'\"([^\"]*)\"', line))",
        "# ['Aoi', 'Kobe', 'Data']"
      ].join('\n'),
      lang: 'python'
    }
  }
});
