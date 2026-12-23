/* Git track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons (realworld.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gt-branching-strategy': {
    quiz: [
      { q: 'What does <code>git rev-list --left-right --count origin/main...feature</code> print?', o: ['The number of files changed on each side', 'Commits only on main (behind), then commits only on feature (ahead)', 'The age of the branch in days', 'Commits on both branches added together'], a: 1,
        why: 'Three dots with <code>--left-right</code> counts the commits reachable from only the left side and only the right side, so you get “behind” and “ahead”.' },
      { q: 'Main gets about 6 commits a day. A branch is 12 days old. About how many commits is it behind?', o: ['12', '18', '72', '6'], a: 2,
        why: '12 days × 6 commits a day = 72 commits that the branch has not seen, which is why the merge conflicted.' },
      { q: 'In the lesson, GitFlow lead time was 9 days on the branch, 7 days waiting for the release train and 2 days of freeze. What is it?', o: ['18 days', '9 days', '14 days', '16 days'], a: 0,
        why: '9 + 7 + 2 = 18 days from first commit to customers. Trunk-based with deploy on merge brought it down to about 17 hours.' },
      { q: 'How does a trunk-based team merge a feature that takes two weeks to build?', o: ['On a long-lived branch merged at the end', 'They wait until it is finished before starting', 'In small daily merges, hidden behind a feature flag until it is ready', 'By committing straight to a release branch'], a: 2,
        why: 'A feature flag separates merging from releasing: the half-built code is on main but switched off for customers.' }
    ],
    tryit: {
      task: 'Write a loop that prints, for every remote branch under <code>origin/feature/</code>, how many commits it is <b>behind</b> and <b>ahead</b> of <code>origin/main</code>. Then list the branches whose last commit is older than 7 days.',
      hint: '<code>git rev-list --left-right --count origin/main...$b</code> gives “behind ahead”. For the dates, <code>git for-each-ref --sort=committerdate --format=\'%(committerdate:relative) %(refname:short)\' refs/remotes/origin/feature</code>.',
      solution: [
        '$ git fetch --prune',
        '$ for b in $(git branch -r | grep origin/feature/); do',
        '>   echo "$b $(git rev-list --left-right --count origin/main...$b)"',
        '> done',
        'origin/feature/cart-v2 72 9',
        'origin/feature/coupons 54 6',
        '',
        '# branches with no commit in the last 7 days',
        '$ git for-each-ref refs/remotes/origin/feature \\',
        '>   --format=\'%(committerdate:unix) %(refname:short)\' |',
        '>   awk -v cut=$(( $(date +%s) - 7*24*3600 )) \'$1 < cut {print $2}\''
      ].join('\n'),
      lang: 'git'
    }
  },
  'gt-pull-requests': {
    quiz: [
      { q: 'Why does a pull request diff use <b>three dots</b>, <code>main...branch</code>?', o: ['It compares the branch with the point where it split from main, so only the branch’s own changes show', 'It includes the last three commits', 'It shows changes on main that the branch is missing', 'It ignores whitespace'], a: 0,
        why: 'Three dots diff against the merge base. Two dots would also show everything main gained since, which the author did not write.' },
      { q: 'In a stack, PR 2 (<code>cart/2-api</code>) should target which branch?', o: ['main', 'cart/4-tests', 'cart-v2', 'cart/1-model, the branch it was built on'], a: 3,
        why: 'Targeting the branch below means the PR shows only its own diff. After PR 1 merges, retarget PR 2 to main.' },
      { q: 'PR 1 was <b>squash-merged</b>. Which command moves <code>cart/2-api</code> onto main without its old copy of PR 1’s commit?', o: ['<code>git merge main</code>', '<code>git rebase --onto origin/main cart/1-model cart/2-api</code>', '<code>git cherry-pick cart/1-model</code>', '<code>git reset --hard origin/main</code>'], a: 1,
        why: '<code>--onto</code> replays only the commits after <code>cart/1-model</code>; the squashed version of PR 1 is already on main.' },
      { q: 'Four slices of 180, 310, 420 and 330 lines take about 3, 9, 9 and 9 hours to review, in parallel. When is the whole cart reviewed?', o: ['After about 30 hours', 'After about 3 hours', 'After about 9 hours, the slowest slice', 'After about 21 hours'], a: 2,
        why: 'Parallel reviews finish with the slowest one: about 9 hours, compared with about 30 hours for the single 1,240-line PR.' }
    ],
    tryit: {
      task: 'You have a big branch <code>report</code> that changes <code>src/report/query.sql</code>, <code>src/report/api.py</code> and <code>web/report.html</code>. Build a stack of two branches: <code>report/1-backend</code> (query + API) from <code>origin/main</code>, and <code>report/2-ui</code> on top of it. Check that nothing was lost.',
      hint: '<code>git checkout report -- &lt;paths&gt;</code> copies files from another branch into your working tree and index. An empty <code>git diff report report/2-ui</code> means the stack matches.',
      solution: [
        '$ git switch -c report/1-backend origin/main',
        '$ git checkout report -- src/report/query.sql src/report/api.py',
        '$ git commit -m "Report: query and API"',
        '$ git switch -c report/2-ui',
        '$ git checkout report -- web/report.html',
        '$ git commit -m "Report: page"',
        '$ git diff --stat report report/2-ui     # empty: nothing lost',
        '$ git push -u origin report/1-backend report/2-ui',
        '# PR 1: report/1-backend -> main',
        '# PR 2: report/2-ui -> report/1-backend'
      ].join('\n'),
      lang: 'git'
    }
  },
  'gt-recover-lost-work': {
    quiz: [
      { q: 'After a teammate force-pushed, <code>git fetch</code> prints <code>+ 7d1e...4a2c main -> origin/main (forced update)</code>. Which hash is the <b>old</b> tip?', o: ['4a2c', '7d1e', 'Neither: the old tip is deleted', 'Both are the new tip'], a: 1,
        why: 'The format is <code>old...new</code>. 7d1e is where origin/main was before the force-push, and it is still on your disk.' },
      { q: 'Which command lists the commits that were on the old tip but are missing from the new one?', o: ['<code>git log 7d1e..4a2c</code>', '<code>git diff 4a2c 7d1e</code>', '<code>git log 4a2c..7d1e</code>', '<code>git status</code>'], a: 2,
        why: '<code>A..B</code> means “reachable from B but not from A”. With A = new tip and B = old tip, you get the lost commits.' },
      { q: 'Why can the rescue branch be pushed to main <b>without</b> force?', o: ['Branch protection was turned off', 'It merges the current origin/main, so the push only moves main forward', 'The rescue branch has fewer commits', 'Pushes from another laptop never need force'], a: 1,
        why: 'The merge commit has the current remote tip as a parent, so the update is a fast-forward and nobody’s work is overwritten.' },
      { q: 'When does <code>git push --force-with-lease</code> refuse to push?', o: ['When the remote branch is not where your remote-tracking ref says it is', 'Always, on any branch called main', 'When your branch has more than one commit', 'When the working tree is dirty'], a: 0,
        why: 'The lease checks that nobody pushed since your last fetch. Ren had not fetched, so it would have stopped him (“stale info”).' }
    ],
    tryit: {
      task: 'Rehearse the incident in a safe sandbox: make a bare repo as “origin”, two clones (A and B), push three commits from A, then force-push an older commit from B. Recover the three commits from clone A without using force.',
      hint: 'In clone A, <code>git fetch</code> shows <code>old...new (forced update)</code>. Put a branch on the old hash, merge <code>origin/main</code>, and push that branch to main.',
      solution: [
        '$ git init --bare origin.git',
        '$ git clone origin.git A && git clone origin.git B',
        '$ cd A && git commit --allow-empty -m base && git push -u origin HEAD:main',
        '$ cd ../B && git pull origin main && git commit --allow-empty -m "B work"',
        '$ cd ../A && for i in 1 2 3; do git commit --allow-empty -m "A $i"; done',
        '$ git push origin HEAD:main',
        '$ cd ../B && git push --force origin HEAD:main     # wipes A 1..3',
        '$ cd ../A && git fetch origin',
        ' + 1111111...2222222 main -> origin/main (forced update)',
        '$ git log --oneline 2222222..1111111                # A 3, A 2, A 1',
        '$ git switch -c rescue 1111111',
        '$ git merge origin/main -m "Restore A 1..3"',
        '$ git push origin rescue:main                       # fast-forward'
      ].join('\n'),
      lang: 'git'
    }
  },
  'gt-hooks-monorepo': {
    quiz: [
      { q: 'Why are hooks in <code>.git/hooks</code> not shared with the team?', o: ['Git deletes them after each commit', 'They only work on Linux', 'The .git folder is not committed, so they are never pushed or cloned', 'Hooks must be written in Python'], a: 2,
        why: 'Point <code>core.hooksPath</code> at a committed folder such as <code>.githooks</code> so everyone runs the same hooks.' },
      { q: 'Which command lists the files that are staged for the next commit?', o: ['<code>git diff --name-only</code>', '<code>git diff --cached --name-only</code>', '<code>git log --name-only</code>', '<code>git ls-files</code>'], a: 1,
        why: '<code>--cached</code> (or <code>--staged</code>) compares the index with HEAD, which is exactly what the commit will contain.' },
      { q: 'A push changes <code>packages/ui</code> and <code>docs</code>. <code>apps/web</code> uses <code>packages/ui</code>. Which suites should pre-push run?', o: ['ui and docs only', 'All four packages', 'ui, docs and web', 'web only'], a: 2,
        why: 'Test the changed packages plus everything that depends on them: web could break because of the ui change. api is unaffected.' },
      { q: 'If hooks run on every laptop, why does Pinecart still run every suite in CI?', o: ['Hooks are slower than CI', 'Anyone can skip a hook with <code>--no-verify</code> or edit it, so CI is the enforced gate', 'CI cannot read hook results', 'Hooks only run on the main branch'], a: 1,
        why: 'Hooks give fast feedback but are optional. Rules that must hold are enforced on the server side, in CI and branch protection.' }
    ],
    tryit: {
      task: 'Write a shared <code>pre-commit</code> hook that blocks a commit if any staged file is larger than 1 MB or contains the text <code>PRIVATE KEY</code>. Make Git use it for everyone.',
      hint: 'Loop over <code>git diff --cached --name-only --diff-filter=ACM</code>. Read the <b>staged</b> content with <code>git show :"$f"</code>, so you check what will be committed. Exit 1 to stop the commit.',
      solution: [
        '$ mkdir -p .githooks && git config core.hooksPath .githooks',
        '$ cat .githooks/pre-commit',
        '#!/bin/sh',
        'fail=0',
        'for f in $(git diff --cached --name-only --diff-filter=ACM); do',
        '  size=$(git cat-file -s :"$f")',
        '  if [ "$size" -gt 1048576 ]; then',
        '    echo "too big: $f ($size bytes)"; fail=1',
        '  fi',
        '  if git show :"$f" | grep -q "PRIVATE KEY"; then',
        '    echo "secret in: $f"; fail=1',
        '  fi',
        'done',
        'exit $fail',
        '$ chmod +x .githooks/pre-commit',
        '$ git add .githooks && git commit -m "Add shared pre-commit hook"'
      ].join('\n'),
      lang: 'git'
    }
  }
});
