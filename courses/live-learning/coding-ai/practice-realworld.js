/* AI Coding Assistants track — practice for the real-world lessons (quiz + try it). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'secure-ai-code': {
    quiz: [
      { q: 'An AI diff passes all its tests. What can still be wrong with it?', o: ['Nothing — passing tests prove it is safe', 'Only the code style', 'It can leak a secret, allow injection or import a package that does not exist', 'Only the speed'], a: 2,
        why: 'Tests check the behaviour you asked for. Security problems come from inputs and side effects no test asked about.' },
      { q: 'The agent wrote <code>f"SELECT * FROM users WHERE name=\'{name}\'"</code>. What is the fix?', o: ['Use a query parameter: <code>execute(q, (name,))</code>', 'Make the name upper case', 'Add a comment', 'Wrap it in try/except'], a: 0,
        why: 'Parameters keep data separate from the SQL, so a crafted name cannot change the query.' },
      { q: 'The assistant imports a package you have never heard of. What should you do first?', o: ['Install it and see', 'Check that it really exists in the registry, is maintained, and add it to the lockfile only after approval', 'Rename it', 'Ask the agent if it is safe'], a: 1,
        why: 'Models can invent package names. Attackers register such names with malware, so check before you install.' },
      { q: 'A coding agent committed a real API key. Which step comes first?', o: ['Delete the line and push', 'Rewrite git history and hope', 'Add a code comment', 'Revoke and rotate the key — treat it as leaked'], a: 3,
        why: 'Once a key is pushed it may already be copied. Rotate it first, then move it to the environment and add a secret scan.' }
    ],
    tryit: {
      task: 'Write <code>scan(diff)</code> that returns <code>(line_number, problem)</code> pairs for added lines (starting with <code>+</code>): <code>"secret"</code> for <code>key = "…8+ chars…"</code>, <code>"sql-injection"</code> for an f-string starting with SELECT, and <code>"unknown-package"</code> for an import not in <code>ALLOWED</code>. Test it on the 4-line diff in the hint.',
      hint: 'Diff: <code>["+import requests", "+import fastjsonx", \'+API_KEY = "sk_live_9f3a7c21b8"\', \'+q = f"SELECT * FROM t WHERE id={x}"\']</code>. Use <code>re.search</code> with <code>re.I</code>, and <code>re.match(r"\\s*import (\\w+)", code)</code> for imports.',
      solution: [
        'import re',
        'RULES = {"secret": r\'(key|token)\\s*=\\s*"\\w{8,}\',',
        '         "sql-injection": r\'f"SELECT\'}',
        'ALLOWED = {"requests", "json", "os"}',
        '',
        'def scan(diff):',
        '    found = []',
        '    for n, line in enumerate(diff, start=1):',
        '        if not line.startswith("+"):',
        '            continue',
        '        code = line[1:]',
        '        for name, rx in RULES.items():',
        '            if re.search(rx, code, re.I):',
        '                found.append((n, name))',
        '        m = re.match(r"\\s*import (\\w+)", code)',
        '        if m and m.group(1) not in ALLOWED:',
        '            found.append((n, "unknown-package"))',
        '    return found',
        '',
        'diff = ["+import requests", "+import fastjsonx",',
        '        \'+API_KEY = "sk_live_9f3a7c21b8"\',',
        '        \'+q = f"SELECT * FROM t WHERE id={x}"\']',
        'print(scan(diff))',
        '# [(2, \'unknown-package\'), (3, \'secret\'), (4, \'sql-injection\')]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'measuring-impact': {
    quiz: [
      { q: 'After adopting an assistant, lines changed per month went up 5×. What does that tell you?', o: ['The team is 5× more productive', 'Very little on its own — check lead time, review time and defects', 'The code is 5× better', 'The team should hire fewer people'], a: 1,
        why: 'Lines are easy to grow and say nothing about value. More lines can even mean more to review and more bugs.' },
      { q: 'What does “lead time” measure?', o: ['Time from first commit to the change running in production', 'Time spent in meetings', 'How long the model takes to answer', 'Time to write the first line'], a: 0,
        why: 'Lead time is how long a change takes to reach users — the speed they actually feel.' },
      { q: 'With AI, PRs got much bigger and review wait went from 5 h to 17 h. What is the most likely fix?', o: ['Hire a faster model', 'Stop doing reviews', 'Keep PRs small, write tests first and review every diff', 'Merge at night'], a: 2,
        why: 'Big diffs pile up in the review queue and hide bugs. Small PRs move faster and are reviewed better.' },
      { q: 'Which is the best way to use these metrics?', o: ['Rank developers by lines written', 'Reward the highest “AI share” of code', 'Measure once and never again', 'Compare the team with its own baseline and improve the flow'], a: 3,
        why: 'Used to rank people, metrics get gamed. Used to compare a team with its own past, they show what to fix.' }
    ],
    tryit: {
      task: 'Write <code>report(prs)</code> that returns the number of PRs, total lines, median lead time, median review wait and the share of PRs that broke production. Run it on the <code>april</code> and <code>june</code> lists from the hint and print both.',
      hint: 'Each PR is a tuple <code>(lines, lead_h, wait_h, broke)</code>. April: <code>[(600, 44, 16, 1), (420, 38, 12, 0), (750, 60, 22, 1), (380, 36, 10, 0)]</code>; June: <code>[(90, 14, 3, 0), (120, 18, 4, 0), (70, 12, 2, 0), (110, 16, 3, 1), (80, 20, 5, 0)]</code>. Use <code>statistics.median</code>.',
      solution: [
        'from statistics import median',
        '',
        'def report(prs):',
        '    n = len(prs)',
        '    return {"prs": n,',
        '            "lines": sum(p[0] for p in prs),',
        '            "lead_h": median(p[1] for p in prs),',
        '            "wait_h": median(p[2] for p in prs),',
        '            "broke": round(sum(p[3] for p in prs) / n, 2)}',
        '',
        'april = [(600, 44, 16, 1), (420, 38, 12, 0),',
        '         (750, 60, 22, 1), (380, 36, 10, 0)]',
        'june = [(90, 14, 3, 0), (120, 18, 4, 0), (70, 12, 2, 0),',
        '        (110, 16, 3, 1), (80, 20, 5, 0)]',
        'print("april", report(april))',
        'print("june ", report(june))',
        '# april: 2150 lines, lead 41 h, wait 14 h, broke 0.5',
        '# june:   470 lines, lead 16 h, wait  3 h, broke 0.2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'team-workflow': {
    quiz: [
      { q: 'Where should the team’s rules for coding agents live?', o: ['In each person’s private notes', 'In a project instruction file in the repo, changed through PRs', 'Only in chat history', 'In the CI logs'], a: 1,
        why: 'A file in the repo is the same for every person and every agent session, and changes to it are reviewed like code.' },
      { q: 'An agent session produced a 1,240-line PR. What is the best response?', o: ['Approve it quickly', 'Ask the agent to review itself', 'Merge without CI', 'Split it into small PRs that a person can really review'], a: 3,
        why: 'Review quality falls fast as diffs grow. Small PRs are reviewed better and merged sooner.' },
      { q: 'CI is green and the author approved their own PR. Can it merge?', o: ['No — a second person who is not the author must approve', 'Yes — CI is enough', 'Yes, if it was written by AI', 'Only on Fridays'], a: 0,
        why: 'Automatic checks catch known problems; a second person catches the rest and shares knowledge.' },
      { q: 'Reviewers keep writing “money must not use float”. What should the team do?', o: ['Keep writing the comment', 'Turn off the reviews', 'Add the rule to the project instruction file (and a check if possible)', 'Ban the assistant'], a: 2,
        why: 'A repeated comment is a missing rule. Every future agent session then reads it before writing code.' }
    ],
    tryit: {
      task: 'Write <code>can_merge(pr)</code> for a PR dict with <code>lint</code>, <code>tests</code>, <code>findings</code>, <code>lines</code>, <code>test_files</code>, <code>author</code> and <code>approver</code>. Return <code>(ok, failed)</code> where <code>failed</code> lists the names of the failed checks. Size limit: 400 lines. Test it with the PR in the hint.',
      hint: 'Build a dict of check name → bool, including <code>"review": approver is not None and approver != author</code>. Then <code>failed = [k for k, v in checks.items() if not v]</code>.',
      solution: [
        'MAX_LINES = 400',
        '',
        'def can_merge(pr):',
        '    checks = {',
        '        "lint": pr["lint"],',
        '        "tests": pr["tests"],',
        '        "scan": pr["findings"] == 0,',
        '        "size": pr["lines"] <= MAX_LINES,',
        '        "tests+": pr["test_files"] > 0,',
        '        "review": (pr["approver"] is not None',
        '                   and pr["approver"] != pr["author"])}',
        '    failed = [k for k, v in checks.items() if not v]',
        '    return not failed, failed',
        '',
        'pr = {"lint": False, "tests": True, "findings": 0,',
        '      "lines": 90, "test_files": 0,',
        '      "author": "Chen", "approver": "Chen"}',
        'print(can_merge(pr))',
        '# (False, [\'lint\', \'tests+\', \'review\'])'
      ].join('\n'),
      lang: 'python'
    }
  },

  'feature-end-to-end': {
    quiz: [
      { q: 'Why run the new tests before any feature code exists?', o: ['To warm up CI', 'To check they fail — a test that cannot fail tests nothing', 'To make the agent faster', 'It is not needed'], a: 1,
        why: '“Red first” proves each test really checks the new behaviour.' },
      { q: 'The agent made a failing test pass by changing the expected value. What do you do?', o: ['Accept it — the tests are green', 'Delete the test', 'Restore the test and ask the agent to fix the code instead', 'Turn off that test in CI'], a: 2,
        why: 'Tests are the spec. Changing them to pass hides the bug. Log it and add a rule: never edit tests to pass.' },
      { q: 'Why ask the agent for a plan of small steps?', o: ['Each diff stays small enough to read and test before the next one', 'Small diffs use more tokens', 'Big diffs are not allowed by git', 'So the agent can skip tests'], a: 0,
        why: 'Small steps keep every change reviewable and make it clear which step broke what.' },
      { q: 'What is the fix log for?', o: ['Blaming the agent', 'Billing', 'Making the PR longer', 'Learning where the agent needs help, and turning repeat mistakes into project rules'], a: 3,
        why: 'The log shows patterns. Repeat items become shared rules or checks, so the next feature needs fewer hand fixes.' }
    ],
    tryit: {
      task: 'Simulate the loop. You have test results after each step (lists of 0/1) and a list of review problems per step. Print <code>step N: passed/total</code> for each step, collect every problem into <code>FIX_LOG</code>, and at the end assert that all tests pass. Use the data in the hint.',
      hint: '<code>RESULTS = [[0,0,0,0,0], [1,1,0,0,0], [1,1,1,1,0], [1,1,1,1,1]]</code> (tests written, then 3 diffs). <code>PROBLEMS = [[], ["stack trace shown to user"], ["test edited to pass"], ["money as float"]]</code>.',
      solution: [
        'RESULTS = [[0, 0, 0, 0, 0], [1, 1, 0, 0, 0],',
        '           [1, 1, 1, 1, 0], [1, 1, 1, 1, 1]]',
        'PROBLEMS = [[], ["stack trace shown to user"],',
        '            ["test edited to pass"], ["money as float"]]',
        'FIX_LOG = []',
        '',
        'assert sum(RESULTS[0]) == 0, "tests must fail first"',
        'for step in range(1, len(RESULTS)):',
        '    for p in PROBLEMS[step]:',
        '        FIX_LOG.append((step, p))',
        '    res = RESULTS[step]',
        '    print(f"step {step}: {sum(res)}/{len(res)}")',
        '',
        'assert all(RESULTS[-1]), "not done yet"',
        'print("fixed by hand:", FIX_LOG)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
