/* Regular Expressions track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels. Patterns use Python's re syntax. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Characters and classes',
      rows: [
        ['abc', 'Letters and digits match themselves'],
        ['.', 'Any one character except a newline (re.S makes it match newlines too)'],
        ['\\. \\* \\(', 'Escape a metacharacter to match it literally; <code>re.escape(s)</code> escapes a whole string'],
        ['[abc] [a-z] [^0-9]', 'One character from a set, a range, or not in the set'],
        ['\\d \\w \\s', 'Digit, word character, whitespace; \\D \\W \\S are the opposites (Unicode-aware unless re.ASCII)']
      ]
    },
    {
      h: 'Quantifiers',
      rows: [
        ['? * +', 'Zero or one · zero or more · one or more'],
        ['{3} {2,} {2,4}', 'Exactly 3 · 2 or more · 2 to 4'],
        ['Greedy', 'Takes as many as possible, then gives back if the rest fails'],
        ['Lazy: *? +? ??', 'Takes as few as possible, then grows'],
        ['Possessive / atomic', '<code>a++</code>, <code>(?&gt;...)</code> never give back (Python 3.11+)']
      ]
    },
    {
      h: 'Anchors, groups and lookaround',
      rows: [
        ['^ $', 'Start / end of the text; of each line with re.M'],
        ['\\b \\A \\Z', 'Word boundary · very start · very end'],
        ['( ) (?: )', 'Capturing group · non-capturing group'],
        ['(?P&lt;name&gt; ) \\1', 'Named group · backreference to group 1'],
        ['(?= ) (?! ) (?&lt;= ) (?&lt;! )', 'Lookahead, negative lookahead, lookbehind (fixed width), negative lookbehind']
      ]
    },
    {
      h: 'Python re functions',
      rows: [
        ['re.search / re.match', 'First match anywhere · only at position 0'],
        ['re.fullmatch', 'The whole string must match: use it for validation'],
        ['re.findall / re.finditer', 'All matches as strings or tuples · as match objects'],
        ['re.sub / re.split', 'Replace (\\1, \\g&lt;name&gt; or a function) · split on a pattern'],
        ['Flags', 're.I ignore case · re.M multiline · re.S dotall · re.X verbose · re.A ASCII']
      ]
    },
    {
      h: 'Safe habits',
      rows: [
        ['Raw strings', 'Always write patterns as <code>r\'...\'</code>'],
        ['Normalise first', 'strip(), case, and NFKC for Japanese input before matching'],
        ['No nested quantifiers', '<code>(a+)+</code> and similar can backtrack for a very long time (ReDoS)'],
        ['Shape vs meaning', 'Use datetime, json, csv or html.parser when the format has real rules'],
        ['Test lists', 'Keep good and bad examples as parametrized tests']
      ]
    }
  ],
  project: {
    title: 'Clean a Messy Customer Export',
    intro: 'A fictional shop, Sakura Zakka, exports customer rows from three old systems: postal codes, phone numbers and order ids arrive in every format. ' +
      'You build a small Python script that normalises each field, validates it with fullmatch, writes a clean CSV and lists every row it could not fix.',
    steps: [
      '<b>Read the rows.</b> Load <code>export.txt</code> (the starter shows the format) and split each line on <code>|</code> with re.split, allowing spaces around it.',
      '<b>Normalise.</b> Apply <code>unicodedata.normalize(\'NFKC\', ...)</code> and strip() to every field before any pattern runs.',
      '<b>Postal codes.</b> Accept an optional 〒, three digits, an optional dash look-alike and four digits. Store them as <code>NNN-NNNN</code> built from the groups.',
      '<b>Phones.</b> Accept 10 or 11 digits with optional hyphens, using named groups, and store a single hyphenated form.',
      '<b>Order ids.</b> Use <code>re.fullmatch(r\'SZ-[0-9]{6}\', s.upper())</code>. Never use search for validation.',
      '<b>Report.</b> Write good rows to <code>clean.csv</code> with the csv module, and bad rows with the reason to <code>errors.csv</code>. Print the counts.',
      '<b>Test.</b> Put every sample from the starter into a pytest parametrize list with its expected result.'
    ],
    starter: [
      'import re, csv, unicodedata',
      '',
      '# export.txt  (name | postal | phone | order id)',
      '# Aoi Tanaka | 〒150-0001 | 03-1234-5678 | SZ-104233',
      '# Ken Mori   | １５０－０００１ | ０９０１２３４５６７８ | sz-104234',
      '# Yui Abe    | 1500001 | 090-1234-567 | SZ-10423',
      '',
      "SPLIT = re.compile(r'\\s*\\|\\s*')",
      "POSTAL = re.compile(r'〒?([0-9]{3})[-ー‐−]?([0-9]{4})')",
      '',
      'def norm(s):',
      "    return unicodedata.normalize('NFKC', s).strip()",
      '',
      'def clean_postal(s):',
      '    m = POSTAL.fullmatch(norm(s))',
      "    return f'{m[1]}-{m[2]}' if m else None",
      '',
      '# TODO: clean_phone, clean_order, read rows, write clean.csv / errors.csv'
    ].join('\n'),
    done: [
      'Every field is normalised with NFKC before matching',
      'All validation uses re.fullmatch, never re.search',
      'Postal codes and phones are stored in one canonical form built from groups',
      'errors.csv lists each bad row with the field and reason',
      'A parametrized test covers every starter sample, good and bad'
    ],
    stretch: [
      'Add re.VERBOSE with comments to the phone pattern.',
      'Time your patterns on a 10,000-character near-miss string to make sure none backtracks badly.',
      'Extract the katakana reading of names from a フリガナ column with [ァ-ヶー]+ and check it is katakana only.'
    ]
  }
};
