/* Linux & Shell track: Advanced (level 'adv'): safe shell scripts, systemd services, cron and the environment, package managers.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * People, companies, hosts, services and figures are fictional examples (PaperKite, service kite-api, host web-01).
 * Terminal and file text sits under `code:` keys so the translator leaves it as it is.
 * Numbers on stage come from fixed data below; a check throws if they drift.
 * Every step paints its full end state, so a jump lands on the same picture as playback.
 * CSS: advanced.css (every class and id starts with lxc-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* a terminal window: title bar + body; termShow() fills the body */
  var term = function (id, x, y, w, h) {
    return I(id, x, y, '<div class="lxc-th"><i></i><i></i><i></i><span id="' + id + 'h"></span></div><div class="lxc-tb" id="' + id + 'b"></div>', { w: w, h: h, cls: 'lxc-term hidden' });
  };
  /* lines: '$ cmd' = command, '# x' = comment, '! x' = error, else output. Shows lines[0..n), the last `rows` of them.
     hi: indexes to mark (amber), ok: indexes to mark (green). */
  var termShow = function (a, id, title, lines, n, rows, hi, ok) {
    /* keep the newest lines that fit: about 46 characters per row, at most 14 rows */
    var from = n, used = 0, out = '';
    rows = Math.min(rows, 14);
    while (from > 0) {
      var r = Math.max(1, Math.ceil(lines[from - 1].length / 46));
      if (used + r > rows) break;
      used += r; from--;
    }
    for (var k = from; k < n; k++) {
      var l = lines[k], c = 'o', t = l;
      if (l.indexOf('$ ') === 0) { c = 'c'; t = l.slice(2); } else if (l.indexOf('# ') === 0) { c = 'cm'; } else if (l.indexOf('! ') === 0) { c = 'er'; t = l.slice(2); }
      out += '<div class="lxc-' + c + ((hi || []).indexOf(k) >= 0 ? ' lxc-hl' : '') + ((ok || []).indexOf(k) >= 0 ? ' lxc-ok' : '') + '">' + (esc(t) || ' ') + '</div>';
    }
    a.show(id);
    a.text(id + 'h', esc(title));
    a.text(id + 'b', out);
  };
  var noteBox = function (id, x, y, w, h) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, h: h, cls: 'lxc-note hidden' }); };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };
  /* show exactly `shown` among `all` (both space-separated or arrays) */
  var paint = function (a, all, shown) {
    var on = [].concat(shown).join(' ').split(' ').filter(Boolean);
    var off = [].concat(all).join(' ').split(' ').filter(function (id) { return id && on.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var S = [];
  /* rows of text on the stage (a script, a unit file, a crontab), each with a badge on the right */
  var rowsHtml = function (p, lines, x, y, w, h) {
    return lines.map(function (l, k) {
      return I(p + k, x, y + k * h, '<code>' + (esc(l) || ' ') + '</code><b class="lxc-badge" id="' + p + k + 'b"></b>', { w: w, h: h - 4, cls: 'lxc-line gray hidden' });
    }).join('');
  };
  /* state per row: '' plain, 'ok', 'bad', 'skip', 'on'; badge text per row */
  var rowsSet = function (a, p, n, state, badge) {
    for (var k = 0; k < n; k++) {
      var st = state[k] || '';
      tone(a, p + k, st === 'ok' ? 'green' : st === 'bad' ? 'red' : st === 'on' ? 'blue' : st === 'warn' ? 'amber' : 'gray');
      if (st === 'skip') a.add(p + k, 'dim'); else a.rm(p + k, 'dim');
      a.text(p + k + 'b', badge && badge[k] !== undefined ? esc(String(badge[k])) : '');
    }
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };

  /* ======================= 1. Writing safe shell scripts ======================= */
  var SC = { code: [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    'SRC="/srv/app/uploads"',
    'DEST="/backup/$(date +%F)"',
    'mkdir -p "$DEST"',
    'for f in "$SRC"/*.csv; do',
    '  gzip -c "$f" > "$DEST/$(basename "$f").gz"',
    'done',
    'count=$(ls "$DEST" | wc -l)',
    'echo "backed up $count files"'
  ] };
  var SC_L = SC.code;
  var SC_FILES = { code: ['Q3 report.csv', 'orders.csv', 'users.csv'] };
  var SC_N = SC_FILES.code.length;
  var SC_WORDS = SC_FILES.code[0].split(' ');
  if (SC_N !== 3 || SC_WORDS.length !== 2 || SC_L.length !== 10) throw new Error('shell-scripts: data');
  var SC_TERM = { code: [
    '$ chmod +x backup.sh', '$ ./backup.sh', 'backed up 3 files', '$ echo $?', '0',
    '# without quotes: gzip -c $f', 'gzip: /srv/app/uploads/Q3: No such file or directory', 'gzip: report.csv: No such file or directory',
    '# with set -e: mkdir fails, script stops', 'mkdir: cannot create directory ‘/backup/2026-12-24’: Permission denied', '$ echo $?', '1',
    '# with set -u: a typo in a name', './backup.sh: line 9: DSET: unbound variable',
    '# with pipefail: ls fails inside the pipe', '$ echo $?', '2'
  ] };
  var scR = function (k) { return 'lxc-sc-r' + k; };
  var scAll = SC_L.map(function (l, k) { return scR(k); }).concat(['lxc-sc-vars', 'lxc-sc-term', 'lxc-sc-note', 'lxc-sc-moral', 'lxc-sc-split']);
  var SC_HTML =
    rowsHtml('lxc-sc-r', SC_L, 408, 14, 372, 27) +
    I('lxc-sc-vars', 408, 290, '<span id="lxc-sc-varst"></span>', { w: 372, cls: 'lxc-vars hidden' }) +
    I('lxc-sc-split', 408, 290, '<div class="lxc-split"><span class="lxc-lbl">$f</span><span class="chip red" id="lxc-sc-w0"></span><span class="chip red" id="lxc-sc-w1"></span><span class="lxc-lbl">"$f"</span><span class="chip green" id="lxc-sc-w2"></span></div>', { w: 372, cls: 'hidden' }) +
    term('lxc-sc-term', 20, 16, 370, 300) +
    noteBox('lxc-sc-note', 20, 328, 760, 58) +
    moral('lxc-sc-moral', 'Quote every variable, check every exit code, start with set -euo pipefail');
  var scT = function (a, n, hi, ok) { termShow(a, 'lxc-sc-term', 'aiko@web-01:~/bin', SC_TERM.code, n, 15, hi, ok); };
  var scPaint = function (a, extra) { paint(a, scAll, SC_L.map(function (l, k) { return scR(k); }).concat('lxc-sc-term', extra || [])); };
  var scVars = function (a, f) {
    a.text('lxc-sc-varst', '<b>SRC</b>=/srv/app/uploads · <b>DEST</b>=/backup/2026-12-24' + (f ? ' · <b>f</b>=' + esc(f) : ''));
  };

  S.push({
    level: 'adv', id: 'shell-scripts', title: 'Writing Safe Shell Scripts', pillar: 'Scripting', file: 'backup.sh',
    tag: 'A script is commands in a file. Make it safe: <b>quote</b> every variable, check <b>exit codes</b>, and start with <b>set -euo pipefail</b> so a failure stops the script instead of hiding.',
    code: SC_L.join('\n'),
    html: SC_HTML,
    steps: [
      { line: [0], say: 'A script is just commands in a file. The first line, the <b>shebang</b>, names the interpreter. chmod +x makes it runnable, and ./backup.sh runs it.', run: function (a) {
        scPaint(a);
        rowsSet(a, 'lxc-sc-r', SC_L.length, { 0: 'on' });
        scT(a, 3, [0, 1], [2]);
      }, wait: 3200 },
      { line: [2, 3], say: '<b>Variables</b>: NAME=value with no spaces around =. $(…) puts a command\'s output in place, so DEST gets today\'s date. Read a value with "$NAME".', run: function (a) {
        scPaint(a, ['lxc-sc-vars']);
        rowsSet(a, 'lxc-sc-r', SC_L.length, { 2: 'on', 3: 'on' });
        scVars(a);
        scT(a, 3, [], [2]);
      }, wait: 3400 },
      { line: [5, 6, 7], say: 'A <b>for</b> loop runs the body once per item. "$SRC"/*.csv expands to ' + SC_N + ' files, so gzip runs ' + SC_N + ' times, once with each name in $f.', run: function (a) {
        scPaint(a, ['lxc-sc-vars']);
        var st = { 5: 'on', 6: 'on', 7: 'on' };
        rowsSet(a, 'lxc-sc-r', SC_L.length, st, { 6: '×' + SC_N });
        scVars(a, SC_FILES.code[SC_N - 1]);
        if (!a.instant) SC_FILES.code.forEach(function (f, k) { a.later(k * 700, function () { scVars(a, f); a.flash(scR(6)); }); });
        scT(a, 3, [], [2]);
      }, wait: 3600 },
      { line: [4, 8, 9], say: 'Every command ends with an <b>exit code</b>: 0 means success, anything else means failure. $? holds the last one, and if, &amp;&amp; and || act on it.', run: function (a) {
        scPaint(a, ['lxc-sc-note']);
        rowsSet(a, 'lxc-sc-r', SC_L.length, { 4: 'ok', 6: 'ok', 8: 'ok', 9: 'ok' }, { 4: 0, 6: 0, 8: 0, 9: 0 });
        scT(a, 5, [3], [4]);
        note(a, 'lxc-sc-note', 'blue', '<code>mkdir -p "$DEST" &amp;&amp; echo ok</code> runs echo only on success · <code>cd /srv || exit 1</code> stops on failure · <code>if grep -q ERROR log; then …; fi</code> branches on the code');
      }, wait: 3800 },
      { line: [6], say: '<b>Quotes matter.</b> Without them the shell splits "Q3 report.csv" at the space into two words, and gzip looks for two files that do not exist.', run: function (a) {
        scPaint(a, ['lxc-sc-split']);
        rowsSet(a, 'lxc-sc-r', SC_L.length, { 6: 'warn' });
        a.text('lxc-sc-w0', esc(SC_WORDS[0]));
        a.text('lxc-sc-w1', esc(SC_WORDS[1]));
        a.text('lxc-sc-w2', esc(SC_FILES.code[0]));
        scT(a, 8, [5], []);
      }, wait: 3600 },
      { line: [1, 4], say: 'By default bash <b>carries on</b> after a failure. <b>set -e</b> stops the script at the first command that fails, so it never zips files into a folder that does not exist.', run: function (a) {
        scPaint(a);
        var st = { 1: 'on', 4: 'bad' };
        [5, 6, 7, 8, 9].forEach(function (k) { st[k] = 'skip'; });
        rowsSet(a, 'lxc-sc-r', SC_L.length, st, { 4: 1 });
        scT(a, 12, [8], [9, 11]);
      }, wait: 3800 },
      { line: [1, 8], say: '<b>set -u</b> treats an unset variable as an error. A typo like $DSET would otherwise become an empty string: rm -rf "$DSET/" would then mean rm -rf "/".', run: function (a) {
        scPaint(a, ['lxc-sc-note']);
        rowsSet(a, 'lxc-sc-r', SC_L.length, { 1: 'on', 8: 'bad', 9: 'skip' });
        scT(a, 14, [12], [13]);
        note(a, 'lxc-sc-note', 'red', 'Also guard deletes: <code>rm -rf "${DEST:?}/old"</code> stops with an error if DEST is empty, instead of deleting from the root.');
      }, wait: 3800 },
      { line: [1, 8], say: 'A pipeline normally returns the code of its <b>last</b> command, so a failing ls followed by a happy wc looks fine. <b>pipefail</b> makes the whole pipe fail.', run: function (a) {
        scPaint(a);
        rowsSet(a, 'lxc-sc-r', SC_L.length, { 1: 'on', 8: 'bad', 9: 'skip' }, { 8: 2 });
        scT(a, 17, [14], [16]);
      }, wait: 3600 },
      { line: [1], say: 'Clean up on the way out with <b>trap</b>: trap \'rm -f "$tmp"\' EXIT runs even when set -e stops the script. Then check the script with <b>shellcheck</b>.', run: function (a) {
        scPaint(a, ['lxc-sc-note']);
        rowsSet(a, 'lxc-sc-r', SC_L.length, { 0: 'ok', 1: 'ok' });
        scT(a, 17);
        note(a, 'lxc-sc-note', 'green', '<b>Checklist:</b> shebang · set -euo pipefail · quote "$vars" · absolute paths · trap for clean-up · clear messages to stderr · exit codes that mean something · run shellcheck.');
      }, wait: 3800 },
      { line: [0, 1, 6], say: 'Treat scripts like code: quote, check every exit code, stop on the first failure.', run: function (a) {
        scPaint(a, ['lxc-sc-moral']);
        rowsSet(a, 'lxc-sc-r', SC_L.length, {});
        scT(a, 17);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. systemd services ======================= */
  var SD = { code: [
    '[Unit]',
    'Description=PaperKite API',
    'After=network-online.target',
    '[Service]',
    'User=kite',
    'ExecStart=/srv/kite-api/bin/server --port 8080',
    'Restart=on-failure',
    'RestartSec=5',
    '[Install]',
    'WantedBy=multi-user.target'
  ] };
  var SD_L = SD.code;
  var SD_RESTART_SEC = 5, SD_BURST = 5, SD_INTERVAL = 10, SD_PID = [2210, 2291];
  if (SD_L[7] !== 'RestartSec=' + SD_RESTART_SEC || SD_L.length !== 10 || SD_PID[1] <= SD_PID[0]) throw new Error('systemd: data');
  var SD_ST = { code: ['inactive', 'activating', 'active', 'failed'] };
  var SD_TERM = { code: [
    '$ sudo systemctl daemon-reload',
    '$ sudo systemctl start kite-api',
    '$ systemctl status kite-api',
    '● kite-api.service - PaperKite API',
    '   Loaded: loaded (…/kite-api.service; disabled)',
    '   Active: active (running) since 10:02:11',
    ' Main PID: 2210 (server)',
    '$ sudo systemctl enable kite-api',
    'Created symlink …/multi-user.target.wants/kite-api.service',
    '# 10:41:07 server crashed: exit code 1',
    '   Active: activating (auto-restart)',
    '   Active: active (running) since 10:41:12',
    ' Main PID: 2291 (server)',
    '$ journalctl -u kite-api -n 3'
  ] };
  var sdR = function (k) { return 'lxc-sd-r' + k; };
  var sdS = function (k) { return 'lxc-sd-s' + k; };
  var SD_POS = [[408, 312], [508, 312], [608, 312], [700, 312]];
  var sdAll = SD_L.map(function (l, k) { return sdR(k); }).concat(SD_ST.code.map(function (s, k) { return sdS(k); }),
    ['lxc-sd-term', 'lxc-sd-note', 'lxc-sd-moral', 'lxc-sd-boot', 'lxc-sd-file', 'lxc-sd-cnt']);
  var SD_HTML =
    I('lxc-sd-file', 408, 10, '<span class="lxc-lbl">/etc/systemd/system/kite-api.service</span>', { cls: 'hidden' }) +
    rowsHtml('lxc-sd-r', SD_L, 408, 30, 372, 25) +
    SD_ST.code.map(function (s, k) { return I(sdS(k), SD_POS[k][0], SD_POS[k][1], esc(s), { w: k === 3 ? 80 : 92, cls: 'lxc-state gray hidden' }); }).join('') +
    I('lxc-sd-boot', 408, 284, '<span id="lxc-sd-boott"></span>', { cls: 'lxc-flag hidden' }) +
    I('lxc-sd-cnt', 640, 284, '<span id="lxc-sd-cntt"></span>', { w: 140, cls: 'lxc-flag hidden', style: 'text-align:right' }) +
    term('lxc-sd-term', 20, 16, 370, 300) +
    noteBox('lxc-sd-note', 20, 328, 380, 58) +
    moral('lxc-sd-moral', 'Describe the service once; systemd starts, restarts and logs it for you');
  var sdT = function (a, n, hi, ok) { termShow(a, 'lxc-sd-term', 'aiko@web-01:~', SD_TERM.code, n, 15, hi, ok); };
  /* rows state, which state is current (-1 none), boot flag on/off, restarts count, extra ids */
  var sdPaint = function (a, rows, cur, boot, restarts, extra) {
    paint(a, sdAll, SD_L.map(function (l, k) { return sdR(k); }).concat('lxc-sd-file', 'lxc-sd-term', cur >= 0 ? SD_ST.code.map(function (s, k) { return sdS(k); }).concat('lxc-sd-boot', 'lxc-sd-cnt') : [], extra || []));
    rowsSet(a, 'lxc-sd-r', SD_L.length, rows);
    SD_ST.code.forEach(function (s, k) {
      tone(a, sdS(k), k !== cur ? 'gray' : k === 2 ? 'green' : k === 3 ? 'red' : 'amber');
      if (k === cur) a.add(sdS(k), 'glow'); else a.rm(sdS(k), 'glow');
    });
    a.text('lxc-sd-boott', boot ? '● enabled: starts at boot' : '○ disabled: not at boot');
    tone(a, 'lxc-sd-boot', boot ? 'green' : 'gray');
    a.text('lxc-sd-cntt', 'restarts: {n}'.replace('{n}', restarts || 0));
  };
  /* note on the right side under the unit file is not needed: the note sits under the terminal */

  S.push({
    level: 'adv', id: 'systemd', title: 'systemd Services', pillar: 'Services', file: 'kite-api.service',
    tag: 'A <b>unit file</b> tells systemd how to run a program as a service: which command, as which user, when to start and what to do when it crashes. <b>start</b> runs it now; <b>enable</b> runs it at every boot.',
    code: SD_L.concat(['', '# $ sudo systemctl daemon-reload', '# $ sudo systemctl enable --now kite-api', '# $ systemctl status kite-api']).join('\n'),
    html: SD_HTML,
    steps: [
      { line: [0, 1, 2], say: 'A server program should start at boot, restart after a crash, run as its own user and keep its logs. <b>systemd</b>, PID 1, does all of that from one small <b>unit file</b>.', run: function (a) {
        sdPaint(a, { 0: 'on', 1: 'on', 2: 'on' }, -1, false, 0);
        sdT(a, 0);
      }, wait: 3400 },
      { line: [3, 4, 5], say: '[Service] says what to run. <b>ExecStart</b> is the command with a full path, and <b>User=kite</b> runs it as a plain user, not as root.', run: function (a) {
        sdPaint(a, { 3: 'on', 4: 'on', 5: 'on' }, -1, false, 0);
        sdT(a, 0);
      }, wait: 3400 },
      { line: [6, 7], say: '<b>Restart=on-failure</b> brings the service back when it crashes, after RestartSec=' + SD_RESTART_SEC + ' seconds. A clean stop is not restarted.', run: function (a) {
        sdPaint(a, { 6: 'on', 7: 'on' }, -1, false, 0);
        sdT(a, 0);
      }, wait: 3200 },
      { line: [8, 9], say: '[Install] says where it hooks in at boot: <b>multi-user.target</b> is the normal running state of a server. It is used only when you enable the unit.', run: function (a) {
        sdPaint(a, { 8: 'on', 9: 'on' }, -1, false, 0);
        sdT(a, 0);
      }, wait: 3200 },
      { line: [11], say: 'After you add or edit a unit file, run <b>daemon-reload</b>. Then <b>start</b>: the service goes from inactive through activating to <b>active (running)</b>.', run: function (a) {
        sdPaint(a, {}, 2, false, 0);
        sdT(a, 2, [0, 1]);
        if (!a.instant) { sdPaint(a, {}, 0, false, 0); a.later(500, function () { sdPaint(a, {}, 1, false, 0); }); a.later(1100, function () { sdPaint(a, {}, 2, false, 0); }); }
      }, wait: 3600 },
      { line: [13], say: '<b>systemctl status</b> answers the first questions: is it running, since when, with which PID, and what did it log last.', run: function (a) {
        sdPaint(a, {}, 2, false, 0);
        sdT(a, 7, [2], [5, 6]);
      }, wait: 3400 },
      { line: [8, 9, 12], say: '<b>start</b> is for now; <b>enable</b> is for every boot. enable makes a link under multi-user.target. Most of the time you want both: enable --now.', run: function (a) {
        sdPaint(a, { 9: 'ok' }, 2, true, 0, ['lxc-sd-note']);
        sdT(a, 9, [7], [8]);
        note(a, 'lxc-sd-note', 'amber', 'A classic mistake: the service was started by hand, never enabled, and does not come back after the next reboot.');
      }, wait: 3800 },
      { line: [6, 7], say: 'At 10:41 the server crashes with exit code 1. Restart=on-failure waits ' + SD_RESTART_SEC + ' seconds in <b>activating (auto-restart)</b>, then starts it again with a new PID.', run: function (a) {
        sdPaint(a, { 6: 'ok', 7: 'ok' }, 2, true, 1);
        sdT(a, 13, [9], [11, 12]);
        if (!a.instant) {
          sdPaint(a, { 6: 'ok', 7: 'ok' }, 1, true, 1);
          a.flash(sdS(2), 'shake');
          a.later(1500, function () { sdPaint(a, { 6: 'ok', 7: 'ok' }, 2, true, 1); });
        }
      }, wait: 3800 },
      { line: [6], say: 'Restarts are limited: by default more than ' + SD_BURST + ' starts in ' + SD_INTERVAL + ' seconds and systemd gives up, leaving it <b>failed</b>. Then read the logs with journalctl -u.', run: function (a) {
        sdPaint(a, { 6: 'warn' }, 3, true, SD_BURST, ['lxc-sd-note']);
        sdT(a, 14, [13]);
        note(a, 'lxc-sd-note', 'red', 'A restart loop hides a real bug. Find out <b>why</b> it exits: journalctl -u kite-api -b shows every start and crash since boot.');
      }, wait: 3800 },
      { line: [5, 6, 9], say: 'Describe the service once, enable it, and let systemd keep it running and logged.', run: function (a) {
        sdPaint(a, {}, 2, true, 1, ['lxc-sd-moral']);
        sdT(a, 14);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. cron & the environment ======================= */
  var CR_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var CR_RUN = [1, 1, 1, 1, 1, 0, 0];               /* 0 2 * * 1-5 */
  var CR_EVERY = 15, CR_PER_DAY = 24 * 60 / CR_EVERY;
  var CR_UTC = 2, CR_JST = (CR_UTC + 9) % 24;
  var CR_PATH_LOGIN = { code: ['/usr/local/sbin', '/usr/local/bin', '/usr/sbin', '/usr/bin', '/sbin', '/bin'] };
  var CR_PATH_CRON = { code: ['/usr/bin', '/bin'] };
  if (CR_RUN.reduce(function (s, v) { return s + v; }, 0) !== 5 || CR_PER_DAY !== 96 || CR_JST !== 11 ||
    CR_PATH_LOGIN.code.length !== 6 || CR_PATH_CRON.code.some(function (p) { return CR_PATH_LOGIN.code.indexOf(p) < 0; })) throw new Error('cron-env: data');
  var CR_F = { code: ['0', '2', '*', '*', '1-5'] };
  var CR_FN = ['minute', 'hour', 'day of month', 'month', 'day of week'];
  var CR_TERM = { code: [
    '$ crontab -e',
    '0 2 * * 1-5 /srv/kite/bin/backup.sh >> /var/log/kite/backup.log 2>&1',
    '*/15 * * * * /srv/kite/bin/health.sh',
    '$ timedatectl | grep "Time zone"',
    '       Time zone: Etc/UTC (UTC, +0000)',
    '$ export APP_ENV=prod',
    '$ bash -c \'echo $APP_ENV\'',
    'prod',
    '# in cron: PATH=/usr/bin:/bin',
    'backup.sh: line 6: aws: command not found',
    '$ which aws',
    '/usr/local/bin/aws',
    '$ env -i /bin/sh -c \'/srv/kite/bin/backup.sh\''
  ] };
  var crAll = ['lxc-cr-fields', 'lxc-cr-week', 'lxc-cr-hour', 'lxc-cr-env1', 'lxc-cr-env2', 'lxc-cr-tz', 'lxc-cr-term', 'lxc-cr-note', 'lxc-cr-moral'];
  var envBox = function (id, x, title, paths, extra) {
    return I(id, x, 150, '<div class="lxc-lbl">' + title + '</div><div class="lxc-path">' + paths.map(function (p) { return '<span>' + esc(p) + '</span>'; }).join('') + '</div>' + (extra || ''), { w: 180, cls: 'lxc-env hidden' });
  };
  var CR_HTML =
    I('lxc-cr-fields', 408, 14, '<div class="lxc-fields">' + CR_F.code.map(function (f, k) {
      return '<span id="lxc-cr-f' + k + '"><code>' + esc(f) + '</code><i>' + CR_FN[k] + '</i></span>';
    }).join('') + '</div>', { w: 372, cls: 'hidden' }) +
    I('lxc-cr-week', 408, 92, '<div class="lxc-week">' + CR_DAYS.map(function (d, k) { return '<span id="lxc-cr-d' + k + '"><i>' + d + '</i><b>02:00</b></span>'; }).join('') + '</div>', { w: 372, cls: 'hidden' }) +
    I('lxc-cr-hour', 408, 92, '<div class="lxc-hourbar">' + [0, 15, 30, 45].map(function (m) { return '<i style="left:' + (m / 60 * 100) + '%"><b>:' + (m < 10 ? '0' + m : m) + '</b></i>'; }).join('') + '</div><div class="lxc-mono" id="lxc-cr-hourt"></div>', { w: 372, cls: 'hidden' }) +
    I('lxc-cr-tz', 408, 172, '<span id="lxc-cr-tzt"></span>', { w: 372, cls: 'lxc-note amber hidden' }) +
    envBox('lxc-cr-env1', 408, 'your login shell', CR_PATH_LOGIN.code, '<div class="lxc-mono">APP_ENV=prod</div>') +
    envBox('lxc-cr-env2', 600, 'cron job', CR_PATH_CRON.code, '<div class="lxc-mono lxc-miss">aws ✗ not found</div>') +
    term('lxc-cr-term', 20, 16, 370, 300) +
    noteBox('lxc-cr-note', 20, 328, 760, 58) +
    moral('lxc-cr-moral', 'cron runs on server time in a bare environment: use full paths and log everything');
  var crT = function (a, n, hi, ok) { termShow(a, 'lxc-cr-term', 'aiko@web-01:~', CR_TERM.code, n, 15, hi, ok); };
  var crWeek = function (a) { CR_RUN.forEach(function (r, k) { tone(a, 'lxc-cr-d' + k, r ? 'green' : 'gray'); if (r) a.rm('lxc-cr-d' + k, 'dim'); else a.add('lxc-cr-d' + k, 'dim'); }); };
  var crFields = function (a, on) { CR_F.code.forEach(function (f, k) { if (on.indexOf(k) >= 0) a.add('lxc-cr-f' + k, 'lxc-hot'); else a.rm('lxc-cr-f' + k, 'lxc-hot'); }); };

  S.push({
    level: 'adv', id: 'cron-env', title: 'cron & the Environment', pillar: 'Automation', file: 'crontab',
    tag: '<b>cron</b> runs commands on a schedule written as five time fields. It runs them in a <b>bare environment</b> on the server\'s clock, which is why "it works in my shell" so often fails in cron.',
    code: [
      '# m  h  dom mon dow  command',
      'PATH=/usr/local/bin:/usr/bin:/bin',
      '0  2  *   *   1-5  /srv/kite/bin/backup.sh \\',
      '    >> /var/log/kite/backup.log 2>&1',
      '*/15 * *  *   *    /srv/kite/bin/health.sh',
      '',
      '# environment: children copy it',
      '# $ export APP_ENV=prod',
      '# $ bash -c \'echo $APP_ENV\'   -> prod',
      '',
      '# systemd timer instead of cron:',
      '# OnCalendar=Mon..Fri 02:00',
      '# Persistent=true'
    ].join('\n'),
    html: CR_HTML,
    steps: [
      { line: [0, 2], say: 'crontab -e opens your list of scheduled jobs. Each line has <b>five time fields</b>, minute, hour, day of month, month and day of week, then the command.', run: function (a) {
        paint(a, crAll, ['lxc-cr-fields', 'lxc-cr-term']);
        crFields(a, []);
        crT(a, 2, [0], [1]);
      }, wait: 3400 },
      { line: [2, 3], say: '<b>0 2 * * 1-5</b> means minute 0 of hour 2, any day, any month, Monday to Friday: ' + CR_RUN.reduce(function (s, v) { return s + v; }, 0) + ' backups a week, none at the weekend.', run: function (a) {
        paint(a, crAll, ['lxc-cr-fields', 'lxc-cr-week', 'lxc-cr-term']);
        crFields(a, [0, 1, 4]);
        crWeek(a);
        crT(a, 2, [1]);
      }, wait: 3600 },
      { line: [4], say: '<b>*/15</b> means every 15 minutes: 4 times an hour, ' + CR_PER_DAY + ' times a day. Good for a health check; too often for heavy jobs.', run: function (a) {
        paint(a, crAll, ['lxc-cr-fields', 'lxc-cr-hour', 'lxc-cr-term']);
        crFields(a, [0]);
        a.text('lxc-cr-hourt', '{n} runs a day'.replace('{n}', CR_PER_DAY));
        crT(a, 3, [2]);
      }, wait: 3400 },
      { line: [2], say: 'cron uses the <b>server\'s clock</b>. Many servers run on UTC, so 02:00 there is ' + CR_JST + ':00 in Tokyo (JST = UTC+9), in the middle of the working day.', run: function (a) {
        paint(a, crAll, ['lxc-cr-fields', 'lxc-cr-week', 'lxc-cr-tz', 'lxc-cr-term']);
        crFields(a, [1]);
        crWeek(a);
        a.text('lxc-cr-tzt', '02:00 UTC = <b>' + CR_JST + ':00 JST</b> · check with timedatectl before you pick an hour');
        crT(a, 5, [3], [4]);
      }, wait: 3800 },
      { line: [6, 7, 8], say: 'Every process has <b>environment variables</b> such as PATH and HOME. <b>export</b> marks a variable to be copied into child processes; a child can never change its parent\'s copy.', run: function (a) {
        paint(a, crAll, ['lxc-cr-env1', 'lxc-cr-term']);
        crT(a, 8, [5, 6], [7]);
      }, wait: 3600 },
      { line: [1], say: 'cron starts jobs with a <b>tiny environment</b>: PATH has only ' + CR_PATH_CRON.code.length + ' folders instead of ' + CR_PATH_LOGIN.code.length + ', and your .bashrc is not read. The aws tool in /usr/local/bin is not found.', run: function (a) {
        paint(a, crAll, ['lxc-cr-env1', 'lxc-cr-env2', 'lxc-cr-term']);
        crT(a, 12, [8, 9], [11]);
      }, wait: 3800 },
      { line: [1, 2, 3], say: 'The fixes: set <b>PATH</b> at the top of the crontab or script, use <b>full paths</b>, and send output to a log with &gt;&gt; file 2&gt;&amp;1, or failures vanish silently.', run: function (a) {
        paint(a, crAll, ['lxc-cr-env1', 'lxc-cr-env2', 'lxc-cr-term', 'lxc-cr-note']);
        crT(a, 12, [9, 10], [11]);
        note(a, 'lxc-cr-note', 'green', 'Test like cron before you trust it: <code>env -i /bin/sh -c \'/srv/kite/bin/backup.sh\'</code> runs the script with an empty environment.');
      }, wait: 3800 },
      { line: [10, 11, 12], say: 'On systemd machines a <b>timer</b> is the modern option: OnCalendar=Mon..Fri 02:00, logs in the journal, and Persistent=true runs a job missed while the server was off.', run: function (a) {
        paint(a, crAll, ['lxc-cr-fields', 'lxc-cr-week', 'lxc-cr-term', 'lxc-cr-note']);
        crFields(a, []);
        crWeek(a);
        crT(a, 13, [12]);
        note(a, 'lxc-cr-note', 'blue', '<code>systemctl list-timers</code> shows when each timer runs next and last ran; <code>journalctl -u backup.service</code> shows its output.');
      }, wait: 3800 },
      { line: [0, 1, 3], say: 'Write the schedule in server time, give the job its own PATH, and keep a log you can read the next morning.', run: function (a) {
        paint(a, crAll, ['lxc-cr-fields', 'lxc-cr-week', 'lxc-cr-term', 'lxc-cr-moral']);
        crFields(a, [0, 1, 4]);
        crWeek(a);
        crT(a, 13);
      }, wait: 3800 }
    ]
  });

  /* ======================= 4. Package managers ======================= */
  /* name, x, y, state: n = new, i = already installed */
  var PK = { code: [['nginx', 560, 120, 'n'], ['nginx-common', 408, 206, 'n'], ['libssl3', 540, 206, 'i'], ['libcrypt1', 668, 206, 'i'], ['libpcre2-8-0', 470, 272, 'i'], ['zlib1g', 610, 272, 'i']] };
  var PK_N = PK.code;
  var PK_EDGE = { code: [['nginx', 'nginx-common'], ['nginx', 'libssl3'], ['nginx', 'libcrypt1'], ['nginx', 'libpcre2-8-0'], ['nginx', 'zlib1g']] };
  var PK_NEW = PK_N.filter(function (p) { return p[3] === 'n'; }).length, PK_HAVE = PK_N.length - PK_NEW;
  var PK_UPG = 12, PK_SEC = 4, PK_HELD = 1;
  var PK_TERM = { code: [
    '$ sudo apt update',
    'Hit:1 http://deb.debian.org/debian stable InRelease',
    'Get:2 http://security.debian.org stable-security InRelease',
    '12 packages can be upgraded.',
    '$ sudo apt install nginx',
    'The following NEW packages will be installed:',
    '  nginx nginx-common',
    'Do you want to continue? [Y/n] y',
    '$ apt list --upgradable | wc -l',
    '12',
    '$ sudo apt-mark hold postgresql-16',
    '$ sudo apt upgrade',
    '$ sudo apt remove nginx      # keeps /etc/nginx',
    '$ sudo apt purge nginx       # config too',
    '$ sudo apt autoremove',
    '$ dpkg -S /etc/nginx/nginx.conf',
    'nginx-common: /etc/nginx/nginx.conf'
  ] };
  var PK_TERM_UPG = +PK_TERM.code[3].split(' ')[0];
  if (PK_TERM_UPG !== PK_UPG || PK_NEW !== 2 || PK_HAVE !== 4 || PK_SEC > PK_UPG || PK_EDGE.code.some(function (e) { return !PK_N.some(function (p) { return p[0] === e[1]; }); })) throw new Error('packages: data');
  var pkId = function (k) { return 'lxc-pk-n' + k; };
  var pkPos = function (name) { var p = PK_N.filter(function (q) { return q[0] === name; })[0]; return p; };
  var pkAll = PK_N.map(function (p, k) { return pkId(k); }).concat(['lxc-pk-repo', 'lxc-pk-idx', 'lxc-pk-term', 'lxc-pk-note', 'lxc-pk-moral', 'lxc-pk-key', 'lxc-pk-sum']);
  var PK_HTML = svg(PK_EDGE.code.map(function (e, k) {
    var f = pkPos(e[0]), t = pkPos(e[1]);
    return wire('lxc-pk-e' + k, 'M ' + (f[1] + 60) + ' ' + (f[2] + 40) + ' L ' + (t[1] + 60) + ' ' + t[2], {});
  }).join('') + wire('lxc-pk-dl', 'M 478 56 L 478 84', {})) +
    I('lxc-pk-repo', 408, 12, '<b>repository</b><small>deb.debian.org · signed</small>', { w: 200, cls: 'lxc-box blue hidden' }) +
    I('lxc-pk-key', 620, 12, '🔑 <span id="lxc-pk-keyt"></span>', { w: 160, cls: 'lxc-box green hidden' }) +
    I('lxc-pk-idx', 408, 84, '<b>local index</b><small id="lxc-pk-idxt"></small>', { w: 140, cls: 'lxc-box gray hidden' }) +
    PK_N.map(function (p, k) { return I(pkId(k), p[1], p[2], '<b>' + esc(p[0]) + '</b><small id="' + pkId(k) + 's"></small>', { w: 120, cls: 'lxc-pkg gray hidden' }); }).join('') +
    I('lxc-pk-sum', 408, 326, '<span id="lxc-pk-sumt"></span>', { w: 372, cls: 'lxc-mono hidden' }) +
    term('lxc-pk-term', 20, 16, 370, 300) +
    noteBox('lxc-pk-note', 20, 328, 760, 58) +
    moral('lxc-pk-moral', 'Refresh the index, read the plan, then install from signed repositories');
  var pkT = function (a, n, hi, ok) { termShow(a, 'lxc-pk-term', 'aiko@web-01:~', PK_TERM.code, n, 15, hi, ok); };
  /* graph: show packages (bool), mark new/installed, edges drawn */
  var pkPaint = function (a, graph, mode, extra) {
    var vis = ['lxc-pk-repo', 'lxc-pk-idx', 'lxc-pk-term'].concat(extra || []);
    if (graph) vis = vis.concat(PK_N.map(function (p, k) { return pkId(k); }));
    paint(a, pkAll, vis);
    PK_EDGE.code.forEach(function (e, k) { if (graph) a.draw('lxc-pk-e' + k); else a.rm('lxc-pk-e' + k, 'drawn'); });
    PK_N.forEach(function (p, k) {
      var t = 'gray', s = '';
      if (mode === 'plan') { t = p[3] === 'n' ? 'amber' : 'gray'; s = p[3] === 'n' ? 'new' : 'installed'; }
      if (mode === 'done') { t = p[3] === 'n' ? 'green' : 'gray'; s = 'installed'; }
      if (mode === 'purge') { t = p[3] === 'n' ? 'red' : 'gray'; s = p[3] === 'n' ? 'removed' : 'installed'; }
      tone(a, pkId(k), t);
      a.text(pkId(k) + 's', s);
    });
    a.text('lxc-pk-idxt', 'updated · {n} upgrades'.replace('{n}', PK_UPG));
  };

  S.push({
    level: 'adv', id: 'packages', title: 'Package Managers', pillar: 'Software', file: 'packages.sh',
    tag: 'A <b>package manager</b> installs software from signed <b>repositories</b>, pulls in the <b>dependencies</b>, tracks every file and upgrades it all later. apt on Debian and Ubuntu, dnf on Red Hat family systems.',
    code: [
      '$ sudo apt update          # refresh index',
      '$ sudo apt install nginx   # + dependencies',
      '$ apt list --upgradable',
      '$ sudo apt-mark hold postgresql-16',
      '$ sudo apt upgrade         # install updates',
      '$ sudo apt remove nginx    # keep config',
      '$ sudo apt purge nginx     # config too',
      '$ sudo apt autoremove      # orphans',
      '$ dpkg -L nginx-common     # its files',
      '$ dpkg -S /etc/nginx/nginx.conf',
      '# Red Hat family: dnf install / upgrade /',
      '#   remove, dnf check-update'
    ].join('\n'),
    html: PK_HTML,
    steps: [
      { line: [0], say: 'Software comes from <b>repositories</b>: servers that publish packages and a signed list of them. <b>apt update</b> downloads that list, the index. It installs nothing.', run: function (a) {
        pkPaint(a, false, '');
        a.draw('lxc-pk-dl');
        pkT(a, 4, [0], [3]);
      }, wait: 3600 },
      { line: [0], say: 'Every index is <b>signed</b>. apt checks the signature with keys you trust and refuses a list that was changed on the way. Add third-party keys only from the vendor\'s own site.', run: function (a) {
        pkPaint(a, false, '', ['lxc-pk-key']);
        a.draw('lxc-pk-dl');
        a.text('lxc-pk-keyt', 'signature OK');
        pkT(a, 4, [1, 2]);
      }, wait: 3600 },
      { line: [1], say: '<b>apt install nginx</b> first works out the <b>dependencies</b>: the libraries nginx needs, and theirs. ' + PK_HAVE + ' are already installed and shared; ' + PK_NEW + ' are new.', run: function (a) {
        pkPaint(a, true, 'plan', ['lxc-pk-key']);
        a.draw('lxc-pk-dl');
        a.text('lxc-pk-keyt', 'signature OK');
        pkT(a, 8, [4], [5, 6]);
      }, wait: 3800 },
      { line: [1], say: 'Read the plan before you press Y: it lists what will be installed, upgraded or <b>removed</b>. Then apt downloads, checks and unpacks each package.', run: function (a) {
        pkPaint(a, true, 'done', ['lxc-pk-key']);
        a.draw('lxc-pk-dl');
        a.text('lxc-pk-keyt', 'signature OK');
        pkT(a, 8, [7]);
      }, wait: 3400 },
      { line: [2, 4], say: '<b>apt upgrade</b> installs newer versions of what you have. ' + PK_UPG + ' are waiting, ' + PK_SEC + ' of them security fixes, so patch on a schedule, not "when there is time".', run: function (a) {
        pkPaint(a, true, 'done', ['lxc-pk-sum']);
        a.draw('lxc-pk-dl');
        a.text('lxc-pk-sumt', '{u} upgradable · {s} security'.replace('{u}', PK_UPG).replace('{s}', PK_SEC));
        pkT(a, 10, [8], [9]);
      }, wait: 3600 },
      { line: [3], say: '<b>Hold</b> a package you must not upgrade by surprise, such as the database. Upgrade it later, on purpose, with a backup and a plan.', run: function (a) {
        pkPaint(a, true, 'done', ['lxc-pk-sum']);
        a.draw('lxc-pk-dl');
        a.text('lxc-pk-sumt', '{u} upgradable · {h} held: postgresql-16'.replace('{u}', PK_UPG).replace('{h}', PK_HELD));
        pkT(a, 12, [10, 11]);
      }, wait: 3400 },
      { line: [5, 6, 7], say: '<b>remove</b> deletes the program but keeps its config in /etc; <b>purge</b> deletes the config too. <b>autoremove</b> clears libraries nothing needs any more.', run: function (a) {
        pkPaint(a, true, 'purge');
        a.draw('lxc-pk-dl');
        pkT(a, 15, [12, 13, 14]);
      }, wait: 3600 },
      { line: [8, 9], say: 'The package database knows every file: <b>dpkg -L</b> lists a package\'s files and <b>dpkg -S</b> tells you which package a file belongs to.', run: function (a) {
        pkPaint(a, true, 'done', ['lxc-pk-note']);
        a.draw('lxc-pk-dl');
        pkT(a, 17, [15], [16]);
        note(a, 'lxc-pk-note', 'blue', 'Do not copy programs into /usr/bin by hand or mix in curl | sh installers: the package manager cannot track, upgrade or remove what it did not install.');
      }, wait: 3800 },
      { line: [10, 11], say: 'Red Hat, Rocky and Fedora use <b>dnf</b> with the same ideas: dnf install, dnf upgrade, dnf remove, and dnf check-update to see what is waiting.', run: function (a) {
        pkPaint(a, true, 'done', ['lxc-pk-note']);
        a.draw('lxc-pk-dl');
        pkT(a, 17);
        note(a, 'lxc-pk-note', 'gray', 'apt update + apt upgrade ≈ dnf upgrade · apt install ≈ dnf install · apt remove ≈ dnf remove · dpkg -S ≈ rpm -qf');
      }, wait: 3600 },
      { line: [0, 1, 4], say: 'Refresh the index, read the plan, install from signed repositories, and patch on a schedule.', run: function (a) {
        pkPaint(a, true, 'done', ['lxc-pk-moral']);
        a.draw('lxc-pk-dl');
        pkT(a, 17);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'shell-scripts': {
      facts: [['#!/usr/bin/env bash', 'Shebang: run this file with bash, found on PATH'],
        ['set -e / -u / -o pipefail', 'Stop on failure / on unset variables / on failure anywhere in a pipe'],
        ['"$var"', 'Always quote: keeps spaces and stars inside one word'],
        ['$? · exit N', 'Last exit code · end the script with code N (0 = success)'],
        ['trap … EXIT', 'Run clean-up when the script ends, however it ends'],
        ['shellcheck', 'Linter that finds quoting bugs and other traps']],
      pitfalls: ['set -e does not trigger inside if conditions or for commands joined with && and ||; it is a safety net, not error handling.',
        'for f in $(ls) breaks on names with spaces; loop over a glob instead: for f in *.csv.',
        'A script with Windows line endings (CRLF) fails with "bad interpreter"; convert it with dos2unix.'],
      uses: ['Nightly backup and clean-up jobs.', 'Deploy and health-check scripts run by CI or cron.'],
      interview: [{ q: 'What does set -euo pipefail do?', a: '-e exits when a command fails, -u treats unset variables as errors, and -o pipefail makes a pipeline fail when any command in it fails, not only the last one.' },
        { q: 'Why quote "$f"?', a: 'Without quotes the shell splits the value on spaces and expands globs, so a file called "Q3 report.csv" becomes two arguments.' }]
    },
    'systemd': {
      facts: [['Unit file', 'INI-style file in /etc/systemd/system describing a service'],
        ['daemon-reload', 'Make systemd reread unit files after a change'],
        ['start / stop / restart / reload', 'Act now'],
        ['enable / disable', 'Start (or not) at boot; enable --now does both'],
        ['Restart=on-failure', 'Restart after a crash or non-zero exit, after RestartSec'],
        ['StartLimitBurst / IntervalSec', 'Give up after too many starts (default 5 in 10 s)']],
      pitfalls: ['Editing the unit file without daemon-reload: systemd keeps running the old version.',
        'Starting a service with a & in ExecStart or a script that forks: use Type=simple and run the program in the foreground.',
        'Relying on your login shell\'s PATH and variables: set Environment= or EnvironmentFile= in the unit.'],
      uses: ['Running an internal API so it survives crashes and reboots.', 'Replacing nohup and screen sessions that someone started by hand years ago.'],
      interview: [{ q: 'What is the difference between systemctl start and enable?', a: 'start runs the service now. enable links it into a target so it starts at boot. Neither implies the other; enable --now does both.' },
        { q: 'A service keeps restarting. Where do you look?', a: 'systemctl status for the state and last exit code, then journalctl -u <unit> -b for the logs around each crash; check the limit settings and fix the cause, not the restart count.' }]
    },
    'cron-env': {
      facts: [['m h dom mon dow', 'Minute 0-59 · hour 0-23 · day 1-31 · month 1-12 · weekday 0-7 (0 and 7 = Sunday)'],
        ['*/15 · 1-5 · 1,15', 'Every 15 · a range · a list'],
        ['crontab -e / -l', 'Edit / list your jobs; system jobs live in /etc/cron.d'],
        ['export VAR', 'Copy a variable into child processes'],
        ['cron PATH', 'Very short, often /usr/bin:/bin; no .bashrc'],
        ['systemd timer', 'OnCalendar= schedule, journal logs, Persistent=true catches up']],
      pitfalls: ['% has a special meaning in a crontab line (newline); escape it as \\% in date +%F.',
        'Two runs can overlap when a job takes longer than its interval; use flock -n to skip a run when one is still going.',
        'Daylight saving time can skip or repeat a run in zones that use it (Japan does not).'],
      uses: ['Nightly backups and log clean-up.', 'A health check every 15 minutes that alerts the on-call engineer.'],
      interview: [{ q: 'A script works when you run it but fails from cron. What do you check?', a: 'The environment: PATH and variables differ, the working directory is home, there is no terminal. Use full paths, set PATH, log output with >> file 2>&1, and test with env -i.' },
        { q: 'When would you use a systemd timer instead of cron?', a: 'When you want logs in the journal, dependencies on other units, resource limits, or Persistent=true to run jobs missed while the machine was off.' }]
    },
    'packages': {
      facts: [['apt update', 'Download the package index; installs nothing'],
        ['apt upgrade / full-upgrade', 'Install newer versions / also allow removals to resolve changes'],
        ['apt remove / purge', 'Remove program / and its config'],
        ['apt-mark hold', 'Freeze a package at its version'],
        ['dpkg -L / -S', 'Files of a package / package that owns a file'],
        ['dnf', 'The Red Hat family equivalent (install, upgrade, remove, check-update)']],
      pitfalls: ['apt upgrade on a production server at a random time can restart services; plan a window and read the list.',
        'Adding random third-party repositories gives their owners root on your machine at the next upgrade.',
        'Mixing pip install as root, curl | sh scripts and packages leaves files no tool can upgrade or remove.'],
      uses: ['Monthly patch day with apt list --upgradable and a change ticket.', 'Building identical servers from a list of packages in configuration management.'],
      interview: [{ q: 'What is the difference between apt update and apt upgrade?', a: 'update refreshes the list of available versions from the repositories; upgrade installs the newer versions of packages you already have.' },
        { q: 'How do you find out which package a file came from?', a: 'dpkg -S /path/to/file on Debian or Ubuntu, rpm -qf /path/to/file on the Red Hat family.' }]
    }
  });
})();
