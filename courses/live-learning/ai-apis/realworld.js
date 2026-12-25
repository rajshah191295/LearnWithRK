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
  var PR_EV = [['v7 · live', 184], ['v8 · new prompt', 171], ['v8b · fixed', 188]];
  var PR_EVP = PR_EV.map(function (e) { return e[1] / PR_EVAL_N; });
  must(PR_COST.toFixed(4) === '0.0099' && PR_SMALL.toFixed(6) === '0.000825' && PR_P95 === 4200 && PR_AVG === 2705 &&
    PR_DAY.toFixed(2) === '11.88' && (PR_ERR / PR_REQ).toFixed(3) === '0.015' &&
    PR_EVP.map(function (v) { return v.toFixed(3); }).join() === '0.920,0.855,0.940', 'production data');
  var PR_NODE = [
    ['support agent', 'ticket #4821'],
    ['feature flag', 'on for ' + pc(PR_ROLL, 0) + ' of tenants'],
    ['mask PII', 'name, email → tags'],
    ['model · medium', fmt(PR_IN) + ' in · ' + PR_OUT + ' out'],
    ['log line', money(PR_COST, 4) + ' · ' + fmt(PR_MS) + ' ms'],
    ['draft shown', 'agent edits, then sends']
  ];
  var PR_NX = function (k) { return 14 + k * 130; };
  var prN = range(6).map(function (k) { return P + PR + 'n' + k; });
  var prW = range(5).map(function (k) { return P + PR + 'w' + k; });
  var prLog = [['req_id', 'r-90417'], ['tenant', 't-112'], ['model', 'medium'], ['tokens in / out', fmt(PR_IN) + ' / ' + PR_OUT],
    ['latency', fmt(PR_MS) + ' ms'], ['cost', money(PR_COST, 4)], ['outcome', 'ok'], ['ticket text', 'not stored']];
  var prTile = [['p95 latency', fmt(PR_P95) + ' ms', 'avg ' + fmt(PR_AVG) + ' ms hides the tail'],
    ['error rate', pc(PR_ERR / PR_REQ), PR_ERR + ' of ' + fmt(PR_REQ) + ' requests'],
    ['cost / day', money(PR_DAY, 2), fmt(PR_REQ) + ' × ' + money(PR_COST, 4)]];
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
    var notes = ['Each box is a place where the feature can be <b>switched off, checked or measured</b>.',
      'Rollout: start with ' + pc(PR_ROLL, 0) + ' of tenants. The flag is also the <b>kill switch</b>.',
      '“Taro Yamada, taro@example.jp” → <b>[NAME_1], [EMAIL_1]</b> before anything leaves PaperKite.',
      fmt(PR_IN) + ' × $3 + ' + PR_OUT + ' × $15 per 1M tokens = <b>' + money(PR_COST, 4) + '</b> for this draft (example prices).'];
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
    a.text(P + PR + 'n3s', k === 6 ? 'no answer in ' + PR_TIMEOUT + ' s' : PR_NODE[3][1]);
    if (k >= 6) { a.add(q2(['fw0', 'fw1']), 'drawn'); } else { a.rm(q2(['fw0', 'fw1']), 'drawn'); }
    tone(a, q2(['fb0', 'fb1']), k === 6 ? 'amber' : 'gray');
    tone(a, q2(['t0', 't1', 't2']), k === 5 ? 'green' : 'blue');
    a.rm(q2(['t0', 't1', 't2', 'ev']), 'glow');
    if (k === 5) a.add(q2(['t0']), 'glow');
    PR_EV.forEach(function (e, i) {
      var pass = PR_EVP[i] >= PR_GATE;
      a.css(P + PR + 'ev' + i + 'b', 'width', pc(PR_EVP[i]));
      tone(a, P + PR + 'ev' + i, pass ? 'green' : 'red');
      a.text(P + PR + 'ev' + i + 'v', pc(PR_EVP[i]) + (pass ? ' · ship' : ' · blocked'));
    });
    if (k === 7) a.add(q2(['ev1']), 'glow'); else a.rm(q2(['ev1']), 'glow');
    if (k === 8) a.add(q2(['ev2']), 'glow'); else a.rm(q2(['ev2']), 'glow');
    if (!a.instant) {
      if (k <= 4 && k >= 1) a.send(prN[k - 1], prN[k], k === 3 ? 'masked' : 'req', '');
      if (k === 0) a.send(prN[0], prN[1], 'req', '');
      if (k === 6) a.send(prN[3], q2(['fb0'])[0], 'retry', 'bad');
    }
  };

  S.push({
    level: 'pro', id: 'ai-in-production', title: 'An AI Feature in Production', pillar: 'Operations', file: 'prod.py',
    tag: 'A demo calls a model; a <b>production feature</b> wraps every call in a flag, masking, logs, dashboards, fallbacks and an <b>eval gate</b> before any change ships.',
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
      I(P + PR + 'fb0', PR_NX(3), 104, '<b>small model</b><small>' + money(PR_SMALL, 6) + ' / draft</small>', { w: 114, h: 46, cls: 'taiapis-p-node gray hidden' }) +
      I(P + PR + 'fb1', PR_NX(4) + 14, 104, '<b>canned reply</b><small>+ route to a human</small>', { w: 150, h: 46, cls: 'taiapis-p-node gray hidden' }) +
      I(P + PR + 'fbl', 14, 112, 'fallback when the call times out (' + PR_TIMEOUT + ' s) or fails →', { w: 370, cls: 'taiapis-p-tiny taiapis-p-right hidden' }) +
      I(P + PR + 'log', 14, 166, '<div class="hd">one log line per request</div>' +
        prLog.map(function (r, i) { return '<div class="taiapis-p-kv' + (i === prLog.length - 1 ? ' taiapis-p-safe' : '') + '"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>'; }).join(''),
        { w: 300, cls: 'card purple hidden' }) +
      prTile.map(function (t, i) {
        return I(P + PR + 't' + i, 330 + i * 152, 166, '<i>' + t[0] + '</i><b>' + t[1] + '</b><small>' + t[2] + '</small>', { w: 144, h: 84, cls: 'taiapis-p-tile blue hidden' });
      }).join('') +
      I(P + PR + 'ev', 330, 262, '<div class="hd">eval gate · ' + PR_EVAL_N + ' cases · pass ≥ ' + pc(PR_GATE, 0) + '</div>', { w: 448, h: 126, cls: 'card amber hidden' }) +
      PR_EV.map(function (e, i) {
        return I(P + PR + 'ev' + i, 342, 294 + i * 30, '<span class="taiapis-p-evn">' + e[0] + '</span><span class="taiapis-p-evbar"><i id="' + P + PR + 'ev' + i + 'b"></i><u style="left:' + pc(PR_GATE, 0) + '"></u></span><b id="' + P + PR + 'ev' + i + 'v">–</b>',
          { w: 424, h: 24, cls: 'taiapis-p-evrow gray hidden' });
      }).join('') +
      I(P + PR + 'note', 330, 166, '<span id="' + P + PR + 'notet">–</span>', { w: 448, cls: 'taiapis-p-note blue hidden' }) +
      moral(PR + 'moral', 'Flag it, mask it, log it, measure it, and gate every change on evals'),
    steps: steps(10, prRender,
      [[7], [8, 9], [10], [11, 14, 15, 16], [17, 18, 19, 20, 21, 22], [28, 29, 30], [11, 24, 25, 26], [32, 33, 34], [34], [8, 34]],
      ['An agent clicks <b>Draft reply</b> on a ticket. In production the request does not go straight to the model: it passes a chain of <b>checkpoints</b>.',
        'First a <b>feature flag</b>. The drafter is on for ' + pc(PR_ROLL, 0) + ' of tenants, and the same flag is the <b>kill switch</b> if something goes wrong.',
        'Then <b>mask personal data</b>: names and emails become tags like [NAME_1]. The model still writes a good reply without them.',
        'The model call: ' + fmt(PR_IN) + ' input and ' + PR_OUT + ' output tokens on the medium tier cost <b>' + money(PR_COST, 4) + '</b> at example prices.',
        'Every request writes <b>one structured log line</b>: ids, model, tokens, latency, cost, outcome. <b>Not</b> the ticket text, so logs hold no raw personal data.',
        'Logs feed a <b>dashboard</b>. Watch <b>p95</b> latency, not the average: the average is ' + fmt(PR_AVG) + ' ms, but 1 in 20 agents waits ' + fmt(PR_P95) + ' ms or more.',
        'When the model does not answer in ' + PR_TIMEOUT + ' s, <b>fall back</b>: try the small model, then a canned reply and a human. The agent is never stuck.',
        'A teammate improves the prompt. Before it ships, the <b>eval set</b> of ' + PR_EVAL_N + ' real-style tickets runs: <b>' + PR_EV[1][1] + ' / ' + PR_EVAL_N + '</b> = ' + pc(PR_EVP[1]) + ', below the ' + pc(PR_GATE, 0) + ' gate. Blocked.',
        'They fix the regression: <b>' + PR_EV[2][1] + ' / ' + PR_EVAL_N + '</b> = ' + pc(PR_EVP[2]) + ', better than the live ' + pc(PR_EVP[0]) + '. It ships <b>behind the flag</b>, tenant group by group.',
        'A production AI feature is ordinary engineering: <b>switches, logs, numbers and tests</b> around one API call.'],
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
  var CS_FEAT = [['reply drafts', '2,100', 96], ['summaries', '1,400', 27], ['order agent', fmt(csTin(CS_LOOP) + CS_LOOP * CS_OUTP), CS_AGENT[8]]];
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
  var CS_TL = [['D9 10:00', 'order agent ships, no step cap'],
    ['D10 09:00', 'daily budget alert: D9 = ' + money(CS_DAY[8]) + ' > ' + money(CS_ALERT)],
    ['D10 09:20', 'per-feature logs point at the order agent'],
    ['D10 09:36', 'flag off: the spend stops'],
    ['D10 15:00', 'fix: max ' + CS_CAP + ' tool steps, stop on errors'],
    ['D11', 'flag on again: ' + money(CS_DAY[10]) + ' / day'],
    ['D12', 'blameless postmortem, 4 actions']];
  var CS_PV = ['hourly alert at 1.5× baseline', 'per-tenant daily token quota', 'max_tokens on every call', 'eval case: the tool always fails'];
  var csBars = range(11).map(function (i) { return [P + CS + 'b' + i, P + CS + 'a' + i, P + CS + 'v' + i]; });
  var csTL = range(CS_TL.length).map(function (i) { return P + CS + 'e' + i; });
  var csAll = [].concat.apply([], csBars).concat(csTL).concat(['tl', 'thl', 'ft', 'tr', 'wc', 'pv', 'note', 'moral'].map(function (x) { return P + CS + x; }));
  var csLines = [];
  csLines.push(I(P + CS + 'ft', 14, 306, '<div class="taiapis-p-ftr taiapis-p-fth"><span>feature</span><span>tokens / request</span><span>$ on D9</span></div>' +
    CS_FEAT.map(function (f, i) {
      return '<div class="taiapis-p-ftr' + (i === 2 ? ' taiapis-p-bad' : '') + '"><span>' + f[0] + '</span><span>' + f[1] + (i === 2 ? ' <i>planned ' + fmt(csTin(CS_PLAN) + CS_PLAN * CS_OUTP) + '</i>' : '') + '</span><span>' + money(f[2], 2) + '</span></div>';
    }).join(''), { w: 772, cls: 'taiapis-p-panel hidden' }));
  var trMax = CS_BASE + CS_GROW * CS_LOOP;
  csLines.push(I(P + CS + 'tr', 14, 306, '<div class="taiapis-p-trl">one conversation · input tokens per call<br><b>' + fmt(CS_BASE + CS_GROW) + ' → ' + fmt(trMax) + '</b> · ' + CS_LOOP + ' calls · <b>' + money(CS_C_LOOP, 3) + '</b></div>' +
    '<div class="taiapis-p-trb">' + range(CS_LOOP).map(function (k) {
      return '<i style="height:' + Math.round(70 * (CS_BASE + CS_GROW * (k + 1)) / trMax) + 'px"' + (k < CS_CAP ? ' class="ok"' : '') + '></i>';
    }).join('') + '</div>', { w: 772, h: 84, cls: 'taiapis-p-panel taiapis-p-trace hidden' }));
  csLines.push(I(P + CS + 'wc', 14, 306,
    '<div class="taiapis-p-wcc red"><i>no cap · tool keeps failing</i><b>' + money(CS_C_LOOP, 3) + '</b><small>' + CS_LOOP + ' calls / conversation</small></div>' +
    '<div class="taiapis-p-wcc green"><i>cap ' + CS_CAP + ' · worst case</i><b>' + money(CS_C_CAP, 3) + '</b><small>' + (CS_C_LOOP / CS_C_CAP).toFixed(0) + '× less</small></div>' +
    '<div class="taiapis-p-wcc blue"><i>planned path</i><b>' + money(CS_C_PLAN, 3) + '</b><small>' + CS_PLAN + ' tool steps</small></div>', { w: 772, cls: 'taiapis-p-panel taiapis-p-wc hidden' }));
  csLines.push(I(P + CS + 'pv', 14, 306, '<div class="taiapis-p-trl">prevent it next time</div><div class="taiapis-p-chips">' +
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
      0: 'Normal days: about <b>' + money(CS_BASEAVG, 2) + '</b> a day for drafts and summaries. The budget alert fires above <b>' + money(CS_ALERT) + '</b> a day.',
      1: 'The new order agent ships at 10:00. The day closes at <b>' + money(CS_DAY[8], 2) + '</b>, but the alert only checks <b>yesterday’s</b> total, next morning.',
      2: 'Alert! D9 cost <b>' + (CS_DAY[8] / CS_BASEAVG).toFixed(1) + '×</b> a normal day. Mitigate first, investigate second, but first find <b>which feature</b>.',
      5: 'Flag off at 09:36: D10 stops at <b>' + money(CS_DAY[9], 2) + '</b>. Loop cost: <b>' + money(CS_WASTE, 2) + '</b> for ' + (CS_D9 + CS_D10) + ' conversations, against a plan of ' + money(CS_SHOULD, 2) + '.',
      7: 'D11 with the fix and the flag back on: <b>' + money(CS_DAY[10], 2) + '</b>. The agent adds ' + money(CS_AGENT[10], 2) + ' a day, as planned.'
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
    level: 'pro', id: 'cost-spike', title: 'Incident: The Cost Spike', pillar: 'Incident', file: 'incident.py',
    tag: 'A new tool-calling agent with <b>no step cap</b> meets a broken tool and loops, resending a growing context. Detect, find, <b>mitigate</b>, fix, then make it impossible next time.',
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
      I(P + CS + 'tl', 486, 10, '<div class="hd">incident timeline</div>' + CS_TL.map(function (e, i) {
        return '<div class="taiapis-p-ev hidden" id="' + P + CS + 'e' + i + '"><b>' + e[0] + '</b><span>' + e[1] + '</span></div>';
      }).join(''), { w: 300, h: 286, cls: 'card gray hidden' }) +
      I(P + CS + 'thl', 22, CS_Y0 - csH(CS_ALERT) - 18, 'alert line ' + money(CS_ALERT) + ' / day', { cls: 'taiapis-p-tiny taiapis-p-redt hidden' }) +
      range(11).map(function (i) {
        return I(P + CS + 'b' + i, csX(i), CS_Y0, '', { w: 28, h: 0, cls: 'taiapis-p-bar blue hidden' }) +
          I(P + CS + 'a' + i, csX(i), CS_Y0, '', { w: 28, h: 0, cls: 'taiapis-p-bar red hidden' }) +
          I(P + CS + 'v' + i, csX(i) - 8, CS_Y0 - 18, '–', { w: 44, cls: 'taiapis-p-tiny taiapis-p-center hidden' });
      }).join('') +
      I(P + CS + 'ax', 14, CS_Y0, '<span class="taiapis-p-axis">' + range(11).map(function (i) { return '<i style="left:' + (csX(i) - 14) + 'px">D' + (i + 1) + '</i>'; }).join('') + '</span>', { w: 456, h: 22, cls: 'taiapis-p-axisrow' }) +
      I(P + CS + 'cap', 14, 10, '<span class="region-l">daily model spend · $ · drafts + summaries (blue), order agent (red)</span>', { w: 456, h: 18, cls: 'taiapis-p-cap' }) +
      csLines.join('') +
      moral(CS + 'moral', 'Cap every loop, alert by the hour, and keep a kill switch'),
    steps: steps(10, csRender,
      [[0], [2, 5, 6], [26, 27], [5, 6], [9, 10, 14, 19, 23], [2], [2, 3, 10, 11, 12, 13, 24], [22], [6, 26, 27], [2, 26, 27]],
      ['PaperKite’s model spend is steady at about <b>' + money(CS_BASEAVG) + ' a day</b>. The budget alert line is ' + money(CS_ALERT) + ' a day.',
        'Day 9, 10:00: a new <b>order agent</b> ships. It calls an order-lookup tool in a loop, and the loop has <b>no step cap</b>. Spend that day: ' + money(CS_DAY[8]) + '.',
        'Day 10, 09:00: the <b>daily</b> alert fires, almost a day late. First question: <b>which feature</b>?',
        'Per-feature token logs answer in minutes: the order agent uses <b>' + CS_FEAT[2][1] + '</b> tokens per conversation instead of the planned ' + fmt(csTin(CS_PLAN) + CS_PLAN * CS_OUTP) + '.',
        'Root cause: a key rotation broke the tool (401). The model keeps retrying, and <b>each call resends the whole growing context</b>, ' + CS_LOOP + ' calls per conversation.',
        '<b>Mitigate before you fix</b>: turn the flag off at 09:36. Customers lose the agent for a few hours; the spend stops at once.',
        'The fix: a <b>step cap</b> of ' + CS_CAP + ' and stop after 2 tool errors, handing over to a human. Worst case drops from ' + money(CS_C_LOOP, 3) + ' to <b>' + money(CS_C_CAP, 3) + '</b> per conversation.',
        'Day 11: flag on again, the tool fixed, spend back to <b>' + money(CS_DAY[10]) + '</b>, as planned.',
        'The <b>blameless postmortem</b> asks why it was possible, not who did it: hourly alerts, per-tenant quotas, max_tokens everywhere, and an eval case where the tool always fails.',
        'Loops multiply cost. <b>Bound every loop, watch spend by the hour, and keep a kill switch.</b>'],
      [3200, 3600, 3200, 3600, 3800, 3400, 3800, 3000, 3800, 3600])
  });

  /* ======================= 3. Data privacy for Japanese enterprise clients ======================= */
  var DP = 'dp-';
  var DP_PII = [['NAME', 'Taro Yamada'], ['EMAIL', 't.yamada@example.jp'], ['PHONE', '090-1234-5678'], ['POLICY', 'HZ-448812'], ['ADDRESS', '2-3-1 Nishi, Chuo-ku']];
  var DP_MAIL = 'From: {0} ({1}, {2}). Policy {3}: I moved to {4}. Please update my address and tell me if my premium changes.';
  var DP_FULL = 2400, DP_MIN = 900, DP_MONTH = 40000;
  var DP_ITEMS = 3400, DP_FOUND = 3366;
  var DP_Q = [['What data leaves our systems?', 'latest message only, masked'],
    ['Where is it processed and stored?', 'app data: Tokyo region; model: region per contract'],
    ['Does the provider train on it?', 'checked in the API terms / DPA, in writing'],
    ['How long is it kept?', 'retention per contract; our logs: no text'],
    ['Is personal data masked?', 'yes: 5 types, recall ' + pc(DP_FOUND / DP_ITEMS)],
    ['Who can see logs and prompts?', 'role-based access, audit log'],
    ['Cross-border transfer (APPI)?', 'reviewed by legal; privacy notice updated'],
    ['Incident contact and deletion on exit?', 'named contact; deletion procedure']];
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
    a.text(P + DP + 'mailh', k >= 2 ? 'sent: latest message only · ' + fmt(DP_MIN) + ' tokens (was ' + fmt(DP_FULL) + ')' : 'customer email · full ticket ' + fmt(DP_FULL) + ' tokens');
    var notes = {
      1: 'The red parts are <b>personal information</b>. Without changes, all of it would travel to the model provider with every draft.',
      2: '<b>Minimise</b>: send only the latest message, not the whole history and attachments. ' + fmt(DP_FULL) + ' → ' + fmt(DP_MIN) + ' tokens: <b>' + pc(1 - DP_MIN / DP_FULL, 1) + '</b> less data (and cost).',
      3: '<b>Mask</b> 5 types before the call and unmask in PaperKite after it. Test: <b>' + fmt(DP_FOUND) + ' / ' + fmt(DP_ITEMS) + '</b> items caught (' + pc(DP_FOUND / DP_ITEMS) + '). ' + (DP_ITEMS - DP_FOUND) + ' slipped through, so masking lowers risk; it does not remove it.',
      4: '<b>Where</b>: PaperKite stores data in a Tokyo region. For the model, use a Japan region <b>if the contract offers one</b>, and write down the real answer.',
      5: '<b>Training and retention</b>: do not guess. Check the provider’s API terms and data processing agreement, and quote the clause in the answer.',
      6: '<b>Access</b>: logs keep ids, tokens and cost, never the email text. Role-based access and an audit log show who looked at what.',
      7: '<b>APPI</b>: if personal data is processed abroad, ask legal which route applies (for example consent, or equivalent measures by the recipient) and update the privacy notice.',
      8: 'Answer the questionnaire <b>in Japanese</b>, with evidence: the data-flow diagram, contract clauses and the masking test. General education, not legal advice.'
    };
    if (notes[k]) a.text(P + DP + 'notet', notes[k]);
    tone(a, P + DP + 'note', k === 1 ? 'red' : k === 7 ? 'amber' : 'blue');
    tone(a, P + DP + 'n1', k === 3 ? 'green' : 'blue');
    a.text(P + DP + 'n2s', k >= 4 ? 'region per contract' : 'region?');
    tone(a, P + DP + 'n2', k === 4 ? 'green' : k >= 4 ? 'blue' : 'amber');
    var done = DP_STEP_Q[k];
    DP_Q.forEach(function (qq, i) {
      var ok = done.indexOf(i) >= 0;
      tone(a, dpQ[i], ok ? 'green' : 'gray');
      a.text(dpQ[i] + 'a', ok ? qq[1] : 'open');
      a.rm(dpQ[i], 'glow');
    });
    var fresh = done.filter(function (i) { return (k ? DP_STEP_Q[k - 1] : []).indexOf(i) < 0; });
    fresh.forEach(function (i) { a.add(dpQ[i], 'glow'); });
    a.text(P + DP + 'qc', done.length + ' / ' + DP_Q.length);
    if (!a.instant && k === 3) a.send(P + DP + 'n0', P + DP + 'n1', '[NAME_1]', 'ok');
    if (!a.instant && k === 4) a.send(P + DP + 'n1', P + DP + 'n2', fmt(DP_MIN) + ' tokens', 'ok');
  };

  S.push({
    level: 'pro', id: 'jp-data-privacy', title: 'Data Privacy for Japanese Enterprise Clients', pillar: 'Trust', file: 'privacy.py',
    tag: 'A Tokyo insurer will not approve an AI feature until it knows <b>what data leaves, where it goes and how long it stays</b>. Minimise, mask, check the contract, and answer in writing.',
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
      I(P + DP + 'n0', 14, 176, '<b>PaperKite app</b><small>Tokyo region</small>', { w: 134, h: 60, cls: 'taiapis-p-node blue hidden' }) +
      I(P + DP + 'n1', 162, 176, '<b>mask / unmask</b><small>vault stays here</small>', { w: 122, h: 60, cls: 'taiapis-p-node blue hidden' }) +
      I(P + DP + 'n2', 298, 176, '<b>model API</b><small id="' + P + DP + 'n2s">region?</small>', { w: 136, h: 60, cls: 'taiapis-p-node amber hidden' }) +
      I(P + DP + 'note', 14, 252, '<span id="' + P + DP + 'notet">–</span>', { w: 420, cls: 'taiapis-p-note blue hidden' }) +
      I(P + DP + 'ql', 452, 14, '<div class="hd">client questionnaire · <span id="' + P + DP + 'qc">0 / 8</span></div>' +
        DP_Q.map(function (qq, i) {
          return '<div class="taiapis-p-q gray" id="' + P + DP + 'q' + i + '"><b>' + qq[0] + '</b><small id="' + P + DP + 'q' + i + 'a">open</small></div>';
        }).join(''), { w: 334, cls: 'card gray hidden' }) +
      I(P + DP + 'ans', 14, 352, '<span class="chip green">回答書 v1 · in Japanese</span> <span class="chip blue">diagram</span> <span class="chip blue">contract clauses</span> <span class="chip blue">masking test</span>', { w: 420, cls: 'taiapis-p-ansrow hidden' }) +
      moral(DP + 'moral', 'Minimise, mask, check the contract, and answer in writing'),
    steps: steps(10, dpRender,
      [[0], [24], [24], [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17], [26, 27, 28], [26, 33], [30], [34], [32, 33, 34], [25, 29]],
      ['<b>Hoshizora Insurance</b>, a Tokyo insurer, wants PaperKite’s reply drafter for ' + fmt(DP_MONTH) + ' customer emails a month. First their InfoSec team sends a <b>questionnaire</b>.',
        'Question 1 is always: <b>what data leaves our systems?</b> Trace one email: from PaperKite’s app to the model provider and back.',
        '<b>Send less</b>. The draft only needs the latest message, so the history and attachments stay home: ' + fmt(DP_FULL) + ' → <b>' + fmt(DP_MIN) + '</b> tokens.',
        '<b>Mask</b> before the call: name, email, phone, policy number and address become tags. The vault that maps them back never leaves PaperKite.',
        '<b>Where is it processed?</b> App data sits in a Tokyo region. For the model call, the honest answer is whatever the <b>contract</b> says, not a guess.',
        '<b>Training and retention</b> are contract questions. Check the provider’s API terms and data processing agreement, and quote them.',
        '<b>Who can see it?</b> Logs keep ids and token counts, never the text; access is role-based and audited.',
        'Japan’s <b>APPI</b> (the Act on the Protection of Personal Information) governs personal data. Processing it abroad needs care, so <b>legal reviews</b> the transfer.',
        'All 8 answered, <b>in Japanese</b>, each with evidence. Japanese enterprise reviews are thorough; complete written answers build trust faster than a demo.',
        'Trust is the feature. <b>Minimise, mask, check the contract, and answer in writing</b> before the first call.'],
      [3600, 3200, 3400, 3800, 3600, 3400, 3200, 3800, 3600, 3400])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ai-in-production': {
      facts: [['Feature flag', 'A switch per tenant or user group; used for gradual rollout and as a kill switch'],
        ['Structured log', 'One record per request: ids, model, tokens, latency, cost, outcome; no raw personal data'],
        ['p95 latency', 'The time 95% of requests stay under; it shows the slow tail that averages hide'],
        ['Eval set', 'A fixed set of realistic cases with pass/fail checks, run before every prompt or model change'],
        ['Fallback chain', 'What happens when the call fails or is slow: a smaller model, a canned reply, a human']],
      pitfalls: ['Logging full prompts and replies “for debugging”, which copies personal data into every log system.',
        'Watching only average latency, so the slowest 5% of users are invisible.',
        'Changing a prompt in production without re-running the eval set, so a quiet regression ships.',
        'No timeout on the model call, so one slow response blocks a support agent for a minute.'],
      uses: ['Support tools that draft replies for human agents to edit and send.',
        'Gradual rollouts: 5% → 25% → 100% of tenants, watching error rate and cost per step.',
        'Weekly quality review: sample logged outcomes and add failures to the eval set.'],
      interview: [{ q: 'What would you put on the dashboard for an AI feature?', a: 'Request volume, error and timeout rate, p50/p95 latency, cost per day and per request, fallback rate, and a quality signal such as the share of drafts sent with few edits.' },
        { q: 'How do you change a prompt safely?', a: 'Run the eval set against the new prompt, compare with the live one, ship only above the gate, and roll out behind a flag while watching the dashboard.' }]
    },
    'cost-spike': {
      facts: [['Runaway loop', 'An agent that keeps calling tools without a step cap; each call resends the growing context'],
        ['Step cap', 'A maximum number of model/tool turns per conversation; bounds the worst-case cost'],
        ['Kill switch', 'A flag that turns a feature off in seconds without a deploy'],
        ['Blameless postmortem', 'A written review of what happened and why it was possible, with owned actions, not blame'],
        ['Per-tenant quota', 'A daily token or spend limit per customer, so one tenant or bug cannot use the whole budget']],
      pitfalls: ['Only a daily budget alert: the spike runs for most of a day before anyone sees it.',
        'Fixing the code before stopping the bleeding; mitigate first (flag off), then fix.',
        'Costs logged only as a monthly total, with no per-feature or per-tenant split.',
        'Retrying tool errors forever instead of stopping and handing over to a human.'],
      uses: ['Hourly spend alerts compared with the same hour last week.',
        'Agent frameworks with a max-steps setting and a budget per conversation.',
        'Load tests and eval cases where a tool always fails, to prove the loop stops.'],
      interview: [{ q: 'Spend tripled overnight. What do you do first?', a: 'Find which feature or tenant from per-feature token logs, stop the bleeding with the flag or a quota, then investigate the root cause and fix it, and write a postmortem with prevention actions.' },
        { q: 'Why does a tool-calling loop cost more than calls × a fixed price?', a: 'Each call resends the whole conversation, which grows with every tool result, so input tokens grow roughly with the square of the number of steps.' }]
    },
    'jp-data-privacy': {
      facts: [['APPI', 'Japan’s Act on the Protection of Personal Information; overseen by the Personal Information Protection Commission (PPC)'],
        ['Cross-border transfer', 'Providing personal data to a recipient abroad needs care under APPI; legal decides the route (e.g. consent or equivalent measures)'],
        ['Data minimisation', 'Send only the fields the task needs; less data means less risk and lower cost'],
        ['Masking (pseudonymisation)', 'Replace personal details with tags before the call and restore them after; never perfect'],
        ['DPA', 'Data processing agreement: the contract terms on use, retention, location and deletion of your data']],
      pitfalls: ['Promising “the provider never stores our data” without reading the API terms and the DPA.',
        'Treating masking as complete: free-text details (a rare illness, a street name) can still identify someone.',
        'Answering a Japanese questionnaire in English only, or with vague answers and no evidence.',
        'Sending the whole ticket history when the model only needs the latest message.'],
      uses: ['Security questionnaires (セキュリティチェックシート) before a Japanese enterprise signs.',
        'Choosing a provider region and retention setting as part of the contract.',
        'A data-flow diagram that shows every system the data passes through. General education, not legal advice.'],
      interview: [{ q: 'A Japanese client asks whether their data trains the model. How do you answer?', a: 'Never from memory: check the provider’s current API terms and DPA, quote the clause, note the date, and say what settings (retention, region) are configured.' },
        { q: 'How do you reduce personal data sent to a model API?', a: 'Minimise the input to what the task needs, mask identifiers with reversible tags kept locally, keep text out of logs, and measure the masking recall on a test set.' }]
    }
  });
})();
