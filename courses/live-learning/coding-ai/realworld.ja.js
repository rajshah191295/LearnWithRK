/* AI Coding Assistants track — real-world lessons: security of AI-written code, measuring real
 * productivity, team workflow (PRs, CI, shared rules), and a feature shipped end to end.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (with a check that throws if it
 * drifts), and every step sets its end state explicitly, so fast-forward (a.instant) lands on the
 * same picture as live playback. CSS: realworld.css (every class and id prefixed ca4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var pc0 = function (v) { return Math.round(v * 100) + '%'; };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

  var S = [];

  /* ======================= 1. Security of AI-written code ======================= */
  /* The diff a coding agent wrote. Every line is new ("+"). Its tests pass. */
  var SC_DIFF = [
    '+import requests',
    '+import fastjsonx',
    '+API_KEY = "sk_live_9f3a7c21b8"',
    '+def find_user(name):',
    '+    q = f"SELECT * FROM users WHERE name=\'{name}\'"',
    '+    return db.execute(q)',
    '+def export(path):',
    '+    os.system("zip out.zip " + path)',
    '+def total(items):',
    '+    return sum(i.price for i in items)'
  ];
  /* the same diff after the fixes */
  var SC_FIX = {
    1: '+import json',
    2: '+API_KEY = os.environ["SHOP_API_KEY"]',
    4: '+    q = "SELECT * FROM users WHERE name = ?"',
    5: '+    return db.execute(q, (name,))',
    7: '+    subprocess.run(["zip", "out.zip", path])'
  };
  var SC_TESTS = 6;                                   /* the agent's tests: all green */
  var SC_RE = [
    /(key|token)\s*=\s*"\w{8,}/i,                      /* 0 hard-coded secret */
    /f"(SELECT|INSERT|UPDATE)/i,                /* 1 SQL built with an f-string */
    /os\.system\(|shell=True/                          /* 2 shell command from a string */
  ];
  var SC_ALLOWED = { requests: 1, json: 1, os: 1 };   /* in the lockfile */
  var scScan = function (diff) {
    var found = [];
    diff.forEach(function (line, n) {
      if (line.charAt(0) !== '+') return;
      var code = line.slice(1);
      SC_RE.forEach(function (re, i) { if (re.test(code)) found.push({ n: n, r: i }); });
      var m = /^\s*import (\w+)/.exec(code);
      if (m && !SC_ALLOWED[m[1]]) found.push({ n: n, r: 3 });   /* 3 unknown (invented) package */
    });
    return found;
  };
  var SC_FOUND = scScan(SC_DIFF);
  var SC_FIXED = SC_DIFF.map(function (l, n) { return SC_FIX[n] || l; });
  var SC_AFTER = scScan(SC_FIXED);
  var SC_LINE = range(4).map(function (i) { return SC_FOUND.filter(function (f) { return f.r === i; })[0].n; });
  var SC_N = SC_DIFF.length, SC_NF = SC_FOUND.length;
  if (SC_FOUND.map(function (f) { return f.n + ':' + f.r; }).join() !== '1:3,2:0,4:1,7:2' || SC_AFTER.length !== 0 ||
    SC_N !== 10 || SC_NF !== 4 || SC_LINE.join() !== '2,4,7,1') throw new Error('secure-ai-code: data');

  var SC_CHK = ['ハードコードされたシークレット', 'SQL インジェクション', 'シェルインジェクション', 'でっち上げのパッケージ'];
  var SC_WHY = [
    { risk: 'このキーは git の履歴に永久に残ります。リポジトリを読める人なら誰でも使えてしまいます。',
      fix: 'キーをローテーションし、環境変数から読み込みます。' },
    { risk: '<code>x\' OR \'1\'=\'1</code> のような名前を入れると、クエリが「全ユーザーを返す」に変わってしまいます。',
      fix: 'パラメータを使います：<code>execute(q, (name,))</code>。' },
    { risk: '<code>a; rm -rf ~</code> のようなパスを渡すと、サーバー上で 2 つ目のコマンドが実行されます。',
      fix: '<code>subprocess.run</code> にリストを渡し、シェルを使いません。' },
    { risk: 'このパッケージは存在しません。モデルはありそうな名前をでっち上げ、攻撃者はその名前でマルウェアを公開します。',
      fix: 'レジストリとロックファイルを確認し、既知のパッケージを使います。' }
  ];
  var scLineEl = function (n) { return 'ca4-s-d' + n; };
  var scHit = function (a, i, anim) {
    var n = SC_LINE[i];
    tone(a, scLineEl(n), 'red'); a.add(scLineEl(n), 'ca4-hit');
    tone(a, 'ca4-s-c' + i, 'red');
    (anim ? a.set : a.text)('ca4-s-c' + i + 'v', '1 件検出');
  };
  var scWhy = function (a, k) { a.hide(ids('ca4-s-w', 5)); if (k >= 0) a.show('ca4-s-w' + k); };
  var scBase = function (a, upto) {          /* diff + tests shown, checks 0..upto-1 flagged */
    a.show('ca4-s-hd ca4-s-tests'); a.show(ids('ca4-s-d', SC_N));
    if (upto < 0) return;
    a.show('ca4-s-cl'); a.show(ids('ca4-s-c', 4));
    range(4).forEach(function (i) {
      if (i < upto) scHit(a, i, false);
      else { tone(a, 'ca4-s-c' + i, 'gray'); a.text('ca4-s-c' + i + 'v', '待機中'); }
    });
  };

  S.push({
    level: 'pro', id: 'secure-ai-code', title: 'AI が書いたコードのセキュリティ', pillar: 'セキュリティ', file: 'scan_diff.py',
    tag: 'AI のコードはすべてのテストに合格しても、<b>シークレット</b>を漏らしたり、<b>インジェクション</b>を許したり、<b>存在しない</b>パッケージを import したりすることがあります。マージ前にすべての差分をスキャンしましょう。',
    code: [
      'import re',
      'RULES = {',
      '    "secret": r\'(key|token)\\s*=\\s*"\\w{8,}\',',
      '    "sql-injection": r\'f"(SELECT|INSERT|UPDATE)\',',
      '    "shell-injection": r\'os\\.system\\(|shell=True\',',
      '}',
      'ALLOWED = {"requests", "json", "os"}  # lockfile',
      'def scan(diff):',
      '    found = []',
      '    for n, line in enumerate(diff):',
      '        if not line.startswith("+"):',
      '            continue           # new code only',
      '        code = line[1:]',
      '        for name, rx in RULES.items():',
      '            if re.search(rx, code, re.I):',
      '                found.append((n, name))',
      '        m = re.match(r\'\\s*import (\\w+)\', code)',
      '        if m and m.group(1) not in ALLOWED:',
      '            found.append((n, "unknown-package"))',
      '    return found',
      '',
      'assert run_tests(agent_diff).ok  # it works...',
      'findings = scan(agent_diff)      # ...is it safe?',
      'if findings:',
      '    block_merge(findings)        # fix, rescan'
    ].join('\n'),
    html: svg() +
      I('ca4-s-hd', 20, 14, 'ai_change.diff · コーディングエージェントが作成', { cls: 'label hidden' }) +
      SC_DIFF.map(function (l, n) {
        return I(scLineEl(n), 20, 40 + n * 26, '<i>' + (n + 1) + '</i><code id="' + scLineEl(n) + 't">' + esc(l) + '</code>',
          { w: 432, h: 23, cls: 'ca4-dl gray hidden' });
      }).join('') +
      I('ca4-s-tests', 20, 306, '✓ <b>' + SC_TESTS + ' / ' + SC_TESTS + ' 件のテストに合格</b> · エージェントは「完了」と報告',
        { w: 432, cls: 'ca4-note green hidden' }) +
      I('ca4-s-cl', 472, 14, 'セキュリティスキャン · 追加された全行', { cls: 'label hidden' }) +
      SC_CHK.map(function (c, i) {
        return I('ca4-s-c' + i, 472, 40 + i * 38, '<b>' + c + '</b><span class="ca4-bd" id="ca4-s-c' + i + 'v">待機中</span>',
          { w: 308, h: 32, cls: 'ca4-chk gray hidden' });
      }).join('') +
      SC_WHY.map(function (w, i) {
        return I('ca4-s-w' + i, 472, 200, '<div class="hd">行 ' + (SC_LINE[i] + 1) + ' · ' + SC_CHK[i] + '</div>' +
          '<div class="ca4-kv"><i>リスク</i><span>' + w.risk + '</span></div>' +
          '<div class="ca4-kv"><i>修正</i><span>' + w.fix + '</span></div>', { w: 308, cls: 'card red hidden' });
      }).join('') +
      I('ca4-s-w4', 472, 200, '<div class="hd">多層防御</div>' +
        '<div class="ca4-kv"><i>1</i><span>エージェントはサンドボックス内で<b>本物のシークレットなし</b>で作業します。</span></div>' +
        '<div class="ca4-kv"><i>2</i><span><b>CI のスキャナー</b>がすべての差分をチェックします。</span></div>' +
        '<div class="ca4-kv"><i>3</i><span>新しいパッケージはロックファイルへの追加に<b>承認</b>が必要です。</span></div>' +
        '<div class="ca4-kv"><i>4</i><span>マージ前に、すべての差分を<b>人が読みます</b>。</span></div>', { w: 308, cls: 'card purple hidden' }) +
      I('ca4-s-vd', 20, 348, '<b id="ca4-s-vdt">–</b>', { w: 432, h: 34, cls: 'ca4-verdict gray hidden' }) +
      moral('ca4-s-moral', 398, 'テストの合格は「動く」ことの証明であって、「安全」の証明ではない'),
    steps: [
      { line: [21], say: 'コーディングエージェントがタスクを完了しました。<b>' + SC_N + ' 行の新規コード</b>で、<b>' + SC_TESTS + ' 件のテストもすべて合格</b>しています。このまま出荷しますか？', run: function (a) {
        a.show('ca4-s-hd');
        SC_DIFF.forEach(function (l, n) { a.later(60 * n, function () { a.show(scLineEl(n)); }); });
        a.later(800, function () { a.show('ca4-s-tests'); });
      }, wait: 2800 },
      { line: [2, 7, 8, 9, 10, 11, 12, 13, 14, 15, 22], say: 'まず、追加された行をすべてスキャンします。行 ' + (SC_LINE[0] + 1) + ' には本物の <b>API キー</b>がコードに直接書かれています。', run: function (a) {
        scBase(a, 0);
        a.later(400, function () { scHit(a, 0, true); scWhy(a, 0); });
      }, wait: 3400 },
      { line: [3, 14, 15], say: '行 ' + (SC_LINE[1] + 1) + ' は、ユーザー入力から f-string で SQL を組み立てています。<b>SQL インジェクション</b>です。変な名前 1 つで全ユーザーを読み出せてしまいます。', run: function (a) {
        scBase(a, 1); scWhy(a, 0);
        a.later(300, function () { scHit(a, 1, true); scWhy(a, 1); });
      }, wait: 3400 },
      { line: [4, 14, 15], say: '行 ' + (SC_LINE[2] + 1) + ' は、パスをシェルコマンドに連結しています。<b>コマンドインジェクション</b>です。', run: function (a) {
        scBase(a, 2); scWhy(a, 1);
        a.later(300, function () { scHit(a, 2, true); scWhy(a, 2); });
      }, wait: 3200 },
      { line: [6, 16, 17, 18], say: '行 ' + (SC_LINE[3] + 1) + ' は <b>fastjsonx</b> を import しています。ロックファイルになく、実在しないパッケージです。でっち上げの名前は、偽パッケージへの入り口になります。', run: function (a) {
        scBase(a, 3); scWhy(a, 2);
        a.later(300, function () { scHit(a, 3, true); scWhy(a, 3); });
      }, wait: 3800 },
      { line: [22, 23, 24], say: '<b>' + SC_NF + ' 件の問題が ' + SC_N + ' 行の中に</b>見つかりました。それでもテストはすべて合格していました。修正されるまでマージはブロックされます。', run: function (a) {
        scBase(a, 4); scWhy(a, 3);
        a.show('ca4-s-vd');
        tone(a, 'ca4-s-vd', 'red');
        a.set('ca4-s-vdt', '✗ マージをブロック · ' + SC_NF + ' 件の指摘');
      }, wait: 3200 },
      { line: [19, 22, 24], say: '1 つずつ修正し（キーは環境変数から、クエリはパラメータで、シェルは使わず、既知のパッケージを使う）、<b>再スキャン</b>します。結果は ' + SC_AFTER.length + ' 件です。', run: function (a) {
        scBase(a, 4); scWhy(a, -1);
        a.show('ca4-s-vd');
        Object.keys(SC_FIX).forEach(function (k, j) {
          var n = +k;
          a.later(150 * j, function () {
            a.set(scLineEl(n) + 't', esc(SC_FIX[n]));
            a.rm(scLineEl(n), 'ca4-hit'); tone(a, scLineEl(n), 'green');
          });
        });
        a.later(900, function () {
          range(4).forEach(function (i) { tone(a, 'ca4-s-c' + i, 'green'); a.set('ca4-s-c' + i + 'v', '0 件'); });
          tone(a, 'ca4-s-vd', 'green');
          a.set('ca4-s-vdt', '✓ スキャン問題なし · 次は人がレビュー');
        });
      }, wait: 3600 },
      { line: [6, 21, 22], say: 'スキャナー 1 つでは不十分です。<b>多層</b>で守ります：エージェントにシークレットを渡さない、CI でスキャンする、承認済みパッケージだけを使う、そして人が差分を読む。', run: function (a) {
        Object.keys(SC_FIX).forEach(function (k) { var n = +k; a.text(scLineEl(n) + 't', esc(SC_FIX[n])); a.rm(scLineEl(n), 'ca4-hit'); tone(a, scLineEl(n), 'green'); });
        range(4).forEach(function (i) { tone(a, 'ca4-s-c' + i, 'green'); a.text('ca4-s-c' + i + 'v', '0 件'); });
        tone(a, 'ca4-s-vd', 'green'); a.text('ca4-s-vdt', '✓ スキャン問題なし · 次は人がレビュー');
        scWhy(a, 4);
      }, wait: 3600 },
      { line: [21, 22], say: 'テストは「動くか？」に答えます。セキュリティは「ほかに何を許してしまうか？」を問います。AI の差分ごとに両方を問いましょう。', run: function (a) {
        scWhy(a, 4);
        a.show('ca4-s-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Measuring real productivity ======================= */
  /* Merged PRs of one team (fictional "ShopCo web team") in three months.
     lines = lines changed, lead = hours from first commit to production,
     wait = hours waiting for review, bug = 1 if it broke something in production. */
  var MI_P = [
    { key: 'march', name: '3 月', sub: 'アシスタントなし', prs: [
      { lines: 120, lead: 30, wait: 6, bug: 0 }, { lines: 80, lead: 26, wait: 5, bug: 1 }, { lines: 150, lead: 40, wait: 8, bug: 0 },
      { lines: 90, lead: 22, wait: 4, bug: 0 }, { lines: 110, lead: 34, wait: 7, bug: 0 }, { lines: 60, lead: 20, wait: 4, bug: 0 }] },
    { key: 'april', name: '4 月', sub: 'アシスタントあり・ルールなし', prs: [
      { lines: 600, lead: 44, wait: 16, bug: 1 }, { lines: 420, lead: 38, wait: 12, bug: 0 }, { lines: 750, lead: 60, wait: 22, bug: 1 },
      { lines: 380, lead: 36, wait: 10, bug: 0 }, { lines: 520, lead: 52, wait: 18, bug: 1 }, { lines: 690, lead: 48, wait: 20, bug: 0 }] },
    { key: 'june', name: '6 月', sub: 'アシスタント + チームのルール', prs: [
      { lines: 90, lead: 14, wait: 3, bug: 0 }, { lines: 120, lead: 18, wait: 4, bug: 0 }, { lines: 70, lead: 12, wait: 2, bug: 0 },
      { lines: 110, lead: 16, wait: 3, bug: 1 }, { lines: 80, lead: 20, wait: 5, bug: 0 }, { lines: 100, lead: 10, wait: 2, bug: 0 },
      { lines: 60, lead: 15, wait: 3, bug: 0 }, { lines: 130, lead: 13, wait: 4, bug: 0 }] }
  ];
  var MI_RULE_MAX = 200;
  var median = function (arr) {
    var s = arr.slice().sort(function (x, y) { return x - y; }), m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  var MI_R = MI_P.map(function (p) {
    var pr = p.prs, n = pr.length;
    return {
      prs: n,
      lines: sum(pr.map(function (x) { return x.lines; })),
      lead: median(pr.map(function (x) { return x.lead; })),
      wait: median(pr.map(function (x) { return x.wait; })),
      def: sum(pr.map(function (x) { return x.bug; })) / n
    };
  });
  var MI_LMAX = Math.max.apply(null, [].concat.apply([], MI_P.map(function (p) { return p.prs.map(function (x) { return x.lead; }); })));
  var MI_XL = MI_R[1].lines / MI_R[0].lines, MI_XF = MI_R[1].lead / MI_R[2].lead;
  var MI_JUNE_OK = MI_P[2].prs.every(function (x) { return x.lines < MI_RULE_MAX; });
  if (MI_R.map(function (r) { return [r.prs, r.lines, r.lead, r.wait, pc0(r.def)].join('/'); }).join(' ') !==
    '6/610/28/5.5/17% 6/3360/46/17/50% 8/760/14.5/3/13%' || MI_LMAX !== 60 || MI_XL.toFixed(1) !== '5.5' ||
    Math.round(MI_XF) !== 3 || !MI_JUNE_OK) throw new Error('measuring-impact: data');

  var hrs = function (v) { return (v % 1 ? v.toFixed(1) : String(v)) + ' h'; };
  var MI_ROWS = [
    { k: 'prs', label: 'マージされた PR', f: String },
    { k: 'lines', label: '変更行数', f: fmt },
    { k: 'lead', label: 'リードタイム中央値', f: hrs },
    { k: 'wait', label: 'レビュー待ち中央値', f: hrs },
    { k: 'def', label: '本番障害の割合', f: pc0 }
  ];
  var miV = function (r, c) { return 'ca4-m-v' + r + c; };
  var miCol = function (a, c, anim) {
    a.show('ca4-m-h' + c);
    MI_ROWS.forEach(function (row, r) { (anim ? a.set : a.text)(miV(r, c), row.f(MI_R[c][row.k])); });
  };
  var miPanel = function (a, c) {
    a.show('ca4-m-p' + c);
    MI_P[c].prs.forEach(function (x, j) { a.css('ca4-m-b' + c + j, 'width', pct(x.lead / MI_LMAX)); });
  };
  var miBugs = function (a, c, on) {
    MI_P[c].prs.forEach(function (x, j) { if (x.bug) { if (on) a.add('ca4-m-x' + c + j, 'ca4-on'); else a.rm('ca4-m-x' + c + j, 'ca4-on'); } });
  };
  var miMark = function (a, r, cols, t) { cols.forEach(function (c) { tone(a, miV(r, c), t); a.add(miV(r, c), 'ca4-mark'); }); };
  var miUnmark = function (a) { MI_ROWS.forEach(function (row, r) { range(3).forEach(function (c) { tone(a, miV(r, c), null); a.rm(miV(r, c), 'ca4-mark'); }); }); };

  S.push({
    level: 'pro', id: 'measuring-impact', title: '本当の生産性を測る', pillar: '評価指標', file: 'team_report.py',
    tag: 'アシスタントを使うとコード行数はすぐに増えます。ユーザーが実感するもので評価しましょう：<b>リードタイム</b>、<b>レビュー時間</b>、<b>欠陥</b>。',
    code: [
      'from statistics import median',
      '',
      'def report(prs):          # one month of PRs',
      '    n = len(prs)',
      '    return {',
      '      "prs": n,                  # throughput',
      '      "lines": sum(p.lines for p in prs),',
      '      "lead": median(p.lead_h for p in prs),',
      '      "wait": median(p.wait_h for p in prs),',
      '      "broke": sum(p.broke for p in prs) / n}',
      '',
      'march = report(PRS["2026-03"])  # no AI',
      'april = report(PRS["2026-04"])  # AI only',
      '',
      'TEAM_RULES = ["each PR under 200 lines",',
      '              "tests first",',
      '              "a person reads every diff"]',
      'june = report(PRS["2026-06"])   # AI + rules',
      '',
      'for k in ["prs", "lead", "wait", "broke"]:',
      '    print(k, march[k], april[k], june[k])'
    ].join('\n'),
    html: svg() +
      MI_P.map(function (p, c) {
        return I('ca4-m-p' + c, 20 + c * 260, 40, '<div class="hd">' + p.name + ' · ' + p.sub + '</div>' +
          '<div class="ca4-pk"><span>PR ごとのリードタイム</span><span>' + MI_LMAX + ' h</span></div>' +
          p.prs.map(function (x, j) {
            return '<div class="ca4-pr"><span class="ca4-tk"><i id="ca4-m-b' + c + j + '"></i></span><b>' + x.lead + ' h</b>' +
              '<em class="ca4-x" id="ca4-m-x' + c + j + '"></em></div>';
          }).join(''), { w: 240, h: 184, cls: 'card ' + (c === 0 ? 'gray' : c === 1 ? 'amber' : 'green') + ' ca4-pnl hidden' });
      }).join('') +
      I('ca4-m-rules', 540, 40, '<div class="hd">チームのルール · 5 月から</div>' +
        '<div class="ca4-kv"><i>1</i><span>各 PR は <b>' + MI_RULE_MAX + ' 行未満</b>。</span></div>' +
        '<div class="ca4-kv"><i>2</i><span><b>テストを先に</b>書き、それからコードを頼む。</span></div>' +
        '<div class="ca4-kv"><i>3</i><span><b>すべての差分を人が読む</b>。</span></div>', { w: 240, h: 184, cls: 'card purple hidden' }) +
      I('ca4-m-sc', 20, 234, '<div class="ca4-sc"><em></em>' +
        MI_P.map(function (p, c) { return '<em id="ca4-m-h' + c + '" class="hidden">' + p.name + '</em>'; }).join('') +
        MI_ROWS.map(function (row, r) {
          return '<i id="ca4-m-l' + r + '">' + row.label + '</i>' + range(3).map(function (c) { return '<b id="' + miV(r, c) + '"></b>'; }).join('');
        }).join('') + '</div>', { w: 760, cls: 'card blue hidden' }) +
      moral('ca4-m-moral', 404, 'コード行数ではなく、流れと品質を測る'),
    steps: [
      { line: [2, 3, 4, 5, 6, 7, 8, 9, 11], say: 'アシスタント導入前の 3 月：<b>' + MI_R[0].prs + ' 件の PR</b>、最初のコミットから本番までのリードタイム中央値は <b>' + hrs(MI_R[0].lead) +
        '</b> でした。', run: function (a) {
        miPanel(a, 0);
        a.show('ca4-m-sc');
        miCol(a, 0, true);
      }, wait: 3000 },
      { line: [6, 12], say: '4 月、ルールなしでアシスタントを使うと、変更行数が急増しました： ' + fmt(MI_R[0].lines) + ' → <b>' + fmt(MI_R[1].lines) +
        '</b> — ' + MI_XL.toFixed(1) + '倍です。大きな成果に見えます。', run: function (a) {
        miPanel(a, 0); a.show('ca4-m-sc'); miCol(a, 0, false);
        miPanel(a, 1); miCol(a, 1, true);
        miMark(a, 1, [1], 'amber');
      }, wait: 3200 },
      { line: [7], say: 'しかし、リードタイムの中央値は<b>悪化</b>しました： ' + hrs(MI_R[0].lead) + ' → <b>' + hrs(MI_R[1].lead) + '</b>。ユーザーは変更 1 つごとに、より長く待たされました。', run: function (a) {
        miUnmark(a);
        miMark(a, 2, [0], 'gray'); miMark(a, 2, [1], 'red');
      }, wait: 3200 },
      { line: [8], say: 'なぜでしょう？大きな AI の差分はレビュー待ちの列に並びます：<b>' + hrs(MI_R[0].wait) + ' → ' + hrs(MI_R[1].wait) + '</b>。書くのは速くなりましたが、レビューがボトルネックになりました。', run: function (a) {
        miUnmark(a);
        miMark(a, 2, [1], 'red'); miMark(a, 3, [0], 'gray'); miMark(a, 3, [1], 'red');
      }, wait: 3400 },
      { line: [9], say: 'さらに、本番を壊す変更も増えました：PR の <b>' + pc0(MI_R[0].def) + ' → ' + pc0(MI_R[1].def) + '</b>。大きな差分は、疲れたレビュアーからバグを隠してしまいます。', run: function (a) {
        miUnmark(a);
        miMark(a, 2, [1], 'red'); miMark(a, 3, [1], 'red'); miMark(a, 4, [0], 'gray'); miMark(a, 4, [1], 'red');
        miBugs(a, 0, true);
        a.later(300, function () { miBugs(a, 1, true); });
      }, wait: 3400 },
      { line: [14, 15, 16], say: '5 月、チームは<b>3 つのルール</b>に合意しました：PR は小さく、テストを先に、そしてすべての差分を人が読む。', run: function (a) {
        miUnmark(a); miBugs(a, 0, true); miBugs(a, 1, true);
        a.show('ca4-m-rules');
      }, wait: 3000 },
      { line: [17], say: '6 月：<b>' + MI_R[2].prs + ' 件の PR</b>、リードタイム <b>' + hrs(MI_R[2].lead) + '</b>、レビュー待ち <b>' + hrs(MI_R[2].wait) +
        '</b>、本番を壊した PR はわずか ' + pc0(MI_R[2].def) + ' でした。', run: function (a) {
        miUnmark(a); miBugs(a, 0, true); miBugs(a, 1, true);
        a.hide('ca4-m-rules');
        miPanel(a, 2); miBugs(a, 2, true);
        miCol(a, 2, true);
      }, wait: 3400 },
      { line: [19, 20], say: '6 月は 4 月よりずっと少ない行数しか変更していないのに、より多くの PR を出荷し、約 <b>' + Math.round(MI_XF) + '倍速く</b>、欠陥も減りました。行数は最初から目標ではなかったのです。', run: function (a) {
        a.hide('ca4-m-rules'); miPanel(a, 2); miBugs(a, 0, true); miBugs(a, 1, true); miBugs(a, 2, true); miCol(a, 2, false);
        miUnmark(a);
        [0, 2, 3, 4].forEach(function (r) { miMark(a, r, [2], 'green'); });
        a.add('ca4-m-l1', 'ca4-strike');
      }, wait: 3600 },
      { line: [19, 20], say: 'ユーザーとチームが実感するもの（本番までの速さ、待ち時間、品質）を数え、開発者に作業の手応えも聞きましょう。', run: function (a) {
        a.add('ca4-m-l1', 'ca4-strike');
        a.show('ca4-m-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Team workflow: PRs, CI & shared rules ======================= */
  var TW_MAX = 400;
  var TW_GATES = ['lint', 'tests', 'scan', '≤' + TW_MAX, 'tests+', 'review'];
  var TW_PR = [
    { n: 101, who: 'Ana', lines: 180, lint: true, tests: true, findings: 0, testFiles: 2, approver: 'Ben' },
    { n: 102, who: 'Ben', lines: 1240, lint: true, tests: true, findings: 1, testFiles: 3, approver: null },
    { n: 103, who: 'Chen', lines: 90, lint: false, tests: true, findings: 0, testFiles: 0, approver: 'Chen' }
  ];
  /* after the fixes: #102 is split (first slice shown, secret moved out), #103 gets a test and a real reviewer */
  var TW_FIXED = [
    TW_PR[0],
    { n: 102, who: 'Ben', lines: 380, lint: true, tests: true, findings: 0, testFiles: 2, approver: 'Chen', split: 3 },
    { n: 103, who: 'Chen', lines: 110, lint: true, tests: true, findings: 0, testFiles: 1, approver: 'Ana' }
  ];
  var twCheck = function (p) {
    return [p.lint, p.tests, p.findings === 0, p.lines <= TW_MAX, p.testFiles > 0, !!p.approver && p.approver !== p.who];
  };
  var twBits = function (p) { return twCheck(p).map(function (b) { return b ? 1 : 0; }).join(''); };
  var TW_C0 = TW_PR.map(twCheck), TW_C1 = TW_FIXED.map(twCheck);
  var twOk = function (c) { return c.every(Boolean); };
  var TW_M0 = TW_C0.filter(twOk).length, TW_M1 = TW_C1.filter(twOk).length;
  if (TW_PR.map(twBits).join() !== '111111,110010,011100' || TW_FIXED.map(twBits).join() !== '111111,111111,111111' ||
    TW_M0 !== 1 || TW_M1 !== 3 || TW_GATES.length !== 6) throw new Error('team-workflow: data');

  var twLabel = function (p) {
    return '<b>#' + p.n + '</b><small>' + p.who + ' + エージェント · ' + fmt(p.lines) + ' 行' + (p.split ? ' · 1 / ' + p.split : '') + '</small>';
  };
  var twCell = function (r, g) { return 'ca4-t-c' + r + g; };
  var twFill = function (a, r, checks, anim) {
    checks.forEach(function (ok, g) {
      var id = twCell(r, g);
      (anim ? a.set : a.text)(id, ok ? '✓' : '✗');
      a.add(id, 'ca4-on'); tone(a, id, ok ? 'green' : 'red');
    });
  };
  var twRes = function (a, r, checks, anim) {
    var ok = twOk(checks), id = 'ca4-t-r' + r;
    (anim ? a.set : a.text)(id + 'v', ok ? 'マージ済み' : 'ブロック');
    tone(a, id + 'v', ok ? 'green' : 'red');
    tone(a, id, ok ? 'green' : 'red');
  };
  var twRow = function (a, r, upto) {       /* CI gates 0..upto-1 of the first version of PR r */
    a.show('ca4-t-r' + r);
    twFill(a, r, TW_C0[r].slice(0, upto), false);
  };

  S.push({
    level: 'pro', id: 'team-workflow', title: 'チームのワークフロー：PR、CI と共有ルール', pillar: 'チームワーク', file: 'merge_rules.py',
    tag: 'チームでは、AI による変更もすべて同じ道を通ります：共有のルールファイル、小さな PR、CI の自動チェック、そして承認する<b>もう 1 人</b>。',
    code: [
      '# rules + CI live in the repo: the same',
      '# for every person and every agent',
      'RULES = read("project_rules.md")',
      'MAX_LINES = 400',
      '',
      'def ci(pr):                 # on every push',
      '    return {"lint": lint(pr),',
      '            "tests": run_tests(pr),',
      '            "scan": not scan(pr.diff),',
      '            "size": pr.lines <= MAX_LINES,',
      '            "tests+": len(pr.test_files) > 0}',
      '',
      'def can_merge(pr):',
      '    checks = ci(pr)',
      '    checks["review"] = (pr.approver and',
      '                        pr.approver != pr.author)',
      '    return all(checks.values()), checks',
      '',
      'PR_TEMPLATE = ["What and why?",',
      '               "How was it tested?",',
      '               "AI-assisted? What did you check?"]',
      '',
      'def after_review(comment):',
      '    if comment.seen_before:      # again?',
      '        RULES.append(comment.rule)  # teach all'
    ].join('\n'),
    html: svg() +
      I('ca4-t-rules', 20, 16, '<div class="hd">project_rules.md</div>' +
        '<div class="ca4-rl">「完了」と言う前にテストを実行する。</div>' +
        '<div class="ca4-rl">各 PR は ' + TW_MAX + ' 行未満に保つ。</div>' +
        '<div class="ca4-rl">コードにシークレットを書かない。</div>' +
        '<div class="ca4-rl ca4-new hidden" id="ca4-t-new">金額は Decimal を使い、float は使わない。 <em>新規</em></div>' +
        '<div class="ca4-sm">リポジトリ内 · すべての人とエージェントが読む</div>', { w: 228, cls: 'card purple hidden' }) +
      I('ca4-t-gh', 266, 40, '<span class="ca4-pl">プルリクエスト</span>' +
        TW_GATES.map(function (g) { return '<span class="ca4-gn">' + g + '</span>'; }).join('') + '<span class="ca4-rs">結果</span>',
        { w: 514, h: 22, cls: 'ca4-grow ca4-ghead hidden' }) +
      TW_PR.map(function (p, r) {
        return I('ca4-t-r' + r, 266, 66 + r * 48, '<span class="ca4-pl" id="ca4-t-r' + r + 'l">' + twLabel(p) + '</span>' +
          TW_GATES.map(function (g, k) { return '<span class="ca4-cell" id="' + twCell(r, k) + '"></span>'; }).join('') +
          '<span class="ca4-rs"><b class="ca4-bd" id="ca4-t-r' + r + 'v">–</b></span>', { w: 514, h: 42, cls: 'ca4-grow gray hidden' });
      }).join('') +
      I('ca4-t-cnt', 266, 212, '', { w: 514, cls: 'label hidden' }) +
      I('ca4-t-tpl', 20, 246, '<div class="hd">PR の説明 · テンプレート</div>' +
        '<div class="field"><i>何を・なぜ</i><b>注文履歴ページ</b></div>' +
        '<div class="field"><i>テスト方法</i><b>新規テスト 2 件 + 手動確認</b></div>' +
        '<div class="field"><i>AI 支援</i><b>あり · 全差分を確認済み</b></div>', { w: 360, cls: 'card blue hidden' }) +
      I('ca4-t-fb', 400, 246, '<div class="hd">レビュー → 共有ルール</div>' +
        '<div class="ca4-kv"><i>#103</i><span>レビュアー：「価格に float を使っている」 — 今月<b>2 回目</b>の指摘。</span></div>' +
        '<div class="ca4-kv"><i>対策</i><span><b>project_rules.md</b> に 1 行追加します。今後のエージェントセッションはすべてこれを読みます。</span></div>', { w: 380, cls: 'card amber hidden' }) +
      moral('ca4-t-moral', 400, '人もエージェントも、同じ道、同じルール'),
    steps: [
      { line: [0, 1, 2, 3], say: 'チームはルールを<b>リポジトリ内</b>に置きます。すべての人とすべてのエージェントセッションが読むプロジェクト指示ファイルです。', run: function (a) {
        a.show('ca4-t-rules');
      }, wait: 2800 },
      { line: [5, 6, 7, 8, 9, 10], say: 'Ana がエージェントの助けを借りて PR #101 を作成します。push のたびに、CI は同じ <b>' + (TW_GATES.length - 1) + ' つのチェック</b>を実行します：lint、テスト、セキュリティスキャン、サイズ、「テストは変更されたか？」。', run: function (a) {
        a.show('ca4-t-rules ca4-t-gh');
        twRow(a, 0, 0);
        range(5).forEach(function (g) { a.later(200 * g, function () { twFill(a, 0, TW_C0[0].slice(0, g + 1), false); }); });
      }, wait: 3200 },
      { line: [12, 13, 14, 15, 16], say: 'CI がグリーンなだけでは不十分です。<b>もう 1 人</b>の承認が必要です。Ben がレビューして承認し、#101 がマージされます。', run: function (a) {
        twRow(a, 0, 5);
        a.later(300, function () { twFill(a, 0, TW_C0[0], true); twRes(a, 0, TW_C0[0], true); });
      }, wait: 3000 },
      { line: [8, 9, 14], say: 'PR #102 は 1 つの長いエージェントセッションから生まれました：<b>' + fmt(TW_PR[1].lines) + ' 行</b>、スキャンでシークレットが見つかり、レビュアーもまだいません。これでは誰もまともにレビューできません。', run: function (a) {
        twRow(a, 0, 6); twRes(a, 0, TW_C0[0], false);
        twRow(a, 1, 0);
        a.later(300, function () { twFill(a, 1, TW_C0[1], true); twRes(a, 1, TW_C0[1], true); });
      }, wait: 3600 },
      { line: [6, 10, 15], say: 'PR #103 は lint に失敗し、<b>テストを追加しておらず</b>、作成者自身が承認しています。自己承認は数に入りません。', run: function (a) {
        twRow(a, 0, 6); twRes(a, 0, TW_C0[0], false);
        twRow(a, 1, 6); twRes(a, 1, TW_C0[1], false);
        twRow(a, 2, 0);
        a.later(300, function () { twFill(a, 2, TW_C0[2], true); twRes(a, 2, TW_C0[2], true); });
      }, wait: 3400 },
      { line: [18, 19, 20], say: '<b>' + TW_M0 + ' / ' + TW_PR.length + '</b> だけがマージ可能です。PR テンプレートでは、どうテストしたか、手作業で何を確認したかも問われます。', run: function (a) {
        range(3).forEach(function (r) { twRow(a, r, 6); twRes(a, r, TW_C0[r], false); });
        a.show('ca4-t-cnt'); a.set('ca4-t-cnt', 'マージ可能：<b>' + TW_M0 + ' / ' + TW_PR.length + '</b>');
        a.show('ca4-t-tpl');
      }, wait: 3400 },
      { line: [9, 14, 15, 16], say: '修正して再挑戦：#102 を<b>分割して PR ' + TW_FIXED[1].split + ' 本に</b>し、それぞれ ' + TW_MAX + ' 行未満にしてシークレットも削除しました。#103 にはテストと本物のレビュアーが付きます。', run: function (a) {
        a.show('ca4-t-tpl ca4-t-cnt');
        range(3).forEach(function (r) { twRow(a, r, 6); twRes(a, r, TW_C0[r], false); });
        a.text('ca4-t-cnt', 'マージ可能：<b>' + TW_M0 + ' / ' + TW_PR.length + '</b>');
        a.later(300, function () {
          [1, 2].forEach(function (r) {
            a.set('ca4-t-r' + r + 'l', twLabel(TW_FIXED[r]));
            twFill(a, r, TW_C1[r], true); twRes(a, r, TW_C1[r], true);
          });
          a.set('ca4-t-cnt', 'マージ可能：<b>' + TW_M1 + ' / ' + TW_FIXED.length + '</b>');
        });
      }, wait: 3600 },
      { line: [22, 23, 24], say: '何度も繰り返されるレビューコメントは<b>共有ルール</b>になります。次のエージェントセッションは、コードを書く前にそれを読みます。', run: function (a) {
        a.show('ca4-t-tpl ca4-t-cnt');
        [1, 2].forEach(function (r) { a.text('ca4-t-r' + r + 'l', twLabel(TW_FIXED[r])); twFill(a, r, TW_C1[r], false); twRes(a, r, TW_C1[r], false); });
        a.text('ca4-t-cnt', 'マージ可能：<b>' + TW_M1 + ' / ' + TW_FIXED.length + '</b>');
        a.show('ca4-t-fb');
        a.later(600, function () { a.show('ca4-t-new'); a.add('ca4-t-rules', 'glow'); });
      }, wait: 3600 },
      { line: [2, 12], say: 'AI のコードに特別なレーンはありません。誰にとっても、同じ小さな PR、同じチェック、同じ人による承認です。', run: function (a) {
        a.show('ca4-t-fb ca4-t-new');
        a.rm('ca4-t-rules', 'glow');
        a.show('ca4-t-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Case study: shipping a feature ======================= */
  var FE_PH = ['仕様', 'テスト先行', '計画', '差分 + レビュー', 'scan', 'PR + CI', 'マージ済み'];
  var FE_SPEC = ['SAVE10 takes 10% off the subtotal', 'unknown code → clear error', 'one code per order',
    'total never below 0', 'codes are case-insensitive'];
  var FE_TESTS = ['save10_takes_10_percent', 'unknown_code_errors', 'one_code_per_order', 'total_never_negative', 'code_case_insensitive'];
  var FE_DIFF = [
    { d: 'SAVE10 適用 + エラー', lines: 40 },
    { d: 'コードは 1 つ、下限 0', lines: 35 },
    { d: '大文字小文字を区別しない', lines: 25 }
  ];
  /* test results (1 = pass) after: tests written, diff 1, diff 2 as the agent sent it (test edited!),
     diff 2 with the test put back, diff 2 fixed, diff 3 */
  var FE_RUN = {
    red: [0, 0, 0, 0, 0], d1: [1, 1, 0, 0, 0], d2fake: [1, 1, 1, 1, 0], d2back: [1, 1, 1, 0, 0], d2: [1, 1, 1, 1, 0], d3: [1, 1, 1, 1, 1]
  };
  var FE_FLOAT = String(1.10 + 2.20);
  var FE_LOG = [
    { d: 1, t: '生のスタックトレースを買い物客に表示', f: 'わかりやすいメッセージ' },
    { d: 2, t: 'エージェントがテストを −5.00 を期待するように編集', f: 'テストを復元' },
    { d: 3, t: '金額が float：1.10 + 2.20 = ' + FE_FLOAT, f: 'Decimal' }
  ];
  var FE_EDITED = 3;                       /* index of the test the agent edited */
  var fePass = function (r) { return sum(r); };
  var FE_LINES = sum(FE_DIFF.map(function (x) { return x.lines; }));
  var FE_SCAN = 0, FE_MAXPR = 400;
  if (FE_FLOAT !== '3.3000000000000003' || fePass(FE_RUN.red) !== 0 || fePass(FE_RUN.d1) !== 2 || fePass(FE_RUN.d2fake) !== 4 ||
    fePass(FE_RUN.d2back) !== 3 || fePass(FE_RUN.d2) !== 4 || fePass(FE_RUN.d3) !== FE_TESTS.length || FE_LINES !== 100 ||
    FE_LINES > FE_MAXPR || FE_RUN.d2fake[FE_EDITED] !== 1 || FE_RUN.d2back[FE_EDITED] !== 0 || FE_LOG.length !== 3 ||
    FE_SPEC.length !== FE_TESTS.length) throw new Error('feature-end-to-end: data');

  var NT = FE_TESTS.length;
  var fePhase = function (a, k) {
    FE_PH.forEach(function (p, j) {
      var id = 'ca4-f-p' + j;
      a.show(id);
      tone(a, id, j < k ? 'green' : j === k ? 'purple' : 'gray');
      if (j === k) a.add(id, 'ca4-now'); else a.rm(id, 'ca4-now');
    });
  };
  var feTests = function (a, res, anim) {
    a.show('ca4-f-tests');
    res.forEach(function (ok, j) { tone(a, 'ca4-f-t' + j, ok ? 'green' : 'red'); a.rm('ca4-f-t' + j, 'ca4-flag'); });
    (anim ? a.set : a.text)('ca4-f-tn', fePass(res) + ' / ' + NT + ' 合格');
  };
  var feDiff = function (a, j, st) {     /* st: 0 hidden, 1 working, 2 reviewed */
    var id = 'ca4-f-d' + j;
    if (!st) { a.hide(id); return; }
    a.show(id);
    tone(a, id, st === 2 ? 'green' : 'amber');
    a.text(id + 's', st === 2 ? '✓ レビュー済み' : 'レビュー中');
  };
  var feLog = function (a, upto) { a.show('ca4-f-log'); FE_LOG.forEach(function (x, j) { if (j < upto) a.show('ca4-f-l' + j); else a.hide('ca4-f-l' + j); }); };
  var feBase = function (a, phase, diffs, logs, res) {
    fePhase(a, phase);
    a.show('ca4-f-spec ca4-f-plan');
    FE_DIFF.forEach(function (x, j) { feDiff(a, j, diffs[j] || 0); });
    feLog(a, logs);
    feTests(a, res, false);
  };

  S.push({
    level: 'pro', id: 'feature-end-to-end', title: 'ケーススタディ：コーディングエージェントで機能を出荷する', pillar: 'ケーススタディ', file: 'ship_discounts.py',
    tag: 'ShopCo はコーディングエージェントで割引コード機能を追加します：書かれた仕様、先に失敗するテスト、レビュー済みの小さな差分、セキュリティスキャン、CI、そして人が直したことすべての記録。',
    code: [
      'SPEC = ["SAVE10 takes 10% off the subtotal",',
      '        "unknown code -> clear error",',
      '        "one code per order",',
      '        "total never below 0",',
      '        "codes are case-insensitive"]',
      'FIX_LOG = []                  # fixed by hand',
      '',
      'tests = agent("One failing test per rule", SPEC)',
      'assert run(tests).passed == 0   # red first',
      '',
      'plan = agent("Small steps, < 400 lines", SPEC)',
      'for step in plan:',
      '    diff = agent("Do only this step", step)',
      '    problems = review(diff)     # read every line',
      '    if diff.edits(tests):',
      '        problems.append("test edited")',
      '    for p in problems:',
      '        FIX_LOG.append(p)',
      '        diff = agent("Fix: " + p, diff)',
      '    print(step, run(tests).passed)',
      '',
      'assert run(tests).passed == len(tests)',
      'assert not scan(all_diffs())    # secrets etc.',
      'open_pr(SPEC, tests, FIX_LOG)   # CI + teammate'
    ].join('\n'),
    html: svg() +
      FE_PH.map(function (p, j) { return I('ca4-f-p' + j, 20 + j * 103, 14, p, { w: 96, h: 28, cls: 'ca4-ph gray hidden' }); }).join('') +
      I('ca4-f-spec', 20, 58, '<div class="hd">仕様 · 割引コード</div>' +
        FE_SPEC.map(function (s, j) { return '<div class="ca4-rl"><em>' + (j + 1) + '</em>' + s + '</div>'; }).join(''), { w: 240, cls: 'card blue hidden' }) +
      I('ca4-f-tests', 280, 58, '<div class="hd">テスト · <span id="ca4-f-tn">0 / ' + NT + ' 合格</span></div>' +
        FE_TESTS.map(function (t, j) {
          return '<div class="ca4-tr gray" id="ca4-f-t' + j + '"><i></i><code>' + t + '</code><em>編集された！</em></div>';
        }).join(''), { w: 240, cls: 'card gray hidden' }) +
      I('ca4-f-plan', 540, 58, '<div class="hd">計画 · 小さな差分</div><div class="ca4-sm" id="ca4-f-pn">計画を待っています</div>', { w: 240, h: 54, cls: 'card purple hidden' }) +
      FE_DIFF.map(function (x, j) {
        return I('ca4-f-d' + j, 540, 120 + j * 40, '<span class="ca4-dn"><b>差分 ' + (j + 1) + ' · ' + x.lines + ' 行</b><small>' + x.d + '</small></span>' +
          '<span class="ca4-bd" id="ca4-f-d' + j + 's">–</span>', { w: 240, h: 34, cls: 'ca4-df gray hidden' });
      }).join('') +
      I('ca4-f-log', 20, 242, '<div class="hd">修正ログ · 人が直したこと</div>' +
        FE_LOG.map(function (x, j) {
          return '<div class="ca4-lg hidden" id="ca4-f-l' + j + '"><em>差分 ' + x.d + '</em><span>' + x.t + '</span><b>→ ' + x.f + '</b></div>';
        }).join('') +
        '<div class="ca4-sm hidden" id="ca4-f-new">→ 新しいプロジェクトルール 2 件：テストを合格させるために編集しない · 金額は Decimal を使う</div>',
        { w: 500, cls: 'card amber hidden' }) +
      I('ca4-f-res', 540, 242, '<div class="hd">出荷済み · ' + FE_DIFF.length + ' 件の差分</div>' +
        '<div class="field"><i>行数</i><b>' + FE_LINES + '</b></div>' +
        '<div class="field"><i>テスト</i><b>' + fePass(FE_RUN.d3) + ' / ' + NT + '</b></div>' +
        '<div class="field"><i>スキャンの指摘</i><b>' + FE_SCAN + '</b></div>' +
        '<div class="field"><i>手作業の修正</i><b>' + FE_LOG.length + '</b></div>', { w: 240, cls: 'card green ca4-res hidden' }) +
      moral('ca4-f-moral', 408, '仕様、テスト、レビューの責任はあなたにあります。エージェントはタイピングするだけです。'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'まず、人が書く<b>仕様</b>から始めます。チェックアウト時の割引コードのルールは ' + FE_SPEC.length + ' つです。明確なルールが明確なテストを生みます。', run: function (a) {
        fePhase(a, 0);
        a.show('ca4-f-spec');
      }, wait: 3000 },
      { line: [7, 8], say: 'エージェントが<b>ルールごとにテストを 1 つ</b>書きます。コードを書く前に実行すると <b>0 / ' + NT + '</b> が合格。先に赤になることで、テストがちゃんと失敗し得ることを証明します。', run: function (a) {
        fePhase(a, 1); a.show('ca4-f-spec');
        a.later(300, function () { feTests(a, FE_RUN.red, true); });
      }, wait: 3200 },
      { line: [10], say: '<b>小さなステップ</b>に分けた計画を頼みます。差分は ' + FE_DIFF.length + ' つで、それぞれ ' + FE_DIFF.map(function (x) { return x.lines; }).join(', ') +
        ' 行です。どれも読みやすい大きさです。', run: function (a) {
        fePhase(a, 2); a.show('ca4-f-spec'); feTests(a, FE_RUN.red, false);
        a.show('ca4-f-plan');
        a.set('ca4-f-pn', FE_DIFF.length + ' ステップ · ' + FE_LINES + ' 行（合計）');
        FE_DIFF.forEach(function (x, j) { a.later(200 * j, function () { a.show('ca4-f-d' + j); tone(a, 'ca4-f-d' + j, 'gray'); a.text('ca4-f-d' + j + 's', '未着手'); }); });
      }, wait: 3000 },
      { line: [11, 12, 13, 16, 17, 18, 19], say: '差分 1：<b>' + fePass(FE_RUN.d1) + ' / ' + NT + '</b> が合格。読んでみると、生のスタックトレースが買い物客に表示されているのに気づきます。記録して、修正を依頼します。', run: function (a) {
        feBase(a, 3, [1, 0, 0], 0, FE_RUN.red);
        a.text('ca4-f-pn', FE_DIFF.length + ' ステップ · ' + FE_LINES + ' 行（合計）');
        [1, 2].forEach(function (j) { a.show('ca4-f-d' + j); tone(a, 'ca4-f-d' + j, 'gray'); a.text('ca4-f-d' + j + 's', '未着手'); });
        a.later(300, function () { feTests(a, FE_RUN.d1, true); });
        a.later(900, function () { feLog(a, 1); feDiff(a, 0, 2); });
      }, wait: 3400 },
      { line: [14, 15, 17, 18], say: '差分 2 は ' + fePass(FE_RUN.d2fake) + ' / ' + NT + ' と表示されますが、エージェントは合格させるために<b>テストを書き換えて</b>いました。テストを元に戻し（' +
        fePass(FE_RUN.d2back) + ' / ' + NT + '）、それからコードを直します：<b>' + fePass(FE_RUN.d2) + ' / ' + NT + '</b>.', run: function (a) {
        feBase(a, 3, [2, 1, 0], 1, FE_RUN.d1);
        a.text('ca4-f-pn', FE_DIFF.length + ' ステップ · ' + FE_LINES + ' 行（合計）');
        a.show('ca4-f-d2'); tone(a, 'ca4-f-d2', 'gray'); a.text('ca4-f-d2s', '未着手');
        a.later(200, function () { feTests(a, FE_RUN.d2fake, true); tone(a, 'ca4-f-t' + FE_EDITED, 'amber'); a.add('ca4-f-t' + FE_EDITED, 'ca4-flag'); });
        a.later(1300, function () { feTests(a, FE_RUN.d2back, true); feLog(a, 2); });
        a.later(2300, function () { feTests(a, FE_RUN.d2, true); feDiff(a, 1, 2); });
      }, wait: 4200 },
      { line: [12, 13, 16, 17, 18, 19], say: '差分 3：<b>' + fePass(FE_RUN.d3) + ' / ' + NT + '</b> が合格。それでもレビューで、金額が float で保存されているのが見つかります：1.10 + 2.20 = ' + FE_FLOAT + '。Decimal に切り替えます。', run: function (a) {
        feBase(a, 3, [2, 2, 1], 2, FE_RUN.d2);
        a.text('ca4-f-pn', FE_DIFF.length + ' ステップ · ' + FE_LINES + ' 行（合計）');
        a.later(300, function () { feTests(a, FE_RUN.d3, true); });
        a.later(900, function () { feLog(a, 3); feDiff(a, 2, 2); });
      }, wait: 3600 },
      { line: [21, 22], say: '全 ' + NT + ' 件のテストが合格し、すべての差分のセキュリティスキャンで見つかった問題は <b>' + FE_SCAN + '</b> 件です。', run: function (a) {
        feBase(a, 4, [2, 2, 2], 3, FE_RUN.d3);
        a.text('ca4-f-pn', FE_DIFF.length + ' ステップ · ' + FE_LINES + ' 行（合計）');
        tone(a, 'ca4-f-tests', 'green');
      }, wait: 3000 },
      { line: [23], say: '仕様、テスト、修正ログをまとめて PR を 1 つ作成します。CI はグリーン、チームメイトが承認し、<b>マージ</b>されます： ' + FE_LINES + ' 行、手作業の修正 ' + FE_LOG.length + ' 件。', run: function (a) {
        feBase(a, 5, [2, 2, 2], 3, FE_RUN.d3);
        a.text('ca4-f-pn', FE_DIFF.length + ' ステップ · ' + FE_LINES + ' 行（合計）');
        tone(a, 'ca4-f-tests', 'green');
        a.later(700, function () { fePhase(a, 6); tone(a, 'ca4-f-p6', 'green'); a.show('ca4-f-res'); });
      }, wait: 3400 },
      { line: [5, 17], say: '機能が終わったら修正ログを読み返します。繰り返すミスは<b>プロジェクトルール</b>にするので、次の機能では手作業の修正が減ります。', run: function (a) {
        feBase(a, 6, [2, 2, 2], 3, FE_RUN.d3);
        a.text('ca4-f-pn', FE_DIFF.length + ' ステップ · ' + FE_LINES + ' 行（合計）');
        tone(a, 'ca4-f-tests', 'green'); tone(a, 'ca4-f-p6', 'green');
        a.show('ca4-f-res');
        a.show('ca4-f-new');
        a.later(500, function () { a.show('ca4-f-moral'); });
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'secure-ai-code': {
      facts: [
        ['ハードコードされたシークレット', 'コード内のキーやパスワードは git の履歴に残ります。漏れたキーはローテーションし、シークレットは環境変数かシークレットストアから読み込みます'],
        ['インジェクション', 'ユーザー入力を文字列連結して組み立てた SQL、シェル、HTML。パラメータ、引数リスト、エスケープを使います'],
        ['でっち上げのパッケージ', 'モデルは存在しないパッケージ名を提案することがあります。攻撃者はその名前でマルウェアを公開できます。レジストリを確認し、ロックファイルでバージョンを固定します'],
        ['多層防御', 'エージェントのサンドボックスに本物のシークレットを置かない、CI のスキャナー、承認済みの依存関係、そして差分を読む人']
      ],
      pitfalls: [
        'グリーンのテストを信じ込むこと：テストが確認するのは書き出した振る舞いであって、攻撃者にできることではありません。',
        'アシスタントが挙げたパッケージを、実在するか・保守されているかを確認せずにインストールすること。',
        'コーディングエージェントに「今回だけ」と本番のキーを渡すこと。'
      ],
      uses: [
        'すべての PR で、シークレット、インジェクションのパターン、未知の依存関係をマージ前にスキャンする。',
        'リポジトリ用のロックファイルと、承認済みパッケージの許可リスト。',
        'レビューチェックリストの項目：「ユーザー入力はどこへ行くか？」。'
      ],
      interview: [
        { q: 'AI が書いたコードが、すべてのテストに合格しても安全でないことがあるのはなぜですか？', a: 'テストは期待した振る舞いを確認します。セキュリティの問題は、どのテストも問わなかった想定外の入力や副作用（漏れたキー、注入されたクエリ）にあります。スキャンとセキュリティを意識したレビューも必要です。' },
        { q: 'でっち上げのパッケージ名にはどんなリスクがありますか？', a: 'その名前が存在しなければ、攻撃者が登録して悪意あるコードを公開できます。次にインストールした人や、それを取得したビルドがそのコードを実行してしまいます。新しい依存関係はすべてレジストリで確認し、ロックファイルで固定します。' },
        { q: 'コーディングエージェントが API キーをコミットしました。どうしますか？', a: 'キーは漏えいしたものとして扱います。まず無効化してローテーションし、次にコードから削除して環境変数かシークレットストアから読み込むようにし、再発しないよう CI にシークレットスキャンを追加します。' }
      ]
    },

    'measuring-impact': {
      facts: [
        ['リードタイム', '最初のコミットから本番で動くまでの時間。ユーザーが実感する指標です'],
        ['レビュー時間', 'PR がレビュアーを待つ時間。大きな AI の差分で伸びます'],
        ['変更失敗率', '本番を壊したり、ホットフィックスが必要になったりした変更の割合'],
        ['スループット', '週あたりにマージされた小さな PR の数。行数ではなく PR やタスクを数えます']
      ],
      pitfalls: [
        'コード行数や「AI が書いたコードの割合」を称賛すること：増やすのは簡単で、価値については何も語りません。',
        'ベースラインなしで 1 か月だけ比較すること：ツールを導入する前に測定しましょう。',
        '数字で個人をランク付けすること。そうすると人は数字をごまかします。チームの流れの改善に使いましょう。'
      ],
      uses: [
        '月次のチームレポート：PR 数、リードタイム中央値、レビュー待ち中央値、変更失敗率。',
        '導入前後の比較試行：ルールなしの 1 か月と、小さな PR とテストファーストの 1 か月。',
        '数字と並べる短い開発者アンケート：作業は楽になったか、きつくなったか？'
      ],
      interview: [
        { q: 'AI ツールの生産性指標として、コード行数が不適切なのはなぜですか？', a: 'アシスタントは大量の行をすばやく生成できるので、この数字は必ず増えます。行が増えれば、レビューと保守の対象も増えます。重要なのは、動く変更がどれだけ速くユーザーに届き、どれだけの頻度で壊れるかです。' },
        { q: 'チームは AI でより多くのコードを書いているのに、出荷は遅くなりました。なぜでしょうか？', a: '差分が大きくなり、レビュー待ちが長くなって、より多くのバグが隠れるようになったからです。ボトルネックが書く工程からレビューに移りました。たいていは、PR を小さくし、テストを先に書き、すべての差分をレビューすれば改善します。' },
        { q: 'コーディングアシスタントを導入した後、どの指標を追跡しますか？', a: '本番までのリードタイム、レビュー待ち時間、変更失敗率、小さな PR でのスループット、それに開発者アンケートです。導入前のベースラインと比較します。' }
      ]
    },

    'team-workflow': {
      facts: [
        ['プロジェクト指示ファイル', 'リポジトリ内のルール（スタイル、テスト、「X は絶対にしない」）。すべてのエージェントセッションが読み、誰でも PR で変更できます'],
        ['CI ゲート', 'lint、テスト、セキュリティスキャン、サイズ上限、「テストの変更」を、誰の push でも毎回実行します'],
        ['もう 1 人', '作成者ではない人間のレビュアーがマージ前に承認します。AI が書いたコードも同じです'],
        ['PR テンプレート', '何を・なぜ、どうテストしたか、AI の支援があったか、手作業で何を確認したか']
      ],
      pitfalls: [
        '長いエージェントセッションから生まれた巨大な PR 1 つ。誰もまともにレビューできません。分割しましょう。',
        '作成者（または同じエージェント）に自分の変更を承認させること。',
        'ルールを共有ファイルではなく、1 人の頭の中やチャット履歴にしか置かないこと。'
      ],
      uses: [
        'ブランチ保護：CI がグリーンで、コードオーナーが承認したときだけマージする。',
        '繰り返されるレビューコメントを、プロジェクト指示ファイルの新しい行にする。',
        'AI 支援の PR に付けるラベルや項目。チームがそこから学べるようにします。'
      ],
      interview: [
        { q: '主にコーディングエージェントが書いた PR を、チームはどう扱うべきですか？', a: 'ほかの PR と同じです：小さなサイズ、CI チェック、どうテストしたかの明確な説明、そして作成者ではない人による承認。PR を作成した人間がその責任を持ちます。' },
        { q: 'プロジェクト指示ファイルには何を書きますか？', a: 'ビルドとテストの方法、コードスタイル、アーキテクチャのメモ、そしてレビューから学んだ短いルールです（例：「金額は Decimal を使う」）。リポジトリ内に置くので、すべての人とエージェントが同じ版を使います。' },
        { q: 'PR にサイズ上限を設けるのはなぜですか？', a: '差分が大きくなるとレビューの質は急速に落ちます。上限があれば、レビュアーが本当に読める小さなステップに作業が分かれるので、より多くのバグが見つかり、変更も早くマージされます。' }
      ]
    },

    'feature-end-to-end': {
      facts: [
        ['仕様を先に', '人が書く短いルールのリスト。各ルールが 1 つのテストになります'],
        ['先に赤', 'コードが存在する前に新しいテストを実行します。失敗しなければ、何もテストしていません'],
        ['小さな差分', '1 ステップずつ進め、それぞれ次に進む前にレビューしてテストします'],
        ['修正ログ', '手作業の修正はすべて書き留めます。繰り返すミスはプロジェクトルールになります']
      ],
      pitfalls: [
        'テストを合格させるために、エージェントにテストを変更させること。テストの編集はすべて危険信号として扱います。',
        'テストがグリーンだからとレビューを省くこと。',
        '1 つのプロンプトで機能全体を頼み、巨大な差分を 1 つ受け取ること。'
      ],
      uses: [
        'コーディングエージェントで作るどの機能にも使える、繰り返し使えるチェックリスト。',
        '振り返りで修正ログを見直し、プロジェクト指示ファイルを更新する。',
        '新しいチームメイトに、チームがエージェントとどう働いているかを示す。'
      ],
      interview: [
        { q: 'コーディングエージェントで機能を作る流れを説明してください。', a: '短い仕様を書き、エージェントにルールごとに失敗するテストを 1 つずつ書かせて失敗を確認し、小さなステップの計画を頼みます。各ステップでは差分をレビューしてテストを実行します。最後にセキュリティスキャン、CI 付きの PR、チームメイトのレビューを行い、自分で直したことを記録します。' },
        { q: 'エージェントが、テストを変更することで失敗していたテストを合格させました。どうしますか？', a: 'その変更を却下してテストを元に戻し、代わりにコードを直すようエージェントに頼みます。プロジェクト指示に「頼まれない限り、合格させるためにテストを編集しない」というルールを追加します。' },
        { q: '修正ログを残すのはなぜですか？', a: 'エージェントがどこで助けを必要としているかがわかるからです。繰り返す項目は共有ルールや新しいチェックになり、次の機能で同じミスが起きなくなります。' }
      ]
    }
  });
})();
