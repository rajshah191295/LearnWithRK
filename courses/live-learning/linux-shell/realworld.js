/* Linux & Shell track: Real world (level 'pro'): a full-disk incident, reading logs with journalctl, SSH keys and safe remote work.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * People, companies, hosts, addresses and figures are fictional examples (PaperKite, on-call engineer aiko, web-01,
 * bastion.paperkite.example, documentation addresses 203.0.113.0/24). Key fingerprints are shortened fakes.
 * Terminal text sits under `code:` keys so the translator leaves it as it is.
 * Numbers on stage come from fixed data below; a check throws if they drift.
 * Every step paints its full end state, so a jump lands on the same picture as playback.
 * CSS: realworld.css (every class and id starts with lxd-). */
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
    return I(id, x, y, '<div class="lxd-th"><i></i><i></i><i></i><span id="' + id + 'h"></span></div><div class="lxd-tb" id="' + id + 'b"></div>', { w: w, h: h, cls: 'lxd-term hidden' });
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
      out += '<div class="lxd-' + c + ((hi || []).indexOf(k) >= 0 ? ' lxd-hl' : '') + ((ok || []).indexOf(k) >= 0 ? ' lxd-ok' : '') + '">' + (esc(t) || ' ') + '</div>';
    }
    a.show(id);
    a.text(id + 'h', esc(title));
    a.text(id + 'b', out);
  };
  var noteBox = function (id, x, y, w, h) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, h: h, cls: 'lxd-note hidden' }); };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };
  /* show exactly `shown` among `all` (both space-separated or arrays) */
  var paint = function (a, all, shown) {
    var on = [].concat(shown).join(' ').split(' ').filter(Boolean);
    var off = [].concat(all).join(' ').split(' ').filter(function (id) { return id && on.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var S = [];
  var r1 = function (v) { return Math.round(v * 10) / 10; };

  /* ======================= 1. Incident: the disk is full ======================= */
  var DF_SIZE = 50;
  /* du levels: path, [name, GB] children */
  var DU = { code: [
    ['/', [['var', 38.4], ['usr', 6.1], ['home', 3.2], ['opt', 1.5], ['boot+etc', 0.8]]],
    ['/var', [['log', 35.2], ['lib', 2.6], ['cache', 0.6]]],
    ['/var/log', [['kite', 33.9], ['nginx', 0.9], ['journal', 0.4]]],
    ['/var/log/kite', [['app.log', 31.6], ['app.log.1', 2.3]]]
  ] };
  var DU_L = DU.code;
  var duSum = function (lv) { return r1(DU_L[lv][1].reduce(function (s, c) { return s + c[1]; }, 0)); };
  var DF_FREED = DU_L[3][1][0][1];
  var DF_AFTER = r1(DF_SIZE - DF_FREED);
  var DF_PCT = Math.round(100 * DF_AFTER / DF_SIZE);
  var DF_HOURS = 10, DF_RATE = r1(DF_FREED / DF_HOURS);
  var DF_BYTES = Math.round(DF_FREED * Math.pow(1024, 3));
  if (duSum(0) !== DF_SIZE || duSum(1) !== DU_L[0][1][0][1] || duSum(2) !== DU_L[1][1][0][1] || duSum(3) !== DU_L[2][1][0][1] ||
    DF_AFTER !== 18.4 || DF_PCT !== 37 || DF_RATE !== 3.2 || DF_BYTES !== 33930241638) throw new Error('disk-full: data');
  var DF_TERM = { code: [
    '# 03:10 ALERT web-01: disk / at 100%',
    '! kite-api: write failed: No space left on device',
    '$ df -h /',
    'Filesystem  Size  Used Avail Use% Mounted on',
    '/dev/vda1    50G   50G     0 100% /',
    '$ sudo du -xh --max-depth=1 / | sort -h | tail -3',
    '6.1G /usr', '39G  /var', '50G  /',
    '$ sudo du -xh --max-depth=1 /var/log | sort -h | tail -2',
    '34G  /var/log/kite', '36G  /var/log',
    '$ tail -n 2 /var/log/kite/app.log',
    'DEBUG cache probe key=sess:91 hit=false',
    'DEBUG cache probe key=sess:92 hit=false',
    '$ sudo rm /var/log/kite/app.log',
    '$ df -h /   # still 100%!',
    '$ sudo lsof +L1',
    'server 2291 kite 3w REG 33930241638 0 /var/log/kite/app.log (deleted)',
    '$ sudo systemctl restart kite-api',
    '$ df -h /',
    '/dev/vda1    50G   19G   32G  37% /',
    '$ df -i /',
    '/dev/vda1   3.2M  412K  2.8M  13% /'
  ] };
  if (DF_TERM.code[18].indexOf(String(DF_BYTES)) < 0 || DF_TERM.code[21].indexOf(DF_PCT + '%') < 0) throw new Error('disk-full: term');
  var dfR = function (k) { return 'lxd-df-r' + k; };
  var dfAll = [0, 1, 2, 3, 4].map(dfR).concat(['lxd-df-disk', 'lxd-df-path', 'lxd-df-tl', 'lxd-df-term', 'lxd-df-note', 'lxd-df-moral', 'lxd-df-ghost']);
  var DF_HTML =
    I('lxd-df-disk', 408, 12, '<div class="lxd-dhd"><b>/dev/vda1 · /</b><span id="lxd-df-dpct"></span></div><div class="lxd-bar"><i id="lxd-df-dbar"></i></div><small id="lxd-df-dtxt"></small>', { w: 372, cls: 'lxd-card red hidden' }) +
    I('lxd-df-path', 408, 100, '<span class="lxd-lbl">du -xh</span> <code id="lxd-df-patht"></code>', { w: 372, cls: 'hidden' }) +
    [0, 1, 2, 3, 4].map(function (k) {
      return I(dfR(k), 408, 124 + k * 34, '<b id="' + dfR(k) + 'n"></b><span class="lxd-bar"><i id="' + dfR(k) + 'b"></i></span><code id="' + dfR(k) + 'v"></code>', { w: 372, h: 28, cls: 'lxd-du gray hidden' });
    }).join('') +
    I('lxd-df-ghost', 408, 300, '<span id="lxd-df-ghostt"></span>', { w: 372, cls: 'lxd-note red hidden' }) +
    I('lxd-df-tl', 408, 124, '<div class="lxd-tl" id="lxd-df-tlt"></div>', { w: 372, cls: 'hidden' }) +
    term('lxd-df-term', 20, 16, 370, 300) +
    noteBox('lxd-df-note', 20, 328, 760, 58) +
    moral('lxd-df-moral', 'Measure with df and du, free space safely, then fix the cause and the alert');
  var dfT = function (a, n, hi, ok) { termShow(a, 'lxd-df-term', 'aiko@web-01:~', DF_TERM.code, n, 15, hi, ok); };
  var dfDisk = function (a, used) {
    var p = Math.round(100 * used / DF_SIZE);
    a.css('lxd-df-dbar', 'width', p + '%');
    a.text('lxd-df-dpct', p + '%');
    a.text('lxd-df-dtxt', '{u} GB used of {s} GB'.replace('{u}', used).replace('{s}', DF_SIZE));
    tone(a, 'lxd-df-disk', p >= 90 ? 'red' : p >= 80 ? 'amber' : 'green');
  };
  /* show du level lv with row `hot` marked */
  var dfLevel = function (a, lv, hot) {
    var kids = DU_L[lv][1], max = kids[0][1];
    a.text('lxd-df-patht', esc(DU_L[lv][0]));
    [0, 1, 2, 3, 4].forEach(function (k) {
      var c = kids[k];
      if (!c) { a.hide(dfR(k)); return; }
      a.show(dfR(k));
      a.text(dfR(k) + 'n', esc(c[0]));
      a.text(dfR(k) + 'v', c[1] + 'G');
      a.css(dfR(k) + 'b', 'width', Math.round(100 * c[1] / max) + '%');
      tone(a, dfR(k), k === hot ? 'red' : 'gray');
    });
  };
  var DF_TL = { code: [['03:10', 'alert: / at 100%'], ['03:18', 'cause: app.log 31.6G'], ['03:24', 'restart frees space: 37%'], ['03:30', 'debug logging off'], ['+1 day', 'logrotate + 80% alert']] };
  var DF_TLN = ['alert: disk at 100%', 'found: debug log of 31.6 GB', 'space back: 37% used', 'cause fixed: debug off', 'prevention: logrotate, 80% alert'];
  var dfTimeline = function (a) {
    a.text('lxd-df-tlt', DF_TL.code.map(function (t, k) { return '<div><code>' + esc(t[0]) + '</code><span>' + DF_TLN[k] + '</span></div>'; }).join(''));
  };
  var dfBase = function (a, extra) { paint(a, dfAll, ['lxd-df-disk', 'lxd-df-term'].concat(extra || [])); };

  S.push({
    level: 'pro', id: 'disk-full', title: 'Incident: The Disk Is Full', pillar: 'Incident', file: 'disk-full.sh',
    tag: 'At 03:10 web-01 runs out of disk and the API starts failing. Find the space with <b>df</b> and <b>du</b>, free it <b>safely</b> (deleting an open file frees nothing), then fix the cause so it does not come back.',
    code: [
      '# 1. how full, which file system?',
      '$ df -h /',
      '# 2. where is the space? stay on / (-x)',
      '$ sudo du -xh --max-depth=1 / | sort -h',
      '$ sudo du -xh --max-depth=1 /var/log \\',
      '    | sort -h',
      '# 3. what is it? read before you delete',
      '$ tail -n 2 /var/log/kite/app.log',
      '# 4. deleted but still open?',
      '$ sudo lsof +L1',
      '# 5. free it: empty the file in place,',
      '#    or restart the process holding it',
      '$ sudo truncate -s 0 /var/log/kite/app.log',
      '$ df -h / ; df -i /',
      '# 6. stop it coming back: logrotate,',
      '#    debug off, alert at 80%'
    ].join('\n'),
    html: DF_HTML,
    steps: [
      { line: [0, 1], say: '03:10, the pager goes off: kite-api fails with <b>No space left on device</b>. First, measure: <b>df -h</b> shows the root file system at ' + DF_SIZE + ' GB of ' + DF_SIZE + ' GB.', run: function (a) {
        dfBase(a);
        dfDisk(a, DF_SIZE);
        dfT(a, 5, [2], [4]);
      }, wait: 3600 },
      { line: [2, 3], say: 'Now find <b>where</b>. du -x adds up each folder without crossing into other disks, and sort -h puts the biggest last. /var holds ' + DU_L[0][1][0][1] + ' GB of the ' + DF_SIZE + ' GB on the disk.', run: function (a) {
        dfBase(a, ['lxd-df-path']);
        dfDisk(a, DF_SIZE);
        dfLevel(a, 0, 0);
        dfT(a, 9, [5], [7]);
      }, wait: 3600 },
      { line: [4, 5], say: 'Drill down one level at a time: /var → /var/log (' + DU_L[1][1][0][1] + ' GB) → /var/log/kite (' + DU_L[2][1][0][1] + ' GB). One app\'s logs fill most of the disk.', run: function (a) {
        dfBase(a, ['lxd-df-path']);
        dfDisk(a, DF_SIZE);
        if (a.instant) { dfLevel(a, 2, 0); } else { dfLevel(a, 1, 0); a.later(1200, function () { dfLevel(a, 2, 0); }); }
        dfT(a, 12, [9], [10]);
      }, wait: 3800 },
      { line: [6, 7], say: 'Inside: app.log is <b>' + DF_FREED + ' GB</b>. Read it before deleting: the same DEBUG line, again and again. Debug logging was left on after yesterday\'s 17:00 deploy: about ' + DF_RATE + ' GB an hour.', run: function (a) {
        dfBase(a, ['lxd-df-path']);
        dfDisk(a, DF_SIZE);
        dfLevel(a, 3, 0);
        dfT(a, 15, [12], [13, 14]);
      }, wait: 3800 },
      { line: [8, 9], say: 'The tempting fix: rm app.log. But df still says 100%. The running server still has the file <b>open</b>, so its space is only freed when the last process closes it.', run: function (a) {
        dfBase(a, ['lxd-df-path', 'lxd-df-ghost']);
        dfDisk(a, DF_SIZE);
        dfLevel(a, 3, 0);
        a.hide(dfR(0));
        a.text('lxd-df-ghostt', 'app.log: name deleted, <b>' + DF_FREED + ' GB</b> still held open by PID 2291');
        dfT(a, 19, [15, 16, 17], [18]);
      }, wait: 3800 },
      { line: [10, 11, 12], say: '<b>lsof +L1</b> lists files that are deleted but still open. Restarting kite-api closes it and the space comes back: ' + DF_PCT + '% used. Next time, empty the file in place with truncate instead of rm.', run: function (a) {
        dfBase(a, ['lxd-df-path']);
        dfDisk(a, DF_AFTER);
        dfLevel(a, 3, -1);
        a.hide(dfR(0));
        dfT(a, 22, [19, 20], [21]);
      }, wait: 3800 },
      { line: [13], say: 'Also check <b>inodes</b> with df -i. A disk can be "full" with space left when millions of tiny files use up every inode. Here it is ' + '13% used, so it is fine.', run: function (a) {
        dfBase(a, ['lxd-df-note']);
        dfDisk(a, DF_AFTER);
        dfT(a, 24, [22], [23]);
        note(a, 'lxd-df-note', 'blue', 'Quick wins when a disk is full: old rotated logs (*.gz), package cache (<code>apt clean</code>), the journal (<code>journalctl --vacuum-size=500M</code>), old Docker images. Never delete random files under /var/lib.');
      }, wait: 3800 },
      { line: [14, 15], say: 'Space is back, but the cause is not fixed. Turn debug logging off, add <b>logrotate</b> for app.log (daily, keep 7, compress, max size), and alert at <b>80%</b>, not 100%.', run: function (a) {
        dfBase(a, ['lxd-df-tl']);
        dfDisk(a, DF_AFTER);
        dfTimeline(a);
        dfT(a, 24);
      }, wait: 3800 },
      { line: [0, 14], say: 'Write a short, blameless timeline: what you saw, what you did and when, and the changes that stop it happening again.', run: function (a) {
        dfBase(a, ['lxd-df-tl', 'lxd-df-note']);
        dfDisk(a, DF_AFTER);
        dfTimeline(a);
        dfT(a, 24);
        note(a, 'lxd-df-note', 'green', 'A disk growing at ' + DF_RATE + ' GB an hour gives ' + Math.floor((DF_SIZE * 0.2) / DF_RATE) + ' hours\' warning between 80% and 100%: enough time to act in working hours instead of at 03:10.');
      }, wait: 3800 },
      { line: [1, 3, 9, 12], say: 'Measure, find the biggest folder, read before you delete, free space in a way that really frees it, then fix the cause.', run: function (a) {
        dfBase(a, ['lxd-df-tl', 'lxd-df-moral']);
        dfDisk(a, DF_AFTER);
        dfTimeline(a);
        dfT(a, 24);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Reading logs with journalctl ======================= */
  /* filter step: label (code), lines left */
  var JC = { code: [['journalctl', 184302], ['-u kite-api', 9412], ['-b', 6120], ['--since/--until', 1206], ['-p err', 23]] };
  var JC_F = JC.code;
  var JC_CRASH = { code: ['10:41:07', '10:43:12', '10:45:30', '10:47:41', '10:49:55'] };
  var JC_FROM = 10 * 60 + 30, JC_TO = 10 * 60 + 50;
  var jcMin = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1] + +p[2] / 60; };
  if (JC_F.some(function (f, k) { return k && f[1] >= JC_F[k - 1][1]; }) || JC_CRASH.code.length !== 5 ||
    JC_CRASH.code.some(function (t) { return jcMin(t) < JC_FROM || jcMin(t) > JC_TO; }) || JC_F[4][1] !== 23) throw new Error('journalctl: data');
  var JC_TERM = { code: [
    '$ journalctl | wc -l', '184302',
    '$ journalctl -u kite-api | wc -l', '9412',
    '$ journalctl -u kite-api -b | wc -l', '6120',
    '$ journalctl -u kite-api -b --since 10:30 --until 10:50 | wc -l', '1206',
    '$ journalctl -u kite-api -b --since 10:30 --until 10:50 -p err',
    '10:41:05 server: pool: timeout after 5000 ms',
    '10:41:07 systemd: kite-api.service: Main process exited, status=1/FAILURE',
    '$ journalctl -u kite-api -u postgresql --since 10:40 -o short-iso',
    '… postgresql: FATAL: sorry, too many clients already',
    '$ journalctl -u kite-api -f',
    '$ journalctl --disk-usage',
    'Archived and active journals take up 1.9G in the file system.',
    '$ sudo journalctl --vacuum-size=1G'
  ] };
  var jcS = function (k) { return 'lxd-jc-s' + k; };
  var jcAll = JC_F.map(function (f, k) { return jcS(k); }).concat(['lxd-jc-tl', 'lxd-jc-term', 'lxd-jc-note', 'lxd-jc-moral', 'lxd-jc-store']);
  var JC_HTML =
    JC_F.map(function (f, k) {
      return I(jcS(k), 408, 12 + k * 40, '<code>' + esc(f[0]) + '</code><span class="lxd-bar"><i id="' + jcS(k) + 'b"></i></span><b id="' + jcS(k) + 'n"></b>', { w: 372, h: 34, cls: 'lxd-du gray hidden' });
    }).join('') +
    I('lxd-jc-tl', 408, 218, '<div class="lxd-lbl">kite-api · 10:30 → 10:50</div><div class="lxd-axis">' + JC_CRASH.code.map(function (t, k) {
      return '<i id="lxd-jc-c' + k + '" style="left:' + (100 * (jcMin(t) - JC_FROM) / (JC_TO - JC_FROM)).toFixed(1) + '%"></i>';
    }).join('') + '<span class="lxd-pg" id="lxd-jc-pg"></span></div><div class="lxd-axl"><span>10:30</span><span>10:40</span><span>10:50</span></div>', { w: 372, cls: 'hidden' }) +
    I('lxd-jc-store', 408, 218, '<span id="lxd-jc-storet"></span>', { w: 372, cls: 'lxd-note blue hidden' }) +
    term('lxd-jc-term', 20, 16, 370, 300) +
    noteBox('lxd-jc-note', 20, 328, 760, 58) +
    moral('lxd-jc-moral', 'Narrow by unit, boot, time and priority until the story fits on one screen');
  var jcT = function (a, n, hi, ok) { termShow(a, 'lxd-jc-term', 'aiko@web-01:~', JC_TERM.code, n, 15, hi, ok); };
  /* funnel up to filter k */
  var jcFunnel = function (a, upto, extra) {
    paint(a, jcAll, JC_F.slice(0, upto + 1).map(function (f, k) { return jcS(k); }).concat('lxd-jc-term', extra || []));
    JC_F.forEach(function (f, k) {
      a.css(jcS(k) + 'b', 'width', Math.max(1.5, 100 * Math.log(f[1]) / Math.log(JC_F[0][1])).toFixed(1) + '%');
      a.text(jcS(k) + 'n', comma(f[1]));
      tone(a, jcS(k), k === upto ? 'green' : 'gray');
    });
  };
  var jcCrash = function (a, on) { JC_CRASH.code.forEach(function (t, k) { tone(a, 'lxd-jc-c' + k, on ? 'red' : 'gray'); }); };

  S.push({
    level: 'pro', id: 'journalctl', title: 'Reading Logs with journalctl', pillar: 'Logs', file: 'logs.sh',
    tag: 'systemd collects every service\'s logs in the <b>journal</b>. During an incident, <b>journalctl</b> narrows ' + comma(JC_F[0][1]) + ' lines down to the ' + JC_F[4][1] + ' that matter: by unit, by boot, by time and by priority.',
    code: [
      '$ journalctl                     # everything',
      '$ journalctl -u kite-api         # one unit',
      '$ journalctl -u kite-api -b      # this boot',
      '$ journalctl -u kite-api -b \\',
      '    --since 10:30 --until 10:50',
      '$ journalctl -u kite-api -p err  # errors',
      '$ journalctl -u kite-api \\',
      '    -u postgresql --since 10:40  # merged',
      '$ journalctl -u kite-api -f      # follow',
      '$ journalctl -o json | jq …      # for tools',
      '$ journalctl --disk-usage',
      '$ sudo journalctl --vacuum-size=1G'
    ].join('\n'),
    html: JC_HTML,
    steps: [
      { line: [0], say: 'The journal holds the logs of every service and the kernel: ' + comma(JC_F[0][1]) + ' lines on web-01. Reading them all is hopeless, so narrow down step by step.', run: function (a) {
        jcFunnel(a, 0);
        jcT(a, 2, [0], [1]);
      }, wait: 3400 },
      { line: [1], say: '<b>-u</b> keeps one unit. kite-api\'s own lines: ' + comma(JC_F[1][1]) + '. You can give -u more than once to see services side by side.', run: function (a) {
        jcFunnel(a, 1);
        jcT(a, 4, [2], [3]);
      }, wait: 3200 },
      { line: [2], say: '<b>-b</b> keeps the current boot; -b -1 shows the boot before, which is what you want after a crash and reboot. Since this boot: ' + comma(JC_F[2][1]) + ' lines.', run: function (a) {
        jcFunnel(a, 2);
        jcT(a, 6, [4], [5]);
      }, wait: 3400 },
      { line: [3, 4], say: 'Users reported errors from 10:30 to 10:50. <b>--since</b> and <b>--until</b> cut the window: ' + comma(JC_F[3][1]) + ' lines left.', run: function (a) {
        jcFunnel(a, 3);
        jcT(a, 8, [6], [7]);
      }, wait: 3400 },
      { line: [5], say: '<b>-p err</b> keeps priority "error" and worse: just ' + JC_F[4][1] + ' lines. Each crash is a pool timeout, then systemd noting the exit and restarting.', run: function (a) {
        jcFunnel(a, 4);
        jcT(a, 11, [8], [9, 10]);
      }, wait: 3600 },
      { line: [5], say: 'Put the crashes on a timeline: <b>' + JC_CRASH.code.length + ' restarts</b> in 20 minutes, about every two. A steady rhythm like this points to a resource running out, not random bad luck.', run: function (a) {
        jcFunnel(a, 4, ['lxd-jc-tl']);
        jcCrash(a, true);
        a.text('lxd-jc-pg', '');
        jcT(a, 11, [], [10]);
      }, wait: 3800 },
      { line: [6, 7], say: 'Merge two units by time: right before each crash postgresql says <b>too many clients</b>. The API leaks database connections; the restarts only hide it for two minutes.', run: function (a) {
        jcFunnel(a, 4, ['lxd-jc-tl']);
        jcCrash(a, true);
        a.text('lxd-jc-pg', 'postgresql: too many clients');
        jcT(a, 13, [11], [12]);
      }, wait: 3800 },
      { line: [8, 9], say: '<b>-f</b> follows new lines live while you deploy the fix. <b>-o short-iso</b> prints full timestamps for the incident report, and <b>-o json</b> feeds tools such as jq.', run: function (a) {
        jcFunnel(a, 4, ['lxd-jc-tl']);
        jcCrash(a, false);
        a.text('lxd-jc-pg', 'fix deployed 10:58 · no restarts since');
        jcT(a, 14, [13]);
      }, wait: 3600 },
      { line: [10, 11], say: 'The journal is <b>persistent</b> only if /var/log/journal exists; otherwise it lives in /run and is lost at reboot. Cap its size so it never fills the disk.', run: function (a) {
        jcFunnel(a, 4, ['lxd-jc-store', 'lxd-jc-note']);
        a.text('lxd-jc-storet', '<b>1.9G</b> on disk · vacuum to 1G now · set <code>SystemMaxUse=1G</code> in /etc/systemd/journald.conf for the future');
        jcT(a, 17, [14, 16], [15]);
        note(a, 'lxd-jc-note', 'amber', 'Reading the journal needs root or membership of the <b>systemd-journal</b> (or adm) group. Logs can contain personal data: share filtered extracts, not whole dumps.');
      }, wait: 3800 },
      { line: [1, 2, 3, 5], say: 'Unit, boot, time window, priority: four filters turn a wall of text into a story you can explain.', run: function (a) {
        jcFunnel(a, 4, ['lxd-jc-tl', 'lxd-jc-moral']);
        jcCrash(a, true);
        a.text('lxd-jc-pg', 'postgresql: too many clients');
        jcT(a, 17);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. SSH keys & safe remote work ======================= */
  var SK = { code: [['lap', 'aiko-laptop', 'your machine', 408, 30], ['bas', 'bastion', 'bastion.paperkite.example', 600, 30], ['web', 'web-01', '10.0.2.15 · private', 600, 190]] };
  var SK_N = SK.code;
  var SK_PERM = { dir: '700', key: '600', auth: '600' };
  if (SK_N.length !== 3 || SK_PERM.dir !== '700' || SK_PERM.key !== '600') throw new Error('ssh-keys: data');
  var SK_TERM = { code: [
    '$ ssh-keygen -t ed25519 -C "aiko@laptop"',
    'Enter passphrase (empty for no passphrase):',
    'Your identification has been saved in ~/.ssh/id_ed25519',
    'Your public key has been saved in ~/.ssh/id_ed25519.pub',
    '$ ssh-copy-id aiko@bastion.paperkite.example',
    '$ ssh aiko@bastion.paperkite.example',
    "The authenticity of host 'bastion.paperkite.example' can't be established.",
    'ED25519 key fingerprint is SHA256:Qx7f…k2Pw (example).',
    'Are you sure you want to continue connecting (yes/no)? yes',
    '! @@@ WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED! @@@',
    '$ ssh web-01        # via ProxyJump bastion',
    'aiko@web-01:~$',
    '$ sudo sshd -t && sudo systemctl reload ssh',
    '$ tmux new -s deploy'
  ] };
  var SK_CFG = { code: ['Host web-01', '  HostName 10.0.2.15', '  User aiko', '  ProxyJump bastion'] };
  var skN = function (k) { return 'lxd-sk-' + SK_N[k][0]; };
  var skAll = SK_N.map(function (n, k) { return skN(k); }).concat(['lxd-sk-priv', 'lxd-sk-pub', 'lxd-sk-pub2', 'lxd-sk-kh', 'lxd-sk-cfg', 'lxd-sk-term', 'lxd-sk-note', 'lxd-sk-moral', 'lxd-sk-warn']);
  var SK_HTML = svg(wire('lxd-sk-w1', 'M 568 60 L 598 60', {}) + wire('lxd-sk-w2', 'M 680 104 L 680 188', {})) +
    SK_N.map(function (n, k) { return I(skN(k), n[3], n[4], '<b>' + esc(n[1]) + '</b><small>' + esc(n[2]) + '</small><div class="lxd-files" id="' + skN(k) + 'f"></div>', { w: k ? 180 : 160, cls: 'lxd-host gray hidden' }); }).join('') +
    I('lxd-sk-priv', 418, 118, '🔒 id_ed25519 · 600', { cls: 'lxd-key red hidden' }) +
    I('lxd-sk-pub', 610, 118, '🔑 authorized_keys', { cls: 'lxd-key green hidden' }) +
    I('lxd-sk-pub2', 610, 278, '🔑 authorized_keys', { cls: 'lxd-key green hidden' }) +
    I('lxd-sk-kh', 418, 150, '📒 known_hosts', { cls: 'lxd-key blue hidden' }) +
    I('lxd-sk-warn', 408, 186, '<span id="lxd-sk-warnt"></span>', { w: 180, cls: 'lxd-note red hidden' }) +
    I('lxd-sk-cfg', 408, 186, '<div class="lxd-lbl">~/.ssh/config</div><pre class="lxd-pre">' + esc(SK_CFG.code.join('\n')) + '</pre>', { w: 180, cls: 'lxd-card blue hidden' }) +
    term('lxd-sk-term', 20, 16, 370, 300) +
    noteBox('lxd-sk-note', 20, 328, 760, 58) +
    moral('lxd-sk-moral', 'The private key never leaves your laptop; check every host key; know which host you are on');
  var skT = function (a, n, hi, ok) { termShow(a, 'lxd-sk-term', 'aiko@laptop:~', SK_TERM.code, n, 15, hi, ok); };
  var skPaint = function (a, extra, web) {
    var vis = [skN(0), skN(1), 'lxd-sk-term', 'lxd-sk-priv'].concat(web ? [skN(2)] : [], extra || []);
    paint(a, skAll, vis);
    a.draw('lxd-sk-w1');
    if (web) a.draw('lxd-sk-w2'); else a.rm('lxd-sk-w2', 'drawn');
    SK_N.forEach(function (n, k) { tone(a, skN(k), k === 0 ? 'blue' : 'gray'); a.rm(skN(k), 'glow'); });
  };

  S.push({
    level: 'pro', id: 'ssh-keys', title: 'SSH Keys & Safe Remote Work', pillar: 'Remote', file: 'ssh.sh',
    tag: 'An SSH <b>key pair</b> replaces passwords: the <b>private</b> key stays on your laptop and the <b>public</b> key goes to each server. Check every <b>host key</b>, reach private servers through a <b>bastion</b>, and always know which machine you are typing on.',
    code: [
      '$ ssh-keygen -t ed25519 -C "aiko@laptop"',
      '# private: ~/.ssh/id_ed25519 (600)',
      '# public:  ~/.ssh/id_ed25519.pub',
      '$ ssh-copy-id aiko@bastion.paperkite.example',
      '# server: ~/.ssh 700, authorized_keys 600',
      '$ ssh aiko@bastion.paperkite.example',
      '# first time: check the fingerprint',
      '# ~/.ssh/config',
      'Host web-01',
      '  HostName 10.0.2.15',
      '  ProxyJump bastion',
      '$ ssh web-01',
      '# /etc/ssh/sshd_config',
      'PasswordAuthentication no',
      'PermitRootLogin no',
      '$ sudo sshd -t && sudo systemctl reload ssh'
    ].join('\n'),
    html: SK_HTML,
    steps: [
      { line: [0, 1, 2], say: '<b>ssh-keygen</b> makes a key pair. The <b>private</b> key stays on your laptop, readable only by you (600) and locked with a passphrase. The <b>.pub</b> file is safe to share.', run: function (a) {
        skPaint(a);
        skT(a, 4, [0], [2, 3]);
      }, wait: 3600 },
      { line: [3, 4], say: '<b>ssh-copy-id</b> appends your public key to ~/.ssh/authorized_keys on the server. sshd refuses keys in folders others can write to: ~/.ssh must be 700, the file 600.', run: function (a) {
        skPaint(a, ['lxd-sk-pub']);
        a.spawn('lxd-sk-pub', 'lxd-sk-priv');
        skT(a, 5, [4]);
      }, wait: 3600 },
      { line: [5], say: 'At login the server sends a challenge, your laptop <b>signs</b> it with the private key, and the server checks the signature with the public key. The private key never travels.', run: function (a) {
        skPaint(a, ['lxd-sk-pub']);
        a.send(skN(1), skN(0), 'challenge');
        a.later(900, function () { a.send(skN(0), skN(1), 'signature', 'ok'); });
        tone(a, skN(1), 'green');
        skT(a, 6, [5]);
      }, wait: 3800 },
      { line: [6], say: 'The first time, ssh shows the server\'s <b>host key fingerprint</b>. Compare it with the one your team published before typing yes; ssh then remembers it in known_hosts.', run: function (a) {
        skPaint(a, ['lxd-sk-pub', 'lxd-sk-kh']);
        skT(a, 9, [6, 7, 8]);
      }, wait: 3800 },
      { line: [6], say: 'If the host key ever <b>changes</b>, ssh refuses with a loud warning. It may be a rebuilt server, or someone in the middle. Stop and confirm before you remove the old entry.', run: function (a) {
        skPaint(a, ['lxd-sk-pub', 'lxd-sk-kh', 'lxd-sk-warn']);
        tone(a, skN(1), 'red');
        a.text('lxd-sk-warnt', 'Host key changed: ask the team first, then <code>ssh-keygen -R bastion…</code>');
        skT(a, 10, [9]);
      }, wait: 3800 },
      { line: [7, 8, 9, 10, 11], say: 'web-01 has only a private address. <b>ProxyJump</b> in ~/.ssh/config hops through the bastion, so ssh web-01 just works and every server checks your key itself.', run: function (a) {
        skPaint(a, ['lxd-sk-pub', 'lxd-sk-pub2', 'lxd-sk-cfg'], true);
        tone(a, skN(2), 'green');
        a.send(skN(0), skN(2), 'ssh web-01');
        skT(a, 12, [10], [11]);
      }, wait: 3800 },
      { line: [10], say: 'Prefer ProxyJump to <b>agent forwarding</b> (-A). With -A, anyone with root on the bastion can use your loaded keys while you are connected.', run: function (a) {
        skPaint(a, ['lxd-sk-pub', 'lxd-sk-pub2', 'lxd-sk-note'], true);
        skT(a, 12);
        note(a, 'lxd-sk-note', 'amber', 'ssh-agent keeps your unlocked key in memory on <b>your</b> laptop. Forwarding it lends it to the remote machine; ProxyJump keeps it home.');
      }, wait: 3800 },
      { line: [12, 13, 14, 15], say: 'Once keys work, turn off password logins and direct root logins in sshd_config. Test with <b>sshd -t</b>, reload, and keep your current session open until a new login works.', run: function (a) {
        skPaint(a, ['lxd-sk-pub', 'lxd-sk-pub2', 'lxd-sk-note'], true);
        a.add(skN(2), 'glow');
        skT(a, 13, [12]);
        note(a, 'lxd-sk-note', 'red', 'Lock-out rule: never close the only working session after changing SSH or firewall settings. Open a second terminal and log in there first.');
      }, wait: 3800 },
      { line: [11], say: 'Habits for remote work: a prompt that shows the <b>hostname</b> (red for production), <b>tmux</b> so long jobs survive a dropped connection, and a dry run before anything destructive.', run: function (a) {
        skPaint(a, ['lxd-sk-pub', 'lxd-sk-pub2', 'lxd-sk-note'], true);
        tone(a, skN(2), 'red');
        skT(a, 14, [13]);
        note(a, 'lxd-sk-note', 'blue', 'Before <code>rm</code>, <code>reboot</code> or a migration: read the prompt, run <code>hostname</code>, use <code>--dry-run</code> where the tool has one, and say in the team chat what you are about to do.');
      }, wait: 3800 },
      { line: [0, 6, 13], say: 'Keys, not passwords; checked host keys; one bastion; and always know which machine you are on.', run: function (a) {
        skPaint(a, ['lxd-sk-pub', 'lxd-sk-pub2', 'lxd-sk-moral'], true);
        skT(a, 14);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'disk-full': {
      facts: [['df -h / df -i', 'Space / inodes per file system'],
        ['du -xh --max-depth=1', 'Size of each folder, staying on one file system'],
        ['lsof +L1', 'Files deleted but still held open'],
        ['truncate -s 0 file', 'Empty a file in place; the writer keeps going'],
        ['logrotate', 'Rotate, compress and delete old logs on a schedule'],
        ['SystemMaxUse=', 'journald size cap in /etc/systemd/journald.conf']],
      pitfalls: ['Deleting a log that a process still writes to frees nothing and hides the file from du.',
        'Running du on / without -x also counts other disks and network mounts, which is slow and misleading.',
        'Deleting files under /var/lib (databases, package state) to win space can break the system.'],
      uses: ['A 03:00 page for a full disk on a web server.', 'Capacity planning: alerting on growth rate as well as on a threshold.'],
      interview: [{ q: 'You deleted a 30 GB log but df still shows the disk full. Why?', a: 'A running process still has the file open, so the data stays allocated until it closes it. Find it with lsof +L1, then restart or reload the process, or truncate through /proc/<pid>/fd.' },
        { q: 'What would you change after this incident?', a: 'Turn off the debug logging, add logrotate with size limits, cap the journal, alert at 80% and on fast growth, and add the steps to a runbook.' }]
    },
    'journalctl': {
      facts: [['-u unit', 'Only this unit; repeat -u to merge several'],
        ['-b / -b -1', 'This boot / the boot before'],
        ['--since / --until', 'Time window, e.g. "2026-12-24 10:30" or "1 hour ago"'],
        ['-p err', 'Priority error and more severe (crit, alert, emerg)'],
        ['-f / -n 50', 'Follow live / the last 50 lines'],
        ['-o short-iso / json', 'Full timestamps / machine-readable output']],
      pitfalls: ['Without a persistent journal (/var/log/journal), logs from before the last reboot are gone.',
        'A server on UTC prints UTC times: convert before you compare with users\' reports in JST.',
        'Grepping journalctl output without -u or a time window is slow on big journals.'],
      uses: ['Finding why a service keeps restarting.', 'Building the timeline section of an incident report.'],
      interview: [{ q: 'How do you see the logs of a service from before the last reboot?', a: 'journalctl -u <unit> -b -1, provided the journal is persistent (stored in /var/log/journal).' },
        { q: 'A service restarts every two minutes. How do you investigate?', a: 'systemctl status for the exit code, then journalctl -u <unit> with a time window and -p err to see what happens just before each exit, and merge related units (-u db) to spot a shared cause.' }]
    },
    'ssh-keys': {
      facts: [['ssh-keygen -t ed25519', 'Make a modern key pair, protected by a passphrase'],
        ['authorized_keys', 'Public keys allowed to log in as this user; 600, in a 700 folder'],
        ['known_hosts', 'Host keys you have accepted; a change triggers a warning'],
        ['ProxyJump', 'Reach a private server through a bastion: ssh -J bastion web-01'],
        ['ssh-agent', 'Holds unlocked keys in memory on your laptop'],
        ['sshd -t', 'Test the server config before reloading']],
      pitfalls: ['Copying the private key to servers or chat "to make it work".',
        'Typing yes to every fingerprint prompt, or deleting known_hosts lines without asking why the key changed.',
        'Turning off password login before testing key login in a second session, and locking yourself out.'],
      uses: ['Daily access to production through a bastion.', 'Deploy keys for CI that can only reach one host and run one command.'],
      interview: [{ q: 'Why are SSH keys safer than passwords?', a: 'The private key never leaves your machine and cannot be guessed; the server only stores the public key, so a server breach does not reveal a secret that works elsewhere. Add a passphrase so a stolen laptop is not enough.' },
        { q: 'What does the "remote host identification has changed" warning mean?', a: 'The server presented a different host key than the one recorded in known_hosts. It may be a reinstall, or a man-in-the-middle; confirm with the server owner before trusting the new key.' }]
    }
  });
})();
