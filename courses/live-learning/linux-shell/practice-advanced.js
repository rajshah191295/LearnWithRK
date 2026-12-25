/* Linux & Shell track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons (advanced.js).
 * People, hosts, services and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'shell-scripts': {
    quiz: [
      { q: 'A loop runs gzip -c $f on a file named "Q3 report.csv". What goes wrong?', o: ['Nothing, the shell handles spaces', 'The unquoted $f is split into two words, so gzip looks for "Q3" and "report.csv"', 'gzip refuses CSV files', 'The loop runs forever'], a: 1,
        why: 'Unquoted variables are split on spaces (and globs are expanded). Writing "$f" keeps the name as one argument.' },
      { q: 'What does set -e change?', o: ['The script stops at the first command that fails', 'Every command is printed before it runs', 'Errors are written to a log file', 'Unset variables become empty strings'], a: 0,
        why: 'Without -e, bash runs the next line even after a failure. -x prints commands, and -u is the option about unset variables.' },
      { q: 'count=$(ls "$DEST" | wc -l) runs while $DEST does not exist. Without pipefail, what is the exit code of the pipeline?', o: ['2, from ls', '1', '0, from wc, so the failure is hidden', '127'], a: 2,
        why: 'A pipeline returns the exit code of its last command. wc happily counts 0 lines, so the error from ls is lost unless set -o pipefail is on.' },
      { q: 'Why is rm -rf "$DSET/" dangerous when DSET is a typo and set -u is off?', o: ['rm cannot delete folders', 'The unset variable becomes empty, so the command becomes rm -rf "/"', 'rm asks for confirmation', 'Quotes stop rm from working'], a: 1,
        why: 'Unset variables expand to an empty string. set -u stops the script instead, and "${DSET:?}" refuses to run with an empty value.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short script <code>rotate.sh</code> that stops on any error, takes a folder as its first argument, compresses every <code>.log</code> file in it older than 7 days, and prints how many it compressed. It must work with file names that contain spaces.',
      hint: 'Start with the shebang and set -euo pipefail. Use "${1:?folder needed}". find -mtime +7 selects old files; -print0 with a while read -d \'\' loop keeps spaces safe.',
      solution: ['#!/usr/bin/env bash', 'set -euo pipefail', 'dir="${1:?folder needed}"', 'n=0', 'while IFS= read -r -d \'\' f; do', '  gzip -- "$f"', '  n=$((n + 1))', "done < <(find \"$dir\" -name '*.log' -mtime +7 -print0)", 'echo "compressed $n files"'].join('\n'),
      lang: 'shell'
    }
  },
  'systemd': {
    quiz: [
      { q: 'You edited /etc/systemd/system/kite-api.service. What must you run before restarting it?', o: ['systemctl enable kite-api', 'systemctl daemon-reload', 'reboot', 'journalctl --vacuum-time=1d'], a: 1,
        why: 'systemd keeps unit files in memory. daemon-reload makes it read the changed file; then restart the service.' },
      { q: 'A service runs fine but is gone after every reboot. What is the most likely cause?', o: ['It was started but never enabled', 'Restart=on-failure is missing', 'User=kite is wrong', 'The journal is full'], a: 0,
        why: 'start runs it now; enable links it into multi-user.target so it starts at boot. enable --now does both.' },
      { q: 'With Restart=on-failure and RestartSec=5, what happens when the server exits with code 1?', o: ['Nothing, it stays stopped', 'systemd reboots the machine', 'After 5 seconds systemd starts it again', 'It restarts at once, forever'], a: 2,
        why: 'A non-zero exit counts as a failure. systemd waits RestartSec, then starts it again, until the start limit (by default 5 starts in 10 seconds) is hit.' },
      { q: 'Why set User=kite in the [Service] section?', o: ['So the program runs with limited rights, not as root', 'To make it start faster', 'So kite can log in by SSH', 'It is required for Restart= to work'], a: 0,
        why: 'Services run as root by default. A dedicated user limits the damage if the program has a bug or is attacked: least privilege.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A small Python worker <code>/srv/report/worker.py</code> is today started by hand with nohup. Turn it into a service <code>report-worker</code> that runs as user <code>report</code>, restarts 10 seconds after a crash and starts at boot. Write the unit file and the commands to load and check it.',
      hint: 'Three sections: [Unit] with a description, [Service] with User, ExecStart (full paths), Restart and RestartSec, [Install] with WantedBy. Then daemon-reload and enable --now.',
      solution: ['# /etc/systemd/system/report-worker.service', '[Unit]', 'Description=Report worker', 'After=network-online.target', '', '[Service]', 'User=report', 'ExecStart=/usr/bin/python3 /srv/report/worker.py', 'Restart=on-failure', 'RestartSec=10', '', '[Install]', 'WantedBy=multi-user.target', '', '$ sudo systemctl daemon-reload', '$ sudo systemctl enable --now report-worker', '$ systemctl status report-worker'].join('\n'),
      lang: 'shell'
    }
  },
  'cron-env': {
    quiz: [
      { q: 'What schedule is 0 2 * * 1-5?', o: ['Every 2 minutes on weekdays', 'At 02:00, Monday to Friday', 'On the 1st to 5th of each month at 02:00', 'At 00:02 every day'], a: 1,
        why: 'The fields are minute, hour, day of month, month, day of week. Minute 0, hour 2, any day, any month, weekdays 1-5.' },
      { q: 'How many times a day does */15 * * * * run?', o: ['15', '24', '96', '4'], a: 2,
        why: 'Every 15 minutes is 4 runs an hour, and 4 × 24 hours = 96 runs a day.' },
      { q: 'The server clock is UTC. A job runs at 02:00 server time. What time is that in Tokyo?', o: ['02:00', '17:00 the day before', '11:00', '09:00'], a: 2,
        why: 'Japan Standard Time is UTC+9, so 02:00 UTC is 11:00 JST: in the middle of the working day, not at night.' },
      { q: 'A script works in your shell but cron logs "aws: command not found". What is the best fix?', o: ['Run cron as root', 'Set PATH in the crontab or script, or call /usr/local/bin/aws by its full path', 'Add the command to .bashrc', 'Use */15 instead'], a: 1,
        why: 'cron starts jobs with a minimal PATH (often /usr/bin:/bin) and does not read .bashrc. Full paths or an explicit PATH fix it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The team wants <code>/srv/kite/bin/report.sh</code> to run at <b>07:30 Tokyo time</b>, Monday to Friday, on a server whose clock is UTC. The script uses <code>node</code> from /usr/local/bin. Write the crontab lines so it runs at the right time, finds node and keeps a log.',
      hint: '07:30 JST minus 9 hours is the day before in UTC, so the weekday range moves too. Set PATH at the top and use >> log 2>&1.',
      solution: ['PATH=/usr/local/bin:/usr/bin:/bin', '# 07:30 JST Mon-Fri = 22:30 UTC Sun-Thu', '30 22 * * 0-4 /srv/kite/bin/report.sh >> /var/log/kite/report.log 2>&1'].join('\n'),
      lang: 'shell'
    }
  },
  'packages': {
    quiz: [
      { q: 'What does apt update do?', o: ['Installs the newest versions of every package', 'Downloads the latest package index from the repositories; it installs nothing', 'Updates apt itself only', 'Removes old packages'], a: 1,
        why: 'update refreshes the list of what is available. upgrade is the command that installs newer versions.' },
      { q: 'apt install nginx shows 2 NEW packages, while 4 libraries it needs are already present. Why?', o: ['The 4 libraries are shared and already installed for other programs', 'apt skipped them by mistake', 'They will be installed at the next reboot', 'nginx does not need libraries'], a: 0,
        why: 'Dependencies are shared. apt only installs what is missing and records that nginx now needs the others too.' },
      { q: 'You want to remove nginx and also delete its configuration in /etc. Which command?', o: ['apt remove nginx', 'apt autoremove', 'apt purge nginx', 'apt-mark hold nginx'], a: 2,
        why: 'remove keeps config files so a reinstall finds them; purge deletes them too. autoremove only clears unused dependencies.' },
      { q: 'Why hold postgresql-16 with apt-mark hold?', o: ['To make it faster', 'So a routine apt upgrade cannot upgrade the database by surprise', 'To remove it later', 'Because databases cannot be upgraded'], a: 1,
        why: 'A held package stays at its version during upgrades. You upgrade it later, on purpose, with a backup and a maintenance window.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> It is patch day for web-01 (Debian). Refresh the package list, see what would be upgraded and how many items there are, keep <code>postgresql-16</code> where it is, apply the rest, and find out which package owns <code>/etc/nginx/nginx.conf</code>.',
      hint: 'update first, then list --upgradable (wc -l counts). Hold before you upgrade. dpkg -S answers "whose file is this?".',
      solution: ['sudo apt update', 'apt list --upgradable', 'apt list --upgradable 2>/dev/null | tail -n +2 | wc -l', 'sudo apt-mark hold postgresql-16', 'sudo apt upgrade', 'dpkg -S /etc/nginx/nginx.conf'].join('\n'),
      lang: 'shell'
    }
  }
});
