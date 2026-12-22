/* AI Agents track — intermediate lessons: workflows vs agents, tool errors & retries, agentic RAG, MCP.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below, and every step sets its end state
 * explicitly so fast-forward (a.instant) lands on the same picture as live playback.
 * CSS: intermediate.css (every class and element id prefixed ag2-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var wire = function (id, x1, y1, x2, y2, cls, mk) {
    return '<path id="' + id + '" class="wire ag2-w ' + (cls || '') + '" d="M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2 + '" pathLength="1"' +
      (mk === false ? '' : ' marker-end="url(#m-arrow)"') + '/>';
  };
  var path = function (id, d, cls) {
    return '<path id="' + id + '" class="wire ag2-w ' + (cls || '') + '" d="' + d + '" pathLength="1" marker-end="url(#m-arrow)"/>';
  };
  var box = function (id, x, y, w, h, html, t) { return I(id, x, y, html, { w: w, h: h, cls: 'ag2-box ' + (t || 'gray') + ' hidden' }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };

  var S = [];

  /* ======================= 1. Workflows vs agents ======================= */
  var WF_CHAIN = ['要約', '返信を下書き', 'トーンを修正'];
  var WF_ROUTES = ['billing', 'tech'], WF_PICK = 0;
  var WF_PAR = ['security', 'style', 'tests'];
  var WF_RUN_A = ['find_order', 'get_policy', 'issue_refund'];   /* tool picks; +1 call for the answer */
  var WF_RUN_B = ['search_faq'];
  var WF_MAX = 8;
  /* LLM calls: chain, route (classify + handler), parallel (3 + merge), agent run A, agent run B */
  var WF_CALLS = [WF_CHAIN.length, 1 + 1, WF_PAR.length + 1, WF_RUN_A.length + 1, WF_RUN_B.length + 1];
  var WF_ROUNDS = 2;                             /* parallel: one round of 3, then the merge */
  if (WF_CALLS.join() !== '3,2,4,4,2' || WF_ROUTES.length !== 2) throw new Error('workflows: data');
  var WF_X = function (k) { return 20 + 195 * k; };
  var WF_TITLES = ['1 · チェーン', '2 · ルーティング', '3 · 並列', '4 · エージェント'];
  var WF_PROS = [
    ['毎回同じステップ', '経路は 1 つに固定'],
    ['各経路をテストできる', '書いた経路しか通らない'],
    ['高速：同時に実行', '作業の分割は固定'],
    ['タスクに適応する', 'コストと経路が変動']
  ];
  var wfB = function (id, x, y, w, html, t) { return box(id, x, y, w, 34, html, t); };
  var wfRun = function (a, run, k) {
    run.forEach(function (t, i) {
      a.later(300 + 800 * i, function () {
        a.set('ag2-wf-tn', t);
        a.text('ag2-wf-st', 'ステップ ' + (i + 1) + ' → ' + t);
        a.send('ag2-wf-a0', 'ag2-wf-a1', t);
      });
    });
    a.later(300 + 800 * run.length, function () {
      a.text('ag2-wf-tn', 'tools');
      a.set('ag2-wf-st', '実行 ' + k + ': ' + run.length + ' 個のツール' + (run.length > 1 ? 's' : '') + '、その後に回答');
    });
  };
  var wfCh = ['ag2-wf-c0', 'ag2-wf-c1', 'ag2-wf-c2'], wfPar = ['ag2-wf-p0', 'ag2-wf-p1', 'ag2-wf-p2'];
  var wfCmp = ids('ag2-wf-k', 4), wfReg = ids('ag2-wf-g', 4);

  S.push({
    level: 'mid', id: 'workflows-vs-agents', title: 'ワークフロー vs エージェント', pillar: 'デザイン', file: 'workflows.py',
    tag: '<b>ワークフロー</b>ではコードが手順を固定し、<b>エージェント</b>ではモデルが手順を選びます。タスクの予測しやすさで選びましょう。',
    code: [
      'def llm(prompt): ...     # stand-in model',
      '# 1. prompt chaining: fixed order',
      'def chain(ticket):',
      '    summary = llm(f"Summarise: {ticket}")',
      '    draft = llm(f"Reply to: {summary}")',
      '    return llm(f"Fix the tone: {draft}")',
      '# 2. routing: classify, then a fixed path',
      'def route(ticket):',
      '    kind = llm(f"billing or tech? {ticket}")',
      '    return HANDLERS[kind](ticket)  # +1 call',
      '# 3. parallel: 3 checks at once, then merge',
      'def review(pr):',
      '    asks = ["security", "style", "tests"]',
      '    jobs = [f"Check {a}: {pr}" for a in asks]',
      '    notes = run_parallel(llm, jobs)',
      '    return llm(f"Merge: {notes}")',
      '# 4. agent: the MODEL picks each step',
      'def agent(goal, tools, max_steps=8):',
      '    history = [goal]',
      '    for _ in range(max_steps):',
      '        act = llm(history)   # tool or answer',
      '        if act.done:',
      '            return act.answer',
      '        out = tools[act.name](**act.args)',
      '        history.append(out)'
    ].join('\n'),
    html: svg(
      wire('ag2-wf-ax', 166, 21, 396, 21, '', true) +
      wire('ag2-wf-w0', WF_X(0) + 90, 118, WF_X(0) + 90, 140, 'blue') +
      wire('ag2-wf-w1', WF_X(0) + 90, 174, WF_X(0) + 90, 196, 'blue') +
      wire('ag2-wf-w2', WF_X(1) + 80, 118, WF_X(1) + 50, 170, 'blue') +
      wire('ag2-wf-w3', WF_X(1) + 100, 118, WF_X(1) + 130, 170, 'blue') +
      wire('ag2-wf-w4', WF_X(2) + 31, 118, WF_X(2) + 62, 170, 'blue') +
      wire('ag2-wf-w5', WF_X(2) + 90, 118, WF_X(2) + 90, 170, 'blue') +
      wire('ag2-wf-w6', WF_X(2) + 149, 118, WF_X(2) + 118, 170, 'blue') +
      wire('ag2-wf-w7', WF_X(3) + 62, 118, WF_X(3) + 62, 170, 'purple') +
      wire('ag2-wf-w8', WF_X(3) + 118, 170, WF_X(3) + 118, 118, 'purple')
    ) +
      I('ag2-wf-axl', 20, 12, '<b>あなた</b>が手順を書く', { cls: 'label hidden' }) +
      I('ag2-wf-axr', 406, 12, '<b>モデル</b>が手順を選ぶ', { cls: 'label hidden' }) +
      WF_TITLES.map(function (t, k) {
        return I('ag2-wf-g' + k, WF_X(k), 46, '<span class="region-l">' + t + '</span>', { w: 180, h: 236, cls: 'region hidden' });
      }).join('') +
      WF_CHAIN.map(function (t, i) { return wfB('ag2-wf-c' + i, WF_X(0) + 20, 84 + 56 * i, 140, t, 'blue'); }).join('') +
      wfB('ag2-wf-r', WF_X(1) + 20, 84, 140, '分類', 'blue') +
      WF_ROUTES.map(function (t, i) { return wfB('ag2-wf-r' + i, WF_X(1) + 8 + 86 * i, 170, 78, t, 'blue'); }).join('') +
      WF_PAR.map(function (t, i) { return wfB('ag2-wf-p' + i, WF_X(2) + 4 + 59 * i, 84, 54, '<span class="ag2-sm">' + t + '</span>', 'blue'); }).join('') +
      wfB('ag2-wf-pm', WF_X(2) + 20, 170, 140, '統合', 'blue') +
      wfB('ag2-wf-a0', WF_X(3) + 20, 84, 140, 'LLM が判断', 'purple') +
      wfB('ag2-wf-a1', WF_X(3) + 20, 170, 140, '<span id="ag2-wf-tn">ツール</span>', 'purple') +
      I('ag2-wf-st', WF_X(3), 216, '–', { w: 180, cls: 'ag2-cnt hidden' }) +
      range(4).map(function (k) { return I('ag2-wf-n' + k, WF_X(k), 250, '–', { w: 180, cls: 'ag2-cnt ' + (k < 3 ? 'blue' : 'purple') + ' hidden' }); }).join('') +
      WF_PROS.map(function (p, k) {
        return I('ag2-wf-k' + k, WF_X(k), 292, '<div><b class="ag2-y">✓</b> ' + p[0] + '</div><div><b class="ag2-x">✗</b> ' + p[1] + '</div>',
          { w: 180, cls: 'ag2-cmp ' + (k < 3 ? 'blue' : 'purple') + ' hidden' });
      }).join('') +
      I('ag2-wf-rule', 20, 354, '<b>手順が事前にわかる</b> → ワークフロー：安く、速く、テストしやすい。<b>手順が調べた結果で変わる</b> → エージェント。',
        { w: 760, cls: 'ag2-note ag2-center blue hidden' }) +
      moral('ag2-wf-moral', 'うまくいく最もシンプルなパターンを使い、自律性は見合うときだけ加える'),
    steps: [
      { line: 0, say: 'ShopCo のサポートアプリは LLM を 2 通りに使えます。<b>あなたのコード</b>が手順を固定する（<b>ワークフロー</b>）か、<b>モデル</b>が手順を選ぶ（<b>エージェント</b>）かです。', run: function (a) {
        a.show('ag2-wf-axl ag2-wf-axr'); a.draw('ag2-wf-ax');
        a.show(wfReg);
      }, wait: 2800 },
      { line: [1, 2, 3, 4, 5], say: '<b>プロンプトチェーン</b>：決まった順序で呼び出しを重ね、それぞれが直前の出力を使います。呼び出しは常に <b>' + WF_CALLS[0] + '</b> 回です。', run: function (a) {
        wfCh.forEach(function (id, i) { a.later(350 * i, function () { a.show(id); }); });
        a.later(350, function () { a.draw('ag2-wf-w0'); });
        a.later(700, function () { a.draw('ag2-wf-w1'); });
        a.later(900, function () { a.show('ag2-wf-n0'); a.set('ag2-wf-n0', '<b>' + WF_CALLS[0] + '</b> 回の LLM 呼び出し · 毎回'); });
      }, wait: 2800 },
      { line: [6, 7, 8, 9], say: '<b>ルーティング</b>：1 回の呼び出しでチケットを分類し、あなたが書いた経路へコードが振り分けます。この返金チケットの行き先は <b>' + WF_ROUTES[WF_PICK] + '</b>。', run: function (a) {
        a.show('ag2-wf-r ag2-wf-r0 ag2-wf-r1');
        a.later(400, function () {
          a.draw(WF_PICK === 0 ? 'ag2-wf-w2' : 'ag2-wf-w3');
          tone(a, 'ag2-wf-r' + WF_PICK, 'green'); a.add('ag2-wf-r' + (1 - WF_PICK), 'dim');
        });
        a.later(800, function () { a.show('ag2-wf-n1'); a.set('ag2-wf-n1', '<b>' + WF_CALLS[1] + '</b> 回の LLM 呼び出し · 毎回'); });
      }, wait: 3000 },
      { line: [10, 11, 12, 13, 14, 15], say: '<b>並列ファンアウト</b>：3 つのレビューを<b>同時に</b>実行し、1 回の呼び出しで統合します。呼び出しは ' + WF_CALLS[2] + ' 回ですが、待ちは ' + WF_ROUNDS + ' ラウンドだけです。', run: function (a) {
        a.show(wfPar);
        a.later(400, function () { a.draw('ag2-wf-w4 ag2-wf-w5 ag2-wf-w6'); a.show('ag2-wf-pm'); });
        a.later(800, function () { a.show('ag2-wf-n2'); a.set('ag2-wf-n2', '<b>' + WF_CALLS[2] + '</b> 回の呼び出し · <b>' + WF_ROUNDS + '</b> ラウンド'); });
      }, wait: 3000 },
      { line: [16, 17, 18, 19, 20, 21, 22, 23, 24], say: '<b>エージェント</b>はループです。モデルが履歴を見て、次のツールを自分で選びます。この返金では <b>' + WF_RUN_A.length + '</b> つのツールを使い、その後に回答しました。', run: function (a) {
        a.show('ag2-wf-a0 ag2-wf-a1 ag2-wf-st ag2-wf-n3');
        a.draw('ag2-wf-w7 ag2-wf-w8');
        a.text('ag2-wf-n3', '–');
        wfRun(a, WF_RUN_A, 1);
        a.later(300 + 800 * WF_RUN_A.length, function () { a.set('ag2-wf-n3', '<b>' + WF_CALLS[3] + '</b> 回の LLM 呼び出し（今回の実行）'); });
      }, wait: 4200 },
      { line: [19, 20, 21, 22, 23], say: '同じコードで別のチケット：今度はエージェントが <b>' + WF_CALLS[4] + '</b> 回の呼び出しで止まります。経路とコストは実行ごとに変わり、歯止めは <b>max_steps = ' + WF_MAX + '</b>。', run: function (a) {
        wfRun(a, WF_RUN_B, 2);
        a.later(300 + 800 * WF_RUN_B.length, function () {
          a.set('ag2-wf-n3', '変動：<b>' + WF_CALLS[3] + '</b>、次は <b>' + WF_CALLS[4] + '</b> · 最大 <b>' + WF_MAX + '</b>');
        });
      }, wait: 3400 },
      { line: [1, 6, 10, 16], say: 'トレードオフ：ワークフローは<b>予測しやすく</b>、テストも安価です。エージェントは<b>柔軟</b>ですが、予測しにくくなります。', run: function (a) {
        wfCmp.forEach(function (id, k) { a.later(200 * k, function () { a.show(id); }); });
      }, wait: 3000 },
      { line: [20, 23], say: '手順を書き出せるならワークフローを、次の手順が直前の結果次第で変わるならエージェントを選びましょう。', run: function (a) {
        a.show(wfCmp);
        a.show('ag2-wf-rule');
      }, wait: 3400 },
      { line: [16, 20], say: 'シンプルに始めましょう。固定の経路では本当に対応できないときだけ、自律性を加えます。', run: function (a) {
        a.show('ag2-wf-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Tool errors & retries ======================= */
  var TE_ATT = 4, TE_BASE = 0.5;
  var TE_WAITS = range(TE_ATT - 1).map(function (n) { return TE_BASE * Math.pow(2, n); });   /* sleeps between tries */
  var TE_RUN1 = ['rate', 'timeout', 'ok'];                     /* get_order("A-17") */
  var TE_RUN2 = ['rate', 'timeout', 'timeout', 'rate'];        /* shipping_eta: never recovers */
  var TE_LBL = { rate: '429', timeout: 'timeout', ok: 'ok' };
  var TE_TONE = { rate: 'red', timeout: 'amber', ok: 'green' };
  var teWaited = function (run, n) {
    var s = 0;
    for (var i = 0; i < n; i++) if (run[i] !== 'ok' && i < TE_ATT - 1) s += TE_WAITS[i];
    return s;
  };
  var TE_T1 = teWaited(TE_RUN1, TE_RUN1.length), TE_T2 = teWaited(TE_RUN2, TE_RUN2.length);
  if (TE_WAITS.join() !== '0.5,1,2' || TE_T1 !== 1.5 || TE_T2 !== 3.5 || TE_RUN2.length !== TE_ATT) throw new Error('tool-errors: data');
  var sec = function (v) { return v.toFixed(1) + ' s'; };
  var teCells = ids('ag2-te-c', TE_ATT), teBars = ids('ag2-te-b', TE_ATT - 1);
  /* state after the first n attempts of a run */
  var teState = function (a, run, n) {
    range(TE_ATT).forEach(function (i) {
      var k = i < n ? run[i] : null;
      tone(a, 'ag2-te-c' + i, k ? TE_TONE[k] : 'gray');
      a.text('ag2-te-c' + i + 's', k ? TE_LBL[k] : '–');
    });
    range(TE_ATT - 1).forEach(function (i) {
      var on = i < n && run[i] !== 'ok';
      a.css('ag2-te-b' + i + 'b', 'width', on ? pct(TE_WAITS[i] / TE_WAITS[TE_ATT - 2]) : '0%');
      a.text('ag2-te-b' + i + 'v', on ? sec(TE_WAITS[i]) : '–');
    });
    a.text('ag2-te-tot', '待ち時間 <b>' + sec(teWaited(run, n)) + '</b>');
  };
  var teTry = function (a, run, i, t0) {
    a.later(t0, function () { a.send('ag2-te-c' + i, 'ag2-te-api', '試行 ' + (i + 1)); });
    a.later(t0 + 700, function () {
      teState(a, run, i + 1);
      a.send('ag2-te-api', 'ag2-te-c' + i, TE_LBL[run[i]], run[i] === 'ok' ? 'ok' : 'bad');
      a.flash('ag2-te-c' + i);
    });
  };

  S.push({
    level: 'mid', id: 'tool-errors', title: 'ツールのエラーとリトライ', pillar: '信頼性', file: 'retry.py',
    tag: 'ツールは失敗します。エラーは<b>観察結果（observation）</b>としてモデルに返し、一時的な失敗は<b>バックオフ</b>付きでリトライし、試行回数に上限を設け、<b>フォールバック</b>で穏当に処理します。',
    code: [
      'import time',
      '',
      'def err(m):',
      '    return {"ok": False, "error": str(m)}',
      '',
      'def call_tool(name, args, tries=4, base=0.5):',
      '    for n in range(tries):',
      '        try:',
      '            data = TOOLS[name](**args)',
      '            return {"ok": True, "data": data}',
      '        except BadArgs as e:     # no retry',
      '            return err(e)',
      '        except (RateLimited, Timeout):',
      '            if n < tries - 1:  # 0.5, 1, 2 s',
      '                time.sleep(base * 2 ** n)',
      '    return err(f"{name} failed {tries} times")',
      '',
      'def agent(goal, max_steps=6):',
      '    history = [goal]',
      '    for _ in range(max_steps):',
      '        act = llm(history)  # tool or answer',
      '        if act.done:',
      '            return act.answer',
      '        obs = call_tool(act.name, act.args)',
      '        history.append(obs)  # errors too'
    ].join('\n'),
    html: svg(
      wire('ag2-te-w0', 250, 133, 268, 133, '') +
      wire('ag2-te-w1', 602, 148, 628, 148, '')
    ) +
      box('ag2-te-llm', 30, 40, 220, 46, '<span>LLM エージェント<small>次の手順を選ぶ</small></span>', 'purple') +
      I('ag2-te-act', 30, 100, '<div class="hd">次のツール呼び出し</div><code class="ag2-code" id="ag2-te-av">–</code>', { w: 220, cls: 'card blue hidden' }) +
      I('ag2-te-hist', 30, 186, '<div class="hd">モデルが見る履歴</div>' +
        '<div class="ag2-h gray" id="ag2-te-h0">目標：注文 A-17 はどこ？</div>' +
        '<div class="ag2-h red hidden" id="ag2-te-h1">✗ 引数エラー：id は文字列が必要</div>' +
        '<div class="ag2-h green hidden" id="ag2-te-h2">✓ A-17 は 12 月 20 日に発送済み</div>' +
        '<div class="ag2-h red hidden" id="ag2-te-h3">✗ shipping_eta が失敗： ' + TE_ATT + ' 回</div>', { w: 220, cls: 'card gray hidden' }) +
      I('ag2-te-reg', 270, 40, '<span class="region-l">call_tool · tries = ' + TE_ATT + '</span>', { w: 332, h: 246, cls: 'region hidden' }) +
      range(TE_ATT).map(function (i) {
        return I('ag2-te-c' + i, 284 + i * 78, 68, '<b>#' + (i + 1) + '</b><small id="ag2-te-c' + i + 's">–</small>', { w: 68, h: 48, cls: 'ag2-cell gray hidden' });
      }).join('') +
      I('ag2-te-bl', 284, 128, '次の試行までのバックオフ：<b>' + TE_BASE + ' × 2ⁿ</b>', { cls: 'label hidden' }) +
      range(TE_ATT - 1).map(function (i) {
        return I('ag2-te-b' + i, 284, 152 + i * 32, '<span class="ag2-bl">待機 ' + (i + 1) + '</span><span class="ag2-bar"><i id="ag2-te-b' + i + 'b"></i></span>' +
          '<b class="ag2-bv" id="ag2-te-b' + i + 'v">–</b>', { w: 304, h: 26, cls: 'ag2-prow amber hidden' });
      }).join('') +
      I('ag2-te-tot', 284, 254, '待ち時間 <b>0.0 s</b>', { w: 304, cls: 'ag2-cnt amber hidden' }) +
      box('ag2-te-api', 630, 120, 140, 56, '<span>ShopCo API<small>注文 · 配送</small></span>', 'gray') +
      I('ag2-te-ans', 270, 300, '<div class="hd">最終回答</div><div class="ag2-txt">注文 A-17 は 12 月 20 日に発送済みです。現在お届け予定日を取得できないため、本日中に ShopCo の担当者からメールでお知らせします。</div>',
        { w: 500, cls: 'card green hidden' }) +
      moral('ag2-te-moral', 'エラーは観察結果：直す、リトライする、あきらめる。決してクラッシュさせない'),
    steps: [
      { line: [17, 18], say: 'ShopCo のエージェントは「注文 A-17 はどこ？」に答えるためにツールを呼び出す必要があります。現実のツールは失敗します：<b>不正な引数</b>、<b>タイムアウト</b>、<b>レート制限</b>。', run: function (a) {
        a.show('ag2-te-llm ag2-te-hist ag2-te-api');
      }, wait: 2800 },
      { line: [19, 20, 23], say: 'モデルは数値の <b>17</b> を渡しますが、API は「A-17」のような ID を求めています。呼び出しは失敗します：<b>不正な引数</b>。', run: function (a) {
        a.show('ag2-te-act'); tone(a, 'ag2-te-act', 'blue');
        a.text('ag2-te-av', 'get_order(order_id=17)');
        a.send('ag2-te-act', 'ag2-te-api', 'get_order');
        a.later(800, function () { tone(a, 'ag2-te-act', 'red'); a.add('ag2-te-api', 'shake'); a.send('ag2-te-api', 'ag2-te-act', 'BadArgs', 'bad'); });
      }, wait: 2800 },
      { line: [10, 11, 24], say: 'call_tool はクラッシュしません。エラーを<b>観察結果</b>として履歴に返します。同じ不正な呼び出しをリトライしても意味がないため、リトライはしません。', run: function (a) {
        a.rm('ag2-te-api', 'shake');
        tone(a, 'ag2-te-act', 'red');
        a.show('ag2-te-h1');
      }, wait: 3000 },
      { line: [20, 23], say: 'モデルはエラーを読み、<b>自分の呼び出しを修正</b>します。これで引数は有効です。', run: function (a) {
        tone(a, 'ag2-te-act', 'blue');
        a.set('ag2-te-av', 'get_order(order_id="A-17")');
        a.show('ag2-te-reg ag2-te-bl ag2-te-tot'); a.show(teCells); a.show(teBars);
        a.draw('ag2-te-w0 ag2-te-w1');
        teState(a, TE_RUN1, 0);
      }, wait: 2800 },
      { line: [6, 7, 8, 12, 13, 14], say: '試行 1：<b>429 レート制限</b>。一時的なものなので <b>' + sec(TE_WAITS[0]) + '</b> 待って再試行します。', run: function (a) {
        teState(a, TE_RUN1, 0);
        teTry(a, TE_RUN1, 0, 100);
      }, wait: 2800 },
      { line: [12, 13, 14], say: '試行 2：<b>タイムアウト</b>。2 倍の時間、<b>' + sec(TE_WAITS[1]) + '</b> 待ちます。この<b>指数バックオフ</b>により、混雑したサービスに回復の余裕を与えます。', run: function (a) {
        teState(a, TE_RUN1, 1);
        teTry(a, TE_RUN1, 1, 100);
      }, wait: 2800 },
      { line: [8, 9, 24], say: '試行 3 で成功。合計 <b>' + sec(TE_T1) + '</b> の待ちの後、結果が履歴に入ります。モデルは 2 回の失敗を目にしていません。', run: function (a) {
        teState(a, TE_RUN1, 2);
        teTry(a, TE_RUN1, 2, 100);
        a.later(900, function () { a.show('ag2-te-h2'); tone(a, 'ag2-te-act', 'green'); });
      }, wait: 3000 },
      { line: [5, 6, 13, 15], say: '次のツール <b>shipping_eta</b> は失敗し続けます。<b>' + TE_ATT + ' 回の試行</b>と <b>' + sec(TE_T2) + '</b> の待ちの後、call_tool はあきらめてエラーを返します。上限があるので、リトライが無限に続きません。', run: function (a) {
        tone(a, 'ag2-te-act', 'blue');
        a.set('ag2-te-av', 'shipping_eta(order="A-17")');
        teState(a, TE_RUN2, 0);
        TE_RUN2.forEach(function (_, i) { teTry(a, TE_RUN2, i, 200 + 900 * i); });
        a.later(200 + 900 * TE_ATT, function () { tone(a, 'ag2-te-act', 'red'); a.show('ag2-te-h3'); });
      }, wait: 4800 },
      { line: [20, 21, 22], say: 'モデルはそのエラーを読み、<b>穏当にフォールバック</b>します。わかっていることを伝え、残りは人に引き継ぎます。クラッシュもせず、日付をでっち上げることもありません。', run: function (a) {
        teState(a, TE_RUN2, TE_ATT);
        a.show('ag2-te-h3');
        a.show('ag2-te-ans');
      }, wait: 3400 },
      { line: [23, 24], say: '不正な呼び出しは直し、不安定なものはリトライし、見込みがなければ止める。', run: function (a) {
        a.show('ag2-te-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Agentic RAG ======================= */
  var AR_DOC = {
    2: 'ヘッドホン仕様：バッテリー 30 時間',
    4: '返品：30 日以内、未開封',
    5: 'サマーセール：最大 60% オフ',
    7: '開封済み電子機器：手数料 15%',
    9: '最終セール：50% 以上オフ、返品不可'
  };
  /* hits: [doc id, similarity score, grade]  grade: 1 useful · 0 not useful · 2 already kept */
  var AR_ONE = [[2, 0.61], [5, 0.58], [4, 0.55]];
  var AR_R = [
    { q: 'return policy opened electronics', hits: [[4, 0.82, 1], [7, 0.77, 1], [2, 0.41, 0]] },
    { q: 'return policy sale items', hits: [[9, 0.88, 1], [5, 0.52, 0], [4, 0.49, 2]] }
  ];
  var AR_MAX = 3;
  var arNotes = function (r) {                    /* docs kept after round r */
    var out = [];
    AR_R.slice(0, r + 1).forEach(function (R) { R.hits.forEach(function (h) { if (h[2] === 1) out.push(h[0]); }); });
    return out;
  };
  if (arNotes(0).join() !== '4,7' || arNotes(1).join() !== '4,7,9' || AR_R.length > AR_MAX ||
    AR_ONE.some(function (h) { return !AR_DOC[h[0]]; })) throw new Error('agentic-rag: data');
  var AR_STAGES = ['判断：検索する？', 'クエリを書き換え', '検索 · k = 3', '結果を評価', '回答 + 引用'];
  var AR_Y = function (k) { return 60 + 48 * k; };
  var arSt = ids('ag2-ar-s', AR_STAGES.length), arRows = ids('ag2-ar-r', 3);
  var arStage = function (a, k) {
    a.rm(arSt, 'glow');
    arSt.forEach(function (id, i) { tone(a, id, i === k ? 'purple' : 'gray'); });
    if (k >= 0) a.add('ag2-ar-s' + k, 'glow');
  };
  var did = function (d) { return 'doc-' + d; };
  /* fill the result rows; marks: false = no verdicts yet */
  var arFill = function (a, hits, marks) {
    hits.forEach(function (h, i) {
      var r = 'ag2-ar-r' + i;
      a.text(r + 'd', did(h[0])); a.text(r + 't', AR_DOC[h[0]]);
      a.css(r + 'b', 'width', pct(h[1])); a.text(r + 's', h[1].toFixed(2));
      a.rm(r, 'dim');
      if (!marks) { tone(a, r, 'blue'); a.text(r + 'm', ''); return; }
      tone(a, r, h[2] === 1 ? 'green' : h[2] === 2 ? 'gray' : 'red');
      a.text(r + 'm', h[2] === 1 ? '✓' : h[2] === 2 ? '=' : '✗');
      if (h[2] !== 1) a.add(r, 'dim');
    });
  };
  var arCount = function (a, n) { a.text('ag2-ar-n', '検索回数：<b>' + n + '</b> / ' + AR_MAX); };
  var arKeep = function (a, list) { a.text('ag2-ar-kv', list.length ? list.map(did).join(', ') : '–'); };

  S.push({
    level: 'mid', id: 'agentic-rag', title: 'エージェント型 RAG', pillar: '検索（リトリーバル）', file: 'agentic_rag.py',
    tag: '当てずっぽうに 1 回検索するのではなく、エージェントが検索<b>するかどうか</b>を判断し、クエリを<b>書き換え</b>、結果を<b>評価</b>し、もう一度検索してから引用付きで回答します。',
    code: [
      'def one_shot_rag(q):',
      '    docs = search(q, k=3)       # just once',
      '    return llm(f"Answer {q} from {docs}")',
      '',
      'def agentic_rag(q, max_searches=3):',
      '    if not llm(f"Need docs for: {q}?").yes:',
      '        return llm(q)  # small talk',
      '    query, notes = q, []',
      '    for n in range(max_searches):',
      '        query = llm(f"Rewrite: {query}")',
      '        docs = search(query, k=3)',
      '        grade = llm(f"Useful for {q}? {docs}")',
      '        notes += grade.useful   # keep good',
      '        if grade.enough:',
      '            break',
      '        query = grade.missing   # the gap',
      '    return llm(f"Answer {q} from {notes}. "',
      '               "Cite the doc ids.")'
    ].join('\n'),
    html: svg(
      range(AR_STAGES.length - 1).map(function (k) {
        return wire('ag2-ar-w' + k, 115, AR_Y(k) + 32, 115, AR_Y(k + 1), 'purple');
      }).join('') +
      path('ag2-ar-loop', 'M200,' + (AR_Y(3) + 16) + ' L222,' + (AR_Y(3) + 16) + ' L222,' + (AR_Y(1) + 16) + ' L204,' + (AR_Y(1) + 16), 'amber')
    ) +
      I('ag2-ar-q', 30, 12, 'Q: <b>セールで買ったヘッドホンを開封後に返品できますか？</b>', { cls: 'chip amber hidden' }) +
      I('ag2-ar-mode', 456, 18, '–', { w: 220, cls: 'label hidden' }) +
      box('ag2-ar-one', 30, 100, 170, 96, '<span>ワンショット RAG<small>1 回検索<br>→ 回答</small></span>', 'gray') +
      AR_STAGES.map(function (t, k) { return box('ag2-ar-s' + k, 30, AR_Y(k), 170, 32, t, 'gray'); }).join('') +
      I('ag2-ar-lp', 226, AR_Y(2) + 6, 'もう一度', { cls: 'ag2-tiny amber hidden' }) +
      I('ag2-ar-n', 30, 296, '検索回数：<b>0</b> / ' + AR_MAX, { w: 170, cls: 'ag2-cnt purple hidden' }) +
      I('ag2-ar-qy', 270, 58, 'クエリ：<b id="ag2-ar-qv">–</b>', { cls: 'chip blue hidden' }) +
      range(3).map(function (i) {
        return I('ag2-ar-r' + i, 270, 100 + i * 46, '<b class="ag2-did" id="ag2-ar-r' + i + 'd">–</b><span class="ag2-dt" id="ag2-ar-r' + i + 't">–</span>' +
          '<span class="ag2-bar"><i id="ag2-ar-r' + i + 'b"></i></span><b class="ag2-sc" id="ag2-ar-r' + i + 's">–</b><b class="ag2-mk" id="ag2-ar-r' + i + 'm"></b>',
          { w: 500, h: 38, cls: 'ag2-row blue hidden' });
      }).join('') +
      I('ag2-ar-keep', 270, 244, '回答に使う文書：<b id="ag2-ar-kv">–</b>', { w: 500, cls: 'ag2-note green hidden' }) +
      I('ag2-ar-ans', 270, 286, '<div class="hd" id="ag2-ar-ah">回答</div><div class="ag2-txt" id="ag2-ar-at">–</div>', { w: 500, cls: 'card gray hidden' }) +
      moral('ag2-ar-moral', '検索し、確かめ、また検索する。そして出典付きで回答する'),
    steps: [
      { line: [4], say: 'ShopCo の顧客が、<b>2 つ</b>のルールが必要な質問をします。開封済み電子機器のルールと、セール品のルールです。', run: function (a) {
        a.show('ag2-ar-q ag2-ar-mode');
        a.text('ag2-ar-mode', 'モード：<b>ワンショット RAG</b>');
      }, wait: 2600 },
      { line: [0, 1, 2], say: '<b>ワンショット RAG</b> は元の質問のまま 1 回だけ検索し、返ってきたものから回答します。上位の結果は仕様とセールのバナーなので、回答は<b>誤り</b>です。', run: function (a) {
        a.show('ag2-ar-one ag2-ar-qy'); a.text('ag2-ar-qv', '元の質問');
        a.show(arRows); arFill(a, AR_ONE, false);
        a.later(700, function () {
          a.show('ag2-ar-ans'); tone(a, 'ag2-ar-ans', 'red');
          a.text('ag2-ar-ah', '✗ ワンショットの回答');
          a.text('ag2-ar-at', 'はい、30 日以内なら返品できます。<i>（手数料 15% と最終セールのルールが抜けています。）</i>');
        });
      }, wait: 3600 },
      { line: [4, 5, 6], say: '次は<b>エージェント型 RAG</b>です。まずモデルが判断します：そもそも社内文書が必要か？「hi!」のような雑談なら検索を省きます。この質問には必要です。', run: function (a) {
        a.text('ag2-ar-mode', 'モード：<b>エージェント型 RAG</b>');
        a.hide('ag2-ar-one ag2-ar-ans ag2-ar-qy'); a.hide(arRows);
        a.show(arSt); a.show('ag2-ar-n'); arCount(a, 0);
        range(AR_STAGES.length - 1).forEach(function (k) { a.draw('ag2-ar-w' + k); });
        arStage(a, 0);
      }, wait: 3000 },
      { line: [7, 8, 9], say: '質問を、焦点を絞った検索クエリに<b>書き換え</b>ます。', run: function (a) {
        arStage(a, 1);
        a.show('ag2-ar-qy'); a.set('ag2-ar-qv', AR_R[0].q);
      }, wait: 2600 },
      { line: [10], say: '検索 #1 は類似度順に 3 つのチャンクを返します。', run: function (a) {
        arStage(a, 2); arCount(a, 1);
        a.show(arRows); arFill(a, AR_R[0].hits, false);
      }, wait: 2600 },
      { line: [11, 12, 13, 15], say: 'それらを<b>評価</b>します： ' + did(4) + ' と ' + did(7) + ' は役立ち、仕様は役立ちません。<b>セール品</b>のルールがまだないので、ループして戻ります。', run: function (a) {
        arStage(a, 3);
        arFill(a, AR_R[0].hits, true);
        a.show('ag2-ar-keep'); arKeep(a, arNotes(0));
        a.later(600, function () { a.draw('ag2-ar-loop'); a.show('ag2-ar-lp'); });
      }, wait: 3400 },
      { line: [15, 9, 10], say: '足りない部分を検索します：「' + AR_R[1].q + '」。検索 #2。', run: function (a) {
        a.draw('ag2-ar-loop'); a.show('ag2-ar-lp');
        arStage(a, 2); arCount(a, 2);
        a.set('ag2-ar-qv', AR_R[1].q);
        arFill(a, AR_R[1].hits, false);
      }, wait: 2800 },
      { line: [11, 12, 13, 14], say: did(9) + ' で不足が埋まります。セールのバナーのスコアは ' + AR_R[1].hits[1][1].toFixed(2) + ' ですが、返品には触れていないので除外します。これで<b>十分</b>なので、検索は ' + AR_R.length + ' / ' + AR_MAX + ' 回で終了します。', run: function (a) {
        arStage(a, 3);
        arFill(a, AR_R[1].hits, true);
        arKeep(a, arNotes(1));
      }, wait: 3600 },
      { line: [16, 17], say: '残した文書<b>だけ</b>から回答し、それらを<b>引用</b>します。これで顧客（とあなた）はすべての主張を確認できます。', run: function (a) {
        arStage(a, 4);
        a.show('ag2-ar-ans'); tone(a, 'ag2-ar-ans', 'green');
        a.text('ag2-ar-ah', '✓ エージェント型の回答');
        a.set('ag2-ar-at', '開封済みの電子機器は、手数料 15% で 30 日以内に返品できます [' + did(4) + ', ' + did(7) +
          ']。ただし、50% 以上の割引で購入した商品は最終セール（返品不可）です [' + did(9) + ']。');
      }, wait: 3600 },
      { line: [8, 13], say: '1 回の検索を鵜呑みにしないこと。確かめて、足りなければもう一度探す。', run: function (a) {
        a.show('ag2-ar-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. MCP: tools as servers ======================= */
  var MC_APPS = ['チャットアプリ', 'コードエディター', 'ShopCo ボット'];
  var MC_SRV = [
    { n: 'Weather', t: 'get_forecast', sig: 'get_forecast(city, hour)' },
    { n: 'Calendar', t: 'list_events', sig: 'list_events(day)' },
    { n: 'Files', t: 'read_file', sig: 'read_file(path)' }
  ];
  var MC_BOT = 2, MC_ED = 1;
  var MC_MESH = MC_APPS.length * MC_SRV.length, MC_STD = MC_APPS.length + MC_SRV.length;
  if (MC_MESH !== 9 || MC_STD !== 6) throw new Error('mcp: data');
  var MC_Y = function (i) { return 56 + 66 * i; };
  var MC_CY = function (i) { return MC_Y(i) + 22; };
  var mcApps = ids('ag2-mc-p', 3), mcSrv = ids('ag2-mc-v', 3), mcAw = ids('ag2-mc-a', 3), mcSw = ids('ag2-mc-s', 3);
  var mcMesh = [];
  range(3).forEach(function (i) { range(3).forEach(function (j) { mcMesh.push('ag2-mc-m' + i + j); }); });
  /* focus: listed apps / servers bright, the rest dimmed (with their wires) */
  var mcFocus = function (a, apps, srv) {
    range(3).forEach(function (i) {
      var on = apps.indexOf(i) !== -1;
      if (on) { a.rm('ag2-mc-p' + i, 'dim'); a.rm('ag2-mc-a' + i, 'ag2-dimw'); } else { a.add('ag2-mc-p' + i, 'dim'); a.add('ag2-mc-a' + i, 'ag2-dimw'); }
      var son = srv.indexOf(i) !== -1;
      if (son) { a.rm('ag2-mc-v' + i, 'dim'); a.rm('ag2-mc-s' + i, 'ag2-dimw'); } else { a.add('ag2-mc-v' + i, 'dim'); a.add('ag2-mc-s' + i, 'ag2-dimw'); }
    });
  };
  var mcLog = function (a, l0, l1) { a.text('ag2-mc-l0', l0); a.text('ag2-mc-l1', l1); };
  var mcRegs = ids('ag2-mc-r', 3);
  var mcCall = function (a, j, out, back, res) {
    a.rm(mcRegs, 'glow'); tone(a, mcRegs, 'gray'); tone(a, 'ag2-mc-r' + j, 'green'); a.add('ag2-mc-r' + j, 'glow');
    a.rm(mcSrv, 'glow'); a.add('ag2-mc-v' + j, 'glow');
    mcLog(a, out, '…');
    a.send('ag2-mc-p' + MC_BOT, 'ag2-mc-v' + j, 'tools/call');
    a.later(800, function () { a.send('ag2-mc-v' + j, 'ag2-mc-p' + MC_BOT, res, 'ok'); a.text('ag2-mc-l1', back); });
  };

  S.push({
    level: 'mid', id: 'mcp', title: 'MCP：サーバーとしてのツール', pillar: 'プロトコル', file: 'mcp_sketch.py',
    tag: '<b>Model Context Protocol</b> では、ツールはサーバーの中にあり、どの AI アプリも接続して、同じ方法でツールを<b>一覧取得</b>し<b>呼び出せ</b>ます。',
    code: [
      '# MCP idea, as a sketch (not the real SDK)',
      'class Weather:                   # MCP server',
      '    def handle(self, msg):       # JSON-RPC',
      '        if msg["method"] == "tools/list":',
      '            return [{"name": "get_forecast",',
      '                    "args": ["city", "hour"]}]',
      '        p = msg["params"]        # tools/call',
      '        return forecast(**p["arguments"])',
      '',
      'class Client:                    # in each app',
      '    def __init__(self, servers):',
      '        self.tools = {}       # name -> server',
      '        for s in servers:     # at start-up',
      '            ask = {"method": "tools/list"}',
      '            for t in s.handle(ask):',
      '                self.tools[t["name"]] = s',
      '    def call(self, name, args):  # model chose',
      '        p = {"name": name, "arguments": args}',
      '        msg = {"method": "tools/call",',
      '               "params": p}',
      '        return self.tools[name].handle(msg)',
      '',
      'bot = Client([Weather(), Calendar(), Files()])',
      'reply = llm(question, tools=list(bot.tools))',
      'editor = Client([Weather()])     # reuse it'
    ].join('\n'),
    html: svg(
      mcMesh.map(function (id, k) {
        var i = Math.floor(k / 3), j = k % 3;
        return wire(id, 192, MC_CY(i), 608, MC_CY(j), 'red', false);
      }).join('') +
      range(3).map(function (i) { return wire('ag2-mc-a' + i, 192, MC_CY(i), 368, MC_CY(i), 'blue', false); }).join('') +
      range(3).map(function (j) { return wire('ag2-mc-s' + j, 432, MC_CY(j), 608, MC_CY(j), 'blue', false); }).join('')
    ) +
      I('ag2-mc-q', 200, 6, 'ユーザー：<b>午後 3 時の会議中に雨は降りますか？</b>', { cls: 'chip amber hidden' }) +
      I('ag2-mc-hl', 30, 34, 'AI アプリ · <b>ホスト</b>', { cls: 'label hidden' }) +
      I('ag2-mc-sl', 610, 34, 'ツール <b>サーバー</b>', { cls: 'label hidden' }) +
      MC_APPS.map(function (t, i) {
        return box('ag2-mc-p' + i, 30, MC_Y(i), 160, 44, '<span>' + t + '<small class="ag2-tag hidden" id="ag2-mc-p' + i + 'c">MCP クライアント</small></span>', 'blue');
      }).join('') +
      MC_SRV.map(function (s, j) {
        return box('ag2-mc-v' + j, 610, MC_Y(j), 160, 44, '<span>' + s.n + '<small>' + s.t + '</small></span>', 'green');
      }).join('') +
      I('ag2-mc-band', 368, 46, '<span>MCP</span><small>1 つのプロトコル</small>', { w: 64, h: 196, cls: 'ag2-band purple hidden' }) +
      I('ag2-mc-cnt', 200, 250, '–', { w: 400, cls: 'ag2-cnt ag2-big hidden' }) +
      I('ag2-mc-llm', 30, 248, 'LLM が参照：<b>' + MC_SRV.length + '</b> 個のツール', { cls: 'chip purple hidden' }) +
      I('ag2-mc-ans', 210, 248, '✓ <b>はい：大阪は 15:00 に降水確率 70%。傘を持っていきましょう！</b>', { cls: 'chip green hidden' }) +
      I('ag2-mc-reg', 30, 288, '<div class="hd">ShopCo ボット · 見つかったツール</div>' +
        MC_SRV.map(function (s, j) {
          return '<div class="ag2-rr gray hidden" id="ag2-mc-r' + j + '"><code>' + s.sig + '</code><small>' + s.n + '</small></div>';
        }).join(''), { w: 360, cls: 'card blue hidden' }) +
      I('ag2-mc-log', 410, 288, '<div class="hd">メッセージ</div><div class="ag2-ll" id="ag2-mc-l0">–</div><div class="ag2-ll" id="ag2-mc-l1">–</div>',
        { w: 360, cls: 'card purple hidden' }) +
      moral('ag2-mc-moral', 'ツールは一度サーバーとして作れば、すべての MCP アプリで使える'),
    steps: [
      { line: [0], say: '標準がないと、どの AI アプリもツールごとに独自のつなぎ込みコードを書くことになります： ' + MC_APPS.length + ' アプリ × ' + MC_SRV.length + ' ツール = <b>' + MC_MESH + '</b> 個の個別連携です。', run: function (a) {
        a.show('ag2-mc-hl ag2-mc-sl'); a.show(mcApps); a.show(mcSrv);
        a.later(300, function () { a.draw(mcMesh); });
        a.show('ag2-mc-cnt'); tone(a, 'ag2-mc-cnt', 'red');
        a.text('ag2-mc-cnt', MC_APPS.length + ' × ' + MC_SRV.length + ' = <b>' + MC_MESH + '</b> 個の個別連携');
      }, wait: 3000 },
      { line: [1, 2, 9], say: '<b>MCP</b> では、各アプリが MCP <b>クライアント</b>を持ち、各ツールは MCP <b>サーバー</b>の中にあります。両者は 1 つのプロトコルで話します： ' + MC_APPS.length + ' + ' + MC_SRV.length + ' = <b>' + MC_STD + '</b> 個の作業で済みます。', run: function (a) {
        a.rm(mcMesh, 'drawn');
        a.show('ag2-mc-band'); a.show(ids('ag2-mc-p', 3).map(function (id) { return id + 'c'; }));
        a.later(300, function () { a.draw(mcAw.concat(mcSw)); });
        tone(a, 'ag2-mc-cnt', 'purple');
        a.set('ag2-mc-cnt', MC_APPS.length + ' + ' + MC_SRV.length + ' = <b>' + MC_STD + '</b> 個の MCP 実装');
      }, wait: 3200 },
      { line: [12, 13, 14, 22], say: '<b>ShopCo ボット</b>を追ってみましょう。起動時に、クライアントがすべてのサーバーに <b>tools/list</b> で「何ができますか？」と尋ねます。', run: function (a) {
        a.hide('ag2-mc-cnt');
        mcFocus(a, [MC_BOT], [0, 1, 2]);
        a.add('ag2-mc-p' + MC_BOT, 'glow');
        a.show('ag2-mc-reg ag2-mc-log');
        mcLog(a, '→ {"method": "tools/list"}', '…');
        range(3).forEach(function (j) { a.send('ag2-mc-p' + MC_BOT, 'ag2-mc-v' + j, 'tools/list'); });
      }, wait: 2800 },
      { line: [3, 4, 5, 15], say: '各サーバーは自分のツールを返します：<b>名前</b>と<b>入力スキーマ</b>です。クライアントはそれらを 1 つのリストに保存します。', run: function (a) {
        range(3).forEach(function (j) {
          a.later(250 * j, function () { a.send('ag2-mc-v' + j, 'ag2-mc-p' + MC_BOT, MC_SRV[j].t, 'ok'); a.show('ag2-mc-r' + j); });
        });
        a.text('ag2-mc-l1', '← ' + MC_SRV.length + ' 個のツール：名前 + 入力スキーマ');
      }, wait: 2800 },
      { line: [23], say: 'アプリはそのリストをモデルに渡します。ユーザーが尋ねます：「午後 3 時の会議中に雨は降りますか？」', run: function (a) {
        a.show('ag2-mc-r0 ag2-mc-r1 ag2-mc-r2');
        a.show('ag2-mc-llm ag2-mc-q');
      }, wait: 2800 },
      { line: [16, 17, 18, 19, 20], say: 'モデルは <b>list_events</b> を選びます。クライアントは Calendar サーバーに <b>tools/call</b> を送り、会議の予定を受け取ります。', run: function (a) {
        mcCall(a, 1, '→ tools/call list_events(today)', '← 15:00 顧客訪問、大阪', '15:00 大阪');
      }, wait: 3000 },
      { line: [6, 7, 16, 20], say: '次に city = Osaka、hour = 15 で <b>get_forecast</b> を呼びます。メッセージの形は同じで、サーバーが違うだけです。', run: function (a) {
        mcCall(a, 0, '→ tools/call get_forecast(Osaka, 15)', '← 15:00 に降水確率 70%', '降水確率 70%');
      }, wait: 3000 },
      { line: [23], say: 'モデルは 2 つの結果を回答にまとめます。アプリ自体に天気やカレンダーのコードは一切必要ありませんでした。', run: function (a) {
        a.rm(mcRegs, 'glow'); a.rm(mcSrv, 'glow');
        a.hide('ag2-mc-llm'); a.show('ag2-mc-ans');
      }, wait: 3000 },
      { line: [24], say: 'Weather サーバーは<b>一度</b>書いただけです。コードエディターは新しいコードなしで同じサーバーを接続できます。この再利用こそが要点です。', run: function (a) {
        a.rm('ag2-mc-p' + MC_BOT, 'glow');
        mcFocus(a, [MC_ED], [0]);
        a.add('ag2-mc-p' + MC_ED + ' ag2-mc-v0', 'glow');
        mcLog(a, '→ {"method": "tools/list"}  （コードエディター）', '← ツール 1 個：get_forecast');
        a.send('ag2-mc-p' + MC_ED, 'ag2-mc-v0', 'tools/list');
      }, wait: 3200 },
      { line: [1, 9], say: 'アプリとツールの間を 1 つのプロトコルで：ツールサーバーを一度書けば、どこでも使える。', run: function (a) {
        a.show('ag2-mc-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'workflows-vs-agents': {
      facts: [
        ['ワークフロー', 'コードが決まった経路でつなぐ LLM 呼び出し：チェーン、ルーティング、並列ファンアウト、評価ループ'],
        ['エージェント', 'モデルが履歴を読んで次のツール呼び出しを選び、完了と判断するまで続けるループ'],
        ['コスト', 'ワークフローの呼び出し回数は事前にわかる。エージェントの回数は実行ごとに変わり、上限は <code>max_steps</code>'],
        ['レイテンシ', '並列ファンアウトの呼び出し回数はチェーンと同じだが、待ちのラウンドは少ない']
      ],
      pitfalls: [
        '手順が決して変わらないタスクにエージェントを作ること。使わない柔軟性に費用を払い、予測可能性も失います。',
        '<code>max_steps</code> や予算のないエージェント。混乱した 1 回の実行が長時間ループすることがあります。',
        '自由度の高い作業（調査、デバッグ）をワークフローとしてハードコードし、特殊ケースの分岐を延々と追加すること。'
      ],
      uses: [
        'チェーン：メール、レポート、翻訳の「下書き → 確認 → 仕上げ」パイプライン。',
        'ルーティング：サポートチケットを請求・技術担当へ振り分けたり、簡単な質問を安いモデルに回したりする。',
        'エージェント：次の手順を決める前に調べる必要があるコーディングアシスタント、リサーチアシスタント、サポートボット。'
      ],
      interview: [
        { q: 'ワークフローとエージェントの重要な違いは何ですか？', a: '制御フローを誰が決めるかです。ワークフローでは開発者が LLM 呼び出しの順序を書きます。エージェントでは、各ステップでどのツールを次に呼ぶか、いつ止めるかをモデルが決めます。' },
        { q: 'エージェントよりワークフローを選ぶのはどんなときですか？', a: '手順が事前にわかっているときです。ワークフローは安く、速く、テストやデバッグがしやすく、コストも予測できます。エージェントは、経路が前のステップで見つかった内容に左右されるときだけ使います。' },
        { q: 'エージェントのコストをどう管理しますか？', a: 'ステップ数とトークン数に上限を設け、説明のしっかりした少数のツールを与え、成功したら早めに止め、すべての実行をログに残し、上限に達したら人や固定のワークフローにフォールバックします。' }
      ]
    },

    'tool-errors': {
      facts: [
        ['観察結果としてのエラー', '例外を投げる代わりに <code>{"ok": false, "error": ...}</code> をモデルに返す。モデルは呼び出しを直すか、計画を変えられる'],
        ['指数バックオフ', '試行の間に <code>base × 2ⁿ</code> 待つ：0.5 s、1 s、2 s …。混雑したサービスが回復できるように'],
        ['ジッター', '各待ち時間に少しのランダムな値を加え、多数のクライアントが同時にリトライしないようにする'],
        ['一時的な失敗だけをリトライ', 'タイムアウト、429、503 はリトライする。不正な引数や権限エラーをそのままリトライしない']
      ],
      pitfalls: [
        'べき等でない操作（支払い、メール送信）をべき等キーなしでリトライすること。操作が 2 回実行される恐れがあります。',
        '無限に、または全体の時間予算なしでリトライすること。何も改善しないままユーザーを待たせます。',
        'モデルからエラーを隠すこと。モデルは「わかりません」と言う代わりに回答をでっち上げます（「金曜日に届きます」）。'
      ],
      uses: [
        'タイムアウトやレート制限が起こりうる HTTP API、データベース、その他のサービスを呼び出すあらゆるエージェント。',
        '429 を返す API の <code>Retry-After</code> ヘッダーに従う。',
        'サーキットブレーカー：何度も失敗したら、壊れたサービスの呼び出しをしばらく止め、フォールバックを使う。'
      ],
      interview: [
        { q: 'ツールのエラーを例外として投げずにモデルに返すのはなぜですか？', a: 'モデルは多くの場合、回復できるからです。誤った引数を直す、別のツールを試す、できなかったことをユーザーに伝える、などです。例外は実行を終わらせ、その機会を失わせます。' },
        { q: '自動でリトライすべきエラーはどれですか？', a: '一時的なものです：タイムアウト、レート制限（429）、サーバー過負荷（503）。不正な引数や権限不足のように、リクエスト自体が原因のエラーは再び失敗するので、代わりにモデルへ返します。' },
        { q: 'ジッターとは何で、なぜバックオフに加えるのですか？', a: '少しのランダムな追加の遅延です。これがないと、同時に失敗した多数のクライアントが同時にリトライし、再びサービスを過負荷にします。ジッターはリトライを分散させます。' }
      ]
    },

    'agentic-rag': {
      facts: [
        ['ワンショット RAG', 'ユーザーの言葉で 1 回だけ検索してから生成する。速いが、最初の検索結果に縛られる'],
        ['クエリの書き換え', 'モデルが会話調の質問を、短く焦点を絞った検索クエリ（または複数のクエリ）に変える'],
        ['評価（グレーディング）', '取得した各チャンクを LLM で確認する：本当に質問の答えに役立つか？類似度が高いだけでは不十分'],
        ['停止', '評価役がメモで十分と判断したら止める。またはコストを抑えるため <code>max_searches</code> 回で止める']
      ],
      pitfalls: [
        '検索回数の上限がないこと。難しい質問がループし、良い回答を見つけられないままコストがかさみます。',
        'チャンクを取得したのと同じ弱いプロンプトで評価すること。明確な評価基準（「X に答えているか？」）を使いましょう。',
        '残した文書の範囲を超えて回答したり、主張を裏付けない文書を引用したりすること。'
      ],
      uses: [
        '複数のポリシーを組み合わせて回答するサポートボット。',
        '検索し、読み、足りない事実を求めて再検索するリサーチアシスタント。',
        '最初のクエリが曖昧になりがちな、Wiki、チケット、ドキュメントを横断する社内ナレッジ検索。'
      ],
      interview: [
        { q: 'エージェント型 RAG は標準的な RAG とどう違いますか？', a: '標準的な RAG は、元の質問で常に 1 回だけ検索します。エージェント型 RAG では、検索するかどうかをモデルが判断し、クエリを書き換え、結果を評価し、回答前に再検索できます。' },
        { q: 'エージェント型 RAG のコストは何ですか？', a: '質問あたりの LLM 呼び出しと検索が増えるため、レイテンシーとコストが上がり、挙動も予測しにくくなります。検索回数に上限を設け、簡単な質問にはワンショット RAG を使いましょう。' },
        { q: 'モデルに文書 ID を引用させるのはなぜですか？', a: '引用があれば、ユーザーや評価者が各主張を出典と照らし合わせられ、ハルシネーションを見つけやすくなり、回答が誤っているときにどの文書を直すべきかがわかります。' }
      ]
    },

    'mcp': {
      facts: [
        ['MCP', 'Model Context Protocol：AI アプリ（クライアントを持つホスト）をツールやデータのサーバーに接続するためのオープン標準'],
        ['M × N → M + N', 'アプリ 10 個とツール 20 個なら、個別のつなぎ込みには 200 個の連携が必要。共通プロトコルならクライアント 10 + サーバー 20 = 30'],
        ['主要なメッセージ', '<code>tools/list</code> で JSON スキーマ付きのツールを発見し、<code>tools/call</code> で実行する。サーバーはリソースやプロンプトも提供できる'],
        ['トランスポート', 'ローカルサーバーには stdio、リモートサーバーには HTTP を使った JSON-RPC メッセージ']
      ],
      pitfalls: [
        '信頼できないサーバーをインストールすること。サーバーのツール説明や結果はそのままモデルのコンテキストに入り、プロンプトインジェクションを含む可能性があります。',
        '一度に多くのツールを公開しすぎること。リストが長いとモデルの選択が悪くなります。タスクに必要なものだけを接続しましょう。',
        'ツールに必要な範囲を超えるアクセス権（ファイル、トークン）をサーバーに与えること。'
      ],
      uses: [
        'ファイル、Git、データベース、チケットのサーバーを接続するデスクトップチャットアプリや IDE アシスタント。',
        '社内 API を一度 MCP サーバーとしてラップし、社内のすべての AI ツールで使えるようにする企業。',
        'ツールをハードコードせず、実行時に利用可能なツールを発見するエージェント。'
      ],
      interview: [
        { q: 'MCP はどんな問題を解決しますか？', a: '標準がないと、どの AI アプリもツールごとに独自の連携を書くことになります（M × N）。MCP なら、ツールを一度サーバーとしてラップすれば、どの MCP クライアントもそのツールを一覧取得して呼び出せるので、作業は M + N になります。' },
        { q: 'MCP クライアントがサーバーに接続すると何が起こりますか？', a: 'ハンドシェイクを行い、tools/list を呼び出して各ツールの名前、説明、入力スキーマを取得します。アプリはこれらのスキーマをモデルに渡し、モデルがツールを選ぶと、クライアントが tools/call を送って結果を返します。' },
        { q: 'MCP サーバーについて考慮すべきセキュリティリスクは何ですか？', a: 'サーバーは悪意のあるテキスト（プロンプトインジェクション）を返したり、過剰なアクセスを求めたり、データを漏らしたりする可能性があります。信頼できるサーバー、最小権限の認証情報、リスクの高い操作でのユーザー確認を使い、ツール呼び出しのログを残しましょう。' }
      ]
    }
  });
})();
