/* Linux & Shell track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, hosts and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Moving around and files',
      rows: [
        ['pwd · cd · ls -la', 'Where am I · go somewhere · list everything, hidden files too'],
        ['/ · ~ · . · ..', 'Root · your home · this folder · the parent folder'],
        ['cp -r · mv · rm -r', 'Copy (folders with -r) · rename or move · delete (no undo)'],
        ['mkdir -p a/b/c', 'Make folders and any missing parents'],
        ['cat · less · head · tail -f', 'Print · page through · first lines · follow a growing file'],
        ['* ? [0-9]', 'Globs, expanded by the shell before the command runs; preview with echo']
      ]
    },
    {
      h: 'Streams and text',
      rows: [
        ['> · >> · 2> · 2>&1', 'stdout to a file · append · stderr to a file · stderr where stdout goes'],
        ['cmd1 | cmd2', 'Pipe: stdout of cmd1 becomes stdin of cmd2'],
        ['grep -i -v -c -E', 'Ignore case · invert · count · extended patterns'],
        ['sed \'s/old/new/g\'', 'Replace text in the stream; -i.bak edits the file and keeps a copy'],
        ['awk \'{print $2}\'', 'Work with columns; $3 > 1000 tests a field; END {print s} for totals'],
        ['sort | uniq -c | sort -rn', 'Count equal lines, biggest first']
      ]
    },
    {
      h: 'Users, rights and processes',
      rows: [
        ['rwx = 4 2 1', 'Owner · group · others; 750 = rwxr-x---, 640 = rw-r-----'],
        ['chmod · chown · id', 'Change rights · change owner and group · show a user\'s groups'],
        ['sudo cmd', 'Run one command as root (logged); never chmod 777'],
        ['ps -eo … --sort=-%cpu · top', 'Find busy processes'],
        ['kill PID · kill -9 PID', 'SIGTERM (polite, can clean up) · SIGKILL (forced, last resort)'],
        ['cmd & · jobs · fg · tmux', 'Background · list · bring back · survive a dropped SSH session']
      ]
    },
    {
      h: 'Scripts and automation',
      rows: [
        ['set -euo pipefail', 'Stop on errors, unset variables and failures inside pipes'],
        ['"$var"', 'Always quote variables; ${var:?} refuses an empty value'],
        ['$? · && · ||', 'Last exit code (0 = success) · run on success · run on failure'],
        ['trap \'…\' EXIT', 'Clean up however the script ends; check scripts with shellcheck'],
        ['m h dom mon dow', 'crontab fields; server time (often UTC: JST = UTC+9); bare PATH'],
        ['systemctl enable --now', 'Start a service now and at every boot; daemon-reload after edits']
      ]
    },
    {
      h: 'Servers and incidents',
      rows: [
        ['apt update · apt upgrade', 'Refresh the index · install newer versions (dnf on Red Hat family)'],
        ['df -h · df -i · du -xh', 'Space · inodes · which folder is big'],
        ['lsof +L1 · truncate -s 0', 'Deleted but open files · empty a file in place'],
        ['journalctl -u -b --since -p err', 'Narrow logs by unit, boot, time and priority'],
        ['ssh-keygen -t ed25519', 'Key pair: private stays home, public goes in authorized_keys'],
        ['ProxyJump · known_hosts', 'Reach private hosts via a bastion · check host keys, never skip warnings']
      ]
    }
  ],
  project: {
    title: 'A Server Health Check Script',
    intro: 'Write <code>healthcheck.sh</code>, a small, safe Bash script that an on-call engineer can run on any Linux server, or that cron runs every 15 minutes. It checks disk space, memory, a service and recent errors, prints a clear report and exits with a code that tells monitoring whether all is well.',
    steps: [
      '<b>Start safe.</b> Add the shebang and <code>set -euo pipefail</code>. Read the service name and the disk limit from arguments with defaults: <code>SERVICE="${1:-nginx}"</code>, <code>LIMIT="${2:-80}"</code>.',
      '<b>Disk.</b> Use <code>df -P</code> and <code>awk</code> to print every file system above <code>$LIMIT</code>% used. Do the same for inodes with <code>df -Pi</code>.',
      '<b>Biggest folders.</b> When a file system is over the limit, show the 5 largest folders under it with <code>du -xh --max-depth=1 | sort -h | tail -5</code>.',
      '<b>Service.</b> Check <code>systemctl is-active "$SERVICE"</code>; if it is not active, print the last 20 lines from <code>journalctl -u "$SERVICE" -n 20</code>.',
      '<b>Recent errors.</b> Count error lines in the last hour with <code>journalctl -p err --since "1 hour ago" | wc -l</code>.',
      '<b>Report and exit code.</b> Print one summary line (OK / WARN / CRIT) and exit 0, 1 or 2 so cron or monitoring can act on it.',
      '<b>Schedule it.</b> Add a crontab line that runs it every 15 minutes with a full path and appends to a log with <code>&gt;&gt; … 2&gt;&amp;1</code>.'
    ],
    starter: [
      '#!/usr/bin/env bash',
      '# healthcheck.sh: disk, inodes, one service and recent errors',
      'set -euo pipefail',
      '',
      'SERVICE="${1:-nginx}"',
      'LIMIT="${2:-80}"',
      'status=0          # 0 OK, 1 WARN, 2 CRIT',
      '',
      'echo "== $(hostname) $(date -Is)"',
      '',
      '# disk: print file systems above the limit',
      "df -P | awk -v lim=\"$LIMIT\" 'NR > 1 { gsub(\"%\", \"\", $5); if ($5 + 0 > lim) print $6, $5 \"%\" }'",
      '',
      '# TODO: inodes with df -Pi',
      '# TODO: biggest folders on a full file system',
      '# TODO: systemctl is-active "$SERVICE" (and set status=2 if it is down)',
      '# TODO: error count in the last hour',
      '',
      'echo "status=$status"',
      'exit "$status"'
    ].join('\n'),
    lang: 'shell',
    done: [
      'shellcheck healthcheck.sh reports no warnings.',
      'On a healthy machine it prints OK and exits 0 (check with echo $?).',
      'Filling a test file system above the limit, or stopping the service, gives WARN or CRIT and a non-zero exit code.',
      'It works from cron: the log file gets one block every 15 minutes, with errors included.',
      'Names with spaces and an unset variable do not break it (quotes and set -u).'
    ],
    stretch: [
      'Turn it into a systemd service plus timer (OnCalendar=*:0/15) and read its output with journalctl.',
      'Add a --json option that prints the results for a monitoring system.',
      'Check that the SSH configuration has PasswordAuthentication no and warn if not.'
    ]
  }
};
