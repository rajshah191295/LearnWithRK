/* Git track — "Check yourself" quizzes and "Try it" tasks for the existing Advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cherry-pick': {
    quiz: [
      { q: 'You run <code>git cherry-pick 7e3b</code> while on <b>main</b>. Where does the new commit land?', o: ['On the feature branch, after 7e3b', 'On top of main, where HEAD is', 'At the start of the history', 'Nowhere: cherry-pick only shows a diff'], a: 1,
        why: 'Cherry-pick always applies the change on top of the branch HEAD is on. That is why the lesson switches to main first.' },
      { q: 'What does cherry-pick copy from commit 7e3b?', o: ['The whole feature branch up to 7e3b', 'The full snapshot of every file in 7e3b', 'The diff 7e3b introduced compared with its parent', 'Only the commit message'], a: 2,
        why: 'It replays the change 7e3b made (the <code>user.name</code> → <code>user?.name</code> fix), not the other commits on feature.' },
      { q: 'Why does the copy get a new hash (5b0d) even though the change is the same?', o: ['It has a different parent, so its contents and history differ', 'Git adds a random number to every cherry-pick', 'The commit message changes', 'Hashes are based only on the time'], a: 0,
        why: 'A commit’s hash covers its snapshot, parent, author, time and message. A new parent alone gives a new hash.' },
      { q: 'After the cherry-pick, what happened to the original 7e3b on <b>feature</b>?', o: ['It was moved to main', 'It was deleted', 'It was squashed into 5b0d', 'Nothing: it stays on feature, untouched'], a: 3,
        why: 'Cherry-pick copies; it never moves or removes the original. When feature is merged later, Git usually sees the change is already applied.' }
    ],
    tryit: {
      task: 'A hotfix commit <code>9c1d</code> on <code>main</code> must also go into the maintained branch <code>release/2.7</code>. Copy it there, record where it came from, and push. What do you do if it conflicts?',
      hint: '<code>-x</code> adds “(cherry picked from commit …)” to the message. On a conflict, fix the files, <code>git add</code> them, then <code>git cherry-pick --continue</code> (or <code>--abort</code> to give up).',
      solution: [
        '$ git switch release/2.7',
        '$ git cherry-pick -x 9c1d',
        '# if it conflicts:',
        '#   edit the files, then',
        '$ git add src/price.js',
        '$ git cherry-pick --continue',
        '$ git log -1 --format=%B',
        'Fix rounding of VAT',
        '(cherry picked from commit 9c1d...)',
        '$ git push origin release/2.7'
      ].join('\n'),
      lang: 'git'
    }
  },
  'squash': {
    quiz: [
      { q: 'In the <code>git rebase -i HEAD~3</code> todo list, in what order are the commits shown?', o: ['Newest first, like <code>git log</code>', 'Oldest first, in the order they will be replayed', 'Sorted by hash', 'Random order'], a: 1,
        why: 'The todo list is a script that Git runs top to bottom, so the oldest commit comes first. That is the opposite of <code>git log</code>.' },
      { q: 'What does marking a line <b>squash</b> do?', o: ['Deletes that commit', 'Keeps it but lets you edit its message only', 'Melds it into the commit on the line above and lets you edit the combined message', 'Moves it to the end of the list'], a: 2,
        why: '<code>squash</code> combines with the line above and keeps both messages for editing; <code>fixup</code> does the same but drops this commit’s message.' },
      { q: 'You want to keep a commit but fix only its message. Which verb do you use?', o: ['<code>reword</code>', '<code>drop</code>', '<code>pick</code>', '<code>fixup</code>'], a: 0,
        why: '<code>reword</code> keeps the change and opens the editor for a new message.' },
      { q: 'Why should you squash <b>before</b> you push, not after teammates have the commits?', o: ['Squashing is slower after a push', 'Pushed commits cannot be rebased at all', 'It creates new commits with new hashes, so anyone who has the old ones gets a diverged history', 'Git deletes the remote branch'], a: 2,
        why: 'The three old commits become unreachable and e94d replaces them. Rewriting shared history forces everyone else to repair their branches.' }
    ],
    tryit: {
      task: 'Your branch has four commits: “Add export”, “typo”, “fix test”, “Add CSV header”. Turn them into two clean commits: one “Add export” (with the typo and test fix inside) and “Add CSV header”. Write the todo list you would use.',
      hint: 'Use <code>git rebase -i HEAD~4</code>. Use <code>fixup</code> for commits whose messages you do not want to keep. A line melds into the line directly above it.',
      solution: [
        '$ git log --oneline',
        'd4e1 Add CSV header',
        'c3b7 fix test',
        'b2a0 typo',
        'a19f Add export',
        '$ git rebase -i HEAD~4',
        'pick a19f Add export',
        'fixup b2a0 typo',
        'fixup c3b7 fix test',
        'pick d4e1 Add CSV header',
        '# save and close',
        '$ git log --oneline -2',
        'f0c2 Add CSV header',
        '8e5d Add export'
      ].join('\n'),
      lang: 'git'
    }
  },
  'bisect': {
    quiz: [
      { q: 'What two facts must you give <code>git bisect</code> before it can start searching?', o: ['A bad commit and a good commit', 'The file name and the line number', 'Two branch names', 'The number of commits to test'], a: 0,
        why: '<code>git bisect bad</code> (usually HEAD) and <code>git bisect good &lt;commit&gt;</code> mark the ends; the first bad commit lies between them.' },
      { q: 'The lesson tests midpoint 8 and it works. What does Git conclude?', o: ['Commit 8 is the culprit', 'The bug was introduced after 8, so commits up to 8 are ruled out', 'The bug is before 8', 'The search must restart'], a: 1,
        why: 'If 8 is good, everything before it is good too, so the search continues in 9–16. Each answer halves the range.' },
      { q: 'About how many tests does bisect need for 1,000 commits?', o: ['About 500', 'About 100', 'About 10', 'Exactly 1,000'], a: 2,
        why: 'Each test halves the range: 2¹⁰ = 1,024, so about 10 tests. The lesson needed 4 for 16 commits.' },
      { q: 'What does <code>git bisect reset</code> do at the end?', o: ['Deletes the bad commit', 'Reverts the bug', 'Marks all commits as good', 'Ends the session and returns HEAD to where you started'], a: 3,
        why: 'Bisect moves HEAD around to test commits. Reset puts you back on your branch; fixing the bug is still your job.' }
    ],
    tryit: {
      task: 'The tests in <code>npm test</code> pass on tag <code>v1.2</code> but fail on HEAD. Let Git find the first bad commit on its own, without you testing each step by hand.',
      hint: '<code>git bisect run &lt;command&gt;</code> runs the command at each step: exit code 0 means good, 1–127 (except 125) means bad, 125 means skip.',
      solution: [
        '$ git bisect start',
        '$ git bisect bad HEAD',
        '$ git bisect good v1.2',
        '$ git bisect run npm test',
        '...',
        '3f9a2c1 is the first bad commit',
        '$ git show --stat 3f9a2c1     # see what it changed',
        '$ git bisect reset'
      ].join('\n'),
      lang: 'git'
    }
  }
});
