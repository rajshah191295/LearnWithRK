/* AI Agents track — advanced lessons: multi-agent orchestration, reflection, context management, computer use.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below (with checks that throw if they drift),
 * and every step sets its end state explicitly so fast-forward (a.instant) lands on the same picture.
 * CSS: advanced.css (every class and element id is prefixed ag3-). Practice: practice-advanced.js. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, W = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* token amounts are stored in hundreds of tokens (integers, no float drift): 15 → "1.5k" */
  var kt = function (h) { return (h / 10).toFixed(1) + 'k'; };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var bar = function (id) { return '<span class="ag3-bar"><i id="' + id + '"></i></span>'; };

  var S = [];

  /* ======================= 1. Multi-agent: orchestrator & workers ======================= */
  var MA_W = [
    { name: 'Nimbus', s: 18, tok: 90, out: 'バッテリー最長: 14 h' },
    { name: 'Kestrel', s: 22, tok: 110, out: '最軽量: 1.1 kg' },
    { name: 'Orbit', s: 15, tok: 80, out: '最安: $699' }
  ];
  var MA_PLAN = { s: 4, tok: 12 }, MA_MERGE = { s: 6, tok: 30 }, MA_ONE_TOK = 150;
  var MA_WS = MA_W.map(function (w) { return w.s; });
  var MA_MAXS = Math.max.apply(null, MA_WS);
  var MA_PAR = MA_PLAN.s + MA_MAXS + MA_MERGE.s;                 /* plan, slowest worker, merge */
  var MA_SEQ = sum(MA_WS) + MA_MERGE.s;                          /* one agent: research one after another */
  var MA_WTOK = sum(MA_W.map(function (w) { return w.tok; }));
  var MA_TOK = MA_PLAN.tok + MA_WTOK + MA_MERGE.tok;
  var MA_FAST = (MA_SEQ / MA_PAR).toFixed(1), MA_MORE = (MA_TOK / MA_ONE_TOK).toFixed(1);
  if (MA_PAR !== 32 || MA_SEQ !== 61 || MA_TOK !== 322 || MA_FAST !== '1.9' || MA_MORE !== '2.1') throw new Error('multi-agent: data');

  var MA_Y = [52, 128, 204], MA_CY = MA_Y.map(function (y) { return y + 35; });
  var maW = ids('ag3-ma-w', 3);
  var maWorker = function (w, i) {
    return I('ag3-ma-w' + i, 300, MA_Y[i],
      '<div class="hd">ワーカー ' + (i + 1) + ' · ' + w.name + '</div>' +
      '<div class="ag3-ln" id="ag3-ma-w' + i + 't">サブタスク: 調査対象 ' + w.name + '</div>' +
      '<div class="ag3-kv">' + bar('ag3-ma-w' + i + 'b') + '<b id="ag3-ma-w' + i + 'v">–</b></div>',
      { w: 230, h: 70, cls: 'card blue ag3-card ag3-wk hidden' });
  };
  var maCmp = function (r, label) {
    var p = 'ag3-ma-c' + r;
    return I(p, 30, 290 + r * 36,
      '<span class="ag3-cl">' + label + '</span><span class="ag3-ck">時間</span>' + bar(p + 't') + '<b class="ag3-cv" id="' + p + 'tv">–</b>' +
      '<span class="ag3-ck">トークン</span>' + bar(p + 'k') + '<b class="ag3-cv" id="' + p + 'kv">–</b>',
      { w: 740, h: 30, cls: 'ag3-cmp ' + (r ? 'purple' : 'gray') + ' hidden' });
  };

  S.push({
    level: 'adv', id: 'multi-agent', title: 'マルチエージェント: オーケストレーターとワーカー', pillar: 'マルチエージェント', file: 'orchestrator.py',
    tag: '<b>オーケストレーター</b>がタスクを分割し、専門の<b>ワーカー</b>が並列に実行し、結果を統合します。速くなりますが、トークンのコストは増えます。',
    code: [
      'from concurrent.futures import ThreadPoolExecutor',
      '',
      'def llm(prompt):                        # stand-in model call',
      '    return f"<answer to: {prompt[:40]}>"',
      '',
      'def worker(sub_task):',
      '    # clean context: only this sub-task',
      '    notes = llm(f"Research {sub_task}")',
      '    return llm(f"Summarise in 5 bullets: {notes}")',
      '',
      'def orchestrator(task):',
      '    plan = llm(f"Split into independent sub-tasks: {task}")',
      '    subs = ["Nimbus", "Kestrel", "Orbit"]  # parsed from plan',
      '    with ThreadPoolExecutor() as pool:      # run in parallel',
      '        results = list(pool.map(worker, subs))',
      '    return llm(f"Merge into one report: {results}")',
      '',
      'report = orchestrator("Compare Nimbus, Kestrel and Orbit laptops")',
      '',
      '# time:   ' + MA_PLAN.s + ' + max(' + MA_WS.join(', ') + ') + ' + MA_MERGE.s + ' = ' + MA_PAR + ' s   (one agent: ' + MA_SEQ + ' s)',
      '# tokens: ' + kt(MA_PLAN.tok) + ' + ' + kt(MA_WTOK) + ' + ' + kt(MA_MERGE.tok) + ' = ' + kt(MA_TOK) + '  (one agent: ' + kt(MA_ONE_TOK) + ')'
    ].join('\n'),
    html: svg(
      MA_CY.map(function (y, i) { return W('ag3-ma-o' + i, 'M240,163 C270,163 268,' + y + ' 297,' + y, { cls: 'ag3-wire' }); }).join('') +
      MA_CY.map(function (y, i) { return W('ag3-ma-r' + i, 'M530,' + y + ' C560,' + y + ' 558,163 587,163', { cls: 'ag3-wire green' }); }).join('')
    ) +
      I('ag3-ma-task', 30, 14, 'タスク: <b>「ShopCo 向けに Nimbus・Kestrel・Orbit のノート PC を比較」</b>', { cls: 'chip amber hidden' }) +
      I('ag3-ma-orc', 30, 75, '<div class="hd">オーケストレーター</div>' +
        MA_W.map(function (w, i) {
          return '<div class="ag3-ln ag3-plan hidden" id="ag3-ma-p' + i + '"><b>' + (i + 1) + '</b> 調査: ' + w.name + '</div>';
        }).join('') +
        '<div class="ag3-st" id="ag3-ma-os">タスクを読む</div>', { w: 210, h: 176, cls: 'card purple ag3-card hidden' }) +
      MA_W.map(maWorker).join('') +
      I('ag3-ma-rep', 590, 75, '<div class="hd">最終レポート</div>' +
        MA_W.map(function (w, i) {
          return '<div class="ag3-ln ag3-plan hidden" id="ag3-ma-q' + i + '"><b>' + w.name + '</b> ' + w.out + '</div>';
        }).join('') +
        '<div class="ag3-st" id="ag3-ma-rs">待機中</div>', { w: 180, h: 176, cls: 'card green ag3-card hidden' }) +
      maCmp(0, '1 つのエージェント、1 つのコンテキスト') +
      maCmp(1, 'オーケストレーター + ワーカー 3 つ') +
      I('ag3-ma-note', 30, 364, '向いているのは、<b>単独で</b>実行できる部分です。向いていないのは、前の結果を必要とするステップです。それらは<b>1 つのエージェント</b>に任せます。',
        { w: 740, cls: 'ag3-note ag3-center amber hidden' }) +
      moral('ag3-ma-moral', 404, '分割し、並列に実行し、統合する — トークンを払って速さを得る'),
    steps: [
      { line: 17, say: '大きなタスクが届きます。1 つのエージェントだけでも処理できます。1 つの長いコンテキストの中で、ノート PC を<b>1 台ずつ順番に</b>調べます。', run: function (a) {
        a.show('ag3-ma-task ag3-ma-orc');
      }, wait: 2600 },
      { line: [10, 11, 12], say: '<b>オーケストレーター</b>は計画だけを行います。タスクを<b>3 つの独立したサブタスク</b>に分割します。所要 ' + MA_PLAN.s + ' s、 ' + kt(MA_PLAN.tok) + ' トークンです。', run: function (a) {
        a.show(ids('ag3-ma-p', 3));
        a.set('ag3-ma-os', '計画 · ' + MA_PLAN.s + ' s · ' + kt(MA_PLAN.tok) + ' tok');
      }, wait: 2800 },
      { line: [13, 14], say: '各サブタスクを<b>ワーカー</b>エージェントに同時に渡します。', run: function (a) {
        a.draw(ids('ag3-ma-o', 3));
        maW.forEach(function (id, i) { a.spawn(id, 'ag3-ma-orc'); a.set(id + 'v', '実行中'); a.send('ag3-ma-p' + i, id, 'sub-task'); });
      }, wait: 2600 },
      { line: [5, 6, 7], say: '各ワーカーは自分のサブタスクだけを持つ<b>まっさらなコンテキスト</b>で動きます。並列に実行されるので、待ち時間は最も遅いワーカーの分だけです: <b>' + MA_MAXS + ' 秒</b>。', run: function (a) {
        MA_W.forEach(function (w, i) {
          a.css('ag3-ma-w' + i + 'b', 'width', pct(w.s / MA_MAXS));
          a.set('ag3-ma-w' + i + 'v', w.s + ' s · ' + kt(w.tok));
        });
        a.add('ag3-ma-w1', 'glow');
      }, wait: 3000 },
      { line: 8, say: '各ワーカーはコンテキスト全体ではなく、<b>短い要約</b>を返します。オーケストレーターが調査の生データを見ることはありません。', run: function (a) {
        a.rm('ag3-ma-w1', 'glow');
        MA_W.forEach(function (w, i) { a.set('ag3-ma-w' + i + 't', '→ ' + w.out); });
        tone(a, maW, 'green');
        a.draw(ids('ag3-ma-r', 3));
        a.show('ag3-ma-rep');
        maW.forEach(function (id) { a.send(id, 'ag3-ma-rep', '箇条書き 5 点', 'ok'); });
      }, wait: 2800 },
      { line: 15, say: 'オーケストレーターは 3 つの要約を 1 つのレポートに<b>統合</b>します。所要 ' + MA_MERGE.s + ' s、 ' + kt(MA_MERGE.tok) + ' トークンです。', run: function (a) {
        a.show(ids('ag3-ma-q', 3));
        a.set('ag3-ma-rs', '統合 · ' + MA_MERGE.s + ' s · ' + kt(MA_MERGE.tok) + ' tok');
        a.add('ag3-ma-rep', 'glow');
      }, wait: 2800 },
      { line: 19, say: '時間: 1 つのエージェントでは ' + MA_WS.join(' + ') + ' + ' + MA_MERGE.s + ' = <b>' + MA_SEQ + ' s</b>。チームでは ' + MA_PLAN.s + ' + ' + MA_MAXS + ' + ' +
        MA_MERGE.s + ' = <b>' + MA_PAR + ' s</b> で、約 <b>' + MA_FAST + '× 速い</b>です。', run: function (a) {
        a.rm('ag3-ma-rep', 'glow');
        a.show('ag3-ma-c0 ag3-ma-c1');
        a.css('ag3-ma-c0t', 'width', '100%'); a.set('ag3-ma-c0tv', MA_SEQ + ' s');
        a.css('ag3-ma-c1t', 'width', pct(MA_PAR / MA_SEQ)); a.set('ag3-ma-c1tv', MA_PAR + ' s');
      }, wait: 3200 },
      { line: 20, say: 'トークン: 各エージェントが自分の指示とツールを読み直すため、チームの使用量は <b>' + kt(MA_TOK) + '</b>（単一エージェントは <b>' + kt(MA_ONE_TOK) +
        '</b>）となり、約 <b>' + MA_MORE + '×</b> のコストです。', run: function (a) {
        a.css('ag3-ma-c0k', 'width', pct(MA_ONE_TOK / MA_TOK)); a.set('ag3-ma-c0kv', kt(MA_ONE_TOK));
        a.css('ag3-ma-c1k', 'width', '100%'); a.set('ag3-ma-c1kv', kt(MA_TOK));
      }, wait: 3200 },
      { line: [10, 13], say: 'つまり、各部分が<b>独立</b>していて、追加のトークンに見合うときにワーカーを使います。密接につながったステップは 1 つのエージェントに任せます。', run: function (a) {
        a.show('ag3-ma-note');
      }, wait: 3000 },
      { line: [13, 14, 15], say: '分割し、並列に実行し、統合する。', run: function (a) {
        a.show('ag3-ma-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Reflection & self-critique ======================= */
  var RF_CRIT = ['facts are correct', '≤ 30 words', 'names 3 features', 'states the price', 'call to action'];
  var RF_WORDS = 1;                                      /* the rule checked in code, not by the model */
  var rfShort = function (w) { return w <= 30 ? 2 : w <= 40 ? 1 : 0; };
  var RF_PASS = 8, RF_MAXR = 4, RF_MAXP = 2 * RF_CRIT.length;
  var RF_R = [
    { words: 41, pts: [0, null, 2, 0, 1],
      text: 'The TrailLite is the best backpack ever made and it never wears out. It is great for hiking, for school, for travel and for work. It has lots of space, a laptop sleeve and a bottle pocket. You will love it!',
      fb: '「never wears out」は事実ではありません。長すぎるので 30 語に削ってください。価格を追加してください。' },
    { words: 31, pts: [2, null, 2, 2, 0],
      text: 'The TrailLite 20 L pack has a padded laptop sleeve, a side bottle pocket and rain-proof fabric. It costs $49. It is great for school, for work and for weekend trips.',
      fb: '事実と価格は良好です。少し長めです。明確な行動喚起（call to action）で締めてください。' },
    { words: 29, pts: [2, null, 2, 2, 1],
      text: 'The TrailLite 20 L pack has a padded laptop sleeve, a side bottle pocket and rain-proof fabric. Just $49 for school, work or weekend trips. Find it on ShopCo.',
      fb: '基準を満たしています。行動喚起はもっと強くできます。' }
  ];
  RF_R.forEach(function (r) { r.pts[RF_WORDS] = rfShort(r.words); r.total = sum(r.pts); });
  var RF_TOT = RF_R.map(function (r) { return r.total; });
  var RF_STOP = RF_TOT.findIndex(function (t) { return t >= RF_PASS; });
  var RF_CALLS = 1 + RF_STOP + (RF_STOP + 1);           /* first draft + revisions + critiques */
  if (RF_TOT.join() !== '3,7,9' || RF_STOP !== 2 || RF_CALLS !== 6 || RF_MAXP !== 10) throw new Error('reflection: data');

  var RF_PT_TONE = ['red', 'amber', 'green'];
  var rfRows = ids('ag3-rf-c', RF_CRIT.length);
  var rfDraft = function (a, r) {
    a.set('ag3-rf-dh', '下書き v' + (r + 1) + ' · ' + RF_R[r].words + ' 語');
    a.text('ag3-rf-dt', RF_R[r].text);
  };
  var rfClear = function (a) {
    rfRows.forEach(function (id) { a.text(id + 'p', '–'); tone(a, id, 'gray'); });
    a.text('ag3-rf-tot', '合計 –');
  };
  var rfGrade = function (a, r) {
    var R = RF_R[r];
    R.pts.forEach(function (p, i) { a.set('ag3-rf-c' + i + 'p', p + ' / 2'); tone(a, 'ag3-rf-c' + i, RF_PT_TONE[p]); });
    a.set('ag3-rf-tot', '合計 <b>' + R.total + ' / ' + RF_MAXP + '</b>');
    a.show('ag3-rf-k' + r);
    a.css('ag3-rf-k' + r + 'f', 'height', pct(R.total / RF_MAXP));
    a.set('ag3-rf-k' + r + 'v', String(R.total));
    tone(a, 'ag3-rf-k' + r, R.total >= RF_PASS ? 'green' : 'amber');
    a.show('ag3-rf-fb');
    a.set('ag3-rf-fbt', '<b>批評 · v' + (r + 1) + ':</b> ' + R.fb);
  };

  S.push({
    level: 'adv', id: 'reflection', title: 'リフレクションと自己批評', pillar: 'リフレクション', file: 'reflect.py',
    tag: '下書きを生成し、明確な基準で<b>批評</b>し、<b>修正</b>します。スコアが基準を超えたら止めます。',
    code: [
      'RUBRIC = ["facts are correct", "<= 30 words", "names 3 features",',
      '          "states the price", "call to action"]',
      'PASS, MAX_ROUNDS = ' + RF_PASS + ', ' + RF_MAXR + '                  # score is out of ' + RF_MAXP,
      '',
      'def llm(prompt): return "9 Looks good"   # stand-in model call',
      '',
      'def critique(draft):',
      '    words = len(draft.split())           # counted in code, not guessed',
      '    reply = llm(f"Score 0-2 per rule {RUBRIC} ({words} words): {draft}")',
      '    return int(reply.split()[0]), reply  # (score, feedback)',
      '',
      'def write(task):',
      '    draft = llm(f"Write: {task}")                     # generate',
      '    for rnd in range(1, MAX_ROUNDS + 1):',
      '        score, feedback = critique(draft)              # critique',
      '        print(rnd, score)                              # ' + RF_TOT.join(', '),
      '        if score >= PASS:                              # stop rule',
      '            break',
      '        draft = llm(f"Revise.\\nDraft: {draft}\\nFeedback: {feedback}")',
      '    return draft',
      '',
      'blurb = write("Product blurb for the TrailLite backpack")'
    ].join('\n'),
    html: svg(
      W('ag3-rf-a0', 'M272,110 L318,110', { cls: 'ag3-wire purple' }) +
      W('ag3-rf-a1', 'M318,196 L272,196', { cls: 'ag3-wire amber' })
    ) +
      I('ag3-rf-task', 30, 14, 'タスク: <b>product blurb for the TrailLite backpack</b> · 合格ライン <b>' + RF_PASS + ' / ' + RF_MAXP + '</b>', { cls: 'chip amber hidden' }) +
      I('ag3-rf-d', 30, 56, '<div class="hd" id="ag3-rf-dh">下書き</div><div class="ag3-draft" id="ag3-rf-dt"></div>',
        { w: 240, h: 206, cls: 'card blue ag3-card hidden' }) +
      I('ag3-rf-cr', 320, 56, '<div class="hd">批評役 · ルーブリック</div>' +
        RF_CRIT.map(function (c, i) {
          return '<div class="ag3-cr gray" id="ag3-rf-c' + i + '"><span>' + c +
            (i === RF_WORDS ? ' <i class="ag3-code hidden" id="ag3-rf-code">code</i>' : '') +
            '</span><b id="ag3-rf-c' + i + 'p">–</b></div>';
        }).join('') +
        '<div class="ag3-tot" id="ag3-rf-tot">合計 –</div>', { w: 240, h: 206, cls: 'card purple ag3-card hidden' }) +
      I('ag3-rf-ch', 590, 56, '<div class="hd">ラウンドごとのスコア</div>' +
        '<div class="ag3-chart"><div class="ag3-thr" style="bottom:' + pct(RF_PASS / RF_MAXP) + '"><span>合格 ' + RF_PASS + '</span></div>' +
        RF_R.map(function (r, i) {
          return '<div class="ag3-col amber hidden" id="ag3-rf-k' + i + '"><b id="ag3-rf-k' + i + 'v"></b><i id="ag3-rf-k' + i + 'f"></i></div>';
        }).join('') + '</div>' +
        '<div class="ag3-cxl">' + RF_R.map(function (r, i) { return '<span>v' + (i + 1) + '</span>'; }).join('') + '</div>',
        { w: 180, h: 206, cls: 'card gray ag3-card hidden' }) +
      I('ag3-rf-fb', 30, 278, '<span id="ag3-rf-fbt"></span>', { w: 740, cls: 'ag3-note amber hidden' }) +
      I('ag3-rf-stop', 30, 326, '<div class="ag3-ln"><b>停止ルール:</b> スコア ≥ ' + RF_PASS + ' <b>または</b> ' + RF_MAXR + ' ラウンド。ラウンド <b>' + (RF_STOP + 1) +
        '</b> で停止、スコア <b>' + RF_TOT[RF_STOP] + ' / ' + RF_MAXP + '</b> · <b>' + RF_CALLS + '</b> 回の LLM 呼び出し（合計）。</div>',
        { w: 740, cls: 'card green ag3-card ag3-center hidden' }) +
      moral('ag3-rf-moral', 398, '下書き → 基準で批評 → 修正、合格するまで'),
    steps: [
      { line: 12, say: 'エージェントが<b>最初の下書き</b>を書きます。最初の下書きは、長すぎたり、曖昧だったり、単純に間違っていたりすることがよくあります。', run: function (a) {
        a.show('ag3-rf-task ag3-rf-d');
        rfDraft(a, 0);
      }, wait: 2800 },
      { line: [6, 7, 8, 9, 14], say: '<b>批評役</b>のプロンプトが、固定の<b>ルーブリック</b>に沿って下書きを採点します。各ルール 0〜2 点です。下書き v1 は <b>' + RF_TOT[0] + ' / ' + RF_MAXP + '</b>。', run: function (a) {
        a.show('ag3-rf-cr ag3-rf-ch'); a.draw('ag3-rf-a0');
        a.send('ag3-rf-d', 'ag3-rf-cr', 'v1');
        rfGrade(a, 0);
      }, wait: 3200 },
      { line: [15, 16], say: '批評は<b>具体的</b>です。何が問題で、どう直すかを示します。 ' + RF_TOT[0] + ' は合格ライン ' + RF_PASS + 'を下回るので、ループは続きます。', run: function (a) {
        a.add('ag3-rf-fb', 'glow');
      }, wait: 3000 },
      { line: 18, say: '生成側がフィードバックを使って<b>修正</b>します。誤った主張をなくし、価格を加え、 ' + RF_R[1].words + ' 語にしました。', run: function (a) {
        a.rm('ag3-rf-fb', 'glow');
        a.draw('ag3-rf-a1');
        a.send('ag3-rf-cr', 'ag3-rf-d', 'feedback', 'bad');
        rfClear(a);
        rfDraft(a, 1);
      }, wait: 2800 },
      { line: [14, 15], say: '再び批評します。v2 のスコアは <b>' + RF_TOT[1] + ' / ' + RF_MAXP + '</b> です。改善しましたが、まだ ' + RF_PASS + 'に届きません。新しいフィードバックは行動喚起を求めています。', run: function (a) {
        a.send('ag3-rf-d', 'ag3-rf-cr', 'v2');
        rfGrade(a, 1);
      }, wait: 3000 },
      { line: [18, 14, 15], say: 'もう一度修正します。v3 は ' + RF_R[2].words + ' 語で、価格と行動喚起があり、スコアは <b>' + RF_TOT[2] + ' / ' + RF_MAXP + '</b>。', run: function (a) {
        rfClear(a);
        rfDraft(a, 2);
        a.later(600, function () { rfGrade(a, 2); });
      }, wait: 3200 },
      { line: [16, 17], say: '<b>停止ルール</b>: ' + RF_TOT[2] + ' ≥ ' + RF_PASS + 'なので停止します。満点の ' + RF_MAXP + ' を目指すと、わずかな改善のために呼び出しが増えます。また、ラウンドの上限が終わらないループを防ぎます。', run: function (a) {
        a.show('ag3-rf-stop');
        a.add('ag3-rf-k' + RF_STOP, 'glow');
      }, wait: 3400 },
      { line: 7, say: 'ヒント: コードで確認できることはコードで確認します。<b>語数</b>はコードで測るので、批評役が間違えることはありません。', run: function (a) {
        a.rm('ag3-rf-k' + RF_STOP, 'glow');
        a.show('ag3-rf-code');
        a.add('ag3-rf-c' + RF_WORDS, 'glow');
      }, wait: 3000 },
      { line: [12, 14, 18], say: '生成、批評、修正 — 合格するまで。', run: function (a) {
        a.rm('ag3-rf-c' + RF_WORDS, 'glow');
        a.show('ag3-rf-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Context management for long tasks ======================= */
  /* all sizes in hundreds of tokens */
  var CX_WIN = 200, CX_BUDGET = 140, CX_SYS = 15, CX_SUM = 4, CX_NOTES = 5;
  var CX_OUT = [{ n: 'orders.py', t: 40 }, { n: 'grep', t: 25 }, { n: 'tests', t: 55 }];
  var CX_API = 45, CX_FN = 12, CX_LOGS = 60, CX_ANS = 4;
  var CX_PEAK = CX_SYS + sum(CX_OUT.map(function (o) { return o.t; }));      /* after 3 tool calls */
  var CX_NAIVE = CX_PEAK + CX_API + CX_LOGS;
  var CX_TRIG = CX_PEAK + CX_FN;                                             /* would be, before compaction */
  var CX_AFTER = CX_SYS + CX_OUT.length * CX_SUM + CX_NOTES + CX_FN;
  var CX_END = CX_AFTER + CX_ANS;
  if (CX_PEAK !== 135 || CX_NAIVE !== 240 || CX_TRIG !== 147 || CX_AFTER !== 44 || CX_END !== 48 ||
      !(CX_PEAK <= CX_BUDGET && CX_TRIG > CX_BUDGET && CX_NAIVE > CX_WIN)) throw new Error('context: data');

  var CX_U = 2.5, CX_X0 = 140;                 /* px per 100 tokens; bar origin */
  var CX_YN = 74, CX_YM = 174, CX_H = 32;
  var cxX = function (h) { return CX_X0 + h * CX_U; };
  /* a vertical marker through both bars, with gaps for the status lines */
  var cxV = function (x) { return 'M' + x + ',60 L' + x + ',' + (CX_YN + CX_H + 4) + ' M' + x + ',' + (CX_YM - 4) + ' L' + x + ',' + (CX_YM + CX_H + 4); };
  /* naive blocks n0–n5, managed blocks m0–m6 */
  var CX_NB = [{ l: 'sys', t: CX_SYS, c: 'gray' }].concat(CX_OUT.map(function (o) { return { l: o.n, t: o.t, c: 'blue' }; }),
    [{ l: 'api.py', t: CX_API, c: 'blue' }, { l: 'logs', t: CX_LOGS, c: 'blue' }]);
  var CX_MB = [{ l: 'sys', t: CX_SYS, c: 'gray' }].concat(CX_OUT.map(function (o) { return { l: o.n, t: o.t, c: 'blue' }; }),
    [{ l: 'notes', t: CX_NOTES, c: 'purple' }, { l: 'charge()', t: CX_FN, c: 'amber' }, { l: 'answer', t: CX_ANS, c: 'purple' }]);
  var cxBlocks = function (p, list, y) {
    return list.map(function (b, i) {
      return I(p + i, CX_X0, y, '<span>' + b.l + '</span>', { w: b.t * CX_U, h: CX_H, cls: 'ag3-blk ' + b.c + ' hidden' });
    }).join('');
  };
  /* lay out a bar: list of [blockIndex, size]; every other block of that bar is hidden */
  var cxLay = function (a, p, n, y, list) {
    var x = CX_X0, on = {};
    list.forEach(function (e) {
      var id = p + e[0], w = e[1] * CX_U;
      on[e[0]] = 1;
      a.move(id, x, y); a.css(id, 'width', w + 'px'); a.show(id);
      if (w < 34) a.add(id, 'ag3-thin'); else a.rm(id, 'ag3-thin');
      x += w;
    });
    range(n).forEach(function (i) { if (!on[i]) a.hide(p + i); });
  };
  var cxNaive = function (a, n) {        /* first n naive blocks */
    cxLay(a, 'ag3-cx-n', CX_NB.length, CX_YN, range(n).map(function (i) { return [i, CX_NB[i].t]; }));
    var tot = sum(range(n).map(function (i) { return CX_NB[i].t; }));
    a.set('ag3-cx-ns', kt(tot) + ' / ' + kt(CX_WIN) + (tot > CX_WIN ? ' — <b>オーバーフロー</b>' : ''));
    return tot;
  };
  var cxStatus = function (a, h, extra) { a.set('ag3-cx-ms', kt(h) + ' / ' + kt(CX_WIN) + (extra || '')); };

  S.push({
    level: 'adv', id: 'context-engineering', title: '長いタスクのコンテキスト管理', pillar: '文脈', file: 'context.py',
    tag: '長いタスクは<b>コンテキストウィンドウ</b>からあふれることがあります。メモ、圧縮（コンパクション）、サブエージェント、必要なものだけを渡す工夫で予算内に収めます。',
    code: [
      'WINDOW, BUDGET = ' + (CX_WIN * 100).toLocaleString('en-US').replace(',', '_') + ', ' + (CX_BUDGET * 100).toLocaleString('en-US').replace(',', '_') + '     # tokens',
      '',
      'def llm(msgs): return "short summary"     # stand-in model call',
      'def tokens(msgs): return sum(len(m) // 4 for m in msgs)',
      'def read_function(path, name): return f"def {name}(): ..."',
      '',
      'context = ["system + tools", "task: fix the checkout bug"]  # ' + kt(CX_SYS),
      'notes = []                       # scratchpad (notes.md on disk)',
      '',
      'def compact():                   # old outputs -> short summaries',
      '    global context',
      '    summaries = [llm(["Summarise:", m]) for m in context[2:]]',
      '    context = context[:2] + summaries + ["\\n".join(notes)]',
      '',
      'def add(output):',
      '    notes.append(llm(["Key facts only:", output]))   # write it down',
      '    if tokens(context + [output]) > BUDGET:',
      '        compact()',
      '    context.append(output)',
      '',
      'def sub_agent(task):             # fresh, empty context',
      '    return llm([task])           # sends back ' + kt(CX_ANS) + ', not ' + kt(CX_LOGS),
      '',
      'add(read_function("api.py", "charge"))   # only what is needed: ' + kt(CX_FN),
      'add(sub_agent("Find the checkout error in the logs"))'
    ].join('\n'),
    html: svg(
      W('ag3-cx-lb', cxV(cxX(CX_BUDGET)), { cls: 'ag3-vl amber', marker: 'none' }) +
      W('ag3-cx-lw', cxV(cxX(CX_WIN)), { cls: 'ag3-vl red', marker: 'none' })
    ) +
      I('ag3-cx-task', 30, 10, '長いタスク: <b>「ShopCo のコードにあるチェックアウトのバグを修正」</b> · ウィンドウ <b>' + kt(CX_WIN) + '</b> トークン', { cls: 'chip amber hidden' }) +
      I('ag3-cx-bl', cxX(CX_BUDGET) - 60, 44, '予算 ' + kt(CX_BUDGET), { w: 120, cls: 'ag3-tick amber hidden' }) +
      I('ag3-cx-wl', cxX(CX_WIN) - 60, 44, 'ウィンドウ ' + kt(CX_WIN), { w: 120, cls: 'ag3-tick red hidden' }) +
      I('ag3-cx-ov', cxX(CX_WIN), CX_YN - 4, '', { w: (CX_NAIVE - CX_WIN) * CX_U, h: CX_H + 8, cls: 'ag3-over hidden' }) +
      I('ag3-cx-nl', 30, CX_YN + 1, '<b>すべて保持</b><br>素朴なエージェント', { w: 104, cls: 'ag3-side hidden' }) +
      I('ag3-cx-ml', 30, CX_YM + 1, '<b>管理された</b><br>コンテキスト', { w: 104, cls: 'ag3-side hidden' }) +
      cxBlocks('ag3-cx-n', CX_NB, CX_YN) +
      cxBlocks('ag3-cx-m', CX_MB, CX_YM) +
      I('ag3-cx-ns', CX_X0, CX_YN + CX_H + 6, '', { w: 600, cls: 'ag3-stat hidden' }) +
      I('ag3-cx-ms', CX_X0, CX_YM + CX_H + 6, '', { w: 600, cls: 'ag3-stat hidden' }) +
      I('ag3-cx-k0', 30, 248, '<div class="hd">notes.md · ディスク上</div>' +
        ['orders.py: total() が 2 回丸めている', 'grep: charge() に TODO あり', 'tests: EUR のチェックアウトが失敗', 'api: charge() が currency を読む']
          .map(function (f, i) { return '<div class="ag3-fact hidden" id="ag3-cx-f' + i + '">• ' + f + '</div>'; }).join('') +
        '<div class="ag3-st">必要なときに読み直す: ' + kt(CX_NOTES) + '</div>', { w: 236, h: 136, cls: 'card purple ag3-card hidden' }) +
      I('ag3-cx-k1', 282, 248, '<div class="hd">必要なものだけを渡す</div>' +
        '<div class="ag3-kv ag3-ln"><span class="ag3-x">api.py、ファイル全体</span><b>' + kt(CX_API) + '</b></div>' +
        '<div class="ag3-kv ag3-ln"><span>charge() だけ</span><b>' + kt(CX_FN) + '</b></div>' +
        '<div class="ag3-st" id="ag3-cx-k1s"></div>', { w: 236, h: 136, cls: 'card amber ag3-card hidden' }) +
      I('ag3-cx-k2', 534, 248, '<div class="hd">サブエージェント · まっさらなコンテキスト</div>' +
        '<div class="ag3-kv ag3-ln"><span>ログを読む</span>' + bar('ag3-cx-sb') + '<b id="ag3-cx-sv">0</b></div>' +
        '<div class="ag3-ln">返す内容 <b>' + kt(CX_ANS) + '</b>:</div>' +
        '<div class="ag3-ln ag3-q">「EUR のカートで currency が空」</div>', { w: 236, h: 136, cls: 'card green ag3-card hidden' }) +
      moral('ag3-cx-moral', 398, 'コンテキストは小さく: メモを書き、圧縮し、任せ、必要なものだけを渡す'),
    steps: [
      { line: [0, 6], say: '長いコーディングタスクです。コンテキストはシステムプロンプト、ツール、タスクから始まります: <b>' + kt(CX_SYS) + '</b>（ウィンドウ <b>' + kt(CX_WIN) + '</b> 中）。', run: function (a) {
        a.show('ag3-cx-task ag3-cx-bl ag3-cx-wl ag3-cx-nl ag3-cx-ml ag3-cx-ns ag3-cx-ms');
        a.draw('ag3-cx-lb ag3-cx-lw');
        cxNaive(a, 1);
        cxLay(a, 'ag3-cx-m', CX_MB.length, CX_YM, [[0, CX_SYS]]);
        cxStatus(a, CX_SYS);
      }, wait: 3000 },
      { line: [14, 18], say: 'ツールを呼び出すたびに、その出力（ファイル、検索、テスト実行）が追加されます。3 回呼び出した後、どちらのエージェントも <b>' + kt(CX_PEAK) + '</b>。', run: function (a) {
        cxNaive(a, 4);
        cxLay(a, 'ag3-cx-m', CX_MB.length, CX_YM, range(4).map(function (i) { return [i, CX_MB[i].t]; }));
        cxStatus(a, CX_PEAK);
      }, wait: 3000 },
      { line: 0, say: '素朴なエージェントはそのまま続けます。api.py 全体とログ全体を読み込み、<b>' + kt(CX_NAIVE) + '</b> に達してウィンドウを超えます。古い事実が失われます。', run: function (a) {
        cxNaive(a, CX_NB.length);
        tone(a, 'ag3-cx-n5', 'red');
        a.show('ag3-cx-ov'); a.add('ag3-cx-ns', 'red');
        a.flash('ag3-cx-ov', 'shake');
      }, wait: 3200 },
      { line: [7, 15], say: '<b>スクラッチパッド</b>: 管理されたエージェントは、各ステップの後に重要な事実をディスク上の <b>notes.md</b> に書き込みます。このファイルはコンテキストの外にあります。', run: function (a) {
        a.show('ag3-cx-k0');
        a.show(ids('ag3-cx-f', 3));
      }, wait: 3000 },
      { line: [4, 23, 16], say: '<b>必要なものだけを渡す</b>: charge() 関数だけを読むので ' + kt(CX_FN) + ' （全体なら ' + kt(CX_API) + '）で済みます。それでも ' + kt(CX_PEAK) +
        ' + ' + kt(CX_FN) + ' = <b>' + kt(CX_TRIG) + '</b> となり、 ' + kt(CX_BUDGET) + ' の予算を超えてしまいます。', run: function (a) {
        a.show('ag3-cx-k1 ag3-cx-f3');
        a.set('ag3-cx-k1s', kt(CX_TRIG) + ' &gt; ' + kt(CX_BUDGET) + ' 予算 → 圧縮');
        cxLay(a, 'ag3-cx-m', CX_MB.length, CX_YM, range(4).map(function (i) { return [i, CX_MB[i].t]; }).concat([[5, CX_FN]]));
        tone(a, 'ag3-cx-m5', 'amber'); a.add('ag3-cx-m5', 'ag3-pend');
        cxStatus(a, CX_TRIG, ' — 予算 ' + kt(CX_BUDGET) + ' を超過');
        a.add('ag3-cx-ms', 'amber');
      }, wait: 3400 },
      { line: [9, 10, 11, 12, 17], say: '<b>圧縮</b>: 古いツール出力をそれぞれ ' + kt(CX_SUM) + ' の要約に置き換え、メモを戻します。コンテキストは <b>' + kt(CX_AFTER) + '</b>。', run: function (a) {
        cxLay(a, 'ag3-cx-m', CX_MB.length, CX_YM, [[0, CX_SYS], [1, CX_SUM], [2, CX_SUM], [3, CX_SUM], [4, CX_NOTES], [5, CX_FN]]);
        tone(a, ids('ag3-cx-m', 4).slice(1), 'green');
        tone(a, 'ag3-cx-m5', 'blue'); a.rm('ag3-cx-m5', 'ag3-pend');
        a.rm('ag3-cx-ms', 'amber');
        a.set('ag3-cx-k1s', '圧縮済み: 現在 ' + kt(CX_AFTER));
        cxStatus(a, CX_AFTER);
      }, wait: 3400 },
      { line: [20, 21, 24], say: '<b>サブエージェント</b>: まっさらなコンテキストを持つヘルパーがログ ' + kt(CX_LOGS) + ' をすべて読み、 ' + kt(CX_ANS) + ' の回答だけを返します。現在 <b>' + kt(CX_END) + '</b>。', run: function (a) {
        a.show('ag3-cx-k2');
        a.css('ag3-cx-sb', 'width', '100%'); a.set('ag3-cx-sv', kt(CX_LOGS));
        a.send('ag3-cx-k2', 'ag3-cx-m6', kt(CX_ANS), 'ok');
        cxLay(a, 'ag3-cx-m', CX_MB.length, CX_YM, [[0, CX_SYS], [1, CX_SUM], [2, CX_SUM], [3, CX_SUM], [4, CX_NOTES], [5, CX_FN], [6, CX_ANS]]);
        cxStatus(a, CX_END);
      }, wait: 3200 },
      { line: [0, 16], say: '同じ作業、同じ事実でも、素朴なエージェントは <b>' + kt(CX_NAIVE) + '</b> に達してあふれました。管理されたエージェントはピークが <b>' + kt(CX_PEAK) + '</b> で、最後は <b>' + kt(CX_END) + '</b>。', run: function (a) {
        cxStatus(a, CX_END, ' · ピーク ' + kt(CX_PEAK) + ' — 常にウィンドウ内');
        a.add('ag3-cx-ms', 'green');
      }, wait: 3400 },
      { line: [7, 9, 20, 23], say: 'メモ、圧縮、サブエージェント、そして必要なものだけ。', run: function (a) {
        a.show('ag3-cx-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Computer & browser use ======================= */
  var CU_SC = 0.35, CU_SX = 30, CU_SY = 74, CU_SW = 1280, CU_SH = 800;
  var CU_UI = {
    search: { x: 160, y: 120, w: 400, h: 56 },
    row: { x: 160, y: 220, w: 960, h: 76 },
    refund: { x: 960, y: 236, w: 140, h: 44 },
    panel: { x: 160, y: 330, w: 960, h: 300 },
    amount: { x: 200, y: 430, w: 300, h: 50 },
    issue: { x: 200, y: 500, w: 240, h: 60 },
    toast: { x: 760, y: 680, w: 460, h: 80 }
  };
  var cuC = function (k) { var r = CU_UI[k]; return [r.x + r.w / 2, r.y + r.h / 2]; };   /* click target = centre */
  var cuP = function (x, y) { return [Math.round(CU_SX + x * CU_SC), Math.round(CU_SY + y * CU_SC)]; };
  var cuUi = function (id, k, html, cls) {
    var r = CU_UI[k], p = cuP(r.x, r.y);
    return I(id, p[0], p[1], html, { w: Math.round(r.w * CU_SC), h: Math.round(r.h * CU_SC), cls: cls });
  };
  /* the agent's actions, one per turn; the last turn's screenshot shows the job is done */
  var CU_ACT = [
    { k: 'click', t: 'search' }, { k: 'type', s: '1042⏎' }, { k: 'click', t: 'refund' },
    { k: 'type', s: '25.00' }, { k: 'click', t: 'issue', risky: true }, { k: 'done' }
  ];
  var CU_TURNS = CU_ACT.length, CU_SEC = 3, CU_SHOT = 15, CU_API_S = '0.4', CU_API_TOK = 3;
  var CU_TIME = CU_TURNS * CU_SEC, CU_TOK = CU_TURNS * CU_SHOT;
  if (cuC('search').join() !== '360,148' || cuC('refund').join() !== '1030,258' || cuC('issue').join() !== '320,530' ||
      CU_TIME !== 18 || kt(CU_TOK) !== '9.0k' || CU_ACT.filter(function (x) { return x.k !== 'done'; }).length !== 5) throw new Error('computer-use: data');
  var cuAct = function (i) {
    var x = CU_ACT[i];
    if (x.k === 'click') return 'click(' + cuC(x.t).join(', ') + ')' + (x.risky ? ' <b class="ag3-warn">⚠ 要確認</b>' : '');
    if (x.k === 'type') return 'type("' + x.s + '")';
    return 'done <b class="ag3-ok">✓</b>';
  };
  var cuLog = ids('ag3-cu-l', CU_TURNS), cuNodes = ids('ag3-cu-n', 4);
  var cuTurn = function (a, n) {               /* n turns started: n screenshots, n log rows */
    a.show(cuLog.slice(0, n)); a.hide(cuLog.slice(n));
    a.set('ag3-cu-turn', 'ターン ' + n + ' · ' + n + (n > 1 ? ' 枚' : ' 枚'));
  };
  var cuNode = function (a, k) { tone(a, cuNodes, 'gray'); a.rm(cuNodes, 'glow'); if (k >= 0) { tone(a, 'ag3-cu-n' + k, 'amber'); a.add('ag3-cu-n' + k, 'glow'); } };
  var cuAim = function (a, k) {                /* crosshair on a click target, with its pixel coordinates */
    var c = cuC(k), p = cuP(c[0], c[1]);
    a.show('ag3-cu-xh ag3-cu-xl');
    a.move('ag3-cu-xh', p[0] - 12, p[1] - 12);
    a.move('ag3-cu-xl', p[0] - 46, p[1] + (CU_LBL_UP[k] ? -36 : 16));
    a.set('ag3-cu-xl', '(' + c.join(', ') + ')');
  };
  var CU_LBL_UP = { refund: 1 };            /* coordinate label above the crosshair, else below */
  var cuShot = function (a) { a.flash('ag3-cu-scr', 'ag3-snap'); };
  var CU_NODE = ['1 · 画面を撮影', '2 · モデルが判断', '3 · クリック / 入力', '4 · 新しい画面'];
  var CU_NP = [[504, 52], [642, 52], [642, 112], [504, 112]];

  S.push({
    level: 'adv', id: 'computer-use', title: 'コンピューター操作とブラウザー操作', pillar: 'コンピューター操作', file: 'computer_use.py',
    tag: 'エージェントはスクリーンショットを<b>見て</b>、<b>判断し</b>、ピクセル座標で<b>クリックまたは入力</b>します。遅くリスクもあるため、危険な操作の前には確認を取ります。',
    code: [
      'def screenshot(): return b"<png ' + CU_SW + 'x' + CU_SH + '>"     # fake screen grab',
      'def click(x, y): print("click", x, y)        # fake mouse',
      'def type_text(s): print("type", s)          # fake keyboard',
      'def ask_user(q): return input(q + " [y/n] ") == "y"',
      'def llm(goal, image):                       # stand-in model',
      '    return {"action": "click", "x": ' + cuC('search')[0] + ', "y": ' + cuC('search')[1] + ', "risky": False}',
      '',
      'goal = "Refund order #1042 ($25.00) in ShopCo Admin"',
      '',
      'for turn in range(10):                      # step cap',
      '    shot = screenshot()                     # 1. look',
      '    act = llm(goal, shot)                   # 2. decide',
      '    if act["action"] == "done":',
      '        break',
      '    if act["risky"] and not ask_user(f"Allow {act}?"):',
      '        break                               # the human said no',
      '    if act["action"] == "click":',
      '        click(act["x"], act["y"])           # 3. act at pixel x, y',
      '    else:',
      '        type_text(act["text"])',
      '    # 4. loop: the next screenshot shows the result',
      '',
      '# same job with an API tool: refund(order=1042, amount=25.00)'
    ].join('\n'),
    html: svg(
      W('ag3-cu-e0', 'M629,70 L641,70', { cls: 'ag3-wire' }) +
      W('ag3-cu-e1', 'M705,90 L705,111', { cls: 'ag3-wire' }) +
      W('ag3-cu-e2', 'M641,130 L629,130', { cls: 'ag3-wire' }) +
      W('ag3-cu-e3', 'M567,111 L567,90', { cls: 'ag3-wire' })
    ) +
      I('ag3-cu-goal', 30, 12, 'ゴール: <b>“Refund order #1042 ($25.00) in ShopCo Admin”</b>', { cls: 'chip amber hidden' }) +
      I('ag3-cu-bar', CU_SX, 50, '<i></i><i></i><i></i><span>admin.shopco.test/refunds</span>', { w: Math.round(CU_SW * CU_SC), h: 24, cls: 'ag3-chrome hidden' }) +
      I('ag3-cu-scr', CU_SX, CU_SY, '<div class="ag3-ptitle">ShopCo Admin · Refunds</div>', { w: Math.round(CU_SW * CU_SC), h: Math.round(CU_SH * CU_SC), cls: 'ag3-scr hidden' }) +
      cuUi('ag3-cu-search', 'search', '<span id="ag3-cu-q" class="ag3-ph">search orders</span>', 'ag3-inp hidden') +
      cuUi('ag3-cu-row', 'row', '<span>#1042 · TrailLite backpack · $25.00</span>', 'ag3-orow hidden') +
      cuUi('ag3-cu-rbtn', 'refund', 'Refund', 'ag3-btn hidden') +
      cuUi('ag3-cu-panel', 'panel', '<b>Refund #1042</b>', 'ag3-panel hidden') +
      cuUi('ag3-cu-amt', 'amount', '<span class="ag3-ph">$&nbsp;</span><span id="ag3-cu-a"></span>', 'ag3-inp hidden') +
      cuUi('ag3-cu-ibtn', 'issue', 'Issue refund', 'ag3-btn red hidden') +
      cuUi('ag3-cu-toast', 'toast', '✓ Refund issued', 'ag3-toast hidden') +
      I('ag3-cu-ax', CU_SX, CU_SY + Math.round(CU_SH * CU_SC) + 6, '(0, 0) は左上隅 · 画面 ' + CU_SW + ' × ' + CU_SH + ' px',
        { w: Math.round(CU_SW * CU_SC), cls: 'ag3-stat hidden' }) +
      I('ag3-cu-xh', 0, 0, '', { w: 24, h: 24, cls: 'ag3-xh hidden' }) +
      I('ag3-cu-xl', 0, 0, '', { w: 92, cls: 'ag3-xl hidden' }) +
      I('ag3-cu-dlg', 92, 96, '<div class="hd">⚠ リスクのある操作: お金が動く</div>' +
        '<div class="ag3-ln">エージェントが注文 #1042 の <b>Issue refund</b>（<b>$25.00</b>）をクリックしようとしています。</div>' +
        '<div class="ag3-dbtn"><span>拒否</span><span class="ag3-yes" id="ag3-cu-yes">許可</span></div>',
        { w: 320, cls: 'card amber ag3-card ag3-dlg hidden' }) +
      CU_NODE.map(function (t, k) { return I('ag3-cu-n' + k, CU_NP[k][0], CU_NP[k][1], t, { w: 125, h: 38, cls: 'ag3-node gray hidden' }); }).join('') +
      I('ag3-cu-log', 504, 172, '<div class="hd">操作ログ · <span id="ag3-cu-turn">turn 0</span></div>' +
        CU_ACT.map(function (x, i) { return '<div class="ag3-lr hidden" id="ag3-cu-l' + i + '"><b>' + (i + 1) + '</b> ' + cuAct(i) + '</div>'; }).join(''),
        { w: 263, h: 190, cls: 'card blue ag3-card hidden' }) +
      I('ag3-cu-cmp', 504, 172, '<div class="hd">同じ作業、2 つの方法</div>' +
        '<div class="ag3-kv ag3-ln"><span>Computer Use</span><b>' + CU_TURNS + ' 枚 · ' + CU_TIME + ' s · ' + kt(CU_TOK) + '</b></div>' +
        '<div class="ag3-kv">' + bar('ag3-cu-b0') + '</div>' +
        '<div class="ag3-kv ag3-ln"><span>API ツール</span><b>1 回の呼び出し · ' + CU_API_S + ' s · ' + kt(CU_API_TOK) + '</b></div>' +
        '<div class="ag3-kv">' + bar('ag3-cu-b1') + '</div>' +
        '<div class="ag3-fact">• ボタンの位置が変わると誤クリックになる</div>' +
        '<div class="ag3-fact">• ページ上のテキストがモデルをだますことがある</div>',
        { w: 263, h: 190, cls: 'card purple ag3-card hidden' }) +
      moral('ag3-cu-moral', 398, 'API があれば API を使い、画面操作はやむを得ないときだけ — 危険なクリックは確認する'),
    steps: [
      { line: [7, 10], say: 'この管理画面には API がないため、エージェントは人と同じように画面を使います。ターン 1: <b>スクリーンショット</b>を撮ります。', run: function (a) {
        a.show('ag3-cu-goal ag3-cu-bar ag3-cu-scr ag3-cu-search ag3-cu-ax ag3-cu-log');
        a.show(cuNodes); a.draw(ids('ag3-cu-e', 4));
        cuNode(a, 0); cuTurn(a, 1); a.hide(cuLog);
        cuShot(a);
      }, wait: 2800 },
      { line: [11, 4, 5], say: 'モデルは画像を見て<b>判断</b>します: ピクセル <b>(' + cuC('search').join(', ') + ')</b> の検索ボックスをクリック。x は右へ、y は下へ増えます。', run: function (a) {
        cuNode(a, 1); cuTurn(a, 1);
        cuAim(a, 'search');
      }, wait: 3000 },
      { line: [16, 17], say: 'ハーネスがその座標を<b>クリック</b>します。ボックスにフォーカスが入ります。', run: function (a) {
        cuNode(a, 2);
        a.add('ag3-cu-search', 'ag3-focus');
        a.flash('ag3-cu-xh', 'pulse');
      }, wait: 2600 },
      { line: [20, 10, 11, 19], say: 'ターン 2: <b>新しいスクリーンショット</b>でフォーカスを確認し、モデルが <b>1042</b> と Enter を入力します。注文が表示されます。', run: function (a) {
        cuNode(a, 3); cuTurn(a, 2); cuShot(a);
        a.hide('ag3-cu-xh ag3-cu-xl');
        a.rm('ag3-cu-q', 'ag3-ph'); a.set('ag3-cu-q', '1042');
        a.later(500, function () { a.show('ag3-cu-row ag3-cu-rbtn'); });
      }, wait: 2800 },
      { line: [10, 11, 17], say: 'ターン 3: 新しい画像で <b>Refund</b> ボタンを見つけ、<b>(' + cuC('refund').join(', ') + ')</b> をクリックします。フォームが開きます。', run: function (a) {
        cuNode(a, 2); cuTurn(a, 3); cuShot(a);
        a.rm('ag3-cu-search', 'ag3-focus');
        cuAim(a, 'refund');
        a.later(500, function () { a.show('ag3-cu-panel ag3-cu-amt ag3-cu-ibtn'); a.add('ag3-cu-amt', 'ag3-focus'); });
      }, wait: 2800 },
      { line: [10, 11, 19], say: 'ターン 4: 金額 <b>25.00</b> を入力します。毎ターン、スクリーンショット全体とモデル呼び出しが 1 回ずつ必要です。', run: function (a) {
        cuNode(a, 2); cuTurn(a, 4); cuShot(a);
        a.hide('ag3-cu-xh ag3-cu-xl');
        a.set('ag3-cu-a', '25.00');
      }, wait: 2600 },
      { line: [14], say: 'ターン 5: 次のクリックで<b>お金が動きます</b>。危険な操作は、人が確認するまで<b>一時停止</b>されます。', run: function (a) {
        cuNode(a, 1); cuTurn(a, 5); cuShot(a);
        a.rm('ag3-cu-amt', 'ag3-focus');
        cuAim(a, 'issue');
        a.show('ag3-cu-dlg');
      }, wait: 3200 },
      { line: [16, 17, 12, 13], say: 'ユーザーが<b>許可</b>をクリックし、エージェントがボタンをクリックすると、ターン 6 のスクリーンショットに<b>「Refund issued」</b>が表示されます。モデルは完了と判断します。', run: function (a) {
        a.add('ag3-cu-yes', 'ag3-on');
        a.later(500, function () {
          a.hide('ag3-cu-dlg ag3-cu-xh ag3-cu-xl');
          a.show('ag3-cu-toast');
          cuNode(a, 0); cuTurn(a, CU_TURNS); cuShot(a);
        });
      }, wait: 3200 },
      { line: 22, say: '比較: ' + CU_TURNS + ' ターン × ' + CU_SEC + ' s = <b>' + CU_TIME + ' s</b>、スクリーンショットで約' + kt(CU_TOK) + ' トークン。対して API 呼び出しなら 1 回で <b>' +
        CU_API_S + ' s</b> です。画面操作はミスも起きやすくなります。', run: function (a) {
        cuNode(a, -1);
        a.hide('ag3-cu-log'); a.show('ag3-cu-cmp');
        a.css('ag3-cu-b0', 'width', '100%');
        a.css('ag3-cu-b1', 'width', pct(CU_API_TOK / CU_TOK));
      }, wait: 3400 },
      { line: [10, 11, 14, 17], say: '見る、判断する、操作する、また見る — 危険なことの前には確認する。', run: function (a) {
        a.show('ag3-cu-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'multi-agent': {
      facts: [
        ['オーケストレーター', '計画を立て、サブタスクを割り振り、結果を統合する。細かい作業を自分で行うことはほとんどない'],
        ['ワーカー', '専門のエージェント。それぞれが独自のプロンプト、ツール、そして自分のサブタスクだけを持つまっさらなコンテキストを持つ'],
        ['速度', '独立したワーカーは並列に動くため、待ち時間は全員の合計ではなく、最も遅いワーカーの分になる'],
        ['コスト', '各エージェントが自分の指示とツールを読み直すため、チームは 1 つのエージェントの数倍のトークンを使うことが多い']
      ],
      pitfalls: [
        '互いに依存する作業を分割すること。ワーカーが推測で動いたり、作業が重複したり、互いに矛盾したりします。',
        '曖昧なサブタスク。ワーカーはオーケストレーターに意図を聞き返せないため、目的、形式、制約を渡します。',
        '短い要約ではなくやり取りの全記録を返すこと。オーケストレーターのコンテキストがあふれます。',
        'とりあえずエージェントを増やすこと。まず 1 つのエージェントで始め、遅すぎるときやコンテキストが埋まりすぎるときだけ分割します。'
      ],
      uses: [
        '多くの情報源や企業を同時に調査し、1 つのレポートにまとめる。',
        'セキュリティ、テスト、スタイルをそれぞれ別のワーカーが確認するコードレビュー。',
        '大規模な移行。フォルダーやサービスごとに 1 つのワーカーを割り当て、オーケストレーターが進捗を追跡する。'
      ],
      interview: [
        { q: 'マルチエージェントシステムが追加コストに見合うのはどんなときですか？', a: 'タスクを単独で実行できる部分に分けられるとき、1 つのコンテキストではあふれてしまうとき、またはトークンより速さが重要なときです。短いタスクや密接につながったタスクでは、単一のエージェントの方が安く、信頼性も高くなります。' },
        { q: 'ワーカーが作業の全体ではなく要約を返すべきなのはなぜですか？', a: 'オーケストレーターに必要なのは調査結果だけです。全記録はコンテキストを埋め、コストを上げ、重要な事実を埋もれさせます。' },
        { q: 'ワーカーの作業の重複をどう防ぎますか？', a: '各ワーカーに重ならない明確な範囲と出力形式を与え、統合時にオーケストレーターが網羅性を確認します。' }
      ]
    },

    'reflection': {
      facts: [
        ['パターン', '生成 → 批評 → 修正。評価者・最適化者ループ（evaluator–optimizer loop）とも呼ばれる'],
        ['ルーブリック', '明確で確認可能な基準があれば、批評役は具体的に採点できる。「もっと良くして」ではそうはいかない'],
        ['停止ルール', 'スコアが基準を超えた時点、<b>または</b>決まったラウンド数に達した時点の、早い方で止める'],
        ['コスト', '1 ラウンドごとに少なくとも 2 回のモデル呼び出し（批評 1 回と修正 1 回）が増える']
      ],
      pitfalls: [
        'ルーブリックのない批評役はほとんど何でも褒めるため、スコアがほとんど動きません。',
        'ラウンドの上限がないこと。ループが延々と続いたり、2 つのバージョンの間を行き来したりします。',
        '長さ、形式、有効な JSON の形など、コードで正確に確認できることをモデルに確認させること。',
        '「悪い」としか言わないフィードバック。修正する側は何を変えるべきかを知る必要があります。'
      ],
      uses: [
        '執筆と編集。スタイルガイドを満たす必要がある商品コピー、メール、要約。',
        'コード生成。書いて、テストを実行し、失敗を読み、修正する。',
        'スキーマや用語集と照合する翻訳やデータ抽出。'
      ],
      interview: [
        { q: 'そもそもモデルが自分の回答を改善できるのはなぜですか？', a: '確認は書くことより簡単な場合が多いからです。明示的な基準を持つ独立した批評ステップにより、モデルは書いている間に見落とした具体的な欠陥を探すようになります。' },
        { q: 'ループを止めるタイミングはどう決めますか？', a: 'ルーブリックのスコアの合格ラインと最大ラウンド数を使い、スコアが改善しなくなったら早めに止めます。' },
        { q: '批評役は生成側と同じモデルにすべきですか？', a: '別のプロンプトを使えば同じモデルでも構いません。別のモデルやテスト結果などの実際のシグナルを使うと、共通の盲点を減らせます。' }
      ]
    },

    'context-engineering': {
      facts: [
        ['コンテキストウィンドウ', 'モデルが 1 回の呼び出しで読めるトークンの最大数。プロンプト、ツール、履歴、出力をすべて含む'],
        ['スクラッチパッド', 'コンテキストの外のファイルに保存し、必要なときだけ読み戻すメモ'],
        ['圧縮（コンパクション）', 'コンテキストが予算を超えたら、古いツール出力やターンを短い要約に置き換える'],
        ['サブエージェント', 'まっさらなコンテキストを持つヘルパーが大量の読み込みを行い、短い回答だけを返す']
      ],
      pitfalls: [
        'ウィンドウが満杯になるまで待つこと。上限よりかなり低い予算を設定し、早めに圧縮します。',
        'ファイル名、ID、エラーメッセージなどの重要な事実が抜け落ちた要約。まずそれらをメモに保存します。',
        '関数 1 つや検索結果 1 件で足りるのに、ファイルやログ全体をコンテキストに流し込むこと。',
        '非常に長いコンテキストは上限未満でもうまく働きません。途中にある事実ほど見落とされやすくなります。'
      ],
      uses: [
        '何時間にもわたって多数のファイルを扱うコーディングエージェント。',
        'レポートを書く前に何十ページも読むリサーチエージェント。',
        '長く多段階の調査を行うサポート・運用エージェント。'
      ],
      interview: [
        { q: 'エージェントのコンテキストがあふれるとどうなりますか？', a: '呼び出しが失敗するか、最も古いメッセージが切り捨てられます。いずれにしてもエージェントは必要な事実を失い、品質が下がります。' },
        { q: '圧縮とサブエージェントは、それぞれどんなときに使いますか？', a: '古い履歴の詳細がもう不要なときは圧縮します。あるサブタスクで大量の読み込みが必要なのに、結果は短くてよいときはサブエージェントを使います。' },
        { q: '圧縮できるのに、なぜメモファイルを残すのですか？', a: '要約では細部が失われるからです。メモはパスや ID などの正確な事実をディスク上に安全に保ち、何度圧縮しても残ります。' }
      ]
    },

    'computer-use': {
      facts: [
        ['ループ', 'スクリーンショット → モデルが判断 → ピクセル座標でクリックまたは入力 → 新しいスクリーンショット'],
        ['座標', '左上隅 (0, 0) からのピクセル位置。x は右へ、y は下へ増える'],
        ['コスト', '毎ターン画像全体をモデルに送るため、各ステップが遅く、トークンも多く消費する'],
        ['安全の欲求', '購入、支払い、削除、他者へのメッセージの前には一時停止し、人の確認を待つ']
      ],
      pitfalls: [
        'API やコマンドラインツールがあるのに画面操作を使うこと。遅く、壊れやすくなります。',
        'ページが変化したりスクロールしたりした後に、古いスクリーンショットを基にクリックすること。',
        'Web ページに表示されたテキストを信用すること。エージェントをだます指示が含まれている場合があります（プロンプトインジェクション）。',
        '権限を制限したサンドボックスではなく、フルアクセスの本番アカウントでエージェントを動かすこと。'
      ],
      uses: [
        'API のない古いデスクトップアプリや Web アプリ。',
        'ユーザーと同じ操作で Web アプリをテストする。',
        'フォームへの入力や、連携していないアプリ間でのデータの移動。'
      ],
      interview: [
        { q: 'コンピューター操作がツール呼び出しより遅いのはなぜですか？', a: '各ステップでスクリーンショット、画像に対するモデル呼び出し、操作が必要で、さらに結果を確認するためのスクリーンショットも必要だからです。API なら 1 回の呼び出しで済みます。' },
        { q: 'コンピューター操作エージェントをより安全にするにはどうしますか？', a: 'サンドボックスや VM で実行し、使えるアカウントやサイトを制限し、ステップ数に上限を設け、すべての操作をログに残し、危険な操作には確認を必須にします。' },
        { q: '操作のたびに新しいスクリーンショットを撮るのはなぜですか？', a: '操作が失敗したり、ページが変わったりすることがあるからです。新しいスクリーンショットは、実際に何が起きたかをエージェントが確認できる唯一の手段です。' }
      ]
    }
  });
})();
