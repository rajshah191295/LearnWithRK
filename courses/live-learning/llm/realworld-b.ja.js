/* LLM track — real-world lessons B: cost & latency, RAG system design (CSS: realworld-b.css, rb-*)
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (and checked against the caption text),
 * and every step sets its end state explicitly so fast-forward (a.instant) lands on the same picture. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var commas = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var check = function (got, want, what) { if (got !== want) throw new Error('realworld-b: ' + what + ' = ' + got + ', expected ' + want); };

  var S = [];

  /* ======================= 1. Cost & latency ======================= */
  /* prices in units of 1e-8 $ per token  (= $ per 1M tokens × 100) — example numbers only */
  var CL_P = { large: { inp: 200, cached: 20, out: 1000 }, small: { inp: 20, cached: 2, out: 100 } };
  /* speeds in microseconds: base overhead, per fresh input token (prefill), per output token */
  var CL_V = { large: { base: 200000, pre: 150, tpot: 20000 }, small: { base: 100000, pre: 50, tpot: 8000 } };
  var CL_IN = 4000, CL_FIX = 3500, CL_OUT = 300, CL_EASY = 7;      /* 7 of 10 requests are easy */
  var clCost = function (m, cached) { var p = CL_P[m]; return (CL_IN - cached) * p.inp + cached * p.cached + CL_OUT * p.out; };
  var clLat = function (m, cached) {
    var v = CL_V[m], ttft = v.base + (CL_IN - cached) * v.pre;
    return { ttft: ttft, total: ttft + CL_OUT * v.tpot };
  };
  var CL = (function () {
    var base = clCost('large', 0), cache = clCost('large', CL_FIX), small = clCost('small', CL_FIX);
    var route = (CL_EASY * small + (10 - CL_EASY) * cache) / 10;
    var l0 = clLat('large', 0), l1 = clLat('large', CL_FIX), ls = clLat('small', CL_FIX);
    var l2 = {
      ttft: (CL_EASY * ls.ttft + (10 - CL_EASY) * l1.ttft) / 10,
      total: (CL_EASY * ls.total + (10 - CL_EASY) * l1.total) / 10
    };
    return { base: base, cache: cache, small: small, route: route, batch: route / 2, l0: l0, l1: l1, l2: l2 };
  })();
  var usd4 = function (u) { return '$' + (u / 1e8).toFixed(4); };                 /* per request */
  var per100k = function (u) { return '$' + commas(Math.round(u / 1000)); };      /* × 100,000 requests */
  var sec = function (us) { return (Math.round(us / 10000) / 100).toFixed(2) + ' s'; };
  var px = function (us) { return (us / 10000).toFixed(1) + 'px'; };                /* 100 px per second */
  check(usd4(CL.base), '$0.0110', 'baseline cost');
  check(per100k(CL.base), '$1,100', 'baseline per 100k');
  check(usd4(CL.cache), '$0.0047', 'cached cost');
  check(per100k(CL.cache), '$470', 'cached per 100k');
  check(usd4(CL.small), '$0.0005', 'small cost');
  check(usd4(CL.route), '$0.0017', 'routed cost');
  check(per100k(CL.route), '$174', 'routed per 100k');
  check(per100k(CL.batch), '$87', 'batch per 100k');
  check(sec(CL.l0.ttft) + ' ' + sec(CL.l0.total), '0.80 s 6.80 s', 'baseline latency');
  check(sec(CL.l1.ttft) + ' ' + sec(CL.l1.total), '0.28 s 6.28 s', 'cached latency');
  check(sec(CL.l2.ttft) + ' ' + sec(CL.l2.total), '0.17 s 3.65 s', 'routed latency');
  check(Math.round(100 * (1 - CL.route / CL.base)), 84, 'saving');

  var clTl = function (a, l, note) {
    a.css('cl-tf', 'width', px(l.ttft));
    a.css('cl-tg', 'width', px(l.total - l.ttft));
    a.text('cl-tlv', note);
  };
  var clRow = function (a, k, c, w) {
    a.show('cl-r' + k);
    a.set('cl-r' + k + 'c', usd4(c)); a.set('cl-r' + k + 'd', per100k(c)); a.set('cl-r' + k + 'w', w);
  };
  var clField = function (k, label) { return '<div class="field"><i id="cl-f' + k + 'i">' + label + '</i><b id="cl-f' + k + '">–</b></div>'; };
  var CL_ROWS = [
    ['ベースライン · large モデル', 'gray'],
    ['+ プロンプトキャッシュ', 'purple'],
    ['+ ルーティング（簡単 → small）', 'blue'],
    ['+ ストリーミング', 'green']
  ];
  var tw = function (n) { return (100 * n / (CL_IN + CL_OUT)).toFixed(1) + '%'; };

  S.push({
    level: 'pro', id: 'cost-latency', title: 'コストとレイテンシ', pillar: '本番運用', file: 'costs.py',
    tag: 'すべてのリクエストは<b>トークン単位</b>で課金され、<b>トークン単位</b>で待たされます。だからこそ、キャッシュ、ルーティング、ストリーミングが大きなレバーになります。',
    code: [
      '# Example prices, $ per 1M tokens (made-up numbers)',
      'PRICE = {"large": {"in": 2.00, "cached": 0.20, "out": 10.00},',
      '         "small": {"in": 0.20, "cached": 0.02, "out": 1.00}}',
      'SPEED = {"large": {"base": 0.20, "prefill": 0.00015, "tpot": 0.020},',
      '         "small": {"base": 0.10, "prefill": 0.00005, "tpot": 0.008}}',
      '',
      'def cost(m, n_in, n_out, cached=0):',
      '    p = PRICE[m]',
      '    return ((n_in - cached) * p["in"] + cached * p["cached"]',
      '            + n_out * p["out"]) / 1_000_000',
      '',
      'def latency(m, n_in, n_out, cached=0):',
      '    s = SPEED[m]',
      '    ttft = s["base"] + (n_in - cached) * s["prefill"]',
      '    return ttft, ttft + n_out * s["tpot"]',
      '',
      '# one request: 4,000 tokens in (3,500 fixed prefix), 300 out',
      'cost("large", 4000, 300)               # $0.0110',
      'latency("large", 4000, 300)            # (0.80, 6.80) s',
      '',
      '# lever 1: prompt caching of the fixed prefix',
      'cost("large", 4000, 300, cached=3500)  # $0.0047',
      '',
      '# lever 2: route easy requests (70%) to the small model',
      'model = "small" if is_easy(req) else "large"',
      '',
      '# lever 3: stream to people, batch offline work',
      'for tok in llm(prompt, model=model, stream=True):',
      '    show(tok)                  # first word after ttft',
      'batch_submit(nightly_jobs)     # example: 50% off, done in hours'
    ].join('\n'),
    html: svg() +
      I('cl-req', 20, 12, '<div class="hd">1 リクエスト · 4,300 トークン</div>' +
        '<div class="rb-tbar"><i id="cl-sp" class="rb-seg purple" style="width:' + tw(CL_FIX) + '"></i>' +
        '<i class="rb-seg blue" style="width:' + tw(CL_IN - CL_FIX) + '"></i>' +
        '<i class="rb-seg green" style="width:' + tw(CL_OUT) + '"></i></div>' +
        '<div class="field purple"><i><span class="rb-dot"></span><span id="cl-pl">固定プレフィックス（入力）</span></i><b>3,500</b></div>' +
        '<div class="field blue"><i><span class="rb-dot"></span>質問（入力）</i><b>500</b></div>' +
        '<div class="field green"><i><span class="rb-dot"></span>回答（出力）</i><b>300</b></div>', { w: 248, cls: 'card gray rb-cmp hidden' }) +
      I('cl-price', 282, 12, '<div class="hd">100 万トークンあたりの価格例（$）</div>' +
        '<div class="rb-pt"><span></span><i>input</i><i>cached</i><i>output</i>' +
        '<b>large</b><span>2.00</span><span>0.20</span><span>10.00</span>' +
        '<b>small</b><span>0.20</span><span>0.02</span><span>1.00</span></div>' +
        '<div class="rb-note">このレッスン用の架空の数値で、実際の価格ではありません。</div>', { w: 238, cls: 'card amber rb-cmp hidden' }) +
      I('cl-cost', 532, 36, '<div class="hd">コスト = トークン数 × 単価</div>' +
        clField(0, '入力 4,000 × 2.00') + clField(1, 'キャッシュ 0 × 0.20') + clField(2, '出力 300 × 10.00') +
        clField(3, 'total per request'), { w: 248, cls: 'card blue rb-cmp hidden' }) +
      I('cl-tlh', 20, 172, '<b>レイテンシ</b> = 最初のトークンまでの時間（TTFT）+ 出力トークン数 × トークンあたりの時間', { cls: 'label hidden' }) +
      I('cl-tl', 20, 194, '<i id="cl-tf" class="rb-tf"></i><i id="cl-tg" class="rb-tg"></i>', { w: 760, h: 20, cls: 'rb-track hidden' }) +
      I('cl-tlv', 20, 220, '&nbsp;', { w: 760, cls: 'rb-tlv hidden' }) +
      I('cl-th', 20, 246, '<span>構成</span><span>1 リクエストあたり</span><span>10 万件あたり</span><span>待ち時間</span>', { w: 530, h: 22, cls: 'rb-row rb-h hidden' }) +
      CL_ROWS.map(function (r, k) {
        return I('cl-r' + k, 20, 272 + k * 29, '<span>' + r[0] + '</span><b id="cl-r' + k + 'c">–</b><b id="cl-r' + k + 'd">–</b><b id="cl-r' + k + 'w">–</b>',
          { w: 530, h: 25, cls: 'rb-row ' + r[1] + ' hidden' });
      }).join('') +
      I('cl-route', 566, 246, '<div class="hd">ルーター · 10 リクエスト</div>' +
        '<div class="field"><i>簡単な 7 件 → small</i><b>' + usd4(CL.small) + '</b></div>' +
        '<div class="field"><i>難しい 3 件 → large</i><b>' + usd4(CL.cache) + '</b></div>' +
        '<div class="field"><i>average</i><b>' + usd4(CL.route) + '</b></div>', { w: 214, cls: 'card blue rb-cmp hidden' }) +
      I('cl-batch', 566, 246, '<div class="hd">オフラインジョブ → バッチ</div>' +
        '<div class="field"><i>割引（例）</i><b>50%</b></div>' +
        '<div class="field"><i>10 万件あたり</i><b>$174 → $87</b></div>' +
        '<div class="rb-note">誰も待っていないので、結果が出るまで数時間かかってもかまいません。</div>', { w: 214, cls: 'card amber rb-cmp hidden' }) +
      moral('cl-moral', 398, 'トークンを減らし、固定部分はキャッシュし、簡単な処理は振り分け、残りはストリーミング'),
    steps: [
      { line: 16, say: 'サポートボットへの 1 リクエスト：<b>3,500 トークンの固定プレフィックス</b>（システムプロンプト + ポリシー）、500 トークンの質問、300 トークンの回答。', run: function (a) {
        a.show('cl-req');
      }, wait: 2800 },
      { line: [0, 1, 2], say: 'プロバイダーは 100 万トークン単位で課金し、<b>出力は入力より高価</b>です。これらの価格はあくまで例です。', run: function (a) {
        a.show('cl-price');
      }, wait: 2600 },
      { line: [6, 7, 8, 9, 17], say: 'コスト = 4,000 × $2 + 300 × $10（100 万トークンあたりの単価）：1 リクエストあたり <b>$0.0110</b>、10 万リクエストあたり <b>$1,100</b> です。', run: function (a) {
        a.show('cl-cost');
        a.send('cl-price', 'cl-cost', '$ / 1M');
        a.later(500, function () {
          a.set('cl-f0', usd4(4000 * CL_P.large.inp)); a.set('cl-f1', usd4(0)); a.set('cl-f2', usd4(CL_OUT * CL_P.large.out));
        });
        a.later(1000, function () { a.set('cl-f3', usd4(CL.base)); });
      }, wait: 3000 },
      { line: [3, 11, 12, 13, 14, 18], say: 'レイテンシ = 最初のトークンまで <b>0.80 s</b>、その後 300 トークン × 20 ms = 6.00 s。ユーザーは <b>6.80 s</b> 待ちます。', run: function (a) {
        a.show('cl-tlh cl-tl cl-tlv cl-th');
        clTl(a, CL.l0, 'TTFT <b>0.80 s</b> + 300 × 20 ms = 6.00 s → 合計 <b>6.80 s</b>');
        a.later(600, function () { clRow(a, 0, CL.base, '6.80 s'); });
      }, wait: 3000 },
      { line: [20, 21, 13], say: '<b>レバー 1 · プロンプトキャッシュ：</b>固定の 3,500 トークンは 10 分の 1 の価格でキャッシュから読み込まれます。コストは <b>$0.0047</b> に、TTFT は 0.28 s に下がります。', run: function (a) {
        a.add('cl-sp', 'rb-cached'); a.text('cl-pl', 'プレフィックス（キャッシュ済み）');
        a.text('cl-f0i', '入力 500 × 2.00'); a.text('cl-f1i', 'キャッシュ 3,500 × 0.20');
        a.set('cl-f0', usd4(500 * CL_P.large.inp)); a.set('cl-f1', usd4(CL_FIX * CL_P.large.cached));
        a.set('cl-f3', usd4(CL.cache));
        clTl(a, CL.l1, 'TTFT <b>0.28 s</b> + 300 × 20 ms = 6.00 s → 合計 <b>6.28 s</b>');
        clRow(a, 1, CL.cache, '6.28 s');
      }, wait: 3400 },
      { line: [23, 24], say: '<b>レバー 2 · ルーティング：</b>10 件中 7 件は簡単なリクエストなので、小さいモデルに送ります。平均コストは <b>$0.0017</b> に、平均待ち時間は 3.65 s に下がります。', run: function (a) {
        a.show('cl-route');
        a.send('cl-r1', 'cl-route', '10 件');
        clTl(a, CL.l2, '平均：TTFT <b>0.17 s</b> + 生成 3.48 s → 合計 <b>3.65 s</b>');
        a.later(600, function () { clRow(a, 2, CL.route, '3.65 s'); });
      }, wait: 3400 },
      { line: [26, 27, 28], say: '<b>レバー 3 · ストリーミング：</b>合計時間は同じですが、<b>0.17 s</b> 後に言葉が表示され始めるので、体感の待ち時間はほぼなくなります。', run: function (a) {
        a.add('cl-tg', 'rb-stream');
        clTl(a, CL.l2, '<b>0.17 s</b> 後に最初の単語、その後はユーザーが読んでいる間に回答が届き続ける');
        clRow(a, 3, CL.route, '最初の単語まで 0.17 s');
      }, wait: 3200 },
      { line: 29, say: '夜間レポートのように誰も待っていない処理は、<b>バッチ</b>キューに回します。例として 50% 割引なら、10 万件あたり $174 が <b>$87</b> になります。', run: function (a) {
        a.hide('cl-route'); a.show('cl-batch');
      }, wait: 3000 },
      { line: [17, 21, 24, 27], say: '合計すると、10 万リクエストあたり <b>$1,100 → $174</b>（−84%）となり、最初の単語は 6.80 s ではなく 0.17 s で届きます。', run: function (a) {
        a.hide('cl-route'); a.show('cl-batch');
        a.add('cl-r3', 'glow');
        a.show('cl-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. RAG system design ======================= */
  var RS_DOCS = 1200, RS_AVG = 3000, RS_SIZE = 500, RS_OVER = 50, RS_DIM = 768, RS_K = 20, RS_KEEP = 3;
  var RS_PER = Math.ceil((RS_AVG - RS_OVER) / (RS_SIZE - RS_OVER));          /* 7 chunks per doc */
  var RS_N = RS_DOCS * RS_PER;                                               /* 8,400 */
  var RS_MB = (RS_N * RS_DIM * 4 / 1e6).toFixed(1) + ' MB';                  /* float32 */
  var RS_SYS = 200, RS_QT = 10;
  var RS_TOK = RS_SYS + RS_KEEP * RS_SIZE + RS_QT, RS_TOKALL = RS_SYS + RS_K * RS_SIZE + RS_QT;
  check(RS_PER, 7, 'chunks per doc'); check(RS_N, 8400, 'chunks'); check(RS_MB, '25.8 MB', 'index size');
  check(RS_TOK, 1710, 'prompt tokens'); check(RS_TOKALL, 10210, 'prompt tokens, all 20');
  /* top-5 (of k = 20) vector hits for the question: [id, text, source, cosine, rerank score] */
  var RS_C = [
    ['c212', '休暇：年 20 日', 'p.12', 0.82, 0.41],
    ['c874', '未使用の休暇は 5 日まで繰り越し可', 'p.15', 0.79, 0.93],
    ['c090', '病気休暇は別枠', 'p.13', 0.77, 0.22],
    ['c455', '5 日を超える分は 3 月 31 日に失効', 'p.16', 0.74, 0.88],
    ['c601', 'ホリデーパーティーは 12 月', 'news', 0.71, 0.05]
  ];
  var RS_ORDER = range(RS_C.length).sort(function (i, j) { return RS_C[j][4] - RS_C[i][4]; });   /* by rerank */
  var RS_TOP = RS_ORDER.slice(0, RS_KEEP);
  check(RS_TOP.join(','), '1,3,0', 'rerank top-3');
  var RS_EV = { n: 50, wide: 47, vec3: 38, rr3: 45 };
  var pct = function (n) { return Math.round(100 * n / RS_EV.n) + '%'; };
  check(pct(RS_EV.wide) + pct(RS_EV.vec3) + pct(RS_EV.rr3), '94%76%90%', 'hit rates');
  var RS_ROWY = function (r) { return 262 + r * 24; };
  var rsRows = ids('rs-c', RS_C.length);
  var RS_STG = [  /* online lane: id, title, detail */
    ['rs-b0', 'question', 'user asks'],
    ['rs-b1', 'retrieve', 'k = 20'],
    ['rs-b2', 'rerank', '3 件を残す'],
    ['rs-b3', 'prompt', '+ 出典'],
    ['rs-b4', 'LLM', 'generate'],
    ['rs-b5', 'answer', '+ 引用']
  ];
  var rsBox = function (id, x, y, w, title, small, tn) {
    return I(id, x, y, '<b>' + title + '</b><small>' + small + '</small>', { w: w, h: 56, cls: 'rb-box ' + tn + ' hidden' });
  };
  var rsEval = function (id, label, n, tn) {
    return '<div class="rb-hrow ' + tn + '"><span>' + label + '</span><span class="rb-hbar"><i id="' + id + '"></i></span><b>' + n + ' / ' + RS_EV.n + ' · ' + pct(n) + '</b></div>';
  };
  /* reranked state: rows re-ordered by rerank score, top 3 green, others dimmed */
  var rsReranked = function (a) {
    RS_ORDER.forEach(function (i, r) {
      a.move('rs-c' + i, 368, RS_ROWY(r));
      a.set('rs-c' + i + 'r', RS_C[i][4].toFixed(2));
      if (r < RS_KEEP) { a.rm('rs-c' + i, 'dim'); tone(a, 'rs-c' + i, 'green'); } else { a.add('rs-c' + i, 'dim'); tone(a, 'rs-c' + i, 'gray'); }
      a.set('rs-c' + i + 'n', '#' + (r + 1));
    });
  };
  var RS_W = 'M 178 62 L 218 62|M 372 62 L 412 62|M 566 62 L 606 62|M 690 92 L 690 112 L 203 112 L 203 146|' +
    'M 130 178 L 148 178|M 256 178 L 274 178|M 382 178 L 400 178|M 508 178 L 526 178|M 634 178 L 652 178';

  S.push({
    level: 'pro', id: 'rag-system', title: 'RAG システム設計（エンドツーエンド）', pillar: '本番運用', file: 'rag_system.py',
    tag: '本番の RAG システムは、2 つのパイプライン（<b>オフラインで取り込み、オンラインで回答</b>）と、どこを直すべきかを教えてくれる評価ループで構成されます。',
    code: [
      '# --- offline: ingest (re-run when documents change) ---',
      'docs = load_docs("handbook/")                  # 1,200 docs',
      'chunks = [c for d in docs                      # ~3,000 tokens each',
      '          for c in split(d, size=500, overlap=50)]',
      'vecs = embed([c.text for c in chunks])         # 8,400 x 768',
      'index = VectorIndex(dim=768)',
      'index.add(vecs, meta=[(c.id, c.src, c.page) for c in chunks])',
      '',
      '# --- online: every question ---',
      'def retrieve(question, k=20, keep=3):',
      '    hits = index.search(embed(question), k=k)  # fast, rough',
      '    return rerank(question, hits)[:keep]       # slow, precise',
      '',
      'def answer(question):',
      '    hits = retrieve(question)',
      '    sources = "\\n".join(f"[{i+1}] {h.text} ({h.src} p.{h.page})"',
      '                        for i, h in enumerate(hits))',
      '    prompt = (f"{SYSTEM}\\nAnswer only from the sources and cite "',
      '              f"them like [1].\\n{sources}\\nQ: {question}")',
      '    reply = llm(prompt)',
      '    if not citations_valid(reply, n=len(hits)):   # guardrail',
      '        return "I could not find that in the handbook."',
      '    return reply',
      '',
      '# --- feedback loop: is the right chunk retrieved? ---',
      'def hit_rate(evalset, keep=3):',
      '    found = sum(q.gold in [h.id for h in retrieve(q.text, keep=keep)]',
      '                for q in evalset)',
      '    return found / len(evalset)                # 45 / 50 = 0.90'
    ].join('\n'),
    html: svg(RS_W.split('|').map(function (d, k) { return wire('rs-w' + k, d); }).join('') +
        wire('rs-fb', 'M 269 228 L 269 94', { cls: 'dashed rb-fb' })) +
      I('rs-off', 12, 8, '<span class="region-l">オフライン · 取り込み</span>', { w: 776, h: 94, cls: 'region hidden' }) +
      I('rs-on', 12, 122, '<span class="region-l" style="left:auto;right:13px">オンライン · 質問ごと</span>', { w: 776, h: 94, cls: 'region hidden' }) +
      rsBox('rs-a0', 28, 34, 150, 'documents', '1,200 ファイル', 'gray') +
      rsBox('rs-a1', 222, 34, 150, 'chunk', '500 + 50 オーバーラップ', 'blue') +
      rsBox('rs-a2', 416, 34, 150, 'embed', '768 次元ベクトル', 'purple') +
      rsBox('rs-a3', 610, 34, 160, 'vector index', '8,400 ベクトル', 'purple') +
      RS_STG.map(function (s, k) {
        return rsBox(s[0], 24 + k * 126, 150, 106, s[1], s[2], k === 5 ? 'green' : k === 0 ? 'amber' : k === 4 ? 'purple' : 'blue');
      }).join('') +
      I('rs-st', 12, 228, '<div class="hd">取り込み · 数値</div>' +
        '<div class="field"><i>ドキュメント</i><b id="rs-s0">–</b></div>' +
        '<div class="field"><i>チャンク</i><b id="rs-s1">–</b></div>' +
        '<div class="field"><i>ベクトル</i><b id="rs-s2">–</b></div>' +
        '<div class="field"><i>インデックスサイズ（float32）</i><b id="rs-s3">–</b></div>', { w: 330, cls: 'card blue rb-cmp hidden' }) +
      I('rs-cd', 356, 228, '<div class="hd">Q: 未使用の休暇は繰り越せますか？</div>' +
        '<div class="rb-ch"><span>k = 20 のうち上位 5 件</span><i>コサイン</i><i>リランク</i></div>', { w: 432, h: 160, cls: 'card amber hidden' }) +
      RS_C.map(function (c, k) {
        return I('rs-c' + k, 368, RS_ROWY(k), '<b class="rb-n" id="rs-c' + k + 'n">#' + (k + 1) + '</b><span class="rb-ct">' + c[1] +
          ' <small>' + c[2] + '</small></span><i>' + c[3].toFixed(2) + '</i><b class="rb-rr" id="rs-c' + k + 'r">–</b>',
          { w: 408, h: 22, cls: 'rb-cand gray hidden' });
      }).join('') +
      I('rs-pr', 12, 228, '<div class="hd">プロンプト · 1,710 トークン</div>' +
        '<p class="rb-src rb-sys">SYSTEM: 出典だけに基づいて回答し、[n] で引用する</p>' +
        RS_TOP.map(function (i, n) {
          return '<p class="rb-src">[' + (n + 1) + '] ' + RS_C[i][1] + ' <small>(' + RS_C[i][2] + ')</small></p>';
        }).join('') +
        '<p class="rb-src rb-q">Q: 未使用の休暇は繰り越せますか？</p>' +
        '<div class="rb-note">3 チャンク：1,710 トークン · 全 20 件：10,210</div>', { w: 336, cls: 'card purple hidden' }) +
      I('rs-an', 356, 228, '<div class="hd">引用付きの回答</div>' +
        '<p class="rb-ans">はい。未使用の休暇は 5 日まで翌年に繰り越せます <b>[1]</b>。5 日を超える分は 3 月 31 日に失効します <b>[2]</b>。</p>' +
        '<p class="rb-cite">[1] ハンドブック p.15 · [2] ハンドブック p.16</p>', { w: 432, cls: 'card green hidden' }) +
      I('rs-gd', 356, 350, '✓ ガードレール：すべての [n] が実在する出典を指している', { w: 432, cls: 'chip green rb-chip hidden' }) +
      I('rs-ev', 12, 228, '<div class="hd">評価 · 50 問（正解チャンク既知）</div>' +
        rsEval('rs-h0', 'vector top-20', RS_EV.wide, 'gray') +
        rsEval('rs-h1', 'vector top-3', RS_EV.vec3, 'amber') +
        rsEval('rs-h2', 'rerank top-3', RS_EV.rr3, 'green') +
        '<div class="rb-note">見逃し 5 件：うち 3 件はチャンク分割で表が分断されたもの。チャンク分割を直して再インデックスする。</div>', { w: 330, cls: 'card amber hidden' }) +
      moral('rs-moral', 398, '本番の RAG：丁寧に取り込み、広く検索し、狭くリランクし、引用し、測定する'),
    steps: [
      { line: [0, 1, 2, 3], say: '<b>オフライン</b>：1,200 件のハンドブック文書を読み込み、50 トークンのオーバーラップ付きで 500 トークンのチャンクに分割します（1 文書あたり 7 チャンク）。', run: function (a) {
        a.show('rs-off rs-a0 rs-st');
        a.set('rs-s0', '1,200 × 約 3,000 トークン');
        a.later(500, function () { a.show('rs-a1'); a.draw('rs-w0'); a.send('rs-a0', 'rs-a1', 'split'); });
        a.later(1000, function () { a.set('rs-s1', '1 文書あたり 7 → 8,400'); });
      }, wait: 3000 },
      { line: [4, 5, 6], say: '各チャンクは一度だけ埋め込まれ、出典とページとともに<b>ベクトルインデックス</b>に保存されます。8,400 ベクトルで、約 25.8 MB です。', run: function (a) {
        a.show('rs-a2'); a.draw('rs-w1');
        a.set('rs-s2', '8,400 × 768');
        a.later(500, function () { a.show('rs-a3'); a.draw('rs-w2'); a.send('rs-a2', 'rs-a3', 'vectors'); });
        a.later(1000, function () { a.set('rs-s3', RS_MB); });
      }, wait: 3000 },
      { line: [8, 9, 10, 13, 14], say: '<b>オンライン</b>：質問を埋め込むと、インデックスが最も近い <b>k = 20</b> 個のチャンクを返します。高速ですが、順序は大まかです。', run: function (a) {
        a.show('rs-on rs-b0 rs-b1 rs-cd'); a.draw('rs-w3 rs-w4');
        a.send('rs-b0', 'rs-b1', 'embed(q)');
        a.later(400, function () { a.send('rs-a3', 'rs-b1', 'k = 20'); });
        rsRows.forEach(function (id, k) { a.later(500 + k * 120, function () { a.show(id); }); });
      }, wait: 3200 },
      { line: 11, say: '<b>リランカー</b>は質問と各候補をあわせて読みます。繰り越しに関する 2 つのルールが上位に上がり、上位 3 件が残ります。', run: function (a) {
        a.show('rs-b2'); a.draw('rs-w5');
        a.send('rs-b1', 'rs-b2', '20 件のヒット');
        rsReranked(a);
      }, wait: 3400 },
      { line: [15, 16, 17, 18], say: '3 つのチャンクが番号付きの出典として<b>プロンプト</b>に入ります。全 20 件なら 10,210 トークンのところ、1,710 トークンで済みます。', run: function (a) {
        a.show('rs-b3'); a.draw('rs-w6');
        a.hide('rs-st'); a.show('rs-pr');
        RS_TOP.forEach(function (i, n) { a.send('rs-c' + i, 'rs-pr', '[' + (n + 1) + ']', 'ok'); });
      }, wait: 3200 },
      { line: 19, say: '<b>LLM</b> はそれらの出典だけに基づいて回答し、各主張にその出典を付けます。', run: function (a) {
        a.show('rs-b4 rs-b5'); a.draw('rs-w7 rs-w8');
        a.send('rs-b3', 'rs-b4', 'prompt');
        a.hide(['rs-cd'].concat(rsRows)); a.show('rs-an');
        a.add('rs-b5', 'glow');
      }, wait: 3000 },
      { line: [20, 21, 22], say: '<b>ガードレール</b>は、すべての [n] が実在する出典を指しているかを確認します。そうでなければ、ボットは推測せずに「答えが見つからなかった」と伝えます。', run: function (a) {
        a.rm('rs-b5', 'glow');
        a.show('rs-gd'); a.flash('rs-gd');
      }, wait: 3000 },
      { line: [24, 25, 26, 27, 28], say: '<b>フィードバックループ</b>：50 問のテスト質問で、リランク後は正しいチャンクが上位 3 件に入るのが <b>45 問（90%）</b>で、リランクなしでは 76% です。見逃しから、次に直すべき点がわかります。', run: function (a) {
        a.hide('rs-pr'); a.show('rs-ev');
        [RS_EV.wide, RS_EV.vec3, RS_EV.rr3].forEach(function (n, k) {
          a.later(k * 300, function () { a.css('rs-h' + k, 'width', (100 * n / RS_EV.n) + '%'); });
        });
        a.later(1100, function () { a.draw('rs-fb'); a.add('rs-a1', 'glow'); });
      }, wait: 3800 },
      { line: [0, 8, 24], say: '2 つのパイプラインと 1 つのループ：オフラインでインデックスを作り、オンラインで出典付きで回答し、<b>検索を測定</b>して改善点を把握します。', run: function (a) {
        a.rm('rs-a1', 'glow');
        a.show('rs-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cost-latency': {
      facts: [
        ['コスト', '入力トークン数 × 入力単価 + 出力トークン数 × 出力単価。出力トークンの単価は、通常、入力トークンの数倍です。'],
        ['レイテンシ', '最初のトークンまでの時間（TTFT：待ち行列 + プロンプトの読み込み）+ 出力トークン数 × 出力トークンあたりの時間。長い回答ほど遅くなります。'],
        ['プロンプトキャッシュ', '繰り返し使われるプロンプトの<b>プレフィックス</b>（システムプロンプト、ツール一覧、固定のドキュメント）は、最初の呼び出しの後に保持されます。以降の呼び出しでは割引価格で読み込まれ、再処理は省略されます。プレフィックスが完全に一致する場合のみ対象になります。'],
        ['スループットとレイテンシ', 'サーバーは多数のリクエストをまとめて GPU で処理（バッチ処理）します。これにより 1 秒あたりのリクエスト数が増えてコストが下がりますが、個々のリクエストは少し長く待つことがあります。']
      ],
      pitfalls: [
        '変化するもの（タイムスタンプやユーザー名）をプロンプトの先頭に置くこと。呼び出しのたびにキャッシュされたプレフィックスが無効になります。',
        '平均レイテンシだけを見ること。ユーザーが体感するのは遅い裾野の部分なので、p95 と p99 を追跡し、TTFT は合計時間とは別に追跡します。',
        '評価（eval）なしで小さなモデルにルーティングすること。コストは下がりますが、難しいリクエストで品質が気づかないうちに落ちます。'
      ],
      uses: [
        'サポートチャットボット：長い固定のポリシープロンプトをキャッシュし、簡単な FAQ は小さなモデルに回し、回答はストリーミングします。',
        '夜間の要約、タグ付け、データラベリングは、バッチキューで低価格で実行します。',
        'リリース前の予算見積もり：リクエストあたりのトークン数 × 1 日のリクエスト数 × 単価で月額の請求額が出ます。'
      ],
      interview: [
        { q: 'LLM 機能のコストが高すぎます。最初にどこを見ますか？', a: 'リクエストあたりのトークン数を測り、入力と出力、固定部分と変化する部分に分けます。そのうえで、固定のプレフィックスをキャッシュし、プロンプトと取得したコンテキストを削り、出力の長さに上限を設け、簡単なリクエストは小さなモデルにルーティングし、対話的でない処理はバッチにします。変更のたびに評価を再実行します。' },
        { q: '合計時間が同じでも、ストリーミングするとアプリが速く感じられるのはなぜですか？', a: '人は最初の言葉に反応します。ストリーミングでは生成されたトークンを順に表示するので、体感の待ち時間は生成全体の時間ではなく、最初のトークンまでの時間になります。' },
        { q: '最初のトークンまでの時間（TTFT）が長くなる原因は何ですか？', a: '長いプロンプト（最初の出力の前に読むトークンが多い）、キューが溜まった混雑したサーバー、そしてキャッシュミスです。プロンプトキャッシュとコンテキストの短縮はどちらもこれを減らします。' }
      ]
    },
    'rag-system': {
      facts: [
        ['2 つのパイプライン', 'オフラインの取り込み（読み込み → チャンク化 → 埋め込み → インデックス化）はドキュメントが変わったときに実行されます。オンラインの経路（質問を埋め込み → 検索 → リランク → プロンプト → 生成）は質問のたびに実行されます。'],
        ['検索してからリランク', 'ベクトルインデックスは 20〜100 件の候補を素早く、ただし大まかに見つけます。クロスエンコーダーのリランカーは質問と各候補を一緒に読み、正確に並べ替えます。上位の数件だけがプロンプトに入ります。'],
        ['ハイブリッド検索', 'ベクトル検索にキーワード検索（BM25 など）を加えると、埋め込みではぼやけてしまう正確な用語（製品コード、名前、エラー番号）を拾えます。'],
        ['各部分を測定する', '検索：出典チャンクが分かっている質問でのヒット率（recall@k）と MRR。生成：忠実性（すべての主張が出典に裏付けられているか）と回答の正確さ。']
      ],
      pitfalls: [
        '最終的な回答だけで評価すること。回答が間違っていたとき、検索がチャンクを取りこぼしたのか、モデルがそれを無視したのか区別できないため、検索は単独で測定します。',
        '古いインデックス：ドキュメントが変わったのに再取り込みされない、または削除されたドキュメントが検索可能なまま残る。各チャンクにソース ID とバージョンを保存します。',
        '権限の無視：ユーザーが閲覧できないチャンクを検索が返してしまう。回答を書いた後ではなく、検索の中でアクセス権によるフィルタリングを行います。'
      ],
      uses: [
        '人事、IT、規程のドキュメントを対象にした社内ヘルプデスク。引用した正確なページへのリンク付き。',
        '製品マニュアルと過去のチケットに基づくカスタマーサポートアシスタント。',
        'すべての主張が出典を示す必要がある、法務・医療・研究の検索。'
      ],
      interview: [
        { q: 'ユーザーから RAG ボットの回答が間違っていると言われました。どのようにデバッグしますか？', a: '問題を切り分けます。出典チャンクが分かっている質問で評価セットを作り、まず検索を確認します：正しいチャンクが上位 k 件に入っているか？入っていなければ、チャンク化、埋め込み、ハイブリッド検索、リランキングを改善します。入っていれば、プロンプトを修正し、引用を必須にし、回答が出典に忠実かを確認します。' },
        { q: '20 件のチャンクを取得して 3 件だけ残すのはなぜですか？', a: 'ベクトル検索は高速で再現率に優れますが、並び順は大まかです。リランカーは正確ですが、コーパス全体に実行するには遅すぎます。広く取得して狭くリランクすることで、再現率と適合率の両方が良くなり、プロンプトも短く安く保てます。' },
        { q: '根拠なしにモデルが回答するのをどう防ぎますか？', a: '出典だけに基づいて回答し出典を引用するよう指示し、各引用が実在する出典を指しているかを確認し、検索スコアが低いときは「見つかりません」と回答させ、評価で忠実性を追跡します。' }
      ]
    }
  });

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'cost-latency': {
      quiz: [
        { q: '入力トークン 100 万あたり $2、出力トークン 100 万あたり $10 という例の価格で、入力 1,000 トークン・出力 500 トークンのリクエストのコストはいくらですか？',
          o: ['$0.0012', '$0.0060', '$0.0070', '$0.0120'], a: 2,
          why: '入力は 1,000 × $2 / 1M = $0.002、出力は 500 × $10 / 1M = $0.005 で、合計 <b>$0.0070</b> です。' },
        { q: 'ストリーミングはユーザーにとって何を変えますか？',
          o: ['何かが表示されるまでの待ち時間：最初のトークンまでの時間になる', '出力トークン数', 'トークンあたりの価格', 'プロンプトの長さ'], a: 0,
          why: '生成にかかる合計時間は変わりませんが、最初のトークンができた時点で言葉が表示され始めます。' },
        { q: '固定のシステムプロンプトをプロンプトの<b>先頭</b>に置くべきなのはなぜですか？',
          o: ['モデルは最初の行をより注意深く読むから', '回答が短くなるから', 'すべての API で必須だから', 'キャッシュは同一のプレフィックスに一致するため、固定部分を変化する部分より前に置く必要があるから'], a: 3,
          why: 'プロンプトキャッシュは完全に一致するプレフィックスを再利用します。変化するものをプロンプトの前のほうに置くと、それ以降のすべてで一致しなくなります。' },
        { q: 'ルーティングでリクエストの 80% を、コストが 10 分の 1 のモデルに送ります。新しい平均コストはおよそいくらですか？',
          o: ['以前の 80%', '以前の 28%', '以前の 10%', '以前の 50%'], a: 1,
          why: '0.8 × 0.1 + 0.2 × 1 = 0.28 なので、平均は以前のコストの約 <b>28%</b> です。' }
      ],
      tryit: {
        task: '30 日分のコストを返す <code>monthly_cost(requests_per_day, n_in, n_out, cached, price)</code> を書いてください。1 日 100,000 リクエスト、レッスンの例の価格を使い、ベースライン（入力 4,000、出力 300、キャッシュなし）と 3,500 トークンをキャッシュした場合を比較します。',
        hint: 'リクエストあたりのコスト = （新規入力 × 入力単価 + キャッシュ分 × キャッシュ単価 + 出力 × 出力単価）/ 1,000,000。これに 1 日のリクエスト数と 30 を掛けます。',
        solution: [
          'PRICE = {"in": 2.00, "cached": 0.20, "out": 10.00}   # example $ per 1M tokens',
          '',
          'def cost_per_request(n_in, n_out, cached, p):',
          '    fresh = n_in - cached',
          '    return (fresh * p["in"] + cached * p["cached"] + n_out * p["out"]) / 1_000_000',
          '',
          'def monthly_cost(requests_per_day, n_in, n_out, cached, p, days=30):',
          '    return requests_per_day * days * cost_per_request(n_in, n_out, cached, p)',
          '',
          'base = monthly_cost(100_000, 4000, 300, 0, PRICE)       # 33,000',
          'cached = monthly_cost(100_000, 4000, 300, 3500, PRICE)  # 14,100',
          'print(f"baseline ${base:,.0f}  cached ${cached:,.0f}  saved {1 - cached / base:.0%}")',
          '# baseline $33,000  cached $14,100  saved 57%'
        ].join('\n'),
        lang: 'python'
      }
    },
    'rag-system': {
      quiz: [
        { q: 'ユーザーが質問する前に<b>オフライン</b>で実行されるステップはどれですか？',
          o: ['検索、リランク、生成', 'ドキュメントの読み込み、チャンク化、埋め込み、インデックス化', 'ガードレールのチェックだけ', 'なし：すべて質問ごとに行われる'], a: 1,
          why: '取り込みはインデックスを事前に構築します。オンラインで実行されるのは質問に固有のステップだけです。' },
        { q: 'リランカーは何をしますか？',
          o: ['ドキュメントをチャンクに分割する', 'ベクトルをディスクに保存する', '最終的な回答を書く', '取得した各候補を質問と一緒に採点し、より正確に並べ替える'], a: 3,
          why: 'リランカー（多くはクロスエンコーダー）は質問とチャンクを一緒に読みます。2 つのベクトルを比較するより遅いですが、より正確です。' },
        { q: '50 問の評価セットで、45 問について正しいチャンクが上位 3 件に入っています。上位 3 件でのヒット率はいくつですか？',
          o: ['90%', '45%', '10%', '95%'], a: 0,
          why: '45 / 50 = <b>0.90</b>.' },
        { q: '回答がよく間違っていますが、検索のヒット率は 95% です。問題がある可能性が最も高いのはどこですか？',
          o: ['チャンカー', 'ベクトルインデックス', '生成ステップ：プロンプトまたはモデルが出典をうまく使えていない', 'ドキュメントが欠けている'], a: 2,
          why: '検索はほぼ常に正しいチャンクを見つけているので、プロンプトでの出典の示し方と、回答が出典に忠実かどうかを確認します。' }
      ],
      tryit: {
        task: '<code>hit_rate(results, gold, k)</code> を書いてください。<code>results</code> は各質問 ID をチャンク ID の順位付きリストに対応させ、<code>gold</code> は正しいチャンク ID に対応させます。正しいチャンクが最初の <code>k</code> 件に入っている質問の割合を返します。次に <code>mrr(results, gold)</code> を書いてください：正しいチャンクの順位の逆数 1 / rank の平均です（見つからない場合は 0）。',
        hint: '<code>gold[q] in results[q][:k]</code> は True か False になり、<code>sum()</code> は True を 1 として数えます。MRR の順位は <code>results[q].index(gold[q]) + 1</code> です。',
        solution: [
          'def hit_rate(results, gold, k):',
          '    hits = sum(gold[q] in ranked[:k] for q, ranked in results.items())',
          '    return hits / len(results)',
          '',
          'def mrr(results, gold):',
          '    total = 0.0',
          '    for q, ranked in results.items():',
          '        if gold[q] in ranked:',
          '            total += 1 / (ranked.index(gold[q]) + 1)',
          '    return total / len(results)',
          '',
          'results = {"q1": ["c874", "c455", "c212"],',
          '           "q2": ["c090", "c212", "c601"],',
          '           "q3": ["c601", "c090", "c455"]}',
          'gold = {"q1": "c874", "q2": "c212", "q3": "c777"}',
          '',
          'print(hit_rate(results, gold, k=1))   # 0.333... (only q1)',
          'print(hit_rate(results, gold, k=3))   # 0.666... (q1 and q2)',
          'print(round(mrr(results, gold), 3))   # (1 + 1/2 + 0) / 3 = 0.5'
        ].join('\n'),
        lang: 'python'
      }
    }
  });
})();
