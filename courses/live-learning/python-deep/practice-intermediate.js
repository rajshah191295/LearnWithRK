/* Python Deep Dive track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'py-dataclasses': {
    quiz: [
      { q: 'Which methods does a plain <code>@dataclass</code> generate by default?', o: ['__init__, __repr__ and __eq__', 'Only __init__', '__init__, __hash__ and __lt__', '__repr__ and __str__ only'], a: 0,
        why: 'By default you get __init__, __repr__ and __eq__. Ordering needs order=True; hashing comes with frozen=True (and eq).' },
      { q: 'Why does a dataclass reject <code>items: list[Item] = []</code>?', o: ['Lists cannot be annotated', 'One list would be shared by every instance', 'Dataclasses do not allow defaults', 'Only tuples are allowed in dataclasses'], a: 1,
        why: 'A default value is created once. Use field(default_factory=list) so each instance gets its own new list.' },
      { q: 'An Order holds Item("tea-500", 1200, 2) and Item("mug-01", 2400). What is <code>o.total</code>?', o: ['3600', '6000', '4800', '2400'], a: 2,
        why: '1,200 × 2 + 2,400 × 1 = 4,800. qty defaults to 1 for the mug.' },
      { q: 'What happens on <code>item.price = 0</code> when Item is <code>frozen=True</code>?', o: ['The price silently stays the same', 'A new Item is returned', 'Only a warning is printed', 'FrozenInstanceError is raised'], a: 3,
        why: 'Frozen instances block attribute assignment. Use dataclasses.replace(item, price=0) to make a changed copy.' }
    ],
    tryit: {
      task: '<b>Model money safely.</b> Write a frozen dataclass <code>Money(amount: int, currency: str)</code> with an <code>add</code> method that refuses to add different currencies. Show that two equal Money values compare equal and can be used in a set.',
      hint: 'frozen=True gives you __eq__ and __hash__. Raise ValueError when currencies differ, and return a new Money from add().',
      solution: [
        'from dataclasses import dataclass',
        '',
        '@dataclass(frozen=True)',
        'class Money:',
        '    amount: int',
        '    currency: str = "JPY"',
        '',
        '    def add(self, other: "Money") -> "Money":',
        '        if other.currency != self.currency:',
        '            raise ValueError("currency mismatch")',
        '        return Money(self.amount + other.amount,',
        '                     self.currency)',
        '',
        'a = Money(1200).add(Money(800))',
        'print(a, a == Money(2000))   # ... True',
        'print(len({Money(5), Money(5)}))  # 1'
      ].join('\n'),
      lang: 'python'
    }
  },

  'py-decorators-ctx': {
    quiz: [
      { q: 'What does <code>@retry(times=3)</code> above <code>def fetch</code> mean?', o: ['fetch = retry(fetch, 3)', 'fetch = retry(times=3)(fetch)', 'retry is called every time fetch returns', 'fetch is run three times at import'], a: 1,
        why: 'retry(times=3) runs first and returns a decorator; that decorator receives fetch and returns the wrapper that replaces it.' },
      { q: 'Why use <code>functools.wraps</code> in a decorator?', o: ['It makes the wrapper run faster', 'It catches exceptions automatically', 'It keeps the original name and docstring on the wrapper', 'It is required for decorators to work'], a: 2,
        why: 'Without it, the wrapped function reports the name "inner" and loses its docstring, which confuses logs, debuggers and docs.' },
      { q: 'In a <code>@contextmanager</code> function, where should clean-up code go?', o: ['In a finally block around the yield', 'Before the yield', 'After the yield, without try', 'In __init__'], a: 0,
        why: 'If the with block raises, code after a bare yield never runs. try/finally guarantees the clean-up.' },
      { q: 'Attempts take 100 ms, 100 ms and 80 ms (the third succeeds). What does the timer print?', o: ['sync: 80 ms', 'sync: 100 ms', 'sync: 200 ms', 'sync: 280 ms'], a: 3,
        why: 'The with block covers the whole retried call: 100 + 100 + 80 = 280 ms.' }
    ],
    tryit: {
      task: '<b>Write a timing decorator.</b> Create <code>@timed</code> that prints how long a function took in milliseconds and still returns its result. Keep the original function name.',
      hint: 'Use time.perf_counter() before and after the call, and functools.wraps(fn) on the wrapper. Put the print in a finally block so it runs even on errors.',
      solution: [
        'import functools, time',
        '',
        'def timed(fn):',
        '    @functools.wraps(fn)',
        '    def inner(*a, **kw):',
        '        t0 = time.perf_counter()',
        '        try:',
        '            return fn(*a, **kw)',
        '        finally:',
        '            ms = (time.perf_counter() - t0) * 1000',
        '            print(f"{fn.__name__}: {ms:.1f} ms")',
        '    return inner',
        '',
        '@timed',
        'def total(xs: list[int]) -> int:',
        '    return sum(xs)',
        '',
        'print(total([1200, 2400]), total.__name__)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'py-packaging': {
    quiz: [
      { q: 'Which table in pyproject.toml tells pip which tool builds the package?', o: ['[project]', '[tool.build]', '[project.scripts]', '[build-system]'], a: 3,
        why: '[build-system] lists the build requirements and the build-backend, for example hatchling or setuptools.' },
      { q: 'What does <code>py3-none-any</code> in a wheel file name mean?', o: ['Pure Python 3 code with no compiled parts, for any platform', 'Only for Python 3.0', 'Built without dependencies', 'An unsigned, untested build'], a: 0,
        why: 'The tags are Python tag, ABI tag and platform tag. none/any means no compiled extension, so one wheel fits every OS.' },
      { q: 'An application deploys to production every week. How should it handle dependency versions?', o: ['Only ranges in pyproject.toml', 'No versions at all, always latest', 'Ranges plus a lock file with exact versions', 'Copy the packages into the repo'], a: 2,
        why: 'Ranges say what is compatible; the lock file makes every deploy install the exact set that was tested.' },
      { q: 'kanjikit 1.4.0 removes a public function. What should the next version be?', o: ['1.4.1', '2.0.0', '1.5.0', '1.4.0-fix'], a: 1,
        why: 'Removing public API can break users, so semantic versioning asks for a new major version.' }
    ],
    tryit: {
      task: '<b>Check a version rule.</b> Write a function that takes a current version like <code>"1.4.0"</code> and a change type (<code>"fix"</code>, <code>"feature"</code> or <code>"breaking"</code>) and returns the next semantic version.',
      hint: 'Split on dots into three ints. A breaking change bumps major and resets minor and patch; a feature bumps minor and resets patch.',
      solution: [
        'def bump(version: str, change: str) -> str:',
        '    major, minor, patch = map(int, version.split("."))',
        '    if change == "breaking":',
        '        return f"{major + 1}.0.0"',
        '    if change == "feature":',
        '        return f"{major}.{minor + 1}.0"',
        '    if change == "fix":',
        '        return f"{major}.{minor}.{patch + 1}"',
        '    raise ValueError(change)',
        '',
        'print(bump("1.4.0", "fix"))       # 1.4.1',
        'print(bump("1.4.0", "feature"))   # 1.5.0',
        'print(bump("1.4.0", "breaking"))  # 2.0.0'
      ].join('\n'),
      lang: 'python'
    }
  }
});
