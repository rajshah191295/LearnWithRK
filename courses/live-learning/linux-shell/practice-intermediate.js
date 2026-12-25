/* Linux & Shell track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js).
 * People, hosts and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pipes-redirect': {
    quiz: [
      { q: 'You run ls /etc/hosts /nope > out.txt. Where does the "cannot access" error go?', o: ['Into out.txt', 'Nowhere, it is dropped', 'To the terminal, because errors use stderr', 'Into a file called 2'], a: 2,
        why: '> only redirects stdout (1). The error is written to stderr (2), which still points at the terminal.' },
      { q: 'date >> deploy.log runs three times, then date > deploy.log runs once. How many lines does deploy.log have?', o: ['1', '3', '4', '0'], a: 0,
        why: '>> appends, giving 3 lines, but > empties the file before writing, so only the last date remains: 1 line.' },
      { q: 'Which command sends both stdout and stderr to all.log?', o: ['cmd 2>&1 > all.log', 'cmd > all.log 2>&1', 'cmd | all.log', 'cmd 2> all.log'], a: 1,
        why: 'Redirections apply left to right: first stdout goes to the file, then stderr is pointed where stdout now goes. The other order leaves stderr on the terminal.' },
      { q: 'In grep " 500 " access.log | cut -d" " -f1 | sort | uniq -c, why is sort needed before uniq -c?', o: ['uniq only merges equal lines that are next to each other', 'sort removes duplicates by itself', 'uniq needs alphabetical input to work at all', 'It makes the pipeline faster'], a: 0,
        why: 'uniq compares each line only with the one before it. Sorting puts all copies of an address together, so uniq -c counts them correctly: 37 groups in the lesson.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A nightly job prints progress on stdout and problems on stderr. Run <code>./sync.sh</code> so that every run is <b>added</b> to <code>sync.log</code> with its errors, then show the 5 most common error lines in that log.',
      hint: 'Use >> to append and 2>&1 after it. Then grep the error lines, sort them, count with uniq -c, sort by number and keep the top.',
      solution: ['./sync.sh >> sync.log 2>&1', 'grep -i error sync.log | sort | uniq -c | sort -rn | head -5'].join('\n'),
      lang: 'shell'
    }
  },
  'grep-sed-awk': {
    quiz: [
      { q: 'grep ERROR app.log finds 2 lines, but a line says "error" in lower case. Which command finds all 3?', o: ['grep -v ERROR app.log', 'grep -c ERROR app.log', 'grep -i error app.log', 'grep -E ERROR app.log'], a: 2,
        why: '-i ignores case. -v inverts the match, -c only counts, and -E enables extended patterns but is still case-sensitive.' },
      { q: 'What does sed \'s/db/postgres/\' app.log do to the file app.log?', o: ['Changes the file in place', 'Nothing: it prints the changed text and leaves the file as it is', 'Deletes lines containing db', 'Makes a backup called app.log.bak'], a: 1,
        why: 'sed writes its result to stdout. Only -i edits the file, and -i.bak also keeps a copy of the original.' },
      { q: 'In the lesson log, fields are time, level, ms, event and detail. What does awk \'$3 > 1000 {print $1, $4}\' print?', o: ['Lines with more than 1,000 characters', 'The time and event of requests slower than 1,000 ms', 'The first 1,000 lines', 'The sum of field 3'], a: 1,
        why: '$3 is the ms field. awk tests it on each line and prints fields 1 and 4 when it is over 1000: 3 lines in the lesson.' },
      { q: 'Which command prints the total of the ms column (field 3)?', o: ['awk \'{print $3}\' app.log', 'grep -c ms app.log', 'sed \'s/ms/+/\' app.log', 'awk \'{s += $3} END {print s}\' app.log'], a: 3,
        why: 'awk adds field 3 to s on every line and prints s once after the last line, in the END block: 12,197 in the lesson.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> <code>orders.log</code> has lines like <code>2026-12-02 store=osaka yen=4200 status=ok</code>. Count the failed orders (status=fail), then print the total yen of the <b>ok</b> orders. Fields are separated by spaces.',
      hint: 'grep -c counts matching lines. For the sum, let awk split on spaces and on "=" (-F\'[ =]\'), then pick the field that holds the yen value.',
      solution: ['grep -c "status=fail" orders.log', "awk -F'[ =]' '$7 == \"ok\" {s += $5} END {print s}' orders.log"].join('\n'),
      lang: 'shell'
    }
  },
  'permissions': {
    quiz: [
      { q: 'A file shows -rwxr-x---. What is its octal mode?', o: ['755', '750', '740', '770'], a: 1,
        why: 'Owner rwx = 4+2+1 = 7, group r-x = 4+1 = 5, others --- = 0. So 750.' },
      { q: 'deploy.sh is owned by aiko, group web, mode 750. ken is in the web group. What can ken do?', o: ['Read, write and run it', 'Nothing', 'Read and run it, but not change it', 'Only run it'], a: 2,
        why: 'Linux uses the first class that fits: ken is not the owner, but is in the group, so he gets r-x.' },
      { q: 'A web app cannot read config.env. A colleague suggests chmod 777. What is the better fix?', o: ['chmod 777 is fine for config files', 'Give the app\'s user or group exactly read access, e.g. chown app:web and chmod 640', 'Run the app as root', 'Delete the file and create it again'], a: 1,
        why: '777 lets every user change the file. Grant only what is needed to the right owner or group: least privilege.' },
      { q: 'What does sudo do?', o: ['Switches you to root until you log out', 'Runs one command as root (or another user) if the sudoers rules allow it, and logs it', 'Makes a file executable', 'Adds you to every group'], a: 1,
        why: 'sudo runs a single command with another user\'s rights, asks for your own password, and records it. Rules live in /etc/sudoers, edited with visudo.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You create <code>/srv/app/secret.env</code>. Make it owned by user <code>app</code> and group <code>web</code>, readable and writable by the owner, readable by the group and closed to everyone else. Then check the result and confirm that ken is in the web group.',
      hint: 'Changing the owner needs sudo. Work out the octal digit for each class: rw- and r-- and ---.',
      solution: ['sudo chown app:web /srv/app/secret.env', 'sudo chmod 640 /srv/app/secret.env', 'ls -l /srv/app/secret.env   # -rw-r----- app web', 'id ken                       # groups=...(web)'].join('\n'),
      lang: 'shell'
    }
  },
  'processes': {
    quiz: [
      { q: 'What does kill 5120 send by default?', o: ['SIGKILL (9)', 'SIGHUP (1)', 'SIGTERM (15)', 'SIGSTOP'], a: 2,
        why: 'Without an option, kill sends SIGTERM, a polite request that the program can catch to clean up before it exits.' },
      { q: 'Why should kill -9 be a last resort?', o: ['It needs root', 'The process cannot clean up: temp files, locks and half-written data may stay behind', 'It also kills the parent process', 'It restarts the process'], a: 1,
        why: 'SIGKILL is enforced by the kernel immediately; the program gets no chance to finish writes or remove its lock files.' },
      { q: 'You changed nginx.conf. Which signal asks nginx to reread it without dropping visitors?', o: ['SIGHUP', 'SIGKILL', 'SIGTERM', 'SIGINT'], a: 0,
        why: 'For nginx (and many daemons) SIGHUP means reload: the master starts new workers with the new config and lets old ones finish.' },
      { q: 'A server with 2 cores shows load average 1.07. What does that mean?', o: ['The server is overloaded', 'About one process is busy on average: roughly half the CPU capacity', '107% of memory is used', '1.07 users are logged in'], a: 1,
        why: 'Load average counts processes running or waiting. Compared with 2 cores, a load of about 1 uses about half the CPU capacity.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Users say web-01 is slow. Find the process using the most CPU, check who started it and from which parent, ask it to stop, and only if it is still running after 10 seconds, force it.',
      hint: 'ps can sort by CPU. ps -o shows the parent. kill sends SIGTERM by default; kill -0 tests whether a PID still exists.',
      solution: ['ps -eo user,pid,ppid,%cpu,cmd --sort=-%cpu | head -3', 'kill 5120', 'sleep 10', 'kill -0 5120 2>/dev/null && kill -9 5120'].join('\n'),
      lang: 'shell'
    }
  }
});
