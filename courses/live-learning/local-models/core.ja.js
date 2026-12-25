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
    level: 'core', id: 'why-local', title: 'なぜ小さく、ローカルなのか？', pillar: '基礎', file: 'why_local.py',
    tag: '小さなモデルを自分のマシンで動かすと、4つのものが手に入ります。<b>プライバシー</b>、予測できる<b>コスト</b>、低い<b>レイテンシ</b>、そして<b>オフライン</b>でも動くこと。代わりにモデルの能力は下がります。',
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
      wl.I('office', 20, 28, '<span class="tlocalmodel-rl">Kumo 法律事務所</span>', { w: 470, h: 170, cls: 'tlocalmodel-region green hidden' }) +
      wl.card('app', 40, 66, 160, 'チームアプリ', '契約について質問', 'blue') +
      wl.card('local', 300, 66, 170, 'ローカルモデル', '事務所のマシンで動く小型モデル', 'green') +
      wl.card('cloud', 590, 66, 190, 'クラウド API', '大型モデル、トークン課金', 'purple') +
      wl.I('leave', 508, 140, '<span class="tlocalmodel-tag">データが事務所の外へ</span>', { cls: 'red hidden' }) +
      wl.I('stay', 206, 128, '<span class="tlocalmodel-tag">社内にとどまる</span>', { cls: 'green hidden' }) +
      wl.I('cut', 508, 140, '<span class="tlocalmodel-tag">✕ ネットワークなし</span>', { cls: 'red hidden' }) +
      wl.I('hdr', 20, 216, '<span id="tlocalmodel-wl-hdrt"></span>', { cls: 'tlocalmodel-hdr hidden' }) +
      wl.meter('m1', 20, 244, 470, 'クラウド API', { lw: 120, vw: 90, tone: 'purple' }) +
      wl.meter('m2', 20, 290, 470, 'ローカルモデル', { lw: 120, vw: 90, tone: 'green' }) +
      wl.note('n', 510, 214, 270) +
      wl.note('catch', 20, 216, 760) +
      wl.moral('moral', 392, 'プライバシー・コスト・速度・オフラインが重要で、小さなモデルで十分ならローカルへ'),
    steps: [
      { line: [3, 4, 5, 6], say: '法律事務所のチームアプリが契約についての質問に答えます。質問ごとに<b>クラウド</b>の大型モデルへ送ることも、事務所のマシンで動く<b>小型モデル</b>に聞くこともできます。', run: function (a) {
        wl.paint(a, WL_BASE);
        a.rm(wl.id('cloud'), 'dim'); a.rm(wl.id('wc'), 'dashed');
      }, wait: 3400 },
      { line: [4, 5], say: '<b>プライバシー。</b>クラウドでは、契約書そのものが他社のサーバーへ渡ります。相手の契約、ログの扱い、データセンターの場所に頼ることになります。', run: function (a) {
        wl.paint(a, WL_BASE + ' leave', 'wc');
        a.rm(wl.id('cloud'), 'dim'); a.rm(wl.id('wc'), 'dashed');
        a.send(wl.id('app'), wl.id('cloud'), 'contract.pdf', 'bad');
      }, wait: 3600 },
      { line: [6], say: 'ローカルモデルなら、文書は事務所のネットワークから<b>一度も出ません</b>。顧客ファイル、診療記録、ソースコードなら、それだけで設計が決まることもあります。', run: function (a) {
        wl.paint(a, WL_BASE + ' leave stay', 'wc wl');
        a.rm(wl.id('cloud'), 'dim'); a.rm(wl.id('wc'), 'dashed');
        a.send(wl.id('app'), wl.id('local'), 'contract.pdf', 'ok');
      }, wait: 3400 },
      { line: [8, 9], say: '<b>コスト。</b>クラウドはトークンごとに課金します。1,500 トークンのリクエストが 60,000件で 9,000万トークン、100万あたり $3（例）なら月 <b>$' + WL_CLOUD + '</b>。使うほど請求も増えます。', run: function (a) {
        wl.paint(a, WL_BASE + ' hdr m1 n', 'wc wl');
        a.rm(wl.id('cloud'), 'dim'); a.rm(wl.id('wc'), 'dashed');
        wl.text(a, 'hdrt', '月額コスト・9,000万トークン・<small>価格は例</small>');
        wl.mset(a, 'm1', WL_CLOUD / 300, '$' + WL_CLOUD + ' / 月');
        wl.say(a, 'n', 'purple', TLM.comma(WL.req) + ' リクエスト × ' + TLM.comma(WL.tok) + ' トークン = <b>9,000万トークン</b>。× 100万あたり $3.00 = <b>$' + WL_CLOUD + '</b>。トークンが増えるたびに増えます。');
      }, wait: 3600 },
      { line: [10, 11], say: 'ローカルのマシンは<b>固定</b>費です。$3,600 を 36 か月に分けて電気代 $20 を足すと、チームがどれだけ使っても月 <b>$' + WL_LOCAL + '</b> です。', run: function (a) {
        wl.paint(a, WL_BASE + ' hdr m1 m2 n', 'wc wl');
        a.rm(wl.id('cloud'), 'dim'); a.rm(wl.id('wc'), 'dashed');
        wl.text(a, 'hdrt', '月額コスト・9,000万トークン・<small>価格は例</small>');
        wl.mset(a, 'm1', WL_CLOUD / 300, '$' + WL_CLOUD + ' / 月');
        wl.mset(a, 'm2', WL_LOCAL / 300, '$' + WL_LOCAL + ' / 月');
        wl.say(a, 'n', 'green', '損益分岐点：$' + WL_LOCAL + ' ÷ 100万あたり $3.00 = 月 <b>' + (WL_BREAK / 1e6) + 'M トークン</b>。それ以下ならクラウドが安く、それ以上ならマシンが勝ちます。');
      }, wait: 3800 },
      { line: [13, 14], say: '<b>レイテンシ。</b>クラウドでは、最初の言葉が出るまでにネットワークの往復と待ち行列が加わります。ローカルのチップは遅くても、始まりは早いのです。', run: function (a) {
        wl.paint(a, WL_BASE + ' hdr m1 m2 n', 'wc wl');
        a.rm(wl.id('cloud'), 'dim'); a.rm(wl.id('wc'), 'dashed');
        wl.text(a, 'hdrt', '最初のトークンまでの時間・<small>例</small>');
        wl.mset(a, 'm1', WL_TC / 700, WL_TC + ' ms');
        wl.mset(a, 'm2', WL_TL / 700, WL_TL + ' ms');
        wl.say(a, 'n', 'amber', 'クラウド：ネットワーク ' + WL.net + ' ms + 待ち行列 ' + WL.queue + ' ms + プロンプトの読み込み ' + WL.prefillC + ' ms = <b>' + WL_TC + ' ms</b>。ローカル：ネットワークも待ち行列もなし：<b>' + WL_TL + ' ms</b>。');
      }, wait: 3800 },
      { line: [3, 4, 6], say: '<b>オフライン。</b>ネットワークが切れると、クラウド側はそのまま失敗します。ローカルモデルは答え続けます。', run: function (a) {
        wl.paint(a, WL_BASE + ' cut stay hdr m1 m2 n', 'wc wl');
        a.add(wl.id('cloud'), 'dim'); a.add(wl.id('wc'), 'dashed');
        wl.text(a, 'hdrt', 'ネットワーク断');
        wl.mset(a, 'm1', 0, '応答なし');
        wl.mset(a, 'm2', 1, '動作中');
        wl.say(a, 'n', 'green', '工場の現場、船、列車、遠隔地の診療所：接続が切れても、ローカルモデルは動き続けます。');
      }, wait: 3400 },
      { line: [2], say: '<b>注意点：</b>小さなモデルは、最大級のクラウドモデルより知識も推論力も劣ります。そしてハードウェア、更新、セキュリティは自分の責任になります。', run: function (a) {
        wl.paint(a, WL_BASE + ' stay catch', 'wl');
        a.rm(wl.id('cloud'), 'dim'); a.rm(wl.id('wc'), 'dashed');
        wl.say(a, 'catch', 'amber', '<b>トレードオフ。</b>モデルが小さい = 難しいタスクで<b>品質が下がる</b>・ハードウェアの初期購入・パッチ、監視、更新は<b>自分で</b>。 ' +
          '小さなモデルがそのタスクに<b>十分</b>で、プライバシー・コスト・レイテンシ・オフラインの少なくとも1つが本当に重要なとき、ローカルが勝ちます。');
      }, wait: 4000 },
      { line: [0, 15], say: 'ローカルにする理由は4つ、大きなトレードオフは1つ。このトラックの残りは、小さなモデルを十分に良くする方法です。', run: function (a) {
        wl.paint(a, WL_BASE + ' stay catch moral', 'wl');
        a.rm(wl.id('cloud'), 'dim'); a.rm(wl.id('wc'), 'dashed');
        wl.say(a, 'catch', 'amber', '<b>トレードオフ。</b>モデルが小さい = 難しいタスクで<b>品質が下がる</b>・ハードウェアの初期購入・パッチ、監視、更新は<b>自分で</b>。 ' +
          '小さなモデルがそのタスクに<b>十分</b>で、プライバシー・コスト・レイテンシ・オフラインの少なくとも1つが本当に重要なとき、ローカルが勝ちます。');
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
    if (fi < 0) { TLM.stackSet(a, SMP, 'lap', SM_W, SM_LAP, [[SM_LOS, 'gray'], [0, 'blue'], [0, 'purple']]); sm.text(a, 'laprt', 'OS + アプリ <b>' + SM_LOS + ' GB</b>・空き <b>' + SM_FREE + ' GB</b>'); return; }
    var w = SM_GB[fi], ov = Math.round(w * (SM_OV - 1) * 100) / 100, need = smNeed(SM_P, SM_F[fi][1]);
    var over = TLM.stackSet(a, SMP, 'lap', SM_W, SM_LAP, [[SM_LOS, 'gray'], [w, 'blue'], [ov, 'purple']]);
    var left = Math.round((SM_FREE - need) * 10) / 10;
    sm.text(a, 'laprt', '8B ' + SM_F[fi][0] + ' の必要量 <b>' + need + ' GB</b>・空き ' + SM_FREE + ' GB → ' +
      (over ? '<b class="tlocalmodel-no">収まらない</b>' : '<b class="tlocalmodel-ok">収まる</b>、残り ' + left + ' GB'));
  };
  var smPhone = function (a, p) {
    if (!p) { TLM.stackSet(a, SMP, 'ph', SM_W, SM_PH, [[SM_POS, 'gray'], [0, 'blue'], [0, 'purple']]); sm.text(a, 'phrt', 'OS + アプリ <b>' + SM_POS + ' GB</b>・空き <b>' + SM_PFREE + ' GB</b>'); return; }
    var w = p * 0.5 / 1e9, need = smNeed(p, 0.5), ov = Math.round((need - w) * 100) / 100;
    var over = TLM.stackSet(a, SMP, 'ph', SM_W, SM_PH, [[SM_POS, 'gray'], [w, 'blue'], [ov, 'purple']]);
    sm.text(a, 'phrt', (p / 1e9) + 'B int4 の必要量 <b>' + need + ' GB</b>・空き ' + SM_PFREE + ' GB → ' +
      (over ? '<b class="tlocalmodel-no">収まらない</b>' : '<b class="tlocalmodel-ok">収まる</b>'));
  };
  var SM_ROWS = 'hdr f0 f1 f2 f3';

  S.push({
    level: 'core', id: 'size-memory', title: 'モデルサイズとメモリ', pillar: 'サイジング', file: 'memory.py',
    tag: '必要なメモリ ≈ <b>パラメータ数 × パラメータあたりのバイト数</b>、さらに KV キャッシュとランタイム用に約 20%。何かをダウンロードする前に、この計算をしましょう。',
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
      sm.I('hdr', 20, 14, '8B パラメータ × それぞれのバイト数', { cls: 'tlocalmodel-hdr hidden' }) +
      SM_F.map(function (f, i) {
        return sm.meter('f' + i, 20, 44 + i * 44, 380, '<span class="tlocalmodel-fmt">' + f[0] + '</span> ' + f[1] + ' B', { lw: 110, vw: 56, tone: ['gray', 'blue', 'purple', 'green'][i] });
      }).join('') +
      sm.note('n', 20, 230, 380) +
      sm.I('laph', 430, 14, 'ノートPC・メモリ 16 GB', { cls: 'tlocalmodel-hdr hidden' }) +
      TLM.stackHtml(SMP, 'lap', 430, 44, SM_W, 40, 3) +
      sm.I('lapr', 430, 92, '<span id="tlocalmodel-sm-laprt"></span>', { w: SM_W, cls: 'tlocalmodel-sub hidden' }) +
      sm.I('phh', 430, 178, 'スマートフォン・メモリ 8 GB', { cls: 'tlocalmodel-hdr hidden' }) +
      TLM.stackHtml(SMP, 'ph', 430, 208, SM_W, 40, 3) +
      sm.I('phr', 430, 256, '<span id="tlocalmodel-sm-phrt"></span>', { w: SM_W, cls: 'tlocalmodel-sub hidden' }) +
      sm.moral('moral', 392, 'パラメータ × バイト × 1.2：空きメモリに収まらなければ、うまく動かない'),
    steps: [
      { line: [0], say: 'モデルとはパラメータ<b>そのもの</b>です。「8B」モデルは 80 億個の数を持ちます。動かすには、そのすべてがメモリに載っていなければなりません。', run: function (a) {
        sm.paint(a, SM_ROWS); smRows(a, 0);
      }, wait: 3200 },
      { line: [1, 3, 4, 5], say: '32ビット浮動小数点では1つの数が <b>4 バイト</b>：8B × 4 = <b>32 GB</b>。学習ではよく使いますが、推論でこれが必要なことはまれです。', run: function (a) {
        sm.paint(a, SM_ROWS); smRows(a, 1); a.flash(sm.id('f0'));
      }, wait: 3400 },
      { line: [1, 5], say: 'ほとんどのオープンモデルは <b>16ビット</b>（fp16 または bf16）で公開されています。1つ 2 バイトで <b>16 GB</b>。多くのノートPCにはすでに大きすぎます。', run: function (a) {
        sm.paint(a, SM_ROWS); smRows(a, 2); a.flash(sm.id('f1'));
      }, wait: 3400 },
      { line: [1, 5], say: '8ビットに<b>量子化</b>すると1つ 1 バイトで <b>8 GB</b>、4ビットなら半バイトで <b>4 GB</b>。同じモデルで、fp32 の8分の1のメモリです。', run: function (a) {
        sm.paint(a, SM_ROWS); smRows(a, 4); a.flash(sm.id('f2 f3'));
      }, wait: 3400 },
      { line: [7, 8, 9], say: '重みがすべてではありません。会話の <b>KV キャッシュ</b>、ランタイム、作業用バッファが加わります。大まかな目安は <b>× 1.2</b>、長いコンテキストならそれ以上です。', run: function (a) {
        sm.paint(a, SM_ROWS + ' n'); smRows(a, 4);
        sm.say(a, 'n', 'purple', '<b>必要量 ≈ パラメータ × バイト × 1.2</b><br>8B の int4：8 × 0.5 = 重み 4 GB → 実行には約 <b>4.8 GB</b>。長いチャットでは KV キャッシュがさらに増えます。');
      }, wait: 3800 },
      { line: [11, 12], say: '16 GB のノートPCは、OS とアプリを読み込むと空きは約 <b>10 GB</b>。16ビットのモデルは 19.2 GB 必要なので、<b>収まりません</b>。', run: function (a) {
        sm.paint(a, SM_ROWS + ' n laph lap lapr'); smRows(a, 4); smLap(a, 1);
        sm.say(a, 'n', 'red', 'fp16：16 GB × 1.2 = <b>19.2 GB</b> &gt; 空き 10 GB。ランタイムはディスクにスワップするか、読み込みを拒否します。');
      }, wait: 3800 },
      { line: [13], say: '8ビットなら 9.6 GB で<b>収まります</b>が、余裕は 0.4 GB だけ。ブラウザを開くとスワップが始まります。', run: function (a) {
        sm.paint(a, SM_ROWS + ' n laph lap lapr'); smRows(a, 4); smLap(a, 2);
        sm.say(a, 'n', 'amber', 'int8：8 GB × 1.2 = <b>9.6 GB</b> ≤ 空き 10 GB。計算上は収まりますが、実際にはぎりぎりです。');
      }, wait: 3600 },
      { line: [14], say: '4ビットなら <b>4.8 GB</b> で、長いコンテキストや他の作業にも余裕が残ります。ローカルモデルを量子化して動かすのが普通なのはこのためです。', run: function (a) {
        sm.paint(a, SM_ROWS + ' n laph lap lapr'); smRows(a, 4); smLap(a, 3);
        sm.say(a, 'n', 'green', 'int4：4 GB × 1.2 = <b>4.8 GB</b>。16 GB のノートPCで余裕です。');
      }, wait: 3600 },
      { line: [15, 16, 17], say: 'スマートフォンはもっと厳しく、8 GB のうち空きは <b>3.5 GB</b> ほど。4ビットでも 8B モデルは大きすぎます。<b>3B</b> モデルの 4ビット（1.8 GB）なら収まります。', run: function (a) {
        sm.paint(a, SM_ROWS + ' n laph lap lapr phh ph phr'); smRows(a, 4); smLap(a, 3); smPhone(a, 3e9);
        sm.say(a, 'n', 'blue', '8B int4 = 4.8 GB &gt; 空き 3.5 GB ✕<br>3B int4 = 3 × 0.5 × 1.2 = <b>1.8 GB</b> ✓');
      }, wait: 3800 },
      { line: [8, 9], say: '1行の計算で、端末に載るモデルサイズと形式が分かります。', run: function (a) {
        sm.paint(a, SM_ROWS + ' n laph lap lapr phh ph phr moral'); smRows(a, 4); smLap(a, 3); smPhone(a, 3e9);
        sm.say(a, 'n', 'blue', '8B int4 = 4.8 GB &gt; 空き 3.5 GB ✕<br>3B int4 = 3 × 0.5 × 1.2 = <b>1.8 GB</b> ✓');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Small vs large: pick by task ======================= */
  /* task, volume per month, quality bar %, small-model score %, large-model score % (fictional test set) */
  var SL_T = [
    ['サポートチケットの振り分け', 50000, 90, 94, 96],
    ['請求書の項目抽出', 10000, 95, 91, 97],
    ['会議メモの要約', 20000, 85, 88, 93],
    ['多段階の契約書推論', 2000, 80, 58, 86]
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
      sl.text(a, r + 'p', upto >= 4 ? '<span class="tlocalmodel-tag">' + (SL_PICK[i] === 'small' ? '小型 3B' : '大型') + '</span>' : '');
      sl.tone(a, r, upto >= 4 ? (SL_PICK[i] === 'small' ? 'green' : 'purple') : 'gray');
    });
  };

  S.push({
    level: 'core', id: 'small-vs-large', title: '小型か大型か：タスクで選ぶ', pillar: '選択', file: 'pick_model.py',
    tag: '「どのモデルが一番か？」ではなく、「このタスクの<b>基準を満たす最小のモデル</b>はどれか？」と問いましょう。実際の業務はたいてい組み合わせです。',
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
      sl.row('head', 20, 14, 760, 34, [[SL_W[0], 'タスク', 't'], [SL_W[1], 'リクエスト / 月', 'r'], [SL_W[2], '基準', 'r'],
        [SL_W[3], '小型 3B', 'r'], [SL_W[4], '大型', 'r'], [SL_W[5], '使用', 'ctr']], 'tlocalmodel-head') +
      SL_T.map(function (t, i) {
        return sl.row('r' + i, 20, 52 + i * 44, 760, 38, [[SL_W[0], t[0], 't'], [SL_W[1], TLM.comma(t[1]), 'r'], [SL_W[2], '', 'r', 'b'],
          [SL_W[3], '', 'r', 's'], [SL_W[4], '', 'r', 'l'], [SL_W[5], '', 'ctr', 'p']]);
      }).join('') +
      sl.meter('m1', 20, 248, 470, 'すべて大型モデル', { lw: 150, vw: 70, tone: 'purple' }) +
      sl.meter('m2', 20, 294, 470, '適正サイズ', { lw: 150, vw: 70, tone: 'green' }) +
      sl.note('n', 510, 236, 270) +
      sl.moral('moral', 392, 'タスクごとに、基準を満たす最小のモデルを使う'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'ある会社には、量が大きく違う4つの AI タスクがあります。チケットの振り分けは月 50,000回、契約書の推論はわずか 2,000回です。', run: function (a) {
        sl.paint(a, SL_TABLE); slFill(a, 0);
      }, wait: 3400 },
      { line: [0], say: 'タスクごとにビジネスが<b>品質基準</b>を決めます。テストケースのうち正解すべき割合です。請求書は経理に流れるので基準が高くなります。', run: function (a) {
        sl.paint(a, SL_TABLE); slFill(a, 1);
      }, wait: 3400 },
      { line: [1, 2, 3, 4], say: '自社のテストセットを<b>小型 3B モデル</b>に通します。振り分けと要約は合格、請求書は 4 ポイント足りず、推論は大きく不合格です。', run: function (a) {
        sl.paint(a, SL_TABLE); slFill(a, 2);
      }, wait: 3600 },
      { line: [1, 2, 3, 4], say: '<b>大型モデル</b>はすべて合格しますが、振り分けでは小型より 2 ポイント良いだけです。', run: function (a) {
        sl.paint(a, SL_TABLE); slFill(a, 3);
      }, wait: 3200 },
      { line: [7, 8, 9, 10], say: 'ルール：<b>合格する最小のモデル</b>を選ぶ。振り分けと要約は小型、請求書と推論は大型です。', run: function (a) {
        sl.paint(a, SL_TABLE); slFill(a, 4);
      }, wait: 3400 },
      { line: [2, 10], say: '請求書のような惜しい結果（95% に対して 91%）はヒントです。自社の請求書で<b>ファインチューニング</b>した小型モデルなら合格するかもしれません。どちらも不合格なら、まずタスクを直しましょう。', run: function (a) {
        sl.paint(a, SL_TABLE + ' n'); slFill(a, 4);
        a.flash(sl.id('r1'));
        sl.say(a, 'n', 'amber', '<b>惜しい？</b>より良いプロンプト、少数の例示、アダプターでのファインチューニング（上級）を試します。<b>どちらも不合格？</b>タスクを分けるか、検索を加えます。');
      }, wait: 3800 },
      { line: [12, 13, 15], say: '<b>すべて</b>を大型モデルに送ると、82,000 リクエスト × 1,000件あたり $4 = 月 <b>$' + SL_ALL + '</b>（価格は例）。', run: function (a) {
        sl.paint(a, SL_TABLE + ' m1 n'); slFill(a, 4);
        sl.mset(a, 'm1', SL_ALL / 340, '$' + SL_ALL);
        sl.say(a, 'n', 'purple', '82,000 ÷ 1,000 × $4.00 = <b>$' + SL_ALL + '</b>（月）。');
      }, wait: 3400 },
      { line: [14, 16, 17], say: '適正サイズ：小型 70,000件で $7、大型 12,000件で $48、合計 <b>$' + SL_MIX + '</b>。83% 減で、すべての基準を満たしたままです。', run: function (a) {
        sl.paint(a, SL_TABLE + ' m1 m2 n'); slFill(a, 4);
        sl.mset(a, 'm1', SL_ALL / 340, '$' + SL_ALL);
        sl.mset(a, 'm2', SL_MIX / 340, '$' + SL_MIX);
        sl.say(a, 'n', 'green', '小型：70,000 × $0.10 / 1k = $7<br>大型：12,000 × $4.00 / 1k = $48<br>合計 <b>$' + SL_MIX + '</b> (−83%).');
      }, wait: 3800 },
      { line: [8], say: '基準は品質だけではありません。レイテンシ、プライバシー、<b>言語</b>も大事です。小型モデルは日本語が弱いことが多いので、日本語のケースは別に確認しましょう。', run: function (a) {
        sl.paint(a, SL_TABLE + ' m1 m2 n'); slFill(a, 4);
        sl.mset(a, 'm1', SL_ALL / 340, '$' + SL_ALL);
        sl.mset(a, 'm2', SL_MIX / 340, '$' + SL_MIX);
        sl.say(a, 'n', 'blue', 'ほかにも確認：<b>レイテンシ</b>（入力候補は &lt; 100 ms が必要）、<b>プライバシー</b>（外に出せないデータもある）、<b>言語</b>（日本語は単独でテスト）。');
      }, wait: 3800 },
      { line: [7, 8], say: 'リーダーボードの順位ではなく、自社データで測ってタスクごとに選ぶ。', run: function (a) {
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
        ['ローカル / オンプレミス', '自分で管理するハードウェアでモデルを動かすこと：ノートPC、スマートフォン、自社の建物内のサーバー。'],
        ['小規模言語モデル', 'パラメータ数がおよそ 0.5B〜15B のモデル。GPU 1枚、ノートPC、スマートフォンに載る大きさです。'],
        ['最初のトークンまでの時間', '最初の言葉が出るまでの時間。クラウドではネットワークと待ち行列の分が加わります。'],
        ['損益分岐量', 'ローカルハードウェアの月額固定費 ÷ クラウドのトークン単価。これを超えるとローカルが安くなります。']
      ],
      pitfalls: [
        'ハードウェアの価格だけで比べる：電気代、担当者の時間、予備部品、更新もローカルのコストです。',
        'ローカルなら安全だと思い込む：マシンにはアクセス制御、パッチ適用、ログが必要です。',
        'プライバシーのためにローカルにしたのに、同じデータをクラウドのログ・監視ツールへ送ってしまう。'
      ],
      uses: [
        '建物の外に出せない文書を要約する法律事務所や病院。',
        'ネットワークなしで動く必要がある、工場の現場・船・列車のアシスタント。',
        '端末上で動くノートPCやスマートフォンの機能（音声入力、入力候補、写真検索）。'
      ],
      interview: [
        { q: 'モデルをローカルで動かさないのはどんなときですか？', a: 'タスクに最大級モデルの品質が必要で、量が少なく（損益分岐点以下）、プライバシー・レイテンシ・オフラインの要件もないときです。その場合はクラウド API のほうが安くて簡単です。' },
        { q: 'クラウドとローカルのコストはどう比べますか？', a: 'どちらも想定量での月額に直します。クラウドはトークン × 単価、ローカルはハードウェアを耐用期間で割り、電気代と運用費を足します。損益分岐量を求め、量の予測がどれだけ確かかを確認します。' }
      ]
    },
    'size-memory': {
      facts: [
        ['パラメータあたりのバイト数', 'fp32 = 4、fp16/bf16 = 2、int8 = 1、int4 = 0.5（スケール分がわずかに加わる）。'],
        ['8B の fp16', '8 × 2 = 重み 16 GB。オーバーヘッド込みで実行には約 19 GB。'],
        ['KV キャッシュ', '会話ごとのメモリ。コンテキスト長と、同時に処理するユーザー数に応じて増えます。'],
        ['GB と GiB', '1 GB = 10⁹ バイト、1 GiB = 2³⁰ バイト（7% 多い）。ツールによって混在するので、計算では統一しましょう。']
      ],
      pitfalls: [
        'KV キャッシュを忘れる：読み込めたモデルでも、長い文書でメモリ不足になることがあります。',
        '端末のメモリをすべて空きとして数える：OS、ブラウザ、他のアプリが大きな割合を使います。',
        'GB と GiB を混ぜる、あるいは数値形式を確かめずに「8B」を 8 GB と読む。'
      ],
      uses: [
        '16 GB のノートPCや 8 GB のスマートフォン向けに、ダウンロードするモデルサイズを選ぶ。',
        'GPU サーバーのサイジング：重み + 想定する同時ユーザー数分の KV キャッシュ。',
        '「無料」のオープンモデルでも新しいハードウェアが要る理由を、マネージャーに説明する。'
      ],
      interview: [
        { q: '13B モデルを 4ビットで動かすには、どれだけのメモリが必要ですか？', a: '13 × 0.5 = 重み 6.5 GB。KV キャッシュとランタイムの分として約 1.2 倍で ≈ 7.8 GB、長いコンテキストならそれ以上です。' },
        { q: 'KV キャッシュがノートPCよりサーバーで重要になるのはなぜですか？', a: 'サーバーでは多くの会話が同時に走り、それぞれが自分の KV キャッシュを持つので、キャッシュのメモリが重みを上回ることもあります。ノートPCでは会話はたいてい1つです。' }
      ]
    },
    'small-vs-large': {
      facts: [
        ['品質基準', 'タスクについてビジネスが受け入れる、自社テストセットでの最低スコア。'],
        ['適正サイズ化', '各タスクに、基準を満たす最小のモデルを割り当てること。'],
        ['ルーター', 'タスクの種類や難しさで選んだモデルに、各リクエストを送るコード。'],
        ['リーダーボード', '一般的なベンチマークによる公開ランキング。出発点であって、自分のタスクの証明ではありません。']
      ],
      pitfalls: [
        '自社のケースでテストせず、リーダーボードの順位で選ぶ。',
        '何にでも1つのモデルを使い、安い大量タスクにも大型モデルの料金を払う。',
        '平均スコアだけを見て、ある言語やカテゴリが不合格なのを見逃す。'
      ],
      uses: [
        '小型モデルでチケットを分類し、難しいものをエスカレーションするヘルプデスク。',
        '小型モデルが項目を抽出し、例外を大型モデルが処理する文書パイプライン。',
        'ローンチ前に月々の AI コストを見積もるプロダクトチーム。'
      ],
      interview: [
        { q: '基準 95% に対して小型モデルが 91% でした。どんな選択肢がありますか？', a: 'プロンプトと例示を改善する、検索を加える、アダプターで小型モデルをファインチューニングする、またはこのタスクだけ大型モデルを使う。どの案も同じテストセットで再テストします。' },
        { q: 'モデルを組み合わせると、安くて同じくらい良くなるのはなぜですか？', a: '量の大半はたいてい、小型モデルがすでに合格している簡単なタスクにあります。高価なモデルが必要なのは、難しくて量の少ないタスクだけです。' }
      ]
    }
  });
})();
