/* Linux & Shell track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js).
 * People, hosts and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'file-tree': {
    quiz: [
      { q: 'You are in /home/aiko/projects and type cd ../../ken. Where do you end up?', o: ['/home/aiko/ken', '/home/ken', '/ken', '/home/aiko/projects/ken'], a: 1,
        why: 'Each .. goes up one folder: projects → aiko → home. Then ken goes down into /home/ken.' },
      { q: 'Which path means the same thing no matter which folder you are in?', o: ['projects/site', '../log', '/var/log/nginx', './notes.txt'], a: 2,
        why: 'Only a path that starts with / is absolute. The others are read from the current working directory.' },
      { q: 'Where would you normally look for a program\'s settings files?', o: ['/tmp', '/home', '/var/log', '/etc'], a: 3,
        why: '/etc holds system-wide configuration. /var/log holds logs, /home holds users\' files and /tmp is scratch space.' },
      { q: 'Why does ls not show .bashrc in your home folder?', o: ['Names that start with a dot are hidden; ls -a shows them', 'Only root can see it', 'It is stored in /etc instead', 'ls only shows folders'], a: 0,
        why: 'A leading dot marks a file as hidden by convention. It is still a normal file; ls -a lists it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You log in to web-01 and land in your home folder. Show where you are, list the nginx log folder without moving there, go to /home/aiko/projects using a <b>relative</b> path, and come back home in one short command.',
      hint: 'pwd prints where you are. An absolute path works from anywhere. From ~, projects is relative. Two different short commands take you home.',
      solution: ['pwd                 # /home/aiko', 'ls /var/log/nginx   # absolute, no cd needed', 'cd projects         # relative to ~', 'pwd                 # /home/aiko/projects', 'cd ~                # or just: cd'].join('\n'),
      lang: 'shell'
    }
  },
  'move-files': {
    quiz: [
      { q: 'What does mv notes.txt todo.txt do?', o: ['Copies notes.txt to a new file todo.txt', 'Renames notes.txt to todo.txt', 'Moves notes.txt into a folder called todo.txt that it creates', 'Joins the two files'], a: 1,
        why: 'mv with a new name in the same folder is a rename. The content does not change and no copy is made.' },
      { q: 'cp assets backup/ fails with "-r not specified; omitting directory". Why?', o: ['backup/ does not exist', 'assets is a folder, and cp needs -r to copy folders', 'You need sudo', 'cp cannot copy to a folder'], a: 1,
        why: 'cp copies single files by default. -r (recursive) copies a folder and everything inside it, here 3 files.' },
      { q: 'You delete logo.png with rm by mistake. What now?', o: ['Restore it from the recycle bin', 'Run rm -u logo.png', 'Restore it from a backup or version control', 'Run undo'], a: 2,
        why: 'rm has no recycle bin and no undo. The file comes back only from a backup, a git repository or another copy.' },
      { q: 'What is the safest way to delete every .tmp file in a folder?', o: ['rm -rf *', 'Run ls *.tmp first, check the list, then rm *.tmp', 'rm -f .tmp', 'sudo rm *.tmp'], a: 1,
        why: 'Looking first shows exactly which files the pattern matches. rm -rf * deletes everything, and sudo only adds risk.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Before you edit <code>/etc/nginx/nginx.conf</code>, keep a dated copy next to it. Then make a folder <code>~/old/2026</code> and move every <code>.bak</code> file from your home folder into it, looking before you move.',
      hint: 'cp keeps the original. mkdir -p makes parent folders too. Preview a glob with ls before you act on it.',
      solution: ['sudo cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.2026-12-02', 'mkdir -p ~/old/2026', 'ls ~/*.bak                # look first', 'mv ~/*.bak ~/old/2026/'].join('\n'),
      lang: 'shell'
    }
  },
  'view-glob': {
    quiz: [
      { q: 'Which files does ls app-?.log match among app-1.log, app-2.log and app-10.log?', o: ['All three', 'app-1.log and app-2.log', 'Only app-10.log', 'None'], a: 1,
        why: '? matches exactly one character. app-10.log has two characters in that place, so it does not match.' },
      { q: 'Who turns *.log into the list of file names?', o: ['The shell, before the command runs', 'ls, after it starts', 'The file system', 'The kernel'], a: 0,
        why: 'The shell expands globs first, then starts the command with the plain names. That is why quoting the pattern stops it.' },
      { q: 'access.log has 48,213 lines. What is the best way to look at the newest events?', o: ['cat access.log', 'head -n 20 access.log', 'tail -n 20 access.log', 'wc -l access.log'], a: 2,
        why: 'Logs append new lines at the end, so tail shows the newest. cat floods the screen and head shows the oldest lines.' },
      { q: 'What does echo "*.log" print?', o: ['The five .log file names', 'Nothing', 'An error', 'The text *.log'], a: 3,
        why: 'Inside quotes the shell does not expand the pattern, so echo receives the literal text *.log.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> In <code>~/logs</code>, count the lines of <code>error.log</code>, show its last 5 lines, then watch <code>access.log</code> live. Finally preview, without deleting, which files <code>rm app-*.log</code> would remove.',
      hint: 'wc -l counts, tail -n shows the end, tail -f follows. Put echo in front of a command to see what the shell expands.',
      solution: ['cd ~/logs', 'wc -l error.log', 'tail -n 5 error.log', 'tail -f access.log      # Ctrl+C to stop', 'echo rm app-*.log       # prints the list only'].join('\n'),
      lang: 'shell'
    }
  }
});
