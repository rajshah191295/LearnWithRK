/* Software Testing track: Real world lessons (level 'pro'): a flaky-test incident, a test strategy for a
 * Japanese client project, and CI test time budgets.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one render(a, k) that paints the full end state of step k. Numbers come from fixed data
 * with a check that throws if it drifts. Every class and id starts with tst-p- (CSS: realworld.css + core.css).
 * People, companies and figures are fictional examples. Japan practices are described as common practice, not rules. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var vis = function (a, all, on) {
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var F = function (s) {
    var args = arguments;
    return s.replace(/\{(\d)\}/g, function (m, i) { return args[+i + 1]; });
  };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var note = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'tst-note hidden' }); };
  var setNote = function (a, id, t, html) { tone(a, id, t); a.text(id + 't', html); };
  var st = function (render, k, line, say, wait) {
    return { line: line, say: say, run: function (a) { render(a, k); }, wait: wait || 3600 };
  };

  var S = [];

  /* ======================= 1. Incident: the flaky test that hid a bug ======================= */
  var FI_N = 60, FI_FAIL = [7, 23, 41];                  /* CI runs in March, which ones failed */
  /* CI runs per start hour (JST, 0..23) */
  var FI_H = [0, 0, 0, 0, 0, 0, 0, 1, 2, 6, 7, 6, 4, 6, 7, 6, 5, 4, 3, 2, 1, 0, 0, 0];
  var FI_JST = 9;                                         /* UTC+9: before 09:00 JST the UTC date is yesterday */
  var FI_EARLY = sum(FI_H.slice(0, FI_JST));
  var FI_TXN = 1240;
  if (sum(FI_H) !== FI_N || FI_EARLY !== FI_FAIL.length || FI_FAIL.length / FI_N !== 0.05 || (7 + 24 - FI_JST) % 24 !== 22) throw new Error('flaky-incident: data');
  var FI_EV = [['Mar 3', 'test_sales_by_business_day fails 3 of 60 runs. “Just re-run it.”'],
    ['Mar 5', 'CI gets <code>--reruns 2</code>. The build is green again.'],
    ['Apr 1', 'A new nightly batch starts at 00:30 JST.'],
    ['Apr 2', F('Merchants see wrong daily totals: {0} payments dated the day before.', comma(FI_TXN))]];
  var fiE = range(4).map(function (i) { return 'tst-p-f-e' + i; });
  var fiHc = range(24).map(function (i) { return 'tst-p-f-h' + i; });
  var FI_ALL = fiE.concat(['tst-p-f-runs', 'tst-p-f-hist', 'tst-p-f-root', 'tst-p-f-pol', 'tst-p-f-n', 'tst-p-f-moral']);
  var FI_MAXH = Math.max.apply(null, FI_H);

  var fiRender = function (a, k) {
    var on = ['tst-p-f-runs', 'tst-p-f-n'];
    var ne = k === 0 ? 0 : k === 1 ? 1 : k === 2 ? 2 : 4;
    on = on.concat(fiE.slice(0, ne));
    if (k >= 4 && k <= 6) on.push('tst-p-f-hist', 'tst-p-f-root');
    if (k >= 7) on.push('tst-p-f-pol');
    if (k >= 9) on.push('tst-p-f-moral');
    vis(a, FI_ALL, on);
    FI_FAIL.forEach(function (r) { tone(a, 'tst-p-f-r' + r, k === 2 || k === 3 ? 'amber' : 'red'); });
    a.text('tst-p-f-runsh', k === 2 || k === 3 ? F('{0} CI runs · failures now pass on rerun, so they look green', FI_N) : F('{0} CI runs in March · {1} failed', FI_N, FI_FAIL.length));
    fiE.forEach(function (id, i) { tone(a, id, i === 3 ? 'red' : i === 1 ? 'amber' : 'gray'); });
    if (k === 3) a.add('tst-p-f-e3', 'glow'); else a.rm('tst-p-f-e3', 'glow');
    fiHc.forEach(function (id, h) {
      a.css(id, 'height', k >= 4 ? (100 * FI_H[h] / FI_MAXH) + '%' : '0%');
      tone(a, id, h < FI_JST && FI_H[h] ? 'red' : 'blue');
    });
    a.text('tst-p-f-roott', k === 4 ? F('All {0} failures started before 09:00 JST. All {1} later runs passed.', FI_FAIL.length, FI_N - FI_FAIL.length) :
      k === 5 ? 'Server clock is UTC. <code>date.today()</code> at 07:30 JST is still <b>yesterday</b> in UTC (22:30).' :
        'Fix: take the time as an argument, convert to <code>Asia/Tokyo</code>, test fixed instants like 00:30 and 08:59 JST.');
    tone(a, 'tst-p-f-root', k === 6 ? 'green' : k === 5 ? 'red' : 'amber');
    a.text('tst-p-f-polt', k === 7 ?
      '<b>Flaky-test policy</b><br>· no silent reruns: every rerun is reported<br>· a flaky test is quarantined with an owner and a 5-day deadline<br>· CI logs start time, time zone and random seed<br>· a dashboard shows flake rate per test' :
      '<b>Blameless review</b><br>· what made the mistake easy: reruns hid the signal, tests read the real clock<br>· what caught it: a merchant, 4 weeks later<br>· actions, each with an owner and a date: clock injection, policy, dashboard');
    tone(a, 'tst-p-f-pol', k === 7 ? 'green' : 'blue');
    var notes = [
      ['blue', 'Mirai Pay, a payments company, groups payments by <b>business day</b> for its daily merchant reports. One test fails now and then; nobody can reproduce it.'],
      ['amber', 'In March it fails 3 of 60 runs (5%). Each time, someone presses “re-run” and it passes. The team labels it “flaky” and moves on.'],
      ['amber', 'To stop the noise, CI gets automatic reruns. The dashboard turns green. The 3 failures did not disappear; they became <b>invisible</b>.'],
      ['red', F('A new nightly batch runs at 00:30 JST. Next morning merchants report wrong totals: {0} payments were dated the previous day. Incident.', comma(FI_TXN))],
      ['amber', 'The investigation plots the failed runs by start time. They are <b>not random</b>: all started early in the morning, Japan time.'],
      ['red', 'Root cause: the code used the server’s date, and the server runs in UTC. Between 00:00 and 09:00 JST the UTC date is the day before. The “flaky” test had been telling the truth.'],
      ['green', 'The fix makes time an input: <code>business_date(now)</code> converts to Asia/Tokyo, and tests pin exact instants, including the risky hours after midnight.'],
      ['green', 'A process fix too: flaky tests are <b>signals</b>. They are tracked, owned and fixed, never silently retried away.'],
      ['blue', 'A <b>blameless</b> review asks what made the mistake easy and what would catch it sooner, not who to blame. Every action gets an owner and a date.'],
      ['blue', 'A test that fails “randomly” is often failing for a reason you have not found yet. Look for the pattern.']
    ];
    setNote(a, 'tst-p-f-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'pro', id: 'flaky-incident', title: 'Incident: The Flaky Test That Hid a Bug', pillar: 'Incident', file: 'business_date.py',
    tag: 'A test that failed “randomly” 1 run in 20 was retried away. It was a real <b>time-zone bug</b>, and it reached production. Treat flaky tests as <b>signals</b>, not noise.',
    code: [
      '# Mirai Pay · business date (the fix)',
      'from datetime import datetime',
      'from zoneinfo import ZoneInfo',
      'JST = ZoneInfo("Asia/Tokyo")',
      'UTC = ZoneInfo("UTC")',
      '',
      '# before: the server clock is UTC',
      '#   return date.today()',
      '',
      'def business_date(now=None):',
      '    now = now or datetime.now(JST)',
      '    return now.astimezone(JST).date()',
      '',
      'def test_0030_jst_is_that_day():',
      '    t = datetime(2026, 4, 2, 0, 30,',
      '                 tzinfo=JST)',
      '    d = business_date(t)',
      '    assert str(d) == "2026-04-02"',
      '',
      'def test_utc_evening_is_next_jst_day():',
      '    t = datetime(2026, 4, 1, 22, 30,',
      '                 tzinfo=UTC)',
      '    d = business_date(t)',
      '    assert str(d) == "2026-04-02"',
      '',
      '# CI: no silent reruns; flaky test ->',
      '#   quarantine, owner, 5-day deadline'
    ].join('\n'),
    html:
      I('tst-p-f-runs', 20, 16, '<div class="tst-sm" id="tst-p-f-runsh"></div><div class="tst-p-runs">' + range(FI_N).map(function (r) {
        return '<i id="tst-p-f-r' + r + '"' + (FI_FAIL.indexOf(r) >= 0 ? '' : ' class="green"') + '></i>';
      }).join('') + '</div>', { w: 760, cls: 'tst-box hidden' }) +
      FI_EV.map(function (e, i) {
        return I(fiE[i], 20 + i * 192, 92, '<b>' + e[0] + '</b>' + e[1], { w: 184, h: 92, cls: 'tst-p-ev hidden' });
      }).join('') +
      I('tst-p-f-hist', 20, 196, '<div class="tst-sm">CI runs by start hour (JST)</div><div class="tst-p-hist" style="height:70px">' + FI_H.map(function (n, h) {
        return '<span class="tst-p-col"><i id="' + fiHc[h] + '"></i></span>';
      }).join('') + '</div><div class="tst-p-axis"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div>', { w: 440, cls: 'tst-box hidden' }) +
      I('tst-p-f-root', 480, 196, '<div class="hd">root cause</div><div id="tst-p-f-roott"></div>', { w: 300, cls: 'tst-box hidden' }) +
      I('tst-p-f-pol', 20, 196, '<div id="tst-p-f-polt"></div>', { w: 760, cls: 'tst-box hidden' }) +
      note('tst-p-f-n', 20, 330, 760) +
      moral('tst-p-f-moral', 'A “random” failure is a bug you have not found yet'),
    steps: [
      st(fiRender, 0, [0], 'One test fails <b>now and then</b>, and nobody can make it fail on purpose.'),
      st(fiRender, 1, [0], '3 of 60 runs fail. The team calls it <b>flaky</b> and re-runs it.'),
      st(fiRender, 2, [25], 'Automatic <b>reruns</b> turn the build green. The signal is gone, not fixed.'),
      st(fiRender, 3, [6, 7], 'A month later, a midnight batch puts 1,240 payments on the <b>wrong day</b>.'),
      st(fiRender, 4, [6, 7], 'Plot the failures by start time: they all happened <b>before 09:00 JST</b>.'),
      st(fiRender, 5, [6, 7], 'The server runs in <b>UTC</b>, nine hours behind Japan. The test was right all along.'),
      st(fiRender, 6, [9, 10, 11, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23], 'Pass time in as an argument and test <b>exact instants</b> around midnight.'),
      st(fiRender, 7, [25, 26], 'New policy: flaky tests are <b>owned, tracked and fixed</b>, never silently retried.'),
      st(fiRender, 8, [25, 26], 'A <b>blameless</b> review fixes the system that let the bug through.'),
      st(fiRender, 9, [9], 'Flaky tests are <b>signals</b>. Find the pattern before you hit re-run.', 3800)
    ]
  });

  /* ======================= 2. Test strategy for a client project (Japan) ======================= */
  var CS_LV = [['単体テスト', 'UT · unit', 1800, 1800], ['結合テスト', 'IT · integration', 420, 300], ['総合テスト', 'ST · system', 160, 30], ['受入テスト', 'UAT · client', 60, 0]];
  var CS_RISK = [['delivery status update', 3, 3], ['invoice export', 3, 2], ['driver profile edit', 1, 2], ['notice banner', 1, 1]];
  var csDepth = function (s) { return s >= 6 ? 'deep: boundaries, errors, automated' : s >= 3 ? 'standard' : 'smoke only'; };
  var CS_WEEK = [12, 18, 14, 8, 4, 2];
  var CS_CUM = CS_WEEK.map(function (v, i) { return sum(CS_WEEK.slice(0, i + 1)); });
  var CS_KLOC = 25, CS_IT = CS_LV[1][2], CS_BUGS = CS_CUM[CS_CUM.length - 1];
  var CS_AUTO = sum(CS_LV.map(function (l) { return l[3]; })), CS_ALLC = sum(CS_LV.map(function (l) { return l[2]; }));
  if (CS_CUM.join() !== '12,30,44,52,56,58' || CS_IT / CS_KLOC !== 16.8 || CS_BUGS / CS_KLOC !== 2.32 || CS_AUTO !== 2130 || CS_ALLC !== 2440 ||
    CS_RISK.map(function (r) { return r[1] * r[2]; }).join() !== '9,6,2,1') throw new Error('client-test-strategy: data');
  var CS_DEV = [['要件定義', 'requirements'], ['基本設計', 'basic design'], ['詳細設計', 'detailed design']];
  var CS_VM_R = [2, 1, 0];                          /* right box i pairs with left box CS_VM_R[i]: UT-detail, IT-basic, ST-req */
  var csDv = range(3).map(function (i) { return 'tst-p-c-d' + i; });
  var csTv = range(3).map(function (i) { return 'tst-p-c-v' + i; });
  var csVw = range(3).map(function (i) { return 'tst-p-c-vw' + i; });
  var csP = ['tst-p-c-sheet', 'tst-p-c-risk', 'tst-p-c-auto', 'tst-p-c-trace', 'tst-p-c-curve', 'tst-p-c-met', 'tst-p-c-comm'];
  var CS_ALL = csDv.concat(csTv, csP, ['tst-p-c-code', 'tst-p-c-n', 'tst-p-c-moral']);
  var CS_MAXC = CS_CUM[CS_CUM.length - 1];

  var csRender = function (a, k) {
    var on = ['tst-p-c-n'];
    if (k <= 1) on = on.concat(csDv, csTv, ['tst-p-c-code']);
    if (k >= 2 && k <= 8) on.push(csP[k - 2]);
    if (k === 9) on.push('tst-p-c-comm', 'tst-p-c-moral');
    vis(a, CS_ALL, on);
    if (k <= 1) a.draw(csVw); else a.rm(csVw, 'drawn');
    csTv.forEach(function (id) { tone(a, id, k === 1 ? 'green' : 'gray'); });
    CS_LV.forEach(function (l, i) { a.css('tst-p-c-ab' + i, 'width', (100 * l[3] / l[2]) + '%'); });
    CS_CUM.forEach(function (c, i) { a.css('tst-p-c-cb' + i, 'height', k >= 6 ? (100 * c / CS_MAXC) + '%' : '0%'); });
    var notes = [
      ['blue', 'Sakura Logistics, a Japanese delivery company, orders a parcel-tracking system from an IT vendor. Many Japanese clients plan testing on the <b>V-model</b>: each design step has a matching test level.'],
      ['green', 'Common names: <b>単体テスト</b> (unit), <b>結合テスト</b> (integration), <b>総合テスト</b> (system), then the client’s <b>受入テスト</b> (acceptance). Use the client’s words in every plan and report.'],
      ['purple', 'The client expects a <b>テスト仕様書</b>: a spreadsheet with one row per test case, steps, expected result, result (OK/NG) and <b>エビデンス</b>, proof such as screenshots or logs. NG rows link to a bug ticket (障害票).'],
      ['amber', 'Not every feature needs the same depth. Score <b>impact × likelihood</b> and spend effort where failure hurts most.'],
      ['blue', F('Automate where it pays: all unit tests, most API integration tests, a few system flows. {0} of {1} cases are automated; people focus on business flows and UAT support.', comma(CS_AUTO), comma(CS_ALLC))],
      ['green', 'Link everything: requirement → spec row → automated test. A pytest marker carries the spec ID, and the JUnit XML report fills the result column, so evidence is produced on every run.'],
      ['amber', 'Many clients ask for a <b>bug convergence curve</b> (バグ収束曲線): cumulative bugs per week. Flattening means fewer new bugs are being found; with all severe bugs closed, it supports the exit decision.'],
      ['blue', F('Quality reports often include <b>test density</b> and <b>bug density</b> per KLOC (thousand lines of code). Compare them with the client’s or your company’s own past projects, not with a universal number.')],
      ['green', 'Agree the rules at kickoff: spec format, evidence level, severity scale, who reviews and signs off each level, and the weekly report. Surprises at acceptance (検収) are the expensive kind.'],
      ['blue', 'Speak the client’s test language, automate the evidence, and test deepest where the risk is.']
    ];
    setNote(a, 'tst-p-c-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'pro', id: 'client-test-strategy', title: 'Test Strategy for a Client Project (Japan)', pillar: 'Client', file: 'test_it_status.py',
    tag: 'Japanese clients often expect test levels on the V-model, a <b>テスト仕様書</b> with evidence and a bug curve. Meet those expectations, and use <b>automation and risk</b> to do it well.',
    code: [
      '# Sakura Logistics · IT phase',
      '# pytest.ini: markers = case, req',
      'import pytest',
      '',
      '@pytest.mark.case("IT-0142")  # spec row',
      '@pytest.mark.req("REQ-012")',
      'def test_status_update_to_delivered(api):',
      '    r = api.post("/deliveries/88/status",',
      '                 json={"status": "delivered"})',
      '    assert r.status_code == 200',
      '    d = api.get("/deliveries/88").json()',
      '    assert d["status"] == "delivered"',
      '',
      '# $ pytest --junitxml=it-results.xml',
      '# -> result + evidence columns filled',
      '',
      'KLOC = 25',
      'IT_CASES, IT_BUGS = 420, 58',
      'print(IT_CASES / KLOC)  # 16.8 cases/KLOC',
      'print(IT_BUGS / KLOC)   # 2.32 bugs/KLOC',
      'NEW_BUGS = [12, 18, 14, 8, 4, 2]  # weekly'
    ].join('\n'),
    html: svg(csVw.map(function (id, i) {
      var l = CS_VM_R[i], ly = 20 + l * 64 + 24, ry = 20 + (2 - i) * 64 + 24;
      return wire(id, 'M ' + (30 + l * 40 + 200) + ' ' + ly + ' L ' + (540 - (2 - i) * 40 + 40 * 0) + ' ' + ry, { cls: 'dashed', marker: 'none' });
    }).join('')) +
      CS_DEV.map(function (d, i) {
        return I(csDv[i], 30 + i * 40, 20 + i * 64, d[0] + '<small>' + d[1] + '</small>', { w: 200, h: 50, cls: 'tst-p-vm blue hidden' });
      }).join('') +
      I('tst-p-c-code', 300, 212, '実装<small>code</small>', { w: 200, h: 50, cls: 'tst-p-vm purple hidden' }) +
      range(3).map(function (i) {
        var lv = CS_LV[i];
        return I(csTv[i], 540 - (2 - i) * 40 + 40 * 0 + (2 - i) * 0, 20 + (2 - i) * 64, lv[0] + '<small>' + lv[1] + (i === 2 ? ' · then ' + CS_LV[3][0] + ' UAT' : '') + '</small>', { w: 240, h: 50, cls: 'tst-p-vm hidden' });
      }).join('') +
      I('tst-p-c-sheet', 20, 20, '<div class="hd">テスト仕様書 · 結合テスト</div><table class="tst-p-sheet"><tr><th>No.</th><th>項目 item</th><th>手順 steps</th><th>期待結果 expected</th><th>結果</th><th>エビデンス</th></tr>' +
        '<tr><td>IT-0142</td><td>status → delivered</td><td>1. driver logs in<br>2. opens parcel 88<br>3. taps Delivered</td><td>status is delivered; customer gets an email</td><td><b class="tst-st green">OK</b></td><td>IT-0142.png</td></tr>' +
        '<tr><td>IT-0143</td><td>status after cancel</td><td>1. cancel parcel 89<br>2. try Delivered</td><td>error shown; status unchanged</td><td><b class="tst-st red">NG</b></td><td>障害票 #57</td></tr></table>', { w: 760, cls: 'tst-box hidden' }) +
      I('tst-p-c-risk', 20, 20, '<div class="hd">risk = impact × likelihood (1–3)</div>' + CS_RISK.map(function (r) {
        var s = r[1] * r[2];
        return '<div class="tst-row ' + (s >= 6 ? 'red' : s >= 3 ? 'amber' : 'green') + '"><span>' + r[0] + '</span><span class="tst-m">' + r[1] + ' × ' + r[2] + ' = <b>' + s + '</b> · ' + csDepth(s) + '</span></div>';
      }).join(''), { w: 760, cls: 'tst-box hidden' }) +
      I('tst-p-c-auto', 20, 20, '<div class="hd">cases per level · automated share</div>' + CS_LV.map(function (l, i) {
        return '<div class="tst-m" style="margin-top:6px">' + l[0] + ' (' + l[1] + ') · ' + comma(l[3]) + ' / ' + comma(l[2]) + '</div><span class="tst-bar green"><i id="tst-p-c-ab' + i + '"></i></span>';
      }).join(''), { w: 760, cls: 'tst-box hidden' }) +
      I('tst-p-c-trace', 20, 60, '<div class="tst-chips" style="justify-content:center">' +
        ['REQ-012', '→', 'IT-0142', '→', 'test_status_update_to_delivered', '→', 'it-results.xml', '→', 'OK + evidence'].map(function (c, i) {
          return c === '→' ? '<span class="tst-m">→</span>' : '<span class="tst-chip ' + ['blue', '', 'purple', '', 'green', '', 'amber', '', 'green'][i] + '">' + c + '</span>';
        }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      I('tst-p-c-curve', 20, 20, '<div class="hd">結合テスト · cumulative bugs by week</div><div class="tst-p-hist" style="height:150px">' + CS_CUM.map(function (c, i) {
        return '<span class="tst-p-col"><span class="tst-m" style="text-align:center">' + c + '</span><i id="tst-p-c-cb' + i + '" class="amber"></i></span>';
      }).join('') + '</div><div class="tst-p-axis">' + CS_CUM.map(function (c, i) { return '<span>W' + (i + 1) + '</span>'; }).join('') + '</div>', { w: 440, cls: 'tst-box hidden' }) +
      I('tst-p-c-met', 20, 20, '<div class="hd">quality figures · 結合テスト</div>' +
        '<div class="tst-row blue"><span>size</span><b class="tst-m">' + CS_KLOC + ' KLOC</b></div>' +
        '<div class="tst-row blue"><span>test density (cases ÷ KLOC)</span><b class="tst-m">' + CS_IT + ' ÷ ' + CS_KLOC + ' = ' + (CS_IT / CS_KLOC) + '</b></div>' +
        '<div class="tst-row amber"><span>bug density (bugs ÷ KLOC)</span><b class="tst-m">' + CS_BUGS + ' ÷ ' + CS_KLOC + ' = ' + (CS_BUGS / CS_KLOC) + '</b></div>', { w: 760, cls: 'tst-box hidden' }) +
      I('tst-p-c-comm', 20, 20, '<div class="hd">agree at kickoff</div>' +
        ['spec format and columns (テスト仕様書)', 'evidence level: screenshot, log or report', 'bug ticket fields and severity scale (障害票)', 'who reviews and signs off each level', 'weekly report: progress, bugs, curve, risks'].map(function (t) {
          return '<div class="tst-row green"><span>✓ ' + t + '</span></div>';
        }).join(''), { w: 760, cls: 'tst-box hidden' }) +
      note('tst-p-c-n', 20, 300, 760) +
      moral('tst-p-c-moral', 'Speak the client’s test language; automate the evidence'),
    steps: [
      st(csRender, 0, [0], 'Many Japanese clients plan tests on the <b>V-model</b>: each design step has its test level.'),
      st(csRender, 1, [0], 'Use the client’s names for the levels: <b>単体・結合・総合・受入</b>.'),
      st(csRender, 2, [4, 6], 'The <b>テスト仕様書</b> lists each case with steps, expected result, OK/NG and evidence.'),
      st(csRender, 3, [5], 'Rank features by <b>risk</b> and test the risky ones deepest.'),
      st(csRender, 4, [6, 7, 8, 9, 10, 11], '<b>Automate</b> unit and most integration tests; people handle the business flows.'),
      st(csRender, 5, [4, 5, 13, 14], '<b>Traceability</b>: requirement → spec row → test → report, generated on every run.'),
      st(csRender, 6, [20], 'The <b>bug convergence curve</b> flattens as testing finds fewer new bugs.'),
      st(csRender, 7, [16, 17, 18, 19], '<b>Test and bug density</b> per KLOC, compared with past projects.'),
      st(csRender, 8, [1], 'Agree formats, evidence and sign-off <b>at kickoff</b>, not at acceptance.'),
      st(csRender, 9, [4, 13], 'Meet the client’s expectations, and use <b>automation and risk</b> to meet them well.', 3800)
    ]
  });

  /* ======================= 3. CI test time budgets ======================= */
  var CI_NAMES = ['install', 'lint', 'unit', 'integration', 'e2e'];
  var CI_STATE = [
    [4, 2, 6, 11, 15], [4, 2, 6, 11, 15], [4, 2, 6, 11, 15],
    [4, 2, 6, 7, 15], [1, 2, 6, 7, 15], [1, 2, 1.8, 2.2, 15],
    [1, 2, 1.8, 2.2, 2], [1, 2, 1.8, 2.2, 2], [1, 2, 1.8, 2.2, 2], [1, 2, 1.8, 2.2, 2]
  ];
  var CI_MAIN = [1, 2, 1.8, 2.2, 5];
  var CI_BUDGET = 10, CI_PX = 19, CI_X = 20;
  var CI_TOT = CI_STATE.map(function (s) { return Math.round(10 * sum(s)) / 10; });
  var CI_SLOW = [['test_export_big_csv', 48], ['test_monthly_report_pdf', 35], ['test_sync_all_stores', 31], ['test_import_catalog', 22], ['test_search_reindex', 18]];
  if (CI_TOT[0] !== 38 || CI_TOT[3] !== 34 || CI_TOT[4] !== 31 || CI_TOT[5] !== 22 || CI_TOT[9] !== 9 || !(CI_TOT[9] <= CI_BUDGET) ||
    Math.round(10 * sum(CI_MAIN)) / 10 !== 12 || 40 * CI_PX > 760) throw new Error('ci-time-budget: data');
  var CI_TONE = ['gray', 'purple', 'green', 'blue', 'red'];
  var ciS = range(5).map(function (i) { return 'tst-p-t-s' + i; });
  var ciM = range(5).map(function (i) { return 'tst-p-t-m' + i; });
  var CI_ALL = ciS.concat(ciM, ['tst-p-t-lbl', 'tst-p-t-tot', 'tst-p-t-bud', 'tst-p-t-budl', 'tst-p-t-mlbl', 'tst-p-t-leg', 'tst-p-t-det', 'tst-p-t-n', 'tst-p-t-moral']);
  var mm = function (v) { return (v % 1 ? v.toFixed(1) : String(v)); };
  var place = function (a, ids, vals, y) {
    var x = CI_X;
    ids.forEach(function (id, i) {
      a.move(id, x, y);
      a.css(id, 'width', (vals[i] * CI_PX) + 'px');
      a.text(id, mm(vals[i]));
      x += vals[i] * CI_PX;
    });
  };

  var ciRender = function (a, k) {
    var on = ciS.concat(['tst-p-t-lbl', 'tst-p-t-tot', 'tst-p-t-leg', 'tst-p-t-n']);
    if (k >= 1) on.push('tst-p-t-bud', 'tst-p-t-budl');
    if (k >= 1 && k <= 8) on.push('tst-p-t-det');
    if (k >= 6) on = on.concat(ciM, ['tst-p-t-mlbl']);
    if (k >= 9) on.push('tst-p-t-moral');
    vis(a, CI_ALL, on);
    place(a, ciS, CI_STATE[k], 44);
    place(a, ciM, CI_MAIN, 110);
    a.draw('tst-p-t-bud');
    var tot = CI_TOT[k];
    a.text('tst-p-t-tot', F('{0} min', mm(tot)));
    tone(a, 'tst-p-t-tot', tot <= CI_BUDGET ? 'green' : 'red');
    var det = {
      1: '<b>Budgets</b> · pull request checks ≤ 10 min · after merge ≤ 20 min · nightly: the full suite, no limit',
      2: '<b>pytest --durations=5</b><br>' + CI_SLOW.map(function (t) { return t[0] + ' ' + t[1] + ' s'; }).join(' · '),
      3: '<b>Fix the slowest tests</b>: smaller test data, one shared read-only database per session. Integration 11 → 7 min.',
      4: '<b>Cache dependencies</b> between runs (pip cache keyed on the lock file). Install 4 → 1 min.',
      5: '<b>Run in parallel</b> with pytest-xdist (<code>-n 4</code>). Unit 6 → 1.8, integration 7 → 2.2 min. Not 4× faster: start-up and shared fixtures cost time.',
      6: '<b>Split the suites</b>: pull requests run 3 smoke e2e tests (2 min). The full e2e suite runs after merge, sharded over 3 runners (5 min).',
      7: '<b>Guard the budget</b>: chart the weekly median, alert above 10 min, show new slow tests in the PR. Later: run only tests affected by the change.',
      8: F('<b>Result</b>: pull request {0} → <b>{1} min</b> · after merge {2} min · nightly: everything', CI_TOT[0], mm(CI_TOT[9]), mm(Math.round(10 * sum(CI_MAIN)) / 10))
    };
    if (det[k]) a.text('tst-p-t-dett', det[k]);
    tone(a, 'tst-p-t-det', k === 8 ? 'green' : k === 1 || k === 7 ? 'amber' : 'blue');
    var hi = { 3: 3, 4: 0, 6: 4 };
    ciS.forEach(function (id, i) {
      if (hi[k] === i || (k === 5 && (i === 2 || i === 3))) a.add(id, 'glow'); else a.rm(id, 'glow');
    });
    var notes = [
      ['red', F('Hanabi Retail’s pull-request pipeline takes <b>{0} minutes</b>. Developers start something else while they wait, batch changes, and merge bigger, riskier diffs.', CI_TOT[0])],
      ['amber', F('Set a <b>budget</b> the team agrees on, like a performance target: pull request checks within {0} minutes. Today we are {1} minutes over.', CI_BUDGET, CI_TOT[0] - CI_BUDGET)],
      ['blue', 'Measure before changing anything. <code>pytest --durations</code> lists the slowest tests; a few tests often take a large share of the time.'],
      ['blue', F('Fix the worst offenders first. The pipeline drops to {0} minutes.', mm(CI_TOT[3]))],
      ['blue', F('Cache what does not change. {0} minutes.', mm(CI_TOT[4]))],
      ['blue', F('Spread tests over CPU cores with pytest-xdist. Tests must be independent for this to work. {0} minutes.', mm(CI_TOT[5]))],
      ['green', F('Not every check must block every pull request. Smoke e2e on the PR, the full e2e suite after merge: <b>{0} minutes</b>, inside the budget.', mm(CI_TOT[6]))],
      ['amber', 'Budgets erode one slow test at a time. Track the trend and make new slow tests visible in review.'],
      ['green', F('From {0} to {1} minutes on every pull request, with nothing deleted: every test still runs, just at the right moment.', CI_TOT[0], mm(CI_TOT[9]))],
      ['blue', 'Treat CI time as a budget: measure, fix the slowest, parallelise, and split by when feedback is needed.']
    ];
    setNote(a, 'tst-p-t-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'pro', id: 'ci-time-budget', title: 'Test Time Budgets in CI', pillar: 'CI/CD', file: 'ci_budget.py',
    tag: 'A slow pipeline makes people wait, batch changes and skip tests. Set a <b>time budget</b>, measure, fix the slowest tests, run in <b>parallel</b>, and split suites by when you need the answer.',
    code: [
      '# Hanabi Retail · CI test budget (minutes)',
      'STAGES = {"install": 4, "lint": 2,',
      '          "unit": 6, "integration": 11,',
      '          "e2e": 15}',
      'print(sum(STAGES.values()))     # 38',
      'BUDGET_PR = 10',
      '',
      '# 1. find the slow tests',
      '#    pytest --durations=5',
      '# 2. fix 3 slowest: integration 11 -> 7',
      '# 3. cache dependencies: install 4 -> 1',
      '# 4. parallel: pytest -n 4 (pytest-xdist)',
      '#    unit 6 -> 1.8, integration 7 -> 2.2',
      '# 5. PR: e2e smoke only (-m smoke): 2',
      '#    after merge: full e2e, 3 shards: 5',
      'PR = {"install": 1, "lint": 2,',
      '      "unit": 1.8, "integration": 2.2,',
      '      "e2e": 2}',
      'pr = round(sum(PR.values()), 1)',
      'assert pr <= BUDGET_PR, pr     # 9.0'
    ].join('\n'),
    html: svg(wire('tst-p-t-bud', 'M ' + (CI_X + CI_BUDGET * CI_PX) + ' 34 L ' + (CI_X + CI_BUDGET * CI_PX) + ' 156', { cls: 'dashed', marker: 'none' })) +
      I('tst-p-t-lbl', CI_X, 18, 'pull request pipeline', { cls: 'label hidden' }) +
      I('tst-p-t-budl', CI_X + CI_BUDGET * CI_PX + 6, 18, 'budget 10 min', { cls: 'label hidden' }) +
      I('tst-p-t-tot', 560, 12, '', { w: 180, cls: 'tst-st red hidden', style: 'text-align:center;font-size:14px' }) +
      ciS.map(function (id, i) { return I(id, CI_X, 44, '', { h: 34, cls: 'tst-p-seg ' + CI_TONE[i] + ' hidden' }); }).join('') +
      I('tst-p-t-mlbl', CI_X, 88, 'after merge', { cls: 'label hidden' }) +
      ciM.map(function (id, i) { return I(id, CI_X, 110, '', { h: 34, cls: 'tst-p-seg ' + CI_TONE[i] + ' hidden' }); }).join('') +
      I('tst-p-t-leg', CI_X, 156, '<div class="tst-chips">' + CI_NAMES.map(function (n, i) {
        return '<span class="tst-chip ' + CI_TONE[i] + '">' + n + '</span>';
      }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      I('tst-p-t-det', CI_X, 200, '<span id="tst-p-t-dett"></span>', { w: 760, cls: 'tst-box hidden' }) +
      note('tst-p-t-n', 20, 306, 760) +
      moral('tst-p-t-moral', 'Measure, fix the slowest, parallelise, split by when you need the answer'),
    steps: [
      st(ciRender, 0, [1, 2, 3, 4], 'Every pull request waits <b>38 minutes</b> for its checks.'),
      st(ciRender, 1, [5], 'Agree a <b>budget</b>: pull request checks within 10 minutes.'),
      st(ciRender, 2, [7, 8], '<b>Measure</b> first: --durations shows where the time goes.'),
      st(ciRender, 3, [9], 'Speed up the <b>slowest tests</b> first: 38 → 34 minutes.'),
      st(ciRender, 4, [10], '<b>Cache</b> dependencies: 34 → 31 minutes.'),
      st(ciRender, 5, [11, 12], 'Run tests <b>in parallel</b> with pytest-xdist: 31 → 22 minutes.'),
      st(ciRender, 6, [13, 14], '<b>Split</b> suites: smoke e2e on the PR, the full e2e after merge. 9 minutes.'),
      st(ciRender, 7, [5, 19], '<b>Guard</b> the budget, or it slowly grows back.'),
      st(ciRender, 8, [15, 16, 17, 18, 19], 'From 38 to <b>9 minutes</b>, and every test still runs.'),
      st(ciRender, 9, [19], 'Fast feedback is a <b>feature</b> of your pipeline. Budget it.', 3800)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'flaky-incident': {
      facts: [
        ['Flake rate', 'Share of runs in which a test fails on unchanged code.'],
        ['Rerun plugins', 'pytest-rerunfailures (--reruns N) retries failed tests; useful only if reruns are reported.'],
        ['zoneinfo', 'Python’s standard time-zone module (3.9+): ZoneInfo("Asia/Tokyo").'],
        ['JST', 'Japan Standard Time, UTC+9, with no daylight saving time.'],
        ['Clock injection', 'Passing “now” (or a clock function) in, so tests can fix the time.'],
        ['Blameless postmortem', 'An incident review focused on system causes and actions, not on blaming people.']
      ],
      pitfalls: [
        'Calling a failure “flaky” without looking for a pattern (time, order, data, machine).',
        'Global automatic retries that nobody reviews.',
        'Code that reads the system clock or time zone directly, deep inside business logic.',
        'Postmortem actions with no owner or date, so nothing changes.'
      ],
      uses: [
        'Payments, billing and reporting systems with day cut-offs in a local time zone.',
        'Flake dashboards that group failures by start time, runner and test order.'
      ],
      interview: [
        { q: 'A test fails 5% of the time. What do you do?', a: 'Treat it as a bug until proven otherwise. Collect failures with context (time, seed, order, runner), look for a pattern, reproduce it, and fix the cause. Meanwhile quarantine it with an owner, not a silent retry.' },
        { q: 'How do you make date logic testable?', a: 'Inject the clock: pass now or a clock function as an argument, convert to the business time zone explicitly, and write tests at fixed instants around midnight and other cut-offs.' }
      ]
    },
    'client-test-strategy': {
      facts: [
        ['単体テスト (UT)', 'Unit testing, usually done by developers against the detailed design.'],
        ['結合テスト (IT)', 'Integration testing between modules and with external systems, against the basic design.'],
        ['総合テスト (ST)', 'System testing of the whole system against the requirements, often including non-functional tests.'],
        ['受入テスト (UAT)', 'Acceptance testing by the client before acceptance (検収).'],
        ['テスト仕様書', 'Test specification: test cases with steps, expected results and results, often in a spreadsheet.'],
        ['エビデンス', 'Evidence that a test was run and passed: screenshots, logs, reports.']
      ],
      pitfalls: [
        'Assuming the client accepts “we have automated tests” without a spec and evidence they can review.',
        'Writing thousands of low-risk cases while the risky flows get shallow coverage.',
        'Screenshots pasted by hand for every case, which costs days; generate evidence where possible.',
        'Reading bug density as good or bad without a baseline from similar projects.'
      ],
      uses: [
        'SI projects for Japanese enterprises and public-sector clients with formal phase gates.',
        'Hybrid plans: automated UT and API tests feeding the spec, manual ST and UAT for business flows.'
      ],
      interview: [
        { q: 'How would you bring test automation to a client that expects Excel test specs?', a: 'Keep the spec as the shared view, but give each row an ID that automated tests carry (for example a pytest marker), and fill results and evidence from the test reports. The client gets their format; the team gets repeatable tests.' },
        { q: 'What does a flattening bug curve tell you, and what does it not?', a: 'Fewer new bugs are being found per week, which supports ending the phase if severe bugs are closed. It does not prove quality by itself: a flat curve can also mean testing slowed down, so check test progress alongside it.' }
      ]
    },
    'ci-time-budget': {
      facts: [
        ['pytest --durations=N', 'Lists the N slowest test phases (setup, call, teardown) after a run.'],
        ['pytest-xdist', 'Runs tests in parallel worker processes: pytest -n 4 or -n auto.'],
        ['Sharding', 'Splitting a suite across several CI machines that run at the same time.'],
        ['Markers', '-m smoke selects tests marked @pytest.mark.smoke for a fast subset.'],
        ['Test impact analysis', 'Running only the tests affected by the changed files.'],
        ['Dependency cache', 'Reusing downloaded packages between CI runs, keyed on the lock file.']
      ],
      pitfalls: [
        'Parallelising tests that share state; they then fail randomly.',
        'Deleting slow tests instead of moving them to a later stage.',
        'Caching keyed on nothing, so stale dependencies hide real install problems.',
        'No owner for pipeline speed, so it grows a minute at a time.'
      ],
      uses: [
        'Pull request pipelines kept under about 10 minutes so developers stay in flow.',
        'Nightly full runs across browsers and databases, with results posted to the team channel.'
      ],
      interview: [
        { q: 'Our CI takes 40 minutes. Where do you start?', a: 'Measure: find which stages and which tests take the time. Then fix the slowest tests, cache dependencies, parallelise independent tests, and move slow suites that do not need to block a pull request to after merge or nightly. Agree a budget and track it.' },
        { q: 'Why does pytest -n 4 not make the suite 4 times faster?', a: 'Worker start-up, uneven test lengths, session fixtures built per worker, and shared resources like a database all add overhead. The slowest single test also sets a floor.' }
      ]
    }
  });
})();
