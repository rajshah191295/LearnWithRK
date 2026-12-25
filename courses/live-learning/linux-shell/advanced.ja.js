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
    moral('lxc-sc-moral', 'すべての変数をクォートし、すべての終了コードを確認し、set -euo pipefail から始める');
  var scT = function (a, n, hi, ok) { termShow(a, 'lxc-sc-term', 'aiko@web-01:~/bin', SC_TERM.code, n, 15, hi, ok); };
  var scPaint = function (a, extra) { paint(a, scAll, SC_L.map(function (l, k) { return scR(k); }).concat('lxc-sc-term', extra || [])); };
  var scVars = function (a, f) {
    a.text('lxc-sc-varst', '<b>SRC</b>=/srv/app/uploads · <b>DEST</b>=/backup/2026-12-24' + (f ? ' · <b>f</b>=' + esc(f) : ''));
  };

  S.push({
    level: 'adv', id: 'shell-scripts', title: '安全なシェルスクリプトの書き方', pillar: 'スクリプト', file: 'backup.sh',
    tag: 'スクリプトはファイルに書いたコマンドの集まりです。安全にするには、すべての変数を<b>クォート</b>し、<b>終了コード</b>を確認し、<b>set -euo pipefail</b> で始めます。そうすれば失敗が隠れず、スクリプトがそこで止まります。',
    code: SC_L.join('\n'),
    html: SC_HTML,
    steps: [
      { line: [0], say: 'スクリプトはコマンドをファイルに書いただけのものです。1 行目の<b>シバン</b>（shebang）がインタープリターを指定します。chmod +x で実行可能にし、./backup.sh で実行します。', run: function (a) {
        scPaint(a);
        rowsSet(a, 'lxc-sc-r', SC_L.length, { 0: 'on' });
        scT(a, 3, [0, 1], [2]);
      }, wait: 3200 },
      { line: [2, 3], say: '<b>変数</b>：NAME=value のように = の前後にスペースを入れません。$(…) はコマンドの出力をその場に埋め込むので、DEST には今日の日付が入ります。値は "$NAME" で読みます。', run: function (a) {
        scPaint(a, ['lxc-sc-vars']);
        rowsSet(a, 'lxc-sc-r', SC_L.length, { 2: 'on', 3: 'on' });
        scVars(a);
        scT(a, 3, [], [2]);
      }, wait: 3400 },
      { line: [5, 6, 7], say: '<b>for</b> ループは項目ごとに本体を 1 回実行します。"$SRC"/*.csv は ' + SC_N + ' 個のファイルに展開されるので、gzip は ' + SC_N + ' 回、$f にそれぞれの名前を入れて実行されます。', run: function (a) {
        scPaint(a, ['lxc-sc-vars']);
        var st = { 5: 'on', 6: 'on', 7: 'on' };
        rowsSet(a, 'lxc-sc-r', SC_L.length, st, { 6: '×' + SC_N });
        scVars(a, SC_FILES.code[SC_N - 1]);
        if (!a.instant) SC_FILES.code.forEach(function (f, k) { a.later(k * 700, function () { scVars(a, f); a.flash(scR(6)); }); });
        scT(a, 3, [], [2]);
      }, wait: 3600 },
      { line: [4, 8, 9], say: 'どのコマンドも最後に<b>終了コード</b>を返します。0 は成功、それ以外は失敗です。$? に直前の値が入り、if、&amp;&amp;、|| はこの値で動きます。', run: function (a) {
        scPaint(a, ['lxc-sc-note']);
        rowsSet(a, 'lxc-sc-r', SC_L.length, { 4: 'ok', 6: 'ok', 8: 'ok', 9: 'ok' }, { 4: 0, 6: 0, 8: 0, 9: 0 });
        scT(a, 5, [3], [4]);
        note(a, 'lxc-sc-note', 'blue', '<code>mkdir -p "$DEST" &amp;&amp; echo ok</code> は成功したときだけ echo を実行 · <code>cd /srv || exit 1</code> は失敗したら停止 · <code>if grep -q ERROR log; then …; fi</code> は終了コードで分岐');
      }, wait: 3800 },
      { line: [6], say: '<b>クォートは重要です。</b>クォートがないと、シェルは "Q3 report.csv" をスペースで 2 つの単語に分け、gzip は存在しない 2 つのファイルを探してしまいます。', run: function (a) {
        scPaint(a, ['lxc-sc-split']);
        rowsSet(a, 'lxc-sc-r', SC_L.length, { 6: 'warn' });
        a.text('lxc-sc-w0', esc(SC_WORDS[0]));
        a.text('lxc-sc-w1', esc(SC_WORDS[1]));
        a.text('lxc-sc-w2', esc(SC_FILES.code[0]));
        scT(a, 8, [5], []);
      }, wait: 3600 },
      { line: [1, 4], say: 'bash は初期設定では失敗しても<b>そのまま続行</b>します。<b>set -e</b> は最初に失敗したコマンドでスクリプトを止めるので、存在しないフォルダーにファイルを圧縮することはありません。', run: function (a) {
        scPaint(a);
        var st = { 1: 'on', 4: 'bad' };
        [5, 6, 7, 8, 9].forEach(function (k) { st[k] = 'skip'; });
        rowsSet(a, 'lxc-sc-r', SC_L.length, st, { 4: 1 });
        scT(a, 12, [8], [9, 11]);
      }, wait: 3800 },
      { line: [1, 8], say: '<b>set -u</b> は未設定の変数をエラーとして扱います。$DSET のようなタイプミスは、そうしないと空文字列になり、rm -rf "$DSET/" は rm -rf "/" という意味になってしまいます。', run: function (a) {
        scPaint(a, ['lxc-sc-note']);
        rowsSet(a, 'lxc-sc-r', SC_L.length, { 1: 'on', 8: 'bad', 9: 'skip' });
        scT(a, 14, [12], [13]);
        note(a, 'lxc-sc-note', 'red', '削除も守りましょう：<code>rm -rf "${DEST:?}/old"</code> は DEST が空ならルートから削除せず、エラーで止まります。');
      }, wait: 3800 },
      { line: [1, 8], say: 'パイプラインは通常<b>最後の</b>コマンドの終了コードを返すので、ls が失敗しても後ろの wc が成功すれば問題なく見えます。<b>pipefail</b> を使うとパイプ全体が失敗扱いになります。', run: function (a) {
        scPaint(a);
        rowsSet(a, 'lxc-sc-r', SC_L.length, { 1: 'on', 8: 'bad', 9: 'skip' }, { 8: 2 });
        scT(a, 17, [14], [16]);
      }, wait: 3600 },
      { line: [1], say: '<b>trap</b> で終了時に後片付けをします。trap \'rm -f "$tmp"\' EXIT は set -e でスクリプトが止まったときにも実行されます。最後に <b>shellcheck</b> でスクリプトを検査しましょう。', run: function (a) {
        scPaint(a, ['lxc-sc-note']);
        rowsSet(a, 'lxc-sc-r', SC_L.length, { 0: 'ok', 1: 'ok' });
        scT(a, 17);
        note(a, 'lxc-sc-note', 'green', '<b>チェックリスト：</b>シバン · set -euo pipefail · "$vars" をクォート · 絶対パス · 後片付けに trap · stderr にわかりやすいメッセージ · 意味のある終了コード · shellcheck を実行');
      }, wait: 3800 },
      { line: [0, 1, 6], say: 'スクリプトはコードとして扱いましょう。クォートし、すべての終了コードを確認し、最初の失敗で止めます。', run: function (a) {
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
    moral('lxc-sd-moral', 'サービスは一度記述すれば、起動・再起動・ログ記録は systemd が担当する');
  var sdT = function (a, n, hi, ok) { termShow(a, 'lxc-sd-term', 'aiko@web-01:~', SD_TERM.code, n, 15, hi, ok); };
  /* rows state, which state is current (-1 none), boot flag on/off, restarts count, extra ids */
  var sdPaint = function (a, rows, cur, boot, restarts, extra) {
    paint(a, sdAll, SD_L.map(function (l, k) { return sdR(k); }).concat('lxc-sd-file', 'lxc-sd-term', cur >= 0 ? SD_ST.code.map(function (s, k) { return sdS(k); }).concat('lxc-sd-boot', 'lxc-sd-cnt') : [], extra || []));
    rowsSet(a, 'lxc-sd-r', SD_L.length, rows);
    SD_ST.code.forEach(function (s, k) {
      tone(a, sdS(k), k !== cur ? 'gray' : k === 2 ? 'green' : k === 3 ? 'red' : 'amber');
      if (k === cur) a.add(sdS(k), 'glow'); else a.rm(sdS(k), 'glow');
    });
    a.text('lxc-sd-boott', boot ? '● enabled：起動時に開始' : '○ disabled：起動時は開始しない');
    tone(a, 'lxc-sd-boot', boot ? 'green' : 'gray');
    a.text('lxc-sd-cntt', '再起動：{n} 回'.replace('{n}', restarts || 0));
  };
  /* note on the right side under the unit file is not needed: the note sits under the terminal */

  S.push({
    level: 'adv', id: 'systemd', title: 'systemd サービス', pillar: 'サービス', file: 'kite-api.service',
    tag: '<b>ユニットファイル</b>は、プログラムをサービスとしてどう動かすかを systemd に伝えます。どのコマンドを、どのユーザーで、いつ起動し、クラッシュしたらどうするか。<b>start</b> は今すぐ起動し、<b>enable</b> は毎回の起動時に動かします。',
    code: SD_L.concat(['', '# $ sudo systemctl daemon-reload', '# $ sudo systemctl enable --now kite-api', '# $ systemctl status kite-api']).join('\n'),
    html: SD_HTML,
    steps: [
      { line: [0, 1, 2], say: 'サーバーのプログラムは、起動時に立ち上がり、クラッシュしたら再起動し、専用ユーザーで動き、ログを残すべきです。PID 1 の <b>systemd</b> が、小さな<b>ユニットファイル</b> 1 つでそのすべてを行います。', run: function (a) {
        sdPaint(a, { 0: 'on', 1: 'on', 2: 'on' }, -1, false, 0);
        sdT(a, 0);
      }, wait: 3400 },
      { line: [3, 4, 5], say: '[Service] には何を実行するかを書きます。<b>ExecStart</b> はフルパスで書いたコマンドで、<b>User=kite</b> は root ではなく一般ユーザーとして実行します。', run: function (a) {
        sdPaint(a, { 3: 'on', 4: 'on', 5: 'on' }, -1, false, 0);
        sdT(a, 0);
      }, wait: 3400 },
      { line: [6, 7], say: '<b>Restart=on-failure</b> はサービスがクラッシュしたとき、RestartSec=' + SD_RESTART_SEC + ' 秒後に復帰させます。正常に停止した場合は再起動しません。', run: function (a) {
        sdPaint(a, { 6: 'on', 7: 'on' }, -1, false, 0);
        sdT(a, 0);
      }, wait: 3200 },
      { line: [8, 9], say: '[Install] には起動時にどこへ組み込むかを書きます。<b>multi-user.target</b> はサーバーの通常の稼働状態です。ユニットを enable したときにだけ使われます。', run: function (a) {
        sdPaint(a, { 8: 'on', 9: 'on' }, -1, false, 0);
        sdT(a, 0);
      }, wait: 3200 },
      { line: [11], say: 'ユニットファイルを追加・編集したら <b>daemon-reload</b> を実行します。続けて <b>start</b> すると、サービスは inactive から activating を経て <b>active (running)</b> になります。', run: function (a) {
        sdPaint(a, {}, 2, false, 0);
        sdT(a, 2, [0, 1]);
        if (!a.instant) { sdPaint(a, {}, 0, false, 0); a.later(500, function () { sdPaint(a, {}, 1, false, 0); }); a.later(1100, function () { sdPaint(a, {}, 2, false, 0); }); }
      }, wait: 3600 },
      { line: [13], say: '<b>systemctl status</b> で最初の疑問に答えが出ます。動いているか、いつからか、PID は何か、最後に何をログに書いたか。', run: function (a) {
        sdPaint(a, {}, 2, false, 0);
        sdT(a, 7, [2], [5, 6]);
      }, wait: 3400 },
      { line: [8, 9, 12], say: '<b>start</b> は今のため、<b>enable</b> は毎回の起動のためです。enable は multi-user.target の下にリンクを作ります。たいていは両方必要なので enable --now を使います。', run: function (a) {
        sdPaint(a, { 9: 'ok' }, 2, true, 0, ['lxc-sd-note']);
        sdT(a, 9, [7], [8]);
        note(a, 'lxc-sd-note', 'amber', 'よくある失敗：サービスを手動で start しただけで enable しておらず、次の再起動後に戻ってこない。');
      }, wait: 3800 },
      { line: [6, 7], say: '10:41 にサーバーが終了コード 1 でクラッシュします。Restart=on-failure は ' + SD_RESTART_SEC + ' 秒間 <b>activating (auto-restart)</b> で待ってから、新しい PID で再び起動します。', run: function (a) {
        sdPaint(a, { 6: 'ok', 7: 'ok' }, 2, true, 1);
        sdT(a, 13, [9], [11, 12]);
        if (!a.instant) {
          sdPaint(a, { 6: 'ok', 7: 'ok' }, 1, true, 1);
          a.flash(sdS(2), 'shake');
          a.later(1500, function () { sdPaint(a, { 6: 'ok', 7: 'ok' }, 2, true, 1); });
        }
      }, wait: 3800 },
      { line: [6], say: '再起動には上限があります。初期設定では ' + SD_BURST + ' 回を超える起動が ' + SD_INTERVAL + ' 秒以内に起きると systemd はあきらめ、<b>failed</b> のままにします。そうなったら journalctl -u でログを読みます。', run: function (a) {
        sdPaint(a, { 6: 'warn' }, 3, true, SD_BURST, ['lxc-sd-note']);
        sdT(a, 14, [13]);
        note(a, 'lxc-sd-note', 'red', '再起動ループは本当のバグを隠します。<b>なぜ</b>終了するのかを調べましょう：journalctl -u kite-api -b で起動以降のすべての開始とクラッシュが見られます。');
      }, wait: 3800 },
      { line: [5, 6, 9], say: 'サービスは一度記述して enable し、稼働とログ記録は systemd に任せましょう。', run: function (a) {
        sdPaint(a, {}, 2, true, 1, ['lxc-sd-moral']);
        sdT(a, 14);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. cron & the environment ======================= */
  var CR_DAYS = ['月', '火', '水', '木', '金', '土', '日'];
  var CR_RUN = [1, 1, 1, 1, 1, 0, 0];               /* 0 2 * * 1-5 */
  var CR_EVERY = 15, CR_PER_DAY = 24 * 60 / CR_EVERY;
  var CR_UTC = 2, CR_JST = (CR_UTC + 9) % 24;
  var CR_PATH_LOGIN = { code: ['/usr/local/sbin', '/usr/local/bin', '/usr/sbin', '/usr/bin', '/sbin', '/bin'] };
  var CR_PATH_CRON = { code: ['/usr/bin', '/bin'] };
  if (CR_RUN.reduce(function (s, v) { return s + v; }, 0) !== 5 || CR_PER_DAY !== 96 || CR_JST !== 11 ||
    CR_PATH_LOGIN.code.length !== 6 || CR_PATH_CRON.code.some(function (p) { return CR_PATH_LOGIN.code.indexOf(p) < 0; })) throw new Error('cron-env: data');
  var CR_F = { code: ['0', '2', '*', '*', '1-5'] };
  var CR_FN = ['分', '時', '日', '月', '曜日'];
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
    envBox('lxc-cr-env2', 600, 'cron job', CR_PATH_CRON.code, '<div class="lxc-mono lxc-miss">aws ✗ 見つからない</div>') +
    term('lxc-cr-term', 20, 16, 370, 300) +
    noteBox('lxc-cr-note', 20, 328, 760, 58) +
    moral('lxc-cr-moral', 'cron はサーバーの時刻で、最小限の環境で動く。フルパスを使い、すべてログに残す');
  var crT = function (a, n, hi, ok) { termShow(a, 'lxc-cr-term', 'aiko@web-01:~', CR_TERM.code, n, 15, hi, ok); };
  var crWeek = function (a) { CR_RUN.forEach(function (r, k) { tone(a, 'lxc-cr-d' + k, r ? 'green' : 'gray'); if (r) a.rm('lxc-cr-d' + k, 'dim'); else a.add('lxc-cr-d' + k, 'dim'); }); };
  var crFields = function (a, on) { CR_F.code.forEach(function (f, k) { if (on.indexOf(k) >= 0) a.add('lxc-cr-f' + k, 'lxc-hot'); else a.rm('lxc-cr-f' + k, 'lxc-hot'); }); };

  S.push({
    level: 'adv', id: 'cron-env', title: 'cron と環境変数', pillar: '自動化', file: 'crontab',
    tag: '<b>cron</b> は 5 つの時刻フィールドで書いたスケジュールでコマンドを実行します。実行は<b>最小限の環境</b>で、サーバーの時計に従います。だから「自分のシェルでは動く」のに cron では失敗することがよくあります。',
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
      { line: [0, 2], say: 'crontab -e で、予定したジョブの一覧を開きます。各行には分、時、日、月、曜日の<b>5 つの時刻フィールド</b>があり、その後にコマンドが続きます。', run: function (a) {
        paint(a, crAll, ['lxc-cr-fields', 'lxc-cr-term']);
        crFields(a, []);
        crT(a, 2, [0], [1]);
      }, wait: 3400 },
      { line: [2, 3], say: '<b>0 2 * * 1-5</b> は「2 時 0 分、毎日、毎月、月曜から金曜」という意味です。週に ' + CR_RUN.reduce(function (s, v) { return s + v; }, 0) + ' 回バックアップし、週末は実行しません。', run: function (a) {
        paint(a, crAll, ['lxc-cr-fields', 'lxc-cr-week', 'lxc-cr-term']);
        crFields(a, [0, 1, 4]);
        crWeek(a);
        crT(a, 2, [1]);
      }, wait: 3600 },
      { line: [4], say: '<b>*/15</b> は 15 分ごとという意味です。1 時間に 4 回、1 日に ' + CR_PER_DAY + ' 回です。ヘルスチェックには向いていますが、重いジョブには多すぎます。', run: function (a) {
        paint(a, crAll, ['lxc-cr-fields', 'lxc-cr-hour', 'lxc-cr-term']);
        crFields(a, [0]);
        a.text('lxc-cr-hourt', '1 日 {n} 回実行'.replace('{n}', CR_PER_DAY));
        crT(a, 3, [2]);
      }, wait: 3400 },
      { line: [2], say: 'cron は<b>サーバーの時計</b>を使います。多くのサーバーは UTC で動いているので、そこでの 02:00 は東京では ' + CR_JST + ':00（JST = UTC+9）、つまり業務時間のまっただ中です。', run: function (a) {
        paint(a, crAll, ['lxc-cr-fields', 'lxc-cr-week', 'lxc-cr-tz', 'lxc-cr-term']);
        crFields(a, [1]);
        crWeek(a);
        a.text('lxc-cr-tzt', '02:00 UTC = <b>' + CR_JST + ':00 JST</b> · 時刻を決める前に timedatectl で確認');
        crT(a, 5, [3], [4]);
      }, wait: 3800 },
      { line: [6, 7, 8], say: 'すべてのプロセスは PATH や HOME などの<b>環境変数</b>を持っています。<b>export</b> した変数は子プロセスにコピーされます。子プロセスが親のコピーを変えることはできません。', run: function (a) {
        paint(a, crAll, ['lxc-cr-env1', 'lxc-cr-term']);
        crT(a, 8, [5, 6], [7]);
      }, wait: 3600 },
      { line: [1], say: 'cron はジョブを<b>ごく小さな環境</b>で起動します。PATH のフォルダーは ' + CR_PATH_CRON.code.length + ' 個だけ（通常は ' + CR_PATH_LOGIN.code.length + '個）で、.bashrc も読まれません。/usr/local/bin にある aws コマンドは見つかりません。', run: function (a) {
        paint(a, crAll, ['lxc-cr-env1', 'lxc-cr-env2', 'lxc-cr-term']);
        crT(a, 12, [8, 9], [11]);
      }, wait: 3800 },
      { line: [1, 2, 3], say: '対策：crontab かスクリプトの先頭で <b>PATH</b> を設定し、<b>フルパス</b>を使い、出力を &gt;&gt; file 2&gt;&amp;1 でログに送ります。そうしないと失敗は黙って消えます。', run: function (a) {
        paint(a, crAll, ['lxc-cr-env1', 'lxc-cr-env2', 'lxc-cr-term', 'lxc-cr-note']);
        crT(a, 12, [9, 10], [11]);
        note(a, 'lxc-cr-note', 'green', '信頼する前に cron と同じ条件で試しましょう：<code>env -i /bin/sh -c \'/srv/kite/bin/backup.sh\'</code> は空の環境でスクリプトを実行します。');
      }, wait: 3800 },
      { line: [10, 11, 12], say: 'systemd のマシンでは<b>タイマー</b>が今どきの選択肢です。OnCalendar=Mon..Fri 02:00 で指定し、ログはジャーナルに残り、Persistent=true ならサーバーが止まっていた間に逃したジョブも実行します。', run: function (a) {
        paint(a, crAll, ['lxc-cr-fields', 'lxc-cr-week', 'lxc-cr-term', 'lxc-cr-note']);
        crFields(a, []);
        crWeek(a);
        crT(a, 13, [12]);
        note(a, 'lxc-cr-note', 'blue', '<code>systemctl list-timers</code> で各タイマーの次回と前回の実行時刻が、<code>journalctl -u backup.service</code> でその出力がわかります。');
      }, wait: 3800 },
      { line: [0, 1, 3], say: 'スケジュールはサーバー時刻で書き、ジョブに専用の PATH を与え、翌朝読めるログを残しましょう。', run: function (a) {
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
    I('lxc-pk-repo', 408, 12, '<b>リポジトリ</b><small>deb.debian.org · 署名あり</small>', { w: 200, cls: 'lxc-box blue hidden' }) +
    I('lxc-pk-key', 620, 12, '🔑 <span id="lxc-pk-keyt"></span>', { w: 160, cls: 'lxc-box green hidden' }) +
    I('lxc-pk-idx', 408, 84, '<b>local index</b><small id="lxc-pk-idxt"></small>', { w: 140, cls: 'lxc-box gray hidden' }) +
    PK_N.map(function (p, k) { return I(pkId(k), p[1], p[2], '<b>' + esc(p[0]) + '</b><small id="' + pkId(k) + 's"></small>', { w: 120, cls: 'lxc-pkg gray hidden' }); }).join('') +
    I('lxc-pk-sum', 408, 326, '<span id="lxc-pk-sumt"></span>', { w: 372, cls: 'lxc-mono hidden' }) +
    term('lxc-pk-term', 20, 16, 370, 300) +
    noteBox('lxc-pk-note', 20, 328, 760, 58) +
    moral('lxc-pk-moral', 'インデックスを更新し、計画を読み、署名付きリポジトリからインストールする');
  var pkT = function (a, n, hi, ok) { termShow(a, 'lxc-pk-term', 'aiko@web-01:~', PK_TERM.code, n, 15, hi, ok); };
  /* graph: show packages (bool), mark new/installed, edges drawn */
  var pkPaint = function (a, graph, mode, extra) {
    var vis = ['lxc-pk-repo', 'lxc-pk-idx', 'lxc-pk-term'].concat(extra || []);
    if (graph) vis = vis.concat(PK_N.map(function (p, k) { return pkId(k); }));
    paint(a, pkAll, vis);
    PK_EDGE.code.forEach(function (e, k) { if (graph) a.draw('lxc-pk-e' + k); else a.rm('lxc-pk-e' + k, 'drawn'); });
    PK_N.forEach(function (p, k) {
      var t = 'gray', s = '';
      if (mode === 'plan') { t = p[3] === 'n' ? 'amber' : 'gray'; s = p[3] === 'n' ? '新規' : 'インストール済み'; }
      if (mode === 'done') { t = p[3] === 'n' ? 'green' : 'gray'; s = 'インストール済み'; }
      if (mode === 'purge') { t = p[3] === 'n' ? 'red' : 'gray'; s = p[3] === 'n' ? '削除' : 'インストール済み'; }
      tone(a, pkId(k), t);
      a.text(pkId(k) + 's', s);
    });
    a.text('lxc-pk-idxt', '更新済み · アップグレード {n} 件'.replace('{n}', PK_UPG));
  };

  S.push({
    level: 'adv', id: 'packages', title: 'パッケージマネージャー', pillar: 'ソフトウェア', file: 'packages.sh',
    tag: '<b>パッケージマネージャー</b>は、署名付きの<b>リポジトリ</b>からソフトウェアをインストールし、<b>依存関係</b>も取り込み、すべてのファイルを記録し、あとでまとめてアップグレードします。Debian と Ubuntu では apt、Red Hat 系では dnf です。',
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
      { line: [0], say: 'ソフトウェアは<b>リポジトリ</b>から届きます。パッケージと、その署名付き一覧を公開するサーバーです。<b>apt update</b> はその一覧（インデックス）をダウンロードするだけで、何もインストールしません。', run: function (a) {
        pkPaint(a, false, '');
        a.draw('lxc-pk-dl');
        pkT(a, 4, [0], [3]);
      }, wait: 3600 },
      { line: [0], say: 'インデックスにはすべて<b>署名</b>があります。apt は信頼する鍵で署名を確認し、途中で改ざんされた一覧を拒否します。サードパーティの鍵は、必ず提供元の公式サイトから追加しましょう。', run: function (a) {
        pkPaint(a, false, '', ['lxc-pk-key']);
        a.draw('lxc-pk-dl');
        a.text('lxc-pk-keyt', '署名 OK');
        pkT(a, 4, [1, 2]);
      }, wait: 3600 },
      { line: [1], say: '<b>apt install nginx</b> はまず<b>依存関係</b>を調べます。nginx が必要とするライブラリと、その先のライブラリです。 ' + PK_HAVE + ' 個はすでにインストール済みで共有され、 ' + PK_NEW + ' 個が新規です。', run: function (a) {
        pkPaint(a, true, 'plan', ['lxc-pk-key']);
        a.draw('lxc-pk-dl');
        a.text('lxc-pk-keyt', '署名 OK');
        pkT(a, 8, [4], [5, 6]);
      }, wait: 3800 },
      { line: [1], say: 'Y を押す前に計画を読みましょう。何がインストール・アップグレード・<b>削除</b>されるかが表示されます。その後 apt が各パッケージをダウンロード、検証、展開します。', run: function (a) {
        pkPaint(a, true, 'done', ['lxc-pk-key']);
        a.draw('lxc-pk-dl');
        a.text('lxc-pk-keyt', '署名 OK');
        pkT(a, 8, [7]);
      }, wait: 3400 },
      { line: [2, 4], say: '<b>apt upgrade</b> は手元のパッケージを新しいバージョンにします。 ' + PK_UPG + ' 件が待っていて、うち ' + PK_SEC + ' 件はセキュリティ修正です。「時間があるとき」ではなく、決まった予定でパッチを当てましょう。', run: function (a) {
        pkPaint(a, true, 'done', ['lxc-pk-sum']);
        a.draw('lxc-pk-dl');
        a.text('lxc-pk-sumt', 'アップグレード可能 {u} 件 · セキュリティ {s} 件'.replace('{u}', PK_UPG).replace('{s}', PK_SEC));
        pkT(a, 10, [8], [9]);
      }, wait: 3600 },
      { line: [3], say: 'データベースのように、不意にアップグレードされては困るパッケージは<b>ホールド</b>します。バックアップと計画を用意して、あとで意図的にアップグレードします。', run: function (a) {
        pkPaint(a, true, 'done', ['lxc-pk-sum']);
        a.draw('lxc-pk-dl');
        a.text('lxc-pk-sumt', 'アップグレード可能 {u} 件 · ホールド {h} 件：postgresql-16'.replace('{u}', PK_UPG).replace('{h}', PK_HELD));
        pkT(a, 12, [10, 11]);
      }, wait: 3400 },
      { line: [5, 6, 7], say: '<b>remove</b> はプログラムを削除しますが、/etc の設定は残します。<b>purge</b> は設定も削除します。<b>autoremove</b> はもう何にも使われていないライブラリを片付けます。', run: function (a) {
        pkPaint(a, true, 'purge');
        a.draw('lxc-pk-dl');
        pkT(a, 15, [12, 13, 14]);
      }, wait: 3600 },
      { line: [8, 9], say: 'パッケージのデータベースはすべてのファイルを把握しています。<b>dpkg -L</b> はパッケージのファイル一覧を、<b>dpkg -S</b> はファイルがどのパッケージのものかを教えてくれます。', run: function (a) {
        pkPaint(a, true, 'done', ['lxc-pk-note']);
        a.draw('lxc-pk-dl');
        pkT(a, 17, [15], [16]);
        note(a, 'lxc-pk-note', 'blue', 'プログラムを手で /usr/bin にコピーしたり、curl | sh 形式のインストーラーを混ぜたりしないこと。パッケージマネージャーは自分が入れていないものを追跡・更新・削除できません。');
      }, wait: 3800 },
      { line: [10, 11], say: 'Red Hat、Rocky、Fedora は同じ考え方の <b>dnf</b> を使います。dnf install、dnf upgrade、dnf remove、そして何が待っているかを見る dnf check-update です。', run: function (a) {
        pkPaint(a, true, 'done', ['lxc-pk-note']);
        a.draw('lxc-pk-dl');
        pkT(a, 17);
        note(a, 'lxc-pk-note', 'gray', 'apt update + apt upgrade ≈ dnf upgrade · apt install ≈ dnf install · apt remove ≈ dnf remove · dpkg -S ≈ rpm -qf');
      }, wait: 3600 },
      { line: [0, 1, 4], say: 'インデックスを更新し、計画を読み、署名付きリポジトリからインストールし、決まった予定でパッチを当てましょう。', run: function (a) {
        pkPaint(a, true, 'done', ['lxc-pk-moral']);
        a.draw('lxc-pk-dl');
        pkT(a, 17);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'shell-scripts': {
      facts: [['#!/usr/bin/env bash', 'シバン：このファイルを PATH 上の bash で実行する'],
        ['set -e / -u / -o pipefail', '失敗したら停止 / 未設定の変数で停止 / パイプのどこかで失敗したら停止'],
        ['"$var"', '必ずクォート：スペースや * を 1 つの単語の中に保つ'],
        ['$? · exit N', '直前の終了コード · コード N でスクリプトを終了（0 = 成功）'],
        ['trap … EXIT', 'スクリプトがどう終わっても後片付けを実行する'],
        ['shellcheck', 'クォートのバグなどの落とし穴を見つける静的解析ツール']],
      pitfalls: ['set -e は if の条件内や && と || でつないだコマンドでは働きません。安全網であって、エラー処理の代わりではありません。',
        'for f in $(ls) はスペースを含む名前で壊れます。代わりにグロブでループしましょう：for f in *.csv。',
        'Windows の改行（CRLF）のスクリプトは "bad interpreter" で失敗します。dos2unix で変換しましょう。'],
      uses: ['夜間のバックアップと後片付けのジョブ。', 'CI や cron が実行するデプロイ用・ヘルスチェック用スクリプト。'],
      interview: [{ q: 'set -euo pipefail は何をしますか？', a: '-e はコマンドが失敗したら終了し、-u は未設定の変数をエラーとして扱い、-o pipefail は最後のコマンドだけでなく、パイプライン内のどれかが失敗したらパイプライン全体を失敗にします。' },
        { q: 'なぜ "$f" とクォートするのですか？', a: 'クォートがないと、シェルは値をスペースで分割しグロブも展開するので、"Q3 report.csv" というファイルが 2 つの引数になってしまうからです。' }]
    },
    'systemd': {
      facts: [['ユニットファイル', '/etc/systemd/system に置く、サービスを記述する INI 形式のファイル'],
        ['daemon-reload', '変更後に systemd にユニットファイルを読み直させる'],
        ['start / stop / restart / reload', '今すぐ実行'],
        ['enable / disable', '起動時に開始する（しない）。enable --now は両方を行う'],
        ['Restart=on-failure', 'クラッシュや 0 以外の終了のあと、RestartSec 後に再起動'],
        ['StartLimitBurst / IntervalSec', '起動回数が多すぎるとあきらめる（初期設定は 10 秒に 5 回）']],
      pitfalls: ['daemon-reload せずにユニットファイルを編集する：systemd は古い版のまま動き続けます。',
        'ExecStart で & を付けたり、fork するスクリプトでサービスを起動したりする：Type=simple にして、プログラムをフォアグラウンドで動かしましょう。',
        'ログインシェルの PATH や変数に頼る：ユニットに Environment= か EnvironmentFile= を設定しましょう。'],
      uses: ['社内 API を、クラッシュや再起動を乗り越えて動かし続ける。', '誰かが何年も前に手で始めた nohup や screen のセッションを置き換える。'],
      interview: [{ q: 'systemctl start と enable の違いは何ですか？', a: 'start はサービスを今すぐ動かします。enable はターゲットにリンクして起動時に開始させます。どちらも他方を含みません。enable --now は両方を行います。' },
        { q: 'サービスが再起動を繰り返しています。どこを見ますか？', a: 'まず systemctl status で状態と最後の終了コードを、次に journalctl -u <unit> -b で各クラッシュ前後のログを見ます。上限の設定も確認し、再起動回数ではなく原因を直します。' }]
    },
    'cron-env': {
      facts: [['m h dom mon dow', '分 0-59 · 時 0-23 · 日 1-31 · 月 1-12 · 曜日 0-7（0 と 7 = 日曜）'],
        ['*/15 · 1-5 · 1,15', '15 ごと · 範囲 · リスト'],
        ['crontab -e / -l', '自分のジョブを編集 / 一覧表示。システムのジョブは /etc/cron.d にある'],
        ['export VAR', '変数を子プロセスにコピーする'],
        ['cron の PATH', 'とても短い（多くは /usr/bin:/bin）。.bashrc は読まれない'],
        ['systemd timer', 'OnCalendar= でスケジュール、ログはジャーナル、Persistent=true で取りこぼしを実行']],
      pitfalls: ['crontab の行では % が特別な意味（改行）を持ちます。date +%F では \\% とエスケープしましょう。',
        'ジョブが間隔より長くかかると 2 回の実行が重なることがあります。flock -n を使い、前の実行が続いていればスキップしましょう。',
        '夏時間のある地域では、実行が飛ばされたり 2 回になったりします（日本には夏時間はありません）。'],
      uses: ['夜間のバックアップとログの後片付け。', '15 分ごとに実行し、オンコール担当者にアラートを送るヘルスチェック。'],
      interview: [{ q: '手で実行すると動くスクリプトが、cron からだと失敗します。何を確認しますか？', a: '環境です。PATH や変数が違い、作業ディレクトリはホームで、端末もありません。フルパスを使い、PATH を設定し、出力を >> file 2>&1 でログに残し、env -i で試します。' },
        { q: 'cron ではなく systemd タイマーを使うのはどんなときですか？', a: 'ログをジャーナルに残したいとき、他のユニットへの依存関係やリソース制限を使いたいとき、Persistent=true でマシン停止中に逃したジョブを実行したいときです。' }]
    },
    'packages': {
      facts: [['apt update', 'パッケージのインデックスをダウンロード。何もインストールしない'],
        ['apt upgrade / full-upgrade', '新しいバージョンをインストール / 変更に必要なら削除も許可'],
        ['apt remove / purge', 'プログラムを削除 / 設定も削除'],
        ['apt-mark hold', 'パッケージを今のバージョンで固定する'],
        ['dpkg -L / -S', 'パッケージのファイル一覧 / ファイルを所有するパッケージ'],
        ['dnf', 'Red Hat 系での同等のツール（install、upgrade、remove、check-update）']],
      pitfalls: ['本番サーバーで思いつきの時間に apt upgrade するとサービスが再起動することがあります。作業時間を決め、一覧を読みましょう。',
        'よく知らないサードパーティのリポジトリを追加すると、次のアップグレードでその運営者にマシンの root 権限を渡すことになります。',
        'root での pip install、curl | sh のスクリプト、パッケージを混ぜると、どのツールも更新・削除できないファイルが残ります。'],
      uses: ['apt list --upgradable と変更チケットで行う、毎月のパッチ適用日。', '構成管理のパッケージ一覧から、同じ構成のサーバーを作る。'],
      interview: [{ q: 'apt update と apt upgrade の違いは何ですか？', a: 'update はリポジトリから利用可能なバージョンの一覧を更新し、upgrade はすでに入っているパッケージの新しいバージョンをインストールします。' },
        { q: 'あるファイルがどのパッケージから来たかを調べるには？', a: 'Debian や Ubuntu では dpkg -S /path/to/file、Red Hat 系では rpm -qf /path/to/file です。' }]
    }
  });
})();
