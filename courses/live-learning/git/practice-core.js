/* Git track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (scenes.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'add-commit': {
    quiz: [
      { q: 'In the lesson, <code>git add index.html</code> copies the file into which place?', o: ['The repository, as a new commit', 'The staging area (index)', 'The remote server', 'A new branch'], a: 1,
        why: '<code>git add</code> only stages the file’s current version. Nothing enters history until <code>git commit</code>.' },
      { q: 'You edited index.html, app.js and style.css but only ran <code>git add</code> on the first two. What does the next commit contain?', o: ['All three changes', 'Only style.css', 'Nothing until you add style.css too', 'The changes to index.html and app.js'], a: 3,
        why: 'A commit saves exactly what is staged. style.css stays modified in the working directory for a later commit.' },
      { q: 'After <code>git commit</code>, what happens to <b>main</b> and <b>HEAD</b>?', o: ['Both move to the new commit', 'main moves, HEAD stays on the old commit', 'Neither moves until you push', 'HEAD moves to the staging area'], a: 0,
        why: 'HEAD points at main, and a new commit advances the branch HEAD is on, so both now show the new commit.' },
      { q: 'What is a commit, as the lesson’s snapshot card shows?', o: ['A list of the lines you typed today', 'A copy of only the files that changed', 'A full snapshot of the project, named by a hash and linked to its parent', 'A backup stored on the remote'], a: 2,
        why: 'Each commit records the whole tree (unchanged files are shared, not copied), plus a parent link and a hash that identifies it.' }
    ],
    tryit: {
      task: 'In a new folder, run <code>git init</code>. Create <code>a.txt</code> and <code>b.txt</code>, then make <b>two</b> commits: the first with only a.txt, the second with b.txt. Check with <code>git log --oneline</code> and <code>git status</code> after each step.',
      hint: 'Stage one file at a time: <code>git add a.txt</code>, then <code>git commit -m "..."</code>. <code>git diff --staged</code> shows what the next commit will contain.',
      solution: [
        '$ git init demo && cd demo',
        '$ echo "hello" > a.txt',
        '$ echo "world" > b.txt',
        '$ git add a.txt',
        '$ git commit -m "Add a.txt"',
        '$ git status --short         # ?? b.txt',
        '$ git add b.txt',
        '$ git commit -m "Add b.txt"',
        '$ git log --oneline          # two commits'
      ].join('\n'),
      lang: 'git'
    }
  },

  'branch': {
    quiz: [
      { q: 'What does <code>git branch feature</code> create?', o: ['A copy of every file in a new folder', 'A new label pointing at the current commit', 'A new commit with no parent', 'A new remote repository'], a: 1,
        why: 'A branch is only a movable pointer to a commit. Nothing is copied, which is why branches are cheap.' },
      { q: 'What does <code>git switch feature</code> change?', o: ['It moves HEAD to feature (and updates your files)', 'It moves the feature label to main', 'It deletes main', 'It creates a merge commit'], a: 0,
        why: 'HEAD now points at feature, so the next commit will advance feature. The working files match that branch’s snapshot.' },
      { q: 'You are on feature and make two commits. Where is <b>main</b>?', o: ['On the newest commit', 'It was deleted', 'It moved one commit forward', 'Still on the commit where feature started'], a: 3,
        why: 'Only the branch HEAD is on moves. main stays exactly where it was.' },
      { q: 'What does <b>HEAD</b> tell you?', o: ['The newest commit on the remote', 'The first commit of the project', 'Which branch (or commit) you are on now — where new commits go', 'The branch with the most commits'], a: 2,
        why: 'HEAD is “you are here”. Usually it names a branch; new commits are added to that branch.' }
    ],
    tryit: {
      task: 'In any repo, create a branch <code>experiment</code>, switch to it, make one commit, then switch back to main. Use <code>git log --oneline --all --graph</code> to see that main did not move.',
      hint: '<code>git switch -c experiment</code> creates and switches in one step.',
      solution: [
        '$ git switch -c experiment',
        '$ echo "try" >> notes.txt',
        '$ git commit -am "Try an idea"',
        '$ git switch main',
        '$ git log --oneline --all --graph',
        '# experiment is one commit ahead; main is unchanged'
      ].join('\n'),
      lang: 'git'
    }
  },

  'merge': {
    quiz: [
      { q: 'When does <code>git merge feature</code> do a <b>fast-forward</b>?', o: ['When feature has more files', 'When main has no commits that feature lacks, so main can just slide forward', 'When both branches changed the same file', 'Always, unless you pass --no-ff'], a: 1,
        why: 'If main is an ancestor of feature, there is nothing to combine: Git just moves the main label to feature’s commit.' },
      { q: 'How many parents does the merge commit in part 2 of the lesson have?', o: ['Two', 'One', 'None', 'Three'], a: 0,
        why: 'A merge commit joins two lines of history, so it records both tips as parents.' },
      { q: 'After a fast-forward merge, how many new commits are created?', o: ['One merge commit', 'One per commit on feature', 'Two', 'None'], a: 3,
        why: 'A fast-forward only moves the branch pointer. No new commit is made.' },
      { q: 'In part 2, why can’t Git fast-forward main to login?', o: ['login has no commits', 'main was deleted', 'Both main and login have commits the other lacks — history has diverged', 'login is on the remote'], a: 2,
        why: 'main got “Fix header” while login got “Login page”. Neither is an ancestor of the other, so Git needs a merge commit.' }
    ],
    tryit: {
      task: 'Make history diverge and merge it: from main create <code>login</code> with one commit, go back to main and make a different commit, then merge login. Look at <code>git log --oneline --graph</code> and find the commit with two parents.',
      hint: 'Change different files on each branch so the merge has no conflict. <code>git show --format=%P HEAD -s</code> prints the parents of the merge commit.',
      solution: [
        '$ git switch -c login',
        '$ echo "form" > login.html && git add login.html',
        '$ git commit -m "Login page"',
        '$ git switch main',
        '$ echo "fix" >> header.html && git commit -am "Fix header"',
        '$ git merge login -m "Merge login"',
        '$ git log --oneline --graph',
        '$ git show -s --format=%P HEAD   # two parent hashes'
      ].join('\n'),
      lang: 'git'
    }
  },

  'rebase': {
    quiz: [
      { q: 'What does <code>git rebase main</code> do to the commits on feature?', o: ['Deletes them', 'Merges them into one commit', 'Replays them on top of main as new commits', 'Moves main onto feature'], a: 2,
        why: 'Each feature commit is re-applied on the new base. The changes are the same, but the commits are new.' },
      { q: 'Why do the rebased commits get new hashes (marked with <code>\'</code> in the lesson)?', o: ['Git adds a timestamp suffix', 'Their parent changed, and the parent is part of what the hash covers', 'Rebase compresses the files', 'The hashes are random each time'], a: 1,
        why: 'A commit’s hash covers its tree, parent(s), author and message. A new parent means a new hash.' },
      { q: 'After the rebase, what kind of merge brings feature into main?', o: ['A fast-forward', 'A merge commit with two parents', 'A squash merge', 'No merge is possible'], a: 0,
        why: 'feature now sits directly on top of main, so main can simply slide forward — a straight-line history.' },
      { q: 'Which rule does the lesson end with?', o: ['Always rebase before every pull', 'Never use merge on main', 'Rebase only on the remote server', 'Only rebase work nobody else has yet'], a: 3,
        why: 'Rebase rewrites commits. If others already have the old ones, their history and yours no longer match.' }
    ],
    tryit: {
      task: 'Create a feature branch with two commits, then add one commit on main. Rebase feature onto main and compare the hashes before and after with <code>git log --oneline</code>. Finish with a fast-forward merge into main.',
      hint: 'Write down the feature hashes first. After <code>git rebase main</code> they will be different, but <code>git show</code> on each one shows the same changes as before.',
      solution: [
        '$ git switch -c feature',
        '$ echo box > search.js && git add search.js && git commit -m "Search box"',
        '$ echo filters >> search.js && git commit -am "Search filters"',
        '$ git log --oneline -2          # note the hashes',
        '$ git switch main',
        '$ echo fix > footer.html && git add footer.html && git commit -m "Fix footer"',
        '$ git switch feature',
        '$ git rebase main',
        '$ git log --oneline -3          # new hashes, on top of Fix footer',
        '$ git switch main && git merge feature   # fast-forward'
      ].join('\n'),
      lang: 'git'
    }
  },

  'push-pull': {
    quiz: [
      { q: 'What does <code>git push origin main</code> do?', o: ['Downloads new commits from origin', 'Uploads your new commits and moves origin’s main forward', 'Deletes the remote branch', 'Merges origin into your working files'], a: 1,
        why: 'Push sends commits origin is missing, then updates the remote branch to point at them.' },
      { q: 'A teammate pushed a commit. Before you pull, what is true?', o: ['Your local main already has it', 'Your push will merge it automatically', 'origin is ahead of your local main', 'The commit is lost'], a: 2,
        why: 'The new commit exists only on origin. Your local main does not know about it until you fetch or pull.' },
      { q: '<code>git pull</code> is the same as which two steps?', o: ['git fetch, then git merge', 'git push, then git fetch', 'git clone, then git switch', 'git add, then git commit'], a: 0,
        why: 'fetch downloads the commits; merge (or rebase, with --rebase) updates your current branch.' },
      { q: 'Your push is rejected because origin has commits you don’t have. What should you do first?', o: ['Delete your local branch', 'Push again with --force', 'Run git reset --hard', 'Pull (fetch + integrate), then push'], a: 3,
        why: 'Bring in the remote commits first so your branch contains them; then the push is a fast-forward for origin.' }
    ],
    tryit: {
      task: 'Simulate a teammate with two clones of one bare repo. Push a commit from clone A, then in clone B see that it is behind and pull it.',
      hint: 'Create the shared remote with <code>git init --bare</code>, then <code>git clone</code> it twice. <code>git status</code> after <code>git fetch</code> says “behind by 1 commit”.',
      solution: [
        '$ git init --bare shared.git',
        '$ git clone shared.git a && git clone shared.git b',
        '$ cd a && git commit --allow-empty -m "From A"',
        '$ git push origin HEAD:main',
        '$ cd ../b && git fetch',
        '$ git status            # behind origin/main by 1 commit',
        '$ git pull origin main',
        '$ git log --oneline     # "From A" is here now'
      ].join('\n'),
      lang: 'git'
    }
  },

  'reset-revert': {
    quiz: [
      { q: 'What does <code>git reset --hard HEAD~1</code> do?', o: ['Adds a commit that undoes the last one', 'Moves the branch back one commit and discards that commit’s changes from your files', 'Deletes the remote branch', 'Only unstages files'], a: 1,
        why: 'The branch label moves back, and --hard also resets the staging area and working directory to that commit.' },
      { q: 'What does <code>git revert HEAD</code> create?', o: ['Nothing — it moves the branch back', 'A new branch called revert', 'A tag on the bad commit', 'A new commit that applies the opposite change'], a: 3,
        why: 'Revert keeps the bad commit in history and adds an “undo” commit after it.' },
      { q: 'The bad commit is already pushed to a shared main. Which is safer?', o: ['git revert', 'git reset --hard', 'Deleting the .git folder', 'git commit --amend'], a: 0,
        why: 'Revert only adds history, so teammates can pull it normally. Reset would rewrite history they already have.' },
      { q: 'After the reset in the lesson, why is the bad commit shown as a ghost?', o: ['It was moved to the stash', 'It was pushed to origin', 'No branch points to it any more, so it drops out of the history you see', 'It was squashed into the parent'], a: 2,
        why: 'The commit still exists for a while, but it is unreachable from main, so <code>git log</code> no longer shows it.' }
    ],
    tryit: {
      task: 'Make three commits. Undo the last one with <code>git revert</code> and check the log. Then undo the revert commit itself with <code>git reset --hard HEAD~1</code> and check the log again. Explain the difference.',
      hint: 'After revert, the log has 4 commits; after the reset, it has 3 again. Only the reset rewrote history.',
      solution: [
        '$ git commit --allow-empty -m "One"',
        '$ git commit --allow-empty -m "Two"',
        '$ echo bug > bug.txt && git add bug.txt && git commit -m "Three (bug)"',
        '$ git revert HEAD --no-edit',
        '$ git log --oneline        # Revert "Three (bug)" on top',
        '$ git reset --hard HEAD~1',
        '$ git log --oneline        # revert commit gone from history'
      ].join('\n'),
      lang: 'git'
    }
  }
});
