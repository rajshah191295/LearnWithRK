/* Git track — cheat sheet + mini project (rendered by renderResource in player.js). Covers all four levels. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Basics',
      rows: [
        ['Three areas', 'Working directory → <code>git add</code> → staging area (index) → <code>git commit</code> → repository'],
        ['<code>git status</code>', 'What is modified, staged or untracked; <code>-s</code> for the short form'],
        ['<code>git add -p</code>', 'Stage only some hunks of a file, to keep commits focused'],
        ['<code>git commit -m "…"</code>', 'Save the staged snapshot; branch and HEAD move to it'],
        ['<code>git diff</code> / <code>--staged</code>', 'Unstaged changes / what the next commit will contain'],
        ['<code>git log --oneline --graph</code>', 'Compact history with branch lines']
      ]
    },
    {
      h: 'Branches',
      rows: [
        ['Branch', 'A movable label on a commit; creating one copies nothing'],
        ['HEAD', 'Where you are: usually the branch you are on'],
        ['<code>git switch -c name</code>', 'Create a branch and move HEAD to it'],
        ['Fast-forward', 'Merging when one side is just ahead: the label slides, no new commit'],
        ['Merge commit', 'Joins diverged histories; it has two parents'],
        ['<code>git rebase main</code>', 'Replays your commits on top of main: new hashes, straight history'],
        ['Golden rule', 'Only rebase commits that nobody else has yet']
      ]
    },
    {
      h: 'Remotes',
      rows: [
        ['origin', 'Default name of the remote you cloned from'],
        ['<code>git push</code>', 'Upload your commits and move the remote branch'],
        ['<code>git fetch</code>', 'Download commits and update <code>origin/main</code>; your branch does not change'],
        ['<code>git pull</code>', '<code>fetch</code> + <code>merge</code> (or rebase with <code>--rebase</code>)'],
        ['Rejected push', 'The remote has commits you lack: fetch and integrate them, do not force'],
        ['<code>--force-with-lease</code>', 'Force only if the remote is where you last saw it']
      ]
    },
    {
      h: 'Everyday workflow',
      rows: [
        ['<code>git stash push -u -m "…"</code>', 'Shelve uncommitted work, including untracked files'],
        ['<code>git stash pop</code>', 'Apply the newest stash and drop it; <code>apply</code> keeps it'],
        ['Conflict markers', '<code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> ours, <code>=======</code>, <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> theirs: edit, <code>git add</code>, then commit'],
        ['<code>git merge --abort</code>', 'Give up a conflicted merge and go back to before it'],
        ['<code>git tag -a v1.2.0 -m "…"</code>', 'Annotated tag: a label that never moves'],
        ['SemVer', 'MAJOR breaking · MINOR new feature · PATCH bug fix'],
        ['<code>git push --follow-tags</code>', 'Push commits and their annotated tags']
      ]
    },
    {
      h: 'Undoing',
      rows: [
        ['<code>git restore file</code>', 'Throw away unstaged edits to a file'],
        ['<code>git restore --staged file</code>', 'Unstage, keep the edits'],
        ['<code>git reset --hard HEAD~1</code>', 'Move the branch back and erase the commit: local work only'],
        ['<code>git revert &lt;commit&gt;</code>', 'Add a new commit that undoes one: safe on shared branches'],
        ['<code>git reflog</code>', 'Local diary of where HEAD has been; finds “lost” commits'],
        ['<code>git reset --hard HEAD@{1}</code>', 'Go back to where HEAD was one move ago']
      ]
    },
    {
      h: 'History tools',
      rows: [
        ['<code>git cherry-pick &lt;commit&gt;</code>', 'Apply one commit’s diff on top of HEAD as a new commit; <code>-x</code> records the source'],
        ['<code>git rebase -i HEAD~3</code>', 'Edit the last 3 commits; the todo list is oldest first'],
        ['pick · reword · squash · fixup · drop', 'Keep · new message · meld with message · meld silently · delete'],
        ['<code>git bisect start / bad / good</code>', 'Binary search for the first bad commit: about log₂(n) tests'],
        ['<code>git bisect run cmd</code>', 'Let a script decide good (exit 0) or bad (exit 1)'],
        ['<code>git bisect reset</code>', 'End the search and return to where you started']
      ]
    },
    {
      h: 'Working as a team',
      rows: [
        ['Trunk-based', 'Short branches merged at least daily; main always deployable; flags hide unfinished work'],
        ['Behind / ahead', '<code>git rev-list --left-right --count main...branch</code>'],
        ['PR diff', '<code>git diff main...branch</code>: three dots = changes since the merge base'],
        ['Stacked PRs', 'Small PRs, each targeting the one below; after a squash merge, <code>git rebase --onto main old-base branch</code>'],
        ['Forced update', '<code>git fetch</code> prints <code>+ old...new</code>; <code>git log new..old</code> lists what was lost'],
        ['Branch protection', 'Block force-pushes and require reviews and green CI on main'],
        ['Shared hooks', '<code>git config core.hooksPath .githooks</code>; keep pre-commit to seconds, run affected tests in pre-push, everything in CI']
      ]
    }
  ],
  project: {
    title: 'Run a small team repo end to end, on your own laptop',
    intro: 'Put the whole track into practice without any hosting service. A bare repository plays the server (<code>origin</code>) and two clones play two teammates, <b>Ana</b> and <b>Ben</b>. You will branch, conflict, release, review, break things on purpose and recover. Everything runs in a throwaway folder, so nothing can go wrong.',
    steps: [
      '<b>Set up.</b> Run the starter script. It creates <code>origin.git</code> (bare), and clones <code>ana/</code> and <code>ben/</code> with a first commit on <code>main</code>.',
      '<b>Basics.</b> As Ana, add <code>price.py</code> with a function <code>total(items)</code>. Stage it with <code>git add -p</code>, commit and push. As Ben, <code>git pull</code> and check <code>git log --oneline --graph</code>.',
      '<b>Branch and conflict.</b> Both create a branch and change the <b>same line</b> of <code>price.py</code>. Ana merges first. Ben merges main into his branch, resolves the conflict markers, and pushes.',
      '<b>Stash.</b> In the middle of an edit, Ben must fix a typo on main. Use <code>git stash push -u</code>, fix and commit on main, switch back and <code>git stash pop</code>.',
      '<b>Release.</b> Tag the current main as <code>v1.0.0</code> with an annotated tag, add a fix and tag <code>v1.0.1</code>, then push with <code>--follow-tags</code>. Run <code>git describe --tags</code>.',
      '<b>Clean history.</b> Make three messy commits on a branch and squash them into one with <code>git rebase -i</code> before pushing.',
      '<b>Stacked review.</b> Build a feature as two stacked branches (backend, then UI). Merge the first with a squash merge, then move the second onto main with <code>git rebase --onto</code>.',
      '<b>Find a bug.</b> Write 12 commits where one of them breaks <code>total()</code>. Use <code>git bisect run python test_price.py</code> to find it, then fix it with <code>git revert</code>.',
      '<b>Incident drill.</b> As Ben, force-push an old commit to main. As Ana, read the forced-update line from <code>git fetch</code>, list the lost commits with <code>git log new..old</code>, and restore them with a branch, a merge and a normal push.',
      '<b>Shared hook.</b> Add <code>.githooks/pre-commit</code> that blocks files over 1 MB and any line containing <code>PRIVATE KEY</code>. Enable it with <code>core.hooksPath</code> in both clones and prove it blocks a bad commit.'
    ],
    starter: [
      '#!/bin/sh',
      '# git-lab.sh: a server and two teammates in one folder',
      'set -e',
      'rm -rf git-lab && mkdir git-lab && cd git-lab',
      'git init --bare -b main origin.git',
      'git clone -q origin.git ana',
      'git clone -q origin.git ben',
      'for who in ana ben; do',
      '  git -C "$who" config user.name "$who"',
      '  git -C "$who" config user.email "$who@example.com"',
      '  git -C "$who" symbolic-ref HEAD refs/heads/main',
      'done',
      'cd ana',
      'printf "# Team lab\\n" > README.md',
      'git add README.md',
      'git commit -q -m "Initial commit"',
      'git push -q -u origin main',
      'cd ../ben && git pull -q origin main && git branch -q -u origin/main',
      'cd .. && echo "Ready: cd git-lab/ana or git-lab/ben"',
      '',
      '# TODO step 2: add price.py with total(items) as Ana',
      '# TODO step 8: write test_price.py that exits 1 when total() is wrong',
      '# TODO step 10: add .githooks/pre-commit and run',
      '#   git config core.hooksPath .githooks   (in both clones)'
    ].join('\n'),
    lang: 'git',
    stretch: [
      '<b>Feature flag:</b> merge a half-finished feature to main behind a flag in a config file, so main stays releasable. Turn the flag on in a later commit.',
      '<b>Lease test:</b> repeat the incident drill with <code>--force-with-lease</code> and show that it refuses because Ben’s view of origin is stale.',
      '<b>Behind report:</b> write a script that prints, for every branch, how many commits it is behind and ahead of main, and flags branches older than 3 days.',
      '<b>Affected tests:</b> split the repo into two folders, <code>app/</code> and <code>lib/</code>, where app uses lib. Write a pre-push hook that runs only the tests of folders changed since <code>origin/main</code>, plus app when lib changes.'
    ]
  }
};
