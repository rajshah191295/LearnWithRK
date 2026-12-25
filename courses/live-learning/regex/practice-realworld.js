/* Regular Expressions track: "Check yourself" quizzes and "Try it" tasks for the Real world (pro) lessons.
 * Numbers match the lessons (realworld.js). Companies and data are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'log-parsing': {
    quiz: [
      { q: 'In the Hoshizora Mart log, how many of the 7 lines did the named-group pattern parse?',
        o: ['5', '6', '7', '3'], a: 1,
        why: 'Six request lines fit the format; the health-check line did not and was counted as unparsed.' },
      { q: 'Why keep a list of lines that did not match?',
        o: ['To make the script slower', 'Because re requires it', 'A format change or broken line shows up there, instead of silently vanishing', 'To store them twice'], a: 2,
        why: 'If a deploy changes the log format, every new line would fail. Counting failures turns that into a visible signal.' },
      { q: 'Which is the safest pattern for the status field in <code>... /pay 503 2410ms</code>?',
        o: ['<code>(?P&lt;status&gt;\\d{3})</code> between two spaces, inside a pattern anchored with ^ and $', '<code>5\\d\\d</code> anywhere in the line', '<code>.*(\\d+).*</code>', '<code>\\d+</code>'], a: 0,
        why: 'Anchoring the whole line and placing the field between its neighbours stops a 503 inside a path or a time like 1503 ms from being taken as the status.' },
      { q: 'The parsed data shows every 5xx on POST /pay at about 2.6 s. What is the right next step?',
        o: ['Restart every server at once', 'Delete the slow lines from the log', 'Close the alert: it is only three lines', 'Treat it as a lead and confirm it in the payment service\'s metrics and status'], a: 3,
        why: 'A log slice gives a hypothesis. Confirm it with other data before changing anything in production.' }
    ],
    tryit: {
      task: 'From the same access log format, write code that prints the average latency in ms <b>per path</b>, using the named groups <code>path</code> and <code>ms</code>.',
      hint: 'Collect a list of ms values per path in a dict (collections.defaultdict(list) helps), then divide the sum by the length.',
      solution: [
        'import re',
        'from collections import defaultdict',
        '',
        "LINE = re.compile(r'^(?P<ip>\\S+) (?P<verb>[A-Z]+) (?P<path>\\S+) '",
        "                  r'(?P<status>\\d{3}) (?P<ms>\\d+)ms$')",
        'by_path = defaultdict(list)',
        'for line in open(\'access.log\'):',
        '    m = LINE.match(line.rstrip(\'\\n\'))',
        '    if m:',
        "        by_path[m['path']].append(int(m['ms']))",
        'for path, ms in by_path.items():',
        "    print(path, round(sum(ms) / len(ms)))"
      ].join('\n'),
      lang: 'python'
    }
  },

  'japanese-text': {
    quiz: [
      { q: 'Does <code>re.fullmatch(r\'\\d+\', \'１５０\')</code> match in Python 3?',
        o: ['No, \\d is only 0-9', 'Yes, \\d matches any Unicode decimal digit, including full-width ones', 'Only with re.UNICODE written explicitly', 'It raises an error'], a: 1,
        why: 'For str patterns, \\d is Unicode-aware by default. Use [0-9] or re.ASCII when you mean ASCII digits only.' },
      { q: 'What does NFKC normalisation do to <code>１５０－０００１</code>?',
        o: ['Nothing', 'It removes the hyphen', 'It turns it into <code>150-0001</code>', 'It converts it to kanji numerals'], a: 2,
        why: 'NFKC maps full-width ASCII characters, including digits and the full-width hyphen-minus, to their plain forms.' },
      { q: 'Why did <code>150ー0001</code> still fail the “better” pattern after NFKC?',
        o: ['Because ー is the katakana long-vowel mark, not a hyphen, and NFKC keeps it', 'Because it has too many digits', 'Because NFKC removed the hyphen', 'Because \\d does not match 0'], a: 0,
        why: 'ー looks like a dash, but it is a different character. The final pattern lists the look-alikes explicitly: [-ー‐−].' },
      { q: 'You need to match any katakana with <code>\\p{Katakana}</code>. What do you use?',
        o: ['Python\'s built-in re', 'The re.ASCII flag', 'str.isalpha()', 'The third-party regex module'], a: 3,
        why: 'Python\'s built-in re has no \\p{...} classes. Use ranges such as [ァ-ヶー], or the regex module from PyPI.' }
    ],
    tryit: {
      task: 'A fictional members form gets phone numbers like <code>０３－１２３４－５６７８</code>, <code>03-1234-5678</code> and <code>0312345678</code>. Write <code>clean_phone(s)</code> that normalises, checks for a 10-digit number with optional hyphens after the 2nd and 6th digits, and returns <code>03-1234-5678</code> style or None.',
      hint: 'Normalise with NFKC, fullmatch three [0-9] groups with optional hyphens between them, then join the groups with hyphens.',
      solution: [
        'import re, unicodedata',
        '',
        "TEL = re.compile(r'([0-9]{2})-?([0-9]{4})-?([0-9]{4})')",
        '',
        'def clean_phone(s):',
        "    s = unicodedata.normalize('NFKC', s).strip()",
        '    m = TEL.fullmatch(s)',
        "    return '-'.join(m.groups()) if m else None",
        '',
        "print(clean_phone('０３－１２３４－５６７８'))   # 03-1234-5678",
        "print(clean_phone('0312345678'))           # 03-1234-5678"
      ].join('\n'),
      lang: 'python'
    }
  },

  'validation-tradeoffs': {
    quiz: [
      { q: 'Which of the five Kumo Travel inputs did the buggy <code>re.search(r\'KT-\\d{6}\', s)</code> wrongly accept?',
        o: ['kt-204816', 'KT-20481', 'XKT-2048160', 'KT-204816'], a: 2,
        why: 'search found KT-204816 inside XKT-2048160. The value has an extra X and seven digits, so it should fail.' },
      { q: 'Why can <code>^KT-\\d{6}$</code> still let something odd through in Python?',
        o: ['$ also matches just before a trailing newline, so \'KT-204816\\n\' passes', '^ is ignored in Python', '\\d{6} allows 7 digits', 'It cannot, it is identical to fullmatch'], a: 0,
        why: 'Python\'s $ matches at the end or before a final newline. re.fullmatch (or \\Z) requires the real end of the string.' },
      { q: 'What is the most reliable way to know an e-mail address works?',
        o: ['A regex that implements the full address standard', 'Checking it ends in .com or .jp', 'Rejecting any address with a plus sign', 'A loose shape check, then a confirmation e-mail the user must click'], a: 3,
        why: 'Only delivery proves the address exists. Strict patterns mostly reject real addresses, for example ones with + or new domain names.' },
      { q: 'A field must hold a real calendar date in YYYY-MM-DD form. What should the code do?',
        o: ['Only a regex', 'Parse it with datetime.strptime and handle ValueError', 'Check the length is 10', 'Accept anything and fix it later'], a: 1,
        why: 'A regex checks the shape; strptime also checks the calendar, so 2026-02-30 is rejected.' }
    ],
    tryit: {
      task: 'Write a parametrized pytest test for <code>strict(s)</code> from the lesson: the five inputs and whether each should pass. It should fail the day someone breaks the pattern.',
      hint: 'Use pytest.mark.parametrize with pairs of (input, expected) and assert bool(strict(s)) == expected.',
      solution: [
        'import pytest',
        'from validate import strict',
        '',
        "@pytest.mark.parametrize('s, ok', [",
        "    ('KT-204816', True),",
        "    ('kt-204816', True),",
        "    ('XKT-2048160', False),",
        "    ('KT-20481', False),",
        "    (' KT-204816 ', True),",
        '])',
        'def test_strict(s, ok):',
        '    assert bool(strict(s)) == ok'
      ].join('\n'),
      lang: 'python'
    }
  }
});
