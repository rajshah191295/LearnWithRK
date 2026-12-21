/* Transformers & LLMs track — advanced lessons: LoRA, Mixture of Experts, AI agents & tool calling.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below, and every step sets its end state
 * explicitly so fast-forward (a.instant) lands on the same picture as live playback.
 * CSS for these scenes lives in advanced.css (xl-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var commas = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var f2 = function (v) { return v.toFixed(2); };
  var mil = function (n) { return (n / 1e6).toFixed(n >= 1e7 ? 1 : 2) + 'M'; };

  var S = [];

  /* ======================= 1. LoRA fine-tuning ======================= */
  var LR = (function () {
    var d = 4096, r = 8, alpha = 16;
    var full = d * d, lora = d * r + r * d;
    return { d: d, r: r, alpha: alpha, scale: alpha / r, full: full, lora: lora, pct: (100 * lora / full).toFixed(2) + '%' };
  })();
  if (LR.full !== 16777216 || LR.lora !== 65536) throw new Error('lora: arithmetic');

  var lrRow = function (id, y, label, tn) {
    return I(id, 30, y, '<span class="xl-bl">' + label + '</span><span class="xl-bar"><i id="' + id + 'b"></i></span>' +
      '<b class="xl-bv" id="' + id + 'v">–</b>', { w: 470, h: 28, cls: 'xl-prow ' + tn + ' hidden' });
  };

  S.push({
    id: 'lora', title: 'LoRA Fine-tuning', pillar: 'Fine-tuning', file: 'lora.py',
    tag: 'Freeze the big pretrained matrix and learn only a tiny <b>low-rank update B·A</b> beside it.',
    code: [
      'import torch',
      'import torch.nn as nn',
      '',
      'class LoRALinear(nn.Module):',
      '    def __init__(self, base, r=8, alpha=16):',
      '        super().__init__()',
      '        self.base = base         # W: d x d',
      '        base.weight.requires_grad_(False)',
      '        d_out, d_in = base.weight.shape',
      '        self.A = nn.Parameter(',
      '            torch.randn(r, d_in) * 0.01)',
      '        self.B = nn.Parameter(',
      '            torch.zeros(d_out, r))',
      '        self.scale = alpha / r     # 2.0',
      '',
      '    def forward(self, x):',
      '        h = self.base(x)           # W x',
      '        return h + self.scale * (',
      '            x @ self.A.T @ self.B.T)',
      '',
      'layer = LoRALinear(',
      '    nn.Linear(4096, 4096, bias=False))',
      '# train: 8*4096 + 4096*8 = 65,536',
      '# frozen: 4096*4096 = 16,777,216',
      '',
      '@torch.no_grad()',
      'def merge(m):     # W\' = W + s*B@A',
      '    m.base.weight += m.scale * m.B @ m.A',
      '    return m.base'
    ].join('\n'),
    html: svg() +
      I('lr-wl', 30, 76, '<b id="lr-wlt">W</b> · 4096 × 4096', { cls: 'label hidden' }) +
      I('lr-W', 30, 104, '<span class="xl-mt" id="lr-Wt">W</span><small id="lr-Ws">pretrained weights</small>' +
        '<i class="xl-lock" id="lr-lock">🔒 frozen</i>', { w: 180, h: 180, cls: 'xl-mat blue hidden' }) +
      I('lr-plus', 214, 172, '+', { w: 42, h: 44, cls: 'xl-op hidden' }) +
      I('lr-A', 300, 72, 'A · 8 × 4096', { w: 180, h: 26, cls: 'xl-mat xl-thin amber hidden' }) +
      I('lr-B', 262, 104, 'B · 4096 × 8', { w: 26, h: 180, cls: 'xl-mat xl-thin xl-vert amber hidden' }) +
      I('lr-dw', 300, 104, '<span class="xl-mt">ΔW = B·A</span><small id="lr-dws">B = 0, so ΔW = 0</small>' +
        '<i class="xl-lock" id="lr-dwr">rank ≤ 8</i>', { w: 180, h: 180, cls: 'xl-mat xl-delta gray hidden' }) +
      I('lr-cfg', 520, 60, '<div class="hd">LoRA config</div>' +
        '<div class="field"><i>d (in = out)</i><b id="lr-d">–</b></div>' +
        '<div class="field"><i>rank r</i><b id="lr-r">–</b></div>' +
        '<div class="field"><i>alpha α</i><b id="lr-al">–</b></div>' +
        '<div class="field"><i>scale α / r</i><b id="lr-sc">–</b></div>', { w: 260, cls: 'card purple hidden' }) +
      I('lr-fw', 520, 246, '<div class="hd">forward(x)</div>' +
        '<div class="field"><i>h</i><b id="lr-f0">–</b></div>' +
        '<div class="field"><i>path</i><b id="lr-f1">–</b></div>' +
        '<div class="field"><i>gradients to</i><b id="lr-f2">–</b></div>', { w: 260, cls: 'card blue xl-nw hidden' }) +
      lrRow('lr-p0', 304, 'W frozen', 'blue') +
      lrRow('lr-p1', 340, 'A + B trained', 'amber') +
      moral('lr-moral', 396, 'LoRA: freeze the big matrix, train a tiny low-rank update'),
    steps: [
      { line: [6, 7], say: 'A pretrained layer’s weight <b>W</b> (4096 × 4096) is <b>frozen</b>: it gets no gradients.', run: function (a) {
        a.show('lr-wl lr-W lr-cfg');
        a.set('lr-d', commas(LR.d));
      }, wait: 2400 },
      { line: [9, 10, 11, 12], say: 'Beside it sit two thin trainable matrices: <b>A</b> (8 × 4096, small random) and <b>B</b> (4096 × 8, zeros).', run: function (a) {
        a.show('lr-plus'); a.spawn('lr-A', 'lr-cfg'); a.spawn('lr-B', 'lr-cfg');
        a.set('lr-r', String(LR.r));
      }, wait: 2600 },
      { line: [11, 12], say: 'Their product <b>ΔW = B·A</b> is a full 4096 × 4096 update of rank ≤ 8 — exactly zero at the start.', run: function (a) {
        a.show('lr-dw');
        a.later(500, function () { a.flash('lr-dw'); });
      }, wait: 2600 },
      { line: 13, say: 'The update is scaled by <b>α / r = 16 / 8 = 2</b>.', run: function (a) {
        a.set('lr-al', String(LR.alpha));
        a.later(400, function () { a.set('lr-sc', String(LR.scale)); });
      }, wait: 2000 },
      { line: [15, 16, 17, 18], say: 'Forward pass: <b>h = W x + 2·B(A x)</b> — the extra path squeezes x through just 8 numbers.', run: function (a) {
        a.show('lr-fw');
        a.send('lr-W', 'lr-fw', 'W x');
        a.send('lr-dw', 'lr-fw', '2·B(A x)');
        a.later(600, function () { a.set('lr-f0', 'W x + 2·B(A x)'); a.set('lr-f1', '4096 → 8 → 4096'); });
      }, wait: 2800 },
      { line: [7, 9, 11], say: 'Training: gradients flow only into <b>A</b> and <b>B</b>, so ΔW learns while W stays untouched.', run: function (a) {
        a.send('lr-fw', 'lr-A', '∇A');
        a.send('lr-fw', 'lr-B', '∇B');
        a.set('lr-f2', 'A, B only');
        a.later(700, function () {
          a.add('lr-dw', 'xl-learned'); tone(a, 'lr-dw', 'amber');
          a.text('lr-dws', 'learned update');
          a.flash('lr-lock');
        });
      }, wait: 2800 },
      { line: [20, 21, 22, 23], say: 'Trainable: <b>8·4096 + 4096·8 = 65,536</b> vs <b>16,777,216</b> frozen — only <b>' + LR.pct + '</b>.', run: function (a) {
        a.show('lr-p0 lr-p1');
        a.css('lr-p0b', 'width', '100%'); a.set('lr-p0v', commas(LR.full));
        a.css('lr-p1b', 'width', (100 * LR.lora / LR.full).toFixed(2) + '%'); a.set('lr-p1v', commas(LR.lora) + ' · ' + LR.pct);
      }, wait: 3000 },
      { line: [25, 26, 27, 28], say: 'For inference, merge once: <b>W′ = W + 2·B·A</b> — one matrix again, no extra latency.', run: function (a) {
        a.send('lr-dw', 'lr-W', '+ 2·B·A');
        a.later(700, function () {
          a.hide('lr-A lr-B lr-dw lr-plus');
          tone(a, 'lr-W', 'green'); a.add('lr-W', 'glow');
          a.set('lr-Wt', 'W′'); a.text('lr-Ws', 'W + 2·B·A'); a.text('lr-lock', 'merged');
          a.text('lr-wlt', 'W′');
        });
      }, wait: 2800 },
      { line: 26, say: 'Each new task only needs its own small A and B — <b>65,536</b> numbers for this layer.', run: function (a) {
        a.rm('lr-W', 'glow'); a.show('lr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Mixture of Experts ======================= */
  var MO_T = ['The', 'cat', 'ran', 'fast'];
  var MO_Z = [                                     /* router scores (T x 8) */
    [0.2, 1.6, -0.3, 0.1, 0.9, -0.5, 0.4, 2.1],
    [0.3, -0.2, 1.9, 0.5, -0.1, 1.3, 0.0, 0.6],
    [1.2, 0.1, 0.4, 2.4, -0.6, 0.2, 0.8, -0.1],
    [-0.4, 0.7, 0.3, 1.0, 1.8, 0.1, 1.5, 0.2]
  ];
  var MO_N = 8, MO_K = 2, MO_D = 512;
  var MO = MO_Z.map(function (z) {
    var idx = range(MO_N).sort(function (i, j) { return z[j] - z[i]; }).slice(0, MO_K);
    var e = idx.map(function (i) { return Math.exp(z[i] - z[idx[0]]); }), s = e[0] + e[1];
    return { z: z, idx: idx, w: e.map(function (v) { return v / s; }) };
  });
  var MO_P = 2 * MO_D * 4 * MO_D;                 /* 2,097,152 params per expert FFN */
  var MO_FOCUS = 1;                               /* "cat" is walked through in detail */
  var moBar = function (z) { return (100 * (z + 1) / 3.5).toFixed(1) + '%'; };
  var moRows = ids('mo-r', MO_N), moExp = ids('mo-e', MO_N);
  var moWord = function (t) {
    var m = MO[t];
    return 'y = <b>' + f2(m.w[0]) + '</b>·E' + m.idx[0] + '(x) + <b>' + f2(m.w[1]) + '</b>·E' + m.idx[1] + '(x)';
  };
  /* show token t's router scores; top-2 highlighted when `pick` */
  var moScore = function (a, t, pick) {
    var m = MO[t];
    a.text('mo-rth', 'router(“' + MO_T[t] + '”) · 8 scores');
    a.rm(moRows, 'dim glow'); tone(a, moRows, 'gray');
    range(MO_N).forEach(function (e) { a.css('mo-r' + e + 'b', 'width', moBar(m.z[e])); a.set('mo-r' + e + 'v', m.z[e].toFixed(1)); });
    if (pick) {
      range(MO_N).forEach(function (e) {
        if (m.idx.indexOf(e) >= 0) { tone(a, 'mo-r' + e, 'green'); a.add('mo-r' + e, 'glow'); } else a.add('mo-r' + e, 'dim');
      });
    }
  };
  var moRun = function (a, t) {
    var m = MO[t];
    a.rm(moExp, 'glow'); a.add(moExp, 'dim');
    range(MO_N).forEach(function (e) { a.text('mo-e' + e + 'w', ''); });
    m.idx.forEach(function (e, j) {
      a.send('mo-t' + t, 'mo-e' + e, MO_T[t]);
      a.rm('mo-e' + e, 'dim'); a.add('mo-e' + e, 'glow');
      a.set('mo-e' + e + 'w', '×' + f2(m.w[j]));
    });
    a.text('mo-ta' + t, '→ E' + m.idx[0] + ' · E' + m.idx[1]);
    a.set('mo-yv', moWord(t));
    a.text('mo-yh', 'y<sub>' + MO_T[t] + '</sub> = Σ w·E(x)');
    range(MO_N).forEach(function (e) { a.rm('mo-g' + e, 'xl-on'); });
    m.idx.forEach(function (e) { a.add('mo-g' + e, 'xl-on'); });
  };

  S.push({
    id: 'mixture-of-experts', title: 'Mixture of Experts', pillar: 'Architecture', file: 'moe.py',
    tag: 'A <b>router</b> sends each token to only its top-k experts, so a huge model spends little compute per token.',
    code: [
      'import torch',
      'import torch.nn as nn',
      'import torch.nn.functional as F',
      '',
      'class MoE(nn.Module):',
      '    def __init__(self, d=512, n=8, k=2):',
      '        super().__init__()',
      '        self.router = nn.Linear(d, n)',
      '        self.experts = nn.ModuleList(',
      '            [FFN(d, 4*d) for _ in range(n)])',
      '        self.k = k',
      '',
      '    def forward(self, x):          # (T, d)',
      '        s = self.router(x)         # (T, 8)',
      '        top, idx = s.topk(self.k, dim=-1)',
      '        w = F.softmax(top, dim=-1) # (T, 2)',
      '        y = torch.zeros_like(x)',
      '        for t in range(x.shape[0]):',
      '            for j in range(self.k):',
      '                e = self.experts[idx[t, j]]',
      '                y[t] += w[t, j] * e(x[t])',
      '        return y',
      '',
      '# FFN(512, 2048): 2*512*2048 = 2.10M',
      '# stored: 8 experts = 16.8M params',
      '# used per token: 2 experts = 4.19M'
    ].join('\n'),
    html: svg() +
      I('mo-tl', 24, 46, '<b>tokens</b> x', { cls: 'label hidden' }) +
      MO_T.map(function (w, t) {
        return I('mo-t' + t, 24, 74 + t * 66, '<b>' + w + '</b><small id="mo-ta' + t + '">&nbsp;</small>', { w: 92, h: 52, cls: 'xl-tok blue hidden' });
      }).join('') +
      I('mo-rt', 132, 46, '<div class="hd" id="mo-rth">router · 8 scores</div>', { w: 262, h: 302, cls: 'card gray hidden' }) +
      range(MO_N).map(function (e) {
        return I('mo-r' + e, 146, 84 + e * 32, '<span class="xl-el">E' + e + '</span><span class="xl-bar"><i id="mo-r' + e + 'b"></i></span>' +
          '<b class="xl-bv" id="mo-r' + e + 'v">–</b>', { w: 234, h: 26, cls: 'xl-prow gray hidden' });
      }).join('') +
      range(MO_N).map(function (e) {
        return I('mo-e' + e, 420 + (e % 4) * 92, 48 + Math.floor(e / 4) * 66, '<b>E' + e + '</b><small>FFN</small>' +
          '<span class="xl-w" id="mo-e' + e + 'w"></span>', { w: 84, h: 56, cls: 'xl-exp purple hidden' });
      }).join('') +
      I('mo-y', 420, 184, '<div class="hd" id="mo-yh">y = Σ w·E(x)</div><div class="xl-eq" id="mo-yv">–</div>', { w: 360, cls: 'card green hidden' }) +
      I('mo-pc', 420, 264, '<div class="hd">expert params: 2·512·2048 = ' + mil(MO_P) + ' each</div>' +
        '<div class="xl-segs">' + range(MO_N).map(function (e) { return '<i id="mo-g' + e + '">E' + e + '</i>'; }).join('') + '</div>' +
        '<div class="field"><i>active / stored</i><b>' + mil(MO_K * MO_P) + ' / ' + mil(MO_N * MO_P) + ' = ' +
        (100 * MO_K / MO_N) + '%</b></div>', { w: 360, cls: 'card purple hidden' }) +
      moral('mo-moral', 398, 'MoE: store many experts, run only the top-k for each token'),
    steps: [
      { line: [7, 8, 9], say: 'The layer holds <b>8 expert FFNs</b> plus a tiny <b>router</b>; tokens arrive as rows of x.', run: function (a) {
        a.show(moExp);
        a.show('mo-tl');
        range(4).forEach(function (t) { a.later(t * 140, function () { a.show('mo-t' + t); }); });
      }, wait: 2400 },
      { line: 13, say: 'The router scores <b>all 8 experts</b> for “cat” — one linear layer, one number each.', run: function (a) {
        a.show(['mo-rt'].concat(moRows));
        a.add('mo-t' + MO_FOCUS, 'glow');
        a.send('mo-t' + MO_FOCUS, 'mo-rt', 'cat');
        a.later(500, function () { moScore(a, MO_FOCUS, false); });
      }, wait: 2600 },
      { line: 14, say: '<b>Top-2</b>: E' + MO[1].idx[0] + ' (' + MO[1].z[MO[1].idx[0]].toFixed(1) + ') and E' + MO[1].idx[1] + ' (' +
        MO[1].z[MO[1].idx[1]].toFixed(1) + ') are kept; the other six are skipped.', run: function (a) {
        moScore(a, MO_FOCUS, true);
      }, wait: 2400 },
      { line: 15, say: 'Softmax over the two kept scores gives the mixing weights <b>' + f2(MO[1].w[0]) + '</b> and <b>' + f2(MO[1].w[1]) + '</b>.', run: function (a) {
        a.show('mo-y');
        a.set('mo-yv', 'w = softmax([' + MO[1].z[MO[1].idx[0]].toFixed(1) + ', ' + MO[1].z[MO[1].idx[1]].toFixed(1) + ']) = [<b>' +
          f2(MO[1].w[0]) + '</b>, <b>' + f2(MO[1].w[1]) + '</b>]');
      }, wait: 2600 },
      { line: [17, 18, 19, 20], say: 'Only those two experts run on “cat”; their outputs are blended by the weights.', run: function (a) {
        a.show('mo-pc');
        moRun(a, MO_FOCUS);
      }, wait: 2800 },
      { line: [13, 14, 17, 18, 19, 20], say: 'Each token is routed on its own: The → E7·E1, ran → E3·E0, fast → E4·E6.', run: function (a) {
        a.rm('mo-t' + MO_FOCUS, 'glow');
        [0, 2, 3].forEach(function (t, n) {
          a.later(n * 1000, function () {
            a.rm(ids('mo-t', 4), 'glow'); a.add('mo-t' + t, 'glow');
            moScore(a, t, true); moRun(a, t);
          });
        });
      }, wait: 3800 },
      { line: [23, 24, 25], say: 'Per token only <b>2 of 8</b> experts run: ' + mil(MO_K * MO_P) + ' of ' + mil(MO_N * MO_P) + ' expert params — <b>25%</b>.', run: function (a) {
        a.rm(ids('mo-t', 4), 'glow');
        a.flash('mo-pc');
      }, wait: 2800 },
      { line: [9, 19], say: 'Across the sentence all 8 experts got work — training adds a <b>load-balancing loss</b> to keep it that way.', run: function (a) {
        a.rm(moExp, 'dim glow');
        range(4).forEach(function (t) { MO[t].idx.forEach(function (e, j) { a.set('mo-e' + e + 'w', MO_T[t]); }); });
        a.add(moExp, 'glow');
      }, wait: 3000 },
      { line: 21, say: 'Total parameters set the model’s capacity; <b>active</b> parameters set its cost per token.', run: function (a) {
        a.rm(moExp, 'glow'); a.show('mo-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. AI agents & tool calling ======================= */
  var C_TO_F = function (c) { return c * 9 / 5 + 32; };
  var AG_TEMP = 18, AG_F = C_TO_F(AG_TEMP);          /* 64.4 */
  var AG_FS = String(Math.round(AG_F * 10) / 10);
  var AG_M = [
    ['system', 'gray', 'You can call tools. Be brief.'],
    ['user', 'blue', 'Weather in Paris, in °F?'],
    ['assistant', 'purple', '→ get_weather(city="Paris")'],
    ['tool', 'amber', '{"temp_c": ' + AG_TEMP + ', "sky": "rain"}'],
    ['assistant', 'purple', '→ calculator("18*9/5+32")'],
    ['tool', 'amber', AG_FS],
    ['assistant', 'green', 'Paris: ' + AG_FS + '°F and rainy.']
  ];
  var agN = function (a, n) { a.set('ag-n', String(n)); };
  var agMsg = function (a, k) { a.show('ag-m' + k); a.flash('ag-m' + k); agN(a, k + 1); };
  var agLLM = function (a, step, dec) { a.set('ag-st', step + ' / 5'); a.set('ag-dec', dec); };
  var AG_TOOLS = ['ag-tw', 'ag-tc', 'ag-ts'];

  S.push({
    id: 'ai-agents', title: 'AI Agents & Tool Calling', pillar: 'Applications', file: 'agent.py',
    tag: 'An agent is an LLM in a loop: it asks for <b>tools</b> in structured JSON, reads the results, and decides what to do next.',
    code: [
      'import json',
      '',
      'TOOLS = {"get_weather": get_weather,',
      '         "calculator": calculator}',
      '',
      'msgs = [',
      '  {"role": "system", "content": SYS},',
      '  {"role": "user",',
      '   "content": "Weather in Paris, in °F?"}]',
      '',
      'for step in range(MAX_STEPS):  # 5',
      '    reply = llm(msgs, tools=TOOLS)',
      '    msgs.append(reply)',
      '    if not reply.tool_calls:',
      '        break                  # answer',
      '    for call in reply.tool_calls:',
      '        fn = TOOLS[call.name]',
      '        args = json.loads(call.arguments)',
      '        result = fn(**args)',
      '        msgs.append({',
      '            "role": "tool",',
      '            "tool_call_id": call.id,',
      '            "content": json.dumps(result)})',
      '',
      'print(reply.content)'
    ].join('\n'),
    html: svg() +
      I('ag-ml', 24, 40, '<span class="region-l">messages (context)</span>', { w: 330, h: 340, cls: 'region hidden' }) +
      I('ag-nl', 222, 46, 'len = <b id="ag-n">0</b>', { w: 120, cls: 'label xl-right hidden' }) +
      AG_M.map(function (m, k) {
        return I('ag-m' + k, 36, 72 + k * 42, '<b>' + m[0] + '</b><span>' + m[2] + '</span>', { w: 306, h: 36, cls: 'xl-msg ' + m[1] + ' hidden' });
      }).join('') +
      I('ag-llm', 380, 60, '<div class="hd">llm(msgs, tools)</div>' +
        '<div class="field"><i>step</i><b id="ag-st">–</b></div>' +
        '<div class="field"><i>decides</i><b id="ag-dec">–</b></div>', { w: 200, cls: 'card purple hidden' }) +
      I('ag-tw', 604, 60, '<b>get_weather</b><small>🌦 weather API</small>', { w: 176, h: 50, cls: 'xl-tool amber hidden' }) +
      I('ag-tc', 604, 120, '<b>calculator</b><small>🧮 evaluates math</small>', { w: 176, h: 50, cls: 'xl-tool amber hidden' }) +
      I('ag-ts', 604, 180, '<b>search</b><small>🔎 web search</small>', { w: 176, h: 50, cls: 'xl-tool amber hidden' }) +
      I('ag-call', 380, 248, '<div class="hd">tool call (JSON)</div><pre class="xl-json" id="ag-cj"></pre>', { w: 400, cls: 'card purple hidden' }) +
      I('ag-res', 380, 340, '<div class="hd">tool result</div><pre class="xl-json" id="ag-rj"></pre>', { w: 400, cls: 'card amber hidden' }) +
      I('ag-fin', 380, 248, '<div class="hd">final answer · no tool_calls → break</div>' +
        '<div class="xl-eq">Paris: <b>' + AG_FS + '°F</b> and rainy — take an umbrella.</div>', { w: 400, cls: 'card green hidden' }) +
      I('ag-stop', 380, 336, '⛔ stop when: no tool call <b>or</b> step = MAX_STEPS', { w: 400, cls: 'chip red xl-stop hidden' }) +
      moral('ag-moral', 398, 'Agent = LLM in a loop: think → call tool → read result → repeat'),
    steps: [
      { line: [5, 6, 7, 8], say: 'The <b>goal</b> arrives as a message list: a system prompt plus the user’s question.', run: function (a) {
        a.show('ag-ml ag-nl'); agN(a, 0);
        a.later(300, function () { agMsg(a, 0); });
        a.later(800, function () { agMsg(a, 1); });
      }, wait: 2400 },
      { line: [2, 3, 10, 11], say: 'The LLM reads the messages <b>and the tool list</b>, and decides it needs live data.', run: function (a) {
        a.show(['ag-llm'].concat(AG_TOOLS));
        a.send('ag-m1', 'ag-llm', 'msgs');
        agLLM(a, 1, 'call a tool');
        a.later(700, function () { a.add('ag-tw', 'glow'); });
      }, wait: 2600 },
      { line: [11, 12, 15, 16, 17], say: 'It replies with a <b>structured tool call</b>: JSON naming the tool and its arguments.', run: function (a) {
        a.show('ag-call');
        a.set('ag-cj', '{"name": "get_weather",\n "arguments": {"city": "Paris"}}');
        a.send('ag-llm', 'ag-call', 'JSON');
        a.later(600, function () { agMsg(a, 2); });
      }, wait: 2800 },
      { line: 18, say: 'The runtime parses the JSON and <b>runs the real tool</b>: get_weather(city="Paris").', run: function (a) {
        a.send('ag-call', 'ag-tw', 'Paris');
        a.later(800, function () {
          a.show('ag-res'); a.set('ag-rj', AG_M[3][2]);
          a.send('ag-tw', 'ag-res', '18 °C');
        });
      }, wait: 2600 },
      { line: [19, 20, 21, 22], say: 'The result is <b>appended to the context</b> as a <code>tool</code> message.', run: function (a) {
        a.send('ag-res', 'ag-m3', 'tool');
        a.later(600, function () { agMsg(a, 3); });
      }, wait: 2400 },
      { line: [10, 11, 16, 18, 19], say: 'Round 2: it still needs °F, so it calls <b>calculator</b> and gets ' + AG_FS + '.', run: function (a) {
        a.rm('ag-tw', 'glow'); a.add('ag-tc', 'glow');
        a.send('ag-m3', 'ag-llm', 'msgs');
        agLLM(a, 2, 'call a tool');
        a.set('ag-cj', '{"name": "calculator",\n "arguments": {"expr": "18*9/5+32"}}');
        a.later(500, function () { agMsg(a, 4); a.send('ag-call', 'ag-tc', '18*9/5+32'); });
        a.later(1300, function () { a.set('ag-rj', AG_FS); agMsg(a, 5); });
      }, wait: 3200 },
      { line: [11, 12, 13, 14], say: 'Round 3: no tool call this time — the reply is the <b>final answer</b>, so the loop breaks.', run: function (a) {
        a.rm(AG_TOOLS, 'glow');
        a.send('ag-m5', 'ag-llm', 'msgs');
        agLLM(a, 3, 'answer');
        a.hide('ag-call ag-res');
        a.later(500, function () { a.show('ag-fin'); agMsg(a, 6); a.add('ag-m6', 'glow'); });
      }, wait: 3000 },
      { line: [10, 24], say: '<code>MAX_STEPS</code> is the safety net: a confused agent is cut off after 5 rounds.', run: function (a) {
        a.rm('ag-m6', 'glow');
        a.show('ag-stop');
      }, wait: 2600 },
      { line: 24, say: 'Every tool result becomes context the model reads on its next turn.', run: function (a) {
        a.show('ag-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_ADVANCED = S;
})();
