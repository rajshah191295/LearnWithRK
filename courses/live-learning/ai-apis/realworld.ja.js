/* Building with AI APIs track — Real world lessons (level 'pro'): an AI feature in production, a cost-spike
 * incident, and data privacy for a Japanese enterprise client.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * `client` in the code is a generic, provider-neutral stand-in, not a real SDK.
 * Model tiers and prices are fictional EXAMPLE prices per 1M tokens: small $0.25 / $1.25, medium $3 / $15, large $15 / $75.
 * People, companies and figures are fictional examples (PaperKite, Hoshizora Insurance).
 * Every number on stage is computed from the fixed data below and checked (throws if it drifts).
 * Each lesson has one render(a, k) that paints the full end state of step k, so a jump looks like playback.
 * Every class and id starts with taiapis-p- (CSS: realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'taiapis-p-';
  var must = function (ok, what) { if (!ok) throw new Error('ai-apis realworld: ' + what); };
  var sum = function (xs) { return xs.reduce(function (t, v) { return t + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var money = function (v, d) {
    var p = Math.abs(v).toFixed(d || 0).split('.');
    p[0] = fmt(p[0]);
    return (v < 0 ? '−' : '') + '$' + p.join('.');
  };
  var pc = function (v, d) { return (100 * v).toFixed(d === undefined ? 1 : d) + '%'; };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(P + id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* example prices per 1M tokens: [input, output] */
  var PRICE = { small: [0.25, 1.25], medium: [3, 15], large: [15, 75] };
  var cost = function (m, tin, tout) { return (tin * PRICE[m][0] + tout * PRICE[m][1]) / 1e6; };
  /* show exactly `on` among `all` (arrays of full ids) */
  var only = function (a, all, on) {
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var steps = function (n, render, lines, says, waits) {
    return range(n).map(function (k) {
      return { line: lines[k], say: says[k], run: function (a) { render(a, k); }, wait: waits[k] || 3200 };
    });
  };

  var S = [];

  /* ======================= 1. An AI feature in production ======================= */
  var PR = 'pr-';
  var PR_IN = 1800, PR_OUT = 300, PR_MS = 2400;
  var PR_COST = cost('medium', PR_IN, PR_OUT);
  var PR_SMALL = cost('small', PR_IN, PR_OUT);
  var PR_LAT = [1600, 1750, 1800, 1900, 2000, 2050, 2100, 2200, 2250, 2300,
    2400, 2450, 2500, 2600, 2700, 2900, 3100, 3400, 4200, 7900];          /* a sample of 20 latencies, ms */
  var PR_P95 = PR_LAT.slice().sort(function (x, y) { return x - y; })[Math.ceil(0.95 * PR_LAT.length) - 1];
  var PR_AVG = sum(PR_LAT) / PR_LAT.length;
  var PR_REQ = 1200, PR_ERR = 18, PR_ROLL = 0.25, PR_TIMEOUT = 8;
  var PR_DAY = PR_REQ * PR_COST;
  var PR_EVAL_N = 200, PR_GATE = 0.90;
  var PR_EV = [['v7 · 本番', 184], ['v8 · 新プロンプト', 171], ['v8b · 修正版', 188]];
  var PR_EVP = PR_EV.map(function (e) { return e[1] / PR_EVAL_N; });
  must(PR_COST.toFixed(4) === '0.0099' && PR_SMALL.toFixed(6) === '0.000825' && PR_P95 === 4200 && PR_AVG === 2705 &&
    PR_DAY.toFixed(2) === '11.88' && (PR_ERR / PR_REQ).toFixed(3) === '0.015' &&
    PR_EVP.map(function (v) { return v.toFixed(3); }).join() === '0.920,0.855,0.940', 'production data');
  var PR_NODE = [
    ['サポート担当', 'チケット #4821'],
    ['機能フラグ', '有効: ' + pc(PR_ROLL, 0) + ' のテナント'],
    ['個人情報マスク', '氏名・メール → タグ'],
    ['モデル · medium', fmt(PR_IN) + ' 入力 · ' + PR_OUT + ' 出力'],
    ['ログ行', money(PR_COST, 4) + ' · ' + fmt(PR_MS) + ' ms'],
    ['下書き表示', '担当者が直して送信']
  ];
  var PR_NX = function (k) { return 14 + k * 130; };
  var prN = range(6).map(function (k) { return P + PR + 'n' + k; });
  var prW = range(5).map(function (k) { return P + PR + 'w' + k; });
  var prLog = [['req_id', 'r-90417'], ['tenant', 't-112'], ['model', 'medium'], ['トークン 入力/出力', fmt(PR_IN) + ' / ' + PR_OUT],
    ['latency', fmt(PR_MS) + ' ms'], ['cost', money(PR_COST, 4)], ['outcome', 'ok'], ['チケット本文', '保存しない']];
  var prTile = [['p95 レイテンシ', fmt(PR_P95) + ' ms', '平均 ' + fmt(PR_AVG) + ' ms は遅い裾を隠す'],
    ['エラー率', pc(PR_ERR / PR_REQ), PR_ERR + ' / ' + fmt(PR_REQ) + ' リクエスト'],
    ['コスト / 日', money(PR_DAY, 2), fmt(PR_REQ) + ' × ' + money(PR_COST, 4)]];
  var prAll = prN.concat(q2(['fb0', 'fb1', 'fbl', 'log', 't0', 't1', 't2', 'ev', 'ev0', 'ev1', 'ev2', 'note', 'moral']));
  function q2(xs) { return xs.map(function (x) { return P + PR + x; }); }

  var prRender = function (a, k) {
    var on = prN.slice();
    if (k >= 4) on = on.concat(q2(['log']));
    if (k >= 5) on = on.concat(q2(['t0', 't1', 't2']));
    if (k >= 6) on = on.concat(q2(['fb0', 'fb1', 'fbl']));
    if (k >= 7) on = on.concat(q2(['ev', 'ev0', 'ev1']));
    if (k >= 8) on = on.concat(q2(['ev2']));
    if (k === 9) on = on.concat(q2(['moral']));
    var notes = ['どの箱も、機能を<b>止める・確かめる・測る</b>ための場所です。',
      '段階リリース: まずは ' + pc(PR_ROLL, 0) + ' のテナントから。フラグは<b>緊急停止スイッチ</b>も兼ねます。',
      '「山田 太郎, taro@example.jp」→ PaperKite の外へ出る前に <b>[NAME_1], [EMAIL_1]</b> へ。',
      fmt(PR_IN) + ' × $3 + ' + PR_OUT + ' × $15（100万トークンあたり）= <b>' + money(PR_COST, 4) + '</b>（この下書き1件・例示価格）。'];
    if (k <= 3) on = on.concat(q2(['note']));
    only(a, prAll, on);
    if (k <= 3) a.text(P + PR + 'notet', notes[k]);
    a.add(prW, 'drawn');
    prN.forEach(function (id, i) {
      a.rm(id, 'glow');
      tone(a, id, i === 3 && k === 6 ? 'red' : (i <= Math.min(k + 1, 5) || k >= 4) ? 'blue' : 'gray');
    });
    var cur = { 1: 1, 2: 2, 3: 3, 4: 4 }[k];
    if (cur !== undefined) { a.add(prN[cur], 'glow'); tone(a, prN[cur], 'green'); }
    if (k === 0) a.add(prN[0], 'glow');
    a.text(P + PR + 'n3s', k === 6 ? '応答なし: ' + PR_TIMEOUT + ' s' : PR_NODE[3][1]);
    if (k >= 6) { a.add(q2(['fw0', 'fw1']), 'drawn'); } else { a.rm(q2(['fw0', 'fw1']), 'drawn'); }
    tone(a, q2(['fb0', 'fb1']), k === 6 ? 'amber' : 'gray');
    tone(a, q2(['t0', 't1', 't2']), k === 5 ? 'green' : 'blue');
    a.rm(q2(['t0', 't1', 't2', 'ev']), 'glow');
    if (k === 5) a.add(q2(['t0']), 'glow');
    PR_EV.forEach(function (e, i) {
      var pass = PR_EVP[i] >= PR_GATE;
      a.css(P + PR + 'ev' + i + 'b', 'width', pc(PR_EVP[i]));
      tone(a, P + PR + 'ev' + i, pass ? 'green' : 'red');
      a.text(P + PR + 'ev' + i + 'v', pc(PR_EVP[i]) + (pass ? ' · 出荷' : ' · ブロック'));
    });
    if (k === 7) a.add(q2(['ev1']), 'glow'); else a.rm(q2(['ev1']), 'glow');
    if (k === 8) a.add(q2(['ev2']), 'glow'); else a.rm(q2(['ev2']), 'glow');
    if (!a.instant) {
      if (k <= 4 && k >= 1) a.send(prN[k - 1], prN[k], k === 3 ? 'マスク済み' : 'req', '');
      if (k === 0) a.send(prN[0], prN[1], 'req', '');
      if (k === 6) a.send(prN[3], q2(['fb0'])[0], '再試行', 'bad');
    }
  };

  S.push({
    level: 'pro', id: 'ai-in-production', title: '本番環境のAI機能', pillar: '運用', file: 'prod.py',
    tag: 'デモはモデルを呼ぶだけ。<b>本番の機能</b>は、すべての呼び出しをフラグ・マスク・ログ・ダッシュボード・フォールバックで包み、変更は<b>評価ゲート</b>を通してから出します。',
    code: [
      '# PaperKite · reply drafter · example prices',
      '# client: a generic stand-in, not a real SDK',
      'PRICE = {"small": (0.25, 1.25), "medium": (3, 15)}',
      'def cost(model, tin, tout):           # $ per 1M tokens',
      '    pin, pout = PRICE[model]',
      '    return (tin * pin + tout * pout) / 1_000_000',
      '',
      'def draft_reply(ticket, tenant):',
      '    if not flags.on("ai_draft", tenant):   # 25% rollout',
      '        return None',
      '    text = mask_pii(ticket.text)            # [NAME_1] ...',
      '    for model in ("medium", "small"):       # fallback chain',
      '        try:',
      '            t0 = time.monotonic()',
      '            resp = client.chat(model=model, system=SYSTEM,',
      '                messages=[{"role": "user", "content": text}],',
      '                max_tokens=400, timeout=8)',
      '            log(req=ticket.id, tenant=tenant, model=model,',
      '                tin=resp.usage.input_tokens,',
      '                tout=resp.usage.output_tokens,',
      '                ms=int(1000 * (time.monotonic() - t0)),',
      '                usd=cost(model, resp.usage.input_tokens,',
      '                         resp.usage.output_tokens))  # no text',
      '            return resp.text',
      '        except TimeoutError:',
      '            log(req=ticket.id, model=model, outcome="timeout")',
      '    return CANNED_REPLY                     # + route to a human',
      '',
      'def p95(ms):                               # 4200 for the sample',
      '    s = sorted(ms)',
      '    return s[math.ceil(0.95 * len(s)) - 1]',
      '',
      '# before ANY prompt or model change: run the eval set',
      'passed = sum(run_case(c, prompt="v8") for c in EVAL_SET)',
      'assert passed / len(EVAL_SET) >= 0.90, "blocked"   # 171/200'
    ].join('\n'),
    html: svg(
      range(5).map(function (k) {
        var y = 44;
        return wire(P + PR + 'w' + k, 'M' + (PR_NX(k) + 114) + ',' + y + ' L' + (PR_NX(k + 1) - 2) + ',' + y, {});
      }).join('') +
      wire(P + PR + 'fw0', 'M' + (PR_NX(3) + 57) + ',76 L' + (PR_NX(3) + 57) + ',104', {}) +
      wire(P + PR + 'fw1', 'M' + (PR_NX(3) + 116) + ',126 L' + (PR_NX(4) + 12) + ',126', {})
    ) +
      PR_NODE.map(function (n, k) {
        return I(P + PR + 'n' + k, PR_NX(k), 14, '<b>' + n[0] + '</b><small id="' + P + PR + 'n' + k + 's">' + n[1] + '</small>',
          { w: 114, h: 62, cls: 'taiapis-p-node blue hidden' });
      }).join('') +
      I(P + PR + 'fb0', PR_NX(3), 104, '<b>small モデル</b><small>' + money(PR_SMALL, 6) + ' / 下書き</small>', { w: 114, h: 46, cls: 'taiapis-p-node gray hidden' }) +
      I(P + PR + 'fb1', PR_NX(4) + 14, 104, '<b>定型の返信</b><small>+ 人に引き継ぐ</small>', { w: 150, h: 46, cls: 'taiapis-p-node gray hidden' }) +
      I(P + PR + 'fbl', 14, 112, '呼び出しがタイムアウト（' + PR_TIMEOUT + ' 秒）または失敗したらフォールバック →', { w: 370, cls: 'taiapis-p-tiny taiapis-p-right hidden' }) +
      I(P + PR + 'log', 14, 166, '<div class="hd">リクエストごとのログ1行</div>' +
        prLog.map(function (r, i) { return '<div class="taiapis-p-kv' + (i === prLog.length - 1 ? ' taiapis-p-safe' : '') + '"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>'; }).join(''),
        { w: 300, cls: 'card purple hidden' }) +
      prTile.map(function (t, i) {
        return I(P + PR + 't' + i, 330 + i * 152, 166, '<i>' + t[0] + '</i><b>' + t[1] + '</b><small>' + t[2] + '</small>', { w: 144, h: 84, cls: 'taiapis-p-tile blue hidden' });
      }).join('') +
      I(P + PR + 'ev', 330, 262, '<div class="hd">評価ゲート · ' + PR_EVAL_N + ' 件 · 合格 ≥ ' + pc(PR_GATE, 0) + '</div>', { w: 448, h: 126, cls: 'card amber hidden' }) +
      PR_EV.map(function (e, i) {
        return I(P + PR + 'ev' + i, 342, 294 + i * 30, '<span class="taiapis-p-evn">' + e[0] + '</span><span class="taiapis-p-evbar"><i id="' + P + PR + 'ev' + i + 'b"></i><u style="left:' + pc(PR_GATE, 0) + '"></u></span><b id="' + P + PR + 'ev' + i + 'v">–</b>',
          { w: 424, h: 24, cls: 'taiapis-p-evrow gray hidden' });
      }).join('') +
      I(P + PR + 'note', 330, 166, '<span id="' + P + PR + 'notet">–</span>', { w: 448, cls: 'taiapis-p-note blue hidden' }) +
      moral(PR + 'moral', 'フラグ・マスク・ログ・計測、そして変更はすべて評価で関門を'),
    steps: steps(10, prRender,
      [[7], [8, 9], [10], [11, 14, 15, 16], [17, 18, 19, 20, 21, 22], [28, 29, 30], [11, 24, 25, 26], [32, 33, 34], [34], [8, 34]],
      ['担当者がチケットで<b>返信の下書き</b>を押します。本番ではリクエストはモデルへ直行せず、いくつもの<b>チェックポイント</b>を通ります。',
        'まず<b>機能フラグ</b>。下書き機能は ' + pc(PR_ROLL, 0) + ' のテナントで有効です。何かあれば、同じフラグが<b>緊急停止スイッチ</b>になります。',
        '次に<b>個人情報をマスク</b>します。氏名やメールは [NAME_1] のようなタグになります。それでもモデルは良い返信を書けます。',
        'モデル呼び出し: medium 層で入力 ' + fmt(PR_IN) + ' トークン、出力 ' + PR_OUT + ' トークン、費用は <b>' + money(PR_COST, 4) + '</b>（例示価格）です。',
        'リクエストごとに<b>構造化ログを1行</b>書きます。ID・モデル・トークン・レイテンシ・コスト・結果。チケット本文は<b>書きません</b>。だからログに生の個人情報は残りません。',
        'ログは<b>ダッシュボード</b>へ。見るのは平均ではなく <b>p95</b> レイテンシです。平均は ' + fmt(PR_AVG) + ' ms でも、20人に1人は ' + fmt(PR_P95) + ' ms 以上待っています。',
        'モデルが ' + PR_TIMEOUT + ' 秒で応答しなければ<b>フォールバック</b>します。small モデル、次に定型の返信と人へ。担当者が止まることはありません。',
        '同僚がプロンプトを改良しました。出す前に<b>評価セット</b>（実際に近いチケット ' + PR_EVAL_N + ' 件）を実行: <b>' + PR_EV[1][1] + ' / ' + PR_EVAL_N + '</b> = ' + pc(PR_EVP[1]) + '。ゲートの ' + pc(PR_GATE, 0) + ' を下回るのでブロックです。',
        '劣化を直すと <b>' + PR_EV[2][1] + ' / ' + PR_EVAL_N + '</b> = ' + pc(PR_EVP[2]) + '。本番の ' + pc(PR_EVP[0]) + 'より良い結果です。<b>フラグの後ろ</b>で、テナントのグループごとに出していきます。',
        '本番のAI機能は普通のエンジニアリングです。1つのAPI呼び出しを<b>スイッチ・ログ・数字・テスト</b>で囲みます。'],
      [3200, 3200, 3200, 3400, 3600, 3600, 3400, 3800, 3400, 3600])
  });

  /* ======================= 2. Incident: the cost spike ======================= */
  var CS = 'cs-';
  /* one conversation with n tool steps: input grows by GROW tokens per step, OUT tokens out per step (medium tier) */
  var CS_BASE = 2000, CS_GROW = 400, CS_OUTP = 150;
  var csTin = function (n) { return sum(range(n).map(function (k) { return CS_BASE + CS_GROW * (k + 1); })); };
  var csConv = function (n) { return cost('medium', csTin(n), n * CS_OUTP); };
  var CS_PLAN = 2, CS_LOOP = 25, CS_CAP = 5;
  var CS_C_PLAN = csConv(CS_PLAN), CS_C_LOOP = csConv(CS_LOOP), CS_C_CAP = csConv(CS_CAP);
  var CS_CONVS = 900;                              /* order-agent conversations per day */
  var CS_OTHER = [121, 124, 123, 120, 126, 123, 121, 123, 123, 123, 123];   /* drafts + summaries, $ per day */
  var CS_D9 = 525, CS_D10 = 360;                   /* looped conversations: D9 from 10:00 (14/24), D10 until 09:36 (0.4 day) */
  var CS_AGENT = [0, 0, 0, 0, 0, 0, 0, 0, CS_D9 * CS_C_LOOP, CS_D10 * CS_C_LOOP, CS_CONVS * CS_C_PLAN];
  var CS_DAY = CS_OTHER.map(function (o, i) { return o + CS_AGENT[i]; });
  var CS_BASEAVG = sum(CS_DAY.slice(0, 8)) / 8;
  var CS_ALERT = 250;
  var CS_FEAT = [['返信の下書き', '2,100', 96], ['要約', '1,400', 27], ['注文エージェント', fmt(csTin(CS_LOOP) + CS_LOOP * CS_OUTP), CS_AGENT[8]]];
  var CS_WASTE = (CS_D9 + CS_D10) * CS_C_LOOP, CS_SHOULD = (CS_D9 + CS_D10) * CS_C_PLAN;
  must(csTin(CS_PLAN) === 5200 && csTin(CS_LOOP) === 180000 && csTin(CS_CAP) === 16000 &&
    CS_C_PLAN.toFixed(4) === '0.0201' && CS_C_LOOP.toFixed(5) === '0.59625' && CS_C_CAP.toFixed(5) === '0.05925' &&
    CS_DAY.map(function (v) { return v.toFixed(2); }).slice(8).join() === '436.03,337.65,141.09' && CS_BASEAVG === 122.625 &&
    CS_FEAT[0][2] + CS_FEAT[1][2] === CS_OTHER[8] && CS_FEAT[2][1] === '183,750' &&
    CS_WASTE.toFixed(2) === '527.68' && CS_SHOULD.toFixed(2) === '17.79' && 14 / 24 * CS_CONVS === CS_D9 && 0.4 * CS_CONVS === CS_D10, 'spike data');
  /* chart geometry: $0..$450 over y 270..40 */
  var CS_Y0 = 270, CS_K = 230 / 450;
  var csH = function (v) { return Math.round(v * CS_K); };
  var csX = function (i) { return 34 + i * 40; };
  var CS_TL = [['D9 10:00', '注文エージェント公開、ステップ上限なし'],
    ['D10 09:00', '日次予算アラート: D9 = ' + money(CS_DAY[8]) + ' > ' + money(CS_ALERT)],
    ['D10 09:20', '機能別ログが注文エージェントを指す'],
    ['D10 09:36', 'フラグOFF: 支出が止まる'],
    ['D10 15:00', '修正: ツール最大 ' + CS_CAP + ' ステップ、エラーで停止'],
    ['D11', 'フラグ再ON: ' + money(CS_DAY[10]) + ' / 日'],
    ['D12', '非難しない振り返り、対策4件']];
  var CS_PV = ['平常の1.5倍で毎時アラート', 'テナント別の日次トークン上限', 'すべての呼び出しに max_tokens', '評価ケース: ツールが常に失敗'];
  var csBars = range(11).map(function (i) { return [P + CS + 'b' + i, P + CS + 'a' + i, P + CS + 'v' + i]; });
  var csTL = range(CS_TL.length).map(function (i) { return P + CS + 'e' + i; });
  var csAll = [].concat.apply([], csBars).concat(csTL).concat(['tl', 'thl', 'ft', 'tr', 'wc', 'pv', 'note', 'moral'].map(function (x) { return P + CS + x; }));
  var csLines = [];
  csLines.push(I(P + CS + 'ft', 14, 306, '<div class="taiapis-p-ftr taiapis-p-fth"><span>機能</span><span>トークン / リクエスト</span><span>D9 の $</span></div>' +
    CS_FEAT.map(function (f, i) {
      return '<div class="taiapis-p-ftr' + (i === 2 ? ' taiapis-p-bad' : '') + '"><span>' + f[0] + '</span><span>' + f[1] + (i === 2 ? ' <i>計画 ' + fmt(csTin(CS_PLAN) + CS_PLAN * CS_OUTP) + '</i>' : '') + '</span><span>' + money(f[2], 2) + '</span></div>';
    }).join(''), { w: 772, cls: 'taiapis-p-panel hidden' }));
  var trMax = CS_BASE + CS_GROW * CS_LOOP;
  csLines.push(I(P + CS + 'tr', 14, 306, '<div class="taiapis-p-trl">1つの会話 · 呼び出しごとの入力トークン<br><b>' + fmt(CS_BASE + CS_GROW) + ' → ' + fmt(trMax) + '</b> · ' + CS_LOOP + ' 回 · <b>' + money(CS_C_LOOP, 3) + '</b></div>' +
    '<div class="taiapis-p-trb">' + range(CS_LOOP).map(function (k) {
      return '<i style="height:' + Math.round(70 * (CS_BASE + CS_GROW * (k + 1)) / trMax) + 'px"' + (k < CS_CAP ? ' class="ok"' : '') + '></i>';
    }).join('') + '</div>', { w: 772, h: 84, cls: 'taiapis-p-panel taiapis-p-trace hidden' }));
  csLines.push(I(P + CS + 'wc', 14, 306,
    '<div class="taiapis-p-wcc red"><i>上限なし · ツール失敗が続く</i><b>' + money(CS_C_LOOP, 3) + '</b><small>' + CS_LOOP + ' 回 / 会話</small></div>' +
    '<div class="taiapis-p-wcc green"><i>上限 ' + CS_CAP + ' · 最悪ケース</i><b>' + money(CS_C_CAP, 3) + '</b><small>' + (CS_C_LOOP / CS_C_CAP).toFixed(0) + '分の1</small></div>' +
    '<div class="taiapis-p-wcc blue"><i>計画どおりの経路</i><b>' + money(CS_C_PLAN, 3) + '</b><small>' + CS_PLAN + ' ツールステップ</small></div>', { w: 772, cls: 'taiapis-p-panel taiapis-p-wc hidden' }));
  csLines.push(I(P + CS + 'pv', 14, 306, '<div class="taiapis-p-trl">次は起こさないために</div><div class="taiapis-p-chips">' +
    CS_PV.map(function (t) { return '<span class="chip green">✓ ' + t + '</span>'; }).join('') + '</div>', { w: 772, cls: 'taiapis-p-panel hidden' }));
  csLines.push(I(P + CS + 'note', 14, 306, '<span id="' + P + CS + 'notet">–</span>', { w: 772, cls: 'taiapis-p-note amber hidden' }));

  var csRender = function (a, k) {
    var nb = k < 1 ? 8 : k < 5 ? 9 : k < 7 ? 10 : 11;
    var ne = [0, 1, 2, 3, 3, 4, 5, 6, 7, 7][k];
    var panel = { 0: 'note', 1: 'note', 2: 'note', 3: 'ft', 4: 'tr', 5: 'note', 6: 'wc', 7: 'note', 8: 'pv' }[k];
    var on = ['tl', 'thl'].map(function (x) { return P + CS + x; });
    for (var i = 0; i < nb; i++) on = on.concat(csBars[i]);
    on = on.concat(csTL.slice(0, ne));
    if (panel) on.push(P + CS + panel);
    if (k === 9) on.push(P + CS + 'moral');
    only(a, csAll, on);
    a.draw(P + CS + 'th');
    var notes = {
      0: '平常日は下書きと要約で1日 <b>' + money(CS_BASEAVG, 2) + '</b> ほど。予算アラートは1日 <b>' + money(CS_ALERT) + '</b> を超えると鳴ります。',
      1: '新しい注文エージェントが10:00に公開。その日は <b>' + money(CS_DAY[8], 2) + '</b> で終わりますが、アラートが見るのは翌朝の<b>前日分</b>の合計だけです。',
      2: 'アラート！ D9 は平常日の <b>' + (CS_DAY[8] / CS_BASEAVG).toFixed(1) + '倍</b>。まず被害を止め、調査は後。その前に<b>どの機能か</b>を特定します。',
      5: '09:36 にフラグOFF: D10 は <b>' + money(CS_DAY[9], 2) + '</b> で停止。ループの費用: <b>' + money(CS_WASTE, 2) + '</b>、' + (CS_D9 + CS_D10) + ' 件の会話、計画は ' + money(CS_SHOULD, 2) + '。',
      7: '修正してフラグを戻した D11: <b>' + money(CS_DAY[10], 2) + '</b>。エージェント分は1日 ' + money(CS_AGENT[10], 2) + ' で、計画どおりです。'
    };
    if (notes[k]) { a.text(P + CS + 'notet', notes[k]); tone(a, P + CS + 'note', k === 2 || k === 1 ? 'red' : k === 7 ? 'green' : 'amber'); }
    csBars.forEach(function (b, i) {
      var hb = csH(CS_OTHER[i]), ha = csH(CS_AGENT[i]);
      a.css(b[0], 'height', hb + 'px'); a.css(b[0], 'top', (CS_Y0 - hb) + 'px');
      a.css(b[1], 'height', ha + 'px'); a.css(b[1], 'top', (CS_Y0 - hb - ha) + 'px');
      a.css(b[2], 'top', (CS_Y0 - hb - ha - 18) + 'px');
      a.text(b[2], money(CS_DAY[i]));
      a.rm(b[1], 'glow');
    });
    if (k === 2) a.add(csBars[8][1], 'glow');
    csTL.forEach(function (id, i) { a.rm(id, 'taiapis-p-now'); if (i === ne - 1) a.add(id, 'taiapis-p-now'); });
  };

  S.push({
    level: 'pro', id: 'cost-spike', title: '障害対応: コスト急増', pillar: 'インシデント', file: 'incident.py',
    tag: '<b>ステップ上限のない</b>新しいツール呼び出しエージェントが、壊れたツールに当たってループし、膨らむ文脈を送り続けました。検知・特定・<b>緩和</b>・修正、そして二度と起きない仕組みへ。',
    code: [
      '# PaperKite · order agent · medium: $3 / $15 per 1M (example)',
      '# client: a generic stand-in, not a real SDK',
      'def run_agent(messages, tools, max_steps=5):   # the fix: a cap',
      '    errors = 0',
      '    for step in range(max_steps):',
      '        resp = client.chat(model="medium", messages=messages,',
      '                           tools=tools, max_tokens=300)',
      '        if resp.stop_reason != "tool_call":',
      '            return resp.text',
      '        result = call_tool(resp.tool_calls[0])',
      '        if result.get("error"):                 # e.g. 401',
      '            errors += 1',
      '            if errors >= 2:                     # stop on errors',
      '                return handoff_to_human(messages)',
      '        messages += [resp.message, tool_result(result)]',
      '    return handoff_to_human(messages)',
      '',
      '# one conversation with n tool steps',
      'def conv_cost(n, base=2000, grow=400, out=150):',
      '    tin = sum(base + grow * k for k in range(1, n + 1))',
      '    return (tin * 3 + n * out * 15) / 1_000_000',
      '',
      'print(conv_cost(2))    # 0.0201   planned',
      'print(conv_cost(25))   # 0.59625  the loop',
      'print(conv_cost(5))    # 0.05925  worst case with the cap',
      '',
      'def hourly_alert(spend_hour, baseline_hour):',
      '    return spend_hour > 1.5 * baseline_hour'
    ].join('\n'),
    html: svg(wire(P + CS + 'th', 'M20,' + (CS_Y0 - csH(CS_ALERT)) + ' L468,' + (CS_Y0 - csH(CS_ALERT)), { cls: 'taiapis-p-dash', marker: 'none' })) +
      I(P + CS + 'tl', 486, 10, '<div class="hd">障害タイムライン</div>' + CS_TL.map(function (e, i) {
        return '<div class="taiapis-p-ev hidden" id="' + P + CS + 'e' + i + '"><b>' + e[0] + '</b><span>' + e[1] + '</span></div>';
      }).join(''), { w: 300, h: 286, cls: 'card gray hidden' }) +
      I(P + CS + 'thl', 22, CS_Y0 - csH(CS_ALERT) - 18, 'アラート基準 ' + money(CS_ALERT) + ' / 日', { cls: 'taiapis-p-tiny taiapis-p-redt hidden' }) +
      range(11).map(function (i) {
        return I(P + CS + 'b' + i, csX(i), CS_Y0, '', { w: 28, h: 0, cls: 'taiapis-p-bar blue hidden' }) +
          I(P + CS + 'a' + i, csX(i), CS_Y0, '', { w: 28, h: 0, cls: 'taiapis-p-bar red hidden' }) +
          I(P + CS + 'v' + i, csX(i) - 8, CS_Y0 - 18, '–', { w: 44, cls: 'taiapis-p-tiny taiapis-p-center hidden' });
      }).join('') +
      I(P + CS + 'ax', 14, CS_Y0, '<span class="taiapis-p-axis">' + range(11).map(function (i) { return '<i style="left:' + (csX(i) - 14) + 'px">D' + (i + 1) + '</i>'; }).join('') + '</span>', { w: 456, h: 22, cls: 'taiapis-p-axisrow' }) +
      I(P + CS + 'cap', 14, 10, '<span class="region-l">日次モデル費用 · $ · 下書き＋要約（青）、注文エージェント（赤）</span>', { w: 456, h: 18, cls: 'taiapis-p-cap' }) +
      csLines.join('') +
      moral(CS + 'moral', 'ループには上限、アラートは毎時、緊急停止スイッチを'),
    steps: steps(10, csRender,
      [[0], [2, 5, 6], [26, 27], [5, 6], [9, 10, 14, 19, 23], [2], [2, 3, 10, 11, 12, 13, 24], [22], [6, 26, 27], [2, 26, 27]],
      ['PaperKite のモデル費用は<b>1日' + money(CS_BASEAVG) + ' </b>ほどで安定しています。予算アラートの基準は ' + money(CS_ALERT) + ' / 日です。',
        'D9 10:00、新しい<b>注文エージェント</b>を公開。注文検索ツールをループで呼びますが、そのループには<b>ステップ上限がありません</b>。この日の費用: ' + money(CS_DAY[8]) + '。',
        'D10 09:00、<b>日次</b>アラートがほぼ1日遅れで鳴ります。最初の問い: <b>どの機能か</b>？',
        '機能別のトークンログなら数分で分かります。注文エージェントは会話1つで <b>' + CS_FEAT[2][1] + '</b> トークン。計画は ' + fmt(csTin(CS_PLAN) + CS_PLAN * CS_OUTP) + '。',
        '根本原因: キーのローテーションでツールが壊れました（401）。モデルは再試行を続け、<b>呼び出しのたびに膨らむ文脈を丸ごと再送</b>します。会話1つで ' + CS_LOOP + ' 回の呼び出し。',
        '<b>直す前に止める</b>: 09:36 にフラグをOFF。数時間エージェントは使えませんが、支出はすぐ止まります。',
        '修正: <b>ステップ上限</b> ' + CS_CAP + ' とし、ツールエラー2回で止めて人に引き継ぐ。最悪ケースは会話1つで ' + money(CS_C_LOOP, 3) + ' から <b>' + money(CS_C_CAP, 3) + '</b> に下がります。',
        'D11: フラグを戻し、ツールも直り、費用は計画どおり <b>' + money(CS_DAY[10]) + '</b> に戻りました。',
        '<b>非難しない振り返り</b>は「誰が」ではなく「なぜ起こり得たか」を問います。毎時アラート、テナント別上限、すべてに max_tokens、そしてツールが常に失敗する評価ケース。',
        'ループはコストを掛け算にします。<b>すべてのループに上限を、費用は毎時で監視し、緊急停止スイッチを持つこと。</b>'],
      [3200, 3600, 3200, 3600, 3800, 3400, 3800, 3000, 3800, 3600])
  });

  /* ======================= 3. Data privacy for Japanese enterprise clients ======================= */
  var DP = 'dp-';
  var DP_PII = [['NAME', '山田 太郎'], ['EMAIL', 't.yamada@example.jp'], ['PHONE', '090-1234-5678'], ['POLICY', 'HZ-448812'], ['ADDRESS', '中央区西 2-3-1']];
  var DP_MAIL = '差出人: {0}（{1}、{2}）。証券番号 {3}: {4} に引っ越しました。住所の変更と、保険料が変わるかどうかを教えてください。';
  var DP_FULL = 2400, DP_MIN = 900, DP_MONTH = 40000;
  var DP_ITEMS = 3400, DP_FOUND = 3366;
  var DP_Q = [['どのデータが社外に出るか？', '最新メッセージのみ、マスク済み'],
    ['どこで処理・保存されるか？', 'アプリ: 東京リージョン、モデル: 契約どおりの地域'],
    ['提供元は学習に使うか？', 'API規約 / DPAで確認、書面で回答'],
    ['保存期間は？', '保存は契約どおり、自社ログに本文なし'],
    ['個人情報はマスクされるか？', 'はい: 5種類、再現率 ' + pc(DP_FOUND / DP_ITEMS)],
    ['ログとプロンプトを誰が見られるか？', 'ロールベースのアクセス、監査ログ'],
    ['越境移転（個人情報保護法）は？', '法務が確認、プライバシー通知を更新'],
    ['事故時の窓口と解約時の削除は？', '担当窓口を指名、削除手順あり']];
  var DP_STEP_Q = [[], [0], [0], [0, 4], [0, 4, 1], [0, 4, 1, 2, 3], [0, 4, 1, 2, 3, 5], [0, 4, 1, 2, 3, 5, 6, 7], [0, 4, 1, 2, 3, 5, 6, 7], [0, 4, 1, 2, 3, 5, 6, 7]];
  must(DP_PII.length === 5 && (1 - DP_MIN / DP_FULL).toFixed(3) === '0.625' && pc(DP_FOUND / DP_ITEMS) === '99.0%' &&
    DP_ITEMS - DP_FOUND === 34 && DP_Q.length === 8 && DP_STEP_Q[9].length === DP_Q.length && DP_MAIL.split(/\{\d\}/).length === 6, 'privacy data');
  var dpMail = DP_MAIL.replace(/\{(\d)\}/g, function (m, n) { return '<span class="taiapis-p-pii" id="' + P + DP + 'pii' + n + '">' + DP_PII[+n][1] + '</span>'; });
  var dpQ = range(DP_Q.length).map(function (i) { return P + DP + 'q' + i; });
  var dpNodes = ['n0', 'n1', 'n2'].map(function (x) { return P + DP + x; });
  var dpAll = dpNodes.concat(['mail', 'note', 'ql', 'ans', 'moral'].map(function (x) { return P + DP + x; }));

  var dpRender = function (a, k) {
    var on = [P + DP + 'mail', P + DP + 'ql'];
    if (k >= 1) on = on.concat(dpNodes);
    if (k >= 1 && k <= 8) on.push(P + DP + 'note');
    if (k >= 8) on.push(P + DP + 'ans');
    if (k === 9) on.push(P + DP + 'moral');
    only(a, dpAll, on);
    if (k >= 1) a.add(['w0', 'w1'].map(function (x) { return P + DP + x; }), 'drawn'); else a.rm(['w0', 'w1'].map(function (x) { return P + DP + x; }), 'drawn');
    var masked = k >= 3;
    DP_PII.forEach(function (p, i) {
      a.text(P + DP + 'pii' + i, masked ? '[' + p[0] + '_1]' : p[1]);
      tone(a, P + DP + 'pii' + i, masked ? 'green' : k >= 1 ? 'red' : 'gray');
    });
    a.text(P + DP + 'mailh', k >= 2 ? '送信: 最新メッセージのみ · ' + fmt(DP_MIN) + ' トークン（元は ' + fmt(DP_FULL) + ')' : '顧客メール · チケット全体 ' + fmt(DP_FULL) + ' トークン');
    var notes = {
      1: '赤い部分は<b>個人情報</b>です。何もしなければ、下書きのたびにすべてがモデル提供元へ送られます。',
      2: '<b>最小化</b>: 履歴や添付ではなく、最新メッセージだけを送ります。 ' + fmt(DP_FULL) + ' → ' + fmt(DP_MIN) + ' トークン: <b>' + pc(1 - DP_MIN / DP_FULL, 1) + '</b> のデータ（とコスト）削減。',
      3: '呼び出し前に5種類を<b>マスク</b>し、後で PaperKite 内で元に戻します。テスト: <b>' + fmt(DP_FOUND) + ' / ' + fmt(DP_ITEMS) + '</b> 件を検出（' + pc(DP_FOUND / DP_ITEMS) + '). ' + (DP_ITEMS - DP_FOUND) + ' 件はすり抜けました。マスクはリスクを下げますが、なくしはしません。',
      4: '<b>どこで</b>: PaperKite は東京リージョンにデータを保存します。モデルは<b>契約で選べるなら</b>日本リージョンを使い、実際の答えを書面に残します。',
      5: '<b>学習と保存</b>: 推測しないこと。提供元のAPI規約とデータ処理契約（DPA）を確認し、回答に条項を引用します。',
      6: '<b>アクセス</b>: ログに残すのはID・トークン・コストだけで、メール本文は残しません。ロールベースのアクセスと監査ログで、誰が何を見たかが分かります。',
      7: '<b>個人情報保護法</b>: 個人データを海外で処理するなら、どのルート（例: 本人の同意、受領者側の相当措置）に当たるかを法務に確認し、プライバシー通知を更新します。',
      8: 'チェックシートには<b>日本語で</b>、根拠付きで回答します: データフロー図、契約条項、マスクのテスト。一般的な学習用の情報であり、法的助言ではありません。'
    };
    if (notes[k]) a.text(P + DP + 'notet', notes[k]);
    tone(a, P + DP + 'note', k === 1 ? 'red' : k === 7 ? 'amber' : 'blue');
    tone(a, P + DP + 'n1', k === 3 ? 'green' : 'blue');
    a.text(P + DP + 'n2s', k >= 4 ? '契約で定める地域' : '地域は？');
    tone(a, P + DP + 'n2', k === 4 ? 'green' : k >= 4 ? 'blue' : 'amber');
    var done = DP_STEP_Q[k];
    DP_Q.forEach(function (qq, i) {
      var ok = done.indexOf(i) >= 0;
      tone(a, dpQ[i], ok ? 'green' : 'gray');
      a.text(dpQ[i] + 'a', ok ? qq[1] : '未回答');
      a.rm(dpQ[i], 'glow');
    });
    var fresh = done.filter(function (i) { return (k ? DP_STEP_Q[k - 1] : []).indexOf(i) < 0; });
    fresh.forEach(function (i) { a.add(dpQ[i], 'glow'); });
    a.text(P + DP + 'qc', done.length + ' / ' + DP_Q.length);
    if (!a.instant && k === 3) a.send(P + DP + 'n0', P + DP + 'n1', '[NAME_1]', 'ok');
    if (!a.instant && k === 4) a.send(P + DP + 'n1', P + DP + 'n2', fmt(DP_MIN) + ' トークン', 'ok');
  };

  S.push({
    level: 'pro', id: 'jp-data-privacy', title: '日本企業の顧客とデータプライバシー', pillar: '信頼', file: 'privacy.py',
    tag: '東京の保険会社は、<b>どのデータが出て、どこへ行き、どれだけ残るか</b>が分かるまでAI機能を承認しません。最小化し、マスクし、契約を確認し、書面で答えます。',
    code: [
      '# Hoshizora Insurance · reply drafter (fictional client)',
      '# client: a generic stand-in, not a real SDK',
      'import re',
      'PATTERNS = {                       # simplified examples',
      '    "EMAIL": r"[\\w.+-]+@[\\w-]+\\.[\\w.]+",',
      '    "PHONE": r"0\\d{1,4}-\\d{1,4}-\\d{4}",',
      '    "POLICY": r"HZ-\\d{6}",',
      '}',
      'def mask(text, known):             # known: names, addresses from the CRM',
      '    vault = {}',
      '    found = {k: re.findall(p, text) for k, p in PATTERNS.items()}',
      '    found.update(known)             # {"NAME": [...], "ADDRESS": [...]}',
      '    for kind, hits in found.items():',
      '        for i, hit in enumerate(sorted(set(hits)), 1):',
      '            tag = f"[{kind}_{i}]"',
      '            vault[tag] = hit',
      '            text = text.replace(hit, tag)',
      '    return text, vault              # the vault never leaves Tokyo',
      '',
      'def unmask(text, vault):',
      '    for tag, value in vault.items():',
      '        text = text.replace(tag, value)',
      '    return text',
      '',
      'msg = latest_message_only(ticket)   # 2400 -> 900 tokens',
      'safe, vault = mask(msg, crm.known_pii(ticket))',
      'resp = client.chat(model="medium", system=SYSTEM,   # region: per contract',
      '                   messages=[{"role": "user", "content": safe}],',
      '                   max_tokens=400)',
      'draft = unmask(resp.text, vault)',
      'log(req=ticket.id, tokens=resp.usage.input_tokens)  # never the text',
      '',
      '# questionnaire: 8 questions, every answer with evidence',
      'ANSWERS = {"training": "API terms §..., checked 2026-12",',
      '           "appi_transfer": "legal review 2026-12"}'
    ].join('\n'),
    html: svg(
      wire(P + DP + 'w0', 'M148,206 L162,206', {}) +
      wire(P + DP + 'w1', 'M284,206 L298,206', {})
    ) +
      I(P + DP + 'mail', 14, 14, '<div class="hd" id="' + P + DP + 'mailh">–</div><div class="taiapis-p-mailt">' + dpMail + '</div>', { w: 420, cls: 'card gray hidden' }) +
      I(P + DP + 'n0', 14, 176, '<b>PaperKite アプリ</b><small>東京リージョン</small>', { w: 134, h: 60, cls: 'taiapis-p-node blue hidden' }) +
      I(P + DP + 'n1', 162, 176, '<b>マスク / 復元</b><small>対応表はここに残る</small>', { w: 122, h: 60, cls: 'taiapis-p-node blue hidden' }) +
      I(P + DP + 'n2', 298, 176, '<b>モデル API</b><small id="' + P + DP + 'n2s">地域は？</small>', { w: 136, h: 60, cls: 'taiapis-p-node amber hidden' }) +
      I(P + DP + 'note', 14, 252, '<span id="' + P + DP + 'notet">–</span>', { w: 420, cls: 'taiapis-p-note blue hidden' }) +
      I(P + DP + 'ql', 452, 14, '<div class="hd">顧客のチェックシート · <span id="' + P + DP + 'qc">0 / 8</span></div>' +
        DP_Q.map(function (qq, i) {
          return '<div class="taiapis-p-q gray" id="' + P + DP + 'q' + i + '"><b>' + qq[0] + '</b><small id="' + P + DP + 'q' + i + 'a">未回答</small></div>';
        }).join(''), { w: 334, cls: 'card gray hidden' }) +
      I(P + DP + 'ans', 14, 352, '<span class="chip green">回答書 v1 · 日本語</span> <span class="chip blue">構成図</span> <span class="chip blue">契約条項</span> <span class="chip blue">マスクのテスト</span>', { w: 420, cls: 'taiapis-p-ansrow hidden' }) +
      moral(DP + 'moral', '最小化・マスク・契約確認、そして書面で回答'),
    steps: steps(10, dpRender,
      [[0], [24], [24], [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17], [26, 27, 28], [26, 33], [30], [34], [32, 33, 34], [25, 29]],
      ['東京の保険会社<b>星空保険</b>が、PaperKite の返信下書き機能を月 ' + fmt(DP_MONTH) + ' 通の顧客メールに使いたいと考えています。まず情報セキュリティ部門から<b>チェックシート</b>が届きます。',
        '最初の質問はいつも<b>「どのデータが社外に出るのか？」</b>です。メール1通を、PaperKite のアプリからモデル提供元まで、そして戻りまでたどります。',
        '<b>送る量を減らす</b>。下書きに要るのは最新メッセージだけなので、履歴と添付は社内に残します: ' + fmt(DP_FULL) + ' → <b>' + fmt(DP_MIN) + '</b> トークン。',
        '呼び出しの前に<b>マスク</b>: 氏名・メール・電話・証券番号・住所がタグになります。元に戻す対応表は PaperKite の外に出ません。',
        '<b>どこで処理されるか？</b> アプリのデータは東京リージョンにあります。モデル呼び出しについての正直な答えは、推測ではなく<b>契約</b>に書かれていることです。',
        '<b>学習と保存期間</b>は契約の問題です。提供元のAPI規約とデータ処理契約を確認し、引用して答えます。',
        '<b>誰が見られるか？</b> ログにはIDとトークン数だけで本文はなく、アクセスはロールベースで監査されます。',
        '日本の<b>個人情報保護法</b>（APPI）は個人データの扱いを定めています。海外での処理には注意が要るので、移転は<b>法務が確認</b>します。',
        '8問すべてに<b>日本語で</b>、根拠付きで回答しました。日本企業の審査は丁寧です。漏れのない書面の回答は、デモよりも早く信頼を築きます。',
        '信頼こそが機能です。最初の呼び出しの前に、<b>最小化し、マスクし、契約を確認し、書面で答えること</b>。'],
      [3600, 3200, 3400, 3800, 3600, 3400, 3200, 3800, 3600, 3400])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ai-in-production': {
      facts: [['機能フラグ', 'テナントやユーザーグループごとのスイッチ。段階リリースと緊急停止に使う'],
        ['構造化ログ', 'リクエストごとに1レコード: ID・モデル・トークン・レイテンシ・コスト・結果。生の個人情報は入れない'],
        ['p95 レイテンシ', '95%のリクエストが収まる時間。平均が隠す遅い裾を見せる'],
        ['評価セット', '合否チェック付きの現実的なケースの固定セット。プロンプトやモデルを変えるたびに実行する'],
        ['フォールバックの連鎖', '呼び出しが失敗・遅延したときの手順: 小さいモデル、定型の返信、人']],
      pitfalls: ['「デバッグ用」にプロンプトと返信を丸ごとログに残し、個人情報をあらゆるログ基盤にコピーしてしまう。',
        '平均レイテンシだけを見て、最も遅い5%のユーザーが見えなくなる。',
        '評価セットを回さずに本番のプロンプトを変え、気づかない劣化を出してしまう。',
        'モデル呼び出しにタイムアウトがなく、遅い応答1つでサポート担当が1分止まる。'],
      uses: ['人の担当者が直して送る返信を下書きするサポートツール。',
        '段階リリース: テナントの5% → 25% → 100%、段階ごとにエラー率とコストを確認。',
        '週次の品質レビュー: ログの結果を抜き取り、失敗例を評価セットに追加。'],
      interview: [{ q: 'AI機能のダッシュボードには何を載せますか？', a: 'リクエスト数、エラー率とタイムアウト率、p50/p95 レイテンシ、1日あたりと1件あたりのコスト、フォールバック率、そして少ない修正で送られた下書きの割合などの品質指標です。' },
        { q: 'プロンプトを安全に変えるには？', a: '新しいプロンプトで評価セットを実行し、本番と比べ、ゲートを超えたときだけ出します。リリースはフラグの後ろで、ダッシュボードを見ながら進めます。' }]
    },
    'cost-spike': {
      facts: [['暴走ループ', 'ステップ上限なしにツールを呼び続けるエージェント。呼び出しのたびに膨らむ文脈を再送する'],
        ['ステップ上限', '会話あたりのモデル/ツール呼び出し回数の上限。最悪ケースのコストを抑える'],
        ['緊急停止スイッチ', 'デプロイなしで数秒で機能を止めるフラグ'],
        ['非難しない振り返り', '何が起き、なぜ起こり得たかを書いたレビュー。責めるのではなく、担当付きの対策を決める'],
        ['テナント別の上限', '顧客ごとの日次トークン・費用の上限。1テナントや1つのバグで予算を使い切らせない']],
      pitfalls: ['日次の予算アラートだけ: 誰かが気づくまで、急増がほぼ1日続く。',
        '被害を止める前にコードを直そうとする。まず緩和（フラグOFF）、それから修正。',
        'コストを月の合計でしか記録せず、機能別・テナント別に分けられない。',
        '止めて人に引き継がず、ツールエラーを永遠に再試行する。'],
      uses: ['先週の同じ時間帯と比べる毎時の費用アラート。',
        '最大ステップ数と会話ごとの予算を設定できるエージェントフレームワーク。',
        'ツールが常に失敗する負荷テストや評価ケースで、ループが止まることを確かめる。'],
      interview: [{ q: '一晩で費用が3倍になりました。まず何をしますか？', a: '機能別のトークンログでどの機能・テナントかを特定し、フラグか上限で被害を止めます。その後、根本原因を調べて直し、再発防止策を含む振り返りを書きます。' },
        { q: 'ツール呼び出しのループが「回数 × 固定価格」より高くつくのはなぜですか？', a: '呼び出しのたびに会話全体を再送し、その会話はツールの結果ごとに膨らみます。だから入力トークンはステップ数のおよそ2乗で増えます。' }]
    },
    'jp-data-privacy': {
      facts: [['個人情報保護法（APPI）', '日本の個人情報の保護に関する法律。個人情報保護委員会（PPC）が所管'],
        ['越境移転', '海外の受領者への個人データの提供には、個人情報保護法上の注意が要る。ルート（例: 同意、相当措置）は法務が判断する'],
        ['データ最小化', 'タスクに必要な項目だけを送る。データが少ないほどリスクもコストも下がる'],
        ['マスキング（仮名化）', '呼び出し前に個人情報をタグに置き換え、後で戻す。完璧にはならない'],
        ['DPA', 'データ処理契約: データの利用・保存・場所・削除についての契約条件']],
      pitfalls: ['API規約やDPAを読まずに「提供元はデータを一切保存しない」と約束する。',
        'マスクを完全だと思い込む。自由記述の細部（珍しい病名、通りの名前）でも人は特定できる。',
        '日本語のチェックシートに英語だけで、あるいは根拠のない曖昧な答えで回答する。',
        'モデルには最新メッセージしか要らないのに、チケットの履歴を丸ごと送る。'],
      uses: ['日本企業が契約する前のセキュリティチェックシート。',
        '契約の一部として、提供元の地域と保存設定を選ぶ。',
        'データが通るすべてのシステムを示すデータフロー図。一般的な学習用の情報であり、法的助言ではありません。'],
      interview: [{ q: '日本の顧客に「自社データがモデルの学習に使われるか」と聞かれました。どう答えますか？', a: '記憶で答えないこと。提供元の現在のAPI規約とDPAを確認し、条項を引用して日付を記し、どの設定（保存、地域）にしているかを伝えます。' },
        { q: 'モデルAPIに送る個人情報をどう減らしますか？', a: '入力をタスクに必要な分だけに絞り、識別子は社内に置いた対応表で戻せるタグにマスクし、本文をログに残さず、テストセットでマスクの再現率を測ります。' }]
    }
  });
})();
