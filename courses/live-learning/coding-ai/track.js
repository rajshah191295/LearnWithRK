/* AI Coding Assistants track — cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'How assistants work & asking well',
      rows: [
        ['Context window', 'The model only sees what is in it: your request, the instructions, and the files its tools read. Everything else is invisible'],
        ['Tools', 'Read files, search the code, edit, run commands and tests; each result goes back into the context'],
        ['Good request', 'Goal + examples (input → expected output) + constraints (language version, libraries, style, no new dependencies)'],
        ['Point at files', 'Name the files, functions and tests that matter instead of hoping the assistant finds them'],
        ['Small asks', 'One function or one step at a time beats “build the whole feature”']
      ]
    },
    {
      h: 'Verifying & tests first',
      rows: [
        ['Read every line', 'AI code can look right and call a made-up function, use the wrong argument order or miss an edge case'],
        ['Edge cases', 'Empty input, zero, negative numbers, None, very long strings, time zones, money rounding'],
        ['Run it', 'Never merge code you have not run; check that the API really exists in the version you use'],
        ['Tests first', 'Write (or have it write) the tests, see them <b>fail</b>, then ask for code that makes them pass'],
        ['Never edit tests to pass', 'If a test changed in the same diff as the fix, treat it as a red flag']
      ]
    },
    {
      h: 'The coding agent loop & context',
      rows: [
        ['Agent loop', 'Read → plan → edit → run tests → read errors → fix → repeat, until the tests pass or a step limit is hit'],
        ['Done means green', 'The test run, not the model’s message, decides when the task is finished'],
        ['Project instruction file', 'A short file in the repo with build/test commands, conventions and no-go areas; loaded into every session'],
        ['Keep it short', 'It costs context every time; put details in docs the agent can read when needed']
      ]
    },
    {
      h: 'Refactoring & debugging',
      rows: [
        ['Refactor', 'Change the shape, never the behaviour: pin today’s behaviour with tests, then one small checked change at a time'],
        ['Reproduce first', 'Turn the bug into a failing test before asking for a fix'],
        ['Give evidence', 'The exact error, logs and inputs — not “it is broken”'],
        ['Bisect', 'Find the commit that broke it (binary search over history), then ask for the smallest fix']
      ]
    },
    {
      h: 'Big changes & parallel agents',
      rows: [
        ['Plan first', 'Ask for a written plan; review it before any code is written'],
        ['Small diffs', 'Each step compiles and passes the tests on its own, so it can be reviewed and reverted'],
        ['Separate workspaces', 'One branch and folder (worktree) per agent, so parallel agents never edit the same files at once'],
        ['Merge one at a time', 'Run the tests after each merge; resolve conflicts by hand, then re-run']
      ]
    },
    {
      h: 'Guardrails & AI review',
      rows: [
        ['Permissions', 'deny · ask · allow rules for commands and files; risky actions (deploy, delete, push) always ask'],
        ['Sandbox', 'No production secrets, limited network, a throwaway file system'],
        ['Hooks', 'Your code runs before/after agent actions: format, lint, block edits to protected files'],
        ['AI review', 'Let an AI do a first pass, drop the noise, sort by severity — a person decides and approves']
      ]
    },
    {
      h: 'Security of AI-written code',
      rows: [
        ['Secrets', 'No keys in code; load them from the environment. A leaked key is rotated first'],
        ['Injection', 'SQL with parameters, commands as argument lists (no shell), escape output'],
        ['Invented packages', 'Check that every new package exists, is maintained and is approved in the lockfile'],
        ['Scan every diff', 'A secret / injection / dependency scan runs in CI, before a person reviews'],
        ['Rule of thumb', 'Tests prove it works; scans and review check what else it allows']
      ]
    },
    {
      h: 'Measuring & team workflow',
      rows: [
        ['Not lines of code', 'Lines and “% written by AI” are easy to grow and say nothing about value'],
        ['Measure', 'Lead time to production, review wait, change failure rate, PRs merged — against a baseline'],
        ['Small PRs', 'A size limit (e.g. 400 lines) keeps review real and fast'],
        ['CI gates', 'Lint, tests, security scan, size, “tests changed” — the same for people and agents'],
        ['Second person', 'Someone who is not the author approves; self-approval does not count'],
        ['Learn as a team', 'A repeated review comment becomes a line in the project instruction file']
      ]
    }
  ],
  project: {
    title: 'Ship one small feature with a coding assistant',
    intro: 'Put the whole track into practice on a real (small) feature in one of your own projects — or use the toy shop below. Write the spec yourself, get failing tests first, let the assistant work in small steps, review every diff, scan it, and keep a log of everything you had to fix. The starter runs with only the Python standard library: it is the “before” code plus a checker you will grow as you go.',
    steps: [
      '<b>Write the spec.</b> 4–6 short rules in plain words (for example: “SAVE10 takes 10% off”, “total never below 0”, “unknown code → clear error”). Keep it in <code>SPEC.md</code>.',
      '<b>Add a project instruction file.</b> How to run the tests, the code style, and two rules: “never edit tests to make them pass” and “no new packages without asking”.',
      '<b>Tests first.</b> Ask the assistant for one test per rule. Run them and make sure they <b>all fail</b>. Read each test: does it really check the rule?',
      '<b>Plan small steps.</b> Ask for a plan of 2–4 steps, each under ~100 lines. Edit the plan before any code is written.',
      '<b>One step at a time.</b> For each step: ask, read the whole diff, run the tests, and write down in <code>FIX_LOG.md</code> anything you had to correct.',
      '<b>Scan.</b> Run the <code>scan()</code> from the starter over your diff (secrets, SQL built with f-strings, shell commands, unknown imports). Fix every finding.',
      '<b>Open a PR.</b> Use the template: what and why, how it was tested, AI-assisted and what you checked by hand. Ask a teammate (or yourself tomorrow) to review it.',
      '<b>Look back.</b> Count the hand fixes and the time it took. Turn each repeated mistake into a new line of the project instruction file.'
    ],
    starter: [
      'import re',
      'from decimal import Decimal',
      '',
      '# ---- the code before the feature ----',
      'PRICES = {"tea": Decimal("3.50"), "cake": Decimal("4.25")}',
      '',
      'def subtotal(cart):',
      '    return sum((PRICES[item] * qty for item, qty in cart.items()),',
      '               Decimal("0"))',
      '',
      'def total(cart, code=None):',
      '    # TODO (feature): apply discount codes from SPEC.md',
      '    return subtotal(cart)',
      '',
      '# ---- tests: write these FIRST, one per spec rule ----',
      'def test_save10():',
      '    assert total({"tea": 2}, "SAVE10") == Decimal("6.30")',
      '',
      'def test_unknown_code():',
      '    try:',
      '        total({"tea": 1}, "NOPE")',
      '    except ValueError:',
      '        return                         # a clear error: good',
      '    raise AssertionError("unknown code was accepted")',
      '',
      '# ---- a tiny pre-merge scan for AI diffs ----',
      'RULES = {"secret": r\'(key|token)\\s*=\\s*"\\w{8,}\',',
      '         "sql-injection": r\'f"(SELECT|INSERT|UPDATE)\',',
      '         "shell-injection": r\'os\\.system\\(|shell=True\'}',
      'ALLOWED = {"re", "decimal"}            # your lockfile + stdlib',
      '',
      'def scan(diff_lines):',
      '    found = []',
      '    for n, line in enumerate(diff_lines, start=1):',
      '        if not line.startswith("+"):',
      '            continue',
      '        code = line[1:]',
      '        for name, rx in RULES.items():',
      '            if re.search(rx, code, re.I):',
      '                found.append((n, name))',
      '        m = re.match(r"\\s*(?:from|import) (\\w+)", code)',
      '        if m and m.group(1) not in ALLOWED:',
      '            found.append((n, "unknown-package"))',
      '    return found',
      '',
      'if __name__ == "__main__":',
      '    for t in [test_save10, test_unknown_code]:',
      '        try:',
      '            t(); print("PASS", t.__name__)',
      '        except AssertionError:',
      '            print("FAIL", t.__name__)    # red first is expected!',
      '    print(scan(["+API_KEY = \\"sk_live_12345678\\"", "+import totallyrealpkg"]))'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Measure it:</b> note the time from first commit to merge and how long the PR waited for review. Do a second feature without the rules and compare.',
      '<b>Hook it in:</b> run <code>scan()</code> and the tests automatically before every commit (a pre-commit hook or a CI job) and block on findings.',
      '<b>Parallel try:</b> give two agent sessions the same step in separate branches, compare the diffs, and merge the better one.',
      '<b>Review bot:</b> ask an assistant to review your final diff, then sort its comments into “real problem”, “nice to have” and “noise”.'
    ]
  }
};
