/* Regular Expressions track: "Check yourself" quizzes and "Try it" tasks for the Foundations (core) lessons.
 * Numbers match the lessons (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'regex-literals': {
    quiz: [
      { q: 'In the lesson text, <code>re.findall(r\'v2.5\', text)</code> returned two matches. Why did <code>v2x5</code> match?',
        o: ['findall ignores the dot', 'The dot matches any one character, including x', 'v2x5 is a typo the engine corrects', 'findall matches parts of words only'], a: 1,
        why: 'An unescaped <code>.</code> is a metacharacter that matches any single character except a newline, so v2x5 fits v2.5.' },
      { q: 'Which pattern matches only the literal text <code>3.14</code>?',
        o: ['<code>r\'3.14\'</code>', '<code>r\'3..14\'</code>', '<code>r\'3\\.14\'</code>', '<code>r\'[3.14]\'</code>'], a: 2,
        why: '<code>\\.</code> is an escaped, real dot. <code>3.14</code> would also match 3x14, and <code>[3.14]</code> is a class that matches one character.' },
      { q: 'What does <code>re.search</code> return when the pattern appears twice?',
        o: ['A list of both matches', 'The last match', 'The number of matches', 'A match object for the first match'], a: 3,
        why: 'search stops at the first (leftmost) match. Use findall or finditer to get all of them.' },
      { q: 'Why write <code>r\'\\b\\w+\'</code> instead of <code>\'\\b\\w+\'</code>?',
        o: ['In a normal string, \\b becomes a backspace character before re sees it', 'Raw strings run faster', 'Without r, the pattern ignores case', 're only accepts raw strings'], a: 0,
        why: 'Python processes escapes in normal strings first: <code>\'\\b\'</code> is the backspace character. A raw string passes the backslash through to re.' }
    ],
    tryit: {
      task: 'A support tool lets staff search tickets for a text they type, such as <code>C++ (v2)</code>. Write a function <code>find_all(needle, text)</code> that returns every place the typed text appears <b>literally</b>, even when it contains metacharacters.',
      hint: 'Do not put the typed text into a pattern as it is. One function in re escapes every special character for you.',
      solution: [
        'import re',
        '',
        'def find_all(needle, text):',
        '    pattern = re.escape(needle)   # C\\+\\+\\ \\(v2\\)',
        '    return [m.start() for m in re.finditer(pattern, text)]',
        '',
        "print(find_all('C++ (v2)', 'Bug in C++ (v2); C++ (v2) again'))   # [7, 17]"
      ].join('\n'),
      lang: 'python'
    }
  },

  'char-classes': {
    quiz: [
      { q: 'In <code>\'Gate A7 opens 9:45, gate B12 at 10:05\'</code>, how many matches does <code>[0-9]</code> find?',
        o: ['4', '5', '10', '37'], a: 2,
        why: 'A class matches one character, so every digit is its own match: 7, 9, 4, 5, 1, 2, 1, 0, 0, 5 = 10.' },
      { q: 'What does <code>[^aeiou]</code> match?',
        o: ['Any one character that is not a lowercase vowel', 'A vowel at the start of the text', 'Any word without vowels', 'The characters ^, a, e, i, o and u'], a: 0,
        why: 'A <code>^</code> directly after <code>[</code> negates the class. Elsewhere in a class, ^ would be a literal character.' },
      { q: 'Which class is the same as <code>\\d</code> in a Python pattern with the <code>re.ASCII</code> flag?',
        o: ['<code>[0-9A-F]</code>', '<code>[0-9]</code>', '<code>[\\w]</code>', '<code>[.0-9]</code>'], a: 1,
        why: 'With re.ASCII, \\d is exactly 0-9. Without it, Python 3 \\d also matches other Unicode digits such as full-width ones.' },
      { q: 'A product code is two capital letters and then one digit, such as <code>AB7</code>. Which pattern fits it?',
        o: ['<code>[A-Z]\\d</code>', '<code>[A-Z][0-9][0-9]</code>', '<code>\\w\\w\\w</code>', '<code>[A-Z][A-Z]\\d</code>'], a: 3,
        why: 'Each class matches one character, so you need two letter classes and one digit. <code>\\w\\w\\w</code> would also accept 777 or a_b.' }
    ],
    tryit: {
      task: 'A chat moderation script must count how many characters in a message are <b>not</b> letters, digits or spaces, such as punctuation and symbols. Write <code>count_symbols(text)</code>.',
      hint: 'Negate a class that holds the word characters and the whitespace, then count the matches.',
      solution: [
        'import re',
        '',
        'def count_symbols(text):',
        "    return len(re.findall(r'[^\\w\\s]', text))",
        '',
        "print(count_symbols('Hi!! Meet at 9:30, ok?'))   # 5"
      ].join('\n'),
      lang: 'python'
    }
  },

  'quantifiers': {
    quiz: [
      { q: 'What does <code>re.findall(r\'\\d{3}\', \'2026\')</code> return?',
        o: ['<code>[\'202\']</code>', '<code>[\'202\', \'026\']</code>', '<code>[\'2026\']</code>', '<code>[]</code>'], a: 0,
        why: 'Matches do not overlap. After 202 the search continues at the 6, which is too short for another three digits.' },
      { q: 'Which strings does <code>colou?r</code> match?',
        o: ['only colour', 'color and colour', 'color, colour and colouur', 'colr and color'], a: 1,
        why: '<code>?</code> makes the u optional: zero or one u. colouur has two, and colr is missing the o.' },
      { q: 'Why does <code>re.findall(r\'\\d*\', \'a1\')</code> return empty strings too?',
        o: ['Because findall always adds an empty string', 'Because \\d* is greedy', 'Because * allows zero repetitions, so it matches the empty string at positions with no digit', 'Because a is not a digit and causes an error'], a: 2,
        why: 'A pattern that can match nothing will match nothing wherever a digit is missing. Use + when you need at least one.' },
      { q: 'You want one or more repeats of <code>ab</code>, such as ababab. Which pattern is right?',
        o: ['<code>ab+</code>', '<code>[ab]+</code>', '<code>a+b+</code>', '<code>(ab)+</code>'], a: 3,
        why: 'A quantifier applies to the token before it. <code>ab+</code> repeats only b, <code>[ab]+</code> allows bbaa, so group the pair.' }
    ],
    tryit: {
      task: 'Japanese mobile numbers in a fictional CRM export look like <code>090-1234-5678</code>, but some have no hyphens: <code>09012345678</code>. Write a pattern that finds both forms in a text, with each hyphen optional.',
      hint: 'Three digits, an optional hyphen, four digits, an optional hyphen, four digits. Use ? after each hyphen.',
      solution: [
        'import re',
        '',
        "PHONE = r'\\d{3}-?\\d{4}-?\\d{4}'",
        "text = 'Call 090-1234-5678 or 08098765432.'",
        'print(re.findall(PHONE, text))',
        "# ['090-1234-5678', '08098765432']"
      ].join('\n'),
      lang: 'python'
    }
  }
});
