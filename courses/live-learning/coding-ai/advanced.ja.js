/* AI Coding Assistants track — advanced lessons: planning big changes, parallel agents,
 * guardrails (permissions, sandboxes, hooks) and AI-assisted code review.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below (with checks that throw if they drift),
 * and every step sets its end state explicitly so fast-forward (a.instant) lands on the same picture.
 * CSS: advanced.css (every class and element id is prefixed ca3-). Practice: practice-advanced.js. */
(function () {
  'use strict';
  var I = LL.item;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var bar = function (id, cls) { return '<span class="ca3-bar ' + (cls || '') + '"><i id="' + id + '"></i></span>'; };
  var pad = function (s, n) { s = String(s); while (s.length < n) s += ' '; return s; };
  var lpad = function (s, n) { s = String(s); while (s.length < n) s = ' ' + s; return s; };
  /* a tag whose text and tone are set from a fixed key (never from display text) */
  var setTag = function (a, id, key, MAP) { a.text(id, MAP[key].t); tone(a, id, MAP[key].c); a.show(id); };

  var S = [];

  /* ======================= 1. Planning big changes in small diffs ======================= */
  var PB = [
    { n: 'add Money type + tests', ph: 0, files: 2, lines: 80 },
    { n: 'old float API calls Money', ph: 0, files: 3, lines: 60 },
    { n: 'move cart to Money', ph: 1, files: 6, lines: 140 },
    { n: 'move checkout to Money', ph: 1, files: 7, lines: 170 },
    { n: 'delete old float helpers', ph: 2, files: 4, lines: 50 }
  ];
  var PB_PH = [{ t: 'expand', c: 'blue' }, { t: 'migrate', c: 'purple' }, { t: 'contract', c: 'amber' }];
  var PB_MAX = 200, PB_FAIL = 3, PB_FAILN = 2;
  var PB_LINES = sum(PB.map(function (s) { return s.lines; }));
  var PB_FILES = sum(PB.map(function (s) { return s.files; }));
  var PB_BIG = Math.max.apply(null, PB.map(function (s) { return s.lines; }));
  var PB_RISK = Math.round(100 * PB_BIG / PB_LINES);
  if (PB_LINES !== 500 || PB_FILES !== 22 || PB_BIG !== 170 || PB_RISK !== 34 || PB.length !== 5 ||
      !PB.every(function (s) { return s.lines <= PB_MAX; }) || PB[PB_FAIL].lines !== PB_BIG) throw new Error('plan-big-changes: data');

  var PB_ST = {
    ok: { t: '✓ コミット', c: 'green' },
    fail: { t: '✗ ' + PB_FAILN + ' 件失敗', c: 'red' },
    back: { t: '↺ 取り消し済み', c: 'amber' }
  };
  var pbRow = function (s, i) {
    var p = 'ca3-pb-r' + i;
    return '<div class="ca3-pr" id="' + p + '"><b class="ca3-n">' + (i + 1) + '</b>' +
      '<span class="ca3-tag ' + PB_PH[s.ph].c + '">' + PB_PH[s.ph].t + '</span>' +
      '<span class="ca3-nm">' + s.n + '</span>' + bar(p + 'b', 'ca3-pbar') +
      '<b class="ca3-v" id="' + p + 'v">–</b><span class="ca3-tag ca3-st hidden" id="' + p + 's"></span></div>';
  };
  var pbDone = function (a, i) { setTag(a, 'ca3-pb-r' + i + 's', 'ok', PB_ST); tone(a, 'ca3-pb-r' + i, 'green'); };
  var pbCmp = function (r, label) {
    var p = 'ca3-pb-c' + r;
    return I(p, 30, 286 + r * 34,
      '<span class="ca3-cl">' + label + '</span>' + bar(p + 'b') + '<b class="ca3-cv" id="' + p + 'v">–</b>',
      { w: 740, h: 28, cls: 'ca3-cmp ' + (r ? 'green' : 'red') + ' hidden' });
  };

  S.push({
    level: 'adv', id: 'plan-big-changes', title: '大きな変更を小さな差分で計画する', pillar: 'プランニング', file: 'migrate_prices.py',
    tag: 'エージェントにはまず<b>計画</b>を出させ、それぞれがテストに通る<b>小さなステップ</b>として出荷します。巨大な差分 1 つにはしません。',
    code: [
      'PLAN = [                                  # small, safe, testable steps'
    ].concat(PB.map(function (s) {
      return pad('    ("' + s.n + '",', 34) + lpad(s.lines, 4) + '),';
    }), [
      ']',
      'MAX_DIFF = ' + PB_MAX + '                            # lines a reviewer can really read',
      '',
      'def agent(task): return f"<diff: {task}>"  # stand-in coding agent',
      'def run_tests(): return True              # stand-in test run',
      'def commit(diff, msg): print("commit:", msg)',
      '',
      'def ship(plan):',
      '    for step, size in plan:',
      '        assert size <= MAX_DIFF, f"split {step!r} again"',
      '        diff = agent(f"Do ONLY this step: {step}")',
      '        if not run_tests():               # app must work after every step',
      '            return f"revert {step!r} only" # small blast radius',
      '        commit(diff, step)                # one step = one commit',
      '    return "done"',
      '',
      'plan = agent("Plan only, no code yet: prices float -> cents")',
      'ship(PLAN)        # ' + PB.length + ' diffs · ' + PB_LINES + ' lines · biggest ' + PB_BIG
    ]).join('\n'),
    html:
      I('ca3-pb-task', 30, 14, 'タスク：<b>ShopCo の価格を浮動小数点から整数のセントに切り替える</b>', { cls: 'chip amber hidden' }) +
      I('ca3-pb-big', 30, 56, '<div class="hd">巨大な差分 1 つ</div>' +
        '<div class="ca3-ln">変更ファイル <b>' + PB_FILES + '</b></div>' +
        '<div class="ca3-ln">変更行数 <b>' + PB_LINES + '</b></div>' +
        '<div class="ca3-ln">コミット数 <b>1</b></div>' +
        '<div class="ca3-ln">テスト実行 <b>最後に 1 回だけ</b></div>' +
        '<div class="ca3-sub red" id="ca3-pb-bs">レビュー：大きすぎて読めない</div>' +
        '<div class="ca3-sub red hidden" id="ca3-pb-bf">失敗 → やり直し ' + PB_LINES + ' 行</div>',
        { w: 200, h: 218, cls: 'card red ca3-card hidden' }) +
      I('ca3-pb-plan', 250, 56, '<div class="hd">計画 · ' + PB.length + ' つの小さなステップ</div>' +
        '<div class="ca3-ph"><span>#</span><span>フェーズ</span><span>ステップ</span><span>サイズ / ' + PB_MAX + '</span><span>行数</span><span>テスト</span></div>' +
        PB.map(pbRow).join(''), { w: 520, h: 218, cls: 'card blue ca3-card hidden' }) +
      pbCmp(0, '巨大な差分 1 つ：壊れたら失う作業量') +
      pbCmp(1, '小さなステップ：1 つ壊れたら失う作業量') +
      I('ca3-pb-note', 30, 358, '<b>expand</b> → <b>migrate</b> → <b>contract</b>：新しいものを古いものの横に追加し、呼び出し元を移し、最後に古いものを削除します。どのステップの後もアプリは動きます。',
        { w: 740, cls: 'ca3-note ca3-center blue hidden' }) +
      moral('ca3-pb-moral', 404, 'まず計画、次に小さなグリーンのステップ。1 ステップ 1 コミット'),
    steps: [
      { line: 22, say: '大きな変更が来ました。一度に頼むと、エージェントは<b>巨大な差分 1 つ</b>を返します： ' + PB_FILES + ' ファイル、 ' + PB_LINES + ' 行。これでは誰もまともにレビューできません。', run: function (a) {
        a.show('ca3-pb-task ca3-pb-big');
      }, wait: 3000 },
      { line: [22, 0, 1, 2, 3, 4, 5, 6], say: 'より良い方法：まず<b>コードなしの計画</b>を頼みます。エージェントは作業を ' + PB.length + ' ステップに分け、どのステップの後もアプリは動く状態を保ちます。', run: function (a) {
        a.show('ca3-pb-plan');
        a.add('ca3-pb-big', 'dim');
      }, wait: 3000 },
      { line: [7, 15], say: '各ステップのサイズを上限 <b>' + PB_MAX + ' 行</b>と比べます。すべて合格で、最大は <b>' + PB_BIG + '</b> 行です。大きすぎるステップはさらに分割します。', run: function (a) {
        PB.forEach(function (s, i) {
          a.css('ca3-pb-r' + i + 'b', 'width', pct(s.lines / PB_MAX));
          a.set('ca3-pb-r' + i + 'v', String(s.lines));
        });
      }, wait: 3000 },
      { line: [16, 17, 19], say: 'ステップ 1–2 は <b>expand</b>：古いコードの横に新しい Money 型を追加します。テストはグリーンのままなので、各ステップが <b>1 コミット</b>になります。', run: function (a) {
        pbDone(a, 0); pbDone(a, 1);
      }, wait: 2800 },
      { line: [14, 16, 19], say: 'ステップ 3 でカートを Money に<b>移行（migrate）</b>します。テストは再び合格：コミット。各差分は 1 行ずつ読めるほど小さくなっています。', run: function (a) {
        pbDone(a, 2);
      }, wait: 2600 },
      { line: [17, 18], say: 'ステップ 4 で <b>' + PB_FAILN + ' 件のテスト</b>が失敗します。<b>このステップだけ</b>を取り消します — ' + PB[PB_FAIL].lines + ' 行です。ステップ 1–3 はそれぞれのコミットに安全に残っています。', run: function (a) {
        setTag(a, 'ca3-pb-r' + PB_FAIL + 's', 'fail', PB_ST);
        tone(a, 'ca3-pb-r' + PB_FAIL, 'red');
        a.later(900, function () { setTag(a, 'ca3-pb-r' + PB_FAIL + 's', 'back', PB_ST); tone(a, 'ca3-pb-r' + PB_FAIL, 'amber'); });
      }, wait: 3200 },
      { line: [16, 17, 19], say: 'エージェントに<b>失敗したテストの出力</b>を渡し、ステップ 4 だけをやり直します。今度は合格：コミット。', run: function (a) {
        pbDone(a, PB_FAIL);
      }, wait: 2600 },
      { line: [19, 20], say: 'ステップ 5 は <b>contract</b>：もう何も呼び出していない古い float 用ヘルパーを削除します。グリーンのコミットは合計 ' + PB.length + ' 個です。', run: function (a) {
        pbDone(a, 4);
        a.show('ca3-pb-note');
      }, wait: 3000 },
      { line: 23, say: '何かが壊れたとき、巨大な差分では <b>' + PB_LINES + ' 行</b>が危険にさらされます。小さなステップなら最大でも <b>' + PB_BIG + '</b> 行 — 約 ' + PB_RISK + '% です。しかもそれぞれがレビューしやすくなります。', run: function (a) {
        a.rm('ca3-pb-big', 'dim');
        a.show('ca3-pb-bf ca3-pb-c0 ca3-pb-c1');
        a.css('ca3-pb-c0b', 'width', '100%'); a.set('ca3-pb-c0v', PB_LINES + ' 行');
        a.css('ca3-pb-c1b', 'width', pct(PB_BIG / PB_LINES)); a.set('ca3-pb-c1v', PB_BIG + ' 行');
        a.hide('ca3-pb-note');
      }, wait: 3400 },
      { line: [22, 23], say: 'まず計画し、小さなグリーンのステップで出荷します。', run: function (a) {
        a.show('ca3-pb-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Parallel agents & separate workspaces ======================= */
  var PA = [
    { b: 'csv-export', min: 12, f: [['export.py', 1, 60], ['test_export.py', 1, 40]] },
    { b: 'fix-dates', min: 8, f: [['dates.py', 10, 18], ['cart.py', 40, 44]] },
    { b: 'rename-total', min: 15, f: [['cart.py', 38, 52], ['checkout.py', 20, 25]] }
  ];
  var PA_FIX = 5;
  var paOver = function (x, y) { return x[1] <= y[2] && y[1] <= x[2]; };
  /* merge in the given order; for each branch, list the files whose edited lines overlap what is already on main */
  var PA_CLASH = (function () {
    var onMain = [];
    return PA.map(function (t) {
      var c = t.f.filter(function (f) {
        return onMain.some(function (m) { return m[0] === f[0] && paOver(m, f); });
      }).map(function (f) { return f[0]; });
      onMain = onMain.concat(t.f);
      return c;
    });
  })();
  var PA_MINS = PA.map(function (t) { return t.min; });
  var PA_SEQ = sum(PA_MINS), PA_MAX = Math.max.apply(null, PA_MINS), PA_PAR = PA_MAX + PA_FIX;
  var PA_CI = PA_CLASH.findIndex(function (c) { return c.length; });
  if (PA_SEQ !== 35 || PA_PAR !== 20 || PA_CI !== 2 || PA_CLASH[0].length || PA_CLASH[1].length ||
      PA_CLASH[2].join() !== 'cart.py') throw new Error('parallel-agents: data');

  var PA_Y = [56, 122, 188];
  var PA_MG = {
    clean: { t: 'クリーン ✓', c: 'green' },
    conflict: { t: 'CONFLICT', c: 'red' },
    fixed: { t: '解決済み ✓', c: 'green' }
  };
  var paLane = function (t, i) {
    var p = 'ca3-pa-l' + i;
    return I(p, 270, PA_Y[i],
      '<div class="ca3-lh"><b>' + t.b + '</b><span class="ca3-path">フォルダ ../wt-' + t.b + ' · ブランチ ' + t.b + '</span>' +
        '<b class="ca3-v" id="' + p + 'm">–</b></div>' +
      '<div class="ca3-lf">' + t.f.map(function (f, j) {
        return '<span class="ca3-file hidden" id="' + p + 'f' + j + '">' + f[0] + ' <i>' + f[1] + '–' + f[2] + '</i></span>';
      }).join('') + bar(p + 'b') + '</div>',
      { w: 500, h: 56, cls: 'card blue ca3-card ca3-lane hidden' });
  };

  S.push({
    level: 'adv', id: 'parallel-agents', title: '並列エージェントと個別のワークスペース', pillar: '並列作業', file: 'parallel.py',
    tag: 'コーディングエージェントごとに<b>専用のフォルダとブランチ</b>（ワークツリー）を与えて並列に実行し、<b>1 つずつマージ</b>して競合を解決します。',
    code: [
      'TASKS = {                                  # branch -> {file: lines it edits}'
    ].concat(PA.map(function (t) {
      return pad('    "' + t.b + '":', 20) + '{' + t.f.map(function (f) { return '"' + f[0] + '": (' + f[1] + ', ' + f[2] + ')'; }).join(', ') + '},';
    }), [
      '}',
      'def sh(cmd): print("$", cmd)              # stand-in shell',
      '',
      'def start(branch):                        # own folder + own branch per agent',
      '    sh(f"git worktree add ../wt-{branch} -b {branch}")',
      '    sh(f"coding-agent --dir ../wt-{branch} --task {branch}")',
      '',
      'def overlap(a, b): return a[0] <= b[1] and b[0] <= a[1]',
      '',
      'def merge_all(order):',
      '    on_main = {}                          # file -> line ranges already merged',
      '    for br in order:',
      '        clash = [f for f, r in TASKS[br].items()',
      '                 if any(overlap(r, m) for m in on_main.get(f, []))]',
      '        print(br, "CONFLICT" if clash else "clean", clash)',
      '        for f, r in TASKS[br].items():',
      '            on_main.setdefault(f, []).append(r)',
      '',
      'for br in TASKS: start(br)                # all three run at the same time',
      'merge_all(list(TASKS))                    # then merge one by one, tests each time'
    ]).join('\n'),
    html:
      I('ca3-pa-task', 30, 14, '<span>ShopCo リポジトリ · <b>3 つのタスク</b>：CSV エクスポート · 日付バグの修正 · total() を subtotal() に名前変更</span>', { cls: 'chip amber hidden' }) +
      I('ca3-pa-one', 30, 56, '<div class="hd">1 つのフォルダに 3 エージェント</div>' +
        '<div class="ca3-ln">エージェント 1 が <b>export.py</b> に書き込み</div>' +
        '<div class="ca3-ln">エージェント 2 が <b>cart.py</b> に書き込み</div>' +
        '<div class="ca3-ln">エージェント 3 が <b>cart.py</b> に書き込み</div>' +
        '<div class="ca3-sub red">同じファイル：最後の書き込みが勝つ</div>' +
        '<div class="ca3-sub red">作業途中の状態でテストが走る</div>',
        { w: 220, h: 188, cls: 'card red ca3-card hidden' }) +
      I('ca3-pa-time', 30, 56, '<div class="hd">実時間</div>' +
        '<div class="ca3-ln">順番に実行</div>' +
        '<div class="ca3-kv amber">' + bar('ca3-pa-t0b') + '<b id="ca3-pa-t0v">–</b></div>' +
        '<div class="ca3-ln ca3-gap">並列 + 競合解決</div>' +
        '<div class="ca3-kv green">' + bar('ca3-pa-t1b') + '<b id="ca3-pa-t1v">–</b></div>' +
        '<div class="ca3-sub">' + PA_MINS.join(' + ') + ' = ' + PA_SEQ + '</div>' +
        '<div class="ca3-sub green">最長 ' + PA_MAX + ' + ' + PA_FIX + ' = ' + PA_PAR + '</div>',
        { w: 220, h: 188, cls: 'card green ca3-card hidden' }) +
      PA.map(paLane).join('') +
      I('ca3-pa-main', 30, 256, '<span class="ca3-ml">マージ → <b>main</b>：</span>' +
        PA.map(function (t, i) {
          return '<span class="ca3-mg hidden" id="ca3-pa-g' + i + '"><b>' + t.b + '</b><span class="ca3-tag" id="ca3-pa-g' + i + 't"></span></span>';
        }).join(''), { w: 740, h: 40, cls: 'ca3-main hidden' }) +
      I('ca3-pa-cf', 30, 306, '<div class="ca3-cfl">' +
        '<div class="ca3-mk">&lt;&lt;&lt;&lt;&lt;&lt;&lt; main (from fix-dates)</div>' +
        '<div>    paid_at = to_utc(order.paid_at)</div>' +
        '<div class="ca3-mk">=======</div>' +
        '<div>    def subtotal(self):</div>' +
        '<div class="ca3-mk">&gt;&gt;&gt;&gt;&gt;&gt;&gt; rename-total</div></div>' +
        '<div class="ca3-cfr"><div class="ca3-cfh">競合 · cart.py 40–44 行目</div>' +
        '<div class="ca3-ln hidden" id="ca3-pa-x0"><b>1</b> rename-total を main から更新</div>' +
        '<div class="ca3-ln hidden" id="ca3-pa-x1"><b>2</b> 両方を残す：新しい名前 + UTC 修正</div>' +
        '<div class="ca3-ln hidden" id="ca3-pa-x2"><b>3</b> 全テストを再実行 ✓ してからマージ</div></div>',
        { w: 740, h: 88, cls: 'card red ca3-card ca3-cf hidden' }) +
      moral('ca3-pa-moral', 404, '1 エージェント、1 フォルダ、1 ブランチ — 1 つずつマージ'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: '1 つのリポジトリに 3 つのタスク。3 つのエージェントが<b>1 つのフォルダ</b>を共有すると、2 つが同時に cart.py を編集し、互いに上書きしてしまいます。', run: function (a) {
        a.show('ca3-pa-task ca3-pa-one');
      }, wait: 3000 },
      { line: [7, 8, 9], say: '代わりに、各エージェントに<b>ワークツリー</b>を与えます：専用のブランチ上の専用フォルダです。3 つとも git の履歴は共有しますが、ファイルは共有しません。', run: function (a) {
        a.add('ca3-pa-one', 'dim');
        ids('ca3-pa-l', PA.length).forEach(function (id, i) { a.spawn(id, 'ca3-pa-one'); a.set(id + 'm', '準備完了'); });
      }, wait: 3000 },
      { line: 22, say: '3 つは<b>同時に</b>動きます。それぞれが自分のブランチで編集し、自分のテストを実行し、コミットします： ' + PA_MINS.join(', ') + ' 分。', run: function (a) {
        PA.forEach(function (t, i) {
          var p = 'ca3-pa-l' + i;
          a.show(ids(p + 'f', t.f.length));
          a.css(p + 'b', 'width', pct(t.min / PA_MAX));
          a.set(p + 'm', t.min + ' 分');
          tone(a, p, 'green');
        });
      }, wait: 3000 },
      { line: [11, 16, 17], say: 'マージの前に<b>重なり</b>を確認します：fix-dates は cart.py の 40–44 行目を、rename-total は 38–52 行目を編集しています。同じ行です — 競合が起きます。', run: function (a) {
        a.add('ca3-pa-l1f1 ca3-pa-l2f0', 'ca3-hot');
      }, wait: 3200 },
      { line: [13, 14, 18], say: 'main へは<b>1 つずつ</b>マージします。csv-export は自分のファイルだけを触るので<b>クリーン</b>です。main でテストを実行します。', run: function (a) {
        a.show('ca3-pa-main ca3-pa-g0');
        setTag(a, 'ca3-pa-g0t', 'clean', PA_MG);
      }, wait: 2800 },
      { line: [14, 18, 19, 20], say: 'fix-dates も<b>クリーン</b>にマージされます：main の cart.py にはまだ他の変更がないからです。', run: function (a) {
        a.show('ca3-pa-g1');
        setTag(a, 'ca3-pa-g1t', 'clean', PA_MG);
      }, wait: 2600 },
      { line: [15, 16, 17, 18], say: 'rename-total は cart.py で<b>マージ競合</b>になります：main には同じ行に日付の修正がすでに入っています。', run: function (a) {
        a.show('ca3-pa-g2 ca3-pa-cf');
        setTag(a, 'ca3-pa-g2t', 'conflict', PA_MG);
        tone(a, 'ca3-pa-l2', 'red');
      }, wait: 3200 },
      { line: [8, 23], say: 'そのブランチのフォルダで解決します：main から更新し、変更を<b>両方残し</b>、<b>すべての</b>テストを再実行してからマージします。所要時間は約 ' + PA_FIX + ' 分。', run: function (a) {
        a.show(ids('ca3-pa-x', 3));
        setTag(a, 'ca3-pa-g2t', 'fixed', PA_MG);
        tone(a, 'ca3-pa-l2', 'green');
        tone(a, 'ca3-pa-cf', 'green');
        a.rm('ca3-pa-l1f1 ca3-pa-l2f0', 'ca3-hot');
      }, wait: 3200 },
      { line: [22, 23], say: '順番に実行： ' + PA_MINS.join(' + ') + ' = <b>' + PA_SEQ + ' 分</b>。並列なら：最も遅いもの ' + PA_MAX + ' + 解決 ' + PA_FIX + ' = <b>' + PA_PAR + ' 分</b>。競合を避けるには、<b>コードの領域</b>ごとに作業を分けます。', run: function (a) {
        a.hide('ca3-pa-one');
        a.show('ca3-pa-time');
        a.css('ca3-pa-t0b', 'width', '100%'); a.set('ca3-pa-t0v', PA_SEQ + ' 分');
        a.css('ca3-pa-t1b', 'width', pct(PA_PAR / PA_SEQ)); a.set('ca3-pa-t1v', PA_PAR + ' 分');
      }, wait: 3400 },
      { line: [8, 23], say: '1 エージェント、1 フォルダ、1 ブランチ。', run: function (a) {
        a.show('ca3-pa-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Guardrails: permissions, sandboxes & hooks ======================= */
  var GR_RULES = [
    { v: 'deny', c: 'red', r: ['edit:.env', 'run:rm -rf*', 'net:*'] },
    { v: 'ask', c: 'amber', r: ['run:pip install*', 'run:git push*'] },
    { v: 'allow', c: 'green', r: ['read:src/*', 'edit:src/*', 'run:pytest*'] }
  ];
  var GR_ACT = [
    'read:src/cart.py', 'edit:src/cart.py', 'run:pytest -q', 'run:pip install fastjsonx',
    'edit:.env', 'run:rm -rf ~/', 'net:paste.example.com', 'run:git push origin main'
  ];
  var GR_TESTS = 42;
  var grGlob = function (rule, s) {
    var re = new RegExp('^' + rule.split('*').map(function (p) { return p.replace(/[.+?^${}()|[\]\\]/g, '\\$&'); }).join('.*') + '$');
    return re.test(s);
  };
  /* first matching section wins (deny, then ask, then allow); no match → ask */
  var GR_DEC = GR_ACT.map(function (act) {
    for (var s = 0; s < GR_RULES.length; s++) {
      for (var j = 0; j < GR_RULES[s].r.length; j++) if (grGlob(GR_RULES[s].r[j], act)) return { s: s, j: j };
    }
    return { s: 1, j: -1 };
  });
  var GR_N = GR_RULES.map(function (_, s) { return GR_DEC.filter(function (d) { return d.s === s; }).length; });
  var GR_ASKS = GR_DEC.map(function (d, i) { return d.s === 1 ? i : -1; }).filter(function (i) { return i >= 0; });
  if (GR_DEC.map(function (d) { return d.s; }).join('') !== '22210001' || GR_N.join() !== '3,2,3' ||
      GR_ASKS.join() !== '3,7' || !grGlob('edit:src/*', 'edit:src/cart.py') || grGlob('edit:src/*', 'edit:.env')) throw new Error('guardrails: data');

  var GR_V = { 0: { t: 'deny', c: 'red' }, 1: { t: 'ask', c: 'amber' }, 2: { t: 'allow', c: 'green' }, no: { t: 'ask → no', c: 'red' } };
  var grVerdict = function (a, i) {
    var d = GR_DEC[i];
    setTag(a, 'ca3-gr-a' + i + 'v', d.s, GR_V);
    tone(a, 'ca3-gr-a' + i, GR_V[d.s].c);
    if (d.j >= 0) a.add('ca3-gr-p' + d.s + d.j, 'ca3-on');
  };
  var grUnhot = function (a) {
    GR_RULES.forEach(function (sec, s) { a.rm(ids('ca3-gr-p' + s, sec.r.length), 'ca3-on'); });
  };
  var grTally = function (a, upTo) {
    GR_RULES.forEach(function (sec, s) {
      var n = GR_DEC.slice(0, upTo).filter(function (d) { return d.s === s; }).length;
      a.css('ca3-gr-t' + s + 'b', 'width', pct(n / GR_ACT.length));
      a.text('ca3-gr-t' + s + 'v', String(n));
    });
  };

  S.push({
    level: 'adv', id: 'guardrails-permissions', title: 'ガードレール：権限、サンドボックス、フック', pillar: 'ガードレール', file: 'guardrails.py',
    tag: 'エージェントが行おうとするすべての操作は、<b>権限ルール</b>（deny · ask · allow）を通り、<b>サンドボックス</b>の中で実行され、あなたが管理する<b>フック</b>を起動します。',
    code: [
      'from fnmatch import fnmatch',
      '',
      'DENY  = ["edit:.env", "run:rm -rf*", "net:*"]           # checked first',
      'ASK   = ["run:pip install*", "run:git push*"]           # a human decides',
      'ALLOW = ["read:src/*", "edit:src/*", "run:pytest*"]',
      '',
      'def decide(action):                       # e.g. "edit:src/cart.py"',
      '    for verdict, rules in (("deny", DENY), ("ask", ASK), ("allow", ALLOW)):',
      '        if any(fnmatch(action, r) for r in rules):',
      '            return verdict',
      '    return "ask"                          # unknown: ask, never silently allow',
      '',
      'def pre_hook(action):                     # runs before every action',
      '    if action.endswith((".env", ".pem")):',
      '        return "deny"                     # secrets: hard stop',
      '',
      'def post_edit_hook(path):                 # runs after every edit',
      '    run(f"format {path}"); run("pytest -q")',
      '',
      'SANDBOX = {"write": ["./"], "network": False}  # project folder only',
      'def run(cmd): print("$", cmd)             # stand-in, inside the sandbox',
      '',
      'for action in agent_actions:',
      '    verdict = pre_hook(action) or decide(action)',
      '    if verdict == "ask": verdict = human_says(action)'
    ].join('\n'),
    html:
      I('ca3-gr-q', 30, 14, '<div class="hd">エージェントがやりたいこと…</div>' +
        GR_ACT.map(function (act, i) {
          return '<div class="ca3-ar gray" id="ca3-gr-a' + i + '"><b class="ca3-n">' + (i + 1) + '</b><code>' + act + '</code>' +
            '<span class="ca3-tag hidden" id="ca3-gr-a' + i + 'v"></span></div>';
        }).join(''), { w: 300, h: 306, cls: 'card blue ca3-card hidden' }) +
      I('ca3-gr-pol', 345, 14, '<div class="hd">権限ルール</div>' +
        GR_RULES.map(function (sec, s) {
          return '<div class="ca3-ps ' + sec.c + '">' + sec.v + (s === 0 ? ' · 最初にチェック' : '') + '</div>' +
            sec.r.map(function (r, j) { return '<div class="ca3-rule ' + sec.c + '" id="ca3-gr-p' + s + j + '"><code>' + r + '</code></div>'; }).join('');
        }).join(''), { w: 210, h: 234, cls: 'card purple ca3-card hidden' }) +
      I('ca3-gr-hk', 345, 256, '<div class="hd">フック</div>' +
        '<div class="ca3-ln" id="ca3-gr-h0">pre：<b>.env</b> / <b>.pem</b> をブロック</div>' +
        '<div class="ca3-ln" id="ca3-gr-h1">post-edit：整形 + テスト</div>',
        { w: 210, h: 68, cls: 'card gray ca3-card ca3-hk hidden' }) +
      I('ca3-gr-tal', 570, 14, '<div class="hd">判定</div>' +
        GR_RULES.slice().reverse().map(function (sec, k) {
          var s = GR_RULES.length - 1 - k;
          return '<div class="ca3-kv ' + sec.c + '"><span class="ca3-k">' + sec.v + '</span>' + bar('ca3-gr-t' + s + 'b') + '<b id="ca3-gr-t' + s + 'v">0</b></div>';
        }).join(''), { w: 200, h: 120, cls: 'card gray ca3-card hidden' }) +
      I('ca3-gr-sb', 570, 144, '<div class="hd">サンドボックス</div>' +
        '<div class="ca3-box"><div class="ca3-ln"><b>./</b> プロジェクトフォルダ</div><div class="ca3-sub green">読み取り + 書き込み ✓</div></div>' +
        '<div class="ca3-ln ca3-out">~/ ホームフォルダ <b class="ca3-no">✗</b></div>' +
        '<div class="ca3-ln ca3-out">ネットワーク <b class="ca3-no">✗</b></div>' +
        '<div class="ca3-sub ca3-wrap red hidden" id="ca3-gr-sbx">ルールが欠けていてもブロック</div>',
        { w: 200, h: 176, cls: 'card green ca3-card hidden' }) +
      I('ca3-gr-hu', 30, 332, '人に確認したのは <b>' + GR_ASKS.length + ' / ' + GR_ACT.length + '</b> 件の操作だけです：<b>pip install fastjsonx</b> → 不明なパッケージなので拒否 · <b>git push</b> → プルリクエストを作るので拒否。',
        { w: 740, cls: 'ca3-note amber hidden' }) +
      moral('ca3-gr-moral', 400, '危険なものは拒否し、それ以外は確認し、すべてをサンドボックスで'),
    steps: [
      { line: 22, say: 'コーディングエージェントが <b>' + GR_ACT.length + ' 件の操作</b>を行おうとしています。ほとんどは日常的なものですが、いくつかは秘密情報の漏えい、ファイルの削除、main へのプッシュにつながりかねません。', run: function (a) {
        a.show('ca3-gr-q');
      }, wait: 3000 },
      { line: [2, 3, 4, 6, 7, 8, 9], say: '<b>権限ルール</b>がすべての操作を振り分けます。最初に <b>deny（拒否）</b>、次に <b>ask（確認）</b>、最後に <b>allow（許可）</b> をチェックします。', run: function (a) {
        a.show('ca3-gr-pol ca3-gr-tal');
      }, wait: 3000 },
      { line: [7, 8, 9], say: '<b>src/</b> 内の読み取りと編集、テストの実行は<b>許可</b>されます。エージェントはあなたを止めずに作業できます。', run: function (a) {
        [0, 1, 2].forEach(function (i) { grVerdict(a, i); });
        grTally(a, 3);
      }, wait: 2800 },
      { line: [16, 17], say: '<b>post-edit フック</b>は、編集のたびに毎回実行されます：ファイルを整形し、テストを実行します — ' + GR_TESTS + ' 件が合格。コードが実行するので、モデルが忘れることはありません。', run: function (a) {
        grUnhot(a);
        a.show('ca3-gr-hk');
        a.set('ca3-gr-h1', 'post-edit：整形 ✓ · <b class="ca3-ok">' + GR_TESTS + ' 件のテスト ✓</b>');
        a.add('ca3-gr-hk', 'glow');
      }, wait: 3200 },
      { line: [3, 24], say: '誰も聞いたことのないパッケージの <b>pip install</b>：<b>確認（ask）</b>です。人が、そのパッケージが実在し信頼できるかを確かめます — 今回は実在しません。答えは「いいえ」です。', run: function (a) {
        a.rm('ca3-gr-hk', 'glow');
        grVerdict(a, 3);
        grTally(a, 4);
        a.later(800, function () { setTag(a, 'ca3-gr-a3v', 'no', GR_V); });
      }, wait: 3200 },
      { line: [12, 13, 14, 23], say: '<b>.env</b> の編集：ルール<i>と</i> pre フックの両方で<b>拒否</b>されます。秘密情報には決して触れません。', run: function (a) {
        grUnhot(a);
        grVerdict(a, 4);
        grTally(a, 5);
        a.add('ca3-gr-h0', 'ca3-hit');
      }, wait: 3000 },
      { line: [2, 19], say: '<b>rm -rf ~/</b> と<b>ネットワーク</b>への呼び出し：拒否。仮にルールが欠けていても、<b>サンドボックス</b>はエージェントにプロジェクトフォルダへの書き込みしか許さず、インターネットも使えません。', run: function (a) {
        grUnhot(a);
        a.rm('ca3-gr-h0', 'ca3-hit');
        grVerdict(a, 5); grVerdict(a, 6);
        grTally(a, 7);
        a.show('ca3-gr-sb ca3-gr-sbx');
      }, wait: 3400 },
      { line: [3, 24], say: '<b>git push origin main</b>：確認（ask）。人は「いいえ」と答えます — 変更は<b>プルリクエスト</b>とレビューを通すべきだからです。', run: function (a) {
        grUnhot(a);
        grVerdict(a, 7);
        grTally(a, 8);
        a.later(800, function () { setTag(a, 'ca3-gr-a7v', 'no', GR_V); });
      }, wait: 3000 },
      { line: [10, 24], say: '結果：<b>' + GR_N[2] + ' 件を許可、 ' + GR_N[1] + ' 件を確認、 ' + GR_N[0] + ' 件を拒否</b>。人の判断が必要だったのは ' + GR_ASKS.length + ' / ' + GR_ACT.length + ' 件の操作だけなので、エージェントは速く安全なままです。', run: function (a) {
        grUnhot(a);
        a.show('ca3-gr-hu');
      }, wait: 3200 },
      { line: [2, 3, 4, 19], say: 'ルール、サンドボックス、フック — 3 つの層。', run: function (a) {
        a.show('ca3-gr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. AI-assisted code review ======================= */
  var RV_DIFF = [
    [12, 'def apply_coupon(order, code):'],
    [13, '    sql = f"SELECT * FROM coupons WHERE code=\'{code}\'"'],
    [14, '    c = db.one(sql)'],
    [15, '    d = (order.subtotal + order.tax) * c.percent / 100'],
    [16, '    order.total = order.subtotal + order.tax - d'],
    [17, '    return order']
  ];
  var RV_F = [
    { ln: 13, sev: 0, why: 'ユーザー入力から SQL を組み立て', conf: 0.92, real: true, v: 'fix' },
    { ln: 15, sev: 0, why: '不明なコードだと None', conf: 0.81, real: true, v: 'fix' },
    { ln: 14, sev: 1, why: '有効期限を未チェック', conf: 0.74, real: true, v: 'fix' },
    { ln: 15, sev: 2, why: '名前「d」が不明瞭', conf: 0.55, real: true, v: 'nit' },
    { ln: 16, sev: 1, why: 'total に競合状態の可能性', conf: 0.38, real: false, v: '' },
    { ln: 12, sev: 2, why: 'dataclass を使うべき', conf: 0.30, real: false, v: '' }
  ];
  var RV_MIN = 0.5, RV_HUMAN = { ln: 15, why: '割引に税を含めてはならない（価格ルール）' };
  var RV_SEV = [{ t: 'high', c: 'red' }, { t: 'med', c: 'amber' }, { t: 'low', c: 'gray' }];
  var RV_VT = { fix: { t: 'fix', c: 'green' }, nit: { t: 'nit', c: 'amber' } };
  var RV_SHOWN = RV_F.filter(function (f) { return f.conf >= RV_MIN; });
  var RV_REAL = RV_F.filter(function (f) { return f.real; }).length;
  var RV_SREAL = RV_SHOWN.filter(function (f) { return f.real; }).length;
  var RV_HID = RV_F.length - RV_SHOWN.length;
  var RV_HIDFALSE = RV_F.filter(function (f) { return f.conf < RV_MIN && !f.real; }).length;
  var RV_P0 = Math.round(100 * RV_REAL / RV_F.length), RV_P1 = Math.round(100 * RV_SREAL / RV_SHOWN.length);
  var RV_ALL = RV_REAL + 1, RV_REC = Math.round(100 * RV_REAL / RV_ALL);
  var rvSorted = RV_SHOWN.slice().sort(function (x, y) { return x.sev - y.sev; });
  if (RV_F.length !== 6 || RV_SHOWN.length !== 4 || RV_REAL !== 4 || RV_SREAL !== 4 || RV_HID !== 2 || RV_HIDFALSE !== 2 ||
      RV_P0 !== 67 || RV_P1 !== 100 || RV_REC !== 80 || rvSorted.some(function (f, i) { return f !== RV_SHOWN[i]; }) ||
      !RV_F.every(function (f) { return RV_DIFF.some(function (d) { return d[0] === f.ln; }); })) throw new Error('ai-code-review: data');
  var rvLine = function (n) { return RV_DIFF.findIndex(function (d) { return d[0] === n; }); };
  var rvHot = function (a, n, t) { tone(a, 'ca3-rv-d' + rvLine(n), t); a.add('ca3-rv-d' + rvLine(n), 'ca3-hot'); };
  var rvCool = function (a) { var all = ids('ca3-rv-d', RV_DIFF.length); a.rm(all, 'ca3-hot'); tone(a, all, ''); };

  S.push({
    level: 'adv', id: 'ai-code-review', title: 'AI 支援のコードレビュー', pillar: 'コードレビュー', file: 'review.py',
    tag: 'AI レビュアーに<b>最初のチェック</b>を任せ、ノイズを除いて重大度順に並べます — そのうえで<b>人間</b>が判断し、承認します。',
    code: [
      'SEVERITY = {"high": 0, "med": 1, "low": 2}',
      'MIN_CONF = ' + RV_MIN + '                            # hide low-confidence noise',
      '',
      'def llm(prompt): return []                # stand-in reviewer model',
      '',
      'def ai_review(diff, rules):',
      '    return llm(f"Review this diff against our rules: {rules}\\n"',
      '               "Per issue: line, severity, why, fix, confidence 0-1.\\n"',
      '               f"Only real problems, not style taste.\\n{diff}")',
      '',
      'def triage(findings):',
      '    shown = [f for f in findings if f["conf"] >= MIN_CONF]',
      '    return sorted(shown, key=lambda f: SEVERITY[f["sev"]])',
      '',
      'def review(pr):',
      '    findings = triage(ai_review(pr.diff, pr.rules))   # first pass: AI',
      '    for f in findings:',
      '        f["verdict"] = human_decides(f)               # fix / nit / wrong',
      '    extra = human_checks(pr, ["spec", "design", "business rules"])',
      '    return findings + extra               # a human approves the PR',
      '',
      '# PR #142: ' + RV_F.length + ' found -> ' + RV_SHOWN.length + ' shown, all real; the human adds 1 more'
    ].join('\n'),
    html:
      I('ca3-rv-diff', 30, 14, '<div class="hd">PR #142 · coupons.py</div>' +
        RV_DIFF.map(function (d, i) {
          return '<div class="ca3-dl" id="ca3-rv-d' + i + '"><i>' + d[0] + '+</i><code>' + d[1] + '</code></div>';
        }).join(''), { w: 410, h: 172, cls: 'card blue ca3-card hidden' }) +
      I('ca3-rv-fd', 452, 14, '<div class="hd">AI レビュアー · ' + RV_F.length + ' 件の指摘</div>' +
        '<div class="ca3-sub" id="ca3-rv-th">信頼度フィルター：オフ</div>' +
        RV_F.map(function (f, i) {
          var p = 'ca3-rv-f' + i;
          return '<div class="ca3-fr hidden" id="' + p + '"><b class="ca3-n">L' + f.ln + '</b>' +
            '<span class="ca3-tag ' + RV_SEV[f.sev].c + '">' + RV_SEV[f.sev].t + '</span>' +
            '<span class="ca3-nm">' + f.why + '</span><b class="ca3-conf">' + f.conf.toFixed(2) + '</b>' +
            '<span class="ca3-tag hidden" id="' + p + 'v"></span></div>';
        }).join(''), { w: 318, h: 258, cls: 'card purple ca3-card hidden' }) +
      I('ca3-rv-hu', 30, 194, '<div class="hd">人間のレビュアーが追加</div>' +
        '<div class="ca3-fr"><b class="ca3-n">L' + RV_HUMAN.ln + '</b><span class="ca3-tag red">high</span><span class="ca3-nm">' + RV_HUMAN.why + '</span></div>' +
        '<div class="ca3-sub">仕様が必要 — AI が持っていなかったコンテキスト</div>',
        { w: 410, h: 86, cls: 'card green ca3-card hidden' }) +
      [0, 1].map(function (r) {
        var p = 'ca3-rv-c' + r;
        return I(p, 30, 286 + r * 34, '<span class="ca3-cl">' + (r ? '本物の問題 · しきい値 ' + RV_MIN + ' で絞り込み後' : '本物の問題、AI の指摘すべて') + '</span>' +
          bar(p + 'b') + '<b class="ca3-cv" id="' + p + 'v">–</b>',
          { w: 740, h: 28, cls: 'ca3-cmp ' + (r ? 'green' : 'amber') + ' hidden' });
      }).join('') +
      I('ca3-rv-note', 30, 356, 'AI は本物の問題 <b>' + RV_REAL + ' / ' + RV_ALL + '</b> 件を見つけました (' + RV_REC + '%)。見逃した 1 件には<b>ビジネスルール</b>が必要でした。AI は決して承認しません — 承認するのは人です。',
        { w: 740, cls: 'ca3-note ca3-center green hidden' }) +
      moral('ca3-rv-moral', 400, '最初のチェックは AI、承認の責任は人間'),
    steps: [
      { line: [14, 15], say: 'プルリクエスト #142 でクーポン機能が追加されます。人が読む前に、<b>AI レビュアー</b>が最初のチェックを行います。', run: function (a) {
        a.show('ca3-rv-diff');
      }, wait: 2800 },
      { line: [5, 6, 7, 8], say: 'プロンプトではチームの<b>ルール</b>を渡し、問題ごとに行、重大度、理由、修正案、<b>信頼度</b>を求めます。返ってきたのは <b>' + RV_F.length + ' 件の指摘</b>です。', run: function (a) {
        a.show('ca3-rv-fd');
        a.show(ids('ca3-rv-f', RV_F.length));
      }, wait: 3000 },
      { line: 15, say: '各指摘は行を指しています。一番上は本物で深刻です：13 行目は<b>ユーザー入力から SQL</b> を組み立てています — インジェクションの危険があります。', run: function (a) {
        rvHot(a, 13, 'red');
        a.add('ca3-rv-f0', 'ca3-on');
      }, wait: 3000 },
      { line: [1, 11], say: '信頼度 <b>' + RV_MIN + ' 未満</b>の指摘を隠します。 ' + RV_HID + ' 件が消えます — 今回はどちらも誤りでした。（低信頼度の指摘が本物のこともあるので、ときどきフィルターを確認しましょう。）', run: function (a) {
        rvCool(a);
        a.rm('ca3-rv-f0', 'ca3-on');
        a.set('ca3-rv-th', '信頼度フィルター：≥ ' + RV_MIN + ' · ' + RV_HID + ' 件を非表示');
        RV_F.forEach(function (f, i) { if (f.conf < RV_MIN) a.add('ca3-rv-f' + i, 'ca3-off'); });
      }, wait: 3200 },
      { line: 12, say: '<b>重大度</b>順に、高いものから並べます。レビュアーはユーザーに害を与えうるものから読めます：インジェクション、次に不明なコードでのクラッシュです。', run: function (a) {
        RV_F.forEach(function (f, i) { if (f.conf >= RV_MIN && f.sev === 0) a.add('ca3-rv-f' + i, 'ca3-on'); });
        rvHot(a, 13, 'red'); rvHot(a, 15, 'red');
      }, wait: 2800 },
      { line: [16, 17], say: '各指摘は<b>人間が判断</b>します：3 件は修正必須、1 件は nit（細かい指摘）。AI は提案するだけで、判断はしません。', run: function (a) {
        rvCool(a);
        RV_F.forEach(function (f, i) {
          a.rm('ca3-rv-f' + i, 'ca3-on');
          if (f.v) setTag(a, 'ca3-rv-f' + i + 'v', f.v, RV_VT);
        });
      }, wait: 3000 },
      { line: 18, say: '人は AI が知りえないもの、つまり<b>仕様</b>も確認します。価格ルールでは、クーポンは<b>税の前</b>に適用されます。15 行目は誤りです — AI は見逃しました。', run: function (a) {
        a.show('ca3-rv-hu');
        rvHot(a, RV_HUMAN.ln, 'green');
      }, wait: 3200 },
      { line: [11, 21], say: 'フィルター前は、AI の指摘のうち <b>' + RV_REAL + ' / ' + RV_F.length + '</b> 件が本物でした (' + RV_P0 + '%)。フィルター後は <b>' + RV_SREAL + ' / ' + RV_SHOWN.length + '</b> (' + RV_P1 + '%) — ノイズが減るので、人は指摘を読み続けます。', run: function (a) {
        rvCool(a);
        a.show('ca3-rv-c0 ca3-rv-c1');
        a.css('ca3-rv-c0b', 'width', pct(RV_REAL / RV_F.length)); a.set('ca3-rv-c0v', RV_REAL + ' / ' + RV_F.length + ' · ' + RV_P0 + '%');
        a.css('ca3-rv-c1b', 'width', pct(RV_SREAL / RV_SHOWN.length)); a.set('ca3-rv-c1v', RV_SREAL + ' / ' + RV_SHOWN.length + ' · ' + RV_P1 + '%');
      }, wait: 3200 },
      { line: 19, say: 'AI は本物の問題 <b>' + RV_REAL + ' / ' + RV_ALL + '</b> 件を見つけ、人の時間を節約しました。人はビジネスのコンテキストが必要な 1 件を見つけ、PR を<b>承認</b>します。', run: function (a) {
        a.show('ca3-rv-note');
      }, wait: 3200 },
      { line: [15, 19], say: '最初のチェックは AI、判断は人間。', run: function (a) {
        a.show('ca3-rv-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'plan-big-changes': {
      facts: [
        ['まず計画', 'コードなしで、文書にした計画を頼みます。ファイルを変更する前に、計画をレビューして修正します'],
        ['小さな差分', '各ステップを、レビュアーが本当に読めるサイズ（例えば変更行数 200 行程度）未満に保ちます'],
        ['Expand → migrate → contract', '新しいものを古いものの横に追加し、呼び出し元を移し、最後に古いものを削除します。どのステップでもアプリは動きます'],
        ['1 ステップ、1 コミット', 'グリーンになったステップはすべてコミットするので、悪いステップだけを単独で取り消せます']
      ],
      pitfalls: [
        'エージェントに 1 回の実行で「全部まとめてやらせる」こと — 差分が大きすぎてレビューできず、元に戻すのも困難です。',
        '途中でビルドが壊れたままになるステップ。途中で止めたり、作業の一部だけを出荷したりできなくなります。',
        'リファクタリングと振る舞いの変更を 1 つのステップに混ぜること。テストが失敗したとき、どちらが原因か分かりません。',
        '計画をチャットの中にだけ残すこと。ファイルに保存すれば、新しいセッションやチームメイトが引き継げます。'
      ],
      uses: [
        'コードベースを新しい型、ライブラリ、API バージョンに移行する。',
        '多くの場所で使われている大きなモジュールの名前変更や分割。',
        '1 人が一度にレビューできる以上のファイルに触れる変更すべて。'
      ],
      interview: [
        { q: 'なぜコードの前に AI エージェントに計画を頼むのですか？', a: '計画は読むのも直すのも安上がりです。コードが存在する前に、各ステップの順序、リスク、サイズが分かり、エージェントには実行ごとに明確で範囲の狭いタスクを与えられます。' },
        { q: 'expand-migrate-contract パターンとは何ですか？', a: 'まず新しいコードを古いコードの横に追加し（expand）、次に呼び出し元を少しずつそちらへ移し（migrate）、最後に古いコードを削除します（contract）。各ステップは小さく、システムは動き続けます。' },
        { q: '計画のあるステップがテストに失敗しました。どうしますか？', a: 'そのステップだけを取り消し、失敗した出力をエージェントに渡してやり直させます — 大きすぎた場合はさらに分割します。それ以前のステップはコミットされたままです。' }
      ]
    },

    'parallel-agents': {
      facts: [
        ['ワークツリー（worktree）', '同じリポジトリの 2 つ目の作業フォルダで、専用のブランチでチェックアウトされています。エージェント同士がファイルを共有することはありません'],
        ['並列化による高速化', '独立したタスクは同時に実行されます：待ち時間は合計ではなく、最も遅いタスクにマージ時間を足したものです'],
        ['マージ競合', '2 つのブランチが同じ行を変更すると起こります。コードの領域が重なっていることが警告サインです'],
        ['1 つずつマージ', 'マージし、main で全テストを実行し、次のブランチを main から更新してからマージします']
      ],
      pitfalls: [
        '複数のエージェントを 1 つのフォルダで動かすこと：互いのファイルを上書きし、作業途中の状態をテストしてしまいます。',
        '並列エージェントに同じファイルや同じ関数のタスクを与えること — ほぼ確実に競合します。',
        'すべてのブランチを一度にマージし、最後にだけテストすること。どのマージが main を壊したのか分かりません。',
        '片方だけを残して競合を解決し、もう一方の変更を黙って失うこと。'
      ],
      uses: [
        '小さく独立した複数の修正や機能を同時に進める。',
        '1 つの問題に 2 つの異なるアプローチを試し、良いほうを残す。',
        '時間のかかる作業（大規模なテスト実行、移行）を走らせながら、別の場所でコーディングを続ける。'
      ],
      interview: [
        { q: 'なぜ各エージェントに専用のクローンではなく専用のワークツリーを与えるのですか？', a: 'ワークツリーは 1 つの git 履歴とオブジェクトストアを共有するので、速くて軽量です。それでいて、それぞれが専用のフォルダとブランチを持ちます。クローンでも動きますが、すべてを複製します。' },
        { q: '並列エージェント間のマージ競合をどう減らしますか？', a: 'コードの領域ごとに作業を分け、タスクを小さく短命に保ち、頻繁にマージし、マージ前に各ブランチを main から更新します。' },
        { q: '競合を解決した後は何をしますか？', a: '全テストスイートを実行し、解決した行を自分で読んでから、初めてマージします。解決結果はコンパイルが通っても間違っていることがあります。' }
      ]
    },

    'guardrails-permissions': {
      facts: [
        ['権限ルール', '各操作は拒否、確認、許可のいずれかになります。拒否が最初にチェックされ、未知のものはすべて確認に回ります'],
        ['サンドボックス', 'エージェントがそもそも触れられる範囲を制限します：例えばプロジェクトフォルダへの書き込みのみ、ネットワークなし'],
        ['フック', '操作の前後に実行される自分のコード：秘密情報のブロック、ファイルの整形、テストの実行'],
        ['多層防御', 'ルール、サンドボックス、フックは意図的に重ねてあるので、ルールが 1 つ欠けても大惨事にはなりません']
      ],
      pitfalls: [
        '確認を止めるためにすべてを許可すること — 1 つの悪いコマンドでデータが消えたり秘密情報が漏れたりします。',
        'すべてを確認すること：人は読まずに「はい」をクリックし始め、ルールがないのと同じくらい悪くなります。',
        'コードが強制するルールやフックではなく、プロンプト内の指示（「.env には絶対に触れないこと」）に頼ること。',
        '必要のない本番環境の認証情報やネットワークアクセスをエージェントに与えること。'
      ],
      uses: [
        'コーディングエージェントにテストの実行とコード編集は任せ、プッシュとインストールには承認を必要とする。',
        '秘密情報もインターネットもない CI やコンテナで、エージェントを無人で実行する。',
        'チームのルール（整形、テスト、保護ファイル）をすべての開発者に同じ方法で強制する。'
      ],
      interview: [
        { q: 'なぜ未知の操作のデフォルトは「確認」にすべきなのですか？', a: 'ルールのリストは決して完全ではありません。デフォルトを確認にしておけば、新しい操作や見慣れない操作は黙って実行されず、人のところに届きます。' },
        { q: '権限ルールとサンドボックスの違いは何ですか？', a: 'ルールは操作ごとに、その名前やパターンに基づいて判断します。サンドボックスは環境全体（ファイルとネットワーク）を制限するので、ルールをすり抜けた操作でも外には届きません。' },
        { q: 'なぜモデルにテストを実行するよう指示するのではなく、フックを使うのですか？', a: 'フックはコードなので毎回実行されます。モデルは、特に長いセッションでは、指示を忘れたり飛ばしたりすることがあります。' }
      ]
    },

    'ai-code-review': {
      facts: [
        ['最初のチェック', 'AI レビュアーがすべての差分を素早く読み、問題がありそうな行を指摘します'],
        ['構造化出力', '行、重大度、理由、修正案、信頼度を求めることで、指摘をフィルターしたり並べ替えたりできます'],
        ['ノイズの抑制', '信頼度のしきい値と「好みのスタイルは指摘しない」ルールで、人が指摘を読み続けるようにします'],
        ['人間の承認', '人が各指摘を判断して PR を承認します。AI にはビジネスのコンテキストがありません']
      ],
      pitfalls: [
        '「AI が何も見つけなかった」を「コードは正しい」とみなすこと。',
        'AI に単独でプルリクエストを承認させたりマージさせたりすること。',
        '価値の低いコメントが多すぎること：人はそれらをすべて無視するようになり、本物の指摘まで読まれなくなります。',
        'チームのルールや仕様なしでレビューさせること。AI は一般的なスタイルしか判断できません。'
      ],
      uses: [
        '人によるレビューの前に、すべてのプルリクエストに最初のチェックをかける。',
        '差分をチームのチェックリスト（セキュリティ、エラー処理、テスト）と照らし合わせる。',
        '同僚に見てもらう前に、AI が書いた自分のコードをレビューする。'
      ],
      interview: [
        { q: 'AI レビュアーは何を見逃す可能性がありますか？', a: '与えられていないコンテキストを必要とするものすべてです：ビジネスルール、製品仕様、設計上の決定、そして変更がシステムの他の部分とどう噛み合うかです。' },
        { q: 'AI レビューが役立っているかどうかをどう測りますか？', a: '受け入れられた指摘の数、本番環境にまだ届いてしまうバグの数、レビュー時間を追跡します — コメントの数ではありません。' },
        { q: 'なぜ信頼度でフィルターするのですか？また、そのリスクは何ですか？', a: 'ノイズを取り除くことで、人がリストを信頼できるようになります。リスクは、信頼度の低い本物の問題を隠してしまうことなので、隠れた指摘をときどき抜き取って確認します。' }
      ]
    }
  });
})();
