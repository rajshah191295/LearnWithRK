/* Git track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'stash': {
    quiz: [
      { q: 'Why did <code>git switch main</code> fail at the start of the lesson?', o: ['main was deleted', 'Your uncommitted edits would have been overwritten by main’s version of search.js', 'You had no commits yet', 'The stash was full'], a: 1,
        why: 'Git refuses to switch when the target branch would overwrite local changes. Commit them or stash them first.' },
      { q: 'What does the <code>-u</code> in <code>git stash push -u</code> add?', o: ['It also saves untracked (new) files such as notes.txt', 'It pushes the stash to origin', 'It stashes only staged changes', 'It names the stash'], a: 0,
        why: 'Plain <code>git stash</code> saves changes to tracked files only. <code>-u</code> includes untracked files; <code>-m</code> gives the name.' },
      { q: 'What is the difference between <code>git stash pop</code> and <code>git stash apply</code>?', o: ['pop works only on main', 'apply also commits the changes', 'They are identical', 'pop applies and drops the entry; apply keeps the entry on the stack'], a: 3,
        why: 'Use apply when you might need the same changes again, for example on another branch.' },
      { q: 'You stashed twice. Which entry is <code>stash@{0}</code>?', o: ['The oldest one', 'Whichever is smaller', 'The newest one', 'The one made on main'], a: 2,
        why: 'The stash is a stack: the newest entry is always <code>{0}</code>, and older ones move down to <code>{1}</code>, <code>{2}</code>…' }
    ],
    tryit: {
      task: 'Edit a tracked file and create a new file. Stash both with a message, confirm <code>git status</code> is clean, make a commit on another branch, then come back and restore your work with <code>git stash pop</code>.',
      hint: 'Without <code>-u</code> the new file stays in the folder. <code>git stash list</code> shows your message next to <code>stash@{0}</code>.',
      solution: [
        '$ echo "draft" >> README.md',
        '$ echo "todo" > notes.txt',
        '$ git stash push -u -m "wip readme"',
        '$ git status --short          # nothing',
        '$ git switch -c hotfix',
        '$ git commit --allow-empty -m "Urgent fix"',
        '$ git switch -',
        '$ git stash list              # stash@{0}: On main: wip readme',
        '$ git stash pop',
        '$ git status --short          # M README.md, ?? notes.txt'
      ].join('\n'),
      lang: 'git'
    }
  },

  'merge-conflicts': {
    quiz: [
      { q: 'When does a merge stop with a <b>conflict</b>?', o: ['Whenever both branches have new commits', 'When both branches changed the same lines in different ways since their common base', 'When a file was renamed', 'When the branches have different authors'], a: 1,
        why: 'Lines changed on only one side merge automatically. Only lines changed differently on both sides need a human decision.' },
      { q: 'In the conflict block, which text sits between <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> and <code>=======</code>?', o: ['The version from the common base', 'The version from feature', 'Your current branch’s version (main)', 'Git’s suggested fix'], a: 2,
        why: 'HEAD is the branch you are on — “ours”. The part after <code>=======</code> is the branch being merged — “theirs”.' },
      { q: 'You fixed the file and removed the markers. What are the next two commands?', o: ['git add price.js, then git commit', 'git merge --abort, then git push', 'git stash, then git merge', 'git reset --hard, then git commit'], a: 0,
        why: '<code>git add</code> marks the file as resolved; <code>git commit</code> records the merge commit with two parents.' },
      { q: 'main changed the rate to 0.10 and feature renamed TAX to TAX_RATE. Which resolution keeps both intents?', o: ['const TAX = 0.10;', 'const TAX_RATE = 0.08;', 'Keep both lines', 'const TAX_RATE = 0.10;'], a: 3,
        why: 'The new name comes from feature and the new rate from main. Keeping both lines would define two constants, and the rest of feature’s code uses TAX_RATE.' }
    ],
    tryit: {
      task: 'Create a conflict on purpose: on two branches, change the same line of one file differently. Merge, read the markers, resolve by hand, and finish the merge. Then repeat and use <code>git merge --abort</code> instead.',
      hint: 'Commit a one-line file on main first, so both branches share that base. <code>git diff</code> during a conflict shows both sides.',
      solution: [
        '$ echo "const TAX = 0.08;" > price.js && git add price.js && git commit -m "Base"',
        '$ git switch -c feature',
        '$ echo "const TAX_RATE = 0.08;" > price.js && git commit -am "Rename"',
        '$ git switch main',
        '$ echo "const TAX = 0.10;" > price.js && git commit -am "New rate"',
        '$ git merge feature          # CONFLICT in price.js',
        '$ echo "const TAX_RATE = 0.10;" > price.js',
        '$ git add price.js',
        '$ git commit --no-edit       # merge done'
      ].join('\n'),
      lang: 'git'
    }
  },

  'tags-semver': {
    quiz: [
      { q: 'What is the main difference between a tag and a branch?', o: ['A tag can only point at the first commit', 'Tags are stored on the remote only', 'A branch moves forward with new commits; a tag stays on its commit', 'A tag copies the files'], a: 2,
        why: 'Both are names for a commit, but a tag is meant to mark one fixed point, such as a release.' },
      { q: 'The current version is v1.4.2. You add a new feature that does not break anything. What is the next version?', o: ['v1.5.0', 'v1.4.3', 'v2.0.0', 'v1.5.2'], a: 0,
        why: 'A compatible feature raises MINOR and resets PATCH to 0.' },
      { q: 'The current version is v1.4.2. You remove an old API that users call. What is the next version?', o: ['v1.5.0', 'v1.4.3', 'v1.5.3', 'v2.0.0'], a: 3,
        why: 'A breaking change raises MAJOR and resets MINOR and PATCH to 0.' },
      { q: '<code>git describe --tags</code> prints <code>v2.0.0-1-g7c3e</code>. What does the <code>1</code> mean?', o: ['It is the first tag', 'HEAD is 1 commit after the tag v2.0.0', 'Patch number 1', 'One tag is not pushed'], a: 1,
        why: 'The format is nearest tag, commits since that tag, then <code>g</code> and the short hash.' }
    ],
    tryit: {
      task: 'Write a small shell function <code>bump</code> that takes a version like <code>1.4.2</code> and a kind (<code>fix</code>, <code>feat</code> or <code>break</code>) and prints the next version. Then tag your current commit with the result as an annotated tag.',
      hint: 'Split the version with <code>IFS=. read MA MI PA</code>. For feat, add 1 to MI and set PA=0; for break, add 1 to MA and set MI=0 and PA=0.',
      solution: [
        'bump() {',
        '  IFS=. read MA MI PA <<< "$1"',
        '  case "$2" in',
        '    fix)   PA=$((PA + 1)) ;;',
        '    feat)  MI=$((MI + 1)); PA=0 ;;',
        '    break) MA=$((MA + 1)); MI=0; PA=0 ;;',
        '  esac',
        '  echo "$MA.$MI.$PA"',
        '}',
        '$ bump 1.4.2 feat        # 1.5.0',
        '$ git tag -a "v$(bump 1.4.2 feat)" -m "Minor release"',
        '$ git push origin v1.5.0'
      ].join('\n'),
      lang: 'git'
    }
  },

  'reflog': {
    quiz: [
      { q: 'After <code>git reset --hard HEAD~2</code>, are the two newer commits deleted?', o: ['Yes, immediately and forever', 'No — they still exist but no branch points to them', 'Yes, unless they were pushed', 'No — they were moved to the stash'], a: 1,
        why: 'The commits become unreachable. The reflog still remembers them, and Git only cleans them up much later.' },
      { q: 'What does <code>HEAD@{1}</code> mean?', o: ['The first commit in the project', 'The parent of HEAD', 'Where HEAD was one move ago', 'The commit one step ahead of HEAD'], a: 2,
        why: 'Reflog names count moves of HEAD, newest first. <code>HEAD~1</code> is the parent; <code>HEAD@{1}</code> is the previous position.' },
      { q: 'Which of these can the reflog <b>not</b> bring back?', o: ['A commit lost by a bad rebase', 'A branch deleted with git branch -D', 'A commit you reset away', 'Edits you never committed, wiped by reset --hard'], a: 3,
        why: 'The reflog records commits HEAD has been on. Uncommitted work was never a commit, so there is nothing to find.' },
      { q: 'Your teammate lost a commit on their laptop. Can you find it with <code>git reflog</code> on your machine?', o: ['No — the reflog is local to each repository', 'Yes, the reflog is shared through origin', 'Yes, after git fetch', 'Only if you are on the same branch'], a: 0,
        why: 'Each clone keeps its own reflog, and it is never pushed or fetched. They must run it themselves.' }
    ],
    tryit: {
      task: 'Make three commits, then “lose” the last two with <code>git reset --hard HEAD~2</code>. Use <code>git reflog</code> to find them and get them back — once with <code>git reset --hard</code>, and once by creating a branch called <code>rescue</code>.',
      hint: 'In the reflog, the line just below the reset shows where HEAD was before it. Copy that hash.',
      solution: [
        '$ git commit --allow-empty -m "Add table"',
        '$ git commit --allow-empty -m "Add filters"',
        '$ git commit --allow-empty -m "Add charts"',
        '$ git reset --hard HEAD~2',
        '$ git reflog -3',
        '# a1b2 HEAD@{0}: reset: moving to HEAD~2',
        '# e5f6 HEAD@{1}: commit: Add charts',
        '$ git branch rescue HEAD@{1}       # keep a name on it',
        '$ git reset --hard HEAD@{1}        # or move main back',
        '$ git log --oneline -3'
      ].join('\n'),
      lang: 'git'
    }
  }
});
