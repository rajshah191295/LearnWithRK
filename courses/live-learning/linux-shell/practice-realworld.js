/* Linux & Shell track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons (realworld.js).
 * People, hosts, addresses and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'disk-full': {
    quiz: [
      { q: 'df -h shows / at 100%. What is the best next command?', o: ['sudo rm -rf /var/log/*', 'sudo du -xh --max-depth=1 / | sort -h', 'sudo reboot', 'sudo apt autoremove'], a: 1,
        why: 'Find where the space is before you change anything. du -x stays on this file system and sort -h puts the biggest folders last.' },
      { q: 'You delete the 31.6 GB app.log, but df still shows 100%. Why?', o: ['df only updates once an hour', 'The kite-api process still has the file open, so its space is not freed yet', 'The file went to a recycle bin', 'The file was copied to /tmp'], a: 1,
        why: 'Disk space is released when the last open handle closes. lsof +L1 lists such files; restarting the process (or truncating via /proc) frees it.' },
      { q: 'Which is the safe way to empty a log that a running service is still writing to?', o: ['rm the file and create a new one', 'mv it to /tmp', 'truncate -s 0 the file (or : > file)', 'chmod 000 the file'], a: 2,
        why: 'Truncating keeps the same file, which the service still has open, and sets its size to zero, so the space is freed at once.' },
      { q: 'The log grew at about 3.2 GB an hour. Which change best prevents a repeat?', o: ['A bigger disk only', 'Turn debug logging off, add logrotate with a size limit, and alert at 80%', 'Delete logs by hand every morning', 'Disable logging completely'], a: 1,
        why: 'Fix the cause (debug on), cap the growth (logrotate, journald limits) and get warned early (80% gives hours of notice).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are paged: <code>/</code> on app-02 is at 97%. Write the commands you would run, in order, to find the biggest folders under <code>/var</code>, check for deleted-but-open files, and free a large, still-open log <code>/var/log/kite/worker.log</code> without stopping the service.',
      hint: 'Measure (df), drill down (du -x, sort -h), look for (deleted) files (lsof +L1), then empty the file in place.',
      solution: ['df -h /', 'sudo du -xh --max-depth=1 /var | sort -h | tail -5', 'sudo du -xh --max-depth=1 /var/log | sort -h | tail -5', 'sudo lsof +L1', 'tail -n 20 /var/log/kite/worker.log   # read before you empty', 'sudo truncate -s 0 /var/log/kite/worker.log', 'df -h /'].join('\n'),
      lang: 'shell'
    }
  },
  'journalctl': {
    quiz: [
      { q: 'Which option shows only the logs of the kite-api service?', o: ['-p kite-api', '-u kite-api', '-b kite-api', '-f kite-api'], a: 1,
        why: '-u selects a unit. -p filters by priority, -b by boot, and -f follows new lines.' },
      { q: 'The server crashed and rebooted. How do you see kite-api\'s logs from before the reboot?', o: ['journalctl -u kite-api -b -1', 'journalctl -u kite-api -b', 'journalctl -u kite-api -f', 'You cannot: logs are always lost at reboot'], a: 0,
        why: '-b -1 selects the previous boot. It only works when the journal is persistent, stored in /var/log/journal.' },
      { q: 'In the lesson, the filtered errors showed 5 restarts in 20 minutes at a steady rhythm. What does that suggest?', o: ['Random network noise', 'A resource that runs out again and again, such as database connections', 'A hardware fault', 'Users clicking too fast'], a: 1,
        why: 'A regular pattern points to something that fills up and resets at each restart. Merging the postgresql unit showed "too many clients".' },
      { q: 'The journal takes 1.9 GB. How do you shrink it now and cap it for the future?', o: ['rm -rf /var/log/journal', 'journalctl --vacuum-size=1G now, and SystemMaxUse=1G in journald.conf', 'journalctl -p err', 'Restart the server'], a: 1,
        why: 'vacuum removes the oldest archived journal files down to a size; SystemMaxUse makes journald keep to that size from now on.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Users say checkout failed between <b>14:00 and 14:15</b> today. The services are <code>kite-api</code> and <code>nginx</code>. Write the journalctl commands to see only errors from both units in that window, with full timestamps, and then to count how many error lines kite-api logged.',
      hint: 'Repeat -u for each unit, add --since and --until, -p err for errors, and -o short-iso for timestamps. Pipe to wc -l to count.',
      solution: ['journalctl -u kite-api -u nginx --since 14:00 --until 14:15 -p err -o short-iso', 'journalctl -u kite-api --since 14:00 --until 14:15 -p err | wc -l'].join('\n'),
      lang: 'shell'
    }
  },
  'ssh-keys': {
    quiz: [
      { q: 'Which file must never leave your laptop?', o: ['~/.ssh/id_ed25519.pub', '~/.ssh/known_hosts', '~/.ssh/id_ed25519', '~/.ssh/config'], a: 2,
        why: 'id_ed25519 is the private key. The .pub file is meant to be shared and copied into authorized_keys on servers.' },
      { q: 'ssh warns "REMOTE HOST IDENTIFICATION HAS CHANGED". What do you do?', o: ['Delete known_hosts and connect again', 'Stop and confirm with the server owner whether the server was rebuilt before trusting the new key', 'Add -o StrictHostKeyChecking=no', 'Ignore it; it is common'], a: 1,
        why: 'A changed host key may be a reinstall, or someone in the middle. Only after confirming do you remove the old entry with ssh-keygen -R.' },
      { q: 'web-01 has only a private address and is reached through a bastion. What is the recommended way to connect?', o: ['Agent forwarding (ssh -A) to the bastion, then ssh again', 'Copy your private key to the bastion', 'ProxyJump bastion in ~/.ssh/config', 'Give web-01 a public address'], a: 2,
        why: 'ProxyJump tunnels through the bastion while your key stays on your laptop. Agent forwarding lends your key to the bastion while you are connected.' },
      { q: 'You set PasswordAuthentication no in sshd_config. What should you do before closing your current session?', o: ['Nothing, it applies at the next reboot', 'Run sshd -t, reload ssh, and test a new login in a second terminal', 'Delete authorized_keys', 'Reboot the server at once'], a: 1,
        why: 'Test the config, reload, and prove a fresh key login works while the old session is still open, so a mistake cannot lock you out.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You join PaperKite and need access to <code>db-01</code> (private address 10.0.3.20) through <code>bastion.paperkite.example</code>. Create a key, send your public key to the bastion, and write the <code>~/.ssh/config</code> entries so that <code>ssh db-01</code> works.',
      hint: 'ssh-keygen with ed25519 and a passphrase; ssh-copy-id for the bastion (the db admin adds your .pub on db-01); a Host block for each machine, with ProxyJump on db-01.',
      solution: ['ssh-keygen -t ed25519 -C "you@laptop"', 'ssh-copy-id you@bastion.paperkite.example', '', '# ~/.ssh/config', 'Host bastion', '  HostName bastion.paperkite.example', '  User you', 'Host db-01', '  HostName 10.0.3.20', '  User you', '  ProxyJump bastion', '', 'ssh db-01'].join('\n'),
      lang: 'shell'
    }
  }
});
