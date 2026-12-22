/* AI Coding Assistants track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'plan-big-changes': {
    quiz: [
      { q: 'What should you ask a coding agent for first on a big change?', o: ['All the code in one run', 'A written plan of small steps, with no code yet', 'A list of every file in the repo', 'A new branch name'], a: 1,
        why: 'A plan is cheap to read and fix. It shows the order and size of each step before any file changes.' },
      { q: 'The plan has steps of 80, 60, 140, 170 and 50 lines. If one step breaks, what is the most work at risk?', o: ['500 lines', '170 lines', '50 lines', '100 lines'], a: 1,
        why: 'Each step is its own commit, so you revert only the broken step. The biggest step is 170 lines — about 34% of the 500-line big diff.' },
      { q: 'What does the “contract” phase of expand → migrate → contract do?', o: ['Adds the new type beside the old one', 'Moves callers to the new code', 'Deletes the old code once nothing uses it', 'Signs a deal with the client'], a: 2,
        why: 'Expand adds the new, migrate moves callers over, contract removes the old. The app works after every step.' },
      { q: 'Step 4 of 5 fails its tests. What is the best next move?', o: ['Revert steps 1–4 and start again', 'Commit it anyway and fix it later', 'Revert only step 4, give the agent the failing output, and redo it', 'Skip step 4 and run step 5'], a: 2,
        why: 'Earlier steps are already green and committed. Only the broken step is redone, with the test output as context.' }
    ],
    tryit: {
      task: 'Write <code>check_plan(plan, max_diff)</code>. <code>plan</code> is a list of <code>(step, lines)</code>. Return the names of the steps that are too big and must be split again. Check <code>check_plan([("a", 80), ("b", 260), ("c", 170)], 200)</code> → <code>["b"]</code>.',
      hint: 'A list comprehension over the plan, keeping <code>step</code> when <code>lines &gt; max_diff</code>.',
      solution: [
        'def check_plan(plan, max_diff):',
        '    return [step for step, lines in plan if lines > max_diff]',
        '',
        'print(check_plan([("a", 80), ("b", 260), ("c", 170)], 200))   # [\'b\']',
        'plan = [("add Money", 80), ("adapter", 60), ("cart", 140), ("checkout", 170), ("cleanup", 50)]',
        'print(check_plan(plan, 200))                                   # [] all good',
        'print(sum(l for _, l in plan), max(l for _, l in plan))          # 500 170'
      ].join('\n'),
      lang: 'python'
    }
  },

  'parallel-agents': {
    quiz: [
      { q: 'Why give each parallel agent its own worktree?', o: ['It makes the model smarter', 'Each agent gets its own folder and branch, so they never overwrite each other’s files', 'Worktrees skip the tests', 'It hides the code from the agent'], a: 1,
        why: 'Agents in one folder edit the same files at the same time. A worktree is a separate folder on its own branch that shares the same git history.' },
      { q: 'Three tasks take 12, 8 and 15 minutes. They run in parallel and resolving a conflict takes 5 minutes. How long does it take in total?', o: ['35 min', '40 min', '20 min', '15 min'], a: 2,
        why: 'In parallel you wait for the slowest task (15) and then resolve (5): 20 minutes. One after another would be 12 + 8 + 15 = 35.' },
      { q: 'Branch A edits cart.py lines 40–44, branch B edits cart.py lines 38–52. What happens when both merge?', o: ['Nothing, git merges them', 'A merge conflict, because the line ranges overlap', 'Branch B is deleted', 'The tests are skipped'], a: 1,
        why: 'Both branches change the same lines of the same file, so git cannot choose and asks a human to resolve the conflict.' },
      { q: 'What is the safest way to merge three agent branches?', o: ['All at once, then test', 'One at a time, running all tests on main after each merge', 'Only the biggest one', 'Force-push each one to main'], a: 1,
        why: 'Merging one at a time and testing each time shows exactly which merge broke something, and lets you update the next branch from main.' }
    ],
    tryit: {
      task: 'Write <code>conflicts(branches)</code>. <code>branches</code> maps a branch name to <code>{file: (start, end)}</code>. Merge them in order and return the names of branches whose lines overlap something already merged. Check it with the three branches from the lesson → <code>["rename-total"]</code>.',
      hint: 'Two ranges overlap when <code>a[0] &lt;= b[1] and b[0] &lt;= a[1]</code>. Keep a dict <code>file → list of merged ranges</code>.',
      solution: [
        'def overlap(a, b):',
        '    return a[0] <= b[1] and b[0] <= a[1]',
        '',
        'def conflicts(branches):',
        '    on_main, bad = {}, []',
        '    for br, edits in branches.items():',
        '        if any(overlap(r, m) for f, r in edits.items() for m in on_main.get(f, [])):',
        '            bad.append(br)',
        '        for f, r in edits.items():',
        '            on_main.setdefault(f, []).append(r)',
        '    return bad',
        '',
        'print(conflicts({',
        '    "csv-export":   {"export.py": (1, 60)},',
        '    "fix-dates":    {"dates.py": (10, 18), "cart.py": (40, 44)},',
        '    "rename-total": {"cart.py": (38, 52), "checkout.py": (20, 25)},',
        '}))   # [\'rename-total\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'guardrails-permissions': {
    quiz: [
      { q: 'An action matches both a deny rule and an allow rule. What happens?', o: ['It is allowed', 'It is denied, because deny is checked first', 'The agent picks one at random', 'It runs twice'], a: 1,
        why: 'Deny rules are checked first, so a dangerous action can never slip through because some broad allow rule also matches.' },
      { q: 'An action matches no rule at all. What should the default be?', o: ['Allow it silently', 'Deny it and stop the agent forever', 'Ask a human', 'Run it in production'], a: 2,
        why: 'Rule lists are never complete. Defaulting to “ask” means unknown actions reach a person instead of running silently.' },
      { q: 'What does a sandbox add on top of permission rules?', o: ['Faster tests', 'A limit on the whole environment — for example only the project folder and no network — so a missed rule cannot reach outside', 'Nicer error messages', 'More tokens'], a: 1,
        why: 'Rules decide per action. A sandbox caps what any action can touch, which protects you when a rule is missing.' },
      { q: 'Why run formatting and tests in a post-edit <b>hook</b> instead of asking the model to do it?', o: ['Hooks are cheaper tokens', 'A hook is code that runs every time; the model can forget an instruction', 'Models cannot run tests', 'Hooks make the diff smaller'], a: 1,
        why: 'Hooks are enforced by the tool, not remembered by the model, so they work the same in every long session.' }
    ],
    tryit: {
      task: 'Write <code>decide(action)</code> with three rule lists checked in the order deny → ask → allow, and “ask” when nothing matches. Use <code>fnmatch</code>. Check <code>"edit:src/cart.py"</code> → allow, <code>"edit:.env"</code> → deny, <code>"run:pip install x"</code> → ask, <code>"run:make docs"</code> → ask.',
      hint: '<code>from fnmatch import fnmatch</code>, then loop over <code>(("deny", DENY), ("ask", ASK), ("allow", ALLOW))</code> and return the first verdict whose rules match.',
      solution: [
        'from fnmatch import fnmatch',
        '',
        'DENY  = ["edit:.env", "run:rm -rf*", "net:*"]',
        'ASK   = ["run:pip install*", "run:git push*"]',
        'ALLOW = ["read:src/*", "edit:src/*", "run:pytest*"]',
        '',
        'def decide(action):',
        '    for verdict, rules in (("deny", DENY), ("ask", ASK), ("allow", ALLOW)):',
        '        if any(fnmatch(action, r) for r in rules):',
        '            return verdict',
        '    return "ask"',
        '',
        'for a in ["edit:src/cart.py", "edit:.env", "run:pip install x", "run:make docs"]:',
        '    print(a, "->", decide(a))   # allow, deny, ask, ask'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ai-code-review': {
    quiz: [
      { q: 'What is the right role for an AI reviewer?', o: ['Approve and merge pull requests', 'A fast first pass that points to likely problems; a human decides', 'Replace the tests', 'Rewrite the whole PR'], a: 1,
        why: 'The AI saves time by flagging issues. A person still decides each finding and approves the change.' },
      { q: 'The AI gives 6 findings and 4 are real. After a 0.5 confidence filter, 4 are shown and all 4 are real. What changed?', o: ['The AI found more bugs', 'The share of real findings went from 67% to 100%', 'The code got shorter', 'Nothing'], a: 1,
        why: 'The filter removed 2 wrong findings: 4 of 6 (67%) became 4 of 4 (100%). Less noise means people keep reading the findings.' },
      { q: 'Which issue is an AI reviewer most likely to miss?', o: ['SQL built from user input', 'A missing None check', 'A business rule from the product spec it was never given', 'An unused variable'], a: 2,
        why: 'The AI only knows what is in its context. Rules from the spec or design need a human, or must be given to the AI.' },
      { q: 'Why ask the reviewer for a severity and confidence with each finding?', o: ['To make the output longer', 'So findings can be filtered and sorted, and the most serious ones are read first', 'Because the model needs it to run', 'To count lines of code'], a: 1,
        why: 'Structured findings let you hide noise, sort by severity and track what was accepted over time.' }
    ],
    tryit: {
      task: 'Write <code>triage(findings, min_conf)</code> that drops findings under <code>min_conf</code> and sorts the rest by severity (high, med, low). Then compute the share of real findings before and after. With the lesson’s data you should get <code>67%</code> → <code>100%</code>.',
      hint: 'Use <code>SEVERITY = {"high": 0, "med": 1, "low": 2}</code> as the sort key. The share is <code>sum(f["real"] for f in fs) / len(fs)</code>.',
      solution: [
        'SEVERITY = {"high": 0, "med": 1, "low": 2}',
        '',
        'def triage(findings, min_conf):',
        '    shown = [f for f in findings if f["conf"] >= min_conf]',
        '    return sorted(shown, key=lambda f: SEVERITY[f["sev"]])',
        '',
        'def share_real(fs):',
        '    return round(100 * sum(f["real"] for f in fs) / len(fs))',
        '',
        'F = [dict(sev="high", conf=.92, real=True), dict(sev="high", conf=.81, real=True),',
        '     dict(sev="med", conf=.74, real=True),  dict(sev="low", conf=.55, real=True),',
        '     dict(sev="med", conf=.38, real=False), dict(sev="low", conf=.30, real=False)]',
        'print(share_real(F), share_real(triage(F, 0.5)))   # 67 100'
      ].join('\n'),
      lang: 'python'
    }
  }
});
