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
    moral('lxd-df-moral', 'df と du で測り、安全に容量を空け、それから原因とアラートを直す');
  var dfT = function (a, n, hi, ok) { termShow(a, 'lxd-df-term', 'aiko@web-01:~', DF_TERM.code, n, 15, hi, ok); };
  var dfDisk = function (a, used) {
    var p = Math.round(100 * used / DF_SIZE);
    a.css('lxd-df-dbar', 'width', p + '%');
    a.text('lxd-df-dpct', p + '%');
    a.text('lxd-df-dtxt', '{s} GB 中 {u} GB 使用'.replace('{u}', used).replace('{s}', DF_SIZE));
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
  var DF_TLN = ['アラート：ディスク 100%', '発見：31.6 GB のデバッグログ', '容量回復：使用率 37%', '原因修正：デバッグ停止', '予防：logrotate、80% アラート'];
  var dfTimeline = function (a) {
    a.text('lxd-df-tlt', DF_TL.code.map(function (t, k) { return '<div><code>' + esc(t[0]) + '</code><span>' + DF_TLN[k] + '</span></div>'; }).join(''));
  };
  var dfBase = function (a, extra) { paint(a, dfAll, ['lxd-df-disk', 'lxd-df-term'].concat(extra || [])); };

  S.push({
    level: 'pro', id: 'disk-full', title: '障害対応：ディスクがいっぱい', pillar: '障害対応', file: 'disk-full.sh',
    tag: '03:10、web-01 のディスクが尽きて API が失敗し始めます。<b>df</b> と <b>du</b> で容量の行方を探し、<b>安全に</b>空け（開いているファイルを消しても何も解放されません）、それから原因を直して再発を防ぎます。',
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
      { line: [0, 1], say: '03:10、呼び出しが鳴ります：kite-api が <b>No space left on device</b> で失敗しています。まず測ります。<b>df -h</b> を見ると、ルートファイルシステムは ' + DF_SIZE + ' GB 中 ' + DF_SIZE + ' GB 使用中です。', run: function (a) {
        dfBase(a);
        dfDisk(a, DF_SIZE);
        dfT(a, 5, [2], [4]);
      }, wait: 3600 },
      { line: [2, 3], say: '次は<b>どこか</b>を探します。du -x は他のディスクに入らずに各フォルダーを合計し、sort -h は大きいものを最後に並べます。/var だけで ' + DU_L[0][1][0][1] + ' GB あります（ディスク全体は ' + DF_SIZE + ' GB）。', run: function (a) {
        dfBase(a, ['lxd-df-path']);
        dfDisk(a, DF_SIZE);
        dfLevel(a, 0, 0);
        dfT(a, 9, [5], [7]);
      }, wait: 3600 },
      { line: [4, 5], say: 'ひとつずつ掘り下げます：/var → /var/log (' + DU_L[1][1][0][1] + ' GB) → /var/log/kite (' + DU_L[2][1][0][1] + ' GB)。1 つのアプリのログがディスクの大半を占めています。', run: function (a) {
        dfBase(a, ['lxd-df-path']);
        dfDisk(a, DF_SIZE);
        if (a.instant) { dfLevel(a, 2, 0); } else { dfLevel(a, 1, 0); a.later(1200, function () { dfLevel(a, 2, 0); }); }
        dfT(a, 12, [9], [10]);
      }, wait: 3800 },
      { line: [6, 7], say: '中を見ると、app.log は <b>' + DF_FREED + ' GB</b> です。消す前に中身を読みます：同じ DEBUG 行が何度も何度も。昨日 17:00 のデプロイの後、デバッグログが有効のままでした。1 時間に約 ' + DF_RATE + ' GB ずつ増えています。', run: function (a) {
        dfBase(a, ['lxd-df-path']);
        dfDisk(a, DF_SIZE);
        dfLevel(a, 3, 0);
        dfT(a, 15, [12], [13, 14]);
      }, wait: 3800 },
      { line: [8, 9], say: 'すぐ思いつく対処は rm app.log。ところが df はまだ 100% です。動いているサーバーがまだファイルを<b>開いて</b>いるので、最後のプロセスが閉じるまで容量は解放されません。', run: function (a) {
        dfBase(a, ['lxd-df-path', 'lxd-df-ghost']);
        dfDisk(a, DF_SIZE);
        dfLevel(a, 3, 0);
        a.hide(dfR(0));
        a.text('lxd-df-ghostt', 'app.log：名前は削除済み、<b>' + DF_FREED + ' GB</b> は PID 2291 がまだ開いたまま');
        dfT(a, 19, [15, 16, 17], [18]);
      }, wait: 3800 },
      { line: [10, 11, 12], say: '<b>lsof +L1</b> は、削除されたのにまだ開かれているファイルを一覧します。kite-api を再起動するとファイルが閉じられ、容量が戻ります：使用率 ' + DF_PCT + '%。次回は rm ではなく truncate で、ファイルをその場で空にしましょう。', run: function (a) {
        dfBase(a, ['lxd-df-path']);
        dfDisk(a, DF_AFTER);
        dfLevel(a, 3, -1);
        a.hide(dfR(0));
        dfT(a, 22, [19, 20], [21]);
      }, wait: 3800 },
      { line: [13], say: '<b>inode</b> も df -i で確認します。小さなファイルが何百万個もあって inode を使い切ると、容量が残っていてもディスクは「満杯」になります。ここでは ' + '使用率 13% なので問題ありません。', run: function (a) {
        dfBase(a, ['lxd-df-note']);
        dfDisk(a, DF_AFTER);
        dfT(a, 24, [22], [23]);
        note(a, 'lxd-df-note', 'blue', 'ディスクが満杯のときにすぐ効く手：ローテート済みの古いログ (*.gz)、パッケージキャッシュ (<code>apt clean</code>)、ジャーナル (<code>journalctl --vacuum-size=500M</code>)、古い Docker イメージ。/var/lib の下のファイルを適当に消してはいけません。');
      }, wait: 3800 },
      { line: [14, 15], say: '容量は戻りましたが、原因は直っていません。デバッグログを止め、app.log に <b>logrotate</b> を設定し（毎日、7 世代保存、圧縮、最大サイズ）、100% ではなく <b>80%</b> でアラートを出します。', run: function (a) {
        dfBase(a, ['lxd-df-tl']);
        dfDisk(a, DF_AFTER);
        dfTimeline(a);
        dfT(a, 24);
      }, wait: 3800 },
      { line: [0, 14], say: '短く、誰も責めないタイムラインを書きます：何を見たか、いつ何をしたか、そして再発を防ぐ変更です。', run: function (a) {
        dfBase(a, ['lxd-df-tl', 'lxd-df-note']);
        dfDisk(a, DF_AFTER);
        dfTimeline(a);
        dfT(a, 24);
        note(a, 'lxd-df-note', 'green', '1 時間に ' + DF_RATE + ' GB 増えるディスクなら、80% から 100% までに ' + Math.floor((DF_SIZE * 0.2) / DF_RATE) + ' 時間の猶予があります。03:10 ではなく勤務時間内に対処するのに十分な時間です。');
      }, wait: 3800 },
      { line: [1, 3, 9, 12], say: '測る、いちばん大きいフォルダーを探す、消す前に読む、本当に解放される方法で空ける、そして原因を直す。', run: function (a) {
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
    moral('lxd-jc-moral', 'ユニット・ブート・時間・優先度で、話が 1 画面に収まるまで絞り込む');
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
    level: 'pro', id: 'journalctl', title: 'journalctl でログを読む', pillar: 'ログ', file: 'logs.sh',
    tag: 'systemd はすべてのサービスのログを<b>ジャーナル</b>に集めます。障害対応中は <b>journalctl</b> で、ユニット・ブート・時間・優先度によって ' + comma(JC_F[0][1]) + ' 行を、大事な ' + JC_F[4][1] + ' 行にまで絞り込みます。',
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
      { line: [0], say: 'ジャーナルにはすべてのサービスとカーネルのログが入っています。web-01 では ' + comma(JC_F[0][1]) + ' 行。全部読むのは無理なので、一歩ずつ絞り込みます。', run: function (a) {
        jcFunnel(a, 0);
        jcT(a, 2, [0], [1]);
      }, wait: 3400 },
      { line: [1], say: '<b>-u</b> は 1 つのユニットだけを残します。kite-api 自身の行は ' + comma(JC_F[1][1]) + '行。-u を複数回指定すると、サービスを並べて見られます。', run: function (a) {
        jcFunnel(a, 1);
        jcT(a, 4, [2], [3]);
      }, wait: 3200 },
      { line: [2], say: '<b>-b</b> は現在のブートだけを残します。-b -1 は 1 つ前のブートで、クラッシュして再起動した後に見たいのはこちらです。このブート以降は ' + comma(JC_F[2][1]) + ' 行です。', run: function (a) {
        jcFunnel(a, 2);
        jcT(a, 6, [4], [5]);
      }, wait: 3400 },
      { line: [3, 4], say: 'ユーザーは 10:30 から 10:50 にエラーを報告しました。<b>--since</b> と <b>--until</b> でその時間帯を切り出すと、 ' + comma(JC_F[3][1]) + ' 行が残ります。', run: function (a) {
        jcFunnel(a, 3);
        jcT(a, 8, [6], [7]);
      }, wait: 3400 },
      { line: [5], say: '<b>-p err</b> は優先度「error」以上だけを残します。わずか ' + JC_F[4][1] + ' 行です。クラッシュのたびに、プールのタイムアウト、そして systemd が終了を記録して再起動しています。', run: function (a) {
        jcFunnel(a, 4);
        jcT(a, 11, [8], [9, 10]);
      }, wait: 3600 },
      { line: [5], say: 'クラッシュをタイムラインに並べると、20 分で <b>' + JC_CRASH.code.length + ' 回の再起動</b>、約 2 分ごとです。このような一定のリズムは、偶然の不運ではなく、何かのリソースが尽きていることを示しています。', run: function (a) {
        jcFunnel(a, 4, ['lxd-jc-tl']);
        jcCrash(a, true);
        a.text('lxd-jc-pg', '');
        jcT(a, 11, [], [10]);
      }, wait: 3800 },
      { line: [6, 7], say: '2 つのユニットを時刻順に合わせると、毎回クラッシュの直前に postgresql が <b>too many clients</b> と言っています。API がデータベース接続をリークしていて、再起動はそれを 2 分間隠しているだけです。', run: function (a) {
        jcFunnel(a, 4, ['lxd-jc-tl']);
        jcCrash(a, true);
        a.text('lxd-jc-pg', 'postgresql：too many clients');
        jcT(a, 13, [11], [12]);
      }, wait: 3800 },
      { line: [8, 9], say: '<b>-f</b> は修正をデプロイする間、新しい行をリアルタイムで追いかけます。<b>-o short-iso</b> は障害報告用に完全なタイムスタンプを表示し、<b>-o json</b> は jq などのツールに渡せます。', run: function (a) {
        jcFunnel(a, 4, ['lxd-jc-tl']);
        jcCrash(a, false);
        a.text('lxd-jc-pg', '修正デプロイ 10:58 · 以降再起動なし');
        jcT(a, 14, [13]);
      }, wait: 3600 },
      { line: [10, 11], say: 'ジャーナルが<b>永続化</b>されるのは /var/log/journal がある場合だけです。ない場合は /run に置かれ、再起動で消えます。ディスクを埋めないようにサイズの上限を設けましょう。', run: function (a) {
        jcFunnel(a, 4, ['lxd-jc-store', 'lxd-jc-note']);
        a.text('lxd-jc-storet', 'ディスク上に <b>1.9G</b> · 今すぐ 1G まで vacuum · 今後のために /etc/systemd/journald.conf に <code>SystemMaxUse=1G</code> を設定');
        jcT(a, 17, [14, 16], [15]);
        note(a, 'lxd-jc-note', 'amber', 'ジャーナルを読むには root か <b>systemd-journal</b>（または adm）グループのメンバーである必要があります。ログには個人データが含まれることがあるので、共有するのはダンプ全体ではなく絞り込んだ抜粋にしましょう。');
      }, wait: 3800 },
      { line: [1, 2, 3, 5], say: 'ユニット、ブート、時間帯、優先度。4 つのフィルターで、文字の壁が説明できるストーリーに変わります。', run: function (a) {
        jcFunnel(a, 4, ['lxd-jc-tl', 'lxd-jc-moral']);
        jcCrash(a, true);
        a.text('lxd-jc-pg', 'postgresql：too many clients');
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
    moral('lxd-sk-moral', '秘密鍵はノート PC から出さない。ホスト鍵は毎回確認する。どのホストにいるかを常に把握する');
  var skT = function (a, n, hi, ok) { termShow(a, 'lxd-sk-term', 'aiko@laptop:~', SK_TERM.code, n, 15, hi, ok); };
  var skPaint = function (a, extra, web) {
    var vis = [skN(0), skN(1), 'lxd-sk-term', 'lxd-sk-priv'].concat(web ? [skN(2)] : [], extra || []);
    paint(a, skAll, vis);
    a.draw('lxd-sk-w1');
    if (web) a.draw('lxd-sk-w2'); else a.rm('lxd-sk-w2', 'drawn');
    SK_N.forEach(function (n, k) { tone(a, skN(k), k === 0 ? 'blue' : 'gray'); a.rm(skN(k), 'glow'); });
  };

  S.push({
    level: 'pro', id: 'ssh-keys', title: 'SSH 鍵と安全なリモート作業', pillar: 'リモート', file: 'ssh.sh',
    tag: 'SSH の<b>鍵ペア</b>はパスワードの代わりになります。<b>秘密</b>鍵はノート PC に置いたまま、<b>公開</b>鍵を各サーバーに置きます。<b>ホスト鍵</b>は毎回確認し、プライベートなサーバーには<b>踏み台</b>経由で入り、今どのマシンで打っているかを常に把握しましょう。',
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
      { line: [0, 1, 2], say: '<b>ssh-keygen</b> で鍵ペアを作ります。<b>秘密</b>鍵はノート PC に置き、自分だけが読める状態 (600) にしてパスフレーズで守ります。<b>.pub</b> ファイルは共有しても安全です。', run: function (a) {
        skPaint(a);
        skT(a, 4, [0], [2, 3]);
      }, wait: 3600 },
      { line: [3, 4], say: '<b>ssh-copy-id</b> はあなたの公開鍵をサーバーの ~/.ssh/authorized_keys に追加します。sshd は他人が書き込めるフォルダーの鍵を拒否します：~/.ssh は 700、ファイルは 600 にします。', run: function (a) {
        skPaint(a, ['lxd-sk-pub']);
        a.spawn('lxd-sk-pub', 'lxd-sk-priv');
        skT(a, 5, [4]);
      }, wait: 3600 },
      { line: [5], say: 'ログイン時、サーバーがチャレンジを送り、ノート PC が秘密鍵でそれに<b>署名</b>し、サーバーが公開鍵で署名を確かめます。秘密鍵が通信路を流れることはありません。', run: function (a) {
        skPaint(a, ['lxd-sk-pub']);
        a.send(skN(1), skN(0), 'チャレンジ');
        a.later(900, function () { a.send(skN(0), skN(1), '署名', 'ok'); });
        tone(a, skN(1), 'green');
        skT(a, 6, [5]);
      }, wait: 3800 },
      { line: [6], say: '初回、ssh はサーバーの<b>ホスト鍵フィンガープリント</b>を表示します。yes と打つ前に、チームが公開しているものと比べましょう。その後 ssh はそれを known_hosts に覚えます。', run: function (a) {
        skPaint(a, ['lxd-sk-pub', 'lxd-sk-kh']);
        skT(a, 9, [6, 7, 8]);
      }, wait: 3800 },
      { line: [6], say: 'ホスト鍵が<b>変わった</b>ら、ssh は大きな警告を出して拒否します。サーバーを作り直しただけかもしれませんし、間に誰かがいるのかもしれません。古いエントリーを消す前に、立ち止まって確認しましょう。', run: function (a) {
        skPaint(a, ['lxd-sk-pub', 'lxd-sk-kh', 'lxd-sk-warn']);
        tone(a, skN(1), 'red');
        a.text('lxd-sk-warnt', 'ホスト鍵が変更された：まずチームに確認し、それから <code>ssh-keygen -R bastion…</code>');
        skT(a, 10, [9]);
      }, wait: 3800 },
      { line: [7, 8, 9, 10, 11], say: 'web-01 にはプライベートアドレスしかありません。~/.ssh/config の <b>ProxyJump</b> で踏み台を経由すれば、ssh web-01 だけでつながり、各サーバーがそれぞれあなたの鍵を確かめます。', run: function (a) {
        skPaint(a, ['lxd-sk-pub', 'lxd-sk-pub2', 'lxd-sk-cfg'], true);
        tone(a, skN(2), 'green');
        a.send(skN(0), skN(2), 'ssh web-01');
        skT(a, 12, [10], [11]);
      }, wait: 3800 },
      { line: [10], say: '<b>エージェント転送</b> (-A) より ProxyJump を選びましょう。-A を使うと、接続している間、踏み台で root を持つ人なら誰でも、読み込まれたあなたの鍵を使えてしまいます。', run: function (a) {
        skPaint(a, ['lxd-sk-pub', 'lxd-sk-pub2', 'lxd-sk-note'], true);
        skT(a, 12);
        note(a, 'lxd-sk-note', 'amber', 'ssh-agent は、ロックを解除した鍵を<b>あなたの</b>ノート PC のメモリに保持します。転送するとその鍵をリモートマシンに貸すことになりますが、ProxyJump なら手元に置いたままです。');
      }, wait: 3800 },
      { line: [12, 13, 14, 15], say: '鍵でログインできたら、sshd_config でパスワードログインと root の直接ログインを無効にします。<b>sshd -t</b> でテストし、再読み込みし、新しいログインが通るまで今のセッションは開いたままにします。', run: function (a) {
        skPaint(a, ['lxd-sk-pub', 'lxd-sk-pub2', 'lxd-sk-note'], true);
        a.add(skN(2), 'glow');
        skT(a, 13, [12]);
        note(a, 'lxd-sk-note', 'red', '締め出し防止のルール：SSH やファイアウォールの設定を変えた後は、動いている唯一のセッションを閉じないこと。2 つ目の端末を開いて、先にそちらでログインしましょう。');
      }, wait: 3800 },
      { line: [11], say: 'リモート作業の習慣：<b>ホスト名</b>を表示するプロンプト（本番は赤）、接続が切れても長い処理が生き残る <b>tmux</b>、そして破壊的な操作の前のドライラン。', run: function (a) {
        skPaint(a, ['lxd-sk-pub', 'lxd-sk-pub2', 'lxd-sk-note'], true);
        tone(a, skN(2), 'red');
        skT(a, 14, [13]);
        note(a, 'lxd-sk-note', 'blue', '<code>rm</code>、<code>reboot</code>、マイグレーションの前に：プロンプトを読み、<code>hostname</code> を実行し、ツールにあれば <code>--dry-run</code> を使い、これから何をするかをチームのチャットで伝えましょう。');
      }, wait: 3800 },
      { line: [0, 6, 13], say: 'パスワードではなく鍵。確認したホスト鍵。踏み台は 1 つ。そして、どのマシンにいるかを常に把握する。', run: function (a) {
        skPaint(a, ['lxd-sk-pub', 'lxd-sk-pub2', 'lxd-sk-moral'], true);
        skT(a, 14);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'disk-full': {
      facts: [['df -h / df -i', 'ファイルシステムごとの容量 / inode'],
        ['du -xh --max-depth=1', '各フォルダーのサイズ（1 つのファイルシステム内だけ）'],
        ['lsof +L1', '削除されたのにまだ開かれているファイル'],
        ['truncate -s 0 file', 'ファイルをその場で空にする。書き込み側はそのまま続けられる'],
        ['logrotate', '古いログを定期的にローテート・圧縮・削除する'],
        ['SystemMaxUse=', '/etc/systemd/journald.conf での journald のサイズ上限']],
      pitfalls: ['プロセスがまだ書き込んでいるログを消しても何も解放されず、du からもファイルが見えなくなります。',
        '-x なしで / に du をかけると、他のディスクやネットワークマウントまで数えてしまい、遅くて紛らわしくなります。',
        '容量を空けようと /var/lib の下のファイル（データベースやパッケージの状態）を消すと、システムが壊れることがあります。'],
      uses: ['Web サーバーのディスク満杯で、午前 3 時に呼び出される。', 'キャパシティ計画：しきい値だけでなく増加の速さでもアラートを出す。'],
      interview: [{ q: '30 GB のログを削除しましたが、df ではまだディスクが満杯です。なぜですか？', a: '動いているプロセスがまだファイルを開いているので、そのプロセスが閉じるまでデータは確保されたままです。lsof +L1 で見つけ、プロセスを再起動または再読み込みするか、/proc/<pid>/fd 経由で truncate します。' },
        { q: 'この障害の後、何を変えますか？', a: 'デバッグログを止め、サイズ上限付きの logrotate を追加し、ジャーナルに上限を設け、80% と急な増加でアラートを出し、手順をランブックに加えます。' }]
    },
    'journalctl': {
      facts: [['-u unit', 'このユニットだけ。-u を繰り返すと複数をまとめて表示'],
        ['-b / -b -1', '今回のブート / 1 つ前のブート'],
        ['--since / --until', '時間帯。例："2026-12-24 10:30" や "1 hour ago"'],
        ['-p err', '優先度 error とそれより深刻なもの (crit、alert、emerg)'],
        ['-f / -n 50', 'リアルタイムで追う / 最後の 50 行'],
        ['-o short-iso / json', '完全なタイムスタンプ / 機械で読める出力']],
      pitfalls: ['ジャーナルが永続化されていない (/var/log/journal がない) と、最後の再起動より前のログは消えています。',
        'UTC のサーバーは UTC の時刻を表示します。ユーザーの JST の報告と比べる前に変換しましょう。',
        '-u や時間帯を付けずに journalctl の出力を grep すると、大きなジャーナルでは遅くなります。'],
      uses: ['サービスが再起動を繰り返す理由を探す。', '障害報告のタイムライン部分を作る。'],
      interview: [{ q: '最後の再起動より前のサービスのログはどうやって見ますか？', a: 'journalctl -u <unit> -b -1 です。ただしジャーナルが永続化されている（/var/log/journal に保存されている）場合に限ります。' },
        { q: 'サービスが 2 分ごとに再起動します。どう調べますか？', a: 'systemctl status で終了コードを見て、journalctl -u <unit> に時間帯と -p err を付けて各終了の直前に何が起きているかを見ます。関連するユニット (-u db) も合わせて、共通の原因を探します。' }]
    },
    'ssh-keys': {
      facts: [['ssh-keygen -t ed25519', 'パスフレーズで守られた、新しい方式の鍵ペアを作る'],
        ['authorized_keys', 'このユーザーとしてログインを許す公開鍵。600 で、700 のフォルダーの中に置く'],
        ['known_hosts', '受け入れたホスト鍵。変わると警告が出る'],
        ['ProxyJump', '踏み台経由でプライベートなサーバーに入る：ssh -J bastion web-01'],
        ['ssh-agent', 'ロック解除した鍵をノート PC のメモリに保持する'],
        ['sshd -t', '再読み込みの前にサーバー設定をテストする']],
      pitfalls: ['「動かすため」に秘密鍵をサーバーやチャットにコピーする。',
        'フィンガープリントの確認に毎回 yes と打つ。または鍵が変わった理由を確かめずに known_hosts の行を消す。',
        '2 つ目のセッションで鍵ログインを試す前にパスワードログインを止めて、自分を締め出す。'],
      uses: ['踏み台経由での本番環境への日々のアクセス。', '1 つのホストにしか入れず、1 つのコマンドしか実行できない CI 用のデプロイ鍵。'],
      interview: [{ q: 'SSH 鍵はなぜパスワードより安全なのですか？', a: '秘密鍵は自分のマシンから出ず、推測もできません。サーバーには公開鍵しか保存されないので、サーバーが侵害されても他で使える秘密は漏れません。パスフレーズを付ければ、ノート PC を盗まれただけでは足りません。' },
        { q: '「remote host identification has changed」という警告は何を意味しますか？', a: 'サーバーが、known_hosts に記録されたものとは違うホスト鍵を示しました。再インストールかもしれませんし、中間者攻撃かもしれません。新しい鍵を信用する前にサーバーの所有者に確認しましょう。' }]
    }
  });
})();
