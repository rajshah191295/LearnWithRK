/* Git track — "Go deeper" notes for every lesson (core + advanced). */
window.LL_DEEPER = {
  'add-commit': {
    facts: [
      ['<code>git add</code>', 'Copies the file’s current content into the <b>index</b> (staging area); working tree unchanged.'],
      ['<code>git commit</code>', 'Writes the index as a new snapshot; history gains one commit, branch + HEAD advance.'],
      ['Snapshot, not diff', 'Each commit points to a full tree; unchanged files are shared, not duplicated.'],
      ['Shared branches', 'Safe — committing only adds; nothing is shared until you push.']
    ],
    pitfalls: [
      'Editing a file <b>after</b> <code>git add</code>: the commit gets the staged version, not the newer edit — re-add it.',
      '<code>git commit -a</code> stages modified tracked files only; new (untracked) files are skipped.',
      '<code>git add .</code> can sweep in secrets or build output — keep a good <code>.gitignore</code>.'
    ],
    uses: [
      'Splitting unrelated edits into focused commits with <code>git add -p</code>.',
      'Small, frequent commits that make review, revert and bisect easy.',
      'Checking <code>git diff --staged</code> before committing to see exactly what goes in.'
    ],
    interview: [
      { q: 'Why does Git have a staging area?', a: 'It lets you build the next commit deliberately — choosing whole files or individual hunks — instead of committing everything that changed.' },
      { q: 'What identifies a commit?', a: 'A hash of its content: the tree, parent hash(es), author/committer and message. Change any of these and the hash changes.' },
      { q: 'How do you unstage a file without losing edits?', a: '<code>git restore --staged &lt;file&gt;</code> (or <code>git reset &lt;file&gt;</code>); the working tree keeps your changes.' }
    ]
  },

  'branch': {
    facts: [
      ['Branch', 'A movable pointer (a file holding one commit hash) — creating one copies nothing.'],
      ['HEAD', 'Usually points to a branch name; new commits advance that branch.'],
      ['<code>git switch</code>', 'Updates working tree and index to the target snapshot and moves HEAD; history unchanged.'],
      ['Shared branches', 'Safe — creating or switching branches never rewrites commits.']
    ],
    pitfalls: [
      'Switching with uncommitted changes that conflict is refused — commit or <code>git stash</code> first.',
      'Checking out a commit hash gives a <b>detached HEAD</b>; new commits there are easy to lose unless you create a branch.',
      'Deleting an unmerged branch with <code>-D</code> drops its pointer; commits survive only via the reflog for a while.'
    ],
    uses: [
      'Feature branches per task or pull request.',
      'Release and hotfix branches kept separate from ongoing work.',
      'Throwaway experiment branches that cost nothing to create or delete.'
    ],
    interview: [
      { q: 'What is a detached HEAD?', a: 'HEAD points directly at a commit instead of a branch, so new commits belong to no branch until you create one (<code>git switch -c name</code>).' },
      { q: '<code>git switch</code> vs <code>git checkout</code>?', a: '<code>switch</code> (Git 2.23+) only changes branches; <code>checkout</code> also restores files, which made it easy to misuse. <code>restore</code> took over the file part.' }
    ]
  },

  'merge': {
    facts: [
      ['Fast-forward', 'Target is a direct descendant: the branch pointer just moves; no new commit.'],
      ['Three-way merge', 'Combines both tips using their merge base; creates a commit with <b>two parents</b>.'],
      ['What changes', 'Adds history (never rewrites it); working tree gets the merged result.'],
      ['Shared branches', 'Safe — existing commits keep their hashes.']
    ],
    pitfalls: [
      'Conflicts stop the merge: fix files, <code>git add</code> them, then <code>git commit</code> (or <code>git merge --abort</code>).',
      'Frequent "Merge branch main into feature" commits clutter history — consider rebasing private branches instead.',
      '<code>--no-ff</code> vs fast-forward is a team convention; mixing them makes history inconsistent.'
    ],
    uses: [
      'Integrating a reviewed feature branch into main (pull-request merges).',
      '<code>--no-ff</code> to keep a visible record that a feature was developed on its own branch.',
      'Bringing a release fix back into the development branch.'
    ],
    interview: [
      { q: 'When does Git fast-forward?', a: 'When the current branch has no commits the other lacks — i.e. it is an ancestor of the branch being merged.' },
      { q: 'What is the merge base?', a: 'The best common ancestor of the two tips; Git compares each side against it to decide which changes to combine.' },
      { q: 'Merge vs rebase in one line?', a: 'Merge preserves history and adds a merge commit; rebase rewrites your commits on top of the target for a linear history.' }
    ]
  },

  'rebase': {
    facts: [
      ['What it does', 'Re-applies your commits one by one on a new base, creating <b>new commits</b> (new hashes).'],
      ['History', 'Rewritten for the rebased branch; old commits remain only in the reflog.'],
      ['Working tree', 'Ends at the same content as a merge would (unless conflicts were resolved differently).'],
      ['Shared branches', '<b>Not safe</b> — others still have the old commits; requires a force-push.']
    ],
    pitfalls: [
      'Rebasing commits others have pulled forces them to reconcile duplicated history.',
      'You may resolve the same conflict once per replayed commit; <code>git rerere</code> can help.',
      'After rebasing a pushed branch, use <code>git push --force-with-lease</code>, not plain <code>--force</code>.'
    ],
    uses: [
      'Updating a private feature branch with the latest main before opening a PR.',
      '<code>git pull --rebase</code> to avoid noise merge commits.',
      'Producing a linear history that is easy to read and bisect.'
    ],
    interview: [
      { q: 'Why do hashes change after a rebase?', a: 'A commit’s hash covers its parent; replaying onto a new parent produces a different commit even if the diff is identical.' },
      { q: 'What is the golden rule of rebasing?', a: 'Don’t rebase commits that exist outside your repository and that others may have based work on.' },
      { q: 'How do you undo a bad rebase?', a: 'Find the pre-rebase tip in <code>git reflog</code> (or <code>ORIG_HEAD</code>) and <code>git reset --hard</code> to it.' }
    ]
  },

  'push-pull': {
    facts: [
      ['<code>git push</code>', 'Uploads missing commits and moves the remote branch; local working tree unchanged.'],
      ['<code>git fetch</code>', 'Downloads commits and updates <code>origin/main</code> only — your branch and files are untouched.'],
      ['<code>git pull</code>', '<code>fetch</code> + integrate (merge by default, or rebase with <code>--rebase</code>).'],
      ['Rejected push', 'A non-fast-forward push is refused; pull/integrate first.']
    ],
    pitfalls: [
      'Pulling with uncommitted changes can conflict — commit or stash first.',
      '<code>git push --force</code> can delete teammates’ commits; prefer <code>--force-with-lease</code>.',
      'Forgetting <code>-u</code> on the first push leaves no upstream, so plain <code>git push</code>/<code>pull</code> don’t know where to go.'
    ],
    uses: [
      'Publishing a feature branch to open a pull request.',
      '<code>git fetch</code> + <code>git log main..origin/main</code> to review incoming work before integrating.',
      'CI pipelines triggered by pushes.'
    ],
    interview: [
      { q: 'Difference between fetch and pull?', a: 'Fetch only updates remote-tracking refs; pull also merges (or rebases) those changes into your current branch.' },
      { q: 'What is <code>origin/main</code>?', a: 'A remote-tracking branch: your local, read-only record of where <code>main</code> was on origin at the last fetch.' }
    ]
  },

  'reset-revert': {
    facts: [
      ['<code>reset --soft</code>', 'Moves the branch only; index and working tree keep the changes (staged).'],
      ['<code>reset --mixed</code> (default)', 'Moves the branch and resets the index; changes stay in the working tree.'],
      ['<code>reset --hard</code>', 'Moves the branch and overwrites index <b>and</b> working tree — uncommitted work is lost.'],
      ['<code>git revert</code>', 'Adds a new commit applying the inverse diff; history kept — <b>safe on shared branches</b>.']
    ],
    pitfalls: [
      'Resetting a pushed branch rewrites shared history and needs a force-push.',
      '<code>--hard</code> discards uncommitted changes — the reflog only records commits, so it can’t bring them back.',
      'Reverting a merge commit needs <code>-m 1</code> to pick the mainline parent.'
    ],
    uses: [
      'Undoing a bad commit already on main with <code>git revert</code>.',
      '<code>git reset --soft HEAD~3</code> to recombine local commits into one.',
      'Recovering after a mistake via <code>git reflog</code> + <code>git reset</code>.'
    ],
    interview: [
      { q: 'When use revert instead of reset?', a: 'When the commit is already shared: revert adds an undo commit without rewriting history others depend on.' },
      { q: 'Explain soft, mixed and hard reset.', a: 'All move the branch pointer; <code>--soft</code> keeps index and files, <code>--mixed</code> resets the index, <code>--hard</code> also resets the working tree.' },
      { q: 'Can you recover from <code>reset --hard</code>?', a: 'Committed work, yes — find the old hash in <code>git reflog</code>. Uncommitted changes are gone.' }
    ]
  },

  'cherry-pick': {
    facts: [
      ['What it does', 'Applies the diff a commit introduced (vs. its parent) onto HEAD as a <b>new commit</b>.'],
      ['History', 'Current branch gains one commit with a new hash; the source branch is untouched.'],
      ['Working tree / index', 'Updated with the change; on conflict both hold the partial result until resolved.'],
      ['Shared branches', 'Safe — it only adds a commit.']
    ],
    pitfalls: [
      'Duplicate changes: the same diff now exists under two hashes, which can conflict or look odd when the branches later merge.',
      'A picked commit may depend on earlier commits from its branch that you didn’t pick.',
      'Cherry-picking a merge commit requires <code>-m &lt;parent&gt;</code>.'
    ],
    uses: [
      'Back-porting a bug fix to a release or hotfix branch.',
      'Rescuing one good commit from an abandoned branch.',
      '<code>git cherry-pick -x</code> to record "(cherry picked from commit …)" in the message for traceability.'
    ],
    interview: [
      { q: 'Why does the cherry-picked commit get a different hash?', a: 'Its parent (and committer timestamp) differ, and both are part of what is hashed — only the change itself is the same.' },
      { q: 'How do you pick a range of commits?', a: '<code>git cherry-pick A..B</code> applies the commits after A up to B; use <code>A^..B</code> to include A.' },
      { q: 'What do you do on a cherry-pick conflict?', a: 'Resolve the files, <code>git add</code> them and run <code>git cherry-pick --continue</code>, or <code>--abort</code> to go back.' }
    ]
  },

  'squash': {
    facts: [
      ['<code>rebase -i HEAD~N</code>', 'Opens a todo list of the last N commits, <b>oldest first</b>; Git replays them as you edit.'],
      ['Verbs', '<code>pick</code> keep · <code>reword</code> edit message · <code>edit</code> stop to amend · <code>squash</code>/<code>fixup</code> meld into previous · <code>drop</code> remove.'],
      ['History', 'Rewritten: every replayed commit gets a new hash; old ones stay in the reflog.'],
      ['Shared branches', '<b>Not safe</b> once pushed — needs <code>--force-with-lease</code> and coordination.']
    ],
    pitfalls: [
      'The todo list is the reverse of <code>git log</code> order — the top line is the oldest commit.',
      'The first line can’t be <code>squash</code>/<code>fixup</code>: there is no earlier commit in the list to meld into.',
      'Reordering commits that touch the same lines can cause conflicts mid-rebase (<code>--continue</code> / <code>--abort</code>).'
    ],
    uses: [
      'Cleaning up WIP and "fix typo" commits before opening a pull request.',
      '<code>git commit --fixup=&lt;hash&gt;</code> + <code>git rebase -i --autosquash</code> to fold review fixes into the right commit.',
      'Rewording unclear messages or dropping debug commits.'
    ],
    interview: [
      { q: 'Difference between squash and fixup?', a: 'Both meld the commit into the previous one; <code>squash</code> lets you combine/edit the messages, <code>fixup</code> discards the melded commit’s message.' },
      { q: 'Why rebase -i instead of the platform’s "squash and merge"?', a: 'You control the result locally — you can keep several meaningful commits instead of collapsing everything into one.' },
      { q: 'How do you recover from a botched interactive rebase?', a: 'Use <code>git rebase --abort</code> while it’s in progress, or afterwards reset to the old tip found in <code>git reflog</code>.' }
    ]
  },

  'bisect': {
    facts: [
      ['Algorithm', 'Binary search over the commits between a known-good and a known-bad one: ~<b>log₂(n)</b> tests.'],
      ['Working tree', 'Git checks out each candidate (detached HEAD); <code>git bisect reset</code> restores your branch.'],
      ['History', 'Never modified — bisect only reads and checks out commits.'],
      ['Automation', '<code>git bisect run &lt;cmd&gt;</code>: exit 0 = good, 125 = skip, other 1–127 = bad.']
    ],
    pitfalls: [
      'Uncommitted changes get in the way of checkouts — commit or stash before starting.',
      'Commits that don’t build or can’t be tested should be marked <code>git bisect skip</code>, not guessed.',
      'A flaky test gives wrong verdicts and sends the search down the wrong half.',
      'Forgetting <code>git bisect reset</code> leaves you on a detached HEAD.'
    ],
    uses: [
      'Finding which commit introduced a regression or performance drop.',
      'Fully automated hunts with a test script via <code>git bisect run</code>.',
      'Using <code>git bisect start --term-old=… --term-new=…</code> to find when any property changed, not just bugs.'
    ],
    interview: [
      { q: 'How many steps does bisect need for 1,000 commits?', a: 'About 10, since each test halves the candidates (2¹⁰ = 1024).' },
      { q: 'Why do small, buildable commits matter for bisect?', a: 'Bisect pinpoints one commit; if each commit is small and builds, that commit clearly shows the cause — huge or broken commits force skips and vague answers.' }
    ]
  }
};
