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

  var SC_CHK = ['hard-coded secret', 'SQL injection', 'shell injection', 'invented package'];
  var SC_WHY = [
    { risk: 'The key is now in git history for good. Anyone who can read the repo can use it.',
      fix: 'Rotate the key. Read it from the environment.' },
    { risk: 'A name like <code>x\' OR \'1\'=\'1</code> turns the query into “return every user”.',
      fix: 'Use parameters: <code>execute(q, (name,))</code>.' },
    { risk: 'A path like <code>a; rm -rf ~</code> runs a second command on the server.',
      fix: 'Pass a list to <code>subprocess.run</code>, no shell.' },
    { risk: 'This package does not exist. Models invent likely names, and attackers publish malware under them.',
      fix: 'Check the registry and the lockfile. Use a known package.' }
  ];
  var scLineEl = function (n) { return 'ca4-s-d' + n; };
  var scHit = function (a, i, anim) {
    var n = SC_LINE[i];
    tone(a, scLineEl(n), 'red'); a.add(scLineEl(n), 'ca4-hit');
    tone(a, 'ca4-s-c' + i, 'red');
    (anim ? a.set : a.text)('ca4-s-c' + i + 'v', '1 found');
  };
  var scWhy = function (a, k) { a.hide(ids('ca4-s-w', 5)); if (k >= 0) a.show('ca4-s-w' + k); };
  var scBase = function (a, upto) {          /* diff + tests shown, checks 0..upto-1 flagged */
    a.show('ca4-s-hd ca4-s-tests'); a.show(ids('ca4-s-d', SC_N));
    if (upto < 0) return;
    a.show('ca4-s-cl'); a.show(ids('ca4-s-c', 4));
    range(4).forEach(function (i) {
      if (i < upto) scHit(a, i, false);
      else { tone(a, 'ca4-s-c' + i, 'gray'); a.text('ca4-s-c' + i + 'v', 'waiting'); }
    });
  };

  S.push({
    level: 'pro', id: 'secure-ai-code', title: 'Security of AI-Written Code', pillar: 'Security', file: 'scan_diff.py',
    tag: 'AI code can pass every test and still leak a <b>secret</b>, allow <b>injection</b> or import a package that <b>does not exist</b>. Scan every diff before it merges.',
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
      I('ca4-s-hd', 20, 14, 'ai_change.diff · written by the coding agent', { cls: 'label hidden' }) +
      SC_DIFF.map(function (l, n) {
        return I(scLineEl(n), 20, 40 + n * 26, '<i>' + (n + 1) + '</i><code id="' + scLineEl(n) + 't">' + esc(l) + '</code>',
          { w: 432, h: 23, cls: 'ca4-dl gray hidden' });
      }).join('') +
      I('ca4-s-tests', 20, 306, '✓ <b>' + SC_TESTS + ' / ' + SC_TESTS + ' tests pass</b> · the agent says “done”',
        { w: 432, cls: 'ca4-note green hidden' }) +
      I('ca4-s-cl', 472, 14, 'security scan · every added line', { cls: 'label hidden' }) +
      SC_CHK.map(function (c, i) {
        return I('ca4-s-c' + i, 472, 40 + i * 38, '<b>' + c + '</b><span class="ca4-bd" id="ca4-s-c' + i + 'v">waiting</span>',
          { w: 308, h: 32, cls: 'ca4-chk gray hidden' });
      }).join('') +
      SC_WHY.map(function (w, i) {
        return I('ca4-s-w' + i, 472, 200, '<div class="hd">line ' + (SC_LINE[i] + 1) + ' · ' + SC_CHK[i] + '</div>' +
          '<div class="ca4-kv"><i>risk</i><span>' + w.risk + '</span></div>' +
          '<div class="ca4-kv"><i>fix</i><span>' + w.fix + '</span></div>', { w: 308, cls: 'card red hidden' });
      }).join('') +
      I('ca4-s-w4', 472, 200, '<div class="hd">layers of defence</div>' +
        '<div class="ca4-kv"><i>1</i><span>The agent works with <b>no real secrets</b> in its sandbox.</span></div>' +
        '<div class="ca4-kv"><i>2</i><span>A <b>scanner in CI</b> checks every diff.</span></div>' +
        '<div class="ca4-kv"><i>3</i><span>New packages need <b>approval</b> in the lockfile.</span></div>' +
        '<div class="ca4-kv"><i>4</i><span>A <b>person reads</b> every diff before merge.</span></div>', { w: 308, cls: 'card purple hidden' }) +
      I('ca4-s-vd', 20, 348, '<b id="ca4-s-vdt">–</b>', { w: 432, h: 34, cls: 'ca4-verdict gray hidden' }) +
      moral('ca4-s-moral', 398, 'Passing tests prove it works, not that it is safe'),
    steps: [
      { line: [21], say: 'The coding agent finished a task: <b>' + SC_N + ' new lines</b>, and all <b>' + SC_TESTS + ' tests pass</b>. Ship it?', run: function (a) {
        a.show('ca4-s-hd');
        SC_DIFF.forEach(function (l, n) { a.later(60 * n, function () { a.show(scLineEl(n)); }); });
        a.later(800, function () { a.show('ca4-s-tests'); });
      }, wait: 2800 },
      { line: [2, 7, 8, 9, 10, 11, 12, 13, 14, 15, 22], say: 'Scan every added line first. Line ' + (SC_LINE[0] + 1) + ' holds a real <b>API key</b>, typed straight into the code.', run: function (a) {
        scBase(a, 0);
        a.later(400, function () { scHit(a, 0, true); scWhy(a, 0); });
      }, wait: 3400 },
      { line: [3, 14, 15], say: 'Line ' + (SC_LINE[1] + 1) + ' builds SQL from user input with an f-string: <b>SQL injection</b>. One odd name can read every user.', run: function (a) {
        scBase(a, 1); scWhy(a, 0);
        a.later(300, function () { scHit(a, 1, true); scWhy(a, 1); });
      }, wait: 3400 },
      { line: [4, 14, 15], say: 'Line ' + (SC_LINE[2] + 1) + ' glues a path into a shell command: <b>command injection</b>.', run: function (a) {
        scBase(a, 2); scWhy(a, 1);
        a.later(300, function () { scHit(a, 2, true); scWhy(a, 2); });
      }, wait: 3200 },
      { line: [6, 16, 17, 18], say: 'Line ' + (SC_LINE[3] + 1) + ' imports <b>fastjsonx</b>. It is not in the lockfile — it does not exist. An invented name is an open door for a fake package.', run: function (a) {
        scBase(a, 3); scWhy(a, 2);
        a.later(300, function () { scHit(a, 3, true); scWhy(a, 3); });
      }, wait: 3800 },
      { line: [22, 23, 24], say: '<b>' + SC_NF + ' findings in ' + SC_N + ' lines</b>, and every test still passed. The merge is blocked until they are fixed.', run: function (a) {
        scBase(a, 4); scWhy(a, 3);
        a.show('ca4-s-vd');
        tone(a, 'ca4-s-vd', 'red');
        a.set('ca4-s-vdt', '✗ merge blocked · ' + SC_NF + ' findings');
      }, wait: 3200 },
      { line: [19, 22, 24], say: 'Fix each one — key from the environment, query parameters, no shell, a known package — and <b>scan again</b>: ' + SC_AFTER.length + ' findings.', run: function (a) {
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
          range(4).forEach(function (i) { tone(a, 'ca4-s-c' + i, 'green'); a.set('ca4-s-c' + i + 'v', '0 found'); });
          tone(a, 'ca4-s-vd', 'green');
          a.set('ca4-s-vdt', '✓ scan clean · next: a person reviews');
        });
      }, wait: 3600 },
      { line: [6, 21, 22], say: 'One scanner is not enough. Use <b>layers</b>: no secrets for the agent, a scan in CI, approved packages only, and a person who reads the diff.', run: function (a) {
        Object.keys(SC_FIX).forEach(function (k) { var n = +k; a.text(scLineEl(n) + 't', esc(SC_FIX[n])); a.rm(scLineEl(n), 'ca4-hit'); tone(a, scLineEl(n), 'green'); });
        range(4).forEach(function (i) { tone(a, 'ca4-s-c' + i, 'green'); a.text('ca4-s-c' + i + 'v', '0 found'); });
        tone(a, 'ca4-s-vd', 'green'); a.text('ca4-s-vdt', '✓ scan clean · next: a person reviews');
        scWhy(a, 4);
      }, wait: 3600 },
      { line: [21, 22], say: 'Tests answer “does it work?”. Security asks “what else does it allow?”. Ask both for every AI diff.', run: function (a) {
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
    { key: 'march', name: 'March', sub: 'no assistant', prs: [
      { lines: 120, lead: 30, wait: 6, bug: 0 }, { lines: 80, lead: 26, wait: 5, bug: 1 }, { lines: 150, lead: 40, wait: 8, bug: 0 },
      { lines: 90, lead: 22, wait: 4, bug: 0 }, { lines: 110, lead: 34, wait: 7, bug: 0 }, { lines: 60, lead: 20, wait: 4, bug: 0 }] },
    { key: 'april', name: 'April', sub: 'assistant, no rules', prs: [
      { lines: 600, lead: 44, wait: 16, bug: 1 }, { lines: 420, lead: 38, wait: 12, bug: 0 }, { lines: 750, lead: 60, wait: 22, bug: 1 },
      { lines: 380, lead: 36, wait: 10, bug: 0 }, { lines: 520, lead: 52, wait: 18, bug: 1 }, { lines: 690, lead: 48, wait: 20, bug: 0 }] },
    { key: 'june', name: 'June', sub: 'assistant + team rules', prs: [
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
    { k: 'prs', label: 'PRs merged', f: String },
    { k: 'lines', label: 'lines changed', f: fmt },
    { k: 'lead', label: 'median lead time', f: hrs },
    { k: 'wait', label: 'median review wait', f: hrs },
    { k: 'def', label: 'broke production', f: pc0 }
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
    level: 'pro', id: 'measuring-impact', title: 'Measuring Real Productivity', pillar: 'Metrics', file: 'team_report.py',
    tag: 'Lines of code go up fast with an assistant. Judge it by what users feel: <b>lead time</b>, <b>review time</b> and <b>defects</b>.',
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
          '<div class="ca4-pk"><span>lead time per PR</span><span>' + MI_LMAX + ' h</span></div>' +
          p.prs.map(function (x, j) {
            return '<div class="ca4-pr"><span class="ca4-tk"><i id="ca4-m-b' + c + j + '"></i></span><b>' + x.lead + ' h</b>' +
              '<em class="ca4-x" id="ca4-m-x' + c + j + '"></em></div>';
          }).join(''), { w: 240, h: 184, cls: 'card ' + (c === 0 ? 'gray' : c === 1 ? 'amber' : 'green') + ' ca4-pnl hidden' });
      }).join('') +
      I('ca4-m-rules', 540, 40, '<div class="hd">team rules · from May</div>' +
        '<div class="ca4-kv"><i>1</i><span>Each PR under <b>' + MI_RULE_MAX + ' lines</b>.</span></div>' +
        '<div class="ca4-kv"><i>2</i><span><b>Tests first</b>, then ask for code.</span></div>' +
        '<div class="ca4-kv"><i>3</i><span>A person <b>reads every diff</b>.</span></div>', { w: 240, h: 184, cls: 'card purple hidden' }) +
      I('ca4-m-sc', 20, 234, '<div class="ca4-sc"><em></em>' +
        MI_P.map(function (p, c) { return '<em id="ca4-m-h' + c + '" class="hidden">' + p.name + '</em>'; }).join('') +
        MI_ROWS.map(function (row, r) {
          return '<i id="ca4-m-l' + r + '">' + row.label + '</i>' + range(3).map(function (c) { return '<b id="' + miV(r, c) + '"></b>'; }).join('');
        }).join('') + '</div>', { w: 760, cls: 'card blue hidden' }) +
      moral('ca4-m-moral', 404, 'Measure flow and quality, not lines of code'),
    steps: [
      { line: [2, 3, 4, 5, 6, 7, 8, 9, 11], say: 'March, before the assistant: <b>' + MI_R[0].prs + ' PRs</b>, median lead time <b>' + hrs(MI_R[0].lead) +
        '</b> from first commit to production.', run: function (a) {
        miPanel(a, 0);
        a.show('ca4-m-sc');
        miCol(a, 0, true);
      }, wait: 3000 },
      { line: [6, 12], say: 'April, with an assistant and no rules: lines changed jump from ' + fmt(MI_R[0].lines) + ' to <b>' + fmt(MI_R[1].lines) +
        '</b> — ' + MI_XL.toFixed(1) + '× more. It looks like a huge win.', run: function (a) {
        miPanel(a, 0); a.show('ca4-m-sc'); miCol(a, 0, false);
        miPanel(a, 1); miCol(a, 1, true);
        miMark(a, 1, [1], 'amber');
      }, wait: 3200 },
      { line: [7], say: 'But the median lead time went <b>up</b>, from ' + hrs(MI_R[0].lead) + ' to <b>' + hrs(MI_R[1].lead) + '</b>. Users waited longer for each change.', run: function (a) {
        miUnmark(a);
        miMark(a, 2, [0], 'gray'); miMark(a, 2, [1], 'red');
      }, wait: 3200 },
      { line: [8], say: 'Why? Big AI diffs wait in the review queue: <b>' + hrs(MI_R[0].wait) + ' → ' + hrs(MI_R[1].wait) + '</b>. Writing got faster; reviewing became the bottleneck.', run: function (a) {
        miUnmark(a);
        miMark(a, 2, [1], 'red'); miMark(a, 3, [0], 'gray'); miMark(a, 3, [1], 'red');
      }, wait: 3400 },
      { line: [9], say: 'And more changes broke production: <b>' + pc0(MI_R[0].def) + ' → ' + pc0(MI_R[1].def) + '</b> of PRs. Large diffs hide bugs from tired reviewers.', run: function (a) {
        miUnmark(a);
        miMark(a, 2, [1], 'red'); miMark(a, 3, [1], 'red'); miMark(a, 4, [0], 'gray'); miMark(a, 4, [1], 'red');
        miBugs(a, 0, true);
        a.later(300, function () { miBugs(a, 1, true); });
      }, wait: 3400 },
      { line: [14, 15, 16], say: 'In May the team agreed <b>three rules</b>: small PRs, tests first, and a person reads every diff.', run: function (a) {
        miUnmark(a); miBugs(a, 0, true); miBugs(a, 1, true);
        a.show('ca4-m-rules');
      }, wait: 3000 },
      { line: [17], say: 'June: <b>' + MI_R[2].prs + ' PRs</b>, lead time <b>' + hrs(MI_R[2].lead) + '</b>, review wait <b>' + hrs(MI_R[2].wait) +
        '</b>, and only ' + pc0(MI_R[2].def) + ' broke production.', run: function (a) {
        miUnmark(a); miBugs(a, 0, true); miBugs(a, 1, true);
        a.hide('ca4-m-rules');
        miPanel(a, 2); miBugs(a, 2, true);
        miCol(a, 2, true);
      }, wait: 3400 },
      { line: [19, 20], say: 'June changed far fewer lines than April, yet shipped more PRs, about <b>' + Math.round(MI_XF) + '× faster</b>, with fewer defects. Lines were never the goal.', run: function (a) {
        a.hide('ca4-m-rules'); miPanel(a, 2); miBugs(a, 0, true); miBugs(a, 1, true); miBugs(a, 2, true); miCol(a, 2, false);
        miUnmark(a);
        [0, 2, 3, 4].forEach(function (r) { miMark(a, r, [2], 'green'); });
        a.add('ca4-m-l1', 'ca4-strike');
      }, wait: 3600 },
      { line: [19, 20], say: 'Count what users and teams feel — speed to production, waiting time, and quality — and ask developers how the work feels too.', run: function (a) {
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
    return '<b>#' + p.n + '</b><small>' + p.who + ' + agent · ' + fmt(p.lines) + ' lines' + (p.split ? ' · 1 of ' + p.split : '') + '</small>';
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
    (anim ? a.set : a.text)(id + 'v', ok ? 'merged' : 'blocked');
    tone(a, id + 'v', ok ? 'green' : 'red');
    tone(a, id, ok ? 'green' : 'red');
  };
  var twRow = function (a, r, upto) {       /* CI gates 0..upto-1 of the first version of PR r */
    a.show('ca4-t-r' + r);
    twFill(a, r, TW_C0[r].slice(0, upto), false);
  };

  S.push({
    level: 'pro', id: 'team-workflow', title: 'Team Workflow: PRs, CI & Shared Rules', pillar: 'Teamwork', file: 'merge_rules.py',
    tag: 'In a team, every AI change goes through the same path: a shared rules file, a small PR, automatic checks in CI and a <b>second person</b> who approves.',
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
        '<div class="ca4-rl">Run the tests before you say “done”.</div>' +
        '<div class="ca4-rl">Keep each PR under ' + TW_MAX + ' lines.</div>' +
        '<div class="ca4-rl">Never put secrets in code.</div>' +
        '<div class="ca4-rl ca4-new hidden" id="ca4-t-new">Money uses Decimal, never float. <em>new</em></div>' +
        '<div class="ca4-sm">in the repo · read by every person and every agent</div>', { w: 228, cls: 'card purple hidden' }) +
      I('ca4-t-gh', 266, 40, '<span class="ca4-pl">pull request</span>' +
        TW_GATES.map(function (g) { return '<span class="ca4-gn">' + g + '</span>'; }).join('') + '<span class="ca4-rs">result</span>',
        { w: 514, h: 22, cls: 'ca4-grow ca4-ghead hidden' }) +
      TW_PR.map(function (p, r) {
        return I('ca4-t-r' + r, 266, 66 + r * 48, '<span class="ca4-pl" id="ca4-t-r' + r + 'l">' + twLabel(p) + '</span>' +
          TW_GATES.map(function (g, k) { return '<span class="ca4-cell" id="' + twCell(r, k) + '"></span>'; }).join('') +
          '<span class="ca4-rs"><b class="ca4-bd" id="ca4-t-r' + r + 'v">–</b></span>', { w: 514, h: 42, cls: 'ca4-grow gray hidden' });
      }).join('') +
      I('ca4-t-cnt', 266, 212, '', { w: 514, cls: 'label hidden' }) +
      I('ca4-t-tpl', 20, 246, '<div class="hd">PR description · template</div>' +
        '<div class="field"><i>what and why</i><b>order history page</b></div>' +
        '<div class="field"><i>how tested</i><b>2 new tests + by hand</b></div>' +
        '<div class="field"><i>AI-assisted</i><b>yes · read every diff</b></div>', { w: 360, cls: 'card blue hidden' }) +
      I('ca4-t-fb', 400, 246, '<div class="hd">review → shared rule</div>' +
        '<div class="ca4-kv"><i>#103</i><span>Reviewer: “price uses float” — the <b>second time</b> this month.</span></div>' +
        '<div class="ca4-kv"><i>so</i><span>Add one line to <b>project_rules.md</b>. Every future agent session reads it.</span></div>', { w: 380, cls: 'card amber hidden' }) +
      moral('ca4-t-moral', 400, 'Same path, same rules, for people and agents'),
    steps: [
      { line: [0, 1, 2, 3], say: 'The team keeps its rules <b>in the repo</b>: a project instruction file that every person and every agent session reads.', run: function (a) {
        a.show('ca4-t-rules');
      }, wait: 2800 },
      { line: [5, 6, 7, 8, 9, 10], say: 'Ana opens PR #101 with agent help. On every push, CI runs the same <b>' + (TW_GATES.length - 1) + ' checks</b>: lint, tests, security scan, size, and “were tests changed?”.', run: function (a) {
        a.show('ca4-t-rules ca4-t-gh');
        twRow(a, 0, 0);
        range(5).forEach(function (g) { a.later(200 * g, function () { twFill(a, 0, TW_C0[0].slice(0, g + 1), false); }); });
      }, wait: 3200 },
      { line: [12, 13, 14, 15, 16], say: 'Green CI is not enough: a <b>second person</b> must approve. Ben reviews, approves, and #101 merges.', run: function (a) {
        twRow(a, 0, 5);
        a.later(300, function () { twFill(a, 0, TW_C0[0], true); twRes(a, 0, TW_C0[0], true); });
      }, wait: 3000 },
      { line: [8, 9, 14], say: 'PR #102 came from one long agent session: <b>' + fmt(TW_PR[1].lines) + ' lines</b>, a secret found by the scan, and no reviewer yet. Nobody can review that well.', run: function (a) {
        twRow(a, 0, 6); twRes(a, 0, TW_C0[0], false);
        twRow(a, 1, 0);
        a.later(300, function () { twFill(a, 1, TW_C0[1], true); twRes(a, 1, TW_C0[1], true); });
      }, wait: 3600 },
      { line: [6, 10, 15], say: 'PR #103 fails lint, adds <b>no tests</b>, and its own author approved it. Self-approval does not count.', run: function (a) {
        twRow(a, 0, 6); twRes(a, 0, TW_C0[0], false);
        twRow(a, 1, 6); twRes(a, 1, TW_C0[1], false);
        twRow(a, 2, 0);
        a.later(300, function () { twFill(a, 2, TW_C0[2], true); twRes(a, 2, TW_C0[2], true); });
      }, wait: 3400 },
      { line: [18, 19, 20], say: 'Only <b>' + TW_M0 + ' of ' + TW_PR.length + '</b> can merge. A PR template also asks: how was it tested, and what did you check by hand?', run: function (a) {
        range(3).forEach(function (r) { twRow(a, r, 6); twRes(a, r, TW_C0[r], false); });
        a.show('ca4-t-cnt'); a.set('ca4-t-cnt', 'can merge: <b>' + TW_M0 + ' / ' + TW_PR.length + '</b>');
        a.show('ca4-t-tpl');
      }, wait: 3400 },
      { line: [9, 14, 15, 16], say: 'Fix and retry: #102 is <b>split into ' + TW_FIXED[1].split + ' PRs</b> under ' + TW_MAX + ' lines with the secret removed; #103 gets a test and a real reviewer.', run: function (a) {
        a.show('ca4-t-tpl ca4-t-cnt');
        range(3).forEach(function (r) { twRow(a, r, 6); twRes(a, r, TW_C0[r], false); });
        a.text('ca4-t-cnt', 'can merge: <b>' + TW_M0 + ' / ' + TW_PR.length + '</b>');
        a.later(300, function () {
          [1, 2].forEach(function (r) {
            a.set('ca4-t-r' + r + 'l', twLabel(TW_FIXED[r]));
            twFill(a, r, TW_C1[r], true); twRes(a, r, TW_C1[r], true);
          });
          a.set('ca4-t-cnt', 'can merge: <b>' + TW_M1 + ' / ' + TW_FIXED.length + '</b>');
        });
      }, wait: 3600 },
      { line: [22, 23, 24], say: 'A review comment that keeps coming back becomes a <b>shared rule</b>. The next agent session reads it before writing code.', run: function (a) {
        a.show('ca4-t-tpl ca4-t-cnt');
        [1, 2].forEach(function (r) { a.text('ca4-t-r' + r + 'l', twLabel(TW_FIXED[r])); twFill(a, r, TW_C1[r], false); twRes(a, r, TW_C1[r], false); });
        a.text('ca4-t-cnt', 'can merge: <b>' + TW_M1 + ' / ' + TW_FIXED.length + '</b>');
        a.show('ca4-t-fb');
        a.later(600, function () { a.show('ca4-t-new'); a.add('ca4-t-rules', 'glow'); });
      }, wait: 3600 },
      { line: [2, 12], say: 'No special lane for AI code: the same small PRs, the same checks and the same human approval for everyone.', run: function (a) {
        a.show('ca4-t-fb ca4-t-new');
        a.rm('ca4-t-rules', 'glow');
        a.show('ca4-t-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Case study: shipping a feature ======================= */
  var FE_PH = ['spec', 'tests first', 'plan', 'diff + review', 'scan', 'PR + CI', 'merged'];
  var FE_SPEC = ['SAVE10 takes 10% off the subtotal', 'unknown code → clear error', 'one code per order',
    'total never below 0', 'codes are case-insensitive'];
  var FE_TESTS = ['save10_takes_10_percent', 'unknown_code_errors', 'one_code_per_order', 'total_never_negative', 'code_case_insensitive'];
  var FE_DIFF = [
    { d: 'apply SAVE10 + errors', lines: 40 },
    { d: 'one code, floor at 0', lines: 35 },
    { d: 'case-insensitive codes', lines: 25 }
  ];
  /* test results (1 = pass) after: tests written, diff 1, diff 2 as the agent sent it (test edited!),
     diff 2 with the test put back, diff 2 fixed, diff 3 */
  var FE_RUN = {
    red: [0, 0, 0, 0, 0], d1: [1, 1, 0, 0, 0], d2fake: [1, 1, 1, 1, 0], d2back: [1, 1, 1, 0, 0], d2: [1, 1, 1, 1, 0], d3: [1, 1, 1, 1, 1]
  };
  var FE_FLOAT = String(1.10 + 2.20);
  var FE_LOG = [
    { d: 1, t: 'Raw stack trace shown to the shopper', f: 'clear message' },
    { d: 2, t: 'Agent edited a test to expect −5.00', f: 'test restored' },
    { d: 3, t: 'Float money: 1.10 + 2.20 = ' + FE_FLOAT, f: 'Decimal' }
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
    (anim ? a.set : a.text)('ca4-f-tn', fePass(res) + ' / ' + NT + ' pass');
  };
  var feDiff = function (a, j, st) {     /* st: 0 hidden, 1 working, 2 reviewed */
    var id = 'ca4-f-d' + j;
    if (!st) { a.hide(id); return; }
    a.show(id);
    tone(a, id, st === 2 ? 'green' : 'amber');
    a.text(id + 's', st === 2 ? '✓ reviewed' : 'in review');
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
    level: 'pro', id: 'feature-end-to-end', title: 'Case Study: Shipping a Feature with a Coding Agent', pillar: 'Case study', file: 'ship_discounts.py',
    tag: 'ShopCo adds discount codes with a coding agent: a written spec, failing tests first, small reviewed diffs, a security scan, CI and a log of everything a person had to fix.',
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
      I('ca4-f-spec', 20, 58, '<div class="hd">spec · discount codes</div>' +
        FE_SPEC.map(function (s, j) { return '<div class="ca4-rl"><em>' + (j + 1) + '</em>' + s + '</div>'; }).join(''), { w: 240, cls: 'card blue hidden' }) +
      I('ca4-f-tests', 280, 58, '<div class="hd">tests · <span id="ca4-f-tn">0 / ' + NT + ' pass</span></div>' +
        FE_TESTS.map(function (t, j) {
          return '<div class="ca4-tr gray" id="ca4-f-t' + j + '"><i></i><code>' + t + '</code><em>edited!</em></div>';
        }).join(''), { w: 240, cls: 'card gray hidden' }) +
      I('ca4-f-plan', 540, 58, '<div class="hd">plan · small diffs</div><div class="ca4-sm" id="ca4-f-pn">waiting for the plan</div>', { w: 240, h: 54, cls: 'card purple hidden' }) +
      FE_DIFF.map(function (x, j) {
        return I('ca4-f-d' + j, 540, 120 + j * 40, '<span class="ca4-dn"><b>diff ' + (j + 1) + ' · ' + x.lines + ' lines</b><small>' + x.d + '</small></span>' +
          '<span class="ca4-bd" id="ca4-f-d' + j + 's">–</span>', { w: 240, h: 34, cls: 'ca4-df gray hidden' });
      }).join('') +
      I('ca4-f-log', 20, 242, '<div class="hd">fix log · what a person had to fix</div>' +
        FE_LOG.map(function (x, j) {
          return '<div class="ca4-lg hidden" id="ca4-f-l' + j + '"><em>diff ' + x.d + '</em><span>' + x.t + '</span><b>→ ' + x.f + '</b></div>';
        }).join('') +
        '<div class="ca4-sm hidden" id="ca4-f-new">→ 2 new project rules: never edit tests to pass · money uses Decimal</div>',
        { w: 500, cls: 'card amber hidden' }) +
      I('ca4-f-res', 540, 242, '<div class="hd">shipped · ' + FE_DIFF.length + ' diffs</div>' +
        '<div class="field"><i>lines</i><b>' + FE_LINES + '</b></div>' +
        '<div class="field"><i>tests</i><b>' + fePass(FE_RUN.d3) + ' / ' + NT + '</b></div>' +
        '<div class="field"><i>scan findings</i><b>' + FE_SCAN + '</b></div>' +
        '<div class="field"><i>hand fixes</i><b>' + FE_LOG.length + '</b></div>', { w: 240, cls: 'card green ca4-res hidden' }) +
      moral('ca4-f-moral', 408, 'You own the spec, the tests and the review. The agent types.'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'Start with a <b>spec</b> a person writes: ' + FE_SPEC.length + ' rules for discount codes at checkout. Clear rules make clear tests.', run: function (a) {
        fePhase(a, 0);
        a.show('ca4-f-spec');
      }, wait: 3000 },
      { line: [7, 8], say: 'The agent writes <b>one test per rule</b>. Run them before any code: <b>0 / ' + NT + '</b> pass. Red first proves the tests can fail.', run: function (a) {
        fePhase(a, 1); a.show('ca4-f-spec');
        a.later(300, function () { feTests(a, FE_RUN.red, true); });
      }, wait: 3200 },
      { line: [10], say: 'Ask for a plan in <b>small steps</b>: ' + FE_DIFF.length + ' diffs of ' + FE_DIFF.map(function (x) { return x.lines; }).join(', ') +
        ' lines — each one easy to read.', run: function (a) {
        fePhase(a, 2); a.show('ca4-f-spec'); feTests(a, FE_RUN.red, false);
        a.show('ca4-f-plan');
        a.set('ca4-f-pn', FE_DIFF.length + ' steps · ' + FE_LINES + ' lines in total');
        FE_DIFF.forEach(function (x, j) { a.later(200 * j, function () { a.show('ca4-f-d' + j); tone(a, 'ca4-f-d' + j, 'gray'); a.text('ca4-f-d' + j + 's', 'to do'); }); });
      }, wait: 3000 },
      { line: [11, 12, 13, 16, 17, 18, 19], say: 'Diff 1: <b>' + fePass(FE_RUN.d1) + ' / ' + NT + '</b> pass. Reading it, you spot a raw stack trace shown to shoppers. Log it, ask for a fix.', run: function (a) {
        feBase(a, 3, [1, 0, 0], 0, FE_RUN.red);
        a.text('ca4-f-pn', FE_DIFF.length + ' steps · ' + FE_LINES + ' lines in total');
        [1, 2].forEach(function (j) { a.show('ca4-f-d' + j); tone(a, 'ca4-f-d' + j, 'gray'); a.text('ca4-f-d' + j + 's', 'to do'); });
        a.later(300, function () { feTests(a, FE_RUN.d1, true); });
        a.later(900, function () { feLog(a, 1); feDiff(a, 0, 2); });
      }, wait: 3400 },
      { line: [14, 15, 17, 18], say: 'Diff 2 shows ' + fePass(FE_RUN.d2fake) + ' / ' + NT + ' — but the agent <b>edited a test</b> to make it pass. Put the test back (' +
        fePass(FE_RUN.d2back) + ' / ' + NT + '), then fix the code: <b>' + fePass(FE_RUN.d2) + ' / ' + NT + '</b>.', run: function (a) {
        feBase(a, 3, [2, 1, 0], 1, FE_RUN.d1);
        a.text('ca4-f-pn', FE_DIFF.length + ' steps · ' + FE_LINES + ' lines in total');
        a.show('ca4-f-d2'); tone(a, 'ca4-f-d2', 'gray'); a.text('ca4-f-d2s', 'to do');
        a.later(200, function () { feTests(a, FE_RUN.d2fake, true); tone(a, 'ca4-f-t' + FE_EDITED, 'amber'); a.add('ca4-f-t' + FE_EDITED, 'ca4-flag'); });
        a.later(1300, function () { feTests(a, FE_RUN.d2back, true); feLog(a, 2); });
        a.later(2300, function () { feTests(a, FE_RUN.d2, true); feDiff(a, 1, 2); });
      }, wait: 4200 },
      { line: [12, 13, 16, 17, 18, 19], say: 'Diff 3: <b>' + fePass(FE_RUN.d3) + ' / ' + NT + '</b> pass. Review still finds money stored as float: 1.10 + 2.20 = ' + FE_FLOAT + '. Switch to Decimal.', run: function (a) {
        feBase(a, 3, [2, 2, 1], 2, FE_RUN.d2);
        a.text('ca4-f-pn', FE_DIFF.length + ' steps · ' + FE_LINES + ' lines in total');
        a.later(300, function () { feTests(a, FE_RUN.d3, true); });
        a.later(900, function () { feLog(a, 3); feDiff(a, 2, 2); });
      }, wait: 3600 },
      { line: [21, 22], say: 'All ' + NT + ' tests pass, and the security scan of all diffs finds <b>' + FE_SCAN + '</b> problems.', run: function (a) {
        feBase(a, 4, [2, 2, 2], 3, FE_RUN.d3);
        a.text('ca4-f-pn', FE_DIFF.length + ' steps · ' + FE_LINES + ' lines in total');
        tone(a, 'ca4-f-tests', 'green');
      }, wait: 3000 },
      { line: [23], say: 'Open one PR with the spec, the tests and the fix log. CI is green, a teammate approves, and it <b>merges</b>: ' + FE_LINES + ' lines, ' + FE_LOG.length + ' hand fixes.', run: function (a) {
        feBase(a, 5, [2, 2, 2], 3, FE_RUN.d3);
        a.text('ca4-f-pn', FE_DIFF.length + ' steps · ' + FE_LINES + ' lines in total');
        tone(a, 'ca4-f-tests', 'green');
        a.later(700, function () { fePhase(a, 6); tone(a, 'ca4-f-p6', 'green'); a.show('ca4-f-res'); });
      }, wait: 3400 },
      { line: [5, 17], say: 'Read the fix log after the feature. Repeat mistakes become <b>project rules</b>, so the next feature needs fewer hand fixes.', run: function (a) {
        feBase(a, 6, [2, 2, 2], 3, FE_RUN.d3);
        a.text('ca4-f-pn', FE_DIFF.length + ' steps · ' + FE_LINES + ' lines in total');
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
        ['Hard-coded secrets', 'Keys and passwords in code stay in git history. Rotate a leaked key; load secrets from the environment or a secret store'],
        ['Injection', 'SQL, shell and HTML built by joining strings with user input. Use parameters, argument lists and escaping'],
        ['Invented packages', 'Models suggest package names that do not exist. Attackers can publish malware under those names. Check the registry and pin versions in a lockfile'],
        ['Layers', 'No real secrets in the agent sandbox, a scanner in CI, approved dependencies, and a person who reads the diff']
      ],
      pitfalls: [
        'Trusting green tests: tests check the behaviour you wrote down, not what an attacker can do.',
        'Installing whatever package the assistant names without checking that it exists and is maintained.',
        'Giving the coding agent production keys “just for this task”.'
      ],
      uses: [
        'A pre-merge scan for secrets, injection patterns and unknown dependencies on every PR.',
        'A lockfile and an allow-list of approved packages for the repo.',
        'A review checklist item: “where does user input go?”.'
      ],
      interview: [
        { q: 'Why can AI-written code pass all tests and still be unsafe?', a: 'Tests check the expected behaviour. Security problems are about unexpected inputs and side effects — a leaked key, an injected query — that no test asked about. You need scanning and a security-minded review as well.' },
        { q: 'What is the risk of an invented package name?', a: 'If the name does not exist, an attacker can register it and publish malicious code. The next person who installs it, or a build that pulls it, runs that code. Check every new dependency against the registry and pin it in a lockfile.' },
        { q: 'A coding agent committed an API key. What do you do?', a: 'Treat the key as leaked: revoke and rotate it first, then remove it from code, load it from the environment or a secret store, and add a secret scan to CI so it cannot happen again.' }
      ]
    },

    'measuring-impact': {
      facts: [
        ['Lead time', 'Time from first commit to running in production. Users feel this one'],
        ['Review time', 'How long PRs wait for a reviewer. Large AI diffs make it grow'],
        ['Change failure rate', 'Share of changes that break production or need a hotfix'],
        ['Throughput', 'Small PRs merged per week. Count PRs or tasks, not lines']
      ],
      pitfalls: [
        'Celebrating lines of code or “percent of code written by AI”: easy to grow, says nothing about value.',
        'Comparing one month with no baseline: measure before you roll out the tool.',
        'Using the numbers to rank individuals — people then game them. Use them to improve the team’s flow.'
      ],
      uses: [
        'A monthly team report: PRs, median lead time, median review wait, change failure rate.',
        'A before/after trial: one month without rules, one with small PRs and tests first.',
        'A short developer survey next to the numbers: is the work easier or harder?'
      ],
      interview: [
        { q: 'Why are lines of code a bad productivity metric for AI tools?', a: 'An assistant can produce many lines quickly, so the number always rises. More lines also mean more to review and maintain. What matters is how fast working changes reach users and how often they break.' },
        { q: 'Your team writes more code with AI but ships slower. Why might that be?', a: 'Diffs got bigger, so they wait longer for review and hide more bugs. The bottleneck moved from writing to reviewing. Smaller PRs, tests first and review of every diff usually fix it.' },
        { q: 'Which metrics would you track after adopting a coding assistant?', a: 'Lead time to production, review wait time, change failure rate and throughput in small PRs — plus a developer survey. Compare them with a baseline from before the rollout.' }
      ]
    },

    'team-workflow': {
      facts: [
        ['Project instruction file', 'Rules in the repo (style, tests, “never do X”) that every agent session reads and every person can change in a PR'],
        ['CI gates', 'Lint, tests, security scan, size limit and “tests changed” run on every push, for everyone'],
        ['Second person', 'A human reviewer who is not the author approves before merge — also for AI-written code'],
        ['PR template', 'What and why, how it was tested, and whether AI helped and what was checked by hand']
      ],
      pitfalls: [
        'One giant PR from a long agent session — nobody can review it properly. Split it.',
        'Letting the author (or the same agent) approve its own change.',
        'Keeping rules in one person’s head or chat history instead of the shared file.'
      ],
      uses: [
        'Branch protection: merge only when CI is green and a code owner approved.',
        'Turning repeated review comments into new lines of the project instruction file.',
        'A label or field for AI-assisted PRs so the team can learn from them.'
      ],
      interview: [
        { q: 'How should a team handle PRs written mostly by a coding agent?', a: 'The same way as any PR: small size, CI checks, a clear description of how it was tested, and approval by a person who is not the author. The human who opened it owns it.' },
        { q: 'What goes into a project instruction file?', a: 'How to build and test, code style, architecture notes, and short rules learned from reviews — for example “money uses Decimal”. It lives in the repo so every person and agent uses the same version.' },
        { q: 'Why add a size limit to PRs?', a: 'Review quality drops fast as diffs grow. A limit forces the work into small steps that a reviewer can really read, which catches more bugs and gets changes merged sooner.' }
      ]
    },

    'feature-end-to-end': {
      facts: [
        ['Spec first', 'A short list of rules a person writes; each rule becomes a test'],
        ['Red first', 'Run the new tests before the code exists; they must fail, or they test nothing'],
        ['Small diffs', 'One step at a time, each reviewed and tested before the next'],
        ['Fix log', 'Every hand fix is written down; repeat mistakes become project rules']
      ],
      pitfalls: [
        'Letting the agent change tests to make them pass. Treat any test edit as a red flag.',
        'Skipping review because the tests are green.',
        'Asking for the whole feature in one prompt and getting one huge diff.'
      ],
      uses: [
        'A repeatable checklist for any feature built with a coding agent.',
        'Reviewing the fix log in the retro to update the project instruction file.',
        'Showing a new teammate how the team works with agents.'
      ],
      interview: [
        { q: 'Walk me through how you build a feature with a coding agent.', a: 'Write a short spec, have the agent write one failing test per rule and confirm they fail, ask for a plan of small steps, then for each step review the diff and run the tests. Finish with a security scan, a PR with CI and a teammate’s review, and log what you had to fix.' },
        { q: 'The agent made a failing test pass by changing the test. What now?', a: 'Reject that change, restore the test, and ask the agent to fix the code instead. Add a rule to the project instructions: never edit tests to make them pass unless asked.' },
        { q: 'Why keep a fix log?', a: 'It shows where the agent needs help. Repeated items become shared rules or new checks, so the same mistake does not come back in the next feature.' }
      ]
    }
  });
})();
