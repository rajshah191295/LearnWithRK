/* AI Infrastructure track: Real-world lessons (level 'pro').
 * An incident caused by long prompts, an API vs self-hosting break-even study, a launch capacity plan.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one draw(a, k) function that paints the whole picture of step k, so jumping lands on the
 * same picture as playback. Numbers come from fixed data; a check throws if they drift.
 * Every class and id starts with taiinfra- (shared pieces in core.css, this level in realworld.css).
 * Companies, people and figures are fictional examples; hardware numbers and prices are example values. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var F = function (s) { var r = [].slice.call(arguments, 1); return s.replace(/\{(\d+)\}/g, function (m, k) { return r[+k]; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var only = function (a, all, on) {
    var off = all.filter(function (x) { return on.indexOf(x) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var note = function (a, id, t, html) { tone(a, id, t); a.text(id, html); };
  var S = [];

  /* ======================= 1. Incident: the Monday slowdown ======================= */
  var IN_KIB = 128, IN_FREE = 60, IN_GPUS = 4, IN_PEAK = 300;          /* KV KiB per token, GiB free per GPU (from the KV cache lesson) */
  var IN_CTX = [2048, 16384];                                           /* average tokens per chat: before, after the release */
  var IN_MIB = IN_CTX.map(function (c) { return c * IN_KIB / 1024; });
  var IN_USERS = IN_MIB.map(function (m) { return Math.floor(IN_FREE * 1024 / m); });
  var IN_FLEET = IN_USERS.map(function (u) { return u * IN_GPUS; });
  var IN_WAIT = IN_PEAK - IN_FLEET[1];
  if (IN_MIB.join() !== '256,2048' || IN_USERS.join() !== '240,30' || IN_FLEET.join() !== '960,120' || IN_WAIT !== 180 ||
    IN_CTX[1] / IN_CTX[0] !== 8) throw new Error('latency-incident: data drifted');
  var IN_EV = [['09:05', 'アラート: p95 TTFT 上昇'], ['09:12', 'KV キャッシュ満杯'], ['09:20', '機能フラグをオフ'], ['09:31', '正常に復帰']];
  var IN_ITEMS = ['taiinfra-in-k0', 'taiinfra-in-k1', 'taiinfra-in-k2', 'taiinfra-in-k3', 'taiinfra-in-ch', 'taiinfra-in-us', 'taiinfra-in-fl',
    'taiinfra-in-f0', 'taiinfra-in-f1', 'taiinfra-in-f2', 'taiinfra-in-act', 'taiinfra-in-n', 'taiinfra-in-moral'].concat(ids('taiinfra-in-e', 4));
  var inDraw = function (a, k) {
    var on = ['taiinfra-in-e0', 'taiinfra-in-k0', 'taiinfra-in-n'];
    if (k >= 1) on.push('taiinfra-in-k1');
    if (k >= 2) on.push('taiinfra-in-k2', 'taiinfra-in-k3', 'taiinfra-in-e1');
    if (k >= 3) on.push('taiinfra-in-ch');
    if (k >= 4) on.push('taiinfra-in-us');
    if (k >= 5 && k < 7) on.push('taiinfra-in-fl', 'taiinfra-in-f0', 'taiinfra-in-f1', 'taiinfra-in-f2');
    if (k >= 6) on.push('taiinfra-in-e2', 'taiinfra-in-e3');
    if (k >= 7) on.push('taiinfra-in-act');
    if (k >= 8) on.push('taiinfra-in-moral');
    only(a, IN_ITEMS, on);
    var ok = k >= 6;
    a.text('taiinfra-in-k0v', ok ? '0.7 s' : '9.0 s');
    a.text('taiinfra-in-k1v', ok ? '50%' : '55%');
    a.text('taiinfra-in-k2v', ok ? '62%' : '100%');
    a.text('taiinfra-in-k3v', ok ? '0' : String(IN_WAIT));
    tone(a, 'taiinfra-in-k0 taiinfra-in-k2 taiinfra-in-k3', ok ? 'green' : 'red');
    tone(a, 'taiinfra-in-k1', ok ? 'green' : 'amber');
    a.css('taiinfra-in-cb0', 'width', pct(IN_CTX[0] / IN_CTX[1]));
    a.css('taiinfra-in-cb1', 'width', k >= 3 ? '100%' : '0%');
    a.css('taiinfra-in-f0b', 'width', pct(IN_FLEET[0] / IN_FLEET[0]));
    a.css('taiinfra-in-f1b', 'width', pct(IN_FLEET[1] / IN_FLEET[0]));
    a.css('taiinfra-in-f2b', 'width', pct(IN_PEAK / IN_FLEET[0]));
    a.rm('taiinfra-in-k1 taiinfra-in-k2 taiinfra-in-ch taiinfra-in-us', 'glow');
    if (k === 1) a.add('taiinfra-in-k1', 'glow');
    if (k === 2) a.add('taiinfra-in-k2', 'glow');
    if (k === 3) a.add('taiinfra-in-ch', 'glow');
    if (k === 4) a.add('taiinfra-in-us', 'glow');
    var notes = [
      F('月曜 09:05 JST。Hanabi Support のチャットアシスタントがオンコールのエンジニアを呼び出します: 最初のトークンまでの時間の p95 が <b>9.0 秒</b>。普段は 0.6 秒です。'),
      F('最初の確認: GPU は過負荷か？ 計算使用率は <b>55%</b>。問題なさそうに見えます。だからこそ計算使用率だけでは誤解するのです。'),
      F('サービングエンジンが本当のことを教えてくれます: <b>KV キャッシュが 100% 満杯</b>で、{0} 件のリクエストが空きを待っています。', IN_WAIT),
      F('何が変わった？ 金曜のリリースで、すべてのプロンプトに顧客の<b>チケット履歴全体</b>を付けるようになりました。会話の平均長は {0} から {1} トークンに伸びました。', comma(IN_CTX[0]), comma(IN_CTX[1])),
      F('トークンあたり {0} KiB なら、会話ごとに {1} MiB → <b>{2} MiB</b>。GPU 1 枚に入る会話は {4} 件から {3} 件になりました。', IN_KIB, IN_MIB[0], comma(IN_MIB[1]), IN_USERS[1], IN_USERS[0]),
      F('GPU {0} 枚で {1} 件の会話を扱えたのが、今は <b>{2}</b> 件だけ。月曜のピークは {3} 件なので、<b>{4}</b> 件がキューで待ちます。', IN_GPUS, IN_FLEET[0], IN_FLEET[1], IN_PEAK, IN_WAIT),
      F('<b>まず緩和、修正は後で</b>: 09:20 にチームは機能フラグをオフにします。09:31 には p95 が 0.7 秒に戻ります。'),
      F('フォローアップの対応はブレームレスなポストモーテムにまとめ、それぞれに担当者と期日を付けます。'),
      F('容量はリクエスト数ではなく、<b>コンテキストのトークン数</b>で数えます。')
    ];
    note(a, 'taiinfra-in-n', k >= 6 ? 'green' : k >= 2 ? 'red' : 'amber', notes[k]);
  };
  S.push({
    level: 'pro', id: 'latency-incident', title: '障害対応: 月曜朝の遅延', pillar: '運用', file: 'postmortem.md', lang: 'notes',
    tag: '機能のリリースでプロンプトが 8 倍に伸びました。GPU の計算は問題なさそうでしたが、<b>KV キャッシュ</b>が満杯になり、ユーザーが待たされました。オンコールのエンジニアと一緒に、アラートから<b>緩和</b>、そして<b>ポストモーテム</b>までを追います。',
    code: [
      '# ポストモーテム: チャットの回答が遅い（Hanabi Support、架空）',
      '',
      '## タイムライン（JST）',
      '- 09:05 アラート: p95 TTFT 9.0 秒（通常 0.6 秒）',
      '- 09:08 GPU 計算使用率 55%: ボトルネックではない',
      '- 09:12 KV キャッシュ 100% 満杯、180 件が待機',
      '- 09:20 機能フラグ "full-history" をオフ',
      '- 09:31 p95 TTFT が 0.7 秒に戻る',
      '',
      '## 原因',
      '- 金曜のリリースでプロンプトにチケット履歴全体を追加',
      '- 平均コンテキスト 2,048 -> 16,384 トークン（8 倍）',
      '- 会話あたりの KV キャッシュ 256 MiB -> 2 GiB',
      '- GPU あたりの会話 240 -> 30、全体 960 -> 120、ピーク 300',
      '',
      '## 対応（担当者、期日）',
      '- 履歴を最大 1,500 トークンに要約する',
      '- ゲートウェイでリクエストごとのコンテキストに上限を設ける',
      '- リリース前に長いプロンプトで負荷試験をする',
      '- KV キャッシュ使用率が 5 分間 85% を超えたらアラート'
    ].join('\n'),
    html:
      IN_EV.map(function (e, i) {
        return I('taiinfra-in-e' + i, 20 + i * 188, 10, '<b>' + e[0] + '</b> ' + e[1], { w: 170, cls: 'taiinfra-box ' + ['red', 'red', 'amber', 'green'][i] + ' taiinfra-in-ev hidden' });
      }).join('') +
      I('taiinfra-in-k0', 20, 70, '<i>p95 TTFT</i><b id="taiinfra-in-k0v"></b>', { w: 175, cls: 'taiinfra-kpi red hidden' }) +
      I('taiinfra-in-k1', 215, 70, '<i>GPU 計算使用率</i><b id="taiinfra-in-k1v"></b>', { w: 175, cls: 'taiinfra-kpi amber hidden' }) +
      I('taiinfra-in-k2', 410, 70, '<i>KV キャッシュ使用率</i><b id="taiinfra-in-k2v"></b>', { w: 175, cls: 'taiinfra-kpi red hidden' }) +
      I('taiinfra-in-k3', 605, 70, '<i>待機中のリクエスト</i><b id="taiinfra-in-k3v"></b>', { w: 175, cls: 'taiinfra-kpi red hidden' }) +
      I('taiinfra-in-ch', 20, 140, '<div class="hd">金曜のリリース: チケット履歴全体</div>' +
        '<div class="taiinfra-hrow"><span class="taiinfra-hn" style="width:62px">変更前</span><span class="taiinfra-track blue"><i id="taiinfra-in-cb0"></i></span><span class="taiinfra-hv" style="width:50px">2,048</span></div>' +
        '<div class="taiinfra-hrow" style="margin-top:4px"><span class="taiinfra-hn" style="width:62px">変更後</span><span class="taiinfra-track red"><i id="taiinfra-in-cb1"></i></span><span class="taiinfra-hv" style="width:50px">16,384</span></div>' +
        '<small>average tokens per chat</small>', { w: 370, cls: 'taiinfra-box amber hidden' }) +
      I('taiinfra-in-us', 410, 140, '<div class="hd">GPU 1 枚 · KV キャッシュ 60 GiB</div>会話あたり 256 MiB → <b>240 件</b><br>会話あたり 2 GiB → <b>30 件</b>', { w: 370, cls: 'taiinfra-box purple hidden' }) +
      I('taiinfra-in-fl', 20, 242, '全体で扱える会話数 · GPU 4 枚', { cls: 'taiinfra-lbl hidden' }) +
      [['変更前', IN_FLEET[0], 'green'], ['変更後', IN_FLEET[1], 'red'], ['月曜のピーク', IN_PEAK, 'amber']].map(function (r, i) {
        return I('taiinfra-in-f' + i, 20, 262 + i * 22, '<span class="taiinfra-hn" style="width:110px">' + r[0] + '</span><span class="taiinfra-track ' + r[2] + '"><i id="taiinfra-in-f' + i + 'b"></i></span>' +
          '<span class="taiinfra-hv" style="width:40px">' + r[1] + '</span>', { w: 760, cls: 'taiinfra-hrow hidden' });
      }).join('') +
      I('taiinfra-in-act', 20, 242, '<div class="hd">対応</div>履歴を ≤ 1,500 トークンに要約 · ゲートウェイでコンテキストに上限<br>リリース前に長いプロンプトで負荷試験 · KV キャッシュ使用率 > 85% でアラート', { w: 760, cls: 'taiinfra-box green hidden' }) +
      I('taiinfra-in-n', 20, 332, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-in-moral', 400, 'まず緩和し、次に原因を直し、本当の限界にアラートを設ける'),
    steps: [
      { line: [0, 3], say: '月曜 09:05: アラートが鳴ります。最初のトークンに 0.6 秒ではなく <b>9 秒</b>かかっています。顧客はサポートチャットで待っています。', run: function (a) { inDraw(a, 0); }, wait: 3400 },
      { line: [4], say: 'オンコールのエンジニアが GPU を確認: 計算使用率はわずか <b>55%</b>。過負荷ではないので、単純なトラフィックの急増ではありません。', run: function (a) { inDraw(a, 1); }, wait: 3400 },
      { line: [5], say: 'サービングエンジン自身の指標が示しています: <b>KV キャッシュが満杯</b>で、180 件のリクエストがメモリを待って並んでいます。', run: function (a) { inDraw(a, 2); }, wait: 3600 },
      { line: [9, 10, 11], say: '何が変わった？ 金曜のリリースで各プロンプトに<b>チケット履歴全体</b>を付けるようになり、会話が 8 倍に伸びました。', run: function (a) { inDraw(a, 3); }, wait: 3600 },
      { line: [12, 13], say: '長い会話ほどキャッシュを多く使います: 256 MiB ではなく 1 件 <b>2 GiB</b>。GPU 1 枚に入る会話は 240 件から 30 件になりました。', run: function (a) { inDraw(a, 4); }, wait: 3600 },
      { line: [13], say: '全体で 960 件扱えた会話が、今は <b>120</b> 件。月曜のピークには 300 件必要なので、180 人が列に並びます。', run: function (a) { inDraw(a, 5); }, wait: 3600 },
      { line: [6, 7], say: '<b>まず緩和</b>: 機能フラグをオフにします。11 分後、p95 は正常に戻ります。根本原因の修正は日中まで待てます。', run: function (a) { inDraw(a, 6); }, wait: 3800 },
      { line: [15, 16, 17, 18, 19], say: 'ポストモーテムは<b>ブレームレス</b>に: 長い履歴を要約し、コンテキストに上限を設け、長いプロンプトで負荷試験をし、KV キャッシュ使用率にアラートを設けます。', run: function (a) { inDraw(a, 7); }, wait: 3800 },
      { line: [11, 13, 19], say: 'リクエスト数や計算だけでなく、<b>コンテキストのトークン数</b>とキャッシュ使用率で計画し、アラートを設けましょう。', run: function (a) { inDraw(a, 8); }, wait: 3400 }
    ]
  });

  /* ======================= 2. API or self-hosted ======================= */
  var BV_IN = 2000, BV_OUT = 400, BV_PIN = 2, BV_POUT = 8;              /* tokens per request; example API $ per 1M tokens */
  var BV_REQ = BV_IN * BV_PIN / 1e6 + BV_OUT * BV_POUT / 1e6;
  var BV_NOW = 300000, BV_LATER = 1500000;
  var BV_GPU = 2 * 3 * 730, BV_OPS = 2500, BV_FIX = BV_GPU + BV_OPS;   /* 2 GPUs at $3/h all month + a quarter of an engineer */
  var BV_EVEN = BV_FIX / BV_REQ;
  var BV_CAP = 2 * 480 * 0.5 * 730 * 3600 / BV_OUT;                    /* requests/month: 2 GPUs, 480 tokens/s, half the hours busy */
  if (Math.abs(BV_REQ - 0.0072) > 1e-12 || Math.round(BV_NOW * BV_REQ) !== 2160 || BV_FIX !== 6880 || Math.round(BV_EVEN) !== 955556 ||
    BV_CAP !== 3153600 || Math.round(BV_LATER * BV_REQ) !== 10800 || Math.round(BV_FIX - BV_NOW * BV_REQ) !== 4720 ||
    Math.round(BV_LATER * BV_REQ - BV_FIX) !== 3920) throw new Error('build-vs-buy: data drifted');
  var BX = function (req) { return 60 + req / 2e6 * 400; }, BY = function (usd) { return 250 - usd / 16000 * 200; };
  var BV_ROWS = [['API のリクエストあたりコスト', '$0.0072'], ['30 万リクエストでの API', '$2,160 / 月'], ['自前ホスティング（固定）', '$6,880 / 月'],
    ['損益分岐点', '≈ 956k リクエスト'], ['GPU 2 枚の容量', '≈ 3.15M リクエスト'], ['150 万: API 対 自前', '$10,800 対 $6,880']];
  var bvRows = ids('taiinfra-bv-r', BV_ROWS.length);
  var BV_ITEMS = ['taiinfra-bv-ax', 'taiinfra-bv-api', 'taiinfra-bv-self', 'taiinfra-bv-now', 'taiinfra-bv-even', 'taiinfra-bv-later',
    'taiinfra-bv-y0', 'taiinfra-bv-y1', 'taiinfra-bv-x0', 'taiinfra-bv-x1', 'taiinfra-bv-x2', 'taiinfra-bv-xl', 'taiinfra-bv-la', 'taiinfra-bv-ls',
    'taiinfra-bv-mn', 'taiinfra-bv-me', 'taiinfra-bv-ml', 'taiinfra-bv-n', 'taiinfra-bv-moral'].concat(bvRows);
  var bvDraw = function (a, k) {
    var on = ['taiinfra-bv-ax', 'taiinfra-bv-y0', 'taiinfra-bv-y1', 'taiinfra-bv-x0', 'taiinfra-bv-x1', 'taiinfra-bv-x2', 'taiinfra-bv-xl', 'taiinfra-bv-n'];
    if (k >= 1) on.push('taiinfra-bv-api', 'taiinfra-bv-la', 'taiinfra-bv-now', 'taiinfra-bv-mn');
    if (k >= 2) on.push('taiinfra-bv-self', 'taiinfra-bv-ls');
    if (k >= 3) on.push('taiinfra-bv-even', 'taiinfra-bv-me');
    if (k >= 6) on.push('taiinfra-bv-later', 'taiinfra-bv-ml');
    if (k >= 8) on.push('taiinfra-bv-moral');
    var shown = k < 1 ? 0 : k === 1 ? 2 : k === 2 ? 3 : k === 3 ? 4 : k < 6 ? 5 : 6;
    bvRows.forEach(function (id, i) { if (i < shown) on.push(id); });
    only(a, BV_ITEMS, on);
    a.draw('taiinfra-bv-ax');
    a.rm('taiinfra-bv-api taiinfra-bv-self taiinfra-bv-now taiinfra-bv-even taiinfra-bv-later', 'drawn');
    if (k >= 1) a.draw('taiinfra-bv-api taiinfra-bv-now');
    if (k >= 2) a.draw('taiinfra-bv-self');
    if (k >= 3) a.draw('taiinfra-bv-even');
    if (k >= 6) a.draw('taiinfra-bv-later');
    a.rm(bvRows, 'glow');
    if (k === 5) a.add('taiinfra-bv-r1', 'glow');
    if (k === 6) a.add('taiinfra-bv-r5', 'glow');
    var notes = [
      F('Sakura Freight は社内の文書アシスタントを作りたいと考えています。各リクエストは約 {0} トークンを送り、{1} トークンを受け取ります。現在は月 {2} リクエストです。', comma(BV_IN), BV_OUT, comma(BV_NOW)),
      F('ホスト型のモデル API はトークンごとに課金します。ここでは入力 100 万あたり ${0}、出力 100 万あたり ${1}: リクエストあたり <b>${2}</b> なので、コストは直線的に増えます。', BV_PIN, BV_POUT, BV_REQ.toFixed(4)),
      F('自前ホスティングは量に関係なく毎月ほぼ同じです: GPU 2 枚（${0}）+ エンジニアの時間の 4 分の 1（${1}）= <b>${2}</b>。', comma(BV_GPU), comma(BV_OPS), comma(BV_FIX)),
      F('2 本の線は ${0} ÷ ${1} ≈ 月 <b>{2}</b> リクエストで交わります。これが損益分岐点です。', comma(BV_FIX), BV_REQ.toFixed(4), comma(BV_EVEN)),
      F('GPU が処理できるか確認します: 毎秒 480 トークンの GPU 2 枚が時間の半分働けば、月に約 <b>{0}</b> リクエスト分の出力を作れます。', comma(BV_CAP)),
      F('現在、API は ${0}、自前ホスティングは ${1}: API の方が<b>月 ${2} 安い</b>です。', comma(BV_NOW * BV_REQ), comma(BV_FIX), comma(BV_FIX - BV_NOW * BV_REQ)),
      F('計画では来年、月 {0} リクエストを見込んでいます。そのとき API は ${1} で、自前ホスティングは月 <b>${2}</b> 節約できます。', comma(BV_LATER), comma(BV_LATER * BV_REQ), comma(BV_LATER * BV_REQ - BV_FIX)),
      F('判断材料はコストだけではありません: オープンモデルは自分たちの評価セットで十分か？ 顧客との契約でデータを日本国内に置く必要があるか？ GPU のオンコールは誰が担うか？'),
      F('まず API で始め、切り替え点を書き留め、四半期ごとに見直しましょう。')
    ];
    note(a, 'taiinfra-bv-n', k === 5 ? 'blue' : k === 6 ? 'green' : k === 7 ? 'amber' : 'purple', notes[k]);
  };
  S.push({
    level: 'pro', id: 'build-vs-buy', title: 'API か自前ホスティングか？ 損益分岐の検討', pillar: '戦略', file: 'break_even.py',
    tag: 'モデル API は<b>トークンごと</b>に、自前ホスティングは量に関係なく<b>月ごと</b>にコストがかかります。2 本の線を引いて<b>交わる</b>点を見つけ、容量を確かめ、お金以外の要素も比べます。',
    code: [
      '# Sakura Freight (fictional) · example prices',
      'IN_TOK, OUT_TOK = 2000, 400            # per request',
      'API_IN, API_OUT = 2.00, 8.00           # $ per 1M tokens',
      'per_req = IN_TOK * API_IN / 1e6 + OUT_TOK * API_OUT / 1e6',
      'print(per_req)                         # 0.0072',
      '',
      'GPUS = 2 * 3.00 * 730                  # $4,380 / month',
      'OPS = 2500                             # 1/4 engineer',
      'fixed = GPUS + OPS                     # 6,880',
      '',
      'print(round(fixed / per_req))          # 955556 break-even',
      'cap = 2 * 480 * 0.5 * 730 * 3600 / OUT_TOK',
      'print(cap)                             # 3153600 requests',
      '',
      'for n in (300_000, 1_500_000):',
      '    print(n, n * per_req, fixed)       # 2160 vs 6880 · 10800 vs 6880'
    ].join('\n'),
    html:
      svg(wire('taiinfra-bv-ax', 'M 60 40 L 60 250 L 470 250', { marker: 'none', cls: 'taiinfra-bv-axis' }) +
        wire('taiinfra-bv-api', 'M ' + BX(0) + ' ' + BY(0) + ' L ' + BX(2e6) + ' ' + BY(2e6 * BV_REQ), { marker: 'none', cls: 'taiinfra-bv-wa' }) +
        wire('taiinfra-bv-self', 'M ' + BX(0) + ' ' + BY(BV_FIX) + ' L ' + BX(2e6) + ' ' + BY(BV_FIX), { marker: 'none', cls: 'taiinfra-bv-ws' }) +
        wire('taiinfra-bv-now', 'M ' + BX(BV_NOW) + ' 250 L ' + BX(BV_NOW) + ' 60', { marker: 'none', cls: 'taiinfra-bv-wm' }) +
        wire('taiinfra-bv-even', 'M ' + BX(BV_EVEN) + ' 250 L ' + BX(BV_EVEN) + ' 60', { marker: 'none', cls: 'taiinfra-bv-we' }) +
        wire('taiinfra-bv-later', 'M ' + BX(BV_LATER) + ' 250 L ' + BX(BV_LATER) + ' 60', { marker: 'none', cls: 'taiinfra-bv-wm' })) +
      I('taiinfra-bv-y0', 14, 242, '$0', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-bv-y1', 8, 34, '$16k', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-bv-x0', 56, 256, '0', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-bv-x1', 250, 256, '1M', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-bv-x2', 448, 256, '2M', { cls: 'taiinfra-lbl hidden' }) +
      I('taiinfra-bv-xl', 140, 274, '月あたりのリクエスト数', { cls: 'taiinfra-cap hidden' }) +
      I('taiinfra-bv-la', 380, 72, 'API', { cls: 'taiinfra-lbl taiinfra-bv-cb hidden' }) +
      I('taiinfra-bv-ls', 380, BY(BV_FIX) - 20, '自前', { cls: 'taiinfra-lbl taiinfra-bv-cp hidden' }) +
      I('taiinfra-bv-mn', BX(BV_NOW) - 30, 40, '現在', { w: 60, cls: 'taiinfra-cap taiinfra-bv-c hidden' }) +
      I('taiinfra-bv-me', BX(BV_EVEN) - 50, 40, '損益分岐点', { w: 100, cls: 'taiinfra-cap taiinfra-bv-c hidden' }) +
      I('taiinfra-bv-ml', BX(BV_LATER) - 40, 40, '来年', { w: 80, cls: 'taiinfra-cap taiinfra-bv-c hidden' }) +
      BV_ROWS.map(function (r, i) {
        return I('taiinfra-bv-r' + i, 486, 48 + i * 38, '<span class="t" style="width:112px">' + r[0] + '</span><span class="r b" style="width:152px">' + r[1] + '</span>',
          { w: 294, h: 34, cls: 'taiinfra-tbl ' + ['blue', 'blue', 'purple', 'amber', 'gray', 'green'][i] + ' hidden' });
      }).join('') +
      I('taiinfra-bv-n', 20, 304, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-bv-moral', 396, '損益分岐点を知り、量が増えたら見直す'),
    steps: [
      { line: [0, 1], say: '架空の運送会社が社内アシスタントを作りたいと考えています: 月 <b>300,000</b> リクエスト、それぞれ入力約 2,000 トークン、出力 400。', run: function (a) { bvDraw(a, 0); }, wait: 3400 },
      { line: [2, 3, 4], say: 'ホスト型 API はトークンごとに課金します: 例の料金でリクエストあたり <b>$0.0072</b>。コストの線はゼロから始まり、着実に上がります。', run: function (a) { bvDraw(a, 1); }, wait: 3600 },
      { line: [6, 7, 8], say: '自前ホスティングはほぼ固定費です: 冗長化のための GPU 2 枚とエンジニアの時間で、容量の範囲ならどんな量でも<b>月 $6,880</b>。', run: function (a) { bvDraw(a, 2); }, wait: 3600 },
      { line: [10], say: '2 本の線は月約 <b>956,000</b> リクエストで交わります。それより下では API が安く、上では自前ホスティングが安くなります。', run: function (a) { bvDraw(a, 3); }, wait: 3400 },
      { line: [11, 12], say: '容量は必ず確認しましょう: GPU 2 枚で月約 <b>315 万</b>リクエストを処理でき、損益分岐点を十分に上回ります。', run: function (a) { bvDraw(a, 4); }, wait: 3400 },
      { line: [14, 15], say: '現在は API の明らかな勝ち: <b>$2,160</b> 対 $6,880 で、月 $4,720 の節約です。', run: function (a) { bvDraw(a, 5); }, wait: 3200 },
      { line: [14, 15], say: '来年の予測 150 万リクエストでは、API は $10,800 かかり、自前ホスティングは月 <b>$3,920</b> 節約できます。', run: function (a) { bvDraw(a, 6); }, wait: 3600 },
      { line: [0], say: '次にお金以外を比べます: 自分たちのテストでのモデルの<b>品質</b>、顧客の<b>データの規則</b>（日本国内での保存を求める顧客もいます）、GPU を運用する<b>スキル</b>。', run: function (a) { bvDraw(a, 7); }, wait: 4000 },
      { line: [10, 12], say: '明確な提案: まず API で始め、<b>切り替え点</b>を記録し、量と価格を四半期ごとに見直します。', run: function (a) { bvDraw(a, 8); }, wait: 3600 }
    ]
  });

  /* ======================= 3. Capacity plan for a launch ======================= */
  var CP_USERS = 200000, CP_CHATS = 3, CP_PEAK = 0.15, CP_SEC = 8, CP_PER = 16, CP_HEAD = 1.2;   /* daily users, chats each, peak-hour share, s per chat, streams per GPU */
  var CP_DAY = CP_USERS * CP_CHATS;
  var CP_RATE = CP_DAY * CP_PEAK / 3600;
  var CP_FLIGHT = CP_RATE * CP_SEC;
  var CP_GPU = Math.ceil(CP_FLIGHT / CP_PER), CP_ALL = Math.ceil(CP_GPU * CP_HEAD);
  var CP_ZONE = CP_ALL / 2, CP_LEFT = CP_ZONE * CP_PER;
  var CP_PRICE = 3, CP_RES = 1.8, CP_H = 730, CP_AVG = 9, CP_FLOOR = 6;
  var CP_COST = [CP_ALL * CP_PRICE * CP_H, CP_AVG * CP_PRICE * CP_H, CP_FLOOR * CP_RES * CP_H + (CP_AVG - CP_FLOOR) * CP_PRICE * CP_H];
  if (CP_DAY !== 600000 || CP_RATE !== 25 || CP_FLIGHT !== 200 || CP_GPU !== 13 || CP_ALL !== 16 || CP_ZONE !== 8 || CP_LEFT !== 128 ||
    Math.round(100 * CP_LEFT / CP_FLIGHT) !== 64 || CP_COST.map(Math.round).join() !== '35040,19710,14454') throw new Error('capacity-plan: data drifted');
  var CP_K = [['1 日のユーザー', '200,000', '× 3 回の会話'], ['1 日の会話', '600,000', '× 15% ÷ 3,600 s'], ['ピーク会話 / 秒', '25', '× 各 8 秒'],
    ['処理中', '200', '÷ GPU あたり 16'], ['必要な GPU', '13', '× 1.2 の余裕'], ['計画する GPU', '16', '']];
  var cpK = ids('taiinfra-cp-k', CP_K.length), cpC = ids('taiinfra-cp-c', CP_K.length - 1);
  var CP_ITEMS = ['taiinfra-cp-info', 'taiinfra-cp-z0', 'taiinfra-cp-z1', 'taiinfra-cp-zk', 'taiinfra-cp-m0', 'taiinfra-cp-m1', 'taiinfra-cp-m2',
    'taiinfra-cp-n', 'taiinfra-cp-moral'].concat(cpK, cpC);
  var cpDraw = function (a, k) {
    var shown = [2, 3, 4, 5, 6][Math.min(k, 4)];
    var on = ['taiinfra-cp-n'];
    CP_K.forEach(function (x, i) { if (i < shown) on.push(cpK[i]); if (x[2] && i < shown - 1) on.push(cpC[i]); });
    if (k >= 2 && k <= 4) on.push('taiinfra-cp-info');
    if (k >= 5) on.push('taiinfra-cp-z0', 'taiinfra-cp-z1', 'taiinfra-cp-zk');
    if (k >= 6) on.push('taiinfra-cp-m0', 'taiinfra-cp-m1');
    if (k >= 7) on.push('taiinfra-cp-m2');
    if (k >= 8) on.push('taiinfra-cp-moral');
    only(a, CP_ITEMS, on);
    a.rm(cpK, 'glow');
    if (k <= 4) a.add(cpK[shown - 1], 'glow');
    var info = k === 2 ? F('<b>リトルの法則</b>: 処理中のリクエスト数 = 到着率 × 1 件にかかる時間。毎秒 {0} × {1} 秒 = <b>{2}</b>。', CP_RATE, CP_SEC, CP_FLIGHT)
      : k === 3 ? F('実際の日本語プロンプトで<b>負荷試験</b>: GPU 1 枚はトークンあたり時間の SLO 内で {0} ストリームを保ちます。トークン数はトークナイザーによって変わるので、測りましょう。', CP_PER)
        : F('20% の<b>余裕</b>で予測の誤差、デプロイ、遅いリクエストをカバーします: {0} × {1} = {2}、切り上げて {3}。', CP_GPU, CP_HEAD, (CP_GPU * CP_HEAD).toFixed(1), CP_ALL);
    a.text('taiinfra-cp-info', info);
    var down = k === 5;
    tone(a, 'taiinfra-cp-z1', down ? 'red' : 'blue');
    a.text('taiinfra-cp-z1s', down ? F('ゾーン停止: GPU 0 枚') : F('GPU 8 枚 · 128 ストリーム'));
    a.text('taiinfra-cp-zkv', down ? CP_LEFT + ' / ' + CP_FLIGHT : CP_ALL * CP_PER + ' / ' + CP_FLIGHT);
    tone(a, 'taiinfra-cp-zk', down ? 'amber' : 'green');
    a.rm('taiinfra-cp-m2', 'glow');
    if (k === 7) a.add('taiinfra-cp-m2', 'glow');
    var notes = [
      F('Minato Mobile は日本で、アプリ内に AI ヘルプアシスタントを公開します: 1 日のユーザー {0} 人、それぞれ約 {1} 回の会話。', comma(CP_USERS), CP_CHATS),
      F('トラフィックは均等ではありません。最も忙しい 1 時間に 1 日の約 {0}% が集中します: {1} 件 ÷ 3,600 秒 = <b>毎秒 {2} 件</b>。', CP_PEAK * 100, comma(CP_DAY * CP_PEAK), CP_RATE),
      F('各会話の答えの生成に約 {0} 秒かかるので、ピーク時には約 <b>{1}</b> 件が同時に生成されています。', CP_SEC, CP_FLIGHT),
      F('{0} ストリーム ÷ GPU あたり {1} = {2}、切り上げて <b>GPU {3} 枚</b>。', CP_FLIGHT, CP_PER, CP_FLIGHT / CP_PER, CP_GPU),
      F('{1} 枚ではなく <b>GPU {0} 枚</b>を計画します: 100% で動かすと、SLO のレッスンのように p95 が急上昇します。', CP_ALL, CP_GPU),
      F('東京リージョンの 2 つのゾーンに分けます。1 つのゾーンが故障しても、GPU {0} 枚で {2} ストリーム中 {1}（{3}%）を保てます: 遅くなりますが、止まりません。ビジネス側はこれを承認します。', CP_ZONE, CP_LEFT, CP_FLIGHT, Math.round(100 * CP_LEFT / CP_FLIGHT)),
      F('常時稼働なら GPU {0} 枚で月 <b>${1}</b>。平均 {2} 枚にオートスケールすれば <b>${3}</b>。', CP_ALL, comma(CP_COST[0]), CP_AVG, comma(CP_COST[1])),
      F('常時稼働の下限として GPU {0} 枚を予約料金 1 時間 ${1} で確保し、残りを ${2} でオートスケール: 月 <b>${3}</b>。', CP_FLOOR, CP_RES.toFixed(2), CP_PRICE.toFixed(2), comma(CP_COST[2])),
      F('この連鎖のどの数字も確認でき、実際のトラフィックが来たら変えられます。')
    ];
    note(a, 'taiinfra-cp-n', k >= 6 ? 'green' : k === 5 ? 'amber' : 'blue', notes[k]);
  };
  S.push({
    level: 'pro', id: 'capacity-plan', title: '日本でのローンチの容量計画', pillar: '計画', file: 'capacity.py',
    tag: 'ビジネスの予測を GPU に変換します: <b>ユーザー → ピーク時の毎秒リクエスト → 処理中のリクエスト → GPU</b>。そして余裕を足し、ゾーン障害に備え、支払い方法を選びます。',
    code: [
      '# Minato Mobile launch (fictional) · example numbers',
      'USERS, CHATS = 200_000, 3',
      'PEAK_SHARE = 0.15            # busiest hour of the day',
      'per_day = USERS * CHATS      # 600,000',
      'rate = per_day * PEAK_SHARE / 3600   # 25.0 chats/s',
      '',
      'SECONDS = 8                  # time to answer one chat',
      'in_flight = rate * SECONDS   # 200.0 (Little\'s law)',
      '',
      'import math',
      'PER_GPU = 16                 # from a load test, within SLO',
      'need = math.ceil(in_flight / PER_GPU)   # 13',
      'plan = math.ceil(need * 1.2)            # 16 with headroom',
      'print(plan // 2 * PER_GPU, "streams if a zone fails")  # 128',
      '',
      'H = 730',
      'print(16 * 3.00 * H)                   # 35040 always on',
      'print(9 * 3.00 * H)                    # 19710 autoscaled',
      'print(6 * 1.80 * H + 3 * 3.00 * H)     # 14454 reserved floor'
    ].join('\n'),
    html:
      CP_K.map(function (x, i) {
        return I(cpK[i], 20 + i * 124, 14, '<i>' + x[0] + '</i><b>' + x[1] + '</b>', { w: 116, cls: 'taiinfra-kpi ' + (i === 5 ? 'green' : 'blue') + ' hidden' }) +
          (x[2] ? I(cpC[i], 20 + i * 124 + 58, 74, x[2], { w: 124, cls: 'taiinfra-cap taiinfra-cp-op hidden' }) : '');
      }).join('') +
      I('taiinfra-cp-info', 20, 106, '', { w: 760, cls: 'taiinfra-note purple hidden' }) +
      I('taiinfra-cp-z0', 20, 106, '<div class="hd">東京 · ゾーン A</div>' + range(8).map(function () { return '<i class="taiinfra-cp-g"></i>'; }).join('') + '<small>GPU 8 枚 · 128 ストリーム</small>', { w: 270, cls: 'taiinfra-box blue hidden' }) +
      I('taiinfra-cp-z1', 305, 106, '<div class="hd">東京 · ゾーン B</div>' + range(8).map(function () { return '<i class="taiinfra-cp-g"></i>'; }).join('') + '<small id="taiinfra-cp-z1s"></small>', { w: 270, cls: 'taiinfra-box blue hidden' }) +
      I('taiinfra-cp-zk', 595, 112, '<i>ピーク時の利用可能 / 必要ストリーム</i><b id="taiinfra-cp-zkv"></b>', { w: 185, cls: 'taiinfra-kpi green hidden' }) +
      I('taiinfra-cp-m0', 20, 214, '<i>常時稼働 · GPU 16 枚</i><b>$35,040 / 月</b>', { w: 245, cls: 'taiinfra-kpi sm gray hidden' }) +
      I('taiinfra-cp-m1', 277, 214, '<i>オートスケール · 平均 9</i><b>$19,710 / 月</b>', { w: 245, cls: 'taiinfra-kpi sm blue hidden' }) +
      I('taiinfra-cp-m2', 534, 214, '<i>予約 6 + オンデマンド 3</i><b>$14,454 / 月</b>', { w: 246, cls: 'taiinfra-kpi sm green hidden' }) +
      I('taiinfra-cp-n', 20, 296, '', { w: 760, cls: 'taiinfra-note hidden' }) +
      moral('taiinfra-cp-moral', 392, 'ユーザー → 毎秒リクエスト → 処理中 → GPU: 誰でも確認できる計画'),
    steps: [
      { line: [0, 1, 3], say: 'ビジネスの予測: 1 日のユーザー <b>200,000</b> 人、各 3 回の会話なので、1 日 600,000 件。これを GPU に変換します。', run: function (a) { cpDraw(a, 0); }, wait: 3400 },
      { line: [2, 4], say: '平均ではなく<b>最も忙しい 1 時間</b>に合わせます: 1 日の会話の 15% が 1 時間に来ると、毎秒 25 件です。', run: function (a) { cpDraw(a, 1); }, wait: 3400 },
      { line: [6, 7], say: '<b>リトルの法則</b>: 処理中 = 到着率 × 所要時間。毎秒 25 × 8 秒で、約 200 件の答えが同時に書かれています。', run: function (a) { cpDraw(a, 2); }, wait: 3800 },
      { line: [10, 11], say: '負荷試験では、GPU 1 枚がレイテンシ SLO 内で <b>16 ストリーム</b>を保てました。200 ÷ 16 → GPU 13 枚。', run: function (a) { cpDraw(a, 3); }, wait: 3600 },
      { line: [12], say: '忙しい日やデプロイ中も p95 を低く保てるよう、<b>20% の余裕</b>を足します: GPU 16 枚。', run: function (a) { cpDraw(a, 4); }, wait: 3400 },
      { line: [13], say: '2 つのゾーンに分散させます。ゾーンが故障しても 200 ストリーム中 128 が残ります: <b>性能は落ちても動き続ける</b>、ビジネス側が合意すべきトレードオフです。', run: function (a) { cpDraw(a, 5); }, wait: 4000 },
      { line: [15, 16, 17], say: 'お金: 常時稼働なら月 <b>$35,040</b>。夜にオートスケールで減らせば $19,710。', run: function (a) { cpDraw(a, 6); }, wait: 3600 },
      { line: [18], say: '常時稼働の下限を割引の予約で確保し、残りはオンデマンドで支払う: 月 <b>$14,454</b>。', run: function (a) { cpDraw(a, 7); }, wait: 3400 },
      { line: [3, 7, 12], say: '財務、プロダクト、エンジニアリングの全員がローンチ後に<b>確認・更新</b>できるよう、この連鎖を書き残しましょう。', run: function (a) { cpDraw(a, 8); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'latency-incident': {
      facts: [['緩和', 'ロールバックや機能フラグのオフなど、ユーザーへの被害を止める最速で安全な対応。'],
        ['根本原因', 'なぜ起きたか。ユーザーの安全を確保した後に直す。'],
        ['ブレームレスなポストモーテム', '何が起き、何を変えるかを書いたふりかえり。人を責めるのではなく、仕組みに焦点を当てる。'],
        ['飽和の指標', '最初に尽きる資源の指標。LLM サービングでは KV キャッシュ使用率とキューの長さであることが多い。']],
      pitfalls: ['GPU の計算使用率だけを見る。KV キャッシュが満杯でも健全に見えることがある。',
        'まずロールバックせず、ユーザーを待たせたまま 1 時間根本原因をデバッグする。',
        'プロンプトが容量の一部ではないかのように、負荷試験なしでプロンプトの変更をリリースする。'],
      uses: ['エラーだけでなく、KV キャッシュ使用率とキューの長さにアラートを設ける。',
        '1 つの機能が他を枯渇させないよう、API ゲートウェイでコンテキスト長に上限を設ける。'],
      interview: [{ q: 'レイテンシは高いのに GPU の計算は半分しか使われていません。何を確認しますか？', a: 'メモリ側の限界です: サービングエンジンの KV キャッシュ使用率、キューの長さ、プリエンプション。次に、プロンプトや答えの長さの最近の変更。長いコンテキストは、計算が忙しくなるずっと前にメモリを埋めることがあります。' }]
    },
    'build-vs-buy': {
      facts: [['変動費', 'API のトークン課金のように、使うほど増える。'],
        ['固定費', '予約した GPU やオンコール要員のように、使用量に関係なく毎月払う。'],
        ['損益分岐の量', '月の固定費 ÷ API でのリクエストあたりのコスト。'],
        ['総保有コスト', '自分で運用するためのすべてのコスト: ハードウェア、人、監視、更新。']],
      pitfalls: ['エンジニアリングとオンコールの時間を除き、GPU のレンタル料だけを API の請求と比べる。',
        '品質が同等かを試さずに、プレミアムな API モデルと小さなオープンモデルを比べる。',
        '判断を永久のものとして扱う。価格と量は数か月ごとに変わる。'],
      uses: ['明確な切り替え点を示した、経営層向けの 1 ページの提案。',
        'データがどこで処理・保存されるかという顧客の質問に答える。'],
      interview: [{ q: 'LLM の自前ホスティングが理にかなうのはどんなときですか？', a: '人件費を含めても量が安定して損益分岐点を上回るとき、オープンモデルが自分たちのテストで品質基準を満たすとき、またはデータ、レイテンシ、カスタマイズの要件で API が使えないときです。それ以外では、普通は API の方が安く、早く出荷できます。' }]
    },
    'capacity-plan': {
      facts: [['ピーク時間の割合', '最も忙しい 1 時間に来る 1 日のトラフィックの割合。平均ではなくこれに合わせて計画する。'],
        ['リトルの法則', 'システム内の平均リクエスト数 = 到着率 × システム内の平均滞在時間。'],
        ['余裕', '予測の誤差、デプロイ、遅いリクエストのために意図して残す予備容量。'],
        ['ゾーン', 'クラウドのリージョン内にある別々のデータセンターの場所。ゾーンに分散させれば 1 つの故障に耐えられる。']],
      pitfalls: ['ピークより数倍低いこともある 1 日の平均から規模を決める。',
        'モデルのトークナイザーで測らずに、英語のトークン数を日本語のテキストに使い回す。',
        '余裕なしで N 枚の GPU を計画し、最初の忙しい日にレイテンシ SLO を破る。'],
      uses: ['ローンチ前に、プロダクトの予測を GPU の予算に変換する。',
        'ビジネス側が受け入れるか費用を払うか決められるよう、ゾーン障害のトレードオフを説明する。'],
      interview: [{ q: '新しいチャット機能の GPU の規模をどう決めますか？', a: '1 日のユーザー数と会話数から始め、ピーク時間の到着率を求め、測定した生成時間とリトルの法則で処理中のリクエスト数を出し、負荷試験で得た GPU あたりのストリーム数で割り、余裕とゾーンの冗長性を足します。' }]
    }
  });
})();
