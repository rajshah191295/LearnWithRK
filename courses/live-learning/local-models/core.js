/* Small & Local Models track: Foundations lessons (level 'core') + the shared stage kit (window.TLM) that the
 * other level files reuse (core.js loads first).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (k.paint shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with tlocalmodel- (CSS: core.css).
 * All people, companies, prices and scores are fictional examples; a check throws if the numbers drift. */
(function () {
  'use strict';

  /* ======================= shared kit ======================= */
  var TLM = window.TLM = window.TLM || {};
  TLM.TONES = 'gray blue green red amber purple';
  TLM.pct = function (f) { return (100 * Math.max(0, Math.min(1, f))).toFixed(1) + '%'; };
  TLM.comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  TLM.fix = function (n, d) { return Number(n).toFixed(d === undefined ? 1 : d); };
  TLM.sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  TLM.near = function (x, y, eps) { return Math.abs(x - y) <= (eps || 1e-9); };

  /* A kit for one lesson: pre = id prefix, names = every item name, wires = every wire name. */
  TLM.kit = function (pre, names, wires) {
    var all = names.split(' '), wl = wires ? wires.split(' ') : [];
    var id = function (s) { return String(s).trim().split(/\s+/).map(function (x) { return pre + x; }).join(' '); };
    var k = {
      id: id,
      I: function (n, x, y, html, o) { return LL.item(pre + n, x, y, html, o); },
      W: function (n, d, o) { return LL.wire(pre + n, d, o); },
      /* show exactly `shown` items (space-separated names) and draw exactly `wshown` wires */
      paint: function (a, shown, wshown) {
        var on = shown ? shown.split(' ') : [];
        var off = all.filter(function (n) { return on.indexOf(n) < 0; });
        if (off.length) a.hide(id(off.join(' ')));
        if (on.length) a.show(id(shown));
        var won = wshown ? wshown.split(' ') : [];
        wl.forEach(function (n) { if (won.indexOf(n) >= 0) a.add(pre + n, 'drawn'); else a.rm(pre + n, 'drawn'); });
      },
      tone: function (a, names, t) { a.rm(id(names), TLM.TONES); if (t) a.add(id(names), t); },
      text: function (a, n, html) { a.text(pre + n, html); },
      note: function (n, x, y, w, h) {
        return k.I(n, x, y, '<span id="' + pre + n + 't"></span>', { w: w, h: h, cls: 'tlocalmodel-note gray hidden' });
      },
      say: function (a, n, t, html) { k.tone(a, n, t); a.text(pre + n + 't', html); },
      moral: function (n, y, text) { return k.I(n, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
      meter: function (n, x, y, w, label, o) {
        o = o || {};
        return k.I(n, x, y, '<b class="tlocalmodel-ml" id="' + pre + n + 'l" style="width:' + (o.lw || 110) + 'px">' + label + '</b>' +
          '<span class="tlocalmodel-mt"><i id="' + pre + n + 'b"></i></span>' +
          '<b class="tlocalmodel-mv" id="' + pre + n + 'v" style="min-width:' + (o.vw || 70) + 'px">–</b>',
          { w: w, h: o.h || 36, cls: 'tlocalmodel-meter ' + (o.tone || 'gray') + ' hidden' });
      },
      mset: function (a, n, frac, txt, t) {
        a.css(pre + n + 'b', 'width', TLM.pct(frac));
        a.text(pre + n + 'v', txt);
        if (t !== undefined) k.tone(a, n, t);
      },
      /* a table row: cells = [[width, html, extra-class, cell-id-suffix]] */
      row: function (n, x, y, w, h, cells, cls) {
        return k.I(n, x, y, cells.map(function (c) {
          return '<span class="tlocalmodel-c ' + (c[2] || '') + '"' + (c[3] ? ' id="' + pre + n + c[3] + '"' : '') +
            ' style="width:' + c[0] + 'px">' + c[1] + '</span>';
        }).join(''), { w: w, h: h, cls: 'tlocalmodel-row ' + (cls || 'gray') + ' hidden' });
      },
      /* a cell value with a good / mid / bad background */
      cv: function (a, n, html, q) { a.text(pre + n, '<span class="tlocalmodel-cv ' + (q || '') + '">' + html + '</span>'); },
      card: function (n, x, y, w, hd, sub, t, h) {
        return k.I(n, x, y, '<div class="hd">' + hd + '</div><div class="tlocalmodel-sub" id="' + pre + n + 's">' + sub + '</div>',
          { w: w, h: h, cls: 'card tlocalmodel-card ' + (t || 'gray') + ' hidden' });
      }
    };
    return k;
  };

  /* A memory bar: segments [[GB, tone]] inside a device of capGB; anything past the cap spills out in red. */
  TLM.stackHtml = function (pre, n, x, y, w, h, segs) {
    var inner = '';
    for (var s = 0; s < segs; s++) inner += '<i id="' + pre + n + 's' + s + '"></i>';
    inner += '<i id="' + pre + n + 'sx" class="red"></i>';
    return LL.item(pre + n, x, y, inner, { w: w, h: h, cls: 'tlocalmodel-stack hidden' });
  };
  TLM.stackSet = function (a, pre, n, w, capGB, segs) {
    var inner = w - 4, kpx = inner / capGB, used = 0;
    segs.forEach(function (sg, s) {
      var px = Math.max(0, Math.min(sg[0] * kpx, inner - used));
      used += px;
      a.css(pre + n + 's' + s, 'width', px.toFixed(1) + 'px');
      a.rm(pre + n + 's' + s, TLM.TONES);
      a.add(pre + n + 's' + s, sg[1]);
    });
    var total = TLM.sum(segs.map(function (sg) { return sg[0]; }));
    var over = total > capGB + 1e-9;
    a.css(pre + n + 'sx', 'width', over ? '34px' : '0px');
    if (over) a.add(pre + n, 'tlocalmodel-over'); else a.rm(pre + n, 'tlocalmodel-over');
    return over;
  };

  var S = [];

  /* ======================= 1. Why small and local? ======================= */
  var WL = { req: 60000, tok: 1500, price: 3.0, box: 3600, months: 36, power: 20, net: 250, queue: 150, prefillC: 250, prefillL: 220 };
  var WL_TOKENS = WL.req * WL.tok;
  var WL_CLOUD = WL_TOKENS / 1e6 * WL.price;
  var WL_LOCAL = WL.box / WL.months + WL.power;
  var WL_BREAK = WL_LOCAL / WL.price * 1e6;
  var WL_TC = WL.net + WL.queue + WL.prefillC, WL_TL = WL.prefillL;
  if (WL_TOKENS !== 90e6 || WL_CLOUD !== 270 || WL_LOCAL !== 120 || WL_BREAK !== 40e6 || WL_TC !== 650 || WL_TL !== 220) throw new Error('why-local: data drifted');
  var wl = TLM.kit('tlocalmodel-wl-', 'office app local cloud leave stay cut hdr m1 m2 n catch moral', 'wc wl');
  var WL_BASE = 'office app local cloud';

  S.push({
    level: 'core', id: 'why-local', title: 'Why Small & Local?', pillar: 'Basics', file: 'why_local.py',
    tag: 'Running a small model on your own machine buys four things: <b>privacy</b>, predictable <b>cost</b>, low <b>latency</b> and working <b>offline</b>. The price is a less capable model.',
    code: [
      '# Kumo Legal · 40 staff · example prices',
      'def cloud_llm(doc, q): return "answer"   # stand-in',
      'def local_llm(doc, q): return "answer"   # stand-in',
      'def answer(doc, q, online=True):',
      '    if online:',
      '        return cloud_llm(doc, q)  # doc leaves',
      '    return local_llm(doc, q)      # doc stays',
      '',
      'tokens = 60_000 * 1_500        # requests x tokens',
      'cloud = tokens / 1e6 * 3.00    # $270 / month',
      'local = 3_600 / 36 + 20        # box + power: $120',
      'breakeven = local / 3.00 * 1e6 # 40M tokens',
      '',
      'ttft_cloud = 250 + 150 + 250   # net+queue+prefill',
      'ttft_local = 220               # prefill only (ms)',
      'print(cloud, local, ttft_cloud, ttft_local)'
    ].join('\n'),
    html: LL.svg(
      wl.W('wl', 'M 200 104 L 296 104', { cls: 'tlocalmodel-wgreen' }) +
      wl.W('wc', 'M 120 140 L 120 178 L 685 178 L 685 142', { cls: 'tlocalmodel-wred' })) +
      wl.I('office', 20, 28, '<span class="tlocalmodel-rl">Kumo Legal office</span>', { w: 470, h: 170, cls: 'tlocalmodel-region green hidden' }) +
      wl.card('app', 40, 66, 160, 'Team app', 'Asks about a contract', 'blue') +
      wl.card('local', 300, 66, 170, 'Local model', 'Small model on an office box', 'green') +
      wl.card('cloud', 590, 66, 190, 'Cloud API', 'Large model, pay per token', 'purple') +
      wl.I('leave', 508, 140, '<span class="tlocalmodel-tag">Data leaves the office</span>', { cls: 'red hidden' }) +
      wl.I('stay', 206, 128, '<span class="tlocalmodel-tag">Stays inside</span>', { cls: 'green hidden' }) +
      wl.I('cut', 508, 140, '<span class="tlocalmodel-tag">✕ No network</span>', { cls: 'red hidden' }) +
      wl.I('hdr', 20, 216, '<span id="tlocalmodel-wl-hdrt"></span>', { cls: 'tlocalmodel-hdr hidden' }) +
      wl.meter('m1', 20, 244, 470, 'Cloud API', { lw: 120, vw: 90, tone: 'purple' }) +
      wl.meter('m2', 20, 290, 470, 'Local model', { lw: 120, vw: 90, tone: 'green' }) +
      wl.note('n', 510, 214, 270) +
      wl.note('catch', 20, 216, 760) +
      wl.moral('moral', 392, 'Go local when privacy, cost, speed or offline matter and a small model is good enough'),
    steps: [
      { line: [3, 4, 5, 6], say: 'A law firm’s team app answers questions about contracts. It can send each question to a large model in the <b>cloud</b>, or ask a <b>small model</b> running on a box in the office.', run: function (a) {
        wl.paint(a, WL_BASE);
        a.rm(wl.id('cloud'), 'dim'); a.rm(wl.id('wc'), 'dashed');
      }, wait: 3400 },
      { line: [4, 5], say: '<b>Privacy.</b> With the cloud, the contract itself travels to another company’s servers. You now depend on their contract, their logging and where their data centres are.', run: function (a) {
        wl.paint(a, WL_BASE + ' leave', 'wc');
        a.rm(wl.id('cloud'), 'dim'); a.rm(wl.id('wc'), 'dashed');
        a.send(wl.id('app'), wl.id('cloud'), 'contract.pdf', 'bad');
      }, wait: 3600 },
      { line: [6], say: 'With a local model the document <b>never leaves</b> the office network. For client files, health records or source code, that alone can decide the design.', run: function (a) {
        wl.paint(a, WL_BASE + ' leave stay', 'wc wl');
        a.rm(wl.id('cloud'), 'dim'); a.rm(wl.id('wc'), 'dashed');
        a.send(wl.id('app'), wl.id('local'), 'contract.pdf', 'ok');
      }, wait: 3400 },
      { line: [8, 9], say: '<b>Cost.</b> The cloud charges per token. 60,000 requests of 1,500 tokens is 90M tokens, so <b>$' + WL_CLOUD + '</b> a month at an example $3 per million. More use, bigger bill.', run: function (a) {
        wl.paint(a, WL_BASE + ' hdr m1 n', 'wc wl');
        a.rm(wl.id('cloud'), 'dim'); a.rm(wl.id('wc'), 'dashed');
        wl.text(a, 'hdrt', 'Monthly cost · 90M tokens · <small>example prices</small>');
        wl.mset(a, 'm1', WL_CLOUD / 300, '$' + WL_CLOUD + ' / mo');
        wl.say(a, 'n', 'purple', TLM.comma(WL.req) + ' requests × ' + TLM.comma(WL.tok) + ' tokens = <b>90M tokens</b>. × $3.00 per 1M = <b>$' + WL_CLOUD + '</b>. It grows with every token.');
      }, wait: 3600 },
      { line: [10, 11], say: 'The local box is a <b>fixed</b> cost: $3,600 spread over 36 months plus $20 of power is <b>$' + WL_LOCAL + '</b> a month, however much the team uses it.', run: function (a) {
        wl.paint(a, WL_BASE + ' hdr m1 m2 n', 'wc wl');
        a.rm(wl.id('cloud'), 'dim'); a.rm(wl.id('wc'), 'dashed');
        wl.text(a, 'hdrt', 'Monthly cost · 90M tokens · <small>example prices</small>');
        wl.mset(a, 'm1', WL_CLOUD / 300, '$' + WL_CLOUD + ' / mo');
        wl.mset(a, 'm2', WL_LOCAL / 300, '$' + WL_LOCAL + ' / mo');
        wl.say(a, 'n', 'green', 'Break-even: $' + WL_LOCAL + ' ÷ $3.00 per 1M = <b>' + (WL_BREAK / 1e6) + 'M tokens</b> a month. Below that the cloud is cheaper; above it, the box wins.');
      }, wait: 3800 },
      { line: [13, 14], say: '<b>Latency.</b> The cloud adds a network round trip and a queue before the first word appears. The local chip is slower, but it starts sooner.', run: function (a) {
        wl.paint(a, WL_BASE + ' hdr m1 m2 n', 'wc wl');
        a.rm(wl.id('cloud'), 'dim'); a.rm(wl.id('wc'), 'dashed');
        wl.text(a, 'hdrt', 'Time to first token · <small>example</small>');
        wl.mset(a, 'm1', WL_TC / 700, WL_TC + ' ms');
        wl.mset(a, 'm2', WL_TL / 700, WL_TL + ' ms');
        wl.say(a, 'n', 'amber', 'Cloud: ' + WL.net + ' ms network + ' + WL.queue + ' ms queue + ' + WL.prefillC + ' ms reading the prompt = <b>' + WL_TC + ' ms</b>. Local: no network, no queue: <b>' + WL_TL + ' ms</b>.');
      }, wait: 3800 },
      { line: [3, 4, 6], say: '<b>Offline.</b> When the network drops, the cloud path simply fails. The local model keeps answering.', run: function (a) {
        wl.paint(a, WL_BASE + ' cut stay hdr m1 m2 n', 'wc wl');
        a.add(wl.id('cloud'), 'dim'); a.add(wl.id('wc'), 'dashed');
        wl.text(a, 'hdrt', 'Network down');
        wl.mset(a, 'm1', 0, 'No answer');
        wl.mset(a, 'm2', 1, 'Works');
        wl.say(a, 'n', 'green', 'Factory floors, ships, trains and remote clinics: a local model keeps working when the connection does not.');
      }, wait: 3400 },
      { line: [2], say: '<b>The catch:</b> a small model knows less and reasons less well than the largest cloud models, and you now own the hardware, the updates and the security.', run: function (a) {
        wl.paint(a, WL_BASE + ' stay catch', 'wl');
        a.rm(wl.id('cloud'), 'dim'); a.rm(wl.id('wc'), 'dashed');
        wl.say(a, 'catch', 'amber', '<b>Trade-offs.</b> Smaller model = <b>lower quality</b> on hard tasks · hardware to buy up front · <b>you</b> patch, monitor and update it. ' +
          'Local wins when the small model is <b>good enough</b> for the task, and at least one of privacy, cost, latency or offline really matters.');
      }, wait: 4000 },
      { line: [0, 15], say: 'Four reasons to go local, one big trade-off. The rest of this track is about making the small model good enough.', run: function (a) {
        wl.paint(a, WL_BASE + ' stay catch moral', 'wl');
        a.rm(wl.id('cloud'), 'dim'); a.rm(wl.id('wc'), 'dashed');
        wl.say(a, 'catch', 'amber', '<b>Trade-offs.</b> Smaller model = <b>lower quality</b> on hard tasks · hardware to buy up front · <b>you</b> patch, monitor and update it. ' +
          'Local wins when the small model is <b>good enough</b> for the task, and at least one of privacy, cost, latency or offline really matters.');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Model size vs memory ======================= */
  var SM_P = 8e9, SM_OV = 1.2, SM_LAP = 16, SM_LOS = 6, SM_PH = 8, SM_POS = 4.5;
  var SM_F = [['fp32', 4], ['fp16', 2], ['int8', 1], ['int4', 0.5]];
  var SM_GB = SM_F.map(function (f) { return SM_P * f[1] / 1e9; });
  var smNeed = function (p, b) { return Math.round(p * b / 1e9 * SM_OV * 100) / 100; };
  var SM_FREE = SM_LAP - SM_LOS, SM_PFREE = SM_PH - SM_POS;
  if (SM_GB.join() !== '32,16,8,4' || smNeed(8e9, 2) !== 19.2 || smNeed(8e9, 1) !== 9.6 || smNeed(8e9, 0.5) !== 4.8 ||
    smNeed(3e9, 0.5) !== 1.8 || SM_FREE !== 10 || SM_PFREE !== 3.5 || smNeed(8e9, 1) > SM_FREE || smNeed(8e9, 2) <= SM_FREE ||
    smNeed(8e9, 0.5) <= SM_PFREE || smNeed(3e9, 0.5) > SM_PFREE) throw new Error('size-memory: data drifted');
  var sm = TLM.kit('tlocalmodel-sm-', 'hdr f0 f1 f2 f3 n laph lap lapr phh ph phr moral');
  var SM_W = 340, SMP = 'tlocalmodel-sm-';
  var smRows = function (a, upto) {
    SM_F.forEach(function (f, i) {
      if (i < upto) sm.mset(a, 'f' + i, SM_GB[i] / 32, SM_GB[i] + ' GB'); else sm.mset(a, 'f' + i, 0, '–');
    });
  };
  /* laptop with the 8B model in format fi (or none) */
  var smLap = function (a, fi) {
    if (fi < 0) { TLM.stackSet(a, SMP, 'lap', SM_W, SM_LAP, [[SM_LOS, 'gray'], [0, 'blue'], [0, 'purple']]); sm.text(a, 'laprt', 'OS + apps <b>' + SM_LOS + ' GB</b> · free <b>' + SM_FREE + ' GB</b>'); return; }
    var w = SM_GB[fi], ov = Math.round(w * (SM_OV - 1) * 100) / 100, need = smNeed(SM_P, SM_F[fi][1]);
    var over = TLM.stackSet(a, SMP, 'lap', SM_W, SM_LAP, [[SM_LOS, 'gray'], [w, 'blue'], [ov, 'purple']]);
    var left = Math.round((SM_FREE - need) * 10) / 10;
    sm.text(a, 'laprt', '8B ' + SM_F[fi][0] + ' needs <b>' + need + ' GB</b> · free ' + SM_FREE + ' GB → ' +
      (over ? '<b class="tlocalmodel-no">does not fit</b>' : '<b class="tlocalmodel-ok">fits</b>, ' + left + ' GB left'));
  };
  var smPhone = function (a, p) {
    if (!p) { TLM.stackSet(a, SMP, 'ph', SM_W, SM_PH, [[SM_POS, 'gray'], [0, 'blue'], [0, 'purple']]); sm.text(a, 'phrt', 'OS + apps <b>' + SM_POS + ' GB</b> · free <b>' + SM_PFREE + ' GB</b>'); return; }
    var w = p * 0.5 / 1e9, need = smNeed(p, 0.5), ov = Math.round((need - w) * 100) / 100;
    var over = TLM.stackSet(a, SMP, 'ph', SM_W, SM_PH, [[SM_POS, 'gray'], [w, 'blue'], [ov, 'purple']]);
    sm.text(a, 'phrt', (p / 1e9) + 'B int4 needs <b>' + need + ' GB</b> · free ' + SM_PFREE + ' GB → ' +
      (over ? '<b class="tlocalmodel-no">does not fit</b>' : '<b class="tlocalmodel-ok">fits</b>'));
  };
  var SM_ROWS = 'hdr f0 f1 f2 f3';

  S.push({
    level: 'core', id: 'size-memory', title: 'Model Size vs Memory', pillar: 'Sizing', file: 'memory.py',
    tag: 'Memory needed ≈ <b>parameters × bytes per parameter</b>, plus about 20% for the KV cache and the runtime. Do this sum before you download anything.',
    code: [
      'PARAMS = 8e9                      # an 8B model',
      'BYTES = {"fp32": 4, "fp16": 2, "int8": 1, "int4": 0.5}',
      '',
      'for fmt, b in BYTES.items():',
      '    gb = PARAMS * b / 1e9         # 1 GB = 1e9 bytes',
      '    print(fmt, gb)                # 32, 16, 8, 4',
      '',
      'OVERHEAD = 1.2   # KV cache, runtime, buffers',
      'def need(params, b):',
      '    return params * b / 1e9 * OVERHEAD',
      '',
      'free = 16 - 6                     # laptop minus OS',
      'print(need(8e9, 2) <= free)       # 19.2 -> False',
      'print(need(8e9, 1) <= free)       # 9.6  -> True',
      'print(need(8e9, 0.5) <= free)     # 4.8  -> True',
      'phone = 8 - 4.5                   # 3.5 GB free',
      'print(need(8e9, 0.5) <= phone)    # 4.8  -> False',
      'print(need(3e9, 0.5) <= phone)    # 1.8  -> True'
    ].join('\n'),
    html:
      sm.I('hdr', 20, 14, '8B parameters × bytes each', { cls: 'tlocalmodel-hdr hidden' }) +
      SM_F.map(function (f, i) {
        return sm.meter('f' + i, 20, 44 + i * 44, 380, '<span class="tlocalmodel-fmt">' + f[0] + '</span> ' + f[1] + ' B', { lw: 110, vw: 56, tone: ['gray', 'blue', 'purple', 'green'][i] });
      }).join('') +
      sm.note('n', 20, 230, 380) +
      sm.I('laph', 430, 14, 'Laptop · 16 GB memory', { cls: 'tlocalmodel-hdr hidden' }) +
      TLM.stackHtml(SMP, 'lap', 430, 44, SM_W, 40, 3) +
      sm.I('lapr', 430, 92, '<span id="tlocalmodel-sm-laprt"></span>', { w: SM_W, cls: 'tlocalmodel-sub hidden' }) +
      sm.I('phh', 430, 178, 'Phone · 8 GB memory', { cls: 'tlocalmodel-hdr hidden' }) +
      TLM.stackHtml(SMP, 'ph', 430, 208, SM_W, 40, 3) +
      sm.I('phr', 430, 256, '<span id="tlocalmodel-sm-phrt"></span>', { w: SM_W, cls: 'tlocalmodel-sub hidden' }) +
      sm.moral('moral', 392, 'Parameters × bytes × 1.2: if it does not fit in free memory, it will not run well'),
    steps: [
      { line: [0], say: 'A model <b>is</b> its parameters: an “8B” model stores 8 billion numbers. To run it, every one of them must sit in memory.', run: function (a) {
        sm.paint(a, SM_ROWS); smRows(a, 0);
      }, wait: 3200 },
      { line: [1, 3, 4, 5], say: 'In 32-bit floats each number takes <b>4 bytes</b>: 8B × 4 = <b>32 GB</b>. Training often uses this; running a model rarely needs it.', run: function (a) {
        sm.paint(a, SM_ROWS); smRows(a, 1); a.flash(sm.id('f0'));
      }, wait: 3400 },
      { line: [1, 5], say: 'Most open models are published in <b>16-bit</b> (fp16 or bf16): 2 bytes each, <b>16 GB</b>. Already too big for many laptops.', run: function (a) {
        sm.paint(a, SM_ROWS); smRows(a, 2); a.flash(sm.id('f1'));
      }, wait: 3400 },
      { line: [1, 5], say: '<b>Quantized</b> to 8-bit it is 1 byte each, <b>8 GB</b>; at 4-bit, half a byte, <b>4 GB</b>. Same model, an eighth of the fp32 memory.', run: function (a) {
        sm.paint(a, SM_ROWS); smRows(a, 4); a.flash(sm.id('f2 f3'));
      }, wait: 3400 },
      { line: [7, 8, 9], say: 'Weights are not everything. The <b>KV cache</b> for the conversation, the runtime and work buffers add more. A rough rule: <b>× 1.2</b>, more for long contexts.', run: function (a) {
        sm.paint(a, SM_ROWS + ' n'); smRows(a, 4);
        sm.say(a, 'n', 'purple', '<b>need ≈ params × bytes × 1.2</b><br>8B at int4: 8 × 0.5 = 4 GB of weights → about <b>4.8 GB</b> to run. Long chats grow the KV cache further.');
      }, wait: 3800 },
      { line: [11, 12], say: 'A 16 GB laptop has about <b>10 GB free</b> once the OS and apps are loaded. The 16-bit model needs 19.2 GB: it <b>does not fit</b>.', run: function (a) {
        sm.paint(a, SM_ROWS + ' n laph lap lapr'); smRows(a, 4); smLap(a, 1);
        sm.say(a, 'n', 'red', 'fp16: 16 GB × 1.2 = <b>19.2 GB</b> &gt; 10 GB free. The runtime would swap to disk or refuse to load.');
      }, wait: 3800 },
      { line: [13], say: 'At 8-bit it needs 9.6 GB: it <b>fits</b>, but with only 0.4 GB to spare. Open a browser and it starts to swap.', run: function (a) {
        sm.paint(a, SM_ROWS + ' n laph lap lapr'); smRows(a, 4); smLap(a, 2);
        sm.say(a, 'n', 'amber', 'int8: 8 GB × 1.2 = <b>9.6 GB</b> ≤ 10 GB free. Fits on paper, tight in practice.');
      }, wait: 3600 },
      { line: [14], say: 'At 4-bit it needs <b>4.8 GB</b>, leaving room for a long context and the rest of your work. This is why local models are usually run quantized.', run: function (a) {
        sm.paint(a, SM_ROWS + ' n laph lap lapr'); smRows(a, 4); smLap(a, 3);
        sm.say(a, 'n', 'green', 'int4: 4 GB × 1.2 = <b>4.8 GB</b>. Comfortable on a 16 GB laptop.');
      }, wait: 3600 },
      { line: [15, 16, 17], say: 'A phone is tighter: of 8 GB, maybe <b>3.5 GB</b> is free. Even at 4-bit the 8B model is too big; a <b>3B</b> model at 4-bit (1.8 GB) fits.', run: function (a) {
        sm.paint(a, SM_ROWS + ' n laph lap lapr phh ph phr'); smRows(a, 4); smLap(a, 3); smPhone(a, 3e9);
        sm.say(a, 'n', 'blue', '8B int4 = 4.8 GB &gt; 3.5 GB free ✕<br>3B int4 = 3 × 0.5 × 1.2 = <b>1.8 GB</b> ✓');
      }, wait: 3800 },
      { line: [8, 9], say: 'One line of arithmetic tells you which model size and format your device can hold.', run: function (a) {
        sm.paint(a, SM_ROWS + ' n laph lap lapr phh ph phr moral'); smRows(a, 4); smLap(a, 3); smPhone(a, 3e9);
        sm.say(a, 'n', 'blue', '8B int4 = 4.8 GB &gt; 3.5 GB free ✕<br>3B int4 = 3 × 0.5 × 1.2 = <b>1.8 GB</b> ✓');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Small vs large: pick by task ======================= */
  /* task, volume per month, quality bar %, small-model score %, large-model score % (fictional test set) */
  var SL_T = [
    ['Route support tickets', 50000, 90, 94, 96],
    ['Extract invoice fields', 10000, 95, 91, 97],
    ['Summarise meeting notes', 20000, 85, 88, 93],
    ['Multi-step contract reasoning', 2000, 80, 58, 86]
  ];
  var SL_PRICE = { small: 0.10, large: 4.00 };            /* example $ per 1,000 requests */
  var slPick = function (t) { return t[3] >= t[2] ? 'small' : t[4] >= t[2] ? 'large' : 'neither'; };
  var SL_PICK = SL_T.map(slPick);
  var SL_ALL = TLM.sum(SL_T.map(function (t) { return t[1] / 1000 * SL_PRICE.large; }));
  var SL_MIX = TLM.sum(SL_T.map(function (t, i) { return t[1] / 1000 * SL_PRICE[SL_PICK[i]]; }));
  if (SL_PICK.join() !== 'small,large,small,large' || !TLM.near(SL_ALL, 328) || !TLM.near(SL_MIX, 55) ||
    Math.round(100 * (1 - SL_MIX / SL_ALL)) !== 83) throw new Error('small-vs-large: data drifted');
  var SL_W = [250, 92, 64, 82, 82, 120];
  var sl = TLM.kit('tlocalmodel-sl-', 'head r0 r1 r2 r3 m1 m2 n moral');
  var SL_TABLE = 'head r0 r1 r2 r3';
  /* cols: 0 bar, 1 small, 2 large, 3 pick */
  var slFill = function (a, upto) {
    SL_T.forEach(function (t, i) {
      var r = 'r' + i;
      sl.cv(a, r + 'b', upto >= 1 ? t[2] + '%' : '', '');
      sl.cv(a, r + 's', upto >= 2 ? t[3] + '%' : '', upto >= 2 ? (t[3] >= t[2] ? 'good' : 'bad') : '');
      sl.cv(a, r + 'l', upto >= 3 ? t[4] + '%' : '', upto >= 3 ? (t[4] >= t[2] ? 'good' : 'bad') : '');
      sl.text(a, r + 'p', upto >= 4 ? '<span class="tlocalmodel-tag">' + (SL_PICK[i] === 'small' ? 'Small 3B' : 'Large') + '</span>' : '');
      sl.tone(a, r, upto >= 4 ? (SL_PICK[i] === 'small' ? 'green' : 'purple') : 'gray');
    });
  };

  S.push({
    level: 'core', id: 'small-vs-large', title: 'Small vs Large: Pick by Task', pillar: 'Choosing', file: 'pick_model.py',
    tag: 'Do not ask “which model is best?” Ask “which is the <b>smallest model that passes the bar</b> for this task?” Most real workloads are a mix.',
    code: [
      'TASKS = [  # name, volume/mo, bar %, small %, large %',
      '  ("route tickets",     50_000, 90, 94, 96),',
      '  ("extract invoices",  10_000, 95, 91, 97),',
      '  ("summarise notes",   20_000, 85, 88, 93),',
      '  ("contract reasoning", 2_000, 80, 58, 86)]',
      'PRICE = {"small": 0.10, "large": 4.00}  # $ per 1k req',
      '',
      'def pick(bar, small, large):',
      '    if small >= bar: return "small"   # smallest that passes',
      '    if large >= bar: return "large"',
      '    return "neither: fix the task first"',
      '',
      'cost = {"all large": 0, "right-sized": 0}',
      'for name, vol, bar, s, l in TASKS:',
      '    m = pick(bar, s, l)',
      '    cost["all large"] += vol / 1000 * PRICE["large"]',
      '    cost["right-sized"] += vol / 1000 * PRICE[m]',
      'print(cost)  # all large 328.0, right-sized 55.0'
    ].join('\n'),
    html:
      sl.row('head', 20, 14, 760, 34, [[SL_W[0], 'Task', 't'], [SL_W[1], 'Requests / mo', 'r'], [SL_W[2], 'Bar', 'r'],
        [SL_W[3], 'Small 3B', 'r'], [SL_W[4], 'Large', 'r'], [SL_W[5], 'Use', 'ctr']], 'tlocalmodel-head') +
      SL_T.map(function (t, i) {
        return sl.row('r' + i, 20, 52 + i * 44, 760, 38, [[SL_W[0], t[0], 't'], [SL_W[1], TLM.comma(t[1]), 'r'], [SL_W[2], '', 'r', 'b'],
          [SL_W[3], '', 'r', 's'], [SL_W[4], '', 'r', 'l'], [SL_W[5], '', 'ctr', 'p']]);
      }).join('') +
      sl.meter('m1', 20, 248, 470, 'All on the large model', { lw: 150, vw: 70, tone: 'purple' }) +
      sl.meter('m2', 20, 294, 470, 'Right-sized', { lw: 150, vw: 70, tone: 'green' }) +
      sl.note('n', 510, 236, 270) +
      sl.moral('moral', 392, 'Use the smallest model that passes the bar, task by task'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'A company has four AI tasks with very different volumes. Routing tickets runs 50,000 times a month; contract reasoning only 2,000.', run: function (a) {
        sl.paint(a, SL_TABLE); slFill(a, 0);
      }, wait: 3400 },
      { line: [0], say: 'For each task the business sets a <b>quality bar</b>: the share of test cases that must be right. Invoices feed accounting, so their bar is high.', run: function (a) {
        sl.paint(a, SL_TABLE); slFill(a, 1);
      }, wait: 3400 },
      { line: [1, 2, 3, 4], say: 'Run your own test set through a <b>small 3B model</b>. It clears routing and summaries, misses invoices by 4 points and fails reasoning badly.', run: function (a) {
        sl.paint(a, SL_TABLE); slFill(a, 2);
      }, wait: 3600 },
      { line: [1, 2, 3, 4], say: 'The <b>large model</b> passes everything, but on routing it is only 2 points better than the small one.', run: function (a) {
        sl.paint(a, SL_TABLE); slFill(a, 3);
      }, wait: 3200 },
      { line: [7, 8, 9, 10], say: 'Rule: pick the <b>smallest model that passes</b>. Small for routing and summaries, large for invoices and reasoning.', run: function (a) {
        sl.paint(a, SL_TABLE); slFill(a, 4);
      }, wait: 3400 },
      { line: [2, 10], say: 'A near miss like invoices (91% vs 95%) is a hint: a small model <b>fine-tuned</b> on your invoices might pass. If neither passes, fix the task first.', run: function (a) {
        sl.paint(a, SL_TABLE + ' n'); slFill(a, 4);
        a.flash(sl.id('r1'));
        sl.say(a, 'n', 'amber', '<b>Near miss?</b> Try a better prompt, a few examples, or an adapter fine-tune (Advanced level). <b>Neither passes?</b> Split the task or add retrieval.');
      }, wait: 3800 },
      { line: [12, 13, 15], say: 'Sending <b>everything</b> to the large model costs 82,000 requests × $4 per thousand = <b>$' + SL_ALL + '</b> a month (example prices).', run: function (a) {
        sl.paint(a, SL_TABLE + ' m1 n'); slFill(a, 4);
        sl.mset(a, 'm1', SL_ALL / 340, '$' + SL_ALL);
        sl.say(a, 'n', 'purple', '82,000 ÷ 1,000 × $4.00 = <b>$' + SL_ALL + '</b> a month.');
      }, wait: 3400 },
      { line: [14, 16, 17], say: 'Right-sized: 70,000 small requests cost $7 and 12,000 large ones $48, so <b>$' + SL_MIX + '</b>. That is 83% less, with every bar still met.', run: function (a) {
        sl.paint(a, SL_TABLE + ' m1 m2 n'); slFill(a, 4);
        sl.mset(a, 'm1', SL_ALL / 340, '$' + SL_ALL);
        sl.mset(a, 'm2', SL_MIX / 340, '$' + SL_MIX);
        sl.say(a, 'n', 'green', 'Small: 70,000 × $0.10 / 1k = $7<br>Large: 12,000 × $4.00 / 1k = $48<br>Total <b>$' + SL_MIX + '</b> (−83%).');
      }, wait: 3800 },
      { line: [8], say: 'Quality is not the only bar. Latency, privacy and <b>language</b> count too: check Japanese cases separately, since small models are often weaker there.', run: function (a) {
        sl.paint(a, SL_TABLE + ' m1 m2 n'); slFill(a, 4);
        sl.mset(a, 'm1', SL_ALL / 340, '$' + SL_ALL);
        sl.mset(a, 'm2', SL_MIX / 340, '$' + SL_MIX);
        sl.say(a, 'n', 'blue', 'Also check: <b>latency</b> (keyboard suggestions need &lt; 100 ms), <b>privacy</b> (some data may not leave) and <b>language</b> (test Japanese on its own).');
      }, wait: 3800 },
      { line: [7, 8], say: 'Pick per task, measured on your own data, not by leaderboard rank.', run: function (a) {
        sl.paint(a, SL_TABLE + ' m1 m2 moral'); slFill(a, 4);
        sl.mset(a, 'm1', SL_ALL / 340, '$' + SL_ALL);
        sl.mset(a, 'm2', SL_MIX / 340, '$' + SL_MIX);
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-local': {
      facts: [
        ['Local / on-premise', 'The model runs on hardware you control: a laptop, a phone or a server in your own building.'],
        ['Small language model', 'A model with roughly 0.5B–15B parameters, small enough for one GPU, a laptop or a phone.'],
        ['Time to first token', 'How long until the first word appears; network and queueing add to it in the cloud.'],
        ['Break-even volume', 'Fixed monthly cost of local hardware ÷ cloud price per token: above it, local is cheaper.']
      ],
      pitfalls: [
        'Comparing only the hardware price: power, staff time, spare parts and updates are part of the local cost.',
        'Assuming local means secure: the box still needs access control, patching and logging.',
        'Going local for privacy, then sending the same data to a cloud logging or monitoring tool.'
      ],
      uses: [
        'Law firms and hospitals summarising documents that may not leave the building.',
        'Assistants on factory floors, ships and trains that must work without a network.',
        'Laptop and phone features (dictation, text suggestions, photo search) that run on the device.'
      ],
      interview: [
        { q: 'When would you not run a model locally?', a: 'When the task needs the quality of the largest models, the volume is low (below break-even), and no privacy, latency or offline rule forces it. Then a cloud API is cheaper and simpler.' },
        { q: 'How do you compare cloud and local cost?', a: 'Turn both into cost per month at the expected volume: tokens × price for the cloud; hardware spread over its life plus power and operations for local. Find the break-even volume and check how sure the volume forecast is.' }
      ]
    },
    'size-memory': {
      facts: [
        ['Bytes per parameter', 'fp32 = 4, fp16/bf16 = 2, int8 = 1, int4 = 0.5 (plus a little for scales).'],
        ['8B at fp16', '8 × 2 = 16 GB of weights; about 19 GB to run with overhead.'],
        ['KV cache', 'Per-conversation memory that grows with context length and with the number of users served at once.'],
        ['GB vs GiB', '1 GB = 10⁹ bytes, 1 GiB = 2³⁰ bytes (7% more). Tools mix them; be consistent in your sums.']
      ],
      pitfalls: [
        'Forgetting the KV cache: a model that loads can still run out of memory on a long document.',
        'Counting all of the device’s memory as free: the OS, the browser and other apps take a large share.',
        'Mixing GB and GiB, or reading “8B” as 8 GB without asking which number format.'
      ],
      uses: [
        'Choosing which model size to download for a 16 GB laptop or an 8 GB phone.',
        'Sizing a GPU server: weights plus KV cache for the expected number of parallel users.',
        'Explaining to a manager why a “free” open model still needs new hardware.'
      ],
      interview: [
        { q: 'How much memory does a 13B model need at 4-bit?', a: '13 × 0.5 = 6.5 GB of weights, times about 1.2 for KV cache and runtime ≈ 7.8 GB, more for long contexts.' },
        { q: 'Why does the KV cache matter more on a server than on a laptop?', a: 'On a server many conversations run at once and each has its own KV cache, so cache memory can exceed the weights; on a laptop there is usually one conversation.' }
      ]
    },
    'small-vs-large': {
      facts: [
        ['Quality bar', 'The minimum score on your own test set that the business accepts for a task.'],
        ['Right-sizing', 'Giving each task the smallest model that passes its bar.'],
        ['Router', 'Code that sends each request to a model chosen by task type or difficulty.'],
        ['Leaderboard', 'A public ranking on general benchmarks; a starting point, not proof for your task.']
      ],
      pitfalls: [
        'Choosing by leaderboard rank instead of testing on your own cases.',
        'Using one model for everything, so cheap high-volume tasks pay large-model prices.',
        'Looking only at the average score and missing that one language or category fails.'
      ],
      uses: [
        'Help desks that classify tickets with a small model and escalate tricky ones.',
        'Document pipelines where a small model extracts fields and a large one handles exceptions.',
        'Product teams estimating monthly AI cost before launch.'
      ],
      interview: [
        { q: 'A small model scores 91% where the bar is 95%. What are your options?', a: 'Improve the prompt and examples, add retrieval, fine-tune the small model with an adapter, or use the large model for this task only. Re-test each option on the same test set.' },
        { q: 'Why can a mix of models be both cheaper and as good?', a: 'Most volume is usually in simple tasks the small model already passes; only the hard, low-volume tasks need the expensive model.' }
      ]
    }
  });
})();
